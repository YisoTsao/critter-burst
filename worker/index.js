// 爆燈擂台的房間伺服器，跑在 Cloudflare Workers。每個房間是一個 Durable Object，有人連進來就馬上啟動。
// 只做三件事：發房間代碼、讓兩個人進同一間、把一邊的按鍵轉給另一邊。規則在兩邊的瀏覽器裡跑，不記名字或位址。
// 沒人說話十幾秒，房間會休眠（不算時間），連線不會斷；所以要記得的事都存起來，計時用鬧鐘。
import { DurableObject } from 'cloudflare:workers';
const LIM = { msg: 400, sig: 4096, rate: 150, burst: 400, idle: 10 * 60e3, life: 4 * 3600e3, away: 30e3, awayAll: 90e3, quiet: 20e3, quietLobby: 150e3, socks: 10 };
const ABC = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789', CHARS = ['fire', 'light', 'qi', 'flash', 'volt', 'ice', 'bloom', 'stone', 'star', 'venom'];
const ORIGIN = /^https:\/\/critter-burst([a-z0-9-]*-yisotsaos-projects)?\.vercel\.app$|^(https|capacitor):\/\/([a-z0-9-]+\.)*crazygames\.com$/, LOCAL = /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/;
// 房間不指定地區，就會開在離開房間那個人最近的機房。at 只給連線測試頁比較用
const SPOTS = ['apac', 'apac-ne', 'apac-se', 'wnam'];
const rnd = n => crypto.getRandomValues(new Uint8Array(n)), hex = n => [...rnd(n)].map(b => b.toString(16).padStart(2, '0')).join('');
const newCode = () => [...rnd(4)].map(b => ABC[b % ABC.length]).join('');

export default {
  async fetch(q, env) {
    const u = new URL(q.url), h = { 'Access-Control-Allow-Origin': '*', 'Cache-Control': 'no-store' };
    if (q.method === 'GET' && u.pathname === '/healthz') return Response.json({ ok: 1, game: 'critter-burst', at: q.cf && q.cf.colo }, { headers: h });
    if (u.pathname !== '/ws') return Response.json({}, { status: 404, headers: h });
    const from = q.headers.get('Origin') || ''; if (!ORIGIN.test(from) && !(env.DEV && LOCAL.test(from))) return new Response('no', { status: 403 });
    if (q.headers.get('Upgrade') !== 'websocket') return new Response('ws only', { status: 426 });
    const ip = q.headers.get('CF-Connecting-IP') || '', code = (u.searchParams.get('r') || '').toUpperCase(), make = !code;
    if (!make && !/^[A-Z2-9]{4}$/.test(code)) return say('none');
    // 同一個位址一分鐘內開房間、連線的次數有上限
    if (!(await env.CONNS.limit({ key: ip })).success || (make && !(await env.MAKES.limit({ key: ip })).success)) return say('slow');
    const at = u.searchParams.get('at'), opt = SPOTS.includes(at) ? { locationHint: at } : undefined;
    try {
      for (let k = 0; k < 5; k++) {
        const c = make ? newCode() : code, r = new Request('https://room/?c=' + c + (make ? '&new=1' : ''), { headers: { Upgrade: 'websocket' } });
        const a = await env.ROOM.get(env.ROOM.idFromName(c), opt).fetch(r); if (a.status !== 409) return a;
      }
      return say('busy');
    } catch (e) { if (/free tier|exceeded/i.test(String(e))) return say('limit'); return new Response('try again', { status: 503 }); }
  }
};
// 進不了房間也要讓網頁知道原因，所以接起來說一句再掛掉
function say(e) { const [a, b] = Object.values(new WebSocketPair()); b.accept(); b.send(JSON.stringify({ t: 'err', e })); b.close(4003, e); return new Response(null, { status: 101, webSocket: a }); }

const seatView = s => s && { on: !!s.c, away: !!s.away, touch: s.touch, ready: !!s.pick, ended: s.ended };
export class Room extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env); this.lim = env.AWAY_MS ? { ...LIM, away: +env.AWAY_MS, quiet: +env.QUIET_MS || LIM.quiet, idle: +env.IDLE_MS || LIM.idle } : LIM;
    ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair('{"t":"p"}', '{"t":"q"}')); // 報平安不用吵醒房間
    this.r = ctx.storage.kv.get('r') || null; this.al = 0; this.tok = new Map(); this.ws = [null, null]; this.heard = [0, 0]; this.look = 0; const t = Date.now();
    // 剛醒來：把還連著的線接回原本的位子；線已經不在的算離開
    if (this.r) { const at = this.r.seats.map(s => s && s.c); for (const w of ctx.getWebSockets()) { const a = w.deserializeAttachment(), i = a ? at.indexOf(a.c) : -1; if (i >= 0 && w.readyState === 1) { this.ws[i] = w; this.heard[i] = t; } }
      let ch = false; this.r.seats.forEach((s, i) => { if (s && s.c && !this.ws[i]) { s.c = 0; s.gone = t; ch = true; } }); if (ch) this.save(); }
  }
  async fetch(q) {
    const u = new URL(q.url); if (u.searchParams.get('new') && this.r) return new Response(null, { status: 409 });
    if (this.ctx.getWebSockets().length >= this.lim.socks) return say('full');
    const [a, b] = Object.values(new WebSocketPair()); this.ctx.acceptWebSocket(b); b.serializeAttachment({ c: 0, code: u.searchParams.get('c'), mk: u.searchParams.get('new') ? 1 : 0 }); return new Response(null, { status: 101, webSocket: a });
  }
  // ---------- 小工具 ----------
  send(w, o) { if (w && w.readyState === 1) try { w.send(typeof o === 'string' ? o : JSON.stringify(o)); } catch (e) {} }
  all(o) { const s = JSON.stringify(o); this.send(this.ws[0], s); this.send(this.ws[1], s); }
  tell() { const r = this.r; if (r) this.all({ t: 'st', phase: r.phase, id: r.id, wins: r.wins, seats: r.seats.map(seatView) }); }
  save() { if (this.r) { this.ctx.storage.kv.put('r', this.r); this.plan(); } }
  sit(i, w) { const s = this.r.seats[i]; this.r.cn = (this.r.cn || 0) + 1; s.c = this.r.cn; s.gone = 0; this.ws[i] = w; this.heard[i] = Date.now(); w.serializeAttachment({ c: s.c, code: this.r.code, mk: 0 }); }
  mk(touch) { return { key: hex(12), c: 0, touch, pick: null, away: 0, gone: 0, spent: 0, ended: true, sigs: 0 }; }
  hello(i, back) { this.send(this.ws[i], { t: 'room', code: this.r.code, me: i, key: this.r.seats[i].key, back }); }
  detach(i) { const s = this.r && this.r.seats[i]; this.ws[i] = null; if (!s || !s.c) return; s.c = 0; s.gone = Date.now(); this.r.t = Date.now(); this.save(); this.tell(); }
  finish(why, w) { const r = this.r; if (r.phase !== 'fight') return; r.phase = 'lobby'; if (w >= 0 && !r.scored) { r.wins[w]++; r.scored = true; } for (const s of r.seats) if (s) s.ended = true; if (why) this.all({ t: 'over', id: r.id, why, w }); }
  async wipe(why) { const w = this.ws; if (why) this.all({ t: 'err', e: why }); this.r = null; this.ws = [null, null]; this.al = 0; for (const x of w) if (x) this.drop(x, 4003, why || 'bye'); await this.ctx.storage.deleteAlarm(); await this.ctx.storage.deleteAll(); }
  drop(w, c, why) { try { w.serializeAttachment(null); w.close(c, why); } catch (e) {} }
  async leave(i) { const r = this.r, o = r.seats[1 - i], w = this.ws[i]; this.ws[i] = null; r.seats[i] = null; if (w) w.serializeAttachment({ c: 0, code: r.code, mk: 0 }); if (!o) return this.wipe(); this.finish('quit', 1 - i); r.wins = [0, 0]; o.pick = null; this.save(); this.tell(); }
  begin(re) {
    const r = this.r, [a, b] = r.seats, t = Date.now(); r.id = r.id % 250 + 1; r.phase = 'fight'; r.scored = false; r.play = [a.pick, b.pick]; for (const s of r.seats) { s.pick = null; s.ended = false; s.spent = 0; s.sigs = 0; s.away = s.away ? t : 0; }
    this.all({ t: 'go', id: r.id, seed: crypto.getRandomValues(new Uint32Array(1))[0] >>> 1, k: r.play, loose: [a.touch, b.touch], motion: a.touch || b.touch, re: re ? 1 : 0 });
  }
  ready() { const r = this.r, [a, b] = r.seats; if (a && b && a.c && b.c && a.pick && b.pick && (r.phase === 'lobby' || (a.ended && b.ended))) { this.begin(); this.save(); this.tell(); } }
  // ---------- 時間到了要做的事 ----------
  // 對打中誰離開到什麼時候算棄權
  dueAt(s) { const q = s && !s.ended && (s.gone || s.away); return q ? Math.min(q + this.lim.away, q + this.lim.awayAll - s.spent) : Infinity; }
  endAt() { const r = this.r; return Math.min(r.t + this.lim.idle * (r.seats.some(s => s && s.c) ? 2 : 1), r.born + this.lim.life); }
  plan() { const r = this.r; let at = this.endAt(); if (r.phase === 'fight') at = Math.min(at, this.dueAt(r.seats[0]), this.dueAt(r.seats[1])); at += 50; if (!this.al || at < this.al - 500) { this.al = at; this.ctx.storage.setAlarm(at); } }
  async alarm() {
    this.al = 0; const r = this.r, t = Date.now(); if (!r) return; this.quiet(t, true);
    if (r.phase === 'fight') { const late = r.seats.map(s => this.dueAt(s) <= t); if (late[0] || late[1]) { this.finish('timeout', late[0] && late[1] ? -1 : late[0] ? 1 : 0); this.tell(); } }
    if (t >= this.endAt()) return this.wipe('old'); this.save();
  }
  // 線看起來還在，其實對面很久沒聲音：掛掉它，網頁那邊會自己重連
  quiet(t, force) {
    if (!force && t - this.look < 1000) return; this.look = t; const max = this.r.phase === 'fight' ? this.lim.quiet : LIM.quietLobby;
    for (const i of [0, 1]) { const w = this.ws[i]; if (!w) continue; const p = this.ctx.getWebSocketAutoResponseTimestamp(w); if (t - Math.max(this.heard[i], p ? +p : 0) > max) { this.drop(w, 4002, 'quiet'); this.detach(i); } }
  }
  // ---------- 收訊息 ----------
  async webSocketClose(w, c) { const i = this.ws.indexOf(w); try { w.close(c >= 1000 && c < 5000 && ![1004, 1005, 1006, 1015].includes(c) ? c : 1000); } catch (e) {} if (i >= 0) this.detach(i); }
  async webSocketError(w) { const i = this.ws.indexOf(w); if (i >= 0) this.detach(i); }
  async webSocketMessage(w, d) {
    const t = Date.now(), k = this.tok.get(w) || { n: LIM.burst, t }; k.n = Math.min(LIM.burst, k.n + (t - k.t) / 1000 * LIM.rate); k.t = t; if (--k.n < 0) return this.kick(w, 4008, 'rate'); this.tok.set(w, k);
    const r = this.r, i = this.ws.indexOf(w), s = i >= 0 && r ? r.seats[i] : null;
    if (typeof d !== 'string') { if (!s || d.byteLength < 6 || d.byteLength > 160) return; this.heard[i] = t; r.t = t; this.send2(this.ws[1 - i], d); this.quiet(t); return; }
    if (d.length > LIM.sig || (d.length > LIM.msg && !d.startsWith('{"t":"sig"'))) return this.kick(w, 4000, 'big');
    let m; try { m = JSON.parse(d); } catch (e) {} if (!m || typeof m !== 'object') return this.kick(w, 4000, 'junk'); if (s) { this.heard[i] = t; r.t = t; }
    const A = w.deserializeAttachment() || {}, err = e => { this.send(w, { t: 'err', e }); };
    switch (m.t) {
      case 'p': return this.send(w, { t: 'q' });
      case 'create': { if (s) return; if (!A.mk || r) return err('busy'); this.r = { code: A.code, v: String(m.v).slice(0, 16), seats: [this.mk(!!m.touch), null], phase: 'lobby', id: 0, wins: [0, 0], born: t, t }; this.sit(0, w); this.save(); this.hello(0); this.tell(); break; }
      case 'join': { if (s) return; if (!r) return err('none'); if (r.v !== String(m.v).slice(0, 16)) return err('ver');
        let j = r.seats.findIndex(x => !x); if (j < 0 && r.phase === 'lobby' && !r.seats[1].c && t - r.seats[1].gone > 20e3) j = 1; if (j < 0) return err('full');
        r.seats[j] = this.mk(!!m.touch); r.wins = [0, 0]; r.t = t; this.sit(j, w); this.save(); this.hello(j); this.tell(); break; }
      case 'back': { const j = r ? r.seats.findIndex(x => x && x.key === m.key) : -1; if (j < 0) return err('gone'); if (s) return; const x = r.seats[j], o = this.ws[j]; if (o) { this.ws[j] = null; this.drop(o, 4001, 'moved'); }
        if (x.gone) x.spent += t - x.gone; x.away = 0; r.t = t; this.sit(j, w); this.hello(j, true); if (r.phase === 'fight' && !x.ended) { if (m.id === r.id) this.all({ t: 'on', i: j }); else this.finish('lost', 1 - j); } this.save(); this.tell(); this.ready(); break; }
      case 'pick': if (!s || !(r.phase === 'lobby' || s.ended)) return; s.pick = CHARS.includes(m.k) ? m.k : null; this.save(); this.tell(); this.ready(); break;
      case 'touch': if (s) { s.touch = !!m.touch; this.save(); this.tell(); } break;
      case 'away': if (s && !!s.away !== !!m.on) { if (s.away) s.spent += t - s.away; s.away = m.on ? t : 0; this.save(); this.tell(); if (!m.on && r.phase === 'fight') this.all({ t: 'on', i }); } break;
      case 'end': if (s && r.phase === 'fight' && m.id === r.id && !s.ended) { s.ended = true; const v = [-1, 0, 1].includes(m.w) ? m.w : -1; if (!r.scored && v >= 0) { r.wins[v]++; r.scored = true; } if (r.seats.every(q => !q || q.ended)) r.phase = 'lobby'; this.save(); this.tell(); this.ready(); } break;
      case 'desync': if (s && r.phase === 'fight' && m.id === r.id) { if (r.re === r.id || !r.seats[0] || !r.seats[1]) this.finish('desync', -1); else { r.seats[0].pick = r.play[0]; r.seats[1].pick = r.play[1]; this.begin(true); r.re = r.id; } this.save(); this.tell(); } break;
      // 兩台要直接連線時互相交換的資料，原樣轉給對方，不看也不記
      case 'sig': if (s && ['offer', 'answer', 'ice', 'lane', 'name'].includes(m.k) && typeof m.s === 'string' && ++s.sigs < 400) this.send(this.ws[1 - i], { t: 'sig', k: m.k, s: m.s }); break;
      case 'leave': if (s) await this.leave(i); break;
    }
  }
  send2(w, d) { if (w && w.readyState === 1) try { w.send(d); } catch (e) {} }
  kick(w, c, why) { const i = this.ws.indexOf(w); this.drop(w, c, why); if (i >= 0) this.detach(i); }
}

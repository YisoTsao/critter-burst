// 爆燈擂台的房間伺服器。只做三件事：發房間代碼、讓兩個人進同一間、把一邊的按鍵轉給另一邊。
// 遊戲規則在兩邊的瀏覽器裡跑，這裡不算勝負、不存檔、不記名字或位址。
const http = require('http'), crypto = require('crypto'), { WebSocketServer } = require('ws');
const LIM = { rooms: 300, conns: 700, perIp: 16, msg: 400, rate: 150, burst: 400, makes: 30, joins: 60, win: 10 * 60e3, idle: 10 * 60e3, life: 4 * 3600e3, away: +process.env.AWAY_MS || 30e3, awayAll: 90e3, ping: +process.env.PING_MS || 5e3 };
const ABC = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789', CHARS = ['fire', 'light', 'qi', 'flash', 'volt', 'ice', 'bloom', 'stone', 'star', 'venom'];
const ORIGIN = /^https:\/\/critter-burst([a-z0-9-]*-yisotsaos-projects)?\.vercel\.app$|^(https|capacitor):\/\/([a-z0-9-]+\.)*crazygames\.com$|^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/;
const rooms = new Map(), ips = new Map(), now = () => Date.now(), t0 = now();

const server = http.createServer((q, r) => {
  const h = { 'Access-Control-Allow-Origin': '*', 'Cache-Control': 'no-store', 'Content-Type': 'application/json' };
  if (q.method === 'GET' && q.url.split('?')[0] === '/healthz') { r.writeHead(200, h); return r.end(JSON.stringify({ ok: 1, game: 'critter-burst', rooms: rooms.size, up: Math.round((now() - t0) / 1000) })); }
  r.writeHead(404, h); r.end('{}');
});
const wss = new WebSocketServer({ noServer: true, maxPayload: 4096, perMessageDeflate: false });
const ipOf = q => String(q.headers['x-forwarded-for'] || q.socket.remoteAddress || '').split(',')[0].trim();
server.on('upgrade', (q, s, head) => {
  s.on('error', () => {}); const no = c => { s.write(`HTTP/1.1 ${c}\r\nConnection: close\r\n\r\n`); s.destroy(); };
  if (q.url.split('?')[0] !== '/ws') return no('404 Not Found'); if (!ORIGIN.test(q.headers.origin || '')) return no('403 Forbidden');
  const ip = ipOf(q), I = ips.get(ip) || { n: 0, makes: 0, joins: 0, t: now() }; if (wss.clients.size >= LIM.conns || I.n >= LIM.perIp) return no('429 Too Many Requests');
  ips.set(ip, I); wss.handleUpgrade(q, s, head, ws => { I.n++; open(ws, I); });
});

const send = (ws, o) => { if (ws && ws.readyState === 1) ws.send(JSON.stringify(o)); };
const seatView = s => s && { on: !!s.ws, away: !!s.away, touch: s.touch, ready: !!s.pick, ended: s.ended };
const tell = r => { const o = { t: 'st', phase: r.phase, id: r.id, wins: r.wins, seats: r.seats.map(seatView) }; for (const s of r.seats) if (s) send(s.ws, o); };
const all = (r, o) => { for (const s of r.seats) if (s) send(s.ws, o); };
function code() { for (let k = 0; k < 50; k++) { let c = ''; for (const b of crypto.randomBytes(4)) c += ABC[b % ABC.length]; if (!rooms.has(c)) return c; } return null; }
const mk = (ws, touch) => ({ key: crypto.randomBytes(12).toString('hex'), ws, touch, pick: null, away: 0, gone: 0, spent: 0, ended: true, at: now() });
const hello = (ws, r, i, back) => send(ws, { t: 'room', code: r.code, me: i, key: r.seats[i].key, back });
function detach(ws) { const r = ws.room; if (!r) return; ws.room = null; const s = r.seats.find(q => q && q.ws === ws); if (s) { s.ws = null; s.gone = now(); } r.t = now(); tell(r); }
function finish(r, why, w) { if (r.phase !== 'fight') return; r.phase = 'lobby'; if (w >= 0 && !r.scored) { r.wins[w]++; r.scored = true; } for (const s of r.seats) if (s) s.ended = true; if (why) all(r, { t: 'over', id: r.id, why, w }); }
function leave(ws) { const r = ws.room; if (!r) return; const i = r.seats.findIndex(s => s && s.ws === ws); ws.room = null; if (i < 0) return; r.seats[i] = null; if (!r.seats[1 - i]) return rooms.delete(r.code); finish(r, 'quit', 1 - i); r.wins = [0, 0]; r.seats[1 - i].pick = null; tell(r); }
function begin(r, re) {
  const [a, b] = r.seats; r.id = r.id % 250 + 1; r.phase = 'fight'; r.scored = false; r.play = [a.pick, b.pick]; for (const s of r.seats) { s.pick = null; s.ended = false; s.spent = 0; s.away = s.away ? now() : 0; }
  r.cfg = { t: 'go', id: r.id, seed: crypto.randomBytes(4).readUInt32LE() >>> 1, k: r.play, loose: [a.touch, b.touch], motion: a.touch || b.touch, re: re ? 1 : 0 }; all(r, r.cfg); tell(r);
}
const tryBegin = r => { const [a, b] = r.seats; if (a && b && a.ws && b.ws && a.pick && b.pick && (r.phase === 'lobby' || (a.ended && b.ended))) begin(r); };

function open(ws, I) {
  ws.tok = LIM.burst; ws.tt = now(); ws.alive = now(); ws.room = null; if (ws._socket) ws._socket.setNoDelay(true);
  const cap = k => { if (now() - I.t > LIM.win) { I.t = now(); I.makes = I.joins = 0; } return ++I[k] > LIM[k]; };
  ws.on('pong', () => { ws.alive = now(); }); ws.on('error', () => {}); ws.on('close', () => { I.n--; detach(ws); });
  ws.on('message', (d, bin) => {
    const t = now(); ws.alive = t; ws.tok = Math.min(LIM.burst, ws.tok + (t - ws.tt) / 1000 * LIM.rate); ws.tt = t; if (--ws.tok < 0) return ws.close(4008, 'rate');
    const r = ws.room; if (!bin && d.length > LIM.msg && !d.toString('latin1', 0, 12).startsWith('{"t":"sig"')) return ws.close(4000, 'big');
    if (bin) { if (!r || d.length < 6 || d.length > 160) return; r.t = t; const i = r.seats[0] && r.seats[0].ws === ws ? 0 : 1, p = r.seats[1 - i]; if (p && p.ws && p.ws.readyState === 1 && p.ws.bufferedAmount < 65536) p.ws.send(d); return; }
    let m; try { m = JSON.parse(d.toString()); } catch (e) { return ws.close(4000, 'junk'); } if (!m || typeof m !== 'object') return ws.close(4000, 'junk');
    if (m.t === 'p') return send(ws, { t: 'q', n: m.n | 0 }); if (r) r.t = t;
    const s = r && r.seats.find(q => q && q.ws === ws);
    switch (m.t) {
      case 'create': { if (r) leave(ws); if (cap('makes')) return send(ws, { t: 'err', e: 'slow' }); const c = rooms.size < LIM.rooms && code(); if (!c) return send(ws, { t: 'err', e: 'busy' });
        const q = { code: c, v: String(m.v).slice(0, 16), seats: [mk(ws, !!m.touch), null], phase: 'lobby', id: 0, wins: [0, 0], born: t, t }; rooms.set(c, q); ws.room = q; hello(ws, q, 0); tell(q); break; }
      case 'join': { if (r) leave(ws); if (cap('joins')) return send(ws, { t: 'err', e: 'slow' }); const q = rooms.get(String(m.code).toUpperCase().slice(0, 4)); if (!q) return send(ws, { t: 'err', e: 'none' });
        if (q.v !== String(m.v).slice(0, 16)) return send(ws, { t: 'err', e: 'ver' }); let i = q.seats.findIndex(x => !x); if (i < 0 && q.phase === 'lobby' && !q.seats[1].ws && t - q.seats[1].gone > 20e3) i = 1; if (i < 0) return send(ws, { t: 'err', e: 'full' });
        q.seats[i] = mk(ws, !!m.touch); q.wins = [0, 0]; q.t = t; ws.room = q; hello(ws, q, i); tell(q); break; }
      case 'back': { const q = rooms.get(String(m.code).toUpperCase().slice(0, 4)), i = q ? q.seats.findIndex(x => x && x.key === m.key) : -1; if (i < 0) return send(ws, { t: 'err', e: 'gone' }); if (r && r !== q) leave(ws);
        const x = q.seats[i]; if (x.ws && x.ws !== ws) { const o = x.ws; o.room = null; o.close(4001, 'moved'); } if (x.gone) x.spent += t - x.gone; x.ws = ws; x.gone = 0; x.away = 0; q.t = t; ws.room = q; hello(ws, q, i, true); if (q.phase === 'fight' && !x.ended) { if (m.id === q.id) all(q, { t: 'on', i }); else { finish(q, 'lost', 1 - i); } } tell(q); tryBegin(q); break; }
      case 'pick': if (!s) return; if (!(r.phase === 'lobby' || s.ended)) return; s.pick = CHARS.includes(m.k) ? m.k : null; tell(r); tryBegin(r); break;
      case 'touch': if (s) { s.touch = !!m.touch; tell(r); } break;
      case 'away': if (s && !!s.away !== !!m.on) { if (s.away) s.spent += t - s.away; s.away = m.on ? t : 0; tell(r); if (!m.on && r.phase === 'fight') all(r, { t: 'on', i: r.seats.indexOf(s) }); } break;
      case 'end': if (s && r.phase === 'fight' && m.id === r.id && !s.ended) { s.ended = true; const w = [-1, 0, 1].includes(m.w) ? m.w : -1; if (!r.scored && w >= 0) { r.wins[w]++; r.scored = true; } if (r.seats.every(q => !q || q.ended)) r.phase = 'lobby'; tell(r); tryBegin(r); } break;
      case 'desync': if (s && r.phase === 'fight' && m.id === r.id) { console.log('desync', JSON.stringify(r.play), m.n | 0); if (r.re === r.id) { finish(r, 'desync', -1); tell(r); } else { r.seats[0] && r.seats[1] && (r.seats[0].pick = r.play[0], r.seats[1].pick = r.play[1], begin(r, true), r.re = r.id); } } break;
      // 兩台要直接連線時互相交換的資料，原樣轉給對方，不看也不記
      case 'sig': if (s && ['offer', 'answer', 'ice', 'name'].includes(m.k) && typeof m.s === 'string' && (s.sigs = (s.sigs || 0) + 1) < 400) { const p = r.seats.find(q => q && q !== s); if (p) send(p.ws, { t: 'sig', k: m.k, s: m.s }); } break;
      case 'leave': leave(ws); break;
    }
  });
}
// 每秒巡一次：離開太久算棄權，空房間收掉
let beat = 0; const timer = setInterval(() => {
  const t = now(); if (t - beat > LIM.ping) { beat = t; for (const ws of wss.clients) { if (t - ws.alive > LIM.ping * 3) ws.terminate(); else ws.ping(); } }
  for (const r of rooms.values()) {
    if (r.phase === 'fight') { const late = r.seats.map(s => { if (!s || s.ended) return 0; const q = s.gone || s.away; return q && (t - q > LIM.away || t - q + s.spent > LIM.awayAll) ? t - q : 0; }); if (late[0] || late[1]) { finish(r, 'timeout', late[0] && late[1] ? -1 : late[0] ? 1 : 0); tell(r); } }
    const on = r.seats.some(s => s && s.ws); if ((!on && t - r.t > LIM.idle) || t - r.t > LIM.idle * 2 || t - r.born > LIM.life) { all(r, { t: 'err', e: 'old' }); for (const s of r.seats) if (s && s.ws) s.ws.room = null; rooms.delete(r.code); }
  }
  for (const [k, I] of ips) if (I.n <= 0 && t - I.t > LIM.win) ips.delete(k);
}, 1000);
const port = +process.env.PORT || 8787; server.listen(port, () => console.log('房間伺服器開在', port));
for (const g of ['SIGTERM', 'SIGINT']) process.on(g, () => { clearInterval(timer); for (const r of rooms.values()) all(r, { t: 'err', e: 'restart' }); setTimeout(() => process.exit(0), 300); });

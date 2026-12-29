// 連線房間：開房間、加入、斷線自動接回來。對打的同步在 roll.js。
// 按鍵有三條路，隨時挑最好的走，斷了就換：
//   0 房間伺服器轉送：一進房間就有。  1 兩台直接連線（WebRTC）：最快，不是每個網路都接得通。
//   2 快車道：接不通直連、房間伺服器又遠的時候，叫醒新加坡那台備用伺服器來轉送。
(function (root) {
const G = root.G = root.G || {};
const LOCAL = typeof location !== 'undefined' && /^(localhost|127\.0\.0\.1)$/.test(location.hostname);
const CF = { u: 'https://critter-burst-server.yisoapp.workers.dev' }, SPARE = { u: 'https://critter-burst-server.onrender.com', sleepy: true, mark: 'X' };
// 平常走 Cloudflare（隨時待命）；它今天的免費額度用完或連不上，開房間就改走備用的 Render（要等它醒）。備用房間的代碼前面多一個 X
// CrazyGames 版只用 Cloudflare：備用的 Render 每月時數和其他網站共用，不能讓外面的人流一直叫醒它
const PORTAL = !!root.CG_BUILD; G.HOSTS = LOCAL ? [{ u: 'http://localhost:8787' }] : PORTAL ? [CF] : [CF, SPARE]; G.HOSTMAP = { cf: CF, render: SPARE };
// claude.ai 的預覽頁不能往外連線，那裡就不顯示連線對戰
G.netOK = typeof location !== 'undefined' && /^https?:$/.test(location.protocol) && !/claude[a-z]*\.(ai|com)$/.test(location.hostname);
const ERR = { none: '找不到這個房間。代碼打錯了，或房間已經關了。如果代碼沒錯，請朋友重新整理網頁再開一間。', full: '這個房間已經有兩個人了。', ver: '你們兩邊的遊戲版本不一樣。兩個人都重新整理網頁，再試一次。', slow: '試太多次了，過幾分鐘再來。', busy: '現在房間滿了，晚一點再開。', old: '這個房間放太久，已經關了。再開一間就好。', restart: '伺服器剛剛重新啟動，房間不見了。再開一間就好。', gone: '房間已經關了。再開一間就好。', wake: '連不上對戰伺服器。看一下網路，再試一次。', limit: '對戰伺服器今天的免費額度用完了。再按一次開房間，會改用備用的伺服器。', today: '今天的連線房間都用完了，明天再來。其他玩法照常可以玩。', moved: '這個房間在另一個分頁打開了。' };
const now = () => performance.now(), wait = ms => new Promise(r => setTimeout(r, ms));
let sig = null; const ver = () => sig || (sig = G.simSig());
class Net {
  // on(type, data)：status room state go over error on
  constructor(on, o) { this.on = on; o = o || {}; this.H = o.host ? [typeof o.host === 'string' ? { u: o.host } : o.host] : G.HOSTS; this.h = this.H[0]; this.at = o.at || ''; this.WS = o.WS || root.WebSocket; this.fetch = o.fetch || (root.fetch && root.fetch.bind(root)); this.mem = o.mem || null; this.touch = !!o.touch; this.ws = null; this.code = this.key = null; this.me = 0; this.st = null; this.roll = null; this.dead = true; this.lag = o.lag || null; this.run = 0; this.awayNow = false; this.RTC = o.rtc === false ? null : o.rtc || root.RTCPeerConnection; this.P = [this.path(), this.path(), this.path()]; this.way = 0; this.wayAt = -1e9; this.L = null; this.laneHost = o.lane === undefined ? (this.H.find(h => h.sleepy) || (LOCAL || PORTAL || o.host ? null : SPARE)) : o.lane; }
  // 顯示給人看的代碼和伺服器用的代碼差一個記號
  get room() { return this.code ? this.code.slice(-4) : ''; }
  path() { return { rtt: 0, jit: 0, pt: null, pa: 0, at: -1e9 }; }
  // 現在走哪條路：直連通了而且一秒內有聽到對方，就走直連
  get direct() { return !!this.dc && this.dc.readyState === 'open' && now() - this.P[1].at < 1000; }
  get lane() { return !!this.L && !!this.L.ws && this.L.ws.readyState === 1 && now() - this.P[2].at < 1000; }
  get via() { return this.direct ? 1 : this.way === 2 && this.lane ? 2 : 0; }
  get rtt() { return this.P[this.via].rtt; } get jit() { return this.P[this.via].jit; }
  get seat() { return this.st && this.st.seats[this.me]; } get peer() { return this.st && this.st.seats[1 - this.me]; } get up() { return !!this.ws && this.ws.readyState === 1; }
  // 備用伺服器沒人用會睡著，第一次連要等它醒
  async wake(run) {
    const t0 = now(); let told = false; for (;;) { if (run !== this.run) return false; const c = new AbortController(), k = setTimeout(() => c.abort(), 12e3); try { const r = await this.fetch(this.h.u + '/healthz', { signal: c.signal, cache: 'no-store' }); if (r.ok && (await r.json()).ok) return true; } catch (e) {} finally { clearTimeout(k); }
      if (!told && now() - t0 > 1500) { told = true; this.on('status', 'wake'); } if (now() - t0 > 120e3) return false; await wait(1500); }
  }
  async open(first) {
    this.close(true); this.dead = false; const run = ++this.run; this.on('status', 'connect'); this.first = Object.assign({ v: ver(), touch: this.touch }, first);
    if (this.h.sleepy) { const slow = setTimeout(() => { if (run === this.run && !this.up) this.on('status', 'wake'); }, 2500), ok = await this.wake(run); clearTimeout(slow); if (run !== this.run) return; if (!ok) { this.dead = true; return this.on('error', ERR.wake); } }
    this.dial(this.first);
  }
  create() { this.code = null; this.h = this.H[0]; return this.open({ t: 'create' }); }
  join(code) { this.code = null; this.h = code.length > 4 && this.H.find(h => h.mark === code[0]) || this.H[0]; return this.open({ t: 'join', code: code.slice(-4) }); }
  // 開房間時主要的連不上，換備用的；加入時不能換，房間只在其中一邊
  spare() { const h = this.H[this.H.indexOf(this.h) + 1]; if (!h || !this.first || this.first.t !== 'create' || this.key) return false; this.h = h; this.open({ t: 'create' }); return true; }
  // 重新整理之後回到原本的房間
  resume() { let q = null; try { q = JSON.parse(this.mem && this.mem.getItem('baodeng.room')); } catch (e) {} if (!q || !q.code) return false; this.h = q.code.length > 4 && this.H.find(h => h.mark === q.code[0]) || this.H[0]; this.code = q.code; this.key = q.key; this.open({ t: 'back', code: this.room, key: q.key }); return true; }
  save() { try { if (this.mem) this.code ? this.mem.setItem('baodeng.room', JSON.stringify({ code: this.code, key: this.key })) : this.mem.removeItem('baodeng.room'); } catch (e) {} }
  dial(hi) {
    const c = hi.t === 'create' ? this.at && '?at=' + this.at : '?r=' + hi.code, ws = this.ws = new this.WS(this.h.u.replace(/^http/, 'ws') + '/ws' + c); ws.binaryType = 'arraybuffer'; this.heard = now(); let was = false;
    setTimeout(() => { if (this.ws === ws && ws.readyState === 0) { this.ws = null; try { ws.close(); } catch (e) {} this.lost(false); } }, 8000);
    ws.onopen = () => { was = true; this.heard = now(); this.json(hi); this.tick(); }; ws.onmessage = e => { if (this.ws !== ws) return; this.heard = now(); if (this.lag) this.lag.in(e.data, d => { if (this.ws === ws) this.msg(d); }); else this.msg(e.data); };
    ws.onclose = e => { if (this.ws !== ws) return; this.ws = null; if (this.dead) return; if (e.code === 4001) { this.dead = true; return this.fail(ERR.moved); } this.lost(was); };
  }
  lost() { // 斷了就一直試著接回來；對打中伺服器最多等 30 秒
    if (this.dead) return; if (!this.key) { this.tries = (this.tries || 0) + 1; if (this.tries > 1 && this.spare()) return; if (this.tries > 5) return this.fail(ERR.wake); setTimeout(() => { if (!this.dead && !this.ws) this.dial(this.first); }, 1200); return; }
    this.tries = (this.tries || 0) + 1; this.on('status', 'lost'); if (this.tries > 40) return this.fail(ERR.gone); setTimeout(() => { if (!this.dead && !this.ws) this.dial({ t: 'back', code: this.room, key: this.key, id: this.roll ? this.roll.id : 0 }); }, Math.min(2500, 250 * this.tries));
  }
  fail(m) { const had = this.dead; this.close(); if (!had || m) this.on('error', m); }
  close(quiet) { this.run++; clearInterval(this.timer); this.timer = 0; const ws = this.ws; this.ws = null; this.dead = true; this.tries = 0; if (!quiet) { this.code = this.key = null; this.save(); } this.st = null; this.roll = null; this.unlink(); this.unlane(); if (ws) try { ws.close(); } catch (e) {} }
  leave() { if (this.up) this.json({ t: 'leave' }); const w = this.ws; this.ws = null; this.close(); if (w) setTimeout(() => w.close(), 150); }
  json(o) { if (this.up) this.ws.send(JSON.stringify(o)); }
  bin(b) {
    if (this.direct) { const go = d => { try { if (this.dc && this.dc.readyState === 'open') this.dc.send(d); } catch (e) {} }; if (this.lag && this.lag.drop) this.lag.drop(b, go); else go(b); return true; }
    return this.via === 2 || (!this.up && this.lane) ? this.viaLane(b) : this.viaServer(b);
  }
  viaServer(b) { if (!this.up || !this.code) return false; if (this.lag) this.lag.out(b, d => { if (this.up) this.ws.send(d); }); else this.ws.send(b); return true; }
  tick() { clearInterval(this.timer); let k = 0; this.timer = setInterval(() => { if (!this.up) return; k++; if (k % 8 === 0) this.relink(); if (k % 8 === 0) this.json({ t: 'p' }); if (now() - this.heard > 7000 && (typeof document === 'undefined' || !document.hidden)) { const w = this.ws; this.ws = null; w.close(); return this.lost(true); } if (this.peer && this.peer.on && k % (this.via ? 20 : 2) === 1 && !(this.roll && !this.roll.over && !this.via)) this.probe(0); if (this.peer && this.dc && this.dc.readyState === 'open') this.probe(1); if (k % 2 && this.L && this.L.on) this.probe(2); this.steer(); }, 250); }
  probe(i) { const p = this.P[i], b = new ArrayBuffer(8), v = new DataView(b), t = now(); v.setUint8(0, 2); v.setUint8(1, i); v.setUint16(2, t & 65535); if (p.pt != null) { v.setUint8(6, 1); v.setUint16(4, Math.round(p.pt + t - p.pa) & 65535); } if (!i) return this.viaServer(b); if (i === 2) return this.viaLane(b); const go = d => { try { this.dc.send(d); } catch (e) {} }; if (this.lag && this.lag.drop) this.lag.drop(b, go); else go(b); }
  // 收到對手的資料（兩條路都從這裡進來）
  data(d, i) {
    if (!(d instanceof ArrayBuffer) || d.byteLength < 6 || d.byteLength > 160) return; const t = now(), p = this.P[i]; p.at = t; const v = new DataView(d);
    if (v.getUint8(0) !== 2) { if (this.roll) this.roll.recv(d); return; } if (d.byteLength !== 8) return; p.pt = v.getUint16(2); p.pa = t;
    if (v.getUint8(6)) { const r = (((t - v.getUint16(4)) % 65536) + 65536) % 65536; if (r < 5000) { p.n = (p.n || 0) + 1; if (!p.rtt) p.rtt = r; p.jit += (Math.abs(r - p.rtt) - p.jit) * .2; p.rtt += (r - p.rtt) * .3; } }
  }
  // ---------- 快車道 ----------
  // 挑路：快車道要明顯比較快才換過去，免得跳來跳去。剛換路的時候重複多傳一點，不會漏
  steer() {
    const f = this.roll && !this.roll.over, a = this.P[0], b = this.P[2]; if (f && !this.via && this.roll.rtt) { a.rtt = this.roll.rtt; a.jit = this.roll.jit; }
    const to = this.lane && b.rtt && b.n > 3 && (!a.rtt || !this.up || b.rtt < a.rtt - (this.way === 2 ? 0 : 25)) ? 2 : 0; if (to !== this.way) { this.way = to; if (!this.direct) this.wayAt = now(); }
    if (this.wasDirect !== this.direct) { this.wasDirect = this.direct; this.wayAt = now(); this.dirAt = now(); }
    const p = this.peer, t = now(); if (!p) { this.unlane(); return; } if (this.direct) { if (this.L && t - this.dirAt > 10000) this.unlane(); return; }
    if (this.me === 0 && this.laneHost && this.laneHost !== this.h && p.on && !this.L && a.rtt > 130 && t - (this.linkAt || t) > 3000 && t - (this.laneAt || -1e9) > 20000 && (this.lanes = (this.lanes || 0) + 1) <= 5) { this.laneAt = t; this.dig(null); }
  }
  // 房間主人在備用伺服器開一間小房間，把代碼告訴朋友；兩個人都進去就通了
  async dig(code) {
    this.unlane(); const L = this.L = { ws: null, on: false }, u = this.laneHost.u, t0 = now(); if (!code) for (;;) { try { const r = await this.fetch(u + '/healthz', { cache: 'no-store' }); if (r.ok) break; } catch (e) {} if (this.L !== L) return; if (now() - t0 > 90e3) return this.unlane(); await wait(2000); } if (this.L !== L) return;
    const ws = L.ws = new this.WS(u.replace(/^http/, 'ws') + '/ws'); ws.binaryType = 'arraybuffer'; ws.onopen = () => ws.send(JSON.stringify(code ? { t: 'join', v: 'lane', code } : { t: 'create', v: 'lane' })); ws.onclose = () => { if (this.L === L) this.unlane(); };
    ws.onmessage = e => { if (this.L !== L) return; if (typeof e.data !== 'string') { if (this.lag) this.lag.in(e.data, d => { if (this.L === L) this.data(d, 2); }); else this.data(e.data, 2); return; } let m; try { m = JSON.parse(e.data); } catch (x) { return; } if (m.t === 'err') this.unlane(); else if (m.t === 'room') { L.on = true; if (!code) this.json({ t: 'sig', k: 'lane', s: m.code }); } };
  }
  unlane() { const L = this.L; this.L = null; this.P[2] = this.path(); if (L && L.ws) try { L.ws.close(); } catch (e) {} }
  viaLane(b) { if (!this.L || !this.L.on || this.L.ws.readyState !== 1) return false; const L = this.L, go = d => { if (this.L === L && L.ws.readyState === 1) L.ws.send(d); }; if (this.lag) this.lag.out(b, go); else go(b); return true; }
  // ---------- 直連 ----------
  link(offer) {
    this.unlink(); if (!this.RTC) return; let pc; try { pc = this.pc = new this.RTC({ iceServers: [{ urls: ['stun:stun.cloudflare.com:3478', 'stun:stun.l.google.com:19302'] }] }); } catch (e) { return; }
    const dc = this.dc = pc.createDataChannel('k', { negotiated: true, id: 1, ordered: false, maxRetransmits: 0 }); dc.binaryType = 'arraybuffer'; this.wait = []; this.linkAt = now();
    dc.onmessage = e => { if (this.dc === dc) this.data(e.data, 1); }; dc.onopen = () => { if (this.dc === dc) this.probe(1); }; pc.onicecandidate = e => { if (this.pc === pc && e.candidate && e.candidate.candidate) this.json({ t: 'sig', k: 'ice', s: JSON.stringify(e.candidate) }); };
    if (offer) pc.createOffer().then(o => pc.setLocalDescription(o)).then(() => { if (this.pc === pc) this.json({ t: 'sig', k: 'offer', s: pc.localDescription.sdp }); }).catch(() => {});
  }
  unlink() { const pc = this.pc; this.pc = this.dc = null; this.P[1] = this.path(); if (pc) try { pc.close(); } catch (e) {} }
  async signal(m) {
    if (typeof m.s !== 'string') return; if (m.k === 'name') { const n = G.cleanName ? G.cleanName(m.s) : ''; if (n) this.on('name', n); return; } if (m.k === 'lane') { if (this.laneHost && /^[A-Z2-9]{4}$/.test(m.s)) this.dig(m.s); return; } if (!this.RTC) return; try {
      if (m.k === 'offer') { this.link(false); const pc = this.pc; if (!pc) return; await pc.setRemoteDescription({ type: 'offer', sdp: m.s }); await pc.setLocalDescription(await pc.createAnswer()); if (this.pc !== pc) return; this.json({ t: 'sig', k: 'answer', s: pc.localDescription.sdp }); this.flushIce(pc); }
      else if (m.k === 'answer' && this.pc && !this.pc.remoteDescription) { const pc = this.pc; await pc.setRemoteDescription({ type: 'answer', sdp: m.s }); this.flushIce(pc); }
      else if (m.k === 'ice' && this.pc) { const c = JSON.parse(m.s); if (this.pc.remoteDescription) await this.pc.addIceCandidate(c); else if (this.wait.length < 40) this.wait.push(c); }
    } catch (e) {}
  }
  flushIce(pc) { const w = this.wait; this.wait = []; for (const c of w) pc.addIceCandidate(c).catch(() => {}); }
  // 兩個人都在，由開房間那邊起頭；直連斷了每 8 秒再試一次
  relink() { const p = this.peer, on = !!(p && p.on && this.up); if (on && !this.linkAt) this.linkAt = now();  if (!p) { if (this.pc) this.unlink(); return; } if (this.me === 0 && on && this.RTC && (!this.pc || (!this.direct && now() - this.linkAt > 8000 && (this.links = (this.links || 0) + 1) < 6))) this.link(true); }
  msg(d) {
    if (typeof d !== 'string') {
      this.data(d, 0); return;
    }
    let m; try { m = JSON.parse(d); } catch (e) { return; }
    switch (m.t) {
      case 'room': this.code = (this.h.mark || '') + m.code; this.key = m.key; this.me = m.me ? 1 : 0; this.tries = 0; this.save(); this.awayNow = false; this.on('room', m); if (m.back && this.roll) this.roll.resync(); if (typeof document !== 'undefined' && this.isAway && this.isAway()) this.away(true); break;
      case 'st': this.st = m; if (m.id && this.roll && m.phase === 'lobby' && !this.roll.over && m.seats[this.me] && m.seats[this.me].ended && this.roll.id === (m.id & 255) && !this.roll.told) { this.roll.dead = true; } this.relink(); this.on('state', m); break;
      case 'sig': this.signal(m); break;
      case 'go': { const o = { a: m.k[0], b: m.k[1], seed: m.seed, me: this.me, loose: m.loose, motion: m.motion, id: m.id, rtt: this.rtt, delay: G.netDelay(this.rtt + this.jit * 2), send: b => this.bin(b), lossy: () => this.direct || now() - this.wayAt < 1500, every: () => this.via ? 1 : this.rtt > 350 ? 2 : 3 }; this.roll = new G.Roll(o); this.go = m; this.on('go', m); break; }
      case 'over': if (this.roll && m.id === this.roll.id) { this.on('over', m); } break;
      case 'on': if (this.roll) this.roll.resync(); this.on('on', m); break;
      case 'err': if (m.e === 'limit') { if (this.spare()) break; if (this.key && this.direct && this.roll && !this.roll.over) break; } // 直接連線打到一半，先把這場打完
        this.dead = true; this.fail(ERR[m.e === 'limit' && !this.H[this.H.indexOf(this.h) + 1] ? 'today' : m.e] || ERR.gone); break;
    }
  }
  pick(k) { this.json({ t: 'pick', k }); }
  setTouch(v) { this.touch = v; this.json({ t: 'touch', touch: v }); }
  away(v) { if (v === this.awayNow) return; this.awayNow = v; this.json({ t: 'away', on: v }); }
  end(w) { if (this.roll && !this.roll.told) { this.roll.told = true; this.json({ t: 'end', id: this.roll.id, w }); } }
  desync() { const r = this.roll; if (r && !r.told) { r.told = true; r.dead = true; this.json({ t: 'desync', id: r.id, n: r.bad && r.bad.n }); } }
  // 連線好不好：0 斷 1 偏慢 2 普通 3 順
  quality() { const r = this.roll && !this.roll.over ? this.roll.rtt : this.rtt, j = this.roll && !this.roll.over ? this.roll.jit : this.jit; if (!this.via && (!this.up || !this.peer || !this.peer.on)) return { q: 0, ms: 0 }; return { q: !r ? 3 : r + j * 2 < 130 ? 3 : r + j * 2 < 240 ? 2 : 1, ms: Math.round(r) }; }
}
Net.ERR = ERR; G.Net = Net; if (typeof module !== 'undefined') module.exports = G;
})(typeof window !== 'undefined' ? window : globalThis);

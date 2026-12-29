// 連線同步：兩邊各跑一份規則，只傳按鍵。對手的按鍵還沒到就先猜（照上一格），猜錯就退回那一格重算。
// 不碰網路也不碰畫面：send 由外面給，收到的封包丟進 recv。瀏覽器和 Node 測試共用。
(function (root) {
const G = root.G = root.G || {};
const MAX = 10, KEEP = MAX + 3, EVERY = 30, HEAD = 28, MASK = 0x7ff, FMS = 1000 / 60;
const HOLD = { ko: 1, timeup: 1, match: 1 }; // 這幾件大事等確定了才演出
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
// 依照兩人之間的來回時間（毫秒）決定自己的按鍵晚幾格生效
G.netDelay = rtt => { const f = rtt / 2 / FMS; return f <= 4 ? 2 : f <= 8 ? 3 : 4; };
class Roll {
  // o: a b seed me loose[2] motion id delay send(ArrayBuffer) now()
  constructor(o) {
    this.o = o; this.me = o.me; this.id = o.id & 255; this.delay = o.delay == null ? 2 : o.delay; this.now = o.now || (() => performance.now());
    this.sim = new G.Sim(o.a, o.b, { seed: o.seed, rounds: 2, meter: 60, motion: !!o.motion, time: o.time || G.RULES.ROUND_SEC }); this.sim.f.forEach((f, i) => f.loose = !!(o.loose && o.loose[i]));
    this.first = this.sim.events; this.sim.events = [];
    this.n = 0; this.mine = new Array(this.delay).fill(0); this.his = []; this.used = []; this.snap = new Array(KEEP); this.checked = 0; this.sent = 0;
    this.hm = new Map(); this.hh = new Map(); this.hq = []; this.hNext = EVERY; this.same = 0; this.bad = null;
    this.log = []; this.held = []; this.out = []; this.over = false;
    this.ack = 0; this.rn = 0; this.rtt = o.rtt || 0; this.jit = 0; this.adv = 0; this.hisAdv = 0; this.lastTs = 0; this.lastAt = -1; this.heard = this.now(); this.beat = 0;
    this.stat = { roll: 0, frames: 0, max: 0, stall: 0, hist: new Array(MAX + 1).fill(0) };
  }
  get lead() { return this.n - this.his.length; }
  // 可以往前走一格嗎？對手太久沒消息就停下來等
  ready() { this.fix(); return this.over || this.lead < MAX; }
  // 跑多快：比對手超前就放慢一點點，讓他追上
  rate() { if (this.over || this.lastAt < 0) return 1; const d = (this.adv - this.hisAdv) / 2; return d > .6 ? 1 - Math.min(.12, d * .03) : d < -.6 ? 1.015 : 1; }
  get lossy() { return !!(this.o.lossy && this.o.lossy()); }
  wait() { this.stat.stall++; if (this.now() - this.beat > (this.lossy ? 30 : 90)) this.flush(); }
  // 走一格。回傳這一格要演出的事件
  tick(raw) {
    this.fix(); if (!this.over) this.mine.push(raw & MASK);
    // 經房間伺服器轉送時，按鍵沒變就不用每格都送（對手本來就先猜「照上一格」），有變馬上送。省伺服器的額度
    const w = this.o.every && !this.over && !this.lossy ? this.o.every() : 1, m = this.mine.length; if (w < 2 || this.mine[m - 1] !== this.mine[m - 2] || m - this.sent >= w) this.go = true;
    this.run(true); this.release(); if (this.go || this.over) { this.go = false; this.flush(); } const e = this.first ? this.first.concat(this.out) : this.out; this.first = null; this.out = []; return e;
  }
  run(live) {
    const n = this.n, s = this.sim; this.snap[n % KEEP] = { n, s: s.save() };
    const h = this.over ? 0 : n < this.his.length ? this.his[n] : this.his.length ? this.his[this.his.length - 1] : 0, m = this.over ? 0 : this.mine[n]; this.used[n] = h;
    s.events = []; this.me ? s.step(h, m) : s.step(m, h); this.n++; if (live) this.stat.frames++;
    for (const e of s.events) this.event(e, n); s.events = [];
    if (this.checked === n && n < this.his.length) this.checked = this.n;
    if (!this.over && s.phase === 'done' && this.his.length >= this.n - s.pt) this.over = true; // 分出勝負之前的按鍵都確定了，後面不用再等
  }
  // 事件只演一次：重算時同一件事前後差幾格都算同一件
  event(e, n) {
    const k = e.type + '|' + (e.i == null ? '' : e.i) + '|' + (e.id || e.k || '') + '|' + (e.n == null ? '' : e.n);
    const old = this.log.find(q => q.re && q.k === k && Math.abs(q.n - n) <= 5); if (old) { old.re = false; old.n = n; return; }
    if (HOLD[e.type]) { this.held.push({ e, n }); return; }
    this.log.push({ k, n, re: false }); if (this.log.length > 160) this.log.splice(0, 60); this.out.push(e);
  }
  release() { if (!this.held.length) return; this.held = this.held.filter(q => { if (q.n < this.his.length || this.over) { this.out.push(q.e); return false; } return true; }); }
  // 對手真正的按鍵到了：檢查有沒有猜錯，猜錯就倒回去
  fix() {
    if (this.over) return; const to = Math.min(this.his.length, this.n); let r = -1; for (let i = this.checked; i < to; i++) if (this.used[i] !== this.his[i]) { r = i; break; }
    if (r >= 0) {
      const S = this.snap[r % KEEP], end = this.n, d = end - r; if (!S || S.n !== r) { this.bad = { n: r, why: 'snap' }; return; }
      for (const q of this.log) if (q.n >= r) q.re = true; this.held = this.held.filter(q => q.n < r);
      this.sim.load(S.s); this.n = r; this.stat.roll++; this.stat.max = Math.max(this.stat.max, d); this.stat.hist[Math.min(MAX, d)]++; while (this.n < end) this.run(false);
      for (const q of this.log) q.re = false;
    }
    if (to > this.checked) this.checked = to;
    this.verify();
  }
  // 每 EVERY 格算一次核對碼（只算兩邊按鍵都確定的那一格）
  verify() {
    while (this.hNext <= this.checked) {
      const k = this.hNext, S = k === this.n ? this.sim : (this.snap[k % KEEP] || {}).n === k ? this.snap[k % KEEP].s : null; this.hNext += EVERY; if (!S) continue;
      const h = G.Sim.prototype.hash.call(S); this.hm.set(k, h); this.hq.push([k, h]); this.match(k);
    }
  }
  match(k) { if (!this.hm.has(k) || !this.hh.has(k)) return; if (this.hm.get(k) !== this.hh.get(k)) { if (!this.bad) this.bad = { n: k, why: 'hash' }; } else this.same++; this.hm.delete(k); this.hh.delete(k); }
  // ---------- 封包 ----------
  flush() {
    // 直連會掉封包：每次都從對手確定收到的地方重傳，不用等補
    const ls = this.lossy; if (ls || this.wasLossy) this.sent = Math.min(this.sent, this.ack); this.wasLossy = ls;
    const t = this.now(); this.beat = t; const from = this.sent, c = Math.min(60, this.mine.length - from), b = new ArrayBuffer(HEAD + c * 2), v = new DataView(b), h = this.hq.shift();
    v.setUint8(0, 1); v.setUint8(1, this.id); v.setUint32(2, this.n); v.setUint32(6, this.his.length); v.setInt8(10, clamp(Math.round(this.adv * 4), -127, 127)); v.setUint16(11, t & 65535); v.setUint16(13, this.lastAt < 0 ? 0 : Math.round(this.lastTs + t - this.lastAt) & 65535);
    v.setUint8(15, this.lastAt < 0 ? 0 : 1); v.setUint32(16, h ? h[0] : 0); v.setUint32(20, h ? h[1] : 0); v.setUint32(24, from); for (let i = 0; i < c; i++) v.setUint16(HEAD + i * 2, this.mine[from + i]);
    if (this.o.send(b) === false) { if (h) this.hq.unshift(h); return; } this.sent += c; if (!ls && this.sent < this.mine.length && c === 60) this.flush();
  }
  // 斷線回來：請對手從我有的地方接著傳
  resync() { const b = new ArrayBuffer(6), v = new DataView(b); v.setUint8(0, 3); v.setUint8(1, this.id); v.setUint32(2, this.his.length); this.o.send(b); }
  recv(b) {
    if (!(b instanceof ArrayBuffer) || b.byteLength < 6) return false; const v = new DataView(b), y = v.getUint8(0); if (v.getUint8(1) !== this.id) return false;
    if (y === 3) { const k = v.getUint32(2); if (k <= this.mine.length) { this.ack = Math.max(this.ack, k); this.sent = Math.min(this.sent, k); this.flush(); } return true; }
    if (y !== 1 || b.byteLength < HEAD || (b.byteLength - HEAD) % 2) return false; const t = this.now(), c = (b.byteLength - HEAD) / 2, from = v.getUint32(24), rn = v.getUint32(2); if (c > 60) return false;
    this.heard = t; this.lastTs = v.getUint16(11); this.lastAt = t; if (v.getUint8(15)) { const d = (t - v.getUint16(13)) % 65536, r = ((d % 65536) + 65536) % 65536; if (r < 5000) this.ping(r); }
    if (from > this.his.length) { if (t - (this.asked || -1e9) > 500) { this.asked = t; this.resync(); } } else for (let i = this.his.length - from; i < c; i++) { if (this.his.length > this.n + 600) break; this.his.push(v.getUint16(HEAD + i * 2) & MASK); }
    const ak = v.getUint32(6); if (ak <= this.mine.length) this.ack = Math.max(this.ack, ak);
    if (rn >= this.rn && rn < this.n + 36000) { this.rn = rn; const a = this.n - (rn + this.rtt / 2 / FMS); this.adv += (clamp(a, -30, 30) - this.adv) * .1; } if (rn === this.rn) this.hisAdv = v.getInt8(10) / 4;
    const hk = v.getUint32(16); if (hk && hk < this.n + 3600 && this.hh.size < 200) { this.hh.set(hk, v.getUint32(20)); this.match(hk); } return true;
  }
  ping(r) { if (!this.rtt) this.rtt = r; this.jit += (Math.abs(r - this.rtt) - this.jit) * .06; this.rtt += (r - this.rtt) * .08; }
}
Roll.MAX = MAX; G.Roll = Roll;
if (typeof module !== 'undefined') module.exports = G;
})(typeof window !== 'undefined' ? window : globalThis);

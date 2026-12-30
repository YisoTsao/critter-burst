// 畫角色的那一段（WebGL，沒有就用 2D），加上兩格規則之間的補間。
// 規則固定每秒 60 格；螢幕是 75、120、144 赫茲或慢動作的時候，畫面用上一格和這一格算出中間的樣子，才不會一頓一頓。
(function (root) {
const G = root.G, V = G.View.prototype, FT = G.FT, FXS = 760, lerp = (a, b, t) => a + (b - a) * t, clamp = (v, a, b) => v < a ? a : v > b ? b : v, EL = G.EL;
const HEX = {}, rgb = c => HEX[c] || (HEX[c] = c.length === 4 ? [1, 2, 3].map(i => parseInt(c[i] + c[i], 16) / 255) : [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16) / 255));
let B = null; G.body = () => B; G.useBody = b => { B = b && b.ok ? b : null; return B; };
V.cell = function () { return Math.round(FXS * this.q); };
V.kOf = function () { return this.cam.z * this.q; };
// ---------- 蓋在身上的顏色：打中閃白、被特效照到 ----------
V.skin = function (f, sim) { const rl = this.rimLight(f, sim), O = [0, 0, 0, 1], add = (c, a) => { if (a <= 0) return; const r = rgb(c), k = 1 - a; for (let i = 0; i < 3; i++) O[i] = O[i] * k + r[i] * a; O[3] *= k; }; const i = rl.k > .05 ? rl.k * .5 : 0; if (rl.k > .05) add(rl.col, Math.min(.24, rl.k * .24)); if (this.soot[f.i] > 0) add('#17090f', Math.min(.78, this.soot[f.i] * .02)); if (this.fl[f.i] > 0) add('#ffffff', this.fl[f.i] > 2 ? .92 : .4); if (f.inv > 0 && f.st === 'wake' && Math.floor(this.t) % 4 < 2) add('#ffffff', .35); return { rl, i, O }; };
// 只畫一個人，放在 GL 畫布的第幾格。傳回 [畫布, 那一格的左邊]
V.solo = function (f, o, slot) { if (!B || !B.ok) return null; const N = this.cell(), k = this.kOf(), s = slot == null ? f.i : slot; B.size(N); const r = B.begin(k, f.face, N / 2, N * .7); G.drawFighter(r, f, this.pose[f.i], this.v[f.i], { alt: o.alt }); B.end(s, o); return [B.pic(), s * N]; };
V.solo2 = function (f, alt) { const N = this.cell(), k = this.kOf(), c = this.sc && this.sc.width === N ? this.sc : this.sc = G.mk(N, N), x = c.getContext('2d', { willReadFrequently: true }); x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = 'source-over'; x.globalAlpha = 1; x.clearRect(0, 0, N, N); x.setTransform(k * f.face, 0, 0, -k, N / 2, N * .7); G.drawFighter(x, f, this.pose[f.i], this.v[f.i], { alt }); x.setTransform(1, 0, 0, 1, 0, 0); return c; };
const isAlt = (f, sim) => sim.f[0].key === sim.f[1].key && f.i === 1; G.isAlt = isAlt;
const f0 = V.fighter, sh0 = V.shape;
// 顯示卡中途斷線（手機切出去、記憶體不夠）時改用 2D 畫：那條路要用的離屏畫布平常只留 8 像素，這時補成夠大的
V.flat = function () { const N = this.cell(); if (this.A.width === N) return; this.A = G.mk(N, N); this.B = G.mk(N, N); this.ax = this.A.getContext('2d'); this.bx = this.B.getContext('2d'); };
V.fighter = function (f, sim, want) {
  if (!B || !B.ok || !FT[f.key]) { this.flat(); return f0.call(this, f, sim, want); } const x = this.x, q = this.q, N = this.cell(), k = this.kOf();
  if (this.glf !== this.dn) { // 這一次畫面的第一個人：兩個一起畫好，主畫面只要取一次
    this.glf = this.dn; B.size(N); this.at = []; for (const e of sim.f) { const jx = sim.stop > 0 && ['hit', 'launch', 'cine'].includes(e.st) ? (Math.floor(this.t) % 2 ? 4 : -4) : 0, [sx, sy] = this.scr(e.x, e.y), X = (sx + jx) * q - N / 2, Y = sy * q - N * .7, ix = Math.floor(X), iy = Math.floor(Y), S = this.skin(e, sim), o = 4.6 * k / N, c = rgb(S.rl.col); const r = B.begin(k, e.face, N / 2 + X - ix, N * .7 + Y - iy); G.drawFighter(r, e, this.pose[e.i], this.v[e.i], { alt: isAlt(e, sim) }); B.end(e.i, { ov: S.O, ro: [S.rl.bx * o, S.rl.by * o], rc: [c[0], c[1], c[2], S.i] }); this.at[e.i] = [ix, iy]; }
    this.pic = B.pic();
  }
  const p = this.pose[f.i], al = p.a == null ? 1 : p.a, [dx, dy] = this.at[f.i], C = this.pic; if (al <= .01) return; x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = 'source-over';
  { const gy = this.scr(0, 0)[1] * q; x.globalAlpha = .07 * al; x.setTransform(1, 0, 0, -1, 0, 2 * gy + 6 * q); x.drawImage(C, f.i * N, 0, N, N, dx, dy, N, N); x.setTransform(1, 0, 0, 1, 0, 0); } // 地板倒影
  x.globalAlpha = al; x.drawImage(C, f.i * N, 0, N, N, dx, dy, N, N); x.globalAlpha = 1;
  if (want) for (const w of want) if (w.i === f.i) { const L = this.v[f.i].gh, M = N >> 1, P = this.pool = this.pool || []; let c = P.pop(); if (!c || c.width !== M) c = G.mk(M, M); const y = c.getContext('2d'); y.globalCompositeOperation = 'copy'; y.drawImage(C, f.i * N, 0, N, N, 0, 0, M, M); y.globalCompositeOperation = 'source-in'; const g = y.createLinearGradient(0, (N * .7 - 190 * k) / 2, 0, N * .35); g.addColorStop(0, EL[f.c.el].c); g.addColorStop(1, EL[f.c.el].deep); y.fillStyle = g; y.fillRect(0, 0, M, M); L.push({ c, s: 2, x: f.x, y: f.y, z: this.cam.z, t0: this.t, life: w.life, a: w.a }); if (L.length > 7) P.push(L.shift().c); }
};
// 剪影
V.shape = function (f, sim, col, ox, oy) { if (!B || !B.ok) { this.flat(); return sh0.call(this, f, sim, col, ox, oy); } const q = this.q, N = this.cell(), [sx, sy] = this.scr(f.x, f.y), s = this.solo(f, { flat: [...rgb(col[0][0]), 1] }), x = this.x; x.setTransform(1, 0, 0, 1, 0, 0); col.forEach(([c, a, b], i) => { if (i) { B.end(f.i, { flat: [...rgb(c), 1] }); s[0] = B.pic(); } x.drawImage(s[0], s[1], 0, N, N, sx * q - N / 2 + a * q, sy * q - N * .7 + b * q, N, N); }); this.glf = -1; };
// ---------- 補間 ----------
const tk = V.tick, dw = V.draw, rs = V.reset;
const lists = v => [v.fx.p, v.fx.back, v.fx.fl, v.m0, v.m1, v.over && v.over.P];
const snap = (v, sim) => { const c = v.cam; return { c: [c.x, c.y, c.z, c.sx, c.sy, v.az || 1, v.ay || 0, v.pz, v.tilt], f: sim.f.map(f => [f.x, f.y, f.face]), p: v.pose, t: v.t, fl: sim.flash ? sim.flash.t : 0, sh: v.shat ? v.shat.t : 0 }; };
V.reset = function () { rs.call(this); this.S0 = this.S1 = null; this.dn = 0; this.glf = -1; };
V.tick = function (sim) { for (const L of lists(this)) if (L) for (const q of L) { q._x = q.x; q._y = q.y; q._t = q.t; q._a = q.a; } this.S0 = this.S1; tk.call(this, sim); this.S1 = snap(this, sim); };
V.draw = function (sim, ui) {
  this.dn = (this.dn || 0) + 1; const a = ui && ui.a != null ? ui.a : 1, P = this.S0, N = this.S1; if (a >= .999 || !P || !N) return dw.call(this, sim, ui);
  const c = this.cam, K = this.pose, F = sim.flash, H = this.shat, back = [], T = this.t, m = (i) => lerp(P.c[i], N.c[i], a);
  c.x = m(0); c.y = m(1); c.z = m(2); c.sx = m(3); c.sy = m(4); this.az = m(5); this.ay = m(6); this.pz = m(7); this.tilt = m(8); this.t = T - 1 + a; if (F && P.fl > N.fl) F.t = lerp(P.fl, N.fl, a); if (H && P.sh && H.t > P.sh) H.t = lerp(P.sh, N.sh, a);
  sim.f.forEach((f, i) => { const A = P.f[i], Z = N.f[i]; if (Math.abs(A[0] - Z[0]) < 150 && Math.abs(A[1] - Z[1]) < 150) { f.x = lerp(A[0], Z[0], a); f.y = lerp(A[1], Z[1], a); } }); if (P.p && K) this.pose = K.map((p, i) => { const R = FT[sim.f[i].key]; return R && R.rig.tween && P.p[i] && P.p[i] !== p && P.f[i][2] === N.f[i][2] ? R.rig.tween(P.p[i], p, a) : p; });
  for (const L of lists(this)) if (L) for (const q of L) if (q._t !== undefined && q._x !== undefined) { back.push(q, q.x, q.y, q.t, q.a); q.x = lerp(q._x, q.x, a); q.y = lerp(q._y, q.y, a); if (q.t != null) q.t = lerp(q._t, q.t, a); if (typeof q._a === 'number') q.a = lerp(q._a, q.a, a); }
  try { dw.call(this, sim, ui); } finally { [c.x, c.y, c.z, c.sx, c.sy, this.az, this.ay, this.pz, this.tilt] = N.c; this.t = T; this.pose = K; if (F && P.fl > N.fl) F.t = N.fl; if (H && P.sh) H.t = N.sh; sim.f.forEach((f, i) => { f.x = N.f[i][0]; f.y = N.f[i][1]; }); for (let i = 0; i < back.length; i += 5) { const q = back[i]; q.x = back[i + 1]; q.y = back[i + 2]; q.t = back[i + 3]; q.a = back[i + 4]; } }
};
if (typeof module !== 'undefined') module.exports = G;
})(typeof globalThis !== 'undefined' ? globalThis : this);

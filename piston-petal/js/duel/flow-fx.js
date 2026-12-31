// 新系統的畫面和聲音：氣有幾條、MAX 的時間、防禦條，閃身、小跳、跑步、彈牆、破防、受身、自由取消的回饋。只讀規則，不改規則。
(function (root) {
const G = root.G, V = G.View.prototype, PI = Math.PI, TAU = PI * 2, W = 1280, INK = '#2a1c14', CREAM = '#fff3dc', R = (a, b) => a + Math.random() * (b - a), FX = G.artfx, F = G.FLOW, few = v => v.few || v.calm;
G.PART.draw.burst2 = (x, q, u) => { const r = q.r * (.4 + .9 * (1 - Math.pow(1 - u, 3))), n = 16; for (const [k, c] of [[1.1, q.c[0]], [1, q.c[1]], [.6, q.c[2]]]) { x.globalAlpha = (1 - u) * (k > 1 ? .8 : 1); x.fillStyle = c; x.beginPath(); for (let i = 0; i < n * 2; i++) { const a = i * PI / n + (q.s || 0) + u * .3, l = i % 2 ? r * k * .62 : r * k * (.9 + .25 * Math.abs(Math.sin(i * 5.3))); x.lineTo(q.x + Math.cos(a) * l, q.y + Math.sin(a) * l); } for (let i = n; i >= 0; i--) { const a = i / n * TAU; x.lineTo(q.x + Math.cos(a) * r * k * u * .95, q.y + Math.sin(a) * r * k * u * .95); } x.closePath(); x.fill('evenodd'); } };
// 畫面邊的一道裂痕：彈牆的時候
G.PART.draw.edge2 = (x, q, u) => { x.save(); x.translate(q.x, q.y); x.scale(-q.d, 1); x.globalAlpha = Math.min(1, (1 - u) * 2); for (const [k, c] of [[1.3, INK], [1, '#fff6e0']]) { x.strokeStyle = c; x.lineWidth = 5 * k * (1 - u * .5); x.lineJoin = 'miter'; for (let i = -3; i <= 3; i++) { x.beginPath(); x.moveTo(0, 0); const a = i * .42, l = q.r * (1 - Math.abs(i) * .12) * Math.min(1, u * 9 + .3); x.lineTo(Math.cos(a) * l * .4, Math.sin(a) * l * .4 + (i % 2 ? 9 : -9)); x.lineTo(Math.cos(a) * l, Math.sin(a) * l); x.stroke(); } } x.restore(); };
const ev = V.event; V.event = function (e, sim) {
  const f = e.i != null && sim.f[e.i], C = f && G.ARTC[f.key], P = f && G.fxPal(f), txt = (s, x, y, col, z, o) => this.msg(Object.assign({ txt: G.tr(s), x, y, col, s: z || 34, life: 46 }, o));
  switch (e.type) {
    case 'hop': this.fx.dust(e.x, 3, 3); break; case 'sjump': this.fx.dust(e.x, 9, 7); FX.ring(this, e.x, 6, 90, '#fff3dc', 7, .2, 13); this.ghost(f, 14, .5); break;
    case 'roll': this.fx.dust(e.x, 7, 6, e.d); this.ghost(f, 12, .45); if (e.uk || e.gc) { FX.ring(this, e.x, 40, 110, e.gc ? '#bfe6ff' : CREAM, 9, undefined, 14); if (e.uk) txt('受身', e.x, 150, '#d9f0ff', 28); } break;
    case 'max': { const y = e.y; this.put({ k: 'burst2', x: e.x, y, r: 210, life: 26, s: R(0, 1), c: C }, true); FX.ring(this, e.x, y, 330, P.hot, 8, undefined, 24); FX.ring(this, e.x, 8, 260, P.main, 11, .2, 24); for (let i = 0; i < (few(this) ? 6 : 14); i++) this.put({ k: 'tongue', x: e.x + R(-60, 60), y: R(0, 60), vx: R(-3, 3), vy: R(6, 15), g: -.1, dr: .93, r: R(12, 26), life: R(20, 36), c: C }); this.flashW(.45, P.hot); this.shake(15); this.punch = Math.max(this.punch, .1); this.fx0 = e.x; this.fy0 = y; this.ghost(f, 22, .8); txt(e.q ? '快速 MAX' : 'MAX', e.x, y + 130, P.hot, 52, { life: 54 }); break; }
    case 'maxend': FX.ring(this, f.x, f.y + 110, 120, '#bba', 5, undefined, 14); break;
    case 'free': FX.ring(this, e.x, e.y, 170, P.hot, 11, undefined, 15); this.put({ k: 'burst2', x: e.x, y: e.y, r: 100, life: 14, s: R(0, 1), c: C }, true); this.ghost(f, 16, .7); this.shake(6); break;
    case 'supcancel': this.put({ k: 'burst2', x: f.x, y: f.y + 110, r: e.mx ? 260 : 170, life: 26, s: R(0, 1), c: C }, true); txt(e.mx ? 'MAX 大招' : '超級取消', f.x, 270, P.hot, e.mx ? 50 : 38, { life: 54 }); if (e.mx) { this.shake(14); this.punch = .12; } break;
    case 'gcancel': FX.ring(this, e.x, e.y, 140, '#bfe6ff', 12, undefined, 15); this.flashW(.2, '#dff2ff'); txt('防禦取消', e.x, e.y + 110, '#cfeaff', 32); break;
    case 'cwire': txt('重反擊！', e.x, e.y + 110, '#ffe14d', 42); this.shake(9); break;
    case 'wire': case 'wall': { const s = e.s || Math.sign(e.x); this.put({ k: 'edge2', x: e.x + s * 34, y: e.y, d: s, r: 170, life: 24 }); if (e.type === 'wire') { this.fx.add({ k: 'pow', x: e.x, y: e.y, r: 110, n: 11, s: R(0, 9), life: 16, col: '#fff3dc', deep: INK }); this.shake(16); } break; }
    case 'crush': this.put({ k: 'burst2', x: e.x, y: e.y, r: 190, life: 26, s: R(0, 1), c: [INK, '#7fc4ff', '#ffffff'] }); if (FX) FX.shards(this, e.x, e.y, 14, 13, PI / 2, 2, ['#1b2f52', '#9fd6ff', '#ffffff']); this.flashW(.4, '#dff2ff'); this.shake(20); this.heavy(e.x, e.y, 3, 1, {}); txt('破防！', e.x, e.y + 100, '#9fdcff', 54, { life: 60 }); break;
    case 'mxhit': { const a = sim.f[1 - e.i], Q = G.fxPal(a), X = G.FT[a.key].fx; this.combo[a.i] = { n: e.n, t: 0, dmg: sim.f[e.i].comboDmg, el: a.c.el }; this.boom(a, e.x, e.y, a.face, e.big ? 4 : 3); this.put({ k: 'burst2', x: e.x, y: e.y, r: e.big ? 300 : 130, life: e.big ? 30 : 15, s: R(0, 1), c: G.ARTC[a.key] }, true); FX.ring(this, e.x, e.y, e.big ? 420 : 170, Q.hot, e.big ? 20 : 9, undefined, e.big ? 26 : 14); this.shake(e.big ? 24 : 11); this.fl[e.i] = 3; if (e.big) { this.flashW(.55, Q.hot); if (X.finale && a.key !== 'mech' && a.key !== 'kohane') X.finale(this, a, [e.x, e.y], sim); } break; }
    case 'stock': (this.sk = this.sk || [0, 0])[e.i] = 18; break;
    case 'nometer': this.msg({ txt: G.tr('氣不夠'), hud: e.i, col: '#ffd9a0', s: 24, life: 40 }); return;
  }
  return ev.call(this, e, sim);
};
const em = V.emit; V.emit = function (sim, f, p) {
  em.call(this, sim, f, p); if (!G.ARTC[f.key]) return;
  if (f.st === 'roll' && f.t % 4 === 1) { this.ghost(f, 9, .35); this.steam(f.x, 6, f.rd * f.face > 0 ? PI : 0, 1, 5, 12, { spread: .3 }); }
  // MAX 的時候身上燒著自己的顏色
  if (f.mx > 0 && !sim.superOn && f.st !== 'down') { const n = few(this) ? 5 : 2; if (this.t % n === 0) this.put({ k: 'tongue', x: f.x + R(-42, 42), y: f.y + R(0, 110), vx: R(-.6, .6) - f.vx * .2, vy: R(3, 7), g: -.12, dr: .96, r: R(11, 21) * (f.mx < 90 ? .7 : 1), life: R(16, 28), c: G.ARTC[f.key] }, true); if (this.t % 9 === 0 && Math.abs(f.vx) > 3) this.ghost(f, 14, .5); if (this.t % 20 === 0) FX.ring(this, f.x, 8, 86, G.fxPal(f).main, 6, .2, 16); }
  if (f.sup && f.sup.mx && f.sup.t % 5 === 0 && f.sup.t < 90) this.put({ k: 'tongue', x: f.x + R(-60, 60), y: R(0, 90), vx: R(-1, 1), vy: R(5, 11), g: -.1, dr: .95, r: R(16, 30), life: R(16, 26), c: G.ARTC[f.key] }, true);
};
// ---------- 血條旁邊：幾條氣、MAX 還剩多久、防禦條 ----------
const hud = V.hud; V.hud = function (sim, ui) {
  hud.call(this, sim, ui); const x = this.x, q = this.q, MX = 122, MW = 268, MY = 102, MH = 12, slab = (a, b, y, h) => { x.beginPath(); x.moveTo(a + h * .4, y); x.lineTo(b + h * .4, y); x.lineTo(b, y + h); x.lineTo(a, y + h); x.closePath(); }; this.sk = this.sk || [0, 0]; this.gv = this.gv || [1, 1];
  for (const f of sim.f) { if (f.stk == null) continue; const i = f.i, el = G.EL[f.c.el], n = Math.min(3, sim.bars(f)), pop = this.sk[i] > 0 ? this.sk[i]-- / 18 : 0; x.setTransform(i ? -q : q, 0, 0, q, i ? W * q : 0, 0); x.globalAlpha = 1;
    if (f.mx > 0) { const k = f.mx / F.max, on = k > .2 || this.t % 10 < 5; const g = x.createLinearGradient(MX, 0, MX + MW, 0); g.addColorStop(0, '#fff'); g.addColorStop(.5, el.hot); g.addColorStop(1, el.c); slab(MX - 1, MX + MW + 1, MY - 1, MH + 2); x.fillStyle = '#3b2b33'; x.fill(); if (on) { slab(MX, MX + MW * k, MY, MH); x.fillStyle = g; x.fill(); } }
    // 防禦條：滿的時候不佔畫面
    const gk = Math.max(0, f.grd / F.guard); this.gv[i] += (gk - this.gv[i]) * .2; if (this.gv[i] < .985) { const lo = gk < .35 && this.t % 12 < 6, a = 112 + 452 - 190, b = 112 + 452; slab(a - 3, b + 3, 60, 10); x.fillStyle = INK; x.fill(); slab(a, b, 62, 6); x.fillStyle = '#4b4048'; x.fill(); slab(b - 190 * this.gv[i], b, 62, 6); x.fillStyle = lo ? '#ffffff' : gk < .35 ? '#ff6a45' : '#8fd2ff'; x.fill(); }
    // 幾條氣：一顆數字徽章，旁邊三顆菱形
    const s = 1 + pop * .5; x.save(); x.translate(MX - 4, MY + 6); x.scale(s, s); for (const [r, c] of [[19, INK], [16, n ? el.c : '#8d6f58'], [12.5, INK]]) { x.fillStyle = c; G.badge(x, 'gear', r); x.fill(); } x.restore();
    for (let k = 0; k < 3; k++) { const on = n > k; x.save(); x.translate(MX + MW * .5 + 74 + k * 19, MY - 11); x.rotate(PI / 4); x.fillStyle = INK; x.fillRect(-7.5, -7.5, 15, 15); x.fillStyle = on ? el.hot : '#5c4a48'; x.fillRect(-4.8, -4.8, 9.6, 9.6); x.restore(); }
    x.setTransform(q, 0, 0, q, 0, 0); this.txt(String(n), i ? W - MX + 4 : MX - 4, MY + 7, 22 * s, n ? '#fff' : '#b9a795', 'center', { sw: 4 });
    if (f.mx > 0) { const p = 1 + .07 * Math.sin(this.t * .35); x.save(); x.translate(i ? W - (MX + MW + 18) : MX + MW + 18, MY + 7); x.scale(p, p); this.txt('MAX', 0, 0, 27, el.hot, i ? 'right' : 'left'); x.restore(); } }
};
// ---------- 聲音 ----------
const AU = G.Audio && G.Audio.prototype; if (AU) { const av = AU.ev; AU.ev = function (e, sim) {
  if (this.c) switch (e.type) {
    case 'hop': case 'sjump': this.n({ f0: e.type === 'hop' ? 800 : 400, f1: 1900, d: .08, g: .08 }); break; case 'roll': this.n({ f0: 420, f1: 1500, d: .2, g: .16, a: .03 }); if (e.uk) this.t({ f0: 300, f1: 620, d: .1, g: .16 }); break;
    case 'max': this.t({ f0: 60, f1: 260, d: .55, g: .45, a: .02, rv: 1 }); this.t({ w: 'sawtooth', f0: 220, f1: 880, d: .4, g: .09, lp: 3800, rv: 1 }); this.n({ f0: 500, f1: 5600, d: .5, g: .26, a: .05, rv: 1 }); this.bell(784, .9, .16); break;
    case 'maxend': this.t({ f0: 520, f1: 180, d: .3, g: .12 }); break; case 'free': this.t({ w: 'square', f0: 660, f1: 1320, d: .09, g: .05 }); this.n({ f0: 1800, f1: 5200, d: .12, g: .16 }); break; case 'supcancel': this.bell(1175, .7, .16); this.n({ f0: 900, f1: 6000, d: .3, g: .2, a: .04, rv: 1 }); break;
    case 'gcancel': this.bell(988, .4, .13); this.n({ f0: 2400, f1: 700, d: .14, g: .2 }); break; case 'cwire': this.t({ w: 'square', f0: 180, f1: 60, d: .24, g: .12 }); break; case 'wire': this.thump(4, .8); this.n({ type: 'lowpass', f0: 900, f1: 200, d: .35, g: .4, rv: 1 }); break;
    case 'crush': this.thump(5, .9); for (let i = 0; i < 6; i++) this.t({ w: 'triangle', f0: 2300 - i * 240, f1: 900, d: .2 + i * .04, g: .07, at: i * .025, rv: 1 }); this.n({ type: 'highpass', f0: 5200, f1: 2100, d: .4, g: .24, rv: 1 }); break;
    case 'mxhit': this.thump(e.big ? 5 : 3, .9); if (e.big) this.n({ type: 'lowpass', f0: 1500, f1: 120, d: .9, g: .5, rv: 1 }); break; case 'stock': this.bell(e.n === 1 ? 659 : e.n === 2 ? 784 : 988, .5, .09); break;
    case 'stomp': this.thump(4, .7); this.t({ f0: 80, f1: 36, d: .4, g: .4, rv: 1 }); break; case 'rope': this.n({ type: 'highpass', f0: 2600, f1: 5200, d: .16, g: .12 }); this.t({ w: 'triangle', f0: 1500, f1: 700, d: .08, g: .08, at: .07 }); break; case 'rekka': this.n({ f0: 1200, f1: 3600, d: .12, g: .16 }); break;
  } return av.call(this, e, sim); }; }
if (typeof module !== 'undefined') module.exports = G;
})(typeof globalThis !== 'undefined' ? globalThis : this);

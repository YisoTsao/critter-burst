// 角色機制看得到的部分：資源的形狀和數字、截招、換邊、過熱、借牆、震波和風刃。只管畫面和聲音，不改規則。
(function (root) {
const G = root.G, V = G.View.prototype, PI = Math.PI, INK = '#2a1c14', CREAM = '#fff3dc', W = 1280;
// 每一種資源一個形狀：有拿到是實心加白點，沒拿到只有外框，旁邊再寫數字，不靠顏色分辨
const SHAPE = {
  gear(x, r) { G.badge(x, 'gear', r); }, petal(x, r) { G.badge(x, 'petal', r); },
  seal(x, r) { x.beginPath(); x.roundRect(-r * .9, -r * .9, r * 1.8, r * 1.8, r * .35); x.closePath(); },
  wind(x, r) { x.beginPath(); x.moveTo(-r, -r * .8); x.lineTo(0, -r * .8); x.lineTo(r, 0); x.lineTo(0, r * .8); x.lineTo(-r, r * .8); x.lineTo(-r * .1, 0); x.closePath(); },
  fire(x, r) { x.beginPath(); x.moveTo(0, -r * 1.15); x.quadraticCurveTo(r * 1.15, -r * .1, r * .75, r * .65); x.quadraticCurveTo(0, r * 1.3, -r * .75, r * .65); x.quadraticCurveTo(-r * 1.05, 0, -r * .35, -r * .3); x.closePath(); },
  beat(x, r) { x.beginPath(); x.moveTo(0, -r * 1.1); x.lineTo(r * 1.1, 0); x.lineTo(0, r * 1.1); x.lineTo(-r * 1.1, 0); x.closePath(); }
};
const hud = V.hud; V.hud = function (sim, ui) {
  hud.call(this, sim, ui); const x = this.x, q = this.q; this.rp = this.rp || [0, 0];
  for (const f of sim.f) { const R = f.c.kit && f.c.kit.res; if (this.rp[f.i] > 0) this.rp[f.i]--; if (!R) continue; const el = G.EL[f.c.el], d = f.i ? -1 : 1, X = v => f.i ? W - v : v, y = 131, over = R.hot && f.res >= R.max; x.setTransform(q, 0, 0, q, 0, 0);
    for (let i = 0; i < R.max; i++) { const on = f.res > i, s = 9.5 + (on && i === f.res - 1 ? this.rp[f.i] * .45 : 0); x.save(); x.translate(X(134 + i * 27), y); if (f.i && R.icon === 'wind') x.scale(-1, 1); SHAPE[R.icon](x, s + 3.5); x.fillStyle = INK; x.fill(); SHAPE[R.icon](x, s); x.lineWidth = 2.4; x.fillStyle = on ? el.c : '#4a3834'; x.fill(); x.strokeStyle = on ? '#fff' : '#a58f80'; x.stroke(); if (on) { x.fillStyle = '#fff'; x.beginPath(); x.arc(0, 0, 2.6, 0, 7); x.fill(); } x.restore(); }
    this.txt(G.tr(over ? '過熱' : R.name) + ' ' + f.res + '/' + R.max, X(134 + R.max * 27 - 6), y + 1, 17, over ? '#ffb4a0' : CREAM, f.i ? 'right' : 'left', { ui: 1, wt: 800, sw: 5 }); }
};
const ring = (v, x, y, r, c, w, back) => v.fx.add({ k: 'ring', x, y, r0: 10, r1: r, w: w || 9, col: c, life: 16, fy: back }), ev = V.event;
V.event = function (e, sim) {
  const f = e.i != null && sim.f[e.i], P = f && G.fxPal(f);
  switch (e.type) {
    case 'gain': (this.rp = this.rp || [0, 0])[e.i] = 14; if (f) ring(this, f.x, 12, 104, P.ring, 6, .22); break;
    case 'spend': if (f) { ring(this, f.x, 14, 130, P.main, 11, .22); this.fx.spark(f.x, f.y + 60, 14, P.spark, 13, { a: PI / 2, sp: 1, g: .4 }); } break;
    case 'parry': ring(this, e.x, e.y, 150, P.hot, 14); ring(this, e.x, e.y, 90, P.main, 8); this.boom && this.boom(f, e.x, e.y, f.face, 2); this.msg({ txt: G.tr('截招'), x: e.x, y: e.y + 90, col: P.hot, s: 38 }); this.shake(7); break;
    case 'overheat': this.steam(e.x, e.y, PI / 2, 9, 7, 26, { spread: 1.1, back: 0 }); this.msg({ txt: G.tr('過熱'), x: e.x, y: e.y + 60, col: '#ffb4a0', s: 32 }); break;
    case 'wallkick': ring(this, e.x, e.y, 110, P.ring, 11); this.fx.spark(e.x, e.y, 14, P.spark, 12, { a: f.face > 0 ? 0 : PI, sp: 1.2, g: .5 }); this.shake(5); break;
    case 'swap': this.steam(e.x, 24, PI / 2, 5, 5, 20, { spread: 1.2, back: 1 }); break;
    case 'dash': if (e.wind) for (const y of [46, 92, 138]) this.put({ k: 'line', x: f.x - f.face * 20, y, a: f.face > 0 ? PI : 0, l: 150, w: 6, c: P.hot, life: 13 }); break;
  }
  return ev.call(this, e, sim);
};
// 震波：貼地的一道浪；風刃：直立的月牙。大小照判定框畫
const ent = V.ent, em = V.emitEnt; V.emitEnt = function (e, sim) { if (e.k === 'kshock') { if (e.t % 3 === 0) this.steam(e.x, 10, PI / 2, 1, 4, 13, { spread: .7 }); return; } if (e.k === 'kblade') return; return em.call(this, e, sim); };
V.ent = function (S, e) {
  if (e.k !== 'kshock' && e.k !== 'kblade') return ent.call(this, S, e); const x = S.m, d = e.face || Math.sign(e.vx) || 1, c = G.EL[e.el], a = Math.min(1, (e.life - e.t) / 6), L = [[1.22, INK], [1, c.c], [.55, c.hot]]; x.save(); x.globalAlpha = a; x.translate(e.x, e.k === 'kshock' ? 0 : e.y); x.scale(d, 1);
  for (const [k, col] of L) { x.fillStyle = col; if (e.k === 'kblade') G.crescent(x, -34, 0, 66 * (k > 1 ? 1.06 : 1), -1.05, 1.05, 26 * k); else { x.beginPath(); x.moveTo(-46 * k, 0); x.quadraticCurveTo(-8, 10, 8, 44 * k); x.quadraticCurveTo(16, 22, 34 * k, 0); x.closePath(); x.fill(); } } x.restore();
};
if (typeof module !== 'undefined') module.exports = G;
})(typeof globalThis !== 'undefined' ? globalThis : this);

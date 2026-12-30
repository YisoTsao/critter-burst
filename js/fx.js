// 特效：粒子、火焰、光束、氣、斬線、閃電。座標都用世界座標（y 往上），由 view.js 設好轉換。
(function (root) {
const G = root.G, PI = Math.PI, TAU = PI * 2;
const lerp = (a, b, t) => a + (b - a) * t, clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const R = (a, b) => a + Math.random() * (b - a), pick = a => a[Math.random() * a.length | 0];
G.mk = (w, h) => { if (G.createCanvas) return G.createCanvas(w, h); const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const EL = G.EL = {
  fire: { c: '#ff6a1a', hot: '#ffd56b', deep: '#c4161c', rgb: [255, 106, 26], name: '火' },
  light: { c: '#ffe9a0', hot: '#ffffff', deep: '#f0b429', rgb: [255, 232, 160], name: '光' },
  qi: { c: '#4fe0ae', hot: '#e6fff4', deep: '#12715e', rgb: [79, 224, 174], name: '氣' },
  flash: { c: '#ff2d78', hot: '#ffffff', deep: '#5a0a3a', rgb: [255, 45, 120], name: '閃' },
  volt: { c: '#4db4ff', hot: '#eafcff', deep: '#3a35d8', rgb: [77, 150, 255], name: '電' },
  ice: { c: '#74dcff', hot: '#f2fdff', deep: '#17418f', rgb: [116, 220, 255], name: '冰' },
  bloom: { c: '#ff7fb5', hot: '#fff0f7', deep: '#8e1f5e', rgb: [255, 127, 181], name: '花' },
  stone: { c: '#ffab2e', hot: '#fff0c0', deep: '#6b3418', rgb: [255, 171, 46], name: '岩' },
  star: { c: '#a277ff', hot: '#fff3c4', deep: '#2b1466', rgb: [162, 119, 255], name: '星' },
  venom: { c: '#a6ef2e', hot: '#f4ffcf', deep: '#3c1566', rgb: [166, 239, 46], name: '毒' }
};
const rgba = (c, a) => `rgba(${c[0]},${c[1]},${c[2]},${a})`; G.rgba = rgba;
// 軟光點貼圖
const glowCache = {};
function glow(col) { if (glowCache[col]) return glowCache[col]; const c = G.mk(96, 96), x = c.getContext('2d'), g = x.createRadialGradient(48, 48, 0, 48, 48, 48); g.addColorStop(0, col + 'ff'); g.addColorStop(.25, col + '99'); g.addColorStop(.6, col + '2a'); g.addColorStop(1, col + '00'); x.fillStyle = g; x.fillRect(0, 0, 96, 96); return glowCache[col] = c; }
const blob = (c, x, y, r, col, a) => { if (a <= 0 || r <= 0) return; c.globalAlpha = Math.min(1, a); c.drawImage(glow(col), x - r, y - r, r * 2, r * 2); c.globalAlpha = 1; };
G.blob = blob;
// 假亂數（閃電每幾格換一次形狀用）
const h1 = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };

// ---------- 基本形狀 ----------
function boltPts(x0, y0, x1, y1, disp, seed) { let p = [[x0, y0], [x1, y1]], d = disp, k = seed * 17.3; while (d > 5) { const q = [p[0]]; for (let i = 1; i < p.length; i++) { const a = p[i - 1], b = p[i], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, o = (h1(k += 1.37) - .5) * d * 2; q.push([(a[0] + b[0]) / 2 - dy / l * o, (a[1] + b[1]) / 2 + dx / l * o], b); } p = q; d *= .52; } return p; }
function stroke(c, p, w, col, a) { c.globalAlpha = a; c.strokeStyle = col; c.lineWidth = w; c.lineJoin = 'miter'; c.miterLimit = 3; c.lineCap = 'round'; c.beginPath(); c.moveTo(p[0][0], p[0][1]); for (let i = 1; i < p.length; i++) c.lineTo(p[i][0], p[i][1]); c.stroke(); c.globalAlpha = 1; }
G.bolt = function (S, x0, y0, x1, y1, o) { // S: 雙層畫布 {m 主畫面, g 光暈}
  o = Object.assign({ disp: Math.hypot(x1 - x0, y1 - y0) * .16, seed: 1, w: 5, a: 1, br: 3, col: '#3f7bff', mid: '#7fdcff' }, o); const p = boltPts(x0, y0, x1, y1, o.disp, o.seed), L = Math.hypot(x1 - x0, y1 - y0), an = Math.atan2(y1 - y0, x1 - x0), all = [[p, o.w]];
  for (let i = 0; i < o.br; i++) { const k = 1 + Math.floor(h1(o.seed * 3.1 + i * 7) * (p.length - 2)), q = p[k], a = an + (h1(o.seed + i * 5.5) - .5) * 2.1, l = L * (.16 + .26 * h1(o.seed * 1.7 + i)); const b = boltPts(q[0], q[1], q[0] + Math.cos(a) * l, q[1] + Math.sin(a) * l, l * .2, o.seed + i * 11); all.push([b, o.w * .5]); }
  for (const [q, w] of all) { stroke(S.g, q, w * 5, o.col, .5 * o.a); stroke(S.m, q, w * 3.4, o.col, .4 * o.a); stroke(S.m, q, w * 1.7, o.mid, .85 * o.a); stroke(S.g, q, w * 1.6, o.mid, .8 * o.a); } for (const [q, w] of all) stroke(S.m, q, w * .75, '#ffffff', o.a);
  return p;
};
// 尖頭的斬線
function lens(c, x0, y0, x1, y1, w, bend) { const dx = x1 - x0, dy = y1 - y0, l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l, mx = (x0 + x1) / 2 + nx * bend, my = (y0 + y1) / 2 + ny * bend; c.beginPath(); c.moveTo(x0, y0); c.quadraticCurveTo(mx + nx * w, my + ny * w, x1, y1); c.quadraticCurveTo(mx - nx * w, my - ny * w, x0, y0); c.fill(); }
G.lens = lens;
// 月牙
function crescent(c, x, y, r, a0, a1, w) { c.beginPath(); const n = 34; for (let i = 0; i <= n; i++) { const t = i / n, a = lerp(a0, a1, t); c[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * r, y + Math.sin(a) * r); } for (let i = n; i >= 0; i--) { const t = i / n, a = lerp(a0, a1, t), q = r - w * Math.sin(Math.pow(t, .7) * PI); c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } c.closePath(); c.fill(); }
G.crescent = crescent;
// 毛筆弧：頭粗尾細、帶飛白
function brush(c, x, y, rx, ry, a0, a1, w, col, a, rot) { c.save(); c.translate(x, y); c.rotate(rot || 0); c.globalAlpha = a; c.fillStyle = col; const n = 22; c.beginPath(); for (let i = 0; i <= n; i++) { const t = i / n, q = lerp(a0, a1, t), k = 1 + w * Math.pow(Math.sin(PI * Math.pow(t, 1.7)), .8) / Math.max(rx, ry) + Math.sin(i * 2.3) * .008; c[i ? 'lineTo' : 'moveTo'](Math.cos(q) * rx * k, Math.sin(q) * ry * k); } for (let i = n; i >= 0; i--) { const t = i / n, q = lerp(a0, a1, t), k = 1 - w * .5 * Math.pow(Math.sin(PI * Math.pow(t, 1.7)), .8) / Math.max(rx, ry); c.lineTo(Math.cos(q) * rx * k, Math.sin(q) * ry * k); } c.closePath(); c.fill();
  c.strokeStyle = col; c.lineCap = 'round'; for (let k = 0; k < 2; k++) { c.lineWidth = Math.max(1, w * .1); c.globalAlpha = a * .7; const m = 1 + (w * (.95 + k * .4)) / Math.max(rx, ry); c.beginPath(); c.ellipse(0, 0, rx * m, ry * m, 0, lerp(a0, a1, .35 + k * .12), lerp(a0, a1, .82 + k * .1), a1 < a0); c.stroke(); } c.restore(); c.globalAlpha = 1; }
G.brush = brush;
function star4(c, x, y, r, rot, thin) { c.save(); c.translate(x, y); c.rotate(rot || 0); c.beginPath(); for (let i = 0; i < 8; i++) { const a = i * PI / 4, q = i % 2 ? r * (thin || .09) : (i % 4 ? r * .62 : r); c[i ? 'lineTo' : 'moveTo'](Math.cos(a) * q, Math.sin(a) * q); } c.closePath(); c.fill(); c.restore(); }
G.star4 = star4;
function burst(c, x, y, r0, r1, n, seed, w) { c.beginPath(); for (let i = 0; i < n; i++) { const a = i / n * TAU + h1(seed + i) * .5, l = r1 * (.5 + .5 * h1(seed * 2 + i * 3)), d = w * (.5 + h1(seed + i * 9)); c.moveTo(x + Math.cos(a - d) * r0, y + Math.sin(a - d) * r0); c.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); c.lineTo(x + Math.cos(a + d) * r0, y + Math.sin(a + d) * r0); } c.fill(); }
G.burst = burst;

// ---------- 火焰：一團一團疊色，不是模糊的光點 ----------
const FC = [['#a80f1c', 1.0, 0], ['#f03a10', .82, .12], ['#ff9416', .6, .3], ['#ffe36e', .38, .5], ['#fffbe0', .2, .66]];
function flamePath(p, f, k, cut) { const u = f.t / f.life; if (u > 1 - cut * .9) return; const g = u < .18 ? u / .18 : 1 - Math.pow((u - .18) / .82, 1.6); let r = f.r * g * k * (1 - cut * u); if (r < .8) return; const a = f.a, st = f.st * (1 + u), wob = Math.sin(f.t * .5 + f.s) * r * .3; const cx = Math.cos(a), sx = Math.sin(a), Q = (x, y) => [f.x + x * cx - y * sx, f.y + x * sx + y * cx]; const tip = Q(r * (1.2 + st), wob), A = Q(r * .5, r * .95), B = Q(-r, r * .8), D = Q(-r, -r * .8), E = Q(r * .5, -r * .95), M = Q(-r * 1.05, 0);
  p.moveTo(tip[0], tip[1]); p.quadraticCurveTo(A[0], A[1], ...Q(-r * .1, r * .92)); p.quadraticCurveTo(B[0], B[1], M[0], M[1]); p.quadraticCurveTo(D[0], D[1], ...Q(-r * .1, -r * .92)); p.quadraticCurveTo(E[0], E[1], tip[0], tip[1]); }
const FB = [['#4a0610', 1.0, 0], ['#8c1410', .82, .12], ['#d4380e', .58, .3], ['#f4761a', .32, .5]];
G.drawFlames = function (S, list, back) { if (!list.length) return; for (const [col, k, cut] of back ? FB : FC) { const p = new Path2D(); for (const f of list) flamePath(p, f, k, cut); S.m.fillStyle = col; S.m.fill(p); } for (let i = 0; i < list.length; i += 1) { const f = list[i], u = f.t / f.life; if (i % 2 || back) continue; blob(S.g, f.x, f.y, f.r * 2.4 * (1 - u * .5), u < .5 ? '#ff7a1c' : '#d92a12', .26 * (1 - u)); } };

// ---------- 粒子 ----------
class FX {
  constructor() { this.fl = []; this.p = []; this.back = []; this.lights = []; this.rings = []; this.low = false; }
  clear() { this.fl = []; this.p = []; this.back = []; this.rings = []; this.lights = []; }
  add(o, back) { if (this.thin && (/^(rune|shaft|crack|star|ring)$/.test(o.k) || Math.random() < .5)) { o.t = 0; return o; } if (this.p.length > (this.low ? 260 : 620)) return o; o.t = 0; (back ? this.back : this.p).push(o); return o; }
  flame(x, y, vx, vy, r, life, o) { if (this.thin && Math.random() < .5 || this.fl.length > (this.low ? 150 : 330)) return; const f = Object.assign({ x, y, vx, vy, r, life, t: 0, s: R(0, 9), st: .7, g: .16, drag: .95 }, o); f.a = Math.atan2(vy + 1.5, vx * .8); this.fl.push(f); }
  light(x, y, r, el, i) { this.lights.push({ x, y, r, el, i }); }
  distort(x, y, r0, r1, life, amt, w) { this.rings.push({ x, y, r0, r1, life, amt, w: w || .3, t: 0 }); }
  // 小碎屑
  spark(x, y, n, col, sp, o) { for (let i = 0; i < n; i++) { const a = o && o.a != null ? o.a + R(-1, 1) * (o.sp || .5) : R(0, TAU), v = sp * R(.35, 1); this.add({ k: 'spark', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: o && o.g != null ? o.g : .35, life: R(14, 30), col, w: R(1.6, 3.6), b: o && o.b }); } }
  ember(x, y, n) { for (let i = 0; i < n; i++) this.add({ k: 'ember', x: x + R(-20, 20), y: y + R(-10, 20), vx: R(-2, 2), vy: R(1, 5), life: R(30, 70), r: R(1.5, 3.4), s: R(0, 9) }); }
  dust(x, n, sp, dir) { for (let i = 0; i < n; i++) this.add({ k: 'dust', x: x + R(-12, 12), y: R(2, 10), vx: (dir ? dir * R(.3, 1) : R(-1, 1)) * sp, vy: R(.3, 1.8), life: R(18, 34), r: R(7, 17) }, true); }
  tick(slow) {
    const s = slow || 1; this.lights = [];
    for (const f of this.fl) { f.t += s; f.x += f.vx * s; f.y += f.vy * s; f.vx *= Math.pow(f.drag, s); f.vy = f.vy * Math.pow(f.drag, s) + f.g * s; if (f.y < 3 && f.vy < 0) { f.y = 3; f.vy *= -.3; } const ta = Math.atan2(f.vy + 1.2, f.vx * .8); let d = ta - f.a; d = Math.atan2(Math.sin(d), Math.cos(d)); f.a += d * .2; }
    this.fl = this.fl.filter(f => f.t < f.life);
    for (const L of [this.p, this.back]) for (const q of L) { q.t += s; if (q.vx) q.x += q.vx * s; if (q.vy) q.y += q.vy * s; if (q.g) q.vy -= q.g * s; if (q.k === 'spark') { q.vx *= .965; if (q.y < 2 && q.vy < 0) { q.y = 2; q.vy *= -.5; } } if (q.k === 'ember') { q.vx += Math.sin(q.t * .2 + q.s) * .12; q.vx *= .97; q.vy *= .985; } if (q.k === 'dust') { q.vx *= .9; } if (q.k === 'leaf') { q.vx *= .985; q.vy = q.vy * .985 - .03; q.r0 += q.w; } if (q.up) q.up(q, s); }
    this.p = this.p.filter(q => q.t < q.life); this.back = this.back.filter(q => q.t < q.life); for (const r of this.rings) r.t += s; this.rings = this.rings.filter(r => r.t < r.life);
  }
  draw(S, back) { const m = S.m, g = S.g; for (const q of back ? this.back : this.p) { const u = q.t / q.life; m.globalAlpha = g.globalAlpha = 1; if (DRAW[q.k]) DRAW[q.k](S, m, g, q, u); } m.globalAlpha = g.globalAlpha = 1; m.globalCompositeOperation = 'source-over'; }
}
const add = m => { m.globalCompositeOperation = 'lighter'; }, nor = m => { m.globalCompositeOperation = 'source-over'; };
const DRAW = {
  spark(S, m, g, q, u) { add(m); const l = 2.4; m.strokeStyle = q.col; m.globalAlpha = 1 - u * u; m.lineWidth = q.w * (1 - u * .7); m.lineCap = 'round'; m.beginPath(); m.moveTo(q.x, q.y); m.lineTo(q.x - q.vx * l, q.y - q.vy * l); m.stroke(); g.strokeStyle = q.col; g.globalAlpha = .6 * (1 - u); g.lineWidth = q.w * 2.4; g.beginPath(); g.moveTo(q.x, q.y); g.lineTo(q.x - q.vx * l, q.y - q.vy * l); g.stroke(); },
  ember(S, m, g, q, u) { add(m); const f = .5 + .5 * Math.sin(q.t * .7 + q.s * 5); m.fillStyle = f > .4 ? '#ffcf6b' : '#ff6a1a'; m.globalAlpha = (1 - u) * (.5 + f * .5); m.beginPath(); m.arc(q.x, q.y, q.r * (1 - u * .6), 0, 7); m.fill(); blob(g, q.x, q.y, q.r * 4, '#ff7a1c', .5 * (1 - u)); },
  dust(S, m, g, q, u) { nor(m); m.globalAlpha = .32 * (1 - u); m.fillStyle = '#cfc4e6'; m.beginPath(); m.ellipse(q.x, q.y, q.r * (1 + u * 1.2), q.r * (.55 + u * .5), 0, 0, 7); m.fill(); },
  smoke(S, m, g, q, u) { nor(m); m.globalAlpha = .5 * (1 - u) * (q.o || 1); m.fillStyle = q.col || '#1c1220'; m.beginPath(); m.arc(q.x, q.y, q.r * (1 + u * 1.6), 0, 7); m.fill(); },
  // 打擊閃光（所有元素共用的白星，下面墊深色讓輪廓看得清楚）
  pow(S, m, g, q, u) { const r = q.r * (.7 + .5 * Math.sqrt(u)), a = 1 - Math.sqrt(u); nor(m); m.globalAlpha = a * .5; m.fillStyle = q.deep; burst(m, q.x, q.y, r * .34, r * 1.12, q.n, q.s, .2); add(m); m.globalAlpha = a; m.fillStyle = q.col; burst(m, q.x, q.y, r * .3, r, q.n, q.s, .15); m.fillStyle = '#fff'; burst(m, q.x, q.y, r * .24, r * .72, q.n, q.s, .11); if (u < .5) { m.beginPath(); m.arc(q.x, q.y, r * .32 * (1 - u), 0, 7); m.fill(); } blob(g, q.x, q.y, r * 1.3, q.col, q.dim ? a * .3 : a * .5); blob(m, q.x, q.y, r * .8, q.col, a * (q.dim ? .1 : .2)); },
  ring(S, m, g, q, u) { const e = 1 - Math.pow(1 - u, 3), r = lerp(q.r0, q.r1, e); add(m); m.globalAlpha = g.globalAlpha = (1 - u) * (q.o || 1); m.strokeStyle = g.strokeStyle = q.col; m.lineWidth = q.w * (1 - u) + .5; g.lineWidth = m.lineWidth * 1.5; for (const c of [m, g]) { c.beginPath(); c.ellipse(q.x, q.y, r, r * (q.fy || 1), 0, 0, 7); c.stroke(); } },
  // 光：筆直的稜線、四角星、六角光斑
  ray(S, m, g, q, u) { add(m); const l = q.l * (.4 + .6 * Math.sqrt(u)), a = 1 - u * u; for (const [d, col] of [[-3, '#ff5a6e'], [0, '#fff6cf'], [3, '#5ac8ff']]) { m.globalAlpha = a * (d ? .55 : 1); m.fillStyle = col; const nx = -Math.sin(q.a) * d, ny = Math.cos(q.a) * d; lens(m, q.x + Math.cos(q.a) * q.i + nx, q.y + Math.sin(q.a) * q.i + ny, q.x + Math.cos(q.a) * l + nx, q.y + Math.sin(q.a) * l + ny, q.w * (1 - u), 0); } g.globalAlpha = a * .7; g.fillStyle = '#ffe28a'; lens(g, q.x, q.y, q.x + Math.cos(q.a) * l, q.y + Math.sin(q.a) * l, q.w * 3 * (1 - u), 0); },
  star(S, m, g, q, u) { add(m); const s = Math.sin(PI * Math.min(1, u * 1.15)), r = q.r * s; m.globalAlpha = 1; m.fillStyle = q.col || '#fff4c4'; star4(m, q.x, q.y, r, q.a || 0); m.fillStyle = '#fff'; star4(m, q.x, q.y, r * .6, q.a || 0, .14); blob(g, q.x, q.y, r * .8, q.gc || '#ffd86b', .8 * s * Math.min(1, 120 / (r + 1))); },
  hex(S, m, g, q, u) { add(m); const r = q.r * (.8 + u * .5); m.globalAlpha = (1 - u) * .75; m.strokeStyle = q.col; m.lineWidth = 2.4; const p = c => { c.beginPath(); for (let i = 0; i < 6; i++) { const a = i * PI / 3 + q.a; c[i ? 'lineTo' : 'moveTo'](q.x + Math.cos(a) * r, q.y + Math.sin(a) * r); } c.closePath(); }; p(m); m.stroke(); m.globalAlpha = (1 - u) * .2; m.fillStyle = q.col; m.fill(); },
  // 氣：毛筆渦、落葉
  brush(S, m, g, q, u) { const e = 1 - Math.pow(1 - u, 2.4), r = lerp(q.r0, q.r1, e), sw = q.sw * e; nor(m); brush(m, q.x, q.y, r * 1.03, r * (q.fy || 1) * 1.03, q.a0 + sw, q.a0 + sw + q.len, q.w * (1 - u * .8) * 1.5, '#0b3b36', (1 - u) * .7, q.rot); brush(m, q.x, q.y, r, r * (q.fy || 1), q.a0 + sw, q.a0 + sw + q.len, q.w * (1 - u * .8), q.col || '#b9ffe4', (1 - u * u), q.rot); add(g); brush(g, q.x, q.y, r, r * (q.fy || 1), q.a0 + sw, q.a0 + sw + q.len, q.w * 1.4 * (1 - u), '#2fbf92', (1 - u) * .22, q.rot); },
  leaf(S, m, g, q, u) { nor(m); m.save(); m.translate(q.x, q.y); m.rotate(q.r0); m.scale(1, .3 + .7 * Math.abs(Math.sin(q.r0 * 1.7))); m.globalAlpha = 1 - u * u; m.fillStyle = q.col; m.beginPath(); m.moveTo(-q.r, 0); m.quadraticCurveTo(0, q.r * .7, q.r, 0); m.quadraticCurveTo(0, -q.r * .7, -q.r, 0); m.fill(); m.restore(); },
  ink(S, m, g, q, u) { nor(m); m.globalAlpha = (1 - u) * .85; m.fillStyle = '#0c2a2a'; m.beginPath(); m.ellipse(q.x, q.y, q.r * (1 - u * .4), q.r * .8 * (1 - u * .4), 0, 0, 7); m.fill(); },
  // 閃：斬線、碎菱、殘影線
  slash(S, m, g, q, u) { const k = u < .22 ? u / .22 : 1, a = u < .35 ? 1 : 1 - (u - .35) / .65, w = q.w * (u < .22 ? k * .8 : Math.pow(a, 1.6)); const x1 = lerp(q.x0, q.x1, k), y1 = lerp(q.y0, q.y1, k); nor(m); m.globalAlpha = Math.min(1, a * 1.3) * .8; m.fillStyle = '#12041a'; lens(m, q.x0, q.y0, x1, y1, w * 1.9, q.b || 0); add(m); m.globalAlpha = 1; m.fillStyle = q.col || '#ff2d78'; lens(m, q.x0, q.y0, x1, y1, w * 1.3, q.b || 0); m.fillStyle = '#fff'; lens(m, q.x0, q.y0, x1, y1, w * .62, q.b || 0); g.fillStyle = q.col || '#ff2d78'; g.globalAlpha = a; lens(g, q.x0, q.y0, x1, y1, w * 3, q.b || 0); },
  cres(S, m, g, q, u) { const a = 1 - u, A0 = lerp(q.a0, q.a1, u * .55), A1 = lerp(q.a0, q.a1, Math.min(1, u * 3 + .3)); nor(m); m.globalAlpha = a * .75; m.fillStyle = q.deep || '#12041a'; crescent(m, q.x, q.y, q.r * 1.05, A0, A1, q.w * 1.35); add(m); m.globalAlpha = a; m.fillStyle = q.col; crescent(m, q.x, q.y, q.r * 1.02, A0, A1, q.w); m.fillStyle = '#fff'; crescent(m, q.x, q.y, q.r, A0, A1, q.w * .45); g.globalAlpha = a * .8; g.fillStyle = q.col; crescent(g, q.x, q.y, q.r * 1.08, A0, A1, q.w * 1.6); },
  shard(S, m, g, q, u) { m.save(); m.translate(q.x, q.y); m.rotate(q.r0 + q.t * q.w); nor(m); m.globalAlpha = 1 - u; m.fillStyle = q.col; m.beginPath(); m.moveTo(q.r, 0); m.lineTo(0, q.r * .32); m.lineTo(-q.r * .7, 0); m.lineTo(0, -q.r * .32); m.fill(); m.restore(); },
  // 電
  bolt(S, m, g, q, u) { add(m); const sd = q.s + Math.floor(q.t / 2); G.bolt(S, q.x0, q.y0, q.x1, q.y1, { seed: sd, w: q.w * (1 - u * .7), a: u > .6 && (q.t | 0) % 3 === 0 ? .2 : 1 - u * .6, br: q.br == null ? 2 : q.br, disp: q.disp, col: q.col, mid: q.mid }); },
  zap(S, m, g, q, u) { add(m); const sd = q.s + Math.floor(q.t / 2) * 3; for (let i = 0; i < q.n; i++) { const a = h1(sd + i * 4) * TAU, r = q.r * (.45 + .55 * h1(sd + i * 9)) * (.6 + u * .6); G.bolt(S, q.x + Math.cos(a) * r * .2, q.y + Math.sin(a) * r * .2, q.x + Math.cos(a) * r, q.y + Math.sin(a) * r, { seed: sd + i, w: q.w * (1 - u), br: 0, disp: r * .24 }); } },
  shield(S, m, g, q, u) { add(m); const a = 1 - u, r = q.r * (.85 + .25 * u); m.globalAlpha = a; for (const c of [m, g]) { c.save(); c.translate(q.x, q.y); c.scale(q.f, 1); c.strokeStyle = q.col; c.lineWidth = (c === g ? 14 : 6) * a; c.globalAlpha = a; c.beginPath(); c.arc(-r * .55, 0, r, -.95, .95); c.stroke(); c.strokeStyle = '#fff'; c.lineWidth = 2.4 * a; c.beginPath(); c.arc(-r * .55, 0, r * .93, -.7, .7); c.stroke(); c.restore(); } blob(m, q.x, q.y, r * .7, q.col, a * .5); },
  gl(S, m, g, q, u) { add(m); const a = (1 - u) * q.o; blob(m, q.x, q.y, q.r * (1 + u * .4), q.col, a); blob(g, q.x, q.y, q.r * 1.3, q.col, a); },
  text(S, m, g, q, u) { }
};
G.DRAW = DRAW; G.HITS = {}; // fx2.js 會加新的粒子和打擊效果
Object.assign(G, { h1, blobTex: glow });
// ---------- 打中時依元素噴不同東西 ----------
FX.prototype.hit = function (e, dir) {
  const { x, y, el, pow } = e, c = EL[el], s = R(0, 99), P = pow;
  this.add({ k: 'pow', x, y, r: [0, 58, 98, 140][P], n: 7 + P * 2, s, life: 7 + P * 2, col: c.c, deep: c.deep, dim: e.dim });
  this.light(x, y, 260 + P * 120, el, 1);
  if (P > 1) this.distort(x, y, 20, 90 + P * 70, 12 + P * 3, .06 + P * .03);
  switch (el) {
    case 'fire': for (let i = 0; i < 5 + P * 7; i++) { const a = R(-1.1, 1.1) + (dir < 0 ? PI : 0), v = R(2, 5 + P * 4.5); this.flame(x, y, Math.cos(a) * v, Math.sin(a) * v + 1, R(10, 16 + P * 8), R(12, 24)); } this.ember(x, y, 4 + P * 5); if (P > 1) this.add({ k: 'smoke', x, y, vx: dir, vy: 1.4, r: 18, life: 34 }); break;
    case 'light': for (let i = 0; i < 4 + P * 2; i++) this.add({ k: 'ray', x, y, a: R(0, TAU), i: 12, l: R(90, 120 + P * 60), w: R(3, 7), life: R(12, 20) }, i % 3); this.add({ k: 'star', x, y, r: 70 + P * 26, life: 12, a: 0 }); for (let i = 0; i < P * 2; i++) this.add({ k: 'hex', x: x + R(-60, 60), y: y + R(-50, 50), r: R(10, 26), a: R(0, 1), col: pick(['#ffe9a0', '#8fd8ff', '#ff9fc0']), life: R(16, 30) }); break;
    case 'qi': for (let i = 0; i < 2 + P; i++) this.add({ k: 'brush', x, y, r0: 14, r1: R(50, 60 + P * 40), a0: R(0, TAU), len: R(2, 3.6), sw: R(.6, 1.6), w: 9 + P * 6, life: R(16, 26), rot: R(-.4, .4), fy: R(.6, 1) }); this.distort(x, y, 10, 110 + P * 60, 18, .1 + P * .04, .5); for (let i = 0; i < P * 4; i++) { const a = R(0, TAU), v = R(3, 9); this.add({ k: 'leaf', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v + 1, r: R(5, 10), r0: R(0, 6), w: R(-.3, .3), life: R(30, 60), col: pick(['#7df0c4', '#2fae88', '#d8fff0']) }); } break;
    case 'flash': { const a = R(-.7, .7), l = 90 + P * 70; this.add({ k: 'slash', x0: x - Math.cos(a) * l * dir, y0: y - Math.sin(a) * l, x1: x + Math.cos(a) * l * dir, y1: y + Math.sin(a) * l, w: 4 + P * 3, life: 13 + P * 3 }); for (let i = 0; i < 3 + P * 4; i++) this.add({ k: 'shard', x, y, vx: dir * R(1, 9) + R(-3, 3), vy: R(-4, 8), g: .3, r: R(5, 13), r0: R(0, 6), w: R(-.4, .4), life: R(16, 32), col: pick(['#fff', '#ff2d78', '#1b0a26', '#ff8fb8']) }); break; }
    default: if (G.HITS[el]) G.HITS[el](this, e, dir, P); break;
    case 'volt': this.add({ k: 'zap', x, y, r: 70 + P * 46, n: 3 + P * 2, w: 2 + P * 1.2, s, life: 14 + P * 3 }); this.spark(x, y, 6 + P * 6, '#9fe8ff', 9 + P * 3, { g: .5 }); this.spark(x, y, 2 + P * 2, '#ffe14d', 8 + P * 3, { g: .5 }); break;
  }
  if (el !== 'volt') this.spark(x, y, 3 + P * 3, c.hot, 8 + P * 3, { a: dir < 0 ? PI : 0, sp: 1 });
};
FX.prototype.block = function (e) { const col = '#9fc4ff'; this.add({ k: 'shield', x: e.x, y: e.y, r: 60 + e.pow * 16, f: e.face, col, life: 14 }); this.spark(e.x, e.y, 5 + e.pow * 2, '#cfe0ff', 8, { a: e.face > 0 ? 0 : PI, sp: .9 }); const c = EL[e.el]; this.add({ k: 'gl', x: e.x, y: e.y, r: 70, col: c.c, o: .5, life: 10 }); };
G.FX = FX;
})(typeof globalThis !== 'undefined' ? globalThis : this);

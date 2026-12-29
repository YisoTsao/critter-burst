// 封面：node test/cover.js 輸出資料夾。三種尺寸共用一個畫法，名字從 js/name.js 來，改名後重跑就好
const { G, cv, R } = require('./load.js'), fs = require('fs'), path = require('path'); require(R + 'js/name.js');
cv.GlobalFonts.registerFromPath((process.env.CANVAS_DIR || '/root/lab') + '/node_modules/@fontsource/alfa-slab-one/files/alfa-slab-one-latin-400-normal.woff2', 'PP Display'); G.FONT = '"PP Display"';
const PI = Math.PI, rnd = s => () => (s = Math.imul(s ^ s >>> 15, 2246822519) + 1013904223 | 0, ((s ^ s >>> 13) >>> 0) / 4294967296);
// 各版的擺法：poly 是另一半場景的範圍，bg 是背景（位移、倍率），at 是人（x, y, 倍率, 轉角）
const LAY = {
  '1920x1080': { cut: [[1090, 0], [830, 1080]], side: 'x', bg: [[-420, -30, 1.56], [-72, -42, 1.56]], at: [[385, 1122, 4.3, -.06], [1392, 937, 4.4, .3]], hit: [925, 405, 300], logo: [960, 862, 800] },
  '800x1200': { cut: [[0, 720], [800, 470]], side: 'y', bg: [[-420, 330, 1.22], [-420, -60, 1.22]], at: [[124, 1276, 3.5, -.4], [765, 664, 2.85, -.35]], hit: [330, 580, 220], logo: [400, 1035, 680] },
  '800x800': { cut: [[470, 0], [330, 800]], side: 'x', bg: [[-440, -40, 1.18], [-300, -60, 1.18]], at: [[62, 669, 2.35, -.06], [574, 527, 2.15, .3]], hit: [350, 275, 170], logo: [400, 640, 620] }
};
{ const Z = 1.35, A = LAY['800x1200'], m = a => a.map(v => v * Z); LAY['1080x1620'] = { cut: A.cut.map(m), side: 'y', bg: A.bg.map(m), at: A.at.map(([x, y, k, r]) => [x * Z, y * Z, k * Z, r]), hit: m(A.hit), logo: m(A.logo) }; } // 直式影片的第一格
// 出招到第 n 格的樣子
const pose = (k, id, n, up) => { const s = new G.Duel(k, k === 'mech' ? 'kohane' : 'mech', { training: true, infMeter: true, meter: 100 }), f = s.f[0]; f.x = -150; s.f[1].x = 420; if (up) for (let i = 0; i < 14; i++) s.step(i < 3 ? G.B4.U : 0, 0); f.buf = { c: 'S', id, hv: false, t: s.frame }; let P; for (let i = 0; i < n; i++) { s.step(0, 0); s.events.length = 0; P = G.getPose(f, s, i); } return [f, P]; };
const cast = () => cast.c = cast.c || [pose('mech', 's1', 15), pose('kohane', 'as', 20, 1)];
const star = (x, n, r, k, seed) => { const q = rnd(seed); x.beginPath(); for (let i = 0; i < n * 2; i++) { const a = i / n * PI, d = i % 2 ? r * k * (.8 + q() * .4) : r * (.72 + q() * .56); x.lineTo(Math.cos(a) * d, Math.sin(a) * d); } x.closePath(); };
const petal = (x, r) => { x.beginPath(); x.moveTo(0, r); x.bezierCurveTo(-r, r * .3, -r * .8, -r * .8, -r * .14, -r); x.lineTo(0, -r * .74); x.lineTo(r * .14, -r); x.bezierCurveTo(r * .8, -r * .8, r, r * .3, 0, r); };
function cover(name, noLogo) {
  const L = LAY[name], [W, H] = name.split('x').map(Number), c = cv.createCanvas(W, H), x = c.getContext('2d'), C = cast(), vw = { cam: { x: 0, y: 0, z: 1, gy: 640, sx: 0, sy: 0 }, t: 40 }, [p, q] = L.cut, u = Math.min(W, H) / 1080; x.imageSmoothingQuality = 'high';
  const half = i => { x.beginPath(); if (L.side === 'x') { const e = i ? W : 0; x.moveTo(e, 0); x.lineTo(...p); x.lineTo(...q); x.lineTo(e, H); } else { const e = i ? 0 : H; x.moveTo(0, e); x.lineTo(...p); x.lineTo(...q); x.lineTo(W, e); } x.closePath(); };
  for (const i of [0, 1]) { x.save(); half(i); x.clip(); const [bx, by, k] = L.bg[i]; x.translate(bx, by); x.scale(k, k); const t = cv.createCanvas(1280, 720), y = t.getContext('2d'); G.FT[C[i][0].key].fx.backdrop(vw, y, { a: 1, t: 96, T: 500, f: C[i][0] }, 1280, 720); x.drawImage(t, 0, 0); x.restore();
    // 往撞擊點集中的光線
    x.save(); half(i); x.clip(); x.translate(L.hit[0], L.hit[1]); const r = rnd(7 + i * 9); x.globalCompositeOperation = 'overlay'; for (let n = 0; n < 46; n++) { const a = r() * PI * 2, w = .008 + r() * .03, d = L.hit[2] * (.9 + r() * 1.2); x.fillStyle = i ? `rgba(255,214,240,${.25 + r() * .4})` : `rgba(255,232,170,${.25 + r() * .4})`; x.beginPath(); x.moveTo(Math.cos(a) * d, Math.sin(a) * d); x.lineTo(Math.cos(a - w) * 2600, Math.sin(a - w) * 2600); x.lineTo(Math.cos(a + w) * 2600, Math.sin(a + w) * 2600); x.fill(); } x.restore(); }
  const dx = q[0] - p[0], dy = q[1] - p[1]; for (const [w, s] of [[34, '#2a1c14'], [21, '#fff3dc'], [7, '#e0a452']]) { x.strokeStyle = s; x.lineWidth = w * u; x.beginPath(); x.moveTo(p[0] - dx * .1, p[1] - dy * .1); x.lineTo(q[0] + dx * .1, q[1] + dy * .1); x.stroke(); }
  // 撞擊的火花
  x.save(); x.translate(L.hit[0], L.hit[1]); x.rotate(.2); const B = L.hit[2]; { const g = x.createRadialGradient(0, 0, 0, 0, 0, B * 1.7); g.addColorStop(0, 'rgba(255,250,230,.95)'); g.addColorStop(.4, 'rgba(255,220,150,.5)'); g.addColorStop(1, 'rgba(255,190,150,0)'); x.fillStyle = g; x.beginPath(); x.arc(0, 0, B * 1.7, 0, 7); x.fill(); } for (const [k, s, n] of [[1.08, '#2a1c14', 3], [1, '#ff7f3a', 3], [.8, '#ffc84f', 5], [.56, '#fffbe8', 8]]) { star(x, 15, B * k, .52, n); x.fillStyle = s; x.fill(); } x.restore();
  // 人：先畫在另一張上，描一圈亮邊再貼
  for (const i of [0, 1]) { const [f, P] = C[i], [X, Y, k, rot] = L.at[i], t = cv.createCanvas(W, H), y = t.getContext('2d'); y.translate(X, Y); y.rotate(rot); y.scale(i ? -k : k, -k); y.imageSmoothingQuality = 'high'; G.drawFighter(y, f, P, {}, {}); const m = cv.createCanvas(W, H), z = m.getContext('2d'); z.drawImage(t, 0, 0); z.globalCompositeOperation = 'source-in'; z.fillStyle = '#fff6e2'; z.fillRect(0, 0, W, H); const n = cv.createCanvas(W, H), o = n.getContext('2d'); o.drawImage(t, 0, 0); o.globalCompositeOperation = 'source-in'; o.fillStyle = '#2a1c14'; o.fillRect(0, 0, W, H); for (const [r, s] of [[11, n], [8, m]]) for (let a = 0; a < 28; a++) x.drawImage(s, Math.cos(a / 14 * PI) * r * u, Math.sin(a / 14 * PI) * r * u); x.drawImage(t, 0, 0); }
  // 前面飛的零件、火花和花瓣
  { const r = rnd(31), [hx, hy, B0] = L.hit; for (let n = 0; n < 70; n++) { const a = r() * PI * 2, d = B0 * (1.15 + r() * 4.2), X = hx + Math.cos(a) * d, Y = hy + Math.sin(a) * d * .8, s = (7 + r() * 20 + (r() > .93 ? 26 : 0)) * u, right = L.side === 'x' ? X > hx : Y < hy; x.save(); x.translate(X, Y); x.rotate(r() * 7); if (right) { x.scale(1, .55 + r() * .45); petal(x, s); x.fillStyle = r() > .4 ? '#ffb3cf' : '#ffe3ee'; x.fill(); x.lineWidth = 2.4 * u; x.strokeStyle = '#b8446f'; x.stroke(); } else if (r() > .45) { G.badge(x, 'gear', s); x.fillStyle = '#e0a452'; x.fill(); x.lineWidth = 3 * u; x.strokeStyle = '#2a1c14'; x.stroke(); x.beginPath(); x.arc(0, 0, s * .36, 0, 7); x.fillStyle = '#2a1c14'; x.fill(); } else { x.rotate(0); star(x, 4, s * 1.1, .2, n); x.fillStyle = '#fff0b8'; x.fill(); } x.restore(); } }
  // 下面壓暗，字才跳得出來
  if (!noLogo) { const [X, Y, w] = L.logo, g = x.createLinearGradient(0, Y - w * .32, 0, H); g.addColorStop(0, 'rgba(38,16,22,0)'); g.addColorStop(.6, 'rgba(38,16,22,.6)'); g.addColorStop(1, 'rgba(38,16,22,.86)'); x.fillStyle = g; x.fillRect(0, Y - w * .32, W, H); x.save(); x.translate(X, Y); G.logo(x, w, 10); x.restore(); }
  return c;
}
module.exports = { cover, LAY, G, cv, pose, star, petal, rnd };
if (require.main === module) (async () => { await G.load(); const out = process.argv[2] || '.'; fs.mkdirSync(out, { recursive: true }); for (const k in LAY) if (k !== '1080x1620') { fs.writeFileSync(path.join(out, `cover-${k}.png`), cover(k).toBuffer('image/png')); } })();

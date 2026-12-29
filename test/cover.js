// 畫封面：node test/cover.js 輸出資料夾。名字讀 js/lang.js 的 G.TITLE，要換名字改那裡再跑一次就好。
process.env.LANG2 = process.env.LANG2 || 'en'; const { cv, G, fs } = require('./kit.js'); const PI = Math.PI, EL = G.EL;
let sd = 11; const rn = () => { sd = (sd * 16807) % 2147483647; return sd / 2147483647; }, rr = (a, b) => a + rn() * (b - a); Math.random = rn;
// 一隻角色：畫大張，加白邊、深色外框和元素色的邊緣光。st 是招式（出到打中那一格）
function char(k, o) {
  const c = G.CH[k], N = 1500, S = o.s, A = cv.createCanvas(N, N), a = A.getContext('2d'), f = Object.assign({ key: k, c, st: 'idle', t: 0, i: 0, face: 1, x: 0, y: 0, vx: 0, vy: 0, air: false, hp: 100, meter: 0 }, o.f(c)), v = {}, sim = new G.Sim(k, k, {}); const p = G.getPose(f, sim, o.tt || 0); p.a = 1; if (o.p) Object.assign(p, o.p(p)); if (o.face) p.face = o.face;
  for (let i = 0; i < 60; i++) G.stepChains(f, p, v, o.wind == null ? -1.2 : o.wind); a.setTransform(S * (o.flip ? -1 : 1), 0, 0, -S, N / 2, N * .8); G.drawFighter(a, f, p, v, { alt: false });
  a.setTransform(1, 0, 0, 1, 0, 0); a.globalCompositeOperation = 'source-atop'; const g = a.createLinearGradient(0, N * .8 - 190 * S, 0, N * .8); g.addColorStop(0, 'rgba(60,30,90,0)'); g.addColorStop(1, o.shade || 'rgba(40,10,60,.45)'); a.fillStyle = g; a.fillRect(0, 0, N, N);
  const rim = (dx, dy, col, al) => { const B = cv.createCanvas(N, N), b = B.getContext('2d'); b.drawImage(A, 0, 0); b.globalCompositeOperation = 'destination-out'; b.drawImage(A, dx, dy); b.globalCompositeOperation = 'source-in'; b.fillStyle = col; b.fillRect(0, 0, N, N); a.globalCompositeOperation = 'source-atop'; a.globalAlpha = al; a.drawImage(B, 0, 0); a.globalAlpha = 1; }; const d = o.flip ? -1 : 1; rim(-d * S * 3.4, S * 2.6, o.rim || EL[c.el].hot, .85); 
  const out = (w, col) => { const B = cv.createCanvas(N, N), b = B.getContext('2d'); for (let i = 0; i < 40; i++) b.drawImage(A, Math.cos(i / 40 * 2 * PI) * w, Math.sin(i / 40 * 2 * PI) * w); b.globalCompositeOperation = 'source-in'; b.fillStyle = col; b.fillRect(0, 0, N, N); return B; };
  const w = o.line == null ? S * 2.6 : o.line, R = cv.createCanvas(N, N), r = R.getContext('2d'); r.drawImage(out(w + S * 1.7, o.edge || '#1a0620'), 0, 0); r.drawImage(out(w, '#fff8e8'), 0, 0); r.drawImage(A, 0, 0); return { img: R, N, p, f };
}
const atk = (id, t) => c => ({ st: 'atk', move: { id, d: c.moves[id], hv: 0 }, t });
module.exports = { char, atk, rr, rn, cv, G, fs };
if (require.main === module && process.argv[2] === 'poses') { // 看姿勢用
  const L = process.argv[3].split(','), T = process.argv[4].split(','), C = cv.createCanvas(T.length * 420, L.length * 380), x = C.getContext('2d'); x.fillStyle = '#664'; x.fillRect(0, 0, 9999, 9999); L.forEach((k, j) => T.forEach((t, i) => { const [id, n] = t.split(':'); let q; try { q = char(k, { s: 3, f: G.CH[k].moves[id] ? atk(id, +n) : () => ({ st: id, t: +n }) }); } catch (e) { x.fillStyle = '#fff'; x.font = '20px sans-serif'; return x.fillText(e.message.slice(0, 40), i * 420 + 10, j * 380 + 40); } x.drawImage(q.img, i * 420 - 10, j * 380 - 90, 450, 450); x.fillStyle = '#fff'; x.font = '18px sans-serif'; x.fillText(k + ' ' + t, i * 420 + 8, j * 380 + 370); })); fs.writeFileSync(process.argv[5], C.toBuffer('image/jpeg', 85));
}

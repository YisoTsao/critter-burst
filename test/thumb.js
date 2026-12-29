// 模擬拇指在虛擬搖桿上搓招：node test/thumb.js [每種次數]
const G = require('../js/sim.js'); require('../js/pad.js'); const B = G.BTN, N = +process.argv[2] || 2000;
let seed = 7; const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; }, nor = s => s * Math.sqrt(-2 * Math.log(rnd() + 1e-9)) * Math.cos(6.2832 * rnd()), cl = (v, a, b) => Math.max(a, Math.min(b, v));
// 三種手：ang 角度誤差(度)、t 每 90 度毫秒 [平均, 誤差]、bt 按鍵相對轉完的毫秒 [平均, 誤差]、hz 觸控取樣、cut 抄近路程度
const HANDS = { 熟手: { ang: 8, t: [95, 20], bt: [15, 25], cut: .1, jit: .03 }, 一般: { ang: 14, t: [130, 40], bt: [30, 45], cut: .25, jit: .05 }, 新手: { ang: 20, t: [190, 70], bt: [45, 75], cut: .4, jit: .08 } };
// 路徑：角度節點（右 0、下 90）。回傳 [{ms,x,y,up}] 和按鍵時間
function path(h, nodes, pre) {
  const ev = []; let t = 0; const P = []; let R0 = cl(.8 + nor(.15), .45, 1.15);
  nodes.forEach((a, i) => { const e = nor(h.ang) * (i === 0 || i === nodes.length - 1 ? 1 : .8); P.push({ a: a + e, t }); if (i < nodes.length - 1) t += Math.max(45, h.t[0] + nor(h.t[1])) * Math.max(.5, Math.abs(nodes[i + 1] - a) / 90); });
  const hold = 30 + rnd() * 60, start = pre || 0; const T0 = start + 20 + rnd() * 50; const end = T0 + t; const step = 1000 / (rnd() < .5 ? 60 : 120);
  for (let m = start; m < end + hold; m += step) { let x, y; if (m < T0) { const p = P[0], k = cl((m - start) / 25, .3, 1); x = Math.cos(p.a * Math.PI / 180) * R0 * k; y = Math.sin(p.a * Math.PI / 180) * R0 * k; } else { const u = Math.min(m - T0, t); let i = 0; while (i < P.length - 2 && P[i + 1].t <= u) i++; const p = P[i], q = P[Math.min(i + 1, P.length - 1)]; let k = q.t > p.t ? cl((u - p.t) / (q.t - p.t), 0, 1) : 1; k = k * k * (3 - 2 * k); const a = p.a + (q.a - p.a) * k, big = Math.abs(q.a - p.a) > 60 ? 1 - h.cut * Math.sin(k * Math.PI) : 1; x = Math.cos(a * Math.PI / 180) * R0 * big; y = Math.sin(a * Math.PI / 180) * R0 * big; } ev.push([m, x + nor(h.jit), y + nor(h.jit)]); }
  const lift = end + hold + rnd() * 80; ev.push([lift]); return { ev, press: Math.max(5, end + h.bt[0] + nor(h.bt[1])), end: lift };
}
const MOV = { s1: [90, 0], s2: [0, 90, 45], s3: [90, 180], X: [90, 0, 90, 0], as: [90, 0] };
const flipA = a => 180 - a;
function one(k, h, side, o) {
  o = o || {}; const s = new G.Sim('fire', 'light', { training: true, seed: 5, meter: o.meter == null ? (k === 'X' ? 100 : 60) : o.meter }), f = s.f[0]; f.loose = !o.strict; f.x = side * -150; s.f[1].x = side * 150; const st = new G.Stick(); let got = null, first = null; const seen = [];
  let pre = 0; if (o.walk) pre = 350; const p = path(h, MOV[k].map(a => side > 0 ? a : flipA(a)), pre); let ms = 0, i = 0; const air = k === 'as'; const btn = rnd() < .5 ? B.LP : B.HP;
  for (let fr = 0; fr < 6; fr++) s.step(0, 0); if (air) { for (let fr = 0; fr < 8 + (rnd() * 8 | 0); fr++) s.step(B.U | (side > 0 ? B.R : B.L), 0); }
  if (o.walk) st.move(side * .8, nor(.1));
  const off = rnd() * 16; for (let fr = 0; fr < 90; fr++) { ms = off + fr * 1000 / 60; while (i < p.ev.length && p.ev[i][0] <= ms) { const e = p.ev[i++]; e.length > 1 ? st.move(e[1], e[2]) : st.up(); } const b = ms >= p.press && ms < p.press + 70 ? btn : 0; if (o.trace) o.trace.push([fr, st.cur, b]); s.step(st.next() | b, 0);
    for (const e of s.events) if (e.i === 0) { if (e.type === 'cast') got = e.id; if (e.type === 'supergo' || e.type === 'super') got = 'X'; } s.events.length = 0; if (got && !air) break; }
  return got || 'x';
}
const NAME = { s1: '↓↘→', s2: '→↓↘', s3: '↓↙←', X: '↓↘→↓↘→', as: '空中↓↘→' };
if (require.main === module) {
  for (const [hn, h] of Object.entries(HANDS)) for (const k of Object.keys(MOV)) { const c = {}; for (let i = 0; i < N; i++) { const r = one(k, h, i & 1 ? 1 : -1); c[r] = (c[r] || 0) + 1; } console.log(hn, NAME[k].padEnd(8), ((c[k] || 0) / N * 100).toFixed(1) + '%', JSON.stringify(c)); }
  for (const [hn, h] of Object.entries(HANDS)) { for (const k of ['s1', 's2']) { const c = {}; for (let i = 0; i < N; i++) { const r = one(k, h, i & 1 ? 1 : -1, { walk: 1 }); c[r] = (c[r] || 0) + 1; } console.log(hn, '往前走著接', NAME[k], ((c[k] || 0) / N * 100).toFixed(1) + '%', JSON.stringify(c)); } }
  // 沒有要搓招，只是走、蹲、跳、擋、衝，同時亂按攻擊鍵：放出特殊技的比例
  for (const [hn, h] of Object.entries(HANDS)) { const s = new G.Sim('fire', 'light', { training: true, seed: 5, meter: 100, infMeter: true }), f = s.f[0]; f.loose = true; const st = new G.Stick(); let cast = {}, press = 0, pt = 0, tgt = null, next = 0, ang = 0, r = 0, want = [0, 0];
    for (let i = 0; i < N * 60; i++) { const side = s.f[1].x > f.x ? 1 : -1; if (i >= next) { const q = rnd(); want = q < .16 ? null : q < .4 ? [0, 1] : q < .6 ? [180, 1] : q < .72 ? [90, 1] : q < .8 ? [135, 1] : q < .86 ? [45, 1] : q < .93 ? [-55, 1] : [-90, 1]; next = i + 10 + (rnd() * 45 | 0); if (want) { want = [(side > 0 ? want[0] : 180 - want[0]) + nor(h.ang * .8), cl(.8 + nor(.15), .5, 1.1)]; tgt = [Math.cos(want[0] * Math.PI / 180) * want[1], Math.sin(want[0] * Math.PI / 180) * want[1]]; } else { tgt = null; st.up(); } }
      if (tgt) { const v = h.t[0] > 150 ? .22 : .32; if (!st.on) st.move(tgt[0], tgt[1]); else st.move(st.x + (tgt[0] - st.x) * v + nor(h.jit), st.y + (tgt[1] - st.y) * v + nor(h.jit)); }
      let b = 0; if (i > pt) { pt = i + 14 + (rnd() * 50 | 0); b = rnd() < .6 ? B.LP : B.HP; press++; } s.step(st.next() | b, 0); for (const e of s.events) if (e.i === 0 && (e.type === 'cast' || e.type === 'supergo')) { const k = e.id || 'X'; cast[k] = (cast[k] || 0) + 1; } s.events.length = 0; if (i % 600 === 0) { f.hp = 1000; } }
    const n = Object.values(cast).reduce((a, b) => a + b, 0); console.log(hn, '沒要搓卻放出來', (n / press * 100).toFixed(1) + '%', '（按了', press, '下）', JSON.stringify(cast)); }
}
module.exports = { one, HANDS, path, rnd, nor, cl };
// 連段：輕輕輕打中後，用拇指轉一招接上去
if (require.main === module) for (const [hn, h] of Object.entries(HANDS)) { let w = 0; for (let i = 0; i < N; i++) { const s = new G.Sim('fire', 'light', { training: true, seed: 5, meter: 40 }), f = s.f[0]; f.loose = true; f.x = -42; s.f[1].x = 42; const st = new G.Stick(), start = 420 + rnd() * 60, p = path(h, MOV.s1, start); let j = 0, got = 0; for (let fr = 0; fr < 90; fr++) { const ms = fr * 1000 / 60; while (j < p.ev.length && p.ev[j][0] <= ms) { const e = p.ev[j++]; e.length > 1 ? st.move(e[1], e[2]) : st.up(); } const a = [30, 220, 420].some(t => ms >= t && ms < t + 60) || (ms >= p.press && ms < p.press + 60); s.step(st.next() | (a ? B.LP : 0), 0); for (const e of s.events) if (e.i === 0 && e.type === 'cast' && f.combo >= 3 | s.f[1].combo >= 3) got = 1; s.events.length = 0; } w += got; } console.log(hn, '輕輕輕接 ↓↘→', (w / N * 100).toFixed(1) + '%'); }

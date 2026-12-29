// 打中之後用轉的接招：普攻 → 特殊技、普攻 → 大招，五隻都試，三種轉速、早按晚按
const G = require('../js/sim.js'), B = G.BTN; const R = {};
const D = { 1: B.D | B.L, 2: B.D, 3: B.D | B.R, 4: B.L, 6: B.R };
for (const loose of [0, 1]) for (const k of G.ORDER) for (const [pn, pre] of [['輕', [B.A]], ['輕輕輕', [B.A, B.A, B.A]], ['重', [B.B]], ['蹲輕', [B.D | B.A]], ['蹲重', [B.D | B.B]]]) for (const [mn, m] of [['s1', '236'], ['s2', '623'], ['s3', '214'], ['X', '236236']]) for (const sp of [2, 3]) {
  const s = new G.Sim(k, 'light', { training: true, infMeter: mn === 'X', meter: mn === 'X' ? 100 : 40 }), f = s.f[0]; f.loose = !!loose; f.x = -42; s.f[1].x = 42; let first = null, hits = 0; const go = (i, n) => { while (n--) { s.step(i, 0); for (const e of s.events) if (e.i === 0) { if (e.type === 'cast') first = first || e.id; if (e.type === 'super') first = first || 'X'; } s.events.length = 0; } };
  go(0, 4); pre.forEach((p, i) => { if (i) go(0, 10); go(p, 2); }); for (const c of m) go(D[c], sp); go(D[m[m.length - 1]] | B.A, 2); go(0, 30); const key = pn + '→' + mn; R[key] = R[key] || [0, 0]; R[key][1]++; if (first === mn) R[key][0]++; else R[key].push(k + sp + (loose ? '鬆' : '') + ':' + first); }
for (const k in R) console.log(k.padEnd(8), R[k][0] + '/' + R[k][1], R[k].slice(2, 6).join(' '));

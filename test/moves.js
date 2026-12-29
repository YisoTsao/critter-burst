// 招式表上的每一招，用寫的按法真的按一次：十隻 × 六招 × 四個鍵（手的招式只試手、腳的只試腳） × 左右 × 三種快慢
const G = require('../js/sim.js'); require('../js/moves.js'); const B = G.BTN; let n = 0, bad = 0;
for (const loose of [false, true]) for (const k of G.ORDER) for (const o of [1, -1]) for (const mv of G.MOVES[k]) for (const btn of [B.LP, B.HP, B.LK, B.HK].filter(b => mv.id === 's1' ? b === B.LP || b === B.HP : mv.id === 's4' ? b === B.LK || b === B.HK : true)) for (const fr of [2, 4, 6]) {
  const s = new G.Sim(k, 'light', { quick: true, training: true, meter: mv.sup ? 100 : 50 }), f = s.f[0]; f.loose = loose; f.x = -150 * o; s.f[1].x = 150 * o; for (let i = 0; i < 4; i++) s.step(0, 0); if (mv.air) for (let i = 0; i < 9; i++) s.step(B.U, 0);
  const mask = c => { const d = +c, h = (d - 1) % 3 - 1, v = d < 4 ? B.D : d > 6 ? B.U : 0; return v | (h ? ((h > 0) === (o > 0) ? B.R : B.L) : 0); }; let got = null;
  const st = i => { s.step(i, 0); for (const e of s.events) if (e.i === 0) { if (e.type === 'cast') got = e.id; if (e.type === 'super') got = 'X'; } s.events.length = 0; };
  for (const c of mv.m) for (let i = 0; i < fr; i++) st(mask(c)); st(mask(mv.m.slice(-1)) | btn); for (let i = 0; i < 20 && !got; i++) st(0); n++; if (got !== mv.id) { bad++; console.log('不對', G.CH[k].name, mv.name, mv.m, o > 0 ? '面右' : '面左', btn, fr, '→', got); } }
console.log('招式表驗證', n, '次，不對', bad); process.exit(bad ? 1 : 0);

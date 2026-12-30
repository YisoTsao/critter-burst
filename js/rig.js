// 角色：骨架、姿勢、共用的畫法。座標 y 往上、面向右。各角色的外形在 looks.js、looks2.js。
(function (root) {
const G = root.G;
const LINE = '#1a0f22', PI = Math.PI;
const lerp = (a, b, t) => a + (b - a) * t, clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const eo = t => 1 - (1 - t) * (1 - t) * (1 - t), eio = t => t < .5 ? 2 * t * t : 1 - (2 - 2 * t) * (2 - 2 * t) / 2;

// ---------- 姿勢 ----------
const BASE = { bx: 0, by: 54, ta: .14, hx: 5, hy: 0, ha: 0, F: [48, 82], B: [20, 70], f: [28, 0, 0], b: [-26, 0, 0], rot: 0, sx: 1, sy: 1, wa: .9, dx: 0, dy: 0 };
const pose = (o, from) => Object.assign({}, from || BASE, o);
function mix(a, b, t) { const r = {}; for (const k in a) { const x = a[k], y = b[k]; r[k] = Array.isArray(x) ? [lerp(x[0], y[0], t), lerp(x[1], y[1], t), lerp(x[2] || 0, y[2] || 0, t)] : typeof x === 'number' && typeof y === 'number' ? lerp(x, y, t) : t < .5 ? x : y; } return r; }
const STANCE = {
  fire: pose({}),
  light: pose({ by: 58, ta: .02, F: [44, 96], B: [26, 62], f: [18, 0, 0], b: [-18, 0, 0], hx: 2 }),
  qi: pose({ by: 50, ta: .14, F: [62, 92], B: [-14, 50], f: [38, 0, 0], b: [-36, 0, 0], hx: 10, hy: -4 }),
  flash: pose({ by: 48, ta: .34, F: [36, 60], B: [-18, 58], f: [34, 0, 0], b: [-34, 0, 0], hx: 10, hy: -4, wa: 3.6 }),
  volt: pose({ by: 56, ta: .06, F: [44, 92], B: [18, 84], f: [24, 0, 0], b: [-22, 0, 0] })
};
const CR = { by: 32, ta: .3, hy: -6, F: [46, 58], B: [24, 46], f: [30, 0, 0], b: [-28, 0, 0] };
const AIR = { by: 62, ta: .1, f: [20, 26, -.3], b: [-14, 12, -.5], F: [40, 104], B: [-14, 98] };
// 出招：wind 蓄力、hit 打到的姿勢；其餘時間自動補
const M = {
  jab: [{ ta: -.04, F: [18, 92], B: [30, 78] }, { bx: 12, ta: .3, F: [106, 106], B: [4, 78], f: [46, 0, 0], b: [-34, 0, 0], hx: 10 }],
  hook: [{ bx: -6, ta: -.24, B: [-36, 92], F: [44, 84] }, { bx: 20, by: 48, ta: .44, B: [112, 92], F: [26, 64], f: [54, 0, 0], b: [-42, 0, 0], hx: 12 }],
  kick: [{ bx: 2, by: 58, ta: .1, b: [20, 44, -.4], F: [36, 96], B: [10, 80] }, { bx: 16, by: 62, ta: -.55, b: [132, 118, .75], f: [12, 0, 0], F: [16, 96], B: [-44, 74], hx: -4, ha: .2 }],
  push: [{ bx: -14, by: 46, ta: -.3, F: [-4, 84], B: [-22, 66] }, { bx: 36, by: 44, ta: .5, F: [126, 112], B: [122, 78], f: [66, 0, 0], b: [-46, 0, 0], hx: 12, fh: 'palm', bh: 'palm' }],
  slap: [{ ta: -.1, F: [10, 120], B: [26, 70] }, { bx: 14, ta: .35, F: [112, 98], B: [0, 76], f: [50, 0, 0], b: [-36, 0, 0], fh: 'palm' }],
  sweep: [{ by: 32, ta: .2, b: [-10, 10, 0], F: [40, 60], B: [10, 40] }, { bx: 0, by: 32, ta: -.3, b: [112, 12, .15], f: [16, 0, 0], F: [20, 66], B: [-34, 20], hx: -2, hy: -4 }],
  upper: [{ by: 32, ta: .5, B: [4, 24], F: [50, 60], f: [36, 0, 0] }, { by: 72, ta: -.12, B: [50, 206], F: [18, 72], f: [22, 0, 0], b: [-14, 8, -.5], ha: .25, hy: 2 }],
  airA: [{ F: [30, 96], B: [-20, 100] }, { ta: .4, B: [84, 56], F: [20, 110], f: [30, 40, -.4], b: [-20, 16, -.7] }],
  airB: [{ ta: -.2, b: [10, 44, 0], f: [6, 34, 0], B: [-20, 130], F: [20, 130] }, { ta: -.5, b: [106, 6, -.35], f: [2, 42, -.6], B: [-46, 104], F: [10, 120] }],
  slashL: [{ ta: 0, B: [-24, 96], wa: 2.6 }, { bx: 12, ta: .34, B: [66, 104], F: [-14, 70], f: [46, 0, 0], b: [-36, 0, 0], wa: .05 }],
  slashU: [{ ta: .3, B: [-30, 40], wa: 3.9 }, { bx: 16, ta: .2, B: [70, 82], F: [-20, 74], f: [50, 0, 0], b: [-38, 0, 0], wa: -.5 }],
  slashH: [{ ta: -.4, bx: -8, B: [-26, 168], F: [36, 110], wa: 2.5 }, { bx: 28, by: 42, ta: .62, B: [86, 46], F: [-34, 80], f: [66, 0, 0], b: [-46, 0, 0], wa: -.75 }],
  slashLow: [{ by: 32, ta: .3, B: [-20, 40], wa: 3 }, { by: 30, ta: .5, B: [70, 26], F: [-10, 60], wa: -.12, f: [44, 0, 0], b: [-36, 0, 0] }],
  slashUp: [{ by: 32, ta: .5, B: [10, 20], wa: -1 }, { by: 68, ta: -.15, B: [40, 176], F: [10, 70], wa: 1.35, f: [22, 0, 0], b: [-16, 6, -.4] }],
  slashAir: [{ ta: -.3, B: [-20, 160], wa: 2.4 }, { ta: .5, B: [70, 30], wa: -.95, f: [10, 40, -.5], b: [-24, 34, -.8] }],
  peck: [{ ta: -.2, hx: -6, F: [30, 80], B: [-20, 70] }, { bx: 20, ta: .55, hx: 26, hy: -8, F: [4, 70], B: [-30, 84], f: [50, 0, 0], b: [-36, 0, 0] }]
};
Object.assign(M, {
  lowk: [{ bx: -2, ta: -.05, b: [2, 38, -.3], F: [40, 88] }, { bx: 10, by: 56, ta: -.24, b: [112, 50, .28], f: [10, 0, 0], F: [32, 98], B: [-26, 82], hx: 0 }],
  cross: [{ bx: -12, by: 50, ta: -.34, B: [-44, 98], F: [48, 90] }, { bx: 28, by: 45, ta: .52, B: [130, 102], F: [-4, 72], f: [66, 0, 0], b: [-52, 0, 0], hx: 13 }],
  round: [{ bx: -6, by: 56, ta: .3, b: [-34, 34, -.7], F: [34, 70], B: [-34, 84] }, { bx: 14, by: 66, ta: -.72, b: [128, 152, 1.05], f: [14, 0, 0], F: [-4, 92], B: [-62, 84], hx: -6, ha: .25 }],
  stompk: [{ bx: -8, by: 58, ta: -.2, b: [34, 92, .1], F: [44, 120], B: [-40, 104] }, { bx: 24, by: 52, ta: -.12, b: [124, 88, .75], f: [6, 0, 0], F: [30, 70], B: [-46, 76] }],
  drop: [{ by: 40, ta: .4, F: [20, 60], B: [-20, 60] }, { bx: 12, by: 62, ta: -1.15, b: [112, 84, 1.2], f: [104, 62, 1.2], F: [-30, 120], B: [-54, 96], hx: -6, ha: .5 }],
  hammer: [{ bx: -10, ta: -.4, B: [-24, 192], F: [6, 196] }, { bx: 30, by: 40, ta: .72, B: [122, 62], F: [114, 76], f: [68, 0, 0], b: [-46, 0, 0], hx: 10 }],
  fan: [{ bx: -8, ta: -.25, B: [-50, 128], F: [-10, 132] }, { bx: 24, by: 46, ta: .42, B: [124, 122], F: [120, 78], f: [60, 0, 0], b: [-46, 0, 0], hx: 10, fh: 'palm', bh: 'palm' }],
  axe: [{ bx: -4, by: 64, ta: -.5, b: [60, 190, 1.3], F: [24, 96], B: [-40, 100] }, { bx: 20, by: 60, ta: .1, b: [136, 78, .1], f: [6, 0, 0], F: [4, 110], B: [-50, 104] }],
  hornup: [{ by: 30, ta: .95, hx: 18, hy: -22, F: [30, 34], B: [-20, 40] }, { by: 70, ta: -.1, hx: 12, hy: 12, ha: .5, F: [10, 70], B: [-40, 84], f: [24, 0, 0], b: [-24, 4, -.4] }],
  cjab: [{ by: 32, ta: .15, F: [14, 58], B: [26, 48] }, { by: 32, bx: 10, ta: .44, F: [108, 70], B: [4, 46], f: [44, 0, 0] }],
  spinsw: [{ by: 30, ta: .45, b: [-46, 16, 0], B: [-26, 52], F: [34, 40] }, { by: 27, bx: 8, ta: -.5, b: [134, 9, .12], f: [8, 0, 0], F: [-10, 18], B: [-54, 34], hx: -4, hy: -4 }],
  airK: [{ b: [0, 44, -.3], f: [8, 38, -.4] }, { ta: -.28, b: [82, 20, .1], f: [-2, 46, -.6], B: [-34, 106], F: [28, 112] }],
  airP: [{ ta: -.34, B: [-14, 178], F: [30, 122] }, { ta: .58, B: [94, 58], F: [6, 92], f: [14, 42, -.5], b: [-26, 36, -.8] }]
});
const AIRN = { jLP: 'airA', jLK: 'airK', jHP: 'airP', jHK: 'airB' }, LOWN = { cLP: 'cjab', cLK: 'sweep', cHP: 'upper', cHK: 'spinsw' };
const NORM = {
  fire: { LP: 'jab', LP2: 'hook', LK: 'lowk', HP: 'cross', HK: 'round', ...LOWN, ...AIRN },
  light: { LP: 'slap', LP2: 'hook', LK: 'lowk', HP: 'fan', HK: 'kick', ...LOWN, ...AIRN },
  qi: { LP: 'slap', LP2: 'hook', LK: 'lowk', HP: 'push', HK: 'stompk', ...LOWN, ...AIRN },
  flash: { LP: 'slashL', LP2: 'slashU', LK: 'lowk', HP: 'slashH', HK: 'round', ...LOWN, cLP: 'slashLow', cHP: 'slashUp', ...AIRN, jHP: 'slashAir' },
  volt: { LP: 'jab', LP2: 'peck', LK: 'lowk', HP: 'cross', HK: 'kick', ...LOWN, ...AIRN }
};
const SPEC = {}, SUPP = {}, INTRO = {}, WINP = {}, RX = {}; // 其他檔案把新角色、新招的姿勢加進這幾張表
const P = (key, o) => pose(o, STANCE[key]);
function attack(key, name, m, t) {
  const [w, h] = M[name], st = m.crouch ? P(key, CR) : m.air ? P(key, AIR) : STANCE[key], wp = Object.assign({}, st, w), hp = Object.assign({}, st, h); return timing(st, wp, hp, m, t);
}
function timing(st, wp, hp, m, t) {
  const s = m.su, e = m.su + m.ac;
  if (t <= s - 1) return mix(st, wp, eo(clamp(t / Math.max(1, s - 2), 0, 1)));
  if (t <= s + 1) return mix(wp, hp, t <= s ? .55 : 1);
  if (t <= e + 4) return mix(hp, st, (t - s - 1) * .012);
  return mix(hp, st, eio(clamp((t - e - 4) / Math.max(4, m.len - e - 4), 0, 1)));
}
const BALL = { by: 62, ta: .9, F: [40, 40], B: [30, 34], f: [22, 26, -.6], b: [6, 24, -.6], hx: 2, hy: -14 };
function special(key, id, f, t) {
  const m = f.move.d, S = STANCE[key], T = (w, h, base) => timing(base || S, P(key, w), P(key, h), m, t), k = key + id;
  if (SPEC[k]) return SPEC[k](f, t, T, o => P(key, o), S, m);
  switch (k) {
    case 'fires1': return T({ bx: -10, by: 46, ta: -.3, B: [-44, 84], F: [-26, 66], fh: 'palm', bh: 'palm' }, { bx: 22, ta: .42, B: [104, 100], F: [92, 84], f: [56, 0, 0], b: [-42, 0, 0], fh: 'palm', bh: 'palm' });
    case 'fires2': case 'flashs2': case 'volts2': {
      const up = key === 'flash' ? { by: 74, ta: -.2, B: [36, 186], wa: 1.5, F: [-10, 60], f: [24, 34, -.5], b: [-16, 4, -.9] } : key === 'volt' ? { by: 74, ta: .1, B: [40, 206], F: [-20, 40], f: [26, 40, -.5], b: [-14, 0, -1.1], hy: 4 } : { by: 74, ta: -.15, B: [46, 214], F: [6, 56], f: [30, 46, -.4], b: [-12, 0, -1] };
      const w = P(key, key === 'flash' ? { by: 30, ta: .6, B: [-20, 26], wa: 3.6 } : { by: 28, ta: .6, B: [0, 18], F: [40, 50] });
      if (t < 5) return mix(S, w, eo(t / 4)); if (f.vy > -4) { const p = P(key, up); if (key === 'flash') { const q = (t - 5) / 5; p.rot = -q * PI * 2 * .5; p.wa = 1.4 - (q % 1) * 3; p.B = [60 * Math.cos(1.6 - q * 4), 100 + 70 * Math.sin(1.6 - q * 4)]; p.rot = 0; } return p; } return mix(P(key, up), P(key, AIR), clamp((-f.vy - 4) / 6, 0, 1)); }
    case 'fires3': { if (t < 8) return mix(S, P(key, { by: 34, ta: .7, F: [30, 40], B: [0, 34] }), eo(t / 7)); if (t < 35) { const p = P(key, BALL); p.rot = -(t - 8) * .56; p.dy = 4; p.spinball = 1; return p; } return mix(P(key, { by: 38, ta: .4 }), S, clamp((t - 35) / 14, 0, 1)); }
    case 'fireas': return t < 7 ? mix(P(key, AIR), P(key, { by: 66, ta: -.3, b: [10, 60, 0], f: [0, 46, 0], B: [-30, 120], F: [10, 120] }), t / 6) : P(key, { by: 62, ta: -.75, b: [96, -4, -.5], f: [6, 46, -.7], B: [-56, 116], F: [-8, 126], ha: .3 });
    case 'lights1': return T({ ta: -.12, F: [40, 128], B: [30, 100], fh: 'palm', bh: 'palm' }, { bx: -4, ta: -.1, F: [66, 122], B: [58, 106], f: [32, 0, 0], b: [-30, 0, 0], fh: 'palm', bh: 'palm' });
    case 'lights2': return T({ by: 38, ta: .3, F: [30, 40], B: [6, 40] }, { by: 66, ta: -.12, F: [66, 176], B: [-34, 176], hy: 3, ha: .15, f: [14, 0, 0], b: [-14, 4, -.4], fh: 'palm', bh: 'palm' });
    case 'lights3': return T({ ta: -.1, F: [20, 120], B: [10, 80] }, { ta: .2, F: [92, 116], B: [-6, 70], fh: 'palm' });
    case 'lightas': return T({ by: 66, ta: .1, F: [30, 116], B: [10, 110], f: [6, 40, -.6], b: [-20, 40, -.9] }, { by: 66, ta: .4, F: [66, 66], B: [56, 54], f: [-6, 46, -.8], b: [-30, 36, -1], fh: 'palm', bh: 'palm' }, P(key, AIR));
    case 'qis1': return T({ bx: -16, by: 42, ta: -.24, F: [-14, 82], B: [-34, 56], fh: 'palm', bh: 'palm' }, { bx: 30, by: 44, ta: .44, F: [112, 116], B: [108, 82], f: [64, 0, 0], b: [-46, 0, 0], fh: 'palm', bh: 'palm' });
    case 'qis2': return T({ bx: -6, by: 44, ta: -.2, F: [40, 168], B: [-46, 150], fh: 'palm', bh: 'palm' }, { bx: 24, by: 44, ta: .5, F: [98, 98], B: [90, 60], f: [54, 0, 0], b: [-40, 0, 0], fh: 'palm', bh: 'palm' });
    case 'qis3': return T({ bx: -10, by: 60, ta: -.25, b: [40, 74, .3], F: [40, 130], B: [-40, 110] }, { bx: 20, by: 36, ta: .36, b: [70, 0, 0], f: [-30, 0, 0], F: [40, 40], B: [70, 34] });
    case 'qias': return t < 10 ? mix(P(key, AIR), P(key, { by: 66, ta: .1, F: [50, 150], B: [-50, 150], f: [30, 40, 0], b: [-10, 40, 0] }), t / 9) : P(key, { by: 44, ta: -.06, F: [58, 128], B: [-54, 128], f: [48, 46, .7], b: [36, 40, .6], hy: 2 });
    case 'flashs1': return t < 12 ? mix(S, P(key, { bx: -14, by: 34, ta: .6, B: [-30, 44], F: [-10, 52], wa: 3.3, f: [50, 0, 0], b: [-50, 0, 0], hx: 16, hy: -8 }), eo(t / 10)) : t < 26 ? P(key, { bx: 10, by: 34, ta: .5, B: [78, 78], F: [-44, 74], wa: .1, f: [64, 0, 0], b: [-60, 0, 0], hx: 14, hy: -6 }) : mix(P(key, { bx: 6, by: 38, ta: .3, B: [40, 60], F: [-20, 60], wa: 2.2, f: [50, 0, 0], b: [-44, 0, 0] }), S, clamp((t - 26) / 10, 0, 1));
    case 'flashs3': return t < 5 ? mix(S, P(key, { by: 44, ta: .1, F: [34, 104], B: [30, 96], wa: 1.5 }), t / 4) : t < 15 ? P(key, { by: 44, ta: .1, F: [34, 104], B: [30, 96], wa: 1.5, a: 0 }) : mix(P(key, { by: 34, ta: .4, B: [-20, 60] }), S, clamp((t - 15) / 8, 0, 1));
    case 'flashas': return t < 8 ? mix(P(key, AIR), P(key, { ta: .2, B: [-30, 140], wa: 2.2, f: [10, 50, -.5], b: [-16, 40, -.9] }), t / 7) : P(key, { ta: .9, by: 60, B: [70, 36], wa: -.8, F: [-50, 120], f: [-30, 66, -1.2], b: [-54, 50, -1.4] });
    case 'volts1': return T({ bx: -8, ta: -.26, F: [-10, 130], B: [-34, 110] }, { bx: 16, ta: .3, F: [98, 112], B: [90, 94], f: [48, 0, 0], b: [-36, 0, 0], fh: 'palm', bh: 'palm' });
    case 'volts3': return T({ by: 40, ta: .24, F: [30, 40], B: [10, 36] }, { by: 62, ta: -.12, B: [22, 206], F: [-26, 58], ha: .3, f: [22, 0, 0], b: [-20, 0, 0], bh: 'palm' });
    case 'voltas': return t < 8 ? mix(P(key, AIR), P(key, { by: 64, ta: -.2, F: [30, 160], B: [-40, 160], f: [6, 50, -.4], b: [-16, 46, -.8] }), t / 7) : P(key, { by: 62, ta: .3, F: [-30, 150], B: [-56, 130], f: [40, 4, -.9], b: [26, -10, -1], rot: -.25 });
  }
  return S;
}
function superPose(key, f, t, sim) {
  const fl = sim.flash && sim.superOn === f, S = STANCE[key], q = P.bind(null, key);
  if (fl) { const k = 1 - sim.flash.t / sim.flash.len; const w = SUPP[key] ? SUPP[key](f, -k * 54, q, S) : { fire: q({ by: 40, ta: -.2, F: [-10, 50], B: [-30, 56], ha: .1 }), light: q({ by: 62, F: [40, 150], B: [-30, 150], ha: .2, fh: 'palm', bh: 'palm' }), qi: q({ by: 42, ta: 0, F: [44, 72], B: [30, 60], fh: 'palm', bh: 'palm' }), flash: q({ by: 34, ta: .6, B: [-34, 46], F: [-8, 54], wa: 3.3, f: [52, 0, 0], b: [-52, 0, 0], hx: 16, hy: -8 }), volt: q({ by: 58, ta: -.1, F: [50, 160], B: [-40, 160], ha: .2 }) }[key]; return mix(S, w, eo(clamp(k * 3, 0, 1))); }
  if (SUPP[key]) return SUPP[key](f, t, q, S);
  switch (key) {
    case 'fire': return t < 10 ? mix(q({ by: 34, ta: .7, B: [10, 8], F: [40, 40] }), q({ by: 30, ta: .8, B: [40, 6], F: [30, 30], f: [40, 0, 0] }), t / 10) : t < 36 ? q({ by: 30, ta: .8, B: [44, 6], F: [30, 30], f: [40, 0, 0], b: [-40, 0, 0] }) : t < 104 ? mix(q({ by: 34, ta: .6, B: [44, 20] }), q({ by: 66, ta: -.2, B: [40, 206], F: [-34, 60], ha: .3 }), eo(clamp((t - 36) / 10, 0, 1))) : mix(q({ by: 66, ta: -.2, B: [40, 206], F: [-34, 60], ha: .3 }), S, clamp((t - 104) / 16, 0, 1));
    case 'light': return t < 98 ? q({ bx: -10, by: 56, ta: -.12 + .02 * Math.sin(t), F: [70, 122], B: [62, 104], f: [40, 0, 0], b: [-44, 0, 0], fh: 'palm', bh: 'palm' }) : mix(q({ bx: -10, F: [70, 122], B: [62, 104] }), S, clamp((t - 98) / 18, 0, 1));
    case 'qi': return t < 40 ? q({ bx: -10 - t * .2, by: 44, ta: -.2, F: [30 - t * .8, 110 + 20 * Math.sin(t * .2)], B: [-30, 90 - 20 * Math.sin(t * .2)], fh: 'palm', bh: 'palm', f: [44, 0, 0], b: [-44, 0, 0] }) : t < 98 ? q({ bx: 40, by: 42, ta: .55, B: [130, 104], F: [10, 60], f: [76, 0, 0], b: [-56, 0, 0], bh: 'palm', hx: 14 }) : mix(q({ bx: 40, by: 42, ta: .55, B: [130, 104], F: [10, 60], f: [76, 0, 0], b: [-56, 0, 0] }), S, clamp((t - 98) / 20, 0, 1));
    case 'flash': return t < 16 ? q({ bx: 10, by: 32, ta: .6, B: [78, 78], F: [-44, 74], wa: .1, f: [70, 0, 0], b: [-64, 0, 0], hx: 14, hy: -6 }) : t < 78 ? q({ bx: 6, by: 40, ta: .3, B: [52, 66], F: [-10, 60], wa: .4, f: [48, 0, 0], b: [-44, 0, 0] }) : t < 104 ? mix(q({ by: 44, ta: .2, B: [40, 80], F: [-6, 58], wa: 2.6 }), q({ by: 50, ta: .1, B: [4, 56], F: [-14, 54], wa: 3.5, f: [22, 0, 0], b: [-20, 0, 0] }), eo(clamp((t - 78) / 16, 0, 1))) : S;
    case 'volt': { const b = Math.floor(t / 8) % 2; return t < 104 ? q({ by: 62, ta: 0, F: b ? [60, 170] : [70, 96], B: b ? [-60, 96] : [-50, 170], f: [18, 14, -.6], b: [-16, 6, -.8], ha: .1 }) : S; }
  }
  return S;
}
G.getPose = function (f, sim, tt) {
  const k = f.key, S = STANCE[k], t = f.t; let p, face = 'n';
  const br = Math.sin(tt * .075 + f.i * 2);
  switch (f.st) {
    case 'walkF': case 'walkB': { const a = t * (f.st === 'walkF' ? .24 : -.2) * (k === 'qi' ? .8 : 1), s = Math.sin(a), c = Math.cos(a); p = P(k, { f: [6 + 28 * s, Math.max(0, c) * 13, c > 0 ? -.25 : 0], b: [-6 - 28 * s, Math.max(0, -c) * 13, c < 0 ? -.25 : 0], by: S.by + Math.abs(s) * -3 + 2, F: [S.F[0] - 5 * s, S.F[1] + 3 * c], B: [S.B[0] + 7 * s, S.B[1]] }); break; }
    case 'crouch': p = mix(S, P(k, CR), eo(clamp(t / 5, 0, 1))); break;
    case 'jsq': p = mix(S, P(k, CR), .8); p.sy = .92; p.sx = 1.06; break;
    case 'air': case 'airdash': { const u = clamp(f.vy / 14, -1, 1); p = mix(P(k, { by: 60, ta: .22, f: [30, 34, -.2], b: [-6, 16, -.4], F: [40, 124], B: [-24, 124] }), P(k, { by: 62, ta: .06, f: [22, 6, -.7], b: [-14, -4, -.9], F: [34, 60], B: [-10, 50] }), (u + 1) / 2); if (f.st === 'airdash') p = P(k, { by: 60, ta: .8, f: [-20, 40, -1.2], b: [-46, 30, -1.4], F: [70, 100], B: [-40, 100] }); break; }
    case 'dash': p = P(k, { bx: 14, by: 44, ta: .62, f: [40 - t * 3, t % 8 < 4 ? 12 : 0, 0], b: [-46 + t * 2, t % 8 < 4 ? 0 : 14, -.7], F: [30, 70], B: [-34, 70], hx: 12 }); break;
    case 'bdash': p = P(k, { bx: -10, by: 46, ta: -.3, f: [36, 6, .3], b: [-26, 4, .2], F: [44, 92], B: [30, 78] }); break;
    case 'atk': { const id = f.move.id; face = 'a'; p = NORM[k][id] ? attack(k, NORM[k][id], f.move.d, t) : special(k, id, f, t); if (t < f.move.d.su - 2) face = 'b'; break; }
    case 'land': p = mix(P(k, CR), S, clamp(t / Math.max(3, f.landT), 0, 1)); p.sy = lerp(.86, 1, clamp(t / 5, 0, 1)); p.sx = 2 - p.sy; break;
    case 'throw': p = timing(S, P(k, { F: [20, 100], B: [10, 90] }), P(k, { bx: 16, ta: .4, F: [84, 104], B: [82, 78], f: [46, 0, 0], fh: 'palm', bh: 'palm' }), { su: 4, ac: 3, len: 30 }, t); break;
    case 'throwing': { const n = f.tk === 'grab' ? 46 : 34, q = clamp((t - 8) / (n - 14), 0, 1), a = q * PI, r = f.tk === 'grab' ? 80 : 64; face = 'a'; p = t < 8 ? P(k, { bx: 10, ta: .35, F: [76, 90], B: [72, 70], fh: 'palm', bh: 'palm' }) : P(k, { bx: 6 - 16 * q, by: 54 - 8 * Math.sin(a), ta: .3 - q * .9, F: [Math.cos(a) * r, 96 + Math.sin(a) * 90], B: [Math.cos(a) * r + 4, 80 + Math.sin(a) * 96] }); break; }
    case 'block': face = 'b'; p = f.crouch ? P(k, { by: 32, ta: .1, hy: -6, F: [40, 92], B: [36, 70], f: [26, 0, 0], b: [-32, 0, 0] }) : P(k, { bx: -8, by: 50, ta: -.14, F: [40, 118], B: [36, 92], f: [24, 0, 0], b: [-36, 0, 0] }); p.bx -= Math.max(0, 6 - t); break;
    case 'intro': p = INTRO[k] && t > 0 ? INTRO[k](t, o => P(k, o), S, f) : pose({ a: INTRO[k] ? 0 : 1 }, S); if (p.mood) face = p.mood; break;
    case 'hit': { face = 'h'; const q = f.frz > 0 || f.bind > 0 ? .15 : eo(clamp(t / Math.max(8, f.stun), 0, 1)); p = mix(f.hitHi ? P(k, { bx: -16, by: 52, ta: -.55, hx: -14, ha: -.4, F: [16, 58], B: [-30, 66], f: [28, 0, 0], b: [-34, 0, 0] }) : P(k, { bx: -18, by: 44, ta: .72, hx: 8, ha: .3, F: [48, 46], B: [30, 40], f: [22, 0, 0], b: [-36, 0, 0] }), S, q * .8); break; }
    case 'launch': case 'thrown': case 'cine': { face = 'h'; const w = f.st === 'cine' ? Math.sin(t * .4) * 4 : 0; p = P(k, { by: 58, ta: -.4, hx: -10, ha: -.35, F: [30, 110 + w], B: [-30, 116 - w], f: [40, 30 + w, .4], b: [22, 12 - w, .2] }); p.rot = f.st === 'thrown' ? .4 + (f.spin || 0) * f.face * -1 : f.st === 'cine' ? .3 + .1 * Math.sin(t * .3) : clamp(.75 - f.vy * .055, .1, 1.6); if (f.st === 'cine' && f.y > 90) p.rot = .5 + f.y * .006; break; }
    case 'down': case 'wake': { face = f.hp <= 0 ? 'k' : 'h'; const L = P(k, { by: 60, ta: -.05, hx: -4, F: [34, 120], B: [-20, 116], f: [16, 4, .1], b: [-6, 0, .2] }); L.rot = 1.52; L.dy = -42 + (k === 'qi' ? 12 : 0); L.lie = 1; if (f.st === 'down') { p = L; const h = Math.max(0, 6 - t); p.dy += h * 1.4; } else { const q = clamp(t / 13, 0, 1); p = q < .5 ? mix(L, P(k, { ...CR, rot: .3 }), eo(q * 2)) : mix(P(k, { ...CR, rot: .3 }), S, eio(q * 2 - 1)); p.dy = lerp(L.dy, 0, eo(clamp(q * 2, 0, 1))); } break; }
    case 'win': { face = 'w'; const h = Math.abs(Math.sin(t * .11)); p = WINP[k] ? WINP[k](t, h, br, o => P(k, o)) : { fire: P(k, { by: 58, B: [30, 196 + h * 8], F: [28, 60], ta: -.1, dy: h * 14, f: [16, 0, 0], b: [-14, 0, 0] }), light: P(k, { by: 60, ta: 0, F: [24, 98 + br * 3], B: [14, 96 + br * 3], f: [10, 0, 0], b: [-10, 0, 0], fh: 'palm', bh: 'palm' }), qi: P(k, { by: 52, ta: -.1, F: [46, 58], B: [-40, 58], dy: 0, ha: .1 + br * .04 }), flash: P(k, { by: 54, ta: 0, B: [-8, 54], F: [30, 66], wa: 3.5, f: [14, 0, 0], b: [-14, 0, 0] }), volt: P(k, { by: 60, ta: -.2, F: [54, 170 + h * 10], B: [-46, 170 + h * 10], ha: .35, dy: h * 10 }) }[k]; break; }
    case 'super': face = 'a'; p = superPose(k, f, t, sim); break;
    default: p = pose({}, S);
  }
  if (['idle', 'crouch'].includes(f.st)) { p = pose({ by: p.by + br * 1.6, F: [p.F[0], p.F[1] + br * 2.6], B: [p.B[0], p.B[1] + br * 2] }, p); }
  if (RX[k].float && !p.lie) p.dy = (p.dy || 0) + RX[k].float(f, tt); p.face = face; if (p.a == null) p.a = 1; return tall(k, p);
};
// 姿勢表是照矮個子寫的；這裡換算成修長身材的高度。橫向距離不動，打到的位置才會和判定一致。
const upY = y => y <= 100 ? y * 1.15 : 115 + (y - 100) * .97;
function tall(k, p) {
  const lie = !!p.lie, q = Object.assign({}, p); q.by = p.by * (BODY[k].hip || 1.25); q.hy = p.hy * .7; q.hx = p.hx * .85; q.F = [p.F[0], upY(p.F[1])]; q.B = [p.B[0], upY(p.B[1])]; q.f = [p.f[0], upY(p.f[1]), p.f[2]]; q.b = [p.b[0], upY(p.b[1]), p.b[2]]; if (lie) q.dy = p.dy + (BODY[k].lie || 0); return q;
}
G.STANCE = STANCE; G.poseFor = P; G.mixPose = mix;

// ---------- 繪圖小工具 ----------
let C = null; // 目前的畫布
const LW = 4.6;
function fillLine(path, col, lw) { C.lineWidth = (lw || LW) * 2; C.strokeStyle = LINE; C.lineJoin = 'round'; C.stroke(path); C.fillStyle = col; C.fill(path); }
function shape(fn) { const p = new Path2D(); fn(p); return p; }
function shadeIn(path, col, fn) { C.save(); C.clip(path); C.fillStyle = col; const p = new Path2D(); fn(p); C.fill(p); C.restore(); }
const ell = (x, y, rx, ry, a) => shape(p => p.ellipse(x, y, rx, ry, a || 0, 0, PI * 2));
function ik(a, b, l1, l2, bend) { let dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || .01; const s = Math.max(1, d / (l1 + l2) * 1.001); l1 *= s; l2 *= s; const k = (l1 * l1 - l2 * l2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, l1 * l1 - k * k)) * bend; return [a[0] + dx / d * k - dy / d * h, a[1] + dy / d * k + dx / d * h]; }
function tube(pts, ws, col, sh) { // 有粗細的肢體
  const p = new Path2D(); const n = pts.length, up = [], dn = [];
  for (let i = 0; i < n; i++) { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)]; let dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1; up.push([pts[i][0] - dy / d * ws[i], pts[i][1] + dx / d * ws[i]]); dn.push([pts[i][0] + dy / d * ws[i], pts[i][1] - dx / d * ws[i]]); }
  p.moveTo(...up[0]); for (let i = 1; i < n; i++) { const a = up[i - 1], b = up[i]; if (i < n - 1) p.quadraticCurveTo(a[0], a[1], (a[0] + b[0]) / 2, (a[1] + b[1]) / 2), p.lineTo((b[0] * 3 + a[0]) / 4, (b[1] * 3 + a[1]) / 4), p.quadraticCurveTo(b[0], b[1], (b[0] * 3 + up[i + 1][0]) / 4, (b[1] * 3 + up[i + 1][1]) / 4); else p.lineTo(b[0], b[1]); }
  const e = pts[n - 1], q = pts[n - 2], ea = Math.atan2(e[1] - q[1], e[0] - q[0]); p.arc(e[0], e[1], ws[n - 1], ea + PI / 2, ea - PI / 2, true);
  for (let i = n - 2; i > 0; i--) { const b = dn[i]; p.lineTo((b[0] * 3 + dn[i + 1][0]) / 4, (b[1] * 3 + dn[i + 1][1]) / 4); p.quadraticCurveTo(b[0], b[1], (b[0] * 3 + dn[i - 1][0]) / 4, (b[1] * 3 + dn[i - 1][1]) / 4); }
  p.lineTo(...dn[0]); const s = pts[0], r = pts[1], sa = Math.atan2(s[1] - r[1], s[0] - r[0]); p.arc(s[0], s[1], ws[0], sa + PI / 2, sa - PI / 2, true); p.closePath();
  fillLine(p, col); if (sh) { C.save(); C.clip(p); C.translate(-3, -7); C.lineWidth = 0; C.fillStyle = sh; const inv = new Path2D(); inv.rect(-400, -400, 800, 800); C.globalAlpha = 1; C.beginPath(); C.restore(); C.save(); C.clip(p); C.strokeStyle = sh; C.lineCap = 'round'; for (let i = 0; i < n - 1; i++) { C.lineWidth = ws[i] * 1.1; C.beginPath(); C.moveTo(pts[i][0] + 2, pts[i][1] - ws[i] * .85); C.lineTo(pts[i + 1][0] + 2, pts[i + 1][1] - ws[i + 1] * .85); C.stroke(); } C.restore(); }
  return p;
}
function star(x, y, r, n, inner, a) { return shape(p => { for (let i = 0; i < n * 2; i++) { const q = a + i * PI / n, R = i % 2 ? r * inner : r; p[i ? 'lineTo' : 'moveTo'](x + Math.cos(q) * R, y + Math.sin(q) * R); } p.closePath(); }); }

// ---------- 飄動的東西（圍巾、尾巴、耳朵） ----------
class Chain {
  constructor(n, len, o) { this.n = n; this.len = len; this.o = Object.assign({ g: -.5, drag: .86, stiff: .12 }, o); this.p = null; }
  step(x, y, dirx, diry, wind) {
    const { n, len, o } = this; if (!this.p || Math.hypot(this.p[0].x - x, this.p[0].y - y) > 260) { this.p = []; for (let i = 0; i <= n; i++) this.p.push({ x: x + dirx * len * i, y: y + diry * len * i, ox: x + dirx * len * i, oy: y + diry * len * i }); }
    const p = this.p; p[0].x = x; p[0].y = y;
    for (let i = 1; i <= n; i++) { const q = p[i], vx = (q.x - q.ox) * o.drag, vy = (q.y - q.oy) * o.drag; q.ox = q.x; q.oy = q.y; const c = o.curl ? o.curl * i / n : 0, ca = Math.cos(c), sa = Math.sin(c); const tx = p[i - 1].x + (dirx * ca - diry * sa * (o.side || 1)) * len, ty = p[i - 1].y + (diry * ca + dirx * sa * (o.side || 1)) * len; q.x += vx + (wind || 0) * (i / n) + (tx - q.x) * o.stiff; q.y += vy + o.g + (ty - q.y) * o.stiff; }
    for (let k = 0; k < 3; k++) for (let i = 1; i <= n; i++) { const a = p[i - 1], b = p[i], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1, e = (d - len) / d; if (i === 1) { b.x -= dx * e; b.y -= dy * e; } else { a.x += dx * e * .4; a.y += dy * e * .4; b.x -= dx * e * .6; b.y -= dy * e * .6; } }
    if (o.floor !== false) for (const q of p) if (q.y < 4) q.y = 4;
  }
  local(f) { return this.p.map(q => [(q.x - f.x) * f.face, q.y - f.y]); }
}

// ---------- 配色、身材、外形 ----------
// 每位角色的外形寫在 looks.js、looks2.js：PAL 配色、BODY 身材、HEAD 頭、TORSO 身體、RX 四肢與披掛。
const PAL = {}, ALT = {}, HEAD = {}, TORSO = {}, BODY = {};
const palOf = (k, alt) => alt ? Object.assign({}, PAL[k], ALT[k]) : PAL[k];
G.PAL = PAL;

// 平滑的輪廓：點寫成 [x, y]，要尖角就寫 [x, y, 1]
function sm(pts, open) {
  const n = pts.length, q = new Path2D(), at = i => open ? pts[clamp(i, 0, n - 1)] : pts[(i + n) % n], T = i => { const p = at(i); if (p[2]) return [0, 0]; const a = at(i - 1), b = at(i + 1); return [(b[0] - a[0]) / 6, (b[1] - a[1]) / 6]; };
  q.moveTo(pts[0][0], pts[0][1]); for (let i = 0; i < (open ? n - 1 : n); i++) { const a = at(i), b = at(i + 1), s = T(i), e = T(i + 1); q.bezierCurveTo(a[0] + s[0], a[1] + s[1], b[0] - e[0], b[1] - e[1], b[0], b[1]); } if (!open) q.closePath(); return q;
}
const fill = (p, col, a) => { if (a != null) C.globalAlpha *= a; C.fillStyle = col; C.fill(p); if (a != null) C.globalAlpha /= a; };
const ln = (pts, w, col, sharp) => { C.strokeStyle = col || LINE; C.lineWidth = w; C.lineCap = 'round'; C.lineJoin = 'round'; if (sharp) { C.beginPath(); pts.forEach((q, i) => C[i ? 'lineTo' : 'moveTo'](q[0], q[1])); C.stroke(); } else C.stroke(sm(pts, true)); };
const part = (pts, col, lw) => { const p = sm(pts); fillLine(p, col, lw); return p; };
const tone = (p, col, pts) => { C.save(); C.clip(p); C.fillStyle = col; C.fill(sm(pts)); C.restore(); };
const pt = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t)];
// 手臂、小腿上的一截護具
const band = (a, b, t0, t1, w0, w1, col, sh) => { const p = pt(a, b, t0), q = pt(a, b, t1), dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, X = -dy / l, Y = dx / l; if (t1 - t0 > .25) return tube([p, q], [w0, w1], col, sh); const m = pt(p, q, .5), e = .12; const r = sm([[p[0] + X * w0, p[1] + Y * w0, 1], [q[0] + X * w1, q[1] + Y * w1, 1], [q[0] + dx / l * w1 * e, q[1] + dy / l * w1 * e], [q[0] - X * w1, q[1] - Y * w1, 1], [p[0] - X * w0, p[1] - Y * w0, 1], [p[0] + dx / l * w0 * e, p[1] + dy / l * w0 * e]]); fillLine(r, col, 3); return r; };
// 兩條飄動鏈之間的一塊布
function cloth(A, B, col, sh, lw) { const p = sm([...A.map((q, i) => i === 0 || i === A.length - 1 ? [q[0], q[1], 1] : q), ...B.slice().reverse().map((q, i) => i === 0 || i === B.length - 1 ? [q[0], q[1], 1] : q)]); fillLine(p, col, lw || 3.6); if (sh) { C.save(); C.clip(p); C.strokeStyle = sh; C.lineCap = 'round'; const n = Math.min(A.length, B.length); for (const [t, w] of [[.12, 9], [.52, 5]]) { C.lineWidth = w; C.beginPath(); for (let i = 0; i < n; i++) { const q = pt(A[i], B[i], t); C[i ? 'lineTo' : 'moveTo'](q[0], q[1]); } C.stroke(); } C.restore(); } return p; }

// 銳利的眼睛。o：{ slit, glow, brow 眉毛色, only 1 只畫近眼 / 2 只畫遠眼 }
function eyes(c, face, x1, x2, y, s, o) {
  o = o || {}; const one = (x, w, h, near) => {
    const d = near ? 1 : .8; C.lineCap = 'round'; C.lineJoin = 'round';
    if (face === 'k') { ln([[x - 6, y - 5], [x + 6, y + 5]], 4.4); ln([[x - 6, y + 5], [x + 6, y - 5]], 4.4); return; }
    if (face === 'h') { const k = near ? 1 : -1; ln([[x - 8 * k, y + 7], [x + 6 * k, y], [x - 8 * k, y - 7]], 4.6, LINE, 1); return; }
    if (face === 'w') { ln([[x - w, y - 1], [x, y + 4], [x + w, y + 1]], 4.8); ln([[x - w, y + 9], [x + w * .8, y + 9]], 3.4, o.brow || LINE); return; }
    const open = face === 'a' ? 1.08 : face === 'b' ? .72 : .92, H = h * open, e = sm([[x - w, y + H * .62, 1], [x - w * .1, y + H * .72], [x + w * 1.02, y - H * .02, 1], [x + w * .35, y - H * .62], [x - w * .55, y - H * .5]]);
    if (o.glow) { C.save(); C.shadowColor = o.glow; C.shadowBlur = 10; fill(e, o.glow); C.restore(); }
    fill(e, o.white || '#fff7ea'); C.save(); C.clip(e); fill(ell(x + w * .16, y + H * .05, w * .56, H * .74), c.eye); fill(ell(x + w * .16, y + H * .46, w * .7, H * .32), '#0005'); fill(ell(x + w * .2, y, o.slit ? w * .13 : w * .27, H * .5), '#140a1c'); fill(ell(x - w * .04, y + H * .22, w * .16, H * .15), '#fff'); C.restore();
    ln([[x - w * 1.12, y + H * .66], [x - w * .1, y + H * .82], [x + w * 1.16, y - H * .02]], 5.2 * d); if (near) ln([[x - w * .5, y - H * .52], [x + w * .4, y - H * .58]], 2);
    ln([[x - w * 1.2, y + h * 1.22], [x + w * 1.1, y + h * .55]], (o.bw || 4.6) * d, o.brow || LINE);
  }; if (o.only !== 2) one(x1, 11 * s, 10.5 * s, true); if (o.only !== 1) one(x2, 7.6 * s, 10 * s, false);
}
// 嘴：x, y 是嘴角附近；f 有獠牙
function mouth(face, x, y, s, o) {
  o = o || {}; const X = v => x + v * s, Y = v => y + v * s;
  if (face === 'a' || face === 'w') { const p = sm([[X(-13), Y(2), 1], [X(0), Y(0)], [X(15), Y(5), 1], [X(9), Y(-12)], [X(-2), Y(-15)], [X(-11), Y(-8)]]); fill(p, '#4d0a1c'); C.save(); C.clip(p); fill(ell(X(1), Y(-14), 8 * s, 6 * s), '#ff6f7e'); C.fillStyle = '#fff'; C.beginPath(); C.moveTo(X(-11), Y(4)); C.lineTo(X(-6), Y(-7)); C.lineTo(X(-2), Y(4)); C.moveTo(X(6), Y(6)); C.lineTo(X(10), Y(-4)); C.lineTo(X(14), Y(6)); C.fill(); C.restore(); C.strokeStyle = LINE; C.lineWidth = 3; C.stroke(p); }
  else if (face === 'b' || face === 'h' || face === 'k') { const p = sm([[X(-12), Y(1), 1], [X(12), Y(4), 1], [X(11), Y(-5), 1], [X(-10), Y(-8), 1]]); fill(p, '#fff8ec'); C.strokeStyle = LINE; C.lineWidth = 2.8; C.stroke(p); ln([[X(-11), Y(-3)], [X(11), Y(0)]], 1.8); for (const v of [-5, 1, 7]) ln([[X(v), Y(2)], [X(v), Y(-6)]], 1.6); }
  else { ln([[X(-13), Y(-2)], [X(-2), Y(-3)], [X(10), Y(1)], [X(14), Y(5)]], 3.4); if (o.f !== 0) { const p = sm([[X(-7), Y(-3), 1], [X(-4), Y(-10), 1], [X(-1), Y(-3), 1]]); fill(p, '#fff'); C.lineWidth = 1.8; C.stroke(p); } }
}
// 頭像用：近看時把脖子以上的配件一起畫出來
G.drawHead = function (ctx, key, face, alt, big) { C = ctx; const c = palOf(key, alt); if (big && RX[key] && RX[key].bust) RX[key].bust(c); HEAD[key](c, face, {}); if (big && RX[key] && RX[key].bust2) RX[key].bust2(c); };

// ---------- 整隻 ----------
function joints(key, p) {
  const b = BODY[key], ca = Math.cos(p.ta), sa = Math.sin(p.ta); const hip = [p.bx, p.by], neck = [p.bx + sa * b.th, p.by + ca * b.th], sh = [p.bx + sa * (b.th - 8), p.by + ca * (b.th - 8)];
  const head = [neck[0] + p.hx + sa * 16, neck[1] + (b.nk || 22) + p.hy]; const sN = [sh[0] - ca * b.tw * .62, sh[1] + sa * b.tw * .62 - 2], sF = [sh[0] + ca * b.tw * .62, sh[1] - sa * b.tw * .62]; const lN = [hip[0] - b.tw * .34, hip[1] - 2], lF = [hip[0] + b.tw * .36, hip[1]];
  return { b, hip, neck, sh, head, sN, sF, lN, lF, eN: ik(sN, p.B, b.al, b.al, -1), eF: ik(sF, p.F, b.al, b.al, -1), kN: ik(lN, [p.b[0], p.b[1] + 12], b.leg, b.leg, 1), kF: ik(lF, [p.f[0], p.f[1] + 12], b.leg, b.leg, 1) };
}
G.joints = joints;
// 把局部座標換成世界座標（含整體旋轉）
G.toWorld = function (f, p, q) { let x = q[0] * p.sx, y = q[1] * p.sy; if (p.rot) { const c = Math.cos(p.rot), s = Math.sin(p.rot), cy = 78; y -= cy; const X = x * c - y * s, Y = x * s + y * c; x = X; y = Y + cy; } return [f.x + f.face * (x + (p.dx || 0)), f.y + y + (p.dy || 0)]; };
// 手。claw 給爪尖的顏色
function hand(c, q, r, kind, near, ang, claw) {
  C.save(); C.translate(q[0], q[1]); C.rotate(ang); const col = near ? c.glove : c.gsh, sh = c.gsh;
  if (kind === 'palm') { const F = [[.95, .8], [.4, 1.18], [-.12, 1.22], [-.62, 1.02]]; for (const [a, l] of F) { const e = [Math.cos(a) * r * 1.35 * l, Math.sin(a) * r * 1.35 * l]; tube([[Math.cos(a) * r * .3, Math.sin(a) * r * .5], e], [r * .3, r * .24], col); if (claw) fillLine(sm([[e[0] - Math.sin(a) * r * .16, e[1] + Math.cos(a) * r * .16, 1], [e[0] + Math.cos(a) * r * .62, e[1] + Math.sin(a) * r * .62, 1], [e[0] + Math.sin(a) * r * .16, e[1] - Math.cos(a) * r * .16, 1]]), claw, 1.8); } const p = ell(0, 0, r * .86, r * .9); fillLine(p, col, 3.4); fill(ell(r * .1, 0, r * .62, r * .7), col); tone(p, sh, [[-r, -r * .3], [r, -r * .5], [r, -r * 1.3], [-r, -r * 1.3]]); }
  else { const p = sm([[-r * .8, r * .72], [r * .5, r * .98], [r * 1.12, r * .5], [r * 1.1, -r * .55], [r * .4, -r * .98], [-r * .8, -r * .7]]); fillLine(p, col, 4); tone(p, sh, [[-r * 1.2, -r * .25], [r * 1.3, -r * .35], [r * 1.3, -r * 1.3], [-r * 1.2, -r * 1.3]]); for (const y of [.44, .02, -.4]) ln([[r * 1.06, r * y], [r * .5, r * y]], 2); ln([[r * .5, r * .9], [r * .42, -r * .7]], 2); if (claw) for (const y of [.66, .22, -.2]) fill(sm([[r * 1.0, r * y, 1], [r * 1.42, r * (y - .12), 1], [r * 1.02, r * (y - .24), 1]]), claw); }
  C.restore();
}
// 腳：t 是樣式 paw 肉掌、boot 靴、hoof 蹄、talon 鳥爪
function foot(c, q, r, near, t) {
  C.save(); C.translate(q[0], q[1] + 10); C.rotate(q[2] || 0); const col = near ? c.foot : c.fsh, sh = c.fsh;
  if (t === 'talon') { for (const [x, y] of [[-r * .8, -8], [r * .7, -9], [r * 1.25, -8]]) { tube([[0, 2], [x * .7, -4], [x, y]], [4.6, 4, 2.4], col); fill(sm([[x - 2, y + 3, 1], [x + (x < 0 ? -7 : 8), y - 1, 1], [x - 2, y - 2, 1]]), LINE); } }
  else if (t === 'hoof') { const p = sm([[-r * .5, 8, 1], [r * .42, 8, 1], [r * .95, -9, 1], [-r * .62, -9, 1]]); fillLine(p, col, 4); tone(p, '#fff3', [[r * .1, 8], [r * .4, 8], [r * .7, -6], [r * .3, -6]]); ln([[r * .4, -8], [r * .2, 2]], 2); }
  else { const p = sm([[-r * .72, -9, 1], [-r * .8, 2], [-r * .3, 10], [r * .35, 6], [r * 1.15, 0], [r * 1.3, -9, 1]]); fillLine(p, col, 4); tone(p, sh, [[-r * 1.2, -4], [r * 1.5, -5], [r * 1.5, -14], [-r * 1.2, -14]]); if (t !== 'boot') for (const x of [.55, .9]) { ln([[r * x, -8], [r * x, -1]], 2); fill(sm([[r * (x + .16), -4, 1], [r * (x + .5), -9, 1], [r * (x + .1), -9, 1]]), '#fff6e6'); } else ln([[-r * .7, -5], [r * 1.2, -5]], 2.4); }
  C.restore();
}
// v：這隻角色的飄動鏈與狀態；o：{alt, soot}
G.drawFighter = function (ctx, f, p, v, o) {
  C = ctx; o = o || {}; const key = f.key, c = palOf(key, o.alt), j = joints(key, p), b = j.b, X = RX[key], far = X.far(c); j.t = v && v.tick || 0; if (p.flip) ctx.save(), ctx.scale(-1, 1);
  ctx.save(); ctx.translate(p.dx || 0, p.dy || 0); if (p.rot) { ctx.translate(0, 78); ctx.rotate(p.rot); ctx.translate(0, -78); } ctx.scale(p.sx, p.sy);
  const T = v && v.chains, loc = ch => { // 世界座標的鏈 → 局部
    const cs = Math.cos(-(p.rot || 0)), sn = Math.sin(-(p.rot || 0)); return ch.p.map(q => { let x = (q.x - f.x) * f.face - (p.dx || 0), y = q.y - f.y - (p.dy || 0) - 78; const X = x * cs - y * sn, Y = x * sn + y * cs; return [X / p.sx, (Y + 78) / p.sy]; }); };
  const S = X.sleeve || [b.ar, b.ar * .96, b.ar * .72, b.ar * .86, b.ar * .6], L = X.lw || [b.lr, b.lr * 1.02, b.lr * .7, b.lr * .82, b.lr * .5], hA = (e, h) => Math.atan2(h[1] - e[1], h[0] - e[0]), ft = X.foot || 'paw';
  const limb = (a, e, h, w, col, sh) => tube([a, pt(a, e, .52), e, pt(e, h, .42), h], w, col, sh), up = q => [q[0], q[1] + 14];
  if (X.back && T) X.back(c, j, p, T, loc, b);
  // 遠側手腳
  limb(j.sF, j.eF, p.F, S, far.arm); if (X.arm) X.arm(c, j.sF, j.eF, p.F, false, j); (X.hand || hand)(c, p.F, b.hand, p.fh, false, hA(j.eF, p.F), c.claw);
  limb(j.lF, j.kF, up(p.f), L, far.leg); if (X.leg) X.leg(c, j.lF, j.kF, up(p.f), false, j); foot(c, p.f, b.foot, false, ft);
  limb(j.lN, j.kN, up(p.b), L, X.legC(c), X.legS(c)); if (X.leg) X.leg(c, j.lN, j.kN, up(p.b), true, j); foot(c, p.b, b.foot, true, ft);
  // 身體
  C.save(); C.translate(j.hip[0], j.hip[1]); C.rotate(-p.ta); TORSO[key](c, b.tw, b.th, j); C.restore(); if (X.mid && T) X.mid(c, j, p, T, loc);
  // 手舉過頭時，近側手畫在頭後面，才不會擋住臉
  const armUp = p.B[1] > 176 && !o.armFront, nearArm = () => { if (X.weapon) X.weapon(c, p, j); limb(j.sN, j.eN, p.B, S, X.armC(c), X.armS(c)); if (X.arm) X.arm(c, j.sN, j.eN, p.B, true, j); (X.hand || hand)(c, p.B, b.hand, p.bh, true, hA(j.eN, p.B), c.claw); };
  if (armUp) nearArm();
  if (X.pre && T) X.pre(c, j, p, T, loc);
  C.save(); C.translate(j.head[0], j.head[1]); C.rotate(p.ha - (p.ta * .15)); C.scale(b.hs, b.hs); HEAD[key](c, p.face, v || {}); C.restore();
  if (X.front && T) X.front(c, j, p, T, loc);
  if (!armUp) nearArm();
  ctx.restore(); if (p.flip) ctx.restore();
};
// 飄動鏈每格更新
G.stepChains = function (f, p, v, wind) {
  const key = f.key, j = joints(key, p), W = q => G.toWorld(f, p, q), fd = f.face; if (!v.chains || v.key !== key) { v.key = key; v.tick = 0; v.chains = RX[key].chains(Chain); } v.tick++;
  const T = v.chains, r = p.rot || 0, dir = (a) => { const q = a + r; return [Math.cos(q) * fd, Math.sin(q)]; }; const go = (ch, at, a, side) => { ch.o.side = fd * (side || 1); const w = W(at), d = dir(a); ch.step(w[0], w[1], d[0], d[1], wind); };
  const bk = [j.hip[0] - j.b.tw * .7, j.hip[1] + 2], nk = [j.neck[0] - 12, j.neck[1] - 2]; RX[key].go(T, go, bk, nk, j.head, j, p, f);
  v.ear = clamp(-(f.vx * fd) * .02 - (f.vy || 0) * .01, -.4, .4);
};
// 被電到時的 X 光骨頭
G.drawBones = function (ctx, f, p) {
  const key = f.key, j = joints(key, p); C = ctx; ctx.save(); ctx.translate(p.dx || 0, p.dy || 0); if (p.rot) { ctx.translate(0, 78); ctx.rotate(p.rot); ctx.translate(0, -78); } ctx.scale(p.sx, p.sy); ctx.fillStyle = ctx.strokeStyle = '#eaffff'; ctx.lineCap = 'round';
  const bone = (a, b, w) => { ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(...a); ctx.lineTo(...b); ctx.stroke(); const an = Math.atan2(b[1] - a[1], b[0] - a[0]) + PI / 2; for (const q of [a, b]) for (const s of [-1, 1]) ctx.fill(ell(q[0] + Math.cos(an) * w * .6 * s, q[1] + Math.sin(an) * w * .6 * s, w * .72, w * .72)); };
  const sh = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t)]; for (const [a, b, d] of [[j.sF, j.eF, p.F], [j.sN, j.eN, p.B], [j.lF, j.kF, [p.f[0], p.f[1] + 10]], [j.lN, j.kN, [p.b[0], p.b[1] + 10]]]) { bone(sh(a, b, .1), sh(a, b, .82), 5); bone(sh(b, d, .16), sh(b, d, .82), 4.4); ctx.fill(ell(d[0], d[1], 7, 6)); }
  bone(j.hip, j.neck, 5.5); for (let i = 0; i < 3; i++) { const q = sh(j.hip, j.neck, .42 + i * .22), w = j.b.tw * (.7 + i * .06); ctx.lineWidth = 4.4; ctx.beginPath(); ctx.moveTo(q[0] - w, q[1] - 5); ctx.quadraticCurveTo(q[0], q[1] + 6, q[0] + w, q[1] - 5); ctx.stroke(); }
  ctx.translate(...j.head); ctx.scale(j.b.hs, j.b.hs); ctx.beginPath(); ctx.ellipse(2, 4, 30, 27, 0, 0, 7); ctx.fill(); ctx.beginPath(); ctx.roundRect(2, -30, 28, 16, 5); ctx.fill(); ctx.fillStyle = '#0a1030'; ctx.fill(ell(6, 4, 8, 9)); ctx.fill(ell(24, 4, 6.5, 8.5)); ctx.beginPath(); ctx.moveTo(15, -8); ctx.lineTo(20, -8); ctx.lineTo(17.5, -2); ctx.fill(); ctx.fillRect(9, -28, 2.6, 11); ctx.fillRect(16, -28, 2.6, 11); ctx.fillRect(23, -28, 2.6, 11);
  ctx.restore();
};
G.RK = { get C() { return C; }, LINE, PI, lerp, clamp, eo, eio, mix, P, M, NORM, LOWN, AIRN, SPEC, SUPP, INTRO, WINP, RX, STANCE, BODY, PAL, ALT, HEAD, TORSO, AIR, CR, BALL, Chain, fillLine, shape, shadeIn, ell, tube, star, eyes, mouth, hand, foot, sm, fill, ln, part, tone, pt, band, cloth,
  // 關鍵格：keys([[格, 姿勢, 緩動], ...], t)
  keys(K, t) { let i = 0; while (i < K.length - 1 && t >= K[i + 1][0]) i++; if (i === K.length - 1) return Object.assign({}, K[i][1]); const a = K[i], b = K[i + 1], u = clamp((t - a[0]) / (b[0] - a[0]), 0, 1); return mix(a[1], b[1], (b[2] || eio)(u)); } };
})(typeof globalThis !== 'undefined' ? globalThis : this);

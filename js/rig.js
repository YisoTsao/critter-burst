// 角色：骨架、姿勢、用程式畫的五隻動物。座標 y 往上、面向右。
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
  if (RX[k] && RX[k].float && !p.lie) p.dy = (p.dy || 0) + RX[k].float(f, tt); p.face = face; if (p.a == null) p.a = 1; return p;
};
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

// ---------- 配色 ----------
const PAL = {
  fire: { fur: '#f58a2c', sh: '#c4561c', hi: '#ffb861', belly: '#fff0d8', bsh: '#e7bf9a', cloth: '#3a2a44', csh: '#241a30', acc: '#e4313f', ash: '#9d1a35', eye: '#ffcf3d', glove: '#fff0d8', gsh: '#dcb490', foot: '#fff0d8', fsh: '#d9ae8c' },
  light: { fur: '#fbf7ff', sh: '#bdb4de', hi: '#ffffff', belly: '#ffffff', bsh: '#d8d0ee', cloth: '#fff3cf', csh: '#dcb766', acc: '#f0b429', ash: '#b87414', eye: '#58a6ff', glove: '#fbf7ff', gsh: '#bdb4de', foot: '#fbf7ff', fsh: '#bdb4de' },
  qi: { fur: '#58525f', sh: '#322e3a', hi: '#7a7384', belly: '#f3e6cf', bsh: '#c9b494', cloth: '#2f8f74', csh: '#1b5c50', acc: '#6ff0c0', ash: '#2aa584', eye: '#5ff2bd', glove: '#58525f', gsh: '#322e3a', foot: '#4a4553', fsh: '#2c2934' },
  flash: { fur: '#3d3560', sh: '#211b3b', hi: '#5b508a', belly: '#f6efff', bsh: '#c0b2de', cloth: '#1d1830', csh: '#100c1e', acc: '#ff2d78', ash: '#a81150', eye: '#ff3d86', glove: '#211b3b', gsh: '#130f26', foot: '#211b3b', fsh: '#130f26' },
  volt: { fur: '#fff3da', sh: '#d9b98c', hi: '#ffffff', belly: '#fffaf0', bsh: '#e2cba6', cloth: '#2746b8', csh: '#172a7c', acc: '#ffd92e', ash: '#d08d10', eye: '#39c6ff', glove: '#2f6fe0', gsh: '#1b3f9e', foot: '#ffb52e', fsh: '#c9760e' }
};
const ALT = { // 同角色對打時的第二套顏色
  fire: { fur: '#6c6f86', sh: '#42445a', hi: '#9296ad', acc: '#ffa51f', ash: '#b8610c', cloth: '#5a1f2a', csh: '#36121b' }, light: { fur: '#e9d3b8', sh: '#b08a6c', hi: '#fff0db', cloth: '#d9c8ff', csh: '#8c78c8', glove: '#e9d3b8', gsh: '#b08a6c', foot: '#e9d3b8', fsh: '#b08a6c', acc: '#8b6cf0', ash: '#5a3cb8' },
  qi: { fur: '#a06a40', sh: '#6b4126', hi: '#c78e5c', cloth: '#a5462c', csh: '#6c2a1b', glove: '#a06a40', gsh: '#6b4126', foot: '#8a5832', fsh: '#5b3620' }, flash: { fur: '#d9d6e8', sh: '#9a94ba', hi: '#ffffff', cloth: '#5b1236', csh: '#380a20', glove: '#9a94ba', gsh: '#6e6890', foot: '#9a94ba', fsh: '#6e6890' }, volt: { fur: '#54412f', sh: '#33261a', hi: '#7a6147', cloth: '#b32942', csh: '#73162a', glove: '#d8483a', gsh: '#8c2520', belly: '#8a6f52', bsh: '#5f4b36' }
};
const palOf = (k, alt) => alt ? Object.assign({}, PAL[k], ALT[k]) : PAL[k];
G.PAL = PAL;

// ---------- 頭 ----------
function eyes(c, face, x1, x2, y, s, o) {
  o = o || {}; const X = (x, w, h, near) => {
    if (face === 'k') { C.strokeStyle = LINE; C.lineWidth = 4; C.lineCap = 'round'; C.beginPath(); C.moveTo(x - 6, y - 6); C.lineTo(x + 6, y + 6); C.moveTo(x - 6, y + 6); C.lineTo(x + 6, y - 6); C.stroke(); return; }
    if (face === 'h') { C.strokeStyle = LINE; C.lineWidth = 4.2; C.lineCap = 'round'; C.lineJoin = 'round'; const d = near ? 1 : -1; C.beginPath(); C.moveTo(x - 7 * d, y + 7); C.lineTo(x + 5 * d, y); C.lineTo(x - 7 * d, y - 7); C.stroke(); return; }
    if (face === 'w') { C.strokeStyle = LINE; C.lineWidth = 4.4; C.lineCap = 'round'; C.beginPath(); C.arc(x, y - 4, w * .95, PI * .1, PI * .9); C.stroke(); return; }
    const e = ell(x, y, w, h); C.fillStyle = '#fffdf6'; C.fill(e); C.save(); C.clip(e);
    C.fillStyle = c.eye; C.fill(ell(x + 2, y, w * .82, h * .92)); C.fillStyle = '#0006'; C.fill(ell(x + 2, y + h * .5, w * .9, h * .55)); C.fillStyle = '#140a1c'; C.fill(ell(x + 2.6, y - .5, o.slit ? w * .28 : w * .46, h * .62));
    C.fillStyle = '#fff'; C.fill(ell(x - w * .1, y + h * .38, w * .3, h * .24)); C.fill(ell(x + w * .5, y - h * .4, w * .16, h * .13));
    if (face !== 'n' || o.fierce) { C.fillStyle = o.lid || c.fur; C.beginPath(); C.moveTo(x - 20, y + h * 1.7); C.lineTo(x - 20, y + h * (near ? 1.05 : 1.1)); C.lineTo(x + 20, y + h * (near ? .28 : .5)); C.lineTo(x + 20, y + 30); C.fill(); }
    C.restore(); C.strokeStyle = LINE; C.lineWidth = 2.6; C.stroke(e); C.lineWidth = 4.8; C.lineCap = 'round'; C.beginPath(); C.moveTo(x - w * 1.12, y + h * (near ? .98 : .9)); C.lineTo(x + w * 1.1, y + h * (near ? .42 : .52)); C.stroke();
  }; X(x1, 9.5 * s, 11.5 * s, true); X(x2, 7 * s, 11 * s, false);
}
function mouth(face, x, y, s) { C.strokeStyle = LINE; C.lineWidth = 3; C.lineCap = 'round'; C.lineJoin = 'round'; if (face === 'a' || face === 'w') { const p = shape(p => { p.moveTo(x - 9 * s, y); p.quadraticCurveTo(x, y + 3, x + 10 * s, y + 1); p.quadraticCurveTo(x + 6 * s, y - 15 * s, x - 1, y - 14 * s); p.quadraticCurveTo(x - 8 * s, y - 11 * s, x - 9 * s, y); }); C.fillStyle = '#6b1023'; C.fill(p); C.save(); C.clip(p); C.fillStyle = '#ff6f7e'; C.fill(ell(x, y - 13 * s, 7 * s, 6 * s)); C.fillStyle = '#fff'; C.beginPath(); C.moveTo(x - 7 * s, y + 2); C.lineTo(x - 3 * s, y - 6 * s); C.lineTo(x, y + 2); C.moveTo(x + 4 * s, y + 3); C.lineTo(x + 7 * s, y - 5 * s); C.lineTo(x + 10 * s, y + 3); C.fill(); C.restore(); C.stroke(p); } else if (face === 'b' || face === 'h') { const p = shape(p => { p.roundRect(x - 8 * s, y - 7 * s, 17 * s, 7 * s, 3); }); C.fillStyle = '#fff'; C.fill(p); C.lineWidth = 2.6; C.stroke(p); C.beginPath(); C.moveTo(x - 2 * s, y - 7 * s); C.lineTo(x - 2 * s, y); C.moveTo(x + 4 * s, y - 7 * s); C.lineTo(x + 4 * s, y); C.stroke(); } else { C.beginPath(); C.moveTo(x - 6 * s, y - 2); C.quadraticCurveTo(x - 2 * s, y - 6 * s, x + 1, y); C.quadraticCurveTo(x + 5 * s, y - 6 * s, x + 9 * s, y - 1); C.stroke(); } }
const HEAD = {
  fire(c, face, v) {
    const ear = (x, y, a, near) => { C.save(); C.translate(x, y); C.rotate(a + (v.ear || 0)); const p = shape(p => { p.moveTo(-17, -8); p.quadraticCurveTo(-10, 18, 2, 32); p.quadraticCurveTo(14, 16, 17, -6); p.closePath(); }); fillLine(p, near ? c.fur : c.sh); const q = shape(p => { p.moveTo(-8, -4); p.quadraticCurveTo(-4, 12, 2, 20); p.quadraticCurveTo(9, 10, 10, -4); p.closePath(); }); C.fillStyle = '#ff9b90'; C.fill(q); C.restore(); };
    ear(24, 30, -.36, false); ear(-20, 32, .3, true);
    const h = shape(p => { p.moveTo(-42, -4); p.bezierCurveTo(-44, 30, -20, 43, 4, 42); p.bezierCurveTo(32, 41, 48, 24, 46, -2); p.bezierCurveTo(46, -26, 30, -38, 6, -39); p.bezierCurveTo(-24, -39, -40, -28, -42, -4); }); fillLine(h, c.fur);
    shadeIn(h, c.sh, p => { p.moveTo(-60, -60); p.lineTo(-60, 10); p.bezierCurveTo(-36, -20, -10, -30, 60, -26); p.lineTo(60, -60); }); shadeIn(h, c.hi, p => p.ellipse(4, 38, 30, 11, .05, 0, 7));
    shadeIn(h, c.belly, p => { p.ellipse(27, -21, 24, 17, .1, 0, 7); }); C.strokeStyle = c.sh; C.lineWidth = 5.5; C.lineCap = 'round'; for (const [a, b, d, e] of [[4, 41, 5, 26], [16, 40, 16, 28], [-8, 40, -6, 28], [-41, 6, -28, 4], [-40, -8, -28, -9]]) { C.beginPath(); C.moveTo(a, b); C.lineTo(d, e); C.stroke(); }
    eyes(c, face, 10, 35, 3, 1, { slit: 1, fierce: 1 }); C.fillStyle = '#ff7c84'; C.strokeStyle = LINE; C.lineWidth = 2.2; const n = shape(p => { p.moveTo(23, -9); p.lineTo(33, -9); p.lineTo(28.5, -15); p.closePath(); }); C.fill(n); C.stroke(n); mouth(face, 27, -17, .95);
    C.strokeStyle = LINE; C.lineWidth = 2; C.beginPath(); C.moveTo(0, -14); C.lineTo(-20, -11); C.moveTo(0, -20); C.lineTo(-19, -22); C.stroke(); // 鬍鬚
  },
  light(c, face, v) {
    // 長耳朵由 chain 給形狀，畫在 drawFighter
    const h = shape(p => { p.moveTo(-40, -6); p.bezierCurveTo(-42, 28, -20, 41, 4, 40); p.bezierCurveTo(30, 39, 44, 22, 44, -4); p.bezierCurveTo(44, -28, 28, -37, 6, -38); p.bezierCurveTo(-24, -38, -38, -28, -40, -6); }); fillLine(h, c.fur);
    shadeIn(h, c.sh, p => { p.moveTo(-60, -60); p.lineTo(-60, 6); p.bezierCurveTo(-36, -22, -10, -31, 60, -27); p.lineTo(60, -60); }); C.fillStyle = '#ffb3c4aa'; C.fill(ell(-2, -14, 9, 5.5)); C.fill(ell(40, -14, 5, 5));
    // 瀏海與額飾
    const b = shape(p => { p.moveTo(-34, 14); p.quadraticCurveTo(-26, 44, 6, 43); p.quadraticCurveTo(38, 42, 43, 12); p.quadraticCurveTo(32, 26, 20, 27); p.lineTo(16, 18); p.quadraticCurveTo(6, 30, -8, 28); p.lineTo(-14, 18); p.quadraticCurveTo(-22, 26, -34, 14); }); fillLine(b, '#fffdf5', 3); shadeIn(b, c.sh, p => { p.moveTo(-60, 0); p.lineTo(-30, 24); p.quadraticCurveTo(0, 20, 45, 16); p.lineTo(45, -10); });
    const d = ell(17, 33, 10, 10); fillLine(d, c.acc, 2.6); C.fillStyle = '#fff6c4'; C.fill(ell(17, 33, 5.6, 5.6)); C.fillStyle = '#fff'; C.fill(ell(14, 36, 2.2, 2.2));
    eyes(c, face, 10, 34, -1, 1.04); C.fillStyle = '#ff8fa4'; C.strokeStyle = LINE; C.lineWidth = 2; const n = ell(27, -13, 3.6, 2.6); C.fill(n); C.stroke(n); mouth(face, 26, -18, .74);
  },
  qi(c, face, v) {
    for (const [x, y, n] of [[30, 34, 0], [-24, 34, 1]]) { const e = ell(x, y, 15, 14); fillLine(e, n ? c.fur : c.sh); C.fillStyle = '#8a7a80'; C.fill(ell(x + 2, y - 1, 8, 7)); }
    const h = shape(p => { p.moveTo(-46, -8); p.bezierCurveTo(-48, 28, -24, 44, 4, 43); p.bezierCurveTo(34, 42, 50, 24, 49, -6); p.bezierCurveTo(50, -30, 32, -41, 6, -41); p.bezierCurveTo(-26, -41, -45, -30, -46, -8); }); fillLine(h, c.fur);
    shadeIn(h, c.sh, p => { p.moveTo(-60, -60); p.lineTo(-60, 6); p.bezierCurveTo(-36, -24, -10, -33, 60, -29); p.lineTo(60, -60); }); shadeIn(h, c.hi, p => p.ellipse(4, 40, 32, 10, .05, 0, 7));
    const m = ell(31, -17, 21, 15, .05); C.fillStyle = c.belly; C.fill(m); shadeIn(m, c.bsh, p => p.ellipse(30, -31, 24, 10, 0, 0, 7)); C.fillStyle = LINE; C.fill(ell(35, -8, 7.5, 5.4)); C.fillStyle = '#fff9'; C.fill(ell(33, -6, 2.4, 1.4));
    eyes(c, face, 10, 35, 7, .86, { fierce: 1 }); mouth(face, 31, -18, .9);
    // 玉色頭帶
    const b = shape(p => { p.moveTo(-45, 10); p.quadraticCurveTo(0, 34, 48, 14); p.lineTo(47, 24); p.quadraticCurveTo(0, 45, -43, 21); p.closePath(); }); fillLine(b, c.cloth, 2.6); shadeIn(b, c.acc, p => { p.moveTo(-45, 17); p.quadraticCurveTo(0, 41, 48, 20); p.lineTo(48, 40); p.lineTo(-45, 40); });
    C.fillStyle = c.belly; C.strokeStyle = c.belly; C.lineWidth = 5; for (const x of [6]) { C.beginPath(); C.moveTo(-6, 21); C.stroke(); }
  },
  flash(c, face, v) {
    const ear = (x, y, a, near) => { C.save(); C.translate(x, y); C.rotate(a + (v.ear || 0)); const p = shape(p => { p.moveTo(-18, -10); p.quadraticCurveTo(-12, 26, 0, 50); p.quadraticCurveTo(15, 22, 18, -8); p.closePath(); }); fillLine(p, near ? c.fur : c.sh); const q = shape(p => { p.moveTo(-9, -4); p.quadraticCurveTo(-5, 18, 1, 34); p.quadraticCurveTo(9, 16, 10, -4); p.closePath(); }); C.fillStyle = c.acc; C.globalAlpha = .85; C.fill(q); C.globalAlpha = 1; C.restore(); };
    ear(24, 27, -.42, false); ear(-20, 29, .26, true);
    const h = shape(p => { p.moveTo(-40, -2); p.bezierCurveTo(-42, 26, -20, 39, 4, 38); p.bezierCurveTo(28, 37, 42, 22, 44, 2); p.quadraticCurveTo(48, -12, 58, -18); p.quadraticCurveTo(46, -30, 20, -34); p.lineTo(-18, -36); p.lineTo(-24, -26); p.lineTo(-36, -28); p.lineTo(-34, -16); p.lineTo(-46, -14); p.closePath(); }); fillLine(h, c.fur);
    shadeIn(h, c.sh, p => { p.moveTo(-60, -60); p.lineTo(-60, 8); p.bezierCurveTo(-36, -16, -10, -24, 70, -22); p.lineTo(70, -60); }); shadeIn(h, c.belly, p => { p.moveTo(8, -40); p.quadraticCurveTo(6, -14, 26, -8); p.quadraticCurveTo(44, -4, 64, -14); p.lineTo(60, -44); });
    C.fillStyle = LINE; C.fill(ell(56, -17, 5, 4)); eyes(c, face, 12, 37, 5, .98, { slit: 1, fierce: 1 }); C.strokeStyle = c.acc; C.lineWidth = 3.6; C.lineCap = 'round'; C.beginPath(); C.moveTo(-2, -8); C.lineTo(-14, -14); C.moveTo(0, -2); C.lineTo(-14, -4); C.stroke(); mouth(face, 34, -21, .8);
    // 頭側的白面具
    C.save(); C.translate(-26, 20); C.rotate(.5); const m = shape(p => { p.moveTo(-15, -14); p.quadraticCurveTo(-18, 8, -14, 24); p.lineTo(-5, 12); p.lineTo(6, 12); p.lineTo(15, 24); p.quadraticCurveTo(18, 6, 14, -12); p.quadraticCurveTo(0, -26, -15, -14); }); fillLine(m, '#fff', 3); C.strokeStyle = c.acc; C.lineWidth = 3; C.beginPath(); C.moveTo(-8, -1); C.lineTo(-3, -3); C.moveTo(8, -1); C.lineTo(3, -3); C.moveTo(0, 8); C.lineTo(0, 3); C.stroke(); C.restore();
  },
  volt(c, face, v) {
    // 閃電形狀的雞冠
    const cr = shape(p => { p.moveTo(-26, 26); p.lineTo(-38, 44); p.lineTo(-24, 42); p.lineTo(-30, 64); p.lineTo(-10, 50); p.lineTo(-8, 76); p.lineTo(8, 52); p.lineTo(20, 70); p.lineTo(22, 48); p.lineTo(36, 54); p.lineTo(30, 26); p.closePath(); }); fillLine(cr, '#ff3b4e'); shadeIn(cr, '#b8183a', p => { p.moveTo(-60, 10); p.lineTo(-50, 50); p.quadraticCurveTo(-10, 36, 40, 40); p.lineTo(40, 10); });
    const h = shape(p => { p.moveTo(-40, -4); p.bezierCurveTo(-42, 26, -20, 40, 4, 39); p.bezierCurveTo(30, 38, 43, 22, 43, -2); p.bezierCurveTo(43, -26, 28, -36, 8, -38); p.lineTo(-10, -44); p.lineTo(-16, -36); p.lineTo(-28, -40); p.lineTo(-30, -28); p.lineTo(-42, -26); p.closePath(); }); fillLine(h, c.fur);
    shadeIn(h, c.sh, p => { p.moveTo(-60, -60); p.lineTo(-60, 4); p.bezierCurveTo(-36, -20, -10, -29, 60, -27); p.lineTo(60, -60); }); C.fillStyle = '#ff5a5acc'; C.fill(ell(2, -13, 9, 6));
    const wt = shape(p => { p.moveTo(26, -16); p.quadraticCurveTo(20, -40, 30, -44); p.quadraticCurveTo(42, -38, 36, -16); p.closePath(); }); fillLine(wt, '#ff3b4e', 3);
    eyes(c, face, 9, 33, 5, .96, { fierce: 1 }); const op = face === 'a' || face === 'w' || face === 'h' || face === 'k'; if (op) { const b2 = shape(p => { p.moveTo(24, -14); p.lineTo(52, -26); p.quadraticCurveTo(38, -32, 24, -24); p.closePath(); }); fillLine(b2, '#d98312', 3); }
    const b = shape(p => { p.moveTo(20, -4); p.quadraticCurveTo(40, 4, 66, op ? -4 : -12); p.quadraticCurveTo(46, -20, 22, -18); p.closePath(); }); fillLine(b, '#ffbe2e', 3.4); shadeIn(b, '#e08d10', p => { p.moveTo(18, -12); p.quadraticCurveTo(40, -9, 70, -10); p.lineTo(60, -30); p.lineTo(10, -30); }); C.fillStyle = LINE; C.fill(ell(34, -5, 2, 1.6));
    C.strokeStyle = c.acc; C.lineWidth = 4; C.lineJoin = 'miter'; C.beginPath(); C.moveTo(-26, 6); C.lineTo(-18, 0); C.lineTo(-25, -4); C.lineTo(-16, -12); C.stroke();
  }
};
// 頭像用：近看時把脖子以上的配件一起畫出來
G.drawHead = function (ctx, key, face, alt, big) { C = ctx; if (big && RX[key] && RX[key].bust) RX[key].bust(palOf(key, alt)); HEAD[key](palOf(key, alt), face, {}); };

// ---------- 整隻 ----------
const BODY = { fire: { ar: 13, al: 34, leg: 31, lr: 16, tw: 25, th: 40, hs: 1, hand: 14, foot: 19 }, light: { ar: 11, al: 34, leg: 32, lr: 14, tw: 23, th: 40, hs: .98, hand: 12.5, foot: 18 }, qi: { ar: 20, al: 38, leg: 29, lr: 21, tw: 42, th: 50, hs: 1.06, hand: 20, foot: 24 }, flash: { ar: 11, al: 35, leg: 33, lr: 14, tw: 22, th: 40, hs: .96, hand: 12.5, foot: 18 }, volt: { ar: 13, al: 34, leg: 31, lr: 12, tw: 28, th: 42, hs: .98, hand: 14, foot: 20 } };
function joints(key, p) {
  const b = BODY[key], ca = Math.cos(p.ta), sa = Math.sin(p.ta); const hip = [p.bx, p.by], neck = [p.bx + sa * b.th, p.by + ca * b.th], sh = [p.bx + sa * (b.th - 6), p.by + ca * (b.th - 6)];
  const head = [neck[0] + p.hx + sa * 22, neck[1] + 35 * b.hs + p.hy]; const sN = [sh[0] - ca * b.tw * .5, sh[1] + sa * b.tw * .5 - 3], sF = [sh[0] + ca * b.tw * .55, sh[1] - sa * b.tw * .55]; const lN = [hip[0] - b.tw * .34, hip[1] - 2], lF = [hip[0] + b.tw * .38, hip[1]];
  return { b, hip, neck, sh, head, sN, sF, lN, lF, eN: ik(sN, p.B, b.al, b.al, -1), eF: ik(sF, p.F, b.al, b.al, -1), kN: ik(lN, [p.b[0], p.b[1] + 12], b.leg, b.leg, 1), kF: ik(lF, [p.f[0], p.f[1] + 12], b.leg, b.leg, 1) };
}
G.joints = joints;
// 把局部座標換成世界座標（含整體旋轉）
G.toWorld = function (f, p, q) { let x = q[0] * p.sx, y = q[1] * p.sy; if (p.rot) { const c = Math.cos(p.rot), s = Math.sin(p.rot), cy = 78; y -= cy; const X = x * c - y * s, Y = x * s + y * c; x = X; y = Y + cy; } return [f.x + f.face * (x + (p.dx || 0)), f.y + y + (p.dy || 0)]; };
function hand(c, q, r, kind, near, ang, key) {
  C.save(); C.translate(q[0], q[1]); C.rotate(ang); const col = c.glove, sh = c.gsh;
  if (kind === 'palm') { const p = shape(p => { p.ellipse(2, 0, r * .8, r * 1.02, 0, 0, 7); }); for (const a of [.75, .25, -.25, -.75]) { fillLine(ell(Math.cos(a) * r * 1.05 + 2, Math.sin(a) * r * 1.1, r * .4, r * .36), col, 3.6); } fillLine(p, col); C.fillStyle = col; for (const a of [.75, .25, -.25, -.75]) C.fill(ell(Math.cos(a) * r * .8 + 2, Math.sin(a) * r * .85, r * .36, r * .32)); if (key !== 'volt') { C.fillStyle = key === 'qi' ? '#8a7a80' : '#ff9b90'; C.fill(ell(3, 0, r * .4, r * .46)); } }
  else { const p = ell(2, 0, r * 1.08, r); fillLine(p, col); shadeIn(p, sh, p => p.ellipse(-1, -r * .9, r * 1.4, r * .75, 0, 0, 7)); C.strokeStyle = LINE; C.lineWidth = 2.2; C.lineCap = 'round'; for (const y of [r * .38, 0, -r * .36]) { C.beginPath(); C.moveTo(r * .98, y); C.lineTo(r * .5, y); C.stroke(); } }
  C.restore();
}
function foot(c, q, r, near, key) { C.save(); C.translate(q[0], q[1] + 10); C.rotate(q[2] || 0); if (key === 'volt') { const p = shape(p => { p.moveTo(-10, 2); p.quadraticCurveTo(-12, 10, 0, 9); p.lineTo(24, -1); p.quadraticCurveTo(30, -8, 20, -9); p.lineTo(-14, -9); p.closePath(); }); fillLine(p, near ? c.foot : c.fsh); C.strokeStyle = LINE; C.lineWidth = 2.4; C.beginPath(); C.moveTo(14, -8); C.lineTo(17, 0); C.moveTo(4, -8); C.lineTo(6, 2); C.stroke(); } else { const p = shape(p => { p.moveTo(-r * .72, -9); p.quadraticCurveTo(-r * .9, 9, 0, 9); p.quadraticCurveTo(r * 1.05, 9, r * 1.2, -2); p.quadraticCurveTo(r * 1.2, -9, r * .9, -9); p.closePath(); }); fillLine(p, near ? c.foot : c.fsh); shadeIn(p, c.fsh, p => p.rect(-40, -12, 90, 8)); C.strokeStyle = LINE; C.lineWidth = 2.2; C.beginPath(); C.moveTo(r * .85, -7); C.lineTo(r * .8, -1); C.moveTo(r * .5, -7); C.lineTo(r * .48, 0); C.stroke(); } C.restore(); }
const TORSO = {
  fire(c, w, h) { const p = shape(p => { p.moveTo(-w * .85, -10); p.quadraticCurveTo(-w * 1.05, h * .5, -w * .8, h); p.quadraticCurveTo(0, h + 8, w * .8, h - 2); p.quadraticCurveTo(w * 1.1, h * .5, w * .9, -10); p.quadraticCurveTo(0, -18, -w * .85, -10); }); fillLine(p, c.fur); shadeIn(p, c.sh, q => q.rect(-60, -20, 42, 90)); shadeIn(p, c.belly, q => q.ellipse(w * .42, h * .5, w * .55, h * .5, 0, 0, 7)); const g = shape(q => { q.moveTo(-w * .92, 12); q.lineTo(w * .96, 12); q.lineTo(w * 1.02, -12); q.quadraticCurveTo(0, -20, -w * .95, -12); q.closePath(); }); fillLine(g, c.cloth); const b = shape(q => { q.rect(-w * .98, 6, w * 1.98, 9); }); fillLine(b, c.acc, 2.4); },
  light(c, w, h) { const p = shape(p => { p.moveTo(-w * 1.25, -24); p.quadraticCurveTo(-w * .9, h * .4, -w * .75, h); p.quadraticCurveTo(0, h + 8, w * .8, h - 2); p.quadraticCurveTo(w * .95, h * .4, w * 1.3, -24); p.quadraticCurveTo(0, -36, -w * 1.25, -24); }); fillLine(p, c.cloth); shadeIn(p, c.csh, q => { q.moveTo(-60, -40); q.lineTo(-60, 60); q.lineTo(-w * .4, 60); q.quadraticCurveTo(-w * .5, 10, -w * .6, -40); }); C.strokeStyle = c.acc; C.lineWidth = 5; C.beginPath(); C.moveTo(-w * 1.18, -20); C.quadraticCurveTo(0, -31, w * 1.22, -20); C.stroke(); C.beginPath(); C.moveTo(w * .1, h); C.lineTo(w * .75, h * .4); C.stroke(); const b = shape(q => { q.rect(-w * .92, 8, w * 1.86, 11); }); fillLine(b, '#7a8cf0', 2.4); C.fillStyle = c.acc; C.fill(ell(w * .4, 13, 6, 6)); },
  qi(c, w, h) { const p = shape(p => { p.moveTo(-w * .9, -12); p.quadraticCurveTo(-w * 1.14, h * .45, -w * .72, h); p.quadraticCurveTo(0, h + 10, w * .72, h - 2); p.quadraticCurveTo(w * 1.2, h * .4, w * .92, -12); p.quadraticCurveTo(0, -24, -w * .9, -12); }); fillLine(p, c.fur); shadeIn(p, c.sh, q => { q.rect(-80, -30, 52, 100); }); C.save(); C.clip(p); C.strokeStyle = c.belly; C.lineWidth = 11; C.lineJoin = 'round'; C.lineCap = 'round'; C.beginPath(); C.moveTo(-w * .3, h * .82); C.lineTo(w * .3, h * .52); C.lineTo(w * .82, h * .82); C.stroke(); C.restore(); const g = shape(q => { q.moveTo(-w * .98, 12); q.quadraticCurveTo(0, 2, w * 1.02, 12); q.lineTo(w * 1.0, -16); q.quadraticCurveTo(0, -30, -w * .96, -16); q.closePath(); }); fillLine(g, c.cloth); shadeIn(g, c.csh, q => q.rect(-80, -40, 160, 26)); for (let i = 0; i < 7; i++) { const a = PI * (1.08 + i * .14); fillLine(ell(6 + Math.cos(a) * w * .82, h + 2 + Math.sin(a) * h * .46, 7, 7), i % 2 ? '#8ff5cf' : '#43c79b', 2.6); } },
  flash(c, w, h) { const p = shape(p => { p.moveTo(-w * .9, -14); p.quadraticCurveTo(-w * .95, h * .5, -w * .8, h); p.quadraticCurveTo(0, h + 8, w * .8, h - 2); p.quadraticCurveTo(w * .98, h * .5, w * .95, -14); p.quadraticCurveTo(0, -22, -w * .9, -14); }); fillLine(p, c.cloth); shadeIn(p, c.csh, q => q.rect(-60, -30, 44, 100)); shadeIn(p, c.belly, q => { q.moveTo(w * .1, h + 8); q.lineTo(w * .5, h * .42); q.lineTo(w * 1, h + 8); }); const b = shape(q => { q.rect(-w * .98, 2, w * 1.98, 13); }); fillLine(b, c.acc, 2.6); shadeIn(b, c.ash, q => q.rect(-50, 0, 100, 6)); },
  volt(c, w, h) { const p = shape(p => { p.moveTo(-w * .9, -14); p.quadraticCurveTo(-w * 1.15, h * .4, -w * .7, h); p.quadraticCurveTo(0, h + 8, w * .8, h - 2); p.quadraticCurveTo(w * 1.25, h * .5, w * .9, -14); p.quadraticCurveTo(0, -24, -w * .9, -14); }); fillLine(p, c.belly); const v = shape(q => { q.moveTo(-w * 1.1, -16); q.lineTo(-w * .85, h + 4); q.lineTo(-w * .05, h + 4); q.quadraticCurveTo(w * .1, h * .4, -w * .1, -20); q.closePath(); }); C.save(); C.clip(p); fillLine(v, c.cloth, 2.4); C.restore(); shadeIn(p, '#0002', q => q.rect(-60, -30, 40, 100)); const b = shape(q => { q.moveTo(-w * 1, 8); q.quadraticCurveTo(0, 0, w * 1.05, 8); q.lineTo(w * 1, -4); q.quadraticCurveTo(0, -12, -w * .96, -4); q.closePath(); }); fillLine(b, c.acc, 2.6); }
};
// v：這隻角色的飄動鏈與狀態；o：{alt, soot}
G.drawFighter = function (ctx, f, p, v, o) {
  C = ctx; o = o || {}; const key = f.key, c = palOf(key, o.alt), j = joints(key, p), b = j.b, far = { arm: key === 'light' ? c.csh : key === 'flash' ? c.csh : key === 'volt' ? c.gsh : c.sh, leg: key === 'volt' ? c.fsh : key === 'light' ? c.csh : key === 'flash' ? c.csh : key === 'fire' ? c.csh : c.sh };
  const X = RX[key]; if (X && X.far) Object.assign(far, X.far(c)); if (p.flip) ctx.save(), ctx.scale(-1, 1);
  ctx.save(); ctx.translate(p.dx || 0, p.dy || 0); if (p.rot) { ctx.translate(0, 78); ctx.rotate(p.rot); ctx.translate(0, -78); } ctx.scale(p.sx, p.sy);
  const T = v && v.chains, loc = ch => { // 世界座標的鏈 → 局部
    const cs = Math.cos(-(p.rot || 0)), sn = Math.sin(-(p.rot || 0)); return ch.p.map(q => { let x = (q.x - f.x) * f.face - (p.dx || 0), y = q.y - f.y - (p.dy || 0) - 78; const X = x * cs - y * sn, Y = x * sn + y * cs; return [X / p.sx, (Y + 78) / p.sy]; }); };
  const tail = (pts, ws, col, tip, n) => { tube(pts, ws, col); if (tip) { C.save(); const q = pts.slice(-n), w = ws.slice(-n).map(x => x - 1.2); C.lineCap = 'round'; C.strokeStyle = tip; for (let i = 0; i < q.length - 1; i++) { C.lineWidth = w[i] * 2; C.beginPath(); C.moveTo(...q[i]); C.lineTo(...q[i + 1]); C.stroke(); } C.restore(); } };
  // 背後
  if (X && X.back) X.back(c, j, p, T, loc, tail, b);
  if (T) {
    if (key === 'fire') { tail(loc(T.tail), [7, 7, 7, 7, 7.5, 8], c.fur, c.belly, 2); for (const s of [T.s2, T.s1]) { const q = loc(s); tube(q, q.map((_, i) => 5 + i * 1.3), s === T.s1 ? c.acc : c.ash); } }
    if (key === 'light') { const q = loc(T.rib); tube(q, q.map((_, i) => 4 + i * .8), '#7a8cf0'); fillLine(ell(j.hip[0] - b.tw * 1.1, j.hip[1] + 2, 12, 12), '#fff'); }
    if (key === 'flash') { tail(loc(T.tail), [8, 14, 19, 20, 16, 7], c.fur, c.belly, 3); const q = loc(T.rib); tube(q, q.map((_, i) => 4 + i * .9), c.acc); }
    if (key === 'qi') { const q = loc(T.rib); tube(q, q.map((_, i) => 4 + i), c.cloth); }
    if (key === 'volt') { const cx = j.sh[0] - 8, cy = j.sh[1] + 8; C.strokeStyle = LINE; C.lineWidth = 12; C.beginPath(); C.arc(cx, cy, 66, PI * .3, PI * 1.2); C.stroke(); C.strokeStyle = '#c98a24'; C.lineWidth = 5; C.stroke(); for (let i = 0; i < 5; i++) { const a = PI * (.32 + i * .21), x = cx + Math.cos(a) * 66, y = cy + Math.sin(a) * 66; const d = ell(x, y, 17, 17); fillLine(d, '#c23145'); C.fillStyle = '#fff2d0'; C.fill(ell(x, y, 11.5, 11.5)); C.strokeStyle = '#3b62e0'; C.lineWidth = 3; C.lineJoin = 'miter'; C.beginPath(); C.moveTo(x + 3, y + 8); C.lineTo(x - 3, y + 1); C.lineTo(x + 3, y - 1); C.lineTo(x - 3, y - 8); C.stroke(); } for (const s of [T.t3, T.t2, T.t1]) { const q = loc(s); tube(q, [5, 8, 9, 8, 4].slice(0, q.length), s === T.t1 ? '#2f9ed8' : s === T.t2 ? '#2f6fe0' : '#5a48c9'); } }
  }
  // 遠側手腳
  const sleeve = X ? X.sleeve || [b.ar, b.ar - 1, b.ar - 2.5] : key === 'light' ? [b.ar - 1, b.ar + 2, b.ar + 9] : [b.ar, b.ar - 1, b.ar - 2.5], armC = X ? X.armC(c) : key === 'light' ? c.cloth : key === 'flash' ? c.cloth : key === 'volt' ? c.glove : c.fur, armS = X ? X.armS(c) : key === 'light' ? c.csh : key === 'flash' ? c.csh : key === 'volt' ? c.gsh : c.sh, legC = X ? X.legC(c) : key === 'volt' ? c.foot : key === 'qi' ? c.fur : c.cloth;
  const lw = X && X.lw || key === 'volt' && [13, 9, 6] || key === 'light' && [15, 16, 17] || [b.lr, b.lr - 1, b.lr - 4], hd = X && X.hand || hand, ft = X && X.foot || foot;
  const hA = (e, h) => Math.atan2(h[1] - e[1], h[0] - e[0]);
  tube([j.sF, j.eF, key === 'light' ? [lerp(j.eF[0], p.F[0], .8), lerp(j.eF[1], p.F[1], .8)] : p.F], sleeve, far.arm); if (key === 'light') { hand(c, p.F, b.hand, p.fh, false, hA(j.eF, p.F), key); } else hd({ ...c, glove: key === 'fire' ? c.gsh : c.gsh }, p.F, b.hand, p.fh, false, hA(j.eF, p.F), key);
  tube([j.lF, j.kF, [p.f[0], p.f[1] + 14]], lw, far.leg); ft(c, p.f, b.foot, false, key);
  tube([j.lN, j.kN, [p.b[0], p.b[1] + 14]], lw, legC, X ? X.legS(c) : key === 'volt' ? null : key === 'qi' ? c.sh : c.csh); ft(c, p.b, b.foot, true, key);
  // 身體
  C.save(); C.translate(j.hip[0], j.hip[1]); C.rotate(-p.ta); TORSO[key](c, b.tw, b.th); C.restore(); if (X && X.mid) X.mid(c, j, p, T, loc);
  // 手舉過頭時，近側手畫在頭後面，才不會擋住臉
  const armUp = p.B[1] > 150 && !o.armFront, nearArm = () => { weapon(); tube([j.sN, j.eN, key === 'light' ? [lerp(j.eN[0], p.B[0], .8), lerp(j.eN[1], p.B[1], .8)] : p.B], sleeve, armC, armS); hd(c, p.B, b.hand, p.bh, true, hA(j.eN, p.B), key); };
  const weapon = () => { if (key === 'flash') { C.save(); C.translate(p.B[0], p.B[1]); C.rotate(p.wa); const bl = shape(q => { q.moveTo(8, -4.5); q.quadraticCurveTo(50, -8, 88, 6); q.quadraticCurveTo(52, 5, 8, 4.5); q.closePath(); }); fillLine(bl, '#f4f2ff', 3); C.fillStyle = c.acc; C.globalAlpha = .8; const ed = shape(q => { q.moveTo(8, -4.5); q.quadraticCurveTo(50, -8, 88, 6); q.quadraticCurveTo(50, -3, 8, -1.5); }); C.fill(ed); C.globalAlpha = 1; fillLine(shape(q => q.roundRect(-16, -4, 24, 8, 3)), c.ash, 3); fillLine(ell(8, 0, 3.4, 9), '#e8c66a', 2.6); C.restore(); } };
  if (armUp) nearArm();
  // 頭
  const vv = v || {};
  if (T && key === 'light') { const q = loc(T.e2); tube(q, [8, 11, 12, 11, 6], c.sh); }
  C.save(); C.translate(j.head[0], j.head[1]); C.rotate(p.ha - (p.ta * .15)); C.scale(b.hs, b.hs); HEAD[key](c, p.face, vv); C.restore();
  if (T && key === 'light') { const q = loc(T.e1); tube(q, [8, 12, 13, 12, 6], c.fur); C.save(); C.strokeStyle = '#ffb3c4'; C.lineCap = 'round'; for (let i = 1; i < 4; i++) { C.lineWidth = [0, 9, 10, 7][i]; C.beginPath(); C.moveTo(...q[i]); C.lineTo(lerp(q[i][0], q[i + 1][0], .8), lerp(q[i][1], q[i + 1][1], .8)); C.stroke(); } C.restore(); }
  if (key === 'fire') { C.save(); C.translate(j.neck[0], j.neck[1] + 1); C.rotate(-p.ta); const s = shape(q => { q.moveTo(-27, 4); q.quadraticCurveTo(0, -12, 30, 3); q.quadraticCurveTo(33, -9, 24, -13); q.quadraticCurveTo(0, -24, -24, -11); q.quadraticCurveTo(-32, -6, -27, 4); }); fillLine(s, c.acc); shadeIn(s, c.ash, q => { q.moveTo(-34, -6); q.quadraticCurveTo(0, -20, 34, -8); q.lineTo(34, -30); q.lineTo(-34, -30); }); C.restore(); }
  if (X && X.front) X.front(c, j, p, T, loc);
  if (!armUp) nearArm();
  ctx.restore(); if (p.flip) ctx.restore();
};
// 飄動鏈每格更新
G.stepChains = function (f, p, v, wind) {
  const key = f.key, j = joints(key, p), W = q => G.toWorld(f, p, q), fd = f.face; if (!v.chains || v.key !== key) { v.key = key; const s = -fd; v.chains = RX[key] ? RX[key].chains(Chain) : { fire: () => ({ tail: new Chain(5, 15, { g: .1, stiff: .2, curl: -1.6, drag: .8 }), s1: new Chain(6, 13, { g: -.55, drag: .9, stiff: .03 }), s2: new Chain(5, 12, { g: -.4, drag: .9, stiff: .03 }) }), light: () => ({ e1: new Chain(4, 17, { g: -.12, stiff: .3, drag: .8, floor: false }), e2: new Chain(4, 16, { g: -.35, stiff: .24, drag: .8, floor: false }), rib: new Chain(5, 13, { g: -.4, drag: .9, stiff: .03 }) }), qi: () => ({ rib: new Chain(4, 13, { g: -.5, drag: .88, stiff: .04 }) }), flash: () => ({ tail: new Chain(5, 19, { g: .1, stiff: .16, curl: -1.1, drag: .82 }), rib: new Chain(6, 13, { g: -.35, drag: .91, stiff: .03 }) }), volt: () => ({ t1: new Chain(4, 18, { g: -.1, stiff: .22, curl: 1.4, drag: .8 }), t2: new Chain(4, 20, { g: -.05, stiff: .22, curl: 1.2, drag: .8 }), t3: new Chain(4, 17, { g: -.1, stiff: .2, curl: 1.7, drag: .8 }) }) }[key](); }
  const T = v.chains, r = p.rot || 0, dir = (a) => { const q = a + r; return [Math.cos(q) * fd, Math.sin(q)]; }; const go = (ch, at, a, side) => { ch.o.side = fd * (side || 1); const w = W(at), d = dir(a); ch.step(w[0], w[1], d[0], d[1], wind); };
  const bk = [j.hip[0] - j.b.tw * .8, j.hip[1] + 2], nk = [j.neck[0] - 20, j.neck[1] - 2], hd = j.head;
  if (RX[key]) RX[key].go(T, go, bk, nk, hd, j, p, f);
  if (key === 'fire') { go(T.tail, bk, PI * .92); go(T.s1, nk, PI * .96); go(T.s2, [nk[0], nk[1] - 5], PI * 1.05); }
  if (key === 'light') { go(T.e1, [hd[0] - 14, hd[1] + 32], PI * .6); go(T.e2, [hd[0] + 16, hd[1] + 34], PI * .46); go(T.rib, [bk[0], bk[1] + 12], PI * 1.05); }
  if (key === 'qi') go(T.rib, [hd[0] - 44, hd[1] + 14], PI * 1.02);
  if (key === 'flash') { go(T.tail, bk, PI * .95); go(T.rib, [bk[0], bk[1] + 8], PI); }
  if (key === 'volt') { go(T.t1, bk, PI * .72); go(T.t2, bk, PI * .86); go(T.t3, bk, PI * 1.0); }
  v.ear = clamp(-(f.vx * fd) * .02 - (f.vy || 0) * .01, -.4, .4);
};
// 被電到時的 X 光骨頭
G.drawBones = function (ctx, f, p) {
  const key = f.key, j = joints(key, p); C = ctx; ctx.save(); ctx.translate(p.dx || 0, p.dy || 0); if (p.rot) { ctx.translate(0, 78); ctx.rotate(p.rot); ctx.translate(0, -78); } ctx.scale(p.sx, p.sy); ctx.fillStyle = ctx.strokeStyle = '#eaffff'; ctx.lineCap = 'round';
  const bone = (a, b, w) => { ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(...a); ctx.lineTo(...b); ctx.stroke(); const an = Math.atan2(b[1] - a[1], b[0] - a[0]) + PI / 2; for (const q of [a, b]) for (const s of [-1, 1]) ctx.fill(ell(q[0] + Math.cos(an) * w * .6 * s, q[1] + Math.sin(an) * w * .6 * s, w * .72, w * .72)); };
  const sh = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t)]; for (const [a, b, d] of [[j.sF, j.eF, p.F], [j.sN, j.eN, p.B], [j.lF, j.kF, [p.f[0], p.f[1] + 10]], [j.lN, j.kN, [p.b[0], p.b[1] + 10]]]) { bone(sh(a, b, .1), sh(a, b, .82), 5); bone(sh(b, d, .16), sh(b, d, .82), 4.4); ctx.fill(ell(d[0], d[1], 7, 6)); }
  bone(j.hip, j.neck, 5.5); for (let i = 0; i < 3; i++) { const q = sh(j.hip, j.neck, .42 + i * .22), w = j.b.tw * (.7 + i * .06); ctx.lineWidth = 4.4; ctx.beginPath(); ctx.moveTo(q[0] - w, q[1] - 5); ctx.quadraticCurveTo(q[0], q[1] + 6, q[0] + w, q[1] - 5); ctx.stroke(); }
  ctx.translate(...j.head); ctx.beginPath(); ctx.ellipse(2, 4, 30, 27, 0, 0, 7); ctx.fill(); ctx.beginPath(); ctx.roundRect(2, -30, 28, 16, 5); ctx.fill(); ctx.fillStyle = '#0a1030'; ctx.fill(ell(6, 4, 8, 9)); ctx.fill(ell(24, 4, 6.5, 8.5)); ctx.beginPath(); ctx.moveTo(15, -8); ctx.lineTo(20, -8); ctx.lineTo(17.5, -2); ctx.fill(); ctx.fillRect(9, -28, 2.6, 11); ctx.fillRect(16, -28, 2.6, 11); ctx.fillRect(23, -28, 2.6, 11);
  ctx.restore();
};
G.RK = { get C() { return C; }, LINE, PI, lerp, clamp, eo, eio, mix, P, M, NORM, LOWN, AIRN, SPEC, SUPP, INTRO, WINP, RX, STANCE, BODY, PAL, ALT, HEAD, TORSO, AIR, CR, BALL, Chain, fillLine, shape, shadeIn, ell, tube, star, eyes, mouth, hand, foot,
  // 關鍵格：keys([[格, 姿勢, 緩動], ...], t)
  keys(K, t) { let i = 0; while (i < K.length - 1 && t >= K[i + 1][0]) i++; if (i === K.length - 1) return Object.assign({}, K[i][1]); const a = K[i], b = K[i + 1], u = clamp((t - a[0]) / (b[0] - a[0]), 0, 1); return mix(a[1], b[1], (b[2] || eio)(u)); } };
})(typeof globalThis !== 'undefined' ? globalThis : this);

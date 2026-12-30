// 外形（下）：霜寂、葬花、荒嶽、窺天、千相，外加這五位的站姿與普通拳腳。畫法說明見 looks.js。
(function (root) {
const G = root.G, K = G.RK, { LINE, PI, lerp, clamp, fillLine, shape, ell, tube, star, eyes, mouth, sm, fill, ln, part, tone, pt, band, cloth, glow, HEAD, TORSO, BODY, PAL, ALT, STANCE, RX, NORM, LOWN, AIRN } = K;
const sin = Math.sin, cos = Math.cos, ctx = () => K.C, st = o => Object.assign({}, STANCE.fire, o);
Object.assign(STANCE, {
  ice: st({ by: 44, ta: .04, F: [54, 78], B: [-34, 62], f: [24, 0, 0], b: [-24, 0, 0], hx: 4 }),
  bloom: st({ by: 64, ta: .04, F: [42, 98], B: [16, 78], f: [22, 0, 0], b: [-14, 8, -.35], hx: 4 }),
  stone: st({ by: 50, ta: .22, F: [70, 74], B: [-16, 44], f: [40, 0, 0], b: [-38, 0, 0], hx: 16, hy: -8 }),
  star: st({ by: 56, ta: .02, F: [52, 84], B: [-30, 76], f: [12, 4, -.3], b: [-10, 0, -.4], hx: 3 }),
  venom: st({ by: 48, ta: .3, F: [54, 78], B: [14, 58], f: [32, 0, 0], b: [-30, 0, 0], hx: 12, hy: -4 })
});
Object.assign(NORM, {
  ice: { LP: 'jab', LP2: 'hook', LK: 'lowk', HP: 'hammer', HK: 'drop', ...LOWN, ...AIRN },
  bloom: { LP: 'slap', LP2: 'lowk', LK: 'kick', HP: 'fan', HK: 'axe', ...LOWN, cHP: 'hornup', ...AIRN, jLP: 'airK' },
  stone: { LP: 'jab', LP2: 'hook', LK: 'lowk', HP: 'hammer', HK: 'stompk', ...LOWN, cHP: 'hornup', ...AIRN },
  star: { LP: 'slap', LP2: 'hook', LK: 'lowk', HP: 'fan', HK: 'round', ...LOWN, ...AIRN },
  venom: { LP: 'jab', LP2: 'hook', LK: 'lowk', HP: 'cross', HK: 'round', ...LOWN, ...AIRN }
});
const flower = (x, y, r, a, col, mid, lw) => { const C = ctx(), p = shape(p => { for (let i = 0; i < 5; i++) { const q = a + i * PI * .4; p.moveTo(x, y); p.ellipse(x + cos(q) * r * .62, y + sin(q) * r * .62, r * .55, r * .42, q, 0, 7); } }); if (lw !== 0) { C.lineWidth = lw || 4; C.strokeStyle = LINE; C.stroke(p); } fill(p, col); fill(ell(x, y, r * .28, r * .28), mid || '#ffe27a'); };
K.flower = flower;
// 冰晶、岩塊共用的尖角多面體
const shard = (x, y, l, w, a, col, hi, sh) => { const C = ctx(); C.save(); C.translate(x, y); C.rotate(a); const p = sm([[-w, 0, 1], [-w * .7, l * .72, 1], [0, l, 1], [w * .8, l * .6, 1], [w, 0, 1]]); fillLine(p, col, 3); tone(p, sh, [[-w * 2, -2, 1], [-w * .1, -2, 1], [0, l, 1], [-w * 2, l, 1]]); ln([[w * .3, l * .12], [w * .1, l * .8]], 1.8, hi); C.restore(); };

// ---------- 霜寂：帝企鵝。冰冠、毛領長披風、右肩整片寒冰 ----------
BODY.ice = { ar: 13, al: 33, leg: 31, lr: 15, tw: 34, th: 62, hs: .76, nk: 21, hand: 13, foot: 18, hip: 1.42, lie: 4 };
PAL.ice = { fur: '#1f2c5c', sh: '#0e1636', hi: '#4d6cb8', belly: '#f2f8ff', bsh: '#a9c1e2', cloth: '#2b63c9', csh: '#143477', acc: '#ffc23a', ash: '#cf7a12', eye: '#7ae6ff', glove: '#1f2c5c', gsh: '#0e1636', foot: '#29406f', fsh: '#13214a', ice: '#a6ecff', ish: '#4aa6e0' };
ALT.ice = { fur: '#5a2440', sh: '#2c0f20', hi: '#a85a7e', cloth: '#a62348', csh: '#560e26', glove: '#5a2440', gsh: '#2c0f20', foot: '#6a2c48', fsh: '#381424', ice: '#ffc2dc', ish: '#d86a9c', eye: '#ff9ec4' };
HEAD.ice = (c, face) => {
  for (const [x, y, l, w, a] of [[-28, 24, 34, 7, .62], [26, 26, 30, 6, -.42], [-15, 32, 46, 8, .24], [14, 33, 42, 7, -.16], [0, 34, 60, 9, .04]]) shard(x, y, l, w, a, c.ice, '#fff', c.ish);
  const h = part([[-34, 4], [-28, 28], [-4, 38], [22, 34], [36, 18], [40, 0], [34, -22], [16, -36], [-10, -36], [-30, -20]], c.fur); tone(h, c.sh, [[-60, -50], [-60, 10], [-28, 6], [-16, -20], [10, -34], [40, -60]]); tone(h, c.hi, [[-22, 28], [-2, 46], [26, 36], [20, 28], [0, 32]]);
  tone(h, c.acc, [[-8, 4], [-20, -2], [-22, -20], [-8, -40], [4, -40], [-4, -18]]); tone(h, '#fff0b8', [[-4, -18], [2, -30], [14, -40], [30, -40], [20, -20], [6, -14]]);
  eyes(c, face, 9, 30, 8, .9, { glow: '#bdf3ff', brow: c.ish, bw: 5.4 }); ln([[4, -4], [10, -14]], 2.4, c.ice); const op = 'awhk'.includes(face); if (op) fillLine(sm([[20, -12, 1], [44, -28, 1], [30, -30], [16, -22]]), '#8a3a10', 3);
  const b = part([[16, 0, 1], [34, 6], [60, -4], [72, -18, 1], [50, -14], [20, -13, 1]], '#1a2140', 3.4); tone(b, '#ff8a2a', [[14, -6], [40, -5], [72, -17], [60, -24], [14, -24]]);
};
TORSO.ice = (c, w, h) => {
  const p = part([[-w * .66, -16, 1], [-w * .92, h * .2], [-w * .98, h * .62], [-w * .78, h * .96], [0, h + 5], [w * .8, h * .96], [w * 1.04, h * .6], [w * .96, h * .18], [w * .68, -16, 1]], c.fur); tone(p, c.belly, [[-w * .1, h * 1.1], [w * .5, h * .98], [w * 1.0, h * .6], [w * .9, h * .1], [w * .5, -24], [-w * .1, -10], [-w * .16, h * .5]]); tone(p, c.bsh, [[-w * .3, h * .2], [w * .2, h * .3], [w * 1.2, h * .2], [w, -30], [-w * .3, -30]]); tone(p, c.sh, [[-w * 1.4, h], [-w * .72, h * .9], [-w * .6, h * .3], [-w * .5, -30], [-w * 1.4, -30]]);
  ln([[w * .2, h * .74], [w * .52, h * .66], [w * .86, h * .74]], 2.6, c.bsh); const b = part([[-w * .92, 12, 1], [w * .94, 12, 1], [w * .84, -10, 1], [-w * .82, -10, 1]], c.cloth, 3); tone(b, c.csh, [[-w, 1], [w, 0], [w, -20], [-w, -20]]); shard(w * .32, -10, 25, 8, 0, c.ice, '#fff', c.ish);
};
RX.ice = {
  far: c => ({ arm: c.sh, leg: c.sh }), armC: c => c.fur, armS: c => c.sh, legC: c => c.foot, legS: c => c.fsh, lw: [17, 17, 13, 13, 10], foot: 'boot',
  arm(c, s, e, h, near) { const A = Math.atan2(h[1] - e[1], h[0] - e[0]) - PI / 2, q = pt(e, h, .3); band(e, h, .24, .94, 13.4, 11, near ? c.ice : c.ish, near ? c.ish : null); if (near) { shard(q[0], q[1], 34, 6, A + .5, c.ice, '#fff', c.ish); shard(...pt(e, h, .1), 26, 5, A + .9, c.ice, '#fff', c.ish); for (const [a, l] of [[1.15, 28], [.55, 38], [-.05, 27]]) shard(s[0] - 2, s[1] - 2, l, 9, a, c.ice, '#fff', c.ish); fillLine(ell(s[0], s[1], 13, 11), c.ice, 3); } },
  leg(c, a, k, q, near) { band(k, q, .2, 1, 14, 10.5, near ? c.ice : c.ish, near ? c.ish : null); },
  hand: (c, q, r, kind, near, ang) => { const C = ctx(); C.save(); C.translate(q[0], q[1]); C.rotate(ang); const p = sm([[-r * .8, r * .7], [r * .5, r * .9], [r * 1.9, r * .1, 1], [r * .7, -r * .7], [-r * .8, -r * .7]]); fillLine(p, near ? c.fur : c.sh, 4); tone(p, near ? c.sh : '#080d22', [[-r * 2, -r * .1], [r * 2, -r * .1], [r, -r * 2], [-r * 2, -r * 2]]); if (near) ln([[-r * .3, r * .5], [r * .9, r * .36]], 2.4, c.hi); C.restore(); },
  back(c, j, p, T, loc) { const A = loc(T.c1), B = loc(T.c2); cloth(A, B, c.cloth, c.csh, 4); for (let i = 0; i <= 4; i++) { const q = pt(A[A.length - 1], B[B.length - 1], i / 4); fillLine(ell(q[0], q[1], 7, 5.4), '#eef7ff', 2.4); } },
  front(c, j, p) { this.fur(c, j.neck[0], j.neck[1] - 1, -p.ta, 1); }, bust2(c) { this.fur(c, 0, -46, 0, 1.6); },
  fur(c, x, y, r, s) { const C = ctx(); C.save(); C.translate(x, y); C.rotate(r); C.scale(s, s); const p = part([[-34, 2, 1], [-28, -6, 1], [-26, -17, 1], [-14, -13, 1], [-8, -23, 1], [2, -14, 1], [12, -22, 1], [18, -12, 1], [30, -14, 1], [28, -4, 1], [36, 4, 1], [22, 6], [0, 0], [-20, 8]], '#eef7ff', 3.4); tone(p, c.bsh, [[-40, -10], [0, -14], [40, -8], [40, -40], [-40, -40]]); C.restore(); },
  bust(c) { part([[-80, -96, 1], [-74, -56], [-30, -34], [34, -36], [70, -58], [76, -96, 1]], c.fur); part([[-20, -96, 1], [-6, -50], [40, -44], [60, -96, 1]], c.belly, 3); shard(-60, -66, 50, 14, .5, c.ice, '#fff', c.ish); shard(-44, -56, 44, 12, .1, c.ice, '#fff', c.ish); },
  chains: Ch => ({ c1: new Ch(6, 18, { g: -.6, drag: .87, stiff: .07 }), c2: new Ch(6, 21, { g: -.42, drag: .89, stiff: .05 }) }),
  go(T, go, bk, nk, hd, j) { go(T.c1, [j.sh[0] - 6, j.sh[1] + 4], PI * 1.4); go(T.c2, [j.sN[0] - 12, j.sN[1] + 2], PI * 1.26); }
};

// ---------- 葬花：花鹿。黑紗喪服、開滿花的鹿角、一雙長腿 ----------
BODY.bloom = { ar: 9.5, al: 35, leg: 41, lr: 13.5, tw: 23, th: 56, hs: .66, nk: 25, hand: 9.5, foot: 14, hip: 1.26 };
PAL.bloom = { fur: '#cf8a54', sh: '#83492e', hi: '#f2bd88', belly: '#ffeedd', bsh: '#d9b08e', cloth: '#43204e', csh: '#200c28', acc: '#ff5d9e', ash: '#a81f5c', eye: '#ff7fc0', glove: '#43204e', gsh: '#200c28', foot: '#2c1434', fsh: '#160819', hair: '#f6e7ee', hsh: '#c49db4', stk: '#512a5c' };
ALT.bloom = { fur: '#eae4ea', sh: '#a294aa', hi: '#fff', cloth: '#f3f0fb', csh: '#a9a4c8', acc: '#5d8bff', ash: '#2146a8', eye: '#7fb0ff', glove: '#f3f0fb', gsh: '#a9a4c8', foot: '#5a5484', fsh: '#34305a', hair: '#2b2648', hsh: '#141028', stk: '#d5d0ea' };
const antler = (c, x, y, s, near) => { const C = ctx(); C.save(); C.translate(x, y); C.scale(s, 1); const a = [[[0, 0], [-10, 20], [-10, 42], [-26, 64], [-22, 92]], [[-9, 30], [6, 48], [4, 70]], [[-15, 50], [-36, 58], [-48, 78]], [[-25, 70], [-10, 84]]], w = near ? '#5d3a3a' : '#38212a'; for (const q of a) ln(q, 11, LINE); for (const q of a) ln(q, 5, w); const F = near ? ['#ff8fc0', '#ff5d9e', '#ffe6f0'] : ['#b04a80', '#8a2f60', '#c79ab0']; flower(-22, 94, 10, .2, F[0]); flower(4, 72, 8.4, .9, F[1]); flower(-49, 80, 9, .5, F[2]); flower(-18, 58, 7, .1, F[1]); flower(-8, 36, 6, .7, F[2]); C.restore(); };
HEAD.bloom = (c, face, v) => {
  const C = ctx(), ear = (x, y, a, near) => { C.save(); C.translate(x, y); C.rotate(a + (v.ear || 0)); const p = part([[2, -8], [-22, -13], [-46, 2, 1], [-22, 12], [2, 8]], near ? c.fur : c.sh); tone(p, '#d9808f', [[-6, -4], [-20, -7], [-36, 1], [-20, 6], [-6, 4]]); C.restore(); };
  antler(c, 16, 32, -.8, false); C.save(); C.translate(24, 20); C.scale(-1, 1); ear(-2, 0, -.4, false); C.restore(); part([[6, 44], [-26, 42], [-44, 16], [-44, -20], [-56, -54, 1], [-34, -42], [-24, -58, 1], [-10, -30], [4, 0]], c.hsh);
  const h = part([[-31, 6], [-23, 30], [0, 38], [22, 32], [34, 16], [46, 0], [56, -14], [52, -28], [34, -33], [10, -36], [-12, -32], [-27, -16]], c.fur); tone(h, c.sh, [[-60, -50], [-60, 12], [-28, 8], [-18, -14], [8, -28], [70, -30], [70, -60]]); tone(h, c.belly, [[30, -8], [44, -4], [66, -12], [62, -40], [30, -40], [20, -24]]);
  for (const [x, y] of [[-8, -12], [0, -18], [-14, -18]]) fill(ell(x, y, 2.4, 2.4), '#fff0dc'); fill(ell(53, -14, 5, 4), LINE); eyes(c, face, 9, 32, 4, .98, { brow: c.sh, glow: '#ffd0e6', only: 'kw'.includes(face) ? 0 : 2 }); if (!'kw'.includes(face)) eyes(c, face, 9, 32, 4, .98, { brow: c.sh, only: 1 }); mouth(face, 40, -23, .62, { f: 0 });
  antler(c, -10, 33, 1, true); ear(-26, 16, -.24, true); const b = part([[-32, 18], [-22, 42], [4, 48], [26, 38], [38, 16, 1], [26, 24], [16, 28], [16, 4], [8, -22, 1], [0, 0], [-10, 20], [-20, -8, 1], [-34, -30, 1], [-36, -4]], c.hair, 3.4); tone(b, c.hsh, [[-50, -40], [-50, 20], [-24, 26], [-4, 22], [10, 18], [10, -30], [-20, -10], [-20, -40]]); flower(-22, 26, 11, .3, c.acc, '#ffe27a', 4);
};
TORSO.bloom = (c, w, h) => {
  const p = part([[-w * .66, -14, 1], [-w * .5, h * .28], [-w * .86, h * .72], [-w * .74, h * .96], [0, h + 5], [w * .76, h * .96], [w * 1.06, h * .68], [w * .58, h * .28], [w * .7, -14, 1]], c.cloth); tone(p, c.csh, [[-w * 1.4, -20], [-w * .2, -20], [-w * .16, h * .3], [-w * .5, h * .62], [-w * .3, h * 1.2], [-w * 1.4, h * 1.2]]); tone(p, c.belly, [[-w * .06, h * 1.12], [w * .1, h * .8], [w * .4, h * .62], [w * .74, h * .82], [w * .7, h * 1.12]]);
  ln([[w * .4, h * .6], [w * .34, h * .3], [w * .3, 0]], 2.6, c.acc); for (const y of [.5, .36, .22]) { ln([[w * .16, h * y], [w * .54, h * (y - .06)]], 2, c.acc, 1); ln([[w * .54, h * y], [w * .16, h * (y - .06)]], 2, c.acc, 1); } ln([[-w * .56, h * .22], [w * .6, h * .22]], 0.1); flower(w * .0, h * .84, 9, .4, c.acc, '#ffe27a', 3.4); ln([[-w * .66, 4], [0, -2], [w * .7, 4]], 5, c.ash);
};
RX.bloom = {
  far: c => ({ arm: c.sh, leg: c.sh }), armC: c => c.fur, armS: c => c.sh, legC: c => c.fur, legS: c => c.sh, lw: [15, 14.5, 9.5, 10.5, 6], foot: 'hoof',
  arm(c, s, e, h, near) { band(e, h, -.1, 1, 9.6, 7, near ? c.cloth : c.csh, near ? c.csh : null); const q = pt(s, e, .72); fillLine(ell(q[0], q[1], 9.6, 6, Math.atan2(e[1] - s[1], e[0] - s[0]) + PI / 2), near ? c.acc : c.ash, 2.4); },
  leg(c, a, k, q, near) { band(a, k, .56, 1, 13, 10.4, near ? c.stk : c.csh, near ? c.csh : null); band(k, q, 0, 1.02, 10.6, 6.4, near ? c.stk : c.csh, near ? c.csh : null); band(a, k, .5, .6, 13.8, 13.4, near ? c.acc : c.ash); },
  back(c, j, p, T, loc) { cloth(loc(T.c1), loc(T.c2), c.cloth, c.ash); for (const s of [T.r2, T.r1]) { const q = loc(s); tube(q, q.map((_, i) => 3.4 + i * .7), s === T.r1 ? c.acc : c.ash); } },
  mid(c, j, p, T, loc) { const A = loc(T.c3), B = loc(T.c4); cloth(A, B, c.cloth, c.csh, 3); ln([A[A.length - 1], B[B.length - 1]], 4, c.acc); },
  bust(c) { part([[-52, -96, 1], [-44, -58], [-14, -38], [28, -40], [48, -60], [54, -96, 1]], c.cloth); part([[-16, -56], [4, -44], [26, -44], [38, -60], [14, -84]], c.fur, 3); ln([[-14, -48], [8, -54], [30, -48]], 5, c.csh); flower(10, -58, 11, .2, c.acc); },
  chains: Ch => ({ r1: new Ch(7, 13, { g: -.3, drag: .92, stiff: .025 }), r2: new Ch(6, 13, { g: -.22, drag: .92, stiff: .025 }), c1: new Ch(4, 17, { g: -.55, drag: .86, stiff: .09 }), c2: new Ch(4, 19, { g: -.4, drag: .88, stiff: .07 }), c3: new Ch(3, 13, { g: -.7, drag: .84, stiff: .16 }), c4: new Ch(3, 13, { g: -.7, drag: .84, stiff: .16 }) }),
  go(T, go, bk, nk, hd, j) { go(T.r1, [bk[0], bk[1] + 8], PI * .98); go(T.r2, [bk[0], bk[1] + 5], PI * 1.08); go(T.c1, [j.hip[0], j.hip[1]], PI * 1.4); go(T.c2, [j.hip[0] - j.b.tw * .8, j.hip[1] + 4], PI * 1.2); go(T.c3, [j.hip[0] + 13, j.hip[1] - 2], PI * 1.6); go(T.c4, [j.hip[0] - 9, j.hip[1] - 2], PI * 1.42); }
};

// ---------- 荒嶽：犀牛。斷角以熔金補起、滿身裂紋、鐵鍊 ----------
BODY.stone = { ar: 22, al: 38, leg: 34, lr: 23, tw: 46, th: 66, hs: .84, nk: 17, hand: 19, foot: 23, hip: 1.24, lie: 8 };
PAL.stone = { fur: '#8b8296', sh: '#4a4356', hi: '#bfb7c9', belly: '#a89c9a', bsh: '#6f6468', cloth: '#5c2a18', csh: '#2e130b', acc: '#ff9a1f', ash: '#c4480e', eye: '#ffc23a', glove: '#6d6070', gsh: '#3a3240', foot: '#5e5566', fsh: '#322c3a', rock: '#5d5562', rsh: '#322c38' };
ALT.stone = { fur: '#6f8f88', sh: '#344b47', hi: '#a5c4bc', cloth: '#1f2f5e', csh: '#0f1836', acc: '#45dcff', ash: '#137da6', eye: '#8ff0ff', glove: '#54707a', gsh: '#2b3d46', foot: '#4b6660', fsh: '#273835', rock: '#4a5f66', rsh: '#26343a' };
const crack = (c, pts) => glow(c.ash, 8, () => { ln(pts, 4.6, c.ash, 1); ln(pts, 2, '#ffe29a', 1); });
const rock = (c, pts, near) => { const p = part(pts, near === false ? c.rsh : c.rock, 3.8); return p; };
HEAD.stone = (c, face, v) => {
  const C = ctx(); for (const [x, y, n, a] of [[14, 34, 0, -.35], [-24, 32, 1, .45]]) { C.save(); C.translate(x, y); C.rotate(a + (v.ear || 0)); const e = part([[-10, -6, 1], [-11, 12], [0, 27, 1], [11, 12], [10, -6, 1]], n ? c.fur : c.sh); tone(e, '#4c2a34', [[-5, -2], [-5, 11], [0, 18], [6, 10], [5, -2]]); C.restore(); }
  part([[-34, 36, 1], [-20, 54, 1], [-14, 40, 1], [-2, 58, 1], [4, 40, 1], [14, 48, 1], [18, 30, 1]], c.csh, 3.6); part([[24, 20, 1], [33, 38], [30, 50, 1], [42, 38], [46, 14, 1]], '#e6d7bd', 3.6);
  const h = part([[-40, 4], [-34, 30], [-8, 40], [18, 34], [34, 18], [54, 12], [70, 0], [74, -18], [60, -34], [34, -40], [6, -40], [-22, -34], [-38, -18]], c.fur); tone(h, c.sh, [[-70, -60], [-70, 12], [-34, 8], [-24, -16], [6, -28], [80, -26], [80, -60]]); tone(h, c.hi, [[-26, 30], [-4, 48], [24, 38], [18, 27], [-4, 31]]); tone(h, c.belly, [[46, 0], [66, -4], [80, -18], [66, -30], [44, -20]]);
  // 斷過、用熔金接回去的大角
  const n = part([[40, 14, 1], [48, 44], [64, 70], [88, 92, 1], [84, 58], [76, 28], [70, -2, 1]], '#efe2ca'); tone(n, '#a98f70', [[36, 10], [50, 40], [66, 68], [90, 96], [60, 80], [36, 40]]); crack(c, [[50, 46], [62, 42], [66, 52], [82, 50]]); crack(c, [[62, 42], [58, 30]]); ln([[46, 24], [60, 18], [73, 20]], 2.4, '#a98f70');
  fill(ell(66, -14, 4.4, 3), LINE); eyes(c, face, 6, 30, 6, .84, { glow: face === 'a' ? c.acc : null, brow: LINE, bw: 8 }); mouth(face, 50, -28, .95); crack(c, [[-26, 14], [-16, 4], [-22, -6], [-12, -16]]); ln([[12, -8], [24, -12]], 2.4, c.sh);
};
TORSO.stone = (c, w, h) => {
  const p = K.trunk(w, h, c.fur, c.sh, c.belly, { waist: .8, line: c.bsh }); const r = rock(c, [[-w * 1.06, h * .98, 1], [-w * .3, h * 1.1, 1], [w * .04, h * .86, 1], [-w * .1, h * .56, 1], [-w * .5, h * .4, 1], [-w * 1.04, h * .5, 1]]); tone(r, c.rsh, [[-w * 1.4, h * .7], [-w * .4, h * .66], [0, h * .8], [0, h * .3], [-w * 1.4, h * .3]]); crack(c, [[-w * .8, h * .9], [-w * .5, h * .74], [-w * .56, h * .58]]); crack(c, [[w * .5, h * .74], [w * .36, h * .54], [w * .52, h * .4], [w * .4, h * .22]]); crack(c, [[w * .52, h * .4], [w * .76, h * .44]]);
  ln([[-w * .2, h * 1.04], [w * .3, h * .5], [w * .72, 6]], 13, LINE); ln([[-w * .2, h * 1.04], [w * .3, h * .5], [w * .72, 6]], 7, '#5f6474'); for (let i = 0; i < 8; i++) { const q = i < 4 ? pt([-w * .2, h * 1.04], [w * .3, h * .5], i / 4) : pt([w * .3, h * .5], [w * .72, 6], (i - 4) / 4); ln([[q[0] - 3, q[1] - 4], [q[0] + 3, q[1] + 3]], 2.6, '#c3c8d8'); }
  const b = part([[-w * .86, 12, 1], [w * .88, 12, 1], [w * .86, -14, 1], [-w * .88, -14, 1]], c.cloth, 3.6); tone(b, c.csh, [[-w, 0], [w, -2], [w, -24], [-w, -24]]); rock(c, [[w * .1, 14, 1], [w * .5, 17, 1], [w * .6, -4, 1], [w * .36, -18, 1], [w * .04, -8, 1]]); crack(c, [[w * .2, 8], [w * .36, 0], [w * .3, -10]]);
};
RX.stone = {
  far: c => ({ arm: c.sh, leg: c.sh }), armC: c => c.fur, armS: c => c.sh, legC: c => c.fur, legS: c => c.sh, sleeve: [22, 21, 17, 21, 16], lw: [23, 24, 20, 21, 15],
  arm(c, s, e, h, near) { const a = Math.atan2(h[1] - e[1], h[0] - e[0]), C = ctx(); C.save(); C.translate(e[0], e[1]); C.rotate(a); const p = rock(c, [[2, 17, 1], [14, 25, 1], [36, 21, 1], [40, 0, 1], [34, -20, 1], [12, -22, 1], [0, -12, 1]], near); tone(p, near ? c.rsh : '#1a161e', [[-6, -2], [44, -4], [44, -40], [-6, -40]]); if (near) crack(c, [[8, 16], [18, 5], [14, -5], [30, -14]]); for (const x of [40, 47]) { ln([[x, 16], [x, -16]], 9, LINE); ln([[x, 14], [x, -14]], 4.4, near ? '#7c8294' : '#444858'); } C.restore(); if (near) { const q = rock(c, [[s[0] - 28, s[1] - 10, 1], [s[0] - 32, s[1] + 12, 1], [s[0] - 14, s[1] + 28, 1], [s[0] + 10, s[1] + 24, 1], [s[0] + 24, s[1] + 4, 1], [s[0] + 14, s[1] - 12, 1]]); tone(q, c.rsh, [[s[0] - 40, s[1] + 2], [s[0] + 30, s[1] + 2], [s[0] + 30, s[1] - 30], [s[0] - 40, s[1] - 30]]); crack(c, [[s[0] - 20, s[1] + 16], [s[0] - 8, s[1] + 6], [s[0] - 12, s[1] - 6]]); part([[s[0] - 20, s[1] + 20, 1], [s[0] - 26, s[1] + 42, 1], [s[0] - 6, s[1] + 26, 1]], '#e6d7bd', 3); } },
  leg(c, a, k, q, near) { const p = band(k, q, .24, .96, 20, 17, near ? c.rock : c.rsh, near ? c.rsh : null); if (near) crack(c, [pt(k, q, .3), [lerp(k[0], q[0], .5) + 8, lerp(k[1], q[1], .5)], pt(k, q, .66)]); },
  back(c, j, p, T, loc) { cloth(loc(T.c1), loc(T.c2), c.cloth, c.csh); const q = loc(T.rib); for (let i = 0; i < q.length - 1; i++) { const a = q[i], b = q[i + 1]; ln([a, b], 9, LINE); ln([a, b], 4.6, i % 2 ? '#7c8294' : '#4c5060'); } const t = loc(T.tail); tube(t, [6, 5, 4, 6], c.sh); },
  mid(c, j, p, T, loc) { cloth(loc(T.c3), loc(T.c4), c.cloth, c.csh, 3.4); },
  bust(c) { part([[-86, -96, 1], [-84, -44], [-44, -18], [50, -30], [84, -54], [88, -96, 1]], c.fur); rock(c, [[-92, -70, 1], [-88, -30, 1], [-52, -8, 1], [-30, -36, 1], [-40, -70, 1]]); crack(c, [[-74, -30], [-60, -44], [-66, -58]]); crack(c, [[10, -56], [22, -70], [16, -90]]); },
  chains: Ch => ({ rib: new Ch(6, 13, { g: -.8, drag: .87, stiff: .03 }), tail: new Ch(3, 12, { g: -.3, drag: .84, stiff: .1 }), c1: new Ch(3, 17, { g: -.75, drag: .84, stiff: .12 }), c2: new Ch(3, 18, { g: -.65, drag: .85, stiff: .1 }), c3: new Ch(3, 15, { g: -.85, drag: .82, stiff: .16 }), c4: new Ch(3, 15, { g: -.85, drag: .82, stiff: .16 }) }),
  go(T, go, bk, nk, hd, j) { go(T.rib, [j.sN[0] - 8, j.sN[1] + 6], PI * 1.2); go(T.tail, bk, PI * 1.2); go(T.c1, [j.hip[0] - 4, j.hip[1] - 6], PI * 1.46); go(T.c2, [j.hip[0] - j.b.tw * .9, j.hip[1] + 4], PI * 1.38); go(T.c3, [j.hip[0] + 22, j.hip[1] - 8], PI * 1.53); go(T.c4, [j.hip[0] - 4, j.hip[1] - 8], PI * 1.48); }
};

// ---------- 窺天：貓頭鷹。被放逐的觀星者，兜帽、單片鏡、繞身轉的渾天儀 ----------
BODY.star = { ar: 11, al: 35, leg: 31, lr: 12, tw: 28, th: 60, hs: .78, nk: 20, hand: 10.5, foot: 15, hip: 1.26 };
PAL.star = { fur: '#8d78dc', sh: '#483690', hi: '#c0aef8', belly: '#eae0ff', bsh: '#a793d8', cloth: '#1d1450', csh: '#0c0828', acc: '#ffd35a', ash: '#b0761c', eye: '#ffcf3d', glove: '#6a56bd', gsh: '#34266f', foot: '#ffb23a', fsh: '#a86414' };
ALT.star = { fur: '#e4e9f2', sh: '#8b98b0', hi: '#fff', cloth: '#5c1330', csh: '#2e0818', glove: '#c3ccdb', gsh: '#7a879e', acc: '#7fe9ff', ash: '#2a8fae', eye: '#7fe9ff' };
HEAD.star = (c, face) => {
  const C = ctx(); part([[10, 46], [-26, 42], [-48, 14], [-48, -20], [-62, -50, 1], [-20, -46], [10, -30]], c.csh); part([[22, 26, 1], [40, 62, 1], [8, 38, 1]], c.sh); part([[-14, 30, 1], [-40, 66, 1], [-34, 18, 1]], c.fur);
  const h = part([[-34, 4], [-26, 30], [2, 38], [28, 30], [40, 8], [36, -18], [18, -34], [-6, -36], [-28, -22]], c.fur); tone(h, c.sh, [[-60, -50], [-60, 10], [-30, 6], [-18, -20], [10, -32], [50, -40], [40, -60]]);
  for (const [x, y, r, q] of [[8, 4, 19, 20], [32, 4, 13, 18]]) { const d = ell(x, y, r, q); fill(d, c.belly); C.lineWidth = 2; C.strokeStyle = c.sh; C.stroke(d); for (let i = 0; i < 9; i++) { const a = i * .7; ln([[x + cos(a) * r * .94, y + sin(a) * q * .94], [x + cos(a) * r * .74, y + sin(a) * q * .74]], 1.8, c.bsh); } } eyes(c, face, 10, 32, 5, 1.04, { glow: '#ffe39a', brow: c.sh, bw: 6 });
  fillLine(sm([[18, -4, 1], [28, -2, 1], [30, -10], [24, -22, 1], [18, -12]]), '#ffb23a', 3); if ('awhk'.includes(face)) fillLine(sm([[17, -16, 1], [24, -24, 1], [27, -17, 1], [23, -30], [16, -24]]), '#7a3a10', 2.4);
  C.lineWidth = 7; C.strokeStyle = LINE; C.stroke(ell(9, 5, 17, 17)); C.lineWidth = 3.4; C.strokeStyle = c.acc; C.stroke(ell(9, 5, 17, 17)); ln([[-4, -6], [-14, -28], [-10, -46]], 2.2, c.acc); fill(sm([[0, 14], [6, 18], [2, 6], [-2, 6]]), '#ffffff88');
  const b = part([[-46, 10], [-36, 38], [-6, 54], [26, 46], [44, 22, 1], [28, 30], [4, 34], [-18, 26], [-30, 4], [-34, -26], [-50, -46, 1], [-52, -16]], c.cloth); tone(b, c.csh, [[-70, -50], [-70, 20], [-36, 20], [-20, 34], [40, 30], [30, 14], [-20, 10], [-30, -50]]); ln([[42, 24], [26, 33], [4, 37], [-20, 28], [-32, 4], [-38, -28]], 3.6, c.acc); glow('#ffe39a', 8, () => { for (const [x, y, r] of [[-24, 38, 4], [2, 46, 3], [-40, 12, 3]]) fill(star(x, y, r * 1.6, 4, .34, .4), '#fff3c0'); });
};
TORSO.star = (c, w, h) => {
  const p = part([[-w * .7, -16, 1], [-w * .66, h * .24], [-w * 1.0, h * .7], [-w * .84, h * .96], [0, h + 5], [w * .84, h * .96], [w * 1.04, h * .68], [w * .74, h * .24], [w * .74, -16, 1]], c.cloth); tone(p, c.csh, [[-w * 1.4, -20], [-w * .3, -20], [-w * .2, h * .3], [-w * .5, h * .6], [-w * .4, h * 1.2], [-w * 1.4, h * 1.2]]); tone(p, c.belly, [[w * .02, h * 1.1], [w * .16, h * .6], [w * .36, h * .3], [w * .6, h * .6], [w * .8, h * 1.1]]); for (const [y, n] of [[.82, 3], [.66, 3], [.52, 2]]) for (let i = 0; i < n; i++) ln([[w * (.2 + i * .2), h * y], [w * (.27 + i * .2), h * (y - .05)], [w * (.34 + i * .2), h * y]], 2, c.bsh);
  ln([[-w * .1, h * 1.04], [w * .1, h * .6], [w * .36, h * .24], [w * .62, h * .6], [w * .84, h * .94]], 4.4, c.acc); const b = part([[-w * .72, 10, 1], [w * .78, 10, 1], [w * .78, -8, 1], [-w * .74, -8, 1]], c.acc, 3); tone(b, c.ash, [[-w, 0], [w, 0], [w, -20], [-w, -20]]); glow('#ffe39a', 8, () => fillLine(star(w * .36, 2, 11, 4, .4, .78), '#fff3c0', 2.4)); for (const [x, y] of [[-.6, .8], [-.4, .5], [-.7, .36], [-.3, .84]]) fill(ell(w * x, h * y, 1.6, 1.6), '#fff3c0');
};
RX.star = {
  far: c => ({ arm: c.sh, leg: c.csh }), armC: c => c.fur, armS: c => c.sh, legC: c => c.cloth, legS: c => c.csh, lw: [14, 14, 9, 8, 6], foot: 'talon', sleeve: [12, 12.5, 11, 12, 9],
  float: (f, t) => f.air || !['idle', 'walkF', 'walkB', 'block', 'win'].includes(f.st) ? 0 : 7 + 3 * sin(t * .06),
  arm(c, s, e, h, near) { const a = pt(e, h, .1), dx = h[0] - s[0], dy = h[1] - s[1], l = Math.hypot(dx, dy) || 1, X = dx / l, Y = dy / l, q = near ? [c.fur, c.hi] : [c.sh, c.gsh]; for (let i = 0; i < 5; i++) { const m = pt(e, h, .05 + i * .18), n = 15 + i * 3.4; fillLine(sm([[m[0] - X * 5, m[1] - Y * 5, 1], [m[0] - X * 14 + Y * n * .5, m[1] - Y * 14 - X * n * .5 - 6], [m[0] - X * 16 + Y * n, m[1] - Y * 16 - X * n - 12, 1], [m[0] - X * 2 + Y * n * .7, m[1] - Y * 2 - X * n * .7 - 6], [m[0] + X * 6, m[1] + Y * 6, 1]]), i % 2 ? q[1] : q[0], 2.8); } band(e, h, .0, .9, 11, 8.6, near ? c.fur : c.sh, near ? c.sh : null); band(e, h, .72, .9, 10.4, 10, near ? c.acc : c.ash); },
  back(c, j, p, T, loc) { this.orb(c, j, 0); cloth(loc(T.c1), loc(T.c2), c.cloth, c.csh, 4); const C = ctx(), A = loc(T.c1), B = loc(T.c2); for (let i = 1; i < A.length - 1; i++) { const q = pt(A[i], B[i], .3 + (i * .37 % .5)); fill(star(q[0], q[1], 4, 4, .36, i), '#fff3c0', .9); } ln(B, 3, c.acc); },
  orb(c, j, k) { const C = ctx(), x = j.sh[0], y = j.sh[1] - 18, a = j.t * .025; for (let i = 0; i < 2; i++) { const R = 66 + i * 9, sq = .26 + .1 * i, tl = (i ? -.5 : .42) + sin(a * .6) * .06; C.save(); C.translate(x, y); C.rotate(tl); C.lineWidth = 6; C.strokeStyle = LINE; C.beginPath(); C.ellipse(0, 0, R, R * sq, 0, k ? PI : 0, k ? 2 * PI : PI); C.stroke(); C.lineWidth = 2.8; C.strokeStyle = i ? c.ash : c.acc; C.stroke(); const q = a * (i ? -1.5 : 2) + i * 2, s = sin(q); if (s < 0 === !!k) glow('#ffe39a', 10, () => fillLine(ell(cos(q) * R, s * R * sq, 6.5 - i * 2, 6.5 - i * 2), i ? '#8fd0ff' : '#ffe7a0', 2.4)); C.restore(); } },
  front(c, j) { this.orb(c, j, 1); },
  bust(c) { part([[-70, -96, 1], [-62, -56], [-26, -34], [34, -36], [62, -58], [70, -96, 1]], c.cloth); part([[-4, -96, 1], [6, -46], [34, -46], [48, -96, 1]], c.belly, 3); },
  chains: Ch => ({ c1: new Ch(6, 17, { g: -.5, drag: .87, stiff: .07 }), c2: new Ch(6, 20, { g: -.32, drag: .89, stiff: .05 }) }),
  go(T, go, bk, nk, hd, j) { go(T.c1, [j.sh[0] - 4, j.sh[1] + 2], PI * 1.42); go(T.c2, [j.sN[0] - 9, j.sN[1] + 2], PI * 1.24); }
};

// ---------- 千相：變色龍。毒蕈刺客，半張鬼面、轉個不停的眼睛、捲尾 ----------
BODY.venom = { ar: 11.5, al: 36, leg: 36, lr: 13.5, tw: 26, th: 60, hs: .74, nk: 21, hand: 11, foot: 16, hip: 1.26 };
PAL.venom = { fur: '#8fce1f', sh: '#3c7a17', hi: '#d8ff6a', belly: '#e9f3ad', bsh: '#a4b85c', cloth: '#3a1460', csh: '#1b0832', acc: '#ff5fd2', ash: '#9a1f86', eye: '#ff4a3a', glove: '#8fce1f', gsh: '#3c7a17', foot: '#6aa81c', fsh: '#2f6012', claw: '#2a1038', wrap: '#6a3a9a', wsh: '#3a1460' };
ALT.venom = { fur: '#25b8c9', sh: '#0f5c74', hi: '#8ff7f2', cloth: '#7a1526', csh: '#3c0812', acc: '#ffd23a', ash: '#b87a12', glove: '#25b8c9', gsh: '#0f5c74', foot: '#1f98a8', fsh: '#0d4c5e', wrap: '#b8303f', wsh: '#7a1526' };
const cap = (x, y, s, r, col) => { const C = ctx(); C.save(); C.translate(x, y); C.rotate(r); C.scale(s, s); tube([[0, -4], [1, 9]], [4.4, 3.6], '#f3ecd2'); const p = part([[-14, 9, 1], [-11, 20], [0, 26], [11, 20], [14, 9, 1], [0, 12]], col, 3.6); fill(ell(-5, 17, 2.8, 2.2), '#fff', .85); fill(ell(5, 19, 2.2, 1.7), '#fff', .85); C.restore(); };
HEAD.venom = (c, face) => {
  const C = ctx(); part([[4, 34, 1], [-14, 62], [-46, 62, 1], [-40, 36], [-46, 18, 1], [-30, 8]], c.fur); ln([[-2, 34], [-20, 50], [-40, 58]], 3, c.sh); ln([[-14, 28], [-30, 38], [-40, 38]], 3, c.sh); cap(-24, 52, .8, .3, c.acc);
  const h = part([[-34, 6], [-28, 28], [-4, 38], [22, 34], [40, 20], [60, 6], [68, -8], [58, -20], [34, -28], [8, -34], [-16, -30], [-32, -14]], c.fur); tone(h, c.sh, [[-60, -50], [-60, 10], [-30, 8], [-16, -14], [20, -24], [80, -20], [70, -60]]); tone(h, c.hi, [[-10, 32], [10, 42], [40, 26], [36, 16], [10, 28]]); tone(h, c.belly, [[14, -20], [44, -14], [80, -10], [60, -34], [16, -44]]);
  for (const [x, y, r, k] of [[-18, 10, 4.4, 0], [-22, -2, 3.4, 1], [-12, -10, 3.8, 0], [48, 6, 3, 1]]) fill(ell(x, y, r, r * .8), k ? c.acc : c.sh, .9); fill(ell(62, -4, 2, 1.7), LINE);
  if ('hkw'.includes(face)) eyes(c, face, 14, 40, 10, 1, {}); else { const e = ell(16, 12, 17, 16.5); fillLine(e, c.fur, 3.6); tone(e, c.sh, [[-6, 6], [34, 4], [34, -10], [-6, -10]]); for (const r of [13.5]) { C.strokeStyle = c.sh; C.lineWidth = 2.2; C.stroke(ell(16, 12, r, r)); } const q = ell(19, 12, 8, 7.4); glow(c.eye, face === 'a' ? 12 : 5, () => fill(q, '#ffe6b0')); fill(ell(20, 12, 5.6, 5.8), c.eye); fill(ell(21, 12, 1.6, 5), LINE); fill(ell(18, 15, 1.7, 1.5), '#fff'); C.lineWidth = 2.6; C.strokeStyle = LINE; C.stroke(q); ln([[2, 25], [18, 27], [32, 18]], 5, LINE); }
  if (face === 'a' || face === 'w') { const m = sm([[8, -16, 1], [40, -12], [64, -14, 1], [50, -32], [28, -36], [12, -28]]); fill(m, '#3c0a30'); C.save(); C.clip(m); fill(ell(36, -34, 20, 9), '#ff5f9e'); C.restore(); C.lineWidth = 3; C.strokeStyle = LINE; C.stroke(m); for (const x of [18, 30, 42, 54]) fill(sm([[x, -13, 1], [x + 4, -21, 1], [x + 8, -13, 1]]), '#fff'); } else ln([[4, -14], [30, -18], [54, -15], [66, -10]], 3.4);
  // 掛在頭側的半張鬼面
  C.save(); C.translate(-22, 22); C.rotate(.55); const m = part([[-13, 14, 1], [-15, 32, 1], [-5, 20], [6, 20], [16, 32, 1], [14, 12, 1], [12, -8], [0, -19], [-12, -8]], '#f5ecf6', 3.2); tone(m, '#b99ac4', [[-20, -30], [-20, 20], [-7, 14], [-4, -30]]); ln([[-8, 6], [-2, 3]], 3.6, c.ash); ln([[8, 6], [3, 3]], 3.6, c.ash); ln([[-6, -7], [0, -10], [6, -7]], 2.6, c.ash); C.restore();
};
TORSO.venom = (c, w, h) => {
  const p = K.trunk(w, h, c.fur, c.sh, c.belly, { waist: .6, line: c.bsh }), v = part([[-w * 1.04, h * .98], [-w * .2, h * 1.08], [w * .1, h * .62], [w * .4, h * .2], [w * .1, -12, 1], [-w * .66, -14, 1], [-w * .7, h * .28], [-w * 1.0, h * .62]], c.cloth); tone(v, c.csh, [[-w * 1.4, h * 1.2], [-w * .6, h * 1.1], [-w * .4, h * .4], [-w * .4, -30], [-w * 1.4, -30]]); ln([[-w * .16, h * 1.04], [w * .1, h * .62], [w * .4, h * .2]], 3.6, c.acc);
  ln([[-w * .62, 2], [w * .66, 2]], 13, LINE); ln([[-w * .62, 2], [w * .66, 2]], 7, '#6b4526'); for (const [x, col] of [[-.4, '#ff5fd2'], [0, '#6dffc8'], [.4, '#ffd23a']]) glow(col, 7, () => { fillLine(shape(q => q.roundRect(w * x - 4, -12, 8.4, 16, 3)), col, 2.6); fill(ell(w * x - 1.4, -3, 1.4, 4), '#fff', .8); });
};
RX.venom = {
  far: c => ({ arm: c.sh, leg: c.csh }), armC: c => c.fur, armS: c => c.sh, legC: c => c.cloth, legS: c => c.csh, lw: [15, 16, 13, 14, 9],
  arm(c, s, e, h, near) { K.wrap(near ? c : { ...c, wrap: c.wsh, wsh: c.csh }, e, h, .24, .9, 10.8, 8.6); if (near) { const a = Math.atan2(h[1] - e[1], h[0] - e[0]), q = pt(e, h, .5), C = ctx(); C.save(); C.translate(q[0], q[1]); C.rotate(a); for (const y of [9, 13]) fillLine(sm([[-14, y, 1], [16, y + 6, 1], [-12, y + 4, 1]]), '#cfd4e6', 2); C.restore(); } },
  leg(c, a, k, q, near) { K.wrap(near ? c : { ...c, wrap: c.wsh, wsh: c.csh }, k, q, .5, 1, 9.6, 8); },
  back(c, j, p, T, loc) { const q = loc(T.tail), w = [10, 10.6, 10.6, 10, 9.4, 8.6, 7.6, 6.6, 5.6, 4.6, 3]; tube(q, q.map((_, i) => w[i] || 3), c.fur); for (let i = 1; i < q.length - 1; i++) { const a = q[i], b = q[i + 1], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, r = (w[i] || 3) - 2; ln([[a[0] - dy / l * r, a[1] + dx / l * r], [a[0] + dy / l * r * .2, a[1] - dx / l * r * .2]], 4.4, i % 2 ? c.acc : c.sh); } for (const s of [T.s2, T.s1]) { const q = loc(s); tube(q, q.map((_, i) => 5 + i * .9 - (i === q.length - 1 ? 5 : 0)), s === T.s1 ? c.cloth : c.csh); } },
  front(c, j, p) { const C = ctx(); C.save(); C.translate(j.neck[0], j.neck[1]); C.rotate(-p.ta); const s = part([[-24, 6], [0, -3], [26, 6], [26, -9], [10, -17], [-10, -17], [-27, -8]], c.cloth, 3.4); tone(s, c.csh, [[-30, -6], [0, -12], [30, -6], [30, -30], [-30, -30]]); C.restore(); cap(j.sN[0] - 5, j.sN[1] + 7, .74, .4, c.acc); cap(j.sN[0] + 7, j.sN[1] + 9, .52, -.2, '#58e6d0'); },
  bust(c) { part([[-62, -96, 1], [-58, -58], [-24, -36], [34, -38], [60, -60], [64, -96, 1]], c.fur); part([[-62, -96, 1], [-58, -58], [-24, -36], [10, -44], [20, -96, 1]], c.cloth); cap(-50, -56, 1.2, .3, c.acc); cap(-30, -48, .8, -.1, '#58e6d0'); }, bust2(c) { part([[-40, -22], [0, -34], [44, -24], [42, -46], [10, -56], [-20, -54], [-44, -42]], c.cloth); },
  chains: Ch => ({ tail: new Ch(10, 17, { g: .04, stiff: .36, curl: -6.6, drag: .7 }), s1: new Ch(6, 13, { g: -.45, drag: .91, stiff: .03 }), s2: new Ch(5, 12, { g: -.35, drag: .9, stiff: .03 }) }), go(T, go, bk, nk) { go(T.tail, [bk[0] + 2, bk[1] - 2], PI * 1.24); go(T.s1, nk, PI * .98); go(T.s2, [nk[0], nk[1] - 4], PI * 1.07); }
};
})(typeof globalThis !== 'undefined' ? globalThis : this);

// 後來加入的五位：冰糰（企鵝）、鈴蘭（花鹿）、大磐（犀牛）、曜曜（貓頭鷹）、苔哥（變色龍）的外形。動作在 poses.js。
(function (root) {
const G = root.G, K = G.RK, { LINE, PI, lerp, clamp, fillLine, shape, shadeIn, ell, tube, star, eyes, mouth, hand, HEAD, TORSO, BODY, PAL, ALT, STANCE, RX, P, NORM, LOWN, AIRN } = K;
const base = STANCE.fire, st = o => Object.assign({}, base, o);
// ---------- 身材、配色、站姿 ----------
Object.assign(BODY, {
  ice: { ar: 13, al: 31, leg: 23, lr: 14, tw: 38, th: 54, hs: 1.02, hand: 11, foot: 21 },
  bloom: { ar: 10, al: 35, leg: 38, lr: 13, tw: 21, th: 40, hs: .94, hand: 12, foot: 17 },
  stone: { ar: 22, al: 38, leg: 28, lr: 23, tw: 48, th: 54, hs: 1.06, hand: 23, foot: 26 },
  star: { ar: 14, al: 33, leg: 27, lr: 11, tw: 31, th: 46, hs: 1.03, hand: 12, foot: 18 },
  venom: { ar: 11, al: 36, leg: 32, lr: 13, tw: 24, th: 42, hs: 1, hand: 13.5, foot: 18 }
});
Object.assign(PAL, {
  ice: { fur: '#2c3f78', sh: '#182550', hi: '#5672b8', belly: '#f7fbff', bsh: '#c3d7ee', cloth: '#7fd8ff', csh: '#3f97d6', acc: '#ffc63d', ash: '#e08a1c', eye: '#46c8ff', glove: '#2c3f78', gsh: '#182550', foot: '#ff9f2e', fsh: '#c96a12' },
  bloom: { fur: '#d99a5e', sh: '#a4633a', hi: '#f6c78e', belly: '#fff3e2', bsh: '#e8c9ac', cloth: '#f7fff2', csh: '#a9d3a0', acc: '#ff8fbe', ash: '#d4568e', eye: '#59c46a', glove: '#fff3e2', gsh: '#d8b394', foot: '#6a3b2c', fsh: '#45241c' },
  stone: { fur: '#9b93a8', sh: '#655d76', hi: '#c6bfd0', belly: '#c9bfae', bsh: '#94897c', cloth: '#7a4526', csh: '#4c2814', acc: '#ffab2e', ash: '#c4680e', eye: '#ffb63a', glove: '#a8896a', gsh: '#6b523e', foot: '#7c7488', fsh: '#544c63' },
  star: { fur: '#7a68c8', sh: '#483a8e', hi: '#a998ee', belly: '#efe6ff', bsh: '#b9a8e2', cloth: '#2c1f66', csh: '#190f42', acc: '#ffd65a', ash: '#c9902a', eye: '#ffc834', glove: '#7a68c8', gsh: '#483a8e', foot: '#ffb23a', fsh: '#c9791a' },
  venom: { fur: '#a6da2e', sh: '#5f9420', hi: '#dcf77a', belly: '#f2f7c0', bsh: '#c0cc78', cloth: '#6b2f9e', csh: '#421a68', acc: '#ff8a2e', ash: '#c4520e', eye: '#ff5a4a', glove: '#a6da2e', gsh: '#5f9420', foot: '#8cc026', fsh: '#4f7f1a' }
});
Object.assign(ALT, {
  ice: { fur: '#7d3a52', sh: '#4c1f36', hi: '#b4657e', cloth: '#ffb3c8', csh: '#d66a8c', glove: '#7d3a52', gsh: '#4c1f36' },
  bloom: { fur: '#f0ece6', sh: '#b8aeb4', hi: '#ffffff', acc: '#8fb4ff', ash: '#4f74d4', cloth: '#fff6e0', csh: '#d9c090' },
  stone: { fur: '#7f9a94', sh: '#4c655f', hi: '#a9c2bb', cloth: '#2f3f6e', csh: '#1a2548', acc: '#5ce0ff', ash: '#1a90b8', glove: '#6f8296', gsh: '#43526a', foot: '#667f79', fsh: '#42574f' },
  star: { fur: '#d9e0ea', sh: '#96a3b8', hi: '#ffffff', cloth: '#7a1f3e', csh: '#4a0f26', glove: '#d9e0ea', gsh: '#96a3b8' },
  venom: { fur: '#3fc6d0', sh: '#1f7f92', hi: '#9af0ee', cloth: '#c23a4a', csh: '#7c1c2c', acc: '#ffe04a', ash: '#c49a1a', glove: '#3fc6d0', gsh: '#1f7f92', foot: '#35aab4', fsh: '#1c6c7c' }
});
Object.assign(STANCE, {
  ice: st({ by: 38, ta: .08, F: [54, 74], B: [-34, 58], f: [22, 0, 0], b: [-22, 0, 0], hx: 4 }),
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
const line = (pts, w, col, cap) => { const C = K.C; C.strokeStyle = col; C.lineWidth = w; C.lineCap = cap || 'round'; C.lineJoin = 'round'; C.beginPath(); pts.forEach((q, i) => C[i ? 'lineTo' : 'moveTo'](q[0], q[1])); C.stroke(); };
const fill = (p, col, a) => { const C = K.C; if (a != null) C.globalAlpha = a; C.fillStyle = col; C.fill(p); C.globalAlpha = 1; };
const webFoot = (c, q, r, near) => { const C = K.C; C.save(); C.translate(q[0], q[1] + 10); C.rotate(q[2] || 0); const p = shape(p => { p.moveTo(-9, 4); p.quadraticCurveTo(-13, -8, -6, -9); p.lineTo(20, -9); p.quadraticCurveTo(31, -8, 26, -3); p.quadraticCurveTo(10, 8, -9, 4); p.closePath(); }); fillLine(p, near ? c.foot : c.fsh, 4); C.strokeStyle = LINE; C.lineWidth = 2.2; C.beginPath(); C.moveTo(12, -8); C.lineTo(9, -1); C.moveTo(20, -8); C.lineTo(17, -2); C.stroke(); C.restore(); };
// 一朵五瓣花
const flower = (x, y, r, a, col, mid, lw) => { const C = K.C, p = shape(p => { for (let i = 0; i < 5; i++) { const q = a + i * PI * .4; p.moveTo(x, y); p.ellipse(x + Math.cos(q) * r * .62, y + Math.sin(q) * r * .62, r * .55, r * .42, q, 0, 7); } }); if (lw !== 0) { C.lineWidth = lw || 4; C.strokeStyle = LINE; C.stroke(p); } fill(p, col); fill(ell(x, y, r * .3, r * .3), mid || '#ffe27a'); };
K.flower = flower;

// ---------- 冰糰：企鵝，冰晶王冠和毛線圍巾 ----------
HEAD.ice = (c, face) => {
  const C = K.C, cr = shape(p => { p.moveTo(-27, 26); p.lineTo(-33, 52); p.lineTo(-19, 44); p.lineTo(-12, 70); p.lineTo(1, 48); p.lineTo(13, 74); p.lineTo(20, 46); p.lineTo(34, 56); p.lineTo(31, 26); p.closePath(); }); fillLine(cr, '#9fe9ff');
  shadeIn(cr, '#e9fcff', p => { p.moveTo(-33, 52); p.lineTo(-24, 30); p.lineTo(-19, 44); p.moveTo(-12, 70); p.lineTo(-8, 30); p.lineTo(1, 48); p.moveTo(13, 74); p.lineTo(13, 30); p.lineTo(20, 46); p.moveTo(34, 56); p.lineTo(25, 30); p.lineTo(31, 26); }); shadeIn(cr, '#4aa9e6', p => { p.rect(-40, 20, 80, 14); });
  const h = shape(p => { p.moveTo(-43, -6); p.bezierCurveTo(-46, 28, -22, 44, 4, 43); p.bezierCurveTo(33, 42, 48, 24, 47, -4); p.bezierCurveTo(47, -28, 30, -40, 6, -41); p.bezierCurveTo(-24, -41, -41, -30, -43, -6); }); fillLine(h, c.fur);
  shadeIn(h, c.belly, p => { p.moveTo(2, -50); p.bezierCurveTo(-16, -30, -14, 14, 6, 22); p.bezierCurveTo(14, 25, 20, 16, 23, 12); p.bezierCurveTo(28, 20, 40, 22, 50, 10); p.lineTo(54, -50); }); shadeIn(h, c.bsh, p => { p.moveTo(-14, -50); p.quadraticCurveTo(16, -30, 60, -30); p.lineTo(60, -56); p.lineTo(-14, -56); });
  shadeIn(h, c.acc, p => { p.moveTo(-10, -4); p.quadraticCurveTo(-28, -4, -30, -24); p.quadraticCurveTo(-24, -38, -8, -32); p.closePath(); }); shadeIn(h, c.hi, p => p.ellipse(-8, 36, 24, 8, .2, 0, 7)); fill(ell(3, -15, 7.5, 4.6), '#ff9fb2', .8); fill(ell(43, -13, 4, 4), '#ff9fb2', .8);
  eyes(c, face, 12, 36, 2, .96, { lid: c.belly }); const op = face === 'a' || face === 'w' || face === 'h' || face === 'k'; if (op) { const b2 = shape(p => { p.moveTo(22, -14); p.quadraticCurveTo(36, -34, 50, -25); p.lineTo(34, -12); p.closePath(); }); fillLine(b2, '#d9731a', 3); }
  const b = shape(p => { p.moveTo(18, -6); p.quadraticCurveTo(34, 2, 58, -10); p.quadraticCurveTo(60, -16, 52, -17); p.quadraticCurveTo(36, -20, 20, -16); p.closePath(); }); fillLine(b, '#ffa733', 3.4); shadeIn(b, '#e27a14', p => { p.moveTo(14, -13); p.quadraticCurveTo(40, -11, 64, -14); p.lineTo(60, -26); p.lineTo(14, -26); });
  C.save(); C.translate(-26, 0); fillLine(ell(0, 0, 14, 15), '#ffffff', 3.4); shadeIn(ell(0, 0, 14, 15), '#bcd8f2', p => p.ellipse(-2, -10, 16, 9, 0, 0, 7)); for (let i = 0; i < 3; i++) { const a = i * PI / 3 + .3; line([[Math.cos(a) * 8, Math.sin(a) * 8], [-Math.cos(a) * 8, -Math.sin(a) * 8]], 2.8, '#3fa8ec'); } C.restore();
};
TORSO.ice = (c, w, h) => {
  const p = shape(p => { p.moveTo(-w * .74, -18); p.bezierCurveTo(-w * 1.2, h * .2, -w * .92, h * .9, -w * .5, h + 2); p.quadraticCurveTo(0, h + 8, w * .54, h); p.bezierCurveTo(w * 1.04, h * .86, w * 1.22, h * .2, w * .78, -18); p.quadraticCurveTo(0, -30, -w * .74, -18); }); fillLine(p, c.fur); shadeIn(p, c.sh, q => q.rect(-90, -30, 60, 110));
  shadeIn(p, c.belly, q => q.ellipse(w * .4, h * .36, w * .72, h * .66, .04, 0, 7)); shadeIn(p, c.bsh, q => { q.moveTo(-w * .2, -30); q.quadraticCurveTo(w * .2, -2, w * 1.2, -4); q.lineTo(w * 1.2, -40); q.lineTo(-w * .2, -40); });
};
RX.ice = {
  far: c => ({ arm: c.sh, leg: c.fsh }), armC: c => c.fur, armS: c => c.sh, legC: c => c.foot, legS: () => null, sleeve: [11, 15, 9], lw: [13, 11, 8], foot: webFoot,
  hand: (c, q, r, kind, near, ang) => { const C = K.C; C.save(); C.translate(q[0], q[1]); C.rotate(ang); const col = near ? c.fur : c.sh, p = shape(p => { p.moveTo(-9, 9.5); p.quadraticCurveTo(10, 11, 21, 0); p.quadraticCurveTo(10, -9, -9, -9.5); }); C.lineWidth = 9; C.strokeStyle = LINE; C.lineJoin = 'round'; C.stroke(p); fill(p, col); fill(shape(p => p.rect(-12, -8.6, 8, 17.2)), col); if (near) fill(shape(p => { p.moveTo(-6, -7); p.quadraticCurveTo(8, -7, 18, 0); p.quadraticCurveTo(6, -1, -6, -2); }), c.hi, .7); C.restore(); },
  back(c, j, p, T, loc) { if (!T) return; for (const s of [T.s2, T.s1]) { const q = loc(s); tube(q, q.map((_, i) => 6 + i * 1.2), s === T.s1 ? c.cloth : c.csh); const n = q.length - 1; for (let i = 1; i < n; i += 2) line([[q[i][0] - 5, q[i][1] - 4], [q[i][0] + 5, q[i][1] + 4]], 3, '#ffffffaa'); } const h = j.hip, C = K.C; C.save(); C.translate(h[0] - 34, h[1] - 4); C.rotate(-p.ta); fillLine(shape(q => { q.moveTo(6, 12); q.lineTo(-20, -6); q.lineTo(8, -10); q.closePath(); }), c.sh, 4); C.restore(); },
  scarf(c, x, y, r) { const C = K.C; C.save(); C.translate(x, y); C.rotate(r); const s = shape(q => { q.moveTo(-34, 6); q.quadraticCurveTo(0, -12, 38, 4); q.quadraticCurveTo(43, -8, 33, -15); q.quadraticCurveTo(0, -28, -32, -11); q.quadraticCurveTo(-41, -4, -34, 6); }); fillLine(s, c.cloth); shadeIn(s, c.csh, q => { q.moveTo(-44, -7); q.quadraticCurveTo(0, -23, 44, -9); q.lineTo(44, -36); q.lineTo(-44, -36); }); for (const X of [-22, -6, 10, 26]) line([[X, -2 - Math.abs(X) * .06 + 1], [X + 3, -12]], 3, '#ffffffb0'); C.restore(); },
  front(c, j, p) { this.scarf(c, j.neck[0], j.neck[1] + 1, -p.ta); }, bust(c) { this.scarf(c, 0, -46, 0); },
  chains: Ch => ({ s1: new Ch(5, 13, { g: -.5, drag: .9, stiff: .03 }), s2: new Ch(4, 12, { g: -.35, drag: .9, stiff: .03 }) }), go(T, go, bk, nk) { go(T.s1, [nk[0] - 8, nk[1]], PI * .97); go(T.s2, [nk[0] - 6, nk[1] - 5], PI * 1.06); }
};

// ---------- 鈴蘭：花鹿，開花的鹿角和花瓣裙 ----------
const antler = (c, x, y, s, near) => { const C = K.C; C.save(); C.translate(x, y); C.scale(s, 1); const a = [[[0, 0], [-6, 18], [-4, 36], [-14, 54], [-12, 68]], [[-5, 28], [6, 40], [6, 54]], [[-9, 46], [-24, 54], [-28, 64]]], w = near ? '#8a5a3c' : '#64402c'; for (const q of a) line(q, 12, LINE); for (const q of a) line(q, 5.4, w); const fl = near ? ['#ffb3d3', '#ff8fbe', '#fff0f6'] : ['#e58ab0', '#c9729c', '#e8c6d8']; flower(-12, 70, 9, .2, fl[0]); flower(7, 57, 7.5, .9, fl[1]); flower(-29, 65, 7.5, .5, fl[2]); fillLine(ell(-14, 50, 6, 3.2, 2.4), near ? '#7fd06a' : '#4f9a48', 2.4); fillLine(ell(1, 37, 5, 2.8, .6), near ? '#7fd06a' : '#4f9a48', 2.4); C.restore(); };
HEAD.bloom = (c, face, v) => {
  const C = K.C, ear = (x, y, a, near) => { C.save(); C.translate(x, y); C.rotate(a + (v.ear || 0)); const p = shape(p => { p.moveTo(0, -9); p.quadraticCurveTo(-26, -14, -44, 2); p.quadraticCurveTo(-26, 17, 0, 9); p.closePath(); }); fillLine(p, near ? c.fur : c.sh); fill(shape(p => { p.moveTo(-6, -4); p.quadraticCurveTo(-22, -7, -34, 2); p.quadraticCurveTo(-22, 9, -6, 5); p.closePath(); }), '#ffc0c8'); C.restore(); };
  antler(c, 21, 36, -.92, false); C.save(); C.translate(24, 22); C.scale(-1, 1); ear(-4, 0, -.3, false); C.restore();
  const h = shape(p => { p.moveTo(-37, 0); p.bezierCurveTo(-38, 28, -18, 41, 3, 40); p.bezierCurveTo(26, 39, 38, 24, 39, 4); p.quadraticCurveTo(54, -4, 54, -18); p.quadraticCurveTo(52, -34, 30, -35); p.quadraticCurveTo(12, -40, -8, -36); p.bezierCurveTo(-28, -32, -37, -22, -37, 0); }); fillLine(h, c.fur);
  shadeIn(h, c.sh, p => { p.moveTo(-60, -60); p.lineTo(-60, 8); p.bezierCurveTo(-34, -18, -8, -27, 70, -26); p.lineTo(70, -60); }); shadeIn(h, c.belly, p => { p.ellipse(38, -21, 20, 13, .08, 0, 7); }); for (const [x, y, r] of [[-20, 24, 3.4], [-10, 32, 2.8], [-26, 12, 2.8], [3, 34, 2.4]]) fill(ell(x, y, r, r), '#fff6e6'); fill(ell(-3, -13, 8, 5), '#ff9ab0', .75);
  antler(c, -13, 37, 1, true); ear(-30, 16, -.28, true);
  fill(ell(48, -11, 6, 4.4), LINE); fill(ell(46.5, -9.6, 2, 1.2), '#fff9'); eyes(c, face, 9, 33, 4, 1, { lid: c.fur }); line([[-1, 8], [-9, 13]], 3.4, LINE); line([[-1, 3], [-10, 5]], 3, LINE); mouth(face, 38, -22, .74);
  flower(-28, -8, 10, .3, '#ffb3d3', '#ffe27a', 4);
};
TORSO.bloom = (c, w, h) => {
  const C = K.C; for (const [x, a, col] of [[-w * .8, .5, c.ash], [w * .9, -.5, c.ash], [-w * .3, .18, c.acc], [w * .45, -.2, c.acc]]) { C.save(); C.translate(x * .5, 4); C.rotate(a * -1); const q = shape(p => { p.moveTo(-9, 8); p.quadraticCurveTo(-19, -20, 0, -36); p.quadraticCurveTo(19, -20, 9, 8); p.closePath(); }); fillLine(q, col); shadeIn(q, '#ffffff66', p => p.ellipse(3, -14, 4, 16, 0, 0, 7)); C.restore(); }
  const p = shape(p => { p.moveTo(-w * .92, -4); p.quadraticCurveTo(-w * .74, h * .5, -w * .8, h); p.quadraticCurveTo(0, h + 8, w * .8, h - 2); p.quadraticCurveTo(w * .98, h * .5, w * .96, -4); p.quadraticCurveTo(0, -14, -w * .92, -4); }); fillLine(p, c.cloth); shadeIn(p, c.csh, q => q.rect(-60, -30, 44, 100)); const b = shape(q => { q.rect(-w * .96, 6, w * 1.94, 9); }); fillLine(b, '#7fd06a', 2.4); shadeIn(b, '#4f9a48', q => q.rect(-50, 2, 100, 7)); flower(w * .5, 11, 9, .4, '#fff', '#ffe27a', 3.4); line([[-w * .3, h], [w * .2, h * .56], [w * .7, h]], 4, c.acc);
};
RX.bloom = {
  far: c => ({ arm: c.sh, leg: c.sh }), armC: c => c.fur, armS: c => c.sh, legC: c => c.fur, legS: c => c.sh, sleeve: [10, 9.5, 8.5], lw: [15, 11, 8],
  foot: (c, q, r, near) => { const C = K.C; C.save(); C.translate(q[0], q[1] + 10); C.rotate(q[2] || 0); const p = shape(p => { p.moveTo(-9, 11); p.lineTo(8, 11); p.lineTo(19, -9); p.lineTo(-12, -9); p.closePath(); }); fillLine(p, near ? c.foot : c.fsh); line([[7, -9], [5, 2]], 2.4, LINE); const b = shape(p => p.roundRect(-11, 8, 21, 7, 3)); fillLine(b, near ? '#ffd1e4' : '#c98aa8', 2.6); C.restore(); },
  back(c, j, p, T, loc) { if (!T) return; for (const s of [T.r2, T.r1]) { const q = loc(s); tube(q, q.map((_, i) => 4 + i * 1), s === T.r1 ? c.acc : c.ash); } const C = K.C; fillLine(ell(j.hip[0] - 22, j.hip[1] + 6, 9, 7, .5), '#fff3e2', 4); },
  chains: Ch => ({ r1: new Ch(7, 13, { g: -.3, drag: .92, stiff: .025 }), r2: new Ch(6, 13, { g: -.22, drag: .92, stiff: .025 }) }), go(T, go, bk) { go(T.r1, [bk[0] + 4, bk[1] + 8], PI * .98); go(T.r2, [bk[0] + 4, bk[1] + 5], PI * 1.08); }, bust(c) { flower(-6, -46, 16, .2, c.acc); flower(20, -47, 13, .8, '#fff'); }
};

// ---------- 大磐：犀牛，岩石護甲會發光 ----------
const rockFist = (c, q, r, kind, near, ang) => { const C = K.C; C.save(); C.translate(q[0], q[1]); C.rotate(ang); const p = shape(p => { p.moveTo(-14, 17); p.lineTo(6, 22); p.lineTo(22, 14); p.lineTo(25, -5); p.lineTo(17, -19); p.lineTo(-6, -22); p.lineTo(-18, -12); p.closePath(); }); fillLine(p, near ? c.glove : c.gsh); shadeIn(p, near ? c.gsh : '#4c3a2c', q => { q.moveTo(-30, -4); q.lineTo(30, -10); q.lineTo(30, -40); q.lineTo(-30, -40); }); if (near) shadeIn(p, '#d4b48e', q => { q.moveTo(-14, 17); q.lineTo(6, 22); q.lineTo(20, 14); q.lineTo(-8, 10); }); line([[-6, 14], [2, 3], [-4, -6], [5, -16]], 5.4, c.ash); line([[2, 3], [16, 6]], 5.4, c.ash); line([[-6, 14], [2, 3], [-4, -6], [5, -16]], 2.4, '#ffe08a'); line([[2, 3], [16, 6]], 2.4, '#ffe08a'); C.restore(); };
HEAD.stone = (c, face, v) => {
  const C = K.C; for (const [x, y, n, a] of [[18, 40, 0, -.3], [-28, 36, 1, .4]]) { C.save(); C.translate(x, y); C.rotate(a + (v.ear || 0)); const e = shape(p => { p.moveTo(-11, -6); p.quadraticCurveTo(-13, 15, 1, 25); p.quadraticCurveTo(13, 13, 11, -6); p.closePath(); }); fillLine(e, n ? c.fur : c.sh); fill(ell(0, 6, 5, 9), '#d8a0a4'); C.restore(); }
  const h2 = shape(p => { p.moveTo(24, 20); p.quadraticCurveTo(31, 40, 27, 50); p.quadraticCurveTo(44, 36, 44, 14); p.closePath(); }); fillLine(h2, '#e9dcc4', 4); shadeIn(h2, '#b89c78', p => p.rect(20, 6, 30, 16));
  const h = shape(p => { p.moveTo(-46, -4); p.bezierCurveTo(-48, 30, -26, 45, 0, 43); p.bezierCurveTo(22, 41, 34, 28, 42, 17); p.quadraticCurveTo(66, 12, 70, -8); p.quadraticCurveTo(70, -34, 42, -39); p.quadraticCurveTo(10, -46, -14, -41); p.bezierCurveTo(-38, -36, -46, -24, -46, -4); }); fillLine(h, c.fur);
  shadeIn(h, c.sh, p => { p.moveTo(-60, -60); p.lineTo(-60, 6); p.bezierCurveTo(-36, -22, -10, -30, 80, -27); p.lineTo(80, -60); }); shadeIn(h, c.hi, p => p.ellipse(-4, 40, 28, 9, .05, 0, 7)); shadeIn(h, '#b9b0c4', p => p.ellipse(56, -8, 20, 15, .1, 0, 7));
  const h1 = shape(p => { p.moveTo(42, 8); p.quadraticCurveTo(56, 34, 74, 66); p.quadraticCurveTo(78, 28, 68, -2); p.quadraticCurveTo(54, -2, 42, 8); }); fillLine(h1, '#fff0d4'); shadeIn(h1, '#c9a878', p => { p.moveTo(36, 0); p.quadraticCurveTo(56, 16, 80, 8); p.lineTo(80, -20); p.lineTo(36, -20); }); line([[48, 14], [69, 10]], 2.4, '#a8855a');
  fill(ell(63, -13, 3.8, 3), LINE); eyes(c, face, 9, 31, 4, .82, { fierce: 1 }); mouth(face, 48, -26, .95);
  const b = shape(p => { p.moveTo(-42, 14); p.lineTo(-30, 36); p.lineTo(-4, 44); p.lineTo(16, 40); p.lineTo(30, 24); p.lineTo(8, 20); p.lineTo(-14, 24); p.closePath(); }); fillLine(b, c.glove, 3.4); shadeIn(b, c.gsh, p => { p.moveTo(-46, 10); p.lineTo(-20, 27); p.lineTo(34, 27); p.lineTo(34, 4); p.lineTo(-46, 4); }); line([[-26, 30], [-14, 32], [-8, 40]], 4.4, c.ash); line([[-26, 30], [-14, 32], [-8, 40]], 2, '#ffe08a'); line([[8, 38], [14, 30]], 2, '#ffe08a');
};
TORSO.stone = (c, w, h) => {
  const p = shape(p => { p.moveTo(-w * .86, -12); p.quadraticCurveTo(-w * 1.14, h * .45, -w * .8, h); p.quadraticCurveTo(0, h + 12, w * .78, h - 2); p.quadraticCurveTo(w * 1.18, h * .4, w * .9, -12); p.quadraticCurveTo(0, -24, -w * .86, -12); }); fillLine(p, c.fur); shadeIn(p, c.sh, q => q.rect(-90, -30, 58, 110)); shadeIn(p, c.belly, q => q.ellipse(w * .36, h * .22, w * .62, h * .4, 0, 0, 7));
  const a = shape(q => { q.moveTo(-w * .8, h * .52); q.lineTo(-w * .72, h + 2); q.lineTo(w * .1, h + 8); q.lineTo(w * .78, h - 2); q.lineTo(w * .98, h * .5); q.lineTo(w * .4, h * .34); q.lineTo(-w * .2, h * .4); q.closePath(); }); fillLine(a, c.glove, 3.4); shadeIn(a, c.gsh, q => { q.moveTo(-90, h * .2); q.lineTo(-90, h * .7); q.lineTo(0, h * .58); q.lineTo(90, h * .66); q.lineTo(90, 0); });
  const d = shape(q => { q.moveTo(w * .32, h * .84); q.lineTo(w * .52, h * .64); q.lineTo(w * .32, h * .46); q.lineTo(w * .12, h * .64); q.closePath(); }); fillLine(d, c.acc, 3); shadeIn(d, '#fff0a8', q => q.ellipse(w * .28, h * .7, 5, 7, 0, 0, 7)); line([[-w * .4, h * .9], [-w * .22, h * .7], [w * .08, h * .66]], 2.4, '#ffe08a');
  const g = shape(q => { q.moveTo(-w * .96, 10); q.quadraticCurveTo(0, 0, w * 1.02, 10); q.lineTo(w * .8, -26); q.lineTo(w * .3, -18); q.lineTo(-w * .1, -28); q.lineTo(-w * .5, -18); q.lineTo(-w * .92, -24); q.closePath(); }); fillLine(g, c.cloth); shadeIn(g, c.csh, q => q.rect(-90, -44, 180, 28)); const b = shape(q => { q.moveTo(-w * .98, 12); q.quadraticCurveTo(0, 2, w * 1.03, 12); q.lineTo(w * 1.03, 2); q.quadraticCurveTo(0, -8, -w * .98, 2); q.closePath(); }); fillLine(b, c.acc, 2.8); shadeIn(b, c.ash, q => q.rect(-90, -10, 180, 10));
};
RX.stone = {
  far: c => ({ arm: c.sh, leg: c.sh }), armC: c => c.fur, armS: c => c.sh, legC: c => c.fur, legS: c => c.sh, hand: rockFist, sleeve: [20, 19, 17],
  back(c, j, p, T, loc) { if (!T) return; const q = loc(T.tail); tube(q, [5, 4, 3.4, 5], c.fur); },
  pad(c, x, y, s) { const C = K.C; C.save(); C.translate(x, y); C.scale(s, s); const p = shape(p => { p.moveTo(-28, -8); p.lineTo(-24, 14); p.lineTo(-6, 25); p.lineTo(15, 20); p.lineTo(27, 3); p.lineTo(20, -13); p.lineTo(-10, -17); p.closePath(); }); fillLine(p, c.glove); shadeIn(p, c.gsh, q => { q.moveTo(-40, 2); q.lineTo(40, -4); q.lineTo(40, -30); q.lineTo(-40, -30); }); shadeIn(p, '#d4b48e', q => { q.moveTo(-24, 14); q.lineTo(-6, 25); q.lineTo(15, 20); q.lineTo(-4, 13); }); line([[-14, 10], [-2, 4], [2, -8]], 4.6, c.ash); line([[-14, 10], [-2, 4], [2, -8]], 2.1, '#ffe08a'); C.restore(); },
  front(c, j) { this.pad(c, j.sN[0] - 4, j.sN[1] + 10, 1); }, chains: Ch => ({ tail: new Ch(3, 12, { g: -.3, stiff: .14, drag: .84 }) }), go(T, go, bk) { go(T.tail, [bk[0] - 4, bk[1] + 8], PI * 1.15); }, bust(c) { this.pad(c, -30, -50, 1.05); }
};

// ---------- 曜曜：貓頭鷹星象師，帽子和星圖披風 ----------
HEAD.star = (c, face) => {
  const C = K.C; for (const [x, y, a, n] of [[25, 32, -.5, 0], [-22, 34, .42, 1]]) { C.save(); C.translate(x, y); C.rotate(a); fillLine(shape(p => { p.moveTo(-10, -8); p.quadraticCurveTo(-8, 14, 2, 28); p.quadraticCurveTo(12, 12, 11, -8); p.closePath(); }), n ? c.fur : c.sh); C.restore(); }
  const h = shape(p => { p.moveTo(-45, -4); p.bezierCurveTo(-47, 28, -24, 43, 4, 42); p.bezierCurveTo(33, 41, 48, 24, 47, -4); p.bezierCurveTo(47, -26, 32, -39, 6, -40); p.bezierCurveTo(-26, -40, -44, -28, -45, -4); }); fillLine(h, c.fur); shadeIn(h, c.sh, p => { p.moveTo(-60, -60); p.lineTo(-60, 8); p.bezierCurveTo(-36, -20, -10, -30, 60, -28); p.lineTo(60, -60); });
  shadeIn(h, c.belly, p => { p.ellipse(9, 0, 22, 25, 0, 0, 7); p.ellipse(38, 1, 16, 24, 0, 0, 7); }); shadeIn(h, c.bsh, p => { p.moveTo(-14, -40); p.quadraticCurveTo(10, -14, 60, -18); p.lineTo(60, -50); }); eyes({ ...c, fur: c.belly }, face, 10, 37, 2, 1.2, { lid: c.belly }); const b = shape(p => { p.moveTo(20, -7); p.quadraticCurveTo(28, -2, 34, -7); p.quadraticCurveTo(32, -20, 26, -25); p.quadraticCurveTo(20, -18, 20, -7); }); fillLine(b, '#ffb23a', 3); shadeIn(b, '#d9851a', p => p.rect(14, -30, 9, 30)); if (face === 'a' || face === 'w' || face === 'h' || face === 'k') fillLine(shape(p => { p.moveTo(22, -24); p.quadraticCurveTo(27, -34, 32, -23); p.closePath(); }), '#a8244a', 2.4);
  // 尖帽
  const hat = shape(p => { p.moveTo(-30, 28); p.quadraticCurveTo(-24, 58, -20, 74); p.quadraticCurveTo(-30, 90, -50, 88); p.quadraticCurveTo(-22, 104, -2, 82); p.quadraticCurveTo(20, 56, 33, 27); p.closePath(); }); fillLine(hat, c.cloth); shadeIn(hat, c.csh, p => { p.moveTo(-60, 20); p.lineTo(-60, 110); p.lineTo(-24, 90); p.quadraticCurveTo(-12, 60, -14, 20); }); for (const [x, y, r] of [[6, 58, 5], [-6, 76, 3.6], [16, 42, 3.2]]) fill(star(x, y, r, 5, .45, 1.57), '#ffe38a');
  const br = shape(p => { p.moveTo(-56, 24); p.quadraticCurveTo(-20, 44, 30, 36); p.quadraticCurveTo(58, 32, 60, 22); p.quadraticCurveTo(30, 16, -4, 20); p.quadraticCurveTo(-38, 22, -56, 24); }); fillLine(br, c.cloth); shadeIn(br, c.acc, p => { p.moveTo(-58, 27); p.quadraticCurveTo(0, 20, 62, 25); p.lineTo(62, 14); p.lineTo(-58, 14); }); fillLine(star(2, 36, 11, 5, .48, 1.57), '#ffe38a', 3);
};
TORSO.star = (c, w, h) => {
  const p = shape(p => { p.moveTo(-w * 1.02, -16); p.quadraticCurveTo(-w * 1.02, h * .5, -w * .72, h); p.quadraticCurveTo(0, h + 8, w * .76, h - 2); p.quadraticCurveTo(w * 1.12, h * .5, w * 1.04, -16); p.quadraticCurveTo(0, -30, -w * 1.02, -16); }); fillLine(p, c.cloth); shadeIn(p, c.csh, q => q.rect(-80, -40, 58, 120)); shadeIn(p, c.belly, q => { q.moveTo(w * .02, h + 10); q.quadraticCurveTo(w * .1, h * .3, w * .5, -4); q.quadraticCurveTo(w * .96, h * .4, w * .84, h + 10); }); const C = K.C; C.save(); C.clip(p); for (const [x, y] of [[w * .4, h * .74], [w * .62, h * .74], [w * .4, h * .5], [w * .64, h * .5], [w * .52, h * .28]]) line([[x - 5, y + 2], [x, y - 4], [x + 5, y + 2]], 2.6, c.bsh); C.restore(); for (const [x, y, r] of [[-w * .4, h * .3, 4], [-w * .62, 0, 3], [-w * .16, -6, 3.4], [-w * .5, h * .7, 2.6]]) fill(star(x, y, r, 5, .45, 1.57), '#ffe38a'); line([[-w * 1, -14], [0, -26], [w * 1.02, -14]], 5, c.acc);
};
RX.star = {
  float: (f, t) => f.air || ['down', 'wake', 'launch', 'cine', 'thrown', 'throwing', 'block', 'hit', 'crouch', 'jsq', 'land', 'super', 'intro'].includes(f.st) ? 0 : 8 + 4 * Math.sin(t * .07 + f.i),
  far: c => ({ arm: c.sh, leg: c.fsh }), armC: c => c.fur, armS: c => c.sh, legC: c => c.foot, legS: () => null, sleeve: [13, 15, 11], lw: [10, 7, 5.5], foot: webFoot,
  hand: (c, q, r, kind, near, ang) => { const C = K.C; C.save(); C.translate(q[0], q[1]); C.rotate(ang); const col = near ? c.fur : c.sh, n = kind === 'palm' ? 1.35 : 1; for (const [a, l] of [[-.62 * n, 27], [-.2 * n, 33], [.22 * n, 32], [.62 * n, 25]]) { C.save(); C.rotate(a); fillLine(ell(l * .5, 0, l * .62, 6.6), col, 3.4); C.restore(); } for (const [a, l] of [[-.62 * n, 27], [-.2 * n, 33], [.22 * n, 32], [.62 * n, 25]]) { C.save(); C.rotate(a); fill(ell(l * .42, 0, l * .54, 5.6), col); fill(ell(l * .86, 0, 6, 3.6), near ? c.hi : c.fur); C.restore(); } fill(ell(-3, 0, 10, 11), col); C.restore(); },
  back(c, j, p, T, loc) { // 披風：兩條鏈之間鋪成一面星圖
    if (!T) return; const C = K.C, a = loc(T.c1), b = loc(T.c2), q = shape(q => { q.moveTo(j.sF[0], j.sF[1] + 6); q.lineTo(...a[0]); for (let i = 1; i < a.length; i++) q.lineTo(...a[i]); const e = a[a.length - 1], g = b[b.length - 1]; q.quadraticCurveTo((e[0] + g[0]) / 2 - 8, Math.min(e[1], g[1]) - 10, ...g); for (let i = b.length - 2; i >= 0; i--) q.lineTo(...b[i]); q.closePath(); }); fillLine(q, '#3a2a86'); C.save(); C.clip(q); const m = a[2], k = b[2]; fill(ell((m[0] + k[0]) / 2, (m[1] + k[1]) / 2, 34, 44), '#6b3fc0', .8); fill(ell((m[0] + k[0]) / 2 + 6, (m[1] + k[1]) / 2 - 10, 18, 26), '#c46be0', .55); for (let i = 0; i < 9; i++) { const u = (i * .37) % 1, v = (i * .61) % 1, z = 1 + v * (a.length - 2), n = Math.floor(z), A = a[n], B = b[Math.min(n, b.length - 1)]; fill(star(lerp(A[0], B[0], u), lerp(A[1], B[1], u), 2.4 + i % 3 * 1.5, 4, .3, 0), '#fff2b8'); } C.restore(); line(a, 3.4, c.acc); },
  chains: Ch => ({ c1: new Ch(5, 19, { g: -.42, drag: .9, stiff: .035 }), c2: new Ch(4, 19, { g: -.6, drag: .88, stiff: .06 }) }), go(T, go, bk, nk) { go(T.c1, [nk[0] - 6, nk[1]], PI * 1.16); go(T.c2, [nk[0] + 12, nk[1] - 4], PI * 1.44); },
  front(c, j, p) { const C = K.C; C.save(); C.translate(j.neck[0] + 4, j.neck[1] - 6); C.rotate(-p.ta); fillLine(star(0, 0, 12, 5, .5, 1.57), c.acc, 3); fill(ell(0, 0, 4, 4), '#7ff0ff'); C.restore(); }, bust(c) { fillLine(shape(p => { p.moveTo(-44, -34); p.quadraticCurveTo(0, -50, 44, -34); p.lineTo(50, -70); p.lineTo(-52, -70); p.closePath(); }), c.cloth); fillLine(star(6, -48, 10, 5, .5, 1.57), c.acc, 3); }
};

// ---------- 苔哥：變色龍，紫背心、肩上長蘑菇 ----------
const shroom = (x, y, s, a, col, d) => { const C = K.C; C.save(); C.translate(x, y); C.rotate(a); C.scale(s, s); fillLine(shape(p => p.roundRect(-4, -2, 8, 16, 3)), '#f4ecd0', 3.4); const q = shape(p => { p.moveTo(-15, 11); p.quadraticCurveTo(-13, 29, 0, 29); p.quadraticCurveTo(13, 29, 15, 11); p.quadraticCurveTo(0, 5, -15, 11); }); fillLine(q, col, 3.6); for (const [X, Y, r] of [[-6, 17, 2.8], [2, 23, 3], [8, 15, 2.4]]) fill(ell(X, Y, r, r), d || '#fff'); C.restore(); };
HEAD.venom = (c, face) => {
  const C = K.C, cs = shape(p => { p.moveTo(-14, 30); p.quadraticCurveTo(-34, 46, -56, 40); p.quadraticCurveTo(-50, 12, -40, -14); p.lineTo(-6, 6); p.closePath(); }); fillLine(cs, c.acc); shadeIn(cs, c.ash, p => { p.moveTo(-70, -30); p.lineTo(-60, 24); p.quadraticCurveTo(-36, 14, -10, 8); p.lineTo(-10, -30); }); line([[-48, 34], [-38, 14]], 3, c.ash); line([[-36, 36], [-28, 18]], 3, c.ash);
  const far = ell(37, 17, 14, 15); fillLine(far, c.sh);
  const h = shape(p => { p.moveTo(-41, -6); p.bezierCurveTo(-40, 18, -26, 32, -6, 34); p.quadraticCurveTo(24, 36, 40, 16); p.quadraticCurveTo(62, 6, 62, -8); p.quadraticCurveTo(60, -30, 34, -36); p.quadraticCurveTo(8, -42, -14, -38); p.bezierCurveTo(-34, -33, -42, -22, -41, -6); }); fillLine(h, c.fur); shadeIn(h, c.belly, p => { p.moveTo(-50, -20); p.quadraticCurveTo(0, -24, 70, -13); p.lineTo(70, -60); p.lineTo(-50, -60); }); shadeIn(h, c.bsh, p => { p.moveTo(-50, -31); p.quadraticCurveTo(0, -35, 70, -29); p.lineTo(70, -60); p.lineTo(-50, -60); }); shadeIn(h, c.sh, p => { p.moveTo(-50, 40); p.lineTo(-50, -14); p.quadraticCurveTo(-32, -10, -26, 40); }); shadeIn(h, c.hi, p => p.ellipse(14, 29, 24, 6, -.2, 0, 7));
  for (const [x, y] of [[-20, 6], [-26, -6], [-14, 18]]) fill(ell(x, y, 4, 3), c.acc, .9); fill(ell(56, 0, 2, 1.8), LINE);
  // 轉來轉去的眼睛
  const e = ell(11, 11, 21, 21); fillLine(e, c.fur, 4); shadeIn(e, c.sh, p => p.ellipse(6, -6, 24, 13, .3, 0, 7)); C.strokeStyle = c.sh; C.lineWidth = 2.6; C.beginPath(); C.arc(11, 11, 15.5, 0, 7); C.stroke(); eyes(c, face, 13, 41, 11, .92, { slit: 0, lid: c.fur });
  // 大嘴
  C.strokeStyle = LINE; C.lineWidth = 3.4; C.lineCap = 'round'; if (face === 'a' || face === 'w') { const m = shape(p => { p.moveTo(-2, -15); p.quadraticCurveTo(28, -18, 58, -10); p.quadraticCurveTo(48, -34, 24, -35); p.quadraticCurveTo(4, -34, -2, -15); }); fill(m, '#5b1238'); C.save(); C.clip(m); fill(ell(26, -33, 20, 9), '#ff6f9e'); C.restore(); C.stroke(m); } else if (face === 'h' || face === 'b') { C.beginPath(); C.moveTo(0, -18); C.lineTo(10, -14); C.lineTo(20, -20); C.lineTo(30, -14); C.lineTo(42, -19); C.lineTo(56, -11); C.stroke(); } else { C.beginPath(); C.moveTo(-6, -13); C.quadraticCurveTo(24, -24, 58, -11); C.stroke(); }
};
TORSO.venom = (c, w, h) => {
  const p = shape(p => { p.moveTo(-w * .88, -14); p.quadraticCurveTo(-w * 1.02, h * .5, -w * .8, h); p.quadraticCurveTo(0, h + 8, w * .8, h - 2); p.quadraticCurveTo(w * 1.12, h * .5, w * .92, -14); p.quadraticCurveTo(0, -24, -w * .88, -14); }); fillLine(p, c.fur); shadeIn(p, c.belly, q => q.ellipse(w * .5, h * .4, w * .52, h * .7, 0, 0, 7)); const C = K.C; C.save(); C.clip(p); for (const y of [2, 12, 22, 32]) line([[w * .16, y], [w * .96, y + 2]], 2.4, c.bsh); C.restore();
  const v = shape(q => { q.moveTo(-w * 1.12, -8); q.lineTo(-w * .86, h + 4); q.lineTo(w * .06, h + 4); q.quadraticCurveTo(w * .2, h * .4, -w * .04, -12); q.closePath(); }); C.save(); C.clip(p); fillLine(v, c.cloth, 3); C.restore(); shadeIn(p, '#0002', q => q.rect(-60, -30, 38, 100)); const b = shape(q => { q.moveTo(-w * .98, 4); q.quadraticCurveTo(0, -4, w * 1.02, 4); q.lineTo(w, -7); q.quadraticCurveTo(0, -15, -w * .96, -7); q.closePath(); }); fillLine(b, '#7a4a26', 2.6); for (const [x, col] of [[-w * .5, '#ff6fd0'], [0, '#7dffcf'], [w * .5, '#ffd84a']]) { fillLine(shape(q => q.roundRect(x - 4.5, -14, 9, 15, 3)), col, 2.6); fill(ell(x - 1.4, -5, 1.6, 3.6), '#fff', .8); }
};
RX.venom = {
  far: c => ({ arm: c.sh, leg: c.sh }), armC: c => c.fur, armS: c => c.sh, legC: c => c.fur, legS: c => c.sh, sleeve: [11, 10, 9], lw: [16, 12, 9],
  back(c, j, p, T, loc) { if (!T) return; const C = K.C, q = loc(T.tail), w = [12, 12, 11.5, 11, 10, 9, 8, 7, 6, 5, 4]; tube(q, q.map((_, i) => w[i] || 4), c.fur); for (let i = 1; i < q.length - 1; i++) { const a = q[i], b = q[i + 1], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, r = (w[i] || 4) - 2.2; line([[a[0] - dy / l * r, a[1] + dx / l * r], [a[0] + dy / l * r * .3, a[1] - dx / l * r * .3]], 5, i % 2 ? c.acc : c.sh, 'butt'); } },
  front(c, j, p) { shroom(j.sN[0] - 8, j.sN[1] + 6, .95, .35, '#ff5fae'); shroom(j.sN[0] + 8, j.sN[1] + 8, .66, -.2, '#58e6d0'); }, bust() { shroom(-30, -52, 1.1, .3, '#ff5fae'); shroom(-8, -50, .8, -.1, '#58e6d0'); },
  chains: Ch => ({ tail: new Ch(10, 17, { g: .04, stiff: .36, curl: -6.6, drag: .7 }) }), go(T, go, bk) { go(T.tail, [bk[0] + 2, bk[1] - 4], PI * 1.3); }
};
})(typeof globalThis !== 'undefined' ? globalThis : this);

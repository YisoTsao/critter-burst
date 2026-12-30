// 外形（上）：燼牙、望舒、玄穹、無明、霆曉。座標 y 往上、面向右；頭以臉的中心為原點，身體以髖部為原點。
// 全部用程式繪製，沒有使用圖像模型。
(function (root) {
const G = root.G, K = G.RK, { LINE, PI, lerp, clamp, fillLine, shape, ell, tube, star, eyes, mouth, sm, fill, ln, part, tone, pt, band, cloth, HEAD, TORSO, BODY, PAL, ALT, RX } = K;
const sin = Math.sin, cos = Math.cos, ctx = () => K.C;
// ---------- 共用 ----------
// 練過的軀幹：skin 底色、sh 暗面、hi 亮面、line 肌肉線
K.trunk = (w, h, skin, sh, hi, o) => {
  o = o || {}; const n = o.waist || .62, p = part([[-w * n, -14, 1], [-w * n * 1.02, h * .22], [-w * .98, h * .66], [-w * .86, h * .94], [0, h + 5], [w * .84, h * .94], [w * 1.02, h * .64], [w * n * 1.08, h * .2], [w * n, -14, 1]], skin);
  tone(p, sh, [[-w * 1.4, -20], [-w * .3, -20], [-w * .22, h * .3], [-w * .5, h * .62], [-w * .4, h * 1.2], [-w * 1.4, h * 1.2]]);
  if (hi) { tone(p, hi, [[w * .02, h * .52], [w * .1, h * .8], [w * .5, h * .86], [w * .86, h * .7], [w * .7, h * .5], [w * .34, h * .44]]); tone(p, hi, [[w * .1, h * .34], [w * .5, h * .34], [w * .46, -4], [w * .12, -4]]); }
  if (o.line !== 0) { const C = K.C; C.save(); C.clip(p); const l = o.line || sh; ln([[-w * .5, h * .5], [-w * .1, h * .42], [w * .22, h * .5], [w * .55, h * .42], [w * .98, h * .52]], 3, l); ln([[w * .22, h * .88], [w * .2, h * .5], [w * .3, h * .1], [w * .28, -10]], 2.6, l); for (const y of [.3, .16, .02]) ln([[-w * .02, h * y], [w * .28, h * y - 2], [w * .58, h * y]], 2.2, l); C.restore(); } return p;
};
// 毛茸茸的尾巴：外框、底色、尾尖
K.tail = (q, w, col, tip, n) => { const p = tube(q, w, col); if (tip) { const C = K.C, e = q[q.length - 1], m = q[q.length - n]; C.save(); C.clip(p); fill(ell(e[0], e[1], Math.hypot(e[0] - m[0], e[1] - m[1]) * 1.1 + 4, Math.hypot(e[0] - m[0], e[1] - m[1]) * 1.1 + 4), tip); C.restore(); } };
const glow = (col, b, fn) => { const C = K.C; C.save(); C.shadowColor = col; C.shadowBlur = b; fn(); C.restore(); };
K.glow = glow;

// ---------- 燼牙：橘貓。燒焦的短大衣、火一樣的鬃毛、纏滿繃帶的雙手 ----------
BODY.fire = { ar: 12.5, al: 34, leg: 35, lr: 15.5, tw: 29, th: 58, hs: .72, nk: 24, hand: 11.5, foot: 16, hip: 1.24 };
PAL.fire = { fur: '#ee7a22', sh: '#9c3a12', hi: '#ffb04e', belly: '#ffe3bd', bsh: '#d79a68', cloth: '#33202f', csh: '#190d1a', acc: '#ff3524', ash: '#94101f', eye: '#ffcf2e', glove: '#ee7a22', gsh: '#9c3a12', foot: '#ee7a22', fsh: '#8c3310', claw: '#fff4e0', wrap: '#efe2cf', wsh: '#a8937f' };
ALT.fire = { fur: '#5d6179', sh: '#33364a', hi: '#9298b4', belly: '#dfe3f2', bsh: '#9aa0ba', cloth: '#5a1626', csh: '#300812', acc: '#4aa8ff', ash: '#1b4fa0', eye: '#7de0ff', glove: '#5d6179', gsh: '#33364a', foot: '#5d6179', fsh: '#2f3244' };
HEAD.fire = (c, face, v) => {
  const C = ctx(), e = v.ear || 0, m = part([[16, 40, 1], [4, 68, 1], [-8, 48], [-26, 72, 1], [-32, 46], [-58, 60, 1], [-50, 32], [-80, 30, 1], [-56, 10], [-78, -8, 1], [-50, -14], [-60, -34, 1], [-30, -30], [0, 0, 1]], c.ash); tone(m, c.acc, [[20, 60], [4, 72], [-6, 52], [-26, 76], [-30, 50], [-58, 64], [-46, 36], [-40, 20], [-10, 30]]);
  const ear = (x, y, a, near) => { C.save(); C.translate(x, y); C.rotate(a + e); const p = part(near ? [[-17, -8, 1], [-12, 18], [-2, 38, 1], [3, 24, 1], [9, 26, 1], [17, -6, 1]] : [[-15, -8, 1], [-8, 18], [3, 36, 1], [12, 16], [15, -6, 1]], near ? c.fur : c.sh); tone(p, '#7a1f2a', [[-8, -4], [-5, 14], [0, 26], [8, 14], [9, -4]]); C.restore(); };
  ear(24, 28, -.34, false); ear(-17, 30, .3, true);
  const h = part([[-36, 10], [-28, 32], [0, 41], [28, 34], [41, 14], [45, -4], [48, -16], [36, -31], [14, -38], [-8, -35], [-22, -28, 1], [-42, -30, 1], [-35, -14, 1], [-50, -8, 1], [-38, 2, 1]], c.fur);
  tone(h, c.sh, [[-70, -60], [-70, 12], [-34, 12], [-28, -12], [0, -28], [60, -30], [60, -60]]); tone(h, c.hi, [[-20, 30], [0, 48], [36, 40], [34, 28], [4, 32]]); tone(h, c.belly, [[14, -12], [28, -6], [52, -8], [56, -40], [14, -46], [6, -28]]);
  for (const q of [[[4, 40], [6, 24]], [[16, 38], [17, 26]], [[-8, 38], [-4, 26]], [[-38, 2], [-22, 2]], [[-36, -12], [-20, -10]]]) ln(q, 5, c.sh);
  eyes(c, face, 9, 34, 6, 1, { slit: 1, brow: c.sh }); ln([[-4, 26], [6, 8], [2, -10]], 3.2, '#ffd9c4'); fill(sm([[30, -7, 1], [42, -6, 1], [37, -13, 1]]), '#3a1018'); mouth(face, 31, -20, .92); ln([[12, -14], [-8, -10]], 1.8); ln([[13, -19], [-7, -21]], 1.8);
  const b = part([[-20, 34, 1], [-10, 52], [10, 50], [30, 40], [40, 22, 1], [28, 27], [24, 16, 1], [14, 28], [4, 18, 1], [-4, 30], [-20, 20, 1]], c.acc, 3.4); tone(b, '#ff8a2a', [[-20, 40], [0, 58], [30, 48], [36, 36], [10, 40]]);
};
TORSO.fire = (c, w, h) => {
  const C = ctx(), p = K.trunk(w, h, c.fur, c.sh, c.belly, { line: c.bsh }); // 敞開的短大衣
  const co = part([[-w * 1.08, h * .98], [-w * .2, h * 1.08], [-w * .06, h * .6], [-w * .22, h * .1], [-w * .34, -12, 1], [-w * .92, -16, 1], [-w * .86, h * .3]], c.cloth); tone(co, c.csh, [[-w * 1.4, h * 1.2], [-w * .7, h * 1.1], [-w * .6, h * .4], [-w * .66, -30], [-w * 1.4, -30]]); ln([[-w * .14, h * 1.02], [-w * .08, h * .6], [-w * .24, h * .08]], 3, c.acc);
  part([[w * .72, h * .98], [w * 1.08, h * .8], [w * .98, h * .3], [w * .82, -10, 1], [w * .62, -10, 1], [w * .7, h * .3], [w * .86, h * .62]], c.csh); ln([[-w * .2, h * .92], [w * .1, h * .74], [w * .34, h * .64]], 2.4, c.sh);
  fillLine(shape(q => q.rect(-w * .72, -12, w * 1.44, 12)), c.acc, 3); tone(shape(q => q.rect(-w * .72, -12, w * 1.44, 12)), c.ash, [[-w, -20], [w, -20], [w, -7], [-w, -7]]); fillLine(shape(q => q.rect(w * .1, -14, 13, 16)), '#e8b64a', 2.6);
};
const wrap = (c, a, b, t0, t1, w0, w1) => { band(a, b, t0, t1, w0, w1, c.wrap, c.wsh); const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1; for (let i = 1; i < 4; i++) { const t = lerp(t0, t1, i / 4), w = lerp(w0, w1, i / 4) - 1, q = pt(a, b, t); ln([[q[0] - dy / l * w, q[1] + dx / l * w], [q[0] + dy / l * w - dx / l * 4, q[1] - dx / l * w - dy / l * 4]], 2, c.wsh); } };
K.wrap = wrap;
RX.fire = {
  far: c => ({ arm: c.sh, leg: c.csh }), armC: c => c.fur, armS: c => c.sh, legC: c => c.cloth, legS: c => c.csh, lw: [16, 18, 15, 16, 10],
  arm(c, s, e, h, near) { wrap(near ? c : { ...c, wrap: c.wsh, wsh: '#6b5a50' }, e, h, .22, .86, 11, 8.6); band(s, e, -.1, .34, 15, 13.5, near ? c.cloth : c.csh, near ? c.csh : null); if (near) ln([pt(s, e, .4), pt(s, e, .4)], 0.1, c.acc); },
  leg(c, a, k, q, near) { wrap(near ? c : { ...c, wrap: c.wsh, wsh: '#6b5a50' }, k, q, .56, 1, 10, 8); },
  back(c, j, p, T, loc) { K.tail(loc(T.tail), [6, 6.4, 6.6, 6.6, 7, 6], c.fur, c.belly, 2); cloth(loc(T.c1), loc(T.c2), c.csh, c.ash); for (const s of [T.s2, T.s1]) { const q = loc(s); tube(q, q.map((_, i) => 5.5 + i * 1.1 - (i === q.length - 1 ? 5 : 0)), s === T.s1 ? c.acc : c.ash); } },
  front(c, j, p) { const C = ctx(); C.save(); C.translate(j.neck[0], j.neck[1] + 1); C.rotate(-p.ta); const s = part([[-23, 5], [-4, -4], [14, -3], [25, 5], [24, -8], [12, -17], [-8, -17], [-26, -8]], c.acc, 3.6); tone(s, c.ash, [[-30, -6], [0, -13], [30, -6], [30, -26], [-30, -26]]); C.restore(); },
  bust(c) { part([[-60, -96, 1], [-64, -58], [-30, -34], [34, -36], [66, -58], [64, -96, 1]], c.cloth); part([[-8, -96, 1], [2, -44], [26, -40], [42, -60], [36, -96, 1]], c.fur); }, bust2(c) { const s = part([[-40, -26], [-8, -40], [28, -38], [44, -26], [44, -46], [18, -60], [-20, -60], [-46, -44]], c.acc); tone(s, c.ash, [[-50, -46], [0, -52], [50, -44], [50, -70], [-50, -70]]); },
  chains: Ch => ({ tail: new Ch(5, 15, { g: .1, stiff: .2, curl: -1.6, drag: .8 }), s1: new Ch(7, 13, { g: -.5, drag: .91, stiff: .03 }), s2: new Ch(5, 13, { g: -.4, drag: .9, stiff: .03 }), c1: new Ch(4, 14, { g: -.7, drag: .84, stiff: .1 }), c2: new Ch(4, 15, { g: -.55, drag: .86, stiff: .08 }) }),
  go(T, go, bk, nk, hd, j) { go(T.tail, bk, PI * .92); go(T.s1, nk, PI * .97); go(T.s2, [nk[0], nk[1] - 5], PI * 1.06); go(T.c1, [j.hip[0] + 2, j.hip[1] - 4], PI * 1.42); go(T.c2, [j.hip[0] - j.b.tw * .8, j.hip[1] + 4], PI * 1.3); }
};

// ---------- 望舒：月兔。銀白長禮服、月輪、垂到腰的耳朵與金環 ----------
BODY.light = { ar: 10, al: 34, leg: 36, lr: 13, tw: 24, th: 57, hs: .68, nk: 23, hand: 10, foot: 14, hip: 1.24 };
PAL.light = { fur: '#fbf8ff', sh: '#a9a0d4', hi: '#ffffff', belly: '#ffffff', bsh: '#d0c8ec', cloth: '#fffaf0', csh: '#c9b9d8', acc: '#f3bb3a', ash: '#a86a14', eye: '#6fa8ff', glove: '#fbf8ff', gsh: '#a9a0d4', foot: '#f3bb3a', fsh: '#a86a14', sash: '#3d4fc4', ssh: '#232c7c' };
ALT.light = { fur: '#3a3350', sh: '#1f1a33', hi: '#6a5f92', cloth: '#2c2350', csh: '#17112e', glove: '#3a3350', gsh: '#1f1a33', acc: '#ff7a9c', ash: '#a82b52', eye: '#ff8fb0', sash: '#c22f56', ssh: '#701631', foot: '#ff7a9c', fsh: '#a82b52', belly: '#3a3350' };
HEAD.light = (c, face) => {
  const C = ctx(), m = part([[10, 44], [-24, 44], [-44, 20], [-46, -10], [-54, -40, 1], [-34, -32], [-28, -50, 1], [-10, -30], [10, 0]], c.sh);
  const h = part([[-32, 8], [-24, 32], [4, 40], [30, 32], [40, 10], [42, -8], [38, -24], [22, -36], [4, -36], [-18, -28], [-30, -10]], c.fur); tone(h, c.sh, [[-60, -50], [-60, 14], [-28, 10], [-20, -14], [6, -30], [40, -32], [40, -60]]);
  fill(ell(2, -14, 8, 4), '#ff9ab833'); eyes(c, face, 8, 32, 2, .96, { glow: '#bcd4ff', brow: c.sh }); ln([[-6, 9], [-2, 10], [8, 11]], 0.1); fill(sm([[28, -11, 1], [36, -11, 1], [33, -15, 1]]), '#e0637f'); mouth(face, 27, -22, .66, { f: 0 });
  const b = part([[-36, 16], [-30, 42], [4, 52], [34, 40], [46, 8, 1], [36, 20], [30, 12, 1], [22, 28], [8, 14, 1], [-2, 28], [-16, 4, 1], [-20, -16, 1], [-32, -30, 1], [-38, -6]], c.fur, 3.4); tone(b, c.bsh, [[-50, -40], [-50, 20], [-26, 24], [0, 28], [40, 18], [40, 6], [0, 6], [-10, -40]]); ln([[-20, 36], [2, 44], [26, 36]], 3, '#fff');
  // 新月額冠
  glow(c.acc, 8, () => { const q = sm([[2, 38, 1], [8, 24], [22, 20], [34, 26], [38, 38, 1], [30, 30], [20, 28], [10, 31]]); fillLine(q, c.acc, 2.4); }); fillLine(ell(20, 38, 4.6, 4.6), '#8fc0ff', 2);
};
TORSO.light = (c, w, h) => {
  const p = part([[-w * .62, -14, 1], [-w * .56, h * .26], [-w * .96, h * .74], [-w * .8, h * .96], [0, h + 5], [w * .8, h * .96], [w * 1.02, h * .7], [w * .62, h * .26], [w * .64, -14, 1]], c.cloth); tone(p, c.csh, [[-w * 1.4, -20], [-w * .3, -20], [-w * .2, h * .3], [-w * .52, h * .6], [-w * .4, h * 1.2], [-w * 1.4, h * 1.2]]);
  ln([[w * .16, h + 2], [w * .3, h * .62], [w * .12, h * .3]], 4.4, c.acc); ln([[w * .16, h + 2], [w * .3, h * .62], [w * .12, h * .3]], 1.6, '#fff6d0'); const g = part([[-w * .9, h * .98], [w * .1, h * .8], [w * .92, h * .98], [w * .98, h * .82], [w * .1, h * .62], [-w * .96, h * .8]], c.acc, 2.8); tone(g, c.ash, [[-w, h * .78], [w * .1, h * .6], [w, h * .8], [w, h * .4], [-w, h * .4]]);
  const s = part([[-w * .68, h * .26, 1], [w * .7, h * .24, 1], [w * .7, -8, 1], [-w * .7, -6, 1]], c.sash, 3); tone(s, c.ssh, [[-w, h * .3], [-w * .2, h * .3], [-w * .3, -20], [-w, -20]]); ln([[-w * .66, h * .12], [w * .68, h * .1]], 2.6, c.acc);
};
RX.light = {
  far: c => ({ arm: c.csh, leg: c.csh }), armC: c => c.cloth, armS: c => c.csh, legC: c => c.cloth, legS: c => c.csh, lw: [15, 15, 11, 12, 8], foot: 'boot', sleeve: [10.5, 9.5, 9, 12, 12],
  arm(c, s, e, h, near) { const q = pt(e, h, .72), a = Math.atan2(h[1] - e[1], h[0] - e[0]), x = cos(a), y = sin(a); fillLine(sm([[q[0] - y * 12, q[1] + x * 12, 1], [q[0] - x * 6 + y * 8, q[1] - y * 6 - x * 8], [q[0] - x * 4 + y * 26, q[1] - y * 4 - x * 26 - 8, 1], [q[0] + x * 8 + y * 13, q[1] + y * 8 - x * 13, 1]]), near ? c.cloth : c.csh, 3.4); band(e, h, .72, .82, 12.4, 12.4, near ? c.acc : c.ash); fillLine(ell(s[0], s[1] + 2, 12.5, 9), near ? c.acc : c.ash, 3); },
  leg(c, a, k, q, near) { band(k, q, .3, 1, 11.5, 7.5, near ? c.acc : c.ash, near ? c.ash : null); fillLine(ell(k[0] + 2, k[1], 9, 9), near ? '#ffe9a8' : c.acc, 2.6); },
  back(c, j, p, T, loc) { const C = ctx(), x = j.sh[0] - 14, y = j.sh[1] + 12, r = 62, a = j.t * .012; // 背後的月輪
    glow('#ffe9a0', 16, () => { const q = shape(q => { q.arc(x, y, r, a + .5, a + 5.4, false); q.arc(x + cos(a) * 9, y + sin(a) * 9, r - 9, a + 5.25, a + .65, true); q.closePath(); }); fillLine(q, c.acc, 2.6); fill(q, '#fff3b8', .55); }); for (let i = 0; i < 5; i++) { const b = a + 1 + i * 1.02; fillLine(ell(x + cos(b) * (r + 1), y + sin(b) * (r + 1), 3.6, 3.6), '#fff', 2); }
    cloth(loc(T.c1), loc(T.c2), c.cloth, c.csh); const q = loc(T.rib); tube(q, q.map((_, i) => 4.5 + i * .5), c.sash); },
  mid(c, j, p, T, loc) { cloth(loc(T.c3), loc(T.c4), c.cloth, c.csh, 3); },
  pre(c, j, p, T, loc) { tube(loc(T.e2), [6, 8.4, 9, 8.6, 7.4, 3.4], c.sh); },
  front(c, j, p, T, loc) { const C = ctx(), q = loc(T.e1); tube(q, [6, 9, 10, 9.6, 8.4, 3.6], c.fur); C.strokeStyle = '#ffb7cc'; C.lineCap = 'round'; for (let i = 1; i < 4; i++) { C.lineWidth = [0, 6, 7, 6][i]; C.beginPath(); C.moveTo(...q[i]); C.lineTo(...pt(q[i], q[i + 1], .8)); C.stroke(); } for (const t of [1, 3]) band(q[t], q[t + 1], .3, .52, 10.6, 10.6, c.acc); },
  bust(c) { part([[-60, -96, 1], [-52, -56], [-20, -36], [30, -38], [56, -58], [60, -96, 1]], c.cloth); part([[-44, -58], [6, -80], [48, -58], [40, -46], [6, -62], [-34, -46]], c.acc, 3); tube([[-20, 36], [-40, 66], [-66, 58], [-78, 30]], [8, 12, 11, 5], c.fur); tube([[16, 40], [20, 74], [2, 98]], [8, 11, 6], c.sh); },
  chains: Ch => ({ e1: new Ch(5, 17, { g: -.2, stiff: .2, drag: .82, curl: .95, floor: false }), e2: new Ch(5, 16, { g: -.3, stiff: .2, drag: .82, curl: 1.0, floor: false }), rib: new Ch(6, 13, { g: -.35, drag: .91, stiff: .03 }), c1: new Ch(4, 17, { g: -.6, drag: .85, stiff: .1 }), c2: new Ch(4, 18, { g: -.45, drag: .87, stiff: .07 }), c3: new Ch(3, 14, { g: -.7, drag: .84, stiff: .14 }), c4: new Ch(3, 14, { g: -.7, drag: .84, stiff: .14 }) }),
  go(T, go, bk, nk, hd, j) { go(T.e1, [hd[0] - 12, hd[1] + 24], PI * .66); go(T.e2, [hd[0] + 8, hd[1] + 26], PI * .52); go(T.rib, [bk[0], bk[1] + 10], PI * 1.03); go(T.c1, [j.hip[0] + 2, j.hip[1] - 4], PI * 1.44); go(T.c2, [j.hip[0] - j.b.tw * .7, j.hip[1] + 4], PI * 1.28); go(T.c3, [j.hip[0] + 13, j.hip[1] - 4], PI * 1.56); go(T.c4, [j.hip[0] - 1, j.hip[1] - 5], PI * 1.47); }
};

// ---------- 玄穹：黑熊。半披黑袍的武僧，胸前月牙、碗大的念珠、玉色氣紋 ----------
BODY.qi = { ar: 20, al: 38, leg: 34, lr: 21, tw: 42, th: 66, hs: .84, nk: 22, hand: 17, foot: 21, hip: 1.24, lie: 8 };
PAL.qi = { fur: '#4b4656', sh: '#25212e', hi: '#746d84', belly: '#f4e7cd', bsh: '#c6ae88', cloth: '#1d2c33', csh: '#0d171c', acc: '#5ff5c0', ash: '#1f9f7a', eye: '#68ffcb', glove: '#4b4656', gsh: '#25212e', foot: '#3e394a', fsh: '#1f1b28', claw: '#e9dcc4', wrap: '#d9ceb6', wsh: '#8c8068' };
ALT.qi = { fur: '#9a5f36', sh: '#5b321a', hi: '#cc9158', cloth: '#4a1420', csh: '#280810', glove: '#9a5f36', gsh: '#5b321a', foot: '#7e4a28', fsh: '#4c2814', acc: '#ffc94a', ash: '#b87a12', eye: '#ffd95e' };
HEAD.qi = (c, face) => {
  const C = ctx(); for (const [x, y, n] of [[26, 32, 0], [-22, 33, 1]]) { const e = ell(x, y, 12.5, 12); fillLine(e, n ? c.fur : c.sh); fill(ell(x + 2, y - 1, 6.5, 6), '#1c1420'); }
  part([[-10, 40, 1], [-16, 62], [-2, 76], [10, 62], [6, 40, 1]], c.sh); band([-2, 40], [-2, 60], .1, .4, 8, 7, c.acc);
  const h = part([[-40, 6], [-32, 32], [0, 42], [30, 34], [42, 12], [54, 0], [57, -14], [46, -30], [20, -39], [-6, -38], [-24, -30, 1], [-42, -34, 1], [-38, -16, 1], [-50, -8, 1]], c.fur); tone(h, c.sh, [[-70, -60], [-70, 14], [-36, 10], [-30, -14], [0, -30], [70, -32], [70, -60]]); tone(h, c.hi, [[-22, 32], [0, 50], [36, 42], [32, 30], [4, 34]]);
  const m = sm([[24, -2], [42, 4], [58, -4], [60, -18], [44, -32], [24, -34], [14, -20]]); fill(m, c.belly); tone(m, c.bsh, [[0, -24], [30, -24], [64, -22], [64, -44], [0, -44]]); fill(sm([[40, 5], [56, 3], [57, -6], [46, -9], [38, -3]]), LINE); fill(ell(48, 1, 3, 1.6), '#fff', .7);
  eyes(c, face, 8, 32, 10, .84, { glow: face === 'a' ? c.acc : null, brow: LINE, bw: 7 }); mouth(face, 38, -19, .92); ln([[16, 28], [24, 14], [22, 6]], 3.4, c.belly); part([[14, -36, 1], [24, -62, 1], [32, -38, 1], [40, -52, 1], [42, -32, 1]], c.sh, 3.4);
};
TORSO.qi = (c, w, h) => {
  const C = ctx(), p = K.trunk(w, h, c.fur, c.sh, null, { waist: .78, line: c.sh }); C.save(); C.clip(p); C.lineJoin = 'round'; C.lineCap = 'round'; C.strokeStyle = c.belly; C.lineWidth = 9; C.stroke(sm([[-w * .1, h * .86], [w * .3, h * .62], [w * .84, h * .86]], true)); C.restore();
  glow(c.acc, 9, () => { ln([[w * .3, h * .5], [w * .56, h * .36], [w * .3, h * .22], [w * .12, h * .1]], 3.4, c.acc); ln([[w * .56, h * .36], [w * .82, h * .4]], 3, c.acc); });
  const r = part([[-w * 1.06, h * 1.0], [-w * .3, h * 1.1], [w * .2, h * .52], [w * .5, h * .06], [w * .2, -16, 1], [-w * .9, -18, 1], [-w * 1.02, h * .4]], c.cloth); tone(r, c.csh, [[-w * 1.4, h * 1.3], [-w * .7, h * 1.1], [-w * .5, h * .3], [-w * .3, -30], [-w * 1.4, -30]]); ln([[-w * .24, h * 1.06], [w * .2, h * .54], [w * .5, h * .06]], 5, c.ash); ln([[-w * .24, h * 1.06], [w * .2, h * .54], [w * .5, h * .06]], 1.8, c.acc);
  part([[-w * .82, 6, 1], [w * .84, 6, 1], [w * .82, -14, 1], [-w * .84, -14, 1]], c.wrap, 3.4); ln([[-w * .8, -4], [w * .8, -4]], 2.2, c.wsh); for (let i = 0; i < 9; i++) { const a = PI * (1.02 + i * .12); fillLine(ell(4 + cos(a) * w * .86, h * 1.0 + sin(a) * h * .5, 7.6, 7.6), i === 4 ? c.acc : i % 2 ? '#7a4a2c' : '#5d3520', 2.6); }
};
RX.qi = {
  far: c => ({ arm: c.sh, leg: c.csh }), armC: c => c.fur, armS: c => c.sh, legC: c => c.cloth, legS: c => c.csh, sleeve: [20, 20, 15.5, 18.5, 13], lw: [21, 23, 19, 19, 13],
  arm(c, s, e, h, near) { K.wrap(near ? c : { ...c, wrap: c.wsh, wsh: '#5a5242' }, e, h, .56, .92, 16.5, 14); if (near) { band(s, e, -.12, .5, 24, 22, c.cloth, c.csh); band(s, e, .46, .56, 22, 21.4, c.ash); } else glow(c.acc, 8, () => ln([pt(s, e, .3), pt(s, e, .6), pt(s, e, .9)], 3, c.ash)); },
  leg(c, a, k, q, near) { K.wrap(near ? c : { ...c, wrap: c.wsh, wsh: '#5a5242' }, k, q, .5, 1, 14, 11); },
  back(c, j, p, T, loc) { cloth(loc(T.c1), loc(T.c2), c.cloth, c.csh); const q = loc(T.rib); tube(q, q.map((_, i) => 4 + i), c.ash); },
  mid(c, j, p, T, loc) { cloth(loc(T.c3), loc(T.c4), c.cloth, c.csh, 3.4); },
  bust(c) { part([[-82, -96, 1], [-78, -50], [-40, -26], [44, -30], [80, -54], [84, -96, 1]], c.fur); part([[-82, -96, 1], [-78, -50], [-40, -26], [-16, -34], [18, -96, 1]], c.cloth); }, bust2(c) { for (let i = 0; i < 8; i++) { const a = PI * (1.04 + i * .13); fillLine(ell(4 + cos(a) * 52, -34 + sin(a) * 30, 9, 9), i % 2 ? '#7a4a2c' : c.ash, 3); } },
  chains: Ch => ({ rib: new Ch(5, 13, { g: -.5, drag: .88, stiff: .04 }), c1: new Ch(4, 16, { g: -.7, drag: .84, stiff: .1 }), c2: new Ch(4, 18, { g: -.6, drag: .86, stiff: .08 }), c3: new Ch(3, 14, { g: -.8, drag: .82, stiff: .16 }), c4: new Ch(3, 14, { g: -.8, drag: .82, stiff: .16 }) }),
  go(T, go, bk, nk, hd, j) { go(T.rib, [hd[0] - 6, hd[1] + 42], PI * 1.02); go(T.c1, [j.hip[0] + 6, j.hip[1] - 6], PI * 1.44); go(T.c2, [j.hip[0] - j.b.tw * .9, j.hip[1] + 4], PI * 1.34); go(T.c3, [j.hip[0] + 20, j.hip[1] - 8], PI * 1.54); go(T.c4, [j.hip[0] - 4, j.hip[1] - 8], PI * 1.48); }
};

// ---------- 無明：黑狐。紅布遮眼的浪人，白髮、三尾、長刀 ----------
BODY.flash = { ar: 10.5, al: 35, leg: 37, lr: 13, tw: 25, th: 58, hs: .7, nk: 23, hand: 10, foot: 15, hip: 1.26 };
PAL.flash = { fur: '#453c6b', sh: '#1f1932', hi: '#5d5386', belly: '#ece6fa', bsh: '#a99fc6', cloth: '#2b2444', csh: '#130f20', acc: '#ff1f5e', ash: '#8e0a37', eye: '#ff3d74', glove: '#3a325a', gsh: '#1c172c', foot: '#372f55', fsh: '#1a1529', hair: '#efeaf8', hsh: '#9d93bd' };
ALT.flash = { fur: '#e6e2f0', sh: '#9790b2', hi: '#ffffff', cloth: '#4a0c22', csh: '#260510', glove: '#b9b2cd', gsh: '#7c7496', foot: '#8a82a4', fsh: '#565070', acc: '#39c8ff', ash: '#0f6f9e', hair: '#2a2438', hsh: '#120e1c' };
HEAD.flash = (c, face, v) => {
  const C = ctx(), ear = (x, y, a, near) => { C.save(); C.translate(x, y); C.rotate(a + (v.ear || 0)); const p = part([[-15, -10, 1], [-11, 22], [0, 52, 1], [11, 20], [15, -8, 1]], near ? c.fur : c.sh); tone(p, c.ash, [[-7, -4], [-5, 18], [0, 36], [7, 16], [8, -4]]); C.restore(); };
  part([[8, 46], [-28, 44], [-48, 16], [-50, -16], [-66, -44, 1], [-40, -34], [-38, -58, 1], [-18, -30], [0, 0]], c.hsh); ear(20, 28, -.36, false); ear(-15, 30, .22, true);
  const h = part([[-32, 6], [-24, 30], [0, 38], [24, 31], [36, 14], [50, 0], [66, -12], [62, -20], [40, -27], [16, -35], [-8, -34], [-22, -26, 1], [-40, -26, 1], [-34, -12, 1]], c.fur); tone(h, c.sh, [[-60, -60], [-60, 10], [-30, 8], [-22, -14], [10, -24], [80, -20], [80, -60]]); tone(h, c.belly, [[20, -12], [40, -6], [72, -10], [70, -34], [30, -40], [6, -36], [8, -20]]); fill(ell(63, -12, 5, 4), LINE);
  if (face === 'k') eyes(c, face, 10, 32, 6, .9); else { const b = part([[-38, 14, 1], [0, 18], [34, 18], [46, 8, 1], [42, -4], [10, -4], [-36, -2, 1]], c.acc, 3.2); tone(b, c.ash, [[-50, 2], [0, 2], [50, 3], [50, -14], [-50, -14]]); ln([[-34, 8], [0, 10], [38, 9]], 1.8, c.ash); if (face === 'a' || face === 'b') glow('#ff6a96', 12, () => { ln([[8, 8], [18, 5]], 3.6, '#ffd6e2'); ln([[31, 8], [38, 5]], 3.2, '#ffd6e2'); }); }
  mouth(face, 44, -20, .72); const f = part([[-34, 24], [-22, 46], [6, 50], [30, 38], [40, 18, 1], [26, 24], [18, 4, 1], [8, 26], [-4, 10, 1], [-14, 24], [-26, -10, 1], [-36, -34, 1], [-40, 0]], c.hair, 3.4); tone(f, c.hsh, [[-60, -40], [-60, 24], [-30, 22], [-10, 26], [30, 24], [30, 0], [-10, 0], [-20, -40]]);
};
TORSO.flash = (c, w, h) => {
  const p = K.trunk(w, h, c.cloth, c.csh, null, { line: 0 }); tone(p, c.belly, [[-w * .02, h * 1.1], [w * .3, h * .56], [w * .74, h * 1.1]]); tone(p, c.bsh, [[w * .02, h * 1.0], [w * .3, h * .52], [w * .3, h * .7], [w * .16, h * 1.1]]);
  ln([[-w * .2, h * 1.02], [w * .34, h * .44], [w * .1, 0]], 5, c.acc); ln([[w * .84, h * .96], [w * .34, h * .44]], 5, c.ash); part([[-w * .68, 10, 1], [w * .7, 10, 1], [w * .7, -10, 1], [-w * .7, -10, 1]], c.acc, 3); ln([[-w * .66, 0], [w * .66, 0]], 2.2, c.ash); fillLine(sm([[w * .3, 8], [w * .62, 14], [w * .6, -12], [w * .3, -6]]), c.ash, 2.4);
  tone(p, c.hi, [[-w * .9, h * .8], [-w * .6, h * .98], [-w * .3, h * .96], [-w * .5, h * .84]]);
};
RX.flash = {
  far: c => ({ arm: c.csh, leg: c.csh }), armC: c => c.cloth, armS: c => c.csh, legC: c => c.cloth, legS: c => c.csh, lw: [16, 18, 16, 17, 11], sleeve: [11.5, 12, 11, 13, 12], foot: 'boot',
  arm(c, s, e, h, near) { band(e, h, .74, .86, 12.6, 12.6, near ? c.acc : c.ash); band(e, h, .86, 1, 8, 8, near ? c.belly : c.bsh); },
  leg(c, a, k, q, near) { band(k, q, .7, 1.02, 9.5, 8, near ? c.belly : c.bsh, near ? c.bsh : null); band(k, q, .66, .74, 12, 11.4, near ? c.acc : c.ash); },
  back(c, j, p, T, loc) { K.tail(loc(T.t3), [6, 12, 15, 15, 11, 3], c.sh, c.bsh, 2); K.tail(loc(T.t2), [6, 13, 17, 17, 12, 4], c.fur, c.belly, 2); K.tail(loc(T.tail), [7, 14, 18, 18, 14, 4], c.fur, c.belly, 2); const a = p.ta - .5; ctx().save(); ctx().translate(j.hip[0] - 8, j.hip[1] + 4); ctx().rotate(PI - .42 + a * .4); fillLine(shape(q => q.roundRect(-14, -5, 88, 10, 4)), '#3a0d1c', 3.4); ln([[0, 0], [70, 0]], 2, c.acc); ctx().restore(); cloth(loc(T.c1), loc(T.c2), c.csh, c.ash); const q = loc(T.rib), r = loc(T.rib2); tube(r, r.map((_, i) => 4 + i * .5), c.ash); tube(q, q.map((_, i) => 4 + i * .6), c.acc); },
  weapon(c, p) { const C = ctx(); C.save(); C.translate(p.B[0], p.B[1]); C.rotate(p.wa); const bl = sm([[10, -4, 1], [56, -6], [112, 7, 1], [100, 7], [54, 3], [10, 4, 1]]); glow('#ff6a96', 9, () => fillLine(bl, '#f7f5ff', 2.8)); fill(sm([[10, -4, 1], [56, -6], [112, 7, 1], [56, -2.4], [10, -.8, 1]]), c.acc, .85); fillLine(shape(q => q.roundRect(-22, -4.2, 30, 8.4, 3)), '#2a0c18', 3); for (const x of [-16, -9, -2]) ln([[x, -4], [x + 4, 4]], 2, c.acc, 1); fillLine(ell(9, 0, 3.6, 10), '#d9a93e', 2.6); C.restore(); },
  bust(c) { part([[-62, -96, 1], [-56, -56], [-24, -34], [30, -36], [58, -56], [62, -96, 1]], c.cloth); part([[-10, -50], [14, -78], [38, -48], [20, -38]], c.belly, 3); ln([[-24, -42], [14, -82], [18, -96]], 7, c.acc); },
  chains: Ch => { const t = (n, c) => new Ch(5, n, { g: .1, stiff: .15, curl: c, drag: .82 }); return { tail: t(20, -1.0), t2: t(19, -1.35), t3: t(17, -.5), rib: new Ch(7, 12, { g: -.3, drag: .92, stiff: .03 }), rib2: new Ch(6, 12, { g: -.4, drag: .91, stiff: .03 }), c1: new Ch(4, 17, { g: -.65, drag: .85, stiff: .1 }), c2: new Ch(4, 18, { g: -.5, drag: .87, stiff: .07 }) }; },
  go(T, go, bk, nk, hd, j) { go(T.tail, bk, PI * .92); go(T.t2, bk, PI * .8); go(T.t3, bk, PI * 1.04); go(T.rib, [hd[0] - 24, hd[1] + 6], PI); go(T.rib2, [hd[0] - 24, hd[1] + 3], PI * 1.08); go(T.c1, [j.hip[0] + 2, j.hip[1] - 4], PI * 1.42); go(T.c2, [j.hip[0] - j.b.tw * .7, j.hip[1] + 4], PI * 1.3); }
};

// ---------- 霆曉：公雞。金甲雷帝，閃電冠、雷光尾羽 ----------
BODY.volt = { ar: 12.5, al: 34, leg: 36, lr: 14, tw: 29, th: 58, hs: .7, nk: 25, hand: 11, foot: 17, hip: 1.25 };
PAL.volt = { fur: '#fff4dc', sh: '#c99f6b', hi: '#ffffff', belly: '#fffaf0', bsh: '#dcc096', cloth: '#1c2f9a', csh: '#0f195c', acc: '#ffd21f', ash: '#c07a08', eye: '#37d3ff', glove: '#2645c4', gsh: '#14247a', foot: '#ffb02a', fsh: '#b8650a', red: '#f0253c', rsh: '#8e0d26' };
ALT.volt = { fur: '#3f3340', sh: '#1f1822', hi: '#6e5c70', belly: '#5c4a5a', bsh: '#382c38', cloth: '#8a1428', csh: '#4c0814', glove: '#b3223a', gsh: '#66101e', acc: '#d7f4ff', ash: '#6fa8c8', red: '#7a3cff', rsh: '#3f1a94' };
HEAD.volt = (c, face) => {
  const C = ctx(); // 頸羽
  part([[-14, 36], [-40, 24], [-46, -8], [-66, -30, 1], [-42, -28], [-48, -56, 1], [-24, -40], [-16, -64, 1], [0, -40], [14, -56, 1], [22, -30], [20, 10]], c.sh); part([[-16, 34], [-36, 14], [-34, -10], [-50, -34, 1], [-28, -28], [-28, -50, 1], [-10, -32], [4, -48, 1], [16, -26], [20, 10]], c.fur, 3.4);
  const cr = part([[26, 24, 1], [40, 46, 1], [24, 44, 1], [28, 72, 1], [8, 52, 1], [2, 86, 1], [-12, 54, 1], [-34, 80, 1], [-32, 50, 1], [-60, 60, 1], [-46, 34, 1], [-64, 26, 1], [-34, 16, 1]], c.red); tone(cr, c.rsh, [[-70, 10], [-60, 34], [-30, 40], [10, 40], [40, 34], [30, 10]]); glow('#7de9ff', 10, () => ln([[-28, 62], [-18, 46], [-24, 42], [-12, 28]], 3, '#d8fbff', 1));
  const h = part([[-28, 6], [-20, 30], [6, 38], [28, 30], [36, 10], [34, -10], [24, -26], [4, -30], [-18, -22]], c.fur); tone(h, c.sh, [[-60, -50], [-60, 10], [-26, 8], [-16, -14], [14, -22], [50, -24], [50, -50]]); tone(h, c.red, [[-4, 16], [16, 20], [36, 14], [36, -8], [16, -12], [-2, -4]]);
  eyes(c, face, 8, 28, 7, .92, { glow: '#8ff0ff', brow: c.rsh, bw: 6 }); const w = part([[18, -16], [10, -36], [16, -52], [30, -48], [34, -30], [30, -14]], c.red, 3.2); tone(w, c.rsh, [[0, -36], [40, -38], [40, -60], [0, -60]]);
  const op = 'awhk'.includes(face); if (op) fillLine(sm([[22, -14, 1], [50, -28, 1], [38, -32], [20, -26]]), '#c26a08', 3); const b = part([[16, 2, 1], [34, 8], [56, 2], [70, op ? -14 : -20, 1], [48, -14], [20, -14, 1]], '#ffc02e', 3.6); tone(b, '#d07a0a', [[10, -8], [44, -7], [76, -18], [70, -34], [10, -34]]); ln([[32, 1], [36, 0]], 2.6);
  part([[-22, 8, 1], [-34, -2, 1], [-20, -2, 1], [-28, -16, 1], [-8, 2, 1], [-16, 3, 1], [-8, 12, 1]], c.acc, 2.4);
};
TORSO.volt = (c, w, h) => {
  const p = K.trunk(w, h, c.belly, c.bsh, null, { waist: .7, line: 0 }), a = part([[-w * .98, h * .96], [0, h * 1.06], [w * .98, h * .94], [w * 1.08, h * .6], [w * .5, h * .34], [w * .24, h * .22, 1], [-w * .1, h * .36], [-w * 1.02, h * .5]], c.cloth); tone(a, c.csh, [[-w * 1.4, h * 1.2], [-w * .5, h * 1.1], [-w * .3, h * .5], [-w * .4, 0], [-w * 1.4, 0]]);
  ln([[-w * .96, h * .5], [-w * .1, h * .38], [w * .24, h * .24], [w * .5, h * .36], [w * 1.04, h * .6]], 4.6, c.acc); glow('#8ff0ff', 10, () => { const s = sm([[w * .3, h * .92, 1], [w * .08, h * .62, 1], [w * .28, h * .64, 1], [w * .16, h * .4, 1], [w * .56, h * .72, 1], [w * .34, h * .72, 1], [w * .5, h * .92, 1]]); fillLine(s, c.acc, 2.4); });
  part([[-w * .8, 10, 1], [w * .82, 10, 1], [w * .8, -12, 1], [-w * .82, -12, 1]], c.acc, 3); tone(sm([[-w * .8, 10, 1], [w * .82, 10, 1], [w * .8, -12, 1], [-w * .82, -12, 1]]), c.ash, [[-w, 0], [w, -2], [w, -20], [-w, -20]]); fillLine(ell(w * .3, 0, 8, 8), '#39c6ff', 2.6); fill(ell(w * .24, 3, 3, 3), '#fff');
};
RX.volt = {
  far: c => ({ arm: c.gsh, leg: c.csh }), armC: c => c.fur, armS: c => c.sh, legC: c => c.cloth, legS: c => c.csh, lw: [16, 17, 9, 8, 6], foot: 'talon',
  arm(c, s, e, h, near) { band(e, h, .16, .92, 13, 9.4, near ? c.cloth : c.csh, near ? c.csh : null); band(e, h, .1, .22, 14, 13.6, near ? c.acc : c.ash); band(e, h, .8, .92, 10.6, 10.4, near ? c.acc : c.ash); const d = near ? 1 : .86; for (const [r, col] of [[19, near ? c.acc : c.ash], [13, near ? c.cloth : c.csh]]) fillLine(sm([[s[0] - r * d, s[1] - r * .5, 1], [s[0] - r * .9 * d, s[1] + r * .5], [s[0], s[1] + r * .86], [s[0] + r * .9 * d, s[1] + r * .4], [s[0] + r * d, s[1] - r * .6, 1], [s[0], s[1] - r * .3]]), col, 3); if (near) fillLine(sm([[s[0] - 16, s[1] + 6, 1], [s[0] - 27, s[1] + 26, 1], [s[0] - 6, s[1] + 14, 1]]), c.acc, 2.8); },
  leg(c, a, k, q, near) { band(k, q, .06, .5, 10, 7.4, near ? c.acc : c.ash, near ? c.ash : null); },
  back(c, j, p, T, loc) { const cols = ['#4a34c9', '#1f6fe8', c.cloth, '#18b6e8', c.red]; [T.t5, T.t4, T.t3, T.t2, T.t1].forEach((s, i) => { const q = loc(s); tube(q, [5, 9, 11, 10, 8, 3].slice(0, q.length), cols[i]); ln(q.slice(0, -1), 2.6, i === 4 ? '#ffb0b8' : '#8fe9ff'); }); },
  mid(c, j, p, T, loc) { cloth(loc(T.c3), loc(T.c4), c.red, c.rsh, 3); },
  bust(c) { part([[-76, -96, 1], [-78, -60], [-40, -40], [36, -42], [74, -62], [74, -96, 1]], c.acc); part([[-54, -96, 1], [-46, -62], [0, -48], [44, -64], [52, -96, 1]], c.cloth, 3.4); },
  chains: Ch => { const t = (n, l, c) => new Ch(n, l, { g: -.06, stiff: .2, curl: c, drag: .8 }); return { t1: t(5, 19, 1.5), t2: t(5, 20, 1.4), t3: t(5, 20, 1.5), t4: t(5, 18, 1.7), t5: t(5, 15, 1.9), c3: new Ch(4, 13, { g: -.7, drag: .84, stiff: .12 }), c4: new Ch(4, 13, { g: -.7, drag: .84, stiff: .12 }) }; },
  go(T, go, bk, nk, hd, j) { [.66, .77, .88, .99, 1.1].forEach((a, i) => go(T['t' + (i + 1)], bk, PI * a)); go(T.c3, [j.hip[0] + 15, j.hip[1] - 8], PI * 1.54); go(T.c4, [j.hip[0] - 2, j.hip[1] - 8], PI * 1.48); }
};
})(typeof globalThis !== 'undefined' ? globalThis : this);

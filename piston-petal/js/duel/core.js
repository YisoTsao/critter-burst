// 精緻角色的畫圖核心：一張拆好的圖＋關節資料，變成會動的角色。每個角色各做一份，互不影響。
// 座標：原圖像素，y 往下；K 換成遊戲單位。角度是度，0 朝前、90 朝下、180 朝後。
(function (root) {
const G = root.G, PI = Math.PI, RAD = PI / 180;
const clamp = (v, a, b) => v < a ? a : v > b ? b : v, lerp = (a, b, t) => a + (b - a) * t;
const eo = t => 1 - Math.pow(1 - clamp(t, 0, 1), 3), ei = t => { t = clamp(t, 0, 1); return t * t; }, sm = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
const ang = (a, b) => Math.atan2(b[1] - a[1], b[0] - a[0]), dist = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]);
// ---------- 2D 變換：[a,b,c,d,e,f] ----------
const rotAt = (th, p, q) => { const c = Math.cos(th), s = Math.sin(th); return [c, s, -s, c, q[0] - c * p[0] + s * p[1], q[1] - s * p[0] - c * p[1]]; }; // 繞 p 轉，p 移到 q
const ap = (m, p) => [m[0] * p[0] + m[2] * p[1] + m[4], m[1] * p[0] + m[3] * p[1] + m[5]];
const line = t => clamp(t, 0, 1);
G.EASE = { eo, ei, sm, line, clamp, lerp };
// D＝角色資料（關節 J、部位 parts、姿勢圖 spr）。o.K 縮放、o.X0 o.Y0 腳底中心、o.dir 每張姿勢圖主要手腳的方向、o.figure 自己決定部位疊放順序
G.makeRig = function (D, o) {
const J = D.J, PT = D.parts, K = o.K, X0 = o.X0, Y0 = o.Y0, SD = o.dir || {}, SR = D.spr || {}, R = { J, PT, K, X0, Y0, img: null, alt: null, D }, body = !!J.pelvis;
// ---------- 姿勢 ----------
// px,py 骨盆位移；pr 骨盆轉；t1 腰；t2 胸；n 頭；uL,fL,hL 前手上臂、前臂、手掌（方向角）；uR,fR,hR 後手；fL/fR 腳：[x,y,轉]
const REST = { px: 0, py: 0, pr: 0, t1: 0, t2: 0, n: 0, hx: 0, hy: 0, uL: 99, aL: 44.7, hL: 0, uR: 144, aR: 83.5, hR: 0, kL: [0, 0, 0], kR: [0, 0, 0], sL: 0, sR: 0, fistL: 0, fistR: 0, face: '', a1: 0, a2: 0, hb: 0, hf: 0, rot: 0, dy: 0, sq: 0, ground: 1, spr: '', sj: [0, 0, 0, 0, 0, 0, 0, 0], sr: 0, st: 1, flip: 0 };
const RA = body ? { uL: ang(J.shL, J.elL) / RAD, aL: ang(J.elL, J.wrL) / RAD, uR: ang(J.shR, J.elR) / RAD, aR: ang(J.elR, J.wrR) / RAD } : { uL: 99, aL: 44.7, uR: 144, aR: 83.5 };
REST.uL = RA.uL; REST.aL = RA.aL; REST.uR = RA.uR; REST.aR = RA.aR;
const pose = (o, from) => Object.assign({}, from || REST, o);
const mix = (a, b, t) => { if (t <= 0) return a; if (t >= 1) return b; if (a.spr !== b.spr) return a; // 畫好的姿勢圖不能和關節人混在一起，時間到直接換
  const r = {}; for (const k in REST) { const x = a[k], y = b[k]; r[k] = Array.isArray(x) ? x.map((v, i) => lerp(v, y[i], t)) : typeof x === 'number' && k !== 'fistL' && k !== 'fistR' && k !== 'ground' && k !== 'flip' ? lerp(x, y, t) : t < .5 ? x : y; } return r; };
const add = (p, o) => { const r = Object.assign({}, p); for (const k in o) r[k] = Array.isArray(o[k]) ? r[k].map((v, i) => v + (o[k][i] || 0)) : r[k] + o[k]; return r; };
// 關鍵格：[[時間, 姿勢, 緩動], ...]
const keys = (L, t) => { if (t <= L[0][0]) return L[0][1]; for (let i = 1; i < L.length; i++) if (t <= L[i][0]) return mix(L[i - 1][1], L[i][1], (L[i][2] || sm)((t - L[i - 1][0]) / (L[i][0] - L[i - 1][0]))); return L[L.length - 1][1]; };
// 姿勢圖：S('圖名', { 關節: 弧度 }, { px, py, rot, st, sq… })。關節名稱來自 parts[圖名].j
const SPN = {}; for (const n in SR) SPN[n] = PT[n].j.map(k => k.split('.').pop());
const S = (n, j, o) => { const a = [0, 0, 0, 0, 0, 0, 0, 0]; for (const k in j) { const i = SPN[n].indexOf(k); if (i >= 0) a[i] = j[k]; } return Object.assign({}, REST, { spr: n, sj: a, ground: 0 }, o); };
const walk = (t, v, w) => { // v：每格移動的遊戲單位，倒退為負。踩地的腳往後的速度等於前進速度，不會滑。w 是左右腳張開多少
  w = w == null ? 46 : w;
  const T = v > 0 ? 34 : 32, duty = .6, vp = Math.abs(v) / K, A = vp * T * duty / 2, dir = Math.sign(v); let u = (t / T) % 1; if (dir < 0) u = 1 - u;
  const foot = w => { w = ((w % 1) + 1) % 1; if (w < duty) return [A - 2 * A * w / duty, 0, 0]; const s = (w - duty) / (1 - duty), q = sm(s); return [-A + 2 * A * q, -46 * Math.sin(PI * s) * (1 - .25 * s), dir * (.34 * Math.sin(PI * clamp(s * 1.5, 0, 1)) - .16 * Math.sin(PI * clamp(s * 1.5 - .5, 0, 1)))]; };
  const L = foot(u), R = foot(u + .5), c = Math.cos(u * 2 * PI), s = Math.sin(u * 2 * PI), b = Math.cos(u * 4 * PI - .5), on = 1;
  return pose({ px: 14 * dir + 5 * s, py: 14 + 9 * b, pr: .012 * s, t1: .05 * dir + .016 * b, t2: .03 * c, n: -.04 * dir - .02 * c - .014 * b, uL: RA.uL - 8 + 13 * c, aL: RA.aL - 16 + 10 * Math.cos(u * 2 * PI - .6), hL: 8 * Math.cos(u * 2 * PI - 1.4), uR: RA.uR - 10 - 12 * c, aR: RA.aR - 18 - 12 * Math.cos(u * 2 * PI - .6), hR: -8 * Math.cos(u * 2 * PI - 1.4), sL: 6 * c, sR: -5 * c,
    kL: [L[0] - w, L[1], L[2]], kR: [R[0] + w, R[1], R[2]], a1: .05 * dir + .05 * s, a2: .08 * dir + .11 * Math.sin(u * 2 * PI - .8), hb: .1 * dir + .07 * Math.sin(u * 4 * PI - 1.2), hf: .08 * dir + .06 * Math.sin(u * 4 * PI - 1.8) });
};
// ---------- 解出每個關節的位置 ----------
function leg(h, a, l1, l2, sgn) { let dx = a[0] - h[0], dy = a[1] - h[1], d = Math.hypot(dx, dy), mx = (l1 + l2) * .9985; if (d > mx) { dx *= mx / d; dy *= mx / d; d = mx; } d = Math.max(d, Math.abs(l1 - l2) + 8); const A = Math.atan2(dy, dx), c = clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1), th = A - sgn * Math.acos(c); const k = [h[0] + Math.cos(th) * l1, h[1] + Math.sin(th) * l1], e = [h[0] + dx, h[1] + dy]; return { th, sh: ang(k, e), k, e }; }
const LEN = body && { r1: dist(J.hipR, J.knR), r2: dist(J.knR, J.anR), l1: dist(J.hipL, J.knL), l2: dist(J.knL, J.anL) }, TH = body && { r1: ang(J.hipR, J.knR), r2: ang(J.knR, J.anR), l1: ang(J.hipL, J.knL), l2: ang(J.knL, J.anL) };
function solveSpr(p) {
  const s = p.s = {}, n = p.spr, P = PT[n], js = P.j.map(k => J[k]), N = js.length, A = p.sj, d = SD[n] || [1, 0], m = rotAt(p.sr, [X0, Y0], [X0 + p.px, Y0 + p.py]); s.spr = { m, a: A, k: p.st !== 1 ? [d[0], d[1], p.st] : null };
  const g = q => { let x = q[0], y = q[1]; for (let i = N - 1; i >= 0; i--) { const w = q[2 + i]; if (!w) continue; if (i === 1 && p.st !== 1) { const z = ((x - js[1][0]) * d[0] + (y - js[1][1]) * d[1]) * (p.st - 1) * w; x += d[0] * z; y += d[1] * z; } const v = rotAt(A[i] * w, js[i], js[i]); [x, y] = ap(v, [x, y]); } const o = ap(m, [x, y]); return [(o[0] - X0) * K, (Y0 - o[1]) * K]; }, L = SR[n];
  return Object.assign(p, { F: g(L.F), B: g(L.B), f: [...g(L.f), 0], b: [...g(L.b), 0], vL: g(L.vL), vR: g(L.vR), aL: g(L.aL), aR: g(L.aR), sx: 1 + p.sq, sy: 1 - p.sq, dx: 0, wa: 0, a: 1, headG: g(L.head) });
}
function solve(p) {
  if (p.spr) return solveSpr(p);
  p.arm = [p.aL, p.aR]; /* 下面會把 aL、aR 換成腳的位置，角度另外留著給補間用 */ const s = p.s = {}; let py = p.py; const tL = [J.anL[0] + p.kL[0], J.anL[1] + p.kL[1]], tR = [J.anR[0] + p.kR[0], J.anR[1] + p.kR[1]]; let P;
  for (let i = 0; i < 14; i++) { P = rotAt(p.pr, J.pelvis, [J.pelvis[0] + p.px, J.pelvis[1] + py]); if (!p.ground) break; const a = dist(ap(P, J.hipL), tL) - (LEN.l1 + LEN.l2) * .998, b = dist(ap(P, J.hipR), tR) - (LEN.r1 + LEN.r2) * .998, o = Math.max(a, b); if (o <= 0) break; py += o + .5; }
  s.P = P; const hL = ap(P, J.hipL), hR = ap(P, J.hipR), L = leg(hL, tL, LEN.l1, LEN.l2, 1), R = leg(hR, tR, LEN.r1, LEN.r2, 1); s.L = L; s.R = R;
  s.legL = { m: P, a: [L.th - TH.l1 - p.pr, L.sh - TH.l2 - (L.th - TH.l1)] }; s.legR = { m: P, a: [R.th - TH.r1 - p.pr, R.sh - TH.r2 - (R.th - TH.r1)] };
  s.bootL = { m: rotAt(p.kL[2], J.anL, L.e) }; s.bootR = { m: rotAt(p.kR[2], J.anR, R.e) };
  s.torso = { m: P, a: [p.t1, p.t2] }; s.apron = { m: P, a: [p.a1, p.a2] };
  const C1 = rotAt(p.t1, J.waist, J.waist), C2 = rotAt(p.t2, J.chest, J.chest), up = q => ap(P, ap(C1, ap(C2, q))), ca = p.pr + p.t1 + p.t2; s.up = up;
  const nk = up(J.neck); s.nk = nk; s.head = { m: rotAt(ca + p.n, J.neck, [nk[0] + p.hx, nk[1] + p.hy]), a: [p.hb, p.hf] };
  const arm = (sh, el, wr, u, a, h, sl, k) => { const S = up([sh[0] + sl, sh[1]]), ru = u * RAD - RA['u' + k] * RAD, l1 = dist(sh, el), l2 = dist(el, wr), E = [S[0] + Math.cos(u * RAD) * l1, S[1] + Math.sin(u * RAD) * l1], W = [E[0] + Math.cos(a * RAD) * l2, E[1] + Math.sin(a * RAD) * l2]; return { S, E, W, ru, ra: a * RAD - RA['a' + k] * RAD, a: a * RAD, u: u * RAD, h: h * RAD }; };
  const AL = s.AL = arm(J.shL, J.elL, J.wrL, p.uL, p.aL, p.hL, p.sL, 'L'), AR = s.AR = arm(J.shR, J.elR, J.wrR, p.uR, p.aR, p.hR, p.sR, 'R');
  s.foreL = { m: rotAt(AL.ra, J.elL, AL.E) }; s.foreR = { m: rotAt(AR.ra, J.elR, AR.E) }; s.handL = { m: rotAt(AL.ra + AL.h, J.wrL, AL.W) }; s.handR = { m: rotAt(AR.ra + AR.h, J.wrR, AR.W) };
  s.fistL = { m: rotAt(AL.a + AL.h, [2, 0], AL.W) }; s.fistR = { m: rotAt(AR.a + AR.h, [2, 0], AR.W) };
  s.sleeveL = { m: rotAt(AL.ru, J.shL, AL.S) }; const mS = [640 - J.shR[0], J.shR[1]], mE = [640 - J.elR[0], J.elR[1]]; s.sleeveLp = { m: rotAt(AL.u - ang(mS, mE), mS, AL.S) };
  s.sleeveRp = { m: rotAt(AR.u - ang(mS, mE), mS, AR.S) }; s.sleeveR = { m: rotAt(ca, J.shR, AR.S), a: [AR.ru - ca] };
  // 給特效用的手腳位置（遊戲單位，和其他角色同樣的欄位）
  const g = q => [(q[0] - X0) * K, (Y0 - q[1]) * K]; const tip = (A, l) => g([A.W[0] + Math.cos(A.a) * l, A.W[1] + Math.sin(A.a) * l]);
  return Object.assign(p, { F: tip(AL, 46), B: tip(AR, 46), f: [...g(L.e), 0], b: [...g(R.e), 0], sx: 1 + p.sq, sy: 1 - p.sq, dx: 0, wa: 0, a: 1, headG: g(s.nk), vL: g(AL.E), vR: g(AR.E), aL: g(L.e), aR: g(R.e) });
}
// ---------- 畫 ----------
const stat = R.stat = { q: 0, t: 0 };
function part(x, n, st) {
  const P = PT[n], I = R.img, [ax, ay] = P.a, [ox, oy] = P.o, m = st.m; if (x.isRec) { const js = P.J || (P.J = P.j.map(k => J[k])), k = st.k; x.mesh(I, P, 1, m, js, st.a, k ? { S: [1, k[0], k[1], k[2] - 1, js[1][0], js[1][1], -1e5, 1e5] } : null); return; } if (!P.j.length) { x.save(); x.transform(...m); x.drawImage(I, ax, ay, P.a[2], P.a[3], ox, oy, P.a[2], P.a[3]); x.restore(); return; }
  const A = st.a, js = P.j.map(k => J[k]), N = js.length, K1 = st.k, tf = (px, py, w) => { for (let i = N - 1; i >= 0; i--) { if (K1 && i === 1 && w[1]) { const q = ((px - js[1][0]) * K1[0] + (py - js[1][1]) * K1[1]) * (K1[2] - 1) * w[1]; px += K1[0] * q; py += K1[1] * q; } const th = A[i] * w[i]; if (th) { const c = Math.cos(th), s = Math.sin(th), dx = px - js[i][0], dy = py - js[i][1]; px = js[i][0] + c * dx - s * dy; py = js[i][1] + s * dx + c * dy; } } return [m[0] * px + m[2] * py + m[4], m[1] * px + m[3] * py + m[5]]; };
  const T0 = x.getTransform(); BM = [T0.a, T0.b, T0.c, T0.d, T0.e, T0.f];
  for (const c of P.c) {
    const [x0, y0, x1, y1] = c, w = x1 - x0, h = y1 - y0, a = tf(x0 + ox, y0 + oy, c[4]), b = tf(x1 + ox, y0 + oy, c[5]), d = tf(x1 + ox, y1 + oy, c[6]), e = tf(x0 + ox, y1 + oy, c[7]);
    const ex = a[0] + d[0] - b[0] - e[0], ey = a[1] + d[1] - b[1] - e[1];
    if (ex * ex + ey * ey < 5) { quad(x, I, ax + x0, ay + y0, w, h, a, b, e, P); stat.q++; }
    else { x.setTransform(T0); tri(x, I, ax + x0, ay + y0, w, h, a, b, e, a, b, e, P, 0); tri(x, I, ax + x0, ay + y0, w, h, [a[0] + ex * 0 + (b[0] + e[0] - d[0]) - a[0], b[1] + e[1] - d[1]], b, e, b, d, e, P, 1); stat.t += 2; }
  }
  x.setTransform(T0);
}
// 相鄰的格子多畫 0.6 像素，接縫才不會透光
function quad(x, I, sx, sy, w, h, a, b, e, P) { const g = 1, l = Math.min(g, sx - P.a[0]), t = Math.min(g, sy - P.a[1]), r = Math.min(g, P.a[0] + P.a[2] - sx - w), u = Math.min(g, P.a[1] + P.a[3] - sy - h); setT(x, (b[0] - a[0]) / w, (b[1] - a[1]) / w, (e[0] - a[0]) / h, (e[1] - a[1]) / h, a[0], a[1]); x.drawImage(I, sx - l, sy - t, w + l + r, h + t + u, -l, -t, w + l + r, h + t + u); }
let BM = [1, 0, 0, 1, 0, 0]; const setT = (x, a, b, c, d, e, f) => { const M = BM; x.setTransform(M[0] * a + M[2] * b, M[1] * a + M[3] * b, M[0] * c + M[2] * d, M[1] * c + M[3] * d, M[0] * e + M[2] * f + M[4], M[1] * e + M[3] * f + M[5]); }; // 直接設好整個變換，比一格一格 save、restore 快很多
// o,b,e：這一格的原點、右上、左下對應到哪裡；p,q,r：要畫的三角形
function tri(x, I, sx, sy, w, h, o, b, e, p, q, r, P) { const cx = (p[0] + q[0] + r[0]) / 3, cy = (p[1] + q[1] + r[1]) / 3, G1 = v => { const dx = v[0] - cx, dy = v[1] - cy, l = Math.hypot(dx, dy) || 1, k = 1 + 1.3 / l; return [cx + dx * k, cy + dy * k]; }; const A = G1(p), B = G1(q), C = G1(r); x.save(); x.beginPath(); x.moveTo(A[0], A[1]); x.lineTo(B[0], B[1]); x.lineTo(C[0], C[1]); x.closePath(); x.clip();
  const g = 1.5, l = Math.min(g, sx - P.a[0]), t = Math.min(g, sy - P.a[1]), R = Math.min(g, P.a[0] + P.a[2] - sx - w), u = Math.min(g, P.a[1] + P.a[3] - sy - h); x.transform((b[0] - o[0]) / w, (b[1] - o[1]) / w, (e[0] - o[0]) / h, (e[1] - o[1]) / h, o[0], o[1]); x.drawImage(I, sx - l, sy - t, w + l + R, h + t + u, -l, -t, w + l + R, h + t + u); x.restore(); }
const figure = o.figure || function (x, p) { // 預設的疊放順序：遠的手、腳、身體、圍裙、頭、近的手
  const s = p.s, d = n => part(x, n, s[n]);
  d(p.fistL ? 'fistL' : 'handL'); d('foreL'); d(p.uL < 62 ? 'sleeveLp' : 'sleeveL'); d('legL'); d('bootL'); d('legR'); d('bootR'); d('torso'); d('apron'); d('head'); if (p.face) part(x, 'face' + p.face, { m: s.head.m }); d(p.fistR ? 'fistR' : 'handR'); d('foreR'); if (p.uR < 78) part(x, 'sleeveLp', s.sleeveRp); else d('sleeveR');
};
R.draw = function (x, p, alt) { // 遊戲座標，y 往上
  if (!R.img) return; const I = R.img; if (alt && R.alt) R.img = R.alt; x.save(); if (p.flip) x.scale(-1, 1); if (p.dy) x.translate(0, p.dy); if (p.rot) { x.translate(0, 100); x.rotate(-p.rot); x.translate(0, -100); } x.scale(K * p.sx, -K * p.sy); x.translate(-X0, -Y0); x.imageSmoothingEnabled = true; x.imageSmoothingQuality = 'high'; if (p.spr) part(x, p.spr, p.s.spr); else figure(x, p, part); x.restore(); R.img = I;
};
R.crop = (x, n) => { const a = PT[n].a; x.drawImage(R.img, a[0], a[1], a[2], a[3], 0, 0, a[2], a[3]); }; // 直接貼出一張圖，特寫用
// 兩格之間補中間的樣子，給更新率不是 60 的螢幕和慢動作用
R.tween = (a, b, t) => { if (a.spr !== b.spr || a.flip !== b.flip) return t < .5 ? a : b; const raw = p => p.arm ? Object.assign({}, p, { aL: p.arm[0], aR: p.arm[1] }) : p; if (t <= 0) return a; if (t >= 1) return b; const r = mix(raw(a), raw(b), t); r.face = b.face; r.fistL = b.fistL; r.fistR = b.fistR; r.ground = b.ground; r.flip = b.flip; return solve(r); };
return Object.assign(R, { REST, RA, pose, mix, add, keys, S, walk, solve, part });
};
// ---------- 角色登記 ----------
const FT = G.FT = {}, mem = new WeakMap(); G.FTLIST = [];
// 登記一個角色。欄位說明在「接角色說明.md」
G.addFighter = function (F) { FT[F.key] = F; G.FTLIST.push(F.key); G.CH[F.key] = Object.assign({ key: F.key, name: F.name, animal: '人', el: F.key, elName: F.el.name, airDash: false, bot: ['s1', 's2', 's3'], botAir: ['as'] }, F.rules); G.EL[F.key] = F.el; if (G.LIKE && F.ai) { G.LIKE[F.key] = F.ai.like; G.ENDER[F.key] = F.ai.ender; } for (const id in F.rules.moves) F.rules.moves[id].id = id.replace(/H$/, '') === id || !F.rules.moves[id.slice(0, -1)] ? id : id.slice(0, -1); const s = F.rules.sup; s.id = s.kind = 'X'; F.fx = F.fx || {}; F.setImage = im => { F.rig.img = im; F.rig.alt = null; }; F.needAlt = () => { if (F.rig.alt || !F.tint || !F.rig.img) return; try { F.rig.alt = F.tint(F.rig.img); if (F.rig.img2) F.rig.alt2 = F.tint(F.rig.img2); } catch (e) { F.rig.alt = null; } }; return F; };
// 換動作時用幾格接過去，不要跳格
const FAST = { hit: 0, atk: 2, launch: 1, down: 4, block: 3, walkF: 6, walkB: 6, idle: 7, crouch: 5, air: 3, land: 2, dash: 3, bdash: 3, jsq: 2, intro: 0, win: 6 };
function fighterPose(F, f, sim, tt) {
  const R = F.rig; let m = mem.get(f); if (!m) mem.set(f, m = { id: '', cur: null, from: null, n: 99, len: 1, tt: -1 }); let p = F.pose(f, sim, tt, m); if (!m.cur) m.cur = m.from = p; const id = f.st + (f.st === 'atk' ? f.move.id : '') + (f.st === 'block' && f.crouch ? 'c' : ''), fast = F.fast && F.fast[f.st] != null ? F.fast[f.st] : FAST[f.st];
  if (m.tt !== tt || m.id !== id) { if (m.id !== id || (f.t < m.t)) { m.from = m.cur; m.n = 0; m.len = fast == null ? 4 : fast; m.id = id; } else m.n++; m.t = f.t; m.tt = tt; }
  if (m.n < m.len && m.from.spr === p.spr && m.from.flip === p.flip) p = R.mix(m.from, p, sm((m.n + 1) / (m.len + 1))); m.cur = p; p = Object.assign({}, p); if (!p.face && F.blink && ['idle', 'walkF', 'walkB', 'crouch'].includes(f.st)) { const b = tt % 214; if (b > 190 && b < 197) p.face = F.blink; }
  if (f.st === 'throwing') m.thr = 1; else if (f.st !== 'land') m.thr = 0; p = R.solve(p); if (p.flip) for (const k of ['F', 'B', 'f', 'b', 'headG', 'vL', 'vR', 'aL', 'aR']) { p[k] = p[k].slice(); p[k][0] *= -1; } return p;
}
// 舊畫法的第二種配色：有新圖時只有小羽的大招特寫還用得到
G.needAlt = key => { if (key === 'kohane' || !G.hdReady || !G.hdReady(key)) FT[key].needAlt(); };
const orig = { getPose: G.getPose, drawFighter: G.drawFighter, stepChains: G.stepChains, drawHead: G.drawHead, drawBones: G.drawBones, toWorld: G.toWorld };
G.getPose = (f, sim, tt) => FT[f.key] ? fighterPose(FT[f.key], f, sim, tt) : orig.getPose(f, sim, tt);
G.stepChains = (f, p, v, w) => { if (FT[f.key]) { v.chains = v.chains || {}; v.key = f.key; return; } return orig.stepChains(f, p, v, w); };
G.drawFighter = (x, f, p, v, o) => FT[f.key] ? FT[f.key].rig.draw(x, p, o && o.alt) : orig.drawFighter(x, f, p, v, o);
G.drawBones = (x, f, p) => FT[f.key] ? FT[f.key].rig.draw(x, p) : orig.drawBones(x, f, p);
const HEAD = {}; // 頭像畫一次存起來，不用每格重畫
G.drawHead = (x, key, face, alt) => { const F = FT[key]; if (!F) return orig.drawHead(x, key, face, alt); const R = F.rig; if (!R.img) return; const id = key + face + (alt ? 1 : 0); let c = HEAD[id]; if (!c || c.im !== R.img) { c = HEAD[id] = G.mk(400, 400); c.im = R.img; const y = c.getContext('2d'); y.translate(200, 200); y.scale(2, 2); const I = R.img; if (alt && R.alt) R.img = R.alt; F.head(y, face, R); R.img = I; } x.drawImage(c, -100, -100, 200, 200); };
G.toWorld = function (f, p, q) { if (!FT[f.key]) return orig.toWorld(f, p, q); let x = q[0] * p.sx, y = q[1] * p.sy; if (p.rot) { const c = Math.cos(-p.rot), s = Math.sin(-p.rot), Y = y - 100, X = x * c - Y * s; y = x * s + Y * c + 100; x = X; } return [f.x + f.face * x, f.y + y + (p.dy || 0)]; };
// 角色之間共用的小算式
G.gap = (f, sim) => sim && sim.f ? Math.abs(sim.f[0].x - sim.f[1].x) : 200;
G.reachX = (f, sim, r, K) => clamp(G.gap(f, sim) - 30 - r, -54, 10) / K; // 腳底剛好踩在對手身上，不要整隻腳穿過去
G.farK = (f, sim) => sim && sim.f ? sm((G.gap(f, sim) - 122) / 48) : 1; // 0 貼身、1 夠遠
if (typeof module !== 'undefined') module.exports = G;
})(typeof globalThis !== 'undefined' ? globalThis : this);

// KOHANE・小羽的骨架：六張圖各自拆成部位，部位可以混用（站姿的上身配側踢那張的腿）。
// 骨架座標：腳底中心是 (0,0)，y 往下，單位是工作像素；乘 K 變成遊戲單位。角度：度，0 朝前、90 朝下、180 朝後。
(function (root) {
const G = root.G, D = root.KOHANE, R = { img: null, alt: null, D }, PI = Math.PI, RAD = PI / 180, K = .262, SC = D.k, GX = 424, GY = 970;
const clamp = (v, a, b) => v < a ? a : v > b ? b : v, lerp = (a, b, t) => a + (b - a) * t;
const eo = t => 1 - Math.pow(1 - clamp(t, 0, 1), 3), sm = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }, ei = t => t * t, line = t => t;
const sub = (a, b) => [a[0] - b[0], a[1] - b[1]], len = a => Math.hypot(a[0], a[1]), dir = (a, b) => Math.atan2(b[1] - a[1], b[0] - a[0]), rot = (p, r) => { const c = Math.cos(r), s = Math.sin(r); return [c * p[0] - s * p[1], s * p[0] + c * p[1]]; };
const wrap = d => { while (d > PI) d -= 2 * PI; while (d < -PI) d += 2 * PI; return d; };
// ---------- 各圖自己的骨頭（綁定時的樣子） ----------
const LEG = {}, ARM = {}, TOR = {}, SKT = {};
for (const s of 'NF') { LEG[s] = {}; for (const k in D.leg[s]) { const [h, n, a, ft, sole] = D.leg[s][k]; LEG[s][k] = { h, n, a, ft: ft * RAD, th: dir(h, n), sh: dir(n, a), l1: len(sub(n, h)), l2: len(sub(a, n)), sole: sole ? sole - a[1] : 80, sg: s === 'N' && k === 'W' ? -1 : 1 }; }
  ARM[s] = {}; for (const k in D.arm[s]) { const [h, n, a, t] = D.arm[s][k]; ARM[s][k] = { h, n, a, th: dir(h, n), sh: dir(n, a), l1: len(sub(n, h)), l2: len(sub(a, n)), tip: len(sub(t, a)), one: !!D.parts['arm' + s + k] }; } }
const BL = { S: [0, 0], W: [.36, .28] }; // 掃腿那張的上身本來就往前傾
for (const k in D.tor) { const q = D.tor[k], [a, b] = BL[k]; TOR[k] = { q, b1: a, b2: b, w: sub(q.waist, q.pv), c: rot(sub(q.chest, q.waist), -a), n: rot(sub(q.neck, q.chest), -a - b), N: rot(sub(q.shN, q.chest), -a - b), F: rot(sub(q.shF, q.chest), -a - b), k: rot(sub(q.knot, q.chest), -a - b) }; }
for (const k in D.skt) { const q = D.skt[k]; SKT[k] = { q, N: sub(D.leg.N[k][0], q.pv), F: sub(D.leg.F[k][0], q.pv) }; }
TOR.W.w = [7, -46]; const PV = [388 - GX, 500 - GY];
// ---------- 姿勢 ----------
// px,py 骨盆；pr 骨盆轉；t1 腰、t2 胸（往前彎為正，弧度）；hd 頭的角度
// N/F 後腳前腳：['i', 腳踝 x, 離地高, 腳掌角度] 踩地，或 ['f', 大腿, 小腿, 腳掌] 直接給角度
// uN aN 後手上臂前臂、uF aF 前手；v*：用哪張圖的部位；hb 馬尾、sl sr 裙襬前後、kb 領巾
const REST = { px: 0, py: 0, pr: 0, t1: 0, t2: 0, hd: 0, N: ['i', -269, 0, 0], F: ['i', 268, 0, 5], uN: 123, aN: -15, hN: 0, uF: 71, aF: -66, hF: 0, vT: 'S', vS: 'S', vN: 'S', vF: 'S', wN: 'S', wF: 'S', st: 1, hb: 0, sl: 0, sr: 0, kb: 0, rot: 0, dy: 0, sq: 0, pl: '', j1: 0, j2: 0, j3: 0, j4: 0, j5: 0, qx: 0, qy: 0, flip: 0, face: '', gr: 1, tw: 1, ko: null };
const DISC = { pl: 1, vT: 1, vS: 1, vN: 1, vF: 1, wN: 1, wF: 1, flip: 1, face: 1, gr: 1, ko: 1 }, pose = (o, from) => Object.assign({}, from || REST, o);
const mix = (a, b, t) => { if (t <= 0) return a; if (t >= 1) return b; const r = {}; for (const k in REST) { const x = a[k], y = b[k]; r[k] = DISC[k] ? (t < .5 ? x : y) : Array.isArray(x) ? (x[0] === y[0] ? x.map((v, i) => i ? lerp(v, y[i], t) : v) : t < .5 ? x : y) : lerp(x, y, t); } return r; };
const add = (p, o) => { const r = Object.assign({}, p); for (const k in o) r[k] = Array.isArray(o[k]) ? r[k].map((v, i) => i ? v + (o[k][i] || 0) : v) : r[k] + o[k]; return r; };
const keys = (L, t) => { if (t <= L[0][0]) return L[0][1]; for (let i = 1; i < L.length; i++) if (t <= L[i][0]) return mix(L[i - 1][1], L[i][1], (L[i][2] || sm)((t - L[i - 1][0]) / (L[i][0] - L[i - 1][0]))); return L[L.length - 1][1]; };
// ---------- 把姿勢算成每根骨頭的角度和長度 ----------
function ik(h, a, l1, l2, sgn) { let dx = a[0] - h[0], dy = a[1] - h[1], d = Math.hypot(dx, dy), mx = (l1 + l2) * .9975; if (d > mx) { dx *= mx / d; dy *= mx / d; d = mx; } d = Math.max(d, Math.abs(l1 - l2) + 8); const A = Math.atan2(dy, dx), th = A - sgn * Math.acos(clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1)), k = [h[0] + Math.cos(th) * l1, h[1] + Math.sin(th) * l1]; return [th, Math.atan2(h[1] + dy - k[1], h[0] + dx - k[0])]; }
const ANGS = new Set(['Nt', 'Ns', 'Nf', 'Ft', 'Fs', 'Ff', 'nu', 'na', 'fu', 'fa']);
function bones(p) {
  const T = TOR[p.vT], S = SKT[p.vS], b = { x: PV[0] + p.px, y: PV[1] + p.py, pr: p.pr, t1: p.t1, t2: p.t2, hd: p.hd, wx: T.w[0], wy: T.w[1], cx: T.c[0], cy: T.c[1], nx: T.n[0], ny: T.n[1], ax: T.N[0], ay: T.N[1], bx: T.F[0], by: T.F[1], kx: T.k[0], ky: T.k[1], hx: S.N[0], hy: S.N[1], jx: S.F[0], jy: S.F[1], nh: p.hN * RAD, fh: p.hF * RAD };
  const L = { N: LEG.N[p.vN], F: LEG.F[p.vF] };
  if (p.gr) for (let i = 0; i < 12; i++) { let o = 0; for (const s of 'NF') { const q = p[s]; if (q[0] !== 'i') continue; const l = L[s], h = rot(s === 'N' ? S.N : S.F, p.pr), d = Math.hypot(q[1] - b.x - h[0], q[2] - l.sole - b.y - h[1]) - (l.l1 + l.l2) * .997; o = Math.max(o, d); } if (o <= 0) break; b.y += o + .5; }
  for (const s of 'NF') { const q = p[s], l = L[s]; let a; if (q[0] === 'i') { const h = rot(s === 'N' ? S.N : S.F, p.pr), r = q[3] * RAD, an = [q[1], q[2] - l.sole]; a = ik([b.x + h[0], b.y + h[1]], an, l.l1, l.l2, l.sg); a.push(r); } else a = [q[1] * RAD, q[2] * RAD, q[3] * RAD]; b[s + 't'] = a[0]; b[s + 's'] = a[1]; b[s + 'f'] = a[2]; b[s + '1'] = l.l1; b[s + '2'] = l.l2; }
  b.F1 *= 1 + (p.st - 1) * .4; b.F2 *= p.st;
  const A = ARM.N[p.wN], B = ARM.F[p.wF]; b.nu = p.uN * RAD; b.na = p.aN * RAD; b.n1 = A.l1; b.n2 = A.l2; b.fu = p.uF * RAD; b.fa = p.aF * RAD; b.f1 = B.l1; b.f2 = B.l2; return b;
}
const blend = (a, b, t) => { const r = {}; for (const k in a) r[k] = ANGS.has(k) ? a[k] + wrap(b[k] - a[k]) * t : lerp(a[k], b[k], t); return r; };
// ---------- 每塊部位要用的矩陣 ----------
const rotAt = (th, p, q) => { const c = Math.cos(th), s = Math.sin(th); return [c, s, -s, c, q[0] - c * p[0] + s * p[1], q[1] - s * p[0] - c * p[1]]; };
const ap = (m, p) => [m[0] * p[0] + m[2] * p[1] + m[4], m[1] * p[0] + m[3] * p[1] + m[5]], at = (o, v, r) => { const q = rot(v, r); return [o[0] + q[0], o[1] + q[1]]; }, polar = (o, a, l) => [o[0] + Math.cos(a) * l, o[1] + Math.sin(a) * l];
function place(p, b, c) { // c：會飄的東西目前的角度
  const T = TOR[p.vT], S = SKT[p.vS], s = {}, o = [b.x, b.y], r1 = b.pr + b.t1, r2 = r1 + b.t2; s.pv = o; const W = at(o, [b.wx, b.wy], b.pr), C = at(W, [b.cx, b.cy], r1), NK = at(C, [b.nx, b.ny], r2), HN = at(o, [b.hx, b.hy], b.pr), HF = at(o, [b.jx, b.jy], b.pr);
  const limb = (h, a, bb, l1, l2, B, ft, bf, hand) => { const k = polar(h, a, l1), e = polar(k, bb, l2), t0 = a - B.th; return { h, k, e, m: rotAt(t0, B.h, h), a: [wrap(bb - B.sh) - t0, ft - (wrap(bb - B.sh))], b: B, k1: l1 / B.l1, k2: l2 / B.l2, da: a, db: bb }; };
  const fix = (L, ft, bf) => { L.a[0] = wrap(L.a[0]); L.a[1] = wrap(ft - bf - wrap(L.db - L.b.sh)); return L; };
  s.legN = fix(limb(HN, b.Nt, b.Ns, b.N1, b.N2, LEG.N[p.vN], 0), b.Nf, LEG.N[p.vN].ft); s.legF = fix(limb(HF, b.Ft, b.Fs, b.F1, b.F2, LEG.F[p.vF], 0), b.Ff, LEG.F[p.vF].ft); s.fN = b.Nf; s.fF = b.Ff;
  s.torso = { m: rotAt(b.pr, T.q.waist, W), a: [b.t1 - T.b1, b.t2 - T.b2] };
  s.skirt = { m: rotAt(b.pr, S.q.pv, o), a: [(c ? c.sl : 0) + p.sl, (c ? c.sr : 0) + p.sr] };
  const arm = (sh, u, f, h, l1, l2, B) => { const L = limb(sh, u, f, l1, l2, B, 0); L.a[0] = wrap(L.a[0]); L.a[1] = h; L.tip = polar(L.e, f + h, B.tip); if (!B.one) { L.mu = rotAt(u - B.th, B.h, sh); L.mf = rotAt(f - B.sh, B.n, L.k); } return L; };
  s.armN = arm(at(C, [b.ax, b.ay], r2), b.nu, b.na, b.nh, b.n1, b.n2, ARM.N[p.wN]); s.armF = arm(at(C, [b.bx, b.by], r2), b.fu, b.fa, b.fh, b.f1, b.f2, ARM.F[p.wF]);
  const H = D.head; s.nk = NK; s.head = { m: rotAt(b.hd, H.neck, NK), a: [c ? c.fr : 0] }; s.tie = ap(s.head.m, H.tie); const hr = c ? c.h : [0, 0, 0]; s.hair = { m: s.head.m, a: hr }; s.bow = { m: s.head.m, a: c ? c.b : [0, 0] };
  const kp = at(C, [b.kx, b.ky], r2), q = TOR.S.q.knot; s.ker = { m: rotAt(r2 * .55 + (c ? 0 : 0), q, kp), a: [(c ? c.k[0] : 0) + p.kb, (c ? c.k[1] : 0) + p.kb] }; s.ch = C; s.r2 = r2; return s;
}
// ---------- 畫 ----------
const stat = { q: 0, t: 0 };
function tri(x, I, sx, sy, sw, sh, w, h, o, b, e, p, q, r) { const cx = (p[0] + q[0] + r[0]) / 3, cy = (p[1] + q[1] + r[1]) / 3; x.save(); x.beginPath(); for (const v of [p, q, r]) { const dx = v[0] - cx, dy = v[1] - cy, k = 1 + 1.4 / (Math.hypot(dx, dy) || 1); x.lineTo(cx + dx * k, cy + dy * k); } x.closePath(); x.clip(); x.transform((b[0] - o[0]) / w, (b[1] - o[1]) / w, (e[0] - o[0]) / h, (e[1] - o[1]) / h, o[0], o[1]); x.drawImage(I, sx - 1.4, sy - 1.4, sw + 2.8, sh + 2.8, -1.4 / SC, -1.4 / SC, w + 2.8 / SC, h + 2.8 / SC); x.restore(); }
function part(x, n, m, A, lm) { // lm：四肢，要照骨頭長度伸縮
  const P = D.parts[n], I = R.img, [ax, ay, aw, ah] = P.a, [ox, oy] = P.o, [PW, PH] = P.s; if (x.isRec) { const B = lm && lm.b; x.mesh(I, P, P.j.length ? SC : aw / PW, m, P.j, A, B && { S: [0, Math.cos(B.sh), Math.sin(B.sh), lm.k2 - 1, B.n[0], B.n[1], 0, B.l2], B: [Math.cos(B.th), Math.sin(B.th), lm.k1 - 1, B.h[0], B.h[1], B.l1] }); return; } if (!P.j.length) { x.save(); x.transform(...m); x.drawImage(I, ax, ay, aw, ah, ox, oy, PW, PH); x.restore(); stat.q++; return; }
  const js = P.j, N = js.length, B = lm && lm.b, s1 = lm ? lm.k1 - 1 : 0, s2 = lm ? lm.k2 - 1 : 0, d1 = B && [Math.cos(B.th), Math.sin(B.th)], d2 = B && [Math.cos(B.sh), Math.sin(B.sh)];
  const tf = (px, py, w) => { for (let i = N - 1; i >= 0; i--) { if (i === 0 && s2 && w[0]) { const q = clamp((px - B.n[0]) * d2[0] + (py - B.n[1]) * d2[1], 0, B.l2) * s2 * w[0]; px += d2[0] * q; py += d2[1] * q; } const th = A[i] * w[i]; if (th) { const c = Math.cos(th), s = Math.sin(th), dx = px - js[i][0], dy = py - js[i][1]; px = js[i][0] + c * dx - s * dy; py = js[i][1] + s * dx + c * dy; } } if (s1) { const q = clamp((px - B.h[0]) * d1[0] + (py - B.h[1]) * d1[1], 0, B.l1) * s1; px += d1[0] * q; py += d1[1] * q; } return [m[0] * px + m[2] * py + m[4], m[1] * px + m[3] * py + m[5]]; };
  const T0 = x.getTransform(), M0 = T0.a, M1 = T0.b, M2 = T0.c, M3 = T0.d, M4 = T0.e, M5 = T0.f; // 直接設好整個變換，不用一格一格 save、restore
  for (const c of P.c) {
    const [x0, y0, x1, y1] = c, w = x1 - x0, h = y1 - y0, a = tf(x0 + ox, y0 + oy, c[4]), b = tf(x1 + ox, y0 + oy, c[5]), d = tf(x1 + ox, y1 + oy, c[6]), e = tf(x0 + ox, y1 + oy, c[7]), ex = a[0] + d[0] - b[0] - e[0], ey = a[1] + d[1] - b[1] - e[1], sx = ax + x0 * SC, sy = ay + y0 * SC, sw = w * SC, sh = h * SC;
    if (ex * ex + ey * ey < 5) { const g = 1, l = Math.min(g, x0 * SC), t = Math.min(g, y0 * SC), R = Math.min(g, aw - x1 * SC), u = Math.min(g, ah - y1 * SC); const A0 = (b[0] - a[0]) / w, A1 = (b[1] - a[1]) / w, A2 = (e[0] - a[0]) / h, A3 = (e[1] - a[1]) / h; x.setTransform(M0 * A0 + M2 * A1, M1 * A0 + M3 * A1, M0 * A2 + M2 * A3, M1 * A2 + M3 * A3, M0 * a[0] + M2 * a[1] + M4, M1 * a[0] + M3 * a[1] + M5); x.drawImage(I, sx - l, sy - t, sw + l + R, sh + t + u, -l / SC, -t / SC, w + (l + R) / SC, h + (t + u) / SC); stat.q++; }
    else { x.setTransform(T0); tri(x, I, sx, sy, sw, sh, w, h, a, b, e, a, b, e); tri(x, I, sx, sy, sw, sh, w, h, [b[0] + e[0] - d[0], b[1] + e[1] - d[1]], b, e, b, d, e); stat.t += 2; }
  }
  x.setTransform(T0);
}
// ---------- 整張的姿勢（高踢、下劈、背面迴旋、被打飛、倒地、勝利）：一張圖一片網格 ----------
// pose.pl 是哪一張，j1 上身、j2 踢的腳、j3 後手、j4 前手、j5 另一腳，都是弧度；qx qy 移動。馬尾自己甩
const PL = root.KOHANE2 || {}, JN = { up: 'j1', leg: 'j2', armN: 'j3', armF: 'j4', leg2: 'j5' };
const plA = p => { const w = p.sw || p.ko && p.ko.ko, d = w && w.dy; return PL[p.pl].n.map(n => n === 'h1' ? (d ? d[0] : 0) : n === 'h2' ? (d ? d[1] : 0) : JN[n] ? p[JN[n]] : 0); };
function plT(P, A, p, x, y, w, k) { for (let i = A.length - 1; i >= 0; i--) { const th = A[i] * w[i + k]; if (th) { const c = Math.cos(th), s = Math.sin(th), j = P.j[i], dx = x - j[0], dy = y - j[1]; x = j[0] + c * dx - s * dy; y = j[1] + s * dx + c * dy; } } return [x + p.qx, y + p.qy]; }
const plPt = (p, A, n) => { const q = PL[p.pl].p[n]; return plT(PL[p.pl], A, p, q[0], q[1], q, 2); };
function plate(x, p, I) {
  const P = PL[p.pl], A = plA(p); if (x.isRec) { x.mesh(I, P, SC, null, P.j, A, { off: [p.qx, p.qy] }); return; } const [ax, ay, aw, ah] = P.a, [ox, oy] = P.o, T0 = x.getTransform(), M0 = T0.a, M1 = T0.b, M2 = T0.c, M3 = T0.d, M4 = T0.e, M5 = T0.f; x.imageSmoothingEnabled = true; x.imageSmoothingQuality = 'high';
  for (const c of P.c) { const [x0, y0, x1, y1] = c, w = x1 - x0, h = y1 - y0, a = plT(P, A, p, x0 + ox, y0 + oy, c[4], 0), b = plT(P, A, p, x1 + ox, y0 + oy, c[5], 0), d = plT(P, A, p, x1 + ox, y1 + oy, c[6], 0), e = plT(P, A, p, x0 + ox, y1 + oy, c[7], 0), ex = a[0] + d[0] - b[0] - e[0], ey = a[1] + d[1] - b[1] - e[1], sx = ax + x0 * SC, sy = ay + y0 * SC, sw = w * SC, sh = h * SC;
    if (ex * ex + ey * ey < 5) { const l = Math.min(1, x0 * SC), t = Math.min(1, y0 * SC), R = Math.max(0, Math.min(1, aw - x1 * SC)), u = Math.max(0, Math.min(1, ah - y1 * SC)), A0 = (b[0] - a[0]) / w, A1 = (b[1] - a[1]) / w, A2 = (e[0] - a[0]) / h, A3 = (e[1] - a[1]) / h; x.setTransform(M0 * A0 + M2 * A1, M1 * A0 + M3 * A1, M0 * A2 + M2 * A3, M1 * A2 + M3 * A3, M0 * a[0] + M2 * a[1] + M4, M1 * a[0] + M3 * a[1] + M5); x.drawImage(I, sx - l, sy - t, sw + l + R, sh + t + u, -l / SC, -t / SC, w + (l + R) / SC, h + (t + u) / SC); stat.q++; }
    else { x.setTransform(T0); tri(x, I, sx, sy, sw, sh, w, h, a, b, e, a, b, e); tri(x, I, sx, sy, sw, sh, w, h, [b[0] + e[0] - d[0], b[1] + e[1] - d[1]], b, e, b, d, e); stat.t += 2; } }
  x.setTransform(T0);
}
function figure(x, p, s) {
  x.imageSmoothingEnabled = true; x.imageSmoothingQuality = 'high'; const arm = (k, v, A) => { if (A.b.one) part(x, 'arm' + k + v, A.m, A.a, A); else { part(x, 'arm' + k + 'u' + v, A.mu, []); part(x, 'arm' + k + 'f' + v, A.mf, [A.a[1]]); } }, plant = p.wF === 'W' && p.vT === 'W';
  part(x, 'hair', s.hair.m, s.hair.a); if (!plant) arm('F', p.wF, s.armF); part(x, 'skirtB' + p.vS, s.skirt.m, s.skirt.a); part(x, 'legF' + p.vF, s.legF.m, s.legF.a, s.legF); part(x, 'legN' + p.vN, s.legN.m, s.legN.a, s.legN);
  part(x, 'torso' + p.vT, s.torso.m, s.torso.a); part(x, 'skirt' + p.vS, s.skirt.m, s.skirt.a); part(x, 'ker', s.ker.m, s.ker.a); if (plant) arm('F', p.wF, s.armF); part(x, 'head', s.head.m, s.head.a); if (p.face) part(x, 'face' + p.face, s.head.m); part(x, 'bow', s.bow.m, s.bow.a); arm('N', p.wN, s.armN);
}
// ---------- 馬尾、蝴蝶結、領巾、裙襬：跟著身體甩，會落後、會回彈 ----------
const HC = D.parts.hair.j.concat([[205, 290]]), HD = [0, 1, 2].map(i => dir(HC[i], HC[i + 1])), HL = [0, 1, 2].map(i => len(sub(HC[i + 1], HC[i])));
const still = () => ({ h: [0, 0, 0], b: [0, 0], k: [0, 0], sl: 0, sr: 0, fr: 0 });
function sway(f, p, v) {
  const s = p.s, z = f.face * (p.flip ? -1 : 1), W = q => { const g = toWorld(f, p, [q[0] * K, -q[1] * K]); return [g[0] / K, -g[1] / K]; }, tie = W(s.tie), pv = W(s.pv), kn = W([s.ch[0], s.ch[1]]); let c = v.ko; const rl = (p.rot || 0) * (p.flip ? -1 : 1), rr = p.bn.hd + rl;
  if (!c || Math.hypot(tie[0] - c.tie[0], tie[1] - c.tie[1]) > 420) { c = v.ko = still(); c.tie = tie; c.pv = pv; c.kn = kn; c.z = z; c.P = null; c.vv = [0, 0, 0, 0, 0, 0, 0]; c.n = 0; }
  const goal = i => HD[i] + rr * (1 - i * .22), local = [];
  if (!c.P) { c.P = [tie]; let q = tie; for (let i = 0; i < 3; i++) { const a = goal(i); q = [q[0] + z * Math.cos(a) * HL[i], q[1] + Math.sin(a) * HL[i]]; c.P.push(q); } c.O = c.P.map(q => q.slice()); }
  c.n++; const wind = Math.sin(c.n * .043) * .9 + Math.sin(c.n * .097) * .5, P = c.P, O = c.O; if (c.z !== z) { for (let i = 1; i < 4; i++) { P[i][0] = 2 * tie[0] - P[i][0] * 1; O[i][0] = P[i][0]; O[i][1] = P[i][1]; } c.z = z; }
  P[0] = tie; O[0] = tie; let q = tie; for (let i = 1; i < 4; i++) { const n = P[i], o = O[i], vx = clamp((n[0] - o[0]) * .86, -60, 60), vy = clamp((n[1] - o[1]) * .86, -60, 60); O[i] = n.slice(); const a = goal(i - 1), g = [q[0] + z * Math.cos(a) * HL[i - 1], q[1] + Math.sin(a) * HL[i - 1]], k = [.3, .15, .1][i - 1]; let X = n[0] + vx + (g[0] - n[0]) * k - z * wind * .5 * i, Y = n[1] + vy + (g[1] - n[1]) * k + 1.4; const dx = X - q[0], dy = Y - q[1], d = Math.hypot(dx, dy) || 1; X = q[0] + dx / d * HL[i - 1]; Y = q[1] + dy / d * HL[i - 1]; P[i] = [X, Y]; q = P[i]; }
  let prev = p.bn.hd, lim = [.95, .75, .8]; for (let i = 0; i < 3; i++) { const a = Math.atan2(P[i + 1][1] - P[i][1], z * (P[i + 1][0] - P[i][0])) - rl, t = clamp(wrap(a - HD[i] - prev), -lim[i], lim[i]); c.h[i] = t; prev += t; } { const m = c.hm || (c.hm = c.h.slice()); for (let i = 0; i < 3; i++) m[i] += (c.h[i] - m[i]) * .07; const q = c.n * .06; c.dy = [clamp((c.h[0] - m[0]) * .55, -.3, .3) + .02 * Math.sin(q), clamp((c.h[1] - m[1]) * .7, -.4, .4) + .05 * Math.sin(q - .9)]; }
  const spring = (i, key, sub2, tgt, k, d) => { const cur = sub2 == null ? c[key] : c[key][sub2]; c.vv[i] = clamp((c.vv[i] + (tgt - cur) * k) * d, -.3, .3); const n = clamp(cur + c.vv[i], -1.15, 1.15); if (sub2 == null) c[key] = n; else c[key][sub2] = n; };
  const vx = z * (tie[0] - c.tie[0]), vy = tie[1] - c.tie[1], px = z * (pv[0] - c.pv[0]), py = pv[1] - c.pv[1], kx = z * (kn[0] - c.kn[0]), ky = kn[1] - c.kn[1]; c.tie = tie; c.pv = pv; c.kn = kn;
  spring(0, 'b', 0, clamp(vx * .035 + vy * .02, -.7, .9) - rr * .4 + wind * .03, .16, .8); spring(1, 'b', 1, c.b[0] * .7 + wind * .03, .13, .82); spring(2, 'k', 0, clamp(kx * .035 + ky * .015, -.5, 1.1) - s.r2 * .3 + wind * .02, .17, .82); spring(3, 'k', 1, clamp(kx * .04 - ky * .02, -.5, 1.1) - s.r2 * .3 + wind * .03, .14, .84);
  spring(4, 'sl', null, clamp(px * .018 + py * .03, -.14, .5), .2, .78); spring(5, 'sr', null, clamp(px * .012 - py * .03, -.45, .2), .2, .78); spring(6, 'fr', null, clamp(vx * .012, -.12, .2) + wind * .012, .16, .8);
}
function toWorld(f, p, q) { let x = q[0] * p.sx, y = q[1] * p.sy; if (p.flip) x = -x; if (p.rot) { const cy = 100, c = Math.cos(-p.rot), s = Math.sin(-p.rot), Y = y - cy, X = x; x = X * c - Y * s; y = X * s + Y * c + cy; } return [f.x + f.face * x, f.y + y + p.dy]; }
// 換動作或換部位時，把「現在的樣子」和「新的樣子」的差慢慢收掉，不會跳格
const LEN = new Set(['N1', 'N2', 'F1', 'F2', 'n1', 'n2', 'f1', 'f2', 'wx', 'wy', 'cx', 'cy', 'nx', 'ny', 'ax', 'ay', 'bx', 'by', 'kx', 'ky', 'hx', 'hy', 'jx', 'jy']);
function ease(p, b) {
  const o = p.ko; if (!o) return b; const vs = p.vT + p.vS + p.vN + p.vF + p.wN + p.wF; if (!o.out) { o.out = b; o.vs = vs; o.id0 = o.id; o.n = 99; o.off = null; return b; }
  if (o.need) { if (o.id !== o.id0 || o.flip !== p.flip) { o.off = {}; const cut = o.flip !== p.flip; for (const k in b) o.off[k] = cut ? 0 : ANGS.has(k) ? wrap(o.out[k] - b[k]) : o.out[k] - b[k]; o.n = 0; o.len = o.fast; o.id0 = o.id; o.flip = p.flip; } else { o.n++; if (o.vs !== vs) { const w = o.off ? 1 - sm(o.n / (o.len + 1)) : 0, q = {}; for (const k in b) q[k] = LEN.has(k) ? o.out[k] - b[k] : w > 0 ? o.off[k] * w : 0; o.off = q; o.n = 0; o.len = Math.max(3, w > 0 ? o.len - o.n : 0); } } o.vs = vs; }
  const w = o.off && o.n <= o.len ? 1 - sm((o.n + 1) / (o.len + 2)) : 0; if (w <= 0) { o.off = null; if (o.need) o.out = b; return b; } const r = {}; for (const k in b) r[k] = b[k] + o.off[k] * w; if (o.need) o.out = r; return r;
}
const WT = -.62; // 掃腿那張的裙子貼著後大腿，大腿太直就換回一般的裙子
R.solve = function (p) {
  const o0 = p.ko || {}; p = Object.assign({}, p); if (p.wF === 'S' && Math.abs(p.uF - p.aF) < 80) p.wF = p.uF > 62 ? 'W' : 'P'; // 前手伸直時換成直拳那張的手，手肘才不會露出補的地方
  const b = ease(p, bones(p)); if (p.ko && p.vS === 'W' && p.vT !== 'W' && (b.y < PV[1] + 190 || Math.cos(b.Nt) > WT)) { p.vS = 'S'; if (p.vN === 'W') p.vN = 'S'; } p.bn = b; const s = p.s = place(p, b, null), g = q => [q[0] * K, -q[1] * K], toe = (L, a) => [L.e[0] + Math.cos(a) * 62 - Math.sin(a) * 40, L.e[1] + Math.sin(a) * 62 + Math.cos(a) * 40];
  p.sx = (1 + p.sq) * p.tw; p.sy = 1 - p.sq; p.F = g(s.armF.tip); p.B = g(s.armN.tip); p.f = [...g(toe(s.legF, s.fF)), 0]; p.b = [...g(toe(s.legN, s.fN)), 0]; p.vL = g(s.armF.k); p.vR = g(s.armN.k); p.aL = g(s.legF.e); p.aR = g(s.legN.e); p.kF = g(s.legF.k); p.kN = g(s.legN.k); p.headG = g(s.nk); p.tie = g(s.tie); p.dx = 0; p.wa = 0; p.a = 1;
  if (p.pl && !PL[p.pl]) p.pl = ''; if (p.pl) { const A = plA(p); for (const k of ['F', 'B', 'f', 'b', 'vL', 'vR', 'aL', 'aR', 'kF', 'kN', 'tie', 'headG']) p[k] = g(plPt(p, A, k)); }
  if (R.force) p.F = p.f = R.force(o0.f, p); const o = p.ko; if (o && o.need) { o.need = 0; if (!o.hold) sway(o.f, p, o); } if (o && o.ko) { const c = o.ko; p.sw = { h: c.h.slice(), b: c.b.slice(), k: c.k.slice(), sl: c.sl, sr: c.sr, fr: c.fr, dy: c.dy && c.dy.slice() }; } return p;
};
R.draw = function (x, p, alt) {
  if (!R.img) return; const s = place(p, p.bn, p.sw || p.ko && p.ko.ko); x.save(); if (p.flip) x.scale(-1, 1); if (p.dy) x.translate(0, p.dy); if (p.rot) { x.translate(0, 100); x.rotate(-p.rot * (p.flip ? -1 : 1)); x.translate(0, -100); } x.scale(K * p.sx, -K * p.sy); if (p.pl && R.img2) plate(x, p, alt && R.alt2 || R.img2); else { const I = R.img; if (alt && R.alt) R.img = R.alt; figure(x, p, s); R.img = I; } x.restore();
};
// 兩格之間補中間的樣子：骨頭角度和會飄的東西都內插；換圖或翻面的那一格直接取近的
const SWP2 = (a, b, t) => a && b ? { h: a.h.map((v, i) => lerp(v, b.h[i], t)), b: a.b.map((v, i) => lerp(v, b.b[i], t)), k: a.k.map((v, i) => lerp(v, b.k[i], t)), sl: lerp(a.sl, b.sl, t), sr: lerp(a.sr, b.sr, t), fr: lerp(a.fr, b.fr, t), dy: a.dy && b.dy ? a.dy.map((v, i) => lerp(v, b.dy[i], t)) : b.dy } : b;
R.tween = (a, b, t) => { if (a.pl !== b.pl || a.flip !== b.flip) return t < .5 ? a : b; const r = Object.assign({}, b); for (const k in REST) if (typeof b[k] === 'number' && !DISC[k]) r[k] = lerp(a[k], b[k], t); if (a.vT + a.vS + a.vN + a.vF + a.wN + a.wF === b.vT + b.vS + b.vN + b.vF + b.wN + b.wF) r.bn = blend(a.bn, b.bn, t); r.sx = (1 + r.sq) * r.tw; r.sy = 1 - r.sq; r.sw = SWP2(a.sw, b.sw, t); return r; };
// 任何一個姿勢都能單獨畫（特寫、縮圖用），a 是飄的角度
R.still = (x, p, a) => { p = Object.assign({}, p, { ko: null }); p.bn = bones(p); const s = place(p, p.bn, Object.assign(still(), a)); x.save(); x.scale(1, 1); figure(x, p, s); x.restore(); };
Object.assign(R, { K, LEG, ARM, REST, pose, mix, add, keys, part, stat, PT: D.parts, J: {}, GX, GY });
root.KORIG = R; if (typeof module !== 'undefined') module.exports = G;
})(typeof globalThis !== 'undefined' ? globalThis : this);

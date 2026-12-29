// 精緻角色「機師」：把原圖拆成部位，裝上關節，用程式做動作。
// 只管畫面。對打規則借用別的角色的招式資料，js/sim.js 沒有改。
// 座標：原圖像素，y 往下；K 換成遊戲單位。角度是度，0 朝前、90 朝下、180 朝後。
(function (root) {
const G = root.G, D = root.MECH, J = D.J, PT = D.parts, PI = Math.PI, RAD = PI / 180;
const K = .25, X0 = 296, Y0 = 994; // 腳底中心
const clamp = (v, a, b) => v < a ? a : v > b ? b : v, lerp = (a, b, t) => a + (b - a) * t;
const eo = t => 1 - Math.pow(1 - clamp(t, 0, 1), 3), ei = t => { t = clamp(t, 0, 1); return t * t; }, sm = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
const ang = (a, b) => Math.atan2(b[1] - a[1], b[0] - a[0]), dist = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]);
G.mechImg = null; // 由頁面或測試載入
// ---------- 2D 變換：[a,b,c,d,e,f] ----------
const rotAt = (th, p, q) => { const c = Math.cos(th), s = Math.sin(th); return [c, s, -s, c, q[0] - c * p[0] + s * p[1], q[1] - s * p[0] - c * p[1]]; }; // 繞 p 轉，p 移到 q
const ap = (m, p) => [m[0] * p[0] + m[2] * p[1] + m[4], m[1] * p[0] + m[3] * p[1] + m[5]];
// ---------- 姿勢 ----------
// px,py 骨盆位移；pr 骨盆轉；t1 腰；t2 胸；n 頭；uL,fL,hL 前手上臂、前臂、手掌（方向角）；uR,fR,hR 後手；fL/fR 腳：[x,y,轉]
const REST = { px: 0, py: 0, pr: 0, t1: 0, t2: 0, n: 0, hx: 0, hy: 0, uL: 99, aL: 44.7, hL: 0, uR: 144, aR: 83.5, hR: 0, kL: [0, 0, 0], kR: [0, 0, 0], sL: 0, sR: 0, fistL: 0, fistR: 0, face: '', a1: 0, a2: 0, hb: 0, hf: 0, rot: 0, dy: 0, sq: 0, ground: 1 };
const RA = { uL: ang(J.shL, J.elL) / RAD, aL: ang(J.elL, J.wrL) / RAD, uR: ang(J.shR, J.elR) / RAD, aR: ang(J.elR, J.wrR) / RAD };
REST.uL = RA.uL; REST.aL = RA.aL; REST.uR = RA.uR; REST.aR = RA.aR;
const pose = (o, from) => Object.assign({}, from || REST, o);
const mix = (a, b, t) => { if (t <= 0) return a; if (t >= 1) return b; const r = {}; for (const k in REST) { const x = a[k], y = b[k]; r[k] = Array.isArray(x) ? x.map((v, i) => lerp(v, y[i], t)) : typeof x === 'number' && k !== 'fistL' && k !== 'fistR' && k !== 'ground' ? lerp(x, y, t) : t < .5 ? x : y; } return r; };
const add = (p, o) => { const r = Object.assign({}, p); for (const k in o) r[k] = Array.isArray(o[k]) ? r[k].map((v, i) => v + (o[k][i] || 0)) : r[k] + o[k]; return r; };
// 關鍵格：[[時間, 姿勢, 緩動], ...]
const keys = (L, t) => { if (t <= L[0][0]) return L[0][1]; for (let i = 1; i < L.length; i++) if (t <= L[i][0]) return mix(L[i - 1][1], L[i][1], (L[i][2] || sm)((t - L[i - 1][0]) / (L[i][0] - L[i - 1][0]))); return L[L.length - 1][1]; };
const line = t => clamp(t, 0, 1);

const breathe = (t, k) => { const s = Math.sin(t * .058), c = Math.sin(t * .058 - .9), d = Math.sin(t * .029 + 1); return { py: 5 * s * k, px: 3 * d * k, t1: .012 * s * k, t2: -.03 * s * k, n: .022 * c * k, uL: 2.4 * c * k, aL: -4 * c * k, hL: 5 * Math.sin(t * .058 - 1.6) * k, uR: -2 * c * k, aR: 3 * c * k, hR: -4 * Math.sin(t * .058 - 1.6) * k, a1: .012 * d * k, a2: .03 * Math.sin(t * .029 + .2) * k, hb: .05 * Math.sin(t * .05) * k, hf: .035 * Math.sin(t * .05 - .8) * k }; };
const GUARD = pose({ py: 22, px: 6, t1: .03, uL: 78, aL: -8, hL: 10, uR: 126, aR: 30, hR: 0 });
// 出拳：前手直拳。sim 的判定在第 su+1 到 su+ac 格
const JW = pose({ px: -16, py: 26, t1: -.05, t2: -.07, n: .06, uL: 118, aL: -4, hL: 0, fistL: 1, uR: 140, aR: 52, sL: -10, a1: .03, a2: .05, hb: -.05 });
const JH = pose({ px: 66, py: 46, t1: .1, t2: .1, n: -.12, uL: 13, aL: 13, hL: 0, fistL: 1, uR: 152, aR: 38, hR: 0, sL: 26, sR: -8, kL: [46, 0, 0], kR: [0, 0, 0], a1: -.05, a2: -.1, hb: .12, hf: -.16, face: 'A' });
const JR = pose({ px: 40, py: 34, t1: .05, t2: .04, n: -.05, uL: 70, aL: 6, hL: 0, fistL: 1, uR: 146, aR: 62, sL: 10, kL: [30, 0, 0], a1: .03, a2: .1, hb: -.08, hf: .1 });
// 後手直拳（第二下和重攻擊用）
const CW = pose({ px: -20, py: 30, t1: -.06, t2: -.1, n: .1, uR: 150, aR: 20, fistR: 1, uL: 84, aL: -20, fistL: 0, a1: .03 });
const CH = pose({ px: 96, py: 66, t1: .17, t2: .17, n: -.24, uR: 22, aR: 15, hR: 0, fistR: 1, sR: 46, uL: 116, aL: 24, sL: -26, kL: [70, 0, 0], kR: [18, -6, .1], a1: -.08, a2: -.16, hb: .16, hf: -.2, face: 'A' });
const CR_ = pose({ px: 50, py: 40, t1: .08, t2: .06, n: -.08, uR: 100, aR: 40, fistR: 1, sR: 14, uL: 104, aL: 30, kL: [40, 0, 0], a2: .1, hb: -.08, hf: .1 });
// 貼身時不要整隻手穿過對手：身體少往前、手肘留一點彎
const JN = pose({ px: 0, t1: .03, t2: .05, n: -.05, uL: 30, aL: -2, sL: 4, kL: [16, 0, 0], sR: -4 }, JH), CN = pose({ px: 34, py: 46, t1: .09, t2: .1, n: -.14, uR: 34, aR: 2, sR: 14, sL: -16, kL: [36, 0, 0], kR: [6, 0, .03] }, CH);
const far = (f, sim) => sim && sim.f ? sm((Math.abs(sim.f[0].x - sim.f[1].x) - 122) / 48) : 1;
const strike = (w, h, r, m, t, base) => { const s = m.su, e = m.su + m.ac, B = base || REST; return keys([[0, B], [Math.max(1.6, s * .5), w, eo], [s + 1, h, u => u * u * .35 + u * .65], [e + 1, add(h, { px: 5, uL: 0 }), line], [e + 1 + (m.re) * .45, r, sm], [m.len, B, sm]], t); };
const CROUCH = pose({ py: 150, px: 4, t1: .16, t2: .06, n: -.14, uL: 74, aL: 2, hL: 6, uR: 122, aR: 44, kL: [14, 0, 0], kR: [-6, 0, 0], a1: -.06, a2: -.1 });
const BLOCK = pose({ px: -26, py: 34, t1: -.05, t2: .06, n: .1, uL: 66, aL: -62, hL: -10, uR: 98, aR: -30, hR: 0, sR: 12, a1: .05, a2: .09 });
const JUP = pose({ py: -20, t1: .07, t2: .02, n: -.06, uL: 60, aL: 8, uR: 158, aR: 118, hR: 0, kL: [-46, -150, .1], kR: [74, -60, .22], a1: .1, a2: .22, hb: .3, hf: .22, ground: 0 });
const JDN = pose({ py: -20, t1: .04, t2: .02, n: .08, uL: 44, aL: 6, uR: 172, aR: 120, kL: [-30, -56, .28], kR: [40, -20, .34], a1: -.22, a2: -.5, hb: -.5, hf: -.4, ground: 0 });
const LAND = pose({ py: 120, t1: .16, t2: .08, n: -.02, uL: 80, aL: 30, uR: 140, aR: 70, a1: .06, a2: .12, hb: .2, hf: .14 });
const DASH = pose({ px: 60, py: 60, t1: .24, t2: .1, n: -.24, uL: 88, aL: 14, uR: 168, aR: 96, kL: [40, -6, 0], kR: [60, -22, .3], a1: .24, a2: .4, hb: .28, hf: .24 });
const BDASH = pose({ px: -50, py: 30, t1: -.12, t2: -.04, n: .12, uL: 60, aL: 10, uR: 128, aR: 60, kL: [-34, -26, -.12], kR: [-20, -8, 0], a1: -.2, a2: -.36, hb: -.25, hf: -.3 });
// 被打：頭先被甩開，身體晚兩格跟上
const HH = pose({ px: -58, py: 20, t1: -.13, t2: -.22, n: -.3, uL: 62, aL: 20, hL: 14, uR: 116, aR: 60, hR: -12, kL: [-16, 0, 0], kR: [-30, 0, 0], a1: -.12, a2: -.26, hb: -.34, hf: -.42, face: 'H' });
const HH0 = pose({ px: -18, py: 6, t1: -.03, t2: -.08, n: -.36, uL: 84, aL: 32, uR: 134, aR: 76, a1: 0, a2: 0, hb: .3, hf: .36, face: 'H' });
const HL = pose({ px: -46, py: 56, t1: .24, t2: .2, n: .16, uL: 84, aL: 58, hL: 14, uR: 116, aR: 44, hR: -10, sR: 14, kL: [-10, 0, 0], kR: [-24, 0, 0], a1: .16, a2: .3, hb: .24, hf: .3, face: 'H' });
const AIRH = pose({ py: -30, t1: -.12, t2: -.2, n: -.24, uL: 20, aL: 40, uR: 104, aR: 60, kL: [-70, -90, -.3], kR: [30, -60, .2], a1: .2, a2: .4, hb: .3, hf: .3, face: 'H', ground: 0 });
const LIE = pose({ py: 0, t1: -.03, t2: -.08, n: -.16, uL: 40, aL: 70, uR: 128, aR: 100, kL: [-90, -40, -.3], kR: [40, -10, .1], a1: .05, a2: .1, face: 'H', ground: 0 });
const WIN = pose({ py: -4, t1: -.05, t2: -.05, n: -.02, uL: 100, aL: 60, uR: 128, aR: 52, hR: 0, a1: .02 });
const THROW = pose({ px: 60, py: 50, t1: .16, t2: .1, n: -.14, uL: 20, aL: 6, uR: 40, aR: 10, sR: 34, kL: [50, 0, 0] });
// 走路：一腳踩住時往後的速度剛好等於前進速度，腳才不會滑
function walk(t, v) { // v：每格移動的遊戲單位，倒退為負
  const T = v > 0 ? 34 : 32, duty = .6, vp = Math.abs(v) / K, A = vp * T * duty / 2, dir = Math.sign(v); let u = (t / T) % 1; if (dir < 0) u = 1 - u;
  const foot = w => { w = ((w % 1) + 1) % 1; if (w < duty) return [A - 2 * A * w / duty, 0, 0]; const s = (w - duty) / (1 - duty), q = sm(s); return [-A + 2 * A * q, -46 * Math.sin(PI * s) * (1 - .25 * s), dir * (.34 * Math.sin(PI * clamp(s * 1.5, 0, 1)) - .16 * Math.sin(PI * clamp(s * 1.5 - .5, 0, 1)))]; };
  const L = foot(u), R = foot(u + .5), c = Math.cos(u * 2 * PI), s = Math.sin(u * 2 * PI), b = Math.cos(u * 4 * PI - .5), on = 1;
  return pose({ px: 14 * dir + 5 * s, py: 14 + 9 * b, pr: .012 * s, t1: .05 * dir + .016 * b, t2: .03 * c, n: -.04 * dir - .02 * c - .014 * b, uL: RA.uL - 8 + 13 * c, aL: RA.aL - 16 + 10 * Math.cos(u * 2 * PI - .6), hL: 8 * Math.cos(u * 2 * PI - 1.4), uR: RA.uR - 10 - 12 * c, aR: RA.aR - 18 - 12 * Math.cos(u * 2 * PI - .6), hR: -8 * Math.cos(u * 2 * PI - 1.4), sL: 6 * c, sR: -5 * c,
    kL: [L[0] - 46, L[1], L[2]], kR: [R[0] + 46, R[1], R[2]], a1: .05 * dir + .05 * s, a2: .08 * dir + .11 * Math.sin(u * 2 * PI - .8), hb: .1 * dir + .07 * Math.sin(u * 4 * PI - 1.2), hf: .08 * dir + .06 * Math.sin(u * 4 * PI - 1.8) });
}
function base(f, sim, tt) {
  const t = f.t, ix = f.i * 37; let p;
  switch (f.st) {
    case 'walkF': return walk(t, f.c.walkF); case 'walkB': return walk(t, -f.c.walkB);
    case 'crouch': return add(CROUCH, breathe(tt + ix, .6));
    case 'jsq': return mix(REST, LAND, .7);
    case 'air': return mix(JDN, JUP, sm((f.vy / 12 + 1) / 2)); case 'airdash': return DASH;
    case 'land': return LAND; case 'dash': return DASH; case 'bdash': return BDASH; case 'block': return f.crouch ? pose({ py: 150, kL: CROUCH.kL, kR: CROUCH.kR, t1: .1, uL: 50, aL: -70, uR: 92, aR: -50, sR: 12 }) : BLOCK;
    case 'atk': { const id = f.move.id, m = f.move.d; const fr = far(f, sim); if (id === 'A1') return strike(JW, mix(JN, JH, fr), JR, m, t); if (id === 'A2' || id === 'A3' || id[0] === 's') return strike(CW, mix(CN, CH, fr), CR_, m, t);
      if (id[0] === 'c') { const lo = o => pose({ py: 150, kL: [20, 0, 0], kR: [-6, 0, 0], t1: .2, t2: .1, n: -.16, uL: 74, aL: 2, uR: 128, aR: 44, ...o }); return id === 'cA' ? strike(lo({ uL: 112, aL: 0, fistL: 1 }), lo({ px: 40, uL: 26, aL: 26, sL: 20, fistL: 1, face: 'A' }), lo({ uL: 66, aL: 14, fistL: 1 }), m, t, CROUCH) : strike(lo({ uR: 140, aR: 60, fistR: 1 }), pose({ py: 10, px: 40, t1: .02, t2: -.08, n: -.06, uR: -22, aR: -66, sR: 40, fistR: 1, uL: 110, aL: 40, face: 'A' }), lo({ uR: 60, aR: 0, fistR: 1 }), m, t, CROUCH); }
      const A = f.vy > 0 ? JUP : JDN; return id === 'jA' ? strike(pose({ uL: 110, aL: 10, fistL: 1 }, A), pose({ uL: 34, aL: 30, sL: 20, t2: .1, fistL: 1, face: 'A' }, A), A, m, t, A) : strike(pose({ uR: 160, aR: 60, fistR: 1, t2: -.1 }, A), pose({ uR: 44, aR: 34, sR: 40, t1: .16, t2: .14, n: -.1, fistR: 1, face: 'A' }, A), A, m, t, A); }
    case 'throw': return strike(GUARD, THROW, GUARD, { su: 4, ac: 3, re: 20, len: 30 }, t); case 'throwing': return THROW;
    case 'hit': { const S = Math.max(9, f.stun), q = t / S; const h = f.crouch ? pose({ py: 150, kL: CROUCH.kL, kR: CROUCH.kR }, HL) : pose({}, f.hitHi === false ? HL : HH); if (f.stun > 18) for (const k of ['px', 't1', 't2', 'n', 'hb', 'hf']) h[k] *= 1.35; const h0 = h.t2 < 0 ? HH0 : mix(REST, h, .55); return keys([[0, h0], [3, h, eo], [S * .5, add(h, { px: 6, n: .05, hb: .2, hf: .3 }), sm], [S * .8, mix(h, pose({ face: '' }, GUARD), .7), sm], [S, GUARD, sm]], t); }
    case 'launch': case 'thrown': case 'cine': p = pose({}, AIRH); p.rot = f.st === 'thrown' ? -.4 - (f.spin || 0) : -clamp(.6 - f.vy * .055, .1, 1.45); p.dy = 0; return p;
    case 'down': p = pose({ rot: -1.5, dy: -68 + Math.max(0, 6 - t) * 2 }, LIE); if (f.hp <= 0) p.face = 'B'; return p;
    case 'wake': { const q = clamp(t / 14, 0, 1), a = pose({ rot: -1.5, dy: -68 }, LIE), c = pose({ rot: -.12, face: '' }, LAND); return q < .6 ? mix(a, c, sm(q / .6)) : mix(c, REST, sm((q - .6) / .4)); }
    case 'win': return add(WIN, breathe(tt, 1.2));
  }
  return add(REST, breathe(tt + ix, 1));
}
// 換動作時用 4 到 6 格接過去，不要跳格
const mem = new WeakMap();
const FAST = { hit: 0, atk: 2, launch: 1, down: 4, block: 3, walkF: 6, walkB: 6, idle: 7, crouch: 5, air: 3, land: 2, dash: 3, bdash: 3, jsq: 2 };
function mechPose(f, sim, tt) {
  let p = base(f, sim, tt), m = mem.get(f); const id = f.st + (f.st === 'atk' ? f.move.id : '') + (f.st === 'block' && f.crouch ? 'c' : ''); if (!m) mem.set(f, m = { id: '', cur: p, from: p, n: 99, len: 1, tt: -1, bl: 200 + f.i * 80 });
  if (m.tt !== tt || m.id !== id) { if (m.id !== id || (f.t < m.t)) { m.from = m.cur; m.n = 0; m.len = FAST[f.st] == null ? 4 : FAST[f.st]; m.id = id; } else m.n++; m.t = f.t; m.tt = tt; }
  if (m.n < m.len) p = mix(m.from, p, sm((m.n + 1) / (m.len + 1))); m.cur = p;
  p = Object.assign({}, p); if (!p.face && ['idle', 'walkF', 'walkB', 'crouch', 'win'].includes(f.st)) { const b = tt % 214; if (b > 190 && b < 197) p.face = 'B'; } // 眨眼
  return solve(p);
}
// ---------- 解出每個關節的位置 ----------
function leg(h, a, l1, l2, sgn) { let dx = a[0] - h[0], dy = a[1] - h[1], d = Math.hypot(dx, dy), mx = (l1 + l2) * .9985; if (d > mx) { dx *= mx / d; dy *= mx / d; d = mx; } d = Math.max(d, Math.abs(l1 - l2) + 8); const A = Math.atan2(dy, dx), c = clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1), th = A - sgn * Math.acos(c); const k = [h[0] + Math.cos(th) * l1, h[1] + Math.sin(th) * l1], e = [h[0] + dx, h[1] + dy]; return { th, sh: ang(k, e), k, e }; }
const LEN = { r1: dist(J.hipR, J.knR), r2: dist(J.knR, J.anR), l1: dist(J.hipL, J.knL), l2: dist(J.knL, J.anL) }, TH = { r1: ang(J.hipR, J.knR), r2: ang(J.knR, J.anR), l1: ang(J.hipL, J.knL), l2: ang(J.knL, J.anL) };
function solve(p) {
  const s = p.s = {}; let py = p.py; const tL = [J.anL[0] + p.kL[0], J.anL[1] + p.kL[1]], tR = [J.anR[0] + p.kR[0], J.anR[1] + p.kR[1]]; let P;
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
  return Object.assign(p, { F: tip(AL, 46), B: tip(AR, 46), f: [...g(L.e), 0], b: [...g(R.e), 0], sx: 1 + p.sq, sy: 1 - p.sq, dx: 0, wa: 0, a: 1, headG: g(s.nk) });
}
// ---------- 畫 ----------
let stat = { q: 0, t: 0 }; G.mechStat = stat;
function part(x, n, st) {
  const P = PT[n], I = G.mechImg, [ax, ay] = P.a, [ox, oy] = P.o, m = st.m; if (!P.j.length) { x.save(); x.transform(...m); x.drawImage(I, ax, ay, P.a[2], P.a[3], ox, oy, P.a[2], P.a[3]); x.restore(); return; }
  const A = st.a, js = P.j.map(k => J[k]), N = js.length, tf = (px, py, w) => { for (let i = N - 1; i >= 0; i--) { const th = A[i] * w[i]; if (th) { const c = Math.cos(th), s = Math.sin(th), dx = px - js[i][0], dy = py - js[i][1]; px = js[i][0] + c * dx - s * dy; py = js[i][1] + s * dx + c * dy; } } return [m[0] * px + m[2] * py + m[4], m[1] * px + m[3] * py + m[5]]; };
  for (const c of P.c) {
    const [x0, y0, x1, y1] = c, w = x1 - x0, h = y1 - y0, a = tf(x0 + ox, y0 + oy, c[4]), b = tf(x1 + ox, y0 + oy, c[5]), d = tf(x1 + ox, y1 + oy, c[6]), e = tf(x0 + ox, y1 + oy, c[7]);
    const ex = a[0] + d[0] - b[0] - e[0], ey = a[1] + d[1] - b[1] - e[1];
    if (ex * ex + ey * ey < 2.6) { quad(x, I, ax + x0, ay + y0, w, h, a, b, e, P); stat.q++; }
    else { tri(x, I, ax + x0, ay + y0, w, h, a, b, e, a, b, e, P, 0); tri(x, I, ax + x0, ay + y0, w, h, [a[0] + ex * 0 + (b[0] + e[0] - d[0]) - a[0], b[1] + e[1] - d[1]], b, e, b, d, e, P, 1); stat.t += 2; }
  }
}
// 相鄰的格子多畫 0.6 像素，接縫才不會透光
function quad(x, I, sx, sy, w, h, a, b, e, P) { const g = 1, l = Math.min(g, sx - P.a[0]), t = Math.min(g, sy - P.a[1]), r = Math.min(g, P.a[0] + P.a[2] - sx - w), u = Math.min(g, P.a[1] + P.a[3] - sy - h); x.save(); x.transform((b[0] - a[0]) / w, (b[1] - a[1]) / w, (e[0] - a[0]) / h, (e[1] - a[1]) / h, a[0], a[1]); x.drawImage(I, sx - l, sy - t, w + l + r, h + t + u, -l, -t, w + l + r, h + t + u); x.restore(); }
// o,b,e：這一格的原點、右上、左下對應到哪裡；p,q,r：要畫的三角形
function tri(x, I, sx, sy, w, h, o, b, e, p, q, r, P) { const cx = (p[0] + q[0] + r[0]) / 3, cy = (p[1] + q[1] + r[1]) / 3, G1 = v => { const dx = v[0] - cx, dy = v[1] - cy, l = Math.hypot(dx, dy) || 1, k = 1 + 1.3 / l; return [cx + dx * k, cy + dy * k]; }; const A = G1(p), B = G1(q), C = G1(r); x.save(); x.beginPath(); x.moveTo(A[0], A[1]); x.lineTo(B[0], B[1]); x.lineTo(C[0], C[1]); x.closePath(); x.clip();
  const g = 1.5, l = Math.min(g, sx - P.a[0]), t = Math.min(g, sy - P.a[1]), R = Math.min(g, P.a[0] + P.a[2] - sx - w), u = Math.min(g, P.a[1] + P.a[3] - sy - h); x.transform((b[0] - o[0]) / w, (b[1] - o[1]) / w, (e[0] - o[0]) / h, (e[1] - o[1]) / h, o[0], o[1]); x.drawImage(I, sx - l, sy - t, w + l + R, h + t + u, -l, -t, w + l + R, h + t + u); x.restore(); }
G.mechFigure = function (x, p) { // 原圖座標
  const s = p.s, d = n => part(x, n, s[n]); x.imageSmoothingEnabled = true; x.imageSmoothingQuality = 'high';
  d(p.fistL ? 'fistL' : 'handL'); d('foreL'); d(p.uL < 62 ? 'sleeveLp' : 'sleeveL'); d('legL'); d('bootL'); d('legR'); d('bootR'); d('torso'); d('apron'); d('head'); if (p.face) part(x, 'face' + p.face, { m: s.head.m }); d(p.fistR ? 'fistR' : 'handR'); d('foreR'); if (p.uR < 78) part(x, 'sleeveLp', s.sleeveRp); else d('sleeveR');
};
const orig = { getPose: G.getPose, drawFighter: G.drawFighter, stepChains: G.stepChains, drawHead: G.drawHead, drawBones: G.drawBones, joints: G.joints };
G.mechPose = mechPose; G.mechSolve = solve; G.mechP = { REST, JW, JH, JR, CW, CH, JN, CN, HH, HH0, HL, CROUCH, BLOCK, JUP, JDN, LAND, DASH, BDASH, AIRH, LIE, WIN, THROW, GUARD, pose, mix, add, walk };
G.getPose = (f, sim, tt) => f.key === 'mech' ? mechPose(f, sim, tt) : orig.getPose(f, sim, tt);
G.stepChains = (f, p, v, w) => { if (f.key === 'mech') { v.chains = v.chains || {}; v.key = 'mech'; return; } return orig.stepChains(f, p, v, w); };
G.drawFighter = function (x, f, p, v, o) {
  if (f.key !== 'mech') return orig.drawFighter(x, f, p, v, o); if (!G.mechImg) return;
  x.save(); if (p.dy) x.translate(0, p.dy); if (p.rot) { x.translate(0, 100); x.rotate(-p.rot); x.translate(0, -100); } x.scale(K * p.sx, -K * p.sy); x.translate(-X0, -Y0); if (o && o.alt && G.mechAlt) { const I = G.mechImg; G.mechImg = G.mechAlt; G.mechFigure(x, p); G.mechImg = I; } else G.mechFigure(x, p); x.restore();
};
G.drawHead = function (x, key, face, alt) { if (key !== 'mech') return orig.drawHead(x, key, face, alt); if (!G.mechImg) return; const I = G.mechImg; if (alt && G.mechAlt) G.mechImg = G.mechAlt; x.save(); x.scale(.52, -.52); x.translate(-438, -98); const m = [1, 0, 0, 1, 0, 0]; part(x, 'head', { m, a: [0, 0] }); const F = { h: 'faceH', k: 'faceB', a: 'faceA' }[face]; if (F) part(x, F, { m }); x.restore(); G.mechImg = I; };
G.drawBones = (x, f, p) => f.key === 'mech' ? G.drawFighter(x, f, p, null, {}) : orig.drawBones(x, f, p);
// ---------- 對打資料：借雷咕的，只改名字和走路速度 ----------
const V = G.CH.volt; G.CH.mech = Object.assign({}, V, { key: 'mech', name: '機師', animal: '人', w: 58, sw: 40, el: 'gear', elName: '機', walkF: 3.4, walkB: 2.8, airDash: false });
if (G.LIKE) { G.LIKE.mech = { far: { walk: 6, dash: 2, wait: 1 }, mid: { walk: 5, dash: 1.5, A3: 2, wait: 1, back: 1 }, near: { str: 6, low: 1.5, A3: 1, back: 2, wait: 2 } }; G.ENDER.mech = ['s1']; }
// 測試版只有拳腳：把特殊技、爆燈、摔都關掉
G.mechOnly = sim => { sim.motion = () => null; const st = sim.step.bind(sim), ok = ~(G.BTN.S | G.BTN.X | G.BTN.T); sim.step = (a, b) => { sim.f[0].meter = sim.f[1].meter = 0; if ((a & G.BTN.A) && (a & G.BTN.B)) a &= ~G.BTN.B; if ((b & G.BTN.A) && (b & G.BTN.B)) b &= ~G.BTN.B; st(a & ok, b & ok); }; return sim; };
})(typeof globalThis !== 'undefined' ? globalThis : this);

// ---------- 命中特效、場景、對手換色 ----------
(function (root) {
const G = root.G, PI = Math.PI, W = 1280, H = 720, R = (a, b) => a + Math.random() * (b - a);
G.EL.gear = { c: '#ffb45e', hot: '#fff1cf', deep: '#b4561e', rgb: [255, 180, 94], name: '機' };
const V = G.View.prototype, ev = V.event, em = V.emit;
V.event = function (e, sim) {
  const at = e.i != null && sim.f[1 - e.i];
  if (e.type === 'hit' && at && at.key === 'mech') { // 金屬火花，蓋不住拳頭
    const p = this.pose && this.pose[at.i], id = at.move && at.move.id, q = p ? G.toWorld(at, p, id === 'A1' || id === 'cA' || id === 'jA' ? p.F : p.B) : [e.x, e.y], x = q[0], y = q[1], d = at.face, b = e.pow > 1, fx = this.fx;
    fx.add({ k: 'star', x: x + d * 24, y, r: b ? 66 : 42, life: b ? 9 : 7, a: R(-.2, .5), col: '#ffe9c4', gc: '#8a4a16' }); fx.add({ k: 'ring', x: x + d * 24, y, r0: 22, r1: b ? 84 : 54, w: b ? 4 : 2.6, col: '#ffcf8a', life: 11 }); for (let i = 0; i < (b ? 16 : 9); i++) { const a = (d > 0 ? 0 : PI) + R(-1.2, 1.2), v = R(4, b ? 14 : 10); fx.add({ k: 'spark', x: x + d * 24 + Math.cos(a) * 16, y: y + Math.sin(a) * 16, vx: Math.cos(a) * v, vy: Math.sin(a) * v + 2, g: .5, life: R(12, 24), col: '#ffa93a', w: R(1.4, 2.8) }); } fx.dust(e.x, b ? 5 : 2, 4);
    this.fl[e.i] = b ? 3 : 2; this.shake(b ? 11 : 5); this.combo[at.i] = { n: e.n, t: 0, dmg: sim.f[e.i].comboDmg, el: 'gear' }; return;
  }
  return ev.call(this, e, sim);
};
V.emit = function (sim, f, p) { // 揮拳只留一道淡淡的殘影
  if (f.key !== 'mech') return em.call(this, sim, f, p); const tr = this.trail[f.i], id = f.st === 'atk' && f.move ? f.move.id : null, m = id && f.move.d;
  if (m && m.kind !== 'A' && f.t >= m.su - 1 && f.t <= m.su + 2) { const q = G.toWorld(f, p, id === 'A1' || id === 'cA' || id === 'jA' ? p.F : p.B); tr.push({ x: q[0] - f.face * 10, y: q[1], t: 0, w: m.kind === 'A' ? 6 : 9, el: 'gear' }); } for (const q of tr) q.t++; while (tr.length && tr[0].t > 7) tr.shift();
};
// 橘色換成藍綠色，膚色和圍裙不動
G.mechTint = function (img) { const w = img.width, h = img.height, c = G.mk(w, h), x = c.getContext('2d'); x.drawImage(img, 0, 0); const D = x.getImageData(0, 0, w, h), a = D.data; for (let i = 0; i < a.length; i += 4) { const r = a[i], g = a[i + 1], b = a[i + 2], mx = Math.max(r, g, b), mn = Math.min(r, g, b); if (mx < 40 || r < g || g < b) continue; const s = (mx - mn) / mx, k = Math.max(0, Math.min(1, (s - .54) / .12)); if (!k) continue; const hue = (g - b) / (mx - mn + 1e-6); if (hue > .82) continue; a[i] += (mn * .9 - r) * k; a[i + 1] += (mn + (mx - mn) * .62 - g) * k; a[i + 2] += (mn + (mx - mn) * .72 - b) * k; } x.putImageData(D, 0, 0); return c; };
// 工坊：淺色牆面，深色衣服才看得清楚
class Shop {
  constructor() {
    this.clean = true; let sd = 11; const rn = () => { sd = (sd * 16807) % 2147483647; return sd / 2147483647; }, rr = (a, b) => a + rn() * (b - a), mk = (w, h, fn) => { const c = G.mk(w, h); fn(c.getContext('2d'), w, h); return c; };
    const gear = (x, X, Y, r, n, c1, c2, a) => { x.save(); x.translate(X, Y); x.rotate(a || 0); x.fillStyle = c1; x.beginPath(); for (let i = 0; i < n; i++) { const s = PI * 2 / n, q = i * s; x.arc(0, 0, r, q, q + s * .5); x.arc(0, 0, r * .86, q + s * .55, q + s * .95); } x.closePath(); x.fill(); x.fillStyle = c2; x.beginPath(); x.arc(0, 0, r * .68, 0, 7); x.fill(); x.fillStyle = c1; for (let i = 0; i < 5; i++) { x.save(); x.rotate(i * PI * .4); x.fillRect(-r * .07, 0, r * .14, r * .72); x.restore(); } x.beginPath(); x.arc(0, 0, r * .22, 0, 7); x.fill(); x.restore(); }; this.gear = gear;
    this.wall = mk(1900, 640, (x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#b9ab9d'); g.addColorStop(.7, '#d6c9bd'); g.addColorStop(1, '#cdbfb2'); x.fillStyle = g; x.fillRect(0, 0, w, h); x.strokeStyle = '#ab9c8d'; x.lineWidth = 2; for (let X = 0; X < w; X += 158) { x.beginPath(); x.moveTo(X, 0); x.lineTo(X, h); x.stroke(); for (let y = 30; y < h; y += 122) { x.fillStyle = '#a69786'; x.beginPath(); x.arc(X + 12, y, 3.4, 0, 7); x.fill(); x.beginPath(); x.arc(X - 12, y, 3.4, 0, 7); x.fill(); } } x.beginPath(); x.moveTo(0, 236); x.lineTo(w, 236); x.stroke();
      // 圓窗
      const cx = 950, cy = 292; x.fillStyle = '#94846f'; x.beginPath(); x.arc(cx, cy, 214, 0, 7); x.fill(); x.fillStyle = '#efe6d8'; x.beginPath(); x.arc(cx, cy, 190, 0, 7); x.fill(); x.save(); x.beginPath(); x.arc(cx, cy, 190, 0, 7); x.clip(); x.fillStyle = '#dccfbf'; for (const [a, b, c] of [[-170, 60, 90], [-90, 110, 70], [-20, 40, 60], [40, 90, 90], [120, 30, 80]]) x.fillRect(cx + a, cy + 190 - b - 60, c, 300); x.fillStyle = '#cfc0ae'; x.fillRect(cx - 200, cy + 130, 400, 90); x.restore(); x.strokeStyle = '#94846f'; x.lineWidth = 11; for (let i = 0; i < 4; i++) { x.beginPath(); x.moveTo(cx + Math.cos(i * PI / 4 + .2) * 200, cy + Math.sin(i * PI / 4 + .2) * 200); x.lineTo(cx - Math.cos(i * PI / 4 + .2) * 200, cy - Math.sin(i * PI / 4 + .2) * 200); x.stroke(); } x.fillStyle = '#94846f'; x.beginPath(); x.arc(cx, cy, 44, 0, 7); x.fill(); x.fillStyle = '#b3a28b'; x.beginPath(); x.arc(cx, cy, 28, 0, 7); x.fill(); });
    this.mid = mk(2100, 560, (x, w, h) => { // 管線、層架、工作台
      const pipe = (p, r) => { x.lineCap = 'round'; x.lineJoin = 'round'; for (const [c, k] of [['#7d6c5a', 2], ['#a08d76', 1.3], ['#b9a68d', .45]]) { x.strokeStyle = c; x.lineWidth = r * k; x.beginPath(); p.forEach((q, i) => x[i ? 'lineTo' : 'moveTo'](q[0], q[1] - (k < 1 ? r * .35 : 0))); x.stroke(); } }; pipe([[-20, 70], [430, 70], [430, 330], [520, 330]], 17); pipe([[2120, 110], [1640, 110], [1640, 400]], 17); pipe([[-20, 120], [300, 120], [300, 560]], 11);
      for (const [X, Y, l] of [[90, 250, 260], [1720, 230, 300], [1720, 360, 300]]) { x.fillStyle = '#7a6855'; x.fillRect(X, Y, l, 12); let q = X + 14; while (q < X + l - 40) { const bw = rr(20, 42), bh = rr(24, 74); x.fillStyle = ['#8d7a66', '#a58a63', '#6f6a63', '#9a6f4c'][rn() * 4 | 0]; x.fillRect(q, Y - bh, bw, bh); x.fillStyle = 'rgba(255,245,225,.18)'; x.fillRect(q, Y - bh, bw * .3, bh); q += bw + rr(5, 18); } }
      x.fillStyle = '#6f5d4c'; x.fillRect(60, 420, 330, 18); x.fillRect(84, 438, 18, 130); x.fillRect(346, 438, 18, 130); x.fillStyle = '#8f7a62'; x.fillRect(60, 414, 330, 8); x.fillStyle = '#7c7369'; x.fillRect(130, 372, 74, 42); x.fillRect(116, 362, 102, 14); });
    this.floor = mk(64, 256, (x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#8a7664'); g.addColorStop(.2, '#a08a75'); g.addColorStop(1, '#75614f'); x.fillStyle = g; x.fillRect(0, 0, w, h); }); this.mote = []; for (let i = 0; i < 20; i++) this.mote.push([rr(0, W), rr(0, H), rr(.4, 1.2), rr(0, 9)]);
  }
  draw(x, cam, t) { const z = cam.z, GY = cam.gy, hor = GY - 62 * z + cam.y * z * .85, L = (img, k, bot, zz) => { const w = img.width * zz, h = img.height * zz; x.drawImage(img, 640 - w / 2 - cam.x * k * zz + cam.sx * k, bot - h, w, h); }; x.fillStyle = '#b9ab9d'; x.fillRect(0, 0, W, H); const zw = .86 + (z - 1) * .3; L(this.wall, .3, hor + 6, Math.max(zw, (hor + 6) / 640)); const zz = .84 + (z - 1) * .5, G0 = (X, Y, r, n, s) => this.gear(x, 640 + (X - cam.x * .42) * zz + cam.sx * .4, hor - Y * zz, r * zz, n, '#8b7963', '#c9bbab', t * s); G0(-560, 470, 92, 16, .003); G0(-430, 372, 58, 11, -.0045); G0(610, 455, 104, 18, -.0026); L(this.mid, .5, hor + 10, zz);
    x.drawImage(this.floor, 0, 0, 64, 256, 0, hor, W, H - hor); x.strokeStyle = 'rgba(70,52,38,.4)'; x.lineWidth = 2.4; x.beginPath(); for (let i = -16; i <= 16; i++) { const q = i * 105; x.moveTo(640 + (q - cam.x) * z * .84 + cam.sx, hor); x.lineTo(640 + (q - cam.x) * z * 1.5 + cam.sx, H + 20); } x.stroke(); x.fillStyle = '#6d5a49'; x.fillRect(0, hor - 9 * z, W, 11 * z); x.fillStyle = '#8c7762'; x.fillRect(0, hor - 9 * z, W, 3 * z);
    const g = x.createLinearGradient(0, hor, 0, H); g.addColorStop(0, 'rgba(255,240,214,.34)'); g.addColorStop(1, 'rgba(255,240,214,0)'); x.fillStyle = g; const m = 640 - cam.x * .5; x.beginPath(); x.moveTo(m - 190, hor); x.lineTo(m + 150, hor); x.lineTo(m + 330, H); x.lineTo(m - 420, H); x.fill(); }
  petals(x, cam, t) { x.fillStyle = '#fff6e2'; for (const q of this.mote) { q[1] -= .16 * q[2]; if (q[1] < -5) q[1] = H; const X = ((q[0] + Math.sin(t * .008 + q[3]) * 30 - cam.x * .7) % W + W) % W; x.globalAlpha = .35; x.beginPath(); x.arc(X, q[1], 1.8 * q[2], 0, 7); x.fill(); } x.globalAlpha = 1; }
}
G.Shop = Shop;
})(typeof globalThis !== 'undefined' ? globalThis : this);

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
const REST = { px: 0, py: 0, pr: 0, t1: 0, t2: 0, n: 0, hx: 0, hy: 0, uL: 99, aL: 44.7, hL: 0, uR: 144, aR: 83.5, hR: 0, kL: [0, 0, 0], kR: [0, 0, 0], sL: 0, sR: 0, fistL: 0, fistR: 0, face: '', a1: 0, a2: 0, hb: 0, hf: 0, rot: 0, dy: 0, sq: 0, ground: 1, spr: '', sj: [0, 0, 0, 0, 0, 0], sr: 0, st: 1, flip: 0 };
const RA = { uL: ang(J.shL, J.elL) / RAD, aL: ang(J.elL, J.wrL) / RAD, uR: ang(J.shR, J.elR) / RAD, aR: ang(J.elR, J.wrR) / RAD };
REST.uL = RA.uL; REST.aL = RA.aL; REST.uR = RA.uR; REST.aR = RA.aR;
const pose = (o, from) => Object.assign({}, from || REST, o);
const mix = (a, b, t) => { if (t <= 0) return a; if (t >= 1) return b; if (a.spr !== b.spr) return a; // 畫好的姿勢圖不能和關節人混在一起，時間到直接換
  const r = {}; for (const k in REST) { const x = a[k], y = b[k]; r[k] = Array.isArray(x) ? x.map((v, i) => lerp(v, y[i], t)) : typeof x === 'number' && k !== 'fistL' && k !== 'fistR' && k !== 'ground' && k !== 'flip' ? lerp(x, y, t) : t < .5 ? x : y; } return r; };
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
// ---------- 時間軸：[[時間, 姿勢, 緩動], ...]，姿勢圖之間直接換格，同一張圖之間補動作 ----------
const SPN = { kick: ['torso', 'leg', 'arm', 'hair', 'apron'], knee: ['torso', 'leg', 'shin', 'hair', 'apron'], sweep: ['torso', 'leg', 'arm', 'hair', 'apron'], back: ['torso', 'armL', 'armR', 'head', 'bow'], air: ['torso', 'head', 'armU', 'armD', 'legU', 'legD'], down: ['torso', 'head', 'armU', 'knee'] };
const S = (n, j, o) => { const a = [0, 0, 0, 0, 0, 0]; for (const k in j) a[SPN[n].indexOf(k)] = j[k]; return Object.assign({}, REST, { spr: n, sj: a, ground: 0 }, o); };
const gap = (f, sim) => sim && sim.f ? Math.abs(sim.f[0].x - sim.f[1].x) : 200;
const reachX = (f, sim, r) => clamp(gap(f, sim) - 30 - r, -54, 10) / K; // 腳底剛好踩在對手身上，不要整隻腳穿過去
// 側踢的一整套：收腿、踢直（拉長一格）、定住、收回
const kickSet = (px, o) => { o = o || {}; const lift = o.lift || 0, lean = o.lean || 0; return {
  cham: S('knee', { torso: -.1 + lean, leg: .1, shin: -.16, hair: -.1, apron: .1 }, { px: px * .3, sq: .02 }), cham2: S('knee', { torso: -.16 + lean, leg: -.1, shin: -.5, hair: .1, apron: -.1 }, { px: px * .5 }),
  smear: S('kick', { torso: .1 + lean, leg: .3 + lift, arm: .3, hair: .3, apron: .3 }, { px, st: .84 }), hit: S('kick', { torso: -.05 + lean, leg: -.05 + lift, arm: -.12, hair: -.35, apron: -.3 }, { px: px + 22, st: 1.13, sq: .03 }),
  hold: S('kick', { torso: 0 + lean, leg: 0 + lift, arm: .03, hair: .12, apron: .12 }, { px: px + 10, st: 1 }), hold2: S('kick', { torso: .02 + lean, leg: .05 + lift, arm: .06, hair: 0, apron: .04 }, { px: px + 4, st: .98 }), back: S('kick', { torso: .1 + lean, leg: .42 + lift, arm: .2, hair: .2, apron: .2 }, { px, st: .86 }) }; };
const WIND = pose({ px: -46, py: 80, t1: -.02, t2: -.12, n: .1, uR: 158, aR: 28, fistR: 1, uL: 62, aL: -30, sR: -16, kL: [26, 0, 0], kR: [-30, 0, 0], a1: .06, a2: .1, hb: -.1, face: 'A' });
const PUNCH = pose({ px: 150, py: 104, t1: .24, t2: .2, n: -.34, uR: 12, aR: 9, hR: 0, fistR: 1, sR: 60, uL: 150, aL: 74, sL: -30, kL: [120, 0, 0], kR: [-20, -4, .16], a1: -.16, a2: -.34, hb: .3, hf: -.4, face: 'A' });
const PUNCH2 = add(PUNCH, { px: 34, uR: -5, aR: -5, hb: .2 });
const PNEAR = pose({ px: 60, sR: 30, kL: [60, 0, 0], uR: 20, aR: 4 }, PUNCH), PNEAR2 = add(PNEAR, { px: 26, uR: -6 });
const POWER = pose({ px: -4, py: 66, t1: -.02, t2: -.1, n: .14, uL: 62, aL: 12, fistL: 1, uR: 150, aR: 62, fistR: 1, kL: [44, 0, 0], kR: [-44, 0, 0], a1: .05, a2: .16, hb: .1, hf: .2, face: 'A' });
const TIRED = pose({ px: 10, py: 120, t1: .22, t2: .16, n: .02, uL: 88, aL: 74, uR: 118, aR: 70, kL: [20, 0, 0], kR: [-20, 0, 0], a1: .05, a2: .1, face: 'B' });
const LIFT = pose({ px: 0, py: 30, t1: -.05, t2: -.08, n: -.1, uL: -52, aL: -78, uR: -70, aR: -96, sL: 6, sR: 24, kL: [30, 0, 0], kR: [-30, 0, 0], a1: .04, a2: .1, hb: .2, hf: .2, face: 'A' });
const LOW = o => pose({ py: 150, kL: [20, 0, 0], kR: [-6, 0, 0], t1: .2, t2: .1, n: -.16, uL: 74, aL: 2, uR: 128, aR: 44, ...o });
const sway = (tt, k) => k * Math.sin(tt * .9);
function special(f, sim, tt) {
  const t = f.t, id = f.move.id, m = f.move.d, w = Math.sin(tt * 1.7);
  if (id === 's1') { const q = far(f, sim), P1 = mix(PNEAR, PUNCH, q), P2 = mix(PNEAR2, PUNCH2, q), B = add(WIND, { px: 3 * w, aR: 3 * w }); return keys([[0, GUARD], [6, WIND, eo], [m.su - 1, B], [m.su + 1, P1, u => u * u], [21, add(P1, { px: 6 }), line], [23, add(P1, { px: -18, aR: 6, uR: 6 }), eo], [25, P2, u => u * u], [33, add(P2, { px: -8, a2: .3, hb: -.4, hf: .5 }), sm], [40, CR_, sm], [m.len, GUARD, sm]], t); }
  if (id === 's2') { // 膝 → 背 → 往上踢
    if (t < 4) return keys([[0, GUARD], [3, CROUCH, eo]], t); if (t < 8) return S('knee', { torso: -.1, leg: -.24, shin: .1, hair: -.2, apron: -.1 }, { py: -10, st: 1, sq: -.04 });
    if (t < 11) return S('back', { torso: .06, armL: -.26, armR: .26, bow: .4, head: .1 }, { sq: -.03, flip: 0, sr: .04 * (t - 8) });
    const u = t - 11, a = -.62 + Math.min(.5, Math.max(0, u - 9) * .05); if (t < 26) return S('kick', { torso: -.08, leg: u < 1 ? .1 : -.16 + .02 * w, arm: -.3, hair: -.4, apron: -.6 + .2 * w }, { rot: a, dy: -8, st: u < 2 ? 1.12 : 1.02 }); if (f.vy > -6) return S('knee', { torso: .1, leg: .1, shin: -.2, hair: .4, apron: .5 }, { rot: -.1 }); return JDN; }
  if (id === 's3') { if (t < m.su - 1) return keys([[0, GUARD], [5, LOW({ px: -40, uR: 150, aR: 80 }), eo]], t); if (t < m.su + m.ac + 3) { const u = t - m.su; return S('sweep', { torso: u < 2 ? .1 : -.03 + .014 * w, leg: u < 1 ? .12 : -.02 + .01 * w, arm: -.2 + .05 * w, hair: -.4 + .1 * w, apron: .24 }, { px: -20, st: u < 2 ? 1.14 : 1.02 }); } return keys([[m.su + m.ac + 3, LOW({ px: 20 })], [m.len, GUARD, sm]], t); }
  if (t < m.su) return S('knee', { torso: -.2, leg: -.14, shin: -.4, hair: -.2, apron: .3 }, { rot: -.12, dy: 6 }); // 空中
  if (f.contact && f.contactT > 3) return JUP; return S('kick', { torso: -.04, leg: -.05 + .012 * w, arm: -.35 + .04 * w, hair: -.5 + .1 * w, apron: -.5 + .12 * w }, { rot: .62, dy: 10, st: t < m.su + 2 ? 1.16 : 1.04 });
}
// 大招的每一下：[時間, 哪一招]。mechHits 給對戰資料和受擊動作共用
const SUPER = { dash: 9, at: 15, finish: 90, hits: [[17, 'j'], [21, 'c'], [26, 'j'], [30, 'c'], [36, 'n'], [43, 'k'], [50, 's'], [57, 'u'], [90, 'F']] }; G.mechSuper = SUPER;
function superPose(f, sim, tt) {
  const t = f.sup ? f.sup.t : 0, p = f.sup, w = Math.sin(tt * 2.3); if (sim.flash || t < 5) { const u = sim.flash ? 1 - sim.flash.t / sim.flash.len : 1; return add(mix(GUARD, POWER, eo(u * 5)), { px: 3.4 * w, t2: .012 * w, hf: .12 * w, hb: .1 * w, a2: .1 * w }); }
  if (p && !p.hit && t > SUPER.at + 5) return add(TIRED, { py: 6 * Math.sin(tt * .16), t2: .04 * Math.sin(tt * .16) });
  if (t < SUPER.at) return add(DASH, { a2: .1 * w }); if (t < 17) return mix(DASH, JW, .6);
  const KX = kickSet(0), J = o => mix(JN, JH, .7), C = mix(CN, CH, .8);
  const T = [[15, JW], [17, J(), u => u], [19, add(J(), { px: 6 })], [20, CW], [21, C, u => u], [24, add(C, { px: 6 })], [25, JW], [26, add(J(), { uL: -8, aL: -8 }), u => u], [28, add(J(), { px: 8, uL: -8 })], [29, CW], [30, add(C, { uR: -6, aR: -8 }), u => u], [33, add(C, { px: 10 })],
    [34, LOW({})], [35, S('knee', { torso: .1, leg: .3, shin: .3, hair: .3 }, { py: 20 })], [36, S('knee', { torso: -.12, leg: -.28, shin: .1, hair: -.4, apron: -.2 }, { py: -24, sq: -.04 }), u => u], [40, S('knee', { torso: -.08, leg: -.2, shin: 0, hair: .2, apron: .1 }, { py: -8 })],
    [41, S('knee', { torso: -.2, leg: -.1, shin: -.5 }, { px: -20 })], [42, KX.smear], [43, KX.hit, u => u], [47, KX.hold], [48, LOW({ px: -20 })], [49, S('sweep', { torso: .1, leg: .1, hair: .2 }, { px: -30, st: .8 })], [50, S('sweep', { torso: -.05, leg: -.02, arm: -.3, hair: -.4, apron: .3 }, { px: 10, st: 1.12 }), u => u], [54, S('sweep', { arm: -.1, hair: .1 }, { px: 6 })],
    [55, S('back', { torso: .05, armL: -.26, armR: .26, bow: .4 }, { py: 20 })], [56, S('kick', { torso: 0, leg: 0, arm: -.2, hair: .3, apron: .3 }, { sr: -.1, st: .86 })], [57, S('kick', { torso: -.05, leg: -.34, arm: -.4, hair: -.5, apron: -.5 }, { sr: -.24, st: 1.12 }), u => u], [63, S('kick', { torso: 0, leg: -.24, arm: -.2, hair: .2, apron: .1 }, { sr: -.2 }), eo], [66, S('kick', { torso: .1, leg: .3, arm: 0, hair: .1 }, { sr: 0, st: .85 }), sm],
    [67, S('back', { torso: .04, armL: -.2, armR: .2, bow: .5, head: -.04 }, { sq: .02 })], [80, S('back', { torso: -.05, armL: .3, armR: -.3, bow: -.3, head: .05 }, { sq: -.02 }), sm], [81, S('knee', { torso: -.1, leg: 0, shin: -.2, hair: .4, apron: .4 }, {})], [87, S('knee', { torso: -.26, leg: -.16, shin: -.55, hair: -.1, apron: -.1 }, { px: -50, sq: .04 }), sm], [88, S('kick', { torso: .12, leg: .2, arm: .3, hair: .4, apron: .4 }, { px: -40, st: .8 })], [89, S('kick', { torso: .02, leg: .04, arm: 0, hair: 0, apron: 0 }, { px: 0, st: 1.05 }), u => u], [90, S('kick', { torso: -.08, leg: -.05, arm: -.2, hair: -.5, apron: -.45 }, { px: 40, st: 1.18, sq: .04 }), u => u],
    [96, S('kick', { torso: -.02, leg: 0, arm: 0, hair: .1, apron: .1 }, { px: 24, st: 1.02 }), eo], [104, S('kick', { torso: .02, leg: .06, arm: .05, hair: 0, apron: .05 }, { px: 16 }), sm], [106, S('knee', { torso: 0, leg: .1, shin: 0 }, {})], [111, S('knee', { torso: .04, leg: .4, shin: .4, hair: .1 }, {}), sm], [112, GUARD], [130, GUARD]];
  let r = keys(T, t); if (t >= 67 && t < 81) r = add(r, { px: 2.6 * w }); return r;
}
// 被摔、飛出去、倒地
function hurtAir(f, sim, tt) {
  const t = f.t, w = Math.sin(tt * .35);
  if (f.st === 'cine') { const o = sim.f[1 - f.i], T = o.sup ? o.sup.t : 0; let L = SUPER.hits[0]; for (const h of SUPER.hits) if (T >= h[0]) L = h; const u = T - L[0], k = 1 - clamp(u / 7, 0, 1);
    if (T >= SUPER.hits[7][0]) return S('air', { torso: -.1 * k + .05 * w, head: -.2 * k + .06 * w, armU: -.2 + .1 * w, armD: .15 * w, legU: .1 + .08 * w, legD: -.08 * w }, { rot: T >= SUPER.finish ? .15 : -.5 + .012 * (T - 57), py: -400, dy: -30 });
    const hi = { j: HH, c: HH, n: HL, k: HH, s: HL }[L[1]] || HH, side = (SUPER.hits.indexOf(L) % 2) ? .8 : 1.25; return add(hi, { px: -30 * k * side, t2: (hi.t2 < 0 ? -.1 : .1) * k * side, n: -.18 * k * side, hb: -.4 * k, hf: -.5 * k }); }
  let rot = f.st === 'thrown' ? 0 : f.vy > 0 ? clamp(f.vy * .055, 0, .9) : Math.max(-.22, f.vy * .016), sp = f.st === 'thrown' ? (f.spin || 0) * -(f.face) : 0;
  if (f.st === 'thrown' && t < 8) return add(HL, { px: 10 * Math.sin(tt * 1.3) });
  return S('air', { torso: .06 * w - (t < 5 ? .14 : 0), head: .08 * w - (t < 5 ? .2 : 0), armU: .12 * w, armD: -.1 * w, legU: .08 * w + (t < 5 ? .2 : 0), legD: -.1 * w }, { rot: rot + sp, py: -400, dy: f.st === 'thrown' ? -14 : f.vy > 0 ? clamp(f.y * .3 - 50 + f.vy * 3, -50, -6) : clamp(f.y * .5 - 56, -56, -14) });
}
function base(f, sim, tt) {
  const t = f.t, ix = f.i * 37; let p;
  switch (f.st) {
    case 'walkF': return walk(t, f.c.walkF); case 'walkB': return walk(t, -f.c.walkB);
    case 'crouch': return add(CROUCH, breathe(tt + ix, .6));
    case 'jsq': return mix(REST, LAND, .7);
    case 'air': return mix(JDN, JUP, sm((f.vy / 12 + 1) / 2)); case 'airdash': return DASH;
    case 'land': if (f.landT > 15 && mem.get(f) && mem.get(f).thr) return keys([[0, pose({ flip: 1 }, LOW({ px: 40, t1: .34, uL: 60, aL: 66, uR: 80, aR: 70 }))], [20, pose({ flip: 1 }, GUARD), sm]], t); return f.landT > 8 ? mix(LAND, REST, sm((t - 6) / 10)) : LAND;
    case 'dash': return DASH; case 'bdash': return BDASH; case 'block': return f.crouch ? pose({ py: 150, kL: CROUCH.kL, kR: CROUCH.kR, t1: .1, uL: 50, aL: -70, uR: 92, aR: -50, sR: 12 }) : BLOCK;
    case 'atk': { const id = f.move.id, m = f.move.d, fr = far(f, sim), h0 = m.su + 1; if (id === 'A1') return strike(JW, mix(JN, JH, fr), JR, m, t); if (id === 'A2') return strike(CW, mix(CN, CH, fr), CR_, m, t); if (id[0] === 's' || id === 'as') return special(f, sim, tt);
      if (id === 'A3') { const q = kickSet(reachX(f, sim, 156)); return keys([[0, REST], [3, mix(REST, CW, .6), eo], [3.5, q.cham], [h0 - 2, q.cham2, eo], [h0 - 1, q.smear], [h0, q.hit, u => u], [h0 + 3, q.hold, eo], [h0 + 9, q.hold2, sm], [h0 + 13, q.back, sm], [h0 + 13.5, q.cham], [h0 + 16.5, q.cham, line], [h0 + 17, GUARD], [m.len, REST, sm]], t); }
      if (id === 'cA') { const x = reachX(f, sim, 158); return keys([[0, CROUCH], [h0 - 2, LOW({ px: -30, uR: 146, aR: 80 }), eo], [h0 - 1, S('sweep', { torso: .08, leg: .1, arm: .2, hair: .3 }, { px: x - 20, st: .82 })], [h0, S('sweep', { torso: -.04, leg: -.03, arm: -.2, hair: -.3, apron: .2 }, { px: x, st: 1.1 }), u => u], [h0 + 6, S('sweep', { torso: 0, leg: .01, arm: 0, hair: .1 }, { px: x - 6 }), eo], [h0 + 8, S('sweep', { torso: .04, leg: .06 }, { px: x - 20, st: .9 }), sm], [h0 + 8.5, LOW({})], [m.len, CROUCH, sm]], t); }
      if (id === 'cB') return keys([[0, CROUCH], [h0 - 3, LOW({ px: 14, t1: .3 }), eo], [h0 - 2, S('knee', { torso: .14, leg: .34, shin: .3, hair: .3, apron: .2 }, { px: 40, py: 34 })], [h0, S('knee', { torso: -.1, leg: -.3, shin: .16, hair: -.4, apron: -.3 }, { px: 70, py: -56, sq: -.05 }), u => u], [h0 + 5, S('knee', { torso: -.08, leg: -.22, shin: 0, hair: .1, apron: .1 }, { px: 74, py: -40 }), eo], [h0 + 12, S('knee', { torso: .02, leg: .1, shin: -.1, hair: .2, apron: .2 }, { px: 60, py: 0 }), sm], [h0 + 14, LAND], [m.len, REST, sm]], t);
      const A = f.vy > 0 ? JUP : JDN; if (id === 'jA') return strike(pose({ uL: 110, aL: 10, fistL: 1 }, A), pose({ uL: 34, aL: 30, sL: 20, t2: .1, fistL: 1, face: 'A' }, A), A, m, t, A);
      if (t < m.su) return S('knee', { torso: -.14, leg: -.1, shin: -.4, hair: -.1, apron: .2 }, { rot: 0, dy: 4 }); if (t < m.su + m.ac + 6) return S('kick', { torso: 0, leg: t < h0 + 1 ? -.05 : .02, arm: -.2, hair: -.3, apron: -.3 }, { rot: .4, dy: 6, st: t < h0 + 1 ? 1.12 : 1 }); return JDN; }
    case 'throw': return strike(GUARD, THROW, GUARD, { su: 4, ac: 3, re: 20, len: 30 }, t);
    case 'throwing': return keys([[0, THROW], [6, add(THROW, { px: -20, py: 40 }), eo], [9, LOW({ px: 34, uL: 30, aL: -30, uR: 60, aR: -30, t1: .3 }), sm], [13, LIFT, eo], [16, add(LIFT, { px: -20, t1: -.12, uL: -16, aL: -20, uR: -16, aR: -20, a2: .2 }), sm], [16.1, S('back', { torso: .02, armL: .34, armR: -.34, bow: .3, head: .05 }, { sq: -.03 })], [18.4, S('back', { torso: .06, armL: .34, armR: -.34, bow: .5, head: .1 }, { sq: -.02 }), sm], [18.5, pose({ flip: 1 }, add(LIFT, { px: 20, t1: .06 }))], [22, pose({ flip: 1 }, add(LIFT, { px: 60, py: 20, t1: .14, uL: 50, aL: 50, uR: 60, aR: 60 })), sm], [28, pose({ flip: 1 }, LOW({ px: 40, t1: .34, uL: 60, aL: 66, uR: 80, aR: 70 })), u => u * u]], t);
    case 'hit': { const S0 = Math.max(9, f.stun); const h = f.crouch ? pose({ py: 150, kL: CROUCH.kL, kR: CROUCH.kR }, HL) : pose({}, f.hitHi === false ? HL : HH); if (f.stun > 18) for (const k of ['px', 't1', 't2', 'n', 'hb', 'hf']) h[k] *= 1.35; const h0 = h.t2 < 0 ? HH0 : mix(REST, h, .55); return keys([[0, h0], [3, h, eo], [S0 * .5, add(h, { px: 6, n: .05, hb: .2, hf: .3 }), sm], [S0 * .8, mix(h, pose({ face: '' }, GUARD), .7), sm], [S0, GUARD, sm]], t); }
    case 'launch': case 'thrown': case 'cine': return hurtAir(f, sim, tt);
    case 'super': return superPose(f, sim, tt);
    case 'down': { const u = Math.min(1, t / 5), k = Math.exp(-t * .22); return S('down', { torso: -.1 * k * Math.cos(t * .7) - .012 * Math.sin(tt * .08), head: -.16 * k * Math.cos(t * .7), armU: .3 * k * Math.cos(t * .6), knee: -.22 * k * Math.cos(t * .6) }, { sq: .05 * k }); }
    case 'wake': return keys([[0, S('down', {}, {})], [3, S('down', { torso: .1, head: .14, knee: -.05 }, {}), sm], [4, S('sweep', { torso: .16, leg: .02, arm: .3, hair: .2 }, { px: -60, st: .84 })], [8, S('sweep', { torso: .06, arm: .1 }, { px: -40, st: .8 }), sm], [8.5, LOW({ px: -10 })], [15, GUARD, sm]], t);
    case 'win': return t < 14 ? GUARD : S('back', { torso: .012 * Math.sin(tt * .06), armL: .03 * Math.sin(tt * .06 - .6), armR: -.03 * Math.sin(tt * .06 - .6), bow: .08 * Math.sin(tt * .05), head: .02 * Math.sin(tt * .06 - .9) }, {});
  }
  return add(REST, breathe(tt + ix, 1));
}
// 換動作時用 4 到 6 格接過去，不要跳格
const mem = new WeakMap();
const FAST = { hit: 0, atk: 2, launch: 1, down: 4, block: 3, walkF: 6, walkB: 6, idle: 7, crouch: 5, air: 3, land: 2, dash: 3, bdash: 3, jsq: 2 };
function mechPose(f, sim, tt) {
  let p = base(f, sim, tt), m = mem.get(f); const id = f.st + (f.st === 'atk' ? f.move.id : '') + (f.st === 'block' && f.crouch ? 'c' : ''); if (!m) mem.set(f, m = { id: '', cur: p, from: p, n: 99, len: 1, tt: -1, bl: 200 + f.i * 80 });
  if (m.tt !== tt || m.id !== id) { if (m.id !== id || (f.t < m.t)) { m.from = m.cur; m.n = 0; m.len = FAST[f.st] == null ? 4 : FAST[f.st]; m.id = id; } else m.n++; m.t = f.t; m.tt = tt; }
  if (m.n < m.len && m.from.spr === p.spr && m.from.flip === p.flip) p = mix(m.from, p, sm((m.n + 1) / (m.len + 1))); m.cur = p;
  p = Object.assign({}, p); if (!p.face && ['idle', 'walkF', 'walkB', 'crouch', 'win'].includes(f.st)) { const b = tt % 214; if (b > 190 && b < 197) p.face = 'B'; } // 眨眼
  if (f.st === 'throwing') m.thr = 1; else if (f.st !== 'land') m.thr = 0; p = solve(p); if (p.flip) for (const k of ['F', 'B', 'f', 'b', 'headG', 'vL', 'vR', 'aL', 'aR']) { p[k] = p[k].slice(); p[k][0] *= -1; } return p;
}
// ---------- 解出每個關節的位置 ----------
function leg(h, a, l1, l2, sgn) { let dx = a[0] - h[0], dy = a[1] - h[1], d = Math.hypot(dx, dy), mx = (l1 + l2) * .9985; if (d > mx) { dx *= mx / d; dy *= mx / d; d = mx; } d = Math.max(d, Math.abs(l1 - l2) + 8); const A = Math.atan2(dy, dx), c = clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1), th = A - sgn * Math.acos(c); const k = [h[0] + Math.cos(th) * l1, h[1] + Math.sin(th) * l1], e = [h[0] + dx, h[1] + dy]; return { th, sh: ang(k, e), k, e }; }
const LEN = { r1: dist(J.hipR, J.knR), r2: dist(J.knR, J.anR), l1: dist(J.hipL, J.knL), l2: dist(J.knL, J.anL) }, TH = { r1: ang(J.hipR, J.knR), r2: ang(J.knR, J.anR), l1: ang(J.hipL, J.knL), l2: ang(J.knL, J.anL) };
// 姿勢圖：anc 對齊腳底中心，sj 是各關節角度，st 是主要那隻腳沿著方向拉長
const SD = { kick: [1, -.09], sweep: [.98, .21], knee: [0, 1], air: [1, 0], back: [1, 0], down: [1, 0] }, SR = D.spr;
function solveSpr(p) {
  const s = p.s = {}, n = p.spr, P = PT[n], js = P.j.map(k => J[k]), N = js.length, A = p.sj, d = SD[n], m = rotAt(p.sr, [X0, Y0], [X0 + p.px, Y0 + p.py]); s.spr = { m, a: A, k: p.st !== 1 ? [d[0], d[1], p.st] : null };
  const g = q => { let x = q[0], y = q[1]; for (let i = N - 1; i >= 0; i--) { const w = q[2 + i]; if (!w) continue; if (i === 1 && p.st !== 1) { const z = ((x - js[1][0]) * d[0] + (y - js[1][1]) * d[1]) * (p.st - 1) * w; x += d[0] * z; y += d[1] * z; } const v = rotAt(A[i] * w, js[i], js[i]); [x, y] = ap(v, [x, y]); } const o = ap(m, [x, y]); return [(o[0] - X0) * K, (Y0 - o[1]) * K]; }, L = SR[n];
  return Object.assign(p, { F: g(L.F), B: g(L.B), f: [...g(L.f), 0], b: [...g(L.b), 0], vL: g(L.vL), vR: g(L.vR), aL: g(L.aL), aR: g(L.aR), sx: 1 + p.sq, sy: 1 - p.sq, dx: 0, wa: 0, a: 1, headG: g(L.head) });
}
function solve(p) {
  if (p.spr) return solveSpr(p);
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
  return Object.assign(p, { F: tip(AL, 46), B: tip(AR, 46), f: [...g(L.e), 0], b: [...g(R.e), 0], sx: 1 + p.sq, sy: 1 - p.sq, dx: 0, wa: 0, a: 1, headG: g(s.nk), vL: g(AL.E), vR: g(AR.E), aL: g(L.e), aR: g(R.e) });
}
// ---------- 畫 ----------
let stat = { q: 0, t: 0 }; G.mechStat = stat;
function part(x, n, st) {
  const P = PT[n], I = G.mechImg, [ax, ay] = P.a, [ox, oy] = P.o, m = st.m; if (!P.j.length) { x.save(); x.transform(...m); x.drawImage(I, ax, ay, P.a[2], P.a[3], ox, oy, P.a[2], P.a[3]); x.restore(); return; }
  const A = st.a, js = P.j.map(k => J[k]), N = js.length, K1 = st.k, tf = (px, py, w) => { for (let i = N - 1; i >= 0; i--) { if (K1 && i === 1 && w[1]) { const q = ((px - js[1][0]) * K1[0] + (py - js[1][1]) * K1[1]) * (K1[2] - 1) * w[1]; px += K1[0] * q; py += K1[1] * q; } const th = A[i] * w[i]; if (th) { const c = Math.cos(th), s = Math.sin(th), dx = px - js[i][0], dy = py - js[i][1]; px = js[i][0] + c * dx - s * dy; py = js[i][1] + s * dx + c * dy; } } return [m[0] * px + m[2] * py + m[4], m[1] * px + m[3] * py + m[5]]; };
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
  const s = p.s, d = n => part(x, n, s[n]); x.imageSmoothingEnabled = true; x.imageSmoothingQuality = 'high'; if (p.spr) { part(x, p.spr, s.spr); return; }
  d(p.fistL ? 'fistL' : 'handL'); d('foreL'); d(p.uL < 62 ? 'sleeveLp' : 'sleeveL'); d('legL'); d('bootL'); d('legR'); d('bootR'); d('torso'); d('apron'); d('head'); if (p.face) part(x, 'face' + p.face, { m: s.head.m }); d(p.fistR ? 'fistR' : 'handR'); d('foreR'); if (p.uR < 78) part(x, 'sleeveLp', s.sleeveRp); else d('sleeveR');
};
const orig = { getPose: G.getPose, drawFighter: G.drawFighter, stepChains: G.stepChains, drawHead: G.drawHead, drawBones: G.drawBones, joints: G.joints };
G.mechPose = mechPose; G.mechSolve = solve; G.mechP = { REST, JW, JH, JR, CW, CH, JN, CN, HH, HH0, HL, CROUCH, BLOCK, JUP, JDN, LAND, DASH, BDASH, WIN, THROW, GUARD, WIND, PUNCH, PUNCH2, PNEAR, POWER, TIRED, pose, mix, add, walk, S, kickSet };
G.getPose = (f, sim, tt) => f.key === 'mech' ? mechPose(f, sim, tt) : orig.getPose(f, sim, tt);
G.stepChains = (f, p, v, w) => { if (f.key === 'mech') { v.chains = v.chains || {}; v.key = 'mech'; return; } return orig.stepChains(f, p, v, w); };
G.drawFighter = function (x, f, p, v, o) {
  if (f.key !== 'mech') return orig.drawFighter(x, f, p, v, o); if (!G.mechImg) return;
  x.save(); if (p.flip) x.scale(-1, 1); if (p.dy) x.translate(0, p.dy); if (p.rot) { x.translate(0, 100); x.rotate(-p.rot); x.translate(0, -100); } x.scale(K * p.sx, -K * p.sy); x.translate(-X0, -Y0); if (o && o.alt && G.mechAlt) { const I = G.mechImg; G.mechImg = G.mechAlt; G.mechFigure(x, p); G.mechImg = I; } else G.mechFigure(x, p); x.restore();
};
G.drawHead = function (x, key, face, alt) { if (key !== 'mech') return orig.drawHead(x, key, face, alt); if (!G.mechImg) return; const I = G.mechImg; if (alt && G.mechAlt) G.mechImg = G.mechAlt; x.save(); x.scale(.52, -.52); x.translate(-438, -98); const m = [1, 0, 0, 1, 0, 0]; part(x, 'head', { m, a: [0, 0] }); const F = { h: 'faceH', k: 'faceB', a: 'faceA' }[face]; if (F) part(x, F, { m }); x.restore(); G.mechImg = I; };
const tw0 = G.toWorld; G.toWorld = function (f, p, q) { if (f.key !== 'mech') return tw0(f, p, q); let x = q[0] * p.sx, y = q[1] * p.sy; if (p.rot) { const c = Math.cos(-p.rot), s = Math.sin(-p.rot), Y = y - 100, X = x * c - Y * s; y = x * s + Y * c + 100; x = X; } return [f.x + f.face * x, f.y + y + (p.dy || 0)]; };
G.drawBones = (x, f, p) => f.key === 'mech' ? G.drawFighter(x, f, p, null, {}) : orig.drawBones(x, f, p);
// ---------- 對打資料：普通拳腳從雷咕那裡複製一份再改，不動到原本的 ----------
const V = G.CH.volt, cp = m => Object.assign({}, m, { hits: m.hits.map(h => Object.assign({}, h, { f: h.f.slice(), box: h.box.slice() })) }), M = {};
for (const k of ['A1', 'A2', 'A3', 'cA', 'cB', 'jA', 'jB']) M[k] = cp(V.moves[k]);
const ed = (k, o, h) => { Object.assign(M[k], o); Object.assign(M[k].hits[0], h); M[k].len = M[k].su + M[k].ac + M[k].re; M[k].hits[0].f = [M[k].su + 1, M[k].su + M[k].ac]; };
ed('A3', { step: 7 }, { box: [10, 152, 60, 190], dmg: 78, kx: 12 }); ed('cA', { su: 5, re: 12 }, { box: [10, 150, 0, 46], dmg: 34 }); ed('cB', {}, { box: [0, 104, 40, 220] }); ed('jB', {}, { box: [0, 128, -40, 120], dmg: 70 });
const clampW = x => clamp(x, -580, 580);
const sp = {
  // 手肘的閥門一噴，整個人衝出去。拳頭先到，活塞再頂第二下
  s1: { name: '蒸氣直拳', su: 12, ac: 8, re: 24, hits: [{ f: [13, 20], box: [0, 128, 50, 165], dmg: 38, hs: 26, bs: 16, kx: 3, ky: 0, stop: 9, pow: 2, chip: 1 }, { f: [25, 26], box: [-10, 190, 40, 185], dmg: 56, hs: 30, bs: 17, kx: 14, ky: 9, stop: 15, pow: 3, chip: 1, wb: true }],
    on(s, f, t, m) { if (f.contact && f.t < 21) { f.t = 21; f.vx = 0; } if (!f.contact && f.t === 21) f.t = 34; f.vx = f.t > 12 && f.t < 21 ? f.face * (m.hv ? 27 : 18) : f.t === 25 ? f.face * 9 : f.vx * .6; } },
  // 膝頂、轉身、往上側踢
  s2: { name: '齒輪升踢', su: 4, ac: 21, re: 22, inv: [1, 9], rise: 1, land: 14, hits: [{ f: [5, 7], box: [0, 100, 40, 190], dmg: 30, hs: 26, bs: 14, kx: 1.5, ky: 14, stop: 7, pow: 1, chip: 1 }, { f: [12, 15], box: [-20, 150, 50, 270], dmg: 40, hs: 28, bs: 12, kx: 2, ky: 14, stop: 8, pow: 2, chip: 1 }, { f: [18, 24], box: [-20, 150, 50, 290], dmg: 48, hs: 30, bs: 12, kx: 6, ky: 15, stop: 13, pow: 3, chip: 1 }],
    on(s, f, t, m) { if (t === 5) { f.air = true; f.vy = m.hv ? 17.5 : 15; f.vx = f.face * 3.6; } if (t === 11) f.vy = Math.max(f.vy, m.hv ? 12 : 9.5); } },
  // 貼地滑出去，要蹲下才擋得住
  s3: { name: '火花掃腿', su: 7, ac: 18, re: 16, hits: [{ f: [8, 25], box: [0, 156, 0, 46], dmg: 74, hs: 26, bs: 15, kx: 5, ky: 11.5, lv: 'low', stop: 11, pow: 2, chip: 1 }], on(s, f, t, m) { f.vx = t > 6 && t < 26 ? (f.contact ? f.vx * .8 : f.face * (m.hv ? 16 : 11.5) * (1 - (t - 7) / 34)) : f.vx * .7; } },
  as: { name: '活塞飛踢', su: 6, ac: 60, re: 6, air: true, dive: 1, land: 10, hits: [{ f: [7, 66], box: [0, 124, -46, 80], dmg: 80, hs: 24, bs: 15, kx: 9, ky: 9, lv: 'high', stop: 12, pow: 2, chip: 1, airOnly: 1, gb: true }],
    on(s, f, t, m) { if (t < 7) { f.vx *= .7; f.vy = 1.6; } else if (!f.contact) { f.vx = f.face * (m.hv ? 17 : 13); f.vy = -13; } else if (f.contactT === 1) { f.vx = -f.face * 4; f.vy = 10; } } }
};
for (const id in sp) { const m = sp[id]; m.id = id; m.kind = 'S'; m.len = m.su + m.ac + m.re; M[id] = m; } sp.s1.len = 48;
const sup = { id: 'X', kind: 'X', name: '全壓解放', at: SUPER.at, box: [-30, 430, 0, 250], len: 134, lock: 130, dmg: 335, ticks: SUPER.hits.map(h => h[0]), tw: [1, 1, 1, 1, 1.4, 1.6, 1.4, 1.8, 7], end: 94, endHit: { kx: 19, ky: 9 },
  cine(s, a, v, t) { v.y += ((t < 57 ? 0 : t < SUPER.finish ? 58 + 16 * Math.min(1, (t - 57) / 12) : 40) - v.y) * (t < 64 ? .3 : .12); } };
G.CH.mech = Object.assign({}, V, { key: 'mech', name: '機師', animal: '人', w: 58, sw: 40, el: 'gear', elName: '機', walkF: 3.4, walkB: 2.8, airDash: false, sp, sup, moves: M });
if (G.LIKE) { G.LIKE.mech = { far: { s1: 3, walk: 4, dash: 2, s3: 1, wait: 1 }, mid: { s1: 3, s3: 3, walk: 3, air: 1.5, A3: 2, wait: 1, back: 1 }, near: { str: 6, low: 2, A3: 1, thr: 2, back: 1, wait: 1 } }; G.ENDER.mech = ['s1', 's2', 's3']; }
// 大招時她自己的位置、最後一下的長停格。只對機師有作用，其他角色照原本的規則
const SPR = G.Sim.prototype, ss = SPR.superStep, DIST = [[17, 106], [35, 112], [42, 158], [49, 150], [56, 150], [64, 200]];
SPR.superStep = function (f) {
  ss.call(this, f); if (f.key !== 'mech' || !f.sup) return; const p = f.sup, t = p.t, v = this.f[1 - f.i];
  if (t > SUPER.dash - 1 && t < SUPER.at && !p.hit) { const x = p.x - f.face * 106; if ((x - f.x) * f.face > 0) f.x += (x - f.x) * .45; }
  if (p.hit) { let D = DIST[0][1]; for (const d of DIST) if (t >= d[0]) D = d[1]; let x = v.x - f.face * D; if (Math.abs(x) > 580) { const e = x - Math.sign(x) * 580; x -= e; if (p.hit === 'hit') v.x -= e; } f.x += (x - f.x) * .5; }
  if (!p.hit && t > 62 && t < 128) p.t = 128; if (p.hit === 'block' && t > 60 && t < 88) p.t = 88; if (t === SUPER.finish && p.hit === 'hit') this.stop = 54;
};
})(typeof globalThis !== 'undefined' ? globalThis : this);

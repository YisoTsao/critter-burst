// 機師：姿勢、動作時間軸、招式數字。特效在 mech-fx.js。畫圖核心在 js/duel/core.js，四鍵規則在 js/duel/rules.js。
(function (root) {
const G = root.G, PI = Math.PI, K = .25, { eo, ei, sm, line, clamp, lerp } = G.EASE;
const R = G.makeRig(root.MECH, { K, X0: 296, Y0: 994, dir: { kick: [1, -.09], sweep: [.98, .21], knee: [0, 1], air: [1, 0], back: [1, 0], down: [1, 0] } });
const { REST, RA, pose, mix, add, keys, S, walk } = R, far = G.farK, reachX = (f, sim, r) => G.reachX(f, sim, r, K);
const breathe = (t, k) => { const s = Math.sin(t * .058), c = Math.sin(t * .058 - .9), d = Math.sin(t * .029 + 1); return { py: 5 * s * k, px: 3 * d * k, t1: .012 * s * k, t2: -.03 * s * k, n: .022 * c * k, uL: 2.4 * c * k, aL: -4 * c * k, hL: 5 * Math.sin(t * .058 - 1.6) * k, uR: -2 * c * k, aR: 3 * c * k, hR: -4 * Math.sin(t * .058 - 1.6) * k, a1: .012 * d * k, a2: .03 * Math.sin(t * .029 + .2) * k, hb: .05 * Math.sin(t * .05) * k, hf: .035 * Math.sin(t * .05 - .8) * k }; };
// 預備姿勢：前手張開伸長、後拳收在腰上。所有招式都從這裡出發、回到這裡
const GUARD = pose({ py: 46, px: -2, t1: -.01, t2: .02, n: 0, uL: 44, aL: 2, hL: -50, uR: 138, aR: 46, fistR: 1, sR: -4 });
const heel = (vx, vy, a) => { const c = Math.cos(a), z = Math.sin(a); return [vx - (c * vx - z * vy), vy - (z * vx + c * vy), a]; }; // 腳跟離地，腳尖留在原地
// 站著的時候：彈跳、重心左右換、頭髮和圍裙晚一點跟上；每隔幾下招招手、手肘噴一口氣
const BEAT = 42, LOOP = BEAT * 7; G.mechBeat = { BEAT, LOOP, taunt: BEAT * 4 };
function stance(t) {
  const u = t / BEAT * 2 * PI, spr = a => { const c = (1 - Math.cos(a)) / 2; return c * c * (3 - 2 * c); }, dn = spr(u), dl = spr(u - .8), sw = Math.sin(u / 2), sl = Math.sin(u / 2 - .5), vy = Math.sin(u - .55), va = Math.sin(u - 1.15), f = Math.max(0, sw), b = Math.max(0, -sw), T = t % LOOP - BEAT * 4, k = T > 0 && T < 76 ? sm(T / 14) * (1 - sm((T - 58) / 18)) : 0, q = Math.sin((T - 12) * .36);
  return add(GUARD, { px: 36 * sw, py: -34 + 64 * dn, pr: .02 * sw, t1: .055 * sw + .035 * dn, t2: -.05 * sl + .05 * dl, n: -.05 * sw + .04 * dl - .05 * k, uL: 5 * dl - 7 * sl - 6 * k, aL: -7 * dl + 5 * sl - (26 + 10 * q) * k, hL: 9 * vy + (28 + 38 * q) * k, sL: 7 * sl, uR: 7 * dl + 6 * sl + 5 * k, aR: -11 * dl - 5 * sl, sR: -7 * sl,
    kL: heel(60, 96, .2 * b * (1 - dn * .6)), kR: [0, -13 * f * (1 - dn * .5), .09 * f], a1: .05 * vy + .03 * sl, a2: .13 * va + .05 * sl, hb: .15 * vy, hf: .16 * va });
}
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
const strike = (w, h, r, m, t, base) => { const s = m.su, e = m.su + m.ac, B = base || GUARD; return keys([[0, B], [Math.max(1.6, s * .5), w, eo], [s + 1, h, u => u * u * .35 + u * .65], [e + 1, add(h, { px: 5, uL: 0 }), line], [e + 1 + (m.re) * .45, r, sm], [m.len, B, sm]], t); };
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
const THROW = pose({ px: 60, py: 50, t1: .16, t2: .1, n: -.14, uL: 20, aL: 6, uR: 40, aR: 10, sR: 34, kL: [50, 0, 0] });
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
// 四鍵普通招
const HPW = pose({ px: -34, py: 58, t1: -.05, t2: -.13, n: .12, uR: 162, aR: 34, fistR: 1, uL: 66, aL: -26, sR: -14, kL: [16, 0, 0], kR: [-20, 0, 0], a1: .05, a2: .1, hb: -.12, face: 'A' });
const HPH = pose({ px: 124, py: 84, kL: [100, 0, 0], kR: [-6, -4, .12], uR: 14, aR: 10 }, PUNCH), HPN = pose({ px: 50, py: 60, sR: 26, uR: 24, aR: 2, kL: [50, 0, 0], kR: [0, 0, .05] }, PUNCH);
const UPW = LOW({ px: 10, py: 168, t1: .3, t2: .16, n: -.2, uR: 118, aR: 76, fistR: 1, sR: -6, uL: 60, aL: -20 });
const UPH = pose({ px: 46, py: -6, t1: -.04, t2: -.12, n: -.2, uR: -58, aR: -84, fistR: 1, sR: 40, uL: 108, aL: 70, sL: -16, kL: [40, 0, 0], kR: [4, -26, .3], a1: -.1, a2: -.3, hb: -.36, hf: -.4, sq: -.05, face: 'A' });
const CJ = pose({ px: 26, t1: .2, t2: .14, n: -.2, uL: 14, aL: 12, fistL: 1, sL: 24, uR: 130, aR: 40, hb: .1, hf: -.12, face: 'A' }, CROUCH);
const HAMW = A => pose({ uL: -46, aL: -96, fistL: 1, uR: -96, aR: -120, fistR: 1, sR: 10, t1: -.1, t2: -.16, n: -.1, a2: .2, face: 'A' }, A), HAMH = A => pose({ uL: 62, aL: 58, fistL: 1, uR: 50, aR: 56, fistR: 1, sL: 16, sR: 34, t1: .2, t2: .26, n: -.14, a2: -.3, hb: .3, hf: -.3, face: 'A' }, A);
function special(f, sim, tt) {
  const t = f.t, id = f.move.id, m = f.move.d, w = Math.sin(tt * 1.7);
  if (id === 's1' && !f.move.hv) { const q = far(f, sim), P = mix(PNEAR, HPH, q); return keys([[0, GUARD], [5, HPW, eo], [m.su - 1, add(HPW, { px: 3 * w, aR: 3 * w })], [m.su + 1, P, u => u * u], [m.su + m.ac + 2, add(P, { px: 6 }), line], [m.su + m.ac + 9, CR_, sm], [m.len, GUARD, sm]], t); }
  if (id === 's1') { const q = far(f, sim), P1 = mix(PNEAR, PUNCH, q), P2 = mix(PNEAR2, PUNCH2, q), B = add(WIND, { px: 3 * w, aR: 3 * w }); return keys([[0, GUARD], [6, WIND, eo], [m.su - 1, B], [m.su + 1, P1, u => u * u], [21, add(P1, { px: 6 }), line], [23, add(P1, { px: -18, aR: 6, uR: 6 }), eo], [25, P2, u => u * u], [33, add(P2, { px: -8, a2: .3, hb: -.4, hf: .5 }), sm], [40, CR_, sm], [m.len, GUARD, sm]], t); }
  if (id === 's2') { // 膝 → 背 → 往上踢
    if (t < 4) return keys([[0, GUARD], [3, CROUCH, eo]], t); if (t < 8) return S('knee', { torso: -.1, leg: -.24, shin: .1, hair: -.2, apron: -.1 }, { py: -10, st: 1, sq: -.04 });
    if (t < 11) return S('back', { torso: .06, armL: -.26, armR: .26, bow: .4, head: .1 }, { sq: -.03, flip: 0, sr: .04 * (t - 8) });
    const u = t - 11, a = -.62 + Math.min(.5, Math.max(0, u - 9) * .05); if (t < 26) return S('kick', { torso: -.08, leg: u < 1 ? .1 : -.16 + .02 * w, arm: -.3, hair: -.4, apron: -.6 + .2 * w }, { rot: a, dy: -8, st: u < 2 ? 1.12 : 1.02 }); if (f.vy > -6) return S('knee', { torso: .1, leg: .1, shin: -.2, hair: .4, apron: .5 }, { rot: -.1 }); return JDN; }
  if (id === 's3' && f.move.hv && t > 26) { const X = S('kick', { torso: -.05, leg: -.34, arm: -.4, hair: -.5, apron: -.5 }, { sr: -.26, st: 1.14 }); // 滑完再往上踢
    return keys([[27, LOW({ px: 10, py: 170 })], [30, LOW({ px: 20, py: 176, t1: .3 }), sm], [31, S('knee', { torso: -.12, leg: -.1, shin: -.2, hair: .3, apron: .3 }, {})], [32, S('kick', { torso: 0, leg: 0, arm: -.2, hair: .3, apron: .3 }, { sr: -.12, st: .86 })], [33, X, u => u], [40, S('kick', { torso: 0, leg: -.24, arm: -.2, hair: .2, apron: .1 }, { sr: -.2 }), eo], [45, S('kick', { torso: .08, leg: .2, arm: 0, hair: .1 }, { sr: 0, st: .86 }), sm], [45.5, S('knee', { torso: 0, leg: .1, shin: 0 }, {})], [49, S('knee', { torso: .04, leg: .4, shin: .4, hair: .1 }, {}), sm], [49.5, GUARD], [m.len, GUARD]], t); }
  if (id === 's3') { if (t < m.su - 1) return keys([[0, GUARD], [5, LOW({ px: -40, uR: 150, aR: 80 }), eo]], t); if (t < (f.move.hv ? 27 : m.su + m.ac + 3)) { const u = t - m.su; return S('sweep', { torso: u < 2 ? .1 : -.03 + .014 * w, leg: u < 1 ? .12 : -.02 + .01 * w, arm: -.2 + .05 * w, hair: -.4 + .1 * w, apron: .24 }, { px: -20, st: u < 2 ? 1.14 : 1.02 }); } return keys([[m.su + m.ac + 3, LOW({ px: 20 })], [m.len, GUARD, sm]], t); }
  if (t < m.su) return S('knee', { torso: -.2, leg: -.14, shin: -.4, hair: -.2, apron: .3 }, { rot: -.12, dy: 6 }); // 空中
  if (f.contact && f.contactT > 3) return JUP; return S('kick', { torso: -.04, leg: -.05 + .012 * w, arm: -.35 + .04 * w, hair: -.5 + .1 * w, apron: -.5 + .12 * w }, { rot: .62, dy: 10, st: t < m.su + 2 ? 1.16 : 1.04 });
}
// 大招的每一下：[時間, 用哪裡打, 對手的反應]
const SUPER = { dash: 9, at: 15, finish: 90, hits: [[17, 'j', 'hi'], [21, 'c', 'hi'], [26, 'j', 'hi'], [30, 'c', 'hi'], [36, 'n', 'lo'], [43, 'k', 'hi'], [50, 's', 'lo'], [57, 'u', 'air'], [90, 'F', 'air']] }; 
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
  if (f.st === 'cine') { const c = G.cine(f, sim), k = 1 - clamp(c.u / 7, 0, 1);
    if (c.kind === 'air') return S('air', { torso: -.1 * k + .05 * w, head: -.2 * k + .06 * w, armU: -.2 + .1 * w, armD: .15 * w, legU: .1 + .08 * w, legD: -.08 * w }, { rot: c.big ? .15 : -.5 + .012 * Math.min(c.u, 33), py: -400, dy: -30 });
    const hi = c.kind === 'lo' ? HL : HH, side = c.n % 2 ? .8 : 1.25; return add(hi, { px: -30 * k * side, t2: (hi.t2 < 0 ? -.1 : .1) * k * side, n: -.18 * k * side, hb: -.4 * k, hf: -.5 * k }); }
  let rot = f.st === 'thrown' ? 0 : f.vy > 0 ? clamp(f.vy * .055, 0, .9) : Math.max(-.22, f.vy * .016), sp = f.st === 'thrown' ? (f.spin || 0) * -(f.face) : 0;
  if (f.st === 'thrown' && t < 8) return add(HL, { px: 10 * Math.sin(tt * 1.3) });
  return S('air', { torso: .06 * w - (t < 5 ? .14 : 0), head: .08 * w - (t < 5 ? .2 : 0), armU: .12 * w, armD: -.1 * w, legU: .08 * w + (t < 5 ? .2 : 0), legD: -.1 * w }, { rot: rot + sp, py: -400, dy: f.st === 'thrown' ? -14 : f.vy > 0 ? clamp(f.y * .3 - 50 + f.vy * 3, -50, -6) : clamp(f.y * .5 - 56, -56, -14) });
}
function airHit(f, id, m, h0) {
  const t = f.t, A = f.vy > 0 ? JUP : JDN; if (id === 'jLP') return strike(pose({ uL: 110, aL: 10, fistL: 1 }, A), pose({ uL: 34, aL: 30, sL: 20, t2: .1, fistL: 1, face: 'A' }, A), A, m, t, A);
  if (id === 'jHP') return keys([[0, A], [m.su - 1, HAMW(A), eo], [h0 + 1, HAMH(A), u => u * u], [h0 + m.ac + 4, add(HAMH(A), { uL: 8, uR: 8 }), line], [m.len, A, sm]], t);
  if (id === 'jLK') { if (t < 2) return A; if (t < m.su + m.ac + 5) { const k = clamp((t - 2) / (m.su - 1), 0, 1); return S('knee', { torso: lerp(-.14, .06, k), leg: lerp(.1, -.34, k), shin: lerp(-.1, .3, k), hair: lerp(.2, -.3, k), apron: lerp(.2, -.3, k) }, { rot: .16 * k, dy: 8, sq: -.03 * k }); } return JDN; }
  if (t < m.su) return S('knee', { torso: -.14, leg: -.1, shin: -.4, hair: -.1, apron: .2 }, { rot: 0, dy: 4 }); if (t < m.su + m.ac + 6) return S('kick', { torso: 0, leg: t < h0 + 1 ? -.05 : .02, arm: -.2, hair: -.3, apron: -.3 }, { rot: .4, dy: 6, st: t < h0 + 1 ? 1.12 : 1 }); return JDN;
}
// 開場：背對著拋扳手 → 轉身接住、轉兩圈往天上丟 → 拳頭撞手掌、扭脖子 → 跺腳噴氣 → 不看就接住掉下來的扳手，塞進圍裙，擺好架勢
const INTRO = { toss: 16, turn: 42, grab: 48, up: 76, clap: 91, stomp: 122, fall: 140, tuck: 152, len: 176 }; G.mechIntro = INTRO;
const CATCH = pose({ px: 0, py: 14, t1: -.05, t2: -.08, n: -.12, uL: -50, aL: -82, uR: 136, aR: 60, fistR: 1, hb: -.1, a2: .1 });
const CLAPW = pose({ px: -14, py: 30, t1: -.03, t2: -.1, n: .06, uL: 80, aL: -22, hL: -50, uR: 160, aR: 40, fistR: 1, sR: -14, a2: .08, face: 'A' }), CLAP = pose({ px: 8, py: 40, t1: .05, t2: .06, n: -.08, uL: 92, aL: -22, hL: -72, sL: -10, uR: 94, aR: -10, fistR: 1, sR: 32, a2: -.12, hb: .2, hf: -.2, face: 'A' });
const NECK = q => add(CLAP, { px: -8, py: 6, n: .3 * q, t2: -.05 * q, sL: 6 * q, sR: -8 * q, hb: .3 * q, hf: .34 * q });
const LIFTF = pose({ px: -46, py: 8, t1: -.1, t2: -.06, n: .06, uL: 58, aL: -14, fistL: 1, uR: 132, aR: 46, fistR: 1, kL: [-40, -150, .1], a1: .12, a2: .2, hb: -.1, face: 'A' }), STOMP = pose({ px: 10, py: 116, t1: .14, t2: .1, n: -.12, uL: 82, aL: 30, fistL: 1, uR: 146, aR: 72, fistR: 1, a1: -.1, a2: -.24, hb: .34, hf: -.3, face: 'A' });
const SNAG = pose({ px: -8, py: 34, t1: .02, t2: -.04, n: .1, uL: -34, aL: -96, uR: 138, aR: 50, fistR: 1 }), TUCK = pose({ px: 2, py: 50, t1: .04, t2: .06, n: -.05, uL: 110, aL: 122, uR: 138, aR: 50, fistR: 1 });
function intro(t) {
  const I = INTRO, w = Math.sin(t * .11);
  if (t < I.turn) return S('back', { torso: .02 * w - .03 * sm((t - 8) / 8), armL: .03 * w, armR: -.24 * sm((t - 6) / 8) + .5 * sm((t - I.toss + 2) / 6) - .26 * sm((t - 26) / 12), bow: .12 * Math.sin(t * .16) + .3 * sm((t - 34) / 8), head: -.1 * sm((t - 18) / 10) }, { sq: .03 * sm((t - 34) / 7), py: 0 });
  return keys([[I.turn, LOW({ px: -10, t1: .2, uL: 40, aL: 20 })], [I.grab, CATCH, u => u * u], [I.grab + 4, add(CATCH, { py: 14, uL: 5, hb: .3, hf: .3, a2: .2 }), eo], [58, add(CATCH, { uL: 12, aL: 16 }), sm], [66, pose({ py: 40, px: 6, uL: 26, aL: -10, t2: .04 }, GUARD), sm], [I.up - 3, pose({ py: 74, px: 2, uL: 74, aL: 20, t1: .1 }, GUARD), sm], [I.up, pose({ py: 6, uL: -40, aL: -76, t1: -.05, n: -.1 }, GUARD), u => u * u], [I.up + 5, CLAPW, sm],
    [I.clap - 2, add(CLAPW, { px: -8, uR: 4 }), sm], [I.clap, CLAP, u => u], [I.clap + 3, add(CLAP, { px: 6, py: 8 }), eo], [97, NECK(0), sm], [102, NECK(1), eo], [106, NECK(.9), sm], [110, NECK(-.6), eo], [113, NECK(-.5), sm], [I.stomp - 3, LIFTF, sm], [I.stomp, STOMP, u => u * u * u], [I.stomp + 9, add(STOMP, { py: -26, hb: -.2, hf: .4, a2: .4, t1: -.05 }), eo],
    [I.fall - 4, add(SNAG, { py: 12, uL: 30, aL: 30 }), sm], [I.fall, SNAG, eo], [I.fall + 4, add(SNAG, { py: 10, uL: 8 }), eo], [I.tuck, TUCK, sm], [I.tuck + 5, add(TUCK, { py: -8 }), sm], [I.len - 8, add(GUARD, { py: 30, t1: .04, a2: -.1, hb: .12 }), eo], [I.len, GUARD, sm]], t);
}
function base(f, sim, tt, mem) {
  const t = f.t, ix = f.i * 37; let p;
  switch (f.st) {
    case 'walkF': case 'walkB': { const v = f.st === 'walkF' ? f.c.walkF : -f.c.walkB, w = walk(t, v), c = Math.cos(t / (v > 0 ? 17 : 16) * PI); return Object.assign(w, { py: w.py + 14, uL: GUARD.uL + 6 * c, aL: GUARD.aL - 7 * c, hL: GUARD.hL + 8 * c, uR: GUARD.uR - 7 * c, aR: GUARD.aR + 8 * c, fistR: 1 }); }
    case 'intro': return intro(t);
    case 'crouch': return add(CROUCH, breathe(tt + ix, .6));
    case 'jsq': return mix(GUARD, LAND, .7);
    case 'air': return mix(JDN, JUP, sm((f.vy / 12 + 1) / 2)); case 'airdash': return DASH;
    case 'land': if (f.landT > 15 && mem.thr) return keys([[0, pose({ flip: 1 }, LOW({ px: 40, t1: .34, uL: 60, aL: 66, uR: 80, aR: 70 }))], [20, pose({ flip: 1 }, GUARD), sm]], t); return f.landT > 8 ? mix(LAND, GUARD, sm((t - 6) / 10)) : LAND;
    case 'dash': return DASH; case 'bdash': return BDASH; case 'block': return f.crouch ? pose({ py: 150, kL: CROUCH.kL, kR: CROUCH.kR, t1: .1, uL: 50, aL: -70, uR: 92, aR: -50, sR: 12 }) : BLOCK;
    case 'atk': { const id = f.move.id, m = f.move.d, fr = far(f, sim), h0 = m.su + 1; if (m.kind === 'S') return special(f, sim, tt); if (f.air) return airHit(f, id, m, h0);
      if (id === 'LP') return strike(JW, mix(JN, JH, fr), JR, m, t); if (id === 'LP2') return strike(CW, mix(CN, CH, fr), CR_, m, t);
      if (id === 'HP') return keys([[0, GUARD], [4, HPW, eo], [m.su - 1, add(HPW, { px: -8, aR: 6 })], [h0, mix(HPN, HPH, fr), u => u * u * .5 + u * .5], [h0 + 5, add(mix(HPN, HPH, fr), { px: 8 }), line], [h0 + 11, CR_, sm], [m.len, GUARD, sm]], t);
      if (id === 'LK') { const X = (o, q) => S('kick', Object.assign({ torso: .06, leg: .46, arm: .1, hair: 0, apron: .24 }, o), Object.assign({ px: 6 + reachX(f, sim, 146) * .5 }, q)); return keys([[0, GUARD], [1.5, LOW({ py: 60, t1: .06 })], [2, S('knee', { torso: 0, leg: .12, shin: .06, hair: .2, apron: .2 }, {})], [h0 - 2, S('knee', { torso: -.05, leg: 0, shin: -.2, hair: -.1, apron: -.1 }, { px: 6 }), eo], [h0 - 1, X({ torso: .12, leg: .6, hair: .2 }, { st: .74 })], [h0, X({ torso: .02, hair: -.3, apron: .1 }, { st: .98 }), u => u], [h0 + 4, X({}, { st: .94 }), eo], [h0 + 6, X({ leg: .58 }, { st: .8 }), sm], [h0 + 6.5, S('knee', { torso: 0, leg: .06, shin: -.1, hair: .1, apron: .1 }, {})], [h0 + 9, S('knee', { torso: .04, leg: .3, shin: .2 }, {}), sm], [h0 + 9.5, GUARD], [m.len, GUARD]], t); }
      if (id === 'HK') { const q = kickSet(reachX(f, sim, 156)); return keys([[0, GUARD], [3, mix(GUARD, CW, .6), eo], [3.5, q.cham], [h0 - 2, q.cham2, eo], [h0 - 1, q.smear], [h0, q.hit, u => u], [h0 + 3, q.hold, eo], [h0 + 9, q.hold2, sm], [h0 + 13, q.back, sm], [h0 + 13.5, q.cham], [h0 + 16.5, q.cham, line], [h0 + 17, GUARD], [m.len, GUARD, sm]], t); }
      if (id === 'cLP') return strike(add(CROUCH, { px: -14, t2: -.06, uL: 30 }), CJ, add(CROUCH, { px: 8 }), m, t, CROUCH);
      if (id === 'cLK') { const x = reachX(f, sim, 158) - 60; return keys([[0, CROUCH], [h0 - 2, LOW({ px: -14 }), eo], [h0 - 1, S('sweep', { torso: .04, leg: .06, arm: .1, hair: .1 }, { px: x, st: .78 })], [h0, S('sweep', { torso: 0, leg: 0, arm: -.06, hair: -.12, apron: .1 }, { px: x + 14, st: .92 }), u => u], [h0 + 5, S('sweep', { torso: .02, leg: .02 }, { px: x + 6, st: .88 }), eo], [h0 + 6, LOW({})], [m.len, CROUCH, sm]], t); }
      if (id === 'cHK') { const x = reachX(f, sim, 158); return keys([[0, CROUCH], [h0 - 2, LOW({ px: -44, uR: 150, aR: 90, t1: .28 }), eo], [h0 - 1, S('sweep', { torso: .1, leg: .14, arm: .3, hair: .4 }, { px: x - 30, st: .8 })], [h0, S('sweep', { torso: -.06, leg: -.04, arm: -.3, hair: -.4, apron: .3 }, { px: x, st: 1.13 }), u => u], [h0 + 9, S('sweep', { torso: 0, leg: .01, arm: 0, hair: .1 }, { px: x - 6 }), eo], [h0 + 13, S('sweep', { torso: .04, leg: .06 }, { px: x - 20, st: .9 }), sm], [h0 + 13.5, LOW({})], [m.len, CROUCH, sm]], t); }
      return keys([[0, CROUCH], [h0 - 2, UPW, eo], [h0, UPH, u => u * u], [h0 + 7, add(UPH, { py: -8, px: 6, hb: .4, hf: .5, a2: .5 }), eo], [h0 + 14, pose({ px: 30, py: 20, uR: 20, aR: -30, fistR: 1, sR: 14 }, GUARD), sm], [m.len, GUARD, sm]], t); }
    case 'throw': return strike(GUARD, THROW, GUARD, { su: 4, ac: 3, re: 20, len: 30 }, t);
    case 'throwing': return keys([[0, THROW], [6, add(THROW, { px: -20, py: 40 }), eo], [9, LOW({ px: 34, uL: 30, aL: -30, uR: 60, aR: -30, t1: .3 }), sm], [13, LIFT, eo], [16, add(LIFT, { px: -20, t1: -.12, uL: -16, aL: -20, uR: -16, aR: -20, a2: .2 }), sm], [16.1, S('back', { torso: .02, armL: .34, armR: -.34, bow: .3, head: .05 }, { sq: -.03 })], [18.4, S('back', { torso: .06, armL: .34, armR: -.34, bow: .5, head: .1 }, { sq: -.02 }), sm], [18.5, pose({ flip: 1 }, add(LIFT, { px: 20, t1: .06 }))], [22, pose({ flip: 1 }, add(LIFT, { px: 60, py: 20, t1: .14, uL: 50, aL: 50, uR: 60, aR: 60 })), sm], [28, pose({ flip: 1 }, LOW({ px: 40, t1: .34, uL: 60, aL: 66, uR: 80, aR: 70 })), u => u * u]], t);
    case 'hit': { const S0 = Math.max(9, f.stun); const h = f.crouch ? pose({ py: 150, kL: CROUCH.kL, kR: CROUCH.kR }, HL) : pose({}, f.hitHi === false ? HL : HH); if (f.stun > 18) for (const k of ['px', 't1', 't2', 'n', 'hb', 'hf']) h[k] *= 1.35; const h0 = h.t2 < 0 ? HH0 : mix(GUARD, h, .55); return keys([[0, h0], [3, h, eo], [S0 * .5, add(h, { px: 6, n: .05, hb: .2, hf: .3 }), sm], [S0 * .8, mix(h, pose({ face: '' }, GUARD), .7), sm], [S0, GUARD, sm]], t); }
    case 'launch': case 'thrown': case 'cine': return hurtAir(f, sim, tt);
    case 'super': return superPose(f, sim, tt);
    case 'down': { const u = Math.min(1, t / 5), k = Math.exp(-t * .22); return S('down', { torso: -.1 * k * Math.cos(t * .7) - .012 * Math.sin(tt * .08), head: -.16 * k * Math.cos(t * .7), armU: .3 * k * Math.cos(t * .6), knee: -.22 * k * Math.cos(t * .6) }, { sq: .05 * k }); }
    case 'wake': return keys([[0, S('down', {}, {})], [3, S('down', { torso: .1, head: .14, knee: -.05 }, {}), sm], [4, S('sweep', { torso: .16, leg: .02, arm: .3, hair: .2 }, { px: -60, st: .84 })], [8, S('sweep', { torso: .06, arm: .1 }, { px: -40, st: .8 }), sm], [8.5, LOW({ px: -10 })], [15, GUARD, sm]], t);
    case 'win': { const PUMP = pose({ px: 10, py: 6, t1: -.06, t2: -.1, n: -.12, uR: -64, aR: -88, fistR: 1, sR: 34, uL: 104, aL: 60, fistL: 1, a2: -.2, hb: -.3, hf: -.3, face: 'A' }); if (t < 70) return keys([[0, GUARD], [9, UPW, eo], [15, PUMP, u => u * u], [24, add(PUMP, { py: 10, hb: .4, hf: .5, a2: .4 }), eo], [58, add(PUMP, { py: 12, hb: .3, hf: .3, a2: .3 }), sm], [69, LOW({ py: 60, t1: .1 }), sm]], t); return S('back', { torso: .012 * Math.sin(tt * .06), armL: .03 * Math.sin(tt * .06 - .6), armR: -.03 * Math.sin(tt * .06 - .6), bow: .08 * Math.sin(tt * .05), head: .02 * Math.sin(tt * .06 - .9) }, {}); }
  }
  return stance(t + f.i * 26);
}
// ---------- 對打數字 ----------
const N = G.normal, h = G.hit, SPC = G.special, M = {
  LP: N('LP', 4, 3, 8, [10, 112, 90, 165], 30, { step: 3 }), LP2: N('LP2', 5, 3, 10, [10, 122, 60, 165], 34, { step: 5 }), LK: N('LK', 5, 4, 12, [10, 138, 30, 115], 36, { step: 4 }),
  HP: N('HP', 9, 4, 18, [10, 142, 70, 175], 76, { step: 10, to: 'HK' }), HK: N('HK', 9, 4, 18, [10, 152, 60, 190], 82, { step: 7 }, { kx: 12 }),
  cLP: N('cLP', 4, 3, 8, [10, 112, 50, 118], 26), cLK: N('cLK', 5, 3, 11, [10, 134, 0, 46], 28, null, { lv: 'low' }),
  cHP: N('cHP', 7, 6, 22, [0, 106, 50, 250], 68, { launcher: true, step: 3 }, { ky: 17.5, kx: 3.2, stop: 13 }), cHK: N('cHK', 8, 4, 21, [10, 160, 0, 46], 72, null, { lv: 'low', ky: 8.5, kx: 5 }),
  jLP: N('jLP', 4, 9, 8, [0, 92, 10, 120], 34), jLK: N('jLK', 5, 10, 8, [0, 88, -10, 110], 38), jHP: N('jHP', 8, 6, 12, [0, 106, -30, 130], 72), jHK: N('jHK', 7, 7, 12, [0, 128, -40, 120], 72, null, { kx: 7 }),
  // 輕：手肘噴一下，一拳推開。重：衝得更遠，拳頭先到，活塞再頂第二下撞牆
  s1: SPC('s1', 10, 7, 19, [h(11, 17, [0, 136, 50, 170], 70, { hs: 25, bs: 16, kx: 11, stop: 12, pow: 2 })], (s, f, t) => { f.vx = t > 9 && t < 18 ? (f.contact ? f.vx * .4 : f.face * 17) : f.vx * .6; }, { name: '蒸氣直拳' }),
  s1H: SPC('s1', 12, 8, 24, [h(13, 20, [0, 128, 50, 165], 38, { hs: 26, bs: 16, kx: 3, stop: 9, pow: 2 }), h(25, 26, [-10, 190, 40, 185], 58, { hs: 30, bs: 17, kx: 14, ky: 9, stop: 15, pow: 3, wb: true })], (s, f, t) => { if (f.contact && f.t < 21) { f.t = 21; f.vx = 0; } if (!f.contact && f.t === 21) f.t = 34; f.vx = f.t > 12 && f.t < 21 ? f.face * 27 : f.t === 25 ? f.face * 9 : f.vx * .6; }, { name: '蒸氣直拳', len: 48 }),
  // 膝頂、轉身、往上側踢。重的多踢一段，跳得更高
  s2: SPC('s2', 4, 17, 22, [h(5, 7, [0, 100, 40, 190], 34, { hs: 26, bs: 14, kx: 1.5, ky: 14, stop: 7 }), h(12, 17, [-20, 150, 50, 270], 58, { hs: 28, bs: 12, kx: 5, ky: 14, stop: 11, pow: 2 })], (s, f, t) => { if (t === 5) { f.air = true; f.vy = 14; f.vx = f.face * 3.4; } if (t === 11) f.vy = Math.max(f.vy, 7.5); }, { name: '齒輪升踢', inv: [1, 8], rise: 1, land: 13 }),
  s2H: SPC('s2', 4, 21, 22, [h(5, 7, [0, 100, 40, 190], 30, { hs: 26, bs: 14, kx: 1.5, ky: 15, stop: 7 }), h(12, 15, [-20, 150, 50, 270], 40, { hs: 28, bs: 12, kx: 2, ky: 15, stop: 8, pow: 2 }), h(18, 24, [-20, 150, 50, 290], 50, { hs: 30, bs: 12, kx: 6, ky: 15, stop: 13, pow: 3 })], (s, f, t) => { if (t === 5) { f.air = true; f.vy = 17.5; f.vx = f.face * 3.6; } if (t === 11) f.vy = Math.max(f.vy, 12); }, { name: '齒輪升踢', inv: [1, 10], rise: 1, land: 16 }),
  // 貼地滑出去，要蹲下才擋得住。重的滑完再往上踢一道火
  s3: SPC('s3', 7, 14, 15, [h(8, 21, [0, 156, 0, 46], 70, { hs: 26, bs: 15, kx: 5, ky: 11, lv: 'low', stop: 11, pow: 2 })], (s, f, t) => { f.vx = t > 6 && t < 22 ? (f.contact ? f.vx * .8 : f.face * 12 * (1 - (t - 7) / 32)) : f.vx * .7; }, { name: '火花掃腿' }),
  s3H: SPC('s3', 9, 30, 19, [h(10, 26, [0, 156, 0, 46], 42, { hs: 30, bs: 18, kx: 3, lv: 'low', stop: 8, pow: 2 }), h(33, 37, [-20, 150, 30, 260], 58, { hs: 30, bs: 14, kx: 6, ky: 15.5, stop: 14, pow: 3 })], (s, f, t) => { if (f.contact && f.contactT > 2 && f.t < 26) f.t = 26; f.vx = t > 8 && t < 27 ? (f.contact ? f.face * 5 : f.face * 17 * (1 - (t - 9) / 36)) : t > 30 && t < 34 ? f.face * 4 : f.vx * .7; }, { name: '火花掃腿' }),
  as: SPC('as', 6, 60, 6, [h(7, 66, [0, 124, -46, 80], 74, { hs: 24, bs: 15, kx: 8, ky: 9, lv: 'high', stop: 11, pow: 2, airOnly: 1, gb: true })], (s, f, t) => { if (t < 7) { f.vx *= .7; f.vy = 1.6; } else if (!f.contact) { f.vx = f.face * 12; f.vy = -13; } else if (f.contactT === 1) { f.vx = -f.face * 4; f.vy = 10; } }, { name: '活塞飛踢', air: true, dive: 1, land: 9 }),
  asH: SPC('as', 11, 60, 6, [h(12, 71, [0, 130, -46, 84], 92, { hs: 27, bs: 17, kx: 12, ky: 10, lv: 'high', stop: 15, pow: 3, airOnly: 1, gb: true, wb: true })], (s, f, t) => { if (t < 12) { f.vx = t < 9 ? -f.face * 1.6 : 0; f.vy = 2; } else if (!f.contact) { f.vx = f.face * 21; f.vy = -17; } else if (f.contactT === 1) { f.vx = -f.face * 5; f.vy = 11; } }, { name: '活塞飛踢', air: true, dive: 1, land: 13 })
};
const sup = { name: '全壓解放', at: SUPER.at, dash: SUPER.dash, finish: SUPER.finish, freeze: 54, whiff: 62, blockEnd: 60, path: [[17, 106], [35, 112], [42, 158], [49, 150], [56, 150], [64, 200]], show: SUPER.hits, box: [-30, 430, 0, 250], len: 134, lock: 130, dmg: 335, ticks: SUPER.hits.map(q => q[0]), tw: [1, 1, 1, 1, 1.4, 1.6, 1.4, 1.8, 7], end: 94, endHit: { kx: 19, ky: 9 },
  cine(s, a, v, t) { v.y += ((t < 57 ? 0 : t < SUPER.finish ? 58 + 16 * Math.min(1, (t - 57) / 12) : 40) - v.y) * (t < 64 ? .3 : .12); } };
// 橘色換成藍綠色，膚色和圍裙不動
const tint = img => { const w = img.width, h = img.height, c = G.mk(w, h), x = c.getContext('2d'); x.drawImage(img, 0, 0); const D = x.getImageData(0, 0, w, h), a = D.data; for (let i = 0; i < a.length; i += 4) { const r = a[i], g = a[i + 1], b = a[i + 2], mx = Math.max(r, g, b), mn = Math.min(r, g, b); if (mx < 40 || r < g || g < b) continue; const s = (mx - mn) / mx, k = Math.max(0, Math.min(1, (s - .54) / .12)); if (!k) continue; const hue = (g - b) / (mx - mn + 1e-6); if (hue > .82) continue; a[i] += (mn * .9 - r) * k; a[i + 1] += (mn + (mx - mn) * .62 - g) * k; a[i + 2] += (mn + (mx - mn) * .72 - b) * k; } x.putImageData(D, 0, 0); return c; };
G.addFighter({
  key: 'mech', name: '機師', rig: R, pose: base, tint, blink: 'B', img: { src: 'img/mech.webp', pack: 'mech' }, ref: { src: 'img/mech-ref.webp', pack: 'mech-ref' },
  el: { c: '#ffb45e', hot: '#fff1cf', deep: '#b4561e', rgb: [255, 180, 94], name: '機' }, // 血條上的顏色和一個字
  rules: { hp: 960, w: 58, sw: 40, wt: 1, reach: 1, power: 1, walkF: 3.4, walkB: 2.8, dash: 14.5, jump: 19, jx: 6.6, intro: INTRO.len, introWait: 0, beats: Object.fromEntries(['toss', 'turn', 'grab', 'up', 'clap', 'stomp', 'fall'].map(k => [INTRO[k], k])), moves: M, sup, bot: ['s1', 's2', 's3'], botAir: ['as'], cmd: { '236P': 's1', '623K': 's2', '214K': 's3', 'j236K': 'as', '236236P': 'X' } },
  ai: { like: { far: { s1: 3, walk: 4, dash: 2, s3: 1, wait: 1 }, mid: { s1: 3, s3: 3, walk: 3, air: 1.5, A3: 2, wait: 1, back: 1 }, near: { str: 6, low: 2, A3: 1, thr: 2, back: 1, wait: 1 } }, ender: ['s1', 's2', 's3'] },
  head(x, face, R) { x.scale(.52, -.52); x.translate(-438, -98); const m = [1, 0, 0, 1, 0, 0]; R.part(x, 'head', { m, a: [0, 0] }); const F = { h: 'faceH', k: 'faceB', a: 'faceA' }[face]; if (F) R.part(x, F, { m }); },
  // 頁面上的招式表：[招式, 按鈕上的字, 轉法, 手腳, 一句說明]。want 是自動示範時走到多遠再出
  list: [
    { id: 's1', name: '蒸氣直拳', m: '236', b: '手', want: 300, note: '重的會再頂第二下，把人撞到牆上' },
    { id: 's2', name: '齒輪升踢', m: '623', b: '腳', want: 132, note: '重的踢三下，跳得更高' },
    { id: 's3', name: '火花掃腿', m: '214', b: '腳', want: 235, note: '重的滑完再往上踢一道火' },
    { id: 'as', name: '活塞飛踢', m: '236', b: '腳', air: 1, want: 250, note: '重的先蓄力再衝，會撞牆' },
    { id: 'X', name: '全壓解放', m: '236236', b: '手', sup: 1, want: 420, note: '' }
  ]
});
G.mechP = { REST, GUARD, pose, S, UPH, HPH, HAMH, kickSet };
if (typeof module !== 'undefined') module.exports = G;
})(typeof globalThis !== 'undefined' ? globalThis : this);

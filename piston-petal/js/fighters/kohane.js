// KOHANE・小羽：腳功角色。姿勢、動作時間軸、招式數字。骨架和畫法在 kohane-rig.js，特效在 kohane-fx.js。
(function (root) {
const G = root.G, R = root.KORIG, { pose, mix, add, keys, K } = R, { eo, ei, sm, line, clamp, lerp } = G.EASE, PI = Math.PI, SIN = Math.sin, COS = Math.cos;
const hit = u => u * u; // 出腳：慢進快到
// ---------- 站姿：重心在兩腳之間輕輕換，手慢半拍跟上 ----------
const ST = pose({ py: 38, N: ['i', -205, 0, 0], F: ['i', 200, 0, 5], t1: .04, hd: .02, uN: 120, aN: -18, uF: 70, aF: -70 });
const BEAT = 42; // 和機師一樣：一下彈跳 42 格，換一次重心 84 格
function idle(t, tt, k) {
  const w = PI * t / BEAT, a = SIN(w), b = COS(2 * w), up = x => Math.pow(Math.max(0, x), 1.3), c = SIN(2 * w - 1), slow = SIN(tt * .021);
  let p = add(ST, { px: 19 * a, py: 4 + 27 * b * k, N: ['', 0, -26 * up(a) * k, 9 * up(a)], F: ['', 0, -26 * up(-a) * k, 11 * up(-a)], t1: .035 * b * k + .02 * slow, t2: -.03 * c * k, hd: -.022 * c + .012 * slow, uN: 5 * c, aN: -7 * SIN(2 * w - 1.6), uF: -6 * c, aF: 9 * SIN(2 * w - 1.7), hN: 4 * c, hF: -5 * c });
  const q = (t % (BEAT * 12) - BEAT * 8) * .78; if (q > 0 && q < 100) { // 站久了：前腳腳尖點兩下地，甩一下手腕
    const e = sm(q / 12) * (1 - sm((q - 84) / 14)), tap = q > 12 && q < 48 ? Math.abs(SIN((q - 12) / 36 * 2 * PI)) : 0, sh = q > 50 && q < 82 ? SIN((q - 50) * .95) : 0;
    p = mix(p, pose({ px: -34, py: 20, N: ['i', -170, 0, 0], F: ['i', 138, -10 - 20 * tap, 38 - 16 * tap], t1: -.05, t2: -.04, hd: .06, uN: 118 + 4 * sh, aN: -10 + 12 * sh, hN: 14 * sh, uF: 84, aF: -40 + 10 * sh, hF: 22 * sh }), e); }
  return p;
}
const GUARD = add(ST, { py: 14, px: 6 });
// 走路：兩腳交替，踩地的腳跟著地面走，不滑
function walk(t, v) {
  const T = v > 0 ? 32 : 30, duty = .58, vp = Math.abs(v) / K, A = vp * T * duty / 2, d = Math.sign(v); let u = (t / T) % 1; if (d < 0) u = 1 - u;
  const foot = w => { w = ((w % 1) + 1) % 1; if (w < duty) return [A - 2 * A * w / duty, 0, 0]; const s = (w - duty) / (1 - duty); return [-A + 2 * A * sm(s), -50 * SIN(PI * s), d * (24 * SIN(PI * clamp(s * 1.5, 0, 1)) - 10 * SIN(PI * clamp(s * 1.5 - .5, 0, 1)))]; };
  const L = foot(u), N = foot(u + .5), c = COS(u * 2 * PI), s = SIN(u * 2 * PI), b = COS(u * 4 * PI - .5);
  return pose({ px: 12 * d + 6 * s, py: 28 + 12 * b, t1: .06 * d + .02 * b, t2: .03 * c, hd: .02 * d + .015 * b, uN: 118 - 12 * c, aN: -20 - 10 * COS(u * 2 * PI - .6), uF: 72 + 12 * c, aF: -66 + 10 * COS(u * 2 * PI - .6), N: ['i', N[0] - 120, N[1], N[2]], F: ['i', L[0] + 120, L[1], L[2] + 4] });
}
// ---------- 蹲、擋、跳、衝 ----------
const CR = pose({ vS: 'W', vN: 'W', N: ['i', -168, 0, 0], F: ['i', 150, 0, 5], px: 4, py: 262, t1: .2, t2: .1, hd: .03, uN: 118, aN: -22, uF: 72, aF: -62 });
const crouch = (t, tt) => { const c = SIN(tt * .09); return add(CR, { py: 5 * c, t1: .012 * c, hd: -.01 * c, uN: 2 * c, aF: 4 * SIN(tt * .09 - .8) }); };
const BLK = pose({ wN: 'G', uN: 12, aN: -58, uF: 40, aF: -82, px: -26, py: 40, t1: -.05, t2: .02, hd: .08, N: ['i', -200, 0, 0], F: ['i', 170, 0, 4] });
const BLKC = pose({ wN: 'G', uN: 14, aN: -58, uF: 42, aF: -82, vS: 'W', vN: 'W', N: ['i', -168, 0, 0], F: ['i', 150, 0, 5], px: -6, py: 266, t1: .16, t2: .08, hd: .12 });
const SQ = pose({ py: 150, px: 6, t1: .2, t2: .12, hd: .04, N: ['i', -170, 0, 6], F: ['i', 165, 0, 5], uN: 135, aN: 10, uF: 96, aF: -10 });
const JUP = pose({ vS: 'F', vN: 'F', gr: 0, py: -40, N: ['f', 62, 148, 92], F: ['f', 24, 112, 42], t1: .08, t2: .02, hd: .04, uN: 135, aN: 20, uF: 58, aF: -48, sl: -.1 });
const JDN = pose({ vS: 'F', vN: 'S', gr: 0, py: -30, N: ['f', 96, 140, 40], F: ['f', 48, 88, 18], t1: .02, hd: .1, uN: 150, aN: 78, uF: 30, aF: -40, sl: .22, sr: -.16 });
const LAND = pose({ py: 170, px: 4, t1: .24, t2: .12, hd: .06, N: ['i', -178, 0, 0], F: ['i', 172, 0, 5], uN: 140, aN: 24, uF: 92, aF: -14, sl: .2, sr: -.1 });
const DASH = pose({ px: 60, py: 84, t1: .3, t2: .14, hd: .1, N: ['f', 128, 160, 60], F: ['f', 30, 96, 10], gr: 0, uN: 150, aN: 100, uF: 62, aF: -30 });
const BDASH = pose({ px: -46, py: 20, t1: -.14, t2: -.05, hd: .05, gr: 0, N: ['f', 112, 150, 40], F: ['f', 36, 58, -6], uN: 112, aN: -10, uF: 52, aF: -56, dy: 6 });
// ---------- 腳 ----------
// 收腿：膝蓋提起來、小腿折好。lean 身體往後靠多少
const CHAM = (o) => pose(Object.assign({ vS: 'K', vN: 'K', N: ['i', -82, 0, 0], F: ['f', -22, 104, 60], px: 4, py: 10, t1: -.04, hd: .03, uN: 116, aN: -14, uF: 66, aF: -72 }, o));
// 踢直：a 是整條腿的角度（0 平、負的往上）
const KICK = (a, o) => pose(Object.assign({ vS: 'K', vN: 'K', vF: 'K', N: ['i', -86, 0, 0], F: ['f', a - 6, a, a], px: 26, py: 6, t1: -.05 + Math.min(0, a) * .004, t2: Math.min(0, a) * .002, hd: .02, uN: 122, aN: -12, uF: 74, aF: -62 }, o));
const FLY = (o) => pose(Object.assign({ vS: 'F', vN: 'F', vF: 'F', gr: 0, N: ['f', 51, 149, 92], F: ['f', -15, -10, -72], px: 20, py: -40, uN: 124, aN: -4, uF: 66, aF: -68, hd: .02 }, o));
// 補的六張原圖。底下放一個差不多的骨架姿勢，換進換出才不會跳
const HIGH = (o) => pose(Object.assign({ pl: 'high' }, o), KICK(-47, { px: -6, py: -6, t1: -.12, t2: -.06 }));
const AXE = (o) => pose(Object.assign({ pl: 'axe' }, o), KICK(-60, { gr: 0, N: ['f', 40, 160, 110], px: 0, py: 30, t1: -.04 }));
const BACKK = (o) => pose(Object.assign({ pl: 'spin' }, o), FLY({ uN: 140, aN: 128, uF: 10, aF: 4 }));
const TUCK = (o) => pose(Object.assign({ vS: 'F', vN: 'F', gr: 0, py: -30, N: ['f', 62, 150, 92], F: ['f', 0, 112, 50], t1: .12, t2: .06, uN: 128, aN: 6, uF: 84, aF: -30, tw: .74, sl: .3, sr: -.3 }, o));
// 空中轉一圈：背對著踢到右邊 → 收腿 → 轉過來踢到左邊 → 收腿。u 是第幾圈，整數的時候踢到人
const TURN = (u, o) => { const h = ((u % 1) + 1) % 1, q = v => sm(v), a = Object.assign({}, o); if (h < .42) { const k = h / .42; return BACKK(Object.assign({ j2: lerp(-.16, .1, q(k)), j3: lerp(-.2, .15, k), j4: lerp(.16, -.14, k), j5: .1 * k, j1: lerp(-.05, .05, k), tw: lerp(1, .84, k * k), rot: -.03 }, a)); } if (h < .54) return TUCK(Object.assign({ flip: 1 }, a)); if (h < .86) { const k = (h - .54) / .32; return FLY(Object.assign({ flip: 1, tw: .86 + .14 * SIN(PI * k), F: ['f', lerp(-20, -4, k), lerp(-14, -4, k), -68], N: ['f', 58, 150, 92], uN: 140, aN: 50, uF: 92, aF: 0, sl: .34, sr: -.34 }, a)); } return TUCK(a); };
// 往上轉：一腳朝天，正面、背面輪流
const RISE = (k, o) => { const n = Math.floor(k), u = k - n, a = Object.assign({}, o); if (u > .8) return TUCK(Object.assign({ flip: n % 2 ? 0 : 1, F: ['f', -50, 20, 0] }, a)); return n % 2 ? BACKK(Object.assign({ flip: 1, rot: .66, j2: -.2 + .12 * u, tw: 1 - .14 * u }, a)) : AXE(Object.assign({ rot: -.1, j2: -.16 + .12 * u, j1: -.06, tw: 1 - .14 * u }, a)); };
const HURT = (w, o) => pose(Object.assign({ pl: 'hurt', j1: -.04 * w, j2: -.1 * w, j3: .16 * w, j4: -.18 * w, j5: .1 * w }, o), AIRH(w));
const DOWN = (o) => pose(Object.assign({ pl: 'down', rot: 0, dy: 0 }, o), LIE({})), WINPL = (o) => pose(Object.assign({ pl: 'win' }, o), WINP);
const SWP = (o) => pose(Object.assign({ vT: 'W', vS: 'W', vN: 'W', vF: 'W', wN: 'W', wF: 'W', t1: .36, t2: .28, hd: 0, px: 0, py: 290, N: ['i', -150, 0, 0], F: ['i', 420, 0, 4], uN: -170, aN: 142, uF: 109, aF: 108 }, o));
// ---------- 手 ----------
const JAB = (o) => pose(Object.assign({ wF: 'P', uF: -3, aF: -3, px: 40, py: 44, t1: .08, t2: .06, hd: .03, N: ['i', -230, 0, 8], F: ['i', 236, 0, 5], uN: 122, aN: -24 }, o));
const PUN = (o) => pose(Object.assign({ wF: 'P', wN: 'P', uF: -1, aF: -3, uN: 91, aN: -55, px: 66, py: 62, t1: .1, t2: .07, hd: .02, N: ['i', -270, 0, 12], F: ['i', 296, 0, 5] }, o));
// ---------- 挨打 ----------
const HH = pose({ px: -54, py: 26, t1: -.16, t2: -.2, hd: -.42, uN: 138, aN: 34, uF: 44, aF: -8, N: ['i', -222, 0, 0], F: ['i', 186, 0, -6], face: 'H' });
const HH0 = pose({ px: -16, py: 14, t1: -.04, t2: -.08, hd: -.5, uN: 126, aN: 6, uF: 62, aF: -36, N: ['i', -205, 0, 0], F: ['i', 200, 0, 5], face: 'H' });
const HL = pose({ px: -46, py: 74, t1: .3, t2: .22, hd: .34, uN: 96, aN: 4, uF: 82, aF: 60, N: ['i', -214, 0, 0], F: ['i', 180, 0, 5], face: 'H' });
const AIRH = (w, o) => pose(Object.assign({ gr: 0, vS: 'S', vN: 'F', vF: 'S', py: -30, t1: -.12, t2: -.14, hd: -.3 + .05 * w, uN: 172 + 8 * w, aN: 150 + 14 * w, uF: -30 + 10 * w, aF: -64 + 12 * w, N: ['f', 60 + 6 * w, 128 + 10 * w, 80], F: ['f', 22 - 8 * w, 62 - 12 * w, 10], face: 'H', sr: .1, sl: .1 }, o));
const LIE = (o) => pose(Object.assign({ gr: 0, rot: -1.5, px: 0, py: 0, dy: -72, vN: 'F', t1: -.03, t2: -.03, hd: -.12, uN: 122, aN: 150, uF: 118, aF: 86, N: ['f', 62, 140, 88], F: ['f', 92, 82, 40], face: 'H', sl: .1, sr: .12 }, o));
const WINP = pose({ vN: 'K', vS: 'K', wF: 'P', N: ['i', -50, 0, 0], F: ['f', 24, 116, 58], px: -6, py: 4, t1: -.06, t2: -.05, hd: -.05, uF: -82, aF: -86, uN: 128, aN: 18, face: 'W' });
const gapOf = (f, sim) => G.gap(f, sim);
// ---------- 必殺 ----------
const FAN = [-14, 12, -30, 2, -20, 8, -34]; // 連踢每一腳的高低
function flurry(t, t0, per, n, lean) { // 單腳站著連踢：兩格伸、兩格收
  const i = clamp(Math.floor((t - t0) / per), 0, n - 1), u = (t - t0 - i * per) / per, a = FAN[i % 7], out = u < .3 ? hit(u / .3) : u < .62 ? 1 : 1 - sm((u - .62) / .38), b = -26 + .3 * a, sway = SIN(i * 2.1);
  return KICK(a, { F: ['f', lerp(b, a - 5, out), lerp(66, a, out), lerp(30, a, out)], st: 1 + .1 * out * (u < .5 ? 1 : .3), px: 18 + 14 * out + lean, py: 8 + 5 * sway, t1: -.1 + .03 * sway, t2: -.04 * out, hd: .03 - .03 * sway, uN: 124 + 10 * out, aN: -8 + 8 * out, uF: 82 + 8 * sway, aF: -50 - 12 * out });
}
function special(f, sim, tt) {
  const t = f.t, id = f.move.id, m = f.move.d, hv = f.move.hv, w = SIN(tt * 1.7);
  if (id === 's1') { const n = hv ? 5 : 3, per = 5, t0 = m.su - 1, end = t0 + n * per; if (t < t0) return keys([[0, GUARD], [t0 - 2, CHAM({ px: -14, t1: -.12 }), eo], [t0, CHAM({ px: 0, F: ['f', -30, 80, 40] })]], t); if (t < end) return flurry(t, t0, per, n, 0);
    const h1 = m.hits[m.hits.length - 1].f[0]; return keys([[end, CHAM({ px: -10, F: ['f', -20, 112, 60] })], [h1 - 2, CHAM({ px: hv ? -34 : -18, py: 24, t1: hv ? -.2 : -.12, F: ['f', -34, 112, 60], uN: 140, aN: 10 }), eo], [h1 - 1, KICK(8, { st: .86, F: ['f', -8, 34, 10] })], [h1, KICK(hv ? -16 : -10, { st: 1.13, px: 48, t1: -.12, uN: 140, aN: 24, uF: 96, aF: -20 }), line], [h1 + 3, KICK(hv ? -16 : -10, { st: 1.03, px: 44, uN: 134, aN: 14 }), eo], [h1 + 10, KICK(-6, { px: 36 }), sm], [h1 + 14, CHAM({ F: ['f', 10, 96, 40] }), sm], [m.len, GUARD, sm]], t); }
  if (id === 's2') { if (t < 4) return keys([[0, GUARD], [3, add(CR, { py: 14 }), eo]], t); // 蹲低 → 一腳往正上方
    if (t < 5) return KICK(-34, { gr: 0, N: ['f', 96, 104, 20], py: 20, st: .9 }); if (t < 9) return HIGH({ rot: -.16, j2: lerp(.12, -.22, eo((t - 4) / 3)), j1: -.05, qx: 10, sq: t < 6 ? -.05 : 0 }); if (f.vy > -3 && t < (hv ? 32 : 24)) return RISE((t - 9) / 5, {});
    return keys([[0, pose({ rot: -.1 }, JUP)], [10, JDN]], Math.max(0, -3 - f.vy)); }
  if (id === 's3') { const t0 = m.su - 1, n = m.turns, end = t0 + 10 * n; // 騰空橫著轉，每轉一圈踢一次
    if (t < t0) return keys([[0, GUARD], [3, pose({ flip: 0 }, SQ), eo], [t0, FLY({ py: -20, F: ['f', 40, 96, 20], t1: .1 })]], t);
    if (t < end) return TURN((t - t0) / 10 - .04, {});
    return f.air ? keys([[0, TUCK({ tw: 1 })], [8, JDN]], t - end) : LAND; }
  if (id === 's4') return keys([[0, GUARD], [5, pose({ px: -34, py: 78, t1: -.1, t2: -.12, hd: .1, uF: 116, aF: 60, uN: 140, aN: 30, N: ['i', -230, 0, 0], F: ['i', 190, 0, 5] }), eo], [m.su - 2, pose({ px: -40, py: 90, t1: -.12, t2: -.14, hd: .1, uF: 124, aF: 84, uN: 142, aN: 30, N: ['i', -230, 0, 0], F: ['i', 190, 0, 5] })], [m.su + 1, pose({ wF: 'P', px: 50, py: 96, t1: .2, t2: .16, hd: .05, uF: 26, aF: 14, uN: 150, aN: 70, N: ['i', -250, 0, 10], F: ['i', 250, 0, 5] }), hit], [m.su + 5, pose({ wF: 'P', px: 56, py: 90, t1: .14, t2: .1, hd: .02, uF: -18, aF: -26, uN: 146, aN: 60, N: ['i', -250, 0, 10], F: ['i', 250, 0, 5] }), eo], [m.su + 14, pose({ wF: 'P', px: 52, py: 84, t1: .12, t2: .08, hd: .02, uF: -14, aF: -22, uN: 142, aN: 50, N: ['i', -250, 0, 10], F: ['i', 250, 0, 5] })], [m.len, GUARD, sm]], t);
  // 空中：收腿 → 斜斜往下踩
  if (t < 2) return FLY({ F: ['f', -40, 70, 10], N: ['f', 60, 150, 92], rot: -.1, t1: .1 }); if (t < m.su) return AXE({ rot: lerp(-.04, -.2, eo((t - 2) / 4)), j2: lerp(.12, -.12, eo((t - 2) / 3)), j1: -.05, sq: t < 3 ? -.05 : 0 }); if (f.contact && f.contactT > 3) return pose({ rot: -.2 }, JUP);
  return FLY({ F: ['f', -8 + .6 * w, -6, -30], N: ['f', 34, 140, 92], rot: .8, st: t < m.su + 2 ? 1.16 : 1.05, t1: -.06, hd: -.12, uN: 156, aN: 130, uF: 150, aF: 120, sl: .4, sr: -.3 });
}
// ---------- 大招：千羽繚亂 ----------
// 連踢 → 化成花瓣，從四面八方踢 → 落地、轉身、最後一腳 → 靜止 → 花瓣炸開
const SUP = { dash: 9, at: 14, finish: 124, wait: 94, hits: [[16, 'a', 'hi'], [20, 'b', 'lo'], [24, 'a', 'hi'], [28, 'b', 'hi'], [32, 'a', 'lo'], [37, 'u', 'air'], [47, 'k', 'air'], [54, 'k', 'air'], [61, 'd', 'air'], [68, 'v', 'air'], [75, 'k', 'air'], [82, 'd', 'air'], [89, 'v', 'air'], [124, 'F', 'air']] };
// 分身踢：[時間, 在對手哪邊(1 前 -1 後), 離多遠, 多高, 身體斜度, 踢的姿勢]
const RUSH = [[47, -1, 132, 104, -.1, 'k'], [54, 1, 136, 132, .1, 'k'], [61, -1, 92, 196, .85, 'd'], [68, 1, 78, 24, -.1, 'v'], [75, -1, 138, 142, 0, 'k'], [82, 1, 92, 200, .85, 'd'], [89, -1, 78, 26, -.1, 'v']]; SUP.rush = RUSH;
function superPose(f, sim, tt) {
  const p = f.sup, t = p ? p.t : 0, w = SIN(tt * 2.1);
  if (sim.flash && sim.flash.short || t < 4) { const u = sim.flash && sim.flash.short ? 1 - sim.flash.t / sim.flash.len : 1; return keys([[0, GUARD], [.16, CHAM({ py: 0, F: ['f', -30, 100, 70], uN: 150, aN: 120, uF: 30, aF: 60, t1: -.08, hd: .04 }), eo], [1, CHAM({ py: 0, px: -8 + 2 * w, F: ['f', -34, 98, 70], uN: 156, aN: 126, uF: 24, aF: 54, t1: -.1, hd: .06, sl: .2 + .04 * w, sr: -.2 })]], u); }
  if (p && !p.hit && t > SUP.at + 5) return add(pose({ px: 10, py: 90, t1: .2, t2: .14, hd: .2, uN: 100, aN: 60, uF: 88, aF: 70, face: 'B' }, ST), { py: 7 * SIN(tt * .16) });
  if (t < SUP.at) return FLY({ F: ['f', 4, 84, 20], N: ['f', 96, 158, 92], rot: .14, uN: 156, aN: 140, py: 0, dy: -6 });
  if (t < 34) return flurry(t, 14, 4, 5, 4);
  if (t < 36) return CHAM({ py: 40, F: ['f', -10, 104, 60] }); if (t < 45) return HIGH({ rot: -.12, qx: -10, j2: lerp(.1, -.26, eo((t - 35) / 2)), j1: -.05, sq: t < 37 ? -.06 : 0 });
  if (t < SUP.wait) { let i = 0; RUSH.forEach((q, k) => { if (t >= q[0] - 3) i = k; }); const q = RUSH[i], u = t - q[0], s = u < 0 ? .8 + .1 * (u + 3) : u < 2 ? 1.16 : 1.03, fl = q[1] < 0 ? 1 : 0, wd = u < -1 ? 1 : 0, sg = fl ? -1 : 1;
    const jj = { j2: wd ? .14 : -.06 + .02 * u, j1: 0 }, o = q[5] === 'k' && i % 2 === 0 ? (wd ? TUCK({}) : BACKK(jj)) : q[5] === 'v' ? (wd ? TUCK({ F: ['f', -50, 20, 0] }) : AXE({ j2: -.2 + .03 * u, j1: -.05 })) : q[5] === 'd' && wd ? AXE({}) : q[5] === 'k' ? FLY({ F: wd ? ['f', -20, 60, 0] : ['f', -10, -8, -60], st: s }) : q[5] === 'd' ? FLY({ F: wd ? ['f', -30, 60, 0] : ['f', -8, -6, -30], N: ['f', 34, 140, 92], uN: 156, aN: 130, uF: 150, aF: 120, st: s }) : KICK(-80, { gr: 0, py: -20, N: ['f', 90, 104, 50], F: wd ? ['f', -50, 20, 0] : ['f', -86, -80, -80], st: s, t1: -.18, t2: -.12, hd: -.1, uN: 150, aN: 50, uF: 104, aF: 20 }); const dw = q[5] === 'd' && wd; return pose({ rot: (dw ? -.15 : q[4]) * sg + .02 * u * sg, flip: fl, sl: .3, sr: -.3 }, o); }
  const T0 = SUP.finish; return keys([[SUP.wait, pose({ flip: 0, face: 'B' }, LAND)], [SUP.wait + 8, pose({ py: 120, px: 0, t1: .16, t2: .08, hd: .16, face: 'B', uN: 128, aN: 0, uF: 84, aF: -30 }, ST), sm], [T0 - 15, pose({ py: 30, px: -10, hd: .06, face: 'B' }, ST), sm], [T0 - 14.9, pose({ py: 30, px: -10, hd: .06, face: '' }, ST)], [T0 - 10, CHAM({ px: -30, t1: -.14, uN: 146, aN: 40, uF: 70, aF: -40 }), eo], [T0 - 3, CHAM({ px: -60, py: 40, t1: -.24, t2: -.08, hd: .1, F: ['f', -40, 118, 60], uN: 152, aN: 60, uF: 62, aF: -30, N: ['i', -82, 0, 0] }), sm], [T0 - 1, KICK(2, { st: .84, px: 0, F: ['f', -16, 24, 0] }), line], [T0, KICK(-24, { st: 1.16, px: 60, t1: -.14, uN: 146, aN: 40, uF: 100, aF: -10, face: 'A' }), line], [T0 + 6, KICK(-22, { st: 1.05, px: 52, t1: -.1, uN: 140, aN: 24, uF: 90, aF: -30 }), eo], [T0 + 18, KICK(-16, { px: 46 }), sm], [T0 + 24, CHAM({ F: ['f', 0, 100, 50] }), sm], [T0 + 32, GUARD, sm]], t);
}
// ---------- 開場：轉著落地、站起來、點腳尖、拉護腕、試踢一腳 ----------
const INTRO = 160;
function intro(t, tt) {
  if (t < 1) return TUCK({ dy: 104 });
  if (t < 34) { const u = t / 34; return pose({ dy: 104 * (1 - u * u * u) }, t < 30 ? TURN(t / 15, {}) : TUCK({ tw: .9 })); }
  const WRIST = pose({ px: -20, py: 14, t1: .02, t2: .04, hd: .16, N: ['i', -150, 0, 0], F: ['i', 130, 0, 5], uN: 104, aN: -10, uF: 104, aF: -160, hF: 0 });
  const tap = q => pose({ px: -30, py: 12, N: ['i', -150, 0, 0], F: ['i', 120, -4 - 20 * q, 40 - 16 * q], t1: -.04, hd: .08, uN: 118, aN: -8, uF: 82, aF: -44 });
  if (t >= 124 && t < 138) return HIGH({ j2: lerp(.2, -.16, eo((t - 123) / 2)) + .12 * sm((t - 128) / 10), j1: -.04, qx: -20, sq: t < 125 ? -.05 : 0 });
  const L = [[34, LAND], [41, add(LAND, { py: 34, t1: .06 }), eo], [55, pose({ py: 60, px: 0, hd: .12 }, ST), sm], [64, tap(0), sm], [69, tap(1)], [73, tap(0), ei], [78, tap(1)], [82, tap(0), ei], [93, WRIST, sm], [100, add(WRIST, { uN: -4, aN: -10, hd: .03 }), eo], [106, add(WRIST, { uN: 3 })], [112, add(WRIST, { uN: -5, aN: -12, hd: .03 }), eo], [121, CHAM({ px: -10, t1: -.08 }), sm], [124, KICK(-30, { st: .95 })], [138, KICK(-40, { t1: -.1 })], [144, CHAM({ F: ['f', -10, 100, 50] }), sm], [152, add(GUARD, { py: 34 }), sm], [INTRO, ST, sm]];
  return keys(L, t);
}
// ---------- 每個狀態 ----------
function normal(f, sim) {
  const id = f.move.id, m = f.move.d, t = f.t, h = m.su + 1, e = m.su + m.ac, near = 1 - G.farK(f, sim);
  const go = (B, w, a, r, w2) => keys([[0, B], [Math.max(1.5, m.su * .55), w, eo], ...(w2 ? [[m.su, w2, line]] : []), [h, a, w2 ? line : hit], [e + 1, add(a, { px: 4 }), eo], [e + 1 + m.re * .5, r, sm], [m.len, B, sm]], t);
  switch (id) {
    case 'LP': return go(ST, pose({ px: -12, t1: -.04, t2: -.05, uF: 100, aF: -40 }, ST), JAB({ px: 40 - 30 * near }), pose({ px: 20, uF: 60, aF: -50 }, ST));
    case 'LP2': return go(ST, pose({ px: 0, t1: -.02, uF: 110, aF: -30 }, ST), JAB({ px: 66 - 40 * near, uF: 4, aF: 2, t1: .14, t2: .1 }), pose({ px: 30, uF: 60, aF: -50 }, ST));
    case 'LK': return go(ST, CHAM({ F: ['f', 10, 110, 50], px: -4 }), KICK(24, { st: 1.05, px: 20 }), CHAM({ F: ['f', 14, 96, 40] }));
    case 'LK2': return go(CHAM({ F: ['f', 14, 96, 40] }), CHAM({ F: ['f', -14, 100, 50], px: 0 }), KICK(-6, { st: 1.05, px: 28 }), CHAM({ F: ['f', 0, 96, 40] }));
    case 'HP': return go(ST, pose({ px: -30, py: 60, t1: -.08, t2: -.12, hd: .06, uF: 116, aF: -20, uN: 108, aN: -30 }, ST), PUN({ px: 70 - 40 * near }), pose({ px: 50, py: 50 }, JAB({ uF: 20, aF: -20 })));
    case 'HK': return keys([[0, ST], [4, CHAM({ px: -10, t1: -.08 }), eo], [m.su - 1, CHAM({ px: -26, t1: -.14, F: ['f', -32, 112, 60] }), sm], [m.su, KICK(6, { st: .88, F: ['f', -14, 28, 6], px: 10 }), line], [h, KICK(-8, { st: 1.13, px: 44 }), line], [h + 3, KICK(-8, { st: 1.02, px: 40 }), eo], [e + 5, KICK(-6, { px: 34 }), sm], [e + 10, CHAM({ F: ['f', 0, 100, 50] }), sm], [m.len, ST, sm]], t);
    case 'cLP': return go(CR, pose({ uF: 100, aF: -30, px: -8 }, CR), pose({ wF: 'P', uF: 2, aF: 0, px: 34, t1: .26, t2: .14 }, CR), CR);
    case 'cLK': return go(CR, pose({ F: ['i', 120, -20, 10], px: -14 }, CR), pose({ vF: 'W', F: ['i', 330, 0, -8], px: -10, py: 272, t1: .1, uF: 80, aF: -40 }, CR), pose({ F: ['i', 190, 0, 5] }, CR));
    case 'cHP': return go(CR, pose({ uF: 120, aF: 50, px: 4, py: 280, t1: .3 }, CR), pose({ wF: 'P', uF: -70, aF: -76, px: 40, py: -4, t1: -.06, t2: -.1, hd: -.1, N: ['i', -170, 0, 22], F: ['i', 160, 0, 14], uN: 128, aN: 0 }), pose({ px: 30, py: 40, uF: 40, aF: -60 }, ST));
    case 'cHK': return keys([[0, CR], [m.su - 2, SWP({ F: ['i', 250, 0, 0], px: -30, uN: 170, aN: 130 }), eo], [m.su, SWP({ F: ['i', 330, 0, 4], px: -16 })], [h, SWP({ st: 1.08, F: ['i', 430, 0, 2], px: 6 }), line], [e + 4, SWP({ px: 2 }), sm], [e + 11, SWP({ F: ['i', 280, 0, 4], px: -10 }), sm], [m.len, CR, sm]], t);
    case 'jLP': return go(JUP, pose({ uF: 100, aF: -30 }, JUP), pose({ wF: 'P', uF: 34, aF: 30, t1: .16, t2: .1 }, JUP), JDN);
    case 'jLK': return go(JUP, pose({ F: ['f', -10, 104, 60] }, JUP), pose({ vF: 'K', F: ['f', 34, 30, 24], t1: -.05, st: 1.02 }, JUP), JDN);
    case 'jHP': return go(JUP, pose({ uF: 150, aF: 100, t2: -.14 }, JUP), pose({ wF: 'P', uF: 52, aF: 48, t1: .24, t2: .18, hd: .1, uN: 150, aN: 90 }, JUP), JDN);
    case 'jHK': return t < m.su ? keys([[0, JUP], [m.su, FLY({ F: ['f', -20, 100, 30], t1: .06 }), eo]], t) : t < e + 6 ? FLY({ rot: .12, st: t < h + 2 ? 1.12 : 1.02 }) : JDN;
  }
  return ST;
}
function base(f, sim, tt, mem) {
  const t = f.t;
  switch (f.st) {
    case 'intro': return intro(t, tt); case 'walkF': return walk(t, f.c.walkF); case 'walkB': return walk(t, -f.c.walkB); case 'crouch': return crouch(t, tt); case 'jsq': return SQ;
    case 'air': case 'airdash': return mix(JDN, JUP, sm((f.vy / 11 + 1) / 2)); case 'dash': return add(DASH, { dy: 8 * SIN(Math.min(1, t / 14) * PI) }); case 'bdash': return BDASH;
    case 'land': if (mem.thr && f.landT > 15) return keys([[0, pose({ flip: 1 }, KICK(20, { px: 10 }))], [6, pose({ flip: 1 }, KICK(24, { px: 10 }))], [12, pose({ flip: 1 }, CHAM({ F: ['f', 20, 96, 40] }))], [20, pose({ flip: 1 }, GUARD), sm]], t); return f.landT > 8 ? mix(LAND, GUARD, sm((t - 6) / Math.max(4, f.landT - 6))) : LAND;
    case 'block': return f.crouch ? BLKC : BLK;
    case 'atk': return f.move.d.kind === 'S' ? special(f, sim, tt) : normal(f, sim);
    case 'throw': return keys([[0, GUARD], [4, CHAM({ px: 10, F: ['f', -30, 80, 30], uF: 40, aF: 10 }), eo], [7, KICK(-4, { px: 40, F: ['f', -10, 40, 0], uF: 30, aF: 0 }), eo], [20, CHAM({ F: ['f', 0, 90, 40] }), sm], [30, GUARD, sm]], t);
    // 摔：腳勾住對手，往上帶、翻過頭頂、往後砸
    case 'throwing': { const k = clamp((t - 8) / 20, 0, 1), a = lerp(6, -172, k), o = { N: ['i', -70, 0, 10], uN: 150, aN: 60, uF: 100, aF: 0, st: .92 }; if (t < 8) return keys([[0, CHAM({ px: 30, F: ['f', -20, 60, 10], uF: 30, aF: 0 })], [8, KICK(8, { st: .86, px: 6, py: 40, F: ['f', -10, 26, 6], uF: 40, aF: 0 }), eo]], t); return a > -92 ? KICK(a, Object.assign({}, o, { t1: -.05 + a * .003, py: 26 - 20 * k, hd: a * .0016 })) : pose({ flip: 1 }, KICK(-180 - a, Object.assign({}, o, { t1: -.3 * (1 - k) + .1 * k, py: 6 + 40 * k }))); }
    case 'hit': { const S0 = Math.max(9, f.stun), q = f.stun > 18 ? 1.3 : 1, h = f.crouch ? pose({ vS: 'W', vN: 'W', N: CR.N, F: CR.F, py: 268 }, HL) : f.hitHi === false ? HL : HH, H = q > 1 ? add(h, { px: h.px * .3, t1: h.t1 * .3, t2: h.t2 * .3 }) : h, h0 = h === HH ? HH0 : mix(ST, h, .55); return keys([[0, h0], [3, H, eo], [S0 * .5, add(H, { px: 6, hd: .08 }), sm], [S0 * .8, mix(H, pose({ face: '' }, GUARD), .7), sm], [S0, GUARD, sm]], t); }
    case 'cine': { const c = G.cine(f, sim), k = 1 - clamp(c.u / 7, 0, 1), w = SIN(tt * .33); if (c.kind === 'air') return HURT(w, { rot: (c.big ? .3 : .12 + .08 * w) - .22 * k * (c.n % 2 ? 1 : -.4), j1: -.12 * k, j2: -.1 * w - .2 * k, j5: .1 * w - .16 * k }); const h = c.kind === 'lo' ? HL : HH, sd = c.n % 2 ? .8 : 1.25; return add(h, { px: -30 * k * sd, t2: (c.kind === 'lo' ? .1 : -.1) * k * sd, hd: -.22 * k * sd }); }
    case 'launch': case 'thrown': { const w = SIN(tt * .35); if (f.st === 'thrown' && t < 8) return add(HL, { px: 8 * SIN(tt * 1.3) }); if (f.st === 'thrown') return HURT(w, { rot: .97 - Math.abs(f.spin || 0), dy: -20 }); const k = Math.exp(-t * .25); return HURT(w, { rot: f.vy > 0 ? .34 - clamp(f.vy * .03, 0, .4) : .34 - clamp(-f.vy * .035, 0, .42), dy: clamp(f.y * .4 - 60, -60, 0), j1: -.04 * w - .12 * k, j2: -.1 * w - .24 * k, j5: .1 * w - .2 * k, sq: .05 * k }); }
    case 'super': return superPose(f, sim, tt);
    case 'down': { const k = Math.exp(-t * .2), c = COS(t * .5), br = SIN(tt * .07); return DOWN({ qy: -26 * k * Math.abs(c), j1: .16 * k * c + .008 * br, j2: -.3 * k * c, j5: -.24 * k * c, j3: -.3 * k * c }); }
    case 'wake': if (t < 3) return DOWN({ j1: .06 * t, j2: -.05 * t }); return keys([[3, LIE({ rot: -1.3 })], [5, LIE({ rot: -1.1, dy: -50, t1: .2, hd: .1, F: ['f', 60, 110, 40] }), sm], [5.1, SWP({ F: ['i', 220, 0, 4], px: -40, uN: 170, aN: 130 })], [9, SWP({ F: ['i', 190, 0, 4], px: -20 }), sm], [15, GUARD, sm]], t);
    case 'win': { if (t < 19) return keys([[0, GUARD], [10, pose({ py: 90, t1: .12, uF: 100, aF: -20 }, ST), sm], [18, pose({ face: '' }, WINP), ei]], t); const k = Math.exp(-(t - 19) * .16), c = COS((t - 19) * .5); return WINPL({ j4: -.5 * k * c + .035 * SIN(tt * .07), j1: -.1 * k * c + .014 * SIN(tt * .05), qy: 5 * k * c, sq: -.05 * k * c }); }
  }
  return idle(t, tt, 1);
}
// 換動作接過去要幾格
const FAST = { hit: 1, atk: 3, launch: 3, down: 5, block: 3, walkF: 6, walkB: 6, idle: 7, crouch: 5, air: 4, land: 3, dash: 4, bdash: 4, jsq: 3, intro: 0, win: 8, super: 5, cine: 2, throwing: 4, thrown: 3 };
function kohanePose(f, sim, tt, mem) {
  const o = mem.ko || (mem.ko = { tt: -1 }), p = Object.assign({}, base(f, sim, tt, mem)); o.f = f; o.id = f.st + (f.st === 'atk' ? f.move.id : '') + (f.st === 'block' && f.crouch ? 'c' : ''); o.fast = FAST[f.st] == null ? 4 : FAST[f.st];
  if (o.tt !== tt || o.st !== o.id) { o.need = 1; o.tt = tt; o.st = o.id; } o.hold = sim.stop > 0 && !sim.flash && tt % 4 !== 0;
  if (!p.face && ['idle', 'walkF', 'walkB', 'crouch', 'intro'].includes(f.st)) { const b = tt % 200; if (b > 176 && b < 183) p.face = 'B'; } p.ko = o; return p;
}
// ---------- 對打數字：腳比手長、比手重；輕腳接得快 ----------
const N = G.normal, h = G.hit, SPC = G.special, blow = (a, b, box, dmg, o) => h(a, b, box, dmg, Object.assign({ hs: 22, bs: 14, kx: 1.2, stop: 4, pow: 1 }, o));
const petal = (s, f, hv) => { const e = { k: 'kpetal', o: f.i, el: 'kohane', x: f.x + f.face * 84, y: 46, vx: f.face * (hv ? 13 : 9), vy: 0, w: 34, h: 46, hp: hv ? 2 : 1, every: 8, hit: h(0, 0, [0, 0, 0, 0], hv ? 36 : 48, { hs: 24, bs: 15, kx: hv ? 5 : 8, stop: 6, pow: 2, chip: 1, lv: 'mid' }), life: hv ? 80 : 62, t: 0, id: ++s.eid, hitT: -1e9 }; s.ents.push(e); s.ev('spawn', { k: e.k, x: e.x, y: e.y, o: e.o, e }); };
const spin = n => (s, f, t) => { const u = t - 6; if (t === 6) { f.air = true; f.vy = 6; } if (u > 0 && u <= 10 * n) { f.vy = Math.max(f.vy, .85); if (f.y > 34) f.vy = .85; f.vx = f.contact && f.contactT < 6 ? f.face * 5 : f.face * (n > 2 ? 9.5 : 8.5); } else if (u > 10 * n) f.vx *= .92; };
const M = {
  LP: N('LP', 4, 3, 7, [10, 112, 95, 165], 26, { step: 3 }), LP2: N('LP2', 5, 3, 9, [10, 120, 90, 165], 28, { step: 5 }), LK: N('LK', 4, 3, 8, [10, 132, 30, 110], 32, { step: 4 }), LK2: N('LK2', 5, 3, 9, [10, 142, 60, 150], 34, { step: 6 }),
  HP: N('HP', 8, 4, 17, [10, 146, 80, 165], 66, { step: 10, to: 'HK' }), HK: N('HK', 9, 4, 18, [10, 162, 70, 180], 80, { step: 7 }, { kx: 12 }),
  cLP: N('cLP', 4, 3, 8, [10, 112, 50, 110], 24), cLK: N('cLK', 4, 3, 9, [10, 140, 0, 44], 28, null, { lv: 'low' }), cHP: N('cHP', 7, 5, 21, [0, 104, 60, 250], 62, { launcher: true, step: 3 }, { ky: 17.5, kx: 3, stop: 13 }), cHK: N('cHK', 8, 4, 20, [10, 172, 0, 46], 74, null, { lv: 'low', ky: 8.5, kx: 5 }),
  jLP: N('jLP', 4, 9, 8, [-16, 96, -10, 120], 30), jLK: N('jLK', 4, 10, 8, [-24, 108, -20, 100], 38), jHP: N('jHP', 8, 6, 12, [-16, 104, -30, 120], 64), jHK: N('jHK', 7, 8, 12, [-24, 148, -30, 130], 76, null, { kx: 7 }),
  // 羽落連踢：輕三下＋收尾，重五下＋一記大的把人撞到牆上
  s1: SPC('s1', 7, 24, 18, [blow(8, 9, [0, 150, 50, 180], 15), blow(13, 14, [0, 150, 40, 170], 15), blow(18, 19, [0, 150, 50, 190], 15), h(27, 29, [0, 165, 50, 180], 46, { hs: 26, bs: 16, kx: 10, stop: 11, pow: 2 })], (s, f, t) => { f.vx = t > 5 && t < 22 ? f.face * (f.contact ? 1.6 : 3) : t === 26 ? f.face * 8 : f.vx * .6; }, { name: '羽落連踢' }),
  s1H: SPC('s1', 9, 38, 22, [blow(10, 11, [0, 150, 50, 180], 13), blow(15, 16, [0, 150, 40, 170], 13), blow(20, 21, [0, 150, 50, 190], 13), blow(25, 26, [0, 150, 45, 180], 13), blow(30, 31, [0, 150, 50, 190], 13), h(42, 44, [-10, 172, 50, 190], 62, { hs: 30, bs: 18, kx: 14, ky: 9, stop: 15, pow: 3, wb: true })], (s, f, t) => { f.vx = t > 7 && t < 33 ? f.face * (f.contact ? 1.8 : 3.6) : t === 41 ? f.face * 12 : f.vx * .6; }, { name: '羽落連踢' }),
  // 昇羽：一腳往正上方，花瓣繞著捲上去
  s2: SPC('s2', 4, 16, 22, [h(5, 8, [0, 104, 40, 240], 44, { hs: 26, bs: 14, kx: 2, ky: 14, stop: 8, pow: 2 }), h(12, 18, [-30, 96, 90, 310], 44, { hs: 28, bs: 12, kx: 4, ky: 13.5, stop: 9, pow: 2 })], (s, f, t) => { if (t === 5) { f.air = true; f.vy = 14.5; f.vx = f.face * 2.6; } }, { name: '昇羽', inv: [1, 8], rise: 1, land: 13 }),
  s2H: SPC('s2', 4, 24, 22, [h(5, 8, [0, 106, 40, 240], 34, { hs: 26, bs: 14, kx: 1.6, ky: 16.5, stop: 7, pow: 2 }), h(11, 13, [-30, 96, 90, 310], 22, { hs: 26, bs: 12, kx: 1.6, ky: 15.5, stop: 4 }), h(16, 18, [-30, 96, 90, 310], 22, { hs: 26, bs: 12, kx: 1.6, ky: 14.5, stop: 4 }), h(21, 26, [-30, 100, 90, 320], 48, { hs: 30, bs: 12, kx: 5, ky: 15, stop: 13, pow: 3 })], (s, f, t) => { if (t === 5) { f.air = true; f.vy = 18.5; f.vx = f.face * 2.4; } }, { name: '昇羽', inv: [1, 10], rise: 1, land: 16 }),
  // 旋羽：橫著轉過去，每轉一圈踢一下
  s3: SPC('s3', 7, 20, 24, [0, 1].map(i => h(7 + i * 10, 10 + i * 10, [0, 152, 40, 170], i ? 40 : 28, { hs: 25, bs: 15, kx: i ? 9 : 5, stop: i ? 10 : 6, pow: i ? 2 : 1, ky: i ? 8 : 0 })), spin(2), { name: '旋羽', rise: 1, land: 10, turns: 2 }),
  s3H: SPC('s3', 7, 40, 24, [0, 1, 2, 3].map(i => h(7 + i * 10, 10 + i * 10, [0, 152, 30, 175], i < 3 ? 19 : 46, { hs: 26, bs: 16, kx: i < 3 ? 7.5 : 12, stop: i < 3 ? 5 : 13, pow: i < 3 ? 1 : 3, ky: i < 3 ? 0 : 10, wb: i === 3 })), spin(4), { name: '旋羽', rise: 1, land: 13, turns: 4 }),
  // 花吹雪：手一揮，花瓣貼著地面捲過去
  s4: SPC('s4', 12, 2, 24, [], (s, f, t) => { if (t === 13) petal(s, f, false); }, { name: '花吹雪' }), s4H: SPC('s4', 14, 2, 27, [], (s, f, t) => { if (t === 15) petal(s, f, true); }, { name: '花吹雪' }),
  // 落羽：從空中斜斜踩下來
  as: SPC('as', 7, 60, 6, [h(8, 67, [0, 112, -60, 70], 62, { hs: 24, bs: 15, kx: 6, ky: 9, lv: 'high', stop: 11, pow: 2, airOnly: 1, gb: true })], (s, f, t) => { if (t < 8) { f.vx *= .7; f.vy = 1.8; } else if (!f.contact) { f.vx = f.face * 11.5; f.vy = -15; } else if (f.contactT === 1) { f.vx = -f.face * 4; f.vy = 10; } }, { name: '落羽', air: true, dive: 1, land: 8 }),
  asH: SPC('as', 10, 60, 6, [h(11, 70, [0, 116, -60, 74], 78, { hs: 27, bs: 17, kx: 7, ky: 11, lv: 'high', stop: 15, pow: 3, airOnly: 1, gb: true })], (s, f, t) => { if (t < 11) { f.vx *= .6; f.vy = 2.6; } else if (!f.contact) { f.vx = f.face * 16; f.vy = -21; } else if (f.contactT === 1) { f.vx = -f.face * 5; f.vy = 12; } }, { name: '落羽', air: true, dive: 1, land: 12 })
};
M.s1.len = 48; M.s1H.len = 66;
const place = (s, f, v, t) => { // 分身踢的時候人在哪裡
  if (f.sup.hit !== 'hit' || t < 44) { f.y = 0; return; } if (t < SUP.wait) { v.x += (clamp(v.x, -330, 330) - v.x) * .09; let q = RUSH[0]; for (const e of RUSH) if (t >= e[0] - 3) q = e; f.x = clamp(v.x - f.face * q[1] * q[2], -640, 640); f.y = Math.max(0, v.y + q[3] - 130 + (t - q[0]) * (q[5] === 'd' ? -1.5 : .6)); return; } f.y = Math.max(0, f.y * .72 - 4);
  let x = v.x - f.face * 214; if (Math.abs(x) > 580) { const e = x - Math.sign(x) * 580; x -= e; v.x -= e; } f.x = t < SUP.wait + 3 ? x : f.x + (x - f.x) * .4; if (t > SUP.finish - 2) { const D = v.x - f.face * 172; f.x += (D - f.x) * .6; } };
const sup = { name: '千羽繚亂', at: SUP.at, dash: SUP.dash, finish: SUP.finish, freeze: 58, whiff: 40, blockEnd: 36, path: [[16, 128], [37, 96]], each: place, show: SUP.hits, box: [-30, 430, 0, 250], len: 168, lock: 164, dmg: 335, ticks: SUP.hits.map(q => q[0]), tw: SUP.hits.map((q, i) => i === SUP.hits.length - 1 ? 7 : i < 6 ? .8 : 1.1), end: 128, endHit: { kx: 18, ky: 10 },
  cine(s, a, v, t) { const y = t < 37 ? 0 : t < SUP.wait ? 112 + 10 * Math.min(1, (t - 37) / 20) : 106 - (t - SUP.wait) * 1.4; v.y += (y - v.y) * (t < 50 ? .22 : .12); } };
// 同角色對打：水手服的深藍換成深綠，粉紅換成淺紫
const tint = img => { const w = img.width, H = img.height, c = G.mk(w, H), x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(img, 0, 0); const D = x.getImageData(0, 0, w, H), a = D.data; for (let i = 0; i < a.length; i += 4) { const r = a[i], g = a[i + 1], b = a[i + 2]; if (r - g > 45 && g - b < 22 && r > 90) { a[i] = r * .62 + g * .2; a[i + 1] = g * .9; a[i + 2] = r * .94; } else if (b >= r * .9 && r < 120 && b > 24) { a[i] = r * .5; a[i + 1] = Math.min(255, g * 1.12 + 6); a[i + 2] = b * .82; } } x.putImageData(D, 0, 0); return c; };
G.addFighter({
  key: 'kohane', name: '小羽', badge: 'petal', rig: R, pose: kohanePose, tint, fast: Object.fromEntries(Object.keys(FAST).map(k => [k, 0])), img: { src: 'img/kohane.webp', pack: 'kohane' },
  el: { c: '#ff9ec0', hot: '#fff0f6', deep: '#b8416f', rgb: [255, 158, 192], name: '羽' },
  rules: { hp: 900, w: 54, sw: 38, wt: 1.03, reach: 1, power: 1, walkF: 4.1, walkB: 3.3, dash: 15.5, jump: 19, jx: 6.6, intro: INTRO, introWait: 0, beats: { 34: 'land', 73: 'tap', 82: 'tap', 96: 'wrist', 109: 'wrist', 124: 'kick' }, moves: M, sup, bot: ['s4', 's2', 's1', 's3'], botAir: ['as'], cmd: { '236K': 's1', '623K': 's2', '214K': 's3', '236P': 's4', 'j236K': 'as', '236236K': 'X' } },
  normals: [['站著', '快拳', '低踢，再按接高一點的踢', '跨步直拳', '側踢，最遠'], ['蹲著', '蹲拳', '踢腳尖', '上勾拳，能把人打上天', '大掃腿，會倒地'], ['跳起來', '輕拳', '短踢', '往下打', '飛踢']], throwName: '羽旋摔',
  ai: { like: { far: { s1: 3, walk: 4, dash: 2, air: 1, wait: 1 }, mid: { s3: 3, walk: 3, air: 2, A3: 2, s1: 1, wait: 1, back: 1 }, near: { str: 6, low: 3, A3: 1, thr: 1.5, back: 1, wait: 1 } }, ender: ['s3', 's2', 's3'] },
  head(x, face, R) { x.scale(.46, -.46); x.translate(-452, -205); const m = [1, 0, 0, 1, 0, 0]; R.part(x, 'hair', m, [0, 0, 0]); R.part(x, 'head', m, [0]); const F = { h: 'faceH', k: 'faceB', a: 'faceA', w: 'faceW' }[face]; if (F) R.part(x, F, m); R.part(x, 'bow', m, [0, 0]); },
  list: [
    { id: 's1', name: '羽落連踢', m: '236', b: '腳', want: 150, note: '重的踢六下，最後一腳把人撞到牆上' },
    { id: 's2', name: '昇羽', m: '623', b: '腳', want: 120, note: '重的踢四下，跳得更高' },
    { id: 's3', name: '旋羽', m: '214', b: '腳', want: 200, note: '重的轉四圈' },
    { id: 's4', name: '花吹雪', m: '236', b: '手', want: 380, note: '唯一的遠距離招，重的打兩下、飛得快' },
    { id: 'as', name: '落羽', m: '236', b: '腳', air: 1, want: 210, note: '從空中斜斜踩下來，要站著擋' },
    { id: 'X', name: '千羽繚亂', m: '236236', b: '腳', sup: 1, want: 400, note: '' }
  ]
});
R.poses = { ST, GUARD, CR, BLK, CHAM, KICK, FLY, SWP, HIGH, AXE, BACKK, HURT, DOWN, WINPL, JAB, PUN, JUP, JDN, LAND, HH, HL, AIRH, LIE, WINP }; root.KOSUP = SUP;
if (typeof module !== 'undefined') module.exports = G;
})(typeof globalThis !== 'undefined' ? globalThis : this);

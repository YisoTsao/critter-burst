// 爆燈擂台 — 對打規則。這個檔案不碰畫面，瀏覽器和 Node 都能跑。
// 單位：1 單位約 1 像素（1280x720 畫面），每秒 60 格。y 往上為正，0 是地面。
(function (root) {
const G = root.G = root.G || {};
const L = 1, R = 2, U = 4, D = 8, A = 16, B = 32, S = 64, T = 128, X = 256;
G.BTN = { L, R, U, D, A, B, S, T, X };
const WALL = 580, GRAV = 0.85, HPMAX = 1000, METER = 100, ROUND_SEC = 75, JUGGLE_MAX = 7;
G.RULES = { WALL, GRAV, HPMAX, METER, ROUND_SEC };
const SCALE = [1, 1, 0.9, 0.8, 0.7, 0.6, 0.5, 0.45, 0.4, 0.35, 0.3];
// 搓招的寬鬆度（格）：quarter 一個四分之一圈、dp 昇招、sup 大招兩圈、rel 轉完到按鍵、skip 漏掉斜角、late 先按後轉完
G.MOTION = { quarter: 20, dp: 20, sup: 56, rel: 12, skip: 6, walk: 14, gap: 7, brief: 12, short: 11, hold: 14 }; const LATE = 7, MIR = [0, 3, 2, 1, 6, 5, 4, 9, 8, 7];
// 各家瀏覽器的 Math.sin 最後一位可能不一樣，連線時兩邊會慢慢對不上。這裡只用加減乘除自己算，每台都一樣。
function dsin(x) { const k = Math.round(x / Math.PI), r = x - k * Math.PI, q = r * r; const s = r * (1 + q * (-1 / 6 + q * (1 / 120 + q * (-1 / 5040 + q * (1 / 362880 + q * (-1 / 39916800 + q / 6227020800)))))); return k % 2 ? -s : s; }
const dcos = x => dsin(x + Math.PI / 2), dtan = x => dsin(x) / dcos(x);
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;

// ---------- 一般攻擊 ----------
// box: [前緣起, 前緣迄, 下, 上]，相對腳底、面向為正
function normal(id, su, ac, re, box, dmg, o) {
  const heavy = /B$|3$/.test(id), air = id[0] === 'j';
  const h = Object.assign({ f: [su + 1, su + ac], box, dmg, hs: heavy ? 22 : 16, bs: heavy ? 15 : 11, kx: heavy ? 10 : 5.5, ky: 0,
    lv: air ? 'high' : 'mid', stop: heavy ? 12 : 7, pow: heavy ? 2 : 1 }, o && o.h);
  return Object.assign({ id, kind: heavy ? 'B' : 'A', su, ac, re, len: su + ac + re, air, hits: [h] }, o, { hits: (o && o.hits) || [h] });
}
function baseNormals(c) {
  const r = c.reach || 1, p = c.power || 1, q = c.slow || 0;
  const bx = (a, b, d, u) => [a, Math.round(b * r), d, u];
  return {
    A1: normal('A1', 4 + q, 3, 8, bx(10, 112, 90, 150), 30 * p, { step: 3 }),
    A2: normal('A2', 5 + q, 3, 10, bx(10, 122, 55, 140), 34 * p, { step: 5 }),
    A3: normal('A3', 9 + q, 4, 17, bx(10, 145, 60, 165), 74 * p, { step: 9 }),
    cA: normal('cA', 4 + q, 3, 9, bx(10, 118, 0, 46), 28 * p, { crouch: true, h: { lv: 'low' } }),
    cB: normal('cB', 7 + q, 6, 22, bx(0, 100, 60, 250), 66 * p, { crouch: true, launcher: true, step: 3, h: { ky: 17.5, kx: 3.2, stop: 13 } }),
    jA: normal('jA', 4 + q, 9, 8, bx(0, 92, 10, 120), 34 * p, { h: { ky: 7.5, kx: 3.6, airOnly: 1 } }),
    jB: normal('jB', 7 + q, 7, 12, bx(0, 116, -20, 125), 68 * p, { h: { ky: 5, kx: 7, gb: true, airOnly: 1 } })
  };
}

// ---------- 飛行道具與場上物件 ----------
function spawn(s, o) { const e = Object.assign({ t: 0, vx: 0, vy: 0, w: 20, h: 20, hp: 1, id: ++s.eid, hitT: -1e9 }, o); s.ents.push(e); s.ev('spawn', { k: e.k, x: e.x, y: e.y, o: e.o, e }); return e; }
const fx = (f, x) => f.x + f.face * x;

// ---------- 角色 ----------
const CH = {};
CH.fire = {
  key: 'fire', name: '焦糖', animal: '橘貓', el: 'fire', elName: '火', hp: 1050, walkF: 5.3, walkB: 4.1, dash: 13.5, jump: 18.5, jx: 6.2, w: 34, wt: 0.98, reach: 1.03, power: 1.05,
  style: '全能進攻', tip: '近身連打，再接火焰招式。',
  sp: {
    s1: { name: '火丸子', su: 12, ac: 1, re: 22, on(s, f, t, m) { if (t === 13) spawn(s, { k: 'fireball', o: f.i, el: 'fire', x: fx(f, 78), y: 98, vx: f.face * (m.hv ? 12.5 : 9.5), w: m.hv ? 34 : 28, h: m.hv ? 32 : 26, hp: m.hv ? 2 : 1,
      hit: { dmg: m.hv ? 48 : 70, hs: 22, bs: 15, kx: 8, ky: 0, stop: 9, pow: 2, chip: 1 }, life: 110 }); } },
    s2: { name: '昇炎拳', su: 4, ac: 16, re: 24, inv: [1, 9], rise: 1, hits: [
      { f: [5, 7], box: [0, 105, 40, 210], dmg: 42, hs: 24, bs: 14, kx: 2, ky: 15, stop: 9, pow: 2, chip: 1 },
      { f: [9, 12], box: [-20, 95, 40, 235], dmg: 28, hs: 24, bs: 10, kx: 2, ky: 14, stop: 5, pow: 1, chip: 1 },
      { f: [14, 20], box: [-20, 95, 40, 235], dmg: 46, hs: 30, bs: 10, kx: 5, ky: 15, stop: 9, pow: 2, chip: 1 }],
      on(s, f, t, m) { if (t === 5) { f.vy = m.hv ? 18.5 : 16; f.vx = f.face * 3.4; f.air = true; } } , land: 15 },
    s3: { name: '火輪滾', su: 8, ac: 26, re: 16, hits: [0, 1, 2].map(i => ({ f: [9 + i * 8, 14 + i * 8], box: [-10, 88, 5, 130], dmg: i < 2 ? 32 : 48, hs: i < 2 ? 22 : 26, bs: 14, kx: i < 2 ? 9 : 11, ky: i < 2 ? 0 : 12, stop: 6, pow: i < 2 ? 1 : 2, chip: 1, wb: i === 2 })),
      on(s, f, t, m) { f.vx = t > 7 && t < 35 ? f.face * (m.hv ? 11 : 9) : f.vx * 0.7; } },
    as: { name: '流星踢', su: 6, ac: 60, re: 6, air: true, dive: 1, hits: [{ f: [7, 66], box: [0, 82, -10, 80], dmg: 78, hs: 22, bs: 15, kx: 8, ky: 9, lv: 'high', stop: 11, pow: 2, chip: 1, airOnly: 1, gb: true }],
      on(s, f, t, m) { if (t < 7) { f.vx *= 0.8; f.vy = 1.2; } else if (!f.contact) { f.vx = f.face * 11; f.vy = -14; } else if (f.contactT === 1) { f.vx = -f.face * 4; f.vy = 9; } }, land: 9 }
  },
  sup: { name: '火鯉沖天', at: 12, box: [0, 430, 0, 300], len: 128, lock: 122, dmg: 330, ticks: [14, 20, 26, 32, 40, 48, 56, 64, 102], tw: [1, 1, 1, 1, 1, 1, 1, 1, 6],
    cine(s, a, v, t) { const gx = a.sup.x + a.face * (t < 36 ? 0 : -80 + 160 * (t - 36) / 66); v.x += (gx - v.x) * 0.2; v.y = t < 36 ? 40 + 14 * dsin(t * 0.5) : t < 74 ? 40 + 400 * dsin((t - 36) / 38 * Math.PI / 2) : t < 102 ? 440 * dcos((t - 74) / 28 * Math.PI / 2) : v.y; }, end: 102, endHit: { kx: 7, ky: 13 } }
};
CH.light = {
  key: 'light', name: '小望', animal: '月兔', el: 'light', elName: '光', hp: 980, walkF: 4.6, walkB: 4.1, dash: 13, jump: 19.5, jx: 5.6, w: 32, wt: 1.04, reach: 1.04, power: 0.94,
  style: '遠距壓制', tip: '拉開距離放光束，月鏡會把光束分成三道。',
  sp: {
    s1: { name: '稜光束', su: 14, ac: 10, re: 25, on(s, f, t, m) { if (t === 15) beam(s, f, 60, 116, 0, m.hv); } },
    s2: { name: '光扇', su: 5, ac: 9, re: 25, inv: [1, 11], hits: [
      { f: [6, 9], box: [-30, 120, 60, 270], dmg: 48, hs: 26, bs: 14, kx: 2.5, ky: 13, stop: 8, pow: 2, chip: 1 },
      { f: [10, 14], box: [-30, 135, 60, 300], dmg: 52, hs: 30, bs: 14, kx: 5, ky: 15, stop: 10, pow: 2, chip: 1 }] },
    s3: { name: '月鏡', su: 11, ac: 1, re: 15, on(s, f, t, m) { if (t !== 12) return; const old = s.ents.find(e => e.k === 'mirror' && e.o === f.i && !e.dead);
      if (old) { old.dead = true; spawn(s, { k: 'starburst', o: f.i, el: 'light', x: old.x, y: old.y, w: 105, h: 105, hp: 9, life: 16, still: 1, hit: { dmg: 62, hs: 26, bs: 15, kx: 5, ky: 12, stop: 10, pow: 2, chip: 1 } }); }
      else spawn(s, { k: 'mirror', o: f.i, el: 'light', x: clamp(fx(f, m.hv ? 300 : 165), -WALL, WALL), y: 116, w: 26, h: 60, hp: 99, life: 300, still: 1 }); } },
    as: { name: '斜光束', su: 10, ac: 8, re: 14, air: true, on(s, f, t, m) { f.vx *= 0.85; f.vy = t < 24 ? Math.max(f.vy * 0.5, -0.4) : f.vy; if (t === 11) beam(s, f, 50, f.y + 95, -0.72, m.hv); }, land: 8 }
  },
  sup: { name: '滿月天光', at: 15, box: [30, 1700, 10, 250], len: 122, lock: 118, dmg: 320, ticks: [16, 22, 28, 35, 42, 49, 56, 63, 70, 77, 84, 96], tw: [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 3],
    cine(s, a, v, t) { v.x = clamp(v.x + a.face * 1.6, -WALL, WALL); v.y += (46 + 8 * dsin(t * 0.7) - v.y) * 0.15; }, end: 96, endHit: { kx: 12, ky: 12 } }
};
CH.qi = {
  key: 'qi', name: '阿岳', animal: '黑熊', el: 'qi', elName: '氣', hp: 1060, walkF: 3.6, walkB: 2.8, dash: 11.5, jump: 17.5, jx: 5, w: 44, wt: 1, reach: 1.07, power: 1.04, slow: 1,
  style: '近身重擊', tip: '重擊能硬扛一下，貼近就用吸氣摔。',
  sp: {
    s1: { name: '氣功砲', su: 17, ac: 1, re: 29, on(s, f, t, m) { if (t === 18) spawn(s, { k: 'qiball', o: f.i, el: 'qi', x: fx(f, 92), y: 104, vx: f.face * (m.hv ? 7.5 : 4.8), w: 44, h: 44, hp: 3, every: 9,
      hit: { dmg: 30, hs: 24, bs: 16, kx: 7, ky: 0, stop: 6, pow: 2, chip: 1 }, life: m.hv ? 62 : 85 }); } },
    s2: { name: '吸氣摔', su: 9, ac: 6, re: 30, grab: { range: 155, dmg: 145 }, on(s, f, t, m) { const v = s.f[1 - f.i], d = (v.x - f.x) * f.face; if (t > 2 && t < 15 && d > 0 && d < 330 && !v.air && v.st !== 'thrown' && !v.inv) v.x -= f.face * 3.2; } },
    s3: { name: '震地', su: 18, ac: 2, re: 28, armor: [6, 14], hits: [{ f: [19, 20], box: [-60, 110, 0, 70], dmg: 56, hs: 26, bs: 16, kx: 5, ky: 12, lv: 'low', stop: 11, pow: 2, chip: 1 }],
      on(s, f, t, m) { if (t === 19) { spawn(s, { k: 'wave', o: f.i, el: 'qi', x: fx(f, 110), y: 30, vx: f.face * 11, w: 30, h: 34, hp: 1, hit: { dmg: 56, hs: 24, bs: 15, kx: 5, ky: 12, lv: 'low', stop: 9, pow: 2, chip: 1 }, life: m.hv ? 70 : 38 }); s.ev('quake', { x: fx(f, 50), pow: 2 }); } } },
    as: { name: '坐山', su: 9, ac: 60, re: 6, air: true, dive: 1, hits: [{ f: [10, 70], box: [-52, 52, -30, 70], dmg: 88, hs: 26, bs: 17, kx: 6, ky: 8, lv: 'high', stop: 13, pow: 3, chip: 1, airOnly: 1, gb: true }],
      on(s, f, t, m) { if (t < 10) { f.vx *= 0.8; f.vy = 2.2; } else if (!f.contact || f.contactT > 1) { f.vy = -21; f.vx *= 0.9; } }, land: 17, onLand(s, f) { s.ev('quake', { x: f.x, pow: 2 }); } }
  },
  sup: { name: '山河一掌', at: 46, box: [-20, 520, 0, 460], len: 122, lock: 116, dmg: 345, ticks: [46, 54, 62, 84], tw: [6, 1, 1, 3], pull: [4, 44],
    cine(s, a, v, t) { const wx = a.face * WALL; if (t < 84) { v.x = clamp(v.x + a.face * 26, -WALL + 6, WALL - 6); v.y += (70 - v.y) * 0.2; } }, end: 84, endHit: { kx: -4, ky: 12 } }
};
CH.flash = {
  key: 'flash', name: '小朔', animal: '黑狐', el: 'flash', elName: '閃', hp: 910, walkF: 6.3, walkB: 5, dash: 16, jump: 19, jx: 7.4, w: 30, wt: 1, reach: 1.12, power: 0.97,
  style: '瞬移突襲', tip: '瞬斬會穿過對手，影遁直接出現在背後。',
  sp: {
    s1: { name: '瞬斬', su: 11, ac: 5, re: 19, ghost: [10, 17], inv: [11, 15], hits: [{ f: [12, 16], box: [-120, 60, 20, 170], dmg: 88, hs: 27, bs: 17, kx: 4, ky: 0, stop: 15, pow: 3, chip: 1, cut: 1 }],
      on(s, f, t, m) { if (t === 12) f.dx0 = f.x; f.vx = t >= 12 && t <= 16 ? f.face * (m.hv ? 88 : 68) : f.vx * 0.3; if (t === 12) s.ev('blink', { i: f.i, x: f.x, y: 90 }); } },
    s2: { name: '殘月', su: 4, ac: 17, re: 23, inv: [1, 8], rise: 1, hits: [0, 1, 2].map(i => ({ f: [5 + i * 5, 8 + i * 5], box: [-40, 118, 20, 235], dmg: [36, 30, 44][i], hs: 26, bs: 12, kx: i < 2 ? 1.5 : 5, ky: 14, stop: i < 2 ? 5 : 11, pow: 2, chip: 1, cut: 1 })),
      on(s, f, t, m) { if (t === 5) { f.vy = m.hv ? 18 : 15.5; f.vx = f.face * 3; f.air = true; } }, land: 14 },
    s3: { name: '影遁', su: 14, ac: 1, re: 9, inv: [4, 15], ghost: [4, 16], on(s, f, t, m) { const v = s.f[1 - f.i]; f.vx = 0; if (t === 5) s.ev('blink', { i: f.i, x: f.x, y: 90, decoy: 1 });
      if (t === 14) { f.x = clamp(v.x + v.face * (m.hv ? 40 : -98) * (v.air ? -1 : 1), -WALL, WALL); if (Math.abs(f.x - v.x) < 60 && !m.hv) f.x = v.x + v.face * 98; if (m.hv) { f.y = 190; f.air = true; f.vy = 2; f.used = {}; } f.face = v.x >= f.x ? 1 : -1; s.ev('blink', { i: f.i, x: f.x, y: f.y + 90, arrive: 1 }); } } },
    as: { name: '落月斬', su: 7, ac: 14, re: 10, air: true, ghost: [7, 22], hits: [{ f: [8, 21], box: [-60, 70, -10, 130], dmg: 76, hs: 24, bs: 15, kx: 5, ky: 8, lv: 'high', stop: 12, pow: 2, chip: 1, cut: 1, airOnly: 1, gb: true }],
      on(s, f, t, m) { if (t < 8) { f.vx = 0; f.vy = 0.5; if (t === 7) s.ev('blink', { i: f.i, x: f.x, y: f.y + 90 }); } else { f.vx = f.face * 26; f.vy = -26; } }, land: 12 }
  },
  sup: { name: '一瞬千閃', at: 10, box: [-40, 720, 0, 260], len: 124, lock: 120, dmg: 325, ticks: [28, 34, 40, 46, 51, 56, 61, 66, 70, 74, 98], tw: [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 6],
    cine(s, a, v, t) { v.y *= 0.8; if (t < 24) { v.x += (a.sup.vx0 - v.x) * 0.3; } }, end: 98, endHit: { kx: 6, ky: 12 } }
};
CH.volt = {
  key: 'volt', name: '雷咕', animal: '公雞', el: 'volt', elName: '電', hp: 960, walkF: 5.5, walkB: 4.3, dash: 14.5, jump: 19, jx: 6.6, w: 33, wt: 1, reach: 1, power: 0.97, airDash: true,
  style: '麻痺壓制', tip: '電招打中三次會引爆放電，空中可以再衝一次。',
  sp: {
    s1: { name: '鏈雷', su: 12, ac: 5, re: 19, on(s, f, t, m) { if (t === 13) spawn(s, { k: 'arc', o: f.i, el: 'volt', x: fx(f, m.hv ? 330 : 255), y: 108, w: m.hv ? 270 : 195, h: 40, x0: fx(f, 62), y0: 112, face: f.face, len: m.hv ? 540 : 390, still: 1, hp: 1, stay: 1, life: 12, act: 5,
      hit: { dmg: 68, hs: 29, bs: 15, kx: 5, ky: 0, stop: 10, pow: 2, chip: 1, stat: 1 } }); } },
    s2: { name: '雷昇', su: 4, ac: 17, re: 22, inv: [1, 9], rise: 1, hits: [0, 1, 2].map(i => ({ f: [5 + i * 6, 9 + i * 6], box: [-30, 92, 20, 225], dmg: [34, 28, 44][i], hs: 27, bs: 12, kx: i < 2 ? 2 : 5, ky: 14.5, stop: i < 2 ? 6 : 10, pow: 2, chip: 1, stat: i === 2 })),
      on(s, f, t, m) { if (t === 5) { f.air = true; f.vy = m.hv ? 17 : 15; } if (t >= 5 && t < 22) { const k = Math.floor((t - 5) / 6); f.vx = f.face * (k === 1 ? -5 : 9); if ((t - 5) % 6 === 0) { f.vy = Math.max(f.vy, 11); s.ev('zig', { i: f.i, x: f.x, y: f.y + 90 }); } } }, land: 14 },
    s3: { name: '落雷', su: 17, ac: 2, re: 19, on(s, f, t, m) { const v = s.f[1 - f.i]; if (t === 12) f.mark = clamp(m.hv ? v.x + v.vx * 14 : v.x, -WALL, WALL); if (t === 13) spawn(s, { k: 'sky', o: f.i, el: 'volt', x: f.mark, y: 200, w: 44, h: 420, still: 1, hp: 1, stay: 1, delay: 17, act: 6, life: 40, hit: { dmg: 82, hs: 29, bs: 16, kx: 3, ky: 11, stop: 11, pow: 3, chip: 1, stat: 1 } }); } },
    as: { name: '雷墜', su: 7, ac: 40, re: 6, air: true, dive: 1, hits: [{ f: [8, 47], box: [-46, 66, -20, 130], dmg: 78, hs: 26, bs: 16, kx: 5, ky: 9, lv: 'high', stop: 11, pow: 2, chip: 1, airOnly: 1, stat: 1, gb: true }],
      on(s, f, t, m) { if (t < 8) { f.vx *= 0.7; f.vy = 1; } else if (!f.contact) { f.vy = -30; f.vx = f.face * 7; } else if (f.contactT === 1) { f.vy = 8; f.vx = -f.face * 4; } }, land: 11, onLand(s, f) { s.ev('groundzap', { x: f.x }); } }
  },
  sup: { name: '萬雷齊鳴', at: 15, box: [-1600, 1600, -10, 600], len: 126, lock: 120, dmg: 320, ticks: [16, 26, 34, 42, 50, 58, 66, 94], tw: [1, 1, 1, 1, 1, 1, 1, 5],
    cine(s, a, v, t) { v.y += (26 - v.y) * 0.2; }, end: 94, endHit: { kx: 5, ky: 15 } }
};
function beam(s, f, ox, y, ang, hv) {
  const x0 = fx(f, ox);
  spawn(s, { k: 'beam', o: f.i, el: 'light', x: x0, y, x0, y0: y, face: f.face, ang, still: 1, hp: 1, stay: 1, act: 8, life: 18, r: hv ? 26 : 18, hv, split: null, every: hv ? 4 : 99, maxHits: hv ? 2 : 1,
    hit: { dmg: hv ? 50 : 72, hs: 24, bs: 15, kx: 8, ky: 0, stop: hv ? 6 : 9, pow: 2, chip: 1 } });
}
G.ORDER = ['fire', 'light', 'qi', 'flash', 'volt'];
for (const k of G.ORDER) {
  const c = CH[k], n = baseNormals(c);
  c.moves = n;
  if (k === 'qi') { n.A3.armor = [4, 10]; n.A3.hits[0].wb = true; n.cB.armor = [3, 8]; }
  if (k === 'flash') { for (const id of ['A3', 'cB', 'jB']) { n[id].hits[0].cut = 1; n[id].hits[0].box[1] += 18; } }
  for (const id in c.sp) { const m = c.sp[id]; m.id = id; m.kind = 'S'; m.len = m.su + m.ac + m.re; m.hits = m.hits || []; n[id] = m; }
  c.sup.id = 'X'; c.sup.kind = 'X';
}
G.CH = CH;

// ---------- 對戰 ----------
const SKIP = { o: 1, events: 1, f: 1, ents: 1, stopLog: 1 }, HF = new Float64Array(1), HU = new Uint32Array(HF.buffer);
const HK = ['key', 'x', 'y', 'vx', 'vy', 'face', 'air', 'hp', 'meter', 'st', 't', 'stun', 'inv', 'combo', 'comboDmg', 'jug', 'inp', 'contact', 'contactT', 'hitMask', 'stat', 'crouch', 'ghost', 'landT', 'jumpX', 'loose'];
class Sim {
  constructor(a, b, o) {
    this.o = Object.assign({ rounds: 2, time: ROUND_SEC, training: false }, o);
    this.seed = (this.o.seed || 1) >>> 0; this.events = []; this.frame = 0; this.eid = 0; this.wins = [0, 0]; this.round = 1; this.stats = { maxCombo: 0, maxComboDmg: 0, leads: 0 };
    this.f = [this.mk(0, a), this.mk(1, b)]; this.f[0].meter = this.f[1].meter = this.o.meter == null ? 50 : this.o.meter;
    this.startRound();
  }
  rnd() { let t = this.seed = (this.seed + 0x6D2B79F5) >>> 0; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; }
  ev(type, o) { this.events.push(Object.assign({ type }, o)); }
  mk(i, k) { return { i, c: CH[k], key: k, meter: 0, hist: [], inp: 0, prev: 0, dirs: [], buf: null, press: {} }; }
  startRound() {
    this.ents = []; this.time = this.o.time * 60; this.stop = 0; this.flash = null; this.phase = this.o.training ? 'fight' : 'intro'; this.pt = 0; this.winner = null; this.superOn = null;
    for (const f of this.f) Object.assign(f, { x: f.i ? 190 : -190, y: 0, vx: 0, vy: 0, face: f.i ? -1 : 1, air: false, hp: f.c.hp, lag: f.c.hp, st: 'idle', t: 0, move: null, contact: false, contactT: 0, hitMask: 0, stun: 0, inv: 0, combo: 0, comboDmg: 0, comboScale: 1,
      jug: 0, gbUsed: false, wbUsed: false, bounce: null, buf: null, used: {}, stat: 0, statUsed: false, sup: null, airDashed: false, crouch: false, ghost: false, regen: 0, dirs: [], jumpX: 0, pp: null, mt: -1, side: f.i ? -1 : 1 });
    this.ev('round', { n: this.round });
  }
  // 一格
  step(i0, i1) {
    this.frame++; this.pt++;
    const act = this.phase === 'fight';
    this.read(this.f[0], act ? i0 : 0); this.read(this.f[1], act ? i1 : 0);
    if (this.flash) { if (--this.flash.t <= 0) this.flash = null; return; }
    if (this.stop > 0) { this.stop--; return; }
    if (this.phase === 'intro' && this.pt > 105) { this.phase = 'fight'; this.pt = 0; this.ev('go'); }
    if (this.phase === 'fight' && !this.o.training && --this.time <= 0) this.endRound('time');
    if (this.phase === 'ko' && this.pt > 190 && !this.superOn) this.nextRound();
    if (this.phase === 'done') this.pt = Math.min(this.pt, 9999);
    const [a, b] = this.f;
    this.update(a); this.update(b);
    this.physics(a); this.physics(b); this.push(a, b);
    this.entStep();
    // 同一格互相打中算同歸於盡，所以先收集再套用
    const pend = []; this.collect(a, b, pend); this.collect(b, a, pend);
    for (const p of pend) p();
    if (this.phase === 'fight' && (a.hp <= 0 || b.hp <= 0) ) this.endRound('ko');
    if (this.o.training) this.train();
  }
  // ---------- 存檔、讀檔、核對碼（連線倒回重算用） ----------
  // move、armorAt、pp、dirs 裡的每一筆做出來之後就不會改，共用就好；lag 是血條的動畫，不算規則
  save() {
    const S = {}; for (const k in this) if (!SKIP[k]) S[k] = this[k];
    S.wins = this.wins.slice(); S.stats = Object.assign({}, this.stats); S.flash = this.flash && Object.assign({}, this.flash); S.discharge = this.discharge && Object.assign({}, this.discharge);
    S.f = this.f.map(f => { const q = Object.assign({}, f); q.dirs = f.dirs.slice(); q.press = Object.assign({}, f.press); q.used = Object.assign({}, f.used); q.buf = f.buf && Object.assign({}, f.buf); q.sup = f.sup && Object.assign({}, f.sup); return q; });
    S.ents = this.ents.map(e => [e, Object.assign({}, e)]); return S;
  }
  load(S) { // 角色和飛行道具沿用原本的物件，畫面記著它們
    for (const k in this) if (!SKIP[k] && !(k in S)) this[k] = undefined;
    for (const k in S) if (k !== 'f' && k !== 'ents') this[k] = S[k];
    this.f.forEach((f, i) => { const q = S.f[i], lag = f.lag; for (const k in f) if (!(k in q)) f[k] = undefined; Object.assign(f, q); f.lag = lag; });
    this.ents = S.ents.map(([e, q]) => { for (const k in e) if (!(k in q)) e[k] = undefined; return Object.assign(e, q); }); this.events = [];
  }
  hash() { // 對 save() 出來的存檔也能用：G.Sim.prototype.hash.call(S)
    let h = 2166136261; const n = v => { if (typeof v === 'boolean') v = v ? 1 : 0; if (typeof v === 'number') { HF[0] = v; h = Math.imul(h ^ HU[0], 16777619); h = Math.imul(h ^ HU[1], 16777619); } else if (typeof v === 'string') for (let i = 0; i < v.length; i++) h = Math.imul(h ^ v.charCodeAt(i), 16777619); else h = Math.imul(h ^ 77, 16777619); h ^= h >>> 15; };
    for (const v of [this.seed, this.frame, this.eid, this.time, this.stop, this.phase, this.pt, this.wins[0], this.wins[1], this.round, this.flash ? this.flash.t : -1, this.superOn ? this.superOn.i : -1, this.discharge ? this.discharge.t : -1]) n(v);
    for (const f of this.f) { for (const k of HK) n(f[k]); n(f.move ? f.move.id : ''); n(f.sup ? f.sup.t : -1); n(f.sup ? f.sup.x : 0); n(f.buf ? f.buf.c : ''); n(f.dirs.length); if (f.dirs.length) n(f.dirs[f.dirs.length - 1].d); }
    for (let e of this.ents) { if (e.length) e = e[1]; n(e.k); n(e.o); n(e.t); n(e.x); n(e.y); n(e.vx); n(e.vy); n(e.hp); n(e.hitT); n(e.life); }
    return h >>> 0;
  }
  train() { for (const f of this.f) { if (this.o.infMeter) f.meter = METER; const n = !['hit', 'launch', 'down', 'cine', 'thrown', 'wake'].includes(f.st); f.regen = n ? f.regen + 1 : 0; if (f.regen > 50) f.hp = f.c.hp; if (f.hp < 1) f.hp = 1; } }
  endRound(why) {
    const [a, b] = this.f; this.phase = 'ko'; this.pt = 0; this.why = why;
    const ra = a.hp / a.c.hp, rb = b.hp / b.c.hp;
    const w = why === 'ko' ? (a.hp <= 0 && b.hp <= 0 ? -1 : a.hp <= 0 ? 1 : 0) : Math.abs(ra - rb) < 1e-6 ? -1 : ra > rb ? 0 : 1;
    this.winner = w; if (w < 0) { this.wins[0]++; this.wins[1]++; } else this.wins[w]++;
    for (const f of this.f) if (f.hp <= 0 && !['launch', 'cine', 'thrown', 'down'].includes(f.st)) { this.set(f, 'launch'); f.air = true; f.vy = 9; f.vx = -f.face * 5; f.move = null; }
    this.ev(why === 'ko' ? 'ko' : 'timeup', { w });
  }
  nextRound() {
    const n = this.o.rounds, [x, y] = this.wins;
    if (x >= n || y >= n) { this.phase = 'done'; this.pt = 0; this.matchWinner = x >= n && y >= n ? -1 : x >= n ? 0 : 1; this.ev('match', { w: this.matchWinner }); }
    else { this.round++; const m = this.f.map(f => f.meter); this.startRound(); this.f.forEach((f, i) => f.meter = m[i]); }
  }
  // 夠不夠放大招、放了扣多少：分成好幾條氣的玩法在 duel/flow.js 換掉這兩個
  hasX(f) { return f.meter >= METER; }
  payX(f) { f.meter = 0; }
  // ---------- 讀輸入 ----------
  read(f, raw) {
    if ((raw & L) && (raw & R)) raw &= ~(L | R);
    if (this.o.motion) raw &= ~(S | X); // 這一場大家都要轉招
    const pr = raw & ~f.inp; f.prev = f.inp; f.inp = raw;
    const fwd = f.face > 0 ? R : L, bk = f.face > 0 ? L : R;
    const h = raw & fwd ? 1 : raw & bk ? -1 : 0, v = raw & D ? -1 : raw & U ? 1 : 0, dir = 5 + h + v * 3;
    // 方向紀錄存「畫面上的方向」和當下對手在哪一邊，對手跳過頭頂時搓到一半的招才不會變成別招
    const dx = this.f[1 - f.i].x - f.x; if (Math.abs(dx) > 3) f.side = dx > 0 ? 1 : -1;
    const ds = f.dirs, ad = f.face > 0 ? dir : MIR[dir]; let turned = false; if (!ds.length || ds[ds.length - 1].d !== ad) { ds.push({ d: ad, t: this.frame, s: f.side || f.face }); turned = true; if (ds.length > 18) ds.shift(); }
    for (const k of [A, B, S, T, X]) if (pr & k) f.press[k] = this.frame;
    if (this.stop > 0 && f.buf) f.buf.t++; // 打中的停頓不算進預先輸入的時間
    let c = null;
    const near = k => (raw & k) && this.frame - (f.press[k] || -99) <= 4;
    if (pr & X) c = { c: 'X' };
    else if (pr & T || (pr & (A | B) && near(A) && near(B))) { c = { c: 'T' }; f.pp = null; }
    else if (pr & S) c = { c: h > 0 ? 's3' : v < 0 ? 's2' : 's1', hv: false };
    else if (pr & (A | B)) {
      const hv = !!(pr & B), m = this.motion(f);
      if (m) { c = { c: m, hv, mo: 1 }; f.mt = this.frame; f.pp = null; } else { c = { c: hv ? 'B' : 'A', d: v < 0 }; f.pp = { hv, t: this.frame }; }
    } else if (f.pp && turned) { // 拇指常常按得比轉完早一點點：攻擊鍵後 LATE 格內轉完也算
      if (this.frame - f.pp.t > LATE) f.pp = null; else { const m = this.motion(f, f.pp.t); if (m) { c = { c: m, hv: f.pp.hv, mo: 1, late: 1 }; f.mt = this.frame; f.pp = null; } }
    }
    // 66 / 44 衝刺
    if (!c && (pr & (L | R))) { const n = ds.length; if (n >= 3 && (dir === 6 || dir === 4)) { const q = ds[n - 3], m = ds[n - 2]; if (q.d === ad && m.d === 5 && this.frame - q.t <= 16) c = { c: dir === 6 ? 'df' : 'db' }; } }
    if (c) { c.t = this.frame; f.buf = c; }
  }
  // 看最近轉了什麼。回傳 'X'、's1'、's2'、's3' 或 null
  // before：按鍵那一格。先按後轉的，按的時候要已經轉到一半，不然是「打一下再開始轉」，要留給取消
  motion(f, before) {
    let best = null;
    for (const o of [1, -1]) {
      const r = this.spot(f, o); if (r && r.s === o && (!best || r.end > best.end)) best = r;
    }
    if (best && before != null && best.go > before) return null;
    if (best && best.c === 'X' && !this.hasX(f)) best.c = 's1';
    return best && best.c;
  }
  spot(f, o) {
    const now = this.frame, ds = f.dirs, n = ds.length, W = G.MOTION, d = i => o > 0 ? ds[i].d : MIR[ds[i].d], end = i => i + 1 < n ? ds[i + 1].t : now;
    // 從最後面往前找 set 裡的方向，最早只看到 lim
    const back = (i, set, lim) => { for (; i >= 0 && end(i) >= lim; i--) if (set.includes(d(i))) return i; return -1; };
    const res = (c, first, last, g) => ({ c, s: first + 1 < n ? ds[first + 1].s : f.side || f.face, end: last, go: end(g == null ? first : g) });
    const quarter = (i, tip, mid, win, from) => { // 2→(3)→6；中間的斜角太快可以漏掉。回傳 [起點, 終點]
      const z = back(i, [tip], from); if (z < 0 || now - ds[z].t > W.hold) return null; const a = back(z - 1, [2], ds[z].t - win); if (a < 0) return null; let ok = ds[z].t - end(a) <= W.skip; for (let k = a + 1; k < z; k++) if (d(k) === mid) ok = true; return ok ? [a, z] : null; };
    const rel = now - W.rel, s1 = quarter(n - 1, 6, 3, W.quarter, rel), s3 = quarter(n - 1, 4, 1, W.quarter, rel);
    // 大招：下前轉兩次（第一圈轉到斜前就回頭也算）。已經放掉的那一圈不算，除非那一招正打中人（取消用）
    const live = f.move && f.move.d.kind === 'S' && f.contact, fresh = i => live || ds[i].t > f.mt;
    if (f.loose && !s1) { const z = back(n - 1, [3], rel), b = z > 0 ? back(z - 1, [2], ds[z].t - 8) : -1, y = b > 0 ? back(b - 1, [6], now - W.sup) : -1, a = y > 0 ? back(y - 1, [2], ds[y].t - W.quarter) : -1; if (a >= 0 && fresh(a)) return res('X', a, ds[z].t, b); }
    if (s1) { const z = back(s1[0] - 1, [6, 3], now - W.sup); if (z >= 0) { const a = back(z - 1, [2], now - W.sup); if (a >= 0 && end(a) >= now - W.sup && fresh(a)) return res('X', a, ds[s1[1]].t, s1[0]); } }
    // 昇招：前→下→斜前（多轉到前也算）
    let dp = null; { const z = back(n - 1, [3, 6], rel); if (z >= 0 && now - ds[z].t <= W.hold + 3) { let y = z; if (d(z) === 6 && z > 0 && d(z - 1) === 3) y = z - 1; const m = back(y - 1, [2], ds[y].t - W.dp); if (m >= 0) { let a = back(m - 1, [6], ds[y].t - W.dp); if (a < 0) { const q = m - 1; if (q >= 0 && d(q) === 3 && ds[m].t - ds[q].t <= W.brief && (q === 0 || d(q - 1) !== 2)) a = q; } if (a >= 0) dp = { a, m, z: y, over: d(z) === 6 }; } } }
    if (dp) { // 走路中放直線招（6 按很久才轉 2 3 6）不要變成昇招
      const walk = end(dp.a) - ds[dp.a].t > W.walk || ds[dp.m].t - end(dp.a) > W.gap || ds[dp.a].t <= (f.mt || -1);
      if (!(s1 && dp.over && walk)) return res('s2', dp.a, ds[dp.z].t);
    }
    if (f.loose && !s1 && !s3) { // 拇指沒轉到底也收：轉得快、剛轉完才算，蹲著慢慢移動不算
      const z = back(n - 1, [1, 2, 3], now - 8), hold = i => end(i) - ds[i].t;
      if (z > 0 && d(z) !== 2 && d(z - 1) === 2 && now - ds[z].t <= W.short && hold(z - 1) <= W.brief && ds[z - 1].t > f.mt) return res(d(z) === 3 ? 's1' : 's3', z - 1, ds[z].t);
      if (z > 0 && d(z) === 2 && now - ds[z].t <= W.short) { const a = back(z - 1, [6], ds[z].t - W.gap); if (a >= 0 && hold(a) <= W.brief && ds[a].t > f.mt) return res('s2', a, ds[z].t); }
    }
    const p1 = s1 && res('s1', s1[0], ds[s1[1]].t), p3 = s3 && res('s3', s3[0], ds[s3[1]].t);
    return p1 && p3 ? (p1.end > p3.end ? p1 : p3) : p1 || p3;
  }
  take(f, list) { const b = f.buf; if (!b || this.frame - b.t > 10) return null; if (!list.includes(b.c)) return null; f.buf = null; return b; }
  // ---------- 狀態 ----------
  set(f, st) { f.st = st; f.t = 0; }
  begin(f, id, b) {
    const m = f.c.moves[id]; f.move = { d: m, id, hv: !!(b && b.hv) }; f.st = 'atk'; f.t = 0; f.hitMask = 0; f.contact = false; f.contactT = 0; f.hitConf = false; f.used[id] = 1; f.landT = 0; f.ghost = false;
    f.crouch = !!m.crouch; if (!f.air) f.vx = 0;
    if (m.kind === 'S') { f.meter = Math.min(METER, f.meter + 2); this.ev('cast', { i: f.i, id, el: f.c.el, x: f.x, y: f.y, hv: f.move.hv }); } else this.ev('swing', { i: f.i, id, kind: m.kind, el: f.c.el });
    if (!f.air) this.faceUp(f);
  }
  faceUp(f) { const v = this.f[1 - f.i]; if (Math.abs(v.x - f.x) > 2) f.face = v.x > f.x ? 1 : -1; }
  tryAct(f, from) { // from: null 表示自由狀態，否則是正在出的招（取消用）
    const air = f.air, m = from && from.d;
    if (f.buf && f.buf.c === 'X' && !air) { if (this.hasX(f) && !this.superOn) { f.buf = null; this.startSuper(f); return true; } if (!from && this.take(f, ['X'])) { if (f.buf === null) this.ev('nometer', { i: f.i }); return false; } }
    if (from && m.kind === 'S') return false;
    let b;
    if (air) { if ((b = this.take(f, ['s1', 's2', 's3'])) && !f.used.as) { this.begin(f, 'as', b); return true; } }
    else if ((b = this.take(f, ['s1', 's2', 's3']))) { this.begin(f, b.c, b); return true; }
    if (from) {
      if (m.launcher && f.hitConf && !air && ((f.inp & U) )) { this.jump(f, 1); return true; }
      if (m.kind === 'B' && m.id !== 'A3') return false; if (m.id === 'A3') return false;
      if (!f.buf) return false; const c = f.buf;
      if (air) { if (c.c === 'A' && !f.used.jA2 && f.buf && this.take(f, ['A'])) { f.used.jA2 = 1; this.begin(f, 'jA'); return true; } if (c.c === 'B' && !f.used.jB && this.take(f, ['B'])) { this.begin(f, 'jB'); return true; } return false; }
      let id = null;
      if (c.c === 'A') { if (c.d) id = f.used.cA ? null : 'cA'; else id = !f.used.A2 ? (m.id === 'A1' || m.id === 'cA' ? 'A2' : null) : 'A3'; if (!id && f.used.A2) id = 'A3'; }
      else if (c.c === 'B') id = c.d ? 'cB' : 'A3';
      if (id && this.take(f, ['A', 'B'])) { this.begin(f, id); return true; }
      return false;
    }
    if ((b = this.take(f, ['T'])) && !air) { this.set(f, 'throw'); f.move = null; f.vx = 0; this.faceUp(f); this.ev('swing', { i: f.i, id: 'T', kind: 'T', el: f.c.el }); return true; }
    if ((b = this.take(f, ['A', 'B']))) { this.begin(f, air ? (b.c === 'A' ? 'jA' : 'jB') : b.c === 'A' ? (b.d ? 'cA' : 'A1') : (b.d ? 'cB' : 'A3')); return true; }
    if ((b = this.take(f, ['df', 'db']))) {
      if (air) { if (f.c.airDash && !f.airDashed) { f.airDashed = true; f.vy = 3.4; f.vx = f.face * (b.c === 'df' ? 14 : -12); this.set(f, 'airdash'); this.ev('dash', { i: f.i, x: f.x, y: f.y + 80, air: 1 }); return true; } return false; }
      this.set(f, b.c === 'df' ? 'dash' : 'bdash'); this.ev('dash', { i: f.i, x: f.x, y: 0, back: b.c === 'db' }); return true;
    }
    return false;
  }
  jump(f, force) {
    const fwd = f.face > 0 ? R : L, bk = f.face > 0 ? L : R; f.jumpX = f.inp & fwd ? 1 : f.inp & bk ? -1 : 0; if (force) { f.jumpX = 0.55; }
    this.set(f, 'jsq'); f.vx = 0; f.move = null; f.crouch = false; f.used = {};
  }
  neutral(f) { f.used = {}; f.move = null; f.contact = false; f.ghost = false; if (f.combo) this.comboEnd(f); f.jug = 0; f.gbUsed = f.wbUsed = false; f.statUsed = false; }
  comboEnd(f) { this.ev('comboend', { i: 1 - f.i, n: f.combo, dmg: Math.round(f.comboDmg) }); this.lastCombo = { i: 1 - f.i, n: f.combo, dmg: Math.round(f.comboDmg) }; f.combo = 0; f.comboDmg = 0; }
  update(f) {
    f.t++; if (f.inv > 0) f.inv--; const c = f.c, v = this.f[1 - f.i];
    const canCtl = this.phase === 'fight';
    if (f.sup) { this.superStep(f); return; }
    switch (f.st) {
      case 'idle': case 'walkF': case 'walkB': case 'crouch': {
        f.move = null; f.crouch = false; this.faceUp(f);
        if (this.phase === 'ko' || this.phase === 'done') { f.vx = 0; if (f.hp > 0 && this.pt > 70 && (this.winner === f.i || this.winner === -1)) { this.set(f, 'win'); } else if (f.st !== 'idle') this.set(f, 'idle'); return; }
        if (!canCtl) { f.vx = 0; if (f.st !== 'idle') this.set(f, 'idle'); return; }
        if (this.tryAct(f, null)) return;
        const fwd = f.face > 0 ? R : L, bk = f.face > 0 ? L : R; let st = 'idle';
        if (f.inp & U) { this.jump(f); return; }
        if (f.inp & D) { st = 'crouch'; f.vx = 0; f.crouch = true; }
        else if (f.inp & fwd) { st = 'walkF'; f.vx = f.face * c.walkF; }
        else if (f.inp & bk) { st = 'walkB'; f.vx = -f.face * c.walkB; }
        else f.vx = 0;
        if (st !== f.st) this.set(f, st); break;
      }
      case 'jsq': if (f.buf && f.buf.mo && canCtl && this.tryAct(f, null)) break; if (f.t >= 4) { f.air = true; f.vy = c.jump; f.vx = f.face * f.jumpX * c.jx; this.set(f, 'air'); f.airDashed = false; this.ev('jump', { i: f.i, x: f.x }); } break;
      case 'air': if (canCtl) this.tryAct(f, null); break;
      case 'airdash': if (f.t < 12) f.vy = 0.6; if (f.t > 5 && canCtl && this.tryAct(f, null)) break; if (f.t > 16) { this.set(f, 'air'); f.vx *= 0.5; } break;
      case 'dash': f.vx = f.face * c.dash * (f.t < 9 ? 1 : 0.55); if (f.t > 3 && canCtl && this.tryAct(f, null)) break; if (f.t > 9 && f.inp & U) { this.jump(f); f.jumpX = 1.35; break; } if (f.t > 15) { this.set(f, 'idle'); } break;
      case 'bdash': f.vx = -f.face * c.dash * 0.95 * Math.max(0, 1 - f.t / 17); if (f.t < 8) f.inv = Math.max(f.inv, 1); if (f.t > 19) this.set(f, 'idle'); break;
      case 'atk': this.atk(f, v); break;
      case 'land': f.vx *= 0.5; if (f.t >= f.landT) { this.neutral(f); this.set(f, 'idle'); this.idleNow(f); } break;
      case 'throw': f.vx = 0; if (f.t === 5) { if (this.canThrow(f, v, 104 + c.w)) this.doThrow(f, v, 'throw'); } else if (f.t > 30) { this.neutral(f); this.set(f, 'idle'); } break;
      case 'throwing': this.throwing(f, v); break;
      case 'block': f.vx *= 0.82; f.crouch = f.inp & D ? true : f.inp & (L | R) ? false : f.crouch; if (f.t >= f.stun) { this.set(f, 'idle'); this.neutral(f); this.idleNow(f); } break;
      case 'hit': f.vx *= 0.86; if (f.t >= f.stun) { this.neutral(f); this.set(f, 'idle'); this.idleNow(f); } break;
      case 'launch': break;
      case 'down': f.vx *= 0.8; if (f.hp <= 0 && this.phase !== 'fight') break; if (f.t > 26) { this.set(f, 'wake'); } break;
      case 'wake': f.vx = 0; f.inv = 2; if (f.t > 15) { this.neutral(f); this.set(f, 'idle'); f.inv = 3; this.idleNow(f); } break;
      case 'win': f.vx = 0; break;
    }
  }
  idleNow(f) { if (this.phase === 'fight') this.tryAct(f, null); }
  atk(f, v) {
    const mv = f.move, m = mv.d, t = f.t;
    if (f.contact) f.contactT++;
    if (m.inv && t >= m.inv[0] && t <= m.inv[1]) f.inv = Math.max(f.inv, 1);
    f.ghost = !!(m.ghost && t >= m.ghost[0] && t <= m.ghost[1]);
    // 輕＋重幾乎同時按：改成摔
    if (t <= 5 && !f.air && (m.kind === 'A' || m.kind === 'B') && f.buf && f.buf.c === 'T') { this.take(f, ['T']); this.set(f, 'throw'); f.move = null; return; }
    if (t <= 3 && !f.air && (m.kind === 'A' || m.kind === 'B') && f.buf && f.buf.c[0] === 's' && f.buf.hv != null && this.frame - f.buf.t < 2) { const b = this.take(f, ['s1', 's2', 's3']); if (b) { this.begin(f, b.c, b); return; } }
    if (t <= 10 && !f.contact && (m.kind === 'A' || m.kind === 'B') && f.buf && f.buf.late) { if (f.buf.c === 'X') { if (!f.air && !this.superOn && this.hasX(f)) { f.buf = null; this.startSuper(f); return; } } else if (!f.air) { const b = this.take(f, ['s1', 's2', 's3']); if (b) { this.begin(f, b.c, b); return; } } else if (!f.used.as) { const b = this.take(f, ['s1', 's2', 's3']); if (b) { this.begin(f, 'as', b); return; } } }
    if (m.step && !f.air) f.vx = t > m.su - 3 && t <= m.su + 1 ? f.face * m.step : f.vx * 0.6; else if (!m.on && !f.air) f.vx *= 0.7;
    if (m.on) m.on(this, f, t, mv);
    if (f.contact && t < m.su + m.ac + 14 && this.phase === 'fight' && this.tryAct(f, mv)) return;
    if (m.grab && t > m.su && t <= m.su + m.ac && this.canThrow(f, v, m.grab.range, true)) { this.doThrow(f, v, 'grab', m.grab.dmg); return; }
    if (m.air || m.rise) { if (!f.air && t > m.su + 2) { /* 落地在 physics 處理 */ } if (m.air && !m.dive && t >= m.len && f.air) { this.set(f, 'air'); f.move = null; f.ghost = false; } return; }
    if (t >= m.len) { f.crouch = false; if (f.air) { this.set(f, 'air'); f.move = null; } else { this.neutral(f); this.set(f, 'idle'); this.idleNow(f); } }
  }
  // ---------- 摔 ----------
  canThrow(f, v, range) { return Math.abs(v.x - f.x) < range && (v.x - f.x) * f.face > -20 && !v.air && !v.inv && !v.sup && !['hit', 'block', 'launch', 'down', 'wake', 'thrown', 'throwing', 'cine', 'jsq'].includes(v.st); }
  doThrow(f, v, kind, dmg) { this.set(f, 'throwing'); this.set(v, 'thrown'); f.move = null; v.move = null; v.ghost = f.ghost = false; f.tk = kind; f.tdmg = dmg || 125; v.vx = v.vy = f.vx = 0; v.face = -f.face; v.crouch = false; f.x0 = f.x; this.ev('grab', { i: f.i, x: (f.x + v.x) / 2, y: 110, kind }); }
  throwing(f, v) {
    const t = f.t, g = f.tk === 'grab', len = g ? 46 : 34;
    if (!g && t <= 9 && v.buf && v.buf.c === 'T') { v.buf = null; for (const q of [f, v]) { this.set(q, 'hit'); q.stun = 16; q.combo = 0; } f.vx = -f.face * 11; v.vx = f.face * 11; this.stop = 8; this.ev('tech', { x: (f.x + v.x) / 2, y: 120 }); return; }
    // 抓住 → 過肩 → 砸地
    const k = clamp((t - 8) / (len - 14), 0, 1), a = k * Math.PI, rad = 74;
    if (t < 8) { v.x += (f.x + f.face * 62 - v.x) * 0.4; v.y += (24 - v.y) * 0.3; } else { v.x = f.x + f.face * dcos(a * (g ? 1 : 0.95)) * rad * 1.1; v.y = 24 + dsin(a) * (g ? 210 : 130); }
    v.x = clamp(v.x, -WALL, WALL); v.air = true; v.spin = k * Math.PI * 1.1 * f.face;
    if (k >= 1) { v.combo = 0; this.hurt(f, v, f.tdmg, true); v.combo = 1; this.stop = g ? 16 : 11; this.set(v, 'launch'); v.jug = 5; v.air = true; v.y = 6; v.vy = g ? 11 : 8; v.vx = -f.face * 6; v.gbUsed = true; this.ev('slam', { x: v.x, el: f.c.el, pow: g ? 3 : 2, i: f.i }); this.set(f, 'recover'); f.st = 'land'; f.landT = 20; }
  }
  // ---------- 物理 ----------
  physics(f) {
    if (f.sup || f.st === 'thrown' || f.st === 'cine') { f.x = clamp(f.x, -WALL, WALL); return; }
    if (f.air) { const g = f.st === 'launch' ? GRAV * (0.95 + 0.05 * f.jug) / 1 : GRAV; f.vy -= g; f.y += f.vy;
      if (f.y <= 0 && f.vy <= 0) { f.y = 0;
        if (f.st === 'launch') {
          if (f.bounce && !f.gbUsed) { f.gbUsed = true; f.bounce = null; f.vy = 12.5; f.vx *= 0.6; this.ev('bounce', { x: f.x }); }
          else { f.air = false; this.set(f, 'down'); f.vy = 0; if (f.combo) this.comboEnd(f); this.ev('fall', { x: f.x, i: f.i }); }
        } else { f.air = false; f.vy = 0; const m = f.st === 'atk' && f.move && f.move.d; f.landT = m ? (m.land || (m.kind === 'B' ? 5 : 3)) : 2; if (m && m.onLand) m.onLand(this, f); f.move = null; f.ghost = false; this.set(f, 'land'); this.ev('land', { x: f.x, i: f.i, hard: f.landT > 8 }); }
      } }
    f.x += f.vx;
    if (Math.abs(f.x) > WALL) { const s = Math.sign(f.x); f.x = s * WALL; if (f.st === 'launch' && f.wall && !f.wbUsed && Math.abs(f.vx) > 4) { f.wbUsed = true; f.wall = false; f.vx = -s * 5; f.vy = 11; this.stop = 8; this.ev('wall', { x: f.x, y: f.y + 90, s }); } else if (f.st !== 'launch') f.vx = 0; }
  }
  push(a, b) {
    if (a.ghost || b.ghost || a.st === 'thrown' || b.st === 'thrown' || a.st === 'cine' || b.st === 'cine' || a.sup || b.sup) return;
    if (['down', 'launch'].includes(a.st) || ['down', 'launch'].includes(b.st)) return;
    if (Math.abs(a.y - b.y) > 105) return;
    const min = a.c.w + b.c.w, d = b.x - a.x, o = min - Math.abs(d); if (o <= 0) return;
    const s = d === 0 ? (a.face) : Math.sign(d); a.x -= s * o / 2; b.x += s * o / 2;
    if (Math.abs(a.x) > WALL) { const e = a.x - Math.sign(a.x) * WALL; a.x -= e; b.x -= e; } if (Math.abs(b.x) > WALL) { const e = b.x - Math.sign(b.x) * WALL; b.x -= e; a.x -= e; }
  }
  // ---------- 判定 ----------
  hurtBox(f) { const w = f.c.w, h = f.c.key === 'qi' ? 205 : 185; if (f.st === 'down' || f.st === 'wake') return null; const top = f.crouch || f.st === 'crouch' ? 122 : h; const ext = f.st === 'atk' && f.move && f.move.d.kind !== 'S' && f.t > f.move.d.su ? 22 : 0; return { x0: f.x - w - (f.face < 0 ? ext : 0), x1: f.x + w + (f.face > 0 ? ext : 0), y0: f.y + (f.air ? 14 : 0), y1: f.y + (f.air ? h - 10 : top) }; }
  world(f, b) { const x0 = f.x + f.face * b[0], x1 = f.x + f.face * b[1]; return { x0: Math.min(x0, x1), x1: Math.max(x0, x1), y0: f.y + b[2], y1: f.y + b[3] }; }
  hitBoxes(f) { const r = []; if (f.st === 'atk' && f.move) f.move.d.hits.forEach((h, k) => { if (f.t >= h.f[0] && f.t <= h.f[1]) r.push({ h, k, box: this.world(f, h.box) }); }); return r; }
  collect(f, v, pend) {
    for (const q of this.hitBoxes(f)) {
      if (f.hitMask & 1 << q.k) continue; const hb = this.hurtBox(v); if (!hb || !this.over(q.box, hb) || !this.hittable(v)) continue;
      const x = clamp(v.x - f.face * v.c.w * 0.6, Math.min(q.box.x0, q.box.x1), Math.max(q.box.x0, q.box.x1)), y = clamp((Math.max(q.box.y0, hb.y0) + Math.min(q.box.y1, hb.y1)) / 2, 20, 9999);
      pend.push(() => { f.hitMask |= 1 << q.k; const r = this.apply(f, v, q.h, x, y); if (r) { if (!f.contact) f.contactT = 0; f.contact = true; if (r === 'hit') f.hitConf = true; } });
    }
  }
  over(a, b) { return a.x0 < b.x1 && a.x1 > b.x0 && a.y0 < b.y1 && a.y1 > b.y0; }
  hittable(v) { return !(v.inv > 0 || v.jinv || v.st === 'down' || v.st === 'wake' || v.st === 'thrown' || v.st === 'throwing' || v.st === 'cine' || (v.sup && (v.sup.t < v.c.sup.at + 4 || v.sup.hit === 'hit')) || (v.st === 'launch' && v.jug >= JUGGLE_MAX) || this.phase === 'done'); }
  blocking(v, h, fromX) {
    if (v.air || !['idle', 'walkF', 'walkB', 'crouch', 'block'].includes(v.st)) return false;
    if (v.autoBlock) return true;
    const away = fromX > v.x ? L : R; if (!(v.inp & away)) return false; const dn = !!(v.inp & D);
    if (h.lv === 'low' && !dn) return false; if (h.lv === 'high' && dn) return false; return true;
  }
  hurt(f, v, dmg, abs) {
    const n = v.combo, sc = SCALE[Math.min(n, SCALE.length - 1)]; let d = dmg * (abs ? Math.max(sc, 0.5) : sc) * v.c.wt; d = Math.max(1, d);
    v.hp = Math.max(this.o.training ? 1 : 0, v.hp - d); v.comboDmg += d; f.meter = Math.min(METER, f.meter + d * 0.085); v.meter = Math.min(METER, v.meter + d * 0.075); return d;
  }
  apply(f, v, h, x, y, ent) {
    const src = ent ? ent.x : f.x; const kb = (ent && ent.vx ? Math.sign(ent.vx) : ent && ent.still && !ent.face ? (v.x >= f.x ? 1 : -1) : h.cut && f.st === 'atk' && f.ghost ? f.face : (v.x === f.x ? f.face : Math.sign(v.x - f.x)));
    const el = f.c.el;
    if (this.blocking(v, h, h.cut && f.ghost ? (f.dx0 != null ? f.dx0 : f.x) : src === v.x ? f.x : ent && ent.still ? f.x : src)) {
      this.set(v, 'block'); v.stun = h.bs; v.move = null; v.crouch = v.autoBlock ? h.lv === 'low' : !!(v.inp & D); v.vx = kb * Math.min(h.kx, 9) * 0.95; const chip = h.chip ? h.dmg * 0.1 : 0; v.hp = Math.max(Math.min(v.hp, 1), v.hp - chip); v.meter = Math.min(METER, v.meter + 1.6); f.meter = Math.min(METER, f.meter + 1.2);
      this.wallPush(f, v, kb, ent, h); this.stop = Math.max(this.stop, Math.round(h.stop * 0.7)); this.ev('block', { x, y, el, pow: h.pow, i: v.i, face: -kb }); if (v.guardHit) v.guardHit(); return 'block';
    }
    // 霸體
    const m = v.st === 'atk' && v.move && v.move.d;
    if (m && m.armor && v.t >= m.armor[0] && v.t <= m.armor[1] && v.armorAt !== v.move) { v.armorAt = v.move; this.hurt(f, v, h.dmg * 0.6); this.stop = Math.max(this.stop, h.stop); this.ev('armor', { x, y, el, i: v.i }); return 'armor'; }
    const counter = v.st === 'atk' && m && !v.contact && v.t <= m.su + m.ac && m.kind !== undefined || v.st === 'jsq' && false;
    const juggled = v.st === 'launch';
    const fresh = !['hit', 'launch'].includes(v.st); if (fresh) { v.combo = 0; v.comboDmg = 0; v.jug = 0; }
    const d = this.hurt(f, v, h.dmg * (counter ? 1.2 : 1)); v.combo++; if (v.combo > this.stats.maxCombo) this.stats.maxCombo = v.combo; if (v.comboDmg > this.stats.maxComboDmg) this.stats.maxComboDmg = v.comboDmg;
    if (this.stopLog) this.stopLog(f, v, h);
    v.sup = null; if (this.superOn === v) this.superOn = null;
    v.move = null; v.ghost = false; v.crouch = false; v.face = -kb; const nn = v.combo;
    let ky = h.ky; const wasAir = v.air; if (h.airOnly && !wasAir && !h.forceLaunch) ky = 0; if (wasAir && ky < 7) ky = h.gb ? -16 : 8.5; if (h.gb && wasAir) { ky = -18; v.bounce = true; } if (v.hp <= 0 && ky < 9) ky = 10;
    if (ky || wasAir) { this.set(v, 'launch'); v.air = true; v.vy = ky; v.vx = kb * h.kx * (h.ky ? 1 : 0.6); v.jug++; v.wall = !!h.wb; v.spin = 0; if (v.y < 1) v.y = 1; }
    else { this.set(v, 'hit'); v.stun = Math.max(8, h.hs + (counter ? 7 : 0) - Math.max(0, nn - 4) * 2); v.vx = kb * h.kx * (1 + Math.min(nn, 8) * 0.05); v.hitHi = y > 105; this.wallPush(f, v, kb, ent, h); }
    this.stop = Math.max(this.stop, h.stop + (counter ? 5 : 0));
    this.ev('hit', { x, y, el, pow: h.pow, i: v.i, dmg: d, n: nn, counter, face: kb, cut: h.cut, launch: ky > 10, special: !!h.chip, ent: ent && ent.k, ko: v.hp <= 0, lv: h.lv });
    if (h.stat && !v.statUsed) { v.stat++; if (v.stat >= 3) { v.stat = 0; v.statUsed = true; this.discharge = { v, f, t: 14 }; } }
    return 'hit';
  }
  wallPush(f, v, kb, ent, h) { if (ent || f.air) return; if (Math.abs(v.x + kb * 30) >= WALL) f.vx = -kb * h.kx * 1.15; else if (f.move && f.move.d.kind !== 'S') f.vx = -kb * h.kx * 0.12; }
  // ---------- 場上物件 ----------
  entStep() {
    if (this.discharge) { const q = this.discharge; if (--q.t <= 0) { this.discharge = null; if (!['down', 'wake', 'cine', 'thrown'].includes(q.v.st)) { const was = q.v.combo; this.apply(q.f, q.v, { dmg: 70, hs: 34, bs: 16, kx: 2, ky: q.v.air ? 13 : 0, stop: 14, pow: 3, chip: 1 }, q.v.x, q.v.y + 100, { k: 'discharge', x: q.f.x, still: 1 }); this.ev('discharge', { x: q.v.x, y: q.v.y, i: q.v.i }); } } }
    for (const e of this.ents) {
      if (e.dead) continue; e.t++; e.x += e.vx; e.y += e.vy; const f = this.f[e.o], v = this.f[1 - e.o];
      if (e.t > e.life) { e.dead = true; this.ev('fade', { k: e.k, x: e.x, y: e.y, el: e.el }); continue; }
      if (Math.abs(e.x) > WALL + 160 && e.vx) { e.dead = true; continue; }
      if (e.k === 'mirror') { for (const q of this.ents) if (!q.dead && q.o !== e.o && q.vx && Math.abs(q.x - e.x) < q.w + 22 && Math.abs(q.y - e.y) < q.h + 70) { q.o = e.o; q.vx *= -1.1; q.t = 0; q.hitT = -1e9; e.life = Math.min(e.life, e.t + 30); this.ev('reflect', { x: e.x, y: q.y, el: 'light' }); } continue; }
      if (e.vx) for (const q of this.ents) if (q !== e && !q.dead && q.o !== e.o && q.vx && Math.abs(q.x - e.x) < (q.w + e.w) * 0.8 && Math.abs(q.y - e.y) < q.h + e.h) { const k = Math.min(q.hp, e.hp); q.hp -= k; e.hp -= k; this.ev('clash', { x: (q.x + e.x) / 2, y: (q.y + e.y) / 2, a: q.el, b: e.el }); if (q.hp <= 0) q.dead = true; if (e.hp <= 0) e.dead = true; this.stop = Math.max(this.stop, 6); }
      if (e.dead || !e.hit) continue;
      if (e.k === 'beam') { // 遇到自己的月鏡就分成三道
        if (e.t === 1) { const mi = this.ents.find(q => q.k === 'mirror' && !q.dead && q.o === e.o && (q.x - e.x0) * e.face > 0 && Math.abs(e.y0 + dtan(e.ang) * Math.abs(q.x - e.x0) - q.y) < 85); if (mi) { e.split = { x: mi.x, y: mi.y, a: [0.42, 0, -0.42] }; e.hit = Object.assign({}, e.hit, { dmg: e.hit.dmg * 1.3 }); mi.hitT = mi.t; this.ev('split', { x: mi.x, y: mi.y }); } }
      }
      const st = e.delay || 0; if (e.act && (e.t <= st || e.t > st + e.act)) { if (e.t === st + 1) this.ev('strike', { k: e.k, x: e.x, y: e.y }); continue; }
      if (e.t === st + 1 && st) this.ev('strike', { k: e.k, x: e.x, y: e.y });
      if (e.t - e.hitT < (e.every || 9999)) continue;
      const hb = this.hurtBox(v); if (!hb || !this.hittable(v)) continue; let ok = false;
      if (e.k === 'beam') ok = this.beamHit(e, hb); else ok = this.over({ x0: e.x - e.w, x1: e.x + e.w, y0: e.y - e.h, y1: e.y + e.h }, hb);
      if (!ok) continue; if (e.maxHits && (e.nh || 0) >= e.maxHits) continue; e.nh = (e.nh || 0) + 1;
      const hx = e.still ? v.x - e2(f, v) * v.c.w * 0.5 : (e.x + v.x) / 2, hy = clamp(e.k === 'sky' ? v.y + 120 : e.k === 'starburst' ? v.y + 105 : e.k === 'beam' ? Math.min(hb.y1 - 20, Math.max(hb.y0 + 20, e.y0)) : e.y, v.y + 15, v.y + 190);
      const r = this.apply(f, v, e.hit, hx, hy, e); e.hitT = e.t; if (r) { if (f.st === 'atk' && f.move && f.move.d.kind === 'S') { f.contact = true; if (r === 'hit') f.hitConf = true; } if (!e.stay && !e.still) { if (--e.hp <= 0) { e.dead = true; this.ev('pop', { k: e.k, x: e.x, y: e.y, el: e.el }); } } }
    }
    this.ents = this.ents.filter(e => !e.dead);
  }
  beamHit(e, hb) {
    const seg = (x0, y0, ang, len) => { for (let q = 0; q < len; q += 14) { const x = x0 + e.face * dcos(ang) * q, y = y0 + dsin(ang) * q; if (y < -5) break; if (x > hb.x0 - e.r && x < hb.x1 + e.r && y > hb.y0 - e.r && y < hb.y1 + e.r) return true; } return false; };
    if (!e.split) return seg(e.x0, e.y0, e.ang, 1700); if (seg(e.x0, e.y0, e.ang, Math.abs(e.split.x - e.x0))) return true; return e.split.a.some(a => seg(e.split.x, e.split.y, a, 1500));
  }
  // ---------- 爆燈（超必殺） ----------
  startSuper(f) {
    this.faceUp(f); this.payX(f); const v = this.f[1 - f.i]; f.sup = { t: 0, x: clamp(f.x + f.face * clamp(Math.abs(v.x - f.x), 90, 380), -WALL, WALL), hit: null, x0: f.x, vx0: v.x, n: 0 }; f.st = 'super'; f.t = 0; f.move = null; f.vx = 0; f.y = 0; f.air = false; f.crouch = false; f.ghost = true; this.superOn = f;
    this.flash = { t: 54, len: 54, i: f.i }; this.stop = 0; this.ev('super', { i: f.i, el: f.c.el, name: f.c.sup.name });
  }
  superStep(f) {
    const p = f.sup, d = f.c.sup, v = this.f[1 - f.i], t = ++p.t; f.t = t;
    if (t === 1) this.ev('supergo', { i: f.i, el: f.c.el });
    if (d.pull && t > d.pull[0] && t < d.pull[1] && !v.inv && !['down', 'cine'].includes(v.st)) { const q = (f.x + f.face * 150 - v.x) * f.face; if (q < 0 && q > -640) v.x -= f.face * Math.min(6.5, -q); if (v.st === 'hit') v.stun = Math.max(v.stun, v.t + 4); if (v.st === 'launch') { v.vy = Math.max(v.vy, 0.8); v.vx *= 0.8; } }
    if (f.key === 'flash') { if (t >= 10 && t < 16) { const tx = clamp(p.vx0 + f.face * 190, -WALL + 40, WALL - 40); f.x += (tx - f.x) * 0.45; if (t === 10) this.ev('blink', { i: f.i, x: f.x, y: 90 }); } }
    if (f.key === 'volt') f.y = t < 20 ? 190 * dsin(t / 20 * Math.PI / 2) : t > 104 ? Math.max(0, 190 - (t - 104) * 14) : 190 + 6 * dsin(t * 0.2);
    if (t >= d.at && t < d.at + 3 && !p.hit) {
      const box = f.key === 'flash' ? { x0: Math.min(p.x0, p.x0 + f.face * 720), x1: Math.max(p.x0, p.x0 + f.face * 720), y0: 0, y1: 260 } : this.world({ x: p.x0, y: 0, face: f.face }, d.box); const hb = this.hurtBox(v);
      if (hb && this.over(box, hb) && this.hittable(v)) {
        if (this.blocking(v, { lv: 'mid' }, p.x0)) { p.hit = 'block'; this.set(v, 'block'); v.stun = d.end - d.at + 14; v.vx = f.face * 4; v.crouch = !!(v.inp & D); this.ev('block', { x: v.x - f.face * 30, y: 110, el: f.c.el, pow: 3, i: v.i, face: -f.face }); }
        else { p.hit = 'hit'; if (!['hit', 'launch'].includes(v.st)) { v.combo = 0; v.comboDmg = 0; } v.sup = null; v.move = null; v.ghost = false; v.crouch = false; this.set(v, 'cine'); v.air = true; v.vx = v.vy = 0; v.face = f.key === 'flash' ? v.face : -f.face; p.vx0 = v.x; p.sc = SCALE[Math.min(v.combo, 10)]; this.ev('superhit', { i: v.i, el: f.c.el, x: v.x, y: v.y }); }
      }
    }
    if (p.hit) { const k = d.ticks.indexOf(t); if (k >= 0) {
      const sum = d.tw.reduce((a, b) => a + b, 0), dm = d.dmg * d.tw[k] / sum, big = d.tw[k] > 2;
      if (p.hit === 'hit' && v.st === 'cine') { const q = dm * Math.max(p.sc, 0.5) * v.c.wt; v.hp = Math.max(this.o.training ? 1 : 0, v.hp - q); v.comboDmg += q; v.combo++; v.meter = Math.min(METER, v.meter + q * 0.05); if (v.combo > this.stats.maxCombo) this.stats.maxCombo = v.combo; if (v.comboDmg > this.stats.maxComboDmg) this.stats.maxComboDmg = v.comboDmg; this.ev('stick', { i: v.i, x: v.x, y: v.y + 95, el: f.c.el, big, n: v.combo, t }); this.stop = big ? 10 : 2; }
      else if (p.hit === 'block' && v.st === 'block') { v.hp = Math.max(Math.min(v.hp, 1), v.hp - dm * 0.12); v.vx = f.face * 2.5; this.ev('block', { x: v.x - f.face * 30, y: 110, el: f.c.el, pow: 1, i: v.i, face: -f.face }); this.stop = 1; }
    } }
    if (p.hit === 'hit' && v.st === 'cine') { d.cine(this, f, v, t); v.x = clamp(v.x, -WALL, WALL); if (t === d.end) { this.set(v, 'launch'); v.jug = JUGGLE_MAX - 1; v.air = true; if (v.y < 2) v.y = 2; v.vy = d.endHit.ky; v.vx = f.face * d.endHit.kx; v.gbUsed = true; v.spin = 0; this.ev('superend', { el: f.c.el, x: v.x, y: v.y, i: v.i }); } }
    if (p.hit !== 'hit' && t === d.end) this.ev('superend', { el: f.c.el, x: p.x, y: 40, i: v.i, miss: 1 });
    if (t >= d.lock) { f.sup = null; f.y = 0; f.air = false; f.ghost = false; this.superOn = null; this.neutral(f); this.set(f, 'land'); f.landT = 14; }
  }
}
function e2(f, v) { return Math.sign(v.x - f.x) || 1; }
G.Sim = Sim;
// 規則指紋：照固定的按鍵打一小段，算出核對碼。版本不同，或這台的算法和別人不一樣，數字就會不同。
G.simSig = function () {
  let h = G.NETV; const keys = [0, R, L, D, U, A, B, S, T, X, D | R, D | L, U | R, A | B, R | S, D | S];
  G.ORDER.forEach((k, i) => { const s = new Sim(k, G.ORDER[(i + 2) % 5], { seed: 77 + i, meter: 100 }); let z = 9 + i; for (let t = 0; t < 900; t++) { if (t % 5 === 0) z = Math.imul(z ^ z >>> 13, 1540483477) + t >>> 0; s.step(keys[z >>> 3 & 15], keys[z >>> 11 & 15]); s.events.length = 0; } h = Math.imul(h ^ s.hash(), 16777619) >>> 0; });
  return h.toString(36);
};
G.NETV = 1;
if (typeof module !== 'undefined') module.exports = G;
})(typeof globalThis !== 'undefined' ? globalThis : this);

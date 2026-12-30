// 十位角色：數值、普通拳腳、特殊技、大招。規則本身在 sim.js，畫面在 rig*.js、fx*.js、show.js。
// 時間都用格（每秒 60 格）。box: [前緣起, 前緣迄, 下, 上]，相對腳底、面向為正。
(function (root) {
const G = root.G, { spawn, clamp, dsin, dcos, WALL } = G.KIT, CH = G.CH;
const fx = (f, x) => f.x + f.face * x;
const HB = (o) => Object.assign({ hs: 24, bs: 14, kx: 5, ky: 0, stop: 8, pow: 2, chip: 1 }, o);
function beam(s, f, ox, y, ang, hv) {
  const x0 = fx(f, ox);
  spawn(s, { k: 'beam', o: f.i, el: 'light', x: x0, y, x0, y0: y, face: f.face, ang, still: 1, hp: 1, stay: 1, act: 8, life: 18, r: hv ? 26 : 18, hv, split: null, every: hv ? 4 : 99, maxHits: hv ? 2 : 1,
    hit: { dmg: hv ? 42 : 60, hs: 24, bs: 15, kx: 8, ky: 0, stop: hv ? 6 : 9, pow: 2, chip: 1 } });
}

CH.fire = {
  key: 'fire', name: '燼牙', say: '灰燼裡，只需要一個王。', title: '焚夜獨焰', lore: '燒掉整座城那夜，只有牠從灰裡走出來。', home: '焚夜熔爐', animal: '橘貓', el: 'fire', elName: '火', hp: 1030, walkF: 5.3, walkB: 4.1, dash: 13.5, jump: 18.5, jx: 6.2, w: 34, wt: 0.98, reach: 1.03, power: 1.02,
  style: '全能進攻', tip: '貼身連打，再用業火收尾。',
  sp: {
    s1: { name: '焚牙彈', su: 12, ac: 1, re: 22, on(s, f, t, m) { if (t === 13) spawn(s, { k: 'fireball', o: f.i, el: 'fire', x: fx(f, 78), y: 98, vx: f.face * (m.hv ? 12.5 : 9.5), w: m.hv ? 34 : 28, h: m.hv ? 32 : 26, hp: m.hv ? 2 : 1,
      hit: { dmg: m.hv ? 48 : 70, hs: 22, bs: 15, kx: 8, ky: 0, stop: 9, pow: 2, chip: 1 }, life: 110 }); } },
    s2: { name: '昇炎裂天', su: 4, ac: 16, re: 24, inv: [1, 9], rise: 1, hits: [
      { f: [5, 7], box: [0, 105, 40, 210], dmg: 42, hs: 24, bs: 14, kx: 2, ky: 15, stop: 9, pow: 2, chip: 1 },
      { f: [9, 12], box: [-20, 95, 40, 235], dmg: 28, hs: 24, bs: 10, kx: 2, ky: 14, stop: 5, pow: 1, chip: 1 },
      { f: [14, 20], box: [-20, 95, 40, 235], dmg: 46, hs: 30, bs: 10, kx: 5, ky: 15, stop: 9, pow: 2, chip: 1 }],
      on(s, f, t, m) { if (t === 5) { f.vy = m.hv ? 18.5 : 16; f.vx = f.face * 3.4; f.air = true; } } , land: 15 },
    s3: { name: '業火輪迴', su: 8, ac: 26, re: 16, hits: [0, 1, 2].map(i => ({ f: [9 + i * 8, 14 + i * 8], box: [-10, 88, 5, 130], dmg: i < 2 ? 32 : 48, hs: i < 2 ? 22 : 26, bs: 14, kx: i < 2 ? 9 : 11, ky: i < 2 ? 0 : 12, stop: 6, pow: i < 2 ? 1 : 2, chip: 1, wb: i === 2 })),
      on(s, f, t, m) { f.vx = t > 7 && t < 35 ? f.face * (m.hv ? 11 : 9) : f.vx * 0.7; } },
    s4: { name: '鳳翼連裂', su: 7, ac: 22, re: 17, hits: [
      { f: [8, 10], box: [0, 122, 40, 150], dmg: 28, hs: 24, bs: 13, kx: 6, ky: 0, stop: 6, pow: 1, chip: 1 },
      { f: [16, 18], box: [0, 128, 50, 170], dmg: 28, hs: 24, bs: 13, kx: 6, ky: 0, stop: 6, pow: 1, chip: 1 },
      { f: [25, 29], box: [0, 142, 50, 200], dmg: 46, hs: 28, bs: 15, kx: 11, ky: 12, stop: 11, pow: 2, chip: 1, wb: true }],
      on(s, f, t, m) { f.vx = (t > 5 && t < 11) || (t > 13 && t < 19) || (t > 21 && t < 30) ? f.face * (m.hv ? 10 : 7) : f.vx * 0.5; } },
    as: { name: '流星燼', su: 6, ac: 60, re: 6, air: true, dive: 1, hits: [{ f: [7, 66], box: [0, 82, -10, 80], dmg: 78, hs: 22, bs: 15, kx: 8, ky: 9, lv: 'high', stop: 11, pow: 2, chip: 1, airOnly: 1, gb: true }],
      on(s, f, t, m) { if (t < 7) { f.vx *= 0.8; f.vy = 1.2; } else if (!f.contact) { f.vx = f.face * 11; f.vy = -14; } else if (f.contactT === 1) { f.vx = -f.face * 4; f.vy = 9; } }, land: 9 }
  },
  sup: { name: '獄炎焚天', at: 12, box: [0, 430, 0, 300], len: 128, lock: 122, dmg: 330, ticks: [14, 20, 26, 32, 40, 48, 56, 64, 102], tw: [1, 1, 1, 1, 1, 1, 1, 1, 6],
    cine(s, a, v, t) { const gx = a.sup.x + a.face * (t < 36 ? 0 : -80 + 160 * (t - 36) / 66); v.x += (gx - v.x) * 0.2; v.y = t < 36 ? 40 + 14 * dsin(t * 0.5) : t < 74 ? 40 + 400 * dsin((t - 36) / 38 * Math.PI / 2) : t < 102 ? 440 * dcos((t - 74) / 28 * Math.PI / 2) : v.y; }, end: 102, endHit: { kx: 7, ky: 13 } }
};
CH.light = {
  key: 'light', name: '望舒', say: '月光照過了。你有罪。', title: '月下審判者', lore: '月亮看見一切罪，牠替月亮開口。', home: '望舒月宮', animal: '月兔', el: 'light', elName: '光', hp: 960, walkF: 4.6, walkB: 4.1, dash: 13, jump: 19.5, jx: 5.6, w: 32, wt: 1.04, reach: 1.04, power: 0.94,
  style: '遠距壓制', tip: '拉開距離放斷罪光，月鏡會把光分成三道。',
  sp: {
    s1: { name: '斷罪光', su: 15, ac: 10, re: 27, on(s, f, t, m) { if (t === 16) beam(s, f, 60, 116, 0, m.hv); } },
    s2: { name: '月華展', su: 5, ac: 9, re: 25, inv: [1, 11], hits: [
      { f: [6, 9], box: [-30, 120, 60, 270], dmg: 48, hs: 26, bs: 14, kx: 2.5, ky: 13, stop: 8, pow: 2, chip: 1 },
      { f: [10, 14], box: [-30, 135, 60, 300], dmg: 52, hs: 30, bs: 14, kx: 5, ky: 15, stop: 10, pow: 2, chip: 1 }] },
    s3: { name: '照骨月鏡', su: 11, ac: 1, re: 15, on(s, f, t, m) { if (t !== 12) return; const old = s.ents.find(e => e.k === 'mirror' && e.o === f.i && !e.dead);
      if (old) { old.dead = true; spawn(s, { k: 'starburst', o: f.i, el: 'light', x: old.x, y: old.y, w: 105, h: 105, hp: 9, life: 16, still: 1, hit: { dmg: 62, hs: 26, bs: 15, kx: 5, ky: 12, stop: 10, pow: 2, chip: 1 } }); }
      else spawn(s, { k: 'mirror', o: f.i, el: 'light', x: clamp(fx(f, m.hv ? 300 : 165), -WALL, WALL), y: 116, w: 26, h: 60, hp: 99, life: 300, still: 1 }); } },
    s4: { name: '朔月輪', su: 13, ac: 1, re: 24, on(s, f, t, m) { if (t === 14) spawn(s, { k: 'disc', o: f.i, el: 'light', x: fx(f, 70), y: 66, vx: f.face * (m.hv ? 16 : 12.5), d: f.face, w: 34, h: 34, hp: 9, every: 13, maxHits: 3, life: 74, stay: 1,
      hit: { dmg: 30, hs: 24, bs: 14, kx: 4, ky: 0, stop: 6, pow: 1, chip: 1 }, step(s, e) { e.vx -= e.d * 0.4; } }); } },
    as: { name: '墜月光', su: 10, ac: 8, re: 14, air: true, on(s, f, t, m) { f.vx *= 0.85; f.vy = t < 24 ? Math.max(f.vy * 0.5, -0.4) : f.vy; if (t === 11) beam(s, f, 50, f.y + 95, -0.72, m.hv); }, land: 8 }
  },
  sup: { name: '滿月裁決', at: 15, box: [30, 1700, 10, 250], len: 122, lock: 118, dmg: 320, ticks: [16, 22, 28, 35, 42, 49, 56, 63, 70, 77, 84, 96], tw: [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 3],
    cine(s, a, v, t) { v.x = clamp(v.x + a.face * 1.6, -WALL, WALL); v.y += (46 + 8 * dsin(t * 0.7) - v.y) * 0.15; }, end: 96, endHit: { kx: 12, ky: 12 } }
};
CH.qi = {
  key: 'qi', h: 205, name: '玄穹', say: '山，不必追人。', title: '不動山河', lore: '守山三百年，沒退過一步，也沒贏過寂寞。', home: '懸空古寺', animal: '黑熊', el: 'qi', elName: '氣', hp: 1060, walkF: 3.6, walkB: 2.8, dash: 11.5, jump: 17.5, jx: 5, w: 44, wt: 1, reach: 1.07, power: 1.04, slow: 1,
  style: '近身重擊', tip: '重擊能硬扛一下，貼近就用吞天摔。',
  sp: {
    s1: { name: '崩雲砲', su: 17, ac: 1, re: 29, on(s, f, t, m) { if (t === 18) spawn(s, { k: 'qiball', o: f.i, el: 'qi', x: fx(f, 92), y: 104, vx: f.face * (m.hv ? 7.5 : 4.8), w: 44, h: 44, hp: 3, every: 9,
      hit: { dmg: 30, hs: 24, bs: 16, kx: 7, ky: 0, stop: 6, pow: 2, chip: 1 }, life: m.hv ? 62 : 85 }); } },
    s2: { name: '吞天摔', su: 9, ac: 6, re: 30, grab: { range: 155, dmg: 145 }, on(s, f, t, m) { const v = s.f[1 - f.i], d = (v.x - f.x) * f.face; if (t > 2 && t < 15 && d > 0 && d < 330 && !v.air && v.st !== 'thrown' && !v.inv) v.x -= f.face * 3.2; } },
    s3: { name: '裂山震', su: 18, ac: 2, re: 28, armor: [6, 14], hits: [{ f: [19, 20], box: [-60, 110, 0, 70], dmg: 56, hs: 26, bs: 16, kx: 5, ky: 12, lv: 'low', stop: 11, pow: 2, chip: 1 }],
      on(s, f, t, m) { if (t === 19) { spawn(s, { k: 'wave', o: f.i, el: 'qi', x: fx(f, 110), y: 30, vx: f.face * 11, w: 30, h: 34, hp: 1, hit: { dmg: 56, hs: 24, bs: 15, kx: 5, ky: 12, lv: 'low', stop: 9, pow: 2, chip: 1 }, life: m.hv ? 70 : 38 }); s.ev('quake', { x: fx(f, 50), pow: 2 }); } } },
    s4: { name: '鐵山靠', su: 13, ac: 8, re: 27, armor: [4, 14], hits: [{ f: [14, 21], box: [-10, 118, 10, 190], dmg: 96, hs: 30, bs: 18, kx: 14, ky: 9, stop: 15, pow: 3, chip: 1, wb: true }],
      on(s, f, t, m) { f.vx = t > 9 && t < 21 && !f.contact ? f.face * (m.hv ? 19 : 14) : f.vx * 0.5; if (t === 14) s.ev('quake', { x: fx(f, 20), pow: 1 }); } },
    as: { name: '鎮嶽', su: 9, ac: 60, re: 6, air: true, dive: 1, hits: [{ f: [10, 70], box: [-52, 52, -30, 70], dmg: 88, hs: 26, bs: 17, kx: 6, ky: 8, lv: 'high', stop: 13, pow: 3, chip: 1, airOnly: 1, gb: true }],
      on(s, f, t, m) { if (t < 10) { f.vx *= 0.8; f.vy = 2.2; } else if (!f.contact || f.contactT > 1) { f.vy = -21; f.vx *= 0.9; } }, land: 17, onLand(s, f) { s.ev('quake', { x: f.x, pow: 2 }); } }
  },
  sup: { name: '山河俱滅', at: 46, box: [-20, 520, 0, 460], len: 122, lock: 116, dmg: 345, ticks: [46, 54, 62, 84], tw: [6, 1, 1, 3], pull: [4, 44],
    cine(s, a, v, t) { const wx = a.face * WALL; if (t < 84) { v.x = clamp(v.x + a.face * 26, -WALL + 6, WALL - 6); v.y += (70 - v.y) * 0.2; } }, end: 84, endHit: { kx: -4, ky: 12 } }
};
CH.flash = {
  key: 'flash', name: '無明', say: '你看見刀的時候，已經結束了。', title: '無光之刃', lore: '閉上眼才看得見的那一刀，就是牠。', home: '千鳥居竹林', animal: '黑狐', el: 'flash', elName: '閃', hp: 910, walkF: 6.3, walkB: 5, dash: 16, jump: 19, jx: 7.4, w: 30, wt: 1, reach: 1.12, power: 0.97,
  style: '瞬移突襲', tip: '無光一閃會穿過對手，影葬直接出現在背後。',
  sp: {
    s1: { name: '無光一閃', su: 11, ac: 5, re: 19, ghost: [10, 17], inv: [11, 15], hits: [{ f: [12, 16], box: [-120, 60, 20, 170], dmg: 88, hs: 27, bs: 17, kx: 4, ky: 0, stop: 15, pow: 3, chip: 1, cut: 1 }],
      on(s, f, t, m) { if (t === 12) f.dx0 = f.x; f.vx = t >= 12 && t <= 16 ? f.face * (m.hv ? 88 : 68) : f.vx * 0.3; if (t === 12) s.ev('blink', { i: f.i, x: f.x, y: 90 }); } },
    s2: { name: '逆月三斬', su: 4, ac: 17, re: 23, inv: [1, 8], rise: 1, hits: [0, 1, 2].map(i => ({ f: [5 + i * 5, 8 + i * 5], box: [-40, 118, 20, 235], dmg: [36, 30, 44][i], hs: 26, bs: 12, kx: i < 2 ? 1.5 : 5, ky: 14, stop: i < 2 ? 5 : 11, pow: 2, chip: 1, cut: 1 })),
      on(s, f, t, m) { if (t === 5) { f.vy = m.hv ? 18 : 15.5; f.vx = f.face * 3; f.air = true; } }, land: 14 },
    s3: { name: '影葬', su: 14, ac: 1, re: 9, inv: [4, 15], ghost: [4, 16], on(s, f, t, m) { const v = s.f[1 - f.i]; f.vx = 0; if (t === 5) s.ev('blink', { i: f.i, x: f.x, y: 90, decoy: 1 });
      if (t === 14) { f.x = clamp(v.x + v.face * (m.hv ? 40 : -98) * (v.air ? -1 : 1), -WALL, WALL); if (Math.abs(f.x - v.x) < 60 && !m.hv) f.x = v.x + v.face * 98; if (m.hv) { f.y = 190; f.air = true; f.vy = 2; f.used = {}; } f.face = v.x >= f.x ? 1 : -1; s.ev('blink', { i: f.i, x: f.x, y: f.y + 90, arrive: 1 }); } } },
    s4: { name: '雙生影', su: 12, ac: 1, re: 24, on(s, f, t, m) { if (t === 13 || t === 20 || (m.hv && t === 27)) spawn(s, { k: 'clone', o: f.i, el: 'flash', x: fx(f, 34), y: 84, vx: f.face * 17, d: f.face, n: t === 20 ? 1 : 0, w: 44, h: 64, hp: 1, life: m.hv ? 26 : 32,
      hit: { dmg: m.hv ? 30 : 42, hs: 25, bs: 14, kx: 5, ky: 0, stop: 8, pow: 2, chip: 1, cut: 1 } }); } },
    as: { name: '斷月落', su: 7, ac: 14, re: 10, air: true, ghost: [7, 22], hits: [{ f: [8, 21], box: [-60, 70, -10, 130], dmg: 76, hs: 24, bs: 15, kx: 5, ky: 8, lv: 'high', stop: 12, pow: 2, chip: 1, cut: 1, airOnly: 1, gb: true }],
      on(s, f, t, m) { if (t < 8) { f.vx = 0; f.vy = 0.5; if (t === 7) s.ev('blink', { i: f.i, x: f.x, y: f.y + 90 }); } else { f.vx = f.face * 26; f.vy = -26; } }, land: 12 }
  },
  sup: { name: '剎那千閃', wide: 720, pre(s, f, v, p, t) { if (t >= 10 && t < 16) { const tx = clamp(p.vx0 + f.face * 190, -WALL + 40, WALL - 40); f.x += (tx - f.x) * 0.45; if (t === 10) s.ev('blink', { i: f.i, x: f.x, y: 90 }); } },
    at: 10, box: [-40, 720, 0, 260], len: 124, lock: 120, dmg: 325, ticks: [28, 34, 40, 46, 51, 56, 61, 66, 70, 74, 98], tw: [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 6],
    cine(s, a, v, t) { v.y *= 0.8; if (t < 24) { v.x += (a.sup.vx0 - v.x) * 0.3; } }, end: 98, endHit: { kx: 6, ky: 12 } }
};
CH.volt = {
  key: 'volt', name: '霆曉', say: '天亮了。跪下。', title: '破曉雷帝', lore: '牠一啼，天就得亮。天不亮，就劈到亮。', home: '雷帝天守', animal: '公雞', el: 'volt', elName: '電', hp: 960, walkF: 5.5, walkB: 4.3, dash: 14.5, jump: 19, jx: 6.6, w: 33, wt: 1, reach: 1, power: 0.97, airDash: true,
  style: '麻痺壓制', tip: '電招打中三次會引爆放電，空中可以再衝一次。',
  sp: {
    s1: { name: '縛雷鎖', su: 12, ac: 5, re: 19, on(s, f, t, m) { if (t === 13) spawn(s, { k: 'arc', o: f.i, el: 'volt', x: fx(f, m.hv ? 330 : 255), y: 108, w: m.hv ? 270 : 195, h: 40, x0: fx(f, 62), y0: 112, face: f.face, len: m.hv ? 540 : 390, still: 1, hp: 1, stay: 1, life: 12, act: 5,
      hit: { dmg: 68, hs: 29, bs: 15, kx: 5, ky: 0, stop: 10, pow: 2, chip: 1, stat: 1 } }); } },
    s2: { name: '昇雷牙', su: 4, ac: 17, re: 22, inv: [1, 9], rise: 1, hits: [0, 1, 2].map(i => ({ f: [5 + i * 6, 9 + i * 6], box: [-30, 92, 20, 225], dmg: [34, 28, 44][i], hs: 27, bs: 12, kx: i < 2 ? 2 : 5, ky: 14.5, stop: i < 2 ? 6 : 10, pow: 2, chip: 1, stat: i === 2 })),
      on(s, f, t, m) { if (t === 5) { f.air = true; f.vy = m.hv ? 17 : 15; } if (t >= 5 && t < 22) { const k = Math.floor((t - 5) / 6); f.vx = f.face * (k === 1 ? -5 : 9); if ((t - 5) % 6 === 0) { f.vy = Math.max(f.vy, 11); s.ev('zig', { i: f.i, x: f.x, y: f.y + 90 }); } } }, land: 14 },
    s3: { name: '天罰', su: 17, ac: 2, re: 19, on(s, f, t, m) { const v = s.f[1 - f.i]; if (t === 12) f.mark = clamp(m.hv ? v.x + v.vx * 14 : v.x, -WALL, WALL); if (t === 13) spawn(s, { k: 'sky', o: f.i, el: 'volt', x: f.mark, y: 200, w: 44, h: 420, still: 1, hp: 1, stay: 1, delay: 17, act: 6, life: 40, hit: { dmg: 82, hs: 29, bs: 16, kx: 3, ky: 11, stop: 11, pow: 3, chip: 1, stat: 1 } }); } },
    s4: { name: '轟雷輪', su: 9, ac: 24, re: 17, hits: [0, 1, 2, 3].map(i => ({ f: [10 + i * 6, 13 + i * 6], box: [-30, 118, 30, 160], dmg: i < 3 ? 20 : 40, hs: 25, bs: 13, kx: i < 3 ? 6.5 : 9, ky: i < 3 ? 0 : 12, stop: i < 3 ? 4 : 10, pow: i < 3 ? 1 : 2, chip: 1, stat: i === 3 })),
      on(s, f, t, m) { f.vx = t > 8 && t < 34 ? f.face * (m.hv ? 9.5 : 7) : f.vx * 0.6; } },
    as: { name: '墜雷', su: 7, ac: 40, re: 6, air: true, dive: 1, hits: [{ f: [8, 47], box: [-46, 66, -20, 130], dmg: 78, hs: 26, bs: 16, kx: 5, ky: 9, lv: 'high', stop: 11, pow: 2, chip: 1, airOnly: 1, stat: 1, gb: true }],
      on(s, f, t, m) { if (t < 8) { f.vx *= 0.7; f.vy = 1; } else if (!f.contact) { f.vy = -30; f.vx = f.face * 7; } else if (f.contactT === 1) { f.vy = 8; f.vx = -f.face * 4; } }, land: 11, onLand(s, f) { s.ev('groundzap', { x: f.x }); } }
  },
  sup: { name: '破曉萬雷', pre(s, f, v, p, t) { f.y = t < 20 ? 190 * dsin(t / 20 * Math.PI / 2) : t > 104 ? Math.max(0, 190 - (t - 104) * 14) : 190 + 6 * dsin(t * 0.2); },
    at: 15, box: [-1600, 1600, -10, 600], len: 126, lock: 120, dmg: 320, ticks: [16, 26, 34, 42, 50, 58, 66, 94], tw: [1, 1, 1, 1, 1, 1, 1, 5],
    cine(s, a, v, t) { v.y += (26 - v.y) * 0.2; }, end: 94, endHit: { kx: 5, ky: 15 } }
};
CH.ice = {
  key: 'ice', name: '霜寂', say: '別動。這樣比較不痛。', title: '冰封亡君', lore: '國民都凍在牠腳下，牠還是每天巡視。', home: '永凍王座', animal: '企鵝', el: 'ice', elName: '冰', hp: 1060, h: 176, walkF: 4.8, walkB: 3.7, dash: 14.5, jump: 18, jx: 5.8, w: 37, wt: 1, reach: 1.03, power: 1.06,
  style: '滑行控場', tip: '貼地滑行，能從飛行招底下鑽過去。',
  sp: {
    s1: { name: '寂霜晶', su: 12, ac: 1, re: 19, on(s, f, t, m) { if (t === 13) spawn(s, { k: 'flake', o: f.i, el: 'ice', x: fx(f, 76), y: 96, vx: f.face * (m.hv ? 3 : 6), d: f.face, a: m.hv ? 0.42 : 0.5, w: m.hv ? 36 : 28, h: m.hv ? 36 : 28, hp: m.hv ? 2 : 1, life: 95,
      hit: HB({ dmg: m.hv ? 46 : 64, frz: m.hv ? 1 : 0, bs: 15, kx: 7, stop: 9 }), step(s, e) { if (Math.abs(e.vx) < 16) e.vx += e.d * e.a; } }); } },
    s2: { name: '凍天柱', su: 5, ac: 16, re: 25, inv: [1, 9], rise: 1, land: 14, hits: [
      HB({ f: [6, 9], box: [-20, 104, 0, 220], dmg: 44, kx: 2, ky: 15, stop: 8 }), HB({ f: [13, 20], box: [-30, 98, 50, 275], dmg: 54, hs: 30, kx: 5, ky: 15, stop: 10 })],
      on(s, f, t, m) { if (t === 6) { f.air = true; f.vy = m.hv ? 18 : 15.5; f.vx = f.face * 2.6; } } },
    s3: { name: '冰川突進', su: 8, ac: 28, re: 11, prof: 84, hits: [HB({ f: [9, 36], box: [0, 96, 0, 72], dmg: 74, lv: 'low', kx: 6, ky: 12, stop: 10 })],
      on(s, f, t, m) { f.vx = t > 7 && t < 37 ? f.face * (f.contact ? 6 : m.hv ? 16.5 : 13) : f.vx * 0.72; } },
    s4: { name: '霜棘陣', su: 16, ac: 1, re: 29, on(s, f, t, m) { const i = [17, 23, 29].indexOf(t); if (i >= 0) spawn(s, { k: 'spike', o: f.i, el: 'ice', x: clamp(fx(f, (m.hv ? 190 : 105) + i * 96), -WALL - 40, WALL + 40), y: 92, w: 40, h: 92 + i * 14, n: i, still: 1, hp: 1, stay: 1, delay: 4, act: 6, life: 34,
      hit: HB({ dmg: 36, hs: 26, kx: 4, ky: i < 2 ? 11 : 14, stop: 6, pow: i < 2 ? 1 : 2 }) }); if (t === 16) s.ev('quake', { x: fx(f, 40), pow: 1, el: 'ice' }); } },
    as: { name: '永凍墜', su: 9, ac: 60, re: 6, air: true, dive: 1, land: 14, hits: [HB({ f: [10, 70], box: [-54, 60, -34, 80], dmg: 82, hs: 25, bs: 16, kx: 6, ky: 8, lv: 'high', stop: 12, airOnly: 1, gb: true })],
      on(s, f, t, m) { if (t < 10) { f.vx *= 0.8; f.vy = 2; } else if (!f.contact || f.contactT > 1) { f.vy = -19; f.vx = f.face * (m.hv ? 7 : 3); } }, onLand(s, f) { s.ev('quake', { x: f.x, pow: 1, el: 'ice' }); } }
  },
  sup: { name: '極夜永凍', at: 14, box: [0, 620, 0, 250], len: 126, lock: 124, dmg: 325, ticks: [18, 26, 34, 42, 50, 58, 66, 104], tw: [1, 1, 1, 1, 1, 1, 1, 7],
    cine(s, a, v, t) { v.y += ((t < 100 ? 62 : 80) - v.y) * 0.12; }, end: 104, endHit: { kx: 9, ky: 13 } }
};
CH.bloom = {
  key: 'bloom', name: '葬花', say: '這朵花，我替你種下了。', title: '萬花弔客', lore: '每打倒一個對手，牠就替對方種一朵花。', home: '萬華塚', animal: '花鹿', el: 'bloom', elName: '花', hp: 980, walkF: 5.7, walkB: 4.6, dash: 14.5, jump: 19.5, jx: 6.6, w: 31, wt: 1, reach: 1.06, power: 1.02, legs: 1.1,
  style: '長腿腳功', tip: '腿特別長。先用荊棘把人綁住，再踢一整串。',
  sp: {
    s1: { name: '葬花吹雪', su: 12, ac: 1, re: 23, on(s, f, t, m) { if (t === 13) spawn(s, { k: 'petals', o: f.i, el: 'bloom', x: fx(f, 74), y: 104, y0: 104, vx: f.face * (m.hv ? 10.5 : 7.5), w: 36, h: 36, hp: 3, every: 7, life: m.hv ? 52 : 66,
      hit: HB({ dmg: 26, hs: 22, bs: 14, kx: 5, stop: 4, pow: 1 }), step(s, e) { e.y = e.y0 + 20 * dsin(e.t * 0.22); } }); } },
    s2: { name: '穿雲角', su: 5, ac: 16, re: 24, inv: [1, 9], rise: 1, land: 14, hits: [
      HB({ f: [6, 9], box: [0, 108, 50, 220], dmg: 46, kx: 2.5, ky: 15.5, stop: 8 }), HB({ f: [13, 20], box: [-20, 108, 50, 245], dmg: 50, hs: 30, kx: 5, ky: 15, stop: 10 })],
      on(s, f, t, m) { if (t === 6) { f.air = true; f.vy = m.hv ? 18 : 15.5; f.vx = f.face * (m.hv ? 5 : 4); } } },
    s3: { name: '荊棘囚籠', su: 15, ac: 1, re: 25, on(s, f, t, m) { if (t === 16) spawn(s, { k: 'vine', o: f.i, el: 'bloom', x: clamp(fx(f, m.hv ? 340 : 190), -WALL, WALL), y: 40, w: 56, h: 62, still: 1, hp: 1, stay: 1, delay: 9, act: 6, life: 44,
      hit: HB({ dmg: 44, bind: 1, hs: 30, bs: 15, lv: 'low', kx: 1, stop: 8 }) }); } },
    s4: { name: '百花繚亂', su: 7, ac: 25, re: 17, hits: [0, 1, 2, 3, 4].map(i => HB({ f: i < 4 ? [8 + i * 5, 9 + i * 5] : [29, 32], box: [0, i < 4 ? 134 : 150, 40, 175], dmg: i < 4 ? 15 : 44, hs: i < 4 ? 21 : 28, bs: 12, kx: i < 4 ? 4.5 : 9, ky: i < 4 ? 0 : 12, stop: i < 4 ? 3 : 11, pow: i < 4 ? 1 : 2, wb: i === 4 })),
      on(s, f, t, m) { f.vx = t > 6 && t < 30 ? f.face * (m.hv ? 7.5 : 5.2) : f.vx * 0.6; } },
    as: { name: '落英', su: 7, ac: 60, re: 6, air: true, dive: 1, land: 9, hits: [HB({ f: [8, 67], box: [0, 88, -14, 80], dmg: 74, hs: 23, bs: 15, kx: 7, ky: 9, lv: 'high', stop: 11, airOnly: 1, gb: true })],
      on(s, f, t, m) { if (t < 8) { f.vx *= 0.8; f.vy = 1.4; } else if (!f.contact) { f.vx = f.face * (m.hv ? 15 : 10); f.vy = m.hv ? -11 : -15; } else if (f.contactT === 1) { f.vx = -f.face * 4; f.vy = 10; } } }
  },
  sup: { name: '萬華葬送', at: 16, box: [-40, 560, 0, 320], len: 126, lock: 122, dmg: 322, ticks: [18, 26, 33, 40, 47, 54, 61, 68, 75, 100], tw: [1, 1, 1, 1, 1, 1, 1, 1, 1, 7],
    cine(s, a, v, t) { v.y += (165 + 9 * dsin(t * 0.16) - v.y) * 0.09; }, end: 100, endHit: { kx: 8, ky: 12 } }
};
CH.stone = {
  key: 'stone', name: '荒嶽', say: '下一座山，在哪？', title: '崩山蠻神', lore: '角上的每道裂痕，都是一座倒下的山。', home: '遺骨角鬥場', animal: '犀牛', el: 'stone', elName: '岩', hp: 1150, h: 205, walkF: 3.9, walkB: 2.7, dash: 11.5, jump: 17, jx: 4.8, w: 47, wt: 0.96, reach: 1.08, power: 1.1, slow: 1,
  style: '衝撞重裝', tip: '衝過去可以硬扛一下。岩柱會留在場上擋飛行招。',
  sp: {
    s1: { name: '碎星岩', su: 15, ac: 1, re: 22, on(s, f, t, m) { if (t === 16) spawn(s, { k: 'rock', o: f.i, el: 'stone', x: fx(f, 70), y: 170, vx: f.face * (m.hv ? 13 : 8.6), vy: 6.5, w: 34, h: 34, hp: 2, life: 120, b: 0,
      hit: HB({ dmg: 78, hs: 27, bs: 17, kx: 9, stop: 12, pow: 3 }), step(s, e) { e.vy -= 0.62; if (e.y < 34 && e.vy < 0) { e.y = 34; if (e.b++ > 0) { e.dead = true; s.ev('pop', { k: e.k, x: e.x, y: e.y, el: e.el }); } else { e.vy = 7.2; s.ev('quake', { x: e.x, pow: 0, el: 'stone' }); } } } }); } },
    s2: { name: '破天角', su: 6, ac: 7, re: 31, inv: [1, 7], hits: [HB({ f: [7, 13], box: [0, 112, 60, 265], dmg: 102, hs: 30, bs: 18, kx: 3.5, ky: 18.5, stop: 15, pow: 3 })],
      on(s, f, t, m) { f.vx = t > 3 && t < 10 ? f.face * (m.hv ? 12 : 7) : f.vx * 0.6; } },
    s3: { name: '蠻荒衝撞', su: 12, ac: 25, re: 21, armor: [5, 32], hits: [HB({ f: [13, 37], box: [10, 112, 10, 150], dmg: 90, hs: 30, bs: 19, kx: 13, ky: 9, stop: 14, pow: 3, wb: true })],
      on(s, f, t, m) { f.vx = t > 11 && t < 38 && !f.contact ? f.face * (m.hv ? 15 : 11.5) : f.vx * 0.6; } },
    s4: { name: '鎮魂碑', su: 19, ac: 1, re: 27, on(s, f, t, m) { if (t === 20) { for (const e of s.ents) if (e.k === 'pillar' && e.o === f.i) e.life = Math.min(e.life, e.t + 2); s.ev('quake', { x: fx(f, 50), pow: 2, el: 'stone' });
      spawn(s, { k: 'pillar', o: f.i, el: 'stone', x: clamp(fx(f, m.hv ? 350 : 195), -WALL, WALL), y: 88, w: 46, h: 104, still: 1, hp: 3, stay: 1, delay: 6, act: 6, life: 130, hit: HB({ dmg: 72, hs: 28, bs: 17, kx: 5, ky: 14, stop: 12, pow: 3 }),
        step(s, e) { if (e.t < 12) return; for (const q of s.ents) if (!q.dead && q.o !== e.o && q.vx && Math.abs(q.x - e.x) < q.w + 36 && q.y < 200) { q.dead = true; s.ev('clash', { x: q.x, y: q.y, a: q.el, b: 'stone' }); if (--e.hp <= 0) e.life = Math.min(e.life, e.t + 1); } } }); } } },
    as: { name: '隕嶽', su: 10, ac: 60, re: 6, air: true, dive: 1, land: 18, hits: [HB({ f: [11, 71], box: [-56, 58, -34, 80], dmg: 92, hs: 26, bs: 18, kx: 6, ky: 8, lv: 'high', stop: 14, pow: 3, airOnly: 1, gb: true })],
      on(s, f, t, m) { if (t < 11) { f.vx *= 0.8; f.vy = 2; } else if (!f.contact || f.contactT > 1) { f.vy = -23; f.vx = f.face * (m.hv ? 5 : 1); } }, onLand(s, f) { s.ev('quake', { x: f.x, pow: 2, el: 'stone' }); } }
  },
  sup: { name: '山神崩拳', at: 18, box: [-40, 560, 0, 300], len: 126, lock: 122, dmg: 345, ticks: [26, 42, 57, 71, 102], tw: [2, 2, 2, 2, 8],
    cine(s, a, v, t) { const k = [26, 42, 57, 71, 102]; let q = 26; for (const z of k) if (t >= z) q = z; const u = t - q; v.y = Math.max(8, t > 71 ? 8 + 5 * u - 0.1 * u * u : 8 + 11 * u - 0.75 * u * u); }, end: 102, endHit: { kx: 3, ky: 17 } }
};
CH.star = {
  key: 'star', name: '窺天', say: '這個結局，我三百年前就看過了。', title: '觀星的罪人', lore: '牠偷看了自己的死期，從此不再眨眼。', home: '觀星廢塔', animal: '貓頭鷹', el: 'star', elName: '星', hp: 960, h: 180, walkF: 4.7, walkB: 4.4, dash: 13, jump: 18, jx: 6, gv: 0.8, airDash: true, w: 34, wt: 1.02, reach: 1, power: 0.95,
  style: '飄浮佈陣', tip: '黑洞會把人吸過去再炸開，趁機從遠處補星星。',
  sp: {
    s1: { name: '追命星', su: 12, ac: 1, re: 20, on(s, f, t, m) { if (t === 13) spawn(s, { k: 'sstar', o: f.i, el: 'star', x: fx(f, 64), y: 150, vx: f.face * (m.hv ? 10.5 : 7), vy: m.hv ? -1 : 3, w: 24, h: 24, hp: 1, life: m.hv ? 90 : 125,
      hit: HB({ dmg: 62, bs: 15, kx: 7, stop: 9 }), step(s, e) { const v = s.f[1 - e.o]; e.vy += clamp((v.y + 92 - e.y) * 0.02, -0.34, 0.34); e.vy *= 0.94; } }); } },
    s2: { name: '逆行天輪', su: 6, ac: 19, re: 23, inv: [1, 11], hits: [0, 1, 2].map(i => HB({ f: [7 + i * 6, 11 + i * 6], box: [-118, 122, 20, 215], dmg: [30, 26, 44][i], hs: 27, bs: 13, kx: i < 2 ? 1.5 : 6, ky: i < 2 ? 12.5 : 15, stop: i < 2 ? 5 : 10, pow: i < 2 ? 1 : 2 })) },
    s3: { name: '噬光穴', su: 16, ac: 1, re: 22, on(s, f, t, m) { if (t !== 17) return; for (const e of s.ents) if (e.k === 'hole' && e.o === f.i) e.dead = true;
      spawn(s, { k: 'hole', o: f.i, el: 'star', x: clamp(fx(f, m.hv ? 360 : 200), -WALL + 30, WALL - 30), y: 112, w: 78, h: 96, still: 1, hp: 1, stay: 1, delay: 62, act: 6, life: 84, hit: HB({ dmg: 74, hs: 28, bs: 17, kx: 3, ky: 14, stop: 12, pow: 3 }),
        step(s, e) { const v = s.f[1 - e.o], d = e.x - v.x; if (e.t < 8 || e.t > 66 || Math.abs(d) > 290 || Math.abs(d) < 6 || v.inv > 0 || v.sup || ['down', 'wake', 'cine', 'thrown', 'throwing'].includes(v.st)) return; v.x += Math.sign(d) * Math.min(Math.abs(d), v.air ? 3.4 : 2.7); if (v.st === 'launch' && v.vy < 0) v.vy *= 0.9; } }); } },
    s4: { name: '凶星踢', su: 10, ac: 15, re: 19, hits: [HB({ f: [11, 25], box: [0, 112, 40, 150], dmg: 82, hs: 27, bs: 16, kx: 9, ky: 10, stop: 12 })],
      on(s, f, t, m) { f.vx = t > 9 && t < 26 && !f.contact ? f.face * (m.hv ? 25 : 19) : f.vx * 0.62; } },
    as: { name: '墜星雨', su: 9, ac: 13, re: 12, air: true, land: 7, on(s, f, t, m) { f.vx *= 0.9; if (t < 26) f.vy = Math.max(f.vy * 0.6, 0.3); const i = [10, 14, 18].indexOf(t); if (i >= 0) spawn(s, { k: 'sdrop', o: f.i, el: 'star', x: fx(f, 44), y: f.y + 84, vx: f.face * ((m.hv ? 7.5 : 3.5) + i * 3), vy: -11.5, w: 17, h: 17, hp: 1, life: 60, n: i,
      hit: HB({ dmg: 30, hs: 20, bs: 13, kx: 4, stop: 5, pow: 1 }), step(s, e) { if (e.y < 10) { e.dead = true; s.ev('pop', { k: e.k, x: e.x, y: 10, el: e.el }); } } }); } }
  },
  sup: { name: '天機崩落', at: 15, box: [-1500, 1500, -10, 560], len: 126, lock: 122, dmg: 318, ticks: [20, 28, 36, 44, 52, 60, 68, 76, 101], tw: [1, 1, 1, 1, 1, 1, 1, 1, 7],
    pre(s, f, v, p, t) { f.y = t < 18 ? 130 * dsin(t / 18 * Math.PI / 2) : t > 106 ? Math.max(0, 130 - (t - 106) * 11) : 130 + 6 * dsin(t * 0.13); }, cine(s, a, v, t) { v.y += ((t < 90 ? 200 + 10 * dsin(t * 0.2) : 60) - v.y) * 0.1; }, end: 101, endHit: { kx: 4, ky: 14 } }
};
CH.venom = {
  key: 'venom', name: '千相', say: '你剛剛打的，是哪一個我？', title: '千面妖主', lore: '沒有人記得牠原本的顏色，連牠自己也忘了。', home: '蝕骨蕈林', animal: '變色龍', el: 'venom', elName: '毒', hp: 960, h: 180, walkF: 5, walkB: 4.2, dash: 14, jump: 18.5, jx: 6.2, w: 33, wt: 1, reach: 1.05, power: 0.97,
  style: '放毒拉人', tip: '舌頭能把遠處的人拉過來，中毒會慢慢扣血。',
  sp: {
    s1: { name: '縛魂舌', su: 12, ac: 6, re: 26, hits: [HB({ f: [13, 18], box: [20, 330, 62, 136], dmg: 50, hs: 31, bs: 15, kx: 0, stop: 9, pull: 1 })], on(s, f, t, m) { f.vx = 0; if (t === 13 && m.hv) f.vx = f.face * clamp((Math.abs(s.f[1 - f.i].x - f.x) - 130) * 0.2, 0, 26); } },
    s2: { name: '妖蕈旋', su: 5, ac: 17, re: 23, inv: [1, 8], rise: 1, land: 14, hits: [0, 1, 2].map(i => HB({ f: [6 + i * 6, 10 + i * 6], box: [-50, 104, 20, 230], dmg: [32, 26, 42][i], hs: 27, bs: 12, kx: i < 2 ? 1.5 : 5, ky: 14.5, stop: i < 2 ? 5 : 10, psn: i === 2 ? 110 : 0 })),
      on(s, f, t, m) { if (t === 6) { f.air = true; f.vy = m.hv ? 18 : 15.5; f.vx = f.face * 3; } } },
    s3: { name: '迷魂瘴', su: 14, ac: 1, re: 22, on(s, f, t, m) { if (t !== 15) return; for (const e of s.ents) if (e.k === 'cloud' && e.o === f.i) e.life = Math.min(e.life, e.t + 8);
      spawn(s, { k: 'cloud', o: f.i, el: 'venom', x: clamp(fx(f, m.hv ? 290 : 135), -WALL, WALL), y: 74, vx: 0, d: f.face, w: 82, h: 80, still: 1, stay: 1, hp: 9, every: 44, maxHits: 3, life: 175, hit: HB({ dmg: 18, hs: 17, bs: 12, kx: 3, stop: 4, pow: 1, psn: 130 }), step(s, e) { e.x += e.d * 0.35; } }); } },
    s4: { name: '蝕骨鞭', su: 9, ac: 16, re: 20, hits: [HB({ f: [10, 12], box: [-20, 138, 0, 62], dmg: 36, hs: 25, lv: 'low', kx: 3, stop: 6, pow: 1 }), HB({ f: [20, 24], box: [0, 156, 30, 165], dmg: 54, hs: 28, bs: 15, kx: 10, ky: 10, stop: 11, wb: true })],
      on(s, f, t, m) { f.vx = t > 7 && t < 24 ? f.face * (m.hv ? 8 : 5) : f.vx * 0.6; } },
    as: { name: '腐蝕液', su: 8, ac: 5, re: 15, air: true, land: 7, on(s, f, t, m) { f.vx *= 0.92; if (t < 12) f.vy = Math.max(f.vy, 0); if (t === 9) spawn(s, { k: 'glob', o: f.i, el: 'venom', x: fx(f, 52), y: f.y + 110, vx: f.face * (m.hv ? 11 : 6.5), vy: -7, w: 22, h: 22, hp: 1, life: 80, hit: HB({ dmg: 56, bs: 14, kx: 5, stop: 8, psn: 110 }),
      step(s, e) { e.vy -= 0.3; if (e.y < 14) { e.dead = true; s.ev('pop', { k: e.k, x: e.x, y: 10, el: e.el }); spawn(s, { k: 'puddle', o: e.o, el: 'venom', x: clamp(e.x, -WALL, WALL), y: 10, w: 58, h: 18, still: 1, stay: 1, hp: 1, life: 110, maxHits: 1, hit: HB({ dmg: 22, hs: 18, bs: 11, lv: 'low', kx: 2, stop: 4, pow: 1, psn: 90 }) }); } } }); } }
  },
  sup: { name: '千相妖林', at: 12, box: [0, 580, 0, 240], len: 128, lock: 124, dmg: 322, ticks: [18, 25, 32, 39, 46, 53, 60, 67, 74, 103], tw: [1, 1, 1, 1, 1, 1, 1, 1, 1, 7],
    cine(s, a, v, t) { v.y += (88 + 14 * dsin(t * 0.45) - v.y) * 0.16; }, end: 103, endHit: { kx: 10, ky: 13 } }
};

// ---------- 普通拳腳：輕手 LP、輕腳 LK、重手 HP、重腳 HK；c 蹲、j 跳 ----------
function normal(id, su, ac, re, box, dmg, o, h) {
  const heavy = /H[PK]$/.test(id), air = id[0] === 'j', kick = /K/.test(id);
  return Object.assign({ id, kind: heavy ? 'B' : 'A', kick, su, ac, re, len: su + ac + re, air, crouch: id[0] === 'c',
    hits: [Object.assign({ f: [su + 1, su + ac], box, dmg, hs: heavy ? 23 : 17, bs: heavy ? 15 : 11, kx: heavy ? 10 : 5.5, ky: 0, lv: air ? 'high' : 'mid', stop: heavy ? 12 : 7, pow: heavy ? 2 : 1 }, h)] }, o);
}
function normals(c) {
  const r = c.reach || 1, l = c.legs || 1, p = c.power || 1, q = c.slow || 0, bx = (a, b, d, u, k) => [a, Math.round(b * r * (k ? l : 1)), d, u];
  const L = [
    normal('LP', 4 + q, 3, 8, bx(10, 112, 90, 150), 30 * p, { step: 3 }), normal('LP2', 5 + q, 3, 10, bx(10, 122, 55, 140), 34 * p, { step: 5 }),
    normal('LK', 5 + q, 3, 10, bx(0, 122, 20, 100, 1), 33 * p, { step: 4 }),
    normal('HP', 8 + q, 4, 17, bx(10, 138, 55, 165), 72 * p, { step: 9, to: 'HK' }), normal('HK', 10 + q, 4, 18, bx(10, 150, 55, 175, 1), 80 * p, { step: 9 }, { kx: 11, hs: 24 }),
    normal('cLP', 4 + q, 3, 9, bx(10, 112, 40, 96), 27 * p), normal('cLK', 5 + q, 3, 10, bx(10, 122, 0, 46, 1), 28 * p, null, { lv: 'low' }),
    normal('cHP', 7 + q, 6, 22, bx(0, 100, 60, 250), 66 * p, { launcher: true, step: 3 }, { ky: 17.5, kx: 3.2, stop: 13 }),
    normal('cHK', 9 + q, 4, 23, bx(10, 150, 0, 48, 1), 62 * p, { step: 4 }, { lv: 'low', ky: 9, kx: 5 }),
    normal('jLP', 4 + q, 9, 8, bx(0, 92, 10, 125), 33 * p, null, { ky: 7.5, kx: 3.6, airOnly: 1 }), normal('jLK', 5 + q, 10, 8, bx(-24, 88, -14, 90), 34 * p, null, { ky: 7.5, kx: 3.6, airOnly: 1 }),
    normal('jHP', 7 + q, 5, 13, bx(0, 114, 10, 150), 64 * p, null, { ky: 5, kx: 7, gb: true, airOnly: 1 }), normal('jHK', 7 + q, 7, 12, bx(0, 118, -20, 120, 1), 68 * p, null, { ky: 5, kx: 7, gb: true, airOnly: 1 })
  ];
  const M = {}; for (const m of L) M[m.id] = m; return M;
}
G.ORDER = ['fire', 'light', 'qi', 'flash', 'volt', 'ice', 'bloom', 'stone', 'star', 'venom'];
for (const k of G.ORDER) {
  const c = CH[k], n = c.moves = normals(c);
  if (k === 'qi' || k === 'stone') { n.HP.armor = [4, 10]; n.HP.hits[0].wb = true; n.cHP.armor = [3, 8]; }
  if (k === 'flash') { for (const id of ['HP', 'cHP', 'jHP']) { n[id].hits[0].cut = 1; n[id].hits[0].box[1] += 18; } }
  for (const id in c.sp) { const m = c.sp[id]; m.id = id; m.kind = 'S'; m.len = m.su + m.ac + m.re; m.hits = m.hits || []; n[id] = m; }
  c.sup.id = 'X'; c.sup.kind = 'X';
}
if (typeof module !== 'undefined') module.exports = G;
})(typeof globalThis !== 'undefined' ? globalThis : this);

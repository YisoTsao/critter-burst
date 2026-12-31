// 每個人的特殊技、招牌二連、吹飛和第四個必殺。跟 kits.js 一樣只有數字和機制；畫面在 arts-fx.js。
// 寫法：[出手, 有效, 收招, [前緣起, 前緣迄, 下, 上], 傷害, 招式設定, 打中設定]。nc：單獨出不能取消，從輕的接出來才可以
(function (root) {
const G = root.G, { L, R, U, D, LP, LK, HP, HK, S, SH } = G.B4, h = G.hit, N = G.normal, SP = G.special, WALL = G.RULES.WALL, C = G.hdClips;
const S1 = o => Object.assign({ hs: 25, bs: 16, kx: 10, stop: 11, pow: 2 }, o), up = o => Object.assign({ hs: 28, bs: 12, kx: 4, ky: 14, stop: 9, pow: 2 }, o), low = o => Object.assign({ hs: 26, bs: 15, kx: 5, ky: 11, lv: 'low', stop: 11, pow: 2 }, o);
const OV = { lv: 'high', hs: 25, bs: 15, kx: 6, stop: 12, pow: 2 }, go = (a, b, v) => (s, f, t) => { f.vx = t >= a && t < b ? (f.contact ? f.vx * .5 : f.face * v) : f.vx * .6; };
const hopTo = (a, b) => (s, f, t) => { if (f.contact && t > a && f.contactT === 1) f.vx = f.face * b; };
const spawn = (s, f, k, o) => { const e = Object.assign({ k, o: f.i, el: f.c.el, x: f.x + f.face * 90, y: 90, vx: 0, vy: 0, w: 30, h: 40, hp: 1, every: 99, life: 40, t: 0, id: ++s.eid, hitT: -1e9, face: f.face }, o); s.ents.push(e); s.ev('spawn', { k, x: e.x, y: e.y, o: f.i }); return e; }, Z = [0, 0, 0, 0];
const mine = (s, f, k) => s.ents.some(e => e.k === k && e.o === f.i && !e.dead);
// 吹飛：站著的會在反擊時把人彈牆，空中的打中也會吹倒
const blow = (su, x, dmg, o, q) => N('CD', su, 4, 22, [0, x, 45, 185], dmg, Object.assign({ kind: 'B', hv: true, step: 9 }, o), Object.assign({ hs: 30, bs: 17, kx: 16, ky: 8.5, stop: 14, pow: 3, cw: 1, gd: 16 }, q));
const jblow = (su, x, dmg, o, q) => N('jCD', su, 6, 12, [-10, x, -30, 140], dmg, Object.assign({ kind: 'B', hv: true }, o), Object.assign({ hs: 28, bs: 16, kx: 14, ky: 7, stop: 13, pow: 3, lv: 'mid', gd: 12 }, q));
const near = (su, ac, re, dmg, o, q) => N('nHP', su, ac, re, [-10, 104, 30, 205], dmg, Object.assign({ to: 'HK' }, o), Object.assign({ hs: 24, kx: 5, stop: 11 }, q));
const A = G.ARTS = {};
// 每個人的 MAX 連段：打中途開 MAX，必殺接必殺，最後 MAX 大招。要三條氣
const MAXC = Object.fromEntries(Object.entries({ mech: 'LK HK MX 6HK s3 s1 X', kohane: 'LK HK MX HP s1 s5 X', celia: 'cLK HP MX HP s1 s3H X', tao: 'LK HK MX HK s1H s3H X', wuchen: 'LP HP MX 6HK s1 s3H X', yan: 'cLK HP MX HP s3 s1H X', mina: 'LP HP MX 6HK s1 s3H X', lio: 'LK HK MX 6HK s1H s3 X', vesper: 'LK HK MX 6HK s1H s3H X' }).map(([k, v]) => [k, v.split(' ')]));
// ---------- 機師：牆角爆破手。每一招都在把人往牆推，閥門先埋好再逼對手選 ----------
A.mech = { like: [1.2, 1.6, .8], s4: '高壓閥', en: 'Pressure Valve', role: '牆角爆破手', roleEn: 'Corner demolition', M: {
  nHP: near(5, 4, 17, 66, { step: 4 }), '6HP': N('6HP', 18, 4, 19, [0, 128, 20, 200], 78, { nc: 1, step: 6 }, { ...OV, gd: 14 }), '6HK': N('6HK', 12, 5, 19, [0, 164, 40, 150], 74, { step: 15 }, { kx: 13, bs: 16, gd: 14 }),
  HP2: N('HP2', 9, 4, 20, [0, 150, 50, 175], 56, { step: 16 }, { kx: 8, hs: 25, stop: 12 }), CD: blow(13, 150, 80), jCD: jblow(9, 112, 70),
  s4: SP('s4', 12, 11, 20, [h(13, 15, [0, 148, 20, 180], 28, S1({ kx: 3, stop: 6 })), h(20, 23, [0, 166, 10, 200], 44, S1({ kx: 13, gd: 10 }))], (s, f, t) => { f.vx *= .5; }),
  s4H: SP('s4', 15, 2, 20, [], (s, f, t) => { f.vx *= .5; if (t === 16 && !mine(s, f, 'kvalve')) { const x = f.x + f.face * 150; spawn(s, f, 'kvalve', { x: Math.max(-WALL, Math.min(WALL, x)), y: 105, w: 46, h: 105, still: 1, delay: 46, act: 12, life: 76, hit: h(0, 0, Z, 66, up({ kx: 3, ky: 16, chip: 1, bs: 22, gd: 14 })) }); } }) },
  clip: { nHP: [['punch5', 'super3'], ['super2'], ['punch5', 'punch3', 0]], '6HP': [['kick1', 'super4', 'super4'], ['air3'], ['air3', 'react6', 'punch3', 0], { j: [-.12, .1] }], '6HK': [['kick1', 'kick4'], ['kick2'], ['kick3', 'kick6', 0], { j: [-.1, .05] }], HP2: [['punch4', 'super5'], ['special2'], ['special2', 'punch5', 'punch3', 0]], CD: [['kick4', 'super5'], ['kick5'], ['kick5', 'kick6', 0], { j: [-.12, .06] }], jCD: [['move5', 'air2'], [2], ['move6'], { j: [-.2, .18] }],
    s4: [['special1', 'super3'], ['super6', 'super6'], ['punch3', 0], { gap: ['super6'] }], s4H: [['special1', 'air3'], ['air3'], ['react6', 'punch3', 0]] },
  arts: { '6HP': ['落鎚', 'Drop Hammer', '要站著擋。輕攻擊接出來的可以再接必殺'], '6HK': ['踏步重踹', 'Piston Stomp', '往前踏一大步，把人往牆角推'], HP2: ['連桿二連', 'Twin Rod', '重手打中後再按一次重手'] }, note: { s4: '輕的原地噴兩下。重的把閥門放在地上，過一下才爆' },
  combos: [['LP', 'LP', '6HP', 's1H'], ['HP', 'HP2', 's3H']] };
// ---------- 小羽：踢技節奏手。踢得遠、換節奏，踢完就跳開 ----------
A.kohane = { s: 's5', like: [.6, 1.8, .8], s4: '羽隱', en: 'Feather Veil', role: '踢技節奏手', roleEn: 'Kick rhythm', M: {
  nHP: near(4, 4, 16, 58, { step: 3 }), '6HP': N('6HP', 9, 4, 18, [0, 140, 60, 180], 60, { on: (s, f, t) => { if (f.contact && t > 13) f.vx = -f.face * 13; } }, { kx: 7 }), '6HK': N('6HK', 17, 5, 17, [0, 150, 0, 215], 76, { nc: 1, step: 8 }, OV),
  HK2: N('HK2', 7, 5, 21, [-10, 146, 40, 270], 52, { launcher: true, step: 8 }, { ky: 15.5, kx: 3, hs: 28, stop: 12 }), CD: blow(12, 158, 72), jCD: jblow(8, 132, 64),
  s5: SP('s5', 17, 6, 20, [h(18, 23, [-20, 158, 40, 170], 66, S1({ kx: 12, ky: 7, stop: 12 }))], (s, f, t) => { f.vx = t < 6 ? -f.face * 4 : t < 17 ? f.face * 11 : f.vx * .6; }, { inv: [2, 13] }),
  s5H: SP('s5', 25, 6, 23, [h(26, 31, [-20, 166, 40, 190], 88, S1({ kx: 14, ky: 9, stop: 15, pow: 3, wb: true }))], (s, f, t) => { const v = s.f[1 - f.i]; if (t === 12) f.dx0 = f.x; f.vx = t < 6 ? -f.face * 5 : t >= 8 && t < 22 ? f.face * 19 : f.vx * .5; if (t === 23) s.faceUp(f); }, { inv: [2, 21], ghost: [8, 23] }) },
  clip: { nHP: [['punch5', 'kick1'], ['kick4'], ['kick6', 0], { j: [0, .1] }], '6HP': [['punch4', 'super5'], ['special6'], ['move3', 'punch3', 0], { j: [-.06, .04] }], '6HK': [['kick1', 'kick4', 'special2'], ['super4', 5], [5, 'air4', 'react6', 0], { j: [-.14, .16] }], HK2: [['super1', 'kick1'], [6], [6, 'kick6', 0], { j: [.1, -.12] }], CD: [['kick4', 'super1'], ['super4'], ['super4', 'kick6', 0]], jCD: [['move5', 'super5'], ['super2'], ['move6']],
    s5: [['move3', 'move5', 'special4'], ['super2'], ['move6', 3, 0], { j: [0, 0, 26] }], s5H: [['move3', 'special4', 'move5', 'special4'], ['super2'], ['move6', 3, 0], { j: [0, 0, 34] }] },
  arts: { '6HK': ['踵落', 'Heel Drop', '要站著擋。輕攻擊接出來的可以再接必殺'], '6HP': ['羽扇', 'Feather Fan', '打完就往後跳，對手很難抓到你'], HK2: ['雙羽', 'Twin Feather', '重腳打中後再按一次重腳，把人踢上天'] }, note: { s5: '中間打不到。重的會穿到對手背後再踢' },
  combos: [['LK', 'HK', 'HK2', 's2H'], ['LP', 'LK', '6HK', 's1H']] };
// ---------- 瑟莉亞：看穿反擊手。飛章慢慢飄，逼對手先動 ----------
A.celia = { like: [4.5, 2, .1], s4: '朱印飛章', en: 'Flying Seal', role: '看穿反擊手', roleEn: 'Counter reader', M: {
  nHP: near(5, 4, 17, 64, { step: 3 }), '6HP': N('6HP', 19, 4, 18, [0, 134, 20, 195], 74, { nc: 1, step: 7 }, { ...OV, seal: 1 }), '6HK': N('6HK', 10, 4, 18, [0, 142, 0, 60], 58, { step: 6 }, { lv: 'low', kx: 4, hs: 25 }),
  HP2: N('HP2', 11, 4, 19, [0, 148, 60, 180], 58, { step: 12 }, { kx: 9, hs: 26, stop: 13 }), CD: blow(13, 148, 76, null, { seal: 1 }), jCD: jblow(9, 118, 66),
  s4: SP('s4', 14, 2, 22, [], (s, f, t) => { f.vx *= .5; if (t === 15 && !mine(s, f, 'kseal')) spawn(s, f, 'kseal', { y: 112, vx: f.face * 4.6, w: 26, h: 34, life: 118, hit: h(0, 0, Z, 54, S1({ kx: 6, chip: 1, stop: 8 })) }); }),
  s4H: SP('s4', 17, 2, 24, [], (s, f, t) => { f.vx *= .5; if (t === 18 && !mine(s, f, 'kseal')) spawn(s, f, 'kseal', { y: 112, vx: f.face * 9.5, w: 28, h: 38, life: 90, hit: h(0, 0, Z, 68, S1({ kx: 9, chip: 1, stop: 10 })) }); }),
  s4P: SP('s4', 14, 2, 22, [], (s, f, t) => { f.vx *= .5; if (t === 15) spawn(s, f, 'kseal', { y: 112, vx: f.face * 8, w: 44, h: 60, hp: 2, every: 9, maxHits: 2, life: 96, big: 1, hit: h(0, 0, Z, 48, S1({ hs: 34, kx: 5, ky: 7, chip: 1, stop: 10, pow: 3 })) }); }) },
  clip: { nHP: [['punch5'], ['super3'], ['super3', 'punch3', 0]], '6HP': [['super5', 'special4', 'super5'], ['air3'], ['air3', 'react6', 0], { j: [-.12, .12] }], '6HK': [['kick1', 'kick2'], ['kick3'], ['kick3', 'kick6', 0], { j: [-.06, .1] }], HP2: [['super5', 'punch4'], ['special2'], ['special2', 'punch5', 'punch3', 0]], CD: [['special1', 'super5'], ['super2'], ['super2', 'punch3', 0], { j: [-.12, .14] }], jCD: [['move5', 'air2'], ['super4'], ['move6'], { j: [-.15, .2] }],
    s4: [['super1', 'super5'], ['super6'], ['super6', 'punch3', 0]] },
  arts: { '6HP': ['蓋章', 'Approval', '要站著擋。打斷對手出招時多拿一枚朱印'], '6HK': ['高跟踩', 'Heel Stamp', '要蹲著擋，踩得比掃腿快'], HP2: ['審核、駁回', 'Review and Reject', '重手打中後再按一次重手'] }, note: { s4: '慢慢飄的飛行道具，可以跟在後面走。重的有朱印就花一枚，變大、打兩下' },
  land: (s, f, v, q, r, e) => { if (q.seal && r === 'hit' && !e && s.lastCtr) s.gain(f, 1); }, combos: [['LP', 'LK', '6HK', 's1H'], ['HP', 'HP2', 's2H']] };
// ---------- 拓：跑酷變向手。永遠不在對手以為的那個位置 ----------
A.tao = { like: [.8, 2.2, 1], s4: '反身跨欄', en: 'Back Vault', role: '跑酷變向手', roleEn: 'Parkour mix-up', M: {
  nHP: near(4, 4, 16, 58, { step: 4 }), '6HP': N('6HP', 15, 5, 17, [0, 122, 20, 190], 66, { nc: 1, hop: [4, 16], on: go(6, 15, 9) }, OV), '6HK': N('6HK', 8, 15, 17, [0, 146, 60, 200], 34, { on: go(5, 20, 8) }, { kx: 4, hs: 24, stop: 8 }),
  HK2: N('HK2', 7, 5, 19, [0, 156, 30, 170], 50, { step: 14 }, { kx: 10, hs: 25, stop: 11 }), CD: blow(12, 154, 70, { hop: [4, 13] }), jCD: jblow(7, 130, 62),
  s4: SP('s4', 21, 7, 8, [h(22, 28, [-10, 126, -30, 170], 62, { lv: 'high', hs: 27, bs: 15, kx: 6, stop: 11, pow: 2 })], (s, f, t) => { if (t === 5) { f.air = true; f.vy = 11.5; f.vx = f.face * 5; } }, { rise: 1, land: 9, inv: [5, 11] }),
  s4H: SP('s4', 24, 8, 8, [h(25, 32, [-20, 132, -30, 175], 74, { hs: 28, bs: 16, kx: 9, stop: 13, pow: 2 })], (s, f, t) => { const v = s.f[1 - f.i]; if (t === 5) { f.air = true; f.vy = 13; f.vx = Math.max(-17, Math.min(17, (v.x + f.face * 120 - f.x) / 24)); f.dx0 = f.x; } if (t === 23) { s.faceUp(f); f.vx *= .25; } }, { rise: 1, land: 11, inv: [5, 12], ghost: [5, 24] }) },
  clip: { nHP: [['punch5', 'kick1'], ['kick4'], ['kick6', 0]], '6HP': [['move1', 'move5', 'super5'], ['air1'], ['air3', 'react6', 0], { j: [-.2, .3, 22] }], '6HK': [['kick4', 'super3'], ['kick5', 'super4'], ['kick5', 'kick6', 0], { gap: ['super3'] }], HK2: [['super3', 'kick4'], [2], ['kick5', 'kick6', 0]], CD: [['move1', 'super3'], ['super2'], ['move6', 0], { j: [0, 0, 16] }], jCD: [['move5', 'super3'], ['super2'], ['move6']],
    s4: [[3, 'move4', 'move5', 'super3'], ['super4', 7], ['move6'], { spin: [6, 20, 1] }], s4H: [[3, 'move4', 'move5', 'move5', 'super3'], ['super2'], ['move6'], { spin: [6, 23, 1] }] },
  arts: { '6HP': ['翻肘', 'Rolling Elbow', '會跳過掃腿，要站著擋'], '6HK': ['旋身踢', 'Spin Kick', '踢兩下，兩下都能取消'], HK2: ['接踢', 'Follow Kick', '重腳打中後再按一次重腳'] }, note: { s4: '跳過飛行道具和掃腿，落下要站著擋。重的翻到對手背後' },
  combos: [['LK', 'HK', 'HK2', 's1'], ['LP', 'LK', '6HK', 's2H']] };
// ---------- 悟塵：金剛抓投手。擋也不是、不擋也不是 ----------
A.wuchen = { like: [1.2, 2.2, 3], s4: '擒龍手', en: 'Dragon Grip', role: '金剛抓投手', roleEn: 'Armored grappler', M: {
  nHP: near(6, 4, 18, 76, { step: 3, armor: [2, 7] }), '6HP': N('6HP', 14, 5, 21, [0, 124, 40, 180], 90, { step: 13, armor: [3, 14] }, { kx: 11, bs: 17, gd: 14 }), '6HK': N('6HK', 13, 4, 20, [-20, 150, 0, 50], 60, { on: (s, f, t) => { if (t === 14) s.ev('stomp', { i: f.i, x: f.x + f.face * 60 }); } }, { lv: 'low', kx: 3, hs: 28, gd: 12 }),
  HP2: N('HP2', 10, 4, 22, [0, 154, 40, 180], 66, { step: 12 }, { kx: 12, hs: 26, stop: 14 }), CD: blow(15, 152, 90, { armor: [5, 15] }), jCD: jblow(9, 116, 78),
  s4: SP('s4', 7, 3, 34, [], (s, f) => { f.vx *= .5; }, { grab: { range: 164, dmg: 165 } }), s4H: SP('s4', 22, 4, 36, [], (s, f, t) => { f.vx = t > 7 && t < 23 ? f.face * 11 : f.vx * .5; const v = s.f[1 - f.i]; if (t > 10 && t < 22 && Math.abs(v.x - f.x) < 130) f.t = 22; }, { armor: [4, 22], grab: { range: 160, dmg: 178 } }) },
  clip: { nHP: [['punch4', 'super6'], ['special2'], ['punch5', 'punch3', 0]], '6HP': [['special6', 'punch5'], ['super4'], ['super4', 'punch5', 'punch3', 0], { j: [-.08, .14] }], '6HK': [['kick1', 'super5'], ['super6'], ['super6', 'react6', 0]], HP2: [['super4', 'special1'], ['super3'], ['super3', 'punch5', 'punch3', 0]], CD: [['special3', 'kick4'], ['kick5'], ['kick5', 'kick6', 0]], jCD: [['move5', 'special3'], ['super4'], ['move6'], { j: [-.2, .3] }],
    s4: [['special6'], ['super3'], ['super3', 'react6', 'punch3', 0]], s4H: [['special6', 'move1', 'move1'], ['super3'], ['super3', 'react6', 'punch3', 0]] },
  arts: { '6HP': ['頂心肘', 'Heart Elbow', '出手時能硬扛一下，再撞進去'], '6HK': ['震腳', 'Earth Stamp', '貼地的一震，要蹲著擋'], HP2: ['雙撞掌', 'Twin Palm', '重手打中後再按一次重手'] }, note: { s4: '擋不住的抓投，跳起來就抓不到。重的會硬扛一下往前走再抓' },
  combos: [['LP', 'LP', '6HK', 's1H'], ['HP', 'HP2', 's3']] };
// ---------- 燕：黏身突進手。三段追打，最後一下現場決定 ----------
const NEXT = { s4: 's4b', s4b: 's4c' }, rekka = (s, f, t) => { const id = f.move.d.id, nx = NEXT[id]; if (!nx || !f.contact) return; const b = s.fresh(f); if (b && (b.c === 'S' || b.c === 'N' && b.b[1] === 'P')) { f.rk = 1; f.buf = null; } if (f.rk && f.contactT > 5) { const M = f.c.moves, lowOne = nx === 's4c' && f.inp & D; f.rk = 0; f.buf = null; f.move = { d: M[lowOne ? 's4d' : nx], id: 's4', hv: f.move.hv }; f.t = 0; f.hitMask = 0; f.contact = f.hitConf = false; f.contactT = 0; f.vx = 0; s.faceUp(f); s.ev('rekka', { i: f.i, n: nx === 's4b' ? 2 : 3, x: f.x, y: 100 }); } };
A.yan = { like: [1, 3, 1.4], s4: '疾風三連', en: 'Gale Triple', role: '黏身突進手', roleEn: 'Relentless rush', M: {
  nHP: near(4, 4, 16, 60, { step: 5 }), '6HP': N('6HP', 16, 4, 17, [0, 130, 20, 190], 68, { nc: 1, step: 14 }, OV), '6HK': N('6HK', 10, 8, 18, [0, 150, 0, 46], 58, { on: go(5, 17, 13) }, { lv: 'low', kx: 5, hs: 25 }),
  HP2: N('HP2', 7, 4, 18, [0, 146, 50, 175], 50, { step: 15 }, { kx: 6, hs: 25, stop: 11 }), CD: blow(12, 150, 72, { step: 14 }), jCD: jblow(8, 122, 64),
  s4: SP('s4', 9, 4, 21, [h(10, 13, [0, 136, 50, 170], 38, S1({ kx: 5, stop: 8 }))], (s, f, t) => { go(4, 12, 15)(s, f, t); rekka(s, f, t); }), s4H: SP('s4', 12, 4, 23, [h(13, 16, [0, 142, 50, 170], 48, S1({ kx: 5, stop: 9 }))], (s, f, t) => { go(4, 15, 21)(s, f, t); rekka(s, f, t); }),
  s4b: SP('s4b', 9, 4, 22, [h(10, 13, [0, 140, 50, 175], 36, S1({ kx: 5, stop: 8 }))], (s, f, t) => { go(3, 11, 14)(s, f, t); rekka(s, f, t); }), s4c: SP('s4c', 12, 6, 24, [h(13, 18, [-10, 132, 40, 260], 54, up({ kx: 6, ky: 14.5, stop: 13, pow: 3 }))], go(3, 13, 12)), s4d: SP('s4d', 15, 6, 25, [h(16, 21, [0, 156, 0, 46], 54, low({ ky: 9, stop: 13 }))], go(4, 18, 12)) },
  clip: { nHP: [['punch5', 'super3'], ['super2'], ['punch5', 'punch3', 0]], '6HP': [['super5', 'super4', 'super5'], ['super2'], ['punch5', 'punch3', 0], { j: [-.14, .16] }], '6HK': [['special5'], [5], ['air4', 'react6', 0]], HP2: [['punch4', 'super3'], ['special2'], ['special2', 'punch5', 0]], CD: [['special6', 'kick4'], ['kick5'], ['kick5', 'kick6', 0]], jCD: [['move5', 'special4'], ['kick5'], ['move6'], { j: [0, .15] }],
    s4: [['special6', 'special1'], ['special2'], ['special2', 'punch5', 'punch3', 0]], s4b: [['special1', 'kick4'], ['kick5'], ['kick5', 'kick6', 0]], s4c: [['super3', 'special3'], ['super4'], ['super4', 'react6', 0]], s4d: [['special1', 'special5'], [5], ['air4', 'react6', 0]] },
  arts: { '6HP': ['裂肘', 'Rending Elbow', '往前撲一大步，要站著擋'], '6HK': ['低掠腿', 'Low Glide', '貼地滑進去，要蹲著擋'], HP2: ['追風', 'Chasing Wind', '重手打中後再按一次重手'] }, note: { s4: '碰到人之後再按手，最多三段。最後一段按住下就變掃腿' },
  combos: [['LP', 'LK', '6HK', 's4'], ['HP', 'HP2', 's2H']] };
// ---------- 米娜：高溫壓制手。被擋也賺，慢慢把對手烤到開 ----------
A.mina = { like: [1, 2.6, .8], s4: '爐火噴流', en: 'Furnace Jet', role: '高溫壓制手', roleEn: 'Heat pressure', M: {
  nHP: near(6, 4, 18, 72, { step: 3 }), '6HP': N('6HP', 20, 4, 20, [0, 132, 10, 200], 86, { nc: 1, step: 6 }, { ...OV, gd: 16, stop: 14 }), '6HK': N('6HK', 13, 4, 21, [0, 150, 30, 150], 78, { step: 12 }, { kx: 12, bs: 18, gd: 24 }),
  HP2: N('HP2', 12, 5, 21, [0, 152, 0, 70], 60, { step: 9 }, { lv: 'low', kx: 6, hs: 27, stop: 13 }), CD: blow(15, 146, 86, null, { gd: 22 }), jCD: jblow(9, 112, 74),
  s4: SP('s4', 13, 13, 21, [h(14, 17, [10, 190, 50, 150], 30, S1({ kx: 3, stop: 6, bs: 14 })), h(22, 26, [10, 214, 40, 165], 38, S1({ kx: 11, stop: 9 }))], (s, f) => { f.vx *= .5; }),
  s4H: SP('s4', 18, 2, 24, [], (s, f, t) => { f.vx *= .5; if (t === 19) pillar(s, f, 0); }), s4P: SP('s4', 17, 2, 26, [], (s, f, t) => { f.vx *= .5; if (t === 18) for (let i = 0; i < 3; i++) pillar(s, f, i); }) },
  clip: { nHP: [[9], [10], [3, 9, 0], { j: [-.06, .1, 34] }], '6HP': [[9, 12, 12], [10], [10, 3, 0], { j: [-.16, .16, 14] }], '6HK': [[4, 9], [2], [2, 9, 0], { j: [-.14, .1] }], HP2: [[3], [5], [5, 3, 0]], CD: [[9, 4], [1], [1, 9, 0], { j: [-.2, .14] }], jCD: [[4], [2], [4], { j: [-.2, .2] }],
    s4: [[9, 3], [1, 1], [1, 9, 0], { gap: [1], j: [-.1, .05] }], s4H: [[12, 9], [10], [10, 3, 0], { j: [-.1, .1] }] },
  arts: { '6HP': ['鍛打', 'Forging Blow', '要站著擋，很傷對手的防禦條'], '6HK': ['爐門踹', 'Furnace Door', '被擋也值得：一腳削掉一大截防禦條'], HP2: ['二次加熱', 'Reheat', '重手打中後再按一次重手，第二下打腳'] }, note: { s4: '輕的往前噴火。重的從地上噴火柱；有爐溫就一次三根' },
  combos: [['LP', 'LK', 'HP', 'HP2'], ['LK', 'HP', 's4']] };
const pillar = (s, f, i) => spawn(s, f, 'kflame', { x: Math.max(-WALL, Math.min(WALL, f.x + f.face * (140 + i * 105))), y: 95, w: 36, h: 95, still: 1, delay: 4 + i * 9, act: 12, life: 24 + i * 9, hit: h(0, 0, Z, i ? 34 : 58, up({ kx: 4, ky: 12, chip: 1, bs: 17, gd: 8 })) });
// ---------- 里歐：空中獵手。跳起來才是主場 ----------
A.lio = { like: [1.4, 2.2, .5], s4: '攀索擺盪', en: 'Rope Swing', role: '空中獵手', roleEn: 'Air hunter', M: {
  nHP: near(5, 4, 16, 58, { step: 3 }), '6HP': N('6HP', 17, 4, 18, [0, 136, 10, 200], 68, { nc: 1, step: 8 }, OV), '6HK': N('6HK', 11, 6, 18, [0, 158, 50, 200], 66, { step: 9 }, { kx: 9 }),
  HK2: N('HK2', 7, 5, 21, [-10, 140, 40, 280], 48, { launcher: true, step: 6 }, { ky: 17, kx: 3, hs: 28, stop: 12 }), CD: blow(12, 158, 70), jCD: jblow(7, 136, 64),
  s4: SP('s4', 14, 18, 8, [h(15, 32, [-20, 124, -30, 120], 64, { hs: 26, bs: 15, kx: 9, ky: 9, stop: 11, pow: 2 })], swing(8.5, 9)), s4H: SP('s4', 15, 26, 8, [h(16, 20, [-20, 124, -30, 130], 36, { hs: 26, bs: 15, kx: 7, ky: 11, stop: 8, pow: 2 }), h(25, 40, [-20, 130, -40, 120], 50, { hs: 26, bs: 15, kx: 9, ky: 9, stop: 12, pow: 3 })], swing(12, 12.5)) },
  clip: { nHP: [[9], [1], [9, 0], { j: [-.06, .12] }], '6HP': [[9, 12, 12], [10], [3, 0], { j: [-.2, .2, 18] }], '6HK': [[4, 9], [6, 2], [2, 9, 0], { j: [-.18, .12] }], HK2: [[3], [6], [6, 9, 0], { j: [.1, -.14] }], CD: [[9, 4], [2], [2, 9, 0], { j: [-.2, .1] }], jCD: [[4], [2], [4], { j: [-.3, .1] }],
    s4: [[12, 4], [7], [4], { j: [-.3, -.35] }], s4H: [[12, 4], [7, 7], [4], { gap: [4], j: [-.3, -.35] }] },
  arts: { '6HP': ['冰鎬', 'Ice Axe', '要站著擋'], '6HK': ['迴旋冰踢', 'Frost Turn', '踢得又高又遠，抓得到想跳的人'], HK2: ['登階踢', 'Step Kick', '重腳打中後再按一次重腳，按住上就跟著跳起來'] }, note: { s4: '拋繩盪過去踹人，會越過掃腿。重的盪得更遠、踹兩下' },
  combos: [['LK', 'HK', 'HK2', 's2H'], ['LP', 'LK', '6HK', 's1']] };
function swing(vy, vx) { return (s, f, t) => { if (t < 9) f.vx *= .5; if (t === 9) { f.air = true; f.vy = vy; f.vx = f.face * vx * .5; s.ev('rope', { i: f.i, x: f.x + f.face * 150, y: 330 }); } if (t > 9 && f.air) { f.vy += .32; if (!f.contact) f.vx = f.face * Math.min(vx, 3 + (t - 9) * .9); } if (f.contact && f.contactT === 1 && t > 22) { f.vx = -f.face * 3; f.vy = 8; } }; }
Object.assign(A.lio.M.s4, { rise: 1, land: 13 }); Object.assign(A.lio.M.s4H, { rise: 1, land: 16 });
// ---------- 暮弦：錯拍殘影手。同一招可以現在打，也可以晚一點打 ----------
const late = (at, max) => (s, f, t) => { if (t === at && f.held < max && f.inp & HP) { f.held++; f.t = at - 1; } }, echo = (s, f, d, o) => spawn(s, f, 'kecho', Object.assign({ x: f.x + f.face * 74, y: 105, w: 66, h: 62, still: 1, delay: d, act: 4, life: d + 14, fx: f.x, face: f.face, hit: h(0, 0, Z, 46, S1({ kx: 7, chip: 1, stop: 9 })) }, o));
A.vesper = { like: [.8, 2.4, 1.2], s4: '殘響', en: 'Afterimage', role: '錯拍殘影手', roleEn: 'Offbeat phantom', M: {
  nHP: near(5, 4, 17, 60, { step: 3 }), '6HP': N('6HP', 15, 4, 18, [0, 134, 20, 190], 70, { nc: 1, step: 8, on: late(11, 20) }, OV), '6HK': N('6HK', 13, 6, 17, [0, 168, 40, 190], 70, { on: (s, f, t) => { f.vx = t < 7 ? -f.face * 7 : t < 14 ? f.face * 10 : f.vx * .6; }, inv: [3, 7] }, { kx: 10 }),
  HP2: N('HP2', 13, 4, 18, [0, 146, 50, 175], 56, { step: 13, on: late(9, 14) }, { kx: 8, hs: 26, stop: 12 }), CD: blow(13, 156, 74), jCD: jblow(8, 132, 66),
  s4: SP('s4', 10, 4, 20, [h(11, 14, [0, 134, 50, 170], 34, S1({ kx: 3, stop: 7 }))], (s, f, t) => { go(6, 12, 8)(s, f, t); if (t === 11) echo(s, f, 24); }), s4H: SP('s4', 12, 5, 24, [h(13, 17, [0, 140, 50, 170], 42, S1({ kx: 3, stop: 8 }))], (s, f, t) => { go(6, 15, 11)(s, f, t); if (t === 13) { echo(s, f, 22); echo(s, f, 44, { hit: h(0, 0, Z, 50, up({ kx: 4, ky: 12, chip: 1 })) }); } }) },
  clip: { nHP: [[9], [1], [9, 0], { j: [-.06, .1] }], '6HP': [[9, 12, 12], [10], [3, 9, 0], { j: [-.14, .14, 22] }], '6HK': [[9, 4, 9], [2, 6], [6, 9, 0], { j: [-.26, .08] }], HP2: [[12, 9], [1], [1, 9, 0], { j: [-.16, .08] }], CD: [[4, 9], [6], [6, 9, 0], { j: [-.2, .1] }], jCD: [[4], [2], [4], { j: [-.25, .12] }],
    s4: [[9, 12], [1], [1, 9, 0], { j: [-.1, .06] }] },
  arts: { '6HP': ['延遲掌', 'Held Palm', '按住可以晚一點打，要站著擋'], '6HK': ['弧月踢', 'Crescent Kick', '先往後仰躲開，再踢回來'], HP2: ['後半拍', 'Half Beat', '重手打中後再按一次重手，按住可以拖一下'] }, note: { s4: '打完留下殘影，過一下自己再打一次。重的留兩個' },
  combos: [['LP', 'LK', '6HK', 's1H'], ['HP', 'HP2', 's2']] };
A.tao.M['6HK'].hits = [[9, 12, 30, { kx: 3, hs: 24, stop: 7, pow: 1 }], [19, 23, 42, { kx: 9, hs: 24, stop: 11, pow: 2 }]].map(([a, b, d, o]) => h(a, b, [0, 146, 60, 200], d, o));
// ---------- 裝上去 ----------
const T = (z, e) => { if (z && e) G.EN[z] = e; };
for (const k of G.FTLIST) {
  const a = A[k], F = G.FT[k], R0 = F.rules, c = G.CH[k], M = c.moves, id = a.s || 's4'; for (const n in a.M) { const m = a.M[n]; M[n] = m; if (m.kind === 'S') { m.name = a.s4; m.id = /^s\d[bcd]$/.test(n) ? n : id; } } M.CD.name = M.jCD.name = '吹飛';
  T(a.s4, a.en); T(a.role, a.roleEn); F.role = a.role; for (const n in a.arts) { M[n].name = a.arts[n][0]; T(a.arts[n][0], a.arts[n][1]); }
  c.cmd = R0.cmd = Object.assign({}, c.cmd, { '214P': id }); const b = c.bot.slice(0, 4); while (b.length < 4) b.push(b[2]); b[4] = id; c.bot = R0.bot = b;
  const L0 = F.list, at = L0.findIndex(q => q.air || q.sup); F.list = [...L0.slice(0, at), { id, name: a.s4, m: '214', b: '手', want: 150, note: a.note[id] }, ...L0.slice(at)];
  F.arts = Object.keys(a.arts).map(n => ({ id: n, name: a.arts[n][0], m: n[0] === '6' ? '6' : '', b: n.includes('P') ? '手' : '腳', note: a.arts[n][2], two: /2$/.test(n) ? 1 : 0 }));
  F.combos = [...(F.combos || []), ...a.combos, MAXC[k]]; if (G.LIKE && G.LIKE[k]) { const [f, m, n] = a.like || [.6, 1.6, .8]; G.LIKE[k].far.s4 = f; G.LIKE[k].mid.s4 = m; G.LIKE[k].near.s4 = n; }
  if (a.land && c.kit) { const l0 = c.kit.land; c.kit.land = function (...q) { a.land(...q); if (l0) l0.apply(this, q); }; }
  const K = C && C[k] || C && (C[k] = {}); if (K) for (const n in a.clip) { const [su, ac, re, o] = a.clip[n]; K[n] = Object.assign({ su, ac, re, own: 1 }, o); }
}
if (typeof module !== 'undefined') module.exports = G;
})(typeof globalThis !== 'undefined' ? globalThis : this);

// 九個人各自的招式數字和機制。每一對輕、重都有取捨：重的比較痛或比較遠，但出手慢、花資源、或被擋和揮空的空檔更大。
// 格數寫法 [出手, 有效, 收招]；h(從, 到, [前緣起, 前緣迄, 下, 上], 傷害, 其他)
(function (root) {
const G = root.G, { L, R, U, D, HP, HK, S, SH } = G.B4, h = G.hit, N = G.normal, SP = G.special, WALL = G.RULES.WALL, ANY = G.HOLD;
const fwd = f => f.face > 0 ? R : L, bk = f => f.face > 0 ? L : R, S1 = o => Object.assign({ hs: 25, bs: 16, kx: 10, stop: 11, pow: 2 }, o), up = o => Object.assign({ hs: 28, bs: 12, kx: 4, ky: 14, stop: 9, pow: 2 }, o), low = o => Object.assign({ hs: 26, bs: 15, kx: 5, ky: 11, lv: 'low', stop: 11, pow: 2 }, o), dive = o => Object.assign({ hs: 24, bs: 15, kx: 7, ky: 9, lv: 'high', stop: 11, pow: 2, airOnly: 1, gb: true }, o);
// 十二個普通招：[出手, 有效, 收招, 距離, 傷害]，高低用預設
const BOX = { LP: [90, 165], LK: [30, 115], HP: [70, 175], HK: [60, 190], cLP: [50, 118], cLK: [0, 46], cHP: [50, 250], cHK: [0, 46], jLP: [10, 120], jLK: [-10, 110], jHP: [-30, 130], jHK: [-40, 120] };
const EX = { cLK: [null, { lv: 'low' }], cHP: [{ launcher: true, step: 3 }, { ky: 17.5, kx: 3.2, stop: 13 }], cHK: [null, { lv: 'low', ky: 8.5, kx: 5 }], HP: [{ step: 10, to: 'HK' }], HK: [{ step: 7 }, { kx: 12 }], LP: [{ step: 3 }], LK: [{ step: 4 }], jHK: [null, { kx: 7 }] };
const normals = T => { const M = {}; for (const id in T) { const [su, ac, re, d, dmg, o, q] = T[id], [a, b] = EX[id] || []; M[id] = N(id, su, ac, re, [id[0] === 'j' ? -10 : id === 'cHP' ? 0 : 10, d, ...BOX[id]], dmg, Object.assign({}, a, o), Object.assign({}, b, q)); } const l = T.LP; M.LP2 = N('LP2', l[0], 3, l[2] + 2, [10, l[3] + 9, 60, 165], l[4] + 3, { step: 5 }); return M; };
const rush = (a, b, v) => (s, f, t) => { f.vx = t >= a && t < b ? (f.contact ? f.vx * .4 : f.face * v) : f.vx * .6; }, rise = (vy, vx) => (s, f, t) => { if (t === 5) { f.air = true; f.vy = vy; f.vx = f.face * vx; } }, slide = (a, b, v) => (s, f, t) => { f.vx = t >= a && t < b ? (f.contact ? f.vx * .8 : f.face * v * (1 - (t - a) / (b - a) * .5)) : f.vx * .7; };
const drop = (w, vx, vy, o) => (s, f, t) => { if (t <= w) { f.vx = o && o.back ? -f.face * 1.6 : f.vx * .7; f.vy = 1.8; } else if (!f.contact) { f.vx = f.face * vx; f.vy = -vy; } else if (f.contactT === 1) { f.vx = -f.face * 4; f.vy = 10; } }, both = (...F) => (s, f, t, m) => { for (const g of F) g(s, f, t, m); };
const AIR = { air: true, dive: 1 }, RISE = o => Object.assign({ inv: [1, 8], rise: 1, land: 18 }, o);
// 場上的東西：地面震波（跳得過）、弧形風刃（飛不遠）
const shock = (s, f, v, dmg, life) => { for (const q of v) s.ents.push({ k: 'kshock', o: f.i, el: f.c.el, x: f.x + q * 60, y: 20, vx: q * 9, vy: 0, w: 34, h: 24, hp: 1, every: 99, hit: h(0, 0, [0, 0, 0, 0], dmg, { hs: 22, bs: 15, kx: 5, ky: 8, stop: 7, pow: 2, chip: 1, lv: 'low' }), life, t: 0, id: ++s.eid, hitT: -1e9, face: q }); s.ev('spawn', { k: 'kshock', x: f.x, y: 20, o: f.i }); };
const blade = (s, f, dmg) => { s.ents.push({ k: 'kblade', o: f.i, el: f.c.el, x: f.x + f.face * 90, y: 84, vx: f.face * 12, vy: 0, w: 30, h: 60, hp: 1, every: 99, hit: h(0, 0, [0, 0, 0, 0], dmg, { hs: 23, bs: 15, kx: 7, stop: 7, pow: 2, chip: 1 }), life: 20, t: 0, id: ++s.eid, hitT: -1e9, face: f.face }); s.ev('spawn', { k: 'kblade', x: f.x, y: 84, o: f.i }); };
const more = (d, k, o, q) => Object.assign({}, d, o, { hits: d.hits.map((e, i) => Object.assign({}, e, { dmg: Math.round(e.dmg * k) }, i === d.hits.length - 1 ? q : null)) });
const heavyHit = (f, h) => f.move && (f.move.d.hv || f.move.d.kind === 'S');
const KIT = {};
// ---------- 機師：蒸氣壓 0–3。近身重拳，牆角最兇，距離短 ----------
KIT.mech = { M: b => {
  const M = Object.assign({}, b, normals({ LP: [5, 3, 8, 112, 30], LK: [6, 4, 11, 134, 36], HP: [11, 4, 18, 142, 80], HK: [12, 4, 19, 150, 84], cLP: [5, 3, 8, 110, 26], cLK: [6, 3, 11, 130, 28], cHP: [9, 6, 23, 104, 72], cHK: [11, 4, 22, 156, 74], jLP: [5, 9, 8, 92, 34], jLK: [6, 10, 8, 88, 38], jHP: [9, 6, 12, 106, 74], jHK: [8, 7, 12, 128, 74] }));
  const on = b.s1.on; M.s1 = Object.assign({}, b.s1, { on: (s, f, t, m) => { if (!G.charge(s, f, t, 9, 48, n => { if (n === 22 || n === 46) { f.got = null; s.gain(f, 1); } })) on(s, f, t, m); else f.vx = 0; } });
  const onH = b.s1H.on; M.s1H = Object.assign({}, b.s1H, { on: (s, f, t, m) => { onH(s, f, t, m); if (t === 21 && !f.contact) f.t = 28; } }); // 揮空要比輕的更久才能動
  M.s2 = Object.assign({}, b.s2, { land: 19 }); M.s2H = Object.assign({}, b.s2H, { land: 27 });
  M.s1P = more(M.s1H, 1.18, { len: 42 }); M.s2P = more(b.s2H, 1.12, { land: 21, inv: [1, 12] }); M.s3P = more(b.s3H, 1.12, { on: (s, f, t, m) => { if (f.contact && f.contactT > 0 && f.t < 28) f.t = 28; b.s3H.on(s, f, t, m); } }); M.asP = more(b.asH, 1.12, { onLand: (s, f) => { if (f.contact) f.landT = 6; } }); return M; },
  kit: { res: { name: '蒸氣壓', max: 3, icon: 'gear' }, land: (s, f, v, q, r) => { if (r === 'hit' && heavyHit(f) && !f.move.up && !(f.move.d.kind === 'S' && f.move.hv)) s.gain(f, 1); } },
  sup: { dmg: 305 }, tell: ['牆角壓制最強', '手短，揮空會被追'], hard: 1, use: '重攻擊打中、或按住輕的蒸氣直拳會加壓。重的必殺用掉一格：更痛、收招更快。',
  combos: [['LP', 'LK', 'HP', 's1'], ['cHP', 's2H'], ['LP', 'LP', 'HP', 's1H', 'X']], notes: { s1: '按住可以蓄力加壓，被打到會斷。重的第二下把人撞到牆上', s2: '對空。重的踢三下，落地前很好打' } };
// ---------- 小羽：羽勢 0–2。連著用不同的踢腳打中才會累積，揮空或挨打就沒了 ----------
const KICK = /K|^s[123]$|^as$/;
KIT.kohane = { M: b => {
  const M = Object.assign({}, b, normals({ LP: [5, 3, 7, 112, 26], LK: [5, 3, 9, 132, 32], HP: [10, 4, 17, 146, 68], HK: [12, 4, 18, 162, 82], cLP: [5, 3, 8, 112, 24], cLK: [5, 3, 10, 140, 28], cHP: [9, 5, 22, 104, 64], cHK: [11, 4, 21, 170, 74], jLP: [5, 9, 8, 96, 30], jLK: [5, 10, 8, 108, 38], jHP: [8, 6, 12, 104, 66], jHK: [8, 8, 12, 146, 76] }));
  // 追擊用的落羽：先跟著往上飄，追到人再往下踩
  M.asC = SP('as', 6, 60, 6, [h(7, 66, [-20, 128, -60, 170], 54, dive({ kx: 7 }))], (s, f, t) => { const v = s.f[1 - f.i]; if (f.contact) { if (f.contactT === 1) { f.vx = -f.face * 3; f.vy = 8; } } else if (t < 16) { f.vy = Math.max(-4, Math.min(15, (v.y - f.y) * .3 + 4)); f.vx = f.face * Math.min(14, Math.max(4, (Math.abs(v.x - f.x) - 60) * .25)); } else { f.vx = f.face * 9; f.vy = -15; } }, { ...AIR, land: 10 });
  M.LK2 = Object.assign({}, b.LK2); M.s2 = Object.assign({}, b.s2, { land: 18 }); M.s2H = Object.assign({}, b.s2H, { land: 24 }); M.s3H = Object.assign({}, b.s3H, { land: 19 });
  M.asH = Object.assign({}, b.asH, { onLand: (s, f) => { const q = f.inp & fwd(f) ? 11 : f.inp & bk(f) ? -13 : 0; if (q && f.contact) { f.vx = f.face * q; f.landT = 10; } } }); return M; },
  kit: { res: { name: '羽勢', max: 2, icon: 'petal' }, land: (s, f, v, q, r, e) => { const m = f.move; if (!m || e || !KICK.test(m.id) || r !== 'hit') return; const id = m.id.replace(/\d$/, a => m.d.kind === 'S' ? a : ''); if (f.last && f.last !== id) s.gain(f, 1); else f.got = m; f.last = id; },
    whiff: (s, f, m) => { if (KICK.test(m.id)) { s.lose(f); f.last = ''; } }, hurt: (s, f) => { s.lose(f); f.last = ''; },
    // 踢上天之後花一格，在空中接一次落羽
    follow: (s, f, m) => { const b = s.fresh(f); if (!f.air || m.id !== 's2' || !f.hitConf || f.res < 1 || f.used.airS || !b || b.c !== 'S') return false; f.buf = null; s.spend(f); s.begin(f, 'as', { hv: false }); f.move = { d: f.c.moves.asC, id: 'as', hv: false }; f.used.airS = 1; return true; } },
  sup: { dmg: 300 }, tell: ['踢得遠、空中能追打', '血少，被近身很難受'], hard: 2, use: '接連用不同的踢腳打中會累積羽勢。昇羽踢上天後再按必殺，花一格在空中追擊。揮空或挨打就歸零。',
  combos: [['LK', 'HK', 's1'], ['LP', 'LK', 's2', 'as'], ['cLK', 'HP', 's1H', 'X']], notes: { s2: '踢上天後有羽勢就能再接落羽', as: '要站著擋。重的打中後，落地可以按前或後換位置' } };
// ---------- 瑟莉亞：截招換朱印 ----------
KIT.celia = { M: () => Object.assign(normals({ LP: [5, 3, 8, 116, 28], LK: [6, 3, 10, 128, 32], HP: [11, 4, 18, 150, 78], HK: [13, 4, 20, 160, 82], cLP: [5, 3, 9, 112, 26], cLK: [6, 3, 10, 136, 28], cHP: [10, 5, 23, 100, 70], cHK: [12, 4, 21, 168, 70], jLP: [5, 9, 8, 96, 32], jLK: [6, 9, 8, 96, 36], jHP: [9, 6, 12, 112, 72], jHK: [9, 7, 12, 124, 70] }), {
    s1: SP('s1', 13, 6, 21, [h(14, 19, [0, 138, 50, 170], 68, S1())], rush(12, 18, 10), { parry: [3, 7], answer: 12 }), s1H: SP('s1', 17, 6, 34, [h(18, 23, [0, 146, 50, 175], 96, S1({ hs: 30, bs: 18, kx: 14, ky: 8, stop: 15, pow: 3 }))], rush(16, 22, 12), { parry: [3, 12], answer: 16 }),
    s2: SP('s2', 5, 12, 22, [h(6, 14, [0, 100, 40, 250], 74, up())], rise(13.5, 2.6), RISE()), s2H: SP('s2', 6, 14, 24, [h(7, 10, [0, 104, 40, 220], 38, up({ kx: 1.5 })), h(13, 19, [-10, 112, 60, 280], 52, up({ pow: 3 }))], rise(16, 3), RISE({ land: 26 })), s2P: SP('s2', 5, 15, 24, [h(6, 10, [0, 120, 40, 230], 50, up({ kx: 1.5 })), h(13, 20, [-10, 130, 60, 300], 74, up({ kx: 12, stop: 14, pow: 3, wb: true }))], rise(16.5, 4), RISE({ land: 22, inv: [1, 12] })),
    s3: SP('s3', 9, 6, 19, [h(10, 15, [0, 176, 0, 46], 62, low())], slide(8, 14, 7), {}), s3H: SP('s3', 14, 7, 25, [h(15, 21, [0, 204, 0, 50], 88, low({ ky: 13, kx: 7 }))], slide(13, 21, 12), {}),
    as: SP('as', 7, 60, 6, [h(8, 67, [0, 116, -50, 84], 66, dive())], drop(7, 9, 14), { ...AIR, land: 9 }), asH: SP('as', 20, 60, 6, [h(21, 80, [0, 124, -56, 88], 90, dive({ stop: 15, pow: 3 }))], drop(20, 7, 21), { ...AIR, land: 14 }) }),
  kit: { res: { name: '朱印', max: 2, icon: 'seal' }, superGo: (s, f) => { f.supUp = s.spend(f) ? 1 : 0; } }, sup: { dmg: 290, up: { dmg: 24, kx: 10 } }, tell: ['對手一出手就能反擊', '怕掃腿和摔'], hard: 3, use: '封緘掌剛出手時碰到對手的拳腳就截下反擊，得到一枚朱印。下段和摔截不到。重的朱印升擊、大招會用掉朱印。',
  combos: [['LP', 'LK', 'HP', 's1'], ['cHP', 's2H'], ['cLK', 'HP', 's3', 'X']], notes: { s1: '出手第 3 到 7 格能截招；重的截得久，揮空空檔大很多', s2: '重的有朱印就花一枚，把人撞到牆上', s3: '要蹲著擋。重的更遠、更慢', as: '重的在空中停一下再落' } };
// ---------- 拓：借牆和變向 ----------
KIT.tao = { M: () => Object.assign(normals({ LP: [5, 3, 7, 108, 26], LK: [5, 3, 9, 130, 30], HP: [10, 4, 17, 138, 68], HK: [12, 4, 18, 156, 76], cLP: [5, 3, 8, 106, 24], cLK: [5, 3, 10, 134, 26], cHP: [9, 5, 22, 98, 64], cHK: [11, 4, 21, 166, 68], jLP: [5, 9, 8, 92, 30], jLK: [5, 10, 8, 104, 36], jHP: [9, 6, 12, 104, 66], jHK: [8, 8, 12, 138, 74] }), {
    s1: SP('s1', 9, 5, 18, [h(10, 14, [0, 128, 50, 170], 60, S1({ kx: 8 }))], rush(7, 14, 13), {}), s1H: SP('s1', 16, 7, 23, [h(17, 23, [0, 134, 40, 175], 88, S1({ hs: 28, bs: 17, kx: 12, ky: 7, stop: 14 }))], rush(5, 22, 15), { hop: [4, 17] }),
    s2: SP('s2', 5, 13, 21, [h(6, 16, [0, 108, 40, 250], 66, up())], rise(14.5, 3.2), RISE()),
    s2H: SP('s2', 6, 15, 23, [h(7, 11, [0, 108, 40, 230], 38, up({ kx: 2 })), h(14, 20, [-10, 118, 50, 280], 46, up())], (s, f, t) => { rise(18, 6.5)(s, f, t); if (t > 12 && f.air && !f.used.wall && Math.abs(f.x) > WALL - 60 && Math.sign(f.x) === f.face && f.inp & (HK | SH) & ~f.prev) { f.used.wall = 1; f.face = -f.face; f.vx = f.face * 9; f.vy = 13; f.move = { d: s.f[f.i].c.moves.s2W, id: 's2', hv: true }; f.t = 0; f.hitMask = 0; f.contact = f.hitConf = false; s.ev('wallkick', { i: f.i, x: f.x, y: f.y + 60 }); } }, RISE({ land: 24 })),
    s2W: SP('s2', 5, 24, 10, [h(6, 28, [-10, 136, 0, 150], 72, dive({ kx: 9, wb: true }))], (s, f, t) => { if (t > 5 && !f.contact) f.vx = f.face * 10; }, { rise: 1, land: 12 }),
    s3: SP('s3', 7, 9, 17, [h(8, 16, [0, 140, 0, 46], 56, low())], slide(6, 16, 11), {}), s3H: SP('s3', 9, 18, 26, [h(10, 27, [0, 144, 0, 46], 78, low({ ky: 12 }))], slide(8, 27, 18), {}),
    // 碎步飛踢：重的在空中按方向可以改一次路線
    as: SP('as', 6, 60, 6, [h(7, 66, [0, 118, -46, 84], 58, dive({ dmg: 58 }))], drop(6, 13, 11), { ...AIR, land: 8 }), asH: SP('as', 9, 60, 6, [h(10, 69, [0, 122, -46, 84], 78, dive({ stop: 14 }))], (s, f, t) => { if (t < 26 && t > 10 && !f.contact && !f.used.sky && f.inp & (U | bk(f)) & ~f.prev) { f.used.sky = 1; f.held = f.inp & U ? 1 : 2; f.t = 10; f.rest = 9; f.vy = f.held === 1 ? 11 : 5; f.vx = f.held === 1 ? f.face * 6 : -f.face * 9; s.ev('dash', { i: f.i, x: f.x, y: f.y + 80, air: 1 }); return; } if (f.rest > 0) { f.rest--; return; } drop(9, 13, 15)(s, f, t); }, { ...AIR, land: 13 }) }),
  kit: {}, sup: { dmg: 285, swap: 1 }, tell: ['跑得快、路線難猜', '單下傷害低'], hard: 2, use: '重的蹬牆升踢碰到場邊時再按一次重腳，會借牆踢回來（一次滯空只能一次）。重的碎步飛踢在空中按上或後可以改一次路線。',
  combos: [['LP', 'LK', 'HP', 's1'], ['cHP', 's2H'], ['LK', 'HK', 's3', 'X']], notes: { s1: '重的會跨過掃腿', s2: '重的碰到牆再按重腳，踢回來', s3: '重的滑得遠，被擋很危險', as: '重的可以在空中改一次方向' } };
// ---------- 悟塵：硬扛一下 ----------
const arm = o => Object.assign({ armor: o }, null);
KIT.wuchen = { M: () => Object.assign(normals({ LP: [6, 3, 9, 112, 34], LK: [7, 3, 11, 126, 38], HP: [13, 4, 20, 146, 92, arm([4, 13])], HK: [14, 4, 21, 154, 94], cLP: [6, 3, 9, 108, 30], cLK: [7, 3, 11, 128, 32], cHP: [11, 6, 24, 104, 80], cHK: [13, 4, 23, 160, 80], jLP: [6, 9, 8, 96, 36], jLK: [7, 9, 8, 92, 40], jHP: [9, 7, 12, 112, 82], jHK: [9, 7, 12, 120, 80] }), {
    s1: SP('s1', 12, 6, 21, [h(13, 18, [0, 136, 50, 170], 78, S1({ kx: 12 }))], rush(11, 17, 11), { armor: [4, 12] }), s1H: SP('s1', 20, 6, 28, [h(21, 26, [0, 150, 40, 180], 116, S1({ hs: 32, bs: 19, kx: 15, ky: 9, stop: 16, pow: 3, wb: true }))], (s, f, t) => { if (G.charge(s, f, t, 14, 30)) { f.vx = 0; return; } rush(18, 25, 14)(s, f, t); }, { armor: [4, 20] }),
    s2: SP('s2', 6, 10, 23, [h(7, 13, [0, 104, 40, 240], 78, up())], rise(12, 2), RISE()), s2H: SP('s2', 8, 14, 26, [h(9, 19, [-20, 118, 90, 330], 104, up({ ky: 16, stop: 14, pow: 3 }))], rise(15, 2), RISE({ land: 28 })),
    s3: SP('s3', 10, 6, 20, [h(11, 16, [0, 164, 0, 46], 70, low())], slide(9, 15, 7), {}), s3H: SP('s3', 16, 6, 30, [h(17, 22, [0, 150, 0, 46], 84, low({ ky: 12 }))], (s, f, t) => { slide(6, 14, 9)(s, f, t); const v = s.f[1 - f.i]; if (t === 12 && s.canThrow(f, v, 132)) s.doThrow(f, v, 'throw', 150); }, {}),
    as: SP('as', 9, 60, 6, [h(10, 69, [-30, 100, -50, 84], 76, dive())], drop(9, 5, 17), { ...AIR, land: 11 }), asH: SP('as', 14, 60, 6, [h(15, 74, [-30, 104, -56, 90], 88, dive({ stop: 15, pow: 3 }))], drop(14, 3, 24), { ...AIR, land: 22, onLand: (s, f) => { if (!f.contact) shock(s, f, [-1, 1], 46, 26); } }) }),
  kit: {}, sup: { dmg: 305, box: [-30, 290, 0, 250] }, tell: ['單下最痛，能硬扛一下', '走得慢，怕摔和連打'], hard: 1, use: '重手和金剛掌剛出手時能硬扛一下（還是會扣血）。扛不住第二下，也擋不住摔。重的伏虎掃貼近時會變成摔，可以拆。',
  combos: [['LP', 'LK', 'HP', 's1'], ['cHP', 's2H'], ['LP', 'HP', 's3', 'X']], notes: { s1: '硬扛一下再推開。重的按住可以延後出手', s2: '重的打得到很高的地方', s3: '重的貼近會抓住對手，抓不到才掃', as: '重的落地會震出兩道波，跳得過' } };
// ---------- 燕：風步 ----------
KIT.yan = { M: () => Object.assign(normals({ LP: [5, 3, 7, 110, 26], LK: [6, 3, 9, 132, 30], HP: [10, 4, 17, 142, 70], HK: [12, 4, 18, 158, 78], cLP: [5, 3, 8, 108, 24], cLK: [6, 3, 9, 136, 26], cHP: [9, 5, 22, 100, 64], cHK: [11, 4, 21, 168, 70], jLP: [5, 9, 8, 94, 30], jLK: [6, 10, 8, 100, 36], jHP: [9, 6, 12, 106, 68], jHK: [8, 7, 12, 132, 72] }), {
    s1: SP('s1', 9, 7, 20, [h(10, 16, [0, 132, 50, 170], 62, S1({ kx: 7 }))], rush(5, 16, 17), {}), s1H: SP('s1', 21, 7, 21, [h(22, 28, [0, 138, 50, 175], 92, S1({ hs: 30, bs: 18, kx: 13, ky: 7, stop: 14, wb: true }))], rush(19, 28, 23), {}),
    s2: SP('s2', 5, 12, 22, [h(6, 14, [0, 102, 40, 240], 70, up())], rise(14, 3.6), RISE()), s2H: SP('s2', 7, 15, 23, [h(8, 12, [0, 106, 40, 220], 40, up({ kx: 2 })), h(15, 21, [-10, 112, 60, 290], 52, up())], rise(17, 4.2), RISE({ land: 25 })),
    s3: SP('s3', 8, 8, 17, [h(9, 16, [0, 142, 0, 46], 58, low())], slide(7, 15, 11), {}), s3H: SP('s3', 13, 3, 27, [h(14, 16, [0, 120, 20, 150], 44, { hs: 24, bs: 15, kx: 5, stop: 7, pow: 2 })], (s, f, t) => { f.vx *= .6; if (t === 15) blade(s, f, 48); }, {}),
    as: SP('as', 6, 60, 6, [h(7, 66, [0, 120, -46, 80], 62, dive())], drop(6, 14, 12), { ...AIR, land: 9 }), asH: SP('as', 22, 60, 6, [h(23, 82, [0, 122, -50, 84], 84, dive({ stop: 14, pow: 3 }))], drop(22, 12, 20), { ...AIR, land: 13 }) }),
  // 一套連段只有一次：打中或被擋後快速往前推兩下，馬上取消成前衝
  kit: { res: { name: '風步', max: 1, icon: 'wind' }, tick: (s, f) => { const v = s.f[1 - f.i]; if (f.res < 1 && !v.combo && v.st !== 'block' && ['idle', 'walkF', 'walkB', 'crouch'].includes(f.st)) { if (++f.rest > 40) { f.res = 1; f.rest = 0; } } else f.rest = 0; },
    follow: (s, f, m) => { const b = s.fresh(f); if (f.air || f.res < 1 || !b || b.c !== 'df' || f.contactT > 14) return false; f.buf = null; s.spend(f); f.used = {}; f.move = null; f.contact = false; s.set(f, 'dash'); s.ev('dash', { i: f.i, x: f.x, y: 0, wind: 1 }); return true; } },
  sup: { dmg: 290, swap: 2 }, tell: ['突進多，能一直黏著', '每次只有一次風步，被看穿就危險'], hard: 3, use: '攻擊碰到對手後連推兩下前，會用風步取消收招繼續打，一套只能一次。停手一下就會恢復。',
  combos: [['LP', 'LK', 'HP', 's1'], ['LP', 'LK', 'HP', 'dash', 'LP', 's1'], ['cLK', 'HP', 's3', 'X']], notes: { s1: '重的先停一下再衝，中間會被打斷', s3: '重的會丟出一道短風刃', as: '重的在空中停一下再俯衝' } };
// ---------- 米娜：爐溫 ----------
KIT.mina = { M: () => Object.assign(normals({ LP: [6, 3, 8, 110, 32], LK: [6, 4, 11, 128, 36], HP: [12, 4, 19, 142, 86], HK: [13, 4, 20, 152, 88], cLP: [6, 3, 8, 108, 28], cLK: [6, 3, 11, 130, 30], cHP: [10, 6, 24, 102, 76], cHK: [12, 4, 22, 158, 76], jLP: [6, 9, 8, 92, 34], jLK: [6, 9, 8, 90, 38], jHP: [9, 7, 12, 110, 78], jHK: [9, 7, 12, 122, 76] }), {
    s1: SP('s1', 11, 6, 21, [h(12, 17, [0, 134, 50, 170], 72, S1())], rush(10, 16, 13), {}), s1H: SP('s1', 18, 6, 27, [h(19, 24, [0, 142, 50, 175], 100, S1({ hs: 29, bs: 18, kx: 13, stop: 15, pow: 3 }))], (s, f, t) => { if (G.charge(s, f, t, 14, 26)) { f.vx = 0; return; } rush(16, 23, 15)(s, f, t); }, {}), s1P: SP('s1', 18, 6, 25, [h(19, 24, [0, 146, 50, 175], 112, S1({ hs: 29, bs: 18, kx: 14, stop: 15, pow: 3, chip: 1 }))], (s, f, t) => { if (G.charge(s, f, t, 14, 26)) { f.vx = 0; return; } rush(16, 23, 16)(s, f, t); }, {}),
    s2: SP('s2', 6, 12, 22, [h(7, 15, [0, 106, 40, 240], 74, up())], rise(13, 2.6), RISE()), s2H: SP('s2', 8, 14, 24, [h(9, 19, [0, 112, 40, 270], 94, up({ stop: 13, pow: 3 }))], rise(15, 3), RISE({ land: 26 })), s2P: SP('s2', 8, 14, 24, [h(9, 19, [0, 122, 40, 270], 106, up({ kx: 14, ky: 9, stop: 15, pow: 3, wb: true }))], rise(15, 3.4), RISE({ land: 24 })),
    s3: SP('s3', 9, 6, 20, [h(10, 15, [0, 160, 0, 46], 64, low())], slide(8, 14, 9), {}), s3H: SP('s3', 20, 6, 24, [h(21, 26, [0, 172, 0, 50], 92, low({ ky: 13, stop: 14, pow: 3 }))], slide(18, 25, 12), {}),
    as: SP('as', 8, 60, 6, [h(9, 68, [-10, 108, -46, 84], 72, dive())], drop(8, 7, 16), { ...AIR, land: 10 }), asH: SP('as', 13, 60, 6, [h(14, 73, [-10, 112, -50, 88], 90, dive({ stop: 15, pow: 3 }))], drop(13, 5, 23), { ...AIR, land: 18, onLand: (s, f) => { if (!f.contact) shock(s, f, [f.face], 50, 24); } }) }),
  // 三格就是過熱：重攻擊揮空會多停 12 格，然後冷掉一格
  kit: { res: { name: '爐溫', max: 3, icon: 'fire', hot: 1 }, land: (s, f) => { if (heavyHit(f) && !f.move.up && !(f.move.d.kind === 'S' && f.move.hv)) s.gain(f, 1); }, whiff: (s, f, m) => { if (f.res >= 3 && (m.d.hv || m.hv) && !f.air) { f.res--; if (f.st === 'land') f.landT += 12; else { s.neutral(f); s.set(f, 'land'); f.landT = 12; } f.vx = 0; s.ev('overheat', { i: f.i, x: f.x, y: f.y + 150 }); } }, superGo: (s, f) => { f.supUp = f.res; f.res = 0; } }, sup: { dmg: 280, up: { dmg: 8, max: 3 } }, tell: ['被擋也能一直加壓', '過熱時揮空會停住'], hard: 2, use: '重攻擊打中或被擋都會升溫，重的必殺花一格變強。三格是過熱：重攻擊揮空會停住。大招把爐溫全部換成傷害。',
  combos: [['LP', 'LK', 'HP', 's1'], ['cHP', 's2H'], ['LP', 'HP', 's3', 'X']], notes: { s1: '重的按住可以延後，中間會被打斷', s2: '重的有爐溫就把人撞到牆上', s3: '重的慢一拍，專打急著站起來的人', as: '重的落地往前震出一道波' } };
// ---------- 里歐：唯一的空中衝刺 ----------
KIT.lio = { M: () => Object.assign(normals({ LP: [5, 3, 8, 112, 26], LK: [6, 3, 9, 134, 30], HP: [11, 4, 17, 144, 68], HK: [12, 4, 18, 162, 76], cLP: [5, 3, 8, 110, 24], cLK: [6, 3, 10, 138, 26], cHP: [9, 5, 22, 100, 64], cHK: [11, 4, 21, 170, 68], jLP: [5, 9, 8, 96, 30], jLK: [6, 10, 8, 106, 36], jHP: [9, 6, 12, 108, 68], jHK: [8, 8, 12, 142, 74] }), {
    // 掛索：重的打中才會把人拉過來；蹲著會被打到，跳起來就過了
    s1: SP('s1', 11, 5, 21, [h(12, 16, [0, 176, 60, 140], 58, S1({ kx: 6 }))], rush(10, 14, 6), {}), s1H: SP('s1', 17, 6, 35, [h(18, 23, [40, 330, 66, 118], 70, S1({ hs: 28, bs: 17, kx: 4, stop: 13, pull: 15 }))], (s, f) => { f.vx *= .5; }, {}),
    s2: SP('s2', 5, 13, 21, [h(6, 16, [0, 104, 40, 250], 64, up())], rise(15, 2.8), RISE()), s2H: SP('s2', 6, 16, 23, [h(7, 11, [0, 106, 40, 230], 36, up({ kx: 1.8, ky: 16 })), h(14, 21, [-10, 114, 60, 300], 46, up({ ky: 15 }))], rise(18.5, 3), RISE({ land: 25 })),
    s3: SP('s3', 8, 10, 17, [h(9, 18, [0, 144, 0, 46], 58, low())], slide(7, 17, 12), {}), s3H: SP('s3', 10, 18, 25, [h(11, 28, [0, 150, 0, 46], 80, low({ ky: 12 }))], slide(9, 28, 17), {}),
    as: SP('as', 6, 60, 6, [h(7, 66, [-10, 104, -60, 70], 62, dive())], drop(6, 6, 18), { ...AIR, land: 8 }), asH: SP('as', 24, 60, 6, [h(25, 84, [-10, 110, -60, 74], 84, dive({ stop: 14, pow: 3 }))], (s, f, t) => { if (t <= 24) { f.vx *= .8; f.vy = .85; } else drop(24, 5, 25)(s, f, t); }, { ...AIR, land: 13 }) }),
  kit: { hurt: (s, f) => { f.airDashed = true; }, follow: (s, f, m) => { const b = f.buf; if (!f.air || m.id !== 's2' || !f.move.hv || !f.hitConf || f.airDashed || !b || !/^(df|S)$/.test(b.c)) return false; f.buf = null; f.airDashed = true; f.vy = 3.4; f.vx = f.face * 14; f.move = null; s.set(f, 'airdash'); s.ev('dash', { i: f.i, x: f.x, y: f.y + 80, air: 1 }); return true; } }, sup: { dmg: 285 }, tell: ['空中最靈活，抓得到遠處', '血最少，掛索揮空很久'], hard: 3, use: '只有里歐能在空中往前衝（跳起來後連推兩下前），落地才恢復，挨打就沒了。重的攀峰踢打中後再按必殺，會用空中衝刺追上去。',
  combos: [['LP', 'LK', 'HP', 's1'], ['cHP', 's2H'], ['cLK', 'HP', 's3', 'X']], notes: { s1: '重的從遠處把人拉過來，跳得過，揮空要收很久', s2: '重的打中可以接空中衝刺', s3: '重的滑得遠，被擋很危險', as: '重的吊在空中一下才落' } };
// ---------- 暮弦：拍點 ----------
KIT.vesper = { M: () => Object.assign(normals({ LP: [5, 3, 8, 112, 26], LK: [6, 3, 9, 134, 32], HP: [11, 4, 18, 144, 70], HK: [12, 4, 18, 164, 80], cLP: [5, 3, 8, 110, 24], cLK: [6, 3, 10, 140, 28], cHP: [9, 5, 22, 102, 66], cHK: [11, 4, 21, 172, 72], jLP: [5, 9, 8, 96, 30], jLK: [6, 10, 8, 108, 36], jHP: [9, 6, 12, 106, 66], jHK: [8, 8, 12, 144, 76] }), {
    s1: SP('s1', 10, 5, 20, [h(11, 15, [0, 138, 50, 170], 62, S1({ kx: 8 }))], rush(9, 14, 11), {}), s1H: SP('s1', 15, 6, 26, [h(16, 21, [0, 146, 50, 175], 92, S1({ hs: 30, bs: 18, kx: 12, stop: 14, pow: 3 }))], (s, f, t) => { if (G.charge(s, f, t, 12, 24)) { f.vx = 0; return; } rush(13, 20, 15)(s, f, t); }, {}),
    // 旋律升踢：第二拍要等，中間有空隙；有拍點就沒有
    s2: SP('s2', 5, 12, 22, [h(6, 14, [0, 106, 40, 250], 68, up())], rise(14, 2.8), RISE()), s2H: SP('s2', 7, 26, 22, [h(8, 11, [0, 118, 40, 190], 40, { hs: 10, bs: 9, kx: 3, stop: 8, pow: 2 }), h(27, 33, [-10, 132, 40, 290], 66, up({ ky: 15, stop: 13, pow: 3 }))], (s, f, t) => { f.vx *= .6; if (t === 25) { f.air = true; f.vy = 15; f.vx = f.face * 4; } }, { rise: 1, land: 24, len: 66 }), s2P: SP('s2', 7, 14, 22, [h(8, 11, [0, 118, 40, 190], 44, { hs: 24, bs: 14, kx: 2, stop: 8, pow: 2 }), h(17, 23, [-10, 132, 40, 290], 72, up({ ky: 15.5, stop: 13, pow: 3 }))], (s, f, t) => { f.vx *= .6; if (t === 15) { f.air = true; f.vy = 15; f.vx = f.face * 4; } }, { rise: 1, land: 21, len: 56 }),
    s3: SP('s3', 9, 6, 19, [h(10, 15, [0, 168, 0, 46], 60, low())], (s, f, t) => { slide(7, 14, 9)(s, f, t); if (t >= 3 && t <= 6) f.inv = Math.max(f.inv, 1); }, {}), s3H: SP('s3', 14, 7, 27, [h(15, 21, [0, 186, 0, 50], 86, low({ ky: 13 }))], (s, f, t) => { slide(4, 20, 10)(s, f, t); if (t >= 3 && t <= 11) f.inv = Math.max(f.inv, 1); }, {}),
    as: SP('as', 7, 60, 6, [h(8, 67, [0, 120, -50, 84], 64, dive())], drop(7, 11, 13), { ...AIR, land: 9 }), asH: SP('as', 12, 60, 6, [h(13, 72, [0, 124, -50, 84], 84, dive({ stop: 14, pow: 3 }))], (s, f, t) => { if (G.charge(s, f, t, 11, 18)) { f.vx *= .8; f.vy = .85; return; } drop(12, 10, 19)(s, f, t); }, { ...AIR, land: 13 }) }),
  kit: { res: { name: '拍點', max: 2, icon: 'beat' }, land: (s, f, v, q, r, e) => { const m = f.move; if (!m || r !== 'hit' || m.up) return; const k = (m.d.hv || m.hv ? 'H' : 'L'); if (f.last && f.last[0] !== k) s.gain(f, 1); else f.got = m; f.last = k; }, ended: (s, f) => { f.last = ''; }, hurt: (s, f) => { f.last = ''; } }, sup: { dmg: 285 }, tell: ['節奏難抓，能閃過攻擊', '重的旋律升踢被看穿會被打斷'], hard: 3, use: '輕、重交替打中就得到拍點。重的旋律升踢用掉一格，兩拍之間就沒有空隙。重的錯拍掌、舞空踢按住可以晚一點出手。',
  combos: [['LP', 'HP', 's1'], ['LP', 'LK', 'HP', 's2H'], ['cLK', 'HP', 's3', 'X']], notes: { s1: '重的按住可以晚一點出手，中間會被打斷', s2: '重的分兩拍，有拍點才連得起來', s3: '起手閃過攻擊，重的閃得久、收招也久', as: '重的按住可以晚一點落下' } };
// ---------- 裝到角色上 ----------
// 調強弱的旋鈕：[血量, 傷害倍率]。照九對九電腦對打的勝率調（test/matrix.cjs），招式之間的比例不動
const TUNE = { mech: [920, .86], kohane: [890, .86], celia: [930, 1.12], tao: [910, 1.04], wuchen: [1020, .96], yan: [920, 1.1], mina: [990, 1.02], lio: [880, 1.27], vesper: [910, 1.04] };
for (const key in KIT) { const K = KIT[key], c = G.CH[key], F = G.FT[key]; if (!c) continue; const M = K.M(c.moves), names = {}, [hp, dm] = TUNE[key]; c.hp = F.rules.hp = hp; for (const id in M) M[id] = Object.assign({}, M[id], { hits: M[id].hits.map(q => Object.assign({}, q, { dmg: Math.round(q.dmg * dm) })) }); for (const id in c.moves) if (c.moves[id].name) names[c.moves[id].id] = c.moves[id].name; for (const id in M) if (M[id].kind === 'S' && !M[id].name) M[id].name = names[M[id].id]; c.moves = F.rules.moves = M; c.kit = F.rules.kit = K.kit; c.sup = F.rules.sup = Object.assign({}, c.sup, K.sup); F.tell = K.tell; F.hard = K.hard; F.use = K.use; F.combos = K.combos; for (const m of F.list) if (K.notes[m.id]) m.note = K.notes[m.id]; }
G.KIT = KIT;
Object.assign(G.EN, {
  '蒸氣壓': 'Steam',
  '羽勢': 'Plume',
  '朱印': 'Seal',
  '風步': 'Wind step',
  '爐溫': 'Heat',
  '拍點': 'Beat',
  '過熱': 'OVERHEAT',
  '截招': 'PARRY',
  '連段練習': 'Combo practice',
  '第一套': 'Combo 1',
  '第二套': 'Combo 2',
  '第三套': 'Combo 3',
  '看示範': 'Watch demo',
  '示範中': 'Demo playing',
  '打中才接得下去': 'Each hit must land to continue',
  '最後接大招，要先滿氣': 'Ends in the super. Needs a full gauge',
  '連段': 'Combo',
  '牆角壓制最強': 'Strongest in the corner',
  '手短，揮空會被追': 'Short reach, punished on a miss',
  '重攻擊打中、或按住輕的蒸氣直拳會加壓。重的必殺用掉一格：更痛、收招更快。': 'Land heavies or hold light Steam Straight to build steam. Heavy specials spend one for more damage and faster recovery.',
  '按住可以蓄力加壓，被打到會斷。重的第二下把人撞到牆上': 'Hold to build steam, but a hit stops it. Heavy: the second hit slams into the wall',
  '對空。重的踢三下，落地前很好打': 'Anti-air. Heavy kicks three times and is open until it lands',
  '踢得遠、空中能追打': 'Long kicks and air chases',
  '血少，被近身很難受': 'Low health, weak up close',
  '接連用不同的踢腳打中會累積羽勢。昇羽踢上天後再按必殺，花一格在空中追擊。揮空或挨打就歸零。': 'Land different kicks in a row to build plume. After Rising Plume launches, press special to spend one and chase in the air. A miss or a hit taken resets it.',
  '踢上天後有羽勢就能再接落羽': 'With plume, chase into Feather Drop after the launch',
  '要站著擋。重的打中後，落地可以按前或後換位置': 'Must be blocked standing. After a heavy hit, hold forward or back as you land to move',
  '對手一出手就能反擊': 'Counters any strike',
  '怕掃腿和摔': 'Weak to sweeps and throws',
  '封緘掌剛出手時碰到對手的拳腳就截下反擊，得到一枚朱印。下段和摔截不到。重的朱印升擊、大招會用掉朱印。': 'Seal Palm catches strikes as it starts, hits back and earns a seal. Lows and throws beat it. Heavy Red Stamp and the super spend seals.',
  '出手第 3 到 7 格能截招；重的截得久，揮空空檔大很多': 'Parries on frames 3 to 7. Heavy parries longer but is wide open on a miss',
  '重的有朱印就花一枚，把人撞到牆上': 'Heavy spends a seal to slam into the wall',
  '要蹲著擋。重的更遠、更慢': 'Must be blocked low. Heavy reaches farther, slower',
  '重的在空中停一下再落': 'Heavy hangs in the air before dropping',
  '跑得快、路線難猜': 'Fast, hard to predict',
  '單下傷害低': 'Low damage per hit',
  '重的蹬牆升踢碰到場邊時再按一次重腳，會借牆踢回來（一次滯空只能一次）。重的碎步飛踢在空中按上或後可以改一次路線。': 'At the edge, press heavy kick again during heavy Wall Kick to spring back once per jump. In heavy Sky Step, press up or back to change course once.',
  '重的會跨過掃腿': 'Heavy hops over sweeps',
  '重的碰到牆再按重腳，踢回來': 'Heavy: press heavy kick at the wall to spring back',
  '重的滑得遠，被擋很危險': 'Heavy slides far but is unsafe on block',
  '重的可以在空中改一次方向': 'Heavy can change course once in the air',
  '單下最痛，能硬扛一下': 'Hits hardest, absorbs one blow',
  '走得慢，怕摔和連打': 'Slow, weak to throws and flurries',
  '重手和金剛掌剛出手時能硬扛一下（還是會扣血）。扛不住第二下，也擋不住摔。重的伏虎掃貼近時會變成摔，可以拆。': 'Heavy punch and Diamond Palm absorb one hit as they start, but still take damage. A second hit or a throw beats them. Up close, heavy Tiger Sweep becomes a throw that can be teched.',
  '硬扛一下再推開。重的按住可以延後出手': 'Absorbs one hit. Hold heavy to delay it',
  '重的打得到很高的地方': 'Heavy reaches very high',
  '重的貼近會抓住對手，抓不到才掃': 'Heavy grabs up close, otherwise sweeps',
  '重的落地會震出兩道波，跳得過': 'Heavy sends out two ground waves. Jump over them',
  '突進多，能一直黏著': 'Many rushes, sticks to you',
  '每次只有一次風步，被看穿就危險': 'One wind step at a time, risky if read',
  '攻擊碰到對手後連推兩下前，會用風步取消收招繼續打，一套只能一次。停手一下就會恢復。': 'After a strike touches, tap forward twice to cancel into a wind step. Once per combo. It returns after a short rest.',
  '重的先停一下再衝，中間會被打斷': 'Heavy waits, then rushes. It can be interrupted',
  '重的會丟出一道短風刃': 'Heavy throws a short wind blade',
  '重的在空中停一下再俯衝': 'Heavy pauses in the air, then dives',
  '被擋也能一直加壓': 'Builds pressure even on block',
  '過熱時揮空會停住': 'Stalls on a miss when overheated',
  '重攻擊打中或被擋都會升溫，重的必殺花一格變強。三格是過熱：重攻擊揮空會停住。大招把爐溫全部換成傷害。': 'Heavies build heat on hit or block. Heavy specials spend one. At three you overheat and stall on a missed heavy. The super turns all heat into damage.',
  '重的按住可以延後，中間會被打斷': 'Hold heavy to delay it. It can be interrupted',
  '重的有爐溫就把人撞到牆上': 'Heavy spends heat to slam into the wall',
  '重的慢一拍，專打急著站起來的人': 'Heavy comes a beat late to catch early movers',
  '重的落地往前震出一道波': 'Heavy sends one wave forward on landing',
  '空中最靈活，抓得到遠處': 'Best in the air, grabs from afar',
  '血最少，掛索揮空很久': 'Lowest health, slow if Tether misses',
  '只有里歐能在空中往前衝（跳起來後連推兩下前），落地才恢復，挨打就沒了。重的攀峰踢打中後再按必殺，會用空中衝刺追上去。': 'Only Lio can dash in the air: jump, then tap forward twice. It returns on landing and is lost when hit. After heavy Peak Rise lands, press special to dash after them.',
  '重的從遠處把人拉過來，跳得過，揮空要收很久': 'Heavy pulls from afar. Can be jumped, slow on a miss',
  '重的打中可以接空中衝刺': 'Heavy can chase with an air dash on hit',
  '重的吊在空中一下才落': 'Heavy hangs for a moment before dropping',
  '節奏難抓，能閃過攻擊': 'Tricky timing, slips past attacks',
  '重的旋律升踢被看穿會被打斷': 'Heavy Crescendo can be interrupted',
  '輕、重交替打中就得到拍點。重的旋律升踢用掉一格，兩拍之間就沒有空隙。重的錯拍掌、舞空踢按住可以晚一點出手。': 'Alternate light and heavy hits to earn beats. Heavy Crescendo spends one to close its gap. Hold heavy Offbeat or Air Waltz to delay it.',
  '重的按住可以晚一點出手，中間會被打斷': 'Hold heavy to delay it. It can be interrupted',
  '重的分兩拍，有拍點才連得起來': 'Heavy has two beats that only link with a beat to spend',
  '起手閃過攻擊，重的閃得久、收招也久': 'Slips attacks at the start. Heavy slips longer, recovers slower',
  '重的按住可以晚一點落下': 'Hold heavy to drop later'
});
// 電腦：各自的距離喜好和收尾，加上會用自己的機制。看到的一樣是幾格以前的畫面，按的一樣是玩家按得出來的鍵
const N1 = { str: 6, low: 2, A3: 1, thr: 2, back: 1, wait: 1 }, LIKE = {
  celia: [{ walk: 5, dash: 3, wait: 1 }, { s3: 2.5, walk: 3, wait: 1, back: 1, A3: 2.5, s1: 1, air: 1 }, { ...N1, low: 3, s1: 1.6 }, ['s3', 's1', 's2']], tao: [{ walk: 3, dash: 4, s1: 2, jump: 1 }, { s1: 2, air: 2.5, jump: 2, dash: 2, walk: 2, s3: 1 }, { ...N1, low: 3 }, ['s1', 's3', 's2']],
  wuchen: [{ walk: 6, dash: 2, wait: 1 }, { s1: 2.5, walk: 4, A3: 2, wait: 1, s3: 1 }, { ...N1, thr: 3, s3: 1 }, ['s1', 's3', 's2']], yan: [{ dash: 4, s3: 2, walk: 3, s1: 2 }, { s1: 3.5, dash: 2, walk: 2, air: 1, A3: 1.5 }, { ...N1, str: 7 }, ['s1', 's1', 's3']],
  mina: [{ walk: 5, dash: 2, wait: 1 }, { s1: 2, A3: 3, walk: 3, s3: 1.5, wait: 1 }, { ...N1, A3: 3 }, ['s1', 's2', 's3']], lio: [{ s1: 1, dash: 3, walk: 3, jump: 1 }, { s1: 1, jump: 1.5, air: 1, A3: 3, walk: 3, back: 1, s3: 1 }, { ...N1, low: 3 }, ['s1', 's3', 's2']], vesper: [{ walk: 4, dash: 2, wait: 1 }, { s3: 3, A3: 2.5, walk: 2, air: 1, back: 1 }, { ...N1, low: 3 }, ['s1', 's2', 's3']] };
for (const k in LIKE) { const [far, mid, near, e] = LIKE[k]; G.LIKE && (G.LIKE[k] = { far, mid, near }, G.ENDER[k] = e); if (G.FT[k]) G.FT[k].ai = { like: { far, mid, near }, ender: e }; }
const nx = G.DuelAI.prototype.next; G.DuelAI.prototype.next = function () {
  const s = this.s, me = s.f[this.i], op = s.f[1 - this.i], lv = this.lv, F = fwd(me); if (s.phase !== 'fight') { this.kq = null; return nx.call(this); }
  if (this.kq && this.kq.length) { const q = this.kq[0]; if (--q[1] <= 0) this.kq.shift(); return q[0]; }
  const o = this.log[Math.max(0, this.log.length - 1 - lv.delay)], once = k => { if (this.km === me.move && this.kk === k) return false; this.km = me.move; this.kk = k; return this.r() < lv.combo; }, free = ['idle', 'walkF', 'walkB', 'crouch'].includes(me.st), D0 = Math.abs(op.x - me.x), go = q => { this.kq = q; this.plan = []; return nx.call(this) & 0 | (this.kq = q, 0); };
  if (me.key === 'celia' && free && o && o.st === 'atk' && o.mv && o.t <= 3 && D0 < 190 && this.kw !== o.mv) { this.kw = o.mv; if (this.r() < lv.block * .4) return go([[S, 2], [0, 1]]); }
  if (me.st === 'atk' && me.contact && me.move) { const id = me.move.id; if (me.key === 'yan' && me.res && id === 'HP' && once('w')) { this.seq = null; return go([[F, 1], [0, 1], [F, 2], [0, 2], [G.B4.LP, 2], [0, 5], [G.B4.HP, 2], [0, 6], [F | S, 2]]); } if (me.air && me.hitConf && id === 's2' && (me.key === 'kohane' && me.res && me.hitMask >= 3 || me.key === 'lio' && me.move.hv && !me.airDashed) && once('a')) return go([[S, 2], [0, 6], ...(me.key === 'lio' ? [[HK, 2]] : [])]); }
  if (free && D0 > 420 && me.key === 'mech' && me.res < 3 && this.cool <= 0 && this.r() < .02 * lv.act) return go([[S, 26 + 26 * this.r() | 0]]);
  return nx.call(this);
};
// 大招：花資源的加成有上限；換邊的大招在中段跑到對手另一邊
const P = G.Duel.prototype, go = P.startSuper, st = P.superStep; P.startSuper = function (f) { f.supUp = 0; go.call(this, f); };
P.superStep = function (f) {
  const p = f.sup, d = f.c.sup, k = f.c.kit, v = this.f[1 - f.i], h0 = p.hit; if (p.hit === 'hit' && d.swap && d.ticks) for (let q = 1; q <= d.swap; q++) if (p.t + 1 === d.ticks[Math.floor(d.ticks.length * q / (d.swap + 1))] - 3) { const x = v.x + f.face * 110; if (Math.abs(x) < WALL) { f.face = -f.face; f.x = x; v.face = -f.face; this.ev('swap', { i: f.i, x: f.x, y: 90 }); } }
  st.call(this, f); if (!f.sup) return; if (!h0 && p.hit === 'hit' && k && k.superGo && d.up) k.superGo(this, f); if (f.supUp && d.up && p.hit === 'hit' && p.t === d.finish && v.st === 'cine') { const e = d.up.dmg * Math.min(f.supUp, d.up.max || 1); v.hp = Math.max(this.o.training ? 1 : 0, v.hp - e); v.comboDmg += e; } if (f.supUp && d.up && d.up.kx && p.t === d.end && v.st === 'launch') v.vx += f.face * d.up.kx;
};
if (typeof module !== 'undefined') module.exports = G;
})(typeof globalThis !== 'undefined' ? globalThis : this);

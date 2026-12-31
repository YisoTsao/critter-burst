// 多張關鍵姿勢的播放表。時間全部來自規則的格數（f.t、出手、有效、收招），規則停住畫面就停住；一張換到下一張是直接換，不做透明疊影或拉伸。
// 姿勢圖登記在 G.hdMore[角色]：{ page: 檔名尾碼, cells: { 名字: [x, y, w, h, 腳底x, 腳底y] }, k: 每像素多少遊戲單位, sk: { 名字: { F: [x, y], f: [x, y] } } }。
// 沒登記的角色完全走 hd.js 原本的畫法。名字後面沒有圖的也會退回舊的那一張（BACK）。
(function (G) {
const more = G.hdMore = G.hdMore || {}, C = G.hdClips = {};
// 舊圖編號：0 站姿 1 直拳 2 側踢 3 蹲 4 躍起 5 掃腿 6 高踢 7 下踩 8 被打飛 9 架擋 10 低拳 11 倒地 12 勝利
const BACK = { punch1: 0, punch2: 1, punch3: 0, punch4: 9, punch5: 9, punch6: 1, kick1: 0, kick2: 9, kick3: 2, kick4: 9, kick5: 2, kick6: 0, react1: 9, react2: 9, react3: 3, react4: 11, react5: 3, react6: 0, move1: 0, move2: 0, move3: 0, move4: 4, move5: 4, move6: 4, air1: 1, air2: 4, air3: 3, air4: 3, air5: 8, air6: 8, special1: 9, special2: 1, special3: 3, special4: 6, special5: 5, special6: 3 };
// 一招：su 出手期、ac 每一下打中時的姿勢（照第幾下）、gap 兩下之間、re 收招期
const N = { LP: { su: ['punch1'], ac: ['punch2'], re: ['punch3', 0] }, LP2: { su: ['punch3', 'punch1'], ac: ['punch2'], re: ['punch3', 0] }, LK: { su: ['kick1', 'kick2'], ac: ['kick3'], re: ['kick6', 0] }, LK2: { su: ['kick1', 'kick2'], ac: [2], re: ['kick6', 0] },
  HP: { su: ['punch4', 'punch4', 'punch5'], ac: ['punch6'], re: ['punch6', 'punch5', 'punch3', 0] }, HK: { su: ['kick4', 'kick4', 'kick2'], ac: [2], re: ['kick5', 'kick5', 'kick6', 0] },
  cLP: { su: ['air3'], ac: [10], re: ['air3', 3] }, cLK: { su: ['air4'], ac: [5], re: ['air4', 3] }, cHP: { su: ['air3', 'kick1'], ac: [6], re: ['kick6', 3] }, cHK: { su: ['air3', 'air4'], ac: [5], re: [5, 'air4', 'react6'] },
  jLP: { su: ['move5'], ac: ['air1'], re: ['move6'] }, jLK: { su: ['air2'], ac: [7], re: ['move6'] }, jHP: { su: ['move5'], ac: ['air1'], re: ['move6'] }, jHK: { su: ['air2'], ac: [7], re: ['move6'] } };
C.mech = { ...N, cHP: { su: ['air3', 'super3'], ac: ['super4'], re: ['super4', 'react6', 3] },
  s1: { su: ['special1'], ac: [1, 'special2'], gap: ['special1'], re: ['punch6', 'punch3', 0] }, s2: { su: [3], ac: ['special3', 'special5', 'special5'], gap: ['special4'], re: ['special5', 'move5', 'move6'] },
  s3: { su: ['special6'], ac: [5, 6], gap: ['special3'], re: ['kick6', 'punch3', 0] }, as: { su: ['move5', 'air2'], ac: [7], re: ['move6'] },
  X: { open: 'super1', wind: 'super5', end: 'super6', show: { j: 'super2', c: 'super3', n: 10, k: 2, s: 5, u: 'super4', F: 'special2' } } };
C.kohane = { ...N, s1: { su: ['kick1', 'kick2'], ac: ['special1', 'special2', 'special1', 'special2', 'special1', 2], gap: ['kick2'], last: 2, re: ['kick5', 'kick6', 0] }, s2: { su: ['special3'], ac: [6, 6, 6, 6], gap: ['special4'], re: ['move5', 'move6'] },
  s3: { su: ['kick1', 'special4'], ac: ['special5'], gap: ['special4'], re: ['move6', 3] }, s4: { su: ['punch1', 'punch4', 'punch5'], ac: ['special6'], re: ['special6', 'special6', 'punch3', 0] }, as: { su: ['move5', 'air2'], ac: [7], re: ['move6'] },
  X: { open: 'super1', wind: 'super5', end: 'super6', show: { a: 'special1', b: 'special2', u: 6, k: 'super4', d: 'super3', v: 'super2', F: 7 } } };
// 其餘七位共用的骨架，再各自改有特色的地方。X.seq：大招每一下的姿勢，照順序
const W = { ...N, s1: { su: ['special1', 'special1', 'punch5'], ac: ['special2'], gap: ['special1'], re: ['special2', 'punch5', 'punch3', 0] }, s2: { su: ['special3'], ac: ['special4', 6], gap: ['move5'], re: ['special4', 'move5', 'move6'] }, s3: { su: ['special5'], ac: [5], re: [5, 'air4', 'react6', 0] }, as: { su: ['move5', 'air2'], ac: [7], re: ['move6'] } }, X = (...seq) => ({ open: 'super1', wind: 'super5', end: 'super6', seq });
C.celia = { ...W, s3: { su: ['special5'], ac: [5], re: ['special6', 'special6', 'react6', 0] }, X: X('super2', 'super3', 'super4', 'special2', 'special4') };
C.tao = { ...W, s3: { su: ['special5'], ac: [5], re: [5, 'special6', 'react6', 0] }, X: X('super2', 'kick5', 'special4', 'super4', 'super3', 'super2') };
C.wuchen = { ...W, grab: 'super3', s2H: { su: ['special3', 'kick1'], ac: ['special4', 6], re: ['special4', 'move5', 'move6'] }, s3H: { su: ['special6', 'punch5'], ac: ['super3'], re: ['super3', 'react6', 'punch3', 0] } /* 重的是抓投 */, X: X('super2', 'super4', 'kick5', 'super3') };
C.yan = { ...W, dash: 'special6', X: X('super2', 'kick5', 'super3', 'special4', 'super4', 'special2') };
C.mina = { ...W, X: X('super2', 'super3', 'kick5', 'super4', 'special2') };
C.lio = { ...W, adash: 'special6', X: X('super2', 'super4', 'super3', 'kick5', 'special4') };
C.vesper = { ...W, s2: { ...W.s2, gap: ['special6'] }, X: X('super2', 'special4', 'super3', 'kick5', 'super4', 'special4', 7) };
const f_roll = f => G.FLOW ? f.uk ? G.FLOW.tech : G.FLOW.roll : 26;
// 圖不夠的地方用轉和傾斜補：[預備傾斜, 打中傾斜, 往上抬多少]、spin：[從第幾格, 到第幾格, 轉幾圈]。只動畫面
G.clipJig = f => {
  if (f.st === 'roll') { const n = f_roll(f), k = Math.max(0, Math.min(1, (f.t - 2) / (n - 6))); return { tilt: k * Math.PI * 2 * f.rd * (f.uk ? 1 : 1.5), dy: has(f.key, 'move5') ? -40 : 6, dx: 0, pv: has(f.key, 'move5') ? 106 : 62 }; }
  if (f.st !== 'atk' || !f.move || !C[f.key]) return null; const d = f.move.d, c = C[f.key][d.id]; if (!c || !c.own) return null; const t = f.t, H = d.hits, a = H.length ? H[0].f[0] : d.su, b = H.length ? H[H.length - 1].f[1] : d.su + d.ac; let r = null;
  if (c.j) { const [w, h, up] = c.j, sm = k => k * k * (3 - 2 * k), z = k => sm(Math.max(0, Math.min(1, k))), k0 = z(t / Math.max(1, a * .7)), k1 = z((t - a + 3) / 3), k2 = z((t - b) / 12); r = { tilt: (w * k0 * (1 - k1) + h * k1) * (1 - k2), dy: up ? up * Math.sin(Math.PI * Math.max(0, Math.min(1, t / (a + 1)))) : 0, dx: 0, pv: f.air ? 100 : 8 }; }
  if (c.spin) { const [p, q, n] = c.spin, k = Math.max(0, Math.min(1, (t - p) / (q - p))); r = { tilt: k < 1 ? k * n * Math.PI * 2 : 0, dy: 0, dx: 0, pv: 110 }; } return r; };
const has = (key, n) => typeof n === 'number' || !!(more[key] && more[key].cells[n]), use = (key, n, d) => n == null ? d : has(key, n) ? n : BACK[n] != null ? BACK[n] : d;
const at = (L, k) => L[Math.max(0, Math.min(L.length - 1, Math.floor(k * L.length)))];
G.clipHas = has;
// 招式現在該是哪一張
G.clipMove = f => {
  const { id, d } = f.move, T = C[f.key], c = f.move.hv && T[id + 'H'] || T[d.id] || T[id], t = f.t, H = d.hits; if (!c) return null; if (!H.length) return t <= d.su ? at(c.su, (t - 1) / d.su) : t <= d.su + 8 ? c.ac[0] : at(c.re, (t - d.su - 8) / Math.max(1, d.len - d.su - 8));
  if (t < H[0].f[0]) return at(c.su, (t - 1) / Math.max(1, H[0].f[0] - 1)); const e = H[H.length - 1].f[1];
  for (let i = 0; i < H.length; i++) { const [a, b] = H[i].f, hold = i < H.length - 1 ? Math.min(b + 1, H[i + 1].f[0] - 1) : b + 1; if (t >= a && t <= hold) return i === H.length - 1 && c.last != null ? c.last : c.ac[Math.min(i, c.ac.length - 1)]; if (i < H.length - 1 && t > hold && t < H[i + 1].f[0]) return at(c.gap || c.su, (t - hold) / (H[i + 1].f[0] - hold)); }
  return at(c.re, (t - e - 1) / Math.max(1, d.air || d.rise ? 16 : d.len - e - 1));
};
// 走路：身體走了多遠就換到哪一張，距離由打包工具從圖上踩地的腳量出來。換圖點在兩張的正中間；停在同一張時 m.slip 把腳往回推，踩住的腳就留在原地
const walk = (f, m) => { const g = more[f.key].gait; if (!g) return null; const N = g.at.length, u = (((m.dist || 0) % g.d) + g.d) % g.d, mid = i => (g.at[i] + (i + 1 < N ? g.at[i + 1] : g.d)) / 2; let i = 0; while (i < N && u >= mid(i)) i++; m.slip = i === N ? g.d - u : g.at[i] - u; i %= N; m.feet = g.foot[i].map(x => x == null ? [0, 1] : [x + m.slip, 0]); return g.n[i]; };
const STATE = (f, m) => {
  const t = f.t; switch (f.st) {
    case 'idle': case 'intro': return has(f.key, 'idle1') ? 'idle' + (1 + Math.floor(t / 11) % 6) : null;
    case 'walkF': case 'walkB': return walk(f, m);
    case 'dash': return t < 4 ? 'move1' : t < 13 ? C[f.key].dash || 'move2' : 'move1'; case 'bdash': return t < 15 ? 'move3' : 0; case 'air': return f.vy > 6 ? 'move4' : f.vy > -5 ? 'move5' : 'move6'; case 'airdash': return C[f.key].adash || 'move2';
    case 'hit': return f.crouch ? 'react3' : t > f.stun - 4 ? 9 : f.hitHi ? 'react1' : 'react2'; case 'block': return f.crouch ? 'react3' : 9; case 'launch': return f.vy > 4 ? 'air5' : f.vy < -6 ? 'air6' : 8; case 'down': return t < 7 ? 'react4' : 11; case 'wake': return t < 6 ? 'react5' : t < 12 ? 'react6' : 0;
    case 'throwing': return t < 6 ? C[f.key].grab || 'punch2' : t < 10 ? 'react6' : t < 16 ? 6 : 5; case 'throw': return t < 5 ? 'punch3' : t < 12 ? 'punch2' : 'punch3'; }
  return null; };
const SUPER = f => { const t = f.sup.t, s = f.c.sup, X = C[f.key].X, art = i => X.seq ? X.seq[i] : X.show[s.show[i][1]]; if (t < 9) return X.open; if (t > s.finish + 12) return X.end; if (f.sup.hit !== 'hit') return t < 26 ? use(f.key, art(0), 1) : 0; const h = s.show.find(q => q[0] >= t - 2) || s.show[s.show.length - 1]; if (h[0] - t > 3) return h === s.show[s.show.length - 1] ? X.wind : f.y > 20 ? 'move5' : 'punch4'; return art(s.show.indexOf(h)); };
// 回傳姿勢名字或舊編號；null 表示照舊
const own = f => { const T = C[f.key], d = f.move.d; return !!(T[d.id] && T[d.id].own); };
G.clipCell = (f, m, old) => { if (!C[f.key]) return old; if (f.st === 'roll') return has(f.key, 'move5') ? f.t < 3 ? 'move1' : f.t > f_roll(f) - 4 ? 'react6' : 'move5' : 3; if (f.st === 'maxon') return has(f.key, 'super5') ? 'super5' : 12; if (!more[f.key]) { if (f.st !== 'atk' || !f.move || !own(f)) return old; const n = G.clipMove(f); return n == null ? old : use(f.key, n, old); } const n = f.st === 'atk' && f.move ? G.clipMove(f) : f.st === 'super' && f.sup ? SUPER(f) : STATE(f, m); const i = n == null ? old : use(f.key, n, old); return i === 0 && has(f.key, 'idle1') ? 'idle1' : i; }; // 收招回到站姿時接呼吸的第一張
if (typeof module !== 'undefined') module.exports = G;
})(globalThis.G);

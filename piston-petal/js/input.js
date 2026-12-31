// 按鍵表，和「這個動作要按什麼」的提示。提示都從按鍵表反查，所以畫面上寫的一定按得出來。不碰畫面，瀏覽器和 Node 測試共用。
(function (root) {
const G = root.G = root.G || {}, { L, R, U, D, LP, LK, HP, HK, S, T, X, SH, DG, CD, MX } = G.B4;
const MV1 = { KeyA: L, KeyD: R, KeyW: U, KeyS: D }, MV2 = { ArrowLeft: L, ArrowRight: R, ArrowUp: U, ArrowDown: D };
const ONE = { KeyJ: LP, KeyK: LK, KeyU: HP, KeyI: HK, KeyL: S, Semicolon: SH, KeyO: X, KeyH: T, Space: DG, KeyE: CD, KeyQ: MX };
const AT1 = { KeyF: LP, KeyG: LK, KeyR: HP, KeyT: HK, KeyV: S, KeyB: SH, KeyY: X, KeyC: T, Space: DG, KeyE: CD, KeyQ: MX };
const AT2 = { KeyJ: LP, KeyK: LK, KeyU: HP, KeyI: HK, KeyL: S, Semicolon: SH, KeyO: X, KeyH: T, KeyM: DG, KeyP: CD, KeyN: MX, Numpad1: LP, Numpad2: LK, Numpad4: HP, Numpad5: HK, Numpad3: S, Numpad0: SH, Numpad6: X, Numpad7: DG, Numpad8: T, Numpad9: CD, NumpadAdd: MX };
const PAD = { 0: LK, 1: HK, 2: LP, 3: HP, 4: T, 5: S, 6: SH, 7: X, 10: MX, 11: DG, 12: U, 13: D, 14: L, 15: R }, PADN = { 0: 'A', 1: 'B', 2: 'X', 3: 'Y', 4: 'LB', 5: 'RB', 6: 'LT', 7: 'RT', 10: 'L3', 11: 'R3' };
G.KEYS = { MV1, MV2, ONE, AT1, AT2, PAD, PADN };
// 這個人用哪幾張表。單人：WASD 或方向鍵都能走；雙人：一人一邊
G.keyMaps = (two, i) => two ? (i ? [MV2, AT2] : [MV1, AT1]) : [MV1, MV2, ONE];
const PAIR = { T: ['LP', 'LK'], DG: ['LP', 'LK'], CD: ['HP', 'HK'], MX: ['LK', 'HP'] }, BIT = { LP, LK, HP, HK, S, SH, X, T, DG, CD, MX, L, R, U, D }, find = (maps, b) => { for (const m of maps) for (const k in m) if (m[k] === b) return k; return null; };
const DIR = { 1: L | D, 2: D, 3: R | D, 4: L, 6: R, 7: L | U, 8: U, 9: R | U }, MIR = { 1: 3, 2: 2, 3: 1, 4: 6, 6: 4, 7: 9, 8: 8, 9: 7 };
G.dirBits = n => DIR[n] || 0;
// 一個提示是一串 token：{ k 鍵盤碼 }、{ p 手把鍵 }、{ d 螢幕上的方向 1 到 9 }、{ t 觸控按鈕 }、{ m: 手 1 腳 0 }（任何一顆手或腳）、{ w 連接字 }、{ and: 1 } 同時按
// c：{ two, i, src: 'kb'|'pad'|'touch', easy: 有沒有必殺和大招的觸控鈕, face: 面向 1 或 -1 }
const button = (c, name) => {
  if (c.src === 'touch') return name === 'CD' ? [{ t: 'HP' }, { and: 1 }, { t: 'HK' }] : [{ t: name }];
  if (c.src === 'pad') { for (const n in PADN) if (PAD[n] === BIT[name]) return [{ p: PADN[n] }]; return []; }
  const k = find(G.keyMaps(c.two, c.i), BIT[name]); if (k) return [{ k }];
  const q = PAIR[name]; return q && name !== 'T' ? [...button(c, q[0]), { and: 1 }, ...button(c, q[1])] : [];
};
const dir = (c, n) => { // n 用面向右邊寫，這裡換成螢幕上的方向
  const s = c.face < 0 ? MIR[n] : n; if (c.src !== 'kb') return [{ d: s }];
  const O = []; for (const b of [D, U, L, R]) if (DIR[s] & b) O.push({ k: find(G.keyMaps(c.two, c.i), b) }); return O;
};
// a：LP LK HP HK S SH X T，fwd back up down block low dash；必殺寫 { id, hv }，加 classic 是用轉的
G.prompt = (a, c) => {
  if (typeof a === 'string') switch (a) {
    case 'fwd': return dir(c, 6); case 'back': case 'block': return dir(c, 4); case 'up': return dir(c, 8); case 'down': return dir(c, 2);
    case 'low': return c.src === 'kb' ? [...dir(c, 2), { and: 1 }, ...dir(c, 4)] : dir(c, 1); case 'dash': return [...dir(c, 6), ...dir(c, 6)]; case 'bdash': return [...dir(c, 4), ...dir(c, 4)];
    case 'X': if (c.src === 'touch' && !c.easy) break; return button(c, 'X');
    default: return button(c, a);
  }
  if (a.art) return a.art[0] === '6' ? [...dir(c, 6), { and: 1 }, ...button(c, a.art.slice(1, 3))] : button(c, a.art.slice(0, 2));
  const F = G.FT[c.key], ch = G.CH[c.key], id = a === 'X' ? 'X' : a.id, m = F.list.find(q => q.id === id), easy = c.src !== 'touch' || c.easy;
  if (easy && !a.classic) { if (id === 'X') return button(c, 'X'); const b = button(c, a.hv ? 'SH' : 'S'); if (m.air) return b; const i = ch.bot.indexOf(id); if (i >= 0) return i ? [...dir(c, [0, 2, 6, 4, 1][i]), { and: 1 }, ...b] : b; }
  return [...[...m.m].map(n => ({ d: +(c.face < 0 ? MIR[n] : n) })), { w: '＋' }, { m: m.b === '手' ? 1 : 0, hv: a.hv ? 1 : 0 }];
};
if (typeof module !== 'undefined') module.exports = G;
})(typeof globalThis !== 'undefined' ? globalThis : this);

// 手繪的特效圖和場地圖：img/hd/fx.webp（九個人各一列，一列四格）、arena-wall.webp、arena-mid.webp。讀完標題畫面才開始載，載不到就照樣用程式畫的那一套
(function (root) {
const G = root.G, V = G.View.prototype, FX = { w: 256, h: 228, row: { mech: 0, kohane: 1, celia: 2, yan: 3, mina: 4, wuchen: 5, vesper: 6, lio: 7, tao: 8 } };
const HAVE = []; // 已經有的圖，由 test/pack-art.cjs 改寫；沒列在這裡的就不去載
G.loadArt = async get => { const one = async f => { if (!HAVE.includes(f)) return null; try { return await get('img/hd/' + f + '.webp'); } catch (e) { return null; } }, [fx, wall, mid] = await Promise.all(['fx', 'arena-wall', 'arena-mid'].map(one)); if (fx) FX.img = fx; if (wall && mid) G.arena = { wall, mid }; return !!(fx && wall && mid); };
G.fxArt = (key, i) => FX.img && FX.row[key] != null ? [FX.img, i * FX.w, FX.row[key] * FX.h, FX.w, FX.h] : null;
// 四張圖照順序播，不拉長也不淡入淡出；最後一張本來就是散掉的碎片
G.PART.draw.art = (x, q, u) => { const a = G.fxArt(q.id, Math.min(3, u * 4 | 0)); if (!a) return; const h = q.r, w = h * FX.w / FX.h; x.globalAlpha = 1; x.save(); x.translate(q.x, q.y); x.rotate(q.a || 0); x.scale(q.d || 1, -1); x.drawImage(...a, -w / 2, -h / 2, w, h); x.restore(); };
// 重擊以上才出現；大小照力道，放在拳腳碰到的地方
const boom = V.boom; V.boom = function (f, x, y, d, p) { boom.call(this, f, x, y, d, p); if (p < 2 || !G.fxArt(f.key, 0)) return; const L = this.m1; for (let i = L.length - 1; i >= 0; i--) if (L[i].k === 'pop') { L[i].r *= .6; break; } this.put({ k: 'art', id: f.key, x: x + d * 14, y, d, r: [0, 0, 150, 186, 250][p], life: [0, 0, 14, 17, 22][p] }); };
// 場地：圖到了才換掉程式畫的牆和管線，三個時段重新染色
const P = G.Shop.prototype, draw = P.draw; P.draw = function (x, cam, t) { if (G.arena && this.ar !== G.arena) { this.ar = G.arena; const n = this.tn || 0, fit = (im, w, h) => { const c = G.mk(w, h); c.getContext('2d').drawImage(im, 0, 0, w, h); return c; }; this.src = { wall: fit(G.arena.wall, 1900, 640), mid: fit(G.arena.mid, 2100, 560), floor: (this.src || this).floor }; this.tones = null; this.tn = -1; this.tone(n); } return draw.call(this, x, cam, t); };
if (typeof module !== 'undefined') module.exports = G;
})(typeof globalThis !== 'undefined' ? globalThis : this);

// 每個角色自己的機制接在這裡：資源、截招、霸體、取消。規則層只多這幾個接口，角色內容寫在 fighters/kits.js。
// 資源共用一句話：輕的必殺不花，重的必殺有資源就花一格變強（招式資料名稱加 P，例如 s1P）。
(function (root) {
const G = root.G, P = G.Duel.prototype, { L, R, U, D, LP, LK, HP, HK, S, SH } = G.B4, FREE = ['hit', 'launch', 'cine', 'thrown', 'block', 'down', 'wake'], kit = f => f.c.kit;
const start = P.startRound, begin = P.begin, act = P.tryAct, upd = P.update, app = P.apply, hs = P.hash, end = P.comboEnd;
G.HOLD = LP | LK | HP | HK | S | SH;
P.startRound = function () { start.call(this); for (const f of this.f) { f.res = 0; f.held = 0; f.mv1 = null; f.mc = false; f.last = ''; f.got = null; f.rest = 0; } };
// 拿資源：同一招最多拿一次
P.gain = function (f, n) { const k = kit(f); if (!k || !k.res || f.got === f.move && f.move) return false; f.got = f.move; const r = f.res; f.res = Math.min(k.res.max, f.res + (n || 1)); if (f.res > r) this.ev('gain', { i: f.i, n: f.res }); return f.res > r; };
P.spend = function (f) { if (!(f.res > 0)) return false; f.res--; this.ev('spend', { i: f.i, n: f.res }); return true; };
P.lose = function (f) { if (f.res) { f.res = 0; this.ev('lose', { i: f.i }); } };
P.begin = function (f, id, b) {
  f.held = 0; begin.call(this, f, id, b); const m = f.move, X = f.c.moves[id + 'P']; m.up = false; if (m.hv && X && f.res > 0) { this.spend(f); f.move = { d: X, id, hv: true, up: true }; f.crouch = !!X.crouch; } const k = kit(f); if (k && k.begin) k.begin(this, f);
};
P.tryAct = function (f, from) { const k = kit(f); if (from && k && k.follow && k.follow(this, f, from)) return true; return act.call(this, f, from); };
P.update = function (f) {
  if (f.mv1 && f.move !== f.mv1) { const k = kit(f); if (!f.mc && k && k.whiff && !FREE.includes(f.st) && f.mv1.d.hits.length) k.whiff(this, f, f.mv1); f.mv1 = null; }
  upd.call(this, f); const k = kit(f); if (k && k.tick) k.tick(this, f); if (f.st === 'atk' && f.move) { f.mv1 = f.move; f.mc = f.contact; }
};
// 站著揮空：動作做完、還沒能動之前就結算，不會先閃一格可以動
const atk = P.atk; P.atk = function (f, v) { const m = f.move, k = kit(f); if (k && k.whiff && m && !f.contact && !f.air && m.d.hits.length && !m.d.air && !m.d.rise && f.t >= m.d.len) { f.mv1 = null; k.whiff(this, f, m); if (f.st !== 'atk') return; } atk.call(this, f, v); };
P.apply = function (f, v, h, x, y, ent) {
  const m = v.st === 'atk' && v.move && v.move.d, win = q => q && v.t >= q[0] && v.t <= q[1];
  if (m && win(m.hop) && h.lv === 'low') return null; // 跳過掃腿
  // 截招：對手的拳腳真的碰到才算；下段、摔、飛行道具截不到
  if (m && win(m.parry) && !v.air && !ent && h.lv !== 'low' && f.st === 'atk') { this.gain(v, 1); this.stop = Math.max(this.stop, 11); v.inv = Math.max(v.inv, 9); v.t = m.answer; v.hitMask = 0; f.vx = 0; this.ev('parry', { i: v.i, x, y }); return null; }
  const r = app.call(this, f, v, h, x, y, ent), a = kit(f), b = kit(v); if (r === 'hit' && b && b.hurt) b.hurt(this, v); if ((r === 'hit' || r === 'block') && a && a.land) a.land(this, f, v, h, r, ent); if (r === 'hit' && h.pull) { v.vx = -Math.sign(v.x - f.x || f.face) * h.pull; if (!v.air) v.stun = Math.max(v.stun, 26); } return r;
};
P.comboEnd = function (v) { end.call(this, v); const f = this.f[1 - v.i], k = kit(f); if (k && k.ended) k.ended(this, f); };
P.hash = function () { let h = hs.call(this); for (const f of this.f) h = Math.imul(h ^ (f.res | 0) + (f.held | 0) * 7 + (f.rest | 0) * 131, 16777619) >>> 0; return h; };
// 蓄力：按著不放就停在第 at 格，最多 max 格；中間被打到一樣會斷
G.charge = (s, f, t, at, max, each) => { if (t !== at || f.held >= max || !(f.inp & G.HOLD)) return false; f.held++; f.t = at - 1; if (each) each(f.held); return true; };
if (typeof module !== 'undefined') module.exports = G;
})(typeof globalThis !== 'undefined' ? globalThis : this);

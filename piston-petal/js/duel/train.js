// 教學和練習：木人、關卡、連段分析。只讀規則、只送按鍵，不改正式對戰。瀏覽器和 Node 測試共用。
(function (root) {
const G = root.G, { L, R, U, D, LP, LK, HP, HK, T } = G.B4, WALL = G.RULES.WALL, METER = G.RULES.METER, FREE = ['idle', 'walkF', 'walkB', 'crouch', 'air', 'land', 'dash', 'bdash', 'jsq'];
const DP = G.Duel.prototype, clamp = (v, a, b) => v < a ? a : v > b ? b : v, away = f => f.face > 0 ? L : R, toward = f => f.face > 0 ? R : L;
// 兩個人回到指定的距離。corner：1 把對手放在右邊牆角，-1 左邊
DP.place = function (d, corner, mine) { // mine：背靠牆的是自己
  if (!this.o.training) return false; const m = this.f.map(f => f.meter), S = corner ? corner : 1, v = corner ? mine ? S * (d - WALL) : S * WALL : d / 2, a = v - S * d; this.superOn = null; this.discharge = null;
  this.startRound(); this.f[0].x = clamp(a, -WALL, WALL); this.f[1].x = clamp(v, -WALL, WALL); this.f[0].face = S; this.f[1].face = -S; this.f.forEach((f, i) => { f.meter = m[i]; f.side = f.face; }); this.placed = this.frame; return true;
};
// 練習時血和氣各自可以關掉：o.infHp === false 就不補血
const tr = DP.train; DP.train = function () { if (this.o.infHp === false) { for (const f of this.f) { if (this.o.infMeter) f.meter = METER; if (f.hp < 1) f.hp = 1; } return; } tr.call(this); };
// 對手的攻擊快要碰到人了嗎（木人用，擋招一樣走正常規則）
const danger = (s, me, op) => op.sup || s.ents.some(e => e.o === op.i && !e.dead) || op.st === 'atk' && op.move && op.move.d.hits.some(h => op.t >= h.f[0] - 4 && op.t <= h.f[1] + 1) || me.st === 'block';
class Dummy {
  constructor(sim, i, mode, lv) { this.s = sim; this.i = i; this.set(mode || 'idle', lv); }
  set(m, lv) { this.mode = m; this.lv = lv || 0; this.ai = m === 'cpu' ? new G.DuelAI(this.s, this.i, this.lv) : null; }
  next() {
    const s = this.s, me = s.f[this.i], op = s.f[1 - this.i], g = danger(s, me, op) ? away(me) : 0;
    switch (this.mode) { case 'stand': return g; case 'crouch': return D | g; case 'jump': return ['idle', 'crouch'].includes(me.st) && s.frame % 50 < 4 ? U : 0; case 'cpu': return this.ai.next(); }
    return 0;
  }
}
G.Dummy = Dummy; G.DUMMY = ['idle', 'stand', 'crouch', 'jump', 'cpu'];
// ---------- 教學：做到才往下 ----------
const STEPS = [
  { k: 'walk', at: 560, done: d => Math.abs(d.s.f[0].x - d.s.f[1].x) < 170 },
  { k: 'light', at: 150, parts: ['LP', 'LK'], see: (d, e) => { const a = d.s.f[0]; if (e.type === 'hit' && e.i === 1 && a.move) { const m = a.move.id.match(/(LP|LK)\d?$/); if (m) d.part(m[1]); } } },
  { k: 'spec', at: 170, see: (d, e) => { if (e.type === 'cast' && e.i === 0) d.cast = 1; if (d.cast && (e.type === 'hit' || e.type === 'block') && e.i === 1 && (e.special || e.ent)) d.pass(); } },
  { k: 'high', at: 0, attack: 'high', see: (d, e) => { if (e.i !== 0) return; if (e.type === 'block' && d.s.f[1].air) d.pass(); else if (e.type === 'hit') d.miss(); } },
  { k: 'low', at: 170, attack: 'low', see: (d, e) => { if (e.i !== 0) return; if (e.type === 'block' && d.s.f[0].crouch) d.pass(); else if (e.type === 'hit') d.miss(); } },
  { k: 'roll', at: 150, see: (d, e) => { if (e.type === 'roll' && e.i === 0) d.cast = d.s.f[0].x < d.s.f[1].x ? 1 : -1; }, done: d => d.cast && (d.s.f[0].x < d.s.f[1].x ? 1 : -1) !== d.cast && d.s.f[0].st !== 'jsq' && !d.s.f[0].air },
  { k: 'sup', at: 230, meter: METER, see: (d, e) => { if (e.type === 'superhit' && e.i === 1) d.pass(); else if (e.type === 'superend' && e.miss) d.miss(); } },
  { k: 'max', at: 200, stock: 1, see: (d, e) => { if (e.type === 'max' && e.i === 0) d.pass(); } }
];
class Drill {
  constructor(sim) { this.s = sim; this.steps = STEPS; this.n = STEPS.length; this.i = 0; this.over = false; this.setup(); }
  get k() { return this.over ? 'done' : this.steps[this.i].k; }
  setup() { const q = this.steps[this.i], b = this.s.f[1]; this.ok = 0; this.fail = 0; this.cast = 0; this.got = {}; this.t = 0; this.hitK = 0; const reach = b.c.jx * 2 * b.c.jump / G.RULES.GRAV; this.dist = q.at || clamp(reach * .92 + 66, 240, 520); this.s.f[0].meter = q.meter || 0; this.s.f[1].meter = 0; this.s.f[0].stk = q.stock || 0; this.s.f[1].stk = 0; this.stand(); this.dirty = 1; }
  stand() { this.s.place(this.dist, this.steps[this.i].attack === 'high' ? 1 : 0, 1); } // 練站著擋的時候背靠牆，往後拉才不會走出對手踢得到的範圍
  part(p) { if (!this.got[p]) { this.got[p] = 1; this.dirty = 1; } if (this.steps[this.i].parts.every(q => this.got[q])) this.pass(); }
  pass() { if (!this.ok && !this.over) { this.ok = 1; this.dirty = 1; } }
  miss() { if (!this.ok) { this.fail++; this.cast = 0; this.dirty = 1; } }
  restart() { this.i = 0; this.over = false; this.setup(); }
  again() { if (!this.over) this.setup(); }
  // 木人的按鍵：只有練防守那兩關會出手，而且出手前會先停一下
  next() {
    const q = this.steps[this.i], s = this.s, me = s.f[1], op = s.f[0], t = this.t; if (this.over || this.ok || !q.attack) return 0;
    if (q.attack === 'low') return t % 110 < 78 ? 0 : t % 110 < 80 ? D : t % 110 < 82 ? D | HK : D;
    if (t < 70) return 0; if (t < 76) return U | toward(me); if (me.air && me.vy < 0 && !this.hitK) { const n = me.c.moves.jHK.su + 1; if (me.y + me.vy * n - G.RULES.GRAV * n * n / 2 < 62) { this.hitK = 1; return HK; } } // 算好落地前踢到，站著蹲著都碰得到 return 0;
  }
  tick(E) {
    if (this.over) return; const s = this.s, q = this.steps[this.i], [a, b] = s.f; if (!s.stop && !s.flash) this.t++; if (q.meter && !s.superOn && !this.ok) a.meter = q.meter; if (!q.meter) a.meter = Math.min(a.meter, METER - 1); if (q.stock && !a.mx && !this.ok) a.stk = q.stock;
    if (!this.ok) { if (q.done && q.done(this)) this.pass(); if (q.see) for (const e of E) q.see(this, e); }
    const calm = f => ['idle', 'walkF', 'walkB', 'crouch'].includes(f.st) && !f.air;
    if (this.ok) { this.ok++; if (this.ok > 50 && !s.superOn && !s.flash && calm(a) && calm(b)) { if (++this.i >= this.n) { this.over = true; this.i = this.n - 1; this.dirty = 1; } else this.setup(); } return; }
    if (q.attack === 'high' && this.t > 150 && calm(a) && calm(b) || q.attack === 'low' && this.t % 110 === 60 && calm(a) && calm(b) && Math.abs(Math.abs(a.x - b.x) - this.dist) > 30) { this.stand(); this.hitK = 0; this.t = 0; }
    if (q.k === 'sup' && !s.superOn && calm(a) && calm(b) && Math.abs(a.x - b.x) > 420) this.stand();
  }
}
G.Drill = Drill; G.DRILL = STEPS.map(q => q.k);
// ---------- 練習時的分析：輸入紀錄、招式格數、連段是真的還是有空隙 ----------
const NAMES = d => { const h = d.hits || []; if (!h.length) return { su: d.su, ac: 0, re: d.len - d.su }; const a = Math.min(...h.map(q => q.f[0])), b = Math.max(...h.map(q => q.f[1])); return { su: a - 1, ac: b - a + 1, re: Math.max(0, d.len - b) }; };
G.moveFrames = NAMES;
class Lab {
  constructor(sim) { this.s = sim; this.reset(); }
  reset() { this.log = []; this.move = null; this.combo = null; this.free = 999; this.adv = null; this.wait = null; this.froze = false; }
  tick(inp, E) {
    const s = this.s, [a, b] = s.f, last = this.log[this.log.length - 1], bits = inp & 32767, run = !this.froze; this.froze = s.stop > 0 || !!s.flash;
    if (last && last.m === bits) last.n = Math.min(999, last.n + 1); else { this.log.push({ m: bits, n: 1 }); if (this.log.length > 14) this.log.shift(); }
    const stun = ['hit', 'launch', 'block', 'cine', 'thrown', 'down', 'wake'].includes(b.st), hits = E.filter(e => (e.type === 'hit' || e.type === 'stick') && e.i === 1), blk = E.filter(e => e.type === 'block' && e.i === 1);
    for (const e of E) { if (e.i !== 0) continue; if (e.type === 'swing' && e.id === 'T') this.move = { id: 'T', su: 4, ac: 1, re: 26 }; else if ((e.type === 'swing' || e.type === 'cast') && a.move) this.move = Object.assign({ id: a.move.id, hv: a.move.hv, kind: a.move.d.kind }, NAMES(a.move.d)); else if (e.type === 'super') { const q = a.c.sup; this.move = { id: 'X', su: q.at - 1, ac: 3, re: Math.max(0, q.lock - q.at - 2) }; } }
    for (const e of hits) {
      const n = e.n || 1, C = this.combo, dmg = b.comboDmg, scale = G.comboScale(n - 1);
      if (n > 1 && C && !C.end) Object.assign(C, { n, dmg, scale }); else if (C && C.end && this.free <= 40) this.combo = { n, dmg, scale, gap: this.free, seq: C.seq + 1 }; else this.combo = { n, dmg, scale, gap: 0, seq: 1 };
    }
    for (const e of blk) if (this.free > 0 && this.free <= 40) this.blockGap = this.free; else this.blockGap = 0;
    if (this.combo && !['hit', 'launch', 'cine', 'thrown'].includes(b.st)) this.combo.end = 1;
    if (stun) this.free = 0; else if (run) this.free++;
    // 打完之後誰先能動：正的是自己先
    if (hits.length || blk.length) { this.wait = { a: null, b: null, t: 0, blk: !!blk.length }; }
    if (this.wait && run && !hits.length && !blk.length) { const w = this.wait; w.t++; if (w.a == null && FREE.includes(a.st) && !(a.st === 'land' && a.t < a.landT)) w.a = w.t; if (w.b == null && FREE.includes(b.st)) w.b = w.t; if (w.a != null && w.b != null) { this.adv = { v: w.b - w.a, blk: w.blk }; this.wait = null; } else if (w.t > 200) this.wait = null; }
  }
}
G.Lab = Lab;
const SC = [1, 1, .9, .8, .7, .6, .5, .45, .4, .35, .3]; G.comboScale = n => SC[clamp(n, 0, SC.length - 1)]; // 跟 sim.js 的 SCALE 一樣，test/train.cjs 會核對
// 判定框：受擊、攻擊、推擠。回傳世界座標，畫的人自己決定怎麼畫
G.boxes = sim => { const O = []; for (const f of sim.f) { const h = sim.hurtBox(f); if (h && !(f.inv > 0)) O.push({ k: 'hurt', i: f.i, ...h }); else if (h) O.push({ k: 'inv', i: f.i, ...h }); if (!f.ghost && !f.sup && !['down', 'launch', 'thrown', 'cine'].includes(f.st)) O.push({ k: 'push', i: f.i, x0: f.x - f.c.w, x1: f.x + f.c.w, y0: f.y, y1: f.y + 105 }); for (const q of sim.hitBoxes(f)) O.push({ k: 'hit', i: f.i, ...q.box }); const p = f.sup, d = f.c.sup; if (p && d.box && p.t >= d.at && p.t < d.at + 3) O.push({ k: 'hit', i: f.i, ...sim.world({ x: p.x0, y: 0, face: f.face }, d.box) }); } for (const e of sim.ents) if (!e.dead && e.w && e.h) O.push({ k: 'hit', i: e.o, x0: e.x - e.w, x1: e.x + e.w, y0: e.y - e.h, y1: e.y + e.h }); return O; };
G.drawBoxes = (v, sim) => { const x = v.x, q = v.q, C = { hurt: ['#38d27a', 0], inv: ['#f4f4f4', 6], push: ['#4aa8ff', 14], hit: ['#ff3b30', 0] }; x.setTransform(q, 0, 0, q, 0, 0); for (const b of G.boxes(sim)) { const [X0, Y0] = v.scr(b.x0, b.y1), [X1, Y1] = v.scr(b.x1, b.y0), [c, dash] = C[b.k]; x.globalAlpha = b.k === 'hit' ? .42 : .12; x.fillStyle = c; x.fillRect(X0, Y0, X1 - X0, Y1 - Y0); x.globalAlpha = 1; x.strokeStyle = c; x.lineWidth = b.k === 'hit' ? 4 : 2.5; x.setLineDash(dash ? [dash, dash * .6] : []); x.strokeRect(X0, Y0, X1 - X0, Y1 - Y0); if (b.k === 'hit') { x.lineWidth = 1.5; x.beginPath(); x.moveTo(X0, Y0); x.lineTo(X1, Y1); x.moveTo(X1, Y0); x.lineTo(X0, Y1); x.stroke(); } } x.setLineDash([]);
  // 手腳接點：圓是手、方是腳，實心是前面那隻
  if (v.pose) for (const f of sim.f) { const p = v.pose[f.i]; if (!p) continue; for (const k of ['B', 'b', 'F', 'f']) { if (!p[k]) continue; const [X, Y] = v.scr(f.x + p[k][0] * f.face, f.y + p[k][1]), s = 7; x.lineWidth = 3; x.strokeStyle = '#1a0f22'; x.fillStyle = '#ffd84a'; x.beginPath(); if (k === 'F' || k === 'B') x.arc(X, Y, s, 0, 7); else x.rect(X - s, Y - s, s * 2, s * 2); if (k === 'F' || k === 'f') x.fill(); else { x.fillStyle = 'rgba(255,216,74,.25)'; x.fill(); } x.stroke(); } } };
// 玩家照著打的進度：每一招都要打中，而且中間沒有斷
G.Route = class {
  constructor(sim, i, steps) { this.s = sim; this.i = i; this.steps = steps; this.n = 0; this.done = 0; this.mv = null; this.dirty = 1; }
  tick(E) { const f = this.s.f[this.i], v = this.s.f[1 - this.i], step = () => { this.n++; this.dirty = 1; if (this.n >= this.steps.length) { this.done++; this.n = 0; this.ok = 90; } }; if (this.ok > 0 && --this.ok === 0) this.dirty = 1;
    for (const e of E) { if (e.type === 'comboend' && e.i === this.i) { if (this.n) { this.n = 0; this.dirty = 1; } this.mv = null; } else if (e.type === 'dash' && e.wind && e.i === this.i && this.steps[this.n] === 'dash') step(); else if (e.type === 'max' && e.i === this.i && this.steps[this.n] === 'MX') step(); else if (e.type === 'superhit' && e.i === 1 - this.i) { if (this.steps[this.n] === 'X') step(); } else if (e.type === 'hit' && e.i === 1 - this.i && !e.ent && f.move && f.move !== this.mv) { this.mv = f.move; const id = f.move.d.kind === 'S' ? f.move.id + (f.move.hv ? 'H' : '') : f.move.id.replace(/^n/, '').replace(/2$/, m => this.steps[this.n] === f.move.id ? m : ''); if (v.combo < 2 && this.n) this.n = 0; if (id === this.steps[this.n]) step(); else if (this.n) { this.n = 0; if (id === this.steps[0] && v.combo < 2) step(); this.dirty = 1; } } } }
};
// 連段表上的一步要按什麼
G.stepPrompt = (id, c) => id === 'X' ? G.prompt('X', c).length ? G.prompt('X', c) : G.prompt({ id: 'X' }, c) : id === 'dash' ? G.prompt('dash', c) : /^s\d|^as/.test(id) ? G.prompt({ id: id.replace('H', ''), hv: /H$/.test(id) }, c) : [...(id[0] === 'c' ? [...G.prompt('down', c), { and: 1 }] : id[0] === '6' ? [...G.prompt('fwd', c), { and: 1 }] : []), ...G.prompt(id.replace(/^[cj6]/, '').replace(/2$/, ''), c)];
// ---------- 連段示範 ----------
// 照角色的連段表自己出手：打中了才按下一招，用的是一般玩家按得出來的鍵
G.Demo = class {
  constructor(sim, i, steps) { this.s = sim; this.i = i; this.steps = steps; this.n = 0; this.q = []; this.mv = null; this.wait = 6; this.over = false; }
  keys(id, f) { const B = G.B4, fw = f.face > 0 ? B.R : B.L, bk = f.face > 0 ? B.L : B.R, hv = /^(s\d|as)H$/.test(id), b = id.replace(/H$/, m => hv ? '' : m), nm = id.replace(/2$/, ''); if (id === 'X') return [B.X, B.X]; if (id === 'dash') return [fw, 0, fw, fw]; if (id === 'MX') return [B.MX, B.MX]; if (/^s\d$|^as$/.test(b)) { const k = f.c.bot.indexOf(b), d = b === 'as' ? 0 : [0, B.D, fw, bk, B.D | bk][k]; return [d | (hv ? B.SH : B.S), d | (hv ? B.SH : B.S)]; } return [(id[0] === 'c' ? B.D : id[0] === '6' ? fw : 0) | B[nm.replace(/^[cj6]/, '')], id[0] === 'c' ? B.D : 0]; }
  next() {
    const f = this.s.f[this.i], v = this.s.f[1 - this.i], fw = f.face > 0 ? G.B4.R : G.B4.L; if (this.q.length) return this.q.shift(); if (this.over) return 0; if (this.s.flash) return 0;
    const id = this.steps[this.n]; if (!id) { this.over = true; return 0; } const go = () => { this.n++; this.mv = f.move; this.q = this.keys(id, f); return this.q.shift(); };
    if (!this.n) { if (this.wait-- > 0) return 0; return Math.abs(v.x - f.x) > 128 ? fw : go(); }
    if (f.move && f.move !== this.mv) { const H = f.move.d.hits; if (f.hitConf && (f.move.d.kind !== 'S' || f.hitMask === (1 << H.length) - 1 || id === 'X' && f.t >= H[H.length - 1].f[0])) return go(); return 0; }
    if (f.st === 'dash' && f.t > 2 || f.st === 'idle' && this.steps[this.n - 1] === 'dash' || f.st === 'idle' && this.steps[this.n - 1] === 'MX') return go(); if (f.st === 'idle' && ++this.idle > 50) this.over = true; return 0;
  }
};
if (typeof module !== 'undefined') module.exports = G;
})(typeof globalThis !== 'undefined' ? globalThis : this);

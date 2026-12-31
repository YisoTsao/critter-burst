// 系統層：小跳和大跳、跑步、閃身、吹飛、三條氣、MAX 模式、防禦取消、防禦條、受身。只管規則，不碰畫面。
// 每一樣都有代價：閃身會被摔、吹飛被擋會虧、MAX 花一條氣還有時間、縮著不動防禦條會見底。
(function (root) {
const G = root.G, P = G.Duel.prototype, B = G.B4, { L, R, U, D } = B, WALL = G.RULES.WALL, METER = G.RULES.METER, GRAV = G.RULES.GRAV, clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const F = G.FLOW = {
  stocks: 3, gain: 1.55,           // 氣有幾條、比原本多賺多少
  hop: 12.4, hopX: 1.16, hopWin: 3, supX: 1.5, supY: 1.05, // 小跳高度和距離、離地後幾格內放開也算小跳、大跳
  roll: 26, rollInv: 19, rollV: 13.5, tech: 17, // 閃身總長、無敵到第幾格、速度；受身長度
  max: 600, free: 105,             // MAX 多久、自由取消一次扣多少
  guard: 100, regen: .3, rest: 50, crush: 56 // 防禦條、每格回多少、多久沒擋才開始回、被打破停多久
};
const start = P.startRound, step = P.step, upd = P.update, app = P.apply, neu = P.neutral, go = P.startSuper, sup = P.superStep, phy = P.physics, can = P.canThrow, thr = P.doThrow, hurt = P.hurt, beg = P.begin, train = P.train, place = P.place;
P.startRound = function () { const keep = this.f.map(f => f.stk); start.call(this); this.f.forEach((f, i) => Object.assign(f, { stk: keep[i] == null ? (this.o.stock == null ? 0 : this.o.stock) : keep[i], mx: 0, grd: F.guard, gt: 999, hop: 0, sj: 0, run: 0, rd: 0, gc: 0, hard: 0, uk: 0, wire: 0, m0: f.meter, xc: 1 })); };
if (place) P.place = function (...a) { const k = this.f.map(f => [f.stk, f.meter]), r = place.apply(this, a); this.f.forEach((f, i) => { f.stk = k[i][0]; f.m0 = f.meter; }); return r; };
// ---------- 氣：f.stk 是滿的有幾條，f.meter 是正在存的那一條 ----------
const bars = f => (f.stk | 0) + (f.meter >= METER ? 1 : 0), pay = (f, n) => { while (n-- > 0) { if (f.meter >= METER && !(f.stk > 0)) f.meter = f.m0 = 0; else if (f.stk > 0) f.stk--; } };
P.bars = bars; P.payBars = pay;
// 從必殺取消成大招要多花一條；MAX 的時候不用
P.hasX = function (f, from) { if (f.mx > 0) return true; f.xc = from && from.d.kind === 'S' ? 2 : 1; return bars(f) >= f.xc; };
P.payX = function (f) { if (f.mx > 0) { f.xmax = bars(f) >= 1; if (f.xmax) pay(f, 1); f.mx = 0; this.ev('maxend', { i: f.i }); } else { f.xmax = false; pay(f, f.xc || 1); } f.xc = 1; };
P.startSuper = function (f) { const m = f.move, s = m && m.d.kind === 'S' && f.contact; go.call(this, f); f.sup.mx = f.xmax ? 1 : 0; f.sup.k = 0; if (f.sup.mx || s) this.ev('supcancel', { i: f.i, mx: f.sup.mx }); };
P.train = function () { train.call(this); if (this.o.infMeter) for (const f of this.f) { f.stk = F.stocks; } };
P.step = function (a, b) {
  step.call(this, a, b);
  for (const f of this.f) { const d = f.meter - (f.m0 == null ? f.meter : f.m0); if (f.mx > 0 && d > 0) f.meter = f.m0; else if (d > 0 && !this.o.infMeter) f.meter += d * (F.gain - 1); if (f.meter >= METER && !this.o.infMeter && !(this.o.training && f.stk === 0 && f.meter === METER)) { if (f.stk < F.stocks) { f.stk++; f.meter = Math.min(METER - 1, f.meter - METER); this.ev('stock', { i: f.i, n: f.stk }); } else f.meter = METER - .1; } f.m0 = f.meter; }
};
// ---------- 自由的時候、或打中想取消的時候 ----------
P.goRoll = function (f, dir, o) { o = o || {}; f.move = null; f.contact = false; f.used = {}; f.air = false; f.y = 0; f.vy = 0; this.faceUp(f); this.set(f, 'roll'); f.rd = dir; f.gc = o.gc ? 1 : 0; f.uk = o.uk ? 1 : 0; f.vx = 0; f.ghost = true; f.crouch = true; f.inv = Math.max(f.inv, 1); this.ev('roll', { i: f.i, x: f.x, d: dir * f.face, gc: f.gc, uk: f.uk }); };
P.goMax = function (f, n) { pay(f, n); f.mx = F.max; f.move = null; f.contact = false; f.used = {}; this.set(f, 'maxon'); f.vx *= .2; this.stop = Math.max(this.stop, 14); this.ev('max', { i: f.i, x: f.x, y: f.y + 110, q: n > 1 }); };
P.flow = function (f, from) {
  const b = this.fresh(f), m = from && from.d, air = f.air; if (!b) return false; const N = m && m.kind !== 'S', v = this.f[1 - f.i];
  switch (b.c) {
    case 'G': if (air || m && (!N || m.nc && !from.cx)) return false; f.buf = null; this.goRoll(f, b.h); return true;
    case 'T': if (air || m || !f.c.moves.CD || Math.abs(v.x - f.x) < 104 + f.c.w + 60) return false; // 離太遠抓不到：同一顆鍵改成吹飛
    // falls through
    case 'C': { const id = air ? 'jCD' : 'CD'; if (!f.c.moves[id] || m && m.kind !== 'A' || air && f.used.jCD) return false; f.buf = null; this.begin(f, id); if (m) f.move.cx = 1; return true; }
    case 'M': { if (air || f.mx > 0 || m && !N) return false; const n = m ? 2 : 1; if (bars(f) < n) { f.buf = null; this.ev('nometer', { i: f.i }); return false; } f.buf = null; this.goMax(f, n); return true; }
    case 'S': { // MAX 的時候，打中的必殺可以接另一招必殺
      if (!m || m.kind !== 'S' || f.mx < 1 || !f.contact || b.id === from.id && !air) return false; const d = f.c.moves[b.id]; if (!d || !!d.air !== !!air || air && f.used.airS) return false; f.buf = null; f.mx = Math.max(1, f.mx - F.free); f.fc = 1; this.begin(f, b.id, b); if (air) f.used.airS = 1; this.ev('free', { i: f.i, x: f.x, y: f.y + 100 }); return true; }
  }
  return false;
};
P.neutral = function (f) { neu.call(this, f); f.hard = 0; f.gc = 0; };
P.begin = function (f, id, b) { f.run = 0; beg.call(this, f, id, b); f.hop = f.air ? f.hop : 0; };
P.canThrow = function (f, v, r, g) { if (v.st === 'roll' && !v.gc && !v.uk) { const i = v.inv; v.inv = 0; const ok = can.call(this, f, v, r, g); v.inv = i; return ok; } return can.call(this, f, v, r, g); };
P.doThrow = function (f, v, k, d) { v.hard = 1; v.ghost = false; thr.call(this, f, v, k, d); };
P.update = function (f) {
  const st = f.st, on = this.phase === 'fight';
  if (f.mx > 0 && !f.sup && on && --f.mx <= 0) { f.mx = 0; this.ev('maxend', { i: f.i }); }
  if (f.st !== 'block' && ++f.gt > F.rest && f.grd < F.guard) f.grd = Math.min(F.guard, f.grd + F.regen);
  if (!on && (st === 'roll' || st === 'maxon')) { f.ghost = false; f.crouch = false; f.vx = 0; this.set(f, 'idle'); return; }
  if (st === 'roll') {
    f.t++; if (f.inv > 0) f.inv--; const n = f.uk ? F.tech : F.roll, k = f.t / n; f.vx = f.face * f.rd * F.rollV * (f.uk ? .8 : 1) * Math.max(0, 1 - k * k * k); if (f.t < (f.gc || f.uk ? n : F.rollInv)) f.inv = Math.max(f.inv, 1);
    if (f.t >= n) { f.ghost = false; f.crouch = false; f.vx = 0; this.neutral(f); this.set(f, 'idle'); this.idleNow(f); } return;
  }
  if (st === 'maxon') { f.t++; if (f.inv > 0) f.inv--; f.vx *= .6; if (f.t >= 4) { const u = f.used; this.neutral(f); f.used = u; this.set(f, 'idle'); this.idleNow(f); } return; }
  // 防禦取消：擋著的時候花一條氣，閃出去或把人推開
  if (st === 'block' && on) { const b = this.fresh(f); if (b && (b.c === 'G' || b.c === 'C' || b.c === 'T') && bars(f) >= 1 && f.c.moves.CD) { f.buf = null; pay(f, 1); this.ev('gcancel', { i: f.i, x: f.x, y: f.y + 110 }); if (b.c === 'G') this.goRoll(f, b.h, { gc: 1 }); else { this.begin(f, 'CD'); f.gc = 1; f.move.gc = 1; f.inv = f.move.d.su + 1; } return; } }
  // 前前按住：一直跑
  if (st === 'dash' && f.t >= 12 && on) { const fw = f.face > 0 ? R : L; if (f.inp & fw && !(f.inp & D)) { f.t = 11; f.run++; } }
  if (f.gc && st === 'atk' && f.move && f.move.gc && f.t < f.move.d.su) f.inv = Math.max(f.inv, 2);
  upd.call(this, f);
  if (f.st !== 'dash' && f.st !== 'jsq') f.run = f.st === 'air' ? f.run : 0;
  if (st !== 'jsq' && f.st === 'jsq') { f.sj = 0; for (let i = f.dirs.length - 1, n = 0; i >= 0 && n < 4; i--, n++) { const q = f.dirs[i]; if (this.frame - q.t > 12) break; if (q.d < 4) f.sj = 1; } if (st === 'crouch' || st === 'atk') f.sj = st === 'atk' ? 0 : f.sj; }
  if (st === 'jsq' && f.st === 'air' && f.t === 0) { // 離地的那一格決定跳多高
    f.hop = 0; if (!(f.inp & U) && !f.hitJ) this.toHop(f); else if (f.sj) { f.vx *= F.supX; f.vy *= F.supY; f.hop = 2; this.ev('sjump', { i: f.i, x: f.x }); }
  } else if (st === 'air' && f.st === 'air' && !f.hop && f.t <= F.hopWin && f.vy > 0 && !(f.inp & U) && !f.hitJ) this.toHop(f);
};
P.toHop = function (f) { f.hop = 1; const n = f.t; f.vy = Math.min(f.vy, F.hop - GRAV * n); f.vx *= F.hopX; this.ev('hop', { i: f.i, x: f.x }); };
const jump = P.jump; P.jump = function (f, force) { jump.call(this, f, force); f.hitJ = force ? 1 : 0; }; // 打上天之後追著跳，一定跳到最高
// 受身：被打飛落地前 14 格內按閃身（輕手＋輕腳），馬上翻起來。重摔和大招不行
P.physics = function (f) {
  const st = f.st; phy.call(this, f);
  // 反擊吹飛：飛到畫面邊就像撞到牆一樣彈回來，不用真的在牆角
  if (f.wire && f.st === 'launch') { const o = this.f[1 - f.i], w = f.wbUsed; if (w) f.wire = 0; else if (Math.abs(f.x - o.x) > 380 && (f.x - o.x) * f.vx > 0) { f.wire = 0; f.wbUsed = true; f.wall = false; f.vx *= -.42; f.vy = 11.5; this.stop = Math.max(this.stop, 8); this.ev('wire', { i: f.i, x: f.x, y: f.y + 90, s: Math.sign(f.x - o.x) }); } } else if (f.st !== 'launch') f.wire = 0;
  if (st !== 'launch' || f.st !== 'down' || f.hard || f.hp <= 0 || this.phase !== 'fight') return; const pr = f.press, near = k => pr[k] != null && this.frame - pr[k] <= 14;
  if (near(B.DG) || near(B.LP) && near(B.LK)) { this.neutral(f); f.buf = null; this.goRoll(f, -1, { uk: 1 }); this.ev('tech2', { i: f.i, x: f.x }); }
};
// ---------- 打中、擋住 ----------
P.apply = function (f, v, h, x, y, ent) {
  const mv = !ent && f.st === 'atk' && f.move, m = v.st === 'atk' && v.move && v.move.d, ctr = m && !v.contact && v.t <= m.su + m.ac;
  if (mv) {
    if (mv.cx && mv.id[0] === '6' && h.lv === 'high') h = Object.assign({}, h, { lv: 'mid' }); // 連段裡接出來的中段，蹲著也擋得住
    if (mv.gc) h = Object.assign({}, h, { dmg: h.dmg * .5, wb: false, cw: 0 });
    if (h.cw && ctr) { h = Object.assign({}, h, { wb: true, kx: 19, ky: 9.5, cwOn: 1 }); v.wbUsed = false; }
  }
  this.lastCtr = ctr; const r = app.call(this, f, v, h, x, y, ent);
  if (r === 'hit') { if (v.st === 'launch') v.wire = h.cwOn ? 1 : 0; if (h.cwOn) this.ev('cwire', { i: v.i, x, y }); if (h.hard) v.hard = 1; else if (v.st !== 'launch') v.hard = 0; }
  if (r === 'block') { v.gt = 0; const S = h.chip ? 1 : 0; v.grd -= (h.gd || (S ? 9 : (h.pow || 1) > 1 ? 11 : 4.5)) * (f.mx > 0 ? 1.4 : 1);
    if (v.grd <= 0) { v.grd = F.guard; this.set(v, 'hit'); v.stun = F.crush; v.crouch = false; v.hitHi = true; v.combo = 0; v.comboDmg = 0; v.jug = 0; this.stop = Math.max(this.stop, 13); this.ev('crush', { i: v.i, x: v.x, y: v.y + 120 }); } }
  return r;
};
P.hurt = function (f, v, d, abs) { if (!v.combo) f.fc = 0; return hurt.call(this, f, v, d * (f.mx > 0 ? 1.08 : 1) * (f.fc ? .68 : 1), abs); }; // 自由取消之後的傷害打六八折
// ---------- MAX 大招：同一套演出，傷害多兩成五，最後再炸四下 ----------
const AFTER = [7, 13, 19, 27];
P.superStep = function (f) {
  const p = f.sup, d = f.c.sup, v = this.f[1 - f.i]; if (!p.mx) return sup.call(this, f); const hp0 = v.hp, c0 = v.combo; sup.call(this, f);
  if (p.hit === 'hit' && v.combo > c0 && v.hp < hp0) { const q = (hp0 - v.hp) * .25; v.hp = Math.max(this.o.training ? 1 : 0, v.hp - q); v.comboDmg += q; }
  if (!f.sup || p.hit !== 'hit') return; const i = AFTER.indexOf(p.t - d.end); if (i >= 0 && v.st === 'launch') { const last = i === AFTER.length - 1, q = Math.max(6, d.dmg * (last ? .13 : .05) * Math.max(p.sc || 1, .5) * (f.fc ? .68 : 1)); v.hp = Math.max(this.o.training ? 1 : 0, v.hp - q); v.combo++; v.comboDmg += q; v.vy = last ? 12 : 5.2; v.vx = f.face * (last ? 9 : 1.2); v.hard = 1; this.stats.maxCombo = Math.max(this.stats.maxCombo, v.combo); this.stop = last ? 9 : 3; this.ev('mxhit', { i: v.i, x: v.x, y: v.y + 95, n: v.combo, big: last }); }
};
const hs = P.hash; P.hash = function () { let h = hs.call(this); for (const f of this.f) h = Math.imul(h ^ (f.stk | 0) + (f.mx | 0) * 5 + Math.round((f.grd || 0) * 10) * 7919 + (f.hop | 0) * 31 + (f.rd | 0) * 57 + (f.wire | 0) * 101, 16777619) >>> 0; return h; };
if (typeof module !== 'undefined') module.exports = G;
})(typeof globalThis !== 'undefined' ? globalThis : this);

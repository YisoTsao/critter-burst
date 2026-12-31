// 四鍵對打規則：輕手 LP、輕腳 LK、重手 HP、重腳 HK。
// 疊在 js/sim.js 上面，sim.js 一個字都沒改，五隻動物照舊用原本的 Sim。
(function (root) {
const G = root.G, { L, R, U, D, S, T, X } = G.BTN, LP = 16, LK = 32, HP = 512, HK = 1024, ANY = LP | LK | HP | HK, LATE = 7, METER = G.RULES.METER, WALL = G.RULES.WALL, MIR = [0, 3, 2, 1, 6, 5, 4, 9, 8, 7], NUM = { s1: '236', s2: '623', s3: '214' };
G.B4 = { L, R, U, D, LP, LK, HP, HK, S, T, X, SH: 2048, DG: 4096, CD: 8192, MX: 16384 }; const SH = 2048, DG = 4096, CD = 8192, MX = 16384; // S、SH：一鍵出必殺的輕、重。DG 閃身、CD 吹飛、MX 開 MAX
const SUPER_OPEN = 22, SUPER_SHOW = 46; G.SUPER_TIME = [SUPER_OPEN, SUPER_SHOW];
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
// ---------- 做招式資料的小工具 ----------
// G.hit(從第幾格, 到第幾格, [前緣起, 前緣迄, 下, 上], 傷害, 其他)
G.hit = (a, b, box, dmg, o) => Object.assign({ f: [a, b], box, dmg, hs: 18, bs: 12, kx: 6, ky: 0, lv: 'mid', stop: 8, pow: 1 }, o);
// 普通拳腳：id 是 LP LK HP HK，前面加 c 是蹲著、j 是跳起來。ac 格內打得到
G.normal = (id, su, ac, re, box, dmg, o, h) => { const hv = /H[PK]\d?$/.test(id), air = id[0] === 'j'; return Object.assign({ id, kind: hv ? 'B' : 'A', hv, su, ac, re, len: su + ac + re, air, crouch: id[0] === 'c', hits: [G.hit(su + 1, su + ac, box, dmg, Object.assign({ hs: hv ? 23 : 17, bs: hv ? 15 : 11, kx: hv ? 10 : 5.5, lv: air ? 'high' : 'mid', stop: hv ? 12 : 7, pow: hv ? 2 : 1 }, air ? { airOnly: 1, ky: hv ? 5 : 7.5, gb: hv } : null, h))] }, o); };
// 必殺技
G.special = (id, su, ac, re, hits, on, o) => Object.assign({ id, kind: 'S', su, ac, re, len: su + ac + re, hits: hits.map(h => Object.assign({ chip: 1 }, h)), on }, o);
// ---------- 對戰 ----------
class Duel extends G.Sim {
  startRound() { super.startRound(); if (!this.o.training) for (const f of this.f) f.x = f.i ? 165 : -165; if (this.o.show && this.round === 1) this.show(); }
  show() { this.phase = 'intro'; this.pt = 0; this.events = this.events.filter(e => e.type !== 'round'); for (const f of this.f) { if (f.c.intro) this.set(f, 'intro'); f.i && f.c.introWait !== 0 && (f.t = -(f.c.introWait || 0)); } } // 開場動作
  skip() { if (this.phase !== 'intro') return; for (const f of this.f) if (f.st === 'intro') this.set(f, 'idle'); this.pt = this.o.training ? 106 : 50; if (!this.o.training) this.ev('round', { n: this.round }); this.sd = 1; }
  step(a, b) { // 開場動作做完才報回合
    if (this.phase === 'intro') { if (this.f.some(f => f.st === 'intro')) this.pt = 0; else if (this.o.training) this.pt = Math.max(this.pt, 92); else if (this.o.show && this.round === 1 && !this.sd) { this.sd = 1; this.pt = 40; this.ev('round', { n: 1 }); } }
    const s0 = this.stop; super.step(a, b); if (this.stop > s0 && this.stop > 13 && !this.superOn) this.stop = 13; // 打中的停頓最多 13 格，再長就像當掉
  }
  cmd(f, limb, before) { // 轉的方向加手或腳，對到哪一招
    const m = this.motion(f, before), c = f.c.cmd; if (!m) return null; const j = f.air ? 'j' : ''; if (m === 'X') return c[j + '236236' + limb] || c[j + '236' + limb] || null; return c[j + NUM[m] + limb] || null;
  }
  read(f, raw) {
    if ((raw & L) && (raw & R)) raw &= ~(L | R); if (this.o.motion) raw &= ~(S | X | SH);
    const pr = raw & ~f.inp; f.prev = f.inp; f.inp = raw; const fwd = f.face > 0 ? R : L, bk = f.face > 0 ? L : R;
    const h = raw & fwd ? 1 : raw & bk ? -1 : 0, v = raw & D ? -1 : raw & U ? 1 : 0, dir = 5 + h + v * 3, dx = this.f[1 - f.i].x - f.x; if (Math.abs(dx) > 3) f.side = dx > 0 ? 1 : -1;
    const ds = f.dirs, ad = f.face > 0 ? dir : MIR[dir]; let turned = false; if (!ds.length || ds[ds.length - 1].d !== ad) { ds.push({ d: ad, t: this.frame, s: f.side || f.face }); turned = true; if (ds.length > 18) ds.shift(); }
    for (const k of [LP, LK, HP, HK, DG]) if (pr & k) f.press[k] = this.frame; if (this.stop > 0 && f.buf) f.buf.t++;
    let c = null; const mk = (id, hv, o) => Object.assign(id === 'X' ? { c: 'X', mo: 1 } : { c: 'S', id, hv, mo: 1 }, o);
    const two = (a, b, n) => pr & (a | b) && (raw & a) && (raw & b) && Math.abs((f.press[a] == null ? -99 : f.press[a]) - (f.press[b] == null ? -99 : f.press[b])) <= n; // 兩顆一起按
    if (pr & MX || two(LK, HP, 2)) { c = { c: 'M' }; f.pp = null; }
    else if (pr & X) c = { c: 'X' };
    else if (pr & DG || two(LP, LK, 4)) { c = { c: 'G', h: h < 0 ? -1 : 1 }; f.pp = null; }
    else if (pr & CD || two(HP, HK, 4)) { c = { c: 'C' }; f.pp = null; }
    else if (pr & T) { c = { c: 'T' }; f.pp = null; }
    else if (pr & (S | SH)) { const B = f.air ? f.c.botAir : f.c.bot; c = { c: 'S', id: B[h > 0 ? 2 : v < 0 && h < 0 && B[4] ? 4 : v < 0 ? 1 : h < 0 ? 3 : 0] || B[0], hv: f.man ? !!(pr & SH) : !!(this.frame >> 4 & 1) }; }
    else if (pr & ANY) { const b = pr & HK ? 'HK' : pr & HP ? 'HP' : pr & LK ? 'LK' : 'LP', hv = b[0] === 'H', id = this.cmd(f, b[1]); if (id) { c = mk(id, hv); f.mt = this.frame; f.pp = null; } else { c = { c: 'N', b, d: v < 0, h }; f.pp = { b, t: this.frame }; } }
    else if (f.pp && turned) { if (this.frame - f.pp.t > LATE) f.pp = null; else { const id = this.cmd(f, f.pp.b[1], f.pp.t); if (id) { c = mk(id, f.pp.b[0] === 'H', { late: 1 }); f.mt = this.frame; f.pp = null; } } }
    if (!c && (pr & (L | R))) { const n = ds.length; if (n >= 3 && (dir === 6 || dir === 4)) { const q = ds[n - 3], m = ds[n - 2]; if (q.d === ad && m.d === 5 && this.frame - q.t <= 16) c = { c: dir === 6 ? 'df' : 'db' }; } }
    if (c) { c.t = this.frame; f.buf = c; }
  }
  fresh(f) { return f.buf && this.frame - f.buf.t <= 10 ? f.buf : null; }
  begin(f, id, b) { // 重的版本有自己的資料就用 id+'H'
    const hv = !!(b && b.hv), M = f.c.moves, d = hv && M[id + 'H'] || M[id]; f.move = { d, id, hv }; f.st = 'atk'; f.t = 0; f.hitMask = 0; f.contact = false; f.contactT = 0; f.hitConf = false; f.used[id] = 1; f.landT = 0; f.ghost = false; f.crouch = !!d.crouch; if (!f.air) f.vx = 0;
    if (d.kind === 'S') { f.meter = Math.min(METER, f.meter + 2); this.ev('cast', { i: f.i, id, el: f.c.el, x: f.x, y: f.y, hv }); } else this.ev('swing', { i: f.i, id, kind: d.kind, el: f.c.el }); if (!f.air) this.faceUp(f);
  }
  trySpecial(f) { const b = this.fresh(f), d = b && b.c === 'S' && f.c.moves[b.id]; if (!d || !!d.air !== !!f.air || f.air && f.used.airS) return false; f.buf = null; const air = f.air; this.begin(f, b.id, b); if (air) f.used.airS = 1; return true; }
  // 連段：輕的最多三下，再接一下重的，再接必殺，再接大招。重手可以接重腳
  chain(f, m, b) {
    const id = (f.air ? 'j' : b.d ? 'c' : '') + b.b, u = f.used, M = f.c.moves, hv = b.b[0] === 'H', now = m.id.replace(/^n/, '');
    // 前＋重：特殊技。同一顆重的再按一次：招牌二連（HP2、HK2）
    if (!f.air && !b.d && b.h > 0 && M['6' + b.b] && m.kind === 'A') return '6' + b.b;
    if (hv && !f.air && now === id && M[id + '2']) return id + '2';
    if (hv) return m.kind === 'A' && !u[id] || m.to === id ? id : null; if (m.kind !== 'A') return null;
    if (f.air) return u[id] ? null : id; if ((u.n || 0) >= 2) return null; const nx = m.id === id && M[id + '2'] ? id + '2' : id; return u[nx] && b.b === 'LK' ? null : nx;
  }
  tryAct(f, from) {
    const air = f.air, m = from && from.d;
    if (f.buf && f.buf.c === 'X' && !air) { if (this.hasX(f, from) && !this.superOn) { f.buf = null; this.startSuper(f); return true; } if (!from && this.take(f, ['X'])) { this.ev('nometer', { i: f.i }); return false; } }
    if (this.flow && this.flow(f, from)) return true; // 閃身、吹飛、MAX、自由取消：duel/flow.js
    if (from && (m.kind === 'S' || m.nc && !from.cx)) return false; if (this.trySpecial(f)) return true; const b = this.fresh(f);
    if (from) {
      if (m.launcher && f.hitConf && !air && f.inp & U) { this.jump(f, 1); return true; }
      if (!b || b.c !== 'N') return false; const id = this.chain(f, m, b); if (!id || !f.c.moves[id]) return false; f.buf = null; const n = (f.used.n || 0) + 1; this.begin(f, id); f.used.n = n; f.move.cx = 1; if (id[0] === '6') f.t = Math.max(0, f.move.d.su - 10); return true;
    }
    if (!b) return false;
    if (b.c === 'T' && !air) { f.buf = null; this.set(f, 'throw'); f.move = null; f.vx = 0; this.faceUp(f); this.ev('swing', { i: f.i, id: 'T', kind: 'T', el: f.c.el }); return true; }
    if (b.c === 'N') { f.buf = null; const M = f.c.moves, g = !air && !b.d, near = g && Math.abs(this.f[1 - f.i].x - f.x) < 126 && M['n' + b.b], six = g && b.h > 0 && M['6' + b.b]; this.begin(f, six ? '6' + b.b : near ? 'n' + b.b : (air ? 'j' : b.d ? 'c' : '') + b.b); return true; }
    if (b.c === 'df' || b.c === 'db') { f.buf = null; if (air) { if (f.c.airDash && !f.airDashed) { f.airDashed = true; f.vy = 3.4; f.vx = f.face * (b.c === 'df' ? 14 : -12); this.set(f, 'airdash'); this.ev('dash', { i: f.i, x: f.x, y: f.y + 80, air: 1 }); return true; } return false; } this.set(f, b.c === 'df' ? 'dash' : 'bdash'); this.ev('dash', { i: f.i, x: f.x, y: 0, back: b.c === 'db' }); return true; }
    return false;
  }
  atk(f, v) {
    const m = f.move.d, t = f.t, b = f.buf, N = m.kind === 'A' || m.kind === 'B'; // 手指先按到鍵、轉招晚一點點也算
    if (N && b && b.mo && (t <= 3 && this.frame - b.t < 2 || b.late && t <= 10 && !f.contact)) { if (b.c === 'X') { if (!f.air && !this.superOn && this.hasX(f)) { f.buf = null; this.startSuper(f); return; } } else if (this.trySpecial(f)) return; }
    super.atk(f, v);
  }
  update(f) { if (f.st === 'intro' && !f.sup) { f.t++; f.vx = 0; const k = f.c.beats && f.c.beats[f.t]; if (k) this.ev('beat', { i: f.i, k }); if (this.phase !== 'intro' || f.t >= f.c.intro) this.set(f, 'idle'); return; } super.update(f); }
  // 大招：角色自己的站位和最後一下的長停格，寫在 sup 裡。at 撞到、path 每段要離對手多遠、finish 最後一下、freeze 停幾格
  // 起手只停一小段（short）；第一下確定打中才播完整的特寫。被擋、揮空都不會停下來看演出
  startSuper(f) { super.startSuper(f); this.flash = { t: SUPER_OPEN, len: SUPER_OPEN, i: f.i, short: 1 }; }
  superStep(f) {
    const h0 = f.sup && f.sup.hit; super.superStep(f); const p = f.sup, d = f.c.sup; if (p && !h0 && p.hit === 'hit') this.flash = { t: SUPER_SHOW, len: SUPER_SHOW, i: f.i }; if (!p || !d.path) return; const t = p.t, v = this.f[1 - f.i], D0 = d.path[0][1];
    if (t > d.dash - 1 && t < d.at && !p.hit) { const x = p.x - f.face * D0; if ((x - f.x) * f.face > 0) f.x += (x - f.x) * .45; }
    if (p.hit) { let q = D0; for (const e of d.path) if (t >= e[0]) q = e[1]; let x = v.x - f.face * q; if (Math.abs(x) > WALL) { const e = x - Math.sign(x) * WALL; x -= e; if (p.hit === 'hit') v.x -= e; } f.x += (x - f.x) * .5; }
    if (!p.hit && t > d.whiff && t < d.lock - 2) p.t = d.lock - 2; if (p.hit === 'block' && t > d.blockEnd && t < d.finish - 2) p.t = d.finish - 2; if (t === d.finish && p.hit === 'hit') this.stop = d.freeze; if (d.each) d.each(this, f, v, t);
  }
}
G.Duel = Duel;
// 電腦對手：原本的電腦只會按輕、重，這裡換成四個鍵
class DuelAI extends G.AI {
  next() { const { A, B } = G.BTN; let r = super.next(); const a = r & A, b = r & B; if (!a && !b) { this.ln = null; return r; } r &= ~(A | B); if (!this.ln) this.ln = [this.r() < .6 ? LP : LK, this.r() < .55 ? HP : HK]; return r | (a ? r & D ? LK : this.ln[0] : 0) | (b ? r & D ? HP : this.ln[1] : 0); }
}
G.DuelAI = DuelAI;
// 被大招打的時候現在挨到哪一下：給受擊動作用
G.cine = (f, sim) => { const o = sim.f[1 - f.i], d = o.c.sup, T = o.sup ? o.sup.t : 0, H = d.show || [[0, 'hi']]; let i = 0; H.forEach((h, k) => { if (T >= h[0]) i = k; }); return { kind: H[i][2] || 'hi', u: T - H[i][0], n: i, big: T >= d.finish, t: T }; };
if (typeof module !== 'undefined') module.exports = G;
})(typeof globalThis !== 'undefined' ? globalThis : this);

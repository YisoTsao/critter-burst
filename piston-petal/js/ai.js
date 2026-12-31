// 電腦對手。跟玩家一樣只會「按鍵」，看到的是幾格以前的畫面。
(function (root) {
const G = root.G, { L, R, U, D, A, B, S, T, X } = G.BTN;
// delay 反應格數、block 擋的機率、act 出手積極度、combo 連段完成度、sup 會不會放大招、aa 對空
G.LEVELS = [
  { name: '輕鬆', delay: 26, block: 0.28, act: 0.46, combo: 0.42, sup: 0.35, aa: 0.12, punish: 0.2, tech: 0.05 },
  { name: '普通', delay: 18, block: 0.46, act: 0.56, combo: 0.6, sup: 0.65, aa: 0.35, punish: 0.5, tech: 0.2 },
  { name: '困難', delay: 13, block: 0.74, act: 0.78, combo: 0.88, sup: 0.9, aa: 0.62, punish: 0.8, tech: 0.4 },
  { name: '魔王', delay: 9, block: 0.88, act: 0.92, combo: 0.98, sup: 1, aa: 0.85, punish: 0.95, tech: 0.6 }
];
// 每個角色在三種距離的喜好
const LIKE = {
  fire: { far: { s1: 5, s3: 1, dash: 3, jump: 1.4, walk: 3 }, mid: { s1: 2, s3: 2, dash: 3, jump: 2, walk: 3, A3: 1.5 }, near: { str: 7, low: 3, thr: 2, s2: 0.4, back: 1, wait: 1 } },
  light: { far: { s1: 6, s3: 3, wait: 1, jump: 0.5, air: 1, walk: 1 }, mid: { s1: 4, back: 2.5, s3: 1, A3: 2, air: 1.5, walk: 0.8 }, near: { str: 5, low: 3, thr: 1.5, back: 3, s2: 0.8 } },
  qi: { far: { s1: 3, walk: 5, dash: 3, s3: 1, jump: 0.8 }, mid: { s1: 1.5, s3: 2.5, dash: 3, walk: 3, s2: 1.6, air: 1.4, A3: 2 }, near: { str: 5, s2: 4, low: 2, thr: 2, A3: 2 } },
  flash: { far: { s3: 2.5, s1: 1, dash: 4, jump: 2, walk: 2 }, mid: { s1: 3, dash: 3, jump: 2.4, s3: 1.5, air: 1.4, walk: 2 }, near: { str: 6, low: 4, thr: 2, back: 2, s3: 0.8 } },
  volt: { far: { s3: 4, dash: 3, walk: 2, s1: 0.6, jump: 1.4 }, mid: { s1: 4, jump: 2, dash: 2, air: 1.4, s3: 1, walk: 2 }, near: { str: 6, low: 3, thr: 2, back: 1.4, s2: 0.4 } }
};
const ENDER = { fire: ['s3', 's2', 's1'], light: ['s1', 's2'], qi: ['s1', 's3'], flash: ['s1', 's2'], volt: ['s1', 's2'] };
G.LIKE = LIKE; G.ENDER = ENDER; // 新角色可以自己加
class AI {
  constructor(sim, i, level) { this.s = sim; this.i = i; this.lv = G.LEVELS[level]; this.log = []; this.plan = []; this.seq = null; this.cool = 0; this.guard = null; this.seen = new Set(); this.seed = (sim.o.seed || 7) * 31 + i * 977; }
  r() { this.seed = (this.seed * 1103515245 + 12345) & 0x7fffffff; return this.seed / 0x7fffffff; }
  rich(me, n) { return me.stk == null ? me.meter >= 100 : (me.mx > 0 || me.stk + (me.meter >= 100 ? 1 : 0) >= (n || 1)); } // 夠不夠放大招；從必殺接要兩條
  pick(o) { let t = 0; for (const k in o) t += o[k]; let r = this.r() * t; for (const k in o) if ((r -= o[k]) <= 0) return k; return 'wait'; }
  special(id, fwd) { const dir = id === 's3' ? fwd : id === 's2' ? D : 0; return [[dir, 1], [dir | S, 2], [0, 1]]; }
  next() {
    const s = this.s, me = s.f[this.i], op = s.f[1 - this.i], lv = this.lv; const fwd = me.face > 0 ? R : L, bk = me.face > 0 ? L : R;
    this.log.push({ st: op.st, id: op.move && op.move.id, t: op.t, x: op.x, y: op.y, air: op.air, vx: op.vx, sup: op.sup ? op.sup.t : -1, fl: !!s.flash, crouch: op.crouch, mv: op.move }); if (this.log.length > 40) this.log.shift();
    if (s.phase !== 'fight') { this.plan = []; this.seq = null; return 0; }
    const o = this.log[Math.max(0, this.log.length - 1 - lv.delay)], dist = Math.abs(op.x - me.x);
    if (this.cool > 0) this.cool--;
    // 拆摔
    if (me.st === 'thrown' && me.t === 4 && this.r() < lv.tech) return T;
    // 連段：打中就接，被擋就看情況收手
    if (this.seq) {
      if (me.st === 'atk' && me.contact) {
        const ok = me.hitConf || this.r() < 0.35 * lv.act; const n = this.seq.shift();
        if (!n || !ok) { this.seq = null; } else { if (this.seq.length === 0) this.seq = null; me.contactAI = me.move; if (n === 'JC') { this.plan = [[U | fwd, 6], [0, 9], [A, 2], [0, 5], [B, 2], [0, 8], [S, 2]]; this.seq = null; } else if (n === 'X') this.plan = [[X, 2], [0, 2]]; else if (n[0] === 's') this.plan = this.special(n, fwd); else if (n === 'cA') this.plan = [[D | A, 2], [0, 1]]; else if (n === 'cB') this.plan = [[D | B, 2], [0, 1]]; else this.plan = [[n === 'B' ? B : A, 2], [0, 1]]; }
      } else if (me.st !== 'atk' && me.st !== 'dash' && !this.plan.length) this.seq = null;
    }
    // 擋
    const threat = this.threat(o, me, op, dist);
    if (threat && !me.air && ['idle', 'walkF', 'walkB', 'crouch', 'block'].includes(me.st)) {
      if (!this.guard || this.guard.k !== threat.k) this.guard = { k: threat.k, ok: this.r() < lv.block, hi: this.r() < 0.55 + lv.block * 0.4 };
      if (this.guard.ok) { this.plan = []; this.seq = null; const low = threat.lv === 'low' ? this.guard.hi : threat.lv === 'high' ? !this.guard.hi : this.r() < 0.02; return bk | (low ? D : 0); }
    }
    if (this.plan.length) { const p = this.plan[0]; if (--p[1] <= 0) this.plan.shift(); return p[0]; }
    if (me.st === 'block') return bk;
    if (!['idle', 'walkF', 'walkB', 'crouch', 'air', 'airdash'].includes(me.st)) return 0;
    if (me.air) { if (me.vy < 3 && dist < 150 && this.r() < 0.25 * lv.act) return this.r() < 0.6 ? B : this.r() < 0.6 ? A : S; return 0; }
    // 對空
    if (o.air && o.y > 60 && dist < 210 && !['launch', 'cine', 'thrown'].includes(op.st) && this.cool <= 0) { this.cool = 24; if (this.r() < lv.aa) { if (this.r() < 0.5 && me.key !== 'qi') this.plan = this.special('s2', fwd); else { this.plan = [[D, 1], [D | B, 2]]; this.seq = this.r() < lv.combo ? ['JC'] : null; } return D; } }
    // 確反
    const openT = o.st === 'atk' && o.mv && o.t > o.mv.d.su + o.mv.d.ac || (o.st === 'land') || (o.st === 'throw' && o.t > 8);
    if (openT && dist < 330 && this.cool <= 0 && this.r() < lv.punish) { this.cool = 20; return this.combo(me, fwd, dist, lv, true); }
    if (this.cool > 0) return this.hold || 0; this.hold = 0;
    if (this.r() > lv.act) { this.cool = 8 + this.r() * 26 | 0; this.hold = this.r() < 0.4 ? fwd : this.r() < 0.4 ? bk : 0; return this.hold; }
    if (['down', 'wake', 'thrown', 'cine'].includes(op.st)) { if (dist > 150) return fwd; this.cool = 6; return this.r() < 0.5 ? D | bk : 0; }
    // 有大招就找機會
    if (this.rich(me) && this.r() < lv.sup * 0.08 && dist < (me.key === 'light' || me.key === 'volt' ? 900 : 380) && (openT || this.r() < 0.25)) return X;
    const like = LIKE[me.key], z = dist < 125 + me.c.w ? 'near' : dist < 370 ? 'mid' : 'far', a = this.pick(like[z]);
    return this.act(a, me, fwd, bk, dist, lv);
  }
  act(a, me, fwd, bk, dist, lv) {
    this.cool = (1 - lv.act) * 34 * this.r() | 0;
    switch (a) {
      case 's1': case 's3': case 's2': this.plan = this.special(a, fwd); return 0;
      case 'dash': this.plan = [[fwd, 2], [0, 2], [fwd, 6]]; return 0;
      case 'jump': this.plan = [[U | fwd, 6], [0, 24], [this.r() < 0.7 ? B : A, 2]]; if (this.r() < lv.combo) this.after = 1; return U | fwd;
      case 'air': this.plan = [[U | (dist > 260 ? fwd : 0), 6], [0, 14], [S, 2]]; return U;
      case 'walk': this.plan = [[fwd, 14 + this.r() * 22 | 0]]; return fwd;
      case 'back': if (this.r() < 0.4) { this.plan = [[bk, 2], [0, 2], [bk, 4]]; return 0; } this.plan = [[bk, 12 + this.r() * 18 | 0]]; return bk;
      case 'A3': this.plan = [[B, 2], [0, 1]]; this.seq = this.r() < lv.combo ? [this.ender(me)] : null; return 0;
      case 'thr': this.plan = [[T, 2]]; return 0;
      case 'str': return this.combo(me, fwd, dist, lv);
      case 'low': this.plan = [[D | A, 2], [0, 1]]; this.seq = this.r() < lv.combo ? ['A', 'A', this.ender(me)] : ['A']; if (this.seq && this.rich(me, 2) && this.r() < lv.sup) this.seq.push('X'); return D;
      default: this.plan = [[0, 8 + this.r() * 12 | 0]]; return 0;
    }
  }
  ender(me) { const e = ENDER[me.key]; return e[this.r() * e.length | 0]; }
  combo(me, fwd, dist, lv, punish) {
    const reach = 105 * me.c.reach + 30; let q;
    if (this.r() > lv.combo) q = ['A']; else { q = this.r() < 0.3 ? ['cB', 'JC'] : ['A', 'A', this.ender(me)]; if (this.rich(me, 2) && this.r() < lv.sup && q[1] !== 'JC') q.push('X'); }
    this.seq = q; this.plan = dist > reach ? [[fwd, 2], [0, 2], [fwd, Math.min(12, 3 + (dist - reach) / 13 | 0)], [A, 2], [0, 1]] : [[A, 2], [0, 1]]; return 0;
  }
  threat(o, me, op, dist) {
    const s = this.s; if (s.superOn === op && op.sup) return { k: 'sup' + s.eid, lv: 'mid' };
    for (const e of s.ents) if (e.o !== this.i && e.hit && !e.dead) { if (e.vx && Math.sign(e.vx) === Math.sign(me.x - e.x) && Math.abs(e.x - me.x) < 60 + Math.abs(e.vx) * 14 && e.t > this.lv.delay * 0.6) return { k: 'e' + e.id, lv: e.hit.lv || 'mid' }; if (e.k === 'sky' && Math.abs(e.x - me.x) < 80 && e.t > this.lv.delay) return { k: 'e' + e.id, lv: 'mid' }; }
    if (o.st === 'atk' && o.mv) { const m = o.mv.d; const rng = m.hits.length ? Math.max(...m.hits.map(h => h.box[1])) + 70 : 0; const far = m.id === 's1' && (op.key === 'light' || op.key === 'volt') ? 560 : m.id === 's1' && op.key === 'flash' ? 420 : m.id === 's3' && op.key === 'fire' ? 330 : m.id === 'as' ? 260 : rng; if (dist < far && o.t < m.su + m.ac + 2) return { k: 'm' + op.move?.id + (s.frame / 20 | 0), lv: m.hits[0] ? m.hits[0].lv || 'mid' : 'mid' }; }
    return null;
  }
}
G.AI = AI;
if (typeof module !== 'undefined') module.exports = AI;
})(typeof globalThis !== 'undefined' ? globalThis : this);

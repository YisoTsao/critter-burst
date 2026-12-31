// 電腦對手怎麼用新的系統：小跳、跑步、閃身、吹飛、受身、防禦取消、MAX，還有照每個人的連段表打。
// 跟原本一樣只送按鍵，看到的是幾格以前的畫面；越難的等級用得越多。
(function (root) {
const G = root.G, { L, R, U, D, LP, LK, HP, HK, S, SH, T, X, DG, CD, MX } = G.B4, { A, B } = G.BTN, P = G.DuelAI.prototype, nx = P.next, act = P.act, FREE = ['idle', 'walkF', 'walkB', 'crouch'];
P.special = function (id, fwd) { const me = this.s.f[this.i], bk = fwd === R ? L : R, b = me.c.bot, n = id === 's4' || id === 's5' ? 4 : id === 's3' ? 2 : id === 's2' ? 1 : 0, dir = [0, D, fwd, bk, D | bk][n]; return b[4] || n < 4 ? [[dir, 1], [dir | S, 2], [0, 1]] : [[S, 2]]; };
P.act = function (a, me, fwd, bk, dist, lv) {
  const c = act; if (a === 'walk' && dist > 200 && this.r() < .22 + lv.act * .12) a = 'jump'; switch (a) {
    case 's4': this.cool = (1 - lv.act) * 34 * this.r() | 0; this.plan = this.special('s4', fwd); return 0;
    case 'jump': { this.cool = (1 - lv.act) * 34 * this.r() | 0; const hop = this.r() < .35 + lv.act * .3, hit = this.r() < .2 ? CD : this.r() < .7 ? B : A; this.plan = hop ? [[U | fwd, 2], [0, 12 + this.r() * 6 | 0], [hit, 2]] : [[U | fwd, 12], [0, 18], [hit, 2]]; return U | fwd; }
    case 'air': this.cool = (1 - lv.act) * 34 * this.r() | 0; this.plan = [[U | (dist > 260 ? fwd : 0), 11], [0, 9], [S, 2]]; return U;
    case 'dash': this.cool = (1 - lv.act) * 34 * this.r() | 0; this.plan = [[fwd, 2], [0, 2], [fwd, dist > 420 ? 20 : dist > 260 ? 11 : 6]]; return 0;
    case 'A3': if (this.r() < .3) { this.plan = [[CD, 2], [0, 1]]; return 0; } if (this.r() < .3) { const M = me.c.moves, over = M['6HP'].nc ? HP : M['6HK'].nc ? HK : HP; this.plan = [[fwd | over, 2], [0, 1]]; return 0; } break;
    case 'low': if (this.r() < .3 * lv.act) { const M = me.c.moves, w = ['6HK', '6HP'].find(q => M[q].hits[0] && M[q].hits[0].lv === 'low'); if (w) { this.plan = [[fwd | (w === '6HK' ? HK : HP), 2], [0, 1]]; return 0; } } break;
  }
  return c.call(this, a, me, fwd, bk, dist, lv);
};
const quick = (ai, me, q) => { ai.kq = q; ai.plan = []; ai.seq = null; ai.cb = null; };
P.next = function () {
  const s = this.s, me = s.f[this.i], op = s.f[1 - this.i], lv = this.lv, F = me.face > 0 ? R : L, bk = me.face > 0 ? L : R; if (s.phase !== 'fight') { this.cb = null; return nx.call(this); }
  const D0 = Math.abs(op.x - me.x), log = () => { const m = nx.call(this); return m; }, bars = s.bars(me);
  // 照連段表打：開頭打中了就接著打完
  if (this.cb) { const q = this.cb.next(); if (this.cb.over || me.st === 'hit' || me.st === 'launch' || me.st === 'block') { this.cb = null; } else { this.log.push(this.log[this.log.length - 1] || { st: op.st, t: 0, x: op.x, y: op.y }); return q; } }
  if (me.st === 'atk' && me.move && me.move !== this.fm) {
    const id = me.move.id, kind = me.move.d.kind; if (me.contact) {
      this.fm = me.move;
      // 燕的三連
      if (/^s4[bc]?$/.test(me.move.d.id) && me.key === 'yan' && me.c.moves[{ s4: 's4b', s4b: 's4c' }[me.move.d.id]] && (me.hitConf || this.r() < .3)) { quick(this, me, [[0, 2], [LP | (this.r() < .4 ? D : 0), 2], [0, 3], [LP | (this.r() < .4 ? D : 0), 2]]); return 0; }
      if (me.hitConf && kind !== 'S' && !me.move.cx && this.r() < lv.combo * .75) {
        // 氣夠多：快速 MAX，接必殺接必殺
        if (bars >= 2 && !me.mx && (id === 'HP' || id === 'HK' || id === 'nHP') && this.r() < lv.sup * .7) { quick(this, me, [[MX, 2], [0, 3]]); this.mxw = 40; return 0; }
        const list = (G.FT[me.key].combos || []).filter(c => c[0] === id.replace(/^n/, '') && (!c.includes('X') || this.rich(me, 2)) && (!c.includes('MX') || bars >= 3 && !me.mx) && (!c.includes('dash') || me.res > 0)); if (list.length) { const c = list[this.r() * list.length | 0]; this.cb = new G.Demo(s, this.i, c); this.cb.n = 1; this.seq = null; this.plan = []; this.kq = null; return this.cb.next(); }
      }
      // MAX 裡：必殺換另一招必殺，快沒時間就放大招
      if (me.mx > 0 && me.hitConf && kind === 'S' && !me.air && this.r() < lv.combo) { const can = ['s1', 's3', 's4', 's2'].filter(q => { const n = q === 's4' ? 4 : q === 's3' ? 2 : q === 's2' ? 1 : 0, b = me.c.bot[n]; return b && b !== id; }), q = can[this.r() * can.length | 0]; if (me.mx < 220 || this.r() < .35) { quick(this, me, [[X, 2], [0, 2]]); return 0; } quick(this, me, this.special(q, F).map(e => e.slice())); return 0; }
    }
  }
  if (this.mxw > 0) { this.mxw--; if (me.st === 'idle' && me.mx > 0) { this.mxw = 0; quick(this, me, this.special(this.r() < .5 ? 's1' : 's3', F).map(e => e.slice())); return 0; } }
  // 受身
  if (me.st === 'launch') { if (!me.hard && me.vy < 0 && me.y < 60 && this.tk !== me.comboDmg) { this.tk = me.comboDmg; if (this.r() < lv.tech * 1.1) return DG; } return 0; }
  // 擋著的時候花氣推開
  if (me.st === 'block' && bars >= 1 && me.t === 6 && this.gk !== op.move) { this.gk = op.move; if (this.r() < lv.tech * .3 * (me.grd < 45 ? 2.2 : 1)) return D0 < 160 && this.r() < .6 ? CD : DG | (this.r() < .5 ? F : bk); }
  if (FREE.includes(me.st) && !this.kq?.length) {
    const o = this.log[Math.max(0, this.log.length - 1 - lv.delay)];
    // 對手閃過來：等他停下來摔
    if (op.st === 'roll' && op.t > 12 && D0 < 130 && this.rk !== op.rd + s.round * 9 + (s.frame >> 5) * 50) { this.rk = op.rd + s.round * 9 + (s.frame >> 5) * 50; if (this.r() < lv.punish * .7) { quick(this, me, [[T, 2], [0, 2]]); return 0; } }
    // 飛行道具：閃過去或跳過去
    for (const e of s.ents) if (e.o !== this.i && e.hit && !e.dead && e.vx && Math.sign(me.x - e.x) === Math.sign(e.vx)) { const n = Math.abs(e.x - me.x) / Math.abs(e.vx); if (n < 9 && n > 3 && this.ek !== e.id) { this.ek = e.id; const r = this.r(); if (r < lv.block * .45) { quick(this, me, [[DG | F, 2]]); return DG | F; } } }
    // 拿著三條氣沒事做：遠遠地開 MAX 再衝過去
    if (bars >= 3 && !me.mx && D0 > 330 && this.cool <= 0 && this.r() < .02 * lv.sup) { quick(this, me, [[MX, 2], [0, 4], [F, 2], [0, 2], [F, 14]]); return 0; }
    // 對手一直擋：摔、抓、中段
    if (op.st === 'block' && op.t > op.stun - 3 && D0 < 125 && this.pk !== (s.frame >> 6)) { this.pk = s.frame >> 6; if (this.r() < .28 * lv.act) { quick(this, me, [[0, 4], [T, 2]]); return 0; } }
    if (o && o.st === 'atk' && o.t < 8 && D0 < 240 && D0 > 120 && this.hk !== o.mv) { this.hk = o.mv; if (this.r() < lv.act * .06) { quick(this, me, [[DG | F, 2]]); return DG | F; } }
  }
  return log();
};
if (typeof module !== 'undefined') module.exports = G;
})(typeof globalThis !== 'undefined' ? globalThis : this);

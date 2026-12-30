// 選角畫面：舞台換成這位角色的主場，角色先演一次開場，再輪流把招式打給你看。
(function (root) {
const G = root.G, B = G.BTN, GY = 500; // GY：地面在畫面上的高度，下面留給頭像列
class Preview {
  constructor(view) { this.view = view; this.key = null; }
  // k 正在看的角色；foe 站對面的角色；side 1 表示這位站右邊
  set(k, foe, side) {
    if (this.key === k + foe + side) return; this.key = k + foe + side; const v = this.view, s = this.sim = new G.Sim(side ? foe : k, side ? k : foe, { training: true, infMeter: true }); this.i = side; this.el = G.CH[k].el; this.n = 0; this.t = 0; this.q = []; const x = 178; s.f[0].x = -x; s.f[1].x = x;
    v.reset(); this.home = k; this.wt = v.stageKey === k ? 0 : this.first ? 10 : 1; this.first = 1; v.cam.gy = GY; v.cam.x = 0; s.phase = 'intro'; s.opening = true; s.pt = 0; s.set(s.f[side], 'intro'); v.flashW(.55, G.EL[this.el].hot); v.shake(5); G.sceneWarm(this.el);
  }
  tick() {
    const s = this.sim, v = this.view; if (!s) return; this.t++; if (this.wt > 0 && --this.wt === 0) v.setStage(this.home); // 滑過很多格時不要每一格都畫新場景
    const f = s.f[this.i], o = s.f[1 - this.i], d = f.x < o.x ? 1 : -1, F = d > 0 ? B.R : B.L, K = d > 0 ? B.L : B.R; let inp = 0;
    if (s.phase === 'intro') { s.pt = 1; if (f.st !== 'intro') { s.phase = 'fight'; s.opening = false; this.q = [[0, 26]]; } }
    else if (this.q.length) { inp = this.q[0][0]; if (--this.q[0][1] <= 0) this.q.shift(); }
    else if (['idle', 'walkF', 'walkB'].includes(f.st) && o.st === 'idle' && !s.ents.length) { // 走回原位再出下一招
      const w = 178 - this.i * 356; const tx = this.i ? 178 : -178; f.x += (tx - f.x) * .16; o.x += (-tx - o.x) * .16; if (Math.abs(f.x - tx) + Math.abs(o.x + tx) < 6) { const m = this.n++ % 7; this.q = m === 0 ? [[B.LP, 2], [0, 6], [B.LK, 2], [0, 7], [B.HP, 2], [0, 9], [B.HK, 2], [0, 40]] : m === 1 ? [[B.S, 3], [0, 40]] : m === 2 ? [[K | B.S, 3], [0, 40]] : m === 3 ? [[B.D | B.S, 3], [0, 40]] : m === 4 ? [[F | B.S, 3], [0, 40]] : m === 5 ? [[B.U | F, 5], [0, 13], [B.S, 3], [0, 40]] : [[B.X, 3], [0, 60]]; if (m === 0 || m === 3) { f.x += d * 236; } }
    }
    s.step(this.i ? 0 : inp, this.i ? inp : 0); if (s.phase === 'intro') s.pt = 1; v.tick(s); s.events.length = 0; v.cam.gy = GY; const c = v.cam; if (!s.superOn) { c.z = Math.min(c.z, 1.2); }
  }
  // 介紹牌在旁邊，畫的時候把兩個人往另一邊移一點
  draw() { const c = this.view.cam, x = c.x; if (!this.sim || !this.view.pose) return; c.x += this.i ? 170 : -70; this.view.draw(this.sim, { hud: false, gy: GY }); c.x = x; }
}
G.Preview = Preview;
})(typeof globalThis !== 'undefined' ? globalThis : this);

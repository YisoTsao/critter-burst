// 首頁主視覺：一位角色站在自己的主場，大張放在右邊，每隔一陣子換下一位。選單只佔左邊，不會蓋到牠。
(function (root) {
const G = root.G, W = 1280, H = 720, EL = G.EL, eo = t => 1 - Math.pow(1 - Math.min(1, Math.max(0, t)), 3), R = (a, b) => a + Math.random() * (b - a);
const HOLD = 560; // 每位停留幾格
class Splash {
  constructor(view) { this.view = view; this.n = Math.random() * G.ORDER.length | 0; this.t = 0; this.set(G.ORDER[this.n]); }
  set(k) {
    this.key = k; this.t = 0; const c = G.CH[k]; this.f = { key: k, c, st: 'idle', move: null, t: 0, i: 0, face: -1, x: 0, y: 0, vx: 0, vy: 0, air: false, hp: c.hp, meter: 0, stat: 0, frz: 0, bind: 0, psn: 0 };
    this.sim = { f: [this.f, this.f], stop: 0, phase: 'fight', flash: null, superOn: null, ents: [], events: [], frame: 0 }; this.v = {}; this.view.setStage(k); this.view.reset(); this.fx = new G.FX(); this.fx.flB = []; for (let i = 0; i < 40; i++) this.pose();
  }
  pose() { this.p = G.getPose(this.f, this.sim, this.view.t); this.p.a = 1; G.stepChains(this.f, this.p, this.v, Math.sin(this.view.t * .04) * .5 - .7); }
  tick() {
    const V = this.view; V.t++; this.t++; this.f.t++; this.sim.frame++; if (this.t > HOLD) this.set(G.ORDER[++this.n % G.ORDER.length]); this.pose(); const el = this.f.c.el, fx = this.fx, x = R(-150, 150), t = this.t; fx.tick(1);
    if (t % 3 === 0) { if (el === 'fire') fx.ember(x, R(0, 60), 1); else if (el === 'ice') fx.add({ k: 'snow', x: x * 1.4, y: 240, vy: -1.2, vx: .6, r: R(5, 11), w: .02, life: 90 }, true); else if (el === 'bloom') fx.petals(x * 1.3, 230, 1, 1.4); else if (el === 'star') fx.add({ k: 'star', x: x * 1.4, y: R(10, 230), r: R(6, 16), life: 40, col: '#c9a8ff', gc: '#a277ff' }); else if (el === 'venom') fx.spores(x, R(0, 60), 1, 1.4); }
    if (el === 'light' && t % 9 === 0) fx.add({ k: 'star', x: x * 1.3, y: R(10, 230), r: R(8, 20), life: 40 }); if (el === 'volt' && t % 46 < 2) fx.add({ k: 'zap', x, y: R(30, 180), r: 50, n: 3, w: 2, s: R(0, 99), life: 10 }); if (el === 'qi' && t % 26 === 0) fx.add({ k: 'brush', x: 0, y: R(20, 60), r0: 70, r1: 130, fy: .3, a0: R(0, 6), len: 2.4, sw: 1.6, w: 9, life: 40 }); if (el === 'stone' && t % 16 === 0) fx.add({ k: 'rock', x: x * 1.2, y: 4, vx: 0, vy: R(1, 2.4), r: R(3, 8), r0: R(0, 6), s: R(0, 99), life: 80, gl: '#ffce5a' }); if (el === 'flash' && t % 70 === 10) { const y = R(40, 180); fx.add({ k: 'slash', x0: -240, y0: y - 60, x1: 240, y1: y + 60, w: 4, life: 18 }); }
  }
  // cx：角色站的位置。手機的選單在右邊，所以往中間移
  draw(cx) {
    const V = this.view, x = V.x, g = V.gx, q = V.q, c = this.f.c, el = EL[c.el], t = this.t, off = (cx || 905) - 905, inn = eo(t / 26), out = Math.max(0, (t - HOLD + 14) / 14); G.theView = V; const cam = { x: -170 - off * .5 + t * .06, y: 0, z: 1.12, gy: 650, sx: 0, sy: 0 };
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, 640, 360); g.globalCompositeOperation = 'lighter'; x.setTransform(q, 0, 0, q, 0, 0); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; V.stage.draw(x, cam, V.t, V.lit, 0); V.stage.petals(x, cam, V.t);
    // 角色後面一道斜的光帶和稱號大字
    x.save(); x.translate(off, 0); x.globalAlpha = .72 * inn; const G0 = x.createLinearGradient(620, 0, 1240, 0); G0.addColorStop(0, el.deep + '00'); G0.addColorStop(.35, el.deep + 'd8'); G0.addColorStop(1, '#0b041400'); x.fillStyle = G0; x.beginPath(); x.moveTo(760, 0); x.lineTo(1190, 0); x.lineTo(1010, H); x.lineTo(580, H); x.fill(); x.restore();
    x.save(); x.translate(off, 0); x.globalAlpha = .9 * inn; x.lineJoin = 'round'; if (G.LANG === 'zh') { const ch = [...c.name], s = 250; x.font = `900 ${s}px ${G.FONT}`; x.textAlign = 'center'; x.textBaseline = 'middle'; ch.forEach((z, i) => { const X = 1112 - i * 34 + (1 - inn) * 120, Y = 176 + i * 256; x.globalAlpha = .34 * inn; x.fillStyle = el.c; x.fillText(z, X, Y); }); } else { x.translate(1180 + (1 - inn) * 120, 380); x.rotate(-Math.PI / 2 + .24); x.font = `900 ${Math.min(190, 1500 / c.name.length)}px ${G.FONT}`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.globalAlpha = .34 * inn; x.fillStyle = el.c; x.fillText(c.name, 0, 0); } x.restore();
    // 角色：畫在離屏再加邊緣光
    const N = Math.round(900 * q), S = 2.72 * (190 / Math.max(180, c.h || 190)) * (this.key === 'bloom' ? .88 : 1), k = S * q; if (!this.A || this.A.width !== N) { this.A = G.mk(N, N); this.B = G.mk(N, N); } const a = this.A.getContext('2d'), b = this.B.getContext('2d'), ox = N * .5, oy = N * .86; a.setTransform(1, 0, 0, 1, 0, 0); a.globalCompositeOperation = 'source-over'; a.clearRect(0, 0, N, N); a.setTransform(-k, 0, 0, -k, ox, oy); G.drawFighter(a, this.f, this.p, this.v, {}); a.setTransform(1, 0, 0, 1, 0, 0); a.globalCompositeOperation = 'source-atop'; const sh = a.createLinearGradient(0, oy - 170 * k, 0, oy); sh.addColorStop(0, 'rgba(12,4,30,0)'); sh.addColorStop(1, 'rgba(12,4,30,.62)'); a.fillStyle = sh; a.fillRect(0, 0, N, N);
    b.setTransform(1, 0, 0, 1, 0, 0); b.globalCompositeOperation = 'copy'; b.drawImage(this.A, 0, 0); b.globalCompositeOperation = 'destination-out'; b.drawImage(this.A, -3.4 * k, 2.6 * k); b.globalCompositeOperation = 'source-in'; b.fillStyle = el.c; b.fillRect(0, 0, N, N);
    const X = (905 + off + (1 - inn) * 90) * q, Y = 664 * q; x.setTransform(1.9 * q, 0, 0, -1.9 * q, X, Y); g.setTransform(.95, 0, 0, -.95, X / q / 2, Y / q / 2); this.fx.draw({ m: x, g }, true); x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = inn; x.fillStyle = 'rgba(6,2,14,.55)'; x.beginPath(); x.ellipse(X, Y + 2 * q, 170 * q, 18 * q, 0, 0, 7); x.fill(); x.save(); x.globalAlpha = .2 * inn; x.translate(0, 2 * Y); x.scale(1, -1); x.drawImage(this.A, X - ox, Y - oy); x.restore(); x.drawImage(this.A, X - ox, Y - oy); x.globalCompositeOperation = 'lighter'; x.globalAlpha = .75 * inn; x.drawImage(this.B, X - ox, Y - oy); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over';
    // 前面的粒子
    x.setTransform(1.9 * q, 0, 0, -1.9 * q, X, Y); g.setTransform(.95, 0, 0, -.95, X / q / 2, Y / q / 2); G.drawFlames({ m: x, g }, this.fx.fl); this.fx.draw({ m: x, g }, false); x.setTransform(q, 0, 0, q, 0, 0); x.globalCompositeOperation = 'lighter'; x.globalAlpha = .5; x.drawImage(V.gl, 0, 0, W, H); x.globalCompositeOperation = 'source-over'; x.globalAlpha = 1;
    // 進場一道光、換人時黑一下
    if (t < 16) { x.globalAlpha = (1 - t / 16) * .8 * V.o.flash; x.fillStyle = el.hot; G.lens(x, 500, 760, 1300, -60, 160 * (1 - t / 16), 0); x.globalAlpha = 1; } const dark = Math.max(out, 1 - t / 10); if (dark > 0) { x.globalAlpha = Math.min(1, dark); x.fillStyle = '#0b0414'; x.fillRect(0, 0, W, H); x.globalAlpha = 1; }
  }
}
G.Splash = Splash;
})(typeof globalThis !== 'undefined' ? globalThis : this);

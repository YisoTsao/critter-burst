// 姿勢總表：node test/sheet.js out.png [角色,角色] [姿勢:格數,…]
const { cv, G } = require('./kit.js'); const [, , out, who, list] = process.argv, L = who ? who.split(',') : G.ORDER;
const cases = (list || 'idle,LP:6,LP2:7,LK:7,HP:11,HK:13,cLK:7,cHP:9,cHK:12,jHP:9,jHK:9,hit,down,win:14').split(',').map(q => q.split(':')); const W = 250, H = 300, cols = Math.min(cases.length, 14), c = cv.createCanvas(W * cols, H * L.length * Math.ceil(cases.length / cols)), x = c.getContext('2d'); x.fillStyle = '#4b4a6b'; x.fillRect(0, 0, c.width, c.height);
L.forEach((k, r) => cases.forEach(([id, tt], q) => {
  const s = new G.Sim(k, k === 'fire' ? 'light' : 'fire', { training: 1 }), f = s.f[0], v = {}, t = +(tt || 3); f.x = 0; if (f.c.moves[id]) { if (f.c.moves[id].air) { f.air = true; f.vy = 4; f.y = 30; } s.begin(f, id, {}); f.t = 0; } else if (id === 'X') { f.sup = { t: 0, x: 200, n: 0 }; f.st = 'super'; } else f.st = id; f.stun = 20; f.hitHi = 1;
  for (let i = 0; i <= 30; i++) { f.t = id === 'idle' || id === 'walkF' || !f.c.moves[id] && id !== 'X' && id !== 'intro' ? Math.min(t, 3) : Math.min(t, i); if (id === 'down') f.t = 20; if (id === 'win') f.t = t; if (id === 'X' || id === 'intro') f.t = Math.max(0, t - 30 + i); if (/s2/.test(id)) f.vy = 10; G.stepChains(f, G.getPose(f, s, i), v, -.1); }
  const p = G.getPose(f, s, 10), R = Math.floor(q / cols); x.save(); x.translate(W * (q % cols) + 100, H * (r * Math.ceil(cases.length / cols) + R) + H - 24); x.scale(1, -1); x.globalAlpha = p.a; G.drawFighter(x, f, p, v, {}); x.restore(); x.fillStyle = '#fff'; x.font = '16px sans-serif'; x.fillText(id + (tt ? ' ' + tt : ''), W * (q % cols) + 6, H * (r * Math.ceil(cases.length / cols) + R) + 18);
}));
require('fs').writeFileSync(out || '/tmp/sheet.png', c.toBuffer('image/png'));

// 姿勢總表：node test/sheet.js out.png
module.paths.push(process.env.HOME + '/lab/node_modules');
const cv = require('@napi-rs/canvas'); global.Path2D = cv.Path2D; const G = require('../js/sim.js'); require('../js/rig.js');
const B = G.BTN, cases = [['idle', null], ['A1', 6], ['A2', 7], ['A3', 11], ['cA', 6], ['cB', 9], ['s1w', 9], ['s1', 16], ['s2', 9], ['s3', 14], ['hit', 0], ['down', 0], ['win', 10]];
const W = 235, H = 262, c = cv.createCanvas(W * cases.length, H * 5), x = c.getContext('2d'); x.fillStyle = '#4b4a6b'; x.fillRect(0, 0, c.width, c.height);
G.ORDER.forEach((k, r) => cases.forEach(([n, t], q) => { const s = new G.Sim(k, 'fire', { training: 1 }), f = s.f[0]; f.x = 0; const v = {}; const id = n.replace('w', ''); let p; if (f.c.moves[id]) { s.begin(f, id); f.t = 0; for (let i = 0; i < t; i++) { f.t++; if (n === 's2') f.vy = 10; G.stepChains(f, G.getPose(f, s, i), v, 0); } } else { f.st = n; f.t = n === 'down' ? 20 : n === 'win' ? 14 : 3; f.stun = 20; f.hitHi = 1; for (let i = 0; i < 40; i++) G.stepChains(f, G.getPose(f, s, i), v, 0); } p = G.getPose(f, s, 10); G.stepChains(f, p, v, 0); x.save(); x.translate(W * q + 90, H * r + H - 22); x.scale(1, -1); G.drawFighter(x, f, p, v, {}); x.restore(); }));
require('fs').writeFileSync(process.argv[2] || '/tmp/sheet.png', c.toBuffer('image/png'));

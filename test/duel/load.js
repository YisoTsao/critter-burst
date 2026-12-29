// 在 node 裡載入試打頁的程式。要先在 ~/lab 裝 @napi-rs/canvas（或設 CANVAS_DIR）
const path = require('path'), R = path.join(__dirname, '../../'); module.paths.push((process.env.CANVAS_DIR || '/root/lab') + '/node_modules');
const cv = require('@napi-rs/canvas'); global.Path2D = cv.Path2D; global.ART = global.ART || {};
require(R + 'js/sim.js'); const G = globalThis.G; G.createCanvas = cv.createCanvas; for (const f of ['moves', 'pad', 'ai', 'rig', 'fx', 'stage', 'view', 'audio', 'duel/rules', 'duel/core', 'duel/shop', 'duel/fx']) require(R + 'js/' + f + '.js');
for (const f of (process.env.FILES ? process.env.FILES.split(',') : require(R + 'js/fighters/list.js'))) require(R + 'js/fighters/' + f + '.js');
G.load = async () => { for (const k of G.FTLIST) { const F = G.FT[k]; F.setImage(await cv.loadImage(R + F.img.src)); if (F.fx.load) await F.fx.load(p => cv.loadImage(R + p)); } return G; };
G.board = (o = {}) => { const s = new G.Duel(o.a || 'mech', o.b || o.a || 'mech', Object.assign({ training: true, infMeter: true, meter: 100 }, o.sim)), c = cv.createCanvas(1280, 720), v = new G.View(c, { q: 1, zmax: 1.75, flash: .6 }); v.stage = new G.Shop(); if (o.dist) { s.f[0].x = -o.dist / 2; s.f[1].x = o.dist / 2; } return { s, c, v, cv }; };
// 輸入腳本：[["D",3],["DR",3],["R LP",2]]，方向和按鍵用空白分開或連寫方向
G.parse = Q => { const B = G.B4, out = []; for (const [k, n] of Q) { let m = 0; for (const w of String(k).split(' ')) { if (B[w] != null) m |= B[w]; else for (const c of w) if (B[c]) m |= B[c]; } for (let i = 0; i < n; i++) out.push(m); } return out; };
module.exports = { G, cv, R };

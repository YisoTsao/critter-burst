// 畫圖類測試共用的開頭：在 Node 裡用 @napi-rs/canvas 代替瀏覽器的畫布，並載入整套遊戲（main.js 除外）
module.paths.push(process.env.HOME + '/lab/node_modules'); const cv = require('@napi-rs/canvas'), fs = require('fs'), path = require('path'); global.Path2D = cv.Path2D;
const G = require('../js/sim.js'); G.createCanvas = cv.createCanvas;
// 檔案清單讀 index.html，加了檔案這裡不用改
const list = [...fs.readFileSync(path.join(__dirname, '../index.html'), 'utf8').matchAll(/<script src="js\/([\w]+)\.js"/g)].map(m => m[1]).filter(n => !['sim', 'roster', 'roll', 'net', 'audio', 'main'].includes(n));
for (const f of list) require('../js/' + f + '.js');
module.exports = { cv, G, fs, list };

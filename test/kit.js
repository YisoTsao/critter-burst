// 畫圖類測試共用的開頭：在 Node 裡用 @napi-rs/canvas 代替瀏覽器的畫布，並載入整套遊戲（main.js 除外）
module.paths.push(process.env.HOME + '/lab/node_modules'); const cv = require('@napi-rs/canvas'), fs = require('fs'), path = require('path'); global.Path2D = cv.Path2D;
const G = require('../js/sim.js'); G.createCanvas = cv.createCanvas;
// 檔案清單讀 index.html，加了檔案這裡不用改
const list = [...fs.readFileSync(path.join(__dirname, '../index.html'), 'utf8').matchAll(/<script src="js\/([\w]+)\.js"/g)].map(m => m[1]).filter(n => !['sim', 'roster', 'roll', 'net', 'audio', 'main'].includes(n));
for (const f of list) require('../js/' + f + '.js');
// LANG2=en 用英文版的字和圖示畫；字型讀 test/ 外面裝好的，沒有就用系統的
for (const [p, n] of [['@expo-google-fonts/noto-sans-tc/900Black/NotoSansTC_900Black.ttf', 'Noto Sans TC'], ['@expo-google-fonts/noto-sans-tc/700Bold/NotoSansTC_700Bold.ttf', 'Noto Sans TC'], ['@fontsource/lilita-one/files/lilita-one-latin-400-normal.woff2', 'Lilita One']]) try { cv.GlobalFonts.registerFromPath(require.resolve(p), n); } catch (e) {}
if (process.env.LANG2) G.setLang(process.env.LANG2);
module.exports = { cv, G, fs, list };

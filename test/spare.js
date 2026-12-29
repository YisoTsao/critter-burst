// 主要伺服器額度用完、連不上、連上不回話時，開房間會改走備用伺服器；備用房間的代碼有 X，朋友輸入就會找對地方
const path = require('path'), { spawn } = require('child_process'), WS = require(path.join(__dirname, '../server/node_modules/ws')), http = require('http'), G = require('../js/sim.js'); require('../js/roll.js'); require('../js/net.js');
const sleep = ms => new Promise(r => setTimeout(r, ms)); let bad = 0; const ok = (n, v) => { console.log(v ? '✓' : '✗', n); if (!v) bad++; }; class OWS extends WS { constructor(u) { super(u, { origin: 'http://localhost' }); this.on('error', () => {}); } }
const net = main => { const c = { s: [] }; c.net = new G.Net((t, m) => { if (t === 'status') c.s.push(m); if (t === 'error') c.err = m; if (t === 'room') c.code = c.net.code; }, { WS: OWS, rtc: false }); c.net.H = [{ u: main }, { u: 'http://localhost:9972', sleepy: true, mark: 'X' }]; return c; };
const till = async (f, ms) => { const t = Date.now(); while (!f() && Date.now() - t < ms) await sleep(30); return Date.now() - t; };
(async () => {
  const sv = spawn(process.execPath, [path.join(__dirname, '../server/index.js')], { env: { ...process.env, PORT: 9972 }, stdio: 'ignore' }); process.on('exit', () => sv.kill());
  const full = new WS.WebSocketServer({ port: 9970 }); full.on('connection', w => { w.send('{"t":"err","e":"limit"}'); w.close(4003); }); const mute = http.createServer(() => {}).listen(9971); mute.on('upgrade', () => {}); await sleep(500);
  const a = net('http://localhost:9970'); a.net.create(); await till(() => a.code, 9000); ok('額度用完，改開在備用伺服器：' + a.code, /^X[A-Z2-9]{4}$/.test(a.code || ''));
  const b = net('http://localhost:9970'); b.net.join(a.code); await till(() => b.net.peer && b.net.peer.on, 5000); ok('朋友輸入那個代碼就進得來', b.net.me === 1 && !!b.net.peer.on);
  a.net.ws.close(); await till(() => !b.net.peer.on, 2000); await till(() => b.net.peer.on, 4000); ok('備用房間斷線也接得回來', b.net.peer.on && a.net.code === a.code);
  const c = net('http://localhost:9970'); c.net.join('ABCD'); await till(() => c.err, 5000); ok('加入時額度用完，說明原因', /額度/.test(c.err || ''));
  const d = net('http://localhost:9999'); d.net.create(); const t1 = await till(() => d.code, 9000); ok(`主要伺服器連不上，${(t1 / 1000).toFixed(1)} 秒後換備用`, /^X/.test(d.code || ''));
  const e = net('http://localhost:9971'); e.net.create(); const t2 = await till(() => e.code, 30000); ok(`主要伺服器不回話，${(t2 / 1000).toFixed(1)} 秒後換備用`, /^X/.test(e.code || ''));
  process.exit(bad ? 1 : 0);
})();

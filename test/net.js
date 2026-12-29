// 兩個客戶端透過真的房間伺服器（本機開一台）對打，加上延遲、抖動、塞車，核對兩邊每半秒的核對碼。
// 平常用 Cloudflare 版；環境變數 SPARE=1 改測備用的 Render 版
// node test/net.js [單程延遲ms 抖動ms 塞車機率 場數 加速]
const path = require('path'), { spawn } = require('child_process'); const WS = require(path.join(__dirname, '../server/node_modules/ws'));
const G = require('../js/sim.js'); require('../js/roster.js'); require('../js/ai.js'); require('../js/roll.js'); require('../js/net.js');
const [D, J, L, N] = [2, 3, 4, 5].map((i, k) => process.argv[i] == null ? [40, 10, .01, 4][k] : +process.argv[i]), port = 9000 + (process.pid % 900);
class OWS extends WS { constructor(u) { super(u, { origin: 'http://localhost' }); } }
// 塞車：TCP 掉一個封包，後面的都要等它重送，所以是「整串晚到」
const mkLag = () => { const q = () => { let last = 0; return (d, f) => { const t = performance.now(); let at = t + D / 2 + Math.random() * J / 2 + (Math.random() < L ? 200 + D * 2 : 0); at = Math.max(at, last); last = at; setTimeout(() => f(d), at - t); }; }; return { in: q(), out: q() }; };
const sleep = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  if (process.env.SPARE) { const sv = spawn(process.execPath, [path.join(__dirname, '../server/index.js')], { env: { ...process.env, PORT: port }, stdio: 'inherit' }); process.on('exit', () => sv.kill()); await sleep(500); } else await require('../worker/dev.js').start(port, { conns: 999, makes: 999 });
  const C = [0, 1].map(i => { const c = { i, done: 0, res: [], hist: null }; c.net = new G.Net((t, m) => { if (t === 'go') { c.ai = new G.AI(c.net.roll.sim, i, 3); c.t = performance.now(); c.acc = 0; c.fin = 0; c.stall = 0; } if (t === 'error') { console.log('錯誤', i, m); process.exit(1); } if (t === 'room' && !i) c.code = m.code; }, { host: 'http://localhost:' + port, WS: OWS, lag: mkLag(), touch: false }); return c; });
  await C[0].net.create(); while (!C[0].code) await sleep(20); await C[1].net.join(C[0].code); while (!C[0].net.peer || !C[0].net.peer.on) await sleep(20); await sleep(2500);
  const A = { same: 0, roll: 0, frames: 0, stall: 0, max: 0, hist: new Array(11).fill(0), bad: 0 }, t0 = Date.now(); let ms = [], delays = [];
  for (let g = 0; g < N; g++) {
    C[0].net.pick(G.ORDER[(g * 3 + 5) % 10]); C[1].net.pick(G.ORDER[(g * 7 + 8) % 10]); while (!C.every(c => c.net.roll && !c.net.roll.fin && c.ai)) await sleep(5);
    delays.push(C[0].net.roll.delay);
    await new Promise(ok => { const h = setInterval(() => { for (const c of C) { const r = c.net.roll, t = performance.now(); c.acc += Math.min(100, t - c.t) * r.rate(); c.t = t; while (c.acc >= 1000 / 60) { c.acc -= 1000 / 60; if (!r.ready()) { r.wait(); continue; } r.tick(c.ai.next()); if (r.bad) { console.log('對不上', r.bad); A.bad++; process.exit(1); } if (r.over && !c.fin) { c.fin = 1; c.net.end(r.sim.matchWinner); } } } if (C.every(c => c.net.roll.over && c.net.roll.sim.pt > 60)) { clearInterval(h); ok(); } }, 4); });
    const [x, y] = C.map(c => c.net.roll); if (x.sim.matchWinner !== y.sim.matchWinner) { console.log('輸贏不同'); process.exit(1); } A.same += x.same; ms.push(x.rtt);
    for (const r of [x, y]) { A.roll += r.stat.roll; A.frames += r.stat.frames; A.stall += r.stat.stall; A.max = Math.max(A.max, r.stat.max); r.stat.hist.forEach((v, i) => A.hist[i] += v); r.fin = 1; } for (const c of C) c.ai = null;
  }
  const tot = A.hist.reduce((s, v, i) => s + v * i, 0);
  console.log(`單程${D}±${J} 塞車${L * 100}%｜來回${ms.reduce((a, b) => a + b, 0) / ms.length | 0}ms 按鍵晚${delays[0]}格｜${N}場 ${A.frames / 2 | 0}格 核對${A.same}次 不同${A.bad}｜倒回${(A.roll / A.frames * 100).toFixed(1)}%的格 平均退${A.roll ? (tot / A.roll).toFixed(1) : 0}格 最多${A.max}｜停等${(A.stall / A.frames * 100).toFixed(2)}%｜${(Date.now() - t0) / 1000 | 0}秒`); process.exit(0);
})();

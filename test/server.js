// 房間伺服器的防呆測試：亂傳、灌爆、同時搶位、錯的鑰匙、離開太久
const path = require('path'), { spawn } = require('child_process'), WS = require(path.join(__dirname, '../server/node_modules/ws')), port = 9950, sleep = ms => new Promise(r => setTimeout(r, ms)); let bad = 0; const ok = (n, v) => { console.log(v ? '✓' : '✗', n); if (!v) bad++; };
const conn = (o = {}) => new Promise(r => { const w = new WS(`ws://localhost:${port}/ws`, { origin: o.origin || 'https://critter-burst.vercel.app', headers: { 'x-forwarded-for': o.ip || '1.1.1.' + (Math.random() * 250 | 0) } }); w.m = []; w.b = 0; w.on('message', (d, b) => b ? w.b++ : w.m.push(JSON.parse(d))); w.on('error', e => { w.err = e.message; }); w.on('close', c => { w.c = c; r(w); }); w.on('open', () => r(w)); });
const say = (w, o) => w.send(JSON.stringify(o)), last = (w, t) => w.m.filter(m => m.t === t).pop(), T = 40;
(async () => {
  const sv = spawn(process.execPath, [path.join(__dirname, '../server/index.js')], { env: { ...process.env, PORT: port, AWAY_MS: 1500 }, stdio: 'ignore' }); process.on('exit', () => sv.kill()); await sleep(400);
  ok('別的網站連不進來', /403/.test((await conn({ origin: 'https://evil.example' })).err)); ok('像的網址也不行', /403/.test((await conn({ origin: 'https://critter-burst.vercel.app.evil.com' })).err));
  const a = await conn(); say(a, { t: 'create', v: 'x' }); await sleep(T); const R = last(a, 'room'); ok('開房間拿到四碼', /^[A-Z2-9]{4}$/.test(R.code));
  const n = await conn(); say(n, { t: 'join', code: 'ZZZZ', v: 'x' }); await sleep(T); ok('錯的代碼', last(n, 'err').e === 'none'); say(n, { t: 'join', code: R.code, v: 'y' }); await sleep(T); ok('版本不同', last(n, 'err').e === 'ver');
  const J = await Promise.all([conn(), conn(), conn()]); for (const j of J) say(j, { t: 'join', code: R.code.toLowerCase(), v: 'x' }); await sleep(T * 2); ok('三個人同時搶，只有一個進得來', J.filter(j => last(j, 'room')).length === 1 && J.filter(j => (last(j, 'err') || {}).e === 'full').length === 2);
  const b = J.find(j => last(j, 'room')); say(n, { t: 'back', code: R.code, key: 'nope', v: 'x' }); await sleep(T); ok('沒有鑰匙不能冒充', last(n, 'err').e === 'gone');
  say(a, { t: 'pick', k: 'hacker' }); say(b, { t: 'pick', k: 'fire' }); await sleep(T); ok('亂選角色不算', !last(a, 'go') && !last(a, 'st').seats[0].ready); say(a, { t: 'pick', k: 'qi' }); await sleep(T); const g = last(a, 'go'); ok('兩邊選好就開打，設定一樣', g && JSON.stringify(g) === JSON.stringify(last(b, 'go')));
  b.b = 0; a.send(Buffer.alloc(40, 1)); a.send(Buffer.alloc(200)); a.send(Buffer.alloc(2)); await sleep(T); ok('按鍵有轉送，太長太短的丟掉', b.b === 1);
  say(b, { t: 'end', id: 999, w: 1 }); await sleep(T); ok('別場的結果不算', last(b, 'st').phase === 'fight');
  const key = last(b, 'room').key; b.terminate(); await sleep(T); ok('斷線會通知對方', last(a, 'st').seats[1].on === false); const b2 = await conn(); say(b2, { t: 'back', code: R.code, key, id: g.id }); await sleep(T); ok('接回原本的位子', last(b2, 'room').me === 1 && last(a, 'on'));
  say(b2, { t: 'away', on: true }); await sleep(3000); ok('離開太久算棄權，不會卡死', (last(a, 'over') || {}).why === 'timeout' && last(a, 'over').w === 0);
  say(b2, { t: 'leave' }); await sleep(T); ok('朋友離開後房間還在', last(a, 'st').seats[1] === null); say(n, { t: 'join', code: R.code, v: 'x' }); await sleep(T); ok('別人可以再進來', !!last(n, 'room'));
  const j1 = await conn(); j1.send('{{{'); await sleep(T); ok('亂碼直接斷', j1.c === 4000); const j2 = await conn(); j2.send('x'.repeat(5000)); await sleep(T); ok('太大的訊息直接斷', j2.c === 1009); const j3 = await conn(); for (let i = 0; i < 700; i++) if (j3.readyState === 1) say(j3, { t: 'p', n: i }); await sleep(300); ok('灌爆會被斷', j3.c === 4008);
  const j4 = await conn(); for (const x of ['null', '5', '[]', '{"t":"join"}', '{"t":"back","code":{}}', '{"t":"end"}', '{"t":"pick","k":{"a":1}}', '{"t":"__proto__"}']) if (j4.readyState === 1) j4.send(x); await sleep(T); const w = []; for (let i = 0; i < 18; i++) w.push(await conn({ ip: '9.9.9.9' })); ok('同一個位址最多 16 條', w.filter(x => x.readyState === 1).length === 16);
  const mk = await conn({ ip: '8.8.8.8' }); for (let i = 0; i < 35; i++) say(mk, { t: 'create', v: 'x' }); await sleep(100); ok('一直開房間會被擋', last(mk, 'err').e === 'slow'); const h = await (await fetch(`http://localhost:${port}/healthz`)).json(); ok('伺服器還活著，房間沒有越積越多：' + h.rooms, h.ok && h.rooms <= 2);
  process.exit(bad ? 1 : 0);
})();

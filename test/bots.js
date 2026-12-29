// 電腦對電腦：node test/bots.js [每組場數] [等級]
const G = require('../js/sim.js'); require('../js/ai.js');
const N = +process.argv[2] || 40, lv = +(process.argv[3] || 2), lv2 = +(process.argv[4] || lv);
const K = process.env.CH ? process.env.CH.split(',') : G.ORDER, W = {}, len = []; let maxC = [], stuck = 0, tot = 0, timeups = 0, rounds = 0; const comboHist = {}; const used = {}; const dmgBy = {};
const part = (process.env.PART || '0/1').split('/').map(Number); // 分幾份同時跑：PART=0/4
for (const a of K) { W[a] = {}; if (K.indexOf(a) % part[1] !== part[0]) continue; for (const b of K) { let w = 0, d = 0; for (let n = 0; n < N; n++) {
  const s = new G.Sim(a, b, { seed: n * 7919 + 13 + a.length * 31 + b.length, quick: true }), A = [new G.AI(s, 0, lv), new G.AI(s, 1, lv2)]; let fr = 0, seq = []; const lastSt = ['', ''], stT = [0, 0];
  while (s.phase !== 'done' && fr < 60 * 60 * 8) { const i0 = A[0].next(), i1 = A[1].next(); s.step(i0, i1); fr++;
    for (const e of s.events) { if (e.type === 'comboend') { comboHist[e.n] = (comboHist[e.n] || 0) + 1; maxC.push([e.n, e.dmg, s.f[e.i].key]); } if (e.type === 'timeup') timeups++; if (e.type === 'ko' || e.type === 'timeup') rounds++; if (e.type === 'cast' || e.type === 'super') { const k = s.f[e.i].key + ':' + (e.id || 'X'); used[k] = (used[k] || 0) + 1; } if (e.type === 'supergo') used[s.f[e.i].key + ':Xgo'] = (used[s.f[e.i].key + ':Xgo'] || 0) + 1; if (e.type === 'superhit') { const k = s.f[1 - e.i].key + ':Xhit'; used[k] = (used[k] || 0) + 1; } }
    for (const e of s.events) if (e.type==='hit'||e.type==='stick'){const o=s.f[1-e.i];const k=o.key+':'+(e.type==='stick'?'X':e.ent||(o.move?o.move.id:'?'));const q=dmgBy[k]=dmgBy[k]||[0,0];q[0]++;q[1]+=e.dmg||0}
 s.events.length = 0; for (const i of [0, 1]) { const f = s.f[i], k = f.st + (f.move ? f.move.id : ''); if (k === lastSt[i]) { if (++stT[i] > 420 && !['idle', 'crouch', 'walkF', 'walkB', 'win', 'down'].includes(f.st)) { console.log('STUCK', a, b, n, k, f.t, s.phase); stuck++; stT[i] = 0; fr = 1e9; } } else { lastSt[i] = k; stT[i] = 0; } if (!isFinite(f.x + f.y + f.hp + f.vx + f.vy)) { console.log('NAN', a, b, k); process.exit(1); } } }
  if (fr >= 60 * 60 * 8 && fr < 1e9) { console.log('LONG', a, b, n); stuck++; } len.push(fr / 60); tot++; if (s.matchWinner === 0) w++; else if (s.matchWinner < 0) w += .5; } W[a][b] = w / N; } }
console.log('左邊角色的勝率（列=左，欄=右）等級', lv, lv2); console.log('      ', K.map(k => k.padStart(6)).join(''));
for (const a of K) console.log(a.padEnd(7), K.map(b => (W[a][b] * 100).toFixed(0).padStart(6)).join(''), ' 總平均', (K.filter(b => b !== a).reduce((q, b) => q + (W[a][b] + 1 - W[b][a]) / 2, 0) / (K.length - 1) * 100).toFixed(1));
len.sort((x, y) => x - y); console.log('場數', tot, '卡住', stuck, '回合', rounds, '時間到', timeups, '每場秒數中位', len[len.length >> 1].toFixed(0), '每回合', (len.reduce((a, b) => a + b, 0) / rounds).toFixed(1));
maxC.sort((x, y) => y[0] - x[0]); console.log('最長連段', JSON.stringify(maxC.slice(0, 6))); maxC.sort((x, y) => y[1] - x[1]); console.log('最痛連段', JSON.stringify(maxC.slice(0, 8))); console.log('連段分佈', JSON.stringify(comboHist)); console.log('出招', JSON.stringify(used));

const dl=Object.entries(dmgBy).map(([k,v])=>k+' '+v[0]+'次 '+Math.round(v[1]/v[0]));for(const k of K)console.log(dl.filter(x=>x.startsWith(k)).join(' | '));
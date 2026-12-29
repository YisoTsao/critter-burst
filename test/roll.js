// 同步演算法的大量測試：用假的時鐘，不用等。每種網路打很多場，兩邊和「沒有網路的標準答案」三方比對。
// node test/roll.js [每種幾場]
const G = require('../js/sim.js'); require('../js/ai.js'); require('../js/roll.js'); const N = +process.argv[2] || 20;
let seed = 5; const R = () => { seed = Math.imul(seed ^ seed >>> 15, 2246822519) + 0x9e3779b9 >>> 0; return (seed ^ seed >>> 16) >>> 0 / 1 ? ((seed ^ seed >>> 13) >>> 0) / 4294967296 : 0; };
const NETS = [['很順 15ms', 15, 3, 0], ['同城 40ms', 40, 10, .002], ['一般 70ms', 70, 20, .005], ['慢 110ms', 110, 30, .01], ['很慢 160ms', 160, 40, .01], ['會塞車 60ms', 60, 30, .04], ['超慢 230ms', 230, 50, .02], ['直連 12ms', 12, 6, .01, 1], ['直連掉很多 30ms', 30, 25, .1, 1], ['直連慢 90ms', 90, 40, .05, 1]];
let fail = 0; const sz = process.argv[3] ? [+process.argv[3]] : NETS.map((_, i) => i);
for (const ni of sz) { const [name, D, J, L, U] = NETS[ni]; /* U 直連：不照順序、掉了不補 */ const A = { roll: 0, frames: 0, stall: 0, max: 0, sum: 0, same: 0, dup: 0, ev: 0, miss: 0, gap: 0 };
  for (let g = 0; g < N; g++) {
    let t = 1000; const skew = [0, 31337.5], q = [], last = [0, 0], id = g % 250 + 1, cfg = { a: G.ORDER[g % 10], b: G.ORDER[(g * 3 + 1) % 10], seed: g * 7919 + 3, id, motion: g % 2, loose: [g % 2, 0] };
    const mk = i => new G.Roll({ ...cfg, me: i, delay: G.netDelay(D * 2 + J), now: () => t + skew[i], lossy: () => !!U, every: () => +process.env.EVERY || 3, send: b => { A.sent = (A.sent || 0) + 1; if (U) { if (R() >= L) q.push([t + D + R() * J, 1 - i, b]); return true; } let at = t + D + (R() * 2 - 1) * J + (R() < L ? 200 + D : 0); at = Math.max(at, last[i]); last[i] = at; q.push([at, 1 - i, b]); } });
    const P = [mk(0), mk(1)], ai = P.map((p, i) => new G.AI(p.sim, i, 2 + (g + i) % 2)), acc = [0, 0], ev = [[], []], fps = [1000 / 60, g % 3 === 0 ? 1000 / 31 : 1000 / 60 + .01], nx = [t, t + 400]; let end = 0, hold = 0, pr = [t, t + 400];
    while (t < 1000 + 900e3) {
      t += 2; for (let k = 0; k < q.length;) if (q[k][0] <= t) { const [, to, b] = q.splice(k, 1)[0]; P[to].recv(b); } else k++;
      for (const i of [0, 1]) if (t >= nx[i]) { const p = P[i]; let dt = Math.min(100, t - pr[i]); pr[i] = t; nx[i] = t + fps[i] + (R() < .003 ? 150 : 0); acc[i] += dt * p.rate(); let c = 0; while (acc[i] >= 1000 / 60 && c++ < 5) { acc[i] -= 1000 / 60; if (!p.ready()) { p.wait(); hold++; continue; } const inp = p.over ? 0 : g % 4 === 3 ? (R() < .2 ? (p.z = R() * 2048 | 0) : p.z || 0) : ai[i].next(); for (const e of p.tick(inp)) ev[i].push(e); if (p.bad) { fail++; console.log('對不上', name, g, p.bad); t = 1e9; } } if (c >= 5) acc[i] = 0; }
      if (P[0].over && P[1].over && ++end > 400) break;
    }
    const [x, y] = P; if (!x.over || !y.over) { fail++; console.log('沒打完', name, g, x.n, y.n, x.his.length, y.his.length, x.sim.phase); continue; }
    // 標準答案：用兩邊真正送出的按鍵從頭跑一次
    const s = new G.Sim(cfg.a, cfg.b, { seed: cfg.seed, rounds: 2, meter: 60, motion: !!cfg.motion }); s.f[0].loose = !!cfg.loose[0]; const tr = [...s.events]; s.events = []; let f = 0; while (s.phase !== 'done') { s.step(x.mine[f] | 0, y.mine[f] | 0); tr.push(...s.events); s.events = []; f++; }
    const same = P.every(p => p.sim.matchWinner === s.matchWinner && p.sim.wins.join() === s.wins.join() && p.sim.f[0].hp === s.f[0].hp && p.sim.f[1].hp === s.f[1].hp); if (!same) { fail++; console.log('結果不同', name, g); }
    const cnt = (a, y) => a.filter(e => e.type === y).length; for (const e of ev) { for (const k of ['ko', 'match', 'round', 'timeup']) if (cnt(e, k) !== cnt(tr, k)) { fail++; console.log('大事件次數不對', name, g, k, cnt(e, k), cnt(tr, k)); } A.ev += cnt(tr, 'hit'); A.dup += Math.max(0, cnt(e, 'hit') - cnt(tr, 'hit')); A.miss += Math.max(0, cnt(tr, 'hit') - cnt(e, 'hit')); }
    for (const p of P) { A.roll += p.stat.roll; A.frames += p.stat.frames; A.stall += p.stat.stall; A.max = Math.max(A.max, p.stat.max); A.sum += p.stat.hist.reduce((s, v, i) => s + v * i, 0); A.same += p.same; }
  }
  console.log(`${name}±${J} 塞${L * 100}%：${N}場 ${A.frames}格 核對${A.same}次｜倒回${(A.roll / A.frames * 100).toFixed(1)}%的格 平均${(A.sum / (A.roll || 1)).toFixed(1)} 最多${A.max}｜停等${(A.stall / A.frames * 100).toFixed(2)}%｜每秒送${(A.sent / A.frames * 60).toFixed(0)}包｜打擊特效多演${(A.dup / A.ev * 100).toFixed(1)}% 少演${(A.miss / A.ev * 100).toFixed(1)}%`);
}
console.log(fail ? '有問題 ' + fail : '全部對得上'); process.exit(fail ? 1 : 0);

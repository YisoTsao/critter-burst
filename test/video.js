// 做宣傳影片：遊戲裡真的打出來的畫面（電腦對電腦），一格一格畫出來交給 ffmpeg，沒有加速。
// node test/video.js scan          找精彩的片段
// node test/video.js landscape|portrait 輸出.mp4 [第幾段,第幾段]
process.env.LANG2 = process.env.LANG2 || 'en'; const { cover, cv, G, fs } = require('./cover.js'); const { spawn } = require('child_process');
const LV = 2, mk = (a, b, seed, meter) => { const s = new G.Sim(a, b, { seed, rounds: 2, meter }); return { s, ai: [new G.AI(s, 0, LV), new G.AI(s, 1, LV)] }; };
const step = m => m.s.step(m.ai[0].next(), m.ai[1].next());
// 角色、對手、亂數、起始能量、從第幾格到第幾格
const CLIPS = JSON.parse(process.env.CLIPS || 'null') || [['fire', 'ice', 6, 256, 162], ['volt', 'flash', 4, 540, 156], ['fire', 'ice', 2, 866, 180], ['light', 'qi', 7, 262, 112], ['ice', 'fire', 2, 987, 172], ['star', 'venom', 8, 1660, 170]];
// 一段：從頭打到那裡，只畫要的格數。portrait 只取兩人中間那一塊，血條縮到同寬
function play(clip, mode, q, every, cb) {
  const [a, b, seed, from, len] = clip, m = mk(a, b, seed, 60), port = mode === 'portrait', C = cv.createCanvas(1280 * q, 720 * q), v = new G.View(C, { q, shake: .7, flash: .35 }), PW = Math.round(480 * q), P = port ? cv.createCanvas(PW, 720 * q) : C, px = P.getContext('2d'); let ez = null, ox = null; const cut = v.cutin, T = port && cv.createCanvas(PW, PW * .5625), tx = T && T.getContext('2d'); if (port) v.cutin = () => {};
  for (let i = 0; i < from + len; i++) {
    step(m); v.tick(m.s); m.s.events.length = 0; const on = i >= from && (i - from) % every === 0; if (i < from - 14) { v.want = null; continue; } if (!on && i > from && !v.want) continue;
    if (port) { const [f, o] = m.s.f, d = Math.abs(f.x - o.x), z = Math.max(.62, Math.min(1.1, 430 / (d + 170))); ez = ez == null ? z : ez + (z - ez) * .08; if (!m.s.superOn) { v.cam.z = ez; v.cam.x = (f.x + o.x) / 2; } }
    v.draw(m.s, { hud: !port }); if (!on) continue;
    if (port) { // 大招時跟著被打的人，切入的橫幅縮到看得到整個招名
      const [f, o] = m.s.f, sup = m.s.superOn, w = 1280 * q, tgt = Math.max(PW / 2, Math.min(w - PW / 2, sup ? (v.scr(m.s.f[1 - sup.i].x, 0)[0] * .75 + v.scr(sup.x, 0)[0] * .25) * q : w / 2)); ox = ox == null ? tgt : ox + (tgt - ox) * .16;
      px.globalCompositeOperation = 'source-over'; px.globalAlpha = 1; px.setTransform(1, 0, 0, 1, 0, 0); px.drawImage(C, PW / 2 - ox, 0); const X = v.x, Q = v.q; v.x = px; v.q = PW / 1280; v.hud(m.s, { top: true }); if (m.s.flash && sup) { tx.setTransform(1, 0, 0, 1, 0, 0); tx.clearRect(0, 0, T.width, T.height); v.x = tx; cut.call(v, m.s); px.setTransform(1, 0, 0, 1, 0, 0); px.drawImage(T, -PW * .02, 720 * q * .22, PW * 1.06, PW * .597); } v.x = X; v.q = Q; }
    cb(P);
  }
}
if (process.argv[2] === 'scan') {
  const P = process.argv[3].split(',').map(x => x.split('-')), N = +process.argv[4] || 12, out = [];
  for (const [a, b] of P) for (let seed = 1; seed <= N; seed++) { const m = mk(a, b, seed, 60), ev = []; let i = 0; for (; i < 60 * 80; i++) { step(m); for (const e of m.s.events) { if (e.type === 'hit') ev.push([i, 'h', e.i, e.pow || 1, m.s.f[0].hp | 0, m.s.f[1].hp | 0]); if (e.type === 'supergo') ev.push([i, 'X', e.i]); if (e.type === 'cast') ev.push([i, 'c', e.i, e.id]); if (e.type === 'ko') ev.push([i, 'K', e.i]); if (e.type === 'superhit' || e.type === 'comboend') ev.push([i, e.type[0] === 's' ? 'Z' : 'e', e.i, e.n]); } m.s.events.length = 0; if (m.s.wins[0] + m.s.wins[1] > 0) break; }
    for (const len of [210]) { let best = [0]; for (let t = 60; t < i - len; t += 15) { const w = ev.filter(e => e[0] >= t && e[0] < t + len && 'hc'.includes(e[1])); const sc = w.filter(e => e[1] === 'h').reduce((q, e) => q + e[3], 0) + w.filter(e => e[1] === 'c').length * 2 + (new Set(w.map(e => e[2])).size > 1 ? 4 : 0) - ev.filter(e => e[1] === 'X' && e[0] > t - 200 && e[0] < t + len).length * 20; if (sc > best[0]) best = [sc, t]; } out.push([best[0], a, b, seed, 'fight@' + best[1], 'X:' + ev.filter(e => e[1] === 'X').map(e => e[2] + '@' + e[0]).join(' '), 'KO:' + ev.filter(e => e[1] === 'K').map(e => e[0]).join(' ')]); } }
  out.sort((a, b) => b[0] - a[0]); console.log(out.map(o => o.join(' ')).join('\n'));
}

const M = process.argv[2];
if (M === 'sheet') { // 先看縮圖挑片段：sheet landscape|portrait out.jpg
  const mode = process.argv[3], w = mode === 'portrait' ? 160 : 320, h = mode === 'portrait' ? 240 : 180, N = 10, S = cv.createCanvas(w * N, h * CLIPS.length), x = S.getContext('2d'); CLIPS.forEach((c, j) => { let i = 0; play(c, mode, .5, Math.ceil(c[4] / N), P => { x.drawImage(P, i++ * w, j * h, w, h); }); }); fs.writeFileSync(process.argv[4], S.toBuffer('image/jpeg', 85));
} else if (M === 'landscape' || M === 'portrait') { // 每段一個程式一起畫，最後接起來
  const out = process.argv[3], part = process.argv[4], port = M === 'portrait', q = port ? 2.25 : 1.5, W = port ? 1080 : 1920, H = port ? 1620 : 1080, enc = f => { const p = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgba', '-s', `${W}x${H}`, '-r', '60', '-i', '-', '-an', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '14', '-pix_fmt', 'yuv420p', f], { stdio: ['pipe', 'inherit', 'inherit'] }); return p; };
  if (part != null) (async () => {
    const p = enc(out), L = []; if (part === '-1') { const C = cv.createCanvas(W, H), x = C.getContext('2d'), k = cover(port ? 'portrait' : 'landscape'); x.imageSmoothingQuality = 'high'; x.drawImage(k, 0, 0, W, H); const d = C.data(); for (let i = 0; i < 54; i++) if (!p.stdin.write(d)) await new Promise(r => p.stdin.once('drain', r)); }
    else play(CLIPS[part], M, q, 1, P => p.stdin.write(Buffer.from(P.data()))); p.stdin.end(); })();
}

// 宣傳短片：node test/video.js 1920x1080|1080x1620 段號 輸出.mp4（一段一個檔，再接起來，見 test/pack.sh）。LOOK=輸出.png 只看縮圖
const { cover, G, cv } = require('./cover.js'), fs = require('fs'), { spawn } = require('child_process');
const [, , size, seg, out] = process.argv, [W, H] = size.split('x').map(Number), tall = H > W, q = tall ? H / 720 : W / 1280;
// 每一段：誰打誰、距離、第幾回合的光、輸入、要拍第幾格到第幾格
const SEG = [
  { still: 40 },
  { a: 'mech', b: 'kohane', d: 190, tone: 0, js: [['0', 6], ['LP', 2], ['0', 9], ['LP', 2], ['0', 10], ['HP', 2], ['0', 12], ['ID s1H', 1], ['0', 200]], to: 120 },
  { a: 'kohane', b: 'mech', d: 200, tone: 1, js: [['0', 4], ['LK', 2], ['0', 10], ['HK', 2], ['0', 12], ['ID s1H', 1], ['0', 300]], to: 145, tt: 118 },
  { a: 'mech', b: 'kohane', d: 160, tone: 1, js: [['0', 4], ['ID s2H', 1], ['0', 300]], to: 100 },
  { a: 'kohane', b: 'mech', d: 210, tone: 2, js: [['0', 2], ['ID X', 1], ['0', 600]], cx: 520, to: 285 },
  { a: 'mech', b: 'kohane', d: 200, tone: 2, js: [['0', 2], ['ID X', 1], ['0', 600]], cx: 300, to: 275 }
];
(async () => {
  await G.load(); const S = SEG[+seg], to = tall && S.tt || S.to, look = process.env.LOOK, step = look ? +(process.env.EVERY || 12) : 1, shots = []; let ff, X;
  const o = cv.createCanvas(W, H), x = o.getContext('2d'); if (!look) { ff = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgba', '-s', size, '-r', '60', '-i', '-', '-an', '-c:v', 'libx264', '-preset', 'medium', '-crf', '17', '-pix_fmt', 'yuv420p', out]); ff.stderr.pipe(process.stderr); }
  const push = async n => { if (look) { const t = cv.createCanvas(tall ? 160 : 384, tall ? 240 : 216), y = t.getContext('2d'); y.drawImage(o, 0, 0, t.width, t.height); shots.push([n, t]); } else if (!ff.stdin.write(Buffer.from(x.getImageData(0, 0, W, H).data.buffer))) await new Promise(f => ff.stdin.once('drain', f)); };
  if (S.still) { const c = cover(size); for (let i = 0; i < S.still; i++) { const k = 1 + .0014 * i + (i > S.still - 9 ? Math.pow((i - S.still + 9) / 9, 2) * .5 : 0), [hx, hy] = tall ? [446, 783] : [925, 405]; x.setTransform(k, 0, 0, k, hx * (1 - k), hy * (1 - k)); x.imageSmoothingQuality = 'high'; x.drawImage(c, 0, 0, W, H); await push(i); } }
  else { const s = new G.Duel(S.a, S.b, { training: true, infMeter: true, meter: 100 }), c = cv.createCanvas(Math.round(1280 * q), Math.round(720 * q)), v = new G.View(c, { q, zmax: tall ? 1.35 : 1.75, flash: .5 }); v.stage = new G.Shop(); v.stage.tone(S.tone); s.f[0].x = -S.d / 2; s.f[1].x = S.d / 2; for (let i = 0; i < 40; i++) { s.step(0, 0); v.tick(s); s.events.length = 0; }
    if (tall) for (const k of ['mech', 'kohane']) G.CH[k].sup.name = ' '; // 直式會裁到字，不放招名
    const Q = []; for (const [k, n] of S.js) for (let i = 0; i < n; i++) Q.push(k); let mx = null; for (let i = 0; i < to; i++) { let m = 0; const k = Q[i] || '0'; if (k.startsWith('ID ')) { const id = k.slice(3); s.f[0].buf = { c: id === 'X' ? 'X' : 'S', id: id.replace(/H$/, ''), hv: /H$/.test(id), t: s.frame }; } else m = G.parse([[k, 1]])[0]; s.step(m, 0); v.tick(s); s.events.length = 0;
      const w = v.cam, mid = 640 + ((s.f[0].x + s.f[1].x) / 2 - w.x) * w.z; mx = mx == null ? mid : mx + (mid - mx) * .12; if (i % step) continue; v.draw(s, { hud: !tall, nolamp: 1 }); x.setTransform(1, 0, 0, 1, 0, 0); const cut = S.cx && i > 4 && i < 58, L = tall ? Math.max(0, Math.min(c.width - W, (cut ? S.cx : mx) * q - W / 2)) : 0; x.drawImage(c, Math.round(L), 0, W, H, 0, 0, W, H); await push(i); } }
  if (look) { const t0 = shots[0][1], N = tall ? 12 : 5, g = cv.createCanvas(N * t0.width, Math.ceil(shots.length / N) * t0.height), y = g.getContext('2d'); shots.forEach(([n, t], i) => { y.drawImage(t, i % N * t0.width, Math.floor(i / N) * t0.height); y.fillStyle = '#000'; y.font = '14px sans'; y.fillText(n, i % N * t0.width + 4, Math.floor(i / N) * t0.height + t0.height - 6); }); fs.writeFileSync(look, g.toBuffer('image/png')); } else { ff.stdin.end(); await new Promise(f => ff.on('close', f)); }
})();

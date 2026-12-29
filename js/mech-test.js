// 機師試打：一個小的練習場。拳腳、摔、四個招式和一個大招都能用。
(function () {
const G = window.G, B = G.BTN, $ = s => document.querySelector(s), cv = $('#cv'), q = new URLSearchParams(location.search), debug = q.has('debug');
const view = new G.View(cv, { q: 1, shake: matchMedia('(prefers-reduced-motion:reduce)').matches ? .3 : 1, flash: .6, zmax: 1.75 }), night = view.stage, shop = new G.Shop(); view.stage = shop;
const au = new G.Audio(); au.vol = .7; au.mvol = 0; let sound = true;
let sim, ai = null, foe = 'stand', slow = false, acc = 0, last = 0, qk = 1, qn = 0, ft = [], cd = 0, ready = false, demo = null; const touch = document.documentElement.classList.contains('touch');
function reset() { sim = new G.Sim('mech', 'mech', { training: true, infMeter: true, meter: 100, seed: Date.now() & 0xffffff }); sim.f[0].loose = touch; demo = null; sim.f[0].x = -90; sim.f[1].x = 90; view.reset(); ai = foe === 'cpu' ? new G.AI(sim, 1, 0) : null; cd = 40; }
// 按鍵
const down = new Set(), pulse = new Map(), MAP = { KeyA: B.L, ArrowLeft: B.L, KeyD: B.R, ArrowRight: B.R, KeyW: B.U, ArrowUp: B.U, KeyS: B.D, ArrowDown: B.D, KeyJ: B.A, KeyK: B.B }, SP = { KeyU: 's1', KeyI: 's2', KeyO: 's3', KeyL: 'X', KeyH: 'T' };
const inject = (id, hv) => { if (sim) sim.f[0].buf = { c: id, hv: !!hv, t: sim.frame }; };
// 按招式鈕：自己走到適合的距離再出招
const WANT = { s1: 300, s2: 132, s3: 235, as: 250, X: 420, T: 140 };
function runDemo() {
  if (!demo) return 0; const f = sim.f[0], o = sim.f[1], d = Math.abs(o.x - f.x), fw = f.face > 0 ? B.R : B.L; if (++demo.t > 420) { demo = null; return 0; }
  if (demo.up) { if (f.st === 'air' && f.t >= 9) { inject('s1', 1); demo = null; } return demo && demo.t - demo.up < 7 ? B.U | fw : 0; }
  if (!['idle', 'walkF', 'walkB', 'crouch'].includes(f.st) || !['idle', 'walkF', 'walkB', 'crouch', 'block', 'atk'].includes(o.st) || sim.superOn) return 0; if (d > WANT[demo.id]) return fw;
  if (demo.id === 'as') { demo.up = demo.t; return B.U | fw; } inject(demo.id); demo = null; return 0;
}
for (const b of document.querySelectorAll('#moves button')) b.onclick = () => { if (sound) au.resume(); demo = { id: b.dataset.m, t: 0 }; b.blur(); };
addEventListener('keydown', e => { if (e.metaKey || e.ctrlKey || e.altKey) return; if (e.code in SP) { e.preventDefault(); if (!e.repeat) { if (sound) au.resume(); inject(SP[e.code], e.shiftKey); } return; } if (!(e.code in MAP)) return; e.preventDefault(); if (e.repeat) return; if (sound) au.resume(); down.add(e.code); pulse.set(e.code, 2); });
addEventListener('keyup', e => down.delete(e.code)); addEventListener('blur', () => down.clear());
for (const b of document.querySelectorAll('#pad button')) { const id = 'p' + b.dataset.k; MAP[id] = B[b.dataset.k]; b.addEventListener('pointerdown', e => { e.preventDefault(); try { b.setPointerCapture(e.pointerId); } catch (x) {} if (sound) au.resume(); down.add(id); pulse.set(id, 2); b.classList.add('dn'); }); for (const t of ['pointerup', 'pointercancel', 'lostpointercapture']) b.addEventListener(t, () => { down.delete(id); b.classList.remove('dn'); }); b.addEventListener('contextmenu', e => e.preventDefault()); }
const mask = () => { let m = 0; for (const k in MAP) if (down.has(k) || pulse.get(k) > 0) m |= MAP[k]; for (const [k, v] of pulse) v <= 1 ? pulse.delete(k) : pulse.set(k, v - 1); return m; };
function foeInput() { if (ai) return ai.next(); if (foe !== 'punch') return 0; const f = sim.f[1], o = sim.f[0], d = Math.abs(f.x - o.x); if (d > 146) return o.x < f.x ? B.L : B.R; if (cd > 0) { cd--; return 0; } if (f.st === 'idle' && o.st !== 'hit') { cd = 62; return B.A; } return 0; }
const press = (b, v) => b.setAttribute('aria-pressed', v);
for (const b of document.querySelectorAll('#foe button')) b.onclick = () => { foe = b.dataset.v; for (const o of document.querySelectorAll('#foe button')) press(o, o === b); b.blur(); reset(); };
$('#slow').onclick = e => { slow = !slow; press(e.target, slow); e.target.blur(); }; $('#cmp').onclick = e => { const r = $('#ref'); r.hidden = !r.hidden; press(e.target, !r.hidden); e.target.blur(); };
$('#calm').onclick = e => { setCalm(!view.calm); e.target.blur(); }; function setCalm(v) { view.calm = v; view.o.flash = v ? 0 : .6; view.o.shake = v ? .3 : 1; press($('#calm'), v); } setCalm(matchMedia('(prefers-reduced-motion:reduce)').matches);
$('#night').onclick = e => { view.stage = view.stage === shop ? night : shop; press(e.target, view.stage === night); e.target.blur(); }; $('#snd').onclick = e => { sound = !sound; au.vol = sound ? .7 : 0; press(e.target, sound); e.target.blur(); };
$('#opt').onclick = e => { const o = $('.bar').classList.toggle('open'); e.target.setAttribute('aria-expanded', o); };
function size() { const w = cv.clientWidth * (devicePixelRatio || 1) / 1280, n = Math.max(.5, Math.min(1.75, Math.round(w * 8) / 8)) * qk; if (Math.abs(n - qn) > .05) { qn = n; view.setQ(n); } } addEventListener('resize', size);
function tick() { { const m = mask(); if (m) demo = null; const a = demo ? runDemo() : m; sim.step(a, foeInput()); } if (sound) for (const e of sim.events) au.ev(e, sim); view.tick(sim); sim.events.length = 0; }
let fps = 0, draw = 0;
function loop(now) {
  requestAnimationFrame(loop); if (!ready) return; const dt = last ? Math.min(100, now - last) : 16; last = now; acc += dt * (slow ? .22 : 1) * (view.slow > 0 ? .34 : 1); let n = 0; while (acc >= 1000 / 60 && n < 5) { acc -= 1000 / 60; tick(); n++; } if (n === 5) acc = 0;
  const t0 = performance.now(); if (view.pose) view.draw(sim, { nolamp: 1, tag: ['你', '對手'] }); draw = draw * .95 + (performance.now() - t0) * .05; fps = fps * .95 + 1000 / dt * .05;
  if (debug) { const x = view.x; x.setTransform(1, 0, 0, 1, 0, 0); x.fillStyle = '#000'; x.font = '24px monospace'; x.fillText(`${fps.toFixed(0)}fps draw ${draw.toFixed(1)}ms q${qn}`, 20, cv.height - 20); }
  ft.push(dt); if (ft.length >= 90) { const m = ft.slice().sort((a, b) => a - b)[60]; ft = []; if (m > 21 && qk > .55 && !document.hidden) { qk *= .8; size(); } }
}
addEventListener('visibilitychange', () => { last = 0; ft = []; });
if (window.MECH_REF) $('#ref').src = window.MECH_REF;
const im = new Image(); im.onload = () => { G.mechImg = im; try { G.mechAlt = G.mechTint(im); } catch (e) {} size(); reset(); try { view.warm(); } catch (e) {} ready = true; $('#load').remove(); window.mechTest = { sim: () => sim, view, stat: () => ({ fps, draw, qn }) }; }; im.onerror = () => { $('#load').textContent = '角色圖載入失敗，請重新整理'; }; im.src = window.MECH_IMG || 'img/mech.webp';
requestAnimationFrame(loop);
})();

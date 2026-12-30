// 主程式：輸入、選單、模式、主迴圈。
(function () {
const G = window.G, B = G.B4, FT = G.FT, K = G.FTLIST, cg = G.cg, T = G.tr, $ = s => document.querySelector(s), $$ = (s, e) => [...(e || document).querySelectorAll(s)], ui = $('#ui'), cv = $('#cv'), body = document.body, root = document.documentElement;
const q0 = new URLSearchParams(location.search), COARSE = matchMedia('(hover:none) and (pointer:coarse)').matches || q0.has('touch'), CALM = matchMedia('(prefers-reduced-motion:reduce)').matches;
const INFO = { mech: '近身重拳型：一拳推開，再撞牆追打', kohane: '腿長連踢型：踢得遠、跳得高，還有遠距離招' };
let set = Object.assign({ sfx: .8, mus: .5, calm: CALM, lang: '' }, cg.get('set', {})), sel = Object.assign({ a: K[0], b: K[1] || K[0], lv: 0 }, cg.get('sel', {})), seen = cg.get('seen', 0);
const fixSel = () => { for (const k of ['a', 'b']) if (!K.includes(sel[k])) sel[k] = K[k === 'a' ? 0 : 1] || K[0]; if (!G.LEVELS[sel.lv]) sel.lv = 0; }; fixSel();
const auto = () => { const l = cg.locale || (/crazygames/.test(document.referrer + location.hostname) ? 'en' : navigator.language || 'en'); return /^zh/i.test(l) ? 'zh' : 'en'; }; G.setLang(set.lang || auto()); if (q0.has('lang')) G.setLang(q0.get('lang'));
const save = () => { cg.set('set', set); cg.set('sel', sel); cg.set('seen', seen); };
const pageName = () => { document.title = window.gameName(); }; pageName();
// ---------- 畫面和聲音 ----------
const view = new G.View(cv, { q: 1, zmax: 1.75 }); view.stage = new G.Shop(); const poster = new G.Poster(view), au = new G.Audio(); let glOff = q0.has('nogl');
if (!glOff) try { const O = window.OffscreenCanvas && !q0.has('dom') ? new OffscreenCanvas(2, 2) : document.createElement('canvas'); G.useBody(new G.Body(O)); if (!G.body() && window.OffscreenCanvas) G.useBody(new G.Body(document.createElement('canvas'))); if (G.body()) view.setQ(1); else console.warn('WebGL', 'off'); } catch (e) { console.warn('WebGL', e); }
const calm = () => { view.calm = set.calm; view.o.flash = set.calm ? 0 : .6; view.o.shake = set.calm ? .3 : 1; body.classList.toggle('calm', set.calm); }; calm();
let adMute = false; const sound = () => { au.setVol(set.sfx, set.mus); const m = cg.muted || adMute; au.hush = m; if (au.out) au.out.gain.value = m ? 0 : .85; }; cg.onMute = sound; const wake = () => { const n = !au.c; au.resume(); if (n && au.c) sound(); };
let sim = null, ais = [null, null], mode = '', scr = 'load', paused = false, touch = false, run = null, tag = null, slow = 0, endT = 0, best = [[0, 0], [0, 0]], played = 0, wiping = false, late = 0;
// ---------- 鍵盤 ----------
const down = new Set(), pulse = new Map(), MV1 = { KeyA: B.L, KeyD: B.R, KeyW: B.U, KeyS: B.D }, MV2 = { ArrowLeft: B.L, ArrowRight: B.R, ArrowUp: B.U, ArrowDown: B.D };
const ONE = { KeyJ: B.LP, KeyK: B.LK, KeyU: B.HP, KeyI: B.HK, KeyL: B.S, Semicolon: B.SH, KeyO: B.X, KeyH: B.T }, AT1 = { KeyF: B.LP, KeyG: B.LK, KeyR: B.HP, KeyT: B.HK, KeyV: B.S, KeyB: B.SH, KeyY: B.X }, AT2 = { KeyJ: B.LP, KeyK: B.LK, KeyU: B.HP, KeyI: B.HK, KeyL: B.S, Semicolon: B.SH, KeyO: B.X, Numpad1: B.LP, Numpad2: B.LK, Numpad4: B.HP, Numpad5: B.HK, Numpad3: B.S, Numpad0: B.SH, Numpad6: B.X };
// 鍵盤排列不一樣的地方（法文 AZERTY 之類），畫面上寫那個位置真正印的字
const KEYN = { Semicolon: ';' }; let LAY = null; if (navigator.keyboard && navigator.keyboard.getLayoutMap) navigator.keyboard.getLayoutMap().then(m => { LAY = m; }, () => {}); const kn = c => { const v = LAY && LAY.get(c); return v && v.length === 1 ? v.toUpperCase() : KEYN[c] || c.replace(/^Key/, ''); }, kb = c => `<kbd>${c.length > 1 && /^(Key|Semi)/.test(c) ? kn(c) : c}</kbd>`;
addEventListener('keydown', e => {
  if (e.metaKey || e.ctrlKey || e.altKey) return; if (/^(Arrow|Space|Numpad)/.test(e.code) || scr === 'fight' && e.code !== 'Tab') e.preventDefault(); if (e.repeat && scr === 'fight') return; wake(); body.classList.add('kb'); if (!down.has(e.code)) pulse.set(e.code, 2); down.add(e.code); touchMode(false); if (!wiping && !cg.busy) key(e.code, e);
});
addEventListener('keyup', e => down.delete(e.code)); const leave = () => { down.clear(); if (scr === 'fight' && !paused && !wiping) pause(true); }; addEventListener('blur', leave);
const mask = map => { let m = 0; for (const k in map) if (down.has(k) || pulse.get(k) > 0) m |= map[k]; return m; };
let padNow = [0, 0], padBtn = 0, padOld = 0, padSeen = false;
function pads() { const r = [0, 0]; let n = 0; padBtn = 0; for (const p of navigator.getGamepads ? navigator.getGamepads() : []) { if (!p || !p.connected || n > 1) continue; const b = i => p.buttons[i] && p.buttons[i].pressed, x = p.axes[0] || 0, y = p.axes[1] || 0; let m = 0; if (x < -.45 || b(14)) m |= B.L; if (x > .45 || b(15)) m |= B.R; if (y < -.55 || b(12)) m |= B.U; if (y > .5 || b(13)) m |= B.D; if (b(2)) m |= B.LP; if (b(3)) m |= B.HP; if (b(0)) m |= B.LK; if (b(1)) m |= B.HK; if (b(5)) m |= B.S; if (b(6)) m |= B.SH; if (b(7)) m |= B.X; if (b(4)) m |= B.T; if (b(9)) padBtn |= 1; if (m || padBtn) padSeen = true; r[n++] = m; } return r; }
function human(i) { if (mode === 'two') return i ? mask(MV2) | mask(AT2) | padNow[1] : mask(MV1) | mask(AT1) | padNow[0]; return mask(MV1) | mask(MV2) | mask(ONE) | padNow[0] | tm; }
// ---------- 觸控：左邊搖桿，右邊四顆攻擊鍵加摔。必殺和大招只能用轉的 ----------
const FIST = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill-rule="evenodd" d="M3.5 9.6A2.3 2.3 0 0 1 8 8.6a2.3 2.3 0 0 1 4.2-.3 2.3 2.3 0 0 1 4.2.2A2.3 2.3 0 0 1 20.500 9.800V15a5.500 5.500 0 0 1-5.500 5.500H9A5.500 5.500 0 0 1 3.500 15zM5.200 12.700v1.700h8a.9.9 0 0 1 0 1.800H9.600v1.600h3.600a2.550 2.550 0 0 0 0-5.100z"/></svg>', BOOT = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7.500 3h6.300v8.300c1.700 2 7.200 2.200 7.200 6v1.200H5.200v-3.700c1.700-2.600 2.300-7 2.300-11.800zM5.200 19.700H21V21.500H5.200z"/></svg>';
const svg = n => `<svg class="ar" viewBox="-11 -11 22 22" aria-hidden="true"><path d="${G.ARROW}" transform="rotate(${G.ANG[n]})"/></svg>`, limb = (p, w) => `<span class="lm ${p ? '' : 'k'}">${p ? FIST : BOOT}${w || T(p ? '手' : '腳')}</span>`;
const stick = new G.Stick(), RING = [6, 3, 2, 1, 4, 7, 8, 9], tp = new Map(), hold = new Map(); let tb = 0, tm = 0, tdir = -1;
$('#stick').insertAdjacentHTML('afterbegin', RING.map((n, i) => `<u data-n="${n}" style="--a:${i * 45}deg">${svg(6)}</u>`).join(''));
const labels = () => { const en = G.lang === 'en', old = $$('#btns b'); [['LP', '輕手', 'LIGHT'], ['HP', '重手', 'HEAVY'], ['LK', '輕腳', 'LIGHT'], ['HK', '重腳', 'HEAVY'], ['T', '摔', 'THROW']].forEach(([k, z, e], i) => { let b = old[i]; if (!b) { b = document.createElement('b'); b.className = k; b.dataset.k = k; $('#btns').append(b); } b.innerHTML = (k === 'T' ? '' : k[1] === 'P' ? FIST : BOOT) + (en ? e : z); }); }; labels();
const rot = () => body.classList.contains('rot');
{ // 搖桿：按在圈裡就以圈心為準；按在圈外，圈會移到拇指底下；滑太遠圈會跟著走
  const z = $('#zl'), s = $('#stick'), n = s.querySelector('i'); let id = null, cx = 0, cy = 0, r = 60, hx = 0, hy = 0;
  const put = () => { let dx = cx - hx, dy = cy - hy; if (rot()) [dx, dy] = [dy, -dx]; s.style.transform = dx || dy ? `translate(${dx.toFixed(1)}px,${dy.toFixed(1)}px)` : ''; };
  const mv = e => { let dx = e.clientX - cx, dy = e.clientY - cy; const l = Math.hypot(dx, dy); if (l > r * 1.2) { const k = (l - r * 1.2) / l; cx += dx * k; cy += dy * k; dx -= dx * k; dy -= dy * k; put(); } if (rot()) [dx, dy] = [dy, -dx]; stick.move(dx / r, dy / r); const k = Math.min(1, r * .8 / (Math.hypot(dx, dy) || 1)); n.style.transform = `translate(${dx * k}px,${dy * k}px)`; };
  z.addEventListener('pointerdown', e => { e.preventDefault(); if (id != null) return; id = e.pointerId; try { z.setPointerCapture(id); } catch (x) {} s.style.transform = ''; const q = s.getBoundingClientRect(); r = q.width / 2 || 60; hx = q.left + q.width / 2; hy = q.top + q.height / 2; cx = hx; cy = hy; if (Math.hypot(e.clientX - cx, e.clientY - cy) > r * 1.25) { cx = e.clientX; cy = e.clientY; } put(); mv(e); });
  z.addEventListener('pointermove', e => { if (e.pointerId !== id) return; const L = e.getCoalescedEvents ? e.getCoalescedEvents() : []; if (L.length > 1) for (const q of L) mv(q); else mv(e); });
  const off = e => { if (e && e.pointerId !== id) return; id = null; stick.up(); n.style.transform = ''; s.style.transform = ''; }; for (const t of ['pointerup', 'pointercancel', 'lostpointercapture']) z.addEventListener(t, off); hold.set('stick', () => { off(); stick.reset(); });
}
{ // 按鈕：按在附近也算最近的那一顆，不用低頭找
  const z = $('#zr'), P = new Map(), els = $$('#btns b'), sync = () => { tb = 0; for (const b of P.values()) tb |= B[b.dataset.k]; for (const b of els) b.classList.toggle('dn', [...P.values()].includes(b)); };
  z.addEventListener('pointerdown', e => { e.preventDefault(); try { z.setPointerCapture(e.pointerId); } catch (x) {} let hit = null, bd = 1e9; for (const b of els) { const q = b.getBoundingClientRect(), d = Math.hypot(e.clientX - q.left - q.width / 2, e.clientY - q.top - q.height / 2) / (q.width / 2 || 30); if (d < bd) { bd = d; hit = b; } } if (bd > 2.1) return; P.set(e.pointerId, hit); tp.set(B[hit.dataset.k], 2); sync(); });
  const off = e => { if (P.delete(e.pointerId)) sync(); }; for (const t of ['pointerup', 'pointercancel', 'lostpointercapture']) z.addEventListener(t, off); hold.set('btns', () => { P.clear(); tp.clear(); sync(); });
}
function padTick() { let m = stick.next() | tb; for (const [k, v] of tp) { m |= k; v <= 1 ? tp.delete(k) : tp.set(k, v - 1); } if (stick.last !== tdir) { tdir = stick.last; const n = 5 + (tdir & B.R ? 1 : tdir & B.L ? -1 : 0) + (tdir & B.D ? -3 : tdir & B.U ? 3 : 0); for (const u of $$('#stick u')) u.classList.toggle('on', +u.dataset.n === n); } return m; }
const drop = () => { for (const f of hold.values()) f(); };
function touchMode(v) { if (touch === v) return; touch = v; body.classList.toggle('touch', v); drop(); layout(); if (scr === 'title') title(); showPad(); coachDraw(); }
addEventListener('pointerdown', e => { if (e.pointerType === 'touch') touchMode(true); body.classList.remove('kb'); wake(); }, true); for (const t of ['pointerup', 'touchend', 'click']) addEventListener(t, wake, true);
for (const t of ['contextmenu', 'gesturestart', 'dblclick', 'dragstart']) addEventListener(t, e => e.preventDefault()); for (const t of ['touchmove', 'touchstart']) $('#pad').addEventListener(t, e => e.preventDefault(), { passive: false }); addEventListener('wheel', e => { if (!e.target.closest || !e.target.closest('.list,.box')) e.preventDefault(); }, { passive: false });
function showPad() { const h = !(touch && scr === 'fight' && !paused && mode !== 'two'); if (h && !$('#pad').hidden) drop(); $('#pad').hidden = h; }
// ---------- 只能橫著玩 ----------
let force = false; const upright = () => touch && innerHeight > innerWidth;
function layout() {
  const up = upright(), r = up && force, w = r ? innerHeight : innerWidth, h = r ? innerWidth : innerHeight, m = Math.min(w / 1280, h / 720), st = root.style; body.classList.toggle('rot', r); body.classList.toggle('short', h < 345); st.setProperty('--w', w + 'px'); st.setProperty('--h', h + 'px'); st.setProperty('--f', Math.max(13.3, 20 * m).toFixed(2) + 'px');
  const t = up && !force; if ($('#turn').hidden === t) { $('#turn').hidden = !t; $('#app').inert = t; if (t) { drop(); if (scr === 'fight' && !paused) pause(true); } last = 0; } resize();
}
$('#force').onclick = () => { force = true; layout(); }; const turnText = () => { $('#turn h2').textContent = T('請把手機轉橫'); $('#turn p').textContent = T('這款遊戲只能橫著玩。'); $('#force').textContent = T('方向鎖住了轉不過來？直接橫著玩'); }; turnText();
// ---------- 畫質：依畫面大小，跑不動再往下降 ----------
let qk = 1, qNow = 1, ft = [], slowN = 0, last = 0;
function resize() { const w = Math.min(rot() ? innerHeight : innerWidth, (rot() ? innerWidth : innerHeight) * 16 / 9) * (devicePixelRatio || 1) / 1280, n = Math.max(.5, Math.max(.5, Math.min(touch || COARSE ? 1 : 1.5, Math.round(w * 8) / 8)) * qk); if (Math.abs(n - qNow) > .04) { qNow = n; view.setQ(n); view.plate = null; } }
addEventListener('resize', layout); addEventListener('orientationchange', () => setTimeout(layout, 200)); addEventListener('visibilitychange', () => { last = 0; ft = []; if (document.hidden) leave(); });
// ---------- 開打 ----------
function start(m, a, b, o) {
  o = o || {}; G.prepareHD(a); G.prepareHD(b); mode = m; const lv = o.lv == null ? sel.lv : o.lv; sim = new G.Duel(a, b, { seed: Date.now() & 0xffffff, rounds: 2, time: 60, meter: 40, show: o.show !== false }); if (a === b) FT[a].needAlt(); ais = [null, m === 'two' ? null : new G.DuelAI(sim, 1, lv)]; sim.f[0].man = true; sim.f[1].man = m === 'two';
  view.reset(); view.stage.tone(0); acc = 0; slow = 0; endT = 0; paused = false; best = [[0, 0], [0, 0]]; played = 0; late = 0; tag = m === 'two' ? [T('玩家一'), T('玩家二')] : [T('你'), T('電腦') + ' · ' + T(G.LEVELS[lv].name)]; au.music('fight'); show('fight'); cg.play(); coachStart();
}
const again = () => mode === 'run' ? runGo() : start(mode, sel.a, sel.b, { show: false });
function runStart() { const o = K.filter(k => k !== sel.a), L = []; for(let j=o.length-1;j>0;j--){const r=Math.floor(Math.random()*(j+1));[o[j],o[r]]=[o[r],o[j]];} if(!o.length)o.push(sel.a); for (let i = 0; i < 5; i++) L.push(o[i % o.length]); run = { o: L, i: 0, lv: [0, 1, 1, 2, 3] }; runGo(); }
function runGo() { start('run', sel.a, run.o[run.i], { lv: run.lv[run.i] }); }
// 換場的斜板：蓋滿的時候才換
function wipe(fn) { if (wiping) return; wiping = true; const w = $('#wipe'); w.hidden = false; w.replaceChildren(...[1, 2, 3].map(() => document.createElement('i'))); setTimeout(() => { fn(); last = 0; }, 320); setTimeout(() => { w.hidden = true; wiping = false; }, 700); }
function between(fn) { cg.between(() => wipe(fn), s => { ui.inert = s === 'wait' || s === 'play'; if (s === 'play') adMute = true; if (!s) adMute = false; sound(); last = 0; }); }
// ---------- 第一次玩的提示：做到了就換下一條，隨時可以跳過 ----------
let co = null, coT = 0;
const moveBtn = () => FT[sim.f[0].key].list[0], STEPS = {
  walk: () => touch ? T('走到對手面前，按任何一個攻擊鍵') : `${['KeyA', 'KeyD'].map(kb).join(' ')} ${T('走到對手面前，按任何一個攻擊鍵')} ${['KeyJ', 'KeyK', 'KeyU', 'KeyI'].map(kb).join(' ')}`,
  spec: () => { const m = FT[sim.f[0].key].list.find(q => q.m === '236' && !q.air); return touch || !ONE ? `${T('出一招必殺技')}  ${[...m.m].map(n => svg(face(n))).join('')} ${T('轉完馬上按')} ${limb(m.b === '手')}` : `${T('出一招必殺技')}  ${kb('KeyL')}  ${T('或')}  ${kb('→')} ${kb('KeyL')}`; },
  block: () => T('對手出手時往後拉，就擋得住'),
  sup: () => { const m = FT[sim.f[0].key].list.find(q => q.sup); return `${T('氣滿了！放大招')}  ${touch ? [...m.m].map(n => svg(face(n))).join('') + ' ' + limb(m.b === '手') : kb('KeyO')}`; }
}, face = n => sim && sim.f[0].face < 0 ? { 6: 4, 4: 6, 3: 1, 1: 3, 2: 2 }[n] : n;
function coachStart() { co = null; if (mode !== 'two' && seen < 2) { co = { q: ['walk', 'spec', 'block'], sup: seen < 2, k: null, t: 0 }; } coachDraw(); }
function coachDraw() { const e = $('#coach'), k = co && co.k; e.hidden = !k || scr !== 'fight' || paused; if (e.hidden) return; e.className = co.ok ? 'ok' : ''; e.innerHTML = `<span>${STEPS[k]()}</span><button>${T('跳過')}</button>`; e.querySelector('button').onclick = () => { co = null; seen = 2; save(); coachDraw(); }; co.face = sim.f[0].face; }
function coach(ev) { if (!co || sim.phase !== 'fight') { if (co && co.k && sim.phase === 'ko') { co.k = null; coachDraw(); } return; } co.t++;
  const did = k => ev && ev.some(e => k === 'walk' ? (e.type === 'hit' || e.type === 'block') && e.i === 1 : k === 'spec' ? e.type === 'cast' && e.i === 0 : k === 'sup' ? e.type === 'super' && e.i === 0 : e.type === 'block' && e.i === 0);
  if (co.k) { if (!co.ok && did(co.k)) { co.ok = 34; coachDraw(); } else if (co.ok && --co.ok <= 0 || !co.ok && co.t > (co.k === 'block' ? 330 : co.k === 'sup' ? 600 : 1500)) { co.k = null; co.ok = 0; co.t = 0; coachDraw(); } else if (co.face !== sim.f[0].face) coachDraw(); }
  else if (co.sup && sim.f[0].meter >= 100 && !sim.superOn) { co.sup = false; co.k = 'sup'; co.t = 0; coachDraw(); } else if (co.q.length && co.t > 45) { co.k = co.q.shift(); co.t = 0; if (co.k === 'walk' && did('walk')) co.k = null; coachDraw(); } }
// ---------- 每一格 ----------
function tick() {
  tm = touch ? padTick() : 0; const h0 = human(0); let a = h0, b = ais[1] ? ais[1].next() : human(1); for (const [k, v] of pulse) v <= 1 ? pulse.delete(k) : pulse.set(k, v - 1); if (sim.phase === 'intro' && (a | (mode === 'two' ? b : 0)) & (B.LP | B.LK | B.HP | B.HK | B.S | B.X) && sim.f.some(f => f.st === 'intro')) sim.skip(); sim.f[0].loose = touch;
  if (sim.phase === 'fight') played++; sim.step(a, b); const E = sim.events;
  for (const e of E) { au.ev(e, sim); if ((e.type === 'hit' || e.type === 'stick') && e.i != null) { const w = best[1 - e.i]; w[0] = Math.max(w[0], e.n || 0); w[1] = Math.max(w[1], sim.f[e.i].comboDmg); } if (e.type === 'round') view.stage.tone(e.n - 1); if (e.type === 'ko') { slow = 46; late = e.w >= 0 && sim.f[e.w].hp >= sim.f[e.w].c.hp ? 'P' : e.w < 0 ? 'D' : 0; } }
  coach(E); view.tick(sim); if (late && sim.phase === 'ko' && sim.pt === 112) { view.banner = { txt: T(late === 'P' ? '完美！' : '同歸於盡'), t: 0, life: 70, s: 110, pink: 1 }; late = 0; } E.length = 0; if (sim.phase === 'done' && ++endT === 34) wipe(result);
}
// 規則固定每秒 60 格。60 赫茲的螢幕一格對一格；其他更新率和慢動作的時候，畫面畫在兩格的中間
const STEP = 1000 / 60, dts = []; let acc = 0, per = STEP, fps = 0, drawMs = 0;
function pace(raw) { dts.push(raw); if (dts.length > 50) dts.shift(); if (dts.length === 50 && (pace.n = (pace.n || 0) + 1) % 25 === 0) per = dts.slice().sort((a, b) => a - b)[20]; const n = Math.max(1, Math.round(raw / per)); return Math.abs(raw - n * per) < 3.2 && n < 4 ? n * (Math.abs(per - STEP) < .45 ? STEP : per) : raw; }
const POST = { title: 1, pick: 1, result: 1 };
function loop(now) {
  requestAnimationFrame(loop); const raw = last ? now - last : STEP; last = now; padNow = pads(); padMenu(); if (scr === 'load' || !$('#turn').hidden || adMute) return;
  const post = POST[scr] || POST[over], go = post || scr === 'fight' && !paused && sim, dt = pace(Math.min(raw, 100)); if (!go) return; const sl = !post && (slow > 0 || view.slow > 0); acc += dt * (sl ? .34 : 1); let n = 0;
  while (acc >= STEP - .01 && n < 4) { acc -= STEP; if (post) poster.tick(); else { tick(); if (slow > 0) slow--; } n++; if (!post && (scr !== 'fight' || paused)) break; } if (n === 4) acc = 0; if (acc < 0) acc = 0;
  const t0 = performance.now(), a = !sl && Math.abs(per - STEP) < .45 ? 1 : acc / STEP; if (post) poster.draw(view.x, view.q, a); else if (view.pose) view.draw(sim, { a, tag, keys: mode === 'two' ? [kn('KeyY'), kn('KeyO')] : [touch ? 'm' + [...FT[sim.f[0].key].list.find(m => m.sup).m].map(face).join('') : kn('KeyO'), ''] });
  drawMs = drawMs * .95 + (performance.now() - t0) * .05; fps = fps * .95 + 1000 / Math.max(1, raw) * .05;
  ft.push(raw); if (ft.length >= 80) { const m = ft.sort((a, b) => a - b)[54]; ft = []; slowN = m > 23 && !document.hidden ? slowN + 1 : 0; if (slowN >= 2 && qk > .5) { qk *= .84; slowN = 0; view.few = view.fx.low = qk < .8; resize(); } } // 連著兩三秒都慢才降
}
// ---------- 選單 ----------
let items = [], cur = 0, over = ''; const esc = s => String(s).replace(/[&<>"]/g, c => '&#' + c.charCodeAt(0) + ';');
function show(s, html, cls, ov) { scr = s; over = ov || ''; paused = s === 'pause' || ov === 'pause'; ui.hidden = s === 'fight'; body.classList.toggle('menu-on', !!(POST[s] || POST[ov])); $('#pauseBtn').hidden = s !== 'fight'; ui.innerHTML = html ? `<section class="scr ${cls || ''}">${html}</section>` : ''; items = $$('button,input', ui); cur = Math.max(0, items.findIndex(b => b.dataset.first != null)); if (s !== 'fight') cg.stop(); showPad(); coachDraw(); resize(); if (items[cur]) items[cur].focus({ preventScroll: true }); }
const on = (sl, fn) => { for (const b of $$(sl, ui)) b.addEventListener('click', e => { if (wiping || cg.busy) return; au.ui('ok'); fn(b, e); }); };
const drawLogo = (c, t) => { const x = c.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, c.width, c.height); x.translate(c.width / 2, c.height / 2); G.logo(x, c.width * .86, t || 0); };
function title() {
  run = null; sim = null; au.music('menu'); poster.set([sel.a, sel.b], sel.a === K[0] ? ['intro', 'idle'] : ['idle', 'idle']);
  show('title', `<canvas class="logo" width="820" height="520"></canvas><div class="col"><button class="b go" data-m="cpu" data-first>${T('開打')}</button><button class="b" data-m="pick">${T('選角色')}<small>${T('自己挑兩邊的角色和難度')}</small></button><button class="b" data-m="run">${T('五連戰')}<small>${T('越後面的對手越強')}</small></button>${touch || COARSE ? '' : `<button class="b" data-m="two">${T('雙人對打')}<small>${T('同一個鍵盤或兩支手把')}</small></button>`}</div><div class="row"><button class="sm" data-m="moves">${T('招式表')}</button><button class="sm" data-m="set">${T('設定')}</button><button class="sm" data-m="lang">${G.lang === 'zh' ? 'English' : '中文'}</button></div>`, 'title'); drawLogo($('.logo'));
  on('[data-m]', b => ({ cpu: () => wipe(() => start('cpu', sel.a, sel.b)), pick: () => pick('cpu'), run: () => pick('run'), two: () => pick('two'), moves: () => moves(sel.a, title, 'title'), set: () => settings(title, 'title'), lang: () => { lang(G.lang === 'zh' ? 'en' : 'zh'); title(); } })[b.dataset.m]());
}
function lang(l) { set.lang = l; G.setLang(l); pageName(); save(); labels(); turnText(); view.plate = null; }
// 選角：兩邊一起選，後面就是兩位角色
let pk = null; const EL = k => G.EL[k];
function pick(m) {
  pk = m; const two = m === 'two', rn = m === 'run'; if (rn) sel.b = K.find(k => k !== sel.a) || sel.a; const side = (i, k) => `<div class="who ${i ? 'r' : ''}" data-s="${i}"><span class="tag"></span><b></b><p></p>${i && rn ? '' : `<div class="tiles">${K.map(q => `<button class="tile" data-k="${q}" style="--c:${EL(q).c};--d:${EL(q).deep}" aria-label="${T(FT[q].name)}"><canvas width="170" height="170"></canvas></button>`).join('')}</div>`}</div>`;
  show('pick', `<header><button class="sm" data-back>${T('返回')}</button><h2>${T(rn ? '五連戰' : two ? '雙人對打' : '選角色')}</h2><button class="sm" data-mv>${T('招式表')}</button></header><div class="two">${side(0)}<div class="mid">${rn ? `<div class="steps">${'<i></i>'.repeat(5)}</div><span class="lab">${T('越後面的對手越強')}</span>` : two ? '' : `<span class="lab">${T('難度')}</span><div class="lv">${G.LEVELS.map((l, i) => `<button class="chip" data-lv="${i}">${T(l.name)}</button>`).join('')}</div>`}<button class="b go" data-go data-first>${T('開打')}</button></div>${side(1)}</div>`, 'pick');
  for (const e of $$('.tile', ui)) { const x = e.querySelector('canvas').getContext('2d'), i = +e.closest('.who').dataset.s; x.translate(85, 96); x.scale(i ? -1.5 : 1.5, -1.5); G.drawHead(x, e.dataset.k, 'n', false); }
  on('.tile', b => choose(+b.closest('.who').dataset.s, b.dataset.k)); on('[data-lv]', b => level(+b.dataset.lv)); on('[data-back]', title); on('[data-mv]', () => moves(sel.a, () => pick(m), 'pick')); on('[data-go]', go); drawPick();
}
const go = () => wipe(() => pk === 'run' ? runStart() : start(pk, sel.a, sel.b)), level = i => { sel.lv = (i + G.LEVELS.length) % G.LEVELS.length; save(); drawPick(); };
function choose(i, k) { sel[i ? 'b' : 'a'] = k; if (!i && pk === 'run') sel.b = K.find(q => q !== k) || k; save(); drawPick(); }
function drawPick() { G.prepareHD(sel.a); G.prepareHD(sel.b); poster.set([sel.a, sel.b], ['idle', 'idle']); for (const w of $$('.who', ui)) { const i = +w.dataset.s, k = i ? sel.b : sel.a; w.style.setProperty('--c', EL(k).c); w.querySelector('.tag').textContent = T(pk === 'two' ? (i ? '玩家二' : '玩家一') : i ? '對手' : '你'); w.querySelector('b').textContent = T(FT[k].name); w.querySelector('p').textContent = T(INFO[k] || FT[k].info || ''); for (const t of $$('.tile', w)) t.classList.toggle('on', t.dataset.k === k); } for (const b of $$('[data-lv]', ui)) b.classList.toggle('on', +b.dataset.lv === sel.lv); }
function result() {
  const w = sim.matchWinner, two = mode === 'two', win = w === 0 || two && w > 0, k = sim.f[w < 0 ? 0 : w].key, who = w < 0 ? 0 : w; cg.fought(); if (!two) { seen = Math.min(9, seen + 1); } let h, bs, up = '';
  if (w < 0) h = T('平手'); else if (two) { h = T(w ? '玩家二' : '玩家一') + ' ' + T('贏了'); } else h = T(w === 0 ? '你贏了' : '你輸了');
  if (mode === 'run') { if (w === 0) run.i++; const end = run.i >= 5; if (end) { h = T('五場全勝'); cg.happy(); bs = [['pick', '再挑戰一次'], ['title', '回首頁']]; } else bs = [['next', w === 0 ? '下一場' : '再挑戰一次'], ['moves', '招式表'], ['title', '回首頁']]; up = `<div class="steps">${[0, 1, 2, 3, 4].map(i => `<i class="${i < run.i ? 'on' : ''}"></i>`).join('')}</div>`; } else bs = [['again', '再打一場'], ['pick', '換角色'], ['title', '回首頁']]; save();
  const same = sim.f[0].key === sim.f[1].key; poster.set([sim.f[0].key, sim.f[1].key], [who ? 'idle' : 'win', who ? 'win' : 'idle'], who); au.music('menu'); const me = best[two ? who : 0], sec = Math.round(played / 60);
  show('result', `<div class="in" style="--c:${EL(k).c}"><h2><small>${esc(T(FT[k].name))}</small>${esc(h)}</h2>${up}<div class="stats">${[['最長連擊', me[0]], ['最大連擊傷害', Math.round(me[1])], ['用掉的時間', Math.floor(sec / 60) + ':' + String(sec % 60).padStart(2, '0')]].map(([n, v]) => `<div><span>${T(n)}</span><b>${v}</b></div>`).join('')}</div>${bs.map(([r, n], i) => `<button class="b ${i ? '' : 'go'}" data-r="${r}" ${i ? '' : 'data-first'}>${T(n)}</button>`).join('')}</div>`, 'res' + (win ? '' : ' lose'));
  on('[data-r]', b => ({ again: () => between(again), next: () => between(runGo), pick: () => pick(mode), title, moves: () => moves(sel.a, resBack, 'result') })[b.dataset.r]()); const keep = [ui.firstChild, sim]; resBack = () => { show('result', '', ''); ui.replaceChildren(keep[0]); items = $$('button', ui); cur = 0; items[0].focus({ preventScroll: true }); };
}
let resBack = null;
function pause(v) { if (!sim || v && scr !== 'fight') return; if (!v) { show('fight'); last = 0; cg.play(); return; } const m = mode; show('pause', `<div class="box ps"><h2>${T('暫停')}</h2><div class="col"><button class="b go" data-p="go" data-first>${T('繼續')}</button><button class="b" data-p="moves">${T('招式表')}</button><button class="b" data-p="set">${T('設定')}</button><button class="b" data-p="again">${T('這場重來')}</button><button class="b" data-p="pick">${T('換角色')}</button><button class="b" data-p="title">${T('回首頁')}</button></div></div>`, 'panel', 'pause'); on('[data-p]', b => ({ go: () => pause(false), moves: () => moves(sim.f[0].key, () => pauseBack(), 'pause'), set: () => settings(() => pauseBack(), 'pause'), again: () => wipe(again), pick: () => pick(m), title })[b.dataset.p]()); }
const pauseBack = () => { scr = 'fight'; pause(true); };
$('#pauseBtn').onclick = () => { $('#pauseBtn').blur(); if (!wiping) pause(true); };
// 招式表
function moves(k, back, ov) {
  G.prepareHD(k);
  const base = k === 'base', keys = !touch, F = FT[base ? K[0] : k], two = ov === 'pause' && mode === 'two' || ov === 'pick' && pk === 'two'; const row = (n, inp, p, c) => `<div class="mv" ${c ? `style="--c:${c}"` : ''}><b>${n}</b><span class="in">${inp}</span><p>${p}</p></div>`;
  const easy = m => { if (m.sup) return kb('KeyO'); if (m.air) return kb('KeyL'); const i = F.rules.bot.indexOf(m.id); return i < 0 ? '' : ['', kb('↓'), kb('→'), kb('←')][i] + kb('KeyL'); };
  const N = F.rules.moves, html = base ? [
    row(T('擋'), `${svg(4)}`, T('往後拉就會擋。掃腿要蹲著擋，跳攻擊要站著擋')), row(T('輕攻擊'), limb(1, T('輕手')) + limb(0, T('輕腳')) + (keys ? `<s>${T('或')}</s>` + kb('KeyJ') + kb('KeyK') : ''), T('出得快，可以連按')), row(T('重攻擊'), limb(1, T('重手')) + limb(0, T('重腳')) + (keys ? `<s>${T('或')}</s>` + kb('KeyU') + kb('KeyI') : ''), T('比較慢，比較痛。蹲著的重手能把人打上天，蹲著的重腳會絆倒人')), row(T('摔'), touch ? `<em>${T('摔')}</em>` : kb('KeyJ') + kb('KeyK'), T('貼近時按，擋不住')), row(T('衝刺、後跳'), svg(6) + svg(6) + `<s>/</s>` + svg(4) + svg(4), T('同一個方向連推兩下')), row(T('連段'), '', T('輕的最多連三下，接一下重的，再接必殺，最後接大招')),
    keys ? row(T(two ? '玩家一的鍵' : '必殺技'), two ? ['KeyF', 'KeyG', 'KeyR', 'KeyT', 'KeyV', 'KeyB', 'KeyY'].map(kb).join('') : kb('KeyL') + `<s>${T('重的必殺技')}</s>` + kb('KeyO').replace(/>.*</, '>' + kn('Semicolon') + '<'), two ? [T('輕手'), T('輕腳'), T('重手'), T('重腳'), T('必殺技'), T('重的必殺技'), T('大招')].join(' · ') : T('鍵盤可以只按一個鍵出招：配合 ←、↓、→ 換招式。')) : '', keys && two ? row(T('玩家二的鍵'), ['KeyJ', 'KeyK', 'KeyU', 'KeyI', 'KeyL', 'Semicolon', 'KeyO'].map(kb).join(''), [T('輕手'), T('輕腳'), T('重手'), T('重腳'), T('必殺技'), T('重的必殺技'), T('大招')].join(' · ')) : '', keys ? row(T('手把'), '', T('X、Y 是手，A、B 是腳，RB 必殺，RT 大招，LB 摔')) : ''].join('')
    : F.list.map(m => row(T(m.name), (m.air ? `<em>${T('空中')}</em>` : '') + [...m.m].map(svg).join('') + limb(m.b === '手') + (keys && !two ? `<s>${T('或')}</s>${easy(m)}` : ''), T(m.note || (m.sup ? '氣滿了才能放，一次打掉三成多血' : '')), m.sup ? EL(k).hot : EL(k).c)).join('') + row(T(F.throwName || '過肩摔'), touch ? `<em>${T('摔')}</em>` : limb(1, T('輕手')) + limb(0, T('輕腳')), T('貼近時按，擋不住'), EL(k).c);
  show('moves', `<header><div class="tabs">${K.map(q => `<button class="chip ${q === k ? 'on' : ''}" data-q="${q}">${T(FT[q].name)}</button>`).join('')}<button class="chip ${base ? 'on' : ''}" data-q="base">${T('基本動作')}</button></div><button class="sm" data-back data-first>${T('關閉')}</button></header><div class="list">${html}</div><footer>${T('方向是面向右邊時的轉法，面向左邊就左右相反。')}</footer>`, 'mvs', ov); on('[data-back]', back); on('[data-q]', b => moves(b.dataset.q, back, ov));
}
function settings(back, ov) {
  const seg = (k, L, v) => `<div class="seg">${L.map(([x, n]) => `<button class="chip ${x === v ? 'on' : ''}" data-o="${k}" data-v="${x}">${n}</button>`).join('')}</div>`; show('set', `<div class="box"><h2>${T('設定')}</h2><div class="set">${[['sfx', '音效'], ['mus', '音樂']].map(([k, n]) => `<label for="s-${k}">${T(n)}</label><input type="range" id="s-${k}" min="0" max="1" step=".1" value="${set[k]}">`).join('')}<span>${T('少閃光')}<small>${T('畫面不閃白、不搖晃')}</small></span>${seg('calm', [['1', T('開')], ['0', T('關')]], set.calm ? '1' : '0')}<span>${T('語言')}</span>${seg('lang', [['en', 'English'], ['zh', '中文']], G.lang)}</div><button class="b go" data-back data-first>${T('好了')}</button></div>`, 'panel', ov);
  for (const k of ['sfx', 'mus']) $('#s-' + k).oninput = e => { set[k] = +e.target.value; sound(); save(); if (k === 'sfx') au.ui('move'); }; on('[data-o]', b => { if (b.dataset.o === 'calm') { set.calm = b.dataset.v === '1'; calm(); save(); } else lang(b.dataset.v); settings(back, ov); }); on('[data-back]', back);
}
function key(c) {
  if (scr === 'fight') { if (c === 'KeyP' && !paused) pause(true); return; } if (c === 'KeyP' && scr === 'pause') return pause(false); if (c === 'Backspace' || c === 'Escape') { const b = ui.querySelector('[data-back]'); if (b) b.click(); else if (scr === 'pause') pause(false); return; } const ae = document.activeElement;
  if (scr === 'pick') { const cyc = (i, d) => { if (i && pk === 'run') return; au.ui('move'); choose(i, K[(K.indexOf(i ? sel.b : sel.a) + d + K.length) % K.length]); }; if (c === 'KeyA') return cyc(0, -1); if (c === 'KeyD') return cyc(0, 1); if (c === 'ArrowLeft') return cyc(1, -1); if (c === 'ArrowRight') return cyc(1, 1); if (pk === 'cpu' && /^(ArrowUp|KeyW|ArrowDown|KeyS)$/.test(c)) { au.ui('move'); return level(sel.lv + (/Up|W/.test(c) ? -1 : 1)); } }
  const d = { ArrowDown: 1, ArrowRight: 1, KeyS: 1, KeyD: 1, ArrowUp: -1, ArrowLeft: -1, KeyW: -1, KeyA: -1 }[c]; if (ae && ae.type === 'range' && /Left|Right/.test(c)) { ae.value = +ae.value + (/Left/.test(c) ? -.1 : .1); ae.oninput({ target: ae }); return; }
  if (d && items.length) { const i = items.indexOf(ae); cur = ((i < 0 ? cur : i + d) + items.length) % items.length; items[cur].focus(); au.ui('move'); } else if (['KeyJ', 'KeyF', 'Space'].includes(c) && items.includes(ae)) ae.click(); else if (['Enter', 'Space', 'KeyJ'].includes(c) && items[cur] && !items.includes(ae)) items[cur].focus();
}
function padMenu() { const m = padNow[0] | padNow[1] | padBtn << 20, p = m & ~padOld; padOld = m; if (!p || wiping || cg.busy || scr === 'load') return; if (scr !== 'fight') body.classList.add('kb'); if (p & 1 << 20) { if (scr === 'fight') return pause(true); if (scr === 'pause') return pause(false); } if (scr === 'fight') return; if (scr === 'pick') { const two = pk === 'two'; if (two && padNow[1] & p & (B.L | B.R)) return key(padNow[1] & B.L ? 'ArrowLeft' : 'ArrowRight'); if (p & B.L) return key('KeyA'); if (p & B.R) return key('KeyD'); if (p & B.T) return key('ArrowLeft'); if (p & B.S) return key('ArrowRight'); } if (p & (B.D | B.R)) key('ArrowDown'); else if (p & (B.U | B.L)) key('ArrowUp'); else if (p & B.LK) { const a = document.activeElement; (items.includes(a) ? a : items[cur] || a).click(); } else if (p & B.HK) key('Backspace'); }
// ---------- 載入 ----------
const bar = k => { $('#load .bar i').style.width = Math.round(4 + k * 96) + '%'; }; let got = 0; const img = src => new Promise((ok, no) => { const im = new Image(); im.onload = () => { const f = () => { ok(im); }; im.decode ? im.decode().then(f, f) : f(); }; im.onerror = () => no(new Error(src)); im.src = src; }), rest = () => new Promise(f => setTimeout(f, 0));
async function boot() {
  layout(); if (COARSE) touchMode(true); $('#load p').textContent = T('載入中'); const fonts = Promise.race([document.fonts ? Promise.all(['900 40px "PP Display"', '600 20px "PP UI"', '800 20px "PP UI"'].map(f => document.fonts.load(f, 'A開'))) : 0, new Promise(f => setTimeout(f, 3500))]).catch(() => {}); fonts.then(() => { const x = $('#ll').getContext('2d'); x.translate(280, 180); G.logo(x, 480, 0); });
  const sdk = cg.boot(2500).then(on => { if (on) { set = Object.assign(set, cg.get('set', {})); sel = Object.assign(sel, cg.get('sel', {})); seen = cg.get('seen', seen); fixSel(); if (!q0.has('lang')) G.setLang(set.lang || auto()); pageName(); calm(); labels(); turnText(); } });
  await Promise.all(K.map(async k => { const F = FT[k]; F.setImage(await img(F.img.src)); await G.loadHD(k,img); if (F.fx.load) await F.fx.load(img); bar(++got / K.length * .8); })); await fonts; await sdk;
  // 大的圖和第一次用到的東西先畫過一輪，打起來才不會突然頓一下
  resize(); bar(.85); await rest(); try { view.warm(); } catch (e) { console.warn(e); } await rest(); bar(.92); const B0 = G.body(); if (B0) try { for (const k of K) { const R = FT[k].rig; B0.image(R.img); if (R.img2) B0.image(R.img2); } } catch (e) {} await rest();
  try { const s = new G.Duel(K[0], K[1] || K[0], { training: true }); view.reset(); for (let i = 0; i < 3; i++) { s.step(0, 0); view.tick(s); view.draw(s, {}); } for (const n of [1, 2, 0]) { view.stage.tone(n); view.stage.draw(view.x, view.cam, 0, {}, 0); } } catch (e) { console.warn(e); } view.reset(); bar(1);
  title(); $('#load').classList.add('bye'); setTimeout(() => $('#load').remove(), 400); cg.loaded();
}
window.game = { sim: () => sim, view, poster, au, start, title, pick, result, pause, moves, settings, set: () => set, sel, stat: () => ({ fps, drawMs, q: view.q, per, scr, mode, gl: !!G.body() }), touch: touchMode };
requestAnimationFrame(loop); boot().catch(e => { console.error(e); const l = $('#load'); l.innerHTML = `<p>${T('圖檔沒有載完，請重新整理')}</p><button class="b go">${T('重新整理')}</button>`; l.querySelector('button').onclick = () => location.reload(); });
})();

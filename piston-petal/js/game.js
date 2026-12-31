// 主程式：輸入、選單、模式、主迴圈。
(function () {
const G = window.G, B = G.B4, FT = G.FT, K = G.FTLIST, cg = G.cg, T = G.tr, $ = s => document.querySelector(s), $$ = (s, e) => [...(e || document).querySelectorAll(s)], ui = $('#ui'), cv = $('#cv'), body = document.body, root = document.documentElement;
const q0 = new URLSearchParams(location.search), COARSE = matchMedia('(hover:none) and (pointer:coarse)').matches || q0.has('touch'), CALM = matchMedia('(prefers-reduced-motion:reduce)').matches;
const INFO = { mech: '近身重拳型：一拳推開，再撞牆追打', kohane: '腿長連踢型：踢得遠、跳得高，還有遠距離招' };
const SET0 = { sfx: .8, mus: .5, calm: CALM, shake: true, lang: '', easy: true, hvy: 'both', tut: 0 }, LAB0 = { dummy: 'idle', dist: 'mid', combo: 0, hp: true, meter: true, box: false, info: true, slow: 1 };
let set = Object.assign({}, SET0, cg.get('set', {})), sel = Object.assign({ a: K[0], b: K[1] || K[0], lv: 0 }, cg.get('sel', {})), seen = cg.get('seen', 0);
const fixSel = () => { for (const k of ['a', 'b']) if (!K.includes(sel[k])) sel[k] = K[k === 'a' ? 0 : 1] || K[0]; if (!G.LEVELS[sel.lv]) sel.lv = 0; }; fixSel(); if (seen) set.tut = 1; // 打過的人不用再被帶去教學
const auto = () => { const l = cg.locale || (/crazygames/.test(document.referrer + location.hostname) ? 'en' : navigator.language || 'en'); return /^zh/i.test(l) ? 'zh' : 'en'; }; G.setLang(set.lang || auto()); if (q0.has('lang')) G.setLang(q0.get('lang'));
const save = () => { cg.set('set', set); cg.set('sel', sel); cg.set('seen', seen); };
const pageName = () => { document.title = window.gameName(); }; pageName();
// ---------- 畫面和聲音 ----------
const view = new G.View(cv, { q: 1, zmax: 1.75 }); view.stage = new G.Shop(); const poster = new G.Poster(view), au = new G.Audio(); let glOff = q0.has('nogl'); G.texK = COARSE ? .75 : 1;
if (!glOff) try { const O = window.OffscreenCanvas && !q0.has('dom') ? new OffscreenCanvas(2, 2) : document.createElement('canvas'); G.useBody(new G.Body(O)); if (!G.body() && window.OffscreenCanvas) G.useBody(new G.Body(document.createElement('canvas'))); if (G.body()) view.setQ(1); else console.warn('WebGL', 'off'); } catch (e) { console.warn('WebGL', e); }
const calm = () => { view.calm = set.calm; view.o.flash = set.calm ? 0 : .6; view.o.shake = set.shake === false ? 0 : set.calm ? .3 : 1; body.classList.toggle('calm', set.calm); }; calm();
let adMute = false; const sound = () => { au.setVol(set.sfx, set.mus); const m = cg.muted || adMute; au.hush = m; if (au.out) au.out.gain.value = m ? 0 : .85; }; cg.onMute = sound; const wake = () => { const n = !au.c; au.resume(); if (n && au.c) sound(); };
let sim = null, ais = [null, null], mode = '', scr = 'load', paused = false, touch = false, run = null, tag = null, slow = 0, endT = 0, best = [[0, 0], [0, 0]], played = 0, wiping = false, late = 0;
// ---------- 鍵盤 ----------
const down = new Set(), pulse = new Map(), { PAD, PADN } = G.KEYS; let src = 'kb', padOn = [false, false], lab = null, drill = null, route = null, demo = null, tutNext = 'title';
// 鍵盤排列不一樣的地方（法文 AZERTY 之類），畫面上寫那個位置真正印的字
const KEYN = { Semicolon: ';', ArrowLeft: '←', ArrowRight: '→', ArrowUp: '↑', ArrowDown: '↓' }; let LAY = null; if (navigator.keyboard && navigator.keyboard.getLayoutMap) navigator.keyboard.getLayoutMap().then(m => { LAY = m; }, () => {}); const kn = c => { const v = LAY && LAY.get(c); return v && v.length === 1 ? v.toUpperCase() : KEYN[c] || c.replace(/^Key/, ''); }, kb = c => `<kbd>${c.length > 1 && /^(Key|Semi|Arrow|Numpad)/.test(c) ? kn(c).replace('Numpad', 'Num ') : c}</kbd>`;
addEventListener('keydown', e => {
  if (e.metaKey || e.ctrlKey || e.altKey) return; if (/^(Arrow|Space|Numpad)/.test(e.code) || scr === 'fight' && e.code !== 'Tab') e.preventDefault(); if (e.repeat && scr === 'fight') return; wake(); body.classList.add('kb'); if (!down.has(e.code)) pulse.set(e.code, 2); down.add(e.code); touchMode(false); from('kb'); if (!wiping && !cg.busy) key(e.code, e);
});
addEventListener('keyup', e => down.delete(e.code)); const leave = () => { down.clear(); pulse.clear(); drop(); if (scr === 'fight' && !paused && !wiping) pause(true); }; addEventListener('blur', leave);
const mask = map => { let m = 0; for (const k in map) if (down.has(k) || pulse.get(k) > 0) m |= map[k]; return m; };
const from = v => { if (src === v) return; src = v; if (scr === 'fight') coachDraw(); };
let padNow = [0, 0], padBtn = 0, padOld = 0, padSeen = false;
function pads() { const r = [0, 0]; let n = 0; padBtn = 0; for (const p of navigator.getGamepads ? navigator.getGamepads() : []) { if (!p || !p.connected || n > 1) continue; const b = i => p.buttons[i] && p.buttons[i].pressed, x = p.axes[0] || 0, y = p.axes[1] || 0; let m = 0; if (x < -.45 || b(14)) m |= B.L; if (x > .45 || b(15)) m |= B.R; if (y < -.55 || b(12)) m |= B.U; if (y > .5 || b(13)) m |= B.D; for (const k in PAD) if (b(+k)) m |= PAD[k]; if (b(9)) padBtn |= 1; if (b(8)) padBtn |= 2; if (m || padBtn) { padSeen = true; padOn[n] = true; from('pad'); } r[n++] = m; } return r; }
function human(i) { let m = padNow[mode === 'two' ? i : 0]; for (const M of G.keyMaps(mode === 'two', i)) m |= mask(M); return mode === 'two' ? m : m | tm; }
// 這個人現在用什麼在按：提示照這個寫
const ctx = (i, key, face) => ({ two: mode === 'two', i, src: touch ? 'touch' : mode === 'two' ? padOn[i] ? 'pad' : 'kb' : src, easy: set.easy, key: key || sim && sim.f[i].key, face: face || (sim ? sim.f[i].face : 1) });
// ---------- 觸控：左邊搖桿，右邊四顆攻擊鍵加摔。簡易觸控多了必殺和大招兩顆，用轉的一直都可以 ----------
const FIST = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill-rule="evenodd" d="M3.5 9.6A2.3 2.3 0 0 1 8 8.6a2.3 2.3 0 0 1 4.2-.3 2.3 2.3 0 0 1 4.2.2A2.3 2.3 0 0 1 20.500 9.800V15a5.500 5.500 0 0 1-5.500 5.500H9A5.500 5.500 0 0 1 3.500 15zM5.200 12.700v1.700h8a.9.9 0 0 1 0 1.800H9.600v1.600h3.600a2.550 2.550 0 0 0 0-5.100z"/></svg>', BOOT = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7.500 3h6.300v8.300c1.700 2 7.200 2.200 7.200 6v1.200H5.200v-3.700c1.700-2.600 2.300-7 2.300-11.800zM5.200 19.700H21V21.500H5.200z"/></svg>';
const svg = n => `<svg class="ar" viewBox="-11 -11 22 22" aria-hidden="true"><path d="${G.ARROW}" transform="rotate(${G.ANG[n]})"/></svg>`, limb = (p, w) => `<span class="lm ${p ? '' : 'k'}">${p ? FIST : BOOT}${w || T(p ? '手' : '腳')}</span>`;
const show1 = t => t.k ? kb(t.k) : t.p ? `<kbd class="pd">${t.p}</kbd>` : t.d ? svg(t.d) : t.t ? `<em class="tb ${t.t}">${tname(t.t)}</em>` : t.m != null ? limb(t.m, T(t.hv ? t.m ? '重手' : '重腳' : t.m ? '手' : '腳')) : `<s>${t.and ? '+' : t.w === '＋' ? T('轉完馬上按') : T(t.w)}</s>`, say = (a, c) => G.prompt(a, c || ctx(0)).map(show1).join('');
const stick = new G.Stick(), RING = [6, 3, 2, 1, 4, 7, 8, 9], tp = new Map(), hold = new Map(); let tb = 0, tm = 0, tdir = -1;
$('#stick').insertAdjacentHTML('afterbegin', RING.map((n, i) => `<u data-n="${n}" style="--a:${i * 45}deg">${svg(6)}</u>`).join(''));
const TB = { LP: ['輕手', 'LIGHT'], HP: ['重手', 'HEAVY'], LK: ['輕腳', 'LIGHT'], HK: ['重腳', 'HEAVY'], T: ['摔', 'THROW'], S: ['必殺', 'SPECIAL'], SH: ['重必殺', 'HEAVY SP'], X: ['大招', 'SUPER'], DG: ['閃身', 'DODGE'], MX: ['MAX', 'MAX'], CD: ['吹飛', 'BLOW'] }, tname = k => TB[k][G.lang === 'en' ? 1 : 0];
const labels = () => { const old = $$('#btns b'); Object.keys(TB).filter(k => k !== 'CD').forEach((k, i) => { let b = old[i]; if (!b) { b = document.createElement('b'); b.className = k; b.dataset.k = k; $('#btns').append(b); } b.innerHTML = (/^[LH][PK]$/.test(k) ? k[1] === 'P' ? FIST : BOOT : '') + tname(k); b.hidden = /^(S|SH|X)$/.test(k) && !set.easy || k === 'MX' || k === (set.hvy === 'light' ? 'SH' : set.hvy === 'heavy' ? 'S' : ''); }); $('#btns').className = set.easy ? 'easy' + (set.hvy === 'both' ? ' both' : '') : ''; }; labels();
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
  z.addEventListener('pointerdown', e => { e.preventDefault(); try { z.setPointerCapture(e.pointerId); } catch (x) {} let hit = null, bd = 1e9; for (const b of els) { if (b.hidden) continue; const q = b.getBoundingClientRect(), d = Math.hypot(e.clientX - q.left - q.width / 2, e.clientY - q.top - q.height / 2) / (q.width / 2 || 30); if (d < bd) { bd = d; hit = b; } } if (bd > 2.1) return; P.set(e.pointerId, hit); tp.set(B[hit.dataset.k], 2); sync(); });
  const off = e => { if (P.delete(e.pointerId)) sync(); }; for (const t of ['pointerup', 'pointercancel', 'lostpointercapture']) z.addEventListener(t, off); hold.set('btns', () => { P.clear(); tp.clear(); sync(); });
}
function padTick() { let m = stick.next() | tb; for (const [k, v] of tp) { m |= k; v <= 1 ? tp.delete(k) : tp.set(k, v - 1); } if (stick.last !== tdir) { tdir = stick.last; const n = 5 + (tdir & B.R ? 1 : tdir & B.L ? -1 : 0) + (tdir & B.D ? -3 : tdir & B.U ? 3 : 0); for (const u of $$('#stick u')) u.classList.toggle('on', +u.dataset.n === n); } return m; }
const drop = () => { for (const f of hold.values()) f(); };
function touchMode(v) { if (touch === v) return; touch = v; view.inset = v ? 84 : 0; if (v) src = 'touch'; /* 手機兩側有搖桿和按鈕，人站進來一點 */ body.classList.toggle('touch', v); drop(); layout(); if (scr === 'title') title(); showPad(); coachDraw(); }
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
let qk = 1, requ = false, qNow = 1, ft = [], slowN = 0, last = 0;
// 選單只有兩個人站著，用螢幕原本的解析度畫；開打才降回來。選單的畫面會鋪滿整個螢幕，所以看寬和高哪邊比較大
const onMenu = () => POST[scr] || POST[over];
function resize() { const P = onMenu(), vw = rot() ? innerHeight : innerWidth, vh = (rot() ? innerWidth : innerHeight) * 16 / 9, w = (P ? Math.max(vw, vh) : Math.min(vw, vh)) * (devicePixelRatio || 1) / 1280, top = touch || COARSE ? P ? 1.5 : 1 : P ? 2.25 : 1.5, n = Math.max(.5, Math.max(.5, Math.min(top, (P ? Math.ceil(w * 8) : Math.round(w * 8)) / 8)) * (P ? Math.max(qk, .7) : qk)); if (Math.abs(n - qNow) > .04) { qNow = n; view.setQ(n); view.plate = null; } }
addEventListener('resize', layout); addEventListener('orientationchange', () => { drop(); setTimeout(layout, 200); }); addEventListener('visibilitychange', () => { last = 0; ft = []; if (document.hidden) leave(); });
// ---------- 開打 ----------
// 開打前先把兩個人的圖都拿齊。拿不到就整場兩個人都用原本的關節畫法，打到一半不會換畫風
async function art(keys) {
  const late = t => new Promise(f => setTimeout(f, t)), all = () => Promise.all(keys.map(k => G.prepareHD(k))), W = $('#wipe'), say = setTimeout(() => { W.dataset.t = T('準備角色'); W.classList.add('hold'); }, 60);
  await Promise.race([all(), late(12000)]); if (!keys.every(G.hdReady)) await Promise.race([all(), late(6000)]); clearTimeout(say); W.classList.remove('hold'); delete W.dataset.t; const B0 = G.body(); if (B0 && keys.every(G.hdReady)) { if (B0.free) for (const k of K) if (!keys.includes(k)) for (const im of G.hdPages(k).slice(1)) B0.free(im); for (const k of keys) for (const im of G.hdPages(k)) { try { B0.image(im); } catch (e) {} await rest(); } }
  // 換色、大招特寫會用到的圖也在換場的板子後面先備好，放大招的那一刻才不會停下來解圖
  const twin = keys[0] === keys[1], last = twin ? keys[0] : ''; if (art.twin !== last) { art.twin = last; if (G.dropTints) G.dropTints(); } if (keys.every(G.hdReady)) try { if (twin) { G.needAlt(keys[0]); await G.hdTint(keys[0], rest); } view.warm(keys); view.stage.draw(view.x, view.cam, 0, {}, 0); } catch (e) { console.warn(e); }
}
const LABD = { near: [120, 0], mid: [260, 0], far: [560, 0], wall: [130, 1], back: [130, 1, 1] }, labOf = () => set.lab = Object.assign({}, LAB0, set.lab);
function start(m, a, b, o) {
  o = o || {}; const hd = (G.dropFaces(), G.hdLock([a, b])), tr = m === 'train' || m === 'tut', L = labOf(); mode = m; const lv = o.lv == null ? sel.lv : o.lv; sim = new G.Duel(a, b, { seed: Date.now() & 0xffffff, rounds: 2, time: 60, meter: 0, stock: tr ? 0 : 1, show: !tr && o.show !== false, training: tr }); if (a === b) G.needAlt(a); lab = drill = route = demo = null; sim.f[0].man = true; sim.f[1].man = m === 'two';
  view.reset(); if (m === 'tut') drill = new G.Drill(sim); if (m === 'train') { lab = new G.Lab(sim); ais = [null, new G.Dummy(sim, 1, L.dummy, sel.lv)]; labSet(); labReset(); } else ais = [null, m === 'two' ? null : drill || new G.DuelAI(sim, 1, lv)]; sim.events = sim.events.filter(e => !tr || e.type !== 'round');
  view.stage.tone(0); acc = 0; slow = 0; endT = 0; paused = false; best = [[0, 0], [0, 0]]; played = 0; late = 0; tag = m === 'two' ? [T('玩家一'), T('玩家二')] : tr ? [T('你'), T('木人')] : [T('你'), T('電腦') + ' · ' + T(G.LEVELS[lv].name)]; au.music('fight'); show('fight'); cg.play(); coachDraw(); labDraw(); if (!hd) view.msg({ txt: T('圖沒載完，這場用簡化畫風'), hud: 0, col: '#ffd9a0', s: 22, life: 150 });
}
// 練習：設定馬上生效，重設就是兩個人回到選好的距離
function labSet() { const L = labOf(); sim.o.infHp = !!L.hp; sim.o.infMeter = !!L.meter; ais[1].set(L.dummy, sel.lv); }
function labReset() { if (!lab || sim.superOn) return; sim.place(...LABD[labOf().dist]); sim.events = sim.events.filter(e => e.type !== 'round'); for (const f of sim.f) if (!sim.o.infMeter) f.meter = f.m0 = f.stk = 0; lab.reset(); demo = null; const C = L_combo(); if (C && C.includes('MX')) for (const f of sim.f) f.stk = 3; route = C && new G.Route(sim, 0, C); if (route) for (const f of sim.f) f.res = f.i ? 0 : sim.f[0].key === 'yan' ? 1 : 0; view.combo = [null, null]; view.msgs = []; coachDraw(); }
const L_combo = () => { const n = labOf().combo | 0; return n && FT[sel.a].combos ? FT[sel.a].combos[n - 1] : null; };
function demoGo() { if (!route || sim.superOn) return; labReset(); demo = new G.Demo(sim, 0, route.steps); coachDraw(); }
const again = () => mode === 'run' ? runGo() : start(mode, sel.a, sel.b, { show: false });
const need = () => mode === 'run' && run ? [sel.a, run.o[run.i] || sel.b] : [sel.a, sel.b];
function runStart() { const o = K.filter(k => k !== sel.a), L = []; for(let j=o.length-1;j>0;j--){const r=Math.floor(Math.random()*(j+1));[o[j],o[r]]=[o[r],o[j]];} if(!o.length)o.push(sel.a); for (let i = 0; i < 5; i++) L.push(o[i % o.length]); run = { o: L, i: 0, lv: [0, 1, 1, 2, 3] }; }
const runKeys = () => [sel.a, run.o[run.i]];
function runGo() { start('run', sel.a, run.o[run.i], { lv: run.lv[run.i] }); }
// 換場的斜板：蓋滿的時候才換
function wipe(fn, keys) { if (wiping) return; wiping = true; const w = $('#wipe'); w.hidden = false; w.replaceChildren(...[1, 2, 3].map(() => document.createElement('i'))); setTimeout(async () => { try { if (keys) await art(keys); fn(); } finally { last = 0; setTimeout(() => { w.hidden = true; wiping = false; }, 380); } }, 320); }
function between(fn, keys) { cg.between(() => wipe(fn, keys && keys()), s => { ui.inert = s === 'wait' || s === 'play'; if (s === 'play') adMute = true; if (!s) adMute = false; sound(); last = 0; }); }
// ---------- 教學：和正式對戰分開，對手不會亂打、沒有倒數，做到了才往下，隨時可以跳過 ----------
const STEP1 = {
  walk: () => `${say('fwd')}${ctx(0).src === 'kb' ? `<s>${T('或')}</s>${kb(sim.f[0].face > 0 ? 'ArrowRight' : 'ArrowLeft')}` : ''} ${T('走到對手面前')}`,
  light: () => `${T('打中對手')} ${['LP', 'LK'].map(k => `<span class="pt ${drill.got[k] ? 'on' : ''}">${say(k)}${T(k === 'LP' ? '輕手' : '輕腳')}</span>`).join('')}`,
  spec: () => { const F = FT[sim.f[0].key], m = F.list.find(q => q.id === F.rules.bot[0]) || F.list[0], c = ctx(0); return `${T('用必殺技打中')} ${say({ id: m.id }, c)}${c.src === 'touch' && !c.easy ? '' : `<s>${T('或')}</s>${say({ id: m.id, classic: 1 }, c)}`}`; },
  high: () => `${T('對手會跳過來踢：按住')} ${say('block')} ${T('站著擋')}`, low: () => `${T('對手會掃腿：按住')} ${say('low')} ${T('蹲著擋')}`,
  roll: () => `${T('貼著對手')} ${say('fwd')}<s>+</s>${say('DG')} ${T('閃到對手背後')}`,
  sup: () => `${T('氣滿了！放大招')} ${say('X')}`,
  max: () => `${T('一條氣也可以開 MAX')} ${say('MX')} ${T('打中的必殺能再接別的必殺')}`
};
function coachDraw() {
  const e = $('#coach'); if (route && !drill) return routeDraw(e); e.hidden = !drill || drill.over || scr !== 'fight' || paused; if (e.hidden) return; const d = drill; d.dirty = 0; d.face = sim.f[0].face; e.className = d.ok ? 'ok' : d.fail ? 'no' : '';
  e.innerHTML = `<b>${d.i + 1}/${d.n}</b><span>${d.ok ? T('做到了！') : (d.fail ? `<i>${T('再試一次')}</i>` : '') + STEP1[d.k]()}</span><button data-c="again">${T('重來')}</button><button data-c="skip">${T('跳過教學')}</button>`;
  e.querySelector('[data-c=again]').onclick = () => { drill.again(); down.clear(); coachDraw(); e.contains(document.activeElement) && document.activeElement.blur(); }; e.querySelector('[data-c=skip]').onclick = tutSkip;
}
function routeDraw(e) {
  e.hidden = scr !== 'fight' || paused; if (e.hidden) return; const r = route, c = ctx(0); r.dirty = 0; r.face = sim.f[0].face; e.className = (r.ok ? 'ok' : '') + ' rt';
  e.innerHTML = `<b>${T('連段')} ${labOf().combo}</b><span>${r.ok ? T('做到了！') : r.steps.map((id, i) => `<span class="pt ${i < r.n ? 'on' : i === r.n ? 'nx' : ''}">${G.stepPrompt(id, c).map(show1).join('')}</span>`).join('')}</span><button data-c="demo">${T(demo ? '示範中' : '看示範')}</button>`;
  e.querySelector('[data-c=demo]').onclick = () => { demoGo(); e.contains(document.activeElement) && document.activeElement.blur(); };
}
function tut(next) { tutNext = next || 'title'; wipe(() => start('tut', sel.a, sel.b), [sel.a, sel.b]); }
const tutDone = () => { set.tut = 1; save(); }, tutSkip = () => { if (wiping) return; tutDone(); tutNext === 'cpu' ? wipe(() => start('cpu', sel.a, sel.b), [sel.a, sel.b]) : wipe(title); };
function tutEnd() { tutDone(); show('tutend', `<div class="box ps"><h2>${T('教學完成')}</h2><div class="col"><button class="b go" data-p="cpu" data-first>${T('開打')}</button><button class="b" data-p="train">${T('自由練習')}</button><button class="b" data-p="again">${T('再學一次')}</button><button class="b" data-p="title">${T('回首頁')}</button></div></div>`, 'panel'); on('[data-p]', b => ({ cpu: () => wipe(() => start('cpu', sel.a, sel.b), need()), train: () => wipe(() => start('train', sel.a, sel.b), need()), again: () => wipe(again, need()), title })[b.dataset.p]()); }
// ---------- 練習的資訊：輸入、格數、連段 ----------
const BITS = [[B.LP, 'LP'], [B.LK, 'LK'], [B.HP, 'HP'], [B.HK, 'HK'], [B.T, 'T'], [B.S, 'S'], [B.SH, 'SH'], [B.X, 'X'], [B.DG, 'DG'], [B.CD, 'CD'], [B.MX, 'MX']], dirOf = m => 5 + (m & B.R ? 1 : m & B.L ? -1 : 0) + (m & B.D ? -3 : m & B.U ? 3 : 0);
const DUMN = { idle: '站著', stand: '站擋', crouch: '蹲擋', jump: '一直跳', cpu: '電腦' }, DISN = { near: '近', mid: '中', far: '遠', wall: '對手在牆角', back: '自己在牆角' };
function labDraw() {
  const e = $('#lab'), L = labOf(); e.hidden = !lab || scr !== 'fight' || paused; if (e.hidden) return; const q = lab.move, c = lab.combo, a = lab.adv, nm = q && (q.id === 'X' ? FT[sim.f[0].key].rules.sup.name : q.id === 'T' ? '摔' : (sim.f[0].c.moves[q.id] || {}).name || { LP: '輕手', LK: '輕腳', HP: '重手', HK: '重腳', CD: '吹飛' }[(q.id.match(/[LH][PK]|CD/) || [])[0]]), pre = q && !(q.id === 'X' || q.id === 'T' || q.kind === 'S') ? q.id[0] === 'c' ? T('蹲') + ' ' : q.id[0] === 'j' ? T('空中') + ' ' : '' : '';
  const row = (k, v, x) => `<div class="${x || ''}"><span>${T(k)}</span><b>${v}</b></div>`;
  e.innerHTML = `<div class="lb"><p>${T('木人')}: ${T(DUMN[L.dummy])} · ${T(DISN[L.dist])}</p>${L.info ? (q ? row('招式', pre + T(nm || '') + (q.kind === 'S' && q.hv ? T('・重') : '')) + row('出手 / 有效 / 收招', `${q.su} / ${q.ac} / ${q.re}`) : '') + (a ? row(a.blk ? '被擋之後' : '打中之後', (a.v > 0 ? '+' : '') + a.v + ' ' + T('格'), a.v < 0 ? 'neg' : 'pos') : '') + (c ? row('連段', `${c.n}${T('下')} · ${Math.round(c.dmg)}`) + row('傷害比例', Math.round(c.scale * 100) + '%') + row(c.gap ? '中間有空隙' : '真連段', c.gap ? c.gap + ' ' + T('格') : 'OK', c.gap ? 'neg' : 'pos') : '') : ''}<button data-l="reset">${T('重設位置')} ${touch ? '' : src === 'pad' ? '<kbd class="pd">Back</kbd>' : '<kbd>⌫</kbd>'}</button><button data-l="set">${T('練習設定')}</button></div>${L.info ? `<ol>${lab.log.slice().reverse().filter(h => h.m || h.n > 5).slice(0, 10).map(h => `<li><u>${h.n > 99 ? '99' : h.n}</u>${h.m & 15 ? svg(dirOf(h.m)) : '<i>·</i>'}${BITS.filter(b => h.m & b[0]).map(b => `<em class="tb ${b[1]}">${tname(b[1])}</em>`).join('')}</li>`).join('')}</ol>` : ''}`;
  for (const b of e.querySelectorAll('button')) b.onpointerdown = ev => { ev.preventDefault(); ev.stopPropagation(); wake(); b.dataset.l === 'reset' ? labReset() : labPanel(() => pause(false)); };
}
function labPanel(back) {
  const L = labOf(), seg = (k, O) => `<div class="seg wrap">${O.map(([v, n]) => `<button class="chip ${String(L[k]) === String(v) ? 'on' : ''}" data-o="${k}" data-v="${v}">${T(n)}</button>`).join('')}</div>`, yn = [[true, '開'], [false, '關']];
  show('labset', `<div class="box wide"><h2>${T('練習設定')}</h2><div class="set"><span>${T('木人')}</span>${seg('dummy', G.DUMMY.map(k => [k, DUMN[k]]))}<span>${T('距離')}</span>${seg('dist', Object.keys(LABD).map(k => [k, DISN[k]]))}<span>${T('連段練習')}</span>${seg('combo', [[0, '關'], [1, '第一套'], [2, '第二套'], [3, '第三套'], [4, '第四套'], [5, '第五套'], [6, 'MAX']])}<span>${T('血一直補滿')}</span>${seg('hp', yn)}<span>${T('氣一直是滿的')}</span>${seg('meter', yn)}<span>${T('顯示判定框')}<small>${T('綠：會被打到　紅叉：攻擊　藍虛線：推擠　黃點：手腳')}</small></span>${seg('box', yn)}<span>${T('顯示格數和輸入')}</span>${seg('info', yn)}<span>${T('速度')}${touch ? '' : `<small>${T('M 停住或繼續　N 前進一格')}</small>`}</span>${seg('slow', [[1, '正常'], [2, '一半'], [4, '四分之一']])}</div><button class="b go" data-back data-first>${T('好了')}</button></div>`, 'panel', 'pause');
  on('[data-o]', b => { const v = b.dataset.v; L[b.dataset.o] = v === 'true' ? true : v === 'false' ? false : v; save(); labSet(); if (b.dataset.o === 'dist' || b.dataset.o === 'combo') labReset(); labPanel(back); const q = ui.querySelector(`[data-o="${b.dataset.o}"][data-v="${v}"]`); if (q) q.focus({ preventScroll: true }); }); on('[data-back]', back);
}
// ---------- 每一格 ----------
let maxBtn = null;
function tick() {
  tm = touch ? padTick() : 0; if (touch) { const f = sim.f[0], h = !(sim.bars(f) >= 1 && !f.mx && !f.sup), b = maxBtn || (maxBtn = $('#btns .MX')); if (b.hidden !== h) b.hidden = h; } let a = human(0); if (demo) { if (a) { demo = null; coachDraw(); } else { a = demo.next(); if (demo.over && ['idle', 'crouch'].includes(sim.f[0].st)) { demo = null; route.dirty = 1; } } } let b = ais[1] ? ais[1].next() : human(1); for (const [k, v] of pulse) v <= 1 ? pulse.delete(k) : pulse.set(k, v - 1); if (sim.phase === 'intro' && (a | (mode === 'two' ? b : 0)) & (B.LP | B.LK | B.HP | B.HK | B.S | B.X | B.DG) && sim.f.some(f => f.st === 'intro')) sim.skip(); sim.f[0].loose = touch;
  if (sim.phase === 'fight') played++; sim.step(a, b); const E = sim.events;
  for (const e of E) { hear(e); if ((e.type === 'hit' || e.type === 'stick') && e.i != null) { const w = best[1 - e.i]; w[0] = Math.max(w[0], e.n || 0); w[1] = Math.max(w[1], sim.f[e.i].comboDmg); } if (e.type === 'round') view.stage.tone(e.n - 1); if (e.type === 'ko') { slow = 46; late = e.w >= 0 && sim.f[e.w].hp >= sim.f[e.w].c.hp ? 'P' : e.w < 0 ? 'D' : 0; } }
  if (drill) { drill.tick(E); if (drill.dirty || drill.face !== sim.f[0].face) coachDraw(); } if (route) { route.tick(E); if (route.dirty || route.face !== sim.f[0].face) coachDraw(); } if (lab) { lab.tick(a, E); if (view.t % 5 === 0) labDraw(); } safe('tick', () => view.tick(sim), dropFx); if (late && sim.phase === 'ko' && sim.pt === 112) { view.banner = { txt: T(late === 'P' ? '完美！' : '同歸於盡'), t: 0, life: 70, s: 110, pink: 1 }; late = 0; } E.length = 0; if (drill && drill.over) tutEnd(); else if (sim.phase === 'done' && ++endT === 34) wipe(result);
}
// 規則固定每秒 60 格。60 赫茲的螢幕一格對一格；其他更新率和慢動作的時候，畫面畫在兩格的中間
// 聲音出錯只會少一個聲音，不能讓比賽停住
function hear(e) { try { au.ev(e, sim); } catch (x) { if (!hear.bad) { hear.bad = 1; console.error('聲音出錯：' + e.type, x); } } }
// 特效或畫圖出錯也一樣：丟掉出錯的那一段，把畫布收拾好，下一格照常。少一個特效，比整場停住好
const oops = {}, X2D = view.x; function safe(n, f, fix) { try { f(); } catch (e) { if (!oops[n]) { oops[n] = 1; console.error('畫面出錯：' + n, e); } fix(); } }
const dropFx = () => { view.x = X2D; view.over = view.imp = view.shat = view.shards = null; view.breakGlass = 0; }, tidy = c => { dropFx(); Object.assign(view.cam, c); for (let i = 0; i < 40; i++) X2D.restore(); X2D.setTransform(1, 0, 0, 1, 0, 0); X2D.globalAlpha = 1; X2D.globalCompositeOperation = 'source-over'; };
const STEP = 1000 / 60, dts = []; let frz = 0, acc = 0, per = STEP, fps = 0, drawMs = 0;
function pace(raw) { dts.push(raw); if (dts.length > 50) dts.shift(); if (dts.length === 50 && (pace.n = (pace.n || 0) + 1) % 25 === 0) per = dts.slice().sort((a, b) => a - b)[20]; const n = Math.max(1, Math.round(raw / per)); return Math.abs(raw - n * per) < 3.2 && n < 4 ? n * (Math.abs(per - STEP) < .45 ? STEP : per) : raw; }
const POST = { title: 1, pick: 1, result: 1 };
const hudKey = i => { const P = G.prompt('X', ctx(i)), q = P[0]; return q.k ? kn(q.k) : q.p ? q.p : q.t ? '' : 'm' + P.filter(t => t.d).map(t => t.d).join(''); };
// 畫質：連著一兩秒都慢才降，慢很多就一次降多一點；穩定很久再試著升回來，升了又慢就不再試。
// 降到底還是剛好 30 格，代表是裝置鎖住 30 格（例如省電模式），不是畫不動，還原畫質
const Q = { lock: 0, good: 0, top: 1 }; const setK = k => { qk = k; slowN = Q.good = 0; view.few = view.fx.low = COARSE || qk < .8; requ = true; }; if (COARSE) view.few = view.fx.low = true; // 手機不做空氣扭曲：每一圈都要把整張畫面再抄一遍
function quality(m) {
  if (Q.lock) return; slowN = m > 23 ? slowN + 1 : 0; Q.good = m < 18 ? Q.good + 1 : 0;
  if (slowN >= 2) { if (qk > .5) { if (Q.up) { Q.top = Math.min(Q.top, Q.up); Q.up = 0; } setK(Math.max(.5, qk * (m > 29 ? .72 : .84))); } else if (Math.abs(m - 1000 / 30) < 1.2) { Q.lock = 1; setK(1); } }
  else if (Q.good >= 20 && qk < 1) { const n = Math.min(1, qk / .84); if (n < Q.top || Q.top === 1) { Q.up = n; setK(n); } } }
// 選單和對打各記各的畫質：選單的大圖畫不快，不能害對打跟著變糊
const QS = [null, null]; let qm = 1; function qSwap() { const m = onMenu() ? 1 : 0; if (m === qm) return; QS[qm] = Object.assign({ k: qk }, Q); qm = m; const o = QS[m] || { k: 1, lock: 0, good: 0, top: 1, up: 0 }, k = o.k; delete o.k; Object.assign(Q, o); ft = []; if (k !== qk) setK(k); }
G.quality = { step: quality, get k() { return qk; }, reset() { Object.assign(Q, { lock: 0, good: 0, top: 1, up: 0 }); setK(1); } };
function loop(now) {
  requestAnimationFrame(loop); const raw = last ? now - last : STEP; last = now; padNow = pads(); padMenu(); if (scr === 'load' || !$('#turn').hidden || adMute) return;
  const post = POST[scr] || POST[over], go = post || scr === 'fight' && !paused && sim, dt = pace(Math.min(raw, 100)); if (!go) return; const rt = !post && lab ? 1 / (+set.lab.slow || 1) : 1, sl = !post && (slow > 0 || view.slow > 0 || rt < 1); if (!lab) frz = 0; if (!post && frz) acc = frz === 2 ? STEP : 0; else acc += dt * (slow > 0 || view.slow > 0 ? .34 : 1) * rt; if (frz === 2) frz = 1; let n = 0;
  while (acc >= STEP - .01 && n < 4) { acc -= STEP; if (post) poster.tick(); else { tick(); if (slow > 0) slow--; } n++; if (!post && (scr !== 'fight' || paused)) break; } if (n === 4) acc = 0; if (acc < 0) acc = 0;
  if (requ) { requ = false; resize(); } // 改畫質會把畫布清掉，一定要接著馬上畫，不然會閃一格黑
  const t0 = performance.now(), a = frz && !post || !sl && Math.abs(per - STEP) < .45 ? 1 : acc / STEP; const cam = { x: view.cam.x, y: view.cam.y, z: view.cam.z }; safe(post ? 'menu' : 'draw', () => { if (post) poster.draw(view.x, view.q, a); else if (view.pose) view.draw(sim, { a, tag, lab: !!(lab && set.lab.info), keys: [0, 1].map(i => i && mode !== 'two' ? '' : hudKey(i)) }); }, () => tidy(cam)); if (!post && lab && set.lab.box) G.drawBoxes(view, sim);
  drawMs = drawMs * .95 + (performance.now() - t0) * .05; fps = fps * .95 + 1000 / Math.max(1, raw) * .05;
  ft.push(raw); if (ft.length >= 45) { const m = ft.sort((a, b) => a - b)[30]; ft = []; if (!document.hidden) quality(m); }
}
// ---------- 選單 ----------
let items = [], cur = 0, over = ''; const esc = s => String(s).replace(/[&<>"]/g, c => '&#' + c.charCodeAt(0) + ';');
function show(s, html, cls, ov) { scr = s; over = ov || ''; paused = s === 'pause' || ov === 'pause'; ui.hidden = s === 'fight'; body.classList.toggle('menu-on', !!(POST[s] || POST[ov])); $('#pauseBtn').hidden = s !== 'fight'; ui.innerHTML = html ? `<section class="scr ${cls || ''}">${html}</section>` : ''; items = $$('button,input', ui); cur = Math.max(0, items.findIndex(b => b.dataset.first != null)); if (s !== 'fight') cg.stop(); showPad(); coachDraw(); labDraw(); qSwap(); resize(); if (items[cur]) items[cur].focus({ preventScroll: true }); }
const on = (sl, fn) => { for (const b of $$(sl, ui)) b.addEventListener('click', e => { if (wiping || cg.busy) return; au.ui('ok'); fn(b, e); }); };
const drawLogo = (c, t) => { const x = c.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, c.width, c.height); x.translate(c.width / 2, c.height / 2); G.logo(x, c.width * .86, t || 0); };
function title() {
  run = null; sim = null; lab = drill = route = demo = null; G.hdLock(null); au.music('menu'); poster.set([sel.a, sel.b], sel.a === K[0] ? ['intro', 'idle'] : ['idle', 'idle']);
  show('title', `<canvas class="logo" width="820" height="520"></canvas><div class="col"><button class="b go" data-m="cpu" data-first>${T('開打')}</button><button class="b" data-m="pick">${T('選角色')}<small>${T('自己挑兩邊的角色和難度')}</small></button><button class="b" data-m="run">${T('五連戰')}<small>${T('越後面的對手越強')}</small></button><button class="b" data-m="train">${T('練習')}<small>${T('木人不還手，連段和格數都看得到')}</small></button>${touch || COARSE ? '' : `<button class="b" data-m="two">${T('雙人對打')}<small>${T('同一個鍵盤或兩支手把')}</small></button>`}</div><div class="row"><button class="sm" data-m="tut">${T('教學')}</button><button class="sm" data-m="moves">${T('招式表')}</button><button class="sm" data-m="set">${T('設定')}</button><button class="sm" data-m="lang">${G.lang === 'zh' ? 'English' : '中文'}</button></div>`, 'title'); drawLogo($('.logo'));
  on('[data-m]', b => ({ cpu: () => set.tut ? wipe(() => start('cpu', sel.a, sel.b), need()) : tut('cpu'), tut: () => tut('title'), train: () => pick('train'), pick: () => pick('cpu'), run: () => pick('run'), two: () => pick('two'), moves: () => moves(sel.a, title, 'title'), set: () => settings(title, 'title'), lang: () => { lang(G.lang === 'zh' ? 'en' : 'zh'); title(); } })[b.dataset.m]());
}
function lang(l) { set.lang = l; G.setLang(l); pageName(); save(); labels(); turnText(); view.plate = null; }
// 選角：兩邊一起選，後面就是兩位角色
let pk = null; const EL = k => G.EL[k];
function pick(m) {
  pk = m; const two = m === 'two', rn = m === 'run'; if (rn) sel.b = K.find(k => k !== sel.a) || sel.a; const side = (i, k) => `<div class="who ${i ? 'r' : ''}" data-s="${i}"><span class="tag"></span><b></b><p></p>${i && rn ? '' : `<div class="tiles">${K.map(q => `<button class="tile" data-k="${q}" style="--c:${EL(q).c};--d:${EL(q).deep}" aria-label="${T(FT[q].name)}"><canvas width="300" height="300"></canvas></button>`).join('')}</div>`}</div>`;
  show('pick', `<header><button class="sm" data-back>${T('返回')}</button><h2>${T(rn ? '五連戰' : two ? '雙人對打' : m === 'train' ? '練習' : '選角色')}</h2><button class="sm" data-mv>${T('招式表')}</button></header><div class="two">${side(0)}<div class="mid">${rn ? `<div class="steps">${'<i></i>'.repeat(5)}</div><span class="lab">${T('越後面的對手越強')}</span>` : two ? '' : `<span class="lab">${T('難度')}</span><div class="lv">${G.LEVELS.map((l, i) => `<button class="chip" data-lv="${i}">${T(l.name)}</button>`).join('')}</div>`}<button class="b go" data-go data-first>${T('開打')}</button></div>${side(1)}</div>`, 'pick');
  for (const e of $$('.tile', ui)) { const x = e.querySelector('canvas').getContext('2d'), i = +e.closest('.who').dataset.s; x.imageSmoothingQuality = 'high'; /* 這是頭像自己的小畫布，畫一次就好，不會帶進對打 */ x.translate(150, 169); x.scale(i ? -2.65 : 2.65, -2.65); G.drawHead(x, e.dataset.k, 'n', false); }
  on('.tile', b => choose(+b.closest('.who').dataset.s, b.dataset.k)); on('[data-lv]', b => level(+b.dataset.lv)); on('[data-back]', title); on('[data-mv]', () => moves(sel.a, () => pick(m), 'pick')); on('[data-go]', go); drawPick();
}
const go = () => { if (pk === 'run') { runStart(); wipe(runGo, runKeys()); } else wipe(() => start(pk, sel.a, sel.b), [sel.a, sel.b]); }, level = i => { sel.lv = (i + G.LEVELS.length) % G.LEVELS.length; save(); drawPick(); };
function choose(i, k) { sel[i ? 'b' : 'a'] = k; if (!i && pk === 'run') sel.b = K.find(q => q !== k) || k; save(); drawPick(); }
function drawPick() { G.prepareHD(sel.a); G.prepareHD(sel.b); poster.set([sel.a, sel.b], ['idle', 'idle']); for (const w of $$('.who', ui)) { const i = +w.dataset.s, k = i ? sel.b : sel.a; w.style.setProperty('--c', EL(k).c); w.querySelector('.tag').textContent = T(pk === 'two' ? (i ? '玩家二' : '玩家一') : i ? '對手' : '你'); w.querySelector('b').textContent = T(FT[k].name); w.querySelector('p').innerHTML = `${FT[k].role ? `<em class="role">${T(FT[k].role)}</em>` : ''}${T(INFO[k] || FT[k].info || '')}${FT[k].hard ? stars(FT[k].hard) + tells(FT[k]) : ''}`; for (const t of $$('.tile', w)) t.classList.toggle('on', t.dataset.k === k); } for (const b of $$('[data-lv]', ui)) b.classList.toggle('on', +b.dataset.lv === sel.lv); }
function result() {
  const w = sim.matchWinner, two = mode === 'two', win = w === 0 || two && w > 0, k = sim.f[w < 0 ? 0 : w].key, who = w < 0 ? 0 : w; cg.fought(); if (!two) { seen = Math.min(9, seen + 1); } let h, bs, up = '';
  if (w < 0) h = T('平手'); else if (two) { h = T(w ? '玩家二' : '玩家一') + ' ' + T('贏了'); } else h = T(w === 0 ? '你贏了' : '你輸了');
  if (mode === 'run') { if (w === 0) run.i++; const end = run.i >= 5; if (end) { h = T('五場全勝'); cg.happy(); bs = [['pick', '再挑戰一次'], ['title', '回首頁']]; } else bs = [['next', w === 0 ? '下一場' : '再挑戰一次'], ['moves', '招式表'], ['title', '回首頁']]; up = `<div class="steps">${[0, 1, 2, 3, 4].map(i => `<i class="${i < run.i ? 'on' : ''}"></i>`).join('')}</div>`; } else bs = [['again', '再打一場'], ['pick', '換角色'], ['title', '回首頁']]; save();
  const same = sim.f[0].key === sim.f[1].key; poster.set([sim.f[0].key, sim.f[1].key], [who ? 'idle' : 'win', who ? 'win' : 'idle'], who); au.music('menu'); const me = best[two ? who : 0], sec = Math.round(played / 60);
  show('result', `<div class="in" style="--c:${EL(k).c}"><h2><small>${esc(T(FT[k].name))}</small>${esc(h)}</h2>${up}<div class="stats">${[['最長連擊', me[0]], ['最大連擊傷害', Math.round(me[1])], ['用掉的時間', Math.floor(sec / 60) + ':' + String(sec % 60).padStart(2, '0')]].map(([n, v]) => `<div><span>${T(n)}</span><b>${v}</b></div>`).join('')}</div>${bs.map(([r, n], i) => `<button class="b ${i ? '' : 'go'}" data-r="${r}" ${i ? '' : 'data-first'}>${T(n)}</button>`).join('')}</div>`, 'res' + (win ? '' : ' lose'));
  on('[data-r]', b => ({ again: () => between(again, need), next: () => between(runGo, runKeys), pick: () => pick(mode), title, moves: () => moves(sel.a, resBack, 'result') })[b.dataset.r]()); const keep = [ui.firstChild, sim]; resBack = () => { show('result', '', ''); ui.replaceChildren(keep[0]); items = $$('button', ui); cur = 0; items[0].focus({ preventScroll: true }); };
}
let resBack = null;
function pause(v) { if (!sim || v && scr !== 'fight') return; if (!v) { show('fight'); last = 0; cg.play(); return; } const m = mode; show('pause', `<div class="box ps"><h2>${T('暫停')}</h2><div class="col"><button class="b go" data-p="go" data-first>${T('繼續')}</button>${lab ? `<button class="b" data-p="lab">${T('練習設定')}</button>` : ''}<button class="b" data-p="moves">${T('招式表')}</button><button class="b" data-p="set">${T('設定')}</button><button class="b" data-p="again">${T(m === 'tut' ? '教學重來' : lab ? '重設位置' : '這場重來')}</button><button class="b" data-p="${m === 'tut' ? 'skip' : 'pick'}">${T(m === 'tut' ? '跳過教學' : '換角色')}</button><button class="b" data-p="title">${T('回首頁')}</button></div></div>`, 'panel', 'pause'); on('[data-p]', b => ({ go: () => pause(false), moves: () => moves(sim.f[0].key, () => pauseBack(), 'pause'), set: () => settings(() => pauseBack(), 'pause'), again: () => { if (lab) { labReset(); pause(false); } else wipe(again, need()); }, lab: () => labPanel(() => pauseBack()), skip: tutSkip, pick: () => pick(m), title })[b.dataset.p]()); }
const pauseBack = () => { scr = 'fight'; pause(true); };
$('#pauseBtn').onclick = () => { $('#pauseBtn').blur(); if (!wiping) pause(true); };
// 打法、難度、長處和弱點：選角和招式表共用
const stars = n => `<span class="hard" aria-label="${T('難度')} ${n}/3">${T('難度')} ${'◆'.repeat(n)}${'◇'.repeat(3 - n)}</span>`, tells = F => F.tell ? `<span class="tl"><i>＋</i>${T(F.tell[0])}</span><span class="tl bad"><i>－</i>${T(F.tell[1])}</span>` : '';
const card = k => { const F = FT[k]; return F.tell ? `<div class="card" style="--c:${EL(k).c}"><p><b>${T(F.role || '')}</b><span>${T(INFO[k] || F.info || '')}</span>${stars(F.hard)}</p><p>${tells(F)}</p><p>${T(F.use)}</p></div>` : ''; };
function moves(k, back, ov) {
  G.prepareHD(k);
  const base = k === 'base', F = FT[base ? K[0] : k], two = ov === 'pause' && mode === 'two' || ov === 'pick' && pk === 'two'; const row = (n, inp, p, c) => `<div class="mv" ${c ? `style="--c:${c}"` : ''}><b>${n}</b><span class="in">${inp}</span><p>${p}</p></div>`;
  const TW = i => ({ two, i, src: touch ? 'touch' : two ? padOn[i] ? 'pad' : 'kb' : src === 'touch' ? 'kb' : src, easy: set.easy, face: 1, key: base ? K[0] : k }), ply = two ? [0, 1] : [0], P = (a, sep) => ply.map(i => (two ? `<s>${T(i ? '玩家二' : '玩家一')}</s>` : '') + (Array.isArray(a) ? a : [a]).map(q => G.prompt(q, TW(i)).map(show1).join('')).join(sep || '')).join(' ');
  const easy = m => { const c = m.sup ? 'X' : m.air || F.rules.bot.includes(m.id) ? { id: m.id } : null; return !c || touch && !set.easy ? '' : `<s>${T('或')}</s>${P(c)}`; };
  const N = F.rules.moves, html = base ? [
    row(T('擋'), P('block'), T('往後拉就會擋。掃腿要蹲著擋，跳攻擊要站著擋')), row(T('輕攻擊'), P(['LP', 'LK']), T('出得快，可以連按')), row(T('重攻擊'), P(['HP', 'HK']), T('比較慢，比較痛。蹲著的重手能把人打上天，蹲著的重腳會絆倒人')), row(T('摔'), P('T'), T('貼近時按，擋不住')), row(T('衝刺、後跳'), P(['dash', 'bdash'], '<s>/</s>'), T('同一個方向連推兩下')), row(T('連段'), '', T('輕的最多連三下，接一下重的，再接必殺，最後接大招')),
    row(T('小跳、大跳'), P('up'), T('點一下上是小跳，按住是一般跳。先按一下下再跳就是大跳')), row(T('跑步'), P('dash'), T('推兩下，第二下按住就一直跑')), row(T('閃身'), P('DG'), T('翻過去，打不到你，但是會被摔。加後就往後翻')), row(T('吹飛'), P('CD'), T('把人整個打飛。趁對手出招時打中，會從牆邊彈回來')), row(T('受身'), P('DG'), T('被打飛、快落地時按，馬上翻起來')), row(T('防禦取消'), P(['DG', 'CD'], '<s>/</s>'), T('擋著的時候按，花一條氣閃開或把人推開')), row('MAX', P('MX'), T('花一條氣開十秒：打中的必殺能再接別的必殺，這時放大招就是 MAX 大招')), row(T('防禦條'), '', T('一直擋，血條下面的藍線會變短，見底就站不穩')),
    touch && !set.easy ? '' : row(T('必殺技'), P('S'), T('一個鍵就能出招：配合前、下、後換招式。')) + row(T('重的必殺技'), P('SH'), T('比較慢、比較痛，被擋的空檔也比較大')) + row(T('大招'), P('X'), T('有一條氣就能放。從必殺接過去要兩條'))].join('')
    : card(k) + F.list.map(m => row(T(m.name), (m.air ? `<em>${T('空中')}</em>` : '') + [...m.m].map(svg).join('') + limb(m.b === '手') + easy(m), T(m.note || (m.sup ? '有一條氣就能放。從必殺接過去要兩條' : '')), m.sup ? EL(k).hot : EL(k).c)).join('') + (F.arts || []).map(m => row(T(m.name), P(m.two ? [m.id.slice(0, 2), m.id.slice(0, 2)] : [{ art: m.id }], '<s>›</s>'), T(m.note), EL(k).c)).join('') + row(T(F.throwName || '過肩摔'), P('T'), T('貼近時按，擋不住'), EL(k).c) + (F.combos || []).map((C, i) => row(T('連段') + ' ' + (i + 1), C.map(id => ply.map(j => G.stepPrompt(id, TW(j)).map(show1).join('')).join('<s>/</s>')).join('<s>›</s>'), i < 2 ? T('打中才接得下去') : T(i < 3 ? '最後接大招，要先有氣' : i < 5 ? '用到新的小招和必殺' : '開 MAX 才接得完，要三條氣'), EL(k).hot)).join('');
  show('moves', `<header><div class="tabs">${K.map(q => `<button class="chip ${q === k ? 'on' : ''}" data-q="${q}">${T(FT[q].name)}</button>`).join('')}<button class="chip ${base ? 'on' : ''}" data-q="base">${T('基本動作')}</button></div><button class="sm" data-back data-first>${T('關閉')}</button></header><div class="list">${html}</div><footer>${T('方向是面向右邊時的轉法，面向左邊就左右相反。')}</footer>`, 'mvs', ov); on('[data-back]', back); on('[data-q]', b => moves(b.dataset.q, back, ov));
}
function settings(back, ov) {
  const seg = (k, L, v) => `<div class="seg">${L.map(([x, n]) => `<button class="chip ${x === v ? 'on' : ''}" data-o="${k}" data-v="${x}">${n}</button>`).join('')}</div>`; show('set', `<div class="box"><h2>${T('設定')}</h2><div class="set">${[['sfx', '音效'], ['mus', '音樂']].map(([k, n]) => `<label for="s-${k}">${T(n)}</label><input type="range" id="s-${k}" min="0" max="1" step=".1" value="${set[k]}">`).join('')}<span>${T('少閃光')}<small>${T('畫面不閃白、不搖晃')}</small></span>${seg('calm', [['1', T('開')], ['0', T('關')]], set.calm ? '1' : '0')}<span>${T('畫面震動')}</span>${seg('shake', [['1', T('開')], ['0', T('關')]], set.shake === false ? '0' : '1')}${touch || COARSE ? `<span>${T('簡易觸控')}<small>${T('多出必殺和大招的按鈕，用轉的也可以')}</small></span>${seg('easy', [['1', T('開')], ['0', T('關')]], set.easy ? '1' : '0')}${set.easy ? `<span>${T('必殺按鈕')}</span>${seg('hvy', [['light', T('輕')], ['heavy', T('重')], ['both', T('兩顆')]], set.hvy)}` : ''}` : ''}<span>${T('語言')}</span>${seg('lang', [['en', 'English'], ['zh', '中文']], G.lang)}</div><button class="b go" data-back data-first>${T('好了')}</button></div>`, 'panel', ov);
  for (const k of ['sfx', 'mus']) $('#s-' + k).oninput = e => { set[k] = +e.target.value; sound(); save(); if (k === 'sfx') au.ui('move'); }; on('[data-o]', b => { const o = b.dataset.o, v = b.dataset.v; if (o === 'lang') lang(v); else { set[o] = o === 'hvy' ? v : v === '1'; calm(); labels(); save(); } settings(back, ov); }); on('[data-back]', back);
}
function key(c) {
  if (scr === 'fight') { if (c === 'KeyP' && !paused) pause(true); else if (lab && (c === 'KeyM' || c === 'KeyN')) frz = c === 'KeyN' ? 2 : frz ? 0 : 1; else if (c === 'Backspace') { if (lab) labReset(); else if (drill) { drill.again(); coachDraw(); } } return; } if (c === 'KeyP' && scr === 'pause') return pause(false); if (c === 'Backspace' || c === 'Escape') { const b = ui.querySelector('[data-back]'); if (b) b.click(); else if (scr === 'pause') pause(false); return; } const ae = document.activeElement;
  if (scr === 'pick') { const cyc = (i, d) => { if (i && pk === 'run') return; au.ui('move'); choose(i, K[(K.indexOf(i ? sel.b : sel.a) + d + K.length) % K.length]); }; if (c === 'KeyA') return cyc(0, -1); if (c === 'KeyD') return cyc(0, 1); if (c === 'ArrowLeft') return cyc(1, -1); if (c === 'ArrowRight') return cyc(1, 1); if ((pk === 'cpu' || pk === 'train') && /^(ArrowUp|KeyW|ArrowDown|KeyS)$/.test(c)) { au.ui('move'); return level(sel.lv + (/Up|W/.test(c) ? -1 : 1)); } }
  const d = { ArrowDown: 1, ArrowRight: 1, KeyS: 1, KeyD: 1, ArrowUp: -1, ArrowLeft: -1, KeyW: -1, KeyA: -1 }[c]; if (ae && ae.type === 'range' && /Left|Right/.test(c)) { ae.value = +ae.value + (/Left/.test(c) ? -.1 : .1); ae.oninput({ target: ae }); return; }
  if (d && items.length) { const i = items.indexOf(ae); cur = ((i < 0 ? cur : i + d) + items.length) % items.length; items[cur].focus(); au.ui('move'); } else if (['KeyJ', 'KeyF', 'Space'].includes(c) && items.includes(ae)) ae.click(); else if (['Enter', 'Space', 'KeyJ'].includes(c) && items[cur] && !items.includes(ae)) items[cur].focus();
}
function padMenu() { const m = padNow[0] | padNow[1] | padBtn << 20, p = m & ~padOld; padOld = m; if (!p || wiping || cg.busy || scr === 'load') return; if (scr !== 'fight') body.classList.add('kb'); if (p & 2 << 20 && scr === 'fight') return key('Backspace'); if (p & 1 << 20) { if (scr === 'fight') return pause(true); if (scr === 'pause') return pause(false); } if (scr === 'fight') return; if (scr === 'pick') { const two = pk === 'two'; if (two && padNow[1] & p & (B.L | B.R)) return key(padNow[1] & B.L ? 'ArrowLeft' : 'ArrowRight'); if (p & B.L) return key('KeyA'); if (p & B.R) return key('KeyD'); if (p & B.T) return key('ArrowLeft'); if (p & B.S) return key('ArrowRight'); } if (p & (B.D | B.R)) key('ArrowDown'); else if (p & (B.U | B.L)) key('ArrowUp'); else if (p & B.LK) { const a = document.activeElement; (items.includes(a) ? a : items[cur] || a).click(); } else if (p & B.HK) key('Backspace'); }
// ---------- 載入 ----------
const bar = k => { $('#load .bar i').style.width = Math.round(4 + k * 96) + '%'; }; let got = 0; const img = (src, lazy) => new Promise((ok, no) => { const im = new Image(); im.onload = () => { const f = () => { ok(im); }; im.decode && lazy !== 1 ? im.decode().then(f, f) : f(); }; im.onerror = () => no(new Error(src)); im.src = src; }), rest = () => new Promise(f => setTimeout(f, 0));
async function boot() {
  layout(); if (COARSE) touchMode(true); $('#load p').textContent = T('載入中'); const fonts = Promise.race([document.fonts ? Promise.all(['900 40px "PP Display"', '600 20px "PP UI"', '800 20px "PP UI"'].map(f => document.fonts.load(f, 'A開'))) : 0, new Promise(f => setTimeout(f, 3500))]).catch(() => {}); fonts.then(() => { const x = $('#ll').getContext('2d'); x.translate(280, 180); G.logo(x, 480, 0); });
  const sdk = cg.boot(2500).then(on => { if (on) { set = Object.assign(set, cg.get('set', {})); sel = Object.assign(sel, cg.get('sel', {})); seen = cg.get('seen', seen); if (seen) set.tut = 1; fixSel(); if (!q0.has('lang')) G.setLang(set.lang || auto()); pageName(); calm(); labels(); turnText(); } });
  if (G.loadArt) G.loadArt(img); // 不等它：到了才換
  await Promise.all(K.map(async k => { const F = FT[k]; F.setImage(await img(F.img.src, 1)); await G.loadHD(k,img); if (F.fx.load) await F.fx.load(img); // 舊畫法的圖只在新圖載不到時才用，先不解開，省記憶體
     bar(++got / K.length * .8); })); await fonts; await sdk;
  // 大的圖和第一次用到的東西先畫過一輪，打起來才不會突然頓一下
  resize(); bar(.85); await rest(); try { view.warm(); } catch (e) { console.warn(e); } await rest(); bar(.92); const B0 = G.body(); if (B0) try { for (const k of K) B0.image(G.hdPages(k)[0] || FT[k].rig.img); } catch (e) {} await rest();
  try { const s = new G.Duel(K[0], K[1] || K[0], { training: true }); view.reset(); for (let i = 0; i < 3; i++) { s.step(0, 0); view.tick(s); view.draw(s, {}); } for (const n of [1, 2, 0]) { view.stage.tone(n); view.stage.draw(view.x, view.cam, 0, {}, 0); } } catch (e) { console.warn(e); } view.reset(); bar(1);
  title(); $('#load').classList.add('bye'); setTimeout(() => $('#load').remove(), 400); cg.loaded();
}
window.game = { sim: () => sim, drill: () => drill, lab: () => lab, tut, art, tutSkip, labPanel, view, poster, au, start, title, pick, result, pause, moves, settings, set: () => set, sel, stat: () => ({ frz, fps, drawMs, q: view.q, per, scr, mode, gl: !!G.body() }), touch: touchMode };
requestAnimationFrame(loop); boot().catch(e => { console.error(e); const l = $('#load'); l.innerHTML = `<p>${T('圖檔沒有載完，請重新整理')}</p><button class="b go">${T('重新整理')}</button>`; l.querySelector('button').onclick = () => location.reload(); });
})();

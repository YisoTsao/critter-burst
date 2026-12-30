// 主程式：輸入、選單、模式、主迴圈。
window.G.CG.boot(function () {
const G = window.G, T = G.T, CG = G.CG, B = G.BTN, $ = s => document.querySelector(s), ui = $('#ui'), cv = $('#cv');
const EL = G.EL, K = G.ORDER, store = { get(k, d) { try { const v = JSON.parse(CG.get('baodeng.' + k)); return v == null ? d : v; } catch (e) { return d; } }, set(k, v) { CG.set('baodeng.' + k, JSON.stringify(v)); } };
G.setLang(G.guessLang(store.get('lang'), CG.locale)); const Q = new URLSearchParams(location.search); if (Q.get('lang')) G.setLang(Q.get('lang')); // ?lang=en 或 zh 可以指定
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const set = Object.assign({ sfx: .8, mus: .5, shake: calm ? .3 : 1, flash: calm ? .3 : 1 }, store.get('set', {}));
const au = new G.Audio(); au.vol = set.sfx; au.mvol = set.mus; const quiet = () => au.mute(CG.mute); quiet(); CG.on2('settings', quiet);
const prog = store.get('lit', {}); // 哪幾位打完過連戰五場，塔上的燈就一直亮著
const litN = () => K.filter(k => prog[k]).length, seen = store.get('met', 0);
const view = new G.View(cv, { q: 1, shake: set.shake, flash: set.flash }); G.settingsFlash = set.flash;
const road = store.get('road', {}); // 哪幾位走完過十絕之路
let splash = null;
let sim, ais = [null, null], mode = 'demo', scr = 'title', paused = false, sel = Object.assign({ a: 'fire', b: 'light', lv: 1, st: 'foe' }, store.get('sel', {})), ladder = null, dummy = 'stand', done = {}, touch = false, acc = 0, slow = 0, endT = 0;
if (!K.includes(sel.a)) sel.a = 'fire'; if (!K.includes(sel.b)) sel.b = 'light';
const NAME = k => G.CH[k].name;
// ---------- 輸入 ----------
const down = new Set(); const MV1 = { KeyA: B.L, KeyD: B.R, KeyW: B.U, KeyS: B.D }, MV2 = { ArrowLeft: B.L, ArrowRight: B.R, ArrowUp: B.U, ArrowDown: B.D };
// 四顆拳腳鍵：下排輕手輕腳、上排重手重腳。輕手＋輕腳一起按是摔
const AT1 = { KeyF: B.LP, KeyG: B.LK, KeyR: B.HP, KeyT: B.HK, KeyH: B.S, KeyY: B.X }, AT2 = { KeyJ: B.LP, KeyK: B.LK, KeyU: B.HP, KeyI: B.HK, KeyL: B.S, KeyO: B.X, Numpad1: B.LP, Numpad2: B.LK, Numpad4: B.HP, Numpad5: B.HK, Numpad3: B.S, Numpad6: B.X };
const pulse = new Map(); // 按得比一格還快也要算到
addEventListener('keydown', e => { if (e.metaKey || e.ctrlKey || e.altKey) return; if (e.target.tagName === 'INPUT' && e.target.type === 'text') { if (e.code === 'Escape') key('Escape'); return; } if (/^(Arrow|Space|Numpad)/.test(e.code) || (scr === 'fight' && e.code !== 'Tab')) e.preventDefault(); if (e.repeat && scr === 'fight') return; au.resume(); if (!down.has(e.code)) pulse.set(e.code, 2); down.add(e.code); touchMode(false); key(e.code); });
addEventListener('keyup', e => down.delete(e.code)); addEventListener('blur', () => { down.clear(); if (scr === 'fight' && !paused && mode !== 'demo' && mode !== 'net') pause(true); });
const mask = map => { let m = 0; for (const k in map) if (down.has(k) || pulse.get(k) > 0) m |= map[k]; return m; };
function pads() { const r = [0, 0]; let n = 0; const gp = navigator.getGamepads ? navigator.getGamepads() : []; for (const p of gp) { if (!p || n > 1) continue; const b = i => p.buttons[i] && p.buttons[i].pressed; let m = 0; const [x, y] = p.axes; if (x < -.4 || b(14)) m |= B.L; if (x > .4 || b(15)) m |= B.R; if (y < -.5 || b(12)) m |= B.U; if (y > .5 || b(13)) m |= B.D; if (b(2)) m |= B.LP; if (b(0)) m |= B.LK; if (b(3)) m |= B.HP; if (b(1)) m |= B.HK; if (b(5)) m |= B.S; if (b(4)) m |= B.T; if (b(6) || b(7)) m |= B.X; r[n++] = m; } return r; }
let tm = 0; // 觸控，每格更新一次
function human(i) { const g = padNow; if (mode === 'two') return i ? mask(MV2) | mask(AT2) | g[1] : mask(MV1) | mask(AT1) | g[0]; return i ? 0 : mask(MV1) | mask(MV2) | mask(AT1) | mask(AT2) | tm | g[0]; }
let padNow = [0, 0];
// ---------- 觸控板：左邊搖桿、右邊四顆拳腳鍵加一顆摔。招式只能用轉的 ----------
const BT = [['LP', '輕手'], ['HP', '重手'], ['LK', '輕腳'], ['HK', '重腳'], ['T', '摔']], labels = () => { for (const [k, n] of BT) $('#btns .' + k).innerHTML = T(n).replace(' ', '<br>'); }, stick = new G.Stick(), RING = [6, 3, 2, 1, 4, 7, 8, 9]; let tb = 0; const tp = new Map(), hold = new Map();
const svg = (n, c) => `<svg class="ar ${c || ''}" viewBox="-11 -11 22 22" aria-hidden="true"><path d="${G.ARROW}" transform="rotate(${G.ANG[n]})"/></svg>`;
$('#btns').innerHTML = BT.map(([k]) => `<b class="${k}" data-k="${k}"></b>`).join(''); labels();
$('#stick').insertAdjacentHTML('afterbegin', RING.map((n, i) => `<u data-n="${n}" style="--a:${i * 45}deg">${svg(6)}</u>`).join(''));
const rot = () => document.body.classList.contains('rot');
{ // 搖桿：按在圈裡就以圈心為準；按在圈外，圈會移到拇指底下；滑太遠圈會跟著走
  const z = $('#zl'), s = $('#stick'), n = s.querySelector('i'); let id = null, cx = 0, cy = 0, r = 60, hx = 0, hy = 0;
  const put = () => { let dx = cx - hx, dy = cy - hy; if (rot()) [dx, dy] = [dy, -dx]; s.style.transform = dx || dy ? `translate(${dx.toFixed(1)}px,${dy.toFixed(1)}px)` : ''; };
  const mv = e => { let dx = e.clientX - cx, dy = e.clientY - cy; const l = Math.hypot(dx, dy); if (l > r * 1.2) { const k = (l - r * 1.2) / l; cx += dx * k; cy += dy * k; dx -= dx * k; dy -= dy * k; put(); } if (rot()) [dx, dy] = [dy, -dx]; stick.move(dx / r, dy / r); const k = Math.min(1, r * .8 / (Math.hypot(dx, dy) || 1)); n.style.transform = `translate(${dx * k}px,${dy * k}px)`; };
  z.addEventListener('pointerdown', e => { e.preventDefault(); if (id != null) return; id = e.pointerId; try { z.setPointerCapture(id); } catch (x) {} s.style.transform = ''; const q = s.getBoundingClientRect(); r = q.width / 2 || 60; hx = q.left + q.width / 2; hy = q.top + q.height / 2; cx = hx; cy = hy; if (Math.hypot(e.clientX - cx, e.clientY - cy) > r * 1.25) { cx = e.clientX; cy = e.clientY; } put(); s.classList.add('dn'); mv(e); });
  z.addEventListener('pointermove', e => { if (e.pointerId !== id) return; const L = e.getCoalescedEvents ? e.getCoalescedEvents() : []; if (L.length > 1) for (const q of L) mv(q); else mv(e); });
  const off = e => { if (e && e.pointerId !== id) return; id = null; stick.up(); n.style.transform = ''; s.style.transform = ''; s.classList.remove('dn'); };
  for (const t of ['pointerup', 'pointercancel', 'lostpointercapture']) z.addEventListener(t, off); hold.set('stick', () => { off(); stick.reset(); });
}
{ // 按鈕：按在附近也算最近的那一顆，不用低頭找
  const z = $('#zr'), P = new Map(), els = [...$('#btns').children]; const sync = () => { tb = 0; for (const b of P.values()) tb |= B[b.dataset.k]; for (const b of els) b.classList.toggle('dn', [...P.values()].includes(b)); };
  z.addEventListener('pointerdown', e => { e.preventDefault(); try { z.setPointerCapture(e.pointerId); } catch (x) {} let best = null, bd = 1e9; for (const b of els) { const q = b.getBoundingClientRect(), r = q.width / 2 || 30, d = Math.hypot(e.clientX - q.left - q.width / 2, e.clientY - q.top - q.height / 2) / r; if (d < bd) { bd = d; best = b; } } if (bd > 2.1) return; P.set(e.pointerId, best); tp.set(B[best.dataset.k], 2); sync(); });
  const off = e => { if (P.delete(e.pointerId)) sync(); }; for (const t of ['pointerup', 'pointercancel', 'lostpointercapture']) z.addEventListener(t, off); hold.set('btns', () => { P.clear(); tp.clear(); sync(); });
}
let tdir = -1; function padTick() { // 每一格讀一次搖桿和按鍵
  let m = stick.next() | tb; for (const [k, v] of tp) { m |= k; v <= 1 ? tp.delete(k) : tp.set(k, v - 1); } if (stick.last !== tdir) { tdir = stick.last; const n = 5 + (tdir & B.R ? 1 : tdir & B.L ? -1 : 0) + (tdir & B.D ? -3 : tdir & B.U ? 3 : 0); for (const u of document.querySelectorAll('#stick u')) u.classList.toggle('on', +u.dataset.n === n); } return m; }
const COARSE = CG.device ? CG.device !== 'desktop' : matchMedia('(hover:none) and (pointer:coarse)').matches;
function touchMode(v) { if (touch === v) return; touch = v; document.body.classList.toggle('touch', v); for (const f of hold.values()) f(); layout(); if (net) net.setTouch(v); if (scr === 'title') title(); else if (scr === 'fight' && mode === 'train') train(); showPad(); }
addEventListener('pointerdown', e => { if (e.pointerType === 'touch') touchMode(true); au.resume(); }, true); for (const t of ['pointerup', 'touchend', 'click']) addEventListener(t, () => au.resume(), true);
for (const t of ['contextmenu', 'gesturestart', 'dblclick']) addEventListener(t, e => e.preventDefault()); $('#pad').addEventListener('touchmove', e => e.preventDefault(), { passive: false }); $('#pad').addEventListener('touchstart', e => e.preventDefault(), { passive: false });
function showPad() { const h = !(touch && scr === 'fight' && !paused && mode !== 'two' && mode !== 'demo' && mode !== 'watch'); if (h && !$('#pad').hidden) for (const f of hold.values()) f(); $('#pad').hidden = h; if (scr === 'fight') hint(); }
// ---------- 只能橫著玩 ----------
let force = false; function upright() { return touch && innerHeight > innerWidth; }
function layout() {
  const up = upright(), b = document.body, r = up && force, w = r ? innerHeight : innerWidth, h = r ? innerWidth : innerHeight; b.classList.toggle('rot', r); b.classList.toggle('short', h < 345); const st = document.documentElement.style; st.setProperty('--w', w + 'px'); st.setProperty('--h', h + 'px');
  const t = up && !force; if ($('#turn').hidden === t) { $('#turn').hidden = !t; $('#app').inert = t; if (t) { for (const f of hold.values()) f(); if (scr === 'fight' && !paused && mode !== 'demo' && mode !== 'net') pause(true); } last = 0; netAway(); } resize();
}
$('#force').onclick = () => { force = true; layout(); };
const canFull = !CG.on && !!(document.fullscreenEnabled && document.documentElement.requestFullscreen);
function full() { const d = document; if (d.fullscreenElement) return d.exitFullscreen(); d.documentElement.requestFullscreen({ navigationUI: 'hide' }).then(() => screen.orientation && screen.orientation.lock && screen.orientation.lock('landscape')).catch(() => {}); }
// ---------- 開打 ----------
// 場地：預設去對手的主場打；爆燈擂台那個模式固定在燈塔
const STG = [['foe', '對手主場'], ['me', '我的主場'], ['tower', '爆燈塔'], ['rnd', '隨機']], stageFor = (m, a, b) => m === 'ladder' ? 'tower' : m === 'arcade' ? b : sel.st === 'me' ? a : sel.st === 'tower' ? 'tower' : sel.st === 'rnd' ? G.STAGES[Math.random() * G.STAGES.length | 0] : b;
function start(m, a, b, o) {
  endPick(); mode = m; $('#pauseBtn').textContent = T('暫停'); barS = ''; o = o || {}; sim = new G.Sim(a, b, { seed: Date.now() & 0xffffff, rounds: 2, training: m === 'train', infMeter: m === 'train', quick: m === 'demo' || !!o.quick, hot: m === 'ladder', meter: m === 'train' || m === 'ladder' ? 100 : 60 }); ais = [null, null]; const lv = o.lv == null ? sel.lv : o.lv; if (m === 'demo' || m === 'watch') ais = [new G.AI(sim, 0, 2), new G.AI(sim, 1, 2)]; else if (m === 'cpu' || m === 'ladder' || m === 'arcade') ais[1] = new G.AI(sim, 1, lv);
  if (m !== 'demo') view.setStage(stageFor(m, a, b)); view.reset(); G.sceneWarm(G.CH[a].el); G.sceneWarm(G.CH[b].el); acc = 0; slow = 0; endT = 0; paused = false; tag = m === 'two' ? [T('玩家一'), T('玩家二')] : m === 'cpu' || m === 'ladder' || m === 'arcade' ? [CG.name || T('你'), T('電腦・{0}', G.LEVELS[lv].name)] : m === 'watch' ? [T('電腦'), T('電腦')] : m === 'train' ? [T('你'), T('木人')] : null; view.keep = prog; coach = null; $('#coach').hidden = true; if (m !== 'demo') CG.context({ mode: m, you: a, rival: b, level: lv }); au.music(m === 'demo' ? 'menu' : 'fight');
  if (m !== 'demo') { show('fight'); hintT = touch ? 420 : 900; done = {}; goal = 0; okT = 0; demoQ = []; demoT = 0; $('#train').hidden = m !== 'train'; if (m === 'train') train(); hint(); }
}
let tag = null, hintT = 0;
// ---------- 第一次玩：直接開打，邊打邊教。教到放完大招，對手才開始還手 ----------
let coach = null; const COACH = [['左右移動', '推搖桿移動'], ['出拳、出腳'], ['放必殺技'], ['獸魄滿了，放超必殺！'], ['把對手打倒！往後拉可以擋']];
function hello() { start('cpu', 'fire', 'light', { lv: 0, quick: true }); ais[1] = null; coach = { i: 0, n: 0, x: sim.f[0].x }; hint(); return true; }
function coachShow() {
  const e = $('#coach'), c = coach; e.hidden = !(c && scr === 'fight' && !paused); if (e.hidden) return; const k = s => `<kbd>${s}</kbd>`, q = svg(2) + svg(3) + svg(6), i = c.i;
  const how = i === 0 ? (touch ? svg(4) + svg(6) : k('A') + k('D')) : i === 1 ? (touch ? k(T('輕手')) + k(T('輕腳')) : k('J') + k('K') + k('U') + k('I')) : i === 2 ? (touch ? q + ' ' + k(T('輕手')) : k('L')) : i === 3 ? (touch ? q + q + ' ' + k(T('輕手')) : k('O')) : touch ? svg(4) : k('A');
  e.innerHTML = `<b>${T(COACH[i][touch && COACH[i][1] ? 1 : 0])}</b><span>${how}</span>${i < 4 ? `<i class="dots">${COACH.slice(0, 4).map((_, j) => `<u class="${j < i ? 'ok' : j === i ? 'on' : ''}"></u>`).join('')}</i><button class="lnk">${T('跳過教學')}</button>` : ''}`; const b = e.querySelector('button'); if (b) b.onclick = () => { b.blur(); coachGo(4); };
}
function coachGo(i) { coach.i = i; coach.n = 0; au.ui('ok'); if (i === 4) { sim.f[1].hp = Math.max(sim.f[1].hp, 520); ais[1] = new G.AI(sim, 1, 0); store.set('met', 1); } coachShow(); }
function coachTick() { // 每一格看玩家做到了沒
  const c = coach, f = sim.f[0], o = sim.f[1]; $('#coach').style.opacity = sim.superOn ? 0 : 1; if (sim.phase !== 'fight') return; if (c.i < 4) { sim.time = G.RULES.ROUND_SEC * 60; if (o.hp < 600 && !sim.superOn) o.hp = Math.min(o.c.hp, o.hp + 4); }
  if (c.i === 0) { c.n += Math.abs(f.x - c.x); c.x = f.x; if (c.n > 170) coachGo(1); } else if (c.i === 1) { for (const e of sim.events) if (e.type === 'swing' && e.i === 0) c.n++; if (c.n >= 3) coachGo(2); } else if (c.i === 2) { for (const e of sim.events) if (e.type === 'cast' && e.i === 0) c.go = 50; if (c.go && --c.go === 1) coachGo(3); } else if (c.i === 3) { if (!sim.superOn && !f.sup) f.meter = 100; if (sim.events.some(e => e.type === 'supergo' && e.i === 0)) c.done = 1; if (c.done && !sim.superOn && !f.sup && ['idle', 'walkF', 'walkB', 'crouch'].includes(f.st)) coachGo(4); } else if (++c.n > 420) { coach = null; coachShow(); }
}
function hint() { coachShow(); const h = $('#hint'), me = mode === 'net' ? net.me : 0; const k = s => `<kbd>${s}</kbd>`; h.hidden = !(!coach && scr === 'fight' && hintT > 0 && !paused && mode !== 'demo' && mode !== 'watch' && !(touch && mode === 'train')); if (h.hidden) return;
  const w = (c, n) => `${k(c)}${G.LANG === 'zh' ? '' : ' '}${T(n)}`, four = `${w('J', '輕手')} ${w('K', '輕腳')} ${w('U', '重手')} ${w('I', '重腳')}`, op = sim.opening && sim.phase === 'intro' && sim.pt < G.RULES.INTRO.total - 60 && mode !== 'net';
  if (touch) { h.innerHTML = op ? T('點攻擊鍵跳過開場') : T('搖桿轉 {0} 馬上按 {1}：{2}，按 {3}：{4}', svg(2) + svg(3) + svg(6), k(T('輕手')), G.CH[sim.f[me].key].sp.s1.name, k(T('輕腳')), G.CH[sim.f[me].key].sp.s4.name); return; }
  if (op) { h.innerHTML = T('按攻擊鍵 {0} 跳過開場', k(mode === 'two' ? 'F' : 'J')); return; }
  if (mode === 'net' && net.go.motion) { h.innerHTML = `${T('這場都要轉招：{0} 再按 {1}（面向右邊時）', `${k('S')} ${k('S D')} ${k('D')}`, k('J'))}　${four}<br>${k('J')}+${w('K', '摔')}　${T('往後拉＝擋')}`; return; }
  h.innerHTML = mode === 'two' ? `${T('玩家一 ')}${k('WASD')} ${w('F', '輕手')} ${w('G', '輕腳')} ${w('R', '重手')} ${w('T', '重腳')} ${w('H', '必殺技')} ${w('Y', '超必殺')}<br>${T('玩家二 ')}${k(T('方向鍵'))} ${four} ${w('L', '必殺技')} ${w('O', '超必殺')}　${T('往後拉＝擋')}` : `${w('WASD', '移動')} ${four} ${w('L', '必殺技')} ${w('O', '超必殺')} ${k('J')}+${w('K', '摔')}　${T('往後拉＝擋')}`; }
// ---------- 練習場 ----------
const DUM = [['stand', '站著'], ['block', '擋住'], ['jump', '跳'], ['cpu', '還手']], EASY = { s1: 'L', s2: '↓+L', s3: '→+L', s4: '←+L', as: '空中 L', X: 'O', T: 'J+K', c5: 'J J U L' }; let goal = 0, okT = 0, demoQ = [], logs = '', lightN = -1;
const goals = k => [...G.MOVES[k].map(m => ({ id: m.id, n: m.name, m: m.m, air: m.air, b: T(m.id === 's4' ? '輕腳' : '輕手') })), { id: 'T', n: T('摔'), m: '', b: T('摔') }, { id: 'c5', n: T('四連擊以上'), m: '236', b: T('輕手'), pre: [T('輕手'), T('輕手'), T('重手')] }];
const chips = g => `${g.air ? `<em>${T('空中')}</em>` : ''}${g.pre ? [...g.pre].map(c => `<kbd>${c}</kbd>`).join('') : ''}<span class="seq">${[...g.m].map(n => svg(n)).join('')}</span><kbd>${g.b}</kbd>`;
function setDummy(d) { dummy = d; ais[1] = dummy === 'cpu' ? new G.AI(sim, 1, 1) : null; train(); }
function train() {
  const t = $('#train'), L = goals(sim.f[0].key); t.className = touch ? 'strip' : ''; lightN = -1; logs = '';
  if (touch) {
    const g = L[goal % L.length]; t.innerHTML = `<div class="goal ${done[g.id] ? 'ok' : ''}"><button data-g="-1" aria-label="${T('上一招')}">◀</button><b>${g.n}</b>${chips(g)}<button data-g="1" aria-label="${T('下一招')}">▶</button><button data-demo>${T('示範')}</button><button data-dum>${T('木人：{0}', T(DUM.find(d => d[0] === dummy)[1]))}</button><small>${L.filter(q => done[q.id]).length}/${L.length}</small></div><div class="log"></div>`;
    for (const b of t.querySelectorAll('[data-g]')) b.onclick = () => { goal = (goal + +b.dataset.g + L.length) % L.length; okT = 0; train(); };
    t.querySelector('[data-demo]').onclick = () => demoMove(g); t.querySelector('[data-dum]').onclick = () => setDummy(DUM[(DUM.findIndex(d => d[0] === dummy) + 1) % 4][0]); return;
  }
  t.innerHTML = `<b>${T('都放一次看看')}</b>${L.map(g => `<div class="m ${done[g.id] ? 'ok' : ''}"><span>${g.n}</span><span>${done[g.id] ? T('完成') : T(EASY[g.id])}</span></div>`).join('')}<div class="seg">${T('木人')}${DUM.map(([k, n]) => `<button class="lnk ${dummy === k ? 'on' : ''}" data-d="${k}">${T(n)}</button>`).join('')}</div><div class="log"></div>`;
  for (const b of t.querySelectorAll('[data-d]')) b.onclick = () => { b.blur(); setDummy(b.dataset.d); };
}
function dirMask(n) { const f = sim.f[0], h = (n - 1) % 3 - 1, fw = sim.f[1].x >= f.x; return (n < 4 ? B.D : n > 6 ? B.U : 0) | (h ? ((h > 0) === fw ? B.R : B.L) : 0); }
function demoMove(g) { const f = sim.f[0]; demoQ = []; const add = (m, n) => { for (let i = 0; i < n; i++) demoQ.push(m); }; add(0, 6); if (g.pre || g.id === 'T' || g.id === 'X' || g.id === 's2') for (let i = 0; i < 120; i++) demoQ.push('near'); if (g.air) { add(B.U, 4); add(0, 10); } if (g.pre) for (const b of [B.LP, B.LP, B.HP]) { add(b, 2); add(0, b === B.HP ? 3 : 10); } const seq = [...g.m]; seq.forEach((n, i) => { for (let k = 0; k < (g.pre ? 3 : 6); k++) demoQ.push('d' + n); if (i === seq.length - 1) for (let k = 0; k < 3; k++) demoQ.push((g.id === 's4' ? 'k' : 'b') + n); }); if (g.id === 'T') add(B.T, 3); f.dirs = []; }
function demoNext() { const q = demoQ.shift(), f = sim.f[0], v = sim.f[1]; if (q === 'near') { if (Math.abs(f.x - v.x) > 95) return dirMask(6); while (demoQ[0] === 'near') demoQ.shift(); return 0; } if (typeof q === 'number') return q; return dirMask(+q[1]) | (q[0] === 'b' ? B.LP : q[0] === 'k' ? B.LK : 0); }
function trainTick() { // 讀到的方向即時顯示
  const f = sim.f[0], now = sim.frame, o = f.side || f.face, rel = d => o > 0 ? d : [0, 3, 2, 1, 6, 5, 4, 9, 8, 7][d], D = f.dirs.filter((q, i) => q.d !== 5 && now - (f.dirs[i + 1] ? f.dirs[i + 1].t : now) < 90).slice(-9); const s = D.map(q => q.d).join('') + '|' + (f.pp && now - f.pp.t < 40 || f.mt > now - 40 ? '1' : ''); if (s !== logs) { logs = s; const e = $('#train .log'); if (e) e.innerHTML = D.map(q => svg(q.d)).join(''); }
  if (touch) { const L = goals(f.key), g = L[goal % L.length]; let j = 0; for (const q of f.dirs) { if (now - q.t > 70 && q !== f.dirs[f.dirs.length - 1]) continue; const d = rel(q.d); if (d === +g.m[j]) j++; else if (j && j < g.m.length && d === +g.m[0]) j = 1; } if (okT > 0) j = g.m.length; if (j !== lightN) { lightN = j; [...document.querySelectorAll('#train .seq .ar')].forEach((e, i) => e.classList.toggle('lit', i < j)); }
    if (okT > 0 && --okT === 0) { let n = goal; for (let i = 1; i <= L.length; i++) if (!done[L[(goal + i) % L.length].id]) { n = (goal + i) % L.length; break; } if (n !== goal) { goal = n; } train(); } }
}
function dummyInput() { const f = sim.f[1]; f.autoBlock = dummy === 'block'; if (dummy === 'jump') return sim.frame % 80 < 4 ? B.U : 0; return 0; }
function mark(id) { if (mode !== 'train' || demoQ.length || demoT > 0) return; const L = goals(sim.f[0].key); if (!done[id]) { done[id] = 1; au.ui('ok'); if (!touch) train(); } if (touch && L[goal % L.length].id === id && !okT) { train(); okT = 70; } }
let demoT = 0;
// ---------- 畫面 ----------
const fit = () => { const w = cv.clientWidth * (devicePixelRatio || 1) / 1280; return Math.max(.5, Math.min(touch ? 1 : 1.5, Math.round(w * 8) / 8)) * qk; }; let qk = 1, qNow = 1, ft = [], last = 0;
function resize() { const q = Math.max(.5, fit()); if (Math.abs(q - qNow) > .05) { qNow = q; view.setQ(q); } }
addEventListener('resize', layout); addEventListener('orientationchange', () => setTimeout(layout, 200)); addEventListener('visibilitychange', () => { last = 0; netAway(); if (document.hidden && scr === 'fight' && !paused && mode !== 'demo' && mode !== 'net') pause(true); });
let resX = 0, skipH = 1; function tick() {
  let a, b; if (ais[0]) a = ais[0].next(); else { tm = touch ? padTick() : 0; if (demoQ.length) { a = demoNext(); demoT = 60; } else { a = human(0); if (demoT > 0) demoT--; } } sim.f[0].loose = touch; if (ais[1]) b = ais[1].next(); else b = mode === 'train' ? dummyInput() : human(1);
  for (const [k, v] of pulse) v <= 1 ? pulse.delete(k) : pulse.set(k, v - 1);
  if (sim.opening && sim.phase === 'intro' && mode !== 'demo' && mode !== 'watch') { const h = (ais[0] ? 0 : a) | (ais[1] ? 0 : b), at = h & (B.LP | B.LK | B.HP | B.HK | B.S | B.X); if (at && !skipH && sim.pt > 20 && sim.skip()) { view.reset(); hint(); } skipH = at; }
  sim.step(a, b); for (const e of sim.events) { if (e.type === 'round') hint(); if (mode !== 'demo') au.ev(e, sim); if (e.type === 'ko') slow = 60; if (e.type === 'cast' && e.i === 0) mark(e.id); if (e.type === 'supergo' && e.i === 0) mark('X'); if (e.type === 'grab' && e.i === 0) mark('T'); if (e.type === 'comboend' && e.i === 0 && e.n >= 4) mark('c5'); }
  if (coach) coachTick(); view.tick(sim); sim.events.length = 0; if (mode === 'train' && scr === 'fight') trainTick();
  if (hintT > 0 && --hintT === 0) hint();
  if (sim.phase === 'done') { endT++; if (endT === 100) result(); }
}
function loop(now) {
  requestAnimationFrame(loop); const dt = last ? Math.min(100, now - last) : 16; last = now; padNow = pads(); padMenu();
  if (!sim) return; if (!$('#turn').hidden) return; if (mode === 'demo' && splash && !pv && scr !== 'moves') { acc += dt; let n = 0; while (acc >= 1000 / 60 && n++ < 4) { acc -= 1000 / 60; splash.tick(); } if (n > 4) acc = 0; if (splash.key !== heroK) hero(); splash.draw(touch ? 640 : 905); return; } const nr = mode === 'net', run = nr ? ['fight', 'pause', 'result'].includes(scr) && !!net.roll : !paused && ['fight', 'title', 'result', 'net'].includes(scr);
  if (run && nr) netRun(dt, now); else if (run) { acc += dt * (slow > 0 ? .34 : 1); let n = 0; while (acc >= 1000 / 60 && n < 5) { acc -= 1000 / 60; tick(); if (slow > 0) slow--; n++; } if (n === 5) acc = 0; }
  if (pv && run0(dt)) { /* 選角畫面自己畫 */ } else if (scr !== 'pick') { const cx = view.cam.x; if (scr === 'result' && sim.matchWinner >= 0) { resX = Math.min(1, resX + .03); const w = sim.f[sim.matchWinner], k = 1 - (1 - resX) ** 3; view.cam.x += (w.x + 250 / view.cam.z - cx) * k; } else if (scr !== 'result') resX = 0; if (view.pose) view.draw(sim, { hud: mode !== 'demo' && scr !== 'result', tag, top: touch, keys: mode === 'two' ? ['Y', 'O'] : mode === 'watch' ? ['', ''] : mode === 'net' ? (net.me ? ['', superKey()] : [superKey(), '']) : touch ? ['m236236', ''] : ['O', ''] }); view.cam.x = cx; } // 結束畫面：贏的人移到左邊，不被按鈕蓋住
  if (mode === 'net') netHud();
  // 跑太慢就自動降畫質
  if (run && mode !== 'demo') { ft.push(dt); if (ft.length >= 90) { const s = ft.slice().sort((a, b) => a - b), m = s[60]; ft = []; if (m > 21 && qk > .55) { qk *= .8; view.fx.low = qk < .85; resize(); } } }
}
// ---------- 選單 ----------
let items = [], cur = 0, pkN = 0;
function show(s, html, cls) { if (s !== 'pick' && s !== 'moves') endPick(); scr = s; ui.hidden = s === 'fight'; document.body.classList.toggle('menu-on', s !== 'fight'); $('#pauseBtn').hidden = s !== 'fight'; CG.play(s === 'fight' && mode !== 'demo'); if (s !== 'fight') $('#train').hidden = true; ui.innerHTML = html ? `<section class="scr ${cls || ''}">${html}</section>` : ''; items = [...ui.querySelectorAll('button')]; cur = Math.max(0, items.findIndex(b => b.dataset.first != null)); hint(); showPad(); }
const on = (sl, fn) => { for (const b of ui.querySelectorAll(sl)) b.addEventListener('click', e => { au.ui('ok'); fn(b, e); }); };
function demo() { const a = K[Math.random() * K.length | 0], b = K[(K.indexOf(a) + 1) % K.length]; start('demo', a, b); if (!splash) splash = new G.Splash(view); else { view.setStage(splash.key); view.reset(); } }
// 首頁右下角的角色名牌，跟著主視覺換
let heroK = ''; function hero() { heroK = splash.key; const e = ui.querySelector('.hero'), c = G.CH[heroK]; if (!e) return; e.style.setProperty('--c', EL[c.el].c); e.innerHTML = `<em>${c.title}</em><b>${c.name}</b><p>${c.lore}</p>`; e.classList.remove('in'); void e.offsetWidth; e.classList.add('in'); }
function title() {
  ladder = null; leaveRoom(); CG.context(null); if (mode !== 'demo' || !sim || !splash) demo(); else { view.setStage(splash.key); view.reset(); } paused = false;
  const zh = G.LANG === 'zh', netOn = G.netOK && !CG.offline, card = (m, n, d, x) => `<button data-m="${m}" ${m === 'cpu' ? 'data-first' : ''} class="${x ? 'has' : ''}"><b>${T(n)}</b><small>${T(d)}</small>${x || ''}</button>`, cnt = (o, c) => `<i class="cnt" title="${c}">${K.filter(k => o[k]).length}/10</i>`;
  show('title', `<div class="brand"><em>${zh ? 'SOULFANG' : 'TEN BEASTS · TEN SOULS'}</em><h1>${G.TITLE[G.LANG]}</h1><p class="sub">${T('十隻背負獸魄的猛獸，只有一個能站到最後。')}</p></div>
  <div class="side"><div class="menu">${card('cpu', '單挑電腦', '選對手、難度和場地')}${card('arcade', '十絕之路', '闖過九個主場', cnt(road, T('走完十絕之路')))}${card('ladder', '爆燈擂台', '必殺全開，連打五場', cnt(prog, T('點亮 {0}/10', litN())))}${netOn ? card('net', '連線對戰', '傳連結就能打') : ''}${touch ? '' : card('two', '雙人對打', '同鍵盤或兩支手把')}${card('train', '練習場', touch ? '先來這裡練轉招式' : '超必殺隨時放')}</div>
  <div class="row"><button class="lnk" data-m="moves">${T('招式表')}</button><button class="lnk" data-m="set">${T('設定')}</button><button class="lnk" data-m="lang" lang="${zh ? 'en' : 'zh-Hant'}">${zh ? 'English' : '中文'}</button>${canFull && touch ? `<button class="lnk" data-m="full">${T('全螢幕')}</button>` : ''}${CG.on ? '' : '<claude-share></claude-share>'}</div></div><div class="hero"></div>`, 'title'); hero();
  on('[data-m]', b => { const m = b.dataset.m; if (m === 'moves') return moves(sel.a, title); if (m === 'set') return settings(title); if (m === 'full') return full(); if (m === 'lang') { lang(zh ? 'en' : 'zh'); return title(); } if (m === 'net') return netHome(); pick(m); }); focus();
}
function lang(l) { G.setLang(l); store.set('lang', l); labels(); tag = null; }
let pk = null, pv = null, pvK = null, pvAcc = 0, pvS = null;
function endPick() { if (!pv) return; pv = null; pvK = null; view.reset(); view.pose = null; }
function run0(dt) { if (scr !== 'pick') return scr === 'moves'; pvAcc += dt; let n = 0; while (pvAcc >= 1000 / 60 && n < 4) { pvAcc -= 1000 / 60; pv.tick(); n++; } if (n === 4) pvAcc = 0; pv.draw(); return true; }
const BAR = [['體力', c => (c.hp - 860) / 260], ['速度', c => (c.walkF - 3) / 3.4], ['拳腳長度', c => ((c.reach || 1) * (c.legs || 1) - .93) / .24], ['力道', c => ((c.power || 1) - .9) / .17]];
function look(k) { // 正在看哪一位：背景、角色和左邊（或右邊）的介紹一起換
  if (pvK === k || !pk) return; pvK = k; const c = G.CH[k], e = EL[c.el], side = pk.who, foe = side ? sel.a : k === sel.b ? K[(K.indexOf(k) + 1) % K.length] : sel.b; if (!pv) pv = new G.Preview(view); pv.set(k, foe, side); const s = ui.querySelector('.pick'); if (!s) return; s.style.setProperty('--c', e.c); s.style.setProperty('--d', e.deep);
  const i = ui.querySelector('.who'); i.innerHTML = `<span class="g">${G.glyphHTML(c.el)}</span><i class="ep">${c.title}</i><b>${c.name}</b><em>${c.animal}${T('・')}${c.style}</em><p class="lore">${c.lore}</p><p>${c.tip}</p><dl>${BAR.map(([n, f]) => `<dt>${T(n)}</dt><dd><i style="width:${Math.round(Math.max(.12, Math.min(1, f(c))) * 100)}%"></i></dd>`).join('')}</dl><p class="sp">${T('超必殺')}<strong>${c.sup.name}</strong></p><p class="sp">${T('主場')}<span>${c.home}</span></p>`; i.classList.remove('in'); void i.offsetWidth; i.classList.add('in');
  for (const b of ui.querySelectorAll('.tile')) b.classList.toggle('look', b.dataset.k === k); const y = ui.querySelector('[data-ok]'); if (y) y.textContent = pk.m === 'net' && net.seat && net.seat.ready && sel.a === k ? T('選好了') : T('就選{0}', c.name);
}
const faces = {}; function face(cv, k, alt) { const id = k + alt; if (!faces[id]) { const c = faces[id] = G.mk(168, 168), x = c.getContext('2d'); x.translate(alt ? 90 : 78, 98); x.scale((alt ? -1 : 1) * 1.36, -1.36); G.drawHead(x, k, 'n', false, true); } const x = cv.getContext('2d'); x.clearRect(0, 0, 168, 168); x.drawImage(faces[id], 0, 0); }
const stN = () => T('場地：{0}', T((STG.find(q => q[0] === sel.st) || STG[0])[1]));
function pick(m, who) {
  who = who || 0; const two = m === 'two', nt = m === 'net', q = T(who ? (two ? '玩家二，選角色' : '選對手') : two ? '玩家一，選角色' : '選你的角色'), curK = who ? sel.b : sel.a; pk = { m, who };
  show('pick', `<header><h2>${q}</h2><div class="row"><button class="lnk" data-mv>${T('招式表')}</button><button class="lnk" data-back>${T(nt ? '離開房間' : '返回')}</button></div></header><div class="who ${who ? 'r' : ''}"></div>
  <footer><div class="seg">${nt ? '<span id="netline"></span>' : m === 'cpu' ? T('難度') + G.LEVELS.map((l, i) => `<button class="lnk ${sel.lv === i ? 'on' : ''}" data-lv="${i}">${l.name}</button>`).join('') : m === 'ladder' ? T('每個角色打贏爆燈擂台，就能點亮塔上一盞燈') : m === 'arcade' ? T('九個對手都在自己的主場等你，中途離開會記住進度') : m === 'train' && who ? T('木人可以站著、擋住、跳，或還手') : ''}</div><div class="row">${who && !nt ? `<button class="lnk" data-st>${stN()}</button>` : ''}${who ? '<button class="lnk" data-rnd>' + T('隨機') + '</button>' : ''}<button class="go" data-ok></button></div></footer>
  <div class="tiles">${K.map(k => `<button class="tile" data-k="${k}" ${k === curK ? 'data-first' : ''} aria-label="${T('{0}，{1}，{2}', G.CH[k].name, G.CH[k].animal, EL[k].name)}" style="--c:${EL[k].c};--d:${EL[k].deep}"><canvas width="168" height="168"></canvas><span>${G.CH[k].name}</span><u>${G.glyphHTML(k)}</u>${(m === 'arcade' ? road : prog)[k] ? '<i class="lit"></i>' : ''}${who && k === sel.a ? `<s>${T(two ? '玩家一' : '你')}</s>` : ''}</button>`).join('')}</div>`, 'pick');
  for (const b of ui.querySelectorAll('.tile')) { face(b.querySelector('canvas'), b.dataset.k, who); const see = () => { if (scr === 'pick') look(b.dataset.k); }; b.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') see(); }); b.addEventListener('focus', () => { if (!touch) see(); }); }
  on('[data-back]', () => who ? pick(m) : title()); on('[data-mv]', () => { const k = pvK || curK; moves(k, () => { pick(m, who); look(k); }); }); on('[data-lv]', b => { sel.lv = +b.dataset.lv; store.set('sel', sel); for (const q of ui.querySelectorAll('[data-lv]')) q.classList.toggle('on', q === b); });
  on('[data-st]', b => { sel.st = STG[(STG.findIndex(q => q[0] === sel.st) + 1) % STG.length][0]; store.set('sel', sel); b.textContent = stN(); });
  const choose = k => { if (nt) { sel.a = k; store.set('sel', sel); for (const b of ui.querySelectorAll('.tile')) b.classList.toggle('on', b.dataset.k === k); net.pick(k); look(k); ui.querySelector('[data-ok]').textContent = T('選好了'); return; } if (!who) { sel.a = k; store.set('sel', sel); if (m === 'ladder' || m === 'arcade') return ladderStart(m); return pick(m, 1); } sel.b = k; store.set('sel', sel); start(m, sel.a, sel.b); };
  // 手機：第一下先看，再點一下同一位（或按下面的鍵）才選定
  on('.tile', b => { const k = b.dataset.k; if (touch && pvK !== k) return look(k); choose(k); }); on('[data-rnd]', () => choose(K[Math.random() * K.length | 0])); on('[data-ok]', () => choose(pvK)); pvK = null; look(curK); if (nt) netLine(); focus();
}
// 闖關：爆燈擂台五場都在燈塔；十絕之路九場，一位一位去對手的主場
function ladderStart(m) {
  const o = K.filter(k => k !== sel.a); for (let i = o.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [o[i], o[j]] = [o[j], o[i]]; } const arc = m === 'arcade', run = arc && store.get('run', null);
  ladder = { m, o: arc ? o : o.slice(0, 5), i: 0, lv: arc ? [0, 0, 1, 1, 1, 2, 2, 2, 3] : [0, 1, 1, 2, 3] }; if (run && run.a === sel.a && Array.isArray(run.o) && run.o.length === 9 && run.o.every(k => K.includes(k) && k !== sel.a) && run.i > 0 && run.i < 9) { ladder.o = run.o; ladder.i = run.i; } ladderNext();
}
function ladderNext() { sel.b = ladder.o[ladder.i]; start(ladder.m, sel.a, sel.b, { lv: ladder.lv[ladder.i] }); }
function ladderWin() { // 回傳 [標題, 說明, 按鈕]
  const n = ladder.o.length, arc = ladder.m === 'arcade', home = ['title', '回首頁']; ladder.i++; if (arc) store.set('run', ladder.i < n ? { a: sel.a, o: ladder.o, i: ladder.i } : null); if (ladder.i < n) return [T('你贏了'), T('贏了 {0} 場，下一位是{1}。', `${ladder.i}/${n}`, NAME(ladder.o[ladder.i])) + (arc ? T('　') + T('場地：{0}', G.CH[ladder.o[ladder.i]].home) : ''), [['next', '下一場'], home]];
  const P = arc ? road : prog; if (!P[sel.a]) { P[sel.a] = 1; store.set(arc ? 'road' : 'lit', P); } CG.percent(litN() * 10); CG.happy(); for (const k of K) view.lit[k] = 2; return arc ? [T('十絕制霸'), T('九個主場都倒在{0}腳下。獸魄歸一。', NAME(sel.a)), [['pick', '換角色再來'], home]] : [T('五連勝'), T('燈籠全亮了，整座山都看見{0}了。你打完全部五場。', NAME(sel.a)), [['pick', '換角色再來'], home]];
}
// 贏的人說一句話
const say = w => { const c = G.CH[sim.f[w].key]; return `<blockquote style="--c:${EL[c.el].c}"><em>${c.title}${T('・')}${c.name}</em>${c.say}</blockquote>`; };
function result() {
  if (mode === 'net') return netResult();
  const w = sim.matchWinner, two = mode === 'two' || mode === 'watch'; let h, p, bs = [];
  if (w < 0) { h = T('平手'); p = T('兩邊同時倒下，再分一次高下。'); } else if (two) { h = T('{0}贏了', NAME(sim.f[w].key)); p = T('{0}拿下這一場。', tag ? tag[w] : ''); } else if (w === 0) { h = T('你贏了'); p = T('{0}站到了最後。', NAME(sim.f[0].key)); } else { h = T('輸了'); p = T('{0}這次比較快。', NAME(sim.f[1].key)); }
  const home = ['title', '回首頁'], lad = mode === 'ladder' || mode === 'arcade'; if (lad) { if (w === 0) [h, p, bs] = ladderWin(); else bs = [['next', '再挑戰一次'], home]; } else bs = [['again', '再打一場'], ['pick', '換角色'], home];
  p += T('　') + T('最長連段 {0} 下。', sim.stats.maxCombo); show('result', `<h2>${h}</h2>${w >= 0 ? say(w) : ''}<p>${p}</p><div class="menu">${bs.map(([k, n], i) => `<button data-r="${k}" ${i ? '' : 'data-first'}>${T(n)}</button>`).join('')}</div>`, 'res'); if (!store.get('met', 0)) store.set('met', 1);
  on('[data-r]', b => { const go = { again: () => start(mode, sel.a, sel.b), pick: () => pick(mode), title, next: ladderNext }[b.dataset.r]; CG.ad(go); }); focus();
}
function pause(v) { if (mode === 'net') return netMenu(v); if (scr !== 'fight' && !paused) return; if (!v) { paused = false; show('fight'); $('#train').hidden = mode !== 'train'; last = 0; return; } paused = true; show('pause', `<div class="box pausebox"><h2>${T('暫停')}</h2><div class="menu">${[['go', '繼續'], ['moves', '招式表'], ['again', '這場重來'], ['set', '設定'], ['pick', '換角色'], ['title', '回首頁']].map(([k, n], i) => `<button data-p="${k}" ${i ? '' : 'data-first'}>${T(n)}</button>`).join('')}</div></div>`, 'panel'); on('[data-p]', b => ({ go: () => pause(false), moves: () => moves(sim.f[0].key, () => pause(true)), set: () => settings(() => pause(true)), again: () => mode === 'ladder' || mode === 'arcade' ? ladderNext() : start(mode, sel.a, sel.b), pick: () => { const m = mode; paused = false; pick(m); }, title })[b.dataset.p]()); focus(); }
$('#pauseBtn').onclick = () => { $('#pauseBtn').blur(); pause(true); };
function moves(k, back) {
  const kb = s => `<kbd>${s}</kbd>`, base = k === 'base', c = G.CH[k], rows = base
    ? G.COMMON.map(([n, seq, d]) => `<div class="mv"><b>${n}</b><span class="in">${seq.map(q => /\d/.test(q) ? svg(q) : kb(q)).join('')}</span><p>${d}</p></div>`).join('') + (touch ? '' : `<div class="mv"><b>${T('鍵盤')}</b><span class="in"></span><p>${T('{0} 或方向鍵移動，', kb('WASD'))}${[['J', '輕手'], ['K', '輕腳'], ['U', '重手'], ['I', '重腳'], ['L', '必殺技'], ['O', '超必殺'], ['J+K', '摔']].map(([c, n]) => kb(c) + ' ' + T(n)).join(' ')}</p></div><div class="mv"><b>${T('手把')}</b><span class="in"></span><p>${T('X 輕手、A 輕腳、Y 重手、B 重腳、RB 必殺技、RT 超必殺、LB 摔（PlayStation 是 □、✕、△、○、R1、R2、L1）')}</p></div>`)
    : G.MOVES[k].map(m => `<div class="mv ${m.sup ? 'sup' : ''}"><b>${m.name}${m.sup ? `<small>${T('超必殺，獸魄要全滿')}</small>` : ''}</b><span class="in">${m.air ? `<em>${T('空中')}</em>` : ''}${[...m.m].map(n => svg(n)).join('')}${m.b.map(q => `<kbd>${q}</kbd>`).join(`<i>${T('或')}</i>`)}${touch ? '' : `<small>${T('或按 ')}${m.id === 's2' ? kb('↓') + kb('L') : m.id === 's3' ? kb('→') + kb('L') : m.id === 's4' ? kb('←') + kb('L') : m.sup ? kb('O') : kb('L')}</small>`}</span><p>${m.what}${T('。')}<span>${G.LANG === 'zh' ? '' : T('用法：')}${m.when}${T('。')}${m.heavy ? T('重：') + m.heavy + T('。') : ''}</span></p></div>`).join('');
  show('moves', `<header><div class="tabs">${K.map(q => `<button class="lnk ${q === k ? 'on' : ''}" data-q="${q}"><i style="color:${EL[q].c}">${G.glyphHTML(q)}</i>${G.CH[q].name}</button>`).join('')}<button class="lnk ${base ? 'on' : ''}" data-q="base">${T('基本動作')}</button></div><button class="lnk" data-back data-first>${T('關閉')}</button></header><div class="list" style="--c:${base ? '#ffd45e' : EL[k].c}">${rows}</div><footer>${T('方向是面向右邊時的轉法，面向左邊就左右相反。')} ${touch ? T('搖桿轉完馬上按攻擊鍵。') : ''}</footer>`, 'mvs'); on('[data-back]', back); on('[data-q]', b => moves(b.dataset.q, back)); focus();
}
function settings(back) { show('set', `<div class="box"><h2>${T('設定')}</h2><div class="set">${[['sfx', '音效'], ['mus', '音樂'], ['shake', '畫面震動'], ['flash', '閃白']].map(([k, n]) => `<label for="s-${k}">${T(n)}</label><input type="range" id="s-${k}" min="0" max="1" step=".1" value="${set[k]}">`).join('')}<span>${T('語言')}</span><div class="row">${[['en', 'English'], ['zh', '中文']].map(([k, n]) => `<button class="lnk ${G.LANG === k ? 'on' : ''}" data-l="${k}">${n}</button>`).join('')}</div></div><div class="row"><button class="go" data-back data-first>${T('好了')}</button><button class="lnk" data-pv>${T('隱私說明')}</button></div></div>`, 'panel'); on('[data-l]', b => { lang(b.dataset.l); settings(back); }); on('[data-pv]', () => privacy(() => settings(back))); for (const k of ['sfx', 'mus', 'shake', 'flash']) $('#s-' + k).oninput = e => { set[k] = +e.target.value; au.setVol(set.sfx, set.mus); view.o.shake = set.shake; view.o.flash = G.settingsFlash = set.flash; store.set('set', set); if (k === 'sfx') au.ui('move'); }; on('[data-back]', back); focus(); }
// 隱私說明：玩這款遊戲會送出、留下什麼
const PRIV = { zh: [['存在你這裡的', '設定、點亮的燈和選過的角色，存在這台裝置的瀏覽器裡。在 CrazyGames 登入時，會存進你的 CrazyGames 帳號。'], ['連線對戰時送出的', '房間代碼、你按的鍵、你選的角色，經由 Cloudflare 上的房間伺服器轉給朋友。登入 CrazyGames 時，朋友會看到你的使用者名稱。伺服器會看你的網路位址（IP）來擋掉亂連的人，但不會記下來。房間關了，資料就刪掉。'], ['直接連線', '兩台裝置會盡量直接連線，這樣比較快，朋友的裝置就看得到你的 IP。找路時會用到 Cloudflare 和 Google 的公開伺服器。不想這樣，可以在「連線對戰」勾選不讓對方看到。'], ['沒有的東西', '沒有聊天、沒有註冊、遊戲自己不追蹤你。在 CrazyGames 上，廣告和統計由 CrazyGames 處理，看他們的隱私權政策。有問題可以用 CrazyGames 遊戲頁的意見回饋。']],
  en: [['Kept on your side', 'Your settings, lit lanterns and last fighter are saved in this browser. If you are logged in to CrazyGames, they are saved to your CrazyGames account.'], ['Sent when you play online', 'The room code, the buttons you press and the fighter you pick go to your friend through a room server at Cloudflare. If you are logged in to CrazyGames, your friend sees your username. The server checks your IP address to block abuse but does not store it. Room data is deleted when the room closes.'], ['Direct connection', 'The two devices connect directly when they can, because it is faster. Your friend\'s device can then see your IP address. Public servers from Cloudflare and Google help the devices find each other. You can turn this off under Play Online.'], ['What we don\'t do', 'No chat, no sign-up and no tracking by the game itself. On CrazyGames, ads and statistics are handled by CrazyGames under their own privacy policy. Questions? Use the feedback button on the CrazyGames game page.']] };
function privacy(back) { show('priv', `<div class="box priv"><h2>${T('隱私說明')}</h2><div class="list">${PRIV[G.LANG].map(([h, p]) => `<h3>${h}</h3><p>${p}</p>`).join('')}</div><button class="go" data-back data-first>${T('關閉')}</button></div>`, 'panel'); on('[data-back]', back); focus(); }
function focus() { if (items[cur] && !touch) items[cur].focus({ preventScroll: true }); }
function key(c) {
  if (scr === 'fight') { if (c === 'Escape' || c === 'KeyP') pause(true); return; } if (c === 'Escape') { if (scr === 'pause') return pause(false); const b = ui.querySelector('[data-back]'); if (b) b.click(); return; }
  const d = { ArrowDown: 1, ArrowRight: 1, KeyS: 1, KeyD: 1, ArrowUp: -1, ArrowLeft: -1, KeyW: -1, KeyA: -1 }[c]; const ae = document.activeElement; if (ae && ae.type === 'range') return;
  if (d && items.length) { const i = items.indexOf(ae); cur = ((i < 0 ? cur : i + d) + items.length) % items.length; items[cur].focus(); au.ui('move'); } else if (['KeyJ', 'KeyF', 'Space'].includes(c) && items.includes(ae)) { ae.click(); }
}
let padPrev = 0; function padMenu() { const m = padNow[0] | padNow[1], p = m & ~padPrev; padPrev = m; const st = [...(navigator.getGamepads ? navigator.getGamepads() : [])].some(q => q && q.buttons[9] && q.buttons[9].pressed); if (st && !padMenu.s) { if (scr === 'fight') pause(true); else if (scr === 'pause') pause(false); } padMenu.s = st; if (scr === 'fight' || !p) return; if (p & (B.D | B.R)) key('ArrowDown'); if (p & (B.U | B.L)) key('ArrowUp'); if (p & (B.LK | B.LP)) { const a = document.activeElement; if (items.includes(a)) a.click(); } if (p & B.HK) key('Escape'); }
// ---------- 連線對戰 ----------
let net = null, sent = false, pal = '', nover = null, holdT = 0, lostT = 0, noteT = 0, note = '', barT = 0, barS = '', msgS = '';
const superKey = () => touch || net.go && net.go.motion ? 'm236236' : 'O', roomLink = () => CG.link(net.code) || location.origin + location.pathname + '?r=' + net.code;
function leaveRoom() { if (net && net.code) net.leave(); CG.room(null); }
function netOpen() { if (!net) { let mem = null; try { mem = sessionStorage; } catch (e) {} net = new G.Net(onNet, { mem, rtc: /[?&]relay/.test(location.search) || set.hideIp ? false : undefined, lane: /[?&]nolane/.test(location.search) ? null : undefined, host: G.HOSTMAP[new URLSearchParams(location.search).get('host')] }); net.isAway = () => document.hidden || !$('#turn').hidden; } net.touch = touch; return net; }
function netAway() { if (net && net.code) net.away(net.isAway()); }
function netHome(err) {
  leaveRoom(); if (mode === 'net') demo();
  show('net', `<div class="box netbox"><h2>${T('連線對戰')}</h2><p class="${err ? 'err' : ''}">${T(err || '兩個人各用一台，手機或電腦都可以。不用註冊。')}</p><div class="menu"><button data-n="new" data-first>${T('開房間')}<small>${T('把連結傳給朋友')}</small></button></div><form class="join"><label for="code">${T('有代碼？')}</label><input id="code" type="text" maxlength="5" autocomplete="off" autocapitalize="characters" spellcheck="false" enterkeyhint="go" placeholder="${T('四個字')}"><button class="lnk">${T('加入')}</button></form><p class="dim">${T('兩台會盡量直接連線，這樣比較快。朋友的裝置會看到你的網路位址（IP）。')}</p><label class="ck"><input type="checkbox" id="hide" ${set.hideIp ? 'checked' : ''}>${T('不讓對方看到我的 IP（會慢一點）')}</label><div class="row"><button class="lnk" data-back>${T('返回')}</button><button class="lnk" data-pv>${T('隱私說明')}</button></div></div>`, 'panel');
  $('#hide').onchange = e => { set.hideIp = e.target.checked; store.set('set', set); if (net) { net.close(); net = null; } }; on('[data-pv]', () => privacy(() => netHome()));
  on('[data-n]', () => netOpen().create()); on('[data-back]', title); $('.join').onsubmit = e => { e.preventDefault(); const c = $('#code').value.toUpperCase().replace(/[^A-Z0-9]/g, ''); $('#code').blur(); if (c.length === 4 || c.length === 5 && c[0] === 'X') netOpen().join(c); else { const p = $('.netbox p'); p.textContent = T('代碼是四個英文字母或數字。'); p.className = 'err'; } }; focus();
}
function netWait(h, p) { show('net', `<div class="box netbox"><h2>${h}</h2><p>${p}</p><button class="lnk" data-back data-first>${T('取消')}</button></div>`, 'panel'); on('[data-back]', () => { net.close(); title(); }); focus(); }
function netRoom() {
  show('net', `<div class="box netbox"><h2>${T('等朋友進來')}</h2><p>${T('房間代碼')}</p><b class="code">${net.code}</b><div class="menu"><button data-sh data-first>${T(touch && navigator.share && !CG.on ? '傳連結給朋友' : '複製連結')}<small>${T('朋友點開就會進來')}</small></button></div><p class="dim">${CG.ready ? T('也可以按 CrazyGames 的邀請鍵找朋友。') + ' ' : ''}${T('可以先切去別的 App 傳訊息，房間會留十分鐘。')}</p><button class="lnk" data-back>${T('關掉房間')}</button></div>`, 'panel');
  on('[data-sh]', netShare); on('[data-back]', title); focus();
}
async function netShare(b) {
  const url = roomLink(), s = b.querySelector('small') || b; if (touch && navigator.share && !CG.on) { try { await navigator.share({ title: G.TITLE[G.LANG], text: T('來打一場！房間代碼 {0}', net.code), url }); return; } catch (e) { if (e && e.name === 'AbortError') return; } }
  try { await navigator.clipboard.writeText(url); s.textContent = T('複製好了，貼給朋友'); } catch (e) { s.className = 'url'; s.textContent = url; }
}
const pct = q => `<i class="bars q${q.q}"><u></u><u></u><u></u></i>`;
function netLine() { // 選角和結束畫面底下那一行
  const e = $('#netline'); if (!e || !net.st) return; const p = net.peer, me = net.seat, q = net.quality(); let t;
  if (!p) t = '朋友離開了。'; else if (!net.up) t = '連線斷了，正在接回去…'; else if (!p.on) t = '朋友暫時離線，先等一下。'; else if (me && me.ready && p.ready) t = '開打！'; else if (scr === 'result') t = me && me.ready ? '等朋友按再打一場…' : p.ready ? '朋友想再打一場！' : ''; else t = me && me.ready ? '你選好了，等朋友選。' : p.ready ? '朋友選好了，換你。' : p.away ? '朋友切出去了，先等一下。' : '兩邊都選好就開打。';
  const rule = scr === 'pick' && p ? (me && me.touch || p.touch ? '有人用手機，這場招式都要用轉的。' : '兩邊都用鍵盤或手把，可以用一鍵必殺技。') : ''; e.innerHTML = `${p && p.on ? pct(q) + (q.ms ? `<small>${T('{0} 毫秒', q.ms)}</small> ` : '') : ''}<b>${T(t)}</b> ${rule && T(rule)}${p ? '' : `<button class="lnk" data-sh>${T('再傳一次連結')}</button>`}`; const b = e.querySelector('[data-sh]'); if (b) b.onclick = () => { au.ui('ok'); netRoom(); };
}
function onNet(t, m) {
  if (t === 'room' || t === 'state') { CG.room(net.code, !net.peer); if (t === 'state' && net.peer && !sent) { sent = true; if (CG.name) net.json({ t: 'sig', k: 'name', s: CG.name }); } if (!net.peer) { sent = false; pal = ''; } } else if (t === 'name') { pal = m; if (mode === 'net' && tag) tag[1 - net.me] = m; return; } else if (t === 'error') CG.room(null);
  if (t === 'status') { if (mode === 'net' && net.roll) return; if (m === 'connect') netWait(T('連線中'), T('正在找對戰伺服器…')); else if (m === 'wake') netWait(T('改用備用伺服器'), T('它要先醒來。通常等十幾秒，最久一分鐘，之後就很快。')); else netLine(); }
  else if (t === 'room') { try { history.replaceState(null, '', location.pathname); } catch (e) {} nover = null; if (m.back && net.roll) return; if (scr === 'net' && !m.back && m.me === 0) netRoom(); }
  else if (t === 'state') { const rk = !net.peer + net.st.wins.join(); if (scr === 'result' && mode === 'net' && rk !== resK) netResult(); const p = net.peer; if (!net.peer && scr === 'pick' && pk && pk.m === 'net') netRoom(); else if (scr === 'net' && m.phase === 'lobby') { if (p) { au.ui('ok'); pick('net'); } else netRoom(); } else netLine(); }
  else if (t === 'go') netStart(m);
  else if (t === 'over') { nover = m; endT = 0; netResult(); }
  else if (t === 'on') { holdT = performance.now() + 1300; last = 0; }
  else if (t === 'error') netHome(m);
}
function netStart(m) {
  endPick(); mode = 'net'; sim = net.roll.sim; ais = [null, null]; { const W = net.st ? net.st.wins : [0, 0]; view.setStage(sim.f[1 - (W[0] + W[1]) % 2].key); } view.reset(); acc = 0; slow = 0; endT = 0; paused = false; nover = null; holdT = lostT = 0; tag = [CG.name || T('你'), pal || T('朋友')]; if (net.me) tag.reverse(); coach = null; $('#coach').hidden = true; view.keep = null; CG.context({ mode: 'online', you: sel.a }); au.music('fight'); demoQ = []; demoT = 0; $('#train').hidden = true; hintT = touch ? 420 : 900; pulse.clear(); view.msg({ txt: T('你 ▼'), x: net.me ? 190 : -190, y: 300, col: '#ffd45e', s: 44, life: 170 }); note = m.re ? T('兩邊畫面對不上，這一場重打') : ''; noteT = performance.now() + 2600; show('fight');
}
function netMenu(v) { if (!v) { show('fight'); return; } if (scr !== 'fight') return; show('pause', `<div class="box pausebox"><h2>${T('選單')}</h2><p>${T('連線對戰不會暫停，朋友還在打。')}</p><div class="menu"><button data-p="go" data-first>${T('繼續打')}</button><button data-p="out">${T('離開，這場算輸')}</button></div></div>`, 'panel'); on('[data-p]', b => b.dataset.p === 'go' ? netMenu(false) : title()); focus(); }
function netRun(dt, now) {
  const r = net.roll; if (r.dead) return; if (now < holdT) { r.wait(); acc = 0; return; }
  acc += dt * r.rate() * (sim.phase === 'ko' && sim.pt < 60 ? .34 : 1); let n = 0;
  while (acc >= 1000 / 60 && n < 5) { acc -= 1000 / 60; n++; if (!r.ready()) { r.wait(); acc = 0; if (!lostT) lostT = now; break; } lostT = 0; netTick(r); if (r.dead || scr === 'pick') return; } if (n === 5) acc = 0; if (r.bad) net.desync();
}
function netTick(r) {
  tm = touch ? padTick() : 0; const a = scr === 'fight' ? human(0) : 0; for (const [k, v] of pulse) v <= 1 ? pulse.delete(k) : pulse.set(k, v - 1);
  const ev = r.tick(a); if (r.bad) return net.desync(); sim.events = ev; for (const e of ev) au.ev(e, sim); view.tick(sim); sim.events = []; if (hintT > 0 && --hintT === 0) hint();
  if (r.over) { net.end(sim.matchWinner); if (scr !== 'result' && ++endT === 100) netResult(); }
}
function netHud() { // 右上角的連線狀況，和卡住時的說明
  const now = performance.now(), e = $('#netmsg'), b = $('#pauseBtn'), live = scr === 'fight' || scr === 'pause', p = net.peer, r = net.roll; let t = '';
  if (live && r && !r.over) { const left = s => Math.max(0, Math.ceil(30 - (now - s) / 1000)); const off = net.via ? (p && p.away ? 'away' : '') : !net.up ? 'me' : !p || !p.on ? 'off' : p.away ? 'away' : ''; if (off !== netHud.off) { netHud.off = off; netHud.t = now; }
    if (off === 'me') t = T('你的連線斷了，正在接回去（{0} 秒）', left(netHud.t)); else if (off === 'off') t = T('朋友斷線了，再等 {0} 秒', left(netHud.t)); else if (off === 'away') t = T('朋友切出去了，再等 {0} 秒', left(netHud.t)); else if (now < holdT) t = T('準備，繼續打！'); else if (lostT && now - lostT > 350) t = T('網路卡住了，等一下…'); else if (now < noteT) t = note; }
  if (t !== msgS) { msgS = t; e.textContent = t; e.hidden = !t; } if (live && now - barT > 500) { barT = now; const q = net.quality(), s = `${T('選單')}　${pct(q)}${T(['斷線', '偏慢', '普通', '順'][q.q])}${q.ms ? ' ' + q.ms : ''}`; if (s !== barS) { barS = s; b.innerHTML = s; } }
}
let resK = '';
function netResult() { resK = !net.peer + (net.st ? net.st.wins.join() : '');
  if (net.roll) net.roll.told = true; const me = net.me, w = nover ? nover.w : sim.matchWinner, W = net.st ? net.st.wins : [0, 0], y = nover && nover.why, h = T(y === 'desync' ? '這場不算' : w < 0 ? '平手' : w === me ? '你贏了' : '輸了');
  const why = T(y === 'quit' ? '朋友離開了。' : y === 'timeout' ? (w === me ? '朋友太久沒回來，這場算你贏。' : w < 0 ? '兩邊都離開太久了。' : '離開太久，這場算朋友贏。') : y === 'lost' ? (w === me ? '朋友重新打開了網頁，這場算你贏。' : '') : y === 'desync' ? '兩邊畫面一直對不上。兩個人都重新整理網頁再試。' : w < 0 ? '兩邊同時倒下。' : '{0}站到了最後。', w < 0 ? '' : NAME(sim.f[w].key));
  show('result', `<h2>${h}</h2>${w >= 0 && y !== 'desync' ? say(w) : ''}<p>${why}${W[0] + W[1] ? T('　') + T('目前 {0} 比 {1}。', W[me], W[1 - me]) : ''}</p><p><span id="netline"></span></p><div class="menu">${net.peer ? `<button data-r="again" data-first>${T('再打一場')}</button><button data-r="pick">${T('換角色')}</button>` : ''}<button data-r="out" ${net.peer ? '' : 'data-first'}>${T('離開房間')}</button></div>`, 'res'); netLine();
  on('[data-r]', b => { const k = b.dataset.r; if (k === 'again') { net.pick(sel.a); b.classList.add('on'); } else if (k === 'pick') { net.pick(null); pick('net'); } else title(); }); focus();
}
setInterval(() => { if (net && net.st && (scr === 'pick' && pk && pk.m === 'net')) netLine(); }, 1000);
// ---------- 開始 ----------
if (document.fonts && document.fonts.load) { const t = G.LANG === 'zh' ? G.TITLE.zh + K.map(k => NAME(k) + EL[k].name + G.CH[k].sup.name + G.CH[k].animal + G.CH[k].style + G.CH[k].title + G.CH[k].home).join('') + '第一二三四五六七回合開打時間到連擊傷害反擊硬扛拆摔放電反射燈獸魄解放爆還沒滿主場練你電腦輕鬆普通困難魔王玩家木人・！' : 'ABCabc123!'; document.fonts.load(`900 40px ${G.FONT}`, t).catch(() => {}); }
touch = COARSE; document.body.classList.toggle('touch', touch); $('#load').classList.add('off'); setTimeout(() => $('#load').remove(), 400); layout(); requestAnimationFrame(loop);
{ // 從哪裡開始：朋友的邀請直接進房間；CrazyGames 要馬上連線就開房間；第一次來的人直接開打，邊打邊教；其他人看首頁
  const good = c => c && /^x?[a-z0-9]{4}$/i.test(c) ? c.toUpperCase() : '', inv = CG.invite, c = good(inv && inv.room) || good(Q.get('r')), net1 = G.netOK && !CG.offline; if (!CG.on || c || seen || !hello()) title(); if (net1) { if (c) netOpen().join(c); else if (CG.instant) netOpen().create(); else if (!coach) netOpen().resume(); }
  CG.on2('join', q => { const k = good(q.room); if (!k || !net1) return; if (net && net.code === k) return; leaveRoom(); netOpen().join(k); }); CG.on2('user', () => { if (tag && mode !== 'demo' && mode !== 'watch' && mode !== 'two' && CG.name) tag[mode === 'net' ? net.me : 0] = CG.name; sent = false; });
  CG.percent(litN() * 10);
}
if (/[?&]debug/.test(location.search)) { // 網址加 ?debug：左下角顯示幀數、每格畫多久、錯誤
  const d = document.createElement('pre'); d.style.cssText = 'position:fixed;left:4px;bottom:4px;z-index:99;margin:0;padding:4px 8px;background:#000c;color:#8f8;font:12px/1.4 monospace;white-space:pre-wrap;max-width:60vw;pointer-events:none'; document.body.append(d); const er = []; let n = 0, t0 = performance.now(), cost = 0, worst = 0, lp = t0;
  addEventListener('error', e => er.push(e.message + ' ' + (e.filename || '').split('/').pop() + ':' + e.lineno)); addEventListener('unhandledrejection', e => er.push('' + e.reason)); const ce = console.error; console.error = (...a) => { er.push(a.join(' ')); ce(...a); };
  const D = view.draw.bind(view); view.draw = (...a) => { const t = performance.now(); D(...a); cost += performance.now() - t; }; const f = () => { requestAnimationFrame(f); const t = performance.now(); n++; worst = Math.max(worst, t - lp); lp = t; if (t - t0 > 1000) { const r = net && net.roll; d.textContent = `${Math.round(n * 1000 / (t - t0))} 幀 每格畫 ${(cost / n).toFixed(1)}ms 最久 ${worst | 0}ms 畫質 ${cv.width}x${cv.height} 視窗 ${innerWidth}x${innerHeight}@${devicePixelRatio}${r ? `\n第 ${r.n} 格 ${['經房間伺服器', '直連', '快車道'][net.via]} 來回 ${r.rtt | 0} 抖 ${r.jit | 0} 晚 ${r.delay} 格 倒回 ${r.stat.roll} 次 最多 ${r.stat.max} 停等 ${r.stat.stall} 核對 ${r.same} ${r.bad ? '對不上' : ''}` : ''}${er.length ? '\n' + er.slice(-4).join('\n') : ''}`; n = 0; cost = worst = 0; t0 = t; } }; f();
}
window.__game = { get sim() { return sim; }, view, start, get scr() { return scr; }, stick, get touch() { return touch; }, get paused() { return paused; }, get net() { return net; }, get mode() { return mode; }, get preview() { return pv; }, get q() { return [qNow, qk, view.fx.low]; } };
});

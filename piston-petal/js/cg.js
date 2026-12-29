// CrazyGames 的 SDK 包一層。不在他們網站上、載不到、或被擋掉的時候，遊戲照常玩，只是沒有廣告和雲端存檔。
(function (root) {
const G = root.G = root.G || {}, SRC = 'https://sdk.crazygames.com/crazygames-sdk-v3.js', KEY = 'pp.save';
const host = root.location ? location.hostname : '', q = root.location ? new URLSearchParams(location.search) : new Map();
const want = q.has('sdk') || host && !/(^|\.)vercel\.app$|^localhost$|^127\.|^\[?::1/.test(host); // 自己的網站不用載
let S = null, live = false, playing = false, lastAd = 0, fights = 0, busy = false; const waits = [];
const safe = fn => { try { const r = fn(); if (r && r.catch) r.catch(() => {}); return r; } catch (e) { return undefined; } };
const local = { get() { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } }, set(v) { try { localStorage.setItem(KEY, JSON.stringify(v)); } catch (e) {} } };
let mem = local.get();
const C = G.cg = {
  get on() { return live; }, get busy() { return busy; }, muted: false, locale: null, onMute: null,
  // 載入 SDK：最多等 ms 毫秒就先開始遊戲，晚到的照樣接上
  boot(ms) {
    if (!want) return Promise.resolve(false); let done; const p = new Promise(ok => done = ok), t = setTimeout(() => done(false), ms || 2500), s = document.createElement('script'); s.src = SRC; s.async = true; s.onerror = () => { clearTimeout(t); done(false); };
    s.onload = async () => { try { S = root.CrazyGames.SDK; await S.init(); if (S.environment === 'disabled') { S = null; return done(false); } live = true; safe(() => S.game.loadingStart()); safe(() => { C.locale = S.user.systemInfo.locale; }); safe(() => { const f = v => { C.muted = !!(v && v.muteAudio); if (C.onMute) C.onMute(C.muted); }; f(S.game.settings); S.game.addSettingsChangeListener(f); });
      safe(() => { const v = S.data.getItem(KEY); if (v) { mem = Object.assign(mem, JSON.parse(v)); if (C.onData) C.onData(mem); } }); if (C.ready) safe(() => S.game.loadingStop()); if (playing) safe(() => S.game.gameplayStart()); clearTimeout(t); done(true); for (const f of waits) f(); } catch (e) { S = null; live = false; clearTimeout(t); done(false); } };
    document.head.appendChild(s); return p;
  },
  loaded() { C.ready = true; if (live) safe(() => S.game.loadingStop()); },
  play() { if (playing) return; playing = true; if (live) safe(() => S.game.gameplayStart()); },
  stop() { if (!playing) return; playing = false; if (live) safe(() => S.game.gameplayStop()); },
  happy() { if (live) safe(() => S.game.happytime()); },
  get(k, d) { return mem[k] === undefined ? d : mem[k]; },
  set(k, v) { mem[k] = v; local.set(mem); if (live) safe(() => S.data.setItem(KEY, JSON.stringify(mem))); },
  fought() { fights++; },
  // 兩場比賽之間的廣告：打滿兩場、離上一支至少三分鐘才問；不管有沒有播，最後一定會呼叫 next
  between(next, on) {
    if (!live || busy || fights < 2 || Date.now() - lastAd < 180000) return next(); busy = true; let end = false; const fin = () => { if (end) return; end = true; busy = false; clearTimeout(t); if (on) on(false); next(); }, t = setTimeout(fin, 90000);
    if (on) on('wait'); try { S.ad.requestAd('midgame', { adStarted: () => { lastAd = Date.now(); fights = 0; clearTimeout(t); if (on) on('play'); }, adFinished: fin, adError: fin }); } catch (e) { fin(); }
  }
};
if (typeof module !== 'undefined') module.exports = G;
})(typeof globalThis !== 'undefined' ? globalThis : this);

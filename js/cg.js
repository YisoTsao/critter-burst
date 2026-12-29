// CrazyGames 的接口。只有他們的版本（build.sh crazygames）會載入他們的 SDK；沒有 SDK 時全部什麼都不做，遊戲照常玩。
// 文件：docs.crazygames.com（SDK v3）
(function (root) {
const G = root.G = root.G || {}, on = !!root.CG_BUILD; let S = null, playing = false, room = '', adOn = false; const cbs = { settings: [], join: [], user: [] };
const safe = f => { if (!S) return null; try { return f(S); } catch (e) { return null; } };
const C = G.CG = {
  on, get ready() { return !!S; }, name: '',
  // 等 SDK 準備好再開始；最多等 wait 毫秒，等不到就先開遊戲，SDK 晚到再接上
  boot(run, wait) {
    if (!on) return run(); let ran = false; const go = () => { if (!ran) { ran = true; run(); } }, sdk = root.CrazyGames && root.CrazyGames.SDK; if (!sdk || location.protocol === 'file:') return go(); setTimeout(go, wait || 3000);
    let p; try { p = sdk.init(); } catch (e) { return go(); }
    Promise.resolve(p).then(async () => { if (!['crazygames', 'local'].includes(sdk.environment)) return go(); S = sdk; safe(s => s.game.loadingStart()); safe(s => s.game.addSettingsChangeListener(() => cbs.settings.forEach(f => f()))); safe(s => s.game.addJoinRoomListener(q => cbs.join.forEach(f => f(q || {}))));
      try { if (S.user.isUserAccountAvailable) { const who = u => { C.name = G.cleanName(u && u.username); cbs.user.forEach(f => f()); }; S.user.addAuthListener(who); const u = await Promise.race([S.user.getUser(), new Promise(r => setTimeout(r, 1200))]); if (u) who(u); else if (u === undefined) S.user.getUser().then(q => q && who(q)).catch(() => {}); } } catch (e) {}
      const late = ran; go(); safe(s => s.game.loadingStop()); if (late) { cbs.settings.forEach(f => f()); if (playing) safe(s => s.game.gameplayStart()); } }).catch(go);
  },
  on2(t, f) { cbs[t].push(f); },
  get locale() { return safe(s => s.user.systemInfo.locale) || ''; }, get device() { return safe(s => s.user.systemInfo.device.type) || ''; },
  get mute() { return adOn || !!safe(s => s.game.settings.muteAudio); }, get offline() { return !!safe(s => s.game.isOfflineMode); },
  get invite() { return safe(s => s.game.inviteParams); }, get instant() { return !!safe(s => s.game.isInstantMultiplayer); },
  // 正在打就是 start，選單、暫停、結果都是 stop
  play(v) { if (v === playing) return; playing = v; safe(s => v ? s.game.gameplayStart() : s.game.gameplayStop()); },
  happy() { safe(s => s.game.happytime()); }, percent(n) { safe(s => s.game.reportGameCompletedPercentage(n)); },
  context(o) { safe(s => o ? s.game.setGameContext(o) : s.game.clearGameContext()); },
  // 房間：朋友可以從他們的介面加入或被邀請
  room(code, open) { if (!code) { if (room) { room = ''; safe(s => s.game.leftRoom()); } return; } const k = code + open; if (k === room) return; room = k; safe(s => s.game.updateRoom({ roomId: code, isJoinable: !!open, inviteParams: { room: code } })); },
  link(code) { return safe(s => s.game.inviteLink({ room: code })); },
  // 兩場之間的廣告。廣告期間靜音、蓋住畫面；沒有廣告、被擋、出錯都直接繼續
  ad(next) {
    if (!S || adOn) return next(); let done = false, t = 0; const mask = document.createElement('div'); mask.className = 'admask'; const end = () => { if (done) return; done = true; clearTimeout(t); adOn = false; mask.remove(); cbs.settings.forEach(f => f()); next(); };
    document.body.append(mask); t = setTimeout(end, 6000); try { S.ad.requestAd('midgame', { adStarted: () => { clearTimeout(t); if (done) return; adOn = true; cbs.settings.forEach(f => f()); }, adFinished: end, adError: end }); } catch (e) { end(); }
  },
  // 存檔：登入的人換一台裝置也在；沒有就存在這台瀏覽器
  get(k) { const v = safe(s => s.data.getItem(k)); if (v != null) return v; try { return localStorage.getItem(k); } catch (e) { return null; } },
  set(k, v) { if (S) try { S.data.setItem(k, v); return; } catch (e) {} try { localStorage.setItem(k, v); } catch (e) {} }
};
// 名字只收 CrazyGames 的格式，別的都不顯示（對方送來的也要過這一關）
G.cleanName = s => typeof s === 'string' && /^[A-Za-z0-9._]{3,24}$/.test(s) ? s : '';
if (typeof module !== 'undefined') module.exports = G;
})(typeof globalThis !== 'undefined' ? globalThis : this);

// 遊戲的名字只寫在這裡，英文和中文各一個。改名：改這兩行，再跑一次 build.sh（網頁標題）和 test/cover.js（封面、影片）。
(function (root) { root.GAME_NAME = 'Brawl in Bloom'; root.GAME_NAME_ZH = '拳花繚亂';
root.gameName = () => root.G && root.G.lang === 'zh' ? root.GAME_NAME_ZH : root.GAME_NAME; if (typeof module !== 'undefined') module.exports = root.GAME_NAME; })(typeof globalThis !== 'undefined' ? globalThis : this);

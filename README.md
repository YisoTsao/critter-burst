# 這個 repo 放兩款遊戲

| | 爆燈擂台 Critter Burst | 精緻角色版（暫名 Piston Petal） |
|---|---|---|
| 檔案 | 最外層：`index.html`、`style.css`、`js/`，連線用 `worker/`、`server/` | 全部在 [`piston-petal/`](piston-petal/README.md) |
| Vercel 專案 | critter-burst | piston-petal |
| 網址 | https://critter-burst.vercel.app | https://piston-petal.vercel.app |
| 測試 | 最外層 `npm test` | 在 `piston-petal/` 裡 `npm test` |

- 兩邊不共用任何檔案。`piston-petal/js/` 裡的 sim.js、view.js 這些是複製過去的，改哪一份就只影響哪一款；想兩邊都改，要各改一次。
- 推到 main 會自動上線，而且只部署有改到的那一款。每次部署前 Vercel 會跑該款自己的 `ignore.sh`，檔案沒變就跳過（部署清單上會顯示 Canceled，是正常的）。新分支第一次推的時候，兩款都會各做一份預覽。
- 以後各自上架時，各自打包：爆燈擂台在最外層跑 `sh build.sh`，精緻角色版在 `piston-petal/` 裡跑 `sh build.sh`，再把各自的 `dist/` 壓成 zip。

以下是爆燈擂台的說明。

---

# Critter Burst（爆燈擂台）

五隻動物、五種元素的 2D 格鬥遊戲。橘貓用火、月兔用光、黑熊用氣、黑狐用閃、公雞用電。純 Canvas 2D，不用任何遊戲引擎或圖檔，角色、特效和聲音都是程式畫的。

網址：https://critter-burst.vercel.app （不用登入，手機要橫著玩）

## 和朋友連線對打

1. 首頁按「連線對戰」，再按「開房間」，把連結傳給朋友。
2. 朋友點連結就進來了。不用連結也行，請朋友按「連線對戰」輸入四碼代碼。
3. 兩邊選好角色就開打。打完按「再打一場」。

- 房間隨時開得起來，從台灣實測約 1 秒連上，不用等伺服器醒。
- 只要有一邊用手機，這一場兩邊的招式都要用轉的，鍵盤的一鍵特殊技和一鍵爆燈會關掉。兩邊都用鍵盤或手把時，一鍵照常能用。手機的轉招判定本來就比較寬。
- 有人斷線、切出去或把手機轉直，另一邊會等 30 秒（一場累計 90 秒），回來就接著打，不回來算棄權。
- 連線對戰不會暫停。

## 在自己的電腦開

在這個資料夾裡執行 `npm start`（需要 Python 3），再開 http://localhost:8080 。要在自己電腦試連線，另外開一個視窗先裝 `npm i miniflare@4`，再執行 `node worker/dev.js`。

## 操作

| | 鍵盤 | 手把 | 手機 |
|---|---|---|---|
| 移動、跳、蹲 | WASD 或方向鍵 | 左搖桿 | 左邊搖桿 |
| 輕、重、摔 | J、K、U | X、Y、B | 右邊三顆鍵 |
| 特殊技 | L（配 ↓ 或 →），或轉招 | A，或轉招 | 只能轉招 |
| 爆燈（大招） | I，或轉招 | R1，或轉招 | 只能轉招 |

手機只能橫著玩。直拿會蓋住畫面並自動暫停；手機鎖定直向時，可以按「改用橫向畫面」讓畫面轉 90 度。

轉招（面向右邊時）：↓↘→、→↓↘、↓↙←、大招 ↓↘→↓↘→，最後按輕或重。空中招是跳起來後 ↓↘→。

## 招式表

| 焦糖（火） | 小望（光） | 阿岳（氣） | 小朔（閃） | 雷咕（電） |
|---|---|---|---|---|
| ![焦糖](docs/moves-fire.jpg) | ![小望](docs/moves-light.jpg) | ![阿岳](docs/moves-qi.jpg) | ![小朔](docs/moves-flash.jpg) | ![雷咕](docs/moves-volt.jpg) |

## 檔案

- `js/sim.js` 對打規則和所有數值，每秒 60 格，不碰畫面。搓招的寬鬆度在 `G.MOTION`
- `js/moves.js` 招式表的文字和按法，遊戲、測試和圖片都讀這份
- `js/pad.js` 虛擬搖桿怎麼判斷八個方向
- `js/ai.js` 電腦對手，四種難度
- `js/rig.js` 角色骨架和動作、`js/fx.js` 粒子和元素、`js/stage.js` 背景、`js/view.js` 鏡頭、大招特寫、血條
- `js/audio.js` 用程式合成的音效和音樂
- `js/main.js` 輸入、觸控板、選單、練習場、橫式限制、連線對戰的畫面
- `js/roll.js` 連線同步：只傳按鍵，猜錯就退回去重算
- `js/net.js` 房間、斷線接回、三條路怎麼挑
- `worker/` 房間伺服器（Cloudflare）：發代碼、配對、轉送。只暫存房間的座位和比數，房間關了就刪
- `server/` 備用伺服器（Render）：做同樣的事，兼當快車道
- `vercel.json`、`build.sh` 網站怎麼上線：只放 index.html、style.css、js/ 和一頁連線測試；`ignore.sh` 這些檔案沒改就不重新部署

## 連線是怎麼做的

- **網站**：Vercel 專案 critter-burst，推到 main 就自動上線（只改到另一款時會跳過）。
- **房間伺服器**：Cloudflare Workers 免費方案，每個房間一個 Durable Object，網址 critter-burst-server.yisoapp.workers.dev。不會睡著；沒人說話時房間會休眠但不斷線。改了 worker/index.js 要自己部署：`cd worker && npx wrangler deploy`（不會跟著 push 自動更新）。
- **備用伺服器**：Render 免費方案，新加坡，服務名稱 critter-burst-server，server/ 有改動才會重新部署。15 分鐘沒人用會睡著；每個月 750 小時和同帳號其他免費服務共用，所以只在需要時叫醒。
- **三條路，自動挑最快的**：
  1. 兩台直接連線（WebRTC），接得通就走這條。對方的裝置看得到你的 IP。找路用的是 Cloudflare 和 Google 的公開 STUN。
  2. 快車道：接不通直連、房間伺服器來回又超過 0.13 秒時，在背景叫醒備用伺服器來轉送，醒了就在對打中換過去。
  3. 房間伺服器轉送：一進房間就有，另外兩條斷了就走這條。
- **為什麼要留備用伺服器**：台灣的家用網路連 Cloudflare 免費方案常被送到美國。12 月 29 日從台灣實測，經 Cloudflare 來回 0.29 秒，經新加坡 0.19 秒。
- **免費額度**：Cloudflare 每天 100,000 次請求，每 20 則訊息算一次，台灣早上 8 點重算。全程只靠它轉送約可打 4.6 小時；走另外兩條路時用得很少。用完只會停，不會扣錢，之後開的房間自動改用備用伺服器，代碼前面會多一個 X。
- **同步**：每秒 60 格，自己的按鍵晚 2 到 4 格生效（看網路快慢），對手的按鍵還沒到就先猜，最多退回 10 格重算，再久就停下來等。
- **兩邊要算得一模一樣**：`Math.sin` 每家瀏覽器的最後一位不同，所以 `js/sim.js` 用自己算的。進房間時比對規則指紋（`G.simSig`），打的時候每半秒比對一次核對碼，對不上就自動重打那一場。改了 `js/sim.js` 或 `js/roll.js` 的封包格式，兩邊都要是新版；格式有變時把 `G.NETV` 加一。
- **保護**：只收這個網站來的連線，限制訊息大小、速度、每個位址的連線數和開房間次數，空房間十分鐘後關掉。每個位址一分鐘最多連 60 次、開 12 間房。

除錯：網址加 `?debug` 會顯示幀數和連線數字，加 `?relay` 不走直連，`?relay&nolane` 只走房間伺服器，`?host=render` 改用備用伺服器，`/lab.html` 讓兩個電腦玩家經過真的伺服器互打。

## 測試

先跑 `npm install`，再跑 `npm test`。

- `test/moves.js` 招式表每一招照著按一次（五隻、輕重、左右、三種快慢）
- `test/cancel.js` 打中後用轉的接招
- `test/thumb.js` 模擬三種熟練度的拇指，算成功率和誤放率
- `test/touch.js 1|2|3 [寬 高]` 手機流程：多點觸控、直拿、轉回來、打完一場
- `test/flow.js 1|2|3` 鍵盤流程
- `test/bots.js` 電腦互打看平衡、`test/fuzz.js` 亂按找無限連段、`test/strict.js 0-3` 找瀏覽器會丟錯的畫法
- `test/save.js` 存讀檔要和沒存過的一模一樣
- `test/roll.js [場數]` 十種網路狀況的同步測試，和標準答案比對
- `test/net.js [延遲 抖動 塞車 場數]` 兩個客戶端經過本機的房間伺服器打完整場（要 miniflare；前面加 `SPARE=1` 改測備用伺服器）
- `test/worker.js` 房間伺服器的防呆、休眠後醒來；`test/lane.js` 打到一半換路；`test/spare.js` 額度用完或連不上時換備用
- `test/server.js` 備用伺服器的防呆（要先在 server/ 裡裝好套件）
- `test/poster.js 角色 檔名` 重畫招式表圖片

## 還沒試過的

真的手機上的手感、順不順和聲音；兩支手機在不同網路（例如 4G 對 Wi-Fi）能不能直連；手把。

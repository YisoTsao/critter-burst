# 這個 repo 放兩款遊戲

| | 獸魄十絕 Soulfang | 拳花繚亂 Brawl in Bloom（精緻角色版） |
|---|---|---|
| 檔案 | 最外層：`index.html`、`style.css`、`js/`，連線用 `worker/`、`server/` | 全部在 [`piston-petal/`](piston-petal/README.md) |
| Vercel 專案 | critter-burst | piston-petal |
| 網址 | https://critter-burst.vercel.app | https://piston-petal.vercel.app |
| 測試 | 最外層 `npm test` | 在 `piston-petal/` 裡 `npm test` |

- 兩邊不共用任何檔案。`piston-petal/js/` 裡的 sim.js、view.js 這些是複製過去的，改哪一份就只影響哪一款；想兩邊都改，要各改一次。
- 推到 main 會自動上線，而且只部署有改到的那一款。每次部署前 Vercel 會跑該款自己的 `ignore.sh`，檔案沒變就跳過（部署清單上會顯示 Canceled，是正常的）。新分支第一次推的時候，兩款都會各做一份預覽。
- 以後各自上架時，各自打包：獸魄十絕在最外層跑 `sh build.sh crazygames`（放進 `dist-cg/`），精緻角色版在 `piston-petal/` 裡跑 `sh build.sh`，再把各自資料夾裡的東西壓成 zip（index.html 要在 zip 最外層）。

以下是獸魄十絕的說明。（原名「爆燈擂台 Critter Burst」，現在爆燈擂台是其中一種玩法；repo、網址和伺服器仍用舊名 critter-burst。）

---

# 獸魄十絕 Soulfang

十隻動物、十種元素的 2D 格鬥遊戲。純 Canvas 2D，不用任何遊戲引擎或圖檔，角色、特效和聲音都是程式畫的。

網址：https://critter-burst.vercel.app （不用登入，手機要橫著玩）

## 玩法

- **單挑電腦**：選對手、四種難度和場地（對手的主場、自己的主場、塔樓、隨機）。
- **十絕之路**：依序闖過九位對手的主場，中途離開會記住進度。
- **爆燈擂台**：在塔樓連打五場，獸魄開場就是滿的，而且集得快一倍。
- **連線對戰**、**雙人對打**、**練習場**。

## 和朋友連線對打

1. 首頁按「連線對戰」，再按「開房間」，把連結傳給朋友。
2. 朋友點連結就進來了。不用連結也行，請朋友按「連線對戰」輸入四碼代碼。
3. 兩邊選好角色就開打。打完按「再打一場」。

- 房間隨時開得起來，從台灣實測約 1 秒連上，不用等伺服器醒。
- 只要有一邊用手機，這一場兩邊的招式都要用轉的，鍵盤的一鍵必殺技和一鍵超必殺會關掉。兩邊都用鍵盤或手把時，一鍵照常能用。手機的轉招判定本來就比較寬。
- 有人斷線、切出去或把手機轉直，另一邊會等 30 秒（一場累計 90 秒），回來就接著打，不回來算棄權。
- 連線對戰不會暫停。

## 在自己的電腦開

在這個資料夾裡執行 `npm start`（需要 Python 3），再開 http://localhost:8080 。要在自己電腦試連線，另外開一個視窗先裝 `npm i miniflare@4`，再執行 `node worker/dev.js`。

## 操作

| | 鍵盤 | 手把（Xbox 名稱） | 手機 |
|---|---|---|---|
| 移動、跳、蹲、擋 | WASD 或方向鍵，往後拉是擋 | 左搖桿 | 左邊搖桿 |
| 輕手、輕腳 | J、K | X、A | 內側兩顆 |
| 重手、重腳 | U、I | Y、B | 外側兩顆 |
| 摔 | J＋K | LB，或 X＋A | 中間小顆，或輕手＋輕腳 |
| 必殺技 | L（空著、↓、→、← 各一招），或轉招 | RB，或轉招 | 只能轉招 |
| 超必殺 | O，或轉招 | RT 或 LT，或轉招 | 只能轉招 |

雙人同一個鍵盤：玩家一是 WASD 加 F 輕手、G 輕腳、R 重手、T 重腳、H 必殺技、Y 超必殺；玩家二是方向鍵加 J K U I L O（或數字鍵 1 2 4 5 3 6）。

手機只能橫著玩。直拿會蓋住畫面並自動暫停；手機鎖定直向時，可以按「改用橫向畫面」讓畫面轉 90 度。

轉招（面向右邊時）：↓↘→ 加手、↓↘→ 加腳、→↓↘、↓↙←、超必殺 ↓↘→↓↘→。輕的快、重的遠或痛。空中招是跳起來後 ↓↘→。

開場動作可以按攻擊鍵跳過（連線對戰除外）。

## 角色和招式表

| 角色 | 英文名 | 動物 | 元素 | 打法 | 超必殺 | 主場 | 打中才出現的特效 |
|---|---|---|---|---|---|---|---|
| 燼牙 | Ashfang | 橘貓 | 火 | 全能進攻 | 獄炎焚天 | 焚夜熔爐 | 爪痕與餘燼 |
| 望舒 | Moonveil | 月兔 | 光 | 遠距壓制 | 滿月裁決 | 望舒月宮 | 月輪印記 |
| 玄穹 | Monolith | 黑熊 | 氣 | 近身重擊 | 山河俱滅 | 懸空古寺 | 熊掌印與氣浪 |
| 無明 | Avidya | 黑狐 | 閃 | 瞬移突襲 | 剎那千閃 | 千鳥居竹林 | 慢半拍才裂開的斬痕 |
| 霆曉 | Dawnbolt | 公雞 | 電 | 麻痺壓制 | 破曉萬雷 | 雷帝天守 | 落雷與骨骼透視 |
| 霜寂 | Rime | 企鵝 | 冰 | 滑行控場 | 極夜永凍 | 永凍王座 | 冰晶炸開 |
| 葬花 | Requiem | 花鹿 | 花 | 長腿腳功 | 萬華葬送 | 萬華塚 | 花與蝶 |
| 荒嶽 | Craghorn | 犀牛 | 岩 | 衝撞重裝 | 山神崩拳 | 遺骨角鬥場 | 空氣碎裂 |
| 窺天 | Orrery | 貓頭鷹 | 星 | 飄浮佈陣 | 天機崩落 | 觀星廢塔 | 星座連線 |
| 千相 | Mirage | 變色龍 | 毒 | 放毒拉人 | 千相妖林 | 蝕骨蕈林 | 妖眼與毒液 |

招式表（點圖看大張）：

| 燼牙 | 望舒 | 玄穹 | 無明 | 霆曉 |
|---|---|---|---|---|
| ![燼牙](docs/moves-fire.jpg) | ![望舒](docs/moves-light.jpg) | ![玄穹](docs/moves-qi.jpg) | ![無明](docs/moves-flash.jpg) | ![霆曉](docs/moves-volt.jpg) |

| 霜寂 | 葬花 | 荒嶽 | 窺天 | 千相 |
|---|---|---|---|---|
| ![霜寂](docs/moves-ice.jpg) | ![葬花](docs/moves-bloom.jpg) | ![荒嶽](docs/moves-stone.jpg) | ![窺天](docs/moves-star.jpg) | ![千相](docs/moves-venom.jpg) |

## 語言和名字

- 有中文和英文。瀏覽器會的語言裡有中文就開中文，其他開英文；首頁和設定可以換，網址加 `?lang=en` 或 `?lang=zh` 可以指定。
- 所有翻譯在 `js/lang.js`，程式裡照樣寫中文，用 `G.T('中文')` 包起來。少翻的會直接顯示中文。
- 遊戲名字只在 `js/lang.js` 的 `G.TITLE`，改那裡，網頁標題、首頁、封面和影片都會跟著換。
- 中文字型只包有用到的字（`fonts/`）。加了新的中文字要重跑 `python3 test/fonts.py`，不然新字會用系統字型。

## CrazyGames 版

- `sh build.sh crazygames` 做出 `dist-cg/`：多了他們的 SDK，沒有全螢幕按鈕、分享連結和測試頁。沒有 SDK 也能玩。
- 和 SDK 有關的都在 `js/cg.js`：開始和停止遊玩、靜音、廣告（只在按再來一場時）、存檔、玩家名字、邀請和房間。
- 這一版連線只用 Cloudflare。Render 每月 750 小時是和別的遊戲共用的，不能被大流量用掉。
- 預覽部署會多放 `/cg/` 和 `/frame.html`。`/frame.html` 可以用指定大小的小框打開遊戲，用法寫在檔案開頭；`cg/?useLocalSdk=true` 會用他們的測試版 SDK。
- 封面：`node test/cover.js 資料夾`。影片：`sh test/video.sh landscape 檔名.mp4`、`sh test/video.sh portrait 檔名.mp4`，畫面是真的對戰，沒有加速。

## 檔案

- `js/sim.js` 對打規則，每秒 60 格，不碰畫面。搓招的寬鬆度在 `G.MOTION`
- `js/roster.js` 十個角色的所有數值（體力、速度、每一招的格數和傷害），調平衡改這裡
- `js/moves.js` 招式表的文字和按法，遊戲、測試和圖片都讀這份
- `js/pad.js` 虛擬搖桿怎麼判斷八個方向
- `js/ai.js` 電腦對手，四種難度
- `js/rig.js` 角色骨架，`js/looks.js`、`js/looks2.js` 十個角色的外型，`js/poses.js` 新招式的動作
- `js/fx.js`、`js/fx2.js` 粒子和元素，`js/show.js` 每個角色的出招、開場、大招演出，`js/scene.js` 十個大招背景
- `js/impact.js` 打中的那一下：推鏡、集中線、打擊格，和每個角色只有打中才出現的特效
- `js/stage.js` 塔樓擂台、`js/stages.js` 十座主場、`js/view.js` 鏡頭和血條、`js/title.js` 首頁大圖、`js/pick.js` 選角畫面的即時預覽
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
- **免費額度**：Cloudflare 每天 100,000 次請求，每 20 則訊息算一次，台灣早上 8 點重算。經它轉送時每人每秒約送 24 則，全程只靠它轉送約可打 11 小時（270 到 300 場）；走另外兩條路時用得很少。用完只會停，不會扣錢，之後開的房間自動改用備用伺服器，代碼前面會多一個 X。
- **同步**：每秒 60 格，自己的按鍵晚 2 到 4 格生效（看網路快慢），對手的按鍵還沒到就先猜，最多退回 10 格重算，再久就停下來等。
- **兩邊要算得一模一樣**：`Math.sin` 每家瀏覽器的最後一位不同，所以 `js/sim.js` 用自己算的。進房間時比對規則指紋（`G.simSig`），打的時候每半秒比對一次核對碼，對不上就自動重打那一場。改了 `js/sim.js` 或 `js/roll.js` 的封包格式，兩邊都要是新版；格式有變時把 `G.NETV` 加一。
- **保護**：只收這個網站來的連線，限制訊息大小、速度、每個位址的連線數和開房間次數，空房間十分鐘後關掉。每個位址一分鐘最多連 60 次、開 12 間房。

除錯：網址加 `?debug` 會顯示幀數和連線數字，加 `?relay` 不走直連，`?relay&nolane` 只走房間伺服器，`?host=render` 改用備用伺服器，`/lab.html` 讓兩個電腦玩家經過真的伺服器互打。

## 測試

先跑 `npm install`，再跑 `npm test`。

- `test/page.js` 在真的瀏覽器裡跑完整流程（選單、選角、練習場、單挑、雙人、連戰、手機觸控和版面）。打開網站後在開發者工具執行：
  `await new Promise(r => { const s = document.createElement('script'); s.src = '/page.js'; s.onload = r; document.head.append(s) }); await pageTest('keys')`，手機版是 `await pageTest('touch', 667, 375)`
- `test/moves.js` 招式表每一招照著按一次（十隻、輕重、左右、三種快慢）
- `test/cancel.js` 打中後用轉的接招
- `test/thumb.js` 模擬三種熟練度的拇指，算成功率和誤放率
- `test/balance.js [每組場數] [難度]` 十隻互打的勝率表，新增或調整角色後看這個
- `test/shots.js 角色 招式 輸出.png 格數` 打出一招並拍下那幾格
- `test/bots.js` 電腦互打的比賽長短、`test/fuzz.js` 亂按找無限連段、`test/strict.js 0-3` 找瀏覽器會丟錯的畫法
- `test/save.js` 存讀檔要和沒存過的一模一樣
- `test/roll.js [場數]` 十種網路狀況的同步測試，和標準答案比對
- `test/net.js [延遲 抖動 塞車 場數]` 兩個客戶端經過本機的房間伺服器打完整場（要 miniflare；前面加 `SPARE=1` 改測備用伺服器）
- `test/worker.js` 房間伺服器的防呆、休眠後醒來；`test/lane.js` 打到一半換路；`test/spare.js` 額度用完或連不上時換備用
- `test/server.js` 備用伺服器的防呆（要先在 server/ 裡裝好套件）
- `test/poster.js 角色 檔名` 重畫招式表圖片

## 還沒試過的

真的手機上的手感、順不順和聲音；兩支手機在不同網路（例如 4G 對 Wi-Fi）能不能直連；手把。

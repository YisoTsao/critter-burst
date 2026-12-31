# 拳花繚亂（Brawl in Bloom）

九位角色的 2D 格鬥遊戲。中文介面顯示「拳花繚亂」，其他語言顯示 Brawl in Bloom。四個拳腳鍵、用轉的必殺技、滿畫面的大招，加上小跳、跑步、閃身、吹飛、三條氣和 MAX 連段。模式：一對一、三對三（和電腦或雙人）、五連戰、練習、教學。七個場地，每位有自己的主場。沒有線上對戰。

網址：https://piston-petal.vercel.app （不用登入）

和外面的爆燈擂台是兩款各自獨立的遊戲，這個資料夾自己就能測試、打包、上線，不會用到外面的檔案。

## 改名字

名字只寫在 `js/name.js` 一個地方，英文和中文各一個。資料夾、Vercel 專案和網址還是 piston-petal，沒有跟著改。改完：

1. `sh build.sh zip` 重新打包，標題會跟著換
2. `node test/cover.js 資料夾`、`sh test/pack.sh 資料夾` 重做封面和短片
3. 想讓搜尋引擎找得到時，刪掉 `index.html` 的 `noindex`（請搜尋引擎先不要收錄的那行）。順手改這份說明和 `package.json`。Vercel 專案的名稱和網址另外改

## 操作

| | 鍵盤 | 手把 | 手機 |
|---|---|---|---|
| 走、跳、蹲 | WASD 或方向鍵 | 左搖桿、十字鍵 | 左邊搖桿 |
| 輕手、輕腳、重手、重腳 | J、K、U、I | X、A、Y、B | 右邊四顆鍵 |
| 摔 | H | LB | 摔 |
| 必殺（可加方向換招：下、前、後、下後） | L，重的是 ; | RB，重的是 LT | 必殺、重必殺，或用轉的 |
| 大招（一條氣，從必殺接要兩條） | O | RT | 大招，或用轉的 |
| 閃身 | 空白鍵，或 J＋K 一起按 | R3 | 閃身 |
| 吹飛 | E，或 U＋I | 重手＋重腳 | 重手＋重腳 |
| MAX（一條氣，十秒；打中普通招時按要兩條） | Q，或 K＋U | L3 | 有氣時出現 MAX |
| 小跳、大跳 | 點一下上、先下再上 | 同左 | 同左 |
| 跑步 | 前前按住 | 同左 | 同左 |
| 暫停 | P | Start | 上面中間 |

雙人同一台鍵盤：左邊 WASD＋F G R T，必殺 V、B，大招 Y，摔 C，閃身空白鍵，吹飛 E，MAX Q。右邊方向鍵＋J K U I，必殺 L、;，大招 O，摔 H，閃身 M，吹飛 P，MAX N，也能用數字鍵盤。往後拉是擋，鍵盤和手把也能用轉的出招。

手機只能橫著玩，直著拿會蓋住畫面並暫停；方向鎖住的人可以按「直接橫著玩」。

## 檔案

- `index.html`、`style.css` 頁面。`js/game.js` 所有畫面和流程：開始、選角、對打、暫停、結算、設定、招式表、教學條、輸入、畫質自動調整
- `js/i18n.js` 中文字和英文對照，`js/cg.js` CrazyGames 的 SDK（不在他們網站上就不載，載不到也照玩）
- `js/duel/flow.js` 小跳、跑步、閃身、吹飛、三條氣、MAX、防禦條、受身的規則，數字都在最上面；`flow-fx.js` 是它們的畫面和聲音，`flow-ai.js` 是電腦怎麼用
- `js/duel/arenas.js` 六個新場地和主場表（`G.HOME`）。`js/fighters/arts.js` 九位的前＋重手、前＋重腳、招牌二連、吹飛、第四個必殺、定位和連段；`arts-fx.js` 是它們的特效
- `js/duel/` 四鍵規則（rules）、畫角色（core、body、gl）、特效（fx）、血條（hud）、場景（shop）、選單大畫面和字樣（poster）、音樂（music）
- `js/fighters/` 一位角色幾個檔：資料、動作和數字、特效
- `js/*.js` 其他是從爆燈擂台複製來的底層：對打核心、電腦對手、畫面、聲音。在這裡改不會影響爆燈擂台
- `fonts/` 只裁出用得到的字（SIL OFL 授權），`img/` 遊戲用到的圖
- `build.sh` 把要公開的檔案放進 `dist/`，`vercel.json` 上線設定，`ignore.sh` 這個資料夾沒改就不重新部署

拆圖的程式、原畫和示範 gif 沒有放進 repo。

## 加一位角色

把檔名加進 `js/fighters/list.js`，在 `js/game.js` 的 `INFO` 補一句介紹，在 `js/i18n.js` 補英文名字和招名，在 `js/duel/hud.js` 的 `G.badge` 挑或畫一個徽章，最後重跑 `test/fonts.py`。

## 畫面順不順

規則固定每秒 60 格，畫面照螢幕自己的速度畫，中間補格，所以 75、120 Hz 的螢幕和慢動作都是順的。角色用 WebGL 一次畫完，不支援 WebGL 時退回 Canvas 2D。畫得太慢會自動降解析度。

## 開發

- 在這個資料夾裡 `npm start`，開 http://localhost:8081 。網址可加 `?lang=en`、`?lang=zh`、`?touch`（手機按鍵）、`?nogl`（不用 WebGL）、`?sdk`（硬載 CrazyGames SDK）
- 測試要先在 `~/lab` 裝 `@napi-rs/canvas`、`jsdom`（或用 `CANVAS_DIR` 指定位置）：
  - `node test/check.js mech moves`、`... kohane bots`：每一招轉不轉得出來、連段、電腦互打
  - `node test/flow.js en`、`zh`、`en touch`：從開始畫面走完每一頁，約 100 秒
  - `node test/ads.js`：假的 SDK 走一遍廣告、靜音、存檔。`node test/text.js` 查漏翻。`node test/tween.js` 查補格
  - `node test/systems.cjs` 新系統逐項查。`node test/kits.cjs`、`train.cjs` 每套連段對每位對手、左右、牆角都要接得完
  - `node test/matrix.cjs 4` 九位互打，看勝率和新系統用了幾次。`node test/all.cjs` 全部跑
  - `node test/film.js` 印連續格
- 改了中文字要重跑 `python3 test/fonts.py`，不然新字會變成系統字型
- 上架用的壓縮檔：`sh build.sh zip`，做出 `dist.zip`

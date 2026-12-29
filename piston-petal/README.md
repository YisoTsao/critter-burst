# Piston Petal（暫名）

機師和 KOHANE・小羽的 2D 格鬥遊戲。四個拳腳鍵、用轉的必殺技、滿畫面的大招。純 Canvas 2D，角色是把原畫拆成部位再接上關節。

網址：https://piston-petal.vercel.app （不用登入）

和外面的爆燈擂台是兩款各自獨立的遊戲，這個資料夾自己就能測試、打包、上線，不會用到外面的檔案。

## 名字還沒定

改名時要改的地方：`index.html` 的 `<title>` 和 `og:title`、`package.json` 的 name、這份說明、外面 README 的表格，還有 Vercel 專案的名稱和網址。資料夾名稱可以不動；要動的話，Vercel 專案的 Root Directory 要一起改。
`index.html` 裡有一行 `noindex`，請搜尋引擎先不要收錄暫名，定名後刪掉。

## 操作

| | 鍵盤 | 手把 | 手機 |
|---|---|---|---|
| 走、跳、蹲 | WASD 或方向鍵 | 左搖桿 | 左邊搖桿 |
| 輕手、輕腳、重手、重腳 | J、K、U、I | X、A、Y、B | 右邊四顆鍵 |
| 摔 | J＋K | X＋A | 輕手＋輕腳 |

往後拉是擋。必殺和大招用轉的，每一招寫在頁面的招式表；上面的招式鈕（或數字鍵）會直接示範，按第二次是重的版本。

現在是練習場：血會補回來，沒有回合和勝負。

## 檔案

- `index.html` 頁面和樣式
- `js/duel/` 四鍵規則（rules）、畫角色（core）、特效（fx）、場景（shop）、頁面（page）
- `js/fighters/` 一位角色幾個檔：資料、動作和數字、特效。加角色就把檔名加進 `list.js`
- `js/*.js` 從爆燈擂台複製來的底層：對打核心、電腦對手、畫面、聲音。在這裡改不會影響爆燈擂台
- `img/` 遊戲用到的圖
- `build.sh` 把要公開的檔案放進 `dist/`，`vercel.json` 上線設定，`ignore.sh` 這個資料夾沒改就不重新部署

拆圖的程式、原畫和示範 gif 沒有放進 repo。

## 開發

- 在這個資料夾裡 `npm start`，開 http://localhost:8081
- 網址加 `?lab` 會多出測試按鈕：慢動作、夜晚擂台、對手一直出輕拳。加 `?debug` 顯示幀數，`?p1=kohane&p2=mech` 指定角色
- `npm test`（或 `node test/check.js kohane moves`、`... bots`）：每一招轉不轉得出來、連段、電腦互打。`node test/film.js` 印連續格。兩支都要先在 `~/lab` 裝 `@napi-rs/canvas`，或用 `CANVAS_DIR` 指定位置
- 打包：`sh build.sh`，再把 `dist/` 裡面的東西壓成 zip

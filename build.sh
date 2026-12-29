#!/bin/sh
# 把要公開的檔案放進 dist/。伺服器和說明圖片不會上網站。lab.html 是連線測試頁、page.js 是流程測試，遊戲裡都沒有連結。
# sh build.sh crazygames：做給 CrazyGames 的版本，放進 dist-cg/（多了他們的 SDK，英文優先，少了測試頁）
set -e
if [ "$1" = crazygames ]; then
  D=${2:-dist-cg}; rm -rf "$D"; mkdir -p "$D"; cp style.css "$D"/; cp -r js fonts "$D"/
  N=$(sed -n "s/^G.TITLE = { en: '\([^']*\)'.*/\1/p" js/lang.js)
  sed -e 's#<!--sdk-->#<script src="https://sdk.crazygames.com/crazygames-sdk-v3.js"></script><script>window.CG_BUILD=1</script>#' -e 's/<html lang="zh-Hant">/<html lang="en">/' -e "s#<title>.*</title>#<title>$N</title>#" -e '/<meta name="claude:search"/d' -e '/<meta property="og:/d' -e "s#<meta name=\"description\".*#<meta name=\"description\" content=\"$N: ten animals, ten elements, one big brawl.\">#" index.html > "$D"/index.html
  exit 0
fi
rm -rf dist
mkdir -p dist
cp index.html style.css dist/
cp -r js fonts dist/
cp test/lab.html dist/lab.html
cp test/page.js dist/page.js
# 預覽版多放一份 CrazyGames 版和小視窗檢查頁，正式網站沒有
if [ "$VERCEL_ENV" = preview ]; then sh build.sh crazygames dist/cg; cp test/frame.html dist/frame.html; fi

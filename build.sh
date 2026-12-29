#!/bin/sh
# 把要公開的檔案放進 dist/。伺服器和說明圖片不會上網站。lab.html 是連線測試頁、page.js 是流程測試，遊戲裡都沒有連結。
set -e
rm -rf dist
mkdir -p dist
cp index.html style.css dist/
cp -r js dist/js
cp test/lab.html dist/lab.html
cp test/page.js dist/page.js

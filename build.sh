#!/bin/sh
# 把要公開的檔案放進 dist/。伺服器和說明圖片不會上網站。lab.html 是連線測試頁，遊戲裡沒有連結。
set -e
rm -rf dist
mkdir -p dist
cp index.html style.css dist/
cp -r js dist/js
cp test/lab.html dist/lab.html
cp mech.html dist/mech.html
cp -r img dist/img
sh mech-page.sh dist/mech

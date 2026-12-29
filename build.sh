#!/bin/sh
# 把要公開的檔案放進 dist/。測試、伺服器和說明圖片不會上網站。
set -e
rm -rf dist
mkdir -p dist
cp index.html style.css dist/
cp -r js dist/js

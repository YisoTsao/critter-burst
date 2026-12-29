#!/bin/sh
# 把要公開的檔案放進 dist/。這個資料夾自己就能做完，不會用到外面的檔案。
# 要做上架用的壓縮檔：先 sh build.sh，再到 dist 裡 zip -r ../piston-petal.zip .
set -e
cd "$(dirname "$0")"
mkdir -p dist
cp index.html dist/
cp -R js img dist/

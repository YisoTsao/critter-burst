#!/bin/sh
# 把要公開的檔案放進 dist/。這個資料夾自己就能做完，不會用到外面的檔案。
# 要做上架用的壓縮檔：sh build.sh zip，會多出 dist.zip（index.html 在最外層，用相對路徑，單獨打開也能玩）
set -e
cd "$(dirname "$0")"
rm -rf dist
mkdir dist
cp -R index.html style.css js img fonts dist/
NAME=$(sed -n "s/.*GAME_NAME = '\([^']*\)'.*/\1/p" js/name.js)
sed -e "s/<title>[^<]*/<title>$NAME/" -e "s/\(og:title\" content=\"\)[^\"]*/\1$NAME/" index.html > dist/index.html
if [ "$1" = zip ]; then sed -i '/name="robots"/d' dist/index.html; rm -f dist.zip; (cd dist && zip -qr -X ../dist.zip .); ls -l dist.zip; fi

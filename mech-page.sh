#!/bin/sh
# 做一份可以放到私人頁面的版本：圖片包進程式裡。用法 sh mech-page.sh 輸出資料夾
set -e
O=$1; rm -rf "$O"; mkdir -p "$O/js"
for f in sim moves ai rig fx stage view audio mech-data mech mech-fx mech-test; do cp js/$f.js "$O/js/"; done
printf 'window.MECH_IMG="data:image/webp;base64,%s";window.MECH_REF="data:image/webp;base64,%s";\n' "$(base64 < img/mech.webp | tr -d '\n')" "$(base64 < img/mech-ref.webp | tr -d '\n')" > "$O/js/mech-img.js"
sed -e 's#<script src="js/mech-data.js">#<script src="js/mech-img.js"></script>\n&#' -e 's# src="img/mech-ref.webp"##' -e '/name="robots"/d' mech.html > "$O/index.html"

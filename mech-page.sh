#!/bin/sh
# 做一份可以放到私人頁面的版本：角色照 js/fighters/list.js，img/ 裡用到的圖包進程式裡。用法 sh mech-page.sh 輸出資料夾
set -e
O=$1; rm -rf "$O"; mkdir -p "$O/js/duel" "$O/js/fighters"
FS=$(node -p "require('./js/fighters/list.js').join(' ')")
for f in sim moves pad ai rig fx stage view audio duel/rules duel/core duel/shop duel/fx duel/page; do cp js/$f.js "$O/js/$f.js"; done
for f in $FS; do cp js/fighters/$f.js "$O/js/fighters/$f.js"; done
# 角色檔裡寫到的 img/xxx.webp 都包進 art.js，名字是檔名
for p in $(cd js/fighters && cat $(for f in $FS; do echo $f.js; done) | grep -o "img/[A-Za-z0-9_/-]*\.\(webp\|png\|jpg\)" | sort -u); do
  n=$(basename "$p"); printf '(window.ART=window.ART||{})["%s"]="data:image/%s;base64,%s";\n' "${n%.*}" "${n##*.}" "$(base64 < "$p" | tr -d '\n')" >> "$O/js/art.js"; done
T=''; for f in $FS; do T="$T<script src=\"js/fighters/$f.js\"></script>\\n"; done
sed -e "s#^<script src=\"js/fighters/list.js\"></script>#<script src=\"js/art.js\"></script>#" -e "s#^<script>for(const f of FIGHTER_FILES).*#$T#" -e '/name="robots"/d' mech.html > "$O/index.html"

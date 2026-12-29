#!/bin/sh
# 兩支宣傳短片：sh test/pack.sh 輸出資料夾。每一段各跑一個程式，最後接起來
O=${1:-/tmp/pp-video}; D=$(cd "$(dirname "$0")" && pwd); mkdir -p "$O/seg"
for s in 1920x1080 1080x1620; do for i in 0 1 2 3 4 5; do echo "$s $i $O/seg/$s-$i.mp4"; done; done | xargs -P "${P:-4}" -L 1 node "$D/video.js"
for s in 1920x1080 1080x1620; do for i in 0 1 2 3 4 5; do echo "file '$O/seg/$s-$i.mp4'"; done > "$O/seg/$s.txt"; ffmpeg -v error -y -f concat -safe 0 -i "$O/seg/$s.txt" -c copy -movflags +faststart "$O/video-$s.mp4"; done

#!/bin/sh
# sh test/video.sh landscape|portrait 輸出.mp4：每段分開畫（一次四段），再接成一支沒有聲音的影片
set -e
T=$(mktemp -d); cd "$(dirname "$0")/.."
seq -1 5 | xargs -P 4 -I{} node test/video.js "$1" "$T/p{}.mp4" {}
for i in -1 0 1 2 3 4 5; do echo "file '$T/p$i.mp4'"; done > "$T/list.txt"
ffmpeg -v error -y -f concat -safe 0 -i "$T/list.txt" -an -c:v libx264 -preset fast -crf ${CRF:-19} -maxrate 18M -bufsize 36M -pix_fmt yuv420p -movflags +faststart "$2"
echo "$T"

# 每一招各兩格：bash test/all.sh [flip]
cd "$(dirname "$0")/.."; F=$1; n=0
run(){ node test/shots.js $1 $2 /tmp/s_$1_$2$F.png $3 $F >/tmp/s_$1_$2$F.log 2>&1 || cat /tmp/s_$1_$2$F.log; }
run fire S1 16,24 & run fire S2 8,18 & run fire S3 14,24 & run fire as 26,34 & wait
run light S1 13,18 & run light S2 9,14 & run light S3 14,40 & run light as 26,31 & wait
run qi S1 19,30 & run qi S2 10,30 & run qi S3 20,28 & run qi as 28,38 & wait
run flash S1 12,19 & run flash S2 8,18 & run flash S3 7,17 & run flash as 24,30 & wait
run volt S1 15,19 & run volt S2 8,18 & run volt S3 22,33 & run volt as 26,32 & wait
cat /tmp/s_*$F.log

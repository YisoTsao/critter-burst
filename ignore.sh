#!/bin/sh
# Vercel 每次 push 都會先問這支要不要重新部署爆燈擂台：會上網站的檔案沒有改就跳過（0 = 跳過，1 = 部署）。
# 和上一次成功部署的版本比；找不到那個版本就照常部署。另一款遊戲在 piston-petal/，不在這張清單裡。
[ -n "$VERCEL_GIT_PREVIOUS_SHA" ] || exit 1
git diff --quiet "$VERCEL_GIT_PREVIOUS_SHA" HEAD -- index.html style.css js test/lab.html test/page.js build.sh vercel.json ignore.sh || exit 1

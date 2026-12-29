#!/bin/sh
# Vercel 每次 push 都會先問這支要不要重新部署爆燈擂台（0 = 跳過，1 = 部署）。
# 只改到下面排除的東西才跳過：另一款遊戲 piston-petal/、說明文件、兩種房間伺服器。其他有改就部署。
# 和上一次成功部署的版本比；找不到那個版本就照常部署。
[ -n "$VERCEL_GIT_PREVIOUS_SHA" ] || exit 1
git diff --quiet "$VERCEL_GIT_PREVIOUS_SHA" HEAD -- . ':(exclude)piston-petal' ':(exclude)README.md' ':(exclude)docs' ':(exclude)server' ':(exclude)worker' || exit 1

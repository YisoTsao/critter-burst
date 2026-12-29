#!/bin/sh
# Vercel 每次 push 都會先問這支要不要重新部署：這個資料夾沒有改就跳過（0 = 跳過，1 = 部署）。
# 和上一次成功部署的版本比；找不到那個版本就照常部署。
[ -n "$VERCEL_GIT_PREVIOUS_SHA" ] || exit 1
git diff --quiet "$VERCEL_GIT_PREVIOUS_SHA" HEAD -- . || exit 1

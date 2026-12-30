#!/bin/bash
# ready.sh : Editor が答えるまで待つ（休んだあとの 1 回目は、つながらないことがある）。組み立てに失敗していたら 1 で終わる
D="$(cd "$(dirname "$0")" && pwd)"
for i in $(seq 1 120); do
  r=$("$D/u.sh" script eval "return UnityEditor.EditorApplication.isCompiling.ToString()+UnityEditor.EditorUtility.scriptCompilationFailed+UnityEditor.EditorApplication.isUpdating+UnityEditor.EditorUserBuildSettings.activeBuildTarget;" --timeout 10 2>/dev/null | head -1)
  case "$r" in FalseFalseFalse*) echo "ready $r"; exit 0;; FalseTrue*) echo "COMPILE FAILED"; "$D/u.sh" console get --level error | tail -5; exit 1;; esac; sleep 2
done; exit 1

#!/bin/bash
# test.sh [名前の一部] : Unity の中の検査（Assets/Tests）を走らせる。およそ 20 秒
D="$(cd "$(dirname "$0")" && pwd)"; cd "$D/../.."; "$D/fresh.sh" || exit 1; mkdir -p Logs; O=Logs/tests.txt
if [ -n "$1" ]; then "$D/u.sh" test run --mode editor --filter "$1" --timeout 280 > $O 2>&1; else "$D/u.sh" test run --mode editor --timeout 280 > $O 2>&1; fi
echo "通過 $(grep -c Passed $O)"; grep -iE "failed|inconclusive" $O | head -20

#!/bin/bash
# open.sh / open.sh close : 画面なしの Editor を開く・とじる（開くのを待つのは 300 秒で切れるが、Editor は読みこみを続けている。そのあと ready.sh で待つ）
P="$(cd "$(dirname "$0")/../.." && pwd)"
U="${UNITY_CLI:-$LOCALAPPDATA/Packages/UnityTechnologies.UnityHub_2vrhnee42bhxm/LocalCache/Local/Unity/bin/unity.exe}"
if [ "$1" = close ]; then "$U" close "$(cygpath -w "$P")"; else "$U" open "$(cygpath -w "$P")" --batchmode --until-ready --format json; fi

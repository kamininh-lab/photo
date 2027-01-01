#!/bin/bash
# u.sh <組> <名前> … : このプロジェクトの Unity Editor へ言いつける（Unity の操作用コマンド 1.4.0）。先に、画面なしの Editor を開いておく（open.sh）
P="$(cd "$(dirname "$0")/../.." && pwd)"
U="${UNITY_CLI:-$LOCALAPPDATA/Packages/UnityTechnologies.UnityHub_2vrhnee42bhxm/LocalCache/Local/Unity/bin/unity.exe}"
"$U" command "$@" --project-path "$(cygpath -w "$P")" 2>&1 | grep -v "AI エージェント向けのヒント"

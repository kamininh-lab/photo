#!/bin/bash
# fresh.sh : 遊びの画面を止める → 空の場面を開く → 直したファイルを読みなおす
D="$(cd "$(dirname "$0")" && pwd)"; cd "$D/../.."
"$D/ready.sh" || exit 1; "$D/u.sh" editor.playmode stop | head -2; "$D/ready.sh" || exit 1
"$D/u.sh" script eval "UnityEditor.SceneManagement.EditorSceneManager.NewScene(UnityEditor.SceneManagement.NewSceneSetup.EmptyScene); return UnityEditor.EditorApplication.isPlaying.ToString();" --timeout 60 | head -1
"$D/u.sh" script eval "UnityEditor.AssetDatabase.Refresh(); return UnityEditor.EditorApplication.isCompiling.ToString();" --timeout 200 | head -1; sleep 2; "$D/ready.sh"

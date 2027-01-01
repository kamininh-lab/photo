#!/bin/bash
# play.sh : 遊びの画面で、自動の遊び手を走らせて、絵と記録をとる。中身は AgentScripts/play.txt（1 行めの説明を見る）→ Shots/<out>/
D="$(cd "$(dirname "$0")" && pwd)"; cd "$D/../.."; "$D/fresh.sh" || exit 1
"$D/u.sh" script eval "UnityEditor.SceneManagement.EditorSceneManager.OpenScene(\"Assets/Ryugu/Scenes/Ryugu.unity\"); return UnityEditor.EditorApplication.isPlaying.ToString();" --timeout 60 | head -1
"$D/u.sh" editor.playmode start | head -2; sleep 1; "$D/ready.sh" && "$D/u.sh" script run --file AgentScripts/Play.cs --entry Play.Begin --timeout 100 | head -2

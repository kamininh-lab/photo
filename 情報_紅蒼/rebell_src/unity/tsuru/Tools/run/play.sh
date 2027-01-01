#!/bin/bash
# play.sh : 遊びの画面で、注文（AgentScripts/tour.txt）どおりに動かして、絵と記録をとる → Shots/<out>/（終わると log.txt の最後に END）
D="$(cd "$(dirname "$0")" && pwd)"; cd "$D/../.."; "$D/fresh.sh" || exit 1
"$D/u.sh" script eval "UnityEditor.SceneManagement.EditorSceneManager.OpenScene(\"Assets/Tsuru/Scenes/Tsuru.unity\"); return UnityEditor.EditorApplication.isPlaying.ToString();" --timeout 60 | head -1
"$D/u.sh" editor.playmode start | head -2; sleep 1; "$D/ready.sh" && "$D/u.sh" script run --file AgentScripts/Tour.cs --entry Tour.Begin --timeout 100 | head -2

#!/bin/bash
# eye.sh "<bot か wild> <始めの場所> <終わりの場所> <1 か所の秒> <種>" : カメラの検査。泳ぐ人が岩にもぐる・かくれる・消える所と、もたつく所を数える → Shots/eye/<bot か wild>.txt（最後に END）と、いちばん悪い所の写真
#   通しで見る: eye.sh "bot 0 0 420 1"（およそ 2 分） ／ でたらめに泳がせる: eye.sh "wild 1 7 45 23"（およそ 2 分）
D="$(cd "$(dirname "$0")" && pwd)"; cd "$D/../.."; [ -n "$1" ] && echo "$1" > AgentScripts/eye.txt; "$D/fresh.sh" || exit 1
"$D/u.sh" script eval "UnityEditor.SceneManagement.EditorSceneManager.OpenScene(\"Assets/Ryugu/Scenes/Ryugu.unity\"); return UnityEditor.EditorApplication.isPlaying.ToString();" --timeout 60 | head -1
"$D/u.sh" editor.playmode start | head -2; sleep 1; "$D/ready.sh" && "$D/u.sh" script run --file AgentScripts/EyeCheck.cs --entry EyeCheck.Begin --timeout 100 | head -2

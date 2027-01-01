#!/bin/bash
# build.sh quick|full : Web へ書き出す（Builds/web）。quick はおよそ 4 分、full（仕上げ）はおよそ 5 分。終わったら、ゲームの側で  python rebell_src/tools/make_ryugu.py
#   書き出しているあいだは、Assets の中を変えない
D="$(cd "$(dirname "$0")" && pwd)"; cd "$D/../.."; M=$([ "$1" = quick ] && echo WebQuick || echo Web); "$D/fresh.sh" || exit 1; mkdir -p Builds; rm -f Builds/web.done
"$D/u.sh" script eval "UnityEditor.EditorApplication.delayCall += () => { try { Builder.$M(); } finally { System.IO.File.WriteAllText(\"Builds/web.done\", System.DateTime.Now.ToString()); } }; return \"started\";" --timeout 60 | head -1
for i in $(seq 1 900); do [ -f Builds/web.done ] && break; sleep 4; done; ls -la Builds/web/Build; "$D/ready.sh"; "$D/u.sh" console get | grep -o "\[Builder\][^\"]*" | tail -1 | cut -c1-600

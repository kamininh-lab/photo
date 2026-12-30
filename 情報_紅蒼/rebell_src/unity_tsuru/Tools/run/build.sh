#!/bin/bash
# build.sh quick|full : Web へ書き出す（Builds/web）。quick = ためし（書き出しが速い）、full = 仕上げ（動きが速い）。結果は Builds/web.done
#   書き出しているあいだは、Assets の中を変えない
D="$(cd "$(dirname "$0")" && pwd)"; cd "$D/../.."; Q=$([ "$1" = full ] && echo false || echo true); "$D/fresh.sh" || exit 1; mkdir -p Builds; rm -f Builds/web.done
"$D/u.sh" script eval "UnityEditor.EditorApplication.delayCall += () => { var r = \"ERROR\"; try { r = Builder.Run($Q); } catch (System.Exception e) { r = \"ERROR \" + e; } finally { System.IO.File.WriteAllText(\"Builds/web.done\", System.DateTime.Now + \"\\n\" + r); } }; return \"started\";" --timeout 60 | head -1
for i in $(seq 1 900); do [ -f Builds/web.done ] && break; sleep 4; done; head -c 3000 Builds/web.done; echo; ls -la Builds/web/Build

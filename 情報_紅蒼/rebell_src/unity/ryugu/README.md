# 寄り道「竜宮の海へ」の Unity の側

REBELL 第2章 第4話（指宿）の寄り道。紅と蒼が息を分けあって、朝の海の深い所までもぐる。設計は `情報_紅蒼/art/ゲーム設計/寄り道_竜宮の海_設計_2026-12-29.md`。

- 動かすのは、Drive の外の `~/UnityProjects/rebell-side-trips`（`~` は、自分のユーザーのフォルダー。Unity 6000.7.1f1・URP 17.7・Web 書き出し）。Drive の中では動かさない（同期とぶつかる。日本語の道では、書き出しも失敗する）。
- `情報_紅蒼/rebell_src/unity/ryugu/` は、その写し。`Library`・`Temp`・`Logs`・`Builds`・`Shots` は写していない（開けば作られる）。GitHub には、紅と蒼の体と動き（`Assets/Ryugu/Data/*.bytes`、約 18 MB）も載せていない。組み上がった `ryugu_sea.html` に入っていて、`Tools/export_hero.js` で作り直せる。
- 字の窓・会話・曲と音・操作・つまみは、ここには無い。`情報_紅蒼/rebell_src/stages/ryugu/` にある。

## 直して、ゲームに入れるまで

1. `Tools/run/open.sh` … 画面なしの Editor を開く（Unity の画面で開いてもよい）。
2. `Tools/run/test.sh` … 決まりの検査（`Assets/Tests`）。
3. `Tools/run/play.sh` … 自動の遊び手で走らせて、絵をとる（`AgentScripts/play.txt`。絵は `Shots/`）。
4. `Tools/run/build.sh full` … Web へ書き出す（`Builds/web`）。
5. `python 情報_紅蒼/rebell_src/tools/make_ryugu.py` … 1 つの HTML（`情報_紅蒼/ryugu_sea.html`）に組む。
6. `python 情報_紅蒼/rebell_src/tools/copy_ryugu_unity.py` … 直した物を `rebell_src/unity/ryugu/` へ写しなおす。
7. `Tools/run/open.sh close` … Editor をとじる。

紅と蒼（モデル・塗り）を直したら、2 のあとに見くらべる: `Tools/run/u.sh script run --file AgentScripts/LookShots.cs --entry LookShots.Take --timeout 110` で 16 枚とり（`Shots/look`）、`rebell_src/dev/ryugu_cdp/look_diff.py` で、広場の描き方の手本（`look_ref.js`）とくらべる。

カメラ（`Game/Rig.cs`・`Berth.cs`）・岩・通り道を直したら、2 のあとに: `Tools/run/eye.sh "bot 0 0 420 1"`（自動の遊び手の通し）と `Tools/run/eye.sh "wild 1 7 45 23"`（でたらめに泳がせる）。泳ぐ人が岩にもぐった・かくれた・消えたコマと、もたついた所を数える（`Shots/eye/`）。通しは全部 0、でたらめは「消えた」がいちばん長くて 0.4 秒、が 2026-12-30 の数。

会話・字・音だけを直すときは、5 だけでよい（書き出しが無い PC でも、前のページから海を取り出して組む）。組んだページの検査は `rebell_src/dev/ryugu_cdp/ORDER.md`。

## 中身

| 場所 | 中身 |
|---|---|
| `Assets/Ryugu/Scripts/Game` | 遊びの決まり（息 `Breath`・ひとかき `Stroke`・交代 `Pair`・助け `Rescue`・点 `Score`）と、場面の台本 `Director` |
| `Assets/Ryugu/Scripts/Sea` | 道すじと岩（`Level`・`World`。見える形も当たる形も、同じ式から作る）・水・海草・光 |
| `Assets/Ryugu/Scripts/Stage` | 場面の物（網・岩・機亀 `Wreck`・大潮の輪 `TidePlay`・竜宮） |
| `Assets/Ryugu/Scripts/Life` | カメ・魚・助ける生き物 |
| `Assets/Ryugu/Scripts/Hero` | 紅と蒼（`Data/*.bytes` を読む。いまの 3D ステージと同じ第 4 版。2026-12-31） |
| `Assets/Ryugu/Scripts/Web`・`Assets/Plugins` | ページとの橋（できごとの名前と、24 個の数） |
| `Assets/Ryugu/Shaders` | セルルックの塗り・水・すける道具 |
| `Tools/export_hero.js` | `rebell_src/stages/hiroba/` のモデルから `Data/*.bytes` を作る（紅と蒼を直したとき）。体と動きだけなら、Unity から書き出さなくても、`rebell_src/tools/make_ryugu_hero.py` が、組み上がったページの中の 2 つを入れかえる（2026-12-31 の第 4 版は、こちらで入れた。**Unity のプロジェクトの `Data/*.bytes` も同じ物にしてから、つぎの書き出しをすること**。前のままだと、前の姿へもどる） |

## はまった所

- `MonoBehaviour` は、1 つのファイルに 1 つ。ファイルの名前と同じにする（ちがうと、書き出した版だけが止まる）。
- 指の出来事（touch…）とキーは、ページの側だけで読む。Unity が受けると、指ではページごと止まり、キーでは Enter でボタンが押せなくなる（`Web.cs` と `rebell_src/stages/ryugu/input.js`）。
- 書き出しているあいだに `Assets` の中を変えない。
- 絵の見直しは、0.5 秒おきに 1 枚。もっと間をあけると、1 秒ほどの乱れ（くだいた岩が人をかくす、など）を見のがす。
- 場面に出す物は、かならず `stage.root`・`shore`（`Put`）・`palace.root` の下に作る。親の無い物は `DontSave` なので、とちゅうで題の画面へもどっても消えず、つぎの回に のこる（2026-12-30 に、貝が 1 枚のこっていた）。二人の `look`・`gone` は、`Duo` を作りなおすときに元へもどる。
- 床の明かり（`SeaLamp`）は、頂点ごとの計算。検査の床は 1 m に細かく割る。
- 見くらべは、平均の差だけで決めない。蒼の刀の柄（部品 `katanaS`）と、くつしたの模様（絵のくり返し）が落ちていたのを、平均の差（255 のうち 3 以下）では見のがした。`look_diff.py` は、ちがいのかたまりを数える。

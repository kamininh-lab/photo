# 寄り道「名を呼ぶ城」の Unity の側

REBELL 第6章 第2話（空）の寄り道。見習いの渡し守だったころの花小路 千鶴が、花札で千の霊を渡しながら、夜の鶴丸城を駆ける。設計は `情報_紅蒼/art/ゲーム設計/寄り道_名を呼ぶ城_設計_2026-12-30.md`。

- 動かすのは、Drive の外の `~/UnityProjects/rebell-tsurumaru`（`~` は、自分のユーザーのフォルダー。Unity 6000.7.1f1・URP 17.7・Web 書き出し）。Drive の中では動かさない（同期とぶつかる。日本語の道では、書き出しも失敗する）。
- `情報_紅蒼/rebell_src/unity_tsuru/` は、その写し。`Library`・`Temp`・`Logs`・`Builds`・`Shots` は写していない（開けば作られる）。
- **城・人・動き・敵・台本は、ここには無い。** どれも、ページから渡すデータ（`Packs/`、約 36 MB。Unity の画面の中で動かすときだけ、プロジェクトの直下に要る）で、組み上がった `crane_castle.html` に全部入っている。3D のデータなので、GitHub には載せていない。
- 字の窓・会話・曲と音・操作・台本 `story.txt` は `情報_紅蒼/rebell_src/tsuru/`、城と霊と光の形を作る Python は `情報_紅蒼/rebell_src/tsuru/katachi/`。

だから、**Unity で書き出しなおすのは、遊びの決まり（C#）と塗り方（シェーダー）を直した時だけ**。会話・敵の数と強さ・城の形・絵・曲を直すときは、`make_tsuru.py` だけでよい。

## 直して、ゲームに入れるまで

1. `Tools/run/open.sh` … 画面なしの Editor を開く（Unity の画面で開いてもよい）。
2. `Tools/run/play.sh` … 注文（`AgentScripts/tour.txt`）どおりに動かして、絵をとる（絵と記録は `Shots/`）。
3. `Tools/run/build.sh full` … Web へ書き出す（`Builds/web`。`quick` は、ためし用で、書き出しが速い）。
4. `python 情報_紅蒼/rebell_src/tools/make_tsuru.py` … 1 つの HTML（`情報_紅蒼/crane_castle.html`）に組む。
5. `python 情報_紅蒼/rebell_src/tools/copy_tsuru_unity.py` … 直した物を `rebell_src/unity_tsuru/` へ写しなおす。
6. `Tools/run/open.sh close` … Editor をとじる。

ファイルを足したら `Tools/meta.py`（名前から決まる番号の `.meta` を作る）、塗り方を足したら `Tools/scene.py`（場面のファイルを書きなおす）も走らせる。

**Unity の中の検査（`Assets/Tests`）は、作っていない。** `Tools/run/test.sh` は「通過 0」と出るだけで、確かめたことにはならない。遊びの決まり（`Rules`）は Unity が無くても動く形にしてあり、画面なしの自動の遊び手（`Bot`）に、へた・ふつう・じょうずの 3 通りで、はじめから結びまで遊ばせて確かめる（動かす台本は `rebell_src/dev/tsurumaru/`）。

## 中身

| 場所 | 中身 |
|---|---|
| `Assets/Tsuru/Rules` | 遊びの決まり。Unity が無くても動く: 千鶴 `Chi`・霊のむれ `Crowd`・名なしの渡し守 `Rival`・留守居 `Rusui`・台本を進める `Director`・床と壁と道案内 `Field`・カメラ `Cam`・骨と布 `Rig`・動き `Clips`・箱を読む `Pack`・全部をまとめる `World`・自動の遊び手 `Bot` |
| `Assets/Tsuru/Scripts/Core` | ページとのやりとり `Host`・式と、形を組む道具 |
| `Assets/Tsuru/Scripts/Game` | はじまり `Boot`（場面にはこれだけを置き、ほかは動きだしてから作る）・城 `StageView`・霊と折り鶴 `CrowdView`・千鶴と渡し守 `Doll`・留守居 `BossView`・光と札 `Fx` |
| `Assets/Tsuru/Scripts/Hero` | セルルックの人の描き方（ほかの 3D ステージの、紅と蒼と同じ計算） |
| `Assets/Tsuru/Shaders` | 人 `Hero`・城 `Stage`・霊 `Crowd`・光 `Fx`・夜の光 `Night`・仕上げの線画とにじみ `Final` |
| `Assets/Plugins/WebGL/tsuru.jslib` | ページ（`window.TSURU`）とのつなぎ目 |
| `Assets/Editor/Builder.cs` | Web へ書き出す決まり |

## はまった所

- 指の出来事（touch…）とキーは、ページの側だけで読む（`rebell_src/tsuru/input.js`）。Unity が受けると、二重に動く。
- 画面の大きさは、ページが決める（`matchWebGLToCanvasSize: false`）。重いときに絵を軽くするのも、ページの側。
- `MonoBehaviour` の公開の配列は、空のまま保存されて、中身が消えることがある。外から入れる物には `[System.NonSerialized]` を付ける。
- 書き出した `web.data` には、作った PC のフォルダーの道が 1 か所入る（描く順を組む部品の `[CallerFilePath]`）。`make_tsuru.py` が、組むときに空白へ置きかえる。
- 重ね着は、描くときに、手前の布を少し手前へ出して順を守っている（形そのものは重なっている）。
- 形を「交わる 2 枚の板」で作ると、カメラが寄った時に、真横の板が黒い筋に見える。寄る所の葉と花は、立体で作る（`tsuru/katachi/siro.py`）。
- カメラは壁の外へも出る（あいだの壁は消して見せる）。壁の外・石垣の中・床の切れ目に何も無いと、そこがまっ黒に見える。外の地面は `jimen`、石垣の中身は `dote`、床の穴のふちは `fuchi` で足す（どれも `siro.py`）。光の計算には入れない（`A.nocast`）ので、前からある所の明るさは変わらない。
- 台本の、置いたカメラ（`cam abs`）は、横に長い画面でも見る。パソコンの窓で 2.1 対 1、スマホの横向きで 2.6 対 1 くらいまである。はしに、物の切れはしが見えないか。
- 字の窓は、低い画面・横に長い窓・縦の画面で、置き場がちがう（`page.html` の `@media`）。中身の長い幕（思い出の花札・結果・設定）は、幅ではなく **高さ** から大きさを決める（`--vh`）。入りきらない時は `.sc` の中が巻けて、下のはしがうすくなる（`menu.js` の `more`）。縦の題だけは、カメラも別（`story.txt` の `check t1`）で、題字は右、千鶴は左。
- 縦の画面（スマホを立てて持った時）は、横に広い絵だと、二人とも画面の外へ出る。始める時に、ページが `tate=1` を台本へ渡す（`main.js` の `tate`）ので、台本では、横のカメラのすぐ後に「`when tate=0 yokoN`／縦だけの `cam`／`:yokoN`」と書く。遊んでいる途中で向きを変えた時は、つぎに始めた所から変わる。
- 動き（`act`）は、持ち時間が切れると、立ち姿 `iki` にもどる。すわる・なでる・祈るのように、終わりの姿のまま次の `act` を待つ物は、持ち時間を長く（3600 秒）してある。短いと、会話をゆっくり読む人の前で、急に立ち上がる。すわって、ほほえんだまま待つのは `suwaemi`。
- 無い動きの名を `act` に書いても、何も言わずに、前の姿のまま進む（表情・場所・音・曲・しかけの名も、同じ）。だから `make_tsuru.py` のさいごに、`tools/check_tsuru.py` が、台本と音に書いた名を全部突き合わせる。無い名、短すぎるすわった動き、札を出す前の構えがあると、行を出して止まる。
- 花札を構えるのは `matsu`（構えた花札が見えるのは、`armed 1` の後）。
- 台本のカメラは、4 対 3（タブレット）・横に長い窓・縦の 3 通りで、**動きはじめと、動きおわりの両方** を見る。会話は、送らずに 10 秒くらい待って、姿がくずれないかも見る。
- 時を手で進めて絵をとる時、場面の箱は本当の時間で読みこまれる。題へもどした後と、場面をかえた後は、1 秒ほど待ってから進める。待たないと、まだ何も置いていない暗い絵が写る（遊ぶ時は、場面が置けてから幕が上がる）。
- 向きを付けた（`transform: rotate(…)`）物に、`transform` を動かす `@keyframes` を重ねない。動きが向きを打ち消す。画面の外の霊をさす矢じるしが、0.7 秒ごとに真上へもどっていた（`hud.js` の行き先。向きは中の絵に、脈は外の枠に付けて直した）。
- `T.crane`（`moji.js`）の色は、呼ぶ側の `fillStyle`。決めずに呼ぶと、黒い鶴になる。大きさは、はしからはしまでの幅（`deco.js` の `tiny` は、半分の幅）。
- 「描いてあるのに見えない物」は、1 枚の絵を見るだけでは気づきにくい。物を 1 つずつ消した絵と、くらべて探す。動く物は、動きの初め・途中・終わりで見る。
- Safari（iPhone・iPad・Mac）では、canvas の 2D の `filter` が効かない（2026 年 12 月の 27.3 でも、初めは切ってある）。ぼかしは、影（`shadowBlur` と `shadowOffsetX`）で作る。結びの白い灯籠の、読めないはずの名が、くっきり見えてしまうところだった（`talk.js`）。
- ボタン（`button`）そのものへの縦書き（`writing-mode`）は、Safari 17.4 から。それより前の iPad では横に出て、題の短冊が読めなくなる。ボタンの中の `span` を縦にする（`page.html` の `.tan>span`）。
- iPhone の Safari では、画面を消したり、ほかのアプリへ移ったりすると、音の状態が `suspended` ではなく `interrupted` になる。`running` でなければ、つぎに触れた時に鳴らしなおす（`sound.js` の `wake`）。
- 書き出しているあいだに `Assets` の中を変えない。

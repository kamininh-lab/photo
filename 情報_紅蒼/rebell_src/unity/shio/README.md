# 寄り道「引き潮の宮」の Unity の側

REBELL 第3章 第5話（古仁屋）の寄り道。古仁屋の、すぐ後の夜。月詠ルイが、形の変わる月の刃と蹴りで、潮の引いた海に立つ塔を、海から頂まで 100 m 登る 3D のアクション。

- 動かすのは、Drive の外の `~/UnityProjects/hikishio`（`~` は、自分のユーザーのフォルダー。Unity 6000.7.1f1・URP 17.7・Web 書き出し）。Drive の中では動かさない（同期とぶつかる。日本語の道では、書き出しも失敗する）。
- `情報_紅蒼/rebell_src/unity/shio/` は、その写し。`Library`・`Temp`・`Logs`・`Builds` は写していない（開けば作られる）。
- **ルイの形・骨・動きと、光の絵は、ここには無い。** どれも、ページから渡すデータ（`Packs/`、約 9 MB。Unity の画面の中で動かすときだけ、プロジェクトの直下に要る）で、組み上がった `ebb_shrine.html` に全部入っている。3D のデータなので、GitHub には載せていない。それを作る台本も、もとが 3D の素材なので載せていない。
- 塔・影・海・空・しかけの形は、データではなく、ここの C# が、動きだしてから式で組み立てる。
- 画面の字・題・結果・曲と音・操作・ルイの顔の描き方は、ページの側（`情報_紅蒼/rebell_src/stages/shio/`）。

だから、**Unity で書き出しなおすのは、遊びの決まり（C#）・塔の形（C#）・塗り方（シェーダー）を直した時だけ**。言葉・画面・曲と音・操作を直すときは、`make_shio.py` だけでよい。

## 直して、ゲームに入れるまで

1. Unity で `Assets/Shio/Scenes/Shio.unity` を開いて ▶。Game の画面をクリックして Enter で始まる（1〜6 は、その層から。Esc で矢印を放す。操作は `Scripts/Core/EditorKeys.cs`）。
2. メニュー「引き潮の宮 → Web に書き出す」… Web へ書き出す（`Builds/web`）。画面なしなら `-batchmode -executeMethod Builder.Batch`（`-quick` を付けると、ためし用で、書き出しが速い代わりに動きが少しおそい）。結果は `Builds/result.txt` に出る。
3. `python 情報_紅蒼/rebell_src/tools/make_shio.py` … 1 つの HTML（`情報_紅蒼/ebb_shrine.html`）に組む。
4. `python 情報_紅蒼/rebell_src/tools/copy_shio_unity.py` … 直した物を `rebell_src/unity/shio/` へ写しなおす。

ファイルを足したら `Tools/meta.py`（名前から決まる番号の `.meta` を作る）も走らせる。

## 中身

| 場所 | 中身 |
|---|---|
| `Assets/Shio/Rules` | 遊びの決まり。Unity が無くても動く: 間取り `Room`（高さ 100 m の塔のまわりを、右まわりに登る。角度は度で、0 = 北・90 = 東。絵の側も同じ数字から形を作る）・しかけ `Shikake`・層ごとの進み方と、落ちた時・青い月・追ってくる潮 `World2`・全部をまとめる `World`・ルイ `Rui`・刃の三つの形 `Katachi`（0 三日月、1 半月の弓、2 満月の輪）・影 `Foe`・頂の「もうひとりのルイ」と結び `Utsushi`・カメラ `Cam`・骨と布 `Rig`・動き `Clips`・箱を読む `Pack`・自動の遊び手 `Bot` |
| `Assets/Shio/Scripts/Core` | ページとのやりとり `Host`・式と、形を組む道具 |
| `Assets/Shio/Scripts/Game` | はじまり `Boot`（場面にはこれだけを置き、ほかは動きだしてから作る）・塔の形 `Toh`・場と海と空 `RoomView`・しかけの形 `Temple`・影 `KageView`・ルイと手の中の月 `Doll`・光 `Fx`（斬撃と波）・`FxKatachi`（弓と輪）・`FxTemple`（青い月・しかけ・結び） |
| `Assets/Shio/Scripts/Hero` | セルルックの人の描き方（ほかの 3D ステージの、紅と蒼と同じ計算） |
| `Assets/Shio/Shaders` | 人 `Hero`・塔 `Stage`・影と刃 `Kage`・光 `Fx`・空と天の川 `Sky`・夜の光 `Night`・仕上げの線画とにじみ `Final` |
| `Assets/Plugins/WebGL/shio.jslib` | ページ（`window.SHIO`）とのつなぎ目。箱を渡す・操作を受ける・計器の数を返す・出来事を知らせる・顔の絵を写す |
| `Assets/Editor/Builder.cs` | Web へ書き出す決まり |

`Rules` は Unity が無くても動くので、画面なしの自動の遊び手（`Bot`）に、海から頂まで登らせて確かめる（動かす台本は、リポジトリに載せない作業の控えにある）。

## はまった所

- **カメラは、酔いにくさを第一にする。** ひとりでに大きく回る動き・画面のゆれ・広さの変化・跳ぶたびの上下・壁ぎわの急な寄りは、はじめから切ってある（`Cam` の `mild` = ひと休みの画面の「おだやか」）。回す手間を減らすために、走る向きへは、うしろからゆっくり回りこむ（いちばん速くて、毎秒 53 度）。塔の壁では寄らず、壁のほうを透かす。
- コントローラーには、ブラウザーが並びを知らない物がある（`mapping` が空）。引き金が「放して -1」のまま視点の上下に入ると、いつも上を向いてしまう。`stages/shio/input.js` の `kata`・`jiku`・`juji` が並びを読みかえる。
- 指の出来事（touch…）とキーは、ページの側だけで読む（`stages/shio/input.js`）。Unity が受けると、二重に動く。
- 画面の大きさは、ページが決める（`matchWebGLToCanvasSize: false`）。重いときに絵を軽くするのも、ページの側。
- 塗りは、出口を一つにする。途中で何度も `return` すると、Windows（D3D）で書き出した時に X8000 の誤りになる。空の式 `SkyCol` は、一つの塗りで一度だけ呼ぶ。
- `Mathf.Pow(Mathf.Sin(π), 小数)` は、数でなくなる（`NaN`）ことがある。`Mathf.Max(0, …)` をはさむ。
- `Graphics.RenderMesh` で描く物は、1 コマだけで消える。時を手で進めて絵をとる時も、描く命令を送りつづける。
- 帳（とばり）をくぐる所・落ちてもどる所・よじ登る所は、当たりの形（`Room`）と見える形（`Toh`・`Temple`）の、両方を直す。片方だけだと、見えない壁や、立てない床ができる。
- 「もうひとりのルイ」は、ルイと同じ `Rui`（`who` = 1）を、もう一つ動かしている。ルイの技を直すと、影の技も変わる。
- **ページのどこかで、受けていない誤り（だれも受けない Promise など）が一つでも起きると、Unity の読みこみの台本が英語の窓（alert）を出し、押すまでページごと止まる。** `stages/shio/boot.js` の `errorHandler` で受けて、窓を出させない。本当に止まった時は、`stages/shio/main.js` の `miharu` が気づき（Unity は 1 コマごとに `SHIO.poll` を呼ぶので、その声がとだえる）、もどり方を出す。Unity から呼ばれる所（`SHIO.on`・`hud`・`poll`）からは、誤りを外へ出さない。出すと、Unity ごと止まる。
- **Unity から呼ばれるページの関数（計器・操作・顔の絵）が誤りを外へ出すと、Unity はそのコマで動きをやめる（`Halting program.`）。** 顔の絵で、消えぎわの赤みの濃さが `1.3e-18` のような字になり、うしろの数だけを書きかえて読めない色にしていた。こまの間かくがふらつく時だけ、表情の変わりぎわに起きるので、めったに出ない。濃さは `toFixed` で書き、`main.js` は `hud`・`poll`・`face` の誤りを外へ出さない。
- 書き出した `web.data` に、作った PC のフォルダーの道が入ることがある。`make_shio.py` が、組むときに空白へ置きかえ、残っていれば止まる。
- 書き出しているあいだに `Assets` の中を変えない。

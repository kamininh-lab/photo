# 外伝「百鬼一矢」の Unity の側

REBELL 第4章の外伝（題は仮）。むらさきの月の夜、名を名乗らない仮面の弓使いが、与論城跡の石垣から、沖より迫る魔物を、曲がる矢で射ぬく 3D の狙撃（八つの段と結び）。

- 動かすのは、Drive の外の `~/UnityProjects/hyakki`（`~` は、自分のユーザーのフォルダー。Unity 6000.7.1f1・URP 17.7・Web 書き出し）。Drive の中では動かさない（同期とぶつかる。日本語の道では、書き出しも失敗する）。
- `情報_紅蒼/rebell_src/unity/hyakki/` は、その写し。`Library`・`Temp`・`Logs`・`Builds` は写していない（開けば作られる）。
- **3D のデータ（`Assets/Hyakki/Resources/` の `hito.fbx`・`mamono.bytes`・`keshiki.bytes`・`t_*.jpg`）は、ここには無い。** 組み上がった `one_arrow.html` に入っているので、GitHub には載せていない。元は Blender（人 = 仮面の弓使いの 3D モデル、魔物と景色 = Blender の台本で組んだ物）。
- 読みこみ・操作・字・曲と音・本体とのやりとりは、ページの側（`rebell_src/stages/hyakki/`）。

## 直して、ゲームに入れるまで

1. 画面なしで書き出す: `Unity -batchmode -projectPath … -executeMethod Builder.Batch`（書き出しは `Builds/web`、結果は `Builds/result.txt`。ためす時は `-quick` を付けると速い）。Unity Hub を開いておく。書き出しの間は `Assets` を変えない。
2. `python 情報_紅蒼/rebell_src/tools/make_hyakki.py` … 1 つの HTML（`情報_紅蒼/one_arrow.html`）に組む。画面・操作・曲・音だけの直しなら 1 は要らない。

## 中身（`Assets/Hyakki/Scripts`）

| ファイル | 中身 |
|---|---|
| `Game` `Dan` | 遊びの流れと、段ごとの魔物の出方・場面のカメラと台詞 |
| `Ya` | 飛ぶ矢（曲がる・貫く・速くなる） |
| `Mamono` `Nushi` | 魔物の動き・沖の主と腹の中 |
| `HitoView` | 弓使いの動き（Blender で付けた 12 の動きに、ねらう向きの背骨の曲げを足す） |
| `Keshiki` `Fx` `Shiage` | 城跡と浜と海・光と紙の粒・画面の仕上げ |
| `Boot` `Dougu` | ページとのつなぎ・道具 |
| `Hodo` | 絵の細かさを、速さを見て自分で決める |
| `Bot` | 自動の遊び役（通しの検査と、速さ測り） |

## 覚えておくこと

- ページからの便りの中で、すぐに便りを返さない（`ready` は `setTimeout` で受ける）。返すと、終わらない入れ子になる。
- 塗り（`.shader`）の 1 行の中に `//` を書かない。
- ページのしるし: `one_arrow.html#mute`（音なし）・`#touch`（指の画面）・`#hakaru`（自動の遊び役が通し、段ごとの速さを窓の題に書く）。
- 島を守るわけは、ゲームの中では言わない（ユーザーが決めたこと）。台詞を足す時も、ここにも、書かない。

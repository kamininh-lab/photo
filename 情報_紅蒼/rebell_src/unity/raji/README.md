# 寄り道「十二台のおつかい」の Unity の側

REBELL 第2章の寄り道（題は仮）。開聞岳へ行く朝、たまりんが、三ノ宮先生の作った十二台のラジコンに役を渡して、登山バイクの部品をとどける、2D のパズル（全 10 面と結び）。

- 動かすのは、Drive の外の `~/UnityProjects/raji`（`~` は、自分のユーザーのフォルダー。Unity 6000.7.1f1・Web 書き出し）。Drive の中では動かさない（同期とぶつかる。日本語の道では、書き出しも失敗する）。
- `情報_紅蒼/rebell_src/unity/raji/` は、その写し。`Library`・`Temp`・`Logs`・`Builds` は写していない（開けば作られる）。
- **絵（`Assets/Raji/Resources/*.bytes`）は、ここには無い。** 組み上がった `twelve_errands.html` に入っているので、GitHub には二重に載せていない。絵の台帳 `e.txt`（名前と置き場所）はある。絵を作る台本は `rebell_src/stages/raji/e/`。
- 題の前の読みこみ・操作・曲と音・本体とのやりとりは、ページの側（`rebell_src/stages/raji/`）。

## 直して、ゲームに入れるまで

1. C# だけの直しは、Unity が無くても絵にして見られる（`Rules` と `Show` は、`UnityEngine` を使っていない。Unity は、四角を並べて描くだけの薄い台）。
2. 画面なしで書き出す: `Unity -batchmode -projectPath … -executeMethod Builder.Batch`（書き出しは `Builds/web`、結果は `Builds/result.txt`）。
3. `python 情報_紅蒼/rebell_src/tools/make_raji.py` … 1 つの HTML（`情報_紅蒼/twelve_errands.html`）に組む。曲・音・操作だけの直しなら 2 は要らない。

## 中身

| 場所 | 中身 |
|---|---|
| `Assets/Raji/Rules` | 遊びの決まり。十二台の動きと役 `Kimari`（1 秒 60 こま。同じ手なら、いつも同じ結果になる）・10 面の表とお手本の手 `Men` |
| `Assets/Raji/Show` | 見せ方。流れと題と面えらび `App`・遊ぶ画面 `Dai`（描く所は `DaiKaku`）・物語の場面 `Hanasi`（台本 `HON`）・台詞の枠 `Katari`・くずれる地面 `Jimen`・粒 `Tubu`・絵と字を並べる道具 `E` |
| `Assets/Raji/Scripts` | Unity の側: はじまり `Boot`・四角を描く台・ページとのつなぎ・Unity の画面の中で遊ぶときのキー |
| `Assets/Editor/Builder.cs` | Web へ書き出す決まり |

## 覚えておくこと

- 台詞や面の題の字を足したら、`rebell_src/stages/raji/e/kumi.py` で字の絵も作りなおす（使う字だけを入れてある）。
- 「5 秒もどす」は、はじめからの手の記録を、もう一度なぞって作る。決まり（`Kimari`）に、毎回ちがう数を入れない。面や決まりを直したら、お手本の手で 10 面とも十二台とどくかを見なおす。
- 星は 1 面に 3 つ（1 = 8 台以上・2 = 十二台ぜんぶ・4 = 少ない役）。覚え書きには、どれを取ったかを足した数で入る。評価は星の数（30 のうち）で決まる: S 27・A 22・B 17・C 12。進みと星は、ページが `localStorage` の `rebell_raji_1_asa` に覚える（つづきコードには入らない）。
- 画面のゆれは作っていない。
- 字の形は、DotGothic16（Copyright 2020 The DotGothic16 Project Authors）、Fusion Pixel Font 12px（Copyright (c) 2022, TakWolf）、大きな字は Yusei Magic・Potta One・RocknRoll One、数字は Jersey から、使う字だけを点の絵に直した。どれも SIL Open Font License 1.1。

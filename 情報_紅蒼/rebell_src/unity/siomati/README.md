# 寄り道「潮待ちの入り江」の Unity の側

REBELL 第3章の寄り道（題は仮）。加計呂麻島の夜の入り江で、大倉咲が、影に色を吸われた白いサンゴを、光をならべて手当てする、2D の落ちものパズル（全 10 面と結び、点を競う「終わりのない夜」）。

- 動かすのは、Drive の外の `~/UnityProjects/siomati`（`~` は、自分のユーザーのフォルダー。Unity 6000.7.1f1・Web 書き出し）。Drive の中では動かさない（同期とぶつかる。日本語の道では、書き出しも失敗する）。
- `情報_紅蒼/rebell_src/unity/siomati/` は、その写し。`Library`・`Temp`・`Logs`・`Builds` は写していない（開けば作られる）。
- **絵（`Assets/Siomati/Resources/e0〜e2.bytes`）は、ここには無い。** 組み上がった `tide_cove.html` に入っているので、GitHub には二重に載せていない。絵の台帳 `e.txt`（名前と置き場所）はある。絵を作る台本は `rebell_src/stages/siomati/e/`。
- 題の前の読みこみ・操作・曲と音・本体とのやりとりは、ページの側（`rebell_src/stages/siomati/`）。

## 直して、ゲームに入れるまで

1. C# だけの直しは、Unity が無くても絵にして見られる（`Rules` と `Show` は、`UnityEngine` を使っていない。Unity は、四角を並べて描くだけの薄い台）。
2. 画面なしで書き出す: `Unity -batchmode -projectPath … -executeMethod Builder.Batch`（書き出しは `Builds/web`、結果は `Builds/result.txt`）。
3. `python 情報_紅蒼/rebell_src/tools/make_siomati.py` … 1 つの HTML（`情報_紅蒼/tide_cove.html`）に組む。曲・音・操作だけの直しなら 2 は要らない。

## 中身

| 場所 | 中身 |
|---|---|
| `Assets/Siomati/Rules` | 遊びの決まり。面の表 `Men`（影のならび・潮の手数・吸う手数・星の境）・盤 `Ban`（落ちる・消える・潮・吸う影・うき・マンタ）・おまかせで遊ぶ腕だめし `Bot` |
| `Assets/Siomati/Show` | 見せ方。流れと題と面えらび `App`・遊ぶ画面 `Dai`（描く所は `DaiKaku`）・物語の場面 `Hanasi`（台本 `HON`・はじまり `Hajimari`・結び `Musubi`）・台詞の枠 `Katari`・海とマンタ `Umi`・粒 `Tubu`・絵と字を並べる道具 `E` |
| `Assets/Siomati/Scripts` | Unity の側: はじまり `Boot`・四角を描く台・ページとのつなぎ・Unity の画面の中で遊ぶときのキー |
| `Assets/Editor/Builder.cs` | Web へ書き出す決まり |

## 覚えておくこと

- 台詞や面の題の字を足したら、`rebell_src/stages/siomati/e/kumi.py` で字の絵も作りなおす（使う字だけを入れてある）。
- 評価は、集めた星（30 のうち）で決まる: S 27・A 22・B 17・C 12。進みと星と「終わりのない夜」の最高点は、ページが `localStorage` の `rebell_siomati_1_yoru` に覚える（つづきコードには入らない）。
- 画面のゆれは作っていない。場面のカメラも動かさない（酔いやすい人のため）。
- 字の形は、DotGothic16（Copyright 2020 The DotGothic16 Project Authors）、Fusion Pixel Font 12px（Copyright (c) 2022, TakWolf）、大きな字は Yusei Magic（Copyright 2020 The Yusei Magic Project Authors）、数字は Jersey（Copyright 2023 The Soft Type Project Authors）から、使う字だけを点の絵に直した。どれも SIL Open Font License 1.1。

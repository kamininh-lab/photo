# 寄り道「いただきますの朝」の Unity の側

REBELL 第4章の寄り道（題は仮）。百合ヶ浜の夜が明けた朝、紅と蒼が、町の食堂で、台所から出てくる料理を正しいお客さんへ運ぶ、2D の配膳ゲーム（全 6 面と、皆の一皿を運ぶ結び、点を競う「大いそがし」）。

- 動かすのは、Drive の外の `~/UnityProjects/haizen`（`~` は、自分のユーザーのフォルダー。Unity 6000.7.1f1・Web 書き出し）。Drive の中では動かさない（同期とぶつかる。日本語の道では、書き出しも失敗する）。
- `情報_紅蒼/rebell_src/unity/haizen/` は、その写し。`Library`・`Temp`・`Logs`・`Builds` は写していない（開けば作られる）。
- **絵（`Assets/Haizen/Resources/e0〜e2.bytes`）は、ここには無い。** 組み上がった `morning_table.html` に入っているので、GitHub には二重に載せていない。絵の台帳 `e.txt`（名前と置き場所）はある。絵を作る台本は `rebell_src/stages/haizen/e/`。
- 題の前の読みこみ・操作・曲と音・本体とのやりとりは、ページの側（`rebell_src/stages/haizen/`）。

## 直して、ゲームに入れるまで

1. C# だけの直しは、Unity が無くても絵にして見られる（`Rules` と `Show` は、`UnityEngine` を使っていない。Unity は、四角を並べて描くだけの薄い台）。
2. 画面なしで書き出す: `Unity -batchmode -projectPath … -executeMethod Builder.Batch`（書き出しは `Builds/web`、結果は `Builds/result.txt`）。
3. `python 情報_紅蒼/rebell_src/tools/make_haizen.py` … 1 つの HTML（`情報_紅蒼/morning_table.html`）に組む。曲・音・操作だけの直しなら 2 は要らない。

## 中身

| 場所 | 中身 |
|---|---|
| `Assets/Haizen/Rules` | 遊びの決まり。面の表 `Men`・お客さんと料理と二人の進み `Mise`・おまかせで遊ぶ腕だめし `Bot` |
| `Assets/Haizen/Show` | 見せ方。流れと題と面えらび `App`・遊ぶ画面 `Dai`（描く所は `DaiKaku`）・物語の場面 `Hanasi`（台本 `HON`・結び `Musubi`）・ふきだし `Katari`・食堂と人 `Keshiki`・粒 `Tubu`・絵と字を並べる道具 `E` |
| `Assets/Haizen/Scripts` | Unity の側: はじまり `Boot`・四角を描く台・ページとのつなぎ・Unity の画面の中で遊ぶときのキー |
| `Assets/Editor/Builder.cs` | Web へ書き出す決まり |

## 覚えておくこと

- 台詞や面の題の字を足したら、`rebell_src/stages/haizen/e/kumi.py` で字の絵も作りなおす（使う字だけを入れてある）。
- 評価は、集めた星（18 のうち）で決まる: S 16・A 13・B 10・C 7。進みと星と「大いそがし」の最高点は、ページが `localStorage` の `rebell_haizen_1_asa` に覚える（つづきコードには入らない）。
- 画面のゆれは作っていない（酔いやすい人のため）。
- 字の形は、DotGothic16（Copyright 2020 The DotGothic16 Project Authors）、Fusion Pixel Font 12px（Copyright (c) 2022, TakWolf）、大きな字は RocknRoll One（Copyright 2020 The RocknRoll Project Authors）、数字は Jersey（Copyright 2023 The Soft Type Project Authors）から、使う字だけを点の絵に直した。どれも SIL Open Font License 1.1。

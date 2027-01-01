# 寄り道「花をとどける夜」の Unity の側

REBELL 第4章の寄り道。紅と蒼が茶花に来る前の夜、与論 ひなたが、同じ道を二度通らずに茶花の町を駆け、家々の戸口へ花を置いていく、2D の一筆パズル（全 12 面と、夜明けの道）。

- 動かすのは、Drive の外の `~/UnityProjects/hanatodoke`（`~` は、自分のユーザーのフォルダー。Unity 6000.7.1f1・Web 書き出し）。Drive の中では動かさない（同期とぶつかる。日本語の道では、書き出しも失敗する）。
- `情報_紅蒼/rebell_src/unity/todoke/` は、その写し。`Library`・`Temp`・`Logs`・`Builds` は写していない（開けば作られる）。
- **絵（`Assets/Todoke/Resources/e0〜e2.bytes`）は、ここには無い。** 組み上がった `flower_night.html` に入っているので、GitHub には二重に載せていない。絵の台帳 `e.txt`（名前と置き場所）はある。絵を作る台本は `rebell_src/stages/todoke/e/`。
- 題の前の読みこみ・操作・曲と音・本体とのやりとりは、ページの側（`rebell_src/stages/todoke/`）。

## 直して、ゲームに入れるまで

1. C# だけの直しは、Unity が無くても絵にして見られる（`Rules` と `Show` は、`UnityEngine` を使っていない。Unity は、四角を並べて描くだけの薄い台）。
2. 画面なしで書き出す: `Unity -batchmode -projectPath … -executeMethod Builder.Batch`（書き出しは `Builds/web`、結果は `Builds/result.txt`）。
3. `python 情報_紅蒼/rebell_src/tools/make_todoke.py` … 1 つの HTML（`情報_紅蒼/flower_night.html`）に組む。曲・音・操作だけの直しなら 2 は要らない。

## 中身

| 場所 | 中身 |
|---|---|
| `Assets/Todoke/Rules` | 遊びの決まり。面 `Men`・面の表と答え `Mendata`・一歩ごとの進み `Ban`（花・石垣・機兵・根・潮） |
| `Assets/Todoke/Show` | 見せ方。流れと題と面えらび `App`・遊ぶ画面 `Dai`（描く所は `DaiKaku`）・町 `Mati`・会話 `Kaiwa`（台本 `HON`）・結び `Musubi`・遠景 `Keshiki`・ひなた `Hina`・粒 `Tubu`・絵と字を並べる道具 `E` |
| `Assets/Todoke/Scripts` | Unity の側: はじまり `Boot`・四角を描く台・ページとのつなぎ・Unity の画面の中で遊ぶときのキー |
| `Assets/Editor/Builder.cs` | Web へ書き出す決まり |

## 覚えておくこと

- 台詞や面の題の字を足したら、`rebell_src/stages/todoke/e/kumi.py` で字の絵も作りなおす（使う字だけを入れてある）。
- 評価は、集めた星（36 のうち）で決まる: S 32・A 26・B 20・C 14。進みと星は、ページが `localStorage` の `rebell_todoke_1_yoru` に覚える（つづきコードには入らない）。
- 画面のゆれは作っていない（酔いやすい人のため）。
- 字の形は、DotGothic16（Copyright 2020 The DotGothic16 Project Authors）、Fusion Pixel Font 12px（Copyright (c) 2022, TakWolf）、大きな字は RocknRoll One（Copyright 2020 The RocknRoll Project Authors）、数字は Jersey（Copyright 2023 The Soft Type Project Authors）から、使う字だけを点の絵に直した。どれも SIL Open Font License 1.1。

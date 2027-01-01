# 寄り道「渚の殻あわせ」の Unity の側

REBELL 第4章の寄り道。紅と蒼が与論城跡に来る前の夜、中橋 ひまりとレオナが、灯りに迷った子ガメを海へ帰す、2D の落ち物パズル（全 10 面と「朝まで」）。

- 動かすのは、Drive の外の `~/UnityProjects/nagisakara`（`~` は、自分のユーザーのフォルダー。Unity 6000.7.1f1・Web 書き出し）。Drive の中では動かさない（同期とぶつかる。日本語の道では、書き出しも失敗する）。
- `情報_紅蒼/rebell_src/unity/nagisa/` は、その写し。`Library`・`Temp`・`Logs`・`Builds` は写していない（開けば作られる）。
- **絵（`Assets/Nagisa/Resources/e0〜e2.bytes`、約 1.8 MB）は、ここには無い。** 組み上がった `turtle_shore.html` に入っているので、GitHub には二重に載せていない。絵の台帳 `e.txt`（名前と置き場所）はある。絵を作る台本は `rebell_src/stages/nagisa/e/`。
- 題の前の読みこみ・操作・曲と音・本体とのやりとりは、ページの側（`rebell_src/stages/nagisa/`）。

## 直して、ゲームに入れるまで

1. C# だけの直しは、Unity が無くても絵にして見られる（`Rules` と `Show` は、`UnityEngine` を使っていない。Unity は、四角を並べて描くだけの薄い台）。
2. 画面なしで書き出す: `Unity -batchmode -quit -projectPath … -executeMethod Builder.Batch`（約 1 分。書き出しは `Builds/web`）。
3. `python 情報_紅蒼/rebell_src/tools/make_nagisa.py` … 1 つの HTML（`情報_紅蒼/turtle_shore.html`）に組む。曲・音・操作だけの直しなら 2 は要らない（いまの `turtle_shore.html` から、書き出しを取り出して使う）。

## 中身

| 場所 | 中身 |
|---|---|
| `Assets/Nagisa/Rules` | 遊びの決まり。積む所 `Ban`・面 `Men`・一手ごとの進み `Shoubu`（殻あわせ、潮、探照灯、鉄の輪、撮影と結界）・自動の遊び手 `Bot` |
| `Assets/Nagisa/Show` | 見せ方。流れと題と面えらび `App`・遊ぶ画面 `Dai`（描く所は `DaiKaku`）・会話 `Kaiwa`（台本 `HON`）・結び `Musubi`・浜と子ガメ `Hama`・姉妹 `Simai`・粒 `Tubu`・絵と字を並べる道具 `E` |
| `Assets/Nagisa/Scripts` | Unity の側: はじまり `Boot`・四角を描く台・ページとのつなぎ・Unity の画面の中で遊ぶときのキー |
| `Assets/Plugins/WebGL/nagisa.jslib` | ページ（`window.NAGISA`）とのつなぎ目 |
| `Assets/Editor/Builder.cs` | Web へ書き出す決まり |

## 覚えておくこと

- 台詞やひとことの字を足したら、`rebell_src/stages/nagisa/e/kumi.py` で字の絵も作りなおす（使う字だけを入れてある）。
- 評価は、集めた星（30 のうち）で決まる: S 26・A 20・B 14・C 10。進み・星・最高点は、ページが `localStorage` の `rebell_nagisakara_1_kara` に覚える（つづきコードには入らない）。
- 姉妹は、巣と卵と子ガメに手をふれない。月の卵は、レオナの術で作った光の殻。画面のゆれは作っていない（酔いやすい人のため）。
- 結びの写真は、連打でとばないように、5 秒ほど待つ（`Musubi` の `Mate`）。右上の「とばす」は、いつでもきく。
- 字の形は、DotGothic16（Copyright 2020 The DotGothic16 Project Authors）、Fusion Pixel Font 12px（Copyright (c) 2022, TakWolf）、大きな字は RocknRoll One（Copyright 2020 The RocknRoll Project Authors）、数字は Jersey（Copyright 2023 The Soft Type Project Authors）から、使う字だけを点の絵に直した。どれも SIL Open Font License 1.1。

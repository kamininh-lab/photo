# 第7章 第1話「消えない灯」の Unity の側

REBELL 第7章の最初のステージ（題は仮）。帝国の灯りに守られて、だれも夜を見なくなった浜の町、吹上浜。紅と蒼が町の声を聞き、途中から咲とひなたが加わって、消えない灯りの番人「灯守」と向きあう。ドット絵の人を、立体の箱庭に立たせた、2DHD の RPG（全五幕、四つの戦い）。

- 動かすのは、Drive の外の `~/UnityProjects/fukiage`（`~` は、自分のユーザーのフォルダー。Unity 6000.7.1f1・Web 書き出し・昔からの描き方〔Built-in〕）。Drive の中では動かさない（同期とぶつかる。日本語の道では、書き出しも失敗する）。
- `情報_紅蒼/rebell_src/unity/hama/` は、その写し。`Library`・`Temp`・`Logs`・`Builds` は写していない（開けば作られる）。
- **絵（`Assets/Hama/Resources/e0〜e2.bytes`）は、ここには無い。** 組み上がった `lamp_shore.html` に入っているので、GitHub には二重に載せていない。絵の台帳 `e.txt`（名前と置き場所）はある。絵を作る台本は `rebell_src/stages/hama/e/`（画面の部品・箱庭の板・四人）と `e3/`（敵と町の人）。
- 題の前の読みこみ・操作・曲と音・本体とのやりとりは、ページの側（`rebell_src/stages/hama/`）。
- 3D のモデルのファイルは使っていない。町・浜・灯台は、動きだした時に `Dai3` が組み立てる。

## 直して、ゲームに入れるまで

1. C# だけの直しは、Unity が無くても絵にして見られる。`Dai3`・`Asobi`・`Show` は `UnityEngine` を使わず、`Koma` が「描く物の表」を作るだけ。Unity の側（`Scripts/Gamen.cs`）は、その表のとおりに描く。
2. 画面なしで書き出す: `Unity -batchmode -projectPath … -executeMethod Builder.Batch`（書き出しは `Builds/web`、結果は `Builds/result.txt`）。
3. `python 情報_紅蒼/rebell_src/tools/make_hama.py` … 1 つの HTML（`情報_紅蒼/lamp_shore.html`）に組む。曲・音・操作だけの直しなら 2 は要らない。

## 中身

| 場所 | 中身 |
|---|---|
| `Assets/Hama/Dai3` | 箱庭。形を組む道具 `Kata`・浜と町と灯台 `Sekai`・塔の中 `TouNaka`・空と夜の色 `Sora`・描く物の表とカメラ `Koma` |
| `Assets/Hama/Asobi` | 遊び。流れと覚えておく事 `App`・題 `Daimei`・歩く場面のもと `Aruku`・人の動き `Yaku`・台本 `Maku1`〜`Maku5`・成績 `Kekka`（`Maku5` の中）・戦い `Tatakai`（仕掛け）`TatakaiTeki`（敵と、戦いの中の芝居）`TatakaiUe`（見せ方）・会話の札 `Katari`・いつでも止められる札 `Yasumi` |
| `Assets/Hama/Show` | 字と札を並べる道具 `E`・ページとのやりとりの決まり `Page` |
| `Assets/Hama/Scripts` | Unity の側: はじまり `Boot`・表のとおりに描く `Gamen`・ページとのつなぎ `Host` |
| `Assets/Hama/Shaders` | 箱庭と海の塗り `Hako`・仕上げ（遠くと近くのぼけ・光のにじみ・色）`Ato`・画面の部品 `Shikaku` |
| `Assets/Editor/Builder.cs` | Web へ書き出す決まり |

## 覚えておくこと

- 台詞の字を足したら、`rebell_src/stages/hama/e/kumi.py` で字の絵も作りなおす（使う字だけを入れてある。作りなおさないと「？」になる）。
- 記録の番号（`Kiroku.ba`）: 0 始め・1 町・2 鐘の後・3 戦い1・4 暗い浜・5 戦い2・6 再会・7 引き潮の道・8 塔の一階・9 戦い3の後・10 灯りの部屋・11 沖から来たもの・12 夜明け・13 済み。
- 時間で進む物は `Tocyuu(dt)` で進める。描く所（`KakuMono`）では、時計を進めない。
- カメラ `Kam(...)` は、話の札（下の 24 %）に人の足もとが隠れない高さまで、自動で下がる。話し手が画面の外にいる時は、自動で横へ寄る。わざと外す時は `soto = true`。
- シェーダーを 1 行に詰めた所では、行の途中に `//` を書かない（後ろが消える）。
- 字の形は、DotGothic16（Copyright 2020 The DotGothic16 Project Authors）、Fusion Pixel Font 12px（Copyright (c) 2022, TakWolf）、大きな字は Yusei Magic（Copyright 2020 The Yusei Magic Project Authors）、幕の題と題字の一部は Shippori Mincho B1（Copyright 2021 The Shippori Mincho Project Authors）、数字は Jersey（Copyright 2023 The Soft Type Project Authors）から、使う字だけを点の絵に直した。どれも SIL Open Font License 1.1。

# 寄り道「泡ほどきの夜」の Unity の側

REBELL 第3章の寄り道。住用から帰った夜、梨之迫 ほのかが、泡にとじこめられた糸をほどいて、お守りを縫い上げる、2D の泡パズル（全 12 面）。

- 動かすのは、Drive の外の `~/UnityProjects/awahodoki`（`~` は、自分のユーザーのフォルダー。Unity 6000.7.1f1・Web 書き出し）。Drive の中では動かさない（同期とぶつかる。日本語の道では、書き出しも失敗する）。
- `情報_紅蒼/rebell_src/unity/awa/` は、その写し。`Library`・`Temp`・`Logs`・`Builds` は写していない（開けば作られる）。
- **絵（`Assets/Awa/Resources/e0〜e2.bytes`、約 3.7 MB）は、ここには無い。** 組み上がった `bubble_night.html` に入っているので、GitHub には二重に載せていない。絵の台帳 `e.txt`（名前と置き場所）はある。絵を作る台本は `rebell_src/stages/awa/e/`。
- 題の前の読みこみ・操作・曲と音・本体とのやりとりは、ページの側（`rebell_src/stages/awa/`）。

## 直して、ゲームに入れるまで

1. C# だけの直しは、Unity が無くても絵にして見られる（遊びの決まりと描き方は、`UnityEngine` を使っていない。Unity は、四角を並べて描くだけの薄い台）。
2. 画面なしで書き出す: `Unity -batchmode -quit -projectPath … -executeMethod Builder.Batch`（約 50 秒。結果は `Builds/result.txt`、書き出しは `Builds/web`）。Unity の画面の中なら、メニュー「泡ほどきの夜」。
3. `python 情報_紅蒼/rebell_src/tools/make_awa.py` … 1 つの HTML（`情報_紅蒼/bubble_night.html`）に組む。

**曲・音・操作だけの直しなら、2 は要らない。** `make_awa.py` は、書き出しが手元に無いとき、いまの `bubble_night.html` から取り出して使う。

## 中身

| 場所 | 中身 |
|---|---|
| `Assets/Awa/Rules` | 遊びの決まり。盤 `Ban`・12 の面 `Men`（泡の並び・玉の数・仕掛け）・一投ごとの進み `Shoubu`（つながり、落ち、赤い目、潮、泥玉、封じ具、巻き取り機）・自動の遊び手 `Bot` |
| `Assets/Awa/Show` | 見せ方。流れと題と面えらび `App`・盤の上 `Dai*`（`DaiSikake` 仕掛け、`DaiYamaba` 12 面の山場、`DaiKaku` 描くところ）・会話 `Kaiwa`（台本 `HON`）・糸を返す所と朝 `Asa`・場所 `Basho`・ほのか `Hono`・粒 `Tubu`・絵と字を並べる道具 `E` |
| `Assets/Awa/Scripts` | Unity の側: はじまり `Boot`・四角を描く `Gamen`・ページとのつなぎ `Host`・Unity の画面の中で遊ぶときのキー `EditorKeys` |
| `Assets/Awa/Shaders` | 点の絵を描く `Shikaku`・光を重ねて仕上げる `Kasane` |
| `Assets/Plugins/WebGL/awa.jslib` | ページ（`window.AWA`）とのつなぎ目 |
| `Assets/Editor/Builder.cs` | Web へ書き出す決まり |

## 覚えておくこと

- 画面は 640 × 360 の点が元。横・縦・4 対 3 で広さが変わる。遊んでいる途中で向きが変わったら、場面ごとの `Kawaru` が受ける。
- 台詞やひとことの字を足したら、`rebell_src/stages/awa/e/kumi.py` で字の絵も作りなおす（使う字だけを入れてあるので、無い字は「？」になる）。
- 評価は、集めた星（36 のうち）で決まる: S 30・A 22・B 14・C 8。進み・星・貝・最高点は、ページが `localStorage` の `rebell_awahodoki_1_awa` に覚える（つづきコードには入らない）。
- **ページのどこかで、受けていない誤りが一つ起きると、Unity の読みこみの台本が英語の窓（alert）を出し、押すまでページごと止まる。** `rebell_src/stages/awa/boot.js` の `errorHandler` で受けて、窓を出させない。Unity から呼ばれるページの関数（`poll`・`oto`・`kyoku`・`yomu`・`kaku`・`yobu`）が誤りを外へ出すと、Unity はそのコマで動きをやめる。`main.js` で包んである。本当に止まった時と、絵を描く口を機械に取り上げられた時は、`main.js` の `miharu` が気づき、もどり方を出す。
- 画面のゆれは、はじめから「なし」。酔いやすい人のため、カメラは動かさない。
- 字の形は、DotGothic16（Copyright 2020 The DotGothic16 Project Authors）、Fusion Pixel Font 12px（Copyright (c) 2022, TakWolf）、大きな字は RocknRoll One（Copyright 2020 The RocknRoll Project Authors）、Kaisei Decol（Copyright 2020 The Kaisei Project Authors）、Jersey 20（Copyright 2023 The Soft Type Project Authors）から、使う字だけを点の絵に直した。どれも SIL Open Font License 1.1。

# 寄り道「月待ちの歌」の Unity の側

REBELL 第5章の寄り道（題は仮）。紅と蒼が紅い月で戦っている夜、角崎卿が、志布志の浜で、月の青に引かれて海から上がってくる影の群れを、和歌でしのぐ、2D のサバイバー（宵・夜半・暁の三幕と、結び、終わりのない夜）。

- 動かすのは、Drive の外の `~/UnityProjects/waka`（`~` は、自分のユーザーのフォルダー。Unity 6000.7.1f1・Web 書き出し）。Drive の中では動かさない（同期とぶつかる。日本語の道では、書き出しも失敗する）。
- `情報_紅蒼/rebell_src/unity/waka/` は、その写し。`Library`・`Temp`・`Logs`・`Builds` は写していない（開けば作られる）。
- **絵（`Assets/Waka/Resources/e0〜e2.bytes`）は、ここには無い。** 組み上がった `moon_vigil.html` に入っているので、GitHub には二重に載せていない。絵の台帳 `e.txt`（名前と置き場所）はある。絵を作る台本は `rebell_src/stages/waka/e/`。
- 題の前の読みこみ・操作・曲と音・本体とのやりとりは、ページの側（`rebell_src/stages/waka/`）。

## 直して、ゲームに入れるまで

1. C# だけの直しは、Unity が無くても絵にして見られる（`Rules` と `Show` は、`UnityEngine` を使っていない。Unity は、四角を並べて描くだけの薄い台）。
2. 画面なしで書き出す: `Unity -batchmode -projectPath … -executeMethod Builder.Batch`（書き出しは `Builds/web`、結果は `Builds/result.txt`）。
3. `python 情報_紅蒼/rebell_src/tools/make_waka.py` … 1 つの HTML（`情報_紅蒼/moon_vigil.html`）に組む。曲・音・操作だけの直しなら 2 は要らない。

## 中身

| 場所 | 中身 |
|---|---|
| `Assets/Waka/Rules` | 遊びの決まり。歌・技法・本歌取りの表 `Uta`・影の群れと歌の戦い `Ikusa`・おまかせで遊ぶ腕だめし `Bot` |
| `Assets/Waka/Show` | 見せ方。流れと題と幕えらびと歌の帖 `App`・戦う画面 `Tatakai`（描く所は `TatakaiKaku`）・物語の場面 `Hanasi`・ふきだし `Katari`・浜の夜 `Hama`・粒 `Tubu`・絵と字を並べる道具 `E` |
| `Assets/Waka/Scripts` | Unity の側: はじまり `Boot`・四角を描く台・ページとのつなぎ・Unity の画面の中で遊ぶときのキー |
| `Assets/Editor/Builder.cs` | Web へ書き出す決まり |

## 覚えておくこと

- 台詞や歌の字を足したら、`rebell_src/stages/waka/e/kumi.py` で字の絵も作りなおす（使う字だけを入れてある）。
- 評価は、集めた星（9 のうち）で決まる: S 9・A 7・B 5・C 4。進みと星と「終わりなき夜」の最高は、ページが `localStorage` の `rebell_waka_1_yoru` に覚える（つづきコードには入らない）。
- 月読の歌の結び「をちしめむはも」は、奈良県立万葉文化館の訓み（万葉集 巻十三 3245）。本によって読みがちがう。
- 字の形は、DotGothic16（Copyright 2020 The DotGothic16 Project Authors）、Fusion Pixel Font 12px（Copyright (c) 2022, TakWolf）、筆の字は Yuji Syuku・Yuji Boku（Copyright 2021 The Yuji Project Authors）、見出しは Shippori Mincho B1（Copyright 2021 The Shippori Mincho Project Authors）・Kaisei Decol（Copyright 2020 The Kaisei Project Authors）、数字は Jersey（Copyright 2023 The Soft Type Project Authors）から、使う字だけを点の絵に直した。どれも SIL Open Font License 1.1。

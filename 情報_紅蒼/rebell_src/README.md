# rebell_src の中身（2026-11-30 に整理）

| 場所 | 中身 |
|---|---|
| `build.py` / `template.html` | `js/*.js` を名前順につないで、`../index.html`（公開用）・`../REBELL_紅蒼交錯.html`・`dev/dev.html` を作る。`python rebell_src/build.py` |
| `js/` | ゲーム本体。番号の小さい順に読み込まれる（`00` 土台 → `05〜09` 絵のデータ → `10〜15` 音・背景 → `20〜38` キャラ・敵 → `40〜65` ステージ・ゲーム・画面・会話 → `70〜` シューティング → `90` 起動） |
| `stg/` | 第2章 第3話（喜入）のシューティングの断片。`tools/make_shooter.py` が `js/70_shooter.js` にまとめる（`build.py` が毎回やる） |
| `tools/` | 絵や地図から `js/` のファイルを作るスクリプト（`make_*.py` と、その下請けの `sprite_tools.py`・`mako_sheet.py`・`saki_sheet.py` など）。`python rebell_src/tools/make_xxx.py` |
| `dev/` | 開発確認用の軽い版（`*_dev.js`、`dev.html`）。`make_*.py` と `build.py` が作る |

## 足すときの置き場所
- **新しい素材の画像**: `../art/source/` に、中身が分かる英語の名前で置く（例: `saki-faces.png`。キャラ名-種類）。
- **新しいキャラの絵**: `tools/make_キャラ.py` を作り、`js/09_キャラ_art.js` を出す。動きは `js/3x_キャラ.js`。
- **新しいステージ・ゲームの種類**: `js/` に番号付きで足す（例: `71_vshooter.js`）。大きくなるものは `stg/` のように断片のフォルダを作り、`tools/` のスクリプトでまとめる。
- **会話**: いまは `js/65_talk.js` に全部ある。章が増えたら `65_talk_ch3.js` のように章ごとに分けてよい（名前順につながるので、そのまま動く）。
- **PV の動画**: リポジトリには入れない（GitHub は 1 ファイル 100MB まで。入れると履歴に残り続ける）。

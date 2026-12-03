# rebell_src の中身（2026-11-30 に整理）

| 場所 | 中身 |
|---|---|
| `build.py` / `template.html` | `js/*.js` を名前順につないで、`../index.html`（公開用）・`../REBELL_紅蒼交錯.html`・`dev/dev.html` を作る。`python rebell_src/build.py` |
| `js/` | ゲーム本体。番号の小さい順に読み込まれる（`00` 土台 → `05〜09` 絵のデータ → `10〜15` 音・背景 → `20〜38` キャラ・敵 → `40〜65` ステージ・ゲーム・画面・会話（`54_kcaptain.js` は外伝のボス「追っ手の隊長」、`57_stealth.js` は横スクロールの潜入のしくみ。名瀬が見下ろしになったので、いまは使っていない） → `70〜` シューティング・`72_race.js` 第2章 第5話のバイクレース（うしろから見る）・`73_chase.js` 第2章 第6話の逃走レース（横から見る）・`74_top_map.js` と `74_topdown.js` 第3章 第1話 名瀬の見下ろしステージ・`75_tide.js` 第3章 第2話 大浜海岸の月と潮のステージ → `90` 起動） |
| `stg/` | 第2章 第3話（喜入）のシューティングの断片。`tools/make_shooter.py` が `js/70_shooter.js` にまとめる（`build.py` が毎回やる） |
| `tools/` | 絵や地図から `js/` のファイルを作るスクリプト（`make_*.py` と、その下請けの `sprite_tools.py`・`mako_sheet.py`・`saki_sheet.py` など）。`python rebell_src/tools/make_xxx.py` |
| `dev/` | 開発確認用の軽い版（`*_dev.js`、`dev.html`）。`make_*.py` と `build.py` が作る |

## 足すときの置き場所
- **新しい素材の画像**: `../art/source/` に、中身が分かる英語の名前で置く（例: `saki-faces.png`。キャラ名-種類）。
- **新しいキャラの絵**: `tools/make_キャラ.py` を作り、`js/09_キャラ_art.js` を出す。動きは `js/3x_キャラ.js`。
- **新しいステージ・ゲームの種類**: `js/` に番号付きで足す（例: `71_vshooter.js`）。大きくなるものは `stg/` のように断片のフォルダを作り、`tools/` のスクリプトでまとめる。
- **BGM（録音）**: `../art/bgm/` の録音（m4a）を `tools/make_bgm_xxx.py` でくり返し用に切り出し、mp3 にして `js/09_bgm_xxx.js`（`window.REBELL_SCORES_EXTRA`）に埋め込む。`10_codex_audio.js` の `startFile()` が流し、`loopStart`〜`loopEnd` をくり返す。ステージ 1 の曲は `make_bgm_stage1.py`（2026-11-30。同じ曲の MIDI から、重ね音用の和音も取る）。
- **バイクの音**: レースのエンジンと風の音は `R.engine(on, 速さ, ターボ)`（`00_core.js`）→ `10_codex_audio.js` の `setEngine`。毎フレーム呼んでよい。0 で止まる。
- **つづきコード**: ステージを足したら `64_save.js` の `NST` と版（`FORM`）を見直す。版 4（2026-12-02、第3章 第1話 名瀬を足したとき）はコードを 16 文字にのばし、ランクを 6 進数でまとめて、ステージ 15 個（第3章の 5 つ）まで入る。16 個目からは、また版を上げる。2026-12-02 に外伝（`STAGES[11]`、ランクは `r11`）を足したので、残りは 12〜14 の 3 つ（第3章の第4話まで）。
- **見下ろしステージ（第3章 第1話 名瀬、2026-12-03）**: ステージに `shooter: 'top'` を付けると `R.TopDown`（`74_topdown.js`）が受けもつ。町の形・置き物・見張りの道・鍵や門の場所は `74_top_map.js`（1 マス 16 ドット、96×64 マス。当たりは 0 = 通れる / 1 = 高い物（見通せない）/ 2 = 低い物 / 3 = 水、`hide` = 物陰）。マップを直したら、全体の絵と「スタートからゴールまで歩けるか」を確かめること。小さい機兵の絵は `30_enemies.js` の `R.SPR.robotS`。タッチのボタンは `template.html` の `#touch.top`（`R.TopDown.pad`）。横スクロールだったころの部品（`57_stealth.js`・`40_stage.js` の `buildPort`）は残してあるが、使っていない。
- **月と潮のステージ（第3章 第2話 大浜海岸、2026-12-04）**: ステージに `shooter: 'tide'` を付けると `R.Tide`（`75_tide.js`）が受けもつ。↑ / ↓ で月を新月・半月・満月に変えると、水面の高さ（`SURF`）が変わる。地形（`GROUND`・`BOXES`・`PILLARS`）、いかだ・門・機兵・月のかけら・月の祠（チェックポイント）・少女の現れる場所は、ファイルの頭の `build()` にマス目（1 マス 16 ドット、210×30 マス）で書いてある。地形を直したら、「はじめからゴールまで行けるか」「どの月の形でも行き止まりにならないか」を確かめること。会話 `ohama`・`ohama_end` の台詞に付けた `ev`（sleep・night・rui・robots・surge・vanish・ebb・honoka）と `rpose` で、会話のあいだの場面（日が沈む・少女が現れる・満ち潮）が進む。少女（月詠 ルイ。名前の札は「？？？」）の絵は `tools/make_rui.py` → `js/09_rui_art.js`。曲は `10_codex_audio.js` の `moon`。タッチのボタンは `template.html` の `#touch.moon`（`R.Tide.pad = 'moon'`）。
- **古い映像の見た目**: ステージに `oldFilm: true` を付けると、世界の絵だけが色あせた古い映像のようになる（`90_main.js` の `oldFilm()`。HUD と会話の枠にはかからない）。いまは外伝だけ。足もとの霧・火の粉・黒い羽は `55_render.js` の `omen()`、空と城の目は `40_stage.js` の `castleSky` / `castleEye`。
- **外伝（ひとりで戦うステージ）**: ステージに `solo: 'kknight'` を付けると、蒼は出ず、紅の動きのまま絵と名前が騎士の黒瀬になる（`20_chars.js` の `R.setSkin`、絵は `tools/make_kknight.py` → `js/09_kknight_art.js`）。体力は `50_game.js` の `soloSetup` が預かり、外伝のあとに戻す。
- **外伝の作りこみ（2026-12-03）**: 前半が城の中の潜入、後半が城壁の逃走。ステージに `stealth: true` と `stealthTo`（潜入の区間の終わりの x）を付けると、そこまでだけ `57_stealth.js` の潜入のしくみが動く（`stealthMsg` = 案内の 1 行目、`stealthBgm` = そのあいだの曲）。`story: [{ x, key, force, end, msg }]` = ステージの途中で始まる会話（`50_game.js` の `updStageEvents`。`end: 'escape'` で潜入を終えて曲を替える）。`inner: [x, x, x]` = 城の中の絵（`40_stage.js` の `castleInside`。回廊・機兵の工房・作戦室の終わりの x。そのあいだは雨と羽を出さない）。敵 `'ksol'` = 追っ手の騎士（`54_kcaptain.js` の隊長の動きを軽くしたもの。絵は隊長の色ちがい）。
- **会話**: 台詞の 1 行は `{ who, face, text: [..] }`。ほかに `pose`（立ち姿）・`bg`（画面いっぱいの絵。`'photo'` = 黒瀬と騎士の写真、`'empire'` = 帝国の絵、`null` で消す）・`cap`（台詞の上に出す時代の字幕。外伝のはじめ）・`shot`（写真を撮る台詞。シャッターの音と白い光）・`exit` / `turn` / `sysErr` / `glow` / `appear` / `morph` / `manta` / `makoOut`。紅と蒼の `face` の名前は `tools/make_assets.py` の `FACES`（2026-12-03 に、表情シート 5・6 枚目の 12 個 blank / wonder / tehe / grin / cheer / warm、blank / dream / fluster / cool / cheer / tease を足した）。物語の決まりごと（時間の流れ・だれがどこにいるか・結界は 2 つ・騎士の呼び名・紋章の数）は、`65_talk.js` の各会話の上の注記と、台本（`tools/make_story_docx.py`）の「全体の構成と、時間の流れ」にある。いまは `js/65_talk.js` に全部ある。章が増えたら `65_talk_ch3.js` のように章ごとに分けてよい（名前順につながるので、そのまま動く）。
- **PV の動画**: リポジトリに載せるのは、タイトル画面の「PV を見る」が読む `PV/REBELL_PV_1分_720p.mp4`（約 30MB。2026-12-04 から中身は 4 分 32 秒の版〔第 7 版。第 6 版をもとに、題のあとに 3 つの章の地図を北から南へたどる場面、外伝の「鹿児島全土　管理計画」・兜の隊長の台詞・兜を脱ぐ直前の目もと、名瀬の潜入で倒した機兵を物陰へ隠す場面を足し、終わりの早回しを増やした。曲と長さは第 6 版と同じ〕。名前は `63_pv.js` が読むので「1分」のまま）だけ。ほかの版（1080p・30 秒版・見本の絵）は 2026-11-30 に履歴から消した。新しい動画は入れない（GitHub は 1 ファイル 100MB まで。入れると履歴に残り続ける）。PV を作り直すときは、同じ名前の 720p を 1 本だけ差し替える。

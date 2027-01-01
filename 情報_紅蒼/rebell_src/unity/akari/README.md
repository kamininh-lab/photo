# 寄り道「島灯りの空」の Unity の側

REBELL 第3章（奄美）の寄り道。古仁屋の次の日の夕方、紅と蒼が気球から飛びだし、布のつばさで、灯りの消えた奄美大島の上を飛んで、笠利の空港へ降りる 3D の滑空。高いほど速く、低いほど灯りが返る。

- 動かすのは、Drive の外の `~/UnityProjects/shimaakari`（Unity 6000.7.1f1・URP・Web 書き出し）。Drive の中では動かさない。
- `rebell_src/unity/akari/` は、その写し。`Library`・`Temp`・`Logs`・`Builds` は写していない。
- **島の高さ・岸・空中写真・家・道、紅と蒼の体と動きは、ここには無い。** ページから渡す箱にした物で、組み上がった `island_lights.html` に全部入っている。
- 画面の字・題・計器・地図・成績・曲と音・操作・会話は、ページの側（`rebell_src/stages/akari/`）。

## 直して、ゲームに入れるまで

1. Web へ書き出す（`Assets/Editor/Builder.cs` の `Builder.Batch`。`Builds/web` へ）。
2. `python tools/make_akari.py` … 1 つの HTML（`island_lights.html`）に組む。画面・ことば・曲だけを直した時は、これだけでよい。
3. `python tools/copy_akari_unity.py` … 直した物を、ここへ写しなおす。

速さと見え方の測り方は `Tools/sokudo/`（`hakaru.ps1`。画面を出さない Edge で、決まった場面を回る）。`-sc omoi` を付けると、物語の始まりの 10 秒で、絵が引っかかる元（重い GL の呼び出し）だけを書き出す。`-sc jun` を付けると、1 こまの描く順と塗りの中身だけを見る。灯りの「Tomo(kasa) 1/1」が、雲の「Kumo 1/771」より先に出れば、いまの元で書き出せている。 `-sc karui` を付けると、電話・iPad・学校の端末（メモリー 4 GB まで）のための軽い姿で動かす（ページの `boot.js` の `karui`。どの機械でも、ページの番地の後ろに `#karui` を付ければ試せる）。どの測り方でも、Unity の置き場（WebAssembly のメモリー）の大きさを書き出す（`omosa.js`）。置き場は、1 こまの中で使った分だけふえ、返らないので、大きな表は写しを作らずに読む（`Chiri.cs`） `-sc kiroku` を付けると、物語の始まりの 7 秒を、ブラウザーの記録（トレース）に取り、GPU の側で何に時間がかかったかを書き出す。 `-sc tobasu` は、題で待つ秒を変えて、話をとばして飛ぶ時のつかえを見る。

## 島の作り方（`Blender/`）

奄美大島を 1:1（65.5 km 四方）で作ってある。世界の座標は、X = 東、Z = 北、Y = 上、もとは南西のすみ（UTM52）。

- `Blender/*.py` … Blender の台本。`shima.py` 島の形と光の下ごしらえ、`mono.py` 気球・空港・提灯などの形、`ki.py` 木 8 種（いま使うのは、そのうち 5・6 番）、`ki2.py` 手前の木 6 種（葉の束を 1 つずつ組んだ新しい形。`ki_matome.py <絵の置き場>` でまとめる）、`kusa.py` 草、`chizu.py` ページの小さな地図、`miru.py` 見なおし用の絵。`kata.py` は共通の道具。
- `Blender/chizu/*.py` … 地図の資料から、箱を作る台本。標高（`comp.py`）、空中写真の色と 1 点 1 m の写真（`iro3.py`・`jimen2.py`・`chika.py`）、海の底（衛星写真から）、建物・道・車（`ie1.py`・`michi2.py`・`kuruma.py`）、集落と街灯（`pack3.py`）、雲と細かい肌（`kumo2.py`・`kumo_maru.py`・`kome.py`）、年のちがう写真の色をそろえる表（`kumi.py`）、1 点 1 m の写真を足す（`chika_tasu.py`）、家の足もとのかげを写真に焼く（`ie_kage.py`。`chika_tasu.py` の後に 1 回だけ）、地図の継ぎ目で切れた住用の川をつなぐ（`kawa_naosu.py`。`ie_kage.py` の後に 1 回だけ）、空の色の表（`sora.py`）、家のまわりのブロック塀と生け垣の場所（`hei.py`。本物の塀の記録ではなく、家・道・水をよけ、写真の緑の所は生け垣にして置いた物）、川の水ぎわまで森を茂らせる（`mori_kawa.py`。`pack1.py` の後。続けて `avif.py kage`）、木の絵の穴うめ（`ki_ana.py`）、AVIF へのつめ（`avif.py`）。
- 集落や道を直した時の順番: `pack3.py` → `pack4.py` → `avif.py niji` → `Blender/chizu.py`。

木を 1 本ずつ立てるには遠い森（落下の時、高い所、3 km の先）は、始まりの時に `Scripts/Game/Juka.cs` が作る「樹冠」の絵で、木の頭の一つ一つに低い日をあてる。くりかえし 512 m。日の方角（288 度）は焼いてあるので、日の道を変える時は、ここも変える。

見た目の決まり: 景色は写真の質感（空中写真と、実測の海の色。光は空の計算から）。紅・蒼・ほのかは原画どおりのセルルックで、光の色と影だけを景色に合わせる。

出どころ（ゲームの題の画面にも書く。消さないこと）:

- 国土地理院（標高タイル・空中写真）を加工して作成
- Overture Maps Foundation／© OpenStreetMap contributors（ODbL。建物・道）
- Copernicus DEM（ESA。沖の島かげなど）、Contains modified Copernicus Sentinel data

## 決めていること

- 月詠 ルイの正体・この先の話には触れない。紅い月は、いつもの夜の月。青い月は、まだ出ない。
- 島の言い伝えを、勝手に作らない。景色のそえ書きは、言いきれる事だけにする。

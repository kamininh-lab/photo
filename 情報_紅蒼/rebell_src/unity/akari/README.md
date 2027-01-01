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

## 島の作り方（`Blender/`）

奄美大島を 1:1（65.5 km 四方）で作ってある。世界の座標は、X = 東、Z = 北、Y = 上、もとは南西のすみ。`Blender/` の台本が、地図の資料から、Blender の中で島・気球・空港・集落を組み、箱へ書き出す。

出どころ（ゲームの題の画面にも書く。消さないこと）:

- 国土地理院（標高タイル・空中写真）を加工して作成
- Overture Maps Foundation／© OpenStreetMap contributors（ODbL。建物・道）
- Copernicus DEM（ESA。沖の島かげなど）、Contains modified Copernicus Sentinel data

## 決めていること

- 月詠 ルイの正体・この先の話には触れない。紅い月は、いつもの夜の月。青い月は、まだ出ない。
- 島の言い伝えを、勝手に作らない。景色のそえ書きは、言いきれる事だけにする。

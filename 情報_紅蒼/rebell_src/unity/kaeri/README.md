# 寄り道「ふたつの空席」の Unity の側

REBELL 第5章（大隅）の寄り道。外伝「月の裏側」のあと、大倉 咲とひなたが、空の星砂号で、崩れる月の基地から地球へ帰る、3D の脱出飛行。六つの場面を、止まらずに飛びぬける。

- 動かすのは、Drive の外の `~/UnityProjects/kaeri`（`~` は、自分のユーザーのフォルダー。Unity 6000.7.1f1・URP・Web 書き出し）。Drive の中では動かさない（同期とぶつかる）。
- `情報_紅蒼/rebell_src/unity/kaeri/` は、その写し。`Library`・`Temp`・`Logs`・`Builds` は写していない（開けば作られる）。
- **星砂号・谷・艦隊・陸の形と、絵は、ここには無い。** Blender で作って、ページから渡す箱（`Packs/`）にした物で、組み上がった `homeward.html` に全部入っている。
- 画面の字・題・計器・成績・曲と音・操作・無線のことばは、ページの側（`情報_紅蒼/rebell_src/stages/kaeri/`）。

だから、**Unity で書き出しなおすのは、遊びの決まり（C#）と塗り方（シェーダー）を直した時だけ**。画面・ことば・曲・操作を直すときは、`make_kaeri.py` だけでよい（手元に無い物は、いまの `homeward.html` から取り出して使う）。

## 直して、ゲームに入れるまで

1. Web へ書き出す（`Assets/Editor/Builder.cs`。`Builds/web` へ）。書き出しているあいだは、`Assets` の中を変えない。
2. `python 情報_紅蒼/rebell_src/tools/make_kaeri.py` … 1 つの HTML（`情報_紅蒼/homeward.html`）に組む。
3. `python 情報_紅蒼/rebell_src/tools/copy_kaeri_unity.py` … 直した物を、ここへ写しなおす。

## 中身

台本と道具は `Assets/Kaeri/Scripts`、塗り方は `Assets/Kaeri/Shaders`、ページとのつなぎ目は `Assets/Plugins/WebGL/kaeri.jslib`（ページの側は `window.KAERI`）、書き出しの決まりは `Assets/Editor/Builder.cs`。それぞれの役目は、ファイルの頭に書いてある。

## 決めていること

- 紅と蒼の行方と、ふたりが残ったわけは、どこにも書かない。
- 画面のゆれは、はじめから「なし」、地平のかたむきは「少し」（酔いにくくする）。休みの画面で変えられる。

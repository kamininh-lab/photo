# -*- coding: utf-8 -*-
"""第5章 第1話・第2話に出る「運び手の隊長」（帝国騎士・別鎧）の会話の顔を作って js/09_hakobi_art.js にする。
使い方:  python rebell_src/tools/make_hakobi.py [確認用の画像を出すフォルダ]

2026-12-17 の要望（原文）:「あと、ステージ１と２で出てくる騎士の顔グラフィックは、下記のものを作成して。
  "…\\art\\source\\帝国\\IMG_5606.PNG"  "…\\art\\source\\帝国\\帝国騎士_ドット絵と動作プレビュー"  "…\\art\\source\\帝国\\IMG_5605.PNG"」

シート（art/source/帝国。もとの名前のまま）:
  IMG_5605.PNG（2336x1752）… 敵顔グラフィック素材集［別鎧Ver.・帝国騎士］。8 枚の顔
      1 通常・冷徹 / 2 威圧・睨み / 3 嘲笑・不敵 / 4 激昂・咆哮 / 5 呪刻解放・暴走 / 6 苦悶・被弾 / 7 沈黙・冷徹 / 8 兜損壊・決着
  IMG_5606.PNG（2336x1752）… 敵カットイン素材集［別鎧Ver.］。4 枚（通常・威圧 / 脅迫・蔑視 / 激昂・戦意 / 攻撃カットイン）
  帝国騎士_ドット絵と動作プレビュー … 動くドット絵（96 コマ）。こちらは 2026-12-14 から 09_kknight_art.js（make_kknight.py）が読んでいて、
      佐多岬・雄川の滝の隊長と兵も、そのコマを使っている（87_sata_draw.js・88_ogawa_draw.js）。ここでは作らない。

作り:
  ・会話の帯の顔の枠（450x306）に合わせて、顔の絵の上の方（兜と肩）を横長に切り出す。飾りの枠と下の説明の字は入れない。
  ・表情の名前（65_talk.js の face）: normal 通常 / calm 沈黙 / scorn 嘲笑 / pain 苦悶 / anger 激昂 / glare 威圧 / berserk 暴走 / broken 兜損壊。
      カットインの 4 枚は cut1〜cut4（cut4 = 攻撃）。
  ・どの絵をどの表情に当てるかは、シートの題のとおり（calm = 7 沈黙・冷徹 は、私が当てた）。
"""
import os, sys, io, base64
from PIL import Image

HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))      # rebell_src
SRC = os.path.join(os.path.dirname(HERE), 'art', 'source', '帝国')
OUT = os.path.join(HERE, 'js', '09_hakobi_art.js')
SIZE = (450, 306)
# 顔のシート: 枠の内がわ（シートの座標）。横 4 x 縦 2
FX = [(92, 564), (650, 1122), (1208, 1680), (1764, 2236)]
FY = [(412, 896), (1076, 1560)]
FACES = ['normal', 'glare', 'scorn', 'anger', 'berserk', 'pain', 'calm', 'broken']
FACE_TOP = 6      # 枠の内がわの上から、何ドット下げて切るか
# カットインのシート: 兜のまわり（斜めの枠と字をさける）
CUTS = {'cut1': (780, 120, 1300, 474), 'cut2': (1570, 140, 2150, 534), 'cut3': (420, 930, 1040, 1352), 'cut4': (1470, 900, 2130, 1349)}


def fit(im, box):
    x0, y0, x1, y1 = box
    w = x1 - x0; h = round(w * SIZE[1] / SIZE[0])
    return im.crop((x0, y0, x1, y0 + h)).resize(SIZE, Image.LANCZOS)


def b64(im):
    buf = io.BytesIO(); im.save(buf, 'WEBP', quality=84, method=6)
    return 'data:image/webp;base64,' + base64.b64encode(buf.getvalue()).decode('ascii')


def main():
    faces = Image.open(os.path.join(SRC, 'IMG_5605.PNG')).convert('RGB')
    cuts = Image.open(os.path.join(SRC, 'IMG_5606.PNG')).convert('RGB')
    pics = {}
    for n, name in enumerate(FACES):
        x0, x1 = FX[n % 4]; y0, y1 = FY[n // 4]
        pics[name] = fit(faces, (x0, y0 + FACE_TOP, x1, y1))
    for name, box in CUTS.items():
        pics[name] = fit(cuts, box)
    lines = ['// tools/make_hakobi.py が生成したファイル（手で編集しない）。運び手の隊長（帝国騎士・別鎧。第5章 第1話・第2話）の会話の顔',
             '//   pics: normal 通常 / calm 沈黙 / scorn 嘲笑 / pain 苦悶 / anger 激昂 / glare 威圧 / berserk 暴走 / broken 兜損壊 / cut1〜cut4 カットイン（450x306）',
             'window.REBELL_HAKOBI = {', '  pics: {']
    for k, im in pics.items():
        lines.append('    %s: "%s",' % (k, b64(im)))
    lines += ['  }', '};', '']
    with open(OUT, 'w', encoding='utf-8', newline='') as f:
        f.write('\n'.join(lines))
    print('wrote', OUT, os.path.getsize(OUT) // 1024, 'KB', list(pics))
    if len(sys.argv) > 1:
        sheet = Image.new('RGB', (SIZE[0] * 4 + 50, SIZE[1] * 3 + 40), (20, 20, 30))
        for i, (k, im) in enumerate(pics.items()):
            sheet.paste(im, (10 + (i % 4) * (SIZE[0] + 10), 10 + (i // 4) * (SIZE[1] + 10)))
        p = os.path.join(sys.argv[1], 'hakobi_check.png'); sheet.save(p); print('check', p)


if __name__ == '__main__':
    main()

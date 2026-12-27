# -*- coding: utf-8 -*-
"""題の画面の一枚絵（重ねる絵と、動きの地図）を、js/07_title_art.js にまとめる。動かすのは js/68_title.js。

  使い方:  python rebell_src/tools/make_title.py      … art/source/タイトル画面/ の PNG を読む（art/ は公開していないので、公開リポジトリだけでは動かない）

絵の出どころ（どれも、もとからある原画と素材だけ。新しく生成した絵は無い）:
  紅・蒼・街と魔法陣 = 「ポスター_ネオンの街.png」から切り抜いた物（二人の重なりと姿は、このみさんの「紅と蒼_原画.jpg」のまま）
                     紅の左目の下に出ていた縦の線だけは、原画に無いので消した
  二人の目もと      = 同じポスターを、手元で 4 倍に広げて切り出した物
  空               = 帝国の学院の夜景。もとの赤い月は消して、噴煙の桜島と学院だけを使う
  二つの月          = 同じ夜景の赤い月と、ポスターの青い月。回しても むらが目立たないように、明るさをならしてある
  月の少女の影      = 月詠 ルイの立ち絵の、輪かくだけ。題では名前を出さない

動きの地図（「…_動き.png」）は、絵の代わりに数を入れた画像。圧縮で値が変わらないように、可逆の WebP で入れる:
  紅・蒼・街 … 赤と緑 = 風で動く向きと大きさ（128 = 動かない。はしの 255 で amp px）、青 = 波が届くまでの遅れ
  空         … 赤と緑 = 噴煙・雲・溶岩の流れる向きと速さ、青 = 脈打つ光（溶岩・火口・塔の炎・窓）
"""
import base64, io, os
from PIL import Image
import art_find

HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))      # rebell_src
OUT = os.path.join(HERE, 'js', '07_title_art.js')
# 名前: (絵, 置く所 [x, y, 幅, 高さ]（1920 × 1080 の画面の上）, 画質。0 = 可逆（動きの地図）)
ART = {
    'sky': ('タイトル_空.png', (0, 0, 1920, 1080), 82),
    'skyMap': ('タイトル_空_動き.png', None, 0),
    'red': ('タイトル_紅い月.png', (166, -92, 476, 476), 84),      # 月の置き場所は、このみさんの原画の二つの円の重なり
    'blue': ('タイトル_青い月.png', (536, 56, 412, 412), 84),
    'girl': ('タイトル_月の少女の影.png', (770, 92, 97, 240), 70),
    'city': ('タイトル_街と魔法陣.png', (-16, 288, 1032, 816), 82),
    'cityMap': ('タイトル_街と魔法陣_動き.png', None, 0),
    'kurenai': ('タイトル_紅.png', (16, -12, 640, 1072), 86),
    'kurenaiMap': ('タイトル_紅_動き.png', None, 0),
    'aoi': ('タイトル_蒼.png', (40, 380, 972, 724), 86),
    'aoiMap': ('タイトル_蒼_動き.png', None, 0),
    'cutK': ('タイトル_紅の目.png', (0, 0, 1360, 480), 80),      # 登場のはじめに出る、二人の目もと
    'cutA': ('タイトル_蒼の目.png', (0, 0, 1360, 480), 80),
}


def data(im, q):
    b = io.BytesIO()
    if q:
        im.save(b, 'WEBP', quality=q, method=6, alpha_quality=92)
    else:
        im.convert('RGB').save(b, 'WEBP', lossless=True, quality=100, method=6)
    return 'data:image/webp;base64,' + base64.b64encode(b.getvalue()).decode('ascii')


def main():
    with open(OUT, 'w', encoding='utf-8', newline='\n') as f:
        f.write('// make_title.py が生成したファイル（手で編集しない）。題の画面の一枚絵: 名前: [[x, y, 幅, 高さ], 絵]（1920 × 1080 の画面の上の場所。…Map は動きの地図）\n')
        f.write('window.REBELL_TITLE = {\n')
        for k, (name, box, q) in ART.items():
            s = data(Image.open(art_find.find(name)), q)
            f.write('  %s: [%s, "%s"],\n' % (k, list(box) if box else 'null', s)); print(k, len(s) // 1024, 'KB')
        f.write('  amp: 9\n};\n')
    print('wrote', OUT, os.path.getsize(OUT) // 1024, 'KB')


if __name__ == '__main__':
    main()

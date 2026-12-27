# -*- coding: utf-8 -*-
"""題の画面の一枚絵（重ねる絵と、動きの地図）を、js/07_title_art.js にまとめる。動かすのは js/68_title.js。

  使い方:  python rebell_src/tools/make_title.py      … art/source/タイトル画面/ の PNG を読む（art/ は公開していないので、公開リポジトリだけでは動かない）

絵の出どころ（どれも、もとからある原画と素材だけ。新しく生成した絵は無い）:
  紅・蒼・街と魔法陣 = 「ポスター_ネオンの街.png」から切り抜いた物（二人の重なりと姿は、このみさんの「紅と蒼_原画.jpg」のまま）
                     紅の左目の下に出ていた縦の線だけは、原画に無いので消した
  二人の目もと      = 同じポスターを、手元で 4 倍に広げて切り出した物
  空               = 帝国の学院の夜景。もとの赤い月は消して、噴煙の桜島と学院だけを使う
  二つの月          = 同じ夜景の赤い月と、ポスターの青い月。回しても むらが目立たないように、明るさをならしてある
  二つの月の影      = ここには無い。その場で組み立てる立体（js/67_title_dragon.js・67_title_lady.js。2026-12-28 に、止まった絵から作りなおした）

動きの地図（「…_動き.png」）は、絵の代わりに数を入れた画像。圧縮で値が変わらないように、可逆の WebP で入れる:
  紅・蒼・街 … 赤と緑 = 風で動く向きと大きさ（128 = 動かない。はしの 255 で amp px）、青 = 波が届くまでの遅れ
  空         … 赤と緑 = 噴煙・雲・溶岩の流れる向きと速さ、青 = 脈打つ光（溶岩・火口・塔の炎・窓）

城壁の足場（2026-12-28）: 右下でドット絵の仲間たちが動く（js/67_title_play.js）ので、門の前の、床の見えない所（二つの青い灯の塔の間）に、
  同じ絵の右の城壁を写して、ひと続きの足場にする。元の PNG は変えず、ここで重ねる（walkway）。動きの地図も同じ所を写す。
"""
import base64, io, os
from PIL import Image, ImageDraw
import art_find

HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))      # rebell_src
OUT = os.path.join(HERE, 'js', '07_title_art.js')
# 名前: (絵, 置く所 [x, y, 幅, 高さ]（1920 × 1080 の画面の上）, 画質。0 = 可逆（動きの地図）)
ART = {
    'sky': ('タイトル_空.png', (0, 0, 1920, 1080), 82),
    'skyMap': ('タイトル_空_動き.png', None, 0),
    'red': ('タイトル_紅い月.png', (166, -92, 476, 476), 84),      # 月の置き場所は、このみさんの原画の二つの円の重なり
    'blue': ('タイトル_青い月.png', (536, 56, 412, 412), 84),
    'city': ('タイトル_街と魔法陣.png', (-16, 288, 1032, 816), 82),
    'cityMap': ('タイトル_街と魔法陣_動き.png', None, 0),
    'kurenai': ('タイトル_紅.png', (16, -12, 640, 1072), 86),
    'kurenaiMap': ('タイトル_紅_動き.png', None, 0),
    'aoi': ('タイトル_蒼.png', (40, 380, 972, 724), 86),
    'aoiMap': ('タイトル_蒼_動き.png', None, 0),
    'cutK': ('タイトル_紅の目.png', (0, 0, 1360, 480), 80),      # 登場のはじめに出る、二人の目もと
    'cutA': ('タイトル_蒼の目.png', (0, 0, 1360, 480), 80),
}

# 城壁の足場: 元の場所 [x, y, 幅, 高さ] を、WALL_TO の場所へ写す。WALL_TOP = 上のへり（左はし・右はしの y。元の場所の左上から）、MERLON = へりの上の四角い出っぱり [左, 右, 上]
WALL, WALL_TO = (1424, 962, 285, 118), (1056, 965)
WALL_TOP = (25.4, 17.6)
MERLON = [(0, 16, 19), (27, 46, 18), (54, 66, 16.4), (76.4, 91.6, 16), (100, 113.6, 14.8), (121.2, 140, 13.2), (149.2, 161.6, 12.8), (171.4, 191, 12), (198, 209.6, 11.2), (223.4, 242.8, 8.8), (253, 266, 9.2), (276, 285, 8.8)]


def walkway(im, rim):
    """右の城壁を、門の前の足場として写す。im は空の絵か、その動きの地図（大きさは自由）。rim = へりに、うしろの幕の紫の光を細くのせる"""
    k = im.width / 1920; W, H = round(WALL[2] * k), round(WALL[3] * k); Q = 4      # Q 倍の大きさで形を描いてから縮め、ふちをなめらかにする
    part = im.crop(tuple(round(v * k) for v in (WALL[0], WALL[1], WALL[0] + WALL[2], WALL[1] + WALL[3]))).resize((W, H))
    def shape(dy):
        m = Image.new('L', (W * Q, H * Q)); d = ImageDraw.Draw(m); q = k * Q
        d.polygon([(0, (WALL_TOP[0] + dy) * q), (WALL[2] * q, (WALL_TOP[1] + dy) * q), (WALL[2] * q, H * Q), (0, H * Q)], fill=255)
        for a, b, t in MERLON:
            d.rectangle((a * q, (t + dy) * q, b * q, (WALL_TOP[0] + dy + 2) * q), fill=255)
        return m.resize((W, H), Image.LANCZOS)
    at = tuple(round(v * k) for v in WALL_TO); m = shape(0)
    if rim:
        part = Image.composite(part, Image.blend(part, Image.new('RGB', part.size, (150, 74, 190)), 0.55), shape(1.2))
    im.paste(part, at, m)
    return im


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
            im = Image.open(art_find.find(name))
            if k in ('sky', 'skyMap'):
                im = walkway(im.convert('RGB'), k == 'sky')
            s = data(im, q)
            f.write('  %s: [%s, "%s"],\n' % (k, list(box) if box else 'null', s)); print(k, len(s) // 1024, 'KB')
        f.write('  amp: 9\n};\n')
    print('wrote', OUT, os.path.getsize(OUT) // 1024, 'KB')


if __name__ == '__main__':
    main()

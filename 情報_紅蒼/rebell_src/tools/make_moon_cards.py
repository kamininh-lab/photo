# -*- coding: utf-8 -*-
"""志布志「紅い月へ」の分かれ道の絵（札）を作る → rebell_src/stages/moon/moon_card.js

  もとは、このゲームの 3D の画面を撮った写真（rebell_src/dev/moon_cdp/play.js で撮る。照準の印は消す）。
  使い方: python rebell_src/tools/make_moon_cards.py 石の帯.jpg 光の道.jpg
"""
import base64, io, os, sys
from PIL import Image, ImageEnhance

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.normpath(os.path.join(HERE, '..', 'stages', 'moon', 'moon_card.js'))
W, H = 528, 374


def card(path):
    im = Image.open(path).convert('RGB')
    k = max(W / im.width, H / im.height)
    im = im.resize((round(im.width * k), round(im.height * k)), Image.LANCZOS)
    x, y = (im.width - W) // 2, (im.height - H) // 2
    im = ImageEnhance.Sharpness(im.crop((x, y, x + W, y + H))).enhance(1.25)
    b = io.BytesIO()
    im.save(b, 'WEBP', quality=76, method=6)
    return 'data:image/webp;base64,' + base64.b64encode(b.getvalue()).decode('ascii')


def main():
    js = '// 自動生成: rebell_src/tools/make_moon_cards.py（このゲームの 3D の画面を撮った絵）。手で直さない\n(function (root) { root.MOON.CARD = {\n'
    js += ',\n'.join("  %s: '%s'" % (n, card(p)) for n, p in zip(('belt', 'light'), sys.argv[1:3]))
    js += '\n}; })(typeof window !== \'undefined\' ? window : globalThis);\n'
    with open(OUT, 'wb') as f:
        f.write(js.encode('utf-8'))
    print('wrote', OUT, len(js) // 1024, 'KB')


if __name__ == '__main__':
    main()

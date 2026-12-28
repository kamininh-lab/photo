# -*- coding: utf-8 -*-
"""題の二つの月の影（紅い月の龍と、青い月の少女）の、形と絵を、js/07_title_shadow.js にまとめる。動かすのは js/67_title_dragon.js・67_title_lady.js、描くのは 67_title_scene.js。

  使い方:  python rebell_src/tools/make_title_shadow.py [確認用の絵を出すフォルダ]
           … art/source/ の絵を読む（art/ は公開していないので、公開リポジトリだけでは動かない）

2026-12-29 の要望「タイトルの月の影の龍と月詠ルイが少し雑なので、これを作りこめるだけ作りこんでください。」で作りなおした。
絵の出どころ（どれも、もとからある公式の絵だけ。新しく生成した絵は無い）:
  少女 = 「青月と紅月の背中合わせ決戦.png」。顔・腕・えり・ケープ・スカートを、輪郭どおりに 15 の部品へ切り分け、髪は毛束ごとの帯に描きなおす（make_shadow_lady.py）
  龍   = 「龍_ドット絵.png」の体つきと、「大森茉子_場面絵_龍との戦い.png」の頭・角・うろこ・爪・胸の魔法陣・翼。立体に彫りなおし、頭には場面絵の筆づかいをそのままはる（make_shadow_dragon.py）
"""
import base64, io, json, os, sys
import numpy as np
from PIL import Image
import make_shadow_lady, make_shadow_dragon

HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))      # rebell_src
OUT = os.path.join(HERE, 'js', '07_title_shadow.js')


def text(a):
    return base64.b64encode(np.ascontiguousarray(a).tobytes()).decode('ascii')


def webp(im, q):
    b = io.BytesIO(); im.save(b, 'WEBP', quality=q, method=6, alpha_quality=95, exact=True)
    return 'data:image/webp;base64,' + base64.b64encode(b.getvalue()).decode('ascii')


def main():
    peek = sys.argv[1] if len(sys.argv) > 1 else None
    if peek: os.makedirs(peek, exist_ok=True)
    L = ['// 題の二つの月の影（龍と少女）の、形と絵。tools/make_title_shadow.py が作る。手で直さない。', 'window.REBELL_SHADOW = {']
    for key, mod in (('dragon', make_shadow_dragon), ('lady', make_shadow_lady)):
        d = mod.build(peek); size = 0
        L.append('  %s: {' % key)
        for k, v in d.items():
            if isinstance(v, np.ndarray): s = "'" + text(v) + "'"
            elif isinstance(v, tuple): s = "'" + webp(*v) + "'"
            else: s = json.dumps(v, ensure_ascii=False, separators=(',', ':'))
            size += len(s); L.append('    %s: %s,' % (k, s))
        L.append('  },'); print('%s: %d KB' % (key, size // 1024))
    L.append('};')
    with open(OUT, 'w', encoding='utf-8', newline='\n') as f:
        f.write('\n'.join(L) + '\n')
    print(OUT, os.path.getsize(OUT) // 1024, 'KB')


if __name__ == '__main__':
    main()

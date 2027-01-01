# -*- coding: utf-8 -*-
"""指宿の寄り道「竜宮の海へ」（ryugu_sea.html）の会話に出す顔を作る。

  もとの絵は、本体に入っている公開ずみの顔グラフィックだけ（js/05_assets.js の face_k_○○・face_a_○○）。新しい素材は使わない。
  要る顔は stages/ryugu/talk.js の k('名前', …)・a('名前', …) から数える（使わない顔は入れない）。書き出し先: rebell_src/stages/ryugu/faces.js

使い方:  python -X utf8 rebell_src/tools/make_ryugu_faces.py
"""
import base64, io, os, re, sys
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__)); SRC = os.path.normpath(os.path.join(HERE, '..'))
OUT = os.path.join(SRC, 'stages', 'ryugu', 'faces.js'); W, H = 300, 250


def main():
    talk = open(os.path.join(SRC, 'stages', 'ryugu', 'talk.js'), encoding='utf-8').read()
    need = sorted(set(re.findall(r"(?<![\w.])([ka])\('(\w+)'", talk)))
    art = open(os.path.join(SRC, 'js', '05_assets.js'), encoding='utf-8').read(); out = {}
    for w, f in need:
        m = re.search(r"""["']?face_%s_%s["']?\s*:\s*["']data:image/\w+;base64,([^"']+)["']""" % (w, f), art)
        if not m: sys.exit('顔が見つかりません: face_%s_%s' % (w, f))
        im = Image.open(io.BytesIO(base64.b64decode(m.group(1)))).convert('RGB'); k = max(W / im.width, H / im.height); im = im.resize((round(im.width * k), round(im.height * k)), Image.LANCZOS)
        x = (im.width - W) // 2; y = min(im.height - H, round((im.height - H) * 0.3)); b = io.BytesIO(); im.crop((x, y, x + W, y + H)).save(b, 'WEBP', quality=80, method=6)
        out[('kurenai_' if w == 'k' else 'aoi_') + f] = 'data:image/webp;base64,' + base64.b64encode(b.getvalue()).decode('ascii')
    L = ['// 会話の顔（tools/make_ryugu_faces.py が作る。手で直さない）。もとは、公開ずみの本体の絵だけ', '(function (G) { G.RYUGU = G.RYUGU || {}; G.RYUGU.FACES = {'] + ["  %s: '%s'," % q for q in out.items()] + ["}; })(typeof window !== 'undefined' ? window : globalThis);"]
    with io.open(OUT, 'w', encoding='utf-8', newline='\n') as fo: fo.write('\n'.join(L) + '\n')
    print('顔 %d 枚 → %s (%d KB)' % (len(out), OUT, os.path.getsize(OUT) // 1024))


if __name__ == '__main__':
    main()

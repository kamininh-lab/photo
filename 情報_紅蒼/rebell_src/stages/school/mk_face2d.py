# -*- coding: utf-8 -*-
"""会話に出す顔の絵を集めて、src/t_face.js を作る。もとは、公開ずみの本体の絵だけ（新しい素材は使わない）
   紅・蒼 = js/05_assets.js の face_k_○○・face_a_○○ ／ 昔の四角 = js/09_shikaku_art.js の smile・serious・shout・waver（味方だったころの、青い背景の顔）
   使い方: python mk_face2d.py [rebell_src の場所]"""
import base64, io, os, re, sys
from PIL import Image
here = os.path.dirname(os.path.abspath(__file__)); R = sys.argv[1] if len(sys.argv) > 1 else os.path.join(here, '..', '..')
W, H = 330, 220
def crop(b64, top=0.3):
    im = Image.open(io.BytesIO(base64.b64decode(b64))).convert('RGB'); k = max(W / im.width, H / im.height); im = im.resize((round(im.width * k), round(im.height * k)), Image.LANCZOS); x = (im.width - W) // 2; y = min(im.height - H, round((im.height - H) * top)); b = io.BytesIO(); im.crop((x, y, x + W, y + H)).save(b, 'WEBP', quality=82, method=6); return base64.b64encode(b.getvalue()).decode('ascii')
def main():
    src = ''.join(open(os.path.join(here, 'src', f), encoding='utf-8').read() for f in os.listdir(os.path.join(here, 'src')) if f.startswith('k_') or f in ('f_game.js', 'h_words.js'))
    art = open(os.path.join(R, 'js', '05_assets.js'), encoding='utf-8').read(); out = {}; miss = []
    for w, k in (('K', 'k'), ('A', 'a')):
        for f in sorted(set(re.findall(r"\['%s', '(\w+)'" % w, src))):
            m = re.search(r"""["']?face_%s_%s["']?\s*:\s*["']data:image/\w+;base64,([^"']+)["']""" % (k, f), art)
            if m: out[w + '_' + f] = crop(m.group(1))
            else: miss.append(w + '_' + f)
    sk = open(os.path.join(R, 'js', '09_shikaku_art.js'), encoding='utf-8').read()
    for f in ('smile', 'serious', 'shout'):
        m = re.search(r"""["']?%s["']?\s*:\s*["']data:image/\w+;base64,([^"']+)["']""" % f, sk); out['S_' + f] = crop(m.group(1), 0.3)
    if miss: sys.exit('顔が見つかりません: ' + ' '.join(miss))
    L = ["'use strict';", '// 会話の顔（mk_face2d.py が作る。手で直さない）。もとは、公開ずみの本体の絵だけ', 'const FACE = {'] + ["  %s: 'data:image/webp;base64,%s'," % q for q in out.items()] + ['};']
    p = os.path.join(here, 'src', 't_face.js'); open(p, 'w', encoding='utf-8', newline='\n').write('\n'.join(L) + '\n'); print('顔 %d 枚 → %d KB' % (len(out), os.path.getsize(p) // 1024), ' '.join(out))
if __name__ == '__main__': main()

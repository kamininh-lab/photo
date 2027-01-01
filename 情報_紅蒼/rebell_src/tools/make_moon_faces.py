# -*- coding: utf-8 -*-
"""第5章 第6話 志布志（moon_flight.html）の会話と無線で出す顔とカットインを作る。

  もとの絵は、本体と花札のページにすでに入っている公開ずみの画像だけ（新しい素材は使わない）:
    紅・蒼 … js/05_assets.js の face_k_ / face_a_　 咲・ひなた・三ノ宮先生・たまりん・角崎卿 … js/09_*_art.js の pics
    千鶴 … stages/hana/hana_art.js の face_c_　　カットイン … stages/hana/hana_art.js の cut_kurenai・cut_aoi・cut_moon
  要る顔は stages/moon/moon_talk.js の台本から数える（使わない顔は入れない）。書き出し先: rebell_src/stages/moon/moon_face.js

使い方:  python rebell_src/tools/make_moon_faces.py
"""
import base64, io, os, re, sys
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__)); SRC = os.path.normpath(os.path.join(HERE, '..'))
OUT = os.path.join(SRC, 'stages', 'moon', 'moon_face.js'); W, H = 300, 250
FROM = {'kurenai': ('js/05_assets.js', None, 'face_k_'), 'aoi': ('js/05_assets.js', None, 'face_a_'), 'saki': ('js/09_saki_art.js', 'REBELL_SAKI', ''), 'hinata': ('js/09_hibi_art.js', 'REBELL_HIBI', ''),
        'sannomiya': ('js/09_sannomiya_art.js', 'REBELL_SANNOMIYA', ''), 'tamarin': ('js/09_tamarin_art.js', 'REBELL_TAMARIN', ''), 'kado': ('js/09_imperial2_art.js', 'REBELL_KADO', ''), 'chizuru': ('stages/hana/hana_art.js', None, 'face_c_')}
CUTS = {'kurenai': ('cut_kurenai', 0, 0.57), 'aoi': ('cut_aoi', 0.5, 1), 'moon': ('cut_moon', 0, 1)}      # 左はし・右はし（紅と蒼は、手の花札が入らない所まで）
_t = {}


def text(f):
    if f not in _t: _t[f] = open(os.path.join(SRC, f), encoding='utf-8').read()
    return _t[f]


def pick(f, top, key, sky=((74, 20, 44), (18, 14, 44))):
    s = text(f)
    if top: s = s[re.search(r'%s\s*=\s*\{' % top, s).start():]      # 名前は上の説明にも出てくるので、「= {」の所から（野間舌卿の顔と取りちがえないように）
    m = re.search(r"""(?<![\w])["']?%s["']?\s*:\s*["']data:image/\w+;base64,([^"']+)["']""" % re.escape(key), s)
    if not m: sys.exit('絵が見つかりません: %s の %s' % (f, key))
    im = Image.open(io.BytesIO(base64.b64decode(m.group(1))))
    if im.mode in ('RGBA', 'LA', 'P'):      # 背景の無い絵（千鶴）は、うす紅から藍への夜の色にのせる
        im = im.convert('RGBA'); bg = Image.new('RGB', (1, im.height)); [bg.putpixel((0, y), tuple(round(a + (b - a) * y / im.height) for a, b in zip(*sky))) for y in range(im.height)]
        bg = bg.resize(im.size); al = im.getchannel('A').point(lambda v: 0 if v < 60 else min(255, round((v - 60) * 255 / 150))); bg.paste(im.convert('RGB'), (0, 0), al); return bg
    return im.convert('RGB')


def uri(im, q):
    b = io.BytesIO(); im.save(b, 'WEBP', quality=q, method=6)
    return 'data:image/webp;base64,' + base64.b64encode(b.getvalue()).decode('ascii')


def cover(im):
    k = max(W / im.width, H / im.height); im = im.resize((round(im.width * k), round(im.height * k)), Image.LANCZOS)
    x = (im.width - W) // 2; y = min(im.height - H, round((im.height - H) * 0.3)); return im.crop((x, y, x + W, y + H))


talk = open(os.path.join(SRC, 'stages', 'moon', 'moon_talk.js'), encoding='utf-8').read()
SHORT = dict(K='kurenai', A='aoi', S='saki', H='hinata', T='sannomiya', B='tamarin', D='kado')
need = set((w, f) for w, f in re.findall(r"who: '(\w+)', face: '(\w+)'", talk)) | set((SHORT[w], f) for w, f in re.findall(r"\[([KASHTBD]), '(\w+)'", talk))
face = {}
for who, f in sorted(need):
    src, top, pre = FROM[who]; face['%s_%s' % (who, f)] = uri(cover(pick(src, top, pre + f, ((12, 6, 20), (12, 6, 20))) if who == 'kado' else pick(src, top, pre + f)), 80)
cut = {}
for k, (key, a, b) in CUTS.items():
    im = pick('stages/hana/hana_art.js', None, key); im = im.crop((round(im.width * a), 0, round(im.width * b), im.height)); cut[k] = uri(im.resize((round(im.width * 420 / im.height), 420), Image.LANCZOS), 82)
out = ['// 志布志「紅い月へ」の顔とカットイン（tools/make_moon_faces.py が作る。手で直さない）。もとは、公開ずみの本体と花札のページの絵だけ',
       "(function (root) { var M = root.MOON; M.FACE = {"] + ["  %s: '%s'," % (k, v) for k, v in face.items()] + ['}; M.CUT = {'] + ["  %s: '%s'," % (k, v) for k, v in cut.items()] + ["}; })(typeof window !== 'undefined' ? window : globalThis);"]
with io.open(OUT, 'w', encoding='utf-8', newline='\n') as fo: fo.write('\n'.join(out) + '\n')
print('顔 %d 枚・カットイン %d 枚 → %s (%d KB)' % (len(face), len(cut), OUT, os.path.getsize(OUT) // 1024))

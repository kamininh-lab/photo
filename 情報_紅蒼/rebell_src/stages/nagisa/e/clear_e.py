# -*- coding: utf-8 -*-
"""本体のクリア画面のうしろに敷く絵（夜が明けた南の浜）と、子ガメ・姉妹を、ゲームの絵から組む。 python3 clear_e.py 出力.js [下見.png]"""
import base64, io, os, sys
from PIL import Image
E = os.path.dirname(os.path.abspath(__file__)); R = os.path.normpath(E + '/../unity/Assets/Nagisa/Resources') if os.path.isdir(E + '/../unity') else os.path.normpath(E + '/../../../unity/nagisa/Assets/Nagisa/Resources')
L = [l.split() for l in open(R + '/e.txt', encoding='utf-8')]; T = {int(q[1]): Image.open(R + '/e%s.bytes' % q[1]).convert('RGBA') for q in L if q and q[0] == 'P'}; S = {q[1]: tuple(int(float(v)) for v in q[2:]) for q in L if q and q[0] == 'S'}


def get(na): p, x, y, w, h, ax, ay = S[na]; return T[p].crop((x, y, x + w, y + h))


def okaku(b, na, x, y): q = S[na]; b.alpha_composite(get(na), (x - q[5], y - q[6]))


def keshiki():
    b = Image.new('RGBA', (960, 800))
    for na in ('a_hama', 'a_nami0', 'a_mae'): i = get(na); q = S[na]; t = Image.new('RGBA', b.size); t.paste(i, (-q[5], -q[6])); b = Image.alpha_composite(b, t)
    return b.crop((160, 440, 800, 800))


def narabi():
    """1 段に並べる: 歩く子ガメ 4、泳ぐ子ガメ 4、ひまり 2、レオナ 2"""
    na = ['kame%d' % i for i in range(4)] + ['kamo%d' % i for i in range(4)] + NA_H + NA_L; k = [get(n) for n in na]; s = Image.new('RGBA', (sum(i.width for i in k), max(i.height for i in k))); x = 0; o = []
    for n, i in zip(na, k): s.paste(i, (x, 0)); o.append([x, i.width, i.height, S[n][5], S[n][6]]); x += i.width
    return s, o


NA_H = ['h0', 'h2']; NA_L = ['l0', 'l2']
if __name__ == '__main__':
    def b64(i, **k): f = io.BytesIO(); i.save(f, 'WEBP', method=6, **k); return 'data:image/webp;base64,' + base64.b64encode(f.getvalue()).decode()
    k = keshiki(); s, o = narabi()
    if len(sys.argv) > 2: k.convert('RGB').save(sys.argv[2]); s.save(sys.argv[2][:-4] + '_ko.png')
    t = "// 寄り道「渚の殻あわせ」（第4章の枝道、STAGES[42]。90_m_zg_nagisa.js）の、クリア画面のうしろの絵（2027-01-01）。ゲームの中の絵から stages/nagisa/e/clear_e.py が組む（手で編集しない）。\n//   e = 夜が明けた南の浜（640 x 360）、ko = 小さな絵の並び（歩く子ガメ 4・泳ぐ子ガメ 4・ひまり 2・レオナ 2）、k = その [x, 幅, 高さ, 基準点 x, 基準点 y]\nwindow.REBELL_NAGISA = {\n  k: %s,\n  e: \"%s\",\n  ko: \"%s\"\n};\n" % (o, b64(k.convert('RGB'), lossless=True, quality=100), b64(s, lossless=True, quality=100))
    open(sys.argv[1], 'w', encoding='utf-8', newline='').write(t); print(len(t) // 1024, 'KB', o)

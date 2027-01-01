# -*- coding: utf-8 -*-
"""本体のクリア画面のうしろに敷く絵（町じゅうが食べている、朝の食堂）と、皿を運ぶ紅と蒼を、ゲームの絵から組む。 python3 clear_e.py 背景.png 出力.js   背景は kensa/gamen の haikei（ゲームと同じ描き方で出した、640×360 の一枚）"""
import base64, io, os, sys
from PIL import Image
E = os.path.dirname(os.path.abspath(__file__)); R = os.path.normpath(E + '/../unity/Assets/Haizen/Resources') if os.path.isdir(E + '/../unity') else os.path.normpath(E + '/../../../unity/haizen/Assets/Haizen/Resources')
L = [l.split() for l in open(R + '/e.txt', encoding='utf-8')]; T = {int(q[1]): Image.open(R + '/e%s.bytes' % q[1]).convert('RGBA') for q in L if q and q[0] == 'P'}; S = {q[1]: tuple(int(float(v)) for v in q[2:]) for q in L if q and q[0] == 'S'}
def get(na): p, x, y, w, h, ax, ay = S[na]; return T[p].crop((x, y, x + w, y + h))
def b64(i): f = io.BytesIO(); i.save(f, 'WEBP', method=6, lossless=True, quality=100); return 'data:image/webp;base64,' + base64.b64encode(f.getvalue()).decode()
def motu(na, f, sara):
    """皿を持った姿（持ち方は DaiKaku.cs の Te と同じ）。返す = 絵と、足もとの位置"""
    c = Image.new('RGBA', (120, 120)); A = (55, 110)
    def nose(i): r = sara[i]; c.alpha_composite(get(r), (A[0] + (16, -17)[i] - S[r][5], A[1] - (21, 24)[i] + (f & 1) - S[r][6]))
    if len(sara) > 1: nose(1)
    c.alpha_composite(get(na), (A[0] - S[na][5], A[1] - S[na][6])); nose(0)
    b = c.getbbox(); return c.crop(b), A[0] - b[0], A[1] - b[1]
k = [motu('k_run%d' % f, f, ('ry4', 'ry6')) for f in range(4)] + [motu('a_walk%d' % f, f, ('ry8',)) for f in range(4)] + [(get(n), S[n][5], S[n][6]) for n in ('kemuri0', 'kemuri1', 'kemuri2', 'kemuri3', 'kemuri4', 'ha0', 'ha1', 'ha2')]
s = Image.new('RGBA', (sum(i[0].width for i in k), max(i[0].height for i in k))); x = 0; o = []
for i, ax, ay in k: s.paste(i, (x, 0)); o.append([x, i.width, i.height, ax, ay]); x += i.width
e = Image.open(sys.argv[1]).convert('RGB'); assert e.size == (640, 360)
t = "// 寄り道「いただきますの朝」（第4章の枝道、STAGES[50]。90_m_zp_haizen.js）の、クリア画面のうしろの絵（2027-01-01）。ゲームの中の絵から stages/haizen/e/clear_e.py が組む（手で編集しない）。\n//   e = 朝の食堂（640 x 360）、ko = 小さな絵の並び（皿をかかえて走る紅 4・歩く蒼 4・湯気 5・花びら 3）、k = その [x, 幅, 高さ, 基準点 x, 基準点 y]\nwindow.REBELL_HAIZEN = {\n  k: %s,\n  e: \"%s\",\n  ko: \"%s\"\n};\n" % (o, b64(e), b64(s))
open(sys.argv[2], 'w', encoding='utf-8', newline='').write(t); print(len(t) // 1024, 'KB', o)
if len(sys.argv) > 3: s.resize((s.width * 2, s.height * 2), 0).save(sys.argv[3])

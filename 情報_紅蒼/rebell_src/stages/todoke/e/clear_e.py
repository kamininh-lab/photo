# -*- coding: utf-8 -*-
"""本体のクリア画面のうしろに敷く絵（花のとどいた町の朝）と、駆けるひなたを、ゲームの絵から組む。 python3 clear_e.py 背景.png 出力.js   背景は kensa/gamen の haikei（ゲームと同じ描き方で出した、640×360 の一枚）"""
import base64, io, os, sys
from PIL import Image
E = os.path.dirname(os.path.abspath(__file__)); R = os.path.normpath(E + '/../unity/Assets/Todoke/Resources') if os.path.isdir(E + '/../unity') else os.path.normpath(E + '/../../../unity/todoke/Assets/Todoke/Resources')
L = [l.split() for l in open(R + '/e.txt', encoding='utf-8')]; T = {int(q[1]): Image.open(R + '/e%s.bytes' % q[1]).convert('RGBA') for q in L if q and q[0] == 'P'}; S = {q[1]: tuple(int(float(v)) for v in q[2:]) for q in L if q and q[0] == 'S'}
def get(na): p, x, y, w, h, ax, ay = S[na]; return T[p].crop((x, y, x + w, y + h))
def b64(i): f = io.BytesIO(); i.save(f, 'WEBP', method=6, lossless=True, quality=100); return 'data:image/webp;base64,' + base64.b64encode(f.getvalue()).decode()
na = ['h12', 'h13', 'h14', 'h15', 'ha0', 'ha1', 'ha2', 'ha3']; k = [get(n) for n in na]; s = Image.new('RGBA', (sum(i.width for i in k), max(i.height for i in k))); x = 0; o = []
for n, i in zip(na, k): s.paste(i, (x, 0)); o.append([x, i.width, i.height, S[n][5], S[n][6]]); x += i.width
e = Image.open(sys.argv[1]).convert('RGB'); assert e.size == (640, 360)
t = "// 寄り道「花をとどける夜」（第4章の枝道、STAGES[45]。90_m_zj_todoke.js）の、クリア画面のうしろの絵（2027-01-01）。ゲームの中の絵から stages/todoke/e/clear_e.py が組む（手で編集しない）。\n//   e = 花のとどいた町の朝（640 x 360）、ko = 小さな絵の並び（駆けるひなた 4・花びら 4）、k = その [x, 幅, 高さ, 基準点 x, 基準点 y]\nwindow.REBELL_TODOKE = {\n  k: %s,\n  e: \"%s\",\n  ko: \"%s\"\n};\n" % (o, b64(e), b64(s))
open(sys.argv[2], 'w', encoding='utf-8', newline='').write(t); print(len(t) // 1024, 'KB', o)

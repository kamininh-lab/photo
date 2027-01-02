# -*- coding: utf-8 -*-
"""本体のクリア画面のうしろに敷く絵（色のもどった夜の入り江）と、小魚・光の粒、クリア画面の顔を、ゲームの絵から組む。 python3 clear_e.py 背景.png 出力.js   背景は kensa/gamen の haikei（ゲームと同じ描き方で出した、640×360 の一枚）"""
import base64, io, os, sys
from PIL import Image
E = os.path.dirname(os.path.abspath(__file__)); R = os.path.normpath(E + '/../unity/Assets/Siomati/Resources') if os.path.isdir(E + '/../unity') else os.path.normpath(E + '/../../../unity/siomati/Assets/Siomati/Resources')
L = [l.split() for l in open(R + '/e.txt', encoding='utf-8')]; T = {int(q[1]): Image.open(R + '/e%s.bytes' % q[1]).convert('RGBA') for q in L if q and q[0] == 'P'}; S = {q[1]: tuple(int(float(v)) for v in q[2:]) for q in L if q and q[0] == 'S' and len(q) == 9}
def get(na): p, x, y, w, h, ax, ay = S[na]; return T[p].crop((x, y, x + w, y + h))
def b64(i): f = io.BytesIO(); i.save(f, 'WEBP', method=6, lossless=True, quality=100); return 'data:image/webp;base64,' + base64.b64encode(f.getvalue()).decode()
k = [(get(n), S[n][5], S[n][6]) for n in ('sk0_0', 'sk0_1', 'sk1_0', 'sk1_1', 'sk2_0', 'sk2_1', 'kira1', 'kira2', 'kira3', 'kira4')]
s = Image.new('RGBA', (sum(i[0].width for i in k), max(i[0].height for i in k))); x = 0; o = []
for i, ax, ay in k: s.paste(i, (x, 0)); o.append([x, i.width, i.height, ax, ay]); x += i.width
e = Image.open(sys.argv[1]).convert('RGB'); assert e.size == (640, 360)
t = "// 寄り道「潮待ちの入り江」（第3章の枝道、STAGES[52]。90_m_zr_siomati.js）の、クリア画面の絵（2027-01-02）。ゲームの中の絵から stages/siomati/e/clear_e.py が組む（手で編集しない）。\n//   e = 色のもどった夜の入り江と、マンタに乗った咲（640 x 360）、ko = 小さな絵の並び（小魚 6・光の粒 4）、k = その [x, 幅, 高さ, 基準点 x, 基準点 y]、kao = 咲の顔\nwindow.REBELL_SIOMATI = {\n  k: %s,\n  e: \"%s\",\n  ko: \"%s\",\n  kao: \"%s\"\n};\n" % (o, b64(e), b64(s), b64(get('kao_saki_smile')))
open(sys.argv[2], 'w', encoding='utf-8', newline='').write(t); print(len(t) // 1024, 'KB')

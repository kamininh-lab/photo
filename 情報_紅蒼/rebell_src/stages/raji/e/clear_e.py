# -*- coding: utf-8 -*-
"""本体のクリア画面のうしろに敷く絵（夕方のふもと）と、光の粒、クリア画面の顔を、ゲームの絵から組む。 python3 clear_e.py 背景.png 出力.js   背景は kensa/gamen で出した、結びの終わりの一枚（640×360）"""
import base64, io, os, sys
from PIL import Image
E = os.path.dirname(os.path.abspath(__file__)); R = os.path.normpath(E + '/../unity/Assets/Raji/Resources') if os.path.isdir(E + '/../unity') else os.path.normpath(E + '/../../../unity/raji/Assets/Raji/Resources')
L = [l.split() for l in open(R + '/e.txt', encoding='utf-8')]; T = {int(q[1]): Image.open(R + '/e%s.bytes' % q[1]).convert('RGBA') for q in L if q and q[0] == 'P' and int(q[1]) < 3}; S = {q[1]: tuple(int(float(v)) for v in q[2:]) for q in L if q and q[0] == 'S' and len(q) == 9}
def get(na): p, x, y, w, h, ax, ay = S[na]; return T[p].crop((x, y, x + w, y + h))
def b64(i): f = io.BytesIO(); i.save(f, 'WEBP', method=6, lossless=True, quality=100); return 'data:image/webp;base64,' + base64.b64encode(f.getvalue()).decode()
k = [(get(n), S[n][5], S[n][6]) for n in ('kira1', 'kira2', 'kira3', 'kira4')]
s = Image.new('RGBA', (sum(i[0].width for i in k), max(i[0].height for i in k))); x = 0; o = []
for i, ax, ay in k: s.paste(i, (x, 0)); o.append([x, i.width, i.height, ax, ay]); x += i.width
e = Image.open(sys.argv[1]).convert('RGB'); assert e.size == (640, 360)
t = "// 寄り道「十二台のおつかい」（第2章の枝道、STAGES[54]。90_m_zs_raji.js）の、クリア画面の絵（2027-01-02）。ゲームの中の絵から stages/raji/e/clear_e.py が組む（手で編集しない）。\n//   e = 夕方のふもとで、山へ灯りをならべる十二台（640 x 360）、ko = 光の粒 4 つの並び、k = その [x, 幅, 高さ, 基準点 x, 基準点 y]、kao = たまりんの顔\nwindow.REBELL_RAJI = {\n  k: %s,\n  e: \"%s\",\n  ko: \"%s\",\n  kao: \"%s\"\n};\n" % (o, b64(e), b64(s), b64(get('kao_t_joy')))
open(sys.argv[2], 'w', encoding='utf-8', newline='').write(t); print(len(t) // 1024, 'KB')

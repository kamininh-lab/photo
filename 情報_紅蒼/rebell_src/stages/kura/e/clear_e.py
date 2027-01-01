# -*- coding: utf-8 -*-
"""本体のクリア画面のうしろに敷く絵（朝の船の甲板）と、紅・蒼・音符を、ゲームの絵から組む。 python3 clear_e.py 背景.png 出力.js   背景は、話 14（朝の船の上）の画面から、人と字と音符を抜いた 640×360 の一枚"""
import base64, io, json, os, sys
from PIL import Image
R = os.path.normpath(os.path.dirname(os.path.abspath(__file__)) + '/..'); R = R if os.path.isfile(R + '/e.png') else R + '/out'
S = json.load(open(R + '/e.json', encoding='utf-8'))['S']; T = Image.open(R + '/e.png').convert('RGBA')
def b64(i): f = io.BytesIO(); i.save(f, 'WEBP', method=6, lossless=True, quality=100); return 'data:image/webp;base64,' + base64.b64encode(f.getvalue()).decode()
na = ['K_idle0', 'K_idle1', 'A_idle0', 'A_idle1', 'onpu0', 'onpu1', 'onpu2']; k = [T.crop((S[n][0], S[n][1], S[n][0] + S[n][2], S[n][1] + S[n][3])) for n in na]; s = Image.new('RGBA', (sum(i.width for i in k), max(i.height for i in k))); x = 0; o = []
for n, i in zip(na, k): s.paste(i, (x, 0)); o.append([x, i.width, i.height, round(S[n][4]), round(S[n][5])]); x += i.width
e = Image.open(sys.argv[1]).convert('RGB'); e = e.resize((640, 360), Image.NEAREST)
t = "// 寄り道「おかえりの倉庫」（第3章の枝道、STAGES[47]。90_m_zl_kura.js）の、クリア画面のうしろの絵（2027-01-01）。ゲームの中の絵から stages/kura/e/clear_e.py が組む（手で編集しない）。\n//   e = 朝の船の甲板（640 x 360）、ko = 小さな絵の並び（紅 2・蒼 2・音符 3）、k = その [x, 幅, 高さ, 基準点 x, 基準点 y]\nwindow.REBELL_KURA = {\n  k: %s,\n  e: \"%s\",\n  ko: \"%s\"\n};\n" % (o, b64(e), b64(s))
open(sys.argv[2], 'w', encoding='utf-8', newline='').write(t); print(len(t) // 1024, 'KB', o)

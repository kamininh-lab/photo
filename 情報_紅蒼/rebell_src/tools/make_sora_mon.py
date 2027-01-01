# -*- coding: utf-8 -*-
# 第6章 第2話「空」：帝国の紋章の原画から、凧と糸車の布に描く紋の形（線でかこんだ多角形）を作る
#   使い方: python3 make_sora_mon.py <原画 帝国の紋章.png>   → stages/sora/so_mon.js
#   原画は公開のリポジトリに無い（PC の art/source/帝国/帝国の紋章と風景/ にある）。so_mon.js は できあがりを置いてあるので、ふだんは動かさなくてよい
import os, sys
import numpy as np
from PIL import Image, ImageFilter

SRC = sys.argv[1]
OUT = sys.argv[2] if len(sys.argv) > 2 else os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'stages', 'sora', 'so_mon.js')
CX, CY, R = 735.0, 622.0, 600.0      # 原画の中の、紋のまん中（十字の星）と、外までの半径
W = 1448

im = Image.open(SRC).convert('RGBA')
bg = Image.new('RGBA', im.size, (0, 0, 0, 255)); bg.alpha_composite(im)
g = bg.convert('RGB').filter(ImageFilter.GaussianBlur(1.6))
a = np.asarray(g).astype(np.int32)
v = a.min(axis=2) + (a.max(axis=2) // 6)      # 銀色の羽だけを ひろう（まわりの赤い光は、min が小さい）
yy, xx = np.mgrid[0:v.shape[0], 0:v.shape[1]]
rr = np.hypot(xx - CX, yy - CY)
v = np.where(rr < 128, 0, v)                  # まん中の輪と星は、べつに かく
v = np.asarray(Image.fromarray(np.clip(v, 0, 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1.2))).astype(np.float32)
TH = 40.0

def contours(v, th):
    """ marching squares：しきいの線を、つながった輪にする """
    h, w = v.shape; b = v > th; code = (b[:-1, :-1] * 1 + b[:-1, 1:] * 2 + b[1:, 1:] * 4 + b[1:, :-1] * 8)
    ys, xs = np.nonzero((code > 0) & (code < 15)); nxt = {}
    def cut(p, q):
        va, vb = float(v[p[1], p[0]]), float(v[q[1], q[0]]); t = 0.5 if va == vb else (th - va) / (vb - va)
        return (p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t)
    for y, x in zip(ys.tolist(), xs.tolist()):
        c = int(code[y, x]); T, Rr, B, L = ('h', x, y), ('v', x + 1, y), ('h', x, y + 1), ('v', x, y)
        for s, e in {1: [(L, T)], 2: [(T, Rr)], 3: [(L, Rr)], 4: [(Rr, B)], 5: [(L, T), (Rr, B)], 6: [(T, B)], 7: [(L, B)], 8: [(B, L)], 9: [(B, T)], 10: [(T, Rr), (B, L)], 11: [(B, Rr)], 12: [(Rr, L)], 13: [(Rr, T)], 14: [(T, L)]}[c]:
            nxt[s] = e
    def pt(k):
        return cut((k[1], k[2]), (k[1] + 1, k[2])) if k[0] == 'h' else cut((k[1], k[2]), (k[1], k[2] + 1))
    out = []
    while nxt:
        s = next(iter(nxt)); c = [s]; e = nxt.pop(s)
        while e != s and e in nxt:
            c.append(e); e = nxt.pop(e)
        out.append(np.array([pt(k) for k in c]))
    return out

def dp(P, eps):
    """ 点をへらす（Douglas–Peucker） """
    if len(P) < 4: return P
    keep = np.zeros(len(P), bool); far = int(np.argmax(np.hypot(*(P - P[0]).T))); keep[0] = keep[far] = True; st = [(0, far), (far, len(P))]; Q = np.vstack([P, P[:1]])
    while st:
        i, j = st.pop()
        if j - i < 2: continue
        d = Q[j] - Q[i]; n = np.hypot(*d) or 1e-9; w = Q[i + 1:j] - Q[i]; e = np.abs(d[0] * w[:, 1] - d[1] * w[:, 0]) / n; k = int(np.argmax(e))
        if e[k] > eps: keep[i + 1 + k] = True; st += [(i, i + 1 + k), (i + 1 + k, j)]
    return P[keep]

def area(P): x, y = P.T; return 0.5 * float(np.sum(x * np.roll(y, -1) - y * np.roll(x, -1)))

L = []
for c in contours(v, TH):
    if len(c) < 24 or abs(area(c)) < 260: continue
    p = dp(c, 1.5); L.append(np.round((p - [CX, CY]) / R * 1000).astype(int))
L.sort(key=lambda p: -abs(area(p.astype(float))))
js = ',\n  '.join('[' + ','.join(str(n) for n in p.ravel()) + ']' for p in L)
open(OUT, 'w', encoding='utf-8', newline='\n').write('''// 第6章 第2話「空」：帝国の紋章の形。原画（帝国の紋章.png）の線を tools/make_sora_mon.py でなぞった物。手では直さない
//   UP.MON = [[x, y, x, y, …], …]　まん中の十字の星が原点、外の先が 約 1000。穴は 偶奇（evenodd）で ぬく
(function (G) {
  'use strict';
  G.UP.MON = [
  %s];
  // 絵の上に紋を描く。(x, y) まん中、r 外までの半径、c 色
  G.UP.drawMon = function (g, x, y, r, c, core) {
    var k = r / 1000, i, j, q; g.save(); g.translate(x, y); g.scale(k, k); g.fillStyle = c; g.strokeStyle = c; g.beginPath(); G.UP.MON.forEach(function (p) { g.moveTo(p[0], p[1]); for (i = 2; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]); g.closePath(); }); g.fill('evenodd');
    g.lineWidth = 16; g.beginPath(); g.arc(0, 0, 200, 0, Math.PI * 2); g.stroke(); g.fillStyle = core || c;
    function star(a, b, n) { g.beginPath(); for (j = 0; j < 8; j++) { q = j %% 2 ? n : j %% 4 ? b : a; g.lineTo(Math.sin(j * Math.PI / 4) * q, -Math.cos(j * Math.PI / 4) * q); } g.closePath(); g.fill(); }
    star(300, 235, 40); for (i = 0; i < 4; i++) { g.save(); g.rotate(Math.PI / 4 + i * Math.PI / 2); g.translate(0, -200); star(36, 36, 9); g.restore(); } g.restore(); };
})(typeof window !== 'undefined' ? window : globalThis);
''' % js)
print('輪', len(L), '点', sum(len(p) for p in L), 'バイト', os.path.getsize(OUT))

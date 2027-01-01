# -*- coding: utf-8 -*-
"""目をとじた たまりんと、ふとんの中の二人の頭。原画のコマの、目のまわりだけを描きかえる"""
import os as _o; _E = _o.path.dirname(_o.path.abspath(__file__)); _K = _o.path.normpath(_E + '/..') + '/'      # ここ（元の絵 src/・字体 ji/・途中の物 tmp/ は、手元だけ）と stages/efuda
from px import *
import hito
L, H1, H2 = (34, 20, 26, 255), (248, 232, 200, 255), (240, 214, 176, 255)
def nuru(a):
    for x0, x1 in ((10, 14), (20, 24)): a[21:27, x0:x1 + 1] = H1; a[26, x0:x1 + 1] = H2
    return a
def nemu(t):
    a, ax, ay = t; a = nuru(a.copy())
    for x0 in (10, 20): a[24, x0] = a[24, x0 + 4] = L; a[25, x0 + 1:x0 + 4] = L
    a[28:31, 15:21] = H2; a[29, 17:19] = (170, 60, 50, 255); return a, ax, ay
def mabata(t):
    a, ax, ay = t; a = nuru(a.copy())
    for x0 in (10, 20): a[24, x0:x0 + 5] = L
    return a, ax, ay
def atama(_, q):
    """down1（目をとじた姿）の頭を、ねかせる"""
    im, ax, ay = hito.moto({'k': 'kurenai', 'a': 'aoi'}[q], 'down1'); im, _, _ = trim(im); m = im[..., 3] >= 128; im[~m] = 0; im[m, 3] = 255
    b = im[:27, 7:45].copy() if q == 'k' else im[:30, 6:53].copy(); b = np.rot90(b, 1).copy(); b = outline(b, '#0d0a22'); return b, (8 if q == 'k' else 6), (7 if q == 'k' else 8)
if __name__ == '__main__':
    import kumi, heya, huda, kazari, yuka
    b = blank(660, 470); b[...] = (90, 70, 80, 255); t = kumi.tama('front'); over(b, t[0], 4, 4); over(b, nemu(t)[0], 60, 4); over(b, mabata(t)[0], 116, 4)
    for i, q in enumerate('ka'): over(b, heya.huton(q, *atama(None, q)), 180 + i * 160, 8)
    over(b, heya.huton('n', None), 500, 8); over(b, heya.dai(), 4, 76); [over(b, heya.huda_s(i), 20 + i * 18, 82) for i in range(8)]
    for i, (k, f, _) in enumerate(huda.E_): over(b, huda.omote(f()), 200 + i % 9 * 50, 70 + i // 9 * 58)
    over(b, huda.ura(), 500, 128); over(b, huda.ura(), 552, 128); over(b, kumi.ore(), 552, 128)
    over(b, kumi.daiji(), 4, 190); over(b, kumi.daiji(True), 4, 290)
    for i, n in enumerate(('normal', 'laugh', 'sleep')): over(b, kumi.kao_t(n), 350 + i * 100, 300)
    over(b, kumi.kao('k_warm'), 350, 386); over(b, kumi.kao('a_smile'), 450, 386); [over(b, kumi.huki(k), 560 + i * 32, 400) for i, k in enumerate('!?.')]
    save(b, _E + '/tmp/p1.png', 2)

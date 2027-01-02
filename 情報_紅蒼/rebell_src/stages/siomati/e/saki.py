# -*- coding: utf-8 -*-
"""大倉咲。主君のドット絵（等身の高い、今の絵）の上半身をそのまま使い、マンタの背に座る脚だけを、同じ色で足す"""
import os as _o; _E = _o.path.dirname(_o.path.abspath(__file__)); _R = _o.path.normpath(_E + '/../../..')      # ここ（元の絵 src/・字体 ji/・途中の物 tmp/ は、手元だけ）と rebell_src
from px import *
import dare
LN = '#0d0a22'; TI = R('#2e1e30 #4a3344 #5e4452 #765866'); KU = R('#3a2224 #5c3a38 #7c5248')
def moto(k): return dare.moto('s', k)


def suwaru(k, me=None):
    """ひざをそろえて座る。me = 目をとじた顔のこま（idle2）の頭をかりる"""
    a, ax, ay = moto(k); ys, xs = np.where(a[..., 3] > 0); t = ys.min(); cut = t + 43; o = blank(a.shape[1] + 26, cut + 12); ox = 14; u = a[:cut].copy()
    if me: b, bx, by = moto(me); d = np.where(b[..., 3] > 0)[0].min() - t; h = 19; u[t - 1:t + h] = 0; over(u, b[t + d:t + d + h], ax - bx, t)
    row = np.where(u[cut - 1, :, 3] > 0)[0]; l, r = row.min() + ox, row.max() + ox; W, H = o.shape[1], o.shape[0]; x, y = grid(W, H)
    d, s, _ = stroke(W, H, [(l - 7, cut + 4.5, 3.2), (l + 3, cut + 2.5, 4.4), (r - 1, cut + 1, 4.8), (r + 5, cut + 3.0, 4.2)]); m = d < 1; shade(o, m, np.clip(.62 - .36 * s, .05, .95), TI, .3); d, s, _ = stroke(W, H, [(l - 13, cut + 6, 2.2), (l - 7, cut + 5.5, 2.8)]); m = d < 1; shade(o, m, np.clip(.6 - .3 * s, .05, .95), KU, .2); o = outline(o, LN); over(o, u, ox, 0); o[:cut] = outline(o[:cut], LN)[:cut]; return o, ax + ox, cut + 6


if __name__ == '__main__':
    b = blank(330, 80); b[...] = (40, 90, 140, 255)
    for i, (k, e) in enumerate((('idle0', None), ('idle1', None), ('idle0', 'idle2'), ('walk0', None), ('walk1', None), ('walk2', None))): a, ax, ay = suwaru(k, e); over(b, a, 30 + i * 52 - ax, 70 - ay)
    save(b, _E + '/tmp/o/saki.png', 5)

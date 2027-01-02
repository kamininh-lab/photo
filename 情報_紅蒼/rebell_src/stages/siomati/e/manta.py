# -*- coding: utf-8 -*-
"""マンタ。主君の資料の姿（紺の背に、水色に光る輪と筋、白い腹、あがる翼）を、ドット絵で描く"""
import os as _o; _E = _o.path.dirname(_o.path.abspath(__file__)); _R = _o.path.normpath(_E + '/../../..')      # ここ（元の絵 src/・字体 ji/・途中の物 tmp/ は、手元だけ）と rebell_src
from px import *
SE = R('#060a22 #0c1440 #16225e #223a86 #3058ae #4a86d0'); HARA = R('#3a5084 #6a88b8 #a4c0dc #d8e8f4 #ffffff'); HI = '#7cf4ff'; HI2 = '#d8ffff'; LN = '#05071a'


def mae(f, n=8):
    """ななめ前から。翼がゆっくり打つ。大きさ 190×104、体のまん中 (95, 62)"""
    W, H = 190, 104; im = blank(W, H); x, y = grid(W, H); a = math.sin(f / n * 2 * math.pi); cx, cy = 95, 60; u = (x - cx) / 90.; s = np.abs(u)
    # 翼の線：中は平ら、さきは上へ（a で上下）
    sori = -(s ** 1.7) * (20 + 15 * a) + np.sin(np.clip(s, 0, 1) * math.pi) * 7 * (1 - a * .5); atu = 21 * (1 - s ** 1.15) + 1.4; top = cy + sori - atu * .80; bot = cy + sori + atu * (.62 - .25 * s); m = (s < .99) & (y > top) & (y < bot)
    v = (y - top) / np.maximum(bot - top, 1); se = m & (v < .60 - .14 * s); ha = m & ~se
    shade(im, se, np.clip(.72 - v * .85 - s * .18 + .16 * np.cos((u - .1) * 2.4), .05, .95), SE, .9); shade(im, ha, np.clip(1.06 - (v - .5) * 1.25 - s * .35, .05, .98), HARA, .7)
    # 顔：頭のひれ、目、口
    for k in (-1, 1):
        d, _, _ = stroke(W, H, [(cx + k * 17, cy + 5, 4.6), (cx + k * 20, cy + 10, 3.4), (cx + k * 16, cy + 14, 1.8)]); q = d < 1; shade(im, q, np.clip(.5 - (y - cy) * .02, .1, .9), SE, .5)
    d, _, _ = stroke(W, H, [(cx - 10, cy + 5.5, .8), (cx, cy + 10.5, 1.5), (cx + 10, cy + 5.5, .8)]); paint(im, (d < 1) & m, '#2a3468')
    for k in (-1, 1): e = (np.abs(x - cx - k * 18.5) < 2.1) & (np.abs(y - cy - .5) < 2.1); paint(im, e, '#05071a'); paint(im, (np.abs(x - cx - k * 18.5 + .9) < 1.1) & (np.abs(y - cy + .4) < 1.1), '#ffffff')
    # 光る筋と輪（背の上）
    def sen(pts, c=HI, al=255): d, _, _ = stroke(W, H, pts); paint(im, (d < 1) & se, c, al)
    def wy(X, t): s_ = abs(X - cx) / 90.; so = -(s_ ** 1.7) * (20 + 15 * a) + math.sin(min(1, s_) * math.pi) * 7 * (1 - a * .5); at = 21 * (1 - s_ ** 1.15) + 1.4; return cy + so - at * .8 + t * at * 1.2
    for k in (-1, 1):
        sen([(cx + k * q, wy(cx + k * q, .42), .75) for q in (20, 34, 48, 62, 76, 86)]); sen([(cx + k * q, wy(cx + k * q, .16), .6) for q in (30, 46, 60, 72)], '#4ac4ea'); sen([(cx + k * q, wy(cx + k * q, t), .6) for q, t in ((52, .44), (58, .18), (66, .1))], '#4ac4ea')
    for r, c in ((16, HI), (10.5, '#4ac4ea')): q = np.hypot((x - cx) / 1.0, (y - (cy - 7.5)) / .36) ; paint(im, (np.abs(q - r) < (1.0 if r > 12 else .9)) & se, c)
    for i in range(3): an = i * math.pi / 3; d = np.abs((x - cx) * math.sin(an) - (y - cy + 7.5) / .36 * math.cos(an)); q = np.hypot(x - cx, (y - cy + 7.5) / .36); paint(im, (d < .8) & (q < 10) & se, '#4ac4ea')
    paint(im, (np.abs(x - cx) < 1.6) & (np.abs(y - cy + 7.5) < 1) & se, HI2); r_ = np.random.RandomState(4)
    for i in range(26): X, Y = r_.uniform(20, 170), r_.uniform(0, .5); yy = wy(X, Y); paint(im, (np.abs(x - X) < .5) & (np.abs(y - yy) < .5) & se, '#a8d8ff')
    e = m & ~np.roll(m, 1, 0); paint(im, e & (s < .8), '#6aa8e8'); return outline(im, LN)


def yoko(f, n=8):
    """横へ泳ぐ（右向き）。翼が大きくしなる。170×96、まん中 (92, 50)"""
    W, H = 170, 112; im = blank(W, H); x, y = grid(W, H); a = math.sin(f / n * 2 * math.pi); b = math.sin(f / n * 2 * math.pi - .9)
    d, _, _ = stroke(W, H, [(58, 50, 1.6), (36, 50 - 2 * a, 1.1), (10, 52 + 3 * b, .6)]); paint(im, d < 1, SE[1])
    oku = poly(W, H, [(122, 46), (78, 46), (66, 30 + 12 * b), (72, 20 + 20 * b), (88, 26 + 12 * a), (108, 40)]); shade(im, oku, np.clip(.34 - (y - 30) * .006, .05, .9), SE, .6)
    p = spline([(56, 50, 0), (74, 41, 0), (104, 36, 0), (134, 40, 0), (147, 48, 0), (138, 56, 0), (106, 60, 0), (76, 56, 0), (56, 50, 0)], 10); ta = poly(W, H, [(q[0], q[1]) for q in p]); v = (y - 36) / 24.; se = ta & (v < .66); ha = ta & ~se; shade(im, se, np.clip(.80 - v * .8, .1, .95), SE, .8); shade(im, ha, np.clip(1.35 - v * .8, .1, .95), HARA, .6)
    for y0, y1 in ((44, 38), (53, 60)): d, _, _ = stroke(W, H, [(140, y0, 2.8), (150, (y0 + y1) / 2, 2.2), (157, y1 + 3, 1.2)]); shade(im, d < 1, np.clip(.6 - (y - 40) * .01, .1, .9), SE, .5)
    tm = poly(W, H, [(126, 50), (76, 50), (58, 62 - 12 * b), (54, 76 - 30 * b), (62, 84 - 36 * b), (80, 74 - 22 * a), (106, 60 - 4 * a)]); shade(im, tm, np.clip(.86 - (np.abs(y - 50)) * .014 + (x - 90) * .004, .1, .97), SE, .8); paint(im, tm & ~np.roll(tm, 1, 0), '#6aa8e8')
    def sen(pts, mk, c=HI): d, _, _ = stroke(W, H, pts); paint(im, (d < 1) & mk, c)
    sen([(120, 51, .8), (96, 54, .8), (78, 62 - 10 * b, .8), (62, 77 - 30 * b, .8)], tm); sen([(104, 54, .6), (88, 64 - 12 * a, .6), (74, 76 - 24 * b, .6)], tm, '#4ac4ea'); sen([(70, 46, .7), (100, 41, .8), (132, 44, .7)], se)
    q = np.hypot(x - 110, (y - 43) / .4); paint(im, (np.abs(q - 11) < 1) & se, HI); paint(im, (np.abs(q - 6) < .8) & se, '#4ac4ea'); e = (np.abs(x - 139) < 1.6) & (np.abs(y - 49) < 1.6); paint(im, e, LN); paint(im, (np.abs(x - 139.5) < .6) & (np.abs(y - 48.5) < .6), '#ffffff'); return outline(im, LN)


def kamome(f):
    """大きなカモメの影（右向き）。74×40"""
    W, H = 74, 40; x, y = grid(W, H); im = blank(W, H); a = (-10, 2, 9, 2)[f]; m = np.zeros((H, W), bool)
    for p in ([(18, 21, 1.5), (34, 20, 4.2), (50, 19, 2.6), (58, 19, 1.2)], [(40, 19, 4.4), (30, 15 + a * .9, 3.6), (18, 16 + a * 1.5, 2.2), (6, 19 + a * 1.6, .8)], [(44, 18, 3.4), (50, 12 + a * .8, 2.6), (44, 7 + a * .9, 1.6), (34, 6 + a * .7, .7)]): d, _, _ = stroke(W, H, p); m |= d < 1
    shade(im, m, np.clip(.75 - (y - 14) * .04, .1, .9), R('#1c2a58 #3a5288 #7e9cc4 #c4d8ec'), .5); return outline(im, '#0a1030')


if __name__ == '__main__':
    b = blank(780, 420); b[...] = (20, 60, 100, 255)
    for i in range(4): over(b, mae(i * 2), i * 194, 4); over(b, yoko(i * 2), i * 180, 120); over(b, kamome(i), i * 90, 240)
    save(b, _E + '/tmp/o/manta.png', 2)

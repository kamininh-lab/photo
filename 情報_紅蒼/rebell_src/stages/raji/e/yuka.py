# -*- coding: utf-8 -*-
"""倉庫の床と、荷の山。1 ます 40×36、荷の山の高さは 18"""
import os as _o; _E = _o.path.dirname(_o.path.abspath(__file__)); _R = _o.path.normpath(_E + '/../../..')      # ここ（元の絵 src/・字体 ji/・途中の物 tmp/ は、手元だけ）と rebell_src
from px import *
TW, TH, TK = 40, 36, 18; LINE = '#0a0818'
KI = R('#1c1220 #2e1c2a #472b34 #653f3e #84574a #a47458 #c4966c #e0b988')      # 古い木の床
KU = R('#120f22 #1d1930 #2c2742 #403a58 #585272 #77718e #9c97ae #c6c2d2')      # かげの木
ASA = R('#3a2a2c #5e4438 #86654a #ab8a62 #cbb082 #e6d3aa #f8eccb')      # 麻ぶくろ、紙
TETU = R('#0e1226 #1a2140 #28325a #3a4876 #536594 #7688b2 #a2b2d0 #d6e0ee')      # 帝国の鉄
AO = R('#0c2340 #14406a #1f6a94 #35a0b8 #6ad0d0 #b2f0e4 #effffa')
AKA = R('#3c0c24 #6c1630 #a42a3c #d84c48 #f58058 #ffb880 #ffe8c0')
MID = R('#0e2a2a #17463a #27694a #459458 #7cc06a #bce48c #effcc8')
KIN = R('#4a2410 #7e4414 #b87018 #e8a428 #ffce48 #ffe890 #fffbd8')


def nami(w, h, s, k=3.): return (noise(w, h, 22, 1.6, s) - .5) * k


def yuka(k):
    """板の床。k = 板のつぎめと節の、ちがい"""
    im = blank(TW, TH); x, y = grid(TW, TH); r = np.random.RandomState(20 + k); yi = (y / 9).astype(int); v = .47 + .07 * (fbm(TW, TH, 30, 3, 90 + k, cy=2.2) - .5) * 2 + np.array([.03, -.03, .01, -.02])[yi % 4]; shade(im, np.ones((TH, TW), bool), v, KI, .25)
    paint(im, (y.astype(int) % 9 == 8), KI[1]); paint(im, (y.astype(int) % 9 == 0), KI[4], 120)
    for j in range(4):
        cx = (j * 17 + 6 + k * 11) % 40; m = (x.astype(int) == cx) & (yi == j) & (y.astype(int) % 9 < 8); paint(im, m, KI[1])
        for d in (-2, 2): paint(im, (x.astype(int) == cx + d) & (y.astype(int) == j * 9 + 2), KI[1]); paint(im, (x.astype(int) == cx + d) & (y.astype(int) == j * 9 + 6), KI[1])
    if k in (1, 3): a, b = r.randint(8, 32), r.randint(0, 4) * 9 + 4; d = np.hypot((x - a) / 2.2, y - b - .5); paint(im, d < 1.7, KI[2]); paint(im, d < .8, KI[1])
    return im


def nure(k):
    """ぬれた床。とけた氷の水が、窓のあかりをうつす"""
    im = yuka(k % 4); x, y = grid(TW, TH); im[..., :3] = (im[..., :3] * .45 + np.array([20, 62, 92]) * .62).astype(np.uint8); t = k * .8; s = np.sin(x * .13 + t) * 2.2 + np.sin(x * .31 - t * 1.3) * 1.2
    for a, c, al in ((7, AO[4], 130), (19, AO[3], 150), (29, AO[4], 110)): d = np.abs(y - a - s); paint(im, (d < .9) & (np.sin(x * .21 + a + t) > -.1), c, al); paint(im, (d < .6) & (np.sin(x * .21 + a + t) > .75), AO[6], 210)
    return im
def nure_heri(n):
    """水たまりの、ふち（となりがかわいた床の側）"""
    im = blank(TW, TH); x, y = grid(TW, TH); d = {'u': y, 'd': TH - y, 'l': x, 'r': TW - x}[n]; q = x if n in 'ud' else y; w = 2.4 + 1.8 * np.sin(q * .33 + 1) + 1.1 * np.sin(q * .8); m = d < w; yk = yuka(0); im[m] = yk[m]; e = (d >= w) & (d < w + 1.1); paint(im, e, AO[5], 220); paint(im, (d >= w + 1.1) & (d < w + 2.1), AO[1], 130); return im
def koori():
    """床にのこった氷のかけら"""
    im = blank(16, 12); m = poly(16, 12, [(2, 7), (5, 2), (11, 1), (14, 6), (11, 11), (4, 11)]); x, y = grid(16, 12); shade(im, m, np.clip(.9 - .05 * y - .02 * x, .2, .98), AO[2:], .2); paint(im, m & (np.abs(x - y - 2) < .8), '#ffffff'); return outline(im, AO[0])


def yama_ue(k):
    """荷の山の上の面。木箱のふた"""
    im = blank(TW, TH); x, y = grid(TW, TH); P = KU; v = .30 + .10 * (fbm(TW, TH, 26, 3, 40 + k, cy=3) - .5) * 2; shade(im, np.ones((TH, TW), bool), v, P, .3); xi, yi = x.astype(int), y.astype(int); paint(im, yi % 12 == 11, P[0]); paint(im, yi % 12 == 0, P[3], 150); e = (xi == 0) | (yi == 0); paint(im, e, P[3]); paint(im, (xi == TW - 1) | (yi == TH - 1), P[0]); t = (xi > 3) & (xi < 8) | (xi > TW - 9) & (xi < TW - 4); shade(im, t, np.clip(v + .12, 0, 1), P, .2); paint(im, (xi == 8) | (xi == TW - 4), P[0]); paint(im, ((xi == 5) | (xi == TW - 7)) & (yi % 12 == 5), P[5]); return im
def yama_mae(k):
    """荷の山の前の面。木箱の横板"""
    im = blank(TW, TK); x, y = grid(TW, TK); xi, yi = x.astype(int), y.astype(int); P = KI; v = .40 - .016 * y + .10 * (fbm(TW, TK, 26, 3, 60 + k, cy=2) - .5) * 2; shade(im, np.ones((TK, TW), bool), v, P, .25); paint(im, yi % 8 == 7, P[0]); paint(im, yi == 0, P[6]); paint(im, yi == 1, P[4])
    for a in (0, TW - 6): m = (xi >= a) & (xi < a + 6); shade(im, m, np.clip(.56 - .014 * y, 0, 1), P, .15); paint(im, (xi == a + 5) & (yi > 1), P[0]); paint(im, (xi == a + 2) & (yi % 8 == 3), P[1]); paint(im, m & (yi == 0), P[7])
    paint(im, yi >= TK - 2, LINE, 170); r = np.random.RandomState(k)
    if k == 1: m = np.hypot((x - 20) / 1.5, y - 8.5) < 4.2; paint(im, m & ~(np.hypot((x - 20) / 1.5, y - 8.5) < 3.2), P[1]); paint(im, (np.abs(x - 20) < .7) & (np.abs(y - 8.5) < 2.5), P[1])      # 焼き印
    if k == 2: paint(im, (np.abs(x - 15) < 3) & (np.abs(y - 8) < 4), ASA[5]); paint(im, (np.abs(x - 15) < 2) & (yi % 2 == 0) & (np.abs(y - 8) < 3), ASA[1])
    return im


# ---- 荷の山の上の、置き物（足もとのまん中が基準） ----
def fukuro(k=0):
    """黒糖の麻ぶくろ、三つ"""
    im = blank(44, 34); x, y = grid(44, 34)
    for cx, cy, a, b, s in ((12, 25, 11, 7.5, 1), (31, 25, 11.5, 7.5, 2), (21, 13, 11, 7.5, 3)):
        o = blank(44, 34); d = (np.abs(x - cx) / a) ** 2.6 + (np.abs(y - cy) / b) ** 2.6; m = d < 1; v = .62 - .045 * (y - cy) - .012 * (x - cx) + .10 * (noise(44, 34, 3, 3, s) - .5); shade(o, m, np.clip(v, .05, .9), ASA[:6], .35); paint(o, m & (np.abs(x - cx - 1) < 4.2) & (np.abs(y - cy - .5) < 2.4), KI[2 + (s == 3)]); paint(o, m & (np.abs(x - cx - 1) < 2.6) & (np.abs(y - cy - .5) < .6), ASA[5]); over(im, outline(o, LINE), 0, 0)
    return im
def taru():
    im = blank(30, 40); x, y = grid(30, 40); w = 11 + 2.4 * np.sin((y - 6) / 30 * np.pi); m = (np.abs(x - 15) < w) & (y > 7) & (y < 37); shade(im, m, np.clip(.62 - .045 * np.abs(x - 12) + .05 * ((x * .9).astype(int) % 5 == 0), .05, .9), KI[1:], .25); paint(im, m & ((x + 1).astype(int) % 6 == 0), KI[1], 170)
    for a in (12, 31): q = m & (np.abs(y - a - .09 * (x - 15) ** 2 * .12) < 1.6); shade(im, q, np.clip(.7 - .05 * np.abs(x - 11), .1, .9), TETU[2:], .2)
    t = ((x - 15) / 11) ** 2 + ((y - 7) / 4) ** 2 < 1; shade(im, t, np.clip(.6 - .02 * x, 0, 1), KI[2:], .2); paint(im, t & ((x * 1).astype(int) % 5 == 0), KI[2]); return outline(im, LINE)
def ukidama():
    """網と、ガラスの浮き玉"""
    im = blank(46, 30); x, y = grid(46, 30); d = ((x - 23) / 21) ** 2 + ((y - 21) / 8) ** 2; m = d < 1 + .2 * (noise(46, 30, 4, 3, 5) - .5); shade(im, m, np.clip(.45 - .03 * (y - 20) + .3 * (noise(46, 30, 2, 2, 8) - .5), .05, .9), MID[:5], .4); paint(im, m & (((x + y).astype(int) % 5 == 0) | ((x - y).astype(int) % 5 == 0)), MID[0], 150); im = outline(im, LINE)
    for cx, cy, a, P in ((14, 13, 7, AO), (27, 10, 8.5, MID), (36, 18, 6, AO)): o = blank(46, 30); m = np.hypot(x - cx, y - cy) < a; shade(o, m, np.clip(.62 - .05 * (y - cy) - .04 * (x - cx), .1, .9), P[1:], .3); paint(o, np.hypot(x - cx + a * .4, y - cy + a * .4) < 1.5, '#ffffff'); paint(o, m & (np.abs(x - cx) < .8) | m & (np.abs(y - cy) < .8), ASA[2]); over(im, outline(o, LINE), 0, 0)
    return im
def kihako(k=0):
    """積んだ帝国の箱。赤い目じるし"""
    im = blank(40, 50); hako(im, 20, 48, 34, 20, 9, TETU, 3 + k); hako(im, 18 + k * 3, 25, 28, 17, 8, TETU, 7 + k); return im
def hako(im, cx, by, w, h, d, P, sd=0, led=True):
    H_, W_ = im.shape[:2]; x, y = grid(W_, H_); x0, y1 = cx - w / 2, by; f = (x > x0) & (x < x0 + w) & (y > y1 - h) & (y < y1); t = (x > x0) & (x < x0 + w) & (y > y1 - h - d) & (y <= y1 - h); a = blank(W_, H_); shade(a, f, np.clip(.48 - .018 * (y - y1 + h) + .05 * (noise(W_, H_, 9, 2, sd) - .5), .05, .95), P, .2); shade(a, t, np.clip(.70 + .01 * (y - y1 + h), .05, .95), P, .2); paint(a, f & (y < y1 - h + 1), P[6]); paint(a, f & ((x < x0 + 3) | (x > x0 + w - 3)), P[2]); paint(a, f & (y > y1 - 2), P[1]); paint(a, f & (np.abs(y - y1 + h * .5) < .6), P[1]); paint(a, t & (np.abs(x - cx) < 2.5), P[4])
    if led: paint(a, f & (np.abs(x - x0 - w + 6) < 1.2) & (np.abs(y - y1 + h * .75) < 1.1), '#ff4aa0')
    over(im, outline(a, LINE), 0, 0)
def tana():
    """たなに積んだ、布の巻きもの"""
    im = blank(44, 44); x, y = grid(44, 44)
    for i, (cx, cy, P) in enumerate(((9, 35, AKA), (22, 35, AO), (35, 35, KIN), (15, 23, MID), (29, 23, AKA), (22, 12, AO))): o = blank(44, 44); m = np.hypot(x - cx, y - cy) < 6.6; shade(o, m, np.clip(.60 - .05 * (y - cy) - .04 * (x - cx), .05, .9), P[:6], .3); r = np.hypot(x - cx, y - cy); paint(o, m & (np.abs(r - 4) < .6), P[1]); paint(o, r < 1.6, ASA[1]); paint(o, r < .8, LINE); over(im, outline(o, LINE), 0, 0)
    return im
def rope():
    im = blank(34, 22); x, y = grid(34, 22)
    for i in range(3): q = blank(34, 22); d = np.sqrt(((x - 17) / (14 - i)) ** 2 + ((y - 16 + i * 4) / (5.2 - i * .3)) ** 2); m = np.abs(d - .82) < .2; shade(q, m, np.clip(.66 - .05 * (y - 12) + .16 * np.sin((x + y) * 1.6), .1, .9), ASA, .2); over(im, outline(q, LINE), 0, 0)
    return im
def ranpu():
    """つりランプ（上から下がる）"""
    im = blank(26, 60); x, y = grid(26, 60); paint(im, (np.abs(x - 13) < .9) & (y < 34), TETU[3]); m = (y > 32) & (y < 42) & (np.abs(x - 13) < 3 + (y - 32) * .95); shade(im, m, np.clip(.6 - .03 * x, .1, .9), TETU[1:], .2); q = ((x - 13) / 7) ** 2 + ((y - 42) / 4) ** 2 < 1; paint(im, q & (y > 41), KIN[6]); return outline(im, LINE)


def ita(on):
    """踏み板。ふまれると沈んで、みどりに光る"""
    im = blank(TW, TH); x, y = grid(TW, TH); e = np.minimum(np.minimum(x - 4, 36 - x), np.minimum(y - 4, 32 - y)); m = e > 0; paint(im, m, LINE); q = e > 1; P = MID if on else KIN; o = 0 if on else 2; m2 = (e > 1) & (y < 31 - 1 - o); paint(im, q, P[0]); shade(im, m2, np.clip(.62 - .012 * y, .1, .9) + (.1 if on else 0), TETU, .2); u = m2 & (e > 4) & (e < 6.4 + o); paint(im, u, P[5 if on else 3]); paint(im, m2 & (e < 2), TETU[6]); c = (np.abs(x - 20) < 6) & (np.abs(y - 17 + o) < 5); z = ((np.abs(x - 15.5) < 2.3) | (np.abs(x - 24.5) < 2.3)) & (np.abs(y - 17 + o) < 4.5) & ~((np.abs(y - 18.5 + o) < .7)); paint(im, z, P[5 if on else 3]); return im
def to(k, n=5):
    """シャッター。k = 0 しまっている 〜 n-1 ひらいた。高さ 54"""
    im = blank(TW, TH + TK + 6); x, y = grid(TW, TH + TK + 6); H_ = TH + TK + 6; op = k / (n - 1); b = 10 + (H_ - 12) * (1 - op); m = (x > 4) & (x < 36) & (y > 8) & (y < b); q = (y - b) % 6; shade(im, m, np.clip(.66 - .075 * q - .004 * y, .05, .95), TETU, .1); paint(im, m & (q > 5), TETU[0]); s = m & (y > b - 6); paint(im, s, KIN[4]); paint(im, s & (((x + y).astype(int) // 4) % 2 == 0), LINE); m = (y < 10) & (x > 0); shade(im, m, np.clip(.72 - .05 * y, .1, .9), TETU, .1); paint(im, (y < 10) & (y > 9), LINE); paint(im, (np.abs(x - 20) < 2) & (np.abs(y - 5) < 1.6), MID[5] if op > .5 else '#ff4aa0')
    for a in (0, 36): m = (x >= a) & (x < a + 4); shade(im, m, np.clip(.55 - .1 * (x - a), .1, .9), TETU, .1)
    return im


if __name__ == '__main__':
    o = blank(480, 360); o[...] = (20, 18, 40, 255)
    for k in range(4): over(o, yuka(k), k * 40, 0); over(o, yuka(3 - k), k * 40, 36); over(o, nure(k), 170 + k * 40, 0); over(o, nure(3 - k), 170 + k * 40, 36)
    for k in range(3): over(o, yama_ue(k), k * 40, 84); over(o, yama_mae(k), k * 40, 120)
    X = 130
    for f in (fukuro(), taru(), ukidama(), kihako(), kihako(1), tana(), rope(), ranpu()): over(o, f, X, 84); X += f.shape[1] + 2
    for i in (0, 1): over(o, ita(i), i * 44, 160)
    for i in range(5): over(o, to(i), 100 + i * 44, 160)
    over(o, koori(), 330, 170); save(o, _E + '/tmp/o/yuka.png', 2)

# -*- coding: utf-8 -*-
"""荷の箱、床の紙、ねこ、中身の品"""
import os as _o; _E = _o.path.dirname(_o.path.abspath(__file__)); _K = _o.path.normpath(_E + '/..') + '/'      # ここ（元の絵 src/・字体 ji/・途中の物 tmp/ は、手元だけ）と stages/efuda
from px import *
from yuka import *
import os
K = '#0a0818'; FN = _E + '/ji/fp12jp.ttf'
MURA = R('#22123a #3e1e5e #663088 #9650ac #c87cc8 #ecb4dc #fff0fa'); SIRO = R('#5a5a7c #8c90ae #bcc4d6 #e4e8ee #ffffff'); MIZU = R('#1a4468 #2c78a0 #50b0c8 #94dce0 #d8fcf4 #ffffff')
def disc(im, cx, cy, a, b, P, v0=.62, gx=.04, gy=.05, out=None, d=.25): h, w = im.shape[:2]; x, y = grid(w, h); m = ((x - cx) / a) ** 2 + ((y - cy) / b) ** 2 < 1; o = blank(w, h); shade(o, m, np.clip(v0 - gx * (x - cx) - gy * (y - cy), .04, .97), P, d); over(im, outline(o, out) if out else o, 0, 0); return m
def fig(im, pts, P, v0=.6, gx=.02, gy=.03, out=None, d=.2): h, w = im.shape[:2]; x, y = grid(w, h); m = poly(w, h, pts); o = blank(w, h); cx, cy = np.mean(pts, 0); shade(o, m, np.clip(v0 - gx * (x - cx) - gy * (y - cy), .04, .97), P, d); over(im, outline(o, out) if out else o, 0, 0); return m
def sen(im, pts, r, c, c2=None):
    h, w = im.shape[:2]; d, s, t = stroke(w, h, [(x, y, r) for x, y in pts]); paint(im, d < 1, c)
    if c2 is not None: paint(im, (d < .9) & (s < -.1), c2)

# ---- 品 32×28（足もとは下） ----
W, H = 32, 28
def n(): return blank(W, H)
def jitensya():
    im = n(); x, y = grid(W, H)
    for cx in (7.5, 24.5): r = np.hypot(x - cx, y - 20); paint(im, np.abs(r - 5.8) < 1., '#2a2448'); paint(im, np.abs(r - 4.6) < .6, '#c8d4e4'); paint(im, (r < 4.2) & ((np.abs(x - cx) < .5) | (np.abs(y - 20) < .5)), '#8c98b8'); paint(im, r < 1.2, '#ffe890')
    for p in ([(7.5, 20), (12, 11.5)], [(12, 11.5), (21, 10.5)], [(12, 11.5), (15, 20)], [(15, 20), (21, 10.5)], [(7.5, 20), (15, 20)], [(21, 7), (24.5, 20)]): sen(im, p, 1.0, '#d84c48')
    sen(im, [(12, 12), (11.3, 8.5)], .7, '#7688b2'); sen(im, [(8.5, 8), (14.5, 8)], 1.2, '#5c3526'); sen(im, [(21, 7), (17.5, 5.5)], .8, '#d6e0ee'); disc(im, 19.5, 4.5, 1.8, 1.6, KIN, .7)
    m = poly(W, H, [(23, 8), (30, 8), (29, 14), (24, 14)]); paint(im, m, '#c4966c'); paint(im, m & ((x.astype(int) + y.astype(int)) % 2 == 0), '#84574a'); return outline(im, K)
def sakana():
    im = n()
    for cy, P, s in ((12, AKA, 0), (19, AO, 1)): fig(im, [(24, cy), (30, cy - 5), (29, cy), (30, cy + 5)], P, .5, out=K); disc(im, 15, cy, 11, 5, P[1:], .6, -.01, .07, K); x, y = grid(W, H); paint(im, np.hypot(x - 7.5, y - cy + 1) < 1.5, '#ffffff'); paint(im, np.hypot(x - 7.2, y - cy + 1) < .8, K); paint(im, (np.abs(x - 11 - .3 * (y - cy) ** 2 * .2) < .6) & (np.abs(y - cy) < 3.5), P[1]); paint(im, (np.abs(y - cy - .5) < .6) & (x > 13) & (x < 23) & (x.astype(int) % 3 == 0), P[6])
    for a in (4, 13, 22, 28): disc(im, a, 25, 4, 2.4, MIZU, .7, out=K)
    return im
def ito():
    im = n()
    for cx, P in ((8, AKA), (16, MURA), (24, KIN)):
        fig(im, [(cx - 4, 25), (cx + 4, 25), (cx + 2.5, 22), (cx - 2.5, 22)], KI[3:], .5, out=K); disc(im, cx, 15, 4.4, 8, P, .62, .07, .01, K); x, y = grid(W, H); m = ((x - cx) / 3.6) ** 2 + ((y - 15) / 7.2) ** 2 < 1; paint(im, m & ((y + x * .5).astype(int) % 3 == 0), P[1], 150); fig(im, [(cx - 2, 7.5), (cx + 2, 7.5), (cx + 1, 3), (cx - 1, 3)], KI[3:], .7, out=K)
    return im
def sansin():
    """三味線（奄美の竿。胴は白い皮）"""
    im = n(); sen(im, [(9, 20), (27, 4)], 1.5, '#3a1c1c', '#84574a'); im = outline(im, K); fig(im, [(3, 18), (10, 13), (16, 19), (9, 26)], KI[2:], .5, out=K); fig(im, [(5, 18.4), (10, 15), (14, 19.2), (9, 24)], SIRO, .75, .03, .03)
    x, y = grid(W, H); d = np.abs((x - 9) * 16 + (y - 20) * 18) / 24.1; paint(im, (d < .5) & (x < 28) & (x > 7), '#ffe890')
    for a, b in ((24, 3), (26, 7), (29, 4.5)): sen(im, [(a, b), (a + 1.5, b - 1.3)], .8, '#e0b988')
    return im
def ramune():
    im = n()
    for cx in (8, 16, 24): fig(im, [(cx - 3.4, 26), (cx + 3.4, 26), (cx + 3.4, 15), (cx + 1.6, 11), (cx + 2.2, 9), (cx + 2, 4), (cx - 2, 4), (cx - 2.2, 9), (cx - 1.6, 11), (cx - 3.4, 15)], MIZU, .62, .09, .015, K); x, y = grid(W, H); paint(im, np.hypot(x - cx, y - 8) < 1.5, '#ffffff'); paint(im, (np.abs(x - cx) < 3) & (np.abs(y - 20) < 2.2), '#f58058' if cx != 16 else '#ffce48'); paint(im, (np.abs(x - cx + 2) < .6) & (y > 14) & (y < 25), '#ffffff'); fig(im, [(cx - 2.4, 5), (cx + 2.4, 5), (cx + 2, 2.5), (cx - 2, 2.5)], AO[1:], .6, out=K)
    return im
def geta():
    im = n()
    for dx, dy in ((0, 0), (12, 5)): fig(im, [(5 + dx, 19 + dy), (8 + dx, 19 + dy), (8 + dx, 14 + dy), (5 + dx, 14 + dy)], KI[2:], .4, out=K); fig(im, [(12 + dx, 19 + dy), (15 + dx, 19 + dy), (15 + dx, 14 + dy), (12 + dx, 14 + dy)], KI[2:], .4, out=K); fig(im, [(2 + dx, 10 + dy), (16 + dx, 8 + dy), (18 + dx, 11 + dy), (17 + dx, 14 + dy), (3 + dx, 16 + dy), (1 + dx, 13 + dy)], KI[3:], .65, .01, .05, K); sen(im, [(13 + dx, 11 + dy), (8 + dx, 7.5 + dy), (4.5 + dx, 10 + dy)], .9, '#d84c48', '#ffb880'); sen(im, [(13 + dx, 11 + dy), (8 + dx, 12 + dy), (5.5 + dx, 14 + dy)], .9, '#d84c48')
    return im
def huurin():
    im = n(); sen(im, [(16, 0), (16, 4)], .6, '#e6d3aa'); disc(im, 16, 10, 8, 7.5, MIZU, .6, .05, .05, K); x, y = grid(W, H); im[(y > 14) & (y < 15.6) & (np.abs(x - 16) < 9)] = 0; paint(im, (y > 13) & (y < 14.6) & (np.abs(x - 16) < 7), '#2c78a0'); disc(im, 13, 9.5, 1.8, 2.8, AKA, .7); fig(im, [(15, 10), (18.5, 8.3), (18.5, 11.5)], AKA, .7); paint(im, np.hypot(x - 20, y - 6) < 1.2, '#ffffff'); sen(im, [(16, 14.5), (16, 18)], .6, '#e6d3aa'); fig(im, [(12.5, 18), (19.5, 18), (19.5, 27), (12.5, 27)], MURA, .75, out=K); paint(im, (np.abs(x - 16) < 2) & (np.abs(y - 22.5) < .6), '#663088'); paint(im, (np.abs(x - 16) < .6) & (np.abs(y - 22.5) < 3), '#663088'); return im
def hataori():
    """大島紬の反物（どろ染めの黒に、赤の柄）"""
    im = n(); x, y = grid(W, H); P = R('#181428 #2a2036 #443048 #6a4658 #a06a70')
    fig(im, [(3, 25), (28, 25), (30, 20), (6, 19)], P, .5, out=K); fig(im, [(2, 19), (8, 7), (27, 7), (30, 19)], P, .55, .005, .03, K); m = poly(W, H, [(3, 18), (8.5, 8), (26.5, 8), (29, 18)]); q = ((x - y * .4).astype(int) % 6 == 0) & (y.astype(int) % 3 != 1); r = (y.astype(int) % 5 == 0) & ((x).astype(int) % 2 == 0); paint(im, m & r, '#e6d3aa'); paint(im, m & q, '#d84c48'); disc(im, 4, 21.5, 3.2, 3.2, P[1:], .7, out=K); paint(im, np.hypot(x - 4, y - 21.5) < 1.2, '#e6d3aa'); return im
def funekane():
    im = n(); fig(im, [(14, 2), (18, 2), (19, 5), (13, 5)], KIN, .6, out=K); fig(im, [(12, 5), (20, 5), (23, 12), (24, 20), (27, 23), (5, 23), (8, 20), (9, 12)], KIN, .6, .045, .01, K); disc(im, 16, 24.5, 2.5, 2.3, KIN, .5, out=K); x, y = grid(W, H); paint(im, (np.abs(y - 19.5) < .6) & (np.abs(x - 16) < 7), KIN[1]); paint(im, (np.abs(x - 12 + (y - 12) * .12) < .8) & (y > 7) & (y < 18), KIN[6]); return im
def tijin():
    """チヂン（奄美の太鼓。くさびで締める）"""
    im = n(); fig(im, [(5, 9), (27, 9), (26, 22), (6, 22)], KI[2:], .5, .02, .01, K); disc(im, 16, 22, 10, 3.5, KI[1:], .4); x, y = grid(W, H)
    for a in range(6, 27, 4): sen(im, [(a, 11), (a + 2, 22)], .5, '#e6d3aa'); sen(im, [(a + 4, 11), (a + 2, 22)], .5, '#cbb082')
    for a in (9, 16, 23): fig(im, [(a - 1.5, 13), (a + 1.5, 13), (a + .8, 20), (a - .8, 20)], KI[4:], .6, out=K)
    disc(im, 16, 8.5, 11.5, 4.6, ASA[2:], .72, .01, .03, K); disc(im, 16, 8.5, 8.5, 3, ASA[3:], .8, .01, .03); sen(im, [(20, 5), (30, 1)], .9, '#e0b988'); return im
def misin():
    im = n(); fig(im, [(2, 21), (30, 21), (29, 26), (3, 26)], KI[2:], .6, out=K); P = R('#14122a #22203e #363658 #585a80 #9a9cbc'); fig(im, [(21, 20), (28, 20), (28, 8), (25, 6), (6, 6), (4, 9), (4, 15), (9, 15), (9, 12), (21, 12)], P, .5, .0, .05, K); sen(im, [(6.5, 15), (6.5, 20)], .7, '#d6e0ee'); x, y = grid(W, H); r = np.hypot(x - 28, y - 11); paint(im, np.abs(r - 3) < .9, '#ffce48'); paint(im, (np.abs(y - 9) < .6) & (x > 10) & (x < 23), '#ffce48'); sen(im, [(14, 2.5), (14, 5)], 1.5, '#d84c48'); fig(im, [(1, 18), (12, 18), (10, 21), (2, 21)], AKA, .7, out=K); return im
def fue():
    im = n(); sen(im, [(4, 22), (28, 7)], 2.0, '#a47458', '#e0b988'); im = outline(im, K); x, y = grid(W, H)
    for i in range(6): t = .22 + i * .11; paint(im, np.hypot(x - lerp(4, 28, t), y - lerp(22, 7, t) + .3) < 1., K)
    for t in (.06, .95): paint(im, np.hypot(x - lerp(4, 28, t), y - lerp(22, 7, t)) < 2.1, '#d84c48')
    sen(im, [(28, 7), (30, 13), (28, 19)], .7, '#d84c48'); disc(im, 28, 21, 2, 3, AKA, .6, out=K); return im
def nabe():
    im = n(); disc(im, 16, 20, 12, 6.5, TETU[1:], .6, .03, .05, K); disc(im, 16, 16, 12, 4, TETU[3:], .7, .02, .03, K); disc(im, 16, 12, 3, 2.4, KI[3:], .7, out=K); sen(im, [(3, 17), (1, 19)], 1.2, '#536594'); sen(im, [(29, 17), (31, 19)], 1.2, '#536594'); 
    for a in (9, 23): sen(im, [(a, 9), (a + 1.5, 6), (a, 3)], .7, '#e4e8ee')
    return im
def hon():
    im = n()
    for i, (P, d) in enumerate(((AO, 0), (AKA, 2), (MID, -1))): y0 = 24 - i * 6; fig(im, [(4 + d, y0 - 5), (27 + d, y0 - 5), (27 + d, y0), (4 + d, y0)], P, .55, .005, .05, K); fig(im, [(24 + d, y0 - 4), (27.5 + d, y0 - 4), (27.5 + d, y0 - 1), (24 + d, y0 - 1)], SIRO, .7)
    return im
def enpitu():
    """色えんぴつの箱（学校）"""
    im = n(); fig(im, [(4, 13), (28, 13), (28, 26), (4, 26)], KI[3:], .6, .01, .03, K)
    for i, P in enumerate((AKA, KIN, MID, AO, MURA)): cx = 7.5 + i * 4.3; sen(im, [(cx, 14), (cx, 7)], 1.5, P[3], P[4]); fig(im, [(cx - 1.6, 7), (cx + 1.6, 7), (cx, 2.5)], KI[5:], .6); x, y = grid(W, H); paint(im, np.hypot(x - cx, y - 3.5) < .9, P[3])
    im = outline(im, K); x, y = grid(W, H); paint(im, (np.abs(x - 16) < 6) & (np.abs(y - 20) < 2.6), '#f8eccb'); paint(im, (np.abs(x - 16) < 4) & (np.abs(y - 20) < .6), '#86654a'); return im
SINA = dict(jitensya=jitensya, sakana=sakana, ito=ito, sansin=sansin, ramune=ramune, geta=geta, huurin=huurin, hataori=hataori, funekane=funekane, tijin=tijin, misin=misin, fue=fue, nabe=nabe, hon=hon, enpitu=enpitu)

# ---- 箱 40×48。床のますの左上から見て (0, -12) ----
SIRUSI = {'a': ('#ff7a6a', AKA), 'b': ('#6ad0ff', AO), 'c': ('#ffd84a', KIN)}
def sirusi(im, k, cx, cy, r=5, line=K):
    """札の印。色だけに たよらず、形もかえる（● ▲ ■）"""
    x, y = grid(im.shape[1], im.shape[0]); c = SIRUSI[k][0]; f = {'a': lambda r: np.hypot(x - cx, y - cy) < r, 'b': lambda r: (y < cy + r * .8) & (y > cy - r) & (np.abs(x - cx) < (y - cy + r) * .62 + (r - 4) * .2), 'c': lambda r: np.maximum(np.abs(x - cx), np.abs(y - cy)) < r * .86}[k]; paint(im, f(r + 1), line); paint(im, f(r), c); paint(im, f(r) & (y < cy - r * .35) & (x < cx), '#ffffff', 130)
def ji(im, s, cx, cy, c, size=12): m = text(s, FN, size); ys, xs = np.where(m); m = m[ys.min():ys.max() + 1, xs.min():xs.max() + 1]; h, w = m.shape; x0, y0 = int(round(cx - w / 2)), int(round(cy - h / 2)); q = np.zeros(im.shape[:2], bool); q[y0:y0 + h, x0:x0 + w] = m; paint(im, q, c)
def hako_(k='$', led=0, hikari=0):
    """帝国の荷箱。k = $ しるしなし、a b c しるしつき、h 重い箱。led 0 しまっている 1 開く（ふたが無い）"""
    im = blank(40, 50); x, y = grid(40, 50); P = TETU; x0, x1, yt, ym, yb = 3, 37, 8, 27, 47
    if k == 'h': x0, x1, yt = 1, 39, 4; P = R('#14101e #261c30 #3c2c44 #5c4658 #826a74 #ac9698 #d4c4bc #f6ecdc')
    sh = ((x - 20) / 20) ** 2 + ((y - 45) / 5) ** 2 < 1; paint(im, sh, '#05040e', 120)
    f = (x > x0) & (x < x1) & (y > ym) & (y < yb); t = (x > x0) & (x < x1) & (y > yt) & (y <= ym); a = blank(40, 50); ns = .05 * (noise(40, 50, 7, 2, 4) - .5); shade(a, f, np.clip(.46 - .014 * (y - ym) + ns, .05, .95), P, .2); shade(a, t, np.clip(.72 - .008 * (y - yt) + ns, .05, .95), P, .2)
    paint(a, f & (y < ym + 1), P[7]); paint(a, f & (y > yb - 2), P[1])
    for c in (x0 + 3, x1 - 3): q = np.abs(x - c) < 3; shade(a, f & q, np.clip(.34 - .012 * (y - ym), .05, .9), P, .1); shade(a, t & q, np.clip(.60 - .008 * (y - yt), .05, .9), P, .1); paint(a, f & (np.abs(x - c) < .9) & ((np.abs(y - ym - 4) < .9) | (np.abs(y - yb + 4) < .9)), P[6]); paint(a, t & (np.abs(x - c) < .9) & (np.abs(y - yt - 3) < .9), P[7])
    paint(a, f & ((np.abs(x - x0 - 6) < .6) | (np.abs(x - x1 + 6) < .6)), P[1]); paint(a, t & (y < yt + 1), P[7]); paint(a, t & ((np.abs(x - x0 - 6) < .6) | (np.abs(x - x1 + 6) < .6)), P[3])
    if led:      # 開いた中
        q = (x > x0 + 4) & (x < x1 - 4) & (y > yt + 3) & (y <= ym - 2); paint(a, q, '#120c20'); paint(a, q & (y < yt + 5), '#05040e'); paint(a, q & (y > ym - 5), '#3a2440')
    elif k == 'h':
        for c in (12, 28): paint(a, (t | f) & (np.abs(x - c) < 2), '#a47458'); paint(a, (t | f) & (np.abs(x - c + .5) < .7), '#e0b988'); paint(a, (t | f) & (np.abs(x - c) < 2) & (y.astype(int) % 3 == 0), '#5c3526')
        paint(a, f & (np.abs(y - 37) < 2), '#a47458'); paint(a, f & (np.abs(y - 36.5) < .7), '#e0b988'); paint(a, f & (np.abs(y - 37) < 2) & (x.astype(int) % 3 == 0), '#5c3526')
        for c, s in ((6, -1), (34, 1)):
            for o in (-3, 1): z = np.abs(np.abs(y - 15.5) * .8 - s * (x - c - o)) < .9; paint(a, t & z & (np.abs(y - 15.5) < 4), '#ffce48')
    else:
        q = t & (np.abs(x - 20) < 8) & (np.abs(y - 17) < 6.5); paint(a, q, P[4]); paint(a, q & (np.abs(y - 11.2) < .6), P[3])
        if k == '$': ji(a, '帝', 20, 17.5, P[6])
        else: sirusi(a, k, 20, 17.5, 5)
    # 前の札
    q = f & (np.abs(x - 20) < 9) & (np.abs(y - 37) < 5.4)
    if k != 'h' or led: paint(a, q, '#0c0a1c'); paint(a, q & (np.abs(x - 20) < 8) & (np.abs(y - 37) < 4.4), '#f8eccb' if led else '#1a2140')
    if led: paint(a, f & (np.abs(x - 32.5) < 1.2) & (np.abs(y - 31) < 1.2), '#bce48c')
    else: paint(a, f & (np.abs(x - 32.5) < 1.2) & (np.abs(y - 31) < 1.2), '#ff4aa0')
    over(im, outline(a, K), 0, 0); return im
def futa():
    """ひらいたふた（とんで消える）"""
    im = blank(38, 14); x, y = grid(38, 14); m = (x > 1) & (x < 37) & (y > 1) & (y < 13); shade(im, m, np.clip(.8 - .03 * y, .1, .9), TETU, .2); paint(im, m & (np.abs(x - 19) < 7) & (np.abs(y - 7) < 4), TETU[4]); return outline(im, K)
def kami(sina=None, k=None, h=False):
    """ほのかが床にはった紙。品の絵と、さかさまの矢印"""
    im = blank(40, 36); x, y = grid(40, 36); pts = [(5, 5), (35, 3.5), (36, 32), (4, 33)]; s = blank(40, 36); paint(s, poly(40, 36, [(a + 1, b + 1.6) for a, b in pts]), '#05040e', 130); over(im, s, 0, 0); m = poly(40, 36, pts); shade(im, m, np.clip(.86 - .004 * (x + y) + .05 * (noise(40, 36, 9, 7, 3) - .5), .05, .97), ASA[3:], .3)
    for a, b in ((7, 5.5), (33, 5)): q = (np.abs(x - a) < 3.5) & (np.abs(y - b) < 1.8); paint(im, q, '#6ad0d0', 190)
    if h: paint(im, m & ((np.abs(x - 20) > 13) | (np.abs(y - 18) > 11.5)) & (np.abs(x - 20) < 15) & (np.abs(y - 18) < 13) & (((x + y).astype(int) // 3) % 2 == 0), '#d84c48')
    if sina == 'nasi':
        ji(im, '？', 20, 18, '#8c2c54', 24)
    elif sina:
        a = SINA[sina](); g = np.array(Image.fromarray(a).resize((23, 20), Image.BOX)); q = g[..., 3] > 120; z = blank(23, 20); c = g[..., :3].astype(float); z[q, :3] = (c[q] * .62 + np.array([248, 236, 203]) * .38).astype(np.uint8); z[q, 3] = 255; over(im, outline(z, '#86654a'), 9 if not k else 12, 9)
    if k: sirusi(im, k, 9, 27, 3.6, '#5e4438')
    return im
def neko(p=0):
    """倉庫の、きじとらねこ。0・1 まるくなって寝る、2 顔を上げる、3 うれしい。34×26、足もとのまん中が基準"""
    im = blank(36, 28); x, y = grid(36, 28); P = R('#2c2030 #4a3a40 #7a6050 #a88a68 #ceb48a #ecdcb4'); sima = (np.sin(x * .9 + np.abs(y - 14) * .25) > .55)
    b = blank(36, 28); m = ((x - 20) / 13) ** 2 + ((y - 19 + (.5 if p == 1 else 0)) / (7.6 if p != 1 else 8.1)) ** 2 < 1; shade(b, m, np.clip(.72 - .045 * (y - 17) - .008 * x, .1, .95), P, .2); paint(b, m & sima & (y < 20), P[1]); paint(b, ((x - 16) / 8) ** 2 + ((y - 25) / 3.2) ** 2 < 1, P[5]); im = outline(b, K)
    t = blank(36, 28); d, s, u = stroke(36, 28, [(32, 19, 2.3), (31, 25, 2.3), (22, 26, 2.3), (15, 25, 2)] if p < 3 else [(31, 20, 2.3), (34, 13, 2.1), (31, 7, 2), (33, 3, 1.7)]); m = d < 1; shade(t, m, np.full((28, 36), .66), P, 0); paint(t, m & ((u * 9).astype(int) % 2 == 0), P[1]); over(im, outline(t, K), 0, 0)
    hx_, hy = (10, 19) if p < 2 else (10, 12); q = blank(36, 28)
    for s in (-1, 1): e = poly(36, 28, [(hx_ + s * 2, hy - 5), (hx_ + s * 6.3, hy - 9.5), (hx_ + s * 7, hy - 2)]); paint(q, e, P[2]); paint(q, poly(36, 28, [(hx_ + s * 3.4, hy - 5), (hx_ + s * 5.6, hy - 7.6), (hx_ + s * 6, hy - 3)]), '#ec9a9c')
    m = ((x - hx_) / 7.6) ** 2 + ((y - hy) / 6.2) ** 2 < 1; shade(q, m, np.clip(.78 - .05 * (y - hy), .1, .95), P, .15); paint(q, m & (y < hy - 2.5) & ((np.abs(x - hx_) < .8) | (np.abs(np.abs(x - hx_) - 2.8) < .7)), P[1]); paint(q, m & (((x - hx_) / 4) ** 2 + ((y - hy - 3) / 2.8) ** 2 < 1), P[5]); q = outline(q, K)
    for s in (-1, 1):
        ex = hx_ + s * 3.4
        if p in (0, 1): paint(q, (np.abs(x - ex) < 1.8) & (np.abs(y - hy - .5 - .25 * np.abs(x - ex)) < .6) | (np.abs(x - ex) < 1.1) & (np.abs(y - hy - 1) < .6), K)
        elif p == 2: paint(q, (np.abs(x - ex) < 1.6) & (np.abs(y - hy + .5) < 1.9), '#bce48c'); paint(q, (np.abs(x - ex) < .7) & (np.abs(y - hy + .5) < 1.9), K)
        else: paint(q, (np.abs(x - ex) < 2) & (np.abs(y - hy + .9 - .45 * np.abs(x - ex)) < .7), K)
    paint(q, (np.abs(x - hx_) < 1.1) & (np.abs(y - hy - 1.9) < .6), '#d86a78'); over(im, q, 0, 0); return im
def haato(r=0): im = blank(15, 14); x, y = grid(15, 14); u, v = (x - 7.5) / 5.6, (6.6 - y) / 5.4; m = (u * u + v * v - .75) ** 3 - u * u * v ** 3 * 1.2 < 0; paint(im, m, '#ff5a8a'); paint(im, m & (np.hypot(x - 5, y - 4.6) < 1.3), '#ffffff'); return outline(im, K)


if __name__ == '__main__':
    o = blank(560, 330); o[...] = (70, 50, 62, 255)
    for i, (k, f) in enumerate(SINA.items()): over(o, f(), i % 15 * 36 + 4, 4); over(o, kami(k, [None, 'a', 'b', 'c'][i % 4], i == 0), i % 8 * 44 + 4, 100 + i // 8 * 40)
    for i, a in enumerate((('$', 0), ('a', 0), ('b', 0), ('c', 0), ('h', 0), ('$', 1), ('h', 1))): over(o, hako_(*a), i * 46 + 4, 40)
    for i, s in enumerate(('sakana', 'jitensya')): over(o, SINA[s](), 5 * 46 + 8 + i * 46, 30)
    for i in range(4): over(o, neko(i), 380 + i * 42, 110)
    over(o, haato(), 380, 150); over(o, futa(), 400, 150); save(o, _E + '/tmp/mono.png', 2)

# -*- coding: utf-8 -*-
"""絵札。表の絵 15 枚（紅・蒼・咲が旅で見た物）、たまりんのらくがき 10 枚、たまりんの顔 2 枚（紅が描いた・蒼が描いた）、うら"""
import os as _o; _E = _o.path.dirname(_o.path.abspath(__file__)); _R = _o.path.normpath(_E + '/../../..')      # ここ（元の絵 src/・字体 ji/・途中の物 tmp/ は、手元だけ）と rebell_src
from px import *
from yuka import KI, AO, AKA, MID, KIN, ASA, TETU, R
from mono import SIRO, MIZU, MURA
K = '#1a1030'; N = 36; CW, CH = 48, 56
MIK = R('#6a2c0c #a84c10 #d87814 #f8a020 #ffc040 #ffe08c #fff4d0'); HAI = R('#2e2e44 #4c4e68 #74788f #9ea4b4 #c8ccd4 #eceef0 #ffffff'); CHA = R('#2a140e #4c2818 #744428 #a06a3c #c8935a #e8c48c #faeaca'); MOMO = R('#5c1c44 #983060 #d0507c #f480a0 #ffb0c0 #ffdce0 #fff6f6'); IMO = R('#3a0c34 #641a4c #902c60 #b84874 #dc7490 #f4a8b0 #ffe0d8')
def n(w=N, h=N): return blank(w, h)
def put(im, m, P, v, d=.2, out=K): o = blank(im.shape[1], im.shape[0]); shade(o, m, np.clip(v, .03, .97), P, d); over(im, outline(o, out) if out is not None else o, 0, 0)
def xy(im): return grid(im.shape[1], im.shape[0])
def el(im, cx, cy, a, b, P, v0=.62, gx=.03, gy=.04, out=K, rot=0, d=.2):
    x, y = xy(im); c, s = math.cos(rot), math.sin(rot); u = (x - cx) * c + (y - cy) * s; w = -(x - cx) * s + (y - cy) * c; m = (u / a) ** 2 + (w / b) ** 2 < 1; put(im, m, P, v0 - gx * (x - cx) - gy * (y - cy), d, out); return m
def pg(im, pts, P, v0=.6, gx=.02, gy=.03, out=K, d=.2): x, y = xy(im); m = poly(im.shape[1], im.shape[0], pts); cx, cy = np.mean(pts, 0); put(im, m, P, v0 - gx * (x - cx) - gy * (y - cy), d, out); return m
def ln(im, pts, r, c, out=None):
    o = blank(im.shape[1], im.shape[0]); d, s, t = stroke(im.shape[1], im.shape[0], [(p + (r,))[:3] for p in pts]); paint(o, d < 1, c); over(im, outline(o, out) if out is not None else o, 0, 0)
def dot(im, x0, y0, r, c, a=255): x, y = xy(im); paint(im, np.hypot(x - x0, y - y0) < r, c, a)
def px(im, L, c):
    for a, b in L: im[b, a] = (*hx(c), 255)

# ---- 表の絵 36×36。背は、場所ごとの色 ----
def sora(im, P, hy=None, U=None, d=.9):
    x, y = xy(im); shade(im, np.ones(x.shape, bool), np.clip(.04 + .92 * y / (hy or N), 0, .99), P, d)
    if hy: m = y > hy; shade(im, m, np.clip(.9 - .8 * (y - hy) / (N - hy), 0, .99), U, .8); paint(im, m & (noise(N, N, 7, 1.2, 3) > .72), U[-1], 190)
YUU = R('#5a3c84 #a05088 #e07080 #f8a070 #ffd088'); HIRU = R('#4c8cd0 #6cacdc #94cce8 #c0e4ec #e8f6ec'); UMI = R('#0c3c6c #14588c #2080a8 #40a8bc #7cd0d0'); YORU = R('#101440 #1c2460 #303c84 #5060a8 #8088c8')
def manta():
    im = n(); sora(im, R('#0c3060 #124a80 #1c6ca0 #3494b8 #6cc4d0')); x, y = xy(im)
    for a, b, r in ((6, 30, 2), (31, 8, 1.6), (28, 30, 1.2), (8, 6, 1.2)): dot(im, a, b, r, '#9ce4e4'); dot(im, a, b, r - .9, '#3494b8')
    ln(im, [(18, 24), (20, 30), (25, 34)], .9, '#22306c', K); pg(im, [(18, 7), (22, 10), (34, 12), (35, 15), (27, 20), (21, 27), (18, 28), (15, 27), (9, 20), (1, 15), (2, 12), (14, 10)], R('#141c50 #243478 #3a54a0 #6484c4 #a4bce0'), .62, 0, .035)
    for s in (-1, 1): pg(im, [(18 + s * 3, 10), (18 + s * 5.5, 3.5), (18 + s * 7, 4), (18 + s * 6, 10)], R('#141c50 #243478 #3a54a0 #6484c4 #a4bce0'), .7); dot(im, 18 + s * 6.4, 11.6, 1.7, '#ffffff'); dot(im, 18 + s * 6.2, 11.9, 1., K)
    paint(im, (np.abs(y - 15 - .05 * (x - 18) ** 2) < .6) & (np.abs(x - 18) < 3.2), K); [paint(im, (np.abs(x - 18 - s * (4 + i * 1.8)) < .5) & (np.abs(y - 19.5 + i * .5) < 1.6), '#141c50') for s in (-1, 1) for i in range(3)]; return im
def iruka():
    im = n(); sora(im, HIRU, 25, UMI); x, y = xy(im); P = R('#1c3468 #2c5c98 #4c8cc4 #84bce0 #c8e8f4 #ffffff')
    pg(im, [(5, 24), (1, 20), (1, 27), (4, 28)], P, .45); m = pg(im, [(4, 25), (6, 17), (12, 10), (19, 7), (26, 8), (30, 12), (35, 14.5), (34, 17), (29, 17.5), (22, 17), (14, 19), (8, 25)], P, .60, 0, .05); pg(im, [(16, 8.5), (14, 2.5), (21, 7)], P, .5); pg(im, [(20, 16.5), (16, 23), (23, 18)], P, .4); paint(im, m & (y > 13.5 + (26 - x) * .22) & (x > 11) & (x < 34), P[5]); dot(im, 27.5, 12, 1.3, K); px(im, [(27, 11)], '#ffffff'); ln(im, [(30, 15.5), (33, 15.4)], .5, P[0])
    for a, b in ((8, 30), (13, 29), (4, 32), (27, 28), (31, 31)): dot(im, a, b, 1.3, '#ffffff')
    return im
def rocket():
    im = n(); sora(im, YORU); x, y = xy(im)
    for a, b in ((4, 5), (30, 4), (7, 15), (32, 17), (26, 11), (3, 26)): px(im, [(a, b)], '#fff4c0')
    [dot(im, a, b, r, c) for a, b, r, c in ((13, 34, 4, '#c8ccd4'), (23, 34, 4, '#c8ccd4'), (18, 34, 4.4, '#eceef0'), (18, 31, 3, '#ffce48'), (18, 30, 1.8, '#ffffff'))]
    for s in (-1, 1): pg(im, [(18 + s * 4, 19), (18 + s * 9.5, 27), (18 + s * 9, 30), (18 + s * 4, 27)], AKA[1:6], .6)
    m = pg(im, [(18, 2), (21.5, 7), (23.5, 13), (23.5, 24), (22, 28), (14, 28), (12.5, 24), (12.5, 13), (14.5, 7)], HAI, .72, .055, 0); paint(im, m & (y < 9), '#d84c48'); paint(im, m & (y < 9) & (x > 19), '#a42a3c'); paint(im, m & (np.abs(y - 24.5) < 1), '#d84c48'); dot(im, 18, 15, 3.4, K); dot(im, 18, 15, 2.5, '#35a0b8'); dot(im, 17.3, 14.2, 1, '#effffa'); return im
def koala():
    im = n(); sora(im, R('#3c7c50 #5ca060 #88c478 #b8e098 #e0f4c0')); x, y = xy(im); ln(im, [(29, 0), (28, 18), (31, 36)], 3.2, '#8a5a38', K); ln(im, [(28, 0), (27, 18), (30, 36)], .8, '#c8935a')
    for a, b, q in ((33, 8, .4), (24, 4, -.5), (33, 26, .3)): el(im, a, b, 4.5, 1.8, MID[1:], .6, rot=q)
    el(im, 15, 29, 10, 8, HAI[:6], .58); el(im, 15, 30, 5, 5, HAI[3:], .75, out=None)
    for s in (-1, 1): el(im, 15 + s * 10.5, 11, 5.4, 5.4, HAI[:6], .6); dot(im, 15 + s * 10.8, 11.6, 2.8, '#ffb0c0')
    el(im, 15, 16, 10.5, 9.2, HAI[:6], .66); el(im, 15, 18.5, 2.5, 3.9, R('#101020 #1e1e34 #3c3c58 #74788f'), .6, out=None)
    for s in (-1, 1): dot(im, 15 + s * 5.2, 15.5, 1.5, K); px(im, [(int(15 + s * 5.2 - .6), 14)], '#ffffff'); dot(im, 15 + s * 7, 19.5, 1.6, '#f8a8b0')
    ln(im, [(23, 29), (28, 26)], 2.3, '#9ea4b4', K); return im
def imo():
    im = n(); sora(im, R('#e8a050 #f4bc68 #fcd888 #ffeeb4')); x, y = xy(im); el(im, 18, 31, 15, 3, R('#a86c30 #c88c44'), .5, out=None)
    for s in (0, 1, 2): ln(im, [(11 + s * 6, 9), (9.6 + s * 6, 6.5), (12 + s * 6, 4), (10.6 + s * 6, 1.5)], .8, '#ffffff')
    m = el(im, 15, 21, 13.5, 6.6, IMO, .6, .01, .055, rot=-.28); c = poly(N, N, [(23, 9.5), (31.5, 13.5), (32, 20), (26, 25), (20.5, 20)]); o = blank(N, N); shade(o, c, np.clip(.86 - .02 * (y - 12), .1, .97), KIN[2:], .4); over(im, outline(o, IMO[1]), 0, 0); paint(im, c & (noise(N, N, 2.2, 2.2, 4) > .66), '#fffbd8'); [paint(im, m & ~c & (np.abs(x - a) < 1.4) & (np.abs(y - b) < .55), IMO[1]) for a, b in ((7, 24), (12, 20), (15, 25), (19, 18), (10, 27))]; return im
def sirokuma():
    im = n(); sora(im, R('#3c9cb4 #64bcc8 #98d8d8 #d0f0e4')); x, y = xy(im); pg(im, [(5, 21), (31, 21), (26, 32), (10, 32)], AO[2:], .62, .03, .02); ln(im, [(12, 33.5), (24, 33.5)], 1.3, '#1f6a94', K); el(im, 18, 15, 13, 11, R('#b0c8e0 #d4e4f0 #f0f8fc #ffffff #ffffff'), .74, .025, .03); paint(im, (np.abs(y - 22) < .9) & (np.abs(x - 18) < 13.5), '#effffa')
    for a, b in ((12.5, 14), (23.5, 14)): el(im, a, b, 1.6, 2, R('#2a140e #4c2818'), .6, out=None)
    el(im, 18, 18, 2.2, 1.6, R('#2a140e #4c2818'), .6, out=None); el(im, 18, 4, 2.8, 2.6, AKA[2:], .6); ln(im, [(18, 2), (21, 0)], .5, '#27694a')
    for a, b, P in ((8, 10, MIK[2:]), (28, 10, MIK[2:]), (8, 18, MID[2:]), (28, 18, MOMO[1:])): el(im, a, b, 2.7, 2, P, .6)
    return im
def tamago():
    im = n(); sora(im, R('#54688c #7c90ac #a8bccc #d4e0e0')); x, y = xy(im)
    for s in (0, 1, 2): ln(im, [(10 + s * 8, 9), (8 + s * 8, 6), (11 + s * 8, 3), (9 + s * 8, 0)], .9, '#ffffff')
    for a in (11, 25): el(im, a, 18, 6.2, 8, R('#b89878 #dcc4a4 #f4e6cc #fffaf0 #ffffff'), .66, .05, .035)
    el(im, 18, 20, 6.6, 8.4, R('#b89878 #dcc4a4 #f4e6cc #fffaf0 #ffffff'), .7, .05, .035); c = poly(N, N, [(3, 23), (33, 23), (30, 34), (6, 34)]); put(im, c, KIN[:6], .52 - .03 * (y - 24) + .0 * x, .1); paint(im, c & (((x + y).astype(int) % 6 < 2)), '#7e4414', 170); paint(im, c & (((x - y).astype(int) % 6 < 2)), '#ffe890', 120); ln(im, [(3, 23), (33, 23)], 1.2, '#e8a428', K); return im
def kaimon():
    im = n(); sora(im, YUU, 26, R('#3c2c6c #6c4488 #b06490 #f09888 #ffd8a0')); x, y = xy(im); dot(im, 28, 10, 4.2, '#fff0c0'); m = pg(im, [(1, 26), (8, 20), (14, 11), (17, 7.5), (20, 7.5), (23, 11), (28.5, 20), (35, 26)], R('#1c2c4c #244c54 #2f6c58 #54945c #98bc68'), .66, .045, .01); paint(im, m & (np.abs(y - 16 + .2 * (x - 18)) < .6) & (x > 12) & (x < 24), '#98bc68'); ln(im, [(21, 30), (29, 30)], .6, '#fff0c0'); ln(im, [(5, 32), (12, 32)], .6, '#fff0c0'); return im
def sakura():
    im = n(); sora(im, HIRU, 27, UMI); x, y = xy(im)
    for a, b, r in ((17, 11, 3.2), (20, 7, 4.2), (26, 4, 4.8), (32, 3, 4)): dot(im, a, b + 1, r + .6, '#74788f')
    for a, b, r in ((17, 11, 2.8), (20, 6.6, 3.8), (26, 3.6, 4.4), (32, 2.4, 3.6)): dot(im, a, b, r, '#c8ccd4'); dot(im, a - 1, b - 1, r * .5, '#ffffff')
    m = pg(im, [(0, 27), (5, 21), (9, 15), (13, 13.5), (16, 15), (20, 14), (24, 16), (29, 21), (35, 27)], R('#3c2c48 #5c4858 #886c68 #b09480 #d8c4a0'), .62, .03, .0); paint(im, m & (y > 21 + 1.5 * np.sin(x * .7)), '#3c7c50'); paint(im, m & (y > 23 + 1.2 * np.sin(x * .9 + 1)), '#27694a')
    for a in (10, 15, 21): paint(im, m & (np.abs(x - a - (y - 15) * .12 * (a - 15)) < .6) & (y > 15) & (y < 21), '#5c4858')
    return im
def nano():
    im = n(); sora(im, R('#5ca8dc #84c4e8 #b4e0ec #dcf4e4')); x, y = xy(im); m = y > 28; shade(im, m, np.clip(.6 - .05 * (y - 28), .1, .9), MID[1:], .6)
    for a, h in ((9, 15), (19, 9), (28, 16)):
        ln(im, [(a + 1, 36), (a, 26), (a, h + 2)], 1, '#459458', K); el(im, a - 4, 28, 4, 1.7, MID[2:], .6, rot=.5); el(im, a + 4, 25, 4, 1.7, MID[2:], .6, rot=-.5)
        for dx, dy in ((-4, 1), (4, 1), (-2.5, -3), (2.5, -3), (0, 2.5)):
            o = blank(N, N); [dot(o, a + dx + u, h + dy + w, 1.5, '#ffd834') for u, w in ((-1.2, 0), (1.2, 0), (0, -1.2), (0, 1.2))]; dot(o, a + dx, h + dy, .9, '#f8a020'); over(im, outline(o, '#a86414'), 0, 0)
    return im
def toudai():
    im = n(); sora(im, R('#1c2c68 #3c4c8c #7468a4 #c084a4 #f8b490'), 28, UMI); x, y = xy(im)
    for s, q in ((-1, 0), (1, 0)): m = poly(N, N, [(18, 9), (18 + s * 20, 2), (18 + s * 20, 15)]); paint(im, m & (bay(N, N) < .75), '#ffe890', 200)
    pg(im, [(3, 36), (6, 30), (13, 28), (25, 28), (31, 31), (35, 36)], R('#1c1c34 #34344c #545468 #84808c'), .6); pg(im, [(14, 30), (15, 13), (21, 13), (22, 30)], HAI, .78, .07, 0); paint(im, (np.abs(x - 18) < 4) & (np.abs(y - 21) < 0), K); pg(im, [(13, 13.5), (23, 13.5), (23, 11.5), (13, 11.5)], HAI, .5); pg(im, [(15, 11), (21, 11), (21, 6.5), (15, 6.5)], KIN[3:], .8); pg(im, [(14, 6.5), (22, 6.5), (18, 2.5)], AKA[1:5], .6); paint(im, (np.abs(x - 18) < 1.2) & (np.abs(y - 27.5) < 2.5), '#4c4e68'); paint(im, (np.abs(x - 18) < 1) & (np.abs(y - 18) < 1.3), '#4c4e68'); return im
def camera():
    im = n(); sora(im, R('#6c3060 #a04c74 #d47c84 #f0b494')); x, y = xy(im); ln(im, [(4, 14), (6, 4), (18, 1), (30, 4), (32, 14)], 1., '#4c2818', K); P = R('#14141e #242432 #3c3c50 #5c5e74 #8c90a4'); pg(im, [(12, 12), (14, 7.5), (22, 7.5), (24, 12)], P, .7); pg(im, [(3, 12), (33, 12), (33, 30), (3, 30)], P, .55); paint(im, (x > 3) & (x < 33) & (y > 12) & (y < 15.5), '#c8ccd4'); paint(im, (x > 3) & (x < 33) & (y > 27.5) & (y < 30), '#8c90a4'); el(im, 18, 22, 8, 8, HAI, .6); el(im, 18, 22, 6, 6, R('#0c0c20 #14286c #2c5cac #6ab4e0'), .5, .08, .08, out=None); dot(im, 15.7, 19.6, 1.6, '#ffffff'); dot(im, 20.5, 24.6, .9, '#a4d8f4'); paint(im, (np.abs(x - 28.5) < 2) & (np.abs(y - 18.5) < 1.5), '#d84c48'); pg(im, [(6, 12), (10, 12), (10, 9.8), (6, 9.8)], HAI, .7); return im
def drone():
    im = n(); sora(im, R('#3c4c98 #6478b8 #94a8d4 #ccd8e8')); x, y = xy(im); P = R('#1c2434 #34445c #586c88 #8ca4b8 #c8d8e0 #f4fcfc')
    for s in (-1, 1): ln(im, [(18 + s * 4, 17), (18 + s * 12, 11)], 1.2, '#586c88', K); el(im, 18 + s * 12, 8.5, 6, 1.7, R('#e0f4fc #ffffff'), .6); ln(im, [(18 + s * 12, 9), (18 + s * 12, 12.5)], 1.3, '#34445c', K); ln(im, [(18 + s * 5, 23), (18 + s * 8, 29), (18 + s * 11, 29)], .9, '#586c88', K)
    el(im, 18, 18.5, 9, 7, P, .66, .02, .05); el(im, 18, 19.5, 4, 4, R('#0c1c18 #0e3c34 #1c8c64 #7dffb0'), .55, .06, .06); dot(im, 16.8, 18.2, 1.1, '#ffffff'); paint(im, (np.abs(y - 13.2) < .6) & (np.abs(x - 18) < 3), '#7dffb0'); return im
def oke():
    im = n(); sora(im, R('#5c4468 #94688c #cc98a4 #f4d0c0')); x, y = xy(im)
    for s in (0, 1, 2): ln(im, [(10 + s * 8, 13), (8 + s * 8, 9), (11.5 + s * 8, 6), (9.5 + s * 8, 2)], 1.1, '#ffffff')
    m = pg(im, [(3, 17), (33, 17), (30, 33), (6, 33)], CHA[1:], .62, .025, .012); paint(im, m & ((x * 1).astype(int) % 5 == 0), CHA[1], 180); [paint(im, m & (np.abs(y - b - .5 * ((x - 18) / 15) ** 2 * -2) < 1.1), '#ffce48') for b in (22, 30)]; el(im, 18, 17, 15, 3.8, AO[2:], .7); el(im, 24, 15.5, 4, 2.6, MIK[2:], .6); px(im, [(23, 14)], '#ffffff'); pg(im, [(7, 13), (15, 12), (16, 18), (8, 20)], R('#c8ccd4 #eceef0 #ffffff'), .7); paint(im, poly(N, N, [(8, 16), (15.5, 15), (15.8, 16.5), (8.2, 17.6)]), '#d84c48'); return im
def siden():
    im = n(); sora(im, HIRU); x, y = xy(im); ln(im, [(0, 2), (36, 2)], .5, '#4c4e68'); ln(im, [(18, 7), (14, 4.5), (21, 2)], .7, '#4c4e68'); paint(im, y > 31, '#88b468'); paint(im, np.abs(y - 32.5) < .6, '#4c4e68'); m = pg(im, [(5, 9), (7, 6.5), (29, 6.5), (31, 9), (31, 30), (5, 30)], MID[1:], .55, .01, .006); paint(im, m & (y < 19) & (y > 8), '#f8e8b0'); paint(im, m & (np.abs(y - 19.5) < .8), '#ffce48')
    for a, w in ((8, 5), (14.5, 7), (23, 5)): q = (x > a) & (x < a + w) & (y > 10) & (y < 17); paint(im, q, '#2c5c98'); paint(im, q & (x + y < a + 15), '#a4d8f4')
    for a in (10, 26): dot(im, a, 24.5, 2.3, K); dot(im, a, 24.5, 1.5, '#fff4c0')
    paint(im, (np.abs(x - 18) < 4.5) & (np.abs(y - 24.5) < 1.6), '#f8e8b0'); paint(im, (np.abs(y - 29) < 1) & (x > 5) & (x < 31), '#17463a'); return im
E_ = [('manta', manta, 'マンタ'), ('iruka', iruka, 'イルカ'), ('rocket', rocket, 'ロケット'), ('koala', koala, 'コアラ'), ('imo', imo, 'おいも'), ('sirokuma', sirokuma, '白熊'), ('tamago', tamago, '温泉たまご'), ('kaimon', kaimon, '開聞岳'), ('sakura', sakura, '桜島'), ('nano', nano, '菜の花'), ('toudai', toudai, '灯台'), ('camera', camera, 'カメラ'), ('drone', drone, 'ドローン'), ('oke', oke, '湯おけ'), ('siden', siden, '市電')]

# ---- たまりんのらくがき。クレヨンの線だけで描く（紙の地のまま） ----
def cre(im, pts, c, r=1.25, sd=0):
    """クレヨンの線：ざらざらで、少しゆれる"""
    rs = np.random.RandomState(sd + len(pts) * 7); p = [(a + rs.rand() * .9 - .45, b + rs.rand() * .9 - .45, r * (.85 + .3 * rs.rand())) for a, b in pts]; d, s, t = stroke(N, N, p, 10); g = np.random.RandomState(5).rand(N, N); paint(im, (d < 1) & (g > .07), c); paint(im, (d >= 1) & (d < 1.45) & (g > .74), c)
def nuri(im, pts, c, a=.52):      # ぐしゃぐしゃ塗り
    m = poly(N, N, pts); x, y = xy(im); g = np.random.RandomState(9).rand(N, N); paint(im, m & (np.sin((x + y * .8) * 1.55) > -.35) & (g < .55 + a * .7), c)
def maru(cx, cy, a, b, k=9, z=0): return [(cx + a * math.cos(z + i * 2 * math.pi / k), cy + b * math.sin(z + i * 2 * math.pi / k)) for i in range(k + 1)]
def me(im, a, b, w, c='#2a2440'): cre(im, [(a, b), (a + .4, b + .5)], c, 1.5); cre(im, [(a + w, b), (a + w + .4, b + .5)], c, 1.5)
def kuti(im, a, b, w, c='#d83c50'): cre(im, [(a, b), (a + w / 2, b + w * .32), (a + w, b)], c, 1)
AKAc, AOc, MIDc, KIc, KUc, MUc, CHc, MZc, DAc = '#e04458', '#3468d8', '#2c9c58', '#f4b81c', '#3a3450', '#9050b8', '#96603c', '#38a8d8', '#f48428'
def r_manta(im): q = [(18, 7), (34, 15), (18, 25), (2, 15), (18, 7)]; nuri(im, q, MZc); cre(im, q, AOc); cre(im, [(18, 25), (15, 29), (21, 31), (17, 35)], AOc); me(im, 14, 13, 7); kuti(im, 14, 17, 8)
def r_iruka(im): nuri(im, maru(17, 17, 13, 6), MZc); cre(im, maru(17, 17, 13, 6, 10), AOc); cre(im, [(4, 17), (0.8, 11), (1, 23), (4, 18)], AOc); cre(im, [(15, 11), (18, 4), (21, 11)], AOc); me(im, 24, 14, 0); kuti(im, 23, 18, 6); [cre(im, [(a, 30), (a + 3, 27), (a + 6, 30)], MZc) for a in (2, 11, 20, 28)]
def r_rocket(im): q = [(18, 2), (24, 11), (24, 25), (12, 25), (12, 11), (18, 2)]; nuri(im, [(18, 2), (24, 11), (12, 11)], AKAc); cre(im, q, KUc); cre(im, [(12, 18), (6, 26), (12, 25)], AKAc); cre(im, [(24, 18), (30, 26), (24, 25)], AKAc); cre(im, maru(18, 16, 2.6, 2.6, 6), AOc); cre(im, [(14, 28), (15, 34), (18, 29), (21, 35), (23, 28)], DAc, 1.5)
def r_koala(im): nuri(im, maru(18, 21, 11, 10), '#a8aec0'); cre(im, maru(18, 21, 11, 10, 10), KUc); cre(im, maru(6, 10, 4.5, 4.5, 7), KUc); cre(im, maru(30, 10, 4.5, 4.5, 7), KUc); me(im, 13, 18, 10); nuri(im, maru(18, 22, 2.5, 4), KUc, 1.2); cre(im, maru(18, 22, 2, 3.4, 6), KUc, 1.4); kuti(im, 14, 28, 8)
def r_imo(im): q = maru(18, 21, 14, 7.5, 9, .3); nuri(im, q, MUc); cre(im, q, MUc, 1.5); me(im, 13, 19, 8); kuti(im, 13, 23, 8); [cre(im, [(a, 11), (a - 2, 8), (a + 1, 5), (a - 1, 2)], KUc, .8) for a in (11, 19, 27)]
def r_sirokuma(im): cre(im, [(4, 22), (32, 22), (25, 33), (11, 33), (4, 22)], AOc, 1.4); nuri(im, [(4, 22), (32, 22), (25, 33), (11, 33)], MZc); cre(im, [(5, 21), (7, 11), (13, 6), (23, 6), (29, 11), (31, 21)], MZc); me(im, 13, 13, 9); kuti(im, 14, 17, 7); cre(im, maru(18, 3, 2, 2, 6), AKAc, 1.5); cre(im, [(8, 15), (10, 16)], DAc, 1.9); cre(im, [(27, 15), (29, 16)], MIDc, 1.9)
def r_kaimon(im): q = [(2, 31), (16, 9), (20, 9), (34, 31), (2, 31)]; nuri(im, q, MIDc); cre(im, q, MIDc, 1.4); me(im, 14, 20, 8); kuti(im, 14, 25, 8); cre(im, maru(30, 7, 3, 3, 7), AKAc, 1.3); [cre(im, [(30 + 5 * math.cos(a), 7 + 5 * math.sin(a)), (30 + 6.3 * math.cos(a), 7 + 6.3 * math.sin(a))], AKAc, .8) for a in (1, 2, 3, 4)]
def r_camera(im): q = [(4, 12), (32, 12), (32, 30), (4, 30), (4, 12)]; nuri(im, q, '#8c88a0'); cre(im, q, KUc, 1.4); cre(im, [(12, 12), (14, 7), (22, 7), (24, 12)], KUc); cre(im, maru(18, 21, 6, 6, 9), KUc, 1.3); cre(im, maru(18, 21, 2.3, 2.3, 6), MZc, 1.4); cre(im, [(28, 16), (29, 16.4)], AKAc, 1.5); [cre(im, p, KIc, 1) for p in ([(28, 9), (31, 4)], [(31, 10), (35, 7)], [(25, 7), (25, 2)])]
def r_toudai(im): q = [(13, 32), (15, 13), (21, 13), (23, 32), (13, 32)]; cre(im, q, KUc); cre(im, [(14, 13), (18, 5), (22, 13)], AKAc, 1.5); nuri(im, [(14, 13), (18, 5), (22, 13)], AKAc); [cre(im, p, KIc, 1.3) for p in ([(11, 9), (2, 5)], [(11, 12), (2, 14)], [(25, 9), (34, 5)], [(25, 12), (34, 14)])]; me(im, 16, 19, 4); kuti(im, 15.5, 23, 5); cre(im, [(2, 33), (8, 31), (14, 34), (20, 32), (26, 34), (34, 32)], MZc, 1.4)
def r_nano(im):
    for a, h in ((9, 14), (19, 9), (28, 15)): cre(im, [(a, h + 4), (a + 1, 24), (a, 34)], MIDc, 1.2); [cre(im, maru(a + 3.4 * math.cos(z), h + 3.4 * math.sin(z), 1.2, 1.2, 4), KIc, 1.2) for z in (0, 1.57, 3.14, 4.7)]; cre(im, [(a, h), (a + .5, h + .4)], DAc, 1.5)
    cre(im, [(9, 27), (4, 24)], MIDc); cre(im, [(28, 27), (33, 24)], MIDc)
RAKU = [('manta', r_manta), ('iruka', r_iruka), ('rocket', r_rocket), ('koala', r_koala), ('imo', r_imo), ('sirokuma', r_sirokuma), ('kaimon', r_kaimon), ('camera', r_camera), ('toudai', r_toudai), ('nano', r_nano)]

# ---- たまりんの顔。紅 = 太いクレヨンで元気に、蒼 = 細い色えんぴつで ていねいに ----
def tama_k(im):
    c = '#1e8a44'; h = [(6, 12), (11, 6), (18, 4), (25, 6), (30, 12), (33, 21), (29, 30), (18, 33), (7, 30), (3, 21), (6, 12)]; nuri(im, h, '#4cc060', 1); f = maru(18, 22, 9.5, 8, 10); m = poly(N, N, f); paint(im, m, '#fff0c8'); cre(im, h, c, 1.5); cre(im, f, c, 1)
    for s in (-1, 1): cre(im, [(18 + s * 5, 5), (18 + s * 8, 1), (18 + s * 11, 1.5)], KIc, 1.5); cre(im, maru(18 + s * 7.5, 8.5, 2.2, 2.2, 6), KUc, .9); cre(im, [(18 + s * 7.5, 8.5), (18 + s * 7.6, 9)], KUc, 1.); cre(im, [(18 + s * 4, 20), (18 + s * 4, 21.2)], KUc, 1.5); cre(im, [(18 + s * 7.5, 24), (18 + s * 8, 24.3)], '#f48890', 1.5)
    paint(im, poly(N, N, maru(18, 13, 7, 3, 10)), '#f4c81c'); cre(im, maru(18, 13, 7, 3, 9), '#c88c14', .9); q = poly(N, N, [(13, 24), (23, 24), (21, 29), (15, 29)]); paint(im, q, '#e04458'); cre(im, [(12.5, 24), (18, 24.6), (23.5, 24)], KUc, .9); cre(im, [(13, 24.5), (15, 29), (21, 29), (23, 24.5)], KUc, .9)
def tama_a(im):
    L = '#2c4468'; x, y = xy(im)
    h = [(7, 13), (11, 7), (18, 5), (25, 7), (29, 13), (32, 20), (30, 23), (31, 27), (26, 31), (18, 33), (10, 31), (5, 27), (6, 23), (4, 20)]; 
    for s in (-1, 1): m = poly(N, N, [(18 + s * 5, 7), (18 + s * 7, 1.5), (18 + s * 9.5, 2.5), (18 + s * 8, 8)]); o = blank(N, N); paint(o, m, '#f4d878'); over(im, outline(o, L), 0, 0); m = poly(N, N, [(18 + s * 10, 11), (18 + s * 17, 8), (18 + s * 16, 13), (18 + s * 12, 15)]); o = blank(N, N); paint(o, m, '#f4d878'); over(im, outline(o, L), 0, 0)
    m = poly(N, N, h); o = blank(N, N); paint(o, m, '#7cc88c'); paint(o, m & ((x + y).astype(int) % 3 == 0), '#94d8a0'); paint(o, m & (x + y * .3 > 32), '#60b078'); over(im, outline(o, L), 0, 0); m = ((x - 18) / 9.2) ** 2 + ((y - 22.5) / 7.6) ** 2 < 1; o = blank(N, N); paint(o, m, '#fff4dc'); over(im, outline(o, '#3c8460'), 0, 0)
    for s in (-1, 1): dot(im, 18 + s * 7.5, 9.5, 2.7, L); dot(im, 18 + s * 7.5, 9.5, 1.9, '#ffffff'); dot(im, 18 + s * 7., 9.8, 1, L); ln(im, [(18 + s * 4.3 - 1.6, 21.6), (18 + s * 4.3, 20.2), (18 + s * 4.3 + 1.6, 21.6)], .62, L); paint(im, (np.abs(x - 18 - s * 6.3) < 1.5) & (np.abs(y - 24.5) < .9), '#f8b4b4')
    m = ((x - 18) / 6.6) ** 2 + ((y - 13.4) / 2.8) ** 2 < 1; o = blank(N, N); paint(o, m, '#f4dc64'); paint(o, m & (y > 14.4), '#dcbc44'); over(im, outline(o, L), 0, 0); ln(im, [(15, 25.3), (18, 27.4), (21, 25.3)], .62, L)

# ---- 札 48×64 ----
KAMI = R('#8a6a58 #b89878 #dcc4a0 #f0e0c0 #faf2dc #ffffff')
def waku():
    im = blank(CW, CH); x, y = grid(CW, CH); cx, cy = np.minimum(x, CW - x), np.minimum(y, CH - y); m = ~((cx < 3) & (cy < 3) & (cx + cy < 4)); return im, m, x, y, cx, cy
def omote(e, na=None, raku=False, aka=None):
    """表。上に絵、下に細い札（名まえは入れない。色の帯だけ）"""
    im, m, x, y, cx, cy = waku(); paint(im, m, K); q = m & (cx > 1) & (cy > 1); shade(im, q, np.clip(.84 - .002 * y + .05 * (noise(CW, CH, 3, 3, 4) - .5), 0, .95), KAMI, .3); paint(im, q & (y < 2), KAMI[5]); paint(im, q & (y > CH - 3), KAMI[1]); paint(im, q & (x > CW - 2.1), KAMI[2])
    ox, oy = 6, 7 if not raku else 10
    if raku: over(im, e, ox, oy)
    else:
        f = (x > 5) & (x < 43) & (y > 6) & (y < 44); paint(im, f, K); over(im, e, ox, oy); pass
        for a in (-6, 0, 6): dot(im, 24 + a, 49.5, 1.5, aka or KAMI[1])
    return im
def ura():
    """うら。月と波と、竜のしっぽの うず"""
    im, m, x, y, cx, cy = waku(); paint(im, m, K); q = m & (cx > 1) & (cy > 1); paint(im, q, '#e8d4a4'); paint(im, q & (y < 2), '#fff4d4'); paint(im, q & (y > CH - 3), '#a8845c'); f = (cx > 4) & (cy > 4); paint(im, f, '#c8a468'); f = (cx > 5) & (cy > 5); B = R('#0c2848 #143c64 #1c5480 #2c749c #58a4b8'); shade(im, f, np.clip(.30 + .006 * y, 0, .99), B, .5)
    for j in range(8):
        for i in range(-1, 6):
            a, b = i * 10 + (j % 2) * 5 + 4, 54 - j * 5; r = np.hypot(x - a, y - b); z = f & (r < 5.4) & (y < b) & (y > 22); paint(im, z, B[1]); paint(im, z & (np.abs(r - 4.7) < .6), B[4]); paint(im, z & (np.abs(r - 2.6) < .55), B[3])
    dot(im, 24, 17, 9.2, '#0c2848'); dot(im, 24, 17, 8, '#ffe8a8'); dot(im, 22.2, 15.4, 4.4, '#fff8dc'); dot(im, 27, 21, 1.4, '#f0c878'); dot(im, 21, 23, 1, '#f0c878')
    for a, b in ((9, 10), (38, 12), (36, 28), (11, 26)): im[b, a] = (255, 244, 200, 255)
    return im
if __name__ == '__main__':
    b = blank(16 * 52, 3 * 68); b[...] = (110, 80, 60, 255)
    for i, (k, f, j) in enumerate(E_): over(b, omote(f()), 2 + i * 52, 2)
    for i, (k, f) in enumerate(RAKU): e = blank(N, N); f(e); over(b, omote(e, raku=True), 2 + i * 52, 70)
    over(b, ura(), 2 + 15 * 52, 2)
    for i, f in enumerate((tama_k, tama_a)): e = blank(N, N); f(e); over(b, omote(e, raku=True), 2 + (11 + i) * 52, 70)
    save(b, _E + '/tmp/o/huda.png', 3)

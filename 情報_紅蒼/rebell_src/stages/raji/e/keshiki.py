# -*- coding: utf-8 -*-
"""うしろの景色（朝の指宿）と、地面の模様。景色は 640×264。場面の絵は 640×360（横）と 400×880（縦）"""
import os as _o; _E = _o.path.dirname(_o.path.abspath(__file__)); _R = _o.path.normpath(_E + '/../../..')      # ここ（元の絵 src/・字体 ji/・途中の物 tmp/ は、手元だけ）と rebell_src
from px import *
from yuka import KI, AO, AKA, MID, KIN, ASA, TETU, R
from huda import el, pg, ln, dot, xy, HAI, CHA, MIK, MOMO
from functools import lru_cache
K = '#12102a'
ASAZ = R('#5c9cd8 #78b4e4 #98ccec #b8dff0 #d8ecec #f4f0dc #fde6c0')          # 朝の空
UMI = R('#1c5c98 #2c78b0 #4498c4 #68b8d4 #98d4e0 #d0eef0')
YAMA = R('#4c7ca8 #5c90b4 #74a8bc #90c0c4'); HA = R('#1c4838 #2c6844 #448850 #68a858 #98c868 #cce48c'); NANO = R('#8c7c18 #c8a818 #f0cc28 #ffe860 #fff8b0')
YUU = R('#2c2460 #483078 #743c84 #a84c80 #dc6c6c #f89858 #ffc868 #fff0b0')     # 夕方の空
def full(im): return np.ones(im.shape[:2], bool)
def sora(im, P, y0, y1, seed=3, kumo=.56, KC=('#ffffff', '#dcecf4', '#b4d0e4'), dy=22):
    h, w = im.shape[:2]; x, y = grid(w, h); q = (y >= y0) & (y < y1); v = (y - y0) / (y1 - y0); shade(im, q, np.clip(v + .03 * (fbm(w, h, 80, 3, seed, cy=10) - .5), 0, .99), P, 1., n=8)
    c = fbm(w, h, 96, 5, seed + 5, cy=dy) + .10 * np.sin(v * math.pi) - .05; up = np.roll(c, 3, 0)
    for t, col in ((kumo, KC[2]), (kumo + .025, KC[1]), (kumo + .05, KC[0])): paint(im, q & (c > t + .02 * (bay(w, h) - .5)), col)
    paint(im, q & (c > kumo) & (c - up > .012), KC[0])
def yama(im, hy, pts, P, seed=1, dit=.5):
    """山なみ。pts = [(x, 高さ)…]"""
    h, w = im.shape[:2]; x, y = grid(w, h); xs = np.arange(w) + .5; t = np.interp(xs, [p[0] for p in pts], [p[1] for p in pts]) + 5 * (noise(w, 1, 24, 1, seed)[0] - .5) + 3 * (noise(w, 1, 7, 1, seed + 1)[0] - .5); m = (y > hy - t[None]) & (y < hy); shade(im, m, np.clip(.9 - (y - hy + t[None]) / 60 + .3 * (fbm(w, h, 22, 3, seed + 2) - .5), .02, .97), P, dit); return m
def kaimon(im, cx, hy, H, W, P, seed=4, snow=False):
    """開聞岳。すそが なだらかに広がる、とがった山"""
    h, w = im.shape[:2]; x, y = grid(w, h); xs = np.arange(w) + .5; d = np.abs(xs - cx) / W; t = H * np.clip(1 - d, 0, 1) ** 1.45; t = np.minimum(t, H * .965 + 1.2 * np.sin(xs * .9)); t += np.where((xs - cx > W * .30) & (xs - cx < W * .46), 2.4, 0) + 1.6 * (noise(w, 1, 9, 1, seed)[0] - .5) * (d < 1)
    m = (y > hy - t[None]) & (y < hy); s = (xs - cx)[None] / (np.maximum(y - hy + H, 4) * W / H * .8); rid = fbm(w, h, 15, 3, seed + 3, cy=60); v = .60 - .30 * s + .34 * (rid - .5) - .10 * (y - hy + H) / H; shade(im, m, np.clip(v, .03, .97), P, .5); return m
def umi(im, y0, y1, P=UMI, seed=6, hi='#eafcfc', k=.30):
    h, w = im.shape[:2]; x, y = grid(w, h); q = (y >= y0) & (y < y1); v = (y - y0) / max(1, y1 - y0); shade(im, q, np.clip(.86 - v * .7 + .16 * (noise(w, h, 40, 2.2, seed) - .5), .02, .98), P, .8); n_ = noise(w, h, 13, 1.25, seed + 1) + .2 * (noise(w, h, 60, 4, seed + 2) - .5); paint(im, q & (n_ > .80 + .05 * v), hi); return q
def kusa(im, top, P, seed=2, den=1.):
    """草むら。top = x ごとの上のはし"""
    h, w = im.shape[:2]; x, y = grid(w, h); xs = np.arange(w); t = top + 3 * (noise(w, 1, 5, 1, seed)[0] - .5) - 3 * (np.random.RandomState(seed).rand(w) > .7); m = y > t[None]; v = .78 - (y - t[None]) / 46 + .5 * (fbm(w, h, 7, 2, seed + 3, cy=9) - .5); shade(im, m, np.clip(v, .03, .97), P, .6); return m
def hana(im, top, bot, seed, P=NANO, n=900, r=1.5):
    w = im.shape[1]; rs = np.random.RandomState(seed); L = sorted((top(a) + b * (bot - top(a)), a) for a, b in zip(rs.rand(n) * w, rs.rand(n) ** 1.3))
    H = im.shape[0]
    for b, a in L:
        k = (b - 100) / 160; s = r * (.7 + .6 * max(0, k)); i = rs.randint(1, 5); a, b = int(a), int(b)
        for dx, dy, c in ((0, 0, i), (1, 0, max(0, i - 1)), (0, 1, max(0, i - 2)), (1, 1, max(0, i - 2)), (-1, 0, i), (0, -1, min(4, i + 1))):
            X, Y = a + dx, b + dy
            if 0 <= X < w and 0 <= Y < H and (abs(dx) + abs(dy) < s + .2): im[Y, X, :3] = P[c]
def ita(im, q, P, v0=.4, seed=3, hh=17, L=0):
    h, w = im.shape[:2]; x, y = grid(w, h); b = (y / hh).astype(int); tn = np.random.RandomState(seed).rand(199)[b % 199]; shade(im, q, np.clip(v0 + L + .08 * (tn - .5) + .07 * (fbm(w, h, 50, 3, seed + 1, cy=2.4) - .5) * 2, .02, .96), P, .5); paint(im, q & (y.astype(int) % hh == hh - 1), P[1], 170); paint(im, q & (y.astype(int) % hh == 0), P[5], 70)
def tabako(im, a, b, ww, hh, P, s='#f4eee0'): pg(im, [(a, b - hh), (a + ww, b - hh), (a + ww, b), (a, b)], P, .56, .012, .02, K); x, y = xy(im); paint(im, (x > a + 2) & (x < a + ww - 2) & (np.abs(y - b + hh * .55) < 1.2), s)
def mado(im, x0, y0, x1, y1, e, P):
    """窓わくと、むこうの景色 e"""
    h, w = im.shape[:2]; x, y = grid(w, h); f = (x > x0 - 7) & (x < x1 + 7) & (y > y0 - 7) & (y < y1 + 8); paint(im, dil(f, 1), K); shade(im, f, np.clip(.62 - .002 * (y - y0), 0, .95), P, .3); im[y0:y1, x0:x1] = e[:y1 - y0, :x1 - x0]; q = (x > x0) & (x < x1) & (y > y0) & (y < y1)
    for a in range(1, max(2, (x1 - x0) // 90)): c = x0 + (x1 - x0) * a / max(2, (x1 - x0) // 90); shade(im, q & (np.abs(x - c) < 2.5), np.full(x.shape, .6), P, .1); paint(im, q & (np.abs(np.abs(x - c) - 3) < .6), K)
    paint(im, q & ((x < x0 + 1) | (y < y0 + 1)), K); paint(im, f & (y > y1 + 1) & (y < y1 + 3), P[7])
@lru_cache(None)
def asaumi(w, h):
    """指宿の港の朝。知林ヶ島と、大隅の山"""
    e = blank(w, h); e[..., 3] = 255; hy = int(h * .66); sora(e, ASAZ, 0, hy + 2, 8, .57, dy=14); yama(e, hy, [(0, 10), (w * .3, 15), (w * .6, 9), (w, 16)], R('#8cb4cc #a0c4d4 #b8d4dc'), 5); umi(e, hy, h, k=.2); x, y = xy(e)
    ix = w * .66; t = 17 * np.exp(-((x - ix) / 24) ** 2) + 9 * np.exp(-((x - ix - 26) / 13) ** 2); m = (y > hy + 2 - t) & (y < hy + 2) & (np.abs(x - ix - 8) < 46); shade(e, m, np.clip(.9 - (y - hy + t) / 22 + .3 * (fbm(w, h, 6, 2, 3) - .5), 0, .97), HA[:5], .6); paint(e, (np.abs(y - hy - 2.5) < 1) & (np.abs(x - ix - 6) < 50), '#f0e0b4'); paint(e, (y > hy + 3) & (np.abs(x - w * .3 + 3 * np.sin(y)) < 5 + (y - hy) * .35) & (noise(w, h, 7, 1.2, 4) > .5), '#fff8dc'); return e
WD = R('#2a1a24 #42282c #5e3a36 #7c5040 #9c6c4c #bc8a5c #d8ac78 #f0d0a0')
def tana(im, a0, a1, b): h, w = im.shape[:2]; x, y = grid(w, h); m = (x > a0) & (x < a1) & (y > b) & (y < b + 5); paint(im, (x > a0) & (x < a1) & (y >= b + 5) & (y < b + 10) & (bay(w, h) < .55), WD[1]); shade(im, m, np.full(x.shape, .7), WD, .2); paint(im, dil(m, 1) & ~m & (y > b), K)
def usuku(im, c, a):      # 遊ぶ所のうしろは、空気を一まく かぶせる
    o = im.copy(); paint(o, full(im), c, a); return o
def tukue():
    im = blank(640, 264); im[..., 3] = 255; x, y = xy(im); L = .16 * np.exp(-((x - 330) / 240) ** 2 - ((y - 90) / 120) ** 2); ita(im, full(im), WD, .40, 4, 19, L)
    for a in (20, 196, 470, 622): m = np.abs(x - a) < 7; shade(im, m, np.clip(.48 + L - .018 * (x - a), .02, .95), WD, .3); paint(im, np.abs(np.abs(x - a) - 7) < .6, WD[0])
    mado(im, 214, 30, 452, 138, asaumi(238, 108), WD)
    for b in (70, 126): tana(im, 484, 612, b); tana(im, 32, 184, b + 6)
    B = [(AKA, 20, 16), (AO, 16, 24), (KIN, 26, 13), (MID, 14, 20), (TETU, 24, 18)]
    for i, (P, w, h_) in enumerate(B): tabako(im, 490 + i * 24, 70, w - 2, h_, P[1:6]); tabako(im, 38 + i * 29, 76, w, h_ + 3, B[(i + 2) % 5][0][1:6])
    for i in range(9): tabako(im, 490 + i * 9, 126, 7, 22 + (i * 5) % 8, (AKA, AO, KIN, MID, TETU, MOMO)[i % 6][1:6])
    for i in range(5): a = 48 + i * 28; ln(im, [(a, 134), (a, 150)], 1.2, '#4c4e68', K); el(im, a, 153, 4, 4, HAI[1:6], .6, out=K)
    el(im, 592, 116, 10, 10, HAI[3:], .7, .01, .02, K); ln(im, [(592, 116), (592, 110)], .7, K); ln(im, [(592, 116), (597, 118)], .7, K)
    q = (y > 150) & (np.abs(x - 300 - (y - 150) * .5) < 110 + (y - 150) * .3) & (np.abs(np.mod(x - 300 - (y - 150) * .5, 76) - 38) < 34); paint(im, q & (bay(640, 264) < .4), '#f4cc88', 90); return usuku(im, '#3c2c48', 88)
def niwa():
    im = blank(640, 264); im[..., 3] = 255; sora(im, ASAZ, 0, 170, 12, .555); yama(im, 168, [(0, 26), (120, 34), (240, 20), (420, 14), (640, 30)], YAMA, 3); kaimon(im, 430, 170, 116, 210, R('#38608c #447498 #5488a0 #689ca4 #84b4a8 #a8ccb0'), 4)
    xs = np.arange(640); kusa(im, 160 + 5 * np.sin(xs / 50), HA[:5], 5); hana(im, lambda a: 168 + 4 * math.sin(a / 40), 264, 3, n=5200); x, y = xy(im)
    for a in range(-4, 660, 27): h_ = 148 + (a * 7) % 5; pg(im, [(a, h_), (a + 4, h_ - 4), (a + 8, h_), (a + 8, 190), (a, 190)], WD[3:], .66, .03, .004, K)
    for b in (158, 176): paint(im, np.abs(y - b) < 3.2, K); shade(im, np.abs(y - b) < 2.3, np.clip(.75 - (y - b) * .08, 0, .95), WD[3:], .2)
    return usuku(im, '#c4dce8', 74)
def kawara(im, x0, x1, y0, y1, P):
    x, y = xy(im); m = (x > x0) & (x < x1) & (y > y0) & (y < y1); shade(im, m, np.clip(.72 - (y - y0) / (y1 - y0) * .3 - .25 * np.abs(np.sin(x / 9 * math.pi)) ** 2, .03, .95), P, .2); paint(im, m & ((y - y0).astype(int) % 7 == 6), P[0]); paint(im, m & (y < y0 + 2), P[5]); paint(im, dil(m, 1) & ~m, K)
def yuge():
    im = blank(640, 264); im[..., 3] = 255; sora(im, ASAZ[1:], 0, 150, 21, .58); yama(im, 150, [(0, 44), (200, 30), (340, 46), (640, 26)], R('#5c94a4 #74a8a8 #94bcac'), 7); x, y = xy(im); KW = R('#2c3458 #40486c #586488 #7c88a4 #a4b0c0 #d0d8dc'); KB = R('#7a6450 #a08664 #c8ac80 #e8d0a0 #f8e8c4')
    for a, b, t, s in ((0, 150, 96, 3), (168, 300, 118, 5), (330, 470, 88, 7), (492, 640, 108, 9)):      # 湯の宿の ならび
        q = (x > a) & (x < b) & (y > t + 26); shade(im, q, np.clip(.72 - (y - t) / 300 + .06 * (fbm(640, 264, 30, 3, s) - .5), .05, .95), KB, .4); paint(im, q & ((np.abs(x - a - 2) < 2) | (np.abs(x - b + 2) < 2)), WD[2]); kawara(im, a - 10, b + 10, t, t + 27, KW)
        for c in range(a + 14, b - 26, 34): pg(im, [(c, t + 40), (c + 22, t + 40), (c + 22, t + 68), (c, t + 68)], R('#f8d890 #fce8b4 #fff8dc'), .6, .01, .02, WD[1]); [paint(im, (np.abs(x - d) < .7) & (y > t + 40) & (y < t + 68), WD[2]) for d in (c + 7, c + 15)]; paint(im, (np.abs(y - t - 54) < .7) & (x > c) & (x < c + 22), WD[2])
        for i in range(4): pg(im, [(a + 30 + i * 15, t + 78), (a + 44 + i * 15, t + 78), (a + 43 + i * 15, t + 100), (a + 31 + i * 15, t + 100)], (AKA, AO)[s % 4 // 2][2:6], .55, .004, .01, K)
    for a, b, c, d in ((150, 30, 26, 90), (308, 20, 34, 110), (478, 40, 28, 90)):
        f = fbm(640, 264, 26, 4, a, cy=34); m = np.exp(-((x - a - 10 * np.sin(y / 22)) / (c + (d + b - y) * .08)) ** 2) * (y < b + d + 60); paint(im, (m * .95 + (f - .5) * 1.3 > .30 + .75 * bay(640, 264, n=8)), '#f4f8f4', 150)
    return usuku(im, '#b8c8d8', 84)
def hama():
    im = blank(640, 264); im[..., 3] = 255; sora(im, ASAZ, 0, 132, 31, .55); yama(im, 132, [(0, 12), (200, 20), (420, 12), (640, 18)], R('#8cb4cc #a0c4d4 #b8d4dc'), 5); umi(im, 130, 264); x, y = xy(im); ix = 500
    t = 64 * np.exp(-((x - ix) / 56) ** 2) + 36 * np.exp(-((x - ix - 74) / 34) ** 2) + 3 * noise(640, 264, 6, 300, 4); m = (y > 142 - t) & (y < 142) & (np.abs(x - ix - 22) < 128); shade(im, m, np.clip(.94 - (y - 142 + t) / 66 + .5 * (fbm(640, 264, 9, 3, 3) - .5), .02, .97), HA, .6); q = (np.abs(x - ix - 20) < 136 - np.abs(y - 144) * 9) & (np.abs(y - 144) < 4.5); paint(im, q, '#f4e4b8'); paint(im, q & (y > 146), '#d8bc8c')
    u = (y - 145) / 119; c = 400 - 250 * np.clip(u, 0, 1) ** .8 + 20 * np.sin(y / 18); m = (y > 145) & (np.abs(x - c) < 5 + 50 * u); paint(im, m, '#ecd8a8'); paint(im, m & (np.abs(x - c) > 2 + 46 * u), '#fff8e4'); paint(im, m & (noise(640, 264, 9, 2, 5) > .7), '#dcc08c'); return usuku(im, '#c8e4ec', 64)
def taki():
    im = blank(640, 264); im[..., 3] = 255; x, y = xy(im); f = fbm(640, 264, 44, 5, 3, cy=56); r = np.sin(y / 7 + 5 * noise(640, 264, 60, 30, 8)); shade(im, full(im), np.clip(.42 + .7 * (f - .5) + .05 * r - .0006 * (y - 60), .02, .97), R('#1c3440 #28484c #38605c #507c6c #74987c #a4bc98'), .6); m = fbm(640, 264, 24, 4, 9) + .0016 * (120 - y); shade(im, m > .57, np.clip(.30 + 2.6 * (m - .57) + .4 * (noise(640, 264, 4, 3, 2) - .5), .02, .97), HA, .6)
    for a, w, t in ((212, 15, 0), (498, 22, 10), (530, 9, 30)):
        c = a + 4 * np.sin(y / 30); q = (np.abs(x - c) < w * (.7 + .3 * y / 264)) & (y > t); shade(im, q, np.clip(.60 + .7 * (noise(640, 264, 2.4, 34, a) - .5), .05, .98), R('#6cb0c4 #94ccd8 #bce4e8 #e0f6f4 #ffffff'), .4)
    for i in range(130): rs = np.random.RandomState(i); a, b = rs.rand() * 640, rs.rand() * 90; (dot(im, a, b, 1.6 + rs.rand() * 2, ('#f0883c', '#f8b048', '#68a858', '#98c868')[i % 4]))
    for i in range(6): a = 60 + i * 110; q = np.abs(x - a - (y) * .35) < 15; paint(im, q & (bay(640, 264) < .30), '#fff8cc', 90)
    return usuku(im, '#9cc8c4', 62)
def kura():
    im = blank(640, 264); im[..., 3] = 255; x, y = xy(im); L = .20 * np.exp(-((x - 520) / 190) ** 2 - ((y - 110) / 150) ** 2); ita(im, full(im), WD, .36, 9, 23, L)
    q = (x > 452) & (x < 612) & (y > 46); e = blank(160, 218); e[..., 3] = 255; sora(e, ASAZ[1:], 0, 130, 4, .56); kaimon(e, 78, 132, 84, 100, R('#5084a4 #6898ac #84b0b4 #a4c8bc'), 4); u = xy(e)[1]; kusa(e, np.full(160, 128.), HA[1:], 3); hana(e, lambda a: 136, 218, 5, n=1500); im[46:, 452:612] = e; paint(im, ((np.abs(x - 452) < 5) | (np.abs(x - 612) < 5)) & (y > 40) | (np.abs(y - 44) < 5) & (x > 447) & (x < 617), WD[2])
    for i in range(4): shade(im, (x > 458) & (x < 607) & (y > 49 + i * 6) & (y < 54 + i * 6), np.clip(.6 - (y - 49 - i * 6) * .06, 0, .95), TETU[2:], .2)
    for b in (52, 104): tana(im, 24, 210, b); [tabako(im, 30 + i * 30, b, 24 - i % 3 * 4, 15 + (i * 7 + b) % 14, (AKA, AO, KIN, MID, TETU, CHA)[(i + b) % 6][1:6]) for i in range(6)]
    for i in range(6): el(im, 250 + i * 32, 60 + i % 2 * 8, 12, 12, GOM_, .5, .01, .02, K); el(im, 250 + i * 32, 60 + i % 2 * 8, 6, 6, WD[2:4], .5, 0, 0, K)
    return usuku(im, '#40304c', 80)
GOM_ = R('#1c1a2a #323046 #4c4a64')
# ================= 場面の絵 =================
def garage(w, h, yoko=True):
    """先生の作業場の一階。朝。シャッターのむこうに、開聞岳と菜の花"""
    im = blank(w, h); im[..., 3] = 255; x, y = xy(im); fy = 236 if yoko else 560; cx = w / 2; x0, x1, y0 = (int(cx - 70), int(cx + 200), 56) if yoko else (int(cx - 90), w - 26, 250); L = .26 * np.exp(-((x - (x0 + x1) / 2) / 230) ** 2 - ((y - fy + 60) / 170) ** 2); ita(im, y < fy, WD, .36, 5, 19, L)
    W, H = x1 - x0, fy - y0; e = blank(W, H); e[..., 3] = 255; hy = int(H * .74); sora(e, ASAZ, 0, hy, 4, .56, dy=16); yama(e, hy, [(0, 18), (W * .5, 10), (W, 20)], YAMA, 3); kaimon(e, W * .6, hy, H * .6, W * .52, R('#38608c #447498 #5488a0 #689ca4 #84b4a8 #a8ccb0'), 4); kusa(e, np.full(W, hy - 3.), HA[:5], 3); hana(e, lambda a: hy + 2, H, 5, n=W * (H - hy) // 7); im[y0:fy, x0:x1] = e
    q = ((np.abs(x - x0) < 6) | (np.abs(x - x1) < 6)) & (y > y0 - 26) & (y < fy) | (np.abs(y - y0 + 24) < 6) & (x > x0 - 6) & (x < x1 + 6); paint(im, dil(q, 1), K); shade(im, q, np.full(x.shape, .5), WD, .3)
    for i in range(4): m = (x > x0 + 6) & (x < x1 - 6) & (y > y0 - 18 + i * 7) & (y < y0 - 12 + i * 7); paint(im, dil(m, 1), K); shade(im, m, np.clip(.66 - (y - y0 + 18 - i * 7) * .06, 0, .95), TETU[2:], .2)
    T = ((24, int(cx - 104)), ) if yoko else ((20, x0 - 14), )
    for a0, a1 in T:
        for b in ((92, 144) if yoko else (330, 390)): tana(im, a0, a1, b); [tabako(im, a0 + 6 + i * 27, b, 22 - i % 3 * 3, 15 + (i * 7 + b) % 16, (AKA, AO, KIN, MID, TETU, CHA)[(i + b // 7) % 6][1:6]) for i in range(int((a1 - a0 - 8) / 27))]
    if yoko:
        for i in range(4): el(im, w - 78 + i % 2 * 40, 92 + i // 2 * 46, 19, 19, GOM_, .55, .01, .02, K); el(im, w - 78 + i % 2 * 40, 92 + i // 2 * 46, 9, 9, WD[2:5], .5, 0, 0, K)
    else:
        tana(im, 20, w - 20, 196); [tabako(im, 28 + i * 34, 196, 28 - i % 3 * 5, 18 + (i * 9) % 20, (AKA, AO, KIN, MID, TETU, CHA)[i % 6][1:6]) for i in range(10)]; [(el(im, 60 + i * 56, 90 + i % 2 * 12, 24, 24, GOM_, .55, .01, .02, K), el(im, 60 + i * 56, 90 + i % 2 * 12, 11, 11, WD[2:5], .5, 0, 0, K)) for i in range(6)]
    for i in range(5):
        a = (40 if yoko else 30) + i * (23 if yoko else 14); b = 168 if yoko else 424; ln(im, [(a, b), (a, b + 20)], 1.3, '#585a78', K); el(im, a, b + 23, 4, 4, HAI[1:6], .6, out=K)
    f = y >= fy; d = (y - fy) / (h - fy); gl = .30 * np.exp(-((x - (x0 + x1) / 2 + d * 60) / (150 + d * 160)) ** 2) * (1 - .3 * d); shade(im, f, np.clip(.36 + gl + .10 * (fbm(w, h, 60, 4, 5, cy=14) - .5) - .1 * d, .02, .96), R('#34304c #4c4660 #686074 #887e88 #aca09c #d4c8b4 #f4ecd0'), .6); paint(im, f & (y < fy + 2), K)
    for i in range(1, 6): paint(im, f & (np.abs(y - fy - (i / 5.5) ** 1.8 * (h - fy)) < .6), '#4c4660', 130)
    px_ = (x - cx) / (.35 + d * .65); paint(im, f & (np.abs(np.mod(px_, 110) - 55) < .5), '#4c4660', 120); return im
def fumoto(w, h, yoko=True):
    """開聞岳のふもと。夕方"""
    im = blank(w, h); im[..., 3] = 255; x, y = xy(im); hy = 252 if yoko else 560; sora(im, YUU, 0, hy, 41, .57, ('#ffc088', '#e88878', '#a45c88'), 20 if yoko else 34); cx = w * (.60 if yoko else .55); H = 196 if yoko else 250; d = np.hypot(x - (w * .22), (y - hy + 22)); paint(im, (d < 30) & (y < hy), '#fff0b0'); paint(im, (d < 42) & (d >= 30) & (bay(w, h) < .6) & (y < hy), '#ffc868')
    yama(im, hy, [(0, 20), (w * .3, 12), (w, 24)], R('#5c3c78 #744884 #905888'), 3); kaimon(im, cx, hy, H, 260 if yoko else 250, R('#201a48 #2c2358 #3c2e68 #543a74 #744a7c #9c5c7c'), 4)
    for i in range(7):      # 山を巻く道。うすく
        pass
    xs = np.arange(w); kusa(im, hy - 7 + 5 * np.sin(xs / 44), R('#1c1a3c #2a2448 #3c3050 #584058 #7c5458 #a87058'), 6); hana(im, lambda a: hy + 8 + 4 * math.sin(a / 30), h - (70 if yoko else 180), 5, R('#5c3c44 #8c5c3c #c08838 #e8b048 #ffd878'), n=w * 6, r=1.5)
    g = h - (74 if yoko else 190); kusa(im, np.full(w, float(g)), R('#1c1834 #2c2444 #443450 #64485c #8c6460'), 9); m = (y > g + 8); shade(im, m, np.clip(.42 - (y - g) / (h - g) * .25 + .16 * (fbm(w, h, 50, 4, 3, cy=10) - .5) + .18 * np.exp(-((x - w * .25) / 200) ** 2), .02, .95), R('#2a2040 #40304e #5c445c #7c5c64 #a88070 #d8a880'), .6); return im
# ================= 地面の模様 64×64 =================
def tex(n):
    im = blank(64, 64); im[..., 3] = 255; x, y = xy(im); F = lambda c, s, cy=None, o=3: fbm(64, 64, c, o, s, wrap=True, cy=cy); q = full(im)
    if n == 'kami':      # 段ボール
        shade(im, q, np.clip(.62 + .2 * (F(16, 2) - .5) + .05 * ((x.astype(int) % 4) < 1), .05, .95), R('#8a5c34 #a87444 #c49058 #dcac70 #f0c890'), .4); paint(im, (np.abs(y - 31.5) < 4.5), '#ecd8a8'); paint(im, (np.abs(np.abs(y - 31.5) - 4.5) < .6), '#b08850'); paint(im, (np.abs(x - .5) < .6), '#7a4c2c'); paint(im, np.abs(y - .5) < .6, '#7a4c2c')
    if n == 'ita':      # 机の板
        b = (y / 16).astype(int); shade(im, q, np.clip(.52 + .1 * (np.array([.2, .8, .4, .6])[b] - .5) + .5 * (F(40, 3, 2.6) - .5), .05, .95), R('#4c2c28 #6c4032 #8c583e #ac764e #c89866 #e4bc88'), .5); paint(im, y.astype(int) % 16 == 15, '#3c2226'); paint(im, (y.astype(int) % 16 == 0), '#d8ac78', 120); paint(im, (np.abs(x - 20 - b * 17 % 64) < .6), '#3c2226')
    if n == 'tuti':
        v = .5 + .7 * (F(18, 5) - .5); shade(im, q, np.clip(v, .05, .95), R('#5c3828 #784a30 #96623c #b47e50 #d0a06c'), .6)
        for i in range(13): r = np.random.RandomState(i + 4); a, b = 5 + r.rand() * 54, 5 + r.rand() * 54; el(im, a, b, 2 + r.rand() * 2.4, 1.6 + r.rand() * 1.6, R('#6a4634 #a48468 #ccb090'), .6, out='#4c2c24')
    if n == 'isi':      # 石積み
        s = R('#3c4058 #565c74 #747c90 #949cac #b8c0c8 #dce2e0'); r = np.random.RandomState(5); cy = [0, 15, 32, 48]; im[..., :3] = hx('#2c2c44')
        for i, a in enumerate(cy):
            hh = ([15, 17, 16, 16])[i]; t = [0, 20, 40, 64] if i % 2 else [-10, 14, 34, 54]
            for j in range(len(t) - 1 + (0 if i % 2 else 0)):
                for of in (0, 64): x0, x1 = t[j] + of, t[j + 1] + of; m = (np.abs(x - (x0 + x1) / 2) < (x1 - x0) / 2 - 1) & (np.abs(y - a - hh / 2) < hh / 2 - 1); m &= (np.abs(x - (x0 + x1) / 2) + np.abs(y - a - hh / 2) < (x1 - x0) / 2 + hh / 2 - 4); shade(im, m, np.clip(.62 + .12 * r.rand() - .035 * (y - a - hh / 2) + .4 * (F(9, 7) - .5), .05, .95), s, .4)
    if n == 'suna':
        v = .62 + .4 * (F(30, 5, 8) - .5) + .06 * np.sin((y + 4 * np.sin(x / 64 * 2 * math.pi)) / 64 * 2 * math.pi * 7); shade(im, q, np.clip(v, .05, .95), R('#b08858 #ccA870 #e4c88c #f4e0ac #fff4d0'), .7); r = np.random.RandomState(2); [im.__setitem__((r.randint(64), r.randint(64), slice(0, 3)), (255, 250, 232) if i % 2 else (160, 116, 76)) for i in range(70)]
    if n == 'iwa':
        shade(im, q, np.clip(.5 + .9 * (F(20, 8) - .5) + .1 * np.sin((x + y) / 64 * 2 * math.pi * 3), .05, .95), R('#3c3448 #544a5c #70667a #928a94 #b8b0b0'), .5)
    if n == 'take':      # 竹
        shade(im, q, np.clip(.85 - .10 * (y.astype(int) % 8), .05, .95), R('#3c6c38 #5c8c40 #84b04c #b0d068 #dcec9c'), .2); paint(im, y.astype(int) % 8 == 7, '#2c4c30'); [paint(im, (np.abs(x - a - 20 * ((y / 8).astype(int) % 2)) < 1.1), '#3c6c38') for a in (8, 40)]
    if n == 'hako':      # 木箱
        u, w_ = np.mod(x, 32), np.mod(y, 32); shade(im, q, np.clip(.5 + .4 * (F(30, 3, 3) - .5), .05, .95), R('#6c4428 #8c5c34 #b07c48 #d0a064 #ecc88c'), .4); e = (u < 4) | (u > 28) | (w_ < 4) | (w_ > 28); paint(im, e, '#c8935a'); paint(im, np.abs(u - w_) < 2.4, '#c8935a'); paint(im, (np.abs(np.abs(u - w_) - 3) < .6) & ~e, '#5c3820'); paint(im, (u < 1) | (w_ < 1), '#4c2c1c'); paint(im, ((np.abs(u - 4.5) < .6) | (np.abs(w_ - 4.5) < .6)) & (u > 4) & (w_ > 4), '#5c3820')
    if n == 'tetu':
        shade(im, q, np.clip(.5 - .05 * (np.mod(y, 32) - 16) * .4 + .2 * (F(30, 3) - .5), .05, .95), TETU[1:6], .4); paint(im, (np.mod(x, 32) < 1) | (np.mod(y, 32) < 1), '#12162e'); paint(im, (np.abs(np.mod(x, 32) - 1.5) < .6) | (np.abs(np.mod(y, 32) - 1.5) < .6), TETU[6]); [dot(im, a, b, 1.3, '#a2b2d0') for a in (6, 27, 38, 59) for b in (6, 27, 38, 59)]
    if n == 'yaji':      # 片がわからだけ くだける かべ（左むきの矢じるし）
        shade(im, q, np.clip(.5 + .3 * (F(16, 4) - .5), .05, .95), R('#8c4c3c #a8604a #c47c5c #dc9c74'), .4); paint(im, (y.astype(int) % 16 == 0) | ((x + 16 * ((y / 16).astype(int) % 2)).astype(int) % 32 == 0), '#6a3430'); u, w_ = np.mod(x, 24), np.mod(y, 21.34); m = (np.abs(u - 8 - np.abs(w_ - 10.6)) < 2.2) & (np.abs(w_ - 10.6) < 7); paint(im, dil(m, 1), '#5c2c30'); paint(im, m, '#ffe890')
    return im
BA = dict(tukue=tukue, niwa=niwa, yuge=yuge, hama=hama, taki=taki, kura=kura); TEX = 'kami ita tuti isi suna iwa take hako tetu yaji'.split()
if __name__ == '__main__':
    import sys
    W = blank(1290, 1070)
    for i, (n, f) in enumerate(BA.items()): over(W, f(), (i % 2) * 645, i // 2 * 268)
    for i, n in enumerate(TEX): over(W, tex(n), i * 68, 810)
    save(W, _E + '/tmp/o/ke.png'); q = blank(1450, 880); over(q, garage(640, 360), 0, 0); over(q, fumoto(640, 360), 0, 370); over(q, garage(400, 880, False), 645, 0); over(q, fumoto(400, 880, False), 1050, 0); save(q, _E + '/tmp/o/ba.png')

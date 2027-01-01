# -*- coding: utf-8 -*-
"""指宿の港、三ノ宮先生の作業場の二階。夜（あかりあり・なし）。札をならべる布。ちゃぶ台、ふとん、置き物"""
import os as _o; _E = _o.path.dirname(_o.path.abspath(__file__)); _K = _o.path.normpath(_E + '/..') + '/'      # ここ（元の絵 src/・字体 ji/・途中の物 tmp/ は、手元だけ）と stages/efuda
from px import *
from yuka import KI, AO, AKA, MID, KIN, ASA, TETU, ranpu, R
from mono import fig, disc, sen, SIRO, MIZU
import huda
K = '#07061a'
KB = R('#140c1a #24141f #3a2026 #54302c #704434 #8f5c40 #b07c52 #cfa06c #ecc88e')       # 木の壁と床。あかりの色
YB = R('#070818 #0c1028 #131a3a #1c264e #283664 #38497c #4e6296 #7088b4 #a4bcd8')       # あかりを消したあと
NUNO = R('#2c0c20 #441430 #641e3c #842c44 #a4444c #c86c5c')
SO = R('#0a0c2a #10143c #191e50 #252b64 #373c78 #50508c #745f98 #9c78a0')
def umi(im, x0, y0, x1, y1, hy, mx):
    """窓のむこう。紅い月、知林ヶ島、湯けむりの町"""
    h, w = im.shape[:2]; x, y = grid(w, h); q = (x > x0) & (x < x1) & (y > y0) & (y < y1); s = q & (y < hy); v = ss(y0 - 10, hy + 6, y) ** 1.2 + .05 * (fbm(w, h, 60, 4, 3, cy=11) - .5) * 2; shade(im, s, np.clip(v, 0, .99), SO, 1., n=8)
    r = np.random.RandomState(4); W = x1 - x0
    for i in range(int(W * (hy - y0) / 260)): a, b = int(x0 + r.rand() * W), int(y0 + r.rand() ** 1.4 * (hy - y0 - 26)); im[b, a, :3] = (255, 248, 226) if i % 3 == 0 else (140, 150, 205)
    my = y0 + (hy - y0) * .32; d = np.hypot(x - mx, y - my); paint(im, s & (d < 30) & (bay(w, h) < .28), '#7c3c70'); paint(im, s & (d < 21) & (bay(w, h) < .5), '#9c4870'); paint(im, s & (d < 14), '#f08878'); paint(im, s & (d < 14) & (np.hypot(x - mx + 3, y - my + 3) < 11.5), '#f8b090'); [paint(im, s & (np.hypot(x - mx - a, y - my - b) < c), '#d86c70') for a, b, c in ((4, -3, 2.6), (-3, 5, 2), (6, 5, 1.6))]
    c = fbm(w, h, 70, 5, 11, cy=10); paint(im, s & (c > .57) & (y > y0 + 12), SO[5], 130); paint(im, s & (c > .63) & (y > y0 + 12), SO[6], 130)
    t = hy - 8 - 9 * (fbm(w, 1, 90, 4, 21)[0]); paint(im, (y > t[None, :]) & s, '#151840')
    ix = mx - 84 if W > 200 else mx - 66; t = hy - 17 * np.exp(-((x - ix) / 22) ** 2) - 9 * np.exp(-((x - ix - 24) / 13) ** 2); paint(im, (y > t) & s & (np.abs(x - ix - 6) < 46), '#0c0e2a')
    m = q & (y >= hy); shade(im, m, np.clip(.72 - (y - hy) / (y1 - hy) * .6, 0, .99), R('#0a1034 #10194a #18265e #243872 #3a4c86'), .8); paint(im, m & (noise(w, h, 9, 1.3, 8) > .7), '#4c5c98', 170); paint(im, m & (np.abs(x - mx + 3 * np.sin(y * 1.4)) < 4 + (y - hy) * .3) & (noise(w, h, 6, 1.2, 4) > .42), '#f09c88', 200)
    for i in range(int(W / 7)): a = x1 - 4 - r.rand() ** 1.6 * W * .5; b = hy + (r.rand() * 9 - 4); c = ('#ffce48', '#ffe890', '#ffb880')[i % 3]; paint(im, (np.abs(x - a) < .9) & (np.abs(y - b) < .9), c); paint(im, (np.abs(x - a) < .9) & (y > hy + 5) & (y < hy + 15) & (y.astype(int) % 2 == i % 2), c, 90)
def robo(im, cx, by, P):
    """先生の、作りかけの小さなロボット"""
    w, h = im.shape[1], im.shape[0]; fig(im, [(cx - 9, by - 24), (cx + 9, by - 24), (cx + 10, by - 11), (cx - 10, by - 11)], P, .6, out=K); fig(im, [(cx - 6, by - 11), (cx + 6, by - 11), (cx + 5, by - 1), (cx - 5, by - 1)], P, .45, out=K); x, y = grid(w, h); paint(im, (np.abs(np.abs(x - cx) - 4) < 1.6) & (np.abs(y - by + 18) < 1.6), '#7dffb0'); sen(im, [(cx, by - 24), (cx + 2, by - 30)], .6, '#8ca0c0'); paint(im, np.hypot(x - cx - 2, y - by + 31) < 1.5, '#ff7a9a')
def heya(w, h, yoko=True, aka=1):
    im = blank(w, h); x, y = grid(w, h); cx = w / 2; fy = 232 if yoko else 560; P = KB if aka else YB; lx, ly = cx + (96 if yoko else 66), (74 if yoko else 250); D = np.hypot((x - lx) * .8, (y - ly)); L = np.exp(-(D / (190 if yoko else 200)) ** 2) * (.40 if aka else 0)
    # 板壁
    b = (y / 17).astype(int); rs = np.random.RandomState(8); tn = rs.rand(99)[b]; v = .20 + L + .06 * (tn - .5) + .05 * (fbm(w, h, 50, 3, 9, cy=2.4) - .5) * 2; shade(im, y < fy, np.clip(v, .02, .96), P, .55); paint(im, (y < fy) & (y.astype(int) % 17 == 16), P[1], 190); paint(im, (y < fy) & (y.astype(int) % 17 == 0), P[4], 70)
    # 柱と、屋根の梁
    for a in ((34, 222, w - 222, w - 34) if yoko else (18, w - 18)): m = (np.abs(x - a) < 7) & (y < fy); shade(im, m, np.clip(.26 + L * .9 - .018 * (x - a), .02, .95), P, .3); paint(im, (np.abs(np.abs(x - a) - 7) < .6) & (y < fy), P[0])
    for a, t in (((24, 13),) if yoko else ((150, 15), (40, 13))): m = np.abs(y - a) < t / 2; shade(im, m, np.clip(.24 + L * .9 - .02 * (y - a), .02, .95), P, .3); paint(im, np.abs(np.abs(y - a) - t / 2) < .6, P[0])
    # 窓
    x0, x1, y0, y1 = (cx - 158, cx + 46, 52, 166) if yoko else (cx - 132, cx + 52, 268, 440); x0, x1 = int(x0), int(x1); f = (x > x0 - 8) & (x < x1 + 8) & (y > y0 - 8) & (y < y1 + 10); shade(im, f, np.clip(.36 + L * .9 - .01 * (y - y0) * .2, .02, .95), P, .3); paint(im, f & ~((x > x0 - 7) & (x < x1 + 7) & (y > y0 - 7) & (y < y1 + 9)), K); umi(im, x0, y0, x1, y1, y0 + int((y1 - y0) * .70), x0 + (x1 - x0) * .68)
    for a in ((x0 + x1) // 2,): m = (np.abs(x - a) < 3) & (y > y0) & (y < y1); shade(im, m, np.clip(.34 + L, 0, .95), P, .2); paint(im, (np.abs(np.abs(x - a) - 3) < .6) & (y > y0) & (y < y1), K)
    m = (np.abs(y - (y0 + 30)) < 1.5) & (x > x0) & (x < x1); paint(im, m, P[3]); paint(im, f & (y > y1 + 1) & (y < y1 + 4), P[7 if aka else 6]); e = (x > x0) & (x < x1) & (y > y0) & (y < y1) & ((x < x0 + 1) | (y < y0 + 1)); paint(im, e, K)
    # 棚と、先生の道具
    def tana(a0, a1, b):
        m = (x > a0) & (x < a1) & (y > b) & (y < b + 5); paint(im, (x > a0) & (x < a1) & (y >= b + 5) & (y < b + 9) & (bay(w, h) < .6), P[0]); shade(im, m, np.clip(.42 + L, 0, .95), P, .2); paint(im, m & (y < b + 1), P[8 if aka else 7]); paint(im, m & (y > b + 4), P[0])
    T = TETU if aka else TETU[:6]
    def bako(a, b, ww, hh, Q, s): fig(im, [(a, b - hh), (a + ww, b - hh), (a + ww, b), (a, b)], Q, .55 if aka else .3, out=K); paint(im, (x > a + 2) & (x < a + ww - 2) & (np.abs(y - b + hh * .55) < 1.2), s)
    def dor(a, b): q = huda.n(); huda.drone.__call__; z = huda.drone(); ms = np.array(z); return ms
    if yoko:
        tana(w - 214, w - 42, 104); tana(w - 214, w - 42, 158); bako(w - 206, 104, 24, 17, CHAR, '#f0e0c0'); bako(w - 178, 104, 20, 24, AO[:6], '#effffa'); robo(im, w - 132, 104, T); bako(w - 108, 104, 30, 13, AKA[:6], '#f0e0c0'); bako(w - 72, 104, 20, 20, MID[:6], '#f0e0c0')
        for i, (ww, hh, Q) in enumerate(((7, 24, AKA), (6, 27, AO), (8, 22, KIN), (6, 25, MID), (7, 28, AKA), (9, 24, AO))): bako(w - 204 + i * 10, 158, ww, hh, Q[:6] if aka else Q[:4], '#f0e0c0')
        bako(w - 136, 158, 34, 20, T, '#7dffb0'); disc(im, w - 84, 150, 8, 8, T, .6, out=K); disc(im, w - 84, 150, 3, 3, T, .2, out=K); bako(w - 70, 158, 20, 15, CHAR, '#f0e0c0')
        tana(40, 150, 112); robo(im, 62, 112, AO[:6] if aka else T); bako(80, 112, 26, 15, T, '#ffce48'); bako(112, 112, 16, 25, KIN[:6] if aka else KIN[:3], '#4a2410'); bako(132, 112, 14, 18, AKA[:5], '#f0e0c0')
        # 道具かけ
        for i, a in enumerate((58, 78, 98, 118, 136)): sen(im, [(a, 130), (a, 158 - (i % 2) * 6)], 1.3, '#39466f' if aka else '#1c264e'); disc(im, a, 132, 4 - i % 2, 4, T, .6, out=K); disc(im, a, 132, 1.5, 1.5, T, .1)
    else:
        tana(cx + 76, w - 26, 330); tana(cx + 76, w - 26, 390); robo(im, int(cx + 96), 330, T); bako(int(cx + 112), 330, 26, 20, AKA[:6], '#f0e0c0'); tana(28, w - 28, 214); [bako(36 + i * 40, 214, 30 - i % 3 * 5, 16 + (i * 7) % 13, (AKA, AO, MID, KIN, T, CHAR, AO, AKA)[i][:6 if aka else 4], '#f0e0c0') for i in range(8)]
        for i, (ww, hh, Q) in enumerate(((8, 28, AO), (7, 32, AKA), (9, 26, MID), (7, 30, KIN), (8, 27, AO))): bako(int(cx + 82) + i * 12, 390, ww, hh, Q[:6] if aka else Q[:4], '#f0e0c0')
    # 床
    f = y >= fy; d = (y - fy + 8) / (h - fy + 8); px_ = (x - cx) / (d * .9 + .1); c = np.floor(px_ / 44); tone = np.random.RandomState(4).rand(600)[(c.astype(int) + 300) % 600]; gl = np.exp(-((x - cx - 30) / (260 if yoko else 210)) ** 2 - ((y - fy - 50) / (90 if yoko else 150)) ** 2) * (.34 if aka else 0); v = .22 + gl + .06 * (tone - .5) + .05 * (fbm(w, h, 60, 3, 5, cy=3) - .5); shade(im, f, np.clip(v, .02, .96), P, .5); e = np.abs(px_ / 44 - c - .5) > .5 - .016 / (d * .9 + .08); paint(im, f & e & (d > .22), P[0]); paint(im, f & e & (d <= .22) & ((x.astype(int) + y.astype(int)) % 3 == 0), P[1], 120); paint(im, f & (y < fy + 3), P[1]); paint(im, f & (y < fy + 1), P[5])
    # ござ
    gx, gy0, gy1, gw = cx, fy + (16 if yoko else 24), (fy + 104) if yoko else fy + 200, 236 if yoko else 180; k_ = (y - gy0) / (gy1 - gy0); q = (y > gy0) & (y < gy1) & (np.abs(x - gx) < gw * (.86 + .14 * k_)); G_ = R('#3c3424 #5a4e34 #786a46 #98885c #b4a474') if aka else R('#141c38 #1c284c #283864 #384c7c'); paint(im, dil(q, 1) & ~q, K); shade(im, q, np.clip(.34 + gl * 1.3 + .08 * ((y.astype(int) % 3) == 0) + .10 * (((x / 3).astype(int)) % 2) - .05, 0, .97), G_, .5); ed = q & ((np.abs(x - gx) > gw * (.86 + .14 * k_) - 9)); shade(im, ed, np.clip(.4 + gl, 0, .9), NUNO if aka else YB[:5], .4)
    if not aka:       # 窓からの月あかり
        k_ = (y - fy) / (h - fy); a = x0 + 20 + k_ * 40; q = f & (x > a) & (x < a + 170 + k_ * 70) & (y > fy + 8) & (y < fy + (96 if yoko else 210)); q &= np.abs(x - a - 85 - k_ * 35) > 4 + k_ * 3; paint(im, q & (bay(w, h) < .7), '#6c5c98', 150); paint(im, q & (bay(w, h) < .35), '#a87ca0', 130)
    return im
CHAR = huda.CHA
def zen(im, aka=True): return im
def dai():
    """ちゃぶ台（正面）"""
    im = blank(188, 46); x, y = grid(188, 46)
    for a in (26, 162): fig(im, [(a - 6, 16), (a + 6, 16), (a + 4, 44), (a - 4, 44)], KB[1:7], .5, out=K)
    m = (((x - 94) / 92) ** 2 + ((y - 15) / 13) ** 2 < 1); m2 = np.zeros_like(m); m2[5:] = m[:-5]; o = blank(188, 46); shade(o, m | m2, np.clip(.36 - .0015 * np.abs(x - 94), 0, .9), KB, .3); shade(o, m, np.clip(.66 - .0016 * np.abs(x - 110) + .05 * (fbm(188, 46, 40, 3, 3, cy=2) - .5) * 2, 0, .95), KB, .4); paint(o, m & ~np.roll(m, 1, 0), '#ffe0a8'); over(im, outline(o, K), 0, 0); return im
def huda_s(k):
    """台の上の小さい札（ねかせた形）"""
    im = blank(16, 9); m = poly(16, 9, [(3, 1), (15, 1), (13, 8), (1, 8)]); paint(im, m, K); paint(im, poly(16, 9, [(4, 2), (13.6, 2), (12.2, 7), (2.4, 7)]), ('#1c5480', '#faf2dc')[k % 2]); 
    if k % 2: paint(im, poly(16, 9, [(5.5, 3), (11.6, 3), (10.8, 6), (4.6, 6)]), ('#f48428', '#4c8cc4', '#459458', '#d84c48')[k // 2 % 4])
    return im
def huton(iro, atama, kx=0, ky=0):
    """ふとん。atama = 横向きの頭の絵（枕の上）"""
    w, h = 150, 56; im = blank(w, h); x, y = grid(w, h); P = {'k': R('#3c1430 #642040 #90324c #b85060 #dc8084 #f4b4ac'), 'a': R('#141c48 #20306c #30488c #4a68ac #7494cc #a8c4e8'), 'n': ASA[1:]}[iro]
    fig(im, [(4, 36), (146, 36), (148, 52), (2, 52)], SIRO[1:4], .5, out=K); fig(im, [(6, 30), (44, 28), (46, 42), (4, 44)], SIRO, .6, out=K)
    if atama is not None: over(im, atama, kx, ky)
    t = 24 + 5 * np.cos((x - 92) / 26) * -1 + 3 * np.sin(x / 11.); t = np.where(x < 52, t + (52 - x) * .7, t); t = np.where(x > 134, t + (x - 134) * .8, t); m = (x > 40) & (x < 147) & (y > t) & (y < 51); o = blank(w, h); v = .62 - .011 * (y - 26) + .10 * np.sin(x / 9. + y * .12) * (y > t + 4) ; shade(o, m, np.clip(v, .05, .96), P, .4); paint(o, m & (y < t + 2), P[5]); q = m & (x < 54); shade(o, q, np.clip(.8 - .01 * (y - 20), 0, .98), SIRO, .2)
    for a in range(64, 146, 15):
        for b in (34, 45): paint(o, m & (np.abs(x - a - (b - 34) * .6) + np.abs(y - b) * 1.3 < 2.6), P[5])
    over(im, outline(o, K), 0, 0); return im
def nuno(w, h, top, mx, my):
    """札をならべる所。奥は板の床、まん中に えんじの布"""
    im = blank(w, h); x, y = grid(w, h); cx = w / 2; d = (y + 60) / (h + 60); px_ = (x - cx) / (.55 + .45 * d); c = np.floor(px_ / 52); tone = np.random.RandomState(4).rand(600)[(c.astype(int) + 300) % 600]; L = np.exp(-((x - cx) / (w * .42)) ** 2 - ((y - h * .46) / (h * .52)) ** 2); v = .10 + .34 * L + .05 * (tone - .5) + .05 * (fbm(w, h, 60, 3, 5, cy=50) - .5); shade(im, np.ones((h, w), bool), np.clip(v, .02, .95), KB, .5, n=8); paint(im, np.abs(px_ / 52 - c - .5) > .488, KB[0])
    wv = 1.6 * np.sin(y / 17.) + 1.2 * np.sin(y / 7.3 + 2); wh = 1.5 * np.sin(x / 19.) + 1. * np.sin(x / 8.1 + 1); q = (x > mx + wv) & (x < w - mx + wv) & (y > top + wh) & (y < h - my + wh); s = np.zeros_like(q); s[5:, 3:] = q[:-5, :-3]; paint(im, s & ~q, K, 150); e = np.minimum(np.minimum(x - mx - wv, w - mx + wv - x), np.minimum(y - top - wh, h - my + wh - y)); xi, yi = x.astype(int), y.astype(int)
    shade(im, q, np.clip(.20 + .40 * L + .05 * ((xi + yi) % 2) + .05 * (fbm(w, h, 70, 3, 15) - .5) * 2, .02, .95), NUNO, .5, n=8); paint(im, q & (e < 1.2), K); paint(im, q & (e > 5) & (e < 6.3), '#e8b068', 190); paint(im, q & (e > 8) & (e < 9) & ((xi + yi) % 4 < 2), '#e8b068', 150)
    g = q & (e > 15); a, b = (xi - int(cx)) % 48 - 24, (yi - int(top)) % 48 - 24; r = np.hypot(a, b); paint(im, g & (np.abs(r - 20) < .7), NUNO[4], 60); paint(im, g & (np.abs(np.hypot(np.abs(a) - 24, np.abs(b) - 24) - 20) < .7), NUNO[4], 60); return im
if __name__ == '__main__':
    import hito
    save(heya(640, 360), _E + '/tmp/h1.png', 2); save(heya(640, 360, aka=0), _E + '/tmp/h2.png', 2); a = np.concatenate([heya(400, 880, False), heya(400, 880, False, 0), nuno(400, 888, 108, 8, 150)], 1) if 0 else np.concatenate([heya(400, 880, False), heya(400, 880, False, 0), nuno(400, 880, 108, 8, 150)], 1); save(a, _E + '/tmp/h3.png'); save(nuno(640, 360, 84, 104, 10), _E + '/tmp/h4.png', 2)

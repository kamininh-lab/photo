# -*- coding: utf-8 -*-
"""題と会話の背景：名瀬の港の倉庫（戸のむこうは すかす）、戸のむこうの空と海 4 つの時、朝の船の上、置き物"""
import os as _o; _E = _o.path.dirname(_o.path.abspath(__file__)); _K = _o.path.normpath(_E + '/..') + '/'      # ここ（元の絵 src/・字体 ji/・途中の物 tmp/ は、手元だけ）と stages/kura
from px import *
from yuka import *
from mono import fig, disc, sen, ji, SINA, FN
K = '#07061a'
SORA = [('#070a24 #0b1234 #101c48 #17295c #203a70 #2c4e84 #3c6698', '#060c26 #0a1638 #10254e #1a3a66 #2c5880'),
        ('#0a0c2c #121540 #1c2156 #2a306c #3d4584 #565f9c #7680b4', '#0a1030 #101d46 #1a305e #2a4a78 #4a7298'),
        ('#1a1440 #2c1f58 #472c6e #6c3c80 #9c5288 #cf7488 #f0a088', '#141438 #20244e #343a68 #5a5684 #a87890'),
        ('#3c4c98 #5870b4 #7c96c8 #a8b8d4 #dccdc8 #f8d0a4 #ffe4a8', '#203a72 #2c5c90 #4484ac #7cb4c4 #ffe0a8')]
def sora(k, w=300, h=230, hy=168):
    """戸のむこう。水平線は hy"""
    im = blank(w, h); x, y = grid(w, h); S, U = R(SORA[k][0]), R(SORA[k][1]); v = ss(-.05, 1.05, y / hy) ** 1.15; v = v + .05 * (fbm(w, h, 60, 4, 3 + k, cy=12) - .5) * 2; shade(im, np.ones((h, w), bool), np.clip(v, 0, .999), S, 1., n=8)
    c = fbm(w, h, 70, 5, 11, cy=11); m = (c > .56) & (y < hy - 6) & (y > 20); paint(im, m, S[min(6, 3 + (k > 1) * 2)], 110); paint(im, m & (c > .62), S[min(6, 4 + (k > 1) * 2)], 130)
    if k < 3:
        r = np.random.RandomState(5)
        for i in range([70, 46, 16][k]): a, b = r.randint(0, w), int(r.rand() ** 1.5 * (hy - 40)); im[b, a, :3] = (255, 250, 225) if i % 3 == 0 else (150, 170, 220)
        for a, b in ((60, 30), (232, 52), (150, 18)): paint(im, (np.abs(x - a) + np.abs(y - b) < 1.6), '#fffbe0', [255, 220, 130][k])
    # 岬の山
    def yama(seed, top, amp, c):
        t = top + amp * (fbm(w, 1, 70, 4, seed)[0] - .5) * 2; m = (y > t[None, :]) & (y < hy); paint(im, m, c); return t
    yama(21, hy - 26, 20, [R('#0c1434')[0], R('#141a40')[0], R('#33265c')[0], R('#5c6ca4')[0]][k]); t = yama(33, hy - 9, 16, [R('#080c24')[0], R('#0c1030')[0], R('#1e1842')[0], R('#36487c')[0]][k])
    # 海
    m = y >= hy; q = .95 - (y - hy) / (h - hy) * .75 + .10 * np.sin(x * .2 + y * 1.9) * (y > hy + 2); shade(im, m, np.clip(q, 0, .99), U, .7); wv = (noise(w, h, 9, 1.3, 8) > .66) & m; paint(im, wv, U[4], 170)
    if k == 3: d = np.hypot(x - 208, y - hy + 6); paint(im, (d < 16) & (y < hy), '#fffbe0'); paint(im, (d < 26) & (d >= 16) & (y < hy) & (bay(w, h) < .5), '#fff0c0'); paint(im, m & (np.abs(x - 208 + 3 * np.sin(y * 1.3)) < 5 + (y - hy) * .35) & (noise(w, h, 7, 1.2, 4) > .42), '#fff4c8')
    # 町のあかり（戻るほど ふえる）
    r = np.random.RandomState(2)
    for i in range([16, 30, 44, 0][k]): a = r.randint(4, 110) if i % 3 else r.randint(4, w - 4); b = hy - 2 - r.randint(0, 7) * (i % 2); paint(im, (np.abs(x - a) < .8) & (np.abs(y - b) < .8), ['#ffce48', '#ffe890', '#ffb880'][i % 3]); paint(im, (np.abs(x - a) < 1) & (y > hy + 1) & (y < hy + 12) & (y.astype(int) % 2 == i % 2), '#ffce48', 120)
    # 沖で待つ船（与論へ行く船）
    s = blank(w, h); bx, by = 176, hy + 9; C = [R('#1c2850 #2e3e70 #4a5e94'), R('#242c5c #3a467e #5a6aa4'), R('#33265c #594278 #8c6490'), R('#50649c #b4c4d8 #ffffff')][k]
    paint(s, poly(w, h, [(bx - 46, by - 9), (bx + 50, by - 10), (bx + 43, by + 3), (bx - 40, by + 3)]), C[0]); paint(s, poly(w, h, [(bx - 46, by - 9), (bx + 50, by - 10), (bx + 48.5, by - 7), (bx - 44, by - 6)]), C[2]); paint(s, poly(w, h, [(bx - 34, by - 18), (bx + 26, by - 18), (bx + 30, by - 9), (bx - 36, by - 9)]), C[1]); paint(s, poly(w, h, [(bx - 2, by - 26), (bx + 20, by - 26), (bx + 23, by - 18), (bx - 4, by - 18)]), C[1]); paint(s, poly(w, h, [(bx - 24, by - 29), (bx - 14, by - 29), (bx - 13, by - 18), (bx - 25, by - 18)]), C[2]); paint(s, (np.abs(x - bx + 19) < 5.4) & (np.abs(y - by + 26) < 1.5), '#d84c48'); paint(s, (np.abs(x - bx - 9) < .6) & (y > by - 38) & (y < by - 26), C[1]); s = outline(s, C[0], a=255)
    for i in range(14): a = bx - 32 + i * 4.4; paint(s, (np.abs(x - a) < 1) & (np.abs(y - by + 13.5) < 1), '#ffe890' if k < 3 else '#2c5c90')
    for i in range(4): a = bx + 1 + i * 5.4; paint(s, (np.abs(x - a) < 1.3) & (np.abs(y - by + 22) < 1), '#fffbd8' if k < 3 else '#2c5c90')
    over(im, s, 0, 0); paint(im, (np.abs(x - bx - 9) < 1) & (np.abs(y - by + 38) < 1), '#ff5a8a')
    for i in range(10): a = bx - 30 + i * 6; paint(im, (np.abs(x - a) < .8) & (y > by + 4) & (y < by + 14) & ((y.astype(int) + i) % 3 == 0), '#ffe890', 130 if k < 3 else 60)
    return im


def hako2(im, x0, y0, w, h, P, sd, L=0, lit=0, lb=True):
    """正面から見た帝国の箱。L = 光が来る側（-1 左、1 右）"""
    H_, W_ = im.shape[:2]; x, y = grid(W_, H_); m = (x > x0) & (x < x0 + w) & (y > y0) & (y < y0 + h); e = np.minimum(np.minimum(x - x0, x0 + w - x), np.minimum(y - y0, y0 + h - y)); u = (x - x0) / w; u = u if L > 0 else 1 - u; v = .30 + .20 * u + lit - .10 * (y - y0) / h + .04 * (noise(W_, H_, 11, 3, sd) - .5); shade(im, m, np.clip(v, .03, .97), P, .25); paint(im, m & (e < 1), K); paint(im, m & (e >= 1) & (e < 2) & (y < y0 + h / 2), P[min(7, int(8 * np.clip(.52 + lit, 0, .9)))]); z = m & (e > 4) & (e < 5); paint(im, z, P[0]); paint(im, m & (e > 5) & (e < 6) & (y > y0 + h / 2), P[3])
    xe = x0 + w - 1.5 if L > 0 else x0 + 1.5; paint(im, m & (np.abs(x - xe) < .6) & (y > y0 + 1) & (y < y0 + h - 1), P[min(7, int(8 * np.clip(.66 + lit, 0, .95)))])
    for a in (x0 + 2.5, x0 + w - 2.5):
        for b in (y0 + 2.5, y0 + h - 2.5): paint(im, (np.abs(x - a) < .9) & (np.abs(y - b) < .9), P[5])
    if lb and w > 26: cx, cy = x0 + w * .5, y0 + h * .5; q = (np.abs(x - cx) < 9) & (np.abs(y - cy) < 5); paint(im, q, P[1]); paint(im, q & (np.abs(y - cy) < 4) & (np.abs(x - cx) < 8), P[4]); r = np.random.RandomState(sd); [paint(im, q & (np.abs(x - cx - o) < .7 + .6 * (r.rand() > .5)) & (np.abs(y - cy) < 3), P[1]) for o in (-5.5, -2.5, .5, 3, 5.5)]
    if lb: paint(im, (np.abs(x - x0 - w + 7) < 1) & (np.abs(y - y0 - 7) < 1), '#ff4aa0'); paint(im, (np.hypot(x - x0 - w + 7, y - y0 - 7) < 3) & (bay(W_, H_) < .35), '#a42a6c')


def soko(w, h, yoko=True):
    """倉庫の中。戸のむこうは、すかす"""
    im = blank(w, h); x, y = grid(w, h); cx = w / 2; fy = 232 if yoko else 560; dw = 132 if yoko else 112; dt = 62 if yoko else 360; P = TETU
    # うしろの壁（なみ板）
    m = y < fy; v = .22 + .05 * np.sin(x * 1.05) + .10 * np.exp(-((x - cx) / 190.) ** 2) - .10 * (1 - y / fy); shade(im, m, np.clip(v, .02, .9), R('#0a0a20 #10122e #181c3e #222a52 #303a66 #42507c'), .4)
    # 屋根の骨
    for a in range(-6, 7): paint(im, m & (np.abs(x - cx - a * 62) < 3), '#0c0c24'); paint(im, m & (np.abs(x - cx - a * 62 - (2.4 if a < 0 else -2.4)) < .7), '#303a66')
    for b in (26, 52) if yoko else (70, 200, 226, 330): paint(im, np.abs(y - b) < 3.5, '#0a0a20'); paint(im, np.abs(y - b + 3) < .7, '#39466f')
    b0, b1 = (26, 52) if yoko else (200, 226)
    for a in range(0, w, 26): sen(im, [(a, b0), (a + 13, b1)], 1.1, '#0c0c24', '#28325a'); sen(im, [(a + 13, b1), (a + 26, b0)], 1.1, '#0c0c24', '#28325a')
    # 戸のわく
    fr = (np.abs(x - cx) < dw + 8) & (y > dt - 8) & (y < fy); shade(im, fr, np.clip(.5 - .006 * np.abs(x - cx) + .2 * (y < dt - 5), .05, .9), P, .3); paint(im, fr & (np.abs(np.abs(x - cx) - dw - 7.4) < .7), K); paint(im, (np.abs(x - cx) < dw + 40) & (np.abs(y - dt + 11) < 2.5), P[1]); paint(im, (np.abs(x - cx) < dw + 40) & (np.abs(y - dt + 13) < .7), P[4])
    for s in (-1, 1):       # 開いた引き戸
        q = (np.abs(x - cx - s * (dw + 26)) < 20) & (y > dt - 6) & (y < fy); shade(im, q, np.clip(.30 + .06 * np.sin(x * 1.3), .02, .9), P, .2); paint(im, q & (np.abs(np.abs(x - cx - s * (dw + 26)) - 19.3) < .7), K)
        for b in range(dt + 20, fy, 50): paint(im, q & (np.abs(y - b) < 2), P[1]); paint(im, q & (np.abs(y - b + 1.6) < .6), P[4])
    # ゆか
    f = y >= fy; d = (y - fy + 6) / (h - fy + 6); px_ = (x - cx) / (d * .95 + .05); pz = 1 / (d + .03); c = np.floor(px_ / 46); r = np.random.RandomState(4).rand(400); tone = r[(c.astype(int) + 200) % 400]; lit = np.exp(-((x - cx) / (90 + 230 * d)) ** 2); warm = .17 * np.exp(-((x - cx) / 210) ** 2 - ((y - fy - (h - fy) * .45) / ((h - fy) * .42)) ** 2); v = .20 + .13 * lit * (1 - d * .5) + .05 * (tone - .5) + warm + .05 * (fbm(w, h, 60, 3, 5, cy=3) - .5); shade(im, f, np.clip(v, .02, .95), KI, .5); e = np.abs(px_ / 46 - c - .5) > .5 - .016 / (d * .9 + .06) * .9; paint(im, f & e, KI[0]); j = np.floor(pz * 1.3 + tone * 7.); 
    # ぬれた所に、外のあかり
    mz = f & (fbm(w, h, 80, 3, 31, cy=10) > .55) & (np.abs(x - cx) < dw * (1 + d)); paint(im, mz & (bay(w, h) < .55), '#2c4e84', 120); paint(im, mz & (noise(w, h, 16, 1.2, 9) > .74), '#8cb0d8', 170)
    paint(im, f & (y < fy + 2), P[1]); paint(im, f & (y < fy + 1), P[5])
    # 左右の箱の山（天井まで）
    for s in (-1, 1):
        r = np.random.RandomState(7 + s); x0 = cx + s * (dw + 34)
        for lay, (ox, by, sz, dk) in enumerate(((0, fy + 6, 38, -.06), (54 if yoko else 40, fy + 22, 46, .0), (112 if yoko else 78, fy + 46, 56, -.10))):
            yb = by; i = 0; top = [(70, 30, -40), (300, 220, 60)][0 if yoko else 1][lay]
            while yb > top:
                hh = sz * (.62 + .22 * r.rand()); xx = x0 + s * ox + s * r.rand() * 5
                for q in range(4 if lay == 2 else 2): ww = sz * (1. + .34 * r.rand()); a = xx if s > 0 else xx - ww; hako2(im, a, yb - hh, ww, hh, R('#0c0e22 #141a36 #1e284c #2e3c66 #445684 #6278a4 #8ca0c4 #bccce0') if lay < 2 else R('#080818 #0c0e26 #121634 #1a2144 #262f58 #364270 #4c5a8a #6c7cac'), r.randint(999), -s, dk - .035 * q, lb=lay < 2 or r.rand() > .5); xx += s * ww
                yb -= hh; i += 1
    # すかす
    hole = (np.abs(x - cx) < dw) & (y > dt) & (y < fy); im[hole] = 0
    return im
def lamp():
    """ランプの光（上からかさねる）。うすい三角"""
    im = blank(240, 220); x, y = grid(240, 220); d = np.abs(x - 120) / (10 + y * .5); m = (d < 1) & (y > 4); v = (1 - d) * (1 - y / 220.); b = bay(240, 220, n=8); paint(im, m & (v > b * .9 + .06), '#ffd890', 46); paint(im, m & (v > b * .9 + .34), '#ffe8b0', 40); return im


def kanpan(w, h, yoko=True):
    """船の上の朝"""
    im = blank(w, h); x, y = grid(w, h); cx = w * .62 if yoko else w * .5; hy = 176 if yoko else 430; fy = 268 if yoko else 560
    S = R('#4c5aa8 #6a7cc0 #8ca0d0 #b4bcd8 #dcc8d0 #f8ccb0 #ffdc9c #fff0c0'); v = ss(-.1, 1.05, y / hy) ** 1.2 + .22 * np.exp(-np.hypot((x - cx) / 150, (y - hy) / 90) ** 2) + .05 * (fbm(w, h, 90, 4, 3, cy=14) - .5); shade(im, y < hy, np.clip(v, 0, .999), S, 1., n=8)
    c = fbm(w, h, 120, 5, 19, cy=17); m = (c > .55) & (y < hy - 14); paint(im, m, '#f8c0b4', 150); paint(im, m & (c > .60), '#fff0dc', 190); paint(im, m & (c > .55) & (c < .565), '#9088c0', 120)
    d = np.hypot(x - cx, y - hy + 16); paint(im, (d < 46) & (bay(w, h) < .45) & (y < hy), '#ffe8a8'); paint(im, (d < 32) & (y < hy) & (bay(w, h) < .7), '#fff4c8'); paint(im, d < 21, '#fffdf0')
    # 遠ざかる島（湯湾岳のながい尾根）
    for sd, t0, am, col, hi in ((5, hy - 44, 34, '#8c90c0', '#b0a8cc'), (9, hy - 20, 26, '#5c6ca8', '#8488bc'), (14, hy - 6, 12, '#3c5490', '#6478ac')):
        xs = np.arange(w); t = t0 + am * (fbm(w, 1, 110, 4, sd)[0] - .5) * 2 + 40 * ss(.0, 1., np.abs(xs - w * .26) / (w * .60)) ** 1.5; m = (y > t[None]) & (y < hy); paint(im, m, col); paint(im, m & (y < t[None] + 2), hi)
    for i in range(24): a = np.random.RandomState(i).rand() * w * .5 + 8; paint(im, (np.abs(x - a) < 1) & (np.abs(y - hy + 2 + i % 4) < 1), '#fff4c8' if i % 3 else '#ffffff')
    m = (y >= hy) & (y < fy + 40); U = R('#1e4a84 #2a6498 #3c86b0 #5cacc4 #94d0d0 #d8f0dc'); shade(im, m, np.clip(.80 - (y - hy) / (fy - hy) * .62 + .07 * np.sin(x * .09 + y * .7), 0, .99), U, .8); q = m & (noise(w, h, 13, 1.5, 7) > .68); paint(im, q, U[5], 170)
    paint(im, m & (np.abs(x - cx + 4 * np.sin(y)) < 9 + (y - hy) * .5) & (noise(w, h, 10, 1.3, 4) > .45), '#fff4c8')
    wk = m & (np.abs(x - w * .26 - (y - hy) * .5) < 2 + (y - hy) * .42); paint(im, wk & (noise(w, h, 9, 2, 14) > .5), '#ffffff', 200)     # 引き波
    # 手すりと甲板
    f = y >= fy; v = .66 - .25 * (y - fy) / (h - fy) + .05 * (fbm(w, h, 60, 3, 5, cy=3) - .5); shade(im, f, np.clip(v, .1, .95), KI, .4); dd = (y - fy + 12) / (h - fy + 12); pp = (x - w / 2) / dd / 30; paint(im, f & (np.abs(pp - np.floor(pp) - .5) > .47), KI[2]); paint(im, f & (y < fy + 5), '#e4e8ee'); paint(im, f & (np.abs(y - fy - 5) < .8), '#5a5a7c')
    for b in (fy - 52, fy - 34, fy - 16): t = 3 if b == fy - 52 else 1.6; paint(im, np.abs(y - b) < t, '#e4e8ee'); paint(im, np.abs(y - b - t + .5) < .8, '#8c90ae'); paint(im, np.abs(y - b + t - .5) < .6, '#ffffff')
    for a in range(20 if yoko else 10, w, 62): q = (np.abs(x - a) < 2.6) & (y > fy - 53) & (y < fy + 2); paint(im, q, '#bcc4d6'); paint(im, q & (x < a - 1), '#ffffff'); paint(im, q & (x > a + 1.5), '#8c90ae')
    def uki(ax): q = np.hypot(x - ax, y - fy + 26); m = np.abs(q - 13) < 5; paint(im, np.abs(q - 13) < 6, K); paint(im, m, '#ffffff'); an = (np.degrees(np.arctan2(y - fy + 26, x - ax)) + 360 + 22) % 90; paint(im, m & (an < 44), '#d84c48'); paint(im, m & (q > 15.6), '#8c90ae', 120)
    uki(w * .10 if yoko else 52)
    return im


def jitensya2():
    """ほのかの自転車（大きい絵）"""
    im = blank(92, 66); x, y = grid(92, 66); RED = R('#5c1024 #8c1c34 #c43444 #ec5c58 #ff9a84')
    for cx in (20, 70): r = np.hypot(x - cx, y - 46); paint(im, np.abs(r - 15.6) < 2., '#1e1a34'); paint(im, np.abs(r - 13.2) < .9, '#d6e0ee'); an = np.degrees(np.arctan2(y - 46, x - cx)) % 22.5; paint(im, (r < 12.6) & (np.minimum(an, 22.5 - an) * r / 57.3 < .45), '#a2b2d0'); paint(im, r < 2.6, '#7688b2'); paint(im, r < 1.2, '#ffffff'); paint(im, (np.abs(r - 18.6) < 1.) & (y < 42) & (x > cx - 15) & (x < cx + 15), '#c43444')
    for p, r in (([(20, 46), (33, 24)], 1.5), ([(33, 24), (61, 22)], 1.9), ([(20, 46), (43, 47)], 1.5), ([(43, 47), (32, 20)], 1.8), ([(43, 47), (61, 23)], 1.9), ([(60, 15), (66, 32), (70, 46)], 1.8)): sen(im, p, r + .9, K)
    for p, r in (([(20, 46), (33, 24)], 1.2), ([(33, 24), (61, 22)], 1.6), ([(20, 46), (43, 47)], 1.2), ([(43, 47), (32, 20)], 1.5), ([(43, 47), (61, 23)], 1.6), ([(60, 15), (66, 32), (70, 46)], 1.5)): sen(im, p, r, RED[2], RED[4])
    fig(im, [(23, 18), (38, 16), (41, 18.5), (36, 21), (26, 22)], KI[2:], .6, out=K); sen(im, [(60, 15), (59, 10), (52, 8.5)], 1.6, '#a2b2d0', '#ffffff'); sen(im, [(54, 8.5), (48, 9)], 1.9, '#3a1c1c'); disc(im, 57, 7, 2.8, 2.4, KIN, .7, out=K)
    c = poly(92, 66, [(64, 12), (86, 12), (83, 29), (67, 29)]); paint(im, c, '#a47458'); paint(im, c & (((x + y).astype(int) % 4 == 0) | ((x - y).astype(int) % 4 == 0)), '#5c3526'); paint(im, c & (y < 14), '#e0b988'); q = blank(92, 66); q[c] = im[c]; im = np.where(c[..., None], im, im); disc(im, 43, 47, 4.2, 4.2, TETU[2:], .7, out=K); sen(im, [(43, 47), (47, 55)], 1.1, '#a2b2d0'); paint(im, (np.abs(x - 48) < 4) & (np.abs(y - 56) < 1.3), K); disc(im, 74, 32.5, 2.6, 2.6, KIN, .8, out=K)
    for a in (11, 31): sen(im, [(a + 8, 46), (a + 8, 46)], .1, K)
    return outline(im, K)
def hakoL():
    """重い荷（大きい絵）"""
    im = blank(92, 78); x, y = grid(92, 78); P = R('#14101e #261c30 #3c2c44 #5c4658 #826a74 #ac9698 #d4c4bc #f6ecdc'); m = poly(92, 78, [(10, 4), (82, 4), (88, 18), (4, 18)]); shade(im, m, np.clip(.72 - .02 * y, .1, .9), P, .2); paint(im, m & (y < 5), P[7]); hako2(im, 4, 18, 84, 56, P, 5, -1, .10)
    for cx in (26, 66): q = (np.abs(x - cx - (18 - y) * np.sign(46 - cx) * .2 * (y < 18)) < 3) & (y > 4) & (y < 74); paint(im, q, '#a47458'); paint(im, q & (x.astype(int) % 3 == 0), '#e0b988'); paint(im, q & (y.astype(int) % 4 == 0), '#5c3526')
    q = (np.abs(y - 62) < 3) & (x > 4) & (x < 88); paint(im, q, '#a47458'); paint(im, q & (y.astype(int) % 3 == 0), '#e0b988'); paint(im, q & (x.astype(int) % 4 == 0), '#5c3526'); return outline(im, K)
def nedoko():
    """黒糖のふくろの寝どこ（大きい絵）と、紙とクレヨン"""
    im = blank(150, 76); 
    for k, (cx, cy, a, b) in enumerate(((36, 58, 25, 13), (84, 60, 27, 13), (24, 36, 22, 12), (62, 37, 22, 12), (40, 16, 21, 11))):
        o = blank(150, 76); x, y = grid(150, 76); d = (np.abs(x - cx) / a) ** 2.7 + (np.abs(y - cy) / b) ** 2.7; m = d < 1; v = .60 - .032 * (y - cy) + .006 * (x - cx) + .12 * (noise(150, 76, 4, 4, k) - .5) - .12 * (d > .78); shade(o, m, np.clip(v, .05, .92), ASA[:6], .4); paint(o, m & ((x.astype(int) + y.astype(int) * 2) % 5 == 0), ASA[1], 70); q = (np.abs(x - cx) < 9) & (np.abs(y - cy) < 5.6); paint(o, q & m, ASA[4]); ji(o, '黒糖', cx, cy, ASA[0], 12) if k in (1, 3, 4) else 0; sen(o, [(cx - a + 1, cy - b * .55), (cx - a - 2, cy - b - 1)], 1.6, ASA[4]); over(im, outline(o, K), 0, 0)
    for i, (a, b) in enumerate(((118, 66), (132, 61), (138, 69))): fig(im, [(a - 7, b - 3), (a + 6, b - 4), (a + 8, b + 3), (a - 6, b + 4)], ASA[4:], .7, out='#5e4438'); sen(im, [(a - 3, b), (a + 3, b - .5)], .6, ['#d84c48', '#1f6a94', '#459458'][i])
    for a, b, c in ((106, 70, '#d84c48'), (112, 73, '#35a0b8'), (124, 73, '#ffce48')): sen(im, [(a, b), (a + 4, b - 1)], 1.2, c)
    return im


if __name__ == '__main__':
    import sys
    a = soko(640, 360); save(a, _E + '/tmp/soko_y.png'); b = soko(400, 880, False); save(b, _E + '/tmp/soko_t.png')
    o = blank(1330, 1130); o[...] = (0, 0, 0, 255)
    def awase(bg, k, w, h, hy, ox, oy): c = blank(w, h); s = sora(k); over(c, s, w // 2 - 150, hy); over(c, bg, 0, 0); over(o, c, ox, oy)
    awase(a, 0, 640, 360, 232 - 212, 0, 0); awase(a, 2, 640, 360, 232 - 212, 0, 370); awase(b, 1, 400, 880, 560 - 212, 650, 0); over(o, kanpan(640, 360), 0, 740); 
    c = kanpan(400, 880, False); over(o, c[::2, ::2], 1060, 0); over(o, jitensya2(), 1060, 460); over(o, nedoko(), 1060, 540); over(o, sora(3), 1060, 640)
    save(o, _E + '/tmp/haikei.png')

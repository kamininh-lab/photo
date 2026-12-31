# -*- coding: utf-8 -*-
"""赤い目、光、はじける絵、札や窓、しるし"""
from px import *
from awa import COL, D, ball2
from dai import KI, KIN, SUMI, NAWA, AI, AKA, bou, kana, nawa, mokume
from moji import word, kazari, glyph, font
LINE = '#0a0614'
MEC = R('#1c040f #48081a #860f1f #c9231f #f5482a #ff8347 #ffc27c #fff3cc')
HO = R('#3a1f0c #7a3d12 #c26a18 #f2a32c #ffd45c #fff3b0')


# ---------------- 赤い目 ----------------
def me(kind, side):
    """片目。18×14、まん中 (9, 7)。side = -1 左、1 右"""
    w, h, k = 18, 14, 5; q = (np.arange(w * k) + .5) / k; p = (np.arange(h * k) + .5) / k; X, Y = np.meshgrid(q, p); x, y = (X - 9) * side, Y - 7      # x > 0 が外がわ
    f = lambda m: m.astype(float).reshape(h, k, w, k).mean((1, 3)); im = blank(w, h)
    if kind == 'itazura':  s = (x / 6.6) ** 2 + ((y - .5) / 4.6) ** 2 < 1; s &= y > -.42 * (-x) * .9 - 2.4 + .35 * x * 0; s &= y > (-x) * -.45 - 2.2 if False else True; s &= (y + 2.1 + .42 * x) > 0
    elif kind == 'maru': s = (x / 5.2) ** 2 + (y / 5.4) ** 2 < 1
    elif kind == 'nemui': s = ((x / 6.0) ** 2 + ((y - .4) / 4.6) ** 2 < 1) & (y > 1.0)
    elif kind == 'niko': r = np.hypot(x / 1.15, y - 2.6); s = (r < 5.6) & (r > 3.3) & (y < 2.6)
    elif kind == 'toji': r = np.hypot(x / 1.15, y + 3.4); s = (r < 5.9) & (r > 4.7) & (y > -1.6)
    elif kind == 'hoso': s = (x / 6.4) ** 2 + ((y - .3) / 1.7) ** 2 < 1
    elif kind == 'naname': s = ((x / 5.6) ** 2 + ((y + 1.0 * (side > 0)) / (4.2 if side > 0 else 5.2)) ** 2 < 1)
    m = f(s) >= .5; d = np.zeros((h, w)); e = m.copy()
    for i in range(6): n = e & ~dil(~e); d[e] += 1; e = n
    x0, y0 = grid(w, h); v = .50 + .10 * d - .035 * (y0 - 7); paint(im, dil(m, 1, True) & ~m, MEC[1]); shade(im, m, np.clip(v, .3, .84), MEC, .25)
    if kind in ('itazura', 'maru', 'naname', 'nemui'):
        cy = 7.4 if kind != 'nemui' else 9.6; r = np.hypot((x0 - 9 + side * .6) / 1.0, (y0 - cy) / 1.55); paint(im, (r < 1.55) & m, MEC[0]); paint(im, (np.hypot(x0 - 11.2, y0 - (cy - 2.2)) < 1.1) & m, MEC[7])
    return im


def me2(kind, gap=17):
    im = blank(gap + 20, 14); over(im, me(kind, -1), 0, 0); over(im, me(kind, 1), gap, 0); return im


# ---------------- 光 ----------------
def hikari(r, p=1.6, lv=12):
    """丸い光（白。色はゲームでつける）。段に分けて、あみ点でつなぐ"""
    n = r * 2; x, y = grid(n, n); d = np.hypot(x - r, y - r) / r; v = np.clip(1 - d, 0, 1) ** p; q = np.floor(v * lv + bay(n, n, n=8)) / lv; im = blank(n, n); im[..., :3] = 255; im[..., 3] = np.clip(q * 255, 0, 255); return im


def kira(k):
    """きらめき 5 こま。15×15"""
    n = 15; im = blank(n, n); c = 7; L = (1, 3, 6, 4, 2)[k]; W = (0, 1, 2, 1, 0)[k]
    for i in range(-L, L + 1): a = 255 if abs(i) < L * .7 else 170; im[c, c + i] = (255, 255, 255, a); im[c + i, c] = (255, 255, 255, a)
    for i in range(-W, W + 1): im[c + i, c + i] = (255, 255, 255, 220); im[c + i, c - i] = (255, 255, 255, 220)
    return im


def wa(k):
    """ひろがる輪 6 こま。64×64"""
    n = 64; x, y = grid(n, n); r = np.hypot(x - 32, y - 32); R0 = (9, 15, 20, 24, 27, 29)[k]; w = (5, 4.4, 3.4, 2.4, 1.5, .9)[k]; m = np.abs(r - R0) < w / 2; im = blank(n, n); a = np.arctan2(y - 32, x - 32); m &= (k < 3) | (np.sin(a * 9 + k) > (-.6, -.3, .2)[max(0, k - 3)]); paint(im, m, '#ffffff'); return im


def kakera(k):
    """ガラスのかけら 8 こま。9×9"""
    n = 9; r = np.random.RandomState(3 + k % 4); a = k * math.pi / 4 * 1.3; pts = []
    for i in range(3 + k % 2): t = a + i * 2 * math.pi / (3 + k % 2); q = (2.2 + 2.0 * r.rand()); pts.append((4.5 + math.cos(t) * q, 4.5 + math.sin(t) * q))
    m = poly(n, n, pts); im = blank(n, n); x, y = grid(n, n); paint(im, m, '#bfeaff', 210); paint(im, m & (x + y < 8.4), '#ffffff'); e = m & ~(np.roll(m, -1, 0) & np.roll(m, -1, 1)); paint(im, e, '#6fb4ea', 230); return im


def kemuri(k):
    n = 22; im = blank(n, n); r = np.random.RandomState(5); x, y = grid(n, n); m = np.zeros((n, n), bool); t = k / 4
    for i in range(6): a = i * 1.05 + .4; q = 3 + 6 * t; rr = (3.6 - 2.6 * t) * (.7 + .6 * r.rand()); m |= np.hypot(x - 11 - math.cos(a) * q, y - 11 - math.sin(a) * q * .7) < rr
    v = .75 - .05 * (y - 8); shade(im, m, np.clip(v, .3, .98), R('#6a5a8c #9a8ab4 #cfc4dc #ffffff'), .5); return im


def ha(k):
    """舞う葉 4 こま"""
    im = blank(11, 9); P = R('#0c3d3f #1f8a50 #3cb556 #78d765 #b6f08a'); m = [["...........", "......###..", "...#####...", ".#####.....", "####.......", "#.........."], ["...........", "...........", ".#########.", "..#######..", "...........", "..........."], ["#..........", "###........", ".#####.....", "...#####...", "......###..", "..........."], ["....#......", "...###.....", "...###.....", "...###.....", "...##......", "....#......"]][k]
    for j, l in enumerate(m):
        for i, c in enumerate(l):
            if c == '#': im[j + 1, i] = np.append(P[3 if (i + j) % 3 else 2] if j < 3 else P[1], 255)
    return im


# ---------------- 9 つに分けて使う窓 ----------------
def mado(kind):
    """32×32、ふち 11。kind = kaiwa（会話）、fuki（ひとこと）、fuda（木の札）、osu / osu2（ボタン）"""
    n = 32; im = blank(n, n); x, y = grid(n, n); e = np.minimum(np.minimum(x, n - x), np.minimum(y, n - y)); cx, cy = np.minimum(x, n - x), np.minimum(y, n - y); corner = (cx < 4) & (cy < 4) & (cx + cy < 4.2)
    if kind == 'kaiwa':
        m = ~corner; paint(im, m, LINE); q = m & (e > 1); paint(im, q, KIN[2]); paint(im, q & (y < 2.6), KIN[4]); paint(im, m & (e > 2.4), KIN[1]); inn = m & (e > 3.4); paint(im, inn, '#10123a'); w = inn & (e > 4.4) & (e < 5.6); paint(im, w & ((x.astype(int) + y.astype(int)) % 4 < 2), '#3a56c8'); paint(im, w & ((x.astype(int) + y.astype(int)) % 4 == 0), '#9adcff')
        for a, b in ((0, 0), (n - 9, 0), (0, n - 9), (n - 9, n - 9)):
            c = blank(9, 9); X, Y = grid(9, 9); d = np.abs(X - 4.5) + np.abs(Y - 4.5); paint(c, d < 4.6, LINE); paint(c, d < 3.8, KIN[3]); paint(c, (d < 3.8) & (X + Y < 8), KIN[5]); paint(c, d < 1.6, AKA[4]); over(im, c, a, b)
    elif kind == 'fuki':
        m = ~corner; paint(im, m, LINE); paint(im, m & (e > 1), '#fff6de'); paint(im, m & (e > 1) & (y > n - 3), '#d9b48a'); paint(im, m & (e > 1) & (x > n - 2.2), '#e6c9a0'); w = m & (e > 2.4) & (e < 3.6); paint(im, w & ((x.astype(int) + y.astype(int)) % 3 == 0), '#ea3f4e')
    elif kind == 'fuda':
        b = bou(n, n, 77, False, .34, .74); m = ~((cx < 2) & (cy < 2) & (cx + cy < 2.2)); im[m] = b[m]; paint(im, m & (e < 1), LINE); paint(im, m & (e >= 1) & (e < 2) & ((y < 2) | (x < 2)), KI[7]); paint(im, m & (e >= 1) & (e < 2) & ((y > n - 2) | (x > n - 2)), KI[1])
        for a, c in ((4, 4), (n - 5, 4), (4, n - 5), (n - 5, n - 5)): d = np.hypot(x - a - .5, y - c - .5); paint(im, d < 2.2, KI[0]); paint(im, d < 1.4, KIN[4])
    else:
        on = kind == 'osu2'; m = ~corner; paint(im, m, LINE); v = .74 - .52 * (y / n); P = R('#5c0f38 #8e1540 #c22443 #ea3f4e #ff6a62 #ff9c86') if on else R('#162469 #1c2f86 #2443a8 #2f5cc9 #4a83ea #86baff'); shade(im, m & (e > 1), np.clip(v + (.10 if on else 0), .05, .95), P, .4); paint(im, m & (e > 1) & (e < 2) & (y < 2), P[5]); paint(im, m & (y > n - 5) & (e > 1), P[0]); paint(im, m & (y > n - 5) & (y < n - 4) & (e > 1), P[1]); w = m & (e > 3) & (e < 4) & (y < n - 6); paint(im, w & ((x.astype(int) + y.astype(int)) % 3 == 0), P[5])
    return im


def shippo():
    """吹き出しの、しっぽ（右下へ）"""
    im = blank(12, 10); pts = [(0, 0), (9, 0), (11.5, 9.5)]; m = poly(12, 10, pts); x, y = grid(12, 10); paint(im, m, '#fff6de'); o = dil(m) & ~m; paint(im, o & (y > 1), LINE); im[0, :, :] = 0; im[0, 1:9] = (255, 246, 222, 255); return im


def nafuda(w=74, h=18):
    im = blank(w, h); x, y = grid(w, h); m = ~((np.minimum(x, w - x) < 3) & (np.abs(y - h / 2) > h / 2 - 3) & (np.minimum(x, w - x) + h / 2 - np.abs(y - h / 2) < 3.4)); paint(im, m, LINE); q = m & (x > 1) & (x < w - 1) & (y > 1) & (y < h - 1); shade(im, q, np.clip(.62 - .4 * y / h, 0, 1), AKA[1:6], .4); paint(im, q & (y < 2), AKA[6]); paint(im, q & (y > h - 3) & (x.astype(int) % 4 < 2), KIN[4]); return im


# ---------------- しるし ----------------
def hosi(on, n=25):
    im = blank(n, n); c = n / 2; pts = []; r = n * .46
    for i in range(10): a = -math.pi / 2 + i * math.pi / 5; q = r if i % 2 == 0 else r * .47; pts.append((c + math.cos(a) * q, c + .8 + math.sin(a) * q))
    m = poly(n, n, pts); x, y = grid(n, n)
    if on: shade(im, m, np.clip(.86 - .62 * (y / n) - .16 * (x > c), .05, .98), R('#96531f #cf8a22 #f5bf3c #ffe27a #fff7cf'), .3); u = m & ~np.roll(m, 1, 0); paint(im, u, '#ffffff'); paint(im, np.hypot(x - c + n * .10, y - c + n * .06) < n * .07, '#ffffff')
    else: shade(im, m, np.clip(.5 - .3 * y / n, 0, 1), R('#0e0d26 #1b1a4a #302f78'), .3); u = m & ~np.roll(m, 1, 0); paint(im, u, '#40409a')
    return outline(im, LINE if on else '#07061a')


def suiji(n=21, on=True):
    """スイジガイ：六本の角"""
    im = blank(n, n); c = n / 2; x, y = grid(n, n); m = np.hypot((x - c) / 1.0, (y - c) / 1.25) < n * .22
    for a, L in ((-1.95, .50), (-1.15, .50), (-.25, .47), (.75, .47), (2.35, .47), (3.35, .47)): d, s, t = stroke(n, n, [(c, c, 2.6), (c + math.cos(a) * n * L * .6, c + math.sin(a) * n * L * .6, 1.7), (c + math.cos(a + .22) * n * L, c + math.sin(a + .22) * n * L, .7)], 8); m |= d <= 1
    P = R('#6a3a4a #a86a5c #dca883 #f6d9b0 #fff6e0') if on else R('#0e0d26 #1b1a4a #2a2968 #302f78 #40409a'); v = .74 - .045 * (x - c) - .05 * (y - c) + .16 * (noise(n, n, 2, 2, 4) - .5); shade(im, m, np.clip(v, .05, .97), P, .2)
    if on: q = np.hypot((x - c - .5) / .75, (y - c - .5) / 1.6) < 2.4; paint(im, q, '#e87a78'); paint(im, q & (x < c), '#a83a4c')
    return outline(im, LINE)


def satou(n=17):
    """黒糖のかたまり"""
    im = blank(n, n); m = poly(n, n, [(2.5, 6), (8, 2), (14.6, 5), (14.4, 11.6), (8.6, 15.2), (2.4, 11)]); x, y = grid(n, n); P = R('#1e0c10 #3b1a16 #5e2f1f #87502c #b57d45 #e4b878'); v = np.where(y < 6.5 - (x - 8.5) * .1, .82, np.where(x < 8.4, .52, .28)); v = v + .34 * (noise(n, n, 1.6, 1.6, 7) - .5); shade(im, m, np.clip(v, .03, .97), P, .3); return outline(im, LINE)


def awa_iri(x_im, col='kuro', a=205):
    """泡に入った品物（スイジガイ・黒糖）"""
    P = COL[col]; im = blank(D, D); x, y = grid(D, D); r = np.hypot(x - 14, y - 14); shade(im, r <= 13.6, np.clip(.34 - .012 * (y - 14) - .01 * (x - 14), .1, .6), R('#1a1c4e #24307a #2f4aa6 #4470cf #7aa8ee'), .5); g = hikari(12); g[..., :3] = (255, 240, 190); over(im, g, 2, 2, a=.55); h, w = x_im.shape[:2]; over(im, x_im, 14 - w // 2, 14 - h // 2)
    ang = np.arctan2(y - 14, x - 14); paint(im, (r > 12.7) & (r <= 13.6), '#8fc4ff'); paint(im, (r > 12.7) & (r <= 13.6) & (ang < -1.2) & (ang > -2.9), '#ffffff'); paint(im, (r > 13.6) & (r <= 14.3), LINE); hx0, hy0 = x - 14 + 5.4, y - 14 + 7.8; paint(im, np.hypot(hx0 * .88 - hy0 * .48, (hy0 * .88 + hx0 * .48) * 2.2) <= 3.6, '#ffffff', 220); return im


def hana_awa(r):
    """鼻ちょうちん。すきとおった、さいごの泡（r = 2〜9）"""
    n = r * 2 + 5; c = n / 2; im = blank(n, n); x, y = grid(n, n); d = np.hypot(x - c, y - c); paint(im, d <= r + .9, '#1d2f66', 150); paint(im, d <= r, '#bfe9ff', 118); v = np.clip(.5 + ((x - c) + (y - c)) / (3 * r), 0, 1); m = (d <= r) & (d > r - 1.15); paint(im, m, '#f2fdff', 235); paint(im, m & (v > .62), '#8cc8ff', 235)
    if r >= 4: paint(im, np.hypot((x - c + r * .38) * .9 - (y - c + r * .42) * .45, ((y - c + r * .42) * .9 + (x - c + r * .38) * .45) * 1.9) <= r * .3, '#ffffff', 245); paint(im, np.hypot(x - c - r * .42, y - c - r * .36) <= max(.6, r * .12), '#e6f8ff', 200)
    return im


ICON = {
 'pause': ["...........", ".###...###.", ".###...###.", ".###...###.", ".###...###.", ".###...###.", ".###...###.", ".###...###.", ".###...###.", ".###...###.", "..........."],
 'sound': ["......#....", ".....##..#.", "....###...#", ".######.#.#", ".######..#.", ".######..#.", ".######.#.#", "....###...#", ".....##..#.", "......#....", "..........."],
 'mute': ["......#....", ".....##....", "....###.#.#", ".######..#.", ".######.#.#", ".######....", ".######....", "....###....", ".....##....", "......#....", "..........."],
 'swap': ["...#.......", "..##.......", ".#########.", "..##......#", "...#......#", "#......#...", "#......##..", ".#########.", ".......##..", ".......#...", "..........."],
 'next': ["#....#.....", "##...##....", "###..###...", "####.####..", "#########..", "####.####..", "###..###...", "##...##....", "#....#.....", "...........", "..........."],
 'redo': ["....####..#", "..##....###", ".#......###", ".#.....####", "#..........", "#..........", "#.........#", ".#.......#.", ".##.....##.", "...#####...", "..........."],
 'full': ["####...####", "#.........#", "#.........#", "#.........#", "...........", "...........", "...........", "#.........#", "#.........#", "#.........#", "####...####"],
}
def icon(k, c='#fff6de'):
    im = blank(13, 13); m = np.zeros((13, 13), bool); m[1:12, 1:12] = np.array([[ch == '#' for ch in l] for l in ICON[k]]); paint(im, dil(m, 1, True) & ~m, LINE); paint(im, m, c); return im


def yubi(k):
    """指のしるし（さわる・はなす）2 こま"""
    im = blank(24, 28); S = ["....##......", "...#oo#.....", "...#oo#.....", "...#oo#.....", "...#oo###...", "...#oo#oo##.", ".###oo#oo#o#", "#oo#oooooo##", "#ooooooooo##", ".#oooooooo#.", ".#oooooooo#.", "..#oooooo#..", "..#oooooo#..", "..########.."]
    for j, l in enumerate(S):
        for i, c in enumerate(l):
            if c != '.': im[j * 2:j * 2 + 2, i * 2:i * 2 + 2] = (np.append(hx(LINE), 255) if c == '#' else np.append(hx('#ffe9d2' if i < 8 else '#eebf9c'), 255))
    return im


def mekazu(on):
    """目がひらくまでの数。13×9"""
    im = blank(15, 11); x, y = grid(15, 11); m = ((x - 7.5) / 6.4) ** 2 + ((y - 5.5) / 4.0) ** 2 < 1
    if on: shade(im, m, np.clip(.9 - np.hypot((x - 7.5) / 8, (y - 5.5) / 6), .1, .9), MEC); paint(im, np.hypot(x - 7.5, (y - 5.5) / 1.6) < 1.5, MEC[0]); paint(im, (np.abs(x - 9.5) < .6) & (np.abs(y - 3.5) < .6), '#ffffff')
    else: paint(im, m & (np.abs(y - 6.4 - ((x - 7.5) / 6) ** 2 * -1.6) < .8), '#7a5aa8')
    return outline(im, LINE)


def ito_tama(name, spin):
    """糸玉だけ（殻なし）。22×22"""
    b = ball2(name, False, spin, None, 10.4); x, y = grid(D, D); r = np.hypot(x - 14, y - 14); b[r > 10.6, 3] = 0; b[(r > 9.9) & (r <= 10.6), :3] = COL[name][0]; return b[3:25, 3:25].copy()


def kase(name):
    """干し竿にかかる、糸のかせ。20×44"""
    P = COL[name]; w, h = 20, 46; im = blank(w, h); x, y = grid(w, h); t = y / h; hw = 5.2 + 2.6 * np.sin(np.clip(t * 1.05, 0, 1) * math.pi) ** .8; m = (np.abs(x - 10 - .5 * np.sin(y / 9)) < hw) & (y > 1) & (y < h - 2 - (x.astype(int) % 3)); g = np.sin((x - 10) * 2.1 + 1.4 * np.sin(y / 7)); v = .52 + .20 * g - .030 * (x - 10) - .10 * (t > .8); shade(im, m, np.clip(v, .14, .93), P, .3); k = m & (np.abs(y - 13) < 1.9); paint(im, k, P[1]); paint(im, k & (np.abs(y - 12.6) < .8), P[6]); return outline(im, LINE)


# ---------------- 数字と、掛け声 ----------------
def suuji(size, ramp, pkg='jersey-20', rim=None, chars='0123456789+-×/%'):
    o = {}
    for c in chars:
        try: m, a = glyph(pkg, c, size, k=1, th=.5)
        except KeyError: m, a = glyph('jersey-20', 'x' if c == '×' else c, size, k=1)
        ys, xs = np.where(m); top = size // 2; b = m[top - 1:top + size + 3, size // 2 - 1:size // 2 + int(math.ceil(a)) + 2]; q = np.zeros((b.shape[0] + 4, b.shape[1] + 4), bool); q[2:-2, 2:-2] = b; o[c] = (q, int(round(a)))
    ys = np.where(np.any([v[0].any(1) for v in o.values()], axis=0))[0]; y0, y1 = ys.min() - 2, ys.max() + 4; r = {}
    for c, (q, a) in o.items(): q = q[max(0, y0):y1]; h = q.shape[0]; v = 1 - (np.arange(h)[:, None] * np.ones((1, q.shape[1])) - 2) / (h - 4); r[c] = (kazari(q, ramp, rim=rim, v0=v, shadow=(0, 1)), a)
    return r


KINR = R('#8a2c4e #c24a55 #ea7a56 #f8b05c #ffdf86 #fff6cf'); AOR = R('#1c2f86 #2f5cc9 #4a94ea #86d0ff #d6f6ff #ffffff'); AKR = R('#4a0a30 #97183a #dc2f3c #ff6a52 #ffb27a #fff0c8'); MIR = R('#0c3d3f #1f8a50 #58c860 #a8ec84 #eaffcf #ffffff'); SIR = R('#7a6a9c #b0a2cc #dcd4ee #ffffff')


def kakegoe(s, size, ramp, rim='#4a1f6e', pkg='rocknroll-one', wave=0, bold=.4):
    dy = [int(round(-wave * math.sin(i * 1.3))) for i in range(len(s))]; m, _ = word(pkg, s, size, 0, dy, bold=bold); return kazari(m, ramp, rim=rim)


def daiji():
    """題字。「泡」の点は、ほんものの泡。赤い糸が字をぬう"""
    parts = [('泡', 74, 0, 4), ('ほ', 52, 72, 26), ('ど', 52, 118, 22), ('き', 52, 164, 27), ('の', 46, 210, 32), ('夜', 74, 250, 4)]; W, H = 352, 112; m = np.zeros((H, W), bool)
    for c, sz, X, Y in parts:
        g, a = glyph('rocknroll-one', c, sz, bold=.7); ys, xs = np.where(g); g = g[ys.min():ys.max() + 1, xs.min():xs.max() + 1]; y0 = 92 - g.shape[0] - (0 if sz > 60 else {'の': 2}.get(c, 0)); x0 = 14 + X
        if c == '泡':      # さんずいの点を、泡に
            from collections import deque
            lab_ = np.zeros(g.shape, int); n = 0; cen = []
            for sy, sx in zip(*np.where(g)):
                if lab_[sy, sx]: continue
                n += 1; q = deque([(sy, sx)]); lab_[sy, sx] = n; pts = []
                while q:
                    yy, xx = q.popleft(); pts.append((yy, xx))
                    for a1, b1 in ((yy + 1, xx), (yy - 1, xx), (yy, xx + 1), (yy, xx - 1)):
                        if 0 <= a1 < g.shape[0] and 0 <= b1 < g.shape[1] and g[a1, b1] and not lab_[a1, b1]: lab_[a1, b1] = n; q.append((a1, b1))
                cen.append((len(pts), n, np.mean([p[1] for p in pts]), np.mean([p[0] for p in pts])))
            small_ = sorted([k for k in cen if k[2] < g.shape[1] * .34 and k[3] < g.shape[0] * .62], key=lambda k: k[3])[:2]
            for k in small_: g = g & (lab_ != k[1])
            BUB = [(x0 + k[2], y0 + k[3]) for k in small_]
        m[y0:y0 + g.shape[0], x0:x0 + g.shape[1]] |= g
    y = np.arange(H)[:, None] * np.ones((1, W)); v = np.clip(1 - (y - 18) / 76, 0, 1); x = np.arange(W)[None, :] * np.ones((H, 1)); v = np.clip(v * .92 + .05 + .05 * np.sin(x / 13), 0, 1); im = kazari(m, R('#6d1f5a #a8325f #dd5a5e #f7935c #ffc86c #ffec9e #fffbe2'), rim='#3b1c78', v0=v, shadow=(2, 4), dit=.5)
    big = outline(im, '#8a5ad0'); im = big
    # 赤い糸：字の前とうしろを行き来する
    pts = [(2, 92, 1.5), (40, 101, 1.5), (92, 92, 1.5), (140, 101, 1.5), (196, 94, 1.5), (246, 102, 1.5), (300, 95, 1.5), (334, 84, 1.5), (344, 64, 1.5), (334, 50, 1.5), (324, 60, 1.4), (338, 72, 1.3), (350, 66, 1.0)]; d, s, t = stroke(W, H, pts, 16); q = d <= 1; back = (np.sin(t * 44) > .45) & m; e = dil(q, 1, True) & ~q & ~back; paint(im, e, '#2b0a2a'); q &= ~back; tw = np.sin(t * 420) > 0; paint(im, q, AKA[4]); paint(im, q & tw, AKA[2]); paint(im, q & (s < -.2) & ~tw, AKA[6])
    for (bx, by), c in zip(BUB, ('ao', 'aka')): b = ball2(c, True, R1=11.4); over(im, b, int(round(bx)) - 14, int(round(by)) - 14)
    b = ball2('ki', True, R1=11.4); return im


if __name__ == '__main__':
    W = blank(640, 420); W[...] = (40, 38, 84, 255); X = 4
    for k in ('itazura', 'maru', 'naname', 'nemui', 'niko', 'toji', 'hoso'): over(W, me2(k), X, 4); X += 42
    X = 4
    for k in range(5): over(W, kira(k), X, 24); over(W, kemuri(k), X + 90, 22); X += 17
    X = 230
    for k in range(6): over(W, wa(k), X, 14); X += 64
    X = 4
    for k in range(8): over(W, kakera(k), X, 48); X += 12
    for k in range(4): over(W, ha(k), X, 48); X += 14
    X = 4
    for k in ('kaiwa', 'fuki', 'fuda', 'osu', 'osu2'): over(W, mado(k), X, 64); X += 36
    over(W, shippo(), X, 64); over(W, nafuda(), X + 16, 64); X = 4
    for i in (hosi(1), hosi(0), suiji(), suiji(on=False), satou(), awa_iri(suiji(19)), awa_iri(satou()), mekazu(1), mekazu(0), yubi(0), icon('pause'), icon('sound'), icon('mute'), icon('swap'), icon('next'), icon('redo'), icon('full')): over(W, i, X, 100); X += i.shape[1] + 3
    for c in list(COL)[:5]: over(W, ito_tama(c, 0), X, 100); X += 24
    X = 420
    for c in list(COL)[:5]: over(W, kase(c), X, 84); X += 22
    over(W, hikari(32), 560, 70)
    X = 4; dg = suuji(20, KINR, rim='#3b1c78')
    for c in '0123456789+-×': over(W, dg[c][0], X, 134); X += dg[c][1]
    X = 200; dg = suuji(10, SIR, 'jersey-10')
    for c in '0123456789+-×/': over(W, dg[c][0], X, 138); X += dg[c][1]
    X = 330; dg = suuji(25, AOR, 'jersey-25', '#1c1649')
    for c in '0123456789': over(W, dg[c][0], X, 130); X += dg[c][1]
    over(W, kakegoe('まとめ落とし！', 34, KINR, wave=2), 4, 160); over(W, kakegoe('織りあがり！', 38, AOR, wave=1), 270, 156); over(W, kakegoe('はじめ！', 34, MIR), 490, 160)
    over(W, daiji(), 4, 222); over(W, kakegoe('目が ひらいた', 26, AKR, '#1c040f'), 370, 230); over(W, kakegoe('もう一回', 26, SIR), 370, 280); over(W, kakegoe('つづく', 30, KINR), 500, 280)
    save(W, 'out/tokka.png', 3)

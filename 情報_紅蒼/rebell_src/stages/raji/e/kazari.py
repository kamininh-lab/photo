# -*- coding: utf-8 -*-
"""窓、荷札、しるし、光、題字。ほのかの紙と、帝国の鉄でそろえる"""
import os as _o; _E = _o.path.dirname(_o.path.abspath(__file__)); _R = _o.path.normpath(_E + '/../../..')      # ここ（元の絵 src/・字体 ji/・途中の物 tmp/ は、手元だけ）と rebell_src
from px import *
from yuka import *
from mono import fig, disc, sen, jitensya, hako_, kami
from moji import word, kazari, glyph
K = '#0a0818'; KR = R('#4a2c20 #7a4c30 #a8744a #cc9c68 #e6c48c #f6e0b0 #fff6d8'); BN = R('#07061a #0e0e2a #171a3e #232a56 #364270 #5264a0 #8ca0d0 #dce8f8')
def hikari(r, p=1.6, lv=12): n = r * 2; x, y = grid(n, n); d = np.hypot(x - r, y - r) / r; v = np.clip(1 - d, 0, 1) ** p; q = np.floor(v * lv + bay(n, n, n=8)) / lv; im = blank(n, n); im[..., :3] = 255; im[..., 3] = np.clip(q * 255, 0, 255); return im
def kira(k):
    n = 15; im = blank(n, n); c = 7; L = (1, 3, 6, 4, 2)[k]; W_ = (0, 1, 2, 1, 0)[k]
    for i in range(-L, L + 1): a = 255 if abs(i) < L * .7 else 170; im[c, c + i] = (255, 255, 255, a); im[c + i, c] = (255, 255, 255, a)
    for i in range(-W_, W_ + 1): im[c + i, c + i] = (255, 255, 255, 220); im[c + i, c - i] = (255, 255, 255, 220)
    return im
def kemuri(k):
    n = 22; im = blank(n, n); r = np.random.RandomState(5); x, y = grid(n, n); m = np.zeros((n, n), bool); t = k / 4
    for i in range(6): a = i * 1.05 + .4; q = 3 + 6 * t; rr = (3.6 - 2.6 * t) * (.7 + .6 * r.rand()); m |= np.hypot(x - 11 - math.cos(a) * q, y - 11 - math.sin(a) * q * .7) < rr
    shade(im, m, np.clip(.75 - .05 * (y - 8), .3, .98), R('#7a6050 #a88a68 #ceb48a #f6ecdc'), .5); return im
def onpu(k):
    """もどった音。音符 3 つ"""
    im = blank(13, 16); c = ('#ffce48', '#6ad0ff', '#ff7a9a')[k]; x, y = grid(13, 16)
    if k < 2: m = (((x - 4.5) / 3.4) ** 2 + ((y - 12) / 2.6) ** 2 < 1) | ((np.abs(x - 7.3) < .8) & (y > 2) & (y < 12)) | ((x > 7) & (x < 11.5 - (y - 2) * .1) & (np.abs(y - 3.2 - (x - 7) * .8) < 1.3))
    else: m = (((x - 3.5) / 2.6) ** 2 + ((y - 12.5) / 2) ** 2 < 1) | (((x - 9.5) / 2.6) ** 2 + ((y - 11.5) / 2) ** 2 < 1) | ((np.abs(x - 5.5) < .7) & (y > 3) & (y < 12.5)) | ((np.abs(x - 11.5) < .7) & (y > 2) & (y < 11.5)) | ((x > 5) & (x < 12) & (np.abs(y - 3.6 + (x - 5) * .15) < 1.3))
    paint(im, m, c); return outline(im, K)
def mado(kind):
    n = 32; im = blank(n, n); x, y = grid(n, n); xi, yi = x.astype(int), y.astype(int); cx, cy = np.minimum(x, n - x), np.minimum(y, n - y); e = np.minimum(cx, cy)
    if kind == 'kami':          # ほのかの紙
        m = ~((cx < 2) & (cy < 2)); paint(im, m, K); q = m & (e > 1); paint(im, q, KR[5]); paint(im, q & ((y < 2) | (x < 2)), KR[6]); paint(im, q & (y > n - 3), KR[3]); paint(im, q & (x > n - 2.1), KR[4]); paint(im, q & (e > 3) & (e < 4) & ((xi + yi) % 4 < 2), KR[3]); return im
    if kind == 'ban':           # 鉄の板
        m = ~((cx < 3) & (cy < 3) & (cx + cy < 4)); paint(im, m, K); q = m & (e > 1); paint(im, q, TETU[3]); paint(im, q & (y < 2), TETU[6]); paint(im, m & (e > 3), K); paint(im, m & (e > 4), '#12142e'); paint(im, (np.hypot(cx - 2.5, cy - 2.5) < 1), TETU[6]); return im
    on = kind == 'osu2'; P = R('#5c1024 #8c1c34 #c43444 #ec5c58 #ff9a84 #ffd8b8') if on else KR[:6]; m = ~((cx < 2) & (cy < 2)); paint(im, m, K); shade(im, m & (e > 1), np.clip(.86 - .4 * (y / n), .05, .95), P, 0); paint(im, m & (e > 1) & (y < 2), '#fff6d8'); paint(im, m & (y > n - 5) & (e > 1), P[1]); paint(im, m & (y > n - 5) & (y < n - 4) & (e > 1), P[2]); return im
def nihuda(P):
    """名前の荷札。左に穴とひも"""
    w, h = 78, 18; im = blank(w, h); x, y = grid(w, h); m = (x > 0) & (x + np.maximum(0, 4 - np.minimum(y, h - y)) * 0 > np.maximum(0, np.abs(y - 9) - 4) * 1.3 + .5) & (x < w); paint(im, m, K); q = (x > np.maximum(0, np.abs(y - 9) - 4) * 1.3 + 1.8) & (x < w - 1) & (y > 1) & (y < h - 1); shade(im, q, np.clip(.72 - .022 * y, 0, 1), P[:5], .2); paint(im, q & (y < 2), P[-1]); r = np.hypot(x - 7, y - 9); paint(im, r < 3.2, KR[5]); paint(im, r < 1.9, K); return im
def hosi(on, n=25):
    im = blank(n, n); c = n / 2; pts = []; r = n * .46
    for i in range(10): a = -math.pi / 2 + i * math.pi / 5; q = r if i % 2 == 0 else r * .52; pts.append((c + math.cos(a) * q, c + .8 + math.sin(a) * q))
    m = poly(n, n, pts); x, y = grid(n, n)
    if on: shade(im, m, np.clip(.86 - .62 * (y / n) - .16 * (x > c), .05, .98), KIN[1:], .3); u = m & ~np.roll(m, 1, 0); paint(im, u, '#ffffff')
    else: shade(im, m, np.clip(.5 - .3 * y / n, 0, 1), BN[1:4], .3); paint(im, m & ~np.roll(m, 1, 0), BN[4])
    return outline(im, K)
ICON = {
 'pause': ["...........", ".###...###.", ".###...###.", ".###...###.", ".###...###.", ".###...###.", ".###...###.", ".###...###.", ".###...###.", ".###...###.", "..........."],
 'modoru': ["...#.......", "..##.......", ".########..", "..##....##.", "...#.....#.", ".........#.", ".........#.", "........##.", "...#####...", "...........", "..........."],
 'nao': ["...####.#..", "..#...###..", ".#.....##..", ".#....###..", ".#.........", ".#.......#.", ".#.......#.", "..#.....#..", "...#####...", "...........", "..........."],
 'hint': ["...#####...", "..#.....#..", ".#..###..#.", ".#.#...#.#.", ".#.....#.#.", "..#...#.#..", "...#.#.#...", "...#####...", "...#####...", "....###....", "..........."],
 'kae': ["...#.......", "..##.......", ".########..", "..##....#..", "...#.......", ".......#...", "..#....##..", "..########.", ".......##..", ".......#...", "..........."],
 'hidari': [".......#...", "......##...", ".....###...", "....####...", "...#####...", "..######...", "...#####...", "....####...", ".....###...", "......##...", ".......#..."],
 'oto': ["....#......", "...##...#..", "..###.#..#.", "#####..#.#.", "#####..#.#.", "#####..#.#.", "..###.#..#.", "...##...#..", "....#......", "...........", "..........."],
 'neko': [".#.......#.", ".##.....##.", ".#########.", ".#########.", ".##.###.##.", ".#########.", ".###.#.###.", "..#######..", "...#####...", "...........", "..........."],
 'hako': [".#########.", ".#.......#.", ".#########.", ".##.....##.", ".#.#...#.#.", ".#..#.#..#.", ".#..#.#..#.", ".#.#...#.#.", ".#########.", "...........", "..........."],
}
def icon(k, c=K, r=0):
    m = np.array([[ch == '#' for ch in l] for l in ICON[k]]); m = np.rot90(m, r) if r else m; im = blank(13, 13); q = np.zeros((13, 13), bool); q[1:12, 1:12] = m; paint(im, q, c); return im
def yubi():
    """手がかりの指"""
    L = ["....##......", "...#..#.....", "...#..#.....", "...#..#.....", "...#..###...", "...#..#..##.", ".###..#..#.#", "#..#.......#", "#..........#", ".#.........#", "..#.......#.", "..#.......#.", "...########."]; h, w = len(L), 12; im = blank(w, h); l = np.array([[c == '#' for c in r] for r in L]); f = np.zeros((h, w), bool)
    for j in range(h): xs = np.where(l[j])[0]; f[j, xs.min():xs.max() + 1] = True
    paint(im, f, '#ffffff'); paint(im, l, K); return im
def ya(d, P):
    """向きの矢印（床の上）"""
    n = 21; x, y = grid(n, n); pts = [(10.5, 2), (19, 11), (14, 11), (14, 19), (7, 19), (7, 11), (2, 11)]; im = blank(n, n); m = poly(n, n, pts); shade(im, m, np.clip(.95 - .04 * y, .1, .95), P, .1); im = outline(im, K); return np.rot90(im, -d).copy()
def tukami():
    """蒼がつかんでいる しるし（荷の左がわにあたる形。まわして使う）"""
    im = blank(10, 24); x, y = grid(10, 24)
    for cy in (6, 18): m = ((x - 5) / 4) ** 2 + ((y - cy) / 4) ** 2 < 1; paint(im, m, '#6ad0ff'); paint(im, m & (y < cy - 1), '#dff8ff')
    return outline(im, K)
NO_ = R('#2c1438 #4a1c4c #8c2c54 #d84c48 #f58058 #ffc078 #fff0c0')
def daiji(tate=False):
    """題字「おかえりの倉庫」"""
    AK = R('#8c1c34 #c43444 #ec5c58 #ff9a84 #ffd8b8 #fff6e8'); KO_ = R('#14406a #1f6a94 #35a0b8 #6ad0d0 #b2f0e4 #effffa'); TE = R('#8a5a20 #c67c17 #f2ac2c #ffd243 #ffe97c #fffbd0'); G = [('お', 56, AK), ('か', 56, AK), ('え', 56, AK), ('り', 52, AK), ('の', 42, TE), ('倉', 74, KO_), ('庫', 74, KO_)]; rows = [G[:4], G[4:]] if tate else [G]; W = 250 if tate else 420; H = 176 if tate else 104; im = blank(W, H)
    for r, row in enumerate(rows):
        parts = []; X = 0
        for i, (c, s, P) in enumerate(row): g, a = glyph('potta-one', c, s, bold=.6); ys, xs = np.where(g); g = g[ys.min():ys.max() + 1, xs.min():xs.max() + 1]; parts.append((g, X, P, s)); X += g.shape[1] + (5 if s > 60 else 4)
        x0 = (W - X) // 2; base = (80 if not tate else 74 + r * 88) + 4
        for i, (g, X, P, s) in enumerate(parts): m = np.zeros((H, W), bool); off = [0, -3, 1, -2, 2, 0, 0][i + (4 if r else 0)]; y0 = base - g.shape[0] + off - (4 if s == 52 else 0); m[y0:y0 + g.shape[0], x0 + X:x0 + X + g.shape[1]] = g; x, y = grid(W, H); v = np.clip(1 - (y - y0) / g.shape[0], 0, .99); over(im, kazari(m, P, rim='#2a1440', v0=v, shadow=(2, 4), dit=.5), 0, 0)
    return im
def kakegoe(s, size, P, rim='#2a1440'): m, _ = word('potta-one', s, size, 1, [int(round(-2 * math.sin(i * 1.3))) for i in range(len(s))], bold=.4); return kazari(m, P, rim=rim)
if __name__ == '__main__':
    b = blank(660, 420); b[...] = (60, 44, 60, 255); X = 4
    for k in ('kami', 'ban', 'osu', 'osu2'): over(b, mado(k), X, 4); X += 36
    over(b, nihuda(R('#5c1024 #8c1c34 #c43444 #ec5c58 #ff9a84')), X, 4); over(b, nihuda(R('#14204c #22387c #3454b0 #5c84dc #a4c8ff')), X, 24); X += 84; over(b, hosi(1), X, 4); over(b, hosi(0), X + 28, 4); X += 60
    for k in ICON: over(b, icon(k, '#ffffff'), X, 4); X += 15
    over(b, yubi(), X, 4); X += 16
    for d in range(4): over(b, ya(d, AKA[2:]), X, 4); X += 22
    over(b, tukami(), X, 4); [over(b, onpu(i), 400 + i * 16, 30) for i in range(3)]
    over(b, daiji(), 4, 60); over(b, daiji(True), 410, 60); over(b, kakegoe('おかえり！', 40, NO_), 4, 200); save(b, _E + '/tmp/o/kz.png', 2)

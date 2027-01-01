# -*- coding: utf-8 -*-
"""窓、札、しるし、光、数字、掛け声、題字。藍染めの布と、ハイビスカスの色でそろえる"""
import os as _o; _E = _o.path.dirname(_o.path.abspath(__file__)); _R = _o.path.normpath(_E + '/../../..')      # ここ（元の絵 src/・字体 ji/・途中の物 tmp/ は、手元だけ）と rebell_src
from px import *
from moji import word, kazari, glyph, font
from mono import SIN, KI, LINE
from hana import hana
AWO = R('#050a22 #0a1434 #10204a #183264 #24508a #3a7cb0 #66b0d0 #a4e0e8 #e6fcfa'); SAN = R('#4a1030 #7e1c40 #b83450 #e65a60 #ff8a78 #ffb8a0 #ffe4d4')


def hikari(r, p=1.6, lv=12):
    n = r * 2; x, y = grid(n, n); d = np.hypot(x - r, y - r) / r; v = np.clip(1 - d, 0, 1) ** p; q = np.floor(v * lv + bay(n, n, n=8)) / lv; im = blank(n, n); im[..., :3] = 255; im[..., 3] = np.clip(q * 255, 0, 255); return im
def kira(k):
    n = 15; im = blank(n, n); c = 7; L = (1, 3, 6, 4, 2)[k]; W = (0, 1, 2, 1, 0)[k]
    for i in range(-L, L + 1): a = 255 if abs(i) < L * .7 else 170; im[c, c + i] = (255, 255, 255, a); im[c + i, c] = (255, 255, 255, a)
    for i in range(-W, W + 1): im[c + i, c + i] = (255, 255, 255, 220); im[c + i, c - i] = (255, 255, 255, 220)
    return im
def wa(k):
    n = 64; x, y = grid(n, n); r = np.hypot(x - 32, y - 32); R0 = (9, 15, 20, 24, 27, 29)[k]; w = (5, 4.4, 3.4, 2.4, 1.5, .9)[k]; m = np.abs(r - R0) < w / 2; im = blank(n, n); a = np.arctan2(y - 32, x - 32); m &= (k < 3) | (np.sin(a * 9 + k) > (-.6, -.3, .2)[max(0, k - 3)]); paint(im, m, '#ffffff'); return im
def kemuri(k):
    n = 22; im = blank(n, n); r = np.random.RandomState(5); x, y = grid(n, n); m = np.zeros((n, n), bool); t = k / 4
    for i in range(6): a = i * 1.05 + .4; q = 3 + 6 * t; rr = (3.6 - 2.6 * t) * (.7 + .6 * r.rand()); m |= np.hypot(x - 11 - math.cos(a) * q, y - 11 - math.sin(a) * q * .7) < rr
    v = .75 - .05 * (y - 8); shade(im, m, np.clip(v, .3, .98), R('#5a6a9c #8a9ac4 #c4d4ea #ffffff'), .5); return im
def hanabira(k):
    """ハイビスカスの花びら 4 こま"""
    im = blank(11, 11); x, y = grid(11, 11); a = k * .8 + .3; dx, dy = x - 5.5, y - 5.5; u = dx * np.cos(a) + dy * np.sin(a); s = -dx * np.sin(a) + dy * np.cos(a); m = (u / 4.4) ** 2 + (s / (3.0, 1.9, 1.1, 2.3)[k]) ** 2 < 1; shade(im, m, np.clip(.5 + .08 * u - .08 * s, .1, .95), SAN, .2); return im


def mado(kind):
    n = 32; im = blank(n, n); x, y = grid(n, n); xi, yi = x.astype(int), y.astype(int); e = np.minimum(np.minimum(x, n - x), np.minimum(y, n - y)); cx, cy = np.minimum(x, n - x), np.minimum(y, n - y); corner = (cx < 5) & (cy < 5) & (np.hypot(5 - cx, 5 - cy) > 5); m = ~corner; r = np.where((cx < 5) & (cy < 5), 5 - np.hypot(5 - cx, 5 - cy), e)
    if kind in ('kaiwa', 'ban'):
        paint(im, m, LINE); q = m & (r > 1); paint(im, q, AWO[4]); paint(im, q & (y < n * .5), AWO[5]); paint(im, q & (y < 2.4), AWO[7]); paint(im, q & (r > 1.6) & ((xi + yi) % 8 < 2), '#f4fbff'); paint(im, q & (r > 1.6) & ((xi - yi) % 8 == 5), SAN[3]); paint(im, m & (r > 3), LINE); paint(im, m & (r > 4), AWO[1]); paint(im, m & (r > 5) & (r < 6.1), AWO[3])
    elif kind == 'fuki': paint(im, m, LINE); paint(im, m & (r > 1), '#f4fbff'); paint(im, m & (r > 1) & (y > n - 3), '#a8c4de'); paint(im, m & (r > 1) & (x > n - 2.2), '#c8dcee')
    else:
        on = kind == 'osu2'; P = SAN if on else AWO[2:8]; paint(im, m, LINE); v = .80 - .55 * (y / n); shade(im, m & (r > 1), np.clip(v, .05, .95), P, .4); paint(im, m & (r > 1) & (r < 2) & (y < 5), P[-1]); paint(im, m & (y > n - 5) & (r > 1), P[0]); paint(im, m & (y > n - 5) & (y < n - 4) & (r > 1), P[1]); w = m & (r > 3) & (r < 4) & (y < n - 6); paint(im, w & ((xi + yi) % 3 == 0), P[-2])
    return im
def nafuda(w=74, h=18, P=SAN):
    im = blank(w, h); x, y = grid(w, h); c = np.minimum(x, w - x); d = np.abs(y - h / 2); m = c > 1.2 * np.maximum(0, d - h / 2 + 4); paint(im, m, LINE); q = (c > 1 + 1.2 * np.maximum(0, d - h / 2 + 5)) & (y > 1) & (y < h - 1); shade(im, q, np.clip(.60 - .4 * y / h, 0, 1), P[:6], .4); paint(im, q & (y < 2), P[-1]); return im
def hosi(on, n=25):
    im = blank(n, n); c = n / 2; pts = []; r = n * .46
    for i in range(10): a = -math.pi / 2 + i * math.pi / 5; q = r if i % 2 == 0 else r * .52; pts.append((c + math.cos(a) * q, c + .8 + math.sin(a) * q))
    m = poly(n, n, pts); x, y = grid(n, n)
    if on: shade(im, m, np.clip(.86 - .62 * (y / n) - .16 * (x > c), .05, .98), KI[1:], .3); u = m & ~np.roll(m, 1, 0); paint(im, u, '#ffffff')
    else: shade(im, m, np.clip(.6 - .3 * y / n, 0, 1), AWO[3:6], .3); paint(im, m & ~np.roll(m, 1, 0), AWO[6])
    return outline(im, LINE)
ICON = {
 'okawari': ['...####.#..', '..#...###..', '.#.....##..', '.#....###..', '.#.........', '.#.......#.', '.#.......#.', '..#.....#..', '...#####...', '...........', '...........'],
 'kaeru': ['..#........', '.##........', '#########..', '.##........', '..#.....#..', '........##.', '..#########', '........##.', '........#..', '...........', '...........'],
 'pause': ["...........", ".###...###.", ".###...###.", ".###...###.", ".###...###.", ".###...###.", ".###...###.", ".###...###.", ".###...###.", ".###...###.", "..........."],
 'next': ["#....#.....", "##...##....", "###..###...", "####.####..", "#########..", "####.####..", "###..###...", "##...##....", "#....#.....", "...........", "..........."],
 'modoru': ["...#.......", "..##.......", ".########..", "..##....##.", "...#.....#.", ".........#.", ".........#.", "........##.", "...#####...", "...........", "..........."],
 'nao': ["...####.#..", "..#...###..", ".#.....##..", ".#....###..", ".#.........", ".#.......#.", ".#.......#.", "..#.....#..", "...#####...", "...........", "..........."],
 'te': ["....###....", "...#####...", "..#######..", "..###.###..", "..#######..", "...#####...", "....###....", "....###....", "...........", "....###....", "..........."],
 'ie': [".....#.....", "....###....", "...#####...", "..#######..", ".#########.", "..#######..", "..##...##..", "..##...##..", "..##...##..", "...........", "..........."],
 'kame': ["...........", "....###....", "..#######..", ".##.###.##.", ".#########.", "##.#####.##", "###########", ".#.#...#.#.", "...........", "...........", "..........."],
 'sio': ["...........", "...###.....", "..##.##....", ".##...#....", ".#.........", "##......##.", "#.......###", "##.....####", "###########", "###########", "..........."],
 'cam': ["...........", "...####....", ".#########.", ".###...###.", ".##.###.##.", ".#.##.##.#.", ".##.###.##.", ".###...###.", ".#########.", "...........", "..........."],
 'ken': [".....#.....", "...##.##...", ".##.....##.", ".#...#...#.", ".#..#.#..#.", ".#.#...#.#.", ".#..#.#..#.", ".#...#...#.", ".##.....##.", "...##.##...", ".....#....."],
 'hyo': ["..#######..", "...#...#...", "...#...#...", "....###....", ".....#.....", "....#.#....", "...#.#.#...", "...#####...", "..#######..", "...........", "..........."],
}
def icon(k, c='#f4fbff'):
    im = blank(13, 13); m = np.zeros((13, 13), bool); m[1:12, 1:12] = np.array([[ch == '#' for ch in l] for l in ICON[k]]); paint(im, dil(m, 1, True) & ~m, LINE); paint(im, m, c); return im
def yajirusi(w=26, h=15, P=SAN):
    """入れかえの、左右の矢印"""
    im = blank(w, h); m = poly(w, h, [(1, 7.5), (8, 1), (8, 5), (18, 5), (18, 1), (25, 7.5), (18, 14), (18, 10), (8, 10), (8, 14)]); x, y = grid(w, h); shade(im, m, np.clip(.85 - .05 * y, .1, .95), P, .2); return outline(im, LINE)
def key(s):
    """キーの札"""
    im = blank(17, 17); x, y = grid(17, 17); c = (np.minimum(x, 17 - x) < 1.5) & (np.minimum(y, 17 - y) < 1.5); m = ~c; paint(im, m, LINE); q = m & (x > 1) & (x < 16) & (y > 1) & (y < 16); paint(im, q, SIN[2]); paint(im, q & (y < 13), SIN[5]); G = {'hidari': [(4, 7.5), (9, 3), (9, 6), (13, 6), (13, 9), (9, 9), (9, 12)], 'migi': [(13, 7.5), (8, 3), (8, 6), (4, 6), (4, 9), (8, 9), (8, 12)], 'ue': [(8.5, 3), (13, 8), (10, 8), (10, 12), (7, 12), (7, 8), (4, 8)], 'sita': [(8.5, 12), (4, 7), (7, 7), (7, 3), (10, 3), (10, 7), (13, 7)]}
    if s in G: paint(im, poly(17, 17, G[s]), '#1a3a70')
    else: g, a = glyph('jersey-15', s, 15, k=1); ys, xs = np.where(g); g = g[ys.min():ys.max() + 1, xs.min():xs.max() + 1]; oy, ox = 7 - g.shape[0] // 2, 8 - g.shape[1] // 2; z = np.zeros((17, 17), bool); z[oy:oy + g.shape[0], ox:ox + g.shape[1]] = g; paint(im, z, '#1a3a70')
    return im


def suuji(size, ramp, pkg='jersey-20', rim=None, chars='0123456789+-×/%'):
    o = {}
    for c in chars:
        try: m, a = glyph(pkg, c, size, k=1, th=.5)
        except KeyError: m, a = glyph('jersey-20', 'x' if c == '×' else c, size, k=1)
        ys, xs = np.where(m); top = size // 2; b = m[top - 1:top + size + 3, size // 2 - 1:size // 2 + int(math.ceil(a)) + 2]; q = np.zeros((b.shape[0] + 4, b.shape[1] + 4), bool); q[2:-2, 2:-2] = b; o[c] = (q, int(round(a)))
    ys = np.where(np.any([v[0].any(1) for v in o.values()], axis=0))[0]; y0, y1 = ys.min() - 2, ys.max() + 4; r = {}
    for c, (q, a) in o.items(): q = q[max(0, y0):y1]; h = q.shape[0]; v = 1 - (np.arange(h)[:, None] * np.ones((1, q.shape[1])) - 2) / (h - 4); r[c] = (kazari(q, ramp, rim=rim, v0=v, shadow=(0, 1)), a)
    return r
TUR = R('#8a4a1c #c67c17 #f2ac2c #ffd243 #ffe97c #fffbd0'); AOR = R('#123a7a #2a6ac6 #4aa2ea #86d8f8 #d4f8fa #ffffff'); SNR = R('#7e1c40 #c83a52 #f06a64 #ffa084 #ffd4b4 #fff8e8'); MIR = R('#0c3f4a #14808a #2abaa4 #78e8c4 #ccfcec #ffffff'); SIR = R('#5a7aac #9ab8da #d4e8f6 #ffffff'); TTR = R('#2a3048 #4a5470 #7c88a4 #b4c0d0 #e6eef4 #ffffff')
def kakegoe(s, size, ramp, rim='#14285a', wave=0, bold=.4):
    dy = [int(round(-wave * math.sin(i * 1.3))) for i in range(len(s))]; m, _ = word('yusei-magic', s, size, 1, dy, bold=bold + .5); return kazari(m, ramp, rim=rim)


def daiji():
    """題字「潮待ちの入り江」。上は夜の水、下は夜明けの色。字の下を、潮の線が二本、行きかう"""
    P = R('#0c3a7a #1c70b4 #38b0d8 #84e4ec #d8fcf8 #ffffff'); Q = R('#b4486c #ec7c7c #ffb48c #ffe0a8 #fff6d8 #ffffff'); W, H = 408, 112; im = blank(W, H); x, y = grid(W, H)
    X = 4
    for c, sz, dy in (('潮', 84, 2), ('待', 56, 6), ('ち', 46, 4), ('の', 40, 6), ('入', 58, 2), ('り', 44, 6), ('江', 66, 0)):
        g, a = glyph('yusei-magic', c, sz, bold=.2 if c == '潮' else 1.4, th=.56 if c == '潮' else .5); ys, xs = np.where(g); g = g[ys.min():ys.max() + 1, xs.min():xs.max() + 1]; m = np.zeros((H, W), bool); y0 = 84 - g.shape[0] + dy - 4; y0 = max(4, y0); m[y0:y0 + g.shape[0], X:X + g.shape[1]] = g; v = np.clip(1 - (y - y0) / g.shape[0], 0, .99); over(im, kazari(m, P if c in '潮待ち' else Q if c in '入り江' else R('#5a6ab0 #8c9cdc #c0d0f8 #ffffff'), rim='#0c1448', v0=v, shadow=(2, 4), dit=.5), 0, 0); X += g.shape[1] + 5
    for C, ya, k in ((R('#0c3a7a #2c9cd0 #9cf0f4'), 96, 1), (R('#a03c6c #f48c88 #ffe0b0'), 104, -1)):
        P_ = [(6 + i * 33, ya + 3.2 * math.sin(i * 1.05) * k, .5 + 1.7 * math.sin(math.pi * (i + .3) / 12.6)) for i in range(13)]; b = blank(W, H); d, s, _ = stroke(W, H, P_, 14); m = d < 1; shade(b, m, np.clip(.6 - .4 * s, .02, .98), C, .2); over(im, outline(b, '#070a24'), 0, 0)
    return im


if __name__ == '__main__': save(daiji(), _E + '/tmp/o/daiji.png', 2)

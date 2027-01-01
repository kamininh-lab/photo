# -*- coding: utf-8 -*-
"""志布志の浜。上から見た戦いの場（1600×1120）と、横から見た会話の場（空は Unity の側で塗る）"""
import os as _o; _E = _o.path.dirname(_o.path.abspath(__file__)); _R = _o.path.normpath(_E + '/../../..')      # ここ（元の絵 src/・字体 ji/・途中の物 tmp/ は、手元だけ）と rebell_src
from px import *
SUNA = R('#3c3a5e #4e4a70 #615c82 #767096 #8d87aa #a69fbd #bdb6cd'); NURE = R('#2a2c54 #343864 #404674 #505888'); MATU = R('#070a1a #0c1428 #132238 #1b344a #28505e #3c7272'); MIKI = R('#140f22 #241a34 #3a2a46 #58425c')


def suna():
    W, H = 1600, 1120; im = blank(W, H); x, y = grid(W, H); n = fbm(W, H, 190, 5, 3); k = fbm(W, H, 26, 3, 8); rip = np.sin(y * .34 + 5.5 * noise(W, H, 90, 40, 12) * 3 + x * .015) * .5 + .5; hiro = noise(W, H, 210, 120, 40)
    v = .40 + .30 * (n - .5) + .16 * (k - .5) + .11 * (rip - .5) * ss(.42, .62, hiro); v += .05 * ss(300, 800, y); v -= .20 * ss(215, 170, y); shade(im, np.ones((H, W), bool), np.clip(v, .03, .93), SUNA, .85, n=8)
    nu = ss(805, 900, y + 26 * (noise(W, 1, 120, 1, 5) - .5)); m = nu > bay(W, H, n=8); shade(im, m, np.clip(.62 - .3 * (y - 800) / 200 + .4 * (n - .5), .05, .95), NURE, .7, n=8)
    rs = np.random.RandomState(11)
    def oku(a, X, Y): over(im, a, int(X), int(Y))
    for i in range(900): X, Y = rs.randint(0, W), rs.randint(210, 1000); c = SUNA[rs.choice([1, 2, 6])]; im[Y, X, :3] = c; im[Y, min(W - 1, X + 1), :3] = c
    for i in range(240):      # 足もとの小さなくぼみ（上が暗く、下が明るい）
        X, Y = rs.randint(6, W - 16), rs.randint(230, 870); w = rs.randint(4, 9); im[Y, X:X + w, :3] = SUNA[1]; im[Y + 1, X + 1:X + w - 1, :3] = SUNA[2]; im[Y + 2, X:X + w, :3] = SUNA[5]
    for i in range(80):      # 貝
        a = blank(9, 8); gx, gy = grid(9, 8); q = (np.hypot((gx - 4.5), (gy - 7) * 1.05) < 5) & (gy < 7.4); shade(a, q, np.clip(.9 - .09 * gy, 0, .99), (R('#7a5a88 #b48ab0 #e8c8dc #fff0f4') if i % 3 else R('#5a6a98 #8aa4c8 #c0dcec #f4fcff')), .2); a[q & ((gx - 4.5 + 9).astype(int) % 2 == 0) & (gy > 2), :3] = hx('#9a7aa4' if i % 3 else '#7a94bc'); a = outline(a, '#322e52'); oku(a, rs.randint(10, W - 20), rs.randint(420, 860))
    for i in range(26):      # 石
        r = rs.randint(4, 10); a = blank(r * 3, r * 2 + 4); gx, gy = grid(r * 3, r * 2 + 4); q = ((gx - r * 1.5) / r / 1.2) ** 2 + ((gy - r) / r / .8) ** 2 < 1; shade(a, q, np.clip(.85 - .5 * gy / r / 1.6 - .1 * (gx - r) / r, .02, .96), R('#1c1c38 #2e3054 #464a74 #687098 #98a2c0'), .4); a = outline(a, '#14142c'); X, Y = rs.randint(10, W - 30), rs.randint(240, 830); im[Y + int(r * 1.7):Y + int(r * 1.7) + 3, X + 2:X + r * 3 - 1, :3] = SUNA[1]; oku(a, X, Y)
    for i in range(14):      # 流れ木
        L = rs.randint(26, 60); a = blank(70, 22); d, s, t = stroke(70, 22, [(4, 12 + rs.randint(-3, 4), 2), (L * .5, 11, 3), (L, 12 + rs.randint(-4, 5), 1.4)], 10); shade(a, d < 1, np.clip(.55 - .4 * s, .02, .98), R('#2a2038 #4a3c52 #766478 #a8969e'), .4); oku(outline(a, '#1a1430'), rs.randint(10, W - 80), rs.randint(560, 850))
    for i in range(60):      # 浜の草（グンバイヒルガオ）
        X, Y = rs.randint(0, W), int(205 + abs(rs.normal(0, 46)));
        for j in range(rs.randint(5, 12)): gx, gy = X + rs.randint(-20, 21), Y + rs.randint(-7, 8); a = blank(8, 7); u, z = grid(8, 7); q = (np.hypot(u - 2.6, z - 3) < 2.2) | (np.hypot(u - 5.4, z - 3) < 2.2); shade(a, q, np.clip(.8 - .12 * z, 0, .99), R('#14283a #1e4450 #346a64 #5c9884'), .4); oku(outline(a, '#0c1830'), gx, gy)
        if i % 4 == 0: a = blank(9, 9); u, z = grid(9, 9); paint(a, np.hypot(u - 4.5, z - 4.5) < 3.6, '#c878b8'); paint(a, np.hypot(u - 4.5, z - 4.5) < 1.6, '#ffe4f4'); oku(a, X, Y)
    for i in range(150):      # 松林。奥から手前へ
        pass
    L = sorted([(rs.randint(-40, W), rs.randint(24, 176)) for _ in range(210)], key=lambda p: p[1])
    dk = np.zeros((H, W), bool); dk[:150] = True; e = 150 + 24 * noise(W, 1, 60, 1, 9); dk |= y < e; shade(im, dk, np.clip(.2 + .3 * (k - .4), .02, .6), MATU, .8)
    for X, Y in L: m = matu(rs.randint(0, 6)); oku(m, X - m.shape[1] // 2, Y - m.shape[0] + 8)
    return im


_m = {}
def matu(s):
    """松ひとつ。曲がった幹と、段になった葉"""
    if s in _m: return _m[s]
    rs = np.random.RandomState(70 + s); w, h = 96, 108; im = blank(w, h); b = rs.uniform(-10, 10); d, q, t = stroke(w, h, [(48, 106, 4.6), (48 + b, 78, 3.6), (48 - b * .6, 50, 2.8), (48 + b * .5, 24, 1.6)], 12); shade(im, d < 1, np.clip(.5 - .4 * q, .02, .95), MIKI, .5); x, y = grid(w, h)
    for i in range(7):
        k = i / 6; cy = 72 - k * 56; r = (30 - k * 15) * rs.uniform(.8, 1.1); cx = 48 + (rs.uniform(-15, 15)) * (1 - k * .6); m = ((x - cx) / r) ** 2 + ((y - cy) / (r * .36)) ** 2 < 1 + .5 * (noise(w, h, 5, 4, s * 9 + i) - .5); m &= y < cy + r * .24 + 2 * noise(w, h, 3, 3, i + s); o = dil(m) & ~m; paint(im, o, '#050716'); v = .52 - .03 * (y - cy) + .5 * (noise(w, h, 4, 3, s * 5 + i) - .5); shade(im, m, np.clip(v, .05, .96), MATU, .6); up = m & ~np.roll(m, 1, 0); im[up, :3] = hx('#5a9aa8')
    _m[s] = im; return im


def umi(k=0):
    """上から見た海。横につながる、512×300"""
    w, h = 512, 300; im = blank(w, h); x, y = grid(w, h); a = 2 * math.pi / w; n = fbm(w, h, 64, 4, 21, wrap=True, cy=26); v = .78 - .55 * ss(0, 170, y) + .34 * (n - .5); g = np.sin(y * .42 + 2.2 * np.sin(x * a * 3 + y * .05) + n * 9); v += .07 * (g > .72); shade(im, np.ones((h, w), bool), np.clip(v, .03, .97), R('#0a1236 #101c4a #182c62 #22427e #2f5c9a #4482b8'), .7, n=8); q = (g > .93) & (noise(w, h, 22, 9, 5, True) > .56); im[q, :3] = hx('#6ab0dc'); return im
def awa(f):
    """波うちぎわの泡。8 こま、横 64"""
    w, h = 64, 22; im = blank(w, h); x, y = grid(w, h); a = 2 * math.pi / w; e = 8 + 1.6 * np.sin(x * a * 2 + f * .785) + 1.2 * np.sin(x * a * 5 - f * .785); m = (y > e) & (y < e + 3.2); paint(im, m, '#dcecff'); paint(im, (y > e + 3.2) & (y < e + 5) & (((x + f * 2).astype(int) * 7 + y.astype(int) * 3) % 11 < 6), '#a4c8ec'); u = (y > e + 7) & (y < e + 15); z = np.abs(np.sin(x * a * 3 + y * .9 + f * .4)) ; paint(im, u & (z > .955), '#7cb0dc'); paint(im, (y < e) & (y > e - 3), '#2c3264', 130); return im
def fune():
    """渡し守の舟。灯をともして、浜にあがっている（上ななめから）"""
    w, h = 132, 66; im = blank(w, h); x, y = grid(w, h); hull = poly(w, h, [(3, 24), (24, 40), (100, 40), (129, 20), (114, 56), (94, 62), (28, 62), (12, 50)]); shade(im, hull, np.clip(.9 - .022 * (y - 20) - .002 * x, .03, .95), R('#1c0f1c #3a1e26 #5e3430 #8a543c #b47c50'), .4); ku = poly(w, h, [(3, 24), (24, 30), (100, 30), (129, 20), (100, 41), (24, 41)]); shade(im, ku, np.clip(.4 - .02 * (y - 24), .02, .9), R('#120a18 #24141e #3c2428 #5a3832'), .4)
    for X in (38, 62, 86): paint(im, (np.abs(x - X) < 2.6) & (y > 29) & (y < 42), '#8a543c'); paint(im, (np.abs(x - X) < 2.6) & (y > 29) & (y < 31), '#c49060')
    paint(im, hull & (np.abs(y - 42.5 + 0) < 1), '#d49a60'); paint(im, (np.abs(x - 108) < 1.3) & (y > 2) & (y < 30), '#5e3430'); a = ((x - 108) / 6) ** 2 + ((y - 9) / 7) ** 2 < 1; shade(im, a, np.clip(1 - np.hypot(x - 108, y - 9) * .1, .05, .99), R('#b43c28 #f07c38 #ffc45c #fff4c0'), .3); paint(im, a & (y.astype(int) % 4 == 0), '#c85a30'); return outline(im, '#0c0716')


def tuki(r=46):
    """月。うさぎの見える、明るい円（色は Unity の側でかける）"""
    n = r * 2 + 4; im = blank(n, n); x, y = grid(n, n); c = n / 2; d = np.hypot(x - c, y - c); m = d < r; v = .93 - .16 * (d / r) ** 3; k = fbm(n, n, 30, 4, 77)
    for a, b, s in ((-.28, -.30, .36), (.22, -.20, .30), (.40, .10, .22), (-.10, .12, .34), (-.42, .22, .2), (.1, .48, .2)): v -= .24 * np.clip(1 - np.hypot(x - c - a * r, y - c - b * r) / (s * r), 0, 1) ** .6 * (.5 + k)
    shade(im, m, np.clip(v, .05, .98), R('#6c7498 #8a92b2 #acb4cc #ccd4e2 #e8eef4 #ffffff'), .6, n=8); return im
def hama():
    """会話の場の、手前の浜。960×132、うしろに岬の影"""
    w, h = 960, 330; im = blank(w, h); x, y = grid(w, h); e = 20 + 7 * noise(w, 1, 210, 1, 2) + 2 * noise(w, 1, 30, 1, 3); m = y > e; n = fbm(w, h, 70, 4, 6, cy=14); v = .66 - .42 * np.clip((y - 20) / 100, 0, 1) ** .9 + .34 * (n - .5); shade(im, m, np.clip(v, .03, .95), SUNA, .8, n=8); nu = m & (y < e + 11 + 6 * noise(w, 1, 50, 1, 7)); shade(im, nu, np.clip(.8 - .03 * (y - 20), .1, .95), NURE, .6); paint(im, m & (y < e + 1.6), '#dcecff'); paint(im, m & (y > e + 3) & (y < e + 4.4) & (noise(w, h, 9, 2, 4) > .55), '#8cb4dc'); rs = np.random.RandomState(5)
    for i in range(150): X, Y = rs.randint(0, w - 12), rs.randint(44, h - 4); q = rs.randint(3, 9); im[Y, X:X + q, :3] = SUNA[1]; im[Y + 1, X:X + q, :3] = SUNA[5]
    return im
def misaki():
    """水平線の、岬と枇榔島（びろうじま）の影"""
    w, h = 960, 60; im = blank(w, h); x, y = grid(w, h); t = 58 - 34 * np.clip(1 - x / 330, 0, 1) ** .8 - 9 * noise(w, 1, 34, 1, 3) * (x < 330); m = (y > t) & (x < 345); r = np.clip(1 - ((x - 640) / 62) ** 2, 0, 1) ** .5; m |= (y > 58 - 25 * r - 3 * noise(w, 1, 9, 1, 8) * (r > 0)) & (r > 0); paint(im, m, '#101638'); up = m & ~np.roll(m, 1, 0); paint(im, up, '#34508c'); rs = np.random.RandomState(8)
    for i in range(26): X = rs.randint(20, 300); Y = rs.randint(50, 57); (m[Y, X]) and im.__setitem__((Y, X), (255, 214, 130, 255))
    return im


if __name__ == '__main__':
    a = suna(); save(a, _E + '/tmp/suna.png'); b = blank(960, 420); b[...] = (28, 30, 74, 255); over(b, umi(), 0, 0); over(b, awa(0), 0, 0); over(b, awa(4), 64, 0); over(b, fune(), 540, 10); over(b, tuki(), 700, 10); over(b, misaki(), 0, 220); over(b, hama(), 0, 280); save(b, _E + '/tmp/kei.png')

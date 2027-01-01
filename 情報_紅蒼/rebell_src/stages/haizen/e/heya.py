# -*- coding: utf-8 -*-
"""食堂：床、台所の壁と台、のれん、机、かざり、入り口。朝の木の色"""
import os as _o; _E = _o.path.dirname(_o.path.abspath(__file__)); _R = _o.path.normpath(_E + '/../../..')      # ここ（元の絵 src/・字体 ji/・途中の物 tmp/ は、手元だけ）と rebell_src
from px import *
from machi import AKA, KI, MID, CHA, MIZ, MOMO, MUR, SIRO_, HAI, KURO, KON
LN = '#1a0e24'
YUKA = R('#4a2c3c #6a4048 #8a5850 #a46e58 #b98464 #cb9a74 #dcb088'); HASI = R('#2a1628 #44242e #623838 #824e40 #a0684c #be865e #dcaa78'); TSUKUE = R('#5a2c30 #824234 #a85e3e #c88050 #e0a268 #f2c288 #ffe0b0'); OKU = R('#1c1028 #2c1830 #442436 #63343a #86483c #ac6442')
def nu(im, m, v, P, d=.25, ox=0, oy=0): shade(im, m, np.clip(v, .01, .99), P, d, ox, oy)
def moku(w, h, seed, k=26):      # 木目
    x, y = grid(w, h); n = noise(w, h, 46, 5, seed, True); return n + .25 * noise(w, h, 9, 2, seed + 5, True)
def yuka():
    w, h = 192, 96; im = blank(w, h); x, y = grid(w, h); r = np.random.RandomState(4); m = np.ones((h, w), bool); v = np.zeros((h, w)); st = 12
    for j in range(h // st):
        o = r.randint(0, w); t = [(o + k * 64 + r.randint(-9, 9)) % w for k in range(3)]; t.sort(); s = (y // st == j); wood = moku(w, h, 20 + j)
        for i, a in enumerate(t): b = t[(i + 1) % 3]; q = s & ((x >= a) & (x < b) if b > a else (x >= a) | (x < b)); v[q] = .58 + r.uniform(-.055, .055) + (wood[q] - .6) * .34
        for a in t: v[s & (np.abs(x - a - .5) < .6)] = .38
    yy = y % st; v[yy < 1] = .40; nu(im, m, .5 + (v - .5) * .8, YUKA, .2); return im
def kabe():
    """台所の壁と台。幅 880、下のはしが台の下（dai + 14）。dai の線は y = 196"""
    w, h = 880, 210; D = 196; im = blank(w, h); x, y = grid(w, h); cx = w / 2; X = x - cx; al = np.ones((h, w), bool); wd = moku(w, h, 3)
    # 板かべ
    px_ = (x.astype(int) % 22); v = .44 + (wd.T[:w].T if 0 else wd - .6) * .15 + .05 * np.sin((x // 22) * 2.7); v = np.where(px_ < 1, .16, v); v = np.where(px_ == 1, v + .1, v); nu(im, al, v - .0012 * (D - y) * .6, R('#33202e #523438 #744c44 #966650 #b4825e #ceA072'.replace('A', 'a')), .3)
    # まん中は、あいた台所。奥のたなと火の明かり
    k = (np.abs(X) < 176) & (y > 84) & (y < D); g = np.exp(-((X - 60) / 120) ** 2 - ((y - 170) / 60) ** 2) * .5 + np.exp(-((X + 90) / 70) ** 2 - ((y - 160) / 50) ** 2) * .4; nu(im, k, .22 + g + (wd - .6) * .1, OKU, .5)
    r = np.random.RandomState(8)
    for ty in (122, 152):
        s = k & (np.abs(y - ty) < 2); nu(im, s, .78 + 0 * y - .2 * (y > ty), HASI); s = k & (y > ty + 2) & (y < ty + 6); im[s, :3] = (im[s, :3] * .6).astype(np.uint8); a = -166
        while a < 160:
            q = r.randint(0, 6); bw = r.randint(9, 15); bh = r.randint(10, 19); c = a + bw / 2; P = [KON, AKA, HAI, CHA, MID, MIZ][r.randint(0, 6)]; vv = .6 - .35 * (X - c) / bw - .2 * (y - ty + bh / 2) / bh
            if q < 3: m = (np.abs((X - c) / (bw / 2)) ** 3 + np.abs((y - (ty - 2 - bh / 2)) / (bh / 2)) ** 3 < 1); nu(im, dil(m) & k, .05 + 0 * x, OKU); nu(im, m, vv, P); m2 = (np.abs(X - c) < bw * .28) & (np.abs(y - (ty - bh - 2)) < 2); nu(im, m2, vv, CHA)
            elif q < 5:
                for z in range(r.randint(2, 5)): m = (np.abs(X - c) < bw / 2 - z * .4) & (np.abs(y - (ty - 3.5 - z * 3)) < 1.5); nu(im, m, vv + .1, [SIRO_, MIZ, KON][z % 3])
            else: m = (np.abs(X - c) < bw / 2) & (y < ty - 2) & (y > ty - bh); nu(im, m, vv + .1 * ((x + y) % 4 < 2), KI[:4])
            a += bw + r.randint(3, 9)
    # かまどの鍋（湯気は動かす）
    for c, rr in ((-96, 17), (66, 21)):
        m = ((X - c) / (rr + 9)) ** 2 + ((y - 190) / 26) ** 2 < 1; nu(im, m & k, .55 - .3 * (X - c) / rr, HAI[:4]); m = (np.abs(X - c) < 7) & (np.abs(y - 189) < 6); nu(im, m, .5 + .5 * np.sin(x * 2) * .3, R('#a02818 #e05a20 #ffa838 #ffe890')); m = (np.abs((X - c) / rr) ** 3 + np.abs((y - 168) / 12) ** 3 < 1) & (y > 163); nu(im, dil(m), .05 + 0 * x, KURO); nu(im, m, .55 - .35 * (X - c) / rr, KURO); m = ((X - c) / (rr + 1)) ** 2 + ((y - 163) / 4.) ** 2 < 1; nu(im, dil(m), .1 + 0 * x, KURO); nu(im, m, .7 - .2 * (X - c) / rr, CHA); nu(im, (np.abs(X - c) < 3) & (np.abs(y - 159) < 2), .6 + 0 * x, CHA)
    # 柱とはり
    for a in (-184, 176, -330, 322): m = (X >= a) & (X < a + 10); nu(im, m, .68 - .05 * (X - a) + (wd - .6) * .2, HASI); im[(np.abs(X - a + .5) < .6) | (np.abs(X - a - 10.5) < .6), :3] = hx(LN)
    for b, t in ((74, 12), (6, 9)): m = (y >= b) & (y < b + t); nu(im, m, .76 - .045 * (y - b) + (wd - .6) * .3, HASI); im[(np.abs(y - b + .5) < .6) | (np.abs(y - b - t - .5) < .6), :3] = hx(LN); m = (y > b + t + 1) & (y < b + t + 6) & ~k; im[m, :3] = (im[m, :3] * .72).astype(np.uint8)
    # 窓（左右）。朝の海が見える
    for a in (-318, 192, -430, 336):
        ww = 124 if abs(a) < 320 and a != -430 and a != 336 else 94; 
        m = (X >= a + 6) & (X < a + ww - 4) & (y >= 96) & (y < 168); t = (y - 96) / 72; nu(im, m, .98 - t * 1.25 + .06 * np.sin(X * .05), R('#ffe9a8 #ffd29a #f6ab92 #d78aa0 #a074ac #7460a4'), .8); s = m & (y > 140); nu(im, s, .35 + .5 * ((noise(w, h, 18, 2, 31) > .55)) + .1 * t, R('#4aa0b4 #6ac4c4 #a0e4d4 #f4fbd8'), .5); q = m & (y > 136 - 4 * noise(w, h, 24, 90, 12)) & (y < 141) & (X > a + 50); nu(im, q, .4 + 0 * x, R('#5c6098 #7a74a8'))
        fr = ((X >= a + 2) & (X < a + ww) & (y >= 92) & (y < 172)) & ~m | m & ((np.abs(X - a - ww / 2) < 2) | (np.abs(y - 118) < 1)); nu(im, fr, .7 + (wd - .6) * .3 - .1 * (y > 168), HASI); m = (X >= a - 1) & (X < a + ww + 3) & (y >= 170) & (y < 175); nu(im, m, .9 - .1 * (y - 170), HASI); m = (X >= a + 1) & (X < a + ww + 1) & (y >= 175) & (y < 180); im[m, :3] = (im[m, :3] * .7).astype(np.uint8)
    # 品書きの木札（字は読ませない。すじだけ）
    for side in (-1, 1):
        for i in range(5):
            a = side * (22 + i * 32) - 5; m = (X >= a) & (X < a + 11) & (y >= 22) & (y < 64); nu(im, dil(m), .02 + 0 * x, KURO); nu(im, m, .74 - .03 * (X - a) + (wd - .6) * .4, TSUKUE); rr = np.random.RandomState(50 + i + side * 7)
            for z in range(rr.randint(3, 6)): yy = 27 + z * 7; [im.__setitem__((yy + q, slice(int(cx + a + 3 + rr.randint(0, 2)), int(cx + a + 7 + rr.randint(0, 2))), slice(0, 3)), hx('#3a1c28')) for q in (0, 2, 4)]
    # 台
    m = y >= D - 13; nu(im, m, .80 + (wd - .6) * .4 - .012 * (y - D + 13), TSUKUE); im[int(D - 14), :, :3] = hx(LN); im[int(D - 13), :, :3] = TSUKUE[6]; m = y >= D + 2; px2 = x.astype(int) % 31; nu(im, m, np.where(px2 < 1, .1, .46 + .06 * np.sin(x // 31 * 1.9) + (wd - .6) * .3 - .012 * (y - D)), HASI, .3); im[int(D + 2), :, :3] = TSUKUE[1]; im[int(D + 1), :, :3] = TSUKUE[3]
    for i in range(6):      # 皿を置く、しきもの
        pass
    im[h - 2:, :, :3] = hx(LN); return im
def sikimono():
    im = blank(44, 11); x, y = grid(44, 11); m = np.abs(x - 22) < 21 - (y < 5) * 1.5; m &= (y > 1) & (y < 10); nu(im, m, .62 + .22 * ((x.astype(int) % 3) == 0) - .03 * y, MID); k = m & ((np.abs(x - 22) > 17.5)); nu(im, k, .7 + 0 * x, KON); return outline(im, LN)
def noren(k):
    """のれん 1 枚（台所の上に 8 枚つらなる）"""
    w, h = 44, 30; im = blank(w, h); x, y = grid(w, h); s = np.sin(y * .16 + k * 1.57) * (y / h) * 2.2; m = (x - s > 1) & (x - s < w - 1) & (y < h - 2 + np.sin(x * .3 + k) * .8); nu(im, m, .5 + .16 * np.sin((x - s) * .34) - .007 * y, KON); X, Y = x - s - w / 2, y - 15
    a = np.arctan2(Y, X); r = np.hypot(X, Y); q = m & (r < 8.5 * (.62 + .38 * np.abs(np.cos(a * 2.5)))) & (r > 2); nu(im, q, .78 + 0 * x, SIRO_); q = m & (r < 1.4); nu(im, q, .8 + 0 * x, KI); q = m & (np.abs(y - 25) < .7); im[q, :3] = SIRO_[2]; q = y < 3; nu(im, q & (x < w), .7 + 0 * x, CHA); return outline(im, LN)
def tukue():
    """机。幅 128、天板の手前のふちが y = 0（絵の中の 40）"""
    w, h = 140, 58; im = blank(w, h); x, y = grid(w, h); X = x - 70; wd = moku(w, h, 61); Y = y - 40
    for a in (-56, 56): m = (np.abs(X - a) < 4) & (Y > 2) & (Y < 15); nu(im, m, .5 - .08 * (X - a) - .02 * Y, HASI)
    m = (np.abs(X) < 64) & (Y > 0) & (Y < 7); nu(im, m, .52 - .03 * Y + (wd - .6) * .3, HASI); m = (np.abs(X) < 64 - (Y < -26) * 1) & (Y > -28) & (Y <= 0); v = .70 + (wd - .6) * .5 - .0022 * X + .002 * (-Y); v = np.where((y.astype(int) % 9) == 3, v - .22, v); nu(im, m, v, TSUKUE); k = m & (Y > -1.1); nu(im, k, .97 + 0 * x, TSUKUE); k = m & (Y < -27); im[k, :3] = TSUKUE[5]
    for a in (-31, 31): k = (np.abs((X - a) / 23) ** 6 + np.abs((Y + 11) / 9.5) ** 6 < 1); nu(im, k, .6 + .14 * (((x + y).astype(int) % 4) < 2) - .01 * Y, MIZ if a < 0 else MIZ, .1); k2 = k & ~(np.abs((X - a) / 21) ** 6 + np.abs((Y + 11) / 7.8) ** 6 < 1); nu(im, k2, .85 + 0 * x, SIRO_)
    k = ((X) / 3.2) ** 2 + ((Y + 19) / 1.6) ** 2 < 1; nu(im, k, .3 + 0 * x, KURO); k = (np.abs(X) < 3) & (Y > -25) & (Y < -18); nu(im, dil(k), .05 + 0 * x, KURO); nu(im, k, .6 - .12 * X, AKA); k = (np.abs(X) < 2) & (Y > -28) & (Y < -25); nu(im, k, .7 + 0 * x, KI)
    return outline(im, LN)
def kage_(w, h): im = blank(w, h); x, y = grid(w, h); m = ((x - w / 2) / (w / 2)) ** 2 + ((y - h / 2) / (h / 2)) ** 2 < 1; paint(im, m, '#1a0e24'); im[m, 3] = 92; return im
def tubo(k):
    """すみの かざり：0 大つぼ、1 いもの かご、2 はち植え"""
    w, h = 44, 64; im = blank(w, h); x, y = grid(w, h); X = x - 22
    if k == 0: m = (np.abs(X / (15.5 - .012 * (y - 36) ** 2)) < 1) & (y > 18) & (y < 61); nu(im, m, .55 - .026 * X - .004 * (y - 36) + .1 * (noise(w, h, 5, 3, 3) - .5), R('#2c1420 #4c2428 #743a34 #9c5a44 #c8885c')); m = ((X / 12) ** 2 + ((y - 18) / 4) ** 2 < 1); nu(im, m, .5 - .03 * X, CHA); m = ((X / 9) ** 2 + ((y - 17.6) / 2.4) ** 2 < 1); nu(im, m, .1 + 0 * x, KURO)
    if k == 1:
        for a, b in ((-9, 38), (0, 35), (9, 38), (-4, 41), (6, 42), (-13, 42), (13, 42)): m = ((X - a) / 6.5) ** 2 + ((y - b) / 4.4) ** 2 < 1; nu(im, dil(m), .0 + 0 * x, MUR); nu(im, m, .55 - .05 * (X - a) - .07 * (y - b), MOMO if (a + b) % 2 else MUR)
        m = (np.abs(X) < 18 - (y - 40) * .2) & (y > 42) & (y < 60); nu(im, m, .5 + .28 * ((((x // 3) + (y // 3)) % 2) == 0) - .012 * X, R('#4c2c1c #7a4c24 #a8763a #d4a860 #f4d898'))
    if k == 2:
        r = np.random.RandomState(7)
        for i in range(17): a = -math.pi * (.08 + .84 * i / 16); L = r.uniform(16, 27); q, s, t = stroke(w, h, [(22, 44, .8), (22 + math.cos(a) * L * .55, 44 + math.sin(a) * L * .7 - 3, 2.9), (22 + math.cos(a) * L * .78, 44 + math.sin(a) * L + 3 * abs(math.cos(a)) * 2, .7)], 8); nu(im, dil(q < 1), .02 + 0 * x, MID); nu(im, q < 1, .5 + .3 * s - .25 * math.cos(a) * .6 + .1 * t, MID)
        for a, b in ((-10, 27), (9, 22), (1, 14)): m = (X - a) ** 2 + (y - b) ** 2 < 13; nu(im, dil(m), .0 + 0 * x, AKA); nu(im, m, .6 - .1 * (X - a) - .1 * (y - b), AKA); nu(im, (X - a) ** 2 + (y - b) ** 2 < 1.6, .8 + 0 * x, KI)
        m = (np.abs(X) < 11 - (y - 44) * .25) & (y > 43) & (y < 61); nu(im, m, .6 - .04 * X, HAI); m = (np.abs(X) < 12.5) & (y > 42) & (y < 47); nu(im, m, .75 - .04 * X, HAI)
    return outline(im, LN)
def neko(k):
    w, h = 34, 20; im = blank(w, h); x, y = grid(w, h); z = .5 * k; m = ((x - 17) / 12.5) ** 2 + ((y - 12 + z) / (6.4 + z)) ** 2 < 1; q, s, t = stroke(w, h, [(27, 12, 2.2), (29, 16, 2), (20, 18, 1.8), (13, 17.5, 1.3)], 8); P = R('#8a4a20 #c47a30 #eeaa4c #ffd284 #fff0c0'); nu(im, m, .62 - .03 * (x - 17) - .06 * (y - 12), P); b = m & (np.sin(x * .9 + y * .3) > .62) & (y < 12); im[b, :3] = hx('#a85a24'); nu(im, dil(q < 1), .0 + 0 * x, P); nu(im, q < 1, .6 + .2 * (x.astype(int) % 5 > 2), P); m = ((x - 8.5) / 5.6) ** 2 + ((y - 11) / 4.7) ** 2 < 1; m |= poly(w, h, [(3.5, 9), (4.6, 4), (8, 7)]) | poly(w, h, [(9.5, 7), (12.6, 4.2), (13.6, 9)]); nu(im, dil(m), .0 + 0 * x, P); nu(im, m, .72 - .03 * (x - 8) - .05 * (y - 11), P)
    for a in (5, 6, 10, 11): im[12, a, :3] = hx('#4a2018')
    im[13, 8, :3] = hx('#e0787c'); return outline(im, LN)
def iriguti():
    """たての画面の、下の戸口。幅 880。上のはしが敷居"""
    w, h = 880, 110; im = blank(w, h); x, y = grid(w, h); X = x - w / 2; wd = moku(w, h, 71); m = y < 9; nu(im, m, .8 - .05 * y + (wd - .6) * .3, HASI); im[9, :, :3] = hx(LN); im[9, :, 3] = 255; im[0, :, :3] = hx(LN); im[0, :, 3] = 255; m = y > 10; n = noise(w, h, 9, 6, 5); nu(im, m, .46 + .3 * (n - .5) + .2 * np.exp(-((X) / 130) ** 2) - .25 * (y < 16), R('#6a5876 #85708a #a48c9c #c2a8a8 #dac2b2 #ecd8c0 #f7e8cf'), .4)
    for i in range(3): a = (-4, 6, -2)[i]; b = 27 + i * 27; m = (np.abs((X - a) / 44) ** 3 + np.abs((y - b) / 9) ** 3 < 1); nu(im, dil(m, 2) & (y > b), .1 + 0 * x, HAI); nu(im, m, .7 - .03 * (y - b) + .2 * (noise(w, h, 7, 4, 9) - .5), HAI)
    return im
if __name__ == '__main__':
    b = blank(640, 360); Y = yuka()
    for j in range(0, 360, 96):
        for i in range(0, 640, 192): over(b, Y, i, j)
    over(b, kabe(), 320 - 440, 108 - 196)
    for i in range(8): over(b, noren(i % 4), 320 - 176 + i * 44, 108 - 196 + 84)
    for i in range(6): over(b, sikimono(), int(320 + (i - 2.5) * 58 - 22), 100)
    from machi import hito; import ryori
    for r, ty in ((0, 229), (1, 334)):
        for c in range(3):
            tx = 320 + (c - 1) * 194
            for s in (-1, 1): a, ax, ay = hito((r * 6 + c * 2 + (s > 0)) % 10, ('sw', 'so', 'sf')[c]); over(b, a, tx + s * 31 - int(ax), ty - 22 - int(ay))
            over(b, tukue(), tx - 70, ty - 40); over(b, ryori.ry((c * 2 + r) % 9), tx - 48, ty - 27)
    for i in range(3): over(b, tubo(i), 2 + i * 0 + (0, 596, 300)[i], (150, 130, 250)[i])
    over(b, neko(0), 420, 300); [over(b, ryori.ry(i), int(320 + (i - 2.5) * 58 - 17), 82) for i in range(6)]
    save(b, _E + '/tmp/heya.png', 2)

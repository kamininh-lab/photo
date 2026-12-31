# -*- coding: utf-8 -*-
"""背景 3：住用の川ぐち。ヒルギの林と、潮の道（夜明け前）。800×360"""
from ki import *
from dai import KI, NAWA
import niwa, gaju
W, H = 800, 360
SUI = 234      # 水ぎわ（遠く）の高さ
MIZU = R('#07102a #0a1a38 #0d2748 #123759 #1a4b6b #28647c #3d828c #5ea69c #93cbb0')              # 夜明け前の水
DORO = R('#0b0c1e #14142c #1f1f3c #2d2b4a #3f3a58 #564e68 #746a7a #9a8f92 #c4baae')              # 潮のひいた、どろの浜
MIKI2 = R('#070a18 #0f1424 #1b2030 #2c2f3e #42424e #5e5a60 #817670 #aa9a86 #d8c8a8')             # ヒルギの幹


def sora_ue():
    """水にうつす、空と遠い山（上半分だけ）"""
    im = niwa.l_sky()[440:].copy(); im = np.vstack([im, blank(W, H - im.shape[0])]); over(im, niwa.l_kumo(), 0, 0); return im


def far():
    im = blank(W, H); over(im, mori(W, H, niwa.line(210, 46, 186, 23), 3.0, HA2, 23, tone=.36), 0, 0)
    # 遠いヒルギの林：低くて、平らにそろう。足もとに、細い幹がならぶ
    ed = niwa.line(70, 15, 212, 25); t = mori(W, H, ed, 4.6, HA, 25, tone=.26, dark=.5); x, y = grid(W, H); t[SUI + 2:] = 0; r = np.random.RandomState(4)
    k = y > SUI - 9 + 4 * (noise(W, H, 5, 3, 7) - .5); shade(t, k & (y < SUI + 2) & (t[..., 3] > 0), np.clip(.10 + .3 * (noise(W, H, 1.6, 8, 4) - .4), 0, .5), HA2, .6)
    over(im, t, 0, 0); im[SUI + 2:] = 0
    # もや
    m = np.clip(1 - np.abs(y - SUI + 7) / 17, 0, 1) * .62 + .55 * (fbm(W, H, 80, 3, 13, cy=9) - .5) - .12; q = (m > bay(W, H, n=8)) & (y < SUI + 2) & (im[..., 3] > 0); shade(im, q, np.clip(.46 + .5 * (fbm(W, H, 60, 3, 6, cy=9) - .5), .1, .85), R('#27305f #374172 #4d5488 #6a6da0 #8d8ab8'), .6); return im


def mizuumi(ue, h=H + 140):
    """水面。上の景色をさかさまにうつし、さざ波で横にくずして、水の色の段にそろえる"""
    im = blank(W, h); x, y = grid(W, h); d = np.maximum(y - SUI, 0); r = np.random.RandomState(9)
    n1 = noise(W, h, 26, 2.2, 31) - .5; n2 = noise(W, h, 9, 1.4, 33) - .5; per = 1 + d / 26
    sy = np.clip(SUI - 1 - d * 1.18 + n2 * 5 * np.minimum(per, 3), 0, SUI - 1).astype(int); sx = np.clip(x + (n1 * 9 + n2 * 5) * np.minimum(per, 3.4), 0, W - 1).astype(int)
    src = ue[sy, sx].astype(float); lum = src[..., :3] @ [.3, .59, .11] / 255.; red = (src[..., 0] - src[..., 2]) / 255.
    v = .13 + lum * 1.05 - .0008 * d + .11 * n2 + .07 * (noise(W, h, 60, 4, 35) - .5); v += .22 * ((noise(W, h, 15, 1.25, 37) > .80) & (d > 4)) * np.clip(1 - d / 190, .2, 1); m = y >= SUI; shade(im, m, np.clip(v, .02, .97), MIZU, .55)
    # うつった空の紫を、すこし残す
    k = m & (src[..., 0] > src[..., 1] * 1.32) & (lum > .16) & (bay(W, h) < np.clip(lum * 2.0 - .06, 0, .8)); P = KUMO; i = np.clip(lum * 11, 0, 7).astype(int); im[k, :3] = P[i[k]]
    e = (y >= SUI) & (y < SUI + 1.2); im[e, :3] = MIZU[6]; return im


def hama(h=H + 140):
    """手前の、どろの浜。潮のひいた跡のすじ、カニの穴、流れついた葉"""
    im = blank(W, h); x, y = grid(W, h); n = noise(W, 1, 90, 1.01, 3)[0]; n2 = noise(W, 1, 17, 1.01, 5)[0]; X = np.arange(W)
    e = 338 - 20 * np.exp(-((X - 110) / 150.) ** 2) - 18 * np.exp(-((X - 668) / 140.) ** 2) + 9 * (n - .5) + 3 * (n2 - .5); d = y - e[None, :]; m = d > 0; f = fbm(W, h, 60, 4, 8, cy=9); rip = np.sin((y + 5 * (noise(W, h, 40, 9, 6) - .5) * 2 + .03 * x) * 1.15) * np.clip(d / 20, 0, 1)
    v = .46 + .55 * (f - .5) + .09 * rip + .20 * (noise(W, h, 2.2, 1.3, 4) - .5) - .0022 * np.maximum(y - 344, 0) - .20 * np.exp(-((X[None, :] - 400) / 170.) ** 2); v = np.where(d < 2.2, .74, np.where(d < 4.4, .24, v)); shade(im, m, np.clip(v, .03, .96), DORO, .6)
    # ぬれて光る所
    w = m & (noise(W, h, 34, 3.2, 41) > .70) & (d > 5); shade(im, w, np.clip(.50 + .4 * (noise(W, h, 9, 1.4, 42) - .5), .1, .9), MIZU, .6); r = np.random.RandomState(6)
    for _ in range(64):
        a, b = int(r.uniform(6, W - 8)), int(r.uniform(346, h - 6))
        if d[b, a] > 6: s = 1 + (b - 340) / 90; c = ((x - a) / (2.2 * s)) ** 2 + ((y - b) / (1.0 * s)) ** 2; paint(im, (c < 2.3) & (y < b + .4), DORO[6]); paint(im, c < 1, DORO[0])
    for _ in range(30):
        a, b = r.uniform(4, W - 12), r.uniform(346, h - 5); L = r.uniform(3, 6); s, c = lf(int(L), 1.6, int(r.uniform(0, 360)), int(r.randint(2, 5)), HA, 'mz'); over(im, s, int(a) - c, int(b) - c)
    return im


def hirugi(im, cx, by, top, w, sd, lean=0, roots=9, moss=.12, eda=3):
    """ヒルギの木。根もとは板のようにひらいて、短い支えの根が いくつも出る。返り：枝の先（葉をつける所）"""
    r = np.random.RandomState(sd); L = by - top; tips = []; x, y = grid(W, H)
    paint(im, ((x - cx) / (w * 7.6)) ** 2 + ((y - by - 3) / (w * .62)) ** 2 < 1, DORO[0], 150)
    def ne(i, mae):
        a = -1 + 2 * i / (roots - 1) + r.uniform(-.09, .09); y0 = by - L * r.uniform(.10, .24); X = cx + a * w * r.uniform(5.2, 6.8); yb = by + (4 if mae else -4) + r.uniform(-2, 3); xm = cx + a * w * r.uniform(2.8, 4.0); gaju.root(im, [(cx + a * w * .5 + lean * .1, y0, w * .42), (xm, y0 + (yb - y0) * .34, w * .31), (X, yb - 2, w * .25), (X + a * 2, yb + 3, w * .16)], sd * 31 + i, .16 if mae else .08, .78 if mae else .5, P=MIKI2, rimlight=.30 if mae else 0, moss=0)
    for i in range(0, roots, 2): ne(i, False)
    for i in range(eda):
        a = (-1, 1, -1, 1)[i % 4]; y0 = top + L * r.uniform(.04, .24); X, Y = cx + lean + a * w * r.uniform(3.4, 5.2), y0 - r.uniform(12, 24); gaju.root(im, [(cx + lean * .8, y0 + 14, w * .44), (cx + lean + a * w * 2.0, y0 - 2, w * .32), (X, Y, w * .18)], sd + 60 + i, .12, .6, P=MIKI2, rimlight=.22); tips.append((X, Y))
    gaju.root(im, [(cx + lean, top, w * .52), (cx + lean * .55 + w * .3, top + L * .4, w * .72), (cx, by - L * .24, w * .88), (cx - w * .1, by - L * .07, w * 1.25), (cx - w * .1, by + 1, w * 1.8)], sd, .13, .80, P=MIKI2, rimlight=.45, moss=moss)
    for i in range(1, roots, 2): ne(i, True)
    return tips


def hiza(im, x0, y0, s, sd):
    """膝根：どろから、ひざのように出る根"""
    r = np.random.RandomState(sd)
    for k in range(2 + sd % 2): a = x0 + (k - 1) * 8 * s + r.uniform(-2, 2); h = r.uniform(3.2, 5.6) * s; gaju.root(im, [(a - 4.6 * s, y0 + 2, 1.3 * s), (a - 2.2 * s, y0 - h * .8, 1.9 * s), (a + 1.2 * s, y0 - h, 2.1 * s), (a + 5.4 * s, y0 + 2, 1.2 * s)], sd * 3 + k, .10, .62, P=MIKI2, rimlight=.22)


def l_yama(): b = sora_ue(); f = far(); u = b.copy(); over(u, f, 0, 0); o = f; w = mizuumi(u); o[SUI:] = 0; o[SUI:H] = w[SUI:H]; _sita.append(w[H:]); return o
_sita = []


def l_niwa():
    im = blank(W, H); hm = hama(); _hama.append(hm)
    # 中ほどの、小さな林（奥）
    for cx, by, top, w, sd, l in ((262, 262, 168, 3.2, 3, -4), (300, 256, 178, 2.6, 5, 5), (528, 258, 176, 2.8, 7, 5), (566, 264, 164, 3.4, 9, -5)): hirugi(im, cx, by, top, w, sd, l, 7, eda=0)
    for cx, cy, a, b, s in ((262, 164, 34, 15, 3), (300, 176, 26, 12, 5), (282, 154, 24, 11, 6), (528, 172, 27, 12, 7), (568, 158, 36, 15, 9), (548, 150, 24, 11, 8)): crown(im, [(cx, cy, a, b, -.10)], HA, 'mz2', s, L=(3, 5), W=(1.3, 2.0), dens=.62, lo=1, hi=5)
    x, y = grid(W, H)      # 水にうつる、奥の木の影
    for cx, by, w in ((262, 262, 40), (300, 256, 30), (528, 258, 32), (566, 264, 42)): k = (y > by + 1) & (y < by + 34) & (np.abs(x - cx - 5 * (noise(W, H, 8, 1.5, cx) - .5) * 2) < w * (1 - (y - by) / 40)) & (bay(W, H) < .62 - (y - by) / 70) & (im[..., 3] == 0); paint(im, k, MIZU[1])
    over(im, hm[:H], 0, 0)
    # 手前の大きな木。左に二本、右に二本
    b = []; r = np.random.RandomState(5)
    for cx, by, top, w, sd, l, rt in ((36, 326, 30, 8.0, 11, 12, 11), (196, 330, 62, 6.0, 13, -14, 9), (706, 330, 58, 6.2, 17, 12, 9), (786, 326, 24, 8.6, 19, -12, 11)):
        for X, Y in hirugi(im, cx, by, top, w, sd, l, rt): b.append((X, Y - 4, r.uniform(20, 26), r.uniform(10, 13), -.16 + .1 * r.rand()))
    for cx, cy, n, sx, sy in ((26, 24, 11, 70, 28), (120, 32, 9, 58, 22), (198, 56, 8, 42, 18), (700, 46, 9, 46, 20), (786, 24, 12, 62, 30)):
        for _ in range(n): b.append((cx + r.normal() * sx * .55, cy + r.normal() * sy * .55, r.uniform(20, 30), r.uniform(10, 15), -.20 + .2 * r.rand()))
    crown(im, sorted(b, key=lambda q: q[1]), HA, 'mz', 5, L=(4, 7), W=(1.7, 2.7), dens=.46, light=(.32, -.88), lo=1, hi=5.4, down=44)
    for X, Y, s, sd in ((96, 336, .9, 3), (262, 338, .8, 7), (300, 350, 1.0, 8), (560, 342, .9, 9), (626, 340, 1.0, 11), (520, 354, 1.1, 15)): hiza(im, X, Y, s, sd)
    # さがる胎生種子（たいせいしゅし）：ヒルギの、細長い実
    for i in range(30):
        X, Y = r.choice([r.uniform(6, 230), r.uniform(660, 794)]), r.uniform(46, 84); L = int(r.uniform(6, 12)); yy = int(Y); xx = int(X)
        if im[yy - 4, xx, 3] and not im[min(H - 1, yy + L), xx, 3]: im[yy:yy + L, xx:xx + 2] = np.append(HA[6], 255); im[yy:yy + L, xx + 1] = np.append(HA[3], 255); im[yy - 2:yy, xx:xx + 2] = np.append(hx('#a83a4c'), 255)
    return im
_hama = []


def l_sita():
    """足もとの続き（140 点）。どろの浜"""
    im = _hama[0][H:].copy(); r = np.random.RandomState(3); full = blank(W, H); 
    for X, Y, s, sd in ((60, 40, 1.6, 21), (150, 74, 1.9, 22), (300, 30, 1.4, 23), (470, 60, 1.7, 24), (620, 36, 1.5, 25), (700, 84, 2.0, 26), (380, 104, 2.1, 27)): hiza(full, X, Y, s, sd)
    over(im, full[:140], 0, 0); return im


def l_mae():
    """手前の、暗い枝と葉（左右のはし）"""
    im = blank(W, H); r = np.random.RandomState(9)
    for p, s in (([(-10, 300, 5), (24, 286, 4), (58, 290, 2.6), (84, 304, 1.4)], 1), ([(810, 296, 5), (776, 282, 4), (742, 288, 2.6), (716, 302, 1.4)], 2), ([(-10, 350, 4), (30, 330, 3), (66, 334, 1.6)], 3), ([(810, 346, 4), (770, 328, 3), (736, 334, 1.6)], 4)): gaju.root(im, p, 700 + s, .04, .34, P=MIKI2)
    b = [(cx + r.normal() * 14, cy + r.normal() * 9, r.uniform(15, 22), r.uniform(8, 12), -.30 + .12 * r.rand()) for cx, cy in ((10, 292), (44, 284), (74, 298), (14, 336), (52, 330), (790, 288), (756, 280), (726, 296), (786, 332), (748, 328)) for _ in range(3)]
    crown(im, sorted(b, key=lambda q: q[1]), HA, 'mm', 9, L=(6, 9), W=(2.2, 3.4), dens=.30, light=(.2, -.9), lo=0, hi=4, down=50); return im


def layers(): return [('yama', l_yama()), ('niwa', l_niwa()), ('mae', l_mae()), ('sita', l_sita())]


if __name__ == '__main__':
    import time; t = time.time(); L = dict(layers()); print(time.time() - t); o = niwa.l_sky()[440:].copy(); o = np.vstack([o, blank(W, H - o.shape[0])]); over(o, niwa.l_kumo(), 0, 0); over(o, moon(27), 584, 20)
    for n in ('yama', 'niwa', 'mae'): over(o, L[n], 0, 0)
    save(o, 'out/mizu2.png', 2); t2 = blank(W, 500); over(t2, o, 0, 0); over(t2, L['sita'], 0, 360); save(t2, 'out/mizu_sita.png')

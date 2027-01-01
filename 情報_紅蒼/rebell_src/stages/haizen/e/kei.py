# -*- coding: utf-8 -*-
"""物語の場面の背景。岬（夜・朝）と、茶花の通り（夜・朝）。960×800（上の 440 は、縦の画面で見える空）"""
import os as _o; _E = _o.path.dirname(_o.path.abspath(__file__)); _R = _o.path.normpath(_E + '/../../..')      # ここ（元の絵 src/・字体 ji/・途中の物 tmp/ は、手元だけ）と rebell_src
from hama import *
from mati import Y, A, kawara, hanako, pn
BY = UE + 262      # 地面の、いちばん奥


def umi2(im, asa):
    """海だけ（浜なし）"""
    import hama; k0 = hama.kisi; hama.kisi = lambda: np.full(HH, 1500.); umi(im, asa); hama.kisi = k0


def fune(im, cx, by, s, asa):
    """帝国の輸送船の影"""
    x, y = grid(im.shape[1], im.shape[0]); C = NS[1] if not asa else AS[1]; D = NS[3] if not asa else AS[2]; dx, dy = (x - cx) / s, (y - by) / s; m = (np.abs(dx) < 26 - np.clip(dy + 6, 0, 9) * 1.1 + (dx > 0) * 3) & (dy > -6) & (dy < 2); m |= (np.abs(dx + 11) < 7) & (dy > -15) & (dy < -5); m |= (np.abs(dx + 11) < 2) & (dy > -23) & (dy < -5); m |= (np.abs(dx - 9) < 10) & (dy > -10) & (dy < -5); paint(im, m, C); paint(im, m & (dy < -14), D)
    for a, b in ((-16, -11), (-11, -11), (-6, -11)): paint(im, (np.abs(dx - a) < .8) & (np.abs(dy - b) < .8), '#ffd48a')
    paint(im, (np.abs(dx + 11) < 1.1) & (np.abs(dy + 23) < 1.1), '#ff4cb0')
    for i in range(7): q = by + 3 + i * 3; paint(im, (np.abs(x - cx + 11 * s + 2 * np.sin(i * 2.)) < 3 - i * .3) & (np.abs(y - q) < .6), '#8a3c78' if not asa else '#f8b8a8')


AKARI = []
def akari():
    im = blank(W, HH); [paint(im, (lambda m: (m.__setitem__((slice(b, b + 2), slice(a, a + 2)), True), m)[1])(np.zeros((HH, W), bool)), '#ffcc66') for a, b in AKARI[:60]]; return im


def misaki(asa=False):
    if not asa: AKARI.clear()
    """岬。左に町の灯り、海に船が四せき"""
    im = sora(asa); umi2(im, asa); P = A if asa else Y; G_ = P['kusa']; x, y = grid(W, HH); n = fbm(W, 1, 60, 3, 5)[0]
    if not asa:
        for i, (a, s) in enumerate(((560, .9), (640, 1.15), (742, .8), (846, 1.3))): fune(im, a, HZ + 4 + i % 2 * 5 + int(s * 4), s, asa)
    # 左の奥に、町のある岸
    e = HZ + 26 - 30 * ss(420, 60, np.arange(W)) - 9 * n * (np.arange(W) < 430); ha = 430 - 26 * ss(HZ - 10, HZ + 70, np.arange(HH)) - 90 * ss(HZ + 20, HZ + 90, np.arange(HH)) ** 2 + 14 * (noise(HH, 1, 9, 1.01, 3)[0] - .5) + 22 * (noise(HH, 1, 26, 1.01, 4)[0] - .5); m = (y > e[None, :]) & (x < ha[:, None]); shade(im, m, np.clip(.26 + .3 * (fbm(W, HH, 22, 3, 6, cy=6) - .5) + .5 * (y < e[None, :] + 2), .03, .8), KA if asa else KG, .5); r = np.random.RandomState(8)
    for _ in range(46):
        a = r.uniform(40, 360); b = int(HZ + 8 + r.uniform(0, 16) - 22 * ss(420, 60, a)); a = int(a); w_ = r.randint(5, 10); c = (KG[1] if not asa else P['isi'][5]); im[b:b + 4, a:a + w_, :3] = c; im[b - 1, a:a + w_, :3] = KG[4] if not asa else P['aka'][3]
        if r.rand() < .8: AKARI.append((a + 2, b + 1))
    # 手前の草の丘
    e = BY + 8 + 12 * np.sin(np.arange(W) * .008 + 1) - 34 * ss(700, 940, np.arange(W)) + 5 * n; m = y > e[None, :]; d = (y - e[None, :]) / 100; v = .30 + .3 * (fbm(W, HH, 40, 4, 14, cy=10) - .5) + .24 * np.exp(-d * 9) + (.14 if asa else .04); shade(im, m, np.clip(v, .03, .9), G_, .5); mm = blank(W, HH)
    for i in range(7): grass(mm, 0, W, BY + 14 + i * 17, 30 + i, G_, 300, (4, 9 + i * 2), (1 + i // 3, 5)) 
    mm[~dil(m, 8)] = 0; over(im, mm, 0, 0)
    # 石垣と、ハイビスカス
    w = wall(300, 58, 31, P['isi'], 15, moss=.12); nz = noise(300, 1, 14, 1.01, 3)[0] * 7; X, Y_ = grid(300, 58); w[Y_ < nz[None, :] + 1] = 0; w[(X > 292 - (Y_ * .1))] = 0; w = outline(w, '#060718'); up = (w[..., 3] > 0) & ~np.roll(w[..., 3] > 0, 2, 0); w[up, :3] = P['isi'][7]; over(im, w, 640, BY + 2)
    b = blank(W, HH); crown(b, [(905, BY + 4, 46, 34, 0), (850, BY + 26, 30, 20, -.05), (945, BY + 30, 34, 26, 0)], P['ha'], 'mk%d' % asa, 4, (5, 9), (1.6, 2.6), .30); r = np.random.RandomState(4)
    for _ in range(15): hanako(b, int(r.uniform(838, 950)), int(r.uniform(BY - 20, BY + 42)), P)
    over(im, b, 0, 0); adan(im, 60, BY + 20, 150, 12, KA if asa else KG, 1); adan(im, 130, BY + 26, 96, 19, KA if asa else KG, -1); return im


def yasiki(im, cx, by, s, P, kind, hi, asa, door=0):
    """通りに面した家。door = 戸口の x（家のまん中から）。返り：戸口のまん中"""
    x, y = grid(im.shape[1], im.shape[0]); hw, kh, rh = 118 * s, 62 * s, 62 * s; ye = by - kh; RF = P[kind]; kb = (np.abs(x - cx) < hw) & (y > ye - 6) & (y < by); shade(im, kb, np.clip(.50 - .0016 * (x - cx) + .10 * (noise(im.shape[1], im.shape[0], 20, 2, 5) - .5) - .28 * (y < ye + 12 * s), .05, .9), P['ki'], .3); paint(im, kb & ((y - ye).astype(int) % 9 == 0), P['ki'][1]); paint(im, kb & (y > by - 6 * s), P['isi'][3])
    n = 7; pw = hw * 2 / n
    for i in range(n):
        px = cx - hw + pw * (i + .5); m = (np.abs(x - px) < pw * .43) & (y > ye + 14 * s) & (y < by - 7 * s); paint(im, dil(m, 2), P['ki'][0]); on = i in hi; shade(im, m, np.clip((.92 if on else .40) - .006 * (y - ye - 14 * s), .05, .98), P['hi'] if on else P['kabe'][:5], .5); g = m & ((np.abs(x - px) < 1) | (np.abs((y - ye - 14 * s) % (11 * s) - 1) < 1)); paint(im, g, P['hi'][1] if on else P['ki'][1])
    for i in range(n + 1): px = cx - hw + pw * i; m = (np.abs(x - px) < 3.2 * s) & (y > ye) & (y < by); shade(im, m, np.clip(.55 - .12 * (x - px), .1, .9), P['ki'], .2)
    top = ye - rh; g = np.clip((y - top) / (ye + 8 * s - top), 0, 1); rw = 64 * s + 74 * s * g ** .9; m = (np.abs(x - cx) < rw) & (y > top) & (y < ye + 8 * s)
    if kind == 'kaya': thatch(im, m, 15, RF, 1.0, int(12 * s), cx); paint(im, m & (y > ye + 5 * s), RF[0])
    else: kawara(im, m, cx, top, RF, .0, 9 if s > .8 else 7); paint(im, m & (y > ye + 6 * s), RF[0])
    k = (np.abs(x - cx) < 66 * s) & (np.abs(y - top - 1) < 4 * s); shade(im, k, np.clip(.8 - .08 * (y - top), .1, .95), P['isi'] if kind != 'kaya' else RF, .2); paint(im, (np.abs(x - cx) < hw) & (y > ye + 8 * s) & (y < ye + 14 * s), P['ki'][0], 190)


def tori(asa=False, ie2=False):
    """茶花の通り。左右に石垣と家、まん中は白い砂の道のむこうに海"""
    im = sora(asa); umi2(im, asa); P = A if asa else Y; x, y = grid(W, HH); e = HZ + 22; t = mori(W, HH, lambda i: HZ + 8 + 34 * ss(0, 1, abs(i - 470) / 120.) * -1 + 26 * (abs(i - 470) < 90), 13, KA if asa else KG, 3, .42); t[(np.abs(x - 470) < 66 + (y - HZ) * .2 + 26 * noise(W, HH, 12, 9, 3))] = 0; over(im, t, 0, 0)
    yasiki(im, 250, BY - 4, .86, P, 'aka', () if asa else (4, 5), asa); yasiki(im, 742, BY - 2, .92, P, 'kaya', () if asa else (1, 2), asa)
    b = blank(W, HH); crown(b, [(96, BY - 70, 62, 52, 0), (60, BY - 20, 60, 50, -.1), (900, BY - 84, 60, 60, .05), (920, BY - 20, 52, 50, -.1)], P['ha'], 'tr%d' % asa, 7, (6, 10), (1.8, 3.0), .22); over(im, b, 0, 0); basho(im, 420, BY - 2, 70, 74, 13, 60, P['ha'], 4, 2); basho(im, 420, BY - 2, 120, 70, 13, -70, P['ha'], 3, 5); basho(im, 418, BY - 2, 96, 80, 12, 24, P['ha'], 4, 8)
    sd = sand(W, HH - BY + 6, 5, P['suna'][:8] if not asa else P['suna'][1:], .42, .74, 90); im[BY - 6:] = sd
    # 石垣（道の奥の両がわ）
    for x0, x1, sd_ in ((0, 404, 41), (556, W, 43)):
        w_ = x1 - x0; w = wall(w_, 44, sd_, P['isi'], 14, moss=.14); nz = noise(w_, 1, 13, 1.01, 3)[0] * 6; X, Y_ = grid(w_, 44); w[Y_ < nz[None, :] + 1] = 0; w = outline(w, '#060718'); up = (w[..., 3] > 0) & ~np.roll(w[..., 3] > 0, 2, 0); w[up, :3] = P['isi'][7]
        if x0 == 0 and True: w[:, 250 - 34:250 + 34] = 0
        else: w[:, 742 - x0 - 34:742 - x0 + 34] = 0
        over(im, w, x0, BY - 30); paint(im, (x > x0) & (x < x1) & (np.abs(y - BY - 15) < 2) & ~(np.abs(x - 250) < 34) & ~(np.abs(x - 742) < 34), P['suna'][1], 130)
    b = blank(W, HH); crown(b, [(372, BY - 30, 34, 17, .05), (590, BY - 30, 36, 17, .05), (140, BY - 30, 42, 15, 0)], P['ha'], 'ti%d' % asa, 9, (4, 7), (1.5, 2.4), .34); r = np.random.RandomState(6)
    for cx in (372, 590, 140):
        for _ in range(6): hanako(b, int(cx + r.uniform(-30, 30)), int(BY - 30 + r.uniform(-12, 12)), P)
    over(im, b, 0, 0); grass(im, 0, 400, BY + 16, 3, P['kusa'], 150, (3, 8), (2, 5)); grass(im, 560, W, BY + 16, 4, P['kusa'], 150, (3, 8), (2, 5)); return im


def mae(asa=False):
    """手前の草（両はし）"""
    im = blank(W, H); P = A if asa else Y; c = crown; b = im; c(b, [(20, 372, 90, 40, -.1), (940, 372, 90, 46, -.1)], KA if asa else KG, 'mm%d' % asa, 3, (8, 13), (2, 3.4), .12); grass(b, 0, 250, 361, 8, KA if asa else KG, 150, (6, 22), (0, 4)); grass(b, 730, W, 361, 9, KA if asa else KG, 150, (6, 22), (0, 4)); r = np.random.RandomState(3)
    for _ in range(9): hanako(b, int(r.choice([r.uniform(5, 90), r.uniform(880, 950)])), int(r.uniform(336, 356)), P)
    return im


if __name__ == '__main__':
    import sys; o = blank(W * 2, 720)
    for i, im in enumerate((misaki(), misaki(True), tori(), tori(True))): over(o, im[UE:], i % 2 * W, i // 2 * 360)
    save(o, _E + '/tmp/o/kei.png', 1)

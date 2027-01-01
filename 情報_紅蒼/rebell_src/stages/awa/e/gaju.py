# -*- coding: utf-8 -*-
"""背景 2：ガジュマルの根（夜）。800×360"""
from ki import *
from dai import KI, NAWA
import niwa
W, H = 800, 360
MIKI = R('#08081a #131029 #231b3c #392b4e #54415f #755d73 #9b8088 #c8aaa0 #f0d3bb')
KOKE = R('#081222 #0d2230 #133a3c #1f5746 #35794c #5f9e52 #9cc868 #d8ee9a')
KIRI = R('#0b1030 #12183f #1b234f #27305f #374172 #4d5488 #6a6da0 #8d8ab8')
FUCHI = np.array(hx('#e07ab8'), float)


def root(im, pts, seed, lo=.16, hi=.82, P=MIKI, rimlight=.0, moss=.0, edge=True, sq=1.):
    """根・幹を 1 本。たてのすじ、節、ふちの月あかり"""
    d, s, t = stroke(W, H, pts, 14); m = d <= 1; r = np.interp(t, np.linspace(0, 1, len(pts)), [p[2] for p in pts]); x, y = grid(W, H)
    rs = np.random.RandomState(seed); ph = rs.rand() * 9; L = sum(math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]) for i in range(len(pts) - 1)); u = s * r; g = np.sin(u * 1.25 + 2.2 * np.sin(t * L / 23 + ph) + ph * 3) * .5 + .5; n = noise(W, H, 2.4, 9, seed); kn = np.sin(t * L / 9.5 + ph + 1.8 * np.sin(s * 1.6 + ph)) 
    v = lo + (hi - lo) * np.clip(.52 + .52 * s, 0, 1) ** 1.2 + .15 * (g - .5) + .22 * (n - .5) - .10 * (kn > .86) + .05 * (kn < -.8); v = np.where(np.abs(s) > .86, v - .12, v); shade(im, m, np.clip(v, .02, .97), P, .35)
    if rimlight: q = m & (s > 1 - 1.5 / np.maximum(r, 1.5)) & (n > .30); im[q, :3] = np.round(im[q, :3] * (1 - rimlight) + FUCHI * rimlight)
    if moss: mm = m & (fbm(W, H, 16, 3, seed + 3) + .30 * (s * .5 + .5) + moss * .5 > .98); shade(im, mm, np.clip(v * .9 + .05, .05, .9), KOKE, .5)
    if edge: e = dil(m) & ~m; k = e & (im[..., 3] > 0); paint(im, e, MIKI[0])
    return m


def l_oku():
    """奥：もや、遠い木、月の光"""
    im = sky(W, H, y0=.18, y1=.62, glow=((470, 60, 150, .34), (330, 130, 120, .14))); x, y = grid(W, H)
    c = clouds(W, H, [(480, 128, 420, 50, .62), (240, 150, 300, 40, .45)], seed=9); over(im, c, 0, 0)
    over(im, mori(W, H, niwa.line(130, 40, 200, 4), 4.0, HA2, 5, tone=.36, dark=.5), 0, 0)
    # もやの中の細い木
    r = np.random.RandomState(4)
    for i in range(15):
        X = 30 + i * 54 + r.randint(-14, 15); w = r.uniform(3, 6.5); d, s, t = stroke(W, H, [(X + r.randint(-14, 14), 20, w * .7), (X + r.randint(-6, 6), 140, w), (X, 262, w * 1.2), (X + r.randint(-4, 5), 300, w * 1.9)], 8); shade(im, d <= 1, np.clip(.26 + .16 * s + .16 * (noise(W, H, 2, 9, i) - .5), .05, .8), KIRI, .5)
    k = np.clip((y - 196) / 74, 0, 1) * .8 + .5 * (fbm(W, H, 70, 3, 3, cy=16) - .5); q = k > bay(W, H, n=8); shade(im, q & (y < 300), np.clip(.40 + .5 * (fbm(W, H, 60, 3, 6, cy=14) - .5), .1, .8), KIRI, .6); return im


# 目の出るうろ（中心、大きさ）
URO = [(150, 102, 20, 14), (152, 166, 21, 15), (208, 246, 17, 13), (94, 262, 15, 12), (672, 150, 19, 14), (612, 248, 14, 11), (728, 226, 15, 12)]


def trunk(im, cx, sd, back, front, thin, uro, body):
    r = np.random.RandomState(sd); x, y = grid(W, H)
    m = poly(W, H, body); shade(im, m, np.clip(.10 + .12 * (noise(W, H, 5, 24, sd) - .5), 0, 1), MIKI, .5)
    for i, c in enumerate(back): root(im, c, sd + i, .08, .46, moss=.25)
    for ux, uy, a, b in uro:
        q = ((x - ux) / a) ** 2 + ((y - uy) / b) ** 2 + (noise(W, H, 6, 6, int(ux)) - .5) * .5; paint(im, q < 1.35, MIKI[2]); paint(im, q < 1.14, MIKI[1]); paint(im, q < .96, '#070615')
    for i, (c, ms) in enumerate(front): root(im, c, sd + 20 + i, .17, .80, rimlight=.60, moss=ms)
    for i, c in enumerate(thin): root(im, c, sd + 50 + i, .20, .84, rimlight=.5, moss=.2)


def l_miki():
    im = blank(W, H); x, y = grid(W, H)
    for p, s in (([(150, 60, 26), (240, 48, 20), (350, 42, 15), (470, 56, 11), (560, 50, 8), (640, 60, 7)], 1), ([(660, 70, 22), (590, 54, 15), (500, 34, 11), (420, 20, 8)], 2), ([(140, 70, 24), (80, 46, 18), (0, 36, 14), (-20, 34, 12)], 3), ([(690, 70, 20), (752, 46, 16), (820, 40, 12)], 4)): root(im, p, 300 + s, .14, .64, rimlight=.25, moss=.5)
    trunk(im, 150, 11, [[(112, -20, 16), (114, 150, 14), (88, 240, 15), (52, 326, 18)], [(194, -20, 16), (192, 150, 12), (214, 240, 13), (254, 326, 17)], [(150, -20, 20), (150, 140, 16), (154, 230, 15), (150, 330, 20)]],
        [([(88, -10, 14), (82, 70, 12), (70, 150, 11), (58, 224, 12), (30, 284, 13), (-20, 316, 12)], .4), ([(206, -10, 13), (214, 70, 11), (223, 150, 9.5), (236, 226, 10), (260, 284, 11), (306, 315, 7.5), (380, 327, 2.5)], .3), ([(128, -20, 16), (122, 60, 14.5), (111, 130, 12), (106, 200, 12), (108, 262, 13.5), (84, 308, 14), (30, 332, 9), (-30, 344, 5)], .32), ([(170, -20, 15), (176, 60, 13.5), (186, 126, 11), (179, 200, 10), (175, 262, 12), (194, 306, 13), (246, 327, 7.5), (326, 337, 2.5)], .24)],
        [[(134, 10, 7), (131, 90, 5.4), (134, 136, 4.8), (126, 206, 4.6), (146, 286, 5.5), (130, 322, 6), (92, 341, 2.4)], [(200, 40, 5), (189, 130, 4.6), (190, 172, 4.4), (209, 216, 4.2), (229, 262, 5.4), (224, 314, 6), (272, 341, 2.2)], [(100, -10, 5), (92, 60, 4.4), (74, 116, 3.6), (92, 164, 3.4), (64, 216, 3.4), (84, 292, 4.4), (60, 330, 4)]],
        URO[:4], [(80, 0), (222, 0), (212, 190), (260, 322), (40, 322), (78, 190)])
    trunk(im, 670, 41, [[(646, -10, 14), (642, 160, 11), (624, 240, 12), (596, 326, 15)], [(698, -10, 14), (704, 150, 11), (720, 240, 12), (756, 326, 16)]],
        [([(634, -10, 11), (626, 76, 10), (610, 150, 8.5), (595, 220, 8.5), (574, 284, 10), (530, 318, 7), (462, 330, 2.5)], .4), ([(722, -10, 12), (728, 76, 10), (738, 150, 9.5), (752, 226, 10), (782, 290, 12), (826, 322, 12)], .3), ([(666, -10, 13), (662, 74, 11.5), (648, 128, 9.5), (643, 200, 9.5), (655, 262, 11), (634, 310, 12), (580, 334, 6.5), (514, 344, 2.4)], .3), ([(694, -10, 13), (694, 74, 11.5), (699, 140, 9.5), (690, 206, 9.5), (700, 268, 11.5), (724, 312, 12), (786, 336, 8)], .24)],
        [[(676, 20, 6), (674, 100, 5), (682, 130, 4.4), (666, 190, 4.4), (680, 280, 5.4), (668, 326, 6), (700, 346, 2.4)], [(712, -10, 5), (716, 90, 4.4), (740, 156, 3.8), (720, 204, 3.6), (728, 268, 4.4), (752, 322, 5.4)]],
        URO[4:], [(624, 0), (724, 0), (726, 190), (770, 322), (586, 322), (616, 190)])
    r = np.random.RandomState(7)
    for i in range(50):
        X = r.choice([r.uniform(4, 60), r.uniform(246, 580), r.uniform(246, 580), r.uniform(752, 798)]); y0 = 46 + r.uniform(-4, 14); L = r.uniform(24, 130) if r.rand() < .84 else 262; w = r.uniform(.55, 1.5) * (1.5 if L > 200 else 1); pts = [(X, y0, w), (X + r.uniform(-4, 4), y0 + L * .5, w * .9), (X + r.uniform(-5, 5), min(318, y0 + L), w * .55)]; d, s, t = stroke(W, H, pts, 10); m = d <= 1; shade(im, m, np.clip(.30 + .24 * s + .2 * (noise(W, H, 2, 5, i) - .5), .05, .8), MIKI, .3)
    return im


def kuwa(im, bx, by, X, Y, S, ang, tone, seed=0):
    """クワズイモ：大きなハートの葉。茎は (bx,by) から葉のつけねへ"""
    d, s, t = stroke(W, H, [(bx, by, 1.9), ((bx + X) / 2 + (X - bx) * .12, (by + Y) / 2 - 6, 1.6), (X, Y, 1.3)], 12); shade(im, d <= 1, np.clip(.46 - .3 * s, .1, .8), HA); paint(im, dil(d <= 1) & ~(d <= 1) & (im[..., 3] == 0), LINE)
    x, y = grid(W, H); a = math.radians(ang); dx, dy = x - X, y - Y; u = (dx * math.cos(a) + dy * math.sin(a)) / S; v = (-dx * math.sin(a) + dy * math.cos(a)) / S; prof = np.where(u > 0, .62 * np.clip(1 - u, 0, 1) ** .62 * (1 + .35 * u), .62 * np.sqrt(np.clip(1 - (np.abs(u) / .42) ** 2, 0, 1))); m = (np.abs(v) < prof) & (u < 1) & (u > -.42) & ~((u < -.02) & (np.abs(v) < -u * .55)); wv = .035 * np.sin(u * 26 + seed); m |= (np.abs(v) < prof + wv) & (u > .1) & (u < .97)
    vein = np.abs(((u + np.abs(v) * .75) * 6.2) % 1 - .5) < .10; k = tone + np.where(v < 0, 1.0, -.6) + np.where(np.abs(v) < .035, 2.4, 0) + np.where(vein, .9, 0) - np.where(np.abs(v) > prof - .07, .8, 0) + .8 * (noise(W, H, 6, 6, seed) - .5); paint(im, dil(m) & ~m, LINE); im[m, :3] = HA[np.clip(np.round(k[m]), 0, 8).astype(int)]; im[m, 3] = 255


def shida(im, x0, y0, ang, L, bend, tone):
    """しだ：両側に小さい葉"""
    a = math.radians(ang); X, Y = x0, y0; n = int(L / 2)
    for i in range(n):
        t = i / n; X += math.cos(a) * 2; Y -= math.sin(a) * 2; a -= math.radians(bend) / n; w = L * .20 * math.sin(min(1, t * 1.05 + .10) * math.pi) ** .8
        for sd in (-1, 1):
            for q in range(int(w)):
                ix, iy = int(X - math.sin(a) * sd * q + math.cos(a) * q * .5), int(Y - math.cos(a) * sd * q - math.sin(a) * q * .5)
                if 0 <= ix < W and 0 <= iy < H and (i % 2 == 0): im[iy, ix] = np.append(HA[int(np.clip(tone + (1 if sd * math.cos(a) > 0 else -1) + (1 if q > w * .6 else 0), 0, 8))], 255)
        ix, iy = int(X), int(Y)
        if 0 <= ix < W and 0 <= iy < H: im[iy, ix] = np.append(HA[min(8, tone + 2)], 255)


_tu = []
def tuti():
    """地面：苔と根、しだ、クワズイモ。下へ 140 点長く描いておく（画面が高い時のため）"""
    if _tu: return _tu[0]
    H = 500; im = blank(W, H); x, y = grid(W, H); e = 300 + 9 * (noise(W, 1, 60, 1.01, 3)[0] - .5) + 3 * (noise(W, 1, 9, 1.01, 5)[0] - .5); m = y > e[None, :]; dep = np.minimum((y - e[None, :]) / 60, 1) + np.maximum(y - 360, 0) / 190; f = fbm(W, H, 40, 4, 8, cy=11); v = .44 + .8 * (f - .5) + .24 * (noise(W, H, 2.2, 1.4, 4) - .5) - .16 * dep + np.where(y - e[None, :] < 2, .2, 0); shade(im, m, np.clip(v, .03, .95), KOKE[:7], .7)
    p = m & (np.abs(x - 400 - 26 * np.sin(y / 14)) < 40 + np.minimum(y - 300, 74) * 2.6 + 16 * (noise(W, H, 8, 5, 2) - .5)) & (y > e[None, :] + 3); shade(im, p, np.clip(.26 + .7 * (f - .5) + .006 * np.minimum(y - 300, 60) - .0030 * np.maximum(y - 360, 0) + .22 * (noise(W, H, 2.2, 1.3, 9) - .5), .03, .9), TSUCHI, .7)
    for sx, sy, a, b in ((398, 316, 13, 3.4), (424, 328, 16, 4.4), (386, 342, 20, 5.4), (420, 368, 26, 7), (372, 398, 31, 8.4), (446, 430, 36, 9.6)): q = ((x - sx) / a) ** 2 + ((y - sy) / b) ** 2 + (noise(W, H, 5, 3, sx) - .5) * .35; paint(im, (((x - sx - 1) / (a + 1)) ** 2 + ((y - sy - 1.6) / (b + .6)) ** 2) < 1.05, TSUCHI[0]); shade(im, q < 1, np.clip(.52 - .07 * (y - sy) + .24 * (noise(W, H, 2, 1.4, 6) - .5), .1, .95), ISHI, .4)
    _tu.append(im); return im


def l_tsuchi(): return tuti()[:360].copy()


def l_sita():
    im = tuti()[360:].copy(); r = np.random.RandomState(12)
    for i in range(26): X = r.choice([r.uniform(0, 250), r.uniform(560, 800)]); Y = r.uniform(24, 128); [shida(im, X, Y, a + r.uniform(-9, 9), r.uniform(15, 27), b, int(r.randint(1, 3))) for a, b in ((150, -60), (30, 60), (120, -50), (62, 50), (92, 10))]
    for a, b, yy in ((0, 230, 20), (570, 800, 18), (0, 200, 60), (600, 800, 66), (0, 260, 108), (540, 800, 112)): grass(im, a, b, yy, 77 + yy, HA, H=(4, 11), tone=(0, 3), n=int((b - a) * .3))
    return im


def l_kusa():
    """根もとの、しだと草（幹の手前）"""
    im = blank(W, H); r = np.random.RandomState(12)
    for i in range(40): X = r.choice([r.uniform(0, 330), r.uniform(480, 800)]); Y = r.uniform(312, 336); [shida(im, X, Y, a + r.uniform(-9, 9), r.uniform(12, 24), b, int(r.randint(2, 4))) for a, b in ((150, -60), (30, 60), (120, -50), (62, 50), (92, 10))]
    for a, b, yy in ((0, 330, 318), (470, 800, 318), (0, 360, 334), (450, 800, 334)): grass(im, a, b, yy, 31 + yy, HA, H=(3, 8), tone=(1, 5), n=int((b - a) * .35))
    return im


def l_ha():
    """上の葉のしげみ"""
    im = blank(W, H); r = np.random.RandomState(5); b = []
    for i in range(30): X = i * 28 - 6 + r.uniform(-8, 8); dip = 14 + 20 * abs((X - 400) / 400) ** 1.4 + 12 * r.rand(); b.append((X, dip * .5 - 2, r.uniform(26, 38), dip + 6, -.16 + .20 * r.rand()))
    crown(im, b, HA, 'gj', 5, L=(5, 8), W=(1.7, 2.7), dens=.38, light=(.30, -.6), lo=1, hi=6, down=60)
    for X, Y, rr, q in ((268, 66, 22, 13), (330, 58, 18, 11), (398, 70, 24, 12), (480, 74, 22, 12), (548, 62, 24, 13), (50, 60, 26, 15), (770, 66, 28, 15), (604, 84, 18, 10)): crown(im, [(X, Y, rr, q, -.02)], HA, 'gj', X, L=(5, 8), W=(1.7, 2.7), dens=.5, light=(.3, -.9), lo=1, hi=7, down=50)
    return im


def l_ue():
    """木の上のほう。幹が分かれて枝になり、葉がかぶさる。背景の上 440 点と、葉のしげみの下 44 点ぶん"""
    global W, H; H0 = H; H = 484; im = blank(W, H); r = np.random.RandomState(23); o = 440
    try:
        # 奥の暗い葉
        b = [(r.uniform(-20, 820), r.uniform(-10, 380), r.uniform(30, 48), r.uniform(20, 32), -.42 + .08 * r.rand()) for _ in range(46)]; crown(im, b, HA, 'gj', 71, L=(5, 8), W=(1.7, 2.7), dens=.34, light=(.30, -.6), lo=0, hi=3, down=60)
        # 枝
        for p, s in (([(150, o - 40, 40), (120, o - 150, 26), (60, o - 230, 18), (-30, o - 280, 12)], 1), ([(156, o - 60, 38), (176, o - 170, 28), (240, o - 262, 20), (330, o - 330, 11), (384, o - 346, 6), (436, o - 352, 2)], 2), ([(180, o - 120, 24), (150, o - 260, 20), (130, o - 380, 14), (120, o - 470, 10)], 3), ([(674, o - 40, 32), (690, o - 160, 23), (760, o - 240, 16), (840, o - 290, 12)], 4), ([(668, o - 60, 32), (640, o - 180, 23), (566, o - 256, 14), (510, o - 284, 7), (452, o - 296, 2)], 5), ([(664, o - 130, 19), (676, o - 270, 15), (668, o - 400, 11), (676, o - 470, 8)], 6)): root(im, p, 500 + s, .13, .60, rimlight=.22, moss=.45)
        # 幹（下の絵の幹へ、つづく）
        for i, (pts, ms) in enumerate((([(88, o - 2, 13), (92, o - 40, 13), (110, o - 120, 11), (92, o - 200, 8), (40, o - 250, 5)], .4), ([(206, o - 2, 12), (200, o - 50, 12), (184, o - 130, 11), (206, o - 220, 8), (270, o - 290, 5)], .3), ([(128, o - 2, 15), (130, o - 50, 15), (140, o - 140, 13), (146, o - 250, 9), (132, o - 360, 6)], .3), ([(170, o - 2, 14), (168, o - 50, 14), (164, o - 140, 12), (190, o - 230, 8), (250, o - 300, 5)], .24), ([(634, o - 2, 11), (640, o - 50, 11), (652, o - 130, 9), (620, o - 210, 7), (560, o - 262, 4)], .4), ([(722, o - 2, 11), (712, o - 50, 11), (694, o - 130, 10), (724, o - 210, 7), (780, o - 256, 5)], .3), ([(666, o - 2, 12), (668, o - 50, 12), (670, o - 150, 10), (674, o - 270, 7), (668, o - 380, 4)], .3), ([(694, o - 2, 12), (690, o - 50, 12), (680, o - 140, 10), (664, o - 230, 6)], .24))): root(im, pts, 520 + i, .17, .74, rimlight=.5, moss=ms)
        # たれる根
        for i in range(34): X = r.uniform(4, 796); y0 = r.uniform(20, 300); L = r.uniform(30, 120); w = r.uniform(.6, 1.4); d, s, t = stroke(W, H, [(X, y0, w), (X + r.uniform(-4, 4), y0 + L * .5, w * .9), (X + r.uniform(-5, 5), y0 + L, w * .5)], 10); shade(im, d <= 1, np.clip(.30 + .24 * s, .05, .7), MIKI, .3)
        # 手前の葉。すきまから、枝と空が見える
        b = []
        for cx, cy, n, sx, sy in ((30, 150, 9, 60, 34), (260, 70, 10, 80, 40), (430, 130, 10, 80, 44), (600, 60, 9, 76, 36), (780, 160, 8, 56, 40), (90, 20, 9, 80, 26), (450, 20, 9, 90, 24), (740, 24, 8, 70, 26), (340, 230, 7, 54, 28), (530, 236, 7, 58, 30), (20, 300, 7, 46, 34), (790, 310, 6, 40, 30), (400, 330, 7, 90, 24)):
            for _ in range(n): b.append((cx + r.normal() * sx * .6, cy + r.normal() * sy * .6, r.uniform(20, 32), r.uniform(13, 21), -.20 + .24 * r.rand()))
        crown(im, sorted(b, key=lambda q: q[1]), HA, 'gj', 77, L=(5, 8), W=(1.7, 2.7), dens=.40, light=(.30, -.8), lo=1, hi=7, down=55)
        # 下の絵の葉のしげみへ、つなぐ
        b = []
        for i in range(27):
            X = i * 31 - 4 + r.uniform(-9, 9); k = math.sin(i * 1.37 + .6) + .6 * math.sin(i * .61); b.append((X, o + 2 + r.uniform(-6, 6), r.uniform(24, 32), r.uniform(14, 19), -.24 + .10 * r.rand()))
            if k > .1: b.append((X + r.uniform(-8, 8), o - 18 - 22 * k + r.uniform(-5, 5), r.uniform(24, 38), r.uniform(14, 21), -.08 + .16 * r.rand()))
            if k < -.5: b.append((X + r.uniform(-6, 6), o + 18 - 8 * k, r.uniform(16, 24), r.uniform(10, 14), .02 + .08 * r.rand()))
        b.sort(key=lambda q: q[1]); crown(im, b, HA, 'gj', 79, L=(5, 8), W=(1.7, 2.7), dens=.40, light=(.30, -.7), lo=1, hi=6, down=60)
    finally: H = H0
    return im


def l_mae():
    im = blank(W, H)
    for q in ((30, 372, 16, 296, 40, 190, 2), (30, 372, 66, 300, 44, -14, 2), (30, 372, 38, 270, 38, -80, 3), (760, 372, 716, 304, 44, 196, 2), (760, 372, 790, 296, 46, -20, 2), (760, 372, 752, 268, 40, -100, 3)): kuwa(im, *q, seed=q[2])
    return im


def layers(): return [('oku', l_oku()), ('tsuchi', l_tsuchi()), ('miki', l_miki()), ('ha', l_ha()), ('kusa', l_kusa()), ('ue', l_ue()), ('mae', l_mae()), ('sita', l_sita())]


if __name__ == '__main__':
    import time; t = time.time(); L = layers(); o = blank(W, H)
    for n, im in L: over(o, im, 0, -440 if n == 'ue' else 0)
    t2 = blank(W, 800); s = niwa.l_sky(); over(t2, s, 0, 0); [over(t2, im, 0, 0 if n == 'ue' else 440) for n, im in L]; save(t2, 'out/gaju_tate.png')
    print(time.time() - t); save(o, 'out/gaju.png'); save(o, 'out/gaju2.png', 2)

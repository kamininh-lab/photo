# -*- coding: utf-8 -*-
"""影の群れ。墨でできた体に、月の青いふち。強敵は、影入道・折鶴。自分の影は、角崎卿の絵から作る（kumi.py）"""
import os as _o; _E = _o.path.dirname(_o.path.abspath(__file__)); _R = _o.path.normpath(_E + '/../../..')      # ここ（元の絵 src/・字体 ji/・途中の物 tmp/ は、手元だけ）と rebell_src
from px import *
SUMI = R('#05040f #0a0a1e #121632 #1c2850 #2c4478 #4670ac'); AO = '#7cc8ff'; ME = '#e8fbff'; KAMI = R('#3c4468 #6a7498 #9aa6c4 #c8d2e4 #eef4fc')


def me(im, pts, r=1.4, c=ME):
    h, w = im.shape[:2]; x, y = grid(w, h)
    for a, b in pts: paint(im, np.hypot((x - a), (y - b) * .8) < r + .9, '#3a8ae0'); paint(im, np.hypot((x - a), (y - b) * .8) < r, c)
def kage(w, h, m, seed=0, v=None, rim=AO):
    """墨の体：中は暗く、上のふちだけ月の青"""
    im = blank(w, h); x, y = grid(w, h); ys = np.where(m.any(1))[0]; q = (.62 - .5 * (y - ys.min()) / (ys.max() - ys.min() + 1) if v is None else v) + .22 * (noise(w, h, 6, 4, seed) - .5); shade(im, m, np.clip(q, .02, .95), SUMI, .5); up = m & ~np.roll(m, 1, 0); im[up, :3] = hx('#5a9ce4'); o = dil(m) & ~m; im = outline(im, '#2a5ab0')
    top = o & (y < ys.min() + (ys.max() - ys.min()) * .55); paint(im, top, rim); return im


def sumi(f):
    w, h = 26, 28; x, y = grid(w, h); k = f / 4 * 2 * math.pi; s = (0, 1.4, 0, -1)[f]; m = ((x - 13) / (8.2 + s * .5)) ** 2 + ((y - 17.5) / (7.6 - s * .5)) ** 2 < 1
    for i, (px, ph) in enumerate(((13, 12), (8.6, 7.5), (17.5, 8))): t = math.sin(k + i * 2) * 1.6; m |= (np.abs(x - px - t * (18 - y) * .12) < np.clip((y - 15 + ph) * .42, 0, 4)) & (y > 15 - ph) & (y < 18)
    for i in range(3): m |= np.hypot(x - 6.5 - i * 6.5, y - 24 - math.sin(k + i * 2.1) * 1) < 2.3
    im = kage(w, h, m, 3); me(im, [(11, 17), (16.5, 17)], 1.5); return im, 13, 26
def tori(f):
    w, h = 38, 36; x, y = grid(w, h); m = ((x - 20) / 9) ** 2 + ((y - 19 - (x - 20) * -.12) / 4.4) ** 2 < 1; m |= np.hypot(x - 28, y - 15.5) < 4.2; m |= poly(w, h, [(31, 13.5), (37, 16.5), (31, 18)]); m |= poly(w, h, [(13, 17), (3, 17), (6, 20), (2, 23), (13, 22)])
    T = ((-6, -16), (-10, -6), (-8, 13), (-11, 2))[f]; m |= poly(w, h, [(15, 18), (25, 18), (20 + T[0], 18 + T[1]), (14 + T[0], 18 + T[1] * .72)])
    if f != 2: m |= poly(w, h, [(19, 17), (26, 17), (27, 18 + T[1] * .9), (22, 18 + T[1] * .8)])
    im = kage(w, h, m, 5); me(im, [(29, 15)], 1.5); return im, 19, 30
def fude(f):
    """筆の影。穂先を地に引きずって歩き、溜めてから突っこむ"""
    w, h = 50, 58; x, y = grid(w, h); lean = (0, .05, 0, -.05, .28, -.32)[f]; cx = 25; im = blank(w, h); d = (x - cx) + (y - 50) * lean
    jiku = (np.abs(d) < 3.6) & (y > 5) & (y < 32); ho = (np.abs(d + math.sin(f * 1.6) * (y - 32) * .05) < np.clip(11 - np.abs(y - 39) * .62 - np.clip(y - 44, 0, 99) * .3, 0, 11)) & (y >= 30) & (y < 55); im = kage(w, h, ho, 7, .55 - .42 * (y - 30) / 25); j = blank(w, h); shade(j, jiku, np.clip(.75 - .09 * (d + 3.6), .05, .95), R('#1a1430 #342850 #56447c #8a74b4'), .3); paint(j, jiku & (np.abs(y - 9) < 1.2), '#e2ac38'); paint(j, jiku & (y > 28), '#b47c1e'); paint(j, jiku & (y > 30), '#6a4410'); over(im, outline(j, '#0a0a1e'), 0, 0); me(im, [(21 - lean * 10, 39), (29 - lean * 10, 39)], 1.9)
    for i in range(4): paint(im, np.hypot(x - 13 - i * 8 - f, y - 54 - (i + f) % 2) < 1.5, SUMI[2]) 
    return im, 25, 55
def ga(f):
    w, h = 34, 28; x, y = grid(w, h); k = (1, .72, .34, .72)[f]; im = blank(w, h)
    for s in (-1, 1):
        q = (x - 17) * s / k; m = ((q - 7) / 7.6) ** 2 + ((y - 10 + q * .22) / 6) ** 2 < 1; m |= ((q - 4.6) / 5) ** 2 + ((y - 18) / 4.8) ** 2 < 1; m &= (x - 17) * s > .2; z = kage(w, h, m, 9); mon = np.hypot(q - 8.4, y - 9) < 2.5; paint(z, m & mon, '#5ab0f4'); paint(z, m & (np.hypot(q - 8.4, y - 9) < 1.3), ME); paint(z, m & (np.abs(np.hypot(q - 3, y - 14) - 9.6) < .6), '#3a6cb8'); over(im, z, 0, 0)
    b = (np.abs(x - 17) < 1.7) & (y > 7) & (y < 21); paint(im, b, SUMI[1]); paint(im, b & (y.astype(int) % 3 == 0), SUMI[4]); me(im, [(15.7, 7.6), (18.5, 7.6)], .8); return im, 17, 26
def tanzaku(f):
    """短冊の影。五・七・五の列で歩く。紙には、読めない墨の字"""
    w, h = 24, 36; x, y = grid(w, h); a = (.10, 0, -.10, 0)[f]; d = x - 12 + (y - 18) * a; im = blank(w, h); m = (np.abs(d) < 6) & (y > 3) & (y < 29); shade(im, m, np.clip(.8 - .02 * (y - 3) - .03 * d, .05, .95), KAMI, .4); rs = np.random.RandomState(4)
    for i in range(6): yy = 14 + i * 2.4; paint(im, m & (np.abs(y - yy) < .9) & (np.abs(d - rs.uniform(-1.4, 1.4)) < rs.uniform(1, 3)), SUMI[2])
    paint(im, m & (y > 25.5), '#5a86c8'); paint(im, (np.abs(d) < 1) & (y < 5) & (y > 1), '#c8485a')
    for s in (-1, 1): paint(im, (np.abs(x - 12 - s * 3) < 1.1) & (y >= 28) & (y < 32 + (1 if (f % 2 == 0) == (s > 0) else -1)), SUMI[1])
    im = outline(im, '#10183a'); paint(im, np.hypot(d - 2.5, y - 9) < 1.6, '#0a0a1e'); paint(im, np.hypot(d + 2.5, y - 9) < 1.6, '#0a0a1e'); paint(im, np.hypot(d - 2.8, y - 8.6) < .8, '#4a9cf0'); paint(im, np.hypot(d + 2.2, y - 8.6) < .8, '#4a9cf0'); return im, 12, 32
def cho(f):
    """提灯の影。青い火を吐く。f = 2, 3 は、吐く前（口があく）"""
    w, h = 34, 44; x, y = grid(w, h); b = (0, -1, -1, 0)[f]; im = blank(w, h); yy = y - b; aku = f >= 2; r = 11 - .5 * np.abs(np.sin(yy * .95)); m = ((x - 17) / r) ** 2 + ((yy - 21) / 13) ** 2 < 1; shade(im, m, np.clip(.95 - np.hypot(x - 17, yy - 21) * .055, .05, .99), R('#142850 #1e4a86 #3a82c8 #7cc4f4 #d0f2ff'), .45); paint(im, m & (yy.astype(int) % 4 == 0), '#17386c')
    for c in (8.6, 33.4): paint(im, (np.abs(x - 17) < 6) & (np.abs(yy - c) < 1.6), SUMI[1])
    paint(im, (np.abs(x - 17) < 1) & (yy > 2) & (yy < 7), SUMI[3]); g = 4.4 if aku else 1.6; paint(im, ((x - 17) / 6.4) ** 2 + ((yy - 26) / g) ** 2 < 1, SUMI[0])
    if aku: paint(im, ((x - 17) / 3.4) ** 2 + ((yy - 27.4) / 2) ** 2 < 1, '#e8fbff')
    im = outline(im, '#0a1030')
    for s in (-1, 1): paint(im, np.hypot(x - 17 - s * 4.4, yy - 18) < 2.5, SUMI[0]); paint(im, np.hypot(x - 17 - s * 4.2, yy - 17.7) < 1.1, ME)
    return im, 17, 42
def fukuro(f):
    """歌袋。金の袋に、足がはえて逃げる"""
    w, h = 36, 38; x, y = grid(w, h); b = (0, -1.5, 0, -1)[f]; yy = y - b; im = blank(w, h); m = ((x - 18) / (12 - .25 * np.abs(yy - 24))) ** 2 + ((yy - 22) / 10) ** 2 < 1; m |= (np.abs(x - 18) < 5 + (12 - yy) * .6) & (yy > 5) & (yy < 13); shade(im, m, np.clip(.95 - .045 * (yy - 5) - .025 * (x - 12), .03, .97), R('#5a2c0c #96581a #d0902c #f4c850 #ffeaa0'), .4); paint(im, m & (np.abs(yy - 12.5) < 1.3), '#b83450'); paint(im, (np.hypot(x - 18, yy - 12.5) < 2.4), '#e65a60')
    for px, py in ((12, 21), (24, 24), (17, 28)): paint(im, m & (np.abs(np.hypot(x - px, yy - py) - 2.2) < .7), '#fffbe2')
    for s in (-1, 1): k = (f % 2 == 0) == (s > 0); paint(im, (np.abs(x - 18 - s * 5) < 1.4) & (yy > 30) & (y < (36 if k else 33.5)), '#3a1c08'); paint(im, (np.abs(x - 18 - s * 5 - 1) < 2.3) & (np.abs(y - (35.4 if k else 33)) < 1.1), '#3a1c08')
    im = outline(im, '#2a1206'); paint(im, np.hypot(x - 15, yy - 19) < 1.5, '#2a1206'); paint(im, np.hypot(x - 22, yy - 19) < 1.5, '#2a1206'); return im, 18, 36


def nyudo(f):
    """影入道。海から立つ、墨の大入道。f = 0,1 歩く、2 溜め、3 吐く"""
    w, h = 132, 122; x, y = grid(w, h); k = (0, 1.5, -3, 2)[f]; cy = 54 - k; m = ((x - 66) / 40) ** 2 + ((y - cy) / 40) ** 2 < 1; n = noise(w, h, 17, 11, 21 + f); half = 41 + (y - 60) * .30 + (n - .5) * 9; m |= (np.abs(x - 66) < half) & (y > 56) & (y < 104 + 4 * np.sin(x * .25 + f * 1.6))
    for s in (-1, 1): px = 66 + s * (48 + k); py = (80, 78, 46, 84)[f]; m |= np.hypot((x - px) / 1.1, y - py) < 12; q, _, _ = stroke(w, h, [(66 + s * 34, 74, 13), (66 + s * 47, (74 + py) / 2, 10), (px, py, 11)], 10); m |= q < 1
    v = .60 - .0042 * (y - 14) - .006 * np.abs(x - 52); im = kage(w, h, m, 31, np.clip(v, .04, .9)); ring = m & (np.abs(((y + 3 * np.sin(x * .09 + f)) % 15) - 7) < .8) & (y > 88); paint(im, ring, '#2c4c8c')
    for s in (-1, 1): ex = 66 + s * 15; ey = cy - 3; paint(im, ((x - ex) / 9) ** 2 + ((y - ey) / (7.4 if f != 2 else 3.6)) ** 2 < 1, '#0a1a44'); paint(im, ((x - ex) / 7.4) ** 2 + ((y - ey) / (5.9 if f != 2 else 2.4)) ** 2 < 1, '#4aa4f4'); paint(im, np.hypot(x - ex, y - ey) < (4 if f != 2 else 2), '#e8fbff'); paint(im, np.hypot(x - ex - 1, y - ey) < (1.6 if f != 2 else .9), '#0a1030')
    g = (2.4, 2.4, 1.6, 11)[f]; paint(im, ((x - 66) / (13 if f < 3 else 15)) ** 2 + ((y - cy - 18) / g) ** 2 < 1, '#02020a')
    if f == 3: paint(im, ((x - 66) / 9) ** 2 + ((y - cy - 21) / 6) ** 2 < 1, '#3a8ae0'); paint(im, ((x - 66) / 5.4) ** 2 + ((y - cy - 22) / 3.6) ** 2 < 1, ME)
    for i in range(9): X = 18 + i * 12; Y = 106 + 3 * math.sin(i * 1.7 + f * 1.5); paint(im, (np.hypot((x - X) / 1.9, y - Y) < 3.6), '#9ad4f8'); paint(im, (np.hypot((x - X) / 1.9, y - Y - 1.2) < 3.1), '#2c5ca8')
    return im, 66, 106
def turu(f):
    """折鶴。黒い千代紙で折った、大きな鶴。f = 0〜3 はばたき、4 とびこむ"""
    w, h = 150, 112; im = blank(w, h); P = ['#070a1c', '#10183a', '#1c2c5c', '#2c4a8c', '#4878c0']; a = (-30, -12, 14, -4, -6)[f]; cx, cy = 74, 64
    def men(pts, c, e='#8fd4ff'):
        m = poly(w, h, pts); paint(im, m, P[c]); x, y = grid(w, h); tx = ((x.astype(int) * 3 + y.astype(int) * 5) % 17 == 0) & m; paint(im, tx, P[min(4, c + 1)])
        for (x0, y0), (x1, y1) in zip(pts, pts[1:] + pts[:1]): n = int(max(abs(x1 - x0), abs(y1 - y0))) + 1; [im.__setitem__((min(h - 1, max(0, int(y0 + (y1 - y0) * i / n))), min(w - 1, max(0, int(x0 + (x1 - x0) * i / n)))), (*hx(e), 255)) for i in range(n + 1)]
    men([(cx + 2, cy), (cx - 6, cy - 6), (26 if f < 4 else 12, cy + a * 1.0 - 8)], 1); men([(cx - 14, cy + 4), (cx - 24, cy + 12), (6, cy - 26)], 2); men([(cx - 14, cy + 4), (cx - 2, cy + 13), (6, cy - 26)], 1)
    men([(cx + 10, cy), (cx + 22, cy + 10), (128, cy - 30)], 2); men([(cx + 10, cy), (cx + 16, cy + 1), (128, cy - 30)], 3); men([(128, cy - 30), (122, cy - 24), (146, cy - 17)], 4)
    NE = ((-26, -58), (-52, -34), (-50, 30), (-56, -6), (-64, -18))[f]; NO = ((20, -56), (30, -40), (22, 24), (32, -12), (-30, -34))[f]; near = (cx + NE[0], cy + NE[1]); far = (cx + NO[0], cy + NO[1])
    if f != 2: men([(cx - 14, cy + 2), (cx + 15, cy + 2), far], 1); men([(cx + 1, cy + 4), (cx + 15, cy + 2), far], 2)
    men([(cx - 24, cy + 12), (cx - 2, cy - 7), (cx + 24, cy + 11), (cx, cy + 25)], 1); men([(cx - 2, cy - 7), (cx + 24, cy + 11), (cx, cy + 25)], 0)
    men([(cx - 23, cy + 9), (cx + 2, cy + 14), near], 4); men([(cx + 2, cy + 14), (cx + 19, cy + 8), near], 3); x, y = grid(w, h); paint(im, np.hypot(x - 130, y - cy + 25) < 1.9, '#e8fbff'); return outline(im, '#0a1030'), cx, cy + 36
def sika(f):
    """鹿の群れの一頭。紅葉の色の光"""
    w, h = 62, 50; m = np.zeros((h, w), bool); x, y = grid(w, h)
    def L(pts): q, _, _ = stroke(w, h, pts, 8); return q < 1
    b = (0, -2, -1, 1)[f]; m |= L([(16, 24 + b, 6), (28, 24 + b, 6.4), (39, 22 + b, 6)]); m |= L([(40, 20 + b, 4.4), (47, 11 + b, 3)]); m |= L([(47, 10 + b, 3.2), (54, 12 + b, 1.6)]); m |= L([(12, 21 + b, 1.8), (8, 18 + b, 1.2)])
    for p in ([(46, 8 + b, .9), (42, 2 + b, .8), (37, 1 + b, .6)], [(43, 4 + b, .8), (45, 0 + b + 1, .6)], [(48, 8 + b, .9), (50, 3 + b, .7), (54, 1 + b + .5, .6)]): m |= L(p)
    for (X, d1, d2) in (((15, -9, -13), (19, 7, 11), (37, -6, -4), (41, 9, 14)), ((15, -3, -8), (19, 2, 3), (37, 2, -3), (41, 4, 6)), ((15, 8, 12), (19, -6, -10), (37, 8, 13), (41, -5, -9)), ((15, 3, 1), (19, -2, -5), (37, -2, 2), (41, 1, -2)))[f]: m |= L([(X, 27 + b, 2.2), (X + d1 * .6, 35 + b, 1.5), (X + d2, 43, 1)])
    im = blank(w, h); shade(im, m, np.clip(.95 - .018 * y, .1, .95), R('#a83a20 #e0702c #ffb050 #ffe0a0 #fffbe8'), .5); return outline(im, '#7a2414'), 30, 45


if __name__ == '__main__':
    b = blank(760, 520); b[...] = (70, 80, 118, 255); Y = 4
    for fn, n in ((sumi, 4), (tori, 4), (ga, 4), (tanzaku, 4), (fude, 6), (cho, 4), (fukuro, 4), (sika, 4)):
        pass
    X = 4; Y = 4; H = 0
    for fn, n in ((sumi, 4), (tori, 4), (ga, 4), (tanzaku, 4), (fude, 6), (cho, 4), (fukuro, 4), (sika, 4), (nyudo, 4), (turu, 5)):
        for f in range(n):
            a = fn(f)[0]
            if X + a.shape[1] > 756: X = 4; Y += H + 4; H = 0
            over(b, a, X, Y); X += a.shape[1] + 3; H = max(H, a.shape[0])
    save(b[:420], _E + '/tmp/teki.png', 2)

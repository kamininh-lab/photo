# -*- coding: utf-8 -*-
"""夜の入り江。上に星空と、入り組んだ岸（加計呂麻の、リアス式の山なみ）、水の下に、白く弱ったサンゴ。同じ形の、色のもどったサンゴ（iki）も作る"""
import os as _o; _E = _o.path.dirname(_o.path.abspath(__file__)); _R = _o.path.normpath(_E + '/../../..')      # ここ（元の絵 src/・字体 ji/・途中の物 tmp/ は、手元だけ）と rebell_src
from px import *
import sys
SORA = R('#070a22 #0b1030 #101840 #182452 #223466 #2e4878 #42608c'); MIZU = R('#040a22 #06122e #081c3e #0a2a52 #0c3a66 #10507c #187094 #2c96b0')
SIRO = R('#3c4674 #5a6a98 #8294b8 #acc0d6 #d4e2ec #f8fcff')
IKI = [R('#5a1444 #9c2458 #dc4870 #ff7c8c #ffb0a8 #ffe4d4'), R('#1c2470 #2c4cb0 #3c84e0 #5cb8f8 #a0e4ff #e8fcff'), R('#6a3410 #a86018 #e49c28 #ffcc48 #ffe880 #fffbd4'), R('#3c1c6c #6a38a8 #a060dc #cc90f4 #e8c0ff #fbecff'), R('#0c4848 #147c70 #28b490 #64e0ac #b0f8cc #f0fff0')]


def eda(seed, h, w=None, futo=3.2):
    """枝サンゴ。返り：形と明るさ"""
    w = w or int(h * 1.3); r = np.random.RandomState(seed); W, H = w + 40, int(h * 1.5) + 12; x, y = grid(W, H); best = np.full((H, W), 1e9); V = np.zeros((H, W)); L = [(W / 2, H - 2., -math.pi / 2, h * .30, futo, 0)]
    while L:
        X, Y, a, l, t, d = L.pop(0); X2, Y2 = X + math.cos(a) * l, Y + math.sin(a) * l; dx, dy = X2 - X, Y2 - Y; ll = dx * dx + dy * dy; k = np.clip(((x - X) * dx + (y - Y) * dy) / ll, 0, 1); px, py = x - X - dx * k, y - Y - dy * k; rr = t * (1 - .22 * k); q = np.hypot(px, py) / rr; m = (q < 1) & (q < best + .25); best[m] = q[m]; V[m] = (.56 - .30 * (px / rr) * .8 - .22 * (py / rr) + .04 * d)[m]
        if d < 5 and l > 3.4:
            n = 3 if d == 0 else 2 if r.rand() < .86 else 1
            for i in range(n): L.append((X2, Y2, a * .86 - math.pi / 2 * .14 + (i - (n - 1) / 2) * r.uniform(.55, .95) + r.uniform(-.2, .2), l * r.uniform(.68, .92), max(1.15, t * .80), d + 1))
        else: q = np.hypot(x - X2, y - Y2) < max(1.1, t * .8); V[q] = .92; best[q] = 0
    return best < 1, V


def taku(seed, w):
    """テーブルサンゴ。段になった、ひらたい皿"""
    r = np.random.RandomState(seed); H = int(w * .62) + 10; W = w + 12; x, y = grid(W, H); m = np.zeros((H, W), bool); V = np.zeros((H, W)); n = 3 if w > 70 else 2
    d, _, _ = stroke(W, H, [(W / 2, H, w * .07), (W / 2, H * .3, w * .05)]); q = d < 1; m |= q; V[q] = .22
    for i in range(n):
        cy = H - 6 - (i + .6) * (H - 12) / n; cx = W / 2 + r.uniform(-.08, .08) * w; rw = w * (.5 - .10 * i) * r.uniform(.9, 1); rh = rw * .23 + 2; e = ((x - cx) / rw) ** 2 + ((y - cy) / rh) ** 2; wv = 1 + .10 * np.sin(np.arctan2((y - cy) / rh, (x - cx) / rw) * 17 + seed); q = e < wv; sita = (((x - cx) / rw) ** 2 + ((y - cy - 3) / rh) ** 2 < wv) & ~q; m |= sita; V[sita] = .10; m |= q; V[q] = (.60 - .22 * (x - cx) / rw - .1 * (y - cy) / rh + .22 * ((np.hypot((x - cx) / rw, (y - cy) / rh) * 9 % 1) > .55) - .1)[q]; f = q & ~np.roll(q, 1, 0); V[f] = .97
    return m, V
def nou(seed, w):
    """のうサンゴ。まるい山に、迷路のようなみぞ"""
    H = int(w * .62) + 4; W = w + 4; x, y = grid(W, H); e = ((x - W / 2) / (w / 2)) ** 2 + ((y - H) / (H - 3)) ** 2; m = e < 1; z = fbm(W, H, 7, 2, seed); v = .74 - .36 * (y - 3) / H - .24 * (x - W / 2) / (w / 2) - .34 * (np.abs(z - .5) < .035); return m, v
def ougi(seed, h):
    """うちわのような、ヤギのなかま（すきまのある扇）"""
    W = int(h * 1.5); H = h + 4; x, y = grid(W, H); cx = W / 2; q = np.hypot((x - cx) / 1.1, y - H); a = np.arctan2(y - H, x - cx); z = noise(W, H, 6, 6, seed); m = (q < h * (.82 + .24 * z)) & (np.abs(a + math.pi / 2) < 1.1); s = (np.abs(((a * 11 + q * .10 + z) % 1) - .5) < .22) | (np.abs(((q * .16 + z * .7) % 1) - .5) < .14); return m & s, .52 - .25 * (x - cx) / W + .3 * (1 - y / H)


def soko(W, H, seed, scale, iki, ku=0., hiro=None):
    """海の底のならび。ku = 遠さ（水の色にまぜる）。まん中（盤のうしろ）は低く"""
    im = blank(W, H); r = np.random.RandomState(seed); x, y = grid(W, H); z = fbm(W, 1, 60, 3, seed)[0]; yy = H - (14 + 26 * z + 16 * np.abs(np.arange(W) / W * 2 - 1) ** 1.6) * scale; g = y > yy[None, :]; GR = R('#0a1836 #12264a #1e3a60 #30547a #4a7896') ; shade(im, g, np.clip(.72 - (y - yy[None]) / 46 + .3 * (fbm(W, H, 9, 3, seed + 3) - .5), .03, .95), GR, .8); L = []
    n = int(W / (19 * scale)); 
    for i in range(n): X = (i + r.uniform(.1, .9)) * W / n; k = r.choice(4, p=[.50, .17, .20, .13]); naka = 1 - math.exp(-((X / W - .5) / .20) ** 2); s = scale * r.uniform(.75, 1.2) * (.55 + .6 * naka); L.append((X, k, s, r.randint(5), r.randint(9999)))
    L.sort(key=lambda t: t[2] * (.7 + .3 * math.sin(t[0])))
    for X, k, s, c, sd in L:
        m, v = (eda(sd, int(62 * s), futo=3.4 * s ** .5) if k == 0 else taku(sd, int(72 * s)) if k == 1 else nou(sd, int(46 * s)) if k == 2 else ougi(sd, int(48 * s))); o = blank(m.shape[1], m.shape[0]); shade(o, m, np.clip(v, .03, .97), IKI[c] if iki else SIRO, .45); o = outline(o, '#0a1434' if not iki else '#12103a'); Y = int(yy[min(W - 1, max(0, int(X)))]) + 5; over(im, o, int(X - o.shape[1] / 2), Y - o.shape[0])
    for X, k, s, c, sd in L[::3]:      # 手前の小さなかけら
        m, v = nou(sd + 1, int(14 * s) + 5); o = blank(m.shape[1], m.shape[0]); shade(o, m, np.clip(v - .1, .03, .97), IKI[(c + 2) % 5] if iki else SIRO, .4); over(im, outline(o, '#0a1434'), int(X + 20 * s), H - int((3 + 9 * ((X * 7.3) % 1)) * scale) - m.shape[0] + 2)
    if ku: m = im[..., 3] > 0; t = np.array(hx('#0e3e66'), float); im[m, :3] = np.round(im[m, :3] * (1 - ku) + t * ku)
    return im


ASA = R('#1c2458 #34326c #5c4484 #94588c #d07888 #f4a48c #ffd4a4 #fff0cc')
def yama(W, H, seed, taka, c, sita):
    """岸の山。まん中（海峡の口）へ向かって低くなる"""
    x = np.arange(W) / W; k = np.abs(x * 2 - 1); h = taka * (.06 + 1.1 * k ** .9) * (.55 + .9 * fbm(W, 1, 90, 4, seed)[0]); im = blank(W, H); X, y = grid(W, H); t = sita - h[None]; m = (y > t) & (y < sita); z = fbm(W, H, 8, 3, seed + 5); shade(im, m, np.clip(.75 - (y - t) / 34 + .7 * (z - .5), .03, .95), c, .7); return im


def ue(W, h, asa=False):
    """空と岸。h = 水面の高さ"""
    im = blank(W, h); x, y = grid(W, h); ama = np.exp(-((y - h * .36 + (x - W * .5) * .16) / (h * .22)) ** 2) * (.35 + .8 * fbm(W, h, 60, 4, 8)); shade(im, np.ones((h, W), bool), np.clip(.04 + .72 * (y / h) ** 1.7 + .30 * ama, .01, .98), SORA, .9, n=8) if not asa else shade(im, np.ones((h, W), bool), np.clip(.02 + .93 * (y / h) ** 1.5 + .22 * ama * (1 - y / h) - .10 * np.abs(x / W - .5), .01, .98), ASA, .9, n=8); r = np.random.RandomState(12)
    for i in range(int(W * h / 260) if not asa else 60):
        X, Y = r.randint(W), int(r.rand() ** 1.2 * h * .86); c = ('#5c74ac', '#8ca8d8', '#d8ecff', '#fff4d8')[min(3, int(r.rand() ** 1.7 * 4))]; im[Y, X, :3] = hx(c)
        if r.rand() < .05 and 1 < X < W - 2 and 1 < Y < h - 2: im[Y, X, :3] = 255; im[Y - 1:Y + 2, X, :3] = np.maximum(im[Y - 1:Y + 2, X, :3], 150); im[Y, X - 1:X + 2, :3] = np.maximum(im[Y, X - 1:X + 2, :3], 150)
    over(im, yama(W, h, 21, h * .46, R('#101c40 #16264c #1e3258 #283e66') if not asa else R('#2c3468 #40447c #5c588c #84709c'), h), 0, 0); over(im, yama(W, h, 34, h * .36, R('#060c20 #0a142c #0e1c38 #142846') if not asa else R('#141c44 #1c2850 #2a385e #3e4a70'), h), 0, 0); return im


def sita(W, H):
    """水の中の色と、さしこむ光"""
    im = blank(W, H); x, y = grid(W, H); v = .90 * np.exp(-y / (H * .42)) + .06; v += .05 * (fbm(W, H, 120, 3, 5, cy=30) - .5) * 2
    for i, (a, w) in enumerate(((.12, 20), (.24, 10), (.33, 26), (.55, 14), (.68, 28), (.80, 9), (.92, 20))): s = x - W * a - y * .30; v += .11 * np.exp(-(s / (w + y * .07)) ** 2) * np.exp(-y / (H * .55))
    shade(im, np.ones((H, W), bool), np.clip(v, .01, .97), MIZU, .95, n=8); return im


def zenbu():
    """空と岸（下のはし = 水面）、水、白いサンゴ、色のもどったサンゴ"""
    W, D = 800, 190; o = []
    for iki in (0, 1): q = blank(W, D); over(q, soko(W, D - 34, 5, .62, iki, .50), 0, 8); over(q, soko(W, D, 11, 1.0, iki, .0), 0, 0); o.append(q)
    return ue(W, 190), sita(W, 560), o[0], o[1], ue(W, 190, True)


def sango(n, k, iro):
    """盤のますの、サンゴのひとかけ。iro = -1 なら白い"""
    m, v = (eda(40 + k * 7, int(n * .82), int(n * .8), n * .075) if k < 3 else nou(5, int(n * .9))); P = SIRO if iro < 0 else IKI[(0, 1, 2)[iro]]; o = blank(m.shape[1], m.shape[0]); shade(o, m, np.clip(v, .03, .97), P, .3); o, _, _ = trim(o); r = blank(n, n); over(r, o, (n - o.shape[1]) // 2, n - o.shape[0]); return r


if __name__ == '__main__':
    s, m, a, b, c = zenbu(); save(c, _E + '/tmp/o/asa.png'); q = blank(800, 360)
    for i, r in enumerate((a, b)): over(q, m, 0, 92); over(q, s, 0, 92 - 190); over(q, r, 0, 170); save(q, f_E + '/tmp/o/umi{i}.png', 1)


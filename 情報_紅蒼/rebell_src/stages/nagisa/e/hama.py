# -*- coding: utf-8 -*-
"""背景：与論の南の浜。夜（月と、帝国の見はり塔）と、夜明け。960×800（上の 440 は、縦の画面で見える空）"""
import os as _o; _E = _o.path.dirname(_o.path.abspath(__file__)); _R = _o.path.normpath(_E + '/../../..')      # ここ（元の絵 src/・字体 ji/・途中の物 tmp/ は、手元だけ）と rebell_src
from ki import *
from functools import lru_cache
W, UE, H = 960, 440, 360; HH = UE + H; HZ = UE + 196      # HZ = 水平線
TX, TY = 236, UE + 62                                       # 月
NS = R('#050820 #07102e #0a193e #0d244f #113260 #184474 #23598a #3674a0 #5896b4')
NU = R('#040a22 #06122f #091d42 #0c2b56 #113d6b #19557f #2a7494 #4b9cab #8accc4 #dcfbe8')
SU = R('#0a0e2a #11183c #1a2450 #263464 #364877 #4b608b #677ca0 #8a9cb6 #b4c1cc')
AS = R('#26306a #3c4280 #5a5494 #7f68a2 #a87fa9 #cf98a8 #eeb5a2 #fbd2a4 #ffeab8')          # 朝の空
AU = R('#1d3c70 #28548a #3673a0 #4a94b0 #69b3b8 #94cebe #c6e2c0 #f2e6b8 #fff4cc #ffffff')
AM = R('#4a4064 #655476 #836a86 #a38492 #c29f9b #dbbaa4 #eed3b2 #f9e6c6 #fff4dc')
KG = R('#04071a #070d26 #0b1634 #122244 #1b3154 #294664 #3f6178 #62848e'); KA = R('#241c40 #352a52 #483c62 #5c5470 #707078 #8c9282 #adb48c #d2d2a0')


def kisi():
    """波うちぎわの x（高さごと）。遠くは右、手前は左へ"""
    y = np.arange(HH) + .5; t = np.clip((y - HZ - 4) / (HH - HZ - 4), 0, 1); return 690 - 470 * t ** .42 + 9 * np.sin(y * .11) * t - 30 * np.sin(t * 7) * t


def sora(asa):
    x, y = grid(W, HH); t = y / HZ; P = AS if asa else NS; v = (.06 + .90 * t ** 3.0) if asa else (.06 + .62 * t ** 2.6)
    if asa: v += .30 * np.exp(-(((x - 330) / 300) ** 2 + ((y - HZ) / 90) ** 2))
    else:
        v += .30 * np.exp(-((np.hypot(x - TX, (y - TY) * 1.1)) / 120) ** 1.3)
        u = (x - 560) * .55 + (y - 300) * .83; s = (x - 560) * .83 - (y - 300) * .55; g = np.exp(-(u / 78) ** 2) * (.5 + .9 * fbm(W, HH, 120, 4, 8)) - .34 * np.exp(-((u + 10 * np.sin(s * .02)) / 17) ** 2) * fbm(W, HH, 46, 3, 12); v += .24 * np.clip(g, 0, 1) * (t < 1)      # 天の川
    v += (fbm(W, HH, 150, 3, 5, cy=20) - .5) * .10; im = blank(W, HH); shade(im, y < HZ, np.clip(v, .02, .97), P, 1.0, n=8)
    if not asa:
        r = np.random.RandomState(5)
        for _ in range(620):
            a, b, k = int(r.rand() * W), int(r.rand() * (HZ - 20)), r.rand(); 
            if np.hypot(a - TX, b - TY) < 46: continue
            c = NS[8] if k < .5 else R('#b8d4e6')[0] if k < .86 else R('#ffffff')[0]; im[b, a, :3] = c
            if k > .975:
                for q in ((0, 1), (1, 0), (0, -1), (-1, 0)): im[min(HH - 1, max(0, b + q[0])), (a + q[1]) % W, :3] = NS[7]
        m = moon(25, R('#8ea6c4 #a9bdd2 #c3d3de #dae5e6 #ebf1ea #f6f8ec #ffffff')); over(im, m, TX - m.shape[1] // 2, TY - m.shape[0] // 2)
    # 雲：水平線の上に、ひくく長く
    cl = clouds(W, HH, [(90, HZ - 4, 300, 26, .36), (400, HZ - 2, 260, 20, .34), (700, HZ - 3, 380, 34, .30), (900, HZ - 30, 260, 30, .24), (560, HZ - 62, 200, 12, .28)], P=R('#3a3a72 #56508a #7c6a9e #a886a8 #d4a2a6 #f4c0a2 #ffdcae #fff2cc') if asa else R('#0a1738 #0e2148 #143058 #1d426b #2b5a80 #417a98 #6ca2b2 #a8cfd0'), light=(-.6, -.7), seed=4, fade=12); over(im, cl, 0, 0)
    # 海の向こうの、うすい島かげ
    n = fbm(W, 1, 90, 4, 21)[0]; e = HZ - 7 * np.clip(n * 2.2 - .6, 0, 1.2) * np.exp(-((np.arange(W) - 470) / 130.) ** 2) * 1.5; paint(im, (y > e[None, :]) & (y < HZ), AS[3] if asa else NS[3]); return im


def umi(im, asa):
    x, y = grid(W, HH); d = y - HZ; P = AU if asa else NU; m = d >= 0; per = 1 + d / 22.; n1 = np.zeros((HH, W)); r0 = HZ
    for i, (a, b, c0, c1) in enumerate(((0, 14, 10, 1.1), (14, 44, 22, 1.7), (44, 100, 44, 3.0), (100, 200, 74, 5.0))): k = (d >= a) & (d < b); n1 = np.where(k, noise(W, HH, c0, c1, 31 + i), n1)
    v = (.66 - .0021 * d if asa else .20 + .0007 * d) + .24 * (n1 - .5) + .10 * (fbm(W, HH, 160, 3, 9, cy=14) - .5); sx = TX if not asa else 330; w = 15 + d * .42; q = np.exp(-((x - sx - 8 * np.sin(d * .14)) / w) ** 2); v += q * (n1 > (.50 if not asa else .56)) * (.62 if not asa else .34) * np.clip(1.1 - d / 230, .35, 1); v += .12 * np.exp(-((x - sx) / (120 + d)) ** 2)
    # 浅い所は、明るい青緑に
    K = kisi(); dd = (K[:, None] - x); v += (.20 if not asa else .22) * np.exp(-np.clip(dd, 0, 999) / (26 + np.maximum(d, 0) * .5)) * (d > 3); shade(im, m, np.clip(v, .03, .98), P, .55); paint(im, (d >= 0) & (d < 1), P[6])
    # 沖のリーフに、くだける白波
    g = (np.abs(d - 9 - 2 * np.sin(x * .03)) < 1.0) & (noise(W, HH, 26, 1.01, 77) > .52) & (x < 640); paint(im, g, P[8])


def suna(im, asa):
    x, y = grid(W, HH); K = kisi()[:, None]; d = x - K; t = np.clip((y - HZ) / (HH - HZ), 0, 1); P = AM if asa else SU; top = HZ + 5 - 34 * ss(600, 900, x) - 10 * np.sin(x * .018) * ss(640, 800, x); m = (d > 0) & (y > top) | (x > 690) & (y > top)
    f = fbm(W, HH, 70, 4, 8, cy=12); rip = np.sin((y * 1.0 + 7 * (noise(W, HH, 46, 9, 6) - .5) + .05 * x) * (1.5 - .6 * t)); v = (.56 if asa else .40) + .40 * (f - .5) + .07 * rip * t + .12 * (noise(W, HH, 2.2, 1.3, 4) - .5) + .10 * np.exp(-((x - 430) / 190.) ** 2) - .10 * ss(600, 900, x); v = np.where(y < top + 2, v + .2, v)
    nure = np.clip(1 - d / (16 + 46 * t), 0, 1); v -= .20 * nure * (x < 760); shade(im, m, np.clip(v, .05, .96), P, .6)
    # ぬれた砂に、空がうつる
    q = m & (nure > .35) & (x < 760) & (noise(W, HH, 30, 2.4, 41) > .58); shade(im, q, np.clip(.50 + .5 * (noise(W, HH, 9, 1.3, 42) - .5), .1, .9), AU if asa else NU, .6)
    r = np.random.RandomState(6)      # 貝がら、サンゴのかけら、星砂
    for _ in range(260):
        b = int(HZ + 20 + (HH - HZ - 24) * r.rand() ** .7); k = K[b, 0]; a = int(r.uniform(k + 30, W - 4)); s = 1 + int((b - HZ) / 90. * 2 * r.rand())
        if a + s + 1 < W and m[b, a]: im[b, a:a + s + 1, :3] = P[7]; im[min(HH - 1, b + 1), a:a + s + 1, :3] = P[2]


def adan(im, cx, by, h, sd, P, flip=1):
    """アダンの木。タコの足のような支えの根と、とげのある細長い葉"""
    r = np.random.RandomState(sd); x, y = grid(im.shape[1], im.shape[0]); B = R('#05081a #0a1226 #131e36 #20304a #32465e #4c6476') if P is KG else R('#2c2240 #40324e #58465a #756068 #967e7a #b89e8a')
    def eda(pts, k=0): d, s, t = stroke(im.shape[1], im.shape[0], pts); rg = np.sin(t * h * 1.4) * .08; shade(im, d < 1, np.clip(.42 - .30 * s * flip + rg, .05, .95), B, .3)
    for i in range(7): a = (i - 3) * h * .085; eda([(cx, by - h * .36, 2.6), (cx + a * .7, by - h * .16, 2.0), (cx + a * 1.15, by + r.uniform(-1, 3), 1.5)])
    top = (cx - flip * h * .10, by - h * .66); eda([(cx, by - h * .2, 4.4), (cx + flip * 3, by - h * .42, 4.0), (*top, 3.4)]); tips = []
    for a, l in ((-.5, .30), (.55, .34), (.05, .42)): q = (top[0] + np.sin(a) * h * l, top[1] - np.cos(a) * h * l); eda([(*top, 3.2), ((top[0] + q[0]) / 2 + 2, (top[1] + q[1]) / 2 + 2, 2.8), (*q, 2.4)]); tips.append(q)
    L = []
    for q in tips:
        for i in range(34): a = r.uniform(-.3, np.pi + .3); L.append((q, a, r.uniform(.30, .46) * h, r.rand()))
    L.sort(key=lambda z: z[3])
    for (qx, qy), a, l, k in L:
        px, py = qx, qy; g = 0; n = int(l)
        for j in range(n):
            t = j / n; px += np.cos(a); py -= np.sin(a) - g; g += .9 / l * (.5 + abs(np.cos(a))); w = 2 if t < .6 else 1
            for o in range(w):
                X, Y = int(px), int(py + o)
                if 0 <= X < im.shape[1] and 0 <= Y < im.shape[0]: im[Y, X] = np.append(P[int(np.clip(1 + k * 3 + (1.6 if o == 0 else 0) + (1 if np.cos(a) * flip < 0 else 0) - t, 0, 7))], 255)
    for q, e in zip(tips[:2], (3, -4)): f = np.hypot(x - q[0] - e, y - q[1] - 9); shade(im, f < 4.6, np.clip(.7 - .08 * (y - q[1] - 9) + .2 * ((x + y).astype(int) % 3 == 0) - .2, .1, .9), R('#3a1a1c #6a3418 #a05a20 #c8862e') if P is KG else R('#7a3a18 #b45f1c #e08c30 #ffc060'), .2)


def tou(im, cx, by, asa):
    """帝国の見はり塔。探照灯は、いちばん上（絵の外で光らせる）"""
    P = R('#04061a #0a0e26 #141a36 #222a4a #363f60 #525c7a') if not asa else R('#2c2850 #3c3862 #504c76 #6a688a #888a9e #a8acb4'); x, y = grid(im.shape[1], im.shape[0]); h = 120
    for s in (-1, 1): d, q, t = stroke(im.shape[1], im.shape[0], [(cx + s * 17, by, 2.0), (cx + s * 10, by - h * .8, 1.6)]); shade(im, d < 1, np.clip(.5 - .3 * q, 0, .9), P, .2)
    for i in range(5):
        a, b = by - i * 20, by - (i + 1) * 20; w0, w1 = 17 - 7 * i / 5., 17 - 7 * (i + 1) / 5.
        for s in (-1, 1): d, q, t = stroke(im.shape[1], im.shape[0], [(cx - s * w0, a, .9), (cx + s * w1, b, .9)]); paint(im, d < 1, P[2])
        paint(im, (np.abs(x - cx) < w1) & (np.abs(y - b) < 1), P[3])
    k = (np.abs(x - cx) < 18) & (y > by - h) & (y < by - h + 22); shade(im, k, np.clip(.56 - .02 * (x - cx) - .012 * (y - by + h), .05, .95), P, .3); paint(im, (np.abs(x - cx) < 22) & (np.abs(y - by + h - 22) < 2), P[4]); paint(im, (np.abs(x - cx) < 20) & (np.abs(y - by + h) < 1.6), P[5]); paint(im, (np.abs(x - cx) < 14) & (np.abs(y - by + h - 11) < 3) & (x.astype(int) % 7 > 1), '#ff4cb0' if not asa else P[1]); paint(im, (np.abs(x - cx) < 7) & (y > by - h - 9) & (y < by - h), P[2]); paint(im, (np.abs(x - cx) < .6) & (y > by - h - 26) & (y < by - h), P[4])


TOUX, TOUY = 800, UE + 168      # 塔の足もと（絵の中の場所）
def hama(asa=False):
    im = sora(asa); umi(im, asa); tou(im, TOUX, TOUY + 4, asa); suna(im, asa); P = KA if asa else KG; adan(im, 905, UE + 196, 96, 3, P, -1); adan(im, 690, UE + 182, 52, 9, P, 1); adan(im, 724, UE + 186, 64, 5, P, -1)
    x, y = grid(W, HH); c = im.copy(); grass(c, 660, 790, UE + 190, 5, P, 130, (4, 11), (1, 5)); grass(c, 840, 960, UE + 206, 6, P, 180, (5, 15), (1, 6)); return c
def nami(k, asa=False):
    """波うちぎわの泡。k = 0〜5（寄せて返す）"""
    im = blank(W, HH); x, y = grid(W, HH); t = np.clip((y - HZ) / (HH - HZ), 0, 1); s = .5 - .5 * np.cos(k / 6. * 2 * np.pi); K = kisi()[:, None] + (-4 + 20 * s) * t ** .8 + 3 * np.sin(y * .33 + k) * t; d = x - K; n = noise(W, HH, 9, 3, 50 + k); m = (np.abs(d) < .8 + 2.2 * t) & (d * 0 + n > .18) & (y > HZ + 5); wash = (d < 0) & (d > -(6 + 26 * t) * (.4 + s)) & (n > .60) & (y > HZ + 8); paint(im, wash, '#bfeee4' if not asa else '#fff6dc', 120); paint(im, m, '#eafff6' if not asa else '#ffffff'); return im
def mae(asa=False):
    """手前の草とアダンの葉（右のはし）"""
    im = blank(W, H); P = KA if asa else KG; adan(im, 930, 372, 150, 21, P, -1); grass(im, 800, 960, 361, 8, P, 190, (8, 30), (0, 4)); grass(im, 0, 960, 361, 9, P, 120, (3, 9), (0, 3)); return im


if __name__ == '__main__':
    a, b = hama(), hama(True); over(a, nami(3), 0, 0); over(b, nami(1, True), 0, 0); a[UE:][:] = a[UE:]; over(a, mae(), 0, UE); over(b, mae(True), 0, UE); save(a, _E + '/tmp/h0.png'); save(a[UE:], _E + '/tmp/h1.png', 2); save(b[UE:], _E + '/tmp/h2.png', 2)

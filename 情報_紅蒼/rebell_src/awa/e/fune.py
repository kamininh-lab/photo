# -*- coding: utf-8 -*-
"""背景 4：帝国の荷あげ場（夜明け）。古い板の桟橋に、鉄の艀（はしけ）。同じ形の箱と、鉄の巻き胴がならぶ。800×360"""
from ki import *
from dai import KI, KIN, NAWA, bou, nawa, mokume, LINE
import niwa, mizu
from mizu import MIZU
W, H = 800, 360; UE = 440; UMI = 236
AKE = R('#0c0a2c #120f36 #1a1444 #261a54 #372063 #4e2870 #6d317a #93407c #bb5376 #dd6d6a #f48f62 #ffb56a #ffd98c #fff0bc')      # 夜明けの空
TETU = R('#07061a #0f0c28 #19143a #261e4e #382c64 #4f3f7c #6e5b96 #967fb4 #c4acd2 #eedcea')                                    # 鉄（青むらさき）
NEON = R('#2a0830 #5c1056 #a01a7e #e034a0 #ff6cc0 #ffb4e0 #fff0fa')
KUMOA = R('#1e1750 #35205f #55296c #7d3674 #a84878 #d06474 #f08a70 #ffb87c #ffe2a8')


def l_sky():
    """空。上へ 440 点のばす。地平線の近くが、いちばん明るい"""
    h = UE + 250; im = blank(W, h); x, y = grid(W, h); Y = y - UE; v = np.where(Y > -200, ((np.maximum(Y + 200, 0)) / 436) ** 2.1, 0.); v = v * .84 + .20 * np.exp(-(((x - 610) / 210) ** 2 + ((Y - 236) / 92) ** 2)); v += (fbm(W, h, 130, 3, 5, cy=20) - .5) * .13; shade(im, np.ones((h, W), bool), np.clip(v, 0, .97), AKE, 1.0, n=8); r = np.random.RandomState(21)
    for _ in range(520):
        X, Q = r.randint(2, W - 2), r.randint(2, h - 170); q = Q / (h - 170.)
        if r.rand() < q ** .8: continue
        o = im[Q, X, :3].astype(float); a = (.25 + .5 * r.rand()) * (1 - q); im[Q, X, :3] = np.round(o * (1 - a) + np.array((255, 244, 230)) * a)
    # うすい横の雲。下から照らされる
    for i in range(34):
        cy = UE + r.uniform(-330, 214); cx = r.uniform(-40, W + 40); L = r.uniform(60, 210) * (.6 + .6 * (cy / h)); t = r.uniform(2.2, 7) * (.5 + .7 * (cy / h)); d = np.abs(y - cy - 7 * (noise(W, h, 50, 9, 40 + i) - .5) * 2 - (x - cx) * .02) / t; e = 1 - ((x - cx) / L) ** 2; m = (d < e * (1.0 + .8 * (noise(W, h, 13, 2.4, 60 + i) - .5) * 2)) & (e > 0); k = cy / h; u = np.clip(.10 + .74 * k ** 1.6 + .13 * (y - cy) / t + .10 * (noise(W, h, 22, 3, 90 + i) - .5), .02, .97); f = m & (np.clip((e - d) * 2.2, 0, 1) > bay(W, h)); shade(im, f, u, KUMOA, .5)
    return im


def l_yama():
    """遠い岬、海、沖の船の影"""
    im = blank(W, H); x, y = grid(W, H); over(im, mori(W, H, niwa.line(230, 62, 226, 33), 3.0, R('#120d34 #1c1446 #2a1b58 #3d2468 #562f74 #743d7c #97507c #bd6c78'), 33, tone=.42), 0, 0); c = np.abs(np.arange(W) - 470) < 150; im[:, c] = 0; im[UMI:] = 0
    # 沖にならぶ、同じ形の船（黒い影と、桃色の灯）
    for X, s in ((352, 1.0), (404, .9), (452, .8), (496, .72)):
        L = int(44 * s); a = (np.abs(x - X) < L / 2 + (UMI - y) * .5) & (y > UMI - 6 * s) & (y < UMI); b = (np.abs(x - X - 7 * s) < 7 * s) & (y > UMI - 17 * s) & (y < UMI); m = (np.abs(x - X - 7 * s) < .8) & (y > UMI - 26 * s) & (y < UMI); paint(im, a | b | m, TETU[1]); paint(im, a & (np.abs(y - UMI + 4 * s) < .6) & (x.astype(int) % 3 == 0), NEON[3]); paint(im, b & (np.abs(y - UMI + 13 * s) < .6), NEON[4])
    # 海：空をうつして、光の道が手前へのびる
    h = H + 140; w = blank(W, h); X, Y = grid(W, h); d = np.maximum(Y - UMI, 0); n = noise(W, h, 20, 1.5, 7) - .5; n2 = noise(W, h, 7, 1.15, 9) - .5; v = .74 - .0062 * d + .16 * n - .10 * np.abs(X - 610) / 400; ro = np.exp(-((X - 610 - n * 26) / (22 + d * .55)) ** 2); v += .34 * ro * ((n2 + .5) > .46) * np.clip(1 - d / 170, .1, 1); P = R('#120e38 #1c1548 #2a1c58 #402668 #5d3074 #82407a #aa5478 #d27270 #f29a6c #ffc87c #fff0bc'); shade(w, Y >= UMI, np.clip(v, .02, .97), P, .7); im[UMI:] = w[UMI:H]; _s.append(w[H:]); im[UMI, :, :3] = P[9]; return im
_s = []


def hako(w=56, h=27):
    """帝国の荷の箱。どれも、まったく同じ"""
    im = blank(w, h); x, y = grid(w, h); rib = np.cos(x * 2 * math.pi / 4.) ; v = .40 - .010 * y + .11 * rib - .0024 * x; shade(im, np.ones((h, w), bool), np.clip(v, .05, .9), TETU, .3); im[0] = np.append(TETU[7], 255); im[1] = np.append(TETU[5], 255); im[-1] = np.append(TETU[0], 255); im[-2] = np.append(TETU[1], 255); im[:, 0] = np.append(TETU[6], 255); im[:, -1] = np.append(TETU[0], 255); im[:, -2] = np.append(TETU[1], 255)
    for a, b in ((0, 0), (w - 4, 0), (0, h - 4), (w - 4, h - 4)): im[b:b + 4, a:a + 4] = np.append(KIN[2], 255); im[b, a:a + 4, :3] = KIN[4]
    im[4, 6:w - 6, :3] = NEON[2]; im[5, 6:w - 6, :3] = NEON[3]; im[5, 6:w - 6:7, :3] = NEON[5]
    # 印：巻き胴の形（私の図案）
    c = w // 2; q = (np.abs(x - c) < 9) & (np.abs(y - 16) < 6.6); paint(im, q, TETU[1]); paint(im, q & ((np.abs(np.abs(x - c) - 6) < 1) & (np.abs(y - 16) < 5)), TETU[8]); paint(im, q & (np.abs(x - c) < 5) & (np.abs(y - 16) < 3.4) & (y.astype(int) % 2 == 0), TETU[7]); return im


def maki(f, r=60, nf=6, S=8):
    """鉄の巻き胴。おばあちゃんの糸車と同じ形で、大きくて、冷たい。f = 回りのこま"""
    n = r * 2 + 8; c = n / 2; im = blank(n, n); x, y = grid(n, n); dx, dy = x - c, y - c; d = np.hypot(dx, dy); a = np.arctan2(dy, dx); a0 = f / nf * 2 * math.pi / S; li = (-dx * .5 - dy * .8) / np.maximum(d, 1)
    # 巻かれた、灰色の糸
    m = d < r - 8; g = (np.sin(d * 2.35) * .5 + .5); v = .30 + .16 * li + .13 * g + .07 * np.sin(a * 3 - a0 * 3); GI = R('#17142e #241f40 #353056 #4b466c #67628a #8b86a6 #b4aec6 #ddd6e4'); shade(im, m, np.clip(v, .04, .95), GI, .3)
    for k in range(S):
        t = a0 + k * 2 * math.pi / S; ux, uy = math.cos(t), math.sin(t); q = dx * ux + dy * uy; s = -dx * uy + dy * ux; w = 4.4 - 1.6 * q / r; b = (q > 6) & (q < r - 5) & (np.abs(s) < w); paint(im, (q > 5) & (q < r - 5) & (np.abs(s) < w + 1.2), LINE); shade(im, b, np.clip(.50 + .30 * (s * (ux * .6 - uy * .6)) / w * 1.0 + .06 * li, .06, .9), TETU, .25)
        for e in (r * .36, r * .72): h = np.hypot(dx - ux * e, dy - uy * e); paint(im, h < 1.7, TETU[8]); paint(im, h < .8, TETU[1])
    m = (d > r - 9) & (d <= r); u = (d - r + 9) / 9; v = .46 + .34 * li * (u - .4) * 1.6 + .10; shade(im, m, np.clip(v, .06, .92), TETU, .3); paint(im, (d > r) & (d < r + 1.3), LINE); paint(im, (d > r - 10) & (d <= r - 9), LINE); th = (np.abs(d - r + 4.5) < 1.1); paint(im, th, NEON[1]); paint(im, th & (((a - a0) * S / (2 * math.pi) * 3) % 1 < .5), NEON[3])
    for k in range(S * 2): t = a0 + (k + .5) * math.pi / S; h = np.hypot(dx - math.cos(t) * (r - 1.8), dy - math.sin(t) * (r - 1.8)); paint(im, h < 1.2, TETU[8])
    paint(im, d < 13.4, LINE); shade(im, d < 12.2, np.clip(.52 + .30 * li * (d / 12), .1, .92), TETU, .3); paint(im, (np.abs(d - 8) < .8), KIN[3]); paint(im, d < 4.6, LINE); paint(im, d < 3.4, NEON[4]); paint(im, np.hypot(dx + 1, dy + 1) < 1.2, NEON[6]); return im


def tetu(im, x0, y0, x1, y1, w, lo=.24, hi=.80, sd=0):
    """鉄の骨。(x0,y0)〜(x1,y1)、太さ w。鋲つき"""
    d, s, t = stroke(W, H, [(x0, y0, w / 2), (x1, y1, w / 2)], 2); m = d <= 1; paint(im, dil(m) & ~m, LINE); shade(im, m, np.clip(lo + (hi - lo) * (.5 + .5 * s), .03, .95), TETU, .25); L = math.hypot(x1 - x0, y1 - y0); x, y = grid(W, H)
    if w >= 5:
        for k in range(int(L // 14) + 1): t = (k + .5) / (L // 14 + 1); X, Y = lerp(x0, x1, t), lerp(y0, y1, t); paint(im, np.hypot(x - X, y - Y) < 1.0, TETU[8])


def l_niwa():
    im = blank(W, H); x, y = grid(W, H); hk = hako()
    # 積みあげる腕（クレーン）。艀のうしろ
    for X in (300, 520): tetu(im, X, 60, X - 8, 262, 7); tetu(im, X + 26, 60, X + 34, 262, 7); [tetu(im, X - q * 1.6, 84 + q * 36, X + 28 + q * 1.6, 102 + q * 36, 3, .16, .5) for q in range(5)]
    tetu(im, 196, 54, 800, 54, 10); tetu(im, 196, 34, 800, 34, 4, .2, .6); [tetu(im, 196 + k * 24, 34, 208 + k * 24, 50, 2, .2, .6) for k in range(26)]; [tetu(im, 208 + k * 24, 50, 220 + k * 24, 34, 2, .2, .6) for k in range(25)]
    for X in range(206, 800, 12): im[59, X:X + 5, :3] = NEON[3]
    # 艀のからだ
    sh = poly(W, H, [(214, 262), (830, 262), (830, 312), (236, 312), (220, 292)]); v = .34 - .0050 * (y - 262) + .10 * (mokume(W, H, 8) - .5) + .04 * ((x % 46) < 1.2); shade(im, sh, np.clip(v, .03, .8), TETU, .4); paint(im, dil(sh) & ~sh, LINE); paint(im, sh & (y < 265), TETU[7]); paint(im, sh & (y >= 265) & (y < 267), TETU[2]); paint(im, sh & (np.abs(y - 276) < 1), NEON[2]); paint(im, sh & (np.abs(y - 276) < 1) & (x.astype(int) % 9 < 4), NEON[4])
    for X in range(256, 800, 46): k = np.hypot((x - X), (y - 292)); paint(im, k < 6.4, TETU[0]); paint(im, (k < 6.4) & (k > 4.8) & (y > 292), TETU[6])
    # 巻き胴の受け台（胴そのものは、ゲームの中で回す）
    for X in (330, 470): tetu(im, X - 40, 260, X, 200, 7); tetu(im, X + 40, 260, X, 200, 7)
    # 箱の山（艀の右と、岸の左）
    for c in range(5):
        for q in range((6, 5, 6, 5, 6)[c]): over(im, hk, 558 + c * 57, 262 - 27 * (q + 1))
    for c in range(3):
        for q in range((3, 5, 4)[c]): over(im, hk, -16 + c * 57 - 6, 322 - 27 * (q + 1))
    a = im[..., 3] > 0; e = dil(a) & ~a; paint(im, e, LINE)
    # 朝の光が、右がわのふちにだけ、あたる
    q = a & ~np.roll(a, 1, 0) & (x > 500); im[q, :3] = np.round(im[q, :3] * .45 + np.array(hx('#ffc890')) * .55)
    over(im, hasi()[:H], 0, 0)
    # 係留の杭と綱、板付け舟
    for X, sd in ((214, 3), (246, 5), (598, 7)): p = bou(9, 38, sd, True, .14, .66); over(im, outline(p, LINE), X, 296); over(im, nawa(9, 7), X, 306)
    d, s, t = stroke(W, H, [(219, 310, 1.2), (246, 324, 1.2), (276, 318, 1.2), (300, 300, 1.2)], 14); shade(im, d <= 1, np.clip(.6 - .3 * s, 0, 1), NAWA, .2); return im


_h = []
def hasi():
    """古い板の桟橋。右がわには、帝国が鉄の板をかぶせてある"""
    if _h: return _h[0]
    h = H + 140; im = blank(W, h); x, y = grid(W, h); y0 = 322; m = y > y0; z = np.clip((y - y0) / 178., 0, 1); row = np.floor(np.log1p((y - y0).clip(0) / 9.) / .34); r = np.random.RandomState(3); g = mokume(W, h, 12, cut=2.6); jit = r.rand(40)[np.clip(row, 0, 39).astype(int)]; seam = np.log1p((y - y0).clip(0) / 9.) / .34 % 1; v = .50 + .22 * (g - .5) + .16 * (jit - .5) - .16 * z - .10 * np.clip((400 - x) / 400, 0, 1) + .10 * np.clip((x - 420) / 380, 0, 1); v = np.where(seam < .10, .08, np.where(seam < .20, v + .12, v)); bs = (x + jit * 300) % 118; v = np.where(bs < 1.4, .08, v); P = R('#0e0a20 #1c1330 #2e1e3e #44304c #5e4458 #7c5f66 #9e8076 #c4a68a #ecd2aa'); shade(im, m, np.clip(v, .03, .95), P, .45)
    nail = m & (seam > .42) & (seam < .58) & ((bs - 5) ** 2 < 1.4); paint(im, nail, '#140c1e')
    # 鉄の板
    k = m & (x + (y - y0) * .55 > 474); pn = (x + (y - y0) * .55 - 474) % 64; v = .40 + .13 * ((np.floor(x / 3) + np.floor(y / 2)) % 2) * .6 - .10 * z + .08 * (noise(W, h, 40, 8, 5) - .5); v = np.where(pn < 1.6, .05, np.where(pn < 3, .62, v)); shade(im, k, np.clip(v, .03, .9), TETU, .3); e = m & (np.abs(x + (y - y0) * .55 - 474) < 2); paint(im, e, KIN[2]); e = m & (np.abs(x + (y - y0) * .55 - 470) < 3) & (((x + y) // 6) % 2 == 0); paint(im, e, KIN[4])
    f = (y > y0) & (y < y0 + 2.4); shade(im, f, np.full((h, W), .84), P); im[y0 - 1:y0, :] = np.append(hx(LINE), 255); _h.append(im); return im


def l_sita(): return hasi()[H:].copy()


def l_mae():
    """手前：暗い鉄の柵と、管。左右のはし"""
    im = blank(W, H); x, y = grid(W, H)
    for a, b in ((-10, 78), (724, 812)):
        tetu(im, a, 304, b, 304, 6, .06, .40); tetu(im, a, 330, b, 330, 5, .05, .34)
        for X in range(a + 14, b, 30): tetu(im, X, 300, X, 372, 6, .06, .40)
    for X in (76, 726): d = np.hypot(x - X, y - 299); paint(im, d < 5, LINE); paint(im, d < 3.8, NEON[2]); paint(im, d < 2.4, NEON[4]); paint(im, np.hypot(x - X + .8, y - 298) < 1, NEON[6])
    return im


def layers(): return [('sky', l_sky()), ('yama', l_yama()), ('niwa', l_niwa()), ('mae', l_mae()), ('sita', l_sita())]


if __name__ == '__main__':
    import time; t = time.time(); L = dict(layers()); print(time.time() - t); o = L['sky'][440:].copy(); o = np.vstack([o, blank(W, H - o.shape[0])]); over(o, L['yama'], 0, 0); m = [maki(f) for f in range(2)]
    n = L['niwa']; over(o, m[0], 330 - 64, 196 - 64); over(o, m[1], 470 - 64, 196 - 64); over(o, n, 0, 0); over(o, L['mae'], 0, 0); save(o, 'out/fune2.png', 2); t2 = blank(W, 940); over(t2, L['sky'], 0, 0); over(t2, L['yama'], 0, 440); over(t2, n, 0, 440); over(t2, L['sita'], 0, 800); save(t2, 'out/fune_tate.png')

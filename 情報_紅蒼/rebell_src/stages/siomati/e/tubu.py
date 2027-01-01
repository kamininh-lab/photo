# -*- coding: utf-8 -*-
"""遊ぶ画面の部品：光の粒（紅の花・蒼の しずく・金の星砂）、影、色を失った粒、吸光のうき、小魚、わく"""
import os as _o; _E = _o.path.dirname(_o.path.abspath(__file__)); _R = _o.path.normpath(_E + '/../../..')      # ここ（元の絵 src/・字体 ji/・途中の物 tmp/ は、手元だけ）と rebell_src
from px import *
IRO = [R('#4a0a24 #8c1638 #cc2c48 #f4565c #ff9484 #ffd0b8 #fff4e4'), R('#0a1a5c #16389c #2468d8 #3ea0f8 #7cd0ff #c4f0ff #f4ffff'), R('#5a2c08 #9c5a10 #d8921c #fcc834 #ffe670 #fff8b8 #ffffee')]
SIROI = R('#3a4264 #66708c #98a4b8 #c4ccd8 #e4e8ee #ffffff'); KG = R('#06040f #120a24 #22123c #341c58 #4c2a78'); LN = '#07061a'


def sirusi(n, iro, r):
    """色の見分けがつかなくても分かる、しるし。紅 = 五まいの花、蒼 = しずく、金 = 星砂"""
    x, y = grid(n, n); c = n / 2; dx, dy = x - c, y - c; q = np.hypot(dx, dy); a = np.arctan2(dy, dx)
    if iro == 0: return (q < r * (.66 + .40 * np.cos(5 * (a + math.pi / 2)))) & (q > r * .20)
    if iro == 1: return np.hypot(dx, dy - r * .26) < r * .70 if False else (np.hypot(dx, dy - r * .28) < r * .68) | ((np.abs(dx) < (dy + r * 1.05) * .48) & (dy < r * .1) & (dy > -r * 1.05))
    k = ((a + math.pi / 2) % (2 * math.pi / 5)) / (2 * math.pi / 5); t = np.abs(k - .5) * 2; return q < r * (.44 + .66 * t ** 1.5)


def tama(n, iro, mk):
    """光の粒。mk = つながりの向き（-1 無し、0 右、1 下、2 左、3 上）"""
    im = blank(n, n); x, y = grid(n, n); c = n / 2; r = n * .455; q = np.hypot(x - c, y - c); m = q < r
    if mk >= 0:
        dx, dy = ((1, 0), (0, 1), (-1, 0), (0, -1))[mk]; u = (x - c) * dx + (y - c) * dy; s = np.abs((x - c) * dy + (y - c) * dx); m |= (u > 0) & (s < r * (.60 + .0 * u))
    v = .70 - .34 * (y - c) / r - .20 * (x - c) / r - .22 * np.clip(q / r, 0, 1) ** 4
    if mk >= 0: t = ss(.55, 1.0, u / r); v = lerp(v, .50 - .18 * ((y - c) if mk % 2 == 0 else (x - c)) / r, t)
    shade(im, m, np.clip(v, .05, .95), IRO[iro], .25)
    e = m & ~(np.roll(m, 1, 0) & np.roll(m, -1, 0) & np.roll(m, 1, 1) & np.roll(m, -1, 1)); k = np.zeros_like(m)
    if mk == 0: k[:, -1] = 1
    elif mk == 1: k[-1] = 1
    elif mk == 2: k[:, 0] = 1
    elif mk == 3: k[0] = 1
    paint(im, e & ~k, IRO[iro][0]); s = sirusi(n, iro, n * .25); paint(im, dil(s) & ~s & m, IRO[iro][1]); paint(im, s, IRO[iro][6]); paint(im, s & (y > c + n * .06), IRO[iro][5])
    h = (np.hypot((x - c + r * .42) / 1.5, y - c + r * .62) < n * .055); paint(im, h & m, '#ffffff'); return im


def kage(n, iro, f):
    """サンゴにとりついた影。まん中に、吸った光のしるしが、ともっている。4 こま"""
    im = blank(n, n); x, y = grid(n, n); c = n / 2; dx, dy = x - c, y - c - n * .02; q = np.hypot(dx, dy); a = np.arctan2(dy, dx); p = f * math.pi / 2; r = n * (.395 + .055 * np.sin(a * 7 + p) + .03 * np.sin(a * 4 - p)); m = q < r
    shade(im, m, np.clip(.62 - .5 * (q / r) ** 2 - .25 * dy / n, .02, .95), KG, .5); e = m & ~(np.roll(m, 1, 0) & np.roll(m, -1, 0) & np.roll(m, 1, 1) & np.roll(m, -1, 1)); paint(im, e, IRO[iro][2]); paint(im, e & (y < c), IRO[iro][3])
    s = sirusi(n, iro, n * .215); z = np.zeros_like(s); o = int(n * .11); z[o:] = s[:-o]; paint(im, dil(z) & ~z & m, IRO[iro][0]); paint(im, z, IRO[iro][4])
    ey = int(c - n * .22); w = max(1, n // 12)
    for k in (-1, 1): X = int(round(c + k * n * .16 - w / 2)); im[ey:ey + (1 if f == 3 else w + 1), X:X + w + 0] = (255, 255, 255, 255)
    return im


def siro(n):
    im = blank(n, n); x, y = grid(n, n); c = n / 2; r = n * .42; q = np.hypot(x - c, y - c); m = q < r; shade(im, m, np.clip(.62 - .3 * (y - c) / r - .2 * (x - c) / r, .05, .9), SIROI, .3); e = m & (q > r - 1.3); paint(im, e, SIROI[0])
    for p in ([(c - r * .5, c - r * .5, .6), (c, c - r * .1, .7), (c - r * .15, c + r * .3, .7), (c + r * .3, c + r * .75, .5)], [(c, c - r * .1, .6), (c + r * .55, c - r * .3, .5)]): d, _, _ = stroke(n, n, p); paint(im, (d < 1) & m, SIROI[0])
    return im


def uzu(n, f):
    """吸われる しるし"""
    im = blank(n, n); x, y = grid(n, n); c = n / 2; q = np.hypot(x - c, y - c); a = np.arctan2(y - c, x - c) + f * math.pi / 6; m = (np.abs(q - n * .44) < n * .05) & (np.sin(a * 3) > -.1); paint(im, m, '#e49cff'); paint(im, np.roll(m, 1, 0) & ~m & (q > n * .36), '#4a1470'); return im


def uki(c, h):
    """吸光のうき。よこ 4 ます・たて 2 ます。h = ひび 0〜3"""
    W, H = c * 4 + 8, c * 2 + 14; im = blank(W, H); x, y = grid(W, H); cx = W / 2; FE = R('#0c0a1e #1e1a38 #342e58 #54507c #8480a4 #c0bcd4'); g = H - 1
    m = (np.abs(x - cx) / (c * 2.0)) ** 4 + (np.abs(y - (g - c * .86)) / (c * .88)) ** 4 < 1; v = .66 - .5 * (y - (g - c * 1.7)) / (c * 1.7) - .22 * (x - cx) / (c * 2); shade(im, m, np.clip(v, .03, .97), FE, .4)
    for k in (-1, 1): z = m & (np.abs(x - cx - k * c * 1.28) < 1); paint(im, z, FE[0]); paint(im, np.roll(z, 1, 1) & m, FE[4]); w = np.hypot(x - cx - k * c * 1.62, y - g + c * .9) < c * .10; paint(im, w, FE[5]); paint(im, np.hypot(x - cx - k * c * 1.62, y - g + c * .45) < c * .10, FE[4])
    z = m & (np.abs(y - (g - c * .34)) < 1); paint(im, z, FE[0]); q = np.hypot(x - cx, (y - (g - c * .95))); r = c * .74
    paint(im, q < r, FE[0]); paint(im, np.abs(q - r + 1) < 1, FE[4]); s = q < r * .78; E_ = R('#14041c #3c0a3c #7c1864 #c8348c #ff7cb4 #ffe0f0') if h < 3 else R('#0a0a18 #1c1c30 #34344c #50506c #70708c #a0a0b8'); shade(im, s, np.clip(1 - q / (r * .78) * .95, .03, .97), E_, .5); paint(im, np.hypot(x - cx + r * .25, y - (g - c * .95) + r * .28) < r * .13, '#ffffff')
    d, _, _ = stroke(W, H, [(cx, g - c * 1.72, 1.4), (cx, 2, 1)]); paint(im, d < 1, FE[3]); paint(im, np.hypot(x - cx, y - 3) < 2.6, '#ff6ca8' if h < 3 else FE[2]); rs = np.random.RandomState(7)
    for i in range(h * 3):
        an = i * 2.4 + .6; X, Y = cx + math.cos(an) * c * .8, g - c * .9 + math.sin(an) * c * .55; P = [(X, Y, .9)]
        for j in range(3): X += (math.cos(an) * .30 + rs.uniform(-.14, .14)) * c; Y += (math.sin(an) * .2 + rs.uniform(-.2, .2)) * c; P.append((X, Y, .7))
        d, _, _ = stroke(W, H, P, 6); paint(im, (d < 1) & m, '#05030c'); paint(im, np.roll(d < 1, 1, 0) & m & ~(d < 1), '#ff9cd0')
    return outline(im, LN), W / 2, H


def sakana(k, f):
    """小魚（右向き）。0 = 掃除の魚（ホンソメワケベラのように、青い体に黒いすじ）、1 = 黄色、2 = 青"""
    L, T = ((17, 3.4), (12, 4.4), (11, 3.4))[k]; W, H = L + 6, 14; im = blank(W, H); x, y = grid(W, H); cy = 7; s = (x - 4) / L; P = (R('#2c78d0 #58b8f4 #a4ecff #ffffff'), R('#a85c10 #f0a81c #ffe048 #fff8b0'), R('#1a2c9c #2c60e4 #48a4ff #b0e4ff'))[k]; m = (np.abs(y - cy) < T * np.sin(np.clip(s, 0, 1) * math.pi) ** .6) & (s > 0) & (s < 1); o = (1, 0)[f]; ta = (x < 5) & (x > 0) & (np.abs(y - cy - (o - .5)) < (5 - x) * .8 + .8); shade(im, m | ta, np.clip(.72 - (y - cy) * .11, .05, .95), P, .3)
    if k == 0: paint(im, (m | ta) & (np.abs(y - cy) < .8 + .05 * (L - x)), '#2438a0')
    if k == 1: paint(im, m & (np.abs(x - 4 - L * .66) < 1), '#3a2410')
    X = int(4 + L * .84); im[6, X] = (8, 8, 24, 255); return outline(im, '#081034')


def waku():
    """入り江のわく：白い石灰の岩。9 つに分けて使う（ふち 12）"""
    n = 60; im = blank(n, n); x, y = grid(n, n); e = np.minimum(np.minimum(x, n - x), np.minimum(y, n - y)); z = noise(n, n, 6, 6, 3); p = noise(n, n, 3, 3, 9); m = (e < 10.5 + 1.5 * z) & (e > .8 + 1.6 * p); G = R('#141a38 #28345c #44587c #6c84a0 #9cb4c4 #d0e0e4'); v = .30 + .55 * z + .25 * (p - .5) - .05 * np.abs(e - 4) + .12 * ((y < n / 2) & (y < x) & (y < n - x)); shade(im, m, np.clip(v, .03, .97), G, .5); u = m & (e > 8.6); paint(im, u, G[0], 170); paint(im, (e >= 10) & (e < 11.4) & ~m, G[0]); r = outline(im, '#060a20'); r[12:48, 12:48] = 0; return r


if __name__ == '__main__':
    b = blank(420, 260); b[...] = (14, 34, 70, 255); Y = 4
    for n in (20, 28):
        for i in range(3):
            X = 4
            for mk in (-1, 0, 2, 1, 3): over(b, tama(n, i, mk), X, Y + i * (n + 2)); X += n + (0 if mk == 0 else 4)
            for f in range(4): over(b, kage(n, i, f), X, Y + i * (n + 2)); X += n + 3
        over(b, siro(n), X, Y); over(b, uzu(n, 0), X, Y + n + 2); over(b, uki(n, 0 if n == 20 else 2)[0], X + 32, Y); Y += 3 * (n + 2) + 6
    for k in range(3):
        for f in range(2): over(b, sakana(k, f), 4 + k * 60 + f * 26, 170)
    over(b, waku(), 200, 170); save(b, _E + '/tmp/o/tubu.png', 4)

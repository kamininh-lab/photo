# -*- coding: utf-8 -*-
"""ハイビスカス（窓や札の、しるし）"""
from px import *


def hana(r, P=None, fuchi=True):
    """ハイビスカス（原画の髪かざりと同じ、五まいの赤い花びらと、黄色いしべ、緑の葉）。r = 半径"""
    n = int(r * 2 + 8); im = blank(n, n); x, y = grid(n, n); c = n / 2; C = R('#5c0c2c #8c1838 #bc2444 #e23c50 #f8606a #ff948c #ffc8b8'); lf = blank(n, n)
    for a in (.5, 1.2): dx, dy = x - c, y - c; u = dx * np.cos(a) + dy * np.sin(a); s = -dx * np.sin(a) + dy * np.cos(a); t = u / (r * 1.12); m = (t > 0) & (t < 1) & (np.abs(s) < r * .34 * np.sin(np.clip(t, 0, 1) * np.pi) ** .7); shade(lf, m, np.clip(.62 - .08 * s, .1, .9), R('#0c3430 #14523c #24784a #4ca45c #8ccc78'), .2)
    over(im, lf, 0, 0)
    for i in (0, 3, 1, 4, 2):
        a = -np.pi / 2 + i * 2 * np.pi / 5 + .2; px, py = c + np.cos(a) * r * .50, c + np.sin(a) * r * .48; dx, dy = x - px, y - py; u = dx * np.cos(a) + dy * np.sin(a); s = -dx * np.sin(a) + dy * np.cos(a); w = r * (.42 + .09 * np.clip(u / r * 2, -1, 1)); m = (u / (r * .54)) ** 2 + (s / w) ** 2 < 1 + .10 * np.sin(np.arctan2(s, u) * 7 + i); v = .58 + .34 * u / r - .20 * s / r - .10 * (np.abs(s) < .6) - .12 * (dy / r); e = outline(np.dstack([np.zeros((n, n, 3), np.uint8), (m * 255).astype(np.uint8)]), '#4c0a28') if r > 7 else None
        if e is not None: q = e[..., 3] > 0; paint(im, q & ~m, '#4c0a28')
        shade(im, m, np.clip(v, .05, .97), C, .15)
    paint(im, np.hypot(x - c, y - c) < r * .2, C[0]); d, s, t = stroke(n, n, [(c, c, max(.7, r * .09)), (c + r * .42, c - r * .62, max(.6, r * .08))]); paint(im, d < 1, '#ffd24a'); k = (d < 2.4) & (t > .6) & ((x.astype(int) + y.astype(int)) % 2 == 0); paint(im, k, '#fff0a0') if r > 7 else None
    return outline(im, '#1a0a24') if fuchi else im



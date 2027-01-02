# -*- coding: utf-8 -*-
"""与論 ひなた。96 こまの動き（主君のゲーム用の絵のまま）、町を走る小さい姿、髪の花をはずした姿、表情の顔"""
import os as _o; _R = _o.path.normpath(_o.path.dirname(_o.path.abspath(__file__)) + '/../../..'); _H = _R + '/stages/hama'      # rebell_src と、ここ（元の絵 e/src/・字体 e/ji/・途中の物 tmp/ は、手元だけ）
from px import *
from PIL import ImageFilter
from functools import lru_cache
M = _H + '/e/src/'; OMO = np.array([.55, .75, .4]) ** .5; LN = '#0d0a22'


def kmeans(p, n, kai=12):
    rs = np.random.RandomState(3); c = p[rs.choice(len(p), 1)]
    for _ in range(n - 1): d = ((p[:, None] - c[None]) ** 2).sum(2).min(1); c = np.concatenate([c, p[rs.choice(len(p), 1, p=d / d.sum())]])
    for _ in range(kai): q = ((p[:, None] - c[None]) ** 2).sum(2).argmin(1); c = np.stack([p[q == i].mean(0) if (q == i).any() else c[i] for i in range(n)])
    return c
def hera(a, n):
    h, w = a.shape[:2]; p = a.reshape(-1, 3).astype(float); rs = np.random.RandomState(1); pal = kmeans(p[rs.choice(len(p), min(len(p), 5000), replace=False)] * OMO, n) / OMO; i = (((p[:, None] - pal[None]) * OMO) ** 2).sum(2).argmin(1); return np.clip(pal[i] + .5, 0, 255).astype(np.uint8).reshape(h, w, 3)
def ten(im, box, w, h, iro=40, sh=90):
    im = im.crop(box).resize((w, h), Image.LANCZOS).filter(ImageFilter.UnsharpMask(.8, sh, 1)); a = hera(np.asarray(im), iro); o = blank(w, h); o[..., :3] = a; o[..., 3] = 255; return o


@lru_cache(None)
def sheet(): return np.array(Image.open(M + 'hina.png').convert('RGBA'))
def moto(n):
    a = sheet()[n // 8 * 96:n // 8 * 96 + 96, n % 8 * 128:n % 8 * 128 + 128].copy(); m = a[..., 3] >= 128; a[~m] = 0; a[m, 3] = 255; return a
def hazusu(a):
    """髪の花（赤い花びらと、みどりの葉）を、まわりの髪の色になおす"""
    a = a.copy(); r, g, b = (a[..., i].astype(int) for i in range(3)); m = a[..., 3] > 0; ys = np.where(m.any(1))[0]; y0 = ys.min(); y = np.arange(96)[:, None]; kami = m & (r > 150) & (g > 110) & (b < 140) & (r > b + 60)
    aka = m & (r > g + 62) & (r > b + 45) & (g < 105) & (r > 105) & (y < y0 + 27); ao = m & (g > r + 4) & (g > b) & (y < y0 + 27)
    if not aka.any(): return a
    # いちばん大きい、赤のかたまりだけ
    q = np.zeros_like(aka); best = 0; todo = aka.copy()
    while todo.any():
        s = np.zeros_like(aka); i = np.argwhere(todo)[0]; s[tuple(i)] = True
        while True:
            t = dil(s, 1, True) & aka
            if (t == s).all(): break
            s = t
        todo &= ~s
        if s.sum() > best: best = s.sum(); q = s
    k = dil(q, 1, True) & m; k = q | (k & ((r + g + b < 300) & (r > b) | ao)) | (dil(q, 3) & ao); ky, kx = np.where(k); P = R('#7a3c1c #b06a20 #dc9c30 #f4c84c #ffe68a'); l = (r * .5 + g * .35 + b * .15)[k]; l = (l - l.min()) / max(1, l.max() - l.min()); v = np.clip(.30 + .5 * l + .06 * np.sin(kx * 1.3 + ky * .7), 0, .99); a[k, :3] = P[(v * 5).astype(int)]; return a
def koma(n, hana=True): a = moto(n); return outline(a if hana else hazusu(a), LN)


SC = .62
@lru_cache(None)
def pal():
    p = sheet()[sheet()[..., 3] > 200][:, :3].astype(float); rs = np.random.RandomState(1); return kmeans(p[rs.choice(len(p), 7000, replace=False)] * OMO, 36) / OMO
def chibi(n, hana=True):
    """町を走る大きさ（0.62 倍）。色をきめた数にそろえて、にじみを消す。足もと = (40, 54)"""
    a = moto(n); a = a if hana else hazusu(a); w, h = int(128 * SC + .5), int(96 * SC + .5); f = a.astype(float); al = f[..., 3:] / 255; z = np.dstack([f[..., :3] * al, al * 255]); q = [np.asarray(Image.fromarray(z[..., i].astype(np.float32)).resize((w, h), Image.BOX if i == 3 else Image.LANCZOS)) for i in range(4)]; A_ = q[3] / 255; c = np.dstack(q[:3]) / np.maximum(np.asarray(Image.fromarray(al[..., 0].astype(np.float32)).resize((w, h), Image.LANCZOS)), .2)[..., None]; c = np.clip((c - 128) * 1.10 + 134, 0, 255); m = A_ > .46; o = blank(w, h); P = pal(); i = (((c[m][:, None] - P[None]) * OMO) ** 2).sum(2).argmin(1); o[m, :3] = P[i]; o[m, 3] = 255; return outline(o, LN)


NA = ['cheer', 'laugh', 'smile', 'surprise', 'anger', 'grin', 'fluster', 'cry', 'pout', 'panic', 'yawn', 'wink']; KW, KH = 96, 84
def kao():
    o = {}; f = Image.open(M + '与論の守り手_表情12枚.png').convert('RGB'); s = Image.open(M + '与論の守り手_設定シート.png').convert('RGB')
    for i, n in enumerate(NA): x, y = i % 4 * 384 + 64, i // 4 * 341 + 18; o[n] = ten(f, (x, y, x + 300, y + 262), KW, KH, 48)
    k = 1448 / 1400.
    for n, x, y in (('ketui', 895, 196), ('komaru', 1276, 44), ('tere', 1022, 196)): x, y = x * k, y * k; o[n] = ten(s, (x, y, x + 117 * k, y + 102 * k), KW, KH, 48, 50)
    return o


if __name__ == '__main__':
    b = blank(1060, 700); b[...] = (38, 50, 92, 255)
    for i, (n, k) in enumerate(kao().items()): over(b, k, i % 10 * 102 + 4, i // 10 * 88 + 4)
    for i, n in enumerate((0, 4, 9, 13, 34, 46, 78, 90, 71)): over(b, koma(n), i * 112 - 20, 190); over(b, koma(n, False), i * 112 - 20, 290)
    for i, n in enumerate((0, 1, 8, 9, 12, 13, 14, 15, 18, 20, 24, 26, 40)): over(b, chibi(n), i * 74 - 10, 390); over(b, chibi(n, False), i * 74 - 10, 450)
    save(b, _H + '/tmp/o/hina.png', 2)

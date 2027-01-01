# -*- coding: utf-8 -*-
"""中橋ひまり・レオナ。96 こまの動き（主君のゲーム用の絵のまま）、表情の顔、カットイン、写真、巡視機"""
import os as _o; _E = _o.path.dirname(_o.path.abspath(__file__)); _R = _o.path.normpath(_E + '/../../..')      # ここ（元の絵 src/・字体 ji/・途中の物 tmp/ は、手元だけ）と rebell_src
from px import *
from PIL import ImageFilter, ImageEnhance
from functools import lru_cache
M = _E + '/src/'
OMO = np.array([.55, .75, .4]) ** .5


def kmeans(p, n, kai=12):
    rs = np.random.RandomState(3); c = p[rs.choice(len(p), 1)]
    for _ in range(n - 1): d = ((p[:, None] - c[None]) ** 2).sum(2).min(1); c = np.concatenate([c, p[rs.choice(len(p), 1, p=d / d.sum())]])
    for _ in range(kai): q = ((p[:, None] - c[None]) ** 2).sum(2).argmin(1); c = np.stack([p[q == i].mean(0) if (q == i).any() else c[i] for i in range(n)])
    return c
def hera(a, n):
    """色を n 色にへらす"""
    h, w = a.shape[:2]; p = a.reshape(-1, 3).astype(float); rs = np.random.RandomState(1); pal = kmeans(p[rs.choice(len(p), min(len(p), 5000), replace=False)] * OMO, n) / OMO; i = (((p[:, None] - pal[None]) * OMO) ** 2).sum(2).argmin(1); return np.clip(pal[i] + .5, 0, 255).astype(np.uint8).reshape(h, w, 3)
@lru_cache(None)
def sheet(n): return Image.open(M + n + '.png').convert('RGB')
def ten(n, box, w, h, iro=40, sh=90):
    """一枚絵の一部を、w×h の点にする"""
    im = sheet(n).crop(box).resize((w, h), Image.LANCZOS).filter(ImageFilter.UnsharpMask(.8, sh, 1)); a = hera(np.asarray(im), iro); o = blank(w, h); o[..., :3] = a; o[..., 3] = 255; return o


HI, LE, LS = '中橋ひまり_カットイン集', '中橋レオナ_カットイン集_表情', '中橋レオナ_カットイン集_場面'
HC, HR = [427, 619, 809, 999, 1189, 1379, 1569], [78, 290, 476]
HF = dict(normal=(0, 0), smile=(1, 0), gentle=(2, 0), shy=(3, 0), trouble=(4, 0), think=(5, 0), wonder=(6, 0), focus=(2, 1), surprise=(3, 1), resolve=(5, 1), relief=(6, 1), sad=(0, 2), hon=(3, 2), trust=(5, 2), joy=(6, 2))
LC, LR = [48, 398, 748, 1098], [148, 446]
LF = dict(normal=(0, 0), smile=(1, 0), resolve=(2, 0), surprise=(3, 0), focus=(0, 1), shy=(1, 1), anger=(2, 1), sad=(3, 1))
SC, SR = [20, 380, 742, 1102], [236, 628]
SF = dict(ira=(0, 0), cast=(0, 1), idea=(1, 1), yare=(2, 1), relief=(3, 1))
KW, KH = 96, 84
def kao():
    o = {}
    for n, (c, r) in HF.items(): x, y = HC[c] + 18, (92, 290, 476)[r]; o['h_' + n] = ten(HI, (x, y, x + 150, y + 131), KW, KH)
    for n, (c, r) in LF.items(): x, y = LC[c] + 62, LR[r] - (12 if r == 0 else 8); q = (270, 236) if r == 0 else (240, 210); x += 0 if r == 0 else 12; o['l_' + n] = ten(LE, (x, y, x + q[0], y + q[1]), KW, KH)
    for n, (c, r) in SF.items(): x, y = SC[c] + 58, SR[r] - 10; o['l_' + n] = ten(LS, (x, y, x + 270, y + 236), KW, KH)
    return o
def obi(k):
    """技のカットイン（横の帯）"""
    return ten(HI, (884, 664, 1304, 830), 260, 103, 56) if k == 'h' else ten(LE, (620, 742, 1426, 1062), 260, 103, 56)


def asayake(a, f=1.):
    """朝の光を、うしろから足す"""
    h, w = a.shape[:2]; x, y = grid(w, h); c = a[..., :3] / 255.; L = (c @ [.3, .59, .11])[..., None]; g = np.array([1., .62, .38]) * (1 - y / h)[..., None] + np.array([1., .80, .58]) * (y / h)[..., None]; k = np.clip(1.15 - 1.5 * L, .25, 1) * (.50 + .34 * np.exp(-((x - w * .1) / w / .5) ** 2))[..., None] * f; o = 1 - (1 - c * np.array([1.06, .98, .94])) * (1 - g * k); r = a.copy(); r[..., :3] = np.clip(o * 255, 0, 255); return r
def shashin():
    """最後の一枚。レオナが撮った、すこしぶれた、ひまりの笑顔"""
    im = sheet(HI).crop((1571, 473, 1753, 608)).resize((178, 132), Image.LANCZOS); a = np.asarray(im).astype(float); b = (a * .46 + np.roll(a, 2, 1) * .32 + np.roll(a, (1, 4), (0, 1)) * .22); o = blank(178, 132); o[..., :3] = b; o[..., 3] = 255; o = asayake(o, .45); m_ = o[..., :3].astype(float); o[..., :3] = np.clip((m_ - 128) * 1.16 + 118, 0, 255); o[..., :3] = hera(o[..., :3], 64); return o


TE = R('#0a0c20 #151a36 #242c4c #384264 #535f80 #77849e #a5b2c2 #dde6ec')
def junshiki(f=0):
    """帝国の巡視機。腹に探照灯、左右に羽根"""
    w, h = 176, 84; im = blank(w, h); x, y = grid(w, h); cx, cy = 88, 44
    for s in (-1, 1):
        d, q, t = stroke(w, h, [(cx + s * 30, cy - 4, 4.5), (cx + s * 66, cy - 13, 3.2)]); shade(im, d < 1, np.clip(.46 - .3 * q * s, .05, .95), TE, .2); px = cx + s * 68; r = np.hypot((x - px) / 18., (y - cy + 15) / 6.2); shade(im, (r < 1) & (r > .74), np.clip(.70 - .05 * (y - cy + 15), .1, .95), TE, .2); paint(im, r < .74, '#050614', 170)
        a = f * np.pi / 3
        for k in range(3): u = np.arctan2((y - cy + 15) / 6.2, (x - px) / 18.); paint(im, (r < .72) & (np.cos(u - a - k * 2.094) > .93), '#8fa2c4', 130)
        paint(im, np.hypot(x - px, (y - cy + 15) * 1.6) < 3.2, TE[5])
    b = (((x - cx) / 43) ** 2 + ((y - cy) / 21.) ** 2 < 1); z = np.sqrt(np.clip(1 - ((x - cx) / 43) ** 2 - ((y - cy) / 21.) ** 2, 0, 1)); v = .22 + .34 * z - .022 * (y - cy) - .004 * (x - cx); v = np.where(np.abs(y - cy - 3) < .8, .08, v); v = np.where((np.abs(np.abs(x - cx) - 22) < .7), v - .18, v); shade(im, b, np.clip(v, .03, .96), TE, .35)
    k = b & (np.abs(x - cx) < 30) & (y > cy - 10) & (y < cy - 3); paint(im, k, '#12081e'); paint(im, k & (np.abs(y - cy + 6.5) < 2) & ((x - cx + 60).astype(int) % 10 > 2), '#ff4cb0'); paint(im, k & (np.abs(y - cy + 7.6) < .6) & ((x - cx + 60).astype(int) % 10 > 2), '#ffc2e4')
    shade(im, (np.abs(x - cx) < 7) & (y > cy - 32) & (y < cy - 17), np.clip(.6 - .05 * (x - cx), .1, .9), TE, .2); paint(im, (np.abs(x - cx) < .7) & (y > cy - 42) & (y < cy - 31), TE[5]); paint(im, np.hypot(x - cx, y - cy + 42) < 1.8, '#ff4cb0')
    shade(im, ((x - cx) / 15.) ** 2 + ((y - cy - 21) / 9.) ** 2 < 1, np.clip(.5 - .05 * (x - cx), .1, .9), TE, .2); paint(im, ((x - cx) / 10.) ** 2 + ((y - cy - 25) / 5.) ** 2 < 1, '#fff0d8'); paint(im, (((x - cx) / 10.) ** 2 + ((y - cy - 25) / 5.) ** 2 < 1) & (((x - cx) / 8.) ** 2 + ((y - cy - 24) / 3.6) ** 2 > 1), '#ffb0d8')
    for s in (-1, 1): paint(im, (np.abs(x - cx - s * 34) < 1.2) & (np.abs(y - cy - 8) < 1.2), '#ff4cb0')
    return outline(im, '#05061a')


def koma(w, n):
    """ゲーム用の 1 こま（128×96、足もと (64, 87)）。ふちの線を 1 点足す"""
    a = np.array(sheetA(w))[n // 8 * 96:n // 8 * 96 + 96, n % 8 * 128:n % 8 * 128 + 128].copy(); m = a[..., 3] >= 128; a[~m] = 0; a[m, 3] = 255; return outline(a, '#0d0a22')
@lru_cache(None)
def sheetA(w): return Image.open(M + w + '.png').convert('RGBA')
if __name__ == '__main__':
    K = kao(); b = blank(700, 560); b[...] = (12, 14, 40, 255)
    for i, (n, k) in enumerate(K.items()): over(b, k, i % 7 * 100, i // 7 * 88)
    over(b, obi('h'), 0, 352); over(b, obi('l'), 264, 352); over(b, shashin(), 520, 430 - 78); over(b, junshiki(), 0, 460); over(b, koma('hi', 0), 180, 460); over(b, koma('le', 83), 260, 460); over(b, koma('hi', 52), 340, 460); save(b, _E + '/tmp/sis.png', 2)

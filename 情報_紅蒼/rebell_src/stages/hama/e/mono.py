# -*- coding: utf-8 -*-
"""落ちる物、殻、卵、子ガメ、皿。1 つのますは 34×24。絵は 36×28、置く時の基準は まん中"""
import os as _o; _R = _o.path.normpath(_o.path.dirname(_o.path.abspath(__file__)) + '/../../..'); _H = _R + '/stages/hama'      # rebell_src と、ここ（元の絵 e/src/・字体 e/ji/・途中の物 tmp/ は、手元だけ）
from px import *
LINE = '#0b0a24'; W, H = 36, 28; CX, CY = 18., 14.
KI = R('#5a2a10 #8f4d12 #c67c17 #eeab24 #ffd243 #ffe97c #fffbd0')
AKA = R('#4c0718 #860f27 #c01d33 #ea3c40 #ff6f5c #ffa68a #ffe0cc')
AO = R('#10205c #1b3b93 #2a62c6 #3f92ea #6fc0fb #aee4ff #effcff')
MID = R('#08332e #0f5440 #1d7d4a #38a64e #74cc58 #b6ea7a #f0ffc4')
DAI = R('#5c1d08 #93380b #cc5b10 #f08420 #ffae45 #ffd484 #fff0cc')
MURA = R('#2a104e #47207e #6d37b0 #9556d8 #bb82f2 #dbb4ff #f8ebff')
SIN = R('#4a5a94 #7288bc #9db4da #c3d6ee #e0eefb #f4fbff #ffffff')       # 真珠
PIN = R('#54407c #8a6aa8 #bf95cc #e6bfe0 #f9dcec #fff0f4 #ffffff')
TETU = R('#161a34 #323852 #545c76 #7a8399 #a2abbd #cdd5e2 #ffffff')


def G(w=W, h=H): return grid(w, h)
def kage(im): return outline(im, LINE)
def ten(im, x, y, c, a=255):
    if 0 <= x < im.shape[1] and 0 <= y < im.shape[0]: m = np.zeros(im.shape[:2], bool); m[int(y), int(x)] = 1; paint(im, m, c, a)


def hosizuna():
    im = blank(W, H); x, y = G(); dx, dy = x - CX, y - 14.6; a = np.arctan2(dx, -dy); r = np.hypot(dx, dy * 1.06); c = np.cos(a * 5) * .5 + .5; R0 = 6.6 + 6.2 * c ** 1.5; m = r < R0; n = np.abs(((a / (2 * np.pi) * 5 + .5) % 1) - .5); v = .60 - .028 * dy - .016 * dx - .30 * (r / R0) ** 3 + .18 * (n < .07) * (r > 2); shade(im, m, np.clip(v, .05, .97), KI, .35); im = kage(im)
    for q, (px, py) in enumerate(((16, 11), (20, 13), (15, 16), (19, 18), (22, 17), (18, 8), (12, 12), (24, 11), (13, 20), (23, 21))): ten(im, px, py, KI[1] if q % 3 else KI[2])
    ten(im, 15, 9, KI[6]); ten(im, 16, 9, KI[6]); ten(im, 14, 13, KI[6]); return im


def hana():
    im = blank(W, H); x, y = G()
    for i in (0, 3, 1, 4, 2):
        a = -np.pi / 2 + i * 2 * np.pi / 5; px, py = CX + np.cos(a) * 7.2, 14.4 + np.sin(a) * 6.4; dx, dy = x - px, y - py; u = dx * np.cos(a) + dy * np.sin(a); s = -dx * np.sin(a) + dy * np.cos(a); w = np.sin(u * 1.6 + s * 1.9) * .5; m = (u / 6.7) ** 2 + (s / 6.1) ** 2 < 1 + .10 * w; cen = np.hypot(x - CX, y - 14.4); v = .34 + .050 * cen - .035 * s * np.sign(np.cos(a) + .01) - .02 * (y - 14) - .10 * (np.abs(s) < .6) - .12 * (np.abs(np.abs(s) - 2.8) < .45) * (u > -2); one = blank(W, H); shade(one, m, np.clip(v, .08, .93), AKA, .3); e = m & dil(~m); paint(one, e, AKA[1]); paint(one, e & (y < py - 1) & (np.hypot(x - CX, y - 14) > 8), AKA[5]); over(im, one, 0, 0)
    im = kage(im); paint(im, np.hypot(x - CX, (y - 14.4) * 1.05) < 2.9, AKA[0])
    for i in range(8): ten(im, 18 + i * .85, 13.6 - i * .75, KI[4]); ten(im, 18 + i * .85, 14.6 - i * .75, KI[2])
    for p in ((24, 7), (26, 7), (25, 6), (25, 9), (23, 9), (26, 9)): ten(im, *p, KI[5])
    return im


def aman():
    """オカヤドカリ（アマン）。青い巻き貝を背おう"""
    im = blank(W, H); x, y = G(); leg = blank(W, H)
    for px, py, r in ((8, 21, 3.6), (12.4, 23.4, 2.9), (17, 24.4, 2.5), (22, 24.4, 2.4), (26, 23.6, 2.2)): shade(leg, np.hypot((x - px) / 1.15, y - py) < r, np.clip(.62 - .09 * (y - py) - .04 * (x - px), .05, .95), MURA, .2)
    shade(leg, np.hypot(x - 11, (y - 17.5) * 1.1) < 4, np.clip(.55 - .06 * (y - 17), .1, .9), MURA, .2)
    for ex in (7, 11): paint(leg, (np.abs(x - ex - .5) < .6) & (y > 9) & (y < 16), MURA[3]); paint(leg, np.hypot(x - ex - .5, y - 9.2) < 1.7, '#12092a'); ten(leg, ex, 8, '#ffffff')
    cl = blank(W, H); q = np.hypot((x - 5.6) / 1.15, y - 18.2); shade(cl, (q < 4.6) & ~((np.abs(y - 16.6 + (x - 2) * .25) < .9) & (x < 5.5)), np.clip(.72 - .07 * (y - 18) - .04 * (x - 5), .1, .96), MURA, .2); over(leg, kage(cl), 0, 0)
    over(im, kage(leg), 0, 0); dx, dy = (x - 20.6) / 11.4, (y - 12.6) / 10.6; d = np.hypot(dx, dy); m = d < 1; a = np.arctan2(dy, dx); s = (d * 2.45 - a / (2 * np.pi)) % 1; v = .66 - .24 * dy - .18 * dx - .30 * np.clip(d - .75, 0, 1) * 2 + .13 * np.cos(s * 2 * np.pi); sh = blank(W, H); shade(sh, m, np.clip(v, .08, .95), AO, .3); paint(sh, m & (s < .13) & (d > .16), AO[1]); paint(sh, m & (s > .30) & (s < .42) & (dx < .2) & (dy < .2), AO[6]); over(im, kage(sh), 0, 0); return im


def adan():
    im = blank(W, H); lf = blank(W, H); x, y = G()
    for px, an in ((9, 150), (27, 30), (13, 118), (23, 62), (18, 90)):
        t = np.clip(((x - 18) * np.cos(np.radians(an)) - (y - 10) * np.sin(np.radians(an))) / 10.5, 0, 1.01); s = (x - 18) * np.sin(np.radians(an)) + (y - 10) * np.cos(np.radians(an)); shade(lf, (t > 0) & (t < 1) & (np.abs(s) < 2.3 * (1 - t) + .4), np.clip(.55 + .2 * (s < 0) - .1 * t, .1, .9), MID, .1)
    over(im, kage(lf), 0, 0); dx, dy = (x - 18) / 11.2, (y - 16.2) / 9.8; d = np.hypot(dx, dy); m = d < 1; z = np.sqrt(np.clip(1 - d * d, 0, 1)); u = np.arcsin(np.clip(dx, -1, 1)) * 3.1; q = np.arcsin(np.clip(dy, -1, 1)) * 3.1; p1, p2 = (u + q) % 1, (u - q) % 1; e = np.minimum(np.minimum(p1, 1 - p1), np.minimum(p2, 1 - p2)); v = .30 + .36 * z - .24 * dy - .16 * dx + .30 * np.clip(e, 0, .35); b = blank(W, H); shade(b, m, np.clip(v, .05, .95), DAI, .2); paint(b, m & (e < .085), DAI[1]); over(im, kage(b), 0, 0); return im


def takara():
    im = blank(W, H); x, y = G(); dx, dy = (x - 18) / 14., (y - 14.6) / 10.2; d = np.hypot(dx, dy) + .04 * np.cos(np.arctan2(dy, dx) * 2); m = d < 1; z = np.sqrt(np.clip(1 - d * d, 0, 1)); v = .26 + .46 * z - .28 * dy - .12 * dx; shade(im, m, np.clip(v, .05, .96), MURA, .3); r = np.random.RandomState(4)
    for px, py, q in ((11, 12, 1.5), (16, 9, 1.3), (22, 9, 1.5), (26, 13, 1.3), (14, 17, 1.2), (24, 18, 1.4), (9, 16, 1.0), (19, 20, 1.2)): paint(im, m & (np.hypot(x - px - .5, y - py - .5) < q), MURA[5]); ten(im, px, py + 1, MURA[6])
    paint(im, m & (np.abs(y - 14.6 - 1.2 * np.sin(x * .35)) < .8) & (np.abs(dx) < .74), MURA[0]); paint(im, m & (np.abs(y - 13.2 - 1.2 * np.sin(x * .35)) < .5) & (np.abs(dx) < .70) & (x.astype(int) % 2 == 0), MURA[6]); im = kage(im); return im


def giza(x, n=5): t = (x - 3) / (30. / n) % 1; return np.abs(t - .5) * 2      # 0〜1 の山形
def kara(ue, glow=False):
    """月の光をためる殻の、上半分と下半分。われ目は、きっちり かみ合う"""
    w, h = 40, 30; im = blank(w, h); x, y = grid(w, h); cx = 20.; g = giza(x - 2, 5) * 5 - 2.5
    if ue: cy = 23.; m = (((x - cx) / 16.4) ** 2 + ((y - cy) / 17.) ** 2 < 1) & (y < cy + g); dy = (y - cy) / 17.
    else: cy = 9.; m = (((x - cx) / 16.4) ** 2 + ((y - cy) / 14.5) ** 2 < 1) & (y > cy + g - .6); dy = (y - cy) / 14.5
    dx = (x - cx) / 16.4; d = np.hypot(dx, dy); v = .72 - .30 * d ** 3 - .22 * dx - .18 * dy + (.10 if ue else .12); shade(im, m, np.clip(v, .05, .98), SIN, .35)
    tuki(im, m, x, y, 20.5, cy + .5, 9.4); niji(im, m, dx, dy, x, y)
    e = m & ~(np.roll(m, -1 if ue else 1, 0)); paint(im, e & (np.abs(dx) < .97), '#ffffff'); e2 = m & ~e & np.roll(e, -1 if ue else 1, 0); paint(im, e2, SIN[3]); paint(im, m & (np.hypot((x - 13) / 1.6, (y - (12 if ue else 14))) < 2.0) & ue, '#ffffff'); return kage(im)


def kane():
    im = blank(W, H); x, y = G(); dx, dy = x - 18, y - 14.4; r = np.hypot(dx / 1.18, dy); m = (r < 11.2) & (r > 5.4); q = (r - 8.3) / 2.9; v = .46 - .30 * q * np.sign(-dy - .3 * dx + .01) * np.minimum(1, np.abs(dy + .3 * dx) / 3) - .012 * dy; shade(im, m, np.clip(v, .05, .95), TETU, .3); im = kage(im)
    for a in range(0, 360, 60): ten(im, 18 + np.cos(np.radians(a + 30)) * 9.8, 14.4 + np.sin(np.radians(a + 30)) * 8.3, TETU[6]); ten(im, 19 + np.cos(np.radians(a + 30)) * 9.8, 15.4 + np.sin(np.radians(a + 30)) * 8.3, TETU[0])
    b = blank(W, H); bm = (np.abs(x - 18) < 5.2) & (y > 14) & (y < 25); shade(b, bm, np.clip(.62 - .05 * (y - 14) - .03 * (x - 18), .1, .9), TETU, .3); b = kage(b); paint(b, np.hypot(x - 18, y - 18) < 2.0, '#ff4cb0'); ten(b, 17, 17, '#ffe0f4'); paint(b, (np.abs(x - 18) < .9) & (y > 19) & (y < 22.5), '#ff4cb0'); over(im, b, 0, 0); return im


def awa_(w, h, P=SIN):
    """卵の形（上が細い）"""
    im = blank(w + 4, h + 4); x, y = grid(w + 4, h + 4); cx, cy = (w + 4) / 2, h * .56 + 2; dy = (y - cy); ry = np.where(dy < 0, h * .56, h * .44); dx = (x - cx) / (w / 2); d = np.hypot(dx, dy / ry); m = d < 1; v = .78 - .34 * d ** 3 - .20 * dx - .20 * dy / h; shade(im, m, np.clip(v, .05, .98), P, .35); return im, m, x, y, cx, cy, dx, dy / ry
def tamago(z, wareme=0):
    """月の卵。z = 0 小 〜 3 特大。wareme = ひびの進み 0〜2"""
    w, h = ((28, 32), (34, 40), (44, 52), (60, 72))[z]; im, m, x, y, cx, cy, dx, dy = awa_(w, h); r = np.random.RandomState(6 + z)
    niji(im, m, dx, dy, x, y); tuki(im, m, x, y, cx + .5, cy + 1, w * .29)
    paint(im, m & (np.hypot((dx + .42) / .20, (dy + .48) / .24) < 1), '#ffffff'); g = cy - 1 + (np.abs(((x - cx) / (w / 6.) + .5) % 1 - .5) * 2 - .5) * (4 + z)
    if wareme: k = np.abs(dx) < (.5 if wareme == 1 else 1.1); paint(im, m & k & (np.abs(y - g) < .9), '#4a6ad0'); paint(im, m & k & (np.abs(y - g - 1.2) < .6), '#ffffff')
    return kage(im)
def tamago_wari(z):
    """われた卵の上と下"""
    im = tamago(z); h, w = im.shape[:2]; x, y = grid(w, h); w0, h0 = w - 4, h - 4; cx, cy = w / 2, h0 * .56 + 2; g = cy - 1 + (np.abs(((x - cx) / (w0 / 6.) + .5) % 1 - .5) * 2 - .5) * (4 + z); a, b = im.copy(), im.copy(); a[y > g] = 0; b[y <= g] = 0; return outline(a, LINE), outline(b, LINE)


KW = R('#0c3f4a #14727a #27a79c #58d9b8 #a2f7d2 #eafff2'); KD = R('#10142c #1d2644 #2f3b5c #495878 #6c7f98 #9db0bd')
def kame(k, hikaru=True, s=1.):
    """子ガメ（左むき）。k = 歩き 4 こま。hikaru = 光の子ガメ、でなければ本物"""
    w, h = (26, 18) if hikaru else (18, 12); im = blank(w, h); x, y = grid(w, h); P = KW if hikaru else KD; q = w / 26.; cx, cy = w * .55, h * .50; t = (k % 4) / 4. * 2 * np.pi; sw = np.sin(t); hi = blank(w, h)
    for bx, by, sg, ln in ((-6.2, 4.0, 1, 7.4), (6.4, 3.2, -1, 4.4)):      # 手前のひれ
        a = np.radians(118 + sw * sg * 32) if bx < 0 else np.radians(62 - sw * 24); ux, uy = np.cos(a), np.sin(a); dx, dy = x - cx - bx * q, y - cy - by * q * .7; u = dx * ux + dy * uy; s_ = -dx * uy + dy * ux; shade(hi, (u > -1.5) & (u < ln * q) & (np.abs(s_) < (2.3 - .22 * u / q) * q + .25), np.clip(.55 - .05 * u / q, .1, .9), P, .2)
    a = np.radians(-122 - sw * 26); dx, dy = x - cx + 5.4 * q, y - cy + 3 * q; u = dx * np.cos(a) + dy * np.sin(a); s_ = -dx * np.sin(a) + dy * np.cos(a); shade(hi, (u > -1) & (u < 5.2 * q) & (np.abs(s_) < 1.7 * q), .32 * np.ones((h, w)), P, 0)
    hx, hy = cx - 10.2 * q, cy - .6 + sw * .5; shade(hi, np.hypot((x - hx) / (3.5 * q), (y - hy) / (3.0 * q)) < 1, np.clip(.72 - .07 * (y - hy), .2, .95), P, .2); over(im, outline(hi, LINE if hikaru else '#05060f'), 0, 0); paint(im, (np.abs(x - hx + .6) < .6) & (np.abs(y - hy + .1) < (1.1 if hikaru else .6)), '#08101e')
    sh = blank(w, h); dx, dy = (x - cx) / (8.6 * q), (y - cy + 1.0 * q) / (5.9 * q); d = np.hypot(dx, dy); m = d < 1; v = .76 - .34 * dy - .18 * dx - .22 * d ** 2; shade(sh, m, np.clip(v, .1, .95), P, .2); paint(sh, m & ((np.abs(np.abs(dx) - .36 + .10 * dy) < .07) | (np.abs(dy - .30 * np.cos(dx * 3)) < .09)) & (d < .9), P[1 if not hikaru else 2]); over(im, outline(sh, LINE if hikaru else '#05060f'), 0, 0); return im


def sara():
    """結界の皿：光の輪と、うすい水の面"""
    w, h = 46, 16; im = blank(w, h); x, y = grid(w, h); d = np.hypot((x - 23) / 21.5, (y - 7.5) / 5.4); paint(im, d < .96, '#3f8ff0', 66); shade(im, (d > .84) & (d < 1.04), np.clip(.62 - .05 * (y - 7), .2, .95), AO, .3); paint(im, (np.abs(d - .58) < .05) & (x.astype(int) % 3 > 0), '#aee4ff', 150); paint(im, (np.abs(d - .94) < .045) & (y < 7), '#ffffff')
    for i in range(6): a = i * np.pi / 3 + .3; ten(im, 23 + np.cos(a) * 16, 7.5 + np.sin(a) * 3.9, '#ffffff')
    return im
def kakera(k, P=SIN):
    n = 11; r = np.random.RandomState(20 + k % 4); pts = []; a = k * .8
    for i in range(3): t = a + i * 2.1; q = 2.6 + 2.4 * r.rand(); pts.append((5.5 + np.cos(t) * q, 5.5 + np.sin(t) * q))
    m = poly(n, n, pts); im = blank(n, n); x, y = grid(n, n); paint(im, m, P[3]); paint(im, m & (x + y < 10.4), P[6]); return outline(im, LINE)


def tuki(im, m, x, y, cx, cy, r):
    """殻にうかぶ三日月。上の殻と下の殻に半分ずつあって、合わさると ひとつになる"""
    a = np.hypot(x - cx, y - cy); b = np.hypot(x - cx - r * .46, y - cy + r * .22); q = m & (a < r) & (b > r * .80); paint(im, q, '#ffd766'); paint(im, q & (a > r - 1.3) & (x < cx), '#f2a83c'); paint(im, q & (b < r * .80 + 1.3), '#fff6c0')
def niji(im, m, dx, dy, x, y):
    """真珠の、うすい虹"""
    d = np.hypot(dx, dy); q = np.arctan2(dy, dx); t = (x.astype(int) + y.astype(int)) % 2 == 0
    for a0, c in ((.15, '#ffd4ec'), (.75, '#c4e0ff'), (1.35, '#c2f4ea'), (2.3, '#e4d0ff')): paint(im, m & t & (d > .66) & (d < .90) & (np.abs(((q - a0 + np.pi) % (2 * np.pi)) - np.pi) < .34), c)


MONO = {1: hosizuna, 2: hana, 3: aman, 4: adan, 5: takara, 8: kane}
if __name__ == '__main__':
    b = blank(330, 260); b[...] = (24, 34, 74, 255); X = 4
    for k in MONO: over(b, MONO[k](), X, 4); X += 38
    over(b, kara(True), X, 2); over(b, kara(False), X + 42, 2); X = 4
    for z in range(4): over(b, tamago(z, z % 3), X, 40); X += 66
    for z in range(4): u, d = tamago_wari(z); over(b, u, 4 + z * 66, 120); over(b, d, 4 + z * 66, 128)
    for k in range(4): over(b, kame(k), 4 + k * 30, 212); over(b, kame(k, False), 130 + k * 22, 214)
    over(b, sara(), 224, 212); [over(b, kakera(k), 274 + k * 12, 212) for k in range(4)]
    for i, k in enumerate((6, 1, 2, 3, 7)): im = kara(k == 7) if k > 5 else MONO[k](); over(b, im, 284 - im.shape[1] // 2, 200 - i * 24 - im.shape[0] // 2)
    save(b, _H + '/tmp/mono.png', 4)

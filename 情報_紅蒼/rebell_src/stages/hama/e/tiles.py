# -*- coding: utf-8 -*-
"""箱庭の面に貼る、64×64 のドット絵の板（16×8 枚）。左上から番号。明るさは昼の色で描き、夜の光は塗り（シェーダー）がつける"""
import os as _o; _R = _o.path.normpath(_o.path.dirname(_o.path.abspath(__file__)) + '/../../..'); _H = _R + '/stages/hama'      # rebell_src と、ここ（元の絵 e/src/・字体 e/ji/・途中の物 tmp/ は、手元だけ）
from px import *
from PIL import ImageFont, ImageDraw
from moji import glyph
N = 64; JP = 'fusion-pixel-12px-proportional-jp'
def pn(c, seed, cy=None):
    """はしがつながる、むらむら"""
    cy = cy or c; kx, ky = max(1, N // c), max(1, N // cy); g = np.random.RandomState(seed).rand(ky, kx); x, y = (np.arange(N) + .5) / N * kx, (np.arange(N) + .5) / N * ky; xi, yi = x.astype(int), y.astype(int); fx, fy = x - xi, y - yi; fx = fx * fx * (3 - 2 * fx); fy = (fy * fy * (3 - 2 * fy))[:, None]; a = g[yi % ky][:, xi % kx] * (1 - fx) + g[yi % ky][:, (xi + 1) % kx] * fx; b = g[(yi + 1) % ky][:, xi % kx] * (1 - fx) + g[(yi + 1) % ky][:, (xi + 1) % kx] * fx; return a * (1 - fy) + b * fy
def _pf(c, seed, cy, o):
    r = np.zeros((N, N)); a = 1.; t = 0
    for i in range(o): r += a * pn(max(2, c >> i), seed + i * 31, max(2, cy >> i)); t += a; a *= .55
    return r / t
def men(v, ramp, dit=.5): im = blank(N, N); shade(im, np.ones((N, N), bool), np.clip(v, .01, .99), ramp, dit, n=8); return im
X, Y = grid(N, N); RS = np.random.RandomState
SUNA = R('#8c7358 #a98d6c #c4a982 #d8c19a #e9d7b4 #f6ead0'); NURE = R('#4f4540 #665850 #7d6c5f #947f6e #ab9580'); KI_ = R('#2e2120 #47332c #62483a #7d5f4a #98785e #b39474'); SUMI = R('#17151d #24212b #33303c #45414e #5a5562 #736d78')
KAWARA = R('#1d2230 #2c3446 #3f4a60 #55637c #72819a #97a5ba'); TIN = R('#4a3a38 #6a5048 #7f6a60 #8f8880 #a8a7a2 #c6c8c6'); SIK = R('#8f887c #aaa292 #c2baa8 #d6cfbe #e6e0d2 #f3efe4'); ISI = R('#34363f #4a4d57 #636670 #7e8189 #9a9ca1 #b8b8b8')
TUTI = R('#5a4636 #725a44 #8a7056 #a3876a #b99e80 #cdb698'); KUSA = R('#1f3526 #2d4a2e #41643a #5a7f48 #7a9c5a #a0ba76'); MATU = R('#10231f #183629 #245036 #366c42 #54894f #7ea863'); KAWA_ = R('#2b1a18 #422a24 #5c3d32 #785444 #94705a #b08d72')
KON_ = R('#555a60 #6a6f75 #80858a #969a9d #adafb0 #c5c5c3'); TETU = R('#12141d #1d212e #2c3244 #40485e #5c667e #8893a8')

def hibi(im, seed, n, c):
    r = RS(seed)
    for _ in range(n):
        x, y = r.randint(0, N, 2); dx = r.choice([-1, 1])
        for _ in range(r.randint(3, 10)): im[y % N, x % N, :3] = c; y += 1; x += dx * (r.rand() < .5)
def ita(ramp, seed, w=8, tate=True, gap='#120e14'):
    v = np.zeros((N, N)); r = RS(seed); x, y = (X, Y) if tate else (Y, X); k = (x // w).astype(int); tone = r.rand(64) * .3; n = _pf(4, seed, 32, 3) if tate else _pf(32, seed, 4, 3); v = .32 + tone[k] + (n - .5) * .7; e = x % w; v += np.where(e < 1.5, .14, 0) - np.where(e > w - 1.6, .22, 0); im = men(v, ramp, .4); m = e > w - 1; im[m, :3] = hx(gap)
    for i in range(N // w):       # くぎ、ふし
        q = int(r.randint(4, N - 4)); yy, xx = (q, i * w + w // 2 - 1) if tate else (i * w + w // 2 - 1, q); im[yy:yy + 2, xx:xx + 2, :3] = ramp[0]; im[yy + 2 if tate else yy, xx if tate else xx + 2, :3] = ramp[4]
    return im
def suna(seed=1, ramp=SUNA, moyo=0):
    v = .36 + .5 * _pf(16, seed, 16, 4) + .05 * np.sin((Y + 3 * np.sin(X / N * 2 * PI)) / N * 2 * PI * 8) * moyo; im = men(v, ramp, .9); r = RS(seed)
    for _ in range(46): x, y = r.randint(0, N, 2); im[y, x, :3] = ramp[r.choice([0, 1, -1])]
    for _ in range(3 + seed % 3): x, y = r.randint(2, N - 5, 2); im[y, x:x + 3, :3] = hx('#fff6e6'); im[y + 1, x:x + 3, :3] = ramp[1]; im[y, x, :3] = hx('#f2c8b8')
    return im
PI = math.pi
def kawara():
    im = blank(N, N); px_, py_ = 16, 16; row = (Y // py_).astype(int); x = (X + (row % 2) * 8) % px_; y = Y % py_; u = (x - 8) / 8; v = .78 - .62 * np.abs(u + .2) ** 1.5 - .03 * (py_ - y) + .12 * (_pf(8, 5, 8, 2) - .5); ed = py_ - 2.6 + 2.2 * (1 - u * u); v = np.where(y > ed, .03, v); v = np.where((y > ed - 2) & (y <= ed), v + .2, v); v = np.where(np.abs(u) > .92, .05, v); im = men(v, KAWARA, .35); r = RS(4)
    for _ in range(7): a, b = r.randint(0, 4, 2); m = (row == a) & (((X + (row % 2) * 8) // px_).astype(int) % 4 == b); im[m, :3] = np.clip(im[m, :3].astype(int) + r.randint(-14, 16), 0, 255)
    return im
def namiita(): v = .52 + .30 * np.sin(X / 8 * 2 * PI) + .2 * (_pf(16, 8, 32, 3) - .5); s = _pf(8, 11, 32, 3); im = men(v, TIN[2:], .35); m = s + .16 * (Y / N) > .66; b = men(v, R('#3c2018 #5c3020 #7d452a #9a5c38'), .4); im[m] = b[m]; m = (Y.astype(int) % 32 == 0); im[m, :3] = (im[m, :3] * .55).astype(np.uint8); return im
def sikkui(): im = men(.62 + .35 * (_pf(16, 21, 16, 4) - .5) - .0 * Y, SIK, .5); hibi(im, 5, 5, SIK[1]); return im
def isigaki(seed=3, ramp=ISI, kazu=17, me='#1d1f26'):
    r = RS(seed); p = []
    while len(p) < kazu:
        q = r.rand(2) * N
        if all(np.hypot(*(((q - t + N / 2) % N) - N / 2)) > 10.5 for t in p): p.append(q)
    D = np.stack([np.hypot((X - a + N / 2) % N - N / 2, ((Y - b + N / 2) % N - N / 2) * 1.25) for a, b in p]); i = D.argmin(0); s = np.sort(D, 0); e = s[1] - s[0]; a = np.array(p); dx, dy = (X - a[i, 0] + N / 2) % N - N / 2, (Y - a[i, 1] + N / 2) % N - N / 2; tone = r.rand(kazu) * .25; v = .36 + tone[i] - .030 * dy - .016 * dx + .3 * (_pf(8, seed + 4, 8, 3) - .5); im = men(v, ramp, .4); im[e < 2.2, :3] = hx(me); m = (e >= 2.2) & (e < 3.6) & (dy < 0); im[m, :3] = ramp[4]; return im
def tuti(): im = men(.34 + .55 * _pf(16, 31, 16, 4), TUTI, .8); r = RS(6); [(_isi(im, *r.randint(3, N - 5, 2), r)) for _ in range(12)]; return im
def _isi(im, x, y, r): w = r.randint(2, 4); im[y:y + 2, x:x + w, :3] = ISI[4]; im[y + 1, x:x + w, :3] = ISI[3]; im[y + 2, x:x + w, :3] = TUTI[0]
def kusa():
    im = men(.28 + .5 * _pf(8, 41, 8, 3), KUSA, .9); r = RS(7)
    for _ in range(150): x, y = r.randint(0, N, 2); h = r.randint(2, 5); c = KUSA[r.choice([1, 3, 4, 5], p=[.3, .35, .25, .1])]; [im.__setitem__(((y - j) % N, x, slice(0, 3)), c) for j in range(h)]
    return im
def kawa(): v = .45 + .9 * (_pf(8, 51, 16, 3) - .5); im = men(v, KAWA_, .4); c = np.abs(((X + 5 * np.sin(Y / N * 4 * PI)) % 16) - 8) < 1.; c |= np.abs(((Y + 4 * np.sin(X / N * 4 * PI) + 7 * ((X // 16) % 2)) % 21.3) - 10) < 1; im[c, :3] = KAWA_[0]; return im
def konkuri(): im = men(.55 + .4 * (_pf(32, 61, 32, 4) - .5), KON_, .5); hibi(im, 9, 6, KON_[0]); m = (X < 1) | (Y < 1); im[m, :3] = KON_[1]; return im
def matuba():
    """松の葉のかたまり。上から光"""
    im = blank(N, N); r = RS(71); L = sorted([(r.rand() * 2 * PI, r.rand() ** .6) for _ in range(95)], key=lambda t: -math.sin(t[0]) * t[1])
    for a, q in sorted(L, key=lambda t: t[1], reverse=True):
        cx, cy = 32 + 25 * q * math.cos(a), 33 + 17 * q * math.sin(a)
        for k in range(11):
            b = -PI * (k + .5) / 11 + r.randn() * .12; l = 6 + 3 * r.rand(); t = .5 - .5 * (cy - 33) / 20 + .2 * math.sin(-b) - .25 * (k > 8) + .1 * r.randn(); c = MATU[int(np.clip(t * 5.4, 0, 5))]
            for j in range(int(l)): x, y = int(cx + math.cos(b) * j), int(cy + math.sin(b) * j * .8); im[np.clip(y, 0, 63), np.clip(x, 0, 63)] = (*c, 255)
    return im
def kusamura(seed=3, P=KUSA, hana=None, n=26, ho=0):
    im = blank(N, N); r = RS(seed)
    for i in range(n):
        x = 32 + r.randn() * 13; h = 20 + r.rand() * 34; k = (x - 32) * .35 + r.randn() * 7; c = 1 + int(i / n * 4)
        for j in range(int(h)):
            t = j / h; xx = int(x + k * t * t); yy = 63 - int(j)
            if 0 <= xx < 64: im[yy, xx] = (*P[min(5, c + (t > .6))], 255); (t < .5 and xx + 1 < 64) and im.__setitem__((yy, xx + 1), (*P[max(0, c - 1)], 255))
        if ho and i > n * .6:
            for j in range(9): a, b = int(x + k + r.randn() * .8), 63 - int(h) - j + 3; (0 <= a < 63 and 0 <= b) and im.__setitem__((b, slice(a, a + 2)), (*hx('#e8d8a8' if j % 2 else '#c0a878'), 255))
        if hana and i % 5 == 0:
            a, b = int(np.clip(x + k, 4, 59)), int(np.clip(63 - h * .7, 4, 58)); [im.__setitem__((b + j, a + i_), (*hx(hana if abs(i_) + abs(j) > 1 else '#fff6ff'), 255)) for i_ in range(-3, 4) for j in range(-3, 4) if i_ * i_ + j * j < 9]
    return im
def waku(im, c, w=1): im[:w, :, :] = (*hx(c), 255); im[-w:] = (*hx(c), 255); im[:, :w] = (*hx(c), 255); im[:, -w:] = (*hx(c), 255); return im
def shoji():
    v = .74 - .25 * np.hypot((X - 32) / 46, (Y - 40) / 50) + .1 * (_pf(16, 91, 16, 2) - .5); im = men(v, R('#b0642c #d98a3c #f2b455 #ffd583 #ffeab4 #fff8dc'), .5); m = (X.astype(int) % 16 < 2) | (Y.astype(int) % 13 < 2) | (Y > 52); im[m, :3] = hx('#3a241e'); m = (np.abs(X - 32) < 2) | (Y < 3) | (Y > 61) | (X < 2) | (X > 62); im[m, :3] = hx('#241614'); m = (Y > 54) & (Y < 61) & ~((np.abs(X - 32) < 2) | (X < 2) | (X > 62)); b = ita(KI_, 92, 8, False); im[m] = b[m]; return im
def mado(hikari=False):
    im = men(.45 + .3 * (Y / N) + .3 * (np.abs(((X + Y) % 40) - 20) < 5), R('#0c1224 #141d36 #1e2b4c #2c3f66 #456088') if not hikari else R('#c87a34 #eaa048 #ffc668 #ffe09a #fff2cc'), .3); m = (np.abs(X - 32) < 2) | (np.abs(Y - 32) < 1) | (X < 3) | (X > 61) | (Y < 3) | (Y > 61); im[m, :3] = hx('#3c2c28'); m = (X < 1) | (Y < 1); im[m, :3] = hx('#6c5444'); return im
def shatta(): v = .5 + .28 * np.sin(Y / 4 * 2 * PI) + .15 * (_pf(32, 95, 32, 3) - .5); im = men(v, R('#3a4450 #55626f #73818d #93a0a9 #b4bec3'), .3); m = _pf(8, 97, 16, 3) > .7; im[m, :3] = (im[m, :3] * [.9, .65, .5]).astype(np.uint8); return im
def ami():
    im = blank(N, N); a = np.abs(((X + Y) % 8) - 4) < .8; b = np.abs(((X - Y) % 8) - 4) < .8; im[a | b] = (*hx('#3f8a86'), 255); im[a & b] = (*hx('#8fd6c8'), 255); m = (Y > 2) & (Y < 6); im[m] = (*hx('#d8c8a0'), 255); m = ((X.astype(int) + 4) % 16 < 7) & (Y < 9); im[m] = (*hx('#f08a3c'), 255); m = ((X.astype(int) + 4) % 16 < 7) & (Y < 2); im[m] = (*hx('#ffc07a'), 255); return im
def ji(im, s, x, y, c, k=1, pkg=JP, size=12):
    for ch in s:
        g, a = glyph(pkg, ch, size, k=1); ys, xs = np.where(g[size // 2:size // 2 + size + 2, size // 2:size // 2 + size + 2])
        for p, q in zip(ys, xs):
            for i in range(k):
                for j in range(k):
                    if 0 <= y + p * k + i < im.shape[0] and 0 <= x + q * k + j < im.shape[1]: im[y + p * k + i, x + q * k + j] = (*hx(c), 255)
        x += int(round(a)) * k
def tetu(kou=False):
    im = men(.42 + .2 * (_pf(16, 101, 16, 3) - .5) + .1 * (1 - Y / N), TETU, .3); m = (X.astype(int) % 32 < 1) | (Y.astype(int) % 32 < 1); im[m, :3] = TETU[0]; m = (X.astype(int) % 32 == 1) | (Y.astype(int) % 32 == 1); im[m, :3] = TETU[4]; [im.__setitem__((slice(b, b + 2), slice(a, a + 2), slice(0, 3)), TETU[5]) for a in (4, 27, 36, 59) for b in (4, 27, 36, 59)]
    if kou: m = np.abs(Y - 32) < 3; im[m, :3] = hx('#ff2a50'); m = np.abs(Y - 32) < 1; im[m, :3] = hx('#ffc4d0')
    return im
def shiro(): im = blank(N, N); im[...] = 255; return im
def hanbai():
    """自動販売機のおもて"""
    im = blank(N, N); im[...] = (*hx('#d8e4ee'), 255); im[4:38, 5:59] = (*hx('#f6fdff'), 255); C = ['#e0384a', '#2f7fd8', '#2fae6a', '#f2b430', '#8a4a2a', '#f07ab0', '#3ac0c8']
    for r_ in range(3):
        for i in range(7): x = 8 + i * 7; y = 7 + r_ * 11; c = C[(i * 3 + r_ * 2) % 7]; im[y:y + 7, x:x + 4] = (*hx(c), 255); im[y + 2:y + 4, x:x + 4] = 255; im[y, x:x + 4] = (*hx('#9aa8b4'), 255)
        im[14 + r_ * 11, 5:59] = (*hx('#8c9aa8'), 255)
    im[41:48, 8:30] = (*hx('#b42840'), 255); ji(im, '帝国', 9, 39, '#ffffff') if 0 else None; im[42:47, 44:56] = (*hx('#2c3440'), 255); im[43, 46:54] = (*hx('#7dffb0'), 255); im[51:60, 12:52] = (*hx('#39434f'), 255); im[52:54, 13:51] = (*hx('#1a2028'), 255); im[41:48, 9:29, :3] = hx('#b42840'); im[43:46, 12:26, :3] = hx('#ffd8de'); return waku(im, '#7f8ea0', 2)
def harigami(): im = blank(N, N); im[...] = (*hx('#f3ead2'), 255); im[:13] = (*hx('#a01c34'), 255); ji(im, '帝国布告', 8, 0, '#fff0e0'); ji(im, '消灯', 8, 12, '#2a1a22', 2); ji(im, '夜の浜へ', 8, 35, '#a01c34'); ji(im, '出ぬこと', 8, 47, '#a01c34'); return waku(im, '#7a5a48')
def kanban(s, c='#f6ecd2', k='#3a2018', kk=2): im = ita(KI_, 120, 32, False); im[3:61, 3:61] = (*hx(c), 255); x = 32 - 12 * kk * len(s[0]) // 2; h = 12 * kk + 3; [ji(im, l, 32 - 6 * kk * len(l), 32 - h * len(s) // 2 + i * h, k, kk) for i, l in enumerate(s)]; return waku(im, '#2a1814', 2)
def noren(): im = blank(N, N); f = 2 * np.sin(X / 64 * 6 * PI); m = (Y < 44 + f) & ~((np.abs((X % 21.3) - 21) < .8) & (Y > 12)); v = .5 + .18 * np.sin(X / 64 * 10 * PI) - .1 * Y / 64; shade(im, m, v, R('#14224c #1e3470 #2c4a94 #4268b4'), .2); ji(im, '魚', 20, 11, '#f4f0e0', 2); im[~m] = 0; return im
def sima(a, b, w=8): im = blank(N, N); k = ((X + Y) // w).astype(int) % 2 == 0; im[...] = (*hx(a), 255); im[k] = (*hx(b), 255); return im
def nami(): return men(.5 + .5 * (_pf(16, 131, 8, 4) - .5) + .2 * np.sin(Y / N * 2 * PI * 4 + 2 * np.sin(X / N * 2 * PI)), R('#0c2038 #123050 #1b4568 #2a6084 #468aa6 #7cc0cc'), .5)
def kama(): im = ita(KI_, 140, 16, False); m = (X < 5) | (X > 59) | (Y < 5) | (Y > 59) | (np.abs(X - Y) < 4); b = men(.6 + 0 * X, KI_, .4); im[m] = b[m]; m2 = dil(m) & ~m; im[m2, :3] = KI_[0]; return im
def fune(): im = ita(R('#5a6a78 #8294a0 #a9b8bf #cbd6d8 #e6ecea #fbfdfa'), 150, 12, False, '#3c4854'); m = Y > 44; b = ita(R('#1a3058 #24447c #305a9c #4476b8 #6a98ce #9cc0e0'), 151, 12, False); im[m] = b[m]; m = np.abs(Y - 43) < 1.6; im[m, :3] = hx('#d8404c'); return im
def toubu(): im = suna(77, NURE); return im
TILES = [lambda: suna(1, SUNA, 1), toubu, lambda: ita(SUMI, 2), lambda: ita(KI_, 3), kawara, namiita, sikkui, isigaki, tuti, kusa, kawa, konkuri, matuba, kusamura, shoji, mado,
         shatta, ami, lambda: ita(R('#6a5228 #8f7238 #b3934e #cdb06c #e2ca90 #f4e4b8'), 9, 8), tetu, lambda: tetu(True), shiro, lambda: isigaki(13, R('#2c2a30 #423f45 #5b565a #757070 #928c88 #b0aaa2'), 7, '#201e24'), lambda: isigaki(23, KON_, 12), noren, lambda: ita(KI_, 27, 10, False), kama, hanbai, harigami, lambda: suna(5, SUNA, 3), lambda: kusamura(8, KUSA, '#f09ac8', 30), lambda: men(.5 + .5 * (_pf(16, 33, 16, 3) - .5) + .2 * (np.abs((X % 32) - 16) < 1), R('#173a6c #2054942 #2c6cb4 #4a8acc'.replace('2054942', '205494')), .3),
         fune, lambda: kanban(['夜の浜', '立入禁止'], kk=1), lambda: kanban(['吹上']), lambda: kanban(['魚'], '#20407c', '#f6f0e0', 3), lambda: sima('#e8b020', '#241c20'), nami, lambda: kusamura(18, R('#3a3a22 #5a5630 #7c7440 #9c9254 #bcb070 #d8cc94'), None, 22, 1), lambda: mado(True), lambda: men(.4 + .5 * (_pf(8, 160, 8, 3) - .5), R('#26282e #34373e #454850 #5a5d64'), .6)]
# ---- 塔の中 ----
def _bin(im, x, y, w, h, c, r):
    """星砂の小びん。中で、島の夜の光がゆれる"""
    c = np.array(hx(c), float); d = c * .28 + np.array([10, 12, 34]); im[y:y + h, x:x + w] = (*d.astype(int), 255); im[y + 2:y + h - 1, x + 1:x + w - 1] = (*(c * .72 + 18).clip(0, 255).astype(int), 255); im[y + h // 2:y + h - 1, x + 1:x + w - 1] = (*(c * .55 + 255 * .45).clip(0, 255).astype(int), 255)
    for _ in range(3): a, b = x + 1 + r.randint(0, w - 2), y + 2 + r.randint(0, h - 3); im[b, a] = (255, 255, 255, 255)
    im[y - 2:y, x + w // 2 - 1:x + w // 2 + 2] = (*hx('#c89a5c'), 255); im[y + 2:y + h - 3, x + 1] = (*(c * .3 + 255 * .7).clip(0, 255).astype(int), 255)
def tana_bin():
    im = ita(SUMI, 171, 10, True); im[..., :3] = (im[..., :3] * .55).astype(np.uint8); r = RS(41); C = ['#58e0ff', '#7ad0ff', '#4cf0d8', '#a8e8ff', '#68b8ff', '#8cf8e0']
    for j, y in enumerate((18, 38, 58)):
        x = 3
        while x < 58: w = r.randint(6, 9); h = r.randint(9, 13); (r.rand() < .9) and _bin(im, x, y - h, min(w, 62 - x), h, C[r.randint(0, 6)], r); x += w + r.randint(1, 3)
        b = men(.6 - .1 * ((Y - y) % 3), KI_, .3); m = (Y > y - .5) & (Y < y + 3); im[m] = b[m]; m = (Y > y + 3) & (Y < y + 4.4); im[m, :3] = hx('#160e14')
    m = (X < 3) | (X > 61); b = men(.5 + 0 * X, KI_, .4); im[m] = b[m]; return im
def tana_hon():
    im = ita(SUMI, 172, 10, True); im[..., :3] = (im[..., :3] * .6).astype(np.uint8); r = RS(42); C = ['#7c2c30', '#2c4a6c', '#4c5c34', '#8c6430', '#5a3c5c', '#c8b890', '#37494c']
    for y in (19, 39, 59):
        x = 3
        while x < 58:
            w = r.randint(3, 6); h = r.randint(11, 16); c = np.array(hx(C[r.randint(0, 7)]), float)
            if r.rand() < .14: x += w + 2; continue
            im[y - h:y, x:x + w] = (*(c * .8).astype(int), 255); im[y - h:y, x] = (*(c * 1.25).clip(0, 255).astype(int), 255); im[y - h + 3, x:x + w] = im[y - 4, x:x + w] = (*hx('#d8b868'), 255); im[y - h:y, x + w - 1] = (*(c * .5).astype(int), 255); x += w
        b = men(.6 - .1 * ((Y - y) % 3), KI_, .3); m = (Y > y - .5) & (Y < y + 3); im[m] = b[m]; m = (Y > y + 3) & (Y < y + 4.4); im[m, :3] = hx('#160e14')
    m = (X < 3) | (X > 61); b = men(.5 + 0 * X, KI_, .4); im[m] = b[m]; return im
def kikai():
    """帝国の機械の板。歯車と、赤い線"""
    im = tetu()
    for cx, cy, q, n in ((20, 22, 13, 10), (43, 37, 15, 12), (18, 50, 8, 8)):
        a = np.arctan2(Y - cy, X - cx); d = np.hypot(X - cx, Y - cy); m = d < q + 2.2 * (np.cos(a * n) > .1); v = .62 - .3 * (Y - cy) / q * .6 + .12 * np.cos(a * 2 + 1); b = men(v, R('#3c2c20 #6a4c2c #9c743c #cc9c50 #f0cc80'), .3); k = dil(m) & ~m; im[k, :3] = hx('#14121c'); im[m] = b[m]; m = (d < q * .62) & (d > q * .5); im[m, :3] = hx('#4a3420'); m = d < q * .22; im[m, :3] = hx('#14121c')
    m = (Y > 2) & (Y < 5) & (X > 30) & (X < 60); im[m, :3] = hx('#ff2a50'); m = (np.abs(Y - 3.5) < .8) & (X > 30) & (X < 60); im[m, :3] = hx('#ffc4d0'); return im
def renzu():
    """灯台のレンズ。輪のつらなり"""
    d = np.hypot((X - 32) * .9, Y - 32); v = .55 + .42 * np.sin(d * 1.05) - .006 * d; im = men(v, R('#6a7c9c #9cb8d0 #cfe6f0 #f4fbff #ffffff'), .25); m = d < 7; im[m, :3] = 255; m = (np.abs(X - 32) > 29) | (np.abs(Y - 32) > 30); b = men(.5 + .2 * np.sin(Y), R('#5a3c1c #9c6c30 #d8a850 #ffe09c'), .2); im[m] = b[m]; return im
def mado_umi():
    """塔の窓。夜の海と星"""
    im = men(np.clip(Y / 64 * .9 + .04 * (_pf(16, 181, 16, 2) - .5), 0, 1), R('#0a1030 #101a44 #1a2a5c #2a3c74 #40548c'), .5); r = RS(45); m = Y > 42; b = men(.3 + .5 * (_pf(16, 182, 6, 3) - .2), R('#0a1830 #10284c #1c4468 #3c7090'), .4); im[m] = b[m]
    for _ in range(26): a, b_ = r.randint(4, 60), r.randint(4, 40); im[b_, a, :3] = hx(['#cfe0ff', '#8aa4e0', '#ffffff'][r.randint(0, 3)])
    m = (np.abs(X - 32) < 1.6) | (np.abs(Y - 32) < 1.4); im[m, :3] = hx('#4a3020'); m = (X < 4) | (X > 60) | (Y < 4) | (Y > 60); b = men(.55 + .2 * (X < 2), KI_, .4); im[m] = b[m]; return im
def tobira():
    im = ita(KI_, 173, 11, True)
    for y in (11, 50): m = np.abs(Y - y) < 3; b = men(.5 - .1 * (Y - y), TETU, .3); im[m] = b[m]; m = np.abs(np.abs(Y - y) - 3.5) < .6; im[m, :3] = hx('#14101a')
    d = np.hypot(X - 51, Y - 33); m = (d < 4.6) & (d > 2.4); im[m, :3] = hx('#e0b050'); m = (X < 3) | (X > 61) | (Y < 3); im[m, :3] = hx('#241614'); return im
def siroisi():
    """白くぬった石の壁。はがれた所に、石が見える"""
    im = isigaki(31, R('#3a3640 #5a545c #7c7478 #9c9490 #bcb4a8 #d8d0c0'), 11); a = men(.55 + .5 * (_pf(16, 183, 16, 4) - .5), R('#8c8478 #b4a894 #d4c8b0 #ece2c8 #fbf5e2'), .5); m = _pf(8, 184, 8, 3) < .62; im[m] = a[m]; k = dil(m) & ~m; im[k, :3] = (im[k, :3] * .55).astype(np.uint8); return im
def kaizu():
    """壁の海図"""
    im = men(.6 + .3 * (_pf(16, 185, 16, 3) - .5), R('#a8905c #c8b07c #e4d0a0 #f6e8c4'), .4); u = _pf(6, 186, 6, 3); m = u > .58; im[m, :3] = (im[m, :3] * [.82, .80, .68]).astype(np.uint8); k = dil(m) & ~m; im[k, :3] = hx('#6a4c30')
    for a in range(8, 64, 14): im[a, 3:61, :3] = (im[a, 3:61, :3] * .86).astype(np.uint8); im[3:61, a, :3] = (im[3:61, a, :3] * .86).astype(np.uint8)
    for i in range(40): x, y = int(10 + i * 1.1), int(50 - i * .7 + 4 * math.sin(i * .3)); (i % 4 < 2) and im.__setitem__((slice(y, y + 2), slice(x, x + 2), slice(0, 3)), hx('#a8283c'))
    im[9:13, 50:54, :3] = hx('#a8283c'); return waku(im, '#5a3c24', 2)
def teibako():
    im = kama(); m = (np.abs(X - 32) < 15) & (np.abs(Y - 32) < 11); im[m, :3] = hx('#e8dcc0'); ji(im, '帝国', 20, 26, '#a01c34'); m = ((np.abs(X - 32) < 15) & (np.abs(Y - 32) < 11)) & ~((np.abs(X - 32) < 14) & (np.abs(Y - 32) < 10)); im[m, :3] = hx('#a01c34'); return im
def sikimono():
    """丸く編んだ敷物"""
    d = np.hypot(X - 32, Y - 32); v = .5 + .35 * np.sin(d * 1.4) + .1 * np.sin(np.arctan2(Y - 32, X - 32) * 24); im = men(v, R('#4a2c30 #7c4440 #b06c4c #dca468 #f4d898'), .3); m = (d > 17) & (d < 22); b = men(v, R('#1c3050 #2c5078 #4c80a4 #84b4c4'), .3); im[m] = b[m]; im[d > 31] = 0; return im
def nissi():
    """机の上の、ひらいた日誌"""
    im = blank(N, N); m = (np.abs(X - 32) < 29) & (np.abs(Y - 32) < 20); im[m] = (*hx('#5a3020'), 255); m = (np.abs(X - 32) < 27) & (np.abs(Y - 31) < 18); im[m] = (*hx('#f4ead0'), 255); m &= np.abs(X - 32) < 2.5; im[m, :3] = hx('#c8b490'); r = RS(47)
    for y in range(18, 46, 4):
        for x0 in (8, 37): l = r.randint(10, 20); im[y, x0:x0 + l, :3] = hx('#5c5468')
    return im
TILES += [tana_bin, tana_hon, kikai, renzu, mado_umi, tobira, siroisi, kaizu, teibako, sikimono, nissi]
def build(rows=8):
    a = blank(1024, N * rows)
    for i, f in enumerate(TILES): a[i // 16 * N:i // 16 * N + N, i % 16 * N:i % 16 * N + N] = f()
    return a
if __name__ == '__main__': a = build(4); Image.fromarray(a[:192]).resize((2048, 384), 0).save(_H + '/tmp/tiles.png')

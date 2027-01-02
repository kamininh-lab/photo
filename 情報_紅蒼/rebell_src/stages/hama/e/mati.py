# -*- coding: utf-8 -*-
"""夜の茶花の町を、上から見た部品。1 ます = 44×40。夜（y）と朝（a）の二つの色で、同じ形を描く"""
import os as _o; _R = _o.path.normpath(_o.path.dirname(_o.path.abspath(__file__)) + '/../../..'); _H = _R + '/stages/hama'      # rebell_src と、ここ（元の絵 e/src/・字体 e/ji/・途中の物 tmp/ は、手元だけ）
from ki import *
from mono import hosizuna
TW, TH = 44, 40
Y = dict(kusa=R('#050a1e #081229 #0c1c36 #112a42 #183a4c #245054 #3a6c5c #5c8c6a'), suna=R('#1a2248 #26325c #344570 #465a84 #5c7298 #768cac #94a8be #b6c6cf #d6e0dc'), isi=R('#0b1030 #141c42 #222e58 #34446e #4b5f86 #687da0 #8ea0b8 #bac8d2 #e0e8e6'), ki=R('#0c0a20 #181430 #2a2040 #40304e #5a465c #78626c #9a8480'), kabe=R('#12142e #20244a #323a64 #4a557e #677498 #8896b2 #b0bccc'), aka=R('#1a0c26 #30143a #4c1e48 #6c2c52 #8e405a #b05c62 #cc8070'), kaya=R('#120f24 #221b36 #362c48 #4e4056 #6a5862 #88746c #a8947c'), ao=R('#0a1230 #122048 #1c3260 #2a4878 #3e648e #5c86a4 #84acba'), ha=R('#050c1c #081a28 #0d2a34 #144040 #1e5848 #2e7450 #4c925c #7cb470'), mizu=R('#061034 #0a1e4c #103464 #1a4e7c #2a6e94 #4494aa #74bebe #b4e6dc'), hi=R('#7a2c1c #c05a24 #f09a3c #ffcc66 #ffeeb0'))
A = dict(kusa=R('#2a2c4a #3a4658 #4c6460 #648464 #84a468 #a8c070 #ccd888 #eceeb0'), suna=R('#6a5876 #85708a #a48c9c #c2a8a8 #dac2b2 #ecd8c0 #f7e8cf #fdf4e0 #ffffff'), isi=R('#4a4268 #655c80 #857c98 #a49cae #c0b8be #d8d0cc #ebe5da #f8f4ea #ffffff'), ki=R('#2c2240 #463452 #634c60 #846a70 #a68a82 #c6aa98 #e4ccb4'), kabe=R('#4c4468 #6c6284 #90869e #b2a8b4 #d0c8c8 #e8e2da #faf6ec'), aka=R('#56243e #7e3446 #a84a4c #cc6852 #e6885e #f6ac78 #ffd0a0'), kaya=R('#463650 #66505e #886e6c #a88c78 #c8ac88 #e2caa0 #f6e6c4'), ao=R('#2c3c6c #3e5888 #5478a2 #7098b8 #92b6c8 #b8d2d6 #e0ecea'), ha=R('#1c2c44 #26444c #34604e #4a8050 #6ca254 #94c062 #c0da82 #e8f2b4'), mizu=R('#284a80 #346898 #4488a8 #5ca8b6 #7cc4c0 #a4dccc #d0f0dc #ffffff'), hi=R('#a4684c #cc905c #ecbc7c #ffe2a8 #fff6d8'))
L = '#060718'


def pn(w, h, c, seed, oct=3, cy=None):
    """はしとはしが、つながる むら（0〜1）"""
    r = np.random.RandomState(seed); cy = cy or c; fx = np.fft.fftfreq(w) * c; fy = np.fft.fftfreq(h)[:, None] * cy; f = np.hypot(fx, fy); a = np.exp(-(f / .55) ** 2) + .5 * np.exp(-(f / 1.2) ** 2) * (oct > 1) + .25 * np.exp(-(f / 2.6) ** 2) * (oct > 2); z = np.real(np.fft.ifft2(np.fft.fft2(r.randn(h, w)) * a)); z -= z.mean(); return np.clip(.5 + z / z.std() * .22, 0, 1)


def ji(P):
    """道でない所の地面（5×5 ます）"""
    w, h = TW * 5, TH * 5; im = blank(w, h); v = .26 + .34 * (pn(w, h, 46, 1) - .5) + .22 * (pn(w, h, 5, 2, 2, 3) - .5); shade(im, np.ones((h, w), bool), np.clip(v, .03, .8), P['kusa'], .5); r = np.random.RandomState(4)
    for _ in range(420):      # 草の葉
        x, y, t = r.randint(w), r.randint(h), r.randint(2, 5); s = r.choice([-1, 1])
        for i in range(r.randint(2, 5)): im[(y - i) % h, (x + s * (i // 2)) % w, :3] = P['kusa'][min(7, t + i // 2)]
    return im


def suna(P):
    """白砂の道（5×5 ます）"""
    w, h = TW * 5, TH * 5; im = blank(w, h); v = .60 + .26 * (pn(w, h, 52, 7) - .5) + .12 * (pn(w, h, 3, 8, 1, 1.6) - .5); shade(im, np.ones((h, w), bool), np.clip(v, .1, .95), P['suna'], .55); r = np.random.RandomState(9)
    for _ in range(260):      # サンゴの小石
        x, y, s, k = r.randint(w), r.randint(h), r.randint(1, 4), r.randint(6, 9)
        for i in range(s): im[y, (x + i) % w, :3] = P['suna'][k]; im[(y + 1) % h, (x + i) % w, :3] = P['suna'][2]
    return im


def isidatami(k, P):
    """ますのまん中の、平たいサンゴの石。一歩ぶんの目じるし"""
    w, h = TW, TH; im = blank(w, h); r = np.random.RandomState(30 + k); x, y = grid(w, h); pts = [(13 + r.randint(-1, 2), 14), (29 + r.randint(-2, 2), 12 + r.randint(0, 2)), (15 + r.randint(-1, 3), 27), (31, 26 + r.randint(-1, 2))]; rr = [(9, 6.4), (8.4, 5.8), (8.2, 5.8), (9, 6.6)]
    wx = x + (noise(w, h, 4, 4, k) - .5) * 3; wy = y + (noise(w, h, 4, 4, k + 50) - .5) * 2.4
    for (cx, cy), (a, b) in zip(pts, rr):
        d = (np.abs(wx - cx) / a) ** 2.8 + (np.abs(wy - cy) / b) ** 2.8; paint(im, d < 1.5, P['suna'][2], 150); m = d < 1; v = .78 - .03 * (y - cy) + .12 * (noise(w, h, 2, 1.4, k + 9) - .5); shade(im, m, np.clip(v, .4, .97), P['suna'], .3); paint(im, m & ~np.roll(m, 1, 0), P['suna'][8]); paint(im, m & ~np.roll(m, -1, 0), P['suna'][4])
    return im


def heri(n, k, P):
    """道のふち。草と、積んだサンゴの石。n = u r d l（ふさがっている側）"""
    w, h = TW, TH; im = blank(w, h); x, y = grid(w, h); r = np.random.RandomState(70 + k * 7 + 'urdl'.index(n)); nz = noise(w, h, 6, 6, 60 + k) * 4; d = {'u': y, 'd': h - y, 'l': x, 'r': w - x}[n]; paint(im, (d + nz < 9.5), P['suna'][2], 110); m = d + nz < 6.5; shade(im, m, np.clip(.36 - .03 * d + .2 * (noise(w, h, 3, 2, k) - .5), .05, .8), P['kusa'], .4); yoko = n in 'ud'; t = r.randint(0, 4)
    while t < (w if yoko else h) - 3:
        s = r.randint(4, 8); q = r.uniform(1.0, 3.4); cx, cy = (t + s / 2, q if n == 'u' else h - q) if yoko else (q if n == 'l' else w - q, t + s / 2); m = ((x - cx) / (s * .56)) ** 2 + ((y - cy) / 3.0) ** 2 < 1; paint(im, dil(m), L, 190); shade(im, m, np.clip(.70 - .11 * (y - cy) - .05 * (x - cx), .1, .95), P['isi'], .2); t += s + r.randint(0, 3)
    for _ in range(9 if yoko else 7):
        a = r.randint(1, (w if yoko else h) - 1); g = r.randint(2, 5); X, Y_ = (a, r.randint(5, 8) if n == 'u' else h - r.randint(2, 6)) if yoko else (r.randint(3, 7) if n == 'l' else w - r.randint(4, 8), a)
        for i in range(g):
            if 0 <= Y_ - i < h and 0 <= X < w: im[Y_ - i, X] = np.append(P['kusa'][min(7, 3 + i)], 255)
    return im
def kado_(n, P):
    """ふたつの道のあいだの、ななめの角（ur・dr・dl・ul）の草"""
    w, h = TW, TH; im = blank(w, h); x, y = grid(w, h); cx, cy = (w if 'r' in n else 0), (h if 'd' in n else 0); d = np.hypot(x - cx, y - cy) + noise(w, h, 4, 4, 5) * 3; paint(im, d < 10, P['suna'][2], 110); shade(im, d < 7.5, np.clip(.34 + .2 * (noise(w, h, 3, 2, 8) - .5), .05, .8), P['kusa'], .4); sx, sy = (w - 3.5 if 'r' in n else 3.5), (h - 2.5 if 'd' in n else 2.8); m = ((x - sx) / 4.) ** 2 + ((y - sy) / 3.) ** 2 < 1; paint(im, dil(m), L, 190); shade(im, m, np.clip(.7 - .11 * (y - sy), .1, .95), P['isi'], .2); return im


def kawara(im, m, x0, y0, P, hi=.0, st=5):
    """かわら屋根：丸がわらの列と、白いしっくい"""
    h, w = m.shape; x, y = grid(w, h); k = ((x - x0) % st) / st; q = ((y - y0) % 5) / 5; v = .62 + hi - .42 * np.abs(k - .42) - .16 * (q > .78) - .012 * (y - y0); shade(im, m, np.clip(v, .05, .95), P, .15); paint(im, m & (k > .82), P[0]); paint(im, m & (q < .2) & (k > .3) & (k < .6), P[6])


def ie(k, P, w=50, h=50, asa=False):
    """戸口のある家（ひとますぶん）。返り：（暗い絵、灯りのついた窓だけの絵）"""
    im = blank(w, h); hi = blank(w, h); x, y = grid(w, h); c = w / 2; r = np.random.RandomState(k); RF = (P['aka'], P['kaya'], P['ao'], P['aka'], P['kaya'])[k % 5]; ye = 25      # のき
    kb = (np.abs(x - c) < 20) & (y > ye - 2) & (y < h - 1); v = .62 - .012 * (x - c) + .10 * (noise(w, h, 3, 3, k) - .5) - .22 * (y < ye + 4); shade(im, kb, np.clip(v, .05, .9), P['kabe'] if k % 2 == 0 else P['ki'], .2)
    if k % 2: paint(im, kb & (x.astype(int) % 5 == 0), P['ki'][1])
    paint(im, kb & (y > h - 5), P['isi'][3]); paint(im, kb & (y > h - 5) & (x.astype(int) % 7 == 0), P['isi'][1])
    # 戸（まん中）と、左右の窓
    to = (np.abs(x - c) < 7) & (y > ye + 3) & (y < h - 2); paint(im, dil(to), P['ki'][0]); shade(im, to, np.clip(.42 - .02 * (x - c), .1, .9), P['ki'], .2); paint(im, to & (np.abs(x - c) < .6), P['ki'][0]); paint(im, to & (np.abs(y - ye - 12) < .6), P['ki'][1]); paint(im, to & (np.abs(x - c - 2.5) < .6) & (np.abs(y - ye - 14) < 1.2), P['isi'][6])
    for s in (-1, 1):
        md = (np.abs(x - c - s * 13.5) < 3.6) & (y > ye + 5) & (y < ye + 14); paint(im, dil(md), P['ki'][0]); paint(im, md, P['mizu'][1] if not asa else P['mizu'][4]); paint(im, md & (np.abs(x - c - s * 13.5) < .6), P['ki'][1]); shade(hi, md, np.clip(.95 - .05 * (y - ye - 5), .5, .99), P['hi'], .3); paint(hi, md & (np.abs(x - c - s * 13.5) < .6), P['hi'][1]); paint(hi, md & (np.abs(y - ye - 9) < .6), P['hi'][1])
    gl = to & ((np.abs(x - c) > 1.5) & (np.abs(x - c) < 5.6) & (y < ye + 11) & (y > ye + 5)); shade(hi, gl, np.clip(.9 - .05 * (y - ye - 5), .4, .99), P['hi'], .3)
    # 屋根
    top = 3; g = np.clip((y - top) / (ye - top), 0, 1); hw = 13 + 12 * g ** .85 + (1.5 if k % 5 in (1, 4) else 0); m = (np.abs(x - c) < hw) & (y > top) & (y < ye + 1)
    if k % 5 in (1, 4): thatch(im, m, 20 + k, RF, 1.0, 6, c); paint(im, m & (y > ye - 1), RF[0]); mm = (np.abs(x - c) < 14) & (np.abs(y - top - 1.5) < 2); shade(im, mm, np.clip(.8 - .1 * (y - top), .1, .9), RF, .2)
    elif k % 5 == 2:
        v = .60 - .10 * (x > c + 4) - .01 * (y - top); shade(im, m, np.clip(v, .05, .95), RF, .2); paint(im, m & ((x - c + 60).astype(int) % 4 == 0), RF[1]); paint(im, m & (y < top + 2), RF[6])
    else:
        kawara(im, m, c, top, RF); mm = (np.abs(x - c) < 14.5) & (np.abs(y - top - 1) < 1.6); paint(im, mm, P['isi'][6]); paint(im, mm & (y > top + 1.4), P['isi'][3])
        for s in (-1, 1): d = np.abs((x - c) * s - hw + 1.2) < 1.3; paint(im, m & d, P['isi'][5])
    paint(im, (np.abs(x - c) < 20) & (y > ye + .5) & (y < ye + 3), P['ki'][0], 170)
    if k % 5 in (0, 3):      # 屋根の上のシーサー
        sx = c + 8; paint(im, (np.abs(x - sx) < 2.4) & (y > top - 3) & (y < top + 1.5), RF[5]); paint(im, (np.abs(x - sx - 1) < 1.6) & (y > top - 4) & (y < top - .5), RF[6])
    return outline(pad(im, 1, 1, 1, 1), L), pad(hi, 1, 1, 1, 1)


def ooie(k, P, asa=False):
    """町のはずれの、大きい家。白い石垣つき"""
    w, h = 96, 86; im = blank(w, h); hi = blank(w, h); x, y = grid(w, h); c = w / 2; RF = (P['aka'], P['kaya'], P['ao'])[k % 3]; ye = 40; kb = (np.abs(x - c) < 38) & (y > ye - 3) & (y < 68); shade(im, kb, np.clip(.56 - .006 * (x - c) - .2 * (y < ye + 6), .05, .9), P['ki'] if k != 2 else P['kabe'], .2)
    for i in range(5):
        cx = c - 28 + i * 14; md = (np.abs(x - cx) < 5.6) & (y > ye + 6) & (y < 66); paint(im, dil(md), P['ki'][0]); paint(im, md, P['kabe'][2 if not asa else 4]); paint(im, md & ((np.abs(x - cx) < .6) | ((y - ye).astype(int) % 7 == 0)), P['ki'][1])
        if i in ((1, 2), (2, 3), (3,))[k]: shade(hi, md, np.clip(.9 - .02 * (y - ye - 6), .4, .99), P['hi'], .4); paint(hi, md & ((np.abs(x - cx) < .6) | ((y - ye).astype(int) % 7 == 0)), P['hi'][1])
    top = 5; g = np.clip((y - top) / (ye - top), 0, 1); hw = 20 + 27 * g ** .9; m = (np.abs(x - c) < hw) & (y > top) & (y < ye + 1)
    if k == 1: thatch(im, m, 5, RF, 1.0, 8, c)
    elif k == 2: shade(im, m, np.clip(.62 - .10 * (x > c + 8) - .006 * (y - top), .05, .95), RF, .2); paint(im, m & ((x - c + 60).astype(int) % 5 == 0), RF[1])
    else: kawara(im, m, c, top, RF, 0, 6)
    paint(im, (np.abs(x - c) < 21) & (np.abs(y - top - 1) < 2), P['isi'][6] if k != 1 else RF[5]); paint(im, m & (y > ye - 1), RF[0]); wl = wall(w, 20, 3 + k, P['isi'], 9, moss=.1); nz = noise(w, 1, 7, 1.01, k)[0] * 3; wm = (y > 64 + nz[None, :]) & (y < 84) & ((np.abs(x - c) > 9)); tmp = blank(w, h); tmp[64:84] = wl; im[wm] = tmp[wm]; return outline(im, L), hi


def ueki(kind, k, P):
    """草木。返り：絵（下のまん中が基準）"""
    w, h = 64, 72; im = blank(w, h); x, y = grid(w, h); H = P['ha']; c = 32; r = np.random.RandomState(k)
    if kind == 'fuku':      # フクギ：まっすぐな、だ円の木
        d, s, t = stroke(w, h, [(c, 70, 2.6), (c, 52, 2.2)]); shade(im, d < 1, np.clip(.5 - .3 * s, .05, .95), P['ki'], .2); crown(im, [(c, 50, 14, 13, -.12), (c - 1, 36, 15, 15, 0), (c, 20, 11, 13, .12)], H, 'f%d' % id(H), 3 + k, (3, 5), (1.4, 2.2), .5)
    elif kind == 'gaju':      # ガジュマル：気根と、広い枝
        for a, b in ((-9, 2.2), (-4, 3.2), (1, 4.4), (6, 2.8), (11, 1.8)): d, s, t = stroke(w, h, [(c + a * 1.2, 70, b), (c + a * .7, 54, b * .8), (c + a * .9, 42, b * .7)]); shade(im, d < 1, np.clip(.46 - .3 * s, .05, .95), P['ki'], .2)
        crown(im, [(c - 14, 34, 14, 10, -.1), (c + 14, 33, 14, 10, -.06), (c, 27, 19, 13, .08)], H, 'g%d' % id(H), 9 + k, (4, 6), (1.4, 2.2), .5)
        for i in range(8): a = c + r.uniform(-20, 20); g = r.randint(6, 16); m = (np.abs(x - a) < .6) & (y > 38) & (y < 38 + g); paint(im, m, P['ki'][3])
    elif kind == 'basho':
        d, s, t = stroke(w, h, [(c, 70, 3.2), (c + 1, 40, 2.2)]); shade(im, d < 1, np.clip(.55 - .3 * s, .05, .95), H, .2)
        for i, (a, b) in enumerate(((165, -70), (20, 70), (135, -60), (48, 60), (95, 20))): basho(im, c, 42, a, 27, 6.5, b, H, 3 + i % 2, k * 9 + i, 6)
    elif kind == 'ike':      # ハイビスカスの生けがき
        crown(im, [(c - 10, 58, 11, 9, -.1), (c + 10, 58, 11, 9, -.06), (c, 54, 13, 10, .06)], H, 'i%d' % id(H), 5 + k, (3, 5), (1.3, 2.0), .55)
        for i in range(5): hanako(im, int(c + r.uniform(-17, 17)), int(50 + r.uniform(-4, 12)), P, i)
    ys = np.where(im[..., 3].any(1))[0]; return outline(im, L)
def hanako(im, x, y, P, k=0):
    """小さい赤い花（5 点）"""
    C = ('#ff5a68', '#d42848', '#8c1438', '#ffe27a') if P is A else ('#f04a62', '#c02448', '#6c1038', '#ffd060')
    for dx, dy, c in ((0, -2, 0), (-2, 0, 0), (2, 0, 1), (-1, 2, 1), (1, 2, 1), (-1, -1, 0), (1, -1, 0), (-1, 1, 1), (1, 1, 2), (0, 0, 2), (0, -1, 0), (-1, 0, 1), (1, 0, 1), (0, 1, 2)): 
        if 0 <= y + dy < im.shape[0] and 0 <= x + dx < im.shape[1]: im[y + dy, x + dx] = (*hx(C[c]), 255)
    im[max(0, y - 1), min(im.shape[1] - 1, x + 1)] = (*hx(C[3]), 255)


def ido(P):
    w, h = 44, 44; im = blank(w, h); x, y = grid(w, h); c = 22
    for s in (-1, 1): m = (np.abs(x - c - s * 15) < 1.6) & (y > 6) & (y < 34); shade(im, m, np.clip(.6 - .2 * (x - c - s * 15), .1, .9), P['ki'], .2)
    m = (np.abs(x - c) < 19 - np.abs(y - 5) * .8) & (np.abs(y - 6) < 4); thatch(im, m, 3, P['kaya'], 0, 5); e = ((x - c) / 15.) ** 2 + ((y - 27) / 6.) ** 2; b = (np.abs(x - c) < 15) & (y > 27) & (y < 37) | (e < 1) | (((x - c) / 15.) ** 2 + ((y - 37) / 5.) ** 2 < 1); tmp = wall(w, h, 8, P['isi'], 8, moss=.1); im[b] = tmp[b]; paint(im, e < 1, P['isi'][6]); paint(im, ((x - c) / 11.5) ** 2 + ((y - 27) / 4.) ** 2 < 1, '#050818' if P is Y else '#3c5c80'); paint(im, (np.abs(x - c) < .6) & (y > 8) & (y < 27), P['ki'][5]); return outline(im, L)
def fune(P):
    """浜に上げた、小さい舟（サバニ）"""
    w, h = 48, 30; im = blank(w, h); x, y = grid(w, h); t = (x - 24) / 22; up = 8 - 6 * t * t; lo = 22 - 9 * t * t; m = (np.abs(t) < 1) & (y > 15 - lo * .0 - up * .2 + 2 * t * t * -3) & (y < lo + 2); shade(im, m, np.clip(.66 - .03 * (y - 12), .1, .9), P['aka'], .3); k = (np.abs(t) < .9) & (np.abs(y - (14.5 - 5 * t * t)) < 2.4); paint(im, k, P['ki'][1]); paint(im, (np.abs(t) < .96) & (np.abs(y - (17 - 5.5 * t * t)) < .8), P['isi'][7])
    for s in (-.4, .1, .5): paint(im, k & (np.abs(t - s) < .05), P['ki'][5])
    return outline(im, L)


def kaki(P):
    """とびこえられる、低い石垣（ますいっぱい）"""
    w, h = 46, 30; im = wall(w, h, 11, P['isi'], 9, moss=.16); x, y = grid(w, h); nz = noise(w, 1, 6, 1.01, 4)[0] * 3; m = (y > 2 + nz[None, :]) & (y < h - 1 - noise(w, 1, 5, 1.01, 9)[0][None, :] * 2); im[~m] = 0; up = m & ~np.roll(m, 2, 0); im[up, :3] = P['isi'][7]; im = outline(im, L); g = pad(im, 0, 4, 0, 0)
    for a in (6, 17, 30, 40): hanako(g, a, 6 + a % 3, P) if a in (17, 40) else grass(g, a - 2, a + 3, 7, a, P['kusa'], 5, (3, 6), (3, 6))
    return g


def nenuki(k, P):
    """ガジュマルの根の、抜け道。k = 0 青い光、1 橙の光"""
    w, h = 52, 58; im = blank(w, h); x, y = grid(w, h); c = 26; C = (('#0c3c50', '#2c98a4', '#a4f4e4'), ('#4c2410', '#c8742c', '#ffe29a'))[k]; hole = ((x - c) / 12.) ** 2 + ((y - 46) / 17.) ** 2 < 1; hole &= y < 54
    for a, b, e in ((-20, -13, 4.4), (-15, -15, 3.4), (20, 13, 4.4), (15, 15.5, 3.2), (-23, -17, 2.4), (23, 18, 2.6)): d, s, t = stroke(w, h, [(c + a, 55, e), (c + b, 40, e * .9), (c + b * .6, 26, e), (c, 18, 5)]); shade(im, d < 1, np.clip(.50 - .32 * s, .05, .95), P['ki'], .25)
    paint(im, hole, '#04050f'); rr = ((x - c) / 12.) ** 2 + ((y - 46) / 17.) ** 2; paint(im, hole & (rr > .62) & (bay(w, h) < (rr - .55) * 2), C[0]); paint(im, hole & (rr > .86), C[1]); crown(im, [(c - 13, 18, 13, 9, -.1), (c + 13, 17, 13, 9, -.06), (c, 12, 16, 10, .08)], P['ha'], 'n%d' % id(P['ha']), 4, (4, 6), (1.4, 2.2), .5); return outline(im, L)


def mizu(k, P):
    """満ちた潮（ひとます）。k = 0〜3"""
    w, h = TW, TH; im = blank(w, h); x, y = grid(w, h); n = pn(w, h, 9, 40, 2, 4); n = np.roll(n, (k * 2, k * 3), (0, 1)); v = .50 + .9 * (n - .5); shade(im, np.ones((h, w), bool), np.clip(v, .1, .9), P['mizu'], .4); g = np.abs(np.sin((n * 9 + k * 1.57))) < .16; paint(im, g & (n > .5), P['mizu'][7]); return im
def hiku(P):
    """潮が引いた、ぬれた砂（ひとます）"""
    w, h = TW, TH; im = blank(w, h); x, y = grid(w, h); v = .48 + .16 * np.sin((y + 3 * noise(w, h, 9, 9, 3)) * 1.25) + .2 * (pn(w, h, 12, 12) - .5); shade(im, np.ones((h, w), bool), np.clip(v, .1, .9), P['mizu'][1:7], .5); r = np.random.RandomState(2)
    for _ in range(9): a, b = r.randint(4, w - 5), r.randint(4, h - 4); im[b, a:a + 2, :3] = P['suna'][8]; im[b + 1, a:a + 2, :3] = P['mizu'][0]
    return im


def mon(P, ake):
    """行き先の門：サンゴの柱と、灯ろう。ake = 竹の横木が、外れている"""
    w, h = 52, 52; im = blank(w, h); x, y = grid(w, h); c = 26; tmp = wall(w, h, 21, P['isi'], 8, moss=.1)
    for s in (-1, 1): m = (np.abs(x - c - s * 19.5) < 5) & (y > 18) & (y < 49); im[m] = tmp[m]; t = (np.abs(x - c - s * 19.5) < 6) & (np.abs(y - 17) < 2); paint(im, t, P['isi'][6]); t = (np.abs(x - c - s * 19.5) < 3.4) & (y > 7) & (y < 15); paint(im, t, P['ki'][1]); shade(im, (np.abs(x - c - s * 19.5) < 2.4) & (y > 8) & (y < 14), np.clip(.9 - .04 * (y - 8), 0, .99), P['hi'] if ake else P['ao'][:3], .3); paint(im, (np.abs(x - c - s * 19.5) < 5) & (np.abs(y - 6) < 1.4), P['ki'][3])
    if not ake:
        for yy in (28, 38): m = (np.abs(x - c) < 16) & (np.abs(y - yy) < 2); shade(im, m, np.clip(.75 - .2 * (y - yy), .1, .9), P['kaya'], .2); paint(im, m & (x.astype(int) % 9 == 3), P['kaya'][1])
    return outline(im, L)


TE = R('#0a0c20 #151a36 #242c4c #384264 #535f80 #77849e #a5b2c2 #dde6ec')
def kihei(muki, k, z=1):
    """見回りの機兵。muki = f 手前・b 奥・s 横、k = 歩きのこま"""
    w, h = int(48 * z), int(54 * z); im = blank(w, h); x, y = grid(w, h); x = x / z; y = y / z; c = 24; up = k % 2; b = 24 - up
    st = lambda q: stroke(w, h, [(a_ * z, b_ * z, r_ * z) for a_, b_, r_ in q])
    for s in (-1, 1):
        o = (2 if (k // 2 % 2 == 0) == (s > 0) else 0) * (1 if k % 2 else 0); lx = c + s * (6 if muki != 's' else 4); fx = lx + (s * (k % 2) * 3 if muki == 's' else 0); d, q, t = st([(lx, b + 10, 2.4), (fx, 46 - o, 2.0)]); shade(im, d < 1, np.clip(.45 - .3 * q, .05, .9), TE, .2); m = ((x - fx - (2 if muki == 's' else 0)) / 5.) ** 2 + ((y - 48 + o) / 2.8) ** 2 < 1; shade(im, m, np.clip(.6 - .1 * (y - 48 + o), .1, .9), TE, .2)
    for s in (-1, 1):
        if muki == 's' and s < 0: continue
        d, q, t = st([(c + s * 12, b - 2, 3.2), (c + s * 15, b + 7, 2.6), (c + s * 14, b + 13, 2.2)]) if muki != 's' else st([(c - 1, b, 3.4), (c + 4, b + 7, 2.6), (c + 11, b + 7, 2.2)]); shade(im, d < 1, np.clip(.5 - .3 * q, .05, .9), TE, .2)
    wd = 12.5 if muki != 's' else 10.5; m = (np.abs((x - c) / wd) ** 2.6 + np.abs((y - b - 2) / 11.) ** 2.6 < 1); v = .62 - .028 * (y - b) - .016 * (x - c); v = np.where(np.abs(y - b - 4) < .7, .08, v); shade(im, m, np.clip(v, .04, .96), TE, .3); hd = ((x - c - (2 if muki == 's' else 0)) / 8.5) ** 2 + ((y - b + 11) / 7.) ** 2 < 1; shade(im, hd, np.clip(.72 - .04 * (y - b + 11) - .02 * (x - c), .1, .97), TE, .3); paint(im, (np.abs(x - c) < .7) & (y > b - 23) & (y < b - 17), TE[5])
    if muki == 'f': paint(im, hd & (np.abs(y - b + 10.5) < 2.2), '#12081e'); paint(im, (np.hypot(x - c, y - b + 10.5) < 2), '#ff4cb0'); paint(im, (np.hypot(x - c + .6, y - b + 11) < .9), '#ffe0f2'); paint(im, (np.abs(x - c) < 4) & (np.abs(y - b + .5) < 1.2), '#ff4cb0')
    elif muki == 's': paint(im, hd & (np.abs(y - b + 10.5) < 2.2) & (x > c), '#12081e'); paint(im, (np.hypot(x - c - 7, y - b + 10.5) < 1.8), '#ff4cb0')
    else: paint(im, (np.abs(x - c) < 5) & (np.abs(y - b - 1) < 4), TE[1]); paint(im, (np.abs(x - c) < 3) & ((y - b).astype(int) % 3 == 0) & (np.abs(y - b - 1) < 4), '#a02c78')
    lx, ly = (c + 14, b + 17) if muki != 's' else (c + 14, b + 12); m = (np.abs(x - lx) < 3.2) & (np.abs(y - ly) < 4); paint(im, dil(m), '#0a0c20'); paint(im, m, '#ffe7b0'); paint(im, (np.abs(x - lx) < 1.4) & (np.abs(y - ly) < 2.4), '#ffffff'); return outline(im, '#05061a')


def hanabira_miti(k, P):
    """通ったあとの、花びら（ひとます）。まん中に、置いた花"""
    w, h = TW, TH; im = blank(w, h); r = np.random.RandomState(200 + k); C = R('#7c1438 #b82448 #e6455c #ff7a80 #ffb4a8') if P is Y else R('#a82848 #d8405c #f46a78 #ff9c9c #ffd0c4')
    for i in range(26):
        a, q = r.rand() * 6.28, r.rand() ** .6; X, Y_ = 22 + np.cos(a) * q * 18, 20 + np.sin(a) * q * 15; an = r.rand() * 3.14; L_, t = r.uniform(1.6, 2.9), r.randint(1, 4); x, y = grid(w, h); u = (x - X) * np.cos(an) + (y - Y_) * np.sin(an); s = -(x - X) * np.sin(an) + (y - Y_) * np.cos(an); m = (u / L_) ** 2 + (s / (L_ * .55)) ** 2 < 1; paint(im, np.roll(m, 1, 0) & ~m, '#0c0a24', 90); paint(im, m, C[t]); paint(im, m & (s < -.3), C[t + 1])
    return im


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


def hako_kago(hana=True):
    """花をつんだ、腰の かご（面の数のしるし）"""
    w, h = 22, 20; im = blank(w, h); x, y = grid(w, h); m = (np.abs(x - 11) < 9 - .25 * (y - 9)) & (y > 8) & (y < 18); shade(im, m, np.clip(.7 - .05 * (y - 8), .1, .9), Y['kaya'], .2); paint(im, m & ((x.astype(int) + y.astype(int) * 2) % 4 == 0), Y['kaya'][2])
    for a, b in ((5, 7), (11, 5), (16, 7)) if hana else (): hanako(im, a, b, A)
    return outline(im, L)


if __name__ == '__main__':
    b = blank(660, 560); b[...] = (*hx('#101a30'), 255)
    for q, P in enumerate((Y, A)):
        oy = q * 280; b[oy:oy + 280] = np.tile(ji(P), (2, 4, 1))[:280, :660]; S_ = suna(P); b[oy:oy + 40, :220] = S_[:40]
        for i in range(4): over(b, isidatami(i, P), i * 44, oy)
        over(b, heri('u', 0, P), 0, oy); over(b, heri('d', 0, P), 0, oy); over(b, heri('u', 1, P), 44, oy); over(b, heri('l', 0, P), 88, oy); over(b, heri('r', 0, P), 132, oy); over(b, kado_('ur', P), 176, oy); over(b, kado_('dl', P), 176, oy); over(b, hanabira_miti(0, P), 88, oy); over(b, hanabira_miti(1, P), 132, oy)
        for i in range(5): a, hh = ie(i, P, asa=q == 1); over(b, a, i * 54, oy + 50); over(b, hh, i * 54, oy + 50) if i % 2 == 0 else 0
        for i in range(3): a, hh = ooie(i, P, q == 1); over(b, a, i * 104, oy + 108); over(b, hh, i * 104, oy + 108)
        for i, (k, s) in enumerate((('fuku', 0), ('gaju', 0), ('basho', 0), ('ike', 0), ('fuku', 1), ('ike', 2))): over(b, ueki(k, s, P), 290 + i * 62, oy + 40)
        over(b, ido(P), 320, oy + 120); over(b, fune(P), 370, oy + 130); over(b, kaki(P), 425, oy + 130); over(b, nenuki(0, P), 480, oy + 115); over(b, nenuki(1, P), 540, oy + 115); over(b, mizu(0, P), 230, oy); over(b, hiku(P), 280, oy); over(b, mon(P, False), 330, oy + 180); over(b, mon(P, True), 390, oy + 180)
        for i, (m, k) in enumerate((('f', 0), ('f', 1), ('s', 0), ('s', 1), ('b', 1))): over(b, kihei(m, k), 445 + i * 42, oy + 180)
        over(b, hana(11), 5, oy + 220); over(b, hana(7), 50, oy + 220); over(b, hana(5), 80, oy + 220); over(b, hana(20), 110, oy + 210); over(b, hako_kago(), 180, oy + 220)
    save(b, _H + '/tmp/o/mati.png', 2)

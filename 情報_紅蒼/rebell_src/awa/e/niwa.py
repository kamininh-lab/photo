# -*- coding: utf-8 -*-
"""背景 1：おばあちゃんの庭（夜）。800×360 の層に分けて描く"""
from ki import *
from dai import KI, KIN, NAWA, AI, AKA, bou, nawa, kana, mokume
W, H = 800, 360
KAMI = R('#3a1a34 #6d3440 #a85c44 #db904e #f8c26a #ffe398 #fff6d2')          # 灯りのすける障子
TETSU = R('#120f2a #231b3c #3d2a4c #5c3b55 #7d4f58 #9e685c #c08a68')          # 赤さびたトタン
KAYA = R('#130f26 #241a36 #3b2a44 #58404f #7a5c5a #a08066 #c6aa7c #e8d6a4')   # 茅
YO = R('#0e0a1c #1a1128 #2a1a34 #40263c #5c3844 #7e5048 #a86f50 #d89c60')     # 夜の木（すこし暗い）


def line(c, a, s, seed): n = fbm(W, 1, c, 4, seed)[0]; n = (n - n.min()) / (n.max() - n.min()); return lambda x: s - a * n[int(x)]


UE = 440      # 空を、背景の上へどれだけのばしてあるか（縦の画面と、4:3 の画面のため）


def l_sky():
    """空。上へ 440 点のばしてある。のばした所に、天の川と星"""
    h = UE + 250; im = blank(W, h); x, y = grid(W, h); Y = y - UE; v = np.where(Y > 0, (np.maximum(Y, 0) / 250) ** 1.25, 0.)
    for gx, gy, gr, ga in ((610, 40, 130, .20), (420, 230, 200, .10)): v += ga * np.exp(-(((x - gx) / gr) ** 2 + ((Y - gy) / gr) ** 2))
    v += (fbm(W, h, 120, 3, 5, cy=22) - .5) * .16
    # 天の川：左下から右上へ。暗いすじが、まん中を走る
    a = math.radians(-58); u = (x - 330) * math.cos(a) + (Y + 210) * math.sin(a); w = -(x - 330) * math.sin(a) + (Y + 210) * math.cos(a); w += 26 * (fbm(W, h, 90, 3, 31) - .5) * 2; f = fbm(W, h, 46, 5, 33); g = fbm(W, h, 20, 4, 35)
    b = np.exp(-(w / 62) ** 2) * (.30 + .9 * (f - .32)) ; b -= .34 * np.exp(-((w - 7 - 16 * (g - .5)) / 13) ** 2) * (g > .36); fade = np.clip((-Y - 8) / 90, 0, 1); b = np.clip(b, 0, 1) * fade; v += b * .92
    shade(im, np.ones((h, W), bool), np.clip(v, 0, .999), SORA, 1.0, n=8)
    r = np.random.RandomState(17); dens = np.clip(.20 + b * 2.6, 0, 1)
    for _ in range(1500):
        X, Q = r.randint(2, W - 2), r.randint(2, h - 60); yy = Q - UE
        if yy > 60 and r.rand() < (yy - 60) / 130: continue
        if r.rand() > dens[Q, X]: continue
        k = r.rand(); c = [(255, 246, 226), (206, 226, 255), (255, 214, 170), (226, 206, 255)][r.randint(4)]; o = im[Q, X, :3].astype(float); al = .30 + .5 * k; im[Q, X, :3] = np.round(o * (1 - al) + np.array(c) * al)
        if k > .955:
            im[Q, X, :3] = (255, 252, 240)
            for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)): p = im[Q + dy, X + dx, :3].astype(float); im[Q + dy, X + dx, :3] = np.round(p * .5 + np.array(c) * .5)
    return im
def l_kumo(): return clouds(W, 200, [(250, 58, 150, 13, .36), (640, 70, 230, 19, .58), (110, 136, 330, 50, .36), (430, 160, 380, 44, .44), (690, 146, 330, 66, .60)], seed=4)
def l_yama(): im = blank(W, 250); over(im, mori(W, 250, line(170, 50, 196, 3), 3.0, HA2, 3, tone=.34), 0, 0); return im


def l_mori():
    im = mori(W, 262, line(110, 30, 206, 8), 6.0, HA, 8, tone=.20, dark=.2)
    return im


def fukugi(im, cx, y0, y1, rw, seed):
    """福木：葉のつまった、背の高い丸い木"""
    n = int((y1 - y0) / (rw * .62)); b = []
    for i in range(n): t = i / max(1, n - 1); b.append((cx + math.sin(i * 1.9 + seed) * rw * .14, y0 + rw * .55 + t * (y1 - y0 - rw * 1.1), rw * (.62 + .38 * math.sin(min(1, t * 1.25 + .15) * math.pi * .5)), rw * .66, .10 - .26 * t))
    m = bou(6, int(y1 - y0 * 1 - 4), seed, True, .1, .5, YO); over(im, m[:26], int(cx) - 3, int(y1) - 14); crown(im, b[::-1], HA, 'fk', seed, L=(4, 7), W=(1.5, 2.4), dens=.50, lo=1, hi=6)


_su = []
def suna():
    if not _su: _su.append(sand(W, 244, 5, h0=104))
    return _su[0]


def l_sita():
    """画面が高い時（iPad、縦のスマホ）の、足もとの続き。飛び石、草、落ちた花"""
    im = suna()[104:].copy(); h = im.shape[0]; x, y = grid(W, h)
    for sx, sy, a, b in ((150, 12, 24, 6.2), (84, 34, 29, 7.6), (560, 20, 22, 5.6), (640, 54, 30, 8), (300, 66, 30, 8.4), (440, 40, 24, 6.4)):
        q = ((x - sx) / a) ** 2 + ((y - sy) / b) ** 2 + (noise(W, h, 6, 3.4, sx) - .5) * .35; paint(im, (((x - sx - 1) / (a + 1.4)) ** 2 + ((y - sy - 2.2) / (b + .8)) ** 2) < 1.05, TSUCHI[0]); shade(im, q < 1, np.clip(.56 - .05 * (y - sy) - .008 * (x - sx) - .0022 * sy + .26 * (noise(W, h, 2.4, 1.6, 6) - .5), .06, .9), ISHI, .4)
    r = np.random.RandomState(8)
    for a, b, yy, sd in ((0, 60, 20, 3), (118, 180, 24, 4), (532, 590, 32, 5), (610, 672, 70, 6), (270, 332, 84, 7), (416, 470, 54, 8), (700, 800, 40, 9), (0, 120, 92, 10), (680, 800, 104, 11), (360, 420, 116, 12)): grass(im, a, b, yy, sd + 40, HA, H=(4, 12), tone=(0, 3), n=int((b - a) * .42))
    HANA = R('#5c0f38 #a01f48 #dc3c58 #ff8a80')                      # 落ちた、仏桑華（ぶっそうげ）の花びら
    for _ in range(9):
        X, Y = int(r.uniform(40, 760)), int(r.uniform(8, 110)); m = ((x - X) / 3.4) ** 2 + ((y - Y) / 2.) ** 2 < 1; paint(im, ((x - X - 1) / 3.8) ** 2 + ((y - Y - 1.4) / 2.) ** 2 < 1, TSUCHI[0]); shade(im, m, np.clip(.7 - .2 * (y - Y) - .1 * (x - X), .05, .95), HANA, .3)
    return im


def l_niwa():
    """石垣・高倉・木・地面"""
    im = blank(W, H); x, y = grid(W, H)
    for cx, t, rw, sd in ((292, 150, 21, 3), (330, 168, 19, 5), (520, 158, 21, 7), (556, 140, 24, 9), (742, 134, 25, 13), (782, 150, 24, 15)): fukugi(im, cx, t, 262, rw, sd)
    # 石垣（門のところは切れる）
    w = wall(W, 46, 2, cs=10.5); q = noise(W, 1, 9, 1.01, 4)[0] * 5
    for a, b in ((238, 404), (468, 800)):
        for i in range(a, b): t = int(q[i]) + (3 if i in (a, a + 1, b - 1, b - 2) else 0); im[218 + t:264, i] = w[t:46, i]; im[218 + t, i, :3] = ISHI[5]; im[219 + t, i, :3] = ISHI[4]
    for a in (404, 460):
        g = wall(12, 56, a, cs=9, moss=.1); over(im, outline(g, LINE), a - 2, 208); g = wall(16, 7, a + 1, cs=8, moss=.5); over(im, outline(g, LINE), a - 4, 204)
    # 地面
    g = suna()[:104]; im[256:360][g[..., 3] > 0] = g[g[..., 3] > 0]; e = np.clip(1 - (y - 256) / 9, 0, 1); k = (y >= 256) & (e > bay(W, H)); im[k, :3] = TSUCHI[0]
    # 門の外の道と、川のきらめき
    d = (y >= 232) & (y < 258) & (np.abs(x - 438) < 17 + (y - 232) * .25); shade(im, d, np.clip(.20 + .015 * (y - 232), 0, 1), TSUCHI, .6)
    # 飛び石
    for sx, sy, a, b in ((214, 334, 20, 5), (262, 322, 18, 4.6), (306, 310, 16, 4), (346, 299, 14, 3.5), (380, 289, 12, 3), (408, 280, 10, 2.5), (430, 272, 9, 2.1)):
        q = ((x - sx) / a) ** 2 + ((y - sy) / b) ** 2 + (noise(W, H, 5, 3, sx) - .5) * .35; paint(im, (((x - sx - 1) / (a + 1)) ** 2 + ((y - sy - 1.6) / (b + .6)) ** 2) < 1.05, TSUCHI[1]); m = q < 1; shade(im, m, np.clip(.60 - .07 * (y - sy) - .012 * (x - sx) + .24 * (noise(W, H, 2, 1.4, 6) - .5), .1, .95), ISHI, .4)
    # 芭蕉（石垣の手前）
    for bx, by, sd, sc in ((352, 268, 3, 1.), (566, 270, 9, 1.12)):
        for k in range(3): m = bou(5, int(34 * sc), sd + k, True, .15, .55, HA); over(im, outline(m, LINE), int(bx - 6 + k * 5), int(by - 34 * sc))
        for k, (a, L, b) in enumerate(((96, 52, -86), (82, 54, 92), (150, 50, -74), (30, 50, 76), (124, 58, -96), (56, 58, 98), (104, 44, -50), (72, 42, 60))): basho(im, bx + (k % 2) * 2, by - 30 * sc, a, L * sc, 9.5 * sc, b, HA, tone=2 + k // 3, seed=sd * 7 + k)
    # 高倉
    takakura(im, 654, 304)
    # 草
    for a, b, yy, sd in ((238, 404, 264, 3), (470, 600, 264, 4), (700, 800, 266, 5), (0, 800, 262, 9)): grass(im, a, b, yy, sd, HA, H=(3, 8), tone=(1, 5))
    for a, b, yy, sd in ((236, 252, 320, 11), (596, 720, 306, 13), (276, 300, 306, 14)): grass(im, a, b, yy, sd, HA, H=(3, 7), tone=(2, 5), n=26)
    return im


def takakura(im, cx, by):
    """高倉：四本の丸い柱の上に、茅の大きな屋根"""
    x, y = grid(W, H); by = by; ty = by - 62
    paint(im, ((x - cx) / 62) ** 2 + ((y - by - 1) / 5.5) ** 2 < 1, TSUCHI[0])
    for px, yy, t in ((cx - 30, by - 5, 0), (cx + 24, by - 5, 0), (cx - 44, by, 1), (cx + 34, by, 1)):
        p = bou(9 if t else 7, 66 if t else 60, int(px), True, .28 if t else .10, .84 if t else .44, YO); over(im, outline(p, LINE), int(px), yy - (66 if t else 60)); s = wall(15, 6, int(px), cs=8, moss=.2); over(im, outline(s, LINE), int(px) - 3, yy - 4)
    for k in range(2): over(im, outline(bou(112, 6, 90 + k, False, .2, .8, YO), LINE), cx - 56, ty - 4 + k * 8)
    # 倉の腹
    m = poly(W, H, [(cx - 44, ty - 4), (cx + 44, ty - 4), (cx + 52, ty - 26), (cx - 52, ty - 26)]); shade(im, m, np.clip(.30 + .16 * ((x // 6) % 2) - .02 * (y - ty + 26) + .2 * (noise(W, H, 2, 9, 5) - .5), .05, .8), YO, .3)
    # 屋根：上へ、すぼまる
    pts = [(cx - 72, ty - 8)]; pts += [(cx - 72 + 50 * t ** .80, ty - 8 - 66 * t) for t in np.linspace(.05, 1, 14)]; pts += [(2 * cx - a, b) for a, b in pts[::-1]]; m = poly(W, H, pts); sub = blank(W, 90); y0 = int(ty - 82); thatch(sub, m[y0:y0 + 90], 12, KAYA, slope=-.0, row=11, cx=cx); q = sub[..., 3] > 0; reg = im[y0:y0 + 90]; reg[q] = sub[q]
    e = dil(m) & ~m; paint(im, e, LINE); ed = m & ~np.roll(m, -3, 0); paint(im, ed & (bay(W, H) < .75), KAYA[0]); 
    # 棟の押さえ
    over(im, outline(bou(52, 6, 77, False, .3, .95, KAYA), LINE), cx - 26, int(ty - 78))
    for k in range(5): over(im, outline(bou(3, 11, 70 + k, True, .3, .8, YO), LINE), cx - 22 + k * 10, int(ty - 81))
    # はしご
    for s in (-1, 1): d, sd, t = stroke(W, H, [(cx - 6 + s * 6 - 16, by + 3, 1.5), (cx + s * 5 - 2, ty + 4, 1.3)]); shade(im, d <= 1, np.clip(.6 - .3 * sd, 0, 1), YO); 
    for k in range(6): t = (k + .6) / 6.4; X, Y = lerp(cx - 22, cx - 2, t), lerp(by + 3, ty + 4, t); im[int(Y), int(X - 5):int(X + 6), :3] = YO[5]; im[int(Y) + 1, int(X - 5):int(X + 6), :3] = YO[1]


def l_ie():
    """家：縁側、障子、赤いトタン屋根。左はし"""
    im = blank(W, H); x, y = grid(W, H); X1 = 236
    # 床下の暗がり
    m = (x < X1 - 4) & (y >= 284) & (y < 322); shade(im, m, np.clip(.10 - .003 * (y - 284), 0, 1), YO, .5)
    for px in (18, 112, 210): over(im, wall(22, 9, px, cs=9, moss=.2), px - 6, 312); over(im, bou(10, 28, px, True, .12, .5, YO), px, 286)
    # 壁の上（欄間）
    m = (x < X1) & (y >= 122) & (y < 268); shade(im, m, np.clip(.24 + .10 * (mokume(W, H, 4) - .5), 0, 1), KI, .4)
    # 障子
    lx, ly = 150, 214
    for i, sx in enumerate((-10, 32, 74, 124, 168)):
        w, h = 42, 106; s = blank(w, h); X, Y = grid(w, h); gx = sx + X; gy = 160 + Y; v = .96 - .0032 * np.hypot((gx - lx), (gy - ly) * 1.1) - .10 * (Y / h) + .06 * (noise(w, h, 9, 9, i) - .5); shade(s, np.ones((h, w), bool), np.clip(v, .1, .98), KAMI, .8)
        for q in range(0, w, 10): s[:, q] = np.append(KI[2], 255); 
        for q in range(0, h - 22, 14): s[q, :] = np.append(KI[2], 255)
        b = bou(w, 24, 7 + i, False, .20, .62); s[h - 24:] = b; s[h - 24] = np.append(KI[1], 255)
        for a in (slice(0, 3), slice(w - 3, w)): s[:, a] = bou(3, h, i + 3, True, .3, .8)
        s[0:3] = bou(w, 3, i + 9, False, .3, .8); s[:, 0, :3] = KI[0]; s[:, -1, :3] = KI[0]; over(im, s, sx, 160)
    # かもい・敷居
    over(im, bou(X1, 9, 21, False, .26, .80), 0, 151); over(im, bou(X1, 4, 22, False, .3, .9), 0, 264); im[160, :X1, :3] = KI[0]; im[150, :X1, :3] = KI[0]
    m = (x < X1) & (y >= 124) & (y < 150); shade(im, m, np.clip(.40 - .010 * (y - 124) + .16 * (mokume(W, H, 5) - .5) - .16 * ((x % 26) < 1), .05, .8), KI, .4)
    # 柱
    for i, px in enumerate((18, 114, 212)):
        p = bou(12, 146, 31 + i, True, .30, .90); over(im, outline(pad(p, 1, 0, 1, 0), LINE), px - 1, 122); over(im, nawa(12, 7), px, 172) if i == 1 else None
    # 縁側
    e = blank(X1 + 6, 22); X, Y = grid(X1 + 6, 22); v = .82 - .020 * Y - .0016 * np.abs(X - 150) + .20 * (mokume(X1 + 6, 22, 6, cut=3.2) - .5) - .30 * ((Y % 4) < 1); shade(e, Y < 13, np.clip(v, .05, .97), KI, .35); f = bou(X1 + 6, 9, 23, False, .20, .74); over(e, f, 0, 13); e[12, :, :3] = KI[7]; e[13, :, :3] = KI[5]; over(im, outline(pad(e, 0, 0, 1, 1), LINE), 0, 266)
    for px in range(16, X1, 36): im[279:287, px, :3] = KI[1]
    # 沓脱石
    s = wall(66, 15, 44, cs=40, moss=.05); m = np.ones((15, 66), bool); s[:3, :, :3] = ISHI[6]; s[3, :, :3] = ISHI[5]; r = (np.random.RandomState(3).rand(66) < .25); s[0, r, 3] = 0; over(im, outline(s, LINE), 128, 306)
    # 軒と屋根
    m = (y >= 112) & (y < 124) & (x < X1 + 20); shade(im, m, np.clip(.16 - .010 * (y - 112) + .10 * ((x % 12) < 4), 0, .6), YO, .4)
    for px in range(4, X1 + 16, 12): im[114:123, px:px + 5, :3] = YO[3]; im[114:123, px, :3] = YO[5]; im[122, px:px + 5, :3] = YO[1]
    m = poly(W, H, [(-2, 36), (170, 36), (X1 + 26, 110), (-2, 110)]); sl = (y - 36) / 74.; u = x - 92 * sl * .0; wv = np.cos((x - (y - 36) * .30) * 2 * math.pi / 6.) ; rust = fbm(W, H, 26, 4, 13, cy=40); v = .50 + .22 * wv - .16 * ((y - 36) % 25 < 1.5) + .55 * (rust - .5) - .10 * sl + .10; shade(im, m, np.clip(v, .04, .97), TETSU, .4)
    for px in range(-2, X1 + 26, 6):      # 波板の先
        im[108:113, max(0, px):max(0, px + 4), :3] = TETSU[5]; im[112, max(0, px):max(0, px + 4), :3] = TETSU[2]; im[108:113, max(0, px + 4):max(0, px + 6), :3] = TETSU[1]; im[108:113, max(0, px):max(0, px + 6), 3] = 255
    e = dil(im[..., 3] > 0) & (im[..., 3] == 0) & (y < 126); paint(im, e, LINE); r = (np.abs((y - 36) - (x - 170) * 74 / (X1 - 144.)) < 1.4) & (y > 34) & (y < 110) & (x > 166); paint(im, r, TETSU[6])
    # 干し竿（はじめは、糸が 1 本もかかっていない）
    b = R('#0f1a24 #21402f #3f6b3c #6f9a4a #a9c667 #dfeb9c'); over(im, outline(bou(176, 4, 61, False, .3, .98, b), LINE), 28, 168)
    for q in range(40, 200, 27): im[168:172, q, :3] = b[1]; im[168, q + 1, :3] = b[5]
    for q in (46, 186): over(im, nawa(3, 18, True, NAWA, 3), q, 151)
    # 屋根のわきの、水がめ
    kame(im, 256, 322); return im


def kame(im, cx, by, r=17, h=36):
    x, y = grid(W, H); t = (y - (by - h)) / h; w = r * (.62 + .46 * np.sin(np.clip(t, 0, 1) * math.pi * .92 + .15)); m = (t >= 0) & (t < 1) & (np.abs(x - cx) < w); P = R('#140c1e #2a1826 #47282e #6b3c36 #945740 #bf7d52 #e8b077'); u = (x - cx) / np.maximum(w, 1); v = .62 - .50 * np.abs(u + .35) ** 1.3 + .10 * (noise(W, H, 6, 2, 3) - .5) - .20 * t - .12 * (np.abs(t - .30) < .03); shade(im, m, np.clip(v, .04, .97), P, .4); paint(im, dil(m) & ~m & (y > by - h - 1), LINE); lip = (((x - cx) / (r * .74)) ** 2 + ((y - by + h) / 3.6) ** 2); paint(im, lip < 1.25, LINE); shade(im, lip < 1, np.clip(.8 - .4 * u, 0, 1), P); paint(im, lip < .62, '#0c1440'); paint(im, (lip < .62) & (np.abs(y - by + h - 1) < .6) & (np.abs(x - cx - 2) < 6), '#d2476a'); d, s, q = stroke(W, H, [(cx + 5, by - h + 1, 1.2), (cx + 15, by - h - 13, 1.0)]); paint(im, d < 1, KI[5]); paint(im, dil(d < 1) & ~(d < 1) & ~m & (lip > 1.2), LINE); grass(im, cx - 20, cx + 20, by + 1, 5, HA, n=14, H=(3, 7), tone=(2, 5))


def l_mae():
    """手前の、暗い葉（左右のはし）。いちばん大きく動く"""
    im = blank(W, H)
    for k, (a, L, b) in enumerate(((92, 100, 80), (116, 104, -84), (142, 104, -78), (68, 90, 70), (104, 84, -40))): basho(im, 762 + k * 4, 366, a, L, 15, b, HA[:7], tone=1 + k // 3, seed=60 + k, tear=9)
    for k, (a, L, b) in enumerate(((88, 86, -80), (60, 92, 80), (36, 92, 74), (76, 74, 40))): basho(im, 28 + k * 4, 372, a, L, 14, b, HA[:7], tone=1 + k // 3, seed=80 + k, tear=9)
    return im


def layers(): return [('sky', l_sky()), ('kumo', l_kumo()), ('yama', l_yama()), ('mori', l_mori()), ('niwa', l_niwa()), ('ie', l_ie()), ('mae', l_mae()), ('sita', l_sita())]


if __name__ == '__main__':
    import time; t = time.time(); L = layers(); o = blank(W, H)
    for n, im in L:
        if n == 'yama': over(o, moon(30), 590, 12) if False else None
        over(o, im, 0, -UE if n == 'sky' else 0)
        if n == 'sky': over(o, moon(27), 622, 6)
    print(time.time() - t); save(o, 'out/niwa.png'); save(o, 'out/niwa2.png', 2); t = blank(W, 800); [over(t, im, 0, 0 if n == 'sky' else UE) for n, im in L]; save(t, 'out/niwa_tate.png')

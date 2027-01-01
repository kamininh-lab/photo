# -*- coding: utf-8 -*-
"""台の枠・地の紋・糸車・ねらいの杼（ひ）・かご・機（はた）"""
import numpy as np, math
from px import *
KI = R('#170b1c #2c1326 #4a1f2e #713435 #9c4f39 #c57643 #e6a65c #ffd98c')      # 灯りに照らされた木
KIN = R('#2a1230 #5a2a2c #96531f #cf8a22 #f5bf3c #ffe27a #fff7cf')               # 金具
SUMI = R('#090818 #0e0d26 #141337 #1b1a4a #24235f #302f78 #40409a')              # 地の藍
NAWA = R('#2a1a2a #5b3a34 #8f6342 #c49a5c #ecd08c #fff2c4')                      # 縄
AI = R('#0c1140 #162469 #1f3d9a #2a62cf #3d8cf0 #62b6ff #9adcff'); AKA = R('#2b0a2a #5c0f38 #8e1540 #c22443 #ea3f4e #ff6a62 #ff9c86')
LINE = '#0a0614'


def mokume(w, h, seed=1, vert=False, cut=7.):
    if vert: return mokume(h, w, seed, False, cut).T
    n = fbm(w, h, 46, 3, seed, cy=5); g = np.sin((n * 9 + np.arange(h)[:, None] / cut) * 2 * math.pi) * .5 + .5; return .62 * g + .38 * noise(w, h, 11, 1.3, seed + 5)


def bou(w, h, seed, vert, lo=.30, hi=.86, P=KI):
    """角を落とした木の棒"""
    im = blank(w, h); x, y = grid(w, h); a, W = (x, w) if vert else (y, h); u = a / W; v = lo + (hi - lo) * (1 - u) ** 1.15; g = mokume(w, h, seed, vert); v = v + (g - .5) * .20; v[u < 1.05 / W] = hi + .10; v[u > 1 - 1.6 / W] = lo - .16; shade(im, np.ones((h, w), bool), np.clip(v, .02, .98), P, .35); return im


def nawa(w, h, vert=True, P=NAWA, step=4):
    """巻いた縄・布。vert = 縦の柱に、横に巻く"""
    if not vert: return nawa(h, w, True, P, step).transpose(1, 0, 2)
    im = blank(w, h); x, y = grid(w, h); u = (x / w - .5) * 2; k = (y + x * .28) % step / step; v = .82 - .42 * k - .30 * np.clip(u + .15, 0, 1) - .10 * np.clip(-u - .6, 0, 1); shade(im, np.ones((h, w), bool), np.clip(v, .05, .97), P, .2); im[(k > .80) & (y < h)] = np.append(P[1], 255); im[0, :, :3] = P[1]; im[-1, :, :3] = P[0]; return im


def kana(w, h, P=KIN, studs=((.5, .5),)):
    """金具の板と、鋲"""
    im = blank(w, h); x, y = grid(w, h); v = .74 - .40 * (y / h) - .16 * (x / w) + .10 * (noise(w, h, 3, 3, 9) - .5); shade(im, np.ones((h, w), bool), np.clip(v, .1, .85), P, .4); im[0, :, :3] = P[5]; im[:, 0, :3] = P[5]; im[-1, :, :3] = P[1]; im[:, -1, :3] = P[1]
    for a, b in studs:
        cx, cy = round(a * w), round(b * h); d = np.hypot(x - cx, y - cy); paint(im, d < 2.3, P[1]); paint(im, d < 1.6, P[4]); paint(im, np.hypot(x - cx + .6, y - cy + .6) < .9, P[6])
    return im


def jimon(n=44):
    """台の地：大島紬の絣をまねた、こまかい十字と亀甲の紋（私の図案）。タイル"""
    im = blank(n, n); im[..., 3] = 255; x, y = np.mgrid[0:n, 0:n][::-1]; v = np.full((n, n), 1); h = n // 2
    for ox, oy in ((0, 0), (h, h)):
        X, Y = (x - ox + h) % n - h, (y - oy + h) % n - h; d = np.abs(X) + np.abs(Y); v[(d == 9)] = 3; v[(d == 11) & ((X + Y) % 2 == 0)] = 2; v[(d <= 2)] = 3; v[(d == 0)] = 5; v[(d == 5) & ((np.abs(X) < 2) | (np.abs(Y) < 2))] = 4; v[(np.abs(X) == np.abs(Y)) & (np.abs(X) < 5) & (np.abs(X) > 1)] = 2
    v[(x % 4 == 3) & (v == 1) & (y % 2 == 0)] = 0; im[..., :3] = SUMI[v]; return im


def waku(W=308, H=276, T=16, S=12):
    """台の枠。中は W×H。返り：絵と、中の左上の位置"""
    w, h = W + S * 2, H + T; full = blank(w + 16, h); L = bou(S, h, 3, True, .36, .86); Rr = bou(S, h, 7, True, .22, .72)
    for im in (L, Rr):      # 彫り：柱の中ほどの、細長い溝と菱
        for y0 in range(T + 34, h - 30, 66):
            for k in range(-9, 10):
                a = 3 - abs(k) // 3
                if a > 0: im[y0 + k, S // 2 - a:S // 2 + a, :3] = KI[1]; im[y0 + k, S // 2 + a - 1, :3] = KI[4]
            im[y0 - 1:y0 + 2, S // 2 - 1:S // 2 + 1, :3] = KIN[4]
        for y0 in range(T + 62, h - 20, 66): over(im, nawa(S, 13), 0, y0); over(im, nawa(S, 5, True, AKA, 2.5), 0, y0 + 4)
    over(full, L, 8, 0); over(full, Rr, 8 + S + W, 0); full[T:, 8 + S - 1, :3] = KI[0]; full[T:, 8 + S + W, :3] = KI[0]
    beam = bou(w + 16, T, 11, False, .28, .94)
    for x0 in (30, w + 16 - 30 - 9): over(beam, nawa(9, T, False), x0, 0)
    for x0 in range(58, w - 40, 34): beam[7:10, x0 - 1:x0 + 2, :3] = KI[1]; beam[8, x0, :3] = KIN[3]
    over(beam, kana(17, T, studs=((.3, .32), (.3, .72), (.75, .5))), 0, 0); over(beam, kana(17, T, studs=((.7, .32), (.7, .72), (.25, .5))), w + 16 - 17, 0); over(full, beam, 0, 0)
    for x0 in (8, 8 + S + W): over(full, kana(S, 12, studs=((.5, .5),)), x0, h - 12)
    # 梁から垂れる経糸のふさ（色ちがい）
    cs = [AI[4], AKA[4], KIN[4], hx('#3cb556'), hx('#b25ce6'), hx('#d6d8ea')]; r = np.random.RandomState(4)
    for x0 in range(8 + S + 3, 8 + S + W - 1, 4):
        n = int(r.randint(3, 7)); c = np.array(cs[r.randint(6)], float); full[T:T + n, x0] = np.append(np.round(c * .8), 255); full[T, x0, :3] = np.round(c * .45)
    return outline(pad(full, 1, 1, 1, 0), LINE), (8 + S + 1, T + 1)


def rim(w, h, cx, cy, r0, r1, P, lo=.25, hi=.9, seed=0):
    """輪。光は左上から"""
    x, y = grid(w, h); d = np.hypot(x - cx, y - cy); m = (d >= r0) & (d <= r1); u = (d - r0) / (r1 - r0); a = np.arctan2(y - cy, x - cx); n = np.cos(a + 2.25) * (u - .5) * 2; v = lo + (hi - lo) * (.5 + .45 * n) + .06 * np.sin(a * 46); return m, v


def guruma(f, r=25, spokes=8, nf=6):
    """糸車の輪。f = 回りの何コマ目（spokes 本の間を nf こま）"""
    n = r * 2 + 6; c = n / 2; im = blank(n, n); x, y = grid(n, n); d = np.hypot(x - c, y - c); a0 = f / nf * 2 * math.pi / spokes
    for back in (1, 0):
        for k in range(spokes):
            a = a0 + k * 2 * math.pi / spokes + (math.pi / spokes if back else 0); dx, dy = math.cos(a), math.sin(a); t = (x - c) * dx + (y - c) * dy; s = -(x - c) * dy + (y - c) * dx; w = 1.0 if back else 1.45; m = (t > 3) & (t < r - 1) & (np.abs(s) < w); v = np.where(s * (dx * .7 + dy * -.7) > 0, .34, .62) - (.30 if back else 0) + .1 * (1 - t / r); shade(im, m, np.clip(v, .06, .95), KI); 
            if not back: e = (t > 3) & (t < r - 1) & (np.abs(s) >= w) & (np.abs(s) < w + .75) & (im[..., 3] == 0); paint(im, e, KI[0])
    m, v = rim(n, n, c, c, r - 4.2, r, KI); shade(im, m, np.clip(v, .05, .98), KI, .3); paint(im, (d > r) & (d < r + 1), LINE); paint(im, (d > r - 5.1) & (d < r - 4.2) & (im[..., 3] == 0), KI[0])
    # 輪にかかる糸
    th = (d > r - 2.6) & (d < r - 1.4); q = ((np.arctan2(y - c, x - c) - a0) * r / 1.6 % 2) < 1; paint(im, th & q, NAWA[5]); paint(im, th & ~q, NAWA[3])
    paint(im, d < 5.6, LINE); m, v = rim(n, n, c, c, 0, 4.8, KIN); v = .55 - .09 * ((x - c) * .7 + (y - c) * .7); shade(im, d < 4.8, np.clip(v, .1, .95), KIN); paint(im, np.hypot(x - c + math.cos(a0) * 0, y - c) < 1.6, KIN[1]); paint(im, np.hypot(x - c + .5, y - c + .5) < .8, KIN[6])
    return im


def hi(ang, L=26, W=6.2):
    """ねらいの杼：舟の形の木。先に金具、まん中の穴に糸の管。ang = 度（0 が上、右が正）。104×104、まん中が軸"""
    n = 104; c = 52; k = 5; q = np.arange(n * k) / k + .5 / k; X, Y = np.meshgrid(q, q); a = math.radians(ang); ux, uy = math.sin(a), -math.cos(a); t = (X - c) * ux + (Y - c) * uy; s = (X - c) * -uy + (Y - c) * ux
    # t：先ほど大きい。中心は少し先へ
    t0 = 22.; u = (t - t0) / L; prof = W * np.clip(1 - np.abs(u) ** 2.3, 0, 1) ** .72; prof = np.where(u > .62, np.minimum(prof, W * (1.02 - u) * 1.75), prof)
    ins = (np.abs(s) < prof) & (np.abs(u) < 1); nrm = s / np.maximum(prof, .3); lig = -(nrm * (-uy) * .5 + nrm * ux * .85)      # 左上からの光
    nx, ny = -uy * nrm, ux * nrm; lig = nx * -.6 + ny * -.8; v = .50 + .36 * lig + .05 * np.sin(t * 1.5 + s * .6)
    im = blank(n, n); f = lambda m: m.reshape(n, k, n, k).mean((1, 3)); cov = f(ins.astype(float)) >= .5; V = f(np.where(ins, v, 0)) / np.maximum(f(ins.astype(float)), 1e-6)
    shade(im, cov, np.clip(V, .1, .96), KI, .25); tip = f((ins & (u > .60)).astype(float)) >= .4; shade(im, tip & cov, np.clip(V + .12, .1, .96), KIN)
    ba = f((ins & (u > .55) & (u < .61)).astype(float)) >= .45; paint(im, ba & cov, KIN[1]); tail = f((ins & (u < -.70)).astype(float)) >= .4; shade(im, tail & cov, np.clip(V + .05, .1, .9), KIN)
    ho = (np.abs(s) < prof * .56) & (np.abs(u - .05) < .40); H = f(ho.astype(float)) >= .5; paint(im, H, KI[0]); th = ho & (np.abs(s) < prof * .40) & (np.abs(u - .05) < .33); TH = f(th.astype(float)) >= .5; wv = f(np.where(th, (np.sin(t * 2.6) > 0).astype(float), 0)) / np.maximum(f(th.astype(float)), 1e-6); shade(im, TH, np.clip(.52 + .3 * wv + V * .2 - .1, 0, .98), AKA)
    return outline(im, LINE)


def zabuton():
    """玉をのせる台：竹の輪と、くくり布、木の脚。64×40、玉の中心は (32, 14)"""
    w, h = 72, 40; im = blank(w, h); x, y = grid(w, h); cx, cy = 36, 14
    leg = bou(w - 12, 9, 21, False, .28, .86); over(im, leg, 6, 28); over(im, kana(8, 9, studs=((.5, .5),)), 6, 28); over(im, kana(8, 9, studs=((.5, .5),)), w - 14, 28)
    for s in (-1, 1):
        d, sd, t = stroke(w, h, [(cx + s * 10, 31, 4.4), (cx + s * 15.5, 25, 3.8), (cx + s * 17.5, 17, 2.9)]); m = d <= 1; v = .56 - .34 * sd * (1 if s < 0 else -1) - (.12 if s > 0 else 0); shade(im, m, np.clip(v, .1, .95), KI, .3); paint(im, dil(m) & ~m & (im[..., 3] == 0), LINE)
    d = np.hypot((x - cx), (y - cy)); a = np.arctan2(y - cy, x - cx); m = (d > 14.2) & (d < 18.0) & (a > .05) & (a < math.pi - .05); u = (d - 14.2) / 3.8; v = .82 - .62 * u - .10 * np.cos(a - .8) + .12 * (np.sin(a * 26) > .3); shade(im, m, np.clip(v, .06, .97), KIN); paint(im, (d >= 18) & (d < 19) & (a > 0) & (a < math.pi), LINE); paint(im, (d > 13.3) & (d <= 14.2) & (a > .1) & (a < math.pi - .1), KIN[1])
    return outline(im, LINE)


def kago():
    """つぎの玉を入れる、竹のかご。58×30（前の縁だけを、玉の上に重ねる）"""
    w, h = 66, 30; bk, fr = blank(w, h), blank(w, h); x, y = grid(w, h); P = R('#1e0f22 #41232c #6d4233 #9f6c3c #cf9d50 #f3cf78 #fff0b4'); cx = w / 2
    el = lambda cy, a, b: np.hypot((x - cx) / a, (y - cy) / b)
    m = (el(9, 31, 6.5) <= 1); paint(bk, m, P[0]); r = m & (el(10.6, 29, 5.4) > 1); shade(bk, r, np.clip(.45 + .2 * np.sin(x * 1.3), 0, 1), P)
    top = y > 9; half = 31 - np.clip((y - 9) / 20, 0, 1) ** 1.7 * 7; body = (y > 9 + 6.0 * np.sqrt(np.clip(1 - ((x - cx) / 31) ** 2, 0, 1)) - 1.5) & (np.abs(x - cx) < half) & (y < 24.5 + 4.2 * np.sqrt(np.clip(1 - ((x - cx) / 25) ** 2, 0, 1))) & top
    u = (x - cx) / half; ph = np.arcsin(np.clip(u, -1, 1)) * 12; we = ((np.floor(ph) + np.floor(y / 3)) % 2); v = .70 - .34 * np.clip(u + .3, 0, 1) - .22 * (y - 9) / 20 + np.where(we > 0, .10, -.14) + np.where((y % 3) < 1, -.10, .04); shade(fr, body, np.clip(v, .06, .97), P)
    lip = (el(9, 32, 7.2) <= 1) & (el(9, 32, 7.2) > .80) & (y > 9.6); shade(fr, lip, np.clip(.86 - .30 * u + .12 * np.sin(x * 1.6), 0, .99), P); paint(fr, body & dil(lip) & ~lip, P[1]); return outline(bk, LINE), outline(fr, LINE)


# ---------------- 機（はた） ----------------
HW, HH = 148, 268      # 絵の大きさ
CX, CY, CW, CH = 22, 104, 104, 132      # 布の場所（左、上、幅、高さ）


def hata():
    """機。返り：奥（柱・梁・巻き棒の奥）と、手前（布を巻く棒、足）、そうこう 2 枚、おさ"""
    b = blank(HW, HH); x, y = grid(HW, HH)
    # 奥の暗がり（布の後ろ）
    inr = (x > 14) & (x < HW - 14) & (y > 20) & (y < 246); shade(b, inr, np.clip(.30 - .25 * (y - 20) / 226 + .05 * np.sin(x * .7), .02, .5), SUMI, .5)
    over(b, bou(HW - 24, 7, 31, False, .16, .52), 12, 30); over(b, bou(HW - 24, 6, 33, False, .14, .46), 12, 76)
    for x0, sd in ((4, 41), (HW - 15, 43)):
        p = bou(11, 236, sd, True, .34 if x0 < 9 else .24, .88 if x0 < 9 else .74)
        for y0 in range(30, 210, 60):
            for k in range(-7, 8):
                a = 2 - abs(k) // 4
                if a > 0: p[y0 + k, 5 - a:5 + a, :3] = KI[1]
            p[y0 - 1:y0 + 2, 4:6, :3] = KIN[4]
        for y0 in (52, 172): over(p, nawa(11, 9), 0, y0); over(p, nawa(11, 3, True, AI, 2), 0, y0 + 3)
        over(b, p, x0, 14)
    top = bou(HW, 14, 51, False, .30, .94); over(top, kana(13, 14, studs=((.35, .3), (.35, .72))), 0, 0); over(top, kana(13, 14, studs=((.65, .3), (.65, .72))), HW - 13, 0)
    for x0 in (30, HW - 38): over(top, nawa(8, 14, False), x0, 0)
    over(b, top, 0, 6); m = b[..., 3] > 0; b = outline(b, LINE)
    # かっ車
    for x0 in (44, HW - 44):
        d = np.hypot(x - x0, y - 25); paint(b, d < 6.2, LINE); mm, v = rim(HW, HH, x0, 25, 2.2, 5.2, KI); shade(b, mm, np.clip(v, .1, .95), KI); paint(b, d < 2, KIN[4])
    f = blank(HW, HH)
    feet = bou(HW - 8, 10, 61, False, .22, .80); over(f, feet, 4, 254)
    for x0 in (2, HW - 22): over(f, bou(20, 9, 63 + x0, False, .3, .86), x0, 258); over(f, kana(6, 9), x0 + 7, 258)
    # 布を巻く棒：布の色は、上から重ねるので木だけ
    r = bou(HW - 18, 14, 71, False, .24, .96); over(f, r, 9, 236)
    for x0 in (9, HW - 19): over(f, kana(10, 14, studs=((.5, .5),)), x0, 236)
    f = outline(f, LINE); d = np.hypot(x - (HW - 6), y - 243); a = np.arctan2(y - 243, x - (HW - 6)); g = d < 8.4 + 1.3 * (np.sin(a * 11) > 0); paint(f, d < 10.6, LINE); shade(f, g, np.clip(.62 - .05 * ((x - HW + 6) + (y - 243)), .1, .95), KIN); paint(f, d < 3, KIN[1]); paint(f, d < 1.7, KIN[5])
    # そうこう：上下の細い棒と、こまかい針金
    def so(sd, c):
        w, h = 112, 36; im = blank(w, h); X, Y = grid(w, h)
        for q in range(4, w - 4, 3): im[4:h - 4, q] = np.append(c[3], 255); im[4:h - 4:2, q, :3] = c[2]; im[h // 2 - 1:h // 2 + 2, q, :3] = c[6]
        over(im, bou(w, 5, sd, False, .30, .92), 0, 0); over(im, bou(w, 5, sd + 1, False, .26, .84), 0, h - 5); return outline(pad(im, 1, 1, 1, 1), LINE)
    # おさ：竹のこまかい歯
    w, h = 116, 22; o = blank(w, h); o[5:17, 5:w - 5:2] = np.append(NAWA[4], 255); o[5:17, 6:w - 5:2] = np.append(NAWA[1], 255); o[5:7, 5:w - 5:2, :3] = NAWA[2]; over(o, bou(w, 6, 81, False, .36, .98), 0, 0); over(o, bou(w, 6, 83, False, .30, .90), 0, 16); over(o, bou(5, h, 85, True, .4, .95), 0, 0); over(o, bou(5, h, 87, True, .3, .8), w - 5, 0)
    for x0 in (0, w - 6): over(o, kana(6, 6, studs=((.5, .5),)), x0, 0); over(o, kana(6, 6, studs=((.5, .5),)), x0, 16)
    return b, f, so(91, AI), so(95, AKA), outline(pad(o, 1, 1, 1, 1), LINE)


def tate(h=132):
    """張った経糸。CW×h"""
    im = blank(CW, h); 
    for x0 in range(0, CW, 2): c = NAWA[4] if x0 % 8 < 2 else NAWA[3] if x0 % 4 == 0 else NAWA[2]; im[:, x0] = np.append(c, 255)
    return im


def gara(kind):
    """布の柄（0〜6 の番号）。こまかい十字の絣を、点のように置いて絵にする（どれも私の図案）"""
    w, h = CW, CH; X, Y = np.meshgrid(np.arange(w), np.arange(h)); v = np.full((h, w), 2)
    def cross(cx, cy, a, big=False):
        for dx, dy in ((0, 0), (1, 0), (-1, 0), (0, 1), (0, -1)) + (((2, 0), (-2, 0), (0, 2), (0, -2)) if big else ()):
            if 0 <= cx + dx < w and 0 <= cy + dy < h: v[cy + dy, cx + dx] = a if (dx, dy) != (0, 0) else min(6, a + 1)
    for j, cy in enumerate(range(2, h, 4)):
        for i, cx in enumerate(range(2 + (j % 2) * 2, w, 4)):
            if kind == 'hana':      # 庭：菱の中に花
                P, Q = 52, 44; q = 1e9
                for ox, oy in ((0, 0), (P / 2, Q / 2)):
                    dx, dy = (cx - ox + P / 2) % P - P / 2, (cy - oy + Q / 2) % Q - Q / 2; d = abs(dx) / (P / 2) + abs(dy) / (Q / 2); q = min(q, d); r = math.hypot(dx, dy); a = math.atan2(dy, dx)
                    if r < 5.5 + 5.0 * abs(math.cos(a * 2.5 + .3)) and r > 2.4: cross(cx, cy, 5)
                    elif r <= 2.4: cross(cx, cy, 4, True)
                if .86 < q < 1.0: cross(cx, cy, 4)
                elif (i + j) % 6 == 0 and q > .5: cross(cx, cy, 3)
            elif kind == 'me':      # ガジュマル：からむ根と、目
                P, Q = 52, 44; dx, dy = (cx + P / 2) % P - P / 2, (cy + Q / 2) % Q - Q / 2; w0 = 16 + 9 * math.cos(cy / Q * 2 * math.pi); e = (dx / 11) ** 2 + (dy / 7.5) ** 2
                if abs(abs(dx) - w0) < 2.4: cross(cx, cy, 5)
                elif e < .22: cross(cx, cy, 5, True)
                elif .62 < e < 1.35: cross(cx, cy, 4)
                elif abs(dx) > 23 and (j % 3 == 0): cross(cx, cy, 3)
            elif kind == 'nami':    # 住用の川：さざ波と、水玉
                P, Q = 52, 22; ph = cy + 5.5 * math.sin(cx / P * 2 * math.pi); k = ph % Q; u = (cx % P) / P
                if k < 4: cross(cx, cy, 5)
                elif 8 < k < 12 and (cx // 4) % 3 != 1: cross(cx, cy, 4)
                elif 14 < k < 18 and abs(u - .25) < .07: cross(cx, cy, 5, True)
                elif (cy // 4 + cx // 4) % 5 == 0: cross(cx, cy, 3)
            elif kind == 'kikko':   # 荷あげ場：かめの甲
                P, Q = 26, 44; q = 1e9
                for ox, oy in ((0, 0), (P / 2, Q / 2)):
                    dx, dy = (cx - ox + P / 2) % P - P / 2, (cy - oy + Q / 2) % Q - Q / 2; d = max(abs(dx) / 13., (abs(dx) * .5 + abs(dy) * .62) / 11.6); q = min(q, d)
                if q < .16: cross(cx, cy, 5, True)
                elif q < .52: cross(cx, cy, 3)
                elif q > .80: cross(cx, cy, 5 if (i + j) % 2 else 4)
            elif kind == 'tatugo':  # 巻き取り機：背の菱と、そてつの葉
                P, Q = 52, 44; dx, dy = (cx + P / 2) % P - P / 2, (cy + Q / 2) % Q - Q / 2; d = abs(dx) / 15. + abs(dy) / 22.; a = abs(dx) - 26
                if d < .22: cross(cx, cy, 5, True)
                elif .42 < d < .66: cross(cx, cy, 4)
                elif .92 < d < 1.16: cross(cx, cy, 5)
                elif abs(a) < 2.2: cross(cx, cy, 5)
                elif abs(a) < 11 and (abs(a) * .8 + dy) % 11 < 3.4: cross(cx, cy, 4)
            else:      # まとめ落とし：流れ落ちる糸
                P, Q = 52, 44; ph = cx + 7 * math.sin(cy / Q * 2 * math.pi); k = ph % 26
                if k < 4 or 12 < k < 15: cross(cx, cy, 5 if k < 4 else 4)
                elif (cy // 4 + cx // 4) % 7 == 0: cross(cx, cy, 3)
    v = np.where((X + Y) % 2 == 0, v, np.maximum(v - 1, 0)); v[:, 0] = v[:, -1] = 6; v[:, 1] = v[:, -2] = 4; v[(Y % 2 == 0) & ((X == 0) | (X == w - 1))] = 3; return v


def nuno(kind, P): im = blank(CW, CH); im[..., 3] = 255; im[..., :3] = P[np.clip(gara(kind) + 0, 0, 7)]; return im


if __name__ == '__main__':
    from awa import COL
    f, o = waku(); save(f, 'out/waku.png', 3, '#2a2a5a')
    w = blank(330, 150); w[..., :3] = hx('#2a2a5a'); w[..., 3] = 255
    for i in range(3): over(w, guruma(i * 2), 2 + i * 58, 2)
    over(w, zabuton(), 180, 10); b, fr = kago(); over(w, b, 258, 10); over(w, fr, 258, 10); save(w, 'out/dai.png', 4)
    b, fr, s1, s2, os = hata(); o = blank(3 * (HW + 8), HH + 4); o[..., :3] = hx('#2a2a5a'); o[..., 3] = 255; import random; random.seed(3)
    for n, (kind, done) in enumerate((('hana', 8), ('nagare', 22), ('me', 30))):
        X = n * (HW + 8) + 4; over(o, b, X, 0); over(o, tate(), X + CX, CY); over(o, tate(70), X + CX, CY - 70); fell = CY + CH - done * 4; over(o, s2, X + 17, 44); over(o, s1, X + 17, 38); y0 = CY + CH; C = {k: nuno(kind, COL[k]) for k in list(COL)[:5]}
        for i in range(done): y0 -= 4; k = random.choice(list(C)) if random.random() < .5 or i == 0 else k; o[y0:y0 + 4, X + CX:X + CX + CW] = C[k][y0 - CY:y0 - CY + 4]
        over(o, os, X + 15, max(fell - 24, CY - 26)); over(o, fr, X, 0)
    save(o, 'out/hata.png', 3)

# -*- coding: utf-8 -*-
"""巻き取り機の、大きい姿（会話の場面）と、台の上にかぶさる口。港の放送の、らっぱ。布の柄 3 つ"""
import os as _o; _E = _o.path.dirname(_o.path.abspath(__file__)); _R = _o.path.normpath(_E + '/../../..')      # ここ（元の絵 src/・字体 ji/・途中の物 e/ は、手元だけ）と rebell_src
from kane import *
from fune import maki, tetu, AKE, hako
import dai, awa

ITO5 = ['aka', 'ki', 'ao', 'mura', 'midori']


def kuti():
    """台の上に すえつけられた、巻き取り機の口。352×33。目の穴は (176, 16)"""
    w, h = 352, 33; im = blank(w, h); x, y = grid(w, h); cx = 176; body = poly(w, h, [(2, 9), (9, 2), (w - 9, 2), (w - 2, 9), (w - 2, 26), (2, 26)]); v = .70 - .022 * (y - 2) + .07 * (noise(w, h, 26, 4, 3) - .5); shade(im, body, np.clip(v, .08, .93), TETU, .35); e = body & ~np.roll(body, 1, 0); paint(im, e, TETU[9]); paint(im, body & (np.abs(y - 9.5) < .6), TETU[2]); paint(im, body & (np.abs(y - 10.5) < .6), TETU[7])
    for a in (44, 100, w - 100, w - 44): q = (np.abs(x - a) < 22) & (y > 13) & (y < 23); paint(im, (np.abs(x - a) < 23.2) & (y > 12) & (y < 24), LINE); shade(im, q, np.clip(.34 - .05 * np.abs(y - 18), .02, .6), TETU, .3); paint(im, q & (y < 14.2), TETU[0])
    for X in range(10, w - 4, 28):
        if abs(X - cx) > 22: d = np.hypot(x - X, y - 6); paint(im, d < 1.9, LINE); paint(im, d < 1.3, TETU[8])
    for X in range(15, w - 10, 7): s = ((np.floor((x + y) / 7).astype(int) % 2) == 0)
    q = (x > 4) & (x < w - 4) & (y > 25) & (y < 28); paint(im, q, KIN[3]); paint(im, q & s, TETU[0]); paint(im, q & (y < 26) & ~s, KIN[5]); q = (x > 5) & (x < w - 5) & (y >= 28) & (y < 32); shade(im, q, np.clip(.26 - .05 * (y - 28) + .10 * ((x // 8) % 2), .02, .5), TETU, .2); paint(im, q & (x.astype(int) % 8 == 0), LINE); paint(im, (x > 4) & (x < w - 4) & (y >= 32), LINE)
    d = np.hypot(x - cx, y - 16); li = (-(x - cx) * .5 - (y - 16) * .85) / 16; paint(im, d < 16.4, LINE); shade(im, d < 15.4, np.clip(.52 + .45 * li, .06, .95), TETU, .3); paint(im, d < 12, LINE)
    for k in range(6): t = k * math.pi / 3 + .52; paint(im, np.hypot(x - cx - math.cos(t) * 13.8, y - 16 - math.sin(t) * 13.8) < 1, TETU[9])
    paint(im, (dil(body) & ~body) & (im[..., 3] == 0), LINE); return im


ME_P = (R('#120a1e #1e1230 #2e1a40 #40264e #5a3a62'), NEON, R('#2b0410 #5c0a1a #a01226 #e03038 #ff7a50 #ffc87c #fff6d8'), R('#0a2030 #124848 #1f7a5c #4cb86a #a4e27c #e4ffb8 #ffffff'))


def me_k(k, r0):
    """目（半径 r0）。0 消えかけ、1 ついている、2 見ている、3 さかさに回っている"""
    n = int(r0 * 2 + 3); c = n / 2; im = blank(n, n); x, y = grid(n, n); dx, dy = x - c, y - c; r = np.hypot(dx, dy); li = (-dx * .5 - dy * .85) / r0; P = ME_P[k]; paint(im, r < r0 + 1, LINE); shade(im, r < r0, np.clip(.32 + .22 * li + .32 * np.clip(1 - r / (r0 * .76), 0, 1), .04, .97), P, .4)
    for q in (.84, .60): paint(im, np.abs(r - r0 * q) < .55, P[max(0, 1 - (k == 0))])
    a = np.arctan2(dy, dx)
    if k: paint(im, (np.abs(r - r0 * .72) < max(.8, r0 * .06)) & (np.cos(a * (6 if r0 < 20 else 10)) > .3), P[4]); paint(im, r < r0 * (.30 if k == 1 else .22), P[5]); paint(im, r < r0 * .14, P[-1])
    if k == 2: paint(im, (np.abs(dx) < r0 * .085) & (r < r0 * .6), P[0]); paint(im, (np.abs(dx) < r0 * .045) & (r < r0 * .54), P[5])
    if r0 > 20:
        for i in range(24): t = i * math.pi / 12; paint(im, np.hypot(dx - math.cos(t) * r0 * .92, dy - math.sin(t) * r0 * .92) < .8, P[3 if i % 2 else 1])
    paint(im, np.hypot((dx + r0 * .38) * .9, (dy + r0 * .50) * 1.7) < r0 * .22, '#ffffff', 150 if k else 60); return im


def dou(f=0):
    """奪った糸を巻いた胴。帝国の鉄の中で、ここだけ色がある。60×60"""
    n = 60; im = blank(n, n); x, y = grid(n, n); dx, dy = x - 30, y - 30; d = np.hypot(dx, dy); li = (-dx * .5 - dy * .8) / np.maximum(d, 1); paint(im, d < 28.4, LINE)
    for i, c in enumerate(ITO5): a, b = 25.4 - i * 3.1, 25.4 - (i + 1) * 3.1; m = (d <= a) & (d > b); P = awa.COL[c]; shade(im, m, np.clip(.50 + .34 * li + .16 * np.sin(np.arctan2(dy, dx) * 7 + i * 2 + f), .08, .92), P[1:7], .4); paint(im, np.abs(d - a) < .5, P[1])
    m = (d <= 27.4) & (d > 25); shade(im, m, np.clip(.55 + .4 * li, .1, .95), TETU, .3)
    for k in range(4): t = f / 3 * math.pi / 2 + k * math.pi / 2; ux, uy = math.cos(t), math.sin(t); s = -dx * uy + dy * ux; q = dx * ux + dy * uy; m = (q > 4) & (q < 26) & (np.abs(s) < 2.6); paint(im, (q > 4) & (q < 26.4) & (np.abs(s) < 3.6), LINE); shade(im, m, np.clip(.62 - .12 * s, .1, .95), TETU)
    paint(im, d < 9, LINE); shade(im, d < 8, np.clip(.55 + .4 * li * d / 8, .1, .95), TETU); paint(im, d < 3.4, NEON[4]); return im


def ookii():
    """巻き取り機。鉄の梁から つり下がった、大きなからだ。232×158。目は (116, 84)、半径 26"""
    w, h = 232, 158; im = blank(w, h); x, y = grid(w, h); cx = 116
    # つり柱と、肩の梁
    q = (np.abs(x - cx) < 13) & (y < 46); shade(im, q, np.clip(.46 - .024 * (x - cx) + .10 * ((y // 6) % 2), .05, .9), TETU, .3); paint(im, (np.abs(np.abs(x - cx) - 13.5) < .6) & (y < 46), LINE); paint(im, (np.abs(x - cx) < 1.4) & (y < 40), NEON[3])
    for k in range(4): paint(im, (np.abs(x - cx) < 13) & (np.abs(y - 4 - k * 11) < .7), TETU[1])
    q = poly(w, h, [(20, 34), (212, 34), (222, 42), (212, 52), (20, 52), (10, 42)]); shade(im, q, np.clip(.72 - .030 * (y - 34) + .06 * (noise(w, h, 24, 4, 9) - .5), .08, .93), TETU, .35); paint(im, dil(q) & ~q, LINE); paint(im, q & (y < 35.4), TETU[9]); paint(im, q & (np.abs(y - 45.5) < .6), NEON[2]); paint(im, q & (np.abs(y - 46.5) < .6) & (x.astype(int) % 9 < 5), NEON[4])
    for X in (24, 208): paint(im, (np.abs(x - X) < 6) & (y > 33) & (y < 53), KIN[2]); paint(im, (np.abs(x - X) < 6) & (y > 33) & (y < 36), KIN[5]); paint(im, (np.abs(np.abs(x - X) - 6) < .6) & (y > 33) & (y < 53), LINE)
    # 腕：ひじで折れて、鉤で糸をたぐる
    for s in (-1, 1):
        for pts in ([(cx + s * 40, 92, 5), (cx + s * 62, 116, 4), (cx + s * 52, 142, 2.6)], [(cx + s * 34, 104, 4), (cx + s * 44, 128, 3.2), (cx + s * 28, 148, 2.2)]):
            d, sd, t = stroke(w, h, pts, 12); m = d <= 1; paint(im, dil(m) & ~m, LINE); shade(im, m, np.clip(.50 - .32 * sd + .12 * ((t * 9) % 1 < .3), .05, .93), TETU, .3); X, Y = pts[1][:2]; q = np.hypot(x - X, y - Y); paint(im, q < 6.4, LINE); shade(im, q < 5.4, np.clip(.60 - .06 * (y - Y) - .03 * (x - X), .1, .95), TETU); paint(im, q < 2, KIN[4]); X, Y = pts[2][:2]; d, sd, t = stroke(w, h, [(X, Y, 2), (X - s * 2, Y + 7, 1.6), (X - s * 8, Y + 6, 1.1)], 10); m = d <= 1; paint(im, dil(m) & ~m, LINE); paint(im, m, KIN[4])
    # からだ
    b = ((x - cx) / 56.) ** 2 + ((y - 84) / 42.) ** 2; m = (b < 1) & (y > 46) & (y < 116); li = (-(x - cx) * .45 / 56 - (y - 84) * .8 / 42); v = .50 + .40 * li + .06 * (noise(w, h, 18, 6, 4) - .5); paint(im, dil(m) & ~m, LINE); shade(im, m, np.clip(v, .05, .94), TETU, .35)
    for a in (-38, 38): paint(im, m & (np.abs(x - cx - a * np.sqrt(np.clip(1.0 - ((y - 84) / 42) ** 2, 0, 1))) < .7), TETU[1])
    paint(im, m & (np.abs(y - 58) < .6), TETU[2]); paint(im, m & (np.abs(y - 59) < .6), TETU[7])
    for X in (-42, -32, 32, 42):
        for Y in (66, 100): q = np.hypot(x - cx - X, y - Y); paint(im, q < 2.2, LINE); paint(im, q < 1.5, TETU[8])
    # 口：くしの歯。ここから糸を吸う
    q = (np.abs(x - cx) < 38) & (y > 110) & (y < 124); paint(im, (np.abs(x - cx) < 39.2) & (y > 109) & (y < 125), LINE); shade(im, q, np.clip(.36 - .02 * (y - 110), .05, .6), TETU, .2); paint(im, q & (x.astype(int) % 5 < 2), TETU[0]); paint(im, (np.abs(x - cx) < 38) & (np.abs(y - 111) < 1), KIN[4])
    # 目のわく
    d = np.hypot(x - cx, y - 84); li = (-(x - cx) * .5 - (y - 84) * .85) / 34; paint(im, d < 34.4, LINE); shade(im, d < 33.4, np.clip(.52 + .46 * li, .06, .96), TETU, .3); paint(im, np.abs(d - 29.6) < .7, TETU[1]); paint(im, d < 28, LINE)
    for k in range(12): t = k * math.pi / 6 + .26; paint(im, np.hypot(x - cx - math.cos(t) * 31.6, y - 84 - math.sin(t) * 31.6) < 1.3, TETU[9])
    return im


def kao_kikai(N=96):
    """話す時の、巻き取り機。目の大写し"""
    im = blank(N, N); x, y = grid(N, N); shade(im, np.ones((N, N), bool), np.clip(.42 - .0036 * y + .05 * (noise(N, N, 12, 3, 8) - .5) + .05 * ((x // 12) % 2), .04, .6), TETU, .4); o = ookii()
    for s in (-1, 1): over(im, dou(0), int(48 + s * 62 - 30), 2)
    over(im, o[34:130, 116 - 48:116 + 48], 0, 0); over(im, me_k(1, 26), 48 - 27, 84 - 34 - 27); r = np.hypot(x - 48, y - 50); k = np.clip(1 - r / 66, 0, 1) * .34; k = np.floor(k * 6 + bay(N, N) * .9) / 6 * .5; im[..., :3] = np.round(im[..., :3] * (1 - k[..., None]) + np.array(hx('#ff6cc0')) * k[..., None]).clip(0, 255); return im


def kao_hoso(N=96):
    """港の放送。鉄の柱の、らっぱ二つ"""
    im = blank(N, N); x, y = grid(N, N); shade(im, np.ones((N, N), bool), np.clip(.12 + .0068 * y + .06 * (noise(N, N, 30, 4, 8) - .5), .04, .9), AKE, .9, n=8); q = (np.abs(x - 48) < 5) & (y > 30); paint(im, (np.abs(x - 48) < 6) & (y > 29), LINE); shade(im, q, np.clip(.50 - .07 * (x - 48), .06, .9), TETU, .3)
    for Y in (54, 78): paint(im, q & (np.abs(y - Y) < 1), TETU[1])
    for s in (-1, 1):
        m = poly(N, N, [(48 + s * 6, 36), (48 + s * 28, 20), (48 + s * 28, 62), (48 + s * 6, 48)]); shade(im, m, np.clip(.72 - .016 * (y - 20) - .004 * np.abs(x - 48), .08, .9), TETU, .35); paint(im, dil(m) & ~m, LINE); e = ((x - 48 - s * 29) / 8.4) ** 2 + ((y - 41) / 22.6) ** 2; paint(im, e < 1.16, LINE); shade(im, e < 1, np.clip(.86 - .02 * (y - 20), .1, .97), TETU); e = ((x - 48 - s * 30) / 6.2) ** 2 + ((y - 41) / 19.) ** 2; shade(im, e < 1, np.clip(.05 + .34 * e, .02, .5), TETU, .4); e = ((x - 48 - s * 29) / 2.6) ** 2 + ((y - 41) / 6) ** 2; paint(im, e < 1.4, LINE); paint(im, e < 1, NEON[2]); paint(im, e < .4, NEON[4])
    d = np.hypot(x - 48, y - 25); paint(im, d < 6.6, LINE); shade(im, d < 5.6, np.clip(.8 - .08 * (y - 21) - .05 * (x - 46), .1, .97), ME_P[2], .3); paint(im, np.hypot(x - 46, y - 23) < 1.4, '#ffffff'); return im


if __name__ == '__main__':
    W = blank(470, 300); W[...] = (48, 44, 92, 255); a = kuti(); over(a, me_k(1, 11), 176 - 12, 16 - 12); over(W, a, 4, 4); [over(W, me_k(k, 11), 364 + k * 26, 6) for k in range(4)]; o = blank(300, 160); over(o, dou(0), 4, 20); over(o, dou(1), 236, 20); over(o, ookii(), 34, 0); over(o, me_k(2, 26), 34 + 116 - 27, 84 - 27); over(W, o, 0, 42); [over(W, me_k(k, 26), 300 + k % 2 * 58, 44 + k // 2 * 58) for k in range(4)]; over(W, kao_kikai(), 300, 170); over(W, kao_hoso(), 400, 170)
    for i, kd in enumerate(('nami', 'kikko', 'tatugo', 'hana')):
        n = dai.nuno(kd, awa.COL[('ao', 'kuro', 'aka', 'mura')[i]]); over(W, n[:90], 4 + i * 74, 206); 
    save(W, _E + '/e/g/kane2.png', 3)

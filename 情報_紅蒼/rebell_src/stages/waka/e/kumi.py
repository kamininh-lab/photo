# -*- coding: utf-8 -*-
"""絵を 3 枚の紙に、ならべてまとめる。0 = 部品・字・筆の句・顔、1 = 景色、2 = 人と影の群れ。出力：Resources/e0〜e2.bytes（PNG）と e.txt、下見用の rgba"""
import os as _o; _E = _o.path.dirname(_o.path.abspath(__file__)); _R = _o.path.normpath(_E + '/../../..')      # ここ（元の絵 src/・字体 ji/・途中の物 tmp/ は、手元だけ）と rebell_src
import sys, os, glob, re, pickle, json
from iro import *
from PIL import ImageFont, ImageDraw, ImageFilter
import teki, kei
SRC = _E + '/src/'; CS = _R + '/unity/waka/Assets/Waka/'; OUT = CS + 'Resources/'; S = {}; A = {}; B = {}; ADV = []; OMO = np.array([.55, .75, .4]) ** .5; LN = '#0a0616'


def add(n, im, ax=0, ay=0, cut=True, d=None):
    d = S if d is None else d
    if cut and im[..., 3].any(): im, x, y = trim(im); ax -= x; ay -= y
    d[n] = (im, ax, ay)
def mid(n, im, d=None): add(n, im, im.shape[1] / 2, im.shape[0] / 2, False, d)


def kmeans(p, n, kai=12):
    rs = np.random.RandomState(3); c = p[rs.choice(len(p), 1)]
    for _ in range(n - 1): d = ((p[:, None] - c[None]) ** 2).sum(2).min(1); c = np.concatenate([c, p[rs.choice(len(p), 1, p=d / d.sum())]])
    for _ in range(kai): q = ((p[:, None] - c[None]) ** 2).sum(2).argmin(1); c = np.stack([p[q == i].mean(0) if (q == i).any() else c[i] for i in range(n)])
    return c
def hera(a, n): h, w = a.shape[:2]; p = a.reshape(-1, 3).astype(float); rs = np.random.RandomState(1); P = kmeans(p[rs.choice(len(p), min(len(p), 5000), replace=False)] * OMO, n) / OMO; i = (((p[:, None] - P[None]) * OMO) ** 2).sum(2).argmin(1); return np.clip(P[i] + .5, 0, 255).astype(np.uint8).reshape(h, w, 3)


# ---- 人 ----
KS, KB = load(SRC + 'kado_s.png'), load(SRC + 'kado_b.png'); JS_, JB = json.load(open(SRC + 'kado_s.json')), json.load(open(SRC + 'kado_b.json')); TZ, JT = load(SRC + 'tiz.png'), json.load(open(SRC + 'tiz.json'))
def kiri(s, r, p=2): x, y, w, h, ax, ay = r; o = blank(w + p * 2, h + p * 2); o[p:p + h, p:p + w] = s[y:y + h, x:x + w]; return o, ax + p, ay + p
_P = None
def tidimu(k, f, sc):
    """大きいコマを縮めて、点にそろえる"""
    global _P
    if _P is None: p = KB[KB[..., 3] > 200][:, :3].astype(float); rs = np.random.RandomState(1); _P = kmeans(p[rs.choice(len(p), 8000)] * OMO, 52) / OMO
    a, ax, ay = kiri(KB, JB[k][f]); w, h = int(a.shape[1] * sc + .5), int(a.shape[0] * sc + .5); f_ = a.astype(float); al = f_[..., 3:] / 255; z = f_[..., :3] * al; R_ = lambda q, m: np.asarray(Image.fromarray(q.astype(np.float32)).resize((w, h), m)); l = R_(al[..., 0], Image.BOX); c = np.dstack([R_(z[..., i], Image.LANCZOS) for i in range(3)]) / np.maximum(R_(al[..., 0], Image.LANCZOS), .2)[..., None]; c = np.clip((c - 128) * 1.12 + 132, 0, 255); m = l > .42; o = blank(w, h); i = (((c[m][:, None] - _P[None]) * OMO) ** 2).sum(2).argmin(1); o[m, :3] = _P[i]; o[m, 3] = 255; return o, ax * sc, ay * sc
def kageru(a):
    """自分の影：色を墨の段に、紫の光は月の青に"""
    o = a.copy(); m = a[..., 3] > 0; c = a[..., :3].astype(float); l = (c * [.3, .59, .11]).sum(-1) / 255; hikaru = (c[..., 2] > 150) & (c[..., 2] > c[..., 1] * 1.45) & (c[..., 0] > 110); shade(o, m, np.clip(l * 1.02, .02, .97), teki.SUMI, .3); q = m & hikaru; shade(o, q, np.clip(l * 1.5, .1, .98), R('#1c4a90 #3a8ae0 #7cc8ff #e8fbff'), .2); return outline(o, '#3a86dc')


def hitobito():
    for k, n in (('idle', 4), ('walk', 4), ('dash', 4), ('chant', 4), ('declare', 4), ('draw', 4), ('gale', 4), ('kneel', 4), ('moon', 4), ('dragon', 4), ('exit', 4), ('bow', 4)):
        for f in range(n): a, ax, ay = kiri(KS, JS_[k][f]); add(f'k_{k}{f}', outline(a, LN), ax, ay + 1, True, B)
    for k in 'idle turn bow chant moon kneel declare draw gale exit dragon laugh'.split():
        for f in range(4):
            a, ax, ay = tidimu(k, f, .325); a = pad(a, 1, 1, 1, 1); add(f'K_{k}{f}', outline(a, LN), ax + 1, ay + 1, True, B)
            if k in ('idle', 'draw', 'gale', 'exit', 'chant', 'moon'): add(f'N_{k}{f}', kageru(a), ax + 1, ay + 1, True, B)
    for k, f in (('declare', 3), ('moon', 2), ('chant', 3), ('dragon', 3)): a, ax, ay = kiri(KB, JB[k][f]); add('KB_' + k, outline(a, LN), ax, ay, True, B)
    for k in JT: a, ax, ay = kiri(TZ, JT[k]); add(f't{k}', outline(a, LN), ax, ay, True, B)
    for k in ('27', '28'):       # 戦いの浜に立つ、小さい千鶴
        a, ax, ay = kiri(TZ, JT[k]); q = .6; z = Image.fromarray(np.asarray(a, np.uint8)); pm = np.asarray(z, float); pm[..., :3] *= pm[..., 3:] / 255; n = (round(z.width * q), round(z.height * q)); pm = np.stack([np.asarray(Image.fromarray(pm[..., i].astype(np.float32)).resize(n, Image.LANCZOS)) for i in range(4)], -1); al = pm[..., 3]; r = np.zeros(pm.shape, np.uint8); r[..., :3] = np.clip(pm[..., :3] / np.maximum(al, 1)[..., None] * 255, 0, 255); r[..., 3] = np.where(al > 120, 255, 0); r[..., :3][al <= 120] = 0; add('ts' + k, outline(r, LN), round(ax * q), round(ay * q), True, B)
    x, y, w, h, ax, ay = JB['dragon'][3]; a = KB[y:y + 92, x + 128:x + w].copy(); c = a[..., :3].astype(int); m = (c[..., 2] > 120) & (c[..., 2] > c[..., 1] + 30) & (a[..., 3] > 90); m = dil(m); a[~m] = 0; a[a[..., 3] < 90] = 0; a[a[..., 3] > 0, 3] = 255; save(a, _E + '/tmp/ryu.png', 3); add('ryu', a, 20, 46, True, B)
    for i, (fn, n) in enumerate(((teki.sumi, 4), (teki.tori, 4), (teki.fude, 6), (teki.ga, 4), (teki.tanzaku, 4), (teki.cho, 4), (teki.fukuro, 4))):
        for f in range(n): im, ax, ay = fn(f); add(f'e{i}_{f}', im, ax, ay, True, B)
    for f in range(4): im, ax, ay = teki.nyudo(f); add(f'b0_{f}', im, ax, ay, True, B); im, ax, ay = teki.sika(f); add(f'sika{f}', im, ax, ay, True, B)
    for f in range(5): im, ax, ay = teki.turu(f); add(f'b1_{f}', im, ax, ay, True, B)


KW, KH = 96, 84
def kao():
    for n in 'normal elegant persuade surprise think anger scorn pleased resolve dark scheme'.split():
        im = Image.open(SRC + f'kado_f_{n}.png'); b = Image.new('RGBA', im.size, (30, 18, 62, 255)); b.alpha_composite(im); w, h = im.size
        if n == 'scheme': box = (4, 6, 4 + 300 * KW / KH * .98, 300)
        else: bh = 292; bw = bh * KW / KH; cx = 222 if n != 'dark' else 232; box = (cx - bw / 2, 8, cx + bw / 2, 8 + bh)
        z = b.convert('RGB').resize((KW, KH), Image.LANCZOS, box=box).filter(ImageFilter.UnsharpMask(.8, 70, 1)); r = blank(KW, KH); r[..., :3] = hera(np.asarray(z), 48); r[..., 3] = 255; add('kao_k_' + n, r, 0, 0, False)
    for n in 'relief smile tease think resolve'.split():
        im = Image.open(SRC + f'tiz_f_{n}.png').convert('RGB'); bh = 232; bw = bh * KW / KH; z = im.resize((KW, KH), Image.LANCZOS, box=(150 - bw / 2 - 6, 0, 150 + bw / 2 - 6, bh)).filter(ImageFilter.UnsharpMask(.8, 70, 1)); r = blank(KW, KH); r[..., :3] = hera(np.asarray(z), 48); r[..., 3] = 255; add('kao_t_' + n, r, 0, 0, False)


# ---- 技と、しるし ----
SAK = R('#a8487c #d878a8 #f4a8cc #ffd4e6 #fff6fa'); MOM = R('#7c1420 #b82a24 #e65a2c #ff9a48 #ffd88c'); KON = R('#8a5a14 #c48a24 #f0c048 #ffe68c #fffbe0'); MIZ = R('#16387c #2a68bc #54a8ec #a4dcfc #f0fcff'); MUR = R('#3c1468 #6c2cac #a45ae0 #d4a0fc #f8e8ff')
def momiji(a, n=15):
    """もみじ一枚"""
    im = blank(n, n); c = n / 2; pts = []; L = (6.8, 6.2, 6.2, 4.6, 4.6); ang = (-90, -38, -142, 14, 166); o = sorted(zip(ang, L)); k = []
    for i, (t, l) in enumerate(o): k.append((t, l)); t2 = o[(i + 1) % 5][0] + (360 if i == 4 else 0); k.append(((t + t2) / 2, 2.1))
    for t, l in k: r = math.radians(t + a); pts.append((c + math.cos(r) * l, c + math.sin(r) * l))
    m = poly(n, n, pts); x, y = grid(n, n); r = math.radians(90 + a); q = np.abs((x - c) * math.sin(r) - (y - c) * math.cos(r)) < .7; q &= ((x - c) * math.cos(r) + (y - c) * math.sin(r) > 0) & (np.hypot(x - c, y - c) < 7); m |= q; shade(im, m, np.clip(.9 - .06 * y, .05, .95), MOM, .3); return outline(im, '#4a0c18')
def petal(k):
    im = blank(11, 11); x, y = grid(11, 11); a = k * .8 + .3; dx, dy = x - 5.5, y - 5.5; u = dx * np.cos(a) + dy * np.sin(a); s = -dx * np.sin(a) + dy * np.cos(a); m = ((u / 4.2) ** 2 + (s / (2.9, 1.9, 1.1, 2.3)[k]) ** 2 < 1) & ~((u > 2.8) & (np.abs(s) < .8)); shade(im, m, np.clip(.6 + .08 * u - .08 * s, .2, .98), SAK, .2); return im
def mika(n, P, full=False):
    im = blank(n, n); x, y = grid(n, n); c = n / 2; r = c - 1.5; d = np.hypot(x - c, y - c); m = d < r
    if not full: m &= np.hypot(x - c + r * .48, y - c) > r * .86
    shade(im, m, np.clip(.99 - (.5 if full else .9) * np.abs(d / r - (.3 if full else .82)), .05, .99), P, .3); return outline(im, '#3a2460')
def simo(n=112):
    im = blank(n, n); x, y = grid(n, n); c = n / 2; d = np.hypot(x - c, y - c) / c; a = np.arctan2(y - c, x - c); v = np.clip(1 - d, 0, 1); m = (d < 1) & (v * 1.1 + .1 > bay(n, n, n=8) * .9); im[m] = (190, 230, 255, 70); rs = np.random.RandomState(3)
    for i in range(6):
        t = a - i * math.pi / 3; t = np.arctan2(np.sin(t), np.cos(t)); u = d * c * np.cos(t); s = np.abs(d * c * np.sin(t)); q = (s < 1) & (u > 4) & (u < c - 4); paint(im, q, '#e4f6ff', 190)
        for L, z in ((.34, 9), (.56, 13), (.78, 9)): k = (np.abs((u - L * c) - s) < 1) & (s < z) & (u > 0); paint(im, k, '#e4f6ff', 170)
    q = np.abs(d - .96) < .018; paint(im, q & (np.sin(a * 24) > -.2), '#c8ecff', 200); return im
def yukiha(n=9):
    im = blank(n, n); c = n // 2; x, y = np.mgrid[0:n, 0:n]; m = (x == c) | (y == c) | (np.abs(x - c) == np.abs(y - c)); m &= np.hypot(x - c, y - c) < c + .4; im[m] = (244, 252, 255, 255); im[c, c] = (160, 214, 250, 255); return im
def kiru(f, n=132):
    """太刀の弧。右むき、半径 60"""
    im = blank(n, n); x, y = grid(n, n); c = n / 2; d = np.hypot(x - c, y - c); a = np.arctan2(y - c, x - c); R0 = 58; t0, t1 = ((-1.3, .1), (-1.3, 1.25), (-.3, 1.35))[f]; q = (a - t0) / (t1 - t0); w = 15 * np.sin(np.clip(q, 0, 1) * math.pi) ** .8 * (1, 1, .6)[f]; m = (q > 0) & (q < 1) & (d < R0) & (d > R0 - w); shade(im, m, np.clip((d - R0 + w) / np.maximum(w, 1), .05, .99), MUR, .3); return im
def dan(k):
    n = (13, 15, 17, 13)[k]; im = blank(n, n); x, y = grid(n, n); c = n / 2; d = np.hypot(x - c, y - c)
    if k == 2: m = poly(n, n, [(1, 8.5), (8, 4), (16, 8.5), (8, 13)]); shade(im, m, np.clip(.95 - .09 * np.abs(y - 8.5), .1, .99), R('#1c3a7c #4a8ce0 #a8dcff #f0fcff'), .2); paint(im, m & (np.abs(y - 8.5) < .7), '#1c3a7c'); return outline(im, '#08102c')
    r = c - 1.5; m = d < r; shade(im, m, np.clip(1.02 - d / r * .85, .03, .99), (R('#123a8c #2a78dc #7cc8ff #f0fcff'), R('#1450b0 #3aa0f8 #a8e8ff #ffffff'), None, R('#05040f #10183a #2c5cb0 #a8e0ff'))[k], .2); return outline(im, '#08102c')
def yubi():
    """指の輪（スマホの、動かす所）"""
    n = 76; im = blank(n, n); x, y = grid(n, n); d = np.hypot(x - 38, y - 38); im[d < 36] = (246, 240, 255, 26); q = np.abs(d - 35) < 1.1; im[q] = (246, 240, 255, 150); return im
def maru(n, P, c2='#f6d468'):
    im = blank(n, n); x, y = grid(n, n); d = np.hypot(x - n / 2, y - n / 2); r = n / 2 - 1; paint(im, d < r + .6, LN); paint(im, d < r - .6, c2); shade(im, d < r - 2, np.clip(.75 - .5 * y / n, .05, .95), P, .4); return im


def mon(i):
    """歌のしるし 24×24"""
    P = (R('#5a1c48 #8a3468 #b85a8c'), R('#5a1018 #8c2420 #b8442c'), R('#3a2c10 #6a5020 #9a7a34'), R('#14345c #24588c #3c80b4'), R('#5a2c0c #8a4c18 #b87028'), R('#0c2c6c #1c50a0 #3478c8'), R('#0c443c #1c6c5c #34947c'), R('#34105c #542088 #7a3cb4'))[i]; im = maru(24, P); z = blank(24, 24); x, y = grid(24, 24)
    if i == 0:
        for j in range(5): a = -math.pi / 2 + j * 2 * math.pi / 5; u = (x - 12) * math.cos(a) + (y - 12.3) * math.sin(a); s = -(x - 12) * math.sin(a) + (y - 12.3) * math.cos(a); m = ((u - 4.6) / 3.5) ** 2 + (s / 2.5) ** 2 < 1; m &= ~((u > 7) & (np.abs(s) < .8)); shade(z, m, np.clip(.4 + .08 * u, .2, .98), SAK[1:], .2)
        paint(z, np.hypot(x - 12, y - 12.3) < 1.4, '#f6d468')
    elif i == 1: over(z, momiji(0, 17), 4, 3)
    elif i == 2: over(z, mika(16, KON), 4, 4)
    elif i == 3: q = blank(15, 15); xx, yy = np.mgrid[0:15, 0:15]; m = (xx == 7) | (yy == 7) | (np.abs(xx - 7) == np.abs(yy - 7)); m |= ((np.abs(xx - 7) + np.abs(yy - 7)) == 5) & ((xx == 7) | (yy == 7) | True) & (np.minimum(np.abs(xx - 7), np.abs(yy - 7)) == 1); m &= np.hypot(xx - 7, yy - 7) < 7.4; q[m] = (240, 250, 255, 255); over(z, q, 5, 5)
    elif i == 4:
        for s in (-1, 1):
            for p in ([(12 + s * 1.5, 19, 1.3), (12 + s * 5, 12, 1.1), (12 + s * 7, 5, .7)], [(12 + s * 4.6, 13, .9), (12 + s * 1.8, 6, .6)], [(12 + s * 6, 10, .8), (12 + s * 9, 9, .6)]): q, _, _ = stroke(24, 24, p, 8); paint(z, q < 1, '#ffe0a0')
    elif i == 5:
        for s in (-1, 1): q, _, _ = stroke(24, 24, [(12, 4, 1.2), (12 + s * 5.4, 9, 1.5), (12 + s * 5, 14, 1.5), (12, 20, 1.1)], 8); paint(z, q < 1, '#c8ecff')
        paint(z, ((x - 12) / 2) ** 2 + ((y - 11.5) / 2.8) ** 2 < 1, '#ffffff')
    elif i == 6: a = np.arctan2(y - 12, x - 12); d = np.hypot(x - 12, y - 12); k = np.sin(a * 1 - d * .95); paint(z, (k > .25) & (d < 8.2), '#c8ffe8'); paint(z, d < 1.3, '#ffffff')
    else:
        q, _, _ = stroke(24, 24, [(4, 15, 1), (9, 8, 1), (13, 15, 1), (19, 8, 1)], 10); paint(z, q < 1, '#f0d4ff')
        for a, b in ((5, 14), (9, 9), (13, 14), (18, 9)): paint(z, np.hypot(x - a, y - b) < 2, '#ffffff')
    over(im, outline(z, LN), 0, 0); return im
def mon_gi(ch): im = maru(24, R('#2a2048 #43356c #5e4c90')); g, a = glyph('shippori-mincho-b1', ch, 14, bold=.35); ys, xs = np.where(g); g = g[ys.min():ys.max() + 1, xs.min():xs.max() + 1]; z = np.zeros((24, 24), bool); oy, ox = 12 - g.shape[0] // 2, 12 - g.shape[1] // 2; z[oy:oy + g.shape[0], ox:ox + g.shape[1]] = g; paint(im, dil(z), LN); paint(im, z, '#fffbe2'); return im
def fuda(k):
    """強化の札。0 和紙、1 えらんでいる、2 奥義。9 つに分けてのばす（ふち 14）"""
    n = 44; im = blank(n, n); x, y = grid(n, n); e = np.minimum(np.minimum(x, n - x), np.minimum(y, n - y)); cx, cy = np.minimum(x, n - x), np.minimum(y, n - y); m = ~((cx + cy) < 5); r = np.minimum(e, (cx + cy - 5) * .72); C = (('#3c2c5e', '#b9a6d8', '#efe6f4', '#e6dbee'), ('#7c4c10', '#f6d468', '#fff8ec', '#f8ecd8'), ('#4a0c40', '#ff9ad0', '#fff0f8', '#fbdcec'))[k]; paint(im, m, LN); paint(im, m & (r > 1), C[0]); paint(im, m & (r > 2), C[1]); paint(im, m & (r > 3.4), C[0]); p = m & (r > 4.4); paint(im, p, C[2]); q = noise(n, n, 3, 2, 5); paint(im, p & (q > .74), C[3]); return im


def sude(pkg, s, size, bold=.6):
    """筆の句、縦書き。白い字に、紺のふち（色は Unity の側でかける）"""
    g = []
    for c in s:
        a, adv = glyph(pkg, c, size, bold=bold, th=.42); ys, xs = np.where(a); g.append(a[:, size // 2 - 3: size // 2 + size + 3])
    y0 = [7 + i * size - size // 2 - 2 for i in range(len(s))]; iki = [np.where(a.any(1))[0] for a in g]; H = size * len(s) + 14; W = size + 14
    e = max(0, 3 - min(y + q[0] for y, q in zip(y0, iki)), max(y + q[-1] for y, q in zip(y0, iki)) + 4 - H); H += e * 2; m = np.zeros((H, W), bool)      # 筆の足がはみ出す字は、上下を同じだけ広げる（まん中は動かない）
    if e: print('広げた', s, size, e)
    for y, a, q in zip(y0, g, iki): m[y + e + q[0]:y + e + q[-1] + 1, 4:4 + a.shape[1]] |= a[q[0]:q[-1] + 1]
    im = blank(W, H); o = dil(dil(m, 1, True), 1); paint(im, o, '#140a2c', 225); im[m] = (255, 255, 255, 255); return im


def daiji():
    """題字「月待ちの歌」。月の字は、青から金へ。うしろに細い月"""
    W, H = 360, 118; im = blank(W, H); x, y = grid(W, H); c = (56, 52); m = (np.hypot(x - c[0], y - c[1]) < 49) & (np.hypot(x - c[0] - 16, y - c[1] + 7) > 45); shade(im, m, np.clip(.9 - .006 * y, .1, .98), R('#2a4a90 #4a8cdc #8cccfc #e0f6ff'), .5); AOK = R('#3a6cc0 #64a8ec #a4dcfc #e8f8ff #ffffff #ffffff'); KIN = R('#7c4c10 #b47c1e #e2ac38 #f6d468 #ffeca4 #fffbe2'); parts = [('月', 78, 18, 0, AOK), ('待', 62, 102, 14, KIN), ('ち', 48, 166, 28, KIN), ('の', 42, 214, 33, KIN), ('歌', 76, 262, 2, KIN)]
    for ch, sz, X, Y_, P in parts:
        g, a = glyph('yuji-boku', ch, sz, bold=1.3); ys, xs = np.where(g); g = g[ys.min():ys.max() + 1, xs.min():xs.max() + 1]; m = np.zeros((H, W), bool); y0 = 92 - g.shape[0] + (4 if ch in '月歌' else 0); m[y0:y0 + g.shape[0], X + 5:X + 5 + g.shape[1]] = g; v = np.clip(1 - (y - y0) / g.shape[0], 0, .99); over(im, kazari(m, P, rim='#2a1456', v0=v, shadow=(2, 4), dit=.5), 0, 0)
    b = blank(W, H); q, s, t = stroke(W, H, [(40, 104, 1), (150, 107, 2.2), (344, 101, .8)], 30); shade(b, q < 1, np.clip(.6 - .4 * s, .02, .98), MUR, .2); over(im, outline(b, LN), 0, 0); return im


def buhin():
    for k in range(5): add(f'kira{k}', kira(k), 7, 7); add(f'kemuri{k}', kemuri(k), 11, 11)
    for k in range(6): add(f'wa{k}', wa(k), 32, 32)
    for k in range(4): add(f'ha{k}', petal(k), 5, 5); mid(f'momi{k}', momiji(k * 22.5 * 1.3)); add(f'dan{k}', *(lambda q: (q, q.shape[1] / 2, q.shape[0] / 2))(dan(k)), False)
    for r in (8, 16, 32, 64): add(f'hikari{r}', hikari(r), r, r, False)
    t = blank(4, 4); t[...] = 255; add('ten', t, 0, 0, False)
    for k in ('kaiwa', 'ban', 'osu', 'osu2'): add('mado_' + k, mado(k), 0, 0, False)
    for k in range(3): add(f'fuda{k}', fuda(k), 0, 0, False)
    add('nafuda_k', nafuda(P=R('#2a1456 #43247c #6438a4 #8c5ccc #b48ae8 #d8bcfc #f4ecff')), 0, 0, False); add('nafuda_t', nafuda(P=R('#4a1020 #7c1c30 #ac3444 #d85c5c #f48c7c #ffc0a8 #fff0e4')), 0, 0, False); add('hana1', petal(0), 5, 5)
    for o in (0, 1): add(f'hosi{o}', hosi(o), 12, 12); add(f'hosis{o}', hosi(o, 13), 6, 6)
    for k in ('pause', 'next'): add('ic_' + k, icon(k), 6, 6, False)
    for k in ('hidari', 'sita', 'migi', 'ue', 'W', 'A', 'S', 'D', 'E', 'X'): add('key_' + k, key(k), 8, 8, False)
    sp = blank(50, 17); k0 = key('E'); sp[:, :8] = k0[:, :8]; sp[:, 42:] = k0[:, 9:]; sp[:, 8:42] = k0[:, 3:4]; add('key_sp', sp, 25, 8, False)
    for nm, sz, rp, pk, rm in (('dN', 15, R('#b8a8d8 #e4d8f4 #ffffff'), 'jersey-15', None), ('dG', 20, TUR, 'jersey-20', None), ('dR', 15, R('#c83a52 #ff7a7a #ffd4c4'), 'jersey-15', None)):
        for c, (im, a) in suuji(sz, rp, pk, rm, '0123456789+-×/%:').items(): S[f'{nm}{ord(c)}'] = (im, 3, 0); ADV.append((nm, ord(c), a))
    for i in range(8): mid(f'mon{i}', mon(i))
    for i, c in enumerate('枕掛係序止縁余'): mid(f'gi{i}', mon_gi(c))
    mid('mika', mika(26, KON)); mid('mikaA', mika(24, R('#1450b0 #3aa0f8 #a8e8ff #ffffff'))); mid('mangetu', mika(44, KON, True)); mid('simo', simo()); mid('yuki', yukiha()); mid('yuki1', yukiha(5))
    for f in range(3): mid(f'kiru{f}', kiru(f))
    mid('yubi', yubi()); im = blank(30, 30); x, y = grid(30, 30); im[np.hypot(x - 15, y - 15) < 14] = (246, 240, 255, 90); mid('yubi2', im); mid('bt', maru(50, R('#1a1034 #2c1e54 #43347a'), '#a98ace')); mid('btR', maru(50, R('#2c0c50 #58208c #8c44cc'), '#f6d468'))
    for i, c in enumerate('いろはにほへとちりぬるをわかよたれそつねならむうゐのおくやまけふこえてあさきゆめみしゑひもせすん'):      # 言の葉。いろは四十八文字
        g, a = glyph('kaisei-decol', c, 12, bold=.3); ys, xs = np.where(g); g = g[ys.min():ys.max() + 1, xs.min():xs.max() + 1]; z = np.zeros((g.shape[0] + 4, g.shape[1] + 4), bool); z[2:-2, 2:-2] = g; im = blank(z.shape[1], z.shape[0]); paint(im, dil(z, 1, True), '#4a2408'); shade(im, z, np.clip(1 - np.arange(z.shape[0])[:, None] / z.shape[0] * np.ones(z.shape), .1, .95), KON[2:], .2); mid(f'kt{i}', im)
    d = blank(13, 26); x, y = grid(13, 26); paint(d, (np.abs(x - 6.5) < .8) & (y > 4) & (y < 25), '#c49060')
    for j, c in enumerate(('#f8a8c0', '#fff8ec', '#9cc86c')): m = np.hypot(x - 6.5, y - 5 - j * 6) < 3.6; paint(d, m, c); paint(d, np.hypot(x - 5.3, y - 4 - j * 6) < 1, '#ffffff')
    mid('dango', outline(pad(d, 1, 1, 1, 1), '#3a1c14')); s = blank(18, 20); x, y = grid(18, 20); m = np.hypot(x - 9, y - 11) < 7; shade(s, m, np.clip(1 - .05 * y - .03 * x, .05, .98), KON, .3); paint(s, m & (np.abs(y - 12) < .8), '#7c4c10'); paint(s, m & (np.abs(x - 9) < 1) & (y > 13), '#3a1c08'); paint(s, (np.hypot(x - 9, y - 3.4) < 2.2) & (np.hypot(x - 9, y - 3.4) > .9), '#e65a60'); mid('suzu', outline(s, '#3a1c08'))
    u = [l for l in re.findall(r'U\("\w+".*', open(CS + 'Rules/Uta.cs', encoding='utf8').read())]
    for i, l in enumerate(u):
        q = re.findall(r'"([^"]*)"', l); print(q[0], q[3])
        for j, w in enumerate(q[3].split(' ')): mid(f'ku{i}_{j}', sude('yuji-syuku', w, 30))
    T = re.findall(r'TUKUYOMI = \{(.*?)\}', open(CS + 'Rules/Uta.cs', encoding='utf8').read())[0]
    for j, w in enumerate(re.findall(r'"([^"]*)"', T)): mid(f'ty{j}', sude('yuji-syuku', w, 24 if j < 8 else 34))
    for i, w in enumerate(('宵', '夜半', '暁', '終わりなき夜')): mid(f'maku{i}', sude('yuji-boku', w, 62 if i < 3 else 46, .9))
    for i, w in enumerate(('影入道', '折鶴', '水鏡の影', '錦秋', '花嵐', '雪月', '逢瀬')): mid(f'na{i}', sude('yuji-boku', w, 40, .8))
    for n, s, rp, wv in (('kati', 'しのぎきる', TUR, 1), ('make', '歌、尽きる', TTR, 0)): m, _ = word('yuji-boku', s, 46, 2, bold=1); im = kazari(m, rp, rim='#2a1456'); mid('k_' + n, im)
    im = daiji(); add('daiji', im, im.shape[1] / 2, 0, False); kao()


def haikei():
    a = kei.suna(); add('suna', a[:1060], 0, 0, False, A); add('umi', kei.umi(), 0, 0, False, A)
    for f in range(8): add(f'awa{f}', kei.awa(f), 0, 9, False, A)
    add('fune', kei.fune(), 66, 60, True, A); mid('tuki', kei.tuki(), A); add('hama', kei.hama(), 0, 0, False, A); add('misaki', kei.misaki(), 0, 59, False, A)
    im = blank(34, 11); x, y = grid(34, 11); m = ((x - 17) / 16) ** 2 + ((y - 5.5) / 5) ** 2 < 1; im[m] = (8, 5, 22, 120); mid('kage', im, A)


def moji():
    t = ''.join(open(p, encoding='utf8').read() for p in glob.glob(CS + '**/*.cs', recursive=True)); ch = sorted(set(re.sub(r'[\x00-\x1f]', '', t)) | set(chr(c) for c in range(32, 127)) | set('　、。……！？「」―～0123456789×')); G = []
    for key_, path, size in ((16, _E + '/ji/_fontpkg-dot-gothic16/package/DotGothic16-Regular.ttf', 16), (12, _E + '/ji/fp12jp.ttf', 12)):
        f0 = ImageFont.truetype(path, size); fl = ImageFont.truetype(_E + '/ji/fp12latin.ttf', 12)
        for c in ch:
            f = fl if size == 12 and ord(c) < 127 else f0
            im = Image.new('1', (size * 2, size * 2)); d = ImageDraw.Draw(im); d.fontmode = '1'; d.text((4, 4), c, font=f, fill=1)
            if size == 12 and c == '…': [d.rectangle((x, 10, x + 1, 11), fill=1) for x in (5, 9, 13)]      # この字体に無い字は、点で描く
            if size == 12 and c == '×': d.line((6, 7, 12, 13), fill=1); d.line((12, 7, 6, 13), fill=1)
            m = np.asarray(im); a = int(round(f.getlength(c)))
            if not m.any(): G.append((key_, ord(c), None, 0, 0, a)); continue
            ys, xs = np.where(m); b = m[ys.min():ys.max() + 1, xs.min():xs.max() + 1]; g = blank(b.shape[1], b.shape[0]); g[b] = 255; G.append((key_, ord(c), g, int(xs.min()) - 4, int(ys.min()) - 4, a))
    print('字', len(ch)); return G


def narabe(items, W=2048, H=2048):
    items = sorted(items, key=lambda t: (-t[1].shape[0], -t[1].shape[1])); x = y = 1; row = 0; pos = {}; pg = blank(W, H); aki = []
    for n, im in items:
        h, w = im.shape[:2]; ok = False
        for i, (ax, ay, aw, ah) in enumerate(aki):      # 大きい絵の右のあきに、小さい絵を入れる
            if w + 1 <= aw and h + 1 <= ah: pg[ay:ay + h, ax:ax + w] = im; pos[n] = (ax, ay, w, h); aki[i] = (ax + w + 1, ay, aw - w - 1, h + 1); aki.append((ax, ay + h + 1, aw, ah - h - 1)); ok = True; break
        if ok: continue
        if x + w + 1 > W:
            if row > 200 and W - x > 40: aki.append((x, y, W - x, row))
            x = 1; y += row + 1; row = 0
        if y + h + 1 > H: raise SystemExit(f'入りきらない {n} {y}')
        pg[y:y + h, x:x + w] = im; pos[n] = (x, y, w, h); x += w + 1; row = max(row, h)
    h = (y + row + 1 + 3) // 4 * 4; print('たな', h, '/', H); return pg[:h].copy(), pos


if __name__ == '__main__':
    cache = _E + '/tmp/waka_e.pkl'; src = max(os.path.getmtime(p) for p in glob.glob('*.py') + [CS + 'Rules/Uta.cs'])
    if os.path.exists(cache) and os.path.getmtime(cache) > src: S, A, B, ADV = pickle.load(open(cache, 'rb'))
    else: buhin(); haikei(); hitobito(); pickle.dump((S, A, B, ADV), open(cache, 'wb'))
    G = moji(); L = []; KAMI = []
    for i, d in enumerate((S, A, B)):
        p, q = narabe([(n, v[0]) for n, v in d.items()] + ([(('G', k, c), g) for k, c, g, *_ in G if g is not None] if i == 0 else [])); KAMI.append(p)
        for n, (im, ax, ay) in d.items(): L.append(f'S {n} {i} {q[n][0]} {q[n][1]} {q[n][2]} {q[n][3]} {ax:g} {ay:g}')
        if i == 0:
            for k, c, g, ox, oy, a in G: x, y, w, h = q[('G', k, c)] if g is not None else (0, 0, 0, 0); L.append(f'G {k} {c} {x} {y} {w} {h} {ox} {oy} {a}')
    for n, c, a in ADV: L.append(f'D {n} {c} {a}')
    os.makedirs(_E + '/tmp', exist_ok=True)
    for i, p in enumerate(KAMI): L.append(f'P {i} {p.shape[1]} {p.shape[0]}'); p.tofile(_E + f_E + '/tmp/e{i}.rgba')
    os.makedirs(OUT, exist_ok=True); open(OUT + 'e.txt', 'w', encoding='utf8').write('\n'.join(L) + '\n')
    if '-k' not in sys.argv:
        for i, p in enumerate(KAMI): Image.fromarray(p, 'RGBA').save(f'{OUT}e{i}.bytes', format='PNG', optimize='-f' not in sys.argv); print(i, os.path.getsize(f'{OUT}e{i}.bytes'))

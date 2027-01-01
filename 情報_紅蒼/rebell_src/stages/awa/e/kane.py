# -*- coding: utf-8 -*-
"""あとから足した部品（全12面の版）：封じ具、巻き取り機、泥つぼ、潮のしるし、シオマネキ、トビハゼ、紅の顔"""
import os as _o; _E = _o.path.dirname(_o.path.abspath(__file__)); _R = _o.path.normpath(_E + '/../../..')      # ここ（元の絵 src/・字体 ji/・途中の物 e/ は、手元だけ）と rebell_src
from tokka import *
from fune import TETU, NEON
import kao, glob
from PIL import Image


def fuujigu():
    """封じ具：帝国の、八角の鉄の錠。28×28"""
    n = 28; im = blank(n, n); x, y = grid(n, n); dx, dy = x - 14, y - 14; o = np.maximum(np.maximum(np.abs(dx), np.abs(dy)), (np.abs(dx) + np.abs(dy)) * .74); r = np.hypot(dx, dy); m = o < 13.4
    paint(im, o < 14, LINE); li = (-dx * .5 - dy * .85) / 14; shade(im, o < 13, np.clip(.50 + .46 * li, .08, .93), TETU, .3); k = (o < 13) & (o > 11.8); shade(im, k, np.clip(.66 + .5 * li, .1, .97), TETU); paint(im, (o < 10.6) & (o > 9.8), TETU[1]); shade(im, o < 9.8, np.clip(.36 - .34 * li, .06, .8), TETU, .3)
    for a, b in ((-1, -1), (1, -1), (-1, 1), (1, 1)): d = np.hypot(dx - a * 8.2, dy - b * 8.2); paint(im, d < 2.2, LINE); paint(im, d < 1.5, TETU[8]); paint(im, np.hypot(dx - a * 8.2 + .5, dy - b * 8.2 + .5) < .7, '#ffffff')
    for a in (-1, 1): q = (np.abs(dx - a * 9.2) < 3.2) & (np.abs(dy) < 1.6); paint(im, q, LINE); paint(im, (np.abs(dx - a * 9.2) < 2.6) & (np.abs(dy) < .9), KIN[4])
    paint(im, r < 6.6, LINE); shade(im, r < 5.8, np.clip(.60 + .5 * li * 1.4, .05, .95), NEON, .3); paint(im, r < 2.6, NEON[5]); paint(im, np.hypot(dx + 2, dy + 2.4) < 1.3, '#ffffff'); paint(im, (np.abs(dy) < .7) & (r < 5.4), NEON[1]); return im


def fuuji_ko(k):
    """落ちる時：はずれた錠が回る。4 こま"""
    a = fuujigu(); n = a.shape[0]; i = Image.fromarray(a, 'RGBA').resize((n * 4, n * 4), 0).rotate(-k * 11.25, resample=0, center=(n * 2, n * 2)).resize((n, n), 0); b = np.array(i); b[..., 3] = np.where(b[..., 3] > 127, 255, 0); return b


def kikai():
    """巻き取り機。台の上に すえつけられた、鉄のからだ。372×56。まん中に、目（レンズ）の穴"""
    w, h = 372, 56; im = blank(w, h); x, y = grid(w, h); cx = w / 2
    # うしろの管
    for a, b in ((40, 1), (62, 1), (w - 40, -1), (w - 62, -1)): d, s, t = stroke(w, h, [(a, 30, 4), (a + b * 6, 10, 4), (a + b * 26, 5, 4), (a + b * 46, 12, 4)], 12); m = d <= 1; paint(im, dil(m) & ~m, LINE); shade(im, m, np.clip(.40 - .34 * s + .10 * np.sin(t * 50), .05, .9), TETU, .3)
    body = poly(w, h, [(6, 24), (14, 16), (w - 14, 16), (w - 6, 24), (w - 6, 50), (6, 50)]); v = .62 - .016 * (y - 16) + .04 * np.sin(x * .9) * 0 + .05 * (noise(w, h, 30, 4, 3) - .5); shade(im, body, np.clip(v, .08, .9), TETU, .35); paint(im, dil(body) & ~body, LINE); e = body & ~np.roll(body, 1, 0); paint(im, e, TETU[9]); paint(im, body & (np.abs(y - 26) < .6), TETU[2]); paint(im, body & (np.abs(y - 27) < .6), TETU[7])
    # のぞき窓：中で回る、糸の棒
    for a in (52, 108, w - 108, w - 52):
        q = (np.abs(x - a) < 22) & (y > 29) & (y < 43); paint(im, (np.abs(x - a) < 23.4) & (y > 27.6) & (y < 44.4), LINE); shade(im, q, np.clip(.30 - .06 * np.abs(y - 36) + .10 * (x.astype(int) % 3 == 0), .02, .6), TETU, .3); paint(im, q & (y < 30.4), TETU[0])
    # くちびる：泡のでてくる口。ゴムの幕
    q = (x > 10) & (x < w - 10) & (y > 44) & (y < 54); shade(im, q, np.clip(.30 - .03 * (y - 44) + .10 * ((x // 9) % 2), .02, .6), TETU, .2); paint(im, q & (x.astype(int) % 9 == 0), LINE); paint(im, (x > 9) & (x < w - 9) & (np.abs(y - 44) < 1), KIN[3]); k = (x > 9) & (x < w - 9) & (np.abs(y - 44) < 1) & (((x + y) // 7) % 2 < 1); paint(im, k, TETU[1]); paint(im, (x > 9) & (x < w - 9) & (y > 53) & (y < 55), LINE)
    for X in range(16, w - 10, 28): d = np.hypot(x - X, y - 21); paint(im, d < 2.2, LINE); paint(im, d < 1.5, TETU[8])
    # 目の台
    d = np.hypot(x - cx, (y - 28) * 1.0); paint(im, d < 25.2, LINE); li = (-(x - cx) * .5 - (y - 28) * .85) / 25; shade(im, d < 24.2, np.clip(.50 + .45 * li, .06, .95), TETU, .3); paint(im, (d < 19.6) & (d > 18.6), TETU[1])
    for k in range(8): t = k * math.pi / 4 + .39; paint(im, np.hypot(x - cx - math.cos(t) * 21.6, y - 28 - math.sin(t) * 21.6) < 1.3, TETU[9])
    paint(im, d < 17.4, LINE); return im


def kikai_me(k):
    """目。0 = 消えかけ、1 = ついている、2 = 見ている、3 = さかさに回っている（やさしい色）。35×35"""
    n = 35; im = blank(n, n); x, y = grid(n, n); dx, dy = x - 17.5, y - 17.5; r = np.hypot(dx, dy); li = (-dx * .5 - dy * .85) / 17; P = (R('#120a1e #1e1230 #2e1a40 #40264e #5a3a62'), NEON, R('#2b0410 #5c0a1a #a01226 #e03038 #ff7a50 #ffc87c #fff6d8'), R('#0a2030 #124848 #1f7a5c #4cb86a #a4e27c #e4ffb8 #ffffff'))[k]; paint(im, r < 16.8, LINE); shade(im, r < 15.8, np.clip(.34 + .22 * li + .30 * np.clip(1 - r / 12, 0, 1), .04, .97), P, .4)
    for q in (13.2, 9.4): paint(im, np.abs(r - q) < .55, P[max(0, 1 - (k == 0))])
    if k: a = np.arctan2(dy, dx); paint(im, (np.abs(r - 11.4) < 1) & (np.cos(a * 6) > .3), P[4]); paint(im, r < (4.6 if k == 1 else 3.4), P[5]); paint(im, r < 2.2, P[-1])
    if k == 2: paint(im, (np.abs(dx) < 1.2) & (r < 9), P[0]); paint(im, (np.abs(dx) < .6) & (r < 8), P[5])
    paint(im, np.hypot((dx + 6) * .9, (dy + 8) * 1.7) < 3.6, '#ffffff', 150 if k else 60); return im


def tubo(s=1.):
    """泥つぼ。田の泥が入っている。34×30"""
    w, h = 34, 30; im = blank(w, h); x, y = grid(w, h); t = (y - 7) / 21; half = 13.4 * (.70 + .40 * np.sin(np.clip(t, 0, 1) * math.pi * .94 + .12)); m = (t >= 0) & (t < 1) & (np.abs(x - 17) < half); P = R('#140c1e #2a1826 #47282e #6b3c36 #945740 #bf7d52 #e8b077'); u = (x - 17) / np.maximum(half, 1); shade(im, m, np.clip(.62 - .50 * np.abs(u + .35) ** 1.3 + .12 * (noise(w, h, 5, 2, 3) - .5) - .22 * t, .04, .97), P, .4); paint(im, dil(m) & ~m, LINE); d = ((x - 17) / 11.4) ** 2 + ((y - 7.4) / 4.2) ** 2; paint(im, d < 1.3, LINE); shade(im, d < 1.05, np.clip(.8 - .4 * u, 0, 1), P); q = ((x - 17) / 9.6) ** 2 + ((y - 7.6) / 3) ** 2; shade(im, q < 1, np.clip(.34 - .05 * (x - 12), .05, .9), R('#07060f #14122a #262348 #4b4776 #a7a3d0 #ffffff'), .3)
    dd, sd, tt = stroke(w, h, [(22, 14, 2), (23, 18, 1.7), (22.5, 21, 2.1)], 8); paint(im, dd <= 1, '#14122a'); dd, sd, tt = stroke(w, h, [(12, 10, 1.6), (11.4, 13, 1.2), (11.6, 15, 1.6)], 8); paint(im, dd <= 1, '#14122a'); return im


def yajiri():
    """潮の向きのしるし（右むき）。11×13"""
    im = blank(11, 13); x, y = grid(11, 13); m = (np.abs(x - 7.6 + np.abs(y - 6.5) * .9) < 2.0); paint(im, m, '#ffffff'); return im


def shiomaneki(k):
    """シオマネキ。大きな片方のはさみを、ふり上げる。4 こま。26×20"""
    w, h = 26, 20; im = blank(w, h); x, y = grid(w, h); P = R('#1a0a1e #3f1430 #7a2434 #b8443a #ea7a48 #ffbe78'); C = R('#2a1230 #7a2f1e #d06a24 #ffa648 #ffe2a0 #ffffff')
    for i, a in enumerate((-1, -1, -1, 1, 1, 1)): q = i % 3; d, s, t = stroke(w, h, [(13 + a * 3, 14, .8), (13 + a * (6 + q * .9), 12.4 + q, .7), (13 + a * (8 + q * .6), 17.6 + (q == 1) * .5, .5)], 8); paint(im, d <= 1, P[2 + q % 2])
    m = ((x - 13) / 6.2) ** 2 + ((y - 13.4) / 3.6) ** 2 < 1; shade(im, m, np.clip(.72 - .13 * (y - 12) - .02 * (x - 13), .05, .95), P, .2)
    for a in (-1.6, 1.8): paint(im, (np.abs(x - 13 - a) < .6) & (y > 7) & (y < 11), P[3]); paint(im, np.hypot(x - 13 - a, y - 7) < 1.1, '#ffffff'); paint(im, np.hypot(x - 13 - a, y - 7) < .6, LINE)
    up = (0, 3.5, 7, 3.5)[k]; ax, ay = 20.5 - up * .25, 12.6 - up; d, s, t = stroke(w, h, [(17, 13, 1.2), (20, 14 - up * .4, 1.2), (ax, ay, 1.4)], 8); paint(im, d <= 1, P[3]); m = ((x - ax - .6) / 4.2) ** 2 + ((y - ay + 1.2) / 2.7) ** 2 < 1; cut = (np.abs(y - ay + 1.6) < .7) & (x > ax + .6); shade(im, m & ~cut, np.clip(.84 - .14 * (y - ay + 1), .1, .98), C, .2); d, s, t = stroke(w, h, [(9, 13.4, .9), (7, 14.6, .8), (8.6, 15.8, .7)], 6); paint(im, d <= 1, P[4]); return outline(im, LINE)


def tobihaze(k):
    """トビハゼ。どろの上を、はねる魚。0 すわる、1 ふみきる、2 とぶ、3 まばたき。右向き 30×16"""
    w, h = 30, 16; im = blank(w, h); x, y = grid(w, h); P = R('#0c0c1e #22243a #3c4048 #62685c #8d9276 #bdbf94 #e8e6be'); b = {0: 0, 1: -1, 2: -3, 3: 0}[k]; tail = {0: 12.6, 1: 11, 2: 13.4, 3: 12.6}[k] + b
    d, s, t = stroke(w, h, [(3, tail, 1.1), (9, 12 + b, 1.9), (16, 10.6 + b, 2.9), (22, 9.4 + b, 3.2)], 12); m = d <= 1; m |= np.hypot((x - 22.4) / 4, (y - 9.2 - b) / 3.4) < 1; shade(im, m, np.clip(.60 - .08 * (y - 10 - b) + .30 * (noise(w, h, 2.4, 1.8, 4) - .5), .05, .95), P, .3); f = poly(w, h, [(1, tail - 3), (5, tail), (1, tail + 2.6)]); paint(im, f, P[3]); f = poly(w, h, [(11, 9.6 + b), (13, 4.4 + b), (18, 7.8 + b)]); paint(im, f, P[4]); paint(im, f & (y < 6.6 + b), '#ff9a5c'); f = poly(w, h, [(17, 12 + b), (14, 15.4 + b * .3), (20, 14.6 + b * .4)]); paint(im, f, P[5])
    for a in (22, 25): q = np.hypot(x - a, y - 5.6 - b); paint(im, q < 2.1, P[4]); paint(im, q < 1.3, LINE if k != 3 else P[3]); im[int(5 + b), int(a), :3] = (255, 255, 255) if k != 3 else P[5]
    return outline(im, LINE)


def beni_kao(N=96):
    """紅の顔（ゲームの中の、笑った顔の絵。台詞の大きさにそろえるだけ）"""
    f = glob.glob(_E + '/e/spr/05_assets_face_k_smile_*.png'); src = kao.SRC + 'beni_smile.png'
    if not os.path.exists(src): Image.open(f[0]).convert('RGB').save(src)
    a = np.asarray(Image.open(src).convert('RGB')); H, W = a.shape[:2]; s, m = kao.small(a, np.ones((H, W), bool), (26, 0, H), N); q = s.reshape(-1, 3); r = np.random.RandomState(2); C = kao.kmeans(kao.lab(q[r.choice(len(q), 6000, False)]), 60); j = ((kao.lab(q)[:, None] - C[None]) ** 2).sum(2).argmin(1); p = np.array([q[j == t].mean(0) if (j == t).any() else [0, 0, 0] for t in range(60)]); o = blank(N, N); o[..., :3] = np.round(p[j]).reshape(N, N, 3); o[..., 3] = 255; return o


import os
if __name__ == '__main__':
    W = blank(400, 250); W[...] = (48, 44, 92, 255); over(W, fuujigu(), 4, 4); [over(W, fuuji_ko(k), 36 + k * 32, 4) for k in range(4)]; over(W, kikai(), 4, 40); [over(W, kikai_me(k), 4 + k * 40, 104) for k in range(4)]; over(W, tubo(), 170, 104); over(W, yajiri(), 210, 110); [over(W, shiomaneki(k), 230 + k * 30, 104) for k in range(4)]; [over(W, tobihaze(k), 230 + k * 34, 130) for k in range(4)]; over(W, beni_kao(), 4, 146); a = kikai(); over(a, kikai_me(1), 186 - 17, 11); over(W, a[:, :290], 104, 160)
    from awa import ball2; over(W, ball2('kuro', False, 0, None, 11.4), 170, 4); over(W, ball2('mura', True, 0, None, 11.4), 200, 4); over(W, ball2('kuro', True, 0, None, 11.4), 230, 4); save(W, _E + '/e/g/kane.png', 4)

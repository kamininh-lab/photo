# -*- coding: utf-8 -*-
"""三ノ宮先生のラジコン 12 台（姿と色ちがい）、役の絵、出口の箱、かご、かさたて、湯けむりの口、登山バイクの組み立て"""
import os as _o; _E = _o.path.dirname(_o.path.abspath(__file__)); _R = _o.path.normpath(_E + '/../../..')      # ここ（元の絵 src/・字体 ji/・途中の物 tmp/ は、手元だけ）と rebell_src
from huda import el, pg, ln, dot, put, xy, n as kami_, MIK, HAI, CHA, MOMO
from px import *
from yuka import KI, AO, AKA, MID, KIN, ASA, TETU, R
from mono import SIRO
K = '#12102a'; SI = R('#6a6484 #a09ab4 #d4cedc #f4eef0 #ffffff'); GOM = R('#14121e #282636 #403e54 #5c5a74'); MIZ = '#37e6ff'
IRO = {'a': AKA[1:6], 'b': AO[1:6], 'c': MID[1:6], 'd': KIN[1:6], 'z': MIK[1:6]}      # 車体の帯の色。z = 12 号
W_, H_ = 24, 22
def tire(im, cx, cy, r, f): el(im, cx, cy, r, r, GOM, .55, .05, .05, K); dot(im, cx, cy, 1.5, '#d8f6ff'); a = f * .8; dot(im, cx + 2.1 * math.cos(a), cy + 2.1 * math.sin(a), .75, MIZ)
def sya(c, f=0, me=1, tire_=True):
    """車体。右向き。足もと = (12, 20)"""
    im = blank(W_, H_); P = IRO[c]; b = 1 if f == 1 else 0
    if c == 'z': ln(im, [(6, 9 + b), (4, 5 + b), (1.6, 6 + b)], .8, '#6a6484', None); dot(im, 1.8, 7 + b, 1.5, '#ff9a84')      # 12 号は、アンテナが まがっている
    else: ln(im, [(6, 9 + b), (4.6, 2.4 + b)], .8, '#6a6484', None); dot(im, 4.5, 2 + b, 1.5, '#ff6a7c')
    pg(im, [(5, 7.6 + b), (16, 6.6 + b), (20.4, 10 + b), (20.4, 15.6 + b), (3.4, 15.6 + b), (3.4, 10 + b)], SI, .74, .02, .05, K); x, y = xy(im); m = im[..., 3] > 0
    q = (x > 4) & (x < 20) & (y > 12 + b) & (y < 15 + b); shade(im, q, np.clip(.8 - .05 * (x - 6), .1, .95), P, .1); paint(im, (x > 4) & (x < 20) & (np.abs(y - 11.5 - b) < .6), MIZ, 190)
    el(im, 16, 10.4 + b, 3.1, 3.1, R('#0c1830 #16305c #2c5c98'), .55, .05, .05, K); dot(im, 16.6, 10 + b, 1.3, MIZ if me else '#46587c'); dot(im, 15, 9 + b, .8, '#ffffff')
    if tire_: tire(im, 6.6, 16.8, 3.9, f); tire(im, 17.2, 16.8, 3.9, f + .6)
    return im
def nat(im, cx, cy, r=3): pg(im, [(cx + r * math.cos(i * math.pi / 3), cy + r * .92 * math.sin(i * math.pi / 3)) for i in range(6)], KIN[1:], .66, .05, .07, K); dot(im, cx, cy, r * .36, K)
def doriru(im, x0, y0, d, f):
    """きり。d = (1,0) か (0,1)"""
    dx, dy = d; L = 7
    pg(im, [(x0 - dy * 3.6, y0 - dx * 3.6), (x0 + dx * L, y0 + dy * L), (x0 + dy * 3.6, y0 + dx * 3.6)], HAI[1:6], .7, .05, .05, K)
    for i in range(2): t = 1.2 + i * 2.4 + f * 1.1; w = 3 * (1 - t / L); ln(im, [(x0 + dx * t - dy * w, y0 + dy * t - dx * w), (x0 + dx * (t + .8) + dy * w, y0 + dy * (t + .8) + dx * w)], .45, '#4c4e68', None)
def sugata(c):
    o = {}
    for f in (0, 1): a = sya(c, f); nat(a, 10, 6.4 + f, 2.7); o[f'w{f}'] = (a, 12, 21)
    a = pad(sya(c, 0), 4, 8, 4, 0); nat(a, 14, 14.4, 2.7); ln(a, [(26, 27), (26, 9)], .8, '#f4eef0', K); el(a, 26, 7, 5.4, 5.4, AO[1:6], .6, .03, .04, K); x, y = xy(a); paint(a, (np.abs(y - 7) < 1.3) & (np.abs(x - 26) < 3.4), '#ffffff'); o['t0'] = (a, 16, 29)
    for f in (0, 1): a = pad(sya(c, f), 0, 0, 0, 8); nat(a, 10, 6.4 + f, 2.7); b = blank(W_, H_ + 8); doriru(b, 12, 20, (0, 1), f); over(b, a, 0, -1); o[f'd{f}'] = (b, 12, 21)
    for f in (0, 1): a = pad(sya(c, f), 0, 0, 9, 0); b = blank(W_ + 9, H_); doriru(b, 20, 13, (1, 0), f); nat(a, 10, 6.4 + f, 2.7); over(b, a, 0, 0); o[f'b{f}'] = (b, 12, 21)
    for f in (0, 1):
        a = pad(sya(c, f), 0, 4, 8, 0)
        for i in range(3): pg(a, [(4, 9.4 - i * 2.4), (17, 9.4 - i * 2.4), (17, 11.4 - i * 2.4), (4, 11.4 - i * 2.4)], KI[3:], .7 - .1 * i, .01, .02, K)
        pg(a, [(19, 21 - f * 3), (30, 21 - f * 3), (30, 23 - f * 3), (19, 23 - f * 3)], KI[3:], .75, .01, .02, K); o[f'h{f}'] = (a, 12, 25)
    for f in (0, 1): a = sya(c, f); nat(a, 10, 6.4 + f, 2.7); q = np.rot90(a, 1).copy(); o[f'n{f}'] = (q, 15, 21)      # 壁は右。車輪が壁につく
    a = sya(c, 0, 0)[::-1].copy(); o['k0'] = (a, 12, 20); return o
def kasa(P=AKA[1:], f=0):
    im = blank(32, 26); x, y = xy(im); ln(im, [(16, 4), (16, 24)], .7, '#8a6a4a', K); m = (((x - 16) / 14.4) ** 2 + ((y - 15) / 11.6) ** 2 < 1) & (y < 14.4 - 1.3 * np.abs(np.sin((x - 1.6) / 28.8 * math.pi * 4))); s = np.floor((x - 1.6) / 7.2).astype(int); put(im, m, P, .80 - .018 * (x - 8) - .03 * (y - 4), .2); paint(im, m & (s % 2 == 1), '#fff4e4'); paint(im, m & (s % 2 == 1) & (x > 20), '#e0c8c4'); dot(im, 16, 2.6, 1.4, '#ffe890'); return im
def kasatate():
    im = blank(26, 30)
    for i, P in enumerate((AKA, AO, KIN)): ln(im, [(8 + i * 5, 6 + i % 2 * 3), (9.5 + i * 3.4, 24)], 1.9, tuple(P[3]), K); ln(im, [(8 + i * 5, 5 + i % 2 * 3), (7.6 + i * 5, 1.6 + i % 2 * 3)], .8, '#c4966c', K)
    pg(im, [(4, 15), (22, 15), (20.5, 29), (5.5, 29)], ASA, .6, .03, .02, K); x, y = xy(im); paint(im, (np.abs(y - 19) < .8) & (x > 5.5) & (x < 20.5), ASA[1]); paint(im, (np.abs(y - 25) < .8) & (x > 6) & (x < 20), ASA[1]); return im
def deguti():
    """出口の箱。ふたの無い、先生の部品箱。ひもで さがっている"""
    im = blank(46, 48)
    for a in (7, 39): ln(im, [(a, 0), (a, 20)], .7, '#c4a070', K)
    pg(im, [(3, 18), (43, 18), (43, 40), (3, 40)], TETU[2:], .6, .008, .02, K); x, y = xy(im); paint(im, (x > 9) & (x < 37) & (y > 24) & (y < 40), '#12102a'); paint(im, (x > 4) & (x < 42) & (y > 19) & (y < 21), TETU[7]); [dot(im, a, 21.6, 1.1, '#ffce48') for a in (7, 39)]
    for s, a in ((-1, 9), (1, 37)): pg(im, [(a, 40), (a + s * 1, 46.5), (a + s * 9, 46.5), (a + s * 2, 40)], TETU[2:], .7, 0, .02, K)
    return im
def kago(k=0):
    """ねじのかご。k = たまり具合 0〜3"""
    im = blank(36, 24); r = np.random.RandomState(3)
    for i in range((0, 4, 8, 13)[k]): nat(im, 7 + (i * 5.3) % 22, 12 - (i // 5) * 3.4, 3)
    pg(im, [(2, 11), (34, 11), (30, 23), (6, 23)], ASA[1:], .58, .01, .02, K); x, y = xy(im); m = (y > 12) & (y < 22) & (x > 5 - (22 - y) * .2) & (x < 31 + (22 - y) * .2); paint(im, m & (((x // 3).astype(int) + (y // 3).astype(int)) % 2 == 0), ASA[2]); pg(im, [(1, 10), (35, 10), (35, 13), (1, 13)], ASA[2:], .7, 0, 0, K); return im
def hata(f=0):
    im = blank(26, 46); ln(im, [(4, 2), (4, 45)], 1., '#f4eef0', K); w = [0, 1.4][f]; pg(im, [(5, 4), (14, 5 + w), (24, 4 - w), (24, 17 - w), (14, 18 + w), (5, 17)], KIN[2:], .74, .008, .02, K); pg(im, [(14 + 5.4 * math.sin(i * math.pi / 5) * (1 if i % 2 == 0 else .45), 11 - 5.4 * math.cos(i * math.pi / 5) * (1 if i % 2 == 0 else .45)) for i in range(10)], AKA[2:5], .6, 0, 0, None); return im
def yugeana():
    im = blank(44, 12); pg(im, [(2, 3), (42, 3), (44, 12), (0, 12)], HAI[:5], .55, .003, .03, K); x, y = xy(im); [paint(im, (np.abs(x - a) < 1.6) & (y > 4.5) & (y < 10), '#12102a') for a in range(7, 40, 6)]; return im
def kemuri(k):
    im = blank(44, 40); r = np.random.RandomState(k + 2); x, y = xy(im); d = np.zeros(x.shape)
    for i in range(7): a, b, c = 22 + (r.rand() - .5) * 20, 20 + (r.rand() - .5) * 16, 7 + 5 * r.rand(); d = np.maximum(d, 1 - ((x - a) ** 2 + (y - b) ** 2) / c ** 2)
    v = np.clip(d, 0, 1) ** .6; m = v > .12; im[m, :3] = 255; im[..., 3] = (np.floor(v * 4 + bay(44, 40) * .9) / 5 * 150 * m).astype(np.uint8); return im
def fue_():
    im = blank(34, 30); pg(im, [(3, 9), (19, 9), (19, 16), (3, 16)], KIN[2:], .7, .01, .03, K); el(im, 21, 16, 8.6, 8.2, KIN[1:], .62, .02, .035, K); dot(im, 21, 16, 3, '#4a2410'); dot(im, 22, 17, 1.7, '#ff7a6a'); dot(im, 14, 9.5, 1.6, '#4a2410')
    for a in ((28, 5, 31, 1), (31, 9, 34, 7), (23, 3, 24, -1)): ln(im, [a[:2], a[2:]], .8, '#ffffff', K)
    return im
def yaku(k):
    """役の札の絵 44×34"""
    im = blank(44, 34); s = sugata('a' if k in ('kudaku', 'horu', 'noboru') else 'b'); x, y = xy(im)
    def oki(n, a, b, f=False): q, ax, ay = s[n]; over(im, q, int(a - (q.shape[1] - ax if f else ax)), int(b - ay), f)
    if k == 'kudaku': [pg(im, [(a, b), (a + 7, b), (a + 7, b + 7), (a, b + 7)], CHA[2:], .6, .02, .03, K) for a, b in ((36, 2), (36, 10), (36, 18), (36, 26))]; [dot(im, a, b, 1.3, '#e8c48c') for a, b in ((31, 8), (33, 27), (29, 5))]; oki('b1', 15, 31)
    if k == 'horu': [pg(im, [(a, 22), (a + w, 22), (a + w, 33), (a, 33)], CHA[2:], .6, .01, .03, K) for a, w in ((1, 11), (32, 11))]; [dot(im, a, b, 1.3, '#e8c48c') for a, b in ((9, 17), (35, 16), (38, 11))]; oki('d0', 22, 24)
    if k == 'noboru': [pg(im, [(33, b), (43, b), (43, b + 8), (33, b + 8)], HAI[1:5], .6, .01, .03, K) for b in (0, 8, 16, 25)]; oki('n0', 23, 27); [ln(im, [(7, 14 + d), (11, 9 + d), (15, 14 + d)], 1, '#ffffff', K) for d in (0, 7)]
    if k == 'tomaru': oki('t0', 17, 33)
    if k == 'hasi': [pg(im, [(8 + i * 7, 31 - i * 3), (18 + i * 7, 31 - i * 3), (18 + i * 7, 33.4 - i * 3), (8 + i * 7, 33.4 - i * 3)], KI[3:], .75, .01, .02, K) for i in range(4)]; oki('h0', 15, 29)
    if k == 'kasa': over(im, kasa(AKA[1:]), 6, 0); oki('w0', 22, 34)
    if k == 'fue': over(im, fue_(), 5, 2)
    return im
def motta(k):
    """持っている役の しるし 9×9"""
    im = blank(11, 11); P, c = {'kudaku': (AKA, 0), 'noboru': (AKA, 1), 'kasa': (AO, 2)}[k]; el(im, 5.5, 5.5, 4.6, 4.6, P[2:6], .6, .02, .03, K); x, y = xy(im); w = '#ffffff'
    if c == 0: [paint(im, (np.abs(x - y + d) < 1) & (np.abs(x + y - 11) < 5), w) for d in (0,)]; paint(im, (np.abs(x + y - 11) < 1) & (np.abs(x - y) < 5), w)
    if c == 1: paint(im, (np.abs(x - 5.5) < 1) & (y > 3) & (y < 9), w); paint(im, (np.abs(np.abs(x - 5.5) - (y - 2.5)) < .9) & (y < 6), w)
    if c == 2: paint(im, ((x - 5.5) ** 2 + (y - 5.5) ** 2 < 10) & (y < 5.5), w); paint(im, (np.abs(x - 5.5) < .6) & (y < 9) & (y > 4), w)
    return im
# ---- 登山バイク。面を一つ終えるたびに、部品がつく（10 こで できあがり） ----
def bike(k, hikaru=0):
    im = blank(150, 92); S = R('#7c86a8 #b4bcd0 #dce2ec #f6f8fc #ffffff'); B = R('#142c8c #2044c4 #2f5cf0 #6c94ff #b0c8ff'); D = R('#14121e #2a2440 #454a68 #6c7294'); wa = [(34, 64), (116, 64)]
    def wheel(c, y=0):
        a, b = c; el(im, a, b, 25, 25, GOM, .5, .006, .008, K)
        for i in range(20): t = i * math.pi / 10; pg(im, [(a + 24 * math.cos(t - .07), b + 24 * math.sin(t - .07)), (a + 26.4 * math.cos(t - .05), b + 26.4 * math.sin(t - .05)), (a + 26.4 * math.cos(t + .05), b + 26.4 * math.sin(t + .05)), (a + 24 * math.cos(t + .07), b + 24 * math.sin(t + .07))], GOM[1:], .6, 0, 0, None)
        el(im, a, b, 17, 17, HAI[1:6], .5, .01, .012, K); el(im, a, b, 14, 14, R('#1a1830 #26243c'), .5, 0, 0, None); [ln(im, [(a, b), (a + 15 * math.cos(t), b + 15 * math.sin(t))], 1, '#b4bcd0', None) for t in np.arange(6) * math.pi / 3 + .3]; el(im, a, b, 5, 5, S, .6, .02, .03, K)
        if k >= 10: x, y = xy(im); d = np.hypot(x - a, y - b); paint(im, np.abs(d - 20.4) < (1.5 if hikaru else 1.1), '#37e6ff'); paint(im, np.abs(d - 20.4) < .6, '#dcfcff')
    if k >= 2: wheel(wa[0])
    if k >= 3: wheel(wa[1])
    ln(im, [(34, 64), (62, 54)], 3, tuple(D[2]), K)                                            # うしろの腕
    if k >= 1 or True: [ln(im, p, 2.2, tuple(D[2] if k < 1 else B[2]), K) for p in (((62, 54), (54, 32)), ((62, 56), (92, 54)), ((54, 32), (98, 28)), ((92, 54), (100, 26)))]      # フレーム
    if k >= 4: pg(im, [(64, 40), (90, 38), (92, 56), (84, 62), (66, 61)], D, .7, .01, .02, K); [ln(im, [(67, 44 + i * 4), (88, 42.6 + i * 4)], .7, '#8a90b0', None) for i in range(4)]; el(im, 78, 55, 6, 6, HAI[1:6], .6, .02, .03, K)      # モーター
    ln(im, [(102, 24), (116, 64)], 2.4, '#b4bcd0', K)
    if k >= 5: pg(im, [(60, 30), (74, 21), (96, 20), (102, 27), (96, 38), (68, 40)], S, .74, .006, .02, K); pg(im, [(64, 32), (98, 28), (96, 34), (67, 37)], B, .7, .006, .01, None); ln(im, [(63, 30.6), (99, 26)], .7, '#7af3ff', None)      # 外板
    if k >= 6: pg(im, [(24, 27), (30, 23), (58, 27), (64, 32), (58, 35), (32, 33)], R('#2a1c3c #43305c #64487c #8a68a0'), .7, .004, .03, K)      # 二人のすわる所
    if k >= 7: ln(im, [(100, 24), (95, 12), (86, 10)], 1.5, '#dce2ec', K); ln(im, [(88, 10.4), (82, 9.4)], 2, '#2a2440', K); pg(im, [(98, 20), (104, 8), (107, 10), (106, 22)], R('#3c8cb0 #7cd0e0 #c8f4fc'), .7, .01, .02, K)      # ハンドルと風よけ
    if k >= 8: pg(im, [(101, 20), (112, 22), (114, 30), (104, 33)], S, .75, .01, .03, K); el(im, 111, 26.6, 3.8, 4.4, R('#e8a428 #ffe890 #fffbd8'), .7, .02, .03, K)      # ライト
    if k >= 9: pg(im, [(20, 42), (62, 50), (62, 56), (20, 50)], HAI[1:6], .68, .003, .04, K); pg(im, [(13, 40), (22, 41), (22, 51), (13, 52)], D, .7, .01, .02, K); el(im, 14, 46, 2, 4, R('#37e6ff #a4f8ff'), .6, 0, 0, None)      # ターボ
    if k >= 5: pg(im, [(98, 42), (116, 35), (136, 42), (138, 46), (116, 41), (104, 47)], S, .75, .005, .03, K)      # どろよけ
    ln(im, [(60, 60), (52, 88)], 1.5, '#8a90b0', K); return im
if __name__ == '__main__':
    b = blank(660, 470); b[...] = (96, 120, 130, 255); y = 4
    for c in 'abcdz':
        X = 6
        for n, (q, ax, ay) in sugata(c).items(): over(b, q, X + 14 - ax, y + 32 - ay); X += 44
        y += 42
    X = 4
    for q in (kasa(), kasa(AO[1:]), kasatate(), deguti(), kago(0), kago(3), hata(), hata(1), yugeana(), kemuri(0), kemuri(1)): over(b, q, X, y); X += q.shape[1] + 6
    X = 4; y += 52
    for k in ('kudaku', 'horu', 'noboru', 'tomaru', 'hasi', 'kasa', 'fue'): over(b, yaku(k), X, y); X += 52
    for k in ('kudaku', 'noboru', 'kasa'): over(b, motta(k), X, y); X += 14
    y += 40; X = 0
    for k in (0, 3, 6, 10): over(b, bike(k), X, y); X += 158
    save(b, _E + '/tmp/o/rc.png', 2)

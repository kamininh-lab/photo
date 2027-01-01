# -*- coding: utf-8 -*-
"""あとから足した絵：地紋入りの窓、花まるのワッペン、庭と森の生き物（ヤモリ、アマミノクロウサギ、蛾）"""
import os as _o; _E = _o.path.dirname(_o.path.abspath(__file__)); _R = _o.path.normpath(_E + '/../../..')      # ここ（元の絵 src/・字体 ji/・途中の物 e/ は、手元だけ）と rebell_src
from tokka import *
import dai


def mado_ban():
    """結果や、ひと休みの窓。66×66、ふち 11。まん中の 44×44 に、台と同じ地紋を、うすく敷く"""
    n = 66; im = blank(n, n); x, y = grid(n, n); e = np.minimum(np.minimum(x, n - x), np.minimum(y, n - y)); cx, cy = np.minimum(x, n - x), np.minimum(y, n - y); corner = (cx < 4) & (cy < 4) & (cx + cy < 4.2); m = ~corner; xi, yi = x.astype(int), y.astype(int)
    paint(im, m, LINE); q = m & (e > 1); paint(im, q, KIN[2]); paint(im, q & (y < 2.6), KIN[4]); paint(im, m & (e > 2.4), KIN[1]); inn = m & (e > 3.4); paint(im, inn, '#10123a'); w = inn & (e > 4.4) & (e < 5.6); paint(im, w & ((xi + yi) % 4 < 2), '#3a56c8'); paint(im, w & ((xi + yi) % 4 == 0), '#9adcff')
    j = dai.jimon(44)[..., :3].astype(float); g = j.max(2); lv = np.searchsorted(np.unique(g), g); P = R('#0d0f33 #10123a #161a4a #1b2158 #232c6c #2c3880'); t = np.clip(lv, 0, 5); im[11:55, 11:55, :3] = P[t]
    paint(im, inn & (e > 6.4) & (e < 7.6), '#1b2158')
    for a, b in ((0, 0), (n - 9, 0), (0, n - 9), (n - 9, n - 9)):
        c = blank(9, 9); X, Y = grid(9, 9); d = np.abs(X - 4.5) + np.abs(Y - 4.5); paint(c, d < 4.6, LINE); paint(c, d < 3.8, KIN[3]); paint(c, (d < 3.8) & (X + Y < 8), KIN[5]); paint(c, d < 1.6, AKA[4]); over(im, c, a, b)
    return im


def hanamaru(n=58):
    """フェルトのまるに、赤い糸で縫った花まる"""
    k = 4; N = n * k; X, Y = np.meshgrid((np.arange(N) + .5) / k, (np.arange(N) + .5) / k); c = n / 2; r = np.hypot(X - c, Y - c); a = np.arctan2(Y - c, X - c); f = lambda m: m.reshape(n, k, n, k).mean((1, 3)) >= .5
    im = blank(n, n); x, y = grid(n, n); felt = f(r < 26 + .7 * np.sin(a * 17)); shade(im, felt, np.clip(.80 - .010 * (y - c) - .008 * (x - c) + .26 * (noise(n, n, 1.7, 1.7, 5) - .5), .05, .97), R('#a8745a #d3a27c #efcfa2 #fbe8c4 #fff6de'), .5)
    e = f((np.abs(r - 23.4) < .75)) & (np.sin(np.arctan2(y - c, x - c) * 22) > -.2); paint(im, e, '#3d8cf0')
    # 花びら（外がわ 6 枚の弧）と、うずまき
    pet = np.zeros_like(X, bool)
    for i in range(6): t = -math.pi / 2 + i * math.pi / 3; px, py = c + math.cos(t) * 11.4, c + math.sin(t) * 11.4; d = np.hypot(X - px, Y - py); pet |= (np.abs(d - 7.4) < 1.15) & (np.hypot(X - c, Y - c) > 11.2)
    sp = (a + math.pi) / (2 * math.pi); uz = np.zeros_like(X, bool)
    for t in range(3): rr = 1.6 + (sp + t) * 3.6; uz |= (np.abs(r - rr) < 1.05) & (rr < 10.6)
    m = f(pet | uz); ang = np.arctan2(y - c, x - c); paint(im, np.roll(m, 1, 0) & felt & ~m, '#b98d70'); P = R('#8e1540 #c22443 #ea3f4e #ff6a62 #ffa08c'); q = .55 + .35 * np.sin(ang * 13 + np.hypot(x - c, y - c) * 1.3) - .010 * (y - c); shade(im, m, np.clip(q, .05, .95), P, .2)
    return outline(im, LINE)


def yamori(k, sz=(33, 19)):
    """障子にはりつく、ヤモリの影。頭は左。4 こま（体のうねりと、尾のふり）。大きい頭、ひらいた足ゆび、うねる尾で、虫に見えないようにする"""
    w, h = sz; K = 5; W, H = w * K, h * K; s = (0, 1, 0, -1)[k]; c = h / 2; m = np.zeros((H, W), bool); P = lambda q: [(a * K, b * K, r * K) for a, b, r in q]
    def st(q, n=14): nonlocal m; d, _, _ = stroke(W, H, P(q), n); m |= d <= 1
    gy, gx = np.mgrid[0:H, 0:W] + .5; m |= ((gx / K - 5.0) / 3.7) ** 2 + ((gy / K - c + .6 * s) / 2.75) ** 2 < 1; st([(5.0, c - .6 * s, 2.0), (9.2, c - .3 * s, 1.5)]); st([(9.2, c - .3 * s, 1.6), (12.2, c + .3 * s, 2.5), (15.6, c + .9 * s, 2.4), (18.4, c + .4 * s, 1.5)]); st([(18.4, c + .4 * s, 1.5), (21.4, c - 1.0 * s, 1.35), (25.4, c - 2.6 * s - 1.2, 1.0), (28.8, c - 1.0 * s - 2.6, .62), (30.6, c + .8 * s - 2.0, .3)], 18)
    for bx, by, sy, f, L in ((10.6, c, -1, s, 1), (10.6, c, 1, -s, 1), (17.4, c + .6 * s, -1, -s, -1), (17.4, c + .6 * s, 1, s, -1)):
        kx, ky = bx - L * (1.2 - f * .9), by + sy * 4.4; fx, fy = bx - L * (3.0 - f * 1.5), by + sy * 6.6; st([(bx, by + sy * 1.6, .95), (kx, ky, .72), (fx, fy, .6)])
        for a in (-1.15, -.4, .35, 1.1): u = math.atan2(sy, -L * .55) + a; st([(fx, fy, .42), (fx + 1.75 * math.cos(u), fy + 1.75 * math.sin(u), .40)], 4); m |= np.hypot(gx - (fx + 1.8 * math.cos(u)) * K, gy - (fy + 1.8 * math.sin(u)) * K) < .52 * K
    a = m.reshape(h, K, w, K).mean((1, 3)); im = blank(w, h); paint(im, a > .40, '#3a2030'); x, y = grid(w, h); mm = a > .40; u = mm & ~np.roll(mm, 1, 0); paint(im, u & (x < 19), '#6a4048')
    for e in (-1, 1): paint(im, (np.abs(x - 4.5) < .6) & (np.abs(y - (c - .6 * s + e * 2.0)) < .55) & mm, '#ffd28a')
    return im


def usagi(k):
    """アマミノクロウサギ。右向き。0 すわる、1 ふみきる、2 とぶ、3 おりる、4 耳をたてて見る"""
    w, h = 32, 24; im = blank(w, h); x, y = grid(w, h); P = R('#07060f #140f1e #241a2c #3a2a3a #58404a #7c5c5c'); base = 21.4
    B = {0: ((13, 15.4, 7.4, 5.8), (21.6, 12.2, 4.1, 3.6), (22, 16.8)), 1: ((12, 14.4, 7.8, 5.2), (20.8, 10.6, 4.0, 3.5), (21.4, 15.6)), 2: ((14, 11.4, 8.6, 4.3), (23.6, 9.2, 4.0, 3.4), (25, 13)), 3: ((13.4, 13.2, 8.2, 4.7), (22.6, 13.2, 4.0, 3.5), (23.6, 17.6)), 4: ((12.6, 14.8, 6.7, 6.6), (19.4, 8.4, 4.0, 3.7), (19.6, 14.6))}[k]
    (bx, by, ba, bb), (hx0, hy, ha, hb), (fx, fy) = B; body = ((x - bx) / ba) ** 2 + ((y - by) / bb) ** 2 < 1; head = ((x - hx0) / ha) ** 2 + ((y - hy) / hb) ** 2 < 1; muz = np.hypot((x - hx0 - 3.3) / 1.9, (y - hy - 1.2) / 1.7) < 1
    L = {0: [((8, 19.6), (13.6, 20.8), 1.5), ((20.4, 17), (21.6, 20.9), 1.2)], 1: [((7, 18), (3.6, 21), 1.6), ((20, 15), (23.4, 18.4), 1.2)], 2: [((7, 13.6), (1.6, 17.6), 1.6), ((21, 13), (28.4, 15.8), 1.2)], 3: [((8, 15.6), (10.6, 18.4), 1.6), ((21.4, 16), (24.4, 20.8), 1.2)], 4: [((8, 19.8), (13.4, 20.8), 1.5), ((18.4, 15), (18.8, 20.9), 1.2)]}[k]; leg = np.zeros((h, w), bool)
    for a, b, r in L: d, _, _ = stroke(w, h, [(a[0], a[1], r + .5), ((a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + .3, r + .2), (b[0], b[1], r)], 8); leg |= d <= 1
    ea = {0: (-2.5, -1.0), 1: (-2.7, -.5), 2: (-2.9, -.1), 3: (-2.4, -1.1), 4: (-1.9, -1.35)}[k]; ear = np.zeros((h, w), bool)
    for o in (0, 1.9): d, _, _ = stroke(w, h, [(hx0 - 1.2 - o, hy - 2.4, 1.2), (hx0 - 1.2 - o + ea[0] * .8, hy - 2.4 + ea[1] * 1.7, 1.4), (hx0 - 1.2 - o + ea[0] * 1.5, hy - 2.4 + ea[1] * 3.0, .8)], 8); ear |= d <= 1
    m = body | head | muz | leg | ear; n = noise(w, h, 1.6, 1.6, 3) - .5; v = np.where(head | muz, .62 - .085 * (y - hy) - .01 * (x - hx0), .52 - .075 * (y - by) - .012 * (x - bx)) + .24 * n; v = np.where(ear & ~head, .52 + .2 * n, v); v = np.where(leg & ~body, .30 + .2 * n, v); shade(im, m, np.clip(v, .03, .97), P, .3); t = m & ~np.roll(m, 1, 0); paint(im, t, '#8a6c86')
    ex, ey = int(hx0 + 1.4), int(hy - .8); im[ey, ex:ex + 2, :3] = hx('#ff9a5c'); im[ey - 1, ex:ex + 2, :3] = hx('#ffe0a0'); tail = np.hypot(x - bx + ba, y - by + 1) < 1.7; paint(im, tail & ~m, P[3]); return outline(im, LINE)


def ga(k):
    """灯りに寄る、小さな蛾。3 こま"""
    im = blank(9, 7); q = [["#.....#", "##...##", ".##o##.", "..#o#..", "...o..."], ["....... ", ".#...#.", ".##o##.", ".##o##.", "...o..."], [".......", ".......", "..#o#..", ".##o##.", ".#.o.#."]][k]
    for j, l in enumerate(q):
        for i, c in enumerate(l[:7]):
            if c != '.' and c != ' ': im[j + 1, i + 1] = np.append(hx('#ffe9c0' if c == '#' else '#c98a5a'), 255)
    return im


if __name__ == '__main__':
    W = blank(330, 150); W[...] = (60, 60, 110, 255); over(W, mado_ban(), 4, 4); over(W, hanamaru(), 76, 4)
    b = blank(60, 60); b[...] = (255, 226, 150, 255); over(W, b, 140, 4); [over(W, yamori(k), 142 + 28 * (k % 2), 8 + 16 * (k // 2)) for k in range(4)]; [over(W, usagi(k), 4 + k * 36, 76) for k in range(5)]; [over(W, ga(k), 206 + k * 12, 10) for k in range(3)]; save(W, _E + '/e/g/tasu.png', 4)

# -*- coding: utf-8 -*-
"""泡（糸玉の入った、ガラスの玉）。28×28"""
import numpy as np, math
from px import *
D = 28
# 暗い順の色の段。影は青むらさきへ、光は黄へ寄せる
COL = {
    'aka': R('#2b0a2a #5c0f38 #8e1540 #c22443 #ea3f4e #ff6a62 #ff9c86 #ffd3b8'),
    'ao': R('#0c1140 #162469 #1f3d9a #2a62cf #3d8cf0 #62b6ff #9adcff #dcf7ff'),
    'ki': R('#3a1430 #7a2f1e #b25a14 #dd8a16 #f7b52a #ffd552 #ffee8e #fffbd6'),
    'midori': R('#06202e #0c3d3f #146149 #1f8a50 #3cb556 #78d765 #b6f08a #eaffcf'),
    'mura': R('#1c0c44 #3a176e #5f2699 #8a3cc4 #b25ce6 #d288fa #ebb8ff #fbe6ff'),
    'kuro': R('#05040f #0d0b1e #17142d #241f40 #373058 #565079 #8a87a8 #d6d8ea'),
}
MARK = {
 'aka': ["....###....", "...#####...", ".##.###.##.", "####.#.####", "#####.#####", ".###...###.", "..#.###.#..", ".#########.", ".####.####.", "..##...##..", "..........."],
 'ao': ["...........", "....###....", "..#######..", ".###...###.", ".##.....##.", "##..###.##.", "##..#.#.#..", "##..##...##", ".##....###.", ".########..", "...####...."],
 'ki': [".....#.....", ".....#.....", "....###....", "....###....", "###########", ".#########.", "..#######..", "..#######..", ".####.####.", ".##.....##.", ".#.......#."],
 'midori': [".......###.", ".....#####.", "...######..", "..####.###.", ".####.####.", ".###.#####.", "###.#####..", "##.######..", "##.####....", ".#.........", "#.........."],
 'mura': ["....####...", "..####.....", ".####......", ".###.......", "####.......", "####.......", "####......#", ".####....##", ".#########.", "..#######..", "....###...."],
}


def disk(cx=14, cy=14, w=D, h=D): x, y = grid(w, h); return np.hypot(x - cx, y - cy), x - cx, y - cy


def ball(name, mark=True, seed=3, glow=0., strands=1.):
    P = COL[name]; im = blank(D, D); r, dx, dy = disk(); RR = 13.05
    m = r <= RR; z = np.sqrt(np.clip(1 - (r / RR) ** 2, 0, 1)); nx, ny = dx / RR, dy / RR
    L = np.array([-.52, -.62, .59]); lam = np.clip(nx * L[0] + ny * L[1] + z * L[2], -1, 1); v = .40 + .42 * lam
    # 糸：三つの向きに巻いた束。向きごとに、玉の面にそって曲がる
    s = np.zeros((D, D)); best = np.full((D, D), -9.)
    for k, (a, t) in enumerate([(-.62, .55), (.75, -.35), (2.35, .15)]):
        ca, sa = math.cos(a), math.sin(a); u = nx * ca + ny * sa; w = -nx * sa + ny * ca; b = np.arctan2(w, z + .35) * 7.6; band = 1 - np.abs(u - t) * 1.35 + .12 * math.sin(k * 2.1); st = np.cos((b + k * .4) * math.pi) ; q = band > best; best[q] = band[q]; s[q] = st[q]
    edge = np.clip(best, -1, 1); v += strands * (.085 * np.sign(s) * (np.abs(s) > .18)) - .02
    v += .16 * np.clip((r - 9.6) / 3.4, 0, 1) * np.clip(nx * .6 + ny * .8, 0, 1) + glow          # 右下の、はね返りの光
    v -= .20 * np.clip((r - 10.8) / 2.2, 0, 1) * np.clip(1 - (nx * .6 + ny * .8), 0, 1) * .8
    shade(im, m, np.clip(v, .13, .93), P)
    ring = (r > RR - .55) & (r <= RR + .85); paint(im, ring, P[0])
    if mark and name in MARK:
        M = np.array([[c == '#' for c in l] for l in MARK[name]]); q = np.zeros((D, D), bool); q[9:20, 9:20] = M; e = dil(q, 1, True) & ~q & m; paint(im, e, P[1]); y = np.arange(D)[:, None] * np.ones((1, D)); g = (y - 9) / 11; paint(im, q, '#fff7e2'); low = q & (g > .62); paint(im, low, P[6] * .55 + np.array([255, 247, 226]) * .45)
    # つや
    hi = (np.hypot((dx + 5.6) * .92 + (dy + 7.2) * .55, ((dy + 7.2) * .92 - (dx + 5.6) * .55) * 2.0) <= 4.3); paint(im, hi & m, '#ffffff', 150); hi2 = (np.hypot((dx + 6.4) * .9 + (dy + 7.6) * .6, ((dy + 7.6) * .9 - (dx + 6.4) * .6) * 2.3) <= 2.9); paint(im, hi2 & m, '#ffffff'); paint(im, (np.abs(dx + 9.5) < .6) & (np.abs(dy + 1.5) < 1.1), '#ffffff', 200)
    rim = (r > 10.7) & (r < 11.9) & (np.arctan2(dy, dx) > .35) & (np.arctan2(dy, dx) < 1.35); paint(im, rim, P[7], 190)
    return im


if __name__ == '__main__':
    o = blank(D * 6 + 12, D * 2 + 8); o[..., :3] = hx('#141236'); o[..., 3] = 255
    for i, n in enumerate(COL): over(o, ball(n), 2 + i * D, 2); over(o, ball(n, False), 2 + i * D + 14 * 0, 4 + D)
    save(o, 'out/awa.png', 8)


def ball2(name, mark=True, spin=0., glint=None, R1=10.6, squash=(1, 1)):
    """ガラスの泡の中に、糸玉。外の殻は、うすい光の輪"""
    P = COL[name]; im = blank(D, D); x, y = grid(D, D); dx, dy = (x - 14) / squash[0], (y - 14) / squash[1]; r = np.hypot(dx, dy); RO = 13.6
    shell = r <= RO; ang = np.arctan2(dy, dx)
    # 殻の中：色のついた、うすい影
    v = .30 + .10 * (-dx * .5 - dy * .8) / RO; shade(im, shell, np.clip(v, .13, .5), P)
    # 糸玉
    RR = R1; m = r <= RR; z = np.sqrt(np.clip(1 - (r / RR) ** 2, 0, 1)); nx, ny = dx / RR, dy / RR; lam = np.clip(nx * -.50 + ny * -.62 + z * .60, -1, 1); w = .43 + .40 * lam; s = np.zeros((D, D)); best = np.full((D, D), -9.)
    for k, (a, t) in enumerate([(-.62, .52), (.75, -.35), (2.35, .15)]):
        a += spin; ca, sa = math.cos(a), math.sin(a); u = nx * ca + ny * sa; q0 = -nx * sa + ny * ca; b = np.arctan2(q0, z + .35) * 6.2; band = 1 - np.abs(u - t) * 1.35 + .12 * math.sin(k * 2.1); st = np.cos((b + k * .4) * math.pi); q = band > best; best[q] = band[q]; s[q] = st[q]
    w += .085 * np.sign(s) * (np.abs(s) > .15); w -= .16 * np.clip((r - 8.2) / 2.4, 0, 1) * np.clip(.6 + nx * .6 + ny * .8, 0, 1); shade(im, m, np.clip(w, .13, .93), P); paint(im, (r > RR) & (r <= RR + .9), P[1])
    if mark and name in MARK:
        M = np.array([[c == '#' for c in l] for l in MARK[name]]); q = np.zeros((D, D), bool); q[9:20, 9:20] = M; e = dil(q, 1, True) & ~q & shell; paint(im, e, P[1]); g = (np.arange(D)[:, None] * np.ones((1, D)) - 9) / 11; paint(im, q, '#fff7e2'); paint(im, q & (g > .62), P[6] * .5 + np.array([255, 247, 226]) * .5)
    # 殻のふち：外の暗い線、内の光の輪
    paint(im, (r > RO - .9) & (r <= RO), P[3]); paint(im, (r > RO - .9) & (r <= RO) & ((ang < -1.0) | (ang > 2.65)), P[6]); paint(im, (r > RO - .9) & (r <= RO) & (ang < -1.55) & (ang > -2.75), '#ffffff'); paint(im, (r > RO) & (r <= RO + .7), P[0])
    paint(im, (r > RO - 2.4) & (r <= RO - 1.2) & (ang > .35) & (ang < 1.25), P[7], 220)
    hx0, hy0 = dx + 5.4, dy + 7.4; paint(im, (np.hypot(hx0 * .88 + hy0 * -.48, (hy0 * .88 + hx0 * .48) * 2.1) <= 4.0) & shell, '#ffffff', 235); paint(im, (np.abs(dx + 9.6) < .7) & (np.abs(dy + 2.0) < 1.2), '#ffffff', 215)
    return im


if __name__ == '__main__':
    o = blank(D * 6 + 12, D * 2 + 8); o[..., :3] = hx('#141236'); o[..., 3] = 255
    for i, n in enumerate(COL): over(o, ball2(n), 2 + i * D, 2); over(o, ball2(n, R1=11.6), 2 + i * D, 4 + D)
    save(o, 'out/awa2.png', 8)
    # ならべた時の見え方（3倍）
    import random; random.seed(5); K = list(COL)[:5]; W = blank(28 * 9, 24 * 5 + 6); W[..., :3] = hx('#141236'); W[..., 3] = 255
    for v, f in enumerate([ball, ball2]):
        for r in range(5):
            c0 = random.choice(K)
            for c in range(4 if r % 2 else 4): over(W, f(random.choice([c0, random.choice(K)])), v * 128 + c * 28 + (14 if r % 2 else 0) - (0), r * 24)
    save(W, 'out/awa3.png', 5)

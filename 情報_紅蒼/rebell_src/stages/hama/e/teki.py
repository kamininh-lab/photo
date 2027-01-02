# -*- coding: utf-8 -*-
"""帝国の機械。灯番（ともしばん。空を見まわる灯）と、灯守（ひもり。灯りの塔の番人）。左むき"""
import os as _o; _R = _o.path.normpath(_o.path.dirname(_o.path.abspath(__file__)) + '/../../..'); _H = _R + '/stages/hama'      # rebell_src と、ここ（元の絵 e/src/・字体 e/ji/・途中の物 tmp/ は、手元だけ）
from px import *
LN = '#0a0714'; TE = R('#11131f #1e2233 #30374e #4a546e #6d7a94 #9dabc0 #d5deea'); KU = R('#2a0a18 #541024 #8a1a34 #c42c48 #f0566a #ffa0a0'); KN = R('#4a2c14 #7c4f1e #b27c2c #e0ac48 #f8d880 #fff4c4'); HI = R('#c8501c #f08a30 #ffc058 #ffe69c #fffbe6')
class Kami:
    def __init__(s, w, h): s.w, s.h = w, h; s.im = blank(w, h); s.x, s.y = grid(w, h)
    def nuru(s, m, v, P, dit=.25, sen=True):
        b = blank(s.w, s.h); shade(b, m, np.clip(v, .01, .99), P, dit)
        if sen: paint(s.im, dil(m) & ~m, LN)
        s.im[m] = b[m]
    def maru(s, cx, cy, rx, ry, P, p=2., dv=0, **k): m = np.abs((s.x - cx) / rx) ** p + np.abs((s.y - cy) / ry) ** p < 1; s.nuru(m, .6 + dv - .34 * (s.x - cx) / rx * -1 * -1 - .42 * (s.y - cy) / ry, P, **k); return m
    def kaku(s, pts, P, dv=0, k=(-.25, -.5), **q): m = poly(s.w, s.h, pts); a = np.array(pts); c = a.mean(0); r = (a.max(0) - a.min(0)) / 2 + 1; s.nuru(m, .58 + dv + k[0] * (s.x - c[0]) / r[0] + k[1] * (s.y - c[1]) / r[1], P, **q); return m
    def sen_(s, pts, P, dv=0): q, _, t = stroke(s.w, s.h, pts, 20); m = q < 1; s.nuru(m, .62 + dv - .4 * (s.y - np.interp(s.x, [0, 1], [0, 0]) - s.h / 2) / s.h - .15 * q, P); return m
def hi(K, cx, cy, r, on=1.):
    """ともしび。中が白い"""
    d = np.hypot(K.x - cx, K.y - cy) / r; m = d < 1; K.nuru(m, (1.05 - .8 * d) * on, HI if on > .5 else KU, .3)
def toban(f=0, kowa=0):
    """灯番：傘をかぶった、空とぶ灯。f = 羽根のこま"""
    K = Kami(64, 62); cy = 30; 
    for s in (-1, 1):
        a = [(32 + s * 12, 15), (32 + s * (27 - f * 3), 7 + f * 4), (32 + s * (30 - f * 2), 11 + f * 4), (32 + s * 14, 20)]; K.kaku(a, TE, .1)
        K.sen_([(32 + s * 9, 44, 2.2), (32 + s * 13, 50, 1.8), (32 + s * (9 - f), 57, 1.2)], TE, .1)
    K.kaku([(24, 14), (40, 14), (48, 24), (16, 24)], KU, .1); K.kaku([(29, 8), (35, 8), (36, 14), (28, 14)], KN); K.maru(32, 34, 13.5, 12, TE, 2.4); hi(K, 30, 34, 9.2, 0 if kowa else 1); 
    for x in (22.5, 30, 37.5): m = (np.abs(K.x - x) < .9) & (np.abs(K.y - 34) < 10.5) & (np.hypot(K.x - 30, K.y - 34) < 10.5); K.im[m, :3] = TE[1]
    K.kaku([(20, 44), (44, 44), (40, 49), (24, 49)], KN); K.kaku([(17, 23), (47, 23), (47, 26), (17, 26)], KN); return outline(K.im, LN), 32, 58
def himori(p='idle0'):
    """灯守：灯台のような頭と、帝国の外とうの、大きな番人。長い灯ざお"""
    W, H = 196, 176; K = Kami(W, H); n = p[:-1]; i = int(p[-1]); by = {'idle': [0, 1, 2, 1][i % 4], 'hurt': 2, 'down': 26, 'kama': 3, 'utu': 4 if i else 0}[n]; bx = {'hurt': 8, 'utu': -8 if i else 4, 'kama': 3}.get(n, 0); cx = 120 + bx; y0 = 20 + by; on = 0 if n == 'down' else 1
    # うしろの外とう
    K.kaku([(cx - 14, y0 + 48), (cx + 22, y0 + 46), (cx + 50 + (i % 2) * 2, 158), (cx + 38, 168), (cx + 26, 160), (cx + 12, 170), (cx - 2, 160)], KU, -.18, (-.1, -.3))
    # 足
    for s, d in ((1, -.15), (-1, .05)):
        fx = cx + s * 15 + (2 if s > 0 else -3); K.sen_([(cx + s * 9, y0 + 96, 9), (fx, (y0 + 96 + 160) / 2, 7.5), (fx - 1, 156, 7)], TE, d); K.kaku([(fx - 10, 142), (fx + 8, 142), (fx + 10, 160), (fx - 12, 160)], TE, .05 + d); K.kaku([(fx - 18, 160), (fx + 11, 157), (fx + 12, 168), (fx - 19, 168)], TE, .1 + d); K.kaku([(fx - 9, 146), (fx + 7, 146), (fx + 7, 149), (fx - 9, 149)], KN, d)
    # 胴
    K.kaku([(cx - 20, y0 + 84), (cx + 20, y0 + 84), (cx + 25, y0 + 108), (cx + 12, y0 + 122), (cx - 2, y0 + 112), (cx - 14, y0 + 122), (cx - 25, y0 + 108)], KU, .05); K.kaku([(cx - 27, y0 + 50), (cx + 25, y0 + 48), (cx + 21, y0 + 86), (cx - 20, y0 + 88)], TE, .05); K.kaku([(cx - 21, y0 + 82), (cx + 21, y0 + 81), (cx + 21, y0 + 88), (cx - 21, y0 + 89)], KN)
    K.kaku([(cx - 14, y0 + 55), (cx + 8, y0 + 54), (cx + 5, y0 + 77), (cx - 3, y0 + 82), (cx - 11, y0 + 77)], TE, .18); hi(K, cx - 3, y0 + 66, 6.5, on)      # 胸の、小さい灯
    for a in range(3): K.nuru((np.abs(K.y - (y0 + 58 + a * 7)) < 1) & (K.x > cx + 11) & (K.x < cx + 20), .5 + 0 * K.x, KN, 0, False)
    # 頭：灯台の灯室
    K.kaku([(cx - 9, y0 + 40), (cx + 9, y0 + 40), (cx + 11, y0 + 51), (cx - 11, y0 + 51)], TE, -.1); K.kaku([(cx - 19, y0 + 12), (cx + 15, y0 + 12), (cx + 17, y0 + 38), (cx - 21, y0 + 38)], TE); m = (K.x > cx - 18) & (K.x < cx + 14) & (K.y > y0 + 15) & (K.y < y0 + 36); d = np.hypot((K.x - cx + 5) / 17, (K.y - y0 - 25) / 13); K.nuru(m, (1.1 - .75 * d) * (1 if on else .25), HI if on else TE, .35)
    for x in (-10, -2, 7): m = (np.abs(K.x - cx - x) < 1.1) & (K.y > y0 + 14) & (K.y < y0 + 37); K.im[m, :3] = TE[1]
    K.kaku([(cx - 27, y0 + 13), (cx + 21, y0 + 13), (cx + 15, y0 + 4), (cx - 19, y0 + 4)], KU, .1); K.kaku([(cx - 14, y0 + 4), (cx + 9, y0 + 4), (cx + 3, y0 - 7), (cx - 7, y0 - 7)], KU, .15); K.sen_([(cx - 2, y0 - 7, 1.8), (cx - 2, y0 - 16, 1.1)], KN, .1); K.maru(cx - 2, y0 - 17, 3, 3, KN); K.kaku([(cx - 24, y0 + 37), (cx + 19, y0 + 37), (cx + 17, y0 + 42), (cx - 22, y0 + 42)], KN)
    # うで・灯ざお
    G = {'idle': ((-42, 74), (-58, 100)), 'hurt': ((-34, 80), (-44, 106)), 'down': ((-36, 78), (-48, 100)), 'kama': ((-16, 36), (2, 22)), 'utu': ((-48, 62), (-66, 88))}[n]; ex, ey = cx + G[0][0], y0 + G[0][1]; hx0, hy0 = cx + G[1][0] + 10, y0 + G[1][1] - 12
    sa = {'idle': (-.30, 1), 'hurt': (-.5, 1), 'down': (-1.2, 1), 'kama': (.9, 1), 'utu': (-1.25, 1)}[n][0]; dx, dy = math.sin(sa), -math.cos(sa); a0 = (hx0 - dx * 62, hy0 - dy * 62); a1 = (hx0 + dx * 44, hy0 + dy * 44); K.sen_([(a0[0], min(a0[1], 171), 2.3), (hx0, hy0, 2.5), (a1[0], a1[1], 2.3)], KN, -.05)
    lx, ly = a1[0] - 2, a1[1] + 12; K.sen_([(a1[0], a1[1], 1.6), (a1[0] - 5, a1[1] + 1, 1.4), (lx - 3, ly - 9, 1.)], KN); K.kaku([(lx - 10, ly - 7), (lx + 4, ly - 7), (lx + 7, ly + 1), (lx + 4, ly + 9), (lx - 10, ly + 9), (lx - 13, ly + 1)], TE); hi(K, lx - 3, ly + 1, 6.4, on); K.kaku([(lx - 12, ly - 9), (lx + 6, ly - 9), (lx + 1, ly - 14), (lx - 7, ly - 14)], KU, .1)
    K.sen_([(cx - 24, y0 + 58, 8), (ex, ey, 6.5), (hx0, hy0, 5.5)], TE, .1); K.maru(ex, ey, 8, 8, TE, 2.3, .05); K.maru(hx0, hy0, 7.5, 7, TE, 2.3, .15); K.maru(cx - 24, y0 + 56, 15, 13, KU, 2.3, .05); m = np.abs(np.hypot((K.x - cx + 24) / 15, (K.y - y0 - 56) / 13) - .8) < .07; K.im[m & (K.y > y0 + 57), :3] = KN[3]; K.maru(cx + 23, y0 + 55, 11, 11, KU, 2.3, -.12)
    K.sen_([(cx + 27, y0 + 62, 6.5), (cx + 33, y0 + 82, 5.5), (cx + 26, y0 + 97, 5.5)], TE, -.08); return outline(K.im, LN), cx - bx, 170
if __name__ == '__main__':
    b = blank(168 * 5, 250); b[...] = (52, 62, 96, 255)
    for i, p in enumerate(('idle0', 'kama0', 'utu1', 'hurt0', 'down0')): over(b, himori(p)[0], i * 168, 0)
    for i in range(2): over(b, toban(i)[0], i * 70, 184)
    over(b, toban(0, 1)[0], 150, 184); save(b, _H + '/tmp/teki.png', 2)

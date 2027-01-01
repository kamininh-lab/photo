# -*- coding: utf-8 -*-
"""料理 9 品と、赤い椀・青い椀。32×24、皿の底のまん中が基準"""
import os as _o; _E = _o.path.dirname(_o.path.abspath(__file__)); _R = _o.path.normpath(_E + '/../../..')      # ここ（元の絵 src/・字体 ji/・途中の物 tmp/ は、手元だけ）と rebell_src
from px import *
from machi import AKA, KI, MID, CHA, MIZ, MOMO, MUR, SIRO_, HAI, KURO
LN = '#1a0e24'; W, H = 34, 27; CX, CY = 17., 15.
KURI_ = R('#3a1620 #6a2a20 #a04c24 #cf7c34 #f0b45c #ffe0a0'); SAR = R('#5a6498 #8c9ac6 #c0cde6 #e6eefa #ffffff'); KON_ = R('#101a4c #1f3680 #3560b4 #629ad8 #a8dcf4'); TUTI = R('#3c2030 #6a3a3a #96584a #c08462 #e6b890'); GOHAN = R('#b0a8c4 #d8d2e0 #f2eef0 #ffffff'); SIRU = R('#6a3a20 #a06028 #cc8c38 #eab858 #fbe08c')
def G(): return grid(W, H)
def el(cx, cy, rx, ry, p=2.): x, y = G(); return np.abs((x - cx) / rx) ** p + np.abs((y - cy) / ry) ** p < 1
def nu(im, m, P, cx=CX, cy=CY, rx=12., ry=8., d=.2, dv=0): x, y = G(); v = np.clip(.62 - .28 * (x - cx) / rx - .36 * (y - cy) / ry + dv, .02, .98); b = blank(W, H); shade(b, m, v, P, d); o = dil(m) & ~m & (im[..., 3] > 0); paint(im, o, tuple(int(c) for c in np.array(P[0]) * .8), 150); im[m] = b[m]
def t(im, L, c): [im.__setitem__((int(y), int(x)), (*hx(c), 255)) for x, y in L if 0 <= y < H and 0 <= x < W]
def sara(P=SAR, hira=True, en=None):
    im = blank(W, H)
    if hira:      # ひらたい皿
        nu(im, el(CX, 18.5, 9, 4), P, dv=-.3); nu(im, el(CX, 16.5, 14, 5.6), P); m = el(CX, 16.1, 11, 4); nu(im, m, P, dv=-.14)
        if en is not None: x, y = G(); k = el(CX, 16.5, 13, 5) & ~el(CX, 16.4, 11.8, 4.3); k &= (x.astype(int) % 4 < 2); im[k, :3] = en
    else:         # 椀・どんぶり
        x, y = G(); m = el(CX, 14, 12.5, 11, 2.3) & (y > 14); nu(im, m | el(CX, 24, 5.4, 1.9), P, cy=18); nu(im, el(CX, 14, 13, 4.9), P, dv=.12); nu(im, el(CX, 14.2, 11, 3.7), P, dv=-.34)
        if en is not None: k = m & (np.abs(y - 18.6) < .9) & (x.astype(int) % 5 < 3); im[k, :3] = en
    return im


def ry(n):
    x, y = G()
    if n == 0:      # おにぎり 二つ
        im = sara(KON_)
        for cx, cy in ((12.5, 11.5), (21.5, 12.5)): m = poly(W, H, [(cx - 6.5, cy + 5), (cx - 1.4, cy - 6), (cx + 1.4, cy - 6), (cx + 6.5, cy + 5), (cx + 4, cy + 6), (cx - 4, cy + 6)]); nu(im, m, GOHAN, cx, cy, 8, 8); k = m & (np.abs(x - cx) < 2.9) & (y > cy); nu(im, k, R('#0c1620 #16303a #24504a #3c7860'), cx, cy + 3, 4, 4); t(im, [(cx - 3, cy), (cx + 3, cy - 1), (cx - 1, cy - 3)], '#d8d2e0')
        m = el(28, 17, 2.4, 1.9); nu(im, m, KI, 28, 17, 3, 2)
    elif n == 1:    # もずくそば
        im = sara(KON_, False, MIZ[4]); nu(im, el(CX, 14.3, 10.6, 3.4), SIRU); [nu(im, el(CX - 3 + i * .1, 13.6 + .0, 7.5 - i, 2.3 - i * .25) & ((x * 1. + y * 2.6 + i).astype(int) % 3 == i % 3), KI, dv=.15) for i in range(3)]; nu(im, el(20, 12, 5, 2.9), R('#16140e #2c2a16 #4c4a22 #7a7434 #b0a654'), 20, 12, 6, 3); k = el(20, 12, 5, 2.9) & (np.abs(np.sin(x * 1.5 + y * 2.2)) < .35); im[k, :3] = hx('#a8a04e'); nu(im, el(10.5, 12.5, 3, 2.), MOMO, 10.5, 12.5, 3, 2); k = el(10.5, 12.5, 1.5, 1); im[k, :3] = hx('#fff4f0'); t(im, [(14, 11), (16, 15), (15, 11), (18, 15), (13, 12)], '#8ce070')
    elif n == 2:    # 鶏飯（ほぐした鶏・錦糸たまご・しいたけ・ねぎ、だしをかけた飯）
        im = sara(R('#4a1420 #7e2430 #b43c3c #de6a54 #ffa888'), False, KI[3]); nu(im, el(CX, 14.3, 10.8, 3.5), SIRU, dv=.15); nu(im, el(CX, 12.4, 8.8, 3.9), GOHAN); nu(im, poly(W, H, [(17, 11.5), (8, 12), (9.5, 9.5), (14, 8.4)]), KI, 12, 10, 5, 3, dv=.15); nu(im, poly(W, H, [(17, 11.5), (14, 8.2), (20, 8), (25, 10)]), R('#a07060 #cc9c80 #eec8a4 #ffe8cc'), 20, 9, 5, 2); nu(im, poly(W, H, [(17, 11.5), (26, 10.2), (26, 14), (20, 15.5)]), CHA, 23, 12, 4, 3); nu(im, poly(W, H, [(17, 11.5), (20, 15.6), (11, 15.4), (8, 12.6)]), MID, 14, 14, 5, 2, dv=.1); t(im, [(17, 11), (16, 11), (17, 10)], '#e8505a')
    elif n == 3:    # アオサのみそ汁
        im = sara(R('#16101c #2c1a28 #4c2a34 #7a4440 #b47c5c'), False, AKA[2]); nu(im, el(CX, 14.3, 10.8, 3.5), SIRU, dv=.1); m = el(13.5, 13.8, 6, 2.5) | el(21, 14.8, 4.8, 2.1); nu(im, m, R('#0c3c30 #146048 #2a9058 #5cc46c #a8ee90'), 16, 14, 9, 3); k = m & (np.sin(x * 1.7) * np.cos(y * 2.3 + x) > .45); im[k, :3] = hx('#146048'); [nu(im, (np.abs(x - a) < 1.8) & (np.abs(y - b) < 1.3), GOHAN, a, b, 3, 2, dv=.2) for a, b in ((20, 12.4), (11, 15.3), (24.5, 13.6))]
    elif n == 4:    # 焼き魚（長い皿）
        im = sara(HAI); m = el(15.6, 13.6, 10.6, 3.8, 1.9); nu(im, poly(W, H, [(24, 13.6), (30.5, 9), (29, 13.6), (30.5, 18)]), MIZ, 28, 13, 3, 5); nu(im, poly(W, H, [(12, 11), (17, 7.4), (21, 11)]), MIZ, 16, 9, 5, 3); nu(im, m, R('#1c4a74 #2f7ea4 #6cb8d0 #c8ecec #ffffff'), 15, 13.6, 11, 4.4, dv=-.05); k = m & (np.abs(((x + y * .7) % 4.6) - 2) < .75) & (x > 9.5) & (np.abs(y - 13) < 2.6); im[k, :3] = hx('#6a3424'); t(im, [(7, 12), (8, 12), (7, 13), (8, 13)], '#ffffff'); t(im, [(8, 13)], '#10142c'); nu(im, el(25, 18.4, 3, 1.8), MID, 25, 18, 3, 2, dv=.15)
    elif n == 5:    # たまご焼き
        im = sara(R('#1c5a52 #2f8a74 #62b898 #a6e0bc #e0fadc'))
        for i, a in enumerate((8.6, 14.6, 20.6)): m = poly(W, H, [(a, 9.6), (a + 6, 8.4), (a + 6.4, 15.6), (a + .4, 17.4)]); nu(im, m, KI, a + 3, 12, 5, 6, dv=.08); [t(im, [(a + 2.6 + math.cos(q) * r, 13 + math.sin(q) * r * 1.15)], '#d08a24') for r in (1.2, 2.5) for q in np.linspace(0, 5.2, 9)]; t(im, [(a + 1 + j, 9.5 - j * .2) for j in range(5)], '#fffbd8')
        nu(im, el(27, 17, 2.4, 1.6), SIRO_, 27, 17, 3, 2)
    elif n == 6:    # 紫いもの天ぷら
        im = sara(R('#7a5234 #a87c4c #d4ac74 #f4dcac #fff6dc')); 
        for a, b in ((11, 14.6), (23, 14.8), (17, 11)): nu(im, el(a, b, 6.4, 4.2, 2.4), R('#8a4a14 #c67e24 #ecb048 #fcd880 #fff4c8'), a, b, 7, 5); m = el(a, b, 4.5, 2.7, 2.2); nu(im, m, R('#3c1660 #6a2c98 #9a4cc8 #c880ec #f0c4ff'), a, b, 5, 3); t(im, [(a - 2, b), (a + 1, b + 1), (a + 2, b - 1)], '#f0c4ff'); t(im, [(a - 6, b + 1), (a + 5, b + 2), (a + 4, b - 3)], '#fff4c8')
    elif n == 7:    # 島バナナ（小さくて、まるい房）
        im = sara(R('#2a5a3a #4a8a4c #86ba64 #c4e48c #f0fcc0'));
        for i, (a, b) in enumerate(((-9.5, 12.5), (-4.6, 15.2), (1.2, 16.4), (7.4, 15.4))): q, s, tt = stroke(W, H, [(18.5 + i * .4, 5.5, 1.2), (CX + a * .72, 9.5, 2.9), (CX + a, b, 2.5), (CX + a * 1.08, b + 1.6, .8)], 8); nu(im, q < 1, R('#7a6010 #b89a18 #ecca28 #fdea66 #fffbc0'), CX + a * .8, 11, 4, 7, dv=.06); t(im, [(CX + a * 1.06, b + 1.5)], '#4a3410')
        nu(im, el(18.8, 4.8, 2.3, 1.7), MID, 19, 5, 2, 2)
    elif n == 8:    # 黒糖パン（まるい蒸しパン）
        im = sara(R('#5a2850 #8a4478 #c074a0 #eab0c4 #ffe4e4'))
        for a, b in ((11.4, 13.4), (22.6, 13.4)): m = el(a, b, 6.6, 5.6, 2.3); nu(im, m, R('#2c1210 #4e2418 #7c4024 #a8643a #d49a64'), a, b, 7, 6); k = m & (((x * 7 + y * 13).astype(int) % 11) == 0); im[k, :3] = hx('#3a1a12'); t(im, [(a - 3, b - 3), (a - 2, b - 4), (a - 1, b - 4)], '#f0c48c')
    elif n in (20, 21):    # 結びの椀。赤は紅、青は蒼
        P = R('#5a0c1c #98182c #d83440 #ff7264 #ffc0a4') if n == 20 else R('#0c1a5c #1c3aa0 #3468e0 #6cacff #c0e8ff'); im = sara(P, False, (255, 240, 200)); nu(im, el(CX, 14.3, 10.8, 3.5), SIRU, dv=.2); nu(im, el(CX, 12.6, 8, 3.4), GOHAN, dv=.1); nu(im, el(14, 12, 4, 2), KI, 14, 12, 4, 2, dv=.1); nu(im, el(20, 12.6, 3.6, 1.9), R('#0c3c30 #146048 #2a9058 #5cc46c #a8ee90'), 20, 12, 4, 2); m = el(17, 10.4, 2, 1.4); nu(im, m, P, 17, 10, 2, 2, dv=.2)
    return outline(im, LN)
def futa():
    """湯気のふた（わらを編んだ、とんがり帽子のふた）"""
    im = sara(R('#3c2030 #6a3a3a #96584a #c08462 #e6b890')); x, y = G(); m = poly(W, H, [(3.5, 17), (13.5, 5.4), (20.5, 5.4), (30.5, 17), (25, 20.4), (9, 20.4)]); nu(im, m, R('#6a4018 #a06c28 #d0a044 #f0cc70 #fff0b0'), CX, 12, 14, 9); k = m & (((x + (y * 2)).astype(int) % 5 == 0) | ((x - (y * 2)).astype(int) % 5 == 0)); im[k, :3] = (im[k, :3] * .80).astype(np.uint8); nu(im, el(CX, 4.6, 3, 2.3), AKA, CX, 4, 3, 2, dv=.1); return outline(im, LN)
def hatena():
    im = blank(W, H); return im
if __name__ == '__main__':
    b = blank(13 * 38, 34); b[...] = (150, 118, 98, 255)
    for i, k in enumerate(list(range(9)) + [20, 21]): over(b, ry(k), i * 38 + 2, 4)
    over(b, futa(), 11 * 38 + 2, 4); save(b, _E + '/tmp/ry.png', 4)

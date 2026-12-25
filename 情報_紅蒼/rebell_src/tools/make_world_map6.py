# -*- coding: utf-8 -*-
"""第6章のマップ（62_map.js の CH[5]）の下絵を描いて、js/09_map6_art.js を作る。
使い方:  python rebell_src/tools/make_world_map6.py [確認用の PNG の出力先]

第1章の全体マップ（make_world_map.py）の「過去」。海岸線・川・台地・桜島・道・駅は、第1章とまったく同じ形・同じ場所で、
昼の光で描き直してある（960x540 のドット絵。ゲームでは 2 倍に拡大して出す）。だから、第1章の絵と重ねて、時を巻きもどせる。
  ない物 = 紅い月・水道橋・鉄塔・飛空艇と航路・学園の結界・ネオン・雨（どれも、これより あとに できた）
  ある物 = 昼の海・緑の丘と城山の展望所・瓦と白い壁の街・川にかかる ふつうの橋・路面電車・結界のない玉龍学園
動く物（雲の影・フェリー・カモメ・桜島の煙・路面電車・学園の色）は、ここでは描かない（62_map.js が描く）。
地形の数字は make_world_map.py の写し。片方を直したら、もう片方も合わせる。
"""
import base64, io, math, os, random, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))      # rebell_src（このスクリプトは rebell_src/tools にある）
W, H = 960, 540
rnd = random.Random(6)
SX, SY, OX, OY = 150.0, 118.0, 215.0, 420.0      # 実際の位置（鹿児島中央駅から東・北へ何 km か）→ 下絵の座標


def P(x, y):
    return (OX + SX * x, OY - SY * y)


def PP(pts):
    return [P(x, y) for x, y in pts]


SCHOOL = (480, 124, 66, 34)                     # 玉龍学園の敷地（中心 x, y, 横の半径, 縦の半径）。第1章の結界と同じ場所
LOOK = (297, 262)                               # 城山の展望所。第1章の鉄塔の足もとと同じ場所


def lerp(a, b, t):
    return tuple(int(round(a[i] + (b[i] - a[i]) * t)) for i in range(len(a)))


def ramp(cs, t):
    """色の並び cs の、割合 t（0〜1）の色"""
    t = min(0.9999, max(0.0, t)) * (len(cs) - 1); i = int(t)
    return lerp(cs[i], cs[i + 1], t - i)


def smooth(pts, n=2):
    """角を丸める（チャイキンの方法）"""
    for _ in range(n):
        q = [pts[0]]
        for a, b in zip(pts, pts[1:]):
            q.append((a[0] * 0.75 + b[0] * 0.25, a[1] * 0.75 + b[1] * 0.25))
            q.append((a[0] * 0.25 + b[0] * 0.75, a[1] * 0.25 + b[1] * 0.75))
        q.append(pts[-1]); pts = q
    return pts


def walk(pts, step):
    """折れ線の上を step ずつ進んだ点と、進む向き"""
    out = []; rest = 0.0
    for a, b in zip(pts, pts[1:]):
        L = math.hypot(b[0] - a[0], b[1] - a[1])
        if L == 0:
            continue
        ux, uy = (b[0] - a[0]) / L, (b[1] - a[1]) / L; t = rest
        while t <= L:
            out.append((a[0] + ux * t, a[1] + uy * t, ux, uy)); t += step
        rest = t - L
    return out


def noise(scale, seed, octaves=3):
    """なめらかな乱れ（0〜1）"""
    rs = np.random.RandomState(seed); out = np.zeros((H, W), np.float32); amp = 1.0; tot = 0.0
    for o in range(octaves):
        gw, gh = int(W / scale * 2 ** o) + 3, int(H / scale * 2 ** o) + 3
        g = Image.fromarray((rs.rand(gh, gw) * 255).astype(np.uint8)).resize((W, H), Image.BICUBIC)
        out += np.asarray(g, np.float32) / 255 * amp; tot += amp; amp *= 0.5
    return out / tot


def poly_mask(pts):
    im = Image.new('L', (W, H), 0); ImageDraw.Draw(im).polygon(pts, fill=255)
    return np.asarray(im) > 0


def edge(m):
    """ふち（内側の 1 ドット）"""
    e = np.zeros_like(m)
    e[1:, :] |= m[1:, :] & ~m[:-1, :]; e[:-1, :] |= m[:-1, :] & ~m[1:, :]
    e[:, 1:] |= m[:, 1:] & ~m[:, :-1]; e[:, :-1] |= m[:, :-1] & ~m[:, 1:]
    return e


def rim(m):
    """日の当たる側（左上）のふち"""
    e = np.zeros_like(m); e[1:, :] |= m[1:, :] & ~m[:-1, :]; e[:, 1:] |= m[:, 1:] & ~m[:, :-1]
    return e


def up(m, dy):
    """上へ dy ドットずらす"""
    if dy <= 0:
        return m.copy()
    out = np.zeros_like(m); out[:-dy, :] = m[dy:, :]
    return out


def shift(m, dx, dy):
    """右へ dx、下へ dy ずらす（影に使う）"""
    out = np.zeros_like(m); out[dy:, dx:] = m[:H - dy, :W - dx]
    return out


def blurf(m, r):
    return np.asarray(Image.fromarray((np.clip(m.astype(np.float32), 0, 1) * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(r)), np.float32) / 255


Y, X = np.mgrid[0:H, 0:W].astype(np.float32)


def seg_dist(ax, ay, bx, by):
    vx, vy = bx - ax, by - ay
    t = np.clip(((X - ax) * vx + (Y - ay) * vy) / (vx * vx + vy * vy), 0, 1)
    return np.hypot(X - (ax + t * vx), Y - (ay + t * vy)), t


def poly_dist(pts):
    dd = np.full((H, W), 1e9, np.float32)
    for a, b in zip(pts, pts[1:]):
        dd = np.minimum(dd, seg_dist(a[0], a[1], b[0], b[1])[0])
    return dd


# ---------- 地形（make_world_map.py と同じ） ----------
COAST = [(3.27, 3.6), (3.0, 2.9), (2.85, 2.6), (2.98, 2.5), (2.95, 2.3), (2.75, 2.25), (2.7, 2.2), (2.6, 2.05),
         (2.58, 1.98), (2.95, 1.86), (2.92, 1.74), (2.52, 1.84), (2.5, 1.7),
         (2.52, 1.62), (2.85, 1.5), (2.82, 1.36), (2.47, 1.42), (2.42, 1.2), (2.36, 0.95),
         (2.36, 0.85), (2.75, 0.72), (2.72, 0.56), (2.33, 0.62), (2.3, 0.3),
         (2.3, 0.2), (2.62, 0.1), (2.6, -0.15), (2.26, -0.1), (2.22, -0.5), (2.15, -0.9), (2.1, -1.2)]
coast_px = PP(COAST)
land = poly_mask([(-5, -5)] + coast_px + [(coast_px[-1][0], H + 5), (-5, H + 5)])
SCX, SCY, SRX, SRY = 890.0, 262.0, 122.0, 132.0
_dx, _dy = (X - SCX) / SRX, (Y - SCY) / SRY
_th = np.arctan2(_dy, _dx)
_wob = (1 + 0.05 * np.cos(3 * (_th - np.pi)) + 0.04 * np.cos(5 * (_th - 2.6)) + 0.018 * np.cos(9 * (_th - 1.0)) + 0.010 * np.cos(14 * (_th - 0.3)))
_rr = np.hypot(_dx, _dy) / _wob
island = _rr < 1
NORTH, SOUTH = (886, 236), (892, 286)
_north = np.exp(-(((X - NORTH[0]) / 30) ** 2 + ((Y - NORTH[1]) / 26) ** 2))
_south = np.exp(-(((X - SOUTH[0]) / 27) ** 2 + ((Y - SOUTH[1]) / 24) ** 2))
hs = 0.46 * np.clip(1 - _rr, 0, 1) ** 0.9 + 0.60 * np.maximum(_north, 0.95 * _south) + 0.05 * (noise(34, 5) - 0.5)
SN, SSTEP, SRISE = 12, 0.08, 3


def s_rise(x, y):
    xi, yi = int(min(W - 1, max(0, x))), int(min(H - 1, max(0, y)))
    if not island[yi, xi]:
        return 0
    return SRISE * int(min(SN, max(0, hs[yi, xi] / SSTEP)))


KOT = smooth(PP([(-1.45, 3.1), (-0.8, 2.3), (-0.43, 1.52), (-0.25, 1.0), (-0.09, 0.63), (0.28, 0.22), (0.62, -0.31), (1.19, -0.75), (1.7, -1.05)]), 3)      # 甲突川
INA = smooth(PP([(0.95, 3.6), (1.15, 3.0), (1.25, 2.5), (1.5, 2.15), (2.0, 2.1), (2.45, 2.2), (2.7, 2.2)]), 3)                                            # 稲荷川
dK, dI = poly_dist(KOT), poly_dist(INA)
KX, KY = [p[0] for p in KOT], [p[1] for p in KOT]
n1, n2 = noise(110, 21, 2), noise(30, 22, 3)
pw = np.clip((66 + 80 * (n1 - 0.5) + 0.16 * np.clip(Y - 300, 0, 999) - X) / 20, 0, 1) * np.clip(dK / 36 - 0.25, 0, 1)
_e = ((X - 480) / 96) ** 2 + ((Y - 116) / 70) ** 2
pn = np.clip((84 + 70 * (n1 - 0.5) - Y) / 18, 0, 1) * np.clip(dK / 36 - 0.25, 0, 1) * np.clip(dI / 16 - 0.35, 0, 1) * np.clip((_e - 1) * 3, 0, 1)
_ds, _ts = seg_dist(284, 288, 372, 158)
shiro = np.clip(1 - _ds / (36 - 9 * _ts), 0, 1)
_dn, _tn = seg_dist(372, 158, 388, 112)
shiro = np.maximum(shiro, np.clip(1 - _dn / 17, 0, 1) * 0.75)
taga = np.clip(1 - np.hypot((X - 588) / 24, (Y - 122) / 20), 0, 1)
hl = np.maximum(np.maximum(pw, pn), np.maximum(shiro * 1.15, taga))
hl = np.clip(hl + 0.22 * (n2 - 0.5) * (hl > 0.06), 0, 1) * land
LTHR = (0.26, 0.48, 0.70, 0.90)

# ---------- 海 ----------
solid = land | island
base_f = np.zeros((H, W, 3), np.float32)
n_a, n_b, n_c = blurf(solid, 5), blurf(solid, 16), blurf(solid, 44)
dep = np.clip(1 - (0.42 * n_a + 0.55 * n_b + 0.75 * n_c) * 1.35, 0, 1)      # 0 = 岸、1 = 沖
SEA = np.array([(150, 226, 208), (92, 200, 204), (54, 164, 198), (36, 128, 182), (28, 102, 162), (24, 86, 146)], np.float32)
k = dep ** 0.85 * (len(SEA) - 1); i0 = np.clip(k.astype(int), 0, len(SEA) - 2); f = (k - i0)[..., None]
base_f[:] = SEA[i0] * (1 - f) + SEA[i0 + 1] * f
base_f += ((noise(70, 41, 3) - 0.5) * 22)[..., None] * np.array([0.7, 1.0, 1.0], np.float32)      # 潮のむら
base_f += (np.clip(1 - np.hypot((X - 676) / 250, (Y - 470) / 150), 0, 1) ** 1.6 * 30)[..., None] * np.array([1.0, 0.95, 0.7], np.float32)      # 日の照り返し
base = Image.fromarray(np.clip(base_f, 0, 255).astype(np.uint8), 'RGB')
d = ImageDraw.Draw(base, 'RGBA')


def paint(mask, color, img=None):
    img = img or base
    a = color[3] if len(color) > 3 else 255
    img.paste(Image.new('RGB', (W, H), tuple(color[:3])), (0, 0), Image.fromarray(mask.astype(np.uint8) * a))


def shade(mask_f, color, a):
    """やわらかい影・光（mask_f は 0〜1）"""
    base.paste(Image.new('RGB', (W, H), color), (0, 0), Image.fromarray((np.clip(mask_f, 0, 1) * a).astype(np.uint8)))


def new_layer():
    im = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    return im, ImageDraw.Draw(im)


def comp(layer):
    base.paste(layer, (0, 0), layer)


for thr, a in ((0.52, 120), (0.30, 60)):      # 岸に寄せる白い波
    paint(edge(n_a > thr) & ~solid, (236, 252, 248, a))
for _ in range(1500):      # さざ波（日の側は白く光る）
    x0, y0 = rnd.randint(0, W - 1), rnd.randint(0, H - 1)
    if solid[y0, x0]:
        continue
    s = max(0.0, 1 - math.hypot((x0 - 676) / 250.0, (y0 - 470) / 150.0)); w_ = rnd.randint(2, 7)
    if rnd.random() < 0.20 + 0.7 * s:
        d.line([(x0, y0), (x0 + w_, y0)], fill=(255, 255, 240, int(60 + 130 * s * rnd.random())))
    else:
        d.line([(x0, y0), (x0 + w_, y0)], fill=(16, 78, 140, rnd.randint(24, 56)))

# ---------- 陸の下地 ----------
paint(shift(land, 2, 3) & ~solid, (14, 70, 110, 120))      # 岸壁の影
paint(land, (218, 208, 180, 255))
gnd = noise(16, 3, 3)
paint(land & (gnd > 0.55), (208, 200, 168, 255)); paint(land & (gnd < 0.40), (226, 216, 190, 255))
meadow = land & (noise(46, 9, 3) + 0.25 * blurf(hl > 0.1, 14) > 0.62)
paint(meadow, (176, 192, 130, 255))
paint(edge(land) & (X < W - 1) & (Y > 0) & (Y < H - 1) & (X > 0), (250, 246, 226, 255))

# ---------- 台地と城山 ----------
cover = np.zeros((H, W), bool); NL = len(LTHR)
forest = (shiro > 0.05) | (taga > 0.05)
low = hl >= LTHR[0]
shade(blurf(shift(low, 5, 4), 2.2) * land, (70, 76, 74), 130)      # 丘が落とす影
for k, thr in enumerate(LTHR, 1):
    m = (hl >= thr); t = k / NL
    for dy in range((k - 1) * 2 + 1, k * 2 + 1):
        paint(up(m, dy), lerp((120, 124, 78), (146, 146, 92), t) + (255,))      # 崖
        paint(up(m & forest, dy), lerp((44, 92, 54), (62, 112, 62), t) + (255,))
    top = up(m, k * 2)
    paint(top, lerp((158, 184, 104), (182, 204, 124), t) + (255,))
    paint(up(m & forest, k * 2), lerp((70, 134, 72), (108, 168, 84), t) + (255,))
    paint(rim(top), lerp((206, 222, 150), (236, 244, 178), t) + (int(150 + 60 * t),))
    cover |= top | up(m, (k - 1) * 2)


def tree(x, y, r, c, dr=None):
    """丸い木。左上から日が当たる"""
    dr = dr or d
    dr.ellipse([x - r + 1, y - r * 0.6 + 1, x + r + 2, y + r * 0.8 + 1], fill=(30, 54, 50, 90))
    dr.ellipse([x - r, y - r, x + r, y + r * 0.8], fill=lerp(c, (20, 60, 50), 0.42) + (255,))
    dr.ellipse([x - r, y - r, x + r * 0.5, y + r * 0.35], fill=c + (255,))
    if r >= 1.5:
        dr.point((x - r * 0.4, y - r * 0.5), fill=lerp(c, (250, 252, 190), 0.55) + (255,))


GREENS = [(72, 146, 74), (92, 164, 80), (56, 128, 72), (116, 178, 86), (64, 138, 88)]
plateau = (hl >= LTHR[1] + 0.05) & ~forest
FIELD = [(150, 178, 92), (196, 206, 118), (214, 200, 138), (132, 168, 88), (186, 160, 112), (206, 214, 140)]
wood = noise(38, 57, 3)      # 台地の上の、林のかたまり
for _ in range(900):      # 段々の畑（台地の上。斜めの四角に、うね）
    x0, y0 = rnd.uniform(-10, W + 10), rnd.uniform(-10, H + 10); an = rnd.choice((0.18, 0.18, -0.35, 1.2)); fw, fh = rnd.uniform(9, 24), rnd.uniform(6, 14); ca, sa = math.cos(an), math.sin(an)
    q = [(x0 + ca * u - sa * v, y0 + sa * u + ca * v) for u, v in ((0, 0), (fw, 0), (fw, fh), (0, fh))]
    if not all(0 <= px < W and 0 <= py + 8 < H and plateau[int(py + 8), int(px)] and wood[int(py + 8), int(px)] < 0.56 for px, py in q + [(x0 + ca * fw / 2 - sa * fh / 2, y0 + sa * fw / 2 + ca * fh / 2)]):
        continue
    c = rnd.choice(FIELD); d.polygon(q, fill=c + (255,), outline=lerp(c, (90, 120, 60), 0.35) + (255,))
    for v in np.arange(2.0, fh - 0.5, 2.0):
        d.line([(x0 + ca * 1.5 - sa * v, y0 + sa * 1.5 + ca * v), (x0 + ca * (fw - 1.5) - sa * v, y0 + sa * (fw - 1.5) + ca * v)], fill=lerp(c, (84, 112, 58), 0.24) + (255,))
spots = []
for _ in range(5200):      # 林
    x0, y0 = rnd.uniform(0, W - 1), rnd.uniform(0, H - 1); xi, yi = int(x0), int(y0)
    if plateau[yi, xi] and wood[yi, xi] > 0.565 and rnd.random() < 0.75:
        spots.append((y0, x0, y0 - 8, rnd.uniform(1.4, 2.7), rnd.choice(GREENS)))
for _ in range(11000):
    x0, y0 = rnd.uniform(0, W - 1), rnd.uniform(0, H - 1); xi, yi = int(x0), int(y0); v = hl[yi, xi]
    if v < LTHR[0]:
        continue
    lev = sum(1 for q in LTHR if v >= q)
    if forest[yi, xi]:
        if rnd.random() < 0.62:
            spots.append((y0, x0, y0 - lev * 2, rnd.uniform(1.3, 2.6), rnd.choice(GREENS)))
    elif v < LTHR[1] + 0.05:
        if rnd.random() < 0.30:
            spots.append((y0, x0, y0 - lev * 2, rnd.uniform(1.1, 2.1), rnd.choice(GREENS)))
    elif rnd.random() < 0.10 and 0.50 < wood[yi, xi] < 0.60:
        spots.append((y0, x0, y0 - lev * 2, 0, None))      # 台地の上の家（林のふち）
    elif rnd.random() < 0.05:
        spots.append((y0, x0, y0 - lev * 2, rnd.uniform(1.2, 2.0), rnd.choice(GREENS)))
for (_, x0, y0, r, c) in sorted(spots):
    if c:
        tree(x0, y0, r, c)
    else:
        rc = rnd.choice([(196, 110, 84), (120, 128, 142), (232, 230, 222), (150, 108, 88)]); w_ = rnd.randint(2, 4)
        d.rectangle([x0 + 1, y0 + 1, x0 + w_ + 1, y0 + 3], fill=(60, 66, 60, 90)); d.rectangle([x0, y0, x0 + w_, y0 + 1], fill=rc + (255,)); d.line([(x0, y0 + 2), (x0 + w_, y0 + 2)], fill=(238, 232, 214, 255))

# ---------- 川 ----------
for pts, wd in ((KOT, 13), (INA, 7)):
    d.line(pts, fill=(138, 176, 98, 255), width=wd, joint='curve')            # 川べりの緑
d.line(KOT, fill=(72, 150, 182, 255), width=7, joint='curve'); d.line([(x, y - 1) for x, y in KOT], fill=(104, 188, 212, 255), width=4, joint='curve')
d.line(INA, fill=(72, 150, 182, 255), width=4, joint='curve'); d.line(INA, fill=(120, 198, 216, 255), width=2, joint='curve')
for (x0, y0, ux, uy) in walk(KOT, 5):
    if rnd.random() < 0.6:
        q = rnd.randint(-2, 2); d.line([(x0 + q, y0), (x0 + q + 2, y0)], fill=(238, 252, 250, rnd.randint(120, 220)))

# ---------- 道路・線路・市電 ----------
ROADS = [
    [(0.1, 0.0), (0.65, -0.2), (1.3, -0.38), (2.25, -0.5)], [(0.95, 1.05), (1.42, 0.92), (2.33, 0.7)], [(1.15, 1.32), (1.5, 1.2), (2.38, 1.02)],
    [(2.07, 1.95), (2.45, 2.25), (2.8, 2.75), (3.05, 3.3)], [(1.05, 0.55), (0.7, 0.95), (0.2, 1.25), (-0.25, 1.75), (-0.7, 2.5), (-1.05, 3.2)],
    [(2.07, 1.95), (2.3, 1.2), (2.25, 0.4), (2.15, -0.5), (2.05, -1.25)], [(0.0, 0.0), (-0.6, -0.12), (-1.5, -0.3)],
    [(1.31, 0.74), (1.75, 0.2), (2.0, -0.4), (2.0, -1.25)], [(0.3, 0.22), (0.5, -0.3), (0.75, -0.8), (0.9, -1.25)],
]
TO_SCHOOL = PP([(2.07, 1.95), (1.95, 2.12), (1.85, 2.32)])
TRAMS = [[(2.07, 1.95), (1.62, 1.50), (1.5, 1.2), (1.42, 0.92), (1.31, 0.74), (1.05, 0.55), (0.6, 0.38), (0.3, 0.22), (0.08, 0.05), (0.1, -0.4), (0.2, -0.8), (0.32, -1.25)],
         [(1.05, 0.55), (1.0, 0.1), (1.02, -0.35), (1.15, -0.75), (1.22, -1.25)]]
JR = [[(0.05, -1.3), (0.02, -0.5), (0.0, 0.0), (-0.02, 0.35), (-0.08, 0.62)], [(-0.08, 0.62), (-0.38, 1.05), (-0.6, 1.55), (-0.95, 2.25), (-1.3, 2.8), (-1.5, 3.0)],
      [(-0.08, 0.62), (0.15, 1.0), (0.38, 1.3)], [(1.3, 2.0), (1.7, 2.0), (2.07, 1.95), (2.45, 2.3), (2.75, 2.8), (3.0, 3.4)]]
SHIN = PP([(-1.5, 0.12), (-0.7, 0.06), (0.0, 0.0)])
roads_px = [smooth(PP(r), 2) for r in ROADS] + [TO_SCHOOL]
trams_px = [smooth(PP(r), 1) for r in TRAMS]
jr_px = [smooth(PP(r), 2) for r in JR]


def dash(dr, pts, fill, on=3, off=3, width=1):
    acc = 0.0; draw = True
    for a, b in zip(pts, pts[1:]):
        L = math.hypot(b[0] - a[0], b[1] - a[1])
        if L == 0:
            continue
        t = 0.0
        while t < L - 1e-6:
            need = (on if draw else off) - acc; t2 = min(L, t + need)
            if draw:
                dr.line([(a[0] + (b[0] - a[0]) * t / L, a[1] + (b[1] - a[1]) * t / L), (a[0] + (b[0] - a[0]) * t2 / L, a[1] + (b[1] - a[1]) * t2 / L)], fill=fill, width=width)
            acc += t2 - t; t = t2
            if acc >= (on if draw else off) - 1e-6:
                acc = 0.0; draw = not draw


for r in roads_px:
    d.line(r, fill=(150, 142, 128, 255), width=5, joint='curve')
for r in roads_px:
    d.line(r, fill=(242, 238, 226, 255), width=3, joint='curve')
for r in jr_px + [SHIN]:
    d.line(r, fill=(112, 104, 100, 255), width=3, joint='curve')
for r in jr_px:
    dash(d, r, (240, 236, 226, 255), 3, 2)
d.line(SHIN, fill=(232, 240, 248, 255), width=1)
for r in trams_px:      # 市電（芝生の軌道）
    d.line(r, fill=(238, 234, 220, 255), width=5, joint='curve')
for r in trams_px:
    d.line(r, fill=(120, 184, 92, 255), width=3, joint='curve')
for r in trams_px:
    d.line(r, fill=(206, 226, 186, 255), width=1)

# ---------- 街（斜めの碁盤の目。高さのぶん、上へ伸ばす） ----------
ko = Image.new('L', (W, H), 0); kd = ImageDraw.Draw(ko)
for r in roads_px + trams_px:
    kd.line(r, fill=255, width=6)
for r in jr_px + [SHIN]:
    kd.line(r, fill=255, width=5)
kd.line(KOT, fill=255, width=15); kd.line(INA, fill=255, width=9)
kd.ellipse([SCHOOL[0] - SCHOOL[2] - 6, SCHOOL[1] - SCHOOL[3] - 6, SCHOOL[0] + SCHOOL[2] + 6, SCHOOL[1] + SCHOOL[3] + 8], fill=255)
kd.rectangle([196, 392, 262, 446], fill=255); kd.rectangle([512, 180, 540, 200], fill=255)
flat = land & ~cover & ~(np.asarray(ko) > 0)


def is_flat(x, y):
    xi, yi = int(round(x)), int(round(y))
    if xi < 0 or yi < 0 or xi >= W or yi >= H:
        return xi < 600
    return bool(flat[yi, xi])


def b_height(cx, cy):
    t = math.exp(-((cx - 411) ** 2 + (cy - 333) ** 2) / (2 * 62.0 ** 2)); c = math.exp(-((cx - 236) ** 2 + (cy - 428) ** 2) / (2 * 42.0 ** 2)); k = math.exp(-((cx - 522) ** 2 + (cy - 200) ** 2) / (2 * 34.0 ** 2))
    h = 1.6 + 4.2 * t + 3.2 * c + 1.6 * k + rnd.random() * 1.8
    if rnd.random() < 0.01 + 0.10 * t + 0.08 * c:
        h += rnd.randint(3, 6)
    return h, t, c


HOUSE = [(196, 104, 80), (206, 122, 92), (118, 126, 142), (98, 108, 126), (150, 104, 84), (176, 140, 108), (128, 146, 142), (222, 214, 196)]
TOWN = [(236, 234, 226), (224, 216, 200), (206, 212, 218), (190, 200, 210), (232, 224, 204), (214, 204, 190), (178, 190, 200)]
blocks = []
for (ox, oy), ang, pa, pb, south in (((411, 333), 30, (8, 12), (9, 15), False), ((215, 420), 13, (8, 13), (10, 16), True)):
    bx, by = math.cos(math.radians(ang)), math.sin(math.radians(ang)); ax, ay = -by, bx
    A = [-760]; B = [-760]
    while A[-1] < 760:
        A.append(A[-1] + rnd.randint(*pa))
    while B[-1] < 760:
        B.append(B[-1] + rnd.randint(*pb))
    for i in range(len(A) - 1):
        for j in range(len(B) - 1):
            a0, a1, b0, b1 = A[i], A[i + 1] - 2, B[j], B[j + 1] - 2
            quad = [(ox + ax * u + bx * v, oy + ay * u + by * v) for u, v in ((a0, b0), (a0, b1), (a1, b1), (a1, b0))]
            cx, cy = sum(p[0] for p in quad) / 4, sum(p[1] for p in quad) / 4
            if cx < -20 or cy < -20 or cx > W + 20 or cy > H + 20 or (cy > float(np.interp(cx, KX, KY))) != south or not all(is_flat(px, py) for px, py in quad + [(cx, cy)]):
                continue
            t = math.exp(-((cx - 411) ** 2 + (cy - 333) ** 2) / (2 * 62.0 ** 2)) + math.exp(-((cx - 236) ** 2 + (cy - 428) ** 2) / (2 * 42.0 ** 2))
            if rnd.random() < 0.05 - 0.03 * t:
                blocks.append((cy, 'park', quad, cx, cy)); continue
            cu, cv = [(a0, a1)], [(b0, b1)]      # 街中は大きなビル、まわりは 1 軒ずつの家
            if rnd.random() > t * 1.1:
                if b1 - b0 > 7:
                    m = (b0 + b1) / 2 + rnd.uniform(-1, 1); cv = [(b0, m - 0.7), (m + 0.7, b1)]
                if a1 - a0 > 7 and rnd.random() < 0.8:
                    m = (a0 + a1) / 2 + rnd.uniform(-0.8, 0.8); cu = [(a0, m - 0.7), (m + 0.7, a1)]
            for u0, u1 in cu:
                for v0, v1 in cv:
                    if rnd.random() < 0.06:
                        continue
                    q = [(ox + ax * u + bx * v, oy + ay * u + by * v) for u, v in ((u0, v0), (u0, v1), (u1, v1), (u1, v0))]
                    blocks.append((max(p[1] for p in q), 'home' if len(cv) > 1 or len(cu) > 1 else 'bldg', q, sum(p[0] for p in q) / 4, sum(p[1] for p in q) / 4))
blocks.sort(key=lambda b: b[0])
sl, sd = new_layer()
for (_, kind, quad, cx, cy) in blocks:      # 影（右下へ）
    if kind != 'park':
        h = 2.2 if kind == 'home' else 5
        sd.polygon([(x + h * 0.9, y + h * 0.45) for x, y in quad], fill=(74, 70, 92, 110))
comp(sl)
for (_, kind, quad, cx, cy) in blocks:
    if kind == 'park':
        d.polygon(quad, fill=(150, 192, 108, 255))
        for _ in range(3):
            tree(cx + rnd.uniform(-3, 3), cy + rnd.uniform(-2, 2), rnd.uniform(1.3, 2.2), rnd.choice(GREENS))
        continue
    h, t, c = b_height(cx, cy)
    if kind == 'home':
        h = min(h, 2.6 + 2.2 * t); roof = rnd.choice(HOUSE)
    else:
        roof = rnd.choice(TOWN) if rnd.random() < 0.72 else rnd.choice(HOUSE)
    h = int(round(h)); roof = lerp(roof, (255, 246, 220), rnd.uniform(0, 0.16)); wc = rnd.choice([(244, 240, 228), (236, 226, 208), (226, 232, 236), (240, 228, 214)])
    for i in range(4):      # 手前を向いた壁（左は日なた、右は日かげ）
        p, q = quad[i], quad[(i + 1) % 4]; mx, my = (p[0] + q[0]) / 2 - cx, (p[1] + q[1]) / 2 - cy
        if my <= 0:
            continue
        wall = lerp(wc, (96, 100, 136), 0.40) if mx > 0 else wc
        d.polygon([p, q, (q[0], q[1] - h), (p[0], p[1] - h)], fill=wall + (255,)); L = math.hypot(q[0] - p[0], q[1] - p[1])
        if h >= 4:      # 窓
            for yy in range(2, h, 2):
                for u in np.arange(0.12, 0.95, 2.0 / max(2.0, L)):
                    d.point((p[0] + (q[0] - p[0]) * u, p[1] + (q[1] - p[1]) * u - yy), fill=lerp(wall, (70, 110, 150), 0.62) + (255,))
    top = [(x, y - h) for x, y in quad]; d.polygon(top, fill=roof + (255,))
    for i in range(4):
        p, q = top[i], top[(i + 1) % 4]
        if (p[1] + q[1]) / 2 - (cy - h) < 0:
            d.line([p, q], fill=lerp(roof, (255, 252, 236), 0.55) + (255,))
    if kind == 'home' and roof[0] - roof[2] > 20 or (kind == 'home' and rnd.random() < 0.5):      # 切妻の、棟
        d.line([((top[0][0] + top[3][0]) / 2, (top[0][1] + top[3][1]) / 2), ((top[1][0] + top[2][0]) / 2, (top[1][1] + top[2][1]) / 2)], fill=lerp(roof, (60, 50, 70), 0.35) + (255,))
    elif rnd.random() < 0.35:
        tx, ty = sum(p[0] for p in top) / 4, sum(p[1] for p in top) / 4; d.rectangle([tx - 1, ty - 1, tx + 1, ty], fill=lerp(roof, (120, 130, 150), 0.5) + (255,))
for pts, stp, off in ((KOT, 6, 7.5), (trams_px[0], 11, 4.6), (roads_px[4], 13, 4.2), (roads_px[5], 12, 4.2)):      # 並木（川べりと、大通り）
    for (x0, y0, ux, uy) in walk(pts, stp):
        for s in (-1, 1):
            if rnd.random() < 0.72:
                x1, y1 = x0 - uy * s * off, y0 + ux * s * off
                if 0 < x1 < W and 0 < y1 < H and land[int(y1), int(x1)] and not cover[int(y1), int(x1)]:
                    tree(x1, y1, rnd.uniform(1.2, 1.9), rnd.choice(GREENS))

# 天文館のアーケード（白い屋根）
for ang, n in ((30, 3), (120, 2)):
    ux, uy = math.cos(math.radians(ang)), math.sin(math.radians(ang)); vx, vy = -uy, ux
    for k in range(n):
        o = (k - (n - 1) / 2) * 15; L = 34 - 6 * abs(k - (n - 1) / 2); p = (411 + vx * o - ux * L, 323 + vy * o - uy * L); q = (411 + vx * o + ux * L, 323 + vy * o + uy * L)
        d.line([(p[0] + 1, p[1] + 3), (q[0] + 1, q[1] + 3)], fill=(80, 78, 104, 150), width=4); d.line([p, q], fill=(206, 226, 234, 255), width=4); d.line([(p[0], p[1] - 1), (q[0], q[1] - 1)], fill=(252, 254, 252, 255), width=1)
        for (x0, y0, _, _) in walk([p, q], 4):
            d.point((x0, y0 + 1), fill=(150, 184, 204, 255))

# ---------- 目印の建物 ----------
d.rectangle([203, 400, 211, 450], fill=(80, 78, 100, 110)); d.rectangle([225, 400, 233, 450], fill=(80, 78, 100, 110))
d.rectangle([200, 396, 208, 446], fill=(214, 222, 228, 255), outline=(150, 160, 172, 255)); d.rectangle([222, 396, 229, 446], fill=(214, 222, 228, 255), outline=(150, 160, 172, 255))      # ホームの屋根
for yy in range(399, 445, 4):
    d.point((204, yy), fill=(255, 255, 255, 255)); d.point((225, yy), fill=(255, 255, 255, 255))
d.polygon([(233, 418), (260, 418), (260, 436), (233, 436)], fill=(80, 78, 100, 120))
d.rectangle([231, 406, 255, 426], fill=(236, 232, 222, 255), outline=(170, 162, 150, 255)); d.rectangle([231, 426, 255, 432], fill=(170, 180, 194, 255))      # 駅ビル
for xx in range(234, 254, 3):
    d.point((xx, 429), fill=(84, 130, 164, 255))
WH = (246, 393, 13)      # 観覧車
d.line([(WH[0], WH[1]), (WH[0] - 6, 408)], fill=(236, 236, 236, 255)); d.line([(WH[0], WH[1]), (WH[0] + 6, 408)], fill=(170, 170, 180, 255))
for k in range(8):
    an = k * math.pi / 8
    d.line([(WH[0] - math.cos(an) * WH[2], WH[1] - math.sin(an) * WH[2]), (WH[0] + math.cos(an) * WH[2], WH[1] + math.sin(an) * WH[2])], fill=(255, 255, 255, 120))
d.ellipse([WH[0] - WH[2], WH[1] - WH[2], WH[0] + WH[2], WH[1] + WH[2]], outline=(214, 66, 60, 255))
for k in range(12):
    an = k * math.pi / 6; x0, y0 = WH[0] + math.cos(an) * WH[2], WH[1] + math.sin(an) * WH[2]; d.rectangle([x0 - 1, y0 - 1, x0, y0], fill=((250, 206, 80) if k % 2 else (84, 168, 212)) + (255,))
d.rectangle([516, 187, 541, 197], fill=(80, 78, 100, 110)); d.rectangle([514, 184, 538, 192], fill=(232, 226, 212, 255), outline=(160, 150, 140, 255)); d.line([(514, 184), (538, 184)], fill=(196, 104, 80, 255), width=2)      # 鹿児島駅
d.ellipse([621, 236, 640, 249], fill=(16, 70, 110, 110)); d.ellipse([618, 232, 636, 246], fill=(196, 226, 236, 255), outline=(118, 160, 184, 255)); d.arc([621, 234, 633, 244], 180, 300, fill=(255, 255, 255, 255), width=2)      # 水族館
d.rectangle([598, 207, 614, 213], fill=(80, 78, 100, 110)); d.rectangle([596, 205, 612, 211], fill=(238, 236, 228, 255), outline=(150, 150, 156, 255))
for (x0, y0, x1, y1) in ((612, 190, 646, 198), (585, 327, 616, 338), (566, 404, 598, 418)):      # ふ頭の倉庫
    for xx in range(x0, x1, 8):
        yy = y0 + (xx - x0) * 0.26; d.rectangle([xx + 1, yy + 1, xx + 7, yy + 6], fill=(80, 78, 100, 110)); d.rectangle([xx, yy, xx + 5, yy + 4], fill=rnd.choice([(206, 128, 96), (178, 192, 200), (226, 220, 204)]) + (255,), outline=(120, 116, 120, 255))
for a, b in (((666, 250), (672, 300)), ((652, 356), (650, 392))):      # 沖の防波堤
    d.line([(a[0] + 1, a[1] + 2), (b[0] + 1, b[1] + 2)], fill=(14, 70, 110, 120), width=2); d.line([a, b], fill=(226, 224, 214, 255), width=2); d.rectangle([a[0] - 1, a[1] - 3, a[0] + 1, a[1]], fill=(220, 70, 60, 255)); d.rectangle([b[0] - 1, b[1] - 3, b[0] + 1, b[1]], fill=(250, 250, 250, 255))


def bridge(i, w_=11):
    """甲突川にかかる、ふつうの橋（川の曲がりに合わせて、直角に）"""
    n = len(KOT); a, b = KOT[max(0, i - 2)], KOT[min(n - 1, i + 2)]; ux, uy = b[0] - a[0], b[1] - a[1]; L = math.hypot(ux, uy); ux, uy = ux / L, uy / L; x, y = KOT[i]
    p, q = (x + uy * w_, y - ux * w_), (x - uy * w_, y + ux * w_)
    d.line([(p[0] + 1, p[1] + 3), (q[0] + 1, q[1] + 3)], fill=(24, 74, 104, 150), width=4); d.line([p, q], fill=(168, 158, 142, 255), width=5); d.line([p, q], fill=(244, 238, 222, 255), width=3)


for frac in (0.17, 0.30, 0.41, 0.68, 0.78):
    bridge(int(frac * (len(KOT) - 1)))
_a, _b = (6, 532), (297, 262); _L = math.hypot(_b[0] - _a[0], _b[1] - _a[1]); BU = ((_b[0] - _a[0]) / _L, (_b[1] - _a[1]) / _L)      # 第1章で、水道橋がまたぐ所（同じ線の上）に、古い石の橋
BR = min(KOT, key=lambda q: abs((q[0] - _a[0]) * BU[1] - (q[1] - _a[1]) * BU[0]))
_p, _q = (BR[0] - BU[0] * 17, BR[1] - BU[1] * 17), (BR[0] + BU[0] * 17, BR[1] + BU[1] * 17)
d.line([(_p[0] + 2, _p[1] + 6), (_q[0] + 2, _q[1] + 6)], fill=(24, 74, 104, 130), width=5)
d.line([(_p[0], _p[1] + 3), (_q[0], _q[1] + 3)], fill=(150, 138, 122, 255), width=7)
for k in (-7, 0, 7):      # 三つのアーチ
    x0, y0 = BR[0] + BU[0] * k + 1, BR[1] + BU[1] * k + 5; d.ellipse([x0 - 2.4, y0 - 2.4, x0 + 2.4, y0 + 2.4], fill=(40, 92, 122, 255))
d.line([_p, _q], fill=(196, 184, 162, 255), width=8); d.line([_p, _q], fill=(246, 238, 218, 255), width=5)
for k in range(-16, 17, 4):      # 石の欄干
    for s_ in (-1, 1):
        x0, y0 = BR[0] + BU[0] * k - BU[1] * s_ * 4, BR[1] + BU[1] * k + BU[0] * s_ * 4; d.point((x0, y0), fill=(140, 126, 108, 255)); d.point((x0, y0 - 1), fill=(255, 250, 236, 255))

# ---------- 桜島 ----------
paint(shift(island, 4, 5) & ~solid, (14, 62, 104, 110))
gx, gy = np.gradient(np.asarray(Image.fromarray((np.clip(hs, 0, 1.3) / 1.3 * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(3)), np.float32), axis=(1, 0))
lit = np.clip(0.5 + 0.22 * (gx * 0.8 + gy * 0.6), 0, 1)      # 左上からの日（西の斜面が明るい）
ISL = [(112, 158, 88), (126, 156, 92), (146, 150, 100), (160, 142, 108), (156, 130, 108), (150, 124, 110), (164, 140, 126), (184, 164, 150)]
for k in range(0, SN + 1):
    m = island & (hs >= k * SSTEP) if k else island; t = k / SN
    for dy in range(max(0, (k - 1) * SRISE + 1), k * SRISE + 1):
        paint(up(m, dy), lerp(ramp(ISL, t), (72, 60, 74), 0.42) + (255,))
    top = up(m, k * SRISE); paint(top, ramp(ISL, t) + (255,))
    lt = np.zeros_like(lit); s = k * SRISE; lt[:H - s, :] = lit[s:, :] if s else lit
    shade(top * np.clip((lt - 0.5) * 2, 0, 1), (255, 236, 190), 120); shade(top * np.clip((0.5 - lt) * 2, 0, 1), (62, 56, 92), 150)
    paint(rim(top), lerp(ramp(ISL, t), (255, 248, 220), 0.6) + (170,))
paint(rim(island), (244, 244, 224, 255))
dots = []
for _ in range(2600):
    x0, y0 = rnd.uniform(762, W - 1), rnd.uniform(118, 398); xi, yi = int(x0), int(y0)
    if island[yi, xi]:
        dots.append((y0, x0, hs[yi, xi]))
for (y0, x0, v) in sorted(dots):
    y1 = y0 - s_rise(x0, y0)
    if v < 0.16:
        if rnd.random() < 0.72:
            tree(x0, y1, rnd.uniform(1.1, 2.0), rnd.choice(GREENS))
        elif rnd.random() < 0.35:
            d.rectangle([x0, y1, x0 + 2, y1 + 1], fill=rnd.choice([(196, 104, 80), (236, 232, 222), (120, 128, 142)]) + (255,))
    elif v < 0.34:
        if rnd.random() < 0.42:
            tree(x0, y1, rnd.uniform(1.0, 1.6), lerp(rnd.choice(GREENS), (140, 140, 90), 0.3))
    elif rnd.random() < 0.5:
        d.point((x0, y1), fill=rnd.choice([(108, 88, 86), (196, 176, 154), (92, 76, 82)]) + (150,))
CR = (SOUTH[0], SOUTH[1] - s_rise(*SOUTH))
for pts in ([(0, 3), (14, 20), (26, 44), (40, 72)], [(-2, 3), (-16, 18), (-34, 40), (-52, 66)], [(2, 4), (4, 30), (-4, 58)], [(-8, -20), (-26, -10), (-46, 6)]):      # 谷すじ
    g = smooth([(SOUTH[0] + px, SOUTH[1] + py) for px, py in pts], 2); g = [(x, y - s_rise(x, y)) for x, y in g]; d.line(g, fill=(94, 78, 86, 170), width=2); d.line([(x - 1, y) for x, y in g], fill=(204, 184, 160, 130), width=1)
d.ellipse([CR[0] - 7, CR[1] - 5, CR[0] + 7, CR[1] + 4], fill=(104, 84, 82, 255), outline=(206, 188, 170, 255)); d.ellipse([CR[0] - 4, CR[1] - 2, CR[0] + 5, CR[1] + 3], fill=(66, 52, 60, 255))
d.rectangle([760, 262, 770, 265], fill=(238, 236, 226, 255)); d.line([(760, 266), (770, 266)], fill=(150, 150, 160, 255))
dash(d, smooth([(600, 216), (640, 232), (700, 250), (764, 264)], 2), (255, 255, 255, 150), 4, 5)      # フェリーの航路

# ---------- 城山の展望所（第1章では、ここに鉄塔が立つ） ----------
lx, ly = LOOK; ly -= 8
d.ellipse([lx - 17, ly - 6, lx + 19, ly + 9], fill=(28, 66, 48, 130)); d.ellipse([lx - 17, ly - 9, lx + 17, ly + 6], fill=(150, 128, 98, 255)); d.ellipse([lx - 17, ly - 10, lx + 17, ly + 4], fill=(240, 230, 206, 255), outline=(176, 156, 122, 255))
for k in range(18):      # 手すり
    an = math.pi * k / 17; x0, y0 = lx + 16 * math.cos(an), ly - 3 + 7 * math.sin(an); d.line([(x0, y0 - 3), (x0, y0)], fill=(150, 104, 78, 255))
d.arc([lx - 16, ly - 13, lx + 16, ly + 1], 0, 180, fill=(196, 146, 108, 255))
d.polygon([(lx - 7, ly - 8), (lx + 7, ly - 8), (lx + 4, ly - 13), (lx - 4, ly - 13)], fill=(196, 104, 80, 255)); d.line([(lx - 5, ly - 8), (lx - 5, ly - 4)], fill=(120, 88, 72, 255)); d.line([(lx + 5, ly - 8), (lx + 5, ly - 4)], fill=(120, 88, 72, 255))      # あずまや
path = smooth([(lx + 12, ly + 3), (330, 276), (344, 262), (366, 268)], 2); d.line(path, fill=(232, 220, 190, 255), width=2)      # ふもとへの道

# ---------- 玉龍学園（結界は、まだない） ----------
cx, cy, rx, ry = SCHOOL
d.ellipse([cx - rx + 1, cy - ry + 3, cx + rx + 3, cy + ry + 3], fill=(86, 104, 74, 150)); d.ellipse([cx - rx, cy - ry, cx + rx, cy + ry], fill=(158, 194, 112, 255), outline=(216, 230, 166, 255)); d.ellipse([cx - rx + 6, cy - ry + 4, cx + rx - 6, cy + ry - 3], fill=(226, 216, 188, 255))


def hall(x, y, w_, dp, h, roof=(232, 234, 232), n=4, band=None):
    """校舎。x, y = 屋上の左上、w_ × dp = 屋上の広さ、h = 壁の高さ"""
    d.polygon([(x + 3, y + dp + h), (x + w_ + 5, y + dp + h), (x + w_ + 5, y + h * 0.5 + 2), (x + w_, y + 2)], fill=(74, 72, 96, 120))
    d.rectangle([x, y + dp, x + w_, y + dp + h], fill=(240, 232, 214, 255)); d.rectangle([x, y, x + w_, y + dp], fill=roof + (255,)); d.line([(x, y), (x + w_, y)], fill=(255, 255, 255, 255)); d.line([(x, y), (x, y + dp + h)], fill=(255, 255, 255, 255)); d.line([(x, y + dp), (x + w_, y + dp)], fill=(170, 168, 170, 255)); d.line([(x + w_, y), (x + w_, y + dp + h)], fill=(150, 146, 156, 255))
    for yy in range(int(y + dp + 2), int(y + dp + h), 3):
        if band:
            d.line([(x + 1, yy + 1), (x + w_ - 1, yy + 1)], fill=band + (255,))
        for xx in range(int(x + 2), int(x + w_ - 1), 2 if n == 2 else 3):
            d.point((xx, yy), fill=(86, 140, 176, 255))


hall(452, 98, 50, 5, 8, n=2, band=(222, 158, 122))                                  # 2号館
hall(506, 102, 18, 5, 8, band=(222, 158, 122))                                      # 本館
hall(424, 107, 74, 5, 9, n=2, band=(222, 158, 122))                                 # 1号館（いちばん長い校舎）
hall(504, 118, 24, 4, 7, band=(222, 158, 122))                                      # 3号館
hall(500, 132, 26, 8, 6, roof=(120, 168, 178))                                      # 体育館
hall(504, 147, 14, 5, 3, roof=(196, 208, 206))                                      # 第2体育館
d.ellipse([428, 125, 496, 152], fill=(234, 214, 170, 255), outline=(250, 240, 212, 255)); d.ellipse([436, 128, 488, 148], outline=(255, 255, 255, 230)); d.line([(462, 129), (462, 148)], fill=(255, 255, 255, 200))      # グラウンド
for (x0, y0) in ((420, 118), (422, 128), (420, 138), (428, 150), (438, 154), (450, 156), (476, 156), (488, 155), (534, 112), (537, 122), (536, 132), (532, 144), (526, 152), (446, 94), (438, 98), (508, 96), (528, 102), (498, 122), (499, 128)):
    tree(x0, y0, rnd.uniform(2.0, 2.9), rnd.choice(GREENS))
d.line([(cx - 22, 94), (cx - 22, 108)], fill=(236, 236, 240, 255)); d.polygon([(cx - 21, 94), (cx - 12, 96), (cx - 21, 99)], fill=(44, 58, 138, 255)); d.point((cx - 18, 96), fill=(255, 214, 106, 255))      # 校旗
bx_ = 507; by_ = int(round(float(np.interp(bx_, [p[0] for p in INA], [p[1] for p in INA])))); d.line([(bx_ - 5, by_ + 3), (bx_ + 3, by_ - 5)], fill=(150, 140, 124, 255), width=5); d.line([(bx_ - 5, by_ + 3), (bx_ + 3, by_ - 5)], fill=(248, 242, 226, 255), width=3)      # 学園へ渡る橋（通れる）

# ---------- 光・紙の地図らしさ ----------
a = np.asarray(base, np.float32)
sun = np.clip(1 - np.hypot((X - 120) / 900, (Y + 40) / 620), 0, 1)[..., None]
a = a * (0.94 + 0.10 * sun) + sun * np.array([16, 12, 2], np.float32)      # 左上から、あたたかい日ざし
a = a + ((noise(3, 71, 1) - 0.5) * 7)[..., None]
base = Image.fromarray(np.clip(a, 0, 255).astype(np.uint8), 'RGB'); d = ImageDraw.Draw(base, 'RGBA')
ho, hd = new_layer()
for x in range(0, W, 40):
    hd.line([(x, 0), (x, H)], fill=(255, 255, 255, 12 if x % 200 else 26))
for y in range(20, H, 40):
    hd.line([(0, y), (W, y)], fill=(255, 255, 255, 12 if (y - 20) % 200 else 26))
for (x, y, sx, sy) in ((6, 6, 1, 1), (W - 7, 6, -1, 1), (6, H - 7, 1, -1), (W - 7, H - 7, -1, -1)):
    hd.line([(x, y), (x + 26 * sx, y)], fill=(255, 250, 230, 220)); hd.line([(x, y), (x, y + 26 * sy)], fill=(255, 250, 230, 220)); hd.line([(x + 3 * sx, y + 3 * sy), (x + 16 * sx, y + 3 * sy)], fill=(214, 164, 84, 230)); hd.line([(x + 3 * sx, y + 3 * sy), (x + 3 * sx, y + 16 * sy)], fill=(214, 164, 84, 230))
NX, NY = 920, 48      # 方位（北が上）
hd.ellipse([NX - 14, NY - 14, NX + 14, NY + 14], fill=(20, 60, 100, 70), outline=(255, 248, 224, 220))
for k in range(8):
    an = k * math.pi / 4; r1 = 13 if k % 2 == 0 else 8
    hd.polygon([(NX + math.sin(an) * r1, NY - math.cos(an) * r1), (NX + math.sin(an + 0.7) * 2.4, NY - math.cos(an + 0.7) * 2.4), (NX + math.sin(an - 0.7) * 2.4, NY - math.cos(an - 0.7) * 2.4)], fill=((222, 92, 72, 255) if k == 0 else (255, 250, 232, 240) if k % 2 == 0 else (214, 164, 84, 230)))
for seg in (((NX - 3, NY - 19), (NX - 3, NY - 26)), ((NX - 3, NY - 26), (NX + 3, NY - 19)), ((NX + 3, NY - 19), (NX + 3, NY - 26))):
    hd.line(seg, fill=(255, 252, 238, 255))
comp(ho)
vg = Image.new('L', (W, H), 0); ImageDraw.Draw(vg).ellipse([-190, -150, W + 190, H + 150], fill=255)
vg = vg.filter(ImageFilter.GaussianBlur(90)); dark = Image.new('RGBA', (W, H), (36, 40, 74, 255)); dark.putalpha(vg.point(lambda v: int((255 - v) * 0.34))); comp(dark)

if '--lines' in sys.argv:      # 62_map6.js に写す、動く物の道すじ（下絵の座標）
    sys.argv.remove('--lines')
    for nm, ls in (('TRAM', trams_px), ('JR', jr_px), ('FERRY', [smooth([(600, 216), (640, 232), (700, 250), (764, 264)], 2)])):
        print(nm, '[' + ', '.join('[' + ', '.join('[%d, %d]' % (round(x), round(y)) for x, y in l) + ']' for l in ls) + ']')
    print('CR', CR, 'BR', BR, 'KOT', [(round(x), round(y)) for x, y in KOT[::6]])
out = base.convert('RGB')
if len(sys.argv) > 1:
    out.save(sys.argv[1])
path = os.path.join(HERE, 'js', '09_map6_art.js')
if os.path.isdir(os.path.dirname(path)):
    buf = io.BytesIO(); out.save(buf, 'WEBP', quality=90, method=6)
    with open(path, 'w', encoding='utf-8', newline='\n') as f:
        f.write('// make_world_map6.py が生成したファイル（手で編集しない）。第6章のマップ（62_map.js の CH[5]）の下絵（960x540）。第1章の下絵と、形も場所も同じ\n'
                'window.REBELL_MAP6 = "data:image/webp;base64,%s";\n' % base64.b64encode(buf.getvalue()).decode('ascii'))
    print('map6', out.size, len(buf.getvalue()) // 1024, 'KB ->', path)
else:
    print('map6', out.size, '(js は書き出していない)')

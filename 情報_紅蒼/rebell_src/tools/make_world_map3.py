# -*- coding: utf-8 -*-
"""第3章のマップ（62_map.js）の下絵を描いて、js/09_map3_art.js を作る。
使い方:  python rebell_src/tools/make_world_map3.py [確認用の PNG の出力先]

サイバーパンクの奄美大島を、北を上にして真上から見た作戦図（960x540 のドット絵。描き方は第1章・第2章と同じ）。
  右上 = 笠利（空港・あやまる岬）と龍郷、中央の上 = 名瀬、中央 = 深い森（金作原・湯湾岳）、右下の入り江 = 住用のマングローブ、
  左下 = 古仁屋と大島海峡、その下に加計呂麻島。左上（東シナ海）に題の枠、右下（太平洋）に説明の枠が入る。
  場所は、経度・緯度を P() で下絵の座標に直す。縦は 1km = 8.7 ドット、横は 1km = 13 ドット（横に引きのばしてある）。
ステージのマス（62_map.js の第3章の PATH と合わせる。2026-12-02 にユーザーが選んだ 5 つ）:
  名瀬（フェリーで上陸）→ 大浜海岸 → 金作原の原生林 → 住用のマングローブ → 古仁屋。
道のり・マス・地名の文字は、ここでは描かない（ゲームの中で描く）。
"""
import base64, io, math, os, random, sys
import numpy as np
from PIL import Image, ImageChops, ImageDraw, ImageFilter

HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))      # rebell_src
W, H = 960, 540
rnd = random.Random(37)
PINK, CYAN, AMBER, RED = (255, 79, 176), (55, 230, 255), (255, 214, 120), (255, 60, 90)

LON0, LAT0, KX, KY = 129.05, 28.56, 1280.0, 964.0      # 左上の経度・緯度と、1 度あたりのドット数
KMX, KMY = 13.06, 8.69                                 # 1km あたりのドット数（横・縦）


def P(lon, lat):
    return ((lon - LON0) * KX, (LAT0 - lat) * KY)


def PP(pts):
    return [P(a, b) for a, b in pts]


def lerp(a, b, t):
    return tuple(int(round(a[i] + (b[i] - a[i]) * t)) for i in range(len(a)))


def smooth(pts, n=2):
    for _ in range(n):
        q = [pts[0]]
        for a, b in zip(pts, pts[1:]):
            q.append((a[0] * 0.75 + b[0] * 0.25, a[1] * 0.75 + b[1] * 0.25))
            q.append((a[0] * 0.25 + b[0] * 0.75, a[1] * 0.25 + b[1] * 0.75))
        q.append(pts[-1]); pts = q
    return pts


def noise(scale, seed, octaves=3):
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
    e = np.zeros_like(m)
    e[1:, :] |= m[1:, :] & ~m[:-1, :]; e[:-1, :] |= m[:-1, :] & ~m[1:, :]
    e[:, 1:] |= m[:, 1:] & ~m[:, :-1]; e[:, :-1] |= m[:, :-1] & ~m[:, 1:]
    return e


def up(m, dy):
    if dy <= 0:
        return m.copy()
    out = np.zeros_like(m); out[:-dy, :] = m[dy:, :]
    return out


def blurf(m, r):
    return np.asarray(Image.fromarray(m.astype(np.uint8) * 255).filter(ImageFilter.GaussianBlur(r)), np.float32) / 255


Y, X = np.mgrid[0:H, 0:W].astype(np.float32)


def blob(lon, lat, rkm, h=1.0):
    x, y = P(lon, lat)
    return np.clip(1 - np.hypot((X - x) / (rkm * KMX), (Y - y) / (rkm * KMY)), 0, 1) * h


def gauss(lon, lat, rkm):
    x, y = P(lon, lat)
    return np.exp(-(((X - x) / (rkm * KMX)) ** 2 + ((Y - y) / (rkm * KMY)) ** 2))


def ell_mask(lon, lat, rx, ry):
    x, y = P(lon, lat)
    return ((X - x) / rx) ** 2 + ((Y - y) / ry) ** 2 < 1


# ---------- 地形: 陸・海（岸は、北の笠利崎から時計まわり） ----------
AMAMI = [(129.693, 28.530), (129.712, 28.505), (129.722, 28.478), (129.716, 28.450), (129.718, 28.425), (129.705, 28.405), (129.688, 28.392),      # 笠利崎・あやまる岬・空港・土浜
         (129.668, 28.392), (129.650, 28.385), (129.632, 28.372), (129.615, 28.360), (129.598, 28.352), (129.578, 28.346), (129.560, 28.332),      # 赤尾木の地峡・戸口・小湊
         (129.540, 28.322), (129.520, 28.308), (129.500, 28.298), (129.478, 28.285), (129.462, 28.272), (129.445, 28.268), (129.428, 28.262),      # 和瀬・住用湾
         (129.422, 28.252), (129.440, 28.245), (129.458, 28.232), (129.462, 28.215), (129.440, 28.205), (129.418, 28.195), (129.395, 28.180),      # 市崎・嘉徳
         (129.378, 28.165), (129.385, 28.148), (129.392, 28.130), (129.388, 28.115), (129.370, 28.118), (129.352, 28.128), (129.338, 28.135),      # 節子・ホノホシ・皆津崎
         (129.322, 28.140), (129.308, 28.148), (129.292, 28.155), (129.278, 28.168), (129.262, 28.172), (129.248, 28.185), (129.232, 28.190),      # 古仁屋・大島海峡の北の岸
         (129.222, 28.205), (129.205, 28.212), (129.190, 28.225), (129.172, 28.232), (129.152, 28.240), (129.132, 28.252), (129.140, 28.268),      # 久慈・西古見・曽津高崎
         (129.160, 28.278), (129.180, 28.288), (129.205, 28.282), (129.235, 28.280), (129.265, 28.282), (129.295, 28.285), (129.312, 28.290),      # 焼内湾（南の岸 → 奥の湯湾）
         (129.300, 28.300), (129.270, 28.300), (129.240, 28.302), (129.215, 28.308), (129.200, 28.320), (129.215, 28.335), (129.238, 28.338),      # 焼内湾（北の岸）・名音
         (129.262, 28.345), (129.288, 28.352), (129.312, 28.352), (129.335, 28.360), (129.358, 28.362), (129.378, 28.372), (129.398, 28.382),      # 大和村の海岸・国直
         (129.420, 28.385), (129.440, 28.390), (129.452, 28.405), (129.468, 28.412), (129.482, 28.405), (129.488, 28.390), (129.492, 28.378),      # 知名瀬・大浜・名瀬港
         (129.502, 28.380), (129.506, 28.395), (129.515, 28.410), (129.535, 28.420), (129.555, 28.428), (129.570, 28.442), (129.580, 28.458),      # 大熊・有良・芦花部
         (129.590, 28.470), (129.596, 28.455), (129.592, 28.435), (129.586, 28.415), (129.598, 28.412), (129.606, 28.432), (129.612, 28.455),      # 龍郷湾
         (129.616, 28.480), (129.622, 28.500), (129.635, 28.492), (129.640, 28.470), (129.645, 28.445), (129.652, 28.425), (129.660, 28.410),      # 今井崎・笠利湾
         (129.672, 28.418), (129.675, 28.440), (129.668, 28.458), (129.672, 28.480), (129.680, 28.505), (129.685, 28.522)]                           # 赤木名・笠利の西の岸
KAKEROMA = [(129.345, 28.115), (129.320, 28.100), (129.290, 28.075), (129.250, 28.070), (129.235, 28.085), (129.200, 28.090), (129.175, 28.115), (129.160, 28.140),
            (129.175, 28.160), (129.200, 28.155), (129.215, 28.135), (129.240, 28.142), (129.260, 28.125), (129.285, 28.135), (129.305, 28.120), (129.330, 28.130)]
_cn = noise(13, 71, 3) - 0.5      # 岸を入り組ませる（リアス式の入り江）
ama = (blurf(poly_mask(PP(AMAMI)), 6) + 1.0 * _cn) > 0.5
kak = (blurf(poly_mask(PP(KAKEROMA)), 6) + 1.0 * _cn) > 0.5
isles = ell_mask(129.225, 28.292, 12, 6) | ell_mask(129.23, 28.03, 26, 9) | ell_mask(129.148, 28.045, 14, 12) | ell_mask(129.365, 28.098, 5, 3)      # 枝手久島・請島・与路島・小さな島
land = ama | kak | isles
solid = land.copy()

# ステージのマス（62_map.js の PATH と合わせる）
NAZE, OHAMA, KINSAKU, MANGRO, KONIYA = P(129.495, 28.376), P(129.455, 28.401), P(129.445, 28.338), P(129.412, 28.256), P(129.310, 28.150)

# ---------- 町の広がり ----------
TOWNS = [(129.497, 28.372, 1.6, 1.0), (129.505, 28.385, 1.0, 0.9), (129.485, 28.360, 1.0, 0.7), (129.520, 28.398, 0.8, 0.6),       # 名瀬
         (129.310, 28.152, 1.0, 0.9), (129.295, 28.160, 0.6, 0.5),                                                                # 古仁屋
         (129.668, 28.452, 0.8, 0.6), (129.700, 28.430, 0.9, 0.5), (129.672, 28.400, 0.7, 0.5), (129.700, 28.490, 0.6, 0.35),      # 赤木名・空港のあたり・赤尾木
         (129.590, 28.405, 0.7, 0.5), (129.620, 28.385, 0.6, 0.4), (129.555, 28.340, 0.5, 0.35),                                   # 龍郷・小湊
         (129.415, 28.262, 0.5, 0.4), (129.310, 28.292, 0.5, 0.4), (129.335, 28.355, 0.5, 0.35), (129.260, 28.105, 0.4, 0.25)]      # 住用・湯湾・大和・加計呂麻
urb = np.zeros((H, W), np.float32)
for lon, lat, r, s in TOWNS:
    urb = np.maximum(urb, gauss(lon, lat, r) * s)

# ---------- 山と平地: 高さの場（島のほとんどが山。北の笠利だけ平ら） ----------
n1, n2, n3 = noise(110, 51, 2), noise(24, 52, 3), noise(42, 53, 3)
near_land = blurf(land, 9)
ridge = 1 - np.abs(2 * n3 - 1)
hl = np.clip((near_land - 0.60) / 0.30, 0, 1) * np.clip(0.36 + 0.62 * n1 + 0.5 * (ridge - 0.5), 0, 1.15)
flat = poly_mask(PP([(129.640, 28.385), (129.660, 28.40), (129.650, 28.45), (129.66, 28.50), (129.69, 28.53), (129.725, 28.48), (129.72, 28.42), (129.70, 28.39), (129.67, 28.385)]))
MGX, MGY = MANGRO
delta = ((X - MGX) / 26.0) ** 2 + ((Y - (MGY - 2)) / 13.0) ** 2 < 1      # 住用川・役勝川の河口（マングローブ）
hl = hl * (1 - 0.92 * blurf(flat | delta, 5)) * (1 - 0.9 * np.clip(urb * 1.5, 0, 1))
for b in (blob(129.321, 28.297 + 0.022, 2.4, 1.0),      # 湯湾岳（島でいちばん高い）
          blob(129.445, 28.335, 2.2, 0.72), blob(129.40, 28.31, 2.6, 0.8), blob(129.36, 28.22, 2.4, 0.8), blob(129.53, 28.36, 1.8, 0.62),
          blob(129.27, 28.24, 2.0, 0.72), blob(129.20, 28.255, 1.6, 0.6), blob(129.61, 28.40, 1.2, 0.5), blob(129.25, 28.105, 1.3, 0.55), blob(129.19, 28.13, 1.0, 0.5)):
    hl = np.maximum(hl, b * blurf(land, 4))
hl = np.clip(hl + 0.2 * (n2 - 0.5) * (hl > 0.06), 0, 1) * land * ~delta
LTHR = (0.14, 0.27, 0.40, 0.54, 0.68, 0.84)

# ---------- 下地: 海（サンゴの海。岸の近くは明るい） ----------
near = blurf(solid, 16)
sea = np.zeros((H, W, 3), np.float32)
for i, (c0, c1) in enumerate(zip((5, 12, 38), (14, 70, 112))):
    sea[..., i] = c0 + (c1 - c0) * np.clip(near * 1.7, 0, 1)
base = Image.fromarray(sea.astype(np.uint8), 'RGB')
d = ImageDraw.Draw(base, 'RGBA')
lights = Image.new('RGBA', (W, H), (0, 0, 0, 0)); ld = ImageDraw.Draw(lights)


def paint(mask, color, img=None):
    img = img or base
    a = color[3] if len(color) > 3 else 255
    src = Image.new(img.mode, (W, H), tuple(color[:3]) + ((255,) if img.mode == 'RGBA' else ()))
    img.paste(src, (0, 0), Image.fromarray(mask.astype(np.uint8) * a))


def new_layer():
    im = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    return im, ImageDraw.Draw(im)


def comp(layer):
    base.paste(layer, (0, 0), layer)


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


# 紅い月の映りこみ（太平洋がわ）
MOON = (770, 282, 27)
ml, md = new_layer()
md.ellipse([MOON[0] - MOON[2], MOON[1] - MOON[2], MOON[0] + MOON[2], MOON[1] + MOON[2]], fill=(214, 34, 70, 235))
md.ellipse([MOON[0] - 18, MOON[1] - 16, MOON[0] - 2, MOON[1] - 4], fill=(236, 70, 96, 235))
for yy in range(MOON[1] - MOON[2], MOON[1] + MOON[2] + 44, 1):
    k = (yy - (MOON[1] - MOON[2])) / (2.0 * MOON[2])
    if (yy % 4 == 3) or (k > 0.55 and yy % 3 == 0) or (k > 0.85 and yy % 2 == 0):
        md.line([(MOON[0] - 60, yy), (MOON[0] + 60, yy)], fill=(0, 0, 0, 0))
for i in range(24):
    yy = MOON[1] + MOON[2] + 2 + i * 2; w = max(2, 22 - i) + rnd.randint(-3, 3)
    md.line([(MOON[0] - w + rnd.randint(-4, 4), yy), (MOON[0] + w + rnd.randint(-4, 4), yy)], fill=(214, 34, 70, max(0, 150 - i * 6)))
mg, mgd = new_layer(); mgd.ellipse([MOON[0] - 48, MOON[1] - 48, MOON[0] + 48, MOON[1] + 58], fill=(255, 40, 80, 64))
comp(mg.filter(ImageFilter.GaussianBlur(20))); comp(ml)

# サンゴ礁（岸をふちどる、明るい浅瀬と白い波の線）・等深線・さざ波
reef = (near > 0.30) & ~solid
rn = noise(18, 61, 2)
paint(reef & (rn > 0.42), (30, 150, 170, 150))
paint(edge(near > 0.30) & ~solid & (rn > 0.36), (200, 255, 245, 210)); paint(edge(near > 0.30) & ~solid & (rn > 0.36), (120, 255, 230, 110), lights)
for thr, a in ((0.14, 44), (0.05, 24)):
    paint(edge(near > thr) & ~solid, (90, 200, 255, a))
for _ in range(1100):
    x0, y0 = rnd.randint(0, W - 1), rnd.randint(0, H - 1)
    if not solid[y0, x0]:
        d.line([(x0, y0), (x0 + rnd.randint(2, 7), y0)], fill=rnd.choice([(70, 150, 255), (90, 230, 240), (255, 90, 160)]) + (rnd.randint(26, 70),))

# ---------- 陸の下地・畑・山（深い亜熱帯の森） ----------
paint(land, (24, 20, 56, 255))
gnd = noise(14, 3, 2)
paint(land & (gnd > 0.56), (30, 24, 64, 255))
f1, f2 = noise(24, 41, 2), noise(40, 42, 2)
field = ama & (hl < 0.2) & (urb < 0.3) & ~delta      # さとうきび畑（笠利）
paint(field, (22, 40, 50, 255))
for ang, sel in ((0.5, f1 > 0.52), (-0.9, f1 <= 0.52)):
    st = ((X * math.cos(ang) + Y * math.sin(ang)) % 4) < 1.3
    paint(field & sel & st & (f2 > 0.34), (60, 140, 96, 130))
    paint(field & sel & st & (f2 > 0.60), (150, 230, 140, 90))
cover = np.zeros((H, W), bool)
NL = len(LTHR)
for k, thr in enumerate(LTHR, 1):
    m = (hl >= thr); t = k / NL
    for dy in range((k - 1) * 2 + 1, k * 2 + 1):
        paint(up(m, dy), lerp((10, 58, 52), (36, 132, 96), t) + (255,))
    top = up(m, k * 2)
    paint(top, lerp((6, 26, 34), (36, 116, 72), t ** 1.3) + (255,))
    paint(edge(top), lerp((34, 108, 110), (130, 240, 200), t) + (int(90 + 120 * t),))
    cover |= top | up(m, (k - 1) * 2)
hill_top = up(hl >= LTHR[0], 2)
for _ in range(26000):      # 木立ち
    x0, y0 = rnd.randint(0, W - 1), rnd.randint(0, H - 1)
    if hill_top[y0, x0] and rnd.random() < 0.6:
        d.point((x0, y0), fill=rnd.choice([(5, 24, 24), (20, 84, 60), (10, 52, 42), (40, 124, 84), (5, 24, 24)]) + (220,))

# ---------- 川（住用川・役勝川） ----------
RIVERS = [[(129.36, 28.300), (129.385, 28.280), (129.400, 28.265), (129.418, 28.258)],
          [(129.37, 28.215), (129.392, 28.235), (129.405, 28.250), (129.420, 28.256)]]
rivers_px = [smooth(PP(r), 2) for r in RIVERS]
for r in rivers_px:
    d.line(r, fill=(14, 62, 132, 255), width=3, joint='curve'); d.line(r, fill=(52, 190, 250, 230), width=1, joint='curve'); ld.line(r, fill=(52, 190, 250, 70), width=1)

# 岸の線
inner = (X > 0) & (X < W - 1) & (Y > 0) & (Y < H - 1)
paint(edge(land) & inner, (140, 238, 255, 255)); paint(edge(land) & inner, (90, 220, 255, 150), lights)

# ---------- 道路（国道 58 号: 赤木名 → 龍郷 → 名瀬 → 住用 → 古仁屋。ほかは海ぞいの道） ----------
ROADS = [
    [(129.690, 28.500), (129.672, 28.455), (129.668, 28.405), (129.640, 28.390), (129.605, 28.405), (129.585, 28.395), (129.555, 28.385), (129.525, 28.390),
     (129.500, 28.374), (129.478, 28.345), (129.460, 28.305), (129.438, 28.275), (129.415, 28.260), (129.395, 28.235), (129.368, 28.205), (129.340, 28.175), (129.312, 28.152)],
    [(129.672, 28.405), (129.705, 28.420), (129.712, 28.455), (129.705, 28.495)],                                                   # 空港・あやまる岬へ
    [(129.497, 28.374), (129.470, 28.392), (129.455, 28.400), (129.425, 28.380), (129.385, 28.370), (129.335, 28.355), (129.290, 28.347), (129.240, 28.332)],      # 大浜・大和村
    [(129.415, 28.260), (129.385, 28.268), (129.350, 28.280), (129.312, 28.288), (129.270, 28.296), (129.225, 28.303)],             # 宇検へ
    [(129.312, 28.152), (129.280, 28.165), (129.245, 28.185), (129.215, 28.208), (129.175, 28.230)],                                # 古仁屋から西へ
    [(129.312, 28.150), (129.345, 28.135), (129.378, 28.125)],                                                                       # ホノホシ海岸へ
]
roads_px = [smooth(PP(r), 2) for r in ROADS]
for r in roads_px:
    d.line(r, fill=(9, 6, 24, 255), width=3, joint='curve')
for i, r in enumerate(roads_px):
    col = AMBER if i == 0 else PINK
    d.line(r, fill=col + (170 if i == 0 else 130,), width=1); ld.line(r, fill=col + (60,), width=1)

# ---------- 町のビル ----------
ko = Image.new('L', (W, H), 0); kd = ImageDraw.Draw(ko)
for r in roads_px:
    kd.line(r, fill=255, width=4)
for r in rivers_px:
    kd.line(r, fill=255, width=5)
APX, APY = P(129.713, 28.432)      # 奄美空港
kd.rectangle([APX - 5, APY - 22, APX + 6, APY + 22], fill=255)
flat_ok = land & ~cover & ~delta & ~(np.asarray(ko) > 0)


def is_flat(x, y):
    xi, yi = int(round(x)), int(round(y))
    if xi < 0 or yi < 0 or xi >= W or yi >= H:
        return False
    return bool(flat_ok[yi, xi])


blocks = []
BOXES = ((NAZE, 22, (520, 130, 640, 230)), (KONIYA, -18, (280, 360, 380, 420)), ((860, 150), 8, None))
for (ox, oy), ang, box in BOXES:
    bx, by = math.cos(math.radians(ang)), math.sin(math.radians(ang)); ax, ay = -by, bx
    A = [-760]; B = [-760]
    while A[-1] < 760:
        A.append(A[-1] + rnd.randint(6, 9))
    while B[-1] < 760:
        B.append(B[-1] + rnd.randint(7, 11))
    for i in range(len(A) - 1):
        for j in range(len(B) - 1):
            a0, a1, b0, b1 = A[i], A[i + 1] - 2, B[j], B[j + 1] - 2
            quad = [(ox + ax * u + bx * v, oy + ay * u + by * v) for u, v in ((a0, b0), (a0, b1), (a1, b1), (a1, b0))]
            cx, cy = sum(p[0] for p in quad) / 4, sum(p[1] for p in quad) / 4
            if cx < 2 or cy < 2 or cx > W - 3 or cy > H - 3:
                continue
            inside = [bb for _, _, bb in BOXES if bb and bb[0] <= cx < bb[2] and bb[1] <= cy < bb[3]]
            if (box is None and inside) or (box is not None and not (box[0] <= cx < box[2] and box[1] <= cy < box[3])):
                continue
            if rnd.random() > float(urb[int(cy), int(cx)]) * 1.6:
                continue
            if not all(is_flat(px, py) for px, py in quad + [(cx, cy)]):
                continue
            blocks.append((max(p[1] for p in quad), quad, cx, cy))
blocks.sort(key=lambda b: b[0])
for _, quad, cx, cy in blocks:
    u = float(urb[int(cy), int(cx)])
    h = int(round(1.0 + 3.2 * u * u + rnd.random() * 1.8 + (rnd.randint(3, 6) if rnd.random() < 0.05 * u else 0))); tall = h >= 6
    roof = lerp((27, 20, 60), (46, 34, 96), rnd.random()); roof = lerp(roof, (64, 40, 112), 0.35 * u)
    if rnd.random() < 0.5:
        d.point(quad[rnd.randint(0, 3)], fill=rnd.choice([AMBER, AMBER, (255, 170, 120), PINK]) + (rnd.randint(110, 200),))
    for i in range(4):
        p, q = quad[i], quad[(i + 1) % 4]
        mx, my = (p[0] + q[0]) / 2 - cx, (p[1] + q[1]) / 2 - cy
        if my <= 0:
            continue
        wall = (58, 39, 112) if mx > 0 else (31, 21, 68)
        d.polygon([p, q, (q[0], q[1] - h), (p[0], p[1] - h)], fill=wall + (255,))
        L = math.hypot(q[0] - p[0], q[1] - p[1])
        for _ in range(int(L * h / 5.0 * rnd.uniform(0.25, 1.0))):
            uu = rnd.random(); wx, wy = p[0] + (q[0] - p[0]) * uu, p[1] + (q[1] - p[1]) * uu - rnd.random() * (h - 1) - 0.5
            col = rnd.choice([AMBER, AMBER, AMBER, (255, 170, 120), CYAN, PINK])
            d.point((wx, wy), fill=col + (rnd.randint(150, 255),))
            if rnd.random() < 0.3:
                ld.point((wx, wy), fill=col + (150,))
    top = [(x, y - h) for x, y in quad]
    d.polygon(top, fill=roof + (255,))
    for i in range(4):
        p, q = top[i], top[(i + 1) % 4]
        if (p[1] + q[1]) / 2 - (cy - h) < 0:
            d.line([p, q], fill=lerp(roof, (170, 150, 240), 0.42 if not tall else 0.7) + (255,))
    if tall or rnd.random() < 0.05 + 0.12 * u:
        col = rnd.choice([PINK, CYAN, PINK, AMBER]); i = rnd.randint(0, 3); p, q = top[i], top[(i + 1) % 4]
        d.line([p, q], fill=col + (235,)); ld.line([p, q], fill=col + (120,))
tg, tgd = new_layer()
for (x0, y0), rx, ry, col in ((NAZE, 34, 26, (255, 60, 170, 56)), (KONIYA, 22, 16, (255, 150, 90, 50))):
    tgd.ellipse([x0 - rx, y0 - ry, x0 + rx, y0 + ry], fill=col)
comp(tg.filter(ImageFilter.GaussianBlur(12)))

# ---------- 目印 ----------
# 奄美空港（南北の滑走路と、灯り）
d.rectangle([APX - 2, APY - 20, APX + 2, APY + 20], fill=(34, 30, 66, 255), outline=(150, 150, 210, 255))
for yy in range(int(APY) - 18, int(APY) + 20, 4):
    d.point((APX, yy), fill=(240, 244, 255, 255)); ld.point((APX - 2, yy), fill=(120, 190, 255, 170)); ld.point((APX + 2, yy), fill=(120, 190, 255, 170))
d.rectangle([APX - 10, APY - 3, APX - 5, APY + 3], fill=(70, 52, 124, 255), outline=CYAN + (255,))
# あやまる岬の灯り・笠利崎の灯台
for (lon, lat) in ((129.722, 28.478), (129.693, 28.530)):
    x0, y0 = P(lon, lat)
    d.rectangle([x0 - 1, y0 - 6, x0, y0 - 1], fill=(245, 245, 255, 255)); ld.ellipse([x0 - 4, y0 - 10, x0 + 3, y0 - 3], fill=(255, 250, 180, 220))
# 龍郷のハートロック（潮だまりの、ハートの形）
hx, hy = P(129.628, 28.366)
for dr, a in ((d, 255), (ld, 180)):
    dr.point((hx - 1, hy - 1), fill=(255, 120, 190, a)); dr.point((hx + 1, hy - 1), fill=(255, 120, 190, a)); dr.line([(hx - 2, hy), (hx + 2, hy)], fill=(255, 120, 190, a))
    dr.line([(hx - 1, hy + 1), (hx + 1, hy + 1)], fill=(255, 120, 190, a)); dr.point((hx, hy + 2), fill=(255, 120, 190, a))
# 名瀬港（岸壁・港の灯り）と、入ってくるフェリー
nx0, ny0 = P(129.497, 28.384)
d.line([(nx0 - 6, ny0), (nx0 + 6, ny0)], fill=(170, 170, 220, 255)); d.line([(nx0 + 6, ny0), (nx0 + 6, ny0 - 6)], fill=(170, 170, 220, 255))
for k in range(4):
    d.point((nx0 - 5 + k * 4, ny0 - 1), fill=AMBER + (255,)); ld.point((nx0 - 5 + k * 4, ny0 - 1), fill=AMBER + (200,))
# 大浜海岸（白い砂浜と、夕日の色）
ox0, oy0 = P(129.455, 28.4055)
d.line([(ox0 - 7, oy0 + 1), (ox0 - 2, oy0 - 1), (ox0 + 4, oy0 - 1), (ox0 + 9, oy0 + 1)], fill=(255, 240, 200, 255), width=2); ld.line([(ox0 - 7, oy0 + 1), (ox0 + 9, oy0 + 1)], fill=(255, 190, 120, 200), width=2)
sg, sgd = new_layer(); sgd.ellipse([ox0 - 26, oy0 - 26, ox0 + 22, oy0 + 2], fill=(255, 140, 80, 70)); comp(sg.filter(ImageFilter.GaussianBlur(8)))
# 金作原の原生林（ヒカゲヘゴ: 大きなシダの木）
KX0, KY0 = KINSAKU


def fern(x, y, s=1.0, a=255):
    d.line([(x, y), (x, y - 7 * s)], fill=(60, 40, 70, a))
    for an in (-150, -115, -65, -30, -90):
        ex, ey = x + math.cos(math.radians(an)) * 6 * s, y - 7 * s + math.sin(math.radians(an)) * 4 * s + 2
        d.line([(x, y - 7 * s), (ex, ey)], fill=(120, 255, 170, a)); ld.point((ex, ey), fill=(120, 255, 170, 120))


for (fx, fy, s) in ((-22, -6, 1.0), (-12, 8, 1.2), (14, -12, 1.0), (24, 4, 1.2), (4, 14, 1.0), (-30, 10, 0.9), (30, -6, 0.9)):
    fern(KX0 + fx, KY0 + fy - 14, s)
# アマミノクロウサギ（森の中の、小さな黒いうさぎ）
rx0, ry0 = P(129.375, 28.318)
d.ellipse([rx0 - 4, ry0 - 2, rx0 + 3, ry0 + 2], fill=(12, 10, 26, 255), outline=(190, 170, 255, 255)); d.ellipse([rx0 + 2, ry0 - 4, rx0 + 6, ry0], fill=(12, 10, 26, 255), outline=(190, 170, 255, 255))
d.line([(rx0 + 3, ry0 - 4), (rx0 + 3, ry0 - 6)], fill=(190, 170, 255, 255)); d.point((rx0 + 5, ry0 - 2), fill=(255, 90, 120, 255)); ld.point((rx0 + 5, ry0 - 2), fill=(255, 90, 120, 255))
# 湯湾岳の頂（灯り）
yx0, yy0 = P(129.321, 28.319)
d.ellipse([yx0 - 2, yy0 - 14, yx0 + 2, yy0 - 11], fill=(240, 255, 250, 255)); ld.ellipse([yx0 - 5, yy0 - 17, yx0 + 5, yy0 - 8], fill=(170, 255, 236, 200))
# 住用のマングローブ（河口をうめる、丸い木のかたまりと、水の道・カヌー）
dm = delta & land
paint(dm, (10, 44, 70, 255))
for _ in range(150):
    x0, y0 = MGX + rnd.randint(-26, 26), MGY - 2 + rnd.randint(-13, 13)
    if 0 <= x0 < W and 0 <= y0 < H and dm[int(y0), int(x0)] and not (np.asarray(ko)[int(y0), int(x0)] > 0):
        r0 = rnd.choice([2, 2, 3])
        d.ellipse([x0 - r0, y0 - r0 + 1, x0 + r0, y0 + r0 - 1], fill=rnd.choice([(20, 110, 80), (30, 140, 96), (16, 90, 70)]) + (255,), outline=(110, 240, 170, 200))
for r in rivers_px:
    d.line(r[-10:], fill=(60, 200, 250, 255), width=2); ld.line(r[-10:], fill=(60, 200, 250, 120), width=1)
cx0, cy0 = MGX + 12, MGY + 4
d.line([(cx0 - 3, cy0), (cx0 + 3, cy0)], fill=(255, 220, 120, 255)); d.point((cx0, cy0 - 1), fill=(255, 255, 255, 255)); ld.point((cx0, cy0), fill=AMBER + (220,))
# 古仁屋の港と、大島海峡をわたる船・ホノホシ海岸の丸い石
kx0, ky0 = P(129.310, 28.143)
d.line([(kx0 - 5, ky0), (kx0 + 5, ky0)], fill=(170, 170, 220, 255))
for k in range(3):
    d.point((kx0 - 4 + k * 4, ky0 - 1), fill=AMBER + (255,)); ld.point((kx0 - 4 + k * 4, ky0 - 1), fill=AMBER + (200,))
dash(d, smooth(PP([(129.310, 28.142), (129.300, 28.130), (129.285, 28.128)]), 2), (120, 235, 255, 200), 3, 3)
hx0, hy0 = P(129.386, 28.126)
for (ax_, ay_) in ((0, 0), (3, 1), (-3, 2), (1, 3)):
    d.point((hx0 + ax_, hy0 + ay_), fill=(210, 210, 240, 255))


def ship(x, y, s=1, col=(236, 240, 255)):
    d.polygon([(x - 6 * s, y), (x + 5 * s, y), (x + 8 * s, y - 2), (x - 6 * s, y - 2)], fill=col + (255,))
    d.rectangle([min(x - 3 * s, x + 2 * s), y - 4, max(x - 3 * s, x + 2 * s), y - 3], fill=(170, 180, 230, 255)); d.point((x + 1 * s, y - 5), fill=RED + (255,))
    d.line([(x - 8 * s, y + 1), (x - 15 * s, y + 2)], fill=(150, 230, 255, 150)); ld.point((x, y - 3), fill=AMBER + (220,))


ship(612, 84, -1)      # 鹿児島からのフェリー（名瀬港へ）
ship(292, 409, 1)      # 海峡のフェリー
dash(d, [(606, 0), (596, 60), (580, 118), (573, 150)], (120, 235, 255, 150), 4, 4)
for (x0, y0) in ((420, 70), (330, 130), (700, 330), (860, 250), (120, 380), (640, 40), (880, 80), (200, 60), (90, 180), (560, 300)):      # 漁船の明かり
    d.point((x0, y0), fill=AMBER + (255,)); d.point((x0 + 1, y0), fill=(255, 255, 255, 200)); ld.point((x0, y0), fill=AMBER + (200,))
    d.line([(x0 - 5, y0 + 1), (x0 - 1, y0 + 1)], fill=(150, 230, 255, 110))
# ザトウクジラ（尾びれと、しぶき）
wx0, wy0 = 196, 150
for dr, a in ((d, 255), (ld, 130)):
    dr.line([(wx0, wy0), (wx0, wy0 - 6)], fill=(170, 220, 255, a), width=2)
    dr.line([(wx0, wy0 - 6), (wx0 - 7, wy0 - 10)], fill=(170, 220, 255, a), width=2); dr.line([(wx0, wy0 - 6), (wx0 + 7, wy0 - 10)], fill=(170, 220, 255, a), width=2)
d.line([(wx0 - 10, wy0 + 1), (wx0 + 10, wy0 + 1)], fill=(200, 240, 255, 180))
for k in range(6):
    d.point((wx0 + 22 + rnd.randint(-3, 3), wy0 - 4 - k * 2), fill=(230, 250, 255, 220))
d.arc([wx0 + 12, wy0 - 2, wx0 + 34, wy0 + 6], 180, 360, fill=(120, 190, 235, 255))
# ウミガメ
for (tx_, ty_, s) in ((690, 200, 1), (430, 470, -1)):
    d.ellipse([tx_ - 4, ty_ - 3, tx_ + 4, ty_ + 3], fill=(30, 120, 96, 255), outline=(150, 255, 200, 255)); d.rectangle([tx_ + 5 * s - 1, ty_ - 1, tx_ + 5 * s + 1, ty_ + 1], fill=(150, 255, 200, 255))
    for (fx, fy) in ((-3, -4), (3, -4), (-3, 4), (3, 4)):
        d.point((tx_ + fx, ty_ + fy), fill=(150, 255, 200, 255))
    ld.ellipse([tx_ - 4, ty_ - 3, tx_ + 4, ty_ + 3], outline=(150, 255, 200, 110))

# ---------- 光のにじみ ----------
black = Image.new('RGBA', (W, H), (0, 0, 0, 255))
g1 = Image.alpha_composite(black, lights.filter(ImageFilter.GaussianBlur(4))).convert('RGB')
g2 = Image.alpha_composite(black, lights.filter(ImageFilter.GaussianBlur(1.2))).convert('RGB')
base = ImageChops.add(ImageChops.add(base, g1), g2.point(lambda v: v // 2))
d = ImageDraw.Draw(base, 'RGBA')

# 森にかかる霧（金作原・湯湾岳のあたり）
sm, smd = new_layer()
for i in range(40):
    px = rnd.randint(300, 540); py = rnd.randint(170, 300)
    if hl[py, px] > 0.5:
        r0 = rnd.randint(8, 18)
        smd.ellipse([px - r0, py - r0 * 0.35, px + r0, py + r0 * 0.35], fill=(190, 255, 230, rnd.randint(22, 46)))
comp(sm.filter(ImageFilter.GaussianBlur(3)))

# ---------- 作戦図らしく: うすい方眼・走査線・方位・四隅のかぎ・まわりを暗く ----------
ho, hd = new_layer()
for x in range(0, W, 40):
    hd.line([(x, 0), (x, H)], fill=(120, 220, 255, 13 if x % 200 else 30))
for y in range(20, H, 40):
    hd.line([(0, y), (W, y)], fill=(120, 220, 255, 13 if (y - 20) % 200 else 30))
for y in range(0, H, 3):
    hd.line([(0, y), (W, y)], fill=(0, 0, 20, 20))
for (x, y, sx, sy) in ((6, 6, 1, 1), (W - 7, 6, -1, 1), (6, H - 7, 1, -1), (W - 7, H - 7, -1, -1)):
    hd.line([(x, y), (x + 26 * sx, y)], fill=(160, 230, 255, 200)); hd.line([(x, y), (x, y + 26 * sy)], fill=(160, 230, 255, 200))
NX, NY = 46, 490      # 方位（北が上）
hd.ellipse([NX - 13, NY - 13, NX + 13, NY + 13], outline=(150, 226, 255, 170))
hd.polygon([(NX, NY - 17), (NX - 5, NY + 2), (NX, NY - 2), (NX + 5, NY + 2)], fill=(240, 250, 255, 240))
hd.polygon([(NX, NY + 12), (NX - 4, NY + 1), (NX, NY + 4), (NX + 4, NY + 1)], fill=(90, 150, 200, 200))
for seg in (((NX - 3, NY - 22), (NX - 3, NY - 29)), ((NX - 3, NY - 29), (NX + 3, NY - 22)), ((NX + 3, NY - 22), (NX + 3, NY - 29))):
    hd.line(seg, fill=(240, 250, 255, 240))
comp(ho)
vg = Image.new('L', (W, H), 0); ImageDraw.Draw(vg).ellipse([-170, -130, W + 170, H + 130], fill=255)
vg = vg.filter(ImageFilter.GaussianBlur(90))
dark = Image.new('RGBA', (W, H), (4, 2, 16, 255)); dark.putalpha(vg.point(lambda v: int((255 - v) * 0.40)))
comp(dark)

out = base.convert('RGB')
if len(sys.argv) > 1:
    out.save(sys.argv[1])
print('nodes', [[round(v) for v in p] for p in (NAZE, OHAMA, KINSAKU, MANGRO, KONIYA)])
path = os.path.join(HERE, 'js', '09_map3_art.js')
buf = io.BytesIO(); out.save(buf, 'WEBP', quality=90, method=6)
with open(path, 'w', encoding='utf-8', newline='\n') as f:
    f.write('// make_world_map3.py が生成したファイル（手で編集しない）。第3章のマップ（62_map.js）の下絵（960x540）\n'
            'window.REBELL_MAP3 = "data:image/webp;base64,%s";\n' % base64.b64encode(buf.getvalue()).decode('ascii'))
print('map3', out.size, len(buf.getvalue()) // 1024, 'KB ->', path)

# -*- coding: utf-8 -*-
"""第7章のマップ（62_map.js）の下絵を描いて、js/09_map7_art.js を作る。
使い方:  python rebell_src/tools/make_world_map7.py [確認用の PNG の出力先]

現代へ帰ってきた二人が歩く、日置・市来・串木野。北を上にして真上から見た作戦図（960x540 のドット絵。第1章〜第5章と同じサイバーパンクの夜）。
  時は、夜明け前。紅い月は西の海（東シナ海）へかたむき、東（右。鹿児島市のほう）の山の端から、朝の光がさしはじめる。
  左 = 東シナ海（左上に題の枠、左下に説明の枠）。まん中 = 羽島崎 → 串木野の港 → 市来 → 江口浜 → 吹上浜の、長い岸。右 = 冠岳・八重山の山なみと、伊集院の盆地。
  縦は 1km = 17.4 ドット、横は 1km = 22.6 ドット（横に 1.3 倍。第5章は 1.5 倍）。

第5章までの下絵は、地図を目で見て写したスケッチ。この章からは、土地の資料（make_world_map7.npz。中身と出典は make_world_map7_chiri.py）から、
  山の高さ・岸・川・道・線路・町の広がり・風車の場所を、本物のとおりに起こしている。出典の名前は、地図の画面のすみに出す（62_map.js の CH[6].credit）。消さないこと。
道のり・マス・地名の文字は、ここでは描かない（ゲームの中で描く）。動く物は js/62_map7.js。
"""
import base64, io, json, math, os, random, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))      # rebell_src
W, H = 960, 540
LON0, LAT0, KX, KY = 130.030, 31.815, 2153.0, 1929.0      # 左上の経度・緯度と、1 度あたりのドット数（make_world_map7_chiri.py と同じ）
D = np.load(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'make_world_map7.npz'))
rnd = random.Random(77)
PINK, CYAN, AMBER, RED, WHITE = (255, 79, 176), (55, 230, 255), (255, 214, 120), (255, 60, 90), (245, 245, 255)


def P(lon, lat):
    return ((lon - LON0) * KX, (LAT0 - lat) * KY)


def lerp(a, b, t):
    return tuple(int(round(a[i] + (b[i] - a[i]) * t)) for i in range(len(a)))


def noise(scale, seed, octaves=3):
    rs = np.random.RandomState(seed); out = np.zeros((H, W), np.float32); amp = 1.0; tot = 0.0
    for o in range(octaves):
        gw, gh = int(W / scale * 2 ** o) + 3, int(H / scale * 2 ** o) + 3
        g = Image.fromarray((rs.rand(gh, gw) * 255).astype(np.uint8)).resize((W, H), Image.BICUBIC)
        out += np.asarray(g, np.float32) / 255 * amp; tot += amp; amp *= 0.5
    return out / tot


def edge(m):
    e = np.zeros_like(m)
    e[1:, :] |= m[1:, :] & ~m[:-1, :]; e[:-1, :] |= m[:-1, :] & ~m[1:, :]
    e[:, 1:] |= m[:, 1:] & ~m[:, :-1]; e[:, :-1] |= m[:, :-1] & ~m[:, 1:]
    return e


def up(m, dy):
    if dy <= 0:
        return m.copy()
    out = np.zeros_like(m); out[:-dy, :] = m[dy:, :]; out[-dy:, :] = m[-dy:, :]      # 下の端は、ずらす前の形で埋める
    return out


def fblur(a, s):
    """数の場を、なめらかにする（端は、いちばん外の値をのばす）"""
    r = int(s * 3) + 1; k = np.exp(-np.arange(-r, r + 1) ** 2 / (2 * s * s)); k /= k.sum()
    a = np.pad(a.astype(np.float32), r, mode='edge')
    a = np.apply_along_axis(np.convolve, 0, a, k, 'valid'); return np.apply_along_axis(np.convolve, 1, a, k, 'valid')


def despeck(m, n=26):
    """小さすぎる島と穴を消す（等高線の板を、読みやすく）"""
    for want in (True, False):
        seen = (m != want); q = m.copy()
        for y, x in zip(*np.nonzero(~seen)):
            if seen[y, x]:
                continue
            st, C = [(y, x)], []; seen[y, x] = True
            while st:
                a, b = st.pop(); C.append((a, b))
                for c, e in ((a + 1, b), (a - 1, b), (a, b + 1), (a, b - 1)):
                    if 0 <= c < H and 0 <= e < W and not seen[c, e]:
                        seen[c, e] = True; st.append((c, e))
            if len(C) < n:
                for a, b in C:
                    q[a, b] = not want
        m = q
    return m


def lines(name):
    i, out = 0, []
    for n in D[name + '_n']:
        out.append([(x / 8, y / 8) for x, y in D[name][i:i + n]]); i += n
    return out


Y, X = np.mgrid[0:H, 0:W].astype(np.float32)
hgt = D['hgt'].astype(np.float32)
land = D['land'] > 110
inner = (X > 0) & (X < W - 1) & (Y > 0) & (Y < H - 1)
bld = D['bld'].astype(np.float32)
urb = np.clip(fblur(bld, 2.4) / 5.0, 0, 1)      # 町の広がり（建物の数から）
dawn = np.clip((X - 430 + (270 - Y) * 0.10) / 560, 0, 1) ** 1.25      # 朝の光のとどきぐあい（東ほど明るい）

# ---------- 山: 標高を、等高線の板に ----------
hs = fblur(hgt, 2.5)
LTHR = (38, 75, 120, 175, 240, 320, 420)      # m
NL = len(LTHR)
LEV = [despeck((hs >= t) & land) for t in LTHR]
lev = sum(m.astype(np.int32) for m in LEV)


def LP(x, y):
    xi, yi = min(W - 1, max(0, int(round(x)))), min(H - 1, max(0, int(round(y))))
    return (x, y - 2 * int(lev[yi, xi]))


gy, gx = np.gradient(fblur(hgt, 1.3))
shade = np.clip((-gx * 0.9 + gy * -0.5) / 9.0, -1, 1)      # 東北東からの光。正 = 光の当たる斜面
shade = -np.clip((gx * 0.9 - gy * 0.35) / 8.0, -1, 1) * 1.0      # 東がわの斜面（東へ下る = gx が負）が、明るい

# ---------- 下地: 海（西は夜、東の岸ほど、朝の青） ----------
near = fblur(land.astype(np.float32), 15)
sea = np.zeros((H, W, 3), np.float32)
for i, (c0, c1) in enumerate(zip((6, 11, 38), (20, 78, 128))):
    sea[..., i] = c0 + (c1 - c0) * np.clip(near * 1.5, 0, 1)
hz = np.clip((X - 60) / 620, 0, 1) * 0.5
for i, c in enumerate((30, 40, 84)):
    sea[..., i] += (c - sea[..., i]) * hz * 0.55
base = Image.fromarray(np.clip(sea, 0, 255).astype(np.uint8), 'RGB')
d = ImageDraw.Draw(base, 'RGBA')
lights = Image.new('RGBA', (W, H), (0, 0, 0, 0)); ld = ImageDraw.Draw(lights)


def paint(mask, color, img=None):
    """mask = 真偽か、0〜1 の濃さ"""
    img = img or base; a = color[3] if len(color) > 3 else 255
    src = Image.new(img.mode, (W, H), tuple(color[:3]) + ((255,) if img.mode == 'RGBA' else ()))
    img.paste(src, (0, 0), Image.fromarray(np.clip(mask.astype(np.float32) * a, 0, 255).astype(np.uint8)))


def new_layer():
    im = Image.new('RGBA', (W, H), (0, 0, 0, 0)); return im, ImageDraw.Draw(im)


def comp(layer):
    base.paste(layer, (0, 0), layer)


def dash(dr, pts, fill, on=3, off=3, width=1):
    acc = 0.0; draw = True
    for a, b in zip(pts, pts[1:]):
        L = math.hypot(b[0] - a[0], b[1] - a[1]); t = 0.0
        while L and t < L - 1e-6:
            t2 = min(L, t + (on if draw else off) - acc)
            if draw:
                dr.line([(a[0] + (b[0] - a[0]) * t / L, a[1] + (b[1] - a[1]) * t / L), (a[0] + (b[0] - a[0]) * t2 / L, a[1] + (b[1] - a[1]) * t2 / L)], fill=fill, width=width)
            acc += t2 - t; t = t2
            if acc >= (on if draw else off) - 1e-6:
                acc = 0.0; draw = not draw


# 岸の浅瀬・等深線・さざ波
rn = noise(18, 61, 2)
paint((near > 0.33) & ~land & (rn > 0.44), (36, 150, 176, 110))
for thr, a in ((0.28, 80), (0.15, 52), (0.07, 34), (0.025, 20)):
    paint(edge(near > thr) & ~land, (110, 210, 255, a))
for _ in range(1500):
    x0, y0 = rnd.randint(0, W - 1), rnd.randint(0, H - 1)
    if not land[y0, x0]:
        d.line([(x0, y0), (x0 + rnd.randint(2, 7), y0)], fill=rnd.choice([(70, 150, 255), (90, 230, 240), (150, 170, 255), (255, 120, 170)]) + (rnd.randint(22, 64),))
# 航路: 串木野の港 → 甑島（画面の左の外へ）
dash(d, [(486, 198), (452, 214), (380, 224), (280, 228), (160, 222), (-4, 206)], (130, 210, 255, 120), 5, 5)

# 紅い月の映りこみ（西の海。月そのものと、ゆれる光は、62_map7.js が重ねる）
MOON = (330, 262, 30)
mg, mgd = new_layer(); mgd.ellipse([MOON[0] - 58, MOON[1] - 54, MOON[0] + 58, MOON[1] + 70], fill=(255, 40, 80, 70)); comp(mg.filter(ImageFilter.GaussianBlur(22)))

# ---------- 陸の下地・畑 ----------
paint(land, (30, 30, 62, 255))
f1, f2, gnd = noise(24, 41, 2), noise(40, 42, 2), noise(14, 3, 2)
low = land & (lev == 0)
paint(low & (gnd > 0.55), (36, 38, 72, 255))
field = land & (lev <= 1) & (urb < 0.22)
paint(field & low, (28, 50, 62, 255))
for ang, sel in ((0.5, f1 > 0.52), (-0.9, f1 <= 0.52)):
    st = ((X * math.cos(ang) + Y * math.sin(ang)) % 4) < 1.3
    paint(field & low & sel & st & (f2 > 0.36), (80, 160, 120, 120)); paint(field & low & sel & st & (f2 > 0.58), (160, 226, 150, 84))

# ---------- 山 ----------
cover = np.zeros((H, W), bool)
ridge_c = ((12, 66, 66), (52, 150, 118)); top_c = ((18, 62, 62), (62, 142, 100))
for k, m in enumerate(LEV, 1):
    t = (k - 1) / (NL - 1)
    for dy in range((k - 1) * 2 + 1, k * 2 + 1):
        paint(up(m, dy), lerp(*ridge_c, t) + (255,))
    top = up(m, k * 2)
    paint(top, lerp(*top_c, t) + (255,))
    sh = up(m, k * 2).astype(np.float32)
    s2 = np.zeros_like(shade); s2[:-k * 2, :] = shade[k * 2:, :]
    paint(sh * np.clip(-s2, 0, 1), (6, 20, 46, 128))                                        # 西がわは、まだ夜
    paint(sh * np.clip(s2, 0, 1) * (0.35 + 0.65 * dawn), lerp((70, 170, 130), (255, 176, 140), 0.55) + (120,))      # 東がわの斜面に、朝の光
    e = edge(top) & inner
    paint(e, lerp((40, 116, 116), (140, 232, 196), t) + (int(70 + 120 * t),))
    paint(e & (s2 > 0.12) & (dawn > 0.18), (255, 196, 160, 120))
    cover |= top | up(m, (k - 1) * 2)
for _ in range(26000):      # 木立ち
    x0, y0 = rnd.randint(0, W - 1), rnd.randint(0, H - 1)
    if cover[y0, x0] and rnd.random() < 0.55:
        d.point((x0, y0), fill=rnd.choice([(6, 26, 30), (26, 88, 70), (12, 54, 50), (52, 128, 96), (6, 26, 30)]) + (190,))

# 砂浜（江口浜から南の吹上浜。砂丘と、うしろの松林）と、市来の浜
coast = lines('coast')[0]
beach = Image.new('L', (W, H), 0); bd = ImageDraw.Draw(beach)
SB = [p for p in coast if (p[0] > 625 and p[1] > 326) or (556 < p[0] < 582 and 226 < p[1] < 284)]
seg = []
for p in coast:
    if p in SB:
        seg.append(p)
    else:
        if len(seg) > 1:
            bd.line(seg, fill=255, width=8)
        seg = []
if len(seg) > 1:
    bd.line(seg, fill=255, width=9)
sand = (np.asarray(beach) > 0) & land
paint(sand, (206, 184, 150, 255)); paint(sand & (noise(5, 8, 2) > 0.52), (236, 214, 172, 255)); paint(sand & edge(sand), (150, 126, 120, 255))
pine = np.zeros_like(sand); pine[:, 4:] = sand[:, :-4]; pine[:, 5:] |= sand[:, :-5]; pine[:, 6:] |= sand[:, :-6]; pine &= land & ~sand
paint(pine, (16, 66, 54, 255)); paint(pine & (noise(4, 9, 1) > 0.5), (52, 132, 90, 255))

# ---------- 川・岸の線 ----------
for r in lines('river'):
    q = [LP(*p) for p in r]
    d.line(r, fill=(14, 62, 120, 235), width=2, joint='curve'); d.line(r, fill=(74, 170, 226, 190), width=1)
    ld.line(r, fill=(84, 196, 246, 46), width=1)
paint(edge(land) & inner & land, (168, 240, 255, 255)); paint(edge(land) & inner & land, (110, 226, 255, 120), lights)

# ---------- 道・線路 ----------
def road(name, col, a, w0=3, glow=0):
    for r in lines(name):
        d.line(r, fill=(10, 8, 28, 255), width=w0, joint='curve')
    for r in lines(name):
        d.line(r, fill=col + (a,), width=1)
        if glow:
            ld.line(r, fill=col + (glow,), width=1)


road('secondary', (190, 130, 190), 130, 2); road('primary', PINK, 130, 3, 40)
road('trunk', AMBER, 190, 3, 60); road('motor', (120, 255, 190), 210, 3, 60)      # 南九州自動車道
for r in lines('rail'):      # 鹿児島本線
    d.line(r, fill=(14, 10, 34, 255), width=3, joint='curve'); dash(d, r, WHITE + (235,), 4, 3)
for r in lines('shin'):      # 九州新幹線（ほとんどがトンネル）
    dash(d, r, (190, 170, 255, 190), 2, 5)

# ---------- 町のビル（建物の数が多いマス目ほど、高く明るく） ----------
ko = Image.new('L', (W, H), 0); kd = ImageDraw.Draw(ko)
for nm, w in (('motor', 3), ('trunk', 3), ('rail', 3), ('river', 3), ('primary', 2)):
    for r in lines(nm):
        kd.line(r, fill=255, width=w)
block_ok = land & ~sand & ~pine & (np.asarray(ko) == 0)
dens = fblur(bld, 1.1)
blocks = []
yy = 2
while yy < H - 3:
    xx = 1 + rnd.randint(0, 2)
    while xx < W - 5:
        w, h = rnd.randint(3, 5), rnd.randint(2, 4)
        q = block_ok[yy:yy + h, xx:xx + w]
        v = float(dens[yy:yy + h, xx:xx + w].mean())
        if q.all() and v > 0.9 and rnd.random() < min(0.97, v / 3.6):
            blocks.append((xx, yy, w, h, v))
        xx += w + 1
    yy += 4
blocks.sort(key=lambda b: b[1] + b[3])
for x0, y0, w, h, v in blocks:
    u = min(1, v / 9.0); z = 2 * int(lev[y0, x0]); hh = int(round(1 + 2.6 * u + rnd.random() * 1.6 + (rnd.randint(3, 5) if rnd.random() < 0.07 * u else 0)))
    y0 -= z; east = float(dawn[min(H - 1, max(0, y0)), x0])
    roof = lerp(lerp((36, 28, 76), (74, 50, 124), rnd.random() * 0.7 + 0.3 * u), (190, 130, 150), 0.34 * east)
    d.rectangle([x0, y0 + h - hh, x0 + w - 1, y0 + h - 1], fill=lerp((46, 32, 94), (92, 62, 122), east) + (255,))
    d.rectangle([x0, y0 - hh, x0 + w - 1, y0 + h - 1 - hh], fill=roof + (255,))
    d.line([(x0 + w - 1, y0 - hh), (x0 + w - 1, y0 + h - 1 - hh)], fill=lerp(roof, (255, 190, 170), 0.25 + 0.4 * east) + (255,))      # 東の軒に、朝の光
    for _ in range(int(w * hh / 4.0 * rnd.uniform(0.3, 1.2))):
        p = (x0 + rnd.randint(0, w - 1), y0 + h - 1 - rnd.randint(0, max(0, hh - 1))); col = rnd.choice([AMBER, AMBER, AMBER, (255, 170, 120), CYAN, PINK])
        d.point(p, fill=col + (rnd.randint(150, 255),))
        if rnd.random() < 0.35:
            ld.point(p, fill=col + (160,))
    if rnd.random() < 0.03 + 0.10 * u:
        col = rnd.choice([PINK, CYAN, PINK, AMBER]); d.line([(x0, y0 - hh), (x0 + w - 1, y0 - hh)], fill=col + (230,)); ld.line([(x0, y0 - hh), (x0 + w - 1, y0 - hh)], fill=col + (120,))
tg, tgd = new_layer()
for (x0, y0), rx, ry, col in ((P(130.272, 31.716), 30, 24, (255, 60, 170, 58)), (P(130.400, 31.631), 40, 30, (255, 120, 150, 50)), (P(130.300, 31.692), 18, 14, (255, 150, 90, 46)), (P(130.300, 31.812), 40, 22, (255, 60, 170, 44))):
    tgd.ellipse([x0 - rx, y0 - ry, x0 + rx, y0 + ry], fill=col)
comp(tg.filter(ImageFilter.GaussianBlur(12)))

# ---------- 目印 ----------
SHADOW = (6, 8, 26, 255)


def sprite(x, y, rows, pal, img=None):
    """字で描いた小さな絵。x, y = まん中の下"""
    w = max(len(r) for r in rows); x0, y0 = int(round(x - w / 2)), int(round(y - len(rows) + 1)); g = img or d
    for j, r in enumerate(rows):
        for i, c in enumerate(r):
            if c in pal:
                g.point((x0 + i, y0 + j), fill=pal[c])


K = {'k': SHADOW, 'w': (250, 248, 255, 255), 'g': (186, 190, 220, 255), 'r': (226, 52, 62, 255), 'R': (150, 26, 46, 255), 'o': (255, 170, 80, 255), 'y': (255, 232, 150, 255), 'b': (104, 74, 84, 255), 'B': (70, 46, 66, 255),
     't': (120, 84, 78, 255), 'n': (52, 132, 90, 255), 'N': (20, 72, 56, 255), 'c': (120, 236, 255, 255), 's': (236, 214, 172, 255), 'm': (92, 100, 150, 255)}
K['n'] = (130, 226, 150, 255); K['N'] = (44, 128, 92, 255)
sprite(631, 376, ['n..nnn..n.', 'nnnNnNnnn.', '.nNnNnNnnn', '.nnNnNnnnk', '.nNnNnNnnn', 'nnnNnNnnn.', 'n..nnn..n.'], K)      # 波うちぎわのウミガメ
# 吹上浜: 砂丘の上の、ウミガメの足あと（海から上がって、もどっていく）と、卵の穴
tx, ty = 650, 424
for k in range(9):
    d.point((tx - 2 + k // 2, ty + 10 - k), fill=(120, 96, 100, 255)); d.point((tx + 1 + k // 2, ty + 10 - k), fill=(120, 96, 100, 255))
def clearing(x, y, rx, ry, a=150):      # 目印のうしろを、少し暗くして、読みやすく
    l, ldw = new_layer(); ldw.ellipse([x - rx, y - ry, x + rx, y + ry], fill=(8, 12, 34, a)); comp(l.filter(ImageFilter.GaussianBlur(3)))


def poly(pts, fill, line=None):
    d.polygon(pts, fill=fill + (255,), outline=(line + (255,)) if line else None)


def box_(x0, y0, x1, y1, c):
    d.rectangle([x0, y0, x1, y1], fill=c + (255,))


INK = (12, 10, 30)
# 伊集院: 徳重神社の赤い鳥居と、妙円寺詣りの行列（のぼり旗は、実在の家の紋を描かず、紅と蒼の旗に）
ix, iy = 850, 346
clearing(ix + 10, iy - 8, 34, 17)
for dx in (-9, 8):
    box_(ix + dx - 1, iy - 17, ix + dx + 2, iy + 1, INK); box_(ix + dx, iy - 17, ix + dx + 1, iy, (214, 44, 58)); box_(ix + dx, iy - 1, ix + dx + 1, iy, (60, 20, 40))
poly([(ix - 15, iy - 21), (ix + 15, iy - 21), (ix + 12, iy - 17), (ix - 12, iy - 17)], (240, 66, 74), INK); box_(ix - 13, iy - 21, ix + 13, iy - 20, (255, 140, 130)); box_(ix - 11, iy - 13, ix + 11, iy - 12, (214, 44, 58)); box_(ix - 1, iy - 16, ix + 1, iy - 13, (255, 214, 120))
for k in range(6):      # 旗と、かぶとの人たち
    fx, fy = ix + 16 + k * 5, iy + (k % 2) * 2; c = (255, 74, 116) if k % 2 else (72, 190, 255)
    d.line([(fx, fy), (fx, fy - 15)], fill=(226, 220, 244, 255)); box_(fx + 1, fy - 15, fx + 3, fy - 7, c); ld.rectangle([fx + 1, fy - 15, fx + 3, fy - 7], fill=c + (80,))
    box_(fx - 1, fy - 3, fx + 1, fy, (70, 60, 110)); box_(fx - 1, fy - 5, fx + 1, fy - 4, (255, 214, 120))
# 美山: 斜面をのぼる登り窯（部屋ごとに火の口）と、白い薩摩の壺
mx, my = 752, 322
clearing(mx + 4, my - 9, 34, 17)
for k in range(5):
    x0, y0 = mx - 14 + k * 8, my - k * 3
    d.pieslice([x0 - 6, y0 - 9, x0 + 6, y0 + 8], 180, 360, fill=(160, 96, 76, 255), outline=INK + (255,)); d.arc([x0 - 4, y0 - 8, x0 + 4, y0 + 4], 200, 300, fill=(236, 170, 126, 255)); box_(x0 - 1, y0 - 3, x0 + 1, y0 - 1, (255, 190, 80)); ld.rectangle([x0 - 2, y0 - 4, x0 + 2, y0], fill=(255, 130, 40, 220))
box_(mx + 25, my - 32, mx + 29, my - 12, INK); box_(mx + 26, my - 31, mx + 28, my - 13, (140, 82, 74)); box_(mx + 26, my - 32, mx + 28, my - 32, (255, 190, 90))
sprite(mx - 30, my + 2, ['..kkkkk..', '..kwwgk..', '...kwk...', '..kwwgk..', '.kwwwwgk.', 'kwwrwwwgk', 'kwrorwwgk', 'kwwrwnwgk', '.kwwnwgk.', '..kwwgk..', '..kkkkk..'], K)
K['t'] = (206, 140, 92, 255); K['B'] = (120, 70, 66, 255); K['b'] = (236, 206, 160, 255)
# 市来: 七夕踊の張子の虎と鹿（田の道を行く）
sx, sy = 652, 246
clearing(sx + 8, sy - 7, 32, 15)
sprite(sx - 8, sy, ['.................b..b..b', '.................b.bb.b.', '..................bbbb..', '.................ttttt..', '.................tktttt.', '.................ttttttk', '....kkkkkkkkkkkkttttt...', '...tttttttttttttttt.....', '..ttwwttwwttwwtttt......', '..ttwwttwwttwwtttt......', '..tttttttttttttttt......', '..BttttttttttttttB......', '..tt.tt......tt.tt......', '..tt.tt......tt.tt......', '..BB.BB......BB.BB......'], K)
sprite(sx + 24, sy + 3, ['oo..................', 'ko..................', '.oo.........oo..oo..', '..o..kkkkkkkoooooo..', '..ooookookookooyok..', '..oookookookoyokyoo.', '..oookookookooyywwk.', '..ookookookooooorr..', '..oooyyyyyyyoooooo..', '..oo.oo.....oo.oo...', '..kk.kk.....kk.kk...'], K)
# 冠岳: 峰の仙人岩と、ふもとの赤い門（冠嶽園）
kx, ky = LP(650, 128)
for a, b, h in ((-10, 2, 10), (-3, 1, 17), (5, 1, 13), (11, 3, 8)):
    poly([(kx + a - 4, ky + b), (kx + a - 1, ky + b - h), (kx + a + 1, ky + b - h), (kx + a + 4, ky + b)], (134, 152, 180), INK); d.line([(kx + a + 1, ky + b - h + 1), (kx + a + 3, ky + b - 1)], fill=(255, 206, 178, 255)); d.line([(kx + a - 2, ky + b - 1), (kx + a - 1, ky + b - h + 2)], fill=(64, 80, 116, 255))
gx0, gy0 = 712, 150
clearing(gx0, gy0 - 7, 22, 14)
poly([(gx0 - 16, gy0 - 14), (gx0 - 11, gy0 - 17), (gx0 + 11, gy0 - 17), (gx0 + 16, gy0 - 14), (gx0 + 12, gy0 - 12), (gx0 - 12, gy0 - 12)], (52, 150, 140), INK); box_(gx0 - 11, gy0 - 17, gx0 + 11, gy0 - 17, (150, 240, 220))
poly([(gx0 - 7, gy0 - 20), (gx0 - 4, gy0 - 23), (gx0 + 4, gy0 - 23), (gx0 + 7, gy0 - 20)], (52, 150, 140), INK)
for dx in (-10, -5, 5, 10):
    box_(gx0 + dx - 1, gy0 - 11, gx0 + dx, gy0, (214, 44, 58))
box_(gx0 - 3, gy0 - 9, gx0 + 3, gy0, (40, 20, 50)); box_(gx0 - 2, gy0 - 8, gx0 + 2, gy0, (255, 214, 130)); ld.rectangle([gx0 - 3, gy0 - 9, gx0 + 3, gy0], fill=(255, 200, 110, 190)); box_(gx0 - 13, gy0 + 1, gx0 + 13, gy0 + 1, (120, 130, 170))
# 串木野: まぐろ船の港（赤と白の船・集魚灯）と、照島の赤い橋
for x0, y0, c in ((470, 178, RED), (462, 192, (236, 240, 255)), (474, 206, (60, 130, 220))):
    poly([(x0 - 10, y0 - 2), (x0 + 9, y0 - 2), (x0 + 6, y0 + 2), (x0 - 8, y0 + 2)], c, INK); box_(x0 - 7, y0 - 6, x0 - 2, y0 - 3, WHITE); box_(x0 - 6, y0 - 5, x0 - 3, y0 - 5, (40, 60, 110)); d.line([(x0 + 2, y0 - 3), (x0 + 2, y0 - 9)], fill=WHITE + (255,)); d.line([(x0 - 2, y0 - 8), (x0 + 7, y0 - 5)], fill=(200, 210, 240, 255))
    for k in range(3):
        d.point((x0 + k * 3, y0 - 7 + k), fill=(255, 250, 200, 255)); ld.point((x0 + k * 3, y0 - 7 + k), fill=(255, 240, 170, 255))
tx0, ty0 = P(130.2655, 31.6985); tx0 -= 2; ty0 += 2
d.ellipse([tx0 - 9, ty0 - 5, tx0 + 6, ty0 + 4], fill=(24, 92, 70, 255), outline=(168, 240, 255, 255)); d.ellipse([tx0 - 7, ty0 - 5, tx0 - 1, ty0], fill=(52, 140, 92, 255)); d.arc([tx0 + 3, ty0 - 8, tx0 + 20, ty0 + 6], 190, 330, fill=(250, 70, 76, 255), width=2)
# 羽島: 旅立ちの浦の、赤いれんがの館と、沖に待つ帆船
ax, ay = 374, 110
clearing(ax, ay - 7, 20, 13)
box_(ax - 13, ay - 10, ax + 13, ay + 1, INK); box_(ax - 12, ay - 9, ax + 12, ay, (190, 66, 60)); poly([(ax - 6, ay - 10), (ax, ay - 17), (ax + 6, ay - 10)], (214, 88, 76), INK); box_(ax - 14, ay - 10, ax - 6, ay - 10, (244, 220, 200)); box_(ax + 6, ay - 10, ax + 14, ay - 10, (244, 220, 200))
for dx in (-10, -6, 5, 9):
    box_(ax + dx, ay - 7, ax + dx + 1, ay - 3, (255, 226, 150)); ld.rectangle([ax + dx, ay - 7, ax + dx + 1, ay - 3], fill=(255, 210, 120, 150))
box_(ax - 1, ay - 6, ax + 1, ay, (255, 214, 130)); d.point((ax, ay - 12), fill=(255, 240, 200, 255))
bx, by = 348, 152
for dx, h in ((-9, 15), (0, 19), (9, 14)):
    d.line([(bx + dx, by), (bx + dx, by - h)], fill=(150, 110, 100, 255))
    for j in range(2):
        t = by - h + 2 + j * (h // 2 - 1); poly([(bx + dx - 3, t), (bx + dx + 3, t), (bx + dx + 5, t + h // 2 - 2), (bx + dx - 4, t + h // 2 - 2)], (246, 240, 232)); d.line([(bx + dx - 4, t + h // 2 - 2), (bx + dx + 5, t + h // 2 - 2)], fill=(168, 160, 190, 255))
poly([(bx + 12, by - 6), (bx + 21, by - 2), (bx + 13, by - 1)], (226, 216, 220)); poly([(bx - 16, by - 2), (bx + 20, by - 2), (bx + 13, by + 4), (bx - 13, by + 4)], (104, 66, 64), INK); d.line([(bx - 14, by), (bx + 16, by)], fill=(236, 200, 140, 255)); ld.ellipse([bx - 14, by - 16, bx + 14, by + 4], fill=(255, 240, 210, 40))
for k in range(5):
    d.line([(bx - 16 + k * 8, by + 6 + k % 2), (bx - 11 + k * 8, by + 6 + k % 2)], fill=(150, 200, 240, 130))
# 風車（丘の上の、本物の場所。羽根は 62_map7.js が回す）
WIND = []
for x, y in D['wind']:
    if 4 < x < W - 4 and 12 < y < H - 4 and land[int(y), int(x)]:
        x, y = LP(float(x), float(y)); x, y = int(round(x)), int(round(y)); d.line([(x, y), (x, y - 8)], fill=(236, 240, 255, 255)); d.point((x + 1, y), fill=SHADOW); WIND.append([x, y - 9])

# ---------- 朝の光・全体の仕上げ ----------
a = np.asarray(base, np.float32); dk = dawn[..., None]
warm = np.array([255, 158, 150], np.float32)
a = a * (1 - 0.13 * dk) + warm * 0.13 * dk
a = a + (255 - a) * np.clip((X - 790) / 170, 0, 1)[..., None] ** 2 * np.array([0.20, 0.11, 0.10])
a *= (1 - 0.10 * (1 - dk))      # 西は、まだ暗い
base.paste(Image.fromarray(np.clip(a, 0, 255).astype(np.uint8)))
d = ImageDraw.Draw(base, 'RGBA')
glow = lights.filter(ImageFilter.GaussianBlur(3))
ga = np.asarray(glow, np.float32); al = ga[..., 3:] / 255 * 1.5
a = np.asarray(base, np.float32); a = a + ga[..., :3] * al * 0.55; base.paste(Image.fromarray(np.clip(a, 0, 255).astype(np.uint8)))
for x in range(0, W, 40):      # 作戦図の目もり
    d.line([(x, 0), (x, H)], fill=(160, 200, 255, 12))
for y in range(0, H, 40):
    d.line([(0, y), (W, y)], fill=(160, 200, 255, 12))
for cx, cy, sx, sy in ((6, 6, 1, 1), (W - 7, 6, -1, 1), (6, H - 7, 1, -1), (W - 7, H - 7, -1, -1)):
    d.line([(cx, cy), (cx + 26 * sx, cy)], fill=(190, 220, 255, 190)); d.line([(cx, cy), (cx, cy + 26 * sy)], fill=(190, 220, 255, 190))
cx, cy = 912, 488      # 方位
d.ellipse([cx - 13, cy - 13, cx + 13, cy + 13], fill=(10, 8, 30, 130), outline=(200, 220, 255, 220)); d.polygon([(cx, cy - 17), (cx - 4, cy), (cx + 4, cy)], fill=WHITE + (255,)); d.polygon([(cx, cy + 12), (cx - 4, cy), (cx + 4, cy)], fill=(110, 120, 180, 255))
for a0, b0 in (((-3, -20), (-3, -26)), ((-3, -26), (3, -20)), ((3, -20), (3, -26))):
    d.line([(cx + a0[0], cy + a0[1]), (cx + b0[0], cy + b0[1])], fill=WHITE + (255,))

if len(sys.argv) > 1:
    base.resize((W * 2, H * 2), Image.NEAREST).save(sys.argv[1])
buf = io.BytesIO(); base.save(buf, 'WEBP', quality=90, method=6, exact=True)      # 色数を減らすと、鳥居や虎の色がくすむので、第4章と同じ webp に
out = os.path.join(HERE, 'js', '09_map7_art.js')
with open(out, 'w', encoding='utf-8', newline='\n') as f:
    f.write('// 第7章のマップの下絵（tools/make_world_map7.py が作る。手で直さない）。土地の形は 国土地理院の標高タイルを加工、道・川・建物は Overture Maps（© OpenStreetMap contributors）から\n')
    f.write('window.REBELL_MAP7 = "data:image/webp;base64,' + base64.b64encode(buf.getvalue()).decode() + '";\n')
    f.write('window.REBELL_MAP7_DATA = ' + json.dumps({'coast': [[round(x, 1), round(y, 1)] for x, y in coast], 'rail': [[[round(x, 1), round(y, 1)] for x, y in r] for r in lines('rail') if len(r) > 6], 'wind': WIND}, separators=(',', ':')) + ';\n')
print(out, os.path.getsize(out), '岸の点', len(coast), '風車', len(WIND), '建物', len(blocks))

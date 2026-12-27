# -*- coding: utf-8 -*-
"""題字『REBELL ― 紅蒼交錯』を描いて、js/02_logo_art.js（起動・題・計器・パスワードの画面・章の終わりで使う）と、
template.html の中の、ブラウザーのタブの印を作る。

  使い方:  python rebell_src/tools/make_logo.py                  … js/02_logo_art.js を作り直す（約 40 秒）
           python rebell_src/tools/make_logo.py --png フォルダー … 動画や印刷に使う、背景がすき通った大きな PNG（幅 3828 px）も、層ごとに書き出す
           python rebell_src/tools/make_logo.py --font 字体.ttf … 題のメニューの字体（下の MENU の字だけの小さな WOFF2）を作り直す
           python rebell_src/tools/make_logo.py --sans 字体.ttf … 起動のロゴ「PHOTO TEAM」の字体（SANS の字だけ）を作り直す
  要る物:  numpy・Pillow・opencv-python-headless（--font・--sans のときだけ fonttools・brotli も）

形のもとは、となりの logo_shapes.json:
  rebell = ポスター（art/source の「ポスター_ネオンの街.png」）の題字を、拡大して目でなぞった線画。座標はポスターの px
  title  = 「紅蒼交錯」の輪かく（1 字 = 1000）。Shippori Mincho B1 ExtraBold
  font   = 題のメニューの字体。Shippori Mincho B1 SemiBold から、使う字だけを取り出した物
  sans   = 起動のロゴ「PHOTO TEAM」の字体。Jost SemiBold から、使う字だけを取り出した物
  Shippori Mincho B1: Copyright 2021 The Shippori Mincho Project Authors、SIL Open Font License 1.1
  Jost: Copyright 2020 The Jost Project Authors、SIL Open Font License 1.1

作り: 字の縁からの距離で面を 2 つに分けて、刃のように上の面を明るく、下の面を濃くする。R は紅い炎、うしろの L は蒼い水。
  R の足もとから回りこむ紅い軌跡と、右上へ抜ける蒼い軌跡が、2 つめの E で交わって光る（紅と蒼が交わる、という題の意味）。
  1 枚にせず、光・軌跡・字・星・副題に分けて出すのは、題の画面で 1 つずつ打ち出すため（js/03_logo.js の R.Logo）。
"""
import base64, io, json, os, re, sys
import cv2
import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))      # rebell_src
SHAPES = os.path.join(HERE, 'tools', 'logo_shapes.json')
OUT = os.path.join(HERE, 'js', '02_logo_art.js')
F = np.float32
BOX = (388, 34, 1026, 300)      # 題字の枠（ポスターの px。幅 638・高さ 266）
ORDER = ['R', 'E1', 'B', 'E2', 'L1', 'L2']
CROSS = (743, 184)      # 2 つの軌跡が交わる所
SLANT = -.335      # 字のかたむき（下へ 1 進むと、左へ .335）
# 左から右へ、紅 → 桃 → 藤 → 蒼
EDGE = [(420, '#ff1c38'), (610, '#ff2450'), (735, '#ff45b8'), (835, '#8577ff'), (930, '#28bfff'), (1005, '#2af2ff')]
SHADE = [(420, '#ffaebc'), (570, '#fcb9d0'), (690, '#ddc6fc'), (850, '#c7d3ff'), (1000, '#b6deff')]
DEEP = [(420, '#ff3550'), (590, '#ff3f6c'), (715, '#b578ff'), (850, '#6e99ff'), (1000, '#3abbff')]
NIGHT = '#05030f'
# 軌跡（3 次ベジエの列）。蒼 = 右上の輪、紅 = 左下の輪
BLUE = [((750, 180), (802, 118), (852, 60), (918, 53)), ((918, 53), (982, 47), (1003, 92), (950, 113)), ((950, 113), (926, 123), (906, 133), (884, 146))]
RED = [((736, 190), (690, 214), (640, 236), (566, 262)), ((566, 262), (500, 285), (414, 300), (431, 262)), ((431, 262), (440, 246), (462, 232), (492, 221))]
KANJI = '紅蒼交錯'
SUB = {'size': 54., 'step': 70., 'x': 694., 'base': 271.}      # 副題: 字の大きさ・送り・左はし・字の下の線
MENU = (''.join(map(chr, range(0x3041, 0x3094))) + ''.join(map(chr, range(0x30a1, 0x30f7))) + 'ー、。・「」！？：（）　' + ''.join(map(chr, range(32, 127))) +
        '第章外伝協力入見運命交色遊紅蒼錯始続記録題名画面本編次話完決定玉龍大小文字区別')
SANS = 'PHOTEAM '


def rgb(h): return np.array([int(h[i:i + 2], 16) for i in (1, 3, 5)], F)
def mix(a, b, t): return a + (b - a) * t


def ramp(stops, v):      # 色の段を、v の値で引く
    p, c = [s[0] for s in stops], np.array([rgb(s[1]) for s in stops])
    return np.stack([np.interp(v, p, c[:, i]) for i in range(3)], -1).astype(F)


def path(d, steps):      # 'M L C Q Z' の輪かくを、点の列に
    pts, cur = [], None
    for cmd, body in re.findall(r'([MLCQZ])([^MLCQZ]*)', d):
        v = [float(x) for x in re.findall(r'-?\d+(?:\.\d+)?', body)]
        q = [(v[i], v[i + 1]) for i in range(0, len(v), 2)]
        if cmd in 'ML':
            pts += q
        elif cmd == 'C':
            p0 = pts[-1]
            for k in range(1, steps + 1):
                t = k / steps; u = 1 - t
                pts.append(tuple(u**3 * p0[i] + 3 * u * u * t * q[0][i] + 3 * u * t * t * q[1][i] + t**3 * q[2][i] for i in (0, 1)))
        elif cmd == 'Q':      # 続く制御点は、中点でつなぐ（TrueType の決まり）
            p0 = pts[-1]
            for i in range(len(q) - 1):
                c = q[i]; e = q[i + 1] if i == len(q) - 2 else tuple((q[i][j] + q[i + 1][j]) / 2 for j in (0, 1))
                for k in range(1, steps + 1):
                    t = k / steps; u = 1 - t
                    pts.append(tuple(u * u * p0[j] + 2 * u * t * c[j] + t * t * e[j] for j in (0, 1)))
                p0 = e
    return pts


class Canvas:
    """ポスターの座標の枠 box を、1 px = m 画素で描く"""
    def __init__(self, m, box=BOX):
        self.m, (self.x0, self.y0, x1, y1) = m, box
        self.w, self.h = int(round((x1 - self.x0) * m)), int(round((y1 - self.y0) * m))
        self.X = np.broadcast_to((np.arange(self.w, dtype=F) + .5) / m + self.x0, (self.h, self.w))
        self.Y = np.broadcast_to(((np.arange(self.h, dtype=F) + .5) / m + self.y0)[:, None], (self.h, self.w))

    def fix(self, pts): return np.round(((np.array(pts, np.float64) - (self.x0, self.y0)) * self.m - .5) * 16).astype(np.int32)

    def fill(self, contours):      # 偶奇の決まりで塗る（R・B の穴）
        im = np.zeros((self.h, self.w), np.uint8)
        cv2.fillPoly(im, [self.fix(c) for c in contours], 255, cv2.LINE_AA, 4)
        return im

    def blur(self, a, r):      # 大きなぼかしは、縮めてから
        r *= self.m
        if r <= 6:
            return cv2.GaussianBlur(a, (0, 0), max(.3, r))
        q = max(1, int(r / 3))
        b = cv2.resize(a, (self.w // q, self.h // q), interpolation=cv2.INTER_AREA)
        return cv2.resize(cv2.GaussianBlur(b, (0, 0), r / q), (self.w, self.h), interpolation=cv2.INTER_CUBIC)

    def grow(self, mask, r):      # 形を r だけ太らせる
        return np.clip(r * self.m - cv2.distanceTransform(255 - mask, cv2.DIST_L2, 5) + .5, 0, 1).astype(F)


class Layer:
    """色にすき通りぐあいを掛けた形（前乗算）で持つ層"""
    def __init__(self, cv): self.c, self.a = np.zeros((cv.h, cv.w, 3), F), np.zeros((cv.h, cv.w), F)

    def put(self, color, alpha):
        k = alpha[..., None]
        self.c = color * k + self.c * (1 - k); self.a = alpha + self.a * (1 - alpha)

    def over(self, o):
        self.c = o.c + self.c * (1 - o.a[..., None]); self.a = o.a + self.a * (1 - o.a)

    def image(self):
        return np.dstack([np.clip(self.c / np.maximum(self.a, 1e-4)[..., None], 0, 255), np.clip(self.a * 255, 0, 255)]).astype(np.uint8)


def bevel(cv, mask, soft=.16, light=(-.22, -.975)):
    """縁からの距離の山で、刃のように面を分ける。返すのは（縁からの距離, 面のはっきりさ, 光の当たり）"""
    d = cv2.distanceTransform((mask > 127).astype(np.uint8) * 255, cv2.DIST_L2, 5)
    s = cv2.GaussianBlur(d, (0, 0), soft * cv.m)
    gx, gy = cv2.Sobel(s, cv2.CV_32F, 1, 0, ksize=3) / 8, cv2.Sobel(s, cv2.CV_32F, 0, 1, ksize=3) / 8
    return d / cv.m, np.hypot(gx, gy), gx * -light[0] + gy * -light[1]


def shards(cv, seed, n, box):
    """割れた石の面（R の足もと）。返すのは（面ごとの明るさ, 割れ目からの距離）"""
    rng = np.random.default_rng(seed)
    pts = np.stack([rng.uniform(box[0], box[2], n), rng.uniform(box[1], box[3], n)], -1).astype(F)
    q = max(1, int(cv.m / 2)); gx, gy = cv.X[::q, ::q], cv.Y[::q, ::q]
    near, second, who = np.full(gx.shape, 1e9, F), np.full(gx.shape, 1e9, F), np.zeros(gx.shape, np.int32)
    for i, (px, py) in enumerate(pts):
        d = (gx - px)**2 + ((gy - py) * .8)**2; hit = d < near
        second = np.where(hit, near, np.minimum(second, d)); who = np.where(hit, i, who); near = np.where(hit, d, near)
    tone = rng.uniform(-1, 1, n).astype(F)[who]; size = (cv.w, cv.h)
    return cv2.resize(tone, size, interpolation=cv2.INTER_NEAREST), cv2.resize(np.sqrt(second) - np.sqrt(near), size, interpolation=cv2.INTER_LINEAR)


def side(cv, mask):      # 字の厚み（右下へずらして重ねる）
    ex = cv.grow(mask, 2.6); deep = np.zeros_like(ex); depth = np.zeros_like(ex); n = int(5.2 * cv.m)
    for i in range(n, 0, -max(1, int(cv.m / 3))):
        dx, q = int(i * .30), np.zeros_like(ex)
        q[i:, dx:] = ex[:cv.h - i, :cv.w - dx]
        depth = np.where(q > deep, i / n, depth); deep = np.maximum(deep, q)
    return deep, depth


def face(cv, layer, mask, is_r, crack=None):
    """字の面。crack = R の割れた石の面（小さい版では使わない）"""
    X, Y, white = cv.X, cv.Y, rgb('#ffffff')
    edge, shade, deep = ramp(EDGE, X), ramp(SHADE, X), ramp(DEEP, X)
    layer.put(rgb('#090418'), cv.grow(mask, 3.0)); layer.put(mix(edge, white, .12), cv.grow(mask, 1.0)); layer.put(rgb('#12061f'), cv.grow(mask, .42))
    d, sharp, lit = bevel(cv, mask)
    k = (np.clip((Y - 122) / 138, 0, 1)**1.15 if is_r else np.clip((Y - 128) / 72, 0, 1)**1.5 * .72)[..., None]      # 下へ行くほど、色が濃い
    top, low = mix(white, mix(white, deep, .62), k), mix(shade, deep, k * .92 + .06)
    t = np.clip(lit / np.maximum(sharp, .05) * 2.6 + .5, 0, 1); t = t * t * (3 - 2 * t)
    c = mix(low, top, t[..., None])
    c = mix(c, mix(low, deep, .45), ((1 - t) * np.clip(d / 9, 0, 1) * .55)[..., None])
    if crack:
        tone, gap = crack
        w = np.clip((Y - 104) / 90, 0, 1) * np.clip((660 - X) / 130, 0, 1)      # 左下ほど強く
        c = c * (1 + (tone * .11 * w)[..., None]); c = mix(c, white, (np.clip(1 - gap / .42, 0, 1) * w * .62)[..., None])
        gx, gy = (X - (Y - 100) * SLANT) / 4.6, Y / 6.2; ix, iy = np.floor(gx).astype(np.int64), np.floor(gy).astype(np.int64)      # うしろの L には、夜の街の窓の明かり
        on = (((ix * 73856093) ^ (iy * 19349663)) % 997 / 997. > .62) & (gx - ix > .24) & (gx - ix < .74) & (gy - iy > .22) & (gy - iy < .68)
        w = np.clip((X - 770) / 150, 0, 1) * np.clip((Y - 92) / 50, 0, 1) * np.clip((d - 1.4) / 1.2, 0, 1) * (.16 + .34 * (1 - t))
        c = mix(c, mix(deep, white, .15), (on * w)[..., None])
    c = mix(c, white, (np.clip((.70 - sharp) / .35, 0, 1) * np.clip((d - 1.2) / 1.2, 0, 1) * .9)[..., None])      # 面と面のさかいの、白い峰
    c = mix(c, white, (np.clip(1 - np.abs(d - .55) / .5, 0, 1) * t * .75)[..., None])      # 明るい側の縁
    c = mix(c, mix(deep, white, .35), (np.clip(1 - np.abs(d - .6) / .55, 0, 1) * (1 - t) * .6)[..., None])      # 暗い側の照り返し
    layer.put(np.clip(c, 0, 255), mask.astype(F) / 255)


def letters(cv, shapes, fat=0):
    """字。返すのは（うしろの光, EBELL, R）。fat = 小さく出すときに、線を太らせる量"""
    m = {k: cv.fill([path(d, 90) for d in shapes['rebell'][k]]) for k in ORDER}
    if fat:
        m = {k: (cv.grow(v, fat) * 255).astype(np.uint8) for k, v in m.items()}
    rest = np.maximum.reduce([m[k] for k in ORDER[1:]]); every = np.maximum(rest, m['R'])
    glow, word, big = Layer(cv), Layer(cv), Layer(cv)
    glow.put(rgb(NIGHT), np.clip(cv.blur(cv.grow(every, 3), 7) * .9, 0, .74))
    glow.put(ramp(EDGE, cv.X), np.clip(cv.blur(cv.grow(every, 1.2), 3.6) * .85 + cv.blur(cv.grow(every, 1.), 11) * .6, 0, .86))
    crack = None if fat else shards(cv, 5, 150, (400, 60, 660, 290))
    for layer, mask in ((word, rest), (big, m['R'])):
        if not fat:
            edge = ramp(EDGE, cv.X); a, depth = side(cv, mask); layer.put(mix(edge * .62, edge * .16, depth[..., None]), a)
        face(cv, layer, mask, layer is big, crack)
    return glow, word, big


def ribbon(curves, peak=.60, thin=.1, steps=140):
    """軌跡の芯の線と、向き（内がわ）、太さの変わり方（はしは細く、peak でいちばん太い）"""
    p = []
    for a in curves:
        t = np.arange(steps)[:, None] / steps; u = 1 - t; a = np.array(a, np.float64)
        p.append(u**3 * a[0] + 3 * u * u * t * a[1] + 3 * u * t * t * a[2] + t**3 * a[3])
    p = np.concatenate(p + [np.array([curves[-1][3]], np.float64)])
    d = np.gradient(p, axis=0); n = np.stack([-d[:, 1], d[:, 0]], -1); n /= np.linalg.norm(n, axis=1, keepdims=True) + 1e-6
    s = np.r_[0, np.cumsum(np.hypot(*np.diff(p, axis=0).T))]; s /= s[-1]
    w = np.where(s < peak, thin + (1 - thin) * np.sin(np.clip(s / peak, 0, 1) * np.pi / 2)**1.6, thin + (1 - thin) * np.cos(np.clip((s - peak) / (1 - peak), 0, 1) * np.pi / 2)**1.05)
    return p, n, s, w


def arcs(cv, thick=1.):
    """刃の軌跡: 外の縁が鋭く光り、内がわへ、すじになって流れて消える"""
    layer = Layer(cv)
    for curves, core, wide, c1, c2, glow, seed in ((RED, 3.4, 34, '#fff0ea', '#ff2442', '#ff1f45', 1), (BLUE, 3.6, 30, '#f6ffff', '#1fdcff', '#12a8ff', 2)):
        p, n, s, w = ribbon(curves); rng = np.random.default_rng(seed); flow, k = np.zeros((cv.h, cv.w), F), 26; core *= thick
        for i in range(k):
            u = i / (k - 1); br = (1 - u)**1.7 * (.55 + .45 * rng.random())
            a, b = .05 + .16 * rng.random() + u * .18, .99 - .10 * rng.random() - u * .16; ok = (s >= a) & (s <= b)
            if ok.sum() < 8:
                continue
            tip = np.clip(np.minimum((s - a) / .18, (b - s) / .12), 0, 1)[ok]; o0 = wide * u * w[ok]; o1 = o0 + wide / (k - 1) * 1.25 * w[ok] * tip
            flow = np.maximum(flow, cv.fill([np.concatenate([p[ok] + n[ok] * o0[:, None], (p[ok] + n[ok] * o1[:, None])[::-1]])]).astype(F) / 255 * br)
        layer.put(rgb(glow), np.clip(cv.blur(flow, 2.2) * .55 + cv.blur(flow, 7) * .6, 0, .8))
        layer.put(mix(rgb(c2), rgb(c1), (flow**2 * .35)[..., None]), np.clip(flow * .86, 0, 1))
        line = cv.fill([np.concatenate([p + n * (w * core)[:, None], (p - n * (w * core * .35)[:, None])[::-1]])]).astype(F) / 255
        layer.put(rgb(glow), np.clip(cv.blur(line, 1.8) + cv.blur(line, 5) * .9, 0, .9)); layer.put(rgb(c1), line)
    return layer


def star(cv, fat=1.):
    """交わる所の光: 2 つめの E を断つ刃と、横の光のすじ"""
    layer, (cx, cy), pi = Layer(cv), CROSS, np.pi; tilt = np.arctan2(1, SLANT); red = rgb('#ff1f3f')
    def spikes(items):
        m = np.zeros((cv.h, cv.w), F)
        for an, r, w in items:
            c, s = np.cos(an), np.sin(an); w *= fat
            m = np.maximum(m, cv.fill([[(cx + c * r, cy + s * r), (cx - s * w, cy + c * w), (cx - c * w * .6, cy - s * w * .6), (cx + s * w, cy - c * w)]]).astype(F) / 255)
        return m
    blade, core = spikes([(tilt + pi, 138, 3.0), (tilt, 66, 2.9)]), spikes([(tilt + pi, 112, 1.5), (tilt, 54, 1.6)])
    flat = spikes([(0, 92, 2.0), (pi, 104, 2.0)]); small = spikes([(.62, 30, 1.2), (.62 + pi, 38, 1.2), (-.5, 34, 1.1), (-.5 + pi, 32, 1.1)])
    r = np.hypot(cv.X - cx, cv.Y - cy)
    layer.put(red, np.clip(cv.blur(blade, 3.) * 1.5 + cv.blur(np.maximum(flat, small), 2.4) * 1.2 + np.exp(-(r / 17)**2) * .9, 0, .95))
    layer.put(red, blade); layer.put(rgb('#ff8aa0'), np.maximum(flat, small) * .95)
    layer.put(rgb('#ffffff'), np.clip(core + np.maximum(flat * np.exp(-(r / 60)**2), small) * 1.3 + np.exp(-(r / 8.5)**2) * 1.5, 0, 1))
    return layer


def subtitle(cv, shapes, sub=SUB, fat=0):
    """副題: 紅は紅、蒼は蒼、交と錯は、ななめに断って両方の色"""
    layer, white, size = Layer(cv), rgb('#ffffff'), sub['size']
    for i, ch in enumerate(KANJI):
        x, yb = sub['x'] + i * sub['step'], sub['base']
        # 重なった輪かくがあるので、外がわ（いちばん大きい輪と同じ向き）を塗ってから、穴を抜く
        ring = [cv.fix([(x + a / 1000 * size - b / 1000 * size * .20, yb + b / 1000 * size) for a, b in path(z, 10)]) for z in shapes['title'][ch].split('Z') if z]
        area = [cv2.contourArea(z.astype(F) / 16, oriented=True) for z in ring]; way = np.sign(max(area, key=abs)); m = np.zeros((cv.h, cv.w), np.uint8)
        for z, a in zip(ring, area):
            if np.sign(a) == way: cv2.fillPoly(m, [z], 255, cv2.LINE_AA, 4)
        for z, a in zip(ring, area):
            if np.sign(a) != way:
                hole = np.zeros_like(m); cv2.fillPoly(hole, [z], 255, cv2.LINE_AA, 4); m = np.minimum(m, 255 - hole)
        if fat:
            m = (cv.grow(m, fat) * 255).astype(np.uint8)
        v = np.clip((cv.Y - (yb - size * .86)) / (size * .95), 0, 1)[..., None]; red, blue = mix(rgb('#ff8b90'), rgb('#ff1433'), v), mix(rgb('#9be0ff'), rgb('#1668ff'), v)
        layer.put(rgb(NIGHT), np.clip(cv.blur(cv.grow(m, 2.), 2.6) * .95, 0, .9))
        layer.put(rgb(['#ff1f3f', '#1f7dff', '#ff3fa0', '#2fb8ff'][i]), np.clip(cv.blur(cv.grow(m, .8), 1.8) * .55, 0, .5)); layer.put(rgb('#090418'), cv.grow(m, 1.7))
        if i < 2:
            c = (red, blue)[i]
        else:
            cut = (cv.X - (x + size * .5)) + (cv.Y - (yb - size * .40)) * .75
            c = mix(mix(rgb('#ff9aa2'), rgb('#ff1433'), v), mix(rgb('#b9f4ff'), rgb('#1678ff'), v), np.clip(cut * cv.m * .8 + .5, 0, 1)[..., None])
            c = mix(c, white, np.clip(1 - np.abs(cut) / 1.1, 0, 1)[..., None])
        d, _, lit = bevel(cv, m, .12)
        c = mix(c, white, (np.clip(1 - np.abs(d - .35) / .4, 0, 1) * np.clip(lit * 2.5, 0, 1) * .65)[..., None]); layer.put(np.clip(c, 0, 255), m.astype(F) / 255)
    return layer


def shrink(im, w):      # すき通りぐあいを掛けたまま縮める（ふちに黒や白を出さない）
    a = im[..., 3:].astype(F) / 255; h = int(round(im.shape[0] * w / im.shape[1]))
    q = cv2.resize(np.dstack([im[..., :3] * a, im[..., 3].astype(F)]), (w, h), interpolation=cv2.INTER_AREA)
    return np.dstack([np.clip(q[..., :3] / np.maximum(q[..., 3:] / 255, 1e-3), 0, 255), q[..., 3:]]).astype(np.uint8)


def data(im, q=90):
    b = io.BytesIO(); Image.fromarray(im, 'RGBA').save(b, 'WEBP', quality=q, method=6, alpha_quality=95)
    return 'data:image/webp;base64,' + base64.b64encode(b.getvalue()).decode('ascii')


def crop(im, q=90):
    """すき通った所を切り落とす。[x, y, 幅, 高さ, 絵]（位置と大きさは、題字の枠 638 × 266 の中で）"""
    ys, xs = np.where(im[..., 3] > 1); k = (BOX[2] - BOX[0]) / im.shape[1]
    x0, x1, y0, y1 = max(0, xs.min() - 2), min(im.shape[1], xs.max() + 3), max(0, ys.min() - 2), min(im.shape[0], ys.max() + 3)
    return [round(float(v) * k, 3) for v in (x0, y0, x1 - x0, y1 - y0)] + [data(im[y0:y1, x0:x1], q)]


def svg(curves):      # 軌跡の線（題の画面で、筆で引くように現すため）。題字の枠の座標
    f = lambda p: '%g %g' % (round(p[0] - BOX[0], 1), round(p[1] - BOX[1], 1))
    return 'M' + f(curves[0][0]) + ''.join('C' + ' '.join(f(p) for p in c[1:]) for c in curves)


def favicon(shapes):
    """ブラウザーのタブの印: R と、交わる光"""
    m = 1.35; cv = Canvas(m * 2, (408, 62, 408 + 190, 62 + 190)); mask = (cv.grow(cv.fill([path(d, 90) for d in shapes['rebell']['R']]), 2.2) * 255).astype(np.uint8)
    base = Layer(cv); r = np.hypot(cv.X - 503, cv.Y - 157); disc = np.clip((93 - r) * cv.m + .5, 0, 1)
    base.put(mix(rgb('#3a0a3c'), rgb('#0a0a34'), np.clip((cv.X - 420) / 170, 0, 1)[..., None]), disc)
    ring = np.clip((93 - r) * cv.m + .5, 0, 1) * np.clip((r - 86) * cv.m + .5, 0, 1); base.put(mix(rgb('#ff2448'), rgb('#25d6ff'), np.clip((cv.X - 440) / 130, 0, 1)[..., None]), ring)
    q = Layer(cv); face(cv, q, mask, True); base.over(q)
    return shrink(base.image(), 64)


def small_font(ttf, shapes, key, text):
    from fontTools import subset
    from fontTools.ttLib import TTFont
    font = TTFont(ttf); opt = subset.Options(); opt.layout_features = []; opt.hinting = False; opt.name_IDs = [0, 13, 14]
    opt.drop_tables += ['GSUB', 'GPOS', 'GDEF', 'vhea', 'vmtx', 'VORG', 'BASE', 'DSIG', 'gasp', 'meta', 'STAT']
    s = subset.Subsetter(opt); s.populate(text=text); s.subset(font); font.flavor = 'woff2'; b = io.BytesIO(); font.save(b)
    shapes[key] = base64.b64encode(b.getvalue()).decode('ascii')
    with open(SHAPES, 'w', encoding='utf-8', newline='\n') as f:
        json.dump(shapes, f, ensure_ascii=False, indent=0)


def main():
    arg = sys.argv[1:]
    with open(SHAPES, encoding='utf-8') as f:
        shapes = json.load(f)
    if arg[:1] == ['--font']:
        small_font(arg[1], shapes, 'font', MENU)
    if arg[:1] == ['--sans']:
        small_font(arg[1], shapes, 'sans', SANS)
    cv = Canvas(6.); glow, word, big = letters(cv, shapes)
    L = [('glow', glow), ('arcs', arcs(cv)), ('word', word), ('big', big), ('star', star(cv)), ('sub', subtitle(cv, shapes))]      # 重ねる順
    L = [(k, v.image()) for k, v in L]
    if arg[:1] == ['--png']:
        os.makedirs(arg[1], exist_ok=True); full = Image.new('RGBA', (cv.w, cv.h))
        for i, (k, im) in enumerate(L):
            q = Image.fromarray(im, 'RGBA'); q.save(os.path.join(arg[1], 'logo_%d_%s.png' % (i + 1, k))); full.alpha_composite(q)
        full.save(os.path.join(arg[1], 'logo.png'))
    # 小さく出す版（計器・章の終わり）: 線を太らせ、軌跡と副題も太く大きく
    c2 = Canvas(4.); g2, w2, b2 = letters(c2, shapes, .9); s2 = Layer(c2)
    for o in (g2, arcs(c2, 1.7), w2, b2, star(c2, 1.5), subtitle(c2, shapes, {'size': 60., 'step': 74., 'x': 676., 'base': 274.}, .5)):
        s2.over(o)
    art = {k: crop(shrink(im, 330 if k == 'glow' else 1320), 80 if k == 'glow' else 90) for k, im in L}
    art['small'] = crop(shrink(s2.image(), 620), 90)
    with open(OUT, 'w', encoding='utf-8', newline='\n') as f:
        f.write('// make_logo.py が生成したファイル（手で編集しない）。題字の層: [x, y, 幅, 高さ, 絵]（題字の枠 w × h の中の位置）\n')
        f.write('window.REBELL_LOGO = {\n  w: %d, h: %d, cross: [%d, %d], slant: %g,\n' % (BOX[2] - BOX[0], BOX[3] - BOX[1], CROSS[0] - BOX[0], CROSS[1] - BOX[1], SLANT))
        f.write('  // 字の切れ目（字の下の線の上での x。上へは slant のとおりにかたむく）と、副題の字の切れ目\n')
        f.write('  cuts: [%s], base: %d, kanji: [%s],\n' % (', '.join('%d' % (x - BOX[0]) for x in (534, 628, 708, 811, 899, 1030)), 200 - BOX[1], ', '.join('%g' % (SUB['x'] - 14 + i * SUB['step'] - BOX[0]) for i in range(5))))
        f.write('  red: "%s",\n  blue: "%s",\n' % (svg(RED), svg(BLUE)))
        for k, v in art.items():
            f.write('  %s: [%s, "%s"],\n' % (k, ', '.join('%g' % x for x in v[:4]), v[4])); print(k, v[:4], len(v[4]) // 1024, 'KB')
        f.write('  // 題のメニューの字体: Shippori Mincho B1（Copyright 2021 The Shippori Mincho Project Authors、SIL Open Font License 1.1）から、使う字だけ\n')
        f.write('  font: "data:font/woff2;base64,%s",\n  sans: "data:font/woff2;base64,%s"\n};\n' % (shapes['font'], shapes['sans']))
    print('wrote', OUT, os.path.getsize(OUT) // 1024, 'KB')
    # ブラウザーのタブの印は、template.html の中へじかに入れる（PNG。Safari は WebP の印を出さない）
    b = io.BytesIO(); Image.fromarray(favicon(shapes), 'RGBA').save(b, 'PNG', optimize=True); page = os.path.join(HERE, 'template.html')
    with open(page, encoding='utf-8') as f:
        html = f.read()
    html, n = re.subn(r'<link rel="icon"[^>]*>', '<link rel="icon" type="image/png" href="data:image/png;base64,%s">' % base64.b64encode(b.getvalue()).decode('ascii'), html)
    if n != 1:
        sys.exit('template.html に、<link rel="icon"> の行がありません')
    with open(page, 'w', encoding='utf-8', newline='\n') as f:
        f.write(html)


if __name__ == '__main__':
    main()

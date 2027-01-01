# -*- coding: utf-8 -*-
"""ドット絵の道具。すべて 640×360 の元の点で描く（ぼかし・半端な点は使わない）"""
import numpy as np, math
from PIL import Image

B4 = np.array([[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]], float) / 16 + 1 / 32
_b = np.array([[0]])
while _b.shape[0] < 8: _b = np.block([[4 * _b, 4 * _b + 2], [4 * _b + 3, 4 * _b + 1]])
B8 = _b / 64. + 1 / 128


def hx(s): s = s.lstrip('#'); return tuple(int(s[i:i + 2], 16) for i in (0, 2, 4))
def R(s): return np.array([hx(c) for c in s.split()], np.uint8)
def blank(w, h): return np.zeros((h, w, 4), np.uint8)
def grid(w, h): y, x = np.mgrid[0:h, 0:w]; return x + .5, y + .5
def bay(w, h, ox=0, oy=0, n=4): M = B4 if n == 4 else B8; k = M.shape[0]; return np.tile(M, ((h + k) // k + 1, (w + k) // k + 1))[oy % k:oy % k + h, ox % k:ox % k + w]
def lerp(a, b, t): return a + (b - a) * t
def ss(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)


def paint(im, mask, rgb, a=255):
    """点をぬる。a < 255 なら、下の色とまぜる"""
    c = np.array(hx(rgb) if isinstance(rgb, str) else rgb, float)
    if a >= 255: im[mask, :3] = c; im[mask, 3] = 255; return
    k = a / 255.; b = im[mask].astype(float); ba = b[:, 3:] / 255.; oa = k + ba * (1 - k); im[mask, :3] = np.round((c * k + b[:, :3] * ba * (1 - k)) / np.maximum(oa, 1e-6)); im[mask, 3] = np.round(oa[:, 0] * 255)


def shade(im, mask, v, ramp, dit=0., ox=0, oy=0, n=4):
    """明るさ v(0〜1) を、色の段 ramp におきかえてぬる。dit = あみ点の強さ（1 = となりの段と、まるごとまぜる）"""
    h, w = mask.shape; k = len(ramp); q = v * k + (bay(w, h, ox, oy, n) - .5) * dit; i = np.clip(np.floor(q), 0, k - 1).astype(int); im[mask, :3] = ramp[i[mask]]; im[mask, 3] = 255


def over(dst, src, x, y, flip=False, a=1.):
    if flip: src = src[:, ::-1]
    h, w = src.shape[:2]; H, W = dst.shape[:2]; x0, y0 = max(0, x), max(0, y); x1, y1 = min(W, x + w), min(H, y + h)
    if x1 <= x0 or y1 <= y0: return
    s = src[y0 - y:y1 - y, x0 - x:x1 - x].astype(float); d = dst[y0:y1, x0:x1].astype(float); sa = s[..., 3:] / 255. * a; da = d[..., 3:] / 255.; oa = sa + da * (1 - sa); rgb = (s[..., :3] * sa + d[..., :3] * da * (1 - sa)) / np.maximum(oa, 1e-6); dst[y0:y1, x0:x1, :3] = np.round(rgb); dst[y0:y1, x0:x1, 3] = np.round(oa[..., 0] * 255)


def dil(m, n=1, diag=False):
    for _ in range(n):
        q = m.copy(); q[1:] |= m[:-1]; q[:-1] |= m[1:]; q[:, 1:] |= m[:, :-1]; q[:, :-1] |= m[:, 1:]
        if diag: q[1:, 1:] |= m[:-1, :-1]; q[:-1, :-1] |= m[1:, 1:]; q[1:, :-1] |= m[:-1, 1:]; q[:-1, 1:] |= m[1:, :-1]
        m = q
    return m


def outline(im, rgb, n=1, diag=False, a=255):
    """まわりに線を足す（絵の外がわ）"""
    m = im[..., 3] >= 128; o = dil(m, n, diag) & ~m; r = im.copy(); paint(r, o, rgb, a); return r


def pad(im, l, t, r, b): h, w = im.shape[:2]; o = blank(w + l + r, h + t + b); o[t:t + h, l:l + w] = im; return o


# ---- むら（なめらかな乱れ） ----
def noise(w, h, cx, cy=None, seed=0, wrap=False):
    cy = cy or cx; r = np.random.RandomState(int(abs(seed)) % 99991); gw, gh = int(math.ceil(w / cx)) + 2, int(math.ceil(h / cy)) + 2; g = r.rand(gh, gw)
    if wrap: kx = max(1, int(round(w / cx))); g[:, kx:kx * 2] = g[:, :min(kx, gw - kx)] if gw - kx <= kx else g[:, kx:kx * 2]; g = np.array([[g[j, i % kx] for i in range(gw)] for j in range(gh)]); cx = w / kx
    x, y = np.arange(w) / cx, np.arange(h) / cy; xi, yi = x.astype(int), y.astype(int); fx, fy = x - xi, y - yi; fx = fx * fx * (3 - 2 * fx); fy = (fy * fy * (3 - 2 * fy))[:, None]
    a = g[yi][:, xi] * (1 - fx) + g[yi][:, xi + 1] * fx; b = g[yi + 1][:, xi] * (1 - fx) + g[yi + 1][:, xi + 1] * fx; return a * (1 - fy) + b * fy


def fbm(w, h, c, oct=4, seed=0, k=.5, wrap=False, cy=None):
    s = np.zeros((h, w)); a = 1; t = 0; cy = cy or c
    for i in range(oct): s += a * noise(w, h, max(1.01, c / 2 ** i), max(1.01, cy / 2 ** i), seed + i * 17, wrap); t += a; a *= k
    return s / t


# ---- 形 ----
def poly(w, h, pts):
    from PIL import ImageDraw
    k = 4; m = Image.new('L', (w * k, h * k)); ImageDraw.Draw(m).polygon([(x * k, y * k) for x, y in pts], fill=255); a = np.asarray(m, float).reshape(h, k, w, k).mean((1, 3)); return a >= 127


def spline(pts, n=24):
    """通る点から、なめらかな線（x, y, 太さ …）"""
    P = np.array(pts, float); P = np.vstack([2 * P[0] - P[1], P, 2 * P[-1] - P[-2]]); o = []
    for i in range(1, len(P) - 2):
        p0, p1, p2, p3 = P[i - 1], P[i], P[i + 1], P[i + 2]
        for j in range(n): t = j / n; o.append(.5 * ((2 * p1) + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t + (-p0 + 3 * p1 - 3 * p2 + p3) * t ** 3))
    o.append(P[-2]); return np.array(o)


def stroke(w, h, pts, n=24):
    """太さのある線。返り：近さ d（1 の内がわが線の中）、横の位置 s（-1〜1）、縦の位置 t（0〜1）"""
    q = spline(pts, n) if len(pts) > 1 else np.array(pts, float); x, y = grid(w, h); best = np.full((h, w), 1e9); S = np.zeros((h, w)); T = np.zeros((h, w)); L = np.concatenate([[0], np.cumsum(np.hypot(np.diff(q[:, 0]), np.diff(q[:, 1])))]); L /= max(L[-1], 1e-6)
    for i in range(len(q) - 1):
        ax, ay, ar = q[i][:3]; bx, by, br = q[i + 1][:3]; dx, dy = bx - ax, by - ay; ll = dx * dx + dy * dy + 1e-9; R0 = max(ar, br) + 2; x0, x1 = int(max(0, min(ax, bx) - R0)), int(min(w, max(ax, bx) + R0 + 1)); y0, y1 = int(max(0, min(ay, by) - R0)), int(min(h, max(ay, by) + R0 + 1))
        if x1 <= x0 or y1 <= y0: continue
        X, Y = x[y0:y1, x0:x1], y[y0:y1, x0:x1]; t = np.clip(((X - ax) * dx + (Y - ay) * dy) / ll, 0, 1); px, py = X - (ax + dx * t), Y - (ay + dy * t); rr = np.maximum(ar + (br - ar) * t, .3); d = np.hypot(px, py) / rr; b = best[y0:y1, x0:x1]; m = d < b; b[m] = d[m]; nl = math.sqrt(ll); side = (px * (-dy) + py * dx) / nl / rr; S[y0:y1, x0:x1][m] = side[m]; T[y0:y1, x0:x1][m] = (L[i] + (L[i + 1] - L[i]) * t)[m]
    return best, S, T


def save(im, p, k=1, bg=None):
    i = Image.fromarray(im, 'RGBA')
    if bg: b = Image.new('RGBA', i.size, hx(bg) + (255,)); b.alpha_composite(i); i = b
    if k > 1: i = i.resize((i.width * k, i.height * k), 0)
    i.save(p); return i


def load(p): return np.array(Image.open(p).convert('RGBA'))
def trim(im): ys, xs = np.where(im[..., 3] > 0); return im[ys.min():ys.max() + 1, xs.min():xs.max() + 1], xs.min(), ys.min()
def text(s, font, size, spacing=0):
    """字を、ぼかさずに点で出す（True の点 = 字）"""
    from PIL import ImageFont, ImageDraw
    f = ImageFont.truetype(font, size); xs = 0; W = sum(int(f.getlength(c)) + spacing for c in s) + size; im = Image.new('1', (W, size * 2)); d = ImageDraw.Draw(im); d.fontmode = '1'
    for c in s: d.text((xs, size // 3), c, font=f, fill=1); xs += int(f.getlength(c)) + spacing
    return np.asarray(im)[:, :xs]

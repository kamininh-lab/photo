# -*- coding: utf-8 -*-
"""会話の顔。主君の表情集 12 枚を、ドット絵の細かさにそろえる（形と色は、元の絵のまま）"""
import os as _o; _E = _o.path.dirname(_o.path.abspath(__file__)); _R = _o.path.normpath(_E + '/../../..')      # ここ（元の絵 src/・字体 ji/・途中の物 e/ は、手元だけ）と rebell_src
from px import *
from collections import deque
SRC = _E + '/src/'
# 名前: (左, 上, 大きさ, 背景をぬくか)
BOX = dict(normal=(74, -6, 312, 1), talk=(76, -6, 312, 1), puzzled=(50, -6, 312, 1), surprise=(78, -6, 312, 1), shy=(50, 6, 312, 1), joy=(72, -6, 312, 1), worry=(66, -6, 312, 1), cheer=(72, -6, 312, 1), guide=(0, -6, 312, 1), lead=(88, 0, 306, 0), happy=(104, 0, 306, 0), realize=(108, 0, 306, 0))


def nuki(a):
    """暗い背景をぬく。ふちから、暗い紺だけをたどる"""
    h, w = a.shape[:2]; f = a.astype(float); lum = f @ [.3, .59, .11]; bgc = (lum < 26) & (f[..., 2] > f[..., 0] * 1.25) | (f[..., 2] - f[..., 1] > 22) & (lum < 60) & (f[..., 0] - f[..., 1] > 8) & (f[..., 1] < 32)
    m = np.zeros((h, w), bool); q = deque(); H = int(h * .80)
    for x in range(w): q.append((0, x))
    for y in range(H): q.append((y, 0)); q.append((y, w - 1))
    while q:
        y, x = q.popleft()
        if y < 0 or x < 0 or y >= h or x >= w or m[y, x] or not bgc[y, x]: continue
        m[y, x] = True; q.extend(((y + 1, x), (y - 1, x), (y, x + 1), (y, x - 1)))
    # 島（しるしの類）を消す：いちばん大きいかたまりだけ残す
    fg = ~m; lab = np.zeros((h, w), int); n = 0; best = (0, 0)
    for sy in range(0, h, 3):
        for sx in range(0, w, 3):
            if fg[sy, sx] and not lab[sy, sx]:
                n += 1; c = 0; q = deque([(sy, sx)]); lab[sy, sx] = n
                while q:
                    y, x = q.popleft(); c += 1
                    for yy, xx in ((y + 1, x), (y - 1, x), (y, x + 1), (y, x - 1)):
                        if 0 <= yy < h and 0 <= xx < w and fg[yy, xx] and not lab[yy, xx]: lab[yy, xx] = n; q.append((yy, xx))
                best = max(best, (c, n))
    keep = lab == best[1]
    # 髪とえりにかこまれた背景も、ぬく
    navy = keep & (lum < 24) & (f[..., 2] > f[..., 0] * 1.7) & (f[..., 2] > f[..., 1] * 1.7); seen = np.zeros((h, w), bool)
    for sy in range(0, h, 3):
        for sx in range(0, w, 3):
            if navy[sy, sx] and not seen[sy, sx]:
                g = []; q = deque([(sy, sx)]); seen[sy, sx] = True
                while q:
                    y, x = q.popleft(); g.append((y, x))
                    for yy, xx in ((y + 1, x), (y - 1, x), (y, x + 1), (y, x - 1)):
                        if 0 <= yy < h and 0 <= xx < w and navy[yy, xx] and not seen[yy, xx]: seen[yy, xx] = True; q.append((yy, xx))
                if len(g) > 90:
                    for y, x in g: keep[y, x] = False
    return keep


def small(a, al, box, N):
    """線を残して、小さくする"""
    X, Y, S = box; k = 6; im = Image.fromarray(np.dstack([a, (al * 255).astype(np.uint8)]), 'RGBA').crop((X, Y, X + S, Y + S)).resize((N * k, N * k), Image.BICUBIC); f = np.asarray(im, float); A = f[..., 3:] / 255.; rgb = f[..., :3]
    b = rgb.reshape(N, k, N, k, 3).transpose(0, 2, 1, 3, 4).reshape(N, N, k * k, 3); w = A.reshape(N, k, N, k, 1).transpose(0, 2, 1, 3, 4).reshape(N, N, k * k, 1) + 1e-4; lum = b @ np.array([.3, .59, .11]); mean = (b * w).sum(2) / w.sum(2); o = np.argsort(lum + (w[..., 0] < .5) * 999, axis=2); n = k * k // 4; dark = np.take_along_axis(b, o[:, :, :n, None], 2).mean(2); lm = mean @ [.3, .59, .11]; ld = dark @ [.3, .59, .11]; q = np.clip((lm - ld - 20) / 60, 0, 1)[..., None] * .62; out = mean * (1 - q) + dark * q; return out, w.mean(2)[..., 0] > .5


def kmeans(P, k, seed=3, it=24):
    r = np.random.RandomState(seed); C = P[r.choice(len(P), k, False)]
    for _ in range(it):
        d = ((P[:, None] - C[None]) ** 2).sum(2); i = d.argmin(1)
        for j in range(k):
            if (i == j).any(): C[j] = P[i == j].mean(0)
            else: C[j] = P[d.min(1).argmax()]
    return C


def lab(c):
    c = np.asarray(c, float) / 255.; l = c @ [.3, .59, .11]; return np.stack([l * 1.5, (c[..., 0] - c[..., 1]) * 1.4, (c[..., 2] - c[..., 1]) * 1.1], -1)


def make(N=96, k=40, names=None, box=BOX, seed=3):
    raw = {}
    for n in names or BOX:
        a = np.asarray(Image.open(SRC + n + '.webp').convert('RGB')); X, Y, S, cut = box[n]; al = nuki(a) if cut else np.ones(a.shape[:2], bool); al[:1] = al[1:2]; pad_ = np.zeros((40, a.shape[1])); s, m = small(a, al, (X, max(Y, 0) if not cut else Y, S), N); raw[n] = (s, m)
    P = np.concatenate([s[m] for n, (s, m) in raw.items() if box[n][3]]); r = np.random.RandomState(1); P = P[r.choice(len(P), min(9000, len(P)), False)]; C = kmeans(np.concatenate([lab(P)], 1), k); 
    # 段の代表色は、近い点の平均
    i = ((lab(P)[:, None] - C[None]) ** 2).sum(2).argmin(1); pal = np.array([P[i == j].mean(0) if (i == j).any() else [0, 0, 0] for j in range(k)]); out = {}
    for n, (s, m) in raw.items():
        if box[n][3]: L = lab(s); i = ((L[:, :, None] - lab(pal)[None, None]) ** 2).sum(3).argmin(2); c = pal[i]
        else:
            q = s[m]; r2 = np.random.RandomState(2); q = q[r2.choice(len(q), min(6000, len(q)), False)]; C2 = kmeans(lab(q), 60); j = ((lab(q)[:, None] - C2[None]) ** 2).sum(2).argmin(1); p2 = np.array([q[j == t].mean(0) if (j == t).any() else [0, 0, 0] for t in range(60)]); i = ((lab(s)[:, :, None] - lab(p2)[None, None]) ** 2).sum(3).argmin(2); c = p2[i]
        o = blank(N, N); o[..., :3] = np.round(c); o[..., 3] = m * 255; out[n] = o
    return out


if __name__ == '__main__':
    import sys
    for N in (96, 128):
        o = make(N); W = blank(N * 6 + 7 * 4, N * 2 + 3 * 4); W[...] = (30, 26, 62, 255)
        for i, (n, im) in enumerate(o.items()): over(W, im, 4 + (i % 6) * (N + 4), 4 + (i // 6) * (N + 4))
        save(W, f'out/kao{N}.png', 3 if N == 96 else 2)

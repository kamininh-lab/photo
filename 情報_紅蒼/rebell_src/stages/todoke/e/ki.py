# -*- coding: utf-8 -*-
"""草木と石と空。背景の部品"""
import numpy as np, math
from px import *
SORA = R('#0a0a26 #0e0d30 #14113d #1b164c #241b5c #30216c #40287a #543086 #6d3a90 #8a4696 #a95697 #c76a96')
KUMO = R('#1c1649 #2a1e61 #3d2877 #57358a #78479b #a05ea8 #c97fb4 #eda6be')
HA = R('#070d1c #0a1829 #0d2636 #113a43 #18514b #246b52 #3a8857 #64a862 #9cc878')          # 夜の葉
HA2 = R('#060a1e #0a1330 #101f44 #172f55 #1f4463 #2b5f70 #43807c #6fa58c')               # 遠い葉（青い）
ISHI = R('#0d1026 #181d3a #262e50 #384466 #505f7e #6d7e97 #93a2b0 #c2cbc9')              # 石
TSUCHI = R('#10102c #1a1a3e #282852 #3a3966 #524f7c #706b93 #948eab #bab6c4')            # 月あかりの白砂
LINE = '#080614'


def leaf(L, W, ang, tone, P, vein=True, curl=0.):
    """葉 1 枚。ang = 度（0 が右、反時計まわり）。返り：絵と、つけねの位置"""
    n = int(L * 2 + 6); c = n // 2; x, y = grid(n, n); a = math.radians(ang); dx, dy = x - c, y - c; t = (dx * math.cos(a) - dy * math.sin(a)) / L; s = (dx * math.sin(a) + dy * math.cos(a)); s = s - curl * L * t * t; w = W * np.sin(np.clip(t, 0, 1) ** .8 * math.pi) ** .9
    m = (t > 0) & (t < 1) & (np.abs(s) <= np.maximum(w, .45)); im = blank(n, n); up = s < 0; k = np.full((n, n), tone); k = np.where(up, tone + 1, tone - 1); k = np.where(vein & (np.abs(s) < .5) & (W > 1.6), tone + 2, k); k = np.where(t < .16, tone - 1, k); im[m, :3] = P[np.clip(k[m], 0, len(P) - 1)]; im[m, 3] = 255; return im, c


_leaf = {}
def lf(L, W, ang, tone, P, key, vein=True, curl=0.):
    k = (key, L, round(W, 1), int(ang // 12) * 12, tone, vein, round(curl, 1))
    if k not in _leaf: _leaf[k] = leaf(L, W, k[3], tone, P, vein, curl)
    return _leaf[k]


def crown(im, blobs, P, key, seed=1, L=(4, 7), W=(1.3, 2.1), dens=.42, light=(.35, -.94), lo=1, hi=6, down=35):
    """枝葉のかたまり。blobs = [(cx, cy, rx, ry, 明るさのずれ)]。奥（下）から手前（上）へ、葉を 1 枚ずつ置く"""
    r = np.random.RandomState(seed); H, Wd = im.shape[:2]
    for cx, cy, rx, ry, dv in blobs:
        x, y = grid(Wd, H); d = ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2; jag = noise(Wd, H, 5, 4, seed + int(cx)) * .5; core = d + jag * .6 < 1.0; im[core, :3] = P[max(0, lo - 1)]; im[core, 3] = 255
        n = int(rx * ry * dens); q = []
        for _ in range(n): a = r.rand() * 2 * math.pi; k = math.sqrt(r.rand()) * 1.02; q.append((math.cos(a) * k, math.sin(a) * k))
        q.sort(key=lambda p: -p[1] + r.rand() * .5)
        for u, v in q:
            z = math.sqrt(max(0, 1 - min(1, u * u + v * v))); l = u * light[0] + v * light[1] + z * .35; t = lo + (hi - lo) * np.clip(.42 + .55 * l + dv + (r.rand() - .5) * .34, 0, 1); an = -90 + u * 80 + (r.rand() - .5) * down * 2 if v > -.2 else 90 - u * 100 + (r.rand() - .5) * down * 3; an = an if r.rand() > .25 else r.rand() * 360
            s, c = lf(int(r.randint(L[0], L[1] + 1)), W[0] + r.rand() * (W[1] - W[0]), an, int(round(t)), P, key); over(im, s, int(cx + u * rx) - c, int(cy + v * ry) - c)


def sky(w, h, P=SORA, y0=0., y1=1., glow=()):
    im = blank(w, h); x, y = grid(w, h); v = y0 + (y1 - y0) * (y / h) ** 1.25
    for gx, gy, gr, ga in glow: v += ga * np.exp(-(((x - gx) / gr) ** 2 + ((y - gy) / gr) ** 2))
    v += (fbm(w, h, 120, 3, 5, cy=22) - .5) * .16; shade(im, np.ones((h, w), bool), np.clip(v, 0, .999), P, 1.0, n=8); return im


def clouds(w, h, banks, P=KUMO, light=(.45, -.9), seed=1, fade=20):
    """もくもくの雲。大きいまるの上に、中くらい、小さいまるを重ねる。banks = [(中心 x, 底 y, 幅, 高さ, 明るさ)]"""
    out = blank(w, h); r = np.random.RandomState(seed); x, y = grid(w, h); jx = (noise(w, h, 2.6, 2.6, seed) - .5) * 1.5; jy = (noise(w, h, 2.6, 2.6, seed + 1) - .5) * 1.3; ll = math.hypot(*light); lx, ly = light[0] / ll, light[1] / ll
    for bx, by, bw, bh, br in banks:
        hump = [(r.uniform(-.78, .78), r.uniform(.12, .24), r.uniform(.45, 1.)) for _ in range(6)] + [(r.uniform(-.2, .2), .55, .55)]; env = lambda u: max(a * math.exp(-((u - c) / s) ** 2) for c, s, a in hump) * max(0, 1 - abs(u) ** 3) ** .5
        V = np.full((h, w), -1.); Z = np.full((h, w), -9.); L = []; sc = (bh / 44) ** .7
        # (x, y, 半径, 奥行き) 大→中→小
        for c, s_, a in hump[:-1]:
            for _ in range(5): u = c + r.uniform(-1, 1) * s_ * .8; e = env(u); k = r.uniform(.45, .92); L.append((bx + u * bw / 2, by - k * e * bh * .80, r.uniform(11, 17) * sc * (.55 + .45 * e), 0))
        for _ in range(int(bw * .16) + 5): u = r.uniform(-1, 1); e = env(u); k = r.uniform(.15, .95); L.append((bx + u * bw / 2, by - k * e * bh * .84, r.uniform(6, 11) * sc * (.55 + .45 * e), 1))
        for _ in range(int(bw * .42) + 8): u = r.uniform(-1, 1); e = env(u); k = r.uniform(.25, 1.0) ** .6; L.append((bx + u * bw / 2, by - k * e * bh * .92, r.uniform(3.0, 6.2) * sc * (.6 + .4 * e), 2))
        for px, py, rr, kd in sorted(L, key=lambda p: p[3] * 14 + p[1] * .5 - p[2] * .1):
            x0, x1, y0, y1 = int(max(0, px - rr * 1.3 - 2)), int(min(w, px + rr * 1.3 + 3)), int(max(0, py - rr - 2)), int(min(h, py + rr + 3))
            if x1 <= x0 or y1 <= y0: continue
            X, Y = x[y0:y1, x0:x1] + jx[y0:y1, x0:x1], y[y0:y1, x0:x1] + jy[y0:y1, x0:x1]; nx, ny = (X - px) / rr / 1.12, (Y - py) / rr; d2 = nx * nx + ny * ny; m = d2 < 1; nz = np.sqrt(np.clip(1 - d2, 0, 1)); li = np.clip(.40 + .52 * (nx * lx + ny * ly) + .14 * nz, 0, 1); s = V[y0:y1, x0:x1]
            # 小さいまるは、下半分を下の絵にとけこませる
            old = s.copy(); t = np.clip(.5 + (nx * lx + ny * ly) * 1.1, 0, 1) if kd else 1.; val = np.where(old < -.5, li, old * (1 - t) + np.maximum(li, old * .78) * t) if kd else np.where(old < -.5, li, li * .8 + old * .2); s[m] = val[m]
        m = V > -.5; e = np.pad(m, 10, mode='edge'); ed = np.zeros((h, w))
        for i in range(1, 7): dx, dy = int(round(lx * i)), int(round(ly * i)); ed += (~e[10 + dy:10 + dy + h, 10 + dx:10 + dx + w]) & m
        v = .10 + .66 * V + .045 * ed + (br - .5) * .5 - .20 * np.clip(1 - (by - y) / (bh * .8), 0, 1); f = np.clip((by + 3 - y) / fade, 0, 1); m &= f > bay(w, h); one = blank(w, h); shade(one, m, np.clip(v, .02, .98), P, .40); over(out, one, 0, 0)
    return out


def moon(r, P=None):
    P = P if P is not None else R('#4a0a30 #6d0f35 #97183a #c22a40 #e54a48 #fa7552 #ffa66a #ffd59a'); n = int(r * 2 + 4); c = n / 2; im = blank(n, n); x, y = grid(n, n); dx, dy = (x - c) / r, (y - c) / r; d = np.hypot(dx, dy); z = np.sqrt(np.clip(1 - d * d, 0, 1)); sea = fbm(n, n, r * .62, 3, 21); cr = fbm(n, n, r * .2, 2, 9)
    v = .60 + .24 * (-.55 * dx - .6 * dy + .35 * z) - .34 * ss(.50, .62, sea) - .08 * (cr > .60) + .07 * (cr < .36); v -= .22 * np.clip((d - .82) / .18, 0, 1); shade(im, d <= 1, np.clip(v, .05, .97), P, .45); r0 = np.random.RandomState(8)
    for _ in range(int(r / 5)):
        a, k = r0.rand() * 6.28, math.sqrt(r0.rand()) * .72; cx, cy, q = c + math.cos(a) * k * r, c + math.sin(a) * k * r, r * (.05 + .07 * r0.rand()); e = np.hypot(x - cx, y - cy); im[(e < q) & (d < .95), :3] = P[2]; im[(e < q) & (e > q - 1.2) & (x + y > cx + cy) & (d < .95), :3] = P[6]
    return im


def ridge(w, h, base, amp, c, seed, P, trees=3.2, top=.8, haze=.0):
    """山なみ。木のもこもこを、尾根と斜面に"""
    im = blank(w, h); x, y = grid(w, h); n = fbm(w, 1, c, 4, seed)[0]; n = (n - n.min()) / (n.max() - n.min()); tr = np.abs(np.sin(np.arange(w) * 1.05 / trees * 1.7 + 3 * noise(w, 1, 9, 1.01, seed + 2)[0])) * trees * .8; e = base - amp * n - tr; m = y > e[None, :]; ht = fbm(w, h, c * .42, 4, seed + 7, cy=c * .30); gx = np.gradient(ht, axis=1); gy = np.gradient(ht, axis=0); bump = noise(w, h, trees * 1.15, trees * .95, seed + 9); by = np.gradient(bump, axis=0)
    dep = np.clip((y - e[None, :]) / (h - base + amp + 1), 0, 1); v = .46 + 5.0 * gx - 4.0 * gy - 1.1 * by + .10 * (bump - .5) - .30 * dep; v += np.where((y - e[None, :]) < 2.0, top * .42, 0) + haze * dep; shade(im, m, np.clip(v, .02, .98), P, .5); return im


def wall(w, h, seed=2, P=ISHI, cs=11, cap=True, moss=.25):
    """サンゴの石積み。形のちがう石を、ひとつずつ丸く"""
    r = np.random.RandomState(seed); pts = []
    for j, yy in enumerate(np.arange(-cs, h + cs * 2, cs * .78)):
        for i, xx in enumerate(np.arange(-cs, w + cs * 2, cs * 1.22)): pts.append((xx + (j % 2) * cs * .6 + (r.rand() - .5) * cs * .55, yy + (r.rand() - .5) * cs * .38, r.rand()))
    x, y = grid(w, h); wx = x + (noise(w, h, 5, 5, seed) - .5) * 3; wy = y + (noise(w, h, 5, 5, seed + 1) - .5) * 3; D1 = np.full((h, w), 1e9); D2 = D1.copy(); ID = np.zeros((h, w), int)
    for i, (px, py, _) in enumerate(pts): d = np.hypot((wx - px) / 1.2, wy - py); q = d < D1; D2 = np.where(q, D1, np.minimum(D2, d)); ID[q] = i; D1 = np.where(q, d, D1)
    P0 = np.array(pts); gap = D2 - D1; nx = (wx - P0[ID, 0]) / cs; ny = (wy - P0[ID, 1]) / cs; pit = noise(w, h, 1.7, 1.7, seed + 4); v = .44 - .40 * ny - .26 * nx + (P0[ID, 2] - .5) * .20 - .22 * (pit > .74) + .10 * (pit < .2); v = np.where(gap < 1.5, .06, np.where(gap < 2.7, v - .14, v)); v -= .16 * (y / h); im = blank(w, h); shade(im, np.ones((h, w), bool), np.clip(v, .02, .95), P, .3)
    ms = fbm(w, h, 13, 3, seed + 8) + .25 * (1 - y / h) > 1 - moss * .9; k = ms & (gap > 1.5); shade(im, k, np.clip(v * .8, .05, .8), HA, .5); return im


def thatch(im, mask, seed, P, slope=0., row=9, cx=None):
    """茅の屋根。すじを、下へ流す"""
    h, w = mask.shape; x, y = grid(w, h); cx = w / 2 if cx is None else cx; sx = x + (x - cx) * slope * (y / h); g = noise(w, h, 1.35, 9, seed); g2 = noise(w, h, 4, 22, seed + 1); wav = noise(w, h, 7, 50, seed + 2) * 3.5; k = ((y + wav) % row) / row; v = .52 + .34 * (g - .5) + .30 * (g2 - .5) - .30 * k + .10 * (k < .16) - .12 * ((x - cx) / (w / 2)); shade(im, mask, np.clip(v, .03, .97), P, .35)


def basho(im, x0, y0, ang, L, W, bend, P, tone=4, seed=0, tear=7):
    """芭蕉・バナナの大きな葉。つけね (x0,y0) から、ang の向きへ出て、しなる"""
    r = np.random.RandomState(seed); a = math.radians(ang); pts = []; px, py = x0, y0; n = 9
    for i in range(n + 1): pts.append((px, py)); px += math.cos(a) * L / n; py -= math.sin(a) * L / n; a -= math.radians(bend) / n
    h, w = im.shape[:2]; mid = spline([(p[0], p[1], 1) for p in pts], 10); N = len(mid); cut = r.rand(N) < (1. / tear); x, y = grid(w, h)
    rib = []
    for i in range(0, N - 1):
        t = i / (N - 1); ww = W * math.sin(min(1, t * 1.02 + .03) * math.pi) ** .62 * (1 - .25 * t); dx, dy = mid[i + 1][0] - mid[i][0], mid[i + 1][1] - mid[i][1]; l = math.hypot(dx, dy) + 1e-6; dx, dy = dx / l, dy / l
        for sd in (-1, 1):
            k = 1 - (.5 * r.rand() if cut[i] else 0); sk = .55
            for q in np.arange(0, ww * k, .5):
                X = mid[i][0] + (-dy * sd) * q + dx * q * sk; Y = mid[i][1] + (dx * sd) * q + dy * q * sk + (q / ww) ** 2 * ww * .22; ix, iy = int(X), int(Y)
                if 0 <= ix < w and 0 <= iy < h:
                    up = (-dx * sd if abs(dx) > abs(dy) else (-1 if sd * dy > 0 else 1)); tn = tone + (1 if up > 0 else -1) + (1 if (i // 3) % 2 == 0 else 0) - (1 if q > ww * k - 1.2 else 0) + (1 if t < .5 and up > 0 and q < ww * .5 else 0); im[iy, ix] = np.append(P[int(np.clip(tn - (2 if cut[i] else 0), 0, len(P) - 1))], 255)
        rib.append((mid[i][0], mid[i][1]))
    for X, Y in rib:
        ix, iy = int(X), int(Y)
        if 0 <= ix < w and 0 <= iy < h: im[iy, ix] = np.append(P[min(len(P) - 1, tone + 3)], 255); 


def grass(im, x0, x1, y, seed, P, n=None, H=(4, 11), tone=(2, 6)):
    r = np.random.RandomState(seed)
    for _ in range(n or int((x1 - x0) * .7)):
        x = r.uniform(x0, x1); h = r.uniform(*H); a = (r.rand() - .5) * 1.0; t = int(r.randint(tone[0], tone[1] + 1)); yb = y + r.uniform(-1.5, 1.5)
        for i in range(int(h)):
            ix = int(x + a * (i / h) ** 1.8 * h * .9); iy = int(yb - i)
            if 0 <= ix < im.shape[1] and 0 <= iy < im.shape[0]: im[iy, ix] = np.append(P[int(np.clip(t + (1 if i > h * .6 else 0) - (1 if i < h * .3 else 0), 0, len(P) - 1))], 255)


def sand(w, h, seed, P=TSUCHI, lo=.25, hi=.62, h0=None):
    """白砂の庭。小石と、くまでの跡。h0 = 遠近をつける深さ（それより下は、同じ大きさのまま、すこしずつ暗く）"""
    im = blank(w, h); x, y = grid(w, h); h0 = h0 or h; d = np.minimum(y / h0, 1); n = noise(w, h, 2.6, 1.3, seed); f = fbm(w, h, 60, 3, seed + 2, cy=12); v = lo + (hi - lo) * d ** .6 + .26 * (f - .5) + .10 * (n - .5) - .26 * np.maximum(y / h0 - 1, 0); shade(im, np.ones((h, w), bool), np.clip(v, .02, .95), P, .7); r = np.random.RandomState(seed)
    for _ in range(w * h // 110):
        X, Y = r.randint(0, w - 4), int(h * r.rand() ** (.8 if h == h0 else .9)); e = min(Y / h0, 1.3); s = 1 + int(e * 2.2 * r.rand()); t = int(np.clip(3 + e * 3 + r.randint(-1, 2) - 3.2 * max(Y / h0 - 1, 0), 1, 7))
        if Y + 2 < h: im[Y, X:X + s + 1, :3] = P[t]; im[min(h - 1, Y + 1), X:X + s + 1, :3] = P[max(0, t - 3)]
    return im


def mori(w, h, edge, r, P, seed=1, tone=.45, sh=None, step=(1.25, .62), dark=.30):
    """こんもりした森。edge(x) = 尾根の高さ。まるい木を、奥（上）から手前（下）へ並べる"""
    im = blank(w, h); rs = np.random.RandomState(seed); x, y = grid(w, h); V = np.full((h, w), -1.); jx = (noise(w, h, 2.2, 2.2, seed) - .5) * r * .55; jy = (noise(w, h, 2.2, 2.2, seed + 1) - .5) * r * .5; q = []; E = np.array([edge(i) for i in range(w)]); hl = fbm(w, h, r * 9, 3, seed + 5)
    top = E.min()
    for yy in np.arange(top, h + r * 2, r * step[1]):
        for xx in np.arange(-r + rs.rand() * r, w + r, r * step[0]):
            X = xx + (rs.rand() - .5) * r * .7; Y = yy + (rs.rand() - .5) * r * .4; e = E[int(np.clip(X, 0, w - 1))]
            if Y >= e: q.append((X, Y, r * (.75 + .5 * rs.rand()), rs.rand(), Y - e))
    q.sort(key=lambda p: p[1])
    for px, py, rr, k, dep in q:
        x0, x1, y0, y1 = int(max(0, px - rr * 1.3 - 2)), int(min(w, px + rr * 1.3 + 3)), int(max(0, py - rr * 1.1 - 2)), int(min(h, py + rr * 1.6 + 3))
        if x1 <= x0 or y1 <= y0: continue
        X, Y = x[y0:y1, x0:x1] + jx[y0:y1, x0:x1], y[y0:y1, x0:x1] + jy[y0:y1, x0:x1]; nx, ny = (X - px) / rr / 1.05, (Y - py) / rr; m = (nx * nx + ny * ny < 1) | ((ny > 0) & (np.abs(nx) < 1) & (ny < 1.5)); hv = hl[int(np.clip(py, 0, h - 1)), int(np.clip(px, 0, w - 1))]; v = tone + .34 * np.clip(-ny * .9 + nx * .35, -1, 1) + (k - .5) * .16 + (hv - .5) * 1.1 - dark * np.clip(dep / h, 0, 1) + (.14 if dep < rr * .9 else 0); s = V[y0:y1, x0:x1]; s[m] = v[m]
    shade(im, V > -.5, np.clip(V, .02, .98), P, .45); return im

# -*- coding: utf-8 -*-
"""紅・蒼の小さい姿（主君のドット絵を 0.62 倍にし、色の数をそろえる）"""
import os as _o; _E = _o.path.dirname(_o.path.abspath(__file__)); _R = _o.path.normpath(_E + '/../../..')      # ここ（元の絵 src/・字体 ji/・途中の物 tmp/ は、手元だけ）と rebell_src
from px import *
import json
from functools import lru_cache
OMO = np.array([.55, .75, .4]) ** .5; LN = '#0d0a22'; SC = .62; M = _E + '/src/'
def kmeans(p, n, kai=12):
    rs = np.random.RandomState(3); c = p[rs.choice(len(p), 1)]
    for _ in range(n - 1): d = ((p[:, None] - c[None]) ** 2).sum(2).min(1); c = np.concatenate([c, p[rs.choice(len(p), 1, p=d / d.sum())]])
    for _ in range(kai): q = ((p[:, None] - c[None]) ** 2).sum(2).argmin(1); c = np.stack([p[q == i].mean(0) if (q == i).any() else c[i] for i in range(n)])
    return c
USE = {'kurenai': 'idle0 idle1 idle3 walk0 walk1 walk2 walk3 stance0 stance1 stance2 dash0 gem0 joy2 joy3 surprise1 getup1 getup2 sad1 shy1 down1 hurt1 stop0'.split(), 'aoi': 'idle0 idle1 idle3 walk0 walk1 walk2 walk3 stance0 stance1 stance2 gem0 gem1 hurt1 hurtbig1 joy2 joy3 surprise1 getup1 getup2 sad1 shy1 down1 stop0'.split()}
@lru_cache(None)
def sheet(n): return np.array(Image.open(M + n + '.png').convert('RGBA')), json.load(open(M + n + '.json'))
@lru_cache(None)
def pal(n):
    s = np.concatenate([moto(n, k)[0].reshape(-1, 4) for k in USE[n]]); p = s[s[:, 3] > 200][:, :3].astype(float); rs = np.random.RandomState(1); return kmeans(p[rs.choice(len(p), 7000, replace=False)] * OMO, 36) / OMO
def moto(n, k):
    a, j = sheet(n); i = len(k) - 1; x, y, w, h, ax, ay = j[k[:i]][int(k[i:])]; o = blank(w + 8, h + 8); o[4:4 + h, 4:4 + w] = a[y:y + h, x:x + w]; return o, ax + 4, ay + 4
def chibi(n, k, sc=SC):
    """返り：絵、足もとの x、足もとの y"""
    a, ax, ay = moto(n, k); w, h = int(a.shape[1] * sc + .5), int(a.shape[0] * sc + .5); f = a.astype(float); al = f[..., 3:] / 255; z = np.dstack([f[..., :3] * al, al * 255]); q = [np.asarray(Image.fromarray(z[..., i].astype(np.float32)).resize((w, h), Image.BOX if i == 3 else Image.LANCZOS)) for i in range(4)]; A_ = q[3] / 255; c = np.dstack(q[:3]) / np.maximum(np.asarray(Image.fromarray(al[..., 0].astype(np.float32)).resize((w, h), Image.LANCZOS)), .2)[..., None]; c = np.clip((c - 128) * 1.10 + 134, 0, 255); m = A_ > .46; o = blank(w, h); P = pal(n); i = (((c[m][:, None] - P[None]) * OMO) ** 2).sum(2).argmin(1); o[m, :3] = P[i]; o[m, 3] = 255
    return outline(o, LN), int(round(ax * sc)), int(round(ay * sc))
if __name__ == '__main__':
    b = blank(620, 250); b[...] = (90, 70, 80, 255)
    for r, n in enumerate(USE):
        x = 4
        for i, k in enumerate(USE[n]):
            f, ax, ay = chibi(n, k); 
            if i == 12: x = 4
            over(b, f, x, r * 120 + (i // 12) * 58 + 54 - ay); x += f.shape[1] + 4
    save(b, _E + '/tmp/o/hito.png', 2)

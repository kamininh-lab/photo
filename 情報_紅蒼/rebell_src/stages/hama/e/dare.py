# -*- coding: utf-8 -*-
"""紅・蒼・ひなた・咲・ひまり・レオナ。主君のドット絵を 0.62 倍にし、色の数をそろえる。座る姿、眠る姿、会話の顔"""
import os as _o; _R = _o.path.normpath(_o.path.dirname(_o.path.abspath(__file__)) + '/../../..'); _H = _R + '/stages/hama'      # rebell_src と、ここ（元の絵 e/src/・字体 e/ji/・途中の物 tmp/ は、手元だけ）
from px import *
from PIL import ImageFilter
import json
from functools import lru_cache
OMO = np.array([.55, .75, .4]) ** .5; LN = '#0d0a22'; SC = .62; M = _H + '/e/src/'
NA = {'k': 'kurenai', 'a': 'aoi', 'h': 'hinata', 's': 'saki', 'm': 'himari', 'l': 'leona'}
USE = {'k': 'idle0 idle1 idle2 idle3 walk0 walk1 walk2 walk3 run0 run1 run2 run3 hurt1 joy2 joy3 surprise1 sad1 sad2 shy1 gem0 getup1', 'a': 'idle0 idle1 idle2 idle3 walk0 walk1 walk2 walk3 run0 run1 run2 run3 hurt1 joy2 joy3 surprise1 sad1 sad2 shy1 gem0 getup1', 'h': 'idle0 idle1 idle2 idle3 walk0 walk1 walk2 walk3 run0 run1 run2 run3 jump1 victory0 hurt0 land1 punch0 taunt1', 's': 'idle0 idle1 idle2 idle3 walk0 walk1 walk2 walk3', 'm': 'idle0 idle1 idle2 idle3 walk0 walk1 walk2 walk3 talk0 talk1 surprise0 victory0', 'l': 'idle0 idle1 idle2 idle3 walk0 walk1 walk2 walk3 surprise0 victory0 device0'}


def kmeans(p, n, kai=12):
    rs = np.random.RandomState(3); c = p[rs.choice(len(p), 1)]
    for _ in range(n - 1): d = ((p[:, None] - c[None]) ** 2).sum(2).min(1); c = np.concatenate([c, p[rs.choice(len(p), 1, p=d / d.sum())]])
    for _ in range(kai): q = ((p[:, None] - c[None]) ** 2).sum(2).argmin(1); c = np.stack([p[q == i].mean(0) if (q == i).any() else c[i] for i in range(n)])
    return c
@lru_cache(None)
def sheet(n): return np.array(Image.open(M + NA[n] + '.png').convert('RGBA')), json.load(open(M + NA[n] + '.json'))
def moto(n, k):
    a, j = sheet(n); i = len(k) - 1; x, y, w, h, ax, ay = j[k[:i]][int(k[i:])]; o = blank(w + 8, h + 8); o[4:4 + h, 4:4 + w] = a[y:y + h, x:x + w]; return o, ax + 4, ay + 4
@lru_cache(None)
def pal(n): s = np.concatenate([moto(n, k)[0].reshape(-1, 4) for k in USE[n].split()]); p = s[s[:, 3] > 200][:, :3].astype(float); rs = np.random.RandomState(1); return kmeans(p[rs.choice(len(p), 7000)] * OMO, 36) / OMO
def chibi(n, k, rot=0, sc=None):
    sc = sc or (SC if n in 'ka' else .78)
    a, ax, ay = moto(n, k)
    if rot: a = pad(a, 20, 20, 20, 20); ax += 20; ay += 20; z = Image.fromarray(a).resize((a.shape[1] * 4, a.shape[0] * 4), 0).rotate(rot, Image.BICUBIC, center=(ax * 4, ay * 4)); a = np.array(z.resize((a.shape[1], a.shape[0]), Image.BOX))
    w, h = int(a.shape[1] * sc + .5), int(a.shape[0] * sc + .5); f = a.astype(float); al = f[..., 3:] / 255; z = np.dstack([f[..., :3] * al, al * 255]); q = [np.asarray(Image.fromarray(z[..., i].astype(np.float32)).resize((w, h), Image.BOX if i == 3 else Image.LANCZOS)) for i in range(4)]; A_ = q[3] / 255; c = np.dstack(q[:3]) / np.maximum(np.asarray(Image.fromarray(al[..., 0].astype(np.float32)).resize((w, h), Image.LANCZOS)), .2)[..., None]; c = np.clip((c - 128) * 1.10 + 134, 0, 255); m = A_ > .46; o = blank(w, h); P = pal(n); i = (((c[m][:, None] - P[None]) * OMO) ** 2).sum(2).argmin(1); o[m, :3] = P[i]; o[m, 3] = 255
    return o, int(round(ax * sc)), int(round(ay * sc))
def tatu(n, k, rot=0): o, ax, ay = chibi(n, k, rot); return pad(outline(pad(o, 1, 1, 1, 1), LN), 0, 0, 0, 0), ax + 1, ay + 1
def suwaru(n, k, rot=0, koshi=None):
    """机のむこうに座る。腰から上だけ"""
    o, ax, ay = chibi(n, k, rot); hh = {'k': 17, 'a': 17, 'h': 17, 's': 22, 'm': 23, 'l': 18}[n] if koshi is None else koshi; y = ay - hh; o = outline(pad(o, 1, 1, 1, 1), LN); return o[:y + 1], ax + 1, y + 1


KW, KH = 96, 84
KAO = {'k': 'normal smile joy grin surprise shy serious wonder warm wry cheer tehe'.split(), 'a': 'normal smile joy surprise relief shy tease wry puzzled cheer fluster'.split(), 'hinata': 'grin laugh smile surprise wink yawn pout fluster'.split(), 'himari': 'gentle joy smile trouble shy surprise'.split(), 'leona': 'normal sigh smile relief irritated shy'.split(), 'saki': 'smile joy resolve surprise relief'.split()}
def hera(a, n): h, w = a.shape[:2]; p = a.reshape(-1, 3).astype(float); rs = np.random.RandomState(1); P = kmeans(p[rs.choice(len(p), min(len(p), 5000), replace=False)] * OMO, n) / OMO; i = (((p[:, None] - P[None]) * OMO) ** 2).sum(2).argmin(1); return np.clip(P[i] + .5, 0, 255).astype(np.uint8).reshape(h, w, 3)
def kao():
    o = {}
    for n, L in KAO.items():
        for k in L:
            im = Image.open(f'{M}face_{n}_{k}.png').convert('RGBA'); b = Image.new('RGBA', im.size, (26, 34, 84, 255)); b.alpha_composite(im); w, h = im.size
            if len(n) == 1: bw = w * .94; bh = bw * KH / KW; box = ((w - bw) / 2, h * .03, (w + bw) / 2, h * .03 + bh)
            else: bh = h * .98; bw = bh * KW / KH; box = ((w - bw) / 2, h * .01, (w + bw) / 2, h * .01 + bh)
            k_ = min(1, h / (box[3] - box[1]), w / (box[2] - box[0])); cx = (box[0] + box[2]) / 2; bw, bh = (box[2] - box[0]) * k_, (box[3] - box[1]) * k_; y0 = min(max(0, box[1]), h - bh); x0 = min(max(0, cx - bw / 2), w - bw); box = (x0, y0, x0 + bw, y0 + bh)
            z = b.convert('RGB').resize((KW, KH), Image.LANCZOS, box=box).filter(ImageFilter.UnsharpMask(.8, 70, 1)); r = blank(KW, KH); r[..., :3] = hera(np.asarray(z), 48); r[..., 3] = 255; o[n + '_' + k] = r
    return o
NERU = [('NK', 'k', 'sad2', -13), ('NA', 'a', 'sad2', 4)]
if __name__ == '__main__':
    b = blank(660, 640); b[...] = (150, 118, 98, 255)
    for i, n in enumerate(NA):
        for j, k in enumerate(USE[n].split()): a, ax, ay = tatu(n, k); over(b, a, 16 + j * 31 - ax + 4, 52 + i * 52 - ay)
    for i, (n, k) in enumerate([('k', 'idle0'), ('a', 'idle0'), ('h', 'idle0'), ('h', 'victory0'), ('s', 'idle0'), ('m', 'idle0'), ('m', 'talk1'), ('m', 'victory0'), ('l', 'idle0'), ('l', 'victory0'), ('k', 'joy3')]): a, ax, ay = suwaru(n, k); over(b, a, 30 + i * 44 - ax, 360 - ay)
    for i, (_, n, k, r) in enumerate(NERU): a, ax, ay = suwaru(n, k, r); over(b, a, 560 + i * 26 - ax, 360 - ay)
    save(b[:370], _H + '/tmp/d1.png', 2)
    F = kao(); b = blank(10 * 98, 5 * 86)
    for i, (n, k) in enumerate(F.items()): over(b, k, i % 10 * 98, i // 10 * 86)
    save(b, _H + '/tmp/d2.png')

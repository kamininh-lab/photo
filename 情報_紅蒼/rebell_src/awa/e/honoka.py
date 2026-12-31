# -*- coding: utf-8 -*-
"""梨之迫ほのかの 96 こま。原寸のシート（1 こま 512×384）から、目・リボン・髪の筋がつぶれないように縮める。
   L ＝ 遊ぶ画面と題の画面（立って 124 点）、S ＝ 会話の場面（98 点）。python3 honoka.py で out/hono_L.png、out/hono_S.png を作りなおす"""
import numpy as np, os
from PIL import Image
D = os.path.dirname(os.path.abspath(__file__)); HABA, TAKE, ASIX, ASIY = 512, 384, 256, 348

def G(a, s):
    r = int(np.ceil(s * 3)); k = np.exp(-.5 * (np.arange(-r, r + 1) / s) ** 2); k /= k.sum(); b = np.pad(a, [(r, r), (r, r)] + [(0, 0)] * (a.ndim - 2), mode='edge')
    b = sum(k[i] * b[i:i + a.shape[0]] for i in range(2 * r + 1)); return sum(k[i] * b[:, i:i + a.shape[1]] for i in range(2 * r + 1))
def mat(n, m, s, o):
    e = np.arange(m + 1) / s + o; A = np.zeros((m, n), np.float32); j = np.arange(n)
    for i in range(m): A[i] = np.clip(np.minimum(j + 1, e[i + 1]) - np.maximum(j, e[i]), 0, 1)
    return A * s
def tidi(a, w, h, ax, ay, s, g=.8, R0=2.6):
    """見た目の細かさ（ばらつき）を保つ縮小。a: 1 こま、(ax, ay): 出す絵の足もと"""
    x0, y0 = ASIX - ax / s, ASIY - ay / s; al = a[..., 3:] / 255; c = a[..., :3]; q = np.concatenate([c * al, al, c * c * al], 2); q = np.einsum('ij,jkc,lk->ilc', mat(TAKE, h, s, y0), q, mat(HABA, w, s, x0), optimize=True)
    al = q[..., 3:4]; L = q[..., :3] / np.maximum(al, 1e-4); L2 = q[..., 4:] / np.maximum(al, 1e-4); wg = al + 1e-4; N = G(wg, g); B = lambda v: G(v * wg, g) / N
    M = B(L); Sl = np.maximum(B(L * L) - M * M, 0); Sh = np.maximum(B(L2) - M * M, 0); R = np.minimum(np.where(Sl < .5, 0, np.sqrt(Sh / np.maximum(Sl, 1e-6))), R0); v = B(M) + B(R) * L - B(R * M); y = v @ np.array([.3, .59, .11], np.float32); return np.clip(y[..., None] + (v - y[..., None]) * 1.12, 0, 255), al[..., 0]
def kmeans(p, n, kai=14):
    rs = np.random.RandomState(3); c = p[rs.choice(len(p), 1)]
    for _ in range(n - 1): d = ((p[:, None] - c[None]) ** 2).sum(2).min(1); c = np.concatenate([c, p[rs.choice(len(p), 1, p=d / d.sum())]])
    for _ in range(kai): q = ((p[:, None] - c[None]) ** 2).sum(2).argmin(1); c = np.stack([p[q == i].mean(0) if (q == i).any() else c[i] for i in range(n)])
    return c
def mabataki(O):
    """立ち姿（48）の、まばたき。同じ向きで目をとじている 2 番の目もとを、重ねてうつす"""
    a = O[6 * TAKE:7 * TAKE, 0:HABA].copy(); b = O[0:TAKE, 2 * HABA:3 * HABA]; y, x = np.mgrid[0:TAKE, 0:HABA]; m = np.zeros((TAKE, HABA), np.float32)
    for cx, cy, rx, ry in ((257, 110, 12, 8.5), (282, 110, 9.5, 8.5)): m = np.maximum(m, np.clip((1.12 - np.sqrt(((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2)) * 5, 0, 1))
    b = np.roll(b, (-4, 1), (0, 1)); return a * (1 - m[..., None]) + b * m[..., None]
OMO = np.array([.55, .75, .4], np.float32) ** .5      # 目が気づきやすい順の重み
def tukuru(s, w, h, ax, ay, iro=72):
    O = np.array(Image.open(D + '/src/honoka96L.png').convert('RGBA')).astype(np.float32); K = [O[n // 8 * TAKE:n // 8 * TAKE + TAKE, n % 8 * HABA:n % 8 * HABA + HABA] for n in range(96)] + [mabataki(O)]; K = [tidi(k, w, h, ax, ay, s) for k in K]
    P = np.concatenate([c[a >= .5][::7] for c, a in K]); rs = np.random.RandomState(1); cr = P.max(1) - P.min(1); e = 1 + (cr / 48) ** 2; pal = kmeans(P[rs.choice(len(P), min(len(P), 9000), replace=False, p=e / e.sum())] * OMO, iro) / OMO;     # 少ない色（リボンの赤、金のボタン、ひとみ）を多めに拾う
    out = np.zeros((13 * h, 8 * w, 4), np.uint8)
    for n, (c, a) in enumerate(K):
        m = a >= .5; r, q = divmod(n, 8); t = np.zeros((h, w, 4), np.uint8); v = c[m]; t[m, :3] = np.clip(pal[(((v[:, None] - pal[None]) * OMO) ** 2).sum(2).argmin(1)] + .5, 0, 255).astype(np.uint8); t[m, 3] = 255; out[r * h:r * h + h, q * w:q * w + w] = t
    return out
KATA = {'L': (.42, 184, 150, 92, 143), 'S': (1 / 3, 148, 120, 74, 114)}     # 縮める割合、1 こまの幅・高さ、足もと
def yomu(k):
    p = D + '/out/hono_%s.png' % k
    if not os.path.exists(p) or os.path.getmtime(p) < os.path.getmtime(__file__): Image.fromarray(tukuru(*KATA[k])).save(p)
    return np.array(Image.open(p).convert('RGBA')), KATA[k]
KUTU = {8: (20, -99, 99), 9: (28, -99, 99), 10: (20, -99, 99), 11: (28, -99, 99), 84: (12, -99, 99), 85: (12, -99, 99), 92: (12, -99, 99), 93: (12, -99, 99), 94: (12, -99, 99), 95: (12, -99, 99), 78: (11, -17, -9), 79: (17, -99, -12)}      # こま: 足もとから何点が、くつか・左右の限り
KUTUSITA = ['21101d', '2a1827', '341f2f', '432d3e', '4b3345', '533a4c', '5d3f53', '614759', '694d5f', '6f5366', '7a5d70']
def zura(m, dy, dx): o = np.zeros_like(m); h, w = m.shape; o[max(0, dy):h + min(0, dy), max(0, dx):w + min(0, dx)] = m[max(0, -dy):h + min(0, -dy), max(0, -dx):w + min(0, -dx)]; return o
def nugu(c, n, ax, ay):
    """くつをぬいだ姿（家に上がる場面）。茶色いくつを、くつ下の足に描きかえる。c は、まわりの線を足す前のこま。くつの底のぶん、足もとは 2 点上がる"""
    t, l, r = KUTU[n]; h, w = c.shape[:2]; y, x = np.mgrid[0:h, 0:w]; f = c[..., :3].astype(np.float32); M = c[..., 3] >= 128; R_, G_, B_ = f[..., 0], f[..., 1], f[..., 2]; L = f @ np.array([.3, .59, .11], np.float32); han = M & (y >= ay - t) & (x >= ax + l) & (x < ax + r)
    tati = n not in (78, 79); tya = han & ((R_ - B_ > 8) & (R_ > G_ + 20) & (L < 122) | (L > 122) & tati); S = tya.copy()
    for _ in range(2 if tati else 1): S = (S | zura(S, 1, 0) | zura(S, -1, 0) | zura(S, 0, 1) | zura(S, 0, -1)) & han
    uti = zura(M, 1, 0) & zura(M, -1, 0) & zura(M, 0, 1) & zura(M, 0, -1); N = M & ~(S & ~uti)
    if tati: N &= ~(S & ~zura(M, -2, 0))
    for _ in range(3): N |= S & zura(N, 1, 0) & (zura(N, 0, 1) | zura(N, 0, 2) | zura(N, 0, 3)) & (zura(N, 0, -1) | zura(N, 0, -2) | zura(N, 0, -3))      # かかとの段を、うめる
    for _ in range(2): N &= ~(S & (sum(zura(N, a, b).astype(int) for a, b in ((1, 0), (-1, 0), (0, 1), (0, -1))) < 2))      # とび出た 1 点を、けす
    S &= N; wg = (N & han).astype(np.float32) + 1e-4; v = G(np.minimum(L, 110) * wg, .95) / G(wg, .95); i = np.clip(1.5 + (v - 34) / 56 * 7.6, 1, 9); fuchi = N & ~(zura(N, 1, 0) & zura(N, -1, 0) & zura(N, 0, 1) & zura(N, 0, -1)); i = np.where(fuchi, i - 4.2, i); kage = uti & (L < 34); kage &= sum(zura(kage, a, b).astype(int) for a in (-1, 0, 1) for b in (-1, 0, 1)) > 3; i = np.where(kage, np.minimum(i, 1.4), i); i = np.clip(i, 1, 10).astype(int)
    o = c.copy(); o[~N] = 0; o[S, :3] = np.array([[int(z[j:j + 2], 16) for j in (0, 2, 4)] for z in KUTUSITA], np.uint8)[i[S]]; return o
if __name__ == '__main__':
    for k in KATA: a, z = yomu(k); print(k, a.shape, z, len(np.unique(a.reshape(-1, 4), axis=0)))

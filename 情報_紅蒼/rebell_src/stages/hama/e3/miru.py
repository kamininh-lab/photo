# -*- coding: utf-8 -*-
"""写す・見くらべる"""
import os as _o; _R = _o.path.normpath(_o.path.dirname(_o.path.abspath(__file__)) + '/../../..'); _H = _R + '/stages/hama'      # rebell_src と、ここ（元の絵 e/src/・字体 e/ji/・途中の物 tmp/ は、手元だけ）
import sys; sys.path.insert(0, _H + '/e'); sys.path.insert(0, _H + '/e3')
from ko3 import *
import px, dare
dare.M = _H + '/e/src/'
SS = 6
def utu(f, yaw=36, pit=7, W=72, H=92, ax=36, ay=85, ss_=SS, con=1.08, up=133, sen=.40, sc=1., **k):
    """f(z, **k) → 材の表。写して縮めた（色, 形）"""
    z = Zo(); z.T = Rx(pit) @ Ry(yaw); m = f(z, **k); big, em = utusu(z, m, W, H, ax, ay, sc, ss_, sen=sen); c, a = okusu(big, W, H, con, up); return c, a, big
def huti(c, m, k=.42, l=LN):
    """形のいちばん外の点を、その色のまま暗くする（紅・蒼のふちと同じ、色のついた線）"""
    p = np.pad(m, 1); u = ~(p[:-2, 1:-1] & p[2:, 1:-1] & p[1:-1, :-2] & p[1:-1, 2:]) & m; c = c.copy(); c[u] = c[u] * (1 - k) + hx(l) * k; return c
def sime(L, n=40, hozon=(), k=.42): return irodori([(huti(c, m, k), m) for c, m in L], n, hozon)
def narabe(R, ax, ay, sc=4, bg=(120, 110, 100, 255), hero=True, out=_H + '/tmp/v.png', kazu=12):
    h, w = R[0].shape[:2]; rows = (len(R) + kazu - 1) // kazu; hw = 108 if hero else 0; b = px.blank(hw + min(len(R), kazu) * w, rows * h); b[...] = bg
    if hero:
        x = 0
        for p, k in (('k', 'idle0'), ('a', 'idle0')): im, hx_, hy_ = dare.moto(p, k); px.over(b, im, x, ay - hy_); x += im.shape[1] + 1
    for i, a in enumerate(R): px.over(b, a, hw + i % kazu * w, i // kazu * h)
    px.save(b, out, sc); return R

# -*- coding: utf-8 -*-
"""姿勢。うでの先は「肩から、うでの長さの何倍」、足は「すねの長さの何倍」で書くので、体つきがちがっても使いまわせる"""
from ko3 import *

def teP(B, n, x, y, z):
    """肩から見た手の場所（うでの長さを 1 とする）→ 胸の中での場所。x は外が正"""
    s = 1 if n == 'L' else -1; u = sum(B.get('ude', (9.6, 8.8))); return (s * (B.get('kata', 6.0) + x * u), B.get('dou', 18.5) - .6 + y * u, z * u, 1)
def asiP(B, n, x, z, yaw=14, y=0, pit=0): s = 1 if n == 'L' else -1; return (s * x, y, z, yaw, pit)
def iki(i, n=4): return math.sin(i / n * 2 * PI)

def tatu(B, i=0, n=4, haba=1.35, hiraki=16, L=(.20, -.90, .16), R=(.20, -.90, .16), mae=1.2, **k):
    """立つ。i/n = 息"""
    s = iki(i, n); ko = B.get('kosi', 2.7); d = dict(y=-.5 - .35 * s, aL=asiP(B, 'L', ko * haba + 1.0, mae, hiraki), aR=asiP(B, 'R', ko * haba + 1.0, -mae * .6, hiraki), tL=teP(B, 'L', L[0], L[1] + .015 * s, L[2]), tR=teP(B, 'R', R[0], R[1] + .015 * s, R[2]), kata_=.35 * s, eL=(.9, -.2, -.9), eR=(-.9, -.2, -.9)); d.update(k); return d
def aruku(B, i, n=6, haba=.36, te=.42, hazumu=.9, mae=6, ageru=.16, L=None, R=None, **k):
    """歩く。1 まわりで 2 歩"""
    A = B.get('asi', 29); f = i / n; d = {}
    for m, o in (('L', 0), ('R', .5)):
        t = (f + o) % 1
        if t < .5: u = t / .5; z = haba * (1 - 2 * u); y = 0; pit = -16 * ss(.25, 0, u) + 26 * ss(.72, 1, u); y = .035 * ss(.72, 1, u)
        else: u = (t - .5) / .5; z = -haba * math.cos(PI * u); y = .035 * (1 - u) + ageru * math.sin(PI * min(1, u * 1.08)); pit = 30 * (1 - ss(0, .55, u)) - 16 * ss(.55, 1, u)
        d['a' + m] = ((1 if m == 'L' else -1) * B.get('kosi', 2.7) * .62, y * A, z * A, 5, pit)
    sw = math.cos(2 * PI * f); d['y'] = -1.0 - hazumu * math.cos(4 * PI * f) * .9; d['neji'] = 9 * sw; d['zen'] = mae
    for m, s in (('L', -1), ('R', 1)):
        q = {'L': L, 'R': R}[m]
        if q is None: a = s * sw * te; d['t' + m] = teP(B, m, .16, -.90 + .16 * abs(a), .10 + a * 1.25)
        else: d['t' + m] = teP(B, m, *q)
    d['eL'] = (.55, -.1, -1); d['eR'] = (-.55, -.1, -1); d['kL'] = (.05, 0, 1); d['kR'] = (-.05, 0, 1); d.update(k); return d

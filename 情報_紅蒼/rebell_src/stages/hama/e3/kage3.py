# -*- coding: utf-8 -*-
"""影たち（影の子・影の舟人・影の大亀）と、ほんものの亀"""
import os as _o; _R = _o.path.normpath(_o.path.dirname(_o.path.abspath(__file__)) + '/../../..'); _H = _R + '/stages/hama'      # rebell_src と、ここ（元の絵 e/src/・字体 e/ji/・途中の物 tmp/ は、手元だけ）
from teki3 import *
LY = None
URA = nrm((.62, .60, -.50)); HIDARI = nrm((-.80, .25, -.55))
def kage_(base=.30, huti='#8fd8ff', huti2='#b07cff', tare=.26, tubu=0, tane=3, ara=1., mada=.30):
    """影のからだ。中は暗い青紫、うしろからの月あかりでふちが光る。すじが下へたれ、のみこんだ灯りの粒がすける"""
    def g(N):
        f = 1 - np.clip(N.n[:, 2], 0, 1); n = mura(N.w * np.array([.46, .08, .46]) * ara, 5); m = fbm(N.w * .13 * ara, 9); N.v = base + .24 * ss(-.2, 1, N.n @ nrm((-.42, .74, .55))) + tare * (n - .5) + mada * (m - .5) + .10 * ss(.3, .9, f)
        r = ss(.30, .78, N.n @ URA + .14 * (n - .5)); kasa(N, .92 * r, huti); q = ss(.34, .80, N.n @ HIDARI + .14 * (n - .5)); kasa(N, .80 * q, huti2)
        if tubu:
            p = N.w * .15 + tane; c = np.floor(p); d = np.stack([_h3(c, k) for k in (1, 2, 3)], 1); e = np.linalg.norm(p - c - .5 - (d - .5) * .5, axis=1); k = _h3(c, 7) < tubu; kasa(N, .95 * (k & (e < .16)) * (N.n[:, 2] > .3), '#ffe2a0'); kasa(N, .55 * (k & (e < .30)) * (N.n[:, 2] > .3), '#ffb060')
    return g
def _h3(c, s): x = np.sin(c[:, 0] * 127.1 + c[:, 1] * 311.7 + c[:, 2] * 74.7 + s * 53.3) * 43758.5453; return x - np.floor(x)
def uroko(p, tane=0):
    """不ぞろいな多角のうろこ。返り：(すじ 0〜1, うろこごとの乱数)"""
    c = np.floor(p); f1 = np.full(len(p), 9.); f2 = f1.copy(); id_ = f1.copy()
    for i in (-1, 0, 1):
        for j in (-1, 0, 1):
            for l in (-1, 0, 1):
                q = c + np.array([i, j, l]); o = q + .5 + .74 * (np.stack([_h3(q, tane + 21), _h3(q, tane + 22), _h3(q, tane + 23)], 1) - .5); d = np.linalg.norm(p - o, axis=1); m = d < f1; f2 = np.where(m, f1, np.minimum(f2, d)); id_ = np.where(m, _h3(q, tane + 24), id_); f1 = np.where(m, d, f1)
    return 1 - ss(.02, .13, f2 - f1), id_
KAGE = iro('#5a4cc0', .80, .5, mura=275); ME = ['#fff0e0', '#ff9a8a', '#ff3048', '#b01840']
def aka(N): d = np.hypot(N.p[:, 0], N.p[:, 1]) / max(N.ud.get('hr', 1), .1); C = np.array([hx(c) for c in ME]); i = np.clip((d * 3.2).astype(int), 0, 3); kasa(N, np.ones(len(d)), '#000000'); N.rgb[:, :3] = C[i]; N.em = np.ones(len(d))
def sizuku(z, p, L, r, mat='kage', g=0): z.bou(p, V3(*p) + V3(0, -L, 0), r * .55, r * .25, mat, g, .8); z.tama(V3(*p) + V3(0, -L - r * .6, 0), (r, r * 1.35, r), mat, g, .8)

# ======== 亀（影の子・影の大亀・ほんものの亀・子亀） ========
def kame(z, L, hon=0, hL=0, hR=0, oL=0, oR=0, kubi=0, kubiY=0, kuti=0, y=0, naname=0, kata=0, toke=0, atama=1.0, nobi=0, me=1, k2=None, sizu=1, iki=0):
    """L = 甲羅の半分の長さ。+z が頭。hL hR 前びれの高さ（-1〜1.5）、oL oR 前びれの前後、kubi 首の上げ、kuti 口の開き、naname 前が上がる角"""
    K = k2 or ('kage' if not hon else 'hada_'); KO = 'koura'; f = 1 - toke; q = max(f, .2)
    with z.oku(Tr(0, L * (.30 * q) + y, 0), Rx(-naname), Rz(kata)):
        g = z.g(); z.tama((0, 0, 0), (.80 * L, (.46 + iki) * L * q, 1.0 * L), KO, g, .06 * L, kou=1, L=L); z.tama((0, -.05 * L * q, -.30 * L), (.64 * L, .36 * L * q, .84 * L), KO, g, .10 * L, kou=1, L=L); z.hako((0, -.66 * L, 0), (2 * L, .52 * L, 2 * L), KO, g=g, op=1)
        z.tama((0, -.12 * L * q, -.02 * L), (.90 * L, .13 * L * q, 1.08 * L), KO, 0, 0, fuchi=1, L=L); z.tama((0, -.20 * L * q, 0), (.74 * L, .22 * L * q, .92 * L), 'hara')
        gb = z.g(); z.bou((0, -.10 * L, .62 * L), (0, -.10 * L, -.6 * L), .30 * L * q, .24 * L * q, K, gb, .1 * L)
        vw = nrm(z.T[:3, :3].T @ V3(0, 0, 1))
        for s, h_, o in ((1, hL, oL), (-1, hR, oR)):      # 前びれ（広い面を見る人の方へ少しかたむける）
            a = V3(s * .50 * L, -.10 * L * q, .62 * L); b = V3(s * (1.00 + nobi * .15) * L, (-.02 + .34 * h_) * L * q, (1.00 + .26 * o) * L); c = V3(s * (1.46 + nobi * .25) * L, (-.18 + .72 * h_) * L * q, (.72 + .62 * o) * L); d = V3(s * (1.74 + nobi * .3) * L, (-.28 + 1.0 * h_) * L * q, (.22 + .95 * o) * L)
            e = nrm(d - a); n = V3(0, .62, 0) + vw * .80; n = nrm(n - e * (n @ e)); w = L * max(q, .5)
            z.tuna([a, b, c, d], [.17 * w, .23 * w, .20 * w, .06 * w], K, z.g(), .05 * L, hira=3.6, n=n, saki=1, hire=1, L=L, mgi=s)
            if sizu and f > .5: m = b * .3 + c * .7; sizuku(z, m + V3(0, -.10 * L, 0), .10 * L + .03 * L * (s + 1), .030 * L + .5, K, 0)
        for s in (-1, 1): e = V3(s * .5, 0, -.8); n = V3(0, .62, 0) + vw * .80; n = nrm(n - e * (n @ e)); z.tuna([(s * .46 * L, -.14 * L * q, -.70 * L), (s * .76 * L, -.17 * L * q, -.98 * L), (s * .92 * L, -.26 * L * q, -1.26 * L)], [.13 * L * max(q, .5), .15 * L * max(q, .5), .09 * L], K, 0, hira=3.0, n=n, saki=1, hire=2, L=L, mgi=s)
        z.bou((0, -.14 * L * q, -.96 * L), (0, -.20 * L * q, -1.22 * L), .07 * L, .02 * L, K, 0)
        if f > .25:
            A = atama * L; n0 = V3(0, .0, .74 * L); n1 = V3(0, (.10 + kubiY) * L, 1.06 * L); gk = z.g(); z.bou(n0, n1, .25 * L * q, .215 * L * q, K, gk, .08 * L)
            with z.oku(Tr(*n1), Rx(-kubi)):
                oo = L > 50; ey = (.205, .10, .335, .060, .068) if not oo else (.212, .085, .300, .070, .086)
                if oo:
                    z.tama((0, .055 * A, .08 * A), (.285 * A, .215 * A, .34 * A), K, gk, .07 * L, kao=1, L=A); z.bou((0, .060 * A, .22 * A), (0, -.010 * A, .60 * A), .205 * A, .105 * A, K, gk, .06 * L, sx=1.06, kao=1, L=A)
                    z.tuna([(0, .065 * A, .54 * A), (0, .03 * A, .69 * A), (0, -.16 * A, .735 * A)], [.105 * A, .075 * A, .012 * A], 'kuti_', gk, .02 * L, L=A, saki=1)
                    for s in (-1, 1): z.tama((s * .17 * A, -.04 * A, .12 * A), (.115 * A, .13 * A, .22 * A), K, gk, .07 * L, kao=1, L=A); z.tuna([(s * .225 * A, .165 * A, .06 * A), (s * .245 * A, .195 * A, .28 * A), (s * .12 * A, .105 * A, .55 * A)], [.05 * A, .062 * A, .03 * A], K, gk, .03 * L, kao=3, L=A)
                else:
                    z.tama((0, .06 * A, .16 * A), (.275 * A, .235 * A * max(q, .5), .34 * A), K, gk, .08 * L, kao=1, L=A); z.tama((0, .00 * A, .46 * A), (.175 * A, .155 * A, .20 * A), K, gk, .09 * L, kao=1, L=A); z.bou((0, .045 * A, .55 * A), (0, -.14 * A, .665 * A), .085 * A, .016 * A, 'kuti_', gk, .05 * L)
                    for s in (-1, 1): z.tuna([(s * .235 * A, .175 * A, .14 * A), (s * .232 * A, .205 * A, .32 * A), (s * .13 * A, .13 * A, .52 * A)], [.045 * A, .055 * A, .03 * A], K, gk, .035 * L, kao=3, L=A)
                with z.oku(Tr(0, -.06 * A, .06 * A), Rx(kuti * 30)):
                    gj = z.g(); z.tama((0, -.080 * A, .22 * A), (.195 * A, .080 * A, .32 * A), K, gj, .03 * L, kao=2, L=A)
                    if oo: z.bou((0, -.085 * A, .30 * A), (0, -.065 * A, .56 * A), .115 * A, .055 * A, K, gj, .05 * L, kao=2, L=A); z.bou((0, -.075 * A, .53 * A), (0, -.02 * A, .635 * A), .060 * A, .016 * A, 'kuti_', gj, .02 * L, L=A)
                    else: z.bou((0, -.085 * A, .50 * A), (0, -.03 * A, .575 * A), .060 * A, .018 * A, 'kuti_', gj, .03 * L)
                if kuti > .15: z.tama((0, -.085 * A, .24 * A), (.150 * A, .07 * A + .03 * A * kuti, .24 * A), 'nodo_')
                for s in (-1, 1): z.tama((s * ey[0] * A, ey[1] * A, ey[2] * A), (ey[3] * A, ey[4] * A, ey[4] * A), 'me_' if me else K, 0, 0, mgi=s, L=A, er=ey[4])
    if toke: z.tama((0, .03 * L, 0), (1.25 * L * (1 + .5 * toke), .10 * L, 1.25 * L * (1 + .5 * toke)), K)
def koura_(N, L, kou=True):
    """甲羅の目。返り：(すじの濃さ 0〜1, 目の番号, 目の中での外むき 0〜1)"""
    p = N.p; x = p[:, 0] / (.80 * L); v = p[:, 2] / L; u = np.abs(x); r = np.hypot(x, v); a = np.arctan2(x, v); zz = .5 + .5 * np.cos((v * 2.9 + .15) * 2 * PI / 1.0); cb = .27 + .09 * zz * (r < .8); mid = u < cb; rim = r > .80
    f1 = (v + 1.02) / .345; f2 = (v + .86 + .25 * u) / .345; f3 = (a + PI) / (2 * PI) * 26; w = np.where(rim, f3, np.where(mid, f1, f2)); d = np.abs(np.mod(w, 1) - .5) * 2; line = np.maximum(ss(.86, .97, d), np.maximum(1 - ss(.0, .05, np.abs(r - .80)), (1 - ss(.0, .045, np.abs(u - cb))) * (~rim))); return line, np.floor(w) + 40 * mid + 80 * rim, d, r
def kage_kame(tubu=.22, hoshi=0, oo=0):
    """影の亀のぬり。hoshi = 甲羅のすじを、のみこんだ光が走る"""
    kg = kage_(.20, tubu=tubu, ara=.42, mada=.12, tare=.20) if oo else kage_(.26, tubu=tubu)
    def koura(N):
        kg(N); L = N.ud['L']
        if N.ud.get('fuchi'): a = np.arctan2(N.p[:, 0], N.p[:, 2]); e = np.abs(np.mod(a * 4.2, 1) - .5) * 2; N.v += (-.22 if oo else -.16) * (e < .18) + (.14 * ss(.3, .9, e) if oo else 0); return
        li, ban, d, r = koura_(N, L); t = _h3(np.stack([ban, ban * 0, ban * 0], 1), 4)
        if not oo: N.v += .12 * (t - .5) - .16 * li + .12 * (d < .5)
        else:
            li = ss(.25, .9, li); N.v += .13 * (t - .5) + .15 * ss(.75, .1, d) - .30 * li; N.v += .05 * np.sin(d * 16) * (d > .25) * (d < .86)
        if hoshi:
            n = mura(N.p * (5. / L), 11); q = N.p * (22. / L); c = np.floor(q); o = .6 * (np.stack([_h3(c, 1), _h3(c, 2), _h3(c, 3)], 1) - .5); e = np.linalg.norm(q - c - .5 - o, axis=1); u = mura(N.p * (2.6 / L) + 3, 17); k = _h3(c, 5) < .62 * ss(.50, .66, u) + .30 * li
            kasa(N, .55 * li * bool(oo), '#1c1460'); kasa(N, hoshi * .85 * li * ss(.50, .74, n), '#58d4ff'); kasa(N, hoshi * .8 * li * ss(.70, .84, n), '#fff0b0'); kasa(N, hoshi * .30 * ss(.52, .72, u) * (1 - li), '#ff9a50'); kasa(N, hoshi * .7 * (k & (e < .36)), '#ffb050'); kasa(N, hoshi * (k & (e < .22)), '#fff4c8')
    def kara(N):
        kg(N)
        if oo:
            l, i = uroko(N.p * (.16 if N.ud.get('kao') else .125) * (1 if N.ud.get('kao') else 1), 3); k = .9 if N.ud.get('kao') else (.75 if N.ud.get('hire') else .35); N.v += k * (-.15 * l + .16 * (i - .5) + .05); kasa(N, .40 * (i > .95) * (1 - l) * (k > .5), '#6a5cf0')
        elif N.ud.get('hire'): N.v += .12 * np.sin(N.t * 22 + N.ud.get('ban', 0) * 7) * .5
    return kara, koura
def me_aka(N):
    L = N.ud['L']; q = N.p / (N.ud['er'] * L); d = np.hypot(q[:, 1] + (.14 if L > 50 else 0), q[:, 2] - .25); C = np.array([hx(c) for c in ME]); i = np.clip((d * 3.0).astype(int), 0, 3); kasa(N, np.ones(len(d)), '#000000'); N.rgb[:, :3] = C[i]; N.em = np.ones(len(d))
    if L > 50: f = q[:, 1] - (.42 - .30 * q[:, 2]); k = f > 0; N.rgb[k, :3] = hx('#241c66'); N.em[k] = 0; e = (f > .0) & (f < .14); N.rgb[e, :3] = hx('#12083a')
def iro_kage(tubu=.22, hoshi=0, moto='#4f42b4', oo=0):
    K = iro(moto, .82, .5, mura=275); k, o = kage_kame(tubu, hoshi, oo); return dict(kage=(K, k), koura=(iro('#4a3ca0', .82, .6, mura=275), o), hara=(K, lambda N: (k(N), N.v.__iadd__(.06))), kuti_=(iro('#8f86d8', .7, .8, mura=275), None), nodo_=(iro('#a01040'), lambda N: kasa(N, np.ones(len(N.v)) * .9, '#6a1040')), me_=(iro('#ff3048'), me_aka), aka=(iro('#ff3048'), aka))
def iro_hon(nure=.6):
    def hada_(N):
        q = N.p; c = np.floor(N.w * .62); e = np.linalg.norm(N.w * .62 - c - .5, axis=1); N.v += .10 * (_h3(c, 3) - .5) - .16 * ss(.46, .62, e) + nure * .22 * ss(.84, .96, N.n @ nrm((-.35, .62, .75)))
        t_ = ss(-.05, .55, N.wn[:, 1]) if hasattr(N, 'wn') else ss(-.05, .55, N.n[:, 1]); k = _h3(c, 3); u = N.ud.get('kao') == 1 or N.ud.get('hire')
        if u: kasa(N, .62 * t_ * (e < .47) * (k > .25), '#8a4a2a'); kasa(N, .55 * ss(.1, -.5, N.n[:, 1]), '#f4dca6')
    def koura(N):
        L = N.ud['L']; N.v += nure * .26 * ss(.86, .965, N.n @ nrm((-.35, .62, .75)))
        if N.ud.get('fuchi'): a = np.arctan2(N.p[:, 0], N.p[:, 2]); N.v += .05 - .28 * (np.abs(np.mod(a * 4.2, 1) - .5) < .09); kasa(N, .35 * (N.n[:, 1] < .2), '#e8c07a'); return
        li, ban, d, r = koura_(N, L); t = _h3(np.stack([ban, ban * 0, ban * 0], 1), 4); N.v += .16 * (t - .5) - .30 * li + .14 * ss(.7, .1, d); kasa(N, .30 * ss(.60, .80, mura(N.p * (5. / L) * np.array([2, 1, .7]), 6)), '#e0a050'); kasa(N, .25 * ss(.64, .82, fbm(N.p * (4. / L), 12)), '#4a6a4a')
    def me_(N): L = N.ud['L']; q = N.p / (.068 * L); d = np.hypot(q[:, 1], q[:, 2] - .2); kasa(N, np.ones(len(d)), '#1a1020'); kasa(N, np.hypot(q[:, 1] - .42, q[:, 2] - .42) < .36, '#ffffff'); kasa(N, .6 * (d > .84), '#6a4a3a')
    return dict(hada_=(iro('#c9a06a', .66, .9), hada_), koura=(iro('#8c3f26', .68, 1), koura), hara=(iro('#e8cf98', .6, 1), None), kuti_=(iro('#8a6a4c', .6, 1), None), nodo_=(iro('#c86a5a'), None), me_=(iro('#201020'), me_))

# ---- 影の子：子亀のかたちをした影 ----
def kagenoko(z, **k): kame(z, 19, **{**dict(atama=1.25), **k}); return iro_kage(.16)
PK = {'hau': [dict(hL=(.5, .1, -.15, .2)[i], hR=(-.15, .2, .5, .1)[i], oL=(.5, .1, -.6, -.2)[i], oR=(-.6, -.2, .5, .1)[i], kubi=(4, 10, 4, 0)[i], y=(.4, 1.2, .4, 1.2)[i], naname=5) for i in range(4)], 'tobi': [dict(hL=.5, hR=.5, oL=-1.0, oR=-1.0, kubi=-8, naname=-6, y=-1), dict(hL=.9, hR=.9, oL=.5, oR=.5, kubi=16, kuti=1, naname=30, y=15, nobi=.5)], 'hurt': [dict(hL=1.1, hR=1.0, oL=-.3, oR=-.3, kubi=34, kuti=.7, naname=34, y=6)], 'toke': [dict(hL=.1, hR=.1, kubi=8, toke=.35), dict(hL=0, hR=0, toke=.62), dict(hL=0, hR=0, toke=.86)]}
KW_ = dict(yaw=-44, pit=24, W=116, H=96, ax=60, ay=70, ss_=6)

# ---- ほんものの亀（アカウミガメ） ----
def honkame(z, **k): kame(z, 25, hon=1, sizu=0, **{**dict(atama=1.06), **k}); return iro_hon()
PO = {'hau': [dict(hL=(.35, .1, -.1, .1)[i], hR=(.35, .1, -.1, .1)[i], oL=(.6, 0, -.7, -.2)[i], oR=(.6, 0, -.7, -.2)[i], kubi=(0, 6, 10, 4)[i], naname=(2, 6, 7, 3)[i], y=(0, 1.0, 1.4, .4)[i]) for i in range(4)], 'yasumu': [dict(kubi=-4 + 8 * i, oL=-.3, oR=-.3, hL=-.05, hR=-.05, iki=.02 * i) for i in range(2)], 'miru': [dict(kubi=20 + 6 * i, kubiY=.08, oL=-.1, oR=-.1, hL=0, hR=0, naname=4) for i in range(2)]}
OW = dict(yaw=-46, pit=20, W=132, H=92, ax=68, ay=66, ss_=6)
def kogame(z, i=0): kame(z, 4.6, hon=1, sizu=0, atama=1.5, hL=(.5, -.1)[i], hR=(-.1, .5)[i], oL=(.5, -.5)[i], oR=(-.5, .5)[i], kubi=8); return iro_hon()
PC = {'hau': [dict(i=0), dict(i=1)]}; CW = dict(yaw=-46, pit=24, W=32, H=26, ax=16, ay=19, ss_=8)

# ---- 影の大亀：南の島の光をのみこんだ影 ----
def ookame(z, hoshi=.8, moto='#4f42b4', **k):
    kame(z, 78, **{**dict(atama=1.12, naname=9), **k}); L = 78
    return iro_kage(.04, hoshi, moto, 1)
PG = {'yura': [dict(hL=.06 * math.sin(i * PI / 2), hR=.06 * math.cos(i * PI / 2), oL=-.1, oR=-.1, kubi=6 + 3 * math.sin(i * PI / 2), kubiY=.10 + .02 * math.sin(i * PI / 2), iki=.012 * math.sin(i * PI / 2), y=1.5 * math.sin(i * PI / 2), hoshi=.65 + .2 * math.sin(i * PI / 2)) for i in range(4)],
      'furu': [dict(hL=1.05, hR=.1, oL=-.1, oR=-.2, kubi=14, kubiY=.16, kuti=.35, naname=17, kata=-9, y=3), dict(hL=.5, hR=.1, oL=.8, oR=-.2, kubi=2, kubiY=.06, kuti=.7, naname=8, kata=5), dict(hL=-.2, hR=.05, oL=.9, oR=-.2, kubi=-6, kubiY=.0, kuti=.9, naname=2, kata=10, y=-2)],
      'suu': [dict(hL=.1, hR=.1, oL=-.4, oR=-.4, kubi=20, kubiY=.20, kuti=.6, naname=15, hoshi=.9), dict(hL=.12, hR=.12, oL=-.45, oR=-.45, kubi=26, kubiY=.24, kuti=1.15, naname=18, hoshi=1.15)],
      'hurt': [dict(hL=.5, hR=.5, oL=-.5, oR=-.5, kubi=34, kubiY=.16, kuti=.9, naname=20, kata=-6, y=2, hoshi=.4)], 'sizumu': [dict(hL=-.05, hR=-.05, oL=-.3, oR=-.3, kubi=-6, kubiY=-.02, naname=2, y=-5, hoshi=.3)], 'hodoke': [dict(hL=.05, hR=.05, oL=0, oR=0, kubi=8 + 4 * i, kubiY=.10, naname=8, hoshi=1.3, moto=('#5a78d8', '#78b4f0')[i], me=1) for i in range(2)]}
GW = dict(yaw=-42, pit=10, W=336, H=214, ax=186, ay=168, ss_=4)

# ---- 影の舟人：こわれた舟に立つ、笠の影 ----
def funabito(z, kogi=0, mae=0, neji=0, ude=0, toke=0, yure=0, me=1, sukui=0):
    k = 1 - toke
    # 舟のへさき
    with z.oku(Tr(0, -3 - toke * 9, 0), Rz(yure * 1.2), Rx(-3 + yure)):
        g = z.g(); z.mawasi((0, 4.5, -19), (0, 6.5, 27), [10, 15.5, 17, 14.5, 8.5, 1.5], 'kage', g, 0, sz=.62, maru=.5, yoko=(1, 0, 0)); z.hako((0, 21.5, 0), (30, 12, 50), 'kage', g=g, op=1); z.mawasi((0, 8.5, -24), (0, 9.5, 24), [8, 13, 14.5, 12, 6.5, .8], 'kage', g=g, sz=.5, op=1, yoko=(1, 0, 0))
        z.tuna([(0, 7, 24), (0, 14, 31), (0, 24, 33)], [3.6, 2.9, 1.0], 'kage', g, 2.0)
        for s in (-1, 1): z.tuna([(s * 11, 9.6, -18), (s * 16.2, 9.8, 0), (s * 9, 11, 18), (0, 14.5, 28.5)], 1.35, 'ita')
        for i, zz in enumerate((-15, -5, 6)): z.hako((0, 8.2, zz), (14 - abs(zz) * .2, .9, 1.9), 'ita', .4, rot=Rz((-4, 3, -2)[i]))
        for i, (x, zz, h_) in enumerate(((-9, -20, 10), (-3, -21, 15), (4, -21, 8), (10, -19, 12))): z.ita((x, 5, zz), [(-2.2, 0), (2.2, 0), (1.5, h_ * .8), (-.4, h_)], .8, 'ita', rot=Rz((i - 1.5) * 7))
    B = dict(asi=27 * max(k, .3), dou=21 * max(k, .4), kata=8.5, kosi=3.4, ude=(13.5, 13), kubi=1.0, atama=1.0); q = kogi
    h = Hone(z, **B, y=8 - toke * 22, zen=10 + mae, neji=neji, kao=(2, -9 + mae * .2, 0), tL=(2 + 9 * math.sin(q), 13 + ude * 9 + 3 * math.cos(q), 20, 1), tR=(-9 + 6 * math.sin(q), 1 + ude * 6 + 3 * math.cos(q), 17, 1), aL=(6, 12, -4, 10), aR=(-6, 12, 5, 10), eL=(1, -.4, -.3), eR=(-1, -.3, -.4))
    with z.oku(h.koshi): g = z.g(); z.mawasi((yure * 1.2, -19 * max(k, .4), 0), (0, 4, 0), [13.5, 12, 10.2, 8.6, 7.6, 7.0], 'kage', g, 2, sz=.84, hida=9, h0=.16)
    with z.oku(h.mune):
        z.mawasi((0, -1, 0), (0, B['dou'], 0), [7.4, 8, 9, 10, 9.6, 5.4], 'kage', g, 2, sz=.80)
        for j, (y0, R0, R1) in enumerate(((3, 15.0, 9.4), (10, 13.5, 6.4))): z.mawasi((0, y0 - 6, -.5), (0, y0 + 10, -.5), [R0, R0 * .93, R0 * .8, R0 * .68, R1, R1 * .7], 'mino', 0, 0, sz=.82, hida=15, h0=.13, h1=.02, usu=.6, ph=j)
    for n in 'LR':
        g2 = z.g(); S, E, W = h.S[n], h.E[n], h.W[n]; z.bou(S, E, 4.2, 3.5, 'kage', g2, 1.5); z.bou(E, W, 3.6, 2.7, 'kage', g2, 1.5); d = nrm(W - E); z.tama(W + d * 1.5, 2.9, 'kage', g2, 1)
        for i in range(3): z.bou(W + d * 2.2 + V3((i - 1) * 1.7, 0, 1), W + d * 5.4 + V3((i - 1) * 2.2, -1.8, 1.8), .95, .3, 'kage', g2, .6)
        sizuku(z, E + V3(0, -2, 0), 4 + i, 1.5, 'kage', g2)
    with z.oku(h.atama):
        g3 = z.g(); z.tama((0, -1, 0), (7.0, 7.6, 7.0), 'kage', g3, 1)
        for s in (-1, 1): z.tama((s * 3.0, -3.0, 6.3), (2.1, 1.4, 1.3), 'aka' if me else 'kage', 0, 0, rot=Rz(s * 14), hr=1.7)
        g4 = z.g(); z.mawasi((0, 2.6, -1.5), (0, 13.0, -2.5), [18.6, 14.2, 9.8, 6.0, 3.0, .8], 'kasa', g4, 0, usu=.55)
        for i in range(5): a = -1.6 + i * .8; sizuku(z, (math.sin(a) * 17.6, 3.0, math.cos(a) * 17.6 - 1.5), 3.5 + (i * 7 % 4) * 1.7, 1.25, 'kage')
    # かい
    a, b = h.W['R'], h.W['L']; d = nrm(b - a); p0 = a - d * 34; p1 = b + d * 18; z.bou(p0, p1, 1.7, 1.5, 'ita'); x = nrm(np.cross(d, V3(0, 0, 1))); M = np.eye(4); M[:3, 1] = -d; M[:3, 0] = x; M[:3, 2] = np.cross(x, -d); M[:3, 3] = p0
    with z.oku(np.linalg.inv(z.T) @ z.T @ M): z.ita((0, 0, 0), [(-2.0, -4), (2.0, -4), (4.6, 5), (4.4, 17), (0, 20), (-4.4, 17), (-4.6, 5)], .9, 'ita', maru=.5)
    if sukui: z.sirusi('kai', p0)
    for i, (x, zz, h_) in enumerate(((-14, -8, 14), (13, -12, 20), (2, -18, 26))): z.tuna([(x, 8 - toke * 8, zz), (x * 1.1, 8 + h_ * .5 * k, zz - 2), (x * 1.3 + math.sin(yure + i) * 4, 8 + h_ * k, zz - 3)], [4.2, 2.6, .25], 'kage')
    if toke > .3: z.tama((0, .5, 0), (26 * (1 + toke * .4), 2.0, 24), 'kage')
    sujiK = lambda f, a=.14, b=.36: (lambda N: (kage_(b)(N), N.v.__iadd__(a * np.sin(f(N)))))
    return dict(kage=(KAGE, kage_(.27, tubu=.10)), mino=(iro('#6a5cb8', .76, .6, mura=270), sujiK(lambda N: np.arctan2(N.p[:, 0], N.p[:, 2]) * 24 + N.p[:, 1] * .5, .20)), kasa=(iro('#7466c4', .76, .7, mura=270), lambda N: (kage_(.44)(N), N.v.__iadd__(.10 * np.sin(np.arctan2(N.p[:, 0], N.p[:, 2]) * 30) - .16 * (np.mod(N.p[:, 1] * .9, 2.0) < .5)))), ita=(iro('#7a62b0', .74, .7, mura=270), lambda N: (kage_(.40)(N), N.v.__iadd__(.24 * (mura(N.p * np.array([1.4, .14, 1.4]), 6) - .5)))), aka=(iro('#ff3048'), aka))
PF = {'yura': [dict(yure=math.sin(i * PI / 2), kogi=i * PI / 2 * .5 + .3, mae=math.sin(i * PI / 2) * 2) for i in range(4)], 'kogu': [dict(kogi=-1.1, neji=30, mae=-10, ude=.9, yure=-1.5), dict(kogi=.5, neji=-6, mae=12, ude=.4, yure=1), dict(kogi=1.6, neji=-30, mae=20, ude=-.5, yure=2)], 'sukuu': [dict(kogi=.2, neji=10, mae=-14, ude=1.5, yure=-1, sukui=1)], 'hurt': [dict(kogi=-.6, neji=18, mae=-24, ude=.9, yure=-3)], 'toke': [dict(kogi=.3, mae=8, toke=.3), dict(kogi=.5, mae=16, toke=.6, me=0), dict(kogi=.6, mae=20, toke=.85, me=0)]}
FW = dict(yaw=-40, pit=9, W=124, H=124, ax=66, ay=106, ss_=5)

TEKI.update(ko=(kagenoko, PK, KW_, 36, ['#ff3048', '#fff0e0']), kame=(honkame, PO, OW, 40, ['#ffffff']), koga=(kogame, PC, CW, 16, []), oo=(ookame, PG, GW, 64, ['#ff3048', '#fff0e0', '#6fe0ff', '#fff0b0', '#ffc060']), fune=(funabito, PF, FW, 44, ['#ff3048', '#fff0e0']))
import teki3
if __name__ == '__main__':
    import time, sys
    t = time.time(); k = sys.argv[1]; na = sys.argv[2].split(',') if len(sys.argv) > 2 and sys.argv[2] != '-' else None; o = teki3.toru(k, na) if k in teki3.TEKI else None
    L = [(c, m) for v in o.values() for c, m, b in v]; big = list(o.values())[0][0][2]; W = TEKI[k]
    print(len(L), round(time.time() - t, 2)); R = miru.sime(L, W[3], W[4], k=.5); miru.narabe(R, W[2]['ax'], W[2]['ay'], sc=int(sys.argv[3]) if len(sys.argv) > 3 else 2, kazu=int(sys.argv[4]) if len(sys.argv) > 4 else 7, bg=(60, 58, 84, 255), out=_H + f_H + '/tmp/{k}.png'); Image.fromarray(np.clip(big, 0, 255).astype(np.uint8)).save(_H + f_H + '/tmp/{k}b.png')

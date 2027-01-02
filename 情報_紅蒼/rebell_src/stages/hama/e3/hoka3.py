# -*- coding: utf-8 -*-
"""灯持ち（塔の中で油を運ぶ、ちょうちんの機械）と、浜のねこ"""
import os as _o; _R = _o.path.normpath(_o.path.dirname(_o.path.abspath(__file__)) + '/../../..'); _H = _R + '/stages/hama'      # rebell_src と、ここ（元の絵 e/src/・字体 e/ji/・途中の物 tmp/ は、手元だけ）
from teki3 import *
from hone import ik
HIC = ['#fffbe8', '#ffeeb0', '#ffd468', '#ffab3c', '#e87430', '#a03a30']
def akarimoti(z, hi=1., tate=1., kuti=0., y=0, mae=0, kata=0, tR=(-20, 20, 12), tL=(20, 23, 9), sao=(.25, .9, .35), yure=0, asi=(0, 0), me=1., mabuta=.25, abura=1):
    """tate ちょうちんの伸び（たおれると、たたまれる）、kuti 口の開き、tR 火つけ棒の手、tL 油つぼの手、asi 左右の足の前後"""
    h = 25 * tate
    for s, f in ((1, asi[0]), (-1, asi[1])):       # 足：短い関節と、重い靴
        a = V3(s * 5.6, 15 + y, 0); c = V3(s * 7.6, 4.2 + max(0, f) * 1.6, f * 5.5 + .5); k, c = ik(a, c, 6.6, 6.6, (s * .5, 0, 1)); z.bou(a, k, 2.0, 1.7, 'tetu'); z.tama(k, 2.5, 'kin'); z.bou(k, c, 1.7, 2.0, 'tetu'); z.hako(c + V3(0, -2.0, 2.0), (3.9, 2.2, 5.8), 'tetu2', 1.6, 0, 0, tx=-.18); z.hako(c + V3(0, -3.6, 2.2), (4.3, .7, 6.3), 'kin', .6)
    with z.oku(Tr(0, 15 + y, 0), Rx(mae), Rz(kata)):
        z.mawasi((0, -3.0, 0), (0, 3.2, 0), [6.0, 9.2, 10.6, 10.2], 'tetu', 0, 0); z.mawasi((0, 2.2, 0), (0, 4.8, 0), [11.4, 11.8, 11.0], 'kin', 0, 0, ore=1); byou(z, [(math.sin(a) * 11.5, 3.5, math.cos(a) * 11.5) for a in np.arange(.2, 2 * PI, PI / 5)], 'tetu2', .62)
        z.mawasi((0, 4.4, 0), (0, 4.4 + h, 0), [10.2, 15.4, 17.6, 17.7, 15.4, 10.0], 'kami', 0, 0, h=h)
        n = 7                                       # 骨（わ）
        for i in range(1, n): t = i / n; R = float(np.interp(t, np.linspace(0, 1, 6), [10.2, 15.2, 17.5, 17.6, 15.2, 10.0])); z.wa((0, 4.4 + h * t, 0), R - .05, .34 if tate > .6 else .75, 'hone_' if hi > .1 else 'hone0', sw=.4)
        tp = 4.4 + h; z.mawasi((0, tp - .8, 0), (0, tp + 2.2, 0), [11.2, 11.8, 11.0], 'kin', 0, 0, ore=1); z.mawasi((0, tp + 1.8, 0), (0, tp + 7.8, 0), [13.2, 11.8, 8.4, 4.4, 3.0], 'beni', 0, 0); z.wa((0, tp + 1.9, 0), 13.1, .8, 'kin')
        for a in np.arange(0, 2 * PI, PI / 4): z.tuna([(math.sin(a) * 12.8, tp + 2.5, math.cos(a) * 12.8), (math.sin(a) * 9.8, tp + 5.5, math.cos(a) * 9.8), (math.sin(a) * 4.2, tp + 7.9, math.cos(a) * 4.2)], .55, 'kin')
        z.mawasi((0, tp + 7.2, 0), (0, tp + 10.4, 0), [3.2, 3.6, 2.2], 'kin', 0, 0, ore=1); z.wa((0, tp + 12.6, 0), 2.9, .7, 'kin', rot=Rx(90) @ Rz(0))
        if tate > .6:                               # 目（よろい戸）と口
            ym = 4.4 + h * .60
            for s in (-1, 1):
                a = s * .44; p = V3(math.sin(a) * 17.3, ym, math.cos(a) * 17.3)
                with z.oku(Tr(*p), Ry(math.degrees(a)), Rz(s * 7)): z.tama((0, 0, 0), (4.3, 4.6, 1.3), 'tetu2'); z.tama((0, 0, .75), (3.3, 3.6, 1.0), 'me', 0, 0, mgi=s); z.hako((0, 4.0 - 3.3 * mabuta, 1.5), (4.1, .9 + 1.6 * mabuta, .9), 'beni', .5, rot=Rz(-s * 9))
            a = 0; yk = 4.4 + h * .30; w = 7.2
            z.tuna([(-w, yk + 1.8 + kuti * .8, 15.2), (-w * .5, yk + .2 + kuti * 1.9, 17.3), (0, yk - .2 + kuti * 2.3, 17.9), (w * .5, yk + .2 + kuti * 1.9, 17.3), (w, yk + 1.8 + kuti * .8, 15.2)], .7, 'kin')
            if kuti > .05: z.tama((0, yk - .2 - kuti * .5, 15.6), (w * .92, 1.0 + kuti * 2.6, 2.8), 'kuti', 0, 0); z.tuna([(-w, yk + 1.6, 15.2), (-w * .5, yk - .8 - kuti * 2.4, 17.1), (0, yk - 1.3 - kuti * 3.2, 17.5), (w * .5, yk - .8 - kuti * 2.4, 17.1), (w, yk + 1.6, 15.2)], .7, 'kin')
            for s in (-1, 1): z.tama((s * w, yk + 1.8, 15.2), 1.2, 'kin')
        sh = [V3(s * 16.2, 4.4 + h * .50, 1.5) for s in (1, -1)]
        for s, q in zip((1, -1), sh): z.tama(q, (3.0, 3.6, 3.6), 'beni'); z.wa(q + V3(s * .6, 0, 0), 3.5, .7, 'kin', rot=Rz(90))
        W = [ten(z.T, q + V3(s * 1.8, 0, 0)) for s, q in zip((1, -1), sh)]
    T = z.T.copy(); z.T = np.eye(4); iT = np.linalg.inv(T); IW = [ten(iT, w) for w in W]; z.T = T
    def ude(a, c, s, po): k, c = ik(a, c, 11.5, 11.0, po); z.bou(a, k, 1.7, 1.5, 'tetu'); z.tama(k, 2.3, 'kin'); z.bou(k, c, 1.5, 1.7, 'tetu'); z.tama(c, 2.2, 'kin'); return c
    c = ude(IW[1], V3(*tR), -1, (-1, -.7, -.3)); d = nrm(sao); yubi_te(z, c, d, (-1, .1, .3), r=.72)      # 火つけ棒
    p0, p1 = c - d * 11, c + d * 23; z.bou(p0, p1, .95, .85, 'ki'); z.tama(p0, 1.5, 'kin'); z.mawasi(p1 - d * .5, p1 + d * 4.0, [1.8, 3.0, 3.2, 2.6], 'kin', 0, 0)
    if hi > .1:
        f = p1 + d * 4; u = nrm(V3(0, 1, 0) * .85 + d * .15 + V3(yure * .22, 0, 0)); g = z.g(); z.tama(f + u * 1.2, (2.9, 2.9, 2.9), 'honoo', g, 1.0, c0=f); z.tuna([f + u * 1.5, f + u * 5.0 + V3(yure * .5, 0, 0), f + u * 9.5 + V3(yure * 1.4, 0, 0)], [2.7, 1.7, .25], 'honoo', g, 1.0, c0=f)
    z.sirusi('hi', p1 + d * 6)
    c = ude(IW[0], V3(*tL), 1, (1, -.5, -.4)); yubi_te(z, c, (.2, 0, 1), (1, .2, 0), r=.72); b = c + V3(yure * .3, -2.0, 0)      # 油つぼ
    z.wa(b + V3(0, -2.0, 0), 3.6, .55, 'tetu2', rot=Rx(90)); g = z.g(); z.mawasi(b + V3(0, -15.5, 0), b + V3(0, -5.0, 0), [4.6, 6.9, 7.3, 6.3, 3.8, 3.3], 'kin', g, .8, mon=0); z.wa(b + V3(0, -10.4, 0), 7.3, .7, 'beni'); z.tuna([b + V3(5.6, -9.5, 2.5), b + V3(9.3, -7.5, 4.2), b + V3(10.8, -3.8, 5.0)], [1.7, 1.3, 1.5], 'kin', g, .8)
    if abura: z.tama(b + V3(11.1, -4.8, 5.2), (1.0, 1.5, 1.0), 'aburair')
    k = himori_iro(hi, (0, 0)); C = np.array([hx(c) for c in HIC])
    def nu(N, d, m=1.): t = np.clip(d, 0, 1) * 4.99; i = t.astype(int); f = ss(.3, .7, t - i)[:, None]; kasa(N, np.ones(len(d)), '#000000'); N.rgb[:, :3] = (C[i] * (1 - f) + C[np.minimum(i + 1, 5)] * f) * m; N.em = np.ones(len(d))
    def kami(N):
        q = N.p; H_ = N.ud['h']; yy = q[:, 1] / H_; a = np.arctan2(q[:, 0], q[:, 2])
        if hi > .1: d = .10 + .62 * np.abs(N.n[:, 0]) ** 1.5 + 1.5 * np.abs(yy - .46) ** 1.6 + .10 * (fbm(N.p * .22, 3) - .5); nu(N, d, .55 + .45 * min(hi, 1))
        else: kasa(N, np.ones(len(a)), '#b9a48c'); N.rgb[:, 3] = .75; N.v += .1
        m = mon(a * 17.5, (q[:, 1] - H_ * .89) * 1.15, 3.6) if tate > .6 else np.zeros(len(a), bool); s_ = (np.abs(yy - .965) < .035) | (np.abs(yy - .035) < .035); kasa(N, .9 * s_, '#b02038'); kasa(N, .95 * m, '#b02038')
    def me_(N):
        d = np.hypot(N.p[:, 0], N.p[:, 1] + .6)
        if hi > .1: kasa(N, np.ones(len(d)), '#1c1430'); kasa(N, d < 2.5 * me, '#ffb030'); kasa(N, d < 1.7 * me, '#fff6d0'); N.em = (d < 2.5 * me).astype(float)
        else: N.v = N.v * .5; kasa(N, np.abs(N.p[:, 1] + N.p[:, 0] * .4) < .5, '#8a94a8')
    def honoo(N): q = N.w; kasa(N, np.ones(len(N.v)), '#000000'); e = np.clip(1.05 - N.n[:, 2], 0, 1) * 1.2 + .0; nu(N, e)
    k.update(kami=(iro('#ffd890', .5, 1), kami), hone_=(iro('#c0502c', .5, .8), None), hone0=(iro('#6a4a40', .5, .8), None), me=(iro('#2a2440', .6, 1), me_), kuti=(iro('#7a1430', .6, 1), lambda N: (nu(N, .25 + np.hypot(N.p[:, 0] * .16, N.p[:, 1] * .30)) if hi > .1 else None)), honoo=(iro('#ffb030'), honoo), aburair=(iro('#ffcf60', .5, 1.2), None)); return k
PM = {'yure': [dict(y=(0, -.9, -1.2, -.4)[i], yure=(1, .4, -1, -.4)[i], tR=(-20, 20 - (0, .9, 1.2, .4)[i], 12), tL=(20, 23 - (0, .9, 1.2, .4)[i], 9), mabuta=.25) for i in range(4)],
      'aruku': [dict(asi=((1, -1), (0, .6), (-1, 1), (.6, 0))[i], y=(-.8, .6, -.8, .6)[i], kata=(3, 0, -3, 0)[i], yure=(1.5, 0, -1.5, 0)[i], mae=4) for i in range(4)],
      'nageru': [dict(y=-2, mae=-9, kuti=.25, tR=(-22, 42, 2), sao=(-.3, .8, -.6), yure=-1.5, mabuta=.1), dict(y=-1, mae=15, kuti=1, tR=(-16, 30, 24), sao=(.1, .25, .95), tL=(23, 25, 2), yure=2.5, me=1.15, mabuta=0, asi=(.5, -.5))],
      'hurt': [dict(y=-2, mae=-13, kata=8, kuti=.6, hi=.6, tate=.9, tR=(-27, 30, 8), sao=(-.5, .8, .1), tL=(28, 28, 4), yure=3, me=.7, mabuta=0)], 'kieru': [dict(y=-5, mae=6, hi=.35, tate=.62, tR=(-20, 12, 12), sao=(-.1, .5, .8), tL=(21, 20, 9), yure=1, mabuta=.7), dict(y=-8, mae=3, hi=0, tate=.26, tR=(-21, 6, 12), sao=(-.3, .12, .95), tL=(20, 19, 9), yure=0, abura=0)]}
MW = dict(yaw=-34, pit=7, W=112, H=98, ax=58, ay=88, ss_=6)

# ======== 浜のねこ（茶とら） ========
def neko(z, sugata='suwaru', i=0):
    """suwaru すわって尾をふる / aruku 歩く / neru まるくなって寝る / miru 上を見る / nobi のび"""
    K = 'ke'; s4 = math.sin(i * PI / 2); c4 = math.cos(i * PI / 2)
    def atama(p, pit=0, ya=0, me=1):
        with z.oku(Tr(*p), Ry(ya), Rx(-pit)):
            g = z.g(); z.tama((0, 0, 0), (4.1, 3.6, 3.7), K, g, .5, at=1); z.tama((0, -1.0, 2.7), (1.9, 1.35, 1.5), 'siro_', g, .5); z.tama((0, -.35, 4.05), (.55, .42, .4), 'hana')
            for s in (-1, 1): z.bou((s * 2.5, 2.4, .2), (s * 3.1, 5.6, .0), 1.55, .30, K, g, .4, sz=.5, mimi=1); z.tama((s * 1.75, .35, 3.0), (.85, 1.05 if me else .28, .7), 'me_', 0, 0, mgi=s)
    if sugata == 'neru':
        b = .25 * (i % 2); g = z.g(); z.tama((0, 3.6 + b * .5, 0), (8.2, 3.9 + b, 5.8), K, g, .8, do=1); z.tama((-4.6, 3.4, 2.6), (3.6, 3.0, 3.2), K, g, .8, do=1); z.tuna([(-6.5, 2.0, -1.5), (-7.5, 1.8, 3.2), (-2.5, 1.6, 6.0), (2.6, 1.6, 5.2)], [1.7, 1.7, 1.6, 1.3], K, z.g(), .3, sima=1); atama((5.2, 3.9, 3.8), -18, 24, 0)
    elif sugata == 'aruku' or sugata == 'nobi':
        w = i * PI / 2; n = sugata == 'nobi'; g = z.g(); z.bou((0, 8.0 + (2.2 if n else 0), -6), (0, 8.2 - (3.2 if n else 0), 5.2), 3.4, 3.1, K, g, .8, do=1)
        for s, zz, ph in ((1, 5.0, 0), (-1, 5.0, PI), (1, -5.6, PI * .8), (-1, -5.6, -PI * .2)): d = math.sin(w + ph) * 3.0 if not n else (5.5 if zz > 0 else -1); u = max(0, math.cos(w + ph)) * 1.4 if not n else 0; y0 = (7.0 - (3.2 if n else 0)) if zz > 0 else 7.0 + (2 if n else 0); z.tuna([(s * 1.9, y0, zz), (s * 2.0, y0 * .5 + u, zz + d * .5 - (1.0 if zz < 0 else -.4)), (s * 2.0, .9 + u, zz + d)], [1.7, 1.3, 1.2], K, g, .5, asi=1)
        z.tuna([(0, 9 + (2 if n else 0), -8.5), (s4 * .8, 12.5, -11.5), (s4 * 2.0, 17.0, -11.0), (s4 * 2.6, 20, -9.0)], [1.5, 1.35, 1.3, 1.1], K, z.g(), .3, sima=1); atama((0, 11.2 - (4.8 if n else 0) + .3 * abs(c4), 8.6), 4 + (16 if n else 0), 0, 0 if n else 1)
    else:
        g = z.g(); z.tama((0, 4.2, -2.0), (4.7, 4.4, 5.2), K, g, 1.0, do=1); z.bou((0, 5, -1.0), (0, 11.5, 1.6), 4.2, 2.9, K, g, 1.0, do=1); z.tama((0, 8.2, 3.2), (2.4, 3.4, 1.6), 'siro_', g, 1.0)
        for s in (-1, 1): z.bou((s * 1.7, 7.5, 3.2), (s * 1.8, 1.2, 4.4), 1.5, 1.2, K, g, .5, asi=1); z.tama((s * 1.8, .9, 5.2), (1.4, .95, 1.7), 'siro_'); z.tama((s * 3.6, 1.5, 1.6), (1.8, 1.4, 3.0), K, g, .6)
        q = math.sin(i * PI / 2); z.tuna([(-2.5, 1.5, -5.5), (-7.0, 1.3, -6.5), (-10.5, 1.8 + max(0, q) * 1.5, -3.5), (-11.5 + q, 3.6 + q * 2.6, .5)], [1.5, 1.45, 1.35, 1.1], K, z.g(), .3, sima=1); atama((0, 14.2 + .2 * q, 3.4), 30 if sugata == 'miru' else 2, (0, 0, 14, 14)[i % 4] if sugata == 'suwaru' else 0, 0 if (sugata == 'suwaru' and i == 3) else 1)
    def ke(N):
        u = N.ud; q = N.p; s = 0
        if u.get('sima'): s = .8 * (np.mod(N.t * 3 + u.get('ban', 0) * .5, 1) < .42)
        elif u.get('do'): s = .8 * (np.abs(np.mod(N.w[:, 0] * .30 + .12 * N.w[:, 1], 1) - .5) < .17) * (N.n[:, 1] > -.3)
        elif u.get('at'): s = .8 * (q[:, 1] > 1.2) * (np.abs(np.abs(q[:, 0]) - 1.3) < .42) + .8 * (np.abs(q[:, 0]) < .35) * (q[:, 1] > 1.4)
        elif u.get('asi'): s = .6 * (np.mod(N.w[:, 1] * .36, 1) < .3)
        kasa(N, np.ones(len(N.v)) * s, '#a04a1c')
        if u.get('mimi'): kasa(N, .7 * (N.n[:, 2] > .5) * (np.abs(q[:, 0]) < .7), '#f0a090')
    def me_(N): q = N.p; kasa(N, np.ones(len(N.v)), '#ffe070'); kasa(N, np.abs(q[:, 0]) < .36, '#20142c'); kasa(N, q[:, 1] > .62, '#20142c')
    return dict(ke=(iro('#e8974a', .58, 1), ke), siro_=(iro('#fff0dc', .5, 1), None), hana=(iro('#f08a80'), None), me_=(iro('#ffe070'), me_))
PN = {'suwaru': [dict(i=i) for i in range(4)], 'miru': [dict(sugata='miru', i=i * 2 + 1) for i in range(2)], 'aruku': [dict(sugata='aruku', i=i) for i in range(4)], 'neru': [dict(sugata='neru', i=i) for i in range(2)], 'nobi': [dict(sugata='nobi')]}
NW = dict(yaw=42, pit=9, W=48, H=40, ax=24, ay=33, ss_=8)
TEKI.update(moti=(akarimoti, PM, MW, 52, ['#b02038']), neko=(neko, PN, NW, 20, ['#fff0dc', '#20142c']))
# ======== マンタさん：紺の背に、水色に光る輪と筋、白い腹 ========
def manta(z, ha=0., ha2=None, kata=0, mae=0, o=0., hikaru=1., y=58):
    """ha 羽の上げ下げ（-1〜1）、ha2 羽先のおくれ、o しっぽのゆれ"""
    ha2 = ha if ha2 is None else ha2
    with z.oku(Tr(0, y, 0), Rx(mae), Rz(kata)):
        iv = np.linalg.inv(z.T); g = z.g(); z.tama((0, 0, 2), (17, 8.0, 31), 'se', g, 6, do=1, inv=iv); z.tama((0, 1.5, 16), (13, 6.5, 17), 'se', g, 6, do=1, inv=iv); z.bou((0, .5, -18), (0, .5, -44), 7.0, 2.0, 'se', g, 6, do=1, inv=iv)
        for s in (-1, 1):                                     # 羽：つけねから先へ、しなる
            n = 15; P = []
            for i in range(n):
                t = i / (n - 1); an = ha * 30 * t + ha2 * 34 * t * t; P.append(V3(s * (8 + 78 * t * math.cos(math.radians(an * .55))), 78 * t * math.sin(math.radians(an * .75)), 6 - 20 * t ** 1.5))
            for i in range(n - 1):
                t0, t1 = i / (n - 1), (i + 1) / (n - 1); w = lambda t: 27 * (1 - t) ** .80 + 2.2; a, b = P[i], P[i + 1]; c = (a + b) / 2; x = nrm(b - a) * s; zz = V3(0, 0, 1); up = nrm(np.cross(zz, x)); zz = np.cross(x, up); R = np.eye(4); R[:3, 0], R[:3, 1], R[:3, 2] = x, up, zz; h = np.linalg.norm(b - a) * .78; z.tama(c + V3(0, 0, -6 * t0), (h * 1.9, 3.6 * (1 - t0) + 1.2, w((t0 + t1) / 2)), 'se', g, 5.0 * (1 - t0) + 2.2, rot=R, ha=s, tt=(t0 + t1) / 2, hw=w((t0 + t1) / 2), inv=iv)
            z.tuna([(s * 9.5, 1.0, 30), (s * 11.5, .5, 39), (s * 9.5, -3.5, 46)], [4.2, 3.6, 2.2], 'hire', z.g(), 2, hira=1.8, n=(1, 0, .2)); z.tama((s * 13.6, 1.6, 27), (2.2, 2.4, 2.6), 'mem', 0, 0, mgi=s)
        z.tama((0, -3.2, 32), (8.5, 2.6, 3.0), 'kutim'); z.tuna([(0, .6, -42), (3 * o, 1.5, -66), (-2 * o, 3.0 + o, -92), (5 * o, 5.0, -116)], [2.0, 1.3, .9, .35], 'se', z.g(), 1)
        z.nuno((0, 5.5, -30), 1, 5, 6, 'se', t=.8, n=1, fuka=0, rot=Ry(90) @ Rx(10))
    def se(N):
        u = N.ud; up = ss(-.10, .16, N.n[:, 1] * .9 + .12 * N.n[:, 2]); N.v += .10 * (fbm(N.w * .05, 4) - .5)
        if 'inv' in u: q = N.w @ u['inv'][:3, :3].T + u['inv'][:3, 3]
        else: kasa(N, .3 * (N.n[:, 1] > .4), '#4a86d8'); return
        x, zz = np.abs(q[:, 0]), q[:, 2]; N.v -= .07; kasa(N, .40 * ss(.60, .97, N.n @ nrm((-.35, .85, .3))) * up, '#3a70c8'); kasa(N, .50 * ss(-4, -40, zz + x * .2) * up, '#101c50')
        k = np.zeros(len(x)); r = np.hypot(x / 1.0, (zz - 9) / 1.15); line = lambda d, w: 1 - ss(w * .55, w, np.abs(d))
        if u.get('do') or u.get('tt', 1) < .2:
            k = np.maximum(k, line(r - 14.0, 1.05)); k = np.maximum(k, line(r - 11.2, .6) * .8); k = np.maximum(k, line(np.hypot(x - 4.6, zz - 9) - 3.9, .8)); k = np.maximum(k, line(np.hypot(x, zz - 9) - 2.0, .8)); k = np.maximum(k, line(x - 4.5, .75) * (zz < -8) * (zz > -34) * .9)
        c = zz + 20 * np.clip((x - 8) / 78, 0, 1) ** 1.5 + 6 * np.clip((x - 8) / 78, 0, 1); w_ = 27 * (1 - np.clip((x - 8) / 78, 0, .98)) ** .80 + 2.2; cz = (c - 6) / w_
        k = np.maximum(k, line((cz - .50) * w_, 1.0) * (x > 15) * (x < 78)); k = np.maximum(k, line((cz - .12) * w_, .8) * (x > 16) * (x < 62) * (np.mod(x, 9) < 6.5)); k = k * up
        kasa(N, 1 - up, '#d8e6f6'); kasa(N, .45 * hikaru * np.clip(k * 1.8, 0, 1), '#3aa0e8'); kasa(N, hikaru * k, '#9cf4ff'); N.em = (k * hikaru > .6).astype(float)
    def sen(z): return None
    return dict(se=(iro('#1b367c', .66, 1), se), hire=(iro('#1c2f74', .6, 1), None), mem=(iro('#0c1030'), lambda N: kasa(N, 1. * (N.n @ nrm((-.3, .7, .65)) > .86), '#ffffff')), kutim=(iro('#8aa0c8', .6, 1), None))
def _hikari(c, m, big): return c
PT = {'tobu': [dict(ha=math.sin(i * PI / 4), ha2=math.sin(i * PI / 4 - .7), o=math.sin(i * PI / 4 + 1), mae=-2 + 3 * math.cos(i * PI / 4)) for i in range(8)]}
TW = dict(yaw=52, pit=26, W=236, H=196, ax=110, ay=152, ss_=5)
TEKI.update(mnt=(manta, PT, TW, 40, ['#8ff0ff']))
if __name__ == '__main__':
    import kage3, time, sys, teki3
    k = sys.argv[1]; na = sys.argv[2].split(',') if len(sys.argv) > 2 and sys.argv[2] != '-' else None; o = teki3.toru(k, na); L = [(c, m) for v in o.values() for c, m, b in v]; big = list(o.values())[0][0][2]; W = TEKI[k]
    R = miru.sime(L, W[3], W[4], k=.5); miru.narabe(R, W[2]['ax'], W[2]['ay'], sc=int(sys.argv[3]) if len(sys.argv) > 3 else 2, kazu=int(sys.argv[4]) if len(sys.argv) > 4 else 7, bg=(60, 58, 84, 255), out=_H + f_H + '/tmp/{k}.png'); Image.fromarray(np.clip(big, 0, 255).astype(np.uint8)).save(_H + f_H + '/tmp/{k}b.png')

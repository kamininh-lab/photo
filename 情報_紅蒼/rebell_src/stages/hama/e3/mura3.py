# -*- coding: utf-8 -*-
"""吹上の町の人たち。1 人 = 体つき B と、姿の表 P（名 → こまの並び）と、組み立て f"""
import os as _o; _R = _o.path.normpath(_o.path.dirname(_o.path.abspath(__file__)) + '/../../..'); _H = _R + '/stages/hama'      # rebell_src と、ここ（元の絵 e/src/・字体 e/ji/・途中の物 tmp/ は、手元だけ）
from hone import *
from kamae import *
import miru
at_ = lambda h: np.diag([h.at] * 3 + [1])
def karada(h, mat, R, a=-5.2, b=None, sz=.78, g=0, k=1.0, **ud):
    """胴。a〜b（胸の中での高さ）、R = 半径（下から上）"""
    z = h.z
    with z.oku(h.mune): g = g or z.g(); z.mawasi((0, a, 0), (0, h.dou - 1.2 if b is None else b, .2), R, mat, g, k, sz=sz, **ud); return g
def kataP(h, mat, r=(6.0, 2.2, 3.9), g=0, k=1.4):
    with h.z.oku(h.mune): h.z.tama((0, h.dou - 1.7, -.2), (h.kata + r[0] - 6.0, r[1], r[2]), mat, g, k)
def me_to(**k): K = dict(me='#3a2c48', me2='#7a6690', h=1.75, w=1.1, mx=3.4, my=-1.5, mayu=(1.35, .1, .5), mayuC='#3a2a34', kuti=('sen', 1.2, .08), hoo=.35); K.update(k); return K
def hikari_(a=.26, m=.84): return lambda N: N.v.__iadd__(a * ss(m, .97, N.n @ nrm((-.35, .62, .75))))
def men(f=.15, s=0, k=.26, t=0, u=0): 
    def g(N): N.v += f * shiwa(N.w * k, s) + t
    return g
def simaP(N, d, w, c, ax=1, ph=0, a=1): kasa(N, a * (np.mod(N.p[:, ax] + ph, d) < w), c)

def tebukuro(h, te): 
    for i, n in enumerate('LR'):
        if te[i]: te_(h, n, te[i], r=h.tr)

# ======== 漁師（68） ========
B8 = dict(asi=29, dou=18.5, kata=6.9, kosi=3.0, ude=(10, 9.4), kubi=2.6, atama=.97)
def g8(z, po, kao=None, te=('nigi', 'nigi'), nawa='', tomo=0):
    h = Hone(z, **B8, **po); h.tr = 1.0; kao = kao or {}
    g = karada(h, 'kappa', [6.3, 6.0, 5.9, 6.1, 5.9, 4.0], b=14)
    for n in 'LR': asi_(h, n, 'kappa', (3.7, 3.2, 3.1), g=g, k=.9, made=.34); kutu(h, n, 'gomu', r=2.4, L=4.8, tate=2.0, nagasa=.68, tutu=3.05)
    with z.oku(h.mune):
        g = z.g(); z.mawasi((0, -4.6, -.3), (0, 18.6, -.1), [7.5, 6.9, 6.7, 7.2, 7.3, 4.2], 'hanten', g, .9, sz=.80, hida=5, h0=.07, usu=.5); z.ita((0, 0, 7), [(-2.5, 20), (2.5, 20), (3.0, 9), (4.4, -8), (-4.4, -8), (-3.0, 9)], 7, 'hanten', g=g, op=1)
        z.tama((0, 17.0, -.3), (6.4, 2.3, 4.1), 'hanten', g, 1.4); z.ita((0, 0, 7), [(-2.1, 14), (2.1, 14), (2.1, 24), (-2.1, 24)], 7.2, 'hanten', g=g, op=1)
        for s in (-1, 1): z.tuna([(s * 2.6, 18.9, -1.6), (s * 2.7, 17.6, 2.8), (s * 3.1, 10, 5.9), (s * 4.3, -4.5, 6.0)], .75, 'eri', hira=1.5)
        for s in (-1, 1): z.tuna([(s * 2.0, 18.6, 1.5), (s * 2.1, 13.0, 5.2)], .5, 'himo'); z.tama((s * 2.1, 12.6, 5.6), .62, 'kane')
        if nawa != 'nasi': z.wa((-.3, 7.2, .1), 9.6, .85, 'nawa', sz=.86, rot=Rz(56)); z.wa((.4, 6.6, .3), 10.1, .85, 'nawa', sz=.86, rot=Rz(51) @ Rx(4))
    for i, n in enumerate('LR'): sode(h, n, 'hanten', (3.15, 2.9, 3.0), nagasa=.62, hr=1.75); d = nrm(h.W[n] - h.E[n]); z.bou(h.E[n] + d * 1.4, h.E[n] + d * 2.9, 3.15, 3.15, 'eri')
    tebukuro(h, te); atama_(h, 2.9, ago=1.04)
    with z.oku(h.atama, at_(h)):
        g = z.g(); z.tama((0, 1.7, -.7), (8.0, 7.4, 8.0), 'kami', g, .8); z.hako((0, -3.2, 8.4), (9, 7.6, 6.6), 'kami', g=g, op=1); z.hako((0, -9.9, 0), (12, 6, 12), 'kami', g=g, op=1)
        for s in (-1, 1): z.bou((s * 7.2, 1.0, 1.8), (s * 6.7, -4.6, 2.4), 1.3, .9, 'kami', g, .6)
        g = z.g(); z.tama((0, -7.2, 4.4), (4.3, 2.9, 3.5), 'hige', g, 1.0)
        for s in (-1, 1): z.tama((s * 4.9, -5.2, 2.6), (1.5, 3.2, 2.6), 'hige', g, 1.0)
        z.tama((0, -9.4, 5.2), (2.4, 1.9, 2.0), 'hige', g, .9); z.tuna([(-3.1, -5.2, 6.9), (-1.2, -4.7, 7.9), (0, -4.5, 8.0), (1.2, -4.7, 7.9), (3.1, -5.2, 6.9)], [.35, .8, .7, .8, .35], 'hige', g, .4)
        z.wa((0, 3.5, -.1), 7.75, 1.25, 'maki', rot=Rx(-6)); z.tama((6.0, 4.3, 5.6), (1.5, 1.25, 1.3), 'maki'); z.tuna([(6.3, 4.8, 5.8), (7.4, 6.8, 6.2), (9.0, 7.6, 6.0)], [.8, .75, .4], 'maki', hira=.5); z.tuna([(6.4, 4.2, 6.0), (8.2, 3.9, 6.6), (9.6, 2.6, 6.2)], [.8, .75, .4], 'maki', hira=.5)
    if nawa == 'taba':
        a, b = h.W['L'], h.W['R']; m = (a + b) / 2
        for i in range(3): z.tuna([b + V3(0, .6 - i * .5, 1.4), b + V3(1, -5 - i, 3), m + V3(.5, -9 - i * 1.3, 3.4), a + V3(-1, -5 - i, 3), a + V3(0, .6 - i * .5, 1.4)], .72, 'nawa')
        z.tuna([a + V3(0, .5, 1.5), a + V3(2.5, 1.5, 2.2), a + V3(3.0, -4, 2.5), a + V3(2, -11, 2)], .72, 'nawa')
    if tomo: akari_te(h, 'L', tomo)
    K = me_to(me='#3a3350', me2='#6a6284', h=1.25, w=1.0, my=-1.3, mayu=(1.05, .25, .62), mayuC='#e6e8f0', kuti=('sen', 0, 0), hoo=.25, tosi=1, ake=.92); K.update(kao)
    def hanten(N): N.v += .15 * shiwa(N.w * .26, 9) - .02; kasa(N, .62 * ((np.abs(np.mod(N.p[:, 1], 3.4) - 1.7) < .42) & (np.abs(np.mod(N.p[:, 0] * 1.1 + N.p[:, 2] * .8 + 1.7 * (np.floor(N.p[:, 1] / 3.4) % 2), 3.4) - 1.7) < .62)), '#8ea6e0')
    def maki(N): a = np.arctan2(N.p[:, 0], N.p[:, 2]); N.v += .22 * np.sin(a * 13 + N.p[:, 1] * 2.2); kasa(N, .95 * (np.sin(a * 7 + N.p[:, 1] * 1.2 + .6) > .45), '#3a66c8')
    return dict(hada=(HADA['hiyake'], kao_(**K)), hada2=(HADA['hiyake'], None), kappa=(iro('#cf922a', .64, 1), seq(men(.12, 4, t=-.04), hikari_(.24))), gomu=(iro('#3d4668', .6, .9), hikari_(.30, .80)), kutu2=(iro('#8a5a3a'), None), hanten=(iro('#3a4a92', .62, .8), hanten), eri=(iro('#232a5c', .5, .8), None), himo=(iro('#a06a20'), None), kane=(iro('#d8c48a', .6, 1), None), kami=(iro('#7c8298', .6, 1), kami_), hige=(iro('#d2d6e2', .5, 1), lambda N: N.v.__iadd__(.26 * (mura(N.w * np.array([1.5, .45, 1.5]), 4) - .5))), maki=(iro('#eae6dc', .5, 1), maki), nawa=(iro('#b8925a', .62, .9), lambda N: N.v.__iadd__(.26 * np.sin((N.w[:, 0] - N.w[:, 1]) * 3.2 + N.n[:, 2] * 2))), **AKARI)
def _toji(i): s = math.sin(i / 4 * 2 * PI); return dict(L=(-.02, -.60 + .05 * s, .62), R=(-.08, -.66 - .05 * s, .56))
P8 = {'idle': [dict(po=tatu(B8, i, **_toji(i), zen=9, kao=(-4, 13, 0), eL=(1, .1, -.3), eR=(-1, .1, -.3)), nawa='taba') for i in range(4)],
      'hanasu': [dict(po=tatu(B8, 0, L=(.15, -.42, .72), R=(.18, -.9, .18), kao=(4, 0, 2), zen=3), te=('hira', 'nigi')), dict(po=tatu(B8, 1, L=(.28, -.50, .62), R=(.18, -.9, .18), kao=(2, 4, -2), zen=4), te=('hira', 'nigi'))],
      'yubi': [dict(po=tatu(B8, 0, L=(.25, .02, .97), R=(.2, -.88, .1), kao=(22, -4, 0)), te=('yubi', 'nigi'))], 'utumuku': [dict(po=tatu(B8, 0, L=(.12, -.95, .1), R=(.12, -.95, .1), zen=10, kao=(-2, 24, 0)), kao=dict(ake=.2), te=('tare', 'tare'))],
      'odoroku': [dict(po=tatu(B8, 0, L=(.42, -.12, .55), R=(.5, -.25, .45), zen=-6, kao=(6, -8, 0), y=-.2), te=('hira', 'hira'), kao=dict(ake=1.35, mayu=(1.9, -.2, .62)))], 'aruku': [dict(po=aruku(B8, i), yaw=58) for i in range(6)],
      'tomosu': [dict(po=tatu(B8, i * 2, L=(.18, .10 + .02 * i, .80), R=(.18, -.9, .12), kao=(8, -10, 0), zen=-2), te=('nigi', 'nigi'), tomo=1 + i) for i in range(2)]}

# ======== 手に持つ、小さな灯り ========
def akari_te(h, n, tomo=1, kusari=3.0):
    z = h.z; W = h.W[n] + V3(0, -1.2, 1.0); c = W + V3(0, -kusari - 3.6, 0)
    with z.oku(np.linalg.inv(z.T) @ Tr(*ten(z.T, c)) @ Ry(20)):
        z.tuna([(-2.0, 2.9, 0), (-1.3, kusari + 2.8, 0), (0, kusari + 3.6, 0), (1.3, kusari + 2.8, 0), (2.0, 2.9, 0)], .32, 'dou'); z.mawasi((0, 2.6, 0), (0, 4.4, 0), [2.9, 2.5, 1.0], 'dou', 0, 0, ore=1); z.mawasi((0, -3.6, 0), (0, -2.5, 0), [3.0, 3.0, 2.6], 'dou', 0, 0, ore=1); z.mawasi((0, -2.5, 0), (0, 2.7, 0), [2.1, 2.5, 2.1], 'hi' if tomo else 'garasu', 0, 0)
        for a in range(4): z.bou((2.5 * math.cos(a * PI / 2 + .8), -2.6, 2.5 * math.sin(a * PI / 2 + .8)), (2.3 * math.cos(a * PI / 2 + .8), 2.7, 2.3 * math.sin(a * PI / 2 + .8)), .24, .24, 'dou')
def hi_(N): d = np.hypot(N.p[:, 0], N.p[:, 1] - 2.2); N.em = np.ones(len(N.v)); N.rgb = np.concatenate([np.where((d < 1.15)[:, None], hx('#fffbe6'), np.where((d < 1.9)[:, None], hx('#ffe08a'), hx('#ffb648'))), np.ones((len(N.v), 1))], 1)
AKARI = dict(dou=(iro('#a87a3c', .66, 1), hikari_(.3)), garasu=(iro('#5a6a80', .5, 1), hikari_(.4, .7)), hi=(iro('#ffd070'), hi_))

# ======== 魚屋のおばあさん（75） ========
B1 = dict(asi=21.5, dou=15.5, kata=5.5, kosi=3.0, ude=(8.2, 8.0), kubi=1.5, atama=.97)
def g1(z, po, kao=None, te=('nigi', 'nigi'), motu='', tomo=0):
    h = Hone(z, **B1, **po); h.tr = .92; kao = kao or {}
    for n in 'LR':
        g = z.g(); z.bou(h.M[n], h.K[n], 4.0, 3.9, 'monpe', g, 1.2); z.bou(h.K[n], h.K[n] + (h.A[n] - h.K[n]) * .74, 3.9, 2.6, 'monpe', g, 1.2); z.bou(h.K[n] + (h.A[n] - h.K[n]) * .70, h.K[n] + (h.A[n] - h.K[n]) * .82, 2.6, 2.6, 'obi', 0); z.bou(h.K[n] + (h.A[n] - h.K[n]) * .8, h.A[n], 2.0, 1.9, 'tabi', 0)
        yaw = h.po['a' + n][3] * (1 if n == 'L' else -1); pit = h.po['a' + n][4]
        with z.oku(np.linalg.inv(z.T) @ z.T @ Tr(*h.A[n]), Ry(yaw), Rx(pit)): g = z.g(); z.tama((0, -.7, .1), (1.8, 1.5, 2.0), 'tabi', g, .8); z.tama((0, -1.2, 2.3), (1.8, 1.2, 2.9), 'tabi', g, .8); z.hako((0, -2.2, 1.7), (2.1, .48, 4.0), 'zori', .4, 0); z.tuna([(-1.7, -1.7, .9), (0, -.1, 3.2), (1.7, -1.7, .9)], .42, 'hanao')
    with z.oku(h.koshi):      # 割烹着のすそ
        sw = h.po.get('suwa'); g = z.g(); z.mawasi((0, -3.4 if sw else -12.0, .8), (0, 4, .2), [7.2, 7.0, 6.6, 6.3, 6.0, 5.8] if sw else [8.8, 8.3, 7.7, 7.0, 6.3, 5.8], 'kappo', g, 1.2, sz=.86, hida=7, h0=.08, h1=.01, ph=.6)
        if not sw: z.hako((2.9, -2.8, 6.1), (2.1, 2.2, .5), 'kappo2', .3, 0, 0, rot=Ry(18)); z.tuna([(1.2, -.8, 6.7), (2.3, .1, 7.0), (3.6, -2.0, 6.9), (4.2, -.1, 6.0)], .55, 'nunokire')
    with z.oku(h.mune): z.mawasi((0, -2, 0), (0, 14.4, .3), [6.0, 6.1, 6.4, 6.5, 6.0, 3.6], 'kappo', g, 1.6, sz=.84, hida=9, h1=.035); z.tama((0, 13.4, -.2), (5.6, 2.2, 4.0), 'kappo', g, 1.4); z.wa((0, 1.4, .1), 5.55, .55, 'himo', sz=.86); z.hako((0, 15.0, 2.9), (1.7, 1.4, 1.3), 'hada2', .8, 0, 0, rot=Rx(-18)); z.tuna([(-3.0, 15.8, 1.4), (-2.6, 13.4, 4.4), (.2, 11.9, 5.3)], .75, 'obi', hira=1.3); z.tuna([(3.0, 15.8, 1.4), (2.6, 13.4, 4.4), (-.2, 11.9, 5.3)], .75, 'obi', hira=1.3); z.tuna([(-1.5, 2.1, -5.4), (-4.0, 3.6, -6.4), (-2.8, .6, -6.0)], .7, 'himo', hira=1.6); z.tuna([(1.5, 2.1, -5.4), (4.0, 3.6, -6.4), (2.8, .6, -6.0)], .7, 'himo', hira=1.6)
    for n in 'LR': sode(h, n, 'kappo', (3.0, 3.3, 2.9), nagasa=.88, hr=1.5); d = nrm(h.W[n] - h.E[n]); q = h.E[n] + (h.W[n] - h.E[n]) * .78; z.bou(q, q + d * .9, 2.35, 2.2, 'himo')
    tebukuro(h, te); atama_(h, 2.5, ago=1.05, futo=1.02)
    with z.oku(h.atama, at_(h)):
        g = z.g(); z.tama((0, 1.4, -.6), (8.0, 7.2, 8.0), 'kami', g, .8); z.hako((0, -2.6, 8.6), (9, 6.7, 6.4), 'kami', g=g, op=1); z.hako((0, -10.2, 0), (12, 6, 12), 'kami', g=g, op=1); z.tama((0, 6.0, 5.2), (3.2, 2.2, 2.8), 'kami', g, 1.0)
        for s in (-1, 1): z.tuna([(s * 1.4, 7.4, 5.6), (s * 5.2, 5.6, 5.4), (s * 7.5, .6, 2.8)], [1.5, 1.7, .9], 'kami', g, .8)
        g = z.g(); z.tama((0, 2.6, -1.2), (8.7, 7.4, 8.4), 'kaburi', g, 1.0); z.hako((0, 0, 10.4), (12, 12, 6.0), 'kaburi', g=g, op=1, rot=Rx(-24)); z.hako((0, -8.2, 0), (12, 6, 12), 'kaburi', g=g, op=1, rot=Rx(14)); z.tama((0, -1.6, -8.4), (1.6, 1.5, 1.3), 'kaburi'); z.tuna([(-.6, -1.8, -8.6), (-2.2, -4.4, -9.6), (-2.6, -7.2, -9.0)], [1.0, 1.3, .7], 'kaburi', hira=.5); z.tuna([(.6, -1.8, -8.6), (1.9, -4.0, -9.9), (1.6, -6.6, -9.8)], [1.0, 1.3, .7], 'kaburi', hira=.5)
    if motu == 'nigiri':
        m = (h.W['L'] + h.W['R']) / 2 + V3(0, 1.0, 2.0); z.tama(m, (3.6, 1.1, 2.8), 'take'); z.ita(m + V3(-1.5, 2.3, .2), [(-1.9, -1.5), (1.9, -1.5), (0, 1.9)], 1.1, 'kome', maru=.6); z.hako(m + V3(-1.5, 1.4, .2), (.9, .75, 1.35), 'nori', .2); z.ita(m + V3(1.7, 2.2, -.3), [(-1.8, -1.4), (1.8, -1.4), (0, 1.8)], 1.1, 'kome', maru=.6); z.hako(m + V3(1.7, 1.4, -.3), (.9, .75, 1.35), 'nori', .2)
    if tomo: akari_te(h, 'L', tomo)
    K = me_to(me='#3a2c3c', me2='#6a5468', h=1.25, w=1.05, mx=3.3, my=-1.6, mayu=(1.25, -.35, .42), mayuC='#9a92a0', kuti=('sen', 1.5, .10), hoo=.6, tosi=.9, ake=.72); K.update(kao)
    def monpe(N): N.v += .13 * shiwa(N.w * .24, 2); q = N.p; a = np.mod(q[:, 1] * 1.0, 3.2) - 1.6; b = np.mod(np.arctan2(q[:, 0], q[:, 2]) * 3.4 + 1.6 * (np.floor(q[:, 1] / 3.2) % 2), 3.2) - 1.6; kasa(N, .8 * (((np.abs(a) < .36) & (np.abs(b) < .9)) | ((np.abs(b) < .34) & (np.abs(a) < .85))), '#b9c8ee')
    def kappo(N): N.v += .13 * shiwa(N.w * np.array([.34, .16, .34]), 6) + .05
    def kaburi(N): N.v += .12 * shiwa(N.w * .25, 3) + .04; kasa(N, .9 * (np.abs(np.mod(N.p[:, 1] + .9 * np.sin(N.p[:, 0] * 1.3 + N.p[:, 2] * .6), 3.1) - 1.5) < .46), '#4a78c0')
    return dict(hada=(HADA['futu'], kao_(**K)), hada2=(HADA['futu'], None), monpe=(iro('#33437e', .62, .9), monpe), obi=(iro('#7a3a5c', .6, .9), None), tabi=(iro('#e4e2ea', .5, 1), None), zori=(iro('#9a7444', .6, .9), None), hanao=(iro('#c8424c', .6, 1), None), kappo=(iro('#e9e6ee', .44, 1, cool=.9), kappo), kappo2=(iro('#dcd8e6', .44, 1, cool=.9), None), himo=(iro('#cfcbe0', .48, 1), None), nunokire=(iro('#e08a9a', .5, 1), None), kami=(iro('#a9a7b6', .55, 1), kami_), kaburi=(iro('#dfe8f2', .48, 1), kaburi), take=(iro('#6a8a4a', .6, 1), None), kome=(iro('#f6f4f0', .4, 1), None), nori=(iro('#1e2c30', .5, .8), None), **AKARI)
_os = dict(R=(.52, .06, .62), eR=(-1, -.7, -.1))
P1 = {'idle': [dict(po=tatu(B1, i, L=(-.12, -.70, .52), **_os, zen=17, sori=-4, kao=(2, 2, 2 * math.sin(i * PI / 2)), yoko=-3), te=('nigi', 'hira')) for i in range(4)],
      'hanasu': [dict(po=tatu(B1, 0, L=(.05, -.25, .68), R=(-.1, -.72, .5), zen=14, sori=-5, kao=(6, 0, 4)), te=('hira', 'nigi'), kao=dict(kuti=('a', 1.3, .9))), dict(po=tatu(B1, 2, L=(.12, -.36, .66), R=(-.1, -.72, .5), zen=16, sori=-5, kao=(4, 4, -2)), te=('hira', 'nigi'), kao=dict(ake=.15))],
      'nigiri': [dict(po=tatu(B1, 0, L=(-.20, -.46, .74), R=(-.20, -.46, .74), zen=12, sori=-6, kao=(4, -4, 2)), motu='nigiri', kao=dict(ake=.15))], 'osaeru': [dict(po=tatu(B1, i * 2, L=(-.05, -.02, .86), R=(.05, .02, .86), zen=20 + i * 3, sori=-8, kao=(8, 10 - i * 4, 0), aL=(4.5, 0, 6, 8, 0), aR=(-4.5, 0, -7 - i, 10, 8)), te=('hira', 'hira'), yaw=52, kao=dict(ake=.15 if i else .8, mayu=(1.0, .5, .42))) for i in range(2)],
      'utumuku': [dict(po=tatu(B1, 0, L=(-.28, -.72, .48), R=(-.28, -.74, .46), zen=20, sori=2, kao=(0, 16, 0)), kao=dict(ake=.12))], 'odoroku': [dict(po=tatu(B1, 0, L=(.1, -.05, .55), R=(.1, -.12, .5), zen=6, sori=-6, kao=(6, -8, 0), y=0), te=('hira', 'hira'), kao=dict(ake=1.35, h=1.5, mayu=(1.7, -.3, .42), kuti=('o', .9, 1.1)))],
      'aruku': [dict(po=aruku(B1, i, haba=.26, te=.28, mae=18, sori=-4, ageru=.1), yaw=58) for i in range(6)], 'tomosu': [dict(po=tatu(B1, i * 2, L=(.1, .02 + .03 * i, .82), R=(-.1, -.72, .5), zen=12, sori=-8, kao=(6, -10, 0)), tomo=1 + i) for i in range(2)]}

# ======== 数えている子（8） ========
B4 = dict(asi=19.5, dou=13.0, kata=4.4, kosi=2.1, ude=(6.6, 6.2), kubi=1.3, atama=.97)
def g4(z, po, kao=None, te=('nigi', 'nigi'), tomo=0, nooto='L'):
    h = Hone(z, **B4, **po); h.tr = .80; kao = kao or {}
    g = karada(h, 'sima', [4.6, 4.7, 4.9, 5.0, 4.7, 3.0], a=-1, sz=.82); kataP(h, 'sima', (5.9, 1.9, 3.5), g, 1.2)
    with z.oku(h.koshi): g = z.g(); z.mawasi((0, -3.6, 0), (0, 3.6, .1), [5.3, 5.2, 5.1, 5.0, 5.0, 5.0], 'denim', g, 1.0, sz=.84)
    for n in 'LR':
        q = h.M[n] + (h.K[n] - h.M[n]) * .80; z.bou(h.M[n], q, 3.0, 3.15, 'denim', g, 1.2); d = nrm(h.K[n] - h.M[n]); z.bou(q - d * .9, q + d * .1, 3.4, 3.4, 'denim2', 0); g2 = z.g(); z.bou(h.M[n] + (h.K[n] - h.M[n]) * .5, h.K[n], 1.9, 1.75, 'hada2', g2, .6); z.bou(h.K[n], h.A[n], 1.75, 1.35, 'hada2', g2, .6)
        yaw = h.po['a' + n][3] * (1 if n == 'L' else -1); pit = h.po['a' + n][4]
        with z.oku(Tr(*h.A[n]), Ry(yaw), Rx(pit)): g3 = z.g(); z.tama((0, -.9, .2), (1.45, 1.2, 1.7), 'hada2', g3, .6); z.tama((0, -1.4, 2.1), (1.5, .85, 2.2), 'hada2', g3, .6); z.hako((0, -2.3, 1.3), (1.85, .5, 3.4), 'sora', .4, 0); z.wa((0, -1.2, 2.3), 1.5, .5, 'obi', rot=Rx(90)); z.wa((0, -.4, .2), 1.5, .42, 'obi', rot=Rx(24))
    z.hako(h.K['L'] + V3(-.4, -.3, 1.6), (1.2, .5, .5), 'bansou', .25, rot=Rz(20))
    with z.oku(h.mune):
        z.ita((0, 0, 4.35), [(-3.1, 2), (3.1, 2), (2.6, 9), (-2.6, 9)], .45, 'denim', maru=.3); z.hako((0, 5.4, 4.9), (1.6, 1.3, .3), 'denim2', .25)
        for s in (-1, 1): z.tuna([(s * 2.1, 8.6, 4.6), (s * 2.5, 12.4, 3.0), (s * 2.3, 13.0, -1), (s * .6, 6, -4.4)], .62, 'denim2', hira=1.3); z.tama((s * 2.1, 8.5, 5.0), .66, 'botan')
    for n in 'LR': sode(h, n, 'sima', (2.5, 2.5, 2.2), nagasa=.34, hr=1.3)
    tebukuro(h, te)
    if nooto:
        W = h.W[nooto]; d = nrm(W - h.E[nooto])
        with z.oku(Tr(*(W + d * 1.6 + V3(0, .6, 1.2))), Ry(-10 if nooto == 'L' else 10), Rx(-62)): z.hako((0, 0, 0), (2.5, 3.3, .32), 'nooto', .15); z.hako((.2, 0, .5), (2.3, 3.0, .22), 'kami_siro', .1)
    atama_(h, 1.9, ago=1.02, futo=1.03)
    with z.oku(h.atama, at_(h)):
        g = z.g(); z.tama((0, .6, -.5), (8.4, 8.0, 8.3), 'kami', g, .8); z.hako((0, -4.6, 8.8), (5.9, 6.0, 6.6), 'kami', g=g, op=1); z.hako((0, -11.6, 0), (12, 6, 12), 'kami', g=g, op=1)
        for i, (x, y) in enumerate(((-5.2, -.3), (-3.0, .5), (-.6, .2), (1.7, .6), (4.0, .1), (5.9, -.9))): z.tuna([(x * .8, 5.0, 6.0), (x, 2.6, 7.6), (x + .2, y, 7.5 - abs(x) * .16)], [1.3, 1.25, .3], 'kami', g, .7, tane=i)
        for s in (-1, 1): z.tuna([(s * 7.0, 2, 2.2), (s * 7.9, -2.4, 2.6), (s * 6.8, -6.4, 3.0)], [1.5, 1.5, .5], 'kami', g, .8)
        g = z.g(); z.tama((0, 3.9, -.7), (9.1, 6.3, 9.0), 'bousi', g, .8); z.hako((0, -3.6, 0), (12, 6.3, 12), 'bousi', g=g, op=1, rot=Rx(-5)); z.tama((0, 2.9, 8.6), (5.9, .8, 4.6), 'bousi', g, .5, rot=Rx(12)); z.tama((0, 10.1, -.6), (.9, .6, .9), 'bousi'); z.wa((0, 3.1, -.6), 8.95, .55, 'bousi2', rot=Rx(-4))
        for s in (-1, 1): z.tuna([(s * 8.0, 2.4, 1.6), (s * 7.5, -4.6, 2.4), (0, -10.4, 3.6)], .32, 'himo')
    if tomo: akari_te(h, 'L', tomo, 2.4)
    K = me_to(me='#4a2c2a', me2='#a86a4a', h=2.2, w=1.32, mx=3.5, my=-2.0, mayu=(1.0, -.15, .42), mayuC='#4a3430', kuti=('sen', .9, .05), hoo=.75); K.update(kao)
    return dict(hada=(HADA['kodomo'], kao_(**K)), hada2=(HADA['kodomo'], None), sima=(iro('#f4ece0', .46, 1), seq(men(.10, 3, .3), lambda N: simaP(N, 2.9, 1.25, '#58b0c8', 1, .4))), denim=(iro('#4470b4', .62, .9), seq(men(.13, 5, .3), hikari_(.14))), denim2=(iro('#5c8acc', .6, 1), None), botan=(iro('#ffd24a', .5, 1), None), sora=(iro('#3a5a8a', .6, .8), None), obi=(iro('#e0524a', .6, 1), None), bansou=(iro('#f2d8b0', .4, 1), None), nooto=(iro('#3aa07a', .6, 1), None), kami_siro=(iro('#f4f0e2', .4, 1), lambda N: simaP(N, 1.3, .34, '#8a9ac0', 1, 0, .8)), kami=(iro('#3e3444', .6, 1.1), kami_), bousi=(iro('#f6c52e', .6, 1, cool=.25), seq(men(.08, 2, .2), hikari_(.14))), bousi2=(iro('#2f4a80', .6, .8), None), himo=(iro('#e8e4da', .5, 1), None), **AKARI)
_kz = [('yubi', (.10, .02, .62)), ('hira', (.14, .08, .60)), ('yubi', (.10, .00, .64)), ('nigi', (.08, -.06, .60))]
P4 = {'idle': [dict(po=tatu(B4, i, L=(-.10, -.55, .62), R=_kz[i][1], zen=2, kao=(-4 + 2 * (i % 2), 4 - 5 * (i % 2), 0)), te=('nigi', _kz[i][0]), kao=dict(ake=.12 if i == 3 else 1)) for i in range(4)],
      'hanasu': [dict(po=tatu(B4, 0, L=(-.05, -.55, .6), R=(.22, -.30, .62), zen=-2, kao=(4, -6, 4)), te=('nigi', 'hira'), kao=dict(kuti=('a', 1.3, 1.0))), dict(po=tatu(B4, 2, L=(-.05, -.55, .6), R=(.2, -.5, .5), zen=2, kao=(4, -2, -3)), te=('nigi', 'nigi'))],
      'si': [dict(po=tatu(B4, 0, L=(-.05, -.55, .6), R=(-.30, .36, .66), zen=5, kao=(6, -2, 3), eR=(-1, -.8, 0)), te=('nigi', 'yubi'), kao=dict(mayu=(.9, .4, .42), kuti=('o', .5, .55)))], 'odoroku': [dict(po=tatu(B4, 0, L=(.35, -.1, .5), R=(.35, -.1, .5), zen=-8, kao=(4, -10, 0), y=.6), te=('hira', 'hira'), kao=dict(ake=1.2, kuti=('o', 1.1, 1.3)))],
      'yorokobu': [dict(po=tatu(B4, 0, L=(.42, .72, .2), R=(.42, .72, .2), zen=-6, kao=(4, -14, 0), y=[-1.6, 2.6][i], aL=(3.2, [0, 3.2][i], 1, 16, [0, 26][i]), aR=(-3.2, [0, 2.6][i], -2, 16, [0, 30][i])), te=('hira', 'hira'), nooto='', kao=dict(ake=.1, kuti=('a', 1.7, 1.5))) for i in range(2)],
      'shagamu': [dict(po=dict(y=-12.2, zz=-2.5, zen=26, kao=(4 * i, -14, 0), aL=(3.6, 0, 1.5, 22, 0), aR=(-3.6, 0, .5, 22, 0), kL=(.5, 0, 1), kR=(-.5, 0, 1), tL=teP(B4, 'L', -.05, -.50, .62), tR=teP(B4, 'R', -.05, -.50, .62)), nooto='', kao=dict(kuti=('o', .6, .6) if i else ('sen', .9, .05))) for i in range(2)],
      'utumuku': [dict(po=tatu(B4, 0, L=(-.05, -.66, .5), R=(.05, -.8, .3), zen=8, kao=(0, 20, 0)), kao=dict(ake=.5, mayu=(1.0, -.5, .42)))], 'hasiru': [dict(po=aruku(B4, i, haba=.52, te=.55, hazumu=1.6, mae=14, ageru=.34), yaw=58, nooto='', kao=dict(kuti=('a', 1.1, .8))) for i in range(6)],
      'tomosu': [dict(po=tatu(B4, i * 2, L=(.34, .24 + .04 * i, .74), R=(.1, -.85, .2), zen=-4, kao=(0, -12, 0)), te=('nigi', 'nigi'), nooto='', tomo=1 + i) for i in range(2)]}

# ======== 町の書記（25） ========
B6 = dict(asi=30, dou=18.0, kata=5.9, kosi=2.5, ude=(9.8, 9.2), kubi=2.9, atama=.95)
def g6(z, po, kao=None, te=('hira', 'nigi'), hon='hiraku', tomo=0):
    h = Hone(z, **B6, **po); h.tr = .92; kao = kao or {}
    g = z.g()
    for n in 'LR': asi_(h, n, 'zubon', (3.3, 2.6, 2.15), g=g, k=.9); kutu(h, n, 'kutu', r=1.9, L=4.6, tate=1.5)
    with z.oku(h.koshi): z.mawasi((0, -2.5, 0), (0, 3, .1), [5.0, 5.2, 5.3, 5.2, 5.0, 4.9], 'zubon', g, 1.2, sz=.80)
    g = karada(h, 'besuto', [5.6, 5.3, 5.2, 5.9, 6.0, 3.9], a=-1.8, sz=.78)
    with z.oku(h.mune):
        z.ita((0, 15.2, 4.6), [(-2.6, 3.4), (2.6, 3.4), (0, -4.6)], 1.2, 'syatu', rot=Rx(-14)); z.ita((0, 11.9, 5.3), [(-.75, 3.6), (.75, 3.6), (1.0, -1.0), (0, -2.4), (-1.0, -1.0)], .5, 'tai', rot=Rx(-10), maru=.2); z.tama((0, 16.0, 4.5), .85, 'tai')
        for s in (-1, 1): z.tuna([(s * 2.5, 18.6, -1.0), (s * 2.6, 17.6, 2.4), (s * .9, 15.9, 4.6)], .95, 'syatu', hira=1.3)
        for y in (2.0, 5.0, 8.0): z.tama((.1, y, 4.75 + y * .02), .48, 'kin')
    for n in 'LR':
        sode(h, n, 'syatu', (2.5, 2.35, 2.2), nagasa=.62, hr=1.45); d = h.W[n] - h.E[n]; z.bou(h.E[n] - d * .10, h.W[n] - d * .06, 2.55, 2.05, 'ude', 0); z.bou(h.W[n] - d * .10, h.W[n], 2.25, 2.2, 'ude2', 0)
    a, b = h.S['L'], h.E['L']; z.bou(a + (b - a) * .42, a + (b - a) * .78, 2.95, 2.9, 'wansyo', 0); z.tama(a + (b - a) * .6 + V3(1.2, .2, 2.5), (1.15, 1.25, .8), 'kin')
    tebukuro(h, te); atama_(h, 2.1, ago=.94)
    with z.oku(h.atama, at_(h)):
        g = z.g(); z.tama((0, 1.3, -.9), (8.0, 7.6, 7.9), 'kami', g, .8); z.hako((.6, -4.0, 8.6), (6.5, 6.6, 6.8), 'kami', g=g, op=1); z.hako((0, -12.6, 0), (12, 6, 12), 'kami', g=g, op=1)
        for i, (x0, x1, y) in enumerate(((3.0, 6.8, -.2), (2.4, 4.6, 1.2), (1.6, 1.4, 1.5), (.8, -2.0, .8), (.4, -4.8, -.4), (1.0, -6.8, -2.2))): z.tuna([(x0, 8.0, 3.6), ((x0 + x1) * .55, 5.6, 7.3), (x1, y, 7.0 - abs(x1) * .22)], [1.5, 1.5, .35], 'kami', g, .8, tane=i)
        for s in (-1, 1): z.tuna([(s * 7.2, 2, 1.2), (s * 7.7, -2.6, 1.6), (s * 6.4, -7.2, 1.2)], [1.7, 1.7, .6], 'kami', g, .8)
        z.tuna([(0, 9.0, -1), (-.8, 10.6, -.6), (-2.2, 10.6, .4)], [.6, .45, .2], 'kami')
        for s in (-1, 1): z.wa((s * 3.4, -1.7, 7.5), 2.35, .34, 'megane', rot=Rx(90) @ Rz(-s * 8)); z.bou((s * 5.6, -1.4, 6.9), (s * 7.5, -1.0, 0), .28, .28, 'megane')
        z.bou((-1.1, -1.5, 8.2), (1.1, -1.5, 8.2), .28, .28, 'megane')
    hm = np.linalg.inv(z.T) @ z.T
    if hon == 'hiraku':
        W = h.W['L']; c = W + V3(-2.6, 1.5, 2.2)
        with z.oku(Tr(*c), Ry(-6), Rx(-52)):
            for s in (-1, 1):
                with z.oku(Ry(-s * 13)): z.hako((s * 3.4, 0, 0), (3.5, 4.5, .36), 'hon', .15); z.hako((s * 3.2, 0, .75), (3.0, 4.1, .55), 'kami_siro', .2)
            z.tuna([(.3, 4, .9), (.5, -3, 1.3), (1.2, -6.2, .6)], .35, 'wansyo')
        R = h.W['R']; d = nrm(h.W['R'] - h.E['R']); z.bou(R + d * 1.6 + V3(.3, 1.9, .8), R + d * 2.8 + V3(.6, -1.8, 1.2), .42, .34, 'pen'); z.bou(R + d * 1.6 + V3(.3, 1.9, .8), R + d * 1.2 + V3(.1, 3.4, .5), .42, .3, 'kin')
    elif hon == 'daku': m = (h.W['L'] + h.W['R']) / 2; z.hako(m + V3(0, 1.6, .4), (3.7, 4.7, 1.3), 'hon', .3, rot=Rz(8)); z.hako(m + V3(3.1, 1.9, .4), (.9, 4.3, .95), 'kami_siro', .2, rot=Rz(8)); z.hako(m + V3(-.5, 2.2, 1.5), (1.6, 1.0, .5), 'kin', .2, rot=Rz(8))
    elif hon == 'waki': W = h.E['L'] * .45 + h.W['L'] * .55; z.hako(W + V3(-2.2, -.6, .8), (1.3, 3.6, 4.9), 'hon', .3, rot=Rx(14)); z.hako(W + V3(-2.2, -1.2, 1.2), (.95, 3.4, 4.9), 'kami_siro', .2, rot=Rx(14))
    if tomo: akari_te(h, 'L', tomo)
    K = me_to(me='#33424e', me2='#6c8a94', h=1.7, w=1.1, mx=3.4, my=-1.7, mayu=(1.55, .25, .42), mayuC='#3a2a26', kuti=('sen', 1.0, .0), hoo=.25); K.update(kao); kk = kao_(**K)
    def kao6(N):
        kk(N); o = N.ud.get('of')
        if o is None or o[1] < -40: return
        q = N.p / N.ud.get('at', 1) + o
        for s in (-1, 1): X = q[:, 0] - s * 3.4; Y = q[:, 1] + 1.7; kasa(N, .45 * ((np.hypot(X, Y) < 2.1) & (np.abs(X + Y * .8 - 1.5) < .45) & (q[:, 2] > 1)), '#ffffff')
    return dict(hada=(HADA['siro'], kao6), hada2=(HADA['siro'], None), zubon=(iro('#4a4a62', .6, .8), seq(men(.13, 5), hikari_(.10))), kutu=(iro('#7a4a34', .6, 1), hikari_(.34, .78)), kutu2=(iro('#2c2430', .5, .7), None), besuto=(iro('#5f7a62', .6, .9), men(.13, 7)), syatu=(iro('#efeaf0', .46, 1, cool=.9), men(.12, 2, t=.04)), tai=(iro('#a8323e', .6, 1), None), kin=(iro('#e0b04a', .6, 1), hikari_(.3, .6)), ude=(iro('#33303e', .55, .9), men(.16, 3, t=.06)), ude2=(iro('#4a4656', .5, .9), None), wansyo=(iro('#c02a3c', .6, 1), None), kami=(iro('#5a3c34', .62, 1), kami_), megane=(iro('#d8b060', .6, 1), hikari_(.4, .5)), hon=(iro('#2f4a7c', .6, 1), hikari_(.2)), kami_siro=(iro('#f4ecd8', .42, 1), lambda N: simaP(N, 1.5, .36, '#8a86a0', 1, 0, .75 * (N.p[:, 2] > .3))), pen=(iro('#26263a', .5, .9), None), **AKARI)
def _kaku(i): return dict(L=(-.10, -.52, .58), R=(-.20 + .06 * (i % 4 < 2), -.50 + .03 * (i % 2), .56))
P6 = {'idle': [dict(po=tatu(B6, i, **_kaku(i), zen=6, haba=1.0, yoko=-2, kao=(-6, 15 - 4 * (i == 3), 0)), kao=dict(ake=.55)) for i in range(4)], 'hanasu': [dict(po=tatu(B6, 0, L=(-.10, -.52, .58), R=(.12, -.34, .66), haba=1.0, kao=(4, 0, 3)), te=('hira', 'hira'), kao=dict(kuti=('a', 1.1, .8))), dict(po=tatu(B6, 1, L=(-.10, -.52, .58), R=(-.34, .36, .48), eR=(-1, -.6, 0), haba=1.0, kao=(2, 5, -2)), te=('hira', 'yubi'), kao=dict(ake=.15))],
      'daku': [dict(po=tatu(B6, 0, L=(-.52, -.40, .52), R=(-.46, -.56, .52), haba=.9, zen=4, kao=(4, 6, 0)), te=('hira', 'hira'), hon='daku', kao=dict(mayu=(1.5, -.35, .42)))], 'utumuku': [dict(po=tatu(B6, 0, L=(-.10, -.56, .58), R=(.12, -.94, .1), haba=.9, zen=8, kao=(-2, 24, 0)), te=('hira', 'tare'), kao=dict(ake=.15, mayu=(1.4, -.5, .42)))],
      'odoroku': [dict(po=tatu(B6, 0, L=(-.40, -.36, .58), R=(.42, .02, .55), haba=1.0, zen=-7, kao=(6, -6, 0), y=0), te=('hira', 'hira'), hon='daku', kao=dict(ake=1.25, mayu=(2.1, -.2, .42), kuti=('o', .9, 1.1)))], 'aruku': [dict(po=aruku(B6, i, L=(.02, -.62, .46)), te=('nigi', 'nigi'), hon='waki', yaw=58) for i in range(6)], 'tomosu': [dict(po=tatu(B6, i * 2, L=(.12, .06 + .03 * i, .80), R=(.14, -.93, .1), haba=1.0, kao=(8, -10, 0)), te=('nigi', 'tare'), hon='', tomo=1 + i) for i in range(2)]}

# ======== 荷運びの人（45） ========
B5 = dict(asi=29, dou=19.5, kata=8.5, kosi=3.5, ude=(10.4, 9.8), kubi=1.7, atama=.95)
def g5(z, po, kao=None, te=('nigi', 'nigi'), hako='kata', tomo=0):
    h = Hone(z, **B5, **po); h.tr = 1.18; kao = kao or {}
    g = z.g()
    for n in 'LR': asi_(h, n, 'momo', (4.3, 3.6, 2.5), g=g, k=1.0); kutu(h, n, 'tabi', r=2.3, L=4.6, tate=1.7); K, A = h.K[n], h.A[n]; z.bou(K + (A - K) * .50, K + (A - K) * .88, 3.25, 2.65, 'kyahan', 0)
    with z.oku(h.koshi): z.mawasi((0, -3, 0), (0, 2.5, .1), [6.2, 6.4, 6.4, 6.3, 6.2, 6.1], 'momo', g, 1.4, sz=.84)
    g = karada(h, 'sarasi', [6.5, 6.5, 6.6, 7.2, 7.7, 5.0], a=-1, sz=.84)
    with z.oku(h.mune):
        g = z.g(); z.mawasi((0, -4.2, -.3), (0, 19.0, -.2), [8.6, 7.9, 7.8, 8.6, 9.3, 5.2], 'happi', g, 1.0, sz=.80, hida=5, h0=.06, usu=.5); z.ita((0, 0, 8), [(-3.3, 21), (3.3, 21), (3.6, 9), (4.8, -8), (-4.8, -8), (-3.6, 9)], 8, 'happi', g=g, op=1); z.tama((0, 17.4, -.5), (8.6, 2.6, 4.6), 'happi', g, 1.6); z.ita((0, 0, 8), [(-2.9, 14), (2.9, 14), (2.9, 25), (-2.9, 25)], 8.2, 'happi', g=g, op=1)
        for s in (-1, 1): z.tuna([(s * 3.2, 19.6, -1.8), (s * 3.4, 18.0, 3.2), (s * 3.6, 10, 6.7), (s * 4.7, -4.1, 6.7)], .95, 'eri', hira=1.6)
        z.tama((0, 15.5, 2.5), (4.6, 4.2, 3.4), 'hada2'); g = z.g(); z.tuna([(-3.2, 9.5, 7.0), (-4.0, 15.5, 5.0), (-3.6, 19.4, .6), (0, 20.4, -2.9), (3.6, 19.4, .6), (4.0, 15.5, 5.0), (3.4, 11.5, 6.8)], 1.25, 'tenugui', g, .5, hira=1.3)
        z.tama((0, 1.0, 6.3), (1.6, .9, .8), 'sarasi')
    for n in 'LR':
        S, E, W = h.S[n], h.E[n], h.W[n]; g = z.g(); z.tama(S + V3(0, .2, 0), (3.5, 3.3, 3.3), 'hada2', g, 1.2); z.bou(S, E, 3.1, 2.4, 'hada2', g, 1.0); z.tama(S + (E - S) * .5 + V3(0, 0, .7), (2.9, 3.2, 2.9), 'hada2', g, 1.2); z.bou(E, W, 2.5, 1.75, 'hada2', g, .8); z.tama(E + (W - E) * .32, (2.7, 3.0, 2.6), 'hada2', g, 1.0); d = nrm(W - E); z.bou(W - d * 2.2, W - d * .5, 2.05, 1.95, 'tenugui', 0)
    tebukuro(h, te); atama_(h, 3.5, ago=1.10, futo=1.03)
    with z.oku(h.atama, at_(h)):
        g = z.g(); z.tama((0, 2.0, -.7), (8.1, 7.0, 8.0), 'kami', g, .7); z.hako((0, -3.2, 8.4), (9, 7.8, 6.7), 'kami', g=g, op=1); z.hako((0, -10.2, 0), (12, 6, 12), 'kami', g=g, op=1)
        for i in range(9): a = (i - 4) * .36; z.bou((math.sin(a) * 6.2, 6.6, 4.4 * math.cos(a)), (math.sin(a) * 7.0, 9.2 - abs(a) * 1.0, 5.6 * math.cos(a)), 1.3, .3, 'kami', g, .7)
        for s in (-1, 1): z.bou((s * 7.3, 1.0, 1.8), (s * 6.9, -4.2, 2.2), 1.2, .8, 'kami', g, .6)
    c = None
    if hako == 'kata': c = h.S['R'] + V3(-1.8, 7.6, .8); R = Ry(6) @ Rz(-3)
    elif hako == 'mae': c = (h.W['L'] + h.W['R']) / 2 + V3(0, 1.8, 2.4); R = Ry(0)
    elif hako == 'asi': c = V3(-12.5, 4.9, 5.5); R = Ry(-14)
    if c is not None:
        with z.oku(Tr(*c), R):
            z.hako((0, 0, 0), (6.6, 4.3, 4.9), 'ki', .25, **dict(ita=1))
            for sx in (-1, 1): z.hako((sx * 6.0, 0, 0), (.85, 4.6, 5.2), 'ki2', .2)
            z.hako((0, 1.5, 5.1), (5.3, .95, .35), 'ki2', .2); z.hako((0, -2.2, 5.1), (5.3, .95, .35), 'ki2', .2); z.ita((0, -.3, 5.55), [(-1.3, -1.3), (1.3, -1.3), (1.3, 1.3), (-1.3, 1.3)], .18, 'wappen')
            for i, (x, zz, m) in enumerate(((-4.0, -1.5, 'bin1'), (-1.6, 1.2, 'bin2'), (.9, -1.2, 'bin1'), (3.4, 1.0, 'bin2'))): z.bou((x, 3, zz), (x, 5.6, zz), 1.15, 1.1, m); z.bou((x, 5.6, zz), (x, 7.0, zz), .55, .55, m); z.tama((x, 7.2, zz), .62, 'eri')
    if tomo: akari_te(h, 'L', tomo)
    K = me_to(me='#3a2a2c', me2='#6a5050', h=1.2, w=1.02, mx=3.5, my=-1.4, mayu=(1.0, .35, .78), mayuC='#2a1e26', kuti=('sen', 1.6, .0), hoo=.3, hige=.75, tosi=.45); K.update(kao)
    def ki(N): N.v += .22 * (mura(N.p * np.array([.5, 3.2, .5]), 4) - .5); simaP(N, 2.9, .34, '#3a2030', 1, .2, .8)
    def happi(N): N.v += .14 * shiwa(N.w * .24, 6); q = N.p; d = np.hypot(q[:, 0], q[:, 1] - 12.5); kasa(N, .95 * ((d < 4.0) & (d > 2.9) & (N.n[:, 2] > -2) & (q[:, 2] < -2)), '#f0e6d4'); kasa(N, .95 * ((d < 1.8) & (q[:, 2] < -2)), '#f0e6d4'); simaP(N, 99, 2.6, '#e9dcc2', 1, 0, .9 * (np.mod(np.arctan2(q[:, 0], q[:, 2]) * 4, 2) > 1))
    return dict(hada=(HADA['hiyake'], kao_(**K)), hada2=(HADA['hiyake'], hikari_(.12, .8)), momo=(iro('#3a3f6a', .62, .8), seq(men(.13, 1, t=.02), hikari_(.12))), tabi=(iro('#2f3148', .55, .9), hikari_(.2)), kutu2=(iro('#c8bfae', .5, .8), None), kyahan=(iro('#5a5f8a', .6, .9), lambda N: N.v.__iadd__(.2 * np.sin(N.p[:, 1] * 3.6))), sarasi=(iro('#ece6e2', .46, 1, cool=.8), lambda N: N.v.__iadd__(-.20 * (np.abs(np.mod(N.p[:, 1] + N.p[:, 0] * .18, 1.9) - .9) < .24) + .03)), happi=(iro('#1f7a78', .64, .9), happi), eri=(iro('#1c3f52', .55, .9), None), tenugui=(iro('#eeeae6', .46, 1), lambda N: simaP(N, 3.0, .7, '#d2525a', 0, N.w[:, 1] * 1.0, .9)), kami=(iro('#3a3038', .6, 1), kami_), ki=(iro('#a8764a', .64, .9), ki), ki2=(iro('#c08c58', .62, 1), lambda N: N.v.__iadd__(.2 * (mura(N.p * np.array([.6, 3, .6]), 7) - .5))), wappen=(iro('#b8303e', .6, 1), lambda N: kasa(N, np.hypot(N.p[:, 0], N.p[:, 1]) < .62, '#f2d27a')), bin1=(iro('#4a9a7a', .6, 1), hikari_(.45, .6)), bin2=(iro('#c87a3a', .6, 1), hikari_(.45, .6)), **AKARI)
_kt = dict(R=(.02, .46, .30), eR=(-1, .2, .5))
P5 = {'idle': [dict(po=tatu(B5, i, L=(.34, -.62, .30), **_kt, eL=(1, 0, -.6), yoko=3, kao=(4, 2 * math.sin(i * PI / 2), 3))) for i in range(4)], 'hanasu': [dict(po=tatu(B5, 0, L=(.28, -.34, .66), **_kt, yoko=3, kao=(6, -2, 3)), te=('hira', 'nigi'), kao=dict(kuti=('a', 1.7, 1.0))), dict(po=tatu(B5, 2, L=(-.16, .30, -.05), **_kt, eL=(1, .3, .2), yoko=3, kao=(4, 10, -2)), kao=dict(ake=.15))],
      'yasumu': [dict(po=tatu(B5, i, L=(.20, -.56, .22), R=(.20, -.56, .22), eL=(1, .1, -.5), eR=(-1, .1, -.5), haba=1.5, kao=(4, 2 * math.sin(i * PI / 2), 0)), hako='asi') for i in range(4)], 'osu': [dict(po=tatu(B5, i * 2, L=(-.05, -.08, .90), R=(-.05, -.08, .90), zen=24 + 3 * i, sori=-10, aL=(5, 0, 9, 8, 0), aR=(-5, 0, -11 - i, 10, 14), kao=(0, 4, 0)), te=('hira', 'hira'), hako='', yaw=56, kao=dict(ake=.15 if i else .8, mayu=(.8, .8, .78), kuti=('a', 1.6, .7))) for i in range(2)],
      'utumuku': [dict(po=tatu(B5, 0, L=(.14, -.95, .1), R=(.14, -.95, .1), zen=10, kao=(-2, 24, 0)), hako='asi', kao=dict(ake=.15))], 'odoroku': [dict(po=tatu(B5, 0, L=(.46, -.15, .5), R=(.46, -.15, .5), zen=-8, kao=(6, -6, 0), y=0), te=('hira', 'hira'), hako='asi', kao=dict(ake=1.35, mayu=(1.9, -.2, .78), kuti=('o', 1.2, 1.3)))],
      'aruku': [dict(po=aruku(B5, i, L=(-.16, -.62, .62), R=(-.16, -.62, .62), mae=-3, hazumu=1.1), hako='mae', yaw=58) for i in range(6)], 'tomosu': [dict(po=tatu(B5, i * 2, L=(.12, .10 + .03 * i, .82), R=(.2, -.9, .1), kao=(8, -10, 0)), hako='', tomo=1 + i) for i in range(2)]}

# ======== 灯台守の娘（48） ========
B2 = dict(asi=28.5, dou=17.0, kata=5.6, kosi=2.5, ude=(9.2, 8.6), kubi=2.9, atama=.94)
def suso(h, mat, R, H, y0=2.5, sz=.84, hida=8, h0=.09, ph=0, yure=0, g=0):
    """長いスカート。腰から下へ。足の開きより、必ず大きく"""
    z = h.z
    if h.po.get('suwa'):
        g = g or z.g(); m = {n: V3(*h.M[n]) for n in 'LR'}; kk = {n: V3(*h.K[n]) for n in 'LR'}; aa = {n: V3(*h.A[n]) * (1, 1, 1) + V3(0, .6, -1.0) for n in 'LR'}
        for n in 'LR': z.bou(m[n], kk[n], 4.3, 3.7, mat, g, 1.6); z.bou(kk[n], kk[n] + (aa[n] - kk[n]) * .86, 3.7, 3.5, mat, g, 1.4)
        c = lambda q: (q['L'] + q['R']) / 2
        z.bou(c(m), c(kk), 4.2, 3.6, mat, g, 1.6); z.bou(c(kk), c(kk) + (c(aa) - c(kk)) * .84, 3.6, 3.3, mat, g, 1.4); z.tama(c(m) + V3(0, -.6, -1.0), (6.6, 4.4, 5.6), mat, g, 1.6); return 0, 0
    iv = np.linalg.inv(h.koshi); q = [ten(iv, h.K[n] + (h.A[n] - h.K[n]) * max(0, min(1, (H - 13) / 12))) for n in 'LR']; c = (q[0] + q[1]) / 2; st = max(0, abs(q[0][2] - q[1][2]) / 2 + 3.9 - R[0] * sz); R = [r + st * k for r, k in zip(R, (1, .86, .66, .42, .18, 0))]; sz2 = min(1.25, sz + st * .05)
    with z.oku(h.koshi): z.mawasi((c[0] * .5 + yure, -H, c[2]), (0, y0, 0), R, mat, g, 1.2, sz=sz2, hida=hida, h0=h0, h1=.0, ph=ph)
    return st, c[2]
def g2(z, po, kao=None, te=('nigi', 'nigi'), ran='L', tomo=0, suso_=0):
    h = Hone(z, **B2, **po); h.tr = .90; kao = kao or {}
    for n in 'LR': asi_(h, n, 'kutu', (3.0, 2.6, 2.2)); kutu(h, n, 'kutu', r=1.9, L=4.3, tate=1.5)
    st, cz = suso(h, 'suka', [8.0, 7.6, 7.0, 6.2, 5.3, 4.5], 20.5, ph=suso_, yure=suso_ * .2)
    g = karada(h, 'bura', [4.5, 4.5, 4.9, 5.7, 5.7, 3.5], a=0, sz=.80); kataP(h, 'bura', (6.1, 2.0, 3.5), g)
    if not h.po.get('suwa'):
     with z.oku(h.koshi): z.nuno((0, 2.8, 5.0), 4.0, 5.4, 15.5, 'epu', t=.35, n=2, fuka=.5, sori=3.4 + st * .9 + cz * .7, maru=-.09, ph=suso_)
    for n in 'LR': sode(h, n, 'bura', (2.6, 2.6, 2.3), nagasa=.96, hr=1.4)
    with z.oku(h.mune):      # 肩かけ
        g = z.g(); z.mawasi((0, 6.5, -.5), (0, 18.2, -.4), [8.7, 8.3, 7.9, 7.4, 6.2, 3.7], 'kata', g, 1.2, sz=.80, hida=9, h0=.045, usu=.6); z.ita((0, 0, 8), [(-.9, 20), (.9, 20), (3.4, 4), (-3.4, 4)], 8, 'kata', g=g, op=1); z.tama((0, 15.8, 4.1), (1.5, 1.2, .9), 'kata2')
        for i in range(13): a = -2.5 + i * .385; r = 8.6; x, zz = r * math.sin(a), r * .80 * math.cos(a) - .5
        for i in range(15):
            a = -2.75 + i * .393; r = 8.6; x, zz = r * math.sin(a), r * .80 * math.cos(a) - .5
            if not (zz > 4 and abs(x) < 2.9): z.bou((x, 6.9, zz), (x * 1.03, 3.9, zz * 1.03), .46, .3, 'kata2')
        z.tuna([(-2.0, 18.4, 1.4), (-1.3, 16.6, 3.9), (0, 15.8, 4.5)], .7, 'eri', hira=1.3); z.tuna([(2.0, 18.4, 1.4), (1.3, 16.6, 3.9), (0, 15.8, 4.5)], .7, 'eri', hira=1.3)
    tebukuro(h, te); atama_(h, 2.1, ago=.94, futo=.98)
    with z.oku(h.atama, at_(h)):
        g = z.g(); z.tama((0, 1.3, -.9), (8.0, 7.7, 8.0), 'kami', g, .8); z.hako((.3, -3.6, 8.6), (6.3, 6.6, 6.7), 'kami', g=g, op=1); z.hako((0, -11.6, 0), (12, 6, 12), 'kami', g=g, op=1)
        for i, (x, y, xx) in enumerate(((1.2, 8.2, -7.2), (1.2, 8.2, -5.2), (1.6, 8.2, 4.4), (1.6, 8.2, 6.6), (1.4, 8.2, 7.6))): z.tuna([(x, y, 3.2), ((x + xx) * .62, 6.0, 7.1), (xx, 1.4 - abs(xx) * .30, 6.6 - abs(xx) * .28)], [1.1, 1.5, .5], 'sirage' if i == 2 else 'kami', g, .8, tane=i)
        for s in (-1, 1): z.tuna([(s * 7.0, 2, 2.4), (s * 7.6, -3.0, 2.4), (s * 6.7, -7.6, 2.6)], [1.1, 1.0, .3], 'kami', g, .7)
        z.tama((0, -4.2, -7.6), (2.0, 1.7, 1.6), 'obi'); z.tuna([(0, -4.0, -7.8), (-.6, -8.5, -10.4), (.4, -14.5, -9.8), (-.3, -19.5, -8.2)], [1.9, 2.6, 2.1, .5], 'kami', 0, .6, tane=4)
    if ran: 
        if tomo: akari_te(h, ran, tomo)
        else: akari_te(h, ran, 0)
    K = me_to(me='#2e4a58', me2='#6a94a0', h=1.6, w=1.12, mx=3.35, my=-1.7, mayu=(1.35, -.20, .40), mayuC='#3c3038', kuti=('sen', 1.0, .05), hoo=.28, tosi=.42, matuge=.6, sita=.6); K.update(kao)
    def kata(N): N.v += .10 * shiwa(N.w * .22, 6); a = np.arctan2(N.p[:, 0], N.p[:, 2]); q = N.p[:, 1]; N.v += .13 * np.sin(q * 3.1 + 1.5 * np.abs(np.sin(a * 9))); kasa(N, .8 * (np.abs(np.mod(q + .5, 5.2) - 2.6) < .55), '#f2d79a')
    def suka(N): N.v += .15 * shiwa(N.w * np.array([.34, .10, .34]), 8); kasa(N, .75 * (np.abs(N.p[:, 1] - 2.3) < .5), '#c9a86a')
    return dict(hada=(HADA['siro'], kao_(**K)), hada2=(HADA['siro'], None), kutu=(iro('#5a3c36', .6, 1), hikari_(.28, .8)), kutu2=(iro('#241c26', .5, .7), None), suka=(iro('#2f5a66', .64, .9), suka), bura=(iro('#e9e2dc', .48, 1, cool=.9), men(.13, 4, t=.02)), epu=(iro('#cdbb9c', .55, 1), men(.13, 9)), obi=(iro('#8a5a34', .6, 1), None), eri=(iro('#f2ecea', .42, 1), None), kata=(iro('#c8702e', .62, 1), kata), kata2=(iro('#e29a4c', .6, 1), None), kami=(iro('#4a3438', .62, 1), kami_), sirage=(iro('#c8c0c8', .5, 1), None), **AKARI)
P2 = {'idle': [dict(po=tatu(B2, i, L=(.16, -.80, .38), R=(-.52, -.44, .46), haba=.9, yoko=1.5, kao=(-2, 7 + math.sin(i * PI / 2), 2)), te=('nigi', 'hira'), suso_=.3 * math.sin(i * PI / 2)) for i in range(4)], 'hanasu': [dict(po=tatu(B2, 0, L=(.16, -.80, .38), R=(.02, -.36, .66), haba=.9, kao=(4, 0, 4)), te=('nigi', 'hira'), kao=dict(kuti=('a', 1.0, .7))), dict(po=tatu(B2, 2, L=(.16, -.80, .38), R=(-.40, -.34, .50), haba=.9, kao=(2, 4, -3)), te=('nigi', 'hira'))],
      'kazasu': [dict(po=tatu(B2, i * 2, L=(.10, .26 + .03 * i, .78), R=(-.46, -.50, .46), haba=.9, zen=-2, kao=(8, -14, 0)), te=('nigi', 'hira')) for i in range(2)], 'inoru': [dict(po=tatu(B2, 0, L=(-.42, -.30, .56), R=(-.42, -.30, .56), haba=.9, zen=3, kao=(0, 10, 0)), ran='', kao=dict(ake=.12))], 'utumuku': [dict(po=tatu(B2, 0, L=(.08, -.94, .14), R=(.08, -.94, .12), haba=.9, zen=6, kao=(-2, 24, 0)), te=('nigi', 'tare'), kao=dict(ake=.15, mayu=(1.2, -.5, .40)))],
      'odoroku': [dict(po=tatu(B2, 0, L=(.14, -.78, .40), R=(-.34, .10, .52), haba=.9, zen=-6, kao=(6, -8, 0), y=0), te=('nigi', 'hira'), kao=dict(ake=1.25, mayu=(1.9, -.35, .40), kuti=('o', .9, 1.1)))], 'aruku': [dict(po=aruku(B2, i, haba=.27, te=.24, mae=5, ageru=.1, L=(.14, -.80, .36)), yaw=58, suso_=.6 * math.sin(i / 6 * 2 * PI)) for i in range(6)], 'tomosu': [dict(po=tatu(B2, i * 2, L=(.10, .16 + .03 * i, .80), R=(-.46, -.50, .46), haba=.9, zen=-2, kao=(8, -12, 0)), te=('nigi', 'hira'), tomo=1 + i, kao=dict(kuti=('sen', 1.2, .12))) for i in range(2)]}

# ======== 若い母親（28）と、背中の子 ========
B3 = dict(asi=28.5, dou=17.0, kata=5.5, kosi=2.5, ude=(9.2, 8.6), kubi=2.9, atama=.95)
def g3(z, po, kao=None, te=('nigi', 'nigi'), ko=1, tomo=0, suso_=0, iroA=None, kamiA=None, bob=0):
    h = Hone(z, **B3, **po); h.tr = .90; kao = kao or {}
    for n in 'LR':
        asi_(h, n, 'hada2', (2.4, 2.1, 1.7)); q = h.A[n]; z.bou(q, q + (h.K[n] - q) * .34, 1.95, 2.05, 'tabi'); kutu(h, n, 'kutu', r=1.75, L=4.1, tate=1.4)
    st, cz = suso(h, 'suka', [7.6, 7.2, 6.6, 5.9, 5.2, 4.4], 15.0, ph=suso_, yure=suso_ * .2, hida=9, h0=.08)
    g = karada(h, 'suka', [4.4, 4.4, 4.9, 5.6, 5.6, 3.4], a=0, sz=.80); kataP(h, 'suka', (6.0, 2.0, 3.5), g)
    if not h.po.get('suwa'):
     with z.oku(h.koshi): z.nuno((0, 2.9, 4.9), 3.9, 5.0, 12.0, 'epu', t=.35, n=2, fuka=.45, sori=2.6 + st * .8 + cz * .6, maru=-.09, ph=suso_); z.hako((1.6, -3.6, 6.5 + st * .25 + cz * .3), (1.7, 1.5, .5), 'epu2', .3)
    with z.oku(h.mune): z.ita((0, 0, 4.9), [(-3.2, 1), (3.2, 1), (2.7, 9.6), (-2.7, 9.6)], .4, 'epu', maru=.3); z.wa((0, 1.0, .1), 4.75, .6, 'epu2', sz=.84); z.tama((0, 16.4, 3.0), (2.6, 1.5, 1.5), 'eri')
    for n in 'LR': sode(h, n, 'suka', (2.7, 2.7, 2.3), nagasa=.60, hr=1.4); d = nrm(h.W[n] - h.E[n]); z.bou(h.E[n] + d * 1.2, h.E[n] + d * 2.3, 2.55, 2.5, 'eri')
    if ko:
        with z.oku(h.mune):
            for s in (-1, 1): z.tuna([(s * 4.0, 17.4, -2.0), (s * 3.9, 17.0, 2.6), (s * 1.8, 10.5, 5.6), (-s * 1.6, 7.0, 5.6), (-s * 4.6, 5.0, 1.6)], .85, 'onbu', hira=1.3)
            g = z.g(); z.mawasi((0, 2.0, -7.6), (0, 13.2, -7.4), [3.2, 4.9, 5.4, 5.2, 4.6, 3.6], 'onbu', g, 1.0, sz=.86, hida=6, h1=.05)
            for s in (-1, 1): z.bou((s * 4.2, 4.6, -6.6), (s * 5.8, 1.0, -4.6), 1.5, 1.1, 'bebi')
            with z.oku(Tr(-3.4, 19.0, -7.4), Rz(10), Ry(-52), Rx(6)):
                g = z.g(); z.tama((0, 0, 0), (5.3, 5.2, 5.2), 'bkao', g, .5, of=V3(0, 0, 0), at=.70); z.tama((0, 1.2, -.5), (5.7, 5.0, 5.6), 'bousi'); z.hako((0, -1.7, 6.6), (9, 3.3, 5.0), 'bousi', op=1, g=z.gn); z.tama((-3.0, 6.0, 0), 1.3, 'bousi'); z.tama((3.0, 6.0, 0), 1.3, 'bousi'); z.tama((3.5, -3.2, 3.6), (1.2, 1.1, 1.1), 'hada2')
    tebukuro(h, te); atama_(h, 2.1, ago=.94, futo=.98)
    with z.oku(h.atama, at_(h)):
        g = z.g(); z.tama((0, 1.3, -.9), (8.0, 7.7, 8.0), 'kami', g, .8); z.hako((.2, -3.8, 8.6), (6.3, 6.4, 6.7), 'kami', g=g, op=1); z.hako((0, -10.9, 0), (12, 6, 12), 'kami', g=g, op=1)
        for i, (x0, x1, y) in enumerate(((.5, -6.6, -.4), (.2, -4.2, 1.0), (.2, -1.4, 1.8), (.4, 1.6, 1.6), (.6, 4.4, .6), (.8, 6.8, -.8))): z.tuna([(x0, 8.2, 3.4), ((x0 + x1) * .6, 5.8, 7.2), (x1, y, 7.1 - abs(x1) * .24)], [1.2, 1.4, .3], 'kami', g, .8, tane=i)
        for s in (-1, 1): z.tuna([(s * 7.1, 1.6, 2.2), (s * 7.6, -4.0, 2.6), (s * 6.4, -9.2, 2.8)], [1.0, .95, .25], 'kami', g, .6)
        if bob:                                                                      # 町の女の人：肩までの髪と、黄の髪どめ
            g = z.g(); z.mawasi((0, 3.4, -2.6), (0, -12.6, -4.4), [7.4, 8.3, 8.5, 8.3, 7.6, 5.6], 'kami', g, .9, sz=.74, hida=7, h1=.06)
            for q in (-1, 1): z.tuna([(q * 7.2, 2.4, 1.0), (q * 8.3, -4.6, 1.0), (q * 7.4, -11.6, .6)], [1.7, 1.8, .6], 'kami', g, .7, tane=q + 3)
            z.wa((0, 3.6, -1.6), 8.05, .75, 'epu2', rot=Rx(-64)); z.tama((6.6, 4.2, 2.6), (1.5, 1.5, 1.3), 'epu2')
        else: z.tama((0, 7.4, -6.2), (4.3, 4.0, 3.9), 'kami'); z.wa((0, 5.4, -4.6), 2.9, .8, 'epu2', rot=Rx(-52)); z.tuna([(1, 10.6, -6), (2.8, 12.4, -6.6), (4.4, 11.4, -7.4)], [.7, .5, .2], 'kami')
    if tomo: akari_te(h, 'L', tomo)
    K = me_to(me='#4a3030', me2='#9a6c58', h=1.85, w=1.18, mx=3.4, my=-1.8, mayu=(1.35, -.12, .38), mayuC='#4a3030', kuti=('sen', 1.1, .10), hoo=.5, matuge=.7); K.update(kao); bk = kao_(**me_to(ake=.1, mx=3.2, my=-2.2, w=1.1, mayu=(1.6, 0, .01), kuti=('sen', .7, .08), hoo=1.0))
    c = iroA or '#c2607a'; k = kamiA or '#6e4636'
    return dict(hada=(HADA['siro'], kao_(**K)), hada2=(HADA['siro'], None), bkao=(HADA['kodomo'], bk), tabi=(iro('#efe6e2', .45, 1), None), kutu=(iro('#8a4a3a', .6, 1), hikari_(.3, .8)), kutu2=(iro('#3a2a2c', .5, .8), None), suka=(iro(c, .62, 1), seq(men(.15, 8), lambda N: kasa(N, .75 * ((np.abs(np.mod(N.p[:, 1] * 1., 3.6) - 1.8) < .42) & (np.abs(np.mod(np.arctan2(N.p[:, 0], N.p[:, 2]) * 6 + 1.8 * (np.floor(N.p[:, 1] / 3.6) % 2), 3.6) - 1.8) < .6)), '#f7d6cc'))), epu=(iro('#f0e6d2', .46, 1, cool=.9), men(.13, 9, t=.03)), epu2=(iro('#e0a84c', .6, 1), None), eri=(iro('#f6efe8', .42, 1), None), onbu=(iro('#4a78a8', .62, 1), seq(men(.14, 3), lambda N: simaP(N, 2.4, .5, '#a8cce8', 1, 0, .8))), bebi=(iro('#f4d06a', .55, 1), None), bousi=(iro('#f6e08a', .5, 1), men(.10, 2, t=.1)), kami=(iro(k, .62, 1), kami_), **AKARI)
def _yura(i): s = math.sin(i * PI / 2); return dict(L=(-.30, -.86, -.42), R=(-.30, -.86, -.42), eL=(1, .1, .2), eR=(-1, .1, .2), yoko=3 * s, x=.5 * s, neji=6 * s)
P3 = {'idle': [dict(po=tatu(B3, i, **_yura(i), haba=.9, zen=10, kao=(-10 + 4 * (i % 2), 6, 3)), suso_=.3 * math.sin(i * PI / 2), kao=dict(ake=.12 if i == 1 else 1)) for i in range(4)], 'hanasu': [dict(po=tatu(B3, 0, L=(.08, -.36, .64), R=(-.30, -.86, -.42), eR=(-1, .1, .2), haba=.9, zen=8, kao=(4, 0, 4)), te=('hira', 'nigi'), kao=dict(kuti=('a', 1.1, .8))), dict(po=tatu(B3, 2, L=(-.38, .28, .44), R=(-.30, -.86, -.42), eR=(-1, .1, .2), eL=(1, -.6, 0), haba=.9, zen=8, kao=(2, 5, -3)), te=('hira', 'nigi'))],
      'utumuku': [dict(po=tatu(B3, 0, L=(-.44, -.52, .44), R=(-.44, -.54, .42), haba=.9, zen=10, kao=(-2, 22, 0)), te=('hira', 'hira'), kao=dict(ake=.15, mayu=(1.3, -.5, .38)))], 'odoroku': [dict(po=tatu(B3, 0, L=(-.28, .14, .5), R=(-.30, -.86, -.42), eR=(-1, .1, .2), haba=.9, zen=2, kao=(6, -8, 0), y=0), te=('hira', 'nigi'), kao=dict(ake=1.22, mayu=(1.9, -.3, .38), kuti=('o', .9, 1.1)))],
      'aruku': [dict(po=aruku(B3, i, haba=.27, te=.24, mae=10, ageru=.1, R=(-.30, -.86, -.42)), yaw=58, suso_=.6 * math.sin(i / 6 * 2 * PI)) for i in range(6)], 'tomosu': [dict(po=tatu(B3, i * 2, L=(.10, .12 + .03 * i, .80), R=(-.30, -.86, -.42), eR=(-1, .1, .2), haba=.9, zen=5, kao=(8, -10, 0)), te=('nigi', 'nigi'), tomo=1 + i) for i in range(2)]}

# ======== 釣りの少年（14） ========
B7 = dict(asi=27, dou=16.0, kata=5.5, kosi=2.5, ude=(9.0, 8.4), kubi=2.4, atama=.95)
def g7(z, po, kao=None, te=('nigi', 'nigi'), sao='tate', tomo=0):
    h = Hone(z, **B7, **po); h.tr = .92; kao = kao or {}
    g = z.g(); 
    with z.oku(h.koshi): z.mawasi((0, -3.0, 0), (0, 3, .1), [5.6, 5.5, 5.4, 5.2, 5.0, 5.0], 'zubon', g, 1.2, sz=.84)
    for n in 'LR':
        z.bou(h.M[n], h.K[n], 3.5, 3.1, 'zubon', g, 1.0); d = h.A[n] - h.K[n]; z.bou(h.K[n], h.K[n] + d * .30, 3.1, 3.0, 'zubon', g, 1.0); z.bou(h.K[n] + d * .24, h.K[n] + d * .36, 3.35, 3.35, 'zubon2', 0); z.bou(h.K[n] + d * .3, h.A[n], 2.05, 1.6, 'hada2', 0)
        yaw = h.po['a' + n][3] * (1 if n == 'L' else -1); pit = h.po['a' + n][4]
        with z.oku(Tr(*h.A[n]), Ry(yaw), Rx(pit)): g3 = z.g(); z.tama((0, -.9, .2), (1.6, 1.4, 1.9), 'hada2', g3, .6); z.tama((0, -1.4, 2.4), (1.7, .95, 2.5), 'hada2', g3, .6); z.hako((0, -2.35, 1.6), (2.05, .5, 3.9), 'sora', .4, 0); z.tuna([(-1.8, -1.6, 1.2), (0, -.1, 3.4), (1.8, -1.6, 1.2)], .5, 'hanao')
    g = karada(h, 'paka', [6.3, 6.1, 5.9, 6.2, 6.1, 4.0], a=-2.6, sz=.82, hida=4, h0=.03)
    with z.oku(h.mune):
        g = z.g(); z.wa((0, 15.9, .2), 3.7, 1.55, 'paka2', sz=1.0, rot=Rx(10)); z.tama((0, 14.2, -4.4), (4.3, 4.2, 2.5), 'paka2', z.gn, 1.0)
        for s in (-1, 1): z.tuna([(s * 1.2, 14.6, 4.2), (s * 1.3, 11.6, 5.3), (s * 1.5, 8.6, 5.5)], .34, 'himo')
        z.hako((0, 2.4, 4.9), (3.6, 2.1, .5), 'paka2', .3); z.hako((0, 9.0, 5.2), (1.7, 1.5, .25), 'e', .2)
    for n in 'LR': sode(h, n, 'paka', (2.9, 2.8, 2.5), nagasa=.72, hr=1.5); d = nrm(h.W[n] - h.E[n]); q = h.E[n] + (h.W[n] - h.E[n]) * .40; z.bou(q, q + d * 1.1, 2.75, 2.65, 'paka2')
    tebukuro(h, te); atama_(h, 2.2, ago=.96)
    with z.oku(h.atama, at_(h)):
        g = z.g(); z.tama((0, .8, -.9), (8.1, 7.6, 8.0), 'kami', g, .8); z.hako((.2, -4.2, 8.6), (6.1, 6.5, 6.6), 'kami', g=g, op=1); z.hako((0, -11.4, 0), (12, 6, 12), 'kami', g=g, op=1)
        for i, (x0, x1, y) in enumerate(((-3.0, -6.4, -.6), (-1.6, -4.0, .5), (-.4, -1.2, .1), (1.0, 1.9, .9), (2.6, 4.6, -.1), (4.2, 6.8, -1.4))): z.tuna([(x0, 6.4, 5.8), (x1 * .95, 3.6, 7.7), (x1 + .6, y, 7.6 - abs(x1) * .2)], [1.3, 1.35, .25], 'kami', g, .7, tane=i)
        for i in range(7): a = (i - 3) * .42 + PI; z.tuna([(math.sin(a) * 6.8, -2.5, math.cos(a) * 6.8 - .6), (math.sin(a) * 8.2, -5.8, math.cos(a) * 8.0 - .8), (math.sin(a) * 8.8, -7.6 - (i % 2), math.cos(a) * 8.8 - 1)], [1.5, 1.1, .25], 'kami', g, .7, tane=i)
        g = z.g(); z.tama((0, 3.6, -1.1), (8.8, 6.4, 8.8), 'bousi', g, .8); z.hako((0, -3.6, 0), (12, 6.3, 12), 'bousi', g=g, op=1, rot=Rx(-10)); z.tama((0, 2.0, -9.4), (5.6, .8, 4.2), 'bousi2', 0, rot=Rx(16)); z.wa((0, 2.9, -1.0), 8.6, .5, 'bousi2', rot=Rx(-10)); z.hako((0, 4.7, 7.0), (2.6, 1.3, .6), 'bousi2', .4, rot=Rx(-22))
    if sao:
        W = h.W['R'] + nrm(h.W['R'] - h.E['R']) * 1.4
        if sao == 'tate': a = V3(W[0] - .6, 1.0, W[2] + .5); b = V3(W[0] + 1.8, 84, W[2] - 8); z.bou(a, W * .6 + (a + (b - a) * .42) * .4, .75, .62, 'sao'); z.tuna([a, a + (b - a) * .5, a + (b - a) * .78, b + V3(2.0, -2, 0)], [.72, .6, .42, .25], 'sao'); z.bou(a + (b - a) * .28, a + (b - a) * .38, 1.0, 1.0, 'himo'); z.tama(a + (b - a) * .42 + V3(0, 0, 1.4), (1.3, 1.5, 1.1), 'riiru'); z.tuna([b + V3(2, -2, 0), b + V3(3.5, -20, 1), a + (b - a) * .46 + V3(.5, 0, 1.2)], .17, 'ito')
        elif sao == 'kata': d = nrm(V3(-.50, .52, -.62)); a = W - d * 14; b = W + d * 46; z.tuna([a, W, W + d * 24, b + V3(0, -3, 0)], [.8, .7, .5, .25], 'sao'); z.tama(W - d * 4 + V3(0, 0, 1.2), (1.3, 1.5, 1.1), 'riiru')
    if tomo: akari_te(h, 'L', tomo)
    K = me_to(me='#3a3426', me2='#8a7a48', h=1.75, w=1.14, mx=3.45, my=-1.75, mayu=(1.15, .30, .50), mayuC='#33241f', kuti=('sen', 1.0, -.06), hoo=.35); K.update(kao)
    return dict(hada=(HADA['futu'], kao_(**K)), hada2=(HADA['futu'], None), zubon=(iro('#6a6248', .62, .9), seq(men(.14, 5), hikari_(.1))), zubon2=(iro('#a39a72', .58, 1), None), sora=(iro('#26343c', .5, .8), None), hanao=(iro('#e8a63a', .6, 1), None), paka=(iro('#8f9ab0', .58, 1), seq(men(.15, 7), hikari_(.12))), paka2=(iro('#e2743a', .62, 1), men(.13, 3)), himo=(iro('#f4ecdc', .5, 1), None), e=(iro('#f0e8d8', .5, 1), lambda N: kasa(N, (np.hypot(N.p[:, 0], N.p[:, 1] * 1.6) < .95) | ((N.p[:, 0] > .8) & (np.abs(N.p[:, 1]) < (N.p[:, 0] - .7))), '#3a78a8')), kami=(iro('#3a2e34', .6, 1.05), kami_), bousi=(iro('#2f5a8a', .62, 1), seq(men(.10, 2, t=.04), hikari_(.14))), bousi2=(iro('#e2743a', .6, 1), None), sao=(iro('#c89a4a', .62, 1), lambda N: kasa(N, .8 * (np.mod(N.t * 3 + N.ud.get('ban', 0) * .5, 1) < .12), '#7a2a2a')), riiru=(iro('#a8b2c4', .6, 1), hikari_(.4, .6)), ito=(iro('#dfe8f4', .3, 1), None), **AKARI)
P7 = {'idle': [dict(po=tatu(B7, i, L=(.04, -.66, .30), R=(.34, -.36, .44), haba=1.25, yoko=-3, kao=(10, 2 + 2 * math.sin(i * PI / 2), -3)), te=('tare', 'nigi')) for i in range(4)], 'hanasu': [dict(po=tatu(B7, 0, L=(.12, -.34, .68), R=(.34, -.36, .44), haba=1.25, kao=(4, -2, 4)), te=('hira', 'nigi'), kao=dict(kuti=('a', 1.3, .9))), dict(po=tatu(B7, 2, L=(.04, -.84, .28), R=(.34, -.36, .44), haba=1.25, kao=(-14, 8, -4)), te=('nigi', 'nigi'), kao=dict(mi=(-.3, 0), mayu=(.9, .7, .50)))],
      'yubi': [dict(po=tatu(B7, 0, L=(.22, .06, .97), R=(.34, -.36, .44), haba=1.25, kao=(20, -5, 0)), te=('yubi', 'nigi'), kao=dict(kuti=('a', 1.2, .8)))], 'utumuku': [dict(po=tatu(B7, 0, L=(.10, -.95, .1), R=(.34, -.36, .44), haba=1.1, zen=6, kao=(-4, 24, 0)), te=('nigi', 'nigi'), kao=dict(ake=.4, mayu=(1.0, .6, .50)))], 'odoroku': [dict(po=tatu(B7, 0, L=(.44, -.05, .5), R=(.34, -.36, .44), haba=1.2, zen=-7, kao=(6, -8, 0), y=0), te=('hira', 'nigi'), kao=dict(ake=1.2, mayu=(1.9, -.1, .5), kuti=('o', 1.1, 1.3)))],
      'hasiru': [dict(po=aruku(B7, i, haba=.48, te=.5, hazumu=1.5, mae=13, ageru=.30, R=(.10, -.42, .44)), yaw=58, sao='kata', kao=dict(kuti=('a', 1.0, .7))) for i in range(6)], 'yorokobu': [dict(po=tatu(B7, 0, L=(.34, .80, .2), R=(.34, -.36, .44), haba=1.3, zen=-5, y=-.4 + .6 * i, kao=(6, -12, 4)), te=('nigi', 'nigi'), kao=dict(ake=.12, kuti=('a', 1.7, 1.3))) for i in range(2)], 'tomosu': [dict(po=tatu(B7, i * 2, L=(.12, .20 + .03 * i, .80), R=(.34, -.36, .44), haba=1.25, kao=(8, -12, 0)), te=('nigi', 'nigi'), tomo=1 + i) for i in range(2)]}

# ======== 夜回りのおじさん（62） ========
B9 = dict(asi=28, dou=18, kata=6.0, kosi=2.7, ude=(9.7, 9.0), kubi=2.7, atama=.95)
def g9(z, po, kao=None, te=('nigi', 'nigi'), ki='motu', tomo=0):
    h = Hone(z, **B9, **po); h.tr = .96; kao = kao or {}
    g = z.g()
    for n in 'LR': asi_(h, n, 'momo', (3.2, 2.7, 2.1), g=g); kutu(h, n, 'tabi', r=1.95, L=4.4, tate=1.5); K, A = h.K[n], h.A[n]; z.bou(K + (A - K) * .46, K + (A - K) * .9, 2.6, 2.25, 'kyahan')
    g = karada(h, 'momo', [5.0, 4.8, 4.8, 5.4, 5.6, 3.8], a=-1)
    with z.oku(h.mune):
        g = z.g(); z.mawasi((0, -10.0, -.1), (0, 18.0, -.1), [7.3, 7.0, 6.6, 6.5, 6.7, 3.9], 'happi', g, 1.0, sz=.80, hida=5, h0=.06, usu=.5); z.ita((0, 0, 7), [(-1.2, 20), (1.2, 20), (.7, 2), (1.7, -14), (-1.7, -14), (-.7, 2)], 7, 'happi', g=g, op=1); z.tama((0, 16.4, -.3), (6.0, 2.2, 4.0), 'happi', g, 1.4); z.ita((0, 0, 7), [(-1.7, 12.5), (1.7, 12.5), (2.0, 24), (-2.0, 24)], 7.2, 'happi', g=g, op=1)
        for s in (-1, 1): z.tuna([(s * 2.5, 18.6, -1.6), (s * 2.4, 17.0, 2.8), (s * 1.1, 10, 5.7), (s * .9, 1, 5.8), (s * 1.6, -9.8, 6.0)], .9, 'eri', hira=1.5)
        z.wa((0, 1.2, 0), 5.6, .85, 'obi', sz=.86); z.tama((3.0, 1.2, 4.7), (1.2, 1.0, .8), 'obi'); g = z.g(); z.wa((0, 17.0, .2), 3.5, 1.35, 'mafu', rot=Rx(10), g=g); z.tuna([(1.6, 16.4, 3.8), (2.6, 13.4, 5.6), (2.9, 8.6, 5.9)], [1.4, 1.5, 1.6], 'mafu', g, .5, hira=.5)
    for n in 'LR': sode(h, n, 'happi', (3.1, 3.3, 3.5), nagasa=.70, hr=1.55); d = nrm(h.W[n] - h.E[n]); q = h.E[n] + (h.W[n] - h.E[n]) * .38; z.bou(q, q + d * .9, 3.6, 3.65, 'eri'); z.bou(h.E[n] + (h.W[n] - h.E[n]) * .3, h.W[n], 1.95, 1.65, 'momo')
    tebukuro(h, te); atama_(h, 2.3, ago=.95, futo=.95)
    with z.oku(h.atama, at_(h)):
        g = z.g(); z.tama((0, 1.0, -.9), (7.7, 7.2, 7.9), 'kami', g, .8); z.hako((0, -3.4, 8.3), (9, 7.0, 6.8), 'kami', g=g, op=1); z.hako((0, -9.6, 0), (12, 6, 12), 'kami', g=g, op=1)
        for s in (-1, 1): z.bou((s * 6.8, .6, 1.8), (s * 6.4, -3.8, 2.2), 1.15, .7, 'kami', g, .6)
        g = z.g(); z.tama((0, 4.6, -.6), (8.3, 4.6, 8.2), 'bousi', g, .8); z.hako((0, -1.8, 0), (12, 4.6, 12), 'bousi', g=g, op=1, rot=Rx(-4)); z.tama((0, 3.0, 7.2), (6.4, .95, 4.0), 'bousi', g, .6, rot=Rx(16)); z.wa((0, 3.4, -.6), 8.1, .62, 'bousi2', rot=Rx(-4)); z.tama((0, 9.2, -.6), (1.0, .7, 1.0), 'bousi2')
        g = z.g()
        for s in (-1, 1): z.tuna([(0, -4.3, 7.9), (s * 1.9, -4.9, 7.5), (s * 3.9, -4.3, 6.4)], [.9, .85, .25], 'hige', g, .4)
    if ki == 'motu':
        for i, n in enumerate('LR'): W = h.W[n]; d = nrm(W - h.E[n]); z.hako(W + d * 1.5 + V3(0, 0, .8), (.95, 4.0, .95), 'hyousi', .2, rot=Rz((-1, 1)[i] * 14) @ Rx(-24))
        a, b = h.W['L'], h.W['R']; z.tuna([a + V3(0, 3.4, 1), (a + b) / 2 + V3(0, 8.5, 1.6) * .0 + V3(0, -7.5, 2.6), b + V3(0, 3.4, 1)], .36, 'obi')
    with z.oku(h.koshi): z.tuna([(-4.6, 2.5, 2.6), (-5.6, .5, 3.4), (-5.7, -1.0, 3.6)], .3, 'obi'); z.mawasi((-5.7, -7.6, 3.6), (-5.7, -1.6, 3.6), [1.7, 2.5, 2.8, 2.8, 2.5, 1.7], 'tyou', 0, 0); z.hako((-5.7, -1.4, 3.6), (1.5, .5, 1.5), 'eri', .2); z.hako((-5.7, -7.9, 3.6), (1.4, .5, 1.4), 'eri', .2)
    if tomo: akari_te(h, 'L', tomo)
    K = me_to(me='#33303c', me2='#6a6478', h=1.25, w=1.0, mx=3.3, my=-1.5, mayu=(1.2, -.2, .55), mayuC='#8a8490', kuti=('sen', 0, 0), hoo=.35, tosi=.8, ake=.85, sita=.5); K.update(kao)
    def happi(N): N.v += .14 * shiwa(N.w * .25, 6); q = N.p; yy = q[:, 1]; a = np.arctan2(q[:, 0], q[:, 2]) * 4.2; kasa(N, .95 * ((yy > .8) & (yy < 4.6) & ((np.abs(np.mod(a + yy * .9, 3.4) - 1.7) < .42) | (np.abs(np.mod(a - yy * .9, 3.4) - 1.7) < .42))), '#f2e6d6'); kasa(N, .95 * ((np.abs(yy - .7) < .3) | (np.abs(yy - 4.8) < .3)), '#f2e6d6')
    return dict(hada=(HADA['futu'], kao_(**K)), hada2=(HADA['futu'], None), momo=(iro('#3c4258', .6, .8), men(.13, 1)), tabi=(iro('#262838', .5, .9), hikari_(.2)), kutu2=(iro('#c8bfae', .5, .8), None), kyahan=(iro('#9aa0b0', .56, .9), lambda N: N.v.__iadd__(.2 * np.sin(N.p[:, 1] * 3.6))), happi=(iro('#2c3f86', .62, .9), happi), eri=(iro('#b43a40', .6, 1), None), obi=(iro('#e6dcc8', .5, 1), None), mafu=(iro('#c9a04a', .6, 1), seq(men(.16, 5, .4), lambda N: simaP(N, 2.2, .5, '#8a5a30', 1, 0, .7))), kami=(iro('#9a96a4', .56, 1), kami_), bousi=(iro('#6a5644', .62, .9), men(.12, 4, t=.03)), bousi2=(iro('#3c2e2c', .5, .9), None), hige=(iro('#a8a4b0', .55, 1), None), hyousi=(iro('#c48a4c', .62, 1), lambda N: N.v.__iadd__(.2 * (mura(N.p * np.array([3, .6, 3]), 4) - .5))), tyou=(iro('#d8cdb8', .55, 1), lambda N: (N.v.__iadd__(.16 * np.sin(N.p[:, 1] * 5.2)), kasa(N, .9 * (np.hypot(N.p[:, 0], N.p[:, 1] - 3.0) < 1.25), '#b43a40'))), **AKARI)
def _ki(i): k = (1, 1, .1, .5)[i]; return dict(L=(-.34 + .22 * k, -.30, .60), R=(-.34 + .22 * k, -.30, .60))
P9 = {'idle': [dict(po=tatu(B9, i, **_ki(i), haba=1.1, zen=5, kao=(8, 4 - 2 * (i == 2), 0)), kao=dict(ake=.15 if i == 2 else .85)) for i in range(4)], 'hanasu': [dict(po=tatu(B9, 0, L=(.10, -.34, .66), R=(.16, -.9, .2), haba=1.1, zen=3, kao=(4, -2, 4)), te=('hira', 'nigi'), ki=''), dict(po=tatu(B9, 2, L=(.10, -.48, .60), R=(.16, -.9, .2), haba=1.1, zen=5, kao=(4, 6, -3)), te=('hira', 'nigi'), ki='', kao=dict(ake=.15))],
      'utumuku': [dict(po=tatu(B9, 0, L=(.10, -.95, .1), R=(.10, -.95, .1), zen=9, kao=(-2, 24, 0)), kao=dict(ake=.15))], 'odoroku': [dict(po=tatu(B9, 0, L=(.42, -.10, .5), R=(.42, -.16, .5), zen=-8, kao=(6, -8, 0), y=0), te=('hira', 'hira'), ki='', kao=dict(ake=1.35, mayu=(1.9, -.2, .55)))],
      'aruku': [dict(po=aruku(B9, i, mae=6, L=(-.14, -.34, .60), R=(-.14, -.34, .60)), yaw=58) for i in range(6)], 'tomosu': [dict(po=tatu(B9, i * 2, L=(.12, .14 + .03 * i, .80), R=(.16, -.9, .1), haba=1.1, kao=(8, -10, 0)), ki='', tomo=1 + i) for i in range(2)]}

# ======== 孫（5）：星の柄の寝まき、亀のぬいぐるみ ========
B0 = dict(asi=15.5, dou=11.5, kata=4.0, kosi=2.0, ude=(5.7, 5.3), kubi=.9, atama=.96)
def g0(z, po, kao=None, te=('nigi', 'nigi'), kame='daku', tomo=0):
    h = Hone(z, **B0, **po); h.tr = .74; kao = kao or {}
    g = z.g()
    for n in 'LR': asi_(h, n, 'pija', (3.0, 2.8, 2.9), g=g, k=1.0); A = h.A[n]; yaw = h.po['a' + n][3] * (1 if n == 'L' else -1); pit = h.po['a' + n][4]; z.oku(Tr(*A), Ry(yaw), Rx(pit)); g3 = z.g(); z.tama((0, -1.3, 1.1), (1.7, 1.15, 2.6), 'hada2', g3, .5); z.__exit__()
    with z.oku(h.koshi): z.mawasi((0, -2.6, 0), (0, 3, .1), [5.2, 5.1, 5.0, 4.9, 4.8, 4.8], 'pija', g, 1.2, sz=.88)
    g = karada(h, 'pija', [5.6, 5.3, 5.1, 5.0, 4.6, 2.9], a=-2.2, sz=.86, hida=5, h0=.05); kataP(h, 'pija', (5.9, 1.8, 3.3), g, 1.2)
    with z.oku(h.mune):
        for s in (-1, 1): z.tuna([(s * 1.9, 12.0, -.6), (s * 2.1, 11.0, 2.4), (s * .4, 9.2, 4.0)], .8, 'eri', hira=1.4)
        for y in (1.2, 4.0, 6.8): z.tama((0, y, 4.55 - y * .06), .55, 'botan')
    for n in 'LR': sode(h, n, 'pija', (2.5, 2.5, 2.5), nagasa=.95, hr=1.2); d = nrm(h.W[n] - h.E[n]); z.bou(h.W[n] - d * .9, h.W[n] - d * .1, 2.45, 2.4, 'eri')
    tebukuro(h, te)
    if kame:
        W = h.W['L']; c, R = (((h.W['L'] + h.W['R']) / 2 + V3(.4, 1.2, 1.8), Ry(18) @ Rx(-62)) if kame == 'daku' else (W + V3(.6, -4.0, .8), Rz(-12) @ Rx(-80)))
        with z.oku(Tr(*c), R):
            z.tama((0, .9, 0), (4.5, 2.6, 5.1), 'koura'); z.tama((0, -.5, 0), (4.6, 1.3, 5.2), 'kameh'); z.tama((0, .8, 6.3), (2.2, 2.0, 2.3), 'kameh', 0, 0, me=1)
            for sx, sz_, r in ((-1, 3.0, 1.3), (1, 3.0, 1.3), (-1, -3.6, .95), (1, -3.6, .95)): z.tama((sx * 4.9, -.2, sz_), (2.0 * r, .8, 1.15 * r), 'kameh', rot=Ry(sx * 28))
    atama_(h, 1.6, ago=1.04, futo=1.04)
    with z.oku(h.atama, at_(h)):
        g = z.g(); z.tama((0, .9, -.6), (8.4, 8.0, 8.3), 'kami', g, .8); z.hako((.2, -4.2, 8.8), (6.2, 6.4, 6.5), 'kami', g=g, op=1); z.hako((0, -11.6, 0), (12, 6, 12), 'kami', g=g, op=1)
        for i, (x, y) in enumerate(((-5.4, -.6), (-3.0, .9), (-.5, .1), (2.0, 1.0), (4.4, 0), (6.2, -1.4))): z.tuna([(x * .7, 6.6, 5.4), (x, 3.6, 7.6), (x + .5, y, 7.6 - abs(x) * .18)], [1.4, 1.35, .25], 'kami', g, .7, tane=i)
        for i, (x, y, zz, l, a) in enumerate(((-2, 8.4, -1, 3.4, 110), (1.6, 8.6, -1.6, 4.2, 70), (-5.6, 5.8, -3, 3.4, 150), (5.6, 5.6, -3.4, 3.2, 30), (-7.4, 0, -4, 3.0, 190), (0, 7.4, -5, 3.0, 96), (-6.8, -4.0, -3.6, 2.8, 210), (7.0, -3.4, -3.8, 2.8, -24))): dx, dy = math.cos(math.radians(a)), math.sin(math.radians(a)); z.tuna([(x, y, zz), (x + dx * l * .5, y + dy * l * .6, zz), (x + dx * l + .4, y + dy * l - .4, zz)], [1.5, 1.1, .2], 'kami', g, .8, tane=i)
    if tomo: akari_te(h, 'L', tomo, 2.0)
    K = me_to(me='#3a2c44', me2='#8a6aa0', h=2.25, w=1.34, mx=3.55, my=-2.2, mayu=(1.0, -.2, .36), mayuC='#5a4040', kuti=('sen', .8, .05), hoo=.9); K.update(kao)
    def pija(N):
        N.v += .12 * shiwa(N.w * .30, 4) + .02; q = N.w; u = np.mod(q[:, 0] * 1. + 50, 4.6) - 2.3; r = np.floor((q[:, 0] + 50) / 4.6); v = np.mod(q[:, 1] + 2.3 * (r % 2), 4.6) - 2.3; a = np.arctan2(u, v); d = np.hypot(u, v); kasa(N, .95 * (d < 1.35 * (.62 + .38 * np.cos(a * 5))), '#ffe27a')
    def kameh(N): 
        if N.ud.get('me'):
            for s in (-1, 1): kasa(N, np.hypot(N.p[:, 0] - s * 1.3, N.p[:, 1] - .5) + (N.p[:, 2] < .3) * 9 < .58, '#1a1428')
    return dict(hada=(HADA['kodomo'], kao_(**K)), hada2=(HADA['kodomo'], None), pija=(iro('#5a72c0', .58, 1), pija), eri=(iro('#a8c0f0', .5, 1), None), botan=(iro('#fff2c0', .4, 1), None), koura=(iro('#58a868', .55, 1), lambda N: N.v.__iadd__(.10 - .34 * ((np.abs(np.mod(N.p[:, 2] + 1.6, 3.3) - 1.65) < .28) | (np.abs(np.abs(N.p[:, 0]) - 1.7) < .26)))), kameh=(iro('#c8e68c', .48, 1), kameh), kami=(iro('#5a4038', .62, 1), kami_), **AKARI)
_da = dict(L=(-.34, -.50, .56), R=(-.34, -.54, .54))
P0 = {'idle': [dict(po=tatu(B0, i, **(_da if i in (0, 3) else dict(L=(-.30, -.52, .56), R=(-.34, .42, .52), eR=(-1, -.5, 0))), kao=(-4, 6 * (i in (1, 2)), 4 * math.sin(i * PI / 2))), kao=dict(ake=(.45, .1, .1, .35)[i], mayu=(1.2, -.5, .36))) for i in range(4)], 'hanasu': [dict(po=tatu(B0, 0, **_da, kao=(4, -4, 5)), kao=dict(kuti=('a', 1.2, 1.0))), dict(po=tatu(B0, 2, **_da, kao=(4, 2, -4)))],
      'miageru': [dict(po=tatu(B0, i, **_da, zen=-4, kao=(2 + 4 * i, -26, 0)), kao=dict(kuti=('o', .8 + .3 * i, .9 + .4 * i), mi=(0, .35), ake=1.1)) for i in range(2)], 'yubi': [dict(po=tatu(B0, 0, L=(-.28, -.5, .56), R=(.16, .62, .70), zen=-5, kao=(4, -24, 0)), te=('nigi', 'yubi'), kao=dict(kuti=('a', 1.3, 1.1), mi=(0, .35)))], 'odoroku': [dict(po=tatu(B0, 0, L=(-.3, -.35, .6), R=(.4, -.05, .5), zen=-8, kao=(6, -8, 0), y=.3), te=('nigi', 'hira'), kao=dict(ake=1.2, kuti=('o', 1.1, 1.3)))], 'utumuku': [dict(po=tatu(B0, 0, **_da, zen=8, kao=(-2, 20, 0)), kao=dict(ake=.4, mayu=(1.0, -.6, .36)))],
      'aruku': [dict(po=aruku(B0, i, haba=.34, te=.3, ageru=.2, L=(.10, -.88, .2)), yaw=58, kame='sageru') for i in range(6)], 'tomosu': [dict(po=tatu(B0, i * 2, L=(.34, .34 + .04 * i, .74), R=(-.2, -.56, .5), zen=-3, kao=(0, -12, 0)), te=('nigi', 'nigi'), kame='', tomo=1 + i, kao=dict(kuti=('a', 1.0, .7))) for i in range(2)]}

def suwaru(B, i=0, mae=.34, usiro=.30, L=(-.12, -.50, .64), R=(-.16, -.54, .62), **k):
    A = B.get('asi', 29); ko = B.get('kosi', 2.7); s = iki(i, 4); d = dict(suwa=1, y=-(A - 4.6), zz=-A * usiro, zen=13, sori=-6, aL=asiP(B, 'L', ko * 1.1 + .7, A * mae, 10), aR=asiP(B, 'R', ko * 1.1 + .7, A * mae - 1.4, 10), tL=teP(B, 'L', *L), tR=teP(B, 'R', *R), kata_=.3 * s, eL=(.8, -.3, -.6), eR=(-.8, -.3, -.6), kL=(.22, 1, .5), kR=(-.22, 1, .5), kao=(6, -9 - 1.5 * i, 2)); d.update(k); return d
SUWA = {8: (B8, P8, dict(te=('nigi', 'nigi'))), 1: (B1, P1, dict(te=('hira', 'hira'), kao=dict(ake=.15))), 4: (B4, P4, dict(te=('nigi', 'nigi'), nooto='')), 6: (B6, P6, dict(te=('hira', 'hira'), hon='')), 5: (B5, P5, dict(te=('nigi', 'nigi'), hako='')), 2: (B2, P2, dict(te=('hira', 'hira'), ran='')), 3: (B3, P3, dict(te=('hira', 'nigi'))), 7: (B7, P7, dict(te=('nigi', 'nigi'), sao='')), 9: (B9, P9, dict(te=('nigi', 'nigi'), ki='')), 0: (B0, P0, dict(te=('nigi', 'nigi'), kame='daku'))}
for _k, (_B, _P, _o) in SUWA.items(): _P['suwaru'] = [dict(po=suwaru(_B, i), **_o) for i in range(2)]

MURA = {8: (g8, B8, P8), 1: (g1, B1, P1), 4: (g4, B4, P4), 6: (g6, B6, P6), 5: (g5, B5, P5), 2: (g2, B2, P2), 3: (g3, B3, P3), 7: (g7, B7, P7), 9: (g9, B9, P9), 0: (g0, B0, P0)}
def toru(k, na=None, yaw=36, **kw):
    """k 番の人の、ぜんぶのこま。返り：{名: [(色, 形)…]}"""
    f, B, P = MURA[k]; o = {}
    for a, L in P.items():
        if na and a not in na: continue
        o[a] = [miru.utu(f, **{'yaw': yaw, **kw, **p})[:2] for p in L]
    return o
if __name__ == '__main__':
    import sys, time
    t = time.time(); k = int(sys.argv[1]); na = sys.argv[2].split(',') if len(sys.argv) > 2 and sys.argv[2] != '-' else None; o = toru(k, na); L = [x for v in o.values() for x in v]; R = miru.sime(L); print(len(L), round(time.time() - t, 1)); miru.narabe(R, 36, 85, sc=int(sys.argv[3]) if len(sys.argv) > 3 else 3, kazu=int(sys.argv[4]) if len(sys.argv) > 4 else 8, out=_H + f_H + '/tmp/g{k}.png')

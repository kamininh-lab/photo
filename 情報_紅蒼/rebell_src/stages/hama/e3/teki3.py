# -*- coding: utf-8 -*-
"""敵。灯守（ひもり）・灯番（ひばん）・影たち。左を向く（右を向いた紅・蒼と向かいあう）"""
import os as _o; _R = _o.path.normpath(_o.path.dirname(_o.path.abspath(__file__)) + '/../../..'); _H = _R + '/stages/hama'      # rebell_src と、ここ（元の絵 e/src/・字体 e/ji/・途中の物 tmp/ は、手元だけ）
from hone import *
from kamae import *
import miru, re, json
from PIL import ImageDraw
def _mon():
    s = open(_R + '/stages/sora/so_mon.js', encoding='utf8').read(); a = json.loads(re.search(r'G\.UP\.MON\s*=\s*(\[.*?\]);', s, re.S).group(1)); n = 256; m = np.zeros((n, n), bool)
    for p in a: im = Image.new('1', (n, n)); ImageDraw.Draw(im).polygon([((p[i] / 1040 + 1) * n / 2, (p[i + 1] / 1040 + 1) * n / 2) for i in range(0, len(p), 2)], fill=1); m ^= np.asarray(im)
    return m
MON = _mon()
def mon(x, y, r):
    """帝国の紋章（主君の原画の線）。(x, y) が半径 r の中で、金の所なら真"""
    i = np.clip(((x / r + 1) * 128), 0, 255).astype(int); j = np.clip(((1 - y / r) * 128), 0, 255).astype(int); return MON[j, i] & (np.abs(x) < r) & (np.abs(y) < r)
def kizu(N, f, s, c, a=.8, th=.74, k=.5):
    """まだらな傷・さび。もり上がった所とふちに出る"""
    n = fbm(N.w * f, s); m = ss(th - .06, th + .02, n + k * .12 * (1 - N.ao)); kasa(N, a * m, c)
def kane(f=.0, s=0, hi=.34, m=.80, sabi=0, taki=0):
    """金物。まわりの空（上が明るい、下が暗い）をうつす"""
    def g(N):
        y = N.n[:, 1]; r = N.n @ nrm((-.35, .62, .75)); N.v += .10 * y + hi * ss(m, .965, r) - .10 * ss(.15, -.25, y) + .16 * ss(-.55, -.8, N.n[:, 0]) * (N.n[:, 2] < .6) + .05 * (mura(N.w * .6, s) - .5)
        if sabi: kizu(N, .32, s + 3, '#8a4630', .8 * sabi, .66); n = mura(N.w * np.array([1.1, .07, 1.1]), s + 8); kasa(N, .45 * sabi * ss(.66, .80, n) * (np.abs(N.n[:, 1]) < .7), '#7a4434')
    return g
def byou(z, pts, mat='kin', r=.7):
    for p in pts: z.tama(p, r, mat)
def yubi_te(z, W, d, x, mat='te_', r=1.0, kou='te_', g=0):
    """棒をにぎる、指のある手。W = にぎる所、d = 棒の向き、x = 手の甲の向き"""
    d = nrm(d); x = nrm(V3(*x) - d * (V3(*x) @ d)); y = np.cross(d, x); z.hako(W + x * 1.9 * r, (3.5 * r, 1.7 * r, 2.9 * r), kou, 1.1 * r, 0, 0, rot=_kai(d, x, y))
    for i in range(4):
        o = d * (2.7 - i * 1.8) * r; g = z.g(); a = W + o + x * 2.4 * r - y * 2.3 * r; b = W + o - x * .9 * r - y * 2.9 * r; c = W + o - x * 2.3 * r + y * .1 * r; e = W + o - x * 1.0 * r + y * 2.0 * r; z.bou(a, b, .98 * r, .95 * r, mat, g, .3); z.bou(b, c, .95 * r, .88 * r, mat, g, .3); z.bou(c, e, .88 * r, .74 * r, mat, g, .3); z.tama(a, 1.12 * r, kou)
    g = z.g(); z.bou(W + d * 2.4 * r + x * 1.6 * r + y * 1.8 * r, W + d * 3.9 * r + y * 2.6 * r - x * .4 * r, 1.05 * r, .95 * r, mat, g, .3); z.bou(W + d * 3.9 * r + y * 2.6 * r - x * .4 * r, W + d * 3.6 * r + y * .8 * r - x * 2.2 * r, .95 * r, .78 * r, mat, g, .3)
def _kai(d, x, y): M = np.eye(4); M[:3, 0] = d; M[:3, 1] = x; M[:3, 2] = y; return M if np.linalg.det(M[:3, :3]) > 0 else M @ np.diag([1, 1, -1, 1])
def moto_(z): return z.oku(np.eye(4))

BH = dict(asi=49, dou=40, kata=21.5, kosi=8.6, ude=(23, 22), kubi=2.0, atama=1.0, sune=.5)
def himori(z, po, hi=1.0, me=(0, 0), ph=0, sao=None, sd=(-.16, 1, .10), nigi=.0, te2='tare', yure=0, kire=0, nao=0):
    """灯守。po 姿勢、hi 灯の強さ（0 = 消えた）、me 目の光の向き、ph 布の波、sd 棒の向き、nigi 棒のどこをにぎるか、te2 左手（tare たらす／sao 棒をそえる／hira ひらく）、nao 1 = 町の人に灯しなおされた"""
    h = Hone(z, **BH, **po); iv = np.linalg.inv
    # ---- 足 ----
    for n, sg in (('L', 1), ('R', -1)):
        M, K, A = h.M[n], h.K[n], h.A[n]; d = K - M; z.bou(M + d * .05, K, 7.0, 6.2, 'tetu2', 0); z.mawasi(M + d * .20, M + d * .86, [8.8, 9.0, 8.4], 'tetu', 0, 0, ore=1); z.mawasi(M + d * .74, M + d * .84, [8.9, 9.2, 8.8], 'kin', 0, 0, ore=1); e = A - K; z.mawasi(K + e * .06, K + e * 1.0, [7.4, 8.8, 8.9, 9.2, 10.4, 11.2], 'tetu', 0); z.mawasi(K + e * .70, K + e * .82, [10.4, 11.0, 10.9], 'kin', 0, ore=1); z.mawasi(K + e * .30, K + e * .38, [9.5, 9.7], 'tetu2', 0, ore=1)
        fr = nrm(np.cross(e, V3(1, 0, 0))) * -1; fr = fr if fr[2] > 0 else -fr; z.tama(K + fr * 4.0 + V3(0, .8, 0), (6.6, 6.4, 5.4), 'beni'); z.wa(K + fr * 8.2 + V3(0, .9, 0), 2.9, .7, 'kin', rot=Rx(90)); z.tama(K + fr * 8.6 + V3(0, .9, 0), (1.7, 1.7, 1.3), 'kin')
        yaw = h.po['a' + n][3] * sg; pit = h.po['a' + n][4] if len(h.po['a' + n]) > 4 else 0
        with z.oku(Tr(*A), Ry(yaw), Rx(pit)):
            g = z.g(); z.tama((0, -1.6, -1.0), (8.6, 7.2, 9.0), 'tetu', g, 2.0); z.tama((0, -3.8, 7.0), (8.8, 5.6, 10.0), 'tetu', g, 2.4); z.hako((0, -12, 0), (20, 4.0, 30), 'tetu', g=g, op=1); z.hako((0, -7.4, 4.0), (9.2, 1.5, 13.4), 'tetu2', 1.0); z.mawasi((0, -6.0, 11.0), (0, -.6, 9.6), [8.0, 7.4, 5.6], 'beni', 0, 0, sz=.80); z.wa((0, -5.2, 11.0), 8.1, .7, 'kin', sz=.80)
            byou(z, [(sg * -8.5, -4.2, 1), (sg * 8.5, -4.2, 1), (sg * 8.4, -4.2, 6), (sg * -8.4, -4.2, 6)], 'kin', .85)
            for i, (x, y, zz, r) in enumerate(((7.0, -5.0, 11.0, 1.7), (4.2, -5.2, 15.6, 1.4), (8.6, -4.8, 3.2, 1.3), (-6.6, -5.1, 12.4, 1.5), (-8.4, -4.0, -3, 1.4), (-3.0, -5.3, 16.4, 1.2))): z.mawasi((x, y - .6, zz), (x * 1.06, y + r * 1.0, zz * 1.03), [r, r * .8, r * .42], 'fuji', 0, 0)
    # ---- 腰と、たれ ----
    with z.oku(h.koshi):
        z.mawasi((0, -4.5, 0), (0, 8, 0), [11.5, 13.5, 14.6, 14.0, 12.5], 'tetu2', 0, sz=.80); z.mawasi((0, 5.2, 0), (0, 10.4, 0), [15.6, 16.2, 15.8], 'kin', 0, 0, sz=.80, ore=1); z.mawasi((0, 6.6, 0), (0, 9.0, 0), [16.5, 16.7, 16.5], 'beni', 0, 0, sz=.80, ore=1)
        z.mawasi((0, 7.8, 12.0), (0, 7.8, 14.9), [5.6, 5.4, 4.4], 'kin', 0, 0, ore=1, yoko=(1, 0, 0), mon=1)
        z.nuno((0, 5.0, 13.4), 11.4, 13.4, 31 - kire * 4, 'nuno', t=.7, n=2.4, fuka=1.7, ph=ph, sori=6.0 + yure, yoko=-yure * .6, maru=-.045, giza=4.2, gn=3.4, tane=1.0)
        for s in (-1, 1): z.hako((s * 12.6, -1.2, 5.4), (4.6, 7.6, 1.2), 'tetu', .9, rot=Ry(s * 52) @ Rz(s * 5) @ Rx(-5), tx=-.12); z.hako((s * 13.1, -8.4, 5.6), (5.0, 1.1, 1.5), 'kin', .5, rot=Ry(s * 52) @ Rz(s * 5) @ Rx(-5)); z.hako((s * 15.4, -1.0, -2.8), (4.4, 7.2, 1.2), 'beni', .9, rot=Ry(s * 104) @ Rx(-6), tx=-.12); z.hako((s * 16.0, -7.9, -2.9), (4.8, 1.0, 1.4), 'kin', .5, rot=Ry(s * 104) @ Rx(-6))
        # 町の人がむすんだ、縄・びん玉・お守り
        z.tuna([(-13.8, 9.2, 5.4), (-7.4, 3.4, 13.6), (1, 1.2, 15.8), (9.2, 3.0, 13.2), (14.6, 8.6, 5.0)], 1.05, 'nawa')
        for i, (x, y, zz, r, m) in enumerate(((-9.0, .1, 14.2, 3.1, 'dama1'), (8.4, -1.6, 14.9, 3.6, 'dama2'), (12.6, 1.0, 11.0, 2.4, 'dama1'))):
            z.tama((x, y - r * .4, zz), r, m); z.wa((x, y - r * .4, zz), r, .34, 'nawa', rot=Rx(90)); z.wa((x, y - r * .4, zz), r, .34, 'nawa', rot=Rz(90) @ Rx(20)); z.bou((x, y + r * .5, zz), (x, y + r + 1.4, zz - .6), .7, .5, 'nawa')
        for i, (x, zz, a) in enumerate(((-4.6, 15.6, 6), (3.6, 16.2, -8))): z.ita((x, -3.0 - i, zz), [(-1.9, -2.6), (1.9, -2.6), (1.9, 1.6), (0, 3.0), (-1.9, 1.6)], .45, 'fuda', rot=Rz(a)); z.bou((x, .2 - i, zz), (x, 2.0, zz - .6), .32, .32, 'beni')
    # ---- 胸 ----
    with z.oku(h.mune):
        z.mawasi((0, 7.4, 0), (0, 38.5, 0), [14.6, 16.0, 19.0, 21.4, 19.6, 11.5], 'tetu', 0, sz=.74, kado=0); z.mawasi((0, 9.6, 0), (0, 12.2, 0), [16.0, 16.6, 16.5], 'kin', 0, 0, sz=.76, ore=1)
        g = z.g(); z.tama((0, 27.0, 7.0), (15.5, 11.5, 11.6), 'tetu', g, 1); z.ita((0, 24.5, 14.2), [(-9.6, 9.0), (9.6, 9.0), (7.4, -5.5), (0, -12.5), (-7.4, -5.5)], 3.4, 'siro', rot=Rx(-5), maru=.8); z.ita((0, 24.5, 13.6), [(-10.9, 10.3), (10.9, 10.3), (8.5, -6.2), (0, -14.2), (-8.5, -6.2)], 3.2, 'kin', rot=Rx(-5), maru=.6)
        byou(z, [(-8.2, 32.0, 17.2), (8.2, 32.0, 17.2), (-6.4, 20.0, 17.9), (6.4, 20.0, 17.9), (0, 14.2, 18.2)], 'kin', .8)
        z.mawasi((0, 26.0, 16.0), (0, 26.0, 19.8), [6.3, 6.1, 5.2], 'kin', 0, 0, ore=1, yoko=(1, 0, 0)); z.tama((0, 26.0, 18.4), (4.5, 4.5, 2.6), 'hi' if hi else 'kie', 0, 0, toge=1)
        for s in (-1, 1):
            for i in range(3): z.hako((s * 13.6, 17.6 + i * 3.0, 11.2), (2.9, .62, 1.0), 'kin', .3, rot=Ry(s * 40) @ Rz(s * 8))
        z.mawasi((0, 36.0, 0), (0, 41.5, 0), [14.2, 12.0, 11.2, 11.8], 'kin', 0, 0, sz=.82, ore=1); z.mawasi((0, 38.2, 0), (0, 44.5, .3), [9.6, 9.0, 9.4, 9.0], 'tetu2', 0, 0)
        # 外とう
        mz = z.g(); z.mawasi((0, 30.5, -2.0), (0, 40.0, -1.0), [21.5, 20.6, 17.0, 12.4], 'manto', mz, 2.0, sz=.72, usu=.7, hida=7, h0=.05); z.hako((0, 34, 16), (30, 12, 15.0), 'manto', g=mz, op=1)
        z.nuno((1.0, 36.5, -13.6), 19.0, 26.0, 78 - kire * 8, 'manto', t=.8, n=4.2, fuka=2.6, ph=ph + .7, sori=-9 - yure, yoko=3 + yure * 2.2, maru=.018, giza=7.5, gn=6, tane=2.4)
    for n, sg in (('L', 1), ('R', -1)):
        S, E, W = h.S[n], h.E[n], h.W[n]; d = E - S; e = W - E
        z.tama(S, 7.2, 'tetu2'); z.bou(S, E, 5.6, 5.0, 'tetu2'); z.mawasi(S + d * .30, S + d * .84, [6.3, 6.7, 6.2], 'tetu', 0, 0); z.mawasi(S + d * .78, S + d * .88, [6.6, 6.9, 6.5], 'kin', 0, 0, ore=1)
        z.tama(E, 5.9, 'tetu'); ax = nrm(np.cross(d, e)) if np.linalg.norm(np.cross(d, e)) > 1 else V3(0, 0, 1); ax = ax if ax[2] > 0 else -ax; z.bou(E + ax * 3.6, E + ax * 6.4, 3.3, 2.9, 'kin')
        z.mawasi(E + e * .16, E + e * .90, [5.4, 6.4, 6.3, 6.2, 7.5], 'tetu', 0, 0); z.mawasi(E + e * .50, E + e * .62, [7.0, 7.3, 7.1], 'beni', 0, 0, ore=1); z.mawasi(E + e * .84, E + e * .95, [7.9, 8.3, 8.0], 'kin', 0, 0, ore=1)
        # 肩あて。三枚がさね
        q = nrm((S - h.E[n]) * .42 + (V3(*(h.mune[:3, 0])) * sg) * 9 + V3(0, 9, 2)); M = _muki3(q, h.mune[:3, 2]); c = S + q * 1.2
        with z.oku(Tr(*c) @ M):
            for i, (r, y, m) in enumerate(((14.6, -3.6, 'beni'), (13.4, .2, 'beni'), (11.2, 4.0, 'beni'))):
                g = z.g(); z.tama((0, y - 3.5, 0), (r, r * .80, r * .96), m, g); z.hako((0, y - 13.6, 0), (30, 13.4, 30), m, g=g, op=1); z.wa((0, y + .1, 0), r * 1.0, .85, 'kin', sz=.96)
            z.tama((0, 9.6, 0), (3.4, 2.6, 3.4), 'kin'); byou(z, [(math.sin(a) * 14.3, -2.0, math.cos(a) * 13.7) for a in np.arange(0, 2 * PI, .52)], 'kin', .72); z.sirusi('kata' + n, (0, 0, 0))
    # ---- 頭：灯台の灯室 ----
    kao = h.atama @ Tr(0, -8.2, -.6)
    with z.oku(kao):
        z.mawasi((0, -3.5, 0), (0, 1.2, 0), [9.5, 12.5, 15.6], 'tetu', 0, 0, kado=8); z.mawasi((0, 1.0, 0), (0, 3.0, 0), [18.6, 18.9, 18.3], 'kin', 0, 0, kado=8, ore=1); z.mawasi((0, 2.6, 0), (0, 3.9, 0), [17.2, 17.2], 'tetu2', 0, 0, kado=8, ore=1)
        for i in range(16): a = i * PI / 8 + PI / 8 * .0; r = 17.6 if i % 2 == 0 else 17.0; z.bou((math.sin(a) * r, 2.6, math.cos(a) * r), (math.sin(a) * r, 9.0, math.cos(a) * r), .42, .42, 'kin')
        z.wa((0, 9.0, 0), 17.5, .62, 'kin'); z.wa((0, 6.0, 0), 17.4, .34, 'kin')
        z.mawasi((0, 3.6, 0), (0, 25.0, 0), [12.3, 12.6, 12.6, 12.3], 'garasu', 0, 0, kado=8, lens=1)
        for i in range(8):
            a = (i + .5) * PI / 4; r = 13.3; z.bou((math.sin(a) * r, 3, math.cos(a) * r), (math.sin(a) * r, 25.5, math.cos(a) * r), .95, .95, 'tetu2')
        z.mawasi((0, 23.6, 0), (0, 26.2, 0), [14.2, 15.0, 15.4], 'kin', 0, 0, kado=8, ore=1); z.mawasi((0, 25.6, 0), (0, 29.4, 0), [20.8, 19.6, 17.0], 'beni', 0, 0, kado=8, ore=1); z.mawasi((0, 24.9, 0), (0, 26.2, 0), [21.4, 21.2], 'kin', 0, 0, kado=8, ore=1); z.mawasi((0, 29.0, 0), (0, 40.5, 0), [17.0, 12.6, 8.8, 6.2, 4.8, 4.2], 'beni', 0, 0, kado=8)
        for i in range(8): a = (i + .5) * PI / 4; z.tuna([(math.sin(a) * 18.4, 29.6, math.cos(a) * 18.4), (math.sin(a) * 11.6, 33.6, math.cos(a) * 11.6), (math.sin(a) * 6.4, 37.4, math.cos(a) * 6.4), (math.sin(a) * 4.6, 40.4, math.cos(a) * 4.6)], .72, 'kin')
        z.mawasi((0, 40.0, 0), (0, 43.0, 0), [5.6, 5.9, 4.6], 'kin', 0, 0, ore=1); z.tama((0, 45.2, 0), (3.6, 3.3, 3.6), 'kin'); z.bou((0, 48, 0), (0, 57.5, 0), .7, .5, 'kin'); z.tama((0, 57.6, 0), 1.25, 'kin')
        with z.oku(Tr(0, 51.6, 0), Ry(26 + yure * 6)):      # 風見の亀（もとの灯台の物）
            z.bou((-9.5, 0, 0), (10, 0, 0), .55, .55, 'rokusyo'); z.tama((-.6, 2.9, 0), (5.6, 2.9, 1.9), 'rokusyo'); z.tama((-7.2, 2.4, 0), (2.2, 1.7, 1.4), 'rokusyo'); z.bou((-3.4, 1.5, .6), (-7.0, -3.4, 1.2), 1.3, .7, 'rokusyo'); z.bou((3.0, 1.4, .5), (6.0, -1.9, .9), 1.1, .6, 'rokusyo'); z.ita((10, 0, 0), [(0, -2.2), (4.0, 0), (0, 2.2)], .5, 'rokusyo')
    # ---- 棒と、つり灯り ----
    W = h.W['R']; d = nrm(sd); dz = nrm(h.W['R'] - h.E['R']); G = W + dz * 3.2; a = G - d * (52 + nigi); b = G + d * (58 - nigi); k_ = max(0, (.9 - a[1]) / max(d[1], .2)) if d[1] > .3 else 0; a = a + d * k_; b = b + d * k_; z.bou(a, b, 1.55, 1.35, 'ki'); z.mawasi(a - d * .8, a + d * 5, [1.0, 2.1, 2.0], 'kin', 0, 0, ore=1)
    for t in (.24, .62, .80, .93): z.mawasi(a + (b - a) * t - d * 1.1, a + (b - a) * t + d * 1.1, [2.0, 2.25, 2.0], 'kin', 0, 0, ore=1)
    sx = nrm(V3(-1, 0, .55) - d * (V3(-1, 0, .55) @ d)); p1 = b + d * 7 + sx * 1.5; p2 = b + d * 9 + sx * 9.5; p3 = b + d * 2.5 + sx * 13.5; z.tuna([b - d * 1, p1, p2, p3], [1.4, 1.35, 1.1, .8], 'kin'); z.tama(p3, 1.35, 'kin'); gr = V3(*(iv(z.T)[:3, :3] @ V3(yure * .10, -1, 0))); gr = nrm(gr); c = p3 + gr * 10.5; lx = nrm(np.cross(gr, V3(0, 0, 1))); M = np.eye(4); M[:3, 0] = -lx; M[:3, 1] = -gr; M[:3, 2] = np.cross(-lx, -gr); M[:3, 3] = c; z.bou(p3, p3 + gr * 3.4, .4, .4, 'tetu2')
    with z.oku(M):
        z.wa((0, 7.4, 0), 1.5, .45, 'kin', rot=Rx(90)); z.mawasi((0, 3.4, 0), (0, 7.2, 0), [7.6, 5.4, 3.0, 1.5], 'beni', 0, 0, kado=6); z.mawasi((0, 2.8, 0), (0, 3.9, 0), [7.9, 7.8], 'kin', 0, 0, kado=6, ore=1); z.mawasi((0, -6.0, 0), (0, 3.4, 0), [4.9, 5.7, 5.6, 5.2], 'garasu', 0, 0, kado=6, kodomo=1)
        for i in range(6): a_ = (i + .5) * PI / 3; z.bou((math.sin(a_) * 5.5, -6, math.cos(a_) * 5.5), (math.sin(a_) * 6.1, 3.2, math.cos(a_) * 6.1), .5, .5, 'tetu2')
        z.mawasi((0, -7.6, 0), (0, -5.6, 0), [4.4, 6.0, 6.0], 'kin', 0, 0, kado=6, ore=1); z.tama((0, -8.4, 0), 1.2, 'kin'); z.sirusi('tomo', (0, -1.5, 0))
    yubi_te(z, G, d, nrm(V3(-.5, .1, .9)) * 1.0 if te2 != 'sao' else V3(-.2, .3, .9), r=1.22)
    if te2 == 'sao': G2 = h.W['L'] + nrm(h.W['L'] - h.E['L']) * 3.2; q = G + d * ((G2 - G) @ d); yubi_te(z, q, d, V3(.5, .4, .8), r=1.22)
    else:
        W2 = h.W['L']; e = nrm(W2 - h.E['L']); x = nrm(np.cross(e, V3(0, 0, 1)) + 1e-3); y = np.cross(e, x); z.hako(W2 + e * 3.4, (2.1, 3.6, 3.3), 'te_', 1.2, rot=_kai(x, e, y)); k = .15 if te2 == 'hira' else .62
        for i in range(4):
            o = y * (2.9 - i * 1.95); g = z.g(); p = W2 + e * 6.6 + o; u = nrm(e * (1 - k * .5) + x * k * .8); v = nrm(e * (1 - k) + x * k * 1.4); z.bou(p, p + u * 3.7, 1.2, 1.1, 'te_', g, .3); z.bou(p + u * 3.7, p + u * 3.7 + v * 3.2, 1.1, .78, 'te_', g, .3); z.tama(p, 1.4, 'te_')
        g = z.g(); z.bou(W2 + e * 2.4 + y * 3.2, W2 + e * 5.2 + y * 5.0 + x * 1.0, 1.25, 1.1, 'te_', g, .3); z.bou(W2 + e * 5.2 + y * 5.0 + x, W2 + e * 8.0 + y * 4.6 + x * 2.4, 1.1, .8, 'te_', g, .3)
    return himori_iro(hi, me, nao)
def _muki3(y, zz): y = nrm(y); x = nrm(np.cross(y, zz)); w = np.cross(x, y); M = np.eye(4); M[:3, 0] = x; M[:3, 1] = y; M[:3, 2] = w; return M
def himori_iro(hi, me, nao=0):
    HI = ['#fffdf0', '#fff2b8', '#ffd866', '#ffb030', '#e8782a', '#8a3a2c'] if not nao else ['#fffdf4', '#fff0c8', '#ffdc9a', '#ffbe74', '#f08c58', '#8a4a4a']
    def nuru(N, d, k=1.0, kage=None):
        t = np.clip(d, 0, 1) * 5; i = np.minimum(t.astype(int), 4); f = ss(.3, .7, t - i)[:, None]; C = np.array([hx(c) for c in HI]); c = C[i] * (1 - f) + C[i + 1] * f; kasa(N, np.ones(len(N.v)), '#000000'); N.rgb[:, :3] = c * k; N.em = np.full(len(N.v), 1.0)
    def garasu(N):
        q = N.p; a = np.arctan2(q[:, 0], q[:, 2])
        if N.ud.get('kodomo'):
            if hi: nuru(N, np.hypot(N.n[:, 0] * 3.0, q[:, 1] + 1.4) / 9.5 - .04)
            else: N.v = N.v * .6 + .22 * ss(.55, .8, N.n @ nrm((-.5, .5, .6)))
            return
        y = q[:, 1] - 11.0; u = (a - me[0]); u = (u + PI) % (2 * PI) - PI; d = np.hypot(u * 11.5, (y - me[1]) * 1.0)
        pr = np.abs(np.mod(y - me[1] + 1.25, 2.5) - 1.25); w = np.mod((a + PI / 8) / (PI / 4), 1)
        if hi:
            e = d / 20; e = e + .10 * (pr < .38) * (d > 4.4) + .16 * ss(.30, .5, np.abs(w - .5)); ring = (np.abs(d - 5.2) < .55) | (np.abs(d - 8.4) < .42); e = np.where(ring, e + .22, e); e = np.where(d < 3.6, 0, e); nuru(N, e / max(hi, .45) if hi < 1 else e, 1.0 if hi >= 1 else .55 + .45 * hi)
        else: N.v = N.v * .5 + .05 + .30 * ((np.abs(u * 11 - y * .55 - 5) < 1.4) | (np.abs(u * 11 - y * .55 - 8.6) < .6)) + .10 * (pr < .4) - .05
    def hi_maru(N): nuru(N, np.hypot(N.p[:, 0], N.p[:, 1]) / 6.5)
    def beni(N): kane(0, 3, .30, .82)(N); kizu(N, .42, 11, '#5a1a30', .6, .70); kizu(N, .9, 17, '#ffb8a8', .55, .78)
    def siro(N):
        kane(0, 5, .12, .86)(N); n = mura(N.w * np.array([.9, .08, .9]), 21); kasa(N, .62 * ss(.58, .74, n) * ss(6, -8, N.p[:, 1]), '#b0683c'); kizu(N, .36, 9, '#9a5a3c', .7, .68)
    def nuno(N): N.v += .20 * np.sin(N.w[:, 0] * .0 + N.p[:, 0] * .82 + 1.2) * .5 + .10 * shiwa(N.w * np.array([.30, .09, .30]), 4); y = -N.p[:, 1]; kasa(N, 1.0 * (np.abs(np.abs(N.p[:, 0]) - (9.9 + y * .06)) < .65), '#f2c25a'); kasa(N, 1.0 * mon(N.p[:, 0], N.p[:, 1] + 16.0, 7.4), '#f6cf6a'); kasa(N, .5 * ss(20, 30, y) * mura(N.w * .5, 3), '#4a1030')
    def manto(N): N.v += .12 * shiwa(N.w * np.array([.16, .05, .16]), 14) - .06; y = -N.p[:, 1]; kasa(N, .55 * ss(30, 74, y), '#2a1038')
    def kin(N):
        kane(0, 7, .42, .78)(N)
        if N.ud.get('mon'): kasa(N, .95 * mon(N.p[:, 0], N.p[:, 2], 5.0), '#8a1c3c')
    def ki(N): N.v += .22 * (mura(N.p * np.array([1.6, .16, 1.6]), 4) - .5)
    k = {'beni': (iro('#c2203e' if not nao else '#c23a48', .68, .8), beni), 'kin': (iro('#dfa23e', .66, 1.1), kin), 'tetu': (iro('#7c8aa8', .68, 1.1), kane(0, 1, .36, .80, .8)), 'tetu2': (iro('#3f4862', .62, 1), kane(0, 2, .30, .82, .3)), 'te_': (iro('#93a0ba', .68, 1.1), kane(0, 6, .30, .80)), 'siro': (iro('#e4ddd2', .50, 1, cool=.8), siro), 'nuno': (iro('#c42a48', .62, .9), nuno), 'manto': (iro('#8a1f48', .62, .8), manto), 'ki': (iro('#9a6a3e', .64, .9), ki), 'nawa': (iro('#c2a06c', .62, 1), lambda N: N.v.__iadd__(.24 * np.sin((N.w[:, 0] - N.w[:, 1]) * 2.6 + N.n[:, 2] * 2))), 'dama1': (iro('#3f9a8a', .62, 1.2), hikari_(.55, .66)), 'dama2': (iro('#4a7fc0', .62, 1.2), hikari_(.55, .66)), 'fuda': (iro('#e6cfa0', .55, 1), lambda N: kasa(N, .8 * ((np.abs(N.p[:, 0]) < .34) & (np.abs(N.p[:, 1] + .6) < 1.6)), '#7a2a30')), 'fuji': (iro('#d9cfc2', .55, 1), lambda N: N.v.__iadd__(.24 * np.sin(np.arctan2(N.p[:, 0], N.p[:, 2]) * 7))), 'rokusyo': (iro('#5fa68e', .6, 1), None), 'garasu': (iro('#3a4666', .6, 1), garasu), 'hi': (iro('#ffd070'), hi_maru), 'kie': (iro('#3a2436', .6, 1), hikari_(.4, .7))}
    return k
def hikari_(a=.26, m=.84): return lambda N: N.v.__iadd__(a * ss(m, .97, N.n @ nrm((-.35, .62, .75))))
def _as(s, x, z, yaw, pit=0, y=5.6): return (s * x, y, z, yaw, pit)
def hp(**k): d = dict(lk=.875, aL=_as(1, 13.0, -2, 16), aR=_as(-1, 13.0, 5, 20), tL=(27, 4, 7, 1), tR=(-28, 12, 21, 1), eL=(1, -.2, -.9), eR=(-1, -.3, -.5), y=-1.5, zen=3); d.update(k); return d
def _ih(i): s = math.sin(i * PI / 2); return dict(po=hp(y=-1.5 - 1.1 * s, zen=3 + 1.2 * s, kata_=.9 * s, tL=(27, 4 + .8 * s, 7, 1), tR=(-28, 12 + 1.1 * s, 21, 1)), ph=i * PI / 2, yure=1.0 * math.sin(i * PI / 2 + .8))
_hiza = dict(y=-25, lk=.875, aL=_as(1, 13, -25, 14, 48, 7), aR=_as(-1, 15, 17, 24), kL=(.1, -1, .25), kR=(-.1, 1, .7))
PH = {'idle': [_ih(i) for i in range(4)],
      'kama': [dict(po=hp(y=-3, zen=-10, neji=26, kao=(-16, 4, 0), tR=(-16, 52, 2, 1), tL=(18, 48, 12, 1), eR=(-1, .3, -.6), eL=(1, .2, -.3), aL=_as(1, 14, -7, 18), aR=_as(-1, 14, 8, 24)), sd=(.58, .50, -.64), nigi=-18, te2='sao', ph=1.2, yure=-2.5, me=(.1, 1)),
               dict(po=hp(y=-5, zen=12, neji=-8, kao=(4, -2, 0), tR=(-14, 42, 24, 1), tL=(12, 32, 22, 1), eR=(-1, .2, -.3), eL=(1, -.1, -.3), aL=_as(1, 14, -10, 18, 10), aR=_as(-1, 15, 14, 24)), sd=(-.30, .68, .67), nigi=-20, te2='sao', ph=2.6, yure=3.5, me=(0, 0)),
               dict(po=hp(y=-10, zen=27, neji=-22, kao=(10, -14, 0), tR=(-18, 15, 26, 1), tL=(8, 8, 20, 1), eR=(-1, .1, -.3), eL=(1, -.1, -.3), aL=_as(1, 14, -14, 18, 16), aR=_as(-1, 16, 19, 24)), sd=(-.66, -.16, .73), nigi=-18, te2='sao', ph=3.8, yure=4.5, me=(0, -2))],
      'utu': [dict(po=hp(y=-4, zen=12, kao=(0, 2, 0), tL=(14, 20, 27, 1), eL=(1, -.4, -.3), aL=_as(1, 14, -7, 18)), hi=.8, te2='hira', ph=.6, yure=-1, me=(0, 0)), dict(po=hp(y=-5, zen=17, kao=(0, 2, 0), tL=(19, 24, 28, 1), eL=(1, -.3, -.4), aL=_as(1, 14, -9, 18)), hi=1.25, te2='hira', ph=1.8, yure=1, me=(0, 0)), dict(po=hp(y=-3, zen=-5, kao=(0, -4, 0), tL=(26, 16, 20, 1), eL=(1, -.3, -.6), aL=_as(1, 14, -9, 18)), hi=1.5, te2='hira', ph=3.0, yure=3, me=(0, 0))],
      'yobu': [dict(po=hp(y=-1, zen=-4, kao=(4, -10, 0), tR=(-24, 42, 20, 1), eR=(-1, -.3, -.3), tL=(36, 22, 10, 1), eL=(1, -.5, -.4)), sd=(-.06, 1, .05), nigi=2, te2='hira', ph=.8, yure=-1.5, me=(0, 3)), dict(po=hp(y=0, zen=-8, kao=(6, -16, 0), tR=(-23, 52, 16, 1), eR=(-1, -.3, -.3), tL=(40, 30, 6, 1), eL=(1, -.5, -.4)), sd=(.02, 1, .02), nigi=4, te2='hira', ph=2.2, yure=2, me=(0, 3))],
      'mamoru': [dict(po=hp(y=-8, zen=12, neji=10, kao=(-4, 6, 0), tR=(-16, 24, 27, 1), tL=(17, 18, 26, 1), eR=(-1, -.2, -.2), eL=(1, -.3, -.2), aL=_as(1, 15, -6, 20), aR=_as(-1, 15, 9, 24)), sd=(-.90, .36, .22), nigi=4, te2='sao', ph=.4, yure=.5)],
      'hurt': [dict(po=hp(y=-4, zen=-14, neji=14, yoko=-5, kao=(-12, -12, 10), tR=(-30, 20, 14, 1), tL=(33, 16, 4, 1), eL=(1, .1, -.6), aL=_as(1, 14, -12, 18), aR=_as(-1, 13, 8, 20, -14)), hi=.55, te2='hira', sd=(-.34, .94, .05), ph=3.4, yure=-4), dict(po=hp(y=-6, zen=-8, neji=10, yoko=-3, kao=(-8, -2, 6), tR=(-29, 15, 18, 1), tL=(30, 8, 8, 1), aL=_as(1, 14, -12, 18), aR=_as(-1, 13, 8, 20)), hi=.75, sd=(-.26, .97, .05), ph=4.6, yure=3)],
      'kuzu': [dict(po=hp(**{**_hiza, 'y': -20}, zen=18, kao=(0, 14, 5), tR=(-25, 22, 24, 1), tL=(20, 0, 20, 1), eL=(1, .1, -.4)), hi=.5, sd=(-.22, .97, .10), nigi=-2, ph=.9, yure=-2, me=(.1, -3)), dict(po=hp(**{**_hiza, 'y': -21}, zen=21, kao=(0, 17, 6), tR=(-25, 21, 24, 1), tL=(20, -1, 20, 1), eL=(1, .1, -.4)), hi=.32, sd=(-.22, .97, .10), nigi=-2, ph=2.3, yure=1, me=(.1, -4))],
      'down': [dict(po=hp(**_hiza, zen=27, kao=(0, 24, 8), tR=(-22, 12, 25, 1), tL=(20, -6, 15, 1), eL=(1, .1, -.5)), hi=0, sd=(-.40, .90, .18), nigi=-4, ph=.3, yure=0)],
      'tomoru': [dict(po=hp(y=-1 - .9 * math.sin(i * PI / 2), zen=-1 + .8 * math.sin(i * PI / 2), kao=(4, -6, 0), tL=(26, 3, 8, 1), tR=(-27, 15 + math.sin(i * PI / 2), 21, 1)), nao=1, hi=1, ph=i * PI / 2, yure=.9 * math.sin(i * PI / 2 + .8), me=(0, 2)) for i in range(4)],
      'kazasu': [dict(po=hp(y=0, zen=-7, kao=(6, -14, 0), tR=(-23, 52, 16, 1), eR=(-1, -.3, -.3), tL=(30, 10, 10, 1)), nao=1, hi=1.25, sd=(.02, 1, .02), nigi=4, ph=i * 1.5, yure=1.5 - 3 * i, me=(0, 3)) for i in range(2)]}
_suwa = dict(y=-36, zz=-14, lk=.875, aL=_as(1, 17, 19, 24), aR=_as(-1, 17, 23, 26), kL=(.5, 1, .4), kR=(-.5, 1, .4), eL=(1, .1, -.4), eR=(-1, .1, -.4))
def _yasu(i): u = i / 5; return dict(po=hp(**_suwa, zen=9 + 7 * u, kao=(0, -10 + 26 * u, 5 * u), tR=(-21, 12 - 3 * u, 30, 1), tL=(20, 6 - 3 * u, 30, 1)), nao=1, hi=(1, .8, .55, .34, .18, 0)[i], sd=(-.20, .97, .06), nigi=-3, ph=.5 + .3 * i, yure=.6 - .2 * i, me=(0, (4, 3, 1, -1, -3, -4)[i]))
PH['yasumu'] = [_yasu(i) for i in range(6)]      # 砂に腰をおろし、灯りを しずかに落とす
HW = dict(yaw=-34, pit=7, W=214, H=212, ax=124, ay=200, ss_=5)

# ======== 灯番（ひばん）：町を見まわる、羽のある灯り ========
def hiban(z, hane=0, hiraki=1.0, hi=1.0, kata=0, mae=0, ude=0, yure=0, oti=0):
    """hane 羽の角（上が正）、hiraki 目のしぼり 0〜1、hi 明るさ、kata 横のかたむき、mae 前へのかたむき、ude つめの開き"""
    with z.oku(Tr(0, 34, 0), Rz(kata), Rx(mae)):
        z.mawasi((0, -11, 0), (0, 10.5, 0), [9.2, 10.4, 10.8, 10.2], 'garasu', 0, 0, kado=6, ban=1)
        for i in range(6): a = (i + .5) * PI / 3; z.bou((math.sin(a) * 10.2, -11, math.cos(a) * 10.2), (math.sin(a) * 11.5, 10.8, math.cos(a) * 11.5), .85, .85, 'kin')
        # 目：しぼり羽のあるレンズ
        z.mawasi((0, .5, 7.6), (0, .5, 12.6), [8.6, 8.4, 7.2], 'kin', 0, 0, ore=1, yoko=(1, 0, 0)); z.tama((0, .5, 11.6), (6.1, 6.1, 2.6), 'me', 0, 0); z.wa((0, .5, 12.4), 6.5, .7, 'tetu2', rot=Rx(90)); byou(z, [(math.sin(a) * 7.8, .5 + math.cos(a) * 7.8, 12.0) for a in np.arange(.26, 2 * PI, PI / 4)], 'tetu2', .62)
        # 屋根
        z.mawasi((0, 10.2, 0), (0, 12.2, 0), [13.6, 14.6, 14.4], 'kin', 0, 0, kado=6, ore=1); z.mawasi((0, 11.8, 0), (0, 22.5, 0), [16.2, 11.6, 8.0, 5.6, 4.3, 3.4], 'beni', 0, 0, kado=6)
        for i in range(6): a = (i + .5) * PI / 3; z.tuna([(math.sin(a) * 18.4, 11.9, math.cos(a) * 18.4), (math.sin(a) * 11.4, 15.0, math.cos(a) * 11.4), (math.sin(a) * 6.6, 18.6, math.cos(a) * 6.6), (math.sin(a) * 3.8, 22.3, math.cos(a) * 3.8)], .68, 'kin'); z.tama((math.sin(a) * 18.8, 12.2, math.cos(a) * 18.8), 1.15, 'kin')
        z.mawasi((0, 22.0, 0), (0, 24.6, 0), [4.4, 4.6, 3.4], 'kin', 0, 0, ore=1); z.tama((0, 26.6, 0), (2.5, 2.9, 2.5), 'kin')
        for s in (-1, 1): z.tuna([(s * 3.4, 23.2, 2.0), (s * 7.5, 28.5, 5.0), (s * 7.0, 34.0, 9.5), (s * 4.6, 36.0, 12.5)], [1.15, 1.0, .75, .35], 'kin'); z.tama((s * 4.4, 36.2, 12.8), 1.15, 'hi' if hi > .3 else 'kie')
        # 下：油つぼと、つめ
        z.mawasi((0, -14.0, 0), (0, -10.6, 0), [8.2, 10.6, 11.4], 'kin', 0, 0, kado=6, ore=1); z.mawasi((0, -20.5, 0), (0, -13.4, 0), [3.2, 6.2, 7.4, 7.2], 'tetu', 0, 0); z.wa((0, -15.4, 0), 7.3, .75, 'beni')
        for i, a in enumerate((-.9, .9, PI)):
            sx, cz = math.sin(a), math.cos(a); k = 1 + ude * .5; p0 = V3(sx * 5.4, -16.4, cz * 5.4); p1 = V3(sx * (11.5 * k), -18.2 + ude * 1.5, cz * 11.5 * k); p2 = V3(sx * 10.2 * k, -27.0, cz * 10.2 * k); p3 = V3(sx * 5.6 * k, -31.0 - ude, cz * 5.6 * k); z.bou(p0, p1, 1.5, 1.25, 'tetu'); z.tama(p1, 1.75, 'kin'); z.bou(p1, p2, 1.25, 1.1, 'tetu'); z.tama(p2, 1.5, 'kin'); z.tuna([p2, (p2 + p3) / 2 + V3(sx, -.4, cz) * 1.1, p3], [1.2, .95, .2], 'tetu2')
        z.tuna([(0, -20, 0), (-yure * .5, -25, -.5), (-yure * 1.4, -30.5, -1.2)], .62, 'kin'); z.tama((-yure * 1.5, -32.2, -1.3), (1.9, 2.3, 1.9), 'beni'); z.nuno((-yure * 1.5, -33.8, -1.3), 1.5, 2.1, 7.5, 'fusa', t=.5, n=2, fuka=.5, yoko=-yure * 1.2, ph=yure)
        # 羽：とんぼの羽。金のわくと、うすい膜
        for s in (-1, 1):
            for k, (L, w, y, zz, a0, ya) in enumerate(((39, 7.4, 8.0, -5.0, 14, 16), (31, 6.4, 3.0, -6.5, -12, 34))):
                an = a0 + hane * (1 if k == 0 else .82)
                with z.oku(Tr(s * 8.5, y, zz), Ry(s * ya), Rz(s * an), Rx(-24)):
                    if s < 0: z.T = z.T @ np.diag([-1, 1, 1, 1.])
                    P = [(1, 0), (L * .3, w * .62), (L * .68, w * .98), (L * .93, w * .78), (L, w * .05), (L * .90, -w * .46), (L * .5, -w * .60), (L * .15, -w * .32)]; z.ita((0, 0, 0), P, .26, 'maku', maru=.1, L=L, w=w); z.tuna([(0, 0, .1), (L * .32, w * .62, .1), (L * .70, w * 1.0, .1), (L * .95, w * .78, .1), (L * 1.0, 0, .1)], [1.1, .95, .8, .62, .3], 'kin'); z.tuna([(0, 0, .1), (L * .4, w * .1, .1), (L * .96, w * .1, .1)], [.8, .55, .28], 'kin')
                    for q in (.32, .56, .78): z.bou((L * q, w * .1, .15), (L * (q + .07), w * (.68 + .25 * q), .15), .36, .30, 'kin'); z.bou((L * q, w * .1, .15), (L * (q + .05), -w * .48, .15), .32, .26, 'kin')
    k = himori_iro(hi, (0, 0)); HI = ['#fffdf0', '#fff2b8', '#ffd866', '#ffb030', '#e8782a', '#8a3a2c']
    def me(N):
        x, y = N.p[:, 0], N.p[:, 1]; d = np.hypot(x, y); a = np.arctan2(y, x)
        if hi > .05:
            r = 1.2 + 4.6 * hiraki; t = np.clip(d / (r * 1.25), 0, 1) * 4.6; i = np.minimum(t.astype(int), 4); C = np.array([hx(c) for c in HI]); f = ss(.3, .7, t - i)[:, None]; c = (C[i] * (1 - f) + C[i + 1] * f) * (.55 + .45 * min(hi, 1)); kasa(N, np.ones(len(d)), '#000000'); N.rgb[:, :3] = c; ou = d > r; q = np.mod(a * 6 / (2 * PI) + d * .09, 1); g = .30 + .30 * ss(.0, .5, q) - .22 * (q < .10); ra = iro('#5a6684', .66, 1); b = ra[np.clip((g * 6).astype(int), 0, 6)]; N.rgb[ou, :3] = b[ou]; N.em = (~ou).astype(float)
        else: N.v = N.v * .5 + .04; q = np.mod(a * 6 / (2 * PI) + d * .09, 1); N.v -= .12 * (q < .10)
    def garasu(N):
        q = N.p
        if hi > .05: d = np.hypot(N.n[:, 0] * 4, q[:, 1]) / 15 + .22; HIa = np.array([hx(c) for c in HI]); t = np.clip(d, 0, 1) * 4.99; i = t.astype(int); f = ss(.3, .7, t - i)[:, None]; kasa(N, np.ones(len(d)), '#000000'); N.rgb[:, :3] = (HIa[i] * (1 - f) + HIa[i + 1] * f) * (.5 + .5 * min(hi, 1)); N.em = np.ones(len(d))
        else: N.v = N.v * .5 + .08 + .25 * (np.abs(N.n[:, 0] * 8 + q[:, 1] * .4 - 1) < .9)
    def maku(N): L, w = N.ud['L'], N.ud['w']; u = N.p[:, 0] / L; N.v = .42 + .34 * ss(-.6, 1, N.p[:, 1] / w) + .10 * (mura(np.stack([N.p[:, 0] * .35, N.p[:, 1] * .5, N.p[:, 0] * 0], 1), 3) - .5); kasa(N, .35 * ss(.5, 1, u), '#fff0c0')
    k.update(me=(iro('#4a5470', .6, 1), me), garasu=(iro('#4a3c50', .6, 1), garasu), maku=(iro('#e0a05a' if hi > .05 else '#7a7288', .55, 1), maku), fusa=(iro('#d8445c', .6, .9), lambda N: N.v.__iadd__(.2 * np.sin(N.p[:, 0] * 5)))); return k
PB = {'tobu': [dict(hane=(34, 8, -26, 4)[i], yure=(1.6, .6, -1.6, -.4)[i], mae=4, kata=(0, 1, 0, -1)[i]) for i in range(4)], 'neru': [dict(hane=46, yure=-2, mae=-7, hiraki=.14, ude=.3)], 'utu': [dict(hane=-20, yure=3, mae=10, hiraki=1.1, hi=1.4, ude=.8), dict(hane=20, yure=1, mae=5, hiraki=.8, ude=.4)], 'hurt': [dict(hane=-34, yure=4, mae=-16, kata=15, hiraki=.5, hi=.6, ude=1.0)], 'otiru': [dict(hane=52, yure=-4, mae=18, kata=-24, hiraki=.3, hi=0, ude=.9)], 'down': [dict(hane=-42, yure=0, mae=30, kata=-34, hiraki=.3, hi=0, ude=1.2)]}
BW = dict(yaw=-36, pit=6, W=112, H=98, ax=56, ay=86, ss_=6)

TEKI = {'him': (himori, PH, HW, 72, ['#3f9a8a', '#4a7fc0', '#8ad0c0', '#a8d0f0']), 'tob': (hiban, PB, BW, 48, [])}
def toru(k, na=None):
    f, P, W, n, ho = TEKI[k]; return {a: [miru.utu(f, **W, **p) for p in L] for a, L in P.items() if not na or a in na}
if __name__ == '__main__':
    import time, sys
    t = time.time(); k = sys.argv[1]; na = sys.argv[2].split(',') if len(sys.argv) > 2 and sys.argv[2] != '-' else None; o = toru(k, na); L = [(c, m) for v in o.values() for c, m, b in v]; big = list(o.values())[0][0][2]; W = TEKI[k]
    print(len(L), round(time.time() - t, 2)); R = miru.sime(L, W[3], W[4], k=.5); miru.narabe(R, W[2]['ax'], W[2]['ay'], sc=int(sys.argv[3]) if len(sys.argv) > 3 else 2, kazu=int(sys.argv[4]) if len(sys.argv) > 4 else 7, bg=(60, 58, 84, 255), out=_H + f_H + '/tmp/{k}.png'); Image.fromarray(np.clip(big, 0, 255).astype(np.uint8)).save(_H + f_H + '/tmp/{k}b.png')

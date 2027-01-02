# -*- coding: utf-8 -*-
"""人の骨組みと、体・頭・髪・手足・着物の部品。どの人も、ここの部品を組み合わせて作る"""
from ko3 import *

def ik(a, b, l1, l2, pole):
    a, b = V3(*a), V3(*b); d = b - a; L = np.linalg.norm(d); u = d / max(L, 1e-6); L = min(max(L, abs(l1 - l2) * 1.02 + .01), (l1 + l2) * .998); c = (l1 * l1 + L * L - l2 * l2) / (2 * l1 * L); pr = l1 * c; hh = math.sqrt(max(l1 * l1 - pr * pr, 0)); p = V3(*pole); p = p - u * (p @ u); p = nrm(p) if np.linalg.norm(p) > 1e-6 else V3(0, 0, 1); return a + u * pr + p * hh, a + u * L

class Hone:
    """骨組み。数字の長さは、紅・蒼のドット絵の点。po = 姿勢"""
    def __init__(s, z, asi=29, dou=18.5, kata=6.0, kosi=2.7, ude=(9.6, 8.8), sune=.5, kubi=3.2, atama=1.0, **po):
        s.z = z; s.at = atama; p = dict(x=0, y=0, zz=0, zen=0, yoko=0, neji=0, sori=0, ko=0, kao=(0, 0, 0), tL=(9, 30, 3), tR=(-9, 30, 3), aL=(3, 0, 0, 8), aR=(-3, 0, 0, 8), eL=(.6, -.3, -1), eR=(-.6, -.3, -1), kL=(.15, 0, 1), kR=(-.15, 0, 1), kata_=0); p.update(po); s.po = p
        H = asi + p['y']; s.koshi = Tr(p['x'], H, p['zz']) @ Ry(p['neji'] * .35) @ Rx(p['ko']) @ Rz(-p['yoko'] * .3); s.mune = s.koshi @ Rx(p['zen']) @ Ry(p['neji'] * .65) @ Rz(p['yoko']); s.dou = dou; s.kata = kata; ue = s.mune @ Tr(0, dou + 1.6, .2) @ Rx(p['sori'] - p['zen'] * .55); s.nodo = ue; s.atama = ue @ Tr(0, kubi, .6) @ Ry(p['kao'][0]) @ Rx(p['kao'][1]) @ Rz(p['kao'][2]) @ Tr(0, 8.2 * atama, .6 * atama)
        s.S = {}; s.E = {}; s.W = {}; s.K = {}; s.A = {}; s.M = {}; s.hidden = set()
        for n, sg in (('L', 1), ('R', -1)):
            S = ten(s.mune, (sg * kata, dou - .6 + p['kata_'], 0)); t = p['t' + n]; t = ten(s.mune, (t[0], t[1], t[2])) if len(t) > 3 else V3(*t); e, w = ik(S, t, ude[0], ude[1], p['e' + n]); s.S[n], s.E[n], s.W[n] = S, e, w
            M = ten(s.koshi, (sg * kosi, 0, 0)); a = p['a' + n]; A = V3(a[0], a[1] + 2.6, a[2]); L = (asi - 2.0) * p.get('lk', 1); k, A2 = ik(M, A, L * sune, L * (1 - sune), p['k' + n]); s.M[n], s.K[n], s.A[n] = M, k, A2
    def f(s, na): return s.z.oku(np.linalg.inv(s.z.T) @ (s.z.T @ na))

# ---- ぬり ----
def kasa(N, a, c):
    """a（0〜1 か 真偽）の所を、色 c にかえる"""
    if N.rgb is None: N.rgb = np.zeros((len(N.v), 4))
    a = np.asarray(a, float); c = np.asarray(hx(c) if isinstance(c, str) else c, float); k = a[:, None]; o = N.rgb; A = o[:, 3:] * (1 - k) + k; N.rgb = np.concatenate([np.where(A > 1e-6, (o[:, :3] * o[:, 3:] * (1 - k) + c * k) / np.maximum(A, 1e-6), 0), A], 1)
def nuno_(f=.16, s=0, k=.30, w=.9):
    """布：しわ"""
    def g(N): N.v += f * shiwa(N.w * k, s, w)
    return g
def seq(*F):
    def g(N):
        for f in F: f(N)
    return g
def sen_(N, d, w, a=.5, soft=.25): N.v -= a * (1 - ss(w, w + soft, np.abs(d)))      # d = 0 の所に、暗い線

HADA = {'siro': dan('#6a2c40 #a4504e #d9866c #f2b48e #fdd3b0 #ffe8d0'), 'futu': dan('#5c2638 #944642 #c8745a #e6a27c #f6c6a0 #ffe2c4'), 'hiyake': dan('#431a2a #743234 #a45640 #c87e56 #e2a478 #f6ca9e'), 'kodomo': dan('#6e2e42 #ac5650 #e08e72 #f6bc96 #ffdaba #ffeeda')}

def kao_(me='#4a3a6a', h=1.9, w=1.15, mx=3.5, my=-1.5, mayu=(1.9, 0, .55), mayuC='#2c1c28', kuti=('sen', 1.3, .1), hoo=.35, tosi=0, ake=1, mi=(0, 0), matuge=.0, sita=0, siwa=0, hige=0, hana=1, me2='#9a86c8', kutiC='#8a3a3c', naka='#5a1a2a', aka=.33):
    """顔。of = 部品の中心（頭の中での位置）。ake = 目のあき、mi = 目線、kuti = (形, 幅, 曲がり)、tosi = 年（しわ）"""
    def f(N):
        o_ = N.ud.get('of'); 
        if o_ is None or o_[1] < -40: return
        N.v = N.v * .55 + aka + .10 * ss(-.2, .8, N.n @ nrm((-.42, .74, .55)))      # 顔は、明るく平たく
        q = N.p / N.ud.get('at', 1) + o_; x, y, zf = q.T; F = zf > 1.0
        # ほお
        for s in (-1, 1): d = np.hypot((x - s * 5.0) / 2.3, (y + 4.2) / 1.5); N.v -= 0; kasa(N, hoo * .55 * (1 - ss(.2, 1.1, d)) * F, '#e8645c')
        N.v -= .10 * (1 - ss(.3, 1.2, np.hypot((x - .9 * hana) / 1.0, (y + 3.9) / .8))) * F * hana      # 鼻のかげ
        if tosi:
            for s in (-1, 1): d = np.abs(np.hypot(x - s * .6, (y + 4.0) * .8) - 3.0 - .1 * (y + 4)); N.v -= .20 * tosi * (1 - ss(.1, .5, d)) * F * (s * x > .9) * (y < -3.4) * (y > -7)      # 口もとのしわ
            for s in (-1, 1): d = np.abs(y - (my - h - .9 - .12 * np.abs(x - s * mx))); N.v -= .15 * tosi * (1 - ss(.08, .4, d)) * (np.abs(x - s * mx) < 1.7) * F
            for k in (0, 1): d = np.abs(y - (4.3 + k * 1.3) + .03 * x * x); N.v -= .12 * tosi * (1 - ss(.08, .4, d)) * (np.abs(x) < 3.6) * F
        if siwa: pass
        for s in (-1, 1):
            X = (x - s * mx) * s; Y = y - my; hh = h * ake
            if ake > .22:
                E = np.hypot(X / (w * 1.28), Y / (hh * 1.02)); kasa(N, (E < 1) * F, np.array([246, 238, 240.]) if not tosi else np.array([226, 210, 206.])); ix = X - mi[0] * s; iy = Y - mi[1]; I = np.hypot(ix / w, iy / (h * 1.02)); g = np.clip((iy / h + 1) * .5, 0, 1)[:, None]; col = hx(me) * g + hx(me2) * (1 - g); kasa(N, (I < 1) * (E < 1) * F, '#1a1028'); m = (I < .86) * (E < 1) * F; N.rgb[m, :3] = (col * .92)[m]; N.rgb[m, 3] = 1; kasa(N, (np.hypot(ix / (w * .45), (iy - .1) / (h * .48)) < 1) * (E < 1) * F, '#140c20'); kasa(N, (np.hypot(ix + .38 * s * 0 + .36, iy - h * .46) < .46) * (E < 1.05) * F, '#ffffff')
                lid = (Y > hh * (.99 - .28 * (X / (w * 1.5)) ** 2)) & (Y < hh * (.99 - .28 * (X / (w * 1.5)) ** 2) + .62 + .25 * matuge) & (X > -w * 1.45) & (X < w * (1.5 + .35 * matuge)); kasa(N, lid * F, '#2a1626')
                if matuge: kasa(N, ((np.abs(Y - hh * .62 - (X - w * 1.3) * .5) < .38) & (X > w * 1.1) & (X < w * 1.95)) * F, '#2a1626')
                if sita: kasa(N, .45 * ((np.abs(Y + hh * (1.02 - .2 * (X / w) ** 2)) < .3) & (np.abs(X) < w * 1.1)) * F, '#8a4a50')
            else: c = .22 * (X / w) ** 2 * (1 if ake >= 0 else -1); kasa(N, ((np.abs(Y + .5 + c * (1 if ake >= 0 else 1) - .2) < .42) & (np.abs(X) < w * 1.45)) * F, '#2a1626')
            b = mayu; d = np.abs(y - (my + h + b[0] - b[1] * X * .30 - .07 * X * X)); kasa(N, ((d < b[2] * (1 - .25 * np.clip(X / 2.2, -1, 1))) & (X > -1.9) & (X < 2.1)) * F, mayuC)
        ty, kw, kc = kuti; Y = y + 6.0
        if ty == 'sen': kasa(N, ((np.abs(Y - kc * x * x + .0) < .34) & (np.abs(x - .1) < kw)) * F, kutiC)
        elif ty == 'o': kasa(N, (np.hypot(x / kw, Y / kc) < 1) * F, naka); kasa(N, .8 * (np.hypot(x / (kw * .8), (Y + kc * .55) / (kc * .5)) < 1) * F, '#c8505a')
        elif ty == 'a': m = (np.abs(x) < kw) & (Y < .5 - .04 * x * x) & (Y > .5 - kc * np.sqrt(np.clip(1 - (x / kw) ** 2, 0, 1)) * 1.7); kasa(N, m * F, naka); kasa(N, (m & (Y > .1)) * F, '#fff4ee'); kasa(N, (m & (Y < .2 - kc)) * F, '#d85a62')
        if hige: n = mura(N.w * 2.2, 5); m = (np.hypot(x / 6.6, (y + 6.5) / 4.0) < 1) & (np.hypot(x / 1.6, (y + 5.9) / .9) > 1); kasa(N, hige * m * (.35 + .5 * n) * F, '#7a808e')
    return f

def atama_(h, o=None, mat='hada', mimi=True, ago=1.0, futo=1.0):
    """頭。頭の中心が 0。上へ 8.4、あごは -9"""
    z = h.z; g = z.g(); a = h.at
    with z.oku(h.atama): z.T = z.T @ np.diag([1, 1, 1, 1.]); k = a; z.tama((0, 1.1 * k, 0), (7.5 * k * futo, 7.7 * k, 7.7 * k), mat, g, 2.6, of=V3(0, 1.1, 0), at=a); z.tama((0, -3.9 * k, 1.35 * k), (5.5 * k * ago * futo, 5.0 * k, 5.7 * k), mat, g, 2.8, of=V3(0, -3.9, 1.35), at=a); z.tama((0, -2.6 * k, 7.45 * k), (.75 * k, .95 * k, .8 * k), mat, g, 1.1, of=V3(0, -2.6, 7.45), at=a); 
    if mimi:
        with z.oku(h.atama):
            for s in (-1, 1): z.tama((s * 7.3 * a * futo, -1.4 * a, -.7 * a), (1.0 * a, 1.9 * a, 1.35 * a), mat, g, .9, of=V3(s * 7.3, -1.4, -9), at=a)
    with z.oku(h.nodo): z.bou((0, -2.2, -.4), (0, 3.6 + 1.0 * a, .2), 2.7 if not o else o, 2.4 if not o else o * .94, 'hada2' if mat == 'hada' else mat, 0, of=V3(0, -50, 0))

def kami_(N):
    """髪のすじと、光の輪"""
    q = N.p; ud = N.ud; t = ud.get('t_', None)
    if 'ban' in ud or ud.get('fusa'): u = (ud.get('ban', 0) + N.t) / ud.get('kazu', 1); a = np.arctan2((N.w[:, 0] * .9), N.w[:, 1] * .2 + N.w[:, 2]); n = mura(np.stack([N.n[:, 0] * 3.2 + ud.get('tane', 0) * 3.1, u * 1.2, N.n[:, 2] * 3.2], 1), 3); N.v += .30 * (n - .5) + .20 * (1 - ss(.05, .16, np.abs(u - ud.get('wa', .34)))) * (n > .42) - .22 * ss(.55, 1, u)
    else: a = np.arctan2(q[:, 0], q[:, 2]); r = q[:, 1] / 8.; n = mura(np.stack([a * 7, r * .9 + 3, a * 0], 1), 2); m = mura(np.stack([a * 15, r * .6, a * 0 + 4], 1), 8); N.v += .26 * (n - .5) + .16 * (m - .5) + .24 * (1 - ss(.05, .17, np.abs(r - .58 + .06 * (n - .5)))) * (n > .36)

def te_(h, n, kata='nigi', mat='hada', r=1.0, muki=None):
    """手。kata = nigi（にぎる）、hira（ひらく）、tare（たらす）、yubi（指さす）"""
    z = h.z; W = h.W[n]; E = h.E[n]; d = nrm(W - E) if muki is None else nrm(muki); s = 1 if n == 'L' else -1; x = nrm(np.cross(d, V3(0, 0, 1)) if abs(d[2]) < .9 else V3(1, 0, 0)); y = np.cross(d, x); g = z.g()
    if kata == 'nigi': z.tama(W + d * 1.5 * r, (1.75 * r, 1.75 * r, 1.75 * r), mat, g, .6); z.bou(W + d * 1.2 * r - x * s * 1.1 + y * .6, W + d * 2.4 * r - x * s * .2 + y * 1.2, .62 * r, .55 * r, mat, g, .3)
    elif kata == 'tare': z.bou(W, W + d * 2.2 * r, 1.45 * r, 1.5 * r, mat, g, .5, sz=.72, yoko=x); z.bou(W + d * 2.0 * r, W + d * 4.0 * r, 1.35 * r, .85 * r, mat, g, .5, sz=.62, yoko=x); z.bou(W + d * .9 * r + V3(0, 0, 1.0), W + d * 2.4 * r + V3(0, 0, 1.7), .6 * r, .5 * r, mat, g, .4)
    elif kata == 'hira':
        z.bou(W, W + d * 1.9 * r, 1.35 * r, 1.6 * r, mat, g, .5, sz=.6, yoko=x)
        for i, a in enumerate((-1.15, -.4, .35, 1.1)): z.bou(W + d * 1.8 * r + x * a * .95, W + d * (3.9 - .35 * abs(a)) * r + x * a * 1.35, .55 * r, .42 * r, mat, g, .25)
        z.bou(W + d * .8 * r - x * s * 1.2, W + d * 2.0 * r - x * s * 2.5, .6 * r, .48 * r, mat, g, .3)
    elif kata == 'yubi': z.tama(W + d * 1.4 * r, 1.6 * r, mat, g, .5); z.bou(W + d * 2.0 * r, W + d * 4.6 * r, .62 * r, .48 * r, mat, g, .3)

def sode(h, n, mat, r=(3.0, 2.7, 2.3), k=1.2, kuti=None, mae=1.0, hada='hada', hr=1.75, nagasa=1.0, **ud):
    """そで。nagasa < .5 は半そで、<1 は七分。kuti = そで口の材"""
    z = h.z; S, E, W = h.S[n], h.E[n], h.W[n]; g = z.g(); 
    if nagasa < .55: q = S + (E - S) * nagasa * 2; z.bou(S, q, r[0], r[1], mat, g, k, **ud); g2 = z.g(); z.bou(S + (E - S) * .3, E, 2.1 * hr / 1.75, 1.95 * hr / 1.75, hada, g2, .6); z.bou(E, W, 1.95 * hr / 1.75, hr * .86, hada, g2, .6); return g
    q = E + (W - E) * min(1, (nagasa - .5) * 2); z.bou(S, E, r[0], r[1], mat, g, k, **ud); z.bou(E, q, r[1], r[2], mat, g, k, **ud)
    if nagasa < .98: z.bou(E + (W - E) * .2, W, 1.9 * hr / 1.75, hr * .86, hada, 0)
    if kuti: d = nrm(W - E); z.bou(q - d * .9, q + d * .3, r[2] + .3, r[2] + .35, kuti, 0)
    return g

def asi_(h, n, mat, r=(3.7, 3.0, 2.5), k=1.2, made=1, **ud):
    """足。made = すねの何割まで布があるか（長ぐつの時は短く）"""
    z = h.z; g = ud.pop('g', 0) or z.g(); z.bou(h.M[n], h.K[n], r[0], r[1], mat, g, k, **ud); z.bou(h.K[n], h.K[n] + (h.A[n] - h.K[n]) * made, r[1], r[2], mat, g, k, **ud); return g
def kutu(h, n, mat, sita='kutu2', r=2.1, L=4.4, tate=1.7, muki=None, nagasa=0, tutu=2.5):
    """くつ。nagasa > 0 は長ぐつ（すねの何割まで）"""
    z = h.z; A = h.A[n]; yaw = h.po['a' + n][3] * (1 if n == 'L' else -1); pit = h.po['a' + n][4] if len(h.po['a' + n]) > 4 else 0; g = z.g()
    with z.oku(Tr(*A), Ry(yaw), Rx(pit)):
        z.tama((0, -.9, .2), (r, tate, r * 1.05), mat, g, 1.0); z.tama((0, -1.35, L * .52), (r * 1.02, tate * .82, L * .62), mat, g, 1.2); z.hako((0, -2.35, L * .34), (r * .98, .42, L * .86), sita, .38, 0)
        if nagasa: pass
    if nagasa: K = h.K[n]; q = A + (K - A) * nagasa; z.bou(A, q, tutu * .86, tutu, mat, g, 1.0); d = nrm(K - A); z.bou(q - d * .5, q + d * .25, tutu + .28, tutu + .3, mat, 0)

# -*- coding: utf-8 -*-
"""立体で組んだ人と敵を、紅・蒼と同じ細かさのドット絵におとす道具。
長さの 1 は、主君のドット絵（高さ 74 点の紅・蒼）の 1 点。体は +z を向いて立つ（画面では手前）。x は本人の左、y は上"""
import ctypes, numpy as np, math, os, sys
from PIL import Image
D = os.path.dirname(os.path.abspath(__file__)); NF = 44
_so = D + '/kata.so'
if not os.path.exists(_so) or os.path.getmtime(_so) < os.path.getmtime(D + '/kata.c'): os.system(f'gcc -O3 -march=native -ffast-math -fopenmp -shared -fPIC -o {_so} {D}/kata.c -lm')
LIB = ctypes.CDLL(_so); _f = np.ctypeslib.ndpointer(np.float32, flags='C'); _i = np.ctypeslib.ndpointer(np.int32, flags='C'); c_f = ctypes.c_float; c_i = ctypes.c_int
LIB.utusu.argtypes = [c_i, _f, _i, c_i, c_i, c_f, c_f, c_f, c_f, c_f, _f, _i, _f, _f, _f, _f, _f, _f]
ELL, CONE, BOX, ROT, PANEL, BEZ, TOR, EXT = range(8); PI = math.pi

# ---- 行列 ----
def Tr(x, y, z): m = np.eye(4); m[:3, 3] = x, y, z; return m
def Rx(a): a = math.radians(a); c, s = math.cos(a), math.sin(a); m = np.eye(4); m[1:3, 1:3] = [[c, -s], [s, c]]; return m
def Ry(a): a = math.radians(a); c, s = math.cos(a), math.sin(a); m = np.eye(4); m[0, 0] = c; m[0, 2] = s; m[2, 0] = -s; m[2, 2] = c; return m
def Rz(a): a = math.radians(a); c, s = math.cos(a), math.sin(a); m = np.eye(4); m[0, 0] = c; m[0, 1] = -s; m[1, 0] = s; m[1, 1] = c; return m
def ten(M, p): p = np.asarray(p, float); return M[:3, :3] @ p + M[:3, 3]
def nrm(v): v = np.asarray(v, float); return v / max(np.linalg.norm(v), 1e-9)
def V3(*a): return np.array(a, float)

# ---- 色 ----
def hx(s): s = s.lstrip('#'); return np.array([int(s[i:i + 2], 16) for i in (0, 2, 4)], float)
def _lin(c): c = np.asarray(c, float) / 255; return np.where(c <= .04045, c / 12.92, ((c + .055) / 1.055) ** 2.4)
def _srgb(c): c = np.clip(c, 0, 1); return 255 * np.where(c <= .0031308, c * 12.92, 1.055 * c ** (1 / 2.4) - .055)
_M1 = np.array([[.4122214708, .5363325363, .0514459929], [.2119034982, .6806995451, .1073969566], [.0883024619, .2817188376, .6299787005]]); _M2 = np.array([[.2104542553, .7936177850, -.0040720468], [1.9779984951, -2.4285922050, .4505937099], [.0259040371, .7827717662, -.8086757660]])
def oklab(c): return np.cbrt(_lin(c) @ _M1.T) @ _M2.T
def unlab(l): return _srgb(((np.asarray(l) @ np.linalg.inv(_M2).T) ** 3) @ np.linalg.inv(_M1).T)
def iro(base, kage=.62, hi=1.0, n=7, mura=285, cool=.55, sat=1.):
    """もとの色から、かげ（紫へよる）〜光（黄へよる）の段を作る。kage = いちばん暗い所の暗さ、hi = 光の強さ"""
    L, a, b = oklab(hx(base)); C = math.hypot(a, b) * sat; h = math.degrees(math.atan2(b, a)) % 360; o = []
    for i in range(n):
        t = i / (n - 1); k = (t - .62) / .62 if t < .62 else (t - .62) / .38
        if k < 0:
            q = -k; LL = L * (1 - kage * q ** .92); d = (mura - h + 180) % 360 - 180; hh = h + d * cool * q ** 1.4 * .62; CC = C * (1 - .22 * q) + .035 * q
        else: LL = L + (1 - L) * (.55 * hi) * k; d = (95 - h + 180) % 360 - 180; hh = h + np.clip(d, -40, 40) * .35 * k; CC = C * (1 - .35 * k * hi)
        o.append(unlab([LL, CC * math.cos(math.radians(hh)), CC * math.sin(math.radians(hh))]))
    return np.array(o)
def dan(s): return np.array([hx(c) for c in s.split()])

# ---- むら ----
def _h(i, j, k, s): x = np.sin(i * 127.1 + j * 311.7 + k * 74.7 + s * 53.3) * 43758.5453; return x - np.floor(x)
def mura(p, s=0):
    """なめらかな乱れ 0〜1。p = (n,3)"""
    f = np.floor(p); t = p - f; t = t * t * (3 - 2 * t); i, j, k = f.T; x, y, z = t.T; r = 0
    for a in (0, 1):
        for b in (0, 1):
            for c in (0, 1): r = r + _h(i + a, j + b, k + c, s) * (x if a else 1 - x) * (y if b else 1 - y) * (z if c else 1 - z)
    return r
def fbm(p, s=0, n=3):
    a = .5; r = 0; t = 0; q = np.asarray(p, float)
    for i in range(n): r = r + a * mura(q, s + i * 9); t += a; a *= .5; q = q * 2.03 + 7.7
    return r / t
def ss(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def shiwa(p, s=0, w=.9):
    """布のしわ。-1〜1（谷は細く暗く、山は広く明るい）"""
    q = np.asarray(p, float); d = np.stack([mura(q * .7, s + 3), mura(q * .7, s + 5), mura(q * .7, s + 7)], 1) - .5; n = mura(q + d * 2.2 * w, s); r = np.abs(n * 2 - 1); return np.where(r < .16, r / .16 - 1, (r - .16) * .75)


class Zo:
    """部品を足していく台。いまの位置は T（行列）。組 g を同じにすると、なめらかにつながる"""
    def __init__(s): s.P = []; s.T = np.eye(4); s.st = []; s.gn = 0; s.pt = {}
    def g(s): s.gn += 1; return s.gn
    def oku(s, *M):
        s.st.append(s.T.copy())
        for m in M: s.T = s.T @ m
        return s
    def __enter__(s): return s
    def __exit__(s, *a): s.T = s.st.pop()
    def _add(s, ty, M, a, mat, g, k, op, br, bc, ud): s.P.append(dict(ty=ty, M=s.T @ M, a=list(a) + [0] * (24 - len(a)), mat=mat, g=g if g else s.g(), k=k, op=op, br=br, bc=bc, ud=ud)); return s.P[-1]
    def tama(s, c, r, mat, g=0, k=0, rot=None, op=0, **ud): r = (r, r, r) if np.isscalar(r) else r; M = Tr(*c); M = M if rot is None else M @ rot; return s._add(ELL, M, r, mat, g, k, op, max(r), (0, 0, 0), ud)
    def _muki(s, a, b, yoko):
        a, b = V3(*a), V3(*b); d = b - a; h = max(np.linalg.norm(d), 1e-4); y = d / h; x = np.asarray(yoko if yoko is not None else ((1, 0, 0) if abs(y[0]) < .9 else (0, 0, 1)), float); x = nrm(x - y * (x @ y)); z = np.cross(x, y); M = np.eye(4); M[:3, 0], M[:3, 1], M[:3, 2], M[:3, 3] = x, y, z, a; return M, h
    def bou(s, a, b, r1, r2, mat, g=0, k=0, sx=1, sz=1, yoko=None, op=0, **ud): M, h = s._muki(a, b, yoko); m = max(sx, sz, 1); return s._add(CONE, M, (h, r1, r2, sx, sz), mat, g, k, op, h / 2 + max(r1, r2) * m, (0, h / 2, 0), ud)
    def hako(s, c, half, mat, r=.4, g=0, k=0, rot=None, tx=0, tz=0, op=0, **ud): M = Tr(*c); M = M if rot is None else M @ rot; return s._add(BOX, M, (*half, min(r, min(half) * .98), tx, tz), mat, g, k, op, math.sqrt(sum(q * q for q in half)) * (1.0 + max(0, -tx, -tz)), (0, 0, 0), ud)
    def mawasi(s, a, b, R, mat, g=0, k=0, sz=1, kado=0, hida=0, h0=0, h1=0, ph=0, usu=0, sw=(0, 0), maru=.25, neji=0, ore=0, yoko=None, op=0, **ud):
        """a（下）から b（上）へ、半径 R の並びで回した形。R は下から上"""
        R = list(R); n = len(R); R = [float(np.interp(i / 5, np.linspace(0, 1, n), R)) if ore or n < 3 else float(_cr(R, i / 5)) for i in range(6)]; M, h = s._muki(a, b, yoko); m = max(R) * max(1, sz) * (1 + max(h0, h1)) * (1 / math.cos(PI / kado) if kado else 1) + usu + math.hypot(*sw); return s._add(ROT, M, (h, *R, sz, kado, hida, h0, h1, ph, usu, sw[0], sw[1], maru, neji, ore), mat, g, k, op, math.hypot(h / 2, m), (0, h / 2, 0), ud)
    def nuno(s, c, w0, w1, h, mat, t=.35, n=2, fuka=.6, ph=0, sori=0, yoko=0, maru=0, giza=0, gn=5, tane=0, g=0, k=0, rot=None, op=0, **ud): M = Tr(*c); M = M if rot is None else M @ rot; return s._add(PANEL, M, (w0, w1, h, t, n, fuka, ph, sori, yoko, maru, giza, gn, tane), mat, g, k, op, math.hypot(h / 2 + 1, max(w0, w1) + abs(yoko)) + abs(sori) + fuka + abs(maru) + t, (yoko * .5, -h / 2, sori * .3), ud)
    def tuta(s, p0, p1, p2, r0, r1, r2, mat, g=0, k=0, hira=1, n=(0, 0, 1), op=0, **ud): a, b, c = V3(*p0), V3(*p1), V3(*p2); m = (a + b * 2 + c) / 4; br = max(np.linalg.norm(a - m), np.linalg.norm(b - m) * .6, np.linalg.norm(c - m)) + max(r0, r1, r2); return s._add(BEZ, np.eye(4), (*a, *b, *c, r0, r1, r2, hira, *nrm(n)), mat, g, k, op, br, m, ud)
    def tuna(s, pts, r, mat, g=0, k=0, hira=1, n=(0, 0, 1), saki=0, **ud):
        """点を通る、なめらかな綱・髪の束。r は太さ（数か、点ごとの並び）"""
        P = [V3(*p) for p in pts]; R = [r] * len(P) if np.isscalar(r) else list(r); g = g or s.g(); Q = [P[0] * 1.5 - P[1] * .5] + [(P[i] + P[i + 1]) / 2 for i in range(len(P) - 1)] + [P[-1]]; Q[0] = P[0]; RR = [R[0]] + [(R[i] + R[i + 1]) / 2 for i in range(len(P) - 1)] + [R[-1]]; m = len(P)
        for i in range(m): s.tuta(Q[i], P[i] if 0 < i < m - 1 else (Q[i] + Q[i + 1]) / 2, Q[i + 1], RR[i], R[i] if 0 < i < m - 1 or not saki else (RR[i] + RR[i + 1]) / 2, RR[i + 1], mat, g, k, hira, n, ban=i, kazu=m, **ud)
    def wa(s, c, R, r, mat, sz=1, hira=1, rot=None, g=0, k=0, op=0, **ud): M = Tr(*c); M = M if rot is None else M @ rot; return s._add(TOR, M, (R, r, sz, hira), mat, g, k, op, R * max(1, sz) + r, (0, 0, 0), ud)
    def ita(s, c, pts, t, mat, maru=.15, rot=None, g=0, k=0, op=0, **ud): M = Tr(*c); M = M if rot is None else M @ rot; q = np.array(pts, float); m = (q.max(0) + q.min(0)) / 2; return s._add(EXT, M, (len(pts), t, maru, *q.reshape(-1)), mat, g, k, op, np.hypot(*(q - m).T).max() + t, (m[0], m[1], 0), ud)
    def sirusi(s, na, p): s.pt[na] = ten(s.T, p)
    def narabe(s):
        P = sorted(s.P, key=lambda p: p['g']); n = len(P); F = np.zeros((n, NF), np.float32); I = np.zeros((n, 4), np.int32)
        for i, p in enumerate(P):
            M = p['M']; R = M[:3, :3]; iv = np.zeros((3, 4)); iv[:, :3] = R.T; iv[:, 3] = -R.T @ M[:3, 3]; F[i, :12] = iv.reshape(-1); F[i, 12:15] = ten(M, p['bc']); F[i, 15] = p['br'] * 1.02 + .05; F[i, 16] = p['k']; F[i, 18] = 1; F[i, 20:44] = p['a']; I[i] = p['ty'], p['g'], p['op'], 0
        return P, F, I
def _cr(R, t): n = len(R) - 1; f = t * n; i = min(int(f), n - 1); t = f - i; p1, p2 = R[i], R[i + 1]; p0 = R[i - 1] if i else 2 * p1 - p2; p3 = R[i + 2] if i + 2 <= n else 2 * p2 - p1; return .5 * (2 * p1 + (p2 - p0) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t + (3 * p1 - p0 - 3 * p2 + p3) * t ** 3)


LN = '#0d0a22'; HIKARI = nrm((-.42, .74, .55))
class Nuri:
    """ぬる時にわたす物。p 部品の中の位置、w 世界の位置、n 向き、v 明るさ（足し引きする）、c 段の番号、ao, sh, t, ud"""
    __slots__ = ('p', 'w', 'n', 'v', 'rgb', 'ao', 'sh', 't', 'ud', 'ten', 'a', 'em')
def utusu(z, mats, W, H, ax, ay, sc=1., ss_=8, kata=8, L=HIKARI, sen=.42, yaw=0, zoom=None, sen2=.55, kosi=.55):
    """W×H の点に写す。(ax, ay) = 足もと（0,0,0）が来る点。mats = 名 → (段, ぬり方)。返り：大きい絵（RGBA, float）と、光る所"""
    P, F, I = z.narabe(); s = ss_ * sc; w, h = W * ss_, H * ss_; n = w * h; oi = np.zeros(n, np.int32); ol = np.zeros(n * 3, np.float32); on = np.zeros(n * 3, np.float32); oz = np.zeros(n, np.float32); oa = np.zeros(n, np.float32); os_ = np.zeros(n, np.float32); ot = np.zeros(n, np.float32)
    lo = min((F[:, 14] - F[:, 15]).min(), -5); hi = (F[:, 14] + F[:, 15]).max(); LIB.utusu(len(P), F, I, w, h, -ax / sc, ay / sc, s, lo - 1, hi + 2, np.asarray(L, np.float32), oi, ol, on, oz, oa, os_, ot)
    ol = ol.reshape(-1, 3); on = on.reshape(-1, 3); rgb = np.zeros((n, 3)); em = np.zeros(n); A = oi >= 0; od = np.argsort(oi, kind='stable'); u, st = np.unique(oi[od], return_index=True); st = list(st) + [n]; line = np.zeros(n, np.int32); dark = np.zeros((n, 3)); lw = np.ones(n); al = A.astype(float)
    X = (np.arange(n) % w + .5) / s - ax / sc; Y = ay / sc - (np.arange(n) // w + .5) / s
    for q, i in enumerate(u):
        if i < 0: continue
        ix = od[st[q]:st[q + 1]]; pr = P[i]; m = mats[pr['mat']]; R = m[0]; N = Nuri(); N.p = ol[ix].astype(float); N.n = on[ix].astype(float); N.w = np.stack([X[ix], Y[ix], oz[ix]], 1); N.ao = oa[ix].astype(float); N.sh = os_[ix].astype(float); N.t = ot[ix]; N.ud = pr['ud']; N.ten = z.pt; N.rgb = None; N.a = None; N.em = None; nl = N.n @ np.asarray(L); v = .10 + .74 * (nl * .5 + .5) ** 1.15 + .07 * N.n[:, 1] + .05 * N.n[:, 2]; v = v - .17 * (1 - N.sh) * ss(-.1, .5, nl); v = v * (.50 + .50 * N.ao); N.v = v
        if len(m) > 1 and m[1]: m[1](N)
        k = len(R) - 1; f = np.clip(N.v, 0, 1) * k; b = np.floor(f); t = f - b; t = ss(.5 - .5 * kosi, .5 + .5 * kosi, t); b = b.astype(int); c = R[b] * (1 - t)[:, None] + R[np.minimum(b + 1, k)] * t[:, None]
        if N.rgb is not None: q_ = N.rgb; c = np.where(q_[:, 3:] > 0, c * (1 - q_[:, 3:]) + q_[:, :3] * q_[:, 3:], c)
        rgb[ix] = c; line[ix] = pr['ud'].get('sen', pr['g'] * 7 + 1); dark[ix] = R[0] * .55 + hx(LN) * .25; lw[ix] = pr['ud'].get('sw', 1)
        if N.em is not None: em[ix] = N.em
        if N.a is not None: al[ix] = N.a
    # 中の線：手前の物の、うしろがわに引く
    li = line.reshape(h, w); zz = np.where(A, oz, -1e6).reshape(h, w); r = sen * ss_; ri = int(math.ceil(r)); Lm = np.zeros((h, w)); lwm = lw.reshape(h, w)
    for dy in range(-ri, ri + 1):
        for dx in range(-ri, ri + 1):
            d = math.hypot(dx, dy)
            if d > r or d == 0: continue
            y0, y1 = max(0, dy), min(h, h + dy); x0, x1 = max(0, dx), min(w, w + dx); a = (slice(y0 - dy, y1 - dy), slice(x0 - dx, x1 - dx)); b = (slice(y0, y1), slice(x0, x1)); gap = zz[b] - zz[a]; df = li[a] != li[b]; k = np.where(df & (gap > .05) & (zz[a] > -1e5), np.clip(.35 + gap * .5, 0, 1) * lwm[b], np.where((gap > 2.2) & (zz[a] > -1e5), 1., 0)); Lm[a] = np.maximum(Lm[a], k * np.clip((r - d) * 1.2 + .4, 0, 1))
    k = (Lm * sen2 / .55 * .86).reshape(-1, 1); k = np.clip(k, 0, 1); k = np.where(em[:, None] > .5, k * .5, k); rgb = rgb * (1 - k) + dark * k
    return np.concatenate([rgb, al[:, None] * 255], 1).reshape(h, w, 4), em.reshape(h, w)
def kukkiri(c, a, k):
    """色の差を、となりの点との間で少し強める（形の外の色はまぜない）"""
    w = np.clip(a, 0, 1); p = np.pad(c * w[..., None], ((1, 1), (1, 1), (0, 0))); q = np.pad(w, 1); s = 0; t = 0
    for dy, dx, v in ((0, 0, 4), (0, 1, 2), (0, -1, 2), (1, 0, 2), (-1, 0, 2), (1, 1, 1), (1, -1, 1), (-1, 1, 1), (-1, -1, 1)): s = s + v * p[1 + dy:p.shape[0] - 1 + dy, 1 + dx:p.shape[1] - 1 + dx]; t = t + v * q[1 + dy:q.shape[0] - 1 + dy, 1 + dx:q.shape[1] - 1 + dx]
    return c + k * (c - s / np.maximum(t, .5)[..., None]) * (t > .5)[..., None]
def okusu(big, W, H, con=1.10, up=134, aki=.46, kk=.55):
    """大きい絵を、点の大きさへ。紅・蒼の小さい絵（dare.chibi）と同じ縮め方"""
    al = big[..., 3:] / 255; z = np.dstack([big[..., :3] * al, al * 255]); q = [np.asarray(Image.fromarray(z[..., i].astype(np.float32)).resize((W, H), Image.BOX if i == 3 else Image.LANCZOS)) for i in range(4)]; A_ = q[3] / 255; d = np.asarray(Image.fromarray(al[..., 0].astype(np.float32)).resize((W, H), Image.LANCZOS)); c = np.dstack(q[:3]) / np.maximum(d, .2)[..., None]; c = kukkiri(c, A_, kk) if kk else c; c = np.clip((c - 128) * con + up, 0, 255); return c, A_ > aki
OMO = np.array([.55, .75, .4]) ** .5
def kmeans(p, n, kai=14):
    rs = np.random.RandomState(3); c = p[rs.choice(len(p), 1)]
    for _ in range(n - 1): d = ((p[:, None] - c[None]) ** 2).sum(2).min(1); c = np.concatenate([c, p[rs.choice(len(p), 1, p=d / max(d.sum(), 1e-9))]])
    for _ in range(kai): q = ((p[:, None] - c[None]) ** 2).sum(2).argmin(1); c = np.stack([p[q == i].mean(0) if (q == i).any() else c[i] for i in range(n)])
    return c
def irodori(L, n=36, hozon=()):
    """絵の組ぜんたいで、色を n 色にそろえる。L = [(c, m)…]"""
    p = np.concatenate([c[m] for c, m in L]); rs = np.random.RandomState(1); q = p[rs.choice(len(p), min(len(p), 7000), replace=False)] * OMO; P = kmeans(q, n) / OMO
    if len(hozon): P = np.concatenate([P, np.array([hx(h) for h in hozon])])
    o = []
    for c, m in L: a = np.zeros((*m.shape, 4), np.uint8); i = (((c[m][:, None] - P[None]) * OMO) ** 2).sum(2).argmin(1); a[m, :3] = np.clip(P[i] + .5, 0, 255); a[m, 3] = 255; o.append(a)
    return o

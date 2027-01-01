# -*- coding: utf-8 -*-
"""絵を 1 枚の紙（e.png）と、背景（b_*.png）にまとめる。並びは e.json"""
import os as _o; _E = _o.path.dirname(_o.path.abspath(__file__)); _K = _o.path.normpath(_E + '/..') + '/'      # ここ（元の絵 src/・字体 ji/・途中の物 tmp/ は、手元だけ）と stages/efuda
import glob, re, json, os, sys, pickle
from px import *
import yuka, mono, hito, heya, huda, kazari
from moji import glyph, kazari as kz
from PIL import ImageFont, ImageDraw, ImageFilter
OUT = _K; S = {}; F = _E + '/ji/'; K = '#0d0a22'
def add(n, im, ax=0, ay=0, cut=True):
    if cut and im[..., 3].any(): im, x, y = trim(im); ax -= x; ay -= y
    S[n] = (im, ax, ay)
OMO = hito.OMO
def hera(a, n): h, w = a.shape[:2]; p = a.reshape(-1, 3).astype(float); rs = np.random.RandomState(1); pal = hito.kmeans(p[rs.choice(len(p), min(len(p), 5000), replace=False)] * OMO, n) / OMO; i = (((p[:, None] - pal[None]) * OMO) ** 2).sum(2).argmin(1); return np.clip(pal[i] + .5, 0, 255).astype(np.uint8).reshape(h, w, 3)
def kao(n):
    im = Image.open(_E + f'/src/kao/face_{n}.png').convert('RGB'); w, h = im.size
    if w < 300: box = (w - int(h * 96 / 84), 0, w, h)
    else: q = .94; H = min(w * q * 84 / 96, h - 6); W = H * 96 / 84; x = (w - W) / 2; box = (x, 4, x + W, 4 + H)
    im = im.crop(tuple(map(int, box))).resize((96, 84), Image.LANCZOS).filter(ImageFilter.UnsharpMask(.8, 60, 1)); o = blank(96, 84); o[..., :3] = hera(np.asarray(im), 44); o[..., 3] = 255; return o
# ---- たまりん。原画のコマを、そのままの細かさで使う ----
TI = np.array(Image.open(_E + '/src/tama.png').convert('RGBA')); TC = np.array(Image.open(_E + '/src/tama_icons.png').convert('RGBA')); TF = json.load(open(_E + '/src/tama.json'))['frames']
TN = 'normal kiri laugh surprise question smile cry flustered joy wink_laugh sweat wink angry fired_up sleep mystery'.split()
def tama(k, i=0):
    x, y, w, h, ax, ay = TF[k][i]; a = TI[y:y + h, x:x + w].copy(); m = a[..., 3] >= 128; a[~m] = 0; a[m, 3] = 255; return a, ax, ay
def toji(a, ys=(19, 29), xs=(7, 27)):
    """目をとじる。目の黒い点を肌でぬって、下がった弧を引く"""
    a = a.copy(); q = a[ys[0]:ys[1], xs[0]:xs[1]]; r = q[..., :3].astype(int); dk = (r.sum(2) < 300) & (q[..., 3] > 0); return a, dk
def kao_t(n):
    i = TN.index(n); a = TC[:, i * 76:i * 76 + 76]; o = blank(96, 84); x, y = grid(96, 84); paint(o, np.ones((84, 96), bool), '#0c1c20'); paint(o, bay(96, 84) < .5 - .5 * y / 84, '#143430'); over(o, a[:80], 10, 2); return o
AKA5, AO5, MI5 = R('#5c1024 #8c1c34 #c43444 #ec5c58 #ff9a84'), R('#14204c #22387c #3454b0 #5c84dc #a4c8ff'), R('#0c3424 #18583c #2c8450 #54b468 #a8e4a0')
MU = R('#3c1c5c #643484 #9450a8 #c87cc4 #f0b4dc #fff0fa'); TE = R('#8a5a20 #c67c17 #f2ac2c #ffd243 #ffe97c #fffbd0'); AK = R('#8c1c34 #c43444 #ec5c58 #ff9a84 #ffd8b8 #fff6e8')
def daiji(tate=False):
    G = [('ま', 54, MU), ('く', 50, MU), ('ら', 54, MU), ('も', 54, MU), ('と', 52, MU), ('の', 40, TE), ('絵', 76, AK), ('札', 76, AK)]; rows = [G[:6], G[6:]] if tate else [G]; W = 330 if tate else 480; H = 186 if tate else 104; im = blank(W, H); x, y = grid(W, H); n = 0
    for r, row in enumerate(rows):
        parts = []; X = 0
        for c, s, P in row: g, a = glyph('potta-one', c, s, bold=.6); ys, xs = np.where(g); g = g[ys.min():ys.max() + 1, xs.min():xs.max() + 1]; parts.append((g, X, P, c)); X += g.shape[1] + 5
        x0 = (W - X) // 2; base = (84 if not tate else 70) + r * 96
        for g, X, P, c in parts: m = np.zeros((H, W), bool); off = [0, -4, 1, -3, 1, 0, 0, 0][n]; n += 1; y0 = base - g.shape[0] + off; m[y0:y0 + g.shape[0], x0 + X:x0 + X + g.shape[1]] = g; over(im, kz(m, P, rim='#2a1440', v0=np.clip(1 - (y - y0) / g.shape[0], 0, .99), shadow=(2, 4), dit=.5), 0, 0)
    return im
def kagami(n):
    """番の数の丸い札"""
    im = blank(18, 18); x, y = grid(18, 18); m = np.hypot(x - 9, y - 9) < 8; shade(im, m, np.clip(.9 - .03 * y, 0, 1), TE, .2); return outline(im, K)
def zz():
    im = blank(9, 9); paint(im, poly(9, 9, [(1, 1), (8, 1), (8, 2.6), (3.6, 6.6), (8, 6.6), (8, 8), (1, 8), (1, 6.6), (5.4, 2.6), (1, 2.6)]), '#a8d8ff'); return im
def huki(n):
    """たまりんの気もち：！ ？ … おいも"""
    w, h = 30, 28; im = blank(w, h); x, y = grid(w, h); m = (((x - 15) / 13) ** 2 + ((y - 11) / 9.6) ** 2 < 1) | poly(w, h, [(10, 18), (17, 19), (11, 26)]); paint(im, m, '#fffdf2'); im = outline(im, K)
    if n == '!': paint(im, (np.abs(x - 15) < 1.7) & (y > 4) & (y < 12.5), '#e0403c'); paint(im, np.hypot(x - 15, y - 15.6) < 1.8, '#e0403c')
    if n == '?': paint(im, ((np.abs(np.hypot(x - 15, y - 8.5) - 3.4) < 1.1) & ~((x < 15) & (y > 8.5))) | (np.abs(x - 15) < 1.1) & (y > 11) & (y < 14), '#3a5cae'); paint(im, np.hypot(x - 15, y - 16.4) < 1.3, '#3a5cae')
    if n == '.': [paint(im, np.hypot(x - a, y - 11.5) < 1.5, '#6a5c78') for a in (9.5, 15, 20.5)]
    return im
def ore():
    """見た事がある札の、角の折れ"""
    im = blank(13, 13); x, y = grid(13, 13); paint(im, (x + y < 12) & (x >= 0), '#fff4d4'); paint(im, (x + y < 12) & (x + y > 9.8), '#b08c5c'); paint(im, (np.abs(x + y - 12.4) < .8), K); return im
KAO = 'k_normal k_smile k_surprise k_wonder k_grin k_cheer k_warm k_tehe k_sad k_serious k_wry k_kiri a_normal a_smile a_surprise a_puzzled a_relief a_cheer a_sad a_tease a_cool a_wry a_dream'.replace('k_kiri ', '').split()
def buhin():
    for q, n in (('K', 'kurenai'), ('A', 'aoi')):
        for k in 'idle0 idle1 joy2 joy3 surprise1 sad1 shy1 getup0 getup1 getup2 down1'.split():
            im, ax, ay = hito.moto(n, k); m = im[..., 3] >= 128; im[~m] = 0; im[m, 3] = 255; add(f'{q}_{k}', outline(im, K), ax, ay)
    for k, v in TF.items():
        if k.startswith('skill') or k == 'aura': continue
        for i in range(len(v)): a, ax, ay = tama(k, i); add(f'T_{k}{i}', a, ax, ay)
    import nemuri; add('T_nemu0', *nemuri.nemu(tama('front', 0))); add('T_mabata', *nemuri.mabata(tama('front', 0)))
    for n in KAO: add('kao_' + n, kao(n), 0, 0, False)
    for n in TN: add('kao_t_' + n, kao_t(n), 0, 0, False)
    for i, (k, f, _) in enumerate(huda.E_): add(f'h{i}', huda.omote(f()), 24, 28, False)
    ks = [k for k, _, _ in huda.E_]
    for k, f in huda.RAKU: e = blank(36, 36); f(e); add(f'r{ks.index(k)}', huda.omote(e, raku=True), 24, 28, False)
    for n, f in (('hk', huda.tama_k), ('ha', huda.tama_a)): e = blank(36, 36); f(e); add(n, huda.omote(e, raku=True), 24, 28, False)
    add('hks', np.dstack([np.asarray(Image.fromarray(S['hk'][0]).resize((24, 28), Image.LANCZOS))[..., :3], np.where(np.asarray(Image.fromarray(S['hk'][0]).resize((24, 28), Image.LANCZOS))[..., 3] > 127, 255, 0).astype(np.uint8)]), 12, 27)
    add('ura', huda.ura(), 24, 28, False); add('ore', ore(), 24, 28, False); add('dai', heya.dai(), 94, 15)
    for i in range(8): add(f'hs{i}', heya.huda_s(i), 8, 5)
    for q, n in (('k', 'kurenai'), ('a', 'aoi')):
        im, ax, ay = hito.moto(n, 'idle1'); im, _, _ = trim(im); hh = nemuri.atama(im, q); add('huton_' + q, heya.huton(q, *hh), 75, 52)
    add('huton_n', heya.huton('n', None), 75, 52); add('o_ranpu', yuka.ranpu(), 13, 0)
    for r in (16, 32, 64): add(f'hikari{r}', kazari.hikari(r), r, r, False)
    for k in range(5): add(f'kira{k}', kazari.kira(k), 7, 7)
    for k in range(3): add(f'onpu{k}', kazari.onpu(k), 6, 8)
    for k in ('kami', 'ban', 'osu', 'osu2'): add('mado_' + k, kazari.mado(k), 0, 0, False)
    for n, P in (('k', AKA5), ('a', AO5), ('t', MI5)): add('huda_' + n, kazari.nihuda(P), 0, 0, False)
    for o in (0, 1): add(f'hosi{o}', kazari.hosi(o), 12, 12); add(f'hosis{o}', kazari.hosi(o, 13), 6, 6)
    for k in ('pause', 'oto', 'hidari', 'nao'): add('ic_' + k, kazari.icon(k), 6, 6, False); add('iw_' + k, kazari.icon(k, '#f4f0ff'), 6, 6, False)
    for d, r in (('ue', 3), ('migi', 2), ('sita', 1)): add('ic_' + d, kazari.icon('hidari', r=r), 6, 6, False); add('iw_' + d, kazari.icon('hidari', '#f4f0ff', r=r), 6, 6, False)
    add('yubi', kazari.yubi(), 4, 0); add('zz', zz(), 4, 4)
    for n, k in (('huki0', '!'), ('huki1', '?'), ('huki2', '.')): add(n, huki(k), 11, 26)
    add('daiji', daiji(), 240, 0); add('daijiT', daiji(True), 165, 0)
    for n, s, z, P in (('kati', '勝ち！', 44, kazari.NO_), ('make', 'まけちゃった', 30, AO5 + R('#f0f8ff')), ('atari', 'そろった！', 26, kazari.NO_), ('kaze', 'しっぽの風！', 26, MI5 + R('#f4fff0')), ('tban', 'たまりんの番', 22, MI5 + R('#f4fff0')), ('kban', 'ふたりの番', 22, AK), ('hazimari', '勝負！', 44, TE)): im = kazari.kakegoe(s, z, P); add('w_' + n, im, im.shape[1] / 2, im.shape[0] / 2)
def moji():
    from fontTools.ttLib import TTFont
    t = ''.join(open(p, encoding='utf8').read() for p in glob.glob(_K + '*.js')); ch = sorted(set(re.sub(r'[\x00-\x1f]', '', re.sub(r'//.*', '', t))) | set(map(chr, range(32, 127))) | set('　、。……！？「」―～0123456789×')); G = {}; CM = set(TTFont(F + 'fp12jp.ttf').getBestCmap())
    for key, size in ((16, 16), (12, 12)):
        f0 = ImageFont.truetype(F + '_fontpkg-dot-gothic16-1.100.0/package/DotGothic16-Regular.ttf', 16) if key == 16 else ImageFont.truetype(F + 'fp12jp.ttf', 12); f1 = f0 if key == 16 else ImageFont.truetype(F + 'fp12la.ttf', 12)
        for c in ch:
            f = f1 if key == 12 and (ord(c) < 0x2000 or ord(c) not in CM) else f0; im = Image.new('1', (size * 2, size * 2)); d = ImageDraw.Draw(im); d.fontmode = '1'; d.text((4, 4), c, font=f, fill=1); m = np.asarray(im); a = int(round(f.getlength(c)))
            if not m.any(): G[key, c] = (None, 0, 0, a); continue
            ys, xs = np.where(m); b = m[ys.min():ys.max() + 1, xs.min():xs.max() + 1]; g = blank(b.shape[1], b.shape[0]); g[b] = 255; G[key, c] = (g, int(xs.min()) - 4, int(ys.min()) - 4, a)
    print('字', len(ch)); return G
def narabe(items, W):
    items = sorted(items, key=lambda t: (-t[1].shape[0], -t[1].shape[1])); x = y = 1; row = 0; pos = {}; pg = blank(W, 3000)
    for n, im in items:
        h, w = im.shape[:2]
        if x + w + 1 > W: x = 1; y += row + 1; row = 0
        pg[y:y + h, x:x + w] = im; pos[n] = (x, y, w, h); x += w + 1; row = max(row, h)
    return pg[:y + row + 2].copy(), pos
def kaku(im, p): Image.fromarray(im, 'RGBA').save(p, optimize=True); print(os.path.basename(p), im.shape, os.path.getsize(p))
if __name__ == '__main__':
    C = _E + '/tmp/efuda_e.pkl'; new = max(os.path.getmtime(p) for p in glob.glob(_E + '/*.py') if not p.endswith('kumi.py') or '-a' in sys.argv)
    if os.path.exists(C) and os.path.getmtime(C) > new: S = pickle.load(open(C, 'rb'))
    else:
        buhin(); pickle.dump(S, open(C, 'wb'))
        for n, im in (('heya_y', heya.heya(640, 360)), ('heya_t', heya.heya(400, 880, False)), ('yoru_y', heya.heya(640, 360, aka=0)), ('yoru_t', heya.heya(400, 880, False, 0)), ('nuno_y', heya.nuno(640, 360, 84, 104, 10)), ('nuno_t', heya.nuno(400, 880, 108, 8, 150))): im = im.copy(); im[..., 3] = 255; kaku(im, f'{OUT}b_{n}.png')
    p, q = narabe([(n, v[0]) for n, v in S.items()], 1400); kaku(p, OUT + 'e.png'); G = moji(); g, r = narabe([(k, v[0]) for k, v in G.items() if v[0] is not None], 1000); kaku(g, OUT + 'g.png')
    json.dump({'S': {n: [*q[n], round(v[1], 1), round(v[2], 1)] for n, v in S.items()}, 'G': {str(z): {c: [*(r[(z, c)] if v[0] is not None else (0, 0, 0, 0)), v[1], v[2], v[3]] for (k, c), v in G.items() if k == z} for z in (16, 12)}}, open(OUT + 'e.json', 'w', encoding='utf8'), default=int, ensure_ascii=False, separators=(',', ':'))

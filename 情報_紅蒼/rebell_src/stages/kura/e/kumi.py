# -*- coding: utf-8 -*-
"""絵を 1 枚の紙（e.png）と、背景（b_*.png）にまとめる。並びは e.json"""
import os as _o; _E = _o.path.dirname(_o.path.abspath(__file__)); _K = _o.path.normpath(_E + '/..') + '/'      # ここ（元の絵 src/・字体 ji/・途中の物 tmp/ は、手元だけ）と stages/kura
import glob, re, json, os, sys
from px import *
import yuka, mono, hito, haikei, kazari
from PIL import ImageFont, ImageDraw, ImageFilter
import functools
OUT = SRC = _K; os.makedirs(OUT, exist_ok=True); S = {}; F = _E + '/ji/'
def add(n, im, ax=0, ay=0, cut=True):
    if cut and im[..., 3].any(): im, x, y = trim(im); ax -= x; ay -= y
    S[n] = (im, ax, ay)
OMO = hito.OMO
def hera(a, n): h, w = a.shape[:2]; p = a.reshape(-1, 3).astype(float); rs = np.random.RandomState(1); pal = hito.kmeans(p[rs.choice(len(p), min(len(p), 5000), replace=False)] * OMO, n) / OMO; i = (((p[:, None] - pal[None]) * OMO) ** 2).sum(2).argmin(1); return np.clip(pal[i] + .5, 0, 255).astype(np.uint8).reshape(h, w, 3)
def kao(n):
    im = Image.open(_E + f'/src/kao/face_{n}.png').convert('RGB'); w, h = im.size
    if w < 300: box = (0, 0, int(h * 96 / 84), h) if n[0] == 'k' else (20, 0, 20 + int(h * 96 / 84), h); box = (w - int(h * 96 / 84), 0, w, h)
    else: q = .94; W = w * q; H = W * 84 / 96; x = (w - W) / 2; y = 4; H = min(H, h - 6); W = H * 96 / 84; x = (w - W) / 2; box = (x, y, x + W, y + H)
    im = im.crop(tuple(map(int, box))).resize((96, 84), Image.LANCZOS).filter(ImageFilter.UnsharpMask(.8, 60, 1)); o = blank(96, 84); o[..., :3] = hera(np.asarray(im), 44); o[..., 3] = 255; return o
KAO = 'k_normal k_smile k_surprise k_wonder k_grin k_cheer k_warm k_tehe k_sad k_serious k_wry a_normal a_smile a_surprise a_puzzled a_relief a_cheer a_sad a_tease a_cool a_wry a_dream'.split()
OKII = 'idle0 idle1 idle3 walk0 walk1 walk2 walk3 joy2 joy3 surprise1 sad1 shy1 getup1 getup2 stance1 gem0'.split()
AKA5, AO5, CH5 = R('#5c1024 #8c1c34 #c43444 #ec5c58 #ff9a84'), R('#14204c #22387c #3454b0 #5c84dc #a4c8ff'), R('#3a2418 #6c4424 #a87038 #d8a058 #f8dc9c')
def buhin():
    for k in range(4): add(f'yuka{k}', yuka.yuka(k), 0, 0, False); add(f'nure{k}', yuka.nure(k), 0, 0, False)
    for n in 'udlr': add('heri' + n, yuka.nure_heri(n), 0, 0)
    add('koori', yuka.koori(), 8, 6)
    for k in range(3): add(f'ue{k}', yuka.yama_ue(k), 0, 0, False); add(f'mae{k}', yuka.yama_mae(k), 0, 0, False)
    for n, f, ax, ay in (('fukuro', yuka.fukuro(), 22, 32), ('taru', yuka.taru(), 15, 37), ('ukidama', yuka.ukidama(), 23, 28), ('kihako', yuka.kihako(), 20, 48), ('nuno', yuka.tana(), 22, 42), ('rope', yuka.rope(), 17, 20), ('ranpu', yuka.ranpu(), 13, 0)): add('o_' + n, f, ax, ay)
    for i in (0, 1): add(f'ita{i}', yuka.ita(i), 0, 0, False)
    for i in range(5): add(f'to{i}', yuka.to(i), 0, 24, False)
    for k, n in (('$', 's'), ('a', 'a'), ('b', 'b'), ('c', 'c'), ('h', 'h')): add('hako_' + n, mono.hako_(k), 20, 46)
    add('hakoA_s', mono.hako_('$', 1), 20, 46); add('hakoA_h', mono.hako_('h', 1), 20, 46); add('futa', mono.futa(), 19, 7)
    for s, f in mono.SINA.items():
        add('sina_' + s, f(), 16, 28)
        for k in (None, 'a', 'b', 'c', 'h'): add(f'kami_{s}_{k or "s"}', mono.kami(s, None if k == 'h' else k, k == 'h'), 0, 0, False)
    for i in range(4): add(f'neko{i}', mono.neko(i), 18, 26)
    add('haato', mono.haato(), 7, 7)
    for n, q in (('kurenai', 'k'), ('aoi', 'a')):
        for k in hito.USE[n]: im, ax, ay = hito.chibi(n, k); add(f'{q}_{k}', im, ax, ay)
        for k in OKII:
            im, ax, ay = hito.moto(n, k); m = im[..., 3] >= 128; im[~m] = 0; im[m, 3] = 255; add(f'{q.upper()}_{k}', outline(im, '#0d0a22'), ax, ay)
    h = np.array(Image.open(_E + '/src/梨之迫ほのか_96コマ_ゲーム用.png').convert('RGBA'))
    for n in (78, 79): a = h[n // 8 * 96:n // 8 * 96 + 96, n % 8 * 128:n % 8 * 128 + 128].copy(); m = a[..., 3] >= 128; a[~m] = 0; a[m, 3] = 255; a[:, 78:] = 0 if False else a[:, 78:]; add(f'H_{n}', outline(a, '#0d0a22'), 64, 88)
    for n in KAO: add('kao_' + n, kao(n), 0, 0, False)
    add('jitensya', haikei.jitensya2(), 46, 62); add('hakoL', haikei.hakoL(), 46, 74); add('kami_nasi_h', mono.kami('nasi', None, True), 0, 0, False); add('nedoko', haikei.nedoko(), 75, 72); add('lamp', haikei.lamp(), 120, 0, False)
    for r in (8, 16, 32, 64): add(f'hikari{r}', kazari.hikari(r), r, r, False)
    for k in range(5): add(f'kira{k}', kazari.kira(k), 7, 7); add(f'kemuri{k}', kazari.kemuri(k), 11, 11)
    for k in range(3): add(f'onpu{k}', kazari.onpu(k), 6, 8)
    for k in ('kami', 'ban', 'osu', 'osu2'): add('mado_' + k, kazari.mado(k), 0, 0, False)
    for n, P in (('k', AKA5), ('a', AO5), ('n', CH5)): add('huda_' + n, kazari.nihuda(P), 0, 0, False)
    for o in (0, 1): add(f'hosi{o}', kazari.hosi(o), 12, 12); add(f'hosis{o}', kazari.hosi(o, 13), 6, 6)
    for k in kazari.ICON: add('ic_' + k, kazari.icon(k), 6, 6, False); add('iw_' + k, kazari.icon(k, '#f4f0ff'), 6, 6, False)
    for d, r in (('ue', 3), ('migi', 2), ('sita', 1)): add('ic_' + d, kazari.icon('hidari', r=r), 6, 6, False); add('iw_' + d, kazari.icon('hidari', '#f4f0ff', r=r), 6, 6, False)
    add('yubi', kazari.yubi(), 4, 0); add('tukami', kazari.tukami(), 5, 12, False)
    for d in range(4): add(f'yaK{d}', kazari.ya(d, yuka.AKA[2:]), 10, 10); add(f'yaA{d}', kazari.ya(d, yuka.AO[1:]), 10, 10)
    add('daiji', kazari.daiji(), 210, 0); add('daijiT', kazari.daiji(True), 125, 0)
    for n, s, z, P in (('okaeri', 'おかえり！', 40, kazari.NO_), ('zenbu', 'ぜんぶ、おかえり', 30, kazari.NO_)): im = kazari.kakegoe(s, z, P); add('w_' + n, im, im.shape[1] / 2, im.shape[0] / 2)
def moji():
    from fontTools.ttLib import TTFont
    t = ''.join(open(p, encoding='utf8').read() for p in glob.glob(SRC + '*.js')); ch = sorted(set(re.sub(r'[\x00-\x1f]', '', re.sub(r'//.*', '', t))) | set(map(chr, range(32, 127))) | set('　、。……！？「」―～0123456789×')); G = {}; CM = set(TTFont(F + 'fp12jp.ttf').getBestCmap())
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
def kaku(im, p):
    a = Image.fromarray(im, 'RGBA'); cs = a.getcolors(256)
    if cs: a = a.convert('P', palette=Image.ADAPTIVE) if False else a
    a.save(p, optimize=True); print(os.path.basename(p), im.shape, os.path.getsize(p))
if __name__ == '__main__':
    import pickle; C = _E + '/tmp/kura_e.pkl'; new = max(os.path.getmtime(p) for p in glob.glob(_E + '/*.py') if not p.endswith('kumi.py') or '-a' in sys.argv)
    if os.path.exists(C) and os.path.getmtime(C) > new: S = pickle.load(open(C, 'rb'))
    else:
        buhin(); pickle.dump(S, open(C, 'wb'))
        for n, im in [('soko_y', haikei.soko(640, 360)), ('soko_t', haikei.soko(400, 880, False)), ('fune_y', haikei.kanpan(640, 360)), ('fune_t', haikei.kanpan(400, 880, False))] + [(f'sora{k}', haikei.sora(k)) for k in range(4)]: kaku(im, f'{OUT}b_{n}.png')
    p, q = narabe([(n, v[0]) for n, v in S.items()], 1400); kaku(p, OUT + 'e.png'); G = moji(); g, r = narabe([(k, v[0]) for k, v in G.items() if v[0] is not None], 1000); kaku(g, OUT + 'g.png')
    json.dump({'S': {n: [*q[n], round(v[1], 1), round(v[2], 1)] for n, v in S.items()}, 'G': {str(z): {c: [*(r[(z, c)] if v[0] is not None else (0, 0, 0, 0)), v[1], v[2], v[3]] for (k, c), v in G.items() if k == z} for z in (16, 12)}}, open(OUT + 'e.json', 'w', encoding='utf8'), default=int, ensure_ascii=False, separators=(',', ':'))

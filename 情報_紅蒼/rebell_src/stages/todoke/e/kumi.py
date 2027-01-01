# -*- coding: utf-8 -*-
"""絵を 3 枚の紙に、ならべてまとめる。0 = 部品と字、1 = 岬と通り、2 = ひなた。出力：Resources/e0〜e2.bytes（PNG）と e.txt、下見用の rgba"""
import os as _o; _E = _o.path.dirname(_o.path.abspath(__file__)); _R = _o.path.normpath(_E + '/../../..')      # ここ（元の絵 src/・字体 ji/・途中の物 tmp/ は、手元だけ）と rebell_src
import sys, os, glob, re, pickle
from px import *
from PIL import ImageFont, ImageDraw
import mono, mati, kei, hina
from kazaru import *
CS = _R + '/unity/todoke/Assets/Todoke/'; OUT = CS + 'Resources/'; S = {}; A = {}; B = {}; ADV = []


def add(n, im, ax=0, ay=0, cut=True, d=S):
    if cut and im[..., 3].any(): im, x, y = trim(im); ax -= x; ay -= y
    d[n] = (im, ax, ay)


CHIBI = list(range(0, 24)) + [24, 25, 27, 28, 29, 30, 31] + list(range(34, 48)) + [64, 66, 67, 68, 70, 71, 72, 73, 75, 76, 77, 78, 79, 85]; HAZU = list(range(0, 16)) + [32, 33, 36, 38, 39, 41, 42, 43, 68, 69, 70, 71, 72, 73, 74, 75, 76, 79]
def buhin():
    for q, P in (('y', mati.Y), ('a', mati.A)):
        asa = q == 'a'; add(q + '_ji', mati.ji(P), 0, 0, False); add(q + '_suna', mati.suna(P), 0, 0, False); add(q + '_hiku', mati.hiku(P), 0, 0, False)
        for k in range(4): add(f'{q}_isi{k}', mati.isidatami(k, P), 0, 0, False); add(f'{q}_mizu{k}', mati.mizu(k, P), 0, 0, False); add(f'{q}_hm{k}', mati.hanabira_miti(k, P), 0, 0, False)
        for n in 'urdl': [add(f'{q}_heri{n}{k}', mati.heri(n, k, P), 0, 0) for k in (0, 1)]
        for n in ('ur', 'dr', 'dl', 'ul'): add(f'{q}_kado{n}', mati.kado_(n, P), 0, 0)
        for k in range(5): a, h = mati.ie(k, P, asa=asa); add(f'{q}_ie{k}', a, 26, 51); add(f'{q}_iem{k}', h, 26, 51)
        for k in range(3): a, h = mati.ooie(k, P, asa); add(f'{q}_oo{k}', a, 48, 84); add(f'{q}_oom{k}', h, 48, 84)
        for n, c in (('fuku', 3), ('gaju', 2), ('basho', 2), ('ike', 3)): [add(f'{q}_{n}{k}', mati.ueki(n, k, P), 32, 70) for k in range(c)]
        add(q + '_ido', mati.ido(P), 22, 42); add(q + '_fune', mati.fune(P), 24, 27); add(q + '_kaki', mati.kaki(P), 23, 33); [add(f'{q}_ne{k}', mati.nenuki(k, P), 26, 56) for k in (0, 1)]; [add(f'{q}_mon{k}', mati.mon(P, k == 1), 26, 50) for k in (0, 1)]
    for n in 'fsb': [add(f'ki{n}{k}', mati.kihei(n, k), 24, 51) for k in range(4)]
    for n in 'fsb': [add(f'KI{n}{k}', mati.kihei(n, k, 1.8), 43, 92) for k in range(4)]
    for n, r in (('hana3', 20), ('hana2', 11), ('hana1', 7), ('hana0', 5)): im = mati.hana(r); add(n, im, im.shape[1] / 2, im.shape[0] / 2)
    im = mono.hosizuna(); add('sunaB', im, 18, 14); s = np.array(Image.fromarray(im).resize((18, 14), Image.BOX)); s[..., 3] = np.where(s[..., 3] > 120, 255, 0); add('sunaS', outline(s, '#1a0a24'), 9, 7); add('kago', mati.hako_kago(), 11, 18); add('kagoK', mati.hako_kago(False), 11, 18)
    for n, im in hina.kao().items(): add('kao_' + n, im, 0, 0, False)
    for k in range(5): add(f'kira{k}', kira(k), 7, 7); add(f'kemuri{k}', kemuri(k), 11, 11)
    for k in range(6): add(f'wa{k}', wa(k), 32, 32)
    for k in range(4): add(f'ha{k}', hanabira(k), 5, 5)
    for r in (8, 16, 32, 64): add(f'hikari{r}', hikari(r), r, r, False)
    t = blank(4, 4); t[...] = 255; add('ten', t, 0, 0, False)
    for k in ('kaiwa', 'ban', 'fuki', 'osu', 'osu2'): add('mado_' + k, mado(k), 0, 0, False)
    add('nafuda_h', nafuda(), 0, 0, False); add('nafuda_k', nafuda(P=AWO[2:]), 0, 0, False)
    for o in (0, 1): add(f'hosi{o}', hosi(o), 12, 12); add(f'hosis{o}', hosi(o, 13), 6, 6)
    for k in ICON: add('ic_' + k, icon(k), 6, 6, False)
    for k in ('hidari', 'sita', 'migi', 'ue', 'Q', 'E'): add('key_' + k, key(k), 8, 8, False)
    for nm, sz, rp, pk, rm in (('dC', 15, SIR, 'jersey-15', None), ('dS', 20, AOR, 'jersey-20', None)):
        for c, (im, a) in suuji(sz, rp, pk, rm).items(): S[f'{nm}{ord(c)}'] = (im, 3, 0); ADV.append((nm, ord(c), a))
    for n, s, sz, rp, wv in (('kati', 'とどいた', 40, SNR, 2), ('zenbu', '町じゅうに、とどいた', 32, TUR, 2), ('mitu', '見つかった', 32, TTR, 0), ('asa', '朝が きた', 36, SNR, 1), ('owari', 'おわり', 32, TUR, 0)): im = kakegoe(s, sz, rp, wave=wv); add('k_' + n, im, im.shape[1] / 2, im.shape[0] / 2, False)
    im = daiji(); add('daiji', im, im.shape[1] / 2, 0, False)
    for n in range(96): add(f'h{n}', hina.koma(n), 65, 88, d=B)
    for n in HAZU: add(f'i{n}', hina.koma(n, False), 65, 88, d=B)
    for n in CHIBI: add(f'c{n}', hina.chibi(n), 41, 55, d=B)
    for n in range(0, 16): add(f'd{n}', hina.chibi(n, False), 41, 55, d=B)


def haikei():
    for n, f in (('misaki', kei.misaki), ('tori', kei.tori)):
        for q in 'ya': add(f'{q}_{n}', f(q == 'a'), 0, 0, False, A)
    add('y_akari', kei.akari(), 0, 0, True, A); add('y_mae', kei.mae(False), 0, -440, True, A); add('a_mae', kei.mae(True), 0, -440, True, A)


def moji():
    t = ''.join(open(p, encoding='utf8').read() for p in glob.glob(CS + '**/*.cs', recursive=True)); ch = sorted(set(re.sub(r'[\x00-\x1f]', '', t)) | set(chr(c) for c in range(32, 127)) | set('　、。……！？「」―～0123456789×')); G = []
    from fontTools.ttLib import TTFont
    CM = set(TTFont(_E + '/ji/fp12jp.ttf').getBestCmap())
    for key, path, size in ((16, _E + '/ji/_fontpkg_dot-gothic16/package/DotGothic16-Regular.ttf', 16), (12, _E + '/ji/fp12jp.ttf', 12)):
        f0 = ImageFont.truetype(path, size); f1 = ImageFont.truetype(_E + '/ji/fp12la.ttf', 12) if key == 12 else f0
        for c in ch:
            f = f1 if key == 12 and (ord(c) < 0x2000 or ord(c) not in CM) else f0
            im = Image.new('1', (size * 2, size * 2)); d = ImageDraw.Draw(im); d.fontmode = '1'; d.text((4, 4), c, font=f, fill=1); m = np.asarray(im); a = int(round(f.getlength(c)))
            if not m.any(): G.append((key, ord(c), None, 0, 0, a)); continue
            ys, xs = np.where(m); b = m[ys.min():ys.max() + 1, xs.min():xs.max() + 1]; g = blank(b.shape[1], b.shape[0]); g[b] = 255; G.append((key, ord(c), g, int(xs.min()) - 4, int(ys.min()) - 4, a))
    print('字', len(ch)); return G


def narabe(items, W=2048, H=2048):
    items = sorted(items, key=lambda t: (-t[1].shape[0], -t[1].shape[1])); x = y = 1; row = 0; pos = {}; pg = blank(W, H)
    for n, im in items:
        h, w = im.shape[:2]
        if x + w + 1 > W: x = 1; y += row + 1; row = 0
        if y + h + 1 > H: raise SystemExit(f'入りきらない {n} {y}')
        pg[y:y + h, x:x + w] = im; pos[n] = (x, y, w, h); x += w + 1; row = max(row, h)
    h = (y + row + 1 + 3) // 4 * 4; print('たな', h, '/', H); return pg[:h].copy(), pos


if __name__ == '__main__':
    cache = _E + '/tmp/todoke_e.pkl'; src = max(os.path.getmtime(p) for p in glob.glob('*.py'))
    if os.path.exists(cache) and os.path.getmtime(cache) > src: S, A, B, ADV = pickle.load(open(cache, 'rb'))
    else: buhin(); haikei(); pickle.dump((S, A, B, ADV), open(cache, 'wb'))
    G = moji(); L = []; KAMI = []
    for i, d in enumerate((S, A, B)):
        p, q = narabe([(n, v[0]) for n, v in d.items()] + ([(('G', k, c), g) for k, c, g, *_ in G if g is not None] if i == 0 else [])); KAMI.append(p)
        for n, (im, ax, ay) in d.items(): L.append(f'S {n} {i} {q[n][0]} {q[n][1]} {q[n][2]} {q[n][3]} {ax:g} {ay:g}')
        if i == 0:
            for k, c, g, ox, oy, a in G: x, y, w, h = q[('G', k, c)] if g is not None else (0, 0, 0, 0); L.append(f'G {k} {c} {x} {y} {w} {h} {ox} {oy} {a}')
    for n, c, a in ADV: L.append(f'D {n} {c} {a}')
    os.makedirs(_E + '/tmp', exist_ok=True)
    for i, p in enumerate(KAMI): L.append(f'P {i} {p.shape[1]} {p.shape[0]}'); p.tofile(_E + f_E + '/tmp/e{i}.rgba')
    open(OUT + 'e.txt', 'w', encoding='utf8').write('\n'.join(L) + '\n')
    if '-k' not in sys.argv:
        for i, p in enumerate(KAMI): Image.fromarray(p, 'RGBA').save(f'{OUT}e{i}.bytes', format='PNG', optimize='-f' not in sys.argv); print(i, os.path.getsize(f'{OUT}e{i}.bytes'))

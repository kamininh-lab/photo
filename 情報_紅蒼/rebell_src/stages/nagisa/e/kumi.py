# -*- coding: utf-8 -*-
"""絵を 3 枚の紙に、ならべてまとめる。0 = 部品と字、1 = 浜、2 = 姉妹。出力：Resources/e0〜e2.bytes（PNG）と e.txt、下見用の rgba"""
import os as _o; _E = _o.path.dirname(_o.path.abspath(__file__)); _R = _o.path.normpath(_E + '/../../..')      # ここ（元の絵 src/・字体 ji/・途中の物 tmp/ は、手元だけ）と rebell_src
import sys, os, glob, re, pickle
from px import *
from PIL import ImageFont, ImageDraw
import mono, hama, sis
from kazaru import *
CS = _R + '/unity/nagisa/Assets/Nagisa/'; OUT = CS + 'Resources/'; S = {}; A = {}; B = {}; ADV = []


def add(n, im, ax=0, ay=0, cut=True, d=S):
    if cut and im[..., 3].any(): im, x, y = trim(im); ax -= x; ay -= y
    d[n] = (im, ax, ay)


def buhin():
    for k, f in mono.MONO.items(): add(f'm{k}', f(), 18, 14)
    add('m6', mono.kara(False), 20, 14); add('m7', mono.kara(True), 20, 16)
    for z in range(4):
        for w in range(3): im = mono.tamago(z, w); add(f'tama{z}{w}', im, im.shape[1] / 2, im.shape[0], False)
        u, d = mono.tamago_wari(z); c = u.shape[1] / 2, u.shape[0]; add(f'wariu{z}', u, *c, False); add(f'waris{z}', d, *c, False)
    for k in range(4): add(f'kame{k}', mono.kame(k), 13, 16, False); add(f'kamo{k}', mono.kame(k, False), 9, 11, False)
    add('sara', mono.sara(), 23, 8, False); [add(f'kakera{k}', mono.kakera(k), 5, 5) for k in range(8)]
    for k in range(3): add(f'jun{k}', sis.junshiki(k), 88, 44, False)
    for n, im in sis.kao().items(): add('kao_' + n, im, 0, 0, False)
    add('obi_h', sis.obi('h'), 0, 0, False); add('obi_l', sis.obi('l'), 0, 0, False); add('shashin', sis.shashin(), 89, 66, False); add('su', su(), 32, 11, False); add('medama', medama(), 18, 53)
    for k in range(5): add(f'kira{k}', kira(k), 7, 7); add(f'kemuri{k}', kemuri(k), 11, 11)
    for k in range(6): add(f'wa{k}', wa(k), 32, 32)
    for k in range(4): add(f'ha{k}', hanabira(k), 5, 5)
    for r in (8, 16, 32, 64): add(f'hikari{r}', hikari(r), r, r, False)
    t = blank(4, 4); t[...] = 255; add('ten', t, 0, 0, False)
    for k in ('kaiwa', 'ban', 'fuki', 'osu', 'osu2'): add('mado_' + k, mado(k), 0, 0, False)
    add('nafuda_h', nafuda(), 0, 0, False); add('nafuda_l', nafuda(P=AWO[2:]), 0, 0, False); add('yaji', yajirusi(), 13, 7.5)
    for o in (0, 1): add(f'hosi{o}', hosi(o), 12, 12); add(f'hosis{o}', hosi(o, 13), 6, 6)
    for k in ICON: add('ic_' + k, icon(k), 6, 6, False)
    for k in ('hidari', 'sita', 'migi', 'A', 'S', 'D', 'Q', 'E'): add('key_' + k, key(k), 8, 8, False)
    for nm, sz, rp, pk, rm in (('dA', 20, TUR, 'jersey-20', '#14285a'), ('dB', 25, TUR, 'jersey-25', '#14285a'), ('dC', 15, SIR, 'jersey-15', None), ('dS', 20, AOR, 'jersey-20', None)):
        for c, (im, a) in suuji(sz, rp, pk, rm).items(): S[f'{nm}{ord(c)}'] = (im, 3, 0); ADV.append((nm, ord(c), a))
    for n, s, sz, rp, wv in (('hajime', 'はじめ！', 36, MIR, 1), ('ookii', '大きな卵！', 32, AOR, 2), ('tokudai', '特大の卵！', 38, TUR, 2), ('kati', '海へ、おかえり', 36, SNR, 1), ('kati1', 'できた！', 38, SNR, 2), ('mou', 'もう一回', 32, TTR, 0), ('sio', '満ち潮', 32, AOR, 1), ('aka', '探照灯', 32, SNR, 1), ('saigo', 'まん中を、ふたりで', 32, TUR, 1), ('satuei', '撮影', 34, TUR, 0), ('kekkai', '結界', 34, AOR, 0), ('asa', '朝が きた', 36, SNR, 1), ('owari', 'おわり', 32, TUR, 0)): im = kakegoe(s, sz, rp, wave=wv); add('k_' + n, im, im.shape[1] / 2, im.shape[0] / 2, False)
    im = daiji(); add('daiji', im, im.shape[1] / 2, 0, False)
    for w, p in (('hi', 'h'), ('le', 'l')):
        for n in range(96): add(f'{p}{n}', sis.koma(w, n), 65, 88, d=B)


def haikei():
    for a, q in ((False, 'y'), (True, 'a')):
        add(q + '_hama', hama.hama(a), 0, 0, False, A); add(q + '_mae', hama.mae(a), 0, -440, True, A)
        for k in range(6): add(f'{q}_nami{k}', hama.nami(k, a), 0, 0, True, A)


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
    cache = _E + '/tmp/nagisa_e.pkl'; src = max(os.path.getmtime(p) for p in glob.glob('*.py'))
    if os.path.exists(cache) and os.path.getmtime(cache) > src: S, A, B, ADV = pickle.load(open(cache, 'rb'))
    else: buhin(); haikei(); pickle.dump((S, A, B, ADV), open(cache, 'wb'))
    G = moji(); L = []; KAMI = []
    for i, d in enumerate((S, A, B)):
        p, q = narabe([(n, v[0]) for n, v in d.items()] + ([(('G', k, c), g) for k, c, g, *_ in G if g is not None] if i == 0 else [])); KAMI.append(p)
        for n, (im, ax, ay) in d.items(): L.append(f'S {n} {i} {q[n][0]} {q[n][1]} {q[n][2]} {q[n][3]} {ax:g} {ay:g}')
        if i == 0:
            for k, c, g, ox, oy, a in G: x, y, w, h = q[('G', k, c)] if g is not None else (0, 0, 0, 0); L.append(f'G {k} {c} {x} {y} {w} {h} {ox} {oy} {a}')
    for n, c, a in ADV: L.append(f'D {n} {c} {a}')
    os.makedirs(ROOT + 'kensa/gamen/e', exist_ok=True)
    for i, p in enumerate(KAMI): L.append(f'P {i} {p.shape[1]} {p.shape[0]}'); p.tofile(f'{ROOT}kensa/gamen/e/e{i}.rgba')
    open(OUT + 'e.txt', 'w', encoding='utf8').write('\n'.join(L) + '\n')
    if '-k' not in sys.argv:
        for i, p in enumerate(KAMI): Image.fromarray(p, 'RGBA').save(f'{OUT}e{i}.bytes', format='PNG', optimize='-f' not in sys.argv); print(i, os.path.getsize(f'{OUT}e{i}.bytes'))

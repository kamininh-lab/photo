# -*- coding: utf-8 -*-
"""絵を 3 枚の紙に、ならべてまとめる。0 = 部品と字と料理、1 = 景色と食堂、2 = 人。出力：Resources/e0〜e2.bytes（PNG）と e.txt、下見用の rgba"""
import os as _o; _E = _o.path.dirname(_o.path.abspath(__file__)); _R = _o.path.normpath(_E + '/../../..')      # ここ（元の絵 src/・字体 ji/・途中の物 tmp/ は、手元だけ）と rebell_src
import sys, os, glob, re, pickle
from px import *
from PIL import ImageFont, ImageDraw
import hana as HN, umi, manta, tubu, saki, dare
from kazaru import *
CS = _R + '/unity/siomati/Assets/Siomati/'; OUT = CS + 'Resources/'; S = {}; A = {}; B = {}; ADV = []


def add(n, im, ax=0, ay=0, cut=True, d=S):
    if cut and im[..., 3].any(): im, x, y = trim(im); ax -= x; ay -= y
    d[n] = (im, ax, ay)


def buhin():
    for n, r in (('hana2', 11), ('hana1', 7), ('hana0', 5)): im = HN.hana(r); add(n, im, im.shape[1] / 2, im.shape[0] / 2)
    for n, im in dare.kao().items(): add('kao_' + n, im, 0, 0, False, B)
    for k in range(5): add(f'kira{k}', kira(k), 7, 7); add(f'kemuri{k}', kemuri(k), 11, 11)
    for k in range(6): add(f'wa{k}', wa(k), 32, 32)
    for k in range(4): add(f'ha{k}', hanabira(k), 5, 5)
    for r in (8, 16, 32, 64): add(f'hikari{r}', hikari(r), r, r, False)
    t = blank(4, 4); t[...] = 255; add('ten', t, 0, 0, False)
    for k in ('kaiwa', 'ban', 'fuki', 'osu', 'osu2'): add('mado_' + k, mado(k), 0, 0, False)
    im = blank(13, 9); paint(im, poly(13, 9, [(0, 0), (13, 0), (6.5, 9)]), LINE); paint(im, poly(13, 9, [(1.6, 0), (11.4, 0), (6.5, 6.6)]), '#f4fbff'); im[0][1:12] = (*hx('#f4fbff'), 255); add('sippo', im, 6, 1, False)
    add('nafuda_h', nafuda(), 0, 0, False); add('nafuda_a', nafuda(P=AWO[2:]), 0, 0, False); add('waku', tubu.waku(), 0, 0, False)
    for o in (0, 1): add(f'hosi{o}', hosi(o), 12, 12); add(f'hosis{o}', hosi(o, 13), 6, 6)
    for k in ('pause', 'next', 'nao'): add('ic_' + k, icon(k), 6, 6, False)
    im = icon('nao')[:, ::-1]; add('ic_nao2', im, 6, 6, False)
    for k in ('hidari', 'sita', 'migi', 'ue', 'Z', 'X', 'C'): add('key_' + k, key(k), 8, 8, False)
    for n in (20, 28):
        for i in range(3):
            for m in range(-1, 4): add(f't{n}_{i}_{m + 1}', tubu.tama(n, i, m), 0, 0, False)
            for f in range(4): add(f'g{n}_{i}_{f}', tubu.kage(n, i, f), 0, 0, False)
        add(f'siro{n}', tubu.siro(n), 0, 0, False)
        for f in range(4): add(f'uzu{n}_{f}', tubu.uzu(n, f), 0, 0, False); im, ax, ay = tubu.uki(n, f); add(f'uki{n}_{f}', im, ax, ay, False)
        for k in range(4):
            for i in range(-1, 3): add(f's{n}_{k}_{i + 1}', umi.sango(n, k, i), 0, 0, False)
    for k in range(3):
        for f in range(2): add(f'sk{k}_{f}', tubu.sakana(k, f), 11, 7)
    for nm, sz, rp, pk, rm in (('dC', 15, SIR, 'jersey-15', None), ('dS', 20, AOR, 'jersey-20', None), ('dT', 20, TUR, 'jersey-20', None)):
        for c, (im, a) in suuji(sz, rp, pk, rm).items(): S[f'{nm}{ord(c)}'] = (im, 3, 0); ADV.append((nm, ord(c), a))
    for n, s, sz, rp, wv in (('hajime', '手当て、はじめ', 34, AOR, 2), ('kati', '手当て、おわり', 36, TUR, 2), ('make', '光が とどかない', 32, TTR, 0), ('sio', '潮が うごく', 30, MIR, 2), ('sin', '新記録！', 30, SNR, 1)): im = kakegoe(s.replace(' ', ''), sz, rp, rim='#101848', wave=wv); add('k_' + n, im, im.shape[1] / 2, im.shape[0] / 2, False)
    for i in range(2, 10): im = kakegoe(f'{i}れんさ' + ('' if i < 4 else '！'), 24 + min(i, 6) * 2, (MIR, AOR, TUR, SNR)[min(3, i - 2)], rim='#101848', wave=1); add(f'k_r{i}', im, im.shape[1] / 2, im.shape[0] / 2, False)
    im = daiji(); add('daiji', im, im.shape[1] / 2, 0, False)


def haikei():
    for n, im in zip(('sora', 'mizu', 'siroi', 'iki', 'asa'), umi.zenbu()): add(n, im, 0, 0, False, A)
    for f in range(8): add(f'mm{f}', manta.mae(f), 95, 60, True, A); add(f'my{f}', manta.yoko(f), 92, 50, True, A)
    for f in range(4): add(f'km{f}', manta.kamome(f), 38, 20, True, A)


def hitobito():
    for n, k, e in (('su0', 'idle0', None), ('su1', 'idle1', None), ('su2', 'idle0', 'idle2'), ('su3', 'walk0', None), ('su4', 'walk2', None)): im, ax, ay = saki.suwaru(k, e); add(n, im, ax, ay, True, B)


def moji():
    t = ''.join(open(p, encoding='utf8').read() for p in glob.glob(CS + '**/*.cs', recursive=True)); ch = sorted(set(re.sub(r'[\x00-\x1f]', '', t)) | set(chr(c) for c in range(32, 127)) | set('　、。……！？「」―～0123456789×')); G = []
    for key, path, size in ((16, _E + '/ji/_fontpkg_dot-gothic16/package/DotGothic16-Regular.ttf', 16), (12, _E + '/ji/fp12jp.ttf', 12)):
        f0 = ImageFont.truetype(path, size); fl = ImageFont.truetype(_E + '/ji/fp12la.ttf', 12)
        for c in ch:
            f = fl if size == 12 and ord(c) < 127 else f0
            im = Image.new('1', (size * 2, size * 2)); d = ImageDraw.Draw(im); d.fontmode = '1'; d.text((4, 4), c, font=f, fill=1); m = np.asarray(im); a = int(round(f.getlength(c)))
            if size == 12 and c == '…': m = np.zeros((24, 24), bool); m[10:12, [5, 6, 9, 10, 13, 14]] = True      # この字体には無いので、点を打つ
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
    cache = _E + '/tmp/siomati_e.pkl'; src = max(os.path.getmtime(p) for p in glob.glob('*.py'))
    if os.path.exists(cache) and os.path.getmtime(cache) > src: S, A, B, ADV = pickle.load(open(cache, 'rb'))
    else: buhin(); haikei(); hitobito(); pickle.dump((S, A, B, ADV), open(cache, 'wb'))
    G = moji(); L = []; KAMI = []
    for i, d in enumerate((S, A, B)):
        p, q = narabe([(n, v[0]) for n, v in d.items()] + ([(('G', k, c), g) for k, c, g, *_ in G if g is not None] if i == 0 else [])); KAMI.append(p)
        for n, (im, ax, ay) in d.items(): L.append(f'S {n} {i} {q[n][0]} {q[n][1]} {q[n][2]} {q[n][3]} {ax:g} {ay:g}')
        if i == 0:
            for k, c, g, ox, oy, a in G: x, y, w, h = q[('G', k, c)] if g is not None else (0, 0, 0, 0); L.append(f'G {k} {c} {x} {y} {w} {h} {ox} {oy} {a}')
    for n, c, a in ADV: L.append(f'D {n} {c} {a}')
    os.makedirs(_E + '/tmp', exist_ok=True)
    for i, p in enumerate(KAMI): L.append(f'P {i} {p.shape[1]} {p.shape[0]}'); p.tofile(_E + f_E + '/tmp/e{i}.rgba')
    os.makedirs(OUT, exist_ok=True); open(OUT + 'e.txt', 'w', encoding='utf8').write('\n'.join(L) + '\n')
    if '-k' not in sys.argv:
        for i, p in enumerate(KAMI): Image.fromarray(p, 'RGBA').save(f'{OUT}e{i}.bytes', format='PNG', optimize='-f' not in sys.argv); print(i, os.path.getsize(f'{OUT}e{i}.bytes'))

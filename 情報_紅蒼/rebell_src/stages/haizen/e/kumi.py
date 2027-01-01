# -*- coding: utf-8 -*-
"""絵を 3 枚の紙に、ならべてまとめる。0 = 部品と字と料理、1 = 景色と食堂、2 = 人。出力：Resources/e0〜e2.bytes（PNG）と e.txt、下見用の rgba"""
import os as _o; _E = _o.path.dirname(_o.path.abspath(__file__)); _R = _o.path.normpath(_E + '/../../..')      # ここ（元の絵 src/・字体 ji/・途中の物 tmp/ は、手元だけ）と rebell_src
import sys, os, glob, re, pickle
from px import *
from PIL import ImageFont, ImageDraw
import mati, kei, heya, machi, ryori, dare
from kazaru import *
CS = _R + '/unity/haizen/Assets/Haizen/'; OUT = CS + 'Resources/'; S = {}; A = {}; B = {}; ADV = []


def add(n, im, ax=0, ay=0, cut=True, d=S):
    if cut and im[..., 3].any(): im, x, y = trim(im); ax -= x; ay -= y
    d[n] = (im, ax, ay)


def buhin():
    for n in range(9): add(f'ry{n}', ryori.ry(n), 17, 15)
    for n in (20, 21): add(f'ry{n}', ryori.ry(n), 17, 15)
    add('futa', ryori.futa(), 17, 15)
    for n, r in (('hana2', 11), ('hana1', 7), ('hana0', 5)): im = mati.hana(r); add(n, im, im.shape[1] / 2, im.shape[0] / 2)
    for n, im in dare.kao().items(): add('kao_' + n, im, 0, 0, False, B)
    for k in range(5): add(f'kira{k}', kira(k), 7, 7); add(f'kemuri{k}', kemuri(k), 11, 11)
    for k in range(6): add(f'wa{k}', wa(k), 32, 32)
    for k in range(4): add(f'ha{k}', hanabira(k), 5, 5)
    for r in (8, 16, 32, 64): add(f'hikari{r}', hikari(r), r, r, False)
    t = blank(4, 4); t[...] = 255; add('ten', t, 0, 0, False)
    for k in ('kaiwa', 'ban', 'fuki', 'osu', 'osu2'): add('mado_' + k, mado(k), 0, 0, False)
    f = mado('fuki'); k = (f[..., :3] == hx(LINE)).all(-1) & (f[..., 3] > 0); f[k, :3] = hx('#2c5cd0'); add('mado_fukiA', f, 0, 0, False)
    for q, c in (('', LINE), ('A', '#2c5cd0')): im = blank(13, 9); paint(im, poly(13, 9, [(0, 0), (13, 0), (6.5, 9)]), c); paint(im, poly(13, 9, [(1.6, 0), (11.4, 0), (6.5, 6.6)]), '#f4fbff'); im[0][1:12] = (*hx('#f4fbff'), 255); add('sippo' + q, im, 6, 1, False)
    add('nafuda_h', nafuda(), 0, 0, False); add('nafuda_a', nafuda(P=AWO[2:]), 0, 0, False)
    for o in (0, 1): add(f'hosi{o}', hosi(o), 12, 12); add(f'hosis{o}', hosi(o, 13), 6, 6)
    for k in ('pause', 'next', 'okawari', 'kaeru'): add('ic_' + k, icon(k), 6, 6, False)
    for k in ('hidari', 'sita', 'migi', 'ue', 'Q'): add('key_' + k, key(k), 8, 8, False)
    for nm, sz, rp, pk, rm in (('dC', 15, SIR, 'jersey-15', None), ('dS', 20, AOR, 'jersey-20', None), ('dT', 20, TUR, 'jersey-20', None)):
        for c, (im, a) in suuji(sz, rp, pk, rm).items(): S[f'{nm}{ord(c)}'] = (im, 3, 0); ADV.append((nm, ord(c), a))
    for n, s, sz, rp, wv in (('kaiten', 'さあ、めしあがれ！', 34, TUR, 2), ('wa', 'いただきます！', 38, SNR, 2), ('kati', 'ごちそうさま！', 36, TUR, 2), ('owari', 'そこまで！', 34, SNR, 0), ('make', 'もう いちど', 32, TTR, 0), ('sin', '新記録！', 30, SNR, 1)): im = kakegoe(s.replace(' ', ''), sz, rp, rim='#4a1438', wave=wv); add('k_' + n, im, im.shape[1] / 2, im.shape[0] / 2, False)
    im = daiji(); add('daiji', im, im.shape[1] / 2, 0, False)
    im = np.zeros((19, 19, 4), np.uint8); x, y = grid(19, 19); r = np.hypot(x - 9.5, y - 9.5); a = np.arctan2(y - 9.5, x - 9.5); shade(im, (r < 9) & (r > 5.5) & (np.cos(a * 8) > .2), .6 + 0 * x, TUR, .2); m = r < 5.4; paint(im, dil(m), '#8a2c14'); shade(im, m, np.clip(.8 - .05 * (y - 4), 0, .99), R('#e05a28 #ff9040 #ffc85c #fff0b0'), .3); add('hi', im, 9, 9)


def haikei():
    add('tori', kei.tori(True), 0, 0, False, A); add('mae', kei.mae(True), 0, -440, True, A)
    add('kabe', heya.kabe(), 440, 196, False, A); add('iriguti', heya.iriguti(), 440, 0, False, A); add('yuka', heya.yuka(), 0, 0, False, A)
    add('tukue', heya.tukue(), 70, 40, True, A); add('siki', heya.sikimono(), 22, 5, True, A); add('kage', heya.kage_(28, 8), 14, 4, False, A); add('kageL', heya.kage_(146, 18), 73, 9, False, A)
    for k in range(4): add(f'noren{k}', heya.noren(k), 22, 0, False, A)
    for k in range(3): add(f'tubo{k}', heya.tubo(k), 22, 60, True, A)
    for k in range(2): add(f'neko{k}', heya.neko(k), 17, 18, False, A)


def hitobito():
    for n in range(10):
        for p in machi.POSE: im, ax, ay = machi.hito(n, p); add(f'g{n}{p}', im, ax, ay, True, B)
        im = trim(machi.hito(n, 'sw')[0])[0]; h = 21 if n in (3, 8) else 19; c = (im.shape[1] - 22) // 2 if n not in (3, 8) else (im.shape[1] - 28) // 2; add(f'kb{n}', im[:h, max(0, c):max(0, c) + (22 if n not in (3, 8) else 28)], 11 if n not in (3, 8) else 14, 10, False, B)
    for i, (n, ps) in enumerate((('s', 'idle0 idle1 idle2 idle0 idle1 idle0'), ('h', 'idle0 idle1 taunt1 victory0 idle1 hurt0'), ('m', 'idle0 idle1 talk1 victory0 idle1 surprise0'), ('l', 'idle0 idle1 surprise0 victory0 idle1 idle0'))):
        for p, k in zip(machi.POSE, ps.split()): im, ax, ay = dare.suwaru(n, k); add(f'g{10 + i}{p}', im, ax, ay, True, B)
        for k in range(4): im, ax, ay = dare.tatu(n, f'walk{k}'); add(f'g{10 + i}w{k}', im, ax, ay, True, B)
        im = trim(dare.suwaru(n, 'idle0')[0])[0]; w = im.shape[1]; add(f'kb{10 + i}', im[:19], w / 2, 10, False, B)
    for n in 'ka':
        for k in [f'{a}{i}' for a in ('idle', 'walk', 'run') for i in range(4)] + 'hurt1 joy2 joy3 surprise1 sad1 sad2 shy1 gem0'.split(): im, ax, ay = dare.tatu(n, k); add(f'{n}_{k}', im, ax, ay, True, B)
        im = trim(dare.suwaru(n, 'idle0')[0])[0]; w = im.shape[1]; add('kb' + str('ka'.index(n) + 20), im[:20], w / 2 + (2 if n == 'a' else 0), 10, False, B)
        for k in ('idle0', 'idle1', 'joy2', 'joy3', 'surprise1'): im, ax, ay = dare.suwaru(n, k); add(f'{n}s_{k}', im, ax, ay, True, B)
    for na, n, k, r in dare.NERU: im, ax, ay = dare.suwaru(n, k, r); add(na, im, ax, ay, True, B)
    for k in [f'{a}{i}' for a in ('idle', 'walk', 'run') for i in range(4)] + ['victory0', 'taunt1', 'hurt0', 'land1']: im, ax, ay = dare.tatu('h', k); add(f'h_{k}', im, ax, ay, True, B)
    for n in 'sml':
        for k in [f'{a}{i}' for a in ('idle', 'walk') for i in range(4)]: im, ax, ay = dare.tatu(n, k); add(f'{n}_{k}', im, ax, ay, True, B)
    # 外の場面の、大きい姿（主君のドット絵のまま）
    for n in 'kasml':
        for k in [f'{a}{i}' for a in ('idle', 'walk') for i in range(4)] + ('surprise1 surprise2 joy2 joy3 gem0 shy2 run0 run1 run2 run3'.split() if n in 'ka' else ['talk1'] if n == 'm' else []): im, ax, ay = dare.moto(n, k); add(f'{n}B_{k}', outline(im, LINE), ax, ay, True, B)
    R_ = _R + '/unity/todoke/Assets/Todoke/Resources/'; kami = load(R_ + 'e2.bytes'); P = {l.split()[1]: l.split() for l in open(R_ + 'e.txt', encoding='utf8') if l.startswith('S h')}      # 「花をとどける夜」の絵の紙の、ひなた
    for na, ks in (('idle', (0, 1, 2, 3)), ('walk', (8, 9, 10, 11)), ('yubi', (32, 33, 34)), ('koe', (44, 45, 46, 47)), ('yatta', (76, 77, 78))):
        for i, k in enumerate(ks):
            _, _, _, x, y, w, h, ax, ay = P[f'h{k}']; x, y, w, h = map(int, (x, y, w, h)); ax, ay = float(ax), float(ay); z = pad(kami[y:y + h, x:x + w], 3, 3, 3, 3).astype(float); al = z[..., 3:] / 255; z[..., :3] *= al; sc = .82; w, h = int((w + 6) * sc + .5), int((h + 6) * sc + .5); q = np.dstack([np.asarray(Image.fromarray(z[..., c].astype(np.float32)).resize((w, h), Image.LANCZOS)) for c in range(4)]); m = q[..., 3] > 118; o = blank(w, h); o[m, :3] = np.clip(q[m][:, :3] / (q[m][:, 3:] / 255), 0, 255); o[m, 3] = 255; add(f'hB_{na}{i}', o, (ax + 3) * sc, (ay + 3) * sc, True, B)


def moji():
    t = ''.join(open(p, encoding='utf8').read() for p in glob.glob(CS + '**/*.cs', recursive=True)); ch = sorted(set(re.sub(r'[\x00-\x1f]', '', t)) | set(chr(c) for c in range(32, 127)) | set('　、。……！？「」―～0123456789×')); G = []
    for key, path, size in ((16, _E + '/ji/_fontpkg_dot-gothic16/package/DotGothic16-Regular.ttf', 16), (12, _E + '/ji/fp12jp.ttf', 12)):
        f0 = ImageFont.truetype(path, size); fl = ImageFont.truetype(_E + '/ji/fp12latin.ttf', 12)
        for c in ch:
            f = fl if size == 12 and ord(c) < 127 else f0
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
    cache = _E + '/tmp/haizen_e.pkl'; src = max(os.path.getmtime(p) for p in glob.glob('*.py'))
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

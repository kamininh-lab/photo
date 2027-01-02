# -*- coding: utf-8 -*-
"""絵を 3 枚の紙に、ならべてまとめる。0 = 部品と字、1 = 景色と作業場、2 = 人。出力：Resources/e0〜e2.bytes（PNG）、e.txt、地面の模様 j.bytes、下見用の rgba"""
import os as _o; _E = _o.path.dirname(_o.path.abspath(__file__)); _R = _o.path.normpath(_E + '/../../..')      # ここ（元の絵 src/・字体 ji/・途中の物 tmp/ は、手元だけ）と rebell_src
import sys, os, glob, re, pickle, json
from px import *
from PIL import ImageFont, ImageDraw, ImageFilter
import rc, keshiki, hito
from kazaru import *
from keshiki import tex
CS = _R + '/unity/raji/Assets/Raji/'; OUT = CS + 'Resources/'; SRC = _E + '/src/'; JI = _E + '/ji/'; S = {}; A = {}; B = {}; ADV = []


def add(n, im, ax=0, ay=0, cut=True, d=S):
    if cut and im[..., 3].any(): im, x, y = trim(im); ax -= x; ay -= y
    d[n] = (im, ax, ay)
def mid(n, im): add(n, im, im.shape[1] / 2, im.shape[0] / 2, False)


def hune():      # たまりんが ふく、ふえの音の輪
    im = blank(34, 34); x, y = grid(34, 34); r = np.hypot(x - 17, y - 17); paint(im, np.abs(r - 15) < 1, '#ffffff'); return im
def buhin():
    for n, r in (('nat2', 9), ('hana1', 6), ('nat0', 4)): im = blank(r * 2 + 6, r * 2 + 6); rc.nat(im, r + 3, r + 3, r); mid(n, im)
    for k in range(5): add(f'kira{k}', kira(k), 7, 7); add(f'kemuri{k}', kemuri(k), 11, 11)
    for k in range(6): add(f'wa{k}', wa(k), 32, 32)
    for r in (8, 16, 32, 64): add(f'hikari{r}', hikari(r), r, r, False)
    t = blank(4, 4); t[...] = 255; add('ten', t, 0, 0, False)
    for k in ('kaiwa', 'ban', 'fuki', 'osu', 'osu2'): add('mado_' + k, mado(k), 0, 0, False)
    im = blank(13, 9); paint(im, poly(13, 9, [(0, 0), (13, 0), (6.5, 9)]), LINE); paint(im, poly(13, 9, [(1.6, 0), (11.4, 0), (6.5, 6.6)]), '#f4fbff'); im[0][1:12] = (*hx('#f4fbff'), 255); add('sippo', im, 6, 1, False)
    for k, P in (('k', AKS), ('a', AWO[2:]), ('t', R('#0c3424 #18583c #2c8450 #54b468 #a8e4a0 #e0f8d0')), ('s', R('#2a2848 #444468 #6c6c94 #9c9cc0 #d0d0e8 #f4f4ff')), ('h', SAN)): add('nafuda_' + k, nafuda(P=P), 0, 0, False)
    for o in (0, 1): add(f'hosi{o}', hosi(o), 12, 12); add(f'hosis{o}', hosi(o, 13), 6, 6)
    for k in ('pause', 'next', 'nao', 'modoru'): add('ic_' + k, icon(k), 6, 6, False)
    # 時を止める・うごかす・早送り
    for n, L in (('haya', [[(1, 1), (7, 6.5), (1, 12)], [(6.5, 1), (12.5, 6.5), (6.5, 12)]]), ('saisei', [[(2.5, .5), (12, 6.5), (2.5, 12.5)]])):
        m = np.zeros((15, 15), bool)
        for q in L: m |= poly(15, 15, [(a + 1, b + 1) for a, b in q])
        im = blank(15, 15); paint(im, dil(m, 1, True) & ~m, LINE); paint(im, m, '#f4fbff'); mid('ic_' + n, im)
    for k in ('hidari', 'sita', 'migi', 'ue', 'Z', 'X', 'C', 'V', 'Q', 'E'): add('key_' + k, key(k), 8, 8, False)
    for i in range(1, 7): add(f'key_{i}', key(str(i)), 8, 8, False)
    for c in rc.IRO:
        for n, (im, ax, ay) in rc.sugata(c).items(): add(f'rc_{c}_{n}', im, ax, ay)
    add('kasa', rc.kasa(), 16, 24); add('kasatate', rc.kasatate(), 13, 29); add('deguti', rc.deguti(), 23, 46, False); add('yugeana', rc.yugeana(), 22, 3)
    for k in range(4): add(f'kago{k}', rc.kago(k), 18, 23)
    for k in range(2): add(f'hata{k}', rc.hata(k), 4, 45)
    for k in range(4): add(f'yu{k}', rc.kemuri(k), 22, 20)
    for k in ('kudaku', 'horu', 'noboru', 'tomaru', 'hasi', 'kasa', 'fue'): add('y_' + k, rc.yaku(k), 22, 17, False)
    for k in ('kudaku', 'noboru', 'kasa'): add('m_' + k, rc.motta(k), 5, 5, False)
    for k in range(11): add(f'bike{k}', rc.bike(k), 75, 89)
    add('bike11', rc.bike(10, 1), 75, 89); mid('fuewa', hune())
    for nm, sz, rp, pk, rm in (('dC', 15, SIR, 'jersey-15', None), ('dS', 20, AOR, 'jersey-20', None), ('dT', 20, TUR, 'jersey-20', None)):
        for c, (im, a) in suuji(sz, rp, pk, rm).items(): S[f'{nm}{ord(c)}'] = (im, 3, 0); ADV.append((nm, ord(c), a))
    for n, s, sz, rp, wv in (('hajime', 'いってらっしゃい', 34, AOR, 2), ('kati', 'とどいた！', 38, TUR, 2), ('zenbu', '十二台、ぜんいん', 34, TUR, 2), ('make', 'あと すこし', 32, TTR, 0)): mid('k_' + n, kakegoe(s.replace(' ', ''), sz, rp, rim='#101848', wave=wv))
    im = daiji(); add('daiji', im, im.shape[1] / 2, 0, False); im = daiji(True); add('daiji2', im, im.shape[1] / 2, 0, False)


def haikei():
    for n in ('tukue', 'niwa', 'yuge', 'hama', 'taki', 'kura'): add('b_' + n, getattr(keshiki, n)(), 0, 0, False, A)
    for n in ('garage', 'fumoto'): f = getattr(keshiki, n); add(n + 'Y', f(640, 360, True), 0, 0, False, A); add(n + 'T', f(400, 880, False), 0, 0, False, A)


def hera(a, n): h, w = a.shape[:2]; p = a.reshape(-1, 3).astype(float); rs = np.random.RandomState(1); O = hito.OMO; pal = hito.kmeans(p[rs.choice(len(p), min(len(p), 5000), replace=False)] * O, n) / O; i = (((p[:, None] - pal[None]) * O) ** 2).sum(2).argmin(1); return np.clip(pal[i] + .5, 0, 255).astype(np.uint8).reshape(h, w, 3)
def kao(p, q=.94, dx=0., dy=.01):
    """会話の顔 96×84"""
    im = Image.open(p).convert('RGB'); w, h = im.size; H = min(w * q * 84 / 96, h * q); W = H * 96 / 84; x = (w - W) / 2 + dx * w; x = min(max(0, x), w - W); y = min(dy * h, h - H); im = im.resize((96, 84), Image.LANCZOS, box=(x, y, x + W, y + H)).filter(ImageFilter.UnsharpMask(.8, 60, 1)); o = blank(96, 84); o[..., :3] = hera(np.asarray(im), 48); o[..., 3] = 255; return o
KA = {'k': 'normal smile joy grin surprise wonder serious resolve warm tehe cheer', 'a': 'normal smile surprise wry relief puzzled cool dream cheer'}
TAM = {'kiri': 2, 'joy': 3, 'surprise': 4, 'question': 5, 'fired': 6}; SEN = {'normal': 2, 'smile': 3, 'serious': 4, 'think': 5, 'surprise': 6, 'confident': 7, 'calm': 8, 'ponder': 9, 'worry': 10, 'resolve': 12}
def iro(a, hi=128): a = a.copy(); m = a[..., 3] >= hi; a[~m] = 0; a[m, 3] = 255; return a
def cast(f, q, sc=1, w=None):
    """題の画面のコマ（先生・咲）。w = 左から何点まで（右の光を切る）"""
    x, y, W, H, ax, ay = q; a = iro(np.array(Image.open(SRC + f).convert('RGBA'))[y:y + H, x:x + (w or W)]); return a, ax, ay
def hitobito():
    for n, L in KA.items():
        for k in L.split(): add(f'kao_{n}_{k}', kao(f'{SRC}kao/face_{n}_{k}.png'), 0, 0, False, B)
    for k, i in TAM.items(): add(f'kao_t_{k}', kao(f'{SRC}09_tamarin_art_{i}.webp', .98), 0, 0, False, B)
    for k, i in SEN.items(): add(f'kao_s_{k}', kao(f'{SRC}09_sannomiya_art_{i}.webp', .86, 0, 0), 0, 0, False, B)
    for n, s in (('kurenai', 'k'), ('aoi', 'a')):
        for k in 'idle0 idle1 idle2 idle3 walk0 walk1 walk2 walk3 joy2 joy3 surprise1 gem0 shy1'.split(): im, ax, ay = hito.chibi(n, k, .84); add(f'h_{s}_{k}', im, ax, ay, True, B)
        im, ax, ay = hito.chibi(n, 'idle0', .62); y = np.where(im[..., 3].any(1))[0][0]; im = im[y:y + 25]; im = im[:, np.where(im[..., 3].any(0))[0]]; c = im.shape[1] // 2; add('atama_' + s, im, c, 12, False, B)
    F = {0: 'tatu', 8: 'aruku0', 9: 'aruku1', 10: 'aruku2', 11: 'aruku3', 56: 'naosu0', 57: 'naosu1', 58: 'naosu2', 59: 'naosu3', 93: 'mite', 94: 'yubi', 95: 'ok', 62: 'motu'}; J = {0: [7, 7, 30, 72, 15, 72], 8: [140, 178, 40, 67, 19, 67], 9: [194, 178, 30, 67, 16, 67], 10: [282, 178, 42, 66, 21, 66], 11: [238, 178, 30, 67, 17, 67], 56: [203, 261, 66, 57, 25, 57], 57: [283, 261, 66, 56, 25, 56], 58: [7, 337, 66, 55, 25, 55], 59: [363, 261, 66, 56, 25, 56], 62: [149, 7, 53, 72, 16, 72], 93: [368, 7, 36, 71, 17, 71], 94: [418, 7, 44, 71, 15, 71], 95: [7, 93, 49, 71, 14, 71]}
    for i, n in F.items(): im, ax, ay = cast('07_title_cast_17.webp', J[i], w=30 if i == 62 else None); add('h_s_' + n, im, ax, ay, True, B)
    for n, q, w in (('tatu', [439, 7, 29, 73, 12, 72], 24), ('aruku0', [7, 7, 40, 75, 21, 74], None), ('aruku1', [99, 7, 24, 74, 10, 74], None), ('aruku2', [137, 7, 39, 74, 20, 74], None), ('aruku3', [61, 7, 24, 75, 12, 74], None), ('suwaru', [204, 183, 52, 71, 26, 70], None)):
        im, ax, ay = cast('07_title_cast_16.webp', q, w=w); add('h_c_' + n, outline(pad(im, 1, 1, 1, 1), '#140c1c'), ax + 1, ay + 1, True, B)
    T = iro(np.array(Image.open(SRC + 'tama.png').convert('RGBA'))); J = json.load(open(SRC + 'tama.json'))['frames']
    for k in ('front', 'right', 'left', 'back', 'idle', 'walk', 'jump', 'cheer', 'damage', 'heal'):
        for i, (x, y, w, h, ax, ay) in enumerate(J[k]): add(f'h_t_{k}{i}', T[y:y + h, x:x + w], ax, ay, True, B)


def jimen():
    """地面の模様。色の表 256 と、64×64 が 10 枚"""
    L = [tex(n)[..., :3].reshape(-1, 3) for n in 'kami ita tuti isi suna iwa take hako tetu yaji'.split()]; a = np.concatenate(L); u, i = np.unique(a, axis=0, return_inverse=True); i = i.reshape(-1); print('地面の色', len(u))
    if len(u) > 256: im = Image.fromarray(a.reshape(64, -1, 3)).quantize(256, dither=0); u = np.array(im.getpalette()[:768], np.uint8).reshape(-1, 3); i = np.asarray(im).reshape(-1)
    p = np.zeros((256, 3), np.uint8); p[:len(u)] = u; open(OUT + 'j.bytes', 'wb').write(p.tobytes() + i.astype(np.uint8).tobytes())


def moji():
    t = ''.join(open(p, encoding='utf8').read() for p in glob.glob(CS + '**/*.cs', recursive=True)); ch = sorted(set(re.sub(r'[\x00-\x1f]', '', t)) | set(chr(c) for c in range(32, 127)) | set('　、。……！？「」―～0123456789×')); G = []
    for key_, path, size in ((16, JI + 'dot16.ttf', 16), (12, JI + 'fp12jp.ttf', 12)):
        f0 = ImageFont.truetype(path, size); fl = ImageFont.truetype(JI + 'fp12la.ttf', 12)
        for c in ch:
            f = fl if size == 12 and ord(c) < 127 else f0
            im = Image.new('1', (size * 2, size * 2)); d = ImageDraw.Draw(im); d.fontmode = '1'; d.text((4, 4), c, font=f, fill=1); m = np.asarray(im); a = int(round(f.getlength(c)))
            if size == 12 and c == '…': m = np.zeros((24, 24), bool); m[10:12, [5, 6, 9, 10, 13, 14]] = True      # この字体には無いので、点を打つ
            if size == 16 and c == 'を': m = np.zeros((32, 32), bool); q = '........#|........#|...###########|.......#|......#####|......#...#...##|.....#....#.##|....#.....##|...#....##|...#...#..#|......#...#|......#...#|......#|.......########'.split('|'); m[9:23, 2:20] = [[v == '#' for v in l.ljust(18, '.')] for l in q]      # この字体の 16 点では線がくっつくので、点を打つ
            if not m.any(): G.append((key_, ord(c), None, 0, 0, a)); continue
            ys, xs = np.where(m); b = m[ys.min():ys.max() + 1, xs.min():xs.max() + 1]; g = blank(b.shape[1], b.shape[0]); g[b] = 255; G.append((key_, ord(c), g, int(xs.min()) - 4, int(ys.min()) - 4, a))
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
    cache = _E + '/tmp/raji_e.pkl'; src = max(os.path.getmtime(p) for p in glob.glob('*.py')); os.makedirs(OUT, exist_ok=True)
    if os.path.exists(cache) and os.path.getmtime(cache) > src: S, A, B, ADV = pickle.load(open(cache, 'rb'))
    else: buhin(); haikei(); hitobito(); pickle.dump((S, A, B, ADV), open(cache, 'wb'))
    jimen(); G = moji(); L = []; KAMI = []
    for i, d in enumerate((S, A, B)):
        p, q = narabe([(n, v[0]) for n, v in d.items()] + ([(('G', k, c), g) for k, c, g, *_ in G if g is not None] if i == 0 else [])); KAMI.append(p)
        for n, (im, ax, ay) in d.items(): L.append(f'S {n} {i} {q[n][0]} {q[n][1]} {q[n][2]} {q[n][3]} {ax:g} {ay:g}')
        if i == 0:
            for k, c, g, ox, oy, a in G: x, y, w, h = q[('G', k, c)] if g is not None else (0, 0, 0, 0); L.append(f'G {k} {c} {x} {y} {w} {h} {ox} {oy} {a}')
    for n, c, a in ADV: L.append(f'D {n} {c} {a}')
    L.append('S jimen 3 0 0 640 264 0 0'); os.makedirs(_E + '/tmp', exist_ok=True)
    for i, p in enumerate(KAMI): L.append(f'P {i} {p.shape[1]} {p.shape[0]}'); p.tofile(_E + f_E + '/tmp/e{i}.rgba')
    L.append('P 3 640 264'); open(OUT + 'e.txt', 'w', encoding='utf8').write('\n'.join(L) + '\n')
    if '-k' not in sys.argv:
        for i, p in enumerate(KAMI): Image.fromarray(p, 'RGBA').save(f'{OUT}e{i}.bytes', format='PNG', optimize='-f' not in sys.argv); print(i, os.path.getsize(f'{OUT}e{i}.bytes'))

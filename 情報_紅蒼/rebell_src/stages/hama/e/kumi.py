# -*- coding: utf-8 -*-
"""絵を 3 枚の紙にまとめる。0 = 画面の部品と字、1 = 箱庭の板（64×64 が 16×8）、2 = 人・敵・顔。出力：Resources/e0〜e2.bytes（PNG）と e.txt"""
import os as _o; _R = _o.path.normpath(_o.path.dirname(_o.path.abspath(__file__)) + '/../../..'); _H = _R + '/stages/hama'      # rebell_src と、ここ（元の絵 e/src/・字体 e/ji/・途中の物 tmp/ は、手元だけ）
import sys, os, glob, re, pickle
from px import *
from PIL import ImageFont, ImageDraw
import dare, tiles
from kazaru import kira, kemuri, wa, hikari, key, icon, suuji, kakegoe, kazari, word, SIR, AOR, TUR, SNR, TTR
from moji import glyph
CS = _R + '/unity/hama/Assets/Hama/'; OUT = CS + 'Resources/'; S = {}; B = {}; ADV = []; LINE = '#0b0a24'
def add(n, im, ax=0, ay=0, cut=True, d=S):
    if cut and im[..., 3].any(): im, x, y = trim(im); ax -= x; ay -= y
    d[n] = (im, ax, ay)
def mado(k):
    im = blank(32, 32); x, y = grid(32, 32); e = np.minimum(np.minimum(x, 32 - x), np.minimum(y, 32 - y)); c = np.minimum(x, 32 - x) + np.minimum(y, 32 - y)
    C = {'kuro': ('#0a0e22', 222, '#c9a45c', '#5a4428'), 'era': ('#7c1c3c', 240, '#ffe2a0', '#c98a48'), 'usu': ('#0a0e22', 150, None, None), 'ao': ('#123a72', 240, '#a8e6ff', '#3c7cb8'), 'mizu': ('#0f5a5e', 240, '#b4f4e4', '#3c9c98'), 'ki': ('#7a4a10', 240, '#ffeaa4', '#c8902c'), 'kami': ('#f2e8d0', 255, '#8a6a44', '#c8b088')}[k]
    m = c > 5; im[m] = (*hx(C[0]), C[1])
    if C[2]: q = m & (e < 2.1) & (e > 1); im[q] = (*hx(C[2]), 255); q = m & (c < 7.1) & (e > 1); im[q] = (*hx(C[2]), 255); q = m & (e > 3) & (e < 4.1) & (c > 11); im[q] = (*hx(C[3]), 255)
    return im
def zoku(ch, P):
    """弱点の札"""
    im = blank(17, 17); x, y = grid(17, 17); m = np.abs(x - 8.5) + np.abs(y - 8.5) < 12; m &= (np.minimum(x, 17 - x) > 1) & (np.minimum(y, 17 - y) > 1); shade(im, m, np.clip(.9 - .05 * y, .05, .95), R(P), .2); im = outline(im, LINE)
    if ch: g, a = glyph(tiles.JP, ch, 12, k=1); ys, xs = np.where(g); g = g[ys.min():ys.max() + 1, xs.min():xs.max() + 1]; oy, ox = (17 - g.shape[0]) // 2, (17 - g.shape[1]) // 2; q = np.zeros((17, 17), bool); q[oy:oy + g.shape[0], ox:ox + g.shape[1]] = g; paint(im, q, '#ffffff')
    return im
def tate(n=0):
    im = blank(19, 21); m = poly(19, 21, [(2, 3), (9.5, 1), (17, 3), (16.5, 12), (9.5, 19.5), (2.5, 12)]); x, y = grid(19, 21); shade(im, m, np.clip(.85 - .04 * y, .1, .95), R('#20407c #3468b0 #58a0dc #a8dcf4') if not n else R('#3a3a44 #555562 #77778a #9a9aae'), .2); return outline(im, LINE)
def tuki(on):
    im = blank(11, 11); x, y = grid(11, 11); m = np.hypot(x - 5.5, y - 5.5) < 4.2; shade(im, m, np.clip(1. - np.hypot(x - 4, y - 4) / 7, .05, .95), R('#a8283c #e84c50 #ff9a78 #fff0d0') if on else R('#1c2240 #2a3460'), .2); return outline(im, '#05060f')
def dai():
    """題字"""
    P = R('#8a3a1c #cc6a24 #f4a63c #ffd470 #fff0b8 #ffffff'); W, H = 330, 104; im = blank(W, H)
    x, y = grid(W, H); r = np.hypot(x - 268, y - 46); g = np.clip(1 - r / 48, 0, 1)
    X0 = 6
    for c, sz, yy, pal in (('消', 54, 30, 0), ('え', 42, 42, 0), ('な', 42, 42, 0), ('い', 42, 42, 0), ('灯', 84, 4, 1)):
        m, a = glyph('shippori-mincho-b1', c, sz, 4, .42, 1.6); q = kazari(m, P if pal else R('#3c5a94 #7ca0d0 #bcd8f0 #e8f6ff #ffffff #ffffff'), rim='#0c0a20'); q, tx, ty = trim(q); over(im, q, X0, yy + (sz - q.shape[0]) // 2 + 4); X0 += q.shape[1] + 2
    return im[:, :X0 + 4]
def makudai(n, s):
    """幕の題。小さな漢数字と、明朝の題"""
    im = blank(330, 46); X0 = 2; P = R('#8a4a24 #cc7a34 #f4b65c #ffe08c #fff4cc #ffffff'); Q = R('#5c7cb0 #9cb8dc #d4e6f8 #f4fbff #ffffff #ffffff')
    for c, sz, pal in [(n, 24, P), (None, 14, P)] + [(c, 36, Q) for c in s]:
        if c is None: X0 += sz; continue
        m, a = glyph('shippori-mincho-b1', c, sz, 4, .42, 1.6); q = kazari(m, pal, rim='#0c0a20'); q, tx, ty = trim(q); over(im, q, X0, 2 + (40 - q.shape[0]) // 2); X0 += max(q.shape[1], sz // 2) + 3
    return im[:, :X0 + 2]
def danji(c, i):
    """成績の字"""
    P = R(('#2c3448 #4c5874 #7c8cb0 #b4c4e0 #e4ecfc', '#1c4a4c #2c7c78 #54b0a0 #9ce0cc #e4fcf0', '#1c3c7c #2c68b4 #58a0e0 #a4d4f8 #eefaff', '#7a2c34 #c04848 #f08060 #ffc08c #fff0dc', '#8a4a10 #d08420 #f8c03c #ffe488 #fffbe0 #ffffff')[i]); m, a = glyph('shippori-mincho-b1', c, 74, 4, .42, 2.2); q, tx, ty = trim(kazari(m, P, rim='#0c0a20')); return q
def fuki(c, co):
    """気持ちのふきだし"""
    W, H = 22, 24; im = blank(W, H); x, y = grid(W, H); e = np.minimum(np.minimum(x - 1, 21 - x), np.minimum(y - 1, 18 - y)); k = np.minimum(x - 1, 21 - x) + np.minimum(y - 1, 18 - y); m = (e > 0) & (k > 3.2); m |= (y > 16) & (y < 22) & (np.abs(x - 11) < (22 - y) * .62)
    im[m] = (*hx('#fff8e8'), 255); q = m & (y > 15) & (y < 18); im[q] = (*hx('#e8d8c0'), 255); im = outline(im, '#1a1430')
    if c == '…':
        for i in range(3): b = np.hypot(x - 6 - i * 5, y - 10) < 1.6; im[b] = (*hx(co), 255)
    elif c == '汗': b = (np.hypot(x - 11, y - 11.5) < 3.4) | (np.abs(x - 11) < (y - 4) * .5) & (y < 11) & (y > 4); im[b] = (*hx(co), 255); im[(np.hypot(x - 10, y - 12) < 1.1)] = (*hx('#c8ecff'), 255)
    elif c == '心': b = (np.hypot(x - 8.6, y - 8.4) < 2.9) | (np.hypot(x - 13.4, y - 8.4) < 2.9) | (np.abs(x - 11) < (15.6 - y) * .84) & (y > 9) & (y < 15); im[b] = (*hx(co), 255); im[(np.hypot(x - 8, y - 7.6) < 1)] = (*hx('#ffd0dc'), 255)
    else:
        g, a = glyph(tiles.JP, c, 12, k=1); ys, xs = np.where(g); g = g[ys.min():ys.max() + 1, xs.min():xs.max() + 1]; oy, ox = 1 + (17 - g.shape[0]) // 2, (22 - g.shape[1]) // 2; q = np.zeros((H, W), bool); q[oy:oy + g.shape[0], ox:ox + g.shape[1]] = g; q2 = q | np.roll(q, 1, 1); paint(im, q2, co)
    return im
def buhin():
    for k in ('kuro', 'era', 'usu', 'ao', 'kami', 'mizu', 'ki'): add('mado_' + k, mado(k), 0, 0, False)
    for k in range(5): add(f'kira{k}', kira(k), 7, 7); add(f'kemuri{k}', kemuri(k), 11, 11)
    for k in range(6): add(f'wa{k}', wa(k), 32, 32)
    for r in (8, 16, 32, 64): add(f'hikari{r}', hikari(r), r, r, False)
    t = blank(4, 4); t[...] = 255; add('ten', t, 0, 0, False)
    for k in ('pause', 'next', 'kaeru'): add('ic_' + k, icon(k), 6, 6, False)
    for k in ('hidari', 'sita', 'migi', 'ue', 'Q', 'E', 'Z'): add('key_' + k, key(k), 8, 8, False)
    for n, c, p in (('kama', '鎌', '#5c1030 #a02450 #e0507c #ff9cb4'), ('kata', '刀', '#123a7a #2468b4 #4aa0e0 #9cdcf8'), ('hi', '灼', '#7a2410 #c04a18 #f0862c #ffc868'), ('sio', '潮', '#0c4a54 #148088 #2cb8ac #8cecd0'), ('hosi', '星', '#6a4a0c #b07c14 #e8b430 #ffe890'), ('nazo', '？', '#1c1e30 #2c3048 #444a68 #6a7294'), ('nasi', '', '#1c1e30 #2c3048 #444a68 #6a7294')): add('z_' + n, zoku(c, p), 8, 8, False)
    for i in (0, 1): add(f'tate{i}', tate(i), 9, 10, False); add(f'tuki{i}', tuki(i), 5, 5, False)
    for nm, sz, rp, pk in (('dC', 15, SIR, 'jersey-15'), ('dS', 20, AOR, 'jersey-20'), ('dT', 20, TUR, 'jersey-20'), ('dR', 20, SNR, 'jersey-20')):
        for c, (im, a) in suuji(sz, rp, pk).items(): S[f'{nm}{ord(c)}'] = (im, 3, 0); ADV.append((nm, ord(c), a))
    for n, s, sz, rp, wv in (('kuda', '守り、くずれた！', 30, TUR, 2), ('kati', 'しずまった', 34, AOR, 0), ('make', 'もう いちど', 32, TTR, 0), ('kou', '紅蒼交錯', 46, SNR, 2), ('nami', '大波', 46, AOR, 3), ('hiki', '引き潮', 32, AOR, 2)): im = kakegoe(s.replace(' ', ''), sz, rp, rim='#1a1038', wave=wv); add('k_' + n, im, im.shape[1] / 2, im.shape[0] / 2, False)
    for n, s, sz, rp, wv in (('hodo', 'ほどけた', 30, AOR, 2), ('kura', '暗がり', 40, AOR, 0), ('obi', '光の帯', 40, TUR, 2), ('suu', '灯りを吸う', 34, SNR, 2), ('kimi', '三人', 30, TUR, 0)): im = kakegoe(s, sz, rp, rim='#1a1038', wave=wv); add('k_' + n, im, im.shape[1] / 2, im.shape[0] / 2, False)
    for i, s in enumerate(('灯りの町', '暗い浜', '朝を待つ町', '塔の中', '沖の返事')): im = makudai('一二三四五'[i], s); add(f'maku{i + 1}', im, im.shape[1] / 2, 0, False)
    for i, c in enumerate('DCBAS'): im = danji(c, i); add(f'dan{i}', im, im.shape[1] / 2, im.shape[0] / 2, False)
    for i, (c, co) in enumerate((('！', '#d83a4a'), ('？', '#3a78c8'), ('…', '#4a4460'), ('♪', '#d8862a'), ('Ｚ', '#5a78b8'), ('汗', '#3a90d0'), ('心', '#e0507c'))): add(f'fuki{i}', fuki(c, co), 11, 23, False)
    im = dai(); add('daiji', im, im.shape[1] / 2, 0, False)
KAO = {'k': 'normal smile joy surprise serious resolve wonder sad grin warm wry anger cheer tehe regret shy', 'a': 'normal smile surprise sad puzzled relief anger cool wry joy fluster shy tease', 'saki': 'normal smile joy resolve surprise relief serious shy trouble', 'hinata': 'grin laugh smile surprise wink yawn pout fluster panic cry cheer anger'}
KNA = {'k': 'k', 'a': 'a', 'saki': 's', 'hinata': 'h'}
# 四人のこま。主君のゲーム用の絵のまま（歩く場面も、戦いも、同じ絵）
UGOKI = {'k': 'idle4 walk4 run4 joy4 surprise4 sad4 shy4 gem4 getup4 stance3 atk5 combo4 spin3 tech1:4 tech2:4 tech3:4 moon3 senpu4 leap4 awaken4 guard4 hurt2 hurtbig2 down3 win4 dash3 jump5 land3 summon4',
         'a': 'idle4 walk4 run4 joy4 surprise4 sad4 shy4 gem4 getup4 stance3 atk5 combo4 thrust3 iai2 flash3 renjin4 tech1:4 tech2:4 tech3:4 moon3 ougi4 pillar2 guard4 hurt2 hurtbig2 down3 win4 dash3 jump5 land3 summon4',
         'h': 'idle4 walk4 run4 dash4 jump4 land2 stance2 dodge3 punch3 kick3 combo4 hurt3 victory2 taunt2 spin4 guard5 senbu6 senbu2:4', 's': 'idle4 walk4'}
def koma_na(a): return a + ('_' if a[-1].isdigit() else '')
def hitobito():
    """人・敵・生き物・顔。art3 の絵は dasu3 がためている"""
    sys.path.insert(0, _H + '/e3'); import dasu3
    dare.M = _H + '/e/src/'; dare.KAO = {k: v.split() for k, v in KAO.items()}
    for n, im in dare.kao().items(): p, k = n.split('_', 1); add(f'kao_{KNA[p]}_{k}', im, 0, 0, False, B)
    import saki_iro; moto0 = dare.moto; dare.moto = lambda n, k: (lambda r: (saki_iro.naosu(r[0]), r[1], r[2]) if n == 's' else r)(moto0(n, k))      # 咲だけ、色を設定シートに合わせる
    for n, L in UGOKI.items():
        for w in L.split():
            a, c = w.split(':') if ':' in w else (w[:-1], w[-1])
            for i in range(int(c)): im, ax, ay = dare.moto(n, f'{a}{i}'); add(f'{n}_{koma_na(a)}{i}', im, ax, ay, True, B)
    import suwari
    for n, (im, ax, ay) in suwari.tukuru(dare.moto).items(): add(n, im, ax, ay, True, B)
    sys.path.insert(0, _R + '/stages/siomati/e'); import importlib.util as iu; sp = iu.spec_from_file_location('km_saki', _R + '/stages/siomati/e/saki.py'); km = iu.module_from_spec(sp); sp.loader.exec_module(km); km.TI = km.R('#1c161f #2c232d #3e333f #574855'); km.KU = km.R('#2c1a16 #50302a #7a5444')
    for i, (k, me) in enumerate((('idle0', None), ('idle1', None), ('idle0', 'idle2'), ('walk0', None))): r = km.suwaru(k, me); im = r[0]; add(f's_nori{i}', im, im.shape[1] / 2, im.shape[0] - 4, True, B)
    for n, (im, ax, ay) in dasu3.yomu().items(): add(n, im, ax, ay, True, B)
def moji():
    t = ''.join(open(p, encoding='utf8').read() for p in glob.glob(CS + '**/*.cs', recursive=True)); ch = sorted(set(re.sub(r'[\x00-\x1f]', '', t)) | set(chr(c) for c in range(32, 127)) | set('　、。……！？「」―～0123456789×')); G = []; f16 = ImageFont.truetype(_H + '/e/ji/_fontpkg-dot-gothic16/package/DotGothic16-Regular.ttf', 16); from moji import font
    for key_, size in ((16, 16), (12, 12)):
        for c in ch:
            try: f = f16 if size == 16 else font(tiles.JP, c, 12)
            except KeyError: print('12 に無い字', c); f = font(tiles.JP, '?', 12)
            im = Image.new('1', (size * 2, size * 2)); d = ImageDraw.Draw(im); d.fontmode = '1'; d.text((4, 4), c, font=f, fill=1); m = np.asarray(im); a = int(round(f.getlength(c)))
            if not m.any(): G.append((key_, ord(c), None, 0, 0, a)); continue
            ys, xs = np.where(m); b = m[ys.min():ys.max() + 1, xs.min():xs.max() + 1]; g = blank(b.shape[1], b.shape[0]); g[b] = 255; G.append((key_, ord(c), g, int(xs.min()) - 4, int(ys.min()) - 4, a))
    print('字', len(ch)); return G
def narabe(items, W=2048, H=2048):
    """高い物から棚に並べる。同じ絵は一度だけ。棚の上のすきまにも、低い物を積む"""
    onaji = {}; moto = []; nari = {}
    for n, im in items:
        k = (im.shape, im.tobytes())
        if k in onaji: nari[n] = onaji[k]
        else: onaji[k] = n; moto.append((n, im))
    items = sorted(moto, key=lambda t: (-t[1].shape[0], -t[1].shape[1])); x = y = 2; row = 0; pos = {}; pg = blank(W, H); nokori = items; tana = []
    if H > 2048:
        while nokori:
            h0 = nokori[0][1].shape[0]; x = 2; tumi = []; sugi = []
            for n, im in nokori:
                h, w = im.shape[:2]
                if x + w + 2 <= W: tumi.append([x, w, h]); pos[n] = (x, y, w, h); pg[y:y + h, x:x + w] = im; x += w + 2; continue
                for t in tumi:                                     # 棚の中の、上のすきま
                    if t[1] >= w and t[2] + 2 + h <= h0: pos[n] = (t[0], y + t[2] + 2, w, h); pg[y + t[2] + 2:y + t[2] + 2 + h, t[0]:t[0] + w] = im; t[2] += h + 2; t[1] = w; break
                else: sugi.append((n, im))
            y += h0 + 2; nokori = sugi
            if y > H: raise SystemExit(f'入りきらない {y}')
        for n, m in nari.items(): pos[n] = pos[m]
        h = (y + 3) // 4 * 4; print('たな', h, '絵', len(items), '同じ', len(nari)); return pg[:h].copy(), pos
    for n, im in items:
        h, w = im.shape[:2]
        if x + w + 2 > W: x = 2; y += row + 2; row = 0
        if y + h + 2 > H: raise SystemExit(f'入りきらない {n} {y}')
        pg[y:y + h, x:x + w] = im; pos[n] = (x, y, w, h); x += w + 2; row = max(row, h)
    for n, m in nari.items(): pos[n] = pos[m]
    h = (y + row + 2 + 3) // 4 * 4; print('たな', h); return pg[:h].copy(), pos
if __name__ == '__main__':
    cache = _H + '/tmp/hama_e.pkl'; src = max(os.path.getmtime(p) for p in glob.glob('*.py') + glob.glob(_H + '/e3/*.py'))
    if os.path.exists(cache) and os.path.getmtime(cache) > src: S, B, ADV, T = pickle.load(open(cache, 'rb'))
    else: buhin(); hitobito(); T = tiles.build(); pickle.dump((S, B, ADV, T), open(cache, 'wb'))
    G = moji(); L = []; KAMI = [None, T, None]
    for i, d in ((0, S), (2, B)):
        p, q = narabe([(n, v[0]) for n, v in d.items()] + ([(('G', k, c), g) for k, c, g, *_ in G if g is not None] if i == 0 else []), 2048, 2048 if i == 0 else 4096); KAMI[i] = p
        for n, (im, ax, ay) in d.items(): L.append(f'S {n} {i} {q[n][0]} {q[n][1]} {q[n][2]} {q[n][3]} {ax:g} {ay:g}')
        if i == 0:
            for k, c, g, ox, oy, a in G: x, y, w, h = q[('G', k, c)] if g is not None else (0, 0, 0, 0); L.append(f'G {k} {c} {x} {y} {w} {h} {ox} {oy} {a}')
    for n, c, a in ADV: L.append(f'D {n} {c} {a}')
    for i, p in enumerate(KAMI): L.append(f'P {i} {p.shape[1]} {p.shape[0]}')
    os.makedirs(OUT, exist_ok=True); open(OUT + 'e.txt', 'w', encoding='utf8').write('\n'.join(L) + '\n')
    for i, p in enumerate(KAMI): Image.fromarray(p).save(f'{OUT}e{i}.bytes', format='PNG', optimize='-f' not in sys.argv); print(i, p.shape, os.path.getsize(f'{OUT}e{i}.bytes'))

# -*- coding: utf-8 -*-
"""絵を 3 枚の大きな紙に、ならべてまとめる。page0 = 部品と字、page1 = 庭とガジュマル、page2 = 川ぐち・荷あげ場・縁側・機屋。出力：Resources/e0〜e2.bytes（PNG）と e.txt"""
import os as _o; _E = _o.path.dirname(_o.path.abspath(__file__)); _R = _o.path.normpath(_E + '/../../..')      # ここ（元の絵 src/・字体 ji/・途中の物 e/ は、手元だけ）と rebell_src
import sys, os, glob, io, re, pickle
from px import *
from PIL import ImageFont, ImageDraw
import awa, dai, ki, niwa, gaju, kao, tokka, tasu, honoka, mizu, fune, asa, kane, kane2
from tokka import *
OUT = _R + '/unity/awa/Assets/Awa/Resources/'; CS = _R + '/unity/awa/Assets/Awa/'
C5 = ['aka', 'ao', 'ki', 'midori', 'mura']; S = {}; BG = {}


def add(n, im, ax=0, ay=0, cut=True):
    if cut and im[..., 3].any(): im, x, y = trim(im); ax -= x; ay -= y
    S[n] = (im, ax, ay)


def buhin():
    for i, c in enumerate(C5):
        add(f'tama{i}', ball2(c, True, 0, None, 11.4), 14, 14)
        for k in range(4): add(f'maru{i}_{k}', ball2(c, False, k * .42, None, 11.4), 14, 14); add(f'ito{i}_{k}', ito_tama(c, k * .42), 11, 11)
        add(f'kase{i}', kase(c), 10, 0)
        for kd in ('hana', 'nagare', 'me', 'nami', 'kikko', 'tatugo'): add(f'nuno_{kd}{i}', dai.nuno(kd, COL[c]), 0, 0, False)
    # 泥で染まった黒
    add('tama5', ball2('kuro', True, 0, None, 11.4), 14, 14); add('kase5', kase('kuro'), 10, 0)
    for k in range(4): add(f'maru5_{k}', ball2('kuro', False, k * .42, None, 11.4), 14, 14); add(f'ito5_{k}', ito_tama('kuro', k * .42), 11, 11); add(f'maru6_{k}', kane.fuuji_ko(k), 14, 14)
    for kd in ('nami', 'kikko'): add(f'nuno_{kd}5', dai.nuno(kd, COL['kuro']), 0, 0, False)
    add('tama_kane', kane.fuujigu(), 14, 14); add('tubo', kane.tubo(), 17, 15); add('yajiri', kane.yajiri(), 5.5, 6.5); add('yajiril', kane.yajiri()[:, ::-1].copy(), 4.5, 6.5); add('wakko', wakko(), 14, 14, False)
    for o in (0, 1): add(f'tsukis{o}', tukis(o), 6, 6, False)
    for k in range(4): add(f'kani{k}', kane.shiomaneki(k), 13, 18); add(f'haze{k}', kane.tobihaze(k), 15, 15)
    # 巻き取り機
    add('kuti', kane2.kuti(), 176, 16, False); add('kikai', kane2.ookii(), 116, 84, False)
    for k in range(4): add(f'kme{k}', kane2.me_k(k, 11), 12.5, 12.5, False); add(f'kmo{k}', kane2.me_k(k, 26), 27.5, 27.5, False)
    for k in range(3): add(f'dou{k}', kane2.dou(k), 30, 30, False)
    # 結び
    b = asa.kurenai(); add('beni', b, b.shape[1] / 2, b.shape[0] - 2)
    for k in range(4): add(f'shoji{k}', asa.shoji(3 + k * 2, .5, .45, 0), 0, 0, False)
    add('oku', asa.oku(), 0, 0, False)
    for k in (0, 1): add(f'hari{k}', asa.haribako(bool(k)), 23, 38, False)
    add('omamori', asa.omamori(), 22, 33); add('omamoris', asa.omamori(False), 12, 33); q = satou(); h2 = q.copy(); x, y = grid(q.shape[1], q.shape[0]); h2[(x > 8.6 + ((y.astype(int) % 3) - 1))] = 0; e = dil(h2[..., 3] > 0) & ~(h2[..., 3] > 0) & (q[..., 3] > 0); paint(h2, e, '#1e0c10'); add('satouh', h2, 8, 8)
    for r in range(2, 10): add(f'hana{r}', hana_awa(r), r + 2.5, r + 2.5, False)
    add('kao_beni', kane.beni_kao(), 0, 0, False); add('kao_kikai', kane2.kao_kikai(), 0, 0, False); add('kao_hoso', kane2.kao_hoso(), 0, 0, False)
    add('tama_suiji', awa_iri(suiji(19)), 14, 14); add('tama_satou', awa_iri(satou()), 14, 14)
    w, (ix, iy) = dai.waku(308, 250); add('dai', w, ix, iy)
    # 台の地：紋のタイルを敷き、まわりを暗く、上を少し明るく
    j = dai.jimon(44); g = np.tile(j, (8, 8, 1))[:252, :308].copy(); x, y = grid(308, 252); d = np.minimum(np.minimum(x, 308 - x) / 26, np.minimum(y, 252 - y + 14) / 22); k = np.clip(d, 0, 1); lv = np.floor((.52 + .48 * k) * 6 + bay(308, 252)) / 6; g[..., :3] = np.round(g[..., :3] * lv[..., None] * np.array([.92, .94, 1.06])).clip(0, 255); add('dai_ji', g, 0, 0, False)
    for f in range(6): im = dai.guruma(f); add(f'kuruma{f}', im, im.shape[1] / 2, im.shape[0] / 2, False)
    for i in range(53): add(f'hi{i}', dai.hi((i - 26) * 3), 52, 52)
    add('zabuton', dai.zabuton(), 36, 14); b, f = dai.kago(); add('kago_b', b, 33, 9); add('kago_f', f, 33, 9)
    b, f, sa, sb, o = dai.hata(); add('hata_b', b, 0, 0); add('hata_f', f, 0, 0); add('soko_a', sa, 1, 1); add('soko_b', sb, 1, 1); add('osa', o, 1, 1); add('tate', dai.tate(), 0, 0, False)
    for r in (19, 27, 44): m = ki.moon(r); add(f'tsuki{r}', m, m.shape[1] / 2, m.shape[0] / 2, False)
    for k in ('itazura', 'maru', 'naname', 'nemui', 'niko', 'toji', 'hoso'): add('me_' + k, me2(k), 18, 7)
    for k in range(5): add(f'kira{k}', kira(k), 7, 7); add(f'kemuri{k}', kemuri(k), 11, 11)
    for k in range(6): add(f'wa{k}', wa(k), 32, 32)
    for k in range(8): add(f'kakera{k}', kakera(k), 4, 4)
    for k in range(4): add(f'ha{k}', ha(k), 5, 4)
    for r in (8, 16, 32, 64): add(f'hikari{r}', hikari(r), r, r, False)
    t = blank(4, 4); t[...] = 255; add('ten', t, 0, 0, False)
    for k in ('kaiwa', 'fuki', 'fuda', 'osu', 'osu2'): add('mado_' + k, mado(k), 0, 0, False)
    add('mado_ban', tasu.mado_ban(), 0, 0, False); add('nafuda2', nafuda(78, 21), 0, 0, False); add('hanamaru', tasu.hanamaru(), 30, 30, False)
    for k in range(4): add(f'yamori{k}', tasu.yamori(k), 16.5, 9.5, False)
    for k in range(5): add(f'usagi{k}', tasu.usagi(k), 16, 22, False)
    for k in range(3): add(f'ga{k}', tasu.ga(k), 4, 3, False)
    add('shippo', shippo(), 0, 0, False); add('nafuda', nafuda(), 0, 0, False)
    for o in (0, 1): add(f'hosi{o}', hosi(o), 12, 12); add(f'hosis{o}', hosi(o, 13), 6, 6); add(f'suiji{o}', suiji(21, bool(o)), 10, 10); add(f'suijis{o}', suiji(15, bool(o)), 7, 7); add(f'mekazu{o}', mekazu(o), 7, 5)
    add('satou', satou(), 8, 8)
    for k in ICON: add('ic_' + k, icon(k), 6, 6, False)
    for nm, sz, rp, pk, rm in (('dA', 20, KINR, 'jersey-20', '#3b1c78'), ('dB', 25, AOR, 'jersey-25', '#1c1649'), ('dC', 15, SIR, 'jersey-15', None), ('dR', 25, AKR, 'jersey-25', '#1c040f'), ('dS', 20, KINR, 'jersey-20', None)):
        for c, (im, a) in suuji(sz, rp, pk, rm).items(): S[f'{nm}{ord(c)}'] = (im, 3, 0); ADV.append((nm, ord(c), a))
    for n, s, sz, rp, rm, wv in (('matome', 'まとめ落とし！', 34, KINR, '#4a1f6e', 2), ('agari', '織りあがり！', 40, AOR, '#2a1b70', 2), ('hajime', 'はじめ！', 36, MIR, '#123a5a', 1), ('me', '目が ひらいた', 28, AKR, '#1c040f', 1), ('mou', 'もう一回', 30, SIR, '#3b1c78', 1), ('tsuzuku', 'つづく', 34, KINR, '#4a1f6e', 1), ('dai', '大ほどき！', 38, KINR, '#4a1f6e', 2)): im = kakegoe(s, sz, rp, rm, wave=wv); add('k_' + n, im, im.shape[1] / 2, im.shape[0] / 2, False)
    im = daiji(); add('daiji', im, im.shape[1] / 2, 0, False)
    for N, pre in ((96, 'kao_'),):
        for n, im in kao.make(N).items(): add(pre + n, im, 0, 0, False)
    for K, pre in (('L', 'h'), ('S', 'k')):          # ほのか。大きい絵（遊ぶ画面・題）と、小さい絵（会話の場面）
        sh, (s, w, h, ax, ay) = honoka.yomu(K)
        for n in range(97): r, c = divmod(n, 8); cell = sh[r * h:r * h + h, c * w:c * w + w].copy(); m = cell[..., 3] >= 128; o = dil(m) & ~m; cell[~m] = 0; paint(cell, o, '#140a22'); add(f'{pre}{n}', cell, ax, ay)
        if K == 'L':      # 家に上がる場面だけで使う、くつをぬいだこま
            for n in honoka.KUTU: r, c = divmod(n, 8); cell = sh[r * h:r * h + h, c * w:c * w + w].copy(); cell[cell[..., 3] < 128] = 0; cell = honoka.nugu(cell, n, ax, ay); m = cell[..., 3] >= 128; paint(cell, dil(m) & ~m, '#140a22'); add(f't{n}', cell, ax, ay - (2 if n not in (78, 79) else 0))
        c, ax, ay = S[pre + '64']; x0, y0 = int(ax + 20 * s), int(ay - 60 * s); im = c[max(0, y0):, max(0, x0):].copy(); add('kaban' + pre, im, im.shape[1] / 2, im.shape[0])     # 足もとに置いたかばん


def wakko():
    """泥で染まる泡をかこむ、点々の輪"""
    im = blank(28, 28); x, y = grid(28, 28); d = np.hypot(x - 14, y - 14); a = np.arctan2(y - 14, x - 14); paint(im, (np.abs(d - 12.4) < 1.0) & (np.cos(a * 10) > -.1), '#ffffff'); return im


def tukis(o):
    """夜ふけの印。13×13 の三日月"""
    im = blank(13, 13); x, y = grid(13, 13); d = np.hypot(x - 6.5, y - 6.5); q = np.hypot(x - 9.3, y - 4.9); m = (d < 5.4) & (q > 4.3); paint(im, (dil(m) & ~m), '#140a22'); paint(im, m, '#e0ccff' if o else '#3a3568')
    if o: paint(im, m & (d > 4.4) & (x < 6), '#ffffff')
    return im


def haikei():
    f = _E + '/e/haikei.pkl'; src = max(os.path.getmtime(p) for p in ('ki.py', 'niwa.py', 'gaju.py', 'px.py', 'mizu.py', 'fune.py', 'asa.py'))
    if os.path.exists(f) and os.path.getmtime(f) > src: return pickle.load(open(f, 'rb'))
    n = dict(niwa.layers()); g = dict(gaju.layers()); o = {}
    def mix(*l):
        b = blank(800, 360)
        for i in l: over(b, i, 0, 0)
        return b
    o['n_sky'] = n['sky']; o['n_kumo'] = n['kumo']; o['n_yama'] = mix(n['yama'], n['mori']); o['n_niwa'] = mix(n['niwa'], n['ie']); o['n_mae'] = n['mae']; o['g_oku'] = g['oku']; o['g_mori'] = mix(g['tsuchi'], g['miki'], g['ha'], g['kusa']); o['g_mae'] = g['mae']; o['g_ue'] = g['ue']; o['n_sita'] = n['sita']; o['g_sita'] = g['sita']
    m = dict(mizu.layers()); f_ = dict(fune.layers()); a = dict(asa.layers())
    for k in ('yama', 'niwa', 'mae', 'sita'): o['m_' + k] = m[k]; o['f_' + k] = f_[k]
    o['f_sky'] = f_['sky']; o['a_niwa'] = a['asa']; o['h_niwa'] = a['hata']; o['a_ue'] = a['yane']; o['a_sita'] = a['sita']
    for k in range(6): o[f'maki{k}'] = fune.maki(k)
    pickle.dump(o, open(f, 'wb')); return o


def moji():
    """ゲームの中で使う字だけを入れる"""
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
        print('字', key, len(ch))
    return G


def narabe(items, W=2048, H=2048):
    """高い順に、たなへならべる"""
    items = sorted(items, key=lambda t: (-t[1].shape[0], -t[1].shape[1])); x = y = 1; row = 0; pos = {}; pg = blank(W, H)
    for n, im in items:
        h, w = im.shape[:2]
        if x + w + 1 > W: x = 1; y += row + 1; row = 0
        if y + h + 1 > H: raise SystemExit(f'入りきらない {n} {y}')
        pg[y:y + h, x:x + w] = im; pos[n] = (x, y, w, h); x += w + 1; row = max(row, h)
    h = (y + row + 1 + 3) // 4 * 4; print('たな', h, '/', H); return pg[:h].copy(), pos


def sukima(items, W=2048, H=2048):
    """大きな絵を、下から見て低い所へつめる（800 の絵を 2 列、のこりを右のすきまへ）"""
    items = sorted(items, key=lambda t: (-t[1].shape[1], -t[1].shape[0])); pg = blank(W, H); sk = np.full(W, 1); pos = {}
    for n, im in items:
        h, w = im.shape[:2]; b = None
        for x in range(1, W - w, 1 if w < 400 else 1):
            if x > 1 and sk[x - 1] == sk[x] and b is not None: continue
            y = sk[x:x + w + 1].max()
            if y + h + 1 <= H and (b is None or y < b[0]): b = (y, x)
        if b is None: raise SystemExit(f'入りきらない {n}')
        y, x = b; pg[y:y + h, x:x + w] = im; pos[n] = (x, y, w, h); sk[x:x + w + 1] = y + h + 1
    h = (int(sk.max()) + 3) // 4 * 4; print('すきま', h, '/', H); return pg[:h].copy(), pos


ADV = []
if __name__ == '__main__':
    os.makedirs(OUT, exist_ok=True); cache = _E + '/e/buhin.pkl'; src = max(os.path.getmtime(p) for p in glob.glob('*.py'))
    if os.path.exists(cache) and os.path.getmtime(cache) > src: S, ADV = pickle.load(open(cache, 'rb'))
    else: buhin(); pickle.dump((S, ADV), open(cache, 'wb'))
    B = haikei(); G = moji(); L = []
    for k in ('n_sita', 'g_sita'): S[k] = (B.pop(k), 0, 0)          # 1 枚目の紙に、あきがある
    A = {n: (im, 0, {'n_sky': 440, 'g_ue': 440, 'f_sky': 440, 'a_ue': 150}.get(n, 0)) for n, im in B.items()}
    for n in A:
        if n.endswith('_mae') or n.startswith('m_') or n.startswith('f_') or n in ('a_niwa', 'h_niwa'): im, ax, ay = A[n]; im, x, y = trim(im); A[n] = (im, ax - x, ay - y)      # まわりの、なにも無い所は切りおとす
        if n.startswith('maki'): A[n] = (A[n][0], 64, 64)
    P2 = [n for n in A if n[:2] in ('m_', 'f_', 'a_', 'h_') or n.startswith('maki')]; P1 = [n for n in A if n not in P2]
    p0, q0 = narabe([(n, v[0]) for n, v in S.items()] + [(('G', k, c), g) for k, c, g, *_ in G if g is not None]); p1, q1 = narabe([(n, A[n][0]) for n in P1]); p2, q2 = sukima([(n, A[n][0]) for n in P2])
    for n, (im, ax, ay) in S.items(): L.append(f'S {n} 0 {q0[n][0]} {q0[n][1]} {q0[n][2]} {q0[n][3]} {ax:g} {ay:g}')
    for i, P, q in ((1, P1, q1), (2, P2, q2)):
        for n in P: L.append(f'S {n} {i} {q[n][0]} {q[n][1]} {q[n][2]} {q[n][3]} {A[n][1]:g} {A[n][2]:g}')
    for k, c, g, ox, oy, a in G: x, y, w, h = q0[('G', k, c)] if g is not None else (0, 0, 0, 0); L.append(f'G {k} {c} {x} {y} {w} {h} {ox} {oy} {a}')
    for n, c, a in ADV: L.append(f'D {n} {c} {a}')
    KAMI = (p0, p1, p2)
    for i, p in enumerate(KAMI): L.append(f'P {i} {p.shape[1]} {p.shape[0]}'); os.makedirs(_E + '/e', exist_ok=True); p.tofile(f'{_E}/e/e{i}.rgba')
    open(OUT + 'e.txt', 'w', encoding='utf8').write('\n'.join(L) + '\n')
    for i, p in enumerate(KAMI): Image.fromarray(p, 'RGBA').save(f'{OUT}e{i}.bytes', format='PNG', optimize='-f' not in sys.argv); print(i, os.path.getsize(f'{OUT}e{i}.bytes'))

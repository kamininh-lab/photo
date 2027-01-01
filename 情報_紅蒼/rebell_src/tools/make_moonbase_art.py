# -*- coding: utf-8 -*-
"""第5章の外伝「月の裏側」（moon_base.html）の絵を作る（2026-12-24）。rebell_src/stages/moonbase/mb_sprites.js と mb_art_*.js を書き出す。

使い方:  python rebell_src/tools/make_moonbase_art.py [heroes] [land] [backs] [props] [men] [shikaku] [faces] …    何も付けないと、ぜんぶ
  絵の細かさ: 1 px（遊びの計算の単位）= 2.5 ドット。画面は 960 x 540 ドットを 2 倍にして見せる
  heroes  … 紅と蒼。96 コマの「原寸」のシートから、この細かさに切り出す（本編の 06_sprites.js は 2 ドット/px）。コマの組の名前は make_sprites.py の CFG と同じ
  ほかの絵のもと（背景・地形・敵・仕掛け）は rebell_src/dev/moonbase_art/ のプログラムが、前もって計算して PNG にしたもの
"""
import base64, io, json, os, re, sys
import numpy as np
from PIL import Image, ImageFilter
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
import art_find
import make_sprites as MS
Image.MAX_IMAGE_PIXELS = None
OUT = os.path.normpath(os.path.join(HERE, '..', 'stages', 'moonbase'))
CW, CH, FOOT = 160, 120, 109          # 1 マスの大きさ（ドット）と、足もとの高さ。もとのマスは 512 x 384、足もと 348


def write(name, js):
    p = os.path.join(OUT, name)
    with io.open(p, 'w', encoding='utf-8', newline='') as f: f.write(js)
    print('wrote', name, os.path.getsize(p) // 1024, 'KB')


def uri(b, kind): return 'data:image/%s;base64,%s' % (kind, base64.b64encode(b).decode('ascii'))


def soft(a, w, h):
    """透明度をかけてから縮める（ふちの色がにじまない）。そのあと少しだけ くっきりさせる。a = RGBA の配列"""
    f = a.astype(np.float32); al = f[..., 3:] / 255; pm = np.concatenate([f[..., :3] * al, f[..., 3:]], 2)
    o = np.stack([np.asarray(Image.fromarray(pm[..., k]).resize((w, h), Image.LANCZOS)) for k in range(4)], 2)
    A = np.clip(o[..., 3:], 0, 255); rgb = np.where(A > 1, o[..., :3] / np.maximum(A / 255, 1e-3), 0)
    rgb = np.asarray(Image.fromarray(np.clip(rgb, 0, 255).astype(np.uint8)).filter(ImageFilter.UnsharpMask(0.8, 70, 0)))
    al = A[..., 0]; al = np.where(al < 70, 0, np.where(al >= 150, 255, np.round(al / 32) * 32))
    out = np.zeros(o.shape, np.uint8); out[..., :3] = rgb; out[..., 3] = np.clip(al, 0, 255); out[al == 0] = 0
    return out


def sheet96(name):
    """96 コマの原寸のシート（4096 x 4608）→ マス 96 個（160 x 120 ドット）"""
    im = Image.open(art_find.find(name)).convert('RGBA')
    return [soft(np.asarray(im.crop((n % 8 * 512, n // 8 * 384, n % 8 * 512 + 512, n // 8 * 384 + 384))), CW, CH) for n in range(96)]


def anchor(cell):
    al = cell[..., 3] > 128; cols = np.nonzero(al[FOOT - 6:FOOT].any(axis=0))[0]; return int(round((cols[0] + cols[-1]) / 2.0))


def trim(cell, ax, dy=0, n=-1):
    ys, xs = np.nonzero(cell[..., 3] > 0); x0, x1, y0, y1 = xs.min(), xs.max() + 1, ys.min(), ys.max() + 1
    return {'img': cell[y0:y1, x0:x1].copy(), 'ox': int(ax - x0), 'oy': int(FOOT - y0 + dy), 'n': n}


def palette(px, colors):
    """色の表を作る。5〜6 ビットにまとめてから数えるので速い。数の少ない目立つ色も残す（遠い色を順に足す）"""
    q = (px.astype(np.int64) >> 2); key = (q[:, 0] << 12) | (q[:, 1] << 6) | q[:, 2]
    uq, inv, cnt = np.unique(key, return_inverse=True, return_counts=True)
    col = np.stack([np.bincount(inv, weights=px[:, k], minlength=len(uq)) / cnt for k in range(3)], 1)
    base = colors - colors // 4
    big = np.repeat(np.round(col).astype(np.uint8), np.minimum(np.maximum(1, cnt // 8), 400), axis=0)
    im = Image.fromarray(big.reshape(1, -1, 3), 'RGB').quantize(colors=base, method=Image.MEDIANCUT, dither=Image.NONE)
    P = np.unique(np.array((im.getpalette() or [])[:base * 3], np.float32).reshape(-1, 3), axis=0)
    d = ((col[:, None, :].astype(np.float32) - P[None]) ** 2).sum(-1).min(1)
    while len(P) < colors and d.max() > 9:
        j = int((d * np.minimum(1, cnt / 6.0)).argmax()); P = np.vstack([P, col[j:j + 1].astype(np.float32)]); d = np.minimum(d, ((col - col[j]) ** 2).sum(-1))
    for _ in range(5):
        i = ((col[:, None, :].astype(np.float32) - P[None]) ** 2).sum(-1).argmin(1); w = np.bincount(i, weights=cnt, minlength=len(P)); ok = w > 0
        for k in range(3): P[ok, k] = (np.bincount(i, weights=col[:, k] * cnt, minlength=len(P))[ok] / w[ok])
    i = ((col[:, None, :].astype(np.float32) - P[None]) ** 2).sum(-1).argmin(1)
    return np.round(P).astype(np.uint8), i[inv]


def pal_webp(im, colors=230):
    """色数をへらした可逆の WebP（半透明の点も、同じ色の表から）"""
    a = np.asarray(im.convert('RGBA')).copy(); al = a[..., 3]; on = al > 0
    P, i = palette(a[on, :3], colors); a[on, :3] = P[i]; a[~on] = 0
    b = io.BytesIO(); Image.fromarray(a, 'RGBA').save(b, 'WEBP', lossless=True, quality=70, method=4); return b.getvalue()


def table(frames):
    return ', '.join('%s: [%s]' % (n, ', '.join('[%d,%d,%d,%d,%d,%d]' % (f['x'], f['y'], f['img'].shape[1], f['img'].shape[0], f['ox'], f['oy']) for f in fs)) for n, fs in frames.items())


def heroes():
    out = []
    for who, sheet in (('kurenai', '紅_96コマ_原寸.png'), ('aoi', '蒼_96コマ_原寸.png')):
        S = sheet96(sheet); ax = anchor(S[0]); cells, frames = {}, {}
        for name, items in MS.CFG[who].items():
            fs = []
            for it in items:
                n, o = it if isinstance(it, tuple) else (it, {}); key = (n, o.get('dy', 0))
                if key not in cells: cells[key] = trim(S[n], ax, int(round(o.get('dy', 0) * 1.25 + 0.01)), n)
                fs.append(cells[key])
            frames[name] = fs
        for name, fs in MS.old_fx(who).items():      # 合体技のとどめの光の柱（前のシートから。エフェクトだけ）
            frames[name] = [{'img': soft(f['img'], int(f['img'].shape[1] * 1.25), int(f['img'].shape[0] * 1.25)), 'ox': int(f['ox'] * 1.25), 'oy': int(f['oy'] * 1.25), 'n': -1} for f in fs]
        atlas, nu = MS.pack(frames); b = pal_webp(atlas)
        out.append('  %s: {\n    img: "%s",\n    frames: { %s }\n  }' % (who, uri(b, 'webp'), table(frames)))
        print(who, 'anchor', ax, 'cells', nu, 'atlas', atlas.size, len(b) // 1024, 'KB')
    write('mb_sprites.js', '// make_moonbase_art.py が作ったファイル（手で直さない）。紅・蒼のドット絵（96 コマの原寸のシートから、1 px = 2.5 ドットで切り出したもの）\n'
          'window.REBELL_SPRITES = {\n' + ',\n'.join(out) + '\n};\n'
          '(function (R) {      // 1 ドット = 0.4 px。立ちポーズの呼吸で体を分ける高さも、この細かさに\n'
          '  R.CHAR_K = 0.4;\n'
          '  R.STAND.kurenai = { idle: { i: 0, knee: 21, neck: 56, len: 132 }, stance: { i: 2, knee: 19, neck: 50, len: 76 } };\n'
          '  R.STAND.aoi = { idle: { i: 0, knee: 22, neck: 56, len: 132 }, stance: { i: 2, knee: 17, neck: 47, len: 76 } };\n'
          '})(window.REBELL);\n')


DOTS = os.path.normpath(os.path.join(HERE, '..', 'dev', 'moonbase_art', 'out'))


def load(name): return Image.open(os.path.join(DOTS, name + '.png')).convert('RGBA')


def grade(im, gain=1.0, sat=1.0, sharp=60, glow=0.0):
    """明るさ・あざやかさ・くっきり。glow = 明るい所のにじみ（足し算）"""
    a = np.asarray(im).astype(np.float32); al = a[..., 3:]; c = a[..., :3] / 255
    if glow:
        b = np.clip((c - 0.45) * 1.8, 0, 1) * (al / 255); B = np.zeros_like(b); W = b.shape[1]
        for r, k in ((3, 0.5), (9, 0.35), (26, 0.25)):      # 横は くり返しの絵なので、つなげてから ぼかす
            t = Image.fromarray((np.concatenate([b[:, -80:], b, b[:, :80]], 1) * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(r)); B += np.asarray(t).astype(np.float32)[:, 80:80 + W] / 255 * k
        c = 1 - (1 - c) * (1 - np.clip(B * glow, 0, 1))
    g = c @ np.array([.3, .55, .15], np.float32); c = np.clip((g[..., None] + (c - g[..., None]) * sat) * gain, 0, 1)
    o = Image.fromarray(np.concatenate([c * 255, al], 2).astype(np.uint8), 'RGBA')
    if sharp: r = o.convert('RGB').filter(ImageFilter.UnsharpMask(0.7, sharp, 0)); r.putalpha(o.getchannel('A')); o = r
    return o


def lossy(im, q=84):
    b = io.BytesIO(); al = np.asarray(im)[..., 3]; (im.convert('RGB') if al.min() == 255 else im).save(b, 'WEBP', quality=q, method=6, alpha_quality=90); return b.getvalue()


def pics(name, items, note):
    """[(名前, WebP のバイト列)] → mb_art_○○.js"""
    write(name, '// make_moonbase_art.py が作ったファイル（手で直さない）。%s\n(window.MB_PICS = window.MB_PICS || []).push(\n%s\n);\n' % (note, ',\n'.join('  ["%s", "%s"]' % (n, uri(b, 'webp')) for n, b in items)))
    print('   ' + '  '.join('%s %d' % (n, len(b) // 1024) for n, b in items))


THEMES = 'moon lock cave bamboo forge library ice tower hall'.split()
def land():
    L = []
    for t in THEMES: L.append(('kit_' + t, lossy(grade(load('kit_' + t), 1.0, 1.0, 70), 94))); L.append(('slab_' + t, lossy(grade(load('slab_' + t), 1.05, 1.0, 70), 95)))
    pics('mb_art_land.js', L, '地形のもと（kit_ = 540 x 360、slab_ = 180 x 48）')


# 奥の絵: 名前 → (もとの絵, 明るさ, あざやかさ, にじみ, 画質)
BACKS = {'sky_moon': ('sky_moon', 1, 1, .3, 82), 'far_moon': ('far_moon', 1.05, 1, 0, 86), 'mid_moon': ('mid_moon', 1, 1, 0, 80), 'far_lock': ('far_lock', 1, 1, 0, 84), 'far_cave': ('far_cave', 1.25, 1, .8, 82), 'mid_cave': ('mid_cave', 1, 1, 0, 78),
         'far_bamboo': ('bamboo_far', .80, .95, .25, 82), 'mid_bamboo': ('mid_bamboo', .9, .9, 0, 82), 'far_forge': ('far_forge', 1.1, 1, .8, 82), 'mid_forge': ('mid_forge', 1, 1, 0, 80), 'far_library': ('far_library', 1.1, .95, .8, 84), 'mid_library': ('mid_library', 1, 1, 0, 82),
         'far_ice': ('far_ice', 1, .95, .6, 82), 'mid_ice': ('mid_ice', .95, 1, 0, 80), 'far_tower': ('far_tower', 1.15, 1, .8, 82), 'mid_tower': ('mid_tower', 1, 1, 0, 80), 'sky_hall': ('sky_hall', 1, 1, .2, 84), 'back_hall': ('hall_back', 1, 1, 0, 86), 'mid_hall': ('hall_mid', 1, 1, 0, 80)}
def backs():
    pics('mb_art_back.js', [(n, lossy(grade(load(s), g, sa, 40, gl), q + 7)) for n, (s, g, sa, gl, q) in BACKS.items()], '奥の絵（よこに くり返す）')


# ---- 仕掛け・置き物・敵。dev/moonbase_art/gl の計算の絵 → 色数をしぼり、1 ドットの暗いふちを付けて、1 枚に並べる ----
EDGE = (20, 12, 30)
_jobs = {}


def jobs():
    if not _jobs: _jobs.update(json.load(io.open(os.path.join(DOTS, '..', 'gl', 'jobs.json'), encoding='utf-8')))
    return _jobs


def outline(a, col=EDGE):
    al = a[..., 3] > 0; n = np.zeros_like(al)
    n[1:] |= al[:-1]; n[:-1] |= al[1:]; n[:, 1:] |= al[:, :-1]; n[:, :-1] |= al[:, 1:]
    e = n & ~al; a[e] = (*col, 255); return a


def dotted(ims, colors=44, lift=.78, gain=1.10, edge=True, sat=1.0):
    """[RGBA の絵] → 同じ色の表で色数をしぼった絵（コマごとに色がゆれない）。透明は「ある・ない」の 2 つだけ"""
    A = [np.asarray(im.convert('RGBA')).copy() for im in ims]; M = [a[..., 3] > 110 for a in A]
    px = np.concatenate([a[m][:, :3] for a, m in zip(A, M)]).astype(np.float32) / 255; g = (px @ np.array([.3, .55, .15], np.float32))[:, None]
    px = np.clip((np.clip(g + (px - g) * sat, 0, 1) ** lift) * gain, 0, 1) * 255; P, i = palette(px, colors); k = 0
    for a, m in zip(A, M): n = int(m.sum()); a[m, :3] = P[i[k:k + n]]; a[m, 3] = 255; a[~m] = 0; k += n
    return [outline(a) if edge else a for a in A]


def cut(a, ax, ay):
    """まわりの透明を切る。(ax, ay) = 基準点（足もと・まん中）"""
    ys, xs = np.nonzero(a[..., 3] > 0); x0, x1, y0, y1 = xs.min(), xs.max() + 1, ys.min(), ys.max() + 1
    return {'img': a[y0:y1, x0:x1].copy(), 'ox': int(round(ax - x0)), 'oy': int(round(ay - y0)), 'n': -1}


def origin(n): j = jobs()[n]; return j['w'] / 2 - j['cx'] / j['u'], j['h'] / 2 + j['cy'] / j['u']


def shapes(names, colors=44, **k):      # 計算の絵を、同じ色の表でまとめて
    return {n: [cut(a, *origin(n))] for n, a in zip(names, dotted([load(n) for n in names], colors, **k))}


ATLAS = {}
def atlas(name, frames, width=1024, colors=0):
    """コマの束 → 1 枚の絵（at_○○）と表。colors = 0 なら、色はもう しぼってある"""
    im, n = MS.pack(frames, width); b = pal_webp(im, colors) if colors else exact(im)
    print('  atlas', name, im.size, n, 'コマ', len(b) // 1024, 'KB'); ATLAS[name] = '  %s: { %s }' % (name, table(frames)); return ('at_' + name, b)


def exact(im): b = io.BytesIO(); im.save(b, 'WEBP', lossless=True, quality=100, method=6); return b.getvalue()


def sheet_js(file, pic, note):      # 絵と、コマの表（MB_ATLAS.束.名前 = [[x, y, 幅, 高さ, 基準点 x, y], …]）
    pics(file, pic, note + '（at_○○ = コマを並べた絵）')
    with io.open(os.path.join(OUT, file), 'a', encoding='utf-8', newline='') as f: f.write('Object.assign(window.MB_ATLAS = window.MB_ATLAS || {}, {\n' + ',\n'.join(ATLAS.values()) + '\n});\n')


def props():
    start = lambda *p: [n for n in jobs() if n.startswith(p)]; one = lambda *L: [[n] for n in L]
    sheet_js('mb_art_props.js', [
        atlas('props', group([start('p_lamp'), start('p_press'), start('p_sun'), start('p_ring'), start('p_lever'), start('p_emit'), start('p_leaf4d', 'p_leaf5d'), start('p_leaf4n', 'p_leaf5n'), start('p_gate'), start('p_cry'), start('p_hop')] + one(*'p_rec p_desk p_pow p_stone p_rock p_crate p_light p_rewc p_lifte p_bit p_fence p_pillar p_pilbrk p_potion p_car p_pul'.split())) | ship()),
        atlas('foes', group([start('f_usagi'), start('f_me'), start('f_hodai'), start('f_mushi'), start('f_hexa'), start('f_toge'), start('f_zero'), start('f_one')])),
        atlas('big', group([start('f_mochi'), start('f_zt'), start('f_zh')], 60))], '仕掛け・置き物・機械の敵')


def men(): sheet_js('mb_art_men.js', [atlas('men', soldiers() | knight(), colors=200)], '見張り・機兵（3D モデルから）・氷の騎士')
def shikaku(): sheet_js('mb_art_sk.js', [atlas('sk', yosumi(), colors=200)], '四角（帝国騎士の 96 コマのシートから）')


def group(L, colors=44):
    o = {}
    for names in L: o.update(shapes(names, colors))
    return o


SHOTS = os.path.normpath(os.path.join(HERE, '..', 'dev', 'moonbase_art', 'shots'))
def both(name, w='_w', b='_b'):
    """黒と白の背景で撮った 2 枚 → 透明度つきの絵"""
    B, W = [np.asarray(Image.open(os.path.join(SHOTS, name + k + '.png')).convert('RGB')).astype(np.float32) for k in (b, w)]
    a = np.clip(1 - (W - B).mean(2) / 255, 0, 1); rgb = np.where(a[..., None] > .02, B / np.maximum(a[..., None], .02), 0)
    return np.dstack([np.clip(rgb, 0, 255), a * 255]).astype(np.uint8)


def ship():      # 星砂号（第6話の 3D の模型を、横から撮ったもの）。長さ 330 ドット。big = 空の星の点を消すため、大きなかたまりだけを残す
    C, K = [np.asarray(Image.open(os.path.join(SHOTS, 'ship_%s.png' % k)).convert('RGB')).astype(np.float32) for k in 'ck']
    back = (K[..., 1] > 120) & (K[..., 0] < 90) & (K[..., 2] < 90) & (K[..., 1] > K[..., 0] * 2.4); a = np.where(back, 0, 255).astype(np.uint8)
    m = Image.fromarray(a).filter(ImageFilter.MedianFilter(3)); big = np.asarray(m.filter(ImageFilter.MinFilter(9)).filter(ImageFilter.MaxFilter(25))); a = np.where(big > 0, np.asarray(m), 0).astype(np.uint8); ys, xs = np.nonzero(a); x0, x1, y0, y1 = xs.min(), xs.max() + 1, ys.min(), ys.max() + 1
    f = np.dstack([C, a]).astype(np.uint8)[y0:y1, x0:x1]; w = 330; h = round((y1 - y0) * w / (x1 - x0)); q = dotted([Image.fromarray(soft(f, w, h), 'RGBA')], 60, .72, 1.12)[0]
    return {'ship': [cut(q, w / 2, h)]}


# 見張り・機兵: 3D モデル（art/3Dモデル/帝国の兵士）から撮った 28 + 26 コマ。並びは dev/moonbase_art/heishi/job2.py
GUARD = dict(idle=[0, 1], look=[2, 3], walk=[4, 5, 6, 7, 8, 9], run=[10, 11, 12, 13, 14, 15], thrustw=[17, 16], thrust=[18, 19, 20, 21], hurt=[22, 23], fall=[24], throww=[2], throw=[27], alert=[26])
MECH = dict(idle=[0, 1], walk=[2, 3, 4, 5, 6, 7], smashw=[8, 9], smash=[10, 11, 12, 13], run=[14, 15, 16, 17, 18, 19], chargew=[21], charge=[14, 15, 16, 17, 18, 19], repel=[21, 22], daze=[23], wake=[24, 25])
def soldiers():
    o = {}
    for name, T, n, sat, lift in (('guard', GUARD, 28, 1.15, .74), ('mech', MECH, 26, 1.1, .70)):
        S = both(name); cells = [Image.fromarray(soft(S[i // 7 * 400:i // 7 * 400 + 400, i % 7 * 400:i % 7 * 400 + 400], 200, 200), 'RGBA') for i in range(n)]
        D = [cut(a, 100, 177.5) for a in dotted(cells, 60, lift, 1.16, sat=sat)]
        for k, L in T.items(): o['%s_%s' % (name, k)] = [D[i] for i in L]
    return o


def turn_hue(a, f):
    """色相を変える。f(色相 0〜1, あざやかさ, 明るさ) → 同じ 3 つ"""
    c = a[..., :3].astype(np.float32) / 255; mx, mn = c.max(2), c.min(2); d = mx - mn; r, g, b = c[..., 0], c[..., 1], c[..., 2]; D = np.maximum(d, 1e-5)
    h = np.where(mx == r, ((g - b) / D) % 6, np.where(mx == g, (b - r) / D + 2, (r - g) / D + 4)) / 6; h, s, v = f(h, d / np.maximum(mx, 1e-5), mx)
    k = lambda n: (n + h * 6) % 6; q = lambda n: v - v * s * np.clip(np.minimum(k(n), 4 - k(n)), 0, 1); o = a.copy(); o[..., :3] = (np.clip(np.dstack([q(5), q(3), q(1)]), 0, 1) * 255).astype(np.uint8); return o


def cells96(name, w, h):
    im = Image.open(art_find.find(name)).convert('RGBA'); return lambda n: soft(np.asarray(im.crop((n % 8 * 512, n // 8 * 384, n % 8 * 512 + 512, n // 8 * 384 + 384))), w, h)


def by_sheet(name, T, pre, tone=None, w=176, h=132, ax=256, ay=348):
    get = cells96(name, w, h); C = {}; o = {}
    for k, L in T.items():
        for n in L:
            if n not in C: a = get(n); C[n] = cut(tone(a) if tone else a, ax * w / 512, ay * h / 384)
        o[pre + k] = [C[n] for n in L]
    return o


# 氷の騎士: 公開ずみの帝国騎士のシート。むらさきを氷の青へ
KNIGHT = dict(idle=[0, 1, 2, 3], walk=[8, 9, 10, 11], guard=[33, 34, 35], step=[40, 41, 42, 43], hit=[37, 38], slw=[65], sl0=[66, 67], sl1=[73, 74, 75], slw2=[69], sl2=[70, 71], rec=[71, 68], daze=[49, 50, 51], hurt=[49, 50], fall=[56, 57, 58, 59])
def knight():
    ice = lambda a: turn_hue(a, lambda h, s, v: (np.where(h > .5, .50 + (h - .5) * .22, h), np.clip(np.where(h > .5, s * .9 + .10, s * .75), 0, 1), np.clip(v ** .74 * 1.12, 0, 1)))
    return by_sheet('帝国騎士_96コマ_原寸.png', KNIGHT, 'knight_', ice, 184, 138)


YOSUMI = dict(idle=[0, 1, 2, 3], side=[5], walk=[8, 9, 10, 11], run=[12, 13, 14, 15], glasses=[16, 17, 18, 19], think=[20, 21, 22, 23], shock=[24, 25, 26, 27], laugh=[28, 29, 30, 31], helmet=[32, 33, 34, 35], hidle=[35], hwalk=[40, 41, 42, 43], unhelm=[44, 45, 46, 47],
              term=[48, 49, 50, 51], holo=[52, 53, 54, 55], depl=[56, 57, 58, 59], shield=[60, 61, 62, 63], glitch=[64, 65, 66, 67], bolt=[68, 69, 70, 71], sl=[72, 73, 74, 75], hover=[76, 77, 78, 79], hurt=[80, 81, 82, 83], up=[84, 85, 86, 87], over=[88, 89, 90, 91], cast=[92, 93, 94, 95])
def yosumi():
    tone = lambda a: turn_hue(a, lambda h, s, v: (h, np.clip(s * 1.02, 0, 1), np.clip(v ** .82 * 1.08, 0, 1))); n = '四角明宏_帝国騎士_96コマ_原寸.png'; o = by_sheet(n, YOSUMI, '', tone)
    im = Image.open(art_find.find(n)).convert('RGBA'); L = []      # ドローンだけを、大きめに
    for c in (57, 59): x, y = c % 8 * 512, c // 8 * 384; b = np.asarray(im.crop((x + 262, y + 70, x + 390, y + 146))); L.append(cut(tone(soft(b, 70, 42)), 35, 21))
    o['dron'] = L; return o


# ---- 場面（mb_scene.js）の人: 咲・ひなた・たまりん・三ノ宮先生、着いた先の少年の影 ----
SAKI = dict(i=[0, 1, 2, 3], talk=[5], think=[41], hand=[65], res=[45], wave=[33, 34])
HINA = dict(i=[0, 1, 2, 3], pout=[60], wave=[32], arms=[36], cheer=[76, 77])
TAMA = dict(i=[0, 8], talk=[33, 34], think=[44], wave=[9, 10], joy=[37, 38])
def figure(name, box, tall, top=0):
    """設定シートの、白いふちどりのついた立ち姿 → ふちを外して縮める。まわり = 青い所をつたって広がれる範囲。top = うしろに明るい絵がある、上のほうの行数（黒い髪のふちまで、明るい所を外す）"""
    a = np.asarray(Image.open(art_find.find(name)).convert('RGB').crop(box)); h, w = a.shape[:2]; f = a.astype(int); R, B = f[..., 0], f[..., 2]; bord = np.zeros((h, w), bool); bord[0] = bord[-1] = True; bord[:, 0] = bord[:, -1] = True
    way = (R <= 92) & (B - R > (40 if top else 20)); low = np.arange(h)[:, None] > h * .70; out = spread(bord & way, way) | ((B - R > 74) & low)
    if top: up = np.zeros((h, w), bool); up[:top] = True; br = up & (R > 88); out |= spread((bord | out) & br, br)
    fat = np.asarray(Image.fromarray(np.where(out, 255, 0).astype(np.uint8)).filter(ImageFilter.MaxFilter(7))) > 0; keep = biggest(~out & ~(fat & (a.min(2) > 196)))
    ys, xs = np.nonzero(keep); g = np.dstack([a, np.where(keep, 255, 0).astype(np.uint8)])[ys.min():ys.max() + 1, xs.min():xs.max() + 1]
    return soft(g, round(g.shape[1] * tall / g.shape[0]), tall)


def spread(seed, ok):
    """seed から、ok の所だけをつたって広がる"""
    o = seed & ok
    while True:
        n = o.copy(); n[1:] |= o[:-1]; n[:-1] |= o[1:]; n[:, 1:] |= o[:, :-1]; n[:, :-1] |= o[:, 1:]; n &= ok
        if (n == o).all(): return o
        o = n


def biggest(m):
    h, w = m.shape; seen = np.zeros_like(m); best = []
    for y0, x0 in zip(*np.nonzero(m)):
        if seen[y0, x0]: continue
        L = []; st = [(y0, x0)]; seen[y0, x0] = True
        while st:
            y, x = st.pop(); L.append((y, x))
            for v, u in ((y + 1, x), (y - 1, x), (y, x + 1), (y, x - 1)):
                if 0 <= v < h and 0 <= u < w and m[v, u] and not seen[v, u]: seen[v, u] = True; st.append((v, u))
        if len(L) > len(best): best = L
    o = np.zeros_like(m); o[tuple(np.array(best).T)] = True; return o


def shade(a):      # 逆光の影: ほとんど黒。右と上のふちだけ、日の光
    al = a[..., 3] > 110; g = (a[..., :3].astype(np.float32) @ np.array([.3, .55, .15], np.float32)) / 255; o = np.zeros_like(a); o[al, :3] = (np.array([13, 15, 32]) + g[al][:, None] * np.array([22, 26, 44])).astype(np.uint8); o[al, 3] = 255
    up = al.copy(); up[1:, :-1] &= ~al[:-1, 1:]; o[up & al, :3] = (255, 240, 206); return o


def cast():
    f = by_sheet('大倉咲_96コマ_原寸.png', SAKI, 's_', None, 193, 145) | by_sheet('与論の守り手_96コマ_原寸.png', HINA, 'h_', None, 189, 142) | by_sheet('たまりん_96コマ_原寸.png', TAMA, 'b_', None, 149, 112)
    t = figure('三ノ宮先生_ドット絵.png', (244, 270, 316, 476), 116, 50); b = shade(figure('四角明宏_ドット絵_前のシート.png', (272, 264, 396, 586), 114))
    f['t_i'] = [cut(t, t.shape[1] * .42, t.shape[0])]; f['boy'] = [cut(b, b.shape[1] * .42, b.shape[0])]
    sheet_js('mb_art_cast.js', [atlas('cast', f, colors=170)], '場面の人（咲・ひなた・たまりん・三ノ宮先生・着いた先の少年の影）')


def scenes():      # 場面の背景（計算の絵）と、時の道に浮かぶ写真（遊びの画面を撮ったもの。dev/moonbase_art/past/）
    out = []
    for key, q in (('sc_lab', 82), ('sc_limb', 80), ('sc_earth', 88), ('sc_school', 84)): out.append((key, lossy(load(key), q)))
    d = os.path.normpath(os.path.join(DOTS, '..', 'past'))
    for n in sorted(os.listdir(d)) if os.path.isdir(d) else []:
        if n.endswith('.jpg'): out.append((n[:-4], lossy(Image.open(os.path.join(d, n)).convert('RGBA'), 66)))
    f = os.path.normpath(os.path.join(DOTS, '..', 'film'))      # 再会の動画が読めないときの 4 枚（film/cut_reunion.py が、軽くした動画から取る）
    for n in range(4): out.append(('re%d' % n, lossy(Image.open(os.path.join(f, 're%d.png' % n)).convert('RGBA'), 64)))
    pics('mb_art_scene.js', out, '場面の背景と、時の道の写真')


# ---- 会話の顔・カットイン・本編の部品が使う顔 ----
#   紅・蒼・咲・ひなた・三ノ宮先生・たまりん = 本体に入っている、公開ずみの顔。四角 = 帝国騎士のカットイン 4 枚
#   要る顔は stages/moonbase/mb_text.js の会話と無線から数える（使わない顔は入れない）
FACE = (264, 220)
FROM = {'K': ('05_assets.js', None, 'face_k_'), 'A': ('05_assets.js', None, 'face_a_'), 'S': ('09_saki_art.js', 'REBELL_SAKI', ''), 'H': ('09_hibi_art.js', 'REBELL_HIBI', ''),
        'T': ('09_sannomiya_art.js', 'REBELL_SANNOMIYA', ''), 'B': ('09_tamarin_art.js', 'REBELL_TAMARIN', '')}
YOSUMI_CUT = {'smile': (0, 0, 424), 'calc': (1, 0, 470), 'shock': (0, 1, 446), 'laugh': (1, 1, 401)}      # カットインの絵の中の [列, 段, 顔の中心]
_js = {}


def js_pic(f, top, key):
    if f not in _js: _js[f] = io.open(os.path.join(HERE, '..', 'js', f), encoding='utf-8').read()
    s = _js[f]
    if top: s = s[re.search(r'%s\s*=\s*\{' % top, s).start():]
    m = re.search(r"""(?<![\w])["']?%s["']?\s*:\s*["']data:image/\w+;base64,([^"']+)["']""" % re.escape(key), s)
    if not m: sys.exit('絵が見つかりません: %s の %s' % (f, key))
    return Image.open(io.BytesIO(base64.b64decode(m.group(1)))).convert('RGB')


def webp(im, q):
    b = io.BytesIO(); im.save(b, 'WEBP', quality=q, method=6); return uri(b.getvalue(), 'webp')


def cover(im, w, h, ay=0.3):
    k = max(w / im.width, h / im.height); im = im.resize((round(im.width * k), round(im.height * k)), Image.LANCZOS)
    x = (im.width - w) // 2; y = round((im.height - h) * ay); return im.crop((x, y, x + w, y + h))


def yosumi_cut(key, w, h):
    im = Image.open(art_find.find('四角明宏_カットイン_帝国騎士.png')).convert('RGB'); c, r, mid = YOSUMI_CUT[key]; cw, ch = im.width // 2, im.height // 2
    im = im.crop((c * cw + 3, r * ch + 3, c * cw + cw - 3, r * ch + ch - 3)); vw = round(im.height * w / h); x = max(0, min(im.width - vw, mid - 3 - vw // 2)); return im.crop((x, 0, x + vw, im.height)).resize((w, h), Image.LANCZOS)


def faces():
    talk = io.open(os.path.join(OUT, 'mb_text.js'), encoding='utf-8').read(); need = sorted(set(re.findall(r"\['([KASHTBY])', '(\w+)'", talk))); L = []
    for who, f in need:
        im = yosumi_cut(f, *FACE) if who == 'Y' else cover(js_pic(FROM[who][0], FROM[who][1], FROM[who][2] + f), *FACE); L.append(['face_%s_%s' % (who, f), webp(im, 62)])
    cuts = [['sk_' + n, webp(yosumi_cut(k, 450, 306), 80)] for n, k in (('glasses', 'smile'), ('calc', 'calc'), ('shock', 'shock'), ('laugh', 'laugh'))]
    # 本編の部品: 紅蒼交錯の帯 = anger、倒れたとき = sad、操作の説明 = normal。使う範囲だけを切り出す（範囲の数字は js/05_assets.js の REBELL_FACES）
    eng, F = [], {}
    for k, box, kind in (('k_anger', (0, 94, 368, 234), 'band'), ('a_anger', (0, 112, 368, 252), 'band'), ('k_sad', (60, 60, 360, 264), 'hud'), ('a_sad', (66, 68, 366, 272), 'hud'), ('k_normal', (8, 4, 208, 140), 'hud'), ('a_normal', (8, 14, 208, 150), 'hud')):
        im = js_pic('05_assets.js', None, 'face_' + k).crop(box); eng.append(['face_' + k, webp(im, 82)]); F[k] = {'hud': [0, 0, im.width, im.height], 'band': [0, 0, im.width, im.height]}
    js = '// make_moonbase_art.py（faces）が書き出したもの（手で直さない）。会話の顔 %d 枚・四角のカットイン 4 枚・本編の部品が使う顔 6 枚\n' % len(need)
    js += 'window.MB_PICS = (window.MB_PICS || []).concat(%s);\n' % json.dumps(L, ensure_ascii=False)
    js += 'window.MB_ENGPICS = %s;\nwindow.REBELL_FACES = %s;\n' % (json.dumps(cuts + eng), json.dumps(dict(F, scale=1)))
    write('mb_art_face.js', js)


JOBS = {'heroes': heroes, 'land': land, 'backs': backs, 'props': props, 'men': men, 'shikaku': shikaku, 'faces': faces, 'cast': cast, 'scenes': scenes}
if __name__ == '__main__':
    a = sys.argv[1:] or list(JOBS)
    for n in a:
        if n not in JOBS: sys.exit('知らない仕事: %s（%s）' % (n, ' '.join(JOBS)))
        JOBS[n]()

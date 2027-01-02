# -*- coding: utf-8 -*-
"""大きい字：題字、掛け声、数字。太い字の形を点に直し、色の段・ふち・光をつける"""
import os as _o; _R = _o.path.normpath(_o.path.dirname(_o.path.abspath(__file__)) + '/../../..'); _H = _R + '/stages/hama'      # rebell_src と、ここ（元の絵 e/src/・字体 e/ji/・途中の物 tmp/ は、手元だけ）
from px import *
import re, os, functools
from PIL import ImageFont, ImageDraw
F2 = _H + '/e/ji/'


@functools.lru_cache(None)
def _map(pkg):
    m = {}; css = ''.join(open(f'{F2}{pkg}/package/{c}', encoding='utf8').read() for c in ('400.css',) if os.path.exists(f'{F2}{pkg}/package/{c}'))
    for b in re.findall(r'@font-face\s*{(.*?)}', css, re.S):
        f = re.search(r'files/([^)\'"]+\.woff2)', b); u = re.search(r'unicode-range:\s*([^;]+)', b)
        if not f: continue
        for r in (u.group(1).split(',') if u else ['U+0-FFFF']):
            r = r.strip()[2:]; a, z = (r.split('-') + [r])[:2] if '-' in r else (r, r); m.setdefault(f.group(1), []).append((int(a, 16), int(z, 16)))
    return m


@functools.lru_cache(None)
def font(pkg, ch, size):
    for f, rs in _map(pkg).items():
        if any(a <= ord(ch) <= z for a, z in rs): return ImageFont.truetype(f'{F2}{pkg}/package/files/{f}', size)
    raise KeyError(pkg + ' ' + ch)


def glyph(pkg, ch, size, k=4, th=.5, bold=0.):
    """1 字を、4 倍で描いてから点に直す。返り：(形, 字送り)"""
    f = font(pkg, ch, size * k); a = f.getlength(ch); W, H = int(a) + size * k, size * k * 2; im = Image.new('L', (W, H)); ImageDraw.Draw(im).text((size * k // 2, size * k // 2), ch, font=f, fill=255, stroke_width=int(bold * k)); W, H = W // k * k, H // k * k; m = np.asarray(im, float)[:H, :W].reshape(H // k, k, W // k, k).mean((1, 3)) / 255. > th; return m, a / k


def word(pkg, s, size, sp=0, dy=None, bold=0., th=.5):
    """文字ごとの上下（dy）つきの、ことば。返り：形と、字ごとの番号"""
    g = [glyph(pkg, c, size, bold=bold, th=th) for c in s]; W = int(sum(a + sp for _, a in g)) + size * 2; H = size * 2 + 24; m = np.zeros((H, W), bool); ID = np.full((H, W), -1); X = size // 2
    for i, (b, a) in enumerate(g):
        y = 12 + (dy[i] if dy else 0); x = int(round(X - size / 2)) + size // 2 - size // 2; h, w = b.shape; x0 = max(0, x); sub = b[:, x0 - x:x0 - x + W - x0]; m[y:y + h, x0:x0 + sub.shape[1]] |= sub; ID[y:y + h, x0:x0 + sub.shape[1]][sub] = i; X += a + sp
    ys, xs = np.where(m); return m[ys.min() - 8:ys.max() + 9, max(0, xs.min() - 8):xs.max() + 9], ID[ys.min() - 8:ys.max() + 9, max(0, xs.min() - 8):xs.max() + 9]


def kazari(m, ramp, line='#080614', rim=None, glow=None, shadow=(0, 2), v0=None, hi=True, dit=.35):
    """字のかざり：上から下への色の段、上ふちの光、下ふちの影、外の線、落ち影"""
    h, w = m.shape; im = blank(w, h); ys = np.where(m.any(1))[0]; y0, y1 = ys.min(), ys.max(); x, y = grid(w, h); v = 1 - (y - y0) / (y1 - y0 + 1) if v0 is None else v0
    out = dil(m, 1, True)
    if rim is not None: o2 = dil(out, 1); 
    sh = np.zeros_like(m)
    if shadow: b = o2 if rim is not None else out; dx, dy = shadow; sh[dy:, dx:] = b[:h - dy, :w - dx] if dx or dy else b; q = dil(sh, 0); paint(im, q, line)
    if rim is not None: paint(im, o2, rim)
    paint(im, out, line); shade(im, m, np.clip(v, .01, .99), ramp, dit)
    if hi: up = np.zeros_like(m); up[1:] = m[:-1]; e = m & ~up; im[e, :3] = np.minimum(255, im[e, :3].astype(int) * .35 + np.array(ramp[-1], int) * .65 + 20).astype(np.uint8); dn = np.zeros_like(m); dn[:-1] = m[1:]; e = m & ~dn; im[e, :3] = (im[e, :3] * .62).astype(np.uint8)
    return im


if __name__ == '__main__':
    KINR = R('#8a2c4e #c24a55 #ea7a56 #f8b05c #ffdf86 #fff6cf'); y = 0; W = blank(640, 520); W[...] = (24, 20, 54, 255)
    for p in ('potta-one', 'reggae-one', 'rocknroll-one', 'dela-gothic-one', 'yusei-magic', 'kaisei-decol'):
        try: m, _ = word(p, '泡ほどきの夜', 50, 2); over(W, kazari(m, KINR, rim='#5a2a6e'), 4, y); m, _ = word(p, 'まとめ落とし！', 30, 0); over(W, kazari(m, KINR, rim='#5a2a6e'), 350, y + 10); y += 82
        except Exception as e: print(p, repr(e))
    save(W, 'out/moji.png', 2)

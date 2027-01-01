# -*- coding: utf-8 -*-
"""星砂号（志布志のステージの宇宙船。rebell_src/stages/moon/moon_ship.js の 3D モデル）を写した絵から、本体で使う小さな絵を作る。
使い方:  python rebell_src/tools/make_moon_ship.py 港の絵.jpg 飛ぶ絵.jpg
出力:    rebell_src/js/09_hoshizuna_art.js（window.REBELL_HOSHIZUNA = { harbor, fly }。66_chapter_end.js の「第5章 完」と、90_m_shibushi.js のクリア画面のうしろで使う）
元の写しは、緑の背景で撮る: rebell_src/dev/moon_cdp/shots.js を SKY=key で動かす（2026-12-23 の角度は、下の SHOTS）
"""
import base64, collections, io, os, sys
import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(os.path.dirname(HERE), 'js', '09_hoshizuna_art.js')
SHOTS = '''SKY=key W=1600 H=900 SHOTS='[["harbor",{"mesh":"ship","yaw":-2.4,"pitch":0.3,"moon":false,"bloom":0,"dist":17,"fov":0.7,"envK":0,"sun":[-0.5,0.75,-0.4],"sunC":[3.0,2.5,2.2],"up":[1.0,0.95,1.1],"dn":[0.6,0.5,0.55]}],
["fly",{"mesh":"ship","yaw":-0.75,"pitch":0.3,"moon":false,"bloom":0,"dist":17,"fov":0.7,"envK":0,"sun":[-0.6,0.6,0.5],"sunC":[3.0,2.6,2.3],"up":[0.8,0.8,1.0],"dn":[0.7,0.35,0.4]}]]' node ../zentai_cdp/cdp_run.js shots.js 出力フォルダ ポート'''


def cut(path):
    """緑の背景をぬき、いちばん大きなかたまり（船）だけを残す"""
    a = np.asarray(Image.open(path).convert('RGB')).astype(np.int32)
    key = np.median(a[:12].reshape(-1, 3), axis=0)
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    fg = ~((np.abs(a - key).sum(axis=2) < 90) | ((g - np.maximum(r, b)) > 46))
    h, w = fg.shape
    lab = np.zeros((h, w), np.int32)
    best, bn, n = 0, 0, 0
    ys, xs = np.nonzero(fg)
    for y0, x0 in zip(ys[::7], xs[::7]):
        if lab[y0, x0]:
            continue
        n += 1
        q, c = collections.deque([(y0, x0)]), 0
        lab[y0, x0] = n
        while q:
            y, x = q.popleft()
            c += 1
            for yy, xx in ((y + 1, x), (y - 1, x), (y, x + 1), (y, x - 1)):
                if 0 <= yy < h and 0 <= xx < w and fg[yy, xx] and not lab[yy, xx]:
                    lab[yy, xx] = n
                    q.append((yy, xx))
        if c > bn:
            best, bn = n, c
    m = lab == best
    ys, xs = np.nonzero(m)
    y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1
    a = a[y0:y1, x0:x1].astype(np.float64)
    m = m[y0:y1, x0:x1].astype(np.float64)
    a[..., 1] = np.minimum(a[..., 1], np.maximum(a[..., 0], a[..., 2]) + 26)      # ふちに残る緑のにじみをとる
    return a, m


def small(path, width, colors):
    a, m = cut(path)
    h, w = m.shape
    H = max(1, round(width * h / w))
    pm = Image.fromarray((m * 255).astype(np.uint8)).resize((width, H), Image.BOX)
    al = np.asarray(pm).astype(np.float64) / 255
    ch = [np.asarray(Image.fromarray((a[..., i] * m).astype(np.float32), 'F').resize((width, H), Image.BOX)) / np.maximum(al, 1e-3) for i in range(3)]
    rgb = np.clip(np.stack(ch, axis=2), 0, 255)
    rgb = 255 * np.power(rgb / 255, 0.86)      # 少し明るく（小さいと、こい紺が黒くつぶれる）
    on = al >= 0.5
    rgb[~on] = 0
    im = Image.fromarray(rgb.astype(np.uint8), 'RGB').quantize(colors, method=Image.MEDIANCUT, dither=Image.NONE)
    out = np.dstack([np.asarray(im.convert('RGB')), np.where(on, 255, 0).astype(np.uint8)])
    q = Image.fromarray(out, 'RGBA')
    b = io.BytesIO()
    q.save(b, 'PNG', optimize=True)
    return q, b.getvalue()


def main():
    if len(sys.argv) < 3:
        sys.exit(__doc__ + '\n' + SHOTS)
    parts = []
    for name, path, width, colors in (('harbor', sys.argv[1], 136, 40), ('fly', sys.argv[2], 168, 48)):
        im, png = small(path, width, colors)
        parts.append("  %s: { w: %d, h: %d, img: 'data:image/png;base64,%s' }" % (name, im.size[0], im.size[1], base64.b64encode(png).decode('ascii')))
        print(name, im.size, len(png), 'bytes')
        if len(sys.argv) > 3:
            im.resize((im.size[0] * 5, im.size[1] * 5), Image.NEAREST).save(os.path.join(sys.argv[3], name + '_x5.png'))
    with open(OUT, 'w', encoding='utf-8', newline='\n') as f:
        f.write('// 星砂号（第5章 第6話の宇宙船）の小さな絵。tools/make_moon_ship.py が、3D モデル（stages/moon/moon_ship.js）を写して作る。手で直さない\nwindow.REBELL_HOSHIZUNA = {\n' + ',\n'.join(parts) + '\n};\n')
    print('wrote', OUT, os.path.getsize(OUT), 'bytes')


if __name__ == '__main__':
    main()

# -*- coding: utf-8 -*-
"""大倉 咲の立ち姿・歩きを、ユーザーが用意したスプライトシート（art/source/saki-sprites-motion.png、2896x2172）から切り出す（2026-11-29 から）。
切り方は mako_sheet.py と同じ（背景の紺とちがう点を拾い、いちばん大きなかたまりだけ残す。外側に 1 点の濃い紺のふち）。
大きさ: 待機の背丈を 62 点にそろえる（ゲームでは 0.5 倍で描くので、背丈 約 31 ドット。紅・蒼より少し小さい。2026-12 の要望どおり）。
箱はシートを 2000x1500 に縮めて見たときの位置。
"""
import os
import numpy as np
from PIL import Image
import mako_sheet as MS

HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))      # rebell_src（このスクリプトは rebell_src/tools にある）
SHEET = os.path.join(os.path.dirname(HERE), 'art', 'source', 'saki-sprites-motion.png')      # もとの名前は IMG_0660.PNG
TARGET_H = 62
BOXES = {
    'idle': [(85, 65, 215, 285), (275, 65, 405, 285), (460, 65, 595, 285), (650, 65, 780, 285)],
    'walk': [(965, 70, 1095, 280), (1135, 70, 1260, 280), (1300, 70, 1425, 280), (1470, 70, 1595, 280), (1635, 70, 1765, 280), (1805, 70, 1930, 280)],
}


def cut(a, box):
    x0, y0, x1, y1 = [int(round(v * MS.S)) for v in box]
    c = a[y0:y1, x0:x1].astype(int)
    m = MS.largest(np.abs(c - np.array([0, 5, 25])).sum(axis=2) > 22)
    ys, xs = np.where(m); t, b, l, r = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1
    rgba = np.zeros((b - t, r - l, 4), np.uint8)
    rgba[..., :3] = np.clip(c[t:b, l:r], 0, 255); rgba[..., 3] = np.where(m[t:b, l:r], 255, 0)
    return rgba


def build():
    a = np.asarray(Image.open(SHEET).convert('RGB'))
    raw = {k: [cut(a, bx) for bx in v] for k, v in BOXES.items()}
    k = TARGET_H / np.median([f.shape[0] for f in raw['idle']])
    frames = {}
    for name, fs in raw.items():
        got = []
        for f in fs:
            w, h = max(1, round(f.shape[1] * k)), max(1, round(f.shape[0] * k))
            rgb = Image.fromarray(f[..., :3]).resize((w, h), Image.LANCZOS)
            al = Image.fromarray(f[..., 3]).resize((w, h), Image.BOX)
            img = np.dstack([np.asarray(rgb), np.where(np.asarray(al) >= 110, 255, 0).astype(np.uint8)])
            ys, xs = np.where(img[..., 3] > 0); img = img[ys.min():ys.max() + 1, xs.min():xs.max() + 1]
            al2 = np.pad(img[..., 3] > 0, 1); edge = np.zeros_like(al2)
            for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)): edge |= np.roll(np.roll(al2, dy, 0), dx, 1)
            edge = edge & ~al2
            out = np.zeros(al2.shape + (4,), np.uint8); out[1:-1, 1:-1] = img
            out[edge, :3] = (22, 13, 42); out[edge, 3] = 255
            op = out[..., 3] > 0; H = op.shape[0]; cols = np.where(op[H // 3: H * 2 // 3])[1]
            got.append({'img': out, 'ox': int(round(cols.mean())), 'oy': H - 1})
        frames[name] = got
    return frames


if __name__ == '__main__':
    import sys
    fr = build(); Z = 4; cw = 50 * Z
    sh = Image.new('RGBA', (cw * 6, 2 * (70 * Z + 10)), (70, 60, 110, 255))
    for r, (k, fs) in enumerate(fr.items()):
        for i, f in enumerate(fs):
            im = Image.fromarray(f['img']).resize((f['img'].shape[1] * Z, f['img'].shape[0] * Z), Image.NEAREST)
            sh.alpha_composite(im, (i * cw + 10, r * (70 * Z + 10) + 70 * Z - im.height))
    sh.save(sys.argv[1]); print({k: [f['img'].shape[:2] for f in v] for k, v in fr.items()})

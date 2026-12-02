# -*- coding: utf-8 -*-
"""梨之迫 ほのか（なしのさこ ほのか。第3章の案内役）の立ち姿・動きを、ユーザーが用意したドット絵のシートから切り出す（2026-12-02）。
シート: art/source/honoka-sprites.png（1448x1086。紺の背景に、パネルごとに動きがならぶ。もとの名前は 17D51CBE-….png）
  切り出し: 箱の中で背景（紺）とちがう点を拾い、ネオンの桃色（パネルの枠・「!!」などの記号）をのぞいて、いちばん大きなかたまり（本人）だけを残す。
  大きさ: 待機の背丈を 62 点にそろえる（大倉 咲と同じ。ゲームでは 0.5 倍で描く）。
箱はシートの実寸の位置。
"""
import os
import numpy as np
from PIL import Image
import mako_sheet as MS

HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))      # rebell_src（このスクリプトは rebell_src/tools にある）
SHEET = os.path.join(os.path.dirname(HERE), 'art', 'source', 'honoka-sprites.png')
TARGET_H = 62
BOXES = {
    'idle': [(45, 45, 105, 148), (134, 45, 194, 148), (220, 45, 281, 148), (306, 45, 367, 148)],
    'walk': [(443, 45, 505, 150), (512, 45, 573, 150), (579, 45, 640, 150), (645, 45, 709, 150), (712, 45, 771, 150), (776, 45, 837, 150)],
    'wave': [(1000, 196, 1080, 292), (1110, 196, 1186, 292), (1192, 196, 1277, 292), (1322, 196, 1383, 292)],
    'point': [(45, 376, 104, 452), (108, 376, 216, 452), (218, 376, 288, 452)],      # 道案内（右を指す）
    'bow': [(540, 196, 643, 292), (661, 196, 722, 292), (744, 196, 812, 292), (844, 196, 904, 292)],
}


def fg_mask(c):
    r, g, b = c[..., 0], c[..., 1], c[..., 2]
    fg = np.abs(c - np.array([1, 3, 27])).sum(axis=2) > 40
    neon = (r > 150) & (b > 130) & (g < 150) & (b > g + 40)      # パネルの枠と記号の桃色（本人のリボンは赤で、青が弱い）
    return fg & ~neon


def cut(a, box):
    x0, y0, x1, y1 = box
    c = a[y0:y1, x0:x1].astype(int)
    m = MS.largest(fg_mask(c))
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
            op = out[..., 3] > 0; H = op.shape[0]
            cols = np.where(op[H * 2 // 3:])[1]      # 足もとの中ほどを基準に（指さし・手を振る腕で左右にずれないように）
            got.append({'img': out, 'ox': int(round(cols.mean())), 'oy': H - 1})
        frames[name] = got
    return frames


if __name__ == '__main__':
    import sys
    fr = build(); Z = 4; cw = 60 * Z
    sh = Image.new('RGBA', (cw * 6, len(fr) * (70 * Z + 10)), (70, 60, 110, 255))
    for r, (k, fs) in enumerate(fr.items()):
        for i, f in enumerate(fs):
            im = Image.fromarray(f['img']).resize((f['img'].shape[1] * Z, f['img'].shape[0] * Z), Image.NEAREST)
            sh.alpha_composite(im, (i * cw + 10, r * (70 * Z + 10) + 70 * Z - im.height))
    sh.save(sys.argv[1]); print({k: [f['img'].shape[:2] for f in v] for k, v in fr.items()})

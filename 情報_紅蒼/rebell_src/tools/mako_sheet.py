# -*- coding: utf-8 -*-
"""大森 茉子の立ち姿・動きを、ユーザーが用意したスプライトシートから切り出す（2026-11-29 から）。
シート: art/source/omori-sprites-motion.png（2896x2172。紺の背景に、パネルごとに動きがならぶ）。
  切り出し: 箱の中で背景（紺）とちがう点を拾い、緑の光（回復の輪など）をのぞいて、いちばん大きなかたまり（本人）だけを残す。
  大きさ: 待機のコマの背丈を 68 点にそろえて縮める（紅・蒼のシートと同じ。ゲームでは 0.5 倍で描くので、背丈 約 34 ドット）。
箱はシートを 2000x1500 に縮めて見たときの位置（S をかけて、もとの大きさへ）。
"""
import os
import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))      # rebell_src（このスクリプトは rebell_src/tools にある）
SHEET = os.path.join(os.path.dirname(HERE), 'art', 'source', 'omori-sprites-motion.png')      # もとの名前は IMG_0658.PNG
S = 2896 / 2000.0
TARGET_H = 68
BOXES = {
    'idle': [(80, 60, 190, 215), (200, 60, 310, 215), (325, 60, 440, 215), (445, 60, 560, 215)],
    'stance': [(690, 60, 800, 215), (830, 60, 962, 215), (1005, 60, 1120, 215)],
    'walk': [(1235, 60, 1345, 215), (1355, 60, 1470, 215), (1475, 60, 1590, 215), (1600, 60, 1715, 215), (1720, 60, 1835, 215), (1840, 60, 1960, 215)],
    'run': [(55, 275, 170, 415), (175, 275, 290, 415), (295, 275, 410, 415), (415, 275, 535, 415), (540, 275, 655, 415)],
    'jump': [(1365, 300, 1460, 415), (1465, 300, 1560, 415), (1565, 270, 1665, 415), (1670, 265, 1760, 415), (1770, 290, 1860, 415)],
    'shot': [(630, 480, 740, 615), (770, 480, 880, 615), (770, 480, 880, 615)],      # 3 コマ目は、光の玉がくっつくので 2 コマ目をくり返す
    'cast': [(650, 690, 760, 830), (1375, 890, 1480, 1025)],
    'heal': [(170, 690, 290, 830), (320, 690, 440, 830)],
    'cheer': [(1490, 890, 1600, 1025)],
    'victory': [(1060, 1300, 1170, 1475)],
}
OWN_BOTTOM = {'jump'}


def fg_mask(c):
    r, g, b = c[..., 0], c[..., 1], c[..., 2]
    bg = np.array([0, 3, 26])
    d = np.abs(c - bg).sum(axis=2)
    fg = d > 22      # 背景のむらは 11 まで。ブレザーのいちばん暗い所でも 60 くらい
    green = (g - r > 15) & (g > b - 10) & (g > 50)       # 回復の緑の光（本人の色は、どれも赤か青が緑より強い）
    teal = (g > r + 10) & (b > r + 10) & (r < 70)         # 光のふちの、暗い青緑
    fg &= ~green & ~teal
    return fg


def largest(mask):
    h, w = mask.shape; lab = np.zeros((h, w), np.int32); n = 0; sizes = [0]
    for y in range(h):
        for x in range(w):
            if not mask[y, x] or lab[y, x]: continue
            n += 1; sizes.append(0); st = [(y, x)]; lab[y, x] = n
            while st:
                yy, xx = st.pop(); sizes[n] += 1
                for dy in (-1, 0, 1):
                    for dx in (-1, 0, 1):
                        Y, X = yy + dy, xx + dx
                        if 0 <= Y < h and 0 <= X < w and mask[Y, X] and not lab[Y, X]: lab[Y, X] = n; st.append((Y, X))
    if n == 0: return mask
    k = int(np.argmax(sizes)); return lab == k


def cut(a, box):
    x0, y0, x1, y1 = [int(round(v * S)) for v in box]
    c = a[y0:y1, x0:x1].astype(int)
    m = largest(fg_mask(c))
    # かたまりの中の小さな穴（目の光など、背景に近い色の点）もうめる
    ys, xs = np.where(m)
    t, b, l, r = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1
    sub = m[t:b, l:r]
    filled = sub.copy()
    for yy in range(sub.shape[0]):
        row = np.where(sub[yy])[0]
        if len(row): filled[yy, row.min():row.max() + 1] |= np.abs(c[t + yy, l + row.min():l + row.max() + 1] - np.array([0, 3, 26])).sum(axis=1) > 25
    rgba = np.zeros((b - t, r - l, 4), np.uint8)
    rgba[..., :3] = np.clip(c[t:b, l:r], 0, 255); rgba[..., 3] = np.where(filled, 255, 0)
    return rgba


def build():
    a = np.asarray(Image.open(SHEET).convert('RGB'))
    raw = {k: [cut(a, bx) for bx in v] for k, v in BOXES.items()}
    k = TARGET_H / np.median([f.shape[0] for f in raw['idle']])
    frames = {}
    for name, fs in raw.items():
        got = []
        for f in fs:
            im = Image.fromarray(f, 'RGBA'); w, h = max(1, round(im.width * k)), max(1, round(im.height * k))
            # 色と形を分けて縮める（ふちの色が背景の紺ににじまないように）
            rgb = Image.fromarray(f[..., :3]).resize((w, h), Image.LANCZOS)
            al = Image.fromarray(f[..., 3]).resize((w, h), Image.BOX)
            img = np.dstack([np.asarray(rgb), np.where(np.asarray(al) >= 110, 255, 0).astype(np.uint8)])
            ys = np.where(img[..., 3] > 0)[0]; xs = np.where(img[..., 3] > 0)[1]
            img = img[ys.min():ys.max() + 1, xs.min():xs.max() + 1]
            # 外側に 1 点の濃い紺のふち（紅・蒼と同じ）
            al2 = np.pad(img[..., 3] > 0, 1); edge = np.zeros_like(al2)
            for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)): edge |= np.roll(np.roll(al2, dy, 0), dx, 1)
            edge = edge & ~al2
            out = np.zeros(al2.shape + (4,), np.uint8); out[1:-1, 1:-1] = img
            out[edge, :3] = (22, 13, 42); out[edge, 3] = 255
            # 腰のまん中（上半分の点の重心）と、足もと
            op = out[..., 3] > 0; H = op.shape[0]
            cols = np.where(op[H // 3: H * 2 // 3])[1]
            got.append({'img': out, 'ox': int(round(cols.mean())), 'oy': H - 1})
        frames[name] = got
    return frames


if __name__ == '__main__':
    import sys
    fr = build(); out = sys.argv[1]
    Z = 4; cw = 60 * Z; rows = len(fr)
    sh = Image.new('RGBA', (cw * 6, rows * (80 * Z + 10)), (70, 60, 110, 255))
    for r, (k, fs) in enumerate(fr.items()):
        for i, f in enumerate(fs):
            im = Image.fromarray(f['img']).resize((f['img'].shape[1] * Z, f['img'].shape[0] * Z), Image.NEAREST)
            sh.alpha_composite(im, (i * cw + 10, r * (80 * Z + 10) + 80 * Z - im.height))
    sh.save(out); print(out, {k: [f['img'].shape[:2] for f in v] for k, v in fr.items()})

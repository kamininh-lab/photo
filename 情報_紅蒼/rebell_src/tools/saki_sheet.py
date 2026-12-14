# -*- coding: utf-8 -*-
"""大倉 咲の立ち姿・歩きを、ユーザーが用意したスプライトシート（art/source/saki-sprites-motion.png、2896x2172）から切り出す（2026-11-29 から）。
切り方は mako_sheet.py と同じ（背景の紺とちがう点を拾い、いちばん大きなかたまりだけ残す。外側に 1 点の濃い紺のふち）。
大きさ: 待機の背丈を 62 点にそろえる（ゲームでは 0.5 倍で描くので、背丈 約 31 ドット。紅・蒼より少し小さい。2026-12 の要望どおり）。
箱はシートを 2000x1500 に縮めて見たときの位置。

2026-12-15: ユーザーが描き直した 96 コマのシート（art/source/仲間/大倉咲_ドット絵と動作プレビュー/大倉咲_96コマ_ゲーム用.png。
1 マス 128x96・8 列 12 段、24 の動き × 4 コマ、足もとの基準点はマスの (64, 87)）から取る（build）。組は前と同じ idle・walk。
背丈 74 を前の絵の背丈（約 63）にそろえて K 倍に縮める（ゲームで描く倍率は前のまま）。前のシートからの切り出しは build_old に残した。
"""
import os
import numpy as np
from PIL import Image
import mako_sheet as MS

HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))      # rebell_src（このスクリプトは rebell_src/tools にある）
SHEET = os.path.join(os.path.dirname(HERE), 'art', 'source', '仲間', 'saki-sprites-motion.png')      # もとの名前は IMG_0660.PNG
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


# ---- 2026-12-15: 描き直した 96 コマのシート ----
NEW_SHEET = os.path.join(os.path.dirname(HERE), 'art', 'source', '仲間', '大倉咲_ドット絵と動作プレビュー', '大倉咲_96コマ_ゲーム用.png')
CW, CH, FOOT_X, FOOT_Y = 128, 96, 64, 87
K = 0.85      # 背丈 74 → 63（前の絵と同じ）
# シートの動き: 0-3 待機 / 4-7 支援の構え / 8-11 歩行 / 12-15 疾走 / 16-23 ジャンプ / 24-27 ダッシュ / 28-31 浮遊 / 32-35 挨拶 / 36-39 驚き /
#   40-43 困惑 / 44-47 応援 / 48-51 双眼鏡 / 52-55 スキャン / 56-59 ペンギン / 60-63 トカゲ / 64-67 被弾 / 68-71 ひざまずく / 72-75 復帰 /
#   76-79 安堵 / 80-83 魚群 / 84-87 クラゲ / 88-91 ウミガメの盾 / 92-95 イルカ
CELLS = {'idle': [0, 1, 2, 3], 'walk': [8, 9, 10, 11]}


def build():
    import make_midboss as MB, sprite_tools as T
    a = np.array(Image.open(NEW_SHEET).convert('RGBA'))
    frames = {}
    for name, ns in CELLS.items():
        got = []
        for n in ns:
            cell = a[(n // 8) * CH:(n // 8 + 1) * CH, (n % 8) * CW:(n % 8 + 1) * CW].copy()
            cell[cell[..., 3] < 40] = 0
            sm = MB.shrink(cell, K); kx, ky = sm.shape[1] / float(CW), sm.shape[0] / float(CH)
            img, (dx, dy) = T.trim(sm)
            got.append({'img': img, 'ox': int(round(FOOT_X * kx)) - dx, 'oy': int(round((FOOT_Y + 1) * ky)) - dy, 'off': 0})
        frames[name] = got
    return frames


def build_old():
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

# -*- coding: utf-8 -*-
"""「月詠 ルイ」（つくよみ ルイ。青月の使徒）の、立ち姿と会話の絵を切り出して js/09_rui_art.js を作る（2026-12-04）。
使い方:  python rebell_src/tools/make_rui.py [確認用の一覧画像を出すフォルダ]

  立ち姿・動き … art/source/4CB86C9A-9FA2-4007-9E5E-A250299C1283.png（1448x1086、背景は透明。4 列 x 3 段の 12 コマ）
      idle 立ち（目を開ける / 閉じる）/ walk 歩き 3 コマ / calm 髪をなびかせて立つ / crescent 三日月をかざす / full 満月をかざす /
      surprise 驚き / kneel ひざをつく / think 考える / smile 花びらの中でほほえむ
      背丈を 62 点にそろえる（梨之迫 ほのかと同じ。ゲームでは 0.5 倍で描く）。月や花びらの光のにじみ（半透明）は切り落とす（ゲームの中で光を足す）。
  会話の絵（450x306）… art/source/B01E2F11-D38D-48F2-8C5A-CA8FAE5F282D.png（1448x1086、背景は透明。4 列 x 2 段の 8 つの顔）
      normal 通常 / smile 微笑み / serious 真剣 / surprise 驚き / sad 哀しみ / think 思惟 / warn 警告 / gentle 優しい笑顔
      透明の背景には、青い月の夜の色を敷く（このスクリプトが描く）。
"""
import os, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
import make_sprites as MSP
import make_midboss as MB
import mako_sheet as MS

HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))      # rebell_src
SRC = os.path.join(os.path.dirname(HERE), 'art', 'source')
SHEET = os.path.join(SRC, '4CB86C9A-9FA2-4007-9E5E-A250299C1283.png')
FACES = os.path.join(SRC, 'B01E2F11-D38D-48F2-8C5A-CA8FAE5F282D.png')
TARGET_H = 62
PIC_SIZE = (450, 306)
# シートの実寸の箱（左, 上, 右, 下）。少し広めに取り、中身に合わせて詰める
ROWS = [(8, 352), (360, 704), (712, 1078)]
BOXES = {
    'idle': [(100, 0, 300), (440, 0, 630)],
    'walk': [(780, 0, 1000), (1110, 0, 1340), (70, 1, 285)],
    'calm': [(415, 1, 625)],
    'crescent': [(735, 1, 1050)],
    'full': [(1085, 1, 1440)],
    'surprise': [(60, 2, 300)],
    'kneel': [(400, 2, 630)],
    'think': [(780, 2, 970)],
    'smile': [(1080, 2, 1400)],
}
FACE_NAMES = [['normal', 'smile', 'serious', 'surprise'], ['sad', 'think', 'warn', 'gentle']]
FACE_X = [(9, 359), (368, 719), (729, 1081), (1090, 1440)]
FACE_Y = [(13, 538), (549, 1077)]


def cut(a, x0, r, x1):
    y0, y1 = ROWS[r]
    c = a[y0:y1, x0:x1]
    m = c[..., 3] > 200
    ys, xs = np.where(m); t, b, l, rr = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1
    rgba = np.zeros((b - t, rr - l, 4), np.uint8)
    rgba[..., :3] = c[t:b, l:rr, :3]; rgba[..., 3] = np.where(m[t:b, l:rr], 255, 0)
    body = MS.largest(m)[t:b, l:rr]      # 本人（いちばん大きなかたまり）。足もとの基準は、月や花びらを入れずに決める
    return rgba, body


def build():
    a = np.asarray(Image.open(SHEET).convert('RGBA'))
    raw = {k: [cut(a, *bx) for bx in v] for k, v in BOXES.items()}
    bodies = [np.where(b)[0] for _, b in raw['idle']]
    k = TARGET_H / np.median([ys.max() - ys.min() + 1 for ys in bodies])
    frames = {}
    for name, fs in raw.items():
        got = []
        for f, body in fs:
            w, h = max(1, round(f.shape[1] * k)), max(1, round(f.shape[0] * k))
            rgb = Image.fromarray(f[..., :3]).resize((w, h), Image.LANCZOS)
            al = Image.fromarray(f[..., 3]).resize((w, h), Image.BOX)
            bd = np.asarray(Image.fromarray((body * 255).astype(np.uint8)).resize((w, h), Image.BOX)) >= 110
            img = np.dstack([np.asarray(rgb), np.where(np.asarray(al) >= 110, 255, 0).astype(np.uint8)])
            al2 = np.pad(img[..., 3] > 0, 1); edge = np.zeros_like(al2)
            for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)): edge |= np.roll(np.roll(al2, dy, 0), dx, 1)
            edge = edge & ~al2
            out = np.zeros(al2.shape + (4,), np.uint8); out[1:-1, 1:-1] = img
            out[edge, :3] = (14, 10, 40); out[edge, 3] = 255
            bys, bxs = np.where(bd)
            foot = bys.max()      # 本人の足の下の端
            cols = bxs[bys >= foot - (foot - bys.min()) // 6]      # 足もとの中ほど
            got.append({'img': out, 'ox': int(round(cols.mean())) + 1, 'oy': int(foot) + 2})
        frames[name] = got
    return frames


def backdrop(seed):
    """顔のうしろに敷く、青い月の夜"""
    w, h = PIC_SIZE
    rs = np.random.RandomState(seed)
    yy = np.linspace(0, 1, h)[:, None]; xx = np.linspace(0, 1, w)[None, :]
    top, bot = np.array([10, 12, 46.0]), np.array([26, 48, 122.0])
    g = top[None, None, :] * (1 - yy[..., None]) + bot[None, None, :] * yy[..., None]
    g = np.repeat(g, w, axis=1)
    d = np.hypot((xx - 0.86) * w, (yy - 0.2) * h)      # 右上の青い月
    glow = np.clip(1 - d / 190.0, 0, 1) ** 2
    g += glow[..., None] * np.array([60, 110, 170.0])
    im = Image.fromarray(np.clip(g, 0, 255).astype(np.uint8))
    dr = ImageDraw.Draw(im)
    dr.ellipse((w * 0.86 - 58, h * 0.2 - 58, w * 0.86 + 58, h * 0.2 + 58), fill=(150, 205, 255))
    for cx, cy, r in ((-18, -12, 13), (16, 10, 9), (-6, 24, 7), (24, -22, 6)):
        dr.ellipse((w * 0.86 + cx - r, h * 0.2 + cy - r, w * 0.86 + cx + r, h * 0.2 + cy + r), fill=(120, 180, 240))
    im = im.filter(ImageFilter.GaussianBlur(1.2))
    dr = ImageDraw.Draw(im)
    for _ in range(46):
        x, y = rs.randint(0, w), rs.randint(0, h); v = rs.randint(150, 255)
        dr.point((x, y), fill=(v, v, 255))
        if rs.rand() < 0.2: dr.point((x + 1, y), fill=(v, v, 255)); dr.point((x, y + 1), fill=(v, v, 255))
    return im


def faces():
    a = Image.open(FACES).convert('RGBA')
    al = np.asarray(a)[..., 3]
    al = np.where(al > 200, 255, np.where(al < 20, 0, al)).astype(np.uint8)
    a.putalpha(Image.fromarray(al))
    pics = {}
    for r, names in enumerate(FACE_NAMES):
        for c, nm in enumerate(names):
            x0, x1 = FACE_X[c]; y0, y1 = FACE_Y[r]
            ch = 300; cw = int(round(ch * PIC_SIZE[0] / PIC_SIZE[1])); pad = (cw - (x1 - x0)) // 2      # 頭のてっぺんから襟もとまで。左右は夜の色を見せる
            top = y0 + 34
            cell = Image.new('RGBA', (cw, ch), (0, 0, 0, 0)); cell.alpha_composite(a.crop((x0, top, x1, top + ch)), (pad, 0))
            cell = cell.resize(PIC_SIZE, Image.LANCZOS)
            bg = backdrop(7 + r * 4 + c).convert('RGBA')
            bg.alpha_composite(cell)
            pics[nm] = bg.convert('RGB')
    return pics


def main():
    dbg = sys.argv[1] if len(sys.argv) > 1 else None
    frames = build()
    atlas = MSP.pack(frames, 256)
    table = ', '.join('%s: [%s]' % (k, ', '.join('[%d,%d,%d,%d,%d,%d]' % (f['x'], f['y'], f['img'].shape[1], f['img'].shape[0], f['ox'], f['oy']) for f in fs)) for k, fs in frames.items())
    uri, size, kind = MSP.encode(atlas, 96, True)
    pics = faces()
    pl = ',\n    '.join('%s: "%s"' % (k, MB.data_uri(v, 'WEBP', quality=84, method=6)[0]) for k, v in pics.items())
    path = os.path.join(HERE, 'js', '09_rui_art.js')
    with open(path, 'w', encoding='utf-8', newline='\n') as f:
        f.write('// make_rui.py が生成したファイル（手で編集しない）。「月詠 ルイ」（青月の使徒）の立ち姿と、会話のカットインの絵\n'
                '// 1 コマ = [x, y, 幅, 高さ, 基準点 x, 基準点 y]\n'
                'window.REBELL_RUI = {\n  img: "%s",\n  frames: { %s },\n  pics: {\n    %s\n  }\n};\n' % (uri, table, pl))
    print('atlas', atlas.size, kind, '->', path, os.path.getsize(path) // 1024, 'KB')
    print({k: [(f['img'].shape[1], f['img'].shape[0], f['ox'], f['oy']) for f in v] for k, v in frames.items()})
    if dbg:
        MB.contact(frames, os.path.join(dbg, 'contact_rui.png'))
        sh = Image.new('RGB', (450 * 4, 306 * 2))
        for i, k in enumerate(pics):
            sh.paste(pics[k], ((i % 4) * 450, (i // 4) * 306))
        sh.save(os.path.join(dbg, 'rui_pics.png'))


if __name__ == '__main__':
    main()

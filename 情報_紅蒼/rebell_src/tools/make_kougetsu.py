# -*- coding: utf-8 -*-
"""紅い月の神「紅月（こうげつ）」= 帝王の若い姿の、立ち姿と会話の絵を切り出して js/09_kougetsu_art.js を作る（2026-12-13）。
使い方:  python rebell_src/tools/make_kougetsu.py [確認用の一覧画像を出すフォルダ]

  第4章の外伝「月が分かたれた夜」（86_twin.js）で使う。ユーザーの答え（2026-12-13）:「若い姿のシート・公開してよい」。
  もとの絵 … art/source/帝国/E830F4B5-3FAB-40EE-9628-DCF02EAB5D42.png（1536x1024。設定シート「玉龍帝国 総督　紅月の帝王」の若い顔の版）
  立ち姿 … シートの左の大きなドット絵（白いふちの内がわ）。背丈を 66 点にそろえる（ルイは 62。ゲームでは 0.5 倍で描く）。
      idle 1 コマ / walk 2 コマ（足もとを左右たがいちがいに 2 点ずつ上げて作る。シートの小さな歩きのコマは、拡大すると荒いので使わない）
  会話の絵（450x306）… 顔グラフィックの 12 マス:
      normal 通常（威厳）/ smile 微笑（余裕）/ scorn 嘲り / anger 怒り / think 思案 / cold 冷徹 /
      surprise 驚き / pain 苦渋（葛藤）/ sad 哀しみ（過去）/ elate 高揚 / pleased 満足 / resolve 決意
      マスは縦長に近いので、左右に紅い月の夜の色を敷いて、ふちをぼかしてなじませる。
"""
import os, sys, glob
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
import make_sprites as MSP
import make_midboss as MB
import mako_sheet as MS

HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))      # rebell_src
SRC = os.path.join(os.path.dirname(HERE), 'art', 'source')
NAME = 'E830F4B5-3FAB-40EE-9628-DCF02EAB5D42.png'
TARGET_H = 66
PIC_SIZE = (450, 306)
BIG = (636, 444, 794, 644)      # 大きなドット絵のまわり（白いふちごと）
FACE_NAMES = [['normal', 'smile', 'scorn', 'anger', 'think', 'cold'], ['surprise', 'pain', 'sad', 'elate', 'pleased', 'resolve']]
FACE_X = [(652, 784), (797, 931), (943, 1077), (1089, 1223), (1236, 1371), (1383, 1516)]
FACE_Y = [(94, 212), (249, 367)]


def sheet():
    p = glob.glob(os.path.join(SRC, '**', NAME), recursive=True)
    return Image.open(p[0]).convert('RGB')


def body(im):
    """白いふちの内がわ（本人）だけを取り出す"""
    c = np.asarray(im.crop(BIG)).astype(int)
    white = c.min(2) > 190
    wall = np.asarray(Image.fromarray((white * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(3))) > 0
    h, w = wall.shape
    out = np.zeros_like(wall); stack = [(0, 0), (0, w - 1), (h - 1, 0), (h - 1, w - 1)]
    while stack:
        y, x = stack.pop()
        if y < 0 or x < 0 or y >= h or x >= w or out[y, x] or wall[y, x]: continue
        out[y, x] = True; stack += [(y + 1, x), (y - 1, x), (y, x + 1), (y, x - 1)]
    inside = MS.largest(~out & ~wall)
    inside = np.asarray(Image.fromarray((inside * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(3))) > 0      # ふちで削ったぶんを 1 点もどす
    inside &= ~(c.min(2) > 225)
    for _ in range(3):      # ふちに残る、白っぽい灰色のにじみを外がわから削る
        p = np.pad(inside, 1); rim = inside & ~(p[2:, 1:-1] & p[:-2, 1:-1] & p[1:-1, 2:] & p[1:-1, :-2])
        inside &= ~(rim & (c.min(2) > 120) & (c.max(2) - c.min(2) < 60))
    ys, xs = np.where(inside); t, b, l, r = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1
    rgba = np.zeros((b - t, r - l, 4), np.uint8); rgba[..., :3] = c[t:b, l:r]; rgba[..., 3] = np.where(inside[t:b, l:r], 255, 0)
    return rgba


def frame(rgba, k, step=0):
    w, h = max(1, round(rgba.shape[1] * k)), max(1, round(rgba.shape[0] * k))
    rgb = Image.fromarray(rgba[..., :3]).resize((w, h), Image.LANCZOS)
    al = Image.fromarray(rgba[..., 3]).resize((w, h), Image.BOX)
    img = np.dstack([np.asarray(rgb), np.where(np.asarray(al) >= 120, 255, 0).astype(np.uint8)])
    if step:      # 歩き: 足もと（下の 2 割）の左半分か右半分を、2 点上げる
        y0 = int(h * 0.8); half = slice(0, w // 2) if step == 1 else slice(w // 2, w)
        part = img[y0:, half].copy(); img[y0:, half] = 0; img[y0 - 2:h - 2, half] = np.where(part[..., 3:4] > 0, part, img[y0 - 2:h - 2, half])
    al2 = np.pad(img[..., 3] > 0, 1); edge = np.zeros_like(al2)
    for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)): edge |= np.roll(np.roll(al2, dy, 0), dx, 1)
    edge = edge & ~al2
    out = np.zeros(al2.shape + (4,), np.uint8); out[1:-1, 1:-1] = img
    out[edge, :3] = (22, 6, 20); out[edge, 3] = 255
    ys, xs = np.where(out[..., 3] > 0)
    return {'img': out, 'ox': int(round((xs.min() + xs.max()) / 2)), 'oy': int(ys.max()) if not step else int(h + 1)}


def backdrop():
    """顔のうしろに敷く、紅い月の夜"""
    w, h = PIC_SIZE
    yy = np.linspace(0, 1, h)[:, None]; xx = np.linspace(0, 1, w)[None, :]
    top, bot = np.array([22, 6, 20.0]), np.array([64, 12, 34.0])
    g = np.repeat(top[None, None, :] * (1 - yy[..., None]) + bot[None, None, :] * yy[..., None], w, axis=1)
    d = np.hypot((xx - 0.9) * w, (yy - 0.16) * h)
    g += (np.clip(1 - d / 170.0, 0, 1) ** 2)[..., None] * np.array([150, 30, 50.0])
    im = Image.fromarray(np.clip(g, 0, 255).astype(np.uint8)); dr = ImageDraw.Draw(im)
    dr.ellipse((w * 0.9 - 40, h * 0.16 - 40, w * 0.9 + 40, h * 0.16 + 40), fill=(214, 60, 84))
    return im.filter(ImageFilter.GaussianBlur(1.4))


def faces(im):
    pics = {}
    for r, names in enumerate(FACE_NAMES):
        for c, nm in enumerate(names):
            x0, x1 = FACE_X[c]; y0, y1 = FACE_Y[r]
            cell = im.crop((x0, y0, x1, y1)); cw = round(cell.width * PIC_SIZE[1] / cell.height)
            cell = cell.resize((cw, PIC_SIZE[1]), Image.LANCZOS).filter(ImageFilter.UnsharpMask(1.2, 60, 2))
            m = np.ones((PIC_SIZE[1], cw), np.float32); f = 34
            ramp = np.linspace(0, 1, f) ** 1.5; m[:, :f] *= ramp[None, :]; m[:, -f:] *= ramp[::-1][None, :]
            bg = backdrop(); bg.paste(cell, ((PIC_SIZE[0] - cw) // 2, 0), Image.fromarray((m * 255).astype(np.uint8)))
            pics[nm] = bg
    return pics


def main():
    dbg = sys.argv[1] if len(sys.argv) > 1 else None
    im = sheet(); rgba = body(im); k = TARGET_H / rgba.shape[0]
    frames = {'idle': [frame(rgba, k)], 'walk': [frame(rgba, k, 1), frame(rgba, k, 2)]}
    frames['walk'][0]['oy'] = frames['walk'][1]['oy'] = frames['idle'][0]['oy']
    atlas = MSP.pack(frames, 256)
    table = ', '.join('%s: [%s]' % (n, ', '.join('[%d,%d,%d,%d,%d,%d]' % (f['x'], f['y'], f['img'].shape[1], f['img'].shape[0], f['ox'], f['oy']) for f in fs)) for n, fs in frames.items())
    uri, size, kind = MSP.encode(atlas, 96, True)
    pics = faces(im)
    pl = ',\n    '.join('%s: "%s"' % (n, MB.data_uri(v, 'WEBP', quality=84, method=6)[0]) for n, v in pics.items())
    path = os.path.join(HERE, 'js', '09_kougetsu_art.js')
    with open(path, 'w', encoding='utf-8', newline='\n') as f:
        f.write('// make_kougetsu.py が生成したファイル（手で編集しない）。紅い月の神「紅月」（帝王の若い姿）の立ち姿と、会話のカットインの絵\n'
                '// 1 コマ = [x, y, 幅, 高さ, 基準点 x, 基準点 y]\n'
                'window.REBELL_KOUGETSU = {\n  img: "%s",\n  frames: { %s },\n  pics: {\n    %s\n  }\n};\n' % (uri, table, pl))
    print('atlas', atlas.size, kind, '->', path, os.path.getsize(path) // 1024, 'KB')
    print({n: [(f['img'].shape[1], f['img'].shape[0], f['ox'], f['oy']) for f in v] for n, v in frames.items()})
    if dbg:
        MB.contact(frames, os.path.join(dbg, 'contact_kougetsu.png'))
        sh = Image.new('RGB', (450 * 6, 306 * 2))
        for i, n in enumerate(pics): sh.paste(pics[n], ((i % 6) * 450, (i // 6) * 306))
        sh.resize((1350, 306)).save(os.path.join(dbg, 'kougetsu_pics.jpg'), quality=88)


if __name__ == '__main__':
    main()

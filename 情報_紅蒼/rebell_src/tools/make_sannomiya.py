# -*- coding: utf-8 -*-
"""新キャラ「三ノ宮先生」（サポート／ロボット技術者）のシートから、会話に使う絵と立ち姿を切り出して js/09_sannomiya_art.js を作る。
使い方:  python rebell_src/tools/make_sannomiya.py [確認用の一覧画像を出すフォルダ]

シート 2 枚（どちらも 1448x1086、2026-11-29 にユーザーが追加）:
  フェイスカットイン（art/source/sannomiya-faces.png）… 通常・微笑み・真剣・思案・驚き・満足（自信）の 6 枚。下の台詞の帯は切らずに、顔のまわりだけ使う
  スプライトシート（art/source/sannomiya-sprites.png）… 立ち姿は「待機（アイドル）」の 3 コマだけ（いまは会話の中で立たないので、予備）
"""
import os, sys
import numpy as np
from PIL import Image
import sprite_tools as T
import make_sprites as MS
import make_midboss as MB

HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))      # rebell_src（このスクリプトは rebell_src/tools にある）
SOURCE_ART = os.path.join(os.path.dirname(HERE), 'art', 'source')
FACE_SHEET = 'sannomiya-faces.png'      # もとの名前は 18136468-….png
SPRITE_SHEET = 'sannomiya-sprites.png'      # もとの名前は 5ACF8601-….png
PIC_SIZE = (450, 306)
PICS = {'normal': (70, 125, 470, 397), 'smile': (560, 125, 960, 397), 'serious': (960, 125, 1360, 397),
        'think': (70, 620, 470, 892), 'surprise': (545, 620, 945, 892), 'confident': (990, 620, 1390, 892)}
# 2 枚目のフェイスカットイン（sannomiya-faces-2.png、2026-11-29 追加）: 静観・思案・憂慮・苦悩・決意・覚悟。並びは 1 枚目と同じ
FACE_SHEET2 = 'sannomiya-faces-2.png'      # もとの名前は 12A57CB1-….png
PICS2 = {'calm': (70, 125, 470, 397), 'ponder': (560, 125, 960, 397), 'worry': (960, 125, 1360, 397),
         'anguish': (70, 620, 470, 892), 'resolve': (545, 620, 945, 892), 'determined': (990, 620, 1390, 892)}
# 玉龍帝国（帝国鹿児島玉龍学院）の絵（gyokuryu-empire.png、1447x1086）。会話の背景にするため、16:9 に切って 1600x900 に
EMPIRE = 'gyokuryu-empire.png'      # もとの名前は 4F8AEB50-….png
EMPIRE_BOX = (0, 70, 1447, 884)
IDLE = [(336, 361), (371, 396), (407, 433)]
IDLE_Y = (86, 130)
TOL = 46
N = {'nofx': True}


def main():
    dbg = sys.argv[1] if len(sys.argv) > 1 else None
    rgb = np.asarray(Image.open(os.path.join(SOURCE_ART, SPRITE_SHEET)).convert('RGB')).astype(int)
    got = []
    for xa, xb in IDLE:
        c = rgb[IDLE_Y[0]:IDLE_Y[1], xa:xb]; h, w = c.shape[:2]
        bg = np.median(np.concatenate([c[0], c[-1], c[:, 0], c[:, -1]]), axis=0)
        near = np.abs(c - bg).sum(axis=2) < TOL
        out = np.zeros((h, w), bool); st = [(y, x) for y in range(h) for x in (0, w - 1)] + [(y, x) for x in range(w) for y in (0, h - 1)]
        while st:
            y, x = st.pop()
            if 0 <= y < h and 0 <= x < w and near[y, x] and not out[y, x]:
                out[y, x] = True; st += [(y + 1, x), (y - 1, x), (y, x + 1), (y, x - 1)]
        rgba = np.dstack([c, np.where(out, 0, 255)]).astype(np.uint8)
        rgba, (dx, dy) = T.trim(rgba)
        got.append({'img': rgba, 'top': dy, 'bottom': dy + rgba.shape[0], 'bx': rgba.shape[1] / 2.0, 'o': N})
    ground = int(round(np.median([f['bottom'] for f in got])))
    for f in got:
        f['oy'] = int(round(ground - f['top'])); f['ox'] = int(round(f['bx']))
    frames = {'idle': got}
    atlas = MS.pack(frames, 128)
    table = ', '.join('%s: [%s]' % (k, ', '.join('[%d,%d,%d,%d,%d,%d]' % (f['x'], f['y'], f['img'].shape[1], f['img'].shape[0], f['ox'], f['oy']) for f in fs)) for k, fs in frames.items())
    uri, size, kind = MS.encode(atlas, 96, True)
    src = Image.open(os.path.join(SOURCE_ART, FACE_SHEET)).convert('RGB')
    pics = {k: src.crop(b).resize(PIC_SIZE, Image.LANCZOS) for k, b in PICS.items()}
    src2 = Image.open(os.path.join(SOURCE_ART, FACE_SHEET2)).convert('RGB')
    for k, b in PICS2.items():
        pics[k] = src2.crop(b).resize(PIC_SIZE, Image.LANCZOS)
    emp = Image.open(os.path.join(SOURCE_ART, EMPIRE)).convert('RGB').crop(EMPIRE_BOX).resize((1600, 900), Image.LANCZOS)
    emp_uri = MB.data_uri(emp, 'WEBP', quality=82, method=6)[0]
    pl =',\n    '.join('%s: "%s"' % (k, MB.data_uri(v, 'WEBP', quality=84, method=6)[0]) for k, v in pics.items())
    path = os.path.join(HERE, 'js', '09_sannomiya_art.js')
    with open(path, 'w', encoding='utf-8', newline='\n') as f:
        f.write('// make_sannomiya.py が生成したファイル（手で編集しない）。「三ノ宮先生」の立ち姿と、会話のカットインの絵\n'
                '// 1 コマ = [x, y, 幅, 高さ, 基準点 x, 基準点 y]。pics: normal 通常 / smile 微笑み / serious 真剣 / think 思案 / surprise 驚き / confident 満足（自信）\n'
                '//   2 枚目: calm 静観 / ponder 思案 / worry 憂慮 / anguish 苦悩 / resolve 決意 / determined 覚悟。empire = 玉龍帝国（帝国鹿児島玉龍学院）の絵（会話の背景）\n'
                'window.REBELL_SANNOMIYA = {\n  img: "%s",\n  frames: { %s },\n  empire: "%s",\n  pics: {\n    %s\n  }\n};\n' % (uri, table, emp_uri, pl))
    print('frames', len(got), [f['img'].shape for f in got], 'atlas', atlas.size, kind, '->', path, os.path.getsize(path) // 1024, 'KB')
    if dbg:
        MB.contact(frames, os.path.join(dbg, 'contact_sannomiya.png'))
        emp.save(os.path.join(dbg, 'empire_bg.png'))
        sh = Image.new('RGB', (450 * 3, 306 * 4))
        for i, k in enumerate(pics):
            sh.paste(pics[k], ((i % 3) * 450, (i // 3) * 306))
        sh.save(os.path.join(dbg, 'sannomiya_pics.png'))


if __name__ == '__main__':
    main()

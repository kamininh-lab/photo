# -*- coding: utf-8 -*-
"""助っ人「大森 茉子」（回復役。主人公たちのお姉さん）のシートから、ゲームで使うコマと会話の絵を切り出して js/09_mako_art.js を作る。
使い方:  python rebell_src/tools/make_mako.py [確認用の一覧画像を出すフォルダ]

シート 2 枚（art/source）:
  A3D98E67-….png（1536x1024）… スプライトシート。作りは黒瀬・井立のシートと同じ（紺色の背景に、黒い制服の人物）なので、
                                 切り抜きは make_midboss.py の関数を使う。技の光は緑なので、光を取り除く判定だけ差し替える
  82469B3C-….png（1671x941） … 顔カットイン集（クール版）。会話の帯の「顔」の枠 450x306（横 3 : 縦 2）に合わせて切り出す
1 コマ = [atlas の x, y, 幅, 高さ, 基準点 x, 基準点 y]。基準点は「上半身の中心・足元」。絵の 1 ドット = ゲームの 1 ドット。

  2026-12-19: ドット絵を、ユーザーが用意した 96 コマのシートに差しかえた（会話の絵 pics は前のまま）。
    art/source/仲間/大森茉子_ドット絵と動作プレビュー/大森茉子_96コマ_ゲーム用.png（1024x1152。1 マス 128x96、8 列 x 12 段、足もと (64, 87)）
    待機の背丈は 71 点。前の絵は 68 点 + 上下のふち 2 点 = 70 点だったので、縮めずにそのまま使う（K = 1。ゲームでは前と同じ 0.5 倍で描く）。
    組の名前は前のまま（36_mako.js はそのまま動く）。どのマスを使うかは NEW_CELLS。前の切り出し（mako_sheet.build）は残した。
"""
import os, sys
import numpy as np
from PIL import Image
import sprite_tools as T
import make_sprites as MS
import make_midboss as MB
import mako_sheet      # 2026-11-29 から、立ち姿・動きはユーザーが用意したシート（art/source/omori-sprites-motion.png）から mako_sheet.py が切り出す。会話の絵は、これまでのシートのまま

HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))      # rebell_src（このスクリプトは rebell_src/tools にある）
SOURCE_ART = os.path.join(os.path.dirname(HERE), 'art', 'source')
SHEET = os.path.join('仲間', 'omori-sprites.png')      # 2026-11-30 の整理で art/source/仲間 に移った。もとの名前は A3D98E67-….png
FACES = os.path.join('仲間', 'omori-cutin-cool.png')      # 2026-11-30 の整理で art/source/仲間 に移った。もとの名前は 82469B3C-….png
BAND = {'A': (112, 174), 'B': (238, 302), 'C': (368, 428), 'D': (500, 572), 'E': (648, 712)}


def green_fx(c):
    """回復の緑の光・杖の先の水色の光"""
    r, g, b = c[..., 0], c[..., 1], c[..., 2]
    return ((g >= 110) & (g - r >= 50)) | ((b >= 150) & (g >= 150) & (r <= 150)) | ((g >= 50) & (g - r >= 28) & (b - r >= 10))      # 最後は、暗い青緑のにじみ


MB.fx_mask = green_fx

N = {'nofx': True}
NS = {'nofx': True, 'solo': True}
CFG = {
    'idle': ('A', 'row', [(420, 456, N), (474, 511, N), (528, 566, N)]),
    'stance': ('A', 'row', [(808, 856, N), (858, 905, N), (905, 952, N)]),      # 構え（支援姿勢）
    'walk': ('A', 'row', [(995, 1033, N), (1035, 1072, N), (1074, 1112, N), (1112, 1150, N)]),
    'run': ('A', 'row', [(1163, 1206, N), (1206, 1250, N), (1250, 1291, N), (1291, 1332, N)]),
    'jump': ('B', 'own', [(424, 470, N), (482, 534, N), (545, 596, N), (600, 650, N), (655, 702, N)]),
    'shot': ('C', 'row', [(690, 736, NS), (746, 792, NS), (803, 850, NS)]),     # 光弾（弾は、ゲームの中で描く）
    'cast': ('C', 'row', [(1008, 1052, NS), (1070, 1114, NS)]),  # チャージキャスト（光の輪は、ゲームの中で描く）
    'heal': ('D', 'row', [(420, 466, NS), (488, 540, NS)]),     # リカバー（光は、ゲームの中で描く）
    'cheer': ('E', 'row', [(1236, 1297, NS)]),                                  # 応援
    'victory': ('E', 'row', [(1432, 1502, NS)]),
}

PICS = {'normal': (149, 92, 512, 334), 'command': (669, 92, 1032, 334), 'heal': (1219, 92, 1582, 334),
        'sad': (119, 378, 332, 520), 'silly': (534, 378, 747, 520), 'shy': (944, 378, 1157, 520), 'joy': (1359, 378, 1572, 520),
        'anger': (117, 566, 333, 710), 'surprise': (532, 566, 748, 710), 'puzzled': (942, 566, 1158, 710), 'relief': (1357, 566, 1573, 710)}
PIC_SIZE = (450, 306)


NEW_SHEET = os.path.join(SOURCE_ART, '仲間', '大森茉子_ドット絵と動作プレビュー', '大森茉子_96コマ_ゲーム用.png')
CW, CH, FOOT_X, FOOT_Y = 128, 96, 64, 87
# シートの動き: 0-3 待機 / 4-7 四方向 / 8-11 歩行 / 12-15 疾走 / 16-19 ダッシュ / 20-23 ジャンプ / 24-27 着地 / 28-31 振り向き /
#   32-35 会話 / 36-39 思案 / 40-43 驚き / 44-47 安堵 / 48-51 端末起動 / 52-55 スキャン / 56-59 応急処置 / 60-63 支援指示 /
#   64-67 詠唱 / 68-71 リカバー / 72-75 リザレクション / 76-79 プロテクション / 80-83 光弾 / 84-87 クレンジング / 88-91 ヒールフィールド / 92-95 勝利
#   使っていない: 四方向・ダッシュ・着地・振り向き・会話・思案・驚き・安堵・端末起動・スキャン・応急処置・リザレクション・プロテクション・クレンジング・ヒールフィールド
#   （リザレクションとプロテクションは、ゲームでは cast のコマと、ゲームが描く光で見せる。シートの盾の絵は、主人公を包む膜と重なるので使わない）
NEW_CELLS = {
    'idle': [0, 1, 2, 3],
    'stance': [60, 61, 62],      # 支援指示（36_mako.js では使っていない）
    'walk': [8, 9, 10, 11],
    'run': [12, 13, 14, 15],
    'jump': [20, 21, 22, 23, 23],      # 0 = 踏み切り・1 = 上がる・2 = 頂点・3, 4 = 降りる
    'shot': [81, 82, 83],      # 光弾: 杖を構える → 振り出す → 撃つ（弾はゲームの中で描く）
    'cast': [66, 67],      # 詠唱（リザレクション・プロテクションのあいだ、交互に）
    'heal': [69, 71],      # リカバー: 杖を上げる → 光をとどける
    'cheer': [93],      # 勝利の 2 コマ目（36_mako.js では使っていない）
    'victory': [94],
}


def new_frames():
    a = np.array(Image.open(NEW_SHEET).convert('RGBA'))
    frames, memo = {}, {}
    for name, ns in NEW_CELLS.items():
        got = []
        for n in ns:
            if n not in memo:      # 同じマスは 1 つのコマを使いまわす（pack が 1 回だけ置く）
                cell = a[(n // 8) * CH:(n // 8 + 1) * CH, (n % 8) * CW:(n % 8 + 1) * CW].copy()
                cell[cell[..., 3] < 128] = 0; cell[cell[..., 3] >= 128, 3] = 255      # シートの不透明は 250 前後。255 にそろえ、薄いにじみは消す
                img, (dx, dy) = T.trim(cell)
                memo[n] = {'img': img, 'ox': FOOT_X - dx, 'oy': FOOT_Y - dy}
            got.append(memo[n])
        frames[name] = got
    return frames


def extract():
    a = T.load(os.path.join(SOURCE_ART, SHEET))
    frames = {}
    for name, (band, base, items) in CFG.items():
        got = []
        for it in items:
            xa, xb = it[0], it[1]; o = it[2] if len(it) > 2 else {}
            y0, y1 = o.get('y0', BAND[band][0]), o.get('y1', BAND[band][1])
            rgba, (ox, oy) = MB.cutout(a, xa, xb, y0, y1, o)
            if rgba is None:
                raise SystemExit('空のコマ: %s %s' % (name, (xa, xb)))
            rgba, (dx, dy) = T.trim(rgba)
            top = oy + dy
            got.append({'img': rgba, 'top': top, 'bottom': top + rgba.shape[0], 'bx': MB.torso_x(rgba), 'o': o})
        ground = int(round(np.median([f['bottom'] for f in got])))
        for f in got:
            f['oy'] = int(round((ground if base == 'row' else f['bottom']) - f['top']))
            f['ox'] = int(round(f['bx']))
        frames[name] = got
    return frames


def main():
    dbg = sys.argv[1] if len(sys.argv) > 1 else None
    frames = new_frames()      # 2026-12-19: 96 コマのシートから。前は mako_sheet.build()（その前の extract と、手で描いた絵 mako_pixel.py も使わない）
    atlas, _ = MS.pack(frames, 512)      # make_sprites.pack は (絵, 数) を返す
    table = ', '.join('%s: [%s]' % (k, ', '.join('[%d,%d,%d,%d,%d,%d]' % (f['x'], f['y'], f['img'].shape[1], f['img'].shape[0], f['ox'], f['oy']) for f in fs)) for k, fs in frames.items())
    uri, size, kind = MS.encode(atlas, 128)      # encode の 3 つ目の引数はなくなった。描き直したシートは色が多いので 128 色
    src = Image.open(os.path.join(SOURCE_ART, FACES)).convert('RGB')
    pics = {k: src.crop(b).resize(PIC_SIZE, Image.LANCZOS) for k, b in PICS.items()}
    pl = ',\n    '.join('%s: "%s"' % (k, MB.data_uri(v, 'WEBP', quality=86, method=6)[0]) for k, v in pics.items())
    path = os.path.join(HERE, 'js', '09_mako_art.js')
    with open(path, 'w', encoding='utf-8', newline='\n') as f:
        f.write('// make_mako.py が生成したファイル（手で編集しない）。助っ人「大森 茉子」のコマと、会話のカットインの絵\n'
                '// 1 コマ = [x, y, 幅, 高さ, 基準点 x, 基準点 y]。絵の 1 点はゲームの 0.5 ドット（紅・蒼と同じ細かさ。2026-12-19 から、96 コマのシート 大森茉子_96コマ_ゲーム用.png のマスを使う）\n'
                'window.REBELL_MAKO = {\n  img: "%s",\n  frames: { %s },\n  pics: {\n    %s\n  }\n};\n' % (uri, table, pl))
    print('frames', sum(len(v) for v in frames.values()), 'atlas', atlas.size, kind, size // 1024, 'KB ->', path, os.path.getsize(path) // 1024, 'KB')
    if dbg:
        MB.contact(frames, os.path.join(dbg, 'contact_mako.png'))
        atlas.save(os.path.join(dbg, 'atlas_mako.png'))


if __name__ == '__main__':
    main()

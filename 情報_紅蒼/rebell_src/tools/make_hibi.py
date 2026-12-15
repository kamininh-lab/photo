# -*- coding: utf-8 -*-
"""第4章（与論島）の新キャラ（金髪・ハイビスカスの髪飾りの子。名前は未確定で、ゲームの中では「？？？」）の、
ドット絵と顔を切り出して js/09_hibi_art.js を作る（2026-12-09。切り出した絵の公開は、同じ日にユーザーが了承）。
使い方:  python rebell_src/tools/make_hibi.py [確認用の一覧画像を出すフォルダ]

  ドット絵 … art/source/仲間/A2063321-….png（設定シート 1448x1086）の右下「ドット絵スプライト」の欄から。
    箱の中で、紺の背景とちがう点を拾う。技の光（水色のうず・守りの膜）のあるコマは、光ごと残す（fx）。それ以外は、いちばん大きなかたまり（本人）だけ。
    大きさはシートのまま（待機の背丈が 約 46 点）。ゲームでは 0.8 倍で、主人公と同じ細かい層に描く（82_chabana_boss.js）。
  顔 … art/source/仲間/A09F602B-….png（表情シート 1536x1024、4 列 x 3 段）から、会話のカットイン（450x306）と、ボスの体力の横の顔（96x106）。

  2026-12-16: ドット絵を、ユーザーが用意した 96 コマのシートに差しかえた（顔は前のまま）。
    art/source/仲間/与論の守り手_ドット絵と動作プレビュー/与論の守り手_96コマ_ゲーム用.png（1024x1152。1 マス 128x96、8 列 x 12 段、足もと (64, 87)）
    背丈 75 → 56（前の絵と同じ。K）。組の名前は前のまま（ゲームのコードはそのまま動く）。どのマスを使うかは NEW_CELLS。
    前の切り出し（設定シートの箱から拾う）は extract() に残した。
"""
import os, sys
import numpy as np
from PIL import Image
import make_sprites as MS
import make_midboss as MB
import mako_sheet as MK

HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))      # rebell_src（このスクリプトは rebell_src/tools にある）
SRC = os.path.join(os.path.dirname(HERE), 'art', 'source', '仲間')
SHEET = os.path.join(SRC, 'A2063321-89FC-4EB8-993C-6998B40633C6.png')
FACES = os.path.join(SRC, 'A09F602B-BE6D-476B-8F9E-F076A437BC4B.png')

R1, R2, R3, R4, R5, R6 = (444, 512), (538, 622), (654, 726), (754, 830), (872, 956), (960, 1042)
FX = {'fx': True}
# 名前: (段, [(x0, x1[, 印])…])。箱はシートの実寸
CFG = {
    'idle': (R1, [(740, 788), (791, 840), (843, 891)]),
    'walk': (R1, [(906, 948), (948, 987), (987, 1028), (1028, 1068)]),
    'run': (R1, [(1078, 1118), (1118, 1156), (1156, 1194), (1194, 1236)]),
    'dash': (R1, [(1246, 1297), (1298, 1346), (1347, 1393), (1396, 1438)]),
    'jump': (R2, [(740, 788), (790, 836), (840, 888), (897, 944)]),
    'land': (R2, [(982, 1030), (1044, 1092)]),
    'stance': (R2, [(1124, 1170), (1177, 1225)]),
    'dodge': (R2, [(1258, 1310), (1326, 1380), (1388, 1438)]),
    'punch': (R3, [(744, 793), (806, 857), (868, 923)]),
    'kick': (R3, [(951, 1011), (1018, 1072), (1080, 1132)]),
    'combo': (R3, [(1162, 1221), (1229, 1296, FX), (1297, 1370, FX), (1371, 1438, FX)]),
    'hurt': (R4, [(738, 788), (790, 838), (843, 895)]),
    'victory': (R4, [(912, 972), (984, 1036)]),
    'taunt': (R4, [(1057, 1104), (1114, 1176)]),
    'spin': (R4, [(1190, 1246, FX), (1250, 1298, FX), (1298, 1374, FX), (1375, 1438, FX)]),
    'guard': (R5, [(736, 784), (788, 840, FX), (845, 900, FX), (902, 978, FX), (980, 1046, FX)]),
    'senbu': (R5, [(1064, 1118, FX), (1119, 1166, FX), (1167, 1215, FX), (1216, 1272, FX), (1274, 1340, FX), (1342, 1438, FX)]),
    'senbu2': (R6, [(1074, 1152, FX), (1154, 1238, FX), (1239, 1326, FX), (1328, 1438, FX)]),
}

# 顔（表情シートの 4 x 3）。名前は、ゲームの台詞の face に書く
FACE_NAMES = ['cheer', 'laugh', 'smile', 'surprise', 'anger', 'grin', 'fluster', 'cry', 'pout', 'panic', 'yawn', 'wink']
PIC_SIZE = (450, 306)
ICON_SIZE = (96, 106)
ICON_NAMES = ['cheer', 'anger', 'grin', 'fluster', 'surprise', 'laugh']


def fg_mask(c):
    r, g, b = c[..., 0], c[..., 1], c[..., 2]
    mx = c.max(axis=2); mn = c.min(axis=2)
    navy = (b >= r) & (b >= g - 6) & (mx < 96) & (r < 60)      # パネルの紺の地（暗い青）
    return ~navy & (mx > 34)


def body_mask(c):
    r, g, b = c[..., 0], c[..., 1], c[..., 2]
    return (r > 150) & (g > 90) & (r > b + 40)      # 肌・金髪・赤い花（暖かい色）


def cut(a, x0, x1, y0, y1, fx):
    c = a[y0:y1, x0:x1].astype(int)
    m = fg_mask(c)
    lab, sizes = MK_components(m)
    bm = body_mask(c)
    keep = np.zeros_like(m)
    best, bn = 0, 0
    for area, n in sizes:
        k = int((bm & (lab == n)).sum())
        if k > best:
            best, bn = k, n
    for area, n in sizes:
        sel = lab == n
        if n == bn:
            keep |= sel
        elif fx and area >= 10:
            xs = np.nonzero(sel.any(axis=0))[0]
            yy = np.nonzero(sel.any(axis=1))[0]
            if xs[0] <= 0 and area < 60:      # となりのコマから入りこんだ切れ端
                continue
            if yy[-1] - yy[0] <= 3 and xs[-1] - xs[0] >= 10:      # 欄の仕切りの線
                continue
            if yy[0] >= m.shape[0] - 14 and xs[-1] - xs[0] >= 30:      # 欄の下の飾りの線
                continue
            if (yy[0] <= 0 or yy[-1] >= m.shape[0] - 1) and area < 120:      # 上下の段から入りこんだ切れ端
                continue
            keep |= sel
    ys, xs = np.where(keep)
    t, b_, l, r_ = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1
    img = np.zeros((b_ - t + 2, r_ - l + 2, 4), np.uint8)
    img[1:-1, 1:-1, :3] = np.clip(c[t:b_, l:r_], 0, 255); img[1:-1, 1:-1, 3] = np.where(keep[t:b_, l:r_], 255, 0)
    al = img[..., 3] > 0; edge = np.zeros_like(al)
    for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)):
        edge |= np.roll(np.roll(al, dy, 0), dx, 1)
    edge &= ~al
    if not fx:
        img[edge, :3] = (22, 13, 42); img[edge, 3] = 255
    # 基準点: 体（暖かい色）の足もとの中ほど
    bmk = np.zeros_like(al); bmk[1:-1, 1:-1] = (bm & (lab == bn))[t:b_, l:r_]
    by, bx = np.where(bmk)
    foot = int(by.max()) + 2      # 体の色のいちばん下（サンダル）より少し下 = 足もと
    low = bx[by >= by.max() - 14]
    return {'img': img, 'ox': int(round(low.mean())), 'oy': min(img.shape[0] - 1, foot), 'top': y0 + t, 'bottom': y0 + t + foot}


NEW_SHEET = os.path.join(SRC, '与論の守り手_ドット絵と動作プレビュー', '与論の守り手_96コマ_ゲーム用.png')
CW, CH, FOOT_X, FOOT_Y = 128, 96, 64, 87
K = 0.75      # 背丈 75 → 56（前の絵と同じ）
# シートの動き: 0-3 待機 / 4-7 構え / 8-11 歩行 / 12-15 疾走 / 16-19 ジャンプ / 20-23 着地 / 24-27 ダッシュ / 28-31 見切り /
#   32-35 呼び止める / 36-39 驚き / 40-43 照れ隠し / 44-47 歓迎 / 48-51 連打 / 52-55 跳び蹴り / 56-59 回転蹴り / 60-63 連撃 /
#   64-67 被弾 / 68-71 膝をつく / 72-75 復帰 / 76-79 勝利 / 80-83 与論の風 / 84-87 突風 / 88-91 海風の旋舞 / 92-95 目まい
#   使っていない: 驚き・照れ隠し・歓迎・復帰・突風・目まい（と、構えの 4・5、呼び止めるの 32・33、膝をつくの 68〜70 など）
NEW_CELLS = {
    'idle': [0, 1, 2, 3],
    'walk': [8, 9, 10, 11],
    'run': [12, 13, 14, 15],
    'dash': [24, 25, 26, 27],
    'jump': [16, 17, 18, 19],
    'land': [22, 23],      # 着地の、いちばん低いコマから
    'stance': [6, 7],      # 構え（プレビューでくり返す 2 コマ）
    'dodge': [28, 29, 31],      # 見切り: かがむ → 丸まる → 立ち直る
    'punch': [48, 51, 50],      # 連打: 0 = 引き・1 = 戻し・2 = 突き（82_chabana_boss.js の jab は 0 → 2 → 1 → 2 の順）
    'kick': [53, 54, 55],      # 跳び蹴り: 0 = ひざを上げる・1 = 蹴り（当たり）・2 = 着地
    'combo': [60, 61, 62, 63],      # 連撃: 0 = 構え・1〜3 = 当たり（3 は風の弧の上段蹴り）
    'hurt': [65, 66, 71],      # 被弾 2 コマ ＋ 膝をつく（目を回す・倒れたときの 2 番）
    'victory': [78, 79],
    'taunt': [34, 35],      # 呼び止める（話すとき・挑むとき）
    'spin': [56, 57, 58, 59],      # 回転蹴り: 2 = 当たり（風の弧）
    'guard': [80, 81, 82, 83, 83],      # 与論の風: 3・4 = 風の守り（ドーム）
    'senbu': [88, 91, 88, 89, 90, 91],      # 海風の旋舞: 0〜2 = ためる・3〜5 = 回る
    'senbu2': [89, 90, 91, 88],      # 回るあいだ、senbu の 3〜5 と交互に
}


def new_frames():
    import sprite_tools as T
    a = np.array(Image.open(NEW_SHEET).convert('RGBA'))
    frames, memo = {}, {}
    for name, ns in NEW_CELLS.items():
        got = []
        for n in ns:
            if n not in memo:      # 同じマスは 1 つのコマを使いまわす（pack が 1 回だけ置く）
                cell = a[(n // 8) * CH:(n // 8 + 1) * CH, (n % 8) * CW:(n % 8 + 1) * CW].copy()
                cell[cell[..., 3] < 40] = 0
                sm = MB.shrink(cell, K); kx, ky = sm.shape[1] / float(CW), sm.shape[0] / float(CH)
                img, (dx, dy) = T.trim(sm)
                memo[n] = {'img': img, 'ox': int(round(FOOT_X * kx)) - dx, 'oy': int(round((FOOT_Y + 1) * ky)) - dy}
            got.append(memo[n])
        frames[name] = got
    return frames


def MK_components(m):
    import sprite_tools as T
    return T.components(m)


def extract():
    a = np.asarray(Image.open(SHEET).convert('RGB'))
    frames = {}
    for name, (band, items) in CFG.items():
        got = []
        for it in items:
            fx = len(it) > 2
            got.append(cut(a, it[0], it[1], band[0], band[1], fx))
        if name not in ('jump', 'dodge', 'senbu', 'senbu2', 'spin'):      # 地面に立つコマ: 段の中で足もとの高さをそろえる
            ground = int(round(np.median([f['bottom'] for f in got])))
            for f in got:
                f['oy'] = max(1, min(f['img'].shape[0] + 6, ground - f['top']))
        frames[name] = got
    return frames


def faces():
    src = Image.open(FACES).convert('RGB')
    W, H = src.size; cw, ch = W / 4.0, H / 3.0
    pics, icons = {}, {}
    for i, name in enumerate(FACE_NAMES):
        cx, cy = (i % 4) * cw, (i // 4) * ch
        # 枠の内側（左右 26・上下 22 をのける）から、450:306 の横長を、顔が入る高さで切る
        x0, x1 = cx + 30, cx + cw - 30; w = x1 - x0; h = w * 306 / 450.0
        y0 = cy + 62
        pics[name] = src.crop((int(x0), int(y0), int(x1), int(y0 + h))).resize(PIC_SIZE, Image.LANCZOS)
        iw = 150; ih = iw * 106 / 96.0; ix = cx + cw * 0.5 - iw / 2 - 6; iy = cy + 96
        icons[name] = src.crop((int(ix), int(iy), int(ix + iw), int(iy + ih))).resize(ICON_SIZE, Image.LANCZOS)
    strip = Image.new('RGB', (ICON_SIZE[0] * len(ICON_NAMES), ICON_SIZE[1]))
    for i, k in enumerate(ICON_NAMES):
        strip.paste(icons[k], (i * ICON_SIZE[0], 0))
    return pics, strip


def main():
    dbg = sys.argv[1] if len(sys.argv) > 1 else None
    frames = new_frames()
    atlas, _ = MS.pack(frames, 512)
    table = ', '.join('%s: [%s]' % (k, ', '.join('[%d,%d,%d,%d,%d,%d]' % (f['x'], f['y'], f['img'].shape[1], f['img'].shape[0], f['ox'], f['oy']) for f in fs)) for k, fs in frames.items())
    uri, size, kind = MS.encode(atlas, 160)
    pics, strip = faces()
    pl = ',\n    '.join('%s: "%s"' % (k, MB.data_uri(v, 'WEBP', quality=84, method=6)[0]) for k, v in pics.items())
    iu = MB.data_uri(strip, 'WEBP', quality=90, method=6)[0]
    path = os.path.join(HERE, 'js', '09_hibi_art.js')
    with open(path, 'w', encoding='utf-8', newline='\n') as f:
        f.write('// make_hibi.py が生成したファイル（手で編集しない）。第4章（与論島）の「与論 ひなた」（ハイビスカスの髪飾りの子。茶花では名前は「？？？」）のドット絵と顔\n'
                '// 1 コマ = [x, y, 幅, 高さ, 基準点 x, 基準点 y]\n'
                'window.REBELL_HIBI = {\n  img: "%s",\n  frames: { %s },\n  icons: "%s",\n  iconSize: [%d, %d],\n  iconNames: %s,\n  pics: {\n    %s\n  }\n};\n'
                % (uri, table, iu, ICON_SIZE[0], ICON_SIZE[1], repr(ICON_NAMES).replace("'", '"'), pl))
    print('frames', sum(len(v) for v in frames.values()), 'atlas', atlas.size, kind, size // 1024, 'KB ->', path, os.path.getsize(path) // 1024, 'KB')
    if dbg:
        MB.contact(frames, os.path.join(dbg, 'contact_hibi.png'))
        sh = Image.new('RGB', (450 * 4, 306 * 3))
        for i, k in enumerate(pics):
            sh.paste(pics[k], ((i % 4) * 450, (i // 4) * 306))
        sh.save(os.path.join(dbg, 'hibi_pics.png')); strip.save(os.path.join(dbg, 'hibi_icons.png'))


if __name__ == '__main__':
    main()

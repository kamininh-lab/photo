# -*- coding: utf-8 -*-
"""外伝「黒き騎士の離反」に出る、二人の帝国騎士（野間舌卿・角崎卿）の絵を作って js/09_imperial2_art.js にする。
使い方:  python rebell_src/tools/make_imperial2.py [確認用の画像を出すフォルダ]

2026-12-05 の要望（原文）「新しい帝国キャラを追加したので、外伝マップである帝国騎士に二人のキャラを追加してほしい。」
  もとの絵（art/source/帝国/ に、ユーザーが追加）:
    kadosaki-kyo-cutin-sprites.png       … 角崎卿（かどさききょう）。表情カットイン 10・ドット絵・ストーリーカットイン 3
    nomazetsu-kyo-datasheet-researcher.png … 野間舌卿（のまぜつきょう。読みはファイル名から）の白衣の姿。表情 5（大）・表情アイコン 10・ドットアクション
    nomazetsu-kyo-datasheet-fighter.png  … 野間舌卿の鎧の姿（今回は使わない。ユーザーの答え「ずっと白衣」）
  ユーザーの答え（2026-12-05）: 二人とも会話に出て、野間舌卿とは戦う（中ボス）。角崎卿は戦わない。野間舌卿はずっと白衣。
    切り出した顔とドット絵は、ゲームに入れて公開してよい（もとの PNG は上げない）。

2026-12-14 の要望（原文）:「野間舌卿のドット絵も更新したので、ゲーム内でも更新してください」
  渡されたのは art/source/帝国/野間舌卿_ドット絵と動作プレビュー/ の「野間舌卿_96コマ_ゲーム用.png」（1024x1152・背景は透明。
  128x96 のマスが 8 列 x 12 行。24 の動き x 4 コマ。紅・蒼の 96 コマと同じ決まり〔make_sprites.py〕で、足もとはマスの (64, 87)）。
  並び（同じフォルダの「野間舌卿_動作プレビュー.html」の moves。番号 n のマスは (n % 8, n // 8)）:
    0 待機 / 4 構え / 8 歩行 / 12 疾走 / 16・20 ジャンプ（20〜23 は着地にも使う）/ 24 ダッシュ / 28 肩突進 / 32 眼鏡直し / 36 高笑い / 40 挑発 / 44 威圧 /
    48 被弾 / 52 吹き飛び / 56 ダウン / 60 復帰 / 64 ガード / 68 三連撃 / 72 重撃 / 76 勝利 / 80 試料観察 / 84 端末分析 / 88 ひらめき / 92 振り返り
  野間舌卿のドット絵はここから切り出す（N_CELLS）。シートの 1 ドット = ゲームの N_K（0.6）ドットで描く（54_noma.js。立ち姿は前と同じ約 43 ドット）。
  会話の顔・体力の帯の顔は、前の設定シート（nomazetsu-kyo-datasheet-researcher.png）のまま。前のシートのドット絵（N_FR）は、もう使っていない。

作り:
  ・角崎卿のドット絵は、2026-12-13 の夕方にユーザーがもう一度作り直した 80 コマ（20 の動き x 4 コマ。剣・詠唱・紫龍・花びらの退場まで）から。
    ユーザーの言葉（原文）:「角崎卿と、月詠ルイのドット絵を修正したため、こちらで更新してほしい。」
    渡されたのは art/source/帝国/6D3A7B59-F850-4958-827D-290FF3398300.png（1152x1173 の一覧。紺の地）。同じ時刻に、同じ場所に
    「角崎卿_ドット絵と動作プレビュー」フォルダーがあり、その中の「角崎卿_80コマ_原寸.png」（3456x3520・背景は透明・光のにじみつき）が、
    一覧の 3 倍の細かさの元の絵だったので、こちらから切り出す（一覧は、これを 1/3 に縮めて並べ直したもの。見くらべて確かめた）。
    コマの並びと基準点は、同じフォルダーの「角崎卿_動作プレビュー.html」の決まり（1 コマ 432x352・足もとの基準 (216, 328)・並びは KM_DISK）。
    その前は、同じ日の昼の 16 コマ（ChatGPT 画像 2026年12月13日 13_01_46.png。剣なし）、さらに前は 2026-12-05 の AB7184BD-….png だった。
  ・ドット絵: シートの区画ごとに、コマの範囲を目で測って決めた（下の N_FR・K_FR。シートの座標）。
    背景（紺の方眼・紫）は、ふちからたどれる「背景に近い色」の画素として消す。いちばん大きなかたまりと、それに重なる小さなかたまりだけ残す
    （コンボの桃色の軌跡・矢印・煙は、たいてい離れているので落ちる）。
    野間舌卿は背が高い（シートで約 48 ドット）ので 0.85 倍、角崎卿は 1 倍にして、ゲームの 1 ドット = 1 ドットで描く（54_noma.js）。
  ・会話の顔（450x306。65_talk.js の PICS）: make_aoki.py と同じやり方（縦長の表情は高さに合わせてまん中に、横長はそのまま。ふちはぼかす）。
"""
import os, sys, io, base64, json
import numpy as np
from PIL import Image, ImageDraw
import sprite_tools as T
import make_aoki as A
import make_midboss as MB

HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))      # rebell_src
SRC = os.path.join(os.path.dirname(HERE), 'art', 'source', '帝国')
NOMA = 'nomazetsu-kyo-datasheet-researcher.png'
KADO = 'kadosaki-kyo-cutin-sprites.png'      # 角崎卿の会話の顔（表情カットイン・ストーリーカットイン）
KADO_SPR = os.path.join('角崎卿_ドット絵と動作プレビュー', '角崎卿_80コマ_原寸.png')      # 角崎卿のドット絵（2026-12-13 の夕方にユーザーが作り直した 80 コマ。顔は前のシートのまま）
OUT = os.path.join(HERE, 'js', '09_imperial2_art.js')
PIC = A.PIC

# ---- ドット絵のコマ: 組の名前 → (y0, y1, [(x0, x1), …]) ----
N_FR = {
    'idle': (744, 801, [(40, 125), (125, 208), (208, 290), (290, 380)]),
    'breath': (744, 801, [(410, 495), (495, 577), (577, 655), (655, 728), (728, 800)]),
    'stance': (744, 801, [(920, 1000), (1000, 1090), (1090, 1180), (1180, 1270), (1270, 1360)]),
    'walk': (812, 872, [(45, 105), (105, 165), (165, 228), (228, 295)]),
    'run': (812, 872, [(320, 385), (385, 437), (437, 490), (490, 555)]),
    'jump': (812, 872, [(880, 935), (935, 995), (995, 1060), (1068, 1120)]),
    'land': (812, 872, [(1186, 1236), (1236, 1292), (1292, 1352), (1352, 1405)]),
    'combo': (884, 946, [(44, 104), (128, 178), (200, 262), (277, 366), (385, 485)]),
    'heavy': (884, 946, [(512, 575), (590, 645), (655, 805), (808, 866)]),
    'charge': (884, 946, [(978, 1030), (1095, 1158), (1222, 1278), (1335, 1395)]),
    'taunt': (963, 1028, [(30, 92), (98, 160), (163, 222)]),
    'guard': (963, 1028, [(236, 295), (310, 366)]),
    'hurt': (963, 1028, [(380, 428), (428, 478), (478, 528)]),
    'knock': (963, 1028, [(545, 600), (603, 658), (660, 725)]),
    'down': (963, 1028, [(735, 803), (806, 872), (875, 932)]),
    'getup': (963, 1028, [(958, 1012), (1015, 1074), (1076, 1134)]),
    'win': (963, 1028, [(1180, 1240), (1248, 1305), (1308, 1357), (1357, 1412)]),
}
# ---- 角崎卿のドット絵（2026-12-13 の夕方の 80 コマ。原寸のシート 3456x3520・背景は透明・右向き）
#   1 コマ = 432 x 352。足もとの基準は、どのコマも (216, 328)（走る・跳ぶ・踏みこむ動きの ずれも、この基準に合わせて描いてある）。
#   8 列 x 10 段。左右 4 コマずつが 1 つの動き。シートの p 番目の場所にあるのは、動きの番号 KM_DISK[p]（動作プレビュー.html の disk と同じ）。
KM_CELL = (432, 352); KM_ANCHOR = (216, 328)
KM_DISK = [0, 1, 4, 5, 6, 7, 2, 12, 13, 17, 8, 9, 10, 11, 16, 3, 14, 15, 18, 19]
#   動きの番号 → 名前（番号と日本語の名前は、動作プレビュー.html のまま）:
#     0 待機 idle / 1 歩行 walk / 2 宣告 declare / 3 膝をつく kneel / 4 疾走 dash / 5 跳躍 jump / 6 着地 land / 7 振り返り turn /
#     8 抜刀 draw / 9 疾風 gale / 10 斬り上げ rise / 11 斬り下ろし fall / 12 一礼 bow / 13 高笑い laugh / 14 詠唱 chant / 15 月の光 moon /
#     16 結界 ward / 17 袖の舞 sleeve / 18 紫龍 dragon / 19 花びらの退場 exit
KM_NAMES = ['idle', 'walk', 'declare', 'kneel', 'dash', 'jump', 'land', 'turn', 'draw', 'gale', 'rise', 'fall', 'bow', 'laugh', 'chant', 'moon', 'ward', 'sleeve', 'dragon', 'exit']
# ---- 野間舌卿のドット絵（2026-12-14 の 96 コマ）: 組の名前 → [マスの番号 …]。名前は 54_noma.js が読むもの（前のシートのときの名前を残した）
N_SHEET = os.path.join('野間舌卿_ドット絵と動作プレビュー', '野間舌卿_96コマ_ゲーム用.png')
N_CW, N_CH, N_FOOT = 128, 96, 87
N_K = 0.6      # シートの 1 ドット = ゲームの 0.6 ドット（立ち姿 72 → 約 43）
N_CELLS = {
    'idle': [0, 1, 2, 3],                 # 待機（会話の場面・登場）
    'stance': [4, 5, 6, 7, 28],           # 構え。4 番め = 肩突進の溜め（低く肩を入れる）
    'walk': [8, 9, 10, 11],
    'run': [12, 13, 14, 15],              # 退場で走り去る
    'jump': [16, 18, 19, 21],             # 跳びかかり: しゃがむ → 上昇 → 頂点 → 落下
    'land': [22, 23, 7, 4],               # 着地の衝撃 → 立ち上がり → 構え
    'combo': [68, 68, 69, 70, 71],        # 三連撃（0・1 = 構え、2〜4 = 1〜3 発め。3 発めはアッパー）
    'heavy': [72, 73, 74, 75],            # 重撃: 籠手に光をためる → 振りかぶる → 打つ → 戻り
    'charge': [29, 30, 31, 30],           # 肩突進（突っ込んでいる間）
    'taunt': [41, 42, 43],                # 挑発（登場のとき）
    'vial': [81, 82, 83],                 # 試験管を投げる（試料観察のフラスコ。2026-12-14 に足した）
    'guard': [64, 65],
    'hurt': [48, 49, 50],
    'knock': [52, 53, 55],                # 吹き飛ぶ → 宙 → しりもち
    'down': [57, 58, 59],
    'getup': [61, 62, 63],                # ひざをつく → 立ち上がる
    'laugh': [36, 37, 38, 39],            # 高笑い（2026-12-14 に足した）
    'roar': [44, 45, 46, 47],             # 威圧（体力が半分を切ったときの「出力最大」。2026-12-14 に足した）
    'win': [76, 77, 78, 79],              # 勝利（プレイヤーが倒れたとき）
}


def noma_atlas():
    """96 コマのシートから N_CELLS のコマを切り出して 1 枚に詰める（make_sprites.py と同じ。基準点はマスの足もと）"""
    a = np.asarray(Image.open(os.path.join(SRC, N_SHEET)).convert('RGBA')).copy()
    al = a[..., 3].astype(int); al = np.where(al < 24, 0, np.where(al >= 208, 255, (al + 8) // 16 * 16))
    a[..., 3] = al.astype(np.uint8); a[al == 0] = 0
    cell0 = a[0:N_CH, 0:N_CW]; cols = np.nonzero((cell0[..., 3] > 0)[N_FOOT - 5:N_FOOT].any(axis=0))[0]
    ax = int(round((cols[0] + cols[-1]) / 2.0))      # 待機の 1 コマめの両足のまん中（64）
    cells = {}
    for ns in N_CELLS.values():
        for n in ns:
            if n in cells: continue
            c = a[(n // 8) * N_CH:(n // 8 + 1) * N_CH, (n % 8) * N_CW:(n % 8 + 1) * N_CW]
            ys, xs = np.nonzero(c[..., 3] > 0); x0, x1, y0, y1 = xs.min(), xs.max() + 1, ys.min(), ys.max() + 1
            cells[n] = (Image.fromarray(c[y0:y1, x0:x1].copy(), 'RGBA'), ax - int(x0), N_FOOT - int(y0))
    W = 1024; x = y = 1; rowh = 0; pos = {}
    for n in sorted(cells, key=lambda k: -cells[k][0].height):
        im = cells[n][0]
        if x + im.width + 1 > W: x = 1; y += rowh + 1; rowh = 0
        pos[n] = (x, y); x += im.width + 1; rowh = max(rowh, im.height)
    at = Image.new('RGBA', (W, y + rowh + 1), (0, 0, 0, 0))
    for n, (im, ox, oy) in cells.items(): at.paste(im, pos[n])
    frames = {g: [[pos[n][0], pos[n][1], cells[n][0].width, cells[n][0].height, cells[n][1], cells[n][2]] for n in ns] for g, ns in N_CELLS.items()}
    q = at.quantize(colors=256, method=Image.FASTOCTREE, dither=Image.NONE)
    b1 = io.BytesIO(); q.save(b1, 'PNG', optimize=True)
    arr = np.asarray(q.convert('RGBA')).copy(); arr[arr[..., 3] == 0] = 0
    b2 = io.BytesIO(); Image.fromarray(arr, 'RGBA').save(b2, 'WEBP', lossless=True, quality=100, method=6)
    uri = ('data:image/webp;base64,' + base64.b64encode(b2.getvalue()).decode()) if len(b2.getvalue()) < len(b1.getvalue()) else ('data:image/png;base64,' + base64.b64encode(b1.getvalue()).decode())
    return at, frames, uri


# 外伝（54_noma.js。ゲームの 1 ドット = 1 ドットで描く）: 立ち姿の高さを、前の絵と同じ 42 ドットに縮める（野間舌卿は約 37〜43）。20 の動きを ぜんぶ入れる（小さいので軽い）
K_FR_H = 42
# 戦うコマ（第4章 第5話 百合ヶ浜。85_uta_draw.js の kadoFrame が、動きの名前とコマの番号で読む）。細かい層に、なめらかに縮めて描くので、大きいまま（0.8 倍）入れる。
#   光（太刀筋・月・紫龍・花びら）のにじみは、半透明のまま残す。歌合で使わない 歩行・疾走・跳躍・着地 は入れない（重くなるので。要るときは、ここから外す）
K_BT_SKIP = ('walk', 'dash', 'jump', 'land')
K_BT_SCALE = 0.8
K_BT_DRAW_H = 68      # 画面の中の立ち姿の高さ（480x270 の座標で。前の絵は約 66）
SCALE = {'noma': 0.85}
THR = {'noma': 44}
# 野間舌卿のシートの、区画の見出しの札（桃色の札と文字）。コマを切る前に、背景の色でぬりつぶす
N_LABELS = [(24, 140, 734, 755), (398, 512, 734, 755), (848, 950, 734, 755),
            (22, 140, 804, 827), (305, 392, 804, 827), (565, 660, 804, 826), (853, 945, 804, 826), (1128, 1200, 804, 826),
            (22, 176, 878, 896), (498, 640, 878, 896), (905, 1100, 878, 896),
            (20, 140, 956, 975), (230, 345, 956, 975), (377, 475, 956, 975), (533, 685, 956, 975), (733, 838, 956, 975), (943, 1085, 956, 975), (1148, 1245, 956, 975)]
# 煙（うす紫の灰色）を消す組（ダッシュ・突進・吹き飛びの土けむり）
SMOKE = {'charge', 'knock', 'jump', 'heavy', 'land'}

# ---- 会話の顔 ----
# 角崎卿: 表情カットイン（2 段 x 5 列、縦長）の中心。下の札（文字）は入れない
K_GRID = {
    'normal': (736, 166), 'elegant': (912, 166), 'persuade': (1087, 166), 'surprise': (1262, 166), 'think': (1437, 166),
    'anger': (736, 354), 'scorn': (912, 354), 'pleased': (1087, 354), 'resolve': (1262, 354), 'dark': (1437, 354),
}
# 角崎卿: ストーリーカットイン（横長）。下の台詞の帯は切らない
K_WIDE = {'pressure': (655, 712, 955, 916), 'attack': (958, 712, 1198, 875), 'scheme': (1225, 712, 1525, 916)}
# 野間舌卿: 右上の大きな表情（横長・斜めの枠）。下の札は切らない
N_WIDE = {'normal': (962, 48, 1193, 205), 'laugh': (1212, 48, 1443, 205), 'glare': (968, 232, 1174, 372),
          'shout': (1218, 232, 1424, 372), 'attack': (1190, 405, 1396, 545)}
# 野間舌卿: 表情アイコン（UI 用。小さいので、少しぼける）の中心
N_ICON = {'smile': 139, 'taunt': 294, 'anger': 371, 'surprise': 525, 'pain': 603, 'agony': 680, 'victory': 757}
ICON_Y, ICON_R = 638, 31
# 戦いのあいだの、体力の帯の左の顔（60_hud.js の midFace）: 横に並べた 1 枚。0 = ふだん / 1 = 怒り / 2 = 痛み / 3 = 高笑い
N_HUD = [62, 371, 603, 216]; HUD_SIZE = (104, 114)


def cut(a, x0, x1, y0, y1, thr=44, smoke=False, shadow=False):
    """[x0, x1) × [y0, y1) の 1 コマ。ふちからたどれる背景色の画素を消して、体のかたまりを残す"""
    c = a[y0:y1, x0:x1].astype(int); h, w = c.shape[:2]
    brd = np.concatenate([c[0], c[-1], c[:, 0], c[:, -1]]); bgm = np.median(brd, axis=0)
    r, g, b = c[..., 0], c[..., 1], c[..., 2]; lum = c.mean(axis=2)
    bgish = (np.abs(c - bgm).sum(axis=2) < thr) | ((lum < 78) & (b > r + 10) & (b > g + 8))
    bg = np.zeros((h, w), bool); st = [(y, x) for y in range(h) for x in (0, w - 1)] + [(y, x) for x in range(w) for y in (0, h - 1)]
    while st:
        y, x = st.pop()
        if 0 <= y < h and 0 <= x < w and bgish[y, x] and not bg[y, x]:
            bg[y, x] = True; st += [(y + 1, x), (y - 1, x), (y, x + 1), (y, x - 1)]
    fg = ~bg
    if smoke:      # 煙: 白衣よりも暗い、色の薄い紫がかった灰色
        mx = c.max(axis=2); mn = c.min(axis=2)
        fg &= ~((lum > 70) & (lum < 182) & (mx - mn < 62) & (b >= r) & (b > g + 4) & (np.abs(r - g) < 34))
    for y in list(range(h - 1, max(-1, h - 8), -1)):      # 区画の枠の横線
        if fg[y].sum() >= 0.6 * w: fg[y] = False
    for y in range(0, 4):
        if fg[y].sum() >= 0.85 * w: fg[y] = False
    for x in list(range(0, 3)) + list(range(w - 3, w)):                         # 区画の枠の縦線
        if fg[:, x].sum() >= 0.6 * h: fg[:, x] = False
    lab, sizes = T.components(fg)
    if not sizes: return None
    big = max(sizes)[1]; ys, xs = np.nonzero(lab == big)
    bx0, bx1, by0, by1 = xs.min() - 3, xs.max() + 3, ys.min() - 3, ys.max() + 3
    keep = np.zeros_like(fg)
    for area, k in sizes:
        sel = lab == k
        if k != big:
            yy, xx = np.nonzero(sel)
            inside = ((xx >= bx0) & (xx <= bx1) & (yy >= by0) & (yy <= by1)).mean()
            if area < 6 or inside < 0.7 or yy.max() - yy.min() <= 1 or xx.max() - xx.min() <= 1: continue
        keep |= sel
    # 上のふちに残った、横に細長い線（見出しの札のかけら）: 1〜2 行だけ横に広く、その下の行が急に細くなるところまでを落とす
    ys = np.nonzero(keep.any(axis=1))[0]
    if len(ys):
        top = ys[0]
        for y in range(top, min(top + 8, h - 2)):
            n0 = keep[y].sum(); n1 = keep[y + 1].sum(); n2 = keep[y + 2].sum()
            if n0 >= 8 and max(n1, n2) < 0.45 * n0: keep[top:y + 1] = False; break
            if n0 >= 8 and n1 >= 8 and n2 < 0.45 * min(n0, n1): keep[top:y + 2] = False; break
    if shadow:      # 足もとの影（暗い横線）: いちばん下の行が暗い画素だけなら、落とす（基準の足もとがずれないように）
        ys = np.nonzero(keep.any(axis=1))[0]
        for y in ys[::-1][:4]:
            if (lum[y][keep[y]] < 50).all(): keep[y] = False
            else: break
    rgba = np.dstack([np.clip(c, 0, 255), np.where(keep, 255, 0)]).astype(np.uint8)
    rgba, _ = T.trim(rgba)
    return rgba


def scaled(rgba, s):
    im = Image.fromarray(rgba, 'RGBA')
    if s != 1:
        im = im.convert('RGBa').resize((max(1, round(im.width * s)), max(1, round(im.height * s))), Image.LANCZOS).convert('RGBA')
        arr = np.asarray(im).copy(); arr[..., 3] = np.where(arr[..., 3] > 110, 255, 0); im = Image.fromarray(arr, 'RGBA')
    return im


def foot(im):
    al = np.asarray(im)[..., 3] > 0; h = al.shape[0]
    xs = np.nonzero(al[int(h * 0.75):].any(axis=0))[0]
    cx = int(round((xs[0] + xs[-1]) / 2.0)) if len(xs) else al.shape[1] // 2
    return cx, h


def atlas_of(a, spec, s, thr=44):
    tiles = []
    for gname, (y0, y1, boxes) in spec.items():
        for i, (x0, x1) in enumerate(boxes):
            f = cut(a, x0, x1, y0, y1, thr, gname in SMOKE and spec is N_FR, False)
            if f is None: raise SystemExit('empty frame %s %d' % (gname, i))
            im = scaled(f, s); cx, h = foot(im); tiles.append(((gname, i), im, cx, h))
    W = 512; x = y = rowh = 0; pos = {}
    for key, im, ox, oy in tiles:
        if x + im.width > W: x = 0; y += rowh + 1; rowh = 0
        pos[key] = (x, y, im.width, im.height, ox, oy); x += im.width + 1; rowh = max(rowh, im.height)
    at = Image.new('RGBA', (W, y + rowh + 1), (0, 0, 0, 0))
    for key, im, ox, oy in tiles: at.paste(im, pos[key][:2])
    frames = {g: [list(pos[(g, i)]) for i in range(len(spec[g][2]))] for g in spec}
    buf = io.BytesIO(); at.save(buf, 'WEBP', lossless=True)
    return at, frames, 'data:image/webp;base64,' + base64.b64encode(buf.getvalue()).decode()


def kado_cells(path):
    """原寸のシートの 80 コマ（動きの名前 → 4 コマの RGBA。432 x 352 のセルのまま。アルファもそのまま）"""
    a = np.asarray(Image.open(path).convert('RGBA'))
    CW, CH = KM_CELL; out = {}
    assert a.shape[1] == CW * 8 and a.shape[0] == CH * 10, a.shape
    for m, name in enumerate(KM_NAMES):
        p = KM_DISK.index(m); out[name] = []
        for i in range(4):
            c = p * 4 + i; x, y = (c % 8) * CW, (c // 8) * CH
            out[name].append(a[y:y + CH, x:x + CW].copy())
    return out


def kado_frame(cell, s, soft):
    """1 コマを s 倍に縮めて、まわりを切りつめる。返すもの: 絵と、基準点（シートの決まりの足もと KM_ANCHOR）。
    soft = 光のにじみを半透明のまま残す（戦うコマ）／ そうでなければ、不透明か透明かの 2 つにする（外伝の小さなコマ）。
    切りつめてから縮めると、コマごとに端数がずれて体がゆれるので、セルごと縮めてから切りつめる"""
    W, H = int(round(cell.shape[1] * s)), int(round(cell.shape[0] * s))
    im = Image.fromarray(cell, 'RGBA').convert('RGBa').resize((W, H), Image.LANCZOS).convert('RGBA')
    arr = np.asarray(im).copy(); al = arr[..., 3].astype(int)
    al = np.where(al >= 236, 255, np.where(al < 20, 0, al)) if soft else np.where(al > 110, 255, 0)
    arr[..., 3] = al.astype(np.uint8); arr[al == 0] = 0
    ys, xs = np.nonzero(al > 0); x0, x1, y0, y1 = xs.min(), xs.max() + 1, ys.min(), ys.max() + 1
    return Image.fromarray(arr[y0:y1, x0:x1], 'RGBA'), int(round(KM_ANCHOR[0] * s)) - int(x0), int(round(KM_ANCHOR[1] * s)) - int(y0)


def kado_atlas(cells, names, s, W, soft):
    """names の動きを 4 コマずつ、1 枚に詰める（高い順の棚づめ）。soft = 半透明を残して、色だけ少し圧縮する（アルファはそのまま）"""
    tiles = []
    for n in names:
        for i, c in enumerate(cells[n]):
            im, ox, oy = kado_frame(c, s, soft); tiles.append(((n, i), im, ox, oy))
    x = y = rowh = 0; pos = {}
    for key, im, ox, oy in sorted(tiles, key=lambda t: -t[1].height):
        if x + im.width > W: x = 0; y += rowh + 2; rowh = 0
        pos[key] = [x, y, im.width, im.height, ox, oy]; x += im.width + 2; rowh = max(rowh, im.height)
    at = Image.new('RGBA', (W, y + rowh + 1), (0, 0, 0, 0))
    for key, im, ox, oy in tiles: at.paste(im, tuple(pos[key][:2]))
    frames = {n: [pos[(n, i)] for i in range(4)] for n in names}
    buf = io.BytesIO()
    if soft: at.save(buf, 'WEBP', quality=92, method=6, alpha_quality=100)
    else: at.save(buf, 'WEBP', lossless=True, method=6)
    return at, frames, 'data:image/webp;base64,' + base64.b64encode(buf.getvalue()).decode()


def icon_face(src, cx):
    c = src.crop((cx - ICON_R, ICON_Y - ICON_R, cx + ICON_R, ICON_Y + ICON_R)).resize((PIC[1], PIC[1]), Image.LANCZOS)
    c = A.feather(c, 40, 14)
    out = Image.new('RGBA', PIC, (0, 0, 0, 0)); out.paste(c, ((PIC[0] - c.width) // 2, 0), c)
    return out


def main():
    dbg = sys.argv[1] if len(sys.argv) > 1 else None
    an = T.load(os.path.join(SRC, NOMA)).copy(); kc = kado_cells(os.path.join(SRC, KADO_SPR))
    for (x0, x1, y0, y1) in N_LABELS: an[y0:y1, x0:x1] = (20, 19, 39)
    n_at, n_fr, n_img = noma_atlas()      # 2026-12-14: 96 コマのシートから（前の N_FR・atlas_of は使わない）
    ys = np.nonzero((kc['idle'][0][..., 3] >= 128).any(axis=1))[0]; stand_h = int(ys.max() - ys.min() + 1)      # 立ち姿の高さ（原寸で 297）
    k_at, k_fr, k_img = kado_atlas(kc, KM_NAMES, K_FR_H / float(stand_h), 512, False)
    kb_at, kb_fr, kb_img = kado_atlas(kc, [n for n in KM_NAMES if n not in K_BT_SKIP], K_BT_SCALE, 2048, True)
    kb_k = round(K_BT_DRAW_H / (stand_h * K_BT_SCALE), 4)      # 85_uta_draw.js が描くときの倍率
    sn = Image.open(os.path.join(SRC, NOMA)).convert('RGB'); sk = Image.open(os.path.join(SRC, KADO)).convert('RGB')
    npics = {n: A.wide_face(sn, b) for n, b in N_WIDE.items()}
    npics.update({n: icon_face(sn, x) for n, x in N_ICON.items()})
    kpics = {n: A.grid_face(sk, *p) for n, p in K_GRID.items()}
    kpics.update({n: A.wide_face(sk, b) for n, b in K_WIDE.items()})
    strip = Image.new('RGB', (HUD_SIZE[0] * len(N_HUD), HUD_SIZE[1]))
    for i, x in enumerate(N_HUD): strip.paste(sn.crop((x - 30, 605, x + 30, 671)).resize(HUD_SIZE, Image.LANCZOS), (i * HUD_SIZE[0], 0))
    hud = MB.data_uri(strip, 'WEBP', quality=86, method=6)[0]
    def js(d): return ',\n    '.join('%s: "%s"' % (n, MB.data_uri(v, 'WEBP', quality=84, method=6)[0]) for n, v in d.items())
    with open(OUT, 'w', encoding='utf-8', newline='\n') as f:
        f.write('// tools/make_imperial2.py が生成したファイル（手で編集しない）。外伝に出る二人の帝国騎士（2026-12-05）\n'
                '//   REBELL_NOMA = 野間舌卿（白衣の姿）: img + frames（1 コマ = [x, y, 幅, 高さ, 基準 x, 基準 y（足もと）]。k = シートの 1 ドットを何ドットで描くか。2026-12-14 の 96 コマ）+ pics（会話の顔 450x306）\n'
                '//     frames: ' + ' / '.join(n_fr) + '\n'
                '//     pics: ' + ' / '.join(npics) + '\n'
                '//   REBELL_KADO = 角崎卿: frames: ' + ' / '.join(k_fr) + '　pics: ' + ' / '.join(kpics) + '\n')
        f.write('window.REBELL_NOMA = { img: "%s", k: %s, frames: %s,\n  icons: "%s", iconSize: [%d, %d],\n  pics: {\n    %s\n  }\n};\n' % (n_img, N_K, json.dumps(n_fr, separators=(',', ':')), hud, HUD_SIZE[0], HUD_SIZE[1], js(npics)))
        f.write('//   REBELL_KADO.battle = 角崎卿の戦うコマ（大きな絵。光のにじみは半透明。k = 描くときの倍率。85_uta_draw.js が読む）: frames: ' + ' / '.join(kb_fr) + '\n'
                '//   角崎卿は、どの動きも 4 コマ（2026-12-13 の夕方にユーザーが作り直した 80 コマ。動きの番号と名前は make_imperial2.py の KM_NAMES）\n')
        f.write('window.REBELL_KADO = { img: "%s", frames: %s,\n  battle: { img: "%s", k: %s, frames: %s },\n  pics: {\n    %s\n  }\n};\n' % (k_img, json.dumps(k_fr, separators=(',', ':')), kb_img, kb_k, json.dumps(kb_fr, separators=(',', ':')), js(kpics)))
    print('->', OUT, os.path.getsize(OUT) // 1024, 'KB', 'atlas', n_at.size, k_at.size, kb_at.size, 'stand_h', stand_h, 'k', kb_k, 'img KB', len(k_img) * 3 // 4096, len(kb_img) * 3 // 4096)
    if dbg:
        os.makedirs(dbg, exist_ok=True)
        for name, at, fr in (('noma', n_at, n_fr), ('kado', k_at, k_fr), ('kado_battle', kb_at, kb_fr)):
            rows = []
            for g, lst in fr.items():
                ims = [at.crop((p[0], p[1], p[0] + p[2], p[1] + p[3])) for p in lst]
                if False:
                    hh = max(im.height for im in ims) + 12; ww = sum(im.width + 10 for im in ims) + 70
                    r = Image.new('RGB', (ww, hh), (40, 44, 70)); d = ImageDraw.Draw(r); d.text((2, 2), g, fill=(255, 255, 0)); xx = 70
                    for im, p in zip(ims, lst):
                        r.paste(im, (xx, hh - im.height - 4), im); d.rectangle((xx + p[4], hh - 4, xx + p[4], hh - 2), fill=(255, 0, 0)); xx += im.width + 10
                else:      # 角崎卿: 基準点をそろえて並べる（跳ぶ・踏みこむ ずれが、そのまま見えるように）
                    le = max(p[4] for p in lst); ri = max(p[2] - p[4] for p in lst); up = max(p[5] for p in lst); dn = max(p[3] - p[5] for p in lst)
                    cw = le + ri + 8; hh = up + dn + 10; r = Image.new('RGB', (70 + cw * len(lst), hh), (40, 44, 70)); d = ImageDraw.Draw(r); d.text((2, 2), g, fill=(255, 255, 0))
                    for i, (im, p) in enumerate(zip(ims, lst)):
                        x0 = 70 + cw * i + le; r.paste(im, (x0 - p[4], 4 + up - p[5]), im); d.rectangle((x0 - 3, 4 + up, x0 + 3, 4 + up), fill=(255, 0, 0)); d.text((70 + cw * i + 2, 2), str(i), fill=(160, 200, 255))
                rows.append(r)
            H = sum(r.height for r in rows); Wd = max(r.width for r in rows)
            sh = Image.new('RGB', (Wd, H), (0, 0, 0)); yy = 0
            for r in rows: sh.paste(r, (0, yy)); yy += r.height
            if name != 'kado_battle': sh = sh.resize((sh.width * 3, sh.height * 3), Image.NEAREST)
            sh.save(os.path.join(dbg, name + '_frames.png'))
        for name, d in (('noma', npics), ('kado', kpics)):
            n = len(d); cols = 4; sh = Image.new('RGB', (cols * 456, ((n + cols - 1) // cols) * 312), (60, 30, 90))
            for i, (nm, im) in enumerate(d.items()): sh.paste(im, ((i % cols) * 456, (i // cols) * 312), im); ImageDraw.Draw(sh).text(((i % cols) * 456 + 4, (i // cols) * 312 + 4), nm, fill=(255, 255, 0))
            sh.save(os.path.join(dbg, name + '_pics.png'))


if __name__ == '__main__':
    main()

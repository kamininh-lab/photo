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

作り:
  ・角崎卿のドット絵は、2026-12-05 に描き直された AB7184BD-….png から（待機と歩きだけ使う）。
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
KADO_SPR = 'AB7184BD-3328-45BB-9A95-A38BA6660310.png'      # 角崎卿のドット絵（2026-12-05 にユーザーが描き直したシート。顔は前のシートのまま）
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
K_FR = {      # KADO_SPR の「基本動作」の段（見出しの字の下から、枠の線の上まで）
    'idle': (362, 401, [(660, 693), (693, 723), (723, 755), (755, 790)]),
    'walk': (362, 401, [(803, 836), (836, 866), (866, 894), (894, 922)]),
}
# 角崎卿の戦うコマ（2026-12-13。第4章 第5話 百合ヶ浜のボス。85_uta.js）。同じシートの「防御・被弾」「特殊構え」「攻撃モーション」「必殺技」の段から。
#   ユーザーの答え（2026-12-13）: 「切り出して公開してよい」（もとの PNG は上げない）。コマの範囲は、拡大した図を目で測った。
#   待機と歩きも、同じ大きさ（2 倍）で入れ直す（外伝の K_FR の 1.2 倍の絵は、そのまま）。斬撃の桃色の光は、体につながっている分だけ残る
K_BT = {
    'idle': (362, 401, [(660, 693), (693, 723), (723, 755), (755, 790)]),
    'walk': (362, 401, [(803, 836), (836, 866), (866, 894), (894, 922)]),
    'guard': (447, 491, [(653, 686), (687, 718), (719, 748), (748, 778)]),
    'hit': (447, 491, [(796, 829), (833, 867), (869, 903)]),
    'hitbig': (447, 491, [(918, 946), (947, 985), (985, 1026)]),
    'down': (447, 491, [(1043, 1078), (1078, 1109), (1109, 1144)]),
    'getup': (447, 491, [(1160, 1190), (1191, 1218), (1218, 1246)]),
    'counter': (447, 491, [(1281, 1316), (1318, 1353), (1354, 1392), (1392, 1448)]),
    'charge': (447, 491, [(1466, 1498), (1499, 1540), (1543, 1581), (1581, 1614), (1614, 1650)]),
    'combo': (549, 588, [(538, 573), (575, 613), (615, 648), (657, 701), (701, 736), (740, 802), (804, 848)]),
    'thrust': (549, 588, [(873, 908), (910, 940), (948, 996), (998, 1046)]),
    'rise': (554, 588, [(1136, 1182), (1186, 1230), (1232, 1276), (1276, 1302)]),
    'riseTop': (531, 588, [(1304, 1378)]),
    'fall': (554, 588, [(1418, 1448), (1453, 1484), (1490, 1528), (1530, 1562), (1566, 1642)]),
    'sen': (765, 808, [(418, 450), (454, 486), (489, 525), (525, 556), (560, 601), (602, 644), (646, 694), (695, 744), (745, 810)]),
}
K_BT_SCALE = 2.0
SCALE = {'noma': 0.85, 'kado': 1.2}      # 新しい角崎卿のコマは高さ約 35 なので、前の絵（約 40）・野間舌卿（約 43）に近づける
THR = {'noma': 44, 'kado': 42}      # 背景とみなす色の近さ（角崎卿の新しいシートは 22 だと背景のかけらが残り、55 だと髪が欠ける）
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
            f = cut(a, x0, x1, y0, y1, thr, gname in SMOKE and spec is N_FR, spec is K_FR or (spec is K_BT and gname in ('idle', 'walk', 'guard')))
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


def icon_face(src, cx):
    c = src.crop((cx - ICON_R, ICON_Y - ICON_R, cx + ICON_R, ICON_Y + ICON_R)).resize((PIC[1], PIC[1]), Image.LANCZOS)
    c = A.feather(c, 40, 14)
    out = Image.new('RGBA', PIC, (0, 0, 0, 0)); out.paste(c, ((PIC[0] - c.width) // 2, 0), c)
    return out


def main():
    dbg = sys.argv[1] if len(sys.argv) > 1 else None
    an = T.load(os.path.join(SRC, NOMA)).copy(); ak = T.load(os.path.join(SRC, KADO_SPR)).copy()
    for (x0, x1, y0, y1) in N_LABELS: an[y0:y1, x0:x1] = (20, 19, 39)
    n_at, n_fr, n_img = atlas_of(an, N_FR, SCALE['noma'], THR['noma'])
    k_at, k_fr, k_img = atlas_of(ak, K_FR, SCALE['kado'], THR['kado'])
    kb_at, kb_fr, kb_img = atlas_of(ak, K_BT, K_BT_SCALE, THR['kado'])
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
                '//   REBELL_NOMA = 野間舌卿（白衣の姿）: img + frames（1 コマ = [x, y, 幅, 高さ, 基準 x, 基準 y（足もと）]。ゲームの 1 ドット = 1 ドット）+ pics（会話の顔 450x306）\n'
                '//     frames: ' + ' / '.join(n_fr) + '\n'
                '//     pics: ' + ' / '.join(npics) + '\n'
                '//   REBELL_KADO = 角崎卿: frames: ' + ' / '.join(k_fr) + '　pics: ' + ' / '.join(kpics) + '\n')
        f.write('window.REBELL_NOMA = { img: "%s", frames: %s,\n  icons: "%s", iconSize: [%d, %d],\n  pics: {\n    %s\n  }\n};\n' % (n_img, json.dumps(n_fr, separators=(',', ':')), hud, HUD_SIZE[0], HUD_SIZE[1], js(npics)))
        f.write('//   REBELL_KADO.battle = 角崎卿の戦うコマ（2 倍の大きさ。85_uta.js が読む）: frames: ' + ' / '.join(kb_fr) + '\n')
        f.write('window.REBELL_KADO = { img: "%s", frames: %s,\n  battle: { img: "%s", frames: %s },\n  pics: {\n    %s\n  }\n};\n' % (k_img, json.dumps(k_fr, separators=(',', ':')), kb_img, json.dumps(kb_fr, separators=(',', ':')), js(kpics)))
    print('->', OUT, os.path.getsize(OUT) // 1024, 'KB', 'atlas', n_at.size, k_at.size, kb_at.size)
    if dbg:
        os.makedirs(dbg, exist_ok=True)
        for name, at, fr in (('noma', n_at, n_fr), ('kado', k_at, k_fr), ('kado_battle', kb_at, kb_fr)):
            rows = []
            for g, lst in fr.items():
                ims = [at.crop((p[0], p[1], p[0] + p[2], p[1] + p[3])) for p in lst]
                hh = max(im.height for im in ims) + 12; ww = sum(im.width + 10 for im in ims) + 70
                r = Image.new('RGB', (ww, hh), (40, 44, 70)); d = ImageDraw.Draw(r); d.text((2, 2), g, fill=(255, 255, 0)); xx = 70
                for im, p in zip(ims, lst):
                    r.paste(im, (xx, hh - im.height - 4), im); d.rectangle((xx + p[4], hh - 4, xx + p[4], hh - 2), fill=(255, 0, 0)); xx += im.width + 10
                rows.append(r)
            H = sum(r.height for r in rows); Wd = max(r.width for r in rows)
            sh = Image.new('RGB', (Wd, H), (0, 0, 0)); yy = 0
            for r in rows: sh.paste(r, (0, yy)); yy += r.height
            sh = sh.resize((sh.width * 3, sh.height * 3), Image.NEAREST); sh.save(os.path.join(dbg, name + '_frames.png'))
        for name, d in (('noma', npics), ('kado', kpics)):
            n = len(d); cols = 4; sh = Image.new('RGB', (cols * 456, ((n + cols - 1) // cols) * 312), (60, 30, 90))
            for i, (nm, im) in enumerate(d.items()): sh.paste(im, ((i % cols) * 456, (i // cols) * 312), im); ImageDraw.Draw(sh).text(((i % cols) * 456 + 4, (i // cols) * 312 + 4), nm, fill=(255, 255, 0))
            sh.save(os.path.join(dbg, name + '_pics.png'))


if __name__ == '__main__':
    main()

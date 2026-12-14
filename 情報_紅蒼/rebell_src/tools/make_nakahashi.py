# -*- coding: utf-8 -*-
"""第4章 第3話（与論城跡）で出る双子「中橋 ひまり」「中橋 レオナ」の、ドット絵と顔を切り出して js/09_nakahashi_art.js を作る（2026-12-12）。
使い方:  python rebell_src/tools/make_nakahashi.py [確認用の一覧画像を出すフォルダ]

  もとの絵（art/source/仲間。ユーザーが 2026-12-12 に足した 5 枚。公開リポジトリには載せない）:
    ひまり … C1232BDF-….png（設定シート 1448x1086。右下が「ドット絵スプライト」）・5BDA3435-….png（表情カットイン集 1774x887、7 列 x 3 段）
    レオナ … 6D3A7B59-….png（設定シート 1448x1086）・D3000529-….png（表情カットイン集、4 列 x 2 段）・19073297-….png（シーン別 表情カットイン、4 列 x 2 段）
  ドット絵 … 箱のふちの色（紺の地）に近い点を、箱のふちからたどって消す。残ったかたまりのうち、いちばん大きいもの（本人）だけ。
    光やきらめきのあるコマ（fx）は、光も残す。大きさはシートのまま（背丈が 約 66 点）。ゲームでは 0.42 倍くらいで描く（83_seal.js）。
  顔 … 会話のカットイン（450x306）と、技のボタンの横の顔（96x106）。

2026-12-15: ドット絵は、ユーザーが描き直した 96 コマのシート（HI_NEW・LE_NEW。1 マス 128x96・8 列 12 段、24 の動き × 4 コマ、
足もとの基準点はマスの (64, 87)。紅・蒼と同じ決まり）から取る。組の名前と数は前のまま（83_seal.js・84_tdef.js・85_uta_draw.js はそのまま読める）。
どの組にどのマスを当てるかは HI_CELLS・LE_CELLS。新しい絵は二人とも背丈 73 なので、前の絵の背丈（ひまり 約 66・レオナ 約 56）に
そろうよう、それぞれ HI_K・LE_K 倍に縮めて切り出す（ゲームで描く倍率は前のまま）。顔は前のまま。
"""
import os, sys
import numpy as np
from PIL import Image
import make_sprites as MS
import make_midboss as MB
import sprite_tools as T

HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))      # rebell_src（このスクリプトは rebell_src/tools にある）
SRC = os.path.join(os.path.dirname(HERE), 'art', 'source', '仲間')
HI_SHEET = os.path.join(SRC, 'C1232BDF-4C93-4A6A-8849-DCDA7A7D33B3.png')
HI_FACES = os.path.join(SRC, '5BDA3435-38E7-49D5-B745-5C162C2C07F3.png')
LE_SHEET = os.path.join(SRC, '6D3A7B59-F850-4958-827D-290FF3398300.png')
LE_FACES = os.path.join(SRC, 'D3000529-ED7C-4636-99E1-E4B6C6586385.png')
LE_SCENES = os.path.join(SRC, '19073297-C46A-4976-B050-C0C4D6A244A0.png')

FX = {'fx': True}
# 名前: ((段の上, 下), [(x0, x1[, 印])…])。箱はシートの実寸
HI_CFG = {
    'idle': ((512, 590), [(842, 895), (897, 952), (954, 1010), (1012, 1066)]),
    'walk': ((600, 674), [(838, 890), (891, 942), (944, 995), (996, 1048)]),
    'talk': ((682, 753), [(1184, 1236), (1240, 1294)]),
    'ready': ((762, 836), [(846, 900), (916, 972), (992, 1050)]),
    'shoot': ((762, 836), [(1172, 1226), (1240, 1296), (1306, 1362), (1372, 1432, FX)]),
    'surprise': ((848, 925), [(1186, 1236), (1252, 1300)]),
    'victory': ((938, 1018), [(866, 922), (960, 1014)]),
}
LE_CFG = {
    'idle': ((502, 575), [(846, 899), (902, 957), (960, 1015), (1018, 1074)]),
    'walk': ((582, 647), [(838, 892), (896, 949), (952, 1006), (1008, 1058)]),
    'cast': ((650, 715), [(1194, 1246), (1254, 1306, FX), (1310, 1376, FX), (1378, 1426)]),
    'device': ((720, 786), [(842, 908, FX), (914, 980, FX), (988, 1054, FX)]),
    'support': ((790, 863), [(842, 894), (910, 976, FX), (990, 1070, FX), (1086, 1188, FX)]),
    'surprise': ((872, 938), [(1100, 1146), (1156, 1204)]),
    'victory': ((872, 938), [(1326, 1374), (1378, 1430, FX)]),
}
PIC_SIZE = (450, 306)
ICON_SIZE = (96, 106)
# ひまりの顔（7 列 x 3 段のうち、使うもの）: 名前 → (列, 段)
HI_FACE = {'normal': (0, 0), 'smile': (1, 0), 'gentle': (2, 0), 'shy': (3, 0), 'trouble': (4, 0), 'think': (5, 0), 'wonder': (6, 0),
           'focus': (2, 1), 'surprise': (3, 1), 'resolve': (5, 1), 'relief': (6, 1), 'sad': (0, 2), 'trust': (5, 2), 'joy': (6, 2)}
HI_COL = [427, 619, 809, 999, 1189, 1379, 1569]; HI_ROW = [78, 290, 476]
# レオナの顔: 表情カットイン集（4 列 x 2 段）と、シーン別（4 列 x 2 段）
LE_FACE = {'normal': (0, 0), 'smile': (1, 0), 'resolve': (2, 0), 'surprise': (3, 0), 'focus': (0, 1), 'shy': (1, 1), 'anger': (2, 1), 'sad': (3, 1)}
LE_COL = [48, 398, 748, 1098]; LE_ROW = [148, 446]
LE_SCENE = {'irritated': (0, 0), 'cast': (0, 1), 'idea': (1, 1), 'sigh': (2, 1), 'relief': (3, 1)}
LS_COL = [20, 380, 742, 1102]; LS_ROW = [236, 628]


# ---- 2026-12-15: 描き直した 96 コマのシート ----
HI_NEW = os.path.join(SRC, '中橋ひまり_ドット絵と動作プレビュー', '中橋ひまり_96コマ_ゲーム用.png')
LE_NEW = os.path.join(SRC, '中橋レオナ_ドット絵と動作プレビュー', '中橋レオナ_96コマ_ゲーム用.png')
CW, CH, FOOT_X, FOOT_Y = 128, 96, 64, 87
HI_K, LE_K = 0.90, 0.77      # 背丈 73 → 66 / 56（前の絵と同じ）
# シートの動き（二人共通）: 0-3 待機 / 4-7 決意 / 8-11 歩行 / 12-15 疾走 / 16-23 ジャンプ / 24-27 ダッシュ / 28-31 振り返り / 32-35 挨拶 /
#   36-39 驚き / 40-43 照れ / 44-47 涙と決意 / 64-67 被弾 / 68-71 ひざまずく / 72-75 復帰 / 76-79 安堵
#   ひまり: 48-51 カメラ構え / 52-55 撮影 / 56-59 低位置撮影 / 60-63 写真確認 / 80-83 遠くを探す / 84-87 メモを取る / 88-91 手を伸ばす / 92-95 思い出の写真
#   レオナ: 48-51 時刻確認 / 52-55 端末操作 / 56-59 解析 / 60-63 ひらめき / 80-83 詠唱 / 84-87 防御結界 / 88-91 魔科学射撃 / 92-95 回復支援
HI_CELLS = {'idle': [0, 1, 2, 3], 'walk': [8, 9, 10, 11], 'talk': [33, 34], 'ready': [48, 49, 50], 'shoot': [51, 52, 53, 54],
            'surprise': [37, 38], 'victory': [78, 79]}
LE_CELLS = {'idle': [0, 1, 2, 3], 'walk': [8, 9, 10, 11], 'cast': [80, 81, 82, 83], 'device': [53, 54, 55], 'support': [84, 85, 86, 87],
            'surprise': [37, 38], 'victory': [78, 79]}


def new_frames(path, cells, k):
    """96 コマのシートのマスを k 倍に縮めて切り出す。基準点はマスの足もと (64, 87) を k 倍したところ"""
    a = np.array(Image.open(path).convert('RGBA'))
    cache, frames = {}, {}
    for name, ns in cells.items():
        got = []
        for n in ns:
            if n not in cache:
                cell = a[(n // 8) * CH:(n // 8 + 1) * CH, (n % 8) * CW:(n % 8 + 1) * CW].copy()
                cell[cell[..., 3] < 40] = 0
                sm = MB.shrink(cell, k); kx, ky = sm.shape[1] / float(CW), sm.shape[0] / float(CH)
                img, (dx, dy) = T.trim(sm)
                cache[n] = {'img': img, 'ox': int(round(FOOT_X * kx)) - dx, 'oy': int(round((FOOT_Y + 1) * ky)) - dy, 'off': 0}
            got.append(cache[n])
        frames[name] = got
    return frames


def cut(a, x0, x1, y0, y1, fx, tol, halo):
    c = a[y0:y1, x0:x1].astype(int); h, w = c.shape[:2]
    bg = np.median(np.concatenate([c[0], c[-1], c[:, 0], c[:, -1]]), axis=0)
    near = (np.abs(c - bg).sum(axis=2) < tol) | (c.max(axis=2) < 34)      # 紺の地と、ほぼ黒（ふちどり）
    if halo and fx:      # 光のまわりの、暗い青のにじみ（紺の上着は 赤 >= 緑 なので、残る）
        r, g, bl = c[..., 0], c[..., 1], c[..., 2]
        near |= (g >= r + 5) & (bl >= g + 25) & (c.max(axis=2) < 150)
    out = np.zeros((h, w), bool); st = [(y, x) for y in range(h) for x in (0, w - 1)] + [(y, x) for x in range(w) for y in (0, h - 1)]
    while st:
        y, x = st.pop()
        if 0 <= y < h and 0 <= x < w and near[y, x] and not out[y, x]:
            out[y, x] = True; st += [(y + 1, x), (y - 1, x), (y, x + 1), (y, x - 1)]
    m = ~out
    lab, sizes = T.components(m)
    sizes.sort(reverse=True)
    bn = sizes[0][1]; keep = lab == bn
    for area, n in sizes[1:]:      # 本人の体が、黒いカメラや帯で 2 つに分かれていることがある（ひまりの「カメラ構え」）: 大きなかたまりは、いつも残す
        if area >= 150:
            keep |= lab == n
    if fx:
        for area, n in sizes[1:]:
            sel = lab == n
            if area < 8 or area >= 150:
                continue
            xs = np.nonzero(sel.any(axis=0))[0]; ys = np.nonzero(sel.any(axis=1))[0]
            if (xs[0] <= 0 or xs[-1] >= w - 1) and area < 70:      # となりのコマ・矢印の切れ端
                continue
            if ys[-1] - ys[0] <= 3 and xs[-1] - xs[0] >= 10:      # 欄の仕切りの線
                continue
            if xs[-1] - xs[0] <= 3 and ys[-1] - ys[0] >= 6:      # 縦の細い切れ端（枠の飾り）
                continue
            if (ys[0] <= 0 or ys[-1] >= h - 1) and area < 120:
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
    big = np.zeros_like(keep)
    for area, n in sizes:
        if area >= 150:
            big |= lab == n
    body = np.zeros_like(al); body[1:-1, 1:-1] = big[t:b_, l:r_]
    bedge = np.zeros_like(al)
    for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)):
        bedge |= np.roll(np.roll(body, dy, 0), dx, 1)
    bedge &= ~al
    img[bedge, :3] = (22, 13, 42); img[bedge, 3] = 255      # 本人のまわりだけ、ふちどり（光には付けない）
    by, bx = np.where(body)
    foot = int(by.max()) + 1
    low = bx[by >= by.max() - 10]
    return {'img': img, 'ox': int(round(low.mean())), 'oy': min(img.shape[0] - 1, foot), 'top': y0 + t, 'bottom': y0 + t + foot, 'off': 0}


def extract(path, cfg, tol, halo=False):
    a = np.asarray(Image.open(path).convert('RGB'))
    frames = {}
    for name, (band, items) in cfg.items():
        got = [cut(a, it[0], it[1], band[0], band[1], len(it) > 2, tol, halo) for it in items]
        ground = int(round(np.median([f['bottom'] for f in got])))      # 段の中で足もとの高さをそろえる
        for f in got:
            f['oy'] = max(1, min(f['img'].shape[0] + 6, ground - f['top']))
        frames[name] = got
    return frames


def grid_faces(path, names, cols, rows, cw, ch, icons=None):
    src = Image.open(path).convert('RGB')
    pics, ic = {}, {}
    for name, (i, j) in names.items():
        x0, y0 = cols[i], rows[j]
        pics[name] = src.crop((x0, y0, x0 + cw, y0 + ch)).resize(PIC_SIZE, Image.LANCZOS)
        if icons and name in icons:
            iw = ch * 0.86 * 96 / 106.0; ix = x0 + cw / 2 - iw / 2
            ic[name] = src.crop((int(ix), int(y0 + ch * 0.07), int(ix + iw), int(y0 + ch * 0.93))).resize(ICON_SIZE, Image.LANCZOS)
    return pics, ic


def pack_js(frames, colors):
    atlas, _ = MS.pack(frames, 512)      # 2026-12-15: make_sprites.pack は (絵, 数) を返すようになった
    table = ', '.join('%s: [%s]' % (k, ', '.join('[%d,%d,%d,%d,%d,%d]' % (f['x'], f['y'], f['img'].shape[1], f['img'].shape[0], f['ox'], f['oy']) for f in fs)) for k, fs in frames.items())
    uri, size, kind = MS.encode(atlas, colors)      # 2026-12-15: encode の 3 つ目の引数はなくなった
    return uri, table, atlas.size, size


def block(name, uri, table, pics, icons):
    pl = ',\n    '.join('%s: "%s"' % (k, MB.data_uri(v, 'WEBP', quality=84, method=6)[0]) for k, v in pics.items())
    il = ', '.join('%s: "%s"' % (k, MB.data_uri(v, 'WEBP', quality=88, method=6)[0]) for k, v in icons.items())
    return 'window.%s = {\n  img: "%s",\n  frames: { %s },\n  icons: { %s },\n  pics: {\n    %s\n  }\n};\n' % (name, uri, table, il, pl)


def main():
    dbg = sys.argv[1] if len(sys.argv) > 1 else None
    hi = new_frames(HI_NEW, HI_CELLS, HI_K)      # 2026-12-15: 描き直した 96 コマのシートから（前の設定シートからの切り出し extract は残してある）
    le = new_frames(LE_NEW, LE_CELLS, LE_K)
    hu, ht, hs, hz = pack_js(hi, 160)
    lu, lt, ls, lz = pack_js(le, 160)
    hp, hic = grid_faces(HI_FACES, HI_FACE, HI_COL, HI_ROW, 182, 124, ('normal', 'focus', 'smile'))
    lp, lic = grid_faces(LE_FACES, LE_FACE, LE_COL, LE_ROW, 306, 208, ('normal', 'focus', 'smile'))
    lp2, _ = grid_faces(LE_SCENES, LE_SCENE, LS_COL, LS_ROW, 330, 224)
    lp.update(lp2)
    path = os.path.join(HERE, 'js', '09_nakahashi_art.js')
    with open(path, 'w', encoding='utf-8', newline='\n') as f:
        f.write('// make_nakahashi.py が生成したファイル（手で編集しない）。第4章 第3話（与論城跡）の双子「中橋 ひまり」「中橋 レオナ」のドット絵と顔\n'
                '// 1 コマ = [x, y, 幅, 高さ, 基準点 x, 基準点 y]\n')
        f.write(block('REBELL_HIMARI', hu, ht, hp, hic))
        f.write(block('REBELL_LEONA', lu, lt, lp, lic))
    print('himari frames', sum(len(v) for v in hi.values()), 'atlas', hs, hz // 1024, 'KB / leona frames', sum(len(v) for v in le.values()), 'atlas', ls, lz // 1024, 'KB ->', path, os.path.getsize(path) // 1024, 'KB')
    if dbg:
        MB.contact(hi, os.path.join(dbg, 'contact_himari.png')); MB.contact(le, os.path.join(dbg, 'contact_leona.png'))
        for nm, pics, n in (('himari', hp, 7), ('leona', lp, 5)):
            sh = Image.new('RGB', (450 * n, 306 * ((len(pics) + n - 1) // n)))
            for i, k in enumerate(pics):
                sh.paste(pics[k], ((i % n) * 450, (i // n) * 306))
            sh.save(os.path.join(dbg, nm + '_pics.jpg'), quality=80)
        st = Image.new('RGB', (96 * 6, 106))
        for i, v in enumerate(list(hic.values()) + list(lic.values())):
            st.paste(v, (i * 96, 0))
        st.save(os.path.join(dbg, 'nk_icons.png'))


if __name__ == '__main__':
    main()

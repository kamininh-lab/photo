# -*- coding: utf-8 -*-
"""外伝「黒き騎士の離反」で操作する、騎士だったころの黒瀬の絵（js/09_kknight_art.js）を作る。
使い方:  python rebell_src/tools/make_kknight.py [確認用の画像を出すフォルダ]

もとの絵: 帝国騎士のスプライトシート（art/source/4093653F-….png、1672x941。2026-12-01 にユーザーが追加。開聞岳の騎士と同じシート）。
  2026-12-02 の要望「外伝は謎の騎士（黒瀬）が帝国から脱出するストーリー。ドット絵は帝国騎士のものを使用してください」。
  ※ 騎士の立ち絵 ABB284BF-….png は既存の作品の絵なので使わない（シートだけを使う）。

作り:
  ・シートの区画（基本・移動・ジャンプ・防御・攻撃・必殺技・被弾）ごとに、範囲とコマ数を決めて切り出す（sprite_tools の split_cols / cutout）。
  ・紅（20_chars.js）と同じ名前のコマの組（idle・run・jump・atk・moon …）に並べる。外伝のあいだ、紅の動きのしくみのまま、絵だけを差し替える（50_game.js の R.frame）。
  ・シートの 1 ドットを 2 倍にして並べる（ゲームは紅・蒼と同じく 0.5 倍で描くので、シートの 1 ドット = ゲームの 1 ドット。背丈は約 39 ドットで、紅より少し高い）。
  ・コマはシートの色のまま入れる。黒瀬が使うときだけ、読み込むときに紫の光（剣の軌跡・オーラ）を金色に替える（20_chars.js の goldify。
    黒瀬の「覚醒」の金色に合わせた。私の解釈）。追っ手の隊長（54_kcaptain.js）は、同じコマをシートの色のまま使う。
  ・会話の顔（シートの「表情アイコン」5 枚: 通常・憤怒・蔑み・驚愕・損傷）も切り出す。こちらは金色に替えてから入れる（会話の兜の騎士 = 黒瀬）。
    会話の帯の顔の枠（450x306）に合わせ、300x204 の透明な絵のまん中に置く。
  ・基準点は足もと: 下から 1/4 の高さまでの画素の、左右のまん中。

2026-12-14 の要望（原文）:「帝国騎士のドット絵を更新して。"…\\art\\source\\帝国\\帝国騎士_ドット絵と動作プレビュー"」
  動く絵（frames）は、ユーザーが描き直した「帝国騎士_96コマ_ゲーム用.png」から切り出すようにした（CELLS。上の SEC・MAP・cut_one は、もう使っていない）。
  シートは紅・蒼の 96 コマと同じ決まり（make_sprites.py）: 128x96 のマスが 8 列 x 12 行・24 の動き x 4 コマ・足もとはマスの (64, 87)。
  並び（同じフォルダの「帝国騎士_動作プレビュー.html」の moves）:
    0 待機 / 4 戦闘構え / 8 重歩 / 12 疾走 / 16・20 跳躍（20〜23 は着地にも）/ 24 急追 / 28 急停止 / 32 防御 / 36 受け流し / 40 防御前進 / 44 盾打ち /
    48 被弾 / 52 吹き飛び / 56 崩落 / 60 復帰 / 64 横薙ぎ / 68 重撃 / 72 闇払い / 76 盾回転撃 / 80 帝国敬礼 / 84 捕捉 / 88 瘴気解放 / 92 衝撃波
  描く大きさは前と同じ 0.5 倍（紅・蒼と同じ。背丈は約 36 ドットで、紅・蒼と同じくらい。前の絵は約 40 ドット）。
  組の名前とコマの数は前のまま（黒瀬は紅の技表、追っ手の隊長・兵は 54_kcaptain.js が番号で取る）。シートに無い動きは、近いコマで代わりにした（CELLS の注）。
  会話の顔（faces）は、前のシート（4093653F）の表情アイコンのまま。
"""
import os, sys, io, base64, json
import numpy as np
from PIL import Image, ImageDraw
import sprite_tools as T

HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))      # rebell_src
SOURCE_ART = os.path.join(os.path.dirname(HERE), 'art', 'source')
SHEET = os.path.join('帝国', 'imperial-knight-sprites.png')      # もとの名前 4093653F-….png（2026-11-30 のフォルダ整理で改名）
OUT = os.path.join(HERE, 'js', '09_kknight_art.js')
UP = 2      # シートの 1 ドットを何倍にして並べるか

# 区画: 名前 → (x0, x1, y0, y1, コマ数)。座標はシートのまま
SEC = {
    'idle': (363, 560, 84, 132, 4), 'stanceS': (590, 754, 84, 132, 3), 'guardS': (782, 916, 84, 132, 3),
    'walk': (968, 1130, 84, 132, 4), 'runS': (1158, 1314, 84, 132, 4), 'dashS': (1330, 1508, 84, 132, 3), 'stopS': (1528, 1654, 84, 132, 3),
    'jup': (360, 530, 186, 238, 3), 'apex': (556, 660, 186, 238, 2), 'fall': (696, 794, 186, 238, 2), 'landS': (816, 952, 186, 238, 3),
    'guard': (976, 1078, 186, 238, 2), 'parry': (1132, 1250, 186, 238, 2), 'gadv': (1282, 1444, 186, 238, 3), 'counter': (1476, 1662, 186, 238, 2),
    'slash': (368, 562, 296, 345, 3), 'heavy': (608, 832, 290, 345, 3), 'thrustS': (858, 1074, 296, 345, 2), 'bash': (1108, 1284, 290, 345, 2), 'combo3': (1298, 1662, 290, 345, 4),
    'over': (418, 794, 372, 422, 4), 'sweep': (898, 1494, 374, 422, 6),
    'dark': (358, 612, 480, 530, 4), 'charge': (628, 852, 480, 530, 3), 'pursue': (868, 1102, 480, 530, 4), 'spinS': (1118, 1384, 480, 530, 4), 'wave': (1398, 1662, 480, 530, 3),
    'hurtS': (363, 528, 582, 626, 3), 'hurtB': (578, 744, 582, 626, 2), 'stagger': (788, 932, 582, 626, 2), 'knock': (958, 1252, 582, 626, 3), 'downS': (1274, 1464, 592, 625, 4), 'getup': (1478, 1662, 582, 626, 3),
    'taunt': (378, 512, 676, 728, 2), 'menace': (558, 724, 676, 728, 2), 'salute': (758, 908, 676, 728, 2), 'patrol': (948, 1134, 676, 728, 3), 'chase': (1162, 1384, 676, 728, 3), 'defeat': (1398, 1662, 690, 728, 3),
}
# 紅のコマの組の名前 → [(区画, 何コマ目), …]。紅の技表（50_game.js の ATK）が使う番号の数だけ並べる
MAP = {
    'idle': [('idle', 0), ('idle', 1), ('idle', 2), ('idle', 3)],
    'stance': [('stanceS', 0), ('stanceS', 1), ('stanceS', 2)],
    'run': [('runS', 0), ('runS', 1), ('runS', 2), ('runS', 3)],
    'stop': [('stopS', 0)],
    'dash': [('dashS', 0), ('dashS', 1), ('dashS', 2)],
    'jump': [('jup', 0), ('jup', 1), ('jup', 2), ('apex', 0), ('fall', 1)],
    'airatk': [('over', 1), ('over', 2), ('over', 3)],
    'djump': [('apex', 1), ('jup', 2), ('apex', 0)],
    'land': [('landS', 0), ('landS', 1), ('landS', 2)],
    'atk': [('slash', 0), ('slash', 1), ('slash', 2), ('heavy', 2), ('heavy', 0)],
    'combo': [('combo3', 0), ('combo3', 1), ('combo3', 2), ('combo3', 3)],
    'spin': [('spinS', 1), ('spinS', 2), ('spinS', 3)],
    'step': [('charge', 0), ('charge', 1)],
    'moon': [('heavy', 1), ('heavy', 2), ('combo3', 3)],
    'senpu': [('sweep', 1), ('sweep', 2), ('sweep', 3), ('sweep', 4)],
    'leap': [('over', 0), ('jup', 1), ('over', 1), ('over', 3)],
    'awaken': [('menace', 0), ('menace', 1), ('dark', 0), ('dark', 1)],
    'hurt': [('hurtS', 0), ('hurtS', 1)],
    'hurtbig': [('hurtB', 0), ('hurtB', 1)],
    'down': [('downS', 2), ('downS', 1), ('getup', 0)],
    'dodge': [('dashS', 1), ('dashS', 2)],
    'slide': [('stopS', 0), ('stopS', 1)],
    'event': [('salute', 0), ('salute', 1)],
    # 外伝の会話・演出用（紅には無い組）
    'guard': [('guard', 0), ('guard', 1)], 'walk': [('walk', 0), ('walk', 1), ('walk', 2), ('walk', 3)],
    'bash': [('bash', 0), ('bash', 1)], 'thrust': [('thrustS', 0), ('thrustS', 1)], 'wave': [('wave', 0), ('wave', 1), ('wave', 2)],
    'pursue': [('pursue', 0), ('pursue', 1), ('pursue', 2), ('pursue', 3)], 'chase': [('chase', 0), ('chase', 1), ('chase', 2)],
    'knock': [('knock', 1), ('knock', 2)], 'defeat': [('defeat', 0), ('defeat', 1), ('defeat', 2)], 'patrol': [('patrol', 0), ('patrol', 1), ('patrol', 2)],
    'taunt': [('taunt', 0), ('taunt', 1)], 'kneel': [('stagger', 1), ('getup', 0)],
}


# ---- 2026-12-14 の 96 コマ: 組の名前 → [マスの番号 …]（数は前の MAP と同じ）----
NEW_SHEET = os.path.join('帝国', '帝国騎士_ドット絵と動作プレビュー', '帝国騎士_96コマ_ゲーム用.png')
CW, CH, FOOT = 128, 96, 87
CELLS = {
    'idle': [0, 1, 2, 3], 'stance': [4, 5, 6], 'walk': [8, 9, 10, 11], 'run': [12, 13, 14, 15],
    'stop': [28], 'slide': [28, 29], 'dash': [24, 25, 26], 'dodge': [25, 26], 'pursue': [24, 25, 26, 27], 'step': [24, 26],
    'jump': [16, 17, 18, 19, 21], 'djump': [19, 18, 19], 'land': [22, 23, 4],
    'airatk': [65, 66, 67],          # シートに空中の技は無い → 横薙ぎで代わり
    'atk': [64, 65, 66, 70, 68],     # 横薙ぎ 3 コマ + 重撃の振り下ろし・溜め
    'combo': [72, 73, 74, 75],       # 闇払い（低く薙ぐ）
    'moon': [69, 70, 71],            # 重撃: 振りかぶる → 振り下ろす → 地面へ
    'senpu': [76, 77, 78, 79], 'spin': [77, 78, 79],      # 盾回転撃
    'leap': [16, 18, 69, 71],        # 跳びかかり: かがむ → 跳ぶ → 振りかぶる → 叩きつける
    'awaken': [88, 89, 90, 91],      # 瘴気解放
    'wave': [92, 93, 94],            # 衝撃波
    'thrust': [7, 26],               # シートに突きは無い → 低い構え → 急追（突っこむ）で代わり（弩の騎士の狙いも、このコマ）
    'guard': [32, 33], 'bash': [44, 45, 46, 47], 'chase': [40, 41, 42],      # 防御 / 盾打ち / 防御前進
    'hurt': [48, 49], 'hurtbig': [50, 51], 'knock': [52, 53], 'defeat': [55, 58, 59],
    'down': [59, 58, 60], 'kneel': [57, 62],      # ひざをつく（崩落の 2 コマめ）→ 立ち上がりかけ（復帰）
    'event': [81, 82], 'taunt': [84, 85], 'patrol': [80, 81, 82],      # 帝国敬礼 / 捕捉（目が光る）
}


def new_frames():
    """96 コマのシートから CELLS のコマを切り出し、1 枚に詰める。基準点はマスの足もと（どのコマも同じ点）"""
    a = np.asarray(Image.open(os.path.join(SOURCE_ART, NEW_SHEET)).convert('RGBA')).copy()
    al = a[..., 3].astype(int); al = np.where(al < 24, 0, np.where(al >= 208, 255, (al + 8) // 16 * 16))
    a[..., 3] = al.astype(np.uint8); a[al == 0] = 0
    cols = np.nonzero((a[0:CH, 0:CW, 3] > 0)[FOOT - 5:FOOT].any(axis=0))[0]
    ax = int(round((cols[0] + cols[-1]) / 2.0))      # 待機の 1 コマめの両足のまん中
    cells = {}
    for ns in CELLS.values():
        for n in ns:
            if n in cells: continue
            c = a[(n // 8) * CH:(n // 8 + 1) * CH, (n % 8) * CW:(n % 8 + 1) * CW]
            ys, xs = np.nonzero(c[..., 3] > 0); x0, x1, y0, y1 = xs.min(), xs.max() + 1, ys.min(), ys.max() + 1
            cells[n] = (Image.fromarray(c[y0:y1, x0:x1].copy(), 'RGBA'), ax - int(x0), FOOT - int(y0))
    W = 1024; x = y = 1; rowh = 0; pos = {}
    for n in sorted(cells, key=lambda k: -cells[k][0].height):
        im = cells[n][0]
        if x + im.width + 1 > W: x = 1; y += rowh + 1; rowh = 0
        pos[n] = (x, y); x += im.width + 1; rowh = max(rowh, im.height)
    atlas = Image.new('RGBA', (W, y + rowh + 1), (0, 0, 0, 0))
    for n, (im, ox, oy) in cells.items(): atlas.paste(im, pos[n])
    frames = {g: [[pos[n][0], pos[n][1], cells[n][0].width, cells[n][0].height, cells[n][1], cells[n][2]] for n in ns] for g, ns in CELLS.items()}
    return atlas, frames, len(cells)


def to_gold(rgba):
    """紫の光（赤と青が強く、緑が弱い、明るい画素）を金色に替える"""
    a = rgba.astype(int); r, g, b = a[..., 0], a[..., 1], a[..., 2]
    purple = (b > 110) & (r > 90) & (g < r - 20) & (g < b - 30) & (rgba[..., 3] > 0)
    lum = (r + g + b) / 3.0
    a[..., 0] = np.where(purple, np.clip(lum * 1.35 + 40, 0, 255), r)
    a[..., 1] = np.where(purple, np.clip(lum * 1.05 + 18, 0, 255), g)
    a[..., 2] = np.where(purple, np.clip(lum * 0.35, 0, 255), b)
    return a.astype(np.uint8)


def cut_one(a, ca, cb, y0, y1):
    """[ca, cb) × [y0, y1) の 1 コマを切りぬく。黒い鎧は背景の紺に近いので、明るさでなく「ふちからたどれる、背景の色に近い画素」を背景にする"""
    c = a[y0:y1, ca:cb].astype(int); h, w = c.shape[:2]
    brd = np.concatenate([c[0], c[-1], c[:, 0], c[:, -1]]); bg = np.median(brd, axis=0)
    r, g, b = c[..., 0], c[..., 1], c[..., 2]
    line = (b > 110) & (g > 80) & (r < 110) & (b > r + 40)      # 区画の水色の線・床の線
    near = (np.abs(c - bg).sum(axis=2) < 34) | line
    bgm = np.zeros((h, w), bool); st = [(y, x) for y in range(h) for x in (0, w - 1)] + [(y, x) for x in range(w) for y in (0, h - 1)]
    while st:
        y, x = st.pop()
        if 0 <= y < h and 0 <= x < w and near[y, x] and not bgm[y, x]:
            bgm[y, x] = True; st += [(y + 1, x), (y - 1, x), (y, x + 1), (y, x - 1)]
    fg = ~bgm & ~line
    lab, sizes = T.components(fg)
    if not sizes: return None
    big = max(sizes)[0]; keep = np.zeros_like(fg)
    for area, k in sizes:
        sel = lab == k; ys, xs = np.nonzero(sel)
        if area < 12: continue
        if ys.max() < h - 26 and area < big * 0.25: continue      # 上に浮いた小さなもの（①②③の印・文字のかけら）
        if (ys.max() - ys.min()) <= 2 and area < 60: continue      # 細い横線
        keep |= sel
    # 下のほうの、床の線（青っぽい細い横線）の行を落とす
    blu = (b > r + 22) & (b > g + 8)
    for y in range(h - 1, max(-1, h - 9), -1):
        row = keep[y]; n = row.sum()
        if n == 0: continue
        if (blu[y] & row).sum() >= 0.6 * n or n >= 0.75 * w: keep[y] = False
        else: break
    lab, sizes = T.components(keep)      # 線を落としたあとに残る、小さなかけら
    for area, k in sizes:
        if area < 10: keep[lab == k] = False
    rgba = np.dstack([np.clip(c, 0, 255), np.where(keep, 255, 0)]).astype(np.uint8)
    rgba, _ = T.trim(rgba)
    return rgba


def cut_all(a):
    out = {}
    for name, (x0, x1, y0, y1, n) in SEC.items():
        out[name] = [cut_one(a, ca, cb, y0, y1) for (ca, cb) in T.split_cols(a, x0, x1, y0, y1, n)]
    return out


def foot(rgba):
    al = rgba[..., 3] > 0; h = al.shape[0]
    low = al[int(h * 0.75):]
    xs = np.nonzero(low.any(axis=0))[0]
    cx = int(round((xs[0] + xs[-1]) / 2.0)) if len(xs) else al.shape[1] // 2
    return cx, h


def main():
    chk = sys.argv[1] if len(sys.argv) > 1 else None
    atlas, frames, ntiles = new_frames()      # 2026-12-14: 96 コマのシートから（前の cut_all・MAP は使わない）
    q = atlas.quantize(colors=256, method=Image.FASTOCTREE, dither=Image.NONE)      # 2026-12-14: 色を 256 に減らして軽く（96 コマの絵は色が多い）
    arr = np.asarray(q.convert('RGBA')).copy(); arr[arr[..., 3] == 0] = 0
    buf = io.BytesIO(); Image.fromarray(arr, 'RGBA').save(buf, 'WEBP', lossless=True, quality=100, method=6)
    # 会話の顔: シートの「表情アイコン」（左下。1 枚 約 77x104、88 ドットおき）
    faces = {}
    src = Image.open(os.path.join(SOURCE_ART, SHEET)).convert('RGBA')
    for i, name in enumerate(['normal', 'anger', 'scorn', 'surprise', 'hurt']):
        x0 = int(22 + i * 88.3) + 3
        ic = Image.fromarray(to_gold(np.array(src.crop((x0, 778, x0 + 77, 882)))), 'RGBA')
        ic = ic.resize((int(ic.width * 204 / ic.height), 204), Image.LANCZOS)
        al = np.array(ic)
        for k in range(14):      # 左右の端を、なめらかに透かす
            al[:, k, 3] = al[:, k, 3].astype(int) * k // 14; al[:, -1 - k, 3] = al[:, -1 - k, 3].astype(int) * k // 14
        cv = Image.new('RGBA', (300, 204), (0, 0, 0, 0)); cv.paste(Image.fromarray(al, 'RGBA'), ((300 - al.shape[1]) // 2, 0))
        b2 = io.BytesIO(); cv.save(b2, 'WEBP', quality=86); faces[name] = 'data:image/webp;base64,' + base64.b64encode(b2.getvalue()).decode()
    js = ('// make_kknight.py が作るファイル（手で編集しない）。外伝で操作する、騎士だったころの黒瀬の絵と、追っ手の隊長の絵（帝国騎士のスプライトシートから。色はシートのまま）\n'
          '// 1 コマ = [x, y, 幅, 高さ, 基準 x, 基準 y]（足もと）。紅・蒼と同じく 0.5 倍で描く。2026-12-14 からユーザーが描き直した 96 コマ。faces = 会話の顔（前のシートの表情を金色に替えたもの）\n'
          'window.REBELL_KKNIGHT = { img: "data:image/webp;base64,' + base64.b64encode(buf.getvalue()).decode() + '", frames: ' + json.dumps(frames, separators=(',', ':')) + ',\n'
          '  faces: ' + json.dumps(faces, separators=(',', ':')) + ' };\n')
    open(OUT, 'w', encoding='utf-8', newline='\n').write(js)
    print('wrote', OUT, atlas.size, ntiles, 'tiles', len(js) // 1024, 'KB')
    if chk:
        os.makedirs(chk, exist_ok=True)
        # 確認: 組ごとに、基準点（赤い点）つきで並べる
        rows = []
        for g, lst in CELLS.items():
            ims = [atlas.crop((p[0], p[1], p[0] + p[2], p[1] + p[3])) for p in frames[g]]
            hh = max(im.height for im in ims) + 20; ww = sum(im.width + 12 for im in ims) + 90
            r = Image.new('RGB', (ww, hh), (24, 24, 40)); d = ImageDraw.Draw(r); d.text((2, 2), g, fill=(255, 255, 0)); xx = 90
            for im, p in zip(ims, frames[g]):
                r.paste(im, (xx, hh - im.height - 4), im); d.rectangle((xx + p[4] - 1, hh - 6, xx + p[4] + 1, hh - 4), fill=(255, 0, 0)); xx += im.width + 12
            rows.append(r)
        H = sum(r.height for r in rows); Wd = max(r.width for r in rows)
        sh = Image.new('RGB', (Wd, H), (0, 0, 0)); yy = 0
        for r in rows: sh.paste(r, (0, yy)); yy += r.height
        sh.save(os.path.join(chk, 'kknight_frames.png'))
        print('check', os.path.join(chk, 'kknight_frames.png'), sh.size)


if __name__ == '__main__':
    main()

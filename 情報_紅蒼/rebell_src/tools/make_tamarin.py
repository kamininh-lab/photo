# -*- coding: utf-8 -*-
"""新しい仲間「たまりん」（緑の龍の着ぐるみを着て、オレンジの玉に乗った子）のシート 2 枚から、
ドット絵のコマ・会話の絵・ドット表情アイコンを切り出して js/09_tamarin_art.js を作る。
使い方:  python rebell_src/tools/make_tamarin.py [確認用の一覧画像を出すフォルダ]

シート 2 枚（art/source。読むだけ）:
  tamarin-sprites.png（1536x1024）… スプライトシート。基本スプライト（4 方向 x 4 コマ）・モーション・スキル・ドット表情アイコン
  tamarin-faces.png（1672x941） … フェイスカットイン 6 枚。会話の帯の「顔」の枠 450x306（横 3 : 縦 2）に合わせて切り出す

ドット絵のコマ（35 枚）:
  このシートの背景は、黒瀬・大森・咲のシートよりずっと暗い紺 (1,14,32) で、黒いふちどり・にじみと色で分けられない。
  そこで主人公と同じやり方（sprite_tools.cutout: はっきり色のついた画素 = 体、まわり 1 ドットをふちどりにする）で抜く。
  ちがうのは、切り出しの前に、シートの写しを手直しすること:
    mask  … 体にくっつくエフェクト（砂けむり・弧・きらきら・「！」）の四角を、背景色で塗る
    fx    … スキルのパネルの青い光・「気配」の紫の光を、色で見分けて背景色で塗る
    hole  … 体に囲まれた背景が真っ黒で、そのままだと黒いかたまりとして残るところを、抜けるようにする（front の 2 コマめ）
    solid … 着ぐるみの目の黒が青っぽく、そのままだと背景と見なされて穴になるところを、残るようにする（skill_manta・skill_wolf）
  1 コマ = [atlas の x, y, 幅, 高さ, 基準点 x, 基準点 y]。基準点は「玉の下の中心」（宙のコマも、そのコマの玉の下）。
  玉の大きさは、並びによって違う（基本 24〜25・待機 28・スキル 28〜32）ので、大きい並びは縮めて、どのコマも直径 25 前後にそろえる。
  絵の 1 ドットはゲームの 0.5 ドット（主人公と同じ細かい層に、0.5 倍で描く。玉こみの背丈が 30〜34 ドット）。
会話の絵（450x306）: normal 通常(決め顔) / smile にっこり / surprise 驚き / think 考える / fight やるぞ！ / mystery 謎めいた微笑み
ドット表情アイコン（16 個）: 枠ごと切り出し、枠の線の外は透明にして、横 1 列に並べる（シューティングの HUD の小さな顔に使う）
入れないもの: 「真の姿（シルエット）」「秘めた力…？」の影と、紫の龍（物語で、正体をぼかすため）
"""
import os, sys
sys.dont_write_bytecode = True      # 下の 3 つを読みこむとき、このフォルダに __pycache__ を作らない
import numpy as np
from PIL import Image
import sprite_tools as T
import make_sprites as MS
import make_midboss as MB

HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))      # rebell_src（このスクリプトは rebell_src/tools にある）
SOURCE_ART = os.path.join(os.path.dirname(HERE), 'art', 'source')
SHEET = 'tamarin-sprites.png'      # もとの名前は D6FEDBE0-….png
FACES = 'tamarin-faces.png'      # もとの名前は E4774787-….png（同じ中身の写しが 2 つあったが、2026-11-30 の整理で消した）
OUT = os.path.join(HERE, 'js', '09_tamarin_art.js')
BG = (1, 14, 32)            # パネルの中の背景色（紺）。mask・fx の塗りつぶしに使う
OUTLINE = np.array(T.OUTLINE, np.uint8)
SCALE = 0.5                 # ゲームで描くときの倍率（絵の 1 ドット = ゲームの 0.5 ドット）
BALL = 25                   # そろえたあとの、玉の直径（絵のドット数。ふちどりは含まない）
ATLAS_W = 512
COLORS = 128                # コマの絵の色数


# ---------------------------------------------------------------- ドット絵のコマ
def green_mask(c):
    r, g, b = c[..., 0].astype(int), c[..., 1].astype(int), c[..., 2].astype(int)
    return (g > r + 25) & (g > b + 25) & (g > 80)


def ball_mask(c):
    r, g, b = c[..., 0].astype(int), c[..., 1].astype(int), c[..., 2].astype(int)
    return (r > 170) & (g > 70) & (g < 215) & (b < 90) & (r - g > 35)


def tamarin_body(c):
    """体の色: 緑の着ぐるみ と オレンジの玉（体のかたまりを選ぶためだけに使う）"""
    return green_mask(c) | ball_mask(c)


def fx_blue(c):
    """スキルのパネルの青い光（暗い青〜青。緑が弱い）。しっぽの先の水色のうつわ（緑が強い）は残る"""
    r, g, b = c[..., 0].astype(int), c[..., 1].astype(int), c[..., 2].astype(int)
    return (r < 60) & (b > 50) & (g < 0.45 * b + 10)


def fx_purple(c):
    """「気配」の紫の光（藍〜紫〜桃色）"""
    r, g, b = c[..., 0].astype(int), c[..., 1].astype(int), c[..., 2].astype(int)
    return (b > 50) & (g < 0.5 * b) & (b >= r - 40)


FX = {'blue': fx_blue, 'purple': fx_purple}

# 段の帯（y0, y1）: 見出しの文字・パネルの線・上下のコマにかからない範囲
BAND = {
    'front': (92, 164), 'right': (164, 233), 'left': (234, 304), 'back': (304, 380),
    'motion': (484, 562),
    'skill1': (694, 778), 'skill2': (880, 962),
}
B4 = [(1262, 1328), (1328, 1394), (1394, 1458), (1458, 1520)]      # 基本スプライトの 4 列（4 段とも同じ）
# グループ名: (帯, [(xa, xb, {コマのオプション})…], {並び全体の指定})
#   コマのオプション: mask=[(x0, y0, x1, y1)…] 切り出しの前に背景色で塗る四角（シートの座標。x1・y1 は含まない）,
#                    fx='blue'|'purple' 色で見分けて背景色で塗る, y0・y1=帯の上書き,
#                    hole=[四角…] 体に囲まれた背景が、黒いかたまりとして残るところ（四角の中の暗い画素を抜く）,
#                    solid=[四角…] 着ぐるみの目の黒が、背景と見まちがえられて穴になるところ（四角の中の暗い画素を絵として残す）
#   並び全体の指定:   k=玉の大きさをそろえるための縮める倍率（無ければ等倍）
CFG = {
    # --- 基本スプライト（4 方向 x 4 コマ）---
    'front': ('front', [B4[0], B4[1] + ({'hole': [(1366, 121, 1378, 132)]},), B4[2], B4[3]]),      # 2 コマめだけ、頭としっぽのあいだの背景が真っ黒で、そのままだと埋まる
    'right': ('right', B4),
    'left': ('left', B4),
    'back': ('back', B4),
    # --- モーション ---
    'idle': ('motion', [(334, 396), (411, 475)], {'k': 0.88}),                                           # 待機（ゆらぎ）。玉の直径 28
    'walk': ('motion', [(508, 559, {'mask': [(500, 532, 517, 558)]}),                                   # 移動（歩行）。左下の砂けむりを塗る
                        (562, 617, {'mask': [(560, 537, 574, 558)]}),
                        (620, 676, {'mask': [(618, 538, 631, 558)]})]),
    'jump': ('motion', [(707, 758, {'mask': [(698, 532, 714, 562), (752, 536, 762, 546), (746, 552, 762, 564)]}),      # 0 = 踏み切り・着地（砂けむりを塗る）
                        (782, 841, {'y0': 473, 'y1': 530, 'mask': [(776, 515, 791, 546), (819, 520, 846, 546)]})]),    # 1 = 宙（青い弧 2 本と雲を塗る）。帯は 473〜530: 484 からだと角の先が切れ、531 以上だと玉の下に 1 ドットのとげが出る
    'damage': ('motion', [(893, 953, {'mask': [(886, 510, 900, 528)]}),                                 # ダメージ（被弾）。黄色いきらきらを塗る
                          (965, 1024, {'mask': [(1007, 480, 1034, 506), (1016, 500, 1034, 510)]})]),
    'heal': ('motion', [(1052, 1111), (1134, 1191)]),                                                   # 回復（サポート）。緑の「＋」と粒は、体から離れているので落ちる
    'cheer': ('motion', [(1222, 1280), (1290, 1349, {'y0': 495, 'mask': [(1286, 503, 1297, 512), (1340, 502, 1352, 512)]})]),      # 応援（バフ）・よろこぶ。「！」の粒を塗る
    'aura': ('motion', [(1420, 1480, {'fx': 'purple', 'y0': 482, 'y1': 556})]),                           # 気配（謎の力）。紫の光と輪は入れない
    # --- スキル（召喚のポーズ。右に出る召喚獣のほうを向く）---
    'skill_manta': ('skill1', [(38, 106, {'fx': 'blue', 'solid': [(67, 713, 80, 723)]})], {'k': 0.78}),      # 海の召喚（マンタ）。玉の直径 31。着ぐるみの目の黒が青っぽく、そのままだと穴になる
    'skill_wolf': ('skill1', [(316, 386, {'fx': 'blue', 'solid': [(346, 713, 361, 723)]})], {'k': 0.78}),    # 獣の呼び出し（狼）。31。同じく、着ぐるみの目
    'skill_snake': ('skill1', [(586, 652, {'fx': 'blue'})], {'k': 0.78}),                                # 爬虫類の援護（蛇）。32
    'skill_heal': ('skill2', [(32, 94, {'fx': 'blue', 'y0': 884})], {'k': 0.85}),                        # 大海の加護（回復）。29
    'skill_pack': ('skill2', [(302, 362, {'fx': 'blue', 'y1': 956})], {'k': 0.865}),                     # 群れの援軍（複合召喚）。28
}
# 並びの仲間分け（js の groups）と、絵の向き（js の facing。1 = 右向き、-1 = 左向き、0 = 正面・後ろ）
GROUPS = [('base', ['front', 'right', 'left', 'back']),
          ('motion', ['idle', 'walk', 'jump', 'damage', 'heal', 'cheer', 'aura']),
          ('skill', ['skill_manta', 'skill_wolf', 'skill_snake', 'skill_heal', 'skill_pack'])]
FACING = {'front': 0, 'right': 1, 'left': -1, 'back': 0, 'idle': 0, 'walk': 1, 'jump': 1, 'damage': 0, 'heal': 0, 'cheer': 0, 'aura': 0,
          'skill_manta': 1, 'skill_wolf': 1, 'skill_snake': 1, 'skill_heal': 1, 'skill_pack': 1}


def prep(a0, xa, xb, y0, y1, o):
    """mask・fx・hole・solid を当てたシートの写しを返す"""
    if not (o.get('mask') or o.get('fx') or o.get('hole') or o.get('solid')):
        return a0
    a = a0.copy()
    for (mx0, my0, mx1, my1) in o.get('mask', []):
        a[my0:my1, mx0:mx1] = BG
    if o.get('fx'):
        win = a[y0:y1, xa:xb]
        win[FX[o['fx']](win)] = BG
    for (hx0, hy0, hx1, hy1) in o.get('hole', []):          # 暗い画素を背景色そのものにする → cutout が「囲まれた背景」と見て、抜く
        win = a[hy0:hy1, hx0:hx1]
        win[~T.fg_mask(win)] = BG
    for (sx0, sy0, sx1, sy1) in o.get('solid', []):         # 暗い画素の青みを落とす → cutout が背景と見まちがえず、絵として埋める
        win = a[sy0:sy1, sx0:sx1]; d = ~T.fg_mask(win)
        win[d, 2] = np.minimum(win[d, 2], 20)
    return a


def resize_body(rgba, k, flt=Image.LANCZOS):
    """コマを k 倍に縮める。ふちどり（外がわ 1 ドット）は縮めずに外し、縮めた体のまわりへ引き直す（等倍のコマと同じ、1 ドットのふちどりになる）"""
    al = rgba[..., 3] > 0
    ring = al & np.all(rgba[..., :3] == OUTLINE, axis=-1)
    body = al & ~ring
    ys = np.nonzero(body.any(axis=1))[0]; xs = np.nonzero(body.any(axis=0))[0]
    c = rgba[ys[0]:ys[-1] + 1, xs[0]:xs[-1] + 1].astype(np.float32); m = body[ys[0]:ys[-1] + 1, xs[0]:xs[-1] + 1].astype(np.float32)
    h, w = m.shape
    nw, nh = max(1, int(round(w * k))), max(1, int(round(h * k)))
    pre = np.concatenate([c[..., :3] * m[..., None], m[..., None] * 255.0], axis=-1)      # 透明なところの色がにじまないよう、不透明度を掛けてから縮める
    ch = [np.asarray(Image.fromarray(np.ascontiguousarray(pre[..., i]), 'F').resize((nw, nh), flt)) for i in range(4)]
    a2 = np.clip(ch[3], 0, 255) / 255.0
    ok = a2 >= 0.5
    out = np.zeros((nh + 2, nw + 2, 4), np.uint8)
    for i in range(3):
        out[1:-1, 1:-1, i] = np.clip(np.round(np.where(ok, ch[i] / np.maximum(a2, 1e-3), 0)), 0, 255)
    b2 = np.zeros((nh + 2, nw + 2), bool); b2[1:-1, 1:-1] = ok
    r2 = T.dilate(b2) & ~b2
    out[..., 3] = (b2 | r2) * 255
    out[r2, :3] = OUTLINE
    return T.trim(out)[0]


def ball_x(rgba):
    """玉の中心の x（コマの左端から）。絵の下のほうは玉だけなので、下から 2〜9 行めの、左右の端のまん中をとる"""
    al = rgba[..., 3] > 0; h = al.shape[0]; mids = []
    for j in range(2, 10):
        xs = np.nonzero(al[h - 1 - j])[0]
        mids.append((xs[0] + xs[-1] + 1) / 2.0)
    return float(np.median(mids))


def ball_size(rgba):
    """玉の直径（橙色のいちばん大きなかたまりの幅。ふちどりは含まない）。確認用（体が玉にかぶさるコマでは、2〜3 小さく出る）"""
    bm = ball_mask(rgba[..., :3]) & (rgba[..., 3] > 0)
    lab, sizes = T.components(bm)
    if not sizes:
        return 0
    xs = np.nonzero((lab == max(sizes)[1]).any(axis=0))[0]
    return int(xs[-1] - xs[0] + 1)


def extract(cfg=CFG, scale=True):
    """コマを切り出す → {グループ名: [{'img': RGBA, 'ox', 'oy', 'box': シートの中の範囲, 'k': 縮めた倍率}…]}"""
    a0 = T.load(os.path.join(SOURCE_ART, SHEET))
    frames = {}
    for name, c in cfg.items():
        band, items = c[0], c[1]; gopt = c[2] if len(c) > 2 else {}
        k = gopt.get('k', 1.0) if scale else 1.0
        got = []
        for it in items:
            xa, xb = it[0], it[1]; o = it[2] if len(it) > 2 else {}
            y0, y1 = o.get('y0', BAND[band][0]), o.get('y1', BAND[band][1])
            a = prep(a0, xa, xb, y0, y1, o)
            box = T.tight_box(a, xa, xb, y0, y1)
            if box is None:
                raise SystemExit('空のコマ: %s %s' % (name, (xa, xb)))
            rgba, (ox, oy) = T.cutout(a, box, xlim=(xa, xb), ylim=(y0, y1), solo=True, body_mask=tamarin_body)
            rgba, (dx, dy) = T.trim(rgba)
            src = [ox + dx, oy + dy, ox + dx + rgba.shape[1], oy + dy + rgba.shape[0]]
            for kind in ('hole', 'solid'):      # 手直しが効いたか: hole の四角には透明な画素があり、solid の四角には無い
                for (qx0, qy0, qx1, qy1) in o.get(kind, []):
                    part = rgba[max(0, qy0 - src[1]):max(0, qy1 - src[1]), max(0, qx0 - src[0]):max(0, qx1 - src[0]), 3]
                    if part.size == 0 or (part == 0).any() != (kind == 'hole'):
                        raise SystemExit('%s の指定が効いていない: %s %s' % (kind, name, (qx0, qy0, qx1, qy1)))
            if k != 1.0:
                rgba = resize_body(rgba, k)
            h, w = rgba.shape[:2]
            got.append({'img': rgba, 'ox': int(np.floor(ball_x(rgba) + 0.25)), 'oy': h, 'off': 0, 'box': src, 'k': k, 'o': o})
        frames[name] = got
    return frames


# ---------------------------------------------------------------- 会話の絵（フェイスカットインのシート）
# どれも横 : 縦 = 450 : 306。顔が枠のまん中に来て、ラベルの札も、斜めの仕切りの線も入らない範囲
PICS = {'normal': (74, 178, 486, 458),          # 通常（決め顔）
        'smile': (627, 178, 1039, 458),         # にっこり（足りない表情の代わりにも使われるので、この名前で必ず入れる）
        'surprise': (1130, 178, 1590, 491),     # 驚き（左上の「!?」まで入れる）
        'think': (100, 596, 500, 868),          # 考える（左上に、考えごとの吹き出しの右はしが入る）
        'fight': (643, 592, 1055, 872),         # やるぞ！
        'mystery': (1126, 690, 1426, 894)}      # 謎めいた微笑み（顔がパネルの左に寄っているので、小さく切って 1.5 倍にする。右上の紫の龍は入れない）
PIC_SIZE = (450, 306)
PIC_Q = 86


def pictures():
    src = Image.open(os.path.join(SOURCE_ART, FACES)).convert('RGB')
    return {k: src.crop(b).resize(PIC_SIZE, Image.LANCZOS) for k, b in PICS.items()}


# ---------------------------------------------------------------- ドット表情アイコン（UI 用。4 段 x 4 列）
# 名前（絵を見て付けたもの。シートにラベルは無い）: 枠の線（明るい芯）のいちばん外の画素 (左, 上, 右, 下)。並べる順は、ふつうの顔（normal）を先頭に
# 枠は、角を 7 ドット切り落とした八角形。大きさは 70〜72 x 74〜76 と、1 個ずつ少し違う
ICONS = [('normal', (858, 811, 929, 884)),         # ふつう
         ('kiri', (859, 638, 929, 711)),           # きりっ
         ('laugh', (940, 638, 1010, 711)),         # 大笑い
         ('surprise', (1020, 638, 1090, 711)),     # 驚き（!!）
         ('question', (1101, 637, 1171, 711)),     # はてな（?）
         ('smile', (858, 723, 929, 798)),          # ほほえみ
         ('cry', (940, 723, 1009, 798)),           # 泣き
         ('flustered', (1020, 723, 1090, 798)),    # あせり（>< と ?）
         ('joy', (1101, 723, 1171, 798)),          # よろこび（?）
         ('wink_laugh', (940, 811, 1010, 884)),    # 笑い（><）
         ('sweat', (1020, 811, 1090, 884)),        # 汗（>< と、しずく）
         ('wink', (1101, 811, 1171, 884)),         # ウインク
         ('angry', (858, 897, 929, 972)),          # むっ
         ('fired_up', (940, 897, 1010, 972)),      # やる気（青い目）
         ('sleep', (1020, 897, 1090, 972)),        # ねむり（Zz）
         ('mystery', (1101, 897, 1171, 972))]      # 謎（暗い顔に、紫に光る目）
ICON_CUT = 7                # 枠の角の切り落とし
ICON_FRAME = (72, 76)       # 枠のいちばん大きいもの。小さい枠は、この中のまん中に置く（枠のふちのずれは 1 ドットまで）
ICON_PAD = 2                # 枠のまわりの余白。右上の記号（? !! Zz しずく）は、枠の箱から 1 ドットまでしか、はみ出さない
ICON_SIZE = (ICON_FRAME[0] + ICON_PAD * 2, ICON_FRAME[1] + ICON_PAD * 2)
ICON_LINE = 200             # 枠の線・記号と見なす明るさ（色の最大値）。枠の外の水色の光は、これより暗い（150 だと、明るい背景で光の切れ端が見える）
ICON_COLORS = 256           # アイコンの絵の色数（暗い顔の「謎」は、128 色だと紫のぼかしに段が出る）


def icon_tile(a, box):
    """アイコンを 1 個、枠ごと切り出す（枠の線の外は透明。切り落とした角にかかる記号は残す）→ ICON_SIZE の RGBA"""
    L, Tp, R, Bt = box; W, H = ICON_SIZE; C = ICON_CUT
    w, h = R - L, Bt - Tp
    fx = ICON_PAD + (ICON_FRAME[0] - (w + 1)) // 2; fy = ICON_PAD + (ICON_FRAME[1] - (h + 1)) // 2      # ます目の中の、枠の左上
    c = a[Tp - fy:Tp - fy + H, L - fx:L - fx + W]
    yy, xx = np.mgrid[0:H, 0:W]; u = xx - fx - 1; v = yy - fy - 1; w2, h2 = w - 2, h - 2
    inner = (u >= 0) & (u <= w2) & (v >= 0) & (v <= h2) & (u + v >= C) & ((w2 - u) + v >= C) & (u + (h2 - v) >= C) & ((w2 - u) + (h2 - v) >= C)      # 枠の八角形の 1 ドット内がわ。ここは必ず残す
    # その外では、暗い画素（まわりの紺・枠の外の光・記号の外がわのふち）を、ます目のふちからたどって透明にする。線が 1 ドットずれていても、線に沿って切れる
    soft = np.ones((H + 2, W + 2), bool); soft[1:-1, 1:-1] = (c.max(-1) <= ICON_LINE) & ~inner
    lab, sizes = T.components(soft)
    keep = (lab != lab[0, 0])[1:-1, 1:-1]
    lab, sizes = T.components(keep)
    keep = lab == lab[fy + h // 2, fx + w // 2]      # 枠とつながっているものだけ（離れた光の粒は捨てる）
    if keep[0].any() or keep[-1].any() or keep[:, 0].any() or keep[:, -1].any():
        raise SystemExit('アイコンが、ます目からはみ出している: %s' % (box,))
    out = np.zeros((H, W, 4), np.uint8)
    out[..., :3] = np.clip(c, 0, 255); out[..., 3] = keep * 255
    out[~keep] = 0
    return out


def icon_strip():
    """16 個を横 1 列に並べる → RGBA の Image"""
    a = T.load(os.path.join(SOURCE_ART, SHEET))
    W, H = ICON_SIZE
    strip = np.zeros((H, W * len(ICONS), 4), np.uint8)
    for i, (name, box) in enumerate(ICONS):
        strip[:, i * W:(i + 1) * W] = icon_tile(a, box)
    return Image.fromarray(strip, 'RGBA')


# ---------------------------------------------------------------- まとめて js にする
def build():
    """js の中身（文字列）と、確認用の部品を返す"""
    frames = extract()
    if sorted(n for g, ns in GROUPS for n in ns) != sorted(frames) or sorted(FACING) != sorted(frames):
        raise SystemExit('GROUPS・FACING の名前が、CFG のグループ名と合っていない')
    atlas = MS.pack(frames, ATLAS_W)
    table = ', '.join('%s: [%s]' % (k, ', '.join('[%d,%d,%d,%d,%d,%d]' % (f['x'], f['y'], f['img'].shape[1], f['img'].shape[0], f['ox'], f['oy']) for f in fs)) for k, fs in frames.items())
    uri, size, kind = MS.encode(atlas, COLORS, True)
    pics = pictures()
    pl = ',\n    '.join('%s: "%s"' % (k, MB.data_uri(v, 'WEBP', quality=PIC_Q, method=6)[0]) for k, v in pics.items())
    strip = icon_strip()
    iuri, isize, ikind = MS.encode(strip, ICON_COLORS, True)

    def names(lst):
        return '[' + ', '.join('"%s"' % n for n in lst) + ']'
    groups = ', '.join('%s: %s' % (g, names(ns)) for g, ns in GROUPS)
    facing = ', '.join('%s: %d' % (k, FACING[k]) for k in frames)
    text = ('// make_tamarin.py が生成したファイル（手で編集しない）。新しい仲間「たまりん」の、ドット絵のコマ・ドット表情アイコン・会話のカットインの絵\n'
            '// 1 コマ = [x, y, 幅, 高さ, 基準点 x, 基準点 y]。基準点は、玉の下の中心。絵の 1 ドットはゲームの %s ドット（scale）\n'
            '//   front・right・left・back = 基本の 4 方向（各 4 コマ）、idle 待機 / walk 歩行 / jump（0 = 踏み切り・着地、1 = 宙）/ damage 被弾 / heal 回復 / cheer 応援・よろこぶ / aura 気配、skill_… = 召喚のポーズ\n'
            '//   ball = 玉の直径（どのコマも、この大きさにそろえてある）、groups = 並びの仲間分け、facing = 絵の向き（1 = 右向き、-1 = 左向き、0 = 正面・後ろ）\n'
            '// icons = ドット表情アイコンを横 1 列に並べた絵（1 個が iconSize、順番は iconNames。枠ごと入っていて、枠の外は透明。まわりに %d ドットの余白）\n'
            '// pics = 会話の絵（%dx%d）: normal 通常（決め顔）/ smile にっこり / surprise 驚き / think 考える / fight やるぞ！ / mystery 謎めいた微笑み\n'
            'window.REBELL_TAMARIN = {\n  img: "%s",\n  frames: { %s },\n  scale: %s,\n  ball: %d,\n  groups: { %s },\n  facing: { %s },\n'
            '  icons: "%s",\n  iconSize: [%d, %d],\n  iconNames: %s,\n  pics: {\n    %s\n  }\n};\n'
            % (SCALE, ICON_PAD, PIC_SIZE[0], PIC_SIZE[1], uri, table, SCALE, BALL, groups, facing, iuri, ICON_SIZE[0], ICON_SIZE[1], names([n for n, b in ICONS]), pl))
    balls = [ball_size(f['img']) for fs in frames.values() for f in fs]      # そろえたあとの玉の直径（22〜26 に収まっていれば、そろっている）
    info = 'frames %d (ball %d-%d)  atlas %dx%d %d colors %s %d KB / icons %d (%dx%d) %s %d KB / pics %d' % (
        sum(len(v) for v in frames.values()), min(balls), max(balls), atlas.size[0], atlas.size[1], COLORS, kind, size // 1024,
        len(ICONS), ICON_SIZE[0], ICON_SIZE[1], ikind, isize // 1024, len(pics))
    return text, {'frames': frames, 'atlas': atlas, 'pics': pics, 'strip': strip, 'info': info}


def main():
    dbg = sys.argv[1] if len(sys.argv) > 1 else None
    text, parts = build()
    old = None
    if os.path.exists(OUT):
        with open(OUT, encoding='utf-8', newline='') as f:
            old = f.read()
    if old == text:
        print('変更なし（書きこまない）:', OUT)
    else:
        with open(OUT, 'w', encoding='utf-8', newline='\n') as f:
            f.write(text)
    print(parts['info'], '->', OUT, os.path.getsize(OUT) // 1024, 'KB')
    if dbg:
        MB.contact(parts['frames'], os.path.join(dbg, 'contact_tamarin.png'))
        parts['atlas'].save(os.path.join(dbg, 'atlas_tamarin.png'))
        parts['strip'].save(os.path.join(dbg, 'icons_tamarin.png'))
        names = list(parts['pics'])
        sh = Image.new('RGB', (PIC_SIZE[0] * 3, PIC_SIZE[1] * 2))
        for i, k in enumerate(names):
            sh.paste(parts['pics'][k], ((i % 3) * PIC_SIZE[0], (i // 3) * PIC_SIZE[1]))
        sh.save(os.path.join(dbg, 'tamarin_pics.png'))


if __name__ == '__main__':
    main()

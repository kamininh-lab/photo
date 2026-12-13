# -*- coding: utf-8 -*-
"""「月詠 ルイ」（つくよみ ルイ。青月の使徒）の、立ち姿と会話の絵を切り出して js/09_rui_art.js を作る（2026-12-04。2026-12-13 にドット絵を差しかえ）。
使い方:  python rebell_src/tools/make_rui.py [確認用の一覧画像を出すフォルダ]

  立ち姿・動き … 2026-12-13 にユーザーが作り直したドット絵（「月詠ルイのドット絵を修正したため、こちらで更新してほしい」）。
      art/source/主人公/ChatGPT 画像 2026年12月13日 18_47_17.png ほか 6 枚（どれも 1254x1254・背景は透明・4 列 x 4 段の 16 コマ。1 段 = 1 つの動きの 4 コマ）。
      18_47_31 は 18_47_24 と同じ絵なので使わない。ぜんぶで 24 の動き・96 コマ:
        17 … idle 立ち（3 コマ目は目を閉じる）/ walk 歩き / turn ふり返る（うしろ姿まで）/ wind 風に髪がなびく
        24 … surprise 驚く / think 腕を組んで考える / point 手を上げて、指さす / offer ほほえんで、手をさしのべる
        40 … crescent 三日月をともす / full 青い満月をかかげる / twomoons 紅い月と青い月を、両の手に / tide 潮を呼ぶ
        46 … chest 胸に手をあてる / grief うつむいて、しゃがむ / kneel ひざをつく・すわる / rise 立ちあがる
        53 … run 走る / jump 跳ぶ / spin くるりと回る / vanish 花びらになって消える
        59 … 女神の衣（星の外套）の姿: g_idle 立ち / g_pray 祈る / g_offer 手をさしのべる / g_moon 三日月をかかげる
            （第4章の外伝「月が分かたれた夜」の、青い月の女神。86_twin_draw.js）
      背丈を 62 点にそろえる（梨之迫 ほのかと同じ。ゲームでは 0.5 倍で描く。シートごとに絵の大きさが少しちがうので、シートごとに立ち姿の背丈で合わせる）。
      月や花びらの光のにじみ（半透明）は切り落とす（ゲームの中で光を足す）。
      基準点（足もと）: ふつうは、体の下 1/6 のまん中。歩く・走る・跳ぶは、頭と肩のまん中から決める（足が前後に出ても、体がゆれないように）。
      跳ぶ・消えるは、その段の地面の高さを基準にする（体が浮いて見えるように）。
      前の絵（art/source/主人公/4CB86C9A-9FA2-4007-9E5E-A250299C1283.png の 12 コマ）は、もう使わない。前の名前との対応: calm → wind、smile → offer。
  会話の絵（450x306）… art/source/主人公/B01E2F11-D38D-48F2-8C5A-CA8FAE5F282D.png（1448x1086、背景は透明。4 列 x 2 段の 8 つの顔。前と同じ）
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
SRC = os.path.join(os.path.dirname(HERE), 'art', 'source', '主人公')      # art/source/主人公
FACES = os.path.join(SRC, 'B01E2F11-D38D-48F2-8C5A-CA8FAE5F282D.png')
TARGET_H = 62
PIC_SIZE = (450, 306)
SHEET_NAME = 'ChatGPT 画像 2026年12月13日 18_47_%s.png'      # 「ChatGPT 画像 2026年12月13日 18_47_17.png」など
#   [シートの番号, 4 段の動きの名前, 背丈の基準にするコマ（名前, 番号。None = その段の中央値）]
SHEETS = [
    ('17', ['idle', 'walk', 'turn', 'wind'], ('idle', None)),
    ('24', ['surprise', 'think', 'point', 'offer'], ('surprise', 0)),
    ('40', ['crescent', 'full', 'twomoons', 'tide'], ('crescent', 0)),
    ('46', ['chest', 'grief', 'kneel', 'rise'], ('chest', 0)),
    ('53', ['run', 'jump', 'spin', 'vanish'], ('vanish', 0)),
    ('59', ['g_idle', 'g_pray', 'g_offer', 'g_moon'], ('g_idle', None)),
]
UPPER = ('walk', 'run', 'jump')      # 頭と肩から、基準点の左右を決める動き
GROUND = ('jump', 'vanish')          # その段の地面の高さを、基準点の上下にする動き
#   止め絵にするとき、いちばんその動きらしいコマ（REBELL_RUI.key。書いていない動きは、最後のコマ）
KEY = {'idle': 0, 'walk': 0, 'turn': 2, 'wind': 2, 'think': 3, 'chest': 2, 'run': 0, 'jump': 2, 'spin': 1, 'vanish': 0, 'g_idle': 0, 'g_pray': 2}
FACE_NAMES = [['normal', 'smile', 'serious', 'surprise'], ['sad', 'think', 'warn', 'gentle']]
FACE_X = [(9, 359), (368, 719), (729, 1081), (1090, 1440)]
FACE_Y = [(13, 538), (549, 1077)]


def bands(ix, gap):
    """点のある行（列）の番号を、すきまが gap より大きい所で区切る"""
    out = [[int(ix[0]), int(ix[0])]]
    for v in ix[1:]:
        if v - out[-1][1] > gap: out.append([int(v), int(v)])
        else: out[-1][1] = int(v)
    return out


def grid(a):
    """4 列 x 4 段のコマの箱（左, 上, 右, 下）を、絵のすきまから見つける"""
    m = a[..., 3] > 128
    rows = [b for b in bands(np.where(m.any(1))[0], 1) if b[1] - b[0] > 60]
    assert len(rows) == 4, rows
    out = []
    for y0, y1 in rows:
        cols = [b for b in bands(np.where(m[y0:y1 + 1].any(0))[0], 14) if b[1] - b[0] > 30]
        assert len(cols) == 4, (y0, cols)
        out.append([(x0, y0, x1 + 1, y1 + 1) for x0, x1 in cols])
    return out


def cut(a, box, thr):
    """コマを 1 つ切り出す。返すもの: 絵（RGBA。不透明か透明か）と、本人（いちばん大きなかたまり）と、シートの中での上の端"""
    x0, y0, x1, y1 = box
    c = a[y0:y1, x0:x1]
    m = c[..., 3] > thr
    ys, xs = np.where(m); t, b, l, r = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1
    rgba = np.zeros((b - t, r - l, 4), np.uint8)
    rgba[..., :3] = c[t:b, l:r, :3]; rgba[..., 3] = np.where(m[t:b, l:r], 255, 0)
    body = MS.largest(m)[t:b, l:r]      # 本人。足もとの基準は、月や花びらを入れずに決める
    return rgba, body, y0 + t


def build():
    frames = {}
    for key, names, ref in SHEETS:
        a = np.asarray(Image.open(os.path.join(SRC, SHEET_NAME % key)).convert('RGBA'))
        boxes = grid(a)
        raw = {}
        for r, name in enumerate(names):
            raw[name] = [cut(a, boxes[r][c], 110 if name == 'vanish' and c else 200) for c in range(4)]      # 消えていくコマは、うすい所も残す
        hs = [np.where(b)[0].max() - np.where(b)[0].min() + 1 for _, b, _ in raw[ref[0]]]
        k = TARGET_H / (float(np.median(hs)) if ref[1] is None else float(hs[ref[1]]))
        for name in names:
            fs = raw[name]
            # 本人の下の端（シートの中の高さ）と、足もと・頭と肩のまん中
            info = []
            for f, body, top in fs:
                bys, bxs = np.where(body); foot = bys.max(); h = foot - bys.min() + 1
                low = bxs[bys >= foot - h // 6].mean()
                up = bxs[(bys >= bys.min() + h * 0.08) & (bys <= bys.min() + h * 0.40)].mean()
                info.append((foot, top + foot, low, up, bxs.mean()))
            ground = max(i[1] for i in info)                       # その段の地面（シートの中の高さ）
            shift = float(np.mean([i[2] - i[3] for i in info]))     # 足もと − 頭と肩（その段の平均）
            got = []
            for n, (f, body, top) in enumerate(fs):
                foot, footY, low, up, mid = info[n]
                ax = up + shift if name in UPPER else mid if name == 'vanish' and n else low
                ay = (ground - top) if name in GROUND else foot
                w, h = max(1, round(f.shape[1] * k)), max(1, round(f.shape[0] * k))
                rgb = Image.fromarray(f[..., :3]).resize((w, h), Image.LANCZOS)
                al = Image.fromarray(f[..., 3]).resize((w, h), Image.BOX)
                img = np.dstack([np.asarray(rgb), np.where(np.asarray(al) >= 110, 255, 0).astype(np.uint8)])
                al2 = np.pad(img[..., 3] > 0, 1); edge = np.zeros_like(al2)
                for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)): edge |= np.roll(np.roll(al2, dy, 0), dx, 1)
                edge = edge & ~al2
                out = np.zeros(al2.shape + (4,), np.uint8); out[1:-1, 1:-1] = img
                if not (name == 'vanish' and n >= 2): out[edge, :3] = (14, 10, 40); out[edge, 3] = 255      # ふちどり（光と花びらだけのコマには付けない）
                got.append({'img': out, 'ox': int(round(ax * k)) + 1, 'oy': int(round(ay * k)) + 2})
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


#   コマを選ぶ小さな関数（生成するファイルに、そのまま書きこむ）。age = その動きが始まってからのコマ数、step = 1 コマを見せる長さ
HELPERS = '''  // still(名前) = 止め絵（key のコマ）／ seq(名前, age, step) = 初めから順に出して、最後のコマで止まる ／ loop(名前, age, step) = くり返す
  still: function (n) { var f = this.frames[n]; return f ? f[this.key[n] === undefined ? f.length - 1 : this.key[n]] : null; },
  seq: function (n, age, step) { var f = this.frames[n]; return f ? f[Math.max(0, Math.min(f.length - 1, Math.floor(age / (step || 8))))] : null; },
  loop: function (n, age, step) { var f = this.frames[n]; return f ? f[Math.floor(Math.max(0, age) / (step || 8)) % f.length] : null; },
'''


def main():
    dbg = sys.argv[1] if len(sys.argv) > 1 else None
    frames = build()
    atlas = MSP.pack(frames, 512)
    table = ',\n    '.join('%s: [%s]' % (k, ', '.join('[%d,%d,%d,%d,%d,%d]' % (f['x'], f['y'], f['img'].shape[1], f['img'].shape[0], f['ox'], f['oy']) for f in fs)) for k, fs in frames.items())
    uri, size, kind = MSP.encode(atlas, 224, True)
    pics = faces()
    pl = ',\n    '.join('%s: "%s"' % (k, MB.data_uri(v, 'WEBP', quality=84, method=6)[0]) for k, v in pics.items())
    keys = ', '.join('%s: %d' % kv for kv in KEY.items())
    path = os.path.join(HERE, 'js', '09_rui_art.js')
    with open(path, 'w', encoding='utf-8', newline='\n') as f:
        f.write('// make_rui.py が生成したファイル（手で編集しない）。「月詠 ルイ」（青月の使徒）の立ち姿と、会話のカットインの絵\n'
                '// 1 コマ = [x, y, 幅, 高さ, 基準点 x, 基準点 y]。1 つの動き = 4 コマ（g_ で始まる名前 = 女神の衣の姿）\n'
                'window.REBELL_RUI = {\n  img: "%s",\n  frames: {\n    %s\n  },\n  key: { %s },\n%s  pics: {\n    %s\n  }\n};\n' % (uri, table, keys, HELPERS, pl))
    print('atlas', atlas.size, kind, size // 1024, 'KB ->', path, os.path.getsize(path) // 1024, 'KB')
    print({k: [(f['img'].shape[1], f['img'].shape[0], f['ox'], f['oy']) for f in v] for k, v in frames.items()})
    if dbg:
        MB.contact(frames, os.path.join(dbg, 'contact_rui.png'))
        sh = Image.new('RGB', (450 * 4, 306 * 2))
        for i, k in enumerate(pics):
            sh.paste(pics[k], ((i % 4) * 450, (i // 4) * 306))
        sh.save(os.path.join(dbg, 'rui_pics.png'))


if __name__ == '__main__':
    main()

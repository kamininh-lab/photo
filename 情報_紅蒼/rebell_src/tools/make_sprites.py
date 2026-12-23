# -*- coding: utf-8 -*-
"""紅・蒼のドット絵（ユーザーが細かく直した 96 コマのシート）から、ゲームで使うコマを切り出して js/06_sprites.js を作る。
使い方:  python rebell_src/tools/make_sprites.py [確認用の一覧画像を出すフォルダ]

2026-12-14 に、シートを新しい版に差しかえた（ユーザーの依頼「主人公二人のドット絵を細かく修正したため、ゲーム全体に反映」）。
  シート: 紅_96コマ_ゲーム用.png、蒼も同じ（1024x1152、128x96 のマスが 8 列 x 12 行）。
  並び（シートと同じフォルダの「動作プレビュー.html」による）: 24 の動き x 4 コマ。番号 n のマスは (n % 8, n // 8)。
    0 待機 / 4 構え / 8 歩行 / 12 疾走 / 16・20 ジャンプ（16 しゃがむ 17 踏み切り 18 上昇 19 頂点 20・21 落下 22 着地 23 戻り）
    24 ダッシュ / 28 滑り込み / 32 驚き / 36 照れ / 40 哀しみ / 44 喜び / 48 被弾 / 52 ダウン / 56 復帰 / 60 宝石入手
    64 武器を呼ぶ（紅は大鎌・蒼は霊刀）/ 68 ガード / 72・76 技 1・2 / 80 覚醒 / 84 技 3 / 88 空中技 / 92 勝利
  どのコマも足もとがマスの y=87、体の中心が同じ x に描いてある（プレビューもマスの (64, 87) を基準に描く）。
  そこで切り出しても基準点はマスの同じ点のまま（コマごとに求め直さない）。空中のコマもマスの足もとが基準。
  ゲームが使う組の名前（idle・run・atk など）は前のシートのときのまま。中身を新しいコマに割り当て直した（CFG）。
  前のシートの絵が残っているのは、蒼の合体技のとどめの「光の柱」（pillar。人物の絵ではなくエフェクトだけのコマ）だけ。

1 コマ = [atlas の x, y, 幅, 高さ, 基準点 x, 基準点 y]。シートの 1 ドット = ゲームの 0.5 ドット（前と同じ）。
"""
import base64, io, os, sys
import numpy as np
from PIL import Image, ImageDraw
import art_find
import sprite_tools as T

HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))      # rebell_src（このスクリプトは rebell_src/tools にある）
SHEETS = {
    'kurenai': '紅_96コマ_ゲーム用.png',
    'aoi': '蒼_96コマ_ゲーム用.png',
}
CW, CH = 128, 96          # マスの大きさ
FOOT = 87                 # マスの中の足もとの y（絵のいちばん下の行は 86）

# 組の名前 → [マスの番号 …]。番号の代わりに (番号, {'dy': n}) と書くと、そのコマだけ n ドット持ち上げる。
#   番号の意味（ゲームのどこで使うか）は 50_game.js の curFrame・ATK 表と、ほかのステージの xxxFrame を見て決めた。
#   前のシートでは組ごとにコマの数がちがった。使う側は番号で取るので、数は前と同じにそろえてある（R.frame ははみ出すと最後のコマ）。
COMMON = {
    'idle': [0, 1, 0, 3],              # 待機（2 はまばたき。回して使う所が多く、4 回に 1 回まばたくと多すぎるので入れない）
    'stance': [5, 6, 7],               # 構え（2 = 構えきった形。R.STAND の stance.i）
    'run': [(12, {'dy': 2}), 13, (14, {'dy': 2}), 15],      # 疾走。大きく足を開いたコマは宙に浮いている（プレビューも持ち上げて描く）
    'stop': [9],                       # 止まるときの 1 歩（歩行の、足がそろったコマ）
    'dash': [24, 25, 26],              # 0 = 踏み出し、2 = 走りながらのダッシュ
    'dodge': [25, 26],                 # ダッシュの最中
    'slide': [30, 27],                 # 0 = 滑りこみ、1 = 向きを変えるときの踏んばり（ダッシュの止まり）
    'jump': [17, 18, 19, 20, 21],      # 0 = 踏み切り、1・2 = 上昇、3 = 頂点、4 = 落下
    'djump': [19, 18, 20],             # 二段ジャンプの宙返り（0 を回して描く）
    'land': [22, 16, 23],              # 0 = 着地の沈み、2 = 戻り
    'airatk': [91, 89, 90],            # 空中技: 0 = 下へ、1 = 前へ、2 = 大きく回る
    'hurt': [48, 51],
    'hurtbig': [49, 50],
    'down': [53, 54, 55],              # 倒れていく順。2 = 倒れきった形（ゲームオーバー・相棒が倒れている）
    'event': [93, 95],                 # 1 = 決めポーズ（会話の pose: 'event'、クリア）
    # ここから下は、新しいシートで増えた動き（前のシートには無かった）。いまは会話の所作などに使える形で置いてあるだけ
    'walk': [8, 9, 10, 11], 'surprise': [32, 33, 34, 35], 'shy': [36, 37, 38, 39], 'sad': [40, 41, 42, 43], 'joy': [44, 45, 46, 47],
    'getup': [56, 57, 58, 59], 'gem': [60, 61, 62, 63], 'summon': [64, 65, 66, 67], 'guard': [68, 69, 70, 71],
    'tech1': [72, 73, 74, 75], 'tech2': [76, 77, 78, 79], 'awake': [80, 81, 82, 83], 'tech3': [84, 85, 86, 87],
    'airtech': [88, 89, 90, 91], 'win': [92, 93, 94, 95],
}
CFG = {
    # 紅（大鎌）: 72 構えて振りかぶる 73 低く振る 74 前へ大きな弧 75 振りぬき / 76〜79 下から斬り上げて頭上へ / 84〜87 回転斬り
    'kurenai': dict(COMMON, **{
        'atk': [72, 73, 74, 67, 75],       # 0 = 振りかぶり、2 = 前へ伸ばした鎌、3 = 鎌を持って構えなおす、4 = 振りぬき
        'combo': [76, 77, 78, 79],
        'spin': [85, 86, 87],
        'step': [73, 74],                  # ダッシュ斬り
        'moon': [73, 74, 75],              # 大振りの三日月
        'senpu': [84, 85, 86, 87],         # 旋鎌（回転）
        'leap': [72, 88, 89, 91],          # 跳びかかって叩きつける（3 = 振り下ろし）
        'awaken': [80, 81, 82, 83],
    }),
    # 蒼（霊刀）: 72 低い構え 73 斬る 74 大きな三日月 75 踏みこんで振りぬき / 76 抜き 77 斬り下ろし 78 斬り上げ / 84〜87 連刃（駆けぬけて斬る）
    'aoi': dict(COMMON, **{
        'atk': [72, 73, 74, 67, 75],       # どれも刀（前のシートでは 1 コマめが鎌の絵だった）
        'combo': [76, 77, 78, 79],
        'thrust': [85, 75, 86],
        'iai': [86, 87],                   # 居合い: 0 = 駆けこむ、1 = 大きな三日月
        'flash': [76, 72, 74],
        'renjin': [84, 85, 86, 87],
        'moon': [76, 77, 78],
        'ougi': [80, 81, 82, 83],          # 奥義（覚醒の光）
    }),
}
# 前のシートから、絵の入っていないエフェクトだけのコマを残す: 合体技のとどめの光の柱（55_render.js の sprfx）
OLD_FX = {'aoi': {'pillar': ('蒼_ドット絵_前のシート.png', (554, 629), 541, [(1322, 1398), (1400, 1524)])}}


def load_sheet(who):
    """シートを読み、うすい透明（ふちのにじみ）を整える。シートは不透明な所もアルファが 240 前後なので 255 に、ごく薄い所は 0 にする"""
    a = np.asarray(Image.open(art_find.find(SHEETS[who])).convert('RGBA')).copy()
    al = a[..., 3].astype(int)
    al = np.where(al < 24, 0, np.where(al >= 208, 255, (al + 8) // 16 * 16))
    a[..., 3] = al.astype(np.uint8); a[al == 0] = 0
    return a


def anchor_x(a):
    """基準点の x（マスの中）: 待機の 1 コマめの両足の中央。どのコマも同じ値を使う"""
    cell = a[0:CH, 0:CW]; al = cell[..., 3] > 0
    cols = np.nonzero(al[FOOT - 5:FOOT].any(axis=0))[0]
    return int(round((cols[0] + cols[-1]) / 2.0))


def cut(a, n, ax, dy=0):
    c, r = n % 8, n // 8
    cell = a[r * CH:(r + 1) * CH, c * CW:(c + 1) * CW]
    ys, xs = np.nonzero(cell[..., 3] > 0)
    x0, x1, y0, y1 = xs.min(), xs.max() + 1, ys.min(), ys.max() + 1
    return {'img': cell[y0:y1, x0:x1].copy(), 'ox': ax - x0, 'oy': FOOT - y0 + dy, 'n': n}


def old_fx(who):
    out = {}
    for name, (sheet, row, top, spans) in OLD_FX.get(who, {}).items():
        a = T.load(art_find.find(sheet))
        got = []
        for (xa, xb) in spans:
            box = T.tight_box(a, xa, xb, top, row[1])
            rgba, _ = T.cutout(a, box, xlim=(xa, xb), ylim=(top, row[1]))
            rgba, _ = T.trim(rgba)
            got.append({'img': rgba, 'ox': rgba.shape[1] // 2, 'oy': rgba.shape[0], 'n': -1})
        out[name] = got
    return out


def extract(who):
    a = load_sheet(who); ax = anchor_x(a)
    cells, frames = {}, {}
    for name, items in CFG[who].items():
        fs = []
        for it in items:
            n, o = (it if isinstance(it, tuple) else (it, {}))
            key = (n, o.get('dy', 0))
            if key not in cells:
                cells[key] = cut(a, n, ax, o.get('dy', 0))
            fs.append(cells[key])
        frames[name] = fs
    frames.update(old_fx(who))
    return frames, ax


def pack(frames, width=1024):
    """高さの順に棚へ並べる（同じコマは 1 回だけ置く）"""
    uniq = []
    for fs in frames.values():
        for f in fs:
            if not any(f is u for u in uniq):
                uniq.append(f)
    uniq.sort(key=lambda f: -f['img'].shape[0])
    x = y = 1; rowh = 0
    for f in uniq:
        h, w = f['img'].shape[:2]
        if x + w + 1 > width:
            x = 1; y += rowh + 1; rowh = 0
        f['x'], f['y'] = x, y; x += w + 1; rowh = max(rowh, h)
    atlas = np.zeros((y + rowh + 1, width, 4), np.uint8)
    for f in uniq:
        h, w = f['img'].shape[:2]
        atlas[f['y']:f['y'] + h, f['x']:f['x'] + w] = f['img']
    return Image.fromarray(atlas, 'RGBA'), len(uniq)


def encode(im, colors):
    """色数を減らした PNG（半透明もパレットに持つ）と、可逆 WebP のうち小さいほう。colors=0 なら非可逆 WebP（確認用の軽い版）"""
    if not colors:
        b = io.BytesIO(); im.save(b, 'WEBP', quality=62, alpha_quality=90, method=6)
        return 'data:image/webp;base64,' + base64.b64encode(b.getvalue()).decode('ascii'), len(b.getvalue()), 'webp-lossy'
    q = im.quantize(colors=colors, method=Image.FASTOCTREE, dither=Image.NONE)
    b1 = io.BytesIO(); q.save(b1, 'PNG', optimize=True)
    rgba = q.convert('RGBA'); arr = np.asarray(rgba).copy(); arr[arr[..., 3] == 0] = 0
    b2 = io.BytesIO(); Image.fromarray(arr, 'RGBA').save(b2, 'WEBP', lossless=True, quality=100, method=6)
    if len(b2.getvalue()) < len(b1.getvalue()):
        return 'data:image/webp;base64,' + base64.b64encode(b2.getvalue()).decode('ascii'), len(b2.getvalue()), 'webp'
    return 'data:image/png;base64,' + base64.b64encode(b1.getvalue()).decode('ascii'), len(b1.getvalue()), 'png'


def nearest(px, pal):
    """各色（px）にいちばん近いパレットの番号と、その距離（2 乗）"""
    idx = np.zeros(len(px), np.int32); dist = np.zeros(len(px), np.int64)
    for s in range(0, len(px), 20000):
        d = px[s:s + 20000, None, :] - pal[None, :, :]
        d = (d * d).sum(-1)
        idx[s:s + 20000] = d.argmin(1); dist[s:s + 20000] = d.min(1)
    return idx, dist


def reduce_colors(im, colors):
    """色数を colors 色まで減らす。返すのは、色番号の画像（透明なところは 0）と、パレット（r, g, b を並べたリスト）。
    中央値分割だけだと、数は少ないが目立つ色（決めポーズの金色のきらきらなど）が近くの色に化ける（蒼では金色が薄いピンクになった）。
    そこで、3/4 を中央値分割で決めたあと、パレットからいちばん外れている色を順に足し、
    最後に、それぞれの色を受け持つ画素の平均でならす"""
    rgb = np.asarray(im.convert('RGB')).astype(np.int64)
    al = np.asarray(im.getchannel('A')) > 0
    px = rgb[al]
    uq, inv, cnt = np.unique(px, axis=0, return_inverse=True, return_counts=True)      # 同じ色はまとめて数える
    inv = inv.reshape(-1)
    base = colors - colors // 4
    q = Image.fromarray(px.reshape(1, -1, 3).astype(np.uint8), 'RGB').quantize(colors=base, method=Image.MEDIANCUT, dither=Image.NONE)
    pal = np.unique(np.array((q.getpalette() or [])[:base * 3], np.int64).reshape(-1, 3), axis=0)
    idx, dist = nearest(uq, pal)
    while len(pal) < colors:
        j = int(dist.argmax())
        if dist[j] == 0:
            break
        pal = np.vstack([pal, uq[j:j + 1]])
        d = ((uq - uq[j]) ** 2).sum(-1); upd = d < dist
        idx[upd] = len(pal) - 1; dist[upd] = d[upd]
    for _ in range(6):
        idx, dist = nearest(uq, pal)
        w = np.bincount(idx, weights=cnt, minlength=len(pal)); ok = w > 0
        for c in range(3):
            s = np.bincount(idx, weights=uq[:, c] * cnt, minlength=len(pal))
            pal[ok, c] = np.round(s[ok] / w[ok]).astype(np.int64)
    idx, dist = nearest(uq, pal)
    out = np.zeros(rgb.shape[:2], np.uint8); out[al] = idx[inv]
    return out, [int(v) for v in pal.reshape(-1)]


def encode_rare(im, colors):
    """encode と同じく小さいほうを返すが、数の少ない色も残す（reduce_colors）。不透明な点だけの、前のシートの絵（龍・ルイ・ほのか・たまりん・三ノ宮先生）用"""
    al = np.asarray(im.getchannel('A')) > 0
    data, pal = reduce_colors(im, colors - 1)
    pal += [0] * ((colors - 1) * 3 - len(pal)) + [0, 0, 0]
    data[~al] = colors - 1
    p = Image.fromarray(data, 'P'); p.putpalette(pal)
    b1 = io.BytesIO(); p.save(b1, 'PNG', optimize=True, transparency=colors - 1)
    arr = np.asarray(p.convert('RGBA')).copy(); arr[~al] = 0
    b2 = io.BytesIO(); Image.fromarray(arr, 'RGBA').save(b2, 'WEBP', lossless=True, quality=100, method=6)
    if len(b2.getvalue()) < len(b1.getvalue()):
        return 'data:image/webp;base64,' + base64.b64encode(b2.getvalue()).decode('ascii'), len(b2.getvalue()), 'webp'
    return 'data:image/png;base64,' + base64.b64encode(b1.getvalue()).decode('ascii'), len(b1.getvalue()), 'png'


def contact(frames, path):
    """確認用: 基準点を共通の地面にそろえて、コマを名前つきで並べる"""
    Z = 2; rows = []
    for n, fs in frames.items():
        up = max(f['oy'] for f in fs); dn = max(f['img'].shape[0] - f['oy'] for f in fs)
        w = sum((f['img'].shape[1] + 8) * Z for f in fs) + 70; h = (up + dn + 6) * Z + 12
        im = Image.new('RGB', (w, h), (60, 70, 90)); dr = ImageDraw.Draw(im); dr.text((2, 2), n, fill=(255, 255, 0)); x = 70
        gy = 12 + (up + 2) * Z
        dr.line([(66, gy), (w, gy)], fill=(0, 200, 0))
        for i, f in enumerate(fs):
            t = Image.fromarray(f['img'], 'RGBA').resize((f['img'].shape[1] * Z, f['img'].shape[0] * Z), Image.NEAREST)
            im.paste(t, (x, gy - f['oy'] * Z), t)
            dr.line([(x + f['ox'] * Z, gy - 6), (x + f['ox'] * Z, gy + 6)], fill=(0, 255, 0))
            dr.text((x + 2, 0), '%d:%d' % (i, f['n']), fill=(255, 255, 255)); x += (f['img'].shape[1] + 8) * Z
        rows.append(im)
    half = (len(rows) + 1) // 2; cols = [rows[:half], rows[half:]]
    W = sum(max(r.size[0] for r in c) + 8 for c in cols); H = max(sum(r.size[1] + 4 for r in c) for c in cols)
    sheet = Image.new('RGB', (W, H), (30, 30, 40)); x = 0
    for c in cols:
        y = 0
        for r in c:
            sheet.paste(r, (x, y)); y += r.size[1] + 4
        x += max(r.size[0] for r in c) + 8
    sheet.save(path)


def js(out):
    return ('// make_sprites.py が生成したファイル（手で編集しない）。紅・蒼のドット絵（2026-12-14 の新しいシート、96 コマ）から切り出したコマ\n'
            '// 1 コマ = [x, y, 幅, 高さ, 基準点 x, 基準点 y]。絵の 1 ドットはゲームの 0.5 ドット\n'
            'window.REBELL_SPRITES = {\n' + ',\n'.join(out) + '\n};\n')


def main():
    dbg = sys.argv[1] if len(sys.argv) > 1 else None
    out, dev = [], []
    for who in ('kurenai', 'aoi'):
        frames, ax = extract(who)
        atlas, nu = pack(frames)
        table = ', '.join('%s: [%s]' % (n, ', '.join('[%d,%d,%d,%d,%d,%d]' % (f['x'], f['y'], f['img'].shape[1], f['img'].shape[0], f['ox'], f['oy']) for f in fs)) for n, fs in frames.items())
        for lst, colors in ((out, 256), (dev, 0)):
            uri, size, kind = encode(atlas, colors)
            lst.append('  %s: {\n    img: "%s",\n    frames: { %s }\n  }' % (who, uri, table))
            print(who, 'anchor x', ax, 'groups', len(frames), 'cells', nu, 'atlas', atlas.size, colors, 'colors', kind, size // 1024, 'KB')
        if dbg:
            contact(frames, os.path.join(dbg, 'contact_%s.png' % who)); atlas.save(os.path.join(dbg, 'atlas_%s.png' % who))
    for path, lst in ((os.path.join(HERE, 'js', '06_sprites.js'), out), (os.path.join(HERE, 'dev', 'sprites_dev.js'), dev)):
        with open(path, 'w', encoding='utf-8', newline='\n') as f:
            f.write(js(lst))
        print('wrote', path, os.path.getsize(path) // 1024, 'KB')


if __name__ == '__main__':
    main()

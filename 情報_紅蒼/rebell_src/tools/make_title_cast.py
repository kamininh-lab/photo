# -*- coding: utf-8 -*-
"""題の画面の右下で、一人ずつ出てくるドット絵（js/67_title_play.js）を、js/07_title_cast.js にまとめる。

  使い方:  python rebell_src/tools/make_title_cast.py [確認用の一覧画像を出すフォルダ]
           … 舞台の筋書き（67_title_play.js の SHOW と WHO）を読み、そこで使うコマだけを切り出す。筋書きで使うコマを変えたら、作りなおす。
           art/source/ の PNG を読む（art/ は公開していないので、公開リポジトリだけでは動かない）

絵の出どころ（どれも、もとからあるドット絵だけ。新しく生成した絵は無い）:
  96 コマのシート（1 マス 4 コマずつの動き。番号 n のマスは (n % 8, n // 8)）をそのままの細かさで使う。1 ドット = 画面の 3 px。
  たまりんの召喚獣は 1 ドット = 4 px のシートなので、4 分の 1 にする。
  三ノ宮先生も、2026-12-29 にユーザーが作った 96 コマのシートを使う（それまでは、設定シートの小さな絵を切り抜いていた）。先生のドローン（sdrone）は、同じシートの「ドローン展開」のコマから、機体だけを切り出す（PART）。
  紅・蒼・帝国騎士・金の騎士・野間舌卿は、本編のドット絵（R.SPR）が同じ細かさなので、ページにもうある物を使う（map = コマの番号 → 本編の組の名前と順番）。本編に無いコマだけ、ここに入れる。
  機兵・ドローン・玉龍も、本編の物（R.SPR.robot・guard・drone、REBELL_DRAGON）を、67_title_play.js がじかに読む。
  兜をぬいだ四角と、兜の無い蒼木卿のコマは、入れない（物語の途中で明かされる顔なので）。67_title_play.js の LATER に書いた人（まだ出さない人）の絵も、入れない。
"""
import os, re, sys
from concurrent.futures import ThreadPoolExecutor
import numpy as np
from PIL import Image
import art_find
import make_kknight, make_sprites
from make_imperial2 import N_CELLS

HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))      # rebell_src
PLAY, OUT = os.path.join(HERE, 'js', '67_title_play.js'), os.path.join(HERE, 'js', '07_title_cast.js')
GAP = 14                                   # コマとコマの間（光のにじみ 6 ドット × 2 より広く）
# だれ: (シート, マスの幅, 高さ, 足もとの x, y)
SHEET = {
    'kurenai': ('紅_96コマ_ゲーム用.png', 128, 96, 64, 87), 'aoi': ('蒼_96コマ_ゲーム用.png', 128, 96, 64, 87), 'rui': ('月詠ルイ_96コマ_ゲーム用.png', 108, 88, 54, 82),
    'tamarin': ('たまりん_96コマ_ゲーム用.png', 128, 96, 64, 87), 'beasts': ('たまりん_召喚獣_16コマ.png', 96, 96, 48, 88), 'hinata': ('与論の守り手_96コマ_ゲーム用.png', 128, 96, 64, 87),
    'himari': ('中橋ひまり_96コマ_ゲーム用.png', 128, 96, 64, 87), 'leona': ('中橋レオナ_96コマ_ゲーム用.png', 128, 96, 64, 87), 'sannomiya': ('三ノ宮先生_96コマ_ゲーム用.png', 128, 96, 64, 87), 'idachi': ('井立快晴_96コマ_ゲーム用.png', 128, 96, 64, 87),
    'saki': ('大倉咲_96コマ_ゲーム用.png', 128, 96, 64, 87), 'mako': ('大森茉子_96コマ_ゲーム用.png', 128, 96, 64, 87), 'honoka': ('梨之迫ほのか_96コマ_ゲーム用.png', 128, 96, 64, 87),
    'chizuru': ('花小路千鶴_96px.png', 96, 96, 48, 87), 'kinji': ('赤髪の近侍_96コマ_ゲーム用.png', 128, 96, 64, 87), 'kurose': ('黒瀬龍士_96コマ_ゲーム用.png', 128, 96, 64, 87),
    'teio': ('紅月の帝王_96コマ_ゲーム用.png', 128, 96, 64, 87), 'shikaku': ('四角明宏_帝国騎士_96コマ_ゲーム用.png', 128, 96, 64, 87), 'aoki': ('蒼木卿_96コマ_ゲーム用.png', 128, 96, 64, 87),
    'kado': ('角崎卿_80コマ_ゲーム用.png', 108, 88, 54, 82), 'noma': ('野間舌卿_96コマ_ゲーム用.png', 128, 96, 64, 87), 'knight': ('帝国騎士_96コマ_ゲーム用.png', 128, 96, 64, 87), 'kknight': (None, 0, 0, 0, 0),
}
INPAGE = {'kurenai': make_sprites.CFG['kurenai'], 'aoi': make_sprites.CFG['aoi'], 'knight': make_kknight.CELLS, 'kknight': make_kknight.CELLS, 'noma': N_CELLS}      # 本編のドット絵の、組の名前 → コマの番号
ONLY = {'shikaku': (36, 80), 'aoki': (36, 80)}      # この番号のコマだけが、兜の姿（範囲。ほかを使おうとしたら止まる）
BARE = {'aoki': range(44, 48), 'shikaku': range(44, 64)}      # その範囲の中の、素顔のコマ
RARE = ('sannomiya',)      # 256 色にまとめるとき、数の少ない色も残す人（青い守りの壁や、シャツの青がずれないように。すきとおった点の無いシートに限る）
PART = {'sdrone': ('sannomiya', [(63, 82, 18, 102, 28), (62, 81, 29, 101, 39)])}      # 人のコマの中に描かれた物: (だれのシート, [(マスの番号, その中の左, 上, 右, 下) …])。0 番から順に入れ、基準 = 下のふちのまん中


def numbers(s):
    out = []
    for q in s.split(','):
        a, _, b = q.partition('-'); out += range(int(a), int(b or a) + 1)
    return out


def used():
    """筋書きから、だれのどのコマを使うかを集める"""
    s = open(PLAY, encoding='utf-8').read(); who, use = {}, {}; later = re.findall(r"'(\w+)'", re.search(r'var LATER = \[(.*?)\];', s).group(1))      # LATER = まだ出さない人
    for k, body in re.findall(r"(\w+): \{ (c: '#[^}]*)\}", s):
        who[k] = {m: numbers(v) for m, v in re.findall(r"\b([iwr]): '([\d,\-]+)'", body)}
    show = s[s.index('var SHOW = ['):s.index('function parse(')]; rows = re.findall(r"\['(\w+)', [\d.]+, -?[\d.]+, (?:[\d.]+|OFF), '([^']+)'", show); n = len(re.findall(r"\['\w+',", show))      # OFF = 右の外から出てくる人
    if len(rows) != n: raise SystemExit('筋書きの %d 行のうち、%d 行しか読めない。行の書き方を変えたら、ここも合わせる（読めない人のコマが、だまって抜ける）' % (n, len(rows)))
    for k, prog in rows:
        if k in later: continue
        u = use.setdefault(k, set())
        for w in prog.split():
            m = re.match(r'[LR]?([rwi]|[\d,\-]+)', w).group(1)
            u.update(numbers(m) if m not in 'rwi' else who[k].get(m, numbers({'i': '0,1,3', 'w': '8-11', 'r': '12-15'}[m])))
    return use


def load(who):
    im = Image.open(art_find.find(SHEET[who][0])).convert('RGBA')
    if who == 'beasts': im = im.resize((384, 384), Image.NEAREST)
    a = np.asarray(im).copy(); al = a[..., 3].astype(int); al = np.where(al < 24, 0, np.where(al >= 208, 255, (al + 8) // 16 * 16))      # make_sprites.load_sheet と同じ、ふちの整え方
    a[..., 3] = al.astype(np.uint8); a[al == 0] = 0
    return a


def cells(who, ns):
    _, w, h, fx, fy = SHEET[who]; a = load(who); cols = a.shape[1] // w; out = {}
    for n in ns:
        c = a[(n // cols) * h:(n // cols + 1) * h, (n % cols) * w:(n % cols + 1) * w]; ys, xs = np.nonzero(c[..., 3])
        if not len(ys): raise SystemExit('%s の %d 番は、絵が無い' % (who, n))
        x0, y0 = int(xs.min()), int(ys.min()); out[n] = (Image.fromarray(c[y0:ys.max() + 1, x0:xs.max() + 1].copy(), 'RGBA'), fx - x0, fy - y0)
    return out


def pack(cs, width):
    """高さの順に棚へ並べる。返すのは絵と、番号 → [x, y, 幅, 高さ, 基準 x, 基準 y]"""
    x = y = GAP // 2; row = 0; f = {}
    for n in sorted(cs, key=lambda k: -cs[k][0].height):
        im, ox, oy = cs[n]
        if x + im.width + GAP // 2 > width: x = GAP // 2; y += row + GAP; row = 0
        f[n] = [x, y, im.width, im.height, ox, oy]; x += im.width + GAP; row = max(row, im.height)
    at = Image.new('RGBA', (width, y + row + GAP // 2))
    for n, (im, _, _) in cs.items(): at.paste(im, tuple(f[n][:2]))
    return at, f


def part(who):
    """人のコマの中に描かれた物を切り出す。まわりの物が枠に入っていたら止まる"""
    src, boxes = PART[who]; _, w, h, _, _ = SHEET[src]; a = load(src); cols = a.shape[1] // w; out = {}
    for i, (n, x0, y0, x1, y1) in enumerate(boxes):
        X, Y = (n % cols) * w, (n // cols) * h; c = a[Y + y0:Y + y1, X + x0:X + x1]; ring = a[Y + y0 - 1:Y + y1 + 1, X + x0 - 1:X + x1 + 1, 3].copy(); ring[1:-1, 1:-1] = 0
        if ring.any() or not all(c[k, :, 3].any() for k in (0, -1)) or not all(c[:, k, 3].any() for k in (0, -1)): raise SystemExit('%s の枠 %s が、絵に合っていない（シートが変わったら、PART を見なおす）' % (who, boxes[i]))
        out[i] = (Image.fromarray(c.copy(), 'RGBA'), (x1 - x0) // 2, y1 - y0)
    return out


def one(who, ns):
    """一人ぶん: (だれ, 書き出す文, 絵, 大きさ, 知らせ)"""
    mp = {}
    if who in PART: cs = part(who)
    else:
        bad = [n for n in ns if who in ONLY and (not ONLY[who][0] <= n < ONLY[who][1] or n in BARE.get(who, ()))]
        if bad: raise SystemExit('%s の %s 番は、兜をぬいだ姿。題の画面では使わない' % (who, bad))
        for g, l in INPAGE.get(who, {}).items():
            for i, n in enumerate(l): mp.setdefault(n[0] if isinstance(n, tuple) else n, [g, i])
        mp = {n: mp[n] for n in ns if n in mp}; rest = [n for n in ns if n not in mp]
        if rest and not SHEET[who][0]: raise SystemExit('%s の %s 番は、本編のドット絵に無い' % (who, rest))
        cs = cells(who, rest) if rest else {}
    s, at, size, log = [], None, 0, who
    if cs:
        at, f = pack(cs, 512 if len(cs) > 4 else 256); uri, size, kind = (make_sprites.encode_rare if who in RARE else make_sprites.encode)(at, 256)
        s.append("f: {%s}, img: '%s'" % (', '.join('%d: %s' % (n, f[n]) for n in sorted(f)), uri)); log = '%-10s %2d コマ %4d KB %s %s' % (who, len(cs), size // 1024, at.size, kind)
    if mp: s.append('map: {%s}' % ', '.join("%d: ['%s', %d]" % (n, g, i) for n, (g, i) in sorted(mp.items()))); log += ' ＋ 本編の %d コマ' % len(mp)
    return who, '  %s: { %s },\n' % (who, ', '.join(s)), at, size, log


def main():
    use = used(); total = 0
    with ThreadPoolExecutor() as ex: got = list(ex.map(lambda k: one(k, sorted(use[k])), [k for k in sorted(use) if k in SHEET or k in PART]))      # 機兵・ドローン・玉龍は、本編の物をじかに読むので、入れない
    with open(OUT, 'w', encoding='utf-8', newline='\n') as o:
        o.write('// make_title_cast.py が生成したファイル（手で編集しない）。題の画面の右下に、一人ずつ出てくる人の絵: だれ: { img, f: { コマの番号: [x, y, 幅, 高さ, 基準 x, 基準 y] }, map: { コマの番号: [本編の組, 順番] } }\nwindow.REBELL_CAST = {\n')
        for who, s, at, size, log in got:
            o.write(s); total += size; print(log)
            if at and len(sys.argv) > 1: c = Image.new('RGB', at.size, (70, 76, 110)); c.paste(at, (0, 0), at); c.save(os.path.join(sys.argv[1], 'cast_%s.png' % who))
        o.write('};\n')
    print('wrote', OUT, os.path.getsize(OUT) // 1024, 'KB（絵は %d KB）' % (total // 1024))


if __name__ == '__main__':
    main()

# -*- coding: utf-8 -*-
"""寄り道「桜島桟橋」（花札・こいこい）の hanafuda.html を作る。

  1. 絵を切り出して rebell_src/hana/hana_art.js を作る（--no-art で飛ばす）
  2. rebell_src/hana/ の断片（CSS・絵・決まり・打ち方・札・会話・音・進行）を 1 つの HTML に組む
     → hanafuda.html（index.html のとなり）

使い方:  python rebell_src/tools/make_hanafuda.py [--no-art]

絵のもと（どれも公開しないフォルダ。ここで切り出した分だけが hanafuda.html に入る）:
  art/source/仲間/花小路千鶴_ドット絵と動作プレビュー/ … 顔 15・カットイン 3・出会いの絵（上段だけ）・立ち絵・ドット絵・札と白鶴と花の結界・桟橋の背景
  紅と蒼の顔は本体の絵を、光札と共闘には主人公原案の花札専用カットインを使う。
使わない絵（了承が無い）: 5A04FF05 の下 2 段・366565DE・C77F2D2E・D6E703B1・騎士の立ち絵。
"""
import base64, io, os, re, sys, unicodedata
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.normpath(os.path.join(HERE, '..'))
ROOT = os.path.normpath(os.path.join(SRC, '..'))
HANA = os.path.join(SRC, 'hana')
OUT = os.path.join(ROOT, 'hanafuda.html')
ART_JS = os.path.join(HANA, 'hana_art.js')
SOURCE = os.path.join(ROOT, 'art', 'source')
ASSETS_JS = os.path.join(SRC, 'js', '05_assets.js')

# 千鶴の顔。設定資料 1 ページ目の表情の名前と、絵を見くらべて決めた（2026-12-22）
FACES_A = ['normal', 'smile', 'tease', 'surprise', 'wary', 'anger']                                   # 1857A5FC: 2 行 x 3 列
FACES_B = ['sad', 'think', 'shout', 'hit', 'puzzled', 'resolve', 'pray', 'relief', 'laugh']           # 36E9A159: 3 x 3
# 紅と蒼の顔のうち、この寄り道の会話で使うもの（名前は本体と同じ）
HERO_FACES = ['k_normal', 'k_surprise', 'k_smile', 'k_grin', 'k_cheer', 'k_wry', 'k_serious', 'k_resolve', 'k_wonder', 'k_tehe', 'k_regret', 'k_joy',
              'a_normal', 'a_surprise', 'a_smile', 'a_puzzled', 'a_relief', 'a_cool', 'a_tease', 'a_wry', 'a_cheer', 'a_fluster', 'a_sad']
CUT_ROWS = [('crane', 0, 415), ('moon', 420, 833), ('curtain', 837, 1254)]      # 1EE96A9C: 黒い線で 3 つに分かれている（y 416〜419・834〜836）
MEET_ROW = (0, 410)                                                              # 5A04FF05: 上段「赤い月の桟橋」だけ
CARD_X, CARD_Y, CARD_W, CARD_H = [82, 443, 804, 1164], 31, 232, 332               # 1F3F23A3 の上段: 札 4 枚の左はし（測った値）
FX_Y0, FX_Y1 = 403, 1061                                                         # 同じ絵の中段（白鶴 y 403〜712）と下段（花の結界 y 746〜1060）


def uri(im, fmt, **kw):
    buf = io.BytesIO(); im.save(buf, fmt, **kw)
    return 'data:image/%s;base64,%s' % (fmt.lower(), base64.b64encode(buf.getvalue()).decode('ascii'))


def chizuru_dir():
    base = os.path.join(SOURCE, '仲間')
    for d in os.listdir(base):      # フォルダ名・ファイル名は NFD のことがある
        if '千鶴' in unicodedata.normalize('NFC', d):
            return os.path.join(base, d)
    sys.exit('千鶴のフォルダが見つかりません: ' + base)


def find(folder, prefix):
    for f in os.listdir(folder):
        if unicodedata.normalize('NFC', f).startswith(prefix):
            return os.path.join(folder, f)
    sys.exit('見つかりません: ' + prefix)


def fit(im, w=None, h=None):
    if h is None: h = round(im.height * w / im.width)
    if w is None: w = round(im.width * h / im.height)
    return im.resize((w, h), Image.LANCZOS)


def make_art():
    folder = chizuru_dir()
    art, sizes = {}, {}

    def put(key, value):
        art[key] = value; sizes[key] = len(value) // 1024

    # --- 千鶴の顔 15（透明の背景のまま）---
    a = Image.open(find(folder, '1857A5FC')).convert('RGBA')
    b = Image.open(find(folder, '36E9A159')).convert('RGBA')
    assert a.size == (1536, 1024) and b.size == (1254, 1254), (a.size, b.size)
    for i, name in enumerate(FACES_A):
        c = a.crop(((i % 3) * 512, (i // 3) * 512, (i % 3 + 1) * 512, (i // 3 + 1) * 512))
        put('face_c_' + name, uri(fit(c, 256), 'WEBP', quality=80, method=6))
    for i, name in enumerate(FACES_B):
        c = b.crop(((i % 3) * 418, (i // 3) * 418, (i % 3 + 1) * 418, (i // 3 + 1) * 418))
        put('face_c_' + name, uri(fit(c, 256), 'WEBP', quality=80, method=6))
    # --- 紅と蒼の顔 ---
    with io.open(ASSETS_JS, 'r', encoding='utf-8') as f:
        assets = f.read()
    for key in HERO_FACES:
        m = re.search(r'\bface_%s: "data:image/webp;base64,([A-Za-z0-9+/=]+)"' % key, assets)
        if not m: sys.exit('05_assets.js に顔がありません: ' + key)
        im = Image.open(io.BytesIO(base64.b64decode(m.group(1)))).convert('RGB')
        put('face_' + key, uri(fit(im, h=min(220, im.height)), 'WEBP', quality=80, method=6))
    # --- カットイン 3 ---
    cut = Image.open(find(folder, '1EE96A9C')).convert('RGB')
    assert cut.size == (1254, 1254), cut.size
    for name, y0, y1 in CUT_ROWS:
        put('cut_' + name, uri(cut.crop((0, y0, 1254, y1)), 'WEBP', quality=78, method=6))
    # 紅と蒼の横長原画。境目を外し、単独・共闘のどちらにも同じ画像を使う。
    duo = Image.open(os.path.join(SOURCE, '主人公', '主人公原案', 'hanafuda-kurenai-aoi-cutin.png')).convert('RGB')
    assert duo.size == (1536, 1024), duo.size
    for name, y in [('kurenai', 0), ('aoi', 512)]:
        put('cut_' + name, uri(duo.crop((0, y + 4, 1536, y + 508)), 'WEBP', quality=91, method=6))
    # --- 出会いの絵（上段だけ）---
    ev = Image.open(find(folder, '5A04FF05')).convert('RGB')
    assert ev.size == (1254, 1254), ev.size
    put('meet', uri(ev.crop((0, MEET_ROW[0], 1254, MEET_ROW[1])), 'WEBP', quality=78, method=6))
    # --- 立ち絵 ---
    st = Image.open(find(folder, '84C5527A')).convert('RGB')
    put('stand', uri(fit(st, h=900), 'WEBP', quality=80, method=6))
    # --- ドット絵（96px・8 列 x 12 行）。にじませない ---
    sp = Image.open(find(folder, '花小路千鶴_96px')).convert('RGBA')
    assert sp.size == (768, 1152), sp.size
    #     色が 9 万色あるので 255 色にまとめる（4 倍に拡大して見くらべて、ちがいが分からないことを確かめた。467 KB → 138 KB）
    sp = sp.quantize(255, method=Image.Quantize.FASTOCTREE, dither=Image.Dither.NONE).convert('RGBA')
    put('sprite', uri(sp, 'WEBP', lossless=True, quality=100, method=6))
    # --- 札 4 枚・白鶴・花の結界 ---
    fx = Image.open(find(folder, '1F3F23A3')).convert('RGBA')
    assert fx.size == (1448, 1086), fx.size
    #     上段 = 札 4 枚（松に鶴・芒に月・桜に幕・裏。どれも 232x332）→ 横 1 列につめる
    cards = Image.new('RGBA', (CARD_W * 4, CARD_H), (0, 0, 0, 0))
    for k, x0 in enumerate(CARD_X):
        cards.paste(fx.crop((x0, CARD_Y, x0 + CARD_W, CARD_Y + CARD_H)), (k * CARD_W, 0))
    put('cards', uri(cards, 'WEBP', quality=92, alpha_quality=100, method=6))
    #     中段 = 白鶴 4 コマ、下段 = 花の結界 4 コマ（1 コマの幅 362）
    put('fx', uri(fx.crop((0, FX_Y0, 1448, FX_Y1)), 'WEBP', quality=82, alpha_quality=90, method=6))
    # --- 桟橋の背景（動作プレビューの HTML に入っている 1 枚目の絵を、そのまま）---
    with io.open(find(folder, '花小路千鶴_動作プレビュー'), 'r', encoding='utf-8') as f:
        html = f.read()
    m = re.search(r"imgs=\['([A-Za-z0-9+/=]+)'", html)      # imgs = [背景, 384px のシート, 96px のシート, 効果] の 1 枚目（WebP の base64）
    if not m: sys.exit('動作プレビューの HTML に背景の絵が見つかりません')
    bg = Image.open(io.BytesIO(base64.b64decode(m.group(1))))
    assert bg.format == 'WEBP' and bg.size == (1672, 941), (bg.format, bg.size)
    put('bg', uri(bg.convert('RGB').resize((1600, 900), Image.LANCZOS), 'WEBP', quality=78, method=6))

    with io.open(ART_JS, 'w', encoding='utf-8', newline='\n') as f:
        f.write('// make_hanafuda.py が作る。手で直さない。絵のもとは art/source（公開しない）。使ってよい絵だけを切り出してある\n')
        f.write('var HANA_ART = {\n')
        f.write("  meta: { card: { w: %d, h: %d, order: ['crane', 'moon', 'curtain', 'back'] }, fx: { cw: 362, crane: [0, 310], kekkai: [%d, 315] }, sprite: { cell: 96, cols: 8, foot: [48, 87] } },\n"
                % (CARD_W, CARD_H, 746 - FX_Y0))
        for k in art:
            f.write("  %s: '%s',\n" % (k, art[k]))
        f.write('};\n')
    print('wrote', ART_JS, os.path.getsize(ART_JS) // 1024, 'KB')
    print('  ', sizes)


FRAGMENTS = ['hana_art.js', 'hana_rules.js', 'hana_ai.js', 'hana_flow.js', 'hana_cards.js', 'hana_talk.js', 'hana_audio.js', 'hana_view.js', 'hana_game.js']


def read(p):
    with io.open(p, 'r', encoding='utf-8', newline='') as f:
        return f.read().replace('\r\n', '\n')


def assemble():
    shell = read(os.path.join(HANA, 'hana_shell.html'))
    css = read(os.path.join(HANA, 'hana.css'))
    assert shell.count('/*HANA_CSS*/') == 1 and shell.count('<!--HANA_SCRIPTS-->') == 1
    parts, missing = [], []
    for name in FRAGMENTS:
        p = os.path.join(HANA, name)
        if not os.path.exists(p): missing.append(name); continue
        js = read(p)
        if name == 'hana_art.js':
            # 48枚を収録した完成シートは --no-art のときも同梱する。
            with open(os.path.join(SOURCE, '花札', 'hana-deck.webp'), 'rb') as f:
                deck = f.read()
            with Image.open(io.BytesIO(deck)) as atlas:
                assert atlas.format == 'WEBP' and atlas.size == (1568, 1764)
            js += "HANA_ART.deck='data:image/webp;base64," + base64.b64encode(deck).decode('ascii') + "';\n"
        assert '</script' not in js.lower(), name
        parts.append('<script>\n' + js + '</script>')
    html = shell.replace('/*HANA_CSS*/', css).replace('<!--HANA_SCRIPTS-->', '\n'.join(parts))
    if len(html.encode('utf-8')) > 5 * 1024 * 1024: sys.exit('hanafuda.html が 5 MB をこえました')
    with io.open(OUT, 'w', encoding='utf-8', newline='\n') as f:
        f.write(html)
    size = os.path.getsize(OUT)
    print('wrote', OUT, size // 1024, 'KB', '(まだ無い断片: %s)' % ', '.join(missing) if missing else '')
    if size > 5 * 1024 * 1024: sys.exit('hanafuda.html が 5 MB をこえました')
    if b'\r' in open(OUT, 'rb').read(): sys.exit('CR が入っています')


if __name__ == '__main__':
    if '--no-art' not in sys.argv: make_art()
    assemble()

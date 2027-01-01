# -*- coding: utf-8 -*-
"""第6章 第2話「つながれた風」の sky_wind.html を作る（index.html のとなり）。

  rebell_src/stages/sora/ の page.html に、JS と、詰めた 3D モデル 2 つ（紅と蒼。`stages/sora/data/`。2026-12-29 に広場のモデルが 111 の動きの新しい形になったので、それまで一緒に使っていた 24 の動きの物を、ここに分けた）、第1話と同じ兵士（stages/school/src/m_bone.js・m_data.js）を入れて、1 つの HTML にする。街の建物・道・木の場所と、桜島の形は、公開の地図の資料（so_chizu.js・so_toku.js）から。壁や看板の絵、凧、曲、効果音は、ページの中で計算して作る。
  会話の顔（so_face.js）は make_sora_faces.py が作る。会話の文（so_talk.js）で新しい顔を使ったら、先にそちらを走らせる。

使い方:  python rebell_src/tools/make_sora.py [書き出し先]
"""
import base64, gzip, io, os, re, sys

HERE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.normpath(os.path.join(HERE, '..', 'stages', 'sora'))
ROOT = os.path.normpath(os.path.join(HERE, '..', '..'))
LIMIT = 16 * 1024 * 1024
# so_chizu.js（街の地図）と so_toku.js（遠い陸・桜島の絵）は、公開の地図の資料から、make_sora_map.py・make_sora_far.py が作る
JS = ['kv', 'face', 'fx', 'chara', 'up_base', 'so_base', 'so_chizu', 'so_toku', 'so_map', 'so_fly', 'up_mesh', 'up_atlas', 'up_atlas2', 'so_mon', 'so_hata', 'so_kite', 'so_heishi', 'so_rei',
      'so_ground', 'so_kabe', 'so_ie', 'so_ki', 'so_kata', 'so_nori', 'so_kit', 'so_mark', 'so_mark2', 'so_mark3', 'so_sora', 'so_city', 'so_yama', 'so_land', 'up_relief', 'up_depth', 'so_town', 'so_life', 'so_view',
      'up_input', 'so_sound', 'up_sound', 'up_spark', 'so_fx', 'so_cam', 'so_crew', 'so_face', 'so_talk', 'so_hud', 'so_scene', 'so_flow', 'so_main']
SHAPES = ['so_land', 'so_town', 'so_life', 'so_kite', 'so_heishi', 'so_rei']      # 絵（アトラス）の名前を使うファイル


def read(name):
    with io.open(os.path.join(SRC, name), 'r', encoding='utf-8', newline='') as f:
        return f.read().replace('\r\n', '\n')


def used(src):
    """使う絵の名前だけを拾う（描く時間と、画像の場所を減らす）"""
    names = set(re.findall(r"add\('([a-z0-9]+)', *[0-9.]+, *[0-9.]+", src['up_atlas'] + src['up_atlas2']))
    word = set(re.findall(r"'([a-z0-9]+)'", ''.join(src[n] for n in SHAPES)))
    return sorted((names & word) | {'white'})


def model(name):
    """紅と蒼の 3D モデル（24 の動きの物）。手元の stages/sora/data/ か、組み上がった sky_wind.html から。広場のモデルは動きが多くて重いので、ここには使わない（2026-12-31 から、ここの kv.js も、広場と同じ新しい詰め方を読める。前の詰め方も読める）"""
    p = os.path.join(SRC, 'data', name + '.kvz')
    if os.path.exists(p):
        with open(p, 'rb') as f: b = f.read()
    else:
        import page_data
        b = page_data.read('sora', name + '.kvz')
    if len(gzip.decompress(b)) < 4 << 20: sys.exit('モデルが小さすぎます: ' + name)
    return b


def heishi():
    """第1話と同じ、帝国の兵士の形と動き（stages/school/src）。名前がぶつからないように、1 つの入れもの HS に包む"""
    s = []
    for n in ('m_bone.js', 'm_data.js'):
        with io.open(os.path.join(SRC, '..', 'school', 'src', n), 'r', encoding='utf-8', newline='') as f: s.append(f.read().replace('\r\n', '\n').replace("'use strict';\n", '', 1))
    return '(function () {\n' + '\n'.join(s) + '\nwindow.HS = { read: function () { return hsRead(hsBytes(HS_DATA), HS_DATA.len); }, sample: hsSample, mix: hsMix, bones: hsBones };\n})();\n'


def build(edit=None):
    """1 枚の HTML（文字列）を返す。edit(名前, 中身) は、試しの組み立てで中身をさしかえるときだけ使う"""
    src = {n: read(n + '.js') for n in JS}
    if edit: src = {n: edit(n, s) for n, s in src.items()}
    need = set(('kurenai_' if w == 'k' else 'aoi_') + f for w, f in re.findall(r"(?<![\w.])([ka])\('(\w+)'", src['so_talk']))
    lack = sorted(n for n in need if '  %s: ' % n not in src['so_face'])
    if lack: sys.exit('会話の顔が足りません。make_sora_faces.py を先に: ' + ', '.join(lack))
    src['up_atlas'] = 'window.UP = window.UP || {}; UP.USE = {%s};\n' % ', '.join("'%s': 1" % k for k in used(src)) + src['up_atlas']
    src['so_heishi'] = heishi() + src['so_heishi']
    js = '\n'.join(src[n] for n in JS)
    if '</script' in js.lower(): sys.exit('JS の中に </script があります')
    glb = ['<script type="application/octet-stream" id="glb-%s">%s</script>' % (n, base64.b64encode(model(n)).decode('ascii')) for n in ('kurenai', 'aoi')]
    html = read('page.html')
    for mark, s in (('<!--GLB-->', '\n'.join(glb)), ('<!--JS-->', '<script>\n' + js + '\n</script>')):
        if html.count(mark) != 1: sys.exit('置きかえる印が 1 つではありません: ' + mark)
        html = html.replace(mark, s)
    return html


def main():
    dst = sys.argv[1] if len(sys.argv) > 1 else os.path.join(ROOT, 'sky_wind.html')
    import page_data; out = page_data.slim_page(build()).encode('utf-8')      # 公開するページは、覚え書きと余白を落とす（page_data.py）
    if len(out) > LIMIT: sys.exit('sky_wind.html が %d MB をこえました' % (LIMIT >> 20))
    if len(out) < 8 << 20: sys.exit('sky_wind.html が小さすぎます（モデルが入っていない）')
    if b'\r' in out: sys.exit('CR が入っています')
    with open(dst, 'wb') as f: f.write(out)
    print('wrote', dst, len(out) // 1024, 'KB')


if __name__ == '__main__':
    main()

# -*- coding: utf-8 -*-
"""第6章 第2話「つながれた風」の sky_wind.html を作る（index.html のとなり）。

  rebell_src/sora/ の page.html に、JS と、詰めた 3D モデル 2 つ（紅と蒼。広場と同じ物）、第1話と同じ兵士（school/src/m_bone.js・m_data.js）を入れて、1 つの HTML にする。町も凧も、曲も効果音も、ページの中で計算して作るので、画像や音のファイルは無い。
  会話の顔（so_face.js）は make_sora_faces.py が作る。会話の文（so_talk.js）で新しい顔を使ったら、先にそちらを走らせる。

使い方:  python rebell_src/tools/make_sora.py [書き出し先]
"""
import base64, gzip, io, os, re, sys

HERE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.normpath(os.path.join(HERE, '..', 'sora'))
ROOT = os.path.normpath(os.path.join(HERE, '..', '..'))
LIMIT = 16 * 1024 * 1024
JS = ['kv', 'face', 'fx', 'chara', 'up_base', 'so_base', 'so_fly', 'up_mesh', 'up_atlas', 'up_atlas2', 'up_shape', 'so_mon', 'so_hata', 'so_kite', 'so_heishi', 'so_rei', 'up_bake', 'up_sky', 'so_land', 'up_relief', 'up_depth', 'so_town', 'so_life', 'up_view', 'up_input', 'so_sound', 'up_sound', 'up_spark', 'so_fx', 'so_cam', 'so_crew', 'so_face', 'so_talk', 'so_hud', 'so_scene', 'so_flow', 'so_main']
SHAPES = ['so_land', 'so_town', 'so_life', 'so_kite', 'so_heishi', 'so_rei']      # 絵（アトラス）の名前を使うファイル


def read(name):
    with io.open(os.path.join(SRC, name), 'r', encoding='utf-8', newline='') as f:
        return f.read().replace('\r\n', '\n')


def used(src):
    """使う絵の名前だけを拾う（描く時間と、画像の場所を減らす）"""
    names = set(re.findall(r"add\('([a-z0-9]+)', *[0-9.]+, *[0-9.]+", src['up_atlas'] + src['up_atlas2']))
    word = set(re.findall(r"'([a-z0-9]+)'", ''.join(src[n] for n in SHAPES)))
    return sorted((names & word) | {'white', 'cloud', 'glass', 'mark', 'flag', 'tire'})


def model(name):
    """紅と蒼の 3D モデル。手元の hiroba/data/ か、組み上がった hiroba.html から"""
    p = os.path.join(SRC, '..', 'hiroba', 'data', name + '.kvz')
    if os.path.exists(p):
        with open(p, 'rb') as f: b = f.read()
    else:
        import page_data
        b = page_data.read('hiroba', name + '.kvz')
    if len(gzip.decompress(b)) < 4 << 20: sys.exit('モデルが小さすぎます: ' + name)
    return b


def heishi():
    """第1話と同じ、帝国の兵士の形と動き（school/src）。名前がぶつからないように、1 つの入れもの HS に包む"""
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
    out = build().encode('utf-8')
    if len(out) > LIMIT: sys.exit('sky_wind.html が %d MB をこえました' % (LIMIT >> 20))
    if len(out) < 8 << 20: sys.exit('sky_wind.html が小さすぎます（モデルが入っていない）')
    if b'\r' in out: sys.exit('CR が入っています')
    with open(dst, 'wb') as f: f.write(out)
    print('wrote', dst, len(out) // 1024, 'KB')


if __name__ == '__main__':
    main()

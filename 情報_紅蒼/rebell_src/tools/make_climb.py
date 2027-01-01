# -*- coding: utf-8 -*-
"""第2章 第1話（谷山）の寄り道「谷山の空」の sky_climb.html を作る（index.html のとなり）。

  rebell_src/stages/climb/ の up_page.html に、詰めたモデル 2 つ（data/kurenai.kvz・aoi.kvz）と JS を入れて、1 つの HTML にする。曲も効果音も、ページの中で計算して作るので、音のファイルは無い。
  .kvz は、紅と蒼の 3D モデル（GLB）から、このステージで使う動きだけを取り出して gzip にした物（読む側は kv.js の KV.unpack）。もとは art/3Dモデル/紅と蒼/作成用/。作り直しは、そこの thin_anim.js（使う 58 の動きを選んで、コマを間引く）→ pack_kvz.js（詰める）。動きの名前の一覧と、打つ命令は、そこの 設計と計画.md の「谷山の空のモデル」（公開しない道具）。
  会話の顔（up_face.js）は make_climb_faces.py が作る。会話の文（up_talk.js）で新しい顔を使ったら、先にそちらを走らせる。

使い方:  python rebell_src/tools/make_climb.py [書き出し先]
"""
import base64, gzip, io, os, re, sys

HERE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.normpath(os.path.join(HERE, '..', 'stages', 'climb'))
ROOT = os.path.normpath(os.path.join(HERE, '..', '..'))
OUT = sys.argv[1] if len(sys.argv) > 1 else os.path.join(ROOT, 'sky_climb.html')
ALT = os.environ.get('CLIMB_ALT')      # 試しの組み立て：このフォルダーに同じ名前のファイルがあれば、そちらを使う（ふつうは使わない）
LIMIT = 10 * 1024 * 1024
JS = ['kv', 'face', 'marks', 'fx', 'fx2', 'chara', 'up_base', 'up_ride', 'up_col', 'up_play', 'up_kit', 'up_z1', 'up_z3', 'up_z5', 'up_w1', 'up_w3', 'up_w5', 'up_course', 'up_endless', 'up_mesh', 'up_atlas', 'up_atlas2', 'up_shape', 'up_shape2', 'up_port', 'up_nature', 'up_bake', 'up_sky', 'up_land', 'up_relief', 'up_depth', 'up_life', 'up_view', 'up_spark', 'up_cam', 'up_actor', 'up_input', 'up_sound', 'up_face', 'up_talk', 'up_flow', 'up_chart', 'up_hud', 'up_main']


def at(name):
    p = os.path.join(ALT, name) if ALT else ''
    return p if p and os.path.exists(p) else os.path.join(SRC, name)


def read(name):
    with io.open(at(name), 'r', encoding='utf-8', newline='') as f:
        return f.read().replace('\r\n', '\n')


def main():
    js = '\n'.join(read(n + '.js') for n in JS)
    if '</script' in js.lower(): sys.exit('JS の中に </script があります')
    need = set(('kurenai_' if w == 'k' else 'aoi_') + f for w, f in re.findall(r"(?<![\w.])([ka])\('(\w+)'", read('up_talk.js')))
    lack = sorted(n for n in need if '  %s: ' % n not in read('up_face.js'))
    if lack: sys.exit('会話の顔が足りません。make_climb_faces.py を先に: ' + ', '.join(lack))
    glb = []
    for n in ('kurenai', 'aoi'):
        p = at(os.path.join('data', n + '.kvz'))
        if os.path.exists(p):
            with open(p, 'rb') as f: b = f.read()
        else:      # GitHub から取った写しには data/ が無い
            import page_data
            b = page_data.read('climb', n + '.kvz')
        if len(gzip.decompress(b)) < 4 << 20: sys.exit('モデルが小さすぎます: ' + n)
        glb.append('<script type="application/octet-stream" id="glb-%s">%s</script>' % (n, base64.b64encode(b).decode('ascii')))
    html = read('up_page.html')
    for mark, s in (('<!--GLB-->', '\n'.join(glb)), ('<!--JS-->', '<script>\n' + js + '\n</script>')):
        if html.count(mark) != 1: sys.exit('置きかえる印が 1 つではありません: ' + mark)
        html = html.replace(mark, s)
    import page_data; out = page_data.slim_page(html).encode('utf-8')      # 公開するページは、覚え書きと余白を落とす（page_data.py）
    if len(out) > LIMIT: sys.exit('sky_climb.html が %d MB をこえました' % (LIMIT >> 20))
    if b'\r' in out: sys.exit('CR が入っています')
    with open(OUT, 'wb') as f: f.write(out)
    print('wrote', OUT, len(out) // 1024, 'KB')


if __name__ == '__main__':
    main()

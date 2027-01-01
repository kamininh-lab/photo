# -*- coding: utf-8 -*-
"""第2章の寄り道「ふたつの月の広場」の hiroba.html を作る（index.html のとなり）。

  rebell_src/stages/hiroba/ の page.html に、詰めたモデル 2 つ（data/kurenai.kvz・aoi.kvz）・曲（data/bgm.m4a と、くり返しの秒 bgm.json）・JS を入れて、1 つの HTML にする。
  .kvz は、紅と蒼の 3D モデル（111 の動きの入った軽い GLB）を詰めた物（読む側は kv.js の KV.unpack）。作り直しは、art/3Dモデル/紅と蒼/作成用/ の pack_kvz.js（同じ所の 設計と計画.md に手順）。2026-12-29 から、詰め方が新しい（ほかのページの古い kv.js では読めない）。

使い方:  python rebell_src/tools/make_hiroba.py [書き出し先]
"""
import base64, gzip, io, json, os, sys

HERE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.normpath(os.path.join(HERE, '..', 'stages', 'hiroba'))
ROOT = os.path.normpath(os.path.join(HERE, '..', '..'))
OUT = sys.argv[1] if len(sys.argv) > 1 else os.path.join(ROOT, 'hiroba.html')
LIMIT = 12 * 1024 * 1024
JS = ['kv', 'face', 'marks', 'fx', 'fx2', 'sky', 'world', 'chara', 'play', 'input', 'sound', 'main']


def read(name):
    with io.open(os.path.join(SRC, name), 'r', encoding='utf-8', newline='') as f:
        return f.read().replace('\r\n', '\n')


def data(name):
    p = os.path.join(SRC, 'data', name)
    if not os.path.exists(p):      # GitHub から取った写しには data/ が無い
        import page_data
        return page_data.read('hiroba', name)
    with open(p, 'rb') as f:
        return f.read()


def tag(id_, body, extra=''):
    return '<script type="application/octet-stream" id="%s"%s>%s</script>' % (id_, extra, base64.b64encode(body).decode('ascii'))


def main():
    js = '\n'.join(read(n + '.js') for n in JS)
    assert '</script' not in js.lower()
    glb = []
    for n in ('kurenai', 'aoi'):
        b = data(n + '.kvz'); assert len(gzip.decompress(b)) > 4 << 20, n
        glb.append(tag('glb-' + n, b))
    lp = json.loads(data('bgm.json').decode('utf-8'))
    bgm = tag('bgm', data('bgm.m4a'), ' data-a="%s" data-b="%s"' % (lp['loopStart'], lp['loopEnd']))
    html = read('page.html')
    for mark, s in (('<!--GLB-->', '\n'.join(glb)), ('<!--BGM-->', bgm), ('<!--JS-->', '<script>\n' + js + '\n</script>')):
        assert html.count(mark) == 1, mark
        html = html.replace(mark, s)
    import page_data; out = page_data.slim_page(html).encode('utf-8')      # 公開するページは、覚え書きと余白を落とす（page_data.py）
    if len(out) > LIMIT: sys.exit('hiroba.html が %d MB をこえました' % (LIMIT >> 20))
    if b'\r' in out: sys.exit('CR が入っています')
    with open(OUT, 'wb') as f:
        f.write(out)
    print('wrote', OUT, len(out) // 1024, 'KB')


if __name__ == '__main__':
    main()

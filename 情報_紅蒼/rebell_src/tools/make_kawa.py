# -*- coding: utf-8 -*-
"""第6章 第4話「甲突川」（むこう岸）の far_shore.html を作る（index.html のとなり）。

  人物・空・音・絵の道具は、第2話（rebell_src/stages/sora/）の部品をそのまま読む。この話のための部品は rebell_src/stages/kawa/（ka_ で始まる名前）。
  第2話の部品のうち、夕やみの色などのために変える所は、下の EDITS で、決まった文を 1 か所ずつ置きかえる（第2話のファイルは変えない）。
  紅と蒼の 3D モデル（stages/sora/data。無ければ sky_wind.html から取り出す）は、第2・3話と同じ物。

使い方:  python rebell_src/tools/make_kawa.py [書き出し先]
"""
import base64, io, os, re, sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import make_sora as SO      # モデルの読みかた
import make_shiro as SH     # 夕方の空にするための置きかえは、第3話と同じ物を使う

ROOT = os.path.normpath(os.path.join(HERE, '..', '..'))
DIRS = {'ka': os.path.join(HERE, '..', 'stages', 'kawa'), 'si': os.path.join(HERE, '..', 'stages', 'shiro')}
LIMIT = 16 * 1024 * 1024
JS = ['kv', 'face', 'fx', 'chara', 'up_base', 'ka_base', 'up_mesh', 'up_atlas', 'up_atlas2', 'ka_art', 'ka_sora', 'so_sora', 'up_depth', 'ka_town', 'ka_mono', 'ka_view',
      'ka_ishi', 'ka_input', 'up_sound', 'ka_sound', 'up_spark', 'ka_fx', 'ka_crew', 'ka_cam', 'so_face', 'si_face', 'ka_talk', 'ka_hud', 'ka_scene', 'ka_flow', 'ka_main']
SHAPES = ['ka_town', 'ka_mono']      # 絵（アトラス）の名前を使うファイル
EDITS = [e for e in SH.EDITS if e[0] in ('so_sora', 'chara')] + [
    ('so_sora', 'UP.KAKO = [9953, 1000, 1484];', 'UP.KAKO = [-1200, 1000, -9900];'),      # 桜島は、川しも（うしろ）に見える
]


def read(name):
    d = DIRS['ka'] if name == 'page.html' else DIRS.get(name[:2] if name[2:3] == '_' else '', SO.SRC)
    with io.open(os.path.join(d, name if '.' in name else name + '.js'), 'r', encoding='utf-8', newline='') as f:
        return f.read().replace('\r\n', '\n')


def used(src):
    names = set(re.findall(r"add\('([a-z0-9]+)', *[0-9.]+, *[0-9.]+", src['up_atlas'] + src['up_atlas2'] + src['ka_art']))
    word = set(re.findall(r"'([a-z0-9]+)'", ''.join(src[n] for n in SHAPES if n in src)))
    return sorted((names & word) | {'white'})


def faces(src, talk):
    """会話で使う顔の絵だけを残す（so_face.js と si_face.js の中から）"""
    need = set(('kurenai_' if w == 'k' else 'aoi_') + f for w, f in re.findall(r"(?<![\w.])([ka])\('(\w+)'", talk))
    have = {}
    for n in ('so_face', 'si_face'):
        for k, v in re.findall(r"^\s*(\w+): ('data:image/[^']+')", src[n], re.M): have.setdefault(k, v)
    lack = sorted(need - set(have))
    if lack: sys.exit('会話の顔が足りません: ' + ', '.join(lack) + ' / ある物: ' + ', '.join(sorted(have)))
    return 'window.UP.FACE = {\n' + ',\n'.join('  %s: %s' % (k, have[k]) for k in sorted(need)) + '\n};\n'


def build(names=JS, page=None, more=None):
    src = {n: read(n) for n in names}
    for name, a, b in EDITS:
        if name not in src: continue
        s = src[name]; n = len(a.findall(s)) if hasattr(a, 'findall') else s.count(a)
        if n != 1: sys.exit('%s.js の置きかえる文が %d か所あります: %s' % (name, n, str(a)[:80]))
        src[name] = a.sub(lambda m: b, s) if hasattr(a, 'sub') else s.replace(a, b)
    if more: src.update(more); names = list(names) + [n for n in more if n not in names]
    src['up_atlas'] = 'window.UP = window.UP || {}; UP.USE = {%s};\n' % ', '.join("'%s': 1" % k for k in used(src)) + src['up_atlas']
    src['ka_art'] += '\nUP.USE = null;\n'
    if 'ka_talk' in src:
        src['so_face'] = faces(src, src['ka_talk']); src['si_face'] = ''
    js = '\n'.join(src[n] for n in names)
    if '</script' in js.lower(): sys.exit('JS の中に </script があります')
    glb = ['<script type="application/octet-stream" id="glb-%s">%s</script>' % (n, base64.b64encode(SO.model(n)).decode('ascii')) for n in ('kurenai', 'aoi')]
    html = page or read('page.html')
    for mark, s in (('<!--GLB-->', '\n'.join(glb)), ('<!--JS-->', '<script>\n' + js + '\n</script>')):
        if html.count(mark) != 1: sys.exit('置きかえる印が 1 つではありません: ' + mark)
        html = html.replace(mark, s)
    return html


def main():
    dst = sys.argv[1] if len(sys.argv) > 1 else os.path.join(ROOT, 'far_shore.html')
    import page_data; out = page_data.slim_page(build()).encode('utf-8')      # 公開するページは、覚え書きと余白を落とす（page_data.py）
    if len(out) > LIMIT: sys.exit('far_shore.html が %d MB をこえました' % (LIMIT >> 20))
    if len(out) < 6 << 20: sys.exit('far_shore.html が小さすぎます（モデルが入っていない）')
    if b'\r' in out: sys.exit('CR が入っています')
    with open(dst, 'wb') as f: f.write(out)
    print('wrote', dst, len(out) // 1024, 'KB')


if __name__ == '__main__':
    main()

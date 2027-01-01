# -*- coding: utf-8 -*-
"""第3章 古仁屋の寄り道「引き潮の宮」（月詠ルイ、海から立つ月の塔）のページを、1 つの HTML にまとめる。

  rebell_src/stages/shio の画面・操作・曲と音・顔の描き方に、Unity が書き出した 4 つと、ルイの形・骨・動き・光の絵の箱（packs）を合わせて、ebb_shrine.html を作る。
  ファイルをじかに開いても、本体（index.html）の中の iframe でも動くように、外の物は 1 つも読まない形にする。

  使い方:  python -X utf8 make_shio.py [--web Unity の書き出し] [--packs 箱のフォルダー] [--kao 顔の描き方 kao_e.js] [--src 画面のフォルダー] [--page 組み上がったページ] [--out 出す所] [--fast]
    書き出し・箱・kao_e.js は GitHub に載せていない。手元に無い物は、組み上がった ebb_shrine.html から、そのまま取り出して使う。
    だから、画面・言葉・操作・曲と音だけなら、Unity の無い所でも、引数なしで直せる（登り道・敵・しかけ・動き・塗りは Unity の側。unity/shio/README.md）
"""
import argparse, base64, gzip, io, os, re
from concurrent.futures import ThreadPoolExecutor

HERE = os.path.dirname(os.path.abspath(__file__)); SRC = os.path.normpath(os.path.join(HERE, '..', 'stages', 'shio')); PAGE = os.path.normpath(os.path.join(HERE, '..', '..', 'ebb_shrine.html'))
BUILD = os.path.join(os.path.expanduser('~'), 'UnityProjects', 'hikishio', 'Builds', 'web', 'Build'); DATA = os.path.join(SRC, 'data')
JS = ['kao', 'boot', 'input', 'song', 'snd', 'main']      # この前に、顔の描き方 kao_e.js が入る
WEB = ['web.data', 'web.wasm', 'web.framework.js']
PACK = ['rig.tpk', 'clips.tpk', 'rui.bytes', 'rui.lift', 'rui.morph', 'fx.tpk', 'fx.png', 'petal.png']      # 骨・動き・ルイの形・塗りの重なり・表情・光の絵の表・光の絵・花びら


def read(p):
    with open(p, 'rb') as f: return f.read()


def text(p):
    with io.open(p, 'r', encoding='utf-8', newline='') as f: return f.read().replace('\r\n', '\n')


def hide(raw, name):
    """Unity の書き出しには、作った PC のフォルダーの道が入ることがある。公開するページなので、プロジェクトの中の道（Assets/…）だけを残す。
    ほかの場所がずれないように、長さは変えない（前を空白でうめる）。まだ残っていたら、組まずに止まる"""
    raw = re.sub(rb'[A-Z]:[\\/]Users[\\/][\x20-\x7e]{1,200}?(?=[\\/]Assets[\\/])', lambda m: b' ' * len(m[0]), raw)
    if re.search(rb'[A-Za-z]:[\\/]+Users[\\/][\x20-\x7e]{0,80}|/home/[a-z]+/[\x20-\x7e]{0,60}|[\w.]+@gmail', raw): raise SystemExit('%s の中に、作った所の道がのこっています' % name)
    return raw


def esc(t): return re.sub(r'(?i)</(script)', r'<\\/\1', t).strip('\n')


def old_of(page):
    """組み上がったページの中の箱と、読みこみの台本、顔の描き方"""
    if not os.path.isfile(page): return {}
    t = text(page); old = {m[1]: m[2] for m in re.finditer(r'<script type="application/octet-stream" id="([^"]+)">([^<]*)</script>', t)}
    for i in ('loader', 'kaoe'):
        m = re.search(r'<script id="%s">\n(.*?)\n</script>' % i, t, re.S)
        if m: old[i] = m[1]
    return old


def main():
    a = argparse.ArgumentParser(); a.add_argument('--web', default=BUILD); a.add_argument('--packs', default=os.path.join(DATA, 'packs')); a.add_argument('--kao', default=os.path.join(DATA, 'kao_e.js')); a.add_argument('--src', default=SRC)
    a.add_argument('--page', default=PAGE); a.add_argument('--out', default=PAGE); a.add_argument('--fast', action='store_true', help='縮め方をゆるくして、早く組む（ためし用）'); o = a.parse_args(); old = old_of(o.page); used = []

    def need(i):
        if i not in old: raise SystemExit('%s が、手元にも、組み上がったページ（%s）にもありません' % (i, o.page))
        used.append(i); return old[i]

    def box(n, p):
        if not os.path.isfile(p): return n, need('p-' + n), 0
        r = hide(read(p), n); return n, base64.b64encode(gzip.compress(r, 1 if o.fast else 9, mtime=0)).decode('ascii'), len(r)

    def code(i, p):
        if not os.path.isfile(p): return need(i)
        t = esc(text(p)); hide(t.encode('utf-8'), i); return t
    web = [os.path.isfile(os.path.join(o.web, n)) for n in WEB + ['web.loader.js']]
    if any(web) and not all(web): raise SystemExit('Unity の書き出しが、そろっていません: ' + o.web)
    with ThreadPoolExecutor(4) as ex: L = list(ex.map(lambda x: box(*x), [(n, os.path.join(o.packs, n)) for n in PACK] + [(n, os.path.join(o.web, n)) for n in WEB]))
    for n, s, k in L: print('  %-18s %s' % (n, '前のページから' if not k else '%6.2f MB → %6.2f MB' % (k / 1e6, len(s) / 1e6)))
    top = ''.join('<script type="application/octet-stream" id="p-%s">%s</script>\n' % (n, s) for n, s, k in L) + '<script id="loader">\n%s\n</script>' % code('loader', os.path.join(o.web, 'web.loader.js'))
    js = '<script id="kaoe">\n%s\n</script>\n' % code('kaoe', o.kao) + '\n'.join('<script>\n%s\n</script>' % code(n + '.js', os.path.join(o.src, n + '.js')) for n in JS)
    page = text(os.path.join(o.src, 'page.html'))
    for m in ('<!--PACKS-->', '<!--SCRIPTS-->'):
        if page.count(m) != 1: raise SystemExit('page.html に %s が 1 つありません' % m)
    page = page.replace('<!--PACKS-->', top).replace('<!--SCRIPTS-->', js)
    import page_data; page = page_data.slim_page(page)      # 公開するページは、覚え書きと余白を落とす（page_data.py）
    with io.open(o.out, 'w', encoding='utf-8', newline='') as f: f.write(page)
    print('%s  %.2f MB（前のページから取り出した物 %d）' % (o.out, os.path.getsize(o.out) / 1e6, len(used)))


if __name__ == '__main__': main()

# -*- coding: utf-8 -*-
"""第4章 与論の外伝「百鬼一矢」（？？？、弓の狙撃）のページを、1 つの HTML にまとめる。

  rebell_src/stages/hyakki の画面・操作・曲と音に、Unity が書き出した 4 つを合わせて、one_arrow.html を作る。
  ファイルをじかに開いても、本体（index.html）の中の iframe でも動くように、外の物は 1 つも読まない形にする。

  使い方:  python -X utf8 make_hyakki.py [--web Unity の書き出し] [--src 画面のフォルダー] [--page 組み上がったページ] [--out 出す所] [--fast]
    書き出しは GitHub に載せていない。手元に無ければ、組み上がった one_arrow.html から、そのまま取り出して使う。
    だから、画面・操作・曲と音だけなら、Unity の無い所でも、引数なしで直せる（遊び・せりふ・魔物・塗りは Unity の側。unity/hyakki/README.md）
"""
import argparse, base64, gzip, io, os, re
from concurrent.futures import ThreadPoolExecutor

HERE = os.path.dirname(os.path.abspath(__file__)); SRC = os.path.normpath(os.path.join(HERE, '..', 'stages', 'hyakki')); PAGE = os.path.normpath(os.path.join(HERE, '..', '..', 'one_arrow.html'))
BUILD = os.path.join(os.path.expanduser('~'), 'UnityProjects', 'hyakki', 'Builds', 'web', 'Build')
JS = ['boot', 'input', 'song', 'snd', 'main']
WEB = ['web.data', 'web.wasm', 'web.framework.js']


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
    """組み上がったページの中の箱と、読みこみの台本"""
    if not os.path.isfile(page): return {}
    t = text(page); old = {m[1]: m[2] for m in re.finditer(r'<script type="application/octet-stream" id="([^"]+)">([^<]*)</script>', t)}
    m = re.search(r'<script id="loader">\n(.*?)\n</script>', t, re.S)
    if m: old['loader'] = m[1]
    return old


def main():
    a = argparse.ArgumentParser(); a.add_argument('--web', default=BUILD); a.add_argument('--src', default=SRC); a.add_argument('--page', default=PAGE); a.add_argument('--out', default=PAGE); a.add_argument('--fast', action='store_true', help='縮め方をゆるくして、早く組む（ためし用）'); o = a.parse_args(); old = old_of(o.page); used = []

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
    with ThreadPoolExecutor(3) as ex: L = list(ex.map(lambda n: box(n, os.path.join(o.web, n)), WEB))
    for n, s, k in L: print('  %-18s %s' % (n, '前のページから' if not k else '%6.2f MB → %6.2f MB' % (k / 1e6, len(s) / 1e6)))
    top = ''.join('<script type="application/octet-stream" id="p-%s">%s</script>\n' % (n, s) for n, s, k in L) + '<script id="loader">\n%s\n</script>' % code('loader', os.path.join(o.web, 'web.loader.js'))
    js = '\n'.join('<script>\n%s\n</script>' % code(n + '.js', os.path.join(o.src, n + '.js')) for n in JS)
    page = text(os.path.join(o.src, 'page.html')); kao = 'data:image/webp;base64,' + base64.b64encode(read(os.path.join(o.src, 'art', 'kao.webp'))).decode('ascii')
    for m, v in (('/*FUDE*/', text(os.path.join(o.src, 'art', 'fude.css'))), ('<!--DAI-->', text(os.path.join(o.src, 'art', 'dai.svg')))):
        if page.count(m) != 1: raise SystemExit('page.html に %s が 1 つありません' % m)
        page = page.replace(m, v)
    page = page.replace('url(/*KAO*/)', 'var(--kao)').replace(':root{', ':root{--kao:url(%s);' % kao, 1)
    import page_data; page = page_data.slim_page(page)      # 公開するページは、覚え書きと余白を落とす（page_data.py）
    for m in ('<!--PACKS-->', '<!--SCRIPTS-->'):
        if page.count(m) != 1: raise SystemExit('page.html に %s が 1 つありません' % m)
    page = page.replace('<!--PACKS-->', top).replace('<!--SCRIPTS-->', page_data.slim_page(js))
    with io.open(o.out, 'w', encoding='utf-8', newline='') as f: f.write(page)
    print('%s  %.2f MB（前のページから取り出した物 %d）' % (o.out, os.path.getsize(o.out) / 1e6, len(used)))


if __name__ == '__main__': main()

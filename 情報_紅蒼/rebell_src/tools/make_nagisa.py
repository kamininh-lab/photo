# -*- coding: utf-8 -*-
"""第4章 与論の寄り道「渚の殻あわせ」（中橋 ひまりとレオナ、2D の落ち物パズル）のページを、1 つの HTML にまとめる。

  rebell_src/stages/nagisa の画面・操作・曲と音に、Unity が書き出した 4 つ（遊びと絵）を合わせて、turtle_shore.html を作る。
  ファイルをじかに開いても、本体（index.html）の中の iframe でも動くように、外の物は 1 つも読まない形にする。

  使い方:  python -X utf8 make_nagisa.py [--web Unity の書き出し] [--page 組み上がったページ] [--out 出す所] [--zen]
    書き出しは GitHub に載せていない。手元に無ければ、組み上がった turtle_shore.html から、そのまま取り出して使う（曲・音・操作だけなら、Unity の無い所でも、引数なしで直せる）
    --zen = はじめから、全部の面と「朝まで」をえらべる、確かめ用（公開しない）
"""
import argparse, base64, gzip, os, re

HERE = os.path.dirname(os.path.abspath(__file__)); SRC = os.path.normpath(os.path.join(HERE, '..', 'stages', 'nagisa')); PAGE = os.path.normpath(os.path.join(HERE, '..', '..', 'turtle_shore.html'))
BUILD = os.path.join(os.path.expanduser('~'), 'UnityProjects', 'nagisakara', 'Builds', 'web', 'Build')
JS = ['boot', 'input', 'gakki', 'kyoku', 'oto', 'main']; WEB = ['web.data', 'web.wasm', 'web.framework.js']


def read(p):
    with open(p, 'rb') as f: return f.read()


def text(p): return read(p).decode('utf-8').replace('\r\n', '\n')


def esc(t): return re.sub(r'(?i)</(script)', r'<\\/\1', t).strip('\n')


def hide(raw, name):
    """Unity の書き出しに入ることのある、作った PC のフォルダーの道を消す。ほかの場所がずれないように、長さは変えない（空白でうめる）"""
    raw = re.sub(rb'[A-Z]:[\\/]Users[\\/][\x20-\x7e]{1,200}?(?=[\\/]Assets[\\/])', lambda m: b' ' * len(m[0]), raw); k = re.search(rb'[A-Za-z]:[\\/]+Users[\\/][\x20-\x7e]{0,80}|/home/[a-z]+/[\x20-\x7e]{0,60}|[\w.]+@gmail', raw)
    if k: raise SystemExit('%s の中に、作った所の道がのこっています' % name)
    return raw


def main():
    a = argparse.ArgumentParser(); a.add_argument('--web', default=BUILD); a.add_argument('--page', default=PAGE); a.add_argument('--out', default=PAGE); a.add_argument('--fast', action='store_true'); a.add_argument('--zen', action='store_true'); o = a.parse_args(); old = {}
    if any(not os.path.isfile(os.path.join(o.web, n)) for n in WEB + ['web.loader.js']):
        if not os.path.isfile(o.page): raise SystemExit('Unity の書き出し（%s）も、組み上がったページ（%s）もありません' % (o.web, o.page))
        old = {m[1] or 'loader': m[2] or m[3] for m in re.finditer(r'<script type="application/octet-stream" id="p-([^"]+)">([^<]*)</script>|<script id="loader">\n(.*?)\n</script>', text(o.page), re.S)}; print('Unity の書き出しは、前のページから取り出した')
    s = ''
    for n in WEB:
        if old: z = old[n]
        else: z = base64.b64encode(gzip.compress(hide(read(os.path.join(o.web, n)), n), 1 if o.fast else 9, mtime=0)).decode()
        print('  %-18s %6.2f MB' % (n, len(z) / 1e6)); s += '<script type="application/octet-stream" id="p-%s">%s</script>\n' % (n, z)
    load = old['loader'] if old else esc(text(os.path.join(o.web, 'web.loader.js'))); hide(load.encode('utf-8'), 'loader'); page = text(os.path.join(SRC, 'page.html')); png = lambda n: 'data:image/png;base64,' + base64.b64encode(read(os.path.join(SRC, n))).decode()
    for m, t in (('<!--YOMI-->', png('yomi.png')), ('<!--HARI-->', png('hari.png')), ('<!--PACKS-->', s + '<script id="loader">\n%s\n</script>' % load), ('<!--SCRIPTS-->', '\n'.join('<script id="s-%s">\n%s\n</script>' % (n, esc(text(os.path.join(SRC, n + '.js')))) for n in JS))):
        if page.count(m) != 1: raise SystemExit('page.html に %s が 1 つありません' % m)
        page = page.replace(m, t)
    if o.zen: k = '<script>window.NAGISA={YOMI:'; assert page.count(k) == 1; page = page.replace(k, '<script>window.NAGISA_ZEN=1;window.NAGISA={YOMI:')
    import page_data; page = page_data.slim_page(page)      # 公開するページは、覚え書きと余白を落とす（page_data.py）
    with open(o.out, 'w', encoding='utf-8', newline='') as f: f.write(page)
    print('%s  %.2f MB' % (o.out, os.path.getsize(o.out) / 1e6))


if __name__ == '__main__': main()

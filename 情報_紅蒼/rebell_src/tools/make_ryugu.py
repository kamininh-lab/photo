# -*- coding: utf-8 -*-
"""指宿の寄り道「竜宮の海へ」のページを、1 つの HTML にまとめる。

  Unity が書き出した物（UnityProjects/rebell-side-trips/Builds/web/Build の 4 つ）と、rebell_src/stages/ryugu の画面の字・会話・音を合わせて、ryugu_sea.html を作る。
  ファイルをじかに開いても、本体（index.html）の中の iframe でも動くように、外の物は 1 つも読まない形にする。

  使い方:  python -X utf8 make_ryugu.py [--build Unity の書き出しのフォルダー] [--page 組み上がったページ] [--out 出す所] [--trial 出す所]
    Unity の書き出しが手元に無いときは、組み上がった ryugu_sea.html から、Unity の側をそのまま取り出して使う（会話・字・音だけなら、Unity の無い所でも直せる）
    --trial … 画面の字を付けない、重さと速さを測るためのページを作る
"""
import argparse, base64, glob, gzip, io, os, re, sys

HERE = os.path.dirname(os.path.abspath(__file__)); SRC = os.path.normpath(os.path.join(HERE, '..', 'stages', 'ryugu')); ROOT = os.path.normpath(os.path.join(HERE, '..', '..'))
BUILD = os.path.join(os.path.expanduser('~'), 'UnityProjects', 'rebell-side-trips', 'Builds', 'web')


def text(p):
    with io.open(p, 'r', encoding='utf-8', newline='') as f: return f.read().replace('\r\n', '\n')


def one(build, pat):
    L = glob.glob(os.path.join(build, 'Build', pat))
    if len(L) != 1: raise SystemExit('%s が 1 つに決まりません: %s' % (pat, L))
    return L[0]


def hide(raw):
    """Unity の書き出しには、作った PC のフォルダーの道が、台本の名前として入ることがある（[CallerFilePath]。描く順を組む部品が使う）。
    公開するページなので、プロジェクトの中の道（Assets/…）だけを残す。ほかの場所がずれないように、長さは変えない（前を空白でうめる）"""
    raw = re.sub(rb'[A-Z]:[\\/]Users[\\/][\x20-\x7e]{1,200}?(?=[\\/]Assets[\\/])', lambda m: b' ' * len(m[0]), raw)
    k = re.search(rb'[A-Z]:[\\/]+Users[\\/][\x20-\x7e]{0,80}', raw)
    if k: raise SystemExit('書き出しの中に、作った PC のフォルダーの道がのこっています: ' + k[0].decode('ascii'))
    return raw


def box(tag, path):
    with open(path, 'rb') as f: raw = hide(f.read())
    z = gzip.compress(raw, 9, mtime=0); print('  %-5s %6.2f MB → 縮めて %6.2f MB' % (tag, len(raw) / 1e6, len(z) / 1e6))
    return '<script type="application/octet-stream" id="u-%s">%s</script>\n' % (tag, base64.b64encode(z).decode('ascii'))


A, B = '<!--UNITY-->', '<!--/UNITY-->'


def unity(build, page):
    """Unity の側（中身 3 つと、読みこみの台本）。書き出しが無ければ、前のページから"""
    if not os.path.isdir(os.path.join(build, 'Build')):
        s = text(page) if os.path.isfile(page) else ''; i, j = s.find(A), s.find(B)
        if i < 0 or j < i: raise SystemExit('Unity の書き出し（%s）も、組み上がったページ（%s）も見つかりません' % (build, page))
        print('  Unity の書き出しが無いので、%s から取り出しました' % page); return s[i + len(A):j]
    out = box('data', one(build, '*.data')) + box('wasm', one(build, '*.wasm')) + box('fw', one(build, '*.framework.js'))
    js = text(one(build, '*.loader.js'))
    if '</script' in js.lower(): js = re.sub(r'(?i)</(script)', r'<\\/\1', js)
    return out + '<script>\n' + js + '\n</script>'


def scripts(names):
    return '\n'.join('<script>\n%s</script>' % text(os.path.join(SRC, n)) for n in names)


def main():
    a = argparse.ArgumentParser(); a.add_argument('--trial'); a.add_argument('--build', default=BUILD); a.add_argument('--out'); a.add_argument('--page', default=os.path.join(ROOT, 'ryugu_sea.html')); o = a.parse_args(); page = text(os.path.join(SRC, 'trial.html' if o.trial else 'page.html'))
    names = ['boot.js'] if o.trial else re.findall(r'<!--JS:([\w./]+)-->', page); html = page.replace(A, A + unity(o.build, o.page) + B)
    if o.trial: html = html.replace('<!--JS-->', scripts(names))
    else:
        for n in names: html = html.replace('<!--JS:%s-->' % n, scripts([n]))
    out = o.trial or o.out or os.path.join(ROOT, 'ryugu_sea.html')
    if not o.trial: import page_data; html = page_data.slim_page(html)      # 公開するページは、覚え書きと余白を落とす（page_data.py）
    with io.open(out, 'w', encoding='utf-8', newline='') as f: f.write(html)
    print('%s  %.2f MB' % (out, os.path.getsize(out) / 1e6))


if __name__ == '__main__': main()

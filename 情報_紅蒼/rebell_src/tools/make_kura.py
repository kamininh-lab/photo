# -*- coding: utf-8 -*-
"""第3章 奄美の寄り道「おかえりの倉庫」（紅と蒼、2D の倉庫番）のページを、1 つの HTML にまとめる。

  rebell_src/stages/kura の断片（遊び・話・曲と音）に、詰めた絵を合わせて、cargo_home.html を作る。Unity は使っていない（素の JavaScript と Canvas）。
  ファイルをじかに開いても、本体（index.html）の中の iframe でも動くように、外の物は 1 つも読まない形にする。

  使い方:  python -X utf8 make_kura.py [--page 組み上がったページ] [--out 出す所] [--zen]
    詰めた絵（stages/kura/*.png。e/kumi.py が作る）は GitHub に載せていない。手元に無ければ、組み上がった cargo_home.html から、そのまま取り出して使う（遊び・話・曲だけなら、引数なしで直せる。
    ただし、字の絵も詰めてあるので、まだ使っていない字を台詞に足した時は、e/kumi.py をかけ直す）
    --zen = はじめから、全部の面をえらべる、見ていただく版（公開しない）
"""
import argparse, base64, os, re

HERE = os.path.dirname(os.path.abspath(__file__)); SRC = os.path.normpath(os.path.join(HERE, '..', 'stages', 'kura')); PAGE = os.path.normpath(os.path.join(HERE, '..', '..', 'cargo_home.html'))
JS = ['gakki', 'kyoku', 'oto', 'kimari', 'men', 'hanasi', 'e', 'input', 'app', 'main']; EZU = {'e': 'e', 'g': 'g', **{n: 'b_' + n for n in ('soko_y', 'soko_t', 'fune_y', 'fune_t', 'sora0', 'sora1', 'sora2', 'sora3')}}


def text(p):
    with open(p, 'rb') as f: return f.read().decode('utf-8').replace('\r\n', '\n')


def esc(t): return re.sub(r'(?i)</(script)', r'<\\/\1', t).strip('\n')


def main():
    a = argparse.ArgumentParser(); a.add_argument('--page', default=PAGE); a.add_argument('--out', default=PAGE); a.add_argument('--zen', action='store_true'); o = a.parse_args(); pic = {}
    if all(os.path.isfile(os.path.join(SRC, f + '.png')) for f in EZU.values()):
        for k, f in EZU.items():
            with open(os.path.join(SRC, f + '.png'), 'rb') as h: pic[k] = base64.b64encode(h.read()).decode()
    else:
        if not os.path.isfile(o.page): raise SystemExit('詰めた絵（stages/kura/*.png）も、組み上がったページ（%s）もありません' % o.page)
        m = re.search(r'EZU:\{([^}]*)\}', text(o.page)); pic = dict(re.findall(r'"(\w+)":"data:image/png;base64,([^"]+)"', m.group(1))); print('詰めた絵は、前のページから取り出した')
        if set(pic) != set(EZU): raise SystemExit('前のページの絵が、そろっていません')
    s = '<script>window.KURA={EZU:{' + ','.join('"%s":"data:image/png;base64,%s"' % (k, pic[k]) for k in EZU) + '},EHYO:' + text(os.path.join(SRC, 'e.json')).strip() + '};' + ('window.KURA_ZEN=1;' if o.zen else '') + '</script>\n'
    s += '\n'.join('<script id="s-%s">\n%s\n</script>' % (n, esc(text(os.path.join(SRC, n + '.js')))) for n in JS)
    page = text(os.path.join(SRC, 'page.html'))
    if page.count('<!--SCRIPTS-->') != 1: raise SystemExit('page.html に <!--SCRIPTS--> が 1 つありません')
    import page_data; page = page_data.slim_page(page.replace('<!--SCRIPTS-->', s))      # 公開するページは、覚え書きと余白を落とす（page_data.py）
    with open(o.out, 'w', encoding='utf-8', newline='') as f: f.write(page)
    print('%s  %.2f MB' % (o.out, os.path.getsize(o.out) / 1e6))


if __name__ == '__main__': main()

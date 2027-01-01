# -*- coding: utf-8 -*-
"""第3章 奄美の寄り道「島灯りの空」（紅と蒼が、灯りの消えた奄美大島の空を飛び、笠利の空港へ降りる）のページを、1 つの HTML にまとめる。

  rebell_src/stages/akari の画面・操作・ことば・曲と音に、志布志（moon）の音を作る計算、顔を描く道具（hiroba/face.js）、会話の顔（ryugu/faces.js）、Unity が書き出した 4 つと、島・人・絵の箱（packs）を合わせて、island_lights.html を作る。
  ファイルをじかに開いても、本体（index.html）の中の iframe でも動くように、外の物は 1 つも読まない形にする。

  使い方:  python -X utf8 make_akari.py [--web Unity の書き出し] [--packs 箱のフォルダー] [--src 画面のフォルダー] [--page 組み上がったページ] [--out 出す所] [--fast] [--kara]
    書き出しと箱は GitHub に載せていない。手元に無い物は、組み上がった island_lights.html から、そのまま取り出して使う。
    だから、画面・ことば・曲と音だけなら、Unity の無い所でも、引数なしで直せる（飛ぶ決まり・景色は Unity の側。unity/akari/README.md）
    --kara = 箱と書き出しを入れない（画面だけを試す時）
"""
import argparse, base64, gzip, io, os, re
from concurrent.futures import ThreadPoolExecutor

HERE = os.path.dirname(os.path.abspath(__file__)); SRC = os.path.normpath(os.path.join(HERE, '..', 'stages', 'akari')); PAGE = os.path.normpath(os.path.join(HERE, '..', '..', 'island_lights.html'))
BUILD = os.path.join(os.path.expanduser('~'), 'UnityProjects', 'shimaakari', 'Builds', 'web', 'Build'); DATA = os.path.join(SRC, 'data')
MOTO = [('moon_math', 'moon/moon_math.js'), ('moon_synth', 'moon/moon_synth.js'), ('moon_score', 'moon/moon_score.js'), ('moon_audio', 'moon/moon_audio.js'), ('face', 'hiroba/face.js')]      # ほかのステージから、そのまま借りる物（rebell_src/stages の中）
JS = ['chizu', 'hanashi', 'song', 'boot', 'oto', 'input', 'main']
KAO = ['kurenai_' + n for n in ('cheer', 'surprise', 'wonder', 'resolve', 'grin', 'tehe', 'warm')] + ['aoi_' + n for n in ('normal', 'cool', 'puzzled', 'relief', 'smile', 'surprise')]
WEB = ['web.data', 'web.wasm', 'web.framework.js']
PACK = ['aoi.bytes', 'kurenai.bytes', 'basho.txt', 'chika.bin', 'hei.bin', 'ie.bin', 'jimen.bin', 'kishi.bin', 'kuruma.bin', 'michi.bin', 'mono.bin', 'sora.bin', 'taka.bin', 'tomo.bin'] + [n + '.avif' for n in ('asa', 'kage', 'ki_f', 'ki_i', 'ki_r', 'kome', 'kumo_a', 'kumo_b', 'kumo_c', 'kumo_d', 'kusa', 'mura', 'nami', 'nami2', 'niji', 'nuno', 'riku', 'usugumo')]      # 人の形と動き、島の高さ・岸・集落・家・道・車、地面の写真（chika = 1 点 1 m、jimen = 4〜8 m）、空の表、木・草・雲・海・森の絵。作り方は unity/akari/README.md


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
    for i in ('loader',):
        m = re.search(r'<script id="%s">\n(.*?)\n</script>' % i, t, re.S)
        if m: old[i] = m[1]
    return old


def main():
    a = argparse.ArgumentParser(); a.add_argument('--web', default=BUILD); a.add_argument('--packs', default=os.path.join(DATA, 'packs')); a.add_argument('--src', default=SRC)
    a.add_argument('--page', default=PAGE); a.add_argument('--out', default=PAGE); a.add_argument('--fast', action='store_true', help='縮め方をゆるくして、早く組む（ためし用）'); a.add_argument('--kara', action='store_true'); a.add_argument('--moto', default=os.path.normpath(os.path.join(HERE, '..', 'stages')), help='rebell_src/stages のフォルダー'); o = a.parse_args(); old = old_of(o.page); used = []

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
    with ThreadPoolExecutor(4) as ex: L = list(ex.map(lambda x: box(*x), [(n, os.path.join(o.packs, n)) for n in PACK] + [(n, os.path.join(o.web, n)) for n in WEB])) if not o.kara else []
    for n, s, k in L: print('  %-18s %s' % (n, '前のページから' if not k else '%6.2f MB → %6.2f MB' % (k / 1e6, len(s) / 1e6)))
    top = ''.join('<script type="application/octet-stream" id="p-%s">%s</script>\n' % (n, s) for n, s, k in L) + ('' if o.kara else '<script id="loader">\n%s\n</script>' % code('loader', os.path.join(o.web, 'web.loader.js')))
    js = '\n'.join('<script>\n%s\n</script>' % code(n + '.js', os.path.join(o.src, n + '.js')) for n in JS)
    kao = text(os.path.join(o.moto, 'ryugu', 'faces.js')); K = ['%s: %s' % (n, re.search(r'\b%s: (\'[^\']+\')' % n, kao)[1]) for n in KAO]
    js = '\n'.join('<script>\n%s\n</script>' % esc(text(os.path.join(o.moto, *p.split('/')))) for n, p in MOTO) + '\n<script>\n(function (G) { G.AKARI = G.AKARI || {}; G.AKARI.FACES = {\n' + ',\n'.join(K) + '\n}; })(window);\n</script>\n' + js
    page = text(os.path.join(o.src, 'page.html'))
    for m in ('<!--PACKS-->', '<!--SCRIPTS-->'):
        if page.count(m) != 1: raise SystemExit('page.html に %s が 1 つありません' % m)
    page = page.replace('<!--PACKS-->', top).replace('<!--SCRIPTS-->', js)
    import page_data; page = page_data.slim_page(page)      # 公開するページは、覚え書きと余白を落とす（page_data.py）
    with io.open(o.out, 'w', encoding='utf-8', newline='') as f: f.write(page)
    print('%s  %.2f MB（前のページから取り出した物 %d）' % (o.out, os.path.getsize(o.out) / 1e6, len(used)))


if __name__ == '__main__': main()

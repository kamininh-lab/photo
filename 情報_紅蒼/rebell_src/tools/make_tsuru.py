# -*- coding: utf-8 -*-
"""第6章 第2話の寄り道「名を呼ぶ城」（花小路 千鶴、夜の鶴丸城）のページを、1 つの HTML にまとめる。

  rebell_src/stages/tsuru の画面の字・会話・音・台本（story.txt）に、Unity が書き出した 4 つと、城・人・動き・絵の箱（packs）を合わせて、crane_castle.html を作る。
  ファイルをじかに開いても、本体（index.html）の中の iframe でも動くように、外の物は 1 つも読まない形にする。

  使い方:  python -X utf8 make_tsuru.py [--web Unity の書き出し] [--packs 箱のフォルダー] [--art 顔と札の絵] [--page 組み上がったページ] [--out 出す所]
    書き出し・箱・絵は GitHub に載せていない。手元に無い物は、組み上がった crane_castle.html から、そのまま取り出して使う。
    だから、会話・字・音・台本（せりふ、敵の数、強さ）だけなら、Unity の無い所でも、引数なしで直せる
"""
import argparse, base64, gzip, io, json, os, re, sys
from concurrent.futures import ThreadPoolExecutor

HERE = os.path.dirname(os.path.abspath(__file__)); SRC = os.path.normpath(os.path.join(HERE, '..', 'stages', 'tsuru')); PAGE = os.path.normpath(os.path.join(HERE, '..', '..', 'crane_castle.html'))
BUILD = os.path.join(os.path.expanduser('~'), 'UnityProjects', 'rebell-tsurumaru', 'Builds', 'web', 'Build'); DATA = os.path.join(SRC, 'data')
JS = ['moji', 'deco', 'kao', 'art', 'boot', 'input', 'hud', 'talk', 'menu', 'song', 'sound', 'main']
WEB = ['web.data', 'web.wasm', 'web.framework.js']
PACK = ['rig.tpk', 'clips.tpk', 'crowd.tpk', 'fx.tpk', 'chizuru.bytes', 'chizuru.lift', 'watashi.bytes', 'watashi.lift', 'story.txt']      # 骨・動き・霊・光・千鶴の形・渡し守の形・台本
AREA = ['ote', 'niwa', 'roka', 'hiroma', 'yane', 'oku', 'hori']      # 大手橋・庭・廊下・大広間・大屋根・奥御書院・堀
PICS = [('castle', 94), ('paper', 94), ('crowd', 0), ('fx', 0)]      # 数字は WebP の細かさ。0 は、1 画素も変えない
ART = dict(fuda='fuda', kaoe='kaoe', moon='b_moon', matsu='b_matsu', wata='wata', wata2='wata2', kao='kao', normal='w_normal', smile='w_smile', say='w_say')


def text(p):
    with io.open(p, 'r', encoding='utf-8', newline='') as f: return f.read().replace('\r\n', '\n')


def read(p):
    with open(p, 'rb') as f: return f.read()


def hide(raw, name):
    """Unity の書き出しには、作った PC のフォルダーの道が、台本の名前として入ることがある（[CallerFilePath]。描く順を組む部品が使う）。
    公開するページなので、プロジェクトの中の道（Assets/…）だけを残す。ほかの場所がずれないように、長さは変えない（前を空白でうめる）"""
    raw = re.sub(rb'[A-Z]:[\\/]Users[\\/][\x20-\x7e]{1,200}?(?=[\\/]Assets[\\/])', lambda m: b' ' * len(m[0]), raw)
    k = re.search(rb'[A-Za-z]:[\\/]+Users[\\/][\x20-\x7e]{0,80}|/home/[a-z]+/[\x20-\x7e]{0,60}|[\w.]+@gmail', raw)
    if k: raise SystemExit('%s の中に、作った所の道がのこっています: %s' % (name, k[0].decode('latin-1')))
    return raw


def b64(b): return base64.b64encode(b).decode('ascii')


def tag(i, s): return '<script type="application/octet-stream" id="%s">%s</script>\n' % (i, s)


def webp(p, q):
    from PIL import Image
    im = Image.open(p).convert('RGBA'); o = io.BytesIO(); kw = dict(lossless=True, quality=90) if q == 0 else dict(quality=q, alpha_quality=100); im.save(o, 'WEBP', method=6, exact=True, **kw); return o.getvalue()


def boxes_of(page):
    """組み上がったページの中の箱・絵・読みこみの台本・顔の表"""
    old = {}
    if os.path.isfile(page):
        for m in re.finditer(r'<script type="application/octet-stream" id="([^"]+)">([^<]*)</script>|<script id="loader">\n(.*?)\n</script>|,\{kaoJ:(\{.*?\})\}\)</script>', text(page), re.S):
            if m[1]: old[m[1]] = m[2]
            elif m[3] is not None: old['loader'] = m[3]
            else: old['kaoJ'] = m[4]
    return old


def tsunagi(raw):
    """書き出しずみの web.framework.js に、いまの tsuru.jslib の TsuruFace（顔の絵の写し方）と、塗り方への小さな直し（kao.js の T.glsl）を入れる。Unity で書き出しなおさなくて済む。何度かけても同じ"""
    s = raw.decode('utf-8'); lib = text(os.path.join(SRC, '..', '..', 'unity', 'tsuru', 'Assets', 'Plugins', 'WebGL', 'tsuru.jslib')); m = re.search(r'TsuruFace: function \((.*?)\) (\{\n.*?\n  \})', lib, re.S); body = ' '.join(x.strip() for x in m[2].split('\n'))
    s, a = re.subn(r'function _TsuruFace\(who,\s*name,\s*tex,\s*dt\)\s*\{.*?return 1;?\s*\}', lambda _: 'function _TsuruFace(who,name,tex,dt)' + body, s, count=1, flags=re.S); mark = 'var source=GL.getSource(shader,count,string,length);'; add = 'if(window.TSURU&&TSURU.glsl)source=TSURU.glsl(source);'; b = s.count(mark)
    if a != 1 or b != 1: raise SystemExit('web.framework.js の形が変わっていて、つなぎ目を直せません（TsuruFace %d、getSource %d）' % (a, b))
    return (s if mark + add in s else s.replace(mark, mark + add)).encode('utf-8')


def main():
    a = argparse.ArgumentParser(); a.add_argument('--web', default=BUILD); a.add_argument('--packs', default=os.path.join(DATA, 'packs')); a.add_argument('--art', default=os.path.join(DATA, 'art')); a.add_argument('--page', default=PAGE); a.add_argument('--out', default=PAGE); o = a.parse_args()
    old = boxes_of(o.page); used = []

    def need(i):
        if i not in old: raise SystemExit('%s が、手元にも、組み上がったページ（%s）にもありません' % (i, o.page))
        used.append(i); return old[i]

    def zip_(i, p):
        if not os.path.isfile(p):
            if i != 'p-web.framework.js': return i, need(i), 0
            r = gzip.decompress(base64.b64decode(need(i))); q = tsunagi(r); return (i, old[i], 0) if q == r else (i, b64(gzip.compress(q, 9, mtime=0)), len(q))
        r = hide(read(p), i); r = tsunagi(r) if i == 'p-web.framework.js' else r; return i, b64(gzip.compress(r, 9, mtime=0)), len(r)

    def pic_(i, p, q): return (i, b64(webp(p, q)), os.path.getsize(p)) if os.path.isfile(p) else (i, need(i), 0)
    with ThreadPoolExecutor(4) as ex:
        jobs = [ex.submit(zip_, 'p-' + n, os.path.join(o.web, n)) for n in WEB] + [ex.submit(zip_, 'p-' + n, os.path.join(SRC if n == 'story.txt' else o.packs, n)) for n in PACK + ['area_%s.tpk' % x for x in AREA]] + [ex.submit(pic_, 'p-%s.rgba' % n, os.path.join(o.packs, n + '.png'), q) for n, q in PICS]
        L = [j.result() for j in jobs]
    for i, s, n in L: print('  %-22s %s' % (i, '前のページから' if not n else '%6.2f MB → %6.2f MB' % (n / 1e6, len(s) / 1e6)))
    boxes = ''.join(tag(i, s) for i, s, n in L)
    for i, f in ART.items():
        p = os.path.join(o.art, f + '.webp'); boxes += tag('i-' + i, b64(read(p)) if os.path.isfile(p) else need('i-' + i))
    p = os.path.join(o.web, 'web.loader.js'); load = re.sub(r'(?i)</(script)', r'<\\/\1', text(p)).strip('\n') if os.path.isfile(p) else need('loader'); hide(load.encode('utf-8'), 'loader')
    p = os.path.join(o.art, 'kao.json'); kao = json.dumps(json.loads(text(p)), separators=(',', ':')) if os.path.isfile(p) else need('kaoJ')
    page = text(os.path.join(SRC, 'page.html'))
    for m in ('<!--PACKS-->', '<!--SCRIPTS-->'):
        if page.count(m) != 1: raise SystemExit('page.html に %s が 1 つありません' % m)
    page = page.replace('<!--PACKS-->', boxes + '<script>window.TSURU=Object.assign(window.TSURU||{},{kaoJ:%s})</script>\n<script id="loader">\n%s\n</script>' % (kao, load))
    page = page.replace('<!--SCRIPTS-->', '\n'.join('<script>\n%s\n</script>' % re.sub(r'(?i)</(script)', r'<\\/\1', text(os.path.join(SRC, n + '.js')).strip('\n')) for n in JS))
    import page_data; page = page_data.slim_page(page)      # 公開するページは、覚え書きと余白を落とす（page_data.py）
    with io.open(o.out, 'w', encoding='utf-8', newline='') as f: f.write(page)
    print('%s  %.2f MB（前のページから取り出した物 %d）' % (o.out, os.path.getsize(o.out) / 1e6, len(used)))
    sys.dont_write_bytecode = True; import check_tsuru      # 台本と音に書いた名が、ぜんぶあるか（無い名は、遊んでも、黙って見のがされる）
    if check_tsuru.check(o.out): raise SystemExit('ページは作ったが、上の × を直して、もう一度作る')


if __name__ == '__main__': main()

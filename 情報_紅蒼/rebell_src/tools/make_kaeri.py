# -*- coding: utf-8 -*-
"""第5章の寄り道「ふたつの空席」（咲とひなたが、空の星砂号で地球へ帰る）のページを、1 つの HTML にまとめる。

  rebell_src/stages/kaeri の画面・操作・ことば・曲と、志布志（rebell_src/stages/moon）の音を作る計算・顔の絵に、Unity が書き出した 4 つと、形と絵の箱（Packs）を合わせて、homeward.html を作る。
  ファイルをじかに開いても、本体（index.html）の中の iframe でも動くように、外の物は 1 つも読まない形にする。

  使い方:  python -X utf8 make_kaeri.py [--web Unity の書き出し] [--packs 箱のフォルダー] [--page 組み上がったページ] [--out 出す所] [--fast]
    書き出しと箱が手元に無い時は、組み上がった homeward.html から、そのまま取り出して使う（画面・ことば・曲だけなら、Unity の無い所でも直せる）
"""
import argparse, base64, gzip, io, os, re
from concurrent.futures import ThreadPoolExecutor

HERE = os.path.dirname(os.path.abspath(__file__)); SRC = os.path.normpath(os.path.join(HERE, '..', 'stages', 'kaeri')); MOON = os.path.normpath(os.path.join(HERE, '..', 'stages', 'moon')); PAGE = os.path.normpath(os.path.join(HERE, '..', '..', 'homeward.html'))
PROJ = os.path.join(os.path.expanduser('~'), 'UnityProjects', 'kaeri'); BUILD = os.path.join(PROJ, 'Builds', 'web', 'Build'); PACKS = os.path.join(PROJ, 'Packs'); E = os.path.join(SRC, 'e')
JS = ['moon_math', 'moon_synth', 'moon_score', 'moon_audio', 'kao', 'song', 'boot', 'ji', 'snd', 'input', 'main']
WEB = ['web.data', 'web.wasm', 'web.framework.js']
PACK = ['base.pack', 'valley.pack', 'fleet.pack', 'props.pack', 'ship.pack', 'land.pack', 'moon_col.jpg', 'moon_nrm.jpg', 'earth_col.jpg', 'earth_aux.jpg', 'neb.jpg', 'rock.jpg', 'noise.jpg', 'boom.jpg', 'boom_a.jpg', 'smoke.jpg', 'smoke_a.jpg', 'ship_base.jpg', 'ship_mra.jpg', 'ship_nrm.jpg', 'ship_emi.jpg']
KAO = ('hinata_', 'saki_', 'sannomiya_', 'tamarin_')


def read(p):
    with open(p, 'rb') as f: return f.read()


def text(p):
    with io.open(p, 'r', encoding='utf-8', newline='') as f: return f.read().replace('\r\n', '\n')


def hide(raw, name):
    """Unity の書き出しには、作った PC のフォルダーの道が入ることがある。プロジェクトの中の道（Assets/…）だけを残す。長さは変えない。まだ残っていたら、組まずに止まる"""
    raw = re.sub(rb'[A-Z]:[\\/]Users[\\/][\x20-\x7e]{1,200}?(?=[\\/]Assets[\\/])', lambda m: b' ' * len(m[0]), raw)
    if re.search(rb'[A-Za-z]:[\\/]+Users[\\/][\x20-\x7e]{0,80}|/home/[a-z]+/[\x20-\x7e]{0,60}|[\w.]+@gmail', raw): raise SystemExit('%s の中に、作った所の道がのこっています' % name)
    return raw


def esc(t): return re.sub(r'(?i)</(script)', r'<\\/\1', t).strip('\n')


def old_of(page):
    if not os.path.isfile(page): return {}
    t = text(page); old = {m[1]: (m[2], m[3]) for m in re.finditer(r'<script type="application/octet-stream" id="([^"]+)" data-z="(\d)">([^<]*)</script>', t)}
    m = re.search(r'<script id="loader">\n(.*?)\n</script>', t, re.S)
    if m: old['loader'] = m[1]
    return old


def kao():
    """志布志の顔の絵から、ここに出る人だけを取り出す"""
    used = set(re.findall(r"\['(\w+)', '(\w+)', ", text(os.path.join(SRC, 'ji.js')))) | set((b, c) for b, c in re.findall(r"\['e\d', '(\w+)', '(\w+)'", text(os.path.join(SRC, 'ji.js')))); t = text(os.path.join(MOON, 'moon_face.js')); out = []; have = set()
    for m in re.finditer(r"([a-z]+_[a-z]+): '(data:image/[^']+)'", t):
        k = tuple(m[1].split('_'))
        if m[1].startswith(KAO) and k in used: out.append("%s: '%s'" % (m[1], m[2])); have.add(k)
    lack = [u for u in used if u[0] + '_' in KAO and u not in have]
    if lack: raise SystemExit('顔の絵がありません: %s' % lack)
    return "// 人の顔（rebell_src/stages/moon/moon_face.js から、ここに出る物だけ）\nwindow.MOON.FACE = {\n" + ',\n'.join(out) + '\n};'


def src(n):
    if n == 'kao': return kao()
    t = text(os.path.join(MOON if n.startswith('moon_') else SRC, n + '.js'))
    if n == 'moon_audio':      # つぎに要る曲の表を、song.js の物に替える（曲名が違うため）
        if t.count('(NEXT[want]') != 1: raise SystemExit('moon_audio.js の NEXT の形が変わっています')
        t = t.replace('(NEXT[want]', '((M.NEXT || NEXT)[want]')
    return t


def main():
    a = argparse.ArgumentParser(); a.add_argument('--web', default=BUILD); a.add_argument('--packs', default=PACKS); a.add_argument('--page', default=PAGE); a.add_argument('--out', default=PAGE); a.add_argument('--fast', action='store_true'); o = a.parse_args(); old = old_of(o.page); used = []

    def box(n, p):
        if not os.path.isfile(p):
            if 'p-' + n not in old: raise SystemExit('%s が、手元にも、組み上がったページにもありません' % n)
            used.append(n); return n, old['p-' + n][0], old['p-' + n][1], 0
        r = hide(read(p), n); j = n.endswith('.jpg'); return n, '0' if j else '1', base64.b64encode(r if j else gzip.compress(r, 1 if o.fast else 9, mtime=0)).decode('ascii'), len(r)
    web = [os.path.isfile(os.path.join(o.web, n)) for n in WEB + ['web.loader.js']]
    if any(web) and not all(web): raise SystemExit('Unity の書き出しが、そろっていません: ' + o.web)
    es = sorted(n for n in (os.listdir(E) if os.path.isdir(E) else []) if re.fullmatch(r'e\d\.jpg', n))
    with ThreadPoolExecutor(6) as ex: L = list(ex.map(lambda x: box(*x), [(n, os.path.join(o.packs, n)) for n in PACK] + [(n, os.path.join(E, n)) for n in es] + [(n, os.path.join(o.web, n)) for n in WEB]))
    for n, z, s, k in L: print('  %-18s %s' % (n, '前のページから' if not k else '%6.2f MB → %6.2f MB' % (k / 1e6, len(s) / 1e6)))
    lo = text(os.path.join(o.web, 'web.loader.js')) if web[3] else old['loader']; hide(lo.encode('utf-8'), 'loader')
    top = ''.join('<script type="application/octet-stream" id="p-%s" data-z="%s">%s</script>\n' % (n, z, s) for n, z, s, k in L) + '<script id="loader">\n%s\n</script>' % esc(lo)
    js = []
    for n in JS: t = esc(src(n)); hide(t.encode('utf-8'), n); js.append('<script>\n%s\n</script>' % t)
    page = text(os.path.join(SRC, 'page.html'))
    for m in ('<!--PACKS-->', '<!--SCRIPTS-->'):
        if page.count(m) != 1: raise SystemExit('page.html に %s が 1 つありません' % m)
    page = page.replace('<!--PACKS-->', top).replace('<!--SCRIPTS-->', '\n'.join(js))
    import page_data; page = page_data.slim_page(page)      # 公開するページは、覚え書きと余白を落とす（page_data.py）
    with io.open(o.out, 'w', encoding='utf-8', newline='') as f: f.write(page)
    print('%s  %.2f MB（前のページから取り出した物 %d）' % (o.out, os.path.getsize(o.out) / 1e6, len(used)))


if __name__ == '__main__': main()

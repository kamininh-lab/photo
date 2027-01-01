# -*- coding: utf-8 -*-
"""組み立てに使う大きなデータ（school・climb・hiroba・sora・escape の data/ と、花札の札のシート）が手元に無いとき、組み上がったページから同じ物を取り出す。

どれもページに全部入っているので、GitHub に載せていない。GitHub から取った写しだけで組み立てるときは、make_school.py・make_climb.py・make_hiroba.py・make_sora.py・make_hanafuda.py・make_escape.py・make_kodama.py が、ここを通して、となりのページ（school_light.html など）の中のデータを読む。
取り出した物は、ファイルに残さない（残すと、あとでページのモデルが新しくなったときに、古いモデルで組み立ててしまう）。
"""
import base64, io, json, os, re

ROOT = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))
PAGES = {'school': 'school_light.html', 'climb': 'sky_climb.html', 'hiroba': 'hiroba.html', 'sora': 'sky_wind.html', 'hana': 'hanafuda.html', 'escape': 'hime_escape.html', 'kodama': 'white_page.html'}


def read(kind, name):
    """kind = school・climb・hiroba・sora・hana・escape ／ name = kurenai.kvz・bgm.m4a・bgm.json・hana-deck.webp など。中身（bytes）を返す"""
    page = os.path.join(ROOT, PAGES[kind])
    with io.open(page, 'r', encoding='utf-8', newline='') as f: html = f.read()
    stem = 'bgm' if name.startswith('bgm.') else ('dat_' if kind == 'school' else 'glb-') + name.rsplit('.', 1)[0]
    if kind == 'hana': m = re.search(r"HANA_ART\.deck='data:image/webp;(base64),([^']+)'", html)
    else: m = re.search(r'<script type="[^"]+" id="%s"([^>]*)>([^<]+)</script>' % re.escape(stem), html)
    if not m: raise SystemExit('%s が、手元にも %s の中にもありません' % (name, PAGES[kind]))
    print('%s は手元に無いので、%s から取り出しました' % (name, PAGES[kind]))
    if name == 'bgm.json':
        a, b = re.search(r'data-a="([^"]+)" data-b="([^"]+)"', m.group(1)).groups()
        return json.dumps({'loopStart': float(a), 'loopEnd': float(b)}).encode('ascii')
    return base64.b64decode(m.group(2))


# ---------------------------------------------------------------------------------------------------------------------
# 公開するページを軽くする（2027-01-01）。ページの中の JavaScript から、作り手のための覚え書き（コメント）・行の頭と終わりの空白・空の行だけを落とす。
#   動く中身は 1 字も変えない（文字列・`…` の中・正規表現の中は、そのまま。行の切れ目も残す）。元のファイル（js/・stages/）の覚え書きは、そのまま残る。
#   絵・形・音などのデータの箱（type の付いた <script>）にはさわらない。何度かけても同じ結果になる。
#   読みちがえたかもしれないときは、その <script> だけ、もとのまま返す（node が手元にあれば、落としたあとの文法も確かめる）。
_KW = {'return', 'typeof', 'instanceof', 'in', 'of', 'new', 'delete', 'void', 'throw', 'case', 'do', 'else', 'yield', 'await'}
_WORD = re.compile(r'[A-Za-z0-9_$\u0080-\uffff]+')
_S1 = re.compile(r"'(?:[^'\\\n]|\\[^\n]|\\\n)*'"); _S2 = re.compile(r'"(?:[^"\\\n]|\\[^\n]|\\\n)*"')
_RX = re.compile(r'/(?:[^/\\\n\[]|\\[^\n]|\[(?:[^\]\\\n]|\\[^\n])*\])+/[A-Za-z]*')
_PLAIN = re.compile(r"[^'\"`/{}A-Za-z0-9_$\u0080-\uffff]+")


class _Odd(Exception): pass


def slim(src):
    """JavaScript の文（1 つの <script> の中身）から、覚え書きと余白を落とした文を返す"""
    out = []; i = 0; n = len(src); last = ''; stack = []      # last = 直前の、意味のある字か語。stack = `…${ の中の { の深さ
    def lit(m):
        if not m: raise _Odd()
        out.append(('L', m.group(0))); return m.end()
    while i < n:
        c = src[i]
        if c == '/':
            d = src[i + 1:i + 2]
            if d == '/':
                j = src.find('\n', i); i = n if j < 0 else j; continue
            if d == '*':
                j = src.find('*/', i + 2)
                if j < 0: raise _Odd()
                out.append(('C', '\n' if '\n' in src[i:j] else ' ')); i = j + 2; continue
            if last == '' or last in '(,=:[!&|?{};+-*%<>~^' or last in _KW:
                i = lit(_RX.match(src, i)); last = 'x'; continue
            out.append(('C', c)); i += 1; last = c; continue
        if c == "'": i = lit(_S1.match(src, i)); last = 'x'; continue
        if c == '"': i = lit(_S2.match(src, i)); last = 'x'; continue
        if c == '`' or (c == '}' and stack and stack[-1] == 0):      # `…` の始まり、または ${ … } の終わり（つづきの `…` へもどる）
            if c == '}': stack.pop()
            j = i + 1
            while True:
                if j >= n: raise _Odd()
                e = src[j]
                if e == '\\': j += 2; continue
                if e == '`': j += 1; break
                if e == '$' and src[j + 1:j + 2] == '{': j += 2; stack.append(0); break
                j += 1
            out.append(('L', src[i:j])); i = j; last = 'x' if src[j - 1] == '`' else '{'; continue
        if c == '{':
            if stack: stack[-1] += 1
            out.append(('C', c)); i += 1; last = c; continue
        if c == '}':
            if stack: stack[-1] -= 1
            out.append(('C', c)); i += 1; last = c; continue
        m = _WORD.match(src, i)
        if m: out.append(('C', m.group(0))); last = m.group(0); i = m.end(); continue
        m = _PLAIN.match(src, i); t = m.group(0); out.append(('C', t)); i = m.end(); t = t.rstrip()
        if t: last = t[-1]
    if stack: raise _Odd()
    parts = []; buf = []
    for k, t in out:      # つづいた「文」の所をまとめてから、余白を落とす
        if k == 'C': buf.append(t); continue
        parts.append(('C', ''.join(buf))); buf = []; parts.append((k, t))
    parts.append(('C', ''.join(buf))); res = []
    for k, t in parts:
        if k == 'C': t = re.sub(r'\n{2,}', '\n', re.sub(r'[ \t\r]*\n[ \t]*', '\n', t))
        res.append(t)
    s = ''.join(res)
    if not any(k == 'L' and '\n' in t for k, t in parts): s = re.sub(r'\n{2,}', '\n', re.sub(r'[ \t]+\n', '\n', s))      # 行をまたぐ文字列が無いときだけ、つなぎ目の余白も落とす
    return s


_NODE = []


def _syntax_ok(js):
    """node が手元にあれば、文法として読めるかを確かめる。無ければ True"""
    import shutil, subprocess, tempfile
    if not _NODE: _NODE.append(shutil.which('node'))
    if not _NODE[0]: return True
    with tempfile.NamedTemporaryFile('w', suffix='.js', encoding='utf-8', delete=False) as f: f.write(js); p = f.name
    try: return subprocess.run([_NODE[0], '-e', "try{new (require('vm').Script)(require('fs').readFileSync(process.argv[1],'utf8'))}catch(e){if(e instanceof SyntaxError)process.exit(3)}", p], capture_output=True).returncode != 3
    finally: os.remove(p)


def slim_js(js, check=True):
    """slim と同じ。ただし、読みちがえたかもしれないときは、もとの文をそのまま返す。前後の改行は残す（ページから取り出す道具が、目印にしている）"""
    m = re.match(r'(\s*)(.*?)(\s*)$', js, re.S); a, body, b = m.groups()
    if not body: return js
    try: t = slim(body).strip('\n')
    except _Odd: return js
    if check and t != body and not _syntax_ok(t): return js
    return ('\n' if '\n' in a else '') + t + ('\n' if '\n' in b else '')


_TAG = re.compile(r'(<script\b([^>]*)>)(.*?)(</script>)', re.S | re.I)


def slim_page(html, check=True):
    """1 枚の HTML の中の、JavaScript の <script> だけを軽くする。データの箱（type="application/octet-stream" など）と、外を読む <script src> はそのまま"""
    def f(m):
        at = m.group(2); ty = re.search(r'\btype\s*=\s*["\']?([^"\'\s>]+)', at, re.I)
        if re.search(r'\bsrc\s*=', at, re.I) or (ty and ty.group(1).lower() not in ('text/javascript', 'application/javascript', 'module')): return m.group(0)
        return m.group(1) + slim_js(m.group(3), check) + m.group(4)
    return _TAG.sub(f, html)


if __name__ == '__main__':      # python page_data.py ページ.html … … できているページを、その場で軽くする
    import sys
    for p in sys.argv[1:]:
        with io.open(p, 'r', encoding='utf-8', newline='') as f: a = f.read()
        b = slim_page(a)
        if b != a:
            with io.open(p, 'w', encoding='utf-8', newline='') as f: f.write(b)
        print('%s  %.2f MB → %.2f MB' % (os.path.basename(p), len(a.encode('utf-8')) / 1e6, len(b.encode('utf-8')) / 1e6))

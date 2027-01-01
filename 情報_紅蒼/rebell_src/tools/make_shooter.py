# -*- coding: utf-8 -*-
"""第2章 第3話（喜入）のシューティングを組み立てる: rebell_src/stages/stg/*.js（断片）→ rebell_src/js/70_shooter.js。

断片は、単独では動かないコードの切れはし。名前順につないで、1 つの関数 (function () { 'use strict'; … })(); に包む。
順番に意味がある（読みこみ時に動く行が、前の断片の定義にたよる）ので、番号を変えるときは気をつける。
直すのは断片のほう。70_shooter.js は、ビルドのたびに作り直される（build.py の main が、最初にここを呼ぶ）。

使い方:  python rebell_src/tools/make_shooter.py            … 検査して、70_shooter.js を書く
         python rebell_src/tools/make_shooter.py --check    … 検査だけ（書かない）
         import make_shooter; make_shooter.build()    … ほかのスクリプトから

つなぐ前の検査（だめなら、何も書かずに止まる）:
  (a) R という名前を使っていない。REBELL 本体は RB（= window.REBELL）で受ける。元の作品の R = Math.round は rnd に改名してある。
      写してきたコードの R( が、黙って別物にならないようにするため。スプライトの色の表のキー（R: "#ff2828"）は構わない
  (b) localStorage・sessionStorage・requestAnimationFrame・addEventListener を使っていない（保存・ループ・入力は REBELL のものを使う）。
      http:// と https:// は、コメントの中にも書かない（外へのリンクを持ちこまない）
  (c) 行をまたぐ文字列（バッククォート）が無い（build.py の確認用ビルドは、行ごとに空白とコメントを落とす）
  (d) 最上位の名前（行頭の const / let / var / function / class）が、断片のあいだで重なっていない
検査は、コメントと文字列を取りのぞいてから行う。正規表現リテラル（/…/）は見分けないので、引用符をふくむ正規表現は書かない。
"""
import glob, io, os, re, sys

HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))      # rebell_src（このスクリプトは rebell_src/tools にある）
SRC_DIR = os.path.join(HERE, 'stages', 'stg')
OUT = os.path.join(HERE, 'js', '70_shooter.js')
HEAD = (
    '// このファイルは make_shooter.py が作る。直すときは rebell_src/stages/stg の中を直す（ここを直しても、次のビルドで上書きされる）。\n'
    '// 第2章 第3話（喜入）のシューティング。元の作品「玉龍 -GYOKURYU-」を、REBELL の状態 \'shoot\' として動かす（R.Shooter。つなぎは stages/stg/90_rebell.js）。\n'
)
FORBID = ('localStorage', 'sessionStorage', 'requestAnimationFrame', 'addEventListener')


class ShooterError(Exception):
    pass


def strip_code(text, name):
    """コメントと文字列の中身を空白にした写しを 2 つ返す: (コメントも文字列も消したもの, コメントだけ消したもの)。行と桁はそのまま"""
    code, nocom, errs = [], [], []
    i, n, q, line = 0, len(text), None, 1
    while i < n:
        c = text[i]
        if q:      # 文字列の中
            if c == '\\' and i + 1 < n:
                code.append('  '); nocom.append(text[i:i + 2]); i += 2
                continue
            if c == '\n':
                errs.append('%s:%d 行をまたぐ文字列（%s）' % (name, line, 'バッククォート' if q == '`' else '引用符が閉じていない'))
                q = None
            elif c == q:
                q = None
                code.append(c); nocom.append(c); i += 1
                continue
            else:
                code.append(' '); nocom.append(c); i += 1
                continue
        if c == '\n':
            line += 1
            code.append(c); nocom.append(c); i += 1
        elif c in '"\'`':
            q = c
            code.append(c); nocom.append(c); i += 1
        elif c == '/' and text.startswith('//', i):
            j = text.find('\n', i)
            j = n if j < 0 else j
            code.append(' ' * (j - i)); nocom.append(' ' * (j - i)); i = j
        elif c == '/' and text.startswith('/*', i):
            j = text.find('*/', i + 2)
            j = n if j < 0 else j + 2
            blank = ''.join('\n' if ch == '\n' else ' ' for ch in text[i:j])
            line += blank.count('\n')
            code.append(blank); nocom.append(blank); i = j
        else:
            code.append(c); nocom.append(c); i += 1
    return ''.join(code), ''.join(nocom), errs


def top_names(code):
    """行頭の宣言の名前を [(名前, 行番号)] で返す"""
    out = []
    for no, ln in enumerate(code.split('\n'), 1):
        m = re.match(r'(?:function\*?|class)\s+([A-Za-z_$][\w$]*)', ln)
        if m:
            out.append((m.group(1), no))
            continue
        m = re.match(r'(?:const|let|var)\s+(.*)', ln)
        if not m:
            continue
        depth, cur, parts = 0, '', []
        for ch in m.group(1):
            if ch in '([{':
                depth += 1
            elif ch in ')]}':
                depth -= 1
            if ch == ',' and depth == 0:
                parts.append(cur); cur = ''
            else:
                cur += ch
        parts.append(cur)
        for p in parts:
            mm = re.match(r'\s*([A-Za-z_$][\w$]*)\s*(=|;|$)', p)
            if mm:
                out.append((mm.group(1), no))
    return out


def check(frags):
    """frags = [(名前, 中身)]。見つけた問題の一覧を返す"""
    errs, seen = [], {}
    for name, text in frags:
        code, nocom, e2 = strip_code(text, name)
        errs += e2
        for no, ln in enumerate(code.split('\n'), 1):
            for m in re.finditer(r'(?<![\w$.])R(?![\w$])', ln):
                if not ln[m.end():].lstrip().startswith(':'):      # 色の表のキー（R: "…"）は構わない
                    errs.append('%s:%d R という名前を使っている（REBELL 本体は RB、まるめは rnd）: %s' % (name, no, text.split('\n')[no - 1].strip()[:90]))
        for no, ln in enumerate(nocom.split('\n'), 1):
            for w in FORBID:
                if w in ln:
                    errs.append('%s:%d %s を使っている: %s' % (name, no, w, ln.strip()[:90]))
        for no, ln in enumerate(text.split('\n'), 1):
            if 'http://' in ln or 'https://' in ln:
                errs.append('%s:%d 外へのリンク（http）がある: %s' % (name, no, ln.strip()[:90]))
        for nm, no in top_names(code):
            if nm in seen:
                errs.append('%s:%d 最上位の名前 %s が重なっている（%s:%d にもある）' % (name, no, nm, seen[nm][0], seen[nm][1]))
            else:
                seen[nm] = (name, no)
    return errs, seen


def assemble():
    paths = sorted(glob.glob(os.path.join(SRC_DIR, '*.js')))
    if not paths:
        raise ShooterError('断片が無い: ' + SRC_DIR)
    frags = []
    for p in paths:
        with io.open(p, encoding='utf-8') as f:
            frags.append((os.path.basename(p), f.read().replace('\r\n', '\n')))
    errs, seen = check(frags)
    if errs:
        raise ShooterError('make_shooter: 断片の検査で %d 件の問題。70_shooter.js は書いていない。\n  ' % len(errs) + '\n  '.join(errs))
    parts = [HEAD, "(function () {\n'use strict';\n"]
    for name, text in frags:
        parts.append('// ==== stg/%s ====\n%s' % (name, text if text.endswith('\n') else text + '\n'))
    parts.append('})();\n')
    return ''.join(parts), frags, seen


def build(write=True, quiet=False):
    """検査して、js/70_shooter.js を書く（中身が同じなら書かない）。問題があれば ShooterError"""
    out, frags, seen = assemble()
    old = None
    if os.path.exists(OUT):
        with io.open(OUT, encoding='utf-8', newline='') as f:
            old = f.read()
    state = 'unchanged'
    if write and old != out:
        tmp = OUT + '.tmp'
        with io.open(tmp, 'w', encoding='utf-8', newline='\n') as f:
            f.write(out)
        os.replace(tmp, OUT)      # 書きかけのファイルを、ほかのビルドに読ませない
        state = 'written'
    elif not write:
        state = 'checked only'
    if not quiet:
        print('make_shooter: %d fragments, %d top-level names, %d lines -> %s (%s)' % (len(frags), len(seen), out.count('\n'), os.path.relpath(OUT, HERE), state))
    return out


if __name__ == '__main__':
    try:
        build(write='--check' not in sys.argv[1:])
    except ShooterError as e:
        sys.stderr.write(str(e) + '\n')
        sys.exit(1)

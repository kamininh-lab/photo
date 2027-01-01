# -*- coding: utf-8 -*-
"""第6章 第5話「桜島」（あしたの月）の tomorrow_moon.html を作る（index.html のとなり）。

  走る・とぶ土台と人物は 谷山の空（rebell_src/stages/climb/）、絵の道具・音・光は 第2話（stages/sora/）、会話の顔は 第2・3話、帝国の兵の形は 第1話（stages/school/）の部品を、そのまま読む。
  この話のための部品は rebell_src/stages/tsuki/（ts_ で始まる名前）。ほかの話のファイルは変えない。
  紅と蒼の 3D モデル（stages/climb/data。無ければ sky_climb.html から取り出す）は、谷山の空と同じ、動きの多い物。

使い方:  python rebell_src/tools/make_tsuki.py [書き出し先]
"""
import base64, io, os, re, sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import make_sora as SO      # 兵の形の読みかた
import page_data

ROOT = os.path.normpath(os.path.join(HERE, '..', '..'))
ST = os.path.normpath(os.path.join(HERE, '..', 'stages'))
LIMIT = 16 * 1024 * 1024
JS = (['climb/' + n for n in 'kv face marks fx fx2 chara up_base up_ride up_col up_play up_mesh'.split()] + ['sora/up_atlas', 'sora/up_atlas2']
      + ['tsuki/ts_' + n for n in 'base course teki art mono dogu view'.split()] + ['climb/up_depth', 'tsuki/ts_foe'] + ['climb/' + n for n in 'up_cam up_actor up_input'.split()]
      + ['sora/up_sound', 'tsuki/ts_sound', 'sora/up_spark'] + ['tsuki/ts_' + n for n in 'fx cam crew'.split()] + ['sora/so_face', 'shiro/si_face'] + ['tsuki/ts_' + n for n in 'talk hud scene flow main'.split()])
SHAPES = ['tsuki/ts_mono', 'tsuki/ts_dogu', 'tsuki/ts_foe', 'tsuki/ts_view']      # 絵（アトラス）の名前を使うファイル


def read(name):
    with io.open(os.path.join(ST, *name.split('/')), 'r', encoding='utf-8', newline='') as f:
        return f.read().replace('\r\n', '\n')


def cut(s, a, b, name):
    """a で始まる行から、b で始まる行の手前まで"""
    i = s.find(a); j = s.find(b, i + 1)
    if i < 0 or j < 0 or s.count(a) != 1: sys.exit('%s から取り出す所が見つかりません: %s' % (name, a[:60]))
    return s[i:j]


def one(s, a, b, name):
    if s.count(a) != 1: sys.exit('%s の置きかえる文が %d か所あります: %s' % (name, s.count(a), a[:80]))
    return s.replace(a, b)


def chara():
    """谷山の空の人物（動きが多い）に、第2話の人物の「片手ずつ のばす・手をつなぐ」を 差しこむ"""
    c, s = read('climb/chara.js'), read('sora/chara.js')
    hand = cut(s, '    // 手の骨の向き。Fw', '    function reach(k) {', 'sora/chara.js') + cut(s, '    // ---- 片手ずつ、決まった場所へのばす。', '    // ---- 姿を作って、置く ----', 'sora/chara.js')
    hand = re.sub(r'\bGRIP\b', 'HGRIP', hand)      # GRIP は、谷山の空では 大鎌の にぎり
    hand = one(hand, '    function hold(by, e, Hq, Fw, Pw, Tw, k) {\n', GRIPS + '    function hold(by, e, Hq, Fw, Pw, Tw, k, h) { var HGRIP = teGata(h);\n', 'sora/chara.js')
    hand = one(hand, 'hold(by, e[0], Hq, Fw, Pw, Tw, k); return;', 'hold(by, e[0], Hq, Fw, Pw, Tw, k, q.h); return;', 'sora/chara.js')
    c = one(c, '    // ---- 風：髪・リボン・帯を、風下へなびかせる', hand + LEGS + '    // ---- 風：髪・リボン・帯を、風下へなびかせる', 'climb/chara.js')
    c = one(c, 'if (g.arm > 0.01) reach(ease(Math.min(1, g.arm))); fn.s[0]', 'if (g.arm > 0.01) reach(ease(Math.min(1, g.arm))); if (g.legs) legs(g.legs); if (g.arms) hands(g.arms); fn.s[0]', 'climb/chara.js')
    return one(c, 'K.toWorld(f, [h2[12], h2[13], h2[14]])];\n', "K.toWorld(f, [h2[12], h2[13], h2[14]])]; if (g.arms) { g.palm = { L: rel(palm('L')), R: rel(palm('R')) }; g.sho = { L: mine('armL'), R: mine('armR') }; }\n", 'climb/chara.js')


# 手の形：q.h = 0 ひらいた手・1 みかんを のせて持つ手・2 こぶし・3 ゆびさし。無ければ、手をつなぐ形（第2話のまま）。数の意味は sora/chara.js の GRIP と同じ
GRIPS = """    var HSHAPE = [{ in: [0.03, 0.09, 0.15], mi: [0.06, 0.13, 0.20], ri: [0.10, 0.20, 0.29], li: [0.15, 0.28, 0.39], th: [[0.60, 0.26, 0.75], [0.80, 0.20, 0.56], [0.88, 0.16, 0.44]] },
      { in: [0.42, 1.00, 1.62], mi: [0.46, 1.06, 1.72], ri: [0.52, 1.12, 1.78], li: [0.58, 1.16, 1.78], th: [[0.42, 0.72, 0.55], [0.62, 0.76, 0.20], [0.74, 0.66, -0.10]] },
      { in: [1.00, 2.30, 3.10], mi: [1.05, 2.40, 3.20], ri: [1.10, 2.42, 3.20], li: [1.14, 2.40, 3.15], th: [[0.36, 0.78, 0.50], [0.55, 0.80, -0.22], [0.25, 0.55, -0.80]] },
      { in: [0.02, 0.06, 0.10], mi: [1.05, 2.35, 3.10], ri: [1.12, 2.42, 3.20], li: [1.16, 2.40, 3.15], th: [[0.44, 0.74, 0.50], [0.62, 0.76, 0.10], [0.66, 0.68, -0.32]] }];
    function teGata(h) { if (h === undefined) return HGRIP; h = cl(h, 0, 3); var n = Math.min(2, Math.floor(h)), u = h - n, A = HSHAPE[n], B = HSHAPE[n + 1], R = {}; Object.keys(A).forEach(function (f) { R[f] = A[f].map(function (v, i) { var w = B[f][i]; return v.length ? v.map(function (x, c) { return x + (w[c] - x) * u; }) : v + (w - v) * u; }); }); return R; }
"""


# 腰かける足：g.legs = { L: { p: 足首を 置く場所（世界）, k: 強さ, pole: ひざの出る向き（体から見た 左・上・前）, a: つま先を 下げる角度 }, R: … }。手の「のばす」と同じ 2 本の骨の解き方
LEGS = """    function sole(n) { var q = n.r0, p = n.par; while (p) { q = qm(p.r0, q); p = p.par; } return q; }
    function legs(A) {
      var by = K.byName, m = f.m; K.order.forEach(function (n) { KV.M.trs(n.t, n.r, n.s, n.l); if (n.par) KV.M.mul(n.par.w, n.l, n.w); else n.w.set(n.l); });
      ['L', 'R'].forEach(function (e) {
        var q = A[e]; if (!q || !(q.k > 0.01)) return; var k = ease(Math.min(1, q.k)), Aj = by['thigh' + e], Bj = by['shin' + e], H = by['foot' + e], x = q.p[0] - m[12], y = q.p[1] - m[13], z = q.p[2] - m[14], T = [m[0] * x + m[1] * y + m[2] * z, m[4] * x + m[5] * y + m[6] * z, m[8] * x + m[9] * y + m[10] * z];
        var S = at(Aj.w), E0 = at(Bj.w), H0 = at(H.w), u0 = add(E0, S, -1), v0 = add(H0, E0, -1), a = Math.sqrt(dot(u0, u0)), b = Math.sqrt(dot(v0, v0)), D = add(T, S, -1), u = unit(D), l = cl(Math.sqrt(dot(D, D)), 0.10, (a + b) * 0.995), ca = cl((a * a + l * l - b * b) / (2 * a * l), -1, 1), pole = q.pole || [0, 0.35, 1], w = unit(add(pole, u, -dot(pole, u))), E = add(add(S, u, a * ca), w, a * Math.sqrt(1 - ca * ca)), W = add(S, u, l);
        var q1 = qa(unit(u0), unit(add(E, S, -1))), Aq = qm(q1, qw(Aj.w)), rA = qm(qc(qw(Aj.par.w)), Aq), q2 = qa(unit(qv(q1, v0)), unit(add(W, E, -1))), Bq = qm(q2, qm(q1, qw(Bj.w))); ease4(Aj, rA, k); ease4(Bj, qm(qc(Aq), Bq), k); ease4(H, qm(qc(Bq), qm(qx([1, 0, 0], q.a || 0), sole(H))), k);
      });
    }
"""


def used(src):
    names = set(re.findall(r"add\('([a-z0-9]+)', *[0-9.]+, *[0-9.]+", src['sora/up_atlas'] + src['sora/up_atlas2'] + src['tsuki/ts_art']))
    t = ''.join(src[n] for n in SHAPES if n in src)
    return sorted((names & (set(re.findall(r"'([a-z0-9]+)'", t)) | set(re.findall(r'MAT\.([a-z0-9]+)', t)))) | {'white'})


def faces(src, talk):
    """会話で使う顔の絵だけを残す（so_face.js と si_face.js の中から）"""
    need = set(('kurenai_' if w == 'k' else 'aoi_') + f for w, f in re.findall(r"(?<![\w.])([ka])\('(\w+)'", talk)); have = {}
    for n in ('sora/so_face', 'shiro/si_face'):
        for k, v in re.findall(r"^\s*(\w+): ('data:image/[^']+')", src[n], re.M): have.setdefault(k, v)
    lack = sorted(need - set(have))
    if lack: sys.exit('会話の顔が足りません: ' + ', '.join(lack) + ' / ある物: ' + ', '.join(sorted(have)))
    return 'window.UP.FACE = {\n' + ',\n'.join('  %s: %s' % (k, have[k]) for k in sorted(need)) + '\n};\n'


def model(name):
    p = os.path.join(ST, 'climb', 'data', name + '.kvz')
    if os.path.exists(p):
        with open(p, 'rb') as f: return f.read()
    return page_data.read('climb', name + '.kvz')


def build(more=None):
    """1 枚の HTML（文字列）を返す。more = { 名前: 中身 } は、試しの組み立てで 中身をさしかえるときだけ使う"""
    src = {n: read(n + '.js') for n in JS}; src['climb/chara'] = chara()
    if more: src.update(more)
    src['sora/up_atlas'] = 'window.UP = window.UP || {}; UP.USE = {%s};\n' % ', '.join("'%s': 1" % k for k in used(src)) + src['sora/up_atlas']
    src['tsuki/ts_art'] += '\nUP.USE = null;\n'; src['tsuki/ts_foe'] = SO.heishi() + src['tsuki/ts_foe']
    src['sora/so_face'] = faces(src, src['tsuki/ts_talk']); src['shiro/si_face'] = ''
    js = '\n'.join(src[n] for n in JS)
    if '</script' in js.lower(): sys.exit('JS の中に </script があります')
    glb = ['<script type="application/octet-stream" id="glb-%s">%s</script>' % (n, base64.b64encode(model(n)).decode('ascii')) for n in ('kurenai', 'aoi')]
    html = read('tsuki/page.html')
    for mark, s in (('<!--GLB-->', '\n'.join(glb)), ('<!--JS-->', '<script>\n' + js + '\n</script>')):
        if html.count(mark) != 1: sys.exit('置きかえる印が 1 つではありません: ' + mark)
        html = html.replace(mark, s)
    return html


def main():
    dst = sys.argv[1] if len(sys.argv) > 1 else os.path.join(ROOT, 'tomorrow_moon.html')
    out = page_data.slim_page(build()).encode('utf-8')      # 公開するページは、覚え書きと余白を落とす（page_data.py）
    if len(out) > LIMIT: sys.exit('tomorrow_moon.html が %d MB をこえました' % (LIMIT >> 20))
    if len(out) < 6 << 20: sys.exit('tomorrow_moon.html が小さすぎます（モデルが入っていない）')
    if b'\r' in out: sys.exit('CR が入っています')
    with open(dst, 'wb') as f: f.write(out)
    print('wrote', dst, len(out) // 1024, 'KB')


if __name__ == '__main__':
    main()

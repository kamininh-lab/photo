# -*- coding: utf-8 -*-
"""第6章 外伝「白い頁」の white_page.html を作る（index.html のとなり）。

  表示の仕組み・操作・効果音は、第2章の寄り道（rebell_src/stages/climb/）の部品をそのまま読み、この話に合わせる所だけを、下の KV・INPUT・SOUND で置きかえる（元のファイルは変えない）。
  この話のための部品は rebell_src/stages/kodama/（ko_ で始まる名前）。
  紅と蒼の 3D モデルは第2話と同じ物（stages/sora/data。無ければ sky_wind.html から）、このみ姫は stages/kodama/data/hime.kvz（無ければ、いまの white_page.html から取り出す）。

使い方:  python rebell_src/tools/make_kodama.py [書き出し先]
"""
import base64, io, os, re, sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import make_sora as SO      # 紅と蒼のモデルの読みかた
import page_data

ROOT = os.path.normpath(os.path.join(HERE, '..', '..'))
SRC = os.path.join(HERE, '..', 'stages', 'kodama')
CLIMB = os.path.join(HERE, '..', 'stages', 'climb')
LIMIT = 20 * 1024 * 1024
# 表示エンジン：姫の顔（髪ごしのまゆ・本のうしろの線）を描く所
KV = [
    ('vec2 tu = vUV; if (uFace > 0.5 && uFace < 1.5)', 'vec2 tu = vUV; if ((uFace > 0.5 && uFace < 1.5) || uFace > 2.5)'),
    ('if (tx.a < 0.4 || (uDi', 'if ((tx.a < 0.4 && uFace < 2.5) || (uDi'),
    ("    '  if (k > 4.5 && k < 5.5) { vec3 g = tx.rgb", "    '  if (uFace > 2.5) { float a = tx.a * uHi.r * uFade * (1.0 - smoothstep(0.04, 0.10, tx.b - tx.r)) * (1.0 - smoothstep(0.335, 0.365, abs(tu.x - 0.5))); o = vec4(tx.rgb * uExp * a, a); return; }',\n    '  if (k > 4.5 && k < 5.5) { vec3 g = tx.rgb"),
    ("SKIN + 'uniform vec4 uLn; uniform vec3 uCam;", "SKIN + 'uniform float uBk; uniform vec4 uLn; uniform vec3 uCam;"),
    ('(w - 0.0011 * aCol.a * 2.0); p.y *= uFlipY;', '(w - 0.0011 * aCol.a * 2.0); p -= (uCam - p) / max(d, 0.05) * uBk; p.y *= uFlipY;'),
    ('var x = p.x; gl.uniform1f(u.uOb, x.kind === 2 ? 0.01275 : 0);', 'var x = p.x; gl.uniform1f(u.uOb, x.kind === 2 ? 0.01275 : x.face === 3 ? 0.045 : 0);'),
    ('if (!p.line || !visible(p)) return;', 'if (!p.line || !visible(p)) return; gl.uniform1f(u.uBk, p.x.back || 0);')]
INPUT = [("KeyF: 'flag', KeyR: 'cam'", "KeyF: 'undo', KeyR: 'flip', KeyJ: 'atk', KeyK: 'atk'"), ("KeyX: 'dash'", "KeyX: 'atk'"), ("2: 'dash', 7: 'dash', 3: 'flag'", "2: 'atk', 7: 'dash', 3: 'flip', 8: 'undo'")]
JS = ['@kv', 'ko_face', 'ko_face_hime', '@marks', '@fx', '@fx2', '@chara', '@up_base', '@up_depth', '@up_input', 'ko_song', '@up_sound', 'ko_core', 'ko_art', 'ko_times', 'ko_view', 'ko_hime', 'ko_story', 'ko_app']


def rd(d, name):
    with io.open(os.path.join(d, name if '.' in name else name + '.js'), 'r', encoding='utf-8', newline='') as f: return f.read().replace('\r\n', '\n')


def sub(s, edits, name):
    for a, b in edits:
        if s.count(a) < 1: sys.exit('%s の置きかえる文が見つかりません: %s' % (name, a[:80]))
        s = s.replace(a, b)
    return s


def cut(s, a, b, new, name):
    """a から b の前までを、new にする"""
    i = s.find(a); j = s.find(b, i)
    if i < 0 or j < 0: sys.exit('%s の入れかえる所が見つかりません: %s' % (name, a[:60]))
    return s[:i] + new + s[j:]


def sound(s):
    """曲だけを、この話の曲（ko_song.js）にする。楽器と効果音は そのまま"""
    n = 'up_sound'
    s = sub(s, [('BPM = 108', 'BPM = G.KO.SONG.BPM'), ("cx.state === 'suspended' && !held", "cx.state !== 'running' && !held")], n)
    s = cut(s, '  // 1 小節ずつ、低い音が 1 段ずつ上っていく', '  // 層（楽器のまとまり）の大きさ', '', n)
    s = cut(s, '  var LY = {', '  // 場面ごとの大きさをそろえる', '  var SG = G.KO.SONG, CH = SG.CH, LY = SG.LY, NAME = Object.keys(LY);\n', n)
    s = cut(s, '  [1, .88, .86,', '  // 1 小節ぶんの楽譜', '  SG.EVEN.forEach(function (k, i) { NAME.forEach(function (l) { LY[l][i] *= k; }); });\n', n)
    return cut(s, '  function bar(n, sc, on, put) {', '  UP.SONG = {', '  var bar = SG.bar;\n', n)


def model(name):
    if name != 'hime': return SO.model(name)
    p = os.path.join(SRC, 'data', 'hime.kvz')
    if os.path.exists(p):
        with open(p, 'rb') as f: return f.read()
    return page_data.read('kodama', 'hime.kvz')


def build():
    src = []
    for n in JS:
        s = rd(CLIMB, n[1:]) if n[0] == '@' else rd(SRC, n)
        if n == '@kv': s = sub(s, KV, n)
        if n == '@up_input': s = sub(s, INPUT, n)
        if n == '@up_sound': s = sound(s)
        src.append(s)
    js = '\n'.join(src)
    if '</script' in js.lower(): sys.exit('JS の中に </script があります')
    glb = '\n'.join('<script type="application/octet-stream" id="glb-%s">%s</script>' % (n, base64.b64encode(model(n)).decode('ascii')) for n in ('kurenai', 'aoi', 'hime'))
    html = rd(SRC, 'page.html')
    for mark, s in (('<!--GLB-->', glb), ('<!--JS-->', '<script>\n' + js + '\n</script>')):
        if html.count(mark) != 1: sys.exit('置きかえる印が 1 つではありません: ' + mark)
        html = html.replace(mark, s)
    return html


def main():
    dst = sys.argv[1] if len(sys.argv) > 1 else os.path.join(ROOT, 'white_page.html')
    out = page_data.slim_page(build()).encode('utf-8')      # 公開するページは、覚え書きと余白を落とす（page_data.py）
    if len(out) > LIMIT: sys.exit('white_page.html が %d MB をこえました' % (LIMIT >> 20))
    if len(out) < 12 << 20: sys.exit('white_page.html が小さすぎます（モデルが入っていない）')
    if b'\r' in out: sys.exit('CR が入っています')
    with open(dst, 'wb') as f: f.write(out)
    print('wrote', dst, len(out) // 1024, 'KB')


if __name__ == '__main__':
    main()

# -*- coding: utf-8 -*-
"""第5章の外伝「月の裏側」の moon_base.html を作る（2026-12-24）。

  主人公の動き・当たり・手ごたえ・計器は、本編のファイル（rebell_src/js/）を そのまま取りこむ。
  部屋・敵・仕掛け・ボス・絵・曲・場面は rebell_src/stages/moonbase/ の断片。どちらも 1 つの HTML に組む → moon_base.html（index.html のとなり）
  本編のファイルは 書きかえない。取りこむときに、下の PATCHES の所だけを置きかえる（どれも「ちょうど 1 か所」でなければ、組み立てを止める）。
  絵は mb_art_*.js（make_moonbase_art.py が作る）。再会の動画は moon_base_reunion.mp4（別のファイル）。

使い方:  python rebell_src/tools/make_moonbase.py [書き出し先]
         python rebell_src/tools/make_moonbase.py --logic 出力.js     … 画面なしの検査用（Node）。絵と進行係を除いた 1 つの .js
         python rebell_src/tools/make_moonbase.py --view 出力.js      … 絵を描く所と進行係も通す検査用（Node）。絵のデータだけを除いた 1 つの .js と、行の対応表（.map）
"""
import io, os, re, sys

HERE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.normpath(os.path.join(HERE, '..', 'stages', 'moonbase'))
JS = os.path.normpath(os.path.join(HERE, '..', 'js'))
ROOT = os.path.normpath(os.path.join(HERE, '..', '..'))
LIMIT = 6 * 1024 * 1024

# 並び順。'+' = 本編のファイル、ほか = rebell_src/stages/moonbase/ の断片。'?' = まだ無くてもよい
ORDER = ['+00_core', 'mb_pre', '+20_chars', '+30_enemies', '+10_codex_audio', '+11_codex_sfx_slash', '+50_game', '+55_render', '+57_feel', '+58_ease', '+60_hud', '+61_kit',
         'mb_base', 'mb_rooms', 'mb_dungeon', 'mb_gim', 'mb_foe', 'mb_elite', 'mb_shikaku', 'mb_flow', 'mb_text']
VIEW = ['+09_drone_art', 'mb_sprites', 'mb_tiles', 'mb_fx', 'mb_foeview', 'mb_view', 'mb_hud', 'mb_talk', 'mb_scene', 'mb_synth', 'mb_score', 'mb_music']

PATCHES = {
    '00_core': [
        # この面の画面は 384 x 216（1920 x 1080 で 5 倍。主人公が大きく見える）。中の計算も同じ大きさで行う
        ('R.W = 480; R.H = 270;', 'R.W = 384; R.H = 216;'),
    ],
    '50_game': [
        # 月面では、体が軽い（部屋ごとに R.GRAV を変える）
        ("wasGround = p.ground, grav = 0.45;", "wasGround = p.ground, grav = R.GRAV || 0.45;"),
        ("R.GX = {\n    fx: fx,", "R.GX = {\n    updFx: updFx, fx: fx,"),      # 会話のあいだも、粒を動かす（mb_talk.js）
        ("var TOUCH = { robot: 6,", "var TOUCH = R.TOUCH = { robot: 6,"),
        # 浮かせた敵への追撃（空中コンボ）を、この面の敵（jug の印）にも
        ("var airborne = e.type === 'robot' && !e.ground;", "var airborne = (e.type === 'robot' || e.jug) && !e.ground;"),
        ("（端末か薬で復帰）", "（しばらくすると起きあがる。灯か薬でも）"),
        # 上下に広い部屋なので、「地面の高さ」にたよる所を外す
        ("y: Math.min(y, GY + 40) });", "y: y });"),
        ("burst(s.x, Math.min(s.y, GY - 2), 5,", "burst(s.x, s.y, 5,"),
        ("q.ay = Math.min(h[1] + 4, top === null ? GY : top);", "q.ay = Math.min(h[1] + 4, top === null ? h[1] : top);"),
        # レバー・こわせる壁・灯りも、攻撃で動かせる（mb_dungeon.js の R.hitThings）
        ("if (G.S.id === 'chabana' && R.ChabTrick) R.ChabTrick.hit(hb);", "if (R.hitThings) R.hitThings(hb);"),
        # 大きな斬撃つきのコマは残像にしない（主人公の絵が 1.25 倍細かいので、幅の目安も 1.25 倍）
        ("if (f.w > 104) f = FR(p.who, 'dash', 1);", "if (f.w > 130) f = FR(p.who, 'dash', 1);"),
        # 空気の中の光の粒は、この面の絵（mb_view.js）が受けもつ
        ("else if (G.t % 15 === 0) part(G.cam.x + rand(0, R.W), rand(20, 190)", "else if (R.motes && G.t % 15 === 0) part(G.cam.x + rand(0, R.W), rand(20, 190)"),
    ],
    '55_render': [
        # 拾う物の絵（mb_hud.js の R.mbItem）
        ("      if (ix < -30 || ix > R.W + 30) continue;\n", "      if (ix < -30 || ix > R.W + 30) continue;\n      if (R.mbItem) { R.mbItem(fg, it, cam); continue; }\n"),
        # 主人公のコマは、細かい絵（mb_sprites.js の R.charPaint）で描く
        ("function charDraw(g, f, x, y, face, rot, sx, sy, col, br) {\n", "function charDraw(g, f, x, y, face, rot, sx, sy, col, br) {\n    if (R.charPaint) { R.charPaint(g, f, x, y, face, rot, sx, sy, col, br); return; }\n"),
        # カメラは mb_view.js が決める（細かいドットの単位で動く）。背景と地形も、そちらで描く
        # 中身を消さずに、この面の 1 枚の絵の上へ、じかに描く。位置は 1 px ではなく、絵の 1 ドット（0.4 px）に合わせる
        ("fg.clearRect(0, 0, R.W, R.H); ", "", 2),
        ("Math.round(", "R.dot(", 0),
        ("R.renderBack = function (bg) {\n", "R.charDraw = charDraw;\n  R.renderBack = function (bg) {\n    if (R.mbCam) { var mc = R.mbCam(); cam = mc[0]; oy = mc[1]; R.viewCam = cam; R.viewOy = oy; return; }\n"),
    ],
    '58_ease': [
        ("yurigahama: function () { return '拍が少しずれても 当たる'; }", "yurigahama: function () { return '拍が少しずれても 当たる'; }, moonbase: function () { return '敵の構えが 少し長い'; }"),
        ("var NY = { naze: 852,", "var NY = { moonbase: 830, naze: 852,"),
    ],
    '60_hud': [
        ("(t.x - R.viewCam) * 4, (t.y + (G.cam.y || 0)) * 4,", "(t.x - R.viewCam) * R.VK, (t.y + (G.cam.y || 0)) * R.VK,"),
        # 左上・右上の計器と、部屋の名前の帯は、この面のもの（mb_hud.js の R.mbHudTop）。コンボ・スタイル・ボスの体力・カットイン・知らせは、本編のまま
        ("    // 左上: 二人の状態\n", "    R.mbHudTop(g); if (0) {\n"),
        ("    makoHud(g);\n    // コンボ\n", "    makoHud(g);\n    }\n    // コンボ\n"),
        ("if (G.card && G.state === 'play') {", "if (0) {"),
        # コンボ・BEAT・スタイル・知らせの置き場所（mb_hud.js の place2 が、指のボタンや、出ている札に合わせて決める）
        ("g.save(); g.translate(1680, 392);", "g.save(); g.translate(1680, 392 - R.hudUp);"),
        ("T(g, 'BEAT', 1560, 462, 34,", "T(g, 'BEAT', 1560, 462 - R.hudUp, 34,"),
        ("g.translate(1590 + i * 36, 450);", "g.translate(1590 + i * 36, 450 - R.hudUp);"),
        ("R.beatGain().toFixed(2), 1800, 504, 26,", "R.beatGain().toFixed(2), 1800, 504 - R.hudUp, 26,"),
        ("g.save(); g.translate(1700, 600); var sc = 1 + s.pop * 0.03;", "g.save(); g.translate(R.hudStyle[0], R.hudStyle[1]); var sc = (1 + s.pop * 0.03) * R.hudStyle[2];"),
        ("T(g, G.toast.str, 960, 286 - Math.max(0, 8 - G.toast.t) * 3, 40,", "T(g, G.toast.str, 960, R.toastY - Math.max(0, 8 - G.toast.t) * 3, 40,"),
        ("if (G.bossCut && G.state === 'play') bossCut(g);", "if (G.bossCut && G.state === 'play' && !G.cross) bossCut(g);"),      # 二人の技の字と重ならないように
        ("    var b = G.boss;\n    if (b && !b.gone && !(b.dead && b.type !== 'dragon')) {", "    var b = G.boss; R.mbBoss(g, b);\n    if (0) {"),
        # 操作の説明: 2 人めのドローンは、この面にはいない。「つかう」と、足場から下りる操作を足す
        ("if (!so && !R.input.touchOn) U.tips(", "if (0) U.tips("),
        ("'Esc / P で再開', 960, 160,", "'操作とこつ', 960, 160,"),
        ("A.push(['回復薬 / 結晶', '1 / 2',", "A.push(['しらべる・つかう', '↑ / W', '▲', '十字 ↑'], ['足場から 下りる', '↓ ＋ Space', '▼ ＋ 跳ぶ', '↓ ＋ A'], ['回復薬 / 結晶', '1 / 2',"),
        ("var how = 'ENTER でチェックポイントから再開',", "var how = (R.input.touchOn ? '画面をさわると、' : R.input.usePad ? 'A で ' : 'ENTER で ') + 'さいごの灯から再開',"),
    ],
}


def read(folder, name):
    with io.open(os.path.join(folder, name), 'r', encoding='utf-8', newline='') as f:
        return f.read().replace('\r\n', '\n')


def engine(name):
    s = read(JS, name + '.js')
    for q in PATCHES.get(name, []):
        old, new, want = q[0], q[1], q[2] if len(q) > 2 else 1      # 3 つめ = 何か所あるはずか（0 = 何か所でも、ぜんぶ）
        n = s.count(old)
        if n != want if want else n == 0: sys.exit('置きかえる所が %d か所あります（%d か所のはず）: %s: %s' % (n, want, name, old[:80]))
        s = s.replace(old, new)
    return s


def gather(names):
    out, missing = [], []
    for n in names:
        if n[0] == '+': out.append((n[1:], engine(n[1:]))); continue
        if not os.path.exists(os.path.join(SRC, n + '.js')): missing.append(n); continue
        out.append((n, read(SRC, n + '.js')))
    return out, missing


def check(name, js):
    if '</script' in js.lower(): sys.exit('</script が入っています: ' + name)
    if '\r' in js: sys.exit('CR が入っています: ' + name)


def frames():
    """本編のコマの表（絵のデータは空）"""
    m = re.search(r'window\.REBELL_SPRITES\s*=\s*(\{.*\})\s*;?\s*$', read(JS, '06_sprites.js'), re.S)
    return re.sub(r'"?img"?\s*:\s*"data:[^"]*"', '"img": ""', m.group(1)) if m else '{}'


def view(out):
    """絵を描く所まで、ブラウザーなしで通すための物（dev/mb_vload.js）。絵の束（mb_art_*・mb_sprites）は入れない"""
    parts, missing = gather(ORDER + [n for n in VIEW if n != 'mb_sprites'] + ['mb_main'])
    spr = frames(); line = spr.count('\n') + 2; tab = []
    for n, js in parts: tab.append('%d %s' % (line + 1, n)); line += js.count('\n') + 2
    with io.open(out, 'w', encoding='utf-8', newline='') as f: f.write('window.REBELL_SPRITES = ' + spr + ';\n' + '\n'.join('// ==== %s\n%s' % p for p in parts))
    with io.open(out + '.map', 'w', encoding='utf-8', newline='') as f: f.write('\n'.join(tab))


def logic(out):
    """画面なしの検査用"""
    parts, missing = gather(ORDER)
    spr = frames()
    js = 'window.REBELL_SPRITES = ' + spr + ';\n' + '\n'.join('// ==== %s\n%s' % p for p in parts)
    with io.open(out, 'w', encoding='utf-8', newline='') as f: f.write(js)
    print('wrote', out, len(js.encode('utf-8')) // 1024, 'KB', '（まだ無い断片: %s）' % ', '.join(missing) if missing else '')


def page(out):
    shell, css = read(SRC, 'mb_shell.html'), read(SRC, 'mb.css')
    assert shell.count('/*MB_CSS*/') == 1 and shell.count('<!--MB_SCRIPTS-->') == 1
    parts, missing = gather(ORDER + VIEW)
    arts = sorted(n[:-3] for n in os.listdir(SRC) if n.startswith('mb_art_') and n.endswith('.js'))
    more, miss2 = gather(arts + ['mb_main'])
    parts = [p for p in more if p[0] != 'mb_main'][:0] + parts + more      # 絵は、読みこみ役（mb_main.js）のすぐ前
    for n, js in parts: check(n, js)
    html = shell.replace('/*MB_CSS*/', css).replace('<!--MB_SCRIPTS-->', '\n'.join('<script>\n' + js + '</script>' for _, js in parts))
    import page_data; data = page_data.slim_page(html).encode('utf-8')      # 公開するページは、覚え書きと余白を落とす（page_data.py）
    if b'\r' in data: sys.exit('CR が入っています')
    if len(data) > LIMIT: sys.exit('moon_base.html が %d MB をこえました（%.2f MB）' % (LIMIT >> 20, len(data) / 1048576.0))
    with open(out, 'wb') as f: f.write(data)
    big = sorted(((len(js.encode('utf-8')) // 1024, n) for n, js in parts), reverse=True)[:6]
    print('wrote', out, len(data) // 1024, 'KB', '大きい順: ' + ' '.join('%s %dKB' % (n, k) for k, n in big), '（まだ無い断片: %s）' % ', '.join(missing + miss2) if missing + miss2 else '')


if __name__ == '__main__':
    a = sys.argv[1:]
    if a and a[0] == '--logic': logic(a[1])
    elif a and a[0] == '--view': view(a[1])
    else: page(a[0] if a else os.path.join(ROOT, 'moon_base.html'))

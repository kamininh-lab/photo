# -*- coding: utf-8 -*-
"""第5章 第6話 志布志「紅い月へ」の moon_flight.html を作る。

  rebell_src/stages/moon/ の断片（CSS・3D・決まり・会話・画面・音・進行）を 1 つの HTML に組む → moon_flight.html（index.html のとなり）
  顔とカットインの絵は moon_face.js（make_moon_faces.py が、もう公開している絵から作る）、分かれ道の絵は moon_card.js（make_moon_cards.py）。

使い方:  python rebell_src/tools/make_moon.py [書き出し先]
"""
import io, os, sys

HERE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.normpath(os.path.join(HERE, '..', 'stages', 'moon'))
ROOT = os.path.normpath(os.path.join(HERE, '..', '..'))
OUT = sys.argv[1] if len(sys.argv) > 1 else os.path.join(ROOT, 'moon_flight.html')
LIMIT = 6 * 1024 * 1024
FRAGMENTS = ['math', 'kit', 'gl', 'ship', 'foe', 'boss_mesh', 'war_mesh', 'env', 'land', 'earth', 'dodge_mesh', 'core', 'dodge', 'course', 'boss', 'sec', 'war', 'raid', 'scene', 'fx', 'view', 'war_view', 'raid_view', 'dodge_view', 'talk', 'face', 'card', 'flow', 'input', 'hud', 'synth', 'score', 'audio', 'main']


def read(name):
    with io.open(os.path.join(SRC, name), 'r', encoding='utf-8', newline='') as f:
        return f.read().replace('\r\n', '\n')


def main():
    shell, css = read('moon_shell.html'), read('moon.css')
    assert shell.count('/*MOON_CSS*/') == 1 and shell.count('<!--MOON_SCRIPTS-->') == 1
    parts, missing, sizes = [], [], []
    for n in FRAGMENTS:
        name = 'moon_%s.js' % n
        if not os.path.exists(os.path.join(SRC, name)): missing.append(name); continue
        js = read(name)
        assert '</script' not in js.lower(), name
        parts.append('<script>\n' + js + '</script>'); sizes.append((len(js.encode('utf-8')) // 1024, name))
    html = shell.replace('/*MOON_CSS*/', css).replace('<!--MOON_SCRIPTS-->', '\n'.join(parts))
    import page_data; data = page_data.slim_page(html).encode('utf-8')      # 公開するページは、覚え書きと余白を落とす（page_data.py）
    if len(data) > LIMIT: sys.exit('moon_flight.html が %d MB をこえました' % (LIMIT >> 20))
    if b'\r' in data: sys.exit('CR が入っています')
    with open(OUT, 'wb') as f:
        f.write(data)
    print('wrote', OUT, len(data) // 1024, 'KB', '（まだ無い断片: %s）' % ', '.join(missing) if missing else '')


if __name__ == '__main__':
    main()

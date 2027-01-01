# -*- coding: utf-8 -*-
"""第6章 第1話（玉龍学園）「奪われた光」の school_light.html を作る（index.html のとなり）。

  rebell_src/stages/school/src/ の page.html に、JS の断片と、詰めた 3D モデル 3 つ（stages/school/data/ の kurenai.kvz・aoi.kvz・shikaku.kvz）を入れて、1 つの HTML にする。
  つなぐ順番は stages/school/src/build.py の parts。ここでは、それを呼んで、できた物を確かめてから置く（だめなら、前の school_light.html は、そのまま残る）。
  絵の模様・曲・効果音は、ページの中で計算して作るので、画像や音のファイルは無い。

  会話の顔（src/t_face.js）は stages/school/mk_face2d.py が作る。会話の文で新しい顔を使ったら、先にそちらを走らせる:  python rebell_src/stages/school/mk_face2d.py rebell_src
  .kvz は、3D モデル（GLB）から、このステージで使う動きだけを取り出して gzip にした物（公開しない）。紅と蒼は、art/3Dモデル/紅と蒼/作成用/ の thin_anim.js → pack_kvz.js で作る（動きの名前の一覧と命令は、そこの 設計と計画.md の「第6章第1話のモデル」）。四角は art/3Dモデル/昔の四角/作成用/ステージ用/。

使い方:  python rebell_src/tools/make_school.py [書き出し先]
"""
import gzip, io, os, re, subprocess, sys, tempfile

HERE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.normpath(os.path.join(HERE, '..', 'stages', 'school'))
ROOT = os.path.normpath(os.path.join(HERE, '..', '..'))
OUT = sys.argv[1] if len(sys.argv) > 1 else os.path.join(ROOT, 'school_light.html')
LIMIT = 16 * 1024 * 1024


def read(*p):
    with io.open(os.path.join(SRC, *p), 'r', encoding='utf-8', newline='') as f:
        return f.read().replace('\r\n', '\n')


def main():
    # モデルが、とちゅうで切れていないか
    for n, least in (('kurenai', 4), ('aoi', 4), ('shikaku', 2)):
        p = os.path.join(SRC, 'data', n + '.kvz')
        if os.path.exists(p):
            with open(p, 'rb') as f: b = f.read()
        else:      # GitHub から取った写しには data/ が無い（組み立ても、同じ所から読む）
            import page_data
            b = page_data.read('school', n + '.kvz')
        if len(gzip.decompress(b)) < least << 20: sys.exit('モデルが小さすぎます: ' + n)
    # 会話の顔が足りるか（台詞は ['K', 'smile', …] の形。K = 紅・A = 蒼・S と B = 昔の四角）
    face = read('src', 't_face.js'); lack = set()
    for name in sorted(n for n in os.listdir(os.path.join(SRC, 'src')) if n.startswith('k_') or n in ('f_game.js', 'h_words.js', 'm_boy.js')):
        for w, f in re.findall(r"\['([KABS])', '([a-z]\w*)'", read('src', name)):
            key = {'B': 'S'}.get(w, w) + '_' + f
            if '  %s: ' % key not in face: lack.add(key)
    if lack: sys.exit('会話の顔が足りません。stages/school/mk_face2d.py を先に: ' + ', '.join(sorted(lack)))
    fd, tmp = tempfile.mkstemp(suffix='.html'); os.close(fd)
    try:
        r = subprocess.run([sys.executable, os.path.join(SRC, 'src', 'build.py'), tmp], capture_output=True)
        if r.returncode: sys.exit('組み立てに失敗しました:\n' + r.stderr.decode('utf-8', 'replace'))
        with open(tmp, 'rb') as f: out = f.read()
        sys.path.insert(0, HERE); import page_data; out = page_data.slim_page(out.decode('utf-8')).encode('utf-8')      # 公開するページは、覚え書きと余白を落とす（page_data.py）
    finally:
        os.remove(tmp)
    if b'\r' in out: sys.exit('CR が入っています')
    if b'/*__JS__*/' in out: sys.exit('置きかえる印が残っています')
    if len(out) > LIMIT: sys.exit('school_light.html が %d MB をこえました' % (LIMIT >> 20))
    if len(out) < 8 << 20: sys.exit('school_light.html が小さすぎます（モデルが入っていない）')
    with open(OUT, 'wb') as f: f.write(out)
    print('wrote', OUT, len(out) // 1024, 'KB')


if __name__ == '__main__':
    main()

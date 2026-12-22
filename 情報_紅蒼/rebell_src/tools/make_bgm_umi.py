# -*- coding: utf-8 -*-
"""「海」（月詠ルイの出るステージの BGM）: art/bgm/海.m4a を、くり返し用に整えて js/09_bgm_umi.js に埋め込む。

  python rebell_src/tools/make_bgm_umi.py      （ffmpeg と numpy が要る。元の録音は、ユーザーが 2026-12-22 に書き出したもの）

- 曲は 24 秒の型が 6 回（前半 2 回 → 旋律が重なって 4 回）＝ 144 秒と、終わりの響き 2 秒。1 回ずつ少しちがうので、丸ごと使う。
- くり返しの切れ目で響きが切れないよう、144 秒のあとに「終わりの響き＋曲の頭」を重ねてつなぐ。
  ゲームは頭から鳴らし、そのあとは loopStart〜loopEnd（ちょうど 144 秒）をくり返す。
  切れ目は、響きが消えたあとの 3 秒の所に置くので、mp3 の頭の無音（デコーダーごとに少しちがう）があっても、ずれない。
- file.lazy = true: 長い曲なので、鳴らすときに初めて展開し、使い終わったら手放す（10_codex_audio.js）。
"""
import base64, io, json, os, subprocess, tempfile
import numpy as np

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))     # rebell_src
SRC = os.path.join(ROOT, '..', 'art', 'bgm', '海.m4a')
OUT = os.path.join(ROOT, 'js', '09_bgm_umi.js')
SR, PART, TIMES = 44100, 24, 6
L = SR * PART * TIMES                             # くり返しの長さ（144 秒）
HEAD = 3                                          # 切れ目を置く所（秒）。終わりの響き（2.1 秒）より後ろ
GAIN = 1.0                                        # ゲームの出口で、曲の平均が -27.7 LUFS 前後（ほかのステージの曲は -28.2〜-26.8）。dev/zentai_cdp/t_umi.js の PART=sound で測る
RATE, QUALITY = 32000, '2'                        # 8kHz より上は -60dB 以下の曲なので、32kHz で足りる。VBR の V2


def run(args, data=None):
    return subprocess.run(['ffmpeg', '-v', 'error', '-y'] + args, input=data, capture_output=True, check=True).stdout


def db(v):
    return 20 * np.log10(np.sqrt((v ** 2).mean()) + 1e-12)


def main():
    x = np.frombuffer(run(['-i', SRC, '-ac', '2', '-ar', str(SR), '-f', 'f32le', '-']), dtype='<f4').reshape(-1, 2).astype(np.float64)
    # 録音を差しかえたときに、くり返しの長さが合わないまま作らないための確かめ: 旋律の 2 つ目と 4 つ目は同じ演奏
    a, b, n = x[SR * PART * 3:], x[SR * PART * 5:], SR * PART
    assert len(x) > L + SR, '録音が短い: %.1f 秒' % (len(x) / SR)
    assert db(a[:n] - b[:n]) < db(a[:n]) - 40, '24 秒の型とずれている。PART と TIMES を見直す'
    assert np.abs(x[L + int(SR * (HEAD - 0.4)):]).max(initial=0) < 0.001, '終わりの響きが %d 秒より長い。HEAD を見直す' % HEAD
    tail = x[L:L + SR * (HEAD + 1)]
    wrap = x[:SR * (HEAD + 1)].copy(); wrap[:len(tail)] += tail       # 曲の頭に、終わりの響きを重ねる
    y = np.concatenate([x[:L], wrap]) * GAIN
    peak = float(np.abs(y).max()); assert peak < 0.98, peak
    with tempfile.TemporaryDirectory() as td:
        mp3 = os.path.join(td, 'loop.mp3')
        run(['-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-', '-map_metadata', '-1', '-ar', str(RATE), '-c:a', 'libmp3lame', '-q:a', QUALITY, mp3], y.astype('<f4').tobytes())
        data = open(mp3, 'rb').read()
    score = {'bpm': 80, 'loop': True, 'file': {'loopStart': HEAD, 'loopEnd': HEAD + PART * TIMES, 'lazy': True}}
    js = ('// tools/make_bgm_umi.py が art/bgm/海.m4a から作る（手で直さない）。月詠ルイの出るステージの BGM「海」\n'
          'window.REBELL_SCORES_EXTRA = window.REBELL_SCORES_EXTRA || {};\n'
          'window.REBELL_SCORES_EXTRA.umi = ' + json.dumps(score, separators=(',', ':')) + ';\n'
          'window.REBELL_SCORES_EXTRA.umi.file.src = "data:audio/mpeg;base64,' + base64.b64encode(data).decode() + '";\n')
    io.open(OUT, 'w', encoding='utf-8', newline='\n').write(js)
    print('長さ %.1f 秒  mp3 %d KB（平均 %d kbps） js %d KB  山 %.3f -> %s' % (len(y) / SR, len(data) // 1024, len(data) * 8 / (len(y) / SR) / 1000, len(js) // 1024, peak, OUT))


if __name__ == '__main__':
    main()

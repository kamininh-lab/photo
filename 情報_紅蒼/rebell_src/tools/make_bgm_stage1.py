# -*- coding: utf-8 -*-
"""ステージ 1 の BGM: art/bgm の録音（GarageBand から書き出した m4a）を、くり返し用に切り出して js/09_bgm_stage1.js に埋め込む。

  python rebell_src/tools/make_bgm_stage1.py      （ffmpeg と numpy が要る）

- 曲はテンポ 200・4/4 の 8 小節＝ 9.6 秒。m4a はその 8 小節のあとに残響と、長い無音が続く。
- くり返しの切れ目で残響が切れないよう、同じ 8 小節を 2 つ並べ、2 つ目の頭に 1 つ目の残響を重ねる。
  ゲームは頭から鳴らし、そのあとは loopStart〜loopEnd（ちょうど 9.6 秒）をくり返す。
  区間を 2 つ目の 8 小節の中に置くので、mp3 の頭の無音（デコーダーごとに数十ミリ秒ちがう）があっても切れ目はずれない。
- 同じ曲の MIDI（art/bgm/*.mid）から、小節ごとの和音と旋律も取り出す。
  スタイルランクが高いときに重なる音（10_codex_audio.js の overdrive）を、曲に合わせるため。
"""
import base64, glob, io, json, os, struct, subprocess, tempfile
import numpy as np

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))     # rebell_src
SRC = os.path.join(ROOT, '..', 'art', 'bgm')
OUT = os.path.join(ROOT, 'js', '09_bgm_stage1.js')
SR, BPM, BARS = 44100, 200, 8
L = int(round(SR * 60 / BPM * 4 * BARS))          # 8 小節の長さ（サンプル）
TAIL = int(SR * 3)                                # 重ねる残響の長さ
GAIN = 0.24                                       # ほかの BGM と同じくらいの大きさにする（ゲーム内で録って平均 -27dB 前後）


def vlq(d, i):
    v = 0
    while True:
        b = d[i]; i += 1; v = (v << 7) | (b & 0x7f)
        if not b & 0x80:
            return v, i


def midi_notes(path):
    d = open(path, 'rb').read()
    _, ntr, div = struct.unpack('>HHH', d[8:14]); i = 14; out = []
    for k in range(ntr):
        ln = struct.unpack('>I', d[i + 4:i + 8])[0]; t = d[i + 8:i + 8 + ln]; i += 8 + ln
        j = 0; tick = 0; rs = None; on = {}; name = ''
        while j < len(t):
            dt, j = vlq(t, j); tick += dt; st = t[j]
            if st == 0xff:
                typ = t[j + 1]; l, j2 = vlq(t, j + 2)
                if typ == 0x03: name = '%d:%s' % (k, t[j2:j2 + l].decode('latin-1'))
                j = j2 + l; continue
            if st in (0xf0, 0xf7):
                l, j2 = vlq(t, j + 1); j = j2 + l; continue
            if st & 0x80: rs = st; j += 1
            else: st = rs
            hi = st & 0xf0; n = 1 if hi in (0xc0, 0xd0) else 2
            a = t[j:j + n]; j += n
            if hi == 0x90 and a[1] > 0: on[a[0]] = tick
            elif hi in (0x80, 0x90) and a[0] in on:
                s = on.pop(a[0]); out.append((name, s / div, a[0], (tick - s) / div))
    return out


def overdrive_rows(mid):
    """小節ごとの和音（1 オクターブ下・3 音）と 8 分音符の旋律。曲の 8 小節は MIDI の拍 4〜36。2 周ぶん（16 小節）"""
    notes = [n for n in midi_notes(mid) if 'Drummer' not in n[0]]
    chord_tracks = {n[0] for n in notes if n[3] > 2}             # 3 拍のばす音があるトラック＝和音
    harmony, melody = [], []
    for bar in range(BARS):
        b0 = 4 + bar * 4
        cs = sorted({n for _, b, n, l in notes if l > 2 and b0 - 0.25 <= b < b0 + 0.5})
        while len(cs) < 3: cs.append(cs[0] + 12)
        harmony.append([c - 12 for c in cs[:3]])
        row = [None] * 8
        for tr, b, n, l in notes:
            if tr not in chord_tracks and b0 <= b < b0 + 4 and abs(b * 2 - round(b * 2)) < 0.05:
                row[int(round((b - b0) * 2))] = n
        melody.append(row)
    return harmony * 2, melody * 2


def main():
    m4a = glob.glob(os.path.join(SRC, '*.m4a')); mid = glob.glob(os.path.join(SRC, '*.mid'))
    assert len(m4a) == 1 and len(mid) == 1, (m4a, mid)
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', m4a[0], '-ac', '2', '-ar', str(SR), '-f', 'f32le', '-'],
                         capture_output=True, check=True).stdout
    x = np.frombuffer(raw, dtype='<f4').reshape(-1, 2).astype(np.float64)
    on = int(np.argmax(np.abs(x).max(axis=1) > 0.01))           # 最初の音
    a = x[on:on + L].copy(); tail = x[on + L:on + L + TAIL]
    b = a.copy(); b[:len(tail)] += tail                          # 2 つ目の頭に、1 つ目の残響を重ねる
    y = np.concatenate([a, b]) * GAIN
    peak = float(np.abs(y).max())
    if peak > 0.98: y *= 0.98 / peak
    with tempfile.TemporaryDirectory() as td:
        pcm = os.path.join(td, 'loop.raw'); mp3 = os.path.join(td, 'loop.mp3')
        y.astype('<f4').tofile(pcm)
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', pcm,
                        '-c:a', 'libmp3lame', '-b:a', '160k', mp3], check=True)
        data = open(mp3, 'rb').read()
    sec = L / SR
    harmony, melody = overdrive_rows(mid[0])
    score = {'bpm': BPM, 'loop': True, 'harmony': harmony, 'melody': melody,
             'file': {'loopStart': round(sec - 0.6, 4), 'loopEnd': round(sec * 2 - 0.6, 4)}}
    js = ('// tools/make_bgm_stage1.py が art/bgm の m4a と MIDI から作る（手で直さない）。ステージ 1 の BGM\n'
          'window.REBELL_SCORES_EXTRA = window.REBELL_SCORES_EXTRA || {};\n'
          'window.REBELL_SCORES_EXTRA.stage1 = ' + json.dumps(score, separators=(',', ':')) + ';\n'
          'window.REBELL_SCORES_EXTRA.stage1.file.src = "data:audio/mpeg;base64,' + base64.b64encode(data).decode() + '";\n')
    io.open(OUT, 'w', encoding='utf-8', newline='\n').write(js)
    print('onset', on, 'loop', sec, 's  mp3', len(data), 'bytes  peak', round(peak, 3), '->', OUT)
    print('harmony', harmony[:8])
    print('melody', melody[:2])


if __name__ == '__main__':
    main()

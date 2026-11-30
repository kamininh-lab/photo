# -*- coding: utf-8 -*-
"""art/bgm の MIDI（GarageBand で作ったステージ 1 の曲）から js/09_bgm_stage1.js を作る。

  python rebell_src/tools/make_bgm_stage1.py

曲はテンポ 200・4/4。音があるのは 2 小節目〜13 小節目。
  旋律（エレピ）: 拍 4〜20・28〜36、拍 44〜52 は終わりの変化形
  和音（エレピ）・ドラム: 拍 4〜36
ゲームでは、拍 4〜36 の 8 小節を 2 回くり返して 16 小節の輪にする。
2 回目の最後の 2 小節だけ、旋律を拍 44〜52 の変化形にする（MIDI の終わりの句）。
音は 10_codex_audio.js の midiPart() が WebAudio で鳴らす（音源ファイルは使わない）。
"""
import glob, io, json, os, struct

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))     # rebell_src
SRC = os.path.join(ROOT, '..', 'art', 'bgm')
OUT = os.path.join(ROOT, 'js', '09_bgm_stage1.js')


def vlq(d, i):
    v = 0
    while True:
        b = d[i]; i += 1; v = (v << 7) | (b & 0x7f)
        if not b & 0x80:
            return v, i


def parse(path):
    d = open(path, 'rb').read()
    assert d[:4] == b'MThd'
    _, ntr, div = struct.unpack('>HHH', d[8:14]); i = 14
    tempo = 500000; tracks = []
    for _ in range(ntr):
        assert d[i:i + 4] == b'MTrk'
        ln = struct.unpack('>I', d[i + 4:i + 8])[0]; t = d[i + 8:i + 8 + ln]; i += 8 + ln
        j = 0; tick = 0; rs = None; on = {}; notes = []; name = ''
        while j < len(t):
            dt, j = vlq(t, j); tick += dt; st = t[j]
            if st == 0xff:
                typ = t[j + 1]; l, j2 = vlq(t, j + 2); data = t[j2:j2 + l]; j = j2 + l
                if typ == 0x51: tempo = int.from_bytes(data, 'big')
                if typ == 0x03: name = data.decode('latin-1')
                continue
            if st in (0xf0, 0xf7):
                l, j2 = vlq(t, j + 1); j = j2 + l; continue
            if st & 0x80: rs = st; j += 1
            else: st = rs
            hi = st & 0xf0; n = 1 if hi in (0xc0, 0xd0) else 2
            a = t[j:j + n]; j += n
            if hi == 0x90 and a[1] > 0:
                on[a[0]] = (tick, a[1])
            elif hi in (0x80, 0x90) and a[0] in on:
                s, v = on.pop(a[0]); notes.append((s / div, a[0], (tick - s) / div, v))
        tracks.append((name, sorted(notes)))
    return 60000000 / tempo, tracks


def main():
    mids = sorted(glob.glob(os.path.join(SRC, '*.mid')))
    assert len(mids) == 1, mids
    bpm, tracks = parse(mids[0])
    mel, chd, drm = [], [], []
    for name, notes in tracks:
        if not notes: continue
        if name.startswith('Drummer'): drm += notes
        elif max(n[2] for n in notes) > 2: chd += notes      # 3 拍のばす和音のトラック
        else: mel += notes
    A, B, V = 4, 36, 44            # 輪にする範囲（拍）と、旋律の変化形の始まり
    ev = []

    def put(beat, kind, n, length, vel):
        q = beat * 4; step = int(q + 1e-6); frac = round(q - step, 2)
        ev.append([step, frac, kind, n, round(length * 4, 2), vel])

    for p in (0, 1):
        off = p * (B - A)
        for b, n, l, v in mel:
            if A <= b < B:
                if p == 1 and b >= B - 8: continue          # 2 回目の最後 2 小節は変化形に
                put(b - A + off, 'm', n, l, v)
            elif p == 1 and V <= b < V + 8:
                put(b - V + (B - 8 - A) + off, 'm', n, l, v)
        for b, n, l, v in chd:
            if A - 0.2 <= b < B: put(max(0, b - A) + off, 'c', n, l, v)
        for b, n, l, v in drm:
            if A - 0.2 <= b < B: put(max(0, b - A) + off, 'd', n, l, v)
    ev.sort()
    # スタイルランクの重ね音（overdrive）用: 小節ごとの和音（1 オクターブ下）と 8 分音符の旋律
    harmony, melody = [], []
    for bar in range(16):
        cs = sorted({e[3] for e in ev if e[2] == 'c' and bar * 16 - 1 <= e[0] < bar * 16 + 2 and e[4] > 4})
        while len(cs) < 3: cs.append(cs[0] + 12)
        harmony.append([c - 12 for c in cs[:3]])
        row = [None] * 8
        for e in ev:
            if e[2] == 'm' and bar * 16 <= e[0] < bar * 16 + 16 and (e[0] % 2 == 0):
                row[(e[0] % 16) // 2] = e[3]
        melody.append(row)
    score = {'bpm': round(bpm), 'loop': True, 'harmony': harmony, 'melody': melody, 'ev': ev}
    js = ('// tools/make_bgm_stage1.py が art/bgm の MIDI から作る（手で直さない）。ステージ 1 の BGM\n'
          'window.REBELL_SCORES_EXTRA = window.REBELL_SCORES_EXTRA || {};\n'
          'window.REBELL_SCORES_EXTRA.stage1 = ' + json.dumps(score, separators=(',', ':')) + ';\n')
    io.open(OUT, 'w', encoding='utf-8', newline='\n').write(js)
    print('bpm', bpm, 'events', len(ev), 'mel', sum(e[2] == 'm' for e in ev),
          'chd', sum(e[2] == 'c' for e in ev), 'drm', sum(e[2] == 'd' for e in ev), '->', OUT)
    print('harmony', harmony)


if __name__ == '__main__':
    main()

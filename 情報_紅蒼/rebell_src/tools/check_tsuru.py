# -*- coding: utf-8 -*-
"""寄り道「名を呼ぶ城」の台本（story.txt）と音に書いた名が、ぜんぶ本当にあるかを、字だけで突き合わせる。遊ばせなくても、数秒で終わる。

  書きまちがえた名は、ふつう、エラーにならずに黙って見のがされる（動きは前のまま、表情はふつうの顔、音は鳴らない、場所はまん中の 0,0）。
  2026-12-31 に、この形のまちがい（無い動き kamae が 6 か所）を、公開したあとで見つけた。だから、make_tsuru.py のさいごに、いつも見る

  使い方:  python -X utf8 check_tsuru.py [組み上がった crane_castle.html]
    場所・しかけ・関・動き・顔の表は、組み上がったページの中の箱から読む（ほかに要る物は無い）
"""
import base64, gzip, json, os, re, struct, sys

HERE = os.path.dirname(os.path.abspath(__file__)); SRC = os.path.normpath(os.path.join(HERE, '..', 'stages', 'tsuru')); RULES = os.path.normpath(os.path.join(HERE, '..', 'unity', 'tsuru', 'Assets', 'Tsuru', 'Rules')); PAGE = os.path.normpath(os.path.join(HERE, '..', '..', 'crane_castle.html'))
AREA = ['ote', 'niwa', 'roka', 'hiroma', 'yane', 'oku', 'hori']
SEAT = re.compile(r'^(suwa|tsuku|zarei|nade)')      # すわった動き。終わると、決まりが「立って息をする」動きへもどすので、くり返すか、長く止まっていないといけない


def text(p):
    with open(p, encoding='utf-8', newline='') as f: return f.read().replace('\r\n', '\n')


def body(s, head):
    """「名 = {」のあとから、閉じるまで（字の中と注の中のかっこは、数えない）"""
    i = j = s.index(head) + len(head); d, q = 1, ''
    while d:
        c = s[j]
        if q:
            if c == '\\': j += 1
            elif c == q: q = ''
        elif c in '\'"`': q = c
        elif s.startswith('//', j): j = s.index('\n', j)
        elif c in '{[(': d += 1
        elif c in '}])': d -= 1
        j += 1
    return s[i:j - 1]


def keys(b):
    """表の、いちばん外がわの名"""
    d, q, j, out = 0, '', 0, set()
    while j < len(b):
        c = b[j]
        if q:
            if c == '\\': j += 1
            elif c == q: q = ''
        elif c in '\'"`': q = c
        elif b.startswith('//', j): j = b.find('\n', j); j = len(b) if j < 0 else j
        elif c in '{[(': d += 1
        elif c in '}])': d -= 1
        elif d == 0 and (c.isalpha() or c == '_') and not (j and (b[j - 1].isalnum() or b[j - 1] in '_.')):
            m = re.match(r'(\w+)\s*:', b[j:])
            if m: out.add(m[1]); j += len(m[0]) - 1
        j += 1
    return out


def check(page=PAGE, say=print):
    """まちがいの列を返す（空なら、よい）"""
    P = text(page); box = {m[1]: m[2] for m in re.finditer(r'<script type="application/octet-stream" id="(p-(?:clips|area_\w+)\.tpk)">([^<]*)</script>', P)}

    def head(n): b = gzip.decompress(base64.b64decode(box['p-' + n])); return json.loads(b[8:8 + struct.unpack('<I', b[4:8])[0]].decode('utf-8'))
    clip = {c['id']: c for c in head('clips.tpk')['clips']}; area = {a: head('area_%s.tpk' % a) for a in AREA}; face = set(json.loads(re.search(r',\{kaoJ:(\{.*?\})\}\)</script>', P, re.S)[1])['face'])
    sound, song, hud = (text(os.path.join(SRC, n + '.js')) for n in ('sound', 'song', 'hud')); cs = {n: text(os.path.join(RULES, n)) for n in os.listdir(RULES) if n.endswith('.cs')}
    SND = keys(body(sound, 'var SND = {')); FX = keys(body(sound, 'var FX = {')); UI = keys(body(sound, 'var P = {')); INS = keys(body(song, re.search(r'\bINS = \{', song)[0])); TIPS = keys(body(hud, 'var TIPS = {')) | {'off', 'hold'}; KAO = keys(body(hud, 'KAO = {'))
    MUS = set(re.findall(r'^\s{4}(\w+): \{ bpm', song, re.M)) | set(re.findall(r'\bTR\.(\w+) =', song)) | {'none'}; KIND = set(re.findall(r'\bid = "(\w+)"', cs['Types.cs'])); KOE = set(re.findall(r'\bKoe\("(\w+)"', ''.join(cs.values()))); CMD = set(re.findall(r'\bcase "(\w+)":', cs['Director.cs'])) | {'tune'}
    bad = []; ops = []; lab = set(); lines = text(os.path.join(SRC, 'story.txt')).split('\n')
    for n, s in enumerate(lines, 1):
        s = s.strip()
        if s.startswith(':'): lab.add(s[1:].strip())
        elif s and s[0] != '#': a = s.split(); ops.append((n, a[0], a[1:]))
    now = None; groups = set(); armed = False

    def want(ok, n, why, x):
        if not ok: bad.append('story.txt %d 行め　%s: %s　｜%s' % (n, why, x, lines[n - 1].strip()[:60]))

    def spot(n, x): want(',' in x or now in area and x in area[now]['spots'], n, '場所が、%s に無い' % now, x)
    for n, c, a in ops:
        want(c in CMD, n, '命令が無い', c)
        if c == 'area': now = a[0]; want(now in area, n, '場所の箱が無い', now)
        elif c in ('say', 'voice'):
            w = a[0].split(':'); f = a[1] if c == 'say' else w[1] if len(w) > 1 else '-'
            if w[0] == 'chi' and f != '-': want(f in face, n, '千鶴の顔（3D）に、その表情が無い', f); want(f in KAO, n, '千鶴の顔（小窓）に、その表情が無い', f)
        elif c in ('act', 'scene'):
            x = a[1] if c == 'act' else a[0] if a else 'iki'; want(x in clip, n, '動きが無い', x)
            if x in clip and SEAT.match(x): want(clip[x].get('loop') or clip[x]['dur'] > 600, n, 'すわった動きが、待つあいだに終わって、立ち上がってしまう', x)
            if x == 'matsu' and a[0] == 'chi': want(armed, n, '花札を構えるのに、armed 1 がまだ（札が手に出ない）', x)
        elif c == 'armed': armed = a[0] == '1'
        elif c in ('put', 'walk', 'ride', 'flock', 'memory') or c == 'look' and a[1] not in ('wata', 'chi', 'yaw') or c == 'rusui' and a[0] in ('show', 'at'): spot(n, a[1])
        elif c in ('reach', 'lamp') or c == 'gaze' and a[0] != 'off': spot(n, a[0])
        elif c == 'past' and len(a) > 3: spot(n, a[3])
        elif c in ('wave', 'rows'):
            groups.add(a[0])
            for k in a[1].split(','): want(k.split('*')[0] in KIND, n, '霊の種類が無い', k)
            if c == 'wave': [spot(n, x) for x in a[2].split(',')]
        elif c in ('left', 'or', 'pose', 'clear') and a and a[0] not in ('-', 'all'): want(a[0] in groups, n, 'その組の霊は、まだ出ていない', a[0])
        elif c == 'bar': want(a[0] in area[now]['bars'], n, '関（結界）が、%s に無い' % now, a[0])
        elif c == 'prop': want(a[0] in ('lamps', 'burn', 'dawn') or a[0] in {p.get('id') for p in area[now]['props']}, n, 'しかけが、%s に無い' % now, a[0])
        elif c == 'snd': want(a[0] in SND, n, '音が無い', a[0])
        elif c == 'music': want(a[0] in MUS, n, '曲が無い', a[0])
        elif c == 'tip' and len(a) == 1: want(a[0] in TIPS, n, '手引きの文が無い', a[0])
        elif c == 'koe': want(a[0] in KOE, n, 'その「ひとこと」は、決まり（C#）のどこでも使っていない', a[0])
        elif c == 'goto': want(a[0] in lab, n, '行き先が無い', a[0])
        elif c == 'when': want(a[1] in lab, n, '行き先が無い', a[1])
    # 音：鳴らす側の名が、作る側にあるか（'x' in buf ? 'x' : 'y' と書いた物は、無くてもよい）
    play = sound[sound.index('A.music = function'):]; maybe = set(re.findall(r"'(\w+)' in buf \?", play))
    for x in sorted(set(re.findall(r"\bhit\('(\w+)'(?!\s*\+)", play)) - FX - maybe): bad.append('sound.js　効果音が無い: ' + x)
    for x in sorted(set(re.findall(r"\bhit\('(\w+)'\s*\+", play))):
        if not any(re.fullmatch(x + r'\d', f) for f in FX): bad.append('sound.js　番号つきの効果音が無い: ' + x)
    for x in sorted(set(re.findall(r"\b(?:note|gliss)\('(\w+)'", sound)) - INS): bad.append('sound.js　楽器が無い: ' + x)
    for f in sorted(os.listdir(SRC)):
        if f.endswith('.js'):
            for x in sorted(set(re.findall(r"\.(?:play|snd)\('(\w+)'", text(os.path.join(SRC, f)))) - UI - SND): bad.append('%s　画面の音が無い: %s' % (f, x))
    for b in bad: say('  × ' + b)
    say('  台本の名: 命令 %d 行、動き・表情・場所・しかけ・音・曲の名は%s' % (len(ops), '、ぜんぶある' if not bad else '、上の %d つを直す' % len(bad))); return bad


if __name__ == '__main__': sys.exit(1 if check(sys.argv[1] if len(sys.argv) > 1 else PAGE) else 0)

// 寄り道「ふたつの空席」の曲。場面が進むほど速く厚くなり、月のふちで、いちど音が消える。志布志「紅い月へ」の月の主題（T1・T2）が、形を変えてもどってくる
//   読み方は moon_synth.js の SY.chords・SY.mel・grid。楽器の組は、moon_score.js の釣り合いを取った組を借りる
(function (root) {
  'use strict';
  var M = root.MOON, S = M.SCORE, W = 'X...............';
  var T1c = 'C D Bm7 Em C D Bm7:8 B7:8 Em', T2c = 'C D B7/D# Em Am7 B7 Em Em', Bc = 'Am7 Bm7 C D Am7 Bm7 C B7sus4:8 B7:8';
  var T1 = 'e5/6 d5/2 b4/4 d5/4 | a4/12 b4/2 d5/2 | d5/6 b4/2 a4/4 b4/4 | g4/12 a4/2 b4/2 | e5/6 d5/2 e5/4 g5/4 | a5/6 g5/2 f#5/4 d5/4 | b5/8 a5/4 f#5/4 | g5/6 f#5/2 e5/8 |';
  var T2 = 'e5/6 d5/2 b4/4 d5/4 | a4/6 b4/2 d5/4 f#5/4 | f#5/6 e5/2 d#5/4 b4/4 | e5/8 g5/4 b5/4 | c6/6 b5/2 a5/4 g5/4 | f#5/6 g5/2 a5/4 b5/4 | b5/16 | _/4 e4/2 g4/2 a4/2 b4/2 d5/2 b4/2 |';
  var T1b = 'g4/8 e4/8 | f#4/12 e4/4 | f#4/8 d4/8 | e4/8 b3/8 | g4/8 c5/8 | d5/8 a4/8 | f#4/8 d#4/8 | b4/16 |', T2b = 'g4/8 e4/8 | f#4/8 a4/8 | a4/8 f#4/8 | g4/8 b4/8 | e5/8 c5/8 | d#5/8 b4/8 | g4/8 f#4/8 | e4/16 |';
  var Bm = 'c5/4 b4/2 c5/2 e5/8 | d5/4 b4/2 d5/2 f#5/8 | e5/4 d5/2 e5/2 g5/8 | f#5/4 e5/2 f#5/2 a5/8 | g5/6 e5/2 c5/4 e5/4 | f#5/6 d5/2 b4/4 d5/4 | e5/6 g5/2 c6/8 | b5/8 a5/4 f#5/4 |';
  function kara(b, o) { var r = {}, k; for (k in b) r[k] = b[k]; for (k in o) r[k] = o[k]; return r; }

  // 題: 席が二つ、空いている
  S.k_dai = kara(S.home, { bpm: 66, order: ['a', 'b'], loop: 0, tr: 0, g: -2, sec: {
    a: { ch: 'Em9 CM7 G D/F#', dr: 'A', pno: '@0.1.2.3.4.3.2.1.', pad: '@' + W, sub: '@R...............', bell: '@______2_________' },
    b: { ch: 'C D Bm7 Em7 C D G B7/D#', dr: 'A', mel: 'e5/6 d5/2 b4/4 d5/4 | a4/16 | d5/6 b4/2 a4/4 b4/4 | g4/16 | e5/6 d5/2 e5/4 g5/4 | a5/8 f#5/8 | g5/16 | f#5/8 d#5/8 |', koto: '@0.__2.__3.__2.__', pad: '@' + W, sub: '@R...............', bell: '@____3_______5___' } } });

  // 1 崩れる基地: 警報のような二つの音と、走る低音。主題は、まだ言い切らない
  S.k0 = kara(S.core, { bpm: 166, order: ['i', 'a', 'b', 'c'], loop: 1, tr: -4, g: -7, sec: {
    i: { ch: 'Em Em F B7', dr: 'D D D F', brass: '@X.......X.......', cho: '@' + W, pad: '@' + W, spic: '@0_0_0_1_0_0_0_1_', bass: '@R.RRR.R.R.RRR.R.' },
    a: { ch: 'Em Em F F Em Em C B7', dr: 'Ay A A A A A A F', lead: 'e4/2 f4/2 e4/4 _/2 b4/2 a4/2 g4/2 | e4/2 f4/2 e4/4 _/2 b4/2 d5/4 | f4/2 g4/2 f4/4 _/2 c5/2 b4/2 a4/2 | c5/3 b4/3 a4/2 f4/8 | e5/2 f5/2 e5/4 _/2 b4/2 a4/2 b4/2 | g5/3 f#5/3 e5/2 b4/8 | c5/3 e5/3 g5/2 e5/8 | d#5/3 f#5/3 a5/2 f#5/8 |', brass: '@X.......X.X.....', pad: '@' + W, bass: '@R.RRR.R.R.RRR.R.', spic: '@0_0_1_0_0_2_0_1_' },
    b: { ch: Bc, dr: 'B B B B A A A F', hero: Bm, str: '@' + W, pad: '@' + W, bass: '@R.R.R.R.R.R.R.R.', spic: '@0123210101232101' },
    c: { ch: 'C D Em Em C D B7sus4 B7', dr: 'Cy C C C Cy C C F', hero: 'e5/6 d5/2 b4/4 d5/4 | a4/8 d5/8 | b4/6 e5/2 g5/8 | f#5/4 g5/4 e5/8 | e5/6 d5/2 e5/4 g5/4 | a5/8 f#5/8 | e5/16 | d#5/8 f#5/8 |', cho: '@' + W, pad: '@' + W, brass: '@X..X..X.________', bass: '@R.RRR.RRR.RRR.8.', spic: '@0123210101232101' } } });

  // 2 裏側の谷: 三味線が先を走る
  S.k1 = kara(S.run, { bpm: 162, order: ['in', 'a', 'c', 'b', 'c2'], loop: 1, tr: -2, g: -6.5, sec: {
    in: S.run.sec.in, b: S.run.sec.b, c: S.run.sec.c, c2: S.run.sec.c2,
    a: { ch: 'Em Em C D Em G Am7 B7', dr: 'Ay A A A A A A Af', shami: 'e4/1 e4/1 g4/2 b4/2 e5/2 d5/2 b4/2 a4/2 b4/2 | e4/1 e4/1 g4/2 b4/2 g5/2 f#5/2 e5/2 d5/2 b4/2 | c4/1 c4/1 e4/2 g4/2 c5/2 b4/2 g4/2 e4/2 g4/2 | d4/1 d4/1 f#4/2 a4/2 d5/2 f#5/2 e5/2 d5/2 a4/2 | e4/1 e4/1 g4/2 b4/2 e5/2 g5/2 f#5/2 e5/2 b4/2 | g4/1 g4/1 b4/2 d5/2 g5/2 f#5/2 d5/2 b4/2 d5/2 | a4/1 a4/1 c5/2 e5/2 g5/2 e5/2 c5/2 a4/2 c5/2 | b4/2 d#5/2 f#5/2 a5/2 b5/8 |', cnt: 'e5/16 | g5/8 b5/8 | e5/16 | f#5/16 | g5/16 | b5/16 | c6/8 a5/8 | b5/16 |', spic: '@0_1_2_1_0_1_2_3_', pad: '@' + W, bass: '@R.RR..R.R.RR.R5.' } } });

  // 3 帝国の艦隊: いちばん速く、いちばん厚く
  S.k2 = kara(S.fleet3, { bpm: 172, order: ['in', 'a', 'c', 'd', 'c2'], loop: 1, tr: 1, g: -7, sec: {
    in: S.fleet3.sec['in'], c: S.fleet3.sec.c, c2: S.fleet3.sec.c2, d: S.fleet3.sec.d,
    a: { ch: 'Em C G D Em C Am7 B7', dr: 'Ay A A A A A A F', hero: 'e5/3 f#5/3 g5/2 b5/8 | g5/3 f#5/3 e5/2 c5/8 | b4/3 d5/3 g5/2 b5/8 | a5/3 g5/3 f#5/2 d5/8 | e5/3 f#5/3 g5/2 b5/4 e6/4 | d6/3 b5/3 g5/2 e5/8 | c6/3 b5/3 a5/2 g5/4 e5/4 | f#5/6 g5/2 a5/4 b5/4 |', cnt: 'e4/8 g4/8 | c5/16 | d5/16 | a4/16 | b4/8 e5/8 | e5/8 g5/8 | c5/16 | b4/8 a4/8 |', brass: '@X..X..X.____X.X.', spic: '@0123210101232101', pad: '@' + W, bass: '@R.RR..R.R.RR.R5.' } } });

  // 4 月のふち: 音が消える。硝子の音が、主題を一つずつ置いていく
  S.k3 = kara(S.home, { bpm: 58, order: ['a', 'b'], loop: 1, tr: 0, g: -3.5, rt: 3.4, rev: 1.3, sec: {
    a: { ch: 'CM7 CM7', dr: '- -', pad: '@' + W },
    b: { ch: 'C D Bm7 Em7 C D G G', dr: '- - - - - - - -', mel: 'e5/6 d5/2 b4/8 | a4/16 | d5/6 b4/2 a4/4 b4/4 | g4/16 | e5/6 d5/2 e5/4 g5/4 | a5/12 f#5/4 | g5/16 | _/16 |', bell: '@____________2___', pad: '@' + W } } });

  // 5 大気圏: 歯をくいしばる太鼓と、上へのぼりつづける声
  S.k4 = kara(S.fleet3, { bpm: 148, order: ['a', 'b', 'c2', 'b2'], loop: 1, tr: 1, g: -7, sec: {
    a: { ch: 'Em Em F B7', dr: 'D D D F', brass: 'e4/16 | e4/8 g4/8 | a4/16 | b4/8 d#5/8 |', cho: '@' + W, spic: '@0_0_0_0_0_0_1_1_', pad: '@' + W, bass: '@R.R.R.R.R.R.R.R.' },
    b: { ch: Bc, dr: 'D D D D A A A F', hero: Bm, cho: '@' + W, spic: '@0_1_0_1_0_1_0_1_', pad: '@' + W, bass: '@R.R.R.R.R.R.R.R.' },
    c2: S.fleet3.sec.c2,
    b2: { ch: Bc, dr: 'Ay A A A A A A F', hero: Bm, str: '@' + W, cho: '@' + W, spic: '@0123210101232101', pad: '@' + W, bass: '@R.RR..R.R.RR.R5.' } } });

  // 6 夜明けの志布志湾: 主題が、はじめて最後まで歌われる
  S.k5 = kara(S.home, { bpm: 90, order: ['i', 'c', 'c2', 'e'], loop: 1, tr: 0, g: -4, sec: {
    i: { ch: 'C D', dr: 'A', pno: '@0.1.2.3.4.5.6.7.', pad: '@' + W, sub: '@R...............' }, c: kara(S.home.sec.c, { dr: 'C2', flute: 'g4/8 e4/8 | f#4/16 | f#4/8 d4/8 | e4/16 | g4/8 c5/8 | d5/8 a4/8 | d5/16 | d5/8 b4/8 |' }), c2: S.home.sec.c2, e: S.home.sec.e } });

  // 終わり: ふたつの空席。とちゅうで、やめる
  S.k_owari = kara(S.home, { bpm: 56, order: ['a'], loop: -1, tr: 0, g: -1, rt: 3.6, rev: 1.3, sec: { a: { ch: 'C D Bm7 Em7 C D G G Am7 G/B C C', dr: '- - - - - - - - - - - -', mel: 'e5/6 d5/2 b4/4 d5/4 | a4/16 | d5/6 b4/2 a4/4 b4/4 | g4/16 | e5/6 d5/2 e5/4 g5/4 | a5/8 f#5/8 | g5/16 | _/16 | c5/8 e5/8 | d5/12 b4/4 | g4/16 | _/16 |', pad: '@' + W, bell: '@____________3___' } } });
  // つぎに要る曲を、先に作らせておく（moon_audio.js の NEXT。make_kaeri.py が、この表を読むように直す）
  M.NEXT = { k_dai: ['k0'], k0: ['k1'], k1: ['k2'], k2: ['k3', 'k4'], k3: ['k4', 'k5'], k4: ['k5'], k5: ['k_owari'], k_owari: [] };
})(typeof window !== 'undefined' ? window : typeof self !== 'undefined' ? self : globalThis);

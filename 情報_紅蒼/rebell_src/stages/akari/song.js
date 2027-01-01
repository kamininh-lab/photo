// 寄り道「島灯りの空」の曲。六つとも、このステージのために書いた。灯りがふえるほど、楽器がふえていく
//   主題（SA・SB）は、ヨナ抜きの五音（ソ ラ シ レ ミ）で書いた、高い声へひょいと飛びうつる節。奄美の唄の節そのものは、使っていない
//   読み方は moon_synth.js の SY.chords・SY.mel・grid。楽器の組は、moon_score.js の S.home の釣り合いを借りる
(function (root) {
  'use strict';
  var M = root.MOON, S = M.SCORE, H = S.home, W = 'X...............';
  function kara(b, o) { var r = {}, k; for (k in b) r[k] = b[k]; for (k in o) r[k] = o[k]; return r; }
  // ---- 主題
  var CA = 'G D/F# Em7 D C G/B Am7 D7sus4', SA = 'd5/4 e5/2 d5/2 b4/8 | a4/6 b4/2 d5/8 | e5/4 g5/2 e5/2 d5/4 b4/4 | a4/16 | e5/6 d5/2 e5/4 g5/4 | b5/6 a5/2 g5/4 d5/4 | e5/6 d5/2 b4/4 a4/4 | d5/16 |';
  var CB = 'C D Bm7 Em7 C D G G', SB = 'e5/4 g5/4 a5/8 | d6/6 b5/2 a5/8 | b5/4 a5/2 g5/2 d5/8 | e5/12 d5/2 e5/2 | g5/4 a5/4 d6/4 b5/4 | a5/6 b5/2 d6/8 | g5/16 | _/16 |';
  var CC = 'Em7 C G D Em7 C Am7 D7sus4', SC = 'b4/4 d5/4 e5/8 | g5/6 e5/2 d5/8 | b4/4 d5/2 b4/2 a4/4 g4/4 | a4/16 | b4/4 d5/4 e5/4 g5/4 | a5/6 g5/2 e5/8 | d5/4 e5/2 d5/2 b4/4 a4/4 | d5/16 |';
  var B2 = 'g4/8 e5/8 | f#4/8 a4/8 | d5/8 b4/8 | g4/16 | e5/8 c5/8 | d5/8 f#5/8 | b4/8 d5/8 | g5/16 |';
  // ---- 楽器と、太鼓の型（D 大太鼓、d 小太鼓、e ふち、z 鈴、j ざら）
  var parts = kara(H.parts, { shami: { i: 'shami', v: -12, p: -0.22, r: 0.2, d: 0.16, hum: 0.008 }, cho: { i: 'choir', v: -17, r: 0.45, lo: 'd4' }, sm: { i: 'str', v: -12, of: 'flute', p: -0.15, r: 0.36, only: ['b2', 'b3'] }, hero: { i: 'str', v: -7, p: 0, r: 0.34, d: 0.12 } });
  var dr = { A: { z: 'x...............' }, C: { j: '..o...o...o...o.', e: '....o.......o...' }, K: { D: 'x.........o.....', e: '....o..o....o...', j: '..o...o...o...o.' }, L: { D: 'X.....x...x.....', d: '....x..x....x.x.', j: '..x...x...x...x.', z: 'x.......o.......' }, F: { D: 'X.....x...x...x.', d: '..x.x..x..x.xxxx' }, O: { D: 'X...x.X...x.X.x.', d: '..x..x..x..x..x.' }, Y: { I: 'X...............', y: 'X...............', D: 'X.....x...x.....', d: '....x..x....x.x.' } };

  // 1 題と、気球の上: 灯りのない島。まだ、主題は出てこない。はじめの二音だけが、遠くで鳴る
  S.m_dai = kara(H, { parts: parts, dr: dr, bpm: 62, order: ['a', 'b'], loop: 0, g: -3, rt: 3.4, sec: {
    a: { ch: 'Em9 CM7 G D/F# Em9 CM7 Am7 D7sus4', dr: 'A - - - A - - -', pno: '@0.1.2.3.4.3.2.1.', pad: '@' + W, sub: '@R...............', bell: '@______2_________' },
    b: { ch: 'CM7 D Bm7 Em7 CM7 D G D7sus4', dr: 'A - A - A - A -', pno: '@0.2.1.3.2.4.3.1.', flute: 'd5/4 e5/12 | _/16 | d5/4 e5/4 g5/8 | _/16 | e5/6 d5/2 b4/8 | a4/16 | _/8 d5/4 e5/4 | d5/16 |', pad: '@' + W, sub: '@R...............', koto: '@____2_______3___' } } });

  // 2 落ちる: 大太鼓と、かけ上がる糸。息をのむ三十秒
  S.m_ochi = kara(H, { parts: parts, dr: dr, bpm: 138, order: ['i', 'a', 'b'], loop: 1, g: -6, rt: 2.2, duck: 0.15, sec: {
    i: { ch: 'Em7 Em7', dr: 'Y O', str: '@' + W, pad: '@' + W, sub: '@R...............' },
    a: { ch: 'Em7 C G D Em7 C Am7 D', dr: 'Y O O F O O O F', shami: '@0_2_3_2_4_3_2_3_', koto: '@0123432101234321', hero: 'e5/16 | g5/8 e5/8 | d5/16 | a4/8 d5/8 | e5/16 | g5/8 a5/8 | b5/16 | a5/16 |', pad: '@' + W, sub: '@R.......R.....5.' },
    b: { ch: CB, dr: 'Y O O F O O O F', hero: SB, shami: '@0_2_3_2_4_3_2_3_', koto: '@0123432101234321', str: '@' + W, pad: '@' + W, sub: '@R.......R.....5.' } } });

  // 3 昼のなごり: 三つの音だけの糸と、笛。主題を、はじめて通してうたう
  S.m_tobu1 = kara(H, { parts: parts, dr: dr, bpm: 84, order: ['i', 'a', 'c', 'a'], loop: 1, g: -3, sec: {
    i: { ch: 'G D/F#', dr: 'A -', koto: '@0.2.4.2.3.2.4.5.', pad: '@' + W, sub: '@R...............' },
    a: { ch: CA, dr: 'C', flute: SA, koto: '@0.2.4.2.3.2.4.5.', pad: '@' + W, sub: '@R.........R.....' },
    c: { ch: CC, dr: 'C', mel: SC, koto: '@0.2.4.2.3.2.4.5.', pad: '@' + W, sub: '@R.........R.....', bell: '@______3_______5_' } } });

  // 4 夕やけ: 三味線と弦が加わり、太鼓が歩きだす
  S.m_tobu2 = kara(H, { parts: parts, dr: dr, bpm: 88, order: ['a', 'b2', 'c', 'b2'], loop: 0, g: -4.5, sec: {
    a: { ch: CA, dr: 'K', flute: SA, shami: '@0_2_3_2_1_2_3_2_', koto: '@0.2.4.2.3.2.4.5.', pad: '@' + W, sub: '@R.........R.....' },
    b2: { ch: CB, dr: 'K K K K K K K L', flute: SB, cnt: B2, shami: '@0_2_3_2_1_2_3_2_', pad: '@' + W, str: '@' + W, sub: '@R.........R...5.' },
    c: { ch: CC, dr: 'K', mel: SC, koto: '@0.2.4.2.3.2.4.5.', shami: '@____3_______4___', pad: '@' + W, sub: '@R.........R.....', bell: '@______3_______5_' } } });

  // 5 宵: 声が重なる。灯りの数だけ、音がある
  S.m_tobu3 = kara(H, { parts: parts, dr: dr, bpm: 92, order: ['b3', 'a', 'b3', 'c'], loop: 0, g: -5.5, sec: {
    a: { ch: CA, dr: 'L', hero: SA, flute: '_/16 | _/8 d5/4 a5/4 | b5/16 | _/16 | _/8 g5/8 | d6/16 | _/16 | _/8 a5/8 |', shami: '@0_2_3_2_1_2_3_2_', koto: '@0123210101232101', cho: '@' + W, pad: '@' + W, sub: '@R.....R...R.....' },
    b3: { ch: CB, dr: 'L', flute: SB, hero: SB, cnt: B2, shami: '@0_2_3_2_1_2_3_2_', koto: '@0123210101232101', cho: '@' + W, pad: '@' + W, sub: '@R.....R...R...5.', bell: '@____4_______5___' },
    c: { ch: CC, dr: 'K', mel: SC, koto: '@0.2.4.2.3.2.4.5.', shami: '@____3_______4___', cho: '@' + W, pad: '@' + W, sub: '@R.........R.....', bell: '@______3_______5_' } } });

  // 6 降りた所: 虫の声のそばで、鍵盤だけ
  S.m_tsuku = kara(H, { parts: parts, dr: dr, bpm: 60, order: ['a'], loop: 0, g: -4, rt: 3.4, sec: {
    a: { ch: 'CM7 G/B Am7 G CM7 G/B Am7 D7sus4', pno: '@0...2...3...2...', mel: '_/16 | _/8 d5/4 e5/4 | g5/12 e5/4 | d5/16 | _/16 | _/8 d5/4 b4/4 | a4/12 b4/4 | d5/16 |', pad: '@' + W } } });

  // 7 見送り: 一つの音から、島ぜんぶへ。くり返さず、灯りが残ったまま、終わる
  S.m_miokuri = kara(H, { parts: parts, dr: dr, bpm: 72, order: ['a', 'b3', 'z'], loop: -1, g: -4, rt: 3.6, sec: {
    a: { ch: 'CM7 D Bm7 Em7', dr: '- - - F', pno: '@0.1.2.3.4.3.2.1.', mel: 'd5/4 e5/12 | _/8 d5/4 e5/4 | g5/16 | _/16 |', pad: '@' + W, str: '@________________________________' + W + W },
    b3: { ch: CB, dr: 'Y L L L L L Y L', flute: SB, hero: SB, cnt: B2, koto: '@0123210101232101', shami: '@0_2_3_2_1_2_3_2_', cho: '@' + W, pad: '@' + W, str: '@' + W, sub: '@R.....R...R.....', bell: '@____4_______5___' },
    z: { ch: 'C G/B Am7 G', dr: 'A - - A', mel: 'd5/4 e5/12 | d5/16 | _/8 b4/4 a4/4 | g4/16 |', pno: '@0...2...3...2...', pad: '@' + W, bell: '@____________4___' } } });
})(typeof window !== 'undefined' ? window : globalThis);

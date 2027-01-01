// 楽器と曲。楽譜と音の計算だけ。鳴らすのは snd.js（道具と、弦・太鼓・声などの楽器は「引き潮の宮」の song.js から。鉄琴・コントラバス・金管・鐘・教室の打楽器と、曲は、このステージの書きおろし）
//   考え方：宿直の人は「余裕」＝夜のジャズ（鉄琴、指ではじくコントラバス、チョークと定規の打楽器、はねる 3 連）。巨大騎兵は「帝国」＝大太鼓と低い金管と声。問が進むほど、二つが混ざり、最後は、始業の鐘の四音だけが残る
(function (G) {
  'use strict';
  var T = G.SAITEN = G.SAITEN || {}, PI2 = Math.PI * 2, SR = 32000;
  function hz(m) { return 440 * Math.pow(2, (m - 69) / 12); }

  // ================= 楽譜の書き方 =================
  var NM = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }, VEL = { X: 1, x: .74, o: .46, ',': .28 };
  function mid(s) { var m = /^([A-G])([b#]?)(\d)$/.exec(s); return NM[m[1]] + (m[2] === 'b' ? -1 : m[2] === '#' ? 1 : 0) + 12 * (+m[3] + 1); }
  /** ふし。「音:長さ」、- は休み、| は小節。長さの s は、はねる 8 分（長い 2/3、短い 1/3）：「C5:1s」= 1 + 2/3 拍、「C5:s」= 1/3 拍、「C5:l」= 2/3 拍 */
  function len(x) { if (x === undefined) return 1; if (x === 's') return 1 / 3; if (x === 'l') return 2 / 3; var m = /^(\d)s$/.exec(x); return m ? +m[1] + 2 / 3 : +x; }
  function L(s) { return s.split('|').map(function (b) { var t = 0, o = []; b.trim().split(/\s+/).forEach(function (q) { var a = q.split(':'), d = len(a[1]); if (a[0] !== '-') o.push([t, mid(a[0]), d]); t += d; }); if (Math.abs(t - 4) > .01) throw new Error('小節の長さ ' + t + '：' + b); return o; }); }
  /** 太鼓：1 小節を、字の数で割った升に。X x o ,（強い順） */
  function dr(p, l, s, m, v) { for (var i = 0; i < s.length; i++) { var c = VEL[s[i]]; if (c) p(l, i / (s.length / 4), m || 60, c * (v || 1), 1); } }
  /** ふしを弾く。st = 何倍にのばすか。n は、のばしたあとの小節 */
  function me(p, l, M, n, st, o, v, leg) { var b = Math.floor(n / st) % M.length, h = n % st; M[b].forEach(function (q) { var t = q[0] * st - h * 4; if (t < -.001 || t >= 3.999) return; p(l, t, q[1] + (o || 0), v, q[2] * st * (leg || .96)); }); }
  function cd(K, n, st, b) { var c = K[Math.floor(n / st) % K.length]; return c.length > 1 && (st > 1 ? n % st >= st / 2 : b >= 2) ? c[1] : c[0]; }
  /** のばす和音 */
  function pd(p, l, K, n, st, js, o, v, le) { var c = K[Math.floor(n / st) % K.length]; if (st > 1) { if (c.length > 1 ? n % (st / 2) : n % st) return; js.forEach(function (j) { p(l, 0, cd(K, n, st, 0)[j] + o, v, (c.length > 1 ? st / 2 : st) * 4 * (le || 1.02)); }); return; } c.forEach(function (x, i) { js.forEach(function (j) { p(l, i * 2, x[j] + o, v, (c.length > 1 ? 2 : 4) * (le || 1.02)); }); }); }
  /** 分けて弾く和音。s = 升ごとの番号（- は休み、a〜d は 1 オクターブ上） */
  function ar(p, l, K, n, st, s, o, v, le) { for (var i = 0; i < s.length; i++) { var ch = s[i], b = i * 4 / s.length; if (ch === '-') continue; var up = 'abcd'.indexOf(ch), c = cd(K, n, st, b); p(l, b, c[up >= 0 ? up + 1 : +ch] + (ch === '0' ? 12 : 0) + (up >= 0 ? 12 : 0) + (o || 0), v * (i % (s.length / 4) === 0 ? 1 : .74), le || .5); } }
  /** 和音を、いっせいに短く（鉄琴・弦の合いの手）。s = 升の強さ */
  function ha(p, l, K, n, st, s, js, o, v, le) { for (var i = 0; i < s.length; i++) { var c = VEL[s[i]], b = i * 4 / s.length; if (c) js.forEach(function (j) { p(l, b, cd(K, n, st, b)[j] + (o || 0), v * c, le || .4); }); } }
  function fold(m) { while (m < 31) m += 12; while (m > 43) m -= 12; return m; }
  /** 低い音を、升で */
  function ba(p, l, K, n, st, s, v, o) { for (var i = 0; i < s.length; i++) { var c = VEL[s[i]], b = i * 4 / s.length, r = fold(cd(K, n, st, b)[0]) + (o || 0); if (s[i] === '5') p(l, b, r + 7, v * .7, .7); else if (s[i] === '8') p(l, b, r + 12, v * .7, .5); else if (c) p(l, b, r, v * c, 1.2); } }
  /** 歩くコントラバス：根 → 和音の音 → 五度 → つぎの根へ半音でよる。ときどき、はねる音をはさむ */
  function aruku(p, l, K, n, st, v) {
    var c = cd(K, n, st, 0), d = cd(K, n, st, 2), e = cd(K, n + 1, st, 0), r = fold(c[0]), q = fold(d[0]), z = fold(e[0]), t = 12, j; for (j = 1; j < 5; j++) { var x = ((c[j] - r) % 12 + 12) % 12; if (x > 1 && x < 6) t = x; } if (t === 12) t = 5; var s = c === d ? (n % 2 ? [r + 12, r + 7, r + t, 0] : [r, r + t, r + 7, 0]) : [r, r + 7, q, 0]; s[3] = z + (s[2] > z ? 1 : -1); if (s[0] > 45) s[0] -= 12;
    s.forEach(function (m, i) { p(l, i, m, v * (i % 2 ? .82 : 1), .92); }); if (n % 4 === 1) p(l, 2 + 2 / 3, s[2], v * .42, .3); if (n % 4 === 3) { p(l, 1 + 2 / 3, s[1], v * .42, .3); p(l, 3 + 2 / 3, s[3], v * .5, .3); }
  }

  // ================= 曲 =================
  //   ふしは一つ。頭の四音（ファ♯・レ・ミ・ラ）は、学校の始業の鐘と同じ音の並び。ロ短調で始まり、帝国の和音（ハ長調＝半音上）がさしこみ、夜明けにニ長調＝鐘の音そのものへほどける
  var MA = L('F#5:1s D5:s E5 A4 | B4:2 D5 E5 | F#5:1s D5:s E5 B5 | A5:3 - | G5:1s F#5:s E5 D5 | E5:1s D5:s B4:2 | A4 E5 F#5 D5 | E5:3 -');
  var MB = L('B5:2 A5 F#5 | E5:1s F#5:s A5:2 | F#5 A5 B5 D6 | C#6:3 B5 | B5:1s A5:s G5 F#5 | A5:1s G5:s F#5 E5 | A4 E5 F#5 A5 | B5:3 -');
  var KANE = L('F#5 D5 E5 A4:1 | - A4 E5 F#5 | D5:4 | -:4');
  var Bm = [35, 59, 62, 66, 69], Gj = [31, 59, 62, 66, 67], D = [38, 57, 62, 66, 69], A = [33, 57, 61, 64, 69], Em = [40, 59, 62, 64, 67], C = [36, 55, 60, 64, 71], Fs = [42, 59, 61, 64, 66], F7 = [42, 58, 61, 64, 66], Fm = [42, 57, 61, 64, 69], As = [33, 57, 62, 64, 71], GB = [35, 59, 62, 67, 69], Cp = [36, 60, 64, 67, 72];
  var CA = [[Bm], [Gj], [D], [A], [Gj], [C], [Bm], [Fs, F7]], CB = [[Gj], [A], [Bm], [Fm], [Gj], [D], [Em, As], [Bm]], V1 = [[Bm], [Bm], [Gj], [F7]], TEI = [[Bm], [Cp]];
  // 教室の打楽器：チョーク（コツ）＝ライドシンバル、定規（ぴしゃり）＝スネア、黒板をこする（シャッ）＝ブラシ、机（どん）＝バスドラム
  var RIDE = 'X--x-,X--x-,', BRUSH = 'x--,--x--,--', RUL = '---x-----x--';
  var TR = {
    // ---- 題：眠った巨人の前で、教室の時計だけが鳴る ----
    dai: { bpm: 58, n: 16, from: 0, g: 1.9, lay: { low: [.55, 0, .2], vib: [.95, .12, .85], str: [.36, 0, .6], choir: [.34, 0, .7], chk: [.30, -.3, .5], pz: [.5, -.1, .3], bell: [.26, 0, .8] }, f: function (n, p) {
      var i = n % 16, h = i >> 3; if (n % 4 === 0) p('low', 0, 35, .8, 17); dr(p, 'chk', 'x-,-', 60, n % 2 ? .8 : 1); if (i % 8 === 0) p('bell', 0, 47, .7, 8);
      if (!h) { var k = [[0, 78], [2, 74], [4, 76], [6, 69], [8, 69], [10, 76], [12, 78], [14, 74]]; k.forEach(function (q) { if (q[0] >= i * 4 && q[0] < i * 4 + 4) p('vib', q[0] - i * 4, q[1], .85, 4); }); if (i === 4 || i === 6) p('vib', 2, i === 4 ? 66 : 64, .4, 6); } else me(p, 'vib', MA, i - 8, 1, 0, .72, 2);
      if (i >= 4) pd(p, 'str', CA, i, 1, [1, 3], 0, .5); if (h) { pd(p, 'choir', CA, i, 1, [2, 4], 0, .55); p('pz', 0, fold(cd(CA, i, 1, 0)[0]), .8, 2); if (i % 2) p('pz', 2 + 2 / 3, fold(cd(CA, i, 1, 3)[0]) + 7, .5, 1); }
    } },
    // ---- 宿直：始まりの場面（73 秒）に合わせた、ひと続きの曲。1 小節 3.33 秒。鐘の四音の、はじめの三つで町が眠り、四つめ（ラ）は、最後の窓が消える音（snd.js の s_mado）
    //   0 町が眠る　1 灯のない船　3 彼のひとり言　6 海の底の影　8 巨人が立つ　10 船が帰る　12 しらべる　15 波　16 宿直の人の足どり ----
    shigyo: { bpm: 72, n: 24, from: 16, g: 1.6, lay: { low: [.75, 0, .3], odai: [.85, 0, .4], dora: [.5, 0, .5], hrn: [.52, .1, .5], str: [.34, 0, .6], spic: [.34, -.2, .3], chk: [.34, -.3, .5], pz: [.80, -.1, .2], vib: [.70, .2, .8], rul: [.30, .2, .3], choir: [.44, 0, .7] }, f: function (n, p) {
      if (n === 0) { p('vib', 0, 78, .62, 4); p('vib', 1.5, 74, .58, 4); p('vib', 3, 76, .58, 4); return; }
      if (n < 3) { if (n === 1) { p('low', 1.5, 35, .8, 6); p('hrn', 2, 35, .34, 1.9); } else { p('hrn', 0, 36, .42, 3.6); p('hrn', 0, 43, .32, 3.6); } dr(p, 'odai', n === 1 ? '------o-----' : 'x-----o-----', 60, .7); return; }
      if (n < 6) { aruku(p, 'pz', V1, n + 1, 1, .58); dr(p, 'chk', 'o--o--o--o--', 60, .8); if (n === 3) p('low', 0, 35, .6, 11); if (n === 4) { p('vib', 2, 78, .42, 1); p('vib', 2 + 2 / 3, 74, .36, 1); p('vib', 3 + 1 / 3, 76, .42, 3); } if (n === 5) p('vib', 2, 69, .4, 3); return; }
      if (n < 8) { var u = n - 6; if (!u) { p('low', 0, 35, 1, 8); p('choir', 0, 59, .46, 7.6); } else { p('choir', 0, 60, .6, 3.8); p('hrn', 0, 36, .6, 3.8); p('hrn', 2, 43, .7, 1.9); } ar(p, 'spic', TEI, u, 1, '1-11-11-11-1', -12, .42 + .3 * u, .3); dr(p, 'odai', u ? 'x--x--x-xxxX' : 'x-----x-----', 60, .9); return; }
      if (n < 10) { var v = n - 8; if (!v) p('dora', 0, 60, .9, 6); p('low', 0, 35 + v, 1, 3.9); (v ? [36, 43, 48] : [35, 42, 47]).forEach(function (m, j) { p('hrn', 0, m, 1 - .12 * j, 3.8); }); (v ? [60, 64, 67] : [59, 62, 66]).forEach(function (m) { p('choir', 0, m, .9, 3.9); p('str', 0, m, .8, 3.9); }); ar(p, 'spic', TEI, v, 1, '1-31-31-31-3', -12, .9, .3); dr(p, 'odai', 'X--x-xX--x-x', 60, 1.05); return; }
      if (n < 12) { p('low', 0, 35, .8, 3.9); dr(p, 'odai', n === 10 ? 'X-----X-----' : 'x-----o-----', 60, .9); p('hrn', 0, n === 10 ? 35 : 36, n === 10 ? .6 : .36, 3.6); if (n === 11) dr(p, 'chk', '------o--o--', 60, .7); return; }
      if (n < 15) { var w = n - 12; if (!w) p('low', 0, 35, .7, 11.5); ar(p, 'spic', TEI, w >> 1, 1, '1-----1-----', -12, .5, .3); dr(p, 'chk', 'o--o--o--o--', 60, .8); if (w === 1) p('vib', 2.5, 66, .34, 3); if (w === 2) { p('hrn', 1, 35, .5, 1.4); p('hrn', 2.5, 36, .6, 1.4); dr(p, 'odai', '---x---x----', 60, .9); } return; }
      if (n === 15) { dr(p, 'odai', 'X-----------', 60, 1); p('choir', 0, 60, .5, 1.6); return; }
      var i = n - 16; aruku(p, 'pz', V1, i, 1, .66); dr(p, 'chk', i > 2 ? 'o-,o-,o-,o-,' : 'o--o--o--o--', 60, .8); dr(p, 'rul', RUL, 60, .5); if (i % 4 === 3) { p('vib', 2, 78, .5, 1); p('vib', 2 + 2 / 3, 74, .4, 1); p('vib', 3 + 1 / 3, 76, .5, 2); } if (i === 3) p('choir', 0, 59, .42, 11); if (i === 5) { p('str', 0, 59, .5, 4); p('str', 0, 66, .5, 4); }
    } },
    // ---- 問一：余裕の足どり。巨人が動くと、太鼓と金管がのしかかる ----
    toi1: { bpm: 118, n: 44, from: 4, g: 1.02, lay: { pz: [.98, -.08, .1, 32], chk: [.42, -.32, .15, 32], chs: [.30, .3, .2, 32], rul: [.42, .16, .25, 32], dsk: [.62, 0, .05, 32], vib: [.82, .22, .45], vib2: [.44, .28, .45], str: [.46, 0, .5], choir: [.42, 0, .6, 1], hrn: [.40, .05, .45], hrn2: [.62, 0, .4, 2], odai: [.95, 0, .3, 2], taiko: [.5, -.25, .3, 2], spic: [.52, -.2, .25, 2], koto: [.62, -.35, .5, 16], str2: [.46, .1, .5, 16], low: [.5, 0, .2, 16] }, f: function (n, p) {
      if (n < 4) { aruku(p, 'pz', V1, n, 1, .95); dr(p, 'chk', RIDE, 60, n ? .9 : .5); if (n > 1) { dr(p, 'rul', RUL); dr(p, 'dsk', 'x-----x-----'); } if (n === 3) { p('vib', 2, 69, .6, .6); p('vib', 2 + 2 / 3, 73, .6, .6); p('vib', 3 + 1 / 3, 76, .7, .6); } return; }
      var k = n - 4, S = k >> 3, i = k % 8, K = S === 2 ? CB : CA, last = i === 7; aruku(p, 'pz', K, i, 1, .92); dr(p, 'chk', RIDE, 60, .95); dr(p, 'chs', BRUSH, 60, .8); dr(p, 'rul', last ? '---x-----x-X' : RUL, 60, .9); dr(p, 'dsk', last ? 'x----ox--x--' : 'x-----x----o', 60, .85);
      // 巨人：低い金管と大太鼓。はねる 3 連のまま、のしかかる
      dr(p, 'odai', last ? 'X--X--X-XX-X' : 'X----xX--x--', 60, 1); if (i % 2) dr(p, 'taiko', '-----x---x-x', 62, .8); ar(p, 'spic', K, i, 1, '1-11-11-11-3', 0, .62, .3); p('hrn2', 0, fold(cd(K, i, 1, 0)[0]), .9, 1.5); p('hrn2', 1 + 2 / 3, fold(cd(K, i, 1, 0)[0]) + 1, .8, .3); p('hrn2', 2, fold(cd(K, i, 1, 0)[0]), .9, 1.6);
      // 登る：琴のしずくと、高い弦の一本
      ar(p, 'koto', K, i, 1, i % 2 ? '1-34-ab-a4-3' : '1-34-a4-34-a', 0, .55, 1.4); if (i % 2 === 0) p('str2', 0, cd(K, i, 1, 0)[4] + 12, .5, 7.6); if (i % 4 === 0) p('low', 0, 35, .7, 15);
      if (S === 0) { me(p, 'vib', MA, i, 1, 0, .95, 1.6); if (i % 2) ha(p, 'vib2', K, i, 1, '---------o-x', [2, 3], 0, .6, .5); } if (S === 1) { me(p, 'vib', MA, i, 1, 0, .85, 1.6); me(p, 'str', MA, i, 1, 0, .72); pd(p, 'hrn', K, i, 1, [1], -12, .6); }
      if (S === 2) { me(p, 'str', MB, i, 1, 0, .85); me(p, 'vib', MB, i, 1, 0, .7, 1.6); pd(p, 'hrn', K, i, 1, [1, 2], -12, .55); } if (S >= 3) { ha(p, 'vib2', K, i, 1, S === 3 ? 'x----x------' : 'x----x---x--', [1, 2, 3, 4], 0, .52, .6); if (i % 4 === 2) { p('vib', 0, 78, .7, 1); p('vib', 1, 74, .6, 1); p('vib', 2, 76, .7, 1); p('vib', 3, 69, .7, 3); } if (S === 4 && i >= 4) me(p, 'vib', MA, i, 1, 0, .8, 1.6); }
      pd(p, 'choir', K, i, 1, [2, 3], 0, .8);
    } },
    // ---- 問二：機関室。まっすぐな 16 分の機械。蒸気とはずみ車 ----
    kikan: { bpm: 130, n: 36, from: 4, g: .98, tr: 5, lay: { dsk: [.80, 0, .15], kan: [.30, .4, .35], kan2: [.22, -.45, .35], chk: [.30, -.2, .15], rul: [.38, .15, .3], bass: [.86, 0, .05], spic: [.58, -.2, .3], spic2: [.36, .3, .3], hrn: [.60, .1, .45], vib: [.72, .2, .5], str: [.46, 0, .5], choir: [.44, 0, .6, 1], odai: [.85, 0, .3, 2], taiko: [.5, -.25, .3, 2], pz: [.7, -.1, .15], low: [.5, 0, .2] }, f: function (n, p) {
      var K4 = [[Bm], [Bm], [C], [F7]], q = n % 4; dr(p, 'dsk', 'X---X---X---X---', 60, .9); dr(p, 'kan', 'x--x--x-x--x--x-', 60, .9); dr(p, 'kan2', q === 3 ? '--o---o---o-ooxx' : '--o---o---o---o-', 67, .9); dr(p, 'chk', 'xo,oxo,oxo,oxo,o', 60, .9); if (n % 4 === 0) p('low', 0, 35, .7, 16);
      if (n < 4) { ba(p, 'bass', K4, q, 1, 'X-x-8-x-X-x-8-x-', .8); return; } var k = n - 4, S = k >> 3, i = k % 8, K = S === 0 || S === 3 ? K4 : S === 1 ? CA : CB; dr(p, 'rul', i === 7 ? '----X-------X-xX' : '----X-------X---', 60, .95); dr(p, 'odai', i === 7 ? 'X--X--X-X-X-XXXX' : 'X--X--X-----X---', 60, 1); if (i % 2) dr(p, 'taiko', '--------x-x-x-xx', 62, .8);
      ba(p, 'bass', K, i, 1, 'X-x-8-xX-xx-8-5-', .9); ar(p, 'spic', K, i, 1, '1-31-31-1-31-313', 0, .62, .35); ar(p, 'spic2', K, i, 1, '4-34-34-4-34-343', 12, .56, .3);
      if (S === 0) { ha(p, 'hrn', K, i, 1, 'X-----x---------', [1, 3], -12, .7, .5); if (i % 4 === 2) p('hrn', 2, 48, .8, 1.8); } if (S === 1) { me(p, 'vib', MA, i, 1, 0, .85, 1.4); if (i > 3) me(p, 'str', MA, i, 1, 0, .6); } if (S === 2) { me(p, 'str', MB, i, 1, 0, .85); me(p, 'vib', MB, i, 1, 12, .5, 1.4); pd(p, 'hrn', K, i, 1, [1, 2], -12, .55); } if (S === 3) { me(p, 'hrn', MA, i, 1, -24, .9); ha(p, 'vib', K, i, 1, '--x--x----x--x--', [2, 3, 4], 0, .5, .4); }
      pd(p, 'choir', K, i, 1, [2, 3], 0, .8);
    } },
    // ---- 問三：島を見おろす背中。いちばん広い空 ----
    toi3: { bpm: 104, n: 36, from: 4, g: 1.12, lay: { str: [.62, 0, .55], str2: [.42, .25, .6], hrn: [.52, -.1, .5], vib: [.62, .22, .5], koto: [.50, -.35, .5], pz: [.86, -.08, .12], chk: [.36, -.32, .2], chs: [.26, .3, .2], rul: [.30, .16, .3], dsk: [.52, 0, .05], choir: [.44, 0, .65], choir2: [.40, 0, .65, 1], odai: [.90, 0, .3, 2], taiko: [.45, -.25, .3, 2], hrn2: [.60, 0, .4, 2], low: [.42, 0, .2] }, f: function (n, p) {
      if (n < 4) { if (!n) p('low', 0, 35, .8, 16); pd(p, 'str', [[Gj], [A], [Bm], [Bm]], n, 1, [2, 4], 12, .5); ar(p, 'koto', [[Gj], [A], [Bm], [Bm]], n, 1, '1-34-a4-34-a', 0, .5, 1.6); if (n > 1) dr(p, 'chk', RIDE, 60, .6); return; }
      var k = n - 4, S = k >> 3, i = k % 8, K = S % 2 ? CA : CB, M = S % 2 ? MA : MB, last = i === 7; aruku(p, 'pz', K, i, 1, .85); dr(p, 'chk', RIDE, 60, .85); dr(p, 'chs', BRUSH, 60, .8); dr(p, 'rul', RUL, 60, .7); dr(p, 'dsk', 'x-----x-----', 60, .8); ar(p, 'koto', K, i, 1, i % 2 ? '1-34-ab-a4-3' : '1-34-a4-34-a', 0, .5, 1.4); if (i % 4 === 0) p('low', 0, 35, .6, 15);
      dr(p, 'odai', last ? 'X--X--X-XX-X' : 'X----xX-----', 60, .95); if (last) dr(p, 'taiko', '------x-xx-x', 62, .8); p('hrn2', 0, fold(cd(K, i, 1, 0)[0]), .85, 1.6); p('hrn2', 2, fold(cd(K, i, 1, 2)[0]), .85, 1.6);
      if (S === 0 || S === 2) { me(p, 'str', M, i, 1, 0, .9); if (S) { me(p, 'str2', M, i, 1, 12, .55); pd(p, 'choir', K, i, 1, [2, 3], 0, .6); } pd(p, 'hrn', K, i, 1, [1, 3], -12, .5); } if (S === 1) { me(p, 'vib', M, i, 1, 0, .9, 1.6); pd(p, 'str', K, i, 1, [2, 4], 0, .42); me(p, 'hrn', M, i, 1, -12, .4); } if (S === 3) { me(p, 'hrn', M, i, 1, -12, .85); me(p, 'str', M, i, 1, 0, .7); pd(p, 'choir', K, i, 1, [2, 3], 0, .6); if (i % 2) ha(p, 'vib', K, i, 1, '---------x-x', [2, 3, 4], 0, .5, .5); }
      pd(p, 'choir2', K, i, 1, [1, 2, 4], 0, .8);
    } },
    // ---- 問四：槍。巨人の出す問題 ----
    toi4: { bpm: 146, n: 36, from: 4, g: .84, lay: { odai: [.98, 0, .3], taiko: [.55, -.25, .3], shime: [.26, .28, .15], dsk: [.6, 0, .05], rul: [.46, .16, .25], chk: [.32, -.32, .15], bass: [.84, 0, .05], pz: [.62, -.08, .1], spic: [.60, -.2, .3], spic2: [.36, .3, .3], hrn: [.68, .05, .45], str: [.54, 0, .5], vib: [.66, .22, .45], choir: [.46, 0, .6, 1], dora: [.35, 0, .5], koto: [.55, -.35, .5, 16], low: [.5, 0, .2] }, f: function (n, p) {
      var k = n < 4 ? n : n - 4, S = n < 4 ? -1 : k >> 3, i = k % 8, K = S === 1 ? CB : S === 2 || S < 0 ? [[Bm], [Bm], [C], [C], [Bm], [Bm], [Em], [Fs, F7]] : CA, last = i === 7 || n === 3; if (n === 0 || i === 0 && S >= 0) p('dora', 0, 60, .5, 5); if (k % 4 === 0) p('low', 0, 35, .6, 16);
      dr(p, 'odai', last ? 'X--X-XX-XX-X' : i % 2 ? 'X----xX--x-x' : 'X----xX-----', 60, 1); dr(p, 'taiko', last ? 'x-xx-xx-xxxx' : '-----x---x-x', 62, .8); dr(p, 'shime', 'x-ox-ox-ox-o', 60, .9); if (n > 1) { dr(p, 'rul', last ? '---X-----X-X' : '---X-----X--', 60, 1); dr(p, 'chk', RIDE, 60, 1); } dr(p, 'dsk', 'X--x--X--x--', 60, .8);
      ba(p, 'bass', K, i, 1, 'X-xX-xX-x8-5', .9); ar(p, 'spic', K, i, 1, '1-31-31-31-3', 0, .64, .35); if (n > 1) ar(p, 'spic2', K, i, 1, '4-34-34-34-3', 12, .56, .3);
      // 金管のきめ：ロ、ハ、ロ、ファ♯（帝国の足どり）
      if (S < 0 || S === 0 && i % 4 > 1 || S === 2) { p('hrn', 0, 47, .9, 1.4); p('hrn', 1 + 2 / 3, 48, .85, .9); p('hrn', 2 + 2 / 3, 47, .8, .8); p('hrn', 3 + 1 / 3, 42, .8, .6); p('hrn', 0, 35, .7, 3.6); }
      if (S === 0) me(p, 'vib', MA, i, 1, 0, .9, 1.4); if (S === 1) { me(p, 'str', MB, i, 1, 0, .92); me(p, 'vib', MB, i, 1, 12, .5, 1.4); pd(p, 'hrn', K, i, 1, [1, 3], -12, .55); } if (S === 2) { aruku(p, 'pz', K, i, 1, .9); if (i % 4 === 3) { p('vib', 0, 78, .8, .8); p('vib', 1, 74, .8, .8); p('vib', 2, 76, .8, .8); p('vib', 3, 69, .9, 2); } } if (S === 3) { me(p, 'str', MA, i, 1, 0, .9); me(p, 'hrn', MA, i, 1, -12, .8); }
      ar(p, 'koto', K, i, 1, '1-34-a4-34-a', 0, .5, 1.2); pd(p, 'choir', K, i, 1, [1, 2, 3], 0, .9);
    } },
    // ---- 最終：二つの曲が、一つになる。全音上げて ----
    saigo: { bpm: 152, n: 36, from: 4, g: .80, tr: 2, lay: { odai: [.98, 0, .3], taiko: [.55, -.25, .3], shime: [.28, .28, .15], dsk: [.6, 0, .05], rul: [.48, .16, .25], chk: [.34, -.32, .15], bass: [.86, 0, .05], spic: [.62, -.2, .3], spic2: [.40, .3, .3], hrn: [.70, .05, .45], str: [.62, 0, .5], str2: [.42, .2, .55], vib: [.62, .22, .45], choir: [.50, 0, .6], bell: [.34, 0, .6], dora: [.4, 0, .5], low: [.5, 0, .2] }, f: function (n, p) {
      if (n < 4) { if (!n) { p('dora', 0, 60, .8, 5); p('low', 0, 35, .8, 17); } var b = [78, 74, 76, 69][n]; p('bell', 0, b - 31, .9, 6); p('vib', 0, b, 1, 4); p('str', 0, b - 12, .6, 3.8); dr(p, 'odai', n === 3 ? 'X--x--X-XX-X' : 'X-----------', 60, .9); dr(p, 'chk', RIDE, 60, .4 + n * .18); ar(p, 'spic', [[Bm]], 0, 1, '1-11-11-11-1', 0, .35 + n * .1, .3); return; }
      var k = n - 4, S = k >> 3, i = k % 8, K = S % 2 ? CB : CA, M = S % 2 ? MB : MA, last = i === 7; if (i === 0) { p('dora', 0, 60, .55, 5); p('bell', 0, 47, .7, 6); } if (i % 4 === 0) p('low', 0, 35, .6, 15);
      ba(p, 'bass', K, i, 1, 'X-xX-xX-x8-5', .92); ar(p, 'spic', K, i, 1, '1-31-31-31-3', 0, .66, .35); ar(p, 'spic2', K, i, 1, '4a34a34a34a3', 12, .5, .25); dr(p, 'odai', last ? 'X-XX-XX-XXXX' : 'X--x-xX--x-x', 60, 1); dr(p, 'taiko', last ? 'xxxxxxXXXXXX' : '-----x---x-x', 62, .8); dr(p, 'shime', 'x-ox-ox-ox-o', 60, .9); dr(p, 'rul', last ? '---X-----XXX' : '---X-----X--', 60, 1); dr(p, 'chk', RIDE, 60, 1); dr(p, 'dsk', 'X--x--X--x--', 60, .8);
      me(p, 'str', M, i, 1, 0, .95); if (S > 1) me(p, 'str2', M, i, 1, 12, .62); me(p, 'hrn', M, i, 1, -12, S % 2 ? .7 : .85); if (S % 2) me(p, 'vib', M, i, 1, 12, .55, 1.4); else ha(p, 'vib', K, i, 1, 'x----x---x--', [2, 3, 4], 0, .5, .5); pd(p, 'choir', K, i, 1, S > 1 ? [1, 2, 3] : [2, 3], 0, .85);
    } },
    // ---- 夜明け：終わりの場面（72 秒）に合わせる。1 小節 4.29 秒。大波が来て（1〜3。15 秒で、巨人の背にくだける）、しずまり（4・5）、ふしが、鐘の四音へもどっていく（8〜）。12 から、朝 ----
    kohyo: { bpm: 56, n: 28, from: 12, g: 2.7, lay: { low: [.36, 0, .25], odai: [.34, 0, .4], hrn: [.20, .05, .5], spic: [.16, -.2, .4], vib: [.86, .1, .85], str: [.44, 0, .65], choir: [.36, 0, .75], koto: [.46, -.2, .7], pz: [.5, -.1, .3] }, f: function (n, p) {
      if (n < 4) { if (!n) { p('low', 0, 35, .6, 12); p('vib', 1.5, 66, .34, 4); return; } var s = n === 3 ? 2 : 4; ar(p, 'spic', TEI, n - 1, 1, n === 3 ? '1-11-1------' : '1-11-11-11-1', -12, .34 + .2 * n, .3); p('hrn', 0, [0, 35, 36, 37][n], .3 + .2 * n, s * .95); if (n > 1) { p('hrn', 0, [0, 0, 43, 44][n], .2 + .18 * n, s * .95); p('choir', 0, [0, 0, 59, 60][n], .2 + .16 * n, s * .95); } dr(p, 'odai', ['', 'x-----o-----', 'x--o--x--o--', 'X-xxXX------'][n], 60, .9); if (n === 3) p('low', 0, 36, .8, 2); return; }
      if (n < 6) { (n === 4 ? [[3, 81, .34]] : [[1, 78, .36], [2.5, 74, .34]]).forEach(function (q) { p('vib', q[0], q[1], q[2], 4); }); if (n === 5) { p('str', 0, 54, .24, 4.1); p('str', 0, 62, .24, 4.1); } return; }
      if (n < 12) { var K = [[D], [A], [Gj], [D], [Gj], [A], [D], [D]]; if (n === 6 || n === 10) p('low', 0, 38, .5, 15); pd(p, 'str', K, n - 4, 1, [1, 3], 0, .4); if (n < 8) me(p, 'vib', MA, n - 6, 1, 0, .6, 2); else me(p, 'vib', KANE, n - 8, 1, 0, .7, 2.4); if (n > 7) pd(p, 'choir', K, n - 4, 1, [2, 4], 0, .4); return; }
      var i = (n - 12) % 16, Q = [[D], [GB], [D], [As], [Gj], [D], [Em, As], [D]], h = i >> 3; if (i % 8 === 0) p('low', 0, 38, .5, 30); pd(p, 'str', Q, i % 8, 1, [1, 3], 0, .42); pd(p, 'choir', Q, i % 8, 1, [2, 4], 0, .42); ar(p, 'koto', Q, i % 8, 1, i % 2 ? '1--3--4--3--' : '1--3--4--a--', 0, .4, 3); p('pz', 0, fold(cd(Q, i % 8, 1, 0)[0]), .6, 2);
      if (!h) me(p, 'vib', [[[0, 78, 1], [1, 74, 1], [2, 76, 1], [3, 69, 1]], [], [[0, 69, 1], [1, 76, 1], [2, 78, 1], [3, 74, 1]], [], [[0, 71, 1], [1, 74, 1], [2, 79, 2]], [[0, 78, 2], [2, 74, 2]], [[0, 76, 1], [1, 74, 1], [2, 71, 1], [3, 73, 1]], [[0, 74, 4]]], i % 8, 1, 0, .66, 2.4); else if (i % 4 === 0) [81, 78, 74].forEach(function (m, j) { p('vib', j * 2 / 3, m, .36, 3); });
    } },
    // ---- 納品（負け）：しまらない足どり ----
    rakudai: { bpm: 100, n: 8, from: 4, g: 1.5, lay: { pz: [.9, -.1, .15], chk: [.4, -.3, .3], rul: [.5, .2, .3], vib: [.6, .2, .5], hrn: [.55, .1, .4], dsk: [.6, 0, .1] }, f: function (n, p) {
      if (n === 0) { [[0, 54, 1.2], [1.667, 53, .3], [2, 52, 1.2], [3.667, 51, .3]].forEach(function (q) { p('hrn', q[0], q[1] - 12, .9, q[2]); p('pz', q[0], q[1] - 12, .9, 1); }); return; } if (n === 1) { p('hrn', 0, 38, .9, 2.4); p('pz', 0, 38, 1, 2); dr(p, 'rul', '-------X--X-', 60, .9); return; } if (n < 4) { dr(p, 'chk', 'x-----x-----', 60, .8); return; }
      dr(p, 'chk', 'x--o--x--o--', 60, .7); var r = [35, 35, 31, 42][n % 4]; p('pz', 0, r, .7, 1); p('pz', 1 + 2 / 3, r + (n % 2 ? 7 : 12), .5, .5); p('pz', 3, r + 7, .5, 1); if (n % 2) p('rul', 3, 60, .4, 1); if (n === 5) { p('vib', 2, 74, .4, 1); p('vib', 2 + 2 / 3, 73, .4, 2); }
    } }
  };

  // ================= 楽器：もとの音を計算する。roots = もとの高さ（近いのを使う）、sus = のばせる音 =================
  function noise(n, s) { var a = new Float32Array(n), i; for (i = 0; i < n; i++) { s = (s * 16807) % 2147483647; a[i] = s / 1073741823.5 - 1; } return a; }
  function make(sec, f) { var n = Math.round(SR * sec), a = new Float32Array(n), i; for (i = 0; i < n; i++) a[i] = f(i / SR, i); return a; }
  function fade(a, at, rl) { var n = a.length, u = Math.round(at * SR), v = Math.round(rl * SR), i; for (i = 0; i < u; i++) a[i] *= i / u; for (i = 0; i < v && i < n; i++) a[n - 1 - i] *= i / v; return a; }
  function norm(a) { var m = 0, i; for (i = 0; i < a.length; i++) m = Math.max(m, Math.abs(a[i])); for (i = 0; i < a.length; i++) a[i] /= m || 1; return a; }
  // 弦をはじいた音（行ったり来たりする波を、少しずつ丸くしていく）
  function string(f, sec, bright, pos, keep, bz) {
    var n = Math.round(SR * sec), o = new Float32Array(n), P = SR / f - .5, N = Math.floor(P), fr = P - N, Ln = N + 1, d = noise(Ln, 911), i, q = 0, w = 0, y = 0; for (i = 0; i < Ln; i++) { q += (d[i] - q) * bright; d[i] = q; }
    var e = d.slice(), k = Math.max(1, Math.round(Ln * pos)), m = 0; for (i = 0; i < Ln; i++) { d[i] = e[i] - e[(i + Ln - k) % Ln] * .9; m += d[i]; } m /= Ln; for (i = 0; i < Ln; i++) d[i] -= m;
    for (i = 0; i < n; i++) { var a = d[w], b = d[(w + 1) % Ln], v = a * (1 - fr) + b * fr; if (bz && v > bz) v = bz + (v - bz) * .35; o[i] = v; d[w] = keep * (.5 * v + .5 * y); y = v; w = (w + 1) % Ln; } return o;
  }
  function tone(f, sec, list) { return make(sec, function (t) { var s = 0, i; for (i = 0; i < list.length; i++) s += list[i][1] * Math.sin(PI2 * f * list[i][0] * t) * Math.exp(-t * list[i][2]); return s; }); }
  function saws(f, sec, det, lp, at, rl) { var n = Math.round(SR * sec), a = new Float32Array(n), i, j, q = 0, w = 0; for (j = 0; j < det.length; j++) { var df = f * Math.pow(2, det[j] / 12) / SR, ph = (j * .37) % 1, vb = .0016 + .0006 * j; for (i = 0; i < n; i++) { ph += df * (1 + vb * Math.sin(PI2 * (4.6 + .35 * j) * i / SR + j)); if (ph > 1) ph -= 1; a[i] += 2 * ph - 1; } } for (i = 0; i < n; i++) { q += (a[i] - q) * lp; w += (q - w) * lp; a[i] = w; } return norm(fade(a, at, rl)); }
  function vow(f, sec, F, det, at, rl) { var H = [], h, i; for (h = 1; h < 14 && f * h < 5000; h++) { var g = .015; for (i = 0; i < F.length; i++) g += F[i][2] * Math.exp(-Math.pow((f * h - F[i][0]) / (F[i][1] * 2), 2)); H.push(g / Math.pow(h, .3)); } var P = det.map(function () { return 0; }), n = noise(Math.round(SR * sec), 33), q = 0; return norm(fade(make(sec, function (t, m) { var s = 0, j, k; for (j = 0; j < det.length; j++) { P[j] += PI2 * f * Math.pow(2, det[j] / 12) * (1 + .0042 * Math.sin(PI2 * (4.5 + .4 * j) * t + j * 2)) / SR; for (k = 0; k < H.length; k++) s += H[k] * Math.sin((k + 1) * P[j] + k * j); } q += (n[m] - q) * .12; return s + q * .06; }), at, rl)); }
  var INS = {
    // 鉄琴：やわらかいばち、羽根のゆれ
    vib: { roots: [62, 74, 86], g: .46, sus: 1, f: function (m) { var f = hz(m), n = noise(900, 41), q = 0; return fade(norm(make(3.6, function (t, i) { var y = .80 * Math.sin(PI2 * f * t) * Math.exp(-t * 1.25) + .15 * Math.sin(PI2 * f * 3.98 * t) * Math.exp(-t * 4.6) + .055 * Math.sin(PI2 * f * 10.1 * t) * Math.exp(-t * 15); if (i < 900) { q += (n[i] - q) * .16; y += q * .5 * Math.exp(-i / 120); } return y * (1 - .20 * (.5 + .5 * Math.sin(PI2 * 4.7 * t - 1.2)) * Math.min(1, t * 4)); })), .0015, .5); } },
    // コントラバスを、指ではじく：木の胴の低い響きと、指が弦をはなれる音
    pz: { roots: [31, 38, 45], g: .74, f: function (m) { var f = hz(m), a = norm(string(f, 1.5, .34, .17, .9962)), n = noise(1600, 43), i, q = 0; for (i = 0; i < a.length; i++) { var t = i / SR, v = a[i] * Math.exp(-t * 2.4) * .8 + .62 * Math.sin(PI2 * f * t + .3) * Math.exp(-t * 3.4) + .26 * Math.sin(PI2 * f * 2 * t) * Math.exp(-t * 5); if (i < 1600) { q += (n[i] - q) * .22; v += q * .55 * Math.exp(-i / 200); } a[i] = Math.tanh(v * 1.35); } return fade(norm(a), .001, .3); } },
    // 低い金管（ホルンとトロンボーンの間）：吹きはじめより、あとから高い響きが出る
    hrn: { roots: [36, 48, 60], g: .46, sus: 1, f: function (m) { var f = hz(m), P = [0, 0, 0], D3 = [-.05, 0, .06], K = Math.min(20, Math.floor(6000 / f)), W = [], k; for (k = 1; k <= K; k++) { var h = f * k; W.push((.25 + Math.exp(-Math.pow((h - 420) / 420, 2)) + .55 * Math.exp(-Math.pow((h - 1250) / 700, 2))) / Math.pow(k, .72)); } return norm(fade(make(6, function (t) { var s = 0, j, b = Math.min(1, t / .16), br = .35 + .65 * b * (1 - .18 * Math.min(1, t)); for (j = 0; j < 3; j++) { P[j] += PI2 * f * Math.pow(2, (D3[j] - .35 * Math.exp(-t * 26)) / 12) * (1 + .0022 * Math.sin(PI2 * (4.4 + j * .3) * t) * Math.min(1, t)) / SR; for (var i = 0; i < W.length; i++) s += W[i] * Math.pow(br, i * .42) * Math.sin((i + 1) * P[j] + i * j); } return Math.tanh(s * .42); }), .035, .3)); } },
    // 学校の鐘（屋上のスピーカーから聞こえる、あの音）
    kane: { roots: [62, 74], g: .5, f: function (m) { var a = tone(hz(m), 4.2, [[.5, .22, 1.1], [1, .85, 1.0], [1.003, .30, .9], [2.0, .42, 1.6], [2.76, .26, 2.4], [3.01, .2, 2.2], [4.1, .14, 3.6], [5.42, .10, 5], [8.2, .05, 9]]), i, q = 0, w = 0; for (i = 0; i < a.length; i++) { q += (a[i] - q) * .55; w += (q - w) * .03; a[i] = Math.tanh((q - w) * 1.3); } return fade(norm(a), .002, 1); } },
    // チョークが黒板に当たる（コツ）、こする（シャッ）、定規のひと打ち（ぴしゃり）、机をたたく（どん）、機関室の管（カン）
    chk: { roots: [60], g: .62, f: function () { var n = noise(3200, 45), q = 0; return norm(fade(make(.10, function (t, i) { var x = n[i] || 0; q += (x - q) * .5; return (x - q) * .55 * Math.exp(-t * 330) + .62 * Math.sin(PI2 * 2280 * t) * Math.exp(-t * 105) + .34 * Math.sin(PI2 * 3650 * t + 1) * Math.exp(-t * 150) + .42 * Math.sin(PI2 * 720 * t) * Math.exp(-t * 85); }), .0003, .02)); } },
    chs: { roots: [60], g: .5, f: function () { var n = noise(9000, 47), lo = 0, bd = 0, ph = 0; return norm(fade(make(.2, function (t, i) { var u = t / .2, g = 2 * Math.sin(Math.PI * (3300 + 1500 * u) / SR), h; lo += g * bd; h = (n[i] || 0) - lo - .7 * bd; bd += g * h; ph += (130 + 70 * u) / SR; return bd * Math.sin(Math.PI * Math.min(1, u * 1.1)) * (.55 + .45 * Math.abs(Math.sin(Math.PI * ph))); }), .004, .06)); } },
    rul: { roots: [60], g: .7, f: function () { var n = noise(8000, 49), q = 0; return norm(fade(make(.24, function (t, i) { var x = n[i] || 0; q += (x - q) * .62; return q * 1.1 * Math.exp(-t * 62) + (x - q) * .5 * Math.exp(-t * 180) + .55 * Math.sin(PI2 * (212 * t + .7 * (1 - Math.exp(-t * 60)))) * Math.exp(-t * 26) + .36 * Math.sin(PI2 * 1130 * t) * Math.exp(-t * 60) + .24 * Math.sin(PI2 * 1870 * t) * Math.exp(-t * 80); }), .0003, .05)); } },
    dsk: { roots: [60], g: .8, f: function () { var n = noise(3000, 51), q = 0; return norm(fade(make(.42, function (t, i) { q += ((n[i] || 0) - q) * .12; return Math.sin(PI2 * (56 * t + 1.9 * (1 - Math.exp(-t * 34)))) * Math.exp(-t * 11) + .3 * Math.sin(PI2 * 172 * t) * Math.exp(-t * 30) + q * 1.3 * Math.exp(-t * 90); }), .0006, .1)); } },
    kan: { roots: [60, 67], g: .4, f: function (m) { var f = m > 63 ? 1.42 : 1; return norm(fade(tone(f, .55, [[612, .55, 13], [1130, .7, 16], [1710, .5, 21], [2680, .4, 30], [4120, .22, 44]]), .0004, .12)); } },
    koto: { roots: [50, 62, 74, 86], g: .88, f: function (m) { var a = string(hz(m), m < 60 ? 3 : m < 80 ? 2.4 : 1.5, .78, .11, m < 60 ? .9982 : .9976), n = noise(600, 5), i; for (i = 0; i < 600; i++) a[i] += n[i] * .26 * Math.exp(-i / 60); return fade(norm(a), .0008, .5); } },
    str: { roots: [50, 60, 70, 80], g: .47, sus: 1, f: function (m) { return saws(hz(m), 7, [-.09, -.04, .02, .06, .11], m < 56 ? .10 : m < 66 ? .15 : m < 76 ? .22 : .30, .10, .5); } },
    spic: { roots: [42, 54, 66], g: .56, f: function (m) { var a = saws(hz(m), .34, [-.06, .02, .08], m < 50 ? .16 : .26, .004, .05), i; for (i = 0; i < a.length; i++) a[i] *= Math.exp(-i / SR * 11); return norm(a); } },
    choir: { roots: [50, 62, 74], g: .4, sus: 1, f: function (m) { return vow(hz(m), 6.4, [[560, 110, 1], [920, 130, .55], [2700, 260, .12]], [-.07, 0, .06], .22, .9); } },
    bell: { roots: [45], g: .6, f: function (m) { return fade(norm(tone(hz(m), 7, [[.5, .55, .35], [1, .8, .55], [1.007, .5, .45], [1.52, .45, .8], [2.02, .38, 1.1], [2.71, .30, 1.6], [3.8, .16, 2.6], [5.1, .10, 4], [7.3, .06, 8]])), .003, 2.5); } },
    bass: { roots: [38], g: .4, f: function (m) { return fade(norm(make(1.8, function (t) { var f = hz(m), w = PI2 * f * t; return Math.tanh((.8 * Math.sin(w) + .66 * Math.sin(2 * w) * Math.exp(-t * 2.4) + .48 * Math.sin(3 * w) * Math.exp(-t * 3.6) + .26 * Math.sin(4 * w) * Math.exp(-t * 6) + .20 * Math.sin(6 * w) * Math.exp(-t * 11)) * 1.3) * Math.exp(-t * 2.4); })), .004, .4); } },
    low: { roots: [38], g: .3, sus: 1, f: function (m) { var f = hz(m), n = noise(Math.round(SR * 18), 5), q = 0, w = 0; return norm(fade(make(17.5, function (t, i) { q += (n[i] - q) * .012; w += (q - w) * .012; return Math.sin(PI2 * f * t) + .55 * Math.sin(PI2 * f * 1.006 * t + 1) + .40 * Math.sin(PI2 * f * 2.01 * t) * (.6 + .4 * Math.sin(PI2 * .31 * t)) + .20 * Math.sin(PI2 * f * 3.02 * t) * (.5 + .5 * Math.sin(PI2 * .23 * t + 2)) + w * 9; }), 1.2, 2)); } },
    odai: { roots: [60], g: .74, f: function () { var n = noise(SR * 2, 77), q = 0, r = 0; return norm(fade(make(1.7, function (t, i) { q += (n[i] - q) * .07; r += (n[i] - r) * .30; return .74 * Math.sin(PI2 * (60 * t + 2.4 * (1 - Math.exp(-t * 19)))) * Math.exp(-t * 4.4) + .66 * Math.sin(PI2 * (118 * t + 1.8 * (1 - Math.exp(-t * 24)))) * Math.exp(-t * 6.4) + .44 * Math.sin(PI2 * (192 * t + .9 * (1 - Math.exp(-t * 30)))) * Math.exp(-t * 9) + .24 * Math.sin(PI2 * 287 * t) * Math.exp(-t * 14) + q * 1.9 * Math.exp(-t * 26) + r * .55 * Math.exp(-t * 85); }), .0008, .5)); } },
    taiko: { roots: [60], g: .86, f: function () { var n = noise(SR, 78), q = 0, r = 0; return norm(fade(make(.8, function (t, i) { q += (n[i] - q) * .14; r += (n[i] - r) * .45; return Math.sin(PI2 * (118 * t + 2.2 * (1 - Math.exp(-t * 26)))) * Math.exp(-t * 8.5) + .45 * Math.sin(PI2 * 214 * t) * Math.exp(-t * 15) + .18 * Math.sin(PI2 * 331 * t) * Math.exp(-t * 24) + q * .9 * Math.exp(-t * 42) + r * .30 * Math.exp(-t * 110); }), .0006, .2)); } },
    shime: { roots: [60], g: .74, f: function () { var n = noise(SR, 79), q = 0; return norm(fade(make(.30, function (t, i) { q += (n[i] - q) * .62; return .8 * Math.sin(PI2 * (392 * t + .8 * (1 - Math.exp(-t * 60)))) * Math.exp(-t * 30) + .5 * Math.sin(PI2 * 641 * t) * Math.exp(-t * 42) + .25 * Math.sin(PI2 * 978 * t) * Math.exp(-t * 60) + (n[i] * .5 + q * .5) * .55 * Math.exp(-t * 95); }), .0004, .06)); } },
    dora: { roots: [60], g: .58, f: function () { var n = noise(SR * 5, 91), q = 0, P = [187, 243, 311, 398, 467, 583, 719, 866, 1040, 1310, 1630, 2050, 2600]; return norm(fade(make(4.6, function (t, i) { var s = 0, k; for (k = 0; k < P.length; k++) s += Math.sin(PI2 * P[k] * t + k * 1.3) * Math.exp(-t * (.7 + k * .16)) * Math.min(1, t / (.01 + k * .02)) * (k < 4 ? .8 : .6); q += (n[i] - q) * .5; return s + q * 1.6 * Math.min(1, t / .06) * Math.exp(-t * 2.6); }), .002, 1.6)); } }
  };
  Object.keys(INS).forEach(function (k) { INS[k].a = {}; });
  var PIT = /^(odai|taiko|shime|dora|chk|chs|rul|dsk|kan)$/;
  function raw(k, r) { var I = INS[k]; if (!I.a[r]) I.a[r] = I.f(r); return I.a[r]; }
  function near(k, m) { var R = INS[k].roots, b = R[0], i; for (i = 1; i < R.length; i++) if (Math.abs(R[i] - m) < Math.abs(b - m)) b = R[i]; return b; }
  var ALL = []; Object.keys(INS).forEach(function (k) { INS[k].roots.forEach(function (r) { ALL.push([k, r]); }); });
  /** 層の大きさ。4 つめの数：1 山場で強まる、2 巨人が動く・機兵がいる間だけ、4 その逆、16 登っている間だけ、32 登る間は 4 割 */
  function lev(Y, heat, tat, nob) { var f = Y[3] | 0; return Y[0] * (f & 1 ? .15 + .85 * heat : 1) * (f & 2 ? tat : 1) * (f & 4 ? 1 - tat : 1) * (f & 16 ? nob : 1) * (f & 32 ? 1 - .6 * nob * (1 - tat) : 1); }
  T.SONG = { TR: TR, INS: INS, ALL: ALL, raw: raw, near: near, SR: SR, hz: hz, noise: noise, lev: lev, PIT: PIT, kit: { make: make, fade: fade, norm: norm, tone: tone, string: string, saws: saws, vow: vow }, ins: function (l) { return l.replace(/\d$/, ''); } };

  // 確かめ用：曲を、左右の波にする（st = { heat, tat, nob }）
  T.renderSong = function (id, sec, from, st, only) {
    st = st || {}; var R = TR[id], B = 240 / R.bpm, n = Math.round(sec * SR), l = new Float32Array(n), r = new Float32Array(n), b, cnt = 0; function bar(nb, t0) { R.f(nb, function (la, q, m, v, d) {
      if (only && only.indexOf(la) < 0) return; var Y = R.lay[la]; if (!Y) throw new Error(id + ' ' + la); var k = la.replace(/\d$/, ''), I = INS[k]; if (!I) throw new Error(k); cnt++; if (!PIT.test(k)) m += R.tr || 0; var ro = near(k, m), a = raw(k, ro), sp = PIT.test(k) && k !== 'taiko' ? 1 : Math.pow(2, (m - ro) / 12), at = Math.round((t0 + q * 60 / R.bpm) * SR), Ln = I.sus ? Math.round((d * 60 / R.bpm + .22) * SR) : 1e9, g = v * I.g * lev(Y, st.heat || 0, st.tat || 0, st.nob || 0) * R.g, pan = (Y[1] + 1) * Math.PI / 4, gl = Math.cos(pan) * 1.414 * g, gr = Math.sin(pan) * 1.414 * g, i, rl = Math.round(.22 * SR); if (g < .0005) return;
      for (i = 0; i < Ln && at + i < n; i++) { if (at + i < 0) continue; var p = i * sp, j = Math.floor(p); if (j + 1 >= a.length) break; var s = (a[j] * (1 - p + j) + a[j + 1] * (p - j)) * (I.sus && i > Ln - rl ? (Ln - i) / rl : 1); l[at + i] += s * gl; r[at + i] += s * gr; }
    }); }
    for (b = 0; b * B < sec; b++) { var nb = b + (from || 0); if (nb >= R.n) nb = R.from + (nb - R.from) % (R.n - R.from); bar(nb, b * B); } return { l: l, r: r, sr: SR, notes: cnt };
  };
})(typeof window !== 'undefined' ? window : globalThis);

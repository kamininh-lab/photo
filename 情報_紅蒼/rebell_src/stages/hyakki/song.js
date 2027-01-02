// 楽器と曲。楽譜と音の計算だけ。鳴らすのは snd.js（道具と、弦・太鼓・声などの楽器は「引き潮の宮」「真夜中の採点」の song.js から。尺八・琵琶・拍子木と、曲は、このステージの書きおろし）
(function (G) {
  'use strict';
  var T = G.HYAKKI = G.HYAKKI || {}, PI2 = Math.PI * 2, SR = 32000;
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
  //   夜は「都節」（レ・ミ♭・ソ・ラ・シ♭）、夜明けだけ「琉球の音階」（レ・ファ♯・ソ・ラ・ド♯）へほどける。ふしは一つ
  //   矢が飛んでいる間と、射ぬいた直後は「熱」が上がって、笛と締太鼓が前へ出る（層の 4 つめの数 = 1）
  var MA = L('A4:2 Bb4 A4 | G4 A4:3 | D5:2 Eb5 D5 | Bb4 A4:3 | D5 Eb5 G5:2 | Eb5 D5 Bb4:2 | A4 Bb4 G4 A4 | D4:3 -');
  var MB = L('G5:2 A5 G5 | Eb5 D5:3 | Bb5:2 A5 G5 | A5:3 - | D6 Bb5 A5:2 | G5 Eb5 D5:2 | Eb5 G5 Eb5 D5 | A4:3 -');
  var MR = L('D5 F#5 G5:2 | A5:2 G5 F#5 | G5 A5 C#6:2 | D6:3 - | D6 C#6 A5:2 | G5 F#5 D5:2 | F#5 G5 F#5 D5 | D5:3 -');
  var Dm = [38, 57, 62, 65, 69], Ds = [38, 57, 62, 67, 69], Gm = [43, 58, 62, 67, 70], Eb = [39, 58, 63, 67, 70], Bb = [34, 58, 62, 65, 70], As = [33, 57, 62, 64, 69], D = [38, 57, 62, 66, 69], G = [31, 59, 62, 67, 71], A = [33, 57, 61, 64, 69];
  var CA = [[Ds], [Gm], [Bb], [As], [Gm], [Eb], [Gm, As], [Dm]], CB = [[Gm], [Dm], [Bb], [As], [Gm], [Eb], [Eb], [As]], CR = [[D], [A], [G], [D], [G], [D], [A], [D]], V = [[Ds], [Ds], [Eb], [As]];
  var TR = {
    // ---- 題：月と海。琴のしずくと、遠い尺八 ----
    dai: { bpm: 60, n: 16, from: 0, g: 1.7, lay: { low: [.6, 0, .2], koto: [.62, -.2, .7], fue: [.44, .2, .8], str: [.34, 0, .6], choir: [.3, 0, .7] }, f: function (n, p) {
      var i = n % 8; if (n % 4 === 0) p('low', 0, 38, .8, 16); ar(p, 'koto', CA, i, 1, i % 2 ? '1---3-4-' : '1-3---a-', 0, .6, 3); if (n >= 8) { me(p, 'fue', MA, i, 1, 0, .8, 1); pd(p, 'choir', CA, i, 1, [2, 4], 0, .5); } else if (i === 3) p('fue', 1, 69, .4, 3); pd(p, 'str', CA, i, 1, [1, 3], 0, .5);
    } },
    // ---- 始まり：軽口の足どり。琵琶と拍子木 ----
    hajime: { bpm: 92, n: 16, from: 0, g: 1.35, lay: { biwa: [.75, -.15, .2], hyo: [.34, .3, .5], koto: [.5, .15, .4], fue: [.4, .1, .6], odai: [.5, 0, .4], low: [.5, 0, .2] }, f: function (n, p) {
      var i = n % 4; if (n % 4 === 0) p('low', 0, 38, .6, 15); ba(p, 'biwa', V, i, 1, i % 2 ? 'x--x--5-' : 'X---x-8-', .8); dr(p, 'hyo', i === 3 ? '--x---xx' : '----x---', 60, .8); ar(p, 'koto', V, i, 1, i % 2 ? '--34--a-' : '---3-4--', 0, .5, 1.4); if (i === 0) dr(p, 'odai', 'x-------', 60, .7); if (n > 7) me(p, 'fue', MA, n - 8, 1, 0, .6);
    } },
    // ---- 沖から来る：ねらう夜 ----
    yoru: { bpm: 108, n: 36, from: 4, g: 1.3, lay: { odai: [.8, 0, .3], taiko: [.42, -.25, .3], shime: [.24, .28, .15, 1], biwa: [.74, -.1, .15], koto: [.56, -.3, .4], low: [.5, 0, .2], str: [.42, 0, .5], fue: [.6, .15, .5, 1], fue2: [.26, .15, .6], choir: [.34, 0, .6, 1], spic: [.42, .2, .3, 1] }, f: function (n, p) {
      var k = n < 4 ? n : n - 4, S = n < 4 ? -1 : k >> 3, i = k % 8, K = S < 0 ? V : S === 2 ? CB : CA, last = i === 7; if (k % 4 === 0) p('low', 0, 38, .6, 16);
      dr(p, 'odai', last ? 'X--x--X-' : 'X-----x-', 60, .9); if (S >= 0) dr(p, 'taiko', i % 2 ? '---x--xx' : '---x----', 62, .8); dr(p, 'shime', last ? 'x-oxx-ox-oxxxoxx' : 'x-oxx-oxx-oxx-ox', 60, .9); ba(p, 'biwa', K, i, 1, i % 2 ? 'X--x--5-' : 'X--x-8--', .85); ar(p, 'koto', K, i, 1, '1-3-4-3-a-4-3-4-', 0, .5, 1.1); if (S < 0) return;
      ar(p, 'spic', K, i, 1, '1-11-11-1-11-113', 0, .6, .3); pd(p, 'str', K, i, 1, [1, 3], 0, .5); var M = S === 2 ? MB : MA; me(p, 'fue', M, i, 1, 0, .9); if (S % 2) me(p, 'fue2', M, i, 1, 0, .9); pd(p, 'choir', K, i, 1, [2, 4], 0, .7);
    } },
    // ---- 岩と火：重くなる ----
    oku: { bpm: 122, n: 36, from: 4, g: 1.0, tr: 2, lay: { odai: [.9, 0, .3], taiko: [.5, -.25, .3], shime: [.28, .28, .15, 1], bass: [.7, 0, .05], biwa: [.6, -.1, .15], koto: [.46, -.3, .4], low: [.4, 0, .2], spic: [.56, .2, .3], hrn: [.42, .05, .45], str: [.46, 0, .5], fue: [.6, .15, .5, 1], choir: [.38, 0, .6, 1] }, f: function (n, p) {
      var k = n < 4 ? n : n - 4, S = n < 4 ? -1 : k >> 3, i = k % 8, K = S < 0 ? V : S % 2 ? CB : CA, last = i === 7; if (k % 4 === 0) p('low', 0, 38, .6, 15); if (i === 0 && S >= 0) p('odai', 0, 60, 1);
      dr(p, 'odai', last ? 'X-xX-xX-' : 'X--x--x-', 60, .95); dr(p, 'taiko', i % 2 ? '--x--xxx' : '--x--x--', 62, .8); dr(p, 'shime', 'xxoxxxoxxxoxxxox', 60, .85); ba(p, 'bass', K, i, 1, 'X-xX-x8-', .9); ar(p, 'spic', K, i, 1, '1-13-11-1-13-141', 0, .62, .3); if (S < 0) return;
      ba(p, 'biwa', K, i, 1, 'X---x---', .8); ar(p, 'koto', K, i, 1, '1-34-a4-34-a4-34', 0, .5, 1); var M = S % 2 ? MB : MA; me(p, 'fue', M, i, 1, 0, .9); me(p, 'str', M, i, 1, 0, S > 1 ? .8 : .45); pd(p, 'hrn', K, i, 1, [1], -12, .6); pd(p, 'choir', K, i, 1, [2, 3], 0, .8);
    } },
    // ---- 百鬼夜行 ----
    hyakki: { bpm: 148, n: 36, from: 4, g: .72, lay: { odai: [.98, 0, .3], taiko: [.58, -.25, .3], shime: [.30, .28, .15], dora: [.4, 0, .5], bass: [.8, 0, .05], biwa: [.5, -.1, .15], koto: [.42, -.3, .4], low: [.4, 0, .2], spic: [.62, -.2, .3], spic2: [.36, .3, .3], hrn: [.56, .05, .45], str: [.58, 0, .5], fue: [.62, .15, .5, 1], choir: [.42, 0, .6, 1] }, f: function (n, p) {
      var k = n < 4 ? n : n - 4, S = n < 4 ? -1 : k >> 3, i = k % 8, K = S < 0 ? V : S === 1 || S === 3 ? CB : CA, last = i === 7 || n === 3; if (i === 0) p('dora', 0, 60, .6, 5); if (k % 4 === 0) p('low', 0, 38, .6, 15);
      dr(p, 'odai', last ? 'X-XX-XX-XXXX-XXX' : 'X--X--X-X--X--x-', 60, 1); dr(p, 'taiko', last ? 'xxxxXXXX' : '-x-xx-xx', 62, .8); dr(p, 'shime', 'x-oxx-oxx-oxx-ox', 60, 1); ba(p, 'bass', K, i, 1, 'X-xX-xX-X-xX-x8-', .9); ar(p, 'spic', K, i, 1, '1-31-31-1-31-313', 0, .66, .3); if (n > 1) ar(p, 'spic2', K, i, 1, '4-34-34-4-34-343', 12, .5, .25); if (S < 0) { if (n > 1) { p('hrn', 0, 50, .9, 1.4); p('hrn', 1.5, 51, .9, 1.4); p('hrn', 3, 45, .9, .9); } return; }
      var M = S === 1 || S === 3 ? MB : MA; me(p, 'str', M, i, 1, 0, .9); me(p, 'fue', M, i, 1, S === 3 ? 0 : 12, .85); me(p, 'hrn', M, i, 1, -12, S > 1 ? .8 : .4); ar(p, 'koto', K, i, 1, '1-34-a4-34-a4-34', 0, .5, 1); ba(p, 'biwa', K, i, 1, 'X-----x-', .8); pd(p, 'choir', K, i, 1, [1, 2, 3], 0, .85);
    } },
    // ---- 沖の主 ----
    nushi: { bpm: 126, n: 36, from: 4, g: .74, lay: { odai: [1, 0, .4], taiko: [.55, -.25, .3], shime: [.24, .28, .15, 1], dora: [.5, 0, .5], bass: [.74, 0, .05], low: [.5, 0, .2], spic: [.62, -.2, .3], hrn: [.74, .05, .45], str: [.56, 0, .5], fue: [.58, .15, .5, 1], choir: [.50, 0, .65], koto: [.4, -.3, .4] }, f: function (n, p) {
      var k = n < 4 ? n : n - 4, S = n < 4 ? -1 : k >> 3, i = k % 8, K = S < 0 || S === 0 ? [[Ds], [Ds], [Eb], [Eb], [Gm], [Gm], [Eb], [As]] : S === 2 ? CB : CA, last = i === 7; if (i % 4 === 0) { p('low', 0, 38, .7, 15); p('dora', 0, 60, .45, 5); }
      dr(p, 'odai', last ? 'X-X-XXXX' : 'X--XX---', 60, 1); dr(p, 'taiko', last ? '-xxx-xxxxxxxXXXX' : '------x---x-x---', 62, .85); dr(p, 'shime', 'x-oxx-oxx-oxx-ox', 60, .9); ba(p, 'bass', K, i, 1, 'X-X-xX-x', .9); ar(p, 'spic', K, i, 1, '1-1-31-1-1-1-3-1', 0, .68, .3); pd(p, 'choir', K, i, 1, [1, 2, 4], 0, .8);
      if (S <= 0) { p('hrn', 0, [38, 38, 39, 39, 43, 43, 39, 33][i] + 12, 1, 2.4); p('hrn', 0, [38, 38, 39, 39, 43, 43, 39, 33][i], .8, 3.6); p('hrn', 2.5, [39, 45, 43, 38, 45, 46, 38, 38][i] + 12, .9, 1.4); } if (S < 0) return; if (S) { var M = S === 2 ? MB : MA; me(p, 'str', M, i, 1, 0, .95); me(p, 'hrn', M, i, 1, -12, .85); me(p, 'fue', M, i, 1, 0, .8); } ar(p, 'koto', K, i, 1, '1-34-a4-34-a4-34', 0, .5, 1);
    } },
    // ---- 腹の中：脈と、追いかける弦 ----
    hara: { bpm: 164, n: 18, from: 2, g: .56, lay: { odai: [1, 0, .5], taiko: [.5, -.25, .3], shime: [.28, .28, .2], bass: [.8, 0, .1], spic: [.66, -.2, .4], spic2: [.46, .3, .4], hrn: [.5, .05, .5], str: [.56, 0, .6], choir: [.5, 0, .7], fue: [.5, .1, .6] }, f: function (n, p) {
      var i = (n + 6) % 8, K = CB; dr(p, 'odai', 'XX--XX--', 60, 1); if (n > 1) { dr(p, 'shime', 'x-oxx-oxx-oxx-ox', 60, .9); dr(p, 'taiko', i === 7 ? 'x-xxxxxx' : '--x---x-', 62, .8); } ba(p, 'bass', K, i, 1, 'X-XX-XX-X-XX-XX-', .9); ar(p, 'spic', K, i, 1, '1313141313141343', 0, .66, .22); if (n < 2) return; ar(p, 'spic2', K, i, 1, '-4-3-4-a-4-3-4-a', 12, .55, .22); me(p, 'str', MB, i, 1, 0, .9); if (n > 9) { me(p, 'fue', MB, i, 1, 0, .8); me(p, 'hrn', MB, i, 1, -12, .7); } pd(p, 'choir', K, i, 1, [1, 2, 4], 0, .8);
    } },
    // ---- 夜明け ----
    yoake: { bpm: 69, n: 20, from: 4, g: 1.9, lay: { low: [.4, 0, .3], koto: [.72, -.15, .7], str: [.42, 0, .65], choir: [.32, 0, .75], fue: [.46, .15, .8] }, f: function (n, p) {
      if (n < 2) { if (!n) { p('low', 0, 38, .5, 8); p('str', 2, 62, .3, 6); p('str', 2, 69, .3, 6); } return; } var i = (n - 2) % 8; if (i % 4 === 0) p('low', 0, 38, .45, 15); pd(p, 'str', CR, i, 1, [1, 3], 0, .5); me(p, 'koto', MR, i, 1, 0, .8, 2); ar(p, 'koto', CR, i, 1, i % 2 ? '1-3-4-3-' : '1-3-a-4-', 0, .36, 3); if (n > 9) { pd(p, 'choir', CR, i, 1, [2, 4], 0, .5); me(p, 'fue', MR, i, 1, 0, .6); }
    } },
    // ---- 灯が消えた ----
    make: { bpm: 62, n: 8, from: 0, g: 1.5, lay: { low: [.6, 0, .2], biwa: [.7, -.1, .5], fue: [.42, .1, .7], odai: [.4, 0, .5] }, f: function (n, p) { var i = n % 4; if (i === 0) { p('low', 0, 38, .7, 15); p('odai', 0, 60, .5); } p('biwa', 0, [38, 39, 43, 45][i], .7, 3); p('biwa', 2, [50, 51, 50, 45][i], .4, 2); if (i === 1) { p('fue', 0, 74, .5, 1.4); p('fue', 1.5, 70, .5, .9); p('fue', 2.5, 69, .6, 3); } } }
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
    // コントラバスを、指ではじく：木の胴の低い響きと、指が弦をはなれる音
    pz: { roots: [31, 38, 45], g: .74, f: function (m) { var f = hz(m), a = norm(string(f, 1.5, .34, .17, .9962)), n = noise(1600, 43), i, q = 0; for (i = 0; i < a.length; i++) { var t = i / SR, v = a[i] * Math.exp(-t * 2.4) * .8 + .62 * Math.sin(PI2 * f * t + .3) * Math.exp(-t * 3.4) + .26 * Math.sin(PI2 * f * 2 * t) * Math.exp(-t * 5); if (i < 1600) { q += (n[i] - q) * .22; v += q * .55 * Math.exp(-i / 200); } a[i] = Math.tanh(v * 1.35); } return fade(norm(a), .001, .3); } },
    // 低い金管（ホルンとトロンボーンの間）：吹きはじめより、あとから高い響きが出る
    hrn: { roots: [36, 48, 60], g: .46, sus: 1, f: function (m) { var f = hz(m), P = [0, 0, 0], D3 = [-.05, 0, .06], K = Math.min(20, Math.floor(6000 / f)), W = [], k; for (k = 1; k <= K; k++) { var h = f * k; W.push((.25 + Math.exp(-Math.pow((h - 420) / 420, 2)) + .55 * Math.exp(-Math.pow((h - 1250) / 700, 2))) / Math.pow(k, .72)); } return norm(fade(make(6, function (t) { var s = 0, j, b = Math.min(1, t / .16), br = .35 + .65 * b * (1 - .18 * Math.min(1, t)); for (j = 0; j < 3; j++) { P[j] += PI2 * f * Math.pow(2, (D3[j] - .35 * Math.exp(-t * 26)) / 12) * (1 + .0022 * Math.sin(PI2 * (4.4 + j * .3) * t) * Math.min(1, t)) / SR; for (var i = 0; i < W.length; i++) s += W[i] * Math.pow(br, i * .42) * Math.sin((i + 1) * P[j] + i * j); } return Math.tanh(s * .42); }), .035, .3)); } },
// 尺八：息の音と、ゆれ
    fue: { roots: [62, 69, 76, 83], g: .5, sus: 1, f: function (m) { var f = hz(m), n = noise(Math.round(SR * 5), 61), lo = 0, bd = 0, p = 0, w = 2 * Math.sin(Math.PI * Math.min(.2, f * 1.9 / SR)); return norm(fade(make(4.8, function (t, i) { var b = Math.min(1, t / .09), h; p += f * Math.pow(2, (-.55 * Math.exp(-t * 15) + .16 * Math.sin(PI2 * (4.3 + .5 * Math.min(2, t)) * t) * Math.min(1, t * 1.1)) / 12) / SR; lo += w * bd; h = (n[i] || 0) - lo - .5 * bd; bd += w * h; return b * (Math.sin(PI2 * p) + .30 * Math.sin(PI2 * 2 * p + .4) + .16 * Math.sin(PI2 * 3 * p) + .05 * Math.sin(PI2 * 4 * p)) * (.9 + .1 * Math.sin(PI2 * 4.3 * t)) + bd * (.16 + 1.1 * Math.exp(-t * 22)); }), .012, .35)); } },
    // 琵琶：低く、びりっと
    biwa: { roots: [38, 50], g: .62, f: function (m) { var a = norm(string(hz(m), 2, .95, .07, .9966, .34)), n = noise(1400, 7), i, q = 0; for (i = 0; i < 1400; i++) { q += (n[i] - q) * .3; a[i] += q * .9 * Math.exp(-i / 160); } return fade(norm(a), .0006, .5); } },
    // 拍子木
    hyo: { roots: [60], g: .5, f: function () { return norm(fade(tone(1, .2, [[1310, .9, 46], [2230, .5, 70], [3420, .25, 100]]), .0004, .05)); } },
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
  var PIT = /^(odai|taiko|shime|dora|hyo)$/;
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

// 楽器と曲。楽譜と音の計算だけ。鳴らすのは snd.js（道具と楽器は「名を呼ぶ城」の song.js から、曲は、このステージの書きおろし）
(function (G) {
  'use strict';
  var T = G.SHIO = G.SHIO || {}, PI2 = Math.PI * 2, SR = 32000;
  function hz(m) { return 440 * Math.pow(2, (m - 69) / 12); }

  // ================= 楽譜の書き方 =================
  var NM = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
  function mid(s) { var m = /^([A-G])([b#]?)(\d)$/.exec(s); return NM[m[1]] + (m[2] === 'b' ? -1 : m[2] === '#' ? 1 : 0) + 12 * (+m[3] + 1); }
  function L(s) { return s.split('|').map(function (b) { var t = 0, o = []; b.trim().split(/\s+/).forEach(function (q) { var a = q.split(':'), d = a[1] ? +a[1] : 1; if (a[0] !== '-') o.push([t, mid(a[0]), d]); t += d; }); return o; }); }


  // ================= 書きやすくする道具 =================
  /** 太鼓：16 の升に、X x o ,（強い順） */
  function dr(p, l, s, m, v) { for (var i = 0; i < s.length; i++) { var c = VEL[s[i]]; if (c) p(l, i / (s.length / 4), m || 60, c * (v || 1), 1); } }
  /** ふし。st = 何倍にのばすか（2 なら、2 小節で 1 小節ぶん）。n は、のばしたあとの小節 */
  function me(p, l, M, n, st, o, v, mj, leg) { var b = Math.floor(n / st) % M.length, h = n % st; M[b].forEach(function (q) { var t = q[0] * st - h * 4; if (t < -.001 || t >= 3.999) return; p(l, t, q[1] + (o || 0), v, q[2] * st * (leg || .96)); }); }
  function cd(K, n, st, b) { var c = K[Math.floor(n / st) % K.length]; return c.length > 1 && (st > 1 ? n % st >= st / 2 : b >= 2) ? c[1] : c[0]; }
  /** のばす和音 */
  function pd(p, l, K, n, st, js, o, v, len) { var c = K[Math.floor(n / st) % K.length]; if (st > 1) { if (c.length > 1 ? n % (st / 2) : n % st) return; js.forEach(function (j) { p(l, 0, cd(K, n, st, 0)[j] + o, v, (c.length > 1 ? st / 2 : st) * 4 * (len || 1.02)); }); return; } c.forEach(function (x, i) { js.forEach(function (j) { p(l, i * 2, x[j] + o, v, (c.length > 1 ? 2 : 4) * (len || 1.02)); }); }); }
  /** 分けて弾く和音。s = 升ごとの番号（- は休み、a〜d は 1 オクターブ上） */
  function ar(p, l, K, n, st, s, o, v, len) { for (var i = 0; i < s.length; i++) { var ch = s[i], b = i * 4 / s.length; if (ch === '-') continue; var up = 'abcd'.indexOf(ch), c = cd(K, n, st, b); p(l, b, c[up >= 0 ? up + 1 : +ch] + (ch === '0' ? 12 : 0) + (up >= 0 ? 12 : 0) + (o || 0), v * (i % (s.length / 4) === 0 ? 1 : .74), len || .5); } }
  /** 低い音 */
  function ba(p, l, K, n, st, s, v, o) { for (var i = 0; i < s.length; i++) { var c = VEL[s[i]], b = i * 4 / s.length; if (s[i] === '5') p(l, b, fold(cd(K, n, st, b)[0] + 7) + (o || 0), v * .7, .7); else if (s[i] === '8') p(l, b, fold(cd(K, n, st, b)[0]) + 12 + (o || 0), v * .7, .5); else if (c) p(l, b, fold(cd(K, n, st, b)[0]) + (o || 0), v * c, 1.2); } }
  function fold(m) { return m < 33 ? m + 12 : m > 44 ? m - 12 : m; }

  // ================= 曲（引き潮の宮のための、書きおろし） =================
  //   ふしは 1 つ（MA・MB）。ニ短調に、変ホの和音（ナポリ）をまぜて、月の遠さを出す。戦いは、月の位が上がるほど、層がふえる
  var MA = L('D5:1.5 E5:.5 F5 A5 | G5:1.5 F5:.5 D5:2 | C5:1.5 D5:.5 F5 A5 | G5:3 E5:1 | F5:1.5 E5:.5 D5 Bb4 | A4 D5 F5:2 | G5 F5 Eb5 D5 | C#5:3 -:1');
  var MB = L('A5:2 F5 D5 | Bb5:1.5 A5:.5 G5:2 | A5 G5 F5 C5 | E5:3 -:1 | D5 F5 A5 D6 | C6:1.5 Bb5:.5 A5:2 | G5 Bb5 A5 E5 | D5:3 -:1');
  var Dm = [38, 57, 62, 65, 69], Bb = [34, 58, 62, 65, 69], F = [41, 57, 60, 65, 69], C = [36, 55, 60, 64, 67], Gm = [31, 58, 62, 67, 70], Eb = [39, 58, 63, 67, 70], A7 = [33, 57, 61, 64, 67], Am = [33, 57, 60, 64, 69], As = [33, 57, 62, 64, 69], D = [38, 57, 62, 66, 69], Gj = [31, 59, 62, 66, 69];
  var CA = [[Dm], [Bb], [F], [C], [Bb], [Dm], [Eb], [As, A7]], CB = [[Dm], [Gm], [F], [C], [Bb], [F, Dm], [Gm, A7], [Dm]];
  var VEL = { X: 1, x: .74, o: .46, ',': .28 }, TR = {
    // ---- はじめの画面：潮の引いた夜 ----
    yoru: { bpm: 63, n: 16, from: 0, g: 3.0, lay: { low: [.5, 0, .2], cel: [.75, .15, .8], koto: [.5, -.25, .7], choir: [.42, 0, .7], str: [.34, 0, .6], rin: [.3, .4, .9] }, f: function (n, p) {
      var i = n % 8, K = n < 8 ? CA : CB; if (n % 4 === 0) p('low', 0, 38, .7, 17); if (n % 4 === 2) p('rin', 3, 81, .4, 5); me(p, 'cel', n < 8 ? MA : MB, i, 1, 0, .7); ar(p, 'koto', K, i, 1, '1---2---3---4---', 0, .45, 4); pd(p, 'choir', K, i, 1, [2, 3], 0, .5); if (n >= 4) pd(p, 'str', K, i, 1, [1, 3], 0, .5);
    } },
    // ---- 戦い ----
    ikusa: { bpm: 152, n: 52, from: 4, g: 1.06, lay: { odai: [.9, 0, .2, 2], taiko: [.55, -.25, .2, 2], shime: [.34, .28, .15, 8], kane: [.20, .45, .2, 3], spic: [.62, -.2, .25, 8], spic2: [.40, .3, .25, 3], bass: [.82, 0, .05, 8], cel: [.56, .2, .5], str: [.50, 0, .45], choir: [.42, 0, .55, 1], koto: [.46, -.35, .35], koto2: [.95, .38, .6, 4], low: [.95, 0, .3, 4], shaku: [.44, .1, .5], dora: [.35, 0, .5] }, f: function (n, p) {
      var k = n < 4 ? -1 : (n - 4) % 48, S = n < 4 ? 0 : k < 16 ? 1 : k < 32 ? 2 : 3, i = k < 0 ? n : k % 16, h = Math.floor(i / 2), last = i % 8 === 7;
      if (S === 0) { if (n === 0) p('dora', 0, 60, .8, 5); ar(p, 'spic', [[Dm]], 0, 1, '1131141311311413', -12, .7, .4); dr(p, 'odai', n % 2 ? 'x-----x---x-xxXx' : 'X-----x---x-----'); if (n > 1) ar(p, 'cel', [[Dm], [Eb]], n - 2, 1, '4-3-2-3-4-3-2-3-', 12, .5, 1); return; }
      var K = S === 2 ? CB : CA, st = S === 3 ? 1 : 2, q = S === 3 ? i % 8 : i;
      // 低い所：3・3・2 で走る
      ba(p, 'bass', K, q, st, S === 3 ? 'X--x--x-X--x--x-' : 'X-x-x-8-x-x-x-5-', .9); ar(p, 'spic', K, q, st, S === 2 ? '1-31-31-1-31-313' : '1131141311311413', 0, .62, .4); ar(p, 'spic2', K, q, st, '4-34-34-4-34-343', 12, .6, .4);
      dr(p, 'odai', last ? 'X-----x-X-xxXxXx' : S === 3 ? 'X--x--x-X--x--x-' : 'X-----x---x-----'); dr(p, 'shime', S === 3 ? 'xooxooxoxooxooxo' : 'o,x,o,x,o,x,o,xo', 60, .9); if (i % 4 === 3) dr(p, 'taiko', '--------x-x-xxxx', 62, .8); dr(p, 'kane', '--x---x---x---x-'); if (i === 0) p('dora', 0, 60, .5, 5);
      // 登る間だけの、琴のしずくと、低いのばし
      ar(p, 'koto2', K, q, st, i % 2 ? '1-3-4-a-b-a-4-3-' : '1-3-4-a-4-3-4-a-', 0, .52, 1.5); if (i % 4 === 0) p('low', 0, 38, .6, 15);
      if (S === 1) { me(p, 'cel', MA, q, 2, 0, .9); if (i >= 8) me(p, 'str', MA, q, 2, 0, .7); ar(p, 'koto', K, q, st, '--4---3---4---2-', 0, .5, 1); pd(p, 'str', K, q, st, [1, 2], 0, .4); }
      if (S === 2) { me(p, 'str', MB, q, 2, 0, .85); me(p, 'shaku', MB, q, 2, 0, .8); me(p, 'cel', MB, q, 2, 12, .45); pd(p, 'choir', K, q, st, [2, 3], 0, .8); }
      if (S === 3) { me(p, 'str', i < 8 ? MA : MB, q, 1, 0, .9); me(p, 'cel', i < 8 ? MA : MB, q, 1, 12, .7); if (i >= 8) K = CB; pd(p, 'choir', K, q, 1, [1, 2, 3], 0, .9); }
    } },
    // ---- 追ってくる潮：同じふしを、倍の速さの運びで ----
    ushio: { bpm: 164, n: 32, from: 0, g: .70, lay: { odai: [.9, 0, .2], taiko: [.5, -.25, .2], shime: [.36, .28, .15], spic: [.62, -.2, .25], spic2: [.40, .3, .25], bass: [.86, 0, .05], cel: [.52, .2, .5], str: [.54, 0, .45], choir: [.40, 0, .55], dora: [.35, 0, .5] }, f: function (n, p) {
      var i = n % 16, q = i % 8, K = i < 8 ? CB : CA, hi = n >= 16, last = q === 7; if (q === 0) p('dora', 0, 60, .55, 5);
      ba(p, 'bass', K, q, 1, 'X-xXx-x-X-xXx-xX', .92); ar(p, 'spic', K, q, 1, '1313414113134141', 0, .66, .4); ar(p, 'spic2', K, q, 1, hi ? '4a4b4a4b4a4b4a43' : '4a4-4a4-4a4-4a43', 0, .5, .4);
      dr(p, 'odai', last ? 'X-x-X-x-XxXxXxXX' : 'X--xX---X--xX-x-'); dr(p, 'shime', 'xoxxoxxoxoxxoxxo', 60, .9); if (i % 2) dr(p, 'taiko', last ? 'X-xXX-xXX-xXXXXX' : '----x-------x-xx', 62, .8);
      me(p, 'str', i < 8 ? MB : MA, q, 1, 0, .92); if (hi) me(p, 'cel', i < 8 ? MB : MA, q, 1, 12, .62); pd(p, 'choir', K, q, 1, hi ? [1, 2, 3] : [2, 3], 0, .8);
    } },
    // ---- もうひとりのルイ：ひとつのふしを、鈴（ルイ）と笛（影）が、一小節ずつ分けあう。やがて、重なる ----
    kage: { bpm: 134, n: 36, from: 4, g: 1.0, lay: { odai: [.95, 0, .25], taiko: [.5, .25, .2], shime: [.28, -.28, .15, 1], spic: [.52, 0, .25], bass: [.80, 0, .05], cel: [.80, -.42, .55], cel2: [.42, -.42, .6], shaku: [.70, .42, .6], str: [.46, 0, .5], choir: [.48, 0, .6], koto: [.40, .2, .4], dora: [.4, 0, .5], low: [.5, 0, .2] }, f: function (n, p) {
      if (n < 4) { if (n === 0) { p('low', 0, 38, .8, 17); p('dora', 0, 60, .5, 5); } me(p, n % 2 ? 'shaku' : 'cel', MA, n, 1, 0, .8); if (n === 2) p('choir', 0, 62, .5, 8); if (n === 3) dr(p, 'odai', '--------x---xxXX'); return; }
      var k = n - 4, S = k >> 3, q = k % 8, M = S % 2 ? MB : MA, K = S % 2 ? CB : CA, both = S > 1, last = q === 7; if (q === 0) p('dora', 0, 60, .45, 5); if (k % 16 === 0) p('low', 0, 38, .6, 17);
      ba(p, 'bass', K, q, 1, both ? 'X--x--x-X--x--x-' : 'X-----x-X---x---', .92); ar(p, 'spic', K, q, 1, both ? '1131141311311413' : '1--1--1-1--1--1-', both ? 0 : -12, .62, .4);
      dr(p, 'odai', last ? 'X-----x-X-xxXxXx' : both ? 'X--x--x-X--xx-x-' : 'X-----x-X-------'); dr(p, 'shime', 'o,x,o,x,o,x,o,xo', 60, .9); if (last) dr(p, 'taiko', '--------X-xxXxXX', 62, .8); else if (both && q % 2) dr(p, 'taiko', '----x---x---x-x-', 62, .7);
      if (!both) { me(p, q % 2 ? 'shaku' : 'cel', M, q, 1, 0, .95); if (q % 2 === 0) me(p, 'cel2', M, q, 1, 12, .6); pd(p, 'str', K, q, 1, [1, 2], 0, .45); ar(p, 'koto', K, q, 1, '--4---3---4---2-', 0, .5, 1); }
      else { me(p, 'cel', M, q, 1, 0, .9); me(p, 'cel2', M, q, 1, 12, .6); me(p, 'shaku', M, q, 1, 0, .85); me(p, 'str', M, q, 1, 0, .6); pd(p, 'choir', K, q, 1, [1, 2, 3], 0, .85); }
    } },
    // ---- 歩みより：太鼓が消えて、ふしだけが残る ----
    ayumi: { bpm: 60, n: 8, from: 0, g: 3.0, lay: { low: [.46, 0, .25], cel: [.78, .1, .85], koto: [.42, -.2, .7], choir: [.36, 0, .7] }, f: function (n, p) {
      if (n % 4 === 0) p('low', 0, 38, .6, 17); me(p, 'cel', MB, n, 1, 0, .66); ar(p, 'koto', CB, n, 1, '1-------3-------', 0, .4, 5); if (n >= 2) pd(p, 'choir', CB, n, 1, [2, 3], 0, .42);
    } },
    // ---- 終わったあと：同じふしが、夜あけの明るさに変わる ----
    nagi: { bpm: 72, n: 12, from: 4, g: 2.6, lay: { low: [.4, 0, .2], cel: [.8, .1, .8], choir: [.4, 0, .7], str: [.4, 0, .6], koto: [.5, -.2, .6] }, f: function (n, p) {
      var K = [[D], [Gj], [D], [As]], i = n % 4; if (n % 4 === 0) p('low', 0, 38, .6, 13); pd(p, 'choir', K, i, 1, [2, 3], 0, .5); pd(p, 'str', K, i, 1, [1, 3], 0, .5); ar(p, 'koto', K, i, 1, '1-2-3-4-3-2-', 0, .4, 3);
      [[[0, 69, 1], [1, 74, .9], [2, 78, .9]], [[0, 79, .9], [1.5, 78, .7], [2, 74, .8]], [[0, 73, .7], [1, 74, .8], [2, 81, .9]], [[0, 76, .9]]][i].forEach(function (q) { p('cel', q[0], q[1], q[2] * .8, 3); });
    } }
  };


  // ================= 楽器：もとの音を計算する。roots = もとの高さ（近いのを使う）、sus = のばせる音、fix = 高さで長さが変わってもよい打楽器 =================
  function noise(n, s) { var a = new Float32Array(n), i; for (i = 0; i < n; i++) { s = (s * 16807) % 2147483647; a[i] = s / 1073741823.5 - 1; } return a; }
  function make(sec, f) { var n = Math.round(SR * sec), a = new Float32Array(n), i; for (i = 0; i < n; i++) a[i] = f(i / SR, i); return a; }
  function fade(a, at, rl) { var n = a.length, u = Math.round(at * SR), v = Math.round(rl * SR), i; for (i = 0; i < u; i++) a[i] *= i / u; for (i = 0; i < v && i < n; i++) a[n - 1 - i] *= i / v; return a; }
  function norm(a) { var m = 0, i; for (i = 0; i < a.length; i++) m = Math.max(m, Math.abs(a[i])); for (i = 0; i < a.length; i++) a[i] /= m || 1; return a; }
  // 弦をはじいた音（行ったり来たりする波を、少しずつ丸くしていく）。bz = さわり（弦が胴にふれて、びりびりする）
  function string(f, sec, bright, pos, keep, bz) {
    var n = Math.round(SR * sec), o = new Float32Array(n), P = SR / f - .5, N = Math.floor(P), fr = P - N, Ln = N + 1, d = noise(Ln, 911), i, q = 0, w = 0, y = 0; for (i = 0; i < Ln; i++) { q += (d[i] - q) * bright; d[i] = q; }
    var e = d.slice(), k = Math.max(1, Math.round(Ln * pos)), m = 0; for (i = 0; i < Ln; i++) { d[i] = e[i] - e[(i + Ln - k) % Ln] * .9; m += d[i]; } m /= Ln; for (i = 0; i < Ln; i++) d[i] -= m;
    for (i = 0; i < n; i++) { var a = d[w], b = d[(w + 1) % Ln], v = a * (1 - fr) + b * fr; if (bz && v > bz) v = bz + (v - bz) * .35; o[i] = v; d[w] = keep * (.5 * v + .5 * y); y = v; w = (w + 1) % Ln; } return o;
  }
  function tone(f, sec, list) { return make(sec, function (t) { var s = 0, i; for (i = 0; i < list.length; i++) s += list[i][1] * Math.sin(PI2 * f * list[i][0] * t) * Math.exp(-t * list[i][2]); return s; }); }
  function saws(f, sec, det, lp, at, rl) { var n = Math.round(SR * sec), a = new Float32Array(n), i, j, q = 0, w = 0; for (j = 0; j < det.length; j++) { var df = f * Math.pow(2, det[j] / 12) / SR, ph = (j * .37) % 1, vb = .0016 + .0006 * j; for (i = 0; i < n; i++) { ph += df * (1 + vb * Math.sin(PI2 * (4.6 + .35 * j) * i / SR + j)); if (ph > 1) ph -= 1; a[i] += 2 * ph - 1; } } for (i = 0; i < n; i++) { q += (a[i] - q) * lp; w += (q - w) * lp; a[i] = w; } return norm(fade(a, at, rl)); }
  // 息の音（尺八・笛）
  function pipe(f, sec, H, br, vib, scoop, seed) {
    var n = noise(Math.round(SR * sec), seed), p = 0, b1 = 0, b2 = 0, w0 = PI2 * f * 1.02 / SR, r = .985, c = 2 * r * Math.cos(w0); return make(sec, function (t, i) { var v = vib * Math.min(1, Math.max(0, t - .35) / .9) * Math.sin(PI2 * (4.7 + .3 * Math.sin(t * .9)) * t); p += PI2 * f * Math.pow(2, scoop * Math.exp(-t * 22) / 12) * (1 + v) / SR; var x = n[i] * (1 - r), y = x + c * b1 - r * r * b2; b2 = b1; b1 = y; var s = 0, k; for (k = 0; k < H.length; k++) s += H[k] * Math.sin((k + 1) * p + k * .7); return s * (1 + .10 * Math.sin(PI2 * 4.7 * t) * Math.min(1, t)) + y * br * (1 + 3.5 * Math.exp(-t * 11)) + n[i] * br * .05 * (1 + 7 * Math.exp(-t * 26)); });
  }
  function vow(f, sec, F, det, at, rl) { var H = [], h, i; for (h = 1; h < 14 && f * h < 5000; h++) { var g = .015; for (i = 0; i < F.length; i++) g += F[i][2] * Math.exp(-Math.pow((f * h - F[i][0]) / (F[i][1] * 2), 2)); H.push(g / Math.pow(h, .3)); } var P = det.map(function () { return 0; }), n = noise(Math.round(SR * sec), 33), q = 0; return norm(fade(make(sec, function (t, m) { var s = 0, j, k; for (j = 0; j < det.length; j++) { P[j] += PI2 * f * Math.pow(2, det[j] / 12) * (1 + .0042 * Math.sin(PI2 * (4.5 + .4 * j) * t + j * 2)) / SR; for (k = 0; k < H.length; k++) s += H[k] * Math.sin((k + 1) * P[j] + k * j); } q += (n[m] - q) * .12; return s + q * .06; }), at, rl)); }
  var INS = {
    koto: { roots: [50, 62, 74, 86], g: .88, f: function (m) { var a = string(hz(m), m < 60 ? 3 : m < 80 ? 2.4 : 1.5, .78, .11, m < 60 ? .9982 : .9976), n = noise(600, 5), i; for (i = 0; i < 600; i++) a[i] += n[i] * .26 * Math.exp(-i / 60); return fade(norm(a), .0008, .5); } },
    // 三味線：ばちが、皮をたたく音がまじる
    sham: { roots: [50, 62, 74], g: 1, f: function (m) { var a = norm(string(hz(m), 1.0, .95, .06, .988, .5)), n = noise(2400, 17), i, q = 0; for (i = 0; i < a.length; i++) { var t = i / SR, v = a[i] * Math.exp(-t * 3.4); if (i < 2400) { q += (n[i] - q) * .5; v += (n[i] - q) * .55 * Math.exp(-i / 90) + q * .40 * Math.exp(-i / 260); } v += .46 * Math.sin(PI2 * (238 * t + .9 * (1 - Math.exp(-t * 60)))) * Math.exp(-t * 34); a[i] = Math.tanh(v * 1.5); } return fade(norm(a), .0005, .2); } },
    biwa: { roots: [38, 50, 62], g: .82, f: function (m) { var a = norm(string(hz(m), 2.6, .92, .08, .9968, .34)), n = noise(5000, 23), i, q = 0; for (i = 0; i < a.length; i++) { var t = i / SR, v = a[i]; if (i < 5000) { q += (n[i] - q) * .35; v += q * .8 * Math.exp(-i / 420) + n[i] * .3 * Math.exp(-i / 60); } a[i] = Math.tanh(v * 1.7) * Math.exp(-t * .8); } return fade(norm(a), .0006, .6); } },
    shaku: { roots: [62, 70, 77], g: .46, sus: 1, f: function (m) { return norm(fade(pipe(hz(m), 5.4, [1, .20, .16, .05, .03], 1.5, .0075, -1.1, 13), .035, .3)); } },
    fue: { roots: [81, 91], g: .58, sus: 1, f: function (m) { return norm(fade(pipe(hz(m), 5, [1, .34, .12, .06], .8, .0060, -.7, 29), .018, .2)); } },
    // 能管：息の音が強く、高さがゆれる
    nou: { roots: [86], g: .42, sus: 1, f: function (m) { return norm(fade(pipe(hz(m), 3.4, [1, .5, .24, .12], 2.6, .012, -2.4, 71), .05, .5)); } },
    str: { roots: [50, 60, 70, 80], g: .47, sus: 1, f: function (m) { return saws(hz(m), 7, [-.09, -.04, .02, .06, .11], m < 56 ? .10 : m < 66 ? .15 : m < 76 ? .22 : .30, .10, .5); } },
    spic: { roots: [42, 54, 66], g: .56, f: function (m) { var a = saws(hz(m), .34, [-.06, .02, .08], m < 50 ? .16 : .26, .004, .05), i; for (i = 0; i < a.length; i++) a[i] *= Math.exp(-i / SR * 11); return norm(a); } },
    choir: { roots: [50, 62, 74], g: .4, sus: 1, f: function (m) { return vow(hz(m), 6.4, [[560, 110, 1], [920, 130, .55], [2700, 260, .12]], [-.07, 0, .06], .22, .9); } },
    // 笙：細い管が、たくさん重なる
    sho: { roots: [74], g: .3, sus: 1, f: function (m) { var f = hz(m), H = [1, .55, .62, .30, .34, .16, .12, .08], P = [0, 0]; return norm(fade(make(6.4, function (t) { var s = 0, j, k; for (j = 0; j < 2; j++) { P[j] += PI2 * f * (1 + (j ? .0022 : -.0012)) / SR; for (k = 0; k < H.length; k++) s += H[k] * Math.sin((k + 1) * P[j] + k * k); } return s * (.72 + .28 * Math.sin(PI2 * .19 * t)); }), .7, 1)); } },
    // 篳篥：鼻にかかった、よくとおる声。下からすくい上げる
    hichi: { roots: [62, 74], g: .52, sus: 1, f: function (m) { var f = hz(m), p = 0; return norm(fade(make(5, function (t) { var v = .010 * Math.min(1, Math.max(0, t - .3) / .6) * Math.sin(PI2 * 5.2 * t); p += PI2 * f * Math.pow(2, -1.6 * Math.exp(-t * 11) / 12) * (1 + v) / SR; var s = 0, k; for (k = 1; k < 13; k++) { var h = f * k; s += Math.sin(k * p) / Math.pow(k, .55) * (.2 + Math.exp(-Math.pow((h - 1100) / 520, 2)) + .7 * Math.exp(-Math.pow((h - 2600) / 700, 2))); } return s; }), .04, .25)); } },
    cel: { roots: [74, 86], g: .4, f: function (m) { return fade(norm(tone(hz(m), 2.6, [[1, .72, 2.1], [1.003, .20, 1.6], [2, .10, 3.6], [4.02, .16, 7], [6.9, .06, 16]])), .002, .5); } },
    rin: { roots: [81], g: .32, f: function (m) { return fade(norm(tone(hz(m), 5, [[1, .7, .8], [1.004, .5, .7], [2.76, .30, 1.5], [5.4, .14, 3], [8.9, .06, 6]])), .002, 1.5); } },
    // 釣り鐘
    bell: { roots: [45], g: .6, f: function (m) { return fade(norm(tone(hz(m), 7, [[.5, .55, .35], [1, .8, .55], [1.007, .5, .45], [1.52, .45, .8], [2.02, .38, 1.1], [2.71, .30, 1.6], [3.8, .16, 2.6], [5.1, .10, 4], [7.3, .06, 8]])), .003, 2.5); } },
    bass: { roots: [38], g: .4, f: function (m) { return fade(norm(make(1.8, function (t) { var f = hz(m), w = PI2 * f * t; return Math.tanh((.8 * Math.sin(w) + .66 * Math.sin(2 * w) * Math.exp(-t * 2.4) + .48 * Math.sin(3 * w) * Math.exp(-t * 3.6) + .26 * Math.sin(4 * w) * Math.exp(-t * 6) + .20 * Math.sin(6 * w) * Math.exp(-t * 11)) * 1.3) * Math.exp(-t * 2.4); })), .004, .4); } },
    low: { roots: [38], g: .3, sus: 1, f: function (m) { var f = hz(m), n = noise(Math.round(SR * 18), 5), q = 0, w = 0; return norm(fade(make(17.5, function (t, i) { q += (n[i] - q) * .012; w += (q - w) * .012; return Math.sin(PI2 * f * t) + .55 * Math.sin(PI2 * f * 1.006 * t + 1) + .40 * Math.sin(PI2 * f * 2.01 * t) * (.6 + .4 * Math.sin(PI2 * .31 * t)) + .20 * Math.sin(PI2 * f * 3.02 * t) * (.5 + .5 * Math.sin(PI2 * .23 * t + 2)) + w * 9; }), 1.2, 2)); } },
    // 大太鼓・中太鼓・締太鼓
    odai: { roots: [60], g: .74, f: function () { var n = noise(SR * 2, 77), q = 0, r = 0; return norm(fade(make(1.7, function (t, i) { q += (n[i] - q) * .07; r += (n[i] - r) * .30; return .74 * Math.sin(PI2 * (60 * t + 2.4 * (1 - Math.exp(-t * 19)))) * Math.exp(-t * 4.4) + .66 * Math.sin(PI2 * (118 * t + 1.8 * (1 - Math.exp(-t * 24)))) * Math.exp(-t * 6.4) + .44 * Math.sin(PI2 * (192 * t + .9 * (1 - Math.exp(-t * 30)))) * Math.exp(-t * 9) + .24 * Math.sin(PI2 * 287 * t) * Math.exp(-t * 14) + q * 1.9 * Math.exp(-t * 26) + r * .55 * Math.exp(-t * 85); }), .0008, .5)); } },
    taiko: { roots: [60], g: .86, f: function () { var n = noise(SR, 78), q = 0, r = 0; return norm(fade(make(.8, function (t, i) { q += (n[i] - q) * .14; r += (n[i] - r) * .45; return Math.sin(PI2 * (118 * t + 2.2 * (1 - Math.exp(-t * 26)))) * Math.exp(-t * 8.5) + .45 * Math.sin(PI2 * 214 * t) * Math.exp(-t * 15) + .18 * Math.sin(PI2 * 331 * t) * Math.exp(-t * 24) + q * .9 * Math.exp(-t * 42) + r * .30 * Math.exp(-t * 110); }), .0006, .2)); } },
    shime: { roots: [60], g: .74, f: function () { var n = noise(SR, 79), q = 0; return norm(fade(make(.30, function (t, i) { q += (n[i] - q) * .62; return .8 * Math.sin(PI2 * (392 * t + .8 * (1 - Math.exp(-t * 60)))) * Math.exp(-t * 30) + .5 * Math.sin(PI2 * 641 * t) * Math.exp(-t * 42) + .25 * Math.sin(PI2 * 978 * t) * Math.exp(-t * 60) + (n[i] * .5 + q * .5) * .55 * Math.exp(-t * 95); }), .0004, .06)); } },
    kane: { roots: [60], g: .44, f: function () { return norm(fade(tone(1, .5, [[1890, .8, 12], [2730, .6, 15], [3940, .5, 20], [5210, .35, 28], [6890, .22, 40]]), .0004, .12)); } },
    hyo: { roots: [60], g: .62, f: function () { var n = noise(4000, 81); return norm(fade(make(.22, function (t, i) { return Math.sin(PI2 * 1720 * t) * Math.exp(-t * 52) + .7 * Math.sin(PI2 * 2510 * t) * Math.exp(-t * 70) + .3 * Math.sin(PI2 * 980 * t) * Math.exp(-t * 44) + (i < 4000 ? n[i] * .5 * Math.exp(-t * 420) : 0); }), .0003, .05)); } },
    // 小鼓：ポン（打ったあと、ひもをゆるめて、高さがすっと下がる）と、タ
    tsu: { roots: [60], g: .82, f: function () { var n = noise(6000, 83), q = 0, p = 0; return norm(fade(make(.62, function (t, i) { var f = 262 + 92 * Math.exp(-t * 16) - 34 * Math.min(1, t / .25); p += PI2 * f / SR; if (i < 6000) q += (n[i] - q) * .4; return Math.sin(p) * Math.exp(-t * 7.5) + .34 * Math.sin(1.98 * p) * Math.exp(-t * 13) + (i < 6000 ? q * .55 * Math.exp(-t * 130) : 0); }), .0006, .15)); } },
    tsk: { roots: [60], g: .6, f: function () { var n = noise(5000, 87), q = 0; return norm(fade(make(.15, function (t, i) { q += ((n[i] || 0) - q) * .7; return .9 * Math.sin(PI2 * 780 * t) * Math.exp(-t * 60) + .5 * Math.sin(PI2 * 1310 * t) * Math.exp(-t * 85) + q * .8 * Math.exp(-t * 150); }), .0003, .04)); } },
    dora: { roots: [60], g: .58, f: function () { var n = noise(SR * 5, 91), q = 0, P = [187, 243, 311, 398, 467, 583, 719, 866, 1040, 1310, 1630, 2050, 2600]; return norm(fade(make(4.6, function (t, i) { var s = 0, k; for (k = 0; k < P.length; k++) s += Math.sin(PI2 * P[k] * t + k * 1.3) * Math.exp(-t * (.7 + k * .16)) * Math.min(1, t / (.01 + k * .02)) * (k < 4 ? .8 : .6); q += (n[i] - q) * .5; return s + q * 1.6 * Math.min(1, t / .06) * Math.exp(-t * 2.6); }), .002, 1.6)); } }
  };
  Object.keys(INS).forEach(function (k) { INS[k].a = {}; });
  /** 楽器 k の、もとの高さ r の音 */
  function raw(k, r) { var I = INS[k]; if (!I.a[r]) I.a[r] = I.f(r); return I.a[r]; }
  function near(k, m) { var R = INS[k].roots, b = R[0], i; for (i = 1; i < R.length; i++) if (Math.abs(R[i] - m) < Math.abs(b - m)) b = R[i]; return b; }
  var ALL = []; Object.keys(INS).forEach(function (k) { INS[k].roots.forEach(function (r) { ALL.push([k, r]); }); });
  T.SONG = { TR: TR, INS: INS, ALL: ALL, raw: raw, near: near, SR: SR, hz: hz, noise: noise, kit: { make: make, fade: fade, norm: norm, tone: tone, string: string, saws: saws, vow: vow, pipe: pipe }, ins: function (l) { return l.replace(/\d$/, ''); }, PIT: /^(odai|taiko|shime|kane|hyo|tsu|tsk|dora)$/ };

  // 確かめ用：曲を、左右の波にする
  T.renderSong = function (id, sec, from, heat, only, tat) {
    var R = TR[id], B = 240 / R.bpm, n = Math.round(sec * SR), l = new Float32Array(n), r = new Float32Array(n), b, big = 0, cnt = 0, lead = R.lead || 0; function bar(nb, t0) { R.f(nb, function (la, q, m, v, d) {
      if (only && only !== la) return; var Y = R.lay[la]; if (!Y) throw new Error(id + ' ' + la); var k = la.replace(/\d$/, ''), I = INS[k]; if (!I) throw new Error(k); cnt++; if (!T.SONG.PIT.test(k)) m += R.tr || 0; var ro = near(k, m), a = raw(k, ro), st = Math.pow(2, (m - ro) / 12), at = Math.round((t0 + q * 60 / R.bpm) * SR), Ln = I.sus ? Math.round((d * 60 / R.bpm + .22) * SR) : 1e9, g = v * I.g * Y[0] * ((Y[3] & 1) ? .2 + .8 * (heat || 0) : 1) * ((Y[3] & 2) ? tat : (Y[3] & 4) ? 1 - tat : (Y[3] & 8) ? .42 + .58 * tat : 1) * R.g, pan = (Y[1] + 1) * Math.PI / 4, gl = Math.cos(pan) * 1.414 * g, gr = Math.sin(pan) * 1.414 * g, i, rl = Math.round(.22 * SR); for (i = 0; i < Ln && at + i < n; i++) { if (at + i < 0) continue; var p = i * st, j = Math.floor(p); if (j + 1 >= a.length) break; var s = (a[j] * (1 - p + j) + a[j + 1] * (p - j)) * (I.sus && i > Ln - rl ? (Ln - i) / rl : 1); l[at + i] += s * gl; r[at + i] += s * gr; } });
    } if (lead && !from) bar(-1, 0); for (b = 0; lead + b * B < sec; b++) { var nb = b + (from || 0); if (nb >= R.n) { if (R.from === undefined) break; nb = R.from + (nb - R.from) % (R.n - R.from); } bar(nb, lead + b * B); } return { l: l, r: r, sr: SR, notes: cnt };
  };
})(typeof window !== 'undefined' ? window : globalThis);


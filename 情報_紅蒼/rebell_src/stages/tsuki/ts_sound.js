// 第6章 第5話「あしたの月」：音。up_sound.js（効果音の道具と、鳴らし方）に、この話の 曲・効果音・まわりの音を足す。外のファイルは使わない
//   曲は 一つ、編曲は 二つ。紅の夜（箏・低い弦・電子の音・和太鼓）と、蒼の昼（ギター・木琴・笛）が、いつも 同じ ふしを 同時に 進んでいて、人を入れかえると 聞こえる方が かわる
//   ロ短調とニ長調・1 分 132 拍・16 小節＋8 小節。画面に 二つの時が ならぶ時は、左右の 広さのぶんだけ、左右から 両方が 聞こえる
//   A.music(名前)：title open mid look toki0 toki1 rail moon moon2 moon3 end と、走っている時の a b c d toki toki2 toki3。null で止める ／ A.when(0 夜〜1 昼, すぐ) ／ A.flow(k, v)：展望所の手すりで、昼を夜へ 進める ／ UP.renderTsuki(名前, 秒, 何小節めから, 0 夜〜1 昼)：確かめ用
//   楽器の作り方と 曲を鳴らす仕組みは、第3・4話（si_sound.js・ka_sound.js）の写しを 広げた物
(function (G) {
  'use strict';
  var UP = G.UP, PI = Math.PI, TAU = PI * 2, cl = UP.cl, sm = UP.sm, lerp = UP.lerp, SR = 32000;
  function hz(m) { return 440 * Math.pow(2, (m - 69) / 12); }

  // ================= 楽器 =================
  function noise(n, s) { var a = new Float32Array(n), i; s = s || 7; for (i = 0; i < n; i++) { s = (s * 16807) % 2147483647; a[i] = s / 1073741823.5 - 1; } return a; }
  function ks(f, sec, bright, pos, decay, damp) { var n = Math.round(SR * sec), o = new Float32Array(n), P = SR / f, N = Math.floor(P), fr = P - N, L = N + 2, d = noise(L, 91), i, q = 0, w = 0; for (i = 0; i < L; i++) { q += (d[i] - q) * bright; d[i] = q; } var e = d.slice(), k = Math.max(1, Math.round(L * pos)); for (i = 0; i < L; i++) d[i] = e[i] - e[(i + L - k) % L] * .85; var y1 = 0; damp = damp || .5; for (i = 0; i < n; i++) { var a = d[w], b = d[(w + 1) % L], v = a * (1 - fr) + b * fr, u = decay * ((1 - damp) * v + damp * y1); y1 = v; o[i] = v; d[w] = u; w = (w + 1) % L; } return o; }
  function fade(a, at, rl) { var n = a.length, A = Math.round(at * SR), Q = Math.round(rl * SR), i; for (i = 0; i < A; i++) a[i] *= i / A; for (i = 0; i < Q && i < n; i++) a[n - 1 - i] *= i / Q; return a; }
  function norm(a, v) { var m = 0, i; for (i = 0; i < a.length; i++) m = Math.max(m, Math.abs(a[i])); m = (v || 1) / (m || 1); for (i = 0; i < a.length; i++) a[i] *= m; return a; }
  function make(sec, f) { var n = Math.round(SR * sec), a = new Float32Array(n), i; for (i = 0; i < n; i++) a[i] = f(i / SR, i); return a; }
  function fat(a, k) { var m = Math.tanh(k), i; for (i = 0; i < a.length; i++) a[i] = Math.tanh(a[i] * k) / m; return a; }      // はじいた 頭だけが とがらないように、まるめる
  function saw(p) { return 2 * (p - Math.floor(p + .5)); }
  function saws(m, D, sec) { var n = Math.round(SR * sec), a = new Float32Array(n), i, j, f, p; for (j = 0; j < D.length; j++) { f = hz(m + D[j][0]) / SR; p = j * .37; for (i = 0; i < n; i++) { p += f; if (p > 1) p -= 1; a[i] += (2 * p - 1) * D[j][1]; } } return a; }
  // 声の ひびき：三つの山だけを 通す
  function forms(a, F) { var o = new Float32Array(a.length); F.forEach(function (q) { var r = Math.exp(-PI * q[1] / SR), c = 2 * r * Math.cos(TAU * q[0] / SR), d = -r * r, y1 = 0, y2 = 0, i, y; for (i = 0; i < a.length; i++) { y = a[i] * (1 - r) + c * y1 + d * y2; y2 = y1; y1 = y; o[i] += y * q[2]; } }); return o; }
  var INS = {
    orgel: { root: 79, g: .34, f: function () { var f = hz(79) * TAU, n = noise(400, 3); return fade(make(2.4, function (t, i) { return .74 * Math.sin(f * t) * Math.exp(-t * 2.2) + .20 * Math.sin(f * 2.0 * t + .3) * Math.exp(-t * 3.4) + .15 * Math.sin(f * 5.93 * t) * Math.exp(-t * 13) + (i < 400 ? n[i] * .10 * Math.exp(-i / 50) : 0); }), .0015, .5); } },
    pf: { root: 69, g: .46, f: function () { var f = hz(69), n = noise(700, 29), A = [1, .62, .40, .26, .15, .10, .07, .05], H = A.map(function (a, h) { h++; return [a, TAU * f * h * Math.sqrt(1 + .00042 * h * h), 1.25 + .62 * h]; }); return norm(fade(make(3.0, function (t, i) { var s = 0, h; for (h = 0; h < 8; h++) s += H[h][0] * Math.sin(H[h][1] * t) * (.72 * Math.exp(-t * H[h][2] * 1.5) + .28 * Math.exp(-t * H[h][2] * .42)); return s + (i < 700 ? n[i] * .22 * Math.exp(-i / 110) : 0); }), .0018, .6)); } },
    fue: { root: 79, g: .30, sus: 1, f: function () { var f = hz(79) * TAU, n = noise(Math.round(SR * 3.4), 13), q = 0, p = 0; return norm(fade(make(3.4, function (t, i) { var v = .006 * sm(.24, .7, t) * Math.sin(TAU * 5.6 * t) - .035 * Math.exp(-t * 34); p += f * (1 + v) / SR; q += (n[i] - q) * .40; var b = .13 + .26 * Math.exp(-t * 20); return Math.sin(p) + .42 * Math.sin(2 * p + .4) + .22 * Math.sin(3 * p + 1) + .08 * Math.sin(4 * p) + q * b; }), .028, .2)); } },
    fl: { root: 78, g: .34, sus: 1, f: function () { var f = hz(78) * TAU, n = noise(Math.round(SR * 3.0), 17), q = 0, p = 0; return norm(fade(make(3.0, function (t, i) { var v = .0042 * sm(.16, .55, t) * Math.sin(TAU * 5.2 * t); p += f * (1 + v) / SR; q += (n[i] - q) * .30; var b = .10 + .18 * Math.exp(-t * 15); return Math.sin(p) + .27 * Math.sin(2 * p + .4) + .12 * Math.sin(3 * p + 1) + q * b; }), .040, .2)); } },
    lead: { root: 66, g: .26, sus: 1, f: function () { var f = hz(66) / SR, p = 0, p2 = .31, p3 = .17, q = 0, w = 0; return norm(fade(make(3.0, function (t) { var v = 1 + .0052 * sm(.20, .55, t) * Math.sin(TAU * 5.5 * t) - .022 * Math.exp(-t * 46), k = .20 + .34 * Math.exp(-t * 9), x; p += f * v; p2 += f * v * 1.0062; p3 += f * v * 2; x = .58 * saw(p) + .46 * saw(p2) + .16 * saw(p3); q += (x - q) * k; w += (q - w) * k; return w; }), .006, .2)); } },
    spad: { root: 67, g: .21, sus: 1, f: function () { var a = saws(67, [[-.08, 1], [0, 1], [.07, 1], [12.03, .25]], 3.8), i, q = 0, w = 0; for (i = 0; i < a.length; i++) { q += (a[i] - q) * .10; w += (q - w) * .10; a[i] = w; } return norm(fade(a, .30, .8)); } },
    sora: { root: 67, g: .20, sus: 1, f: function () { var a = saws(67, [[-.05, 1], [.06, 1], [12.02, .5], [19.0, .16]], 3.8), i, q = 0, w = 0, z = 0; for (i = 0; i < a.length; i++) { q += (a[i] - q) * .16; w += (q - w) * .16; z += (w - z) * .012; a[i] = w - z * .9; } return norm(fade(a, .22, .8)); } },
    koe: { root: 69, g: .34, sus: 1, f: function () { var a = forms(saws(69, [[-.09, 1], [.02, 1], [.10, 1], [-.03, .8]], 4.2), [[760, 110, 1], [1180, 130, .55], [2750, 220, .16], [3500, 260, .07]]); return norm(fade(a, .55, 1.0)); } },
    koto: { root: 69, g: .60, f: function () { var a = ks(hz(69), 2.0, .86, .11, .9972, .46), n = noise(400, 5); for (var i = 0; i < 400; i++) a[i] += n[i] * .30 * Math.exp(-i / 55); return fade(fat(norm(a), 3.2), .001, .5); } },
    gut: { root: 64, g: .62, f: function () { var a = ks(hz(64), 2.0, .46, .20, .9976, .52), n = noise(260, 8); for (var i = 0; i < 260; i++) a[i] += n[i] * .12 * Math.exp(-i / 40); return fade(fat(norm(a), 2.0), .0012, .5); } },
    mar: { root: 74, g: .52, f: function () { var f = hz(74) * TAU; return fade(make(.9, function (t) { return .86 * Math.sin(f * t) * Math.exp(-t * 6.5) + .30 * Math.sin(f * 3.93 * t) * Math.exp(-t * 22) + .10 * Math.sin(f * 9.2 * t) * Math.exp(-t * 60); }), .001, .1); } },
    rbass: { root: 40, g: .30, f: function () { var f = hz(40), q = 0, w = 0; return norm(fade(make(.8, function (t) { var x = .8 * saw(f * t) + .6 * Math.sin(TAU * f * t) + .3 * saw(f * 1.004 * t), k = .035 + .20 * Math.exp(-t * 13); q += (x - q) * k; w += (q - w) * k; return Math.tanh(w * 1.7) * Math.exp(-t * 2.6) + (t < .006 ? .3 * (1 - t / .006) : 0); }), .002, .2)); } },
    wbass: { root: 43, g: .44, f: function () { var f = hz(43) * TAU; return fade(make(1.8, function (t) { return (Math.sin(f * t) + .42 * Math.sin(2 * f * t) * Math.exp(-t * 3.4) + .22 * Math.sin(3 * f * t) * Math.exp(-t * 8) + .08 * Math.sin(5 * f * t) * Math.exp(-t * 15)) * Math.exp(-t * 1.5) * .74; }), .004, .4); } },
    kick: { root: 60, g: .74, f: function () { return fade(make(.34, function (t) { return Math.sin(TAU * (47 * t + 7.6 * (1 - Math.exp(-t * 25)))) * Math.exp(-t * 11) + .22 * Math.sin(TAU * 1700 * t) * Math.exp(-t * 260); }), .001, .06); } },
    sn: { root: 60, g: .38, f: function () { var n = noise(Math.round(SR * .3), 23), q = 0; return norm(fade(make(.28, function (t, i) { q += (n[i] - q) * .55; return (n[i] * .5 + q * .15) * Math.exp(-t * 19) + .55 * Math.sin(TAU * 186 * t) * Math.exp(-t * 26); }), .001, .05)); } },
    hh: { root: 60, g: .30, f: function () { var n = noise(Math.round(SR * .1), 41), p = 0, q = 0; return norm(fade(make(.075, function (t, i) { var h = n[i] - p; p = n[i]; q += (h - q) * .85; return q * Math.exp(-t * 62); }), .0008, .02)); } },
    sk: { root: 60, g: .22, f: function () { var n = noise(Math.round(SR * .14), 53), p = 0, q = 0; return norm(fade(make(.12, function (t, i) { var h = n[i] - p; p = n[i]; q += (h - q) * .62; return q * sm(0, .022, t) * Math.exp(-t * 34); }), .004, .03)); } },
    cas: { root: 60, g: .34, f: function () { var n = noise(700, 61); return norm(fade(make(.11, function (t, i) { return Math.sin(TAU * 1180 * t) * Math.exp(-t * 62) + .6 * Math.sin(TAU * 1930 * t) * Math.exp(-t * 90) + (i < 700 ? n[i] * .5 * Math.exp(-i / 60) : 0); }), .0006, .02)); } },
    tk: { root: 60, g: .76, f: function () { var n = noise(Math.round(SR * .9), 77), q = 0; return norm(fade(make(.85, function (t, i) { q += (n[i] - q) * .12; return Math.sin(TAU * (66 * t + 3.8 * (1 - Math.exp(-t * 17)))) * Math.exp(-t * 4.8) + .36 * Math.sin(TAU * 139 * t) * Math.exp(-t * 9) + q * 1.3 * Math.exp(-t * 38); }), .001, .2)); } },
    cy: { root: 60, g: .24, f: function () { var n = noise(Math.round(SR * 2.2), 97), p = 0, q = 0, z = 0; return norm(fade(make(2.1, function (t, i) { var h = n[i] - p; p = n[i]; q += (h - q) * .72; z = .25 * (Math.sin(TAU * 3170 * t) + Math.sin(TAU * 4210 * t) + Math.sin(TAU * 5330 * t)); return (q + z * .3) * (.75 * Math.exp(-t * 2.4) + .25 * Math.exp(-t * 9)); }), .001, .6)); } },
    suzu: { root: 86, g: .20, f: function () { var f = hz(86) * TAU; return fade(make(2.6, function (t) { return .7 * Math.sin(f * t) * Math.exp(-t * 2.1) + .3 * Math.sin(f * 2.756 * t) * Math.exp(-t * 4.6) + .16 * Math.sin(f * 5.4 * t) * Math.exp(-t * 11) + .25 * Math.sin(f * 1.004 * t) * Math.exp(-t * 1.6); }), .002, .5); } },
    tick: { root: 72, g: .40, f: function () { var n = noise(500, 19); return norm(fade(make(.20, function (t, i) { return .8 * Math.sin(TAU * 2350 * t) * Math.exp(-t * 58) + .45 * Math.sin(TAU * 3710 * t) * Math.exp(-t * 80) + .30 * Math.sin(TAU * 610 * t) * Math.exp(-t * 34) + (i < 500 ? n[i] * .5 * Math.exp(-i / 34) : 0); }), .0005, .04)); } }
  }, DRUM = { kick: 1, sn: 1, hh: 1, sk: 1, cas: 1, cy: 1 };
  function raw(k) { var I = INS[k]; if (!I.a) I.a = I.f(); return I; }

  // ================= 楽譜 =================
  // 和音（低い音, 三つの音）。夜は 濃く、昼は 同じ低い音の上で すきとおる形
  var CN = { Bm: [35, 59, 62, 66], G: [43, 59, 62, 67], D: [38, 62, 66, 69], A: [45, 61, 64, 69], Em: [40, 59, 64, 67], Fs: [42, 58, 61, 66], Fm: [42, 61, 64, 69], As: [45, 62, 64, 69] };
  var CD = { Bm: [35, 57, 62, 66], G: [43, 59, 62, 69], D: [38, 64, 66, 69], A: [45, 59, 64, 69], Em: [40, 59, 62, 67], Fs: [42, 58, 61, 64], Fm: [42, 61, 64, 69], As: [45, 62, 64, 69] };
  var SONG = 'Bm G D A Bm G Em Fs G A Fm Bm Em Fm G A G A Bm D Em Fm G As'.split(' '), BTL = 'Bm Bm G Fs Bm D Em Fs G A Fm Bm Em Fs G Fs'.split(' ');
  // ふし（24 小節）。[拍, 高さ, 長さ]。走る 3・3・2 の はずみで はじまり、9 小節めから 空へ ひらく。17 小節めからは、長い音
  var ML = [
    [[0, 78, .75], [.75, 83, .75], [1.5, 81, .5], [2, 78, 1.5], [3.5, 76, .5]], [[0, 74, 1.5], [1.5, 76, .5], [2, 78, 1.5], [3.5, 76, .5]], [[0, 78, .75], [.75, 81, .75], [1.5, 86, .5], [2, 85, 1], [3, 81, 1]], [[0, 81, 1.5], [1.5, 78, .5], [2, 76, 2]],
    [[0, 78, .75], [.75, 83, .75], [1.5, 85, .5], [2, 86, 1.5], [3.5, 85, .5]], [[0, 83, 1.5], [1.5, 81, .5], [2, 79, 1], [3, 78, .5], [3.5, 76, .5]], [[0, 79, 1], [1, 78, .5], [1.5, 76, .5], [2, 74, 1], [3, 76, 1]], [[0, 78, 1.5], [1.5, 73, .5], [2, 78, 2]],
    [[0, 86, 1.5], [1.5, 83, .5], [2, 86, .5], [2.5, 88, .5], [3, 86, 1]], [[0, 85, 1.5], [1.5, 81, .5], [2, 85, .5], [2.5, 86, .5], [3, 85, 1]], [[0, 81, 1.5], [1.5, 78, .5], [2, 81, .5], [2.5, 83, .5], [3, 85, 1]], [[0, 83, 2], [2.5, 78, .5], [3, 81, .5], [3.5, 83, .5]],
    [[0, 79, 1.5], [1.5, 78, .5], [2, 76, .5], [2.5, 78, .5], [3, 79, 1]], [[0, 81, 1.5], [1.5, 78, .5], [2, 76, .5], [2.5, 73, .5], [3, 76, 1]], [[0, 74, 1], [1, 76, .5], [1.5, 78, .5], [2, 79, 1], [3, 81, 1]], [[0, 76, 1.5], [1.5, 78, .5], [2, 81, 2]],
    [[0, 78, 3], [3, 81, 1]], [[0, 76, 3], [3, 73, 1]], [[0, 74, 2], [2, 78, 2]], [[0, 81, 3], [3, 78, 1]], [[0, 83, 2], [2, 79, 2]], [[0, 81, 2], [2, 85, 2]], [[0, 86, 2], [2, 83, 1], [3, 86, 1]], [[0, 88, 2.5], [2.5, 85, .5], [3, 81, 1]] ];
  // 時守との たたかい（16 小節）。低い所で 同じ はずみを くりかえし、9 小節めで、走っていた時の ふしが 顔を出す
  var MT = [
    [[0, 71, .75], [.75, 74, .75], [1.5, 78, .5], [2, 77, 1], [3, 78, 1]], [[0, 83, 1.5], [1.5, 81, .5], [2, 78, 2]], [[0, 79, .75], [.75, 78, .75], [1.5, 74, .5], [2, 71, 1], [3, 74, 1]], [[0, 73, 1.5], [1.5, 74, .5], [2, 73, 2]],
    [[0, 71, .75], [.75, 74, .75], [1.5, 78, .5], [2, 83, 1], [3, 85, 1]], [[0, 86, 1.5], [1.5, 85, .5], [2, 81, 2]], [[0, 79, .75], [.75, 83, .75], [1.5, 79, .5], [2, 76, 1], [3, 79, 1]], [[0, 78, 1.5], [1.5, 82, .5], [2, 85, 2]],
    ML[8], ML[9], ML[10], ML[11], ML[12], [[0, 78, 1.5], [1.5, 82, .5], [2, 85, 1], [3, 82, 1]], [[0, 86, 1], [1, 83, 1], [2, 79, 1], [3, 78, 1]], [[0, 78, 2], [2, 82, 2]] ];
  // 層の大きさ。頭の字が n ＝ 夜だけ、d ＝ 昼だけ、c ＝ どちらでも。数は、楽器ごとの ねらいの大きさ（dB）から 出した物（夜と昼が、同じ大きさに 聞こえるように）
  var LY = {
    title: { corg: 1.179, cpad: .557, nkoto: 1.236, dgut: .346, csuzu: 1.354 },
    open: { cpad: .496, nkoto: 1.101, dgut: .369, corg: .839, csuzu: 1.207 },
    mid: { cpf: 1.178, dgut: .384, cpad: .421, nkoto: .852, dfl: .573, csuzu: .933 },
    look: { corg: 1.051, cpad: .534, dgut: .327, nkoto: .982, csuzu: 1.076 },
    a: { nkick: .834, nsn: 1.545, nhh: .912, nbass: .641, nkoto: .665, npad: .46, nlead: 1.128, dkick: .681, dcas: 1.555, dsk: .763, dbass: .555, dgut: .333, dmar: .527, dpad: .554, dfl: .576, ccy: 1.622 },
    b: { nkick: .804, nsn: 1.734, nhh: .835, nbass: .679, nkoto: .665, npad: .487, nlead: 1.195, nfue: .335, dkick: .683, dcas: 1.647, dsk: .856, dbass: .587, dgut: .333, dmar: .592, dpad: .587, dfl: .529, ccy: 1.718, csuzu: .622 },
    c: { nkick: .852, nsn: 1.836, nhh: .885, nbass: .719, nkoto: .628, npad: .516, nlead: 1.195, nfue: .421, dkick: .767, dcas: 1.745, dsk: .907, dbass: .622, dgut: .333, dmar: .627, dpad: .622, dfl: .561, ctk: .575, ccy: 1.82, csuzu: .622 },
    d: { nkick: .902, nsn: 1.791, nhh: .937, nbass: .762, nkoto: .628, npad: .579, nlead: 1.265, nfue: .531, dkick: .812, dcas: 1.848, dsk: .96, dbass: .659, dgut: .353, dmar: .664, dpad: .698, dfl: .553, ctk: .513, ccy: 1.928, corg: .58, csuzu: .784 },
    toki0: { cpad: .885, ctick: 1.583, ctk: 1.431 },
    toki: { nkick: .83, nsn: 1.691, nhh: .787, nbass: .705, nkoto: .583, npad: .527, nlead: 1.187, dkick: .774, dcas: 1.692, dsk: .808, dbass: .598, dgut: .333, dmar: .662, dpad: .622, dfl: .489, ctk: .665, ctick: 1.059, ccy: 1.671 },
    toki1: { cpad: .523, cpf: 1.208, csuzu: .929 },
    rail: { cpad: .502, dgut: .406, dfl: .572, nkoto: .894, norg: 1.024, ckoe: .459 },
    moon: { cpad: .696, cfue: .748, ckoe: .739, ctk: 1.238, csuzu: 1.274 },
    moon2: { cpad: .844, cfue: .88, ckoe: .901, cpf: .692, cbass: 1.161, ctk: 1.232, nkoto: .692, corg: .693, csuzu: 1.46, ccy: 2.213 },
    moon3: { cpad: 1.24, cfue: 1.03, ckoe: 1.23, cpf: 1.051, cbass: 1.398, ctk: 1.214, corg: 1.306, ccy: 2.163 },
    end: { corg: .966, cpad: .473, dgut: .342, nkoto: .852, cpf: .594, csuzu: .933 } };
  LY.toki2 = JSON.parse(JSON.stringify(LY.toki)); LY.toki2.nfue = .36; LY.toki2.ctick = 1.35; LY.toki3 = JSON.parse(JSON.stringify(LY.toki2)); LY.toki3.nfue = .50; LY.toki3.corg = .50; LY.toki3.ckoe = .52; LY.toki3.ctk = .84;
  // [1 分の拍, 組, はじまりの小節, くりかえす長さ]。同じ組の曲は、小節の頭で 切れ目なく つながる
  var SET = { title: [72, 0], open: [72, 0], mid: [76, 1, 16, 24], look: [72, 2], a: [132, 3], b: [132, 3], c: [132, 3], d: [132, 3], toki0: [66, 4], toki: [132, 5], toki2: [132, 5], toki3: [132, 5], toki1: [66, 6, 16, 8], rail: [76, 7, 8, 8], moon: [80, 8, 0, 8], moon2: [80, 8, 8, 8], moon3: [80, 8, 24, 99], end: [76, 9] };
  var NAME = []; Object.keys(LY).forEach(function (s) { Object.keys(LY[s]).forEach(function (l) { if (NAME.indexOf(l) < 0) NAME.push(l); }); });
  function amp(sc, l) { return LY[sc][l] || 0; }

  var FAST = /^(a|b|c|d|toki|toki2|toki3)$/;
  // 1 小節ぶん。put(層, 楽器, 拍, 高さ, 強さ, 長さ〔拍〕)。n = 何小節め、fresh = 曲が かわった 1 小節め
  function bar(n, sc, on, put, fresh) {
    var fight = /^toki[23]?$/.test(sc), N = fight ? BTL : SONG, i = n % N.length, M = fight ? MT : ML, nm = N[i], c = CN[nm], e = CD[nm], L = M[i], r = c[0], B = !fight && i >= 16, k;
    function tn(j) { return c[1 + j % 3] + 12 * Math.floor(j / 3); } function td(j) { return e[1 + j % 3] + 12 * Math.floor(j / 3); }
    if (!FAST.test(sc)) { calm(n, sc, on, put); return; }
    // ---- 夜 ----
    if (on('nkick')) { (B ? [0, 2.5] : sc === 'a' ? [0, 1.5, 2.5] : sc === 'b' ? [0, 1.5, 2, 3.5] : [0, 1, 2, 3]).forEach(function (q, j) { put('nkick', 'kick', q, 60, j ? .82 : 1, 1); }); if (!B && i % 4 === 3) put('nkick', 'kick', 3.75, 60, .6, 1); }
    if (on('nsn')) { (B && sc !== 'd' ? [2] : [1, 3]).forEach(function (q) { put('nsn', 'sn', q, 60, 1, 1); }); if (i % 8 === 7) [3.25, 3.5, 3.75].forEach(function (q, j) { put('nsn', 'sn', q, 60, .5 + j * .15, 1); }); else if (i % 4 === 1) put('nsn', 'sn', 3.75, 60, .34, 1); }
    if (on('nhh')) { k = sc === 'a' || B ? 8 : 16; for (var h = 0; h < k; h++) put('nhh', 'hh', h * 4 / k, 60, k === 8 ? (h % 2 ? .95 : .5) : [.8, .28, .95, .34][h % 4], 1); }
    if (on('nbass')) { (B ? [[0, 0, 1.4, 1], [1.5, 0, .5, .7], [2, 0, 1.4, .9], [3.5, 7, .5, .6]] : [[0, 0, .5, 1], [.5, 0, .5, .62], [1, 12, .5, .74], [1.5, 0, .5, .86], [2, 0, .5, .70], [2.5, 12, .5, .78], [3, 0, .5, .74], [3.5, 7, .5, .82]]).forEach(function (q) { var m = r + q[1]; put('nbass', 'rbass', q[0], m > 52 ? m - 12 : m, q[3], q[2]); }); }
    if (on('nkoto')) { [[0, 0], [.75, 2], [1.5, 1], [2, 3], [2.75, 4], [3.5, 2]].forEach(function (q, j) { put('nkoto', 'koto', q[0], tn(q[1] + (i % 2 ? 1 : 0)) + 12, j ? .66 : .92, 2); }); if (i % 4 === 3) [3, 3.25, 3.75].forEach(function (q, j) { put('nkoto', 'koto', q, tn(3 + j) + 12, .46 + j * .1, 1); }); }
    if (on('npad')) { [c[1], c[2], c[3] - 12].forEach(function (m) { put('npad', 'spad', 0, m, .8, 4.2); }); put('npad', 'spad', 0, r + 12, .8, 4.2); }
    if (on('nlead')) L.forEach(function (q) { put('nlead', 'lead', q[0], q[1] - 12, .92, q[2] * .94); });
    if (on('nfue')) L.forEach(function (q) { var g = q[2] >= 1.5 ? .06 : 0; if (g) put('nfue', 'fue', q[0], q[1] + 2, .3, .06); put('nfue', 'fue', q[0] + g, q[1], .80, q[2] - g); });
    // ---- 昼 ----
    if (on('dkick')) (sc === 'a' ? [0, 2.5] : B ? [0, 2] : [0, 1.5, 2.5]).forEach(function (q, j) { put('dkick', 'kick', q, 60, j ? .7 : .9, 1); });
    if (on('dcas')) { [1, 3].forEach(function (q) { put('dcas', 'cas', q, 60, .95, 1); }); if (!B) [1.75, 3.5].forEach(function (q) { put('dcas', 'cas', q, 60, .46, 1); }); if (i % 8 === 7) [3.25, 3.75].forEach(function (q) { put('dcas', 'cas', q, 60, .7, 1); }); }
    if (on('dsk')) for (k = 0; k < 16; k++) put('dsk', 'sk', k / 4, 60, [.9, .34, .62, .40][k % 4], 1);
    if (on('dbass')) (B ? [[0, 0, 2, 1], [2, 7, 1.5, .8], [3.5, 12, .5, .6]] : [[0, 0, 1.3, 1], [1.5, 0, .5, .72], [2, 7, .8, .86], [3, 12, .5, .70], [3.5, 7, .5, .66]]).forEach(function (q) { var m = r + q[1]; put('dbass', 'wbass', q[0], m > 52 ? m - 12 : m, q[3], q[2]); });
    if (on('dgut')) { [[0, 0], [.5, 1], [1, 2], [1.5, 3], [2, 1], [2.5, 2], [3, 3], [3.5, 2]].forEach(function (q, j) { put('dgut', 'gut', q[0], td(q[1]) + (q[1] === 3 ? 0 : 0), [.95, .58, .72, .80, .62, .74, .78, .60][j], 2); }); [0, 1.5].forEach(function (q) { put('dgut', 'gut', q + .02, td(1), .42, 2); put('dgut', 'gut', q + .04, td(2), .42, 2); }); }
    if (on('dmar')) for (k = 0; k < 16; k++) if ('x..x..x...x..x.x'.charAt(k) === 'x') put('dmar', 'mar', k / 4, td((k * 7 + i) % 5) + 12, k ? .56 : .74, .5);
    if (on('dpad')) { [e[1], e[2], e[3]].forEach(function (m) { put('dpad', 'sora', 0, m, .7, 4.2); }); put('dpad', 'sora', 0, e[2] + 12, .42, 4.2); }
    if (on('dfl')) { L.forEach(function (q) { put('dfl', 'fl', q[0], q[1], .9, q[2] * .96); if (sc !== 'a' && q[2] >= .5) put('dfl', 'mar', q[0], q[1], .42, 1); }); if (sc === 'd' || fight) L.forEach(function (q) { if (q[2] >= 1) put('dfl', 'fl', q[0], q[1] - 12, .34, q[2]); }); }
    // ---- どちらでも ----
    if (on('ctk')) { [[0, 1], [.75, .5], [1.5, .72], [2, .84], [3, .6]].forEach(function (q) { put('ctk', 'tk', q[0], 60, q[1], 1); }); if (i % 4 === 3) [3.25, 3.5, 3.75].forEach(function (q, j) { put('ctk', 'tk', q, 63 + j % 2 * 3, .5 + .12 * j, 1); }); if (fight && i % 8 === 7) [2, 2.25, 2.5, 2.75].forEach(function (q, j) { put('ctk', 'tk', q, 65 - j, .44 + .1 * j, 1); }); }
    if (on('ctick')) for (k = 0; k < 4; k++) put('ctick', 'tick', k, k % 2 ? 67 : 72, k % 2 ? .7 : 1, 1);
    if (on('ccy') && (fresh || i === 0 || B && i === 16 || i === 8)) put('ccy', 'cy', 0, 60, fresh ? 1 : .6, 1);
    if (on('csuzu')) put('csuzu', 'suzu', i % 2 ? 2.5 : .5, tn(2 + n % 2) + 24, .6, 2);
    if (on('corg')) L.forEach(function (q) { if (q[2] >= .75) put('corg', 'orgel', q[0], q[1] + 12, .8, 2); });
    if (on('ckoe') && fight && i >= 8) [c[1] + 12, c[2] + 12].forEach(function (m) { put('ckoe', 'koe', 0, m, .7, 4.1); });
  }
  // しずかな曲。走る時と 同じ ふしを、ゆっくり
  function calm(n, sc, on, put) {
    var i = n % 24, nm = SONG[i], c = CN[nm], e = CD[nm], r = c[0], L = ML[i], k, last = sc === 'moon3';
    function tn(j) { return c[1 + j % 3] + 12 * Math.floor(j / 3); } function td(j) { return e[1 + j % 3] + 12 * Math.floor(j / 3); }
    function low(v) { put('cpad', 'spad', 0, r + 12, v, 4.3); put('cpad', 'spad', 0, r + 19 > 59 ? r + 7 : r + 19, v * .6, 4.3); }
    function tune(l, k, oc, v, len) { L.forEach(function (q) { put(l, k, q[0], q[1] + oc, v, q[2] * (len || 1)); }); }
    if (sc === 'toki0') {      // 止まった時：一つの低い音と、時計の音だけ。八つごとに、ふしの はじめの三つの音が のぞく
      put('ctick', 'tick', 0, 72, 1, 1); put('ctick', 'tick', 1, 66, .66, 1); put('ctick', 'tick', 2, 72, .9, 1); put('ctick', 'tick', 3, 66, .60, 1);
      if (n % 2 === 0) { put('cpad', 'spad', 0, 47, .95, 8.4); put('cpad', 'spad', 0, 54, .60, 8.4); put('cpad', 'spad', 0, n % 8 === 6 ? 60 : n % 4 === 2 ? 61 : 59, .42, 8.4); } if (n % 4 === 0) put('ctk', 'tk', 0, 53, 1, 1); return; }
    if (last) {                // 光へ：ソ・ラ の和音から、はじめて レ の音へ 着く
      k = n - 24; if (k === 0) { c = CN.G; r = 43; L = [[0, 86, 1], [1, 83, .5], [1.5, 86, .5]]; [[0, CN.G], [2, CN.A]].forEach(function (q) { var d = q[1]; [d[1], d[2], d[3]].forEach(function (m) { put('cpad', 'spad', q[0], m, .9, 2.2); put('ckoe', 'koe', q[0], m + 12, .7, 2.2); }); put('cbass', 'wbass', q[0], d[0], 1, 2); put('cpad', 'spad', q[0], d[0] + 12, .9, 2.2); put('ctk', 'tk', q[0], 60, .9, 1); }); [2, 2.5, 3, 3.25, 3.5, 3.75].forEach(function (q, j) { put('ctk', 'tk', q, 60 + j, .34 + j * .1, 1); }); [[0, 86, 1.5], [1.5, 88, .5], [2, 85, 1], [3, 88, 1]].forEach(function (q) { put('cfue', 'fue', q[0], q[1], .9, q[2]); put('cpf', 'pf', q[0], q[1] - 12, .8, 2); }); return; }
      if (k > 3) return; c = CN.D; [62, 66, 69].forEach(function (m) { put('cpad', 'spad', 0, m, 1 - k * .18, 4.4); }); put('cpad', 'spad', 0, 50, 1 - k * .18, 4.4); [74, 78].forEach(function (m) { put('ckoe', 'koe', 0, m, .9 - k * .2, 4.4); });
      if (k === 1) { put('ccy', 'cy', 0, 60, 1, 1); put('ctk', 'tk', 0, 58, 1, 1); put('cbass', 'wbass', 0, 38, 1, 4); put('cfue', 'fue', 0, 86, .95, 4.4); [0, .5, 1, 1.5, 2, 2.5, 3, 3.5].forEach(function (q, j) { put('corg', 'orgel', q, [74, 78, 81, 86, 90, 93, 98, 102][j], .8 - j * .05, 2); }); [50, 62, 66, 69, 74].forEach(function (m, j) { put('cpf', 'pf', j * .03, m, .9, 4); }); } return; }
    if (on('cpad')) { [c[1], c[2], c[3] - 12].forEach(function (m) { put('cpad', 'spad', 0, sc === 'mid' || sc === 'end' || sc === 'look' ? m + (m < 57 ? 12 : 0) : m, .8, 4.3); }); low(.8); }
    if (on('nkoto')) (sc === 'rail' || sc === 'moon2' ? [[0, 0], [.5, 2], [1, 3], [1.5, 1], [2, 4], [2.5, 3], [3, 2], [3.5, 1]] : n % 2 ? [[0, 0], [1.5, 2], [2.5, 4]] : [[0, 0], [1.5, 3], [2.25, 2], [3, 4]]).forEach(function (q) { put('nkoto', 'koto', q[0], tn(q[1]) + 12, q[0] % 1 ? .56 : .8, 2); });
    if (on('dgut')) { [[0, 0], [.5, 1], [1, 2], [1.5, 3], [2, 2], [2.5, 1], [3, 3], [3.5, 2]].forEach(function (q, j) { if (sc === 'open' && j % 2) return; put('dgut', 'gut', q[0], td(q[1]), j ? .62 : .9, 2); }); put('dgut', 'gut', 0, r + (r < 42 ? 12 : 0), .8, 3); }
    if (on('corg') && !(sc === 'open' && (i < 4 || i % 4 > 1))) tune('corg', 'orgel', sc === 'moon2' ? 12 : 0, .85);
    if (on('norg')) tune('norg', 'orgel', 0, .85); if (on('dfl') && !(sc === 'mid' && (i >= 16 || i < 8))) tune('dfl', 'fl', 0, .8);
    if (on('cpf')) { if (sc === 'toki1') { L.forEach(function (q) { if (q[2] >= 2) put('cpf', 'pf', q[0], q[1] - 12, .8, 4); }); put('cpf', 'pf', 0, r + 12, .55, 4); put('cpf', 'pf', 2, c[2], .36, 2); } else { tune('cpf', 'pf', sc === 'moon2' ? -12 : sc === 'end' ? -12 : 0, .84); if (sc !== 'mid') put('cpf', 'pf', 0, r + 12, .6, 4); } }
    if (on('cfue')) L.forEach(function (q) { if (q[2] >= 1.5) put('cfue', 'fue', q[0], q[1] + 2 - (sc === 'moon' ? 12 : 0), .3, .09); put('cfue', 'fue', q[0] + (q[2] >= 1.5 ? .09 : 0), q[1] - (sc === 'moon' ? 12 : 0), .86, q[2]); });
    if (on('ckoe')) [c[1] + 12, c[2] + 12, c[3]].forEach(function (m, j) { if (sc !== 'moon' || n % 8 > 1) put('ckoe', 'koe', 0, m, j ? .6 : .8, 4.3); });
    if (on('cbass')) { put('cbass', 'wbass', 0, r, 1, 2.4); put('cbass', 'wbass', 2.5, r + 7 > 52 ? r : r + 7, .6, 1.4); }
    if (on('ctk')) { put('ctk', 'tk', 0, 56, n % 2 ? .55 : 1, 1); if (sc === 'moon2') { put('ctk', 'tk', 2, 60, .5, 1); put('ctk', 'tk', 2.75, 60, .36, 1); if (i % 8 === 7) [3, 3.25, 3.5, 3.75].forEach(function (q, j) { put('ctk', 'tk', q, 60 + j, .4 + .14 * j, 1); }); } }
    if (on('ccy') && i % 8 === 0) put('ccy', 'cy', 0, 60, .8, 1);
    if (on('csuzu') && n % 2) put('csuzu', 'suzu', 2.5, tn(3) + 12, .7, 2);
  }
  UP.TSUKISONG = { bar: bar, LY: LY, SET: SET, INS: INS, NAME: NAME, ML: ML, MT: MT, SONG: SONG, BTL: BTL, CN: CN, CD: CD };
  function share(l, w) { var c = l.charAt(0); return c === 'n' ? Math.cos(w * PI / 2) : c === 'd' ? Math.sin(w * PI / 2) : 1; }
  function at(sc, n) { var s = SET[sc]; return s[2] === undefined ? n : s[2] + n % s[3]; }
  UP.renderTsuki = function (sc, sec, from, w, solo) { var BT = 60 / SET[sc][0], n = Math.round(sec * SR), o = new Float32Array(n), b, i; for (b = 0; b * 4 * BT < sec; b++) bar(at(sc, b + (from || 0)), sc, function (l) { return amp(sc, l) * share(l, w || 0) > .02 && (!solo || solo === l); }, function (l, k, q, m, v, d) { if (!LY[sc][l] || solo && solo !== l) return; var I = raw(k), st = DRUM[k] ? 1 : Math.pow(2, (m - I.root) / 12), t0 = Math.round((b * 4 + q) * BT * SR), L = I.sus ? Math.round((d * BT + .16) * SR) : 1e9, g = v * I.g * amp(sc, l) * share(l, w || 0); for (i = 0; i < L && t0 + i < n; i++) { var p = i * st, j = Math.floor(p); if (j + 1 >= I.a.length) break; var e = I.sus && i > L - 5120 ? (L - i) / 5120 : 1; o[t0 + i] += (I.a[j] * (1 - p + j) + I.a[j + 1] * (p - j)) * g * e; } }, b === 0); return { a: o, sr: SR }; };

  // ================= 効果音 =================
  var tone = null;      // いま鳴っている和音の 音（n 番め）の高さ。曲が無い時は ニ長調
  UP.SOUND_MORE = function (Q) {
    var ns = Q.ns, tn = Q.tn, be = Q.be, ch = Q.ch, R = Q.R, Gn = Q.GN, rn = function (a) { return 1 + (Math.random() * 2 - 1) * a; }, PEN = [62, 64, 66, 69, 71];
    function add(n, g, f) { R[n] = f; Gn[n] = g; } function ct(n) { return tone ? tone(n) : hz(PEN[n % 5] + 12 * Math.floor(n / 5)); }
    // 入れかわり：昼へは 光が ひらく。夜へは すっと 沈む（紅と蒼の 動きの音は 鳴らさず、これ一つに する）
    R.swap = R.warp = function () { }; add('hiru', 7, function () { ns(0, .016, .24, .17, 'bandpass', 1500, 6800, 1.1); ch(0, [ct(4), ct(5), ct(7)], .026, .46, .055); tn(0, .004, .10, .07, 'sine', 420, 760); }); add('yoru', 5, function () { ns(0, .016, .30, .19, 'bandpass', 3600, 460, 1.1); ch(0, [ct(5), ct(4), ct(2)], .026, .52, .06); tn(0, .004, .22, .16, 'sine', 196, 98); });
    add('pita', 6, function (w, n) { n = Math.min(9, n || 1); be(0, ct(3 + n % 6), .8, .09); be(.05, ct(5 + n % 6), 1.0, .07); ns(0, .004, .07, .09, 'highpass', 5200, 8000); });
    // 敵
    add('hit', 7, function (w, n) { n = n || 1; ns(0, .002, .12, .34, 'bandpass', 4400, 1100, .9); tn(0, .001, .11, .32, 'sine', 220, 58); ns(.012, .001, .05, .20, 'highpass', 5200, 7200); be(.02, ct(2 + n), .45, .08); tn(0, .001, .22, .05, 'triangle', 523 * rn(.05), 494); });
    add('hitB', 7, function () { tn(0, .002, .36, .46, 'sine', 168, 36); ns(0, .002, .32, .34, 'bandpass', 3200, 380, .7); tn(0, .001, 1.3, .07, 'triangle', 392, 388); tn(0, .001, .9, .05, 'sine', 1046, 1030); ch(.05, [ct(3), ct(5), ct(7), ct(9)], .05, .9, .06); });
    add('kousaku', 4, function () { ns(0, .02, .7, .22, 'bandpass', 500, 5200, .7); tn(0, .01, .5, .12, 'sawtooth', 147, 294); ch(.02, [587, 740, 880, 1175, 1480, 1760], .045, .9, .08); tn(0, .003, .4, .34, 'sine', 120, 46); });
    add('warn', 7, function () { tn(0, .004, .08, .15, 'triangle', 740); tn(.10, .004, .15, .17, 'triangle', 988); be(.02, 1976, .3, .04); }); add('yari', 6, function () { ns(0, .01, .17, .34, 'bandpass', 900, 5600, 1); tn(0, .004, .13, .10, 'sawtooth', 190, 90); });
    add('yoroi', 5, function () { [392, 523, 659, 440, 587, 330].forEach(function (f, i) { var q = i * .055 + Math.random() * .02; tn(q, .001, .26, .07 - i * .006, 'triangle', f * rn(.03), f * .97); ns(q, .001, .05, .20 - i * .02, 'bandpass', 2600 * rn(.2), 1300, 1.2); }); tn(.02, .002, .2, .24, 'sine', 120, 50); });
    add('itai', 7, function (w) { tn(0, .002, .17, .32, 'sine', 230, 66); ns(0, .002, .13, .30, 'bandpass', 1900, 480, .9); tn(.008, .004, .12, .06, 'square', w ? 330 : 294, 147); });
    add('back', 5, function () { ns(0, .32, .26, .18, 'bandpass', 4400, 560, 1.4); tn(0, .30, .30, .06, 'triangle', 880, 220); ch(0, [1480, 1175, 880, 740, 587], .05, .22, .05); for (var i = 0; i < 6; i++) ns(.02 + i * .055, .001, .02, .16, 'bandpass', 3000 - i * 260, 1800, 2.4); });
    // 拾い物・旗・灯
    add('hi', 5, function () { be(0, 1175, .9, .09); be(.06, 1760, .8, .06); ns(0, .05, .5, .12, 'bandpass', 500, 2200, .8); ch(.10, [587, 740, 880], .05, 1.0, .06); }); add('hagaki', 6, function () { ns(0, .004, .06, .18, 'highpass', 2600, 5600); ch(.02, [ct(5), ct(7)], .06, .6, .08); }); add('hagaki2', 5, function () { ns(0, .004, .08, .2, 'highpass', 2600, 5600); ch(.02, [880, 1175, 1480, 1760, 2349], .07, 1.0, .08); });
    add('tsuku', 3, function () { ch(0, [587, 740, 880, 1175, 1480], .11, 1.6, .09); ns(0, .1, 1.0, .07, 'bandpass', 900, 2600, .7); });
    // 止まった時（追ってくる 灰色）・時守
    add('nami', 4, function () { ns(0, 1.0, 2.0, .46, 'lowpass', 220, 760); tn(0, .9, 1.8, .24, 'sine', 42, 62); tn(.2, 1.1, 1.4, .06, 'sawtooth', 73, 78); for (var i = 0; i < 12; i++) ns(.1 + i * (.24 - i * .009), .001, .03, .08 + i * .01, 'bandpass', i % 2 ? 2300 : 3100, 2000, 5); });
    add('kane', 4, function () { tn(0, .004, 3.0, .26, 'sine', 98, 97.6); tn(0, .004, 2.8, .15, 'sine', 196.8, 196); tn(0, .003, 2.2, .12, 'sine', 198.6, 198); tn(0, .003, 1.8, .09, 'sine', 262, 261); tn(0, .002, 1.3, .07, 'sine', 392.5, 391); tn(0, .002, .8, .05, 'sine', 541, 538); tn(0, .001, .3, .04, 'triangle', 1090, 1070); ns(0, .002, .07, .20, 'bandpass', 1700, 800, 1); });
    add('tame', 5, function () { tn(0, .5, .22, .13, 'sawtooth', 55, 123); ns(0, .5, .2, .16, 'bandpass', 300, 2000, 1.2); for (var i = 0; i < 6; i++) ns(i * .09, .001, .025, .14, 'bandpass', 2300 + i * 200, 2000, 4); }); add('hariT', 5, function () { tn(0, .001, .05, .12, 'square', 1200, 860); ns(0, .002, .06, .28, 'bandpass', 2600, 1500, 2); tn(.05, .45, .18, .09, 'sawtooth', 98, 208); be(.02, 1568, .7, .04); });
    add('hari', 6, function () { ns(0, .07, .36, .42, 'bandpass', 480, 4200, .8); tn(0, .04, .36, .20, 'sine', 150, 48); tn(.02, .03, .3, .05, 'sawtooth', 311, 130); }); add('wa', 6, function (w, k) { tn(0, .003, .55, .38, 'sine', 96, 38); ns(0, .01, .55, .20, 'bandpass', k ? 2000 : 1000, 300, .8); be(0, k ? 880 : 587, 1.0, .07); be(.01, k ? 1318 : 880, .8, .04); });
    add('shin', 5, function () { ch(0, [1175, 1760, 2349], .05, 1.0, .06); [0, .42, .84].forEach(function (q) { tn(q, .006, .16, .34, 'sine', 74, 46); tn(q + .15, .006, .14, .22, 'sine', 66, 44); }); });
    add('owari', 3, function () { tn(0, .004, 3.1, .28, 'sine', 98, 96); tn(0, .004, 2.6, .14, 'sine', 196, 194); ns(0, .002, .5, .3, 'bandpass', 2600, 260, .7); ch(.25, [1760, 1480, 1175, 880, 740, 587], .15, 1.5, .06); ns(.3, 1.2, 1.4, .13, 'bandpass', 460, 4400, .7); });
    // 場面
    add('toki', 4, function () { ch(0, [1480, 1760, 2217, 2637], .10, 1.3, .045); ns(0, .25, .9, .07, 'bandpass', 1200, 4200, 1.2); tn(0, .3, 1.0, .05, 'sine', 370, 740); }); add('surinuke', 5, function () { ns(0, .10, .6, .15, 'bandpass', 2600, 640, 1.8); tn(0, .05, .8, .07, 'sine', 1480, 700); tn(.02, .05, .8, .05, 'sine', 1556, 740); });
    add('oku', 7, function () { tn(0, .002, .07, .22, 'sine', 190, 110); ns(0, .004, .06, .14, 'lowpass', 900, 300); }); add('toru', 6, function () { ns(0, .01, .09, .13, 'bandpass', 900, 1900, .8); ch(.05, [1175, 1760], .07, .9, .05); }); add('kamu', 7, function () { ns(0, .004, .05, .20, 'bandpass', 1500, 700, 1); ns(.07, .004, .09, .15, 'bandpass', 900, 380, .9); ns(.34, .004, .05, .10, 'bandpass', 1200, 600, 1); });
    add('kie', 4, function () { ns(0, .3, 1.5, .12, 'bandpass', 1900, 280, .8); ch(.05, [1480, 1175, 880, 740, 587, 440], .24, 1.3, .05); }); add('scope', 6, function () { ns(0, .001, .05, .30, 'bandpass', 2300, 900, 1.4); tn(0, .001, .05, .07, 'square', 620, 400); ns(.13, .004, .12, .18, 'bandpass', 1200, 700, 2); tn(.13, .002, .09, .14, 'sine', 180, 90); });
    add('hitotsu', 3, function () { tn(0, .02, 2.0, .28, 'sine', 73.4, 73.4); tn(0, .02, 1.6, .10, 'sine', 146.8, 146.8); ch(0, [587, 740, 880, 1175, 1480], .05, 2.2, .06); ns(0, .2, 1.5, .11, 'bandpass', 560, 3800, .7); }); add('fureru', 5, function () { be(0, 740, 2.2, .11); be(.01, 1109, 1.6, .05); tn(0, .01, .6, .14, 'sine', 185, 184); });
    add('wamawari', 3, function () { tn(0, 1.2, 1.8, .13, 'sawtooth', 49, 73); tn(0, 1.0, 2.0, .20, 'sine', 55, 73); ns(0, 1.0, 1.9, .12, 'bandpass', 380, 2600, .8); ch(.3, [587, 880, 1175, 1480, 1760], .34, 1.5, .045); for (var i = 0; i < 14; i++) ns(.1 + 2.6 * (1 - Math.pow(1 - i / 14, 1.7)), .001, .02, .09, 'bandpass', 2600, 2000, 4); });
    add('hikari', 2, function () { ch(0, [587, 880, 1175, 1480, 1760, 2349], .16, 2.0, .06); ns(0, 1.2, 1.7, .15, 'bandpass', 480, 5000, .7); tn(0, 1.0, 1.9, .08, 'sine', 147, 294); });
    add('kagi', 7, function () { [0, .05, .17].forEach(function (q, i) { tn(q, .001, .05, .10, 'triangle', 2500 - i * 320, 1900); ns(q, .001, .03, .24, 'bandpass', 4300, 2500, 1.6); }); tn(.30, .002, .05, .16, 'sine', 320, 190); }); add('tobira', 7, function (w, k) { if (!k) tn(0, .05, .22, .035, 'sawtooth', 310, 420); var q = k ? 0 : .16; ns(q, .002, .08, .26, 'bandpass', 1500, 640, 1.4); tn(q, .001, .34, .08, 'triangle', 436, 420); tn(q, .002, .10, .20, 'sine', 170, 84); });
    add('kaban', 7, function () { for (var i = 0; i < 9; i++) ns(i * .07 + Math.random() * .04, .006, .06, .13 * (1 - i * .07), 'bandpass', 3600 * rn(.3), 2200, .9); tn(.66, .003, .08, .14, 'sine', 150, 84); });
    // まわり：昼の鳥・遠い汽笛
    add('tori', 3, function (w, k) { var f = [3100, 3600, 2800][(k || 0) % 3], i; for (i = 0; i < 3 + (k || 0) % 2; i++) tn(i * .11 + Math.random() * .02, .012, .05, .05, 'sine', f * rn(.04), f * (i % 2 ? .82 : 1.24)); }); add('kiteki', 2, function () { tn(0, .16, 1.5, .10, 'triangle', 139, 138); tn(0, .18, 1.4, .07, 'triangle', 174.6, 174); ns(0, .2, 1.3, .03, 'bandpass', 700, 500, .8); });
  };

  // ================= 鳴らす =================
  var new0 = UP.newSound; UP.newSound = function () {
    var A = new0(), cx = null, start0 = A.start, mute0 = A.mute, vol0 = A.vol, hush0 = A.hush, tick0 = A.tick, pause0 = A.pause, play0 = A.play, buf = {}, mg, mlp, wet, song = null, want = null, duck = 0, EV = null, quiet = false, held = false, mixw = 0, tw = 0, slow = true, run = 1, fl = null, nextB = 4, chase = 0, gone = false;
    var USE = Object.keys(INS); USE.forEach(function (k) { A.jobs.push(function () { raw(k); }); });
    A.start = function () { start0(); if (!A.cx()) return; if (cx) { if (cx.state !== 'running' && !held) cx.resume(); return; } cx = A.cx();      // 電話などで 止められた時（interrupted）も、さわれば 鳴りだす
      mg = cx.createGain(); mg.gain.value = 0; mlp = cx.createBiquadFilter(); mlp.type = 'lowpass'; mlp.frequency.value = 18000; mlp.Q.value = .4; var ws = cx.createWaveShaper(), cu = new Float32Array(2049), i; for (i = 0; i < 2049; i++) { var u = (i / 1024 - 1) * 1.6; cu[i] = Math.tanh(u * .9) / .9 * .92; } ws.curve = cu; var pre = cx.createGain(); pre.gain.value = 1 / 1.6; mlp.connect(mg); mg.connect(pre); pre.connect(ws); ws.connect(cx.destination);
      var sr = cx.sampleRate, ir = cx.createBuffer(2, Math.round(sr * 2.0), sr), s = 77, c, q; for (c = 0; c < 2; c++) { q = ir.getChannelData(c); for (i = 0; i < q.length; i++) { s = (s * 16807) % 2147483647; q[i] = (s / 1073741823.5 - 1) * Math.pow(1 - i / q.length, 3) * (i < sr * .014 ? 0 : 1); } } var cv = cx.createConvolver(); cv.buffer = ir; wet = cx.createGain(); wet.gain.value = .24; wet.connect(cv); cv.connect(mlp);
      USE.forEach(function (k) { var I = raw(k), b = cx.createBuffer(1, I.a.length, SR); b.getChannelData(0).set(I.a); buf[k] = b; }); around(); mix(); };
    function mix() { if (!cx) return; mg.gain.setTargetAtTime(A.muted ? 0 : A.bgmV * A.bgmV * (1 - .6 * duck), cx.currentTime, .08); mlp.frequency.setTargetAtTime(18000 * Math.pow(.07, duck), cx.currentTime, .12); if (EV) EV.out.gain.setTargetAtTime(A.muted || quiet ? 0 : A.sfxV, cx.currentTime, .05); }
    A.mute = function (m) { mute0(m); mix(); }; A.vol = function (b, s) { vol0(b, s); mix(); }; A.hush = function (k) { if (Math.abs(k - duck) > .02) { duck = k; mix(); } }; A.still = function (q) { quiet = !!q; mix(); }; A.pause = function (p) { held = p; pause0(p); };
    // ---- 夜と昼：w = 0 夜 〜 1 昼。two = 二つが ならんでいる時の、左右の ひろがり（夜が左なら＋） ----
    function swing(o, tc) { var t = cx.currentTime; if (!o) return; ['n', 'd'].forEach(function (k) { o[k].gain.setTargetAtTime(share(k, mixw), t, tc); }); if (o.pn) { o.pn.pan.setTargetAtTime(-.62 * tw, t, .25); o.pd.pan.setTargetAtTime(.62 * tw, t, .25); } }
    A.when = function (w, now, two) { two = two || 0; if (Math.abs(w - mixw) < .004 && Math.abs(two - tw) < .02 && !now) return; var big = Math.abs(w - mixw) > .5; mixw = w; tw = two; if (cx && song) swing(song, now ? .01 : big ? .035 : .12); }; A.flow = function (k, v) { fl = { k: k, v: v, t: 0 }; };
    // ---- 曲 ----
    A.music = function (n) { want = n; }; A.wantMusic = function () { return want; }; A.song = function () { return song && { sc: song.sc, bar: song.nb, w: mixw }; };
    A.wait = function () { return song && cx && cx.state === 'running' && !A.muted ? cl(song.at - cx.currentTime, 0, 3.4) : 0; };      // つぎの小節の頭まで、あと何秒か
    function take(sc) { var o = { sc: sc, g: SET[sc][1], bt: 60 / SET[sc][0], bus: cx.createGain(), lay: {}, at: cx.currentTime + .08, nb: 0, fresh: 1 }; o.bus.gain.value = 1; o.bus.connect(mlp); ['n', 'd', 'c'].forEach(function (k) { o[k] = cx.createGain(); o[k].gain.value = k === 'c' ? 1 : share(k, mixw); if (k !== 'c' && cx.createStereoPanner) { var p = o['p' + k] = cx.createStereoPanner(); p.pan.value = (k === 'n' ? -.62 : .62) * tw; o[k].connect(p); p.connect(o.bus); } else o[k].connect(o.bus); o['w' + k] = cx.createGain(); o['w' + k].gain.value = 1; o['w' + k].connect(wet); });
      NAME.forEach(function (l) { var g = o.lay[l] = cx.createGain(), k = l.charAt(0); g.gain.value = amp(sc, l); g.connect(o[k]); if (/^.(org|orgel|fue|fl|pad|koto|gut|suzu|lead|koe|pf|tick)$/.test(l)) { if (k === 'c') g.connect(o.wc); else { var s = o['r' + k]; if (!s) { s = o['r' + k] = cx.createGain(); o[k].connect(s); s.gain.value = .55; s.connect(wet); } } } }); return o; }
    function drop(o, sec) { var t = cx.currentTime; o.bus.gain.cancelScheduledValues(t); o.bus.gain.setValueAtTime(o.bus.gain.value, t); o.bus.gain.linearRampToValueAtTime(.0001, t + sec); ['n', 'd', 'c'].forEach(function (k) { o['w' + k].gain.setTargetAtTime(0, t, sec * .4); if (o['r' + k]) o['r' + k].gain.setTargetAtTime(0, t, sec * .4); }); setTimeout(function () { NAME.forEach(function (l) { o.lay[l].disconnect(); }); ['n', 'd', 'c', 'wn', 'wd', 'wc', 'rn', 'rd', 'pn', 'pd'].forEach(function (k) { if (o[k]) o[k].disconnect(); }); o.bus.disconnect(); }, sec * 1000 + 900); }
    function note(o, l, k, t, m, v, d) { var I = INS[k], s = cx.createBufferSource(), g = cx.createGain(), e = v * I.g; s.buffer = buf[k]; if (!DRUM[k]) s.playbackRate.value = Math.pow(2, (m - I.root) / 12); g.gain.setValueAtTime(e, t); s.start(t); if (I.sus) { var x = t + d * o.bt; g.gain.setValueAtTime(e, x); g.gain.linearRampToValueAtTime(.0001, x + .16); s.stop(x + .18); } s.connect(g); g.connect(o.lay[l]); s.onended = function () { g.disconnect(); }; }
    function level(o, tc) { NAME.forEach(function (l) { o.lay[l].gain.setTargetAtTime(amp(o.sc, l) * beat(l), cx.currentTime, tc); }); }
    // 走っていない時は、太鼓が しずむ。灰色の時に 追われている時は、太鼓が 近づく
    function beat(l) { var k = l.slice(1); return !slow && /^(kick|sn|hh|cas|sk|bass)$/.test(k) ? lerp(k === 'bass' ? .55 : .20, 1, run) : l === 'ctk' && !slow ? 1 + chase : 1; }
    function play() {
      if (!cx || cx.state !== 'running') return; var t = cx.currentTime, sc; if (want !== (song && (song.next || song.sc))) { if (!want) { if (song) drop(song, 1.2); song = null; } else if (song && song.g === SET[want][1]) song.next = want === song.sc ? null : want; else { if (song) drop(song, FAST.test(want) ? .5 : 1.2); song = take(want); slow = !FAST.test(want); run = 1; } } if (!song || A.muted) { if (song) song.at = 0; return; } if (song.at < t - .3) song.at = t + .06;
      while (song.at < t + .42) { if (song.next) { song.sc = song.next; song.next = null; song.fresh = 1; if (SET[song.sc][2] !== undefined) song.nb = 0; level(song, .25); } sc = song.sc; song.ch = at(sc, song.nb); bar(song.ch, sc, function (l) { return (LY[sc][l] || 0) > .02; }, function (l, k, q, m, v, d) { if (LY[sc][l]) note(song, l, k, song.at + q * song.bt, m, v, d); }, song.fresh); song.fresh = 0; song.at += 4 * song.bt; song.nb++; } }
    tone = function (n) { var N, c, i; if (!song) return hz([62, 66, 69][n % 3] + 12 * Math.floor(n / 3)); N = /^toki[23]?$/.test(song.sc) ? BTL : SONG; i = song.ch - (song.at - cx.currentTime > 4 * song.bt ? 1 : 0); c = CN[N[((i % N.length) + N.length) % N.length]] || CN.D; return hz(c[1 + n % 3] + 12 * Math.floor(n / 3)); };
    // ---- まわりの音：灰色の時の うなり（lo・ha）、すべる音（su）、夜の風（yo） ----
    function around() { var n = Math.round(cx.sampleRate * 3), b = cx.createBuffer(1, n, cx.sampleRate), d = b.getChannelData(0), s = 991, i, src; for (i = 0; i < n; i++) { s = (s * 16807) % 2147483647; d[i] = s / 1073741823.5 - 1; } src = cx.createBufferSource(); src.buffer = b; src.loop = true; EV = { out: cx.createGain(), L: {} }; EV.out.gain.value = 0; EV.out.connect(A.end()); [['lo', 'lowpass', 150, .8], ['ha', 'bandpass', 2600, 1.6], ['su', 'bandpass', 3000, .8], ['yo', 'bandpass', 520, 1.2]].forEach(function (q) { var f = cx.createBiquadFilter(), g = cx.createGain(); f.type = q[1]; f.frequency.value = q[2]; f.Q.value = q[3]; g.gain.value = 0; src.connect(f); f.connect(g); g.connect(EV.out); EV.L[q[0]] = { f: f, g: g }; }); src.start(); }
    function hear(dt, o) { if (!EV || cx.state !== 'running') return; var t = cx.currentTime, near = o.nami === null || o.nami === undefined ? 0 : 1 - sm(6, 46, o.nami), w = o.who || 0; function set(n, v, c) { EV.L[n].g.gain.setTargetAtTime(v, t, c || .15); }
      set('lo', near * .95); set('ha', near * near * .10 * (.6 + .4 * Math.sin(t * 9))); EV.L.lo.f.frequency.setTargetAtTime(120 + 180 * near, t, .2); set('su', o.slide ? .20 : 0, o.slide ? .03 : .10); set('yo', (1 - w) * (1 - (o.gray || 0)) * (.035 + .02 * Math.sin(t * .6))); EV.L.yo.f.frequency.setTargetAtTime(480 + 120 * Math.sin(t * .31), t, .4);
      if (near > .15) { A.ck = (A.ck || 0) - dt; if (A.ck <= 0) { A.ck = lerp(.55, .17, near); A.play('koku', .3 + .7 * near); } }
      if (w > .6 && !(o.gray > .3) && !quiet && (nextB -= dt) < 0) { nextB = 2.6 + Math.random() * 5; if (Math.random() < .12) play0('kiteki', .35, null, null, 0); else play0('tori', .35 + .4 * Math.random(), [A.ear[0] + (Math.random() * 2 - 1) * 9, A.ear[1] + 3, A.ear[2] + (Math.random() * 2 - 1) * 9], null, Math.random() * 6 | 0); } }
    function beatUp(dt, o) { var k; if (o) { if (o.gray !== undefined) o.still = Math.max(o.still || 0, o.gray); if (fl && song && song.sc === 'rail') o.mix = lerp(.5, 0, fl.k); if (o.mix !== undefined && o.mix !== null) A.when(o.mix, 0, o.two); } tick0(dt, o); if (fl) { fl.t += dt; if (song && song.sc === 'rail') { mlp.frequency.setTargetAtTime(18000 * Math.pow(.07, duck) * lerp(.16, 1, cl(.25 + Math.abs(fl.v) * 2.4, 0, 1)), cx.currentTime, .25); } else { fl = null; mix(); } }
      if (song && !slow && o && o.play) { k = o.v > 2.2 ? 1 : 0; k = run + cl(k - run, -dt * .9, dt * 3.5); var c = o.nami === null || o.nami === undefined ? 0 : .5 * (1 - sm(8, 40, o.nami)); if (Math.abs(k - run) > .001 || Math.abs(c - chase) > .03) { run = k; chase = c; level(song, .12); } }
      play(); if (o && cx) hear(dt, o); }
    A.tick = function (dt, o) { try { beatUp(dt, o); } catch (e) { song = null; fl = null; if (!A.err) { A.err = e; if (window.console) console.error(e); } } };      // 音が しくじっても、遊びは 止めない（曲は、つぎの こまで 取りなおす）
    return A;
  };
  var more0 = UP.SOUND_MORE; UP.SOUND_MORE = function (Q) { more0(Q); Q.R.koku = function () { Q.ns(0, .001, .03, .30, 'bandpass', 2500, 2000, 5); Q.tn(0, .001, .04, .05, 'sine', 2350, 2300); }; Q.GN.koku = 5; };
})(typeof window !== 'undefined' ? window : globalThis);

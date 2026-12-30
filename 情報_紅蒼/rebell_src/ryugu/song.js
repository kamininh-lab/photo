// 曲「息のうた」（この寄り道のための、書きおろし）。ニ長調・6 拍子（8 分の 6）・1 拍（付点 4 分）= 毎分 56。32 小節で、ひと回り
//   大潮だけは、くり返さない 38 小節の形（はじめ 2・前半 16・滝 2・後半 16・終わり 2）。46 の輪が、ふし（MA → MB を、倍の長さでゆっくり）の音 1 つずつに合っていて、くぐると鳴る。だから、大潮の曲には、ふしを入れていない
//   竜宮も、ふしは曲に入れていない。灯が 1 つともるたびに、ふしが 1 音ずつ、ゆっくり鳴る
//   場面で、鳴る楽器の組が入れかわる（速さと調は同じなので、つなぎ目で途切れない）。0 朝の草原　1 溶岩の門　2 沈んだ機亀　3 大潮　4 竜宮　5 水の上（はじめの画面・会話）　6 終わり　7 しずけさ
//   RYUGU.SONG = { bar(何小節め, 場面, 鳴らす層か, put), LY 層の大きさ, E 8 分の長さ（秒）, NOTE ふし, INS 楽器 }、RYUGU.renderSong(場面, 秒, 何小節めから) は確かめ用（Node で動く）
(function (G) {
  'use strict';
  var R = G.RYUGU = G.RYUGU || {}, PI2 = Math.PI * 2, SR = 32000, E = 60 / 56 / 3;
  function hz(m) { return 440 * Math.pow(2, (m - 69) / 12); }

  // ================= 楽譜 =================
  // 和音：[低い音, 4 つの音]
  var D = [38, 57, 62, 66, 69], D6 = [30, 57, 62, 66, 69], BM = [35, 57, 62, 66, 71], B7 = [35, 59, 62, 66, 69], GM = [31, 59, 62, 67, 71], A = [33, 57, 61, 64, 69], AS = [33, 57, 62, 64, 69], FM = [30, 57, 61, 66, 69], EM = [28, 59, 64, 67, 71], FX = [30, 58, 61, 64, 70];
  var CA = [[D], [BM], [GM], [AS, A], [D6], [B7], [GM, A], [D]], CB = [[GM], [A], [FM], [BM], [GM], [A], [EM], [AS, A]], CW = [[BM], [BM], [GM], [GM], [EM], [EM], [FX], [FX]], CP = [[D], [D], [GM], [GM], [D6], [D6], [GM], [D]];
  // ふし：[8 分で数えた場所, 高さ, 長さ]
  var MA = [[[0, 69, 2], [2, 71, 1], [3, 74, 3]], [[0, 78, 3], [3, 76, 1], [4, 74, 2]], [[0, 71, 3], [3, 69, 3]], [[0, 66, 2], [2, 69, 1], [3, 71, 3]], [[0, 74, 2], [2, 76, 1], [3, 78, 3]], [[0, 81, 3], [3, 78, 1], [4, 76, 2]], [[0, 74, 3], [3, 71, 3]], [[0, 69, 2], [2, 71, 1], [3, 74, 3]]];
  var MB = [[[0, 74, 1], [1, 76, 1], [2, 78, 1], [3, 83, 3]], [[0, 81, 3], [3, 76, 3]], [[0, 78, 2], [2, 76, 1], [3, 73, 3]], [[0, 74, 4], [4, 71, 2]], [[0, 71, 1], [1, 74, 1], [2, 76, 1], [3, 78, 3]], [[0, 81, 2], [2, 83, 1], [3, 81, 1], [4, 78, 2]], [[0, 79, 3], [3, 78, 1], [4, 76, 2]], [[0, 74, 3], [3, 73, 3]]];
  var NOTE = []; MA.forEach(function (b) { b.forEach(function (q) { NOTE.push(q[1]); }); }); NOTE.push(78, 86);      // 22 の音 ＋ 24 の灯のための 2 つ
  // 大潮の輪：[曲のはじめから数えた 8 分, 高さ, 長さ]。Unity の側の TidePlay.TUNE と同じ並び
  var RING = []; [MA, MB].forEach(function (m, h) { m.forEach(function (b, i) { b.forEach(function (q) { RING.push([12 + h * 108 + (i * 6 + q[0]) * 2, q[1], q[2] * 2]); }); }); });

  // 層の大きさ。横の並びは、場面 0〜7（7 = しずけさ。何も鳴らない）
  var LY = {
    pad: [.52, .72, .34, .60, 0, .62, .66, 0], harp: [.62, .40, 0, .50, 0, .46, .52, 0], mar: [.34, 0, 0, .30, 0, 0, .22, 0], cel: [.40, .20, .30, 0, 0, .44, .40, 0], flute: [.46, 0, 0, 0, 0, 0, .56, 0], koto: [0, .52, 0, .46, 0, 0, .34, 0],
    bass: [.50, .52, 0, .62, 0, .22, .70, 0], taiko: [0, .30, 0, .86, 0, 0, .44, 0], shk: [.20, 0, 0, .44, 0, 0, .24, 0], choir: [0, .34, .26, .44, .50, 0, .52, 0], low: [0, .20, .85, .50, .26, 0, 0, 0], pulse: [0, 0, .80, 0, 0, 0, 0, 0]
  }, NAME = Object.keys(LY);
  [1, 1.05, 1, .58, 1.15, 1.15, .86, 1].forEach(function (k, i) { NAME.forEach(function (l) { LY[l][i] *= k; }); });

  // 大潮：流れだす → 前半（金色の谷）→ 滝 → 後半（藍色の深み）→ 終わり
  function tide(n, on, put) {
    var deep = n >= 20, m = deep ? n - 20 : n - 2, half = m & 1, C = (deep ? CB : CA)[(m >> 1) % 8] || CA[0], c = C[1] && half ? C[1] : C[0], k, last = n >= 36; if (n < 2 || last) c = D; function up(v) { return v < 33 ? v + 12 : v; }
    if (n === 18 || n === 19) {      // 滝：いちど全部がぬけて、落ちて、また満ちてくる
      if (on('low') && n === 18) put('low', 'low', 0, 33, 1, 13); if (on('taiko')) { if (n === 18) put('taiko', 'taiko', 0, 50, 1.1, 5); else for (k = 0; k < 12; k++) put('taiko', 'taiko', k / 2, 57 + (k % 3) * 2, .16 + k * .055, 1); }
      if (on('harp') && n === 18) for (k = 0; k < 18; k++) put('harp', 'harp', k * .24, [86, 83, 81, 78, 76, 74, 71, 69, 66, 64, 62, 59, 57, 54, 52, 50, 47, 45][k], .80 - k * .018, 5);
      if (on('choir')) { put('choir', 'choir', n === 18 ? 1.5 : 0, n === 18 ? 73 : 74, .7, 5); put('choir', 'choir', n === 18 ? 1.5 : 0, n === 18 ? 69 : 71, .6, 5); } if (on('pad') && n === 19) [57, 61, 64, 67].forEach(function (v) { put('pad', 'pad', 0, v, .9, 6.3); }); if (on('shk') && n === 19) for (k = 0; k < 12; k++) put('shk', 'shk', k / 2, 60, .2 + k * .06, 1); return;
    }
    var v = n < 1 ? .55 : n < 2 ? .8 : last ? .55 : 1;
    if (on('pad')) { [1, 2, 3].forEach(function (j) { put('pad', 'pad', 0, c[j], .8 * v, 6.4); }); put('pad', 'pad', 0, c[4] + (deep ? 0 : 12), .5 * v, 6.4); }
    if (on('low') && (n === 0 || last && n === 36 || deep && half === 0)) put('low', 'low', 0, n === 0 || last ? 38 : up(c[0]), deep ? .5 : .9, 13);
    if (on('choir') && (deep || m >= 8 || last) && half === 0) { [2, 3, 1].forEach(function (j, i) { put('choir', 'choir', 0, c[j] + 12, [.7, .55, .5][i] * v, C[1] ? 6.4 : 12.6); }); } else if (on('choir') && half && C[1] && (deep || m >= 8)) [2, 3, 1].forEach(function (j, i) { put('choir', 'choir', 0, c[j] + 12, [.7, .55, .5][i], 6.4); });
    if (on('harp') && !last) { if (n > 0) for (k = 0; k < 12; k++) put('harp', 'harp', k / 2, c[(deep ? [1, 3, 4, 2, 3, 4, 1, 3, 4, 3, 2, 4] : [1, 2, 3, 4, 3, 2, 1, 3, 4, 3, 2, 3])[k]] + (k > 5 ? 12 : 0), (k % 6 ? .56 : .92) * v, 3); } else if (on('harp') && n === 36) [38, 45, 50, 57, 62, 66, 69, 74, 78, 81].forEach(function (q, i) { put('harp', 'harp', i * .3, q + 12, .7, 8); });
    if (last) return;
    if (on('bass')) { if (n < 2) put('bass', 'bass', 0, 38, 1, 5); else [0, 1, 2, 3, 4, 5].forEach(function (p) { put('bass', 'bass', p, up(c[0]) + (p === 2 || p === 5 ? 12 : 0), p % 3 ? (deep ? .70 : .56) : 1, .9); }); }
    if (on('taiko')) {
      if (n < 2) { for (k = 0; k < (n ? 12 : 6); k++) put('taiko', 'taiko', n ? k / 2 : k, 58 + (k % 3), .30 + (n * 6 + k) * .04, 1); }
      else { (deep ? [[0, 1, 60], [1, .42, 66], [1.5, .55, 64], [2, .66, 64], [3, .92, 60], [4, .60, 64], [4.5, .42, 66], [5, .72, 62]] : m < 8 ? [[0, 1, 60], [2, .50, 64], [3, .74, 60], [5, .50, 63]] : [[0, 1, 60], [1.5, .44, 64], [2, .58, 64], [3, .84, 60], [4, .46, 64], [5, .62, 62]]).forEach(function (q) { put('taiko', 'taiko', q[0], q[2], q[1], 2); }); if (m % 8 === 7) [4.5, 5, 5.5].forEach(function (p, j) { put('taiko', 'taiko', p, 65 + j, .5 + j * .14, 1); }); }
    }
    if (on('shk')) for (k = 0; k < (deep ? 12 : 6); k++) put('shk', 'shk', deep ? k / 2 : k, 60, (deep ? (k % 6 === 4 ? .95 : k % 2 ? .34 : .58) : k % 3 === 2 ? .95 : k % 3 ? .45 : .62) * v, 1);
    if (n < 2) return;
    if (on('koto')) [[0, 1], [.5, 3], [1.5, 4], [3, 2], [3.5, 4], [4.5, 3]].forEach(function (q) { if (deep || m >= 4) put('koto', 'koto', q[0], c[q[1]] + 12, q[0] % 3 ? .56 : .9, 2); });
    if (on('mar')) (deep ? [.5, 1.5, 2.5, 3.5, 4.5, 5.5] : [1.5, 2.5, 4.5, 5.5]).forEach(function (p, j) { put('mar', 'mar', p, c[[4, 2, 3, 4, 2, 3][(j + m) % 6]] + 12, .66, 1); });
  }
  // 1 小節ぶん。put(層, 楽器, 場所, 高さ, 強さ, 長さ)
  function bar(n, sc, on, put) {
    if (sc === 3) return tide(n, on, put);
    var i = n % 8, part = Math.floor(n / 8) % 4, two = part === 2 && sc !== 2 && sc !== 4, C = (sc === 2 ? CW : sc === 4 ? CP : two ? CB : CA)[i], c = C[0], d = C[1] || c, mel = (two ? MB : MA)[i], k, t, q; function at(k) { return k < 3 ? c : d; }
    if (on('pad')) { if (C[1]) [c, d].forEach(function (x, j) { [1, 2, 3].forEach(function (v) { put('pad', 'pad', j * 3, x[v], .8, 3.2); }); }); else { [1, 2, 3].forEach(function (v) { put('pad', 'pad', 0, c[v], .8, 6.4); }); put('pad', 'pad', 0, c[4] + (sc === 6 ? 12 : 0), .5, 6.4); } }
    if (on('choir')) { t = sc === 4 ? 13 : 6.6; if (sc !== 4 || i % 2 === 0) { put('choir', 'choir', 0, c[2] + 12, .7, t); put('choir', 'choir', 0, c[3] + 12, .55, t); put('choir', 'choir', 0, c[1] + 12, .5, t); } }
    if (on('harp')) {
      if (sc === 1) [[0, 1], [2, 3], [3, 4], [5, 2]].forEach(function (v) { put('harp', 'harp', v[0], at(v[0])[v[1]], v[0] ? .6 : .9, 5); });
      else for (k = 0; k < 6; k++) { q = at(k); put('harp', 'harp', k, k === 0 && sc !== 5 ? q[1] - 12 : q[[1, 2, 3, 4, 3, 2][k]] + (k === 3 ? (part % 2 ? 12 : 0) : 0), k === 0 ? .9 : k === 3 ? .72 : .54, 5); }
    }
    if (on('mar')) (part % 2 ? [1, 2.5, 4, 5.5] : [2.5, 5.5]).forEach(function (p, j) { put('mar', 'mar', p, at(p)[[4, 2, 3, 4][(j + i) % 4]] + 12, .7, 1); });
    if (on('bass')) { put('bass', 'bass', 0, c[0] + 12, .95, C[1] ? 2.8 : 4.6); if (C[1]) put('bass', 'bass', 3, d[0] + 12, .85, 2.6); else if (sc !== 5) put('bass', 'bass', 5, c[0] + 12 + (i % 2 ? 7 : 0), .5, .9); }
    if (on('taiko')) {
      if (sc === 1) { if (i % 2 === 0) put('taiko', 'taiko', 0, 55, .9, 4); } else { put('taiko', 'taiko', 0, 59, .9, 3); put('taiko', 'taiko', 3, 62, .45, 2); if (i % 4 === 3) put('taiko', 'taiko', 5, 64, .5, 1); }
    }
    if (on('shk')) for (k = 0; k < 6; k++) put('shk', 'shk', k, 60, k % 3 === 2 ? .95 : k % 3 ? .45 : .62, 1);
    if (on('koto')) {
      if (sc === 1) { if (part !== 1 || i < 4) mel.forEach(function (v) { if (v[2] >= 3) { put('koto', 'koto', v[0], v[1] - 14 + 0, .30, .2); put('koto', 'koto', v[0] + .22, v[1] - 12, .9, 5); } else put('koto', 'koto', v[0], v[1] - 12, .72, 3); }); }
      else [[0, 1], [1, 2], [2, 3], [3, 4], [4, 3], [5, 2]].forEach(function (v) { put('koto', 'koto', v[0] + .5, at(v[0])[v[1]] + 12, .5, 2); });
    }
    if (on('low') && (sc !== 1 || i % 4 === 0) && (sc === 1 || i % 2 === 0)) put('low', 'low', 0, sc === 2 ? c[0] + 12 : 38, .9, 13.5);
    if (on('pulse')) { put('pulse', 'pulse', 0, 60, 1, 2); put('pulse', 'pulse', .9, 57, .55, 2); }
    if (on('cel')) {
      if (sc === 2) { if (i === 1) [[0, 69], [2, 71], [3, 73]].forEach(function (v) { put('cel', 'cel', v[0], v[1], .8, 6); }); if (i === 5) [[0, 71], [2, 69], [3, 66]].forEach(function (v) { put('cel', 'cel', v[0], v[1], .7, 6); }); }
      else if (sc === 1) { if (i % 2) put('cel', 'cel', 3, d[4] + 12, .8, 6); }
      else if (sc === 5) mel.forEach(function (v) { put('cel', 'cel', v[0], v[1], v[0] ? .7 : .85, 5); });
      else if (sc === 6) mel.forEach(function (v) { put('cel', 'cel', v[0], v[1] + 12, .6, 4); });
      else if (part === 1) mel.forEach(function (v) { put('cel', 'cel', v[0], v[1] + 12, .85, 4); });
      else if (part === 3 || two) { put('cel', 'cel', 4, c[4] + 12, .5, 3); if (i % 2) put('cel', 'cel', 5, c[3] + 12, .42, 3); }
    }
    if (on('flute') && (sc === 6 || part !== 1)) mel.forEach(function (v, j) { put('flute', 'flute', v[0], v[1] + (sc === 6 && part === 3 ? 0 : 0), j ? .80 : .92, v[2] * .96); });
    if (on('flute') && sc === 6 && part === 1) { put('flute', 'flute', 0, c[3] - 0, .34, 5.8); }
  }

  // ================= 楽器：もとの音を 1 つずつ計算する（root = その高さ、sus = のばせる音） =================
  function noise(n, s) { var a = new Float32Array(n), i; for (i = 0; i < n; i++) { s = (s * 16807) % 2147483647; a[i] = s / 1073741823.5 - 1; } return a; }
  function make(sec, f) { var n = Math.round(SR * sec), a = new Float32Array(n), i; for (i = 0; i < n; i++) a[i] = f(i / SR, i); return a; }
  function fade(a, at, rl) { var n = a.length, u = Math.round(at * SR), v = Math.round(rl * SR), i; for (i = 0; i < u; i++) a[i] *= i / u; for (i = 0; i < v && i < n; i++) a[n - 1 - i] *= i / v; return a; }
  function norm(a) { var m = 0, i; for (i = 0; i < a.length; i++) m = Math.max(m, Math.abs(a[i])); for (i = 0; i < a.length; i++) a[i] /= m || 1; return a; }
  // 弦をはじいた音（行ったり来たりする波を、少しずつ丸くしていく）
  function string(f, sec, bright, pos, keep) {
    var n = Math.round(SR * sec), o = new Float32Array(n), P = SR / f - 0.5, N = Math.floor(P), fr = P - N, L = N + 1, d = noise(L, 911), i, q = 0, w = 0, y = 0; for (i = 0; i < L; i++) { q += (d[i] - q) * bright; d[i] = q; }
    var e = d.slice(), k = Math.max(1, Math.round(L * pos)), m = 0; for (i = 0; i < L; i++) { d[i] = e[i] - e[(i + L - k) % L] * .9; m += d[i]; } m /= L; for (i = 0; i < L; i++) d[i] -= m;
    for (i = 0; i < n; i++) { var a = d[w], b = d[(w + 1) % L], v = a * (1 - fr) + b * fr; o[i] = v; d[w] = keep * (.5 * v + .5 * y); y = v; w = (w + 1) % L; } return o;
  }
  function tone(f, sec, list) { return make(sec, function (t) { var s = 0, i; for (i = 0; i < list.length; i++) s += list[i][1] * Math.sin(PI2 * f * list[i][0] * t) * Math.exp(-t * list[i][2]); return s; }); }
  var INS = {
    harp: { root: 62, g: .52, f: function () { return fade(norm(string(hz(62), 2.4, .30, .32, .9975)), .002, .5); } },
    koto: { root: 74, g: .46, f: function () { var a = string(hz(74), 1.9, .80, .10, .9975), n = noise(500, 5), i; for (i = 0; i < 500; i++) a[i] += n[i] * .30 * Math.exp(-i / 70); return fade(norm(a), .001, .4); } },
    mar: { root: 74, g: .56, f: function () { return fade(tone(hz(74), .8, [[1, .86, 7], [3.93, .26, 24], [9.2, .08, 60]]), .001, .1); } },
    cel: { root: 81, g: .36, f: function () { return fade(tone(hz(81), 2.6, [[1, .72, 2.1], [1.003, .20, 1.6], [2, .10, 3.6], [4.02, .16, 7], [6.9, .06, 16]]), .002, .5); } },
    flute: { root: 76, g: .38, sus: 1, f: function () { var f = hz(76), n = noise(SR * 3, 13), q = 0, p = 0; return norm(fade(make(3, function (t, i) { var v = .0050 * Math.min(1, Math.max(0, t - .22) / .5) * Math.sin(PI2 * 5.1 * t); p += PI2 * f * (1 + v - .010 * Math.exp(-t * 26)) / SR; q += (n[i] - q) * .30; return Math.sin(p) + .26 * Math.sin(2 * p + .4) + .10 * Math.sin(3 * p + 1) + q * (.12 + .22 * Math.exp(-t * 14)); }), .05, .25)); } },
    pad: { root: 62, g: .20, sus: 1, f: function () { var n = Math.round(SR * 5.2), a = new Float32Array(n), S = [-.08, -.03, .02, .07], i, j, q = 0, w = 0; for (j = 0; j < 4; j++) { var f = hz(62 + S[j]) / SR, ph = j * .29; for (i = 0; i < n; i++) { ph += f; if (ph > 1) ph -= 1; a[i] += 2 * ph - 1; } } for (i = 0; i < n; i++) { q += (a[i] - q) * .075; w += (q - w) * .075; a[i] = w; } return norm(fade(a, .30, .9)); } },
    // 声のような音：あ と お のあいだ
    choir: { root: 74, g: .22, sus: 1, f: function () { var f = hz(74), F = [[560, 110, 1], [900, 130, .55], [2700, 260, .10]], H = [], h, i; for (h = 1; h < 9; h++) { var g = .02; for (i = 0; i < 3; i++) g += F[i][2] * Math.exp(-Math.pow((f * h - F[i][0]) / (F[i][1] * 2.2), 2)); H.push(g / Math.pow(h, .35)); } var P = [0, 0, 0], V = [4.6, 5.0, 5.5], U = [-.05, .01, .06]; return norm(fade(make(5.4, function (t) { var s = 0, j, k; for (j = 0; j < 3; j++) { P[j] += PI2 * f * Math.pow(2, U[j] / 12) * (1 + .0045 * Math.sin(PI2 * V[j] * t + j * 2)) / SR; for (k = 0; k < H.length; k++) s += H[k] * Math.sin((k + 1) * P[j] + k * j); } return s; }), .45, 1.1)); } },
    bass: { root: 43, g: .62, f: function () { return fade(tone(hz(43), 2.4, [[1, .72, 1.1], [2, .30, 2.8], [3, .13, 6], [5, .05, 14]]), .006, .5); } },
    taiko: { root: 60, g: .80, f: function () { var n = noise(SR, 77), q = 0; return norm(fade(make(1.0, function (t, i) { q += (n[i] - q) * .09; return Math.sin(PI2 * (66 * t + 3.2 * (1 - Math.exp(-t * 17)))) * Math.exp(-t * 4.6) + .30 * Math.sin(PI2 * 141 * t) * Math.exp(-t * 9) + q * 1.0 * Math.exp(-t * 32); }), .001, .25)); } },
    shk: { root: 60, g: .16, f: function () { var n = noise(Math.round(SR * .14), 41), p = 0, q = 0; return norm(fade(make(.12, function (t, i) { var h = n[i] - p; p = n[i]; q += (h - q) * .6; return q * Math.min(1, t / .018) * Math.exp(-t * 34); }), .003, .03)); } },
    // 底のうなり
    low: { root: 38, g: .46, sus: 1, f: function () { var f = hz(38), n = noise(Math.round(SR * 6), 5), q = 0, w = 0; return norm(fade(make(6, function (t, i) { q += (n[i] - q) * .012; w += (q - w) * .012; return Math.sin(PI2 * f * t) + .55 * Math.sin(PI2 * f * 1.006 * t + 1) + .34 * Math.sin(PI2 * f * 2.01 * t) * (.6 + .4 * Math.sin(PI2 * .31 * t)) + .16 * Math.sin(PI2 * f * 3.02 * t) * (.5 + .5 * Math.sin(PI2 * .23 * t + 2)) + w * 9; }), .9, 1.5)); } },
    // 機械の心ぞう
    pulse: { root: 60, g: .70, f: function () { var n = noise(Math.round(SR * .7), 19), q = 0; return norm(fade(make(.7, function (t, i) { q += (n[i] - q) * .05; return Math.sin(PI2 * (48 * t + 2.2 * (1 - Math.exp(-t * 20)))) * Math.exp(-t * 7) + .10 * Math.sin(PI2 * 331 * t) * Math.exp(-t * 9) + .07 * Math.sin(PI2 * 527 * t) * Math.exp(-t * 12) + q * .9 * Math.exp(-t * 16); }), .002, .2)); } }
  };
  function raw(k) { var I = INS[k]; if (!I.a) I.a = I.f(); return I; }
  R.SONG = { bar: bar, LY: LY, NAME: NAME, E: E, NOTE: NOTE, RING: RING, INS: INS, raw: raw, SR: SR, hz: hz, noise: noise, FIX: /^(shk|pulse)$/ };

  // 確かめ用：曲を、波にする
  R.renderSong = function (sc, sec, from) {
    var n = Math.round(sec * SR), o = new Float32Array(n), b, B = 6 * E; for (b = 0; b * B < sec; b++) bar(b + (from || 0), sc, function (l) { return LY[l][sc] > .01; }, function (l, k, q, m, v, d) {
      var I = raw(k), st = R.SONG.FIX.test(k) ? 1 : Math.pow(2, (m - I.root) / 12), t0 = Math.round((b * B + q * E) * SR), L = I.sus ? Math.round((d * E + .26) * SR) : 1e9, g = v * I.g * LY[l][sc], i;
      for (i = 0; i < L && t0 + i < n; i++) { var p = i * st, j = Math.floor(p); if (j + 1 >= I.a.length) break; o[t0 + i] += (I.a[j] * (1 - p + j) + I.a[j + 1] * (p - j)) * g * (I.sus && i > L - 8000 ? (L - i) / 8000 : 1); }
    }); return { a: o, sr: SR };
  };
})(typeof window !== 'undefined' ? window : globalThis);

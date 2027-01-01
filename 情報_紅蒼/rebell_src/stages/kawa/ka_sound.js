// 第6章 第4話「甲突川」：音。up_sound.js（効果音の道具と、鳴らし方）に、この話の効果音・曲・川の音を足す。外のファイルは使わない
//   曲：ロ短調 → ニ長調・1 分 96 拍（場面は 72）。ふしの芽は「水切り」：長い音から、だんだん 短い音へ 跳ねていく。区間が進むと 楽器がふえ、終わりの音へは 結びで はじめて着く
//   石が跳ねると、その時に鳴っている和音の音が 一つ鳴る（A.hop）。だから、うまく つなぐほど 曲になる
//   A.music(名前)：title・open・mid・p1〜p5・end・clear。null で止める ／ A.river(dt, q)：川と 風 { k 川の大きさ, v 石の速さ, n さか波 } ／ UP.renderKawa(名前, 秒, 何小節めから)：確かめ用
//   楽器の作り方と 曲を鳴らす仕組みは、第3話（si_sound.js）の写し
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
  function saw(p) { return 2 * (p - Math.floor(p + .5)); }
  var INS = {
    orgel: { root: 79, g: .34, f: function () { var f = hz(79) * TAU, n = noise(400, 3); return fade(make(2.4, function (t, i) { return .74 * Math.sin(f * t) * Math.exp(-t * 2.2) + .20 * Math.sin(f * 2.0 * t + .3) * Math.exp(-t * 3.4) + .15 * Math.sin(f * 5.93 * t) * Math.exp(-t * 13) + (i < 400 ? n[i] * .10 * Math.exp(-i / 50) : 0); }), .0015, .5); } },
    fue: { root: 79, g: .30, sus: 1, f: function () { var f = hz(79) * TAU, n = noise(Math.round(SR * 3.4), 13), q = 0, p = 0; return norm(fade(make(3.4, function (t, i) { var v = .006 * sm(.24, .7, t) * Math.sin(TAU * 5.6 * t) - .035 * Math.exp(-t * 34); p += f * (1 + v) / SR; q += (n[i] - q) * .40; var b = .13 + .26 * Math.exp(-t * 20); return Math.sin(p) + .42 * Math.sin(2 * p + .4) + .22 * Math.sin(3 * p + 1) + .08 * Math.sin(4 * p) + q * b; }), .028, .2)); } },
    spad: { root: 67, g: .21, sus: 1, f: function () { var n = Math.round(SR * 3.8), a = new Float32Array(n), D = [-.08, .0, .07, 12.03], i, j, q = 0, w = 0; for (j = 0; j < 4; j++) { var f = hz(67 + D[j]) / SR, ph = j * .37; for (i = 0; i < n; i++) { ph += f; if (ph > 1) ph -= 1; a[i] += (2 * ph - 1) * (j === 3 ? .25 : 1); } } for (i = 0; i < n; i++) { q += (a[i] - q) * .10; w += (q - w) * .10; a[i] = w; } return norm(fade(a, .30, .8)); } },
    rbass: { root: 40, g: .27, f: function () { var f = hz(40), q = 0, w = 0; return norm(fade(make(.8, function (t) { var x = .8 * saw(f * t) + .6 * Math.sin(TAU * f * t) + .3 * saw(f * 1.004 * t), k = .035 + .20 * Math.exp(-t * 13); q += (x - q) * k; w += (q - w) * k; return Math.tanh(w * 1.7) * Math.exp(-t * 2.6) + (t < .006 ? .3 * (1 - t / .006) : 0); }), .002, .2)); } },
    hh: { root: 60, g: .36, f: function () { var n = noise(Math.round(SR * .1), 41), p = 0, q = 0; return norm(fade(make(.075, function (t, i) { var h = n[i] - p; p = n[i]; q += (h - q) * .85; return q * Math.exp(-t * 62); }), .0008, .02)); } },
    tk: { root: 60, g: .76, f: function () { var n = noise(Math.round(SR * .9), 77), q = 0; return norm(fade(make(.85, function (t, i) { q += (n[i] - q) * .12; return Math.sin(TAU * (66 * t + 3.8 * (1 - Math.exp(-t * 17)))) * Math.exp(-t * 4.8) + .36 * Math.sin(TAU * 139 * t) * Math.exp(-t * 9) + q * 1.3 * Math.exp(-t * 38); }), .001, .2)); } },
    koto: { root: 69, g: .60, f: function () { var a = ks(hz(69), 2.0, .86, .11, .9972, .46), n = noise(400, 5); for (var i = 0; i < 400; i++) a[i] += n[i] * .30 * Math.exp(-i / 55); return fade(norm(a), .001, .5); } },
    suzu: { root: 86, g: .20, f: function () { var f = hz(86) * TAU; return fade(make(2.6, function (t) { return .7 * Math.sin(f * t) * Math.exp(-t * 2.1) + .3 * Math.sin(f * 2.756 * t) * Math.exp(-t * 4.6) + .16 * Math.sin(f * 5.4 * t) * Math.exp(-t * 11) + .25 * Math.sin(f * 1.004 * t) * Math.exp(-t * 1.6); }), .002, .5); } }
  }, DRUM = { hh: 1 };
  function raw(k) { var I = INS[k]; if (!I.a) I.a = I.f(); return I; }

  // ================= 楽譜 =================
  var CC = { Bm: [35, 59, 62, 66], G: [43, 59, 62, 67], D: [38, 62, 66, 69], A: [45, 61, 64, 69], Em: [40, 59, 64, 67], Fs: [42, 58, 61, 66], Fm: [42, 61, 64, 69], As: [45, 62, 64, 69] };
  var CH = 'Bm G D A Bm G Em Fs G A Fm Bm G A D As'.split(' ').map(function (k) { return CC[k]; });
  var ML = [
    [[0, 78, 1.5], [1.5, 83, 1], [2.5, 81, .75], [3.25, 78, .5], [3.75, 76, .25]], [[0, 74, 2.5], [2.5, 76, .75], [3.25, 78, .75]], [[0, 81, 1.5], [1.5, 78, 1], [2.5, 76, .75], [3.25, 74, .75]], [[0, 76, 3]],
    [[0, 78, 1.5], [1.5, 83, 1], [2.5, 86, .75], [3.25, 85, .5], [3.75, 83, .25]], [[0, 81, 2], [2, 79, 1], [3, 78, 1]], [[0, 79, 1.5], [1.5, 78, 1], [2.5, 76, .75], [3.25, 74, .75]], [[0, 78, 2], [2.5, 73, .75], [3.25, 76, .75]],
    [[0, 83, 1.5], [1.5, 86, 1], [2.5, 83, .75], [3.25, 81, .5], [3.75, 79, .25]], [[0, 85, 1.5], [1.5, 81, 1], [2.5, 76, 1.5]], [[0, 81, 1.5], [1.5, 78, 1], [2.5, 76, .75], [3.25, 73, .75]], [[0, 74, 2], [2, 78, 1], [3, 81, 1]],
    [[0, 83, 1.5], [1.5, 81, .5], [2, 79, 1], [3, 78, 1]], [[0, 76, 1.5], [1.5, 78, .5], [2, 81, 2]], [[0, 78, 1.5], [1.5, 76, 1], [2.5, 74, 1.5]], [[1.5, 74, .5], [2, 76, .75], [2.75, 78, .75], [3.5, 81, .5]] ];
  var LY = {
    title: { orgel: .90, spad: .74, koto: .40, suzu: .30 }, open: { orgel: .70, spad: .78, koto: .30, suzu: .40 }, mid: { spad: .80, orgel: .46, suzu: .60 },
    p1: { koto: .92, spad: .56, orgel: .30, rbass: .30, suzu: .20 }, p2: { koto: .92, spad: .58, fue: .78, rbass: .56, hh: .34, suzu: .22 }, p3: { koto: .88, spad: .62, fue: .80, rbass: .72, hh: .44, tk: .62, suzu: .24 }, p4: { koto: .84, spad: .70, orgel: .40, fue: .84, rbass: .82, hh: .52, tk: .84, suzu: .26 }, p5: { koto: .92, spad: .86, orgel: .52, fue: .96, rbass: .86, hh: .50, tk: .80, suzu: .40 },
    end: { spad: .90, orgel: .74, fue: .54, suzu: .50, koto: .34 }, clear: { koto: .80, spad: .70, orgel: .60, fue: .56, rbass: .48, hh: .22, suzu: .30 } };
  var SET = { title: [72, 0], open: [72, 0], mid: [72, 3], p1: [96, 1], p2: [96, 1], p3: [96, 1], p4: [96, 1], p5: [96, 1], end: [72, 2], clear: [96, 4] }, NAME = Object.keys(INS);
  [['title', 1.5], ['open', 1.45], ['mid', 1.5], ['end', 1.45]].forEach(function (q) { Object.keys(LY[q[0]]).forEach(function (l) { LY[q[0]][l] *= q[1]; }); });
  // 1 小節ぶん。put(層, 楽器, 拍, 高さ, 強さ, 長さ〔拍〕)
  function bar(n, sc, on, put) {
    var i = n % 16, c = CH[i], r = c[0], t = [c[1], c[2], c[3], c[1] + 12, c[2] + 12], L = ML[i], k, slow = /^(title|open|mid|end)$/.test(sc), rest = sc === 'mid' || sc === 'open' && n < 2;
    if (sc === 'end') { if (n >= 16) { c = CC.D; r = 38; t = [62, 66, 69, 74, 78]; L = n === 16 ? [[0, 74, 4]] : []; } else if (n >= 14) { c = CC.D; } }
    if (sc === 'mid') { c = [CC.Bm, CC.Bm, CC.G, CC.G][n % 4]; r = c[0]; t = [c[1], c[2], c[3], c[1] + 12, c[2] + 12]; L = []; }
    if (on('spad')) { [c[1], c[2], c[3] - 12].forEach(function (m) { put('spad', 'spad', 0, m, .8, 4.3); }); put('spad', 'spad', 0, r + 12, .8, 4.3); }
    if (on('rbass') && !slow) { put('rbass', 'rbass', 0, r, 1, 1.4); put('rbass', 'rbass', 1.5, r, .6, .5); put('rbass', 'rbass', 2.5, r + (i % 2 ? 7 : 12), .7, 1); if (sc === 'p4' || sc === 'p5') put('rbass', 'rbass', 3.5, r, .6, .5); }
    if (on('koto')) (slow ? [[0, 0], [1.5, 2], [2.5, 3]] : [[0, 0], [.5, 2], [1, 3], [1.5, 1], [2, 4], [2.5, 3], [3, 2], [3.5, 1]]).forEach(function (q) { put('koto', 'koto', q[0], t[q[1]] + 12, q[0] % 1 ? .55 : .8, 2); });
    if (on('koto') && !slow && i % 4 === 3) [3.25, 3.5, 3.75].forEach(function (q, j) { put('koto', 'koto', q, t[2 + j % 3] + 12 + (j === 2 ? 5 : 0), .5 + j * .1, 1); });
    if (on('tk') && !slow) { [[0, 1], [1.5, .55], [2, .8], [3.25, .45]].forEach(function (q) { put('tk', 'tk', q[0], 60, q[1], 1); }); if (i % 8 === 7) [2.5, 2.75, 3, 3.25, 3.5, 3.75].forEach(function (q, j) { put('tk', 'tk', q, 62 + j % 2 * 3, .4 + .09 * j, 1); }); }
    if (on('hh') && !slow) for (k = 0; k < 8; k++) put('hh', 'hh', k / 2, 60, k % 2 ? .9 : .5, 1);
    if (on('suzu')) { if (slow) { if (n % 2) put('suzu', 'suzu', 2.5, t[3] + 12, .7, 2); } else put('suzu', 'suzu', i % 2 ? 2.5 : .5, t[2 + n % 2] + 12, .6, 2); }
    if (on('orgel') && !rest) L.forEach(function (q) { put('orgel', 'orgel', q[0], q[1] + (slow ? 0 : 12), .85, 2); });
    if (on('fue') && !(sc === 'p2' && i < 4) && !(sc === 'end' && n < 8)) L.forEach(function (q) { if (q[2] >= 1.5) put('fue', 'fue', q[0], q[1] + 2, .3, .07); put('fue', 'fue', q[0] + (q[2] >= 1.5 ? .07 : 0), q[1], .86, q[2]); });
    if (on('fue') && sc === 'p5') L.forEach(function (q) { if (q[2] >= .75) put('fue', 'fue', q[0], q[1] - 12, .45, q[2]); });
  }
  UP.KAWASONG = { bar: bar, LY: LY, SET: SET, INS: INS, CH: CH };
  UP.renderKawa = function (sc, sec, from, solo) { var BT = 60 / SET[sc][0], n = Math.round(sec * SR), o = new Float32Array(n), Y = LY[sc], b, i; for (b = 0; b * 4 * BT < sec; b++) bar(b + (from || 0), sc, function (l) { return (Y[l] || 0) > .02 && (!solo || solo === l); }, function (l, k, q, m, v, d) { var I = raw(k), st = DRUM[k] ? 1 : Math.pow(2, (m - I.root) / 12), t0 = Math.round((b * 4 + q) * BT * SR), L = I.sus ? Math.round((d * BT + .16) * SR) : 1e9, g = v * I.g * Y[l]; for (i = 0; i < L && t0 + i < n; i++) { var p = i * st, j = Math.floor(p); if (j + 1 >= I.a.length) break; var e = I.sus && i > L - 5120 ? (L - i) / 5120 : 1; o[t0 + i] += (I.a[j] * (1 - p + j) + I.a[j + 1] * (p - j)) * g * e; } }); return { a: o, sr: SR }; };

  // ================= 効果音 =================
  UP.SOUND_MORE = function (Q) {
    var ns = Q.ns, tn = Q.tn, be = Q.be, ch = Q.ch, R = Q.R, Gn = Q.GN, rn = function (a) { return 1 + (Math.random() * 2 - 1) * a; };
    function add(n, g, f) { R[n] = f; Gn[n] = g; }
    add('nage', 6, function (w, r) { ns(0, .03, .22, .26, 'bandpass', 500, 3200, .9); tn(0, .01, .14, .06, 'triangle', 220, 480); if (r === 0) ch(.06, [740, 1109, 1480], .05, .6, .06); });
    // 石が 水を たたく音：かわいた 高い音と、水の へこみ
    add('pasha', 7, function (w, r) { var k = w ? 1.22 : 1; tn(0, .001, .045, .26, 'sine', 980 * k * rn(.05), 420 * k); tn(.004, .002, .10, .16, 'sine', 250 * k, 520 * k); ns(0, .001, .05, .24, 'bandpass', 3400 * k, 1800, .9); ns(.015, .02, .22, .11, 'bandpass', 1500 * k, 700, .7); });
    add('yowa', 5, function () { tn(0, .002, .10, .20, 'sine', 300, 120); ns(0, .004, .18, .18, 'lowpass', 1100, 300); }); add('hazure', 5, function () { ns(0, .01, .10, .10, 'bandpass', 900, 500, 1); tn(0, .004, .09, .06, 'triangle', 210, 170); });
    add('chapun', 6, function () { tn(0, .004, .16, .28, 'sine', 210, 620); tn(.10, .004, .20, .16, 'sine', 160, 420); ns(0, .01, .5, .20, 'lowpass', 1200, 240); tn(.30, .003, .09, .08, 'sine', 520, 900); tn(.42, .003, .08, .06, 'sine', 640, 1100); });
    add('hi', 5, function (w, i) { be(0, 1175 * [1, 1.122, 1.26, 1.498, 1.682][(i || 0) % 5], .9, .09); be(.06, 1760, .7, .05); ns(0, .03, .3, .05, 'bandpass', 900, 2400, .8); });
    add('kousaku', 4, function () { ns(0, .02, .7, .22, 'bandpass', 500, 5200, .7); tn(0, .01, .5, .12, 'sawtooth', 147, 294); ch(.02, [587, 740, 880, 1175, 1480, 1760], .045, .9, .08); tn(0, .003, .4, .34, 'sine', 120, 46); });
    add('ishi', 6, function () { tn(0, .001, .05, .22, 'triangle', 1900, 1400); ns(0, .001, .06, .26, 'bandpass', 2600, 1100, 1.2); tn(0, .002, .08, .18, 'sine', 240, 110); }); add('ki', 6, function () { tn(0, .001, .11, .28, 'triangle', 420, 250); ns(0, .001, .07, .22, 'bandpass', 1100, 500, 1.3); }); add('tetsu', 5, function () { tn(0, .001, .7, .12, 'triangle', 392, 388); tn(0, .001, .5, .08, 'sine', 1046, 1030); tn(0, .001, .4, .05, 'sine', 1730, 1712); ns(0, .001, .08, .22, 'bandpass', 2400, 1200, 1); });
    add('kui', 4, function () { tn(0, .002, .35, .36, 'sine', 160, 40); ns(0, .002, .4, .28, 'bandpass', 2600, 500, .8); ch(.05, [1760, 1480, 1175], .05, .6, .06); tn(.1, .2, .9, .08, 'sawtooth', 70, 52); }); add('suimon', 3, function () { tn(0, .15, 1.2, .14, 'sawtooth', 62, 78); ns(0, .1, 1.3, .16, 'lowpass', 500, 260); tn(1.1, .002, .4, .20, 'sine', 110, 60); });
    add('toki', 4, function () { ch(0, [1480, 1760, 2217, 2637], .10, 1.3, .045); ns(0, .25, .9, .07, 'bandpass', 1200, 4200, 1.2); tn(0, .3, 1.0, .05, 'sine', 370, 740); }); add('nejire', 3, function () { tn(0, .5, .7, .10, 'sine', 620, 190); tn(0, .5, .7, .07, 'sine', 440, 150); ns(0, .4, .6, .12, 'bandpass', 2400, 400, 1.2); });
    add('tsuku', 3, function () { ch(0, [587, 740, 880, 1175, 1480], .11, 1.6, .09); ns(0, .1, 1.0, .07, 'bandpass', 900, 2600, .7); }); add('jari', 6, function () { for (var i = 0; i < 7; i++) ns(i * .035 + Math.random() * .02, .001, .03, .16 * (1 - i * .1), 'bandpass', 2400 * rn(.3), 1500, 1.4); });
    add('hikari', 2, function () { ch(0, [587, 880, 1175, 1480, 1760, 2349], .16, 2.4, .07); ns(0, 1.2, 1.6, .14, 'bandpass', 500, 4600, .7); tn(0, 1.0, 1.8, .08, 'sine', 147, 294); }); add('kutsu', 6, function () { tn(0, .002, .05, .14, 'sine', 170 * rn(.1), 80); ns(0, .002, .05, .15, 'bandpass', 900 * rn(.2), 500, 1.1); }); add('keru', 6, function () { tn(0, .001, .05, .16, 'triangle', 900, 500); ns(0, .001, .05, .2, 'bandpass', 2000, 900, 1.2); });
  };

  // ================= 鳴らす =================
  var new0 = UP.newSound; UP.newSound = function () {
    var A = new0(), cx = null, start0 = A.start, mute0 = A.mute, vol0 = A.vol, hush0 = A.hush, tick0 = A.tick, buf = {}, mg, mlp, wet, song = null, want = null, duck = 0, RV = null, quiet = false;
    NAME.forEach(function (k) { A.jobs.push(function () { raw(k); }); });
    A.start = function () { start0(); if (cx || !A.cx()) return; cx = A.cx(); mg = cx.createGain(); mg.gain.value = 0; mlp = cx.createBiquadFilter(); mlp.type = 'lowpass'; mlp.frequency.value = 18000; mlp.Q.value = .4; var ws = cx.createWaveShaper(), cu = new Float32Array(2049), i; for (i = 0; i < 2049; i++) { var u = (i / 1024 - 1) * 1.6; cu[i] = Math.tanh(u * .9) / .9 * .92; } ws.curve = cu; var pre = cx.createGain(); pre.gain.value = 1 / 1.6; mlp.connect(mg); mg.connect(pre); pre.connect(ws); ws.connect(cx.destination);
      var sr = cx.sampleRate, ir = cx.createBuffer(2, Math.round(sr * 2.0), sr), s = 77, c, q; for (c = 0; c < 2; c++) { q = ir.getChannelData(c); for (i = 0; i < q.length; i++) { s = (s * 16807) % 2147483647; q[i] = (s / 1073741823.5 - 1) * Math.pow(1 - i / q.length, 3) * (i < sr * .014 ? 0 : 1); } } var cv = cx.createConvolver(); cv.buffer = ir; wet = cx.createGain(); wet.gain.value = .26; wet.connect(cv); cv.connect(mlp);
      NAME.forEach(function (k) { var I = raw(k), b = cx.createBuffer(1, I.a.length, SR); b.getChannelData(0).set(I.a); buf[k] = b; }); river(); mix(); };
    function mix() { if (!cx) return; mg.gain.setTargetAtTime(A.muted ? 0 : A.bgmV * A.bgmV * 1.0 * (1 - .6 * duck), cx.currentTime, .08); mlp.frequency.setTargetAtTime(18000 * Math.pow(.07, duck), cx.currentTime, .12); if (RV) RV.out.gain.setTargetAtTime(A.muted || quiet ? 0 : A.sfxV, cx.currentTime, .05); }
    A.mute = function (m) { mute0(m); mix(); }; A.vol = function (b, s) { vol0(b, s); mix(); }; A.hush = function (k) { if (Math.abs(k - duck) > .02) { duck = k; mix(); } }; A.still = function (q) { quiet = !!q; mix(); };
    // ---- 曲 ----
    A.music = function (n) { want = n; }; A.wantMusic = function () { return want; }; A.song = function () { return song && { sc: song.sc, bar: song.nb }; };
    function take(sc) { var o = { sc: sc, g: SET[sc][1], bt: 60 / SET[sc][0], bus: cx.createGain(), lay: {}, at: cx.currentTime + .08, nb: 0 }; o.bus.gain.value = 1; o.bus.connect(mlp); NAME.forEach(function (l) { var g = o.lay[l] = cx.createGain(); g.gain.value = LY[sc][l] || 0; g.connect(o.bus); if (/^(orgel|fue|spad|koto|suzu)$/.test(l)) g.connect(wet); }); return o; }
    function drop(o, sec) { var t = cx.currentTime; o.bus.gain.cancelScheduledValues(t); o.bus.gain.setValueAtTime(o.bus.gain.value, t); o.bus.gain.linearRampToValueAtTime(.0001, t + sec); setTimeout(function () { NAME.forEach(function (l) { o.lay[l].disconnect(); }); o.bus.disconnect(); }, sec * 1000 + 700); }
    function note(o, l, k, t, m, v, d) { var I = INS[k], s = cx.createBufferSource(), g = cx.createGain(), e = v * I.g; s.buffer = buf[k]; if (!DRUM[k]) s.playbackRate.value = Math.pow(2, (m - I.root) / 12); g.gain.setValueAtTime(e, t); s.start(t); if (I.sus) { var x = t + d * o.bt; g.gain.setValueAtTime(e, x); g.gain.linearRampToValueAtTime(.0001, x + .16); s.stop(x + .18); } s.connect(g); g.connect(o.lay[l]); s.onended = function () { g.disconnect(); }; }
    function play() {
      if (!cx || cx.state !== 'running') return; var t = cx.currentTime, sc; if (want !== (song && song.sc)) { if (!want) { drop(song, 1.2); song = null; } else if (song && song.g === SET[want][1]) song.next = want; else { if (song) drop(song, 1.2); song = take(want); } } if (!song || A.muted) { if (song) song.at = 0; return; } if (song.at < t - .3) song.at = t + .06;
      while (song.at < t + .42) { if (song.next) { song.sc = song.next; song.next = null; NAME.forEach(function (l) { song.lay[l].gain.setTargetAtTime(LY[song.sc][l] || 0, song.at, .7); }); } sc = song.sc; bar(song.nb, sc, function (l) { return (LY[sc][l] || 0) > .02; }, function (l, k, q, m, v, d) { note(song, l, k, song.at + q * song.bt, m, v, d); }); song.at += 4 * song.bt; song.nb++; } }
    // 跳ねた時の 一音：いまの和音の中から。n = つづいた数、w = 紅 0/蒼 1、r = よしあし
    A.hop = function (n, w, r) { if (!cx || cx.state !== 'running' || A.muted) return; var i = 0, c, m; if (song) i = song.nb - Math.ceil(Math.max(0, song.at - cx.currentTime) / (4 * song.bt)); c = CH[((i % 16) + 16) % 16]; m = [c[1], c[2], c[3]][n % 3] + 12 * (1 + Math.floor((n % 9) / 3)) - (n % 9 > 7 ? 12 : 0); function one(k, m, v, q) { var s = cx.createBufferSource(), g = cx.createGain(); s.buffer = buf[k]; s.playbackRate.value = Math.pow(2, (m - INS[k].root) / 12); g.gain.value = v * INS[k].g * A.sfxV; s.connect(g); g.connect(A.end()); g.connect(wet); s.start(cx.currentTime + (q || 0)); s.onended = function () { g.disconnect(); }; } if (r === 'miss') { one('koto', c[1], .5); return; } one('koto', m, r === 'pita' ? 1.25 : .8); if (r === 'pita') { one('suzu', m + 12, 1.3); one('orgel', m + (w ? 12 : 0), .8, .02); } };
    // ---- 川：低い うねりと、さらさら ----
    function river() { var n = Math.round(cx.sampleRate * 3), b = cx.createBuffer(1, n, cx.sampleRate), d = b.getChannelData(0), s = 991, i, src; for (i = 0; i < n; i++) { s = (s * 16807) % 2147483647; d[i] = s / 1073741823.5 - 1; } src = cx.createBufferSource(); src.buffer = b; src.loop = true; RV = { out: cx.createGain(), L: {} }; RV.out.gain.value = 0; RV.out.connect(A.end()); [['lo', 'lowpass', 340, .5], ['hi', 'bandpass', 2100, .6], ['wi', 'bandpass', 800, .7], ['na', 'bandpass', 620, .6]].forEach(function (q) { var f = cx.createBiquadFilter(), g = cx.createGain(); f.type = q[1]; f.frequency.value = q[2]; f.Q.value = q[3]; g.gain.value = 0; src.connect(f); f.connect(g); g.connect(RV.out); RV.L[q[0]] = { f: f, g: g }; }); src.start(); }
    A.river = function (dt, q) { if (!RV || cx.state !== 'running') return; var t = cx.currentTime, k = q.k === undefined ? 1 : q.k; function set(n, v, c) { RV.L[n].g.gain.setTargetAtTime(v, t, c || .2); } set('lo', k * (.075 + .025 * Math.sin(t * .7))); set('hi', k * (.016 + .010 * Math.sin(t * 1.9) * Math.sin(t * .53))); set('wi', .15 * sm(14, 38, q.v || 0), .1); RV.L.wi.f.frequency.setTargetAtTime(450 + 30 * (q.v || 0), t, .1); set('na', .22 * (q.n || 0), .15); };
    A.tick = function (dt, o) { tick0(dt, o); play(dt); }; return A;
  };
})(typeof window !== 'undefined' ? window : globalThis);

// 音：曲（song.js）・海と滝の音・効果音。ぜんぶ、その場で作る（外のファイルは使わない）
//   var A = SHIO.newSound(); 読みこみのあいだに A.jobs を 1 つずつ。A.start()（押されてから）
//   A.music(曲 | 'none')・A.ev(出来事)・A.play(画面の音)・A.tick(dt, { rank, moon, alive })・A.mute(b)・A.vol(曲, 音)・A.pause(b)
(function (G) {
  'use strict';
  var T = G.SHIO = G.SHIO || {}, S = T.SONG, INS = S.INS, SR = S.SR, PI2 = Math.PI * 2, make = S.kit.make, fade = S.kit.fade, norm = S.kit.norm, tone = S.kit.tone;
  function cl(x, a, b) { return x < a ? a : x > b ? b : x; }
  function rs(s) { return function () { s = (s * 16807) % 2147483647; return s / 1073741823.5 - 1; }; }
  function gs(t, p, w) { var x = (t - p) / w; return Math.exp(-x * x); }
  /** 雑音を、動く高さ F(t) でこす。E(t) = 大きさ。md 0 = そのあたりの高さだけ、1 = それより高い所、2 = それより低い所 */
  function sift(sec, seed, F, q, E, md) { var r = rs(seed), lo = 0, bd = 0; return norm(make(sec, function (t) { var g = 2 * Math.sin(Math.PI * Math.min(.2, F(t) / SR)), h; lo += g * bd; h = r() - lo - q * bd; bd += g * h; return (md === 1 ? h : md === 2 ? lo : bd) * E(t); })); }
  /** どん：高さが f0 から f1 へ、すっと下がる */
  function don(sec, f0, f1, k, d) { return fade(make(sec, function (t) { return Math.sin(PI2 * (f1 * t + (f0 - f1) / k * (1 - Math.exp(-k * t)))) * Math.exp(-d * t); }), .0004, Math.min(.1, sec * .3)); }
  /** こもった雑音 */
  function dull(sec, seed, c, d, at) { var r = rs(seed), q = 0, w = 0; return norm(fade(make(sec, function (t) { q += (r() - q) * c; w += (q - w) * c; return w * Math.exp(-d * t) * (at ? Math.min(1, t / at) : 1); }), .0004, Math.min(.1, sec * .3))); }
  /** 重ねる：[音, 何秒から, 大きさ, 速さ] */
  function mix(sec) { var o = new Float32Array(Math.round(sec * SR)), k, i; for (k = 1; k < arguments.length; k++) { var q = arguments[k], a = q[0], s = Math.round((q[1] || 0) * SR), g = q[2] === undefined ? 1 : q[2], rt = q[3] || 1; for (i = 0; s + i < o.length; i++) { var x = i * rt, j = x | 0; if (j + 1 >= a.length) break; o[s + i] += (a[j] + (a[j + 1] - a[j]) * (x - j)) * g; } } return norm(fade(o, 0, Math.min(.06, sec * .2))); }
  /** 札のひらひら：n 枚ぶんの、かるい音 */
  function para(sec, n, seed, w) { var r = rs(seed), o = new Float32Array(Math.round(sec * SR)), k, i; for (k = 0; k < n; k++) { var u = cl((k + .5 + r() * .45) / n, 0, 1), s = Math.round(u * (sec - .03) * SR), g = (w ? w(u) : 1) * (.55 + .45 * Math.abs(r())), q = 0, c = .35 + .3 * Math.abs(r()), f = PI2 * (1700 + 1700 * Math.abs(r())) / SR; for (i = 0; i < 700 && s + i < o.length; i++) { var x = r(); q += (x - q) * c; o[s + i] += g * ((x - q) * .8 * Math.exp(-i / 34) + .5 * Math.sin(f * i) * Math.exp(-i / 90)); } } return norm(o); }
  /** 札を打つ：ぱしっ */
  function pasi(seed, f) { var r = rs(seed), q = 0, w = .9 + (seed % 7) * .03; return norm(fade(make(.17, function (t) { var x = r(); q += (x - q) * .55; return (x * .45 + q * .9) * Math.exp(-t * 210) + .55 * Math.sin(PI2 * 1180 * f * t) * Math.exp(-t * 85) + .42 * Math.sin(PI2 * 1960 * f * w * t + 1) * Math.exp(-t * 120) + .26 * Math.sin(PI2 * 3240 * f * t + 2) * Math.exp(-t * 170) + .55 * Math.sin(PI2 * (205 * f * t + .5 * (1 - Math.exp(-t * 70)))) * Math.exp(-t * 44); }), .0002, .04)); }
  /** ひと振り：風を切る音に、札 n 枚のはためき */
  function sw(sec, seed, f0, f1, f2, pk, n) {
    var a = sift(sec, seed, function (t) { var u = t / sec; return u < pk ? f0 + (f1 - f0) * Math.pow(u / pk, 1.6) : f2 + (f1 - f2) * Math.pow(1 - (u - pk) / (1 - pk), 2); }, .75, function (t) { var p = pk * sec; return t < p ? Math.pow(t / p, 1.8) : Math.pow(Math.max(0, 1 - (t - p) / (sec - p)), 1.7); }); return n ? mix(sec, [a], [para(sec * .8, n, seed + 5, function (u) { return Math.sin(Math.PI * Math.min(1, u * .9 + .1)); }), .02, .5]) : a;
  }
  /** 紙・じゃり・火花：こまかいはじけが、1 秒に D(t) こ */
  function kami(sec, seed, D, E, f0, f1) { var r = rs(seed), N = Math.round(sec * SR), o = new Float32Array(N), t = .001, i; f0 = f0 || 1700; f1 = f1 || 6900; while (t < sec - .004) { var u = Math.abs(r()), f = PI2 * (f0 + (f1 - f0) * Math.abs(r())) / SR, k = 1 / (10 + 46 * Math.abs(r())), g = E(t) * (.12 + u * u * u), s = Math.round(t * SR), p = r() * 3; for (i = 0; i < 220 && s + i < N; i++) o[s + i] += g * Math.sin(p + f * i) * Math.exp(-i * k); t += (.15 + 1.7 * Math.abs(r())) / D(t); } return norm(o); }
  /** はばたき */
  function hane(sec, seed, hz, E) { return sift(sec, seed, function (t) { return 620 + 420 * Math.sin(PI2 * hz * t); }, .9, function (t) { return E(t) * Math.pow(Math.max(0, Math.sin(Math.PI * ((t * hz) % 1))), 3); }); }
  /** きしみ：ひっかかっては、すべる。R(t) = 1 秒に何回、res = 鳴る高さ */
  function gigi(sec, seed, R, E, res) { var r = rs(seed), p = 0, q = res.map(function (a) { return [2 * a[1] * Math.cos(PI2 * a[0] / SR), -a[1] * a[1], 0, 0, a[2]]; }); return norm(make(sec, function (t) { var x = 0, s = 0, k; p += R(t) * (1 + .4 * r()) / SR; if (p >= 1) { p -= 1; x = 1 + .5 * r(); } for (k = 0; k < q.length; k++) { var a = q[k], y = x + a[0] * a[2] + a[1] * a[3]; a[3] = a[2]; a[2] = y; s += y * a[4]; } return s * E(t); })); }
  var VO = [[800, 1200, 2700], [300, 2300, 3000], [340, 1300, 2300], [500, 1900, 2600], [500, 900, 2600]];
  /** ささやき声。n = 音の数、up = 声の高さ */
  function sasa(sec, seed, n, up) {
    var r = rs(seed), y = [], i, b = [[0, 0], [0, 0], [0, 0]], w = [1, .6, .35], lo = 0; for (i = 0; i < n; i++) y.push([Math.floor(Math.abs(r()) * 4.99), .55 + .45 * Math.abs(r()), Math.abs(r()) < .45 ? 1 : 0]);
    return norm(make(sec, function (t) { var u = t / sec * n, j = Math.min(n - 1, u | 0), f = u - j, q = y[j], V = VO[q[0]], x = r(), s = 0, k; for (k = 0; k < 3; k++) { var g = 2 * Math.sin(Math.PI * Math.min(.2, V[k] * (up || 1) / SR)), B = b[k]; B[0] += g * B[1]; B[1] += g * (x - B[0] - .16 * B[1]); s += B[1] * w[k]; } lo += (x - lo) * .5; return (s * q[1] * Math.pow(Math.max(0, Math.sin(Math.PI * Math.min(1, f * 1.08))), .8) + (x - lo) * q[2] * 1.4 * Math.exp(-f * 9)) * Math.min(1, (sec - t) * 8); }));
  }
  function rev(a) { return Float32Array.from(a).reverse(); }
  /** 小さい鈴が、いっせいに */
  function suzu(sec, seed, n, f0) { var r = rs(seed), o = new Float32Array(Math.round(sec * SR)), k, i; for (k = 0; k < n; k++) { var f = PI2 * f0 * (1 + 1.1 * Math.abs(r())) / SR, s = Math.round(Math.abs(r()) * .09 * SR), d = (9 + 9 * Math.abs(r())) / SR, g = .4 + .6 * Math.abs(r()), p = r() * 3; for (i = 0; s + i < o.length; i++) o[s + i] += g * Math.sin(p + f * i) * Math.exp(-i * d) * Math.min(1, i / 30); } return norm(o); }
  /** 輪にする：おしりを、頭にとけこませる */
  function loop(a, x) { var n = a.length - Math.round(x * SR), m = a.length - n, o = a.slice(0, n), i; for (i = 0; i < m; i++) { var k = i / m; o[i] = a[i] * Math.sqrt(k) + a[n + i] * Math.sqrt(1 - k); } return o; }
  function one() { return 1; } function up(p, sec) { return function (t) { return Math.pow(Math.sin(Math.PI * Math.min(1, t / sec)), p); }; } function de(k) { return function (t) { return Math.exp(-k * t); }; }  // ---- このステージの音のもと ----
  /** 月の刃が空を切る：風の音に、うすい金の響きが、すっと乗る */
  function yaiba(sec, seed, f1, f, n) { return mix(sec + .5, [sw(sec, seed, f1 * .25, f1, f1 * .35, .36, 0), 0, 1], [tone(f, sec + .5, [[1, .5, 9], [1.503, .32, 11], [2.74, .22, 15], [4.07, .10, 22]]), .035, .30], [n ? suzu(.4, seed + 3, n, 3400) : new Float32Array(8), .05, .16]); }
  /** 影を斬る：するどい切れ味 → 水のような手ごたえ → 低い芯 */
  function kiru(seed, k) { return mix(.42, [sift(.10, seed, function (t) { return 7200 - 42000 * t; }, .5, de(46)), 0, .95], [sift(.26, seed + 1, function (t) { return 1900 * k * Math.exp(-t * 9) + 260; }, .55, function (t) { return Math.min(1, t * 160) * Math.exp(-t * 17); }), .004, .85], [don(.3, 210 * k, 62, 34, 17), 0, .85], [tone(1, .3, [[2310 * k, .4, 30], [3620 * k, .25, 42]]), .004, .30]); }
  function awa(sec, seed, n, f0, f1) { var r = rs(seed), o = new Float32Array(Math.round(sec * SR)), k, i; for (k = 0; k < n; k++) { var s = Math.round(Math.abs(r()) * (sec - .09) * SR), f = f0 + (f1 - f0) * Math.abs(r()), g = .3 + .7 * Math.abs(r()), p = 0; for (i = 0; i < 2600 && s + i < o.length; i++) { p += PI2 * f * (1 + .9 * (1 - Math.exp(-i / 420))) / SR; o[s + i] += g * Math.sin(p) * Math.exp(-i / 520) * Math.min(1, i / 40); } } return norm(o); }

  function sasaruMoto() { return sift(.12, 875, function (t) { return 6800 - 38000 * t; }, .45, de(40)); }

  // ================= 効果音 =================
  var FX = {
    sw1: function () { return yaiba(.24, 101, 4300, 1174.7, 0); }, sw2: function () { return yaiba(.26, 131, 4900, 1318.5, 0); }, sw3: function () { return yaiba(.30, 151, 3800, 1046.5, 0); },
    big: function () { return mix(1.1, [yaiba(.5, 171, 3000, 880, 8), 0, 1], [don(.5, 150, 56, 9, 7), .05, .5]); },
    maru: function () { return mix(1.3, [sift(.9, 211, function (t) { return 900 + 2900 * Math.pow(Math.sin(PI2 * 2.2 * t), 2); }, .5, up(1, .9)), 0, .9], [tone(880, 1.2, [[1, .5, 4], [1.5, .3, 5], [2.76, .2, 7], [4.1, .08, 11]]), .03, .34]); },
    kiru1: function () { return kiru(301, 1); }, kiru2: function () { return kiru(311, 1.18); }, kiru3: function () { return kiru(331, .86); },
    dosu: function () { return mix(.7, [don(.65, 170, 40, 24, 8), 0, 1], [dull(.35, 5, .24, 22), 0, .85], [kiru(341, .7), 0, .7]); },
    kan: function () { return mix(.45, [tone(1, .4, [[1240, .6, 18], [1985, .5, 24], [3260, .35, 36], [4870, .16, 52]]), 0, .9], [don(.18, 230, 118, 44, 26), 0, .6]); },
    ware: function () { return mix(1.5, [kami(.7, 351, function (t) { return 900 * Math.exp(-t * 4) + 50; }, de(5), 1900, 7600), 0, 1], [tone(1, 1.4, [[660, .5, 5], [990, .5, 6], [1980, .4, 9], [2970, .3, 13]]), 0, .55], [don(.9, 165, 40, 14, 6), 0, .95]); },
    // 海へ帰る：影が光の花びらにほどける
    kaeru: function () { return mix(1.6, [sift(1.3, 221, function (t) { return 1700 + 3300 * t; }, .6, function (t) { return Math.min(1, t * 9) * Math.pow(1 - t / 1.3, 1.6); }), 0, .55], [suzu(1.1, 225, 10, 2300), .04, .6], [awa(1, 229, 16, 700, 1900), .1, .45]); },
    deru: function () { return mix(1.2, [sift(1.1, 391, function (t) { return 260 + 900 * t; }, .4, up(1.3, 1.1)), 0, .8], [awa(1, 393, 22, 180, 620), 0, .8], [don(.7, 60, 90, 4, 5), .1, .5]); },
    kizasi: function () { return mix(.95, [fade(norm(tone(1760, .8, [[1, .6, 5], [1.059, .5, 5.5], [2.02, .3, 9], [3.01, .2, 14]])), .012, .1), 0, 1], [sift(.5, 331, function (t) { return 900 + 4200 * t; }, .5, up(1.5, .5)), 0, .4]); },
    kizasi2: function () { return mix(1.3, [don(1.2, 58, 84, 1.6, 1.8), 0, 1], [tone(1, 1.1, [[587.3, .6, 3], [622.3, .5, 3], [1174, .3, 5]]), 0, .55], [sift(1.1, 335, function (t) { return 160 + 900 * t * t; }, .5, up(1.4, 1.1)), 0, .7]); },
    tama: function () { return mix(.7, [tone(1046.5, .6, [[1, .5, 8], [2.01, .3, 12], [2.9, .2, 18]]), 0, .8], [awa(.4, 361, 5, 500, 1100), 0, .7]); },
    kaesi: function () { return mix(1, [tone(2093, .9, [[1, .5, 5], [1.5, .4, 6], [2.76, .2, 10]]), 0, .8], [kiru(371, 1.35), 0, .8], [yaiba(.24, 373, 5600, 1568, 0), .02, .7]); },
    wa: function () { return mix(1.4, [don(1.2, 100, 36, 11, 4), 0, 1], [sift(1.1, 381, function (t) { return 1900 * Math.exp(-t * 2.4) + 200; }, .5, function (t) { return Math.min(1, t * 30) * Math.exp(-t * 3.4); }), 0, .8], [awa(.8, 383, 20, 300, 1100), .06, .35]); },
    otosu: function () { return mix(1.8, [don(1.6, 130, 30, 9, 3), 0, 1.1], [dull(1, 401, .16, 6), 0, 1], [kiru(405, .6), 0, .7], [tone(1, 1.6, [[587.3, .5, 3], [880, .4, 3.6], [1760, .25, 6]]), .02, .4], [awa(1, 407, 24, 300, 1300), .08, .35]); },
    tobu: function () { return mix(.5, [sift(.34, 421, function (t) { return 500 + 2600 * t; }, .7, up(1.2, .34)), 0, .8], [awa(.25, 423, 4, 500, 1200), 0, .4]); },
    tobu2: function () { return mix(.9, [sift(.34, 425, function (t) { return 700 + 3200 * t; }, .7, up(1.2, .34)), 0, .6], [tone(1174.7, .8, [[1, .5, 6], [1.5, .4, 7], [2, .2, 9]]), .02, .6]); },
    tsuku: function () { return mix(.32, [dull(.2, 495, .3, 30), 0, .7], [don(.2, 130, 70, 34, 26), 0, .8], [awa(.28, 497, 7, 420, 1300), 0, .4]); },
    kawasu: function () { return mix(.42, [sift(.4, 431, function (t) { return 700 + 4200 * gs(t, .12, .08); }, .7, function (t) { return gs(t, .13, .08); }), 0, 1], [suzu(.3, 433, 4, 3000), .04, .2]); },
    ma: function () { return mix(2.6, [tone(1760, 2.5, [[1, .5, 2], [1.003, .4, 1.8], [1.5, .3, 2.6], [2.76, .25, 4], [5.4, .14, 8]]), .01, .8], [suzu(1.1, 437, 16, 3100), 0, .55], [don(1.3, 110, 32, 7, 3), 0, .85], [rev(sift(.35, 439, function (t) { return 5200 - 9000 * t; }, .5, de(7))), 0, .4]); },
    modoru: function () { return mix(.8, [sift(.7, 441, function (t) { return 3200 * Math.exp(-t * 4) + 300; }, .5, up(1, .7)), 0, .8], [don(.5, 60, 100, 5, 8), .1, .4]); },
    ita: function () { return mix(.65, [don(.4, 220, 60, 24, 13), 0, 1], [dull(.26, 447, .3, 22), 0, .8], [kami(.35, 443, function () { return 620; }, de(9), 1500, 5200), .02, .5]); },
    taore: function () { return mix(2.6, [don(2.4, 150, 34, 3, 1.6), 0, 1], [sift(1.8, 451, function (t) { return 1700 * Math.exp(-t * 2.4) + 120; }, .5, de(2)), 0, .5], [tone(1, 2.4, [[587.3, .5, 1.6], [698.5, .4, 1.8], [880, .3, 2]]), .05, .4]); },
    asi1: function () { return mix(.2, [awa(.18, 481, 3, 620, 1300), 0, .5], [sift(.13, 483, function (t) { return 2600 - 9000 * t; }, .7, up(.8, .13)), 0, .8], [don(.1, 150, 90, 40, 40), 0, .4]); }, asi2: function () { return mix(.2, [awa(.18, 485, 3, 540, 1150), 0, .5], [sift(.14, 487, function (t) { return 2200 - 8000 * t; }, .7, up(.8, .14)), 0, .8], [don(.1, 136, 84, 40, 40), 0, .4]); },
    basya: function () { return mix(.8, [sift(.6, 491, function (t) { return 2600 * Math.exp(-t * 4) + 500; }, .4, function (t) { return Math.min(1, t * 50) * Math.exp(-t * 7); }), 0, 1], [awa(.7, 493, 16, 400, 1500), .04, .5]); },
    tic: function () { return norm(fade(tone(1, .14, [[1760, .6, 40], [2640, .3, 60]]), .001, .03)); }, tok: function () { return norm(fade(tone(1, .5, [[1174.7, .7, 12], [1762, .5, 15], [3200, .2, 30]]), .001, .08)); },
    // 蹴り：重い風と、芯のある当たり。 石：扉と鏡がずれる。 玉：月の玉をはじく。 青：青い月が満ちて、はじける
    keri: function () { return mix(.5, [don(.42, 260, 58, 30, 13), 0, 1], [dull(.22, 701, .34, 30), 0, .9], [sift(.2, 703, function (t) { return 5200 - 21000 * t; }, .5, de(26)), 0, .6], [tone(1, .4, [[1480, .4, 20], [2230, .25, 28]]), .004, .3]); },
    isi: function () { return mix(2.4, [dull(2.2, 711, .10, 1.5, .25), 0, 1], [kami(2, 713, function (t) { return 420 * Math.exp(-t * .8) + 30; }, de(1.4), 300, 1900), 0, .6], [don(1.2, 70, 34, 6, 3), 1.2, .9]); },
    kagami: function () { return mix(1.1, [dull(.4, 721, .16, 7, .04), 0, .8], [tone(1, 1, [[1318.5, .5, 5], [1975.5, .35, 6], [3951, .2, 10]]), .16, .7]); },
    hajiku: function () { return mix(1.2, [don(.3, 300, 110, 30, 15), 0, .9], [tone(1, 1.1, [[880, .6, 5], [1322, .4, 6], [2640, .2, 11]]), 0, .7], [suzu(.5, 731, 6, 2600), .02, .4]); },
    aoi: function () { return mix(3.4, [sift(.75, 741, function (t) { return 300 + 5200 * t * t; }, .5, function (t) { return Math.pow(t / .75, 2); }), 0, .8], [tone(1, 1, [[293.7, .4, 1.2], [440, .4, 1.2]]), 0, .3], [don(1.9, 120, 28, 7, 2.2), .72, 1.2], [dull(1.2, 743, .2, 5), .72, .8], [tone(1, 2.5, [[587.3, .5, 1.7], [880, .45, 1.9], [1174.7, .3, 2.2], [1762, .25, 3]]), .74, .6], [suzu(1.8, 745, 26, 2300), .74, .6], [awa(1.6, 747, 36, 300, 1500), .8, .4]); },
    otiru: function () { return mix(1.7, [sift(1.2, 751, function (t) { return 2400 * Math.exp(-t * 5) + 240; }, .4, function (t) { return Math.min(1, t * 60) * Math.exp(-t * 3.4); }), 0, 1], [don(.9, 120, 40, 9, 5), 0, .9], [awa(1.5, 753, 40, 220, 900), .1, .7]); },
    // 登る塔の仕掛け。 どど：潮がせり上がる地鳴り。 うず：潮の輪が鳴り、噴き上がる。 ひび・くず：段がゆれて、落ちる
    dodo: function () { return mix(5, [dull(4.8, 801, .05, .35, .9), 0, 1], [don(4, 30, 54, .5, .55), 0, .9], [awa(4.4, 803, 64, 120, 440), .3, .5], [kami(3.6, 805, function () { return 150; }, de(.5), 200, 900), .2, .35]); },
    uzu0: function () { return mix(1.05, [awa(1, 811, 26, 240, 950), 0, .75], [sift(1, 813, function (t) { return 220 + 1700 * t * t; }, .45, up(1.4, 1.05)), 0, .8]); },
    uzu1: function () { return mix(2, [sift(1.7, 815, function (t) { return 3400 * Math.exp(-t * 1.6) + 520; }, .4, function (t) { return Math.min(1, t * 30) * Math.exp(-t * 2); }), 0, 1], [don(.7, 92, 44, 8, 5), 0, .9], [awa(1.7, 817, 44, 400, 1700), .05, .55], [suzu(.9, 819, 8, 2400), .05, .3]); },
    hibi: function () { return mix(.75, [kami(.65, 821, function () { return 240; }, de(4.5), 900, 3800), 0, .9], [dull(.35, 823, .25, 15), 0, .7]); },
    kuzu: function () { return mix(1.8, [dull(1.6, 825, .14, 3.2, .02), 0, 1], [kami(1.4, 827, function (t) { return 520 * Math.exp(-t * 2) + 40; }, de(2.2), 400, 2600), 0, .8], [don(.5, 110, 50, 14, 9), 0, .7]); },
    // 結び。 ひざ：影がひざをつく。 おさめ：刃を納める。 とどく：手がとどいて、胸がふたつ鳴る
    hiza: function () { return mix(2.6, [don(2.1, 112, 30, 4, 2), 0, 1], [tone(1, 2.4, [[440, .5, 1.6], [466.2, .35, 1.8], [220, .4, 1.3]]), .03, .6], [awa(1.3, 841, 14, 200, 800), .1, .5]); },
    osame: function () { return mix(1.9, [sift(.8, 831, function (t) { return 5200 - 5200 * t; }, .6, up(1.2, .8)), 0, .5], [tone(1, 1.5, [[1760, .5, 3], [2637, .3, 4], [3520, .2, 6]]), .5, .7]); },
    todoku: function () { return mix(2.4, [tone(1, 2.3, [[880, .5, 1.5], [1318.5, .35, 1.8], [1760, .2, 2.6]]), 0, .8], [don(.5, 72, 50, 10, 9), .06, .75], [don(.5, 66, 48, 10, 10), .36, .5]); },
    // 月の刃の形。 ひく：弦がきしみ、光が集まる。 はなつ・おもい：弦がはねて、矢が空をさく。 ささる：とおくで、するどく。 まと：眠った月が、目を覚ます
    hiku: function () { return mix(1.5, [gigi(1.3, 861, function (t) { return 26 + 70 * t; }, function (t) { return Math.min(1, t * 6) * Math.exp(-t * 1.5); }, [[420, .985, 1], [980, .975, .7], [2100, .96, .35]]), 0, .55], [sift(1.4, 863, function (t) { return 500 + 2600 * t; }, .35, function (t) { return Math.min(1, t * 1.6) * .8; }), 0, .45]); },
    hanatu: function () { return mix(.75, [tone(1, .5, [[196, .7, 13], [393, .45, 17], [789, .3, 24], [1580, .16, 34]]), 0, .85], [sift(.42, 865, function (t) { return 6400 * Math.exp(-t * 6) + 700; }, .5, function (t) { return Math.min(1, t * 120) * Math.exp(-t * 9); }), .004, .9], [dull(.08, 867, .6, 60), 0, .5]); },
    omoi: function () { return mix(1.7, [tone(1, .8, [[98, .8, 7], [197, .5, 9], [395, .35, 14], [792, .2, 22]]), 0, .9], [sift(.9, 869, function (t) { return 7600 * Math.exp(-t * 4) + 420; }, .45, function (t) { return Math.min(1, t * 90) * Math.exp(-t * 4.6); }), 0, 1], [don(.7, 190, 42, 16, 7), 0, .8], [tone(1, 1.6, [[1174.7, .4, 3], [1760, .3, 3.6], [2349, .2, 5]]), .02, .35], [suzu(1, 871, 12, 2600), .03, .35]); },
    sasaru: function () { return mix(.4, [sift(.12, 873, function (t) { return 6800 - 38000 * t; }, .45, de(40)), 0, .9], [don(.22, 320, 90, 40, 22), 0, .8], [tone(1, .35, [[1864, .4, 20], [2793, .3, 26]]), .003, .5]); },
    mato: function () { return mix(2.6, [tone(1, 2.5, [[1, .5, 1.6], [2.001, .35, 2.2], [3.01, .2, 3.4], [5.42, .1, 7]].map(function (q) { return [q[0] * 587.3, q[1], q[2]]; })), 0, .9], [sasaruMoto(), 0, .4], [suzu(1.2, 877, 9, 2400), .05, .35]); },
    chigau: function () { return mix(1.1, [tone(1, 1, [[311.1, .5, 5], [329.6, .5, 5], [466.2, .25, 8]]), 0, .9], [dull(.3, 879, .2, 14), 0, .6]); },
    // 輪：ゆっくり重い、まるいうなり。 うけ：手にもどる。 ひらく：足もとに、月が開く。 とまる：振り子が、時ごと止まる
    waha: function () { return mix(1, [sift(.7, 881, function (t) { return 300 + 1900 * Math.pow(Math.sin(Math.PI * Math.min(1, t / .55)), 2); }, .4, up(1.1, .66)), 0, 1], [tone(1, .95, [[220, .5, 4.5], [331, .35, 5.5], [662, .2, 9]]), .03, .5], [don(.5, 120, 52, 10, 8), .06, .55]); },
    uke: function () { return mix(.8, [tone(1, .75, [[1318.5, .5, 7], [1980, .35, 9], [2640, .2, 13]]), 0, .8], [don(.2, 200, 96, 36, 22), 0, .7], [sift(.14, 885, function (t) { return 4200 - 20000 * t; }, .5, de(28)), 0, .5]); },
    hiraku: function () { return mix(1.8, [tone(1, 1.7, [[440, .5, 2.6], [660, .4, 3], [880, .3, 3.8], [1320, .2, 5]]), 0, .8], [sift(.5, 887, function (t) { return 400 + 3600 * t; }, .5, up(1.3, .5)), 0, .7], [don(.4, 90, 150, 6, 9), 0, .6], [suzu(.9, 889, 7, 2700), .06, .3]); },
    tomaru: function () { return mix(1.9, [tone(1, 1.8, [[987.8, .5, 3], [1480, .4, 3.6], [2217, .25, 5]]), 0, .8], [dull(.3, 891, .3, 18), 0, .8], [rev(sift(.4, 893, function (t) { return 4200 - 7000 * t; }, .5, de(6))), 0, .4]); },
    // 形が変わる：うすい硝子が、すっとすべる
    kaware: function () { return mix(.6, [sift(.22, 895, function (t) { return 1600 + 9000 * t; }, .6, up(1.2, .22)), 0, .55], [tone(1, .55, [[1, .5, 8], [1.5, .35, 10], [2, .25, 13]].map(function (q) { return [q[0] * 1174.7, q[1], q[2]]; })), .05, .8]); },
    // 輪がまわっている間、ずっと
    unari: function () { return norm(loop(make(1.6, (function () { var r = rs(897), a = 0, b = 0; return function (t) { var e = .5 - .5 * Math.cos(PI2 * 5 * t / 1.2), x = r(); a += (x - a) * (.05 + .16 * e); b += (a - b) * .02; return (a - b) * (.35 + .65 * e) + .10 * Math.sin(PI2 * 220 * t) * e; }; })()), .4)); },
    // 高い所の風
    kaze: function () { return norm(loop(sift(8.5, 851, function (t) { return 430 + 240 * Math.sin(PI2 * t / 8.5) + 130 * Math.sin(PI2 * 3 * t / 8.5 + 1); }, .22, function (t) { return .55 + .45 * Math.sin(PI2 * 2 * t / 8.5 + 2); }), 1)); },
    // 輪にして、ずっと鳴らす：引き潮のうねり
    nami: function () { return norm(loop(make(9.5, (function () { var r = rs(641), a = 0, b = 0; return function (t) { var x = r(), e = .35 + .65 * Math.pow(.5 + .5 * Math.sin(PI2 * t / 4.4 - 1), 2); a += (x - a) * (.03 + .10 * e); b += (a - b) * .004; return (a - b) * e; }; })()), 1.2)); }
  };
  var LV = { sw1: .20, sw2: .20, sw3: .21, big: .34, maru: .34, kiru1: .74, kiru2: .70, kiru3: .78, dosu: .95, kan: .5, ware: .95, kaeru: .55, deru: .5, kizasi: .55, kizasi2: .85, tama: .4, kaesi: .8, wa: .85, otosu: 1.15, tobu: .3, tobu2: .38, tsuku: .4, kawasu: .5, ma: .85, modoru: .4, ita: .9, taore: .95, asi1: .13, asi2: .13, basya: .3, tic: .22, tok: .4, keri: .95, isi: .8, kagami: .5, hajiku: .6, aoi: 1.1, otiru: .8, dodo: 1.15, uzu0: .34, uzu1: .62, hibi: .5, kuzu: .7, hiza: .9, osame: .5, todoku: .8, hiku: .34, hanatu: .36, omoi: .95, sasaru: .6, mato: .62, chigau: .6, waha: .46, uke: .5, hiraku: .6, tomaru: .6, kaware: .42 };
  var NG = { cel: .34, rin: .3, choir: .28, odai: .92, dora: .42, koto: .5, bell: .6 };

  T.newSound = function (given) {
    var A = { ready: false, muted: false, bgmV: .6, sfxV: .8, id: 'none', notes: 0, miss: {}, jobs: [], ran: {} }, FN = Object.keys(FX), raw = {};
    var cx = null, top, out, slow, mus, mlp, musw, room, cv, bell, noi, ib = {}, buf = {}, W = {}, to = {}, cur = null, old = [], heat = 0, tat = 0, tatW = 0, duck = 0, held = false, vo = 0, lastT = {}, rnd = rs(20261231), foot = 0, chain = 0, chainT = -9;
    S.ALL.filter(function (q) { return /^(koto|shaku|str|spic|choir|cel|rin|bell|bass|low|odai|taiko|shime|kane|dora)$/.test(q[0]); }).forEach(function (q) { A.jobs.push(function () { S.raw(q[0], q[1]); }); }); FN.forEach(function (n) { A.jobs.push(function () { raw[n] = FX[n](); }); });
    function live() { return !!cx && A.ready && (!!given || cx.state === 'running'); }
    function R01() { return Math.abs(rnd()); }
    function gain(v, dst) { var g = cx.createGain(); g.gain.value = v; if (dst) g.connect(dst); return g; }
    function filt(ty, f, q, dst) { var b = cx.createBiquadFilter(); b.type = ty; b.frequency.value = f; b.Q.value = q; if (dst) b.connect(dst); return b; }
    function pan(v, dst) { if (!cx.createStereoPanner) return dst; var p = cx.createStereoPanner(); p.pan.value = cl(v, -1, 1); p.connect(dst); return p; }
    function slide(id, p, v, tc) { var w = to[id]; if (w !== undefined && Math.abs(v - w) <= Math.abs(w) * .02 + 1e-5) return; to[id] = v; p.setTargetAtTime(v, cx.currentTime, tc); }
    function abuf(a) { var b = cx.createBuffer(1, a.length, SR); b.getChannelData(0).set(a); return b; }
    function build() {
      var i, c, r = rs(1234567), sr = cx.sampleRate, cu = new Float32Array(4097), ws = cx.createWaveShaper(); for (i = 0; i < 4097; i++) { var u = (i / 2048 - 1) * 2, au = Math.abs(u); cu[i] = au <= .7 ? u : (u < 0 ? -1 : 1) * (.7 + .28 * Math.tanh((au - .7) / .28)); } ws.curve = cu; ws.connect(cx.destination);
      top = gain(1, gain(.5, ws)); var cp = cx.createDynamicsCompressor(); cp.threshold.value = -14; cp.knee.value = 12; cp.ratio.value = 5; cp.attack.value = .003; cp.release.value = .16; cp.connect(top); slow = filt('lowpass', 18000, .4, filt('highpass', 40, .6, cp)); out = gain(.8, slow);
      // 海の上の遺跡の、長いひびき
      var ir = cx.createBuffer(2, Math.round(sr * 3.2), sr), ch, q; for (ch = 0; ch < 2; ch++) { c = ir.getChannelData(ch); q = 0; for (i = 0; i < c.length; i++) { var k = i / c.length; q += (r() - q) * (.85 - .6 * Math.sqrt(k)); c[i] = i < sr * .02 ? 0 : q * Math.pow(1 - k, 3); } } cv = cx.createConvolver(); cv.buffer = ir; cv.connect(gain(.5, top)); room = gain(.24, cv); slow.connect(room);
      mlp = filt('lowpass', 18000, .5, filt('highpass', 34, .6, top)); mus = gain(0, mlp); musw = gain(0, cv); bell = gain(0, top); bell.connect(gain(.6, cv));
      S.ALL.forEach(function (a) { var x = INS[a[0]].a[a[1]]; if (x) ib[a[0] + a[1]] = abuf(x); }); FN.forEach(function (n) { buf[n] = abuf(raw[n] || (raw[n] = FX[n]())); });
      noi = cx.createBuffer(1, Math.round(sr * 3.1), sr); c = noi.getChannelData(0); for (i = 0; i < c.length; i++) c[i] = r(); var w = cx.createBufferSource(), f = filt('bandpass', 1900, .35), g = gain(.030, out); w.buffer = noi; w.loop = true; w.connect(f); f.connect(g); w.start(); W.taki = g;
      var s = cx.createBufferSource(); s.buffer = buf.nami; s.loop = true; W.nami = gain(.16, out); s.connect(W.nami); s.start(); s = cx.createBufferSource(); s.buffer = buf.unari; s.loop = true; W.unari = gain(0, out); s.connect(W.unari); s.start(); s = cx.createBufferSource(); s.buffer = buf.kaze; s.loop = true; W.kaze = gain(.02, out); s.connect(W.kaze); s.start();
    }
    A.start = function () { if (cx) { if (cx.state !== 'running' && cx.state !== 'closed' && !held && !given) { var q = cx.resume(); if (q && q.catch) q.catch(function () { }); } return; } if (given) cx = given; else { var AC = G.AudioContext || G.webkitAudioContext; if (!AC) return; try { cx = new AC({ latencyHint: 'interactive' }); } catch (_) { return; } } build(); A.ready = true; A.apply(.01); if (A.id !== 'none') { var id = A.id; A.id = 'none'; A.music(id); } };
    A.apply = function (tc) { if (!cx) return; var t = cx.currentTime; tc = tc || .03; A.mv = cl(A.bgmV * A.bgmV * 1.25, 0, 2) * 1.1; top.gain.setTargetAtTime(A.muted ? 0 : 1, t, .02); out.gain.setTargetAtTime(A.sfxV * .9, t, tc); bell.gain.setTargetAtTime(A.sfxV * .5, t, tc); to.mus = to.musw = undefined; };
    A.mute = function (m) { A.muted = !!m; A.apply(); }; A.vol = function (b, s) { A.bgmV = b; A.sfxV = s; A.apply(); }; A.pause = function (p) { held = !!p; if (cx && !given && cx.state !== 'closed') { var q = p ? cx.suspend() : cx.resume(); if (q && q.catch) q.catch(function () { }); } };
    A.now = function () { return { state: cx ? cx.state : '', id: A.id, bar: cur ? cur.b : -1, notes: A.notes, heat: heat, vo: vo, miss: Object.keys(A.miss), ran: A.ran }; };
    // ---- 曲 ----
    /** 層の大きさ。4 つめの数：1 位で強まる、2 戦いの間だけ、4 登る間だけ、8 登る間は 4 割 */
    function lev(Y) { var f = Y[3] | 0; return Y[0] * (f & 1 ? .2 + .8 * heat : 1) * (f & 2 ? tat : f & 4 ? 1 - tat : f & 8 ? .42 + .58 * tat : 1); }
    function deck(id, at) { var R = S.TR[id], d = { R: R, B: 240 / R.bpm, b: 0, t: at, t0: at, src: [], lay: {}, out: gain(1, mus), wet: gain(1, musw) }; Object.keys(R.lay).forEach(function (l) { var Y = R.lay[l], g = gain(lev(Y)), p = pan(Y[1], d.out); g.connect(p); if (Y[2]) g.connect(gain(Y[2], d.wet)); d.lay[l] = { g: g, y: Y, w: -1 }; }); return d; }
    function put(d, l, t, m, v, u) {
      var k = S.ins(l), I = INS[k], L = d.lay[l], n = cx.currentTime; if (!L || t < n - .03) return; var ro = S.near(k, m), s = cx.createBufferSource(), g = cx.createGain(), e = v * I.g * d.R.g; t = Math.max(t, n); s.buffer = ib[k + ro]; s.playbackRate.value = Math.pow(2, (m - ro) / 12); g.gain.setValueAtTime(e, t); s.start(t);
      if (I.sus) { var x = t + Math.max(.05, u); g.gain.setValueAtTime(e, x); g.gain.linearRampToValueAtTime(.0001, x + .22); s.stop(x + .25); } s.connect(g); g.connect(L.g); d.src.push(s); A.notes++; s.onended = function () { A.notes--; g.disconnect(); var i = d.src.indexOf(s); if (i >= 0) d.src.splice(i, 1); };
    }
    function roll(d, now) { while (d.t < now + 1.3) { var R = d.R, t0 = d.t, sp = 60 / R.bpm; if (d.b >= R.n) d.b = R.from; R.f(d.b, function (l, q, m, v, u) { put(d, l, t0 + q * sp, m, v, u * sp); }); d.t += d.B; d.b++; } }
    A.music = function (id) { id = id || 'none'; if (id !== 'none' && !S.TR[id]) { A.miss['曲 ' + id] = 1; return; } if (id === A.id && (cur || !A.ready)) return; A.id = id; if (!A.ready) return; var had = !!cur, t = cx.currentTime; if (cur) { var tc = id === 'none' ? .7 : .3; cur.out.gain.setTargetAtTime(0, t, tc); cur.wet.gain.setTargetAtTime(0, t, tc * 1.6); cur.gone = t + tc * 7; old.push(cur); cur = null; } if (id !== 'none') { cur = deck(id, t + (had ? .16 : .06)); roll(cur, t); } };
    // ---- 鳴らす ----
    function hit(n, v, r, p, at) { A.ran[n] = (A.ran[n] || 0) + 1; if (!live()) return; if (!buf[n]) { A.miss[n] = 1; return; } if (vo > 34 && v < .6) return; var t = cx.currentTime + (at || 0), s = cx.createBufferSource(), g = gain((v === undefined ? 1 : v) * (LV[n] || .5), p ? pan(p * .75, out) : out); s.buffer = buf[n]; s.playbackRate.value = r || 1; s.connect(g); s.start(t); vo++; s.onended = function () { vo--; g.disconnect(); }; }
    function note(k, m, v, at, len) { if (!live()) return; var I = INS[k], ng = NG[k] || I.g, ro = S.near(k, m), t = cx.currentTime + (at || 0), s = cx.createBufferSource(), g = gain(v * ng, bell); s.buffer = ib[k + ro]; s.playbackRate.value = Math.pow(2, (m - ro) / 12); s.connect(g); s.start(t); if (len) { g.gain.setValueAtTime(v * ng, t + len); g.gain.linearRampToValueAtTime(.0001, t + len + .25); s.stop(t + len + .28); } vo++; s.onended = function () { vo--; g.disconnect(); }; }
    function gate(k, gap) { var t = cx ? cx.currentTime : performance.now() / 1000; if (t - (lastT[k] === undefined ? -9 : lastT[k]) < gap) return false; lastT[k] = t; return true; }
    function run(L, v, gap, at) { L.forEach(function (m, i) { note('cel', m, v * (.75 + .25 * i / L.length), (at || 0) + i * gap); }); }
    var suzuN = 0, suzuT = -9; var SCALE = [62, 65, 69, 74, 77, 81, 86, 89, 93];
    // e = [名, 字, 左右, 遠さ, a, i, j]
    var EV = {
      Swing: function (s, v, p) { if (/^(y\d|ya|hanatsu|wn)$/.test(s)) return; if (/^w/.test(s)) { hit('waha', v * (s === 'w3' ? 1.3 : 1), (s === 'w3' ? .82 : s === 'w2' ? .94 : 1.04) + R01() * .06, p); return; } if (s === 'aotsuki') { hit('aoi', 1); duck = .6; } else if (/^(n4|h3|a3)$/.test(s)) hit('maru', v, .95 + R01() * .1, p); else if (/^(h1|h2|ad|k3|ryusei|aotsuki)$/.test(s)) hit('big', v, .95 + R01() * .1, p); else hit('sw' + (1 + (R01() * 2.99 | 0)), v, .95 + R01() * .12, p); },
      Hit: function (s, v, p, a, i) { if (/^(y|hanatsu)/.test(s)) { if (gate('ya', .03)) hit('sasaru', v, .92 + R01() * .2, p); } else if (s === 'wt') { if (gate('wt', .07)) hit('kiru2', v * .55, 1.1 + R01() * .2, p); } else if (gate('hit', .03)) hit('kiru' + (1 + (R01() * 2.99 | 0)), v, .92 + R01() * .2, p); if (i && gate('dosu', .06)) { hit(/^(k|ryu|aot)/.test(s) ? 'keri' : 'dosu', v, .95 + R01() * .1, p * .5); duck = .35; } },
      Guard: function (s, v, p) { if (gate('kan', .05)) hit('kan', v, .95 + R01() * .1, p); }, Break: function (s, v, p) { hit('ware', 1, 1, p * .5); note('odai', 60, .8); duck = .7; }, Launch: function (s, v, p) { if (gate('launch', .1)) hit('tobu2', v * .7, 1.1, p); }, Slam: function () { hit('otosu', 1); duck = .8; },
      Ferry: function (s, v, p) { hit('kaeru', v, .95 + R01() * .12, p); var t = cx ? cx.currentTime : 0; chain = t - chainT < 4 ? chain + 1 : 0; chainT = t; note('cel', SCALE[Math.min(8, chain)] + 12, .55, .08); note('rin', SCALE[Math.min(8, chain)] + 12, .22, .1, 2); },
      Rise: function (s, v, p, a, i) { if (gate('deru', .08)) hit('deru', v * (i === 2 ? 1.5 : .8), i === 2 ? .7 : .95 + R01() * .1, p); if (i === 2) note('dora', 60, .5, .1, 4); }, Wind: function (s, v, p, a, i, j) { if (j >= 2) hit('kizasi2', 1, 1, p); else if (gate('kiz', .06)) hit('kizasi', v, j === 1 ? .8 : 1, p); },
      Shot: function (s, v, p) { hit('tama', v, .95 + R01() * .1, p); }, ShotEnd: function (s, v, p) { hit('tama', v * .4, .6, p); }, Swat: function (s, v, p) { hit('kaesi', 1, 1, p); }, Ring: function (s, v, p, a, i) { if (!i) hit('wa', 1, .9, p); }, Jump: function (s, v, p) { hit('tobu', .9, 1, p); }, Jump2: function (s, v, p) { hit('tobu2', .8, 1, p); }, Land: function (s, v, p, a) { hit('tsuku', cl(a / 11, .25, 1), 1, p); }, Dodge: function (s, v, p) { hit('kawasu', .9, .95 + R01() * .1, p); },
      Perfect: function () { hit('ma', 1); run([74, 81, 86, 93], .5, .05, .05); note('choir', 62, .6, .1, 1.6); duck = .6; }, MoonEnd: function () { hit('modoru', .8); }, Hurt: function (s, v, p, a, i) { hit('ita', i ? 1.15 : .9, i ? .85 : 1); duck = .5; }, Dead: function () { hit('taore', 1); duck = 1; },
      Rank: function (s, v, p, a, i) { run([[62, 69, 74], [65, 72, 77], [69, 74, 81], [74, 81, 86, 93]][cl(i - 1, 0, 3)], .55, .055); if (i > 2) note('choir', 69, .5, .1, 1.2); }, Step: function (s, v, p) { hit('asi' + (1 + (foot ^= 1)), .9, .92 + R01() * .18, p); }, Splash: function (s, v, p, a) { hit('basya', v * (a || 1) * .8, .95 + R01() * .12, p); },
      Wave: function (s, v, p, a, i) { note('odai', 60, .9); note('bell', 45, .5, .02, 5); if (i > 2) note('dora', 60, .5, .05, 4); }, Clear: function () { run([74, 78, 81, 86], .34, .22, .1); }, Heal: function () { note('cel', 90, .22, .2); },
      Kick: function (s, v, p) { if (gate('keri', .05)) hit('keri', v, .94 + R01() * .12, p); }, Area: function () { note('bell', 45, .5, .1, 5); note('rin', 74, .3, .3, 3); }, Gate: function () { hit('isi', 1); run([62, 69, 74, 81], .4, .11, .3); },
      Seal: function (s, v, p, a, i) { hit('keri', 1, 1.1, p); hit('hajiku', .8, 1 + .12 * (3 - i), p); if (!i) { hit('ware', .9, 1.2, p); run([74, 81, 86], .5, .07, .1); } }, Mirror: function (s, v, p, a, i) { hit('kagami', 1, i ? 1.19 : 1, p); if (i) note('cel', 86, .5, .2); }, Orb: function (s, v, p, a, i) { hit('hajiku', 1, i ? 1.5 : .95 + R01() * .08, p); if (i) { note('bell', 57, .5, .02, 4); run([69, 74, 81, 86], .5, .07, .05); } },
      Solve: function () { run([62, 69, 74, 78, 81, 86, 90], .6, .08); note('choir', 62, .6, .2, 2.6); note('choir', 69, .5, .3, 2.6); }, Mote: function (s, v, p) { run([81, 86, 90, 93], .5, .06); note('rin', 86, .3, .1, 3); }, Full: function () { run([69, 74, 81], .45, .08); note('rin', 81, .35, .2, 3); }, Blue: function () { duck = .9; note('choir', 62, .6, 0, 3); }, Fading: function () { note('rin', 74, .3, 0, 1); note('rin', 72, .26, .5, 1); note('rin', 69, .22, 1, 1); }, BlueEnd: function () { hit('modoru', .7, .8); }, Drown: function () { hit('otiru', 1); duck = .5; }, Tip: function () { }, Shake: function () { }, Open: function () { },
      // 月の刃の形。Form j = 1 は、新しい形を手にした時。引くほど、鈴が一段ずつ上がる
      Form: function (s, v, p, a, i, j) { if (j === 1) { hit('osame', .8, .8); run(i === 2 ? [57, 62, 66, 69, 74, 78, 81, 86] : [62, 66, 69, 74, 78, 81], .42, .21, .5); note('choir', i === 2 ? 57 : 62, .55, .9, 2.6); note('choir', 69, .5, 1.3, 2.4); duck = .8; } else if (!a) hit('kaware', 1, [1.33, 1, .75][i] || 1, p); },
      Pull: function (s, v, p, a, i, j) { if (j) { if (!i) hit('hiku', v * .8, .9, p); return; } if (!i) hit('hiku', 1, 1, p); else { note('cel', [0, 74, 81, 86][i], .42 + .1 * i); if (i > 2) note('rin', 86, .32, .02, 2); } },
      Loose: function (s, v, p, a, i) { if (i > 1) { hit('omoi', v * (i > 2 ? 1.1 : .8), i > 2 ? 1 : 1.18, p); if (i > 2) duck = .4; } else hit('hanatu', v, (i ? .94 : 1.04) + R01() * .1, p); }, Stick: function (s, v, p, a, i) { if (!i && gate('stick', .06)) hit('sasaru', v * .4, .72, p); },
      Throw: function (s, v, p) { hit('waha', v * 1.2, .8, p); hit('big', v * .6, 1.1, p); }, Catch: function (s, v, p, a, i) { if (!i) hit('uke', v, .97 + R01() * .06, p); },
      Mato: function (s, v, p, a, i, j) { if (i === 9) { hit('chigau', 1, 1, p); return; } hit('mato', 1, i ? 1.12 : [1.498, 1.26, 1][Math.min(2, j)], p); if (i === 1) run([74, 78, 81, 86, 90], .34, .06, .12); if (i === 2) hit('uzu1', .8, .8, p); },
      Plate: function (s, v, p) { hit('hiraku', 1, 1, p); run([69, 74, 81], .4, .05, .02); }, Hold: function (s, v, p) { hit('tomaru', v, 1, p); },
      Lip: function (s, v, p) { hit('tsuku', .8, 1.2, p); hit('tobu', .6, 1.2, p); }, Jet: function (s, v, p, a, i) { if (gate(i ? 'uzu1' : 'uzu0', .12)) hit(i ? 'uzu1' : 'uzu0', v, .95 + R01() * .1, p); }, Crumb: function (s, v, p, a, i) { if (gate(i ? 'kuzu' : 'hibi', .08)) hit(i ? 'kuzu' : 'hibi', v, .92 + R01() * .16, p); },
      // 月の鈴：つづけて蹴ると、音が一つずつ上がる
      Bell: function (s, v, p) { var t = cx ? cx.currentTime : 0; suzuN = t - suzuT < 4.5 ? Math.min(8, suzuN + 1) : 0; suzuT = t; hit('hajiku', .8, 1.2, p); note('rin', SCALE[suzuN] + 12, .6, 0, 3); note('cel', SCALE[suzuN] + 12, .7, .02); note('cel', SCALE[Math.min(8, suzuN + 2)] + 12, .4, .12); },
      Tide: function (s, v, p, a, i) { hit('dodo', i ? .7 : 1, i ? 1.2 : 1); note('dora', 60, .7, i ? 0 : .5, 5); duck = .6; }, Kneel: function () { hit('hiza', 1); duck = 1; }, Rise2: function (s, v, p) { hit('deru', 1.3, .7, p); note('choir', 57, .5, .1, 2); },
      Melt: function (s, v, p, a, i) { hit('kaeru', i === 9 ? .9 : 1.2, i === 9 ? 1.1 : .75, p); run(i === 9 ? [86, 81] : [86, 81, 77, 74, 69], i === 9 ? .3 : .5, .11, .1); }, Sheath: function () { hit('osame', 1); duck = .8; }, Touch: function () { hit('todoku', 1); duck = .7; },
      Dawn: function (s, v, p, a) { hit('kaeru', 1.2, .7); run(a ? [62, 66, 69, 74, 78, 81, 86, 90, 93] : [62, 69, 74, 78, 81, 86], .5, .16, .1); note('choir', 62, .6, .3, 5); note('choir', 66, .5, .5, 5); }, Say: function () { note('rin', 86, .14, 0, 3); }
    };
    A.ev = function (n, s, p, d, a, i, j) { var f = EV[n]; if (!f) { A.miss['出来事 ' + n] = 1; return; } f(s, cl(1.3 - d / 24, .2, 1.05), p, a, i, j); };
    var UI = { pick: function () { hit('tic', 1, .95 + R01() * .1); }, ok: function () { hit('tok', 1); note('cel', 86, .3, .04); }, go: function () { hit('maru', .9); note('bell', 45, .7, 0, 5); run([62, 69, 74, 81, 86], .5, .06); }, back: function () { hit('tic', 1, .7); }, mitiru: function () { hit('omoi', .9, .9); hit('mato', 1, .75); note('bell', 57, .5, 0, 4); run([74, 78, 81, 86, 90], .4, .06, .05); } };
    A.play = function (n) { if (UI[n]) UI[n](); else A.miss['画面 ' + n] = 1; };
    A.tick = function (dt, st) {
      if (!cx || !A.ready) return; var now = cx.currentTime; heat += (cl((st.rank || 0) / 3.2, 0, 1) - heat) * Math.min(1, dt * 1.5); duck = Math.max(0, duck - dt * 1.6); tatW = st.tatakai ? 2.2 : Math.max(0, tatW - dt); tat += ((tatW > 0 ? 1 : 0) - tat) * Math.min(1, dt * (tatW > 0 ? 2.6 : 1.1)); if (cur) { roll(cur, now); for (var l in cur.lay) { var L = cur.lay[l]; if (L.y[3]) { var w = lev(L.y); if (Math.abs(w - L.w) > .01) { L.w = w; L.g.gain.setTargetAtTime(w, now, .3); } } } }
      old = old.filter(function (d) { if (now < d.gone) return true; d.src.slice().forEach(function (s) { try { s.stop(); } catch (_) { } }); d.out.disconnect(); d.wet.disconnect(); return false; });
      // 登るほど、波は遠く、風は近く。追ってくる潮は、すぐ足もとに
      var hi = cl((st.high || 0) / 100, 0, 1), se = st.sea >= 0 ? cl(1.2 - ((st.high || 0) - st.sea) / 22, 0, 1) : 0; if (W.nami) { slide('nami', W.nami.gain, Math.max(.17 * (1 - .72 * hi), .5 * se), .5); slide('kaze', W.kaze.gain, .02 + .13 * hi * hi, .6); slide('taki', W.taki.gain, .030 * (1 - .4 * hi), .6); slide('unari', W.unari.gain, st.wa ? .34 : 0, st.wa ? .05 : .09); }
      var m = A.mv * (1 - .45 * Math.min(1, duck)) * (st.quiet ? .55 : 1); slide('mus', mus.gain, m, .06); slide('musw', musw.gain, m * .5, .06); slide('mlp', mlp.frequency, st.moon > 0 ? 900 : 18000, st.moon > 0 ? .04 : .18); slide('slow', slow.frequency, st.moon > 0 ? 5200 : 18000, .06);
    };
    return A;
  };
})(typeof window !== 'undefined' ? window : globalThis);

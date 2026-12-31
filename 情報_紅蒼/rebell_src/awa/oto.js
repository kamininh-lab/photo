// 音を鳴らす所。効果音のもと、曲の時計、夜の虫の声
//   var A = AWA.newSound(); 読みこみのあとに A.jobs を 1 つずつ。A.start()（押されてから）
//   A.oto(名, 高さ, 大きさ, 左右, 何秒あと)・A.kyoku(名, 楽器の数)・A.vol(0〜3)・A.tick()・A.pause(b)
(function (G) {
  'use strict';
  var T = G.AWA = G.AWA || {}, Q = T.GAKKI, INS = Q.INS, UTU = Q.UTU, SR = Q.SR, k = Q.kit, U = T.KYOKU.uta, PI2 = Math.PI * 2, mix = k.mix, kosu = k.kosu, don = k.don, kane = k.kane, norm = k.norm, make = k.make, fade = k.fade, hz = k.hz;
  function de(d) { return function (t) { return Math.exp(-d * t); }; } function kf(f) { return function () { return f; }; } function yama(p, s) { return function (t) { return Math.pow(Math.sin(Math.PI * Math.min(1, t / s)), p); }; }
  // 音の並び（曲と同じ五つの音）。i 番目の高さ
  var GO = [2, 5, 7, 9, 12]; function dan(i, moto) { i = Math.max(0, i | 0); return moto + GO[i % 5] + 12 * (i / 5 | 0); }

  // ================= 効果音のもと =================
  var FX = {
    // 泡がはじける：ごく短い、上へ抜ける音 ＋ しぶき
    awa1: function () { return norm(mix(.13, [fade(make(.09, function (t) { var p = PI2 * (520 * t + 9000 * t * t); return Math.sin(p) * Math.exp(-t * 42); }), .0006, .02), 0, 1], [norm(kosu(.05, 21, kf(4200), .7, de(120), 1)), 0, .5], [don(.06, 260, 150, 60, 48), 0, .5])); },
    // 糸がするするほどける
    suru: function () { return norm(kosu(.20, 23, function (t) { return 2400 + 15000 * t; }, .35, yama(1.4, .2))); },
    utu: function () { return norm(mix(.32, [fade(make(.2, function (t) { return Math.sin(PI2 * (190 * t + 620 * t * t * 2)) * Math.exp(-t * 15); }), .001, .05), 0, .9], [norm(UTU.ka()), 0, .34], [norm(kosu(.24, 25, function (t) { return 900 + 5200 * t; }, .5, yama(1.2, .24))), .01, .36], [don(.12, 170, 90, 40, 26), 0, .6])); },
    tuku: function () { return norm(mix(.18, [fade(make(.16, function (t) { return Math.sin(PI2 * (430 * t - 700 * t * t)) * Math.exp(-t * 26); }), .001, .04), 0, 1], [norm(kosu(.03, 27, kf(1500), .7, de(170))), 0, .4])); },
    kon: function () { return norm(mix(.22, [kane(1, .22, [[587, 1, 26], [1310, .55, 40], [2480, .25, 70]]), 0, 1], [norm(kosu(.02, 29, kf(2600), .7, de(260))), 0, .35])); },
    oti3: function () { return poro(.55, 6, 31); }, oti9: function () { return poro(1.0, 15, 33); },
    pusu: function () { return norm(mix(.09, [fade(make(.07, function (t) { return Math.sin(PI2 * (700 * t + 6200 * t * t)) * Math.exp(-t * 55); }), .0008, .02), 0, 1], [norm(kosu(.03, 35, kf(5200), .7, de(170), 1)), 0, .4])); },
    dame: function () { return norm(mix(.26, [kane(1, .1, [[196, 1, 34], [410, .5, 50]]), 0, 1], [kane(1, .12, [[174, 1, 30], [366, .5, 46]]), .09, 1])); },
    osu: function () { return norm(mix(.3, [norm(UTU.ten()), 0, .7], [INS.moku.make(hz(81)), .012, .6], [norm(kosu(.03, 37, kf(3600), .7, de(180))), 0, .25])); },
    moji: function () { return norm(mix(.035, [kane(1, .035, [[1175, 1, 130], [2350, .3, 200]]), 0, 1], [norm(kosu(.01, 39, kf(3800), .8, de(500))), 0, .3])); },
    maku: function () { return norm(mix(.75, [norm(kosu(.7, 41, function (t) { return 700 + 2600 * Math.sin(Math.PI * Math.min(1, t / .7)); }, .8, yama(1.5, .7))), 0, 1], [norm(UTU.waku()), .5, .35])); },
    oku: function () { return norm(mix(.3, [norm(UTU.waku()), 0, 1], [norm(kosu(.12, 43, kf(1300), .8, de(38))), .01, .3])); },
    kae: function () { return norm(mix(.34, [INS.moku.make(hz(72)), 0, .8], [INS.moku.make(hz(77)), .085, 1], [norm(kosu(.16, 45, function (t) { return 1700 + 6000 * t; }, .5, yama(1.3, .16))), .01, .3])); },
    // ふわっと、水の泡
    awa3: function () { var o = [.9], i, r = k.rnd(47); for (i = 0; i < 7; i++) { var f = 300 + 520 * Math.abs(r()); o.push([(function (f) { return fade(make(.12, function (t) { return Math.sin(PI2 * (f * t + f * 4.5 * t * t)) * Math.exp(-t * 20); }), .004, .03); })(f), i * .085 + .03 * Math.abs(r()), .5 + .5 * Math.abs(r())]); } return norm(mix.apply(null, o)); },
    // 目がひらく：「ヒュウ」と、遠い太鼓の「ドロドロ」
    me: function () { var p = 0, q = 0, h = fade(make(1.7, function (t) { var f = (640 - 170 * Math.min(1, t / .9)) * (1 + .022 * Math.sin(PI2 * 6.1 * t) * Math.min(1, t * 3)); p += PI2 * f / SR; q += PI2 * f * 1.055 / SR; return (Math.sin(p) + .5 * Math.sin(q) + .14 * Math.sin(2 * p)) * Math.pow(Math.sin(Math.PI * Math.min(1, t / 1.7)), .8); }), .05, .4), o = [2.0, [h, 0, .5], [norm(kosu(1.6, 49, function (t) { return 900 - 250 * t; }, .35, yama(1, 1.6))), 0, .22]], i; for (i = 0; i < 16; i++) o.push([don(.3, 150, 74, 26, 13), .28 + i * .082, .62 * Math.sin(Math.PI * (i + 1.5) / 18)]); return norm(mix.apply(null, o)); },
    // 目がとじる：まばたき 2 つと、息
    me2: function () { return norm(mix(.8, [INS.moku.make(hz(74)), 0, .7], [INS.moku.make(hz(69)), .11, .8], [INS.moku.make(hz(62)), .24, .6], [norm(kosu(.6, 51, function (t) { return 1500 - 1500 * t; }, .5, yama(1, .6))), .1, .24])); },
    satou: function () { var o = [1.8], L = [81, 86, 89, 93, 98]; L.forEach(function (m, i) { o.push([INS.suzu.make(hz(m)), .10 + i * .075, .55 - i * .05]); }); o.push([norm(UTU.sasa()), 0, .35], [norm(UTU.sasa()), .06, .3]); return norm(mix.apply(null, o)); },
    kirari: function () { var r = k.rnd(53), o = [1.3], i; for (i = 0; i < 9; i++) o.push([INS.suzu.make(hz(dan(5 + Math.abs(r()) * 9, 76))), i * .055 + .03 * Math.abs(r()), .25 + .4 * Math.abs(r())]); return norm(mix.apply(null, o)); },
    hosi: function () { return norm(mix(1.3, [INS.suzu.make(hz(86)), 0, .9], [INS.suzu.make(hz(98)), .02, .3], [INS.koto.make(hz(74)), 0, .5], [norm(UTU.ka()), 0, .3])); },
    // 花まるを縫いつける：針が三つ、とん、と押さえて、鈴が上がる
    hana: function () { var o = [2.0]; [0, .07, .14].forEach(function (t, i) { o.push([norm(kosu(.03, 57 + i, kf(3000 + i * 500), .7, de(170))), t, .22], [INS.moku.make(hz(81 + i * 3)), t, .24]); }); o.push([norm(UTU.ton()), .22, .9], [don(.16, 150, 80, 40, 22), .22, .7]); [74, 77, 81, 86, 89].forEach(function (m, i) { o.push([INS.suzu.make(hz(m + 12)), .26 + i * .075, .42 - i * .03], [INS.koto.make(hz(m)), .26 + i * .075, .34]); }); return norm(mix.apply(null, o)); },
    nokori: function () { return norm(mix(1.0, [norm(UTU.dodon()), 0, .75], [norm(UTU.dodon()), .24, .55], [INS.sami.make(hz(69)), .24, .4], [INS.sami.make(hz(70)), .36, .36], [INS.sami.make(hz(69)), .48, .4])); },
    // まとめて落とした時：琴をかき上げて、太鼓、鈴
    matome: function () { var o = [2.0], L = [62, 65, 67, 69, 72, 74, 77, 79, 81, 84, 86]; L.forEach(function (m, i) { o.push([INS.koto.make(hz(m)), i * .026, .34 + i * .03]); }); o.push([norm(UTU.dodon()), .30, .95], [norm(UTU.ton()), .30, .6], [norm(UTU.ki()), .30, .28]); [74, 81, 86, 89].forEach(function (m, i) { o.push([INS.suzu.make(hz(m + 12)), .31 + i * .04, .26]); }); [62, 69, 74, 77].forEach(function (m) { o.push([INS.sami.make(hz(m)), .30, .34]); }); return norm(mix.apply(null, o)); },
    hajime: function () { return norm(mix(1.7, [norm(UTU.ki()), 0, .5], [norm(UTU.ki()), .20, .6], [norm(UTU.dodon()), .40, .95], [norm(UTU.ton()), .40, .5], [INS.sami.make(hz(62)), .40, .55], [INS.sami.make(hz(74)), .40, .55], [INS.sami.make(hz(72)), .56, .5], [INS.sami.make(hz(69)), .72, .5], [INS.sami.make(hz(74)), .88, .62], [INS.suzu.make(hz(86)), .88, .2])); },
    // 織りあがり：三味線がかけ上がって、太鼓と指笛
    kati: function () {
      var o = [4.2], B = 60 / 138, M = [[0, 69], [.5, 72], [1, 74], [1.5, 77], [2, 79], [2.5, 77], [3, 79], [3.5, 81]]; M.forEach(function (e, i) { o.push([INS.sami.make(hz(e[1])), e[0] * B, .55 + .02 * i], [INS.sami.make(hz(e[1] - 12)), e[0] * B, .3], [INS.koto.make(hz(e[1] + (i % 2 ? 0 : -5))), e[0] * B, .2]); });
      [[0, 'dodon', .8], [1, 'ton', .6], [1.5, 'ten', .5], [2, 'dodon', .8], [3, 'ton', .7], [3.25, 'ten', .5], [3.5, 'ten', .6], [3.75, 'ten', .7], [4, 'dodon', 1], [4, 'ki', .4]].forEach(function (e) { o.push([norm(UTU[e[1]]()), e[0] * B, e[2]]); }); [34, 34, 36, 36].forEach(function (m, i) { o.push([INS.hiku.make(hz(m)), i * B, .5]); }); o.push([INS.hiku.make(hz(41)), 4 * B, .6]);
      [65, 69, 72, 77, 81, 84].forEach(function (m, i) { o.push([INS.koto.make(hz(m)), 4 * B + i * .022, .42]); }); [77, 84, 89, 93].forEach(function (m, i) { o.push([INS.suzu.make(hz(m)), 4 * B + .05 + i * .09, .28]); }); o.push([INS.sami.make(hz(65)), 4 * B, .5], [INS.sami.make(hz(77)), 4 * B, .5], [INS.yubi.make(hz(93)), 4.5 * B, .20], [INS.yubi.make(hz(98)), 5.25 * B, .26]); return norm(mix.apply(null, o));
    },
    // ---- 川ぐち：潮と、泥 ----
    sio: function () { return norm(mix(1.7, [norm(kosu(1.5, 71, function (t) { return 480 + 1500 * Math.sin(Math.PI * Math.min(1, t / 1.2)); }, .55, yama(1.3, 1.45))), 0, 1], [norm(kosu(1.3, 73, kf(3400), .6, yama(2, 1.2), 1)), .12, .20], [FX.awa3(), .40, .34])); },
    doro: function () { return norm(mix(.7, [don(.3, 205, 62, 26, 12), 0, 1], [norm(kosu(.24, 75, function (t) { return 1100 - 3000 * t; }, .6, de(15), 2)), 0, .85], [puku(300), .10, .42], [puku(430), .19, .30], [puku(250), .27, .24])); },
    doro2: function () { return norm(mix(.55, [puku(165, .24), 0, 1], [puku(250, .16), .15, .6], [norm(kosu(.2, 77, function (t) { return 700 + 1600 * t; }, .7, yama(1, .2), 2)), 0, .4])); },
    // ---- 荷あげ場：鉄と、機械 ----
    kane: function () { return norm(mix(1.4, [kane(1, 1.4, [[880, 1, 4.6], [1421, .7, 6.5], [2203, .5, 10], [3310, .34, 15], [4870, .2, 24]]), 0, 1], [norm(kosu(.03, 79, kf(3600), .7, de(190))), 0, .5])); },
    tetu: function () { return norm(mix(.95, [don(.34, 190, 66, 30, 13), 0, 1], [kane(1, .9, [[311, 1, 8], [523, .8, 10], [877, .7, 13], [1390, .5, 18], [2310, .34, 28], [3640, .2, 40]]), 0, .8], [norm(kosu(.05, 81, kf(2200), .7, de(110))), 0, .6], [norm(UTU.kan()), .115, .22])); },
    osi: function () { return norm(mix(.42, [fade(make(.34, function (t) { return (Math.sin(PI2 * (84 * t + 250 * t * t)) + .4 * Math.sin(PI2 * 2 * (84 * t + 250 * t * t))) * Math.exp(-t * 8); }), .003, .08), 0, 1], [norm(UTU.hagu()), .05, .5], [norm(UTU.hagu()), .11, .45], [norm(UTU.hagu()), .18, .4], [norm(UTU.kan()), 0, .3])); },
    maki: function () { var o = [.4], i; for (i = 0; i < 7; i++) o.push([norm(UTU.hagu()), i * .034, .85 - i * .07]); o.push([norm(kosu(.26, 83, function (t) { return 5200 - 14000 * t; }, .4, yama(1, .26))), 0, .5], [INS.moku.make(hz(57)), .02, .4]); return norm(mix.apply(null, o)); },
    // 布が、いっきに巻き戻される：うなりが上がり、糸の音が下へ落ちていく
    makizen: function () {
      var o = [3.4], i, t = 0, p = 0; o.push([norm(k.low(fade(make(2.9, function (t) { var f = 52 + 88 * Math.pow(Math.min(1, t / 2.6), 1.6); p += f / SR; var x = p % 1; return (x * 2 - 1) * (.35 + .65 * Math.min(1, t / 1.8)); }), .12, .35), 900)), 0, .8], [norm(kosu(2.9, 85, function (t) { return 700 + 1900 * Math.min(1, t / 2.6); }, .35, yama(.8, 2.9))), 0, .45]); for (i = 0; i < 46 && t < 2.8; i++) { o.push([norm(UTU.hagu()), t, .30 + .20 * i / 46]); t += .13 * Math.pow(.952, i) + .022; }
      [86, 84, 81, 79, 77, 74, 72, 69, 67, 65, 62, 60, 57, 55, 53, 50].forEach(function (m, i) { o.push([INS.koto.make(hz(m)), .25 + i * .155 - i * i * .0022, .34 + i * .012]); }); o.push([norm(UTU.dodon()), 2.82, 1], [norm(UTU.kan()), 2.82, .5]); return norm(mix.apply(null, o));
    },
    don: function () { return norm(mix(1.5, [norm(UTU.dodon()), 0, 1], [don(1.2, 74, 33, 9, 4), 0, .9], [kane(1, 1.3, [[103, 1, 4], [247, .5, 6], [411, .4, 8], [690, .25, 12]]), 0, .32], [norm(kosu(.5, 87, function (t) { return 620 - 800 * t; }, .6, de(9), 2)), .01, .5])); },
    // 機械のことば（低いうなりを、口の形でこす）と、字を打つ音
    kikaigo: function () { var o = [.9], F = [[620, .10], [480, .09], [820, .10], [430, .16]], i; F.forEach(function (e, i) { var p = 0, a = make(e[1], function (t) { p += (i === 3 ? 92 : 104) / SR; return ((p % 1) * 2 - 1) * (.75 + .25 * Math.sin(PI2 * 33 * t)); }); a = k.yama(k.yama(a, e[0], 3, 16), e[0] * 2.6, 4, 12); o.push([norm(fade(k.low(a, 2600), .006, .02)), i * .135, .8]); }); o.push([norm(UTU.hagu()), 0, .3], [norm(UTU.hagu()), .56, .3]); return norm(mix.apply(null, o)); },
    kikaiji: function () { return norm(fade(k.low(make(.045, function (t) { return Math.sin(PI2 * 311 * t) > 0 ? 1 : -1; }), 2400), .002, .02)); },
    // 1 腕が動く・降りる、2 目が さがす・力がぬける、3 目が まよう
    kikai1: function () { var p = 0, o = [2.0]; o.push([norm(k.low(fade(make(1.5, function (t) { p += (66 - 20 * Math.min(1, t / 1.3) + 2 * Math.sin(PI2 * 9 * t)) / SR; return ((p % 1) * 2 - 1); }), .06, .12), 700)), 0, .9], [norm(kosu(1.5, 89, function (t) { return 2400 - 900 * t; }, .4, yama(.6, 1.5))), 0, .30]); [.0, .16, .32, .48, .64, .80, .96, 1.12, 1.28].forEach(function (t) { o.push([norm(UTU.hagu()), t, .34]); }); o.push([norm(UTU.kan()), 1.46, .6], [don(.4, 120, 48, 20, 10), 1.46, .9]); return norm(mix.apply(null, o)); },
    kikai2: function () { var p = 0, q = 0; return norm(k.low(fade(make(1.5, function (t) { var f = 58 + 210 * Math.exp(-t * 2.3) * (1 + .10 * Math.sin(PI2 * 7 * t)); p += f / SR; q += PI2 * f * 2.01 / SR; return ((p % 1) * 2 - 1) * .7 + .5 * Math.sin(q); }), .01, .6), 1500)); },
    kikai3: function () { var o = [1.5], L = [[0, 81, .09], [.13, 81, .09], [.34, 76, .09], [.47, 83, .16], [.80, 74, .09], [.93, 80, .22]]; L.forEach(function (e) { var f = hz(e[1]); o.push([fade(make(e[2], function (t) { var x = PI2 * f * (1 + .10 * t / e[2] * (e[2] > .12 ? 1 : 0)) * t; return Math.sin(x) + .34 * Math.sin(3 * x) + .16 * Math.sin(5 * x); }), .004, .02), e[0], .8]); }); o.push([norm(UTU.hagu()), .30, .4], [norm(UTU.hagu()), .76, .4]); return norm(mix.apply(null, o)); },
    // 港の放送：鉄のらっぱを通った、つめたい四つの音
    housou: function () { var o = [2.6]; [[.10, 77], [.52, 74], [.94, 69], [1.36, 70]].forEach(function (e) { o.push([kane(hz(e[1]), 1.15, [[1, 1, 3.4], [2.0, .5, 4.5], [3.0, .4, 6], [4.2, .22, 9]]), e[0], .8]); }); o.push([norm(kosu(.09, 91, kf(1800), .5, de(30))), 0, .5], [norm(kosu(.12, 93, kf(1800), .5, de(26))), 2.35, .4]); var a = mix.apply(null, o), i; a = k.yama(k.low(k.high(a, 520), 2300), 1100, 1.6, 9); norm(a); for (i = 0; i < a.length; i++) a[i] = Math.tanh(a[i] * 2.2); return norm(a); },
    // ---- 夜から朝：黒糖、針、寝息、足音、障子、小鳥 ----
    koron: function () { var o = [1.0]; [[0, 69, 1], [.19, 74, .7], [.32, 72, .5], [.41, 76, .34], [.47, 74, .22], [.52, 74, .14]].forEach(function (e) { o.push([INS.moku.make(hz(e[1])), e[0], e[2]], [norm(UTU.ka()), e[0], .3 * e[2]]); }); return norm(mix.apply(null, o)); },
    fuda: function () { return norm(mix(.4, [norm(UTU.ki()), 0, .5], [norm(UTU.ka()), .075, .5], [INS.moku.make(hz(69)), .01, .5], [INS.moku.make(hz(74)), .085, .6])); },
    kai: function () { var o = [1.7]; [[0, 86], [.07, 91], [.14, 93], [.24, 98]].forEach(function (e, i) { o.push([INS.suzu.make(hz(e[1])), e[0], .6 - i * .06]); }); o.push([kane(1, .12, [[2310, 1, 60], [3420, .6, 80], [5230, .4, 110]]), 0, .5], [INS.moku.make(hz(74)), 0, .3], [norm(UTU.sasa()), .02, .3]); return norm(mix.apply(null, o)); },
    nui: function () { return norm(mix(.5, [norm(kosu(.34, 95, function (t) { return 2200 + 9000 * t; }, .4, yama(1.5, .34))), 0, .6], [norm(UTU.hagu()), 0, .3], [INS.moku.make(hz(86)), .31, .5])); },
    neiki: function () { return norm(mix(2.7, [norm(kosu(1.0, 97, function (t) { return 900 + 500 * t; }, .5, yama(1.5, 1.0))), 0, .7], [norm(kosu(1.2, 99, function (t) { return 760 - 260 * t; }, .5, yama(1.4, 1.2), 2)), 1.25, .8], [fade(make(.5, function (t) { return Math.sin(PI2 * (330 * t + 130 * t * t)) * .5; }), .16, .2), 1.6, .30])); },
    asioto: function () { return norm(mix(.24, [don(.2, 158, 88, 42, 21), 0, 1], [norm(kosu(.03, 101, kf(1100), .7, de(150))), 0, .35], [kane(1, .14, [[236, 1, 34], [508, .4, 52]]), 0, .34])); },
    syouji: function () { var o = [.62], i; o.push([norm(kosu(.32, 103, function (t) { return 900 + 1700 * t; }, .5, yama(.7, .32))), 0, .75]); for (i = 0; i < 6; i++) o.push([norm(UTU.hi()).slice(0, 1400), .02 + i * .046, .16]); o.push([norm(UTU.waku()), .31, .8], [don(.14, 190, 110, 44, 26), .31, .5]); return norm(mix.apply(null, o)); },
    tori0: function () { return Q.tori(0); }, tori1: function () { return Q.tori(1); }, tori2: function () { return Q.tori(2); },
    make: function () { var o = [3.4]; [[0, 69], [.42, 67], [.84, 65], [1.4, 62]].forEach(function (e) { o.push([INS.koto.make(hz(e[1])), e[0], .7]); }); o.push([INS.tuti.make(hz(62)), 1.4, .22], [norm(UTU.dodon()), 1.4, .32], [INS.koto.make(hz(50)), 1.4, .45], [INS.koto.make(hz(57)), 1.46, .3]); return norm(mix.apply(null, o)); }
  };
  /** ぷく、と上がってくる泡 */
  function puku(f, sec) { sec = sec || .13; return fade(make(sec, function (t) { return Math.sin(PI2 * (f * t + f * 5.5 * t * t)) * Math.exp(-t * 2.6 / sec); }), .004, .03); }
  /** 泡がぽろぽろ落ちる */
  function poro(sec, n, sd) { var r = k.rnd(sd), o = [sec], i; for (i = 0; i < n; i++) { var u = i / n, f = 980 * Math.pow(.42, u) * (1 + .12 * r()); o.push([(function (f) { return fade(make(.11, function (t) { return Math.sin(PI2 * (f * t + f * 1.6 * t * t)) * Math.exp(-t * 30); }), .001, .02); })(f), u * (sec - .14), .9 - .4 * u]); } o.push([norm(kosu(sec * .8, sd + 1, function (t) { return 2600 - 2000 * t / sec; }, .7, yama(1.2, sec * .8))), 0, .16]); return norm(mix.apply(null, o)); }

  function ta(p) { return Math.pow(2, p / 12); }
  // 名 → 鳴らす物：[もと, 速さ, 大きさ, おくれ]。'@楽器' は、その高さの音
  var OTO = {
    utu: function () { return [['utu', 1, .70, 0]]; }, hane: function (p) { return [['kon', Math.pow(2, Math.min(12, p) / 12), .62, 0]]; }, tuku: function (p) { return [['tuku', 1 + p * .07, .72, 0]]; },
    hodoke: function (p) { var i = Math.min(14, p), m = dan(i, 67); return [['awa1', .92 + i * .045, .52, 0], ['suru', 1 + i * .02, .13, .01], ['@koto', m, .34, 0], ['@suzu', m + 12 > 100 ? m : m + 12, .15, .004]]; },
    oti: function (p) { return [[p > 5 ? 'oti9' : 'oti3', 1, .42, 0]]; }, matome: function (p) { return [['matome', p >= 9 ? 1.06 : 1, .8, 0]]; }, war: function (p) { return [['pusu', .8 + p * .13, .26, 0]]; },
    ton: function (p) { var i = Math.round(p / 24 * 10); return [['waku', 1, .5, 0], ['hi', 1.05, .2, .07], ['@moku', dan(i, 60), .34, .004]]; }, kati: function () { return [['kati', 1, .9, 0]]; }, make: function () { return [['make', 1, .6, 0]]; }, osu: function () { return [['osu', 1, .42, 0]]; }, erabu: function (p) { return [['@moku', dan(2 + p % 5, 67), .34, 0]]; },
    me: function (p) { return [['me', Math.pow(2, p / 12), .48, 0]]; }, me2: function () { return [['me2', 1, .5, 0]]; }, satou: function () { return [['satou', 1, .38, 0]]; }, kae: function () { return [['kae', 1, .42, 0]]; }, hana: function () { return [['hana', 1, .46, 0]]; }, hosi: function (p) { return [['hosi', Math.pow(2, [0, 3, 7, 7][Math.min(3, Math.round(p / 4))] / 12), .36, 0]]; }, moji: function () { return [['moji', .94 + Math.random() * .12, .30, 0]]; },
    maku: function () { return [['maku', 1, .34, 0]]; }, kirari: function (p) { return [['kirari', Math.pow(2, p / 12), .30, 0]]; }, oku: function () { return [['oku', 1, .6, 0]]; }, dame: function () { return [['dame', 1, .45, 0]]; }, hajime: function () { return [['hajime', 1, .8, 0]]; }, nokori: function () { return [['nokori', 1, .55, 0]]; }, awa: function (p) { return [['awa3', Math.pow(2, p / 12), .40, 0]]; },
    sio: function () { return [['sio', 1, .40, 0]]; }, doro: function (p) { return [['doro', ta(p), .60, 0]]; }, doro2: function () { return [['doro2', 1, .36, 0]]; }, kane: function (p) { return [['kane', ta(p), .30, 0]]; }, tetu: function (p) { return [['tetu', [1, .92, 1.08, .86][p & 3], .56, 0]]; }, osi: function () { return [['osi', 1, .40, 0]]; }, maki: function (p) { return [['maki', 1.12 - p * .06, .40, 0]]; }, makizen: function (p) { return [['makizen', ta(p), .62, 0]]; }, don: function (p) { return [['don', ta(p), .80, 0]]; },
    kikaigo: function (p) { return [['kikaigo', ta(p), .34, 0]]; }, kikaiji: function () { return [['kikaiji', .97 + Math.random() * .06, .20, 0]]; }, kikai1: function (p) { return [['kikai1', ta(p), .50, 0]]; }, kikai2: function (p) { return [['kikai2', ta(p), .30, 0]]; }, kikai3: function (p) { return [['kikai3', ta(p), .15, 0]]; }, housou: function () { return [['housou', 1, .30, 0]]; },
    koron: function () { return [['koron', 1, .50, 0]]; }, fuda: function () { return [['fuda', 1, .38, 0]]; }, kai: function () { return [['kai', 1, .42, 0]]; }, nui: function (p) { return [['nui', ta(p), .26, 0]]; }, neiki: function () { return [['neiki', 1, .20, 0]]; }, asioto: function (p) { return [['asioto', [1, .93, 1.06][p % 3], .55, 0]]; }, syouji: function () { return [['syouji', 1, .50, 0]]; }, tori: function (p) { return [['tori' + p % 3, 1, .16, 0]]; }, koto1: function (p) { return [['@koto', 74 + p, .46, 0]]; }, suzu: function (p) { return [['@suzu', 86 + p, .30, 0]]; }
  };

  T.newSound = function (kari) {
    var A = { jobs: [], ids: [], moto: {}, mute: false, ookisa: 2 }, c = null, buf = {}, moto = A.moto, sum, wa, kb, mb, hb, van = [0, .32, .62, 1], cur = null, want = null, wd = 0, last = {}, mu = null, nu = null, ima = 0, fuku = 0, fu = 0;
    function need(id, f) { if (!(id in moto)) { moto[id] = null; A.ids.push(id); A.jobs.push(function () { if (!moto[id]) moto[id] = f(); }); } } function moji(n) { var q = INS[n], s = q.step; return function (m) { return Math.round(m / s) * s; }; }
    // 要る音だけを、読みこみのあとに少しずつ作る。はじめに題と遊びの音、つづいて曲
    'osu moji erabu maku utu tuku awa1 suru kon pusu oti3 kae oku hajime dame'.split(' ').forEach(function (n) { if (FX[n]) need(n, FX[n]); }); function uta(n) { U[n].koe.forEach(function (e) { if (UTU[e[0]]) need(e[0], function () { return norm(UTU[e[0]](), .9); }); else { var g = moji(e[0]); e[5].forEach(function (x) { var m = g(x[1]); need('@' + e[0] + m, function () { return INS[e[0]].make(hz(m)); }); }); } }); }
    uta('daimei'); var i; for (i = 0; i < 15; i++) ['koto', 'suzu', 'moku'].forEach(function (n) { var m = moji(n)(dan(i, 67) + (n === 'suzu' ? 12 : 0)); if (m < 102) need('@' + n + m, function () { return INS[n].make(hz(m)); }); }); for (i = 0; i < 11; i++) (function (m) { need('@moku' + m, function () { return INS.moku.make(hz(m)); }); })(moji('moku')(dan(i, 60))); need('musi1', function () { return Q.musi(9, 5); }); need('musi2', function () { return Q.musi(11, 77); }); uta('yoru'); Object.keys(FX).forEach(function (n) { need(n, FX[n]); }); uta('niwa'); uta('gaju'); need('kohu', Q.kohu); uta('musubi'); uta('mizu'); need('nami1', function () { return Q.nami(10, 7); }); need('nami2', function () { return Q.nami(12, 83); }); uta('fune'); uta('kikai'); uta('asa');
    function B(id) { if (buf[id]) return buf[id]; var a = moto[id]; if (!a) return null; var b = c.createBuffer(1, a.length, SR); b.copyToChannel ? b.copyToChannel(a, 0) : b.getChannelData(0).set(a); moto[id] = true; return buf[id] = b; }
    function pan(v, to) { var p; if (c.createStereoPanner) { p = c.createStereoPanner(); p.pan.value = v; } else { p = c.createGain(); } p.connect(to); return p; }

    A.start = function () {
      if (!c) {
        var K = G.AudioContext || G.webkitAudioContext; if (!kari && !K) return; c = kari || new K({ latencyHint: 'interactive' }); A.c = c; sum = c.createGain(); sum.gain.value = A.mute ? 0 : van[A.ookisa]; var d = c.createDynamicsCompressor(); d.threshold.value = -13; d.knee.value = 12; d.ratio.value = 4.5; d.attack.value = .004; d.release.value = .18; wa = c.createGain(); wa.gain.value = .82; wa.connect(d); d.connect(sum); sum.connect(c.destination); kb = c.createGain(); kb.gain.value = .95; kb.connect(wa); mb = c.createGain(); mb.gain.value = .80; mb.connect(wa); hb = c.createGain(); hb.gain.value = 1;
        // ひびき：石垣と縁側にはね返る、ひかえめな夜の庭
        var n = Math.round(1.5 * c.sampleRate), ir = c.createBuffer(2, n, c.sampleRate), h, j; for (h = 0; h < 2; h++) { var x = ir.getChannelData(h), r = k.rnd(61 + h * 7), y = 0; for (j = 0; j < n; j++) { var t = j / c.sampleRate, e = t < .012 ? 0 : Math.exp(-t * 4.6) * (1 - .3 * Math.exp(-t * 60)); y += (r() - y) * (.62 - .34 * Math.min(1, t)); x[j] = y * e; } } var cv = c.createConvolver(); cv.buffer = ir; hb.connect(cv); var w = c.createGain(); w.gain.value = .9; cv.connect(w); w.connect(wa);
      }
      if (c.state !== 'running' && c.resume && !A.tomari && !kari) { var q = c.resume(); if (q && q.catch) q.catch(function () { }); } if (want !== null && !cur) { var s = want; want = null; A.kyoku(s, wd); }
    };
    A.pause = function (b) { A.tomari = b; if (!c || kari) return; try { var q = b ? c.suspend() : c.resume(); if (q && q.catch) q.catch(function () { }); } catch (_) { } };
    A.vol = function (n) { A.ookisa = n; if (c) sum.gain.setTargetAtTime(A.mute ? 0 : van[n], c.currentTime, .05); };
    function narasu(b, at, rate, v, w, dst, send) { var s = c.createBufferSource(), g = c.createGain(); s.buffer = b; s.playbackRate.value = rate; g.gain.value = v; s.connect(g); var o = w ? pan(w, dst) : dst; g.connect(o); if (send) { var q = c.createGain(); q.gain.value = send; g.connect(q); q.connect(hb); } s.start(at); return [s, g]; }
    A.oto = function (na, p, v, w, at) {
      if (!c || !OTO[na] || c.state !== 'running' && !kari) return; var t = c.currentTime + Math.max(0, at || 0) + .004, k2 = na + Math.round(t * 40); if (last[k2]) return; last[k2] = 1; if (++fu > 400) { last = {}; fu = 0; } OTO[na](p || 0).forEach(function (e) { var id = e[0], rate = e[1], b; if (id[0] === '@') { var n = id.slice(1), m = moji(n)(e[1]); id = id + m; rate = Math.pow(2, (e[1] - m) / 12); } b = B(id); if (b) narasu(b, t + e[3], rate, e[2] * (v === undefined ? 1 : v), Math.max(-.8, Math.min(.8, w || 0)), kb, na === 'moji' || na === 'osu' ? 0 : .16); });
      if (na === 'kati' || na === 'make' || na === 'matome') { mb.gain.cancelScheduledValues(t); mb.gain.setTargetAtTime(.42, t, .05); mb.gain.setTargetAtTime(.80, t + (na === 'matome' ? .9 : 2.6), .4); }
    };

    // ---- 曲 ----
    function Kyoku(na, d) {
      var u = U[na], q = { na: na, u: u, out: c.createGain(), t0: c.currentTime + .10, i: 0, n: 0, dan: d }; q.out.gain.value = 0; q.out.gain.setTargetAtTime(1, c.currentTime, .12); q.out.connect(mb); q.ev = []; q.ko = u.koe.map(function (e, j) { var g = c.createGain(), s = c.createGain(); g.gain.value = e[2]; g.connect(pan(e[3], q.out)); s.gain.value = e[4]; g.connect(s); s.connect(hb); e[5].forEach(function (x) { q.ev.push([x[0], j, x]); }); return { g: g, min: e[1], max: e[6] === undefined ? 99 : e[6], ins: e[0], on: d >= e[1] && d <= (e[6] === undefined ? 99 : e[6]), at: 0 }; }); q.ev.sort(function (a, b) { return a[0] - b[0]; }); q.b = 60 / u.bpm; return q;
    }
    A.kyoku = function (na, d) {
      if (!c || c.state !== 'running' && !kari) { want = na; wd = d; if (!c) return; } if (cur && cur.na === na) { cur.dan = d; var im = (c.currentTime - cur.t0) / cur.b; cur.ko.forEach(function (o) { var on = d >= o.min && d <= o.max; if (on !== o.on) { o.on = on; o.at = Math.ceil((im + .15) / 4) * 4; } }); return; }      // ふえる楽器は、つぎの小節の頭から
      if (cur) { var g = cur.out, t = c.currentTime; g.gain.cancelScheduledValues(t); g.gain.setTargetAtTime(0, t, na ? .28 : .14); setTimeout(function () { try { g.disconnect(); } catch (_) { } }, 2600); cur = null; } if (na && U[na]) cur = Kyoku(na, d); musi(na);
    };
    /** 場所の音。虫の声と、水の音。曲が変わっても、とぎれさせずに、大きさだけを動かす */
    function musi(na) { mu = wa2(mu, 'musi', .6); nu = wa2(nu, 'nami', .5); var u = na ? U[na] || {} : null; if (mu) mu.gain.setTargetAtTime(.052 * (u ? u.musi || 0 : .5), c.currentTime, .8); if (nu) nu.gain.setTargetAtTime(.085 * (u ? u.nami || 0 : ima * .7), c.currentTime, .9); if (u) ima = u.nami || 0; }
    function wa2(g, id, w) { if (g || !B(id + '1') || !B(id + '2')) return g; g = c.createGain(); g.gain.value = 0; g.connect(wa); [[id + '1', -w], [id + '2', w]].forEach(function (e) { var s = c.createBufferSource(); s.buffer = B(e[0]); s.loop = true; s.connect(pan(e[1], g)); s.start(); }); return g; }
    A.tick = function () {
      if (!c || c.state !== 'running' && !kari) return; if (want !== null && !cur) { var s = want; want = null; A.kyoku(s, wd); } if ((!mu || !nu) && cur) musi(cur.na); var now = c.currentTime, q = cur, saki = A.saki || .28; if (!q) return; var E = q.ev, L = q.u.haku;
      while (true) {
        var e = E[q.i], be = q.n * L + e[0], t = q.t0 + be * q.b; if (t > now + saki) break; if (++q.i >= E.length) { q.i = 0; q.n++; } var o = q.ko[e[1]], x = e[2]; if (t < now - .06 || !(o.on ? be >= o.at : be < o.at)) continue; t = Math.max(t, now); var ins = INS[o.ins], b, rate = 1; if (ins) { var m = moji(o.ins)(x[1]); b = B('@' + o.ins + m); rate = Math.pow(2, (x[1] - m) / 12); } else b = B(o.ins); if (!b) continue;
        // 人の手のような、ほんの少しのばらつき
        var yo = 1 + (Math.random() - .5) * .10, owari = 0, z = c.createBufferSource(), g = c.createGain(), v = x[3] * yo; z.buffer = b; z.playbackRate.value = rate; g.gain.setValueAtTime(v, t); if (ins && ins.len) { var en = t + x[2] * q.b * .96, nuki = o.ins === 'nobe' ? .5 : .05; g.gain.setValueAtTime(v, Math.max(t, en - .01)); g.gain.setTargetAtTime(0, en, nuki); owari = en + nuki * 6; } z.connect(g); g.connect(o.g); z.start(t + (ins && !ins.len ? Math.random() * .006 : 0)); if (owari) z.stop(owari);
      }
      if (q.u.tori && now > fuku) { var tn = 'tori' + (Math.random() * 3 | 0); if (fuku && B(tn)) narasu(B(tn), now + .05, .94 + Math.random() * .12, .035 + Math.random() * .045, Math.random() * 1.4 - .7, wa, .5); fuku = now + 2.4 + Math.random() * 4.5; }
      if (q.u.fukurou && now > fuku) { if (fuku && B('kohu')) narasu(B('kohu'), now + .05, .97 + Math.random() * .05, .05 * q.u.fukurou, Math.random() * 1.2 - .6, wa, .22); fuku = now + 6 + Math.random() * 10; }
    };
    return A;
  };
  T.newSound.FX = FX; T.newSound.OTO = OTO;
})(typeof window !== 'undefined' ? window : globalThis);

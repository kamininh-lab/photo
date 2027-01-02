// 音を鳴らす所。効果音のもと、曲の時計、波と鳥の声
//   var A = HAMA.newSound(); 読みこみのあとに A.jobs を 1 つずつ。A.start()（押されてから）
//   A.oto(名, 高さ, 大きさ, 左右, 何秒あと)・A.kyoku(名, 楽器の数)・A.vol(0〜3)・A.tick()・A.pause(b)・A.yasumu(b)
(function (G) {
  'use strict';
  var T = G.HAMA = G.HAMA || {}, Q = T.GAKKI, INS = Q.INS, UTU = Q.UTU, SR = Q.SR, k = Q.kit, U = T.KYOKU.uta, PI2 = Math.PI * 2, mix = k.mix, kosu = k.kosu, don = k.don, kane = k.kane, norm = k.norm, make = k.make, fade = k.fade, hz = k.hz;
  function de(d) { return function (t) { return Math.exp(-d * t); }; } function kf(f) { return function () { return f; }; } function yama(p, s) { return function (t) { return Math.pow(Math.sin(Math.PI * Math.min(1, t / s)), p); }; }
  // 音の並び（曲と同じ五つの音。D F G A C）。i 番目の高さ
  var GO = [0, 3, 5, 7, 10]; function dan(i, moto) { i = Math.max(0, i | 0); return moto + GO[i % 5] + 12 * (i / 5 | 0); }
  function nin() { return norm(mix.apply(null, arguments)); } function pin(n, m) { return INS[n].make(hz(m)); } function za(sec, sd, f, q, e, md) { return norm(kosu(sec, sd, typeof f === 'number' ? kf(f) : f, q, e, md)); }
  function puku(f, sec) { sec = sec || .13; return fade(make(sec, function (t) { return Math.sin(PI2 * (f * t + f * 5.5 * t * t)) * Math.exp(-t * 2.6 / sec); }), .004, .03); }
  /** あわ。たくさんの ぷくっ が、上がっていく */
  function awa(sec, n, sd, f) { var r = k.rnd(sd), o = [sec], i; for (i = 0; i < n; i++) o.push([puku(f * (1 + .5 * Math.abs(r()) + i / n * .8), .05 + .06 * Math.abs(r())), Math.abs(r()) * .1 + i / n * (sec - .25), .3 + .5 * Math.abs(r())]); return norm(mix.apply(null, o)); }
  /** 波。d = 1 寄せる、-1 引く */
  function nagare(sec, sd, f0, f1) { return za(sec, sd, function (t) { return f0 + (f1 - f0) * t / sec; }, .5, yama(1.3, sec)); }

  /** 刃が風を切る */
  function kaze(sec, sd, f0, f1) { return za(sec, sd, function (t) { return f0 + (f1 - f0) * Math.pow(t / sec, .7); }, .45, yama(1.1, sec)); }
  function hono(sec, sd) { var r = k.rnd(sd), y = 0; return norm(fade(make(sec, function (t) { y += (r() - y) * .22; return y * (.6 + .4 * Math.sin(38 * t + 9 * Math.sin(7 * t))) * Math.pow(Math.sin(Math.PI * Math.min(1, t / sec)), .7); }), .01, .1)); }

  // ================= 効果音のもと =================
  var FX = {
    osu: function () { return nin(.3, [pin('moku', 81), 0, .7], [pin('suzu', 86), .01, .35], [za(.03, 37, 3600, .7, de(180)), 0, .18]); },
    okuru: function () { return nin(.16, [pin('moku', 74), 0, .8], [za(.02, 38, 2600, .7, de(220)), 0, .2]); },
    moji: function () { return nin(.035, [kane(1, .035, [[880, 1, 130], [1760, .3, 200]]), 0, 1], [za(.01, 39, 3200, .8, de(500)), 0, .3]); },
    dame: function () { return nin(.26, [kane(1, .1, [[196, 1, 34], [410, .5, 50]]), 0, 1], [kane(1, .12, [[174, 1, 30], [366, .5, 46]]), .09, 1]); },
    hajime: function () { return nin(2.6, [pin('koto', 62), 0, .8], [pin('koto', 69), .06, .7], [pin('koto', 74), .12, .8], [pin('suzu', 81), .2, .6], [pin('suzu', 86), .34, .5], [don(.8, 120, 52, 16, 5), 0, .7], [nagare(2.2, 41, 300, 1700), .1, .45]); },
    koe: function () { return nin(2.2, [pin('suzu', 74), 0, .7], [pin('suzu', 81), .12, .7], [pin('suzu', 89), .26, .8], [pin('koto', 62), 0, .6], [pin('koto', 69), .12, .5], [za(.9, 42, 5200, .5, yama(1.5, .9), 1), .05, .08]); },
    asisuna: function () { return nin(.13, [za(.11, 51, 1500, .5, yama(.8, .11)), 0, 1], [za(.07, 52, 520, .6, yama(1, .07)), .01, .6]); },
    asiisi: function () { return nin(.1, [don(.06, 260, 140, 60, 70), 0, .8], [za(.03, 53, 2300, .7, de(140)), 0, .6]); },
    nami: function () { return nin(3.2, [nagare(1.7, 54, 260, 1500), 0, 1], [nagare(1.9, 55, 1800, 340), 1.1, .7], [za(1.4, 56, 5200, .6, yama(1.6, 1.4), 1), 1.0, .12]); },
    sio: function () { return nin(1.5, [nagare(.9, 57, 400, 2600), 0, 1], [kaze(.35, 58, 1200, 5200), .42, .8], [awa(.9, 16, 59, 420), .35, .35], [pin('suzu', 81), .45, .3]); },
    oonami: function () { return nin(4.2, [nagare(2.0, 60, 110, 1100), 0, .9], [don(1.6, 74, 34, 8, 2.2), 1.15, 1], [nagare(2.2, 61, 2400, 240), 1.2, 1], [za(2.0, 62, 420, .4, yama(.8, 2.0)), 1.1, .8], [awa(1.9, 40, 63, 260), 1.6, .3]); },
    sizuka: function () { return nin(3, [nagare(1.6, 64, 900, 150), 0, .5], [fade(make(2.8, function (t) { return Math.sin(PI2 * 73.4 * t) * yama(.8, 2.8)(t); }), .1, .3), .1, .9], [pin('suzu', 98), 1.1, .22]); },
    furu: function () { return nin(.34, [kaze(.24, 65, 700, 4600), 0, 1], [kane(1, .2, [[2900, 1, 24], [4410, .6, 30]]), .08, .12]); },
    ataru: function () { return nin(.4, [don(.22, 240, 76, 40, 15), 0, 1], [za(.08, 66, 1900, .5, de(46)), 0, .8], [kane(1, .26, [[1180, 1, 17], [2210, .6, 24], [3530, .3, 34]]), 0, .25]); },
    yowa: function () { return nin(.7, [don(.3, 300, 62, 36, 11), 0, 1], [za(.13, 67, 2600, .45, de(30)), 0, .9], [kane(1, .6, [[1568, 1, 7], [2349, .8, 9], [3951, .5, 13]]), .01, .42]); },
    itai: function () { return nin(.4, [don(.24, 190, 64, 30, 13), 0, 1], [za(.12, 68, 820, .5, de(30)), 0, .9]); },
    tameru: function () { return nin(.7, [fade(make(.5, function (t) { return Math.sin(PI2 * (220 * t + 260 * t * t)) * yama(.9, .5)(t) + .4 * Math.sin(PI2 * (440 * t + 520 * t * t)) * yama(.9, .5)(t); }), .01, .05), 0, .7], [pin('suzu', 81), .2, .6], [hono(.5, 69), 0, .4]); },
    kudaku: function () { var o = [1.6, [don(.7, 150, 42, 18, 6), 0, 1], [za(.3, 70, 1500, .4, de(13)), 0, .9]], r = k.rnd(71), i; for (i = 0; i < 9; i++) o.push([kane(1, .5, [[1500 + 2600 * Math.abs(r()), 1, 12], [3100 + 2000 * Math.abs(r()), .5, 20]]), .02 + .5 * Math.abs(r()), .22]); return norm(mix.apply(null, o)); },
    hasiru: function () { return nin(.4, [kaze(.34, 72, 500, 2100), 0, .8], [za(.2, 73, 1100, .5, yama(.7, .2)), .02, .7]); },
    hi: function () { return nin(1.1, [hono(1.0, 74), 0, 1], [kaze(.5, 75, 300, 2600), 0, .8], [don(.4, 130, 50, 14, 8), .05, .6]); },
    zuzu: function () { return nin(1.1, [za(.95, 76, function (t) { return 260 + 180 * Math.sin(9 * t); }, .5, yama(.7, .95)), 0, 1], [don(.8, 62, 40, 6, 3.4), 0, .8], [awa(.7, 9, 77, 180), .2, .3]); },
    yomu: function () { return nin(1.9, [pin('suzu', 86), 0, .5], [pin('suzu', 81), .1, .5], [pin('suzu', 74), .22, .6], [nagare(1.3, 78, 1700, 400), 0, .5], [pin('koto', 62), .22, .5]); },
    mamoru: function () { return nin(.6, [kane(1, .55, [[740, 1, 9], [1480, .6, 12], [2220, .3, 18]]), 0, .8], [don(.12, 210, 120, 40, 28), 0, .8]); },
    iyasu: function () { return nin(1.9, [pin('suzu', 74), 0, .5], [pin('suzu', 77), .08, .5], [pin('suzu', 81), .16, .6], [pin('suzu', 86), .26, .6], [pin('koto', 74), 0, .4], [pin('koto', 81), .16, .4]); },
    modoru: function () { return nin(1.0, [kaze(.5, 79, 2400, 600), 0, .5], [kane(1, .8, [[587, 1, 6], [880, .7, 8]]), .2, .7], [don(.3, 120, 70, 20, 12), .25, .7]); },
    taoreru: function () { return nin(.9, [za(.5, 80, 620, .5, yama(.6, .5)), .05, .7], [don(.5, 120, 44, 16, 8), .12, 1]); },
    tob: function () { return nin(.8, [fade(make(.7, function (t) { return Math.sin(PI2 * (330 * t + 60 * Math.sin(11 * t) / 11)) * yama(.9, .7)(t); }), .02, .1), 0, .5], [kaze(.6, 81, 900, 1900), 0, .7]); },
    kousen: function () { return nin(1.5, [fade(make(1.3, function (t) { var p = PI2 * (196 * t + 90 * t * t); return (Math.sin(p) + .5 * Math.sin(2.01 * p) + .35 * Math.sin(3.02 * p)) * yama(.8, 1.3)(t); }), .02, .2), 0, .8], [za(1.2, 82, 3200, .5, yama(.9, 1.2)), .05, .5]); },
    kane: function () { return nin(4.4, [kane(146.8, 4.3, [[.5, .5, .7], [1, 1, .9], [1.19, .55, 1.3], [1.5, .4, 1.6], [2, .6, 1.5], [2.66, .35, 2.6], [3.01, .25, 3.4], [4.1, .18, 5]]), 0, 1], [za(.05, 83, 1300, .6, de(70)), 0, .3]); },
    tamari: function () { return nin(1.7, [fade(make(1.6, function (t) { var p = PI2 * (110 * t + 120 * t * t); return (Math.sin(p) + .4 * Math.sin(2 * p)) * Math.pow(t / 1.6, 1.2); }), .02, .03), 0, .8], [za(1.6, 84, function (t) { return 700 + 2600 * t; }, .5, function (t) { return Math.pow(t / 1.6, 2); }), 0, .6]); },
    taihou: function () { return nin(2.6, [don(1.6, 110, 32, 10, 2.6), 0, 1], [za(1.0, 85, function (t) { return 2600 * Math.exp(-3 * t) + 200; }, .4, de(4)), 0, 1], [za(1.8, 86, 300, .5, de(2.2)), .1, .6], [kane(1, 1, [[392, 1, 5], [1046, .6, 7]]), .02, .25]); },
    otiru: function () { return nin(3, [don(2.0, 88, 30, 9, 2.1), 0, 1], [za(1.2, 87, 620, .4, de(3.4)), 0, .9], [nagare(1.9, 88, 1900, 300), .25, .7], [kane(1, 1.6, [[196, 1, 3], [523, .6, 5], [1318, .3, 8]]), .03, .35]); },
    kieru: function () { return nin(3.2, [fade(make(1.6, function (t) { return Math.sin(PI2 * (392 * t - 95 * t * t)) * de(1.6)(t); }), .01, .2), 0, .5], [za(.7, 89, function (t) { return 2200 - 2400 * t; }, .5, de(5)), 0, .5], [pin('koto', 50), .5, .9], [pin('suzu', 69), .9, .35]); },
    // ---- 本番で足した音 ----
    // どすん：砂に腰をおろす・成績の印
    dosun: function () { return nin(.8, [don(.6, 118, 40, 18, 7), 0, 1], [za(.22, 101, 640, .5, de(17), 2), 0, .8], [za(.34, 102, 1700, .5, yama(.7, .34)), .05, .22]); },
    // 気持ちの吹き出し：ぽこっ
    fuki: function () { return nin(.24, [puku(470, .10), 0, 1], [pin('moku', 81), .035, .34]); },
    // 大きな歯車：うなりながら、歯がかみ合う
    haguruma: function () { var o = [2.0, [za(1.9, 103, function (t) { return 150 + 30 * Math.sin(7 * t); }, .5, yama(.6, 1.9), 2), 0, .8], [fade(make(1.9, function (t) { var q = PI2 * (55 * t + 3 * Math.sin(4.1 * t)); return (Math.sin(q) + .5 * Math.sin(2 * q) + .28 * Math.sin(3.01 * q)) * yama(.7, 1.9)(t); }), .05, .3), 0, .6]], t = .06, d = .25, i; for (i = 0; i < 8; i++) { o.push([kane(1, .22, [[310 + 16 * (i % 3), 1, 22], [745, .6, 34], [1630, .3, 52]]), t, .34], [za(.03, 104 + i, 2100, .7, de(150)), t, .30]); t += d; d = Math.max(.17, d * .95); } return norm(mix.apply(null, o)); },
    hirou: function () { return nin(1.3, [pin('moku', 74), 0, .6], [pin('suzu', 81), .07, .6], [pin('suzu', 86), .15, .7], [pin('suzu', 93), .24, .35]); },
    // ほどける：かたく結んだ物が、光になって上へぬける
    hodoke: function () { var o = [2.2, [kaze(1.1, 112, 700, 5200), 0, .35], [za(1.5, 113, 6200, .6, yama(1.4, 1.5), 1), .1, .12]], i; for (i = 0; i < 9; i++) o.push([pin('suzu', dan(i, 74)), .05 + i * .055 + i * i * .003, .55 - i * .03]); return norm(mix.apply(null, o)); },
    // 星がまたたく
    hosi: function () { return nin(1.9, [kane(880, 1.9, [[1, .8, 2.4], [2.003, .5, 3.1], [3.01, .22, 4.6], [4.4, .12, 8]]), 0, 1], [za(.5, 114, 7400, .7, de(8), 1), 0, .05]); },
    // 居合：鞘を走って、ひと息おくれて、鳴る
    iai: function () { return nin(1.0, [kaze(.16, 115, 1100, 7800), 0, .9], [za(.05, 116, 3600, .5, de(70)), .10, .7], [kane(1, .8, [[2637, 1, 6], [3951, .6, 8], [5274, .3, 12]]), .13, .36]); },
    inori: function () { return nin(3.0, [pin('tuti', 74), 0, .40], [pin('tuti', 81), .30, .30], [pin('suzu', 86), .18, .45], [pin('suzu', 89), .46, .40], [pin('suzu', 93), .74, .36], [nagare(2.4, 117, 500, 2400), 0, .45], [pin('koto', 62), 0, .5]); },
    kami: function () { return nin(.42, [za(.16, 118, function (t) { return 2400 + 9000 * t; }, .7, yama(.8, .16)), 0, 1], [za(.20, 119, function (t) { return 4300 - 7000 * t; }, .7, yama(.9, .20)), .15, .8], [don(.05, 320, 210, 50, 70), .33, .3]); },
    // マンタ：大きな羽が、空気を押す。遠くで、歌う
    manta: function () { return nin(3.2, [kaze(2.2, 120, 240, 1900), 0, 1], [za(1.3, 121, 420, .4, yama(1.2, 1.3), 2), .9, .8], [fade(make(2.8, function (t) { var q = PI2 * (247 * t + 62 * (t < 1.1 ? t * t * .5 : .605 + (t - 1.1) * 1.1 - (t - 1.1) * (t - 1.1) * .42)) + .8 * Math.sin(PI2 * 4.2 * t) * Math.min(1, t); return (Math.sin(q) + .30 * Math.sin(2 * q) + .10 * Math.sin(3 * q)) * yama(.9, 2.8)(t); }), .05, .3), .2, .5]); },
    // 影の大亀の声：低く、さびしく、長い
    naku: function () { var f = 0, a = make(3.6, function (t) { var x = t / 3.6, h = 98 + 46 * Math.sin(Math.PI * Math.min(1, x * 1.35)) - 20 * x + 2.2 * Math.sin(PI2 * 4.4 * t) * Math.min(1, t); f += PI2 * h / SR; var i, v = 0; for (i = 1; i < 9; i++) v += Math.sin(f * i + i) / i * Math.exp(-Math.pow((h * i - 330) / 420, 2) * .7); return v * yama(.8, 3.6)(t); }); return nin(3.7, [fade(k.yama(a, 340, 1.2, 6), .08, .5), 0, 1], [za(3.4, 122, 480, .35, yama(1.1, 3.4)), 0, .20]); },
    tate: function () { return nin(1.2, [kane(1, 1.1, [[1174, 1, 5], [1760, .7, 6.5], [2637, .4, 9], [4186, .2, 14]]), 0, .8], [don(.14, 260, 140, 40, 26), 0, .7], [za(.05, 123, 2900, .6, de(80)), 0, .35]); },
    // 古い木の戸：きしんで、開ききって、当たる
    tobira: function () { return nin(2.0, [fade(make(1.25, function (t) { var q = PI2 * (168 * t + 26 * t * t) + 2.4 * Math.sin(PI2 * 23 * t + 3 * Math.sin(5 * t)); return (Math.sin(q) + .6 * Math.sin(2.02 * q) + .4 * Math.sin(3.05 * q)) * yama(.6, 1.25)(t) * (.55 + .45 * Math.sin(PI2 * 17 * t)); }), .05, .2), 0, .34], [za(1.2, 124, 900, .5, yama(.8, 1.2)), 0, .30], [don(.5, 132, 54, 22, 9), 1.22, 1], [za(.12, 125, 800, .5, de(30)), 1.22, .6]); },
    tobu: function () { return nin(.7, [kaze(.5, 126, 320, 2300), .03, .9], [don(.22, 92, 190, 12, 11), 0, .8], [za(.10, 127, 900, .5, de(34)), 0, .5]); },
    // 手さげの灯りを ともす
    tomosu: function () { return nin(.9, [puku(210, .11), 0, .8], [hono(.55, 128), .03, .45], [za(.04, 129, 3000, .7, de(110)), 0, .25]); }
  };

  function ta(p) { return Math.pow(2, p / 12); }
  // 名 → 鳴らす物：[もと, 速さ, 大きさ, おくれ]。'@楽器' は、その高さの音。たくさん鳴る物は、ほんの少し高さをばらす
  var OTO = { erabu: function (p) { return [['@moku', dan(1 + ((p | 0) % 5 + 5) % 5, 74), .30, 0]]; }, moji: function (p) { return [['moji', ta(p) * (.96 + Math.random() * .08), .20, 0]]; } };
  'osu:.38 okuru:.30 dame:.38 hajime:.60 koe:.52 asisuna:.16:b asiisi:.14:b nami:.46 sio:.60 oonami:.95 sizuka:.60 furu:.40:b ataru:.60:b yowa:.66:b itai:.58:b tameru:.42 kudaku:.74 hasiru:.38 hi:.56 zuzu:.50 yomu:.44 mamoru:.44 iyasu:.44 modoru:.50 taoreru:.56 tob:.34 kousen:.46 kane:.62 tamari:.46 taihou:.80 otiru:.84 kieru:.60 dosun:.62 fuki:.26 haguruma:.42 hirou:.40 hodoke:.44 hosi:.30 iai:.46:b inori:.40 kami:.34:b manta:.66 naku:.52 tate:.46 tobira:.50 tobu:.46'.split(' ').forEach(function (e) { var a = e.split(':'); OTO[a[0]] = function (p) { return [[a[0], ta(p) * (a[2] ? .95 + Math.random() * .1 : 1), +a[1], 0]]; }; });
  // 灯りをともす音は、わらべうたの「ひとつ」（ラ）と「ふたつ」（レ）。p = ラからの高さ
  OTO.tomosu = function (p) { return [['tomosu', ta(p * .4), .50, 0], ['@orug', 69 + p, .40, .02], ['@suzu', 81 + p, .17, .03]]; };
  /** わらべうた。0〜2 = ひとくさりずつ、3 = おやすみよ、4 = ひとつ ひかって、5 = ふたつ ひかって */
  var HAYA = 60 / 160; OTO.uta = function (p) { var q = [[0, 0, 12], [1, 0, 12], [2, 0, 12], [2, 6, 12], [0, 0, 6], [1, 0, 6]][p | 0] || [0, 0, 12], o = []; T.KYOKU.fu(T.KYOKU.LINE[q[0]], 1, 3).forEach(function (e) { if (e[0] < q[1] || e[0] >= q[2]) return; var t = (e[0] - q[1]) * HAYA; o.push(['@orug', e[1], .34, t], ['@tuti', e[1], .26, t, e[2] * HAYA * .96]); }); return o; };

  T.newSound = function (kari) {
    var A = { jobs: [], ids: [], moto: {}, mute: false, ookisa: 2 }, c = null, buf = {}, moto = A.moto, sum, wa, kb, mb, hb, van = [0, .32, .62, 1], cur = null, want = null, wd = 0, last = {}, nu = null, ima = 0, fuku = 0, fu = 0;
    function need(id, f) { if (!(id in moto)) { moto[id] = null; A.ids.push(id); A.jobs.push(function () { if (!moto[id]) moto[id] = f(); }); } } function moji(n) { var q = INS[n], s = q.step; return function (m) { return Math.round(m / s) * s; }; }
    // 要る音だけを、読みこみのあとに少しずつ作る。はじめに題と遊びの音、つづいて曲
    'osu okuru moji hajime asisuna asiisi nami'.split(' ').forEach(function (n) { need(n, FX[n]); }); function uta(n) { U[n].koe.forEach(function (e) { if (UTU[e[0]]) need(e[0], function () { return norm(UTU[e[0]](), .9); }); else { var g = moji(e[0]); e[5].forEach(function (x) { var m = g(x[1]); need('@' + e[0] + m, function () { return INS[e[0]].make(hz(m)); }); }); } }); }
    var i; for (i = 0; i < 6; i++) (function (m) { need('@moku' + m, function () { return INS.moku.make(hz(m)); }); })(moji('moku')(dan(i, 74))); need('nami1', function () { return Q.nami(10, 7); }); uta('hama'); need('nami2', function () { return Q.nami(12, 83); }); Object.keys(FX).forEach(function (n) { need(n, FX[n]); }); 'nusi yoru nikki kage saikai kati matu tou oo ake'.split(' ').forEach(uta);
    function B(id) { if (buf[id]) return buf[id]; var a = moto[id]; if (!a) return null; if (a instanceof Int16Array) { var w6 = a, j6; a = new Float32Array(w6.length); for (j6 = 0; j6 < a.length; j6++) a[j6] = w6[j6] / 32767; } var b = c.createBuffer(1, a.length, SR); b.copyToChannel ? b.copyToChannel(a, 0) : b.getChannelData(0).set(a); moto[id] = true; return buf[id] = b; }
    function pan(v, to) { var p; if (c.createStereoPanner) { p = c.createStereoPanner(); p.pan.value = v; } else { p = c.createGain(); } p.connect(to); return p; }

    A.start = function () {
      if (!c) {
        var K = G.AudioContext || G.webkitAudioContext; if (!kari && !K) return; c = kari || new K({ latencyHint: 'interactive' }); A.c = c; sum = c.createGain(); sum.gain.value = A.mute ? 0 : van[A.ookisa]; var d = c.createDynamicsCompressor(); d.threshold.value = -13; d.knee.value = 12; d.ratio.value = 4.5; d.attack.value = .004; d.release.value = .18; wa = c.createGain(); wa.gain.value = .82; wa.connect(d); d.connect(sum); sum.connect(c.destination); kb = c.createGain(); kb.gain.value = .95; kb.connect(wa); mb = c.createGain(); mb.gain.value = .80; mb.connect(wa); hb = c.createGain(); hb.gain.value = 1;
        // ひびき：入り江の、ひろくて、しずかな ひびき
        var n = Math.round(2.2 * c.sampleRate), ir = c.createBuffer(2, n, c.sampleRate), h, j; for (h = 0; h < 2; h++) { var x = ir.getChannelData(h), r = k.rnd(61 + h * 7), y = 0; for (j = 0; j < n; j++) { var t = j / c.sampleRate, e = t < .012 ? 0 : Math.exp(-t * 3.1) * (1 - .3 * Math.exp(-t * 60)); y += (r() - y) * (.62 - .34 * Math.min(1, t)); x[j] = y * e; } } var cv = c.createConvolver(); cv.buffer = ir; hb.connect(cv); var w = c.createGain(); w.gain.value = .9; cv.connect(w); w.connect(wa);
      }
      if (c.state !== 'running' && c.resume && !A.tomari && !kari) { var q = c.resume(); if (q && q.catch) q.catch(function () { }); } if (want !== null && !cur) { var s = want; want = null; A.kyoku(s, wd); }
    };
    A.pause = function (b) { A.tomari = b; if (!c || kari) return; try { var q = b ? c.suspend() : c.resume(); if (q && q.catch) q.catch(function () { }); } catch (_) { } };
    A.yasumu = function (b) { if (c) { mb.gain.cancelScheduledValues(c.currentTime); mb.gain.setTargetAtTime(b ? .24 : .80, c.currentTime, .18); } };      // ひと休みの間は、曲を小さく
    A.vol = function (n) { A.ookisa = n; if (c) sum.gain.setTargetAtTime(A.mute ? 0 : van[n], c.currentTime, .05); };
    function narasu(b, at, rate, v, w, dst, send) { var s = c.createBufferSource(), g = c.createGain(); s.buffer = b; s.playbackRate.value = rate; g.gain.value = v; s.connect(g); var o = w ? pan(w, dst) : dst; g.connect(o); if (send) { var q = c.createGain(); q.gain.value = send; g.connect(q); q.connect(hb); } s.start(at); return [s, g]; }
    A.oto = function (na, p, v, w, at) {
      if (!c || !OTO[na] || c.state !== 'running' && !kari) return; var t = c.currentTime + Math.max(0, at || 0) + .004, k2 = na + Math.round(t * 40); if (last[k2]) return; last[k2] = 1; if (++fu > 400) { last = {}; fu = 0; } OTO[na](p || 0).forEach(function (e) { var id = e[0], rate = e[1], b; if (id[0] === '@') { var n = id.slice(1), m = moji(n)(e[1]); id = id + m; rate = Math.pow(2, (e[1] - m) / 12); } b = B(id); if (b) { var z = narasu(b, t + e[3], rate, e[2] * (v === undefined ? 1 : v), Math.max(-.8, Math.min(.8, w || 0)), kb, na === 'moji' || na === 'osu' ? 0 : na === 'uta' || na === 'hosi' || na === 'tomosu' || na === 'naku' ? .42 : .16); if (e[4]) { z[1].gain.setValueAtTime(e[2] * (v === undefined ? 1 : v), t + e[3] + e[4]); z[1].gain.setTargetAtTime(0, t + e[3] + e[4], .07); z[0].stop(t + e[3] + e[4] + .5); } } });
      if (na === 'oonami' || na === 'kane' || na === 'otiru') { mb.gain.cancelScheduledValues(t); mb.gain.setTargetAtTime(.34, t, .2); mb.gain.setTargetAtTime(.80, t + 3, .6); }
    };

    // ---- 曲 ----
    function Kyoku(na, d) {
      var u = U[na], q = { na: na, u: u, out: c.createGain(), t0: c.currentTime + .10, i: 0, n: 0, dan: d }; q.out.gain.value = 0; q.out.gain.setTargetAtTime(1, c.currentTime, .12); q.out.connect(mb); q.ev = []; q.ko = u.koe.map(function (e, j) { var g = c.createGain(), s = c.createGain(); g.gain.value = e[2]; g.connect(pan(e[3], q.out)); s.gain.value = e[4]; g.connect(s); s.connect(hb); e[5].forEach(function (x) { q.ev.push([x[0], j, x]); }); return { g: g, min: e[1], max: e[6] === undefined ? 99 : e[6], ins: e[0], on: d >= e[1] && d <= (e[6] === undefined ? 99 : e[6]), at: 0 }; }); q.ev.sort(function (a, b) { return a[0] - b[0]; }); q.b = 60 / u.bpm; return q;
    }
    A.kyoku = function (na, d) {
      if (na === '') want = null;      // 名が空 = 曲を消していく（波の音だけが残る）
      if (!c || c.state !== 'running' && !kari) { want = na; wd = d; if (!na) want = null; if (!c) return; } if (cur && cur.na === na) { cur.dan = d; var u = cur.u, im = (c.currentTime - cur.t0) / cur.b; cur.ko.forEach(function (o) { var on = d >= o.min && d <= o.max; if (on !== o.on) { o.on = on; var ba = u.bar || 4; o.at = Math.ceil((im + .15) / ba) * ba; } }); return; }      // ふえる楽器は、つぎの小節の頭から
      if (cur) { var g = cur.out, t = c.currentTime; g.gain.cancelScheduledValues(t); g.gain.setTargetAtTime(0, t, na ? .28 : .14); setTimeout(function () { try { g.disconnect(); } catch (_) { } }, 2600); cur = null; } if (na && U[na]) cur = Kyoku(na, d); musi(na);
    };
    /** 場所の音。波の音。曲が変わっても、とぎれさせずに、大きさだけを動かす */
    function musi(na) { nu = wa2(nu, 'nami', .5); var u = na ? U[na] || {} : null; if (nu) nu.gain.setTargetAtTime(.085 * (u ? u.nami || 0 : ima * .7), c.currentTime, .9); if (u) ima = u.nami || 0; }
    function wa2(g, id, w) { if (g || !B(id + '1') || !B(id + '2')) return g; g = c.createGain(); g.gain.value = 0; g.connect(wa); [[id + '1', -w], [id + '2', w]].forEach(function (e) { var s = c.createBufferSource(); s.buffer = B(e[0]); s.loop = true; s.connect(pan(e[1], g)); s.start(); }); return g; }
    // 前奏（iri 拍）は、はじめの一度だけ鳴らす。ikkai = くり返さない曲
    A.tick = function () {
      if (!c || c.state !== 'running' && !kari) return; if (want !== null && !cur) { var s = want; want = null; A.kyoku(s, wd); } if (!nu && cur) musi(cur.na); var now = c.currentTime, q = cur, saki = A.saki || .28; if (!q) return; var E = q.ev, L = q.u.haku, I = q.u.iri || 0;
      while (true) {
        if (q.owari) break; var e = E[q.i], be = q.n * (L - I) + e[0], t = q.t0 + be * q.b; if (t > now + saki) break; if (++q.i >= E.length) { q.i = 0; q.n++; while (I && E[q.i][0] < I) q.i++; if (q.u.ikkai) q.owari = true; } var o = q.ko[e[1]], x = e[2]; if (t < now - .06 || !(o.on ? be >= o.at : be < o.at)) continue; t = Math.max(t, now); var ins = INS[o.ins], b, rate = 1; if (ins) { var m = moji(o.ins)(x[1]); b = B('@' + o.ins + m); rate = Math.pow(2, (x[1] - m) / 12); } else b = B(o.ins); if (!b) continue;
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

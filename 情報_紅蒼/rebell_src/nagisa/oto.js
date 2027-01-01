// 音を鳴らす所。効果音のもと、曲の時計、夜の虫の声
//   var A = NAGISA.newSound(); 読みこみのあとに A.jobs を 1 つずつ。A.start()（押されてから）
//   A.oto(名, 高さ, 大きさ, 左右, 何秒あと)・A.kyoku(名, 楽器の数)・A.vol(0〜3)・A.tick()・A.pause(b)
(function (G) {
  'use strict';
  var T = G.NAGISA = G.NAGISA || {}, Q = T.GAKKI, INS = Q.INS, UTU = Q.UTU, SR = Q.SR, k = Q.kit, U = T.KYOKU.uta, PI2 = Math.PI * 2, mix = k.mix, kosu = k.kosu, don = k.don, kane = k.kane, norm = k.norm, make = k.make, fade = k.fade, hz = k.hz;
  function de(d) { return function (t) { return Math.exp(-d * t); }; } function kf(f) { return function () { return f; }; } function yama(p, s) { return function (t) { return Math.pow(Math.sin(Math.PI * Math.min(1, t / s)), p); }; }
  // 音の並び（曲と同じ五つの音。C E F G B）。i 番目の高さ
  var GO = [0, 4, 5, 7, 11]; function dan(i, moto) { i = Math.max(0, i | 0); return moto + GO[i % 5] + 12 * (i / 5 | 0); }
  function nin() { return norm(mix.apply(null, arguments)); } function pin(n, m) { return INS[n].make(hz(m)); } function za(sec, sd, f, q, e, md) { return norm(kosu(sec, sd, typeof f === 'number' ? kf(f) : f, q, e, md)); }
  /** かたい殻のふれあう音。f = 高さ、b = 明るさ */
  function kara(f, sec, b) { return nin(sec, [kane(f, sec, [[1, 1, 26], [1.83, .7 * b, 38], [2.76, .5 * b, 55], [4.9, .3 * b, 90]]), 0, 1], [za(.018, 11, 4200, .7, de(300)), 0, .45]); }
  /** 子ガメの声：ぴ、と短く上がる */
  function pi1(f, sec) { return fade(make(sec, function (t) { var x = t / sec; return (Math.sin(PI2 * f * (t + .22 * t * x)) + .22 * Math.sin(PI2 * 2 * f * (t + .22 * t * x))) * Math.pow(Math.sin(Math.PI * Math.min(1, x)), .7); }), .003, .02); }
  function puku(f, sec) { sec = sec || .13; return fade(make(sec, function (t) { return Math.sin(PI2 * (f * t + f * 5.5 * t * t)) * Math.exp(-t * 2.6 / sec); }), .004, .03); }

  // ================= 効果音のもと =================
  var FX = {
    dasu: function () { return fade(make(.10, function (t) { return Math.sin(PI2 * (620 * t + 1500 * t * t)) * Math.exp(-t * 34); }), .002, .03); },
    tuku: function () { return nin(.16, [don(.16, 330, 170, 52, 24), 0, 1], [kara(1100, .08, .5), 0, .34], [za(.05, 27, 900, .7, de(80), 2), 0, .5]); },
    kane: function () { return nin(1.1, [kane(1, 1.1, [[523, 1, 7], [1187, .7, 10], [1932, .55, 14], [2870, .35, 20], [4410, .2, 32]]), 0, 1], [don(.2, 210, 90, 40, 18), 0, .8], [za(.03, 79, 3000, .7, de(170)), 0, .5]); },
    sita: function () { return nin(1.0, [kara(1480, .14, 1), 0, .7], [pin('suzu', 88), .005, .55], [don(.12, 300, 190, 50, 30), 0, .5]); },
    // おなじ物が消える：はじけて、三線がぽろんと鳴る（高さは鳴らす時に）
    kesu: function () { return nin(.24, [fade(make(.10, function (t) { return Math.sin(PI2 * (460 * t + 7200 * t * t)) * Math.exp(-t * 36); }), .0006, .02), 0, 1], [za(.13, 21, function (t) { return 2200 + 16000 * t; }, .5, yama(1.2, .13)), 0, .45], [don(.08, 260, 140, 60, 40), 0, .6]); },
    // 殻がとじる：下がひとつ鳴り、重なって、かちり
    toji: function () { return nin(.9, [za(.10, 31, function (t) { return 1400 + 14000 * t; }, .5, yama(1.5, .10)), 0, .4], [kara(1180, .2, 1), .07, 1], [kara(1760, .2, 1), .105, .8], [don(.16, 240, 120, 44, 22), .07, .8], [pin('suzu', 84), .11, .3]); },
    wareru: function () { return nin(.5, [kara(2100, .1, 1), 0, 1], [kara(2900, .1, 1), .05, .7], [kara(2450, .1, 1), .11, .6], [kara(3300, .08, 1), .17, .4], [za(.16, 33, 5200, .6, de(26), 1), 0, .5]); },
    irekae: function () { return nin(.2, [za(.12, 45, function (t) { return 1100 + 7000 * t; }, .5, yama(1.3, .12)), 0, .55], [pin('moku', 76).slice(0, 5000), .02, .6], [puku(420, .08), .03, .5]); },
    sio: function () { return nin(1.9, [za(1.7, 71, function (t) { return 420 + 1500 * Math.sin(Math.PI * Math.min(1, t / 1.3)); }, .55, yama(1.3, 1.65)), 0, 1], [za(1.5, 73, 3600, .6, yama(2, 1.4), 1), .15, .24], [puku(300), .5, .3], [puku(420), .66, .26], [puku(360), .85, .2]); },
    siomae: function () { return nin(.9, [pin('moku', 71), 0, .9], [pin('moku', 77), .15, .9], [puku(260, .2), .02, .6], [puku(330, .2), .17, .6]); },
    // 探照灯がむく：冷たい機械のうなりと、明かりの入る音
    aka: function () { var p = 0; return nin(.9, [k.low(fade(make(.7, function (t) { p += (88 + 60 * Math.min(1, t * 2)) / SR; return ((p % 1) * 2 - 1); }), .05, .3), 900), 0, .6], [kane(1, .7, [[1319, 1, 6], [1397, .9, 6], [2640, .3, 12]]), .1, .6], [norm(UTU.kan()), 0, .4]); },
    akaware: function () { return nin(1.1, [norm(UTU.kan()), 0, .7], [za(.5, 75, function (t) { return 6200 - 8000 * t; }, .5, de(9), 1), 0, .7], [pin('suzu', 95), .03, .4], [pin('suzu', 100), .09, .35], [don(.3, 220, 70, 30, 12), 0, .8]); },
    obi: function () { return nin(.6, [za(.3, 47, function (t) { return 900 + 9000 * t; }, .6, yama(1.2, .3)), 0, .8], [norm(UTU.dodon()).slice(0, 14000), .05, .7], [norm(UTU.ki()), .06, .4]); },
    // 一眼のシャッター：みらーが上がる、幕が走る、もどる
    shutter: function () { return nin(.34, [kara(950, .06, 1), 0, .9], [za(.03, 49, 3400, .7, de(140)), 0, .8], [za(.05, 51, 5400, .6, yama(1, .05), 1), .035, .4], [kara(1350, .06, 1), .10, 1], [za(.03, 53, 2600, .7, de(130)), .10, .9], [don(.07, 180, 90, 60, 50), .10, .6]); },
    owari: function () { return nin(.5, [pin('moku', 83), 0, .5], [pin('moku', 76), .1, .6], [za(.2, 55, function (t) { return 3000 - 8000 * t; }, .5, yama(1, .2)), 0, .3]); },
    // 結界：六つの角に、光が順にともる
    kekkai: function () { var o = [1.9]; [76, 79, 83, 88, 91, 95].forEach(function (m, i) { o.push([pin('suzu', m), i * .045, .5]); }); o.push([kane(330, 1.6, [[1, 1, 2.4], [1.5, .8, 2.8], [2.01, .5, 3.6], [3.02, .3, 6]]), .05, .5], [za(.7, 57, function (t) { return 1200 + 5000 * t; }, .4, yama(1.2, .7)), 0, .3], [don(.3, 150, 70, 26, 11), .27, .7]); return norm(mix.apply(null, o)); },
    saigo: function () { return nin(2.4, [norm(UTU.dodon()), 0, .9], [don(1.0, 90, 40, 9, 4), 0, .7], [pin('suzu', 88), .35, .3], [pin('suzu', 95), .7, .3], [pin('koto', 64), 0, .5], [pin('koto', 71), .04, .4]); },
    kuzure: function () { var o = [1.3], r = k.rnd(59), i; for (i = 0; i < 9; i++) { var t = i * .07 + .03 * Math.abs(r()); o.push([i % 2 ? kara(900 + 900 * Math.abs(r()), .12, .8) : norm(UTU.ten()), t, .9 - i * .05]); } o.push([norm(UTU.dodon()), .05, .8], [za(.9, 61, function (t) { return 1100 - 700 * t; }, .6, yama(.8, .9), 2), .05, .5]); return norm(mix.apply(null, o)); },
    hajime: function () { return nin(1.9, [norm(UTU.ka()), 0, .6], [norm(UTU.ka()), .11, .5], [norm(UTU.ka()), .22, .7], [norm(UTU.dodon()), .44, .9], [norm(UTU.ton()), .44, .5], [pin('san', 60), .44, .5], [pin('san', 67), .58, .5], [pin('san', 71), .72, .55], [pin('san', 72), .86, .7], [pin('san', 84), .86, .4], [pin('suzu', 96), .86, .2], [norm(UTU.ten()), .86, .5]); },
    isogu: function () { return za(.16, 63, function (t) { return 3800 - 15000 * t; }, .5, yama(1.1, .16)); },
    dame: function () { return nin(.26, [kane(1, .1, [[196, 1, 34], [410, .5, 50]]), 0, 1], [kane(1, .12, [[174, 1, 30], [366, .5, 46]]), .09, 1]); },
    iki: function () { return nin(1.4, [pin('suzu', 91), 0, .6], [pin('suzu', 95), .08, .6], [pin('koto', 79), 0, .5], [pin('koto', 83), .08, .5]); },
    hodoku: function () { return nin(.2, [kara(1700, .07, .8), 0, .6], [puku(640, .1), 0, .8], [za(.1, 65, 4800, .6, yama(1, .1)), 0, .4]); },
    // 卵になる：まるい響きが、ひろがる
    tamago: function () { return nin(2.0, [kane(523.25, 1.9, [[1, 1, 2.4], [2, .5, 3.2], [3, .24, 5], [4.02, .14, 8]]), 0, .8], [pin('suzu', 84), .02, .45], [pin('suzu', 88), .07, .4], [pin('suzu', 91), .12, .4], [pin('suzu', 95), .17, .32], [don(.3, 190, 92, 30, 11), 0, .9], [norm(UTU.ten()), 0, .5]); },
    hibi: function () { return nin(.14, [kara(2600, .05, 1), 0, 1], [kara(3200, .05, 1), .028, .8], [za(.05, 67, 6000, .6, de(70), 1), 0, .5]); },
    // 子ガメが生まれる：殻がはじけて、小さな声と、さざ波
    umare: function () { return nin(1.3, [kara(1900, .1, 1), 0, .8], [kara(2500, .1, 1), .03, .6], [za(.2, 69, 5000, .5, de(20), 1), 0, .4], [pi1(1319, .09), .06, .7], [pi1(1568, .11), .19, .7], [pin('koto', 72), .02, .5], [pin('koto', 79), .06, .5], [pin('koto', 84), .10, .5], [za(.9, 77, function (t) { return 900 + 1500 * t; }, .5, yama(1.4, .9)), .2, .3]); },
    kame: function () { return nin(.34, [pi1(1047, .07), 0, .6], [puku(520, .12), .05, .7], [pin('moku', 84), 0, .5]); },
    kati: function () {
      var o = [4.4], B = 60 / 126; [[0, 67], [.5, 71], [1, 72], [1.5, 76], [2, 77], [2.5, 76], [3, 79], [3.5, 83]].forEach(function (e, i) { o.push([pin('san', e[1]), e[0] * B, .55 + .02 * i], [pin('san', e[1] - 12), e[0] * B, .3]); });
      [[0, 'dodon', .8], [.5, 'ka', .3], [1, 'ton', .6], [1.5, 'ten', .5], [2, 'dodon', .8], [2.5, 'ka', .4], [3, 'ton', .7], [3.25, 'ten', .5], [3.5, 'ten', .6], [3.75, 'ten', .7], [4, 'dodon', 1]].forEach(function (e) { o.push([norm(UTU[e[1]]()), e[0] * B, e[2]]); }); [[0, 36], [1, 43], [2, 41], [3, 43], [4, 36]].forEach(function (e) { o.push([pin('hiku', e[1]), e[0] * B, .55]); });
      [60, 64, 67, 71, 76, 79].forEach(function (m, i) { o.push([pin('koto', m), 4 * B + i * .024, .42]); }); [84, 88, 91, 95].forEach(function (m, i) { o.push([pin('suzu', m), 4 * B + .05 + i * .09, .28]); }); o.push([pin('san', 72), 4 * B, .5], [pin('san', 84), 4 * B, .5], [pin('yubi', 91), 4.5 * B, .2], [pin('yubi', 96), 5.25 * B, .26], [za(1.6, 81, function (t) { return 700 + 1500 * t; }, .5, yama(1.4, 1.6)), 4 * B, .24]); return norm(mix.apply(null, o));
    },
    hosi: function () { return nin(1.3, [pin('suzu', 84), 0, .9], [pin('suzu', 96), .02, .35], [pin('koto', 72), 0, .5], [norm(UTU.ka()), 0, .3]); },
    make: function () { var o = [3.2]; [[0, 71], [.42, 67], [.84, 65], [1.4, 64]].forEach(function (e) { o.push([pin('koto', e[1]), e[0], .7]); }); o.push([za(1.6, 83, function (t) { return 1000 - 350 * t; }, .5, yama(1.3, 1.6)), 1.2, .35], [pin('koto', 52), 1.4, .45], [pin('koto', 59), 1.46, .3]); return norm(mix.apply(null, o)); },
    osu: function () { return nin(.3, [norm(UTU.ten()), 0, .7], [pin('moku', 84), .012, .6], [za(.03, 37, 3600, .7, de(180)), 0, .25]); },
    moji: function () { return nin(.035, [kane(1, .035, [[1047, 1, 130], [2093, .3, 200]]), 0, 1], [za(.01, 39, 3800, .8, de(500)), 0, .3]); },
    // 波の幕：寄せて、引く
    maku: function () { return nin(1.25, [za(.6, 41, function (t) { return 500 + 2600 * t; }, .6, yama(1.3, .6)), 0, 1], [za(.7, 43, function (t) { return 2400 - 2200 * t; }, .6, yama(1.2, .7)), .5, .7], [za(.5, 85, 5200, .6, yama(1.5, .5), 1), .35, .18]); },
    oku: function () { return nin(.25, [don(.2, 260, 130, 46, 22), 0, 1], [za(.05, 87, 1500, .7, de(70)), 0, .5]); },
    mekuru: function () { return nin(.24, [za(.16, 89, function (t) { return 2600 + 9000 * t; }, .5, yama(1.1, .16), 1), 0, 1], [za(.04, 91, 1800, .7, de(90)), .13, .8]); },
    nami: function () { return nin(3.2, [za(3.0, 93, function (t) { return 420 + 900 * Math.sin(Math.PI * Math.min(1, t / 2.2)); }, .55, yama(1.4, 3.0)), 0, 1], [za(2.4, 95, 3800, .6, yama(2, 2.4), 1), .5, .16]); },
    junki: function () { var p = 0, q = 0; return nin(2.6, [k.low(fade(make(2.4, function (t) { var f = 62 + 40 * Math.min(1, t) + 3 * Math.sin(PI2 * 11 * t); p += f / SR; q += f * 1.5 / SR; return ((p % 1) * 2 - 1) + .6 * ((q % 1) * 2 - 1); }), .4, .8), 800), 0, .8], [za(2.3, 97, function (t) { return 1900 - 300 * t; }, .35, yama(.8, 2.3)), 0, .4], [kane(1, .9, [[988, 1, 5], [1047, .9, 5]]), .7, .4], [kane(1, .9, [[988, 1, 5], [1047, .9, 5]]), 1.2, .4]); },
    kosokoso: function () { var o = [1.1], r = k.rnd(99), i; for (i = 0; i < 9; i++) o.push([za(.06, 101 + i, 1800 + 1400 * Math.abs(r()), .6, yama(1, .06)), i * .11 + .03 * Math.abs(r()), .4 + .5 * Math.abs(r())]); return norm(mix.apply(null, o)); },
    oti: function () { return fade(make(.45, function (t) { return Math.sin(PI2 * (1500 * t - 1250 * t * t)) * Math.pow(t / .45, .6); }), .05, .03); },
    hane: function () { return nin(.3, [fade(make(.2, function (t) { return Math.sin(PI2 * (320 * t + 1100 * t * t)) * Math.exp(-t * 12); }), .003, .05), 0, 1], [pin('moku', 79), 0, .3]); },
    tori0: function () { return Q.tori(0); }, tori1: function () { return Q.tori(1); }, tori2: function () { return Q.tori(2); }
  };

  function ta(p) { return Math.pow(2, p / 12); } function f1(n, v) { return function (p) { return [[n, ta(p), v, 0]]; }; }
  // 名 → 鳴らす物：[もと, 速さ, 大きさ, おくれ]。'@楽器' は、その高さの音
  var OTO = {
    tuku: function (p) { return [['tuku', 1 + p * .05, .62, 0]]; }, kesu: function (p) { return [['kesu', 1 + p * .03, .46, 0], ['@san', dan(p + 2, 60), .50, 0], ['@suzu', dan(p, 84) > 98 ? dan(p, 72) : dan(p, 84), .16, .01]]; }, tutumu: function (p) { return [['@koto', dan(p / 2, 72) > 96 ? 96 : dan(p / 2, 72), .34, 0], ['hodoku', 1 + p * .04, .16, 0]]; },
    toji: f1('toji', .62), tamago: function (p) { return [['tamago', [1, .944, .841, .75][Math.min(3, p)], .50 + p * .08, 0]].concat(p >= 2 ? [['saigo', 1.12, .34, 0]] : []); }, umare: function (p) { return [['umare', 1, .35 + p * .05, 0]].concat(p >= 1 ? [['@suzu', 91, .2, .1], ['@suzu', 95, .2, .17]] : []); }, kame: function (p) { return [['kame', ta(GO[p % 5] + 12 * (p / 5 | 0) * .5), .34, 0]]; },
    irekae: function (p) { return [['irekae', [1, .92, 1.08][p | 0] || 1, .44, 0]]; }, erabu: function (p) { return [['@moku', dan(1 + p % 5, 72), .34, 0]]; }, moji: function (p) { return [['moji', ta(p) * (.95 + Math.random() * .10), .24, 0]]; }, hosi: function (p) { return [['hosi', ta([0, 4, 7, 7][Math.min(3, Math.round(p / 2))]), .38, 0]]; },
    kosokoso: function (p) { return [['kosokoso', 1 + p * .06, .22, 0]]; }, hodoku: function (p) { return [['hodoku', 1 + (p % 8) * .06, .36, 0]]; }
  };
  [['dasu', .20], ['kane', .40], ['sita', .44], ['wareru', .42], ['sio', .46], ['siomae', .36], ['aka', .36], ['akaware', .5], ['obi', .5], ['shutter', .7], ['owari', .36], ['kekkai', .52], ['saigo', .6], ['kuzure', .7], ['hajime', .74], ['isogu', .30], ['dame', .42], ['iki', .34], ['hibi', .34], ['kati', .85], ['make', .55], ['osu', .42], ['maku', .36], ['oku', .6], ['mekuru', .4], ['nami', .34], ['junki', .44], ['oti', .16], ['hane', .4]].forEach(function (e) { OTO[e[0]] = f1(e[0], e[1]); });

  T.newSound = function (kari) {
    var A = { jobs: [], ids: [], moto: {}, mute: false, ookisa: 2 }, c = null, buf = {}, moto = A.moto, sum, wa, kb, mb, hb, van = [0, .32, .62, 1], cur = null, want = null, wd = 0, last = {}, mu = null, nu = null, ima = 0, fuku = 0, fu = 0;
    function need(id, f) { if (!(id in moto)) { moto[id] = null; A.ids.push(id); A.jobs.push(function () { if (!moto[id]) moto[id] = f(); }); } } function moji(n) { var q = INS[n], s = q.step; return function (m) { return Math.round(m / s) * s; }; }
    // 要る音だけを、読みこみのあとに少しずつ作る。はじめに題と遊びの音、つづいて曲
    'osu moji maku hajime tuku sita kesu irekae toji tamago hibi umare kame dasu isogu dame wareru hodoku'.split(' ').forEach(function (n) { need(n, FX[n]); }); function uta(n) { U[n].koe.forEach(function (e) { if (UTU[e[0]]) need(e[0], function () { return norm(UTU[e[0]](), .9); }); else { var g = moji(e[0]); e[5].forEach(function (x) { var m = g(x[1]); need('@' + e[0] + m, function () { return INS[e[0]].make(hz(m)); }); }); } }); }
    var i; for (i = 0; i < 6; i++) (function (m) { need('@moku' + m, function () { return INS.moku.make(hz(m)); }); })(moji('moku')(dan(1 + i % 5, 72))); need('nami1', function () { return Q.nami(10, 7); }); uta('daimei'); need('nami2', function () { return Q.nami(12, 83); });
    for (i = 0; i < 15; i++) [['san', dan(i + 2, 60)], ['suzu', dan(i, 84) > 98 ? dan(i, 72) : dan(i, 84)], ['koto', Math.min(96, dan(i, 72))]].forEach(function (e) { var m = moji(e[0])(e[1]); need('@' + e[0] + m, function () { return INS[e[0]].make(hz(m)); }); }); need('musi1', function () { return Q.musi(9, 5); }); need('musi2', function () { return Q.musi(11, 77); }); uta('yoru'); Object.keys(FX).forEach(function (n) { need(n, FX[n]); }); 'hama1 hama2 hama3 junsi saigo musubi asa'.split(' ').forEach(uta);
    function B(id) { if (buf[id]) return buf[id]; var a = moto[id]; if (!a) return null; var b = c.createBuffer(1, a.length, SR); b.copyToChannel ? b.copyToChannel(a, 0) : b.getChannelData(0).set(a); moto[id] = true; return buf[id] = b; }
    function pan(v, to) { var p; if (c.createStereoPanner) { p = c.createStereoPanner(); p.pan.value = v; } else { p = c.createGain(); } p.connect(to); return p; }

    A.start = function () {
      if (!c) {
        var K = G.AudioContext || G.webkitAudioContext; if (!kari && !K) return; c = kari || new K({ latencyHint: 'interactive' }); A.c = c; sum = c.createGain(); sum.gain.value = A.mute ? 0 : van[A.ookisa]; var d = c.createDynamicsCompressor(); d.threshold.value = -13; d.knee.value = 12; d.ratio.value = 4.5; d.attack.value = .004; d.release.value = .18; wa = c.createGain(); wa.gain.value = .82; wa.connect(d); d.connect(sum); sum.connect(c.destination); kb = c.createGain(); kb.gain.value = .95; kb.connect(wa); mb = c.createGain(); mb.gain.value = .80; mb.connect(wa); hb = c.createGain(); hb.gain.value = 1;
        // ひびき：浜をわたる、ひろくて、ひかえめな夜気
        var n = Math.round(1.5 * c.sampleRate), ir = c.createBuffer(2, n, c.sampleRate), h, j; for (h = 0; h < 2; h++) { var x = ir.getChannelData(h), r = k.rnd(61 + h * 7), y = 0; for (j = 0; j < n; j++) { var t = j / c.sampleRate, e = t < .012 ? 0 : Math.exp(-t * 4.6) * (1 - .3 * Math.exp(-t * 60)); y += (r() - y) * (.62 - .34 * Math.min(1, t)); x[j] = y * e; } } var cv = c.createConvolver(); cv.buffer = ir; hb.connect(cv); var w = c.createGain(); w.gain.value = .9; cv.connect(w); w.connect(wa);
      }
      if (c.state !== 'running' && c.resume && !A.tomari && !kari) { var q = c.resume(); if (q && q.catch) q.catch(function () { }); } if (want !== null && !cur) { var s = want; want = null; A.kyoku(s, wd); }
    };
    A.pause = function (b) { A.tomari = b; if (!c || kari) return; try { var q = b ? c.suspend() : c.resume(); if (q && q.catch) q.catch(function () { }); } catch (_) { } };
    A.vol = function (n) { A.ookisa = n; if (c) sum.gain.setTargetAtTime(A.mute ? 0 : van[n], c.currentTime, .05); };
    function narasu(b, at, rate, v, w, dst, send) { var s = c.createBufferSource(), g = c.createGain(); s.buffer = b; s.playbackRate.value = rate; g.gain.value = v; s.connect(g); var o = w ? pan(w, dst) : dst; g.connect(o); if (send) { var q = c.createGain(); q.gain.value = send; g.connect(q); q.connect(hb); } s.start(at); return [s, g]; }
    A.oto = function (na, p, v, w, at) {
      if (!c || !OTO[na] || c.state !== 'running' && !kari) return; var t = c.currentTime + Math.max(0, at || 0) + .004, k2 = na + Math.round(t * 40); if (last[k2]) return; last[k2] = 1; if (++fu > 400) { last = {}; fu = 0; } OTO[na](p || 0).forEach(function (e) { var id = e[0], rate = e[1], b; if (id[0] === '@') { var n = id.slice(1), m = moji(n)(e[1]); id = id + m; rate = Math.pow(2, (e[1] - m) / 12); } b = B(id); if (b) narasu(b, t + e[3], rate, e[2] * (v === undefined ? 1 : v), Math.max(-.8, Math.min(.8, w || 0)), kb, na === 'moji' || na === 'osu' ? 0 : .16); });
      if (na === 'kati' || na === 'make' || na === 'shutter') { mb.gain.cancelScheduledValues(t); mb.gain.setTargetAtTime(.42, t, .05); mb.gain.setTargetAtTime(.80, t + (na === 'shutter' ? .5 : 2.6), .4); }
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

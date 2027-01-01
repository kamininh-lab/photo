// 音を鳴らす所。効果音のもと、曲の時計、波と鳥の声
//   var A = HAIZEN.newSound(); 読みこみのあとに A.jobs を 1 つずつ。A.start()（押されてから）
//   A.oto(名, 高さ, 大きさ, 左右, 何秒あと)・A.kyoku(名, 楽器の数)・A.vol(0〜3)・A.tick()・A.pause(b)
(function (G) {
  'use strict';
  var T = G.HAIZEN = G.HAIZEN || {}, Q = T.GAKKI, INS = Q.INS, UTU = Q.UTU, SR = Q.SR, k = Q.kit, U = T.KYOKU.uta, PI2 = Math.PI * 2, mix = k.mix, kosu = k.kosu, don = k.don, kane = k.kane, norm = k.norm, make = k.make, fade = k.fade, hz = k.hz;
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
  /** 木と陶器が、卓にふれる音 */
  function wan(f, b) { return nin(.22, [kane(f, .2, [[1, 1, 34], [2.32, .6 * b, 48], [4.25, .35 * b, 80], [6.6, .2 * b, 120]]), 0, 1], [don(.07, 260, 170, 60, 60), 0, .7], [za(.02, 51, 2600, .7, de(240)), 0, .35]); }
  /** 人の声らしい、みじかい ひとつの音。f = 高さ、a・b = 口の形（二つの山） */
  function koe1(f, sec, a, b, sd) { var r = k.rnd(sd), ph = 0, x = make(sec, function (t) { var q = t / sec; ph += f * (1 + .05 * Math.sin(Math.PI * q) - .05 * q + .006 * Math.sin(PI2 * 5.5 * t)) / SR; var p = ph % 1; return ((p < .45 ? Math.sin(Math.PI * p / .45) : 0) * 1.2 - .34 + .05 * r()) * Math.pow(Math.sin(Math.PI * Math.min(1, q)), .6); }); return fade(k.yama(k.yama(k.low(x, 2600), a, 3, 9), b, 4, 7), .012, .03); }
  /** ざわめき。たくさんの人が、思い思いに話す */
  function zawa(sec, n, sd) { var r = k.rnd(sd), o = [sec], i, j; for (i = 0; i < n; i++) { var f = 120 + 150 * Math.abs(r()), t = Math.abs(r()) * .5; while (t < sec - .4) { var q = 2 + (Math.abs(r()) * 5 | 0); for (j = 0; j < q && t < sec - .3; j++) { o.push([koe1(f * (1 + .1 * r()), .10 + .08 * Math.abs(r()), 380 + 420 * Math.abs(r()), 1000 + 1100 * Math.abs(r()), sd + i * 31 + j), t, .25 + .5 * Math.abs(r())]); t += .13 + .05 * Math.abs(r()); } t += .2 + .7 * Math.abs(r()); } } return o; }
  var IT = [64, 64, 65, 67, 71, 72];
  var FX = {
    asi: function () { return nin(.09, [za(.05, 21, 1300, .6, de(75)), 0, .8], [don(.07, 170, 96, 60, 52), 0, 1]); },
    osu: function () { return nin(.3, [norm(UTU.ten()), 0, .7], [pin('moku', 84), .012, .6], [za(.03, 37, 3600, .7, de(180)), 0, .25]); },
    moji: function () { return nin(.035, [kane(1, .035, [[1047, 1, 130], [2093, .3, 200]]), 0, 1], [za(.01, 39, 3800, .8, de(500)), 0, .3]); },
    // のれんの幕：布が、ふわっとおりる
    maku: function () { return nin(1.1, [za(.5, 41, function (t) { return 700 + 1900 * t; }, .5, yama(1.3, .5), 1), 0, 1], [za(.5, 43, function (t) { return 2200 - 2400 * t; }, .5, yama(1.2, .5), 1), .5, .8], [norm(UTU.ki()), .02, .35], [norm(UTU.ton()), .44, .35]); },
    dame: function () { return nin(.26, [kane(1, .1, [[196, 1, 34], [410, .5, 50]]), 0, 1], [kane(1, .12, [[174, 1, 30], [366, .5, 46]]), .09, 1]); },
    // 引き戸。からり
    to: function () { var o = [.5], i; for (i = 0; i < 5; i++) o.push([nin(.05, [za(.03, 61 + i, 1700, .8, de(150)), 0, 1], [don(.05, 240, 160, 60, 70), 0, .6]), .02 + i * .045, .4 + .1 * i]); o.push([za(.26, 67, 1100, .5, yama(1, .26)), 0, .35], [norm(UTU.waku()), .26, .9]); return norm(mix.apply(null, o)); },
    // 皿ができた：台所の鈴と、器を置く音
    deki: function () { return nin(1.0, [pin('suzu', 91), .05, .8], [pin('suzu', 95), .13, .55], [wan(620, 1), 0, .8]); },
    futa: function () { return nin(.24, [wan(480, .6), 0, 1], [wan(520, .6), .07, .5]); },
    toru: function () { return nin(.5, [wan(760, .9), 0, .7], [pin('moku', 76), .01, .7], [za(.08, 69, function (t) { return 1500 + 9000 * t; }, .6, yama(1, .08)), 0, .35]); },
    oku: function () { return wan(560, 1); },
    tigau: function () { return nin(.55, [pin('moku', 65), 0, .9], [pin('moku', 64), .14, 1], [pin('koto', 53), .14, .5]); },
    iraira: function () { return nin(.4, [pin('moku', 77), 0, .9], [pin('moku', 77), .11, 1], [pin('moku', 77), .22, .9]); },
    akirame: function () { return nin(1.1, [pin('koto', 65), 0, .8], [pin('koto', 64), .16, .8], [pin('koto', 59), .34, .9], [pin('moku', 64), .34, .5]); },
    sekigae: function () { return nin(.6, [pin('moku', 72), 0, .8], [pin('moku', 79), .09, .8], [pin('moku', 72), .18, .8], [pin('moku', 84), .27, .9]); },
    koutai: function () { return nin(.4, [za(.16, 89, function (t) { return 1800 + 9000 * t; }, .5, yama(1.1, .16), 1), 0, .8], [pin('san', 76), .05, .6], [norm(UTU.ka()), 0, .5]); },
    gotisou: function () { return nin(.8, [norm(UTU.ki()), 0, .2], [pin('koto', 79), .02, .5], [pin('koto', 76), .12, .5], [pin('koto', 84), .22, .6]); },
    byo: function () { return nin(.2, [norm(UTU.ki()), 0, .8], [pin('moku', 84), 0, .6]); },
    kaiten: function () { var o = [1.9]; [[0, 'dodon', 1], [.24, 'ton', .6], [.36, 'ten', .7], [.48, 'dodon', .9], [.48, 'ki', .5]].forEach(function (e) { o.push([norm(UTU[e[1]]()), e[0], e[2]]); }); [60, 64, 67, 71, 72, 76].forEach(function (m, i) { o.push([pin('san', m), .48 + i * .035, .5], [pin('suzu', m + 12), .5 + i * .035, .2]); }); return norm(mix.apply(null, o)); },
    owari: function () { var o = [2.1]; [[0, 'kan', .5], [0, 'dodon', .9], [.5, 'kan', .4], [.5, 'ton', .6]].forEach(function (e) { o.push([norm(UTU[e[1]]()), e[0], e[2]]); }); [84, 79, 76, 72].forEach(function (m, i) { o.push([pin('suzu', m), .02 + i * .12, .6], [pin('koto', m - 12), .02 + i * .12, .5]); }); return norm(mix.apply(null, o)); },
    // いただきます！：六つの音を、みんなで、いちどに
    wa: function () { var o = [2.0]; IT.forEach(function (m, i) { var t = i * .085; o.push([pin('san', m), t, .6], [pin('koto', m + 12), t, .5], [pin('suzu', m + 12), t, .22]); }); [60, 67, 76, 79, 84].forEach(function (m, i) { o.push([pin('koto', m), .43 + i * .02, .5]); }); o.push([norm(UTU.dodon()), .43, 1], [norm(UTU.ki()), .43, .4], [norm(UTU.ten()), .2, .5], [norm(UTU.ten()), .31, .6]); return norm(mix.apply(null, o)); },
    // 結びの声。い・た・だ・き・ま・す
    itadaki: function () { var o = [2.6], K = [[300, 2300], [760, 1250], [740, 1200], [310, 2250], [780, 1200], [360, 1300]], T0 = [0, .17, .34, .51, .68, .92], v, j; for (v = 0; v < 9; v++) { var moto = [1, 1, .5, .5, 1, .5, 1, .5, 1][v], z = (v * 37 % 9 - 4) * .007; for (j = 0; j < 6; j++) o.push([koe1(hz(IT[j]) * moto * (1 + (v * 53 % 7 - 3) * .003), j === 5 ? .42 : j === 4 ? .24 : .17, K[j][0], K[j][1], 400 + v * 7 + j), .05 + T0[j] + z, moto < 1 ? .5 : .34]); } IT.forEach(function (m, j) { o.push([pin('koto', m), .05 + T0[j], .55], [pin('suzu', m + 12), .05 + T0[j], .2]); }); o.push([norm(UTU.dodon()), .97, .6], [za(.03, 97, 1500, .6, de(160)), .0, .4]); return norm(mix.apply(null, o)); },
    nigiwai: function () { var o = zawa(2.8, 9, 211); [[.3, 520], [.7, 690], [1.1, 610], [1.5, 760], [2.1, 560]].forEach(function (e) { o.push([wan(e[1], 1), e[0], .16]); }); return fade(norm(mix.apply(null, o)), .3, .9); },
    // かくれんぼの、おしまい：遠くまで、とどく声（指笛）
    yobu: function () { return nin(1.9, [fade(make(.3, function (t) { return Math.sin(PI2 * (1150 * t + 900 * t * t)) * yama(.6, .3)(t); }), .01, .04), 0, .7], [fade(make(.95, function (t) { return Math.sin(PI2 * (1568 * t + 5 * Math.sin(PI2 * 6 * t) / 6)) * yama(.5, .95)(t); }), .02, .2), .34, 1], [pin('suzu', 84), .34, .3], [pin('suzu', 91), .5, .25]); },
    okawari: function () { return nin(1.1, [pin('san', 72), 0, .7], [pin('san', 79), .1, .7], [pin('san', 84), .2, .9], [pin('suzu', 96), .2, .4], [norm(UTU.ten()), 0, .5], [norm(UTU.ton()), .2, .7]); },
    // おなかの音
    guu: function () { var p = 0; return nin(1.0, [k.low(fade(make(.9, function (t) { var f = 74 + 46 * Math.sin(Math.PI * t / .9) + 16 * Math.sin(PI2 * 7 * t); p += f / SR; return ((p % 1) * 2 - 1) * (.55 + .45 * Math.sin(PI2 * 13 * t)); }), .08, .25), 520), 0, 1]); },
    hosi: function () { return nin(1.3, [pin('suzu', 84), 0, .9], [pin('suzu', 96), .02, .35], [pin('koto', 72), 0, .5], [norm(UTU.ka()), 0, .3]); },
    make: function () { return nin(1.9, [pin('koto', 67), 0, .7], [pin('koto', 65), .22, .7], [pin('koto', 64), .44, .7], [pin('koto', 60), .72, .9], [pin('hiku', 36), .72, .6], [pin('moku', 72), .72, .4]); },
    // 六つの音の唄。席のみんなの、手びょうしつき
    kati: function () {
      var o = [4.0], B = 60 / 126, i; [[0, 64], [.5, 64], [1, 65], [1.5, 67], [2, 71], [3, 72], [4, 67], [4.5, 71], [5, 72]].forEach(function (e) { o.push([pin('san', e[1]), e[0] * B, .55], [pin('koto', e[1] + 12), e[0] * B, .35], [pin('suzu', e[1] + 12), e[0] * B, .14]); });
      [[0, 'dodon', .8], [1, 'ka', .4], [1.5, 'ten', .4], [2, 'ton', .7], [3, 'dodon', .9], [4, 'ten', .5], [4.5, 'ten', .6], [5, 'dodon', 1], [5, 'ki', .4]].forEach(function (e) { o.push([norm(UTU[e[1]]()), e[0] * B, e[2]]); }); [[0, 36], [2, 43], [3, 36], [5, 36]].forEach(function (e) { o.push([pin('hiku', e[1]), e[0] * B, .55]); });
      [60, 64, 67, 71, 76, 79].forEach(function (m, i) { o.push([pin('koto', m), 5 * B + i * .03, .4]); }); return norm(mix.apply(null, o));
    },
    tori0: function () { return Q.tori(0); }, tori1: function () { return Q.tori(1); }, tori2: function () { return Q.tori(2); }
  };

  function ta(p) { return Math.pow(2, p / 12); } function f1(n, v) { return function (p) { return [[n, ta(p), v, 0]]; }; }
  // 名 → 鳴らす物：[もと, 速さ, 大きさ, おくれ]。'@楽器' は、その高さの音
  var OTO = {
    // とどけた：つづけるほど、唄の音をのぼる。七つめで「いただきます！」
    todoku: function (p) { var i = p % 7, n = [60, 64, 65, 67, 71, 72, 76][i] + (p >= 7 ? 12 : 0); return [['@san', n, .36, .02], ['@koto', n + 12 > 96 ? n : n + 12, .26, .02], ['@suzu', n + 12 > 98 ? n : n + 12, .14, .05], ['oku', 1, .30, 0]]; }, toru: function (p) { return [['toru', ta([0, 0, 2, 2, 4, 4, 7][Math.min(6, Math.max(0, p | 0))]), .34, 0]]; },
    erabu: function (p) { return [['@moku', dan(1 + p % 5, 72), .34, 0]]; }, sasu: function (p) { return [['@moku', p ? 79 : 72, .30, 0]]; }, iu: function (p) { return [['@moku', dan(5 + p % 5, 60), .30, 0], ['@moku', dan(6 + p % 5, 60), .22, .07]]; }, moji: function (p) { return [['moji', ta(p) * (.95 + Math.random() * .10), .24, 0]]; }, kazu: function (p) { return [['@suzu', dan(5 + p % 10, 60), .2, 0]]; }, hosi: function (p) { return [['hosi', ta([0, 4, 7][Math.min(2, Math.round(p / 4))]), .40, 0]]; }, asi: function (p) { return [['asi', ta(p), .5, 0]]; }, to: function (p) { return [['to', .94 + (p % 5) * .04, .46, 0]]; }, gotisou: function (p) { return [['gotisou', ta([0, 0, 5, 7][p & 3] - 5), .40, 0]]; }
  };
  [['deki', .26], ['futa', .5], ['tigau', .46], ['iraira', .28], ['akirame', .46], ['sekigae', .36], ['koutai', .42], ['byo', .34], ['kaiten', .56], ['owari', .56], ['wa', .60], ['itadaki', .74], ['nigiwai', .40], ['yobu', .20], ['okawari', .46], ['guu', .40], ['make', .50], ['dame', .42], ['kati', .70], ['osu', .42], ['maku', .44]].forEach(function (e) { OTO[e[0]] = f1(e[0], e[1]); });

  T.newSound = function (kari) {
    var A = { jobs: [], ids: [], moto: {}, mute: false, ookisa: 2 }, c = null, buf = {}, moto = A.moto, sum, wa, kb, mb, hb, van = [0, .32, .62, 1], cur = null, want = null, wd = 0, last = {}, nu = null, ima = 0, fuku = 0, fu = 0;
    function need(id, f) { if (!(id in moto)) { moto[id] = null; A.ids.push(id); A.jobs.push(function () { if (!moto[id]) moto[id] = f(); }); } } function moji(n) { var q = INS[n], s = q.step; return function (m) { return Math.round(m / s) * s; }; }
    // 要る音だけを、読みこみのあとに少しずつ作る。はじめに題と遊びの音、つづいて曲
    'osu moji maku asi to deki toru oku futa tigau kaiten wa owari koutai'.split(' ').forEach(function (n) { need(n, FX[n]); }); function uta(n) { U[n].koe.forEach(function (e) { if (UTU[e[0]]) need(e[0], function () { return norm(UTU[e[0]](), .9); }); else { var g = moji(e[0]); e[5].forEach(function (x) { var m = g(x[1]); need('@' + e[0] + m, function () { return INS[e[0]].make(hz(m)); }); }); } }); }
    var i; for (i = 0; i < 11; i++) (function (m) { need('@moku' + m, function () { return INS.moku.make(hz(m)); }); })(moji('moku')(dan(i, 60))); [72, 79].forEach(function (x) { var m = moji('moku')(x); need('@moku' + m, function () { return INS.moku.make(hz(m)); }); }); need('nami1', function () { return Q.nami(10, 7); }); uta('daimei'); need('nami2', function () { return Q.nami(12, 83); });
    for (i = 0; i < 15; i++) OTO.todoku(i).concat(OTO.kazu(i)).forEach(function (e) { if (e[0][0] !== '@') return; var n = e[0].slice(1), m = moji(n)(e[1]); need('@' + n + m, function () { return INS[n].make(hz(m)); }); }); uta('hajime'); uta('mise1'); Object.keys(FX).forEach(function (n) { need(n, FX[n]); }); 'mise2 mise3 neru'.split(' ').forEach(uta);
    function B(id) { if (buf[id]) return buf[id]; var a = moto[id]; if (!a) return null; var b = c.createBuffer(1, a.length, SR); b.copyToChannel ? b.copyToChannel(a, 0) : b.getChannelData(0).set(a); moto[id] = true; return buf[id] = b; }
    function pan(v, to) { var p; if (c.createStereoPanner) { p = c.createStereoPanner(); p.pan.value = v; } else { p = c.createGain(); } p.connect(to); return p; }

    A.start = function () {
      if (!c) {
        var K = G.AudioContext || G.webkitAudioContext; if (!kari && !K) return; c = kari || new K({ latencyHint: 'interactive' }); A.c = c; sum = c.createGain(); sum.gain.value = A.mute ? 0 : van[A.ookisa]; var d = c.createDynamicsCompressor(); d.threshold.value = -13; d.knee.value = 12; d.ratio.value = 4.5; d.attack.value = .004; d.release.value = .18; wa = c.createGain(); wa.gain.value = .82; wa.connect(d); d.connect(sum); sum.connect(c.destination); kb = c.createGain(); kb.gain.value = .95; kb.connect(wa); mb = c.createGain(); mb.gain.value = .80; mb.connect(wa); hb = c.createGain(); hb.gain.value = 1;
        // ひびき：木の家の、みじかくて、あたたかい ひびき
        var n = Math.round(1.1 * c.sampleRate), ir = c.createBuffer(2, n, c.sampleRate), h, j; for (h = 0; h < 2; h++) { var x = ir.getChannelData(h), r = k.rnd(61 + h * 7), y = 0; for (j = 0; j < n; j++) { var t = j / c.sampleRate, e = t < .012 ? 0 : Math.exp(-t * 6.2) * (1 - .3 * Math.exp(-t * 60)); y += (r() - y) * (.62 - .34 * Math.min(1, t)); x[j] = y * e; } } var cv = c.createConvolver(); cv.buffer = ir; hb.connect(cv); var w = c.createGain(); w.gain.value = .9; cv.connect(w); w.connect(wa);
      }
      if (c.state !== 'running' && c.resume && !A.tomari && !kari) { var q = c.resume(); if (q && q.catch) q.catch(function () { }); } if (want !== null && !cur) { var s = want; want = null; A.kyoku(s, wd); }
    };
    A.pause = function (b) { A.tomari = b; if (!c || kari) return; try { var q = b ? c.suspend() : c.resume(); if (q && q.catch) q.catch(function () { }); } catch (_) { } };
    A.vol = function (n) { A.ookisa = n; if (c) sum.gain.setTargetAtTime(A.mute ? 0 : van[n], c.currentTime, .05); };
    function narasu(b, at, rate, v, w, dst, send) { var s = c.createBufferSource(), g = c.createGain(); s.buffer = b; s.playbackRate.value = rate; g.gain.value = v; s.connect(g); var o = w ? pan(w, dst) : dst; g.connect(o); if (send) { var q = c.createGain(); q.gain.value = send; g.connect(q); q.connect(hb); } s.start(at); return [s, g]; }
    A.oto = function (na, p, v, w, at) {
      if (!c || !OTO[na] || c.state !== 'running' && !kari) return; var t = c.currentTime + Math.max(0, at || 0) + .004, k2 = na + Math.round(t * 40); if (last[k2]) return; last[k2] = 1; if (++fu > 400) { last = {}; fu = 0; } OTO[na](p || 0).forEach(function (e) { var id = e[0], rate = e[1], b; if (id[0] === '@') { var n = id.slice(1), m = moji(n)(e[1]); id = id + m; rate = Math.pow(2, (e[1] - m) / 12); } b = B(id); if (b) narasu(b, t + e[3], rate, e[2] * (v === undefined ? 1 : v), Math.max(-.8, Math.min(.8, w || 0)), kb, na === 'moji' || na === 'osu' ? 0 : .16); });
      if (na === 'kati') { mb.gain.cancelScheduledValues(t); mb.gain.setTargetAtTime(.42, t, .05); mb.gain.setTargetAtTime(.80, t + 2.6, .4); }
    };

    // ---- 曲 ----
    function Kyoku(na, d) {
      var u = U[na], q = { na: na, u: u, out: c.createGain(), t0: c.currentTime + .10, i: 0, n: 0, dan: d }; q.out.gain.value = 0; q.out.gain.setTargetAtTime(1, c.currentTime, .12); q.out.connect(mb); q.ev = []; q.ko = u.koe.map(function (e, j) { var g = c.createGain(), s = c.createGain(); g.gain.value = e[2]; g.connect(pan(e[3], q.out)); s.gain.value = e[4]; g.connect(s); s.connect(hb); e[5].forEach(function (x) { q.ev.push([x[0], j, x]); }); return { g: g, min: e[1], max: e[6] === undefined ? 99 : e[6], ins: e[0], on: d >= e[1] && d <= (e[6] === undefined ? 99 : e[6]), at: 0 }; }); q.ev.sort(function (a, b) { return a[0] - b[0]; }); q.b = 60 / u.bpm; return q;
    }
    A.kyoku = function (na, d) {
      // 名が空なら、いまの曲のまま、段だけを変える（9 = 消えていく）。結びと題は、同じ唄のつづき
      if (na === '') { if (d === 9) { want = null; } else { if (cur) na = cur.na; else if (want) { wd = d; return; } else return; } } else if (na === 'musubi') { na = 'daimei'; d = 1; }
      if (!c || c.state !== 'running' && !kari) { want = na; wd = d; if (!c) return; } if (cur && cur.na === na) { cur.dan = d; var im = (c.currentTime - cur.t0) / cur.b; cur.ko.forEach(function (o) { var on = d >= o.min && d <= o.max; if (on !== o.on) { o.on = on; o.at = Math.ceil((im + .15) / 4) * 4; } }); return; }      // ふえる楽器は、つぎの小節の頭から
      if (cur) { var g = cur.out, t = c.currentTime; g.gain.cancelScheduledValues(t); g.gain.setTargetAtTime(0, t, na ? .28 : .14); setTimeout(function () { try { g.disconnect(); } catch (_) { } }, 2600); cur = null; } if (na && U[na]) cur = Kyoku(na, d); musi(na);
    };
    /** 場所の音。波の音。曲が変わっても、とぎれさせずに、大きさだけを動かす */
    function musi(na) { nu = wa2(nu, 'nami', .5); var u = na ? U[na] || {} : null; if (nu) nu.gain.setTargetAtTime(.085 * (u ? u.nami || 0 : ima * .7), c.currentTime, .9); if (u) ima = u.nami || 0; }
    function wa2(g, id, w) { if (g || !B(id + '1') || !B(id + '2')) return g; g = c.createGain(); g.gain.value = 0; g.connect(wa); [[id + '1', -w], [id + '2', w]].forEach(function (e) { var s = c.createBufferSource(); s.buffer = B(e[0]); s.loop = true; s.connect(pan(e[1], g)); s.start(); }); return g; }
    A.tick = function () {
      if (!c || c.state !== 'running' && !kari) return; if (want !== null && !cur) { var s = want; want = null; A.kyoku(s, wd); } if (!nu && cur) musi(cur.na); var now = c.currentTime, q = cur, saki = A.saki || .28; if (!q) return; var E = q.ev, L = q.u.haku;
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

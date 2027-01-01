// 音を鳴らす所。効果音のもと、曲の時計、夜の虫の声
//   var A = TODOKE.newSound(); 読みこみのあとに A.jobs を 1 つずつ。A.start()（押されてから）
//   A.oto(名, 高さ, 大きさ, 左右, 何秒あと)・A.kyoku(名, 楽器の数)・A.vol(0〜3)・A.tick()・A.pause(b)
(function (G) {
  'use strict';
  var T = G.TODOKE = G.TODOKE || {}, Q = T.GAKKI, INS = Q.INS, UTU = Q.UTU, SR = Q.SR, k = Q.kit, U = T.KYOKU.uta, PI2 = Math.PI * 2, mix = k.mix, kosu = k.kosu, don = k.don, kane = k.kane, norm = k.norm, make = k.make, fade = k.fade, hz = k.hz;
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
    // 一歩の足音と、石をふむ小さな音
    asi: function () { return nin(.09, [za(.05, 21, 1500, .6, de(75)), 0, 1], [don(.06, 190, 110, 60, 60), 0, .7]); },
    hane: function () { return nin(.3, [fade(make(.2, function (t) { return Math.sin(PI2 * (320 * t + 1100 * t * t)) * Math.exp(-t * 12); }), .003, .05), 0, 1], [pin('moku', 79), 0, .3]); },
    hodoku: function () { return nin(.2, [kara(1700, .07, .8), 0, .5], [puku(440, .1), 0, .8], [za(.1, 65, 4200, .6, yama(1, .1)), 0, .4]); },
    mekuru: function () { return nin(.24, [za(.16, 89, function (t) { return 2600 + 9000 * t; }, .5, yama(1.1, .16), 1), 0, 1], [za(.04, 91, 1800, .7, de(90)), .13, .8]); },
    // 戸口に、花を置く
    todoku: function () { return nin(1.1, [pin('koto', 72), 0, .8], [pin('suzu', 84), .03, .5], [pin('suzu', 91), .10, .34], [don(.1, 240, 140, 50, 34), 0, .5], [za(.14, 31, 5200, .6, yama(1.2, .14), 1), .02, .25]); },
    // 窓の灯りが、ふっと消える
    kesu: function () { return nin(.7, [za(.34, 33, function (t) { return 2600 - 5600 * t; }, .5, yama(1.1, .34)), 0, .8], [don(.16, 210, 110, 40, 26), .05, .5], [pin('koto', 60), .08, .3]); },
    // 灯ろうの門があく
    aku: function () { return nin(1.5, [norm(UTU.ki()), 0, .5], [pin('koto', 64), .04, .6], [pin('koto', 67), .12, .6], [pin('koto', 71), .20, .6], [pin('koto', 76), .28, .7], [pin('suzu', 88), .30, .3], [norm(UTU.ton()), .04, .6]); },
    suna: function () { return nin(1.1, [pin('suzu', 91), 0, .8], [pin('suzu', 95), .06, .6], [pin('suzu', 100), .12, .5]); },
    hosi: function () { return nin(1.3, [pin('suzu', 84), 0, .9], [pin('suzu', 96), .02, .35], [pin('koto', 72), 0, .5], [norm(UTU.ka()), 0, .3]); },
    // 根の抜け道：低く吸いこまれて、むこうで、ひらく
    kuguru: function () { return nin(1.2, [fade(make(.34, function (t) { return Math.sin(PI2 * (380 * t - 380 * t * t)) * Math.pow(Math.sin(Math.PI * t / .34), .8); }), .01, .04), 0, .7], [za(.5, 47, function (t) { return 500 + 2600 * t; }, .5, yama(1.3, .5)), 0, .5], [pin('suzu', 79), .22, .45], [pin('suzu', 83), .29, .45], [pin('suzu', 88), .36, .4]); },
    sio: function () { return nin(1.9, [za(1.7, 71, function (t) { return 420 + 1500 * Math.sin(Math.PI * Math.min(1, t / 1.3)); }, .55, yama(1.3, 1.65)), 0, 1], [za(1.5, 73, 3600, .6, yama(2, 1.4), 1), .15, .24], [puku(300), .5, .3], [puku(420), .66, .26], [puku(360), .85, .2]); },
    nami: function () { return nin(3.2, [za(3.0, 93, function (t) { return 420 + 900 * Math.sin(Math.PI * Math.min(1, t / 2.2)); }, .55, yama(1.4, 3.0)), 0, 1], [za(2.4, 95, 3800, .6, yama(2, 2.4), 1), .5, .16]); },
    kaze: function () { return nin(2.6, [za(2.4, 103, function (t) { return 900 + 1300 * Math.sin(Math.PI * t / 2.4); }, .45, yama(1.5, 2.4), 2), 0, 1], [za(1.8, 105, 5600, .6, yama(2, 1.8), 1), .4, .3]); },
    // 機兵：見つけた時の声、足の音、近づくうなり
    mitu: function () { return nin(.6, [kane(1, .5, [[988, 1, 9], [1047, .9, 9], [2093, .3, 16]]), 0, .8], [kane(1, .4, [[1319, 1, 10], [1397, .9, 10]]), .12, .8], [norm(UTU.kan()), 0, .5], [don(.2, 180, 80, 36, 20), 0, .7]); },
    ki: function () { return nin(.3, [don(.16, 140, 70, 50, 28), 0, 1], [kane(1, .2, [[420, 1, 30], [910, .5, 44], [1730, .3, 60]]), .01, .5], [za(.05, 79, 2200, .7, de(90)), 0, .3]); },
    kiari: function () { var p = 0, q = 0; return nin(2.2, [k.low(fade(make(2.0, function (t) { var f = 58 + 26 * Math.min(1, t) + 3 * Math.sin(PI2 * 9 * t); p += f / SR; q += f * 1.5 / SR; return ((p % 1) * 2 - 1) + .6 * ((q % 1) * 2 - 1); }), .5, .8), 700), 0, .8], [kane(1, .9, [[988, 1, 5], [1047, .9, 5]]), .5, .35], [kane(1, .9, [[988, 1, 5], [1047, .9, 5]]), 1.1, .35]); },
    mojiK: function () { return nin(.05, [kane(1, .05, [[740, 1, 70], [784, .8, 70], [1568, .4, 120]]), 0, 1]); },
    tataku: function () { return nin(.8, [don(.14, 210, 120, 50, 34), 0, 1], [norm(UTU.ki()), 0, .4], [don(.14, 210, 120, 50, 34), .24, .9], [norm(UTU.ki()), .24, .35], [don(.14, 205, 118, 50, 34), .48, 1], [norm(UTU.ki()), .48, .4]); },
    dame: function () { return nin(.26, [kane(1, .1, [[196, 1, 34], [410, .5, 50]]), 0, 1], [kane(1, .12, [[174, 1, 30], [366, .5, 46]]), .09, 1]); },
    owaru: function () { return nin(1.2, [pin('koto', 65), 0, .6], [pin('koto', 64), .18, .6], [pin('moku', 76), 0, .4]); },
    tuita: function () { return nin(1.5, [norm(UTU.dodon()), 0, .7], [pin('san', 72), 0, .6], [pin('san', 84), 0, .5], [pin('koto', 76), .05, .5], [pin('koto', 79), .10, .5], [pin('koto', 84), .15, .5], [pin('suzu', 96), .15, .3], [norm(UTU.ten()), 0, .5]); },
    // 花の唄の、はじめのひとふし
    kati: function () {
      var o = [4.2], B = 60 / 132; [[0, 72], [1, 76], [1.5, 77], [2, 77], [3, 79], [4, 77], [4.5, 76], [5, 72]].forEach(function (e) { o.push([pin('san', e[1]), e[0] * B, .55], [pin('koto', e[1] - 12), e[0] * B, .35], [pin('suzu', e[1] + 12), e[0] * B, .14]); });
      [[0, 'dodon', .8], [1, 'ka', .4], [2, 'ton', .6], [2.5, 'ten', .4], [3, 'ten', .6], [4, 'ton', .7], [4.5, 'ten', .6], [5, 'dodon', 1]].forEach(function (e) { o.push([norm(UTU[e[1]]()), e[0] * B, e[2]]); }); [[0, 36], [2, 41], [4, 43], [5, 36]].forEach(function (e) { o.push([pin('hiku', e[1]), e[0] * B, .55]); });
      [60, 64, 67, 71, 76, 79].forEach(function (m, i) { o.push([pin('koto', m), 5 * B + i * .03, .4]); }); [84, 88, 91, 95].forEach(function (m, i) { o.push([pin('suzu', m), 5.2 * B + i * .09, .26]); }); return norm(mix.apply(null, o));
    },
    osu: function () { return nin(.3, [norm(UTU.ten()), 0, .7], [pin('moku', 84), .012, .6], [za(.03, 37, 3600, .7, de(180)), 0, .25]); },
    moji: function () { return nin(.035, [kane(1, .035, [[1047, 1, 130], [2093, .3, 200]]), 0, 1], [za(.01, 39, 3800, .8, de(500)), 0, .3]); },
    // 花びらの幕：ざっと舞って、琴がひとなで
    maku: function () { var o = [1.5]; [60, 64, 65, 67, 71, 72, 76, 77, 79, 83].forEach(function (m, i) { o.push([pin('koto', m), .05 + i * .035, .22 + .015 * i]); }); o.push([za(.5, 41, function (t) { return 1800 + 5200 * t; }, .5, yama(1.3, .5), 1), 0, .5], [za(.6, 43, function (t) { return 4600 - 4200 * t; }, .5, yama(1.2, .6), 1), .5, .4]); return norm(mix.apply(null, o)); },
    tori0: function () { return Q.tori(0); }, tori1: function () { return Q.tori(1); }, tori2: function () { return Q.tori(2); }
  };

  function ta(p) { return Math.pow(2, p / 12); } function f1(n, v) { return function (p) { return [[n, ta(p), v, 0]]; }; }
  // 名 → 鳴らす物：[もと, 速さ, 大きさ, おくれ]。'@楽器' は、その高さの音
  var OTO = {
    // 一歩：三線がひと音、唄のつづきを鳴らす
    aruku: function (p) { return [['@san', dan(p, 60), .40, 0], ['@koto', dan(p, 60), .16, .01], ['asi', .95 + Math.random() * .1, .16, 0]]; }, modosu: function () { return [['hodoku', 1, .34, 0]]; }, tiriri: function (p) { return [['@suzu', dan(p, 84) > 98 ? dan(p, 72) : dan(p, 84), .26, 0]]; }, te: function (p) { return [['@suzu', p < 0 ? 79 : 88, .30, 0], ['@suzu', p < 0 ? 76 : 91, .28, .1]]; },
    todoku: function (p) { return [['todoku', ta([0, 0, 4, 5, 7, 11, 12, 12, 12][Math.min(8, p | 0)]), .46, 0]]; }, erabu: function (p) { return [['@moku', dan(1 + p % 5, 72), .34, 0]]; }, moji: function (p) { return [['moji', ta(p) * (.95 + Math.random() * .10), .24, 0]]; }, hosi: function (p) { return [['hosi', ta([0, 4, 7, 7][Math.min(3, Math.round(p))]), .38, 0]]; }, kakeru: function () { return [['asi', 1.25, .5, 0]]; }, asi: function (p) { return [['asi', ta(p), .5, 0]]; }, hiku: function () { return [['sio', 1.2, .30, 0]]; }, mitiru: function () { return [['sio', .9, .44, 0]]; }, tobu: function () { return [['hane', 1, .36, 0]]; }, nao: function () { return [['mekuru', 1, .44, 0]]; }
  };
  [['kesu', .44], ['aku', .5], ['suna', .36], ['kuguru', .46], ['nami', .34], ['kaze', .34], ['mitu', .44], ['ki', .42], ['kiari', .40], ['mojiK', .22], ['tataku', .6], ['dame', .42], ['owaru', .40], ['tuita', .56], ['kati', .72], ['osu', .42], ['maku', .40]].forEach(function (e) { OTO[e[0]] = f1(e[0], e[1]); });

  T.newSound = function (kari) {
    var A = { jobs: [], ids: [], moto: {}, mute: false, ookisa: 2 }, c = null, buf = {}, moto = A.moto, sum, wa, kb, mb, hb, van = [0, .32, .62, 1], cur = null, want = null, wd = 0, last = {}, mu = null, nu = null, ima = 0, fuku = 0, fu = 0;
    function need(id, f) { if (!(id in moto)) { moto[id] = null; A.ids.push(id); A.jobs.push(function () { if (!moto[id]) moto[id] = f(); }); } } function moji(n) { var q = INS[n], s = q.step; return function (m) { return Math.round(m / s) * s; }; }
    // 要る音だけを、読みこみのあとに少しずつ作る。はじめに題と遊びの音、つづいて曲
    'osu moji maku asi todoku aku hane hodoku mekuru kesu suna dame'.split(' ').forEach(function (n) { need(n, FX[n]); }); function uta(n) { U[n].koe.forEach(function (e) { if (UTU[e[0]]) need(e[0], function () { return norm(UTU[e[0]](), .9); }); else { var g = moji(e[0]); e[5].forEach(function (x) { var m = g(x[1]); need('@' + e[0] + m, function () { return INS[e[0]].make(hz(m)); }); }); } }); }
    var i; for (i = 0; i < 6; i++) (function (m) { need('@moku' + m, function () { return INS.moku.make(hz(m)); }); })(moji('moku')(dan(1 + i % 5, 72))); need('nami1', function () { return Q.nami(10, 7); }); uta('daimei'); need('nami2', function () { return Q.nami(12, 83); });
    for (i = 0; i < 15; i++) [['san', dan(i, 60)], ['koto', dan(i, 60)], ['suzu', dan(i, 84) > 98 ? dan(i, 72) : dan(i, 84)], ['koto', Math.min(96, dan(i, 72))]].forEach(function (e) { var m = moji(e[0])(e[1]); need('@' + e[0] + m, function () { return INS[e[0]].make(hz(m)); }); }); need('musi1', function () { return Q.musi(9, 5); }); need('musi2', function () { return Q.musi(11, 77); }); uta('misaki'); uta('mati1'); uta('tori'); Object.keys(FX).forEach(function (n) { need(n, FX[n]); }); 'mati2 mati3 fune saigo asa musubi'.split(' ').forEach(uta);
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
      if (na === 'kati') { mb.gain.cancelScheduledValues(t); mb.gain.setTargetAtTime(.42, t, .05); mb.gain.setTargetAtTime(.80, t + 2.6, .4); }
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

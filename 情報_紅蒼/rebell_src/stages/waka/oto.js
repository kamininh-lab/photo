// 音を鳴らす所。効果音のもと、曲の時計、波と鳥の声
//   var A = WAKA.newSound(); 読みこみのあとに A.jobs を 1 つずつ。A.start()（押されてから）
//   A.oto(名, 高さ, 大きさ, 左右, 何秒あと)・A.kyoku(名, 楽器の数)・A.vol(0〜3)・A.tick()・A.pause(b)
(function (G) {
  'use strict';
  var T = G.WAKA = G.WAKA || {}, Q = T.GAKKI, INS = Q.INS, UTU = Q.UTU, SR = Q.SR, k = Q.kit, U = T.KYOKU.uta, PI2 = Math.PI * 2, mix = k.mix, kosu = k.kosu, don = k.don, kane = k.kane, norm = k.norm, make = k.make, fade = k.fade, hz = k.hz;
  function de(d) { return function (t) { return Math.exp(-d * t); }; } function kf(f) { return function () { return f; }; } function yama(p, s) { return function (t) { return Math.pow(Math.sin(Math.PI * Math.min(1, t / s)), p); }; }
  // 音の並び（曲と同じ五つの音。C E F G B）。i 番目の高さ
  var GO = [0, 4, 5, 7, 11]; function dan(i, moto) { i = Math.max(0, i | 0); return moto + GO[i % 5] + 12 * (i / 5 | 0); }
  function nin() { return norm(mix.apply(null, arguments)); } function pin(n, m) { return INS[n].make(hz(m)); } function za(sec, sd, f, q, e, md) { return norm(kosu(sec, sd, typeof f === 'number' ? kf(f) : f, q, e, md)); }
  function puku(f, sec) { sec = sec || .13; return fade(make(sec, function (t) { return Math.sin(PI2 * (f * t + f * 5.5 * t * t)) * Math.exp(-t * 2.6 / sec); }), .004, .03); }
  /** 刀・風の、ひと振り。f0 → f1、sec 秒 */
  function furi(f0, f1, sec, sd, p) { return za(sec, sd, function (t) { return f0 + (f1 - f0) * t / sec; }, .45, yama(p || 1.2, sec), 1); }
  function naraberu(sec, n, L, d, v) { var o = [sec]; L.forEach(function (m, i) { o.push([pin(n, m), .01 + i * d, v || .6]); }); return norm(mix.apply(null, o)); }

  // ================= 効果音のもと =================
  var FX = {
    osu: function () { return nin(.3, [norm(UTU.ten()), 0, .6], [pin('koto', 74), .012, .6], [za(.03, 37, 3600, .7, de(180)), 0, .2]); },
    moji: function () { return nin(.035, [kane(1, .035, [[1047, 1, 130], [2093, .3, 200]]), 0, 1], [za(.01, 39, 3800, .8, de(500)), 0, .3]); },
    maku: function () { return nin(1.1, [furi(900, 2600, .5, 41), 0, 1], [furi(2200, 700, .5, 43), .5, .7], [norm(UTU.ki()), .02, .3], [norm(UTU.ton()), .44, .3]); },
    dame: function () { return nin(.26, [kane(1, .1, [[196, 1, 34], [410, .5, 50]]), 0, 1], [kane(1, .12, [[174, 1, 30], [366, .5, 46]]), .09, 1]); },
    maku2: function () { var o = [2.4]; [[0, 'dodon', 1], [0, 'kan', .35], [.55, 'dodon', .6], [.9, 'dodon', .5], [1.15, 'dodon', .45], [1.32, 'dodon', .4], [1.45, 'dodon', .4]].forEach(function (e) { o.push([norm(UTU[e[1]]()), e[0], e[2]]); }); [62, 69, 74].forEach(function (m, i) { o.push([pin('koto', m), .02 + i * .04, .5]); }); return norm(mix.apply(null, o)); },
    // 札：和紙が、すべって、ならぶ
    fuda: function () { var o = [.6], i; for (i = 0; i < 3; i++) o.push([furi(2600, 5200, .09, 61 + i), i * .09, .7], [norm(UTU.ka()), .07 + i * .09, .35]); o.push([pin('koto', 81), .28, .3]); return norm(mix.apply(null, o)); },
    toru: function () { return nin(1.1, [furi(1400, 5200, .16, 69), 0, .5], [pin('koto', 62), .05, .7], [pin('koto', 69), .09, .6], [pin('suzu', 86), .12, .35], [norm(UTU.ten()), .05, .5]); },
    lv: function () { return naraberu(1.4, 'koto', [74, 75, 79, 81, 86], .045, .6); },
    // 歌が結ばれる：大きな太鼓と、琴のかきあげ、のびる鈴
    musubi: function () { var o = [3.6]; [[0, 'dodon', 1], [0, 'ki', .5], [1.5, 'dodon', .9], [1.5, 'kan', .45]].forEach(function (e) { o.push([norm(UTU[e[1]]()), e[0], e[2]]); }); [50, 57, 62, 63, 67, 69, 74, 75, 79, 81, 86].forEach(function (m, i) { o.push([pin('koto', m), .25 + i * .11, .28 + .03 * i]); }); [62, 69, 74, 81].forEach(function (m, i) { o.push([pin('koto', m), 1.5 + i * .02, .5]); }); o.push([pin('suzu', 93), 1.5, .4], [pin('suzu', 86), 1.56, .4], [furi(700, 5000, 1.3, 77, 2), .2, .35]); return norm(mix.apply(null, o)); },
    honka: function () { var o = [2.8]; [[0, 'dodon', 1], [.12, 'kan', .5], [.5, 'dodon', .7]].forEach(function (e) { o.push([norm(UTU[e[1]]()), e[0], e[2]]); }); [62, 69, 74, 75, 81, 86].forEach(function (m, i) { o.push([pin('koto', m), .02 + i * .03, .5], [pin('sami', m), .5 + i * .03, .35]); }); o.push([pin('suzu', 98), .5, .35]); return norm(mix.apply(null, o)); },
    okugi: function () { return nin(1.5, [norm(UTU.dodon()), 0, .9], [furi(500, 4200, .9, 83, 1.4), 0, .7], [pin('koto', 50), 0, .7], [pin('koto', 81), .1, .4], [pin('koto', 86), .16, .4]); },
    nuku: function () { return nin(1.1, [furi(2400, 7600, .24, 91), 0, .7], [kane(1, 1.0, [[2310, 1, 5], [3475, .6, 7], [5230, .35, 10]]), .16, .5]); },
    ken: function () { return nin(.24, [furi(1500, 5200, .17, 93), 0, 1], [kane(1, .2, [[2960, 1, 26], [4410, .5, 34]]), .05, .22]); },
    hit: function () { return nin(.12, [don(.1, 420, 130, 60, 40), 0, .9], [za(.05, 95, 1900, .7, de(90)), 0, .7]); },
    // 影がほどける：墨が散って、字が一つ、こぼれる
    taosu: function () { return nin(.34, [za(.2, 97, function (t) { return 1500 - 4200 * t; }, .6, de(18)), 0, .8], [puku(520, .1), .03, .6], [don(.12, 260, 110, 40, 30), 0, .7]); },
    hirou: function () { return nin(.5, [pin('koto', 86), 0, .8], [kane(1, .1, [[2349, 1, 40]]), 0, .3]); },
    dango: function () { return nin(.6, [puku(420), 0, .9], [puku(560), .1, .9], [puku(720), .2, 1], [pin('suzu', 86), .22, .4]); },
    suzu: function () { return nin(1.5, [pin('suzu', 91), 0, .8], [pin('suzu', 98), .07, .6], [pin('suzu', 91), .16, .5], [pin('suzu', 98), .23, .4]); },
    fukuro: function () { return nin(1.7, [naraberu(1.5, 'koto', [62, 67, 69, 74, 75, 79, 81, 86], .05, .5), 0, 1], [pin('suzu', 93), .4, .5], [norm(UTU.ten()), 0, .6]); },
    kawasu: function () { return nin(.3, [furi(900, 3600, .24, 99), 0, 1], [norm(UTU.hagu()), .01, .25]); },
    itai: function () { return nin(.5, [don(.3, 210, 60, 26, 12), 0, 1], [za(.12, 103, 900, .8, de(36)), 0, .8], [pin('sami', 51), .01, .5], [pin('sami', 50), .01, .5]); },
    ryu: function () { var p = 0; return nin(2.6, [k.low(fade(make(2.4, function (t) { var f = 62 + 70 * Math.sin(Math.PI * Math.min(1, t / 2.3)) + 9 * Math.sin(PI2 * 11 * t); p += f / SR; return ((p % 1) * 2 - 1) * (.6 + .4 * Math.sin(PI2 * 23 * t)); }), .1, .9), 1150), 0, .9], [furi(300, 2600, 2.2, 107, 1), 0, .7], [norm(UTU.dodon()), 0, .8], [pin('koto', 38), 0, .5]); },
    don: function () { return nin(1.0, [norm(UTU.dodon()), 0, 1], [za(.4, 109, 420, .6, de(9)), 0, .6], [don(.5, 95, 38, 14, 7), 0, .9]); },
    hane: function () { return nin(.3, [kane(1, .25, [[2093, 1, 24], [3140, .5, 32]]), 0, .7], [za(.1, 111, 3800, .6, de(50)), 0, .6]); },
    sizuku: function () { return nin(.4, [puku(760, .12), 0, 1], [puku(1040, .1), .06, .6]); },
    kirara: function () { return nin(.9, [pin('suzu', 98), 0, .6], [furi(6200, 2600, .3, 113), 0, .5]); },
    todome: function () { return nin(1.6, [pin('suzu', 81), 0, .7], [pin('suzu', 86), .05, .7], [pin('suzu', 87), .1, .5], [furi(3800, 1100, .7, 117), 0, .5]); },
    kamae: function () { return nin(.5, [pin('sami', 63), 0, .8], [pin('sami', 62), .08, .9], [norm(UTU.ka()), 0, .4]); },
    haku: function () { return nin(.9, [za(.8, 121, function (t) { return 380 + 900 * t; }, .5, yama(.8, .8)), 0, 1], [don(.4, 120, 70, 12, 8), 0, .6]); },
    dan: function () { return nin(.16, [puku(300, .12), 0, 1]); },
    retu: function () { var o = [1.3], i; for (i = 0; i < 5; i++) o.push([norm(UTU.ka()), i * .13, .5 + .08 * i], [norm(UTU.ton()), i * .13, .5]); o.push([pin('koto', 50), .65, .7]); return norm(mix.apply(null, o)); },
    nusi: function () { return nin(3.0, [norm(UTU.dodon()), 0, 1], [norm(UTU.dodon()), .42, .8], [norm(UTU.kan()), 0, .5], [pin('nobe', 38), 0, .7], [pin('nobe', 39), 0, .6], [pin('nobe', 45), .1, .4], [za(1.6, 127, 260, .5, yama(1, 1.6)), 0, .6]); },
    nusitaosu: function () { var o = [3.4]; o.push([norm(UTU.dodon()), 0, 1], [norm(UTU.kan()), 0, .5], [za(1.2, 131, function (t) { return 2600 - 1800 * t; }, .5, de(3.2)), 0, .8]); [86, 81, 79, 75, 74, 69, 67, 63, 62].forEach(function (m, i) { o.push([pin('koto', m), .3 + i * .07, .4], [pin('suzu', m + 12 > 98 ? m : m + 12), .32 + i * .07, .2]); }); return norm(mix.apply(null, o)); },
    make: function () { return nin(3.0, [pin('koto', 62), 0, .8], [pin('koto', 63), .3, .7], [pin('koto', 57), .75, .8], [pin('koto', 50), 1.3, 1], [norm(UTU.dodon()), 1.3, .5]); },
    hosi: function () { return nin(1.3, [pin('suzu', 86), 0, .9], [pin('suzu', 93), .05, .5], [pin('koto', 74), 0, .5]); },
    // 会話の場面の音
    zawa: function () { return nin(2.4, [za(2.3, 137, function (t) { return 500 + 500 * Math.sin(t * 2.2); }, .5, yama(.9, 2.3)), 0, 1], [pin('nobe', 39), .2, .4]); }, masu: function () { return nin(2.8, [pin('nobe', 74), 0, .6], [pin('nobe', 81), .1, .5], [pin('suzu', 98), .1, .4]); }, kage: function () { return nin(3.0, [pin('nobe', 38), 0, .8], [pin('nobe', 39), .2, .8], [norm(UTU.dodon()), .1, .6], [furi(300, 1200, 2, 139), 0, .4]); },
    kieru: function () { var o = [2.6]; [93, 91, 87, 86, 81].forEach(function (m, i) { o.push([pin('suzu', m), i * .16, .5]); }); o.push([furi(4200, 900, 1.5, 141), 0, .4]); return norm(mix.apply(null, o)); }, kie: function () { return nin(4.5, [pin('nobe', 86), 0, .5], [pin('nobe', 81), 0, .5], [pin('suzu', 74), .0, .7], [pin('suzu', 69), 1.3, .5], [pin('koto', 50), 2.6, .5]); }, hirogaru: function () { return nin(2.8, [pin('suzu', 86), 0, .5], [pin('suzu', 90), .18, .5], [pin('suzu', 93), .36, .5], [pin('suzu', 98), .54, .4]); }, yomu: function () { return nin(1.2, [pin('koto', 50), 0, .7], [pin('suzu', 86), .03, .2]); }
  };

  function ta(p) { return Math.pow(2, p / 12); } function f1(n, v) { return function (p) { return [[n, ta(p), v, 0]]; }; } var MI = [62, 63, 67, 69, 70]; function mi(i, moto) { i = Math.max(0, i | 0); return MI[i % 5] + 12 * (i / 5 | 0) + (moto || 0); }
  // 名 → 鳴らす物：[もと, 速さ, 大きさ, おくれ]。'@楽器' は、その高さの音
  var OTO = {
    // 句をえらぶたびに、歌の節が、一句ずつ 先へすすむ
    toru: function (p) { var F = [[74, 75, 74, 70, 69], [67, 69, 70, 74, 75], [69, 70, 74, 79, 75], [74, 75, 79, 81, 79], [81, 82, 86]][Math.max(0, Math.min(4, (p | 0) - 1))]; return [['toru', 1, .30, 0]].concat(F.map(function (m, i) { return ['@koto', m, .30, .05 + i * .085]; })); },
    erabu: function (p) { return [['@koto', mi(5 + p % 4), .22, 0]]; }, moji: function (p) { return [['moji', ta(p) * (.95 + Math.random() * .10), .22, 0]]; }, hirou: function (p) { return [['@koto', mi(5 + p), .15, 0], ['@suzu', mi(5 + p), .05, 0]]; }, hosi: f1('hosi', .4), ku: function (p) { return [['@nobe', [57, 58, 62, 63, 50][p % 5], .16, 0], ['nuku', .7, .12, 0]]; },
    // 歌の声：八首、それぞれの楽器で、ごく短く
    u_sakura: function () { return [['ken', 1.3, .2, 0], ['@koto', 86, .2, 0]]; }, u_tatuta: function () { return [['kawasu', .72, .17, 0], ['@koto', 62, .2, 0]]; }, u_tuki: function () { return [['kirara', 1.1, .12, 0], ['ken', .9, .16, 0]]; }, u_yuki: function () { return [['@suzu', 93, .1, 0], ['@suzu', 86, .1, .06]]; }, u_sika: function () { return [['@fue', 81, .13, 0], ['@fue', 86, .10, .1]]; }, u_taki: function () { return [['sizuku', .9, .2, 0]]; }, u_kaze: function () { return [['kawasu', .5, .19, 0]]; }, u_tama: function () { return [['@sami', 74, .2, 0], ['@sami', 81, .16, .04]]; }
  };
  [['osu', .42], ['maku', .44], ['dame', .4], ['maku2', .6], ['fuda', .4], ['lv', .34], ['musubi', .68], ['honka', .6], ['okugi', .42], ['nuku', .36], ['ken', .30], ['hit', .26], ['taosu', .30], ['dango', .4], ['suzu', .34], ['fukuro', .5], ['kawasu', .36], ['itai', .6], ['ryu', .72], ['don', .5], ['hane', .22], ['sizuku', .26], ['kirara', .24], ['todome', .36], ['kamae', .4], ['haku', .4], ['dan', .3], ['retu', .46], ['nusi', .62], ['nusitaosu', .7], ['make', .55], ['zawa', .44], ['masu', .4], ['kage', .55], ['kieru', .36], ['kie', .46], ['hirogaru', .32], ['yomu', .26]].forEach(function (e) { OTO[e[0]] = f1(e[0], e[1]); });

  T.newSound = function (kari) {
    var A = { jobs: [], ids: [], moto: {}, mute: false, ookisa: 2 }, c = null, buf = {}, moto = A.moto, sum, wa, kb, mb, hb, van = [0, .32, .62, 1], cur = null, want = null, wd = 0, last = {}, nu = null, ima = 0, fuku = 0, fu = 0;
    function need(id, f) { if (!(id in moto)) { moto[id] = null; A.ids.push(id); A.jobs.push(function () { if (!moto[id]) moto[id] = f(); }); } } function moji(n) { var q = INS[n], s = q.step; return function (m) { return Math.round(m / s) * s; }; }
    // 要る音だけを、読みこみのあとに少しずつ作る。はじめに題と遊びの音、つづいて曲
    'osu moji maku fuda toru maku2 ken hit taosu'.split(' ').forEach(function (n) { need(n, FX[n]); }); function uta(n) { U[n].koe.forEach(function (e) { if (UTU[e[0]]) need(e[0], function () { return norm(UTU[e[0]](), .9); }); else { var g = moji(e[0]); e[5].forEach(function (x) { var m = g(x[1]); need('@' + e[0] + m, function () { return INS[e[0]].make(hz(m)); }); }); } }); }
    var i; function oto1(na, p) { OTO[na](p).forEach(function (e) { if (e[0][0] !== '@') return; var n = e[0].slice(1), m = moji(n)(e[1]); need('@' + n + m, function () { return INS[n].make(hz(m)); }); }); } for (i = 0; i < 4; i++) oto1('erabu', i); need('nami1', function () { return Q.nami(10, 7); }); uta('daimei'); need('nami2', function () { return Q.nami(12, 83); });
    for (i = 0; i < 15; i++) oto1('hirou', i); for (i = 1; i < 6; i++) { oto1('toru', i); oto1('ku', i); } Object.keys(OTO).forEach(function (n) { if (n.indexOf('u_') === 0) oto1(n, 0); }); uta('hanasi'); uta('maku0'); Object.keys(FX).forEach(function (n) { need(n, FX[n]); }); 'nusi kati maku1 kage maku2 musubi yomu'.split(' ').forEach(uta);
    function B(id) { if (buf[id]) return buf[id]; var a = moto[id]; if (!a) return null; var b = c.createBuffer(1, a.length, SR); b.copyToChannel ? b.copyToChannel(a, 0) : b.getChannelData(0).set(a); moto[id] = true; return buf[id] = b; }
    function pan(v, to) { var p; if (c.createStereoPanner) { p = c.createStereoPanner(); p.pan.value = v; } else { p = c.createGain(); } p.connect(to); return p; }

    A.start = function () {
      if (!c) {
        var K = G.AudioContext || G.webkitAudioContext; if (!kari && !K) return; c = kari || new K({ latencyHint: 'interactive' }); A.c = c; sum = c.createGain(); sum.gain.value = A.mute ? 0 : van[A.ookisa]; var d = c.createDynamicsCompressor(); d.threshold.value = -13; d.knee.value = 12; d.ratio.value = 4.5; d.attack.value = .004; d.release.value = .18; wa = c.createGain(); wa.gain.value = .82; wa.connect(d); d.connect(sum); sum.connect(c.destination); kb = c.createGain(); kb.gain.value = .95; kb.connect(wa); mb = c.createGain(); mb.gain.value = .80; mb.connect(wa); hb = c.createGain(); hb.gain.value = 1;
        // ひびき：夜の海べの、うすく長い ひびき
        var n = Math.round(1.9 * c.sampleRate), ir = c.createBuffer(2, n, c.sampleRate), h, j; for (h = 0; h < 2; h++) { var x = ir.getChannelData(h), r = k.rnd(61 + h * 7), y = 0; for (j = 0; j < n; j++) { var t = j / c.sampleRate, e = t < .012 ? 0 : Math.exp(-t * 3.6) * (1 - .3 * Math.exp(-t * 60)); y += (r() - y) * (.62 - .34 * Math.min(1, t)); x[j] = y * e; } } var cv = c.createConvolver(); cv.buffer = ir; hb.connect(cv); var w = c.createGain(); w.gain.value = .9; cv.connect(w); w.connect(wa);
      }
      if (c.state !== 'running' && c.resume && !A.tomari && !kari) { var q = c.resume(); if (q && q.catch) q.catch(function () { }); } if (want !== null && !cur) { var s = want; want = null; A.kyoku(s, wd); }
    };
    A.pause = function (b) { A.tomari = b; if (!c || kari) return; try { var q = b ? c.suspend() : c.resume(); if (q && q.catch) q.catch(function () { }); } catch (_) { } };
    A.vol = function (n) { A.ookisa = n; if (c) sum.gain.setTargetAtTime(A.mute ? 0 : van[n], c.currentTime, .05); };
    function narasu(b, at, rate, v, w, dst, send) { var s = c.createBufferSource(), g = c.createGain(); s.buffer = b; s.playbackRate.value = rate; g.gain.value = v; s.connect(g); var o = w ? pan(w, dst) : dst; g.connect(o); if (send) { var q = c.createGain(); q.gain.value = send; g.connect(q); q.connect(hb); } s.start(at); return [s, g]; }
    A.oto = function (na, p, v, w, at) {
      if (!c || !OTO[na] || c.state !== 'running' && !kari) return; var t = c.currentTime + Math.max(0, at || 0) + .004, k2 = na + Math.round(t * 40); if (last[k2]) return; last[k2] = 1; if (++fu > 400) { last = {}; fu = 0; } OTO[na](p || 0).forEach(function (e) { var id = e[0], rate = e[1], b; if (id[0] === '@') { var n = id.slice(1), m = moji(n)(e[1]); id = id + m; rate = Math.pow(2, (e[1] - m) / 12); } b = B(id); if (b) narasu(b, t + e[3], rate, e[2] * (v === undefined ? 1 : v), Math.max(-.8, Math.min(.8, w || 0)), kb, na === 'moji' || na === 'osu' ? 0 : .16); });
      if (na === 'musubi' || na === 'ryu' || na === 'nusitaosu') { mb.gain.cancelScheduledValues(t); mb.gain.setTargetAtTime(.38, t, .05); mb.gain.setTargetAtTime(.80, t + 1.9, .4); }
    };

    // ---- 曲 ----
    function Kyoku(na, d) {
      var u = U[na], q = { na: na, u: u, out: c.createGain(), t0: c.currentTime + .10, i: 0, n: 0, dan: d }; q.out.gain.value = 0; q.out.gain.setTargetAtTime(1, c.currentTime, .12); q.out.connect(mb); q.ev = []; q.ko = u.koe.map(function (e, j) { var g = c.createGain(), s = c.createGain(); g.gain.value = e[2]; g.connect(pan(e[3], q.out)); s.gain.value = e[4]; g.connect(s); s.connect(hb); e[5].forEach(function (x) { q.ev.push([x[0], j, x]); }); return { g: g, min: e[1], max: e[6] === undefined ? 99 : e[6], ins: e[0], on: d >= e[1] && d <= (e[6] === undefined ? 99 : e[6]), at: 0 }; }); q.ev.sort(function (a, b) { return a[0] - b[0]; }); q.b = 60 / u.bpm; return q;
    }
    A.kyoku = function (na, d) {
      // 名が空なら、いまの曲のまま、段だけを変える（9 = 消えていく）。結びと題は、同じ唄のつづき
      if (na === '') { if (d === 9) { want = null; } else { if (cur) na = cur.na; else if (want) { wd = d; return; } else return; } }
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

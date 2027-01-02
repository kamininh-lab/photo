// 音を鳴らす所。効果音のもと、曲の時計、波と鳥の声
//   var A = SIOMATI.newSound(); 読みこみのあとに A.jobs を 1 つずつ。A.start()（押されてから）
//   A.oto(名, 高さ, 大きさ, 左右, 何秒あと)・A.kyoku(名, 楽器の数)・A.vol(0〜3)・A.tick()・A.pause(b)
(function (G) {
  'use strict';
  var T = G.SIOMATI = G.SIOMATI || {}, Q = T.GAKKI, INS = Q.INS, UTU = Q.UTU, SR = Q.SR, k = Q.kit, U = T.KYOKU.uta, PI2 = Math.PI * 2, mix = k.mix, kosu = k.kosu, don = k.don, kane = k.kane, norm = k.norm, make = k.make, fade = k.fade, hz = k.hz;
  function de(d) { return function (t) { return Math.exp(-d * t); }; } function kf(f) { return function () { return f; }; } function yama(p, s) { return function (t) { return Math.pow(Math.sin(Math.PI * Math.min(1, t / s)), p); }; }
  // 音の並び（曲と同じ五つの音。D F G A C）。i 番目の高さ
  var GO = [0, 3, 5, 7, 10]; function dan(i, moto) { i = Math.max(0, i | 0); return moto + GO[i % 5] + 12 * (i / 5 | 0); }
  function nin() { return norm(mix.apply(null, arguments)); } function pin(n, m) { return INS[n].make(hz(m)); } function za(sec, sd, f, q, e, md) { return norm(kosu(sec, sd, typeof f === 'number' ? kf(f) : f, q, e, md)); }
  function puku(f, sec) { sec = sec || .13; return fade(make(sec, function (t) { return Math.sin(PI2 * (f * t + f * 5.5 * t * t)) * Math.exp(-t * 2.6 / sec); }), .004, .03); }
  /** あわ。たくさんの ぷくっ が、上がっていく */
  function awa(sec, n, sd, f) { var r = k.rnd(sd), o = [sec], i; for (i = 0; i < n; i++) o.push([puku(f * (1 + .5 * Math.abs(r()) + i / n * .8), .05 + .06 * Math.abs(r())), Math.abs(r()) * .1 + i / n * (sec - .25), .3 + .5 * Math.abs(r())]); return norm(mix.apply(null, o)); }
  /** 波。d = 1 寄せる、-1 引く */
  function nagare(sec, sd, f0, f1) { return za(sec, sd, function (t) { return f0 + (f1 - f0) * t / sec; }, .5, yama(1.3, sec)); }

  // ================= 効果音のもと =================
  var FX = {
    osu: function () { return nin(.3, [puku(520, .1), 0, .8], [pin('moku', 81), .01, .6], [za(.03, 37, 3600, .7, de(180)), 0, .18]); },
    moji: function () { return nin(.035, [kane(1, .035, [[1047, 1, 130], [2093, .3, 200]]), 0, 1], [za(.01, 39, 3800, .8, de(500)), 0, .3]); },
    maku: function () { return nin(1.5, [nagare(.7, 41, 400, 2300), 0, 1], [nagare(.9, 43, 1900, 300), .55, .8], [awa(.7, 9, 45, 420), .4, .3]); },
    dame: function () { return nin(.26, [kane(1, .1, [[196, 1, 34], [410, .5, 50]]), 0, 1], [kane(1, .12, [[174, 1, 30], [366, .5, 46]]), .09, 1]); },
    ugoku: function () { return nin(.07, [puku(430, .06), 0, 1], [za(.02, 51, 2600, .7, de(240)), 0, .25]); },
    mawasu: function () { return nin(.16, [puku(600, .07), 0, .9], [puku(820, .08), .035, .7], [za(.06, 53, function (t) { return 1500 + 30000 * t; }, .6, yama(1, .06)), 0, .3]); },
    oku: function () { return nin(.34, [kane(340, .3, [[1, 1, 26], [2.32, .5, 40], [4.25, .3, 70]]), 0, .9], [don(.09, 220, 120, 60, 44), 0, 1], [puku(300, .1), .03, .4]); },
    tuku: function () { return nin(.2, [kane(420, .18, [[1, 1, 34], [2.32, .5, 50]]), 0, .8], [don(.06, 240, 150, 60, 60), 0, .8]); },
    otosu: function () { return nin(.3, [za(.14, 55, function (t) { return 3200 - 16000 * t; }, .5, yama(1, .14)), 0, .6], [don(.16, 180, 80, 40, 24), .07, 1]); },
    kesu: function () { return nin(1.1, [pin('suzu', 74), 0, 1], [pin('koto', 74), 0, .7], [pin('suzu', 81), .05, .45], [awa(.5, 8, 57, 700), .02, .30], [za(.25, 59, 6200, .5, de(14), 1), 0, .10]); },
    kage: function () { return nin(.7, [za(.3, 61, function (t) { return 500 + 5200 * t; }, .5, yama(1.2, .3)), 0, .4], [pin('suzu', 86), .10, .8], [pin('suzu', 93), .17, .5]); },
    sio: function () { return nin(1.7, [nagare(1.5, 63, 260, 1500), 0, 1], [nagare(1.1, 65, 1900, 500), .35, .6], [awa(1.1, 14, 67, 300), .2, .35], [pin('tuti', 57), .05, .22]); },
    nerai: function () { return nin(.8, [make(.7, function (t) { return Math.sin(PI2 * (116 * t + 3 * Math.sin(PI2 * 6 * t) / 6)) * yama(.7, .7)(t); }), 0, 1], [make(.7, function (t) { return Math.sin(PI2 * 123 * t) * yama(.7, .7)(t); }), 0, .8]); },
    suu: function () { return nin(1.0, [za(.8, 69, function (t) { return 2600 - 2600 * t; }, .35, function (t) { return Math.pow(Math.min(1, t / .8), 2); }), 0, .8], [make(.8, function (t) { return Math.sin(PI2 * (520 * t - 240 * t * t)) * Math.pow(t / .8, 1.4); }), 0, .6], [don(.2, 110, 60, 30, 18), .78, 1]); },
    utu: function () { return nin(.8, [kane(150, .7, [[1, 1, 7], [2.76, .8, 9], [5.4, .5, 14], [8.9, .3, 22]]), 0, 1], [norm(UTU.ton()), 0, .7], [za(.06, 71, 3600, .6, de(60)), 0, .5]); },
    mantaok: function () { return nin(1.3, [pin('koto', 74), 0, .7], [pin('koto', 77), .08, .7], [pin('koto', 81), .16, .8], [pin('suzu', 86), .24, .7], [awa(.6, 8, 73, 520), .1, .3]); },
    manta: function () { return nin(2.0, [nagare(1.5, 75, 240, 2100), 0, 1], [fade(make(1.5, function (t) { return Math.sin(PI2 * (170 * t + 70 * Math.sin(1.9 * t))) * yama(.8, 1.5)(t); }), .05, .2), .05, .7], [awa(1.3, 18, 77, 380), .2, .4], [pin('suzu', 81), .45, .4], [pin('suzu', 86), .6, .5]); },
    tomaru: function () { return nin(1.4, [nagare(1.1, 79, 1500, 240), 0, 1], [awa(.9, 10, 81, 320), .3, .4]); },
    kira: function () { return nin(1.6, [pin('suzu', 81), 0, .6], [pin('suzu', 84), .09, .6], [pin('suzu', 86), .18, .7], [pin('suzu', 93), .30, .5]); },
    hiraku: function () { var o = [3.6]; o.push([kane(96, 2, [[1, 1, 3], [2.76, .5, 5], [5.4, .3, 8]]), 0, .9], [awa(2.4, 40, 83, 340), .1, .5], [nagare(2.4, 85, 300, 3600), .1, .7]); [62, 69, 74, 77, 81, 84, 86, 93].forEach(function (m, i) { o.push([pin('suzu', m), .5 + i * .14, .5], [pin('koto', Math.min(m, 86)), .5 + i * .14, .4]); }); return norm(mix.apply(null, o)); },
    kamome: function () { function n(f, s) { return fade(make(s, function (t) { var x = t / s, p = PI2 * f * (t + .14 * s * Math.sin(Math.PI * x)); return (Math.sin(p) + .5 * Math.sin(2 * p) + .3 * Math.sin(3 * p)) * Math.pow(Math.sin(Math.PI * x), .6); }), .01, .05); } return nin(2.6, [n(900, .34), .5, .6], [n(860, .30), .95, .5], [n(820, .42), 1.35, .4]); },
    kaiten: function () { var o = [1.9]; [[0, 'ton', .7], [.24, 'ten', .5], [.48, 'dodon', .8]].forEach(function (e) { o.push([norm(UTU[e[1]]()), e[0], e[2]]); }); [62, 69, 74, 77, 81].forEach(function (m, i) { o.push([pin('koto', m), .48 + i * .04, .55], [pin('suzu', m + 12), .5 + i * .04, .22]); }); o.push([nagare(.9, 87, 400, 2200), 0, .4]); return norm(mix.apply(null, o)); },
    owari: function () { var o = [2.4]; [62, 65, 69, 74, 77, 81, 86].forEach(function (m, i) { o.push([pin('suzu', m + (i < 2 ? 12 : 0)), i * .08, .5], [pin('koto', m), i * .08, .5]); }); o.push([awa(1.6, 24, 89, 420), .2, .4], [nagare(1.5, 91, 500, 3000), 0, .4]); return norm(mix.apply(null, o)); },
    hosi: function () { return nin(1.3, [pin('suzu', 86), 0, .9], [pin('suzu', 98), .02, .35], [pin('koto', 74), 0, .5], [norm(UTU.ka()), 0, .2]); },
    make: function () { return nin(2.2, [pin('koto', 69), 0, .7], [pin('koto', 65), .26, .7], [pin('koto', 62), .52, .7], [pin('koto', 57), .86, .9], [pin('hiku', 38), .86, .6], [nagare(1.8, 93, 1300, 200), .1, .5]); },
    // 待つ唄の、はじめの五つの音。潮が満ちる
    kati: function () {
      var o = [4.2], Q_ = 60 / 112, i; [[0, 69], [.5, 72], [1, 74], [2.5, 72], [3, 74], [4, 77], [5, 81], [6, 86]].forEach(function (e) { o.push([pin('koto', e[1]), e[0] * Q_, .55], [pin('san', e[1] - 12), e[0] * Q_, .4], [pin('suzu', Math.min(98, e[1] + 12)), e[0] * Q_, .16]); }); [[0, 'dodon', .7], [1, 'ten', .3], [3, 'ton', .5], [4, 'dodon', .7], [5, 'ten', .5], [6, 'dodon', .9]].forEach(function (e) { o.push([norm(UTU[e[1]]()), e[0] * Q_, e[2]]); });
      [[0, 38], [3, 34], [4, 36], [6, 38]].forEach(function (e) { o.push([pin('hiku', e[1]), e[0] * Q_, .5]); }); [62, 65, 69, 74, 77, 81].forEach(function (m, i) { o.push([pin('koto', m), 6 * Q_ + i * .04, .4]); }); o.push([nagare(2.4, 95, 300, 2600), 1.6, .3]); return norm(mix.apply(null, o));
    },
    kohu: function () { return Q.kohu(); }
  };

  function ta(p) { return Math.pow(2, p / 12); } function f1(n, v) { return function (p) { return [[n, ta(p), v, 0]]; }; }
  // 名 → 鳴らす物：[もと, 速さ, 大きさ, おくれ]。'@楽器' は、その高さの音
  var OTO = {
    // 消えた：れんさがつづくほど、唄の音をのぼる。色で、はじめの高さが少しちがう
    kesu: function (p) { return [['kesu', ta([0, 3, 5, 7, 10, 12, 15, 17, 19, 22, 24][Math.min(10, Math.max(0, p / 2 | 0))]), .44, 0], ['@koto', dan((p / 2 | 0) + p % 2 * 2, 62), .22, .04]]; },
    rensa: function (p) { var i = Math.min(6, p), o = [], j; for (j = 0; j < 3; j++) o.push(['@suzu', dan(i + j * 2, 74) > 98 ? dan(i + j * 2, 62) : dan(i + j * 2, 74), .2, .06 * j], ['@san', dan(i + j * 2, 50), .22, .06 * j]); return o; },
    erabu: function (p) { return [['@moku', dan(1 + p % 5, 74), .34, 0]]; }, sasu: function (p) { return [['@moku', p ? 81 : 74, .30, 0]]; }, moji: function (p) { return [['moji', ta(p) * (.95 + Math.random() * .10), .24, 0]]; }, kazu: function (p) { return [['@suzu', dan(5 + p % 9, 62), .2, 0]]; }, hosi: function (p) { return [['hosi', ta([0, 3, 7][Math.min(2, Math.round(p / 4))]), .40, 0]]; }
  };
  [['ugoku', .30], ['mawasu', .32], ['oku', .50], ['tuku', .34], ['otosu', .42], ['kage', .34], ['sio', .46], ['nerai', .26], ['suu', .44], ['utu', .50], ['mantaok', .42], ['manta', .60], ['tomaru', .44], ['kira', .34], ['hiraku', .64], ['kamome', .13], ['kaiten', .52], ['owari', .54], ['make', .50], ['dame', .42], ['kati', .62], ['osu', .42], ['maku', .44]].forEach(function (e) { OTO[e[0]] = f1(e[0], e[1]); });

  T.newSound = function (kari) {
    var A = { jobs: [], ids: [], moto: {}, mute: false, ookisa: 2 }, c = null, buf = {}, moto = A.moto, sum, wa, kb, mb, hb, van = [0, .32, .62, 1], cur = null, want = null, wd = 0, last = {}, nu = null, ima = 0, fuku = 0, fu = 0;
    function need(id, f) { if (!(id in moto)) { moto[id] = null; A.ids.push(id); A.jobs.push(function () { if (!moto[id]) moto[id] = f(); }); } } function moji(n) { var q = INS[n], s = q.step; return function (m) { return Math.round(m / s) * s; }; }
    // 要る音だけを、読みこみのあとに少しずつ作る。はじめに題と遊びの音、つづいて曲
    'osu moji maku ugoku mawasu oku tuku otosu kesu kage kaiten tomaru owari'.split(' ').forEach(function (n) { need(n, FX[n]); }); function uta(n) { U[n].koe.forEach(function (e) { if (UTU[e[0]]) need(e[0], function () { return norm(UTU[e[0]](), .9); }); else { var g = moji(e[0]); e[5].forEach(function (x) { var m = g(x[1]); need('@' + e[0] + m, function () { return INS[e[0]].make(hz(m)); }); }); } }); }
    var i; for (i = 0; i < 11; i++) (function (m) { need('@moku' + m, function () { return INS.moku.make(hz(m)); }); })(moji('moku')(dan(i, 60))); [72, 79].forEach(function (x) { var m = moji('moku')(x); need('@moku' + m, function () { return INS.moku.make(hz(m)); }); }); need('nami1', function () { return Q.nami(10, 7); }); uta('daimei'); need('nami2', function () { return Q.nami(12, 83); });
    for (i = 0; i < 24; i++) OTO.kesu(i).concat(OTO.kazu(i), OTO.rensa(i % 9)).forEach(function (e) { if (e[0][0] !== '@') return; var n = e[0].slice(1), m = moji(n)(e[1]); need('@' + n + m, function () { return INS[n].make(hz(m)); }); }); uta('yoru'); uta('asobi1'); Object.keys(FX).forEach(function (n) { need(n, FX[n]); }); 'sizuka asobi2 asobi3 nusi musubi'.split(' ').forEach(uta);
    function B(id) { if (buf[id]) return buf[id]; var a = moto[id]; if (!a) return null; var b = c.createBuffer(1, a.length, SR); b.copyToChannel ? b.copyToChannel(a, 0) : b.getChannelData(0).set(a); moto[id] = true; return buf[id] = b; }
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
      // 名が空なら、いまの曲のまま、段だけを変える（9 = 消えていく）。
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

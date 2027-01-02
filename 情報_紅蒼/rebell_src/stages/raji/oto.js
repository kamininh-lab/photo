// 音を鳴らす所。効果音のもと、曲の時計、波と鳥の声
//   var A = RAJI.newSound(); 読みこみのあとに A.jobs を 1 つずつ。A.start()（押されてから）
//   A.oto(名, 高さ, 大きさ, 左右, 何秒あと)・A.kyoku(名, 楽器の数)・A.vol(0〜3)・A.tick()・A.pause(b)
(function (G) {
  'use strict';
  var T = G.RAJI = G.RAJI || {}, Q = T.GAKKI, INS = Q.INS, UTU = Q.UTU, SR = Q.SR, k = Q.kit, U = T.KYOKU.uta, PI2 = Math.PI * 2, mix = k.mix, kosu = k.kosu, don = k.don, kane = k.kane, norm = k.norm, make = k.make, fade = k.fade, hz = k.hz;
  function de(d) { return function (t) { return Math.exp(-d * t); }; } function kf(f) { return function () { return f; }; } function yama(p, s) { return function (t) { return Math.pow(Math.sin(Math.PI * Math.min(1, t / s)), p); }; }
  // 音の並び（曲と同じト長調の、五つの音。G A B D E）。i 番目の高さ
  var GO = [0, 2, 4, 7, 9]; function dan(i, moto) { i = Math.max(0, i | 0); return moto + GO[i % 5] + 12 * (i / 5 | 0); }
  function nin() { return norm(mix.apply(null, arguments)); } function pin(n, m) { return INS[n].make(hz(m)); } function za(sec, sd, f, q, e, md) { return norm(kosu(sec, sd, typeof f === 'number' ? kf(f) : f, q, e, md)); }
  function puku(f, sec) { sec = sec || .13; return fade(make(sec, function (t) { return Math.sin(PI2 * (f * t + f * 5.5 * t * t)) * Math.exp(-t * 2.6 / sec); }), .004, .03); }
  /** あわ。たくさんの ぷくっ が、上がっていく */
  function awa(sec, n, sd, f) { var r = k.rnd(sd), o = [sec], i; for (i = 0; i < n; i++) o.push([puku(f * (1 + .5 * Math.abs(r()) + i / n * .8), .05 + .06 * Math.abs(r())), Math.abs(r()) * .1 + i / n * (sec - .25), .3 + .5 * Math.abs(r())]); return norm(mix.apply(null, o)); }
  /** 波。d = 1 寄せる、-1 引く */
  function nagare(sec, sd, f0, f1) { return za(sec, sd, function (t) { return f0 + (f1 - f0) * t / sec; }, .5, yama(1.3, sec)); }

  // ================= 効果音のもと =================
  function kata(n, t0, t1) { var o = [], i; for (i = 0; i < n; i++) o.push([norm(UTU[i % 3 ? 'hagu' : 'waku']()), t0 + (t1 - t0) * i / n, (i % 3 ? .5 : .32) * (.7 + .3 * Math.sin(i * 2.3))]); return o; }      // シャッターの がらがら
  /** おもちゃのモーター。高さが f0 から f1 へ */
  function mota(sec, f0, f1, v) { var p = 0; return fade(make(sec, function (t) { var x = t / sec; p += PI2 * (f0 + (f1 - f0) * x + 5 * Math.sin(PI2 * 27 * t)) / SR; return (Math.sin(p) + .5 * Math.sin(2 * p) + .35 * Math.sin(3 * p) + .2 * Math.sin(5 * p)) * (v || 1) * (.7 + .3 * Math.sin(PI2 * 54 * t)) * Math.pow(Math.sin(Math.PI * Math.min(1, x * 1.02)), .5); }), .01, .05); }
  function hue(sec, f) { var p = 0; return fade(make(sec, function (t) { var k = f * (1 - .12 * Math.exp(-t * 40)) * (1 + .028 * Math.sin(PI2 * 33 * t)); p += PI2 * k / SR; return Math.sin(p) + .22 * Math.sin(2 * p) + .08 * Math.sin(3 * p); }), .008, .05); }      // 体育の時間の、玉の入った ふえ
  var FX = {
    osu: function () { return nin(.3, [puku(520, .1), 0, .6], [pin('moku', 79), .01, .8], [norm(UTU.hagu()), 0, .3]); },
    moji: function () { return nin(.035, [kane(1, .035, [[988, 1, 130], [1976, .3, 200]]), 0, 1], [za(.01, 39, 3800, .8, de(500)), 0, .3]); },
    maku: function () { return nin.apply(null, [1.5].concat(kata(15, 0, .40), [[norm(UTU.kan()), .41, .6], [don(.2, 160, 70, 40, 20), .41, .9]], kata(15, .56, 1.0))); },
    dame: function () { return nin(.26, [kane(1, .1, [[196, 1, 34], [410, .5, 50]]), 0, 1], [kane(1, .12, [[174, 1, 30], [366, .5, 46]]), .09, 1]); },
    deru: function () { return nin(.4, [mota(.34, 190, 330), 0, .35], [puku(420, .09), 0, .8], [norm(UTU.hagu()), .0, .4]); },
    hasiru: function () { return nin(1.1, [mota(1, 150, 260), 0, .7], [mota(.9, 205, 310), .08, .5], [mota(.8, 260, 380), .16, .4]); },
    watasu: function () { return nin(.5, [norm(UTU.hagu()), 0, .5], [pin('moku', 79), .01, .8], [pin('moku', 86), .07, .9], [pin('suzu', 91), .07, .18]); },
    hanasu: function () { return nin(.4, [pin('moku', 86), 0, .8], [pin('moku', 79), .07, .9], [mota(.25, 180, 320), .08, .25]); },
    gari: function () { return nin(.16, [za(.13, 101, function (t) { return 1500 - 5000 * t; }, .7, de(28)), 0, 1], [za(.05, 103, 3400, .8, de(90)), .03, .5], [don(.07, 190, 110, 60, 50), 0, .5]); },
    katai: function () { return nin(.5, [norm(UTU.kan()), 0, 1], [norm(UTU.ki()), .02, .3]); },
    ita: function () { return nin(.3, [kane(1, .22, [[392, 1, 26], [870, .5, 42], [1560, .3, 70]]), 0, 1], [don(.05, 260, 170, 60, 60), 0, .5]); },
    hasiowari: function () { return nin(.5, [pin('moku', 79), 0, .8], [pin('moku', 83), .08, .8], [pin('moku', 86), .16, .9]); },
    hiraku: function () { return nin(.45, [za(.22, 105, function (t) { return 700 + 9000 * t; }, .6, yama(1, .22)), 0, .8], [puku(480, .14), .05, .6]); },
    morau: function () { return nin(1.1, [pin('suzu', 83), 0, .6], [pin('suzu', 86), .07, .6], [pin('suzu', 91), .14, .8]); },
    fue: function () { return nin(.75, [hue(.16, 2350), 0, .9], [hue(.42, 2350), .22, 1]); },
    bocha: function () { return nin(.8, [za(.45, 107, function (t) { return 1700 - 2400 * t; }, .6, de(8)), 0, 1], [puku(260, .2), .03, .9], [puku(420, .1), .2, .4], [puku(520, .08), .31, .3]); },
    korogaru: function () { return nin(.7, [norm(UTU.waku()), 0, 1], [pin('moku', 67), .02, .5], [norm(UTU.waku()), .17, .6], [norm(UTU.waku()), .30, .35], [mota(.35, 320, 120), .05, .3]); },
    tuita: function () { return nin(.2, [don(.12, 210, 120, 50, 34), 0, 1], [norm(UTU.hagu()), 0, .35]); },
    goal: function () { return nin(1.4, [pin('suzu', 67), 0, .9], [pin('omo', 67), 0, .7], [pin('suzu', 79), .05, .35], [norm(UTU.ki()), 0, .15]); },
    tome: function () { return nin(.6, [make(.5, function (t) { var x = t / .5; return Math.sin(PI2 * (620 * t - 560 * t * t)) * Math.pow(1 - x, 1.2); }), 0, .9], [pin('suzu', 74), .02, .4], [norm(UTU.hagu()), 0, .5]); },
    ugoku: function () { return nin(.5, [make(.3, function (t) { return Math.sin(PI2 * (160 * t + 900 * t * t)) * Math.sin(Math.PI * t / .3); }), 0, .8], [pin('moku', 86), .2, .7]); },
    modosu: function () { var o = [1.1], i; for (i = 0; i < 9; i++) o.push([pin('omo', [91, 88, 86, 83, 81, 79, 76, 74, 71][i]), i * .055, .30 + i * .03]); var a = norm(mix.apply(null, o)), n = a.length, b = new Float32Array(n); for (i = 0; i < n; i++) b[i] = a[n - 1 - i]; return nin(.75, [b.slice(Math.round(n * .36)), 0, 1], [za(.6, 109, function (t) { return 600 + 3400 * t; }, .5, yama(1.4, .6)), 0, .35]); },
    asi: function () { return nin(.09, [za(.06, 111, 900, .7, de(70)), 0, 1], [don(.05, 140, 90, 60, 60), 0, .6]); },
    hajime: function () { return nin(1.4, [pin('omo', 79), 0, .7], [pin('omo', 83), .12, .7], [pin('omo', 86), .24, .9], [pin('suzu', 86), .24, .4], [pin('koto', 62), .24, .5], [norm(UTU.ki()), .24, .2]); },
    tuti: function () { return nin(.4, [norm(UTU.kan()), 0, .8], [norm(UTU.ki()), 0, .5]); },
    kumi: function () { return nin(1.5, [norm(UTU.hagu()), 0, .8], [norm(UTU.kan()), .03, .35], [pin('omo', 79), .06, .7], [pin('omo', 86), .14, .7], [pin('suzu', 91), .22, .6], [pin('suzu', 95), .30, .4]); },
    akari: function () { return nin(1.6, [norm(UTU.hagu()), 0, .3], [pin('suzu', 67), .01, 1], [pin('koto', 67), .01, .35]); },
    musubi: function () { var o = [3.2]; [43, 55, 62, 67, 71, 74, 79, 83].forEach(function (m, i) { o.push([pin('koto', m), i * .11, .6], [pin('suzu', Math.min(95, m + 12)), .1 + i * .11, .16]); }); return norm(mix.apply(null, o)); },
    hosi: function () { return nin(1.3, [pin('suzu', 79), 0, .9], [pin('suzu', 91), .02, .35], [pin('omo', 79), 0, .5]); },
    make: function () { return nin(1.9, [pin('omo', 74), 0, .7], [pin('omo', 71), .22, .7], [pin('omo', 69), .44, .7], [pin('omo', 64), .74, .9], [pin('hiku', 40), .74, .5], [puku(300, .12), .76, .3]); },
    // おつかいの うたの、はじめのふし
    kati: function () {
      var o = [4], Q_ = 60 / 132; [[0, 67], [.5, 71], [1, 74], [2, 76], [2.5, 74], [3, 79], [4, 83], [5, 86]].forEach(function (e) { o.push([pin('omo', e[1]), e[0] * Q_, .55], [pin('koto', e[1] - 12), e[0] * Q_, .4], [pin('suzu', Math.min(98, e[1] + 12)), e[0] * Q_, .15]); }); [[0, 'ton', .6], [1, 'ka', .4], [2, 'ton', .6], [3, 'dodon', .7], [4, 'ka', .5], [5, 'dodon', .9]].forEach(function (e) { o.push([norm(UTU[e[1]]()), e[0] * Q_, e[2]]); });
      [[0, 43], [2, 36], [3, 38], [5, 43]].forEach(function (e) { o.push([pin('hiku', e[1]), e[0] * Q_, .5]); }); [55, 62, 67, 71, 74, 79].forEach(function (m, i) { o.push([pin('koto', m), 5 * Q_ + i * .035, .4]); }); o.push([hue(.3, 2350), 5 * Q_ + .25, .12]); return norm(mix.apply(null, o));
    }
  };

  function ta(p) { return Math.pow(2, p / 12); } function f1(n, v) { return function (p) { return [[n, ta(p), v, 0]]; }; }
  // 名 → 鳴らす物：[もと, 速さ, 大きさ, おくれ]。'@楽器' は、その高さの音
  var OTO = {
    erabu: function (p) { return [['@moku', dan(1 + p % 5, 67), .34, 0]]; }, moji: function (p) { return [['moji', ta(p) * (.95 + Math.random() * .10), .24, 0]]; },
    // 板は、一枚ごとに、音がひとつ上がる
    ita: function (p) { return [['ita', ta([0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24, 26][Math.min(11, Math.max(0, p))] * .6), .42, 0]]; }, hosi: function (p) { return [['hosi', ta([0, 4, 7][Math.min(2, Math.round(p / 4))]), .40, 0]]; }, deru: function (p) { return [['deru', ta(p * 2), .34, 0]]; }
  };
  [['osu', .42], ['maku', .40], ['dame', .40], ['hasiru', .22], ['watasu', .44], ['hanasu', .42], ['gari', .32], ['katai', .34], ['hasiowari', .36], ['hiraku', .40], ['morau', .38], ['fue', .30], ['bocha', .44], ['korogaru', .42], ['tuita', .36], ['goal', .46], ['tome', .42], ['ugoku', .38], ['modosu', .46], ['asi', .26], ['hajime', .46], ['tuti', .34], ['kumi', .46], ['akari', .34], ['musubi', .50], ['make', .46], ['kati', .60]].forEach(function (e) { OTO[e[0]] = f1(e[0], e[1]); });

  T.newSound = function (kari) {
    var A = { jobs: [], ids: [], moto: {}, mute: false, ookisa: 2 }, c = null, buf = {}, moto = A.moto, sum, wa, kb, mb, hb, van = [0, .32, .62, 1], cur = null, want = null, wd = 0, last = {}, nu = null, ima = 0, fuku = 0, fu = 0;
    function need(id, f) { if (!(id in moto)) { moto[id] = null; A.ids.push(id); A.jobs.push(function () { if (!moto[id]) moto[id] = f(); }); } } function moji(n) { var q = INS[n], s = q.step; return function (m) { return Math.round(m / s) * s; }; }
    // 要る音だけを、読みこみのあとに少しずつ作る。はじめに題と遊びの音、つづいて曲
    'osu moji maku deru hasiru dame hajime watasu'.split(' ').forEach(function (n) { need(n, FX[n]); }); function uta(n) { U[n].koe.forEach(function (e) { if (UTU[e[0]]) need(e[0], function () { return norm(UTU[e[0]](), .9); }); else { var g = moji(e[0]); e[5].forEach(function (x) { var m = g(x[1]); need('@' + e[0] + m, function () { return INS[e[0]].make(hz(m)); }); }); } }); }
    var i; for (i = 0; i < 7; i++) (function (m) { need('@moku' + m, function () { return INS.moku.make(hz(m)); }); })(moji('moku')(dan(i, 67))); [0, 1, 2].forEach(function (x) { need('tori' + x, function () { return Q.tori(x); }); }); uta('daimei'); uta('hajime'); Object.keys(FX).forEach(function (n) { need(n, FX[n]); }); uta('asobi1'); uta('asobi2'); need('nami1', function () { return Q.nami(10, 7); }); need('nami2', function () { return Q.nami(12, 83); }); 'asobi3 asobi4 yuu'.split(' ').forEach(uta);
    function B(id) { if (buf[id]) return buf[id]; var a = moto[id]; if (!a) return null; var b = c.createBuffer(1, a.length, SR); b.copyToChannel ? b.copyToChannel(a, 0) : b.getChannelData(0).set(a); moto[id] = true; return buf[id] = b; }
    function pan(v, to) { var p; if (c.createStereoPanner) { p = c.createStereoPanner(); p.pan.value = v; } else { p = c.createGain(); } p.connect(to); return p; }

    A.start = function () {
      if (!c) {
        var K = G.AudioContext || G.webkitAudioContext; if (!kari && !K) return; c = kari || new K({ latencyHint: 'interactive' }); A.c = c; sum = c.createGain(); sum.gain.value = A.mute ? 0 : van[A.ookisa]; var d = c.createDynamicsCompressor(); d.threshold.value = -13; d.knee.value = 12; d.ratio.value = 4.5; d.attack.value = .004; d.release.value = .18; wa = c.createGain(); wa.gain.value = .82; wa.connect(d); d.connect(sum); sum.connect(c.destination); kb = c.createGain(); kb.gain.value = .95; kb.connect(wa); mb = c.createGain(); mb.gain.value = .80; mb.connect(wa); hb = c.createGain(); hb.gain.value = 1;
        // ひびき：木の作業場の、みじかい ひびき
        var n = Math.round(1.4 * c.sampleRate), ir = c.createBuffer(2, n, c.sampleRate), h, j; for (h = 0; h < 2; h++) { var x = ir.getChannelData(h), r = k.rnd(61 + h * 7), y = 0; for (j = 0; j < n; j++) { var t = j / c.sampleRate, e = t < .012 ? 0 : Math.exp(-t * 4.6) * (1 - .3 * Math.exp(-t * 60)); y += (r() - y) * (.62 - .34 * Math.min(1, t)); x[j] = y * e; } } var cv = c.createConvolver(); cv.buffer = ir; hb.connect(cv); var w = c.createGain(); w.gain.value = .9; cv.connect(w); w.connect(wa);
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

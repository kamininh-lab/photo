// 音を鳴らす所。効果音のもと、町の音、曲の時計
//   var A = KURA.newSound(); 読みこみのあとに A.jobs を 1 つずつ。A.start()（押されてから）
//   A.oto(名, 高さ, 大きさ, 左右, 何秒あと)・A.kyoku(名, 返した面の数)・A.vol(0〜3)・A.tick()・A.pause(b)
(function (G) {
  'use strict';
  var T = G.KURA = G.KURA || {}, Q = T.GAKKI, INS = Q.INS, UTU = Q.UTU, SR = Q.SR, k = Q.kit, U = T.KYOKU.uta, PI2 = Math.PI * 2, mix = k.mix, kosu = k.kosu, don = k.don, kane = k.kane, norm = k.norm, make = k.make, fade = k.fade, hz = k.hz;
  function de(d) { return function (t) { return Math.exp(-d * t); }; } function kf(f) { return function () { return f; }; } function yama(p, s) { return function (t) { return Math.pow(Math.sin(Math.PI * Math.min(1, t / s)), p); }; }
  function nin() { return norm(mix.apply(null, arguments)); } function pin(n, m) { return INS[n].make(hz(m)); } function za(sec, sd, f, q, e, md) { return norm(kosu(sec, sd, typeof f === 'number' ? kf(f) : f, q, e, md)); }
  function puku(f, sec) { sec = sec || .13; return fade(make(sec, function (t) { return Math.sin(PI2 * (f * t + f * 5.5 * t * t)) * Math.exp(-t * 2.6 / sec); }), .004, .03); }
  function ki(f, sec, d) { return kane(1, sec, [[f, 1, d], [f * 2.32, .6, d * 1.5], [f * 4.25, .3, d * 2.2]]); }

  // ================= 町の音（曲にも入る） =================
  // 魚屋の包丁が、まな板を打つ
  UTU.hou = function () { return nin(.14, [ki(540, .12, 46), 0, 1], [za(.03, 21, 2600, .7, de(170)), 0, .7], [don(.08, 210, 120, 60, 50), 0, .5]); };
  UTU.geta = function () { return nin(.13, [ki(1180, .11, 52), 0, 1], [ki(890, .1, 60), .012, .6], [za(.02, 23, 3400, .7, de(260)), 0, .4]); };
  UTU.rin = function () { return nin(2.1, [kane(1, 2.0, [[2637, 1, 2.2], [3951, .5, 3.4], [6330, .3, 6], [7902, .14, 9]]), 0, 1], [kane(1, 1.2, [[2793, .5, 4], [5587, .2, 7]]), .16, .5]); };
  // ラムネの玉が、ぽん
  UTU.pon = function () { return nin(.7, [puku(330, .1), 0, 1], [kane(1, .3, [[2093, 1, 16], [3520, .5, 22]]), .07, .5], [za(.55, 25, 6200, .5, de(6), 1), .06, .28]); };
  UTU.mis = function () { return nin(.06, [ki(1500, .05, 120), 0, .8], [za(.03, 27, 2800, .7, de(130)), 0, .8]); };
  UTU.kane = function () { return nin(2.4, [kane(1, 2.3, [[784, 1, 1.9], [1568, .4, 2.6], [1880, .5, 3.1], [3140, .25, 5], [392, .4, 2]]), 0, 1], [za(.02, 29, 3000, .7, de(250)), 0, .3]); };
  // 指笛：ひゅうっ、と上がる
  UTU.yubi2 = function () { var p = 0; return fade(make(.62, function (t) { var f = 1350 + 1150 * Math.pow(Math.min(1, t / .42), 1.7) + 26 * Math.sin(PI2 * 7 * t); p += f / SR; return (Math.sin(PI2 * p) + .12 * Math.sin(PI2 * 2 * p)) * Math.pow(Math.sin(Math.PI * Math.min(1, t / .62)), .6); }), .02, .08); };
  // 自転車のベル：ちりん、ちりん
  UTU.beru = function () { function r(d) { return fade(make(.9, function (t) { return (Math.sin(PI2 * 2217 * t) + .8 * Math.sin(PI2 * 2960 * t) + .35 * Math.sin(PI2 * 5920 * t)) * Math.exp(-t * 4.4) * (.62 + .38 * (Math.sin(PI2 * 34 * t) > 0 ? 1 : .2) * (t < .24 ? 1 : 0) + (t >= .24 ? .38 : 0)); }), .001, .1); } return nin(1.5, [r(), 0, 1], [r(), .34, .9]); };

  // ================= 効果音のもと =================
  var FX = {
    asi: function () { return nin(.1, [ki(240, .08, 60), 0, 1], [za(.05, 31, 1100, .6, de(80)), 0, .6]); },
    // 木箱が、床をこする
    osu: function () { return nin(.34, [za(.30, 33, function (t) { return 520 + 260 * Math.sin(t * 60); }, .5, yama(.7, .30)), 0, 1], [don(.14, 120, 66, 40, 22), 0, .7], [ki(190, .1, 44), .2, .5]); },
    hiku: function () { return nin(.38, [za(.34, 35, function (t) { return 420 + 200 * Math.sin(t * 46); }, .5, yama(.8, .34)), 0, 1], [ki(230, .1, 44), .26, .6]); },
    omoi: function () { return nin(.6, [za(.5, 37, function (t) { return 300 + 130 * Math.sin(t * 40); }, .5, yama(.8, .5)), 0, 1], [don(.3, 90, 44, 20, 9), 0, .9], [don(.16, 110, 60, 40, 20), .34, .9]); },
    tukamu: function () { return nin(.14, [ki(460, .1, 44), 0, .8], [puku(520, .09), 0, .6]); },
    suberu: function () { return nin(.5, [za(.46, 39, function (t) { return 2400 + 2600 * t; }, .5, yama(1, .46), 1), 0, .7], [za(.4, 41, 900, .5, yama(1, .4)), 0, .5]); },
    dame: function () { return nin(.18, [don(.12, 170, 96, 50, 32), 0, 1], [ki(170, .1, 50), .01, .6]); },
    // 札が返り、ふたが開く
    kaeru: function () { return nin(1.3, [ki(700, .1, 40), 0, .6], [za(.16, 43, function (t) { return 2200 + 9000 * t; }, .5, yama(1.1, .16), 1), .02, .5], [pin('koto', 72), .05, .7], [pin('koto', 76), .11, .6], [pin('koto', 81), .17, .7], [pin('suzu', 88), .17, .4]); },
    hazusu: function () { return nin(.3, [ki(330, .1, 40), 0, 1], [za(.1, 45, 1600, .6, de(50)), 0, .4]); },
    ita: function () { return nin(.24, [UTU.kan(), 0, .3], [don(.12, 200, 110, 50, 34), 0, .8], [ki(880, .06, 70), .05, .5]); },
    to: function () { return nin(.7, [za(.5, 47, 1400, .5, function (t) { return (.5 + .5 * Math.sin(t * 150)) * Math.sin(Math.PI * Math.min(1, t / .5)); }), 0, 1], [norm(UTU.kan()), .44, .35]); },
    neko: function () { var p = 0; return nin(.6, [fade(make(.5, function (t) { var x = t / .5, f = x < .35 ? 560 + 520 * x / .35 : 1080 - 480 * (x - .35) / .65; p += f / SR; var s = 0, i; for (i = 1; i < 7; i++) s += Math.sin(PI2 * p * i) / i * (i === 2 || i === 3 ? 1.3 : .7); return s * Math.pow(Math.sin(Math.PI * x), .7); }), .02, .08), 0, 1]); },
    modosu: function () { return nin(.24, [za(.16, 49, function (t) { return 5200 - 22000 * t; }, .5, yama(1.1, .16), 1), 0, .6], [pin('moku', 76), .05, .5]); },
    nao: function () { return nin(.5, [za(.4, 51, function (t) { return 1200 + 5000 * t; }, .5, yama(1.2, .4), 1), 0, .7], [ki(300, .1, 40), .3, .7]); },
    hint: function () { return nin(1.1, [pin('suzu', 88), 0, .7], [pin('suzu', 93), .1, .6]); },
    hosi: function () { return nin(1.3, [pin('suzu', 81), 0, .9], [pin('suzu', 93), .02, .35], [pin('koto', 69), 0, .5], [norm(UTU.ka()), 0, .3]); },
    botan: function () { return nin(.2, [ki(620, .09, 52), 0, .9], [pin('moku', 84), .01, .4]); },
    moji: function () { return nin(.035, [kane(1, .035, [[988, 1, 130], [1976, .3, 200]]), 0, 1], [za(.01, 39, 3800, .8, de(500)), 0, .3]); },
    // シャッターの幕
    maku: function () { return nin(.62, [za(.5, 53, 1100, .5, function (t) { return (.45 + .55 * Math.sin(t * 130)) * Math.sin(Math.PI * Math.min(1, t / .5)); }), 0, .8], [don(.16, 120, 60, 40, 20), .44, .8], [norm(UTU.kan()), .45, .25]); },
    kati: function () { var o = [3.4], B = 60 / 126; [[0, 69], [.75, 72], [1, 74], [1.5, 76], [2, 79], [2.5, 76], [3, 81]].forEach(function (e) { o.push([pin('san', e[1]), e[0] * B, .55], [pin('koto', e[1] - 12), e[0] * B, .35], [pin('suzu', e[1] + 12), e[0] * B, .14]); }); [[0, 'dodon', .8], [1, 'ten', .5], [1.5, 'ten', .5], [2, 'ton', .7], [2.5, 'ten', .6], [3, 'dodon', 1]].forEach(function (e) { o.push([norm(UTU[e[1]]()), e[0] * B, e[2]]); }); [57, 64, 69, 72, 76, 81].forEach(function (m, i) { o.push([pin('koto', m), 3 * B + i * .03, .4]); }); return norm(mix.apply(null, o)); },
    // 返ってきた町の音を、ひとつだけ はっきり聞かせる
    mati0: function () { return nin(1.6, [UTU.hou(), 0, 1], [UTU.hou(), .16, .8], [UTU.hou(), .32, 1], [UTU.hou(), .48, .8], [UTU.hou(), .64, 1], [UTU.hou(), .9, .9]); }, mati1: function () { return nin(1.7, [UTU.geta(), 0, 1], [UTU.geta(), .26, .8, .9], [UTU.geta(), .52, 1], [UTU.geta(), .78, .8, .9], [UTU.geta(), 1.04, .9], [UTU.geta(), 1.3, .6, .9]); }, mati2: function () { return nin(3, [UTU.rin(), 0, 1], [UTU.rin(), .7, .6, 1.06]); }, mati3: function () { return nin(1.5, [UTU.pon(), 0, 1], [UTU.pon(), .6, .6, 1.12]); },
    mati4: function () { return nin(2, [UTU.hi(), 0, .8], [UTU.waku(), .22, 1], [UTU.waku(), .44, .9], [UTU.hi(), .74, .8], [UTU.waku(), .96, 1], [UTU.waku(), 1.18, .9]); }, mati5: function () { var o = [1.7], i; for (i = 0; i < 20; i++) o.push([UTU.mis(), i * .066, i % 2 ? .7 : 1]); return nin.apply(null, o); }, mati6: function () { return nin(2.4, [pin('san', 69), 0, 1], [pin('san', 72), .2, .8], [pin('san', 74), .4, .9], [pin('san', 76), .6, 1], [pin('san', 69), .95, .8]); }, mati7: function () { return nin(2.4, [pin('fue', 76).slice(0, 15000), 0, .8], [pin('fue', 79).slice(0, 15000), .4, .8], [pin('fue', 81), .8, 1]); },
    mati8: function () { return nin(3.2, [UTU.kane(), 0, 1], [UTU.kane(), .8, .8]); }, mati9: function () { return nin(1.9, [UTU.ton(), 0, 1], [UTU.ten(), .3, .8], [UTU.ton(), .45, .7], [UTU.ton(), .6, 1], [UTU.ten(), .9, .9], [UTU.dodon(), 1.1, .9]); }, mati10: function () { return nin(1.7, [UTU.yubi2(), 0, 1], [UTU.yubi2(), .75, .8, 1.08]); }, mati11: function () { return UTU.beru(); },
    beruT: function () { return k.low(UTU.beru(), 4200); }, nami3: function () { return nin(3.2, [za(3.0, 93, function (t) { return 420 + 900 * Math.sin(Math.PI * Math.min(1, t / 2.2)); }, .55, yama(1.4, 3.0)), 0, 1]); }, kiteki: function () { return nin(2.6, [k.low(fade(make(2.5, function (t) { var s = 0, i; for (i = 1; i < 9; i++) s += Math.sin(PI2 * 146.8 * i * t) / i + .8 * Math.sin(PI2 * 220 * i * t) / i; return s; }), .25, .7), 900), 0, 1]); }
  };
  function ta(p) { return Math.pow(2, p / 12); } function f1(n, v) { return function (p) { return [[n, ta(p), v, 0]]; }; }
  // 名 → 鳴らす物：[もと, 速さ, 大きさ, おくれ]
  var OTO = { aruku: function () { return [['asi', .92 + Math.random() * .16, .26, 0]]; }, moji: function (p) { return [['moji', ta(p) * (.95 + Math.random() * .10), .24, 0]]; }, hosi: function (p) { return [['hosi', ta([0, 3, 7][p | 0] || 0), .40, 0]]; }, erabu: function (p) { return [['@moku', [69, 72, 74, 76, 79][(p | 0) % 5], .34, 0]]; }, osu: function () { return [['osu', .94 + Math.random() * .12, .50, 0]]; } };
  [['hiku', .46], ['omoi', .6], ['tukamu', .4], ['suberu', .42], ['dame', .34], ['kaeru', .5], ['hazusu', .34], ['ita', .4], ['to', .46], ['neko', .30], ['modosu', .36], ['nao', .42], ['hint', .36], ['botan', .42], ['maku', .42], ['kati', .66], ['beruT', .30], ['nami3', .3], ['kiteki', .34]].forEach(function (e) { OTO[e[0]] = f1(e[0], e[1]); });
  for (var z = 0; z < 12; z++) OTO['mati' + z] = f1('mati' + z, [.5, .5, .34, .5, .5, .4, .5, .4, .4, .6, .28, .34][z]);

  T.newSound = function (kari) {
    var A = { jobs: [], ids: [], moto: {}, mute: false, ookisa: 2 }, c = null, buf = {}, moto = A.moto, sum, wa, kb, mb, hb, van = [0, .32, .62, 1], cur = null, want = null, wd = 0, last = {}, mu = null, nu = null, ima = 0, fuku = 0, fu = 0;
    function need(id, f) { if (!(id in moto)) { moto[id] = null; A.ids.push(id); A.jobs.push(function () { if (!moto[id]) moto[id] = f(); }); } } function moji(n) { var q = INS[n], s = q.step; return function (m) { return Math.round(m / s) * s; }; }
    // 要る音だけを、読みこみのあとに少しずつ作る。はじめに題と遊びの音、つづいて曲
    Object.keys(FX).slice(0, 12).concat(['botan', 'moji', 'maku']).forEach(function (n) { need(n, FX[n]); });
    function uta(n) { U[n].koe.forEach(function (e) { if (UTU[e[0]]) need(e[0], function () { return norm(UTU[e[0]](), .9); }); else { var g = moji(e[0]); e[5].forEach(function (x) { var m = g(x[1]); need('@' + e[0] + m, function () { return INS[e[0]].make(hz(m)); }); }); } }); }
    [69, 72, 74, 76, 79].forEach(function (x) { var m = moji('moku')(x); need('@moku' + m, function () { return INS.moku.make(hz(m)); }); });
    uta('daimei'); need('nami1', function () { return Q.nami(10, 7); }); need('nami2', function () { return Q.nami(12, 83); }); uta('hanasi'); uta('yoru'); need('musi1', function () { return Q.musi(9, 5); }); need('musi2', function () { return Q.musi(11, 77); }); Object.keys(FX).forEach(function (n) { need(n, FX[n]); }); uta('akegata'); uta('sizuka'); uta('asa'); [0, 1, 2].forEach(function (i) { need('tori' + i, function () { return Q.tori(i); }); });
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

// 音を鳴らす所。効果音のもと、曲の時計（stages/kura/oto.js を土台にした）
//   var A = EFUDA.newSound(); 読みこみのあとに A.jobs を 1 つずつ。A.start()（押されてから）
//   A.oto(名, 高さ, 大きさ, 左右, 何秒あと)・A.kyoku(名, 段)・A.vol(0〜3)・A.tick()・A.pause(b)
(function (G) {
  'use strict';
  var T = G.EFUDA = G.EFUDA || {}, Q = T.GAKKI, INS = Q.INS, UTU = Q.UTU, SR = Q.SR, k = Q.kit, U = T.KYOKU.uta, PI2 = Math.PI * 2, mix = k.mix, kosu = k.kosu, don = k.don, kane = k.kane, norm = k.norm, make = k.make, fade = k.fade, hz = k.hz;
  function de(d) { return function (t) { return Math.exp(-d * t); }; } function kf(f) { return function () { return f; }; } function yama(p, s) { return function (t) { return Math.pow(Math.sin(Math.PI * Math.min(1, t / s)), p); }; }
  function nin() { return norm(mix.apply(null, arguments)); } function pin(n, m) { return INS[n].make(hz(m)); } function za(sec, sd, f, q, e, md) { return norm(kosu(sec, sd, typeof f === 'number' ? kf(f) : f, q, e, md)); }
  function puku(f, sec) { sec = sec || .13; return fade(make(sec, function (t) { return Math.sin(PI2 * (f * t + f * 5.5 * t * t)) * Math.exp(-t * 2.6 / sec); }), .004, .03); }
  function ki(f, sec, d) { return kane(1, sec, [[f, 1, d], [f * 2.32, .6, d * 1.5], [f * 4.25, .3, d * 2.2]]); }

  // ================= 効果音のもと =================
  var FX = {
    // 札をめくる：ぴらっ、と返って、布へ ぱたん
    mekuru: function () { return nin(.24, [za(.11, 33, function (t) { return 1800 + 16000 * t; }, .5, yama(1.1, .11), 1), 0, .7], [za(.04, 21, 1500, .7, de(120)), .10, .8], [don(.08, 190, 110, 60, 46), .10, .7]); },
    huseru: function () { return nin(.2, [za(.1, 35, function (t) { return 3000 - 14000 * t; }, .5, yama(1.1, .1), 1), 0, .6], [za(.04, 23, 900, .7, de(110)), .08, .9], [don(.08, 150, 90, 60, 44), .08, .7]); },
    // そろった
    awase: function () { return nin(1.4, [pin('moku', 72), 0, .7], [pin('moku', 76), .07, .7], [pin('moku', 79), .14, .8], [pin('suzu', 84), .21, .6], [pin('koto', 60), 0, .4], [pin('koto', 67), .1, .35]); },
    awaseT: function () { return nin(1.1, [pin('tuti', 67).slice(0, 7000), 0, .7], [pin('tuti', 74).slice(0, 9000), .13, .8], [pin('moku', 86), .26, .5], [puku(520, .09), .0, .4]); },
    hazure: function () { return nin(.34, [pin('moku', 62), 0, .8], [pin('moku', 57), .11, .8]); },
    // しっぽの風
    sippo: function () { return nin(.62, [za(.5, 39, function (t) { return 700 + 2600 * Math.sin(Math.PI * Math.min(1, t / .5)); }, .5, yama(1.3, .5), 1), 0, .8], [za(.05, 41, 1500, .7, de(100)), .40, .6], [za(.05, 43, 1300, .7, de(100)), .48, .6]); },
    chikaraK: function () { return nin(.8, [za(.24, 45, function (t) { return 900 + 9000 * t; }, .5, yama(1.2, .24), 1), 0, .6], [pin('moku', 76), .06, .6], [pin('moku', 83), .14, .8], [don(.2, 180, 90, 40, 18), .14, .6]); },
    chikaraA: function () { return nin(1.4, [pin('suzu', 79), 0, .6], [pin('suzu', 86), .09, .6], [pin('suzu', 91), .18, .5]); },
    hueru: function () { return nin(1.2, [pin('suzu', 84), 0, .7], [pin('suzu', 91), .08, .7]); },
    kubaru: function () { return nin(.1, [za(.07, 47, function (t) { return 2400 + 9000 * t; }, .5, yama(1, .07), 1), 0, .7], [za(.03, 49, 1300, .7, de(160)), .05, .7]); },
    // たまりんの声がわり：ころころ、もぐもぐ
    warau: function () { var p = 0; return nin(.5, [fade(make(.44, function (t) { var q = (t / .11) % 1, n = t / .11 | 0, f = 760 + n * 90 + 260 * Math.sin(Math.PI * q); p += f / SR; return (Math.sin(PI2 * p) + .3 * Math.sin(PI2 * 2 * p)) * Math.pow(Math.sin(Math.PI * q), .8); }), .01, .03), 0, 1]); },
    mogu: function () { return nin(.62, [puku(210, .09), 0, .8], [puku(250, .09), .18, .8], [puku(210, .09), .36, .8], [puku(290, .1), .5, .5]); },
    odoroku: function () { var p = 0; return nin(.3, [fade(make(.24, function (t) { var f = 620 + 2900 * t; p += f / SR; return Math.sin(PI2 * p) + .25 * Math.sin(PI2 * 2 * p); }), .01, .05), 0, 1]); },
    korogaru: function () { return nin(1.5, [za(1.4, 51, function (t) { return 260 + 90 * Math.sin(t * 22); }, .5, function (t) { return Math.sin(Math.PI * Math.min(1, t / 1.4)) * (.7 + .3 * Math.sin(t * 22)); }), 0, 1]); },
    akari: function () { return nin(.2, [ki(1900, .04, 130), 0, 1], [ki(900, .06, 90), .03, .7]); },
    huton: function () { return nin(.5, [za(.4, 53, 700, .4, yama(1.2, .4)), 0, 1]); },
    botan: function () { return nin(.2, [ki(620, .09, 52), 0, .9], [pin('moku', 84), .01, .4]); },
    moji: function () { return nin(.035, [kane(1, .035, [[988, 1, 130], [1976, .3, 200]]), 0, 1], [za(.01, 39, 3800, .8, de(500)), 0, .3]); },
    maku: function () { return nin(.5, [za(.44, 53, function (t) { return 1600 + 5000 * t; }, .5, function (t) { return (.5 + .5 * Math.sin(t * 120)) * Math.sin(Math.PI * Math.min(1, t / .44)); }, 1), 0, .8]); },
    dame: function () { return nin(.18, [don(.12, 170, 96, 50, 32), 0, 1], [ki(170, .1, 50), .01, .6]); },
    hosi: function () { return nin(1.3, [pin('suzu', 81), 0, .9], [pin('suzu', 93), .02, .35], [pin('koto', 69), 0, .5]); },
    kati: function () { var o = [3], B = 60 / 132; [[0, 72], [.5, 72], [1, 76], [1.5, 79], [2, 77], [2.5, 81], [3, 84]].forEach(function (e) { o.push([pin('moku', e[1]), e[0] * B, .6], [pin('koto', e[1] - 12), e[0] * B, .35], [pin('suzu', e[1] + 12), e[0] * B, .14]); }); [[0, 'dodon', .6], [1, 'ten', .5], [2, 'ton', .6], [2.5, 'ten', .5], [3, 'dodon', .8]].forEach(function (e) { o.push([norm(UTU[e[1]]()), e[0] * B, e[2]]); }); [60, 64, 67, 72, 76].forEach(function (m, i) { o.push([pin('koto', m), 3 * B + i * .03, .4]); }); return norm(mix.apply(null, o)); },
    make: function () { var o = [2.2], B = 60 / 120; [[0, 76], [.5, 74], [1, 72], [1.5, 69], [2, 67]].forEach(function (e) { o.push([pin('moku', e[1]), e[0] * B, .6], [pin('tuti', e[1] - 12).slice(0, 9000), e[0] * B, .5]); }); return norm(mix.apply(null, o)); },
    suzu1: function () { return nin(2, [pin('suzu', 77), 0, .8], [pin('suzu', 84), .03, .3]); }
  };
  function ta(p) { return Math.pow(2, p / 12); } function f1(n, v) { return function (p) { return [[n, ta(p), v, 0]]; }; }
  // 名 → 鳴らす物：[もと, 速さ, 大きさ, おくれ]
  var OTO = { moji: function (p) { return [['moji', ta(p) * (.95 + Math.random() * .10), .24, 0]]; }, hosi: function (p) { return [['hosi', ta([0, 3, 7][p | 0] || 0), .40, 0]]; }, erabu: function (p) { return [['@moku', [69, 72, 74, 76, 79][(p | 0) % 5], .26, 0]]; }, mekuru: function () { return [['mekuru', .95 + Math.random() * .1, .5, 0]]; }, huseru: function () { return [['huseru', .95 + Math.random() * .1, .4, 0]]; }, kubaru: function () { return [['kubaru', .9 + Math.random() * .2, .34, 0]]; } };
  [['awase', .52], ['awaseT', .46], ['hazure', .34], ['sippo', .5], ['chikaraK', .5], ['chikaraA', .44], ['hueru', .4], ['warau', .3], ['mogu', .5], ['odoroku', .26], ['korogaru', .4], ['akari', .5], ['huton', .4], ['botan', .42], ['maku', .4], ['dame', .34], ['kati', .62], ['make', .5], ['suzu1', .4]].forEach(function (e) { OTO[e[0]] = f1(e[0], e[1]); });

  T.newSound = function (kari) {
    var A = { jobs: [], ids: [], moto: {}, mute: false, ookisa: 2 }, c = null, buf = {}, moto = A.moto, sum, wa, kb, mb, hb, van = [0, .32, .62, 1], cur = null, want = null, wd = 0, last = {}, mu = null, nu = null, ima = 0, fuku = 0, fu = 0;
    function need(id, f) { if (!(id in moto)) { moto[id] = null; A.ids.push(id); A.jobs.push(function () { if (!moto[id]) moto[id] = f(); }); } } function moji(n) { var q = INS[n], s = q.step; return function (m) { return Math.round(m / s) * s; }; }
    // 要る音だけを、読みこみのあとに少しずつ作る。はじめに題と遊びの音、つづいて曲
    Object.keys(FX).slice(0, 12).concat(['botan', 'moji', 'maku']).forEach(function (n) { need(n, FX[n]); });
    function uta(n) { U[n].koe.forEach(function (e) { if (UTU[e[0]]) need(e[0], function () { return norm(UTU[e[0]](), .9); }); else { var g = moji(e[0]); e[5].forEach(function (x) { var m = g(x[1]); need('@' + e[0] + m, function () { return INS[e[0]].make(hz(m)); }); }); } }); }
    [69, 72, 74, 76, 79].forEach(function (x) { var m = moji('moku')(x); need('@moku' + m, function () { return INS.moku.make(hz(m)); }); });
    uta('daimei'); need('nami1', function () { return Q.nami(10, 7); }); need('nami2', function () { return Q.nami(12, 83); }); uta('asobi'); Object.keys(FX).forEach(function (n) { need(n, FX[n]); }); need('musi1', function () { return Q.musi(9, 5); }); need('musi2', function () { return Q.musi(11, 77); }); uta('hanasi'); uta('honki'); uta('sizuka'); uta('musubi');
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

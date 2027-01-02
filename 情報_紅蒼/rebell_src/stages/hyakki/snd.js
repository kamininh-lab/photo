// 音：曲を拍どおりに鳴らし、効果音はその場で計算して作る。音のファイルは 1 つも使わない（道具は「真夜中の採点」の snd.js から。音のもとは、このステージの書きおろし）
//   var A = HYAKKI.newSound(); A.start()（さわった後に） A.music('yoru') A.ev('kyusho', 左右, 遠さ, 強さ) A.play('ok') A.hanasu('せりふ') A.tick(dt, 様子)
(function (G) {
  'use strict';
  var T = G.HYAKKI = G.HYAKKI || {}, S = T.SONG, INS = S.INS, SR = S.SR, PI2 = Math.PI * 2, make = S.kit.make, fade = S.kit.fade, norm = S.kit.norm, tone = S.kit.tone;
  function cl(x, a, b) { return x < a ? a : x > b ? b : x; }
  function rs(s) { return function () { s = (s * 16807) % 2147483647; return s / 1073741823.5 - 1; }; }
  function gs(t, p, w) { var x = (t - p) / w; return Math.exp(-x * x); }
  /** 雑音を、動く高さ F(t) でこす。E(t) = 大きさ。md 0 = そのあたりの高さだけ、1 = それより高い所、2 = それより低い所 */
  function sift(sec, seed, F, q, E, md) { var r = rs(seed), lo = 0, bd = 0; return norm(make(sec, function (t) { var g = 2 * Math.sin(Math.PI * Math.min(.2, Math.max(20, F(t)) / SR)), h; lo += g * bd; h = r() - lo - q * bd; bd += g * h; return (md === 1 ? h : md === 2 ? lo : bd) * E(t); })); }
  /** どん：高さが f0 から f1 へ、すっと下がる */
  function don(sec, f0, f1, k, d) { return fade(make(sec, function (t) { return Math.sin(PI2 * (f1 * t + (f0 - f1) / k * (1 - Math.exp(-k * t)))) * Math.exp(-d * t); }), .0004, Math.min(.1, sec * .3)); }
  /** こもった雑音 */
  function dull(sec, seed, c, d, at) { var r = rs(seed), q = 0, w = 0; return norm(fade(make(sec, function (t) { q += (r() - q) * c; w += (q - w) * c; return w * Math.exp(-d * t) * (at ? Math.min(1, t / at) : 1); }), .0004, Math.min(.1, sec * .3))); }
  /** 重ねる：[音, 何秒から, 大きさ, 速さ] */
  function mix(sec) { var o = new Float32Array(Math.round(sec * SR)), k, i; for (k = 1; k < arguments.length; k++) { var q = arguments[k], a = q[0], s = Math.round((q[1] || 0) * SR), g = q[2] === undefined ? 1 : q[2], rt = q[3] || 1; for (i = 0; s + i < o.length; i++) { var x = i * rt, j = x | 0; if (j + 1 >= a.length) break; o[s + i] += (a[j] + (a[j + 1] - a[j]) * (x - j)) * g; } } return norm(fade(o, 0, Math.min(.06, sec * .2))); }
  /** 粉・火花・水のつぶ：こまかいはじけが、1 秒に D(t) こ */
  function kami(sec, seed, D, E, f0, f1) { var r = rs(seed), N = Math.round(sec * SR), o = new Float32Array(N), t = .001, i; f0 = f0 || 1700; f1 = f1 || 6900; while (t < sec - .004) { var u = Math.abs(r()), f = PI2 * (f0 + (f1 - f0) * Math.abs(r())) / SR, k = 1 / (10 + 46 * Math.abs(r())), g = E(t) * (.12 + u * u * u), s = Math.round(t * SR), p = r() * 3; for (i = 0; i < 220 && s + i < N; i++) o[s + i] += g * Math.sin(p + f * i) * Math.exp(-i * k); t += (.15 + 1.7 * Math.abs(r())) / D(t); } return norm(o); }
  /** きしみ：ひっかかっては、すべる。R(t) = 1 秒に何回、res = 鳴る高さ */
  function gigi(sec, seed, R, E, res) { var r = rs(seed), p = 0, q = res.map(function (a) { return [2 * a[1] * Math.cos(PI2 * a[0] / SR), -a[1] * a[1], 0, 0, a[2]]; }); return norm(make(sec, function (t) { var x = 0, s = 0, k; p += R(t) * (1 + .4 * r()) / SR; if (p >= 1) { p -= 1; x = 1 + .5 * r(); } for (k = 0; k < q.length; k++) { var a = q[k], y = x + a[0] * a[2] + a[1] * a[3]; a[3] = a[2]; a[2] = y; s += y * a[4]; } return s * E(t); })); }
  function rev(a) { return Float32Array.from(a).reverse(); }
  /** 鎖・小さな金具が、いっせいに */
  function suzu(sec, seed, n, f0, kan) { var r = rs(seed), o = new Float32Array(Math.round(sec * SR)), k, i; for (k = 0; k < n; k++) { var f = PI2 * f0 * (1 + 1.1 * Math.abs(r())) / SR, s = Math.round(Math.abs(r()) * (kan || .09) * SR), d = (9 + 9 * Math.abs(r())) / SR, g = .4 + .6 * Math.abs(r()), p = r() * 3; for (i = 0; s + i < o.length; i++) { var e = Math.exp(-i * d); if (e < .002) break; o[s + i] += g * Math.sin(p + f * i) * e * Math.min(1, i / 30); } } return norm(o); }
  /** 水のあわ */
  function awa(sec, seed, n, f0, f1) { var r = rs(seed), o = new Float32Array(Math.round(sec * SR)), k, i; for (k = 0; k < n; k++) { var s = Math.round(Math.abs(r()) * (sec - .09) * SR), f = f0 + (f1 - f0) * Math.abs(r()), g = .3 + .7 * Math.abs(r()), p = 0; for (i = 0; i < 2600 && s + i < o.length; i++) { p += PI2 * f * (1 + .9 * (1 - Math.exp(-i / 420))) / SR; o[s + i] += g * Math.sin(p) * Math.exp(-i / 520) * Math.min(1, i / 40); } } return norm(o); }
  /** 輪にする：おしりを、頭にとけこませる */
  function loop(a, x) { var n = a.length - Math.round(x * SR), m = a.length - n, o = a.slice(0, n), i; for (i = 0; i < m; i++) { var k = i / m; o[i] = a[i] * Math.sqrt(k) + a[n + i] * Math.sqrt(1 - k); } return o; }
  function up(p, sec) { return function (t) { return Math.pow(Math.max(0, Math.sin(Math.PI * Math.min(1, t / sec))), p); }; } function de(k) { return function (t) { return Math.exp(-k * t); }; } function one() { return 1; } function sen(a, b, sec) { return function (t) { return a + (b - a) * Math.min(1, t / sec); }; }

  // ---- このステージの音のもと ----
  function koe(F, f0, sec) { var r = rs(Math.round(f0 * 7)), a = [0, 0, 0], b = [0, 0, 0], p = 0; return norm(fade(make(sec, function (t) { p += f0 * (1 + .02 * Math.sin(PI2 * 5 * t)) / SR; if (p > 1) p -= 1; var x = (p < .42 ? Math.sin(Math.PI * p / .42) : -.2) + r() * .07, s = 0, k; for (k = 0; k < 3; k++) { var g = 2 * Math.sin(Math.PI * Math.min(.2, F[k] / SR)); a[k] += g * b[k]; b[k] += g * (x - a[k] - .16 * b[k]); s += b[k] * [1, .62, .26][k]; } return s * Math.sin(Math.PI * Math.min(1, t / sec)); }), .006, .02)); }
  var KUCHI = { a: [720, 1180, 2600], i: [310, 2150, 2950], u: [350, 1220, 2300], e: [500, 1820, 2600], o: [480, 860, 2450] };
  /** つる：はじいた弦が、低くうなって、すぐ止まる */
  function turu(f, sec, k) { return fade(make(sec, function (t) { var w = PI2 * f * t * (1 + .05 * Math.exp(-t * 30)); return (Math.sin(w) + .6 * Math.sin(2.01 * w) * Math.exp(-t * 9) + .42 * Math.sin(3.03 * w) * Math.exp(-t * 16) + .3 * Math.sin(5.1 * w) * Math.exp(-t * 30)) * Math.exp(-t * k); }), .0006, .05); }
  var FX = {
    // ---- 弓 ----
    hiku: function () { return mix(.9, [gigi(.82, 11, function (t) { return 26 + 74 * t; }, up(.6, .82), [[420, .985, 1], [980, .975, .6], [1900, .96, .25]]), 0, .8], [sift(.8, 13, sen(500, 1500, .8), .6, up(.9, .8)), 0, .28]); },
    kai: function () { return mix(1.1, [tone(1, 1, [[1174.7, .5, 4], [1760, .32, 5], [2349, .12, 8]]), 0, .8], [dull(.06, 17, .5, 60), 0, .3]); },
    hanatsu: function () { return mix(.9, [turu(98, .8, 7), 0, 1], [turu(196, .4, 15), 0, .5], [dull(.05, 19, .6, 80), 0, .9], [sift(.5, 21, function (t) { return 3800 * Math.exp(-t * 5) + 500; }, .6, function (t) { return Math.min(1, t * 90) * Math.exp(-t * 8); }), .006, .9]); },
    hanatsuL: function () { return mix(1.3, [turu(73, 1.1, 4.6), 0, 1], [turu(147, .6, 10), 0, .6], [don(.5, 120, 44, 24, 9), 0, .9], [dull(.07, 23, .7, 60), 0, 1], [sift(.9, 25, function (t) { return 5200 * Math.exp(-t * 4) + 420; }, .5, function (t) { return Math.min(1, t * 80) * Math.exp(-t * 4.6); }), .004, 1]); },
    setsuna: function () { return mix(1.8, [tone(1, 1.7, [[1568, .5, 2.6], [1571, .4, 2.5], [2349, .42, 3.4], [3136, .22, 5], [4699, .1, 8]]), 0, .8], [suzu(.9, 27, 9, 4200, .12), .02, .3]); },
    // ---- 当たり ----
    kyusho: function () { return mix(1.1, [dull(.05, 31, .8, 70), 0, .8], [don(.4, 300, 62, 30, 11), 0, 1], [tone(1, .9, [[2093, .4, 6], [3140, .34, 8], [4480, .18, 12]]), 0, .5], [kami(.7, 33, function (t) { return 700 * Math.exp(-t * 5) + 20; }, de(5), 2400, 8000), .01, .6], [sift(.5, 35, function (t) { return 900 + 5200 * t; }, .7, up(.7, .5)), 0, .4]); },
    karada: function () { return mix(.5, [dull(.12, 37, .28, 30), 0, 1], [don(.3, 150, 70, 30, 14), 0, .9], [turu(180, .2, 26), .02, .2]); },
    katai: function () { return mix(.9, [tone(1, .8, [[1310, .5, 12], [2170, .42, 15], [3390, .3, 20], [5230, .2, 30]]), 0, .7], [dull(.05, 39, .7, 80), 0, .8], [don(.2, 260, 120, 30, 20), 0, .5]); },
    taosu: function () { return mix(1.9, [sift(1.7, 41, function (t) { return 420 + 2600 * t; }, .5, up(.6, 1.7)), 0, .6], [koe(KUCHI.o, 70, .5), 0, .3, .8], [kami(1.6, 43, function (t) { return 260 * Math.exp(-t * 1.6) + 12; }, de(1.9), 1500, 6000), .05, .5], [don(.5, 90, 40, 9, 7), 0, .5]); },
    mizu: function () { return mix(1.1, [sift(.7, 45, function (t) { return 1900 * Math.exp(-t * 4) + 500; }, .5, function (t) { return Math.min(1, t * 90) * Math.exp(-t * 6); }), 0, .9], [awa(.9, 47, 12, 420, 1400), .05, .5], [don(.2, 190, 70, 26, 16), 0, .5]); },
    tsuchi: function () { return mix(.5, [dull(.16, 49, .35, 26), 0, 1], [don(.18, 180, 80, 30, 20), 0, .6], [turu(150, .3, 16), .01, .3]); },
    modoru: function () { return mix(.6, [sift(.5, 51, sen(1600, 500, .5), .6, up(.8, .5)), 0, .5], [suzu(.3, 53, 4, 2600, .06), 0, .16]); },
    // ---- 魔物 ----
    unaru: function () { return mix(3, [sift(2.9, 55, function (t) { return 150 + 50 * Math.sin(PI2 * 3.1 * t); }, .3, up(.8, 2.9), 2), 0, 1], [gigi(2.6, 57, function (t) { return 34 + 9 * Math.sin(PI2 * 1.3 * t); }, up(.8, 2.6), [[110, .992, 1], [230, .985, .6], [520, .97, .2]]), .1, .8]); },
    deru: function () { return mix(1.6, [awa(1.3, 59, 20, 180, 700), 0, .6], [sift(1.4, 61, sen(300, 1100, 1.4), .5, up(.8, 1.4)), 0, .7]); },
    habataki: function () { return mix(1.1, [dull(.16, 63, .2, 18, .03), 0, 1], [dull(.16, 65, .2, 18, .03), .28, .8], [dull(.16, 67, .2, 18, .03), .55, .6]); },
    haku: function () { return mix(1.4, [sift(1.2, 69, sen(350, 1500, 1.2), .4, function (t) { return Math.min(1, t * 12) * Math.exp(-t * 2.6); }), 0, 1], [don(.4, 120, 50, 14, 8), 0, .7], [kami(1, 71, function () { return 90; }, de(2.6), 800, 3600), .04, .5]); },
    kawasu: function () { return mix(.9, [sift(.8, 73, function (t) { return 2600 * Math.exp(-Math.pow((t - .22) / .16, 2)) + 380; }, .4, up(1.4, .8)), 0, 1]); },
    utareta: function () { return mix(1.5, [don(.9, 170, 36, 16, 5), 0, 1], [dull(.5, 75, .3, 9), 0, .9], [kami(1.1, 77, function () { return 130; }, de(3), 700, 4200), .05, .5]); },
    kieta: function () { return mix(2.8, [sift(.9, 79, sen(2600, 260, .8), .5, function (t) { return Math.min(1, t * 20) * Math.exp(-t * 4); }), 0, .8], [tone(1, 2.6, [[220, .5, 1.5], [233.1, .5, 1.5], [440, .2, 2.4]]), .12, .7], [don(.9, 80, 34, 8, 5), .1, .9]); },
    nami: function () { return mix(4.4, [sift(4.2, 81, function (t) { return 260 + 1500 * gs(t, 1.6, .9); }, .3, function (t) { return .25 + gs(t, 1.7, .9); }, 2), 0, 1], [don(1.6, 64, 28, 5, 2.4), 1.5, .8], [awa(2, 83, 30, 260, 1000), 2, .3]); },
    nushi: function () { return mix(3.6, [gigi(3.3, 85, function (t) { return 21 + 16 * gs(t, 1, .7); }, up(.7, 3.3), [[74, .995, 1], [148, .99, .8], [310, .98, .4], [680, .96, .14]]), 0, 1], [koe(KUCHI.o, 46, 3), .05, .7], [sift(3.2, 87, function (t) { return 180 + 260 * gs(t, 1, .8); }, .3, up(.8, 3.2), 2), 0, .7]); },
    shinzo: function () { return mix(3.4, [don(1.2, 90, 30, 10, 3), 0, 1], [tone(1, 3.2, [[587.3, .4, 1.1], [880, .34, 1.3], [1174.7, .3, 1.6], [1760, .2, 2.2], [2349, .12, 3]]), 0, .6], [kami(2.6, 89, function (t) { return 460 * Math.exp(-t * 2) + 20; }, de(1.7), 2200, 8000), .02, .6]); },
    myaku: function () { return mix(.6, [don(.3, 78, 44, 12, 10), 0, 1], [don(.3, 70, 40, 12, 11), .17, .7]); },
    // ---- 術 ----
    man: function () { return mix(1.9, [tone(1, 1.7, [[587.3, .5, 2], [880, .42, 2.3], [1174.7, .3, 3]]), 0, .7], [suzu(1, 91, 10, 3200, .3), .05, .35]); },
    issen: function () { return mix(3.2, [rev(sift(.7, 93, sen(5200, 400, .7), .4, de(5))), 0, .6], [turu(62, 2.2, 2.2), .68, 1], [don(1.3, 190, 32, 12, 3), .68, 1], [dull(.3, 95, .7, 14), .68, .8], [sift(2, 97, function (t) { return 6000 * Math.exp(-t * 2) + 400; }, .4, de(2)), .69, .7], [suzu(1.6, 99, 16, 2800, .5), .75, .3]); },
    hara: function () { return mix(3, [sift(2.6, 101, sen(1600, 120, 2), .3, up(.7, 2.6), 2), 0, 1], [don(1.6, 70, 26, 4, 2.4), .3, 1]); },
    kuguru: function () { return mix(.9, [tone(1, .8, [[880, .5, 6], [1318.5, .36, 7], [1760, .22, 9]]), 0, .6], [sift(.5, 103, sen(900, 4200, .5), .5, up(.7, .5)), 0, .6]); },
    abunai: function () { return mix(.5, [tone(1, .4, [[698.5, .5, 12], [740, .5, 12]]), 0, .8], [tone(1, .3, [[698.5, .4, 14], [740, .4, 14]]), .14, .7]); },
    muA: function () { return koe(KUCHI.a, 138, .13); }, muI: function () { return koe(KUCHI.i, 138, .13); }, muU: function () { return koe(KUCHI.u, 138, .13); }, muE: function () { return koe(KUCHI.e, 138, .13); }, muO: function () { return koe(KUCHI.o, 138, .13); },
    // ---- 輪にして、ずっと鳴らす ----
    lNami: function () { return norm(loop(make(9.5, (function () { var r = rs(641), a = 0, b = 0; return function (t) { var x = r(), e = .35 + .65 * Math.pow(.5 + .5 * Math.sin(PI2 * t / 4.4 - 1), 2); a += (x - a) * (.03 + .10 * e); b += (a - b) * .004; return (a - b) * e; }; })()), 1.2)); },
    lKaze: function () { return norm(loop(sift(8.5, 851, function (t) { return 430 + 240 * Math.sin(PI2 * t / 8.5) + 130 * Math.sin(PI2 * 3 * t / 8.5 + 1); }, .22, function (t) { return .55 + .45 * Math.sin(PI2 * 2 * t / 8.5 + 2); }), 1)); },
    // 矢に乗っている間の、風を切る音
    lYa: function () { return norm(loop(mix(3.4, [sift(3.4, 861, function (t) { return 1500 + 420 * Math.sin(PI2 * t / .9); }, .35, function (t) { return .8 + .2 * Math.sin(PI2 * 7 * t); }), 0, 1], [sift(3.4, 863, function () { return 260; }, .4, one), 0, .6]), .6)); },
    // 引きしぼった弦の、かすかなうなり
    lTuru: function () { return norm(loop(make(2.4, function (t) { return (Math.sin(PI2 * 73 * t) + .5 * Math.sin(PI2 * 146.6 * t) + .22 * Math.sin(PI2 * 220 * t)) * (.8 + .2 * Math.sin(PI2 * 9 * t)); }), .4)); }
  };
  var LV = { hiku: .34, kai: .34, hanatsu: .7, hanatsuL: .95, setsuna: .5, kyusho: 1.0, karada: .7, katai: .6, taosu: .6, mizu: .5, tsuchi: .45, modoru: .3, unaru: .7, deru: .45, habataki: .5, haku: .7, kawasu: .7, utareta: 1.0, kieta: .95, nami: 1.1, nushi: 1.1, shinzo: 1.2, myaku: 1, man: .55, issen: 1.25, hara: 1.1, kuguru: .5, abunai: .3, muA: .26, muI: .22, muU: .22, muE: .25, muO: .26 };
  var NG = { bell: .55, choir: .3, odai: .92, dora: .42, koto: .5, hyo: .5, biwa: .55, fue: .34 };

  T.newSound = function (given) {
    var A = { ready: false, muted: false, bgmV: .6, sfxV: .8, id: 'none', notes: 0, miss: {}, jobs: [], ran: {}, mada: 0 }, FN = Object.keys(FX), rawF = {};
    var cx = null, top, out, slow, mus, mlp, musw, room, cv, bell, ib = {}, buf = {}, W = {}, to = {}, cur = null, old = [], heat = 0, tat = 0, tatT = 0, nob = 0, duck = 0, tomeru = 0, held = false, sizu = false, vo = 0, lastT = {}, rnd = rs(20261231), foot = 0, asiF = 0, mune = 0, hanaT = 0, yo = 0;
    // 読みこみの途中で音を始めても（画面をさわると始まる）、あとから出来た音を、そのつど足す
    // 作るのに長くかかる音から先に。軽い音だけが残れば、題がひらいた後に画面が引っかからない
    var OMOI = ['lNami', 'lKaze', 'lYa', 'nami', 'nushi', 'issen', 'hara', 'unaru', 'shinzo', 'taosu', 'kieta', 'hanatsuL', 'kyusho', 'lTuru']; function kue(n) { A.jobs.push(function () { fx(n); }); } OMOI.forEach(kue);
    S.ALL.forEach(function (q) { A.jobs.push(function () { var x = S.raw(q[0], q[1]); if (cx && !ib[q[0] + q[1]]) ib[q[0] + q[1]] = abuf(x); }); }); FN.forEach(function (n) { if (OMOI.indexOf(n) < 0) kue(n); });
    function fx(n) { if (!rawF[n]) rawF[n] = FX[n](); if (cx && !buf[n]) buf[n] = abuf(rawF[n]); return buf[n]; }
    function live() { return !!cx && A.ready && (!!given || cx.state === 'running'); }
    function R01() { return Math.abs(rnd()); }
    function gain(v, dst) { var g = cx.createGain(); g.gain.value = v; if (dst) g.connect(dst); return g; }
    function filt(ty, f, q, dst) { var b = cx.createBiquadFilter(); b.type = ty; b.frequency.value = f; b.Q.value = q; if (dst) b.connect(dst); return b; }
    function pan(v, dst) { if (!cx.createStereoPanner) return dst; var p = cx.createStereoPanner(); p.pan.value = cl(v, -1, 1); p.connect(dst); return p; }
    function slide(id, p, v, tc) { var w = to[id]; if (w !== undefined && Math.abs(v - w) <= Math.abs(w) * .02 + 1e-5) return; to[id] = v; p.setTargetAtTime(v, cx.currentTime, tc); }
    function abuf(a) { var b = cx.createBuffer(1, a.length, SR); b.getChannelData(0).set(a); return b; }
    function wa(n, v) { var s = cx.createBufferSource(), g = gain(v, out); s.buffer = buf[n]; s.loop = true; s.connect(g); s.start(); return g; }
    function build() {
      var i, c, r = rs(1234567), sr = cx.sampleRate, cu = new Float32Array(4097), ws = cx.createWaveShaper(); for (i = 0; i < 4097; i++) { var u = (i / 2048 - 1) * 2, au = Math.abs(u); cu[i] = au <= .7 ? u : (u < 0 ? -1 : 1) * (.7 + .28 * Math.tanh((au - .7) / .28)); } ws.curve = cu; ws.connect(cx.destination);
      top = gain(1, gain(.5, ws)); var cp = cx.createDynamicsCompressor(); cp.threshold.value = -14; cp.knee.value = 12; cp.ratio.value = 5; cp.attack.value = .003; cp.release.value = .16; cp.connect(top); slow = filt('lowpass', 18000, .4, filt('highpass', 30, .6, cp)); out = gain(.8, slow);
      // 夜の海と、城の石垣の、長いひびき
      var ir = cx.createBuffer(2, Math.round(sr * 3), sr), ch, q; for (ch = 0; ch < 2; ch++) { c = ir.getChannelData(ch); q = 0; for (i = 0; i < c.length; i++) { var k = i / c.length; q += (r() - q) * (.8 - .58 * Math.sqrt(k)); c[i] = i < sr * .02 ? 0 : q * Math.pow(1 - k, 3); } } cv = cx.createConvolver(); cv.buffer = ir; cv.connect(gain(.5, top)); room = gain(.22, cv); slow.connect(room);
      mlp = filt('lowpass', 18000, .5, filt('highpass', 30, .6, top)); mus = gain(0, mlp); musw = gain(0, cv); bell = gain(0, top); bell.connect(gain(.6, cv));
      S.ALL.forEach(function (a) { var x = INS[a[0]].a[a[1]]; if (x) ib[a[0] + a[1]] = abuf(x); }); FN.forEach(function (n) { if (rawF[n]) fx(n); }); ['lNami', 'lKaze', 'lYa', 'lTuru'].forEach(fx);
      W.nami = wa('lNami', .16); W.kaze = wa('lKaze', .02); W.ya = wa('lYa', 0); W.turu = wa('lTuru', 0);
    }
    A.start = function () { if (cx) { if (cx.state !== 'running' && cx.state !== 'closed' && !held && !given) { var q = cx.resume(); if (q && q.catch) q.catch(function () { }); } return; } if (given) cx = given; else { var AC = G.AudioContext || G.webkitAudioContext; if (!AC) return; try { cx = new AC({ latencyHint: 'interactive' }); } catch (_) { return; } } build(); A.ready = true; A.apply(.01); if (A.id !== 'none') { var id = A.id; A.id = 'none'; A.music(id); } };
    A.apply = function (tc) { if (!cx) return; var t = cx.currentTime; tc = tc || .03; A.mv = cl(A.bgmV * A.bgmV * 1.25, 0, 2) * 1.1; top.gain.setTargetAtTime(A.muted ? 0 : 1, t, .02); out.gain.setTargetAtTime(A.sfxV * .9, t, tc); bell.gain.setTargetAtTime(A.sfxV * .5, t, tc); to.mus = to.musw = undefined; };
    A.mute = function (m) { A.muted = !!m; A.apply(); }; A.vol = function (x) { A.bgmV = .6 * Math.sqrt(x); A.sfxV = .8 * x; A.apply(); }; A.shizuka = function (b) { sizu = !!b; };
    A.pause = function (p) { held = !!p; if (cx && !given && cx.state !== 'closed') { var q = p ? cx.suspend() : cx.resume(); if (q && q.catch) q.catch(function () { }); } };
    A.now = function () { return { state: cx ? cx.state : '', id: A.id, bar: cur ? cur.b : -1, notes: A.notes, heat: heat, tat: tat, nob: nob, vo: vo, miss: Object.keys(A.miss), mada: A.mada, ran: A.ran }; };
    // ---- 曲 ----
    function lev(Y) { return S.lev(Y, heat, tat, nob); }
    function deck(id, at) { var R = S.TR[id], d = { R: R, B: 240 / R.bpm, b: 0, t: at, src: [], lay: {}, out: gain(1, mus), wet: gain(1, musw) }; Object.keys(R.lay).forEach(function (l) { var Y = R.lay[l], g = gain(lev(Y)), p = pan(Y[1], d.out); g.connect(p); if (Y[2]) g.connect(gain(Y[2], d.wet)); d.lay[l] = { g: g, y: Y, w: -1 }; }); return d; }
    function put(d, l, t, m, v, u) {
      var k = S.ins(l), I = INS[k], L = d.lay[l], n = cx.currentTime, pit = S.PIT.test(k); if (!L || t < n - .03) return; if (!pit) m += d.R.tr || 0; var ro = S.near(k, m), sb = ib[k + ro]; if (!sb) { A.mada++; return; } var s = cx.createBufferSource(), g = cx.createGain(), e = v * I.g * d.R.g; t = Math.max(t, n); s.buffer = sb; if (!pit || k === 'taiko') s.playbackRate.value = Math.pow(2, (m - ro) / 12); g.gain.setValueAtTime(e, t); s.start(t);
      if (I.sus) { var x = t + Math.max(.05, u); g.gain.setValueAtTime(e, x); g.gain.linearRampToValueAtTime(.0001, x + .22); s.stop(x + .25); } s.connect(g); g.connect(L.g); d.src.push(s); A.notes++; s.onended = function () { A.notes--; g.disconnect(); var i = d.src.indexOf(s); if (i >= 0) d.src.splice(i, 1); };
    }
    function roll(d, now) { while (d.t < now + 1.3) { var R = d.R, t0 = d.t, sp = 60 / R.bpm; if (d.b >= R.n) d.b = R.from; R.f(d.b, function (l, q, m, v, u) { put(d, l, t0 + q * sp, m, v, u * sp); }); d.t += d.B; d.b++; } }
    A.music = function (id) { id = id || 'none'; if (id !== 'none' && !S.TR[id]) { A.miss['曲 ' + id] = 1; return; } if (id === A.id && (cur || !A.ready)) return; A.id = id; if (!A.ready) return; var had = !!cur, t = cx.currentTime; if (cur) { var tc = id === 'none' ? .7 : .35; cur.out.gain.setTargetAtTime(0, t, tc); cur.wet.gain.setTargetAtTime(0, t, tc * 1.6); cur.gone = t + tc * 7; old.push(cur); cur = null; } if (id !== 'none') { tomeru = 0; cur = deck(id, t + (had ? .2 : .06)); roll(cur, t); } };
    // ---- 鳴らす ----
    function hit(n, v, r, p, at) { A.ran[n] = (A.ran[n] || 0) + 1; if (!live()) return; if (!buf[n]) { if (FX[n]) fx(n); else { A.miss[n] = 1; return; } } if (vo > 34 && v < .6) return; var t = cx.currentTime + (at || 0), s = cx.createBufferSource(), g = gain((v === undefined ? 1 : v) * (LV[n] || .5), p ? pan(p * .75, out) : out); s.buffer = buf[n]; s.playbackRate.value = r || 1; s.connect(g); s.start(t); vo++; s.onended = function () { vo--; g.disconnect(); }; }
    function note(k, m, v, at, le) { if (!live()) return; var I = INS[k], pit = S.PIT.test(k), ng = NG[k] || I.g, ro = S.near(k, m), id = k + ro, t = cx.currentTime + (at || 0); if (!ib[id]) ib[id] = abuf(S.raw(k, ro)); var s = cx.createBufferSource(), g = gain(v * ng, bell); s.buffer = ib[id]; if (!pit) s.playbackRate.value = Math.pow(2, (m - ro) / 12); s.connect(g); s.start(t); if (le) { g.gain.setValueAtTime(v * ng, t + le); g.gain.linearRampToValueAtTime(.0001, t + le + .25); s.stop(t + le + .28); } vo++; s.onended = function () { vo--; g.disconnect(); }; }
    function gate(k, gap) { var t = cx ? cx.currentTime : performance.now() / 1000; if (t - (lastT[k] === undefined ? -9 : lastT[k]) < gap) return false; lastT[k] = t; return true; }
    function run(L, v, gap, at, k) { L.forEach(function (m, i) { note(k || 'koto', m, v * (.75 + .25 * i / L.length), (at || 0) + i * gap); }); }
    // ---- 遊びの出来事：名、左右（-1〜1）、遠さ（m）、強さ ----
    var PEN = [62, 63, 67, 69, 70, 74, 75, 79, 81, 82, 86], renN = 0;
    var EV = {
      hiku: function () { hit('hiku', 1, .95 + R01() * .1); }, kai: function () { hit('kai', 1, 1); }, soku: function (p) { hit('hanatsu', .8, 1.14 + R01() * .08, p); }, hanatsu: function (p, d, v) { hit(v > 1 ? 'hanatsuL' : 'hanatsu', 1, .97 + R01() * .06); duck = .25; }, setsuna: function () { hit('setsuna', 1, 1); },
      kyusho: function (p, d, v, g) { hit('kyusho', .6 + .4 * g, .96 + R01() * .08, p); duck = .35; tatT = 6; }, karada: function (p, d, v, g) { hit('karada', .5 + .5 * g, .94 + R01() * .12, p); }, katai: function (p, d, v, g) { hit('katai', .5 + .5 * g, .94 + R01() * .12, p); }, taosu: function (p, d, v, g) { if (gate('ta', .05)) hit('taosu', .45 + .55 * g, .9 + R01() * .25, p); tatT = 6; },
      mizu: function (p, d, v, g) { hit('mizu', .3 + .6 * g, .9 + R01() * .2, p); }, tsuchi: function (p, d, v, g) { hit('tsuchi', .3 + .6 * g, .9 + R01() * .2, p); }, modoru: function () { hit('modoru', .7, 1); }, man: function () { hit('man', 1, 1); },
      unaru: function (p, d, v, g) { if (gate('un', .5)) hit('unaru', v > 1 ? 1 : .35 + .5 * g, v > 1 ? .72 : .9 + R01() * .3, p); }, deru: function (p, d, v, g) { if (gate('de', .12)) hit('deru', .4 + .5 * g, .9 + R01() * .2, p); }, habataki: function (p, d, v, g) { if (gate('ha', .12)) hit('habataki', .4 + .6 * g, .9 + R01() * .3, p); },
      haku: function (p, d, v, g) { hit('haku', .5 + .5 * g, .9 + R01() * .2, p); }, kawasu: function (p) { hit('kawasu', 1, 1, p); }, utareta: function (p) { hit('utareta', 1, .95 + R01() * .1, p); duck = .8; }, kieta: function (p) { hit('kieta', 1, 1, p); duck = 1; note('bell', 45, .5, .1, 4); },
      nami: function (p) { hit('nami', 1, 1, p * .5); duck = .6; }, nushi: function (p) { hit('nushi', 1, .96 + R01() * .08, p * .5); duck = .6; }, issen: function () { hit('issen', 1, 1); duck = 1; tomeru = .9; note('bell', 38, .8, .7, 5); }, hara: function () { hit('hara', 1, 1); duck = 1; }, kuguru: function () { hit('kuguru', 1, 1); note('koto', PEN[Math.min(10, renN++)], .8); }, shinzo: function () { hit('shinzo', 1, 1); duck = 1; tomeru = 4; note('choir', 74, .5, .2, 3); note('bell', 38, .9, 0, 6); renN = 0; }
    };
    A.ev = function (n, p, d, v) { var f = EV[n]; if (!f) { A.miss['出来事 ' + n] = 1; return; } f(p || 0, d || 0, v === undefined ? 1 : v, cl(1.15 - (d || 0) / 320, .1, 1)); };
    var UI = { pick: function () { note('hyo', 60, .3); }, ok: function () { note('hyo', 60, .5); note('koto', 74, .5, .02); }, back: function () { note('hyo', 60, .35); note('koto', 62, .4, .02); }, go: function () { note('hyo', 60, .9); note('hyo', 60, .9, .16); run([62, 67, 69, 74, 79], .7, .07, .3, 'koto'); hit('hanatsuL', .6, 1, 0, .3); }, abunai: function () { hit('abunai', 1, 1); }, dan: function () { note('odai', 60, .9); note('fue', 74, .7, .1, 1.1); note('fue', 69, .7, .9, 1.2); note('koto', 50, .6, .05); }, owari: function () { run([62, 67, 69, 74, 81], .8, .09, .1, 'koto'); note('bell', 50, .5, .1, 4); }, ren: function () { }, fuda: function () { note('hyo', 60, .5); note('biwa', 50, .7, .02); }, koto: function () { run([62, 66, 69, 73, 74, 78], .6, .16, .2, 'koto'); } };
    A.play = function (n) { if (UI[n]) UI[n](); else A.miss['画面 ' + n] = 1; };
    // 一本の矢で、つづけて射ぬくほど、琴が一段ずつ上がる
    A.ren = function (n) { note('koto', PEN[cl(n - 1, 0, 10)], .9); if (n > 2) note('koto', PEN[cl(n - 1, 0, 10)] - 12, .6, .03); if (n > 4) note('fue', PEN[cl(n - 1, 0, 10)], .5, 0, .5); };
    // ---- せりふ：軽い声を、字の口の形で ----
    var DAN = { A: 'アカサタナハマヤラワガザダバパャァあかさたなはまやらわがざだばぱゃ', I: 'イキシチニヒミリギジヂビピィいきしちにひみりぎじぢびぴ', U: 'ウクスツヌフムユルグズヅブプュゥッうくすつぬふむゆるぐずづぶぷゅっ', E: 'エケセテネヘメレゲゼデベペェえけせてねへめれげぜでべぺ', O: 'オコソトノホモヨロヲゴゾドボポョォおこそとのほもよろをごぞどぼぽょ' };
    A.hanasu = function (s, omoi) {
      if (!live()) return; var t = 0, i, k, last = 'A', st = omoi ? .104 : .07, n = 0, r0 = omoi ? .84 : 1.06; for (i = 0; i < s.length && n < 26; i++) { var c = s[i]; if ('、。　「」'.indexOf(c) >= 0) { t += st * 1.7; continue; } if ('…・'.indexOf(c) >= 0) { t += st * 1.1; continue; } if (c === '？') continue; var m = 1, q = null; for (k in DAN) if (DAN[k].indexOf(c) >= 0) q = k; if (c === 'ー' || c === '〜') q = last; if (c === 'ン' || c === 'ん') q = 'U'; if (!q) { q = 'AIUEO'[c.charCodeAt(0) % 5]; m = 2; }
        while (m--) { var e = s.length - i < 4, up2 = s[s.length - 1] === '？' && e; hit('mu' + q, .8 + .2 * R01(), r0 * (1 + .07 * Math.sin(n * 1.3) + (up2 ? .2 : e ? -.10 : 0)), 0, t); last = q; t += st; n++; q = 'OIAEU'[(c.charCodeAt(0) >> 2) % 5]; } }
    };
    A.tick = function (dt, st) {
      if (!cx || !A.ready) return; var now = cx.currentTime, play = st.mode === 'play', ya = play && st.ya ? 1 : 0; tatT = Math.max(0, tatT - dt); duck = Math.max(0, duck - dt * 1.3); tomeru = Math.max(0, tomeru - dt);
      var ht = ya || tatT > 0 || st.ren > 1 ? 1 : st.hiku > .2 ? .55 : .12; heat += (ht - heat) * Math.min(1, dt * (ht > heat ? 2.4 : .45));
      if (cur) { roll(cur, now); for (var l in cur.lay) { var L = cur.lay[l]; if (L.y[3]) { var w = lev(L.y); if (Math.abs(w - L.w) > .01) { L.w = w; L.g.gain.setTargetAtTime(w, now, .3); } } } }
      old = old.filter(function (d) { if (now < d.gone) return true; d.src.slice().forEach(function (s) { try { s.stop(); } catch (_) { } }); d.out.disconnect(); d.wet.disconnect(); return false; });
      // 息を止めている間と、灯が残り一つの時は、胸の音が聞こえる。腹の中では、主の脈
      var mu = play && !st.cut ? (st.hara ? .72 : st.iki ? .8 : st.akari === 1 ? 1.15 : 0) : 0; if (mu) { mune -= dt; if (mune <= 0) { mune = mu; hit('myaku', st.hara ? .9 : st.iki ? .5 : .32, st.hara ? .8 : 1.05); } } else mune = 0;
      var q = sizu ? .4 : 1, hr = play && st.hara; slide('nami', W.nami.gain, hr ? 0 : (st.mode === 'dai' ? .2 : .13) * q * (ya ? .5 : 1), .4); slide('kaze', W.kaze.gain, (hr ? .03 : .05) * q, .6); slide('ya', W.ya.gain, ya ? .26 : 0, ya ? .05 : .1); slide('turu', W.turu.gain, play && st.hiku > .1 && !ya ? .03 + .09 * st.hiku * st.hiku : 0, .05);
      var iki = play && st.iki, m = A.mv * (1 - .4 * Math.min(1, duck)) * (sizu ? .45 : 1) * (tomeru > 0 ? .06 : 1) * (iki ? .55 : 1); slide('mus', mus.gain, m, tomeru > 0 ? .3 : .07); slide('musw', musw.gain, m * .5, tomeru > 0 ? .5 : .07); slide('mlp', mlp.frequency, iki ? 700 : ya ? 9000 : sizu ? 2600 : 18000, iki ? .05 : .2); slide('slow', slow.frequency, iki ? 5000 : 18000, .06);
    };
    A.FX = FX; A.LV = LV; A.EV = EV; A.UI = UI; return A;
  };
})(typeof window !== 'undefined' ? window : globalThis);

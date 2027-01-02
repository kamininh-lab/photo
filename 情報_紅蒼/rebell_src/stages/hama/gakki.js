// 楽器と音のもと。ぜんぶ計算で作る（外のファイルは 1 つも使わない）
//   三味線・琴はしばった弦の計算（はじいた雑音が、弦の長さで行ったり来たりする）、笛・鈴・太鼓・機の木の音は、波と雑音の重ね
(function (G) {
  'use strict';
  var T = G.HAMA = G.HAMA || {}, SR = 32000, PI2 = Math.PI * 2;
  function rnd(s) { return function () { s = (s * 16807) % 2147483647; return s / 1073741823.5 - 1; }; }
  function make(sec, f) { var n = Math.round(sec * SR), a = new Float32Array(n), i; for (i = 0; i < n; i++) a[i] = f(i / SR, i); return a; }
  function fade(a, x, y) { var n = a.length, p = Math.round(x * SR), q = Math.round(y * SR), i; for (i = 0; i < p && i < n; i++) a[i] *= i / p; for (i = 0; i < q && i < n; i++) a[n - 1 - i] *= i / q; return a; }
  function norm(a, p) { var m = 1e-9, i, n = a.length; for (i = 0; i < n; i++) { var v = Math.abs(a[i]); if (v > m) m = v; } m = (p || 1) / m; for (i = 0; i < n; i++) a[i] *= m; return a; }
  function hz(m) { return 440 * Math.pow(2, (m - 69) / 12); }
  /** 重ねる：[音, 何秒から, 大きさ, 速さ] … */
  function mix(sec) { var o = new Float32Array(Math.round(sec * SR)), k, i; for (k = 1; k < arguments.length; k++) { var q = arguments[k], a = q[0], s = Math.round((q[1] || 0) * SR), g = q[2] === undefined ? 1 : q[2], rt = q[3] || 1; for (i = 0; s + i < o.length; i++) { var x = i * rt, j = x | 0; if (j + 1 >= a.length) break; o[s + i] += (a[j] + (a[j + 1] - a[j]) * (x - j)) * g; } } return fade(o, 0, Math.min(.05, sec * .2)); }
  /** 山を 1 つ持ち上げる（胴の響き） */
  function yama(a, f, q, db) { var A = Math.pow(10, db / 40), w = PI2 * f / SR, al = Math.sin(w) / (2 * q), c = Math.cos(w), b0 = 1 + al * A, b1 = -2 * c, b2 = 1 - al * A, a0 = 1 + al / A, a1 = -2 * c, a2 = 1 - al / A, x1 = 0, x2 = 0, y1 = 0, y2 = 0, i; for (i = 0; i < a.length; i++) { var x = a[i], y = (b0 * x + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2) / a0; x2 = x1; x1 = x; y2 = y1; y1 = y; a[i] = y; } return a; }
  function low(a, f) { var k = 1 - Math.exp(-PI2 * f / SR), y = 0, i; for (i = 0; i < a.length; i++) { y += (a[i] - y) * k; a[i] = y; } return a; }
  function high(a, f) { var k = 1 - Math.exp(-PI2 * f / SR), y = 0, i; for (i = 0; i < a.length; i++) { y += (a[i] - y) * k; a[i] -= y; } return a; }
  /** 雑音を、動く高さ F(t) でこす。E(t) = 大きさ。md 0 = そのあたりだけ、1 = 高い所、2 = 低い所 */
  function kosu(sec, seed, F, q, E, md) { var r = rnd(seed), lo = 0, bd = 0; return make(sec, function (t) { var g = 2 * Math.sin(Math.PI * Math.min(.2, F(t) / SR)), h; lo += g * bd; h = r() - lo - q * bd; bd += g * h; return (md === 1 ? h : md === 2 ? lo : bd) * E(t); }); }
  /** どん：高さが f0 から f1 へ、すっと下がる */
  function don(sec, f0, f1, k, d) { return fade(make(sec, function (t) { return Math.sin(PI2 * (f1 * t + (f0 - f1) / k * (1 - Math.exp(-k * t)))) * Math.exp(-d * t); }), .0006, Math.min(.08, sec * .3)); }
  /** 倍音の重ね：[何倍, 大きさ, 消える速さ] */
  function kane(f, sec, L) { var n = L.length; return fade(make(sec, function (t) { var s = 0, i; for (i = 0; i < n; i++) if (f * L[i][0] < SR * .47) s += Math.sin(PI2 * f * L[i][0] * t) * L[i][1] * Math.exp(-L[i][2] * t); return s; }), .0008, .04); }

  /** 弦。br = はじき方の明るさ、t60 = 消えるまで、pk = はじく所、b = 弦のにぶさ、mage = はじめの高さのずれ（半音） */
  function gen(f, sec, o) {
    var n = Math.round(sec * SR), a = new Float32Array(n), P = SR / f - o.b, L = Math.floor(P - .1), fr = P - L, C = (1 - fr) / (1 + fr), d = new Float32Array(L), r = rnd(o.sd || 11), i, y = 0, p = 0, x1 = 0, ax = 0, ay = 0, g = Math.pow(.001, 1 / (f * o.t60)), e = new Float32Array(L), m = 0, k = Math.max(1, Math.round(L * o.pk)); for (i = 0; i < L; i++) { y += (r() - y) * o.br; e[i] = y; m += y; } m /= L; for (i = 0; i < L; i++) d[i] = (e[i] - m) - .85 * (e[(i + L - k) % L] - m);
    for (i = 0; i < n; i++) { var x = d[p], z = g * ((1 - o.b) * x + o.b * x1); x1 = x; var w = C * z + ax - C * ay; ax = z; ay = w; d[p] = w; if (++p >= L) p = 0; a[i] = x; } return norm(a);
  }
  /** 高さを、はじめだけ少しずらす（弦をはじいた時のゆがみ） */
  function mage(a, c, k) { var o = new Float32Array(a.length), x = 0, i; for (i = 0; i < a.length; i++) { var j = x | 0; if (j + 1 >= a.length) break; o[i] = a[j] + (a[j + 1] - a[j]) * (x - j); x += 1 + c * Math.exp(-k * i / SR); } return o; }

  var INS = {
    // 三味線（奄美の、細い弦と細い竹のばち）：皮を打つ音がまざる、明るくて短い音
    sami: { step: 3, make: function (f) { var s = Math.min(1.5, 1.05 + 60 / f), a = mage(gen(f, s, { br: .85, t60: .95, pk: .13, b: .30, sd: 17 }), .010, 30); a = yama(yama(yama(a, 620, 1.1, 5), 1700, 1.4, 7), 3300, 1.8, 5); a = high(a, 170); norm(a); var i; for (i = 0; i < a.length; i++) a[i] = Math.tanh(a[i] * 2.1); return norm(fade(mix(s, [a, 0, 1], [norm(kosu(.05, 5, function () { return 1150; }, .7, function (t) { return Math.exp(-t * 120); })), 0, .42], [don(.10, 330, 215, 60, 42), 0, .34]), .0006, .08), .9); } },
    // 三線：蛇の皮の胴。太めの絹のような弦を、つめで弾く。三味線より、まるくて、あたたかい
    san: { step: 3, make: function (f) { var s = Math.min(1.7, 1.15 + 70 / f), a = mage(gen(f, s, { br: .62, t60: 1.15, pk: .19, b: .36, sd: 23 }), .008, 26); a = yama(yama(yama(a, 430, 1.0, 6), 1050, 1.3, 5), 2500, 1.8, 3); a = high(a, 120); norm(a); var i; for (i = 0; i < a.length; i++) a[i] = Math.tanh(a[i] * 1.5); return norm(fade(mix(s, [a, 0, 1], [norm(kosu(.04, 5, function () { return 800; }, .7, function (t) { return Math.exp(-t * 130); })), 0, .30], [don(.12, 250, 165, 60, 38), 0, .30]), .0006, .08), .9); } },
    // 琴：まるく、長い
    koto: { step: 3, make: function (f) { var s = 2.3, a = mage(gen(f, s, { br: .42, t60: 2.6, pk: .22, b: .42, sd: 29 }), .006, 14); a = yama(yama(a, 340, 1, 3), 1150, 1.2, 3); return norm(fade(mix(s, [norm(a), 0, 1], [norm(kosu(.03, 9, function () { return 2600; }, .8, function (t) { return Math.exp(-t * 190); })), 0, .16]), .001, .3), .9); } },
    // 笛：息の音と、おくれてかかるゆれ。はじめに、下からすくう
    fue: { step: 3, len: 2.8, make: function (f) { var r = rnd(31), q = 0, w = 0, ph = 0, s = 2.8, g = 2 * Math.sin(Math.PI * Math.min(.2, f * 1.02 / SR)); return norm(fade(make(s, function (t) { var v = Math.min(1, Math.max(0, (t - .28) / .5)), k = 1 - .030 * Math.exp(-t * 26) + .0062 * v * Math.sin(PI2 * 5.3 * t), h = r(); ph += PI2 * f * k / SR; w += g * q; q += g * (h - w - .22 * q); var e = Math.min(1, t / .045), br = (.9 * Math.exp(-t * 20) + .13); return e * ((Math.sin(ph) + .36 * Math.sin(2 * ph + .4) + .21 * Math.sin(3 * ph + 1) + .11 * Math.sin(4 * ph) + .06 * Math.sin(5 * ph + 2) + .03 * Math.sin(6 * ph)) * (.9 + .1 * v * Math.sin(PI2 * 5.3 * t + 1)) + q * br * .62 + h * (.02 + .10 * Math.exp(-t * 34))); }), .004, .3), .8); } },
    // 土笛：まるくて、うす暗い
    tuti: { step: 4, len: 2.0, make: function (f) { var r = rnd(41), q = 0, w = 0, ph = 0, g = 2 * Math.sin(Math.PI * Math.min(.2, f / SR)); return norm(fade(make(2.0, function (t) { var v = Math.min(1, Math.max(0, (t - .2) / .4)), k = 1 - .05 * Math.exp(-t * 34) + .005 * v * Math.sin(PI2 * 4.6 * t), h = r(); ph += PI2 * f * k / SR; w += g * q; q += g * (h - w - .3 * q); return Math.min(1, t / .03) * (Math.sin(ph) + .08 * Math.sin(2 * ph) + .11 * Math.sin(3 * ph) + q * (.1 + .7 * Math.exp(-t * 30))); }), .003, .25), .8); } },
    // 指笛：高くて、すべり上がる
    yubi: { step: 5, len: .5, make: function (f) { var ph = 0, r = rnd(43); return norm(fade(make(.46, function (t) { var k = t < .10 ? .80 + 2.0 * t : t < .30 ? 1 : 1 - .9 * (t - .30); ph += PI2 * f * k / SR; return Math.sin(ph) + .12 * Math.sin(2 * ph) + .10 * r(); }), .012, .12), .7); } },
    // 低い弦（80 年代のゲームの基板の音。波を波でゆする）
    hiku: { step: 4, make: function (f) { return norm(fade(make(1.3, function (t) { var e = Math.exp(-t * 2.6), i = 1.9 * Math.exp(-t * 9) + .35; return e * (.62 * Math.sin(PI2 * f * t + i * Math.sin(PI2 * f * t)) + .62 * Math.sin(PI2 * 2 * f * t + .8 * i * Math.sin(PI2 * f * t)) + .16 * Math.sin(PI2 * 3 * f * t)); }), .002, .12), .9); } },
    // 木琴：ころん、と短い
    moku: { step: 4, make: function (f) { return norm(mix(.75, [kane(f, .75, [[1, 1, 8], [2.0, .10, 14], [3.93, .34, 24], [9.2, .10, 60]]), 0, 1], [norm(kosu(.02, 13, function () { return 1900; }, .6, function (t) { return Math.exp(-t * 260); })), 0, .16]), .9); } },
    // 小さい鉄琴（結びの曲と、ほどける音の芯）
    suzu: { step: 4, make: function (f) { return norm(kane(f, 1.9, [[1, 1, 2.7], [2.005, .16, 4], [3.01, .10, 6], [4.05, .24, 9], [5.43, .08, 14], [9.7, .05, 30]]), .85); } },
    // 四角い波（ゲームの基板のこまかい音）
    kaku: { step: 4, make: function (f) { var N = Math.min(24, Math.floor(SR * .45 / f)), c = [], i; for (i = 1; i <= N; i++) c.push(Math.sin(Math.PI * i * .25) / i * Math.exp(-i * i / (N * N) * 1.6)); return norm(fade(make(.42, function (t) { var s = 0, i, x = PI2 * f * t; for (i = 0; i < N; i++) s += c[i] * Math.cos((i + 1) * x); return s * Math.exp(-t * 9); }), .002, .05), .8); } },
    // 手回しのオルゴール：細い鉄の歯を、ぜんまいの筒がはじく
    orug: { step: 4, make: function (f) { return norm(mix(1.9, [kane(f, 1.9, [[1, 1, 2.1], [2.006, .20, 4.2], [3.02, .09, 7], [5.41, .15, 15], [8.16, .06, 28]]), 0, 1], [norm(kosu(.016, 33, function () { return 3400; }, .7, function (t) { return Math.exp(-t * 320); })), 0, .14], [don(.05, 240, 180, 60, 70), 0, .10]), .85); } },
    // 弓の弦（歌う弦）。立ち上がりが早く、おくれて ゆれる
    yumi: { step: 3, len: 3.0, make: function (f) { var P = [0, 0, 0], D = [.9968, 1, 1.0034], a = make(3.0, function (t) { var v = Math.min(1, Math.max(0, (t - .22) / .4)), k = 1 + .0052 * v * Math.sin(PI2 * 5.4 * t) - .010 * Math.exp(-t * 30), s = 0, j, i; for (j = 0; j < 3; j++) { P[j] += PI2 * f * D[j] * k / SR; for (i = 1; i <= 9 && f * i < 7000; i++) s += Math.sin(P[j] * i + i * 1.3 * j) / i * Math.exp(-i * .20); } return s * (.94 + .06 * v * Math.sin(PI2 * 5.4 * t + 1)); }); a = yama(yama(low(a, 3600), 520, 1.1, 3), 2300, 1.3, 3); return norm(fade(a, .055, .35), .75); } },
    // 高さのある風：塔のすきまや、暗い沖を ぬける
    kaze: { step: 6, len: 5.4, make: function (f) { var r = rnd(53), q = 0, w = 0, q2 = 0, w2 = 0; return norm(fade(make(5.4, function (t) { var g = 2 * Math.sin(Math.PI * Math.min(.2, f * (1 + .012 * Math.sin(PI2 * .31 * t)) / SR)), g2 = 2 * Math.sin(Math.PI * Math.min(.2, f * 1.5 / SR)), h = r(); w += g * q; q += g * (h - w - .035 * q); w2 += g2 * q2; q2 += g2 * (h - w2 - .05 * q2); return (q + .32 * q2) * (.72 + .28 * Math.sin(PI2 * .23 * t + 1)); }), 1.3, 1.5), .7); } },
    // 弓の弦のひろがり
    nobe: { step: 4, len: 5.2, make: function (f) { var a = make(5.2, function (t) { var s = 0, i, k, F = [f * .9965, f, f * 1.0037]; for (k = 0; k < 3; k++) for (i = 1; i <= 7 && F[k] * i < 5200; i++) s += Math.sin(PI2 * F[k] * i * t + i * 1.7 * k) / i * Math.exp(-i * .36); return s * (.86 + .14 * Math.sin(PI2 * .7 * t)); }); return norm(fade(low(a, 1500), .5, 1.1), .7); } }
  };
  // 打つ物（高さを持たない）
  var UTU = {
    // チジン（奄美の太鼓。くさびで皮をしめる）：低い「トン」と、ふちの「カッ」
    ton: function () { return norm(mix(.42, [don(.42, 285, 168, 34, 11), 0, 1], [norm(kosu(.05, 3, function () { return 900; }, .8, function (t) { return Math.exp(-t * 95); })), 0, .38], [don(.2, 520, 372, 40, 26), 0, .24])); },
    ten: function () { return norm(mix(.26, [don(.26, 440, 296, 44, 20), 0, 1], [norm(kosu(.04, 6, function () { return 1700; }, .8, function (t) { return Math.exp(-t * 130); })), 0, .45])); },
    ka: function () { return norm(mix(.12, [kane(1, .12, [[940, 1, 55], [1530, .6, 75], [2650, .3, 110]]), 0, 1], [norm(kosu(.02, 8, function () { return 3200; }, .7, function (t) { return Math.exp(-t * 300); })), 0, .4])); },
    dodon: function () { return norm(mix(.95, [don(.95, 128, 58, 20, 5.2), 0, 1], [norm(kosu(.08, 4, function () { return 520; }, .8, function (t) { return Math.exp(-t * 55); })), 0, .5])); },
    // 機の木わくを打ちこむ音と、杼がすべる「カラリ」
    waku: function () { return norm(mix(.28, [kane(1, .28, [[176, 1, 22], [410, .7, 34], [760, .4, 50], [1380, .16, 80]]), 0, 1], [norm(kosu(.05, 12, function () { return 700; }, .7, function (t) { return Math.exp(-t * 90); })), 0, .5])); },
    hi: function () { return norm(mix(.17, [norm(kosu(.15, 14, function (t) { return 1500 + 5200 * t; }, .5, function (t) { return Math.sin(Math.PI * Math.min(1, t / .13)) * (1 - t * 4); })), 0, .5], [kane(1, .06, [[1240, 1, 80], [2100, .6, 110]]), .105, .9])); },
    sasa: function () { return norm(high(kosu(.07, 15, function () { return 6000; }, .9, function (t) { return Math.min(1, t * 260) * Math.exp(-t * 62); }, 1), 3000)); },
    // 荷あげ場の鉄：クレーンの当たる音と、歯車のきざみ
    kan: function () { return norm(mix(.42, [kane(1, .42, [[412, 1, 13], [1127, .72, 17], [1786, .5, 24], [2741, .34, 32], [4213, .2, 50]]), 0, 1], [norm(kosu(.03, 18, function () { return 2600; }, .7, function (t) { return Math.exp(-t * 190); })), 0, .6], [don(.12, 240, 130, 50, 30), 0, .4])); },
    hagu: function () { return norm(mix(.045, [kane(1, .045, [[1830, 1, 150], [3120, .6, 190]]), 0, 1], [norm(kosu(.014, 19, function () { return 4300; }, .7, function (t) { return Math.exp(-t * 330); })), 0, .7])); },
    // しずく：ぽちょん
    sizu: function () { return norm(mix(.34, [fade(make(.17, function (t) { return Math.sin(PI2 * (610 * t + 2500 * t * t)) * Math.exp(-t * 27); }), .0015, .04), 0, 1], [fade(make(.14, function (t) { return Math.sin(PI2 * (930 * t + 3300 * t * t)) * Math.exp(-t * 34); }), .0015, .04), .085, .42])); },
    // 拍子木
    ki: function () { return norm(mix(.34, [kane(1, .3, [[1870, 1, 17], [2790, .7, 21], [4120, .4, 34], [5600, .15, 60]]), 0, 1], [norm(kosu(.012, 16, function () { return 4200; }, .6, function (t) { return Math.exp(-t * 400); })), 0, .5])); }
  };

  /** 夜の虫（輪にする）。鈴虫の「りいん」と、こおろぎの「ころころ」、遠くの群れ */
  function musi(sec, seed) {
    var r = rnd(seed), o = new Float32Array(Math.round(sec * SR)), k, i; function u() { return Math.abs(r()); }
    for (k = 0; k < 5; k++) { var t0 = u() * sec, f = 4050 + 420 * u(), g = .25 + .5 * u(), n = 3 + (u() * 3 | 0), j; for (j = 0; j < n; j++) { var s = Math.round((t0 + j * .92) * SR), L = Math.round(.72 * SR); for (i = 0; i < L; i++) { var x = i / L, e = Math.pow(Math.sin(Math.PI * Math.min(1, x * 1.02)), .7) * (.35 + .65 * x); o[(s + i) % o.length] += g * e * Math.sin(PI2 * f * i / SR) * (.55 + .45 * Math.sin(PI2 * 27 * i / SR)); } } }
    for (k = 0; k < 6; k++) { var c0 = u() * sec, ff = 3300 + 700 * u(), gg = .16 + .3 * u(), m = 6 + (u() * 7 | 0); for (j = 0; j < m; j++) { s = Math.round((c0 + j * .062) * SR); for (i = 0; i < 1300; i++) o[(s + i) % o.length] += gg * Math.sin(Math.PI * i / 1300) * Math.sin(PI2 * (ff - j * 12) * i / SR); } }
    var n1 = kosu(sec, seed + 7, function () { return 5200; }, .28, function (t) { return .10 + .035 * Math.sin(PI2 * t * 2 / sec) + .03 * Math.sin(PI2 * t * 5 / sec); }), m1 = Math.round(.4 * SR); for (i = 0; i < o.length; i++) { var kk = i < m1 ? i / m1 : i > o.length - m1 ? (o.length - i) / m1 : 1; o[i] += n1[i] * (.6 + .4 * kk); } return norm(o, .8);
  }
  /** 森のフクロウ（リュウキュウコノハズク）：「コホッ」 */
  function kohu() { var p = 0; return norm(low(fade(make(.62, function (t) { var a = t < .13 ? t / .13 : 0, b = t > .22 && t < .56 ? (t - .22) / .34 : 0, f = a ? 690 : 640 + 40 * Math.sin(Math.PI * b); p += PI2 * f / SR; return Math.sin(p) * (a ? .5 * Math.sin(Math.PI * a) : b ? Math.pow(Math.sin(Math.PI * b), .8) : 0); }), .004, .02), 1600), .8); }

  /** 川ぐちと港の水（輪にする）。寄せては返す、低いざわめきと、くいに当たる「ちゃぷ」 */
  function nami(sec, seed) {
    var r = rnd(seed), k, i; function u() { return Math.abs(r()); } function yose(t, n, p) { var x = (t / sec * n + p) % 1; return Math.pow(Math.sin(Math.PI * Math.pow(x, .7)), 2); }
    var a = kosu(sec, seed + 1, function (t) { return 330 + 160 * yose(t, 2, 0); }, .55, function (t) { return .30 + .55 * yose(t, 2, 0); }, 2), b = kosu(sec, seed + 2, function (t) { return 1500 + 900 * yose(t, 2, .12); }, .5, function (t) { return .02 + .16 * yose(t, 2, .12); }); for (i = 0; i < a.length; i++) a[i] += b[i];
    for (k = 0; k < 9; k++) { var s = Math.round(u() * (sec - .4) * SR), f = 260 + 380 * u(), g = .10 + .22 * u(), L = Math.round((.07 + .06 * u()) * SR); for (i = 0; i < L; i++) { var t = i / SR; a[s + i] += g * Math.sin(Math.PI * i / L) * Math.sin(PI2 * (f * t + f * 3.2 * t * t)); } }
    var m1 = Math.round(.35 * SR), n = a.length; for (i = 0; i < m1; i++) { a[i] *= i / m1; a[n - 1 - i] *= i / m1; } return norm(a, .8);
  }
  /** 朝の小鳥。0 = 高い所で、ころころ下りる長い声、1 = 近くの、短いさえずり、2 = 二つの声のかけあい */
  function tori(no) {
    var L = no === 0 ? [[0, .13, 2900, 3150], [.17, .07, 3000, 2850], [.26, .07, 2880, 2740], [.35, .07, 2760, 2620], [.44, .07, 2640, 2500], [.53, .07, 2520, 2390], [.62, .08, 2400, 2280], [.72, .16, 2300, 2050]] : no === 1 ? [[0, .06, 4100, 5000], [.10, .05, 4800, 4300], [.19, .10, 3900, 4700], [.40, .05, 4500, 5100], [.48, .05, 5000, 4400], [.56, .12, 4200, 3700]] : [[0, .20, 2500, 2520], [.26, .09, 3100, 2900], [.38, .16, 2700, 3000], [.78, .16, 3300, 3280], [.98, .08, 3700, 3500], [1.10, .20, 3300, 2900]], sec = L[L.length - 1][0] + .5, o = new Float32Array(Math.round(sec * SR));
    L.forEach(function (e, q) { var s = Math.round(e[0] * SR), n = Math.round(e[1] * SR), p = 0, i; for (i = 0; i < n; i++) { var x = i / n, f = e[2] + (e[3] - e[2]) * x + (no === 1 ? 240 : 70) * Math.sin(PI2 * 34 * i / SR); p += PI2 * f / SR; o[s + i] += (.62 + .38 * Math.sin(q * 2.1 + 1)) * Math.pow(Math.sin(Math.PI * x), .8) * (Math.sin(p) + .10 * Math.sin(2 * p)); } }); return norm(o, .8);
  }

  T.GAKKI = { SR: SR, INS: INS, UTU: UTU, musi: musi, kohu: kohu, nami: nami, tori: tori, kit: { rnd: rnd, make: make, fade: fade, norm: norm, hz: hz, mix: mix, yama: yama, low: low, high: high, kosu: kosu, don: don, kane: kane, gen: gen } };
})(typeof window !== 'undefined' ? window : globalThis);

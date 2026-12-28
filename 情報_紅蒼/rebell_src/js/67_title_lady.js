// 題の画面: 青い月の前の少女（2026-12-28 の要望「青い月・赤い月の影をもっと迫力ある陰にしてほしい」）。名前は出さない。
//   見る人に感じてほしいこと = 嵐のなかで、ひとりだけ揺らがない静けさ。
//   形は、このみさんの設定カードと「青月と紅月の背中合わせ決戦」に合わせる: 腰より長い髪（外へはねる毛束、緑のすじ）、高いえり、短いケープ、ベルト、とがった すその長いスカート、長い靴。
//   動きは、ドット絵の「浮遊」（12〜15 コマ）と「三日月」（64〜67 コマ）から。龍と同じ 32 拍でひとまわり:
//     龍のはばたきと ほえる声の風で、髪とスカートがなびく → 龍が去ると、こちらへ少し顔を向け、手の上に三日月をともす。光の帯が体をめぐり、青い月が答えて、2 拍ごとに光の輪を広げる → 龍がもどると、また紅い月を見上げる。
//   R.MoonLady.pose(b) … 67_title_dragon.js と同じ使い方
(function () {
  'use strict';
  var R = window.REBELL, M = R.Mesh, V = M.V, PI = Math.PI, LOOP = 32, DEG = PI / 180;
  function mid(t) { return t < 0 ? 0 : t > 1 ? 1 : t; }
  function rnd(n) { n = Math.imul(n ^ 0x2545f491, 0x9e3779b1); n ^= n >>> 15; n = Math.imul(n, 0x85ebca6b); n ^= n >>> 13; return (n >>> 0) / 4294967296; }

  // 体の向き yaw, 頭の向き yaw, 頭の上げ pit, 頭のかしげ, 右手を上げる 0〜1, 目の光 0〜1, 三日月 0〜1
  var POSE = M.track(LOOP, [[0, 146, 168, 9, 0, 0, 0, 0], [6, 144, 170, 6, -2, 0, 0, 0], [11.5, 145, 168, 11, 0, 0, 0, 0], [13, 150, 172, -5, 3, 0.05, 0, 0], [16, 148, 170, 0, 2, 0.04, 0, 0], [18, 150, 176, 6, 0, 0, 0, 0], [20.4, 144, 164, 2, 0, 0.12, 0, 0],
    [22.4, 136, 132, 0, -5, 0.92, 0.5, 0.9], [23.4, 134, 126, -1, -6, 1, 1, 1], [25.6, 136, 130, 0, -5, 0.97, 0.7, 1], [28.4, 143, 162, 9, 0, 0.45, 0, 0.35], [30, 146, 168, 11, 0, 0.08, 0, 0]]);
  var AT = [812, 428, 0.88];      // 足もとの高さ（画面の x・y）と大きさ
  var TORSO = [[190, 21, 15.5, -1], [208, 25.5, 18, -1], [224, 24, 17, -1], [240, 18.6, 13.6, 0], [253, 16, 12.2, 1], [268, 17.6, 13.6, 1.6], [284, 20, 15.6, 3], [298, 21, 16.4, 3.6], [312, 22.4, 13.6, 1.6], [322, 20, 10.4, 0], [330, 10.4, 8.2, 0], [339, 6, 6.2, 1.5], [350, 5.8, 6.2, 3]];      // [高さ, 横, 奥行き, 前へ]
  var SKULL = [[0, 3, 11.8, 6], [2, 5.6, 14.7, 1], [5, 8.8, 14.2, -5], [7.6, 10.8, 15.6, -9], [9, 11.6, 15.1, -11], [10.4, 12.4, 16, -12.6], [12.6, 13.4, 15.3, -14.6], [15.2, 14.6, 18.7, -16.4], [18, 15.6, 16.8, -18], [21.4, 16.4, 15.2, -19.4], [27, 17.2, 16, -20.8], [33, 17.4, 16.4, -21], [41, 15.6, 12.6, -18.4], [49, 9.4, 4.6, -11]];      // あごから頭の上へ: [高さ, 横, 前, 後ろ]。あご・くちびる・鼻・ひたいの線が、横顔の影に出る
  var CAP = [[6, 11, -8, -17], [14, 15.6, -4, -21.4], [22, 18.4, 0.5, -24.6], [30, 19.8, 5.4, -26], [36, 19.6, 16, -25.4], [42, 18, 16.4, -23.4], [48, 14.6, 11.8, -19], [54, 8, 3.4, -11.6]];      // 髪でふくらんだ頭（顔のところは空ける）
  var OVAL = M.cut(12), ROUND = M.cut(7), shape = null, qp = new Float64Array(7), wind = [0.985, 0, -0.17];
  var lit = { eye: [[0, 0, 0, 0], [0, 0, 0, 0]], hand: [0, 0, 0, 0] }, light = { haze: 0, hide: 0, off: false, k: 1, x: 742, y: 262, blue: 1 };

  // 髪: 毛束（根もとが広く、先が細い）と、ほつれ毛。[頭のまわりの角度（0 = 前、180 = 後ろ）, 高さ, 長さ, 太さ, 緑か, 扇の中の場所 -1（下）〜1（上）, 先のはね]
  var LOCK = (function () {
    var L = [], i, a, f, n = 25; for (i = 0; i < n; i++) { f = i / (n - 1) * 2 - 1; a = 180 + (i % 5 - 2) * 34 + 16 * (rnd(i * 3) - 0.5); L.push([a, 18 + (f + 1) * 15.5, 205 + 62 * rnd(i * 5 + 2) - 26 * Math.abs(f), 8.5 + 6.5 * rnd(i * 7 + 3), i % 6 === 3 ? 0.4 : 0, f, 0.35 + 1.1 * rnd(i * 9 + 4)]); }
    for (i = 0; i < 30; i++) { f = rnd(i * 23 + 8) * 2.3 - 1.15; L.push([180 + (rnd(i * 3 + 50) - 0.5) * 190, 16 + (f + 1.15) * 14, 180 + 112 * rnd(i * 5 + 52), 1.5 + 1.3 * rnd(i), i % 4 === 1 ? 1 : 0, f, 0.2 + 2 * rnd(i * 9 + 54)]); }
    return L;
  })();
  var BANG = [[-52, 36, 24, 3.6], [-36, 39, 20, 3.8], [-20, 41, 19, 3.8], [-6, 42, 17, 3.8], [8, 42, 18, 3.8], [22, 41, 20, 3.8], [38, 39, 22, 3.8], [54, 36, 27, 3.8], [-96, 28, 70, 4], [80, 30, 62, 3.4], [98, 27, 92, 4.4]];      // 前髪と、顔の横の束: [角度, 高さ, 長さ, 太さ]

  function pose(b, over) {
    var S = shape || (shape = new M.Shape(4200)), q = POSE(b, qp), t = b * 0.625, i, j, p, now, was, d, sd, e;      // t = 秒（1 拍 = 0.625 秒）
    if (over) over(q);
    var g = R.MoonDragon ? R.MoonDragon.gust(b - 0.55) : 0, w = Math.min(1.35, 0.40 + 0.08 * Math.sin(b * PI / 8) + 0.04 * Math.sin(b * PI * 0.75) + 0.62 * g);      // 龍の風は、少しおくれて届く
    S.begin();
    var O = M.at(AT[0], AT[1] + 5 * Math.sin(t * 0.85), AT[2]), lean = 4 * w, B = M.basis(q[0], 0, 0), F = B.f, U = [0, 1, 0], Z = B.s;
    function at(a, y, c) { var k = (y - 200) * 0.0021 * lean; return [O[0] + F[0] * a + Z[0] * c + k * 1.8 - Math.pow((y - 230) / 100, 2) * 2.2, O[1] + y, O[2] + F[2] * a + Z[2] * c]; }      // 体の中の場所: 前へ a、高さ y、右へ c。体は、ゆるい弓なり
    var breathe = 1 + 0.016 * Math.sin(t * 1.9);

    // ---- 胴と首
    for (i = 0, was = -1; i < TORSO.length; i++) { e = TORSO[i]; now = S.ring(at(e[3], e[0], 0), Z, F, e[1], e[2] * (i > 5 && i < 9 ? breathe : 1), OVAL, 4, 0); if (was >= 0) S.skin(was, now, 12); was = now; }
    // ---- 頭と、髪でふくらんだ所
    var Hd = M.basis(q[1], q[2], q[3]), hf = Hd.f, hu = Hd.u, hs = Hd.s, neck = at(3, 347, 0);
    function hp(a, y, c) { return [neck[0] + hf[0] * a + hu[0] * y + hs[0] * c, neck[1] + hf[1] * a + hu[1] * y + hs[1] * c, neck[2] + hf[2] * a + hu[2] * y + hs[2] * c]; }
    [SKULL, CAP].forEach(function (T, n) { for (i = 0, was = -1; i < T.length; i++) { e = T[i]; now = S.ring(hp((e[2] + e[3]) / 2, e[0], 0), hs, hf, e[1], (e[2] - e[3]) / 2, OVAL, 4, 0); if (was >= 0) S.skin(was, now, 12); was = now; } S.tip(was, 12, hp(-3, n ? 57 : 52, 0), hu, 4, 0); });
        for (sd = -1; sd < 2; sd += 2) { e = mid((hf[2] + hs[2] * sd * 0.5 - 0.10) * 3) * q[5]; p = hp(15.4, 22.6, sd * 7.2); S.horn(p, V.sum(hs, sd, hu, 0.20, hf, -0.22), [0, 0, 0], 1.25, 4.6, 1, 9, hu); for (i = 1; i < 6; i++) S.v[(S.n - i) * M.STRIDE + 9] = e; lit.eye[sd < 0 ? 0 : 1] = [p[0] + hs[0] * sd * 2, p[1], p[2], e]; }
    // ---- えり（高く立つ）と、短いケープ
    var G = [], n = 16, a, r, c0 = at(1.5, 329, 0); for (j = 0; j <= 2; j++) for (i = 0; i <= n; i++) { a = (30 + i / n * 300) * DEG; r = 7.8 + j * 1.4 + (i === 0 || i === n ? 1.4 * j : 0); push(G, [c0[0] + (F[0] * Math.cos(a) + Z[0] * Math.sin(a)) * r, c0[1] + j * 9 - 2, c0[2] + (F[2] * Math.cos(a) + Z[2] * Math.sin(a)) * r]); } S.sheet(G, n, 2, 4, false, 0);
    G = []; n = 26; var m = 7; for (i = 0; i <= n; i++) { a = (22 + i / n * 316) * DEG; e = [F[0] * Math.cos(a) + Z[0] * Math.sin(a), 0, F[2] * Math.cos(a) + Z[2] * Math.sin(a)]; hang(G, i, n, m, [c0[0] + e[0] * 10, c0[1] + 1, c0[2] + e[2] * 10], e, 66 + 10 * Math.pow(Math.abs(i / n * 2 - 1), 3) + 9 * tooth(i / n * 4), 1.62, 0.30, w, t, i * 0.45, 0.85); } weave(S, G, n, m);
    // ---- ベルト
    for (i = 0, was = -1; i < 2; i++) { now = S.ring(at(0.6, 240 + i * 10, 0), Z, F, 19.6 - i * 1.4, 14.8 - i * 1, OVAL, 2, 0); if (was >= 0) S.skin(was, now, 12); was = now; }
    // ---- 足。つま先を下げて、浮いている。片ひざを、ほんの少し前へ
    var k1 = 1.5 * Math.sin(t * 0.85 + 0.6); leg(S, at, -1, [0, 200, 9], [3, 112, 7.4], [-4, 30, 6], [7, 0, 6]); leg(S, at, 1, [0, 200, 9.5], [17 + k1, 118, 8], [-15 + k1, 46, 6.6], [-11 + k1, 14, 6.6]);
    // ---- スカート: 外がわ（とがった すそ、右前にスリット）と、内がわ
    skirt(S, at, F, Z, w, t, 36, 92, 74, 6, 0.0, 1); skirt(S, at, F, Z, w * 0.9, t + 3.1, 26, 112, 34, 9, 1.1, 0.72);
    // ---- 腕。右手は前へ上げて、手のひらに三日月。左手は、体のわきで風を受ける
    var ra = q[4], sh = at(0, 316, 20.5), v = V.unit(V.mix(V.sum(F, 0.02, U, -1, Z, 0.30), V.sum(F, 0.86, U, -0.22, Z, 0.42), ra)), el = V.add(sh, v, 50), v2 = V.unit(V.mix(V.sum(F, 0.36, U, -1, Z, 0.16), V.sum(F, 0.90, U, 0.44, Z, -0.02), ra)), wr = V.add(el, v2, 45); arm(S, sh, el, wr, V.unit(V.mix(v2, V.sum(F, 0.9, U, 0.05, Z, 0.1), ra * 0.8)), V.unit(V.mix(F, U, ra)), Z, 1, ra);
    lit.hand = [wr[0] + v2[0] * 16, wr[1] + 44 + 2.5 * Math.sin(t * 1.7), wr[2] + v2[2] * 16, q[6]];
    sh = at(0, 316, -20.5); v = V.unit(V.sum(F, -0.12, U, -1, Z, -0.46 - 0.10 * w)); el = V.add(sh, v, 50); v2 = V.unit(V.sum(F, 0.30, U, -1, Z, -0.42 - 0.20 * w)); wr = V.add(el, v2, 45); arm(S, sh, el, wr, V.unit(V.sum(F, 0.2, U, -0.8, Z, -0.8)), F, Z, -1, 0.4);
    // ---- 髪
    for (i = 0; i < LOCK.length; i++) lock(S, i, LOCK[i], hp, hf, hu, hs, w, t, i < 25 ? 14 : 11);
    for (i = 0; i < BANG.length; i++) bang(S, i, BANG[i], hp, hf, hu, hs, w, t);
    // ---- 光: 三日月の陣と、体をめぐる帯と、舞う花びら
    var c = lit.hand, z = 42 * (0.45 + 0.55 * q[6]); G = []; for (i = 0; i < 4; i++) push(G, [c[0] + (i & 1 ? z : -z), c[1] + (i & 2 ? z : -z), c[2]]); S.sheet(G, 1, 1, 8, true, q[6] * (0.9 + 0.1 * Math.sin(t * 5)));
    for (i = 0; i < 4; i++) sash(S, O, i, t, q[6]); petals(S, t); light.wind = w; return S.end();
  }
  function push(G, p) { G.push(p[0], p[1], p[2]); }
  function tooth(x) { x -= Math.floor(x); return 1 - Math.abs(x * 2 - 1); }      // とがった山の形 0〜1

  // 布の 1 すじ: 上のふちから下へ、重さ・広がり・風で向きを変えながら たらす。G は [横 i][縦 j] の順にためておき、weave で面にする
  function hang(G, i, n, m, p, out, len, flare, hold, w, t, ph, k) {
    var j, s, d, lee = out[0] * wind[0] + out[2] * wind[2], st = len / m, x, y; G[i] = [p];
    for (j = 1; j <= m; j++) {
      s = j / m; x = Math.sin(t * 6.1 - s * 4.6 + ph) * 0.20 * s * (0.30 + w) + Math.sin(t * 9.7 - s * 7.5 + ph * 1.9) * 0.08 * s * w; y = w * (0.50 + 0.50 * lee) * (hold + (1 - hold) * s) * 1.6 * k;      // 風下がわほど、大きくあおられる
      d = V.unit([out[0] * flare * (0.34 - 0.16 * s) * (1 + Math.min(0, lee) * 0.8 * Math.min(1, w)) + wind[0] * y + x * out[0], -1 + 0.30 * y * s + Math.sin(t * 4.3 - s * 5.2 + ph) * 0.20 * w * s, out[2] * flare * (0.34 - 0.16 * s) + wind[2] * y + x * out[2]]); p = V.add(p, d, st); G[i].push(p);
    }
  }
  function weave(S, G, n, m) { var o = [], i, j; for (j = 0; j <= m; j++) for (i = 0; i <= n; i++) push(o, G[i][j]); S.sheet(o, n, m, 4, false, 1); }
  function skirt(S, at, F, Z, w, t, n, len, dip, teeth, ph, k) {
    var G = [], i, a, e, c = at(0.6, 244, 0), m = 11, x, h; for (i = 0; i <= n; i++) {
      x = i / n; a = (40 + x * 340) * DEG; e = [F[0] * Math.cos(a) + Z[0] * Math.sin(a), 0, F[2] * Math.cos(a) + Z[2] * Math.sin(a)]; h = 1 + 0.08 * Math.sin(a * 9 + ph);
      hang(G, i, n, m, [c[0] + e[0] * 18.8 * h, c[1], c[2] + e[2] * 14.6 * h], e, len + dip * Math.pow(tooth(x * teeth + 0.2 + ph), 1.25) + 34 * Math.sin(x * PI) - 30 * Math.exp(-i * 0.4), 1.05 + 0.4 * Math.sin(a * 9 + ph), 0.06, w, t, i * 0.50 + ph, k);
    } weave(S, G, n, m);
  }
  function leg(S, at, sd, h, k, a, f) {
    function p(q) { return at(q[0], q[1], q[2] * sd); } function m(a1, b1, t) { return p([a1[0] + (b1[0] - a1[0]) * t, a1[1] + (b1[1] - a1[1]) * t, a1[2] + (b1[2] - a1[2]) * t]); }
    S.tube([p(h), m(h, k, 0.45), m(h, k, 0.88), p(k)], [12.6, 10.6, 7.8, 7.6], [1, 0, 0.1], ROUND, 4); S.tube([p(k), m(k, a, 0.32), m(k, a, 0.75), p(a)], [7.6, 8, 6, 5.4], [1, 0, 0.1], ROUND, 4); S.tube([m(k, a, 0.92), p(a), m(a, f, 0.55), p(f)], [5.6, 6, 4.8, 2.6], [1, 0, 0.1], ROUND, 4, 3);
  }
  function arm(S, sh, el, wr, hd, palm, Z, sd, open) {
    S.tube([V.add(sh, Z, -sd * 3), V.mix(sh, el, 0.2), V.mix(sh, el, 0.6), el], [6.8, 6.2, 5.2, 4.4], [0.1, 0.2, 1], ROUND, 4); S.tube([el, V.mix(el, wr, 0.3), V.mix(el, wr, 0.8), wr], [4.4, 4.7, 3.7, 3.1], [0.1, 0.2, 1], ROUND, 4);      // 二の腕と、布を巻いた前腕
    var n = V.square(palm, hd), x = V.cross(hd, n), i, k, q = V.add(wr, hd, 8.5); S.tube([wr, V.add(wr, hd, 5), q], [[3, 2.6], [4.8, 2.5], [4.6, 2.1]], n, ROUND, 4, 2);
    for (i = 0; i < 4; i++) { k = (i - 1.5) / 1.5; S.horn(V.add(q, x, k * 3.7), V.sum(hd, 1, x, k * (0.10 + 0.24 * open), n, 0.12 + 0.05 * i), n, 1.5, 11.5 - Math.abs(k) * 2, 2, 4); } S.horn(V.add(V.add(wr, hd, 4), x, -sd * 4), V.sum(hd, 0.7, x, -sd * 0.7, n, 0.35), n, 1.6, 8.5, 2, 4);
  }

  // 髪の 1 束: 頭に沿って後ろへ出て、風へ流れる。風が弱いと下がり、強いと横へ流れて、扇のように広がる。帯をねじって、太さが変わって見えるように
  function lock(S, id, q, hp, hf, hu, hs, w, t, n) {
    var a = q[0] * DEG, y = q[1], ca = Math.cos(a), sa = Math.sin(a), rr = Math.sqrt(Math.max(0.08, 1 - Math.pow((y - 28) / 30, 2))), p = hp(-3 + ca * 19 * rr, y, sa * 17 * rr), o = V.sum(hf, -0.55 + 0.25 * ca, hs, 0.12 * sa, hu, -0.62), L = q[2], st = L / n, fan = q[5], ph = fan * 1.5 + rnd(id * 11) * 0.9, i, s, d, an, x, f, tw, wd, sx, sy, i0 = -1, a0, a1, big = q[3] > 4, k = Math.min(1, w / 1.1);
    var droop = 1.22 - 1.10 * k * k * (3 - 2 * k), amp = 0.12 + 0.26 * w, z = (rnd(id * 17) - 0.5) * 0.7;
    for (i = 0; i <= n; i++) {
      s = i / n; f = mid((s - 0.02) * 6); an = -droop * (1 - 0.30 * s) + fan * (0.26 + 0.36 * k) * (0.5 + 0.5 * s) + amp * Math.pow(s, 0.75) * Math.sin(t * (4.6 + 1.2 * k) - s * 6.8 + ph) + 0.08 * Math.sin(t * 2.3 - s * 3 + ph * 2);      // 流れる角度（水平より下が負）。波が、根もとから先へ走る
      if (s > 0.66) an += (s - 0.66) * (s - 0.66) * 9 * q[6] * (big ? 1 : 0.8);      // 先は、外へはねる
      d = V.unit([o[0] * (1 - f) + Math.cos(an) * wind[0] * f, o[1] * (1 - f) + Math.sin(an) * f, o[2] * (1 - f) + (wind[2] + z) * 0.6 * f]);
      tw = Math.abs(Math.cos(s * 2.6 + ph * 1.7 + t * 0.7)); wd = big ? q[3] * Math.min(1, 0.22 + s * 4) * Math.pow(1 - s, 0.8) * (0.42 + 0.58 * tw) + 0.25 : q[3] * (1 - s * 0.85) * 0.5; x = 1 / (Math.sqrt(d[0] * d[0] + d[1] * d[1]) || 1); sx = -d[1] * x; sy = d[0] * x;
      a0 = S.put(p[0] - sx * wd, p[1] - sy * wd, p[2], -sx * 0.9, -sy * 0.9, 0.42, 5, s, 0, q[4]); a1 = S.put(p[0] + sx * wd, p[1] + sy * wd, p[2], sx * 0.9, sy * 0.9, 0.42, 5, s, 1, q[4]);
      if (i0 >= 0) { S.tri(i0, a0, i0 + 1, true); S.tri(a0, a1, i0 + 1, true); } i0 = a0; p = V.add(p, d, st);
    }
  }
  function bang(S, id, q, hp, hf, hu, hs, w, t) {      // 前髪: ひたいに沿って下がり、風で少し後ろへ
    var a = q[0] * DEG, ca = Math.cos(a), sa = Math.sin(a), n = 7, i, s, st = q[2] / n, p = hp(-3.4 + ca * 17.6, q[1], sa * 17.4), d, x, wd, sx, sy, i0 = -1, a0, a1, lng = q[2] > 40, ph = id * 1.3;
    for (i = 0; i <= n; i++) {
      s = i / n; x = w * s * (lng ? 1.15 : 0.32) + 0.10 * Math.sin(t * 5 - s * 4 + ph) * s * (0.4 + w); d = V.unit([hf[0] * 0.20 * ca * (1 - s * 2.2) + wind[0] * x - hu[0], -hu[1] + 0.10 * x, hf[2] * 0.20 * ca * (1 - s * 2.2) + wind[2] * x - hu[2]]);
      wd = q[3] * Math.min(1, 0.45 + s * 2.4) * Math.pow(1 - s, 0.8) + 0.2; x = 1 / (Math.sqrt(d[0] * d[0] + d[1] * d[1]) || 1); sx = -d[1] * x; sy = d[0] * x;
      a0 = S.put(p[0] - sx * wd, p[1] - sy * wd, p[2] + 1, -sx * 0.9, -sy * 0.9, 0.42, 5, s * 0.6, 0, id % 5 === 2 ? 1 : 0); a1 = S.put(p[0] + sx * wd, p[1] + sy * wd, p[2] + 1, sx * 0.9, sy * 0.9, 0.42, 5, s * 0.6, 1, id % 5 === 2 ? 1 : 0);
      if (i0 >= 0) { S.tri(i0, a0, i0 + 1, true); S.tri(a0, a1, i0 + 1, true); } i0 = a0; p = V.add(p, d, st);
    }
  }
  // 光の帯: 体のまわりを、らせんに のぼる。体の後ろへ回った所は、かくれる
  function sash(S, O, id, t, e) {
    var n = 44, i, s, a, r, p, q = null, x, y, l, wd, i0 = -1, a0, a1, up = [26, 96, 150, 216][id], hi = [120, 150, 96, 118][id], big = [104, 86, 92, 66][id], way = t * [1.9, 2.3, 1.7, 2.6][id] + id * 1.9; big *= 0.72 + 0.28 * e;
    for (i = 0; i <= n; i++) {
      s = i / n; a = way + s * 5.4; r = big * (1 - 0.22 * s); p = [O[0] + Math.cos(a) * r + 6, O[1] + up + hi * s - 16 * Math.sin(a), O[2] - Math.sin(a) * r * 0.9]; if (!q) { a -= 0.1; q = [O[0] + Math.cos(a) * r + 6, O[1] + up - 16 * Math.sin(a), 0]; }
      x = p[0] - q[0]; y = p[1] - q[1]; l = 1 / (Math.sqrt(x * x + y * y) || 1); wd = (1.2 + 2.6 * s) * Math.sqrt(Math.sin(PI * Math.min(1, s * 0.97 + 0.03))) + 0.2; x *= l * wd; y *= l * wd; l = e * Math.pow(s, 1.3) * mid((1 - s) * 9);      // 先ほど明るく、しっぽは消えていく
      a0 = S.put(p[0] + y, p[1] - x, p[2], 0, 0, 1, 10, s, 0, l); a1 = S.put(p[0] - y, p[1] + x, p[2], 0, 0, 1, 10, s, 1, l); if (i0 >= 0) { S.tri(i0, a0, i0 + 1, true); S.tri(a0, a1, i0 + 1, true); } i0 = a0; q = p;
    }
  }
  // 三日月がともっている間、2 拍ごとに、手の上から月の面へ広がる光の輪 [場所 x・y, 半径, 強さ]（67_title_scene.js）
  function wave(b) {
    var u = b - Math.floor(b / LOOP) * LOOP, n = Math.floor(u / 2) * 2, h = lit.hand, z = M.seen(h); if (n < 22 || n > 28) return [0, 0, 0, 0];
    u = (u - n) / 2; return [z[0], z[1], 24 + 330 * (1 - (1 - u) * (1 - u)), 0.62 * h[3] * Math.pow(1 - u, 1.3)];
  }
  // 花びら: 風にのって、左から右へ。1 枚ずつ、ひらひらと裏返る
  function petals(S, t) {
    for (var i = 0; i < 24; i++) {
      var r = rnd(i * 5 + 1), v = 46 + 60 * rnd(i * 5 + 2), u = t * v / 460 + rnd(i * 5 + 3), n = Math.floor(u), x = 560 + (u - n) * 460, y = 70 + 350 * ((r + n * 0.37) % 1) + Math.sin(t * 1.3 + i) * 16 - 40 * (u - n), z = 40 + 190 * rnd(i * 5 + 4), c = M.at(x, y, 1500 / (1500 - z)), an = t * (1.6 + r * 2) + i, q = t * (2.2 + r) + i * 2, h = 2.4 + 2.6 * rnd(i * 7), ax = Math.cos(an) * h * 1.7, ay = Math.sin(an) * h * 1.7, bx = -Math.sin(an) * h * Math.cos(q), by = Math.cos(an) * h * Math.cos(q), e = Math.sin(PI * (u - n)) * (0.55 + 0.45 * Math.abs(Math.sin(q))) * mid((Math.abs(x - AT[0]) + Math.abs(y - 105) - 34) / 20);      // 顔の前は通らない
      var k = S.put(c[0] - ax, c[1] - ay, c[2], 0, 0, 1, 7, r, 0, e); S.put(c[0] + bx, c[1] + by, c[2], 0, 0, 1, 7, r, 0.5, e); S.put(c[0] + ax, c[1] + ay, c[2], 0, 0, 1, 7, r, 1, e); S.put(c[0] - bx, c[1] - by, c[2], 0, 0, 1, 7, r, 0.5, e); S.tri(k, k + 1, k + 2, true); S.tri(k, k + 2, k + 3, true);
    }
  }
  R.MoonLady = { LOOP: LOOP, pose: pose, lit: lit, light: light, wave: wave };
})();

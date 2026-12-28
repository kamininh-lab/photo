// 題の画面: 紅い月の前の龍（2026-12-28 の要望「紅い月の龍の影も一枚絵になっているので…もっと迫力ある陰にしてほしい」）。
//   見る人に感じてほしいこと = 見上げた者が息をのむ、大きさと重さ。
//   形は、本編の龍（35_dragon.js・08_dragon_art.js）と、大森茉子の場面絵「龍との戦い」に合わせる: 後ろへ流れる長い角、首と背のとげ、長い口と牙、胸で光る魔法陣、四本の足と大きな爪、
//   4 本の指で張った翼（親指のかぎ爪、えぐれたふち）、とげのある長い尾。
//   1 まわり 32 拍（題の曲の 8 小節、20 秒）: 月の前ではばたく → 翼を高く上げて息をすう → ほえる → 身をひるがえして手前へ飛びこむ → はるか向こうを横切る → 近づいて、翼を大きく開いて止まる。
//   R.MoonDragon.pose(b) … b = 拍。形（R.Mesh の Shape）を、その瞬間の姿に組み立てて返す。.lit = 光る所（目・口・胸）、.gust = その拍に起こしている風
(function () {
  'use strict';
  var R = window.REBELL, M = R.Mesh, V = M.V, PI = Math.PI, LOOP = 32, DEG = PI / 180;
  function mid(t) { return t < 0 ? 0 : t > 1 ? 1 : t; }
  function soft(a, b, x) { x = mid((x - a) / (b - a)); return x * x * (3 - 2 * x); }

  // ---------------------------------------------------------------- 動きの表（1 列目は拍）
  // 体: 画面の x, y, 大きさ, 向き yaw, 頭の上げ pit, かたむき rol。AWAY の間は、画面の外（手前へ飛びぬけてから、はるか向こうに現れるまで）
  var AWAY = [20.2, 20.6], BODY = M.track(LOOP, [
    [0, 512, 184, 0.80, 80, 42, 4], [2, 504, 174, 0.81, 82, 46, 2], [4, 512, 186, 0.81, 78, 43, -3], [6, 506, 176, 0.82, 81, 45, 2], [8, 512, 182, 0.82, 79, 44, 0],
    [10, 512, 164, 0.83, 76, 54, -2], [11.6, 508, 156, 0.84, 76, 58, -3], [12.4, 510, 172, 0.86, 72, 32, 2], [15, 512, 178, 0.88, 71, 34, 3],
    [16.2, 512, 150, 0.90, 80, 54, 0], [17.3, 468, 128, 1.05, 122, 18, -34], [18.5, 300, 122, 1.65, 156, -8, -52], [19.4, -60, 190, 2.7, 168, -14, -44], [20.2, -900, 330, 4, 174, -16, -30],
    [20.6, 590, 190, 0.13, 6, 4, 0], [22.6, 672, 232, 0.15, 10, 2, 6], [24, 714, 244, 0.19, 50, 8, 44], [25.4, 684, 206, 0.27, 116, 16, 44], [27, 612, 138, 0.42, 150, 18, 20], [28.8, 552, 114, 0.64, 132, 14, -12], [30.4, 516, 168, 0.78, 98, 36, -4]
  ]);
  // 頭: 向き yaw, 上げ pit, かしげ, 口 0〜1, 首の弓なり
  var HEAD = M.track(LOOP, [[0, 40, 4, 0, 0.12, 0.9], [2.6, 44, 0, 0, 0.1, 0.9], [4, 88, -12, 8, 0.1, 0.95], [6.4, 84, -10, 6, 0.12, 0.95], [8, 36, 2, 0, 0.15, 0.9], [11.3, 70, -34, 0, 0.2, 1.3], [12.3, 28, 24, -4, 1, 0.45], [15.2, 34, 20, 3, 1, 0.5], [16.4, 84, 0, 0, 0.35, 0.9],
    [18.4, 160, -14, 0, 0.7, 0.4], [20.2, 172, -14, 0, 0.7, 0.3], [20.6, 4, 4, 0, 0.1, 0.35], [24, 24, 4, 0, 0.1, 0.4], [26, 118, 0, 0, 0.1, 0.5], [28, 140, -10, 0, 0.3, 0.5], [30, 96, -10, 0, 0.55, 0.7]]);
  // 翼: 上げ, はばたきの大きさ, たたみ 0〜1, 前へ, ねじり ／ 足 0〜1, 尾の上げ, 尾の横, 光 0〜1
  var WING = M.track(LOOP, [[0, 20, 40, 0, 0, 0, 1, 0.9, 0.5, 0.35], [8, 22, 40, 0, 0, 0, 1, 0.9, 0.5, 0.35], [11.5, 54, 6, 0, 8, 0, 0.8, 1.1, 0.7, 0.9], [12.6, 26, 5, 0, 14, 0, 1, 0.8, 0.5, 1], [15.4, 20, 8, 0, 10, 0, 1, 0.8, 0.5, 0.8], [16.5, 56, 10, 0.1, 6, 0, 0.6, 0.5, 0.2, 0.5],
    [18, 16, 12, 0.02, 4, 0, 0.1, 0.15, 0, 0.5], [20.2, 14, 6, 0, 0, 0, 0, 0.1, 0, 0.5], [20.6, 10, 34, 0, 0, 0, 0, 0.05, 0, 0.2], [24, 14, 26, 0, 0, 0, 0, 0.1, 0, 0.2], [27, 12, 24, 0, 2, 0, 0, 0.2, 0.1, 0.3], [30, 26, 36, 0, 8, 0, 0.9, 0.7, 0.4, 0.6]]);

  // ---------------------------------------------------------------- はばたき: 2 拍に 1 回。打ち下ろしは速く、振り上げはゆっくり。1 = 上、-1 = 下
  function beat(p) { p -= Math.floor(p); return p < 0.42 ? Math.cos(PI * p / 0.42) : -Math.cos(PI * (p - 0.42) / 0.58); }

  var BODYCUT = M.cut(12, null, function (l) { return l < 0.05 ? 1.14 : l > 0.7 ? 1.06 : 1; }), NECKCUT = M.cut(10, null, function (l) { return l < 0.05 ? 1.12 : 1; }), LIMB = M.cut(7), THIN = M.cut(5), SKULL = M.cut(10, function (l) { return l < 0.3 ? 0.9 : 1; }, null);
  var TRUNK = [[0, 33, 40], [18, 38, 45], [19, 35, 41], [19, 28.5, 33], [18, 24, 27.5], [17, 25.5, 28], [17, 21, 22.5]];      // 胸から腰へ: [前の節から, 横, 縦]
  var TN = 28, TL = 13.6, NN = 11, NL = 12.6;
  var FINGER = [[262, 1, -76], [250, -25, -84], [216, -51, -91], [170, -79, -98]];      // 翼の指: [長さ, 開いたときの角度, たたんだときの角度]
  var shape = null, lit = { eye: [[0, 0, 0, 0], [0, 0, 0, 0]], mouth: [0, 0, 0, 0], core: [0, 0, 0, 0], way: [0, 0, 0] }, qa = new Float64Array(6), qh = new Float64Array(5), qw = new Float64Array(9), qd = new Float64Array(6);

  function pose(b, over) {
    var S = shape || (shape = new M.Shape(5200)), q = BODY(b, qa), h = HEAD(b, qh), w = WING(b, qw), i, j, s, d, p, u, r, n, was, now, sd; if (over) over(q, h, w);
    light.haze = 0.34 * mid((0.46 - q[2]) / 0.34); i = b - Math.floor(b / LOOP) * LOOP; light.off = i > AWAY[0] && i < AWAY[1]; light.hide = i >= AWAY[1] && i < 22.8 ? 1 : 0;
    S.begin();
    var ph = b / 2 + 0.2, flap = beat(ph), sink = -beat(ph - 0.12) * w[1] / 40;      // 打ち下ろすと、体が浮く
    var B = M.basis(q[3], q[4] - sink * 3, q[5]), C = M.at(q[0], q[1] + sink * 7, q[2]);

    // ---- 胴: 胸から腰へ。腰は、はばたきに合わせて、少し下からあおられる
    var T = [], U = [], X = [], f = B.f, up = B.u; p = C; d = [-f[0], -f[1], -f[2]]; was = -1;
    for (i = 0; i < TRUNK.length; i++) {
      s = i / (TRUNK.length - 1); d = V.unit(V.sum(f, -1, up, (0.10 + 0.05 * w[6]) * s * 1.6 - 0.10 * sink * s, B.s, w[7] * 0.18 * s)); p = i ? V.add(p, d, TRUNK[i][0]) : p; u = V.square(up, d);
      T.push(p); U.push(u); X.push(d); r = V.cross(u, d); now = S.ring(p, r, u, TRUNK[i][1], TRUNK[i][2], BODYCUT, 0, i * 1.5); if (was >= 0) S.skin(was, now, 12); was = now;
    }
    var hip = T.length - 1;
    // ---- 尾: 体の向きの変わりに、おくれてついてくる。先へ行くほど、波が大きい
    var tail = [T[hip]], tu = [U[hip]], td = [X[hip]], lag;
    for (i = 1; i <= TN; i++) {
      s = i / TN; if (i % 4 === 1) { lag = b - Math.floor(b / LOOP) * LOOP; j = b - s * 1.5; if (lag > AWAY[1] - 0.2 && lag - s * 1.5 < AWAY[1]) j = b - lag + AWAY[1]; BODY(j, qd); lag = M.basis(qd[3], qd[4], qd[5]); }
      var wv = Math.sin(b * PI * 0.5 - s * 5.2), wh = Math.sin(b * PI * 0.25 - s * 4.1 + 0.8), side = w[7] * Math.sin(s * 2.9) * 1.25 + wh * 0.42 * s, ris = w[6] * (s * s * 2.1 - 0.12) + wv * 0.32 * s;
      d = V.unit(V.sum(V.mix(X[hip], [-lag.f[0], -lag.f[1], -lag.f[2]], s), 1, lag.u, ris, lag.s, side)); p = V.add(p, d, TL); u = V.square(tu[i - 1], d);
      r = V.cross(u, d); var rad = 20 * Math.pow(1 - s, 1.12) + 1.4; now = S.ring(p, r, u, rad, rad * 1.06, i < 14 ? BODYCUT : NECKCUT, 0, 9 + i * 1.5); if (i !== 14) S.skin(was, now, i < 14 ? 12 : 10); else seam(S, was, 12, now, 10); was = now; tail.push(p); tu.push(u); td.push(d);
    }
    S.tip(was, 10, V.add(p, d, 13), d, 0, 50);
    // ---- 首: 胸から、頭の向く方へ、弓なりに
    var tg = M.basis(h[0], h[1], h[2]), neck = [C], nu = [up], nd = [f]; p = C; u = up; now = S.ring(V.add(C, f, 0.01), V.cross(up, d = f), up, 33, 40, BODYCUT, 0, 0); was = now;
    for (i = 1; i <= NN; i++) {
      s = i / NN; j = soft(0.18, 0.95, s); d = V.unit(V.sum(V.mix(f, tg.f, j), 1, up, h[4] * (1 - s) * (0.55 + s * 1.3), B.s, Math.sin(b * PI * 0.25 + s * 3) * 0.10 * (1 - s)));
      p = V.add(p, d, NL); u = V.unit(V.mix(V.square(u, d), V.square(tg.u, d), s * s * 0.6)); r = V.cross(d, u); rad = 25 * Math.pow(1 - s, 1.3) + 13;
      now = S.ring(p, r, u, -rad * 0.92, rad * 1.04, i < 4 ? BODYCUT : NECKCUT, 0, -i * 1.5); if (i !== 4) S.skin(now, was, i < 4 ? 12 : 10); else seam(S, was, 12, now, 10, true); was = now; neck.push(p); nu.push(u); nd.push(d);
    }
    // ---- 背すじのとげ（首 → 背 → 尾）と、横のとげ
    for (i = 1; i < NN; i++) {
      s = i / NN; d = nd[i]; u = nu[i]; r = V.cross(d, u); rad = 25 * Math.pow(1 - s, 1.3) + 13;
      S.horn(V.add(neck[i], u, rad * 0.9), V.sum(u, 0.72, d, -0.72, r, 0), V.sum(d, -0.10, u, 0.05, r, 0), 4.2, 19 + 7 * Math.sin(s * PI), 1, 2, r);
      for (sd = -1; sd < 2; sd += 2) if (i > 2) S.horn(V.sum(neck[i], 1, u, rad * 0.45, r, sd * rad * 0.78), V.sum(u, 0.30, d, -0.86, r, sd * 0.62), d, 3, 14 + 6 * s, 1, 2, u);
    }
    for (i = 0; i < T.length; i++) { d = X[i]; u = U[i]; r = V.cross(u, d); S.horn(V.add(T[i], u, TRUNK[i][2] * 1.02), V.sum(u, 0.78, d, 0.66, r, 0), u, 4.6, i < 2 ? 15 : 21, 1, 2, r); }
    for (i = 1; i < TN; i++) {
      s = i / TN; d = td[i]; u = tu[i]; r = V.cross(u, d); rad = 20 * Math.pow(1 - s, 1.12) + 1.4; S.horn(V.add(tail[i], u, rad * 0.96), V.sum(u, 0.72, d, 0.74, r, 0), u, 4.2 * (1 - s) + 1.3, 19 * (1 - s) + 5, 1, 2, r);
      if (i % 2) for (sd = -1; sd < 2; sd += 2) S.horn(V.add(tail[i], r, sd * rad * 0.9), V.sum(u, 0.12, d, 0.8, r, sd * 0.68), u, 2.6 * (1 - s) + 1, 11 * (1 - s) + 5, 1, 2, u);
    }
    for (sd = -1; sd < 2; sd += 2) S.horn(tail[TN], V.sum(d, 0.8, r, sd * 0.75, u, 0), V.sum(d, 0.3, r, 0, u, 0), 2.6, 22, 2, 2, u);      // 尾の先のかぎ
    head(S, neck[NN], tg, nd[NN], h, w);
    // ---- 胸の魔法陣
    p = V.sum(C, 1, f, 32, up, -22); d = V.unit(V.sum(f, 0.86, up, -0.5, B.s, 0)); u = V.square(up, d); r = V.cross(d, u); j = 19; var G = [];
    for (i = 0; i < 4; i++) G.push.apply(G, V.sum(V.add(p, d, 9), 1, r, (i & 1 ? 1 : -1) * j, u, (i & 2 ? 1 : -1) * j)); S.sheet(G, 1, 1, 6, true, 0.35 + w[8]); put4(lit.core, V.add(p, d, 9), Math.max(0, d[2]) * (0.25 + w[8]));
    // ---- 翼と足
    for (sd = -1; sd < 2; sd += 2) { wing(S, sd, V.sum(T[1], 1, U[1], 20, B.s, sd * 24), T[hip - 1], T[hip], B, w, ph, b); legs(S, sd, T, U, X, C, B, w, h, b, flap); }
    lit.way = tg.f; return S.end();
  }
  function put4(o, p, k) { o[0] = p[0]; o[1] = p[1]; o[2] = p[2]; o[3] = k; }
  function seam(S, i, a, j, b, flip) {      // 角の数がちがう二つの輪をつなぐ
    if (S.made) return; var x = 0, y = 0; while (x < a || y < b) { if (y >= b || (x < a && (x + 1) / a <= (y + 1) / b)) { S.tri(i + x % a, j + y % b, i + (x + 1) % a); x++; } else { S.tri(i + x % a, j + y % b, j + (y + 1) % b); y++; } }
  }

  // ---------------------------------------------------------------- 頭
  var UPPER = [[-12, 8.5, 9.5, -9], [0, 13, 13, -7.5], [9, 14, 14, -5.5], [18, 12, 12, -4], [29, 8.8, 8.4, -3.2], [41, 7, 6.6, -2.8], [51, 6, 7.2, -3.4], [59, 3.6, 5, -5.6]];      // 頭のうしろから鼻先へ: [前へ, 横, 上のふち, 下のふち]
  var LOWER = [[-2, 10.5, -4, -12.5], [13, 9, -5, -11.6], [28, 6.4, -4.8, -9.6], [42, 5, -4.4, -8.6], [52, 2.8, -3.8, -7.4]];
  var HS = 1.5;      // 頭は少し大きめに（影になっても、角と口が読めるように）
  function head(S, p0, g, nk, h, w) {
    var f = g.f, u = g.u, s = V.cross(f, u), i, was = -1, now, c, e, sd, x, k = HS, an = -h[3] * 0.72, jf = V.turn(f, s, -an * -1), ju = V.turn(u, s, -an * -1), hinge = P(2, -5, 0), jo = h[3];
    function P(a, b, c2) { return [p0[0] + (f[0] * a + u[0] * b + s[0] * c2) * k, p0[1] + (f[1] * a + u[1] * b + s[1] * c2) * k, p0[2] + (f[2] * a + u[2] * b + s[2] * c2) * k]; }
    function J(a, b, c2) { a -= 2; b += 5; return [hinge[0] + (jf[0] * a + ju[0] * b + s[0] * c2) * k, hinge[1] + (jf[1] * a + ju[1] * b + s[1] * c2) * k, hinge[2] + (jf[2] * a + ju[2] * b + s[2] * c2) * k]; }
    function D(a, b, c2) { return [f[0] * a + u[0] * b + s[0] * c2, f[1] * a + u[1] * b + s[1] * c2, f[2] * a + u[2] * b + s[2] * c2]; }
    function DJ(a, b, c2) { return [jf[0] * a + ju[0] * b + s[0] * c2, jf[1] * a + ju[1] * b + s[1] * c2, jf[2] * a + ju[2] * b + s[2] * c2]; }
    for (i = 0; i < UPPER.length; i++) { e = UPPER[i]; now = S.ring(P(e[0], (e[2] + e[3]) / 2, 0), s, u, e[1] * k, (e[2] - e[3]) / 2 * k, SKULL, 0, 60 + i); if (was >= 0) S.skin(was, now, 10); was = now; } S.tip(was, 10, P(64, -6.5, 0), f, 0, 68);
    for (i = 0, was = -1; i < LOWER.length; i++) { e = LOWER[i]; now = S.ring(J(e[0], (e[2] + e[3]) / 2, 0), s, ju, e[1] * k, (e[2] - e[3]) / 2 * k, THIN, 0, 60 + i); if (was >= 0) S.skin(was, now, 5); was = now; } S.tip(was, 5, J(57, -4, 0), jf, 0, 66);
    for (sd = -1; sd < 2; sd += 2) {
      S.horn(P(-4, 10, sd * 7), D(-0.88, 0.40, sd * 0.24), D(-0.05, 0.24, sd * 0.04), 5 * k, 62 * k, 4, 2);      // 大きな角
      S.horn(P(-6, 4, sd * 11), D(-0.90, 0.06, sd * 0.42), D(-0.06, 0.15, -sd * 0.05), 4 * k, 46 * k, 3, 2);
      S.horn(P(-4, -4, sd * 11), D(-0.84, -0.26, sd * 0.48), D(-0.10, 0.10, 0), 3.2 * k, 30 * k, 2, 2);
      S.horn(P(2, 12, sd * 8), D(-0.70, 0.66, sd * 0.30), D(-0.14, 0, 0), 2.8 * k, 24 * k, 2, 2); S.horn(P(14, 11, sd * 8.5), D(-0.55, 0.78, sd * 0.36), D(-0.14, 0, 0), 2.6 * k, 15 * k, 1, 2, s);
      S.horn(J(8, -10, sd * 8), DJ(-0.72, -0.50, sd * 0.46), DJ(-0.12, 0, 0), 2.6 * k, 18 * k, 1, 2, s); S.horn(J(24, -9, sd * 5), DJ(-0.55, -0.80, sd * 0.3), DJ(-0.1, 0, 0), 2 * k, 11 * k, 1, 2, s);
      for (i = 0; i < 7; i++) { x = 21 + i * 5.4; e = i === 5 ? 9.5 : i === 2 ? 7.5 : 5.2; S.horn(P(x, -2.6, sd * (9.8 - i * 0.95)), D(0.10, -1, sd * 0.08), D(-0.12, 0, 0), 1.5 * k, e * k, 1, 2, s); if (i < 6) S.horn(J(x + 1, -5, sd * (7.6 - i * 0.85)), DJ(0.12, 1, sd * 0.1), DJ(-0.12, 0, 0), 1.4 * k, (i === 4 ? 9 : 4.8) * k, 1, 2, s); }      // 牙
      c = P(17.5, 6.6, sd * 12); S.horn(c, D(0.95, -0.12, sd * 0.2), D(0, 0, 0), 2.6 * k, 9 * k, 1, 3, u); put4(lit.eye[sd < 0 ? 0 : 1], c, mid((s[2] * sd + f[2] * 0.35) * 1.6));
    }
    S.horn(P(47, 6.6, 0), D(-0.42, 0.9, 0), D(-0.1, 0, 0), 2.6 * k, 13 * k, 1, 2, s);
    var G = [], a, j; for (j = 0; j <= 2; j++) for (i = 0; i <= 2; i++) { a = (i - 1) * 8.4 * (1 - j * 0.08); G.push.apply(G, V.mix(P(9 + j * 9, -4, a), J(9 + j * 9, -5.4, a), 0.5 + (j - 1) * 0.0)); }      // のどの奥の光
    S.sheet(G, 2, 2, 3, true, jo * jo * (0.35 + w[8] * 0.65)); put4(lit.mouth, V.mix(P(30, -4, 0), J(28, -5, 0), 0.5), jo * w[8]); void nk;
  }

  // ---------------------------------------------------------------- 翼。肩 → ひじ → 手首 → 4 本の指。先へ行くほど、はばたきがおくれて、しなる
  var F4 = [[], [], [], []];
  function wing(S, sd, root, hip, rump, B, w, ph, b) {
    var o = [B.s[0] * sd, B.s[1] * sd, B.s[2] * sd], n = B.u, fw = B.f, lift = w[0], amp = w[1], a0 = beat(ph), v0 = (beat(ph + 0.02) - beat(ph - 0.02)) * 6, fold = mid(w[2] + 0.30 * mid(v0) * amp / 40), i, j, k;      // v0 > 0 = 振り上げ中。少したたむ
    var ga = DEG * (lift + amp * a0), gb = DEG * (lift * 0.86 + amp * 1.05 * beat(ph - 0.05)), gc = DEG * (lift * 0.66 + amp * 1.12 * beat(ph - 0.10)), gt = DEG * (lift * 0.5 + amp * 1.2 * beat(ph - 0.17)), tw = DEG * (w[4] + 9 * v0 * amp / 40), sw = w[3];
    function way(g, al) {      // g = はばたきの角度、al = 翼の面の中での向き（0 = 外、90 = 前）
      var c = Math.cos(g), s = Math.sin(g), ox = o[0] * c + n[0] * s, oy = o[1] * c + n[1] * s, oz = o[2] * c + n[2] * s, nx = n[0] * c - o[0] * s, ny = n[1] * c - o[1] * s, nz = n[2] * c - o[2] * s, ct = Math.cos(tw), st = Math.sin(tw), x = Math.cos(al * DEG), y = Math.sin(al * DEG);
      return [ox * x + (fw[0] * ct + nx * st) * y, oy * x + (fw[1] * ct + ny * st) * y, oz * x + (fw[2] * ct + nz * st) * y];
    }
    function face(g) { var c = Math.cos(g), s = Math.sin(g), ct = Math.cos(tw), st = Math.sin(tw); return [(n[0] * c - o[0] * s) * ct - fw[0] * st, (n[1] * c - o[1] * s) * ct - fw[1] * st, (n[2] * c - o[2] * s) * ct - fw[2] * st]; }
    var elbow = V.add(root, way(ga, -20 - 48 * fold + sw), 74), wrist = V.add(elbow, way(gb, 36 + 30 * fold + sw), 108), nr = face(gc), back = way(gc, -90);
    S.tube([V.add(root, o, -8), V.mix(root, elbow, 0.45), elbow, V.mix(elbow, wrist, 0.35), V.mix(elbow, wrist, 0.8), wrist], [16, 14, 10.5, 10.5, 7.4, 7.4], nr, LIMB, 0);
    S.horn(V.add(wrist, nr, 2), V.sum(way(gc, 62), 1, nr, 0.25, back, 0), V.sum(nr, -0.30, o, 0.25, back, 0), 4.4, 30, 3, 2); S.horn(elbow, V.sum(back, 0.9, nr, 0.35, o, 0), back, 3.6, 20, 1, 2);      // 親指のかぎ爪、ひじのとげ
    // 指: 根もとから先へ 8 点。先は後ろへ曲がり、はばたきにおくれる
    var K = 8, tip = (gt - gc) * 0.75, flut = 0;
    for (i = 0; i < 4; i++) {
      var fg = FINGER[i], L = fg[0] * (1 - 0.10 * fold), dr = way(gc, fg[1] + (fg[2] - fg[1]) * fold + sw * 0.6), Q = F4[i];
      for (j = 0; j <= K; j++) { k = j / K; flut = Math.sin(b * 5.1 + i * 1.7 - k * 3) * 0.010 * k; Q[j] = [wrist[0] + L * (dr[0] * k + back[0] * 0.13 * k * k + nr[0] * (tip * k * k + flut)), wrist[1] + L * (dr[1] * k + back[1] * 0.13 * k * k + nr[1] * (tip * k * k + flut)), wrist[2] + L * (dr[2] * k + back[2] * 0.13 * k * k + nr[2] * (tip * k * k + flut))]; }
      S.tube([Q[0], Q[2], Q[4], Q[6], Q[7], Q[8]], [5.6, 4.4, 3.5, 2.7, 2.1, 1.5], nr, THIN, 0, 12);
    }
    var bil = (0.42 - v0 * 0.85) * (1 - fold * 0.7);      // 膜のふくらみ。打ち下ろすとき、大きくはらむ
    for (i = 0; i < 3; i++) web(S, F4[i], F4[i + 1], K, nr, bil, FINGER[i][0], b + i);
    // 体と、いちばん内がわの指のあいだの膜。前のふちの膜
    var A = [root, V.mix(root, elbow, 0.5), elbow, V.mix(elbow, wrist, 0.33), V.mix(elbow, wrist, 0.67), wrist, F4[3][2], F4[3][4], F4[3][6], F4[3][8]], E = [], z = A.length - 1; for (i = 0; i <= z; i++) E.push(V.mix(V.add(root, n, -12), i < z ? hip : rump, Math.pow(i / z, 0.8)));
    web(S, A, E, z, nr, bil * 0.8, 120, b + 4, 0.30);
    var G = [], c1 = V.mix(root, B.f, 0); c1 = V.sum(root, 1, fw, 12, n, 2); for (j = 0; j <= 6; j++) { k = j / 6; var ar = k < 0.42 ? V.mix(root, elbow, k / 0.42) : V.mix(elbow, wrist, (k - 0.42) / 0.58), ed = V.mix(c1, wrist, k); for (i = 0; i <= 2; i++) { var pt = V.mix(ar, ed, i / 2 * (1 - 0.35 * Math.sin(k * PI))); G.push(pt[0], pt[1], pt[2]); } } S.sheet(G, 2, 6, 1, true, 0.6);
  }
  var GW = [];
  function web(S, a, b, K, nr, bil, L, t, deep) {      // 2 本の骨のあいだの膜。外のふちは、弓なりにえぐれる
    var nu = 6, i, j, u, v, x, m, p, q, e, k, sc = deep || 0.25, o = 0; GW.length = 0;
    for (j = 0; j <= K; j++) for (i = 0; i <= nu; i++) {
      u = i / nu; v = j / K; m = 4 * u * (1 - u); x = v * (1 - sc * m * v * v) * K; k = Math.min(K - 1, Math.floor(x)); e = x - k; p = V.mix(a[k], a[k + 1], e); q = V.mix(b[k], b[k + 1], e); p = V.mix(p, q, u);
      x = L * (0.13 * bil * m * Math.sin(PI * Math.min(1, v * 0.7 + 0.08)) + 0.014 * v * v * m * Math.sin(t * 7.3 + u * 5 + v * 4)); GW[o++] = p[0] + nr[0] * x; GW[o++] = p[1] + nr[1] * x; GW[o++] = p[2] + nr[2] * x;
    }
    S.sheet(GW, nu, K, 1, true, 0);
  }

  // ---------------------------------------------------------------- 足。g = 0 後ろへ流す 〜 1 爪を前へ出す
  function legs(S, sd, T, U, X, C, B, w, h, b, flap) {
    var f = B.f, u = B.u, s = [B.s[0] * sd, B.s[1] * sd, B.s[2] * sd], g = w[5], a, k, e, d, i, cl = h[3] * 0.4, sway = Math.sin(b * PI * 0.5 + sd * 0.7) * 0.10 + flap * 0.07;
    function D(p, q) { return V.unit([0, 1, 2].map(function (j) { return f[j] * (p[0] + (q[0] - p[0]) * g + sway) + u[j] * (p[1] + (q[1] - p[1]) * g) + s[j] * (p[2] + (q[2] - p[2]) * g); })); }
    // 後ろ足
    a = V.sum(T[5], 1, U[5], -7, s, 16); k = V.add(a, D([-0.75, -0.55, 0.25], [0.42, -0.72, 0.55]), 46); e = V.add(k, D([-0.9, -0.25, 0.05], [-0.62, -0.72, 0.18]), 42); d = V.add(e, D([-0.95, -0.12, 0], [0.45, -0.62, 0.15]), 19);
    S.tube([a, V.mix(a, k, 0.45), k, V.mix(k, e, 0.4), e, d], [24, 24, 13, 12.5, 7.6, 9.5], u, LIMB, 0, 4); S.horn(k, V.sum(f, 0.7, u, 0.5, s, 0.2), f, 3.4, 14, 1, 2); S.horn(e, V.sum(f, -0.6, u, -0.5, s, 0), f, 2.6, 13, 1, 2);
    var t = V.unit(V.add(d, e, -1)), y = V.square(u, t), x = V.cross(t, y); for (i = -1; i <= 1; i++) S.horn(V.add(d, x, i * 5), V.sum(t, 0.86, x, i * (0.42 + cl), y, 0.05), V.sum(y, -0.34, t, 0, x, 0), 5.4, 30, 3, 2);
    // 前足
    a = V.sum(C, 1, u, -17, s, 25); k = V.add(a, D([-0.6, -0.75, 0.3], [0.16, -0.58, 0.80]), 38); e = V.add(k, D([-0.5, -0.6, 0], [0.88, -0.06 + h[3] * 0.25, 0.30]), 38); d = V.add(e, D([-0.6, -0.6, 0], [0.80, 0.20, 0.10]), 11);
    S.tube([V.add(a, s, -8), V.mix(a, k, 0.4), k, V.mix(k, e, 0.35), e, d], [20, 18, 11.5, 12.5, 8, 10.5], u, LIMB, 0, 4); S.horn(k, V.sum(f, -0.7, u, -0.2, s, 0.5), f, 3.4, 17, 1, 2);
    t = V.unit(V.add(d, e, -1)); y = V.square(u, t); x = V.cross(t, y); for (i = 0; i < 4; i++) { k = (i - 1.5) / 1.5; S.horn(V.add(d, x, k * 6), V.sum(t, 0.82, x, k * (0.55 + cl), y, 0.22), V.sum(y, -0.46, t, -0.05, x, 0), 5.8, 38, 3, 2); }
  }
  // その拍に、龍が起こしている風。0〜1.6: 打ち下ろすたび、ほえるとき、手前へ飛びぬけるとき
  function puff(x, a) { return x <= 0 ? 0 : x / a * Math.exp(1 - x / a); }
  function gust(b) {
    b -= Math.floor(b / LOOP) * LOOP; var g = 0, i; for (i = -2; i <= 10; i += 2) g += 0.50 * puff(b - i, 0.42) + 0.50 * puff(b - i - LOOP, 0.42);
    return g + 1.15 * puff(b - 12.2, 1.1) + 1.35 * puff(b - 18.2, 0.8);
  }
  var light = { haze: 0, hide: 0, off: false, k: 1, x: 404, y: 146, blue: 0 };      // 照らす月（紅）と、遠いときのかすみ、紅い月の後ろに隠れるか、画面の外か
  function roar(b) { b -= Math.floor(b / LOOP) * LOOP; var u = (b - 12.25) / 2.2, p = M.seen(lit.mouth); if (u <= 0 || u >= 1) return [0, 0, 0, 0]; return [p[0], p[1], 40 + 760 * (1 - (1 - u) * (1 - u)), 0.55 * (1 - u) * (1 - u) * Math.min(1, u * 12)]; }      // ほえた時に広がる輪: 場所・半径・強さ
  R.MoonDragon = { LOOP: LOOP, pose: pose, lit: lit, gust: gust, roar: roar, light: light };
})();

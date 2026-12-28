// 題の画面: 紅い月の前の龍。見る人に感じてほしいこと = 見上げた者が息をのむ、大きさと重さ。
//   2026-12-29 の要望「タイトルの月の影の龍と月詠ルイが少し雑なので、これを作りこめるだけ作りこんでください。」で彫りなおした。
//   形と絵は 07_title_shadow.js の dragon（tools/make_shadow_dragon.py）。体つきは「龍_ドット絵」、頭・角・牙・板のようなうろこ・大きな爪・胸の魔法陣は「大森茉子_場面絵_龍との戦い」。
//   ここは骨を動かすだけ: 背骨 29・頭・あご ＋ 片側ごとに、足 2 本（上腕・下腕・手・指）と翼（上腕・下腕・手首・指 4 本 × 3 ふし）。頂点は GPU が、骨 2 本のあいだで曲げる。
//   1 まわり 32 拍（題の曲の 8 小節、20 秒）: 月の前ではばたく → 翼を高く上げて息をすう（胸の光が、のどへのぼる）→ ほえる → 身をひるがえして手前へ飛びこむ → はるか向こうを横切る → 近づいて、翼を大きく開いて止まる。
//   R.MoonDragon.frame(b) … b = 拍。その瞬間の骨の行列（J = 胴、S = 右と左）と、膜のふくらみ（W）を返す。.lit = 光る所（目・口・胸）、.gust = その拍に起こしている風
(function () {
  'use strict';
  var R = window.REBELL, M = R.Mesh, V = M.V, A = window.REBELL_SHADOW && window.REBELL_SHADOW.dragon, PI = Math.PI, LOOP = 32, DEG = PI / 180;
  function mid(t) { return t < 0 ? 0 : t > 1 ? 1 : t; }
  function soft(a, b, x) { x = mid((x - a) / (b - a)); return x * x * (3 - 2 * x); }

  // ---------------------------------------------------------------- 動きの表（1 列目は拍）
  // 体: 画面の x, y, 大きさ, 向き yaw, 頭の上げ pit, かたむき rol。AWAY の間は、画面の外（手前へ飛びぬけてから、はるか向こうに現れるまで）
  var AWAY = [20.2, 20.6], BODY = M.track(LOOP, [
    [0, 435, 222, 0.80, 68, 57, 3], [2, 425, 213, 0.81, 72, 59, 1], [4, 416, 223, 0.81, 66, 57, -3], [6, 417, 214, 0.82, 70, 59, 2], [8, 424, 220, 0.82, 68, 57, 0],
    [10, 432, 211, 0.83, 72, 62, -2], [11.6, 428, 204, 0.84, 74, 67, -3], [12.4, 438, 222, 0.86, 80, 48, 2], [15, 432, 227, 0.88, 78, 49, 3],
    [16.2, 433, 200, 0.92, 84, 58, 0], [17.3, 424, 160, 1.10, 116, 22, -34], [18.5, 245, 116, 1.7, 150, -8, -52], [19.4, -170, 150, 2.7, 168, -14, -44], [20.2, -900, 330, 4, 174, -16, -30],
    [20.6, 590, 190, 0.13, 6, 4, 0], [22.6, 664, 214, 0.15, 8, 4, 4], [24, 812, 240, 0.17, 6, 4, 14], [25, 928, 180, 0.20, 46, 16, 40], [26, 878, 62, 0.23, 132, 22, 46], [27, 704, 44, 0.31, 170, 6, 22], [28.1, 526, 48, 0.42, 160, 4, 4], [28.8, 457, 79, 0.53, 142, 12, -8], [29.6, 448, 140, 0.67, 112, 28, -14], [30.6, 441, 202, 0.77, 84, 50, -4]
  ]);      // 紅い月の後ろを通り、少女の向こうをまわって、青い月の上から帰ってくる
  // 頭: 向き yaw, 上げ pit, かしげ, 口 0〜1, 首の弓なり
  var HEAD = M.track(LOOP, [[0, 25, -4, 0, 0.12, 1.5], [2.6, 28, -8, 0, 0.1, 1.5], [4, 20, -13, 5, 0.08, 1.6], [6.4, 18, -13, 4, 0.10, 1.6], [8, 27, -5, 0, 0.14, 1.5], [11.3, 34, -25, 0, 0.2, 1.7], [12.3, 42, 24, -4, 1, 0.9], [15.2, 46, 20, 3, 1, 0.95], [16.4, 84, 0, 0, 0.35, 0.9],
    [18.4, 156, -14, 0, 0.7, 0.4], [20.2, 172, -14, 0, 0.7, 0.3], [20.6, 4, 4, 0, 0.1, 0.35], [24, 14, 4, 0, 0.1, 0.4], [26, 142, 0, 0, 0.1, 0.4], [27.4, 160, -4, 0, 0.15, 0.4], [29, 110, -8, 0, 0.4, 0.6], [30.4, 44, -8, 0, 0.4, 1.0]]);
  // 翼: 上げ, はばたきの大きさ, たたみ 0〜1, 前へ, ねじり ／ 足 0〜1, 尾の上げ, 尾の横, 光 0〜1
  var WING = M.track(LOOP, [[0, 27, 23, 0, 50, 0, 1, 0.9, 0.5, 0.35], [8, 27, 23, 0, 50, 0, 1, 0.9, 0.5, 0.35], [11.5, 34, 5, 0, 52, 0, 0.8, 1.1, 0.7, 0.9], [12.6, 8, 5, 0, 66, 0, 1, 0.8, 0.5, 1], [15.4, 6, 8, 0, 62, 0, 1, 0.8, 0.5, 0.8], [16.5, 44, 10, 0.1, 30, 0, 0.6, 0.5, 0.2, 0.5],
    [18, 16, 12, 0.02, 4, 0, 0.1, 0.15, 0, 0.5], [20.2, 14, 6, 0, 0, 0, 0, 0.1, 0, 0.5], [20.6, 10, 34, 0, 0, 0, 0, 0.05, 0, 0.2], [24, 14, 26, 0, 0, 0, 0, 0.1, 0, 0.2], [27.4, 16, 28, 0, 2, 0, 0, 0.15, 0.1, 0.3], [28.6, 46, 12, 0, 6, 0, 0.05, 0.3, 0.2, 0.35], [29.4, 34, 20, 0, 24, 0, 0.6, 0.5, 0.3, 0.45], [30.6, 24, 24, 0, 46, 0, 1, 0.8, 0.45, 0.5]]);

  // ---------------------------------------------------------------- はばたき: 2 拍に 1 回。打ち下ろしは速く、振り上げはゆっくり。1 = 上、-1 = 下
  function beat(p) { p -= Math.floor(p); return p < 0.42 ? Math.cos(PI * p / 0.42) : -Math.cos(PI * (p - 0.42) / 0.58); }

  var X = A ? A.spine : [0], NB = X.length, CHEST = X.indexOf(0), HIP = X.indexOf(-172), CORE = NB + 2, SIDE = 23, ANGLE = [[1, -76], [-25, -84], [-52, -91], [-86, -102]];      // ANGLE = 翼の指の向き: [開いたとき, たたんだとき]
  var out = { J: new Float32Array(CORE * 12), S: [new Float32Array(SIDE * 12), new Float32Array(SIDE * 12)], W: [[0, 0, 0, 0], [0, 0, 0, 0]], far: 0, P: [], F: [], U: [] };
  var lit = { eye: [[0, 0, 0, 0], [0, 0, 0, 0]], mouth: [0, 0, 0, 0], core: [0, 0, 0, 0], fire: 0, way: [0, 0, 0] }, light = { haze: 0, hide: 0, off: false }, qa = new Float64Array(6), qh = new Float64Array(5), qw = new Float64Array(9), qd = new Float64Array(6);
  function bone(J, k, P, f, u, s, x, y) { var o = k * 12, i; for (i = 0; i < 3; i++, o += 4) { J[o] = f[i]; J[o + 1] = u[i]; J[o + 2] = s[i]; J[o + 3] = P[i] - f[i] * x - u[i] * (y || 0); } }      // まっすぐな姿の (x, y, 0) を P に置き、x・y・z の向きを f・u・s に
  function spot(J, k, x, y, z) { var o = k * 12; return [J[o] * x + J[o + 1] * y + J[o + 2] * z + J[o + 3], J[o + 4] * x + J[o + 5] * y + J[o + 6] * z + J[o + 7], J[o + 8] * x + J[o + 9] * y + J[o + 10] * z + J[o + 11]]; }
  function put4(o, p, k) { o[0] = p[0]; o[1] = p[1]; o[2] = p[2]; o[3] = k; }

  function frame(b, over) {
    var q = BODY(b, qa), h = HEAD(b, qh), w = WING(b, qw), J = out.J, P = out.P, F = out.F, U = out.U, i, j, s, d, p, u, sd; if (over) over(q, h, w);
    light.haze = 0.62 * mid((0.52 - q[2]) / 0.34); i = b - Math.floor(b / LOOP) * LOOP; light.off = i > AWAY[0] && i < AWAY[1]; light.hide = i >= AWAY[1] && i < 22.8 ? 1 : 0;
    var ph = b / 2 + 0.2, flap = beat(ph), sink = -beat(ph - 0.12) * w[1] / 40;      // 打ち下ろすと、体が浮く
    var B = M.basis(q[3], q[4] - sink * 3, q[5]), C = M.at(q[0], q[1] + sink * 9, q[2]), f = B.f, up = B.u;
    P[CHEST] = C; F[CHEST] = f; U[CHEST] = up;
    // ---- 胴: 胸から腰へ。腰は、はばたきに合わせて、少し下からあおられる
    for (i = CHEST + 1, p = C; i <= HIP; i++) {
      s = (i - CHEST) / (HIP - CHEST); d = V.unit(V.sum(f, -1, up, (0.16 + 0.08 * w[6]) * s - 0.10 * sink * s, B.s, w[7] * 0.18 * s)); p = V.add(p, d, X[i - 1] - X[i]); u = V.square(U[i - 1], d); P[i] = p; F[i] = [-d[0], -d[1], -d[2]]; U[i] = u;
    }
    // ---- 尾: 体の向きの変わりに、おくれてついてくる。先へ行くほど、波が大きい
    var lag, n = NB - 1 - HIP;
    for (i = 1; i <= n; i++) {
      s = i / n; if (i % 2 === 1) { lag = b - Math.floor(b / LOOP) * LOOP; j = b - s * 1.5; if (lag > AWAY[1] - 0.2 && lag - s * 1.5 < AWAY[1]) j = b - lag + AWAY[1]; BODY(j, qd); lag = M.basis(qd[3], qd[4], qd[5]); }
      var wv = Math.sin(b * PI * 0.5 - s * 5.2), wh = Math.sin(b * PI * 0.25 - s * 4.1 + 0.8), side = w[7] * Math.sin(s * 2.9) * 1.25 + wh * 0.42 * s, ris = w[6] * (s * s * 2.1 - 0.12) + wv * 0.32 * s;
      d = F[HIP]; d = V.unit(V.sum(V.mix([-d[0], -d[1], -d[2]], [-lag.f[0], -lag.f[1], -lag.f[2]], s), 1, lag.u, ris, lag.s, side)); j = HIP + i; P[j] = V.add(P[j - 1], d, X[j - 1] - X[j]); U[j] = V.square(U[j - 1], d); F[j] = [-d[0], -d[1], -d[2]];
    }
    // ---- 首: 胸から、頭の向く方へ、弓なりに
    var tg = M.basis(h[0], h[1], h[2]);
    for (i = CHEST - 1; i >= 0; i--) {
      s = (CHEST - i) / CHEST; j = soft(0.18, 0.98, s); d = V.unit(V.sum(V.mix(f, tg.f, j), 1, up, h[4] * (1 - s) * (0.55 + s * 1.3), B.s, Math.sin(b * PI * 0.25 + s * 3) * 0.10 * (1 - s))); P[i] = V.add(P[i + 1], d, X[i] - X[i + 1]); F[i] = d; U[i] = V.unit(V.mix(V.square(U[i + 1], d), V.square(tg.u, d), s * s * 0.6));
    }
    for (i = 0; i < NB; i++) { d = i && i < NB - 1 ? V.unit(V.mix(F[i], F[i < CHEST ? i + 1 : i > CHEST ? i + 1 : i], i === CHEST ? 0 : 0.5)) : F[i]; u = V.square(U[i], d); bone(J, i, P[i], d, u, V.cross(d, u), X[i]); }      // 節の向きは、前後の平均
    // ---- 頭とあご
    p = V.add(P[0], F[0], -12); bone(J, NB, p, tg.f, tg.u, tg.s, 0); var hg = spot(J, NB, A.neck[0], A.neck[1], 0), an = h[3] * 0.80, c = Math.cos(an), e = Math.sin(an), jf = V.sum(tg.f, c, tg.u, -e, f, 0), ju = V.sum(tg.u, c, tg.f, e, f, 0); bone(J, NB + 1, hg, jf, ju, tg.s, A.neck[0], A.neck[1]);
    for (sd = -1; sd < 2; sd += 2) put4(lit.eye[sd < 0 ? 0 : 1], spot(J, NB, A.eye[0], A.eye[1], sd * (A.eye[2] + 1)), mid((tg.s[2] * sd + tg.f[2] * 0.35) * 1.6));
    put4(lit.mouth, V.add(hg, V.mix(tg.f, jf, 0.5), 52), h[3] * w[8]); lit.way = V.unit(V.mix(tg.f, jf, 0.42)); lit.fire = w[8]; d = V.unit(V.sum(F[CHEST], 0.8, U[CHEST], -0.6, f, 0)); put4(lit.core, V.add(spot(J, CHEST, 22, -30, 0), d, 13), Math.max(0, d[2]) * (0.25 + w[8]));
    for (sd = 0; sd < 2; sd++) { limbs(out.S[sd], sd ? -1 : 1, B, w, h, b, flap); wing(out.S[sd], sd ? -1 : 1, B, w, ph, b, out.W[sd]); }
    out.far = out.S[0][10 * 12 + 11] < out.S[1][10 * 12 + 11] ? 0 : 1; return out;      // 奥にあるほうの翼
  }

  // ---------------------------------------------------------------- 足。g = 0 折りたたんで体へ引きつける 〜 1 爪を前へ出す。ga = 前足の分: 息をすう間は引きつけ（下げた顔に、手がかからない）、ほえる時に突き出す
  function limbs(S, sd, B, w, h, b, flap) {
    var f = B.f, u = B.u, s = [B.s[0] * sd, B.s[1] * sd, B.s[2] * sd], g = w[5], t = b - Math.floor(b / LOOP) * LOOP, ga = g * (1 - 0.70 * soft(8.5, 9.9, t) * (1 - soft(11.7, 12.5, t))), cl = h[3], sway = Math.sin(b * PI * 0.5 + sd * 0.7) * 0.10 + flap * 0.07, hint = V.unit(V.sum(f, 0.55, u, 0.85, s, 0));
    function D(g, p, q) { var a = p[0] + (q[0] - p[0]) * g + sway, c = p[1] + (q[1] - p[1]) * g, e = p[2] + (q[2] - p[2]) * g; return V.unit(V.sum(f, a, u, c, s, e)); }
    function leg(k0, at, p, ds, curl) {
      var i, d, v, z, c = Math.cos(curl), e = Math.sin(curl); for (i = 0; i < 3; i++) { d = ds[i]; v = V.square(hint, d); z = V.cross(d, v); if (sd < 0) z = [-z[0], -z[1], -z[2]]; bone(S, k0 + i, p, d, v, z, at[i]); p = V.add(p, d, at[i + 1] - at[i]); }
      bone(S, k0 + 3, p, V.sum(d, c, v, -e, f, 0), V.sum(v, c, d, e, f, 0), z, at[3]);
    }
    var c = CHEST, a = V.sum(out.P[c], 1, out.U[c], -20, s, 30); a = V.add(a, out.F[c], -2);
    leg(0, A.fore, a, [D(ga, [-0.70, -0.52, 0.42], [0.10, -0.74, 0.66]), D(ga, [0.40, -0.90, 0.05], [0.58 + cl * 0.28, -0.62 + cl * 0.66, 0.34 - cl * 0.14]), D(ga, [-0.45, -0.88, 0], [0.84, -0.34 + cl * 0.59, 0.10 - cl * 0.04])], 0.42 + 0.10 * cl + 0.10 * Math.sin(b * PI * 0.5 + sd));
    c = HIP; a = V.sum(out.P[c], 1, out.U[c], -8, s, 17); a = V.add(a, out.F[c], 10);
    leg(4, A.hind, a, [D(g, [0.40, -0.72, 0.52], [0.52, -0.66, 0.50]), D(g, [-0.92, -0.32, 0.05], [-0.60, -0.76, 0.12]), D(g, [-0.40, -0.90, 0], [0.42, -0.74, 0.12])], 0.36 + 0.10 * Math.sin(b * PI * 0.5 + 2 + sd));
  }

  // ---------------------------------------------------------------- 翼。肩 → ひじ → 手首 → 4 本の指。先へ行くほど、はばたきがおくれて、しなる
  function wing(S, sd, B, w, ph, b, W) {
    var o = [B.s[0] * sd, B.s[1] * sd, B.s[2] * sd], n = B.u, fw = B.f, lift = w[0], amp = w[1], v0 = (beat(ph + 0.02) - beat(ph - 0.02)) * 6, fold = mid(w[2] + 0.30 * mid(v0) * amp / 40), i, k;      // v0 > 0 = 振り上げ中。少したたむ
    var ga = DEG * (lift + amp * beat(ph)), gb = DEG * (lift * 0.86 + amp * 1.05 * beat(ph - 0.05)), gc = DEG * (lift * 0.66 + amp * 1.12 * beat(ph - 0.10)), gt = DEG * (lift * 0.5 + amp * 1.2 * beat(ph - 0.17)), tw = DEG * (w[4] + 9 * v0 * amp / 40), sw = w[3] + 0.26 * amp * beat(ph - 0.03);
    function way(g, al) {      // g = はばたきの角度、al = 翼の面の中での向き（0 = 外、90 = 前）
      var c = Math.cos(g), s = Math.sin(g), ox = o[0] * c + n[0] * s, oy = o[1] * c + n[1] * s, oz = o[2] * c + n[2] * s, nx = n[0] * c - o[0] * s, ny = n[1] * c - o[1] * s, nz = n[2] * c - o[2] * s, ct = Math.cos(tw), st = Math.sin(tw), x = Math.cos(al * DEG), y = Math.sin(al * DEG);
      return [ox * x + (fw[0] * ct + nx * st) * y, oy * x + (fw[1] * ct + ny * st) * y, oz * x + (fw[2] * ct + nz * st) * y];
    }
    function face(g) { var c = Math.cos(g), s = Math.sin(g), ct = Math.cos(tw), st = Math.sin(tw); return [(n[0] * c - o[0] * s) * ct - fw[0] * st, (n[1] * c - o[1] * s) * ct - fw[1] * st, (n[2] * c - o[2] * s) * ct - fw[2] * st]; }
    function set(j, p, d, up, x) { up = V.square(up, d); var z = sd > 0 ? V.cross(up, d) : V.cross(d, up); bone(S, j, p, d, up, z, x); }
    var root = V.add(V.sum(out.P[CHEST], 1, out.U[CHEST], 26, o, 24), out.F[CHEST], -14), da = way(ga, -20 - 48 * fold + sw), db = way(gb, 36 + 30 * fold + sw), elbow = V.add(root, da, A.arm[0]), wrist = V.add(elbow, db, A.arm[1]), nr = face(gc), back = way(gc, -90), tip = (gt - gc) * 0.75;
    set(8, root, da, face(ga), 0); set(9, elbow, db, face(gb), 0); set(10, wrist, way(gc, 20 - 60 * fold), nr, 0);
    for (i = 0; i < 4; i++) {      // 指: 先は後ろへ曲がり、はばたきにおくれる
      var L = A.finger[i], dr = way(gc, ANGLE[i][0] + (ANGLE[i][1] - ANGLE[i][0]) * fold + sw * 0.6), s = [0, A.knot[0], A.knot[1], 1], p = wrist, fl = Math.sin(b * 5.1 + i * 1.7) * 0.02;
      for (k = 0; k < 3; k++) { var m = (s[k] + s[k + 1]) / 2, d = V.unit(V.sum(dr, 1, back, 0.30 * m, nr, 2 * tip * m + fl * m)); set(11 + i * 3 + k, p, d, nr, s[k] * L); p = V.add(p, d, (s[k + 1] - s[k]) * L); }
    }
    W[0] = nr[0]; W[1] = nr[1]; W[2] = nr[2]; W[3] = Math.max(-0.45, Math.min(0.72, (0.42 - v0 * 0.85) * (1 - fold * 0.7)));      // 膜のふくらみ。打ち下ろすとき、大きくはらむ
  }

  // その拍に、龍が起こしている風。0〜1.6: 打ち下ろすたび、ほえるとき、手前へ飛びぬけるとき
  function puff(x, a) { return x <= 0 ? 0 : x / a * Math.exp(1 - x / a); }
  function gust(b) {
    b -= Math.floor(b / LOOP) * LOOP; var g = 0, i; for (i = -2; i <= 10; i += 2) g += 0.50 * puff(b - i, 0.42) + 0.50 * puff(b - i - LOOP, 0.42);
    return g + 1.15 * puff(b - 12.2, 1.1) + 1.35 * puff(b - 18.2, 0.8);
  }
  function roar(b) { b -= Math.floor(b / LOOP) * LOOP; var u = (b - 12.25) / 2.2, p = M.seen(lit.mouth); if (u <= 0 || u >= 1) return [0, 0, 0, 0]; return [p[0], p[1], 40 + 760 * (1 - (1 - u) * (1 - u)), 0.55 * (1 - u) * (1 - u) * Math.min(1, u * 12)]; }      // ほえた時に広がる輪: 場所・半径・強さ

  // ---------------------------------------------------------------- 描く道具（GLSL）
  // 体: a = 場所と種類、b = 面の向きと かげり、c = 絵の場所・ふち・光の道のり、d = 骨 2 本と重みと乱数。J = 骨の行列、B = 描く範囲
  var NJ = (CORE + SIDE) * 3, EYE = 'gl_Position=vec4(((vec2(600.,250.)-B.xy)*w+vec2(W.x,-W.y))*2./B.zw-w,1.00837*w-.1004,w);';
  var VS = 'precision highp float;attribute vec4 a,b,c,d;uniform vec4 B,J[' + NJ + '];varying vec3 N,W;varying vec4 K,Z;\n' +
    'void main(){int i=int(d.x+.5)*3,j=int(d.y+.5)*3;float g=d.z/32767.;vec4 p=vec4(a.xyz/32.,1.),q=b/32767.,x=mix(J[j],J[i],g),y=mix(J[j+1],J[i+1],g),z=mix(J[j+2],J[i+2],g);' +
    'W=vec3(dot(x,p),dot(y,p),dot(z,p));N=vec3(dot(x.xyz,q.xyz),dot(y.xyz,q.xyz),dot(z.xyz,q.xyz));K=vec4(a.w,q.w,c.zw/32767.);Z=vec4(c.xy/32767.,d.w/32767.,a.w>1.5&&a.w<2.5&&c.w>27852.?1.-smoothstep(-.45,.15,sign(a.z)*z.z):0.);float w=(1500.-W.z)/1500.;' + EYE + 'if(a.w>5.5)gl_Position.z-=.002*w;}';
  // 膜: 2 本の指の上の点の組。あいだを、はらませる。Y = ふくらみ・時計・左右、H = 翼の面の向きと、奥へずらす分（前から見ても、膜のうしろに腕の骨が消えないように）
  var WVS = 'precision highp float;attribute vec4 a,b,c;uniform vec4 B,Y,H,J[' + NJ + '];varying vec3 N,W;varying vec4 K;\n' +
    'vec3 at(vec4 p){int i=int(p.w+.5)*3;vec4 q=vec4(p.xyz/32.,1.);if(p.w<' + (CORE - 0.5).toFixed(1) + ')q.z*=Y.z;return vec3(dot(J[i],q),dot(J[i+1],q),dot(J[i+2],q));}\n' +
    'vec3 to(vec4 p){int i=int(p.w+.5)*3;return vec3(J[i].x,J[i+1].x,J[i+2].x)*(p.w<' + (CORE - 0.5).toFixed(1) + '?-1.:1.);}\n' +
    'void main(){float u=c.x/32767.,e=c.y/32767.,v=c.w/32767.;vec3 p=at(a),q=at(b),d=q-p;float L=length(d),m=4.*u*(1.-u),s=sin(3.1416*min(1.,e*.7+.08))*(c.z>2.5?smoothstep(.12,.80,e):1.);W=mix(p,q,u)+H.xyz*L*(.30*Y.x*m*s+.022*e*e*m*sin(Y.y*7.3+u*5.+e*4.+c.z));' +
    'N=cross(d+H.xyz*L*.30*Y.x*s*4.*(1.-2.*u),mix(to(a),to(b),u))*Y.z;K=vec4(u,e,c.z,v);float w=(1500.-W.z)/1500.;' + EYE + 'gl_Position.z=(1.00837-.1004/(w+H.w))*w;}';
  // 月を背にした影。内がわは暗いが、うろこの 1 枚ずつに、絵の筆づかいと、ふちの光が読める。T = はる絵、F = 遠さのかすみ・紅い月のうしろに隠れるか・光（胸からのどへ）・時計、G = 描く範囲と 1 画素の大きさ、E = 魔法陣の拍・口の開き、C・O = 胸の光・口の光（場所と強さ。まわりのうろこを照らす）
  var PRE = 'varying vec3 N,W;varying vec4 K;uniform vec4 F,G,E,C,O;\n' +
    'void look(out vec2 q,out vec3 n,out float f,out vec3 m,out float si){q=G.xy+gl_FragCoord.xy*G.zw;if(F.y>.5&&distance(q,vec3(RED).xy)<vec3(RED).z)discard;vec3 V=normalize(vec3(-W.xy,1500.-W.z));n=normalize(N);f=dot(n,V);if(f<0.){n=-n;f=-f;}m=moon(q);' +
      'vec2 d=vec3(RED).xy-q;d=vec2(d.x,-d.y)/max(60.,length(d));si=.5+.5*dot(n.xy,d);}\n' +
    'float lamp(vec4 l,vec3 n,float r){vec3 d=l.xyz-W;float q=dot(d,d);return l.w*max(0.,.22+.78*dot(n,d/sqrt(q+1.)))/(1.+q/(r*r));}\n' +
    'vec3 air(vec3 c,vec3 m){return mix(c,m*.26+vec3(.04,.02,.09),F.x);}\n';
  var FS = PRE + 'varying vec4 Z;void main(){vec2 q;vec3 n,m;float f,si;look(q,n,f,m,si);vec4 t=texture2D(T,Z.xy);float g=clamp((1.-t.a)*2.,0.,1.),e=1.-f,rim=pow(e,2.4)*(.30+1.1*si*si),k=K.x;vec3 al=t.rgb,c,hot=vec3(1.,.10,.42);vec4 o;' +
    'float pl=F.z*(.40+.60*pow(.5+.5*sin(K.w*11.-F.w*2.6),3.));' +      // すきまの光は、胸から、頭と尾へ流れる
    'if(k>4.5){o=vec4(al*(k<5.5?g*1.7:.24+.95*F.z),0.);gl_FragColor=o;return;}' +      // 目、胸の魔法陣（足し算）
    'float a1=lamp(vec4(C.xyz,.26+.80*C.w),n,46.),a2=lamp(O,n,70.);vec3 li=vec3(1.,.16,.52)*a1*1.5+vec3(1.,.24,.36)*a2*1.5;' +
    'if(k<.5){c=vec3(.010,.004,.018)+hot*(pl*.16*K.y+a1*.62)+m*rim*.5;}' +
    'else if(k<3.5){float ed=smoothstep(.80,.985,K.z),up=max(0.,n.y),l=dot(al,vec3(.33)),hi=max(al.r,max(al.g,al.b)),w=k>1.5&&k<2.5?1.:smoothstep(.36,.58,l)*smoothstep(.60,.34,(hi-min(al.r,min(al.g,al.b)))/(hi+.02))*(k>2.5&&K.z<.1?.30:1.);' +      // w = 白さ（角・爪・牙）
      'vec3 sky=vec3(.20,.17,.50)*(.16+.84*up)+vec3(.12,.20,.56)*max(0.,n.x)*.9+vec3(.40,.05,.20)*max(0.,-n.y)*(.30+.60*E.x);' +      // 空の青み、青い月、下の魔法陣の照り返し
      'float kd=max(0.,dot(n,vec3(.30,.70,.65))),sp=pow(kd,16.);kd*=kd;' +      // 面の明るさと、照り
      'c=al*(vec3(.060,.048,.090)*(k>2.5?2.3:1.)+sky*(.55+1.15*kd)*(k>2.5?1.35:1.)+li)*K.y+vec3(.42,.36,.86)*(sp*.26+ed*(.05+.30*kd))*K.y*(.35+l)+m*(rim*(.55+.8*l)+ed*.16*(.3+.7*e))*(.35+.65*K.y);' +
      'c+=w*al*(((k>1.5&&k<2.5?vec3(.200,.172,.240)*(K.w>.85?2.1:1.):vec3(.105,.090,.140))+vec3(.40,.35,.52)*kd+vec3(.30,.27,.38)*sp)*(.35+.65*K.y)+m*(.06+.26*e*si)+vec3(1.,.30,.58)*ed*.10);' +      // 角と爪は、うす紫の白。牙（道のり .85 より先）は、もう少し明るい象牙色
      'c+=vec3(1.,.16,.46)*g*(.26+1.1*pl)+step(k,1.5)*hot*(Z.z<.05?exp(min(0.,K.w)*6.)*(.30+.70*fract(Z.z*997.))*(smoothstep(.52,.22,K.y)*(.10+1.0*pl)+smoothstep(.98,.34,K.y)*(.05+.30*pl)+smoothstep(.84,1.,K.z)*step(.32,fract(Z.z*997.))*(.14+1.25*pl)):smoothstep(.40,.16,K.y)*step(.45,fract(Z.z*7.3))*(.10+pl*.85));c=mix(c,c*.30+al*vec3(.13,.02,.06)+li*.05,Z.w);}' +      // すきまの光。のどと腹では、うろこの継ぎ目を、胸から上がっていく
    'else{float a=E.y*(.4+.6*F.z);c=al*al*(vec3(.30,.13,.20)+vec3(1.25,.40,.66)*a)*K.y+a*a*mix(vec3(1.30,.62,.90),vec3(.30,.04,.12),K.y)+m*rim*.4;}' +      // 口の中
    'gl_FragColor=vec4(air(c,m),1.);}';
  // 膜: 向こうの月の光が、赤く透ける。骨の近くは厚く、まん中はうすい。血のすじ、破れたふち
  var WFS = PRE + 'void main(){vec2 q;vec3 n,m;float f,si;look(q,n,f,m,si);float u=K.x,v=K.y,d=texture2D(T,mix(Q.xy,Q.zw,vec2(u,v))).r*2.,b=min(u,1.-u);' +
    'float w=ns(vec2(u*6.+K.z*5.,v*5.))-.5,x=fract(u*3.+w*.30*v)-.5,v1=.5-abs(x),v2=abs(fract(v*4.+abs(x)*2.2+w*.7+K.z*.37)-.5),th=mix(.58,1.,smoothstep(0.,.075-.045*v,v1))*mix(.80,1.,smoothstep(0.,.10,v2))*mix(.42,1.,smoothstep(0.,.17,b))*mix(.66,1.,smoothstep(0.,.4,v))*mix(1.,d,.9);' +
    'float r=K.w+(ns(vec2(u*17.+K.z*9.,v*6.))-.5)*.05,al=smoothstep(1.,.985,r),e=smoothstep(.955,.99,r)*al;vec3 li=vec3(1.,.14,.36)*(lamp(C,n,80.)*.20+lamp(O,n,110.)*.13);' +
    'vec3 c=vec3(m.r*.86+m.b*.22,m.g*.20+m.r*.02,m.b*.36+m.r*.13)*th*(.42+.40*f)+(vec3(.115,.012,.070)*(.5+.5*f)+li)*th+m*pow(1.-f,3.)*.22+(m*.30+vec3(.10,.02,.06))*e;gl_FragColor=vec4(air(c,m),1.)*al*.97;}';
  R.MoonDragon = { LOOP: LOOP, art: A, frame: A ? frame : null, lit: lit, gust: gust, roar: roar, light: light, CORE: CORE, VS: VS, FS: FS, WVS: WVS, WFS: WFS };
})();

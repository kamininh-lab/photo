// 第6章 第3話「城山」：バイクに乗る、帝国の伝令（名のない兵。前の夕方の影も、同じ姿）
//   兵士の形は、第1話・第2話と同じ物（make_sora.py が、この前に HS として入れる）。乗る姿は用意が無いので、骨の向きを毎こま ここで計算する
//   HE = UP.newCourier(Z)  HE.step(dt)  HE.build(目)：バイク P.foes の 1 台ごとに 1 人。f.po に書くと、場面で姿を変えられる
//     f.po = { up 体を起こす, ly・lx 頭の向き, tw 上半身のひねり, L・R { p 手首の先（車体の座標）, k 強さ, F 指の向き, P 手のひらの向き }, foot 左足を地面へ, bow うつむく, fire 目の光 }
//   座標は車体と同じ：x 左・y 上・z 前
(function (G) {
  'use strict';
  var UP = G.UP, S = UP.SO, cl = UP.cl, sm = UP.sm, lerp = UP.lerp, HS = G.HS, PI = Math.PI;
  function add(a, b, k) { k = k === undefined ? 1 : k; return [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k]; } function dot(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; } function crs(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; } function len(a) { return Math.hypot(a[0], a[1], a[2]); } function unit(a) { var l = len(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }
  function qm(a, b) { return [a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1], a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0], a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3], a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2]]; }
  function qv(q, v) { var t = crs(q, v), u = crs(q, t); return [v[0] + 2 * (q[3] * t[0] + u[0]), v[1] + 2 * (q[3] * t[1] + u[1]), v[2] + 2 * (q[3] * t[2] + u[2])]; }
  function qa(a, b) { var c = crs(a, b), w = 1 + dot(a, b); if (w < 1e-5) return [1, 0, 0, 0]; var l = Math.sqrt(dot(c, c) + w * w); return [c[0] / l, c[1] / l, c[2] / l, w / l]; }
  function qx(a, r) { var s = Math.sin(r / 2); return [a[0] * s, a[1] * s, a[2] * s, Math.cos(r / 2)]; } function rx(r) { return qx([1, 0, 0], r); } function ry(r) { return qx([0, 1, 0], r); } function rz(r) { return qx([0, 0, 1], r); }
  function mix(a, b, k) { var s = a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3] < 0 ? -k : k, r = [0, 1, 2, 3].map(function (i) { return a[i] * (1 - k) + b[i] * s; }), l = Math.hypot(r[0], r[1], r[2], r[3]) || 1; return r.map(function (v) { return v / l; }); }
  // 3 本の軸（休みの形 A → いまの形 B）から、回り
  function qf(A, B) { var m = [0, 1, 2].map(function (r) { return [0, 1, 2].map(function (c) { return B[0][r] * A[0][c] + B[1][r] * A[1][c] + B[2][r] * A[2][c]; }); }), t = m[0][0] + m[1][1] + m[2][2], s; if (t > 0) { s = Math.sqrt(t + 1) * 2; return [(m[2][1] - m[1][2]) / s, (m[0][2] - m[2][0]) / s, (m[1][0] - m[0][1]) / s, s / 4]; } if (m[0][0] > m[1][1] && m[0][0] > m[2][2]) { s = Math.sqrt(1 + m[0][0] - m[1][1] - m[2][2]) * 2; return [s / 4, (m[0][1] + m[1][0]) / s, (m[0][2] + m[2][0]) / s, (m[2][1] - m[1][2]) / s]; } if (m[1][1] > m[2][2]) { s = Math.sqrt(1 + m[1][1] - m[0][0] - m[2][2]) * 2; return [(m[0][1] + m[1][0]) / s, s / 4, (m[1][2] + m[2][1]) / s, (m[0][2] - m[2][0]) / s]; } s = Math.sqrt(1 + m[2][2] - m[0][0] - m[1][1]) * 2; return [(m[0][2] + m[2][0]) / s, (m[1][2] + m[2][1]) / s, s / 4, (m[1][0] - m[0][1]) / s]; }
  var GLOW = { 1: [1.0, 0.44, 0.24], 2: [1.0, 0.80, 0.46], 3: [1.0, 0.66, 0.30], 4: [1.0, 0.60, 0.26], 5: [1.0, 0.72, 0.36] }, NO = {};

  UP.newCourier = function (Z) {
    var V = Z.V, M = HS.read(), m = M.g, nb = m.nb, by = m.by, LD = m.lods, ps = 1 / M.ps, W = UP.MAT.white.i, HE = { k: 1 }, P3 = new Float32Array(LD[0].nv * 6), RL = [], RW = [], BK = S.BIKE, big = 0, i;
    for (i = 0; i < nb; i++) { RL.push([m.rl[i * 3], m.rl[i * 3 + 1], m.rl[i * 3 + 2]]); RW.push([m.rw[i * 3], m.rw[i * 3 + 1], m.rw[i * 3 + 2]]); }
    LD.forEach(function (L) { big = Math.max(big, L.ni); L.S = new Int16Array(L.vb); L.U = new Uint8Array(L.vb); L.I = new Int8Array(L.vb); }); var HIDE = {}; HIDE[by.spear] = HIDE[by.lamp] = 1;
    var A0 = { L: [unit(RL[by.foreL]), unit(RL[by.handL])], R: [unit(RL[by.foreR]), unit(RL[by.handR])] }, HF = { L: unit(RL[by.finL]), R: unit(RL[by.finR]) }, buf = new ArrayBuffer(big * 28), f32 = new Float32Array(buf), i8 = new Int8Array(buf), u8 = new Uint8Array(buf), i32 = new Int32Array(buf), D = new Float32Array(nb * 12);
    // よろいと布は、厚みの無い 1 枚の面。うらから見える三角は、うら地の色で こちらへ向ける（外とう・かぶとの しころ・そで口が、すけて消えないように）
    function lining(n, eye) { var a = n * 7, b = a + 7, c = a + 14, ux = f32[b] - f32[a], uy = f32[b + 1] - f32[a + 1], uz = f32[b + 2] - f32[a + 2], vx = f32[c] - f32[a], vy = f32[c + 1] - f32[a + 1], vz = f32[c + 2] - f32[a + 2], j, t; if ((uy * vz - uz * vy) * (eye[0] - f32[a]) + (uz * vx - ux * vz) * (eye[1] - f32[a + 1]) + (ux * vy - uy * vx) * (eye[2] - f32[a + 2]) >= 0) return; for (j = 0; j < 7; j++) { t = i32[b + j]; i32[b + j] = i32[c + j]; i32[c + j] = t; } for (j = 0; j < 3; j++) { t = (n + j) * 28; i8[t + 12] = -i8[t + 12]; i8[t + 13] = -i8[t + 13]; i8[t + 14] = -i8[t + 14]; u8[t + 24] *= 0.66; u8[t + 25] *= 0.60; u8[t + 26] *= 0.72; } }
    function body(f, j) { return f.he = { t: j * 1.7, up: 0, ly: 0, lx: 0, tw: 0, foot: 0, bow: 0, kL: 0, kR: 0, sq: 0, v: 0, vy: 0, y: null, Q: [], X: [], pL: null, pR: null, q: V.addDyn(j ? LD[1].ni : big), lod: j ? 1 : 0, fire: 1 }; }

    // ---------- 姿 ----------
    function solve(f) {
      var h = f.he, po = f.po || NO, q = f.bk.q, Q = h.Q, X = h.X, t = h.t, sp = cl(h.v / 25, 0, 1), up = h.up, L = lerp(0.92, 0.10, up) + 0.22 * h.bow, jit = sp * (0.006 * Math.sin(t * 57) + 0.004 * Math.sin(t * 91)), rl = -q.lean * 0.28, k, e;
      function put(b, r) { var p = m.pa[b]; Q[b] = r; X[b] = p < 0 ? [0, 0, 0] : add(X[p], qv(Q[p], RL[b])); return X[b]; }
      put(0, [0, 0, 0, 1]); var Qh = qm(qm(ry(h.tw * 0.25), rz(rl * 0.5)), rx(L * 0.42)), Qs = qm(qm(ry(h.tw * 0.6), rz(rl * 0.75)), rx(L * 0.72)), Qc = qm(qm(ry(h.tw), rz(rl)), rx(L)); Q[1] = Qh; X[1] = [q.lean * 0.05, 0.880 + jit + h.sq, lerp(-0.300, -0.270, up)]; put(by.spine, Qs); put(by.chest, Qc);
      // 頭：前を見る。うつむく（bow）と、あごが下がる
      var Qd = qm(qm(rz(-q.lean * 0.4), ry(h.tw * 0.4 + h.ly)), rx(cl(0.10 + h.lx + 0.75 * h.bow + q.pit * 0.6, -0.7, 1.0))), Qn = mix(Qc, Qd, 0.5); put(by.neck, Qn); put(by.head, Qd);
      // 足：左足は、止まったときに地面へつく
      ['L', 'R'].forEach(function (s, n) { var d = n ? -1 : 1, T = by['thigh' + s], N = by['shin' + s], F = by['foot' + s], S0 = add(X[1], qv(Qh, RL[T])), g = n ? 0 : h.foot, tg = [lerp(d * (BK.peg[0] + 0.012), 0.36, g), lerp(BK.peg[1] + 0.090, 0.105, g), lerp(BK.peg[2] - 0.060, -0.02, g)], K = ik(S0, tg, len(RL[N]), len(RL[F]), [d * (0.30 + 0.25 * g), 0.45, 1]), a = unit(RL[N]), b = unit(RL[F]), Qa = qa(a, unit(add(K, S0, -1))), Qb = qm(qa(qv(Qa, b), unit(add(tg, K, -1))), Qa); put(T, Qa); put(N, Qb); put(F, qm(ry(d * (0.14 + 0.3 * g)), rx(0.04))); put(by['toe' + s], qm(ry(d * (0.14 + 0.3 * g)), rx(0.02))); h['th' + s] = unit(add(K, S0, -1)); h['sh' + s] = unit(add(tg, K, -1)); });
      // うで：持ち手をにぎる。po.L・po.R があれば、そこへ のばす
      ['L', 'R'].forEach(function (s, n) {
        var d = n ? -1 : 1, r = h['k' + s], w = po[s] || h['p' + s], gp = loc(f.bk, f.bk.fork([BK.grip[0] * d * 1.02, BK.grip[1], BK.grip[2]])), F = unit([-d * 0.06, -0.30, 0.95]), Pm = unit([0, -0.95, -0.30]), tg, Qv = qm(Qc, ry(-d * 0.12 * (1 - up))), C = by['clav' + s], A = by['arm' + s], B = by['fore' + s], H = by['hand' + s], S0, E, a, b, Qa, Qb, Qk, Th;
        tg = add(add(gp, F, -0.078), Pm, -0.028); if (r > 0.001 && w) { h['p' + s] = w; k = r * r * (3 - 2 * r); tg = [0, 1, 2].map(function (i) { return lerp(tg[i], w.p[i], k) + (i === 1 ? 0.10 : 0) * Math.sin(PI * k); }); if (w.F) { F = unit([0, 1, 2].map(function (i) { return lerp(F[i], w.F[i], k); })); Pm = [0, 1, 2].map(function (i) { return lerp(Pm[i], w.P[i], k); }); } } Pm = unit(add(Pm, F, -dot(Pm, F)));
        put(C, Qv); S0 = add(X[C], qv(Qv, RL[A])); E = ik(S0, tg, len(RL[B]), len(RL[H]), w && w.pole && r > 0.5 ? w.pole : [d * 0.95, -0.12, -0.35]); a = A0[s][0]; b = A0[s][1]; Qa = qa(a, unit(add(E, S0, -1))); Qb = qm(qa(qv(Qa, b), unit(add(tg, E, -1))), Qa); put(A, Qa); put(B, Qb);
        // 手：休みの形（指の向き・親指・手のひら）→ いまの形
        var f0 = HF[s], t0 = [0, 0, 1], p0 = crs(f0, t0).map(function (v) { return v * d; }); Th = crs(Pm, F).map(function (v) { return v * d; }); Qk = qf([f0, t0, p0], [F, Th, Pm]); put(H, Qk); var cu = lerp(1.25, w && w.open !== undefined ? w.open : 0.25, r > 0.5 ? 1 : 0), ax = crs(F, Pm); put(by['fin' + s], qm(qx(ax, cu), Qk)); put(by['fip' + s], qm(qx(ax, cu * 2.1), Qk)); put(by['thu' + s], qm(qx(ax, cu * 0.5), Qk)); put(by['pad' + s], qm(mix(Qv, Qa, 0.18), [0, 0, 0, 1])); });
      put(by.spear, Q[by.handR]); put(by.lamp, Q[by.handL]);
      // 外とう：走っているときは うしろへなびき、止まると 席のうしろに たれる
      var th = 1.30 + 0.35 * cl(-h.vy * 0.05, -0.6, 1) + q.pit, wd = sp; ['A', 'B', 'C'].forEach(function (s, c) { var Qp = Qc, b, r0, u, D1, wv; for (k = 0; k < 4; k++) { b = by['cape' + s + (k + 1)]; r0 = unit(k < 3 ? RL[by['cape' + s + (k + 2)]] : RL[b]); wv = wd * (0.20 * Math.sin(t * 12.5 - k * 1.15 + c * 0.7) + 0.10 * Math.sin(t * 20.3 - k * 1.7 + c * 1.9)) * (0.5 + 0.25 * k); u = lerp([0.34, 0.55, 1.05, 1.42][k] - 0.25 * up * (k < 2 ? 1 : 0), th * (0.82 + 0.07 * k), sm(0.05, 0.7, wd)) + wv; D1 = unit([(1 - c) * 0.07 + wd * 0.10 * Math.sin(t * 9.1 - k * 0.9 + c), -Math.cos(u), -Math.sin(u)]); e = qm(qa(qv(Qp, r0), D1), Qp); put(b, e); Qp = e; } });
      // 前の たれ布：ももの上に のる
      [['A', 'L'], ['B', 'R']].forEach(function (s) { var Qp = Qh, T = h['th' + s[1]], N = h['sh' + s[1]]; for (k = 0; k < 3; k++) { var b = by['tab' + s[0] + (k + 1)], r0 = unit(k < 2 ? RL[by['tab' + s[0] + (k + 2)]] : RL[b]), D1 = k < 2 ? unit(add(T, [0, 0.20 - 0.1 * k, 0.05])) : unit(add(add(T, N, 1.4), [0, 0, 0.4])); D1[1] += wd * 0.08 * Math.sin(t * 14 + k); e = qm(qa(qv(Qp, r0), unit(D1)), Qp); put(b, e); Qp = e; } });
    }
    function ik(S0, T, a, b, pole) { var Dv = add(T, S0, -1), l = cl(len(Dv), Math.abs(a - b) + 0.01, (a + b) * 0.997), u = unit(Dv), ca = cl((a * a + l * l - b * b) / (2 * a * l), -1, 1), p = unit(add(pole, u, -dot(pole, u))); return add(add(S0, u, a * ca), p, a * Math.sqrt(1 - ca * ca)); }
    function loc(bk, p) { var q = bk.m.bd, v = [p[0] - q[12], p[1] - q[13], p[2] - q[14]]; return [q[0] * v[0] + q[1] * v[1] + q[2] * v[2], q[4] * v[0] + q[5] * v[1] + q[6] * v[2], q[8] * v[0] + q[9] * v[1] + q[10] * v[2]]; } HE.loc = loc;
    // 骨の行列（休みの形 → 世界）
    function mats(f) {
      var h = f.he, w = f.bk.m.bd, b, j, r, q, x, o, c, R0; for (b = 0; b < nb; b++) { j = b * 12; q = h.Q[b]; x = h.X[b]; r = RW[b]; if (HIDE[b]) { D.fill(0, j, j + 12); for (c = 0; c < 3; c++) D[j + c * 4 + 3] = w[c] * x[0] + w[4 + c] * x[1] + w[8 + c] * x[2] + w[12 + c]; continue; } var X = q[0], Y = q[1], Zq = q[2], Wq = q[3]; R0 = [1 - 2 * (Y * Y + Zq * Zq), 2 * (X * Y - Zq * Wq), 2 * (X * Zq + Y * Wq), 2 * (X * Y + Zq * Wq), 1 - 2 * (X * X + Zq * Zq), 2 * (Y * Zq - X * Wq), 2 * (X * Zq - Y * Wq), 2 * (Y * Zq + X * Wq), 1 - 2 * (X * X + Y * Y)]; var tx = x[0] - (R0[0] * r[0] + R0[1] * r[1] + R0[2] * r[2]), ty = x[1] - (R0[3] * r[0] + R0[4] * r[1] + R0[5] * r[2]), tz = x[2] - (R0[6] * r[0] + R0[7] * r[1] + R0[8] * r[2]);
        for (c = 0; c < 3; c++) { o = j + c * 4; D[o] = w[c] * R0[0] + w[4 + c] * R0[3] + w[8 + c] * R0[6]; D[o + 1] = w[c] * R0[1] + w[4 + c] * R0[4] + w[8 + c] * R0[7]; D[o + 2] = w[c] * R0[2] + w[4 + c] * R0[5] + w[8 + c] * R0[8]; D[o + 3] = w[c] * tx + w[4 + c] * ty + w[8 + c] * tz + w[12 + c]; } } }
    // 皮をかぶせて、頂点の列へ
    function skin(f, eye) {
      var h = f.he, q = h.q, bq = f.bk.q, d = Math.hypot(bq.x - eye[0], bq.y - eye[1], bq.z - eye[2]); if (d > 330) { q.n = 0; return; } solve(f); mats(f);
      var L = LD[Math.max(h.lod, d < 15 ? 0 : d < 62 ? 1 : 2)], S1 = L.S, U = L.U, I = L.I, X = L.ix, two = !f.k && d < 62, i, o, a, b, w, v, n = 0, x, y, z, ex, ey, ez, r, j, gl, c, k;
      for (i = 0; i < L.nv; i++) { o = i * 8; b = i * 16; x = S1[o] * ps; y = S1[o + 1] * ps; z = S1[o + 2] * ps; a = U[b + 6] * 12; j = U[b + 7] * 12; w = U[b + 10] / 255; v = 1 - w; ex = Math.max(-1, I[b + 8] / 127); ey = Math.max(-1, I[b + 9] / 127); ez = 1 - Math.abs(ex) - Math.abs(ey); if (ez < 0) { r = (1 - Math.abs(ey)) * (ex >= 0 ? 1 : -1); ey = (1 - Math.abs(ex)) * (ey >= 0 ? 1 : -1); ex = r; } r = i * 6;
        for (c = 0; c < 3; c++) { var m0 = D[a + c * 4] * w + D[j + c * 4] * v, m1 = D[a + c * 4 + 1] * w + D[j + c * 4 + 1] * v, m2 = D[a + c * 4 + 2] * w + D[j + c * 4 + 2] * v; P3[r + c] = m0 * x + m1 * y + m2 * z + D[a + c * 4 + 3] * w + D[j + c * 4 + 3] * v; P3[r + 3 + c] = m0 * ex + m1 * ey + m2 * ez; } }
      for (i = 0; i < L.ni; i++) { v = X[i]; b = v * 16; r = v * 6; k = U[b + 11] & 7; gl = i >= L.glow; if (gl && k === 5) { i += 2 - i % 3; continue; } o = n * 7; f32[o] = P3[r]; f32[o + 1] = P3[r + 1]; f32[o + 2] = P3[r + 2]; f32[o + 4] = f32[o + 5] = 0.5; o = n * 28; w = 127 / (Math.hypot(P3[r + 3], P3[r + 4], P3[r + 5]) || 1); i8[o + 12] = P3[r + 3] * w; i8[o + 13] = P3[r + 4] * w; i8[o + 14] = P3[r + 5] * w; i8[o + 15] = W; if (gl) { c = GLOW[k] || GLOW[1]; w = h.fire; u8[o + 24] = cl(c[0] * w * 150, 8, 255); u8[o + 25] = cl(c[1] * w * 150, 8, 255); u8[o + 26] = cl(c[2] * w * 150, 8, 255); u8[o + 27] = 102 * w; } else { u8[o + 24] = Math.min(255, U[b + 12] * 0.74 + 6); u8[o + 25] = Math.min(255, U[b + 13] * 0.72 + 5); u8[o + 26] = Math.min(255, U[b + 14] * 0.72 + 6); u8[o + 27] = 0; } n++; if (two && !gl && i % 3 === 2) lining(n - 3, eye); }
      q.data(buf, n); q.al = f.k === 2 ? 0.40 * f.nr : f.k ? 0.62 * f.al * f.nr : f.al === undefined ? 1 : f.al; q.s = [bq.x, bq.y + 1.0, bq.z, 2.2]; q.gw = f.gw || (f.k === 2 ? [0.20, 0.72, 0.56] : f.k ? [0.9, 0.52, 0.16] : [0, 0, 0]);
    }

    // ---------- 毎こま ----------
    HE.step = function (dt) {
      var P = Z.P, R = Z.R; if (!P || !(dt > 0)) return; P.foes.forEach(function (f, j) {
        if (!f.on) { if (f.he) f.he.y = null; return; } var h = f.he || body(f, j), po = f.po || NO, k = function (r) { return 1 - Math.exp(-dt * r); }, q = f.bk.q, vy, ly = po.ly || 0, up = po.up || 0, lx = po.lx || 0; h.t += dt; h.v = f.v || 0; if (h.y === null) { h.y = q.y; h.vy = 0; } vy = cl((q.y - h.y) / dt, -14, 14); h.vy += (vy - h.vy) * k(12); h.y = q.y; h.sq += (cl(-h.vy * 0.006, -0.06, 0.05) - h.sq) * k(14);
        // 走っている間：追いつかれそうになると、肩ごしに ふりかえる。熱くなると、うつむく
        if (P.auto && !f.k && R && R.T.on && !f.po) { if (R.mode === 'chase' && R.gap < 34 && Math.sin(h.t * 0.9) > 0.55) ly = 1.15 * (R.P.d < R.T.d ? 1 : -1); if (R.mode === 'guard') up = 0.12; h.bow += (0.7 * sm(0.45, 1, R.T.h) - h.bow) * k(2); } else h.bow += ((po.bow || 0) - h.bow) * k(3.5);
        h.up += (up - h.up) * k(3.2); h.ly += (ly - h.ly) * k(5); h.lx += (lx - h.lx) * k(5); h.tw += ((po.tw || 0) + ly * 0.35 - h.tw) * k(4); h.foot += ((po.foot || 0) - h.foot) * k(5); h.fire += ((po.fire === undefined ? 1 : po.fire) - h.fire) * k(4); ['L', 'R'].forEach(function (s) { var w = po[s], g = w ? w.k === undefined ? 1 : w.k : 0; h['k' + s] += cl(g - h['k' + s], -dt * 2.2, dt * (w && w.sp || 1.9)); }); }); };
    // 姿 0：場面のはじめに、つなぎなしで その姿にする
    HE.snap = function (f) { var j = Z.P.foes.indexOf(f), h = f.he || body(f, j), po = f.po || NO; h.up = po.up || 0; h.ly = po.ly || 0; h.lx = po.lx || 0; h.tw = (po.tw || 0) + h.ly * 0.35; h.foot = po.foot || 0; h.bow = po.bow || 0; h.fire = po.fire === undefined ? 1 : po.fire; h.kL = po.L ? 1 : 0; h.kR = po.R ? 1 : 0; h.y = null; h.sq = 0; };
    // 体の骨の、世界の場所
    HE.at = function (f, bone, p) { var h = f.he, b = by[bone], x; if (!h || !h.Q[b]) return [f.bk.q.x, f.bk.q.y + 1.2, f.bk.q.z]; x = add(h.X[b], qv(h.Q[b], p || [0, 0, 0])); return f.bk.at(x, [0, 0, 0]); };
    HE.build = function (eye) { var P = Z.P; P.foes.forEach(function (f, j) { if (!f.on || f.nohe || (f.al !== undefined && f.al < 0.03) || f.nr < 0.03) { if (f.he) f.he.q.n = 0; return; } if (!f.he) body(f, j); skin(f, eye); }); };
    HE.wipe = function () { Z.P.foes.forEach(function (f) { f.po = null; f.gw = null; f.nohe = 0; if (f.he) f.he.q.n = 0; }); }; HE.put = HE.life = function () { }; HE.m = m; return HE;
  };
})(typeof window !== 'undefined' ? window : globalThis);

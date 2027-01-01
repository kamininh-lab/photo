// 動いている港と町：走る車・バス、湾の船と引き波、えんとつのけむり、船のけむり。見た目だけで、当たりは無い（中身は私の解釈）
//   Z.f(M) = 形（V がまとめて描く入れ物に入れる）、Z.each(t, eye, 描く) = いまの場所、Z.fx(S, t, y) = 引き波とけむり（光の粒の描き手 S に足す）
(function (G) {
  'use strict';
  var UP = G.UP, PI = Math.PI, TAU = PI * 2;
  UP.newLife = function (low) {
    var Z = { R: {} }, KT = UP.LANDKIT, T = UP.MAP.town, R = UP.rng(808), LN = [], C = UP.COL, SEA = UP.SEA_Y, i;
    // ---------- 車の通る線：[x, z] の列。日本なので左がわ通行 ----------
    function lane(f, a, b, v, gap) { var P = [], n = Math.max(2, Math.ceil(Math.abs(b - a) / 12)), i, L = 0, D = [0]; for (i = 0; i <= n; i++) { P.push(f(a + (b - a) * i / n)); if (i) { L += Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); D.push(L); } } var m = Math.max(1, Math.round(L / gap)), Q = []; for (i = 0; i < m; i++) Q.push({ s: (i + 0.10 + 0.62 * R()) * L / m, k: KIND[Math.floor(R() * KIND.length)] }); LN.push({ P: P, D: D, L: L, v: v, Q: Q }); }
    var KIND = ['c0', 'c1', 'c2', 'c3', 'c4', 'c5', 'c0', 'c4', 'c2', 'kei', 'kei', 'van', 'trk', 'bus'], g = low ? 74 : 44;
    // 臨海通り（海ぞいの広い道）
    [[-62.4, 1, 12.5], [-59.8, 1, 10.8], [-66.6, -1, 12.5], [-69.2, -1, 10.8]].forEach(function (q) { lane(function (z) { return [q[0], z]; }, -560 * q[1], 560 * q[1], q[2], g * 1.15); });
    // 町の広い通り：南北と東西
    T.X.forEach(function (x, i) { if (x[2] < 9 || x[0] < -430) return; var c = x[0] - x[2] / 2; [[2.0, 1], [5.0, 1], [-2.0, -1], [-5.0, -1]].forEach(function (q, j) { lane(function (z) { return KT.warp(c + q[0], z); }, -480 * q[1], 480 * q[1], 9.6 + (j % 2 ? 0 : 1.4), g * 1.5); }); });
    T.Z.forEach(function (z) { if (z[2] < 9 || Math.abs(z[1]) > 330) return; var c = z[1] + z[2] / 2; [[-2.4, 1], [2.4, -1]].forEach(function (q) { lane(function (x) { return KT.warp(x, c + q[0]); }, q[1] > 0 ? -560 : -73.5, q[1] > 0 ? -73.5 : -560, 9.2, g * 1.25); }); });
    // ---------- 湾の船：だ円をまわる（はしで消えない） ----------
    var SH = [
      { k: 's0', x: 900, z: -60, a: 540, b: 860, v: 8.5, p: 2.3, L: 96, W: 16, w: 1.0, f: [0, 24, -13] },
      { k: 's1', x: 700, z: 200, a: 330, b: 520, v: -5.6, p: 0.7, L: 64, W: 12, w: 0.8, f: [0, 18, -10] },
      { k: 's2', x: 262, z: -70, a: 88, b: 176, v: 4.6, p: 4.2, L: 24, W: 7, w: 1.0 },
      { k: 's3', x: 300, z: 330, a: 120, b: 150, v: -5.2, p: 1.2, L: 24, W: 7, w: 1.0 },
      { k: 's2', x: 420, z: 60, a: 170, b: 260, v: -6.4, p: 5.4, L: 24, W: 7, w: 1.15 },
      { k: 's4', x: 1500, z: -500, a: 560, b: 900, v: 7.0, p: 0.2, L: 120, W: 20, w: 0.7, f: [0, 27, -20] }];
    SH.forEach(function (s) { s.w1 = s.v / Math.sqrt((s.a * s.a + s.b * s.b) / 2); });
    function at(s, t) { var g = s.p + t * s.w1, dx = -Math.sin(g) * s.a * s.w1, dz = Math.cos(g) * s.b * s.w1; s.X = s.x + Math.cos(g) * s.a; s.Z = s.z + Math.sin(g) * s.b; s.Y = Math.atan2(dx, dz); s.H = 0.16 * Math.sin(t * 0.55 + s.p * 3) * (s.L > 40 ? 0.6 : 1); }
    // ---------- 形 ----------
    function lamp(M, w, h, z0, z1) { [-1, 1].forEach(function (s) { M.quad([s * w + 0.17, h - 0.08, z1], [s * w - 0.17, h - 0.08, z1], [s * w - 0.17, h + 0.09, z1], [s * w + 0.17, h + 0.09, z1], 'white', { c: [1, 0.97, 0.84], e: 0.95 }); M.quad([s * w - 0.17, h - 0.06, z0], [s * w + 0.17, h - 0.06, z0], [s * w + 0.17, h + 0.10, z0], [s * w - 0.17, h + 0.10, z0], 'white', { c: [1, 0.16, 0.12], e: 0.85 }); }); }
    function dark(M, w, l) { M.quad([-w, 0.04, l], [w, 0.04, l], [w, 0.04, -l], [-w, 0.04, -l], 'white', { c: [0.24, 0.26, 0.32], n: [0, 1, 0] }); }
    Z.f = function (M) {
      function add(k, f) { var s = M.count(); M.at(0, 0, 0, 0); f(); Z.R[k] = [s, M.count() - s]; }
      [[0.96, 0.97, 0.98], [0.22, 0.25, 0.31], [0.80, 0.22, 0.22], [0.24, 0.40, 0.72], [0.74, 0.78, 0.83], [0.92, 0.78, 0.30]].forEach(function (c, i) { add('c' + i, function () { dark(M, 1.05, 2.25); KT.car(M, 0, 0, 0, c); lamp(M, 0.60, 0.66, -2.08, 2.08); }); });
      add('kei', function () { dark(M, 0.95, 1.85); M.box(-0.72, 0.30, -1.70, 0.72, 1.05, 1.70, { s: 'white', c: [0.97, 0.98, 1.0], bev: 0.07, no: 'b' }); M.box(-0.68, 1.03, 0.25, 0.68, 1.72, 1.45, { s: 'cabin', c: [0.36, 0.46, 0.60], t: 'white', ct: [0.97, 0.98, 1.0], bev: 0.10, no: 'b' }); M.box(-0.70, 1.05, -1.66, -0.62, 1.34, 0.18, { s: 'white', c: [0.92, 0.94, 0.96] }); M.box(0.62, 1.05, -1.66, 0.70, 1.34, 0.18, { s: 'white', c: [0.92, 0.94, 0.96] }); M.box(-0.5, 1.05, -1.4, 0.5, 1.62, -0.2, { s: 'crate', c: [1, 0.95, 0.88] }); [-1.1, 1.1].forEach(function (q) { [-0.68, 0.68].forEach(function (p) { UP.wheelX(M, p, 0.30, q, 0.30, 0.18); }); }); lamp(M, 0.52, 0.72, -1.73, 1.73); });
      add('van', function () { dark(M, 1.08, 2.45); M.box(-0.88, 0.30, -2.25, 0.88, 1.10, 2.25, { s: 'white', c: [0.94, 0.95, 0.97], bev: 0.10, no: 'b' }); M.box(-0.82, 1.08, -2.18, 0.82, 1.96, 1.55, { s: 'cabin', c: [0.40, 0.48, 0.60], t: 'white', ct: [0.96, 0.97, 0.98], bev: 0.10, no: 'b' }); [-1.5, 1.5].forEach(function (q) { [-0.82, 0.82].forEach(function (p) { UP.wheelX(M, p, 0.33, q, 0.33, 0.20); }); }); lamp(M, 0.64, 0.74, -2.28, 2.28); });
      add('trk', function () { dark(M, 1.35, 4.5); KT.truck(M, 0, 0, 0, [0.30, 0.52, 0.80]); lamp(M, 0.84, 0.92, -4.24, 3.64); });
      add('bus', function () { dark(M, 1.45, 5.3); M.box(-1.2, 0.36, -5.0, 1.2, 1.55, 5.0, { s: 'white', c: [0.96, 0.95, 0.88], bev: 0.10, no: 'b' }); M.box(-1.21, 0.80, -4.95, 1.21, 1.06, 4.95, { s: 'white', c: [0.16, 0.56, 0.44], no: 'tb' }); M.box(-1.16, 1.53, -4.94, 1.16, 2.52, 4.94, { s: 'cabin', c: [0.44, 0.52, 0.62], t: 'white', no: 'tb' }); M.box(-1.2, 2.50, -5.0, 1.2, 2.94, 5.0, { s: 'white', c: [0.96, 0.95, 0.88], bev: 0.10 }); M.box(-0.7, 2.94, -2.0, 0.7, 3.12, 1.2, { s: 'white', c: [0.84, 0.86, 0.88] }); [-3.2, 3.0].forEach(function (q) { [-1.06, 1.06].forEach(function (p) { UP.wheelX(M, p, 0.48, q, 0.48, 0.26); }); }); lamp(M, 0.90, 0.82, -5.03, 5.03); });
      add('s0', function () { KT.ship(M, 0, 0, 0, 96, 16, 7.5, [0.86, 0.32, 0.26], 3, 1); }); add('s1', function () { KT.ship(M, 0, 0, 0, 64, 12, 5.4, [0.20, 0.44, 0.44], 2, 1); }); add('s2', function () { KT.ship(M, 0, 0, 0, 24, 6.4, 2.8, [0.24, 0.42, 0.80], 1); }); add('s3', function () { KT.ship(M, 0, 0, 0, 24, 6.4, 2.8, [0.86, 0.34, 0.24], 1); }); add('s4', function () { KT.ship(M, 0, 0, 0, 120, 20, 9, [0.28, 0.30, 0.38], 3, 1); });
    };
    // 描く(はじめと点の数, x, y, z, 向き, 半径)
    Z.each = function (t, eye, put) {
      var i, j, q, s, u, x, z, n, a; for (i = 0; i < LN.length; i++) { q = LN[i]; n = q.P.length - 1; for (j = 0; j < q.Q.length; j++) { s = (q.Q[j].s + q.v * t) % q.L; a = Math.min(n - 1, Math.floor(s / q.L * n)); while (a > 0 && q.D[a] > s) a--; while (a < n - 1 && q.D[a + 1] < s) a++; u = (s - q.D[a]) / (q.D[a + 1] - q.D[a]); x = q.P[a][0] + (q.P[a + 1][0] - q.P[a][0]) * u; z = q.P[a][1] + (q.P[a + 1][1] - q.P[a][1]) * u; if (Math.abs(x - eye[0]) > 560 || Math.abs(z - eye[2]) > 560) continue; put(Z.R[q.Q[j].k], x, 0, z, Math.atan2(q.P[a + 1][0] - q.P[a][0], q.P[a + 1][1] - q.P[a][1]), 5); } }
      for (i = 0; i < SH.length; i++) { s = SH[i]; at(s, t); put(Z.R[s.k], s.X, s.H, s.Z, s.Y, s.L * 0.62); }
    };
    // えんとつのけむり・引き波（雲の下にいるときだけ）
    var CH = KT.IND.O.filter(function (o) { return o.k && Math.abs(o.z) < 620; }).map(function (o) { return { x: o.x, y: o.h, z: o.z, r: o.r * 0.34 }; }).slice(0, low ? 3 : 7);
    function smoke(S, t, x, y, z, r, k, seed, dx, dz, c, al) { for (var i = 0; i < k; i++) { var u = (t * 0.11 + i / k + seed * 0.37) % 1, d = u * r * 26, q = r * (1.1 + 7.5 * Math.pow(u, 0.8)); S.sheet(9, x + dx * d + Math.sin(u * 5 + seed) * r * u, y + r * 0.6 + r * 11 * Math.pow(u, 0.7), z + dz * d, q, q * 0.86, c, al * Math.min(1, u * 7) * Math.pow(1 - u, 1.4), u * 1.6 + seed, seed + i * 0.13, 0, 1); } }
    Z.fx = function (S, t, y) {
      if (y > UP.CLOUD_Y - 6) return; var l = S.lit || [1, 1, 1], W = [0.86 * l[0], 0.88 * l[1], 0.92 * l[2]]; CH.forEach(function (c, i) { smoke(S, t, c.x, c.y, c.z, c.r, 9, i * 1.7, 0.62, 0.30, W, 0.62); });
      SH.forEach(function (s, i) { at(s, t); var c = Math.cos(s.Y), n = Math.sin(s.Y), L = s.L * (s.L > 40 ? 2.1 : 3.4), w = s.W * (s.L > 40 ? 2.0 : 2.3), b = s.L * 0.5 - L * 0.5; S.put(12, s.X + n * b, SEA + 0.10, s.Z + c * b, c * w, 0, -n * w, n * L / 2, 0, c * L / 2, W, 0.95 * s.w, i * 0.37, s.L / L, 0, 1); if (s.f) smoke(S, t, s.X + n * s.f[2], s.f[1], s.Z + c * s.f[2], 1.1, 7, i * 2.3, -n * 0.7 * Math.sign(s.v), -c * 0.7 * Math.sign(s.v), [0.62 * l[0], 0.64 * l[1], 0.68 * l[2]], 0.40); });
    };
    return Z;
  };
})(typeof window !== 'undefined' ? window : globalThis);

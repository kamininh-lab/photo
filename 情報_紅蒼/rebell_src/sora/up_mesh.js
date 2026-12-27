// 形をためる道具。1 頂点 = 場所 3・向き 3・絵の場所 2・絵の番号 1・色 3・光 1 の 13 個の数
//   面は、外から見て左まわり。絵の場所は m（絵 1 枚が何 m か）で数えるので、広い面では絵がくり返す
(function (G) {
  'use strict';
  var UP = G.UP, PI = Math.PI, TAU = PI * 2, W1 = [1, 1, 1];
  function sub(a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; }
  function crs(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  function nrm(a) { var l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }
  function mul(c, k) { return typeof k === 'number' ? [c[0] * k, c[1] * k, c[2] * k] : [c[0] * k[0], c[1] * k[1], c[2] * k[2]]; }
  UP.vec = { sub: sub, crs: crs, nrm: nrm, mul: mul };
  UP.STRIDE = 13;

  UP.mesh = function () {
    var M = { a: [] }, a = M.a, T = { x: 0, y: 0, z: 0, c: 1, s: 0, k: 1 }, mats = UP.MAT;
    M.at = function (x, y, z, yaw, k) { T.x = x; T.y = y; T.z = z; T.c = Math.cos(yaw || 0); T.s = Math.sin(yaw || 0); T.k = k || 1; return M; };
    M.count = function () { return a.length / 13; };
    function P(p, n, u, v, l, c, e) { var x = p[0] * T.k, y = p[1] * T.k, z = p[2] * T.k; a.push(T.x + x * T.c + z * T.s, T.y + y, T.z - x * T.s + z * T.c, n[0] * T.c + n[2] * T.s, n[1], -n[0] * T.s + n[2] * T.c, u, v, l, c[0], c[1], c[2], e || 0); }
    M.p = P;
    function mat(k) { var m = mats[k]; if (!m) throw new Error('知らない絵: ' + k); return m; }
    // 四角い面：p0 左下・p1 右下・p2 右上・p3 左上。o = { c 色, cb 下の色, e 光, uv [u0,v0,u1,v1], fit 1 枚をぴったり, n 向き, n4 角ごとの向き, off [u,v] }
    M.quad = function (p0, p1, p2, p3, k, o) {
      o = o || {}; var m = mat(k), n = o.n || nrm(crs(sub(p1, p0), sub(p3, p0))), c = o.c || W1, b = o.cb || c, q = o.uv; if (!q) { if (o.fit) q = [0, 0, 1, 1]; else { var w = Math.hypot.apply(null, sub(p1, p0)) / m.w, h = Math.hypot.apply(null, sub(p3, p0)) / m.h; q = [o.mid ? -w / 2 + 0.5 : 0, 0, o.mid ? w / 2 + 0.5 : w, h]; if (o.off) { q[0] += o.off[0]; q[2] += o.off[0]; q[1] += o.off[1]; q[3] += o.off[1]; } } } var N = o.n4 || [n, n, n, n], e = o.e || 0, i = m.i;
      P(p0, N[0], q[0], q[1], i, b, e); P(p1, N[1], q[2], q[1], i, b, e); P(p2, N[2], q[2], q[3], i, c, e); P(p0, N[0], q[0], q[1], i, b, e); P(p2, N[2], q[2], q[3], i, c, e); P(p3, N[3], q[0], q[3], i, c, e); return M;
    };
    M.tri = function (p0, p1, p2, k, o) { o = o || {}; var n = o.n || nrm(crs(sub(p1, p0), sub(p2, p0))), i = mat(k).i, c = o.c || W1; P(p0, n, 0, 0, i, c, o.e); P(p1, n, 1, 0, i, c, o.e); P(p2, n, 0.5, 1, i, c, o.e); return M; };
    // 箱。o = { t 上, s よこ, f 前後（±z）, b 下, c 色, ct 上の色, e, ao 下のかげり, bev 上のふちの面取り, fit よこ 1 枚, ft 上 1 枚, no: 'tbxz' 作らない面 }
    M.box = function (x0, y0, z0, x1, y1, z1, o) {
      o = o || {}; var s = o.s || 'white', t = o.t || s, f = o.f || s, b = o.b || s, c = o.c || W1, ct = o.ct || c, cf = o.cf || c, ao = o.ao === undefined ? 0.74 : o.ao, no = o.no || '', v = o.bev || 0, y = y1 - v, S = { c: c, cb: mul(c, ao), e: o.e, fit: o.fit, mid: o.mid }, F = { c: cf, cb: mul(cf, ao), e: o.e, fit: o.fit, mid: o.mid }, X0 = x0 + v, X1 = x1 - v, Z0 = z0 + v, Z1 = z1 - v;
      if (no.indexOf('t') < 0) M.quad([X0, y1, Z1], [X1, y1, Z1], [X1, y1, Z0], [X0, y1, Z0], t, { c: ct, e: o.et === undefined ? o.e : o.et, fit: o.ft, mid: o.mid });
      if (v && no.indexOf('t') < 0) { var B = { c: mul(ct, 1.16), e: o.e }; M.quad([x0, y, z1], [x1, y, z1], [X1, y1, Z1], [X0, y1, Z1], t, B); M.quad([x1, y, z0], [x0, y, z0], [X0, y1, Z0], [X1, y1, Z0], t, B); M.quad([x1, y, z1], [x1, y, z0], [X1, y1, Z0], [X1, y1, Z1], t, B); M.quad([x0, y, z0], [x0, y, z1], [X0, y1, Z1], [X0, y1, Z0], t, B); }
      if (no.indexOf('z') < 0) { M.quad([x0, y0, z1], [x1, y0, z1], [x1, y, z1], [x0, y, z1], f, F); M.quad([x1, y0, z0], [x0, y0, z0], [x0, y, z0], [x1, y, z0], o.k || f, F); }
      if (no.indexOf('x') < 0) { M.quad([x1, y0, z1], [x1, y0, z0], [x1, y, z0], [x1, y, z1], s, S); M.quad([x0, y0, z0], [x0, y0, z1], [x0, y, z1], [x0, y, z0], s, S); }
      if (no.indexOf('b') < 0) M.quad([x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1], b, { c: mul(c, ao * 0.86), e: o.eb, fit: o.fb }); return M;
    };
    M.cbox = function (x, y, z, w, h, d, o) { return M.box(x - w / 2, y, z - d / 2, x + w / 2, y + h, z + d / 2, o); };
    // p から q へのびる角材（太さ w × h）
    M.beam = function (p, q, w, h, k, o) {
      o = o || {}; var d = nrm(sub(q, p)), u = Math.abs(d[1]) > 0.95 ? [1, 0, 0] : [0, 1, 0], r = nrm(crs(d, u)), v = crs(r, d), c = o.c || W1, i; w /= 2; h /= 2; function at(b, a, e) { return [b[0] + r[0] * a * w + v[0] * e * h, b[1] + r[1] * a * w + v[1] * e * h, b[2] + r[2] * a * w + v[2] * e * h]; }
      var A = [[-1, -1], [1, -1], [1, 1], [-1, 1]]; for (i = 0; i < 4; i++) { var a0 = A[i], a1 = A[(i + 1) % 4]; M.quad(at(p, a1[0], a1[1]), at(p, a0[0], a0[1]), at(q, a0[0], a0[1]), at(q, a1[0], a1[1]), k, { c: i === 2 ? mul(c, 1.08) : i === 0 ? mul(c, 0.75) : c, e: o.e }); } if (!o.open) { M.quad(at(p, -1, -1), at(p, 1, -1), at(p, 1, 1), at(p, -1, 1), k, { c: c, e: o.e }); M.quad(at(q, 1, -1), at(q, -1, -1), at(q, -1, 1), at(q, 1, 1), k, { c: c, e: o.e }); } return M;
    };
    // 丸い棒・管（点の列にそって）
    M.tube = function (L, r, n, k, o) {
      o = o || {}; var i, j, R = [], c = o.c || W1, m = mat(k), len = 0; for (i = 0; i < L.length; i++) { var d = nrm(sub(L[Math.min(i + 1, L.length - 1)], L[Math.max(i - 1, 0)])), u = Math.abs(d[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0], a1 = nrm(crs(d, u)), b1 = crs(a1, d), ring = []; if (i) len += Math.hypot.apply(null, sub(L[i], L[i - 1])); for (j = 0; j <= n; j++) { var g = j / n * TAU, x = Math.cos(g), y = Math.sin(g), N = [a1[0] * x + b1[0] * y, a1[1] * x + b1[1] * y, a1[2] * x + b1[2] * y], rr = typeof r === 'function' ? r(i / (L.length - 1)) : r; ring.push([[L[i][0] + N[0] * rr, L[i][1] + N[1] * rr, L[i][2] + N[2] * rr], N, len]); } R.push(ring); }
      for (i = 0; i < R.length - 1; i++) for (j = 0; j < n; j++) { var A = R[i][j], B = R[i][j + 1], C = R[i + 1][j + 1], D = R[i + 1][j], v0 = A[2] / m.h, v1 = D[2] / m.h, u0 = j / n * (o.ru || 1), u1 = (j + 1) / n * (o.ru || 1), e = o.e || 0; P(A[0], A[1], u0, v0, m.i, c, e); P(C[0], C[1], u1, v1, m.i, c, e); P(B[0], B[1], u1, v0, m.i, c, e); P(A[0], A[1], u0, v0, m.i, c, e); P(D[0], D[1], u0, v1, m.i, c, e); P(C[0], C[1], u1, v1, m.i, c, e); } return M;
    };
    // 回してできる形：L = [[半径, 高さ, 色?], …] 下から上へ（外がわが表）
    M.lathe = function (cx, cz, L, n, k, o) {
      o = o || {}; var m = mat(k), i, j, c = o.c || W1, vv = 0, V = [0], a0 = o.a0 || 0; for (i = 1; i < L.length; i++) { vv += Math.hypot(L[i][0] - L[i - 1][0], L[i][1] - L[i - 1][1]); V.push(vv); } var tot = vv || 1;
      function nr(i) { var a = L[Math.max(0, i - 1)], b = L[Math.min(L.length - 1, i + 1)], x = b[1] - a[1], y = -(b[0] - a[0]), l = Math.hypot(x, y) || 1; return [x / l, y / l]; }
      for (i = 0; i < L.length - 1; i++) { var A = L[i], B = L[i + 1], na = o.flat ? null : nr(i), nb = o.flat ? null : nr(i + 1); if (!na) { var x = B[1] - A[1], y = -(B[0] - A[0]), l = Math.hypot(x, y) || 1; na = nb = [x / l, y / l]; } var ca = A[2] || c, cb = B[2] || c, v0 = o.fit ? V[i] / tot : V[i] / m.h, v1 = o.fit ? V[i + 1] / tot : V[i + 1] / m.h, ru = o.ru || (o.fit ? 1 : Math.max(1, Math.round(TAU * Math.max(A[0], B[0]) / m.w))), e = o.e || 0;
        for (j = 0; j < n; j++) { var g0 = a0 + j / n * TAU, g1 = a0 + (j + 1) / n * TAU, s0 = Math.sin(g0), c0 = Math.cos(g0), s1 = Math.sin(g1), c1 = Math.cos(g1), u0 = j / n * ru, u1 = (j + 1) / n * ru, p = [cx + A[0] * s0, A[1], cz + A[0] * c0], q = [cx + A[0] * s1, A[1], cz + A[0] * c1], r = [cx + B[0] * s1, B[1], cz + B[0] * c1], t = [cx + B[0] * s0, B[1], cz + B[0] * c0], n0 = [na[0] * s0, na[1], na[0] * c0], n1 = [na[0] * s1, na[1], na[0] * c1], n2 = [nb[0] * s1, nb[1], nb[0] * c1], n3 = [nb[0] * s0, nb[1], nb[0] * c0]; if (A[0] > 1e-4) { P(p, n0, u0, v0, m.i, ca, e); P(q, n1, u1, v0, m.i, ca, e); P(r, n2, u1, v1, m.i, cb, e); } if (B[0] > 1e-4) { P(p, n0, u0, v0, m.i, ca, e); P(r, n2, u1, v1, m.i, cb, e); P(t, n3, u0, v1, m.i, cb, e); } } } return M;
    };
    // 丸い板（上向き。dn で下向き）。絵は、まん中から外へ 1 枚
    M.disc = function (cx, y, cz, r, n, k, o) { o = o || {}; var m = mat(k), c = o.c || W1, j, N = [0, o.dn ? -1 : 1, 0], a0 = o.a0 || 0, rp = o.rep ? r / m.w : 0.5; for (j = 0; j < n; j++) { var g0 = a0 + j / n * TAU, g1 = a0 + (j + 1) / n * TAU, p = [cx + r * Math.sin(g0), y, cz + r * Math.cos(g0)], q = [cx + r * Math.sin(g1), y, cz + r * Math.cos(g1)], cc = o.cc || c; if (o.dn) { var t = p; p = q; q = t; t = g0; g0 = g1; g1 = t; } P([cx, y + (o.up || 0), cz], N, 0.5, 0.5, m.i, cc, o.e); P(p, N, 0.5 + rp * Math.sin(g0), 0.5 - rp * Math.cos(g0), m.i, c, o.e); P(q, N, 0.5 + rp * Math.sin(g1), 0.5 - rp * Math.cos(g1), m.i, c, o.e); } return M; };
    M.cyl = function (cx, y0, cz, r0, r1, h, n, k, o) { o = o || {}; var c = o.c || W1, v = o.bev || 0, L = [[r0, y0, mul(c, o.ao === undefined ? 0.78 : o.ao)], [r1, y0 + h - v, c]]; if (v) L.push([r1 - v, y0 + h, mul(c, 1.15)]); M.lathe(cx, cz, L, n, k, { flat: v ? 1 : 0, c: c, e: o.e, ru: o.ru, fit: o.fit, a0: o.a0 }); if (!o.open) { M.disc(cx, y0 + h, cz, r1 - v, n, o.t || k, { c: o.ct || c, e: o.et === undefined ? o.e : o.et, rep: o.rep, a0: o.a0 }); if (!o.nob) M.disc(cx, y0, cz, r0, n, o.b || k, { c: mul(c, 0.62), dn: 1, rep: o.rep, a0: o.a0, e: o.eb }); } return M; };
    // 少ない点から、なめらかな横顔の線を作る（[半径, 高さ] の列 → n 段）
    M.smooth = function (L, n) { var R = [], i, m = L.length - 1; for (i = 0; i <= n; i++) { var t = i / n * m, k = Math.min(m - 1, Math.floor(t)), f = t - k, a = L[Math.max(0, k - 1)], b = L[k], c = L[k + 1], d = L[Math.min(m, k + 2)], h = function (j) { return 0.5 * (2 * b[j] + (c[j] - a[j]) * f + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * f * f + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * f * f * f); }; R.push([Math.max(0.004, h(0)), h(1)]); } return R; };
    // 布や紙を、たてに n 枚つないだ丸い物（気球・紙風船）。1 枚ごとに少しふくらむ。b = ふくらみ、s = 1 枚の分け方
    M.gores = function (L, n, cols, o) {
      o = o || {}; var s = o.s || 4, w = TAU / n, b = o.b === undefined ? 0.035 : o.b, k, j, i, V = [0], sh = o.sh || [1, 1]; for (k = 1; k < L.length; k++) V.push(V[k - 1] + Math.hypot(L[k][0] - L[k - 1][0], L[k][1] - L[k - 1][1])); var tot = V[V.length - 1];
      function pt(k, g, u) { var r = L[k][0] * (1 + b * (Math.sin(PI * u) - 1)); return [Math.sin(g) * r, L[k][1], Math.cos(g) * r]; }
      function nr(k, g, u) { var A = L[Math.max(0, k - 1)], B = L[Math.min(L.length - 1, k + 1)], x = B[1] - A[1], y = A[0] - B[0], l = Math.hypot(x, y) || 1, t = g + (u - 0.5) * b * 7; return [Math.sin(t) * x / l, y / l, Math.cos(t) * x / l]; }
      for (j = 0; j < n; j++) for (i = 0; i < s; i++) for (k = 0; k < L.length - 1; k++) { var u0 = i / s, u1 = (i + 1) / s, g0 = (j + u0) * w, g1 = (j + u1) * w, c = cols[j % cols.length], f0 = sh[0] + (sh[1] - sh[0]) * V[k] / tot, f1 = sh[0] + (sh[1] - sh[0]) * V[k + 1] / tot; M.quad(pt(k, g0, u0), pt(k, g1, u1), pt(k + 1, g1, u1), pt(k + 1, g0, u0), o.k || 'gore', { uv: [u0, V[k] / tot * (o.rv || 1), u1, V[k + 1] / tot * (o.rv || 1)], n4: [nr(k, g0, u0), nr(k, g1, u1), nr(k + 1, g1, u1), nr(k + 1, g0, u0)], c: mul(c, f1), cb: mul(c, f0), e: o.e }); }
      return M;
    };
    // もこもこ（雲・丸い物）。flat = 上をどこで平らにするか
    M.puff = function (cx, cy, cz, rx, ry, rz, k, o) {
      o = o || {}; var nu = o.nu || 10, nv = o.nv || 7, m = mat(k), i, j, c = o.c || W1, cb = o.cb || mul(c, 0.8), R = []; for (i = 0; i <= nv; i++) { var t = -PI / 2 + PI * i / nv, y = Math.sin(t), q = Math.cos(t), row = []; for (j = 0; j <= nu; j++) { var g = j / nu * TAU + (o.a || 0), x = q * Math.sin(g), z = q * Math.cos(g), Y = cy + y * ry, n = nrm([x / rx, y / ry, z / rz]); if (o.flat !== undefined && Y > o.flat) { Y = o.flat + (Y - o.flat) * 0.12; n = nrm([n[0] * 0.3, 1, n[2] * 0.3]); } var w = (y + 1) / 2; row.push([[cx + x * rx, Y, cz + z * rz], n, [cb[0] + (c[0] - cb[0]) * w, cb[1] + (c[1] - cb[1]) * w, cb[2] + (c[2] - cb[2]) * w], j / nu * 2, i / nv]); } R.push(row); }
      for (i = 0; i < nv; i++) for (j = 0; j < nu; j++) { var A = R[i][j], B = R[i][j + 1], C = R[i + 1][j + 1], D = R[i + 1][j], e = o.e || 0; if (i > 0) { P(A[0], A[1], A[3], A[4], m.i, A[2], e); P(B[0], B[1], B[3], B[4], m.i, B[2], e); P(C[0], C[1], C[3], C[4], m.i, C[2], e); } if (i < nv - 1) { P(A[0], A[1], A[3], A[4], m.i, A[2], e); P(C[0], C[1], C[3], C[4], m.i, C[2], e); P(D[0], D[1], D[3], D[4], m.i, D[2], e); } } return M;
    };
    // 平らな多角形を、下へのばした形（星など）。L = [[x, z], …] 上から見て左まわり
    M.prism = function (L, y0, y1, k, o) { o = o || {}; var c = o.c || W1, n = L.length, m = mat(o.t || k), i, r = 0, cx = 0, cz = 0; L.forEach(function (p) { r = Math.max(r, Math.hypot(p[0], p[1])); }); for (i = 0; i < n; i++) { var p = L[i], q = L[(i + 1) % n], N = [0, 1, 0], uv = function (p) { return [0.5 + p[0] / r / 2, 0.5 - p[1] / r / 2]; }, a1 = uv(p), b1 = uv(q); P([cx, y1 + (o.up || 0), cz], N, 0.5, 0.5, m.i, o.cc || c, o.et); P([p[0], y1, p[1]], N, a1[0], a1[1], m.i, o.ct || c, o.et); P([q[0], y1, q[1]], N, b1[0], b1[1], m.i, o.ct || c, o.et); M.quad([p[0], y0, p[1]], [q[0], y0, q[1]], [q[0], y1, q[1]], [p[0], y1, p[1]], k, { c: c, cb: mul(c, 0.8), e: o.e }); P([cx, y0, cz], [0, -1, 0], 0.5, 0.5, m.i, mul(c, 0.7), o.eb); P([q[0], y0, q[1]], [0, -1, 0], b1[0], b1[1], m.i, mul(c, 0.7), o.eb); P([p[0], y0, p[1]], [0, -1, 0], a1[0], a1[1], m.i, mul(c, 0.7), o.eb); } return M; };
    return M;
  };
})(typeof window !== 'undefined' ? window : globalThis);

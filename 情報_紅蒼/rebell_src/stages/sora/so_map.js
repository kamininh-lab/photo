// 第6章 第2話「空」：鹿児島の街の地図（so_chizu.js）を開いて、高さ・建物・道・海を しらべる道具。画面には触らない
//   Q = UP.MP（UP.openMap() のあと）
//     b 建物 { n, P 点 [x, z, …], s 輪のはじめ, k 種類, r 屋根, h 高さ m, f 階, e 辺のしるし, y 地面の高さ }  tiles 200 m のます [{ x, z, a, b }]
//     r 道 { n, P, s, c 種類, a 右の広さ, b 左の広さ, i はじめの あけ, o 終わりの あけ, f しるし }  w 歩道  x 横断歩道  p 小道と階段  tram 市電  rail 鉄道
//     a 面 { k 種類 }  tree・lamp・sig・vend・stop・bench・shop 点の列  fb 遠くの大きな建物  land・lanf 陸の三角  mark 目印の建物の形
//   建物の種類：0 家 1 集合住宅 2 事務所 3 小さなビル 4 大きな店 5 ホテル 6 学校 7 病院 8 倉庫 9 役所など 10 社寺 11 立体駐車場 12 屋根だけ 13 教会 14 小屋
//   辺のしるし：0 となりがすぐ 1 道に向く 2 かくれる 3 あいている
(function (G) {
  'use strict';
  var UP = G.UP, S = UP.SO, cl = UP.cl, sm = UP.sm, lerp = UP.lerp;
  UP.openMap = async function () {
    var a = atob(UP.CHIZU), u = new Uint8Array(a.length), i; for (i = 0; i < a.length; i++) u[i] = a.charCodeAt(i); UP.CHIZU = a = null;
    var B = new Uint8Array(await new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()), hn = B[0] | B[1] << 8 | B[2] << 16 | B[3] << 24, J = JSON.parse(new TextDecoder().decode(B.subarray(4, 4 + hn))), o = 4 + hn; u = null;
    function sec(n) { var q = J.ix[n]; return B.subarray(o + q[0], o + q[0] + q[1]); }
    function num(n, c) { var b = sec(n), k = b.length / c, r = new Int32Array(c), i, v; for (i = 0; i < c; i++) { v = b[i] | b[c + i] << 8; if (k > 2) v |= b[2 * c + i] << 16; r[i] = v & 1 ? -(v + 1) / 2 : v / 2; } return r; }
    function cnt(n, c, w) { var b = sec(n), r = new Int32Array(c + 1), i; for (i = 0; i < c; i++) r[i + 1] = r[i] + (w === 2 ? b[2 * i] | b[2 * i + 1] << 8 : b[i]); return r; }
    function lines(n, c, tot, w, k) { var s = cnt(n + '.n', c, w), X = num(n + '.x', tot), Z = num(n + '.z', tot), P = new Float32Array(tot * 2), i, j, fx = 0, fz = 0, x, z; for (i = 0; i < c; i++) { x = fx += X[s[i]]; z = fz += Z[s[i]]; P[2 * s[i]] = x / k; P[2 * s[i] + 1] = z / k; for (j = s[i] + 1; j < s[i + 1]; j++) { x += X[j]; z += Z[j]; P[2 * j] = x / k; P[2 * j + 1] = z / k; } } return { n: c, s: s, P: P }; }
    function L(n) { var m = J[n]; return lines(n, m[0], m[1], m[2], m[3]); }
    function pts(n) { var m = J[n], X = num(n + '.x', m[0]), Z = num(n + '.z', m[0]), P = new Float32Array(m[0] * 2), x = 0, z = 0, i; for (i = 0; i < m[0]; i++) { x += X[i]; z += Z[i]; P[2 * i] = x / m[1]; P[2 * i + 1] = z / m[1]; } return { n: m[0], P: P }; }
    function tris(n) { var m = J[n], X = num(n + '.x', m[0]), Z = num(n + '.z', m[0]), I = num(n + '.i', m[1] * 3), P = new Float32Array(m[0] * 2), x = 0, z = 0, i; for (i = 0; i < m[0]; i++) { x += X[i]; z += Z[i]; P[2 * i] = x / m[3]; P[2 * i + 1] = z / m[3]; } for (i = 1; i < I.length; i++) I[i] += I[i - 1]; return { n: m[0], P: P, I: I, r: cnt(n + '.r', m[2], 2) }; }
    function grid(n) { var m = J[n], N = m[2], D = num(n, N * N), H = new Float32Array(N * N), i, j, r = 0, v; for (j = 0; j < N; j++) { r = v = r + D[j * N]; H[j * N] = v / m[3]; for (i = 1; i < N; i++) { v += D[j * N + i]; H[j * N + i] = v / m[3]; } } return { R: m[0], s: m[1], N: N, H: H }; }
    var Q = UP.MP = {}, m = J.b, b = Q.b = lines('b', m[0], m[1], 1, 10), t = 0; b.k = sec('b.k'); b.r = sec('b.r'); b.f = sec('b.f'); b.e = sec('b.e'); b.h = Float32Array.from(sec('b.h'), function (v) { return v / 2; }); Q.tiles = J.tiles.map(function (q) { var r = { x: q[0] * 200 + 100, z: q[1] * 200 + 100, a: t, b: t += q[2] }; return r; });
    var r = Q.r = L('r'); r.c = sec('r.c'); r.f = sec('r.f'); r.a = Float32Array.from(sec('r.a'), function (v) { return v / 8; }); r.b = Float32Array.from(sec('r.b'), function (v) { return v / 8; }); r.i = Float32Array.from(sec('r.s'), function (v) { return v / 4; }); r.o = Float32Array.from(sec('r.t'), function (v) { return v / 4; });
    ['w', 'x', 'p', 'tram', 'rail', 'a'].forEach(function (n) { Q[n] = L(n); }); Q.a.k = sec('a.k'); Q.rail.f = sec('rail.f'); ['tree', 'lamp', 'sig', 'vend', 'stop', 'bench', 'shop', 'fb'].forEach(function (n) { Q[n] = pts(n); }); Q.shop.k = sec('shop.k'); 'wdah'.split('').forEach(function (n) { Q.fb[n] = sec('fb.' + n); }); Q.land = tris('land'); Q.lanf = tris('lanf'); Q.mark = J.mark; Q.arc = J.arc || [];
    var h1 = grid('h1'), h2 = Q.h2 = grid('h2'), sh = sec('shore'), n = J.shore[1]; Q.shore = { R: J.shore[0], N: n, D: new Uint8Array(n * n) }; for (var j = 0; j < n; j++) for (i = 0, t = 0; i < n; i++) Q.shore.D[j * n + i] = t = t + sh[j * n + i] & 255;
    relief(Q, h1); b.y = new Float32Array(b.n); for (i = 0; i < b.n; i++) { var x = 0, z = 0, k; for (k = b.s[i]; k < b.s[i + 1]; k++) { x += b.P[2 * k]; z += b.P[2 * k + 1]; } k = b.s[i + 1] - b.s[i]; b.y[i] = S.hy(x / k, z / k); GONE.forEach(function (g) { if (Math.hypot(x / k - g[0], z / k - g[1]) < g[2]) b.h[i] = 0; }); } areas(Q); cells(Q); return Q;
  };

  // 地図にあっても建てない物（目印と重なる小さな家）：[x, z, 半径]
  var GONE = [[-893, 977, 6], [-292, -327, 6] /* 展望所の茶屋は so_land.js が建てる */];
  // 手で足す地面：[種類, わくの [まん中 x, z, 正面の向き x, z], 輪 [右, 手前, …]]。種類は so_ground.js の AK（10 アスファルト）
  var EK = [-989, 1000, 0.98, 0.19], AREA = [[10, EK, [-106, 108, 98, 108, 98, 38, -106, 38]], [4, EK, [-108, 41, 100, 41, 100, 25, -108, 25]], [4, EK, [-15, 108, 2, 108, 2, 40, -15, 40]], [4, EK, [17, 105, 78, 105, 78, 69, 17, 69]], [4, EK, [-78, 88, -30, 88, -30, 80, -78, 80]],
    [4, [1093, -290, -0.8, 0.6], [-30, 78, 14, 78, 50, 26, 6, -4, -40, 20]], [4, [925.4, -350.2, -0.798, 0.602], [-62, 42, 50, 42, 60, 14, -62, 14]], [5, [-1600, -915, -0.4038, -0.9148], [-104, 74, 18, 74, 18, 41, -104, 41]], [4, [-1600, -915, -0.4038, -0.9148], [-108, 41, 60, 41, 60, 33, -108, 33]]];
  // 地図の面に、上の面と、屋根だけの建物（12）の下の石だたみを足す
  function areas(Q) {
    var a = Q.a, b = Q.b, L = [], i, j, m = 0; AREA.forEach(function (q) { var o = q[1], l = Math.hypot(o[2], o[3]), s = o[2] / l, c = o[3] / l, r = []; for (i = 0; i < q[2].length; i += 2) r.push(o[0] + q[2][i] * c + q[2][i + 1] * s, o[1] + q[2][i + 1] * c - q[2][i] * s); L.push([q[0], r]); });
    for (i = 0; i < b.n; i++) if (b.k[i] === 12) L.push([4, Array.prototype.slice.call(b.P, 2 * b.s[i], 2 * b.s[i + 1])]); L.forEach(function (q) { m += q[1].length; }); var N = a.n + L.length, at = a.s[a.n], P = new Float32Array(2 * at + m), T = new Int32Array(N + 1), K = new Uint8Array(N); P.set(a.P.subarray(0, 2 * at)); T.set(a.s.subarray(0, a.n + 1)); K.set(a.k.subarray(0, a.n));
    L.forEach(function (q, j) { P.set(q[1], 2 * at); at += q[1].length / 2; T[a.n + j + 1] = at; K[a.n + j] = q[0]; }); Q.a = { n: N, s: T, P: P, k: K };
  }

  var PAD = UP.PAD = [[-261, -135, 0.852, 0.523, 30, 38, 7.2, 16] /* 照国神社 */, [207.5, -557.5, 0.8415, 0.54, 80, 34, 6.2, 11] /* 鶴丸城の本丸あと */, [237, -553, 0.8415, 0.54, 9, 9, 0.2, 8] /* 御楼門の内がわ */, [38, -262, 0.84, 0.54, 48, 27, 0.6, 12] /* 美術館 */, [110, -416, 0.845, 0.535, 46, 38, 0.8, 12] /* 図書館 */, [-504, -188, 0.70, 0.714, 118, 44, 91, 30] /* 城山のホテル */, [-207, -81, 0.85, 0.53, 14, 14, 6.4, 10], [-206, -198, 0.54, -0.84, 22, 8, 13.4, 10]];

  // ---------- 高さ：20 m おきの資料を、10 m おきに なめらかにのばし、城山の谷と、展望所の平らな所を足す ----------
  function cub(p, q, r, s, t) { return q + 0.5 * t * (r - p + t * (2 * p - 5 * q + 4 * r - s + t * (3 * (q - r) + s - p))); }
  function relief(Q, g) {
    var N = 2 * (g.N - 1) + 1, H = new Float32Array(N * N), A = new Float32Array(N * g.N), i, j, n = g.N, a, D = S.DECK; function c(i) { return i < 0 ? 0 : i >= n ? n - 1 : i; }
    for (j = 0; j < n; j++) for (i = 0; i < N; i++) { a = i >> 1; A[j * N + i] = i & 1 ? cub(g.H[j * n + c(a - 1)], g.H[j * n + a], g.H[j * n + c(a + 1)], g.H[j * n + c(a + 2)], 0.5) : g.H[j * n + a]; } for (j = 0; j < N; j++) for (i = 0; i < N; i++) { a = j >> 1; H[j * N + i] = j & 1 ? cub(A[c(a - 1) * N + i], A[a * N + i], A[c(a + 1) * N + i], A[c(a + 2) * N + i], 0.5) : A[a * N + i]; }
    for (j = 0; j < N; j++) for (i = 0; i < N; i++) { var x = i * 10 - g.R, z = j * 10 - g.R, h = Math.max(0, H[j * N + i]), q, d; if (h > 6) h += (0.5 * Math.sin(x / 31 + 1.3 * Math.sin(z / 47)) + 0.3 * Math.sin(z / 19 + x / 53) + 0.2 * Math.sin((x + z) / 11.3)) * 2.6 * sm(6, 40, h); q = S.U(x, z); d = Math.max(Math.abs(q[0] - D.u - 6) - 31, Math.abs(q[1]) - 27); H[j * N + i] = d < 22 ? lerp(S.TOP - 0.14, h, sm(0, 22, d)) : h; }
    // 目印の建物の敷地を、平らにする：[まん中 x, z, 正面の向き x, z, 横の半分, 奥ゆきの半分, 高さ, なじませる幅]
    PAD.forEach(function (p) { var l = Math.hypot(p[2], p[3]), nx = p[2] / l, nz = p[3] / l, r = Math.hypot(p[4], p[5]) + p[7]; for (j = Math.max(0, Math.floor((p[1] - r + g.R) / 10)); j <= Math.min(N - 1, Math.ceil((p[1] + r + g.R) / 10)); j++) for (i = Math.max(0, Math.floor((p[0] - r + g.R) / 10)); i <= Math.min(N - 1, Math.ceil((p[0] + r + g.R) / 10)); i++) { var x = i * 10 - g.R - p[0], z = j * 10 - g.R - p[1], u = Math.max(0, Math.abs(x * nz - z * nx) - p[4]), v = Math.max(0, Math.abs(x * nx + z * nz) - p[5]), d = Math.hypot(u, v); if (d < p[7]) H[j * N + i] = lerp(p[6], H[j * N + i], sm(0, p[7], d)); } });
    var K = Q.h1 = { R: g.R, s: 10, N: N, H: H }, F = Q.h2; function at(k, x, z) { var u = (x + k.R) / k.s, v = (z + k.R) / k.s, i = Math.floor(u), j = Math.floor(v), o = j * k.N + i; if (i < 0 || j < 0 || i >= k.N - 1 || j >= k.N - 1) return 0; u -= i; v -= j; return (k.H[o] * (1 - u) + k.H[o + 1] * u) * (1 - v) + (k.H[o + k.N] * (1 - u) + k.H[o + k.N + 1] * u) * v; }
    S.hy = function (x, z) { return x > 9 - K.R && x < K.R - 9 && z > 9 - K.R && z < K.R - 9 ? at(K, x, z) : at(F, x, z); }; var h0 = S.hy0 = S.hy; S.hy = function (x, z) { return S.brow(x, z, h0(x, z)); };
  }

  // ---------- 点が どの建物の中か：16 m のますに、建物の番号をならべておく ----------
  function cells(Q) {
    var b = Q.b, R = 2900, C = 16, N = Math.ceil(2 * R / C), n = new Uint32Array(N * N + 1), box = new Float32Array(b.n * 4), i, k, x, z, pass, L; function each(i, f) { var x0 = Math.floor((box[4 * i] - 3 + R) / C), x1 = Math.floor((box[4 * i + 2] + 3 + R) / C), z0 = Math.floor((box[4 * i + 1] - 3 + R) / C), z1 = Math.floor((box[4 * i + 3] + 3 + R) / C), a, c; for (c = Math.max(0, z0); c <= Math.min(N - 1, z1); c++) for (a = Math.max(0, x0); a <= Math.min(N - 1, x1); a++) f(c * N + a); }
    for (i = 0; i < b.n; i++) { var X0 = 1e9, Z0 = 1e9, X1 = -1e9, Z1 = -1e9; for (k = b.s[i]; k < b.s[i + 1]; k++) { x = b.P[2 * k]; z = b.P[2 * k + 1]; X0 = Math.min(X0, x); X1 = Math.max(X1, x); Z0 = Math.min(Z0, z); Z1 = Math.max(Z1, z); } box.set([X0, Z0, X1, Z1], 4 * i); each(i, function (c) { n[c + 1]++; }); }
    for (i = 0; i < N * N; i++) n[i + 1] += n[i]; L = new Uint32Array(n[N * N]); var at = n.slice(); for (i = 0; i < b.n; i++) each(i, function (c) { L[at[c]++] = i; }); Q.box = box;
    // 点 (x, z) から m より近い建物で、いちばん高い屋根の高さ。無ければ 0（who に番号）
    S.house = function (x, z, m) {
      var c = Math.floor((x + R) / C), d = Math.floor((z + R) / C), t = 0, i, j, k, e; S.who = -1; if (c < 0 || d < 0 || c >= N || d >= N) return 0; c += d * N;
      for (j = n[c]; j < n[c + 1]; j++) { i = L[j]; if (x < box[4 * i] - m || x > box[4 * i + 2] + m || z < box[4 * i + 1] - m || z > box[4 * i + 3] + m) continue; var h = b.y[i] + b.h[i]; if (h <= t) continue; var a = b.s[i], q = b.s[i + 1], inn = false, near = false; for (k = a, e = q - 1; k < q; e = k++) { var ax = b.P[2 * e], az = b.P[2 * e + 1], bx = b.P[2 * k], bz = b.P[2 * k + 1]; if ((az > z) !== (bz > z) && x < (bx - ax) * (z - az) / (bz - az) + ax) inn = !inn; if (m > 0 && !near) { var ux = bx - ax, uz = bz - az, w = cl(((x - ax) * ux + (z - az) * uz) / (ux * ux + uz * uz || 1), 0, 1), gx = ax + ux * w - x, gz = az + uz * w - z; near = gx * gx + gz * gz < m * m; } } if (inn || near) { t = h; S.who = i; } }
      for (j = 0; j < S.more.length; j++) { k = S.more[j]; e = k.b; if (k.h <= t || x < e[0] - m || x > e[2] + m || z < e[1] - m || z > e[3] + m) continue; if (!k.p || UP.inPoly(k.p, x, z) || m > 0 && by(k.p, x, z, m)) { t = k.h; S.who = -2; } } return t;
    };
    function by(p, x, z, m) { for (var i = 0, j = p.length - 2; i < p.length; j = i, i += 2) { var ux = p[i] - p[j], uz = p[i + 1] - p[j + 1], w = cl(((x - p[j]) * ux + (z - p[j + 1]) * uz) / (ux * ux + uz * uz || 1), 0, 1); if (Math.hypot(p[j] + ux * w - x, p[j + 1] + uz * w - z) < m) return true; } return false; }
  }
  // 木や車を置かない所（目印の前など）：[x0, z0, x1, z1, 半径]
  UP.CLEAR = [[56, -206, 76, -194, 12.5] /* 西郷像 */, [-237, -121, -122, -68, 9] /* 照国神社の参道 */, [-261, -135, -262, -135.5, 33], [-119.7, -67, -118, -66, 12] /* 大鳥居 */, [250, -545, 268, -533, 9.5] /* 御楼門 */, [70, -243.5, 71, -243, 9], [S.HOME.x, S.HOME.z, S.HOME.x + 1, S.HOME.z, 13] /* 糸まき */, [S.DECK.x, S.DECK.z].concat(S.W(S.DECK.u + 12, 0), [33]) /* 展望所 */];
  UP.clear = function (x, z) { return UP.CLEAR.some(function (q) { var ux = q[2] - q[0], uz = q[3] - q[1], t = cl(((x - q[0]) * ux + (z - q[1]) * uz) / (ux * ux + uz * uz), 0, 1); return Math.hypot(q[0] + ux * t - x, q[1] + uz * t - z) < q[4]; }); };
  S.more = [];      // 目印の建物（so_mark.js が足す）：{ b: [x0, z0, x1, z1], p: 輪 [x, z, …], h: 屋根の高さ }
  S.vol = function (p, h) { var b = [1e9, 1e9, -1e9, -1e9], i; for (i = 0; i < p.length; i += 2) { b[0] = Math.min(b[0], p[i]); b[2] = Math.max(b[2], p[i]); b[1] = Math.min(b[1], p[i + 1]); b[3] = Math.max(b[3], p[i + 1]); } S.more.push({ b: b, p: p.slice(), h: h }); };

  // ---------- 海か、川か ----------
  S.shore = function (x, z) { var k = UP.MP.shore, u = (x + k.R) / (2 * k.R) * k.N - 0.5, v = (z + k.R) / (2 * k.R) * k.N - 0.5, i = Math.floor(u), j = Math.floor(v), o = j * k.N + i; if (i < 0 || j < 0 || i >= k.N - 1 || j >= k.N - 1) return -400; u -= i; v -= j; return (((k.D[o] * (1 - u) + k.D[o + 1] * u) * (1 - v) + (k.D[o + k.N] * (1 - u) + k.D[o + k.N + 1] * u) * v) - 128) / 8 * 25; };      // 岸からの遠さ m（陸が ＋）
  S.sea = function (x, z) { return S.shore(x, z) < 0; };
})(typeof window !== 'undefined' ? window : globalThis);

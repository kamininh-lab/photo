// 第6章 第3話「城山」：走る道。本物の地図の、城山の上の駐車場 → 九十九折 → 岩崎谷 → 鶴丸城の角 → 国道 → 甲突川の橋。画面には触らない（Node でも動く）
//   道の上の場所は [s 道のり m, d まん中から右へ m, h 地面からの高さ m] で表す。舞台の座標（x 東・y 上・z 南）へは C.pos で直す
//   向き（yaw）：0 = +z、増えると +x（進む向きから見て、左へまわると増える）
(function (G) {
  'use strict';
  var UP = G.UP, S = UP.SO, cl = UP.cl, sm = UP.sm, lerp = UP.lerp, C = UP.CO = {};
  // 本物の道の、まん中の線（x, z）。山の道は、ここから なめらかにする
  var RAW = [-481, -500, -447.7, -522.5, -393.4, -569.9, -331.3, -615.1, -327.9, -616.6, -320.6, -618, -316.8, -617.2, -274.8, -590.4, -256.7, -578.5, -253.5, -574.7, -252.6, -569.3, -252.9, -561.5, -255.1, -553.4, -261.4, -536.4, -263.9, -527.8, -264.1, -518.8, -263, -509.9, -260.8, -501.6, -255.9, -492.4, -248.5, -484.5, -242.4, -480.3, -234.4, -478.7, -228.1, -481.1, -209.2, -496.3, -205.1, -502.4, -204.1, -509.3, -206, -517.7, -210.6, -525.6, -230, -554.2, -231.2, -559.7, -229.7, -565.6, -228.1, -569.5, -223.3, -572.4, -216.6, -573.1, -205.9, -573, -198.8, -574.9, -192.1, -579.7, -188.9, -583.2, -187.8, -589.3, -188.1, -594.1, -190.5, -600.1, -194.1, -607, -203.2, -617.9, -219, -632.5, -229.5, -638.6, -239.2, -642.1, -254.6, -645.5, -269.6, -647.2, -278.8, -649.5, -283.8, -653.5, -287.2, -657.9, -290.9, -665.2, -290.5, -673.6, -289.1, -678.3, -285.6, -681.7, -277.1, -686.4, -254.7, -696, -245.1, -708.2, -234.9, -714.7, -228.9, -716.5, -222, -715.5, -217.7, -713.7, -214.3, -710.4, -212.8, -705.9, -210.8, -690.1, -208.7, -684.1, -205.2, -680.7, -201.2, -678.8, -197.9, -677.8, -186.4, -681.1, -139.1, -698.7, -117.8, -712.6, -104.7, -719.1, -90.5, -717.6, -78.2, -715.3, -65.1, -717, -54.1, -724.4, -35, -742.5, 4, -767.9, 10.3, -770.9, 80, -803.5, 112.1, -789.5, 151.7, -780.7, 176.3, -743.2, 186.5, -723.3, 197.3, -702.5, 208.4, -685.5, 223.6, -672.9, 311.8, -613.9, 322.1, -605.9, 313.7, -589.9, 283.2, -538.1, 221.8, -429.3, 211.4, -410.5, 155.6, -321.4, 119.3, -266, 66.4, -180.6, 25.2, -116.9, 3, -79.1, -35.4, -18.1, -45.9, -7.2, -54.3, 0.6, -64.8, 9.2, -78.8, 19.1, -113.9, 38.4, -152.8, 59.3, -274.5, 125.9, -394.8, 192.4, -500.5, 250.2, -547.7, 276, -667.9, 342.2, -677.3, 347.1, -686.6, 351.5, -699.9, 356.4, -736.5, 356, -788.3, 354.3, -837.4, 354.1, -888.7, 353.2, -911, 353.1, -969.6, 351.5, -1039.2, 351];

  // ---------- まん中の線：1 m おきに ならべ、まわりと ならして、角をまるくする ----------
  function even(P) { var L = [0], i, n = P.length / 2, R = [], k = 1, s; for (i = 1; i < n; i++) L.push(L[i - 1] + Math.hypot(P[2 * i] - P[2 * i - 2], P[2 * i + 1] - P[2 * i - 1])); for (s = 0; s <= L[n - 1]; s++) { while (k < n - 1 && L[k] < s) k++; var f = (s - L[k - 1]) / (L[k] - L[k - 1] || 1); R.push(P[2 * k - 2] + (P[2 * k] - P[2 * k - 2]) * f, P[2 * k - 1] + (P[2 * k + 1] - P[2 * k - 1]) * f); } return R; }
  function blur(P, w) { var n = P.length / 2, R = new Array(2 * n), i, j; for (i = 0; i < n; i++) { var g = w(P[2 * i], P[2 * i + 1], i), m = Math.min(Math.ceil(g * 2.6), i, n - 1 - i), a = 0, b = 0, c = 0; for (j = -m; j <= m; j++) { var k = Math.exp(-0.5 * j * j / (g * g)); a += P[2 * (i + j)] * k; b += P[2 * (i + j) + 1] * k; c += k; } R[2 * i] = a / c; R[2 * i + 1] = b / c; } return R; }
  //   角のまるさ（m）：山は大きめ、街は道からはみ出さないように小さめ。城の角（322, -606）は、広い交差点を大きくまわる
  function soft(x, z) { var d = Math.hypot(x - 316, z + 600); return z < -440 && x < 260 ? 12.5 : d < 90 ? lerp(17, 11, sm(30, 90, d)) : 11; }
  var P = even(blur(even(RAW), soft)), N = C.N = P.length / 2; C.len = N - 1;
  var X = C.X = new Float32Array(N), Z = C.Z = new Float32Array(N), Y = C.Y = new Float32Array(N), W = C.W = new Float32Array(N), K = C.K = new Float32Array(N), H = C.H = new Float32Array(N), i, j;
  for (i = 0; i < N; i++) { X[i] = P[2 * i]; Z[i] = P[2 * i + 1]; }
  for (i = 0; i < N; i++) { var a = Math.max(0, i - 2), b = Math.min(N - 1, i + 2); W[i] = Math.atan2(X[b] - X[a], Z[b] - Z[a]); if (i) W[i] = W[i - 1] + UP.ang(W[i] - W[i - 1]); }      // つづいた角度（一まわりしても、とばない）
  for (i = 0; i < N; i++) { a = Math.max(0, i - 4); b = Math.min(N - 1, i + 4); K[i] = (W[b] - W[a]) / (b - a); }

  // ---------- 高さ：[道のり, 高さ]。本物の高さ（93 m → 0 m）を、下りつづけるように ならした ----------
  var KEY = [[0, 94.2], [40, 93.4], [100, 91.4], [160, 89], [240, 86], [330, 83.2], [410, 80.6], [470, 77.2], [540, 70.5], [620, 59.5], [700, 47.6], [780, 37.2], [860, 31], [940, 26.4], [1020, 21.2], [1100, 16.8], [1200, 13.4], [1290, 9.8], [1350, 5.2], [1410, 1.3], [1450, 0.12], [1480, 0]];
  function key(L, s) { var n = L.length, k = 1, a, b, h, m0, m1, t; if (s <= L[0][0]) return L[0][1]; if (s >= L[n - 1][0]) return L[n - 1][1]; while (L[k][0] < s) k++; a = L[k - 1]; b = L[k]; h = b[0] - a[0]; function sl(i) { return i < 0 || i >= n - 1 ? 0 : (L[i + 1][1] - L[i][1]) / (L[i + 1][0] - L[i][0]); } function mm(i) { var p = sl(i - 1), q = sl(i); return i === 0 ? q : i === n - 1 || p * q <= 0 ? 0 : 2 * p * q / (p + q); } m0 = mm(k - 1) * h; m1 = mm(k) * h; t = (s - a[0]) / h; return a[1] * (1 + 2 * t) * (1 - t) * (1 - t) + m0 * t * (1 - t) * (1 - t) + b[1] * t * t * (3 - 2 * t) - m1 * t * t * (1 - t); }
  C.key = key; for (i = 0; i < N; i++) Y[i] = key(KEY, i);

  // ---------- 道の広さ（まん中から ふちまで m）と、車線の間 ----------
  C.TOWN = 1452;      // ここから先は街（国道）
  for (i = 0; i < N; i++) H[i] = lerp(4.7, 6.7, sm(1380, 1470, i)) + 2.6 * (1 - sm(20, 62, i));
  C.lane = function (s) { return lerp(2.2, 3.35, sm(1380, 1470, s)); };      // 4 本の車線（−1.5, −0.5, 0.5, 1.5 倍）

  // ---------- 道の上の場所 ----------
  function at(A, s) { if (!(s > 0)) return A[0]; if (s >= N - 1) return A[N - 1]; var i = s | 0, f = s - i; return A[i] + (A[i + 1] - A[i]) * f; }
  C.y0 = function (s) { return at(Y, s); }; C.yaw = function (s) { return at(W, s); }; C.k = function (s) { return at(K, s); }; C.w = function (s) { return at(H, s); };
  C.pos = function (s, d, o) { o = o || []; var w = at(W, s); o[0] = at(X, s) - Math.cos(w) * d; o[2] = at(Z, s) + Math.sin(w) * d; o[1] = at(Y, s); return o; };
  // いちばん近い所を さがすための ます（16 m）。near(x, z, r) = [{ s, d2 }]：r より近い所を、道のりのはなれた「すじ」ごとに 1 つずつ
  var CE = {}, CS = 16; for (i = 0; i < N; i += 2) { a = Math.floor(X[i] / CS) * 4096 + Math.floor(Z[i] / CS); (CE[a] || (CE[a] = [])).push(i); }
  C.near = function (x, z, r) {
    var a0 = Math.floor((x - r) / CS), a1 = Math.floor((x + r) / CS), b0 = Math.floor((z - r) / CS), b1 = Math.floor((z + r) / CS), L = [], a, b, k, q, i, d, r2 = r * r; for (a = a0; a <= a1; a++) for (b = b0; b <= b1; b++) { q = CE[a * 4096 + b]; if (q) for (k = 0; k < q.length; k++) { i = q[k]; d = (X[i] - x) * (X[i] - x) + (Z[i] - z) * (Z[i] - z); if (d < r2) L.push([i, d]); } }
    if (!L.length) return L; L.sort(function (p, q) { return p[0] - q[0]; }); var R = [], c = null; for (k = 0; k < L.length; k++) { if (!c || L[k][0] - c.e > 26) { c = { s: L[k][0], d: L[k][1], e: L[k][0] }; R.push(c); } else { c.e = L[k][0]; if (L[k][1] < c.d) { c.d = L[k][1]; c.s = L[k][0]; } } } R.forEach(function (c) { c.d = Math.sqrt(c.d); }); return R;
  };
  // 点 (x, z) の、道の上での場所 [s, d]（なめらかに）。遠いときは null
  C.on = function (x, z, r) { var L = C.near(x, z, r || 30), b = null; L.forEach(function (c) { if (!b || c.d < b.d) b = c; }); if (!b) return null; var s = b.s, w = at(W, s), dx = x - at(X, s), dz = z - at(Z, s), t = dx * Math.sin(w) + dz * Math.cos(w); s = cl(s + cl(t, -2, 2), 0, N - 1); w = at(W, s); dx = x - at(X, s); dz = z - at(Z, s); return [s, -dx * Math.cos(w) + dz * Math.sin(w)]; };
  // 展望所から見る夕日の側（西南西）は、木と家を低くして、夕日と 西の町が見えるように ひらく（この話だけ）
  //   low(x, z) = そこに立つ物の、いちばん上の高さ（ひらかない所は null）。trim = so_ki.js が まいた木 [x, z, 半径, 高さ, 種類, 番号]
  function low(x, z, up) { var S = UP.SO, p = S.W(S.DECK.u + 4, -22), d, a, k; x -= p[0]; z -= p[1]; d = Math.hypot(x, z); if (d > 460 || d < 1) return null; a = Math.atan2(x, z) - Math.atan2(-0.956, 0.292); while (a > Math.PI) a -= 2 * Math.PI; while (a < -Math.PI) a += 2 * Math.PI; a = Math.abs(a + 0.02); if (a > 0.72) return null; k = Math.max(0, (a - 0.44) / 0.28); return S.TOP + 1.5 + d * Math.tan((up || 0) - 0.050 + 0.42 * k * k) - 0.8 * (1 - k); }
  function west(x, z) { var p = C.pos(3003, -6), d, a; x -= p[0]; z -= p[2]; d = Math.hypot(x, z); a = Math.atan2(x, z) - Math.atan2(-0.956, 0.292); while (a > Math.PI) a -= 2 * Math.PI; while (a < -Math.PI) a += 2 * Math.PI; return d < 90 && Math.abs(a) < 0.24 + 1.6 / Math.max(d, 4); }      // 橋のむこうで 夕日が沈む向き
  C.trim = function (L) { return L.filter(function (t) { if (west(t[0], t[1])) return false; var y = low(t[0], t[1]), h; if (y === null) return true; h = y - UP.SO.hy(t[0], t[1]); if (t[3] <= h) return true; if (h < 1.7) return false; t[3] = h; t[2] = Math.min(t[2], h / 1.7); if (t[4] === 3) t[4] = 2; return true; }); };
  C.lowHouse = function () { var b = UP.MP.b, i, j, n, x, z, y; for (i = 0; i < b.n; i++) { x = z = n = 0; for (j = b.s[i]; j < b.s[i + 1]; j++) { x += b.P[2 * j]; z += b.P[2 * j + 1]; n++; } y = low(x / n, z / n, -0.012); if (y !== null && b.y[i] + b.h[i] > y) b.h[i] = Math.max(3, y - b.y[i]); } };
})(typeof window !== 'undefined' ? window : globalThis);

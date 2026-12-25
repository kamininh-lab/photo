// 線の乗り物と、なめらかな線の道具。画面には触らない（Node でも動く）
//   UP.path(点の列, { line: まっすぐ結ぶ }) … 点をなめらかに結んだ線。L 長さ、at(d, 入れもの) で x y z と進む向き tx ty tz
//   W.ride(種類, 点の列, { v 速さ, v0 はじめ, ve 終わり, hop 終わりのはね上がり, g つかまれる近さ, skin 見た目 }) … 点は「足の通る所」
//     zip = つかまってすべる（電線・ワイヤー）／ rail = 立ってすべる（光のレール）／ flow = 風にのる（管・風のトンネル。とちゅうで降りられない）
(function (G) {
  'use strict';
  var UP = G.UP, cl = UP.cl, ST = 0.25;
  UP.path = function (P, o) {
    o = o || {}; var S = [], n = P.length, i, k, t, a, b, c, d, m, L = 0; function cr(a, b, c, d, t) { return 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t); }
    for (i = 0; i < n - 1; i++) { b = P[i]; c = P[i + 1]; a = i ? P[i - 1] : [2 * b[0] - c[0], 2 * b[1] - c[1], 2 * b[2] - c[2]]; d = i < n - 2 ? P[i + 2] : [2 * c[0] - b[0], 2 * c[1] - b[1], 2 * c[2] - b[2]]; m = Math.max(2, Math.ceil(Math.hypot(c[0] - b[0], c[1] - b[1], c[2] - b[2]) / 0.12)); for (k = i ? 1 : 0; k <= m; k++) { t = k / m; S.push(o.line ? [b[0] + (c[0] - b[0]) * t, b[1] + (c[1] - b[1]) * t, b[2] + (c[2] - b[2]) * t] : [cr(a[0], b[0], c[0], d[0], t), cr(a[1], b[1], c[1], d[1], t), cr(a[2], b[2], c[2], d[2], t)]); } }
    var D = [0]; for (i = 1; i < S.length; i++) { L += Math.hypot(S[i][0] - S[i - 1][0], S[i][1] - S[i - 1][1], S[i][2] - S[i - 1][2]); D.push(L); }
    // 同じ間隔（25 cm）にならべ直す
    var N = Math.max(2, Math.round(L / ST)), Q = [], j = 0; for (i = 0; i <= N; i++) { t = L * i / N; while (j < S.length - 2 && D[j + 1] < t) j++; k = D[j + 1] - D[j]; k = k > 1e-9 ? cl((t - D[j]) / k, 0, 1) : 0; Q.push([S[j][0] + (S[j + 1][0] - S[j][0]) * k, S[j][1] + (S[j + 1][1] - S[j][1]) * k, S[j][2] + (S[j + 1][2] - S[j][2]) * k]); }
    var R = { L: L, P: Q, n: N, y0: 1e9, y1: -1e9 }; Q.forEach(function (q) { R.y0 = Math.min(R.y0, q[1]); R.y1 = Math.max(R.y1, q[1]); });
    R.at = function (d, o) { var u = cl(d / L, 0, 1) * N, i = Math.min(N - 1, Math.floor(u)), f = u - i, a = Q[i], b = Q[i + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) || 1; o.x = a[0] + (b[0] - a[0]) * f; o.y = a[1] + (b[1] - a[1]) * f; o.z = a[2] + (b[2] - a[2]) * f; o.tx = (b[0] - a[0]) / l; o.ty = (b[1] - a[1]) / l; o.tz = (b[2] - a[2]) / l; return o; };
    // いちばん近い所：[はじめからの長さ, 離れ]
    R.near = function (x, y, z) { var b = 1e9, k = 0, i, q, e; for (i = 0; i <= N; i += 2) { q = Q[i]; e = (q[0] - x) * (q[0] - x) + (q[1] - y) * (q[1] - y) + (q[2] - z) * (q[2] - z); if (e < b) { b = e; k = i; } } for (i = Math.max(0, k - 1); i <= Math.min(N, k + 1); i++) { q = Q[i]; e = (q[0] - x) * (q[0] - x) + (q[1] - y) * (q[1] - y) + (q[2] - z) * (q[2] - z); if (e < b) { b = e; k = i; } } return [k / N * L, Math.sqrt(b)]; };
    return R;
  };
  var DEF = { zip: { v: 9, v0: 3, ve: 4.0, a: 9, hop: 2.6, g: 1.0 }, rail: { v: 11, v0: 4, ve: 4.4, a: 10, hop: 3.4, g: 0.75 }, flow: { v: 9, v0: 3, ve: 3.6, a: 12, hop: 3.2, g: 1.3 } };
  UP.rideKit = function (W) {
    W.rides = []; W.ride = function (k, pts, o) { var p = UP.path(pts, o), R = Object.assign({ k: k, n: W.rides.length, p: p, L: p.L, y0: p.y0, y1: p.y1 }, DEF[k], o || {}); W.rides.push(R); return R; };
    // つかまれる線があるか（終わりの近くでは、つかまらない）
    W.rideAt = function (x, y, z, vy) { for (var i = 0; i < W.rides.length; i++) { var R = W.rides[i], q; if (y < R.y0 - 1.4 || y > R.y1 + 1.4) continue; q = R.p.near(x, y, z); if (q[1] > R.g || q[0] > R.L - 1.6) continue; if (R.k === 'rail') { if (vy > 1.0) continue; R.p.at(q[0], O); if (y < O.y - 0.35 || Math.hypot(x - O.x, z - O.z) > 0.7) continue; } return { r: R, d: q[0] }; } return null; };
  };
  var O = {};
})(typeof window !== 'undefined' ? window : globalThis);

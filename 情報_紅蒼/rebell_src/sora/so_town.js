// 第6章 第2話「空」：照国通りの、風になびく布。街路灯の旗・屋上の洗濯物・風に飛ばされた布（歩く人は so_nori.js）
//   風が止まると布は垂れ、もどると いっせいになびく（Z.wind）。街路灯の旗は、道をまたぐ向きに張ってあるので、大通りを翔ける二人に正面を見せる
//   so_life.js が、S.town(low) を作り、形（f）と いまの場所（each）を呼ぶ。L.pick() = 洗濯物の屋根をえらぶ（家の形を作る前）、L.place() = 街路灯を立てる（街ができたあと）
(function (G) {
  'use strict';
  var UP = G.UP, S = UP.SO, D = UP.drawKit, PI = Math.PI, TAU = PI * 2, Z = D.S, cl = UP.cl, sm = UP.sm;
  // ---------- 絵：街路灯の旗 4 枚ぶん（鹿児島の、食べ物と通りの名）と、洗濯物の しま ----------
  D.add('nobo', 1, 1, function (g, r) {
    [['#c8232c', '#fff', 'しろくま'], ['#1f3f8f', '#fff', '黒豚'], ['#f4f0e4', '#b3202a', 'さつまあげ'], ['#1c7a56', '#fff6c8', '天文館']].forEach(function (q, i) {
      var x = i * Z / 4, w = Z / 4, n = q[2].length, h = Math.min(w * 0.86, (Z - 70) / n), j; D.rect(g, q[0], x, 0, w, Z); D.rect(g, 'rgba(0,0,0,0.16)', x, 0, 5, Z); D.rect(g, q[1], x + 9, 16, w - 18, 5); D.rect(g, q[1], x + 9, Z - 22, w - 18, 5);
      g.fillStyle = q[1]; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '900 ' + Math.round(h * 0.94) + 'px "Hiragino Maru Gothic ProN","M PLUS Rounded 1c","Noto Sans JP","Yu Gothic",sans-serif'; for (j = 0; j < n; j++) g.fillText(q[2][j], x + w / 2, 36 + (Z - 72) * (j + 0.5) / n); });
    D.grain(g, 0.05, 0.4); });
  D.add('shima', 0.5, 0.5, function (g) { D.fill(g, '#ffffff'); for (var i = 0; i < 8; i++) D.rect(g, '#d8d8de', 0, i * 64, Z, 26); });
  // ---------- 布 1 枚：x = 風下（または下）へ 0.035〜、y = はば。波は so_view.js の uWv が、x にそってつける。o.two = うらから見ても、字が読める ----------
  function cloth(M, x1, y0, y1, k, o, n) {
    var i, L = x1 - 0.035, m = n || 7, q = o.uv || [0, 0, 1, 1]; for (i = 0; i < m; i++) { var a = i / m, b = (i + 1) / m, xa = 0.035 + a * L, xb = 0.035 + b * L, ua = q[0] + (q[2] - q[0]) * a, ub = q[0] + (q[2] - q[0]) * b, va = o.two ? q[0] + q[2] - ua : ua, vb = o.two ? q[0] + q[2] - ub : ub;
      M.quad([xa, y0, 0.004], [xb, y0, 0.004], [xb, y1, 0.004], [xa, y1, 0.004], k, { c: o.c, uv: [ua, q[1], ub, q[3]], n: [0, 0, 1] }); M.quad([xb, y0, -0.004], [xa, y0, -0.004], [xa, y1, -0.004], [xb, y1, -0.004], k, { c: o.c, uv: [vb, q[1], va, q[3]], n: [0, 0, -1] }); }
  }
  S.town = function (low) {
    var L = {}, R = UP.rng(4242), PO = {}, i, NB = L.NB = [], RK = L.RK = [], FL = L.FL = [], PR = null, oo = {};
    // 照国通りの線：はじめからの長さ s → 場所・進む向き d（城山のほう）・右手 n・目もり u
    var P = S.TERU.map(function (q) { var w = S.W(q[0], q[1]); return [w[0], w[1], q[0]]; }), LN = [0]; for (i = 1; i < P.length; i++) LN.push(LN[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]));
    function line(s) { var i = 0, a, b, t, l; while (i < P.length - 2 && LN[i + 1] < s) i++; a = P[i]; b = P[i + 1]; l = LN[i + 1] - LN[i]; t = (s - LN[i]) / l; var dx = (b[0] - a[0]) / l, dz = (b[1] - a[1]) / l; return { x: a[0] + (b[0] - a[0]) * t, z: a[1] + (b[1] - a[1]) * t, u: a[2] + (b[2] - a[2]) * t, dx: dx, dz: dz, nx: -dz, nz: dx }; }
    // 点から いちばん近い、線の上の場所：{ d 離れ, s 長さ, o 右手へのずれ }
    function near(x, z) { var r = { d: 1e9 }, i; for (i = 0; i < P.length - 1; i++) { var a = P[i], b = P[i + 1], ux = b[0] - a[0], uz = b[1] - a[1], l = LN[i + 1] - LN[i], t = cl(((x - a[0]) * ux + (z - a[1]) * uz) / (l * l), 0, 1), ex = x - a[0] - ux * t, ez = z - a[1] - uz * t, d = Math.hypot(ex, ez); if (d < r.d) { r.d = d; r.s = LN[i] + l * t; r.o = (-uz * ex + ux * ez) / l; } } return r; }
    // 洗濯物：通りの近くの、平らな屋根の低い建物。えらんだ屋根には、室外機や階段室を置かない（b.sen）
    L.pick = function () {
      var b = UP.MP.b, Q = [], i, j, k; b.sen = {};
      for (i = 0; i < b.n; i++) {
        var kd = b.k[i], rf = b.r[i], h = b.h[i], a = b.s[i], n = b.s[i + 1] - a; if (kd !== 0 && kd !== 1 && kd !== 3 || rf !== 0 && rf !== 4 || h < 3 || h > 13.5 || n < 4 || n > 9) continue; var x = b.P[2 * a], z = b.P[2 * a + 1], u = S.U(x, z)[0]; if (u < -420 || u > 125 || Math.hypot(x - S.TH.x, z - S.TH.z) > 700) continue; var q = near(x, z); if (q.d > 66) continue;
        var p = [], e, best = 0, ex = 1, ez = 0, cx = 0, cz = 0, A = 0; for (j = 0; j < 2 * n; j++) p.push(b.P[2 * a + j]); for (j = 0; j < n; j++) { k = (j + 1) % n; e = Math.hypot(p[2 * k] - p[2 * j], p[2 * k + 1] - p[2 * j + 1]); if (e > best) { best = e; ex = (p[2 * k] - p[2 * j]) / e; ez = (p[2 * k + 1] - p[2 * j + 1]) / e; } cx += p[2 * j] / n; cz += p[2 * j + 1] / n; A += p[2 * j] * p[2 * k + 1] - p[2 * k] * p[2 * j + 1]; } if (Math.abs(A) / 2 < 44 || best < 6.4) continue;
        var nx = -ez, nz = ex; if (nx * S.BREEZE[0] + nz * S.BREEZE[1] < 0) { nx = -nx; nz = -nz; } if (![[-2.8, -1.6], [2.8, -1.6], [2.8, 1.9], [-2.8, 1.9]].every(function (c) { return UP.inPoly(p, cx + ex * c[0] + nx * c[1], cz + ez * c[0] + nz * c[1]); })) continue; q = near(cx, cz); if (q.d < 12) continue;
        Q.push({ i: i, d: q.d + 14 * S.hash(i), q: q, x: cx, z: cz, y: b.y[i] + h + (b.f[i] > 1 && h > 4.5 ? 0 : 0.25), ex: ex, ez: ez, nx: nx, nz: nz, w: Math.atan2(-ez, ex), p: R() * 9 }); }
      Q.sort(function (a, b) { return a.d - b.d; }).slice(0, low ? 20 : 44).forEach(function (r) { r.k = 'sen' + RK.length % 3; b.sen[r.i] = 1; RK.push(r); });
    };
    // 街路灯：両がわに 14 m おき。家なみや並木にぶつからず、横から入る道をふさがない所へ
    L.place = function () {
      var M = UP.MP, T = M.tree, V = M.lamp, W = M.r, Y = [], C = [], end = LN[LN.length - 1], s, sd, k, st = low ? 28 : 14; if (NB.length) return;
      for (i = 0; i < T.n; i++) if (near(T.P[2 * i], T.P[2 * i + 1]).d < 17) Y.push([T.P[2 * i], T.P[2 * i + 1], 2.3]); for (i = 0; V && i < V.n; i++) if (near(V.P[2 * i], V.P[2 * i + 1]).d < 17) Y.push([V.P[2 * i], V.P[2 * i + 1], 2.6]);
      for (i = 0; i < W.n; i++) { if (W.c[i] > 7) continue; for (k = W.s[i]; k < W.s[i + 1] - 1; k++) { var x0 = W.P[2 * k], z0 = W.P[2 * k + 1], x1 = W.P[2 * k + 2], z1 = W.P[2 * k + 3], l = Math.hypot(x1 - x0, z1 - z0); if (l < 0.5 || Math.min(near(x0, z0).d, near(x1, z1).d, near((x0 + x1) / 2, (z0 + z1) / 2).d) > 26) continue; var q = line(near((x0 + x1) / 2, (z0 + z1) / 2).s); if (Math.abs((x1 - x0) * q.dx + (z1 - z0) * q.dz) / l > 0.82) continue; C.push([x0, z0, x1, z1, Math.max(W.a[i], W.b[i]) + 0.7]); } }
      function free(x, z) { return !Y.some(function (y) { return Math.hypot(y[0] - x, y[1] - z) < y[2]; }) && !C.some(function (c) { var ux = c[2] - c[0], uz = c[3] - c[1], t = cl(((x - c[0]) * ux + (z - c[1]) * uz) / (ux * ux + uz * uz), 0, 1); return Math.hypot(c[0] + ux * t - x, c[1] + uz * t - z) < c[4]; }); }
      for (k = 0, s = 18; s < end - 10; s += st, k++) for (sd = -1; sd < 2; sd += 2) for (var j = 0; j < 7; j++) {
        var c = line(s + sd * 2.4 + [0, 1.6, -1.6, 3.2, -3.2, 4.8, -4.8][j]), lim = c.u < S.TERUW ? 6.3 : 12.1, o; if (c.u > 114) continue; for (o = 4.2; o < lim; o += 0.3) if (S.house(c.x + c.nx * sd * (o + 0.5), c.z + c.nz * sd * (o + 0.5), 0.2) > 3) break; if (o < 4.4) continue; var x = c.x + c.nx * sd * o, z = c.z + c.nz * sd * o; if (!free(x, z)) continue;
        NB.push(Object.assign(c, { x: x, z: z, y: S.hy(x, z), s: sd, k: 'hat' + (k + (sd > 0 ? 2 : 0)) % 4, p: R() * 9 })); break; }
      // 風に飛ばされる布：通りに近い洗濯物から。二人の行く道のそばへ舞いおりる
      PR = S.path(S.RIDE); if (!low) RK.filter(function (r) { return r.q.d < 40; }).forEach(function (r) { var m, d, b = 1e9; for (m = 150; m < 480; m += 4) { PR.at(m, oo); d = Math.hypot(oo.x - r.x, oo.z - r.z); if (d < b) { b = d; r.m = m; } } if (FL.length < 8 && !FL.some(function (f) { return Math.abs(f.m - r.m) < 22; })) { PR.at(r.m, oo); FL.push({ m: r.m, u: oo.u, o: (r.x - oo.x) * -Math.cos(oo.yaw) + (r.z - oo.z) * Math.sin(oo.yaw), y: r.y + 1.7, k: 'tob' + FL.length % 3, p: FL.length * 1.7 }); } });
      NB.forEach(PO.part); FL.forEach(PO.part);
    };
    L.f = function (add, M) {
      for (i = 0; i < 4; i++) (function (i) { add('hat' + i, function () { cloth(M, 1.06, 0, 2.70, 'nobo', { two: 1, uv: [i / 4 + 0.004, 0, (i + 1) / 4 - 0.004, 1] }, 7); }); })(i);
      add('gaito', function () { var st = [0.52, 0.58, 0.62]; M.cyl(0, 0, 0, 0.16, 0.10, 0.9, 7, 'white', { c: st }); M.tube([[0, 0.8, 0], [0, 7.3, 0]], function (u) { return 0.075 - 0.025 * u; }, 6, 'white', { c: st }); M.tube([[0, 7.2, 0], [0.55, 7.66, 0], [1.35, 7.74, 0]], 0.042, 5, 'white', { c: st }); M.box(0.95, 7.62, -0.13, 1.75, 7.74, 0.13, { s: 'white', c: [0.92, 0.94, 0.95] }); [3.98, 6.80].forEach(function (y) { M.tube([[0, y, 0], [1.10, y, 0]], 0.024, 4, 'white', { c: st }); }); });
      // 洗濯物：x = 下へ、y = 竿にそって
      var W = 'white', wt = [1.0, 1.0, 1.02], bl = [0.66, 0.84, 1.0], pk = [1.0, 0.76, 0.80], ye = [1.0, 0.92, 0.62], nv = [0.30, 0.38, 0.62];
      function shirt(y, c, k) { cloth(M, 0.72, y - 0.24, y + 0.24, k || W, { c: c }, 5); cloth(M, 0.26, y - 0.46, y - 0.24, k || W, { c: c }, 2); cloth(M, 0.26, y + 0.24, y + 0.46, k || W, { c: c }, 2); }
      add('sen0', function () { cloth(M, 1.26, -1.86, -0.72, W, { c: wt }); shirt(-0.12, bl); cloth(M, 0.86, 0.44, 0.84, 'shima', { c: pk }); cloth(M, 0.86, 0.92, 1.32, W, { c: ye }); shirt(1.72, wt); });
      add('sen1', function () { shirt(-1.60, wt); shirt(-0.58, wt); cloth(M, 0.80, 0.04, 0.42, 'shima', { c: bl }); cloth(M, 1.18, 0.56, 1.90, W, { c: bl }); });
      add('sen2', function () { cloth(M, 0.88, -1.88, -1.48, W, { c: pk }); cloth(M, 0.88, -1.40, -1.00, W, { c: wt }); cloth(M, 0.88, -0.92, -0.52, 'shima', { c: ye }); shirt(0.10, nv); cloth(M, 1.24, 0.70, 1.88, W, { c: wt }); });
      add('rack', function () { [-1.95, 1.95].forEach(function (x) { M.tube([[x, 0, 0], [x, 1.78, 0]], 0.035, 5, W, { c: [0.80, 0.82, 0.86] }); M.box(x - 0.22, 0, -0.22, x + 0.22, 0.10, 0.22, { s: W, c: [0.74, 0.74, 0.76], no: 'b' }); }); M.tube([[-2.1, 1.72, 0], [2.1, 1.72, 0]], 0.030, 5, W, { c: [0.62, 0.80, 0.70] }); });
      add('tob0', function () { cloth(M, 1.10, -0.36, 0.36, W, { c: [1.12, 1.12, 1.14] }); }); add('tob1', function () { M.cyl(0, 0, 0, 0.30, 0.285, 0.02, 14, W, { c: [0.98, 0.86, 0.56] }); M.cyl(0, -0.012, 0, 0.285, 0.30, 0.012, 14, W, { c: [0.80, 0.66, 0.40] }); M.puff(0, 0.03, 0, 0.145, 0.12, 0.145, W, { nu: 10, nv: 6, c: [0.98, 0.86, 0.56] }); M.cyl(0, 0.03, 0, 0.150, 0.146, 0.04, 12, W, { c: [0.86, 0.24, 0.26] }); }); add('tob2', function () { shirt(0, [0.72, 0.90, 1.10]); });
      PO.part = function (r) { var a = PO.R[r.k], o = [a[0], a[1]]; o.m = new Float32Array(16); o.wv = 1; r.o = o; }; RK.forEach(PO.part); PO.g = [PO.R.gaito[0], PO.R.gaito[1]]; PO.g.m = PO.lamp = new Float32Array(16);
    };
    L.bind = function (R) { PO.R = R; };
    // 行列：X = 布の のびる向き、Y = はばの向き、Z = 表の向き
    function put3(m, X, Y, x, y, z, k) { k = k || 1; m[0] = X[0] * k; m[1] = X[1] * k; m[2] = X[2] * k; m[3] = 0; m[4] = Y[0] * k; m[5] = Y[1] * k; m[6] = Y[2] * k; m[7] = 0; m[8] = (X[1] * Y[2] - X[2] * Y[1]) * k; m[9] = (X[2] * Y[0] - X[0] * Y[2]) * k; m[10] = (X[0] * Y[1] - X[1] * Y[0]) * k; m[11] = 0; m[12] = x; m[13] = y; m[14] = z; m[15] = 1; }
    // Z.wind = 風の強さ、Z.ru = 大通りを翔けているときの、いまの しるし（ほかは null）
    L.each = function (t, eye, put, Q) {
      if (eye[1] > 230) return; var wd = Q.wind === undefined ? 1 : Q.wind, on = wd > 0.25, far = low ? 120 : 210, i, r, d, a, X, Y; function near(x, y, z, f) { var a = x - eye[0], b = y - eye[1], c = z - eye[2]; return a * a + b * b + c * c < f * f; }
      for (i = 0; i < NB.length; i++) { r = NB[i]; if (!near(r.x, 4, r.z, far * 1.3)) continue; var ax = -r.s * r.nx, az = -r.s * r.nz; a = on ? 0.16 + 0.13 * Math.sin(t * 1.9 + r.p) + 0.05 * Math.sin(t * 5.1 + r.p * 2) : 0; X = [ax * Math.cos(a) + r.dx * Math.sin(a), 0, az * Math.cos(a) + r.dz * Math.sin(a)]; put3(PO.lamp, [ax, 0, az], [0, 1, 0], r.x, r.y, r.z, 1); put(PO.g, r.x, r.y + 4, r.z, 0, 4); put3(r.o.m, X, [0, 1, 0], r.x, r.y + 4.04, r.z, 1); r.o.wv = on ? 1.9 : 0; put(r.o, r.x, r.y + 5.4, r.z, 0, 2); }
      for (i = 0; i < RK.length; i++) { r = RK[i]; if (!near(r.x, r.y, r.z, far * 1.2)) continue; put(PO.R.rack, r.x, r.y, r.z, r.w, 3); a = on ? wd * (0.62 + 0.22 * Math.sin(t * 1.3 + r.p) + 0.12 * Math.sin(t * 3.7 + r.p)) : 0; X = [r.nx * Math.sin(a), -Math.cos(a), r.nz * Math.sin(a)]; put3(r.o.m, X, [r.ex, 0, r.ez], r.x, r.y + 1.72, r.z, 1); r.o.wv = on ? 1.7 : 0; put(r.o, r.x, r.y + 1, r.z, 0, 3); }
      if (Q.ru !== null && Q.ru !== undefined) for (i = 0; i < FL.length; i++) {
        r = FL[i]; d = Q.ru - r.u; if (d < -80 || d > 75) continue; var e = d + 80, sg = r.o > 0 ? 1 : -1; PR.at(r.m + 0.40 * e, oo); var fx = Math.sin(oo.yaw), fz = Math.cos(oo.yaw), nx = -fz, nz = fx, w = oo.u < S.TERUW ? 6.6 : 8.4, o = sg * (Math.abs(r.o) + (w - Math.abs(r.o)) * sm(0, 90, e)) + 0.9 * Math.sin(e * 0.07 + r.p), x = oo.x + nx * o, z = oo.z + nz * o, y = r.y + (oo.y + 1.0 - r.y) * sm(0, 85, e) + 1.2 * Math.sin(e * 0.11 + r.p) + 1.2; a = 1.15 + 0.5 * Math.sin(t * 2.9 + r.p); var b = 0.7 * Math.sin(t * 2.1 + r.p * 2);
        X = [fx * Math.sin(a) * Math.cos(b) + nx * Math.sin(b), -Math.cos(a), fz * Math.sin(a) * Math.cos(b) + nz * Math.sin(b)]; var l = Math.hypot(X[0], X[1], X[2]); X = [X[0] / l, X[1] / l, X[2] / l]; l = nx * X[0] + nz * X[2]; Y = [nx - X[0] * l, -X[1] * l, nz - X[2] * l]; l = Math.hypot(Y[0], Y[1], Y[2]) || 1; put3(r.o.m, X, [Y[0] / l, Y[1] / l, Y[2] / l], x, y, z, 1.55); r.o.wv = r.k === 'tob1' ? 0 : 1.5; put(r.o, x, y, z, 0, 2); }
    };
    return L;
  };
})(typeof window !== 'undefined' ? window : globalThis);

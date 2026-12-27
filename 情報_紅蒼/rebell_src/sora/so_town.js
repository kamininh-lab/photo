// 第6章 第2話「空」：大通りの、風になびく布と人。街路灯の旗・屋上の洗濯物・歩道の人・風に飛ばされた布
//   風が止まると布は垂れ、もどると いっせいになびく（Z.wind）。街路灯の旗は、道をまたぐ向きに張ってあるので、大通りを翔ける二人に正面を見せる。人は、風に気づいて空を見上げるだけで、二人には気づかない
//   so_life.js が、S.town(low) を作り、形（f）と いまの場所（each）を呼ぶ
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
  // ---------- 布 1 枚：x = 風下（または下）へ 0.035〜、y = はば。波は up_view.js の uWv が、x にそってつける。o.two = うらから見ても、字が読める ----------
  function cloth(M, x1, y0, y1, k, o, n) {
    var i, L = x1 - 0.035, m = n || 7, q = o.uv || [0, 0, 1, 1]; for (i = 0; i < m; i++) { var a = i / m, b = (i + 1) / m, xa = 0.035 + a * L, xb = 0.035 + b * L, ua = q[0] + (q[2] - q[0]) * a, ub = q[0] + (q[2] - q[0]) * b, va = o.two ? q[0] + q[2] - ua : ua, vb = o.two ? q[0] + q[2] - ub : ub;
      M.quad([xa, y0, 0.004], [xb, y0, 0.004], [xb, y1, 0.004], [xa, y1, 0.004], k, { c: o.c, uv: [ua, q[1], ub, q[3]], n: [0, 0, 1] }); M.quad([xb, y0, -0.004], [xa, y0, -0.004], [xa, y1, -0.004], [xb, y1, -0.004], k, { c: o.c, uv: [vb, q[1], va, q[3]], n: [0, 0, -1] }); }
  }
  // ---------- 人：足もとが 0、+z を向く。P = 色と姿、f = 0・1 歩く 2 こま・2 立って空を見上げる ----------
  var SK = [1.0, 0.84, 0.72], LOOK = [
    { h: [0.16, 0.13, 0.15], t: [0.98, 0.98, 1.0], b: [0.20, 0.24, 0.42], skirt: 0.50, sock: [0.22, 0.24, 0.34], up: 'hat' }, { h: [0.14, 0.12, 0.12], t: [0.97, 0.98, 1.0], b: [0.20, 0.21, 0.26], up: 'brow' }, { h: [0.20, 0.17, 0.16], t: [0.62, 0.78, 0.98], b: [0.46, 0.48, 0.54], up: 'brow' },
    { h: [0.72, 0.70, 0.70], t: [0.86, 0.78, 0.62], b: [0.50, 0.36, 0.30], skirt: 0.26, hat: [0.96, 0.84, 0.54], k: 0.92, up: 'hat' }, { h: [0.18, 0.14, 0.12], t: [1.0, 0.82, 0.22], b: [0.24, 0.42, 0.78], short: 1, cap: [0.88, 0.20, 0.20], k: 0.72, up: 'both' }, { h: [0.44, 0.27, 0.18], t: [0.98, 0.52, 0.46], b: [0.96, 0.95, 0.92], skirt: 0.24, long: 1, up: 'hat' },
    { h: [0.18, 0.14, 0.14], t: [0.96, 0.96, 0.94], b: [0.24, 0.30, 0.44], apron: [0.16, 0.24, 0.46], up: 'brow' }, { h: [0.30, 0.20, 0.14], t: [0.36, 0.62, 0.42], b: [0.72, 0.62, 0.46], pack: [0.90, 0.46, 0.18], cap: [0.94, 0.94, 0.90], up: 'brow' }];
  function man(M, P, f) {
    var w = f === 0 ? 1 : f === 1 ? -1 : 0, W = 'white', dk = [0.20, 0.17, 0.18], up = f === 2, hy = up ? 1.525 : 1.54, tz = up ? -0.02 : 0.02;
    [1, -1].forEach(function (s) {
      var z = 0.21 * w * s, x = 0.085 * s, leg = P.skirt || P.short ? SK : P.b; M.box(x - 0.055, 0, z - 0.09, x + 0.055, 0.075, z + 0.16, { s: W, c: dk, no: 'b' }); M.tube([[x, 0.05, z], [x * 1.05, 0.44, z * 0.42 + 0.02 * Math.abs(w)], [x * 1.1, 0.84, 0]], function (u) { return 0.050 + 0.030 * u; }, 6, W, { c: leg }); if (P.sock) M.tube([[x, 0.06, z], [x, 0.36, z * 0.52]], 0.058, 6, W, { c: P.sock }); if (P.short) M.tube([[x * 1.05, 0.50, z * 0.36], [x * 1.1, 0.88, 0]], 0.095, 6, W, { c: P.b });
      var a = [0.185 * s, 1.31, 0], e, h, kn = P.up; if (!up) { e = [0.235 * s, 1.07, -0.10 * w * s - 0.02]; h = [0.225 * s, 0.85, -0.20 * w * s + 0.05]; } else if (kn === 'both' || (s > 0 && kn === 'hat')) { e = [0.33 * s, 1.44, 0.10]; h = kn === 'both' ? [0.30 * s, 1.74, 0.12] : [0.10, 1.70, 0.07]; } else if (s > 0 && kn === 'brow') { e = [0.36, 1.36, 0.14]; h = [0.12, 1.58, 0.19]; } else { e = [0.24 * s, 1.07, -0.02]; h = [0.225 * s, 0.85, 0.05]; }
      M.tube([a, e], 0.050, 6, W, { c: P.t }); M.tube([e, h], 0.038, 6, W, { c: SK }); M.puff(h[0], h[1], h[2], 0.046, 0.050, 0.046, W, { nu: 6, nv: 4, c: SK, cb: SK }); });
    if (P.skirt) M.lathe(0, 0, [[0.25 - 0.02 * (P.long ? 1 : 0), P.skirt, [P.b[0] * 0.8, P.b[1] * 0.8, P.b[2] * 0.8]], [0.20, 0.80, P.b], [0.145, 1.00, P.b]], 9, W, { c: P.b }); else M.puff(0, 0.90, 0, 0.175, 0.13, 0.13, W, { nu: 8, nv: 5, c: P.b });
    M.puff(0, 1.16, 0, 0.195, 0.27, 0.132, W, { nu: 9, nv: 6, c: P.t }); M.tube([[0, 1.36, 0], [0, 1.46, 0.01]], 0.045, 6, W, { c: SK }); if (P.apron) M.box(-0.15, 0.56, 0.118, 0.15, 1.24, 0.150, { s: W, c: P.apron }); if (P.pack) M.box(-0.15, 0.96, -0.30, 0.15, 1.36, -0.11, { s: W, c: P.pack, bev: 0.03 });
    M.puff(0, hy, tz, 0.108, 0.128, 0.115, W, { nu: 9, nv: 7, c: SK, cb: [0.94, 0.74, 0.62] }); M.puff(0, hy + 0.032, tz - 0.036, 0.130, 0.132, 0.122, W, { nu: 9, nv: 7, c: P.h, cb: P.h }); [1, -1].forEach(function (s) { M.box(0.040 * s - 0.013, hy - 0.012 + (up ? 0.03 : 0), tz + 0.095, 0.040 * s + 0.013, hy + 0.022 + (up ? 0.03 : 0), tz + 0.118, { s: W, c: [0.12, 0.10, 0.14] }); });
    if (P.hat) { M.cyl(0, hy + 0.075, tz - 0.02, 0.27, 0.255, 0.02, 12, W, { c: P.hat }); M.puff(0, hy + 0.10, tz - 0.02, 0.135, 0.09, 0.135, W, { nu: 9, nv: 5, c: P.hat }); } if (P.cap) { M.puff(0, hy + 0.075, tz - 0.02, 0.136, 0.082, 0.136, W, { nu: 9, nv: 5, c: P.cap, cb: P.cap }); M.box(-0.085, hy + 0.055, tz + 0.09, 0.085, hy + 0.072, tz + 0.23, { s: W, c: P.cap }); }
  }
  S.town = function (low) {
    var L = {}, R = UP.rng(4242), O = S.W(0, 0), U1 = S.W(1, 0), V1 = S.W(0, 1), ux = U1[0] - O[0], uz = U1[1] - O[1], vx = V1[0] - O[0], vz = V1[1] - O[1], YU = Math.atan2(ux, uz), PO = {}, i, NB = [], RK = [], MN = [], FL = [], sd;
    // 街路灯の旗：並木のあいだ。人：歩道。洗濯物：平らな屋根の、低い建物
    for (i = 0; i < (low ? 19 : 38); i++) for (sd = -1; sd < 2; sd += 2) { var lu = -328 + i * (low ? 28 : 14) + sd * 3 + 3; if (Math.abs(lu + 300) < 17) continue; NB.push({ u: lu, v: sd * 11.7, k: 'hat' + (i + (sd > 0 ? 2 : 0)) % 4, p: R() * 9, s: sd }); }
    for (i = 0; i < (low ? 36 : 84); i++) { sd = R() < 0.5 ? -1 : 1; var walk = R() < 0.46, q = { v: sd * (12.7 + R() * 0.9), n: Math.floor(R() * 8), p: R() * 9, u: -326 + (i + R()) / (low ? 36 : 84) * 524 }; if (walk) { q.d = R() < 0.5 ? 1 : -1; q.sp = 0.95 + 0.5 * R(); } else q.yaw = YU + PI + (R() - 0.5) * 1.5; if (q.n === 4) q.sp *= 1.2; MN.push(q); }
    for (i = 0; i < 9; i++) MN.push({ u: 206 + R() * 46, v: (R() < 0.5 ? -1 : 1) * (4.6 + R() * 6), n: Math.floor(R() * 8), p: R() * 9, yaw: YU + PI + (R() - 0.5) * 1.2 });
    UP.MAP.town.B.forEach(function (b) { if (b.u < -345 || b.u > 205 || Math.abs(b.v) > 62 || b.h > 13.5 || !(b.k === 4 || b.k < 2)) return; var n = b.w > 13 ? 2 : 1, j; for (j = 0; j < n; j++) RK.push({ u: b.u + (n > 1 ? (j - 0.5) * b.w * 0.46 : b.w * 0.10), v: b.v + (b.v > 0 ? -1 : 1) * b.d * 0.24, y: b.h, k: 'sen' + RK.length % 3, p: R() * 9 }); });
    RK.forEach(function (r) { var p = S.W(r.u, r.v); r.x = p[0]; r.z = p[1]; }); NB.forEach(function (r) { var p = S.W(r.u, r.v); r.x = p[0]; r.z = p[1]; });
    if (!low) RK.filter(function (r) { return Math.abs(r.v) < 34 && r.u > -190; }).slice(0, 7).forEach(function (r, j) { FL.push({ u: r.u, v: r.v, y: r.y + 1.7, k: 'tob' + j % 3, p: j * 1.7 }); });
    L.NB = NB; L.RK = RK; L.MN = MN; L.FL = FL;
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
      LOOK.forEach(function (P, n) { for (i = 0; i < 3; i++) (function (i) { add('man' + n + i, function () { M.at(0, 0, 0, 0, P.k || 1); man(M, P, i); M.at(0, 0, 0, 0); }); })(i); });
      function part(r) { var a = PO.R[r.k], o = [a[0], a[1]]; o.m = new Float32Array(16); o.wv = 1; r.o = o; } NB.forEach(part); RK.forEach(part); FL.forEach(part); PO.g = [PO.R.gaito[0], PO.R.gaito[1]]; PO.lamp = new Float32Array(16);
    };
    L.bind = function (R) { PO.R = R; };
    // 行列：X = 布の のびる向き、Y = はばの向き、Z = 表の向き
    function put3(m, X, Y, x, y, z, k) { k = k || 1; m[0] = X[0] * k; m[1] = X[1] * k; m[2] = X[2] * k; m[3] = 0; m[4] = Y[0] * k; m[5] = Y[1] * k; m[6] = Y[2] * k; m[7] = 0; m[8] = (X[1] * Y[2] - X[2] * Y[1]) * k; m[9] = (X[2] * Y[0] - X[0] * Y[2]) * k; m[10] = (X[0] * Y[1] - X[1] * Y[0]) * k; m[11] = 0; m[12] = x; m[13] = y; m[14] = z; m[15] = 1; }
    // Z.wind = 風の強さ、Z.ru = 大通りを翔けているときの、いまの u（ほかは null）
    L.each = function (t, eye, put, Q) {
      if (eye[1] > 210) return; var wd = Q.wind === undefined ? 1 : Q.wind, on = wd > 0.25, far = low ? 95 : 150, i, r, d, a, X, Y, p, g = eye[0] - S.HOME.x; function near(x, y, z, f) { var a = x - eye[0], b = y - eye[1], c = z - eye[2]; return a * a + b * b + c * c < f * f; }
      for (i = 0; i < NB.length; i++) { r = NB[i]; if (!near(r.x, 4, r.z, far * 1.35)) continue; a = on ? 0.16 + 0.13 * Math.sin(t * 1.9 + r.p) + 0.05 * Math.sin(t * 5.1 + r.p * 2) : 0; X = [-r.s * vx * Math.cos(a) + ux * Math.sin(a), 0, -r.s * vz * Math.cos(a) + uz * Math.sin(a)]; put3(PO.lamp, [-r.s * vx, 0, -r.s * vz], [0, 1, 0], r.x, 0, r.z, 1); PO.g.m = PO.lamp; put(PO.g, r.x, 4, r.z, 0, 4); put3(r.o.m, X, [0, 1, 0], r.x, 4.04, r.z, 1); r.o.wv = on ? 1.9 : 0; put(r.o, r.x, 5.4, r.z, 0, 2); }
      for (i = 0; i < RK.length; i++) { r = RK[i]; if (!near(r.x, r.y, r.z, far * 1.3)) continue; put(PO.R.rack, r.x, r.y, r.z, YU, 3); a = on ? wd * (0.62 + 0.22 * Math.sin(t * 1.3 + r.p) + 0.12 * Math.sin(t * 3.7 + r.p)) : 0; X = [ux * Math.sin(a), -Math.cos(a), uz * Math.sin(a)]; put3(r.o.m, X, [vx, 0, vz], r.x, r.y + 1.72, r.z, 1); r.o.wv = on ? 1.7 : 0; put(r.o, r.x, r.y + 1, r.z, 0, 3); }
      for (i = 0; i < MN.length; i++) { r = MN[i]; var u = r.u, w = r.yaw, k = 2; if (r.d) { u = -326 + (((r.u + 326 + t * r.sp * r.d) % 524) + 524) % 524; w = r.d > 0 ? YU : YU + PI; k = Math.floor(t * r.sp * 1.7 + r.p) & 1; } p = S.W(u, r.v); if (!near(p[0], 1, p[1], far)) continue; put(PO.R['man' + r.n + k], p[0], r.d ? 0.02 * Math.abs(Math.sin((t * r.sp * 1.7 + r.p) * PI)) : 0, p[1], w, 1.4); }
      if (Q.ru !== null && Q.ru !== undefined) for (i = 0; i < FL.length; i++) { r = FL[i]; d = Q.ru - r.u; if (d < -80 || d > 75) continue; var e = d + 80, sg = r.v > 0 ? 1 : -1; p = S.W(r.u + 0.40 * e, sg * (Math.abs(r.v) + (8.2 - Math.abs(r.v)) * sm(0, 90, e)) + 0.9 * Math.sin(e * 0.07 + r.p)); var y = r.y + (12.6 - r.y) * sm(0, 85, e) + 1.2 * Math.sin(e * 0.11 + r.p) + 1.2; a = 1.15 + 0.5 * Math.sin(t * 2.9 + r.p); var b = 0.7 * Math.sin(t * 2.1 + r.p * 2); X = [ux * Math.sin(a) * Math.cos(b) + vx * Math.sin(b), -Math.cos(a), uz * Math.sin(a) * Math.cos(b) + vz * Math.sin(b)]; var l = Math.hypot(X[0], X[1], X[2]); X = [X[0] / l, X[1] / l, X[2] / l]; Y = [vx - X[0] * (vx * X[0] + vz * X[2]), -X[1] * (vx * X[0] + vz * X[2]), vz - X[2] * (vx * X[0] + vz * X[2])]; l = Math.hypot(Y[0], Y[1], Y[2]) || 1; put3(r.o.m, X, [Y[0] / l, Y[1] / l, Y[2] / l], p[0], y, p[1], 1.55); r.o.wv = r.k === 'tob1' ? 0 : 1.5; put(r.o, p[0], y, p[1], 0, 2); }
    };
    return L;
  };
})(typeof window !== 'undefined' ? window : globalThis);

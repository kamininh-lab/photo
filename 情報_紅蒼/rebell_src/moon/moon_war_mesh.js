// 志布志「紅い月へ」: 宇宙戦の立体。遠い艦の軽い形・白帆の船・トビウオ・装甲戦艦ゲリュオン（組み立て方は moon_kit.js。+z が前）
(function (root) {
  'use strict';
  var M = root.MOON, V = M.v, P = M.PAT, B = M.build, PI = Math.PI;
  // z = z0 で切って、前か後ろの半分だけを残す（half = 1 前・-1 後ろ）。切り口は、よぶ側でふさぐ
  function cutZ(K, half, z0) {
    K.T.splice(0).forEach(function (f) {
      var a, b, i, q = []; for (i = 0; i < 3; i++) { a = K.P[f[i]]; b = K.P[f[(i + 1) % 3]]; if ((a[2] - z0) * half >= 0) q.push(a); if ((a[2] - z0) * (b[2] - z0) < 0) q.push(V.lerp(a, b, (z0 - a[2]) / (b[2] - a[2]))); }
      K.use(f[3]).ao(f[4]); for (i = 2; i < q.length; i++) K.tri(q[0], q[i - 1], q[i]);
    }); K.ao(1);
  }
  function box(K, m, x, y, z, w, h, l, t, sh) { K.use(m).box(x, y, z, w, h, l, { t: t, sh: sh }); }
  // 8 角の断面をつないだ船体。q = [[z, 半分の幅, まん中の高さ, 半分の高さ], …]
  function spine(K, m, a) { K.use(m).loft(a.map(function (q) { var z = q[0], w = q[1], y = q[2], h = q[3]; return [[-w * 0.57, y + h, z], [w * 0.57, y + h, z], [w, y + h * 0.23, z], [w * 0.88, y - h * 0.42, z], [w * 0.4, y - h, z], [-w * 0.4, y - h, z], [-w * 0.88, y - h * 0.42, z], [-w, y + h * 0.23, z]]; })); }

  // 横を向いた板 1 枚（窓・灯り）と、下と前後のない箱（船べりの凹凸）。遠い形で、三角を節約する
  function pane(K, m, s, x, y, z, h, l) { K.use(m); if (s > 0) K.quad([x, y - h, z - l], [x, y + h, z - l], [x, y + h, z + l], [x, y - h, z + l]); else K.quad([x, y - h, z + l], [x, y + h, z + l], [x, y + h, z - l], [x, y - h, z - l]); }
  function block(K, m, s, x, y, z, w, h, l) { var a = x + s * w, b = x - s * w; pane(K, m, s, a, y, z, h, l); K.use(m); var q = [[a, y + h, z - l], [b, y + h, z - l], [b, y + h, z + l], [a, y + h, z + l]], e = [[a, y - h, z + l], [a, y + h, z + l], [b, y + h, z + l], [b, y - h, z + l]], g = [[a, y - h, z - l], [b, y - h, z - l], [b, y + h, z - l], [a, y + h, z - l]]; [q, e, g].forEach(function (r) { if (s > 0) K.quad(r[0], r[1], r[2], r[3]); else K.quad(r[3], r[2], r[1], r[0]); }); }

  // ================================================================ 遠い艦の軽い形。寸法と色は moon_view.js の blockade と同じ
  function impFar(K) { return { hull: K.mat({ c: '#525774', p: P.panel, m: 0.68 }), dark: K.mat({ c: '#242333', p: P.grill }), edge: K.mat({ c: '#959bb2', p: P.panel }), red: K.mat({ c: '#ac2138', p: P.strip }), slit: K.mat({ c: '#ff3821', e: 0.4 }), win: K.mat({ c: '#ffbc65', e: 0.3 }), ivo: K.mat({ c: '#ffebc2', e: 0.99 }), cyan: K.mat({ c: '#48edff', e: 0.99 }) }; }
  B.farA = function () {      // 巡洋艦
    var K = M.Kit(), m = impFar(K); spine(K, m.hull, [[-92, 19, 1, 10], [-53, 24, 0, 15], [6, 18, 0, 12], [65, 10, 2, 7], [106, 3, 5, 2]]); spine(K, m.dark, [[-74, 14, -5, 8], [-27, 12, -10, 12], [75, 2, 0, 2]]); spine(K, m.edge, [[-65, 12, 11, 3], [-28, 15, 12, 6], [88, 2, 7, 1]]);
    box(K, m.dark, 0, 19, -43, 15, 18, 31, 0.56); box(K, m.hull, 0, 28, -46, 25, 6, 17, 0.75); box(K, m.slit, 0, 28, -45, 25.4, 1.35, 17.5, 0.78); box(K, m.dark, 0, 39, -49, 2, 17, 3);
    [-1, 1].forEach(function (s) {
      box(K, m.dark, s * 20, 0, -50, 29, 11, 44, 0.5, [-s * 6, 0]); box(K, m.hull, s * 29, 1, -57, 14, 15, 62, 0.42, [-s * 5, 1]); box(K, m.red, s * 29, 1, -73, 14.6, 15.6, 6, 0.96); box(K, m.hull, s * 26, 9, -70, 4, 30, 11, 0.5, [0, 3]);
      box(K, m.dark, s * 17, -1, 22, 8, 10, 128, 0.35, [-s * 11, 4]); box(K, m.slit, s * 21, 1, 22, 1.2, 1.5, 124, 0.66, [-s * 13, 3]);
      for (var j = 0; j < 6; j++) { block(K, j === 4 ? m.red : m.hull, s, s * (19 - j * 2.1), 4 + j * 0.33, -15 + j * 16, 3.5, 3, 7); pane(K, m.win, s, s * (23.7 - j * 2.1), -2 + j * 0.54, -18 + j * 16, 0.6, 3); }      // 船べりの凹凸と、窓の点線
      for (j = 0; j < 5; j++) pane(K, m.ivo, s, s * 24.7, 0.4, -60 + j * 7, 0.7, 1.9); pane(K, s > 0 ? m.cyan : m.slit, s, s * 35, 6, -64, 1.1, 4.5);
    });
    for (var i = 0; i < 3; i++) box(K, m.dark, 0, 17.6 - i * 2, -12 + i * 24, 12, 5, 19, 0.7); box(K, m.dark, 0, 1, -93, 70, 13, 5); return K.build({ ao: false });
  };
  B.farB = function () {      // 駆逐艦
    var K = M.Kit(), m = impFar(K); spine(K, m.hull, [[-92, 20, 1, 10], [-53, 24, 0, 15], [6, 18, 0, 12], [106, 3, 5, 2]]); box(K, m.dark, 0, -12, -28, 20, 18, 90, 0.4, [0, 6]); box(K, m.dark, 0, 22, -44, 16, 20, 30, 0.6); box(K, m.slit, 0, 29, -45, 24, 2.4, 17, 0.8); box(K, m.dark, 0, 39, -49, 2.6, 17, 3);
    [-1, 1].forEach(function (s) { box(K, m.hull, s * 27, 1, -57, 17, 15, 62, 0.42, [-s * 5, 1]); box(K, m.red, s * 27, 1, -73, 17.8, 15.6, 6, 0.96); box(K, m.hull, s * 26, 9, -70, 4, 30, 11, 0.5, [0, 3]); box(K, m.dark, s * 15, 1, 22, 12, 12, 126, 0.35, [-s * 11, 4]); box(K, m.slit, s * 21, 1, 22, 1.8, 2, 124, 0.66, [-s * 13, 3]); });
    return K.build({ ao: false });
  };

  // ================================================================ 白帆の船（つかまえた帝国の船を直して、港の白い布とコンテナを付けた無人の船）。far = 1 は遠い時の形
  function shira(far) {
    var K = M.Kit(), hl = K.mat({ c: '#6d7689', m: 0.7, r: 0.42, p: P.panel }), dk = K.mat({ c: '#2a2d3a', m: 0.75, r: 0.5, p: P.grill }), wh = K.mat({ c: '#e4dfd2', m: 0.1, r: 0.62, p: P.panel }), blu = K.mat({ c: '#2d6fd6', m: 0.35, r: 0.4, p: P.panel }), clo = K.mat({ c: '#efe9dc', m: 0, r: 0.9, p: P.cloth }), wood = K.mat({ c: '#c99a52', m: 0.6, r: 0.4 }),
      lit = K.mat({ c: '#58c8ff', e: 0.95, p: P.strip }), win = K.mat({ c: '#ffe2a6', e: 0.95, p: P.window }), hot = K.mat({ c: '#6cc6ff', e: 1, p: P.heat }), grl = K.mat({ c: '#464a58', m: 0.9, r: 0.42, p: P.grill }), cr = K.mat({ c: '#c8463c', m: 0.2, r: 0.6, p: P.panel }), gr = K.mat({ c: '#3f8f72', m: 0.2, r: 0.6, p: P.panel }), gold = K.mat({ c: '#e6b64e', m: 1, r: 0.28 }), i;
    spine(K, hl, [[-66, 8, 0, 6], [-54, 11, 0, 8.5], [-16, 12, 0, 9], [22, 9.5, 0.4, 7.6], [52, 5, 1.6, 4.6], [72, 0.8, 3, 1]]); if (!far) spine(K, dk, [[-50, 7, -8, 3.5], [6, 6.4, -8, 3.6], [40, 2.4, -4.4, 2]]);
    box(K, wh, 0, 9.4, 6, 12, 2, 56, [0.6, 0.8], [0, -1]); box(K, wh, 0, 13, -42, 13, 9, 17, 0.8); box(K, win, 0, 15.4, -41.4, 13.3, 1.6, 16.4, 0.82); box(K, dk, 0, 19.6, -44, 7, 4.4, 9, 0.7);
    if (far) { box(K, blu, -3.6, 13, 8, 6.2, 5.6, 40); box(K, cr, 3.6, 13, 8, 6.2, 5.6, 40); } else [[-3.6, 1, blu], [3.6, 1, wh], [-3.6, 15, cr], [3.6, 15, gr], [-3.2, 29, wh], [3.2, 29, blu]].forEach(function (q) { box(K, q[2], q[0], 13, q[1] - 8, 6.2, 5.6, 12.4); });      // 志布志の港のコンテナ
    [-1, 1].forEach(function (s) { block(K, blu, s, s * 11.6, 2.4, -14, 1, 1.6, 46); if (!far) { block(K, wh, s, s * 11.2, -1.6, -34, 1.2, 2.6, 12); block(K, hl, s, s * 10.6, -1.4, -2, 1.2, 2.4, 12); pane(K, lit, s, s * 12.8, 4.9, -16, 0.35, 40); } });
    K.mirror(function (s) {
      // 白い布の翼（帆）: 横へ 2 枚
      K.use(clo); K.wing(far ? [{ x: 9, y: 2, z0: -40, z1: 12, h: 2 }, { x: 34, y: 9, z0: -44, z1: -8, h: 1.6 }, { x: 60, y: 8, z0: -52, z1: -40, h: 0.5 }] : [{ x: 9, y: 2, z0: -40, z1: 12, h: 2 }, { x: 24, y: 7, z0: -40, z1: 3, h: 2.2 }, { x: 42, y: 10, z0: -46, z1: -16, h: 1.6 }, { x: 60, y: 8, z0: -52, z1: -40, h: 0.5 }]);
      K.wing(far ? [{ x: 8, y: -3, z0: -62, z1: -38, h: 1.2 }, { x: 36, y: -10, z0: -70, z1: -64, h: 0.4 }] : [{ x: 8, y: -3, z0: -62, z1: -38, h: 1.2 }, { x: 24, y: -6, z0: -66, z1: -48, h: 1 }, { x: 36, y: -10, z0: -70, z1: -64, h: 0.4 }]);
      K.use(wood); K.pipe(far ? [[8, 2.4, 13], [34, 9.4, -7], [61, 8.2, -40]] : [[8, 2.4, 13], [24, 7.4, 4], [42, 10.4, -15], [61, 8.2, -40]], 0.75, far ? 3 : 5); if (!far) { K.pipe([[8, 3.6, -14], [24, 8.6, -18], [42, 11.2, -30], [59, 8.4, -46]], 0.4, 4); K.pipe([[8, -2.8, -37], [24, -5.8, -47], [36, -10, -63]], 0.45, 4); }
      // 推進器
      if (far) { K.use(hot); K.cyl(6, 0, -66, 3.4, 3.4, 1.6, 6); } else M.nozzle(K, { dk: dk, gold: gold, grl: grl, hot: hot }, 6, 0, -58, 4.6, 12, { seg: 12 });
      if (!far) { K.use(dk); K.cyl(8, 7.6, 30, 2.2, 1.8, 2, 8, { ax: 'y' }); K.use(grl); K.cyl(8, 9, 35, 0.5, 0.4, 9, 6); }
    });
    // 立てた帆 2 枚と、柱
    [[4, 44, 26, 22], [-26, 52, 30, 24]].forEach(function (q, j) {
      K.use(wood); K.cyl(0, 9 + q[1] / 2, q[0], 0.95, 0.5, q[1], far ? 4 : 7, { ax: 'y' }); K.use(clo);
      K.at(0, 14, q[0], { roll: PI / 2 }, function () { K.wing(far ? [{ x: 2, y: 0, z0: -q[2], z1: 0, h: 1 }, { x: q[1] * 0.45, y: j ? 5 : -5, z0: -q[2] * 0.95, z1: 0, h: 1 }, { x: q[1] * 0.82, y: 0, z0: -q[3] * 0.4, z1: 0, h: 0.5 }] : [{ x: 2, y: 0, z0: -q[2], z1: 0, h: 0.8 }, { x: q[1] * 0.25, y: j ? 4 : -4, z0: -q[2], z1: 0, h: 1.1 }, { x: q[1] * 0.55, y: j ? 5 : -5, z0: -q[3] * 0.8, z1: 0, h: 1 }, { x: q[1] * 0.84, y: 0, z0: -q[3] * 0.34, z1: 0, h: 0.4 }]); });
      if (!far) { K.use(wood); [0.06, 0.55].forEach(function (u) { K.pipe([[0, 14 + q[1] * u, q[0] + 1], [0, 14 + q[1] * u + 1, q[0] - (u < 0.3 ? q[2] : q[3] * 0.82)]], 0.4, 4); }); K.use(blu); K.plate([[q[0], 9 + q[1]], [q[0] - 11, 7.4 + q[1]], [q[0], 5.4 + q[1]]].map(function (r) { return [r[1], r[0]]; }), 'yz', -0.15, 0.15); }
    });
    if (!far) { K.use(gold); var st = []; for (i = 0; i < 10; i++) { var a = i / 10 * PI * 2, r = i % 2 ? 1.5 : 3.6; st.push([Math.sin(a) * r, 8.4 + Math.cos(a) * r]); } K.at(0, 0, 50, {}, function () { K.plate(st, 'xy', 0, 1); }); K.use(dk); K.greeble([-5, 9.4, -30], [10, 0, 0], [0, 0, 18], 9, 2, 5, [dk, grl]); }
    return K.build({ pan: 4, ao: far ? false : undefined });
  }
  B.shira = function () { return shira(0); }; B.shiraF = function () { return shira(1); };

  // ================================================================ トビウオ（小さな無人機。長い胸びれの翼）
  B.tobi = function () {
    var K = M.Kit(), bd = K.mat({ c: '#4c86c8', m: 0.6, r: 0.32 }), bel = K.mat({ c: '#dfe6ea', m: 0.3, r: 0.4 }), clo = K.mat({ c: '#eef2f4', m: 0, r: 0.8, p: P.cloth }), eye = K.mat({ c: '#ffe08a', e: 1 }), hot = K.mat({ c: '#7ad0ff', e: 1, p: P.heat }), o = M.ovalSec;
    K.use(bd); K.loft([o(-3.4, 0.22, 0.3, 0.1, 7), o(-1.8, 0.5, 0.62, 0.05, 7), o(0.6, 0.62, 0.74, 0, 7), o(2.4, 0.42, 0.5, -0.05, 7), o(3.6, 0.06, 0.08, -0.1, 7)]); K.use(bel); K.loft([o(-1.6, 0.36, 0.4, -0.26, 5), o(1.0, 0.46, 0.46, -0.34, 5), o(2.9, 0.12, 0.14, -0.3, 5)]);
    K.mirror(function (s) { K.use(clo); K.wing([{ x: 0.5, y: 0.1, z0: -0.4, z1: 1.5, h: 0.16 }, { x: 2.6, y: 0.75, z0: -1.6, z1: 0.5, h: 0.12 }, { x: 4.6, y: 0.7, z0: -3.2, z1: -2.2, h: 0.05 }]); K.wing([{ x: 0.3, y: -0.1, z0: -2.6, z1: -1.7, h: 0.1 }, { x: 1.6, y: -0.35, z0: -3.5, z1: -3.0, h: 0.04 }]); K.use(eye); K.box(0.42, 0.22, 2.2, 0.14, 0.2, 0.34); });
    K.use(bd); K.plate([[0.2, -2.6], [1.7, -4.1], [0.1, -3.5], [-1.1, -4.4], [-0.1, -2.6]], 'yz', -0.06, 0.06); K.use(hot); K.cyl(0, 0.1, -3.5, 0.2, 0.26, 0.3, 6); return K.build({ pan: 0.8, ao: false });
  };

  // ================================================================ 装甲戦艦ゲリュオン。船体 3 つを、まん中の輪がつなぐ。half = 1 前・-1 後ろ（z = 0 で折れる）。大きさは moon_war.js の M.GER（当たり）と同じ
  function secAt(T, z) { var i = 0; while (i < T.length - 2 && z > T[i + 1][0]) i++; var a = T[i], b = T[i + 1], u = M.clamp((z - a[0]) / (b[0] - a[0]), 0, 1); return [M.lerp(a[1], b[1], u), M.lerp(a[2], b[2], u)]; }
  function sect(cx, cy, z, w, h) { return [[0.5, 1], [0.84, 0.7], [1, 0.2], [1, -0.26], [0.78, -0.76], [0.4, -1], [-0.4, -1], [-0.78, -0.76], [-1, -0.26], [-1, 0.2], [-0.84, 0.7], [-0.5, 1]].map(function (p) { return [cx + p[0] * w, cy + p[1] * h, z]; }); }
  function ger(H) {
    var K = M.Kit(), m = M.impMats(K), hl = K.mat({ c: '#57566a', m: 0.8, r: 0.38, p: P.panel }), pl = K.mat({ c: '#3b384a', m: 0.84, r: 0.34, p: P.panel }), tr = K.mat({ c: '#1a1820', m: 0.7, r: 0.6, p: P.grill }), brz = K.mat({ c: '#c08a44', m: 1, r: 0.32 }), crm = K.mat({ c: '#a81f33', m: 0.72, r: 0.34, p: P.panel }), burn = K.mat({ c: '#ff8238', e: 1, p: P.heat }), A = M.GER.A, C = M.GER.B, i;
    function Z(a, b) { return H > 0 ? [a, b] : [-b, -a]; }
    // 船体 1 つ: 内がわの暗い船体と、すきまをあけた外の装甲
    function body(cx, cy, T, end) {
      var q = T.map(function (r) { return r[0]; }).filter(function (z) { return z * H > 0; }); q.push(0); q.sort(function (a, b) { return a - b; }); K.use(tr); K.loft(q.map(function (z) { var r = secAt(T, z); return sect(cx, cy, z, r[0] * 0.9, r[1] * 0.9); }));
      [Z(2, 38), Z(42, 78), Z(82, 116), Z(120, 156), Z(160, 194), Z(198, end)].forEach(function (g, j) { K.use(j % 3 === 1 ? pl : j === 5 && H > 0 ? crm : hl); function R(z, k) { var r = secAt(T, z); return sect(cx, cy, z, r[0] * k, r[1] * k); } var mid = T.map(function (r) { return r[0]; }).filter(function (z) { return z > g[0] + 4 && z < g[1] - 4; }); K.loft([R(g[0], 0.93), R(g[0] + 2.5, 1)].concat(mid.map(function (z) { return R(z, 1); }), [R(g[1] - 2.5, 1), R(g[1], 0.93)]), { cap0: j === 5 && H < 0, cap1: false }); });
      var e = secAt(T, 0); K.use(burn); K.loft([sect(cx, cy, H * 0.4, e[0] * 0.84, e[1] * 0.84), sect(cx, cy, H * 1.6, e[0] * 0.5, e[1] * 0.5)], { cap0: true, cap1: false });      // 折れた所の、赤く焼けた中
    }
    body(0, 36, A, 236); K.mirror(function () { body(44, -16, C, H > 0 ? 214 : 214); });
    // 甲板の線・窓・よろいの板
    function line(cx, cy, T, u, v, r, mat, z0, z1, n) { K.use(mat); var a = [], j, z; for (j = 0; j <= n; j++) { z = M.lerp(z0, z1, j / n); var q = secAt(T, z); a.push([cx + q[0] * u, cy + q[1] * v, z]); } K.pipe(a, r, 4); }
    var z0 = H > 0 ? 3 : -232, z1 = H > 0 ? 232 : -3, y1 = H > 0 ? 206 : -3;
    K.mirror(function (s) {
      line(0, 36, A, 0.55, 1.03, 0.9, brz, z0, z1, 6); line(0, 36, A, 1.03, -0.06, 0.55, m.eye, z0, H > 0 ? 190 : z1, 5); line(44, -16, C, 1.03, -0.02, 0.6, m.eye, z0, H > 0 ? 180 : z1, 5); line(44, -16, C, 0.52, 1.03, 0.8, brz, z0, y1, 5); line(44, -16, C, -0.52, 1.03, 0.6, brz, z0, y1, 4);
      [[Z(8, 34), 0.6], [Z(46, 74), 0.6], [Z(86, 112), 0.6]].forEach(function (g) { var q = secAt(A, (g[0][0] + g[0][1]) / 2); box(K, m.win, s < 0 ? q[0] * 0.95 : q[0] * 0.95, 36 + q[1] * 0.45, (g[0][0] + g[0][1]) / 2, 1.5, 1.8, g[0][1] - g[0][0]); });
      [Z(10, 60), Z(70, 118), Z(126, 170)].forEach(function (g, j) {      // 外がわの、よろいの板（赤と灰色）
        var q = secAt(C, (g[0] + g[1]) / 2), x = 44 + q[0] * 1.0, l = g[1] - g[0], zz = g[0]; K.use(j === 1 ? hl : crm); K.plate([[-16 - q[1] * 0.75, zz + l * 0.12], [-16 - q[1] * 0.95, zz + l * 0.5], [-16 - q[1] * 0.7, zz + l * 0.92], [-16 + q[1] * 0.5, zz + l], [-16 + q[1] * 0.72, zz + l * 0.4], [-16 + q[1] * 0.4, zz]], 'yz', x - 1.4, x + 1.5, { b: 0.7 });
      });
      K.use(hl); K.greeble([44 - secAt(C, H * 90)[0] + 1, -28, H > 0 ? 40 : -190], [0, 24, 0], [0, 0, 118], 20, 2.2, 31 + H, [tr, m.gun, pl]); K.greeble([44 - 10, -16 + secAt(C, H * 90)[1] - 0.6, H > 0 ? 36 : -186], [0, 0, 120], [20, 0, 0], 18, 2.4, 47 + H, [tr, m.gun, hl, m.dk]);
      K.greeble([s > 0 ? -9 : -9, 36 - secAt(A, H * 90)[1] + 0.8, H > 0 ? 40 : -180], [0, 0, 110], [9, 0, 0], 11, 2, 63 + H, [tr, m.gun]);
      // 横の砲をのせる台
      var gz = H > 0 ? 100 : -96, gx = H > 0 ? 56.5 : 61.5; K.at(gx, H > 0 ? -10 : -10, gz, { roll: -1.225 }, function () { K.use(m.dk); K.lathe(0, 0, 0, [[-1.5, 8], [2.4, 7.4], [3.2, 6]], 14, { ax: 'y', cap0: false }); K.use(brz); K.lathe(0, 0, 0, [[1.4, 8.1], [2.2, 8.1]], 14, { ax: 'y', cap0: false, cap1: false }); });
    });
    // まん中の輪（半分）
    var N = 40; K.use(hl); K.lathe(0, 4, 0, H > 0 ? [[0, 77], [21, 78], [30, 73]] : [[-30, 73], [-21, 78], [0, 77]], N, { cap0: false, cap1: false }); K.use(pl); K.lathe(0, 4, 0, H > 0 ? [[30, 73], [31.6, 64]] : [[-31.6, 64], [-30, 73]], N, { cap0: false, cap1: false }); K.use(tr); K.lathe(0, 4, 0, H > 0 ? [[0, 62], [31.6, 64]] : [[-31.6, 64], [0, 62]], N, { cap0: false, cap1: false, inside: true }); K.use(m.win); K.lathe(0, 4, 0, H > 0 ? [[8, 78], [10.6, 78.5]] : [[-10.6, 78.5], [-8, 78]], N, { cap0: false, cap1: false }); K.use(burn); K.lathe(0, 4, 0, [[H * 0.3, 76.4], [H * 0.32, 63]], N, { cap0: false, cap1: false, c: [0, 4, H * 40] });
    for (i = 0; i < 10; i++) K.at(0, 4, H * 15, { roll: (i + 0.5) / 10 * PI * 2 }, function () { box(K, i % 2 ? crm : pl, 0, 79.5, 0, 17, 5.6, 24, H > 0 ? [0.9, 0.5] : 1); box(K, m.eye, 0, 82.5, H * 2, 5, 0.8, 13); }); K.mirror(function () { box(K, pl, 0, 58, H * 11, 5, 12, 20); K.use(m.gun); K.pipe([[0, 26, H * 130], [38, -5, H * 130]], 4, 8); K.use(brz); K.torus(20, 10.5, H * 130, 4.4, 0.7, 8, 4); });
    if (H > 0) {
      // 前: 甲板の砲の台 2 つ、くちばしの刃、目の光
      [[52, 40], [48.4, 150]].forEach(function (g) { K.use(m.dk); K.lathe(0, g[0], g[1], [[-1.5, 8.6], [1.6, 8], [2.6, 6.4]], 16, { ax: 'y', cap0: false }); K.use(brz); K.lathe(0, g[0], g[1], [[0.6, 8.8], [1.4, 8.8]], 16, { ax: 'y', cap0: false, cap1: false }); }); box(K, pl, 0, 53, 74, 13, 7, 30, [0.7, 0.6], [0, -1]); box(K, m.win, 0, 54.6, 74, 12.4, 1, 28, [0.7, 1], [0, -1]); box(K, hl, 0, 50, 112, 11, 6, 30, [0.7, 0.5], [0, -1]);
      K.use(crm); K.plate([[49, 176], [45, 214], [38, 250], [31, 214], [25, 178], [35, 190]], 'yz', -1.7, 1.7, { b: 0.8 }); K.use(brz); K.pipe([[0, 50, 174], [0, 45.6, 215], [0, 38, 251], [0, 30.4, 215], [0, 24, 176]], 0.7, 5);
      K.mirror(function (s) { box(K, m.eye, 7.6, 39, 208, 0.9, 1.6, 22, 1, [-3.6, -0.6]); K.use(crm); K.plate([[-2, 168], [-4, 202], [-13, 232], [-15, 200], [-10, 178]], 'yz', 43, 45, { b: 0.6 }); K.plate([[-22, 176], [-19, 206], [-20, 226], [-30, 200], [-31, 172]], 'yz', 43, 45, { b: 0.6 }); box(K, m.eye, 51, -13, 196, 0.9, 1.4, 20, 1, [-3, -0.6]); box(K, m.eye, 37, -13, 196, 0.9, 1.4, 20, 1, [3, -0.6]); });
    } else {
      // うしろ: 艦橋の塔、エンジン 2 つ、ひれ
      box(K, pl, 0, 58, -70, 17, 16, 36, 1); box(K, hl, 0, 72, -70, 14, 14, 29, 1); box(K, m.win, 0, 66.6, -70, 16, 1.3, 33); box(K, m.win, 0, 76, -70, 14.5, 1.3, 30); box(K, pl, 0, 81, -69, 19, 5, 24, [0.8, 1]); box(K, crm, 0, 92.5, -72, 9, 2.4, 17, [0.6, 1]); K.use(m.gun); K.cyl(0, 100, -76, 0.6, 0.2, 14, 5, { ax: 'y' }); K.at(0, 97, -74, {}, function () { K.use(brz); M.crescent(K, 6.5, 1.7, 0.25, PI - 0.25, 0.5, 12); });
      K.mirror(function () { box(K, hl, 8.6, 60, -70, 3, 20, 20, 1); K.use(m.gun); K.pipe([[8, 82, -72], [19, 86, -76]], 0.6, 5); K.use(m.red); K.box(19, 86, -76, 1.6, 1.6, 1.6); K.use(crm); K.plate([[10, -150], [40, -206], [44, -228], [30, -226], [8, -196]].map(function (r) { return [r[0] + 40, r[1]]; }), 'yz', 5.2, 6.6, { b: 0.5 }); });
      box(K, pl, 0, 54, -150, 12, 8, 60, [1, 0.8]); box(K, m.win, 0, 55, -150, 12.6, 1, 56); box(K, hl, 0, 50, -205, 14, 8, 34, 1); box(K, m.dk, 0, 36, -237, 18, 14, 4, 1); box(K, m.win, 0, 40, -239, 14, 1.2, 1); box(K, m.win, 0, 33, -239, 14, 1.2, 1);
      K.mirror(function () { M.nozzle(K, { dk: m.dk, gold: brz, grl: m.grl, hot: m.hot }, 44, -16, -210, 13.2, 30, { seg: 22 }); for (i = 0; i < 4; i++) K.at(44, -16, -222, { roll: (i + 0.5) / 4 * PI * 2 }, function () { box(K, hl, 0, 14.6, 0, 9, 3.4, 26, 1); }); K.use(crm); K.plate([[-30, -120], [-52, -196], [-56, -222], [-44, -224], [-32, -200]], 'yz', 43.2, 44.8, { b: 0.6 }); });
    }
    return K.build({ pan: 7 });
  }
  B.gerF = function () { return ger(1); }; B.gerB = function () { return ger(-1); };
  // ゲリュオンの砲: 土台（gerT。上 = 船体の外）と、砲身 2 本（gerG。+z へ撃つ）
  B.gerT = function () { var K = M.Kit(), m = M.impMats(K), hl = K.mat({ c: '#6b6478', m: 0.78, r: 0.4, p: P.panel }), crm = K.mat({ c: '#a81f33', m: 0.72, r: 0.34, p: P.panel }); K.use(m.dk); K.cyl(0, -1, 0, 6.2, 5.6, 2.4, 12, { ax: 'y' }); K.use(hl); K.box(0, 2.2, -0.6, 9.4, 4.4, 10.6, { b: 1, t: [0.8, 0.8] }); K.use(crm); K.box(0, 4.7, -1.4, 6.4, 1, 7.4, { t: [0.7, 1] }); K.use(m.eye); K.box(0, 3.6, 4.2, 5, 0.7, 0.8); K.use(m.gold); K.box(0, 0.2, -0.6, 9.9, 0.6, 10.9, { t: [0.82, 1] }); return K.build({ pan: 2.5 }); };
  B.gerG = function () { var K = M.Kit(), m = M.impMats(K); [-1, 1].forEach(function (s) { K.use(m.gun); K.cyl(s * 2.2, 0, 7, 0.95, 0.7, 13, 8); K.use(m.dk); K.cyl(s * 2.2, 0, 1.4, 1.5, 1.4, 3.6, 8); K.use(m.gold); K.cyl(s * 2.2, 0, 13.2, 1.05, 1.05, 1.5, 8); }); return K.build({ pan: 2.5, ao: false }); };
  M.warMesh = { cutZ: cutZ, box: box, spine: spine };
})(typeof window !== 'undefined' ? window : globalThis);

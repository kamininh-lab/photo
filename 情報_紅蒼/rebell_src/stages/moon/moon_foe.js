// 志布志「紅い月へ」: 帝国の敵の形（道の途中の 14 種 + 弾 + 護衛艦）。黒い漆の板・金のふち・紅い光で、そろえてある
//   向き: 前 = +z。大きさの目安は、星砂号の長さが 12
(function (root) {
  'use strict';
  var M = root.MOON, P = M.PAT, PI = Math.PI, B = M.build = M.build || {}, hull = M.hullSec, oval = M.ovalSec;
  function mats(K) {
    return {
      blk: K.mat({ c: '#34313c', m: 0.88, r: 0.32, p: P.panel }), dk: K.mat({ c: '#1b1a22', m: 0.8, r: 0.48, p: P.fine }), crm: K.mat({ c: '#8c1a2c', m: 0.8, r: 0.3, p: P.panel }), gold: K.mat({ c: '#d8a040', m: 1, r: 0.26 }), gun: K.mat({ c: '#6b6c7a', m: 1, r: 0.3, p: P.fine }), grl: K.mat({ c: '#40404c', m: 0.9, r: 0.42, p: P.grill }),
      red: K.mat({ c: '#ff1f18', e: 0.8, p: P.strip }), eye: K.mat({ c: '#ff4a3a', e: 1, p: P.strip }), hot: K.mat({ c: '#ff7a3c', e: 1, p: P.heat }), win: K.mat({ c: '#ffb070', e: 1, p: P.window }), vio: K.mat({ c: '#b060ff', e: 0.9, p: P.strip }), haz: K.mat({ c: '#c89020', m: 0.4, r: 0.5, p: P.hazard }), sil: K.mat({ c: '#b8bcc8', m: 1, r: 0.24 }), blu: K.mat({ c: '#5ac8ff', e: 0.9, p: P.strip })
    };
  }
  M.impMats = mats;
  // 噴射口: うしろ（-z）を向く
  function noz(K, m, x, y, z, r, len, o) {
    o = o || {}; K.use(o.body || m.dk); K.lathe(x, y, z, [[-len, r * 0.86], [-len * 0.6, r], [0, r * 1.02]], o.seg || 14, { cap0: false, cap1: false }); K.use(m.gold); K.torus(x, y, z - len, r * 0.88, r * 0.1, o.seg || 14, 6);
    K.use(m.grl); K.lathe(x, y, z, [[-len * 0.98, r * 0.8], [-len * 0.4, r * 0.55]], o.seg || 14, { inside: true, cap0: false, cap1: false }); K.use(o.hot || m.hot); K.lathe(x, y, z, [[-len * 0.86, 0.01], [-len * 0.7, r * 0.72]], o.seg || 14, { cap0: false, cap1: false });
  }
  M.nozzle = noz;
  // 三日月の刃（帝国のしるし）。xy の面。外の半径 R、開き a
  function cres(K, R, w, a0, a1, d, n) { var i, out = [], inn = []; n = n || 14; for (i = 0; i <= n; i++) { var t = i / n, a = a0 + (a1 - a0) * t, k = Math.sin(t * PI); out.push([Math.cos(a) * R, Math.sin(a) * R]); inn.push([Math.cos(a) * (R - w * k - 0.02), Math.sin(a) * (R - w * k - 0.02)]); } for (i = 0; i < n; i++) K.loft([[[out[i][0], out[i][1], 0], [inn[i][0], inn[i][1], -d], [inn[i][0], inn[i][1], d]], [[out[i + 1][0], out[i + 1][1], 0], [inn[i + 1][0], inn[i + 1][1], -d], [inn[i + 1][0], inn[i + 1][1], d]]], { cap0: i === 0, cap1: i === n - 1 }); }
  M.crescent = cres;

  // 迎撃ドローン: 一つ目と、三日月の刃 3 枚
  B.drone = function () {
    var K = M.Kit(), m = mats(K);
    K.use(m.blk); K.sph(0, 0, 0, 1.0, 16, { kz: 1.15 }); K.use(m.gold); K.torus(0, 0, 0.72, 0.72, 0.09, 20, 6); K.use(m.eye); K.lathe(0, 0, 0, [[0.86, 0.6], [1.1, 0.4], [1.22, 0.02]], 14, { cap0: false }); K.use(m.dk); K.torus(0, 0, 0, 1.08, 0.16, 20, 6);
    K.spin(3, function () { K.use(m.crm); K.at(0, 0, -0.1, { roll: 0.2 }, function () { cres(K, 2.15, 0.62, 0.25, 1.75, 0.1, 10); }); K.use(m.dk); K.box(0, 1.35, -0.1, 0.28, 0.7, 0.4, { b: 0.05 }); K.use(m.red); K.box(0, 1.36, 0.14, 0.09, 0.5, 0.06, {}); });
    noz(K, m, 0, 0, -0.9, 0.5, 0.6); return K.build({ pan: 0.7 });
  };
  // 戦闘機: 前へのびる三日月の翼
  B.fighter = function () {
    var K = M.Kit(), m = mats(K);
    K.use(m.blk); K.loft([hull(-3.3, 0.5, 0.34, 0.3, 0.3, 0.3, 0), hull(-2.2, 0.86, 0.56, 0.42, 0.5, 0.5, 0), hull(-0.4, 0.84, 0.64, 0.44, 0.42, 0.5, 0), hull(1.6, 0.5, 0.4, 0.34, 0.22, 0.28, -0.05), hull(3.4, 0.22, 0.16, 0.18, 0.09, 0.1, -0.13), hull(4.7, 0.04, 0.04, 0.04, 0.02, 0.02, -0.18)]);
    K.use(m.eye); K.loft([oval(0.1, 0.26, 0.14, 0.58, 8), oval(0.9, 0.24, 0.16, 0.44, 8), oval(2.0, 0.1, 0.08, 0.26, 8)]); K.use(m.gold); K.pipe([[0, 0.76, -0.6], [0, 0.68, 0.2], [0, 0.56, 1.0], [0, 0.32, 2.1], [0, -0.1, 4.0]], 0.045, 5);
    K.mirror(function () {
      K.use(m.blk); K.wing([{ x: 0.6, y: 0.05, z0: -2.6, z1: 0.7, h: 0.32 }, { x: 2.0, y: 0.0, z0: -2.3, z1: 0.35, h: 0.24 }, { x: 3.3, y: -0.28, z0: -1.4, z1: 0.8, h: 0.16 }, { x: 4.3, y: -0.7, z0: 0.0, z1: 1.8, h: 0.1 }, { x: 4.85, y: -1.1, z0: 2.0, z1: 3.1, h: 0.03 }]);
      K.use(m.gold); K.pipe([[0.7, 0.05, 0.75], [2.0, 0, 0.4], [3.3, -0.28, 0.84], [4.3, -0.7, 1.84], [4.86, -1.1, 3.15]], 0.06, 6); K.use(m.red); K.pipe([[1.0, 0.24, -1.2], [2.1, 0.14, -1.0], [3.2, -0.16, -0.4], [4.1, -0.6, 0.6]], 0.045, 5);
      K.use(m.crm); K.plate([[0.2, -1.6], [1.5, -3.1], [1.55, -3.7], [0.15, -3.1]], 'yz', 0.86, 0.94, { b: 0.02 }); K.use(m.gun); K.cyl(1.9, -0.28, 0.9, 0.12, 0.09, 2.4, 8); K.use(m.dk); K.box(1.9, -0.24, -0.3, 0.34, 0.26, 1.5, { b: 0.06 }); noz(K, m, 0.42, 0.06, -2.9, 0.34, 0.8);
    });
    return K.build({ pan: 0.9 });
  };
  // 突撃機: 槍の形
  B.rammer = function () {
    var K = M.Kit(), m = mats(K);
    K.use(m.gun); K.lathe(0, 0, 0, [[0.6, 0.62], [1.4, 0.5], [3.6, 0.2], [5.4, 0.015]], 8, { ph: 0.5 }); K.use(m.hot); K.lathe(0, 0, 0, [[4.1, 0.2], [4.6, 0.17], [5.6, 0.01]], 8, { cap0: false, ph: 0.5 }); K.use(m.gold); K.torus(0, 0, 0.7, 0.68, 0.1, 16, 6); K.torus(0, 0, 1.6, 0.52, 0.06, 16, 6);
    K.use(m.blk); K.lathe(0, 0, 0, [[-3.0, 0.55], [-2.2, 0.85], [-0.4, 0.92], [0.7, 0.66]], 12, {});
    K.spin(4, function () { K.use(m.crm); K.plate([[0.7, 0.6], [1.5, -1.4], [2.4, -3.4], [2.2, -3.6], [0.8, -2.4]], 'yz', -0.07, 0.07, { b: 0.03 }); K.use(m.red); K.box(0.6, 0.64, -0.9, 0.08, 0.08, 1.6, {}); }); noz(K, m, 0, 0, -2.7, 0.72, 0.9); return K.build({ pan: 0.8 });
  };
  // 砲撃機: 厚い装甲と、二つの砲
  B.gunship = function () {
    var K = M.Kit(), m = mats(K);
    K.use(m.blk); K.loft([hull(-3.4, 1.3, 0.9, 0.9, 0.9, 0.9, 0), hull(-2.2, 2.1, 1.4, 1.2, 1.4, 1.3, 0), hull(0.6, 2.2, 1.5, 1.2, 1.3, 1.3, 0), hull(2.2, 1.5, 1.0, 1.0, 0.8, 0.9, -0.05), hull(3.2, 0.7, 0.4, 0.6, 0.3, 0.4, -0.2)]);
    K.use(m.crm); K.box(0, 1.5, -0.8, 1.9, 0.4, 2.6, { b: 0.12, t: [0.7, 0.8] }); K.use(m.gold); K.box(0, 1.72, 0.3, 1.2, 0.1, 0.2, {}); K.use(m.eye); K.box(0, 0.55, 2.62, 1.3, 0.22, 0.5, { t: 0.8, b: 0.05 }); K.use(m.dk); K.greeble([-1.4, 0.4, -3.46], [2.8, 0, 0], [0, 0.9, 0], 16, 0.16, 5, [m.dk, m.gun]);
    K.mirror(function () {
      K.use(m.dk); K.box(2.5, -0.1, -0.3, 0.9, 0.7, 1.6, { b: 0.1 }); K.use(m.blk); K.box(3.5, -0.25, 0.1, 1.5, 1.7, 3.8, { b: 0.24, t: 0.86 }); K.use(m.crm); K.box(3.72, 0.35, 0.3, 1.3, 0.9, 2.6, { b: 0.12, t: 0.85, sh: [0.1, 0] }); K.use(m.gun); K.cyl(3.5, -0.4, 2.9, 0.46, 0.4, 2.2, 14); K.use(m.gold); K.torus(3.5, -0.4, 3.95, 0.42, 0.09, 16, 6); K.use(m.hot); K.lathe(3.5, -0.4, 0, [[3.8, 0.34], [3.9, 0.02]], 12, { cap0: false }); K.use(m.red); K.box(4.22, 0.0, 0.2, 0.06, 0.12, 2.0, {});
      noz(K, m, 1.2, 0.1, -3.0, 0.6, 1.0); K.use(m.dk); K.plate([[0.9, -1.4], [2.2, -3.4], [2.0, -3.9], [0.9, -3.0]], 'yz', 1.5, 1.62, { b: 0.03 }); K.use(m.gun); K.pipe([[1.7, 0.9, 1.2], [2.4, 0.8, 0.9], [2.9, 0.5, 0.6]], 0.1, 6);
    });
    return K.build({ pan: 1.2 });
  };
  // 盾の機兵: 人の形の機械。盾は別（こわれると外れる）
  B.trooper = function () {
    var K = M.Kit(), m = mats(K);
    K.use(m.blk); K.box(0, 0.9, 0, 1.7, 1.5, 1.2, { b: 0.2, t: 0.85 }); K.use(m.crm); K.box(0, 1.15, 0.62, 1.1, 0.8, 0.3, { b: 0.1, t: 0.7 }); K.use(m.dk); K.box(0, -0.1, 0, 1.0, 0.7, 0.8, { b: 0.1 }); K.use(m.gun); K.box(0, 1.95, 0.05, 0.62, 0.66, 0.7, { b: 0.12, t: 0.8 }); K.use(m.eye); K.box(0, 1.98, 0.42, 0.46, 0.1, 0.1, {});
    K.use(m.gold); K.at(0, 2.2, 0.15, { roll: 0 }, function () { cres(K, 0.72, 0.18, 0.35, PI - 0.35, 0.05, 10); }); K.use(m.dk); K.box(0, 1.05, -0.95, 1.5, 1.4, 0.8, { b: 0.14 }); noz(K, m, 0.45, 0.7, -1.1, 0.3, 0.6); noz(K, m, -0.45, 0.7, -1.1, 0.3, 0.6);
    K.mirror(function () { K.use(m.crm); K.box(1.3, 1.5, 0, 0.9, 0.7, 1.1, { b: 0.16, t: 0.85 }); K.use(m.gun); K.pipe([[1.35, 1.2, 0], [1.6, 0.5, 0.2], [1.3, 0.1, 1.0]], 0.22, 8); K.use(m.blk); K.box(1.3, 0.1, 1.1, 0.5, 0.5, 0.8, { b: 0.08 }); K.use(m.blk); K.box(0.45, -1.1, 0.05, 0.55, 1.5, 0.7, { b: 0.1, t: 0.9 }); K.use(m.crm); K.box(0.48, -2.1, 0.1, 0.62, 0.9, 0.95, { b: 0.12 }); K.use(m.gold); K.box(0.45, -1.55, 0.42, 0.4, 0.2, 0.1, {}); });
    return K.build({ pan: 0.8 });
  };
  B.shieldp = function () {
    var K = M.Kit(), m = mats(K), i, n = 8, a = [], b = [];
    for (i = 0; i <= n; i++) { var t = i / n * 2 - 1; a.push([t * 1.75, 0, 0.42 * (1 - t * t)]); }
    K.use(m.crm); K.loft([[-2.6, 0.5], [-1.9, 0.9], [0, 1], [1.8, 0.96], [2.5, 0.62]].map(function (q) { return a.map(function (p) { return [p[0] * q[1], q[0], p[2] + 0.12]; }).concat(a.slice().reverse().map(function (p) { return [p[0] * q[1] * 0.96, q[0], p[2] - 0.06]; })); }));
    K.use(m.gold); K.at(0, 0.2, 0.62, function () { cres(K, 1.05, 0.34, -2.4, 1.0, 0.1, 14); K.torus(0, 0, 0, 0.34, 0.07, 18, 6); }); K.use(m.red); K.sph(0, 0.2, 0.62, 0.24, 10); K.use(m.gold); K.pipe([[-1.62, 1.8, 0.2], [-1.0, 2.48, 0.4], [1.0, 2.48, 0.4], [1.62, 1.8, 0.2]], 0.07, 6); K.pipe([[-1.6, -1.9, 0.2], [-0.8, -2.6, 0.34], [0.8, -2.6, 0.34], [1.6, -1.9, 0.2]], 0.07, 6);
    return K.build({ pan: 0.9 });
  };
  // 忍び機: うすい三角。むらさきの線
  B.stealth = function () {
    var K = M.Kit(), m = mats(K), bk = K.mat({ c: '#1c1830', m: 0.6, r: 0.4, p: P.panel });
    K.use(bk); K.wing([{ x: -4.6, y: 0.1, z0: -2.6, z1: -2.0, h: 0.03 }, { x: -2.4, y: 0, z0: -1.9, z1: 0.6, h: 0.3 }, { x: 0, y: 0.05, z0: -1.1, z1: 3.6, h: 0.75 }, { x: 2.4, y: 0, z0: -1.9, z1: 0.6, h: 0.3 }, { x: 4.6, y: 0.1, z0: -2.6, z1: -2.0, h: 0.03 }]); K.use(m.vio); K.mirror(function () { K.pipe([[0.2, 0.4, 2.0], [1.4, 0.26, 0.8], [2.8, 0.14, -0.7], [4.2, 0.12, -2.0]], 0.04, 5); K.box(0.6, 0.1, -1.15, 0.5, 0.1, 0.12, {}); }); K.use(m.vio); K.loft([oval(0.6, 0.2, 0.08, 0.42, 8), oval(1.2, 0.18, 0.1, 0.36, 8), oval(2.2, 0.04, 0.03, 0.2, 8)]);
    return K.build({ pan: 1.0 });
  };
  // 誘導弾の艇: 背中に発射筒
  B.mboat = function () {
    var K = M.Kit(), m = mats(K), i, j;
    K.use(m.blk); K.loft([hull(-3.6, 1.0, 0.5, 0.8, 0.8, 0.6, 0), hull(-2.6, 1.6, 0.7, 1.1, 1.3, 0.9, 0), hull(1.0, 1.6, 0.7, 1.1, 1.2, 0.8, 0), hull(3.0, 0.8, 0.5, 0.8, 0.5, 0.4, 0.05), hull(4.2, 0.15, 0.2, 0.2, 0.1, 0.1, 0.15)]);
    K.use(m.crm); K.box(0, 1.15, 1.2, 1.3, 0.9, 1.2, { b: 0.14, t: 0.7 }); K.use(m.eye); K.box(0, 1.2, 1.78, 0.8, 0.2, 0.2, {}); K.at(0, 1.55, -1.3, { pitch: -0.42 }, function () { K.use(m.dk); K.box(0, 0, 0, 2.9, 1.3, 2.3, { b: 0.12 }); for (i = 0; i < 4; i++) for (j = 0; j < 2; j++) { K.use(m.gold); K.torus(-1.02 + i * 0.68, -0.3 + j * 0.6, 1.16, 0.25, 0.04, 12, 5); K.use(m.haz); K.lathe(-1.02 + i * 0.68, -0.3 + j * 0.6, 0, [[1.0, 0.22], [1.3, 0.16], [1.55, 0.02]], 10, { cap0: false }); } });
    K.mirror(function () { K.use(m.crm); K.plate([[1.4, 1.0], [3.2, -2.2], [3.2, -3.4], [1.4, -2.4]], 'xz', -0.2, -0.05, { b: 0.04 }); K.use(m.red); K.box(1.62, 0.2, -0.8, 0.06, 0.12, 3.2, {}); noz(K, m, 0.85, 0.0, -3.2, 0.5, 0.9); }); return K.build({ pan: 1.0 });
  };
  // 機雷
  B.mine = function () {
    var K = M.Kit(), m = mats(K), i, d = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]], q = 0.577; [1, -1].forEach(function (a) { [1, -1].forEach(function (b) { [1, -1].forEach(function (c) { d.push([a * q, b * q, c * q]); }); }); });
    K.use(m.dk); K.sph(0, 0, 0, 1.0, 14); K.use(m.crm); K.torus(0, 0, 0, 1.02, 0.12, 20, 6); K.at(0, 0, 0, { yaw: PI / 2 }, function () { K.torus(0, 0, 0, 1.02, 0.12, 20, 6); });
    d.forEach(function (v) { var b = M.look(v, Math.abs(v[1]) > 0.9 ? [0, 0, 1] : [0, 1, 0]), yaw = Math.atan2(v[0], v[2]), pitch = -Math.asin(v[1]); K.at(v[0], v[1], v[2], { yaw: yaw, pitch: pitch }, function () { K.use(m.gold); K.cyl(0, 0, 0.05, 0.26, 0.2, 0.2, 8); K.use(m.gun); K.lathe(0, 0, 0, [[0.1, 0.14], [0.6, 0.1], [1.0, 0.01]], 8, {}); }); }); K.use(m.eye); d.slice(6).forEach(function (v) { var w = [v[0] * 1.0 + 0.0, v[1] * 0.45, v[2] * 1.0], l = Math.sqrt(w[0] * w[0] + w[1] * w[1] + w[2] * w[2]); K.sph(w[0] / l * 0.98, w[1] / l * 0.98, w[2] / l * 0.98, 0.15, 8); });
    return K.build({ pan: 0.7 });
  };
  // 吸光機: くらげのような機械。うばった光をかかえる
  B.stealer = function () {
    var K = M.Kit(), m = mats(K), gl = K.mat({ c: '#5a3aa8', m: 0, r: 0.08, p: P.glass });
    K.use(gl); K.lathe(0, 0, 0, [[0.2, 1.5], [0.7, 1.42], [1.2, 1.1], [1.6, 0.6], [1.78, 0.02]], 18, { ax: 'y', cap0: false }); K.use(m.gold); K.at(0, 0.2, 0, { pitch: PI / 2 }, function () { K.torus(0, 0, 0, 1.52, 0.12, 24, 6); }); K.use(m.dk); K.lathe(0, 0, 0, [[-0.6, 0.6], [-0.1, 1.1], [0.2, 1.45]], 16, { ax: 'y' }); K.use(m.vio); K.at(0, 0.05, 0, { pitch: PI / 2 }, function () { K.torus(0, 0, 0, 1.36, 0.06, 24, 5); });
    for (var i = 0; i < 6; i++) { var a = i / 6 * PI * 2 + 0.3, c = Math.cos(a), s = Math.sin(a); K.use(m.gun); K.pipe([[c * 0.9, -0.3, s * 0.9], [c * 1.6, -0.9, s * 1.6], [c * 1.5, -1.9, s * 1.5], [c * 0.8, -2.7, s * 0.8]], 0.11, 6); K.use(m.vio); K.sph(c * 0.76, -2.76, s * 0.76, 0.14, 6); } return K.build({ pan: 0.8 });
  };
  // 警備艦（海の上）: 水の線が y = 0
  B.patrol = function () {
    var K = M.Kit(), m = mats(K), hl = K.mat({ c: '#4a4654', m: 0.8, r: 0.42, p: P.panel });
    K.use(hl); K.loft([hull(-21, 3.6, 3.0, 2.4, 3.4, 2.4, 0.4), hull(-14, 4.6, 3.0, 2.6, 4.2, 3.2, 0.2), hull(4, 4.6, 3.2, 2.6, 4.2, 3.0, 0.2), hull(15, 2.9, 4.2, 2.4, 2.6, 1.2, 0.4), hull(22, 0.6, 5.4, 1.4, 0.5, 0.2, 0.8), hull(24, 0.1, 5.8, 0.6, 0.1, 0.05, 1.2)]);
    K.use(m.crm); K.box(0, 0.35, -2, 9.5, 0.5, 34, { t: [0.55, 1] }); K.use(m.gold); K.mirror(function () { K.pipe([[3.7, 3.5, -21], [4.4, 3.3, -14], [4.4, 3.5, 4], [2.8, 4.7, 15], [0.55, 6.3, 22]], 0.14, 5); });
    K.use(m.blk); K.box(0, 5.2, -4, 6.4, 4.2, 12, { b: 0.5, t: [0.86, 0.86] }); K.use(m.win); K.box(0, 5.8, -4, 6.5, 1.0, 11, { t: [0.88, 1] }); K.use(m.blk); K.box(0, 8.6, -2.6, 5.0, 2.8, 6.5, { b: 0.4, t: 0.8 }); K.use(m.win); K.box(0, 9.0, 0.1, 4.3, 0.8, 1.6, { t: 0.9 }); K.use(m.dk); K.box(0, 10.6, -3, 3.0, 1.4, 3.6, { b: 0.2 }); K.use(m.gun); K.cyl(0, 13.4, -3.2, 0.28, 0.12, 5, 8, { ax: 'y' }); K.box(0, 13, -3.2, 4.2, 0.18, 0.4, {}); K.box(0, 14.4, -3.2, 2.6, 0.14, 0.3, {}); K.use(m.red); K.sph(0, 16.1, -3.2, 0.3, 8); K.use(m.crm); K.box(0, 7.6, -10, 2.6, 4.6, 3.4, { b: 0.4, t: 0.85 }); K.use(m.dk); K.box(0, 10, -10, 2.2, 0.5, 2.8, {});
    K.use(m.dk); K.greeble([-3.5, 3.35, -20], [7, 0, 0], [0, 0, 7], 26, 0.9, 4, [m.dk, m.gun, m.blk]); K.greeble([-3, 3.3, 4], [6, 0, 0], [0, 0, 6], 16, 0.7, 9, [m.dk, m.gun]);
    return K.build({ pan: 3.2 });
  };
  // 砲塔（台と頭）
  B.turB = function () { var K = M.Kit(), m = mats(K); K.use(m.blk); K.lathe(0, 0, 0, [[-1.2, 2.5], [0.1, 2.4], [0.5, 1.9], [0.9, 1.7]], 12, { ax: 'y', ph: 0.5 }); K.use(m.gold); K.at(0, 0.5, 0, { pitch: PI / 2 }, function () { K.torus(0, 0, 0, 1.95, 0.1, 20, 5); }); K.use(m.red); K.spin(4, function () { K.box(0, 0.0, 2.36, 0.7, 0.16, 0.1, {}); }, 'y'); K.use(m.dk); K.greeble([-1.6, 0.5, -1.6], [3.2, 0, 0], [0, 0, 3.2], 8, 0.3, 6, [m.dk, m.gun]); return K.build({ pan: 1.4 }); };
  B.turH = function () {
    var K = M.Kit(), m = mats(K); K.use(m.crm); K.loft([hull(-1.7, 1.0, 0.8, 0.5, 0.8, 0.9, 0.6), hull(-0.8, 1.5, 1.1, 0.6, 1.1, 1.3, 0.6), hull(0.8, 1.3, 0.9, 0.6, 0.8, 1.1, 0.6), hull(1.6, 0.8, 0.4, 0.5, 0.5, 0.7, 0.55)]); K.use(m.gold); K.box(0, 1.68, -0.2, 0.5, 0.12, 1.4, {}); K.use(m.eye); K.box(0, 0.98, 1.32, 0.9, 0.2, 0.3, {});
    K.mirror(function () { K.use(m.gun); K.cyl(0.55, 0.55, 2.7, 0.24, 0.18, 2.8, 10); K.use(m.gold); K.torus(0.55, 0.55, 4.05, 0.2, 0.06, 12, 5); K.use(m.hot); K.lathe(0.55, 0.55, 0, [[3.98, 0.16], [4.06, 0.01]], 10, { cap0: false }); K.use(m.dk); K.box(1.5, 0.7, -0.3, 0.4, 0.8, 1.4, { b: 0.08 }); }); return K.build({ pan: 1.0 });
  };
  // 歩く砲台: 体と、足（1 本ぶん。つけ根が原点）
  B.walker = function () {
    var K = M.Kit(), m = mats(K); K.use(m.blk); K.loft([hull(-3.2, 1.6, 1.0, 0.8, 1.1, 1.1, 0), hull(-1.8, 2.6, 1.6, 1.1, 1.7, 1.8, 0), hull(1.4, 2.5, 1.5, 1.1, 1.5, 1.7, 0), hull(3.2, 1.4, 0.7, 0.8, 0.8, 1.0, -0.1)]); K.use(m.crm); K.box(0, 1.7, -0.4, 2.6, 0.7, 3.4, { b: 0.2, t: 0.8 }); K.use(m.eye); K.box(0, 0.4, 2.8, 1.8, 0.3, 0.5, { t: 0.8 }); K.use(m.gold); K.at(0, 2.3, 0.8, function () { cres(K, 1.6, 0.4, 0.4, PI - 0.4, 0.1, 12); });
    K.use(m.gun); K.cyl(0, 2.35, 2.2, 0.42, 0.34, 4.2, 12); K.use(m.dk); K.box(0, 2.3, -0.2, 1.4, 1.0, 2.0, { b: 0.14 }); K.use(m.hot); K.lathe(0, 2.35, 0, [[4.2, 0.28], [4.34, 0.02]], 12, { cap0: false }); K.use(m.gold); K.torus(0, 2.35, 4.25, 0.36, 0.08, 14, 6); K.use(m.dk); K.greeble([-1.4, -1.1, -2.6], [0, 0, 5], [2.8, 0, 0], 12, 0.3, 8, [m.dk, m.gun]); return K.build({ pan: 1.3 });
  };
  B.leg = function () { var K = M.Kit(), m = mats(K); K.use(m.gun); K.sph(0, 0, 0, 0.8, 10); K.use(m.crm); K.at(0, 0, 0, { yaw: PI / 2, pitch: -0.5 }, function () { K.box(0, 0, 2.0, 0.9, 1.0, 3.8, { b: 0.16, t: 0.75 }); }); K.use(m.gun); K.sph(3.5, 1.9, 0, 0.62, 10); K.use(m.blk); K.at(3.5, 1.9, 0, { yaw: PI / 2, pitch: 1.28 }, function () { K.box(0, 0, 3.4, 0.8, 0.9, 6.6, { b: 0.16, t: 0.45 }); K.use(m.red); K.box(0, 0.44, 2.4, 0.14, 0.08, 2.4, {}); }); K.use(m.dk); K.lathe(5.45, -4.7, 0, [[-0.5, 1.2], [0.0, 0.8], [0.7, 0.4]], 8, { ax: 'y' }); return K.build({ pan: 1.1 }); };
  // 採掘機: 岩をつかんで投げる
  B.miner = function () {
    var K = M.Kit(), m = mats(K); K.use(m.haz); K.box(0, 0.4, 0, 3.6, 2.2, 3.6, { b: 0.4, t: 0.85 }); K.use(m.blk); K.box(0, 1.8, -0.2, 2.4, 1.0, 2.4, { b: 0.24, t: 0.8 }); K.use(m.eye); K.box(0, 1.8, 0.95, 1.4, 0.3, 0.2, {}); K.use(m.dk); K.box(0, -1.0, 0, 2.6, 0.8, 2.6, { b: 0.2 }); noz(K, m, 0.9, 0.3, -1.6, 0.5, 0.9); noz(K, m, -0.9, 0.3, -1.6, 0.5, 0.9);
    K.mirror(function () { K.use(m.gun); K.pipe([[1.7, 0.5, 0.2], [3.3, 1.0, 0.4], [3.7, 0.0, 2.2]], 0.3, 8); K.use(m.crm); K.sph(3.3, 1.0, 0.4, 0.5, 10); K.at(3.7, 0, 2.3, {}, function () { for (var i = 0; i < 3; i++) K.at(0, 0, 0, { roll: i / 3 * PI * 2 }, function () { K.use(m.gun); K.pipe([[0, 0.3, 0], [0, 0.95, 0.8], [0, 0.4, 1.9]], 0.16, 6); }); }); }); return K.build({ pan: 1.1 });
  };
  // 敵の誘導弾
  B.missile = function () { var K = M.Kit(), m = mats(K); K.use(m.gun); K.lathe(0, 0, 0, [[-1.1, 0.24], [0.6, 0.26], [1.1, 0.18], [1.45, 0.01]], 10, {}); K.use(m.haz); K.lathe(0, 0, 0, [[0.1, 0.275], [0.4, 0.275]], 10, {}); K.use(m.crm); K.spin(4, function () { K.plate([[0.2, -0.4], [0.75, -1.1], [0.7, -1.3], [0.2, -1.1]], 'yz', -0.03, 0.03, {}); }); K.use(m.hot); K.lathe(0, 0, 0, [[-1.22, 0.01], [-1.1, 0.2]], 10, { cap0: false, cap1: false }); return K.build({ pan: 0.4 }); };

  // 護衛艦（宇宙）: 長さ約 120
  B.escort = function () {
    var K = M.Kit(), m = mats(K), hl = K.mat({ c: '#46424f', m: 0.82, r: 0.38, p: P.panel }), i;
    K.use(hl); K.loft([hull(-52, 5, 5, 4, 3.5, 3, 0), hull(-46, 8, 7, 6, 5, 5, 0), hull(-20, 9, 8, 7, 5, 5.5, 0), hull(8, 8, 6.5, 6, 4, 4.5, 0), hull(34, 5.5, 4, 4, 2.6, 3, -0.4), hull(58, 1.4, 1, 1.2, 0.6, 0.7, -1)]); K.use(m.dk); K.loft([hull(-40, 5, 3, 3, 3, 4, -8), hull(-30, 6.5, 3.4, 4, 4, 4, -8), hull(6, 5.5, 3, 3.4, 3.4, 3.4, -7.5), hull(24, 1.5, 1.4, 1, 0.8, 0.8, -6)]);
    K.use(m.crm); K.box(0, 7.6, -14, 5.2, 1.6, 44, { b: 0.4, t: [0.5, 0.8] }); K.use(m.gold); K.mirror(function () { K.pipe([[8.1, 0.5, -46], [9.1, 0.5, -20], [8.1, 0.5, 8], [5.6, 0, 34], [1.4, -0.9, 58]], 0.3, 6); K.use(m.red); K.pipe([[8.2, -1.8, -40], [8.9, -1.8, -20], [8.0, -1.7, 6]], 0.22, 5); K.use(m.gold); });
    K.use(m.blk); K.box(0, 11.5, -28, 5.4, 7, 9, { b: 0.7, t: [0.7, 0.75], sh: [0, -1] }); K.use(m.win); K.box(0, 13.2, -27, 5.0, 1.0, 8.2, { t: [0.72, 1], sh: [0, -0.6] }); K.use(m.dk); K.box(0, 16, -29, 3, 2.4, 4, { b: 0.3 }); K.use(m.gun); K.cyl(0, 20, -29, 0.3, 0.1, 7, 6, { ax: 'y' }); K.box(0, 18.6, -29, 7, 0.24, 0.5, {}); K.use(m.gold); K.at(0, 20.5, -29, function () { cres(K, 3, 0.8, 0.3, PI - 0.3, 0.2, 14); });
    K.mirror(function () { K.use(hl); K.wing([{ x: 8, y: 0, z0: -46, z1: -18, h: 2.2 }, { x: 15, y: -1.5, z0: -48, z1: -30, h: 1.4 }, { x: 22, y: -4, z0: -50, z1: -42, h: 0.5 }]); K.use(m.red); K.pipe([[9, 1.3, -24], [15, -0.6, -34], [21, -3.6, -44]], 0.18, 5); K.use(m.dk); K.greeble([4.6, 6.4, -44], [3, -4.4, 0], [0, 0, 60], 46, 1.1, 12, [m.dk, m.gun, m.blk]); K.greeble([5.2, -6.2, 8], [2.6, 4.4, 0], [0, 0, -52], 36, 0.9, 15, [m.dk, m.gun]); noz(K, m, 5.4, 1.4, -50, 3.0, 6, { seg: 18 }); noz(K, m, 3.6, -7.4, -39, 2.2, 5, { seg: 16 }); });
    K.use(m.win); K.box(0, -2.6, -14, 17.4, 0.7, 42, { t: [0.7, 1] }); return K.build({ pan: 5 });
  };
})(typeof window !== 'undefined' ? window : globalThis);

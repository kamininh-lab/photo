// 第6章 第2話「空」：町で動いている物（車・市電・船）と、見張り凧・空をまわるトンビ・糸車・かけら
//   Z.f(M) = 形、Z.each(t, 目, 描く) = いまの場所。大通りの布と人は so_town.js。凧とトンビは、行列（r.m）をそのまま渡す。凧 0 = 二人の乗る凧、1〜3 = なぎの場面の凧
(function (G) {
  'use strict';
  var UP = G.UP, S = UP.SO, PI = Math.PI, TAU = PI * 2, sm = UP.sm, cl = UP.cl;
  // ---------- 空をまわるトンビ。k: 0 = 街の熱の輪、1 = 城山の崖。同じ輪では、みんな同じ向きにまわる ----------
  S.BIRD = [{ h: 118, r: 27, p: 0.2, k: 0 }, { h: 146, r: 33, p: 2.4, k: 0 }, { h: 178, r: 24, p: 4.1, k: 0 }, { h: 214, r: 31, p: 5.5, k: 0 }, { h: 122, r: 34, p: 1.1, k: 1 }, { h: 143, r: 40, p: 3.7, k: 1 }];
  S.LEAD = { k: 9 };      // かけらを運ぶトンビ（場所は so_flow.js が決める）
  S.birdAt = function (b, t, o) {
    o = o || {}; var w = 9.2 / b.r, a = b.p + t * w, y = b.h + 7 * Math.sin(t * 0.13 + b.p * 3), c, q; if (b.k === 0) { c = S.lean(y); o.x = c[0] + Math.sin(a) * b.r; o.z = c[1] + Math.cos(a) * b.r; o.yaw = a + PI / 2; } else { q = S.W(S.foot(0) - 26 + Math.sin(a) * b.r * 0.42, Math.cos(a * 0.5) * 95 - 10); var e = S.W(S.foot(0) - 26 + Math.sin(a + 0.02) * b.r * 0.42, Math.cos((a + 0.02) * 0.5) * 95 - 10); o.x = q[0]; o.z = q[1]; o.yaw = Math.atan2(e[0] - q[0], e[1] - q[1]); }
    o.y = y; o.lean = b.k === 0 ? -0.42 : -0.16; o.pit = -0.03; return o; };

  UP.newLife = function (low) {
    var TW = S.town(low), Z = { R: {}, kite: null, tobi: [], t: 0, town: TW }, KT = UP.LANDKIT, T = UP.MAP.town, R = UP.rng(808), LN = [], C = UP.COL, i;
    // ---------- 車の通る線：u・v で 2 点。日本なので左がわ通行 ----------
    var KIND = ['c0', 'c1', 'c2', 'c3', 'c4', 'c5', 'c0', 'c4', 'c2', 'kei', 'kei', 'van', 'trk', 'bus'], g = low ? 95 : 52;
    function lane(a, b, v, gap, kinds) { var p = S.W(a[0], a[1]), q = S.W(b[0], b[1]), L = Math.hypot(q[0] - p[0], q[1] - p[1]), m = Math.max(1, Math.round(L / gap)), Q = [], K = kinds || KIND; for (var i = 0; i < m; i++) Q.push({ s: (i + 0.10 + 0.62 * R()) * L / m, k: K[Math.floor(R() * K.length)] }); LN.push({ p: p, d: [(q[0] - p[0]) / L, (q[1] - p[1]) / L], L: L, v: v, Q: Q, w: Math.atan2(q[0] - p[0], q[1] - p[1]) }); }
    function sea(u) { var v = 0, p; while (v < 1400) { p = S.W(u, v); if (S.sea(p[0] + 40, p[1])) break; v += 20; } return v - 20; } // その通りの、海がわのはし
    T.X.forEach(function (x) { if (x[2] < 9 || x[0] < -760 || x[1] > 180) return; var c = x[1] + x[2] / 2, a = -430, b = Math.min(520, sea(c)); (x[2] > 20 ? [[5.7, 1], [10.6, 1], [-5.7, -1], [-10.6, -1]] : [[2.4, 1], [-2.4, -1]]).forEach(function (q, j) { lane([c + q[0], q[1] > 0 ? a : b], [c + q[0], q[1] > 0 ? b : a], 9.4 + (j % 2 ? 0 : 1.5), g * 1.4); }); if (x[2] > 20) [[1.7, 1], [-1.7, -1]].forEach(function (q) { lane([c + q[0], q[1] > 0 ? a : b], [c + q[0], q[1] > 0 ? b : a], 7.2, 330, q[1] > 0 ? ['tram0'] : ['tram1']); }); });
    [[4.3, -1], [8.6, -1], [-4.3, 1], [-8.6, 1]].forEach(function (q, j) { lane([q[1] > 0 ? -900 : 226, q[0]], [q[1] > 0 ? 226 : -900, q[0]], 10.4 + (j % 2 ? 0 : 1.6), g * 1.3); });
    T.Z.forEach(function (z) { if (z[2] < 9 || Math.abs(z[1]) > 330) return; var c = z[3] > 0 ? z[1] + z[2] / 2 : z[0] - z[2] / 2; if (Math.abs(c) > 260) return; [[2.4, -1], [-2.4, 1]].forEach(function (q) { lane([q[1] > 0 ? -760 : 200, c + q[0]], [q[1] > 0 ? 200 : -760, c + q[0]], 9.0, g * 1.5); }); });
    // ---------- 湾の船：だ円をまわる（はしで消えない） ----------
    var SH = [
      { k: 's0', x: 1760, z: -70, a: 880, b: 96, v: 7.4, p: 2.3, L: 72, W: 15 }, { k: 's1', x: 1560, z: 760, a: 420, b: 600, v: -5.6, p: 0.7, L: 64, W: 12 }, { k: 's2', x: 1030, z: 210, a: 120, b: 200, v: 4.6, p: 4.2, L: 24, W: 7 },
      { k: 's3', x: 1060, z: -400, a: 110, b: 190, v: -5.0, p: 1.2, L: 24, W: 7 }, { k: 's2', x: 1330, z: 420, a: 200, b: 280, v: -6.4, p: 5.4, L: 24, W: 7 }, { k: 's4', x: 2500, z: -900, a: 560, b: 900, v: 7.0, p: 0.2, L: 120, W: 20 }]; Z.SH = SH;
    SH.forEach(function (s) { s.w1 = s.v / Math.sqrt((s.a * s.a + s.b * s.b) / 2); });
    Z.at = at; function at(s, t) { var g = s.p + t * s.w1, dx = -Math.sin(g) * s.a * s.w1, dz = Math.cos(g) * s.b * s.w1; s.X = s.x + Math.cos(g) * s.a; s.Z = s.z + Math.sin(g) * s.b; s.Y = Math.atan2(dx, dz); s.H = 0.16 * Math.sin(t * 0.55 + s.p * 3) * (s.L > 40 ? 0.6 : 1); }
    // ---------- 形 ----------
    function lamp(M, w, h, z0, z1) { [-1, 1].forEach(function (s) { M.quad([s * w + 0.17, h - 0.08, z1], [s * w - 0.17, h - 0.08, z1], [s * w - 0.17, h + 0.09, z1], [s * w + 0.17, h + 0.09, z1], 'white', { c: [1, 0.97, 0.84], e: 0.95 }); M.quad([s * w - 0.17, h - 0.06, z0], [s * w + 0.17, h - 0.06, z0], [s * w + 0.17, h + 0.10, z0], [s * w - 0.17, h + 0.10, z0], 'white', { c: [1, 0.16, 0.12], e: 0.85 }); }); }
    function dark(M, w, l) { M.quad([-w, 0.04, l], [w, 0.04, l], [w, 0.04, -l], [-w, 0.04, -l], 'white', { c: [0.24, 0.26, 0.32], n: [0, 1, 0] }); }
    Z.f = function (M) {
      function add(k, f) { var s = M.count(); M.at(0, 0, 0, 0); f(); Z.R[k] = [s, M.count() - s]; }
      [[0.96, 0.97, 0.98], [0.22, 0.25, 0.31], [0.80, 0.22, 0.22], [0.24, 0.40, 0.72], [0.74, 0.78, 0.83], [0.92, 0.78, 0.30]].forEach(function (c, i) { add('c' + i, function () { dark(M, 1.05, 2.25); KT.car(M, 0, 0, 0, c); }); });
      add('kei', function () { dark(M, 0.95, 1.85); M.box(-0.72, 0.30, -1.70, 0.72, 1.05, 1.70, { s: 'white', c: [0.97, 0.98, 1.0], bev: 0.07, no: 'b' }); M.box(-0.68, 1.03, 0.25, 0.68, 1.72, 1.45, { s: 'cabin', c: [0.36, 0.46, 0.60], t: 'white', ct: [0.97, 0.98, 1.0], bev: 0.10, no: 'b' }); });
      add('van', function () { dark(M, 1.08, 2.45); M.box(-0.88, 0.30, -2.25, 0.88, 1.10, 2.25, { s: 'white', c: [0.94, 0.95, 0.97], bev: 0.10, no: 'b' }); M.box(-0.82, 1.08, -2.18, 0.82, 1.96, 1.55, { s: 'cabin', c: [0.40, 0.48, 0.60], t: 'white', ct: [0.96, 0.97, 0.98], bev: 0.10, no: 'b' }); });
      add('trk', function () { dark(M, 1.35, 4.5); KT.truck(M, 0, 0, 0, [0.30, 0.52, 0.80]); });
      add('bus', function () { dark(M, 1.45, 5.3); M.box(-1.2, 0.36, -5.0, 1.2, 1.55, 5.0, { s: 'white', c: [0.96, 0.95, 0.88], bev: 0.10, no: 'b' }); M.box(-1.21, 0.80, -4.95, 1.21, 1.06, 4.95, { s: 'white', c: [0.16, 0.56, 0.44], no: 'tb' }); M.box(-1.16, 1.53, -4.94, 1.16, 2.52, 4.94, { s: 'cabin', c: [0.44, 0.52, 0.62], t: 'white', no: 'tb' }); M.box(-1.2, 2.50, -5.0, 1.2, 2.94, 5.0, { s: 'white', c: [0.96, 0.95, 0.88], bev: 0.10 }); M.box(-0.7, 2.94, -2.0, 0.7, 3.12, 1.2, { s: 'white', c: [0.84, 0.86, 0.88] }); });
      [[1.0, 0.93, 0.72], [0.80, 1.0, 0.86]].forEach(function (c, i) { add('tram' + i, function () { dark(M, 1.5, 6.6); [-1, 1].forEach(function (s) { var a = [s * 1.18, 0.35, s * 6.0], b = [s * 1.18, 0.35, -s * 6.0]; M.quad(a, b, [b[0], 3.2, b[2]], [a[0], 3.2, a[2]], 'trams', { fit: 1, c: c }); M.quad([-s * 1.18, 0.35, s * 6.0], [s * 1.18, 0.35, s * 6.0], [s * 1.18, 3.2, s * 6.0], [-s * 1.18, 3.2, s * 6.0], 'tramf', { fit: 1, c: c }); }); M.box(-1.22, 3.16, -6.05, 1.22, 3.44, 6.05, { s: 'troof', c: [0.9, 0.92, 0.92], bev: 0.10, no: 'b' }); M.box(-0.6, 3.44, -2.2, 0.6, 3.78, 1.4, { s: 'white', c: [0.72, 0.75, 0.78], no: 'b' }); }); });
      add('s0', function () { KT.ship(M, 0, 0, 0, 72, 15, 6.6, [0.96, 0.96, 0.92], 3, 1); }); add('s1', function () { KT.ship(M, 0, 0, 0, 64, 12, 5.4, [0.20, 0.44, 0.44], 2, 1); }); add('s2', function () { KT.ship(M, 0, 0, 0, 24, 6.4, 2.8, [0.24, 0.42, 0.80], 1); }); add('s3', function () { KT.ship(M, 0, 0, 0, 24, 6.4, 2.8, [0.86, 0.34, 0.24], 1); }); add('s4', function () { KT.ship(M, 0, 0, 0, 120, 20, 9, [0.28, 0.30, 0.38], 3, 1); });
      ['body', 'wl', 'wr', 'tail', 'eyes', 'tobi', 'stand', 'reel', 'kake', 'hcloth'].forEach(function (k) { add(k, function () { S.KITE[k](M); }); });
      TW.bind(Z.R); TW.f(add, M);
      function part(k) { var r = [Z.R[k][0], Z.R[k][1]]; r.id = k; r.m = new Float32Array(16); return r; } Z.kites = [0, 1, 2, 3].map(function () { var L = ['body', 'wl', 'wr', 'tail', 'eyes'].map(part); L.q = null; return L; }); Z.kite = Z.kites[0]; Z.tobi = S.BIRD.concat([S.LEAD]).map(function (b) { var r = part('tobi'); r.b = b; r.o = { x: 0, y: -99, z: 0, yaw: 0, pit: 0, lean: 0 }; return r; }); Z.lead = Z.tobi[Z.tobi.length - 1].o; Z.one = { stand: part('stand'), reel: part('reel'), kake: part('kake') }; Z.one.kake.gw = [0.35, 0.28, 0.10]; Z.flags = S.FLAGS.map(function (f) { var r = part('hcloth'); r.f = f; r.wv = 1; return r; });
    };
    // 凧の部品を、いまの形に合わせる。q = { x, y, z, yaw, pit, lean, fl つばさの上げ下げ（左, 右）, ta 尾の左右, tp 尾の上下 }
    var A = new Float32Array(16), B = new Float32Array(16); Z.setKite = function (q, i) {
      if (!Z.kites) return; var K = Z.kites[i || 0]; K.q = q; if (!i) Z.kq = q; if (!q) return; S.mat(A, q.x, q.y, q.z, q.yaw, q.pit, q.lean, q.k); K.forEach(function (r) { var H = S.HINGE; if (r.id === 'body' || r.id === 'eyes') { r.m.set(A); if (r.id === 'eyes') r.gw = q.eye > 0.02 ? [1.6 * q.eye, 0.25 * q.eye, 0.15 * q.eye] : [-0.55, 0.12, 0.10]; } else if (r.id === 'tail') { S.mat(B, H.t[0], H.t[1], H.t[2], q.ta || 0, q.tp || 0, 0); S.mul(A, B, r.m); } else { var l = r.id === 'wl', h = l ? H.l : H.r; S.mat(B, h[0], h[1], h[2], 0, 0, l ? q.fl[0] : -q.fl[1]); S.mul(A, B, r.m); } }); };
    // 糸車・かけらを置く。q = null なら出さない
    Z.setOne = function (id, q) { if (!Z.one) return; var r = Z.one[id]; r.q = q; if (q) { S.mat(r.m, q.x, q.y, q.z, q.yaw || 0, q.pit || 0, q.lean || 0, q.k || 1); if (q.roll) { S.mat(B, 0, 0, 0, 0, q.roll, 0); S.mul(r.m, B, A); r.m.set(A); } } };
    // 描く(はじめと点の数, x, y, z, 向き, 半径)
    Z.each = function (t, eye, put) {
      var i, j, q, s, x, z, r; for (i = 0; i < LN.length; i++) { q = LN[i]; for (j = 0; j < q.Q.length; j++) { s = (q.Q[j].s + q.v * t) % q.L; x = q.p[0] + q.d[0] * s; z = q.p[1] + q.d[1] * s; if (Math.abs(x - eye[0]) > 620 || Math.abs(z - eye[2]) > 620 || Math.hypot(x - eye[0], eye[1], z - eye[2]) > (Z.far || 560)) continue; put(Z.R[q.Q[j].k], x, 0, z, q.w, 7); } }
      for (i = 0; i < SH.length; i++) { s = SH[i]; at(s, t); put(Z.R[s.k], s.X, s.H, s.Z, s.Y, s.L * 0.62); }
      if (Z.kites) for (j = 0; j < Z.kites.length; j++) { q = Z.kites[j].q; if (q) for (i = 0; i < Z.kites[j].length; i++) put(Z.kites[j][i], q.x, q.y, q.z, 0, 6 * (q.k || 1)); } if (Z.one) for (i in Z.one) if (Z.one[i].q) put(Z.one[i], Z.one[i].q.x, Z.one[i].q.y, Z.one[i].q.z, 0, 4);
      // 帝国の旗：風が弱いと垂れる（Z.wind = 0 … 1）
      if (Z.flags) for (i = 0; i < Z.flags.length; i++) { r = Z.flags[i]; q = r.f; if (Math.hypot(q.x - eye[0], q.y - eye[1], q.z - eye[2]) > 420) continue; s = Z.wind === undefined ? 1 : Z.wind; r.wv = Math.max(0.012, s * (0.86 + 0.14 * Math.sin(t * 0.7 + q.p))); S.mat(r.m, q.x, q.y - 0.56 * q.k, q.z, q.w - PI / 2 + 0.10 * s * Math.sin(t * 0.9 + q.p), 0, 0, q.k); put(r, q.x, q.y + 4, q.z, 0, 4); }
      TW.each(t, eye, put, Z);
      for (i = 0; i < Z.tobi.length; i++) { r = Z.tobi[i]; var o = r.o, d = Math.hypot(o.x - eye[0], o.y - eye[1], o.z - eye[2]), k = (o.k || 1.5) * (1 + 1.6 * sm(20, 260, d)); if (o.y < 0) continue; S.mat(r.m, o.x, o.y, o.z, o.yaw, o.pit, o.lean, k); put(r, o.x, o.y, o.z, 0, 4); }
    };
    Z.fx = function () { };
    return Z;
  };
})(typeof window !== 'undefined' ? window : globalThis);

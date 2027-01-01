// 第6章 第2話「空」：この話の、動く物。見張り凧・空をまわるトンビ・糸車・かけら・帝国の旗（街の車・市電・船・人は so_nori.js、大通りの布は so_town.js）
//   Z.f(M) = 形、Z.each(t, 目, 描く) = いまの場所。凧とトンビは、行列（r.m）をそのまま渡す。凧 0 = 二人の乗る凧、1〜3 = なぎの場面の凧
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
    var TW = S.town(low), Z = { R: {}, kite: null, tobi: [], t: 0, town: TW };
    Z.f = function (M) {
      function add(k, f) { var s = M.count(); M.at(0, 0, 0, 0); f(); Z.R[k] = [s, M.count() - s]; }
      ['body', 'wl', 'wr', 'tail', 'eyes', 'tobi', 'stand', 'reel', 'kake', 'hcloth'].forEach(function (k) { add(k, function () { S.KITE[k](M); }); });
      TW.bind(Z.R); TW.f(add, M);
      // r.kt = 0：凧の影を受けない（凧の影が、凧そのものに落ちないように）
      function part(k, kt) { var r = [Z.R[k][0], Z.R[k][1]]; r.id = k; r.m = new Float32Array(16); if (kt) r.kt = 0; return r; } Z.kites = [0, 1, 2, 3].map(function () { var L = ['body', 'wl', 'wr', 'tail', 'eyes'].map(function (k) { return part(k, 1); }); L.q = null; return L; }); Z.kite = Z.kites[0]; Z.tobi = S.BIRD.concat([S.LEAD]).map(function (b) { var r = part('tobi', 1); r.b = b; r.o = { x: 0, y: -99, z: 0, yaw: 0, pit: 0, lean: 0 }; return r; }); Z.lead = Z.tobi[Z.tobi.length - 1].o; Z.one = { stand: part('stand'), reel: part('reel'), kake: part('kake', 1) }; Z.one.kake.gw = [0.35, 0.28, 0.10]; Z.flags = S.FLAGS.map(function (f) { var r = part('hcloth'); r.f = f; r.wv = 1; return r; });
    };
    // 凧の部品を、いまの形に合わせる。q = { x, y, z, yaw, pit, lean, fl つばさの上げ下げ（左, 右）, ta 尾の左右, tp 尾の上下 }
    var A = new Float32Array(16), B = new Float32Array(16); Z.setKite = function (q, i) {
      if (!Z.kites) return; var K = Z.kites[i || 0]; K.q = q; if (!i) Z.kq = q; if (!q) return; S.mat(A, q.x, q.y, q.z, q.yaw, q.pit, q.lean, q.k); K.forEach(function (r) { var H = S.HINGE; if (r.id === 'body' || r.id === 'eyes') { r.m.set(A); if (r.id === 'eyes') r.gw = q.eye > 0.02 ? [1.6 * q.eye, 0.25 * q.eye, 0.15 * q.eye] : [-0.55, 0.12, 0.10]; } else if (r.id === 'tail') { S.mat(B, H.t[0], H.t[1], H.t[2], q.ta || 0, q.tp || 0, 0); S.mul(A, B, r.m); } else { var l = r.id === 'wl', h = l ? H.l : H.r; S.mat(B, h[0], h[1], h[2], 0, 0, l ? q.fl[0] : -q.fl[1]); S.mul(A, B, r.m); } }); };
    // 糸車・かけらを置く。q = null なら出さない
    Z.setOne = function (id, q) { if (!Z.one) return; var r = Z.one[id]; r.q = q; if (q) { S.mat(r.m, q.x, q.y, q.z, q.yaw || 0, q.pit || 0, q.lean || 0, q.k || 1); if (q.roll) { S.mat(B, 0, 0, 0, 0, q.roll, 0); S.mul(r.m, B, A); r.m.set(A); } } };
    // 描く(はじめと点の数, x, y, z, 向き, 半径)
    Z.each = function (t, eye, put) {
      var i, j, q, s, r;
      if (Z.kites) for (j = 0; j < Z.kites.length; j++) { q = Z.kites[j].q; if (q) for (i = 0; i < Z.kites[j].length; i++) put(Z.kites[j][i], q.x, q.y, q.z, 0, 6 * (q.k || 1)); } if (Z.one) for (i in Z.one) if (Z.one[i].q) put(Z.one[i], Z.one[i].q.x, Z.one[i].q.y, Z.one[i].q.z, 0, 4);
      // 帝国の旗：風が弱いと垂れる（Z.wind = 0 … 1）
      if (Z.flags) for (i = 0; i < Z.flags.length; i++) { r = Z.flags[i]; q = r.f; if (Math.hypot(q.x - eye[0], q.y - eye[1], q.z - eye[2]) > 420) continue; s = Z.wind === undefined ? 1 : Z.wind; r.wv = Math.max(0.012, s * (0.86 + 0.14 * Math.sin(t * 0.7 + q.p))); S.mat(r.m, q.x, q.y - 0.56 * q.k, q.z, q.w - PI / 2 + 0.10 * s * Math.sin(t * 0.9 + q.p), 0, 0, q.k); put(r, q.x, q.y + 4, q.z, 0, 4); }
      TW.each(t, eye, put, Z);
      for (i = 0; i < Z.tobi.length; i++) { r = Z.tobi[i]; var o = r.o, d = Math.hypot(o.x - eye[0], o.y - eye[1], o.z - eye[2]), k = (o.k || 1.5) * (1 + 1.6 * sm(20, 260, d)); if (o.y < 0) continue; S.mat(r.m, o.x, o.y, o.z, o.yaw, o.pit, o.lean, k); put(r, o.x, o.y, o.z, 0, 4); }
    };
    return Z;
  };
})(typeof window !== 'undefined' ? window : globalThis);

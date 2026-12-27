// 第6章 第2話「空」：目印の建物 その 1（天文館：アーケード・センテラス・山形屋・マルヤ・よかど）
//   場所・大きさ・高さは地図のとおり。形の手本は、市や県の資料と、たずねた人の写真の説明（README に出どころ）。細かな所は、絵として見やすくまとめた
(function (G) {
  'use strict';
  var UP = G.UP, PI = Math.PI, TAU = PI * 2, mt = UP.mt, mk = UP.mk, ring = UP.ringOf;
  var WH = [244, 243, 238], CR = [240, 230, 208], GY = [178, 184, 188], DG = [92, 98, 106], BZ = [104, 148, 132];
  var con = function (c) { return mt('conc', c); };

  // ================= アーケード =================
  function arcades(P) {
    var W = UP.kit(P, 0, 0, 0, 0), A = UP.MP.arc, gl = mk(2), fr = con(WH), D = [[126.3, 181.5], [157.4, 233.2]], ends = [];
    function cross(a, i) { // 道の i 番めの点での、横の向きと はば
      var L = a.L, p = L[i], q = L[i + 1] || p, o = L[i - 1] || p, ux = q[0] - p[0], uz = q[1] - p[1], vx = p[0] - o[0], vz = p[1] - o[1], l = Math.hypot(ux, uz), m = Math.hypot(vx, vz); if (l) { ux /= l; uz /= l; } if (m) { vx /= m; vz /= m; } var dx = ux + vx, dz = uz + vz, k = Math.hypot(dx, dz) || 1; dx /= k; dz /= k; var cs = l && m ? Math.max(0.6, dx * ux + dz * uz) : 1; return { x: p[0], z: p[1], dx: dx, dz: dz, w: a.w / 2 / cs };
    }
    A.forEach(function (q, ai) {
      var w = q[0], sp = w > 8.5 ? 8.6 : w > 6.5 ? 7.4 : 4.8, ri = w * (w > 6.5 ? 0.40 : 0.24), L = [], i, k, n = 8, p = q[1];
      for (i = 0; i < p.length - 1; i++) { var l = Math.hypot(p[i + 1][0] - p[i][0], p[i + 1][1] - p[i][1]), m = Math.max(1, Math.round(l / 4)); for (k = 0; k < m; k++) L.push([p[i][0] + (p[i + 1][0] - p[i][0]) * k / m, p[i][1] + (p[i + 1][1] - p[i][1]) * k / m]); } L.push(p[p.length - 1]);
      var a = { L: L, w: w }, S0 = L.map(function (o, i) { var c = cross(a, i), r = []; for (k = 0; k <= n; k++) { var t = PI * k / n, f = -Math.cos(t) * c.w; r.push([c.x - c.dz * f, sp + ri * Math.sin(t), c.z + c.dx * f]); } r.c = c; return r; });
      function dome(x, z) { return D.some(function (d) { return Math.hypot(d[0] - x, d[1] - z) < 6.6; }); }
      for (i = 0; i < S0.length - 1; i++) { var s = S0[i], t = S0[i + 1]; if (dome((s.c.x + t.c.x) / 2, (s.c.z + t.c.z) / 2)) continue; for (k = 0; k < n; k++) { var e = 0.006, u = (k & 3) / 4 * 0.25 + 0.5, uv = [u + (k & 3 ? 0 : e), 0.25 - e, u + 0.0625 - ((k & 3) === 3 ? e : 0), e]; W.q(s[k], s[k + 1], t[k + 1], t[k], gl, 1, uv); W.q(s[k + 1], s[k], t[k], t[k + 1], gl, 0.8, uv); }
        // 骨：4 m おきの白い輪と、両がわの けた
        if (i % 2 === 0) for (k = 0; k < n; k++) W.beam([s[k][0], s[k][1] - 0.16, s[k][2]], [s[k + 1][0], s[k + 1][1] - 0.16, s[k + 1][2]], 0.22, 0.26, fr); [0, n].forEach(function (k) { W.beam([s[k][0], sp - 0.35, s[k][2]], [t[k][0], sp - 0.35, t[k][2]], 0.42, 0.9, fr); }); if (i % 3 === 1) [0, n].forEach(function (k) { var f = k ? 1 : -1, x = s.c.x - s.c.dz * f * (s.c.w - 0.35), z = s.c.z + s.c.dx * f * (s.c.w - 0.35); W.box(x, 0, z, 0.34, sp - 0.6, 0.34, CR, Math.atan2(s.c.dx, s.c.dz)); W.box(x, 0, z, 0.5, 0.9, 0.5, [150, 120, 96], Math.atan2(s.c.dx, s.c.dz)); }); }
      ends.push({ s: S0[0], f: -1, w: w, sp: sp, ri: ri, i: ai }, { s: S0[S0.length - 1], f: 1, w: w, sp: sp, ri: ri, i: ai });
    });
    // 通りの口：ほかのアーケードにつながらない はし に、弓形の窓と看板
    ends.forEach(function (e) {
      var c = e.s.c, free = !ends.some(function (o) { return o.i !== e.i && Math.hypot(o.s.c.x - c.x, o.s.c.z - c.z) < 7; }) && !A.some(function (q, i) { return i !== e.i && q[1].some(function (p, k) { var o = q[1][k + 1]; if (!o) return false; var ux = o[0] - p[0], uz = o[1] - p[1], t = Math.max(0, Math.min(1, ((c.x - p[0]) * ux + (c.z - p[1]) * uz) / (ux * ux + uz * uz))); return Math.hypot(p[0] + ux * t - c.x, p[1] + uz * t - c.z) < 5; }); }); if (!free) return;
      var K = UP.kit(P, c.x, c.z, Math.atan2(c.dx * e.f, c.dz * e.f), 0), k, n = 8, w = c.w; for (k = 0; k < n; k++) { var a = PI * k / n, b = PI * (k + 1) / n, x0 = -Math.cos(a) * w, x1 = -Math.cos(b) * w, y0 = e.sp + e.ri * Math.sin(a), y1 = e.sp + e.ri * Math.sin(b); K.q2([x0, e.sp, 0.05], [x1, e.sp, 0.05], [x1, y1, 0.05], [x0, y0, 0.05], mk(k & 1 ? 2 : 9, [236, 214, 150])); K.beam([x0, y0, 0.1], [x1, y1, 0.1], 0.5, 0.45, con(e.w > 6.5 ? [206, 72, 58] : WH)); }
      K.slab(0, 0, 2 * w + 0.6, 0.7, e.sp - 0.9, e.sp + 0.1, con(WH)); [-1, 1].forEach(function (s) { K.box(s * (w - 0.1), 0, 0, 0.7, e.sp, 0.7, WH); K.box(s * (w - 0.1), 0, 0, 0.95, 1.1, 0.95, [150, 120, 96]); });
      if (e.w > 7 && Math.hypot(c.x - 170, c.z - 270) < 260) { var h = Math.min(2.3, e.w * 0.24), y = e.sp - 0.7; K.slab(0, 0.35, h * 2.2, 0.36, y, y + h, con([38, 58, 104])); K.q([-h * 1.06, y + 0.08, 0.56], [h * 1.06, y + 0.08, 0.56], [h * 1.06, y + h - 0.08, 0.56], [-h * 1.06, y + h - 0.08, 0.56], mk(3)); }
    });
    // 通りが交わる所の、ガラスの丸屋根
    D.forEach(function (d) { var K = UP.kit(P, d[0], d[1], 0.5, 0); K.cyl(0, 0, 7.5, 7.5, 8.0, 9.3, 16, fr); K.cyl(0, 0, 7.2, 7.2, 9.3, 8.0, 16, con([214, 212, 206])); K.dome(0, 0, 7.6, 9.3, 5.2, 16, 4, gl); K.cyl(0, 0, 1.1, 0.9, 14.3, 15.6, 8, fr, { cap: fr }); K.dome(0, 0, 1.2, 15.6, 1.2, 8, 2, con(BZ)); K.box(0, 16.6, 0, 0.12, 2.2, 0.12, GY); });
  }
  UP.mark(230, 210, arcades, 1500);

  // ================= 山形屋（1 号館：洋風の百貨店・まん中に時計塔と丸屋根。2 号館：西どなり） =================
  UP.mark(355, 60, function (P) {
    var W = UP.kit(P, 0, 0, 0, 0), R = ring('yamakataya'), H = 31.7, F0 = 5.4, fh = (H - F0) / 6, pl = con(CR), tr = con([248, 242, 226]);
    W.each(R, function (x0, z0, x1, z1, L, nx, nz) {
      var f, b = L > 60 ? 4.33 : 4.2; if (L < 3.2 || nx < -0.9 && x0 < 372) return W.wall(x0, z0, x1, z1, 0, H + 1.1, L < 3.2 ? pl : mt('yoko', CR, { w: 4, h: 4.4 }));
      W.strip(x0, z0, x1, z1, 0, F0, 'ren', 3, b, CR); for (f = 0; f < 6; f++) W.strip(x0, z0, x1, z1, F0 + f * fh, F0 + (f + 1) * fh, 'ren', f === 0 ? 1 : f === 5 ? 0 : 2, b, CR); W.wall(x0, z0, x1, z1, H, H + 1.1, tr);
      var n = Math.round(L / b), yaw = Math.atan2(nx, nz), i, dx = (x1 - x0) / L, dz = (z1 - z0) / L; if (L > 10) for (i = 0; i <= n; i += L > 60 ? 2 : 1) { var s = Math.max(0.5, Math.min(L - 0.5, i * L / n)), x = x0 + dx * s + nx * 0.18, z = z0 + dz * s + nz * 0.18; W.box(x, F0 + 0.5, z, 0.9, fh * 5 - 0.9, 0.4, [250, 244, 230], yaw); W.box(x, F0 + 0.4, z, 1.25, 0.6, 0.62, [250, 244, 230], yaw); W.box(x, F0 + fh * 5 - 0.75, z, 1.3, 0.65, 0.66, [250, 244, 230], yaw); W.box(x, H + 0.9, z, 0.8, 0.9, 0.8, [250, 244, 230], yaw); }
    });
    W.band(R, F0 - 0.35, 0.6, 0.55, tr); W.band(R, F0 + fh * 5 - 0.18, 0.42, 0.45, tr); W.band(R, H - 0.35, 0.75, 0.95, tr); W.band(R, H + 0.95, 0.22, 0.25, tr); W.top(R, H, con([176, 178, 170]), 1.1, tr); W.vol(R, H + 1);
    // 時計塔（東の正面のまん中）
    var nx = 0.993, nz = -0.12, K = UP.kit(P, 398.2 - nx * 7.2, 9.9 - nz * 7.2, Math.atan2(nx, nz), H), i, q;
    q = K.rect(0, 0, 13, 13); K.each(q, function (a, b, c, d) { K.strip(a, b, c, d, 0, 5.6, 'ren', 0, 4.33, CR); }); K.band(q, 5.4, 0.6, 0.6, tr); K.flat(K.rect(0, 0, 14.2, 14.2), 6.0, tr); [-1, 1].forEach(function (a) { [-1, 1].forEach(function (b) { K.box(a * 6.4, 0, b * 6.4, 1.1, 5.4, 1.1, [250, 244, 230]); K.box(a * 6.1, 6, b * 6.1, 1.2, 1.9, 1.2, [250, 244, 230]); K.box(a * 6.1, 7.9, b * 6.1, 0.7, 0.9, 0.7, BZ); }); });
    q = K.rect(0, 0, 8.6, 8.6); K.ring(q, 6, 11.6, pl); K.each(q, function (a, b, c, d, L, ex, ez) { var x = (a + c) / 2 + ex * 0.12, z = (b + d) / 2 + ez * 0.12, tx = (c - a) / L, tz = (d - b) / L, r = 1.95; K.q([x - tx * r, 7.0, z - tz * r], [x + tx * r, 7.0, z + tz * r], [x + tx * r, 7.0 + 2 * r, z + tz * r], [x - tx * r, 7.0 + 2 * r, z - tz * r], mk(0, CR)); }); K.band(q, 11.4, 0.55, 0.6, tr); K.flat(K.rect(0, 0, 9.8, 9.8), 11.95, tr); [-1, 1].forEach(function (a) { [-1, 1].forEach(function (b) { K.box(a * 4.3, 6, b * 4.3, 0.9, 5.5, 0.9, [250, 244, 230]); }); });
    K.cyl(0, 0, 4.1, 4.1, 11.9, 14.6, 16, pl); for (i = 0; i < 8; i++) K.box(Math.sin(i * PI / 4 + PI / 8) * 4.15, 12, Math.cos(i * PI / 4 + PI / 8) * 4.15, 0.7, 2.5, 0.5, [250, 244, 230], i * PI / 4 + PI / 8); for (i = 0; i < 8; i++) { var a = i * PI / 4; K.box(Math.sin(a) * 4.02, 12.3, Math.cos(a) * 4.02, 1.3, 1.9, 0.25, [70, 82, 98], a); }
    K.cyl(0, 0, 4.6, 4.6, 14.5, 15.0, 16, tr, { cap: tr }); K.dome(0, 0, 4.35, 15.0, 5.0, 16, 5, mt('metal', BZ, { t: 4 }), { e: 0.85 }); K.cyl(0, 0, 0.95, 0.95, 19.7, 21.4, 8, tr, { cap: tr }); K.dome(0, 0, 1.15, 21.4, 1.3, 8, 3, con(BZ)); K.box(0, 22.6, 0, 0.14, 3.4, 0.14, [222, 190, 96]); K.vol(K.rect(0, 0, 13, 13), 14); K.vol(K.rect(0, 0, 8, 8), 21);
    // 屋上：エレベーターの塔・空調・木だな
    var T = UP.kit(P, 377, -8, 0.12, H); T.slab(0, -14, 9, 9, 0, 6.2, mt('yoko', CR, { w: 4.5, h: 3.1 })); T.slab(-3, 30, 8, 12, 0, 4.4, mt('yoko', [226, 220, 206], { w: 4, h: 4.4 })); for (i = 0; i < 10; i++) T.box(-9 + (i % 2) * 3.4, 0.3, 4 + (i >> 1) * 3.6, 2.4, 1.9, 2.4, [214, 218, 218], 0, 1); for (i = 0; i < 6; i++) { T.box(9, 0, -34 + i * 9, 0.5, 5.2, 0.12, [[206, 60, 52], [242, 196, 62], [70, 122, 190]][i % 3]); T.box(9, 0, -34 + i * 9, 0.09, 6.2, 0.09, GY); }
    // 2 号館
    var Q = ring('yamakataya2'), h2 = UP.MP.mark.yamakataya2[0][0]; W.each(Q, function (x0, z0, x1, z1, L, nx) { if (L < 3.2) return W.wall(x0, z0, x1, z1, 0, h2 + 1, con([232, 224, 206])); W.strip(x0, z0, x1, z1, 0, 5.2, 'ren', 3, 4.4, [232, 224, 206]); W.wall(x0, z0, x1, z1, 5.2, h2, mt(L > 14 && nx > 0.5 ? 'obi' : 'yoko', [232, 224, 206], { w: 4.4, h: 4.4 }), { v0: 1 }); W.wall(x0, z0, x1, z1, h2, h2 + 1, tr); });
    W.band(Q, 5.0, 0.4, 0.5, tr); W.band(Q, h2 - 0.3, 0.5, 0.4, tr); W.top(Q, h2, con([170, 176, 172]), 1, tr); W.vol(Q, h2 + 1); T = UP.kit(P, 327, 0, 0.12, h2); T.slab(0, 0, 11, 14, 0, 7, mt('yoko', [226, 218, 200], { w: 3.7, h: 3.5 })); T.slab(-2, -24, 9, 10, 0, 4, mt('yoko', [214, 210, 200], { w: 3, h: 4 })); T.cyl(3, 22, 2.4, 2.4, 0.8, 4.2, 14, con([222, 226, 224]), { cap: con([206, 210, 208]) }); for (i = 0; i < 6; i++) T.box(-6 + (i % 2) * 3.2, 0.3, 12 + (i >> 1) * 3.4, 2.4, 1.8, 2.3, [214, 218, 218], 0, 1);
  });

  // ================= センテラス天文館（低い所は店、電車通りに そって高い棟） =================
  UP.mark(180, 350, function (P) {
    var W = UP.kit(P, 0, 0, 0, 0), R = ring('centerras'), H = UP.MP.mark.centerras[0][0], hp = 29.4, gs = mt('glas', [255, 255, 255], { w: 3.0, h: 4.9 }), wt = con(WH), i, k;
    W.each(R, function (x0, z0, x1, z1, L, nx, nz, j) { var fr = j === 0 || j === 1; W.wall(x0, z0, x1, z1, 0, 5.2, mt('misE', WH, { w: 5, h: 5.2, g: 20 }), { f: 1 }); W.wall(x0, z0, x1, z1, 5.2, hp, fr ? gs : mt(L > 40 ? 'obi' : 'yoko', WH, { w: 4, h: 4.85 }), { v0: 1, f: 5 }); W.wall(x0, z0, x1, z1, hp, hp + 1.2, wt);
      if (fr) for (i = 0; i <= L / 6.2; i++) { var s = Math.min(L - 0.2, 0.2 + i * 6.2), x = x0 + (x1 - x0) * s / L + nx * 0.3, z = z0 + (z1 - z0) * s / L + nz * 0.3; W.box(x, 5.2, z, 0.35, hp - 5.4, 0.6, [198, 170, 132], Math.atan2(nx, nz)); } });
    [5.0, 9.9, 14.8, 19.6, 24.5].forEach(function (y, i) { W.band(R, y, i ? 0.45 : 0.7, i ? 0.55 : 1.6, wt); }); W.band(R, hp - 0.2, 0.7, 0.8, wt); W.top(R, hp, mt('kusa', [196, 214, 170]), 1.2, wt); W.vol(R, hp + 1);
    // 高い棟：北の辺（電車通り）から 17 m
    var a = [202.6, 316.8], b = [103.6, 372.8], L = 113.7, dx = (b[0] - a[0]) / L, dz = (b[1] - a[1]) / L, K = UP.kit(P, (a[0] + b[0]) / 2 - dx * 3, (a[1] + b[1]) / 2 - dz * 3, Math.atan2(-0.49, -0.87), hp), w = 96, d = 17, zc = -d / 2 - 2.2, q = K.rect(0, zc, w, d), h = H - hp;
    K.each(q, function (x0, z0, x1, z1, l, nx, nz, j) { K.wall(x0, z0, x1, z1, 0, h, l > 30 ? mt(j === 0 ? 'hotel' : 'roka', WH, { w: 4.0, h: 3.75 }) : mt('glas', WH, { w: 4.2, h: 3.75 }), { v0: 6, f: 9 }); K.wall(x0, z0, x1, z1, h, h + 1.5, wt); }); for (i = 0; i <= 24; i++) K.box(-w / 2 + i * 4, 0, zc + d / 2 + 0.22, 0.42, h + 1.2, 0.5, WH); for (k = 1; k < 9; k++) K.slab(0, zc + d / 2 + 0.18, w, 0.36, k * h / 9 - 0.16, k * h / 9 + 0.16, wt);
    K.top(q, h, con([188, 190, 186]), 1.5, wt); K.vol(q, h + 1); K.slab(-26, zc, 18, 9, h, h + 4.6, mt('yoko', WH, { w: 4.5, h: 4.6 })); K.slab(22, zc, 26, 8, h, h + 3.6, mt('metal', [206, 210, 212])); for (i = 0; i < 9; i++) K.box(-6 + (i % 3) * 3.4, h + 0.3, zc - 4 + (i / 3 | 0) * 3.4, 2.5, 2, 2.5, [214, 218, 218], 0, 1);
    // 屋上の庭と、東の棟の上の箱
    for (i = 0; i < 26; i++) { var t = UP.hs(i, 3), x = -46 + 92 * t; K.box(x, 0.02, zc - d / 2 - 1.5 - 2.4 * UP.hs(i, 4), 1.6 + UP.hs(i, 5) * 1.6, 0.9 + UP.hs(i, 6), 1.5, [[96, 142, 78], [118, 158, 84], [82, 128, 76]][i % 3], UP.hs(i, 7) * 2); }
    var E = UP.kit(P, 226, 366, Math.atan2(0.87, -0.48), hp); E.slab(0, -10, 26, 12, 0, 5.4, mt('glas', WH, { w: 3.2, h: 5.4 })); E.slab(0, -10, 27.5, 13.5, 5.4, 5.9, wt); for (i = 0; i < 8; i++) E.box(-30 + (i % 4) * 3.4, 0.3, -9 - (i >> 2) * 3.4, 2.5, 2, 2.5, [214, 218, 218], 0, 1);
  });

  // ================= マルヤ（緑の壁の店） =================
  UP.mark(382, 270, function (P) {
    var W = UP.kit(P, 0, 0, 0, 0), R = ring('maruya'), H = 36.1, c = [226, 220, 208], pl = con(c), wt = con(WH), i;
    W.each(R, function (x0, z0, x1, z1, L, nx, nz, j) {
      var fr = j === 0 || j === 11 || j === 8; if (L < 8) return W.wall(x0, z0, x1, z1, 0, H + 1.2, pl); W.wall(x0, z0, x1, z1, 0, 5.4, mt('misB', WH, { w: 5, h: 5.4, g: 20 }), { f: 1 }); W.wall(x0, z0, x1, z1, 5.4, H, fr ? mt('glas', WH, { w: 3.4, h: 4.4 }) : mt('yoko', c, { w: 4.4, h: 4.4 }), { v0: 1, f: 7 }); W.wall(x0, z0, x1, z1, H, H + 1.2, wt); if (!fr) return;
      // 緑の箱を、格子のように かさねる
      var n = Math.round(L / 3.6), a, b, dx = (x1 - x0) / L, dz = (z1 - z0) / L; for (a = 0; a < n; a++) for (b = 0; b < 7; b++) { if (UP.hs(a * 9 + b, j) < 0.34) continue; var s = (a + 0.5) * L / n, e = 1.62, y = 5.7 + b * 4.35, x = x0 + dx * s + nx * 0.55, z = z0 + dz * s + nz * 0.55; W.q([x - dx * e, y, z - dz * e], [x + dx * e, y, z + dz * e], [x + dx * e, y + 3.5, z + dz * e], [x - dx * e, y + 3.5, z - dz * e], mk(8)); W.box(x - nx * 0.28, y - 0.1, z - nz * 0.28, 3.4, 0.16, 0.8, [150, 126, 96], Math.atan2(nx, nz)); }
    });
    W.band(R, 5.1, 0.5, 1.3, wt); W.band(R, H - 0.3, 0.6, 0.6, wt); W.top(R, H, mt('kusa', [190, 206, 168]), 1.2, wt); W.vol(R, H + 1); var K = UP.kit(P, 378, 272, 2.72, H); K.slab(0, 0, 16, 10, 0, 6, mt('glas', WH, { w: 3.4, h: 3 })); K.slab(12, 2, 8, 9, 0, 8, mt('yoko', c, { w: 4, h: 4 })); for (i = 0; i < 14; i++) K.box(-14 + (i % 7) * 4.4, 0, 11 - (i > 6 ? 24 : 0), 2.4, 1.2 + UP.hs(i, 2), 1.8, [[92, 138, 74], [116, 156, 82]][i & 1], UP.hs(i, 1));
  });

  // ================= よかど（電車通りの角の、ガラスの高い建物） =================
  UP.mark(458, 18, function (P) {
    var W = UP.kit(P, 0, 0, 0, 0), R = ring('yokado'), H = 67.8, hp = 15.5, wt = con(WH), i, wd = [176, 132, 92];
    W.each(R, function (x0, z0, x1, z1, L, nx, nz) { if (L < 3) return W.wall(x0, z0, x1, z1, 0, hp + 1, wt); W.wall(x0, z0, x1, z1, 0, hp, mt('glas', WH, { w: 3.3, h: 5.1 })); W.wall(x0, z0, x1, z1, hp, hp + 1, wt); for (i = 0; i <= L / 2.2; i++) { var s = Math.min(L - 0.1, 0.1 + i * 2.2); W.box(x0 + (x1 - x0) * s / L + nx * 0.25, 4.6, z0 + (z1 - z0) * s / L + nz * 0.25, 0.22, hp - 4.8, 0.5, wd, Math.atan2(nx, nz)); } });
    W.band(R, 4.2, 0.5, 1.5, wt); W.band(R, hp - 0.2, 0.6, 0.5, wt); W.top(R, hp, con([192, 194, 188]), 1, wt); W.vol(R, hp);
    // 高い棟
    var K = UP.kit(P, 455.6, 20, Math.atan2(-0.99, 0.14), hp), w = 58, d = 27, q = K.rect(0, 0, w, d), h = H - hp; K.each(q, function (x0, z0, x1, z1, l) { K.wall(x0, z0, x1, z1, 0, h, mt('glas', [255, 255, 255], { w: 3.2, h: 4.35 }), { v0: 3 }); K.wall(x0, z0, x1, z1, h, h + 2.2, wt); }); for (i = 1; i < 12; i++) K.band(q, i * h / 12 - 0.18, 0.36, 0.4, wt); K.band(q, h, 0.7, 0.55, wt); K.top(q, h, con([186, 190, 188]), 2.2, wt); K.vol(q, h + 2);
    [[-w / 2 + 1.6, d / 2], [w / 2 - 1.6, d / 2], [-w / 2 + 1.6, -d / 2], [w / 2 - 1.6, -d / 2]].forEach(function (p) { K.slab(p[0], p[1], 3.4, 1.3, 0, h + 2.2, wt); }); K.slab(-10, 0, 20, 12, h, h + 5, mt('metal', [206, 210, 212])); K.slab(14, -2, 10, 9, h, h + 6.5, mt('yoko', WH, { w: 4, h: 3.2 })); K.disk && K.flat(K.disk(-10, 0, 5.4, 18), h + 5.05, mt('conc', [150, 162, 152]));
  });

  // 広場の噴水（天まちの泉のあたり）と、天文館公園の あずまや
  UP.mark(284, 560, function (P) {
    var K = UP.kit(P, 296, 586, 0.42, 0), wt = con(WH), i; for (i = 0; i < 4; i++) K.box((i & 1 ? 3 : -3), 0, (i & 2 ? 2.4 : -2.4), 0.3, 2.9, 0.3, [150, 112, 80]); K.gable(0, 0, 6.8, 5.4, 2.9, 1.5, 0.7, mt('kawara', [112, 118, 126], { up: 1 }), con([200, 176, 140]), { ri: 0.28 }); [-1, 1].forEach(function (s) { K.box(s * 2.1, 0, 0, 0.5, 0.45, 3.2, [176, 138, 100]); });
    K = UP.kit(P, 262, 548, 0, 0); K.cyl(0, 0, 5.2, 5.0, 0, 0.6, 22, mt('ishi', [214, 210, 202], { t: 3 }), { cap: con([216, 214, 206]) }); K.flat(K.disk(0, 0, 4.5, 22), 0.62, mt('glas', [255, 255, 255], { t: 6 })); K.cyl(0, 0, 0.7, 0.5, 0.6, 1.8, 10, wt); K.cyl(0, 0, 0.5, 1.7, 1.7, 2.1, 12, wt, { cap: wt }); K.cyl(0, 0, 0.3, 0.25, 2.1, 3.0, 8, wt, { cap: wt });
  });
})(typeof window !== 'undefined' ? window : globalThis);

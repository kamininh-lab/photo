// 第6章 第2話「空」：地面。本物の地図の道・歩道・横断歩道・市電・公園を、2 通りに作る
//   ① UP.newPlan(大きさ, 広さ) … 上から見た絵（遠くから見たときの地面。海は すきとおる）
//   ② UP.roadTiles() … 近くで見る、ふちのくっきりした形（200 m のますごと。白線・横断歩道・芝生の線路まで）
//   高さは、平らな町が 0。山の道は、絵だけ
(function (G) {
  'use strict';
  var UP = G.UP, S = UP.SO, cl = UP.cl, sm = UP.sm, PI = Math.PI;
  // 地面の色（明るい所の色。かげと日の色は、描くときにかける）
  var COL = UP.GCOL = { base: [177, 176, 169], home: [172, 171, 156], road: [139, 145, 156], lane: [150, 154, 162], walk: [205, 197, 182], line: [240, 240, 236], yel: [236, 176, 62], park: [150, 184, 104], grass: [137, 184, 88], school: [217, 197, 156], plaza: [208, 198, 180], cem: [184, 186, 174], pitch: [206, 186, 142], wood: [84, 130, 62], bed: [130, 176, 84], lot: [158, 162, 168], turf: [116, 170, 74], rail: [118, 108, 100], ball: [168, 158, 146], step: [190, 184, 170], sand: [214, 200, 164] };
  var AK = UP.AREAK = [null, 'park', 'grass', 'school', 'plaza', 'lot', 'cem', 'pitch', 'wood', 'bed', 'road'], css = function (c, k) { k = k || 1; return 'rgb(' + c.map(function (v) { return Math.round(cl(v * k, 0, 255)); }).join(',') + ')'; }; UP.css = css;
  var ORD = { 0: 5, 1: 1, 2: 2, 3: 1, 4: 3, 5: 3, 6: 1, 7: 4, 8: 2, 9: 4, 10: 1 };      // 面を重ねる順（大きいほど上）
  function hash(i) { return S.hash(i); }
  // 歩道が広場のように広がっている所（地図の歩道は線なので、帯のすきまを、うめておく）。中央公園の、照国通りぞい
  var HIROI = [[-23, -26.5, -22.5, -22.3, 74.4, 31.6, 76.4, 30.8, 89.4, 9.4, 86, 8.4, 69.5, 8.4, -3, -33, -5.5, -44, -12, -44.1]];

  // ---------- ① 上から見た絵 ----------
  UP.newPlan = function (N, R, o) {
    o = o || {}; var Q = UP.MP, c = document.createElement('canvas'), x = c.getContext('2d'), k = N / (2 * R), i, j, L, r = Q.r, w; c.width = c.height = N;
    function path(l, i, shut) { var a = l.s[i], b = l.s[i + 1], P = l.P; x.beginPath(); x.moveTo(P[2 * a], P[2 * a + 1]); for (var j = a + 1; j < b; j++) x.lineTo(P[2 * j], P[2 * j + 1]); if (shut) x.closePath(); }
    x.setTransform(k, 0, 0, k, N / 2, N / 2); x.lineJoin = 'round'; x.lineCap = 'round';
    // 陸
    if (o.solid) { x.fillStyle = css(COL.base); x.fillRect(-R, -R, 2 * R, 2 * R); } x.fillStyle = css(COL.base); [Q.land].concat(o.wide ? [Q.lanf] : []).forEach(function (g) { x.beginPath(); for (var i = 0; i < g.I.length; i += 3) { var a = g.I[i], b = g.I[i + 1], c = g.I[i + 2]; x.moveTo(g.P[2 * a], g.P[2 * a + 1]); x.lineTo(g.P[2 * b], g.P[2 * b + 1]); x.lineTo(g.P[2 * c], g.P[2 * c + 1]); x.closePath(); } x.fill(); x.lineWidth = 1.2 / k; x.strokeStyle = x.fillStyle; x.stroke(); });
    x.globalCompositeOperation = 'source-atop';
    // 家の多い所は、土と草の色を少し。山は、林の色
    var rnd = UP.rng(12), q; for (i = 0; i < Q.b.n; i += 3) if (Q.b.k[i] === 0) { a = Q.b.s[i]; var px = Q.b.P[2 * a], pz = Q.b.P[2 * a + 1]; if (Math.abs(px) > R || Math.abs(pz) > R) continue; q = rnd(); x.fillStyle = 'rgba(' + (q < 0.4 ? '150,168,112' : q < 0.7 ? '176,164,134' : '194,190,176') + ',0.20)'; x.beginPath(); x.arc(px + (rnd() - 0.5) * 14, pz + (rnd() - 0.5) * 14, 7 + 7 * rnd(), 0, 7); x.fill(); }
    var g = Q.h2, s = g.s; for (j = 1; j < g.N - 1; j++) for (i = 1; i < g.N - 1; i++) { var X = i * s - g.R, Z = j * s - g.R, h = g.H[j * g.N + i]; if (h < 9 || Math.abs(X) > R + 60 || Math.abs(Z) > R + 60) continue; var sl = Math.hypot(g.H[j * g.N + i + 1] - g.H[j * g.N + i - 1], g.H[(j + 1) * g.N + i] - g.H[(j - 1) * g.N + i]) / (2 * s), a = sm(0.10, 0.30, sl); if (a < 0.05) continue; x.fillStyle = 'rgba(92,136,66,' + (a * 0.9).toFixed(2) + ')'; x.beginPath(); x.arc(X, Z, s * 0.78, 0, 7); x.fill(); }
    HIROI.forEach(function (P) { x.beginPath(); for (var i = 0; i < P.length; i += 2) x.lineTo(P[i], P[i + 1]); x.fillStyle = css(COL.walk); x.fill(); });
    // 面（公園・校庭・駐車場・林）
    for (var pass = 1; pass < 5; pass++) for (i = 0; i < Q.a.n; i++) { L = Q.a.k[i]; if (!L || ORD[L] !== pass) continue; path(Q.a, i, true); x.fillStyle = css(COL[AK[L]], 0.96 + 0.08 * hash(i)); x.fill(); }
    // 鉄道のしき地 → 歩道 → 道 → 線路の芝生 → 白線
    x.lineCap = 'butt'; for (i = 0; i < Q.rail.n; i++) { path(Q.rail, i); x.lineWidth = 4.6; x.strokeStyle = css(COL.ball); x.stroke(); } x.lineCap = 'round';
    x.strokeStyle = css(COL.step); for (i = 0; i < Q.p.n; i++) { path(Q.p, i); x.lineWidth = 2.0; x.stroke(); } x.strokeStyle = css(COL.walk); for (i = 0; i < Q.w.n; i++) { path(Q.w, i); x.lineWidth = 4.4; x.stroke(); }
    function road(i, d) { var a = r.s[i], b = r.s[i + 1], W = r.a[i] + r.b[i], off = (r.a[i] - r.b[i]) / 2, P = r.P, j, p = UP.offLine(P, a, b, off); x.beginPath(); x.moveTo(p[0], p[1]); for (j = 2; j < p.length; j += 2) x.lineTo(p[j], p[j + 1]); x.lineWidth = Math.max(W + d, 1.2 / k); x.stroke(); }
    x.strokeStyle = css(COL.walk, 0.97); for (i = 0; i < r.n; i++) if (r.c[i] <= 4) road(i, 1.2); for (var pc = 8; pc >= 0; pc--) { x.strokeStyle = css(pc === 8 ? COL.plaza : pc >= 6 ? COL.lane : COL.road); for (i = 0; i < r.n; i++) if (r.c[i] === pc) road(i, 0); }
    x.lineCap = 'butt'; x.strokeStyle = css(COL.turf); for (i = 0; i < Q.tram.n; i++) { path(Q.tram, i); x.lineWidth = 2.7; x.stroke(); }
    x.strokeStyle = 'rgba(244,244,240,0.85)'; for (i = 0; i < r.n; i++) { w = r.a[i] + r.b[i]; if (r.c[i] > 4 || w < 5.6 || r.f[i] & 1) continue; var p = UP.offLine(r.P, r.s[i], r.s[i + 1], (r.a[i] - r.b[i]) / 2); x.lineWidth = Math.max(0.30, 0.55 / k); x.beginPath(); x.moveTo(p[0], p[1]); for (j = 2; j < p.length; j += 2) x.lineTo(p[j], p[j + 1]); x.stroke(); }
    x.strokeStyle = 'rgba(242,242,238,0.62)'; for (i = 0; i < Q.x.n; i++) { path(Q.x, i); x.lineWidth = 3.6; x.stroke(); }
    // こまかい むら（ひとつひとつの しき地の色のちがい）
    x.globalAlpha = 1; x.setTransform(1, 0, 0, 1, 0, 0); return c;
  };
  // 折れ線を、右へ d だけ ずらす → [x, z, …]
  UP.offLine = function (P, a, b, d, d2) {
    var r = [], j, n = b - a, x, z, ux, uz, vx, vz, l, m, e = d2 === undefined ? d : d2; for (j = a; j < b; j++) { x = P[2 * j]; z = P[2 * j + 1]; if (j > a) { ux = x - P[2 * j - 2]; uz = z - P[2 * j - 1]; l = Math.hypot(ux, uz) || 1; ux /= l; uz /= l; } if (j < b - 1) { vx = P[2 * j + 2] - x; vz = P[2 * j + 3] - z; l = Math.hypot(vx, vz) || 1; vx /= l; vz /= l; } if (j === a) { ux = vx; uz = vz; } if (j === b - 1) { vx = ux; vz = uz; } var nx = -(uz + vz), nz = ux + vx; l = Math.hypot(nx, nz); if (l < 0.2) { nx = -uz; nz = ux; m = 1; } else { nx /= l; nz /= l; m = 1 / Math.max(0.45, nx * -uz + nz * ux); } var q = n > 1 ? d + (e - d) * (j - a) / (n - 1) : d; r.push(x + nx * q * m, z + nz * q * m); } return r;
  };

  // ---------- 折れ線の道具 ----------
  function Line(P, a, b) { this.P = P; this.a = a; this.n = b - a; this.d = new Float32Array(this.n); for (var j = 1; j < this.n; j++) this.d[j] = this.d[j - 1] + Math.hypot(P[2 * (a + j)] - P[2 * (a + j) - 2], P[2 * (a + j) + 1] - P[2 * (a + j) - 1]); this.len = this.d[this.n - 1]; }
  Line.prototype.at = function (s, o) { var d = this.d, j = 1, P = this.P, a = this.a; s = cl(s, 0, this.len); while (j < this.n - 1 && d[j] < s) j++; var l = d[j] - d[j - 1] || 1, t = (s - d[j - 1]) / l, i = 2 * (a + j); o = o || {}; o.dx = (P[i] - P[i - 2]) / l; o.dz = (P[i + 1] - P[i - 1]) / l; o.x = P[i - 2] + (P[i] - P[i - 2]) * t; o.z = P[i - 1] + (P[i + 1] - P[i - 1]) * t; return o; };
  UP.Line = Line;

  // ---------- 三角にわける（穴の無い、折れた輪） ----------
  UP.earcut = function (P, a, b) {
    var n = b - a, V = [], T = [], i, g = 0; for (i = a; i < b; i++) V.push(i); function cr(p, q, r) { return (P[2 * q] - P[2 * p]) * (P[2 * r + 1] - P[2 * p + 1]) - (P[2 * q + 1] - P[2 * p + 1]) * (P[2 * r] - P[2 * p]); }
    var A = 0; for (i = 0; i < n; i++) { var p = V[i], q = V[(i + 1) % n]; A += P[2 * p] * P[2 * q + 1] - P[2 * q] * P[2 * p + 1]; } var sg = A > 0 ? 1 : -1; if (n > 700) { for (i = 1; i < n - 1; i++) T.push(V[0], V[i], V[i + 1]); return T; }
    while (V.length > 3 && g < 3 * n) { var m = V.length, hit = false; for (i = 0; i < m; i++) { var p0 = V[(i + m - 1) % m], p1 = V[i], p2 = V[(i + 1) % m]; if (cr(p0, p1, p2) * sg <= 1e-7) { if (Math.abs(cr(p0, p1, p2)) <= 1e-7) { V.splice(i, 1); hit = true; break; } continue; } var ok = true, ax = P[2 * p0], az = P[2 * p0 + 1], bx = P[2 * p1], bz = P[2 * p1 + 1], cx = P[2 * p2], cz = P[2 * p2 + 1], x0 = Math.min(ax, bx, cx), x1 = Math.max(ax, bx, cx), z0 = Math.min(az, bz, cz), z1 = Math.max(az, bz, cz); for (var j = 0; j < m; j++) { var k = V[j]; if (k === p0 || k === p1 || k === p2) continue; var X = P[2 * k], Z = P[2 * k + 1]; if (X < x0 || X > x1 || Z < z0 || Z > z1) continue; if (cr(p0, p1, k) * sg >= 0 && cr(p1, p2, k) * sg >= 0 && cr(p2, p0, k) * sg >= 0 && !(X === ax && Z === az) && !(X === bx && Z === bz) && !(X === cx && Z === cz)) { ok = false; break; } } if (!ok) continue; T.push(p0, p1, p2); V.splice(i, 1); hit = true; break; } g++; if (!hit) V.splice(0, 1); } if (V.length === 3) T.push(V[0], V[1], V[2]); if (sg > 0) for (i = 0; i < T.length; i += 3) { p = T[i]; T[i] = T[i + 1]; T[i + 1] = p; } return T;      // 上から見て左まわり
  };

  // ---------- ② 近くで見る形。1 点 12 バイト：x, y, z, 重なりの順（各 16 ビット。長さは 1/50 m）、色 3、材質 ----------
  //   材質：0 アスファルト 1 れんがの道 2 芝生 3 土 4 線（白・黄） 5 コンクリート 6 線路の砂利 7 池
  var TS = 200, U = 50; UP.TS = TS;
  function Tile(x, z) { this.x = x; this.z = z; this.V = []; this.I = []; this.n = 0; }
  UP.roadTiles = function (R) {
    var Q = UP.MP, T = {}, r = Q.r, i, j, lay = 0, col = [0, 0, 0], mat = 0;
    function tile(x, z) { var a = Math.floor(x / TS), b = Math.floor(z / TS), k = a * 1000 + b; return T[k] || (T[k] = new Tile(a * TS + 100, b * TS + 100)); }
    function v(t, x, z, y) { t.V.push(Math.round((x - t.x) * U), Math.round((y || 0) * U), Math.round((z - t.z) * U), lay, col[0], col[1], col[2], mat); return t.n++; }
    function quad(t, a, b, c, d, y) { var n = v(t, a[0], a[1], y); v(t, b[0], b[1], y); v(t, c[0], c[1], y); v(t, d[0], d[1], y); t.I.push(n, n + 1, n + 2, n, n + 2, n + 3); }      // 上から見て左まわりに a b c d
    function poly(P, a, b) { var t, X = 0, Z = 0, i, n, K; for (i = a; i < b; i++) { X += P[2 * i]; Z += P[2 * i + 1]; } X /= b - a; Z /= b - a; if (Math.abs(X) > R || Math.abs(Z) > R) return; t = tile(X, Z); for (i = a; i < b; i++) if (Math.abs(P[2 * i] - t.x) > 640 || Math.abs(P[2 * i + 1] - t.z) > 640) return; K = UP.earcut(P, a, b); n = t.n; for (i = a; i < b; i++) v(t, P[2 * i], P[2 * i + 1]); for (i = 0; i < K.length; i++) t.I.push(n + K[i] - a); }
    // 折れ線にそった帯：右へ e0 から e1 まで（e0 < e1）。s0〜s1 の間だけ
    function strip(P, a, b, e0, e1) { var L = UP.offLine(P, a, b, e0), M = UP.offLine(P, a, b, e1), j; for (j = 0; j < L.length - 2; j += 2) { var x = (L[j] + M[j + 2]) / 2, z = (L[j + 1] + M[j + 3]) / 2; if (Math.abs(x) > R || Math.abs(z) > R || flat(x, z)) continue; quad(tile(x, z), [M[j], M[j + 1]], [M[j + 2], M[j + 3]], [L[j + 2], L[j + 3]], [L[j], L[j + 1]]); } }
    function flat(x, z) { return S.hy(x, z) > 0.4; }      // 山の上は、絵だけにする
    // 線（はば w、右へ e）。s0〜s1、on 引く長さ・off あける長さ（0 なら つづく線）
    var A = {}, B = {}; function mark(l, e, w, s0, s1, on, off) { var s = s0, d; while (s < s1 - 0.2) { d = Math.min(on || 14, s1 - s); if (!(on && d < on * 0.6)) { l.at(s, A); l.at(s + d, B); if (Math.abs(A.x) < R && Math.abs(A.z) < R && !flat(A.x, A.z)) { var t = tile(A.x, A.z), h = w / 2; quad(t, [A.x - A.dz * (e + h), A.z + A.dx * (e + h)], [B.x - B.dz * (e + h), B.z + B.dx * (e + h)], [B.x - B.dz * (e - h), B.z + B.dx * (e - h)], [A.x - A.dz * (e - h), A.z + A.dx * (e - h)]); } } s += d + (off || 0); } }
    function disc(x, z, q) { if (Math.abs(x) > R || Math.abs(z) > R || flat(x, z)) return; var t = tile(x, z), n = v(t, x, z), i; for (i = 0; i < 9; i++) v(t, x + q * Math.sin(i * PI / 4.5), z + q * Math.cos(i * PI / 4.5)); for (i = 0; i < 9; i++) t.I.push(n, n + 1 + i, n + 1 + (i + 1) % 9); }
    lay = 1; mat = 1; col = COL.walk; HIROI.forEach(function (P) { poly(P, 0, P.length / 2); });
    // 面
    var MT = [7, 2, 2, 3, 1, 0, 5, 3, 2, 2, 0]; for (i = 0; i < Q.a.n; i++) { var k = Q.a.k[i], a = Q.a.s[i], b = Q.a.s[i + 1]; if (flat(Q.a.P[2 * a], Q.a.P[2 * a + 1])) continue; lay = ORD[k]; mat = MT[k]; col = k ? COL[AK[k]].map(function (v) { return v * (0.96 + 0.08 * hash(i)) | 0; }) : [70, 138, 160]; poly(Q.a.P, a, b); }
    // 鉄道・小道・歩道・道
    lay = 5; mat = 6; col = COL.ball; for (i = 0; i < Q.rail.n; i++) strip(Q.rail.P, Q.rail.s[i], Q.rail.s[i + 1], -2.3, 2.3); mat = 5; col = COL.step; for (i = 0; i < Q.p.n; i++) strip(Q.p.P, Q.p.s[i], Q.p.s[i + 1], -1.0, 1.0); lay = 6; mat = 1; col = COL.walk; for (i = 0; i < Q.w.n; i++) strip(Q.w.P, Q.w.s[i], Q.w.s[i + 1], -2.2, 2.2);
    for (i = 0; i < r.n; i++) if (r.c[i] <= 4) { lay = 6; mat = 1; col = COL.walk; strip(r.P, r.s[i], r.s[i + 1], -r.b[i] - 0.6, r.a[i] + 0.6); }
    for (i = 0; i < r.n; i++) { var c = r.c[i], p = r.s[i], q = r.s[i + 1], P = r.P; lay = c === 8 ? 6 : 7; mat = c === 8 ? 1 : 0; col = c === 8 ? COL.plaza : c >= 6 ? COL.lane : COL.road; strip(P, p, q, -r.b[i], r.a[i]); if (c <= 7) { var h = Math.min(r.a[i], r.b[i]); disc(P[2 * p], P[2 * p + 1], h); disc(P[2 * q - 2], P[2 * q - 1], h); } }
    // 市電：芝生の線路と、レール。道と交わる所は 石だたみ
    var cross = crossing(r); for (i = 0; i < Q.tram.n; i++) { var l = new Line(Q.tram.P, Q.tram.s[i], Q.tram.s[i + 1]), s0; for (s0 = 0; s0 < l.len; s0 += 3) { l.at(s0 + 1.5, A); var x = cross(A.x, A.z, A.dx, A.dz); lay = 8; mat = x ? 5 : 2; col = x ? [168, 164, 156] : COL.turf; mark(l, 0, 2.7, s0, Math.min(l.len, s0 + 3.02)); } lay = 9; mat = 5; col = [104, 98, 96]; mark(l, -0.72, 0.11, 0, l.len); mark(l, 0.72, 0.11, 0, l.len); }
    for (i = 0; i < Q.rail.n; i++) { l = new Line(Q.rail.P, Q.rail.s[i], Q.rail.s[i + 1]); lay = 9; mat = 5; col = [112, 96, 86]; mark(l, -0.55, 0.10, 0, l.len); mark(l, 0.55, 0.10, 0, l.len); }
    // 白線：まん中の線・車線の線・外側の線・止まる線（日本は左がわを走る。右 = 対向車線）
    for (i = 0; i < r.n; i++) {
      c = r.c[i]; if (c > 6) continue; l = new Line(r.P, r.s[i], r.s[i + 1]); var w = r.a[i] + r.b[i], one = r.f[i] & 1, m = (r.a[i] - r.b[i]) / 2, x0 = r.i[i] ? r.i[i] + 3.5 : 0, x1 = l.len - (r.o[i] ? r.o[i] + 3.5 : 0), nl; if (x1 - x0 < 3) continue; lay = 9; mat = 4;
      if (c <= 4 && w >= 5.4) { if (one) { nl = Math.max(1, Math.floor((w - 1) / 3.0)); col = COL.line; for (j = 1; j < nl; j++) mark(l, -r.b[i] + w * j / nl, 0.15, x0, x1, 5, 5); } else { nl = Math.max(1, Math.floor((w / 2 - 0.5) / 2.9)); col = nl > 1 || c === 4 ? COL.line : COL.yel; if (w < 9 && c === 4) mark(l, m, 0.15, x0, x1, 5, 5); else mark(l, m, 0.17, x0, x1); col = COL.line; for (j = 1; j < nl; j++) { mark(l, m + w / 2 * j / nl, 0.14, x0, x1, 5, 5); mark(l, m - w / 2 * j / nl, 0.14, x0, x1, 5, 5); } } }
      col = COL.line; if (w >= 5.0 && c <= 6) { mark(l, r.a[i] - 0.45, 0.14, x0, x1); mark(l, -r.b[i] + 0.45, 0.14, x0, x1); }
      if (c <= 5 && w >= 5.4) { if (r.o[i]) stop(l, x1 - 0.2, one ? r.a[i] - 0.5 : m - 0.15, -r.b[i] + 0.5); if (r.i[i] && !one) stop(l, x0 + 0.2, m + 0.15, r.a[i] - 0.5); }
    }
    function stop(l, s, e0, e1) { l.at(s, A); if (Math.abs(A.x) > R || Math.abs(A.z) > R || flat(A.x, A.z)) return; var u = Math.max(e0, e1), v = Math.min(e0, e1), t = tile(A.x, A.z), h = 0.22; quad(t, [A.x - A.dz * u - A.dx * h, A.z + A.dx * u - A.dz * h], [A.x - A.dz * u + A.dx * h, A.z + A.dx * u + A.dz * h], [A.x - A.dz * v + A.dx * h, A.z + A.dx * v + A.dz * h], [A.x - A.dz * v - A.dx * h, A.z + A.dx * v - A.dz * h]); }
    // 横断歩道：0.45 m の白いしまを、0.45 m おきに
    lay = 10; mat = 4; col = COL.line; for (i = 0; i < Q.x.n; i++) { a = 2 * Q.x.s[i]; var ax = Q.x.P[a], az = Q.x.P[a + 1], bx = Q.x.P[a + 2], bz = Q.x.P[a + 3], len = Math.hypot(bx - ax, bz - az), dx = (bx - ax) / len, dz = (bz - az) / len, wd = len > 14 ? 2.1 : 1.6; if (Math.abs(ax) > R || Math.abs(az) > R || flat(ax, az)) continue; for (var g = 0.9; g < len - 1.2; g += 0.92) { var X = ax + dx * g, Z = az + dz * g, t = tile(X, Z); quad(t, [X - dz * wd, Z + dx * wd], [X + dx * 0.46 - dz * wd, Z + dz * 0.46 + dx * wd], [X + dx * 0.46 + dz * wd, Z + dz * 0.46 - dx * wd], [X + dz * wd, Z - dx * wd]); } }
    // 駐車場の、車のます（白線）：UP.LOTS に、車を置く場所も のこす
    UP.LOTS = []; lay = 9; for (i = 0; i < Q.a.n; i++) if (Q.a.k[i] === 5) lot(i);
    function lot(i) {
      var P = Q.a.P, a = Q.a.s[i], b = Q.a.s[i + 1], j, e, best = 0, ux = 1, uz = 0, x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; if (Math.abs(P[2 * a]) > R || Math.abs(P[2 * a + 1]) > R || flat(P[2 * a], P[2 * a + 1])) return; for (j = a, e = b - 1; j < b; e = j++) { var dx = P[2 * j] - P[2 * e], dz = P[2 * j + 1] - P[2 * e + 1], l = Math.hypot(dx, dz); if (l > best) { best = l; ux = dx / l; uz = dz / l; } } for (j = a; j < b; j++) { var p = P[2 * j] * ux + P[2 * j + 1] * uz, q = -P[2 * j] * uz + P[2 * j + 1] * ux; x0 = Math.min(x0, p); x1 = Math.max(x1, p); z0 = Math.min(z0, q); z1 = Math.max(z1, q); }
      function inn(p, q) { var x = p * ux - q * uz, z = p * uz + q * ux, r = false, j, e; for (j = a, e = b - 1; j < b; e = j++) { var ax = P[2 * e], az = P[2 * e + 1], bx = P[2 * j], bz = P[2 * j + 1]; if ((az > z) !== (bz > z) && x < (bx - ax) * (z - az) / (bz - az) + ax) r = !r; } return r; } function W(p, q) { return [p * ux - q * uz, p * uz + q * ux]; }
      var row, z = z0 + 0.6, up = true; for (row = 0; z + 4.9 < z1 + 0.6 && row < 40; row++) { for (var x = x0 + 0.5; x + 2.5 < x1 - 0.1; x += 2.5) { if (!inn(x + 0.2, z + 0.4) || !inn(x + 2.3, z + 0.4) || !inn(x + 0.2, z + 4.5) || !inn(x + 2.3, z + 4.5)) continue; var c = W(x + 1.25, z + 2.45); if (S.house(c[0], c[1], 0.8) || UP.clear(c[0], c[1])) continue; col = COL.line; mat = 4; var t = tile(c[0], c[1]); quad(t, W(x - 0.06, z + 4.9), W(x + 0.06, z + 4.9), W(x + 0.06, z), W(x - 0.06, z)); quad(t, W(x + 2.44, z + 4.9), W(x + 2.56, z + 4.9), W(x + 2.56, z), W(x + 2.44, z)); UP.LOTS.push([c[0], c[1], Math.atan2(-uz, ux) + (up ? 0 : PI)]); } z += up ? 4.9 + 5.6 : 4.9 + 0.1; up = !up; }
    }
    return Object.keys(T).map(function (k) { var t = T[k], n = t.n, B = new ArrayBuffer(n * 12), s = new Int16Array(B), u = new Uint8Array(B), V = t.V, i, m = 0; for (i = 0; i < n; i++) { s[i * 6] = V[i * 8]; s[i * 6 + 1] = V[i * 8 + 1]; s[i * 6 + 2] = V[i * 8 + 2]; s[i * 6 + 3] = V[i * 8 + 3]; u[i * 12 + 8] = V[i * 8 + 4]; u[i * 12 + 9] = V[i * 8 + 5]; u[i * 12 + 10] = V[i * 8 + 6]; u[i * 12 + 11] = V[i * 8 + 7]; m = Math.max(m, Math.abs(V[i * 8]), Math.abs(V[i * 8 + 2])); } return { x: t.x, z: t.z, r: m / U * 1.42, n: n, B: B, I: n > 65535 ? new Uint32Array(t.I) : new Uint16Array(t.I) }; });
  };
  // 点 (x, z) が、線路と ちがう向きの道の上にあるか
  function crossing(r) {
    var C = 24, H = {}, i, j; for (i = 0; i < r.n; i++) { if (r.c[i] > 6) continue; for (j = r.s[i] + 1; j < r.s[i + 1]; j++) { var ax = r.P[2 * j - 2], az = r.P[2 * j - 1], bx = r.P[2 * j], bz = r.P[2 * j + 1], n = Math.max(1, Math.ceil(Math.hypot(bx - ax, bz - az) / 12)), k; for (k = 0; k <= n; k++) { var c = Math.floor((ax + (bx - ax) * k / n) / C) * 4096 + Math.floor((az + (bz - az) * k / n) / C), l = H[c] || (H[c] = []); if (l[l.length - 1] !== j || l[l.length - 2] !== i) l.push(i, j); } } }
    return function (x, z, dx, dz) { var a = Math.floor(x / C), b = Math.floor(z / C), p, q, L, k; for (p = a - 1; p <= a + 1; p++) for (q = b - 1; q <= b + 1; q++) { L = H[p * 4096 + q]; if (!L) continue; for (k = 0; k < L.length; k += 2) { var i = L[k], j = L[k + 1], ax = r.P[2 * j - 2], az = r.P[2 * j - 1], ux = r.P[2 * j] - ax, uz = r.P[2 * j + 1] - az, l = Math.hypot(ux, uz) || 1; ux /= l; uz /= l; if (Math.abs(ux * dx + uz * dz) > 0.82) continue; var t = (x - ax) * ux + (z - az) * uz, e = -(x - ax) * uz + (z - az) * ux; if (t > -1 && t < l + 1 && e < r.a[i] + 0.8 && e > -r.b[i] - 0.8) return true; } } return false; };
  }
})(typeof window !== 'undefined' ? window : globalThis);

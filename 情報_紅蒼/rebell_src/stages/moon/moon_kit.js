// 志布志「紅い月へ」: 立体を組み立てる道具。船・敵・要塞・岩は、ぜんぶこれで作る（外の 3D データは使わない）。
//   var K = MOON.Kit(); K.mat({...}); K.box(...); K.loft(...); … K.build() → GPU へ送る形（位置・法線・色と陰り・材質）
//   材質 { c: '#rrggbb', m: 金属 0〜1, r: ざらつき 0〜1, e: 光る 0〜1, p: もよう（下の PAT） }
(function (root) {
  'use strict';
  var M = root.MOON, V = M.v, PI = Math.PI, TAU = PI * 2;
  M.PAT = { none: 0, panel: 1, fine: 2, window: 3, rock: 4, glass: 5, strip: 6, grill: 7, cloth: 8, heat: 9, tile: 10, ice: 11, hazard: 12 };
  function hex(c) { if (typeof c !== 'string') return c; var n = parseInt(c.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }

  M.Kit = function () {
    var P = [], T = [], MT = [], cur = 0, st = [], X = null, flip = false, aoK = 1;      // P = 頂点、T = [a, b, c, 材質, 陰り]
    var K = { P: P, T: T, MT: MT };
    K.mat = function (o) { MT.push({ c: hex(o.c || '#888888'), m: o.m === undefined ? 0.8 : o.m, r: o.r === undefined ? 0.4 : o.r, e: o.e === undefined ? (o.p === 4 ? 0.5 : 0) : o.e, p: o.p || 0 }); cur = MT.length - 1; return cur; };
    K.use = function (i) { cur = i; return K; };
    K.ao = function (v) { aoK = v; return K; };
    // ---- 置く場所と向き（重ねがけ）
    function apply(p) { if (!X) return [p[0], p[1], p[2]]; return [X[0] * p[0] + X[1] * p[1] + X[2] * p[2] + X[3], X[4] * p[0] + X[5] * p[1] + X[6] * p[2] + X[7], X[8] * p[0] + X[9] * p[1] + X[10] * p[2] + X[11]]; }
    function comb(a, b) { if (!a) return b; var o = [], i, j; for (i = 0; i < 3; i++) for (j = 0; j < 4; j++) o[i * 4 + j] = a[i * 4] * b[j] + a[i * 4 + 1] * b[4 + j] + a[i * 4 + 2] * b[8 + j] + (j === 3 ? a[i * 4 + 3] : 0); return o; }
    K.at = function (x, y, z, o, fn) {      // o = { yaw, pitch, roll, s, sx, sy, sz }
      if (typeof o === 'function') { fn = o; o = {}; }
      var b = M.basis(o.yaw || 0, o.pitch || 0, o.roll || 0), sx = (o.sx || 1) * (o.s || 1), sy = (o.sy || 1) * (o.s || 1), sz = (o.sz || 1) * (o.s || 1);
      st.push([X, flip]); X = comb(X, [b.r[0] * sx, b.u[0] * sy, b.f[0] * sz, x, b.r[1] * sx, b.u[1] * sy, b.f[1] * sz, y, b.r[2] * sx, b.u[2] * sy, b.f[2] * sz, z]); if (sx * sy * sz < 0) flip = !flip;
      fn(); var q = st.pop(); X = q[0]; flip = q[1]; return K;
    };
    K.mirror = function (fn) { fn(1); st.push([X, flip]); X = comb(X, [-1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0]); flip = !flip; fn(-1); var q = st.pop(); X = q[0]; flip = q[1]; return K; };      // 左右対称に 2 つ
    K.spin = function (n, fn, axis) { for (var i = 0; i < n; i++) { var a = i / n * TAU, o = axis === 'y' ? { yaw: a } : axis === 'x' ? { pitch: a } : { roll: a }; K.at(0, 0, 0, o, fn.bind(null, i)); } return K; };      // 軸のまわりに n こ
    // ---- 面
    function pt(p) { P.push(apply(p)); return P.length - 1; }
    function tri(a, b, c) { if (flip) T.push([a, c, b, cur, aoK]); else T.push([a, b, c, cur, aoK]); }
    K.tri = function (a, b, c) { tri(pt(a), pt(b), pt(c)); return K; };
    K.quad = function (a, b, c, d) { var i = pt(a), j = pt(b), k = pt(c), l = pt(d); tri(i, j, k); tri(i, k, l); return K; };
    // ふちどり（輪を重ねた形）。rings = [[p, p, …], …]。となり合う輪を面でつなぐ。中心から外を向くように自動で裏表をそろえる
    K.loft = function (rings, o) {
      o = o || {}; var n = rings[0].length, m = rings.length, id = rings.map(function (r) { return r.map(pt); }), i, j, closed = o.open ? 0 : 1, start = T.length, c = [0, 0, 0], k = 0;
      for (i = 0; i < m; i++) for (j = 0; j < n; j++) { var q = P[id[i][j]]; c[0] += q[0]; c[1] += q[1]; c[2] += q[2]; k++; } c = V.mul(c, 1 / k);
      for (i = 0; i < m - 1; i++) for (j = 0; j < n - 1 + closed; j++) { var j1 = (j + 1) % n, a = id[i][j], b = id[i][j1], d = id[i + 1][j1], e = id[i + 1][j]; T.push([a, b, d, cur, aoK]); T.push([a, d, e, cur, aoK]); }
      function cap(r) { var p = [0, 0, 0], x; for (x = 0; x < n; x++) p = V.add(p, P[r[x]]); P.push(V.mul(p, 1 / n)); var ci = P.length - 1; for (x = 0; x < n; x++) T.push([ci, r[x], r[(x + 1) % n], cur, aoK]); }
      if (o.cap0 !== false && !o.open) cap(id[0]); if (o.cap1 !== false && !o.open) cap(id[m - 1]);
      if (!o.keep) fixOut(start, o.c ? apply(o.c) : c, o.inside, rings, id, m, n); return K;
    };
    // 裏表をそろえる: 面の中心が、形の中心（細長い形は、その輪の中心の線）から見て外を向くように
    function fixOut(start, c, inside, rings, id, m, n) {
      var cen = null, i; if (id) cen = id.map(function (r) { var p = [0, 0, 0]; r.forEach(function (q) { p = V.add(p, P[q]); }); return V.mul(p, 1 / r.length); });
      for (i = start; i < T.length; i++) {
        var t = T[i], a = P[t[0]], b = P[t[1]], d = P[t[2]], nn = V.cross(V.sub(b, a), V.sub(d, a)), f = [(a[0] + b[0] + d[0]) / 3, (a[1] + b[1] + d[1]) / 3, (a[2] + b[2] + d[2]) / 3], ref = c;
        if (cen && i - start < (m - 1) * n * 2) { var s = Math.floor((i - start) / (n * 2)); ref = V.mul(V.add(cen[Math.min(m - 1, s)], cen[Math.min(m - 1, s + 1)]), 0.5); }
        var w = V.dot(nn, V.sub(f, ref)); if (inside ? w > 0 : w < 0) { t[1] = t[1] ^ t[2]; t[2] = t[1] ^ t[2]; t[1] = t[1] ^ t[2]; }
      }
    }
    // 箱。b = 角を落とす幅、t = 前の面をせばめる割合（1 = 同じ。[x, y] でも）、sh = 前の面をずらす量 [x, y]
    K.box = function (x, y, z, sx, sy, sz, o) {
      o = o || {}; var hx = sx / 2, hy = sy / 2, hz = sz / 2, b = Math.min(o.b || 0, hx * 0.9, hy * 0.9, hz * 0.9), tx = 1, ty = 1, sh = o.sh || [0, 0]; if (o.t !== undefined) { if (o.t.length) { tx = o.t[0]; ty = o.t[1]; } else tx = ty = o.t; }
      function ring(zz, ins, k) { var kx = 1 + (tx - 1) * k, ky = 1 + (ty - 1) * k, ax = (hx - ins) * kx, ay = (hy - ins) * ky, c = b ? Math.min(b, ax * 0.9, ay * 0.9) : 0, ox = x + sh[0] * k, oy = y + sh[1] * k; if (!b) return [[ox - ax, oy - ay, zz], [ox + ax, oy - ay, zz], [ox + ax, oy + ay, zz], [ox - ax, oy + ay, zz]]; return [[ox - ax + c, oy - ay, zz], [ox + ax - c, oy - ay, zz], [ox + ax, oy - ay + c, zz], [ox + ax, oy + ay - c, zz], [ox + ax - c, oy + ay, zz], [ox - ax + c, oy + ay, zz], [ox - ax, oy + ay - c, zz], [ox - ax, oy - ay + c, zz]]; }
      var R = b ? [ring(z - hz, b, 0), ring(z - hz + b, 0, b / sz), ring(z + hz - b, 0, 1 - b / sz), ring(z + hz, b, 1)] : [ring(z - hz, 0, 0), ring(z + hz, 0, 1)];
      return K.loft(R, o);
    };
    // 円柱・円すい（前後の向き）。r0 = うしろの半径、r1 = 前の半径。o.ax = 'x' | 'y' で向きを変える
    K.cyl = function (x, y, z, r0, r1, len, seg, o) {
      o = o || {}; seg = seg || 16; var a = [], b = [], i, w, c, s; for (i = 0; i < seg; i++) { w = (i + (o.ph || 0)) / seg * TAU; c = Math.cos(w); s = Math.sin(w); a.push(ax(c * r0, s * r0 * (o.k || 1), -len / 2)); b.push(ax(c * r1, s * r1 * (o.k || 1), len / 2)); }
      function ax(p, q, r) { return o.ax === 'x' ? [x + r, y + q, z + p] : o.ax === 'y' ? [x + p, y + r, z + q] : [x + p, y + q, z + r]; }
      return K.loft([a, b], o);
    };
    // 回転体。pr = [[z, 半径], …]（うしろから前へ）
    K.lathe = function (x, y, z, pr, seg, o) {
      o = o || {}; seg = seg || 16; return K.loft(pr.map(function (q) { var a = [], i, w, c, s; for (i = 0; i < seg; i++) { w = (i + (o.ph || 0)) / seg * TAU; c = Math.cos(w) * q[1]; s = Math.sin(w) * q[1] * (o.k || 1); a.push(o.ax === 'x' ? [x + q[0], y + s, z + c] : o.ax === 'y' ? [x + c, y + q[0], z + s] : [x + c, y + s, z + q[0]]); } return a; }), o);
    };
    // 輪（まるい管を輪にした形）。前を向く輪
    K.torus = function (x, y, z, R, r, seg, seg2, o) {
      o = o || {}; seg = seg || 24; seg2 = seg2 || 8; var a0 = o.a0 || 0, a1 = o.a1 === undefined ? TAU : o.a1, full = Math.abs(a1 - a0 - TAU) < 1e-6, id = [], i, j, ry = o.ry || r;
      for (i = 0; i <= seg; i++) { var w = a0 + (a1 - a0) * i / seg, c = Math.cos(w), s = Math.sin(w), q = []; for (j = 0; j < seg2; j++) { var e = (j + (o.ph || 0)) / seg2 * TAU, rr = R + Math.cos(e) * r, zz = Math.sin(e) * ry; q.push(pt([x + c * rr, y + s * rr, z + zz])); } id.push(q); }
      for (i = 0; i < seg; i++) for (j = 0; j < seg2; j++) { var j1 = (j + 1) % seg2; tri(id[i][j], id[i + 1][j], id[i + 1][j1]); tri(id[i][j], id[i + 1][j1], id[i][j1]); }
      if (!full) [id[0], id[seg]].forEach(function (r2, n2) { for (j = 1; j < seg2 - 1; j++) if (n2) tri(r2[0], r2[j], r2[j + 1]); else tri(r2[0], r2[j + 1], r2[j]); });
      return K;
    };
    K.sph = function (x, y, z, r, seg, o) { o = o || {}; seg = seg || 14; var pr = [], i, n = Math.max(4, Math.round(seg / 2)); for (i = 0; i <= n; i++) { var a = -PI / 2 + PI * i / n; pr.push([Math.sin(a) * r * (o.kz || 1), Math.max(0.0001, Math.cos(a) * r)]); } return K.lathe(x, y, z, pr, seg, { cap0: false, cap1: false, k: o.k, ax: o.ax }); };
    // 翼: 付け根と先の断面をつなぐ。各 { x, y, z0 うしろ, z1 前, h 厚み }。断面は前とうしろがとがった形
    K.wing = function (secs, o) {
      o = o || {}; var S = secs.map(function (q) { var l = q.z1 - q.z0, h = q.h / 2, z = q.z0; return [[q.x, q.y, z], [q.x, q.y + h * 0.7, z + l * 0.2], [q.x, q.y + h, z + l * 0.55], [q.x, q.y + h * 0.6, z + l * 0.85], [q.x, q.y, z + l], [q.x, q.y - h * 0.6, z + l * 0.85], [q.x, q.y - h, z + l * 0.55], [q.x, q.y - h * 0.7, z + l * 0.2]]; });
      return K.loft(S, o);
    };
    // 平たい板（多角形を押し出す）。poly = [[a, b], …]、plane = 'xz' | 'xy' | 'yz'、d0〜d1 = 厚みの向きの場所
    K.plate = function (poly, plane, d0, d1, o) {
      o = o || {}; function q(p, d) { return plane === 'xz' ? [p[0], d, p[1]] : plane === 'xy' ? [p[0], p[1], d] : [d, p[0], p[1]]; }
      var b = o.b || 0, c = [0, 0]; poly.forEach(function (p) { c[0] += p[0] / poly.length; c[1] += p[1] / poly.length; });
      function sh(k) { return poly.map(function (p) { var dx = p[0] - c[0], dy = p[1] - c[1], l = Math.sqrt(dx * dx + dy * dy) || 1; return [p[0] - dx / l * k, p[1] - dy / l * k]; }); }
      var R = b ? [sh(b).map(function (p) { return q(p, d0); }), poly.map(function (p) { return q(p, d0 + Math.sign(d1 - d0) * b); }), poly.map(function (p) { return q(p, d1 - Math.sign(d1 - d0) * b); }), sh(b).map(function (p) { return q(p, d1); })] : [poly.map(function (p) { return q(p, d0); }), poly.map(function (p) { return q(p, d1); })];
      return K.loft(R, o);
    };
    K.pipe = function (pts, r, seg) {      // 管
      seg = seg || 6; var R = pts.map(function (p, i) { var a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], B = M.look(V.sub(b, a), Math.abs(V.norm(V.sub(b, a))[1]) > 0.95 ? [0, 0, 1] : [0, 1, 0]), q = [], k; for (k = 0; k < seg; k++) { var w = k / seg * TAU; q.push(M.loc(B, p, Math.cos(w) * r, Math.sin(w) * r, 0)); } return q; });
      return K.loft(R);
    };
    // こまかい機械の部品を、面の上にちらす。o0 = すみ、eu・ev = 面の 2 つの辺、h = 高さの上限
    K.greeble = function (o0, eu, ev, n, h, seed, mats) {
      var R = M.rng(seed || 1), nn = V.norm(V.cross(eu, ev)), lu = V.len(eu), lv = V.len(ev), u = V.mul(eu, 1 / lu), v = V.mul(ev, 1 / lv), keep = cur, i;
      for (i = 0; i < n; i++) {
        var w = R.r(0.04, 0.16) * lu, d = R.r(0.04, 0.16) * lv, a = R.r(0, lu - w), b = R.r(0, lv - d), t = R.r(0.25, 1) * h, p = V.add(o0, V.add(V.mul(u, a), V.mul(v, b))), q = 0.88; if (mats) cur = R.pick(mats);
        var A = [p, V.mad(p, u, w), V.mad(V.mad(p, u, w), v, d), V.mad(p, v, d)], c = V.mad(V.mad(p, u, w / 2), v, d / 2), B = A.map(function (s) { return V.mad(V.lerp(c, s, q), nn, t); });
        K.loft([A, B], { cap0: false });
      }
      cur = keep; return K;
    };
    // でこぼこの球（岩）。fn(向き) = 半径
    K.blob = function (div, fn) {
      var t = (1 + Math.sqrt(5)) / 2, vs = [[-1, t, 0], [1, t, 0], [-1, -t, 0], [1, -t, 0], [0, -1, t], [0, 1, t], [0, -1, -t], [0, 1, -t], [t, 0, -1], [t, 0, 1], [-t, 0, -1], [-t, 0, 1]].map(V.norm), fs = [[0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11], [1, 5, 9], [5, 11, 4], [11, 10, 2], [10, 7, 6], [7, 1, 8], [3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9], [4, 9, 5], [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1]], i, mid = {};
      function half(a, b) { var k = a < b ? a + '_' + b : b + '_' + a; if (mid[k] === undefined) { vs.push(V.norm(V.add(vs[a], vs[b]))); mid[k] = vs.length - 1; } return mid[k]; }
      for (i = 0; i < div; i++) { var g = []; fs.forEach(function (f) { var a = half(f[0], f[1]), b = half(f[1], f[2]), c = half(f[2], f[0]); g.push([f[0], a, c], [f[1], b, a], [f[2], c, b], [a, b, c]); }); fs = g; mid = {}; }
      var id = vs.map(function (d) { return pt(V.mul(d, fn(d))); }), s = T.length; fs.forEach(function (f) { T.push([id[f[0]], id[f[1]], id[f[2]], cur, aoK]); }); fixOut(s, apply([0, 0, 0])); return K;
    };

    // ---- できあがり: なめらかな所とかどを見分けて法線を作り、くぼみの陰り（AO）を計算する
    //   o.crease = この角度（度）より急な所は、かどにする。o.ao = false で陰りなし
    K.build = function (o) {
      o = o || {}; var cos = Math.cos((o.crease === undefined ? 38 : o.crease) * PI / 180), nT = T.length, FN = new Float32Array(nT * 3), map = new Map(), i, j, k, lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9], keep = [];
      for (i = 0; i < nT; i++) { var t = T[i], a = P[t[0]], b = P[t[1]], c = P[t[2]], n = V.cross(V.sub(b, a), V.sub(c, a)), l = V.len(n); if (l < 1e-9) continue; keep.push(i); FN[i * 3] = n[0] / l; FN[i * 3 + 1] = n[1] / l; FN[i * 3 + 2] = n[2] / l; }
      function key(p) { return Math.round(p[0] * 512) + ',' + Math.round(p[1] * 512) + ',' + Math.round(p[2] * 512); }
      var ks = P.map(function (p) { for (k = 0; k < 3; k++) { if (p[k] < lo[k]) lo[k] = p[k]; if (p[k] > hi[k]) hi[k] = p[k]; } return key(p); });
      keep.forEach(function (f) { for (k = 0; k < 3; k++) { var q = ks[T[f][k]], s = map.get(q); if (!s) map.set(q, s = []); s.push(f); } });
      var out = new Map(), pos = [], nrm = [], mt = [], ao0 = [], idx = [];
      keep.forEach(function (f) {
        for (k = 0; k < 3; k++) {
          var vi = T[f][k], fs = map.get(ks[vi]), x = 0, y = 0, z = 0, fx = FN[f * 3], fy = FN[f * 3 + 1], fz = FN[f * 3 + 2]; for (j = 0; j < fs.length; j++) { var g = fs[j] * 3; if (FN[g] * fx + FN[g + 1] * fy + FN[g + 2] * fz >= cos) { x += FN[g]; y += FN[g + 1]; z += FN[g + 2]; } }
          var l = Math.sqrt(x * x + y * y + z * z) || 1; x /= l; y /= l; z /= l; var id = ks[vi] + '|' + Math.round(x * 40) + ',' + Math.round(y * 40) + ',' + Math.round(z * 40) + '|' + T[f][3] + '|' + T[f][4], e = out.get(id);
          if (e === undefined) { e = pos.length / 3; out.set(id, e); var p = P[vi]; pos.push(p[0], p[1], p[2]); nrm.push(x, y, z); mt.push(T[f][3]); ao0.push(T[f][4]); }
          idx.push(e);
        }
      });
      var nV = pos.length / 3, AO = o.tone ? pos.filter(function (p, q) { return q % 3 === 0; }).map(function (p, q) { return o.tone(p, pos[q * 3 + 1], pos[q * 3 + 2], nrm[q * 3 + 1]); }) : o.ao === false ? null : bakeAO(pos, nrm, keep, lo, hi), D = new ArrayBuffer(nV * 24), F = new Float32Array(D), B = new Uint8Array(D), S = new Int8Array(D);      // 24 バイト: 位置 12・法線 4・色と陰り 4・材質 4
      for (i = 0; i < nV; i++) {
        var m = MT[mt[i]] || { c: [128, 128, 128], m: 0.5, r: 0.5, e: 0, p: 0 }; F[i * 6] = pos[i * 3]; F[i * 6 + 1] = pos[i * 3 + 1]; F[i * 6 + 2] = pos[i * 3 + 2]; j = i * 24;
        S[j + 12] = Math.round(nrm[i * 3] * 127); S[j + 13] = Math.round(nrm[i * 3 + 1] * 127); S[j + 14] = Math.round(nrm[i * 3 + 2] * 127); S[j + 15] = 0;
        B[j + 16] = m.c[0]; B[j + 17] = m.c[1]; B[j + 18] = m.c[2]; B[j + 19] = Math.round(255 * M.sat((AO ? AO[i] : 1) * ao0[i])); B[j + 20] = Math.round(m.m * 255); B[j + 21] = Math.round(m.r * 255); B[j + 22] = Math.round(m.e * 255); B[j + 23] = m.p;
      }
      return { v: D, i: nV > 65535 ? new Uint32Array(idx) : new Uint16Array(idx), n: idx.length, nv: nV, lo: lo, hi: hi, rad: V.len([Math.max(-lo[0], hi[0]), Math.max(-lo[1], hi[1]), Math.max(-lo[2], hi[2])]), pan: o.pan || 1 };
    };
    // くぼみの陰り: 形をあらい升目に写し、頂点から半球に光線を出して、近くに何かある割合だけ暗くする
    function bakeAO(pos, nrm, keep, lo, hi) {
      var size = Math.max(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) || 1, N = 56, h = size / N, nx = Math.ceil((hi[0] - lo[0]) / h) + 3, ny = Math.ceil((hi[1] - lo[1]) / h) + 3, nz = Math.ceil((hi[2] - lo[2]) / h) + 3, G = new Uint8Array(nx * ny * nz), i, j, k;
      function put(p) { var x = Math.floor((p[0] - lo[0]) / h) + 1, y = Math.floor((p[1] - lo[1]) / h) + 1, z = Math.floor((p[2] - lo[2]) / h) + 1; G[x + nx * (y + ny * z)] = 1; }
      keep.forEach(function (f) { var a = P[T[f][0]], b = P[T[f][1]], c = P[T[f][2]], e = Math.max(V.dist(a, b), V.dist(b, c), V.dist(c, a)), n = Math.min(60, Math.ceil(e / h * 1.4)); for (i = 0; i <= n; i++) for (j = 0; j <= n - i; j++) { var u = i / (n || 1), v = j / (n || 1), w = 1 - u - v; put([a[0] * w + b[0] * u + c[0] * v, a[1] * w + b[1] * u + c[1] * v, a[2] * w + b[2] * u + c[2] * v]); } });
      var D = [], nD = 26; for (i = 0; i < nD; i++) { var y = 1 - (i + 0.5) / nD * 2, r = Math.sqrt(1 - y * y), a = i * 2.39996323; D.push([Math.cos(a) * r, y, Math.sin(a) * r]); }
      var nV = pos.length / 3, A = new Float32Array(nV), step = 9;
      for (i = 0; i < nV; i++) {
        var X0 = pos[i * 3], Y0 = pos[i * 3 + 1], Z0 = pos[i * 3 + 2], a0 = nrm[i * 3], a1 = nrm[i * 3 + 1], a2 = nrm[i * 3 + 2], sum = 0, tot = 0; X0 = (X0 + a0 * h * 1.75 - lo[0]) / h + 1; Y0 = (Y0 + a1 * h * 1.75 - lo[1]) / h + 1; Z0 = (Z0 + a2 * h * 1.75 - lo[2]) / h + 1;
        for (j = 0; j < nD; j++) {
          var d = D[j], c = d[0] * a0 + d[1] * a1 + d[2] * a2; if (c < 0.12) continue; tot += c;
          for (k = 1; k <= step; k++) { var x = Math.floor(X0 + d[0] * k), yy = Math.floor(Y0 + d[1] * k), z = Math.floor(Z0 + d[2] * k); if (x < 0 || yy < 0 || z < 0 || x >= nx || yy >= ny || z >= nz) break; if (G[x + nx * (yy + ny * z)]) { sum += c * (1 - (k - 1) / step); break; } }
        }
        A[i] = 1 - 0.86 * (tot ? sum / tot : 0);
      }
      return A;
    }
    return K;
  };
})(typeof window !== 'undefined' ? window : globalThis);

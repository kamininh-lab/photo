// 自然の物の形：もこもこの雲の足場・虹・てっぺんの島（大きなクスノキ・草むら・花・灯り）。up_shape.js のあとに読む（同じ名前の形を、ここの物に差しかえる）
//   UP.blob = 丸いかたまりを、なめらかにつないだ 1 つの面にする（式で書いた立体から、面を作る）
(function (G) {
  'use strict';
  var UP = G.UP, PI = Math.PI, TAU = PI * 2, X = UP.SHAPE, D = UP.drawKit, S = D.S, cl = UP.cl, sm = UP.sm, lerp = UP.lerp;
  function k3(c, k) { return [c[0] * k, c[1] * k, c[2] * k]; }
  function mx(a, b, t) { return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; }

  // ================= 絵 =================
  // 木の皮：たての深いみぞ
  D.add('barkb', 1.6, 1.9, function (g, r) {
    var i, j; D.fill(g, '#8f7460'); for (i = 0; i < 46; i++) { var x = (i + 0.5) / 46 * S, w = 5 + r() * 9, p = r() * 6; g.strokeStyle = ['rgba(48,32,26,0.62)', 'rgba(188,160,134,0.42)', 'rgba(74,52,42,0.50)'][i % 3]; g.lineWidth = w; [-S, 0, S].forEach(function (o) { g.beginPath(); for (j = 0; j <= 16; j++) { var y = j / 16 * S, q = x + o + Math.sin(j / 16 * TAU * 2 + p) * 9 + Math.sin(j / 16 * TAU * 5 + p * 2) * 4; g[j ? 'lineTo' : 'moveTo'](q, y); } g.stroke(); }); }
    for (i = 0; i < 70; i++) { g.fillStyle = i % 2 ? 'rgba(40,26,20,0.40)' : 'rgba(206,180,150,0.26)'; g.fillRect(r() * S, r() * S, 10 + r() * 22, 2 + r() * 3); } for (i = 0; i < 26; i++) D.disc(g, 'rgba(120,150,96,0.22)', r() * S, r() * S, 8 + r() * 22); D.grain(g, 0.30, 0.42);
  });
  // 虹：なめらかにうつる七色（よこ = 色、たて = 光のすじ）
  D.add('niji', 1, 2.4, function (g, r) {
    var C = [[255, 92, 112], [255, 150, 84], [255, 226, 104], [128, 236, 140], [96, 206, 255], [118, 134, 255], [206, 134, 255]], i, G0 = g.createLinearGradient(0, 0, S, 0); for (i = 0; i < 7; i++) G0.addColorStop(0.06 + 0.88 * i / 6, 'rgb(' + C[i] + ')'); g.fillStyle = G0; g.fillRect(0, 0, S, S);
    for (i = 0; i < 40; i++) { var x = (0.08 + 0.84 * r()) * S, w = 4 + r() * 22, a = 0.05 + r() * 0.13, q = g.createLinearGradient(x - w, 0, x + w, 0); q.addColorStop(0, 'rgba(255,255,255,0)'); q.addColorStop(0.5, 'rgba(255,255,255,' + a.toFixed(3) + ')'); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.fillRect(x - w, 0, w * 2, S); }
    for (i = 0; i < 90; i++) { x = (0.12 + 0.76 * r()) * S; var y = r() * S, k = 1 + r() * 3.2; D.disc(g, 'rgba(255,255,255,0.10)', x, y, k * 3); D.disc(g, 'rgba(255,255,255,0.85)', x, y, k); }
  });
  // しげみ：クスノキの葉のたば（すきまは、ぬけている）
  D.add('habo', 1, 1, function (g, r) {
    var i, j; g.clearRect(0, 0, S, S); function leaf(x, y, a, l, c, d) { g.save(); g.translate(x, y); g.rotate(a); g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(l * 0.34, -l * 0.30, l * 0.78, -l * 0.22, l, 0); g.bezierCurveTo(l * 0.78, l * 0.22, l * 0.34, l * 0.30, 0, 0); g.fillStyle = c; g.fill(); g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(l * 0.34, -l * 0.30, l * 0.78, -l * 0.22, l, 0); g.lineTo(0, 0); g.fillStyle = d; g.fill(); g.strokeStyle = 'rgba(236,255,190,0.75)'; g.lineWidth = 2; g.beginPath(); g.moveTo(l * 0.04, 0); g.lineTo(l * 0.9, 0); g.stroke(); g.restore(); }
    for (i = 0; i < 74; i++) { var t = i / 74, q = (1 - t) * S * 0.35 + r() * 26, a = i * 2.399 + r() * 0.5, x = S / 2 + Math.cos(a) * q, y = S / 2 + Math.sin(a) * q, k = 0.52 + 0.48 * t, v = r(); leaf(x, y, a + (r() - 0.5) * 1.3, 62 + r() * 40, 'rgb(' + [Math.round((92 + 70 * v) * k), Math.round((178 + 46 * v) * k), Math.round((74 + 20 * v) * k)] + ')', 'rgba(20,60,40,0.22)'); }
  });
  // 大根の葉：まん中のすじから、ふぞろいの葉が左右に出る
  D.add('dleaf', 1, 1, function (g, r) {
    var i; g.clearRect(0, 0, S, S); function lobe(y, s, l, h, c) { g.beginPath(); g.moveTo(S / 2, y + h * 0.5); g.quadraticCurveTo(S / 2 + s * l * 0.5, y + h * 0.75, S / 2 + s * l, y - h * 0.15); g.quadraticCurveTo(S / 2 + s * l * 0.62, y - h * 0.62, S / 2, y - h * 0.45); g.closePath(); g.fillStyle = c; g.fill(); g.strokeStyle = 'rgba(226,250,190,0.65)'; g.lineWidth = 4; g.beginPath(); g.moveTo(S / 2, y); g.quadraticCurveTo(S / 2 + s * l * 0.5, y + h * 0.1, S / 2 + s * l * 0.86, y - h * 0.12); g.stroke(); }
    for (i = 0; i < 15; i++) { var t = i / 14, y = S * (0.86 - 0.74 * t), l = S * (0.13 + 0.33 * Math.sin(Math.pow(t, 0.8) * 2.7)) * (0.86 + 0.24 * r()), k = 0.80 + 0.32 * r(); lobe(y, i % 2 ? 1 : -1, l, 92, 'rgb(' + [Math.round(64 * k + 30 * t), Math.round(158 * k + 24 * t), Math.round(66 * k)] + ')'); lobe(y - 18, i % 2 ? -1 : 1, l * 0.94, 84, 'rgb(' + [Math.round(78 * k + 30 * t), Math.round(176 * k + 20 * t), Math.round(72 * k)] + ')'); }
    g.beginPath(); g.ellipse(S / 2, S * 0.13, 58, 62, 0, 0, TAU); g.fillStyle = '#6fc258'; g.fill(); g.fillStyle = D.lin(g, 0, S, 0, 0, [[0, '#f2fbe0'], [0.5, '#cdeeab'], [1, '#93d471']]); g.beginPath(); g.moveTo(S / 2 - 24, S); g.lineTo(S / 2 - 5, S * 0.10); g.lineTo(S / 2 + 5, S * 0.10); g.lineTo(S / 2 + 24, S); g.closePath(); g.fill();
  });
  // 草むら：下から生える細い葉（すきまは、ぬけている）
  D.add('kusab', 1, 1, function (g, r) {
    g.clearRect(0, 0, S, S); for (var i = 0; i < 64; i++) { var t = i / 64, x = S * (0.10 + 0.80 * r()), h = S * (0.40 + 0.56 * r()) * (1 - 0.35 * Math.abs(x / S - 0.5) * 2), b = (r() - 0.5) * 150 + (x - S / 2) * 0.35, w = 9 + r() * 10, k = 0.76 + 0.24 * t, v = r(); g.beginPath(); g.moveTo(x - w / 2, S); g.quadraticCurveTo(x - w * 0.3 + b * 0.2, S - h * 0.6, x + b, S - h); g.quadraticCurveTo(x + w * 0.7 + b * 0.2, S - h * 0.55, x + w / 2, S); g.closePath(); g.fillStyle = D.lin(g, 0, S, 0, S - h, [[0, 'rgb(' + [Math.round(74 * k), Math.round(160 * k), Math.round(72 * k)] + ')'], [1, 'rgb(' + [Math.round((168 + 60 * v) * k), Math.round(244 * k), Math.round((112 + 24 * v) * k)] + ')']]); g.fill(); }
  });
  // 花のたば：草の間に、小さな花（紅・蒼・白）
  D.add('hanab', 1, 1, function (g, r) {
    var i, j; g.clearRect(0, 0, S, S); for (i = 0; i < 26; i++) { var x = S * (0.14 + 0.72 * r()), h = S * (0.30 + 0.34 * r()), b = (r() - 0.5) * 90; g.strokeStyle = i % 2 ? '#4f9a52' : '#3b7f49'; g.lineWidth = 7; g.beginPath(); g.moveTo(x, S); g.quadraticCurveTo(x + b * 0.2, S - h * 0.6, x + b, S - h); g.stroke(); }
    for (i = 0; i < 11; i++) { x = S * (0.16 + 0.68 * ((i * 0.618) % 1)); var y = S * (0.16 + 0.42 * r()), R = 30 + r() * 16, c = [['#ff7f9e', '#ffc2d0'], ['#7fc4ff', '#d2ecff'], ['#fff8ec', '#ffffff'], ['#c9a2ff', '#eadcff']][i % 4]; g.strokeStyle = '#4f9a52'; g.lineWidth = 7; g.beginPath(); g.moveTo(x + (r() - 0.5) * 40, S); g.lineTo(x, y); g.stroke(); for (j = 0; j < 5; j++) { var a = j / 5 * TAU + i; g.fillStyle = c[0]; g.beginPath(); g.ellipse(x + Math.cos(a) * R * 0.62, y + Math.sin(a) * R * 0.62, R * 0.60, R * 0.40, a, 0, TAU); g.fill(); g.fillStyle = c[1]; g.beginPath(); g.ellipse(x + Math.cos(a) * R * 0.44, y + Math.sin(a) * R * 0.44, R * 0.36, R * 0.22, a, 0, TAU); g.fill(); } D.disc(g, '#ffc83c', x, y, R * 0.24); D.disc(g, '#fff0a8', x - 2, y - 3, R * 0.12); }
  });
  UP.SWAY0 = UP.MAT.habo.i;      // ここより後の絵は、風でゆれる（habo・kusab・hanab）。ゆれない絵は、この上に足す

  // ================= なめらかにつないだ、かたまり =================
  function smin(a, b, k) { var h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * 0.25; }
  // E = [[x, y, z, rx, ry, rz] …]。o = { k つなぎめのなめらかさ, h 面の細かさ m, top(x, z) = これより上は平らに }
  UP.blob = function (E, o) {
    var k = o.k, h = o.h, i, j, l, x, y, z, B = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9]; E.forEach(function (e) { for (i = 0; i < 3; i++) { B[i] = Math.min(B[i], e[i] - e[3 + i]); B[3 + i] = Math.max(B[3 + i], e[i] + e[3 + i]); } }); if (o.disc) { q = o.disc; B = [Math.min(B[0], -q[0]), Math.min(B[1], q[1]), Math.min(B[2], -q[0]), Math.max(B[3], q[0]), Math.max(B[4], q[2]), Math.max(B[5], q[0])]; } for (i = 0; i < 3; i++) { B[i] -= h * 1.6; B[3 + i] += h * 1.6; }
    // 近いかたまりだけ計算する（遠い物は、はじめの 2 行でとばす）
    var en = E.length, W = new Float64Array(en * 10); E.forEach(function (e, n) { W.set([e[0], e[1], e[2], 1 / e[3], 1 / e[4], 1 / e[5], Math.max(e[3], e[4], e[5]), Math.min(e[3], e[4], e[5])], n * 10); });
    function f(x, y, z) {
      var d = 1e9, n, w, a, b, c, p, q, g; for (n = 0, w = 0; n < en; n++, w += 10) { a = x - W[w]; b = y - W[w + 1]; c = z - W[w + 2]; g = d + k + W[w + 6]; if (n && (g <= 0 || a * a + b * b + c * c > g * g)) continue; a *= W[w + 3]; b *= W[w + 4]; c *= W[w + 5]; p = Math.sqrt(a * a + b * b + c * c); a *= W[w + 3]; b *= W[w + 4]; c *= W[w + 5]; q = Math.sqrt(a * a + b * b + c * c); a = p < 1e-4 ? -W[w + 7] : p * (p - 1) / q; if (d > 1e8) d = a; else { g = k - (a > d ? a - d : d - a); d = (a < d ? a : d) - (g > 0 ? g * g / k * 0.25 : 0); } }
      if (o.disc) { q = o.disc; a = Math.sqrt(x * x + z * z) - q[0] + q[3]; b = Math.abs(y - (q[1] + q[2]) / 2) - (q[2] - q[1]) / 2 + q[3]; c = a > 0 || b > 0 ? Math.hypot(Math.max(a, 0), Math.max(b, 0)) : Math.max(a, b); d = smin(d, c - q[3], k); }
      if (o.top) d = -smin(-d, -(y - o.top(x, z)), 0.06); return d;
    }
    var nx = Math.ceil((B[3] - B[0]) / h), ny = Math.ceil((B[4] - B[1]) / h), nz = Math.ceil((B[5] - B[2]) / h), sx = nx + 1, sy = ny + 1, V = new Float32Array(sx * sy * (nz + 1)), I = new Int32Array(nx * ny * nz).fill(-1), P = [], N = [], A = [], T = [], c, n = 0; for (l = 0; l <= nz; l++) for (j = 0; j <= ny; j++) for (i = 0; i <= nx; i++) V[n++] = f(B[0] + i * h, B[1] + j * h, B[2] + l * h);
    var at = function (i, j, l) { return V[(l * sy + j) * sx + i]; }, ED = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]], q = [];
    for (l = 0; l < nz; l++) for (j = 0; j < ny; j++) for (i = 0; i < nx; i++) {
      var m = 0; for (c = 0; c < 8; c++) { q[c] = at(i + (c & 1), j + (c >> 1 & 1), l + (c >> 2)); if (q[c] < 0) m |= 1 << c; } if (!m || m === 255) continue; x = y = z = 0; n = 0; for (c = 0; c < 12; c++) { var a = ED[c][0], b = ED[c][1]; if ((m >> a & 1) === (m >> b & 1)) continue; var t = q[a] / (q[a] - q[b]); x += (a & 1) + ((b & 1) - (a & 1)) * t; y += (a >> 1 & 1) + ((b >> 1 & 1) - (a >> 1 & 1)) * t; z += (a >> 2) + ((b >> 2) - (a >> 2)) * t; n++; }
      x = B[0] + (i + x / n) * h; y = B[1] + (j + y / n) * h; z = B[2] + (l + z / n) * h; var e = 0.03, gx, gy, gz, d; d = f(x, y, z); gx = f(x + e, y, z) - f(x - e, y, z); gy = f(x, y + e, z) - f(x, y - e, z); gz = f(x, y, z + e) - f(x, y, z - e); var L = Math.sqrt(gx * gx + gy * gy + gz * gz) || 1; gx /= L; gy /= L; gz /= L; d = cl(d, -h * 0.6, h * 0.6); x -= gx * d; y -= gy * d; z -= gz * d;
      var oc = 0, s; for (c = 0; c < 2; c++) { s = c ? 0.62 : 0.20; oc += Math.max(0, s - f(x + gx * s, y + gy * s, z + gz * s)) / s * (c ? 0.72 : 1.05); } I[(l * ny + j) * nx + i] = P.length; P.push([x, y, z]); N.push([gx, gy, gz]); A.push(cl(1 - oc * 0.62, 0, 1));
    }
    function quad(a, b, c, d, s) { if (a < 0 || b < 0 || c < 0 || d < 0) return; if (s) T.push(a, b, c, a, c, d); else T.push(a, c, b, a, d, c); } var id = function (i, j, l) { return I[(l * ny + j) * nx + i]; };
    for (l = 1; l < nz; l++) for (j = 1; j < ny; j++) for (i = 1; i < nx; i++) { var v = at(i, j, l) < 0; if (v !== at(i + 1, j, l) < 0) quad(id(i, j - 1, l - 1), id(i, j, l - 1), id(i, j, l), id(i, j - 1, l), v); if (v !== at(i, j + 1, l) < 0) quad(id(i - 1, j, l - 1), id(i - 1, j, l), id(i, j, l), id(i, j, l - 1), v); if (v !== at(i, j, l + 1) < 0) quad(id(i - 1, j - 1, l), id(i, j - 1, l), id(i, j, l), id(i - 1, j, l), v); }
    return { p: P, n: N, a: A, t: T };
  };
  // かたまりを面としてためる。k 絵・s 大きさ・col(点, 向き, くぼみ) = 色・w 絵 1 枚の長さ m
  UP.putBlob = function (M, q, k, s, col, w, e) { var i = UP.MAT[k].i, n; w = w || 3; for (n = 0; n < q.t.length; n += 3) { var a = q.n[q.t[n]], b = q.n[q.t[n + 1]], c = q.n[q.t[n + 2]], x = Math.abs(a[0] + b[0] + c[0]), y = Math.abs(a[1] + b[1] + c[1]) * 1.15, z = Math.abs(a[2] + b[2] + c[2]), u = x > y && x > z ? 2 : 0, v = y >= x && y >= z ? 2 : 1, l; for (l = 0; l < 3; l++) { var j = q.t[n + l], p = q.p[j]; M.p([p[0] * s, p[1] * s, p[2] * s], q.n[j], p[u] / w + (u ? 0.37 : 0), p[v] / w, i, col(p, q.n[j], q.a[j]), e || 0); } } };

  // ================= 雲の足場 =================
  var CC = {};
  function cloud(r, big, bn) { // 大きさ 0.1 m きざみで 1 回だけ作って、使い回す
    var key = r.toFixed(1) + (big ? 'b' : '') + (bn ? 'p' : ''); if (CC[key]) return CC[key]; var R = UP.rng(Math.round(r * 100) + (bn ? 7 : 0)), n = big ? 15 : 8, i, a, q, d, E = [[0, -r * 0.80, 0, r * 0.66, r * 0.40, r * 0.66]];
    for (i = 0; i < n; i++) { a = i / n * TAU + R() * 0.34; q = r * (big ? 0.19 + 0.13 * R() : 0.31 + 0.13 * R()); d = r * (big ? 0.92 + 0.08 * R() : 0.85 + 0.07 * R()); E.push([Math.sin(a) * d, -q * (0.40 + 0.34 * R()), Math.cos(a) * d, q * 1.05, q * 0.95, q * 1.05]); }
    for (i = 0; i < n + 3; i++) { a = (i + 0.5) / (n + 3) * TAU + R() * 0.4; q = r * (big ? 0.115 + 0.06 * R() : 0.17 + 0.09 * R()); d = r * (big ? 1.03 : 1.04) + q * 0.2; E.push([Math.sin(a) * d, -q * 0.9 - r * 0.46 * R(), Math.cos(a) * d, q, q * 0.92, q]); }
    for (i = 0; i < (big ? 9 : 5); i++) { a = i / (big ? 9 : 5) * TAU + R(); q = r * (big ? 0.24 : 0.36) * (0.8 + 0.4 * R()); d = r * (big ? 0.66 : 0.56); E.push([Math.sin(a) * d, -r * (big ? 0.62 : 0.78) - q * 0.2, Math.cos(a) * d, q, q * 0.84, q]); } E.push([r * 0.12, -r * (big ? 0.95 : 1.12), -r * 0.08, r * 0.34, r * 0.24, r * 0.34]);
    return CC[key] = UP.blob(E, { k: r * (big ? 0.075 : 0.11), h: big ? r * 0.074 : Math.max(0.145, r * 0.108), disc: [r * 0.97, -r * 0.62, 0.16, r * 0.26], top: function (x, z) { var u = Math.hypot(x, z) / r; return 0.075 * sm(0.74, 0.98, u) - 0.010 - 0.55 * r * Math.max(0, u - 1.03); } });
  }
  UP.cloudOf = cloud;
  // 大根：葉は、つけ根から外へたれる（影の絵には入れない）
  X.daikon = function (M, o) { var h = o.h; M.lathe(0, 0, [[0.03, -h - 1.0], [0.10, -h - 0.76], [0.26, -h - 0.46], [0.85, -h + 0.1], [1.34, -h * 0.76], [1.58, -h * 0.52], [1.64, -h * 0.34], [1.58, -h * 0.15], [1.42, -0.06], [1.24, 0]].map(function (p) { var t = sm(-h * 0.42, 0, p[1]); return [p[0], p[1], mx([1.02, 1.01, 0.98], [0.80, 1.0, 0.62], t)]; }), 32, 'daikon', {}); M.disc(0, 0, 0, 1.26, 32, 'daikon', { rep: 1, c: [0.78, 0.98, 0.60], cc: [0.66, 0.90, 0.48] }); M.lathe(0, 0, [[1.06, 0.004], [0.99, 0.004]], 32, 'white', { c: [0.56, 0.80, 0.40] }); M.lathe(0, 0, [[0.62, 0.004], [0.57, 0.004]], 28, 'white', { c: [0.56, 0.80, 0.40] }); };
  X.daikon.leaf = function (M, o) { var i, j, n = 11, R = UP.rng(9), i0 = UP.MAT.dleaf.i, m = 6; for (i = 0; i < n; i++) { var a = i / n * TAU + R() * 0.2, s = Math.sin(a), c = Math.cos(a), l = 1.55 + 0.45 * R(), w = 0.36 + 0.10 * R(), tw = (R() - 0.5) * 0.5, up = 0.22 + 0.24 * R(), rows = []; for (j = 0; j <= m; j++) { var t = j / m, r = 1.02 + l * 0.86 * Math.sin(t * 1.35), y = -0.06 + up * Math.sin(t * PI) * 1.2 - 1.05 * t * t * (0.8 + 0.4 * R()) * l / 2, q = w * (0.75 + 0.25 * t); rows.push([[s * r - c * q, y + tw * q * t, c * r + s * q], [s * r + c * q, y - tw * q * t, c * r - s * q], t]); }
    for (j = 0; j < m; j++) { var A = rows[j], B = rows[j + 1], N = UP.vec.nrm(UP.vec.crs(UP.vec.sub(A[1], A[0]), UP.vec.sub(B[0], A[0]))), g = [0.94, 1.02, 0.86]; if (N[1] < 0) N = [-N[0], -N[1], -N[2]]; N = UP.vec.nrm([N[0], N[1] + 0.5, N[2]]); M.quad(A[0], A[1], B[1], B[0], 'dleaf', { uv: [0, A[2], 1, B[2]], n: N, c: g, e: 0.03 }); M.quad(A[1], A[0], B[0], B[1], 'dleaf', { uv: [1, A[2], 0, B[2]], n: [-N[0], -N[1], -N[2]], c: k3(g, 0.80), e: 0.03 }); } } };
  X.cloud = function (M, o) {
    var r0 = o.r, r = Math.max(0.6, Math.round(r0 * 10) / 10), s = r0 / r, q = cloud(r, o.big, o.bounce), c = o.bounce ? [1.0, 0.86, 0.93] : [1.0, 1.0, 1.02], b = o.bounce ? [0.94, 0.62, 0.82] : [0.74, 0.82, 0.97]; UP.putBlob(M, q, 'cloud', s, function (p, n, a) { var t = sm(-r * 1.1, 0.02, p[1]) * 0.7 + 0.3 * sm(-0.5, 0.6, n[1]); return k3(mx(b, c, t), 0.80 + 0.20 * a); }, 3);
    if (o.bounce) { r = r0; M.lathe(0, 0, [[r * 0.60, 0.012], [r * 0.48, 0.014]], 32, 'white', { c: [1.0, 0.46, 0.72], e: 0.4 }); M.lathe(0, 0, [[r * 0.34, 0.012], [r * 0.24, 0.014]], 26, 'white', { c: [1.0, 0.46, 0.72], e: 0.4 }); }
  };

  // ================= 虹の橋 =================
  X.niji = function (M, o) {
    var n = 40, w = o.w / 2, i, j, i0 = UP.MAT.niji.i, H = function (u) { return o.arc * 4 * u * (1 - u) + o.rise * u; }, Q = [[-w, -0.12, -1, 0.05, 0.055], [-w + 0.03, -0.035, -0.8, 0.6, 0.06], [-w + 0.10, 0, -0.2, 1, 0.075], [0, 0, 0, 1, 0.5], [w - 0.10, 0, 0.2, 1, 0.925], [w - 0.03, -0.035, 0.8, 0.6, 0.94], [w, -0.12, 1, 0.05, 0.945], [w - 0.06, -0.21, 0.6, -0.8, 0.94], [w - 0.20, -0.25, 0, -1, 0.88], [-w + 0.20, -0.25, 0, -1, 0.12], [-w + 0.06, -0.21, -0.6, -0.8, 0.06], [-w, -0.12, -1, 0.05, 0.055]];
    function at(i, q) { var u = i / n, z = -o.d / 2 + o.d * u, d = o.d / n, k = H(Math.min(1, u + 0.5 / n)) - H(Math.max(0, u - 0.5 / n)), l = Math.hypot(d, k), N = UP.vec.nrm([q[2], q[3] * d / l, -q[3] * k / l]); return [[q[0], H(u) + q[1], z], N, q[4], u * o.d / 2.4]; }
    for (i = 0; i < n; i++) for (j = 0; j < Q.length - 1; j++) { var a = at(i, Q[j]), b = at(i, Q[j + 1]), c = at(i + 1, Q[j + 1]), d = at(i + 1, Q[j]), top = j >= 1 && j <= 4, e = top ? 0.30 : j >= 7 && j <= 9 ? 0.34 : 0.62; [a, b, c, a, c, d].forEach(function (p) { M.p(p[0], p[1], p[2], p[3], i0, top ? [0.92, 0.92, 0.92] : [1, 1, 1], e); }); }
  };
  // 星をつなぐ線：まん中だけが光る、ガラスの板
  X.line = function (M, o) {
    var d = o.d / 2, i; M.box(-0.31, -0.10, -d, 0.31, 0, d, { s: 'star', t: 'white', c: [0.34, 0.52, 0.86], ct: [0.58, 0.76, 1.0], e: 0.22, et: 0.16, bev: 0.03 }); M.box(-0.035, 0.001, -d, 0.035, 0.006, d, { s: 'white', c: [0.86, 0.95, 1.0], no: 'bxz', e: 0.72 }); [-0.27, 0.27].forEach(function (x) { M.box(x - 0.012, 0.001, -d, x + 0.012, 0.004, d, { s: 'white', c: [0.70, 0.88, 1.0], no: 'bxz', e: 0.50 }); });
    [-d, d].forEach(function (z) { M.puff(0, -0.06, z, 0.25, 0.20, 0.25, 'white', { nu: 12, nv: 8, c: [0.86, 0.94, 1.0], e: 0.62, flat: 0.01 }); }); for (i = 1; i < Math.floor(o.d); i++) M.quad([-0.10, 0.007, -d + i + 0.10], [0.10, 0.007, -d + i + 0.10], [0.10, 0.007, -d + i - 0.10], [-0.10, 0.007, -d + i - 0.10], 'star', { uv: [0, 0, 1, 1], c: [0.9, 0.97, 1.0], e: 0.5 });
  };

  // ================= てっぺんの島 =================
  var TX = -3.2, TZ = -2.6;      // クスノキの場所（当たりは up_kit.js の island）
  // 札を 1 まい（おもて・うら）。p まん中下・u よこの向き・v たての向き・n 光の向き・c 色（下・上）
  function card(M, p, u, v, w, h, k, n, cb, c, e) { var a = [p[0] - u[0] * w / 2, p[1] - u[1] * w / 2, p[2] - u[2] * w / 2], b = [p[0] + u[0] * w / 2, p[1] + u[1] * w / 2, p[2] + u[2] * w / 2], q = [b[0] + v[0] * h, b[1] + v[1] * h, b[2] + v[2] * h], t = [a[0] + v[0] * h, a[1] + v[1] * h, a[2] + v[2] * h], o = { uv: [0, 0, 1, 1], n: n, c: c, cb: cb, e: e || 0 }; M.quad(a, b, q, t, k, o); M.quad(b, a, t, q, k, { uv: [1, 0, 0, 1], n: n, c: c, cb: cb, e: e || 0 }); }
  UP.card = card;
  // こずえ：丸いかたまりの列 E（[x, y, z, 横, たて]）の表に、葉のたばをはる
  function leaves(M, E, num, size, seed, C) {
    var R = UP.rng(seed), n = Math.round(num / E.length), i, V = UP.vec, cx = 0, cy = 0, cz = 0, y0 = 1e9, y1 = -1e9; E.forEach(function (e) { cx += e[0] / E.length; cy += e[1] / E.length; cz += e[2] / E.length; y0 = Math.min(y0, e[1] - e[4]); y1 = Math.max(y1, e[1] + e[4]); });
    E.forEach(function (e, ei) { for (i = 0; i < n; i++) { var y = 1 - 2 * (i + 0.5) / n, q = Math.sqrt(1 - y * y), a = i * 2.39996 + ei, d = [Math.sin(a) * q, y, Math.cos(a) * q], p = [e[0] + d[0] * e[3], e[1] + d[1] * e[4], e[2] + d[2] * e[3]], hid = E.some(function (f, k) { return k !== ei && Math.pow((p[0] - f[0]) / f[3], 2) + Math.pow((p[1] - f[1]) / f[4], 2) + Math.pow((p[2] - f[2]) / f[3], 2) < 0.74; }); if (hid || (y < -0.80 && R() < 0.3)) continue;
      var N = V.nrm([d[0] / e[3], d[1] / e[4], d[2] / e[3]]), t = V.nrm(V.crs(Math.abs(N[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0], N)), b = V.crs(N, t), g = R() * TAU, u = [t[0] * Math.cos(g) + b[0] * Math.sin(g), t[1] * Math.cos(g) + b[1] * Math.sin(g), t[2] * Math.cos(g) + b[2] * Math.sin(g)], v = V.crs(N, u), l = (R() - 0.5) * 0.9, m = (R() - 0.5) * 0.9, s = size * (0.78 + 0.5 * R()); v = V.nrm([v[0] + N[0] * l, v[1] + N[1] * l, v[2] + N[2] * l]); u = V.nrm([u[0] + N[0] * m, u[1] + N[1] * m, u[2] + N[2] * m]);
      var L = V.nrm([N[0] * 0.55 + (p[0] - cx) * 0.22, N[1] * 0.55 + (p[1] - cy) * 0.22 + 0.16, N[2] * 0.55 + (p[2] - cz) * 0.22]), k = (0.60 + 0.46 * sm(y0, y1, p[1])) * (0.86 + 0.28 * R()), c = [C[0] * k * (0.92 + 0.26 * R()), C[1] * k, C[2] * k]; card(M, [p[0] - v[0] * s / 2, p[1] - v[1] * s / 2, p[2] - v[2] * s / 2], u, v, s, s, 'habo', L, k3(c, 0.88), c, 0.05); } });
  }
  UP.leaves = leaves;
  // 草むら：つぶれない所にだけ生やす。ok(x, z) で場所をえらぶ
  function tuft(M, x, z, y, h, a, k, c, lean) { for (var i = 0; i < 2; i++) { var g = a + i * 1.45, u = [Math.cos(g), 0, -Math.sin(g)], v = UP.vec.nrm([Math.sin(a) * (lean || 0), 1, Math.cos(a) * (lean || 0)]); card(M, [x, y - 0.03, z], u, v, h * 1.25, h, k, [0, 1, 0], k3(c, 0.88), k3(c, 1.10), 0.04); } }
  var CROWN = [[0, 6.9, 0, 2.05, 1.55], [2.05, 6.2, 0.5, 1.45, 1.05], [1.0, 6.4, 1.95, 1.40, 1.05], [-0.95, 6.1, 2.0, 1.42, 1.0], [-2.1, 6.35, 0.55, 1.42, 1.10], [-1.55, 6.25, -1.55, 1.40, 1.0], [0.35, 6.2, -2.15, 1.45, 1.0], [1.75, 6.55, -1.35, 1.30, 1.05], [0.75, 8.0, 0.6, 1.30, 0.95], [-0.85, 7.95, -0.2, 1.35, 1.0], [0.15, 8.75, -0.05, 0.95, 0.72]];
  function limb(M, L, n, c) { var P = [], i, j, q = L.length - 1; for (i = 0; i <= q * 4; i++) { var t = i / 4, a = Math.min(q - 1, Math.floor(t)), f = t - a, p0 = L[Math.max(0, a - 1)], p1 = L[a], p2 = L[a + 1], p3 = L[Math.min(q, a + 2)], r = []; for (j = 0; j < 4; j++) r.push(0.5 * (2 * p1[j] + (p2[j] - p0[j]) * f + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * f * f + (3 * p1[j] - p0[j] - 3 * p2[j] + p3[j]) * f * f * f)); P.push(r); } M.tube(P, function (u) { return P[Math.min(P.length - 1, Math.round(u * (P.length - 1)))][3]; }, n, 'barkb', { c: c, ru: Math.max(1, Math.round(L[0][3] * 4)) }); }
  X.island = function (M) {
    var R = UP.rng(5), i, a, q, x = TX, z = TZ, E = [[0, -2.2, 0, 5.2, 1.5, 5.2], [0.3, -4.6, -0.2, 3.6, 2.4, 3.4], [-0.1, -7.4, 0.2, 1.7, 2.6, 1.7], [0.2, -9.6, 0.1, 0.6, 1.5, 0.6]];
    [[2.9, 2.0, 2.7, 1.3], [-3.4, 1.4, 3.0, 1.3], [1.2, -3.4, 3.2, 1.2], [4.0, -1.6, 1.9, 1.0], [-3.2, -2.9, 2.2, 1.2], [-1.0, 3.9, 2.4, 1.1], [3.2, 3.6, 1.4, 0.9], [-4.6, -0.6, 1.6, 0.9]].forEach(function (p) { E.push([p[0], -1.9 - p[2] * 0.5, p[1], p[3], p[2] * 0.9, p[3]]); });
    // 岩：でこぼこの面に、すじを入れる
    var rk = UP.blob(E, { k: 0.75, h: 0.46, disc: [5.95, -2.0, 0.6, 0.5], top: function () { return -0.36; } }), z3 = function (p) { return 0.5 + 0.5 * Math.sin(p[1] * 3.1 + Math.sin(p[0] * 1.3) + Math.cos(p[2] * 1.1)); }; UP.putBlob(M, rk, 'rock', 1, function (p, n, o) { var t = sm(-10, -0.5, p[1]), s = z3(p); return k3(mx([0.62, 0.62, 0.92], [1.10, 0.92, 0.86], t), (0.62 + 0.38 * o) * (0.86 + 0.20 * s)); }, 3.2);
    M.lathe(0, 0, [[5.86, -0.62], [6.06, -0.40]], 40, 'rock', { c: [0.92, 0.66, 0.52] }); M.lathe(0, 0, [[6.04, -0.42], [6.16, -0.20], [6.13, -0.07], [6.0, 0]], 40, 'grass', { c: [0.62, 0.86, 0.62] }); M.disc(0, 0, 0, 6.02, 40, 'grass', { rep: 1, c: [0.86, 0.90, 0.78] });
    // 下に生えた、光る石
    for (i = 0; i < 13; i++) { var ga = i / 13 * TAU + 0.3, gr = 2.6 + 2.5 * R(), gy = -3.3 + (gr - 3.5) * 0.9, gl = 0.9 + 1.2 * R(), gw = 0.16 + 0.12 * R(); M.lathe(Math.sin(ga) * gr, Math.cos(ga) * gr, [[0, gy - gl], [gw * 0.8, gy - gl * 0.55], [gw, gy + 0.9]], 6, 'star', { flat: 1, fit: 1, c: [0.36, 0.98, 0.78], e: 0.55 }); M.lathe(Math.sin(ga + 0.08) * (gr + 0.2), Math.cos(ga + 0.08) * (gr + 0.2), [[0, gy - gl * 0.5], [gw * 0.5, gy - gl * 0.2], [gw * 0.6, gy + 0.8]], 5, 'star', { flat: 1, fit: 1, c: [0.50, 0.86, 1.0], e: 0.45 }); }
    // まん中の、龍の紋（まるい石だたみに、ほのかに光る紋）
    M.lathe(0, 0, [[2.02, 0.004], [1.72, 0.004]], 44, 'stone', { c: [0.80, 0.84, 0.92] }); M.lathe(0, 0, [[1.75, 0.008], [1.62, 0.008]], 44, 'white', { c: [0.34, 0.80, 0.66], e: 0.42 }); for (i = 0; i < 12; i++) { a = i / 12 * TAU; M.box(Math.sin(a) * 1.87 - 0.05, 0, Math.cos(a) * 1.87 - 0.05, Math.sin(a) * 1.87 + 0.05, 0.012, Math.cos(a) * 1.87 + 0.05, { s: 'star', fit: 1, ft: 1, c: i % 2 ? [1.0, 0.50, 0.58] : [0.46, 0.76, 1.0], e: 0.5, no: 'b' }); } M.quad([-1.4, 0.006, 1.4], [1.4, 0.006, 1.4], [1.4, 0.006, -1.4], [-1.4, 0.006, -1.4], 'mark', { uv: [0.5, 0, 1, 0.5], c: [0.42, 0.80, 0.66], e: 0.36 });
    // クスノキ：太いみき・地をはう根・太い枝
    var bc = [0.98, 0.86, 0.80]; limb(M, [[x, -0.30, z, 1.30], [x + 0.01, 0.10, z, 0.86], [x + 0.04, 0.75, z, 0.60], [x + 0.02, 1.8, z + 0.05, 0.50], [x - 0.08, 3.1, z + 0.08, 0.46], [x, 4.4, z, 0.36], [x + 0.05, 6.4, z, 0.20]], 16, bc);
    for (i = 0; i < 9; i++) { a = i / 9 * TAU + 0.35 * R(); q = 1.25 + 0.85 * R(); var b = a + (R() - 0.5) * 0.9; limb(M, [[x + Math.sin(a) * 0.36, 0.42, z + Math.cos(a) * 0.36, 0.20], [x + Math.sin(a) * 0.72, 0.03, z + Math.cos(a) * 0.72, 0.13], [x + Math.sin(a) * 0.95 + Math.sin(b) * 0.2, -0.02, z + Math.cos(a) * 0.95 + Math.cos(b) * 0.2, 0.09], [x + Math.sin(b) * q, -0.09, z + Math.cos(b) * q, 0.05]], 7, k3(bc, 0.90)); }
    CROWN.slice(1, 8).forEach(function (p, i) { limb(M, [[x, 2.9 + (i % 3) * 0.45, z, 0.26], [x + p[0] * 0.42, 4.25 + (i % 2) * 0.3, z + p[2] * 0.42, 0.17], [x + p[0] * 0.92, p[1] - 0.1, z + p[2] * 0.92, 0.07]], 8, k3(bc, 0.92)); });
    // しめなわと、紙のしで
    var rp = [], n = 40; for (i = 0; i <= n; i++) { a = i / n * TAU; rp.push([x + 0.03 + Math.sin(a) * 0.60, 1.42 + 0.02 * Math.sin(a * 2), z + 0.03 + Math.cos(a) * 0.60]); } [0, 1, 2].forEach(function (k) { M.tube(rp.map(function (p, i) { var t = i / n * TAU, w = t * 11 + k * TAU / 3, r = 0.045; return [p[0] + Math.sin(t) * Math.cos(w) * r, p[1] + Math.sin(w) * r, p[2] + Math.cos(t) * Math.cos(w) * r]; }), 0.058, 6, 'futon', { c: [[1.0, 0.86, 0.56], [0.94, 0.78, 0.48], [1.04, 0.92, 0.64]][k] }); });
    for (i = 0; i < 5; i++) { a = 0.95 + (i - 2) * 0.62; var sx = Math.sin(a), sz = Math.cos(a), ux = [sz, 0, -sx], px = x + 0.03 + sx * 0.685, pz = z + 0.03 + sz * 0.685, k; for (k = 0; k < 4; k++) { var o = (k % 2 ? 1 : -1) * 0.026, yy = 1.37 - k * 0.105, sk = (k % 2 ? 1 : -1) * 0.028, c0 = [px + ux[0] * (o - 0.058), yy - 0.130 + sk, pz + ux[2] * (o - 0.058)], c1 = [px + ux[0] * (o + 0.058), yy - 0.130 - sk, pz + ux[2] * (o + 0.058)], N = [sx, 0.1, sz], P = { c: [1.05, 1.05, 1.08], n: N, e: 0.10 }; c0[0] += sx * k * 0.004; c0[2] += sz * k * 0.004; c1[0] += sx * k * 0.004; c1[2] += sz * k * 0.004; M.quad(c0, c1, [c1[0], c1[1] + 0.130, c1[2]], [c0[0], c0[1] + 0.130, c0[2]], 'white', P); M.quad(c1, c0, [c0[0], c0[1] + 0.130, c0[2]], [c1[0], c1[1] + 0.130, c1[2]], 'white', { c: [0.86, 0.88, 0.96], n: [-sx, 0.1, -sz] }); } }
    // こずえのしん（葉のたばの、うしろの暗がり。影の絵にも入る）
    CROWN.forEach(function (e, i) { M.puff(x + e[0], e[1], z + e[2], e[3] * 0.86, e[4] * 0.84, e[3] * 0.86, 'leaf', { nu: 12, nv: 8, a: i, c: [0.46, 0.74, 0.42], cb: [0.15, 0.33, 0.28] }); });
    // 花（立体の花も、すこし）
    for (i = 0; i < 24; i++) { a = R() * TAU; q = 2.4 + 3.2 * R(); var fx = Math.sin(a) * q, fz = Math.cos(a) * q; if (Math.hypot(fx - x, fz - z) < 1.3) continue; UP.bloom(M, fx, fz, 0.16 + 0.11 * R(), 0.075 + 0.03 * R(), [[1.0, 0.62, 0.76], [0.70, 0.86, 1.0], [1.0, 0.97, 0.90], [0.80, 0.70, 1.0]][i % 4], R() * TAU); }
  };
  // 影の絵に入れない分：葉のたば・草むら・花のたば
  X.island.leaf = function (M, o) {
    var R = UP.rng(23), i, a, q, x, z, E = CROWN.map(function (e) { return [TX + e[0], e[1], TZ + e[2], e[3], e[4]]; }), lo = UP.lowArt; leaves(M, E, lo ? 260 : 640, lo ? 1.10 : 0.92, 31, [0.98, 1.06, 0.86]);
    for (i = 0; i < (lo ? 90 : 230); i++) { a = R() * TAU; q = Math.sqrt(0.13 + 0.85 * R()) * 6; x = Math.sin(a) * q; z = Math.cos(a) * q; if (q < 2.15 || Math.hypot(x - TX, z - TZ) < 0.9 || Math.hypot(x, z + 1.5) < 0.6) continue; tuft(M, x, z, 0, 0.17 + 0.17 * R(), a + R(), 'kusab', k3([0.92, 1.0, 0.86], 0.86 + 0.3 * R()), 0.15); }
    for (i = 0; i < (lo ? 40 : 84); i++) { a = i / (lo ? 40 : 84) * TAU + R() * 0.06; q = 5.98 + 0.10 * R(); tuft(M, Math.sin(a) * q, Math.cos(a) * q, -0.02, 0.24 + 0.20 * R(), a, 'kusab', k3([0.88, 0.98, 0.82], 0.80 + 0.3 * R()), 0.9); }
    for (i = 0; i < 46; i++) { a = R() * TAU; q = 2.5 + 3.3 * R(); x = Math.sin(a) * q; z = Math.cos(a) * q; if (Math.hypot(x - TX, z - TZ) < 1.2) continue; tuft(M, x, z, 0, 0.26 + 0.14 * R(), a + R() * 3, 'hanab', [1, 1, 1], 0.1); }
  };
})(typeof window !== 'undefined' ? window : globalThis);

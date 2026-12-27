// 月の前の影（龍と少女）を、立体で組み立てる道具（2026-12-28 の要望「青い月・赤い月の影をもっと迫力ある陰にしてほしい」）。
//   絵を 1 枚はるのではなく、骨の形から、筒・とがった物・布の面を毎コマ作りなおす。向きも、翼の曲がりも、髪の流れも、本当に奥行きのある形で変わる。
//   使うのは 67_title_dragon.js（龍）と 67_title_lady.js（少女）。描くのは 67_title_scene.js。
//   場所は、画面の 1920 × 1080 の点を単位にした奥行きのある空間（x = 右、y = 上、z = 手前）。z = 0 で、1 が画面の 1 点になる。
//   1 頂点 = 場所 3・面の向き 3・種類・u・v・光り。種類: 0 = 肌、1 = 薄い膜（向こうの光が通る）、2 = 角と爪、3 = 光る所、4 = 布、5 = 髪、6 = 龍の胸の魔法陣、7 = 花びら、8 = 三日月の陣、9 = 少女の目、10 = 体をめぐる光の帯
(function () {
  'use strict';
  var R = window.REBELL, PI = Math.PI, ST = 10, D = 1500, CX = 600, CY = 250;      // D = カメラまでの遠さ、CX・CY = カメラの正面（画面の上の場所）
  var V = {
    add: function (a, b, k) { return [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k]; },
    mix: function (a, b, t) { return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; },
    sum: function (a, i, b, j, c, k) { return [a[0] * i + b[0] * j + c[0] * k, a[1] * i + b[1] * j + c[1] * k, a[2] * i + b[2] * j + c[2] * k]; },
    dot: function (a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; },
    cross: function (a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; },
    unit: function (a) { var l = Math.sqrt(a[0] * a[0] + a[1] * a[1] + a[2] * a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; },
    square: function (a, d) { var k = V.dot(a, d); return V.unit([a[0] - d[0] * k, a[1] - d[1] * k, a[2] - d[2] * k]); },      // a から d の向きの分を取りのぞく（d と直角な向き）
    turn: function (a, d, an) { var c = Math.cos(an), s = Math.sin(an), k = V.dot(a, d) * (1 - c), q = V.cross(d, a); return [a[0] * c + q[0] * s + d[0] * k, a[1] * c + q[1] * s + d[1] * k, a[2] * c + q[2] * s + d[2] * k]; }      // d をじくに回す
  };
  // 向き: yaw 0 = 画面の右を向く、90 = こちらを向く、180 = 左、270 = 奥。pit = 頭を上げる、rol = 右へかたむく（どれも度）。f = 前、u = 上、s = 右
  function basis(yaw, pit, rol) {
    var k = PI / 180, cy = Math.cos(yaw * k), sy = Math.sin(yaw * k), cp = Math.cos(pit * k), sp = Math.sin(pit * k), cr = Math.cos(rol * k), sr = Math.sin(rol * k), s0 = [-sy, 0, cy], u0 = [-cy * sp, cp, -sy * sp];
    return { f: [cp * cy, sp, cp * sy], u: [u0[0] * cr + s0[0] * sr, u0[1] * cr + s0[1] * sr, u0[2] * cr + s0[2] * sr], s: [s0[0] * cr - u0[0] * sr, s0[1] * cr - u0[1] * sr, s0[2] * cr - u0[2] * sr] };
  }
  function at(sx, sy, k) { var z = D * (1 - 1 / k); return [(sx - CX) / k, -(sy - CY) / k, z]; }      // 画面の sx・sy に、k 倍の大きさで見える所
  function seen(p) { var k = D / (D - p[2]); return [CX + p[0] * k, CY - p[1] * k, k]; }

  // 切り口の形。w・h = 角度ごとのふくらみ（0 = 上、1 = 下）。v は上から下へ 0〜1（左右で同じ値なので、つぎ目が出ない）
  function cut(n, w, h) {
    var c = { n: n, a: [], b: [], na: [], nb: [], v: [] }, i, t, x, y, l;
    for (i = 0; i < n; i++) { t = i / n * PI * 2; x = Math.sin(t); y = Math.cos(t); l = Math.abs(1 - i / n * 2); l = 1 - l; c.a.push(x * (w ? w(l) : 1)); c.b.push(y * (h ? h(l) : 1)); c.na.push(x); c.nb.push(y); c.v.push(l); }
    return c;
  }

  function Shape(max) { this.v = new Float32Array(max * ST); this.max = max; this.n = 0; this.solid = []; this.film = []; this.made = false; this.k = 0; }
  var S = Shape.prototype;
  S.begin = function () { this.n = 0; };
  S.end = function () { if (!this.made) { this.made = true; this.count = this.n; } return this; };
  S.put = function (x, y, z, nx, ny, nz, k, u, w, e) {
    var i = this.n * ST, v = this.v; v[i] = x; v[i + 1] = y; v[i + 2] = z; v[i + 3] = nx; v[i + 4] = ny; v[i + 5] = nz; v[i + 6] = k; v[i + 7] = u; v[i + 8] = w; v[i + 9] = e || 0; return this.n++;
  };
  S.tri = function (a, b, c, film) { if (!this.made) (film ? this.film : this.solid).push(a, b, c); };
  // 輪: 中心 c、横の向き s、上の向き u、半径 rs・ru
  S.ring = function (c, s, u, rs, ru, cutter, k, along, e) {
    var i0 = this.n, i, a, b, na, nb, l, C = cutter;
    for (i = 0; i < C.n; i++) {
      a = C.a[i] * rs; b = C.b[i] * ru; na = C.na[i] * ru; nb = C.nb[i] * rs; l = 1 / (Math.sqrt(na * na + nb * nb) || 1); na *= l; nb *= l;
      this.put(c[0] + s[0] * a + u[0] * b, c[1] + s[1] * a + u[1] * b, c[2] + s[2] * a + u[2] * b, s[0] * na + u[0] * nb, s[1] * na + u[1] * nb, s[2] * na + u[2] * nb, k, along || 0, C.v[i], e);
    }
    return i0;
  };
  S.skin = function (i, j, n) { if (this.made) return; for (var a = 0, b; a < n; a++) { b = (a + 1) % n; this.solid.push(i + a, j + a, j + b, i + a, j + b, i + b); } };
  S.tip = function (i, n, p, d, k, along, e) { var t = this.put(p[0], p[1], p[2], d[0], d[1], d[2], k, along || 0, 0.5, e), a; if (!this.made) for (a = 0; a < n; a++) this.solid.push(i + a, t, i + (a + 1) % n); return t; };
  // 筒: 点の列 P と、太さの列 r（数か [横, 上]）。up = 上の向き（だいたいでよい）
  S.tube = function (P, r, up, cutter, k, tipLen) {
    var i, d, u = up, s, was = -1, now, q, n = cutter.n;
    for (i = 0; i < P.length; i++) {
      d = V.unit(V.add(P[Math.min(P.length - 1, i + 1)], P[Math.max(0, i - 1)], -1)); u = V.square(u, d); s = V.cross(d, u); q = r[i]; now = this.ring(P[i], s, u, q.length ? q[0] : q, q.length ? q[1] : q, cutter, k, i);
      if (was >= 0) this.skin(was, now, n); was = now;
    }
    if (tipLen !== undefined) this.tip(was, n, V.add(P[P.length - 1], d, tipLen), d, k, i);
  };
  // とがった物: 根もと p、向き d、反りの向き c（長さに対する割合）、太さ r、長さ L、節の数
  var SPIKE = cut(4), HORN = cut(5);
  S.horn = function (p, d, c, r, L, seg, k, flat) {
    var i, t, q, a, was = -1, now, u, s, C = seg > 1 ? HORN : SPIKE; d = V.unit(d); u = Math.abs(d[1]) < 0.9 ? V.square([0, 1, 0], d) : V.square([1, 0, 0], d); if (flat) u = V.square(flat, d); s = V.cross(d, u);
    for (i = 0; i < seg; i++) { t = i / seg; q = V.add(V.add(p, d, L * t), c, L * t * t); a = r * (1 - t * 0.92); now = this.ring(q, s, u, flat ? a * 0.42 : a, a, C, k, t); if (was >= 0) this.skin(was, now, C.n); was = now; }
    return this.tip(was, C.n, V.add(V.add(p, d, L), c, L), d, k, 1);
  };
  // 面（膜・布）: 横 nu + 1、縦 nv + 1 の格子を、G（x・y・z の並び）から。向きは、となりの点との差で出す
  S.sheet = function (G, nu, nv, k, film, e) {
    var w = nu + 1, i, j, a, b, c, d, ux, uy, uz, vx, vy, vz, nx, ny, nz, l, i0 = this.n, o;
    for (j = 0; j <= nv; j++) for (i = 0; i <= nu; i++) {
      o = (j * w + i) * 3; a = (j * w + (i ? i - 1 : 0)) * 3; b = (j * w + (i < nu ? i + 1 : nu)) * 3; c = ((j ? j - 1 : 0) * w + i) * 3; d = ((j < nv ? j + 1 : nv) * w + i) * 3;
      ux = G[b] - G[a]; uy = G[b + 1] - G[a + 1]; uz = G[b + 2] - G[a + 2]; vx = G[d] - G[c]; vy = G[d + 1] - G[c + 1]; vz = G[d + 2] - G[c + 2];
      nx = uy * vz - uz * vy; ny = uz * vx - ux * vz; nz = ux * vy - uy * vx; l = 1 / (Math.sqrt(nx * nx + ny * ny + nz * nz) || 1);
      this.put(G[o], G[o + 1], G[o + 2], nx * l, ny * l, nz * l, k, i / nu, j / nv, e);
    }
    if (!this.made) for (j = 0; j < nv; j++) for (i = 0; i < nu; i++) { a = i0 + j * w + i; this.tri(a, a + 1, a + w, film); this.tri(a + 1, a + w + 1, a + w, film); }
    return i0;
  };

  // 2D の画面へ、影だけを塗る（WebGL が使えない端末）。向きをそろえた三角を 1 つの道にまとめるので、つぎ目が出ない。film = 光る所・膜・髪のうち、翼の膜と髪だけを塗る
  S.trace = function (g, ix, film) {
    var v = this.v, n = this.n, X = this.X || (this.X = new Float32Array(this.max)), Y = this.Y || (this.Y = new Float32Array(this.max)), i, k, a, b, c, t; for (i = 0; i < n; i++) { k = D - v[i * ST + 2]; k = k > 60 ? D / k : NaN; X[i] = CX + v[i * ST] * k; Y[i] = CY - v[i * ST + 1] * k; }
    g.beginPath(); for (i = 0; i < ix.length; i += 3) { a = ix[i]; b = ix[i + 1]; c = ix[i + 2]; if (film && v[a * ST + 6] !== 1 && v[a * ST + 6] !== 5) continue; k = (X[b] - X[a]) * (Y[c] - Y[a]) - (X[c] - X[a]) * (Y[b] - Y[a]); if (!(k > 0.2 || k < -0.2)) continue; if (k < 0) { t = b; b = c; c = t; } g.moveTo(X[a], Y[a]); g.lineTo(X[b], Y[b]); g.lineTo(X[c], Y[c]); }
    g.fill();
  };

  // 動きの表: rows = [[拍, 値…], …]。ひとまわり len 拍で、なめらかにつながる。span = ひとまわりで進む量（向きが 1 回転するときなど）
  function track(len, rows, span) {
    var n = rows.length, m = rows[0].length - 1, o = new Float64Array(m);
    function T(i, j) { var w = Math.floor(i / n), q = rows[i - w * n]; return j < 0 ? q[0] + w * len : q[j + 1] + w * ((span && span[j]) || 0); }
    return function (b, dst) {
      var w = Math.floor(b / len), t = b - w * len, i = 0, j, x0, x1, x2, x3, y0, y1, y2, y3, u, h, m1, m2, r = dst || o; while (i < n && rows[i][0] <= t) i++; i--;      // i = いまの区間の始め（-1 もある）
      x0 = T(i - 1 + n, -1) - len; x1 = T(i + n, -1) - len; x2 = T(i + 1 + n, -1) - len; x3 = T(i + 2 + n, -1) - len; h = x2 - x1; u = (t - x1) / h;
      for (j = 0; j < m; j++) {
        var k = (span && span[j]) || 0; y0 = T(i - 1 + n, j) - k; y1 = T(i + n, j) - k; y2 = T(i + 1 + n, j) - k; y3 = T(i + 2 + n, j) - k;
        var a = (y1 - y0) / (x1 - x0), c = (y2 - y1) / h, d = (y3 - y2) / (x3 - x2);      // 行きすぎない曲線: 山と谷では傾きを 0 に、ほかは両どなりの傾きの間に
        m1 = a * c <= 0 ? 0 : 2 * a * c / (a + c); m2 = c * d <= 0 ? 0 : 2 * c * d / (c + d);
        r[j] = y1 + u * u * (3 - 2 * u) * (y2 - y1) + h * (u * (1 - u) * (1 - u) * m1 - u * u * (1 - u) * m2) + w * k;
      }
      return r;
    };
  }
  R.Mesh = { V: V, basis: basis, at: at, seen: seen, cut: cut, Shape: Shape, track: track, STRIDE: ST, D: D, CX: CX, CY: CY };
})();

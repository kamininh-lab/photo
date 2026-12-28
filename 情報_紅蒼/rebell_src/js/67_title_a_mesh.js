// 月の前の影（龍と少女）を動かすための計算（2026-12-28 の要望「青い月・赤い月の影をもっと迫力ある陰にしてほしい」、2026-12-29 の作りこみ）と、WebGL が使えない端末のための、2D の影絵。
//   使うのは 67_title_dragon.js（龍）・67_title_lady.js（少女）・67_title_scene.js（描く）。形と絵は 07_title_shadow.js。
//   場所は、画面の 1920 × 1080 の点を単位にした奥行きのある空間（x = 右、y = 上、z = 手前）。z = 0 で、1 が画面の 1 点になる。
(function () {
  'use strict';
  var R = window.REBELL, PI = Math.PI, D = 1500, CX = 600, CY = 250;      // D = カメラまでの遠さ、CX・CY = カメラの正面（画面の上の場所）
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
  // ---------------------------------------------------------------- 2D の影絵（WebGL が使えないとき・遅いとき）。骨の動きは、立体のときと同じ物を使う
  // 龍: 首から尾は太さの変わる線、頭と角は輪郭、翼は指の先を結んだ膜。o = R.MoonDragon.frame の返し、A = REBELL_SHADOW.dragon
  function dragon(g, o, A) {
    var J = o.J, X = A.spine, B = A.body, n = X.length, i, p = [], r = [], dark = '#0b0415';
    function dot(M, k, x, y, z) { var c = k * 12; return seen([M[c] * x + M[c + 1] * y + M[c + 2] * z + M[c + 3], M[c + 4] * x + M[c + 5] * y + M[c + 6] * z + M[c + 7], Math.min(1440, M[c + 8] * x + M[c + 9] * y + M[c + 10] * z + M[c + 11])]); }
    function size(x) { for (var i = 1, a, b, t; i < B.length - 1 && B[i][0] > x; i++); a = B[i - 1]; b = B[i]; t = Math.max(0, Math.min(1, (a[0] - x) / (a[0] - b[0]))); return [a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; }
    function poly(L) { L.forEach(function (a, i) { if (i) g.lineTo(a[0], a[1]); else g.moveTo(a[0], a[1]); }); g.closePath(); }
    function limb(L, w) { for (var i = 1; i < L.length; i++) { g.lineWidth = Math.max(0.8, (w[i - 1] + w[i]) / 2 * L[i][2]); g.beginPath(); g.moveTo(L[i - 1][0], L[i - 1][1]); g.lineTo(L[i][0], L[i][1]); g.stroke(); } }
    g.lineCap = g.lineJoin = 'round'; g.strokeStyle = g.fillStyle = dark;
    [o.far, 1 - o.far].forEach(function (k) {      // 翼: 膜を先に、骨を上に
      var S = o.S[k], arm = [dot(S, 8, 0, 0, 0), dot(S, 8, A.arm[0], 0, 0), dot(S, 9, A.arm[1], 0, 0)], F = A.finger.map(function (L, i) { return [0, A.knot[0], A.knot[1], 1].map(function (t, j) { return dot(S, 11 + i * 3 + Math.min(j, 2), t * L, 0, 0); }); }), q = dot(J, X.indexOf(-172), -172, 12, k ? -20 : 20);
      g.beginPath(); arm.concat(F[0]).forEach(function (a, i) { if (i) g.lineTo(a[0], a[1]); else g.moveTo(a[0], a[1]); });
      for (i = 1; i < 4; i++) g.quadraticCurveTo((F[i - 1][2][0] + F[i][2][0]) / 2, (F[i - 1][2][1] + F[i][2][1]) / 2, F[i][3][0], F[i][3][1]); g.quadraticCurveTo((F[3][1][0] + q[0]) / 2, (F[3][1][1] + q[1]) / 2, q[0], q[1]); g.closePath(); g.fillStyle = 'rgba(92,8,32,.86)'; g.fill(); g.fillStyle = dark;
      limb(arm, [22, 13, 10]); F.forEach(function (L) { limb(L, [8, 5, 3, 1]); });
    });
    for (i = 0; i < n; i++) { p.push(dot(J, i, X[i], 0, 0)); r.push(size(X[i])); }
    for (i = 1; i < n; i++) limb([p[i - 1], p[i]], [r[i - 1][0] + r[i - 1][1], r[i][0] + r[i][1]]);
    g.beginPath(); for (i = 1; i < n - 1; i++) poly([dot(J, i, X[i] + 10, r[i][1] * 0.85, 0), dot(J, i, X[i] - 24, r[i][1] * 1.25 + 9, 0), dot(J, i, X[i] - 13, r[i][1] * 0.85, 0)]); g.fill();      // 背のとげ
    [-13, 0, 13].forEach(function (z) { [[A.line.skull, n], [A.line.jaw, n + 1]].concat(z ? A.line.horn.map(function (h) { return [h, n]; }) : []).forEach(function (q) { g.beginPath(); poly(q[0].map(function (a) { return dot(J, q[1], a[0], a[1], z); })); g.fill(); }); });
    o.S.forEach(function (S) {      // 足と爪
      [[0, A.fore, [32, 24, 15, 11]], [4, A.hind, [44, 30, 16, 12]]].forEach(function (q) {
        var a = q[1], k = q[0], e; limb([dot(S, k, 0, 0, 0), dot(S, k + 1, a[1], 0, 0), dot(S, k + 2, a[2], 0, 0), e = dot(S, k + 3, a[3], 0, 0)], q[2]); [-11, 0, 11].forEach(function (z) { limb([e, dot(S, k + 3, a[3] + 20, 2, z), dot(S, k + 3, a[3] + 36, -10, z * 1.2)], [9, 6, 1]); });
      });
    });
  }
  // 少女: 絵のとおりの姿を、1 度だけ焼く。[絵, 画面の左, 画面の上]。S = ほどいた形（v・i）、K = 絵の 1 画素が画面の何画素か、at = その場所（67_title_lady.js の AT）
  function lady(S, pic, at) {
    var v = S.v, ix = S.i, N = 16, K = at[2], ox = 150, oy = 150, c = R.mk(480, 500), e = R.mk(480, 500), g = c.getContext('2d'), n = ix.length, i, j, a, b, d, t;
    function x(a) { return (v[a * N] / 16 - ox) * K; } function y(a) { return (v[a * N + 1] / 16 - oy) * K; }
    g.beginPath(); for (i = 0; i < n; i += 3) { a = ix[i]; b = ix[i + 1]; d = ix[i + 2]; if (v[a * N + 3] !== 1 || v[a * N + 11] < 16000) continue; if ((x(b) - x(a)) * (y(d) - y(a)) - (x(d) - x(a)) * (y(b) - y(a)) < 0) { t = b; b = d; d = t; } g.moveTo(x(a), y(a)); g.lineTo(x(b), y(b)); g.lineTo(x(d), y(d)); } g.fillStyle = '#0a0d2a'; g.fill();
    for (i = 0; i < n; i += 6) { a = ix[i]; b = ix[i + 4]; if (v[a * N + 3] !== 0) continue; j = [v[a * N + 4], v[a * N + 5], v[b * N + 4], v[b * N + 5]].map(function (k, i) { return k / 32767 * (i % 2 ? pic.height : pic.width); }); g.drawImage(pic, j[0], j[1], j[2] - j[0], j[3] - j[1], x(a), y(a), x(b) - x(a) + 0.5, y(b) - y(a) + 0.5); }
    g.globalCompositeOperation = 'source-atop'; g.fillStyle = 'rgba(6,9,36,.80)'; g.fillRect(0, 0, 480, 500); g = e.getContext('2d'); g.shadowColor = 'rgba(120,190,255,.9)'; g.shadowBlur = 5; g.drawImage(c, 0, 0); return [e, at[0] + (ox - 690) * K, at[1] + (oy - 265) * K];
  }
  // 三日月の陣: 3 色に分けてしまってある輪の絵を、1 枚の青白い光にする
  function seal(q, pic) {
    var n = 256, c = R.mk(n, n), g = c.getContext('2d'), d, a, i, l; g.drawImage(pic, (q[0] - q[2]) * pic.width, (q[1] - q[3]) * pic.height, q[2] * 2 * pic.width, q[3] * 2 * pic.height, 0, 0, n, n); d = g.getImageData(0, 0, n, n); a = d.data;
    for (i = 0; i < a.length; i += 4) { l = Math.min(1, (a[i] + a[i + 1] + a[i + 2]) / 255); a[i] = 90 + 150 * l; a[i + 1] = 160 + 90 * l; a[i + 2] = 255; a[i + 3] = 255 * l; } g.putImageData(d, 0, 0); return c;
  }
  R.Mesh = { V: V, basis: basis, at: at, seen: seen, track: track, D: D, CX: CX, CY: CY, ink: { dragon: dragon, lady: lady, seal: seal } };
})();

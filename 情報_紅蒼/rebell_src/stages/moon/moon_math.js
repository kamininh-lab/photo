// 志布志「紅い月へ」: 計算の部品（ベクトル・行列・向き・乱数・ノイズ）。画面なし（Node）でも動く。
//   座標: x = 右、y = 上、z = 前（進むほど +）。角度: yaw + = 右を向く、pitch + = 下を向く、roll + = 右の翼が上がる
(function (root) {
  'use strict';
  var M = root.MOON = root.MOON || {}, PI = Math.PI, TAU = PI * 2;
  M.PI = PI; M.TAU = TAU;
  M.clamp = function (v, a, b) { return v < a ? a : v > b ? b : v; };
  M.lerp = function (a, b, t) { return a + (b - a) * t; };
  M.sat = function (v) { return v < 0 ? 0 : v > 1 ? 1 : v; };
  M.ss = function (a, b, v) { var t = M.sat((v - a) / (b - a)); return t * t * (3 - 2 * t); };      // なめらかな 0 → 1
  M.io = function (t) { t = M.sat(t); return t * t * (3 - 2 * t); };
  M.out = function (t) { t = 1 - M.sat(t); return 1 - t * t * t; };
  M.to = function (v, t, d) { return v < t ? Math.min(t, v + d) : Math.max(t, v - d); };      // 目標へ、決まった速さで
  M.damp = function (v, t, k, dt) { return t + (v - t) * Math.exp(-k * dt); };      // 目標へ、なめらかに（コマの長さによらない）
  M.wrap = function (a) { a = (a + PI) % TAU; return (a < 0 ? a + TAU : a) - PI; };
  M.sgn = function (v) { return v < 0 ? -1 : 1; };

  // ---- 乱数（種が同じなら同じ並び）
  M.rng = function (seed) {
    var s = (seed >>> 0) || 1, f = function () { s = (s + 0x6D2B79F5) >>> 0; var t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    f.r = function (a, b) { return a + (b - a) * f(); }; f.i = function (n) { return Math.floor(f() * n); }; f.pick = function (a) { return a[Math.floor(f() * a.length)]; }; f.s = function () { return f() < 0.5 ? -1 : 1; };
    return f;
  };
  M.h1 = function (n) { n = Math.imul((n | 0) ^ 0x27d4eb2d, 0x9E3779B1); n = Math.imul(n ^ (n >>> 15), 0x85EBCA6B); n ^= n >>> 13; return (n >>> 0) / 4294967296; };
  function h3(x, y, z) { var n = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 2147483647 ^ 0x1b873593); n = Math.imul(n ^ (n >>> 13), 1274126177); n ^= n >>> 16; return (n >>> 0) / 4294967296; }
  M.h3 = h3;
  // 3 次元の値ノイズ（0〜1）。per を渡すと、その周期でくり返す
  M.noise = function (x, y, z, pz) {
    var X = Math.floor(x), Y = Math.floor(y), Z = Math.floor(z), u = x - X, v = y - Y, w = z - Z, Z1 = Z + 1;
    if (pz) { Z = ((Z % pz) + pz) % pz; Z1 = ((Z1 % pz) + pz) % pz; }
    u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); w = w * w * (3 - 2 * w);
    var a = h3(X, Y, Z), b = h3(X + 1, Y, Z), c = h3(X, Y + 1, Z), d = h3(X + 1, Y + 1, Z), e = h3(X, Y, Z1), f = h3(X + 1, Y, Z1), g = h3(X, Y + 1, Z1), h = h3(X + 1, Y + 1, Z1);
    var p = a + (b - a) * u, q = c + (d - c) * u, r = e + (f - e) * u, s = g + (h - g) * u; p += (q - p) * v; r += (s - r) * v; return p + (r - p) * w;
  };
  M.fbm = function (x, y, z, n, pz) { var a = 0.5, s = 0, k = 0, i; for (i = 0; i < (n || 4); i++) { s += a * M.noise(x, y, z, pz); k += a; a *= 0.5; x *= 2.03; y *= 2.03; z *= pz ? 2 : 2.03; if (pz) pz *= 2; } return s / k; };

  // ---- ベクトル（配列 3 つ）
  var V = M.v = {
    add: function (a, b) { return [a[0] + b[0], a[1] + b[1], a[2] + b[2]]; },
    sub: function (a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; },
    mul: function (a, k) { return [a[0] * k, a[1] * k, a[2] * k]; },
    mad: function (a, b, k) { return [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k]; },
    dot: function (a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; },
    cross: function (a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; },
    len: function (a) { return Math.sqrt(a[0] * a[0] + a[1] * a[1] + a[2] * a[2]); },
    dist: function (a, b) { var x = a[0] - b[0], y = a[1] - b[1], z = a[2] - b[2]; return Math.sqrt(x * x + y * y + z * z); },
    norm: function (a) { var l = Math.sqrt(a[0] * a[0] + a[1] * a[1] + a[2] * a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; },
    lerp: function (a, b, t) { return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; }
  };

  // ---- 向き（3 つの軸 = 右・上・前。各 [x, y, z]）
  //   ypr(yaw, pitch, roll) → { r, u, f }
  M.basis = function (yaw, pitch, roll) {
    var cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch), cr = Math.cos(roll || 0), sr = Math.sin(roll || 0);
    // まず yaw と pitch で前・右・上を決めて、前のまわりに roll で回す
    var f = [sy * cp, -sp, cy * cp], r0 = [cy, 0, -sy], u0 = [sy * sp, cp, cy * sp];
    return { r: [r0[0] * cr + u0[0] * sr, r0[1] * cr + u0[1] * sr, r0[2] * cr + u0[2] * sr], u: [u0[0] * cr - r0[0] * sr, u0[1] * cr - r0[1] * sr, u0[2] * cr - r0[2] * sr], f: f };
  };
  // 前の向き f（長さ 1）から、上がなるべく up の軸を作る
  M.look = function (f, up) {
    f = V.norm(f); up = up || [0, 1, 0]; var r = V.cross(up, f), l = V.len(r); if (l < 1e-4) r = [1, 0, 0]; else r = V.mul(r, 1 / l);
    return { r: r, u: V.cross(f, r), f: f };
  };
  M.rollB = function (b, a) { var c = Math.cos(a), s = Math.sin(a); return { r: V.norm(V.add(V.mul(b.r, c), V.mul(b.u, s))), u: V.norm(V.sub(V.mul(b.u, c), V.mul(b.r, s))), f: b.f }; };
  // 前・右・上の軸のまわりに、少しずつ回す（自由に飛ぶ区間）。x = 右の軸まわり（+ = 下へ）、y = 上の軸まわり（+ = 右へ）、z = 前の軸まわり（+ = 右が上がる）
  M.turnB = function (b, x, y, z) {
    var r = b.r, u = b.u, f = b.f, c, s, t;
    if (y) { c = Math.cos(y); s = Math.sin(y); t = V.add(V.mul(f, c), V.mul(r, s)); r = V.sub(V.mul(r, c), V.mul(f, s)); f = t; }
    if (x) { c = Math.cos(x); s = Math.sin(x); t = V.sub(V.mul(f, c), V.mul(u, s)); u = V.add(V.mul(u, c), V.mul(f, s)); f = t; }
    if (z) { c = Math.cos(z); s = Math.sin(z); t = V.add(V.mul(r, c), V.mul(u, s)); u = V.sub(V.mul(u, c), V.mul(r, s)); r = t; }
    f = V.norm(f); r = V.norm(V.sub(r, V.mul(f, V.dot(r, f)))); return { r: r, u: V.cross(f, r), f: f };
  };
  M.mixB = function (a, b, t) { var f = V.norm(V.lerp(a.f, b.f, t)), u = V.lerp(a.u, b.u, t); return M.look(f, u); };
  M.loc = function (b, p, x, y, z) { return [p[0] + b.r[0] * x + b.u[0] * y + b.f[0] * z, p[1] + b.r[1] * x + b.u[1] * y + b.f[1] * z, p[2] + b.r[2] * x + b.u[2] * y + b.f[2] * z]; };      // その向きの物の、部分の場所 → 世界
  M.dir = function (b, x, y, z) { return [b.r[0] * x + b.u[0] * y + b.f[0] * z, b.r[1] * x + b.u[1] * y + b.f[1] * z, b.r[2] * x + b.u[2] * y + b.f[2] * z]; };
  M.unloc = function (b, p, q) { var d = V.sub(q, p); return [V.dot(d, b.r), V.dot(d, b.u), V.dot(d, b.f)]; };      // 世界 → その物から見た場所
  M.BASE = { r: [1, 0, 0], u: [0, 1, 0], f: [0, 0, 1] };

  // ---- 4x4（列ごと。前 = +z を向くカメラ）
  M.persp = function (fov, asp, n, f) { var t = 1 / Math.tan(fov / 2), o = new Float32Array(16); o[0] = t / asp; o[5] = t; o[10] = (f + n) / (f - n); o[11] = 1; o[14] = -2 * f * n / (f - n); return o; };
  M.view = function (e, b) {
    var r = b.r, u = b.u, f = b.f, o = new Float32Array(16);
    o[0] = r[0]; o[4] = r[1]; o[8] = r[2]; o[12] = -V.dot(r, e); o[1] = u[0]; o[5] = u[1]; o[9] = u[2]; o[13] = -V.dot(u, e); o[2] = f[0]; o[6] = f[1]; o[10] = f[2]; o[14] = -V.dot(f, e); o[15] = 1; return o;
  };
  M.mul4 = function (a, b) { var o = new Float32Array(16), i, j; for (i = 0; i < 4; i++) for (j = 0; j < 4; j++) o[j * 4 + i] = a[i] * b[j * 4] + a[4 + i] * b[j * 4 + 1] + a[8 + i] * b[j * 4 + 2] + a[12 + i] * b[j * 4 + 3]; return o; };
  M.inv4 = function (m) {
    var a = m, o = new Float32Array(16), b00 = a[0] * a[5] - a[1] * a[4], b01 = a[0] * a[6] - a[2] * a[4], b02 = a[0] * a[7] - a[3] * a[4], b03 = a[1] * a[6] - a[2] * a[5], b04 = a[1] * a[7] - a[3] * a[5], b05 = a[2] * a[7] - a[3] * a[6],
      b06 = a[8] * a[13] - a[9] * a[12], b07 = a[8] * a[14] - a[10] * a[12], b08 = a[8] * a[15] - a[11] * a[12], b09 = a[9] * a[14] - a[10] * a[13], b10 = a[9] * a[15] - a[11] * a[13], b11 = a[10] * a[15] - a[11] * a[14], d = 1 / (b00 * b11 - b01 * b10 + b02 * b09 + b03 * b08 - b04 * b07 + b05 * b06);
    o[0] = (a[5] * b11 - a[6] * b10 + a[7] * b09) * d; o[1] = (a[2] * b10 - a[1] * b11 - a[3] * b09) * d; o[2] = (a[13] * b05 - a[14] * b04 + a[15] * b03) * d; o[3] = (a[10] * b04 - a[9] * b05 - a[11] * b03) * d;
    o[4] = (a[6] * b08 - a[4] * b11 - a[7] * b07) * d; o[5] = (a[0] * b11 - a[2] * b08 + a[3] * b07) * d; o[6] = (a[14] * b02 - a[12] * b05 - a[15] * b01) * d; o[7] = (a[8] * b05 - a[10] * b02 + a[11] * b01) * d;
    o[8] = (a[4] * b10 - a[5] * b08 + a[7] * b06) * d; o[9] = (a[1] * b08 - a[0] * b10 - a[3] * b06) * d; o[10] = (a[12] * b04 - a[13] * b02 + a[15] * b00) * d; o[11] = (a[9] * b02 - a[8] * b04 - a[11] * b00) * d;
    o[12] = (a[5] * b07 - a[4] * b09 - a[6] * b06) * d; o[13] = (a[0] * b09 - a[1] * b07 + a[2] * b06) * d; o[14] = (a[13] * b01 - a[12] * b03 - a[14] * b00) * d; o[15] = (a[8] * b03 - a[9] * b01 + a[10] * b00) * d; return o;
  };

  // ---- 当たり: 線分 a→b と 球（中心 c・半径 r）。当たれば線分の上の割合 0〜1、外れは -1
  M.segSph = function (ax, ay, az, bx, by, bz, cx, cy, cz, r) {
    var dx = bx - ax, dy = by - ay, dz = bz - az, l = dx * dx + dy * dy + dz * dz, t = l > 0 ? ((cx - ax) * dx + (cy - ay) * dy + (cz - az) * dz) / l : 0; t = t < 0 ? 0 : t > 1 ? 1 : t;
    var x = ax + dx * t - cx, y = ay + dy * t - cy, z = az + dz * t - cz; return x * x + y * y + z * z <= r * r ? t : -1;
  };
  // 枇榔島の地面（a = 向き、t = まん中から岸まで 0〜1）→ [x, 高さ, z]。形を作る所と、木を立てる所で同じ式を使う
  M.isleAt = function (a, t) { var c = Math.cos(a), s = Math.sin(a), e = 1 + (M.fbm(c * 2.2 + 5, s * 2.2, 3, 3) - 0.5) * 0.55, R = t * 124 * e * (1 + 0.24 * c), n = M.fbm(c * t * 5 + 9, s * t * 5, 1, 4), h = 46 * Math.pow(Math.max(0, 1 - t * t * 1.02), 0.72) * (0.6 + n * 0.85) + 14 * Math.exp(-Math.pow((t - 0.25) * 4, 2)); if (t > 0.86) h = Math.min(h, 9) * (1 - (t - 0.86) / 0.14) + (t > 0.97 ? -6 : 0); return [c * R, h - 1, s * R]; };
  // 点と箱（中心・半分の大きさ）のいちばん近いへだたり（中なら 0）
  M.boxD = function (px, py, pz, cx, cy, cz, hx, hy, hz) { var x = Math.max(0, Math.abs(px - cx) - hx), y = Math.max(0, Math.abs(py - cy) - hy), z = Math.max(0, Math.abs(pz - cz) - hz); return Math.sqrt(x * x + y * y + z * z); };
})(typeof window !== 'undefined' ? window : globalThis);

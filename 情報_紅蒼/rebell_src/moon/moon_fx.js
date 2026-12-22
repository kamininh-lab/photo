// 志布志「紅い月へ」: 粒・爆発・破片・光。FX.boom(...) などで生まれ、毎コマ FX.step(dt, S) → FX.draw(S)
//   場所は世界の座標。奥へ進む区間で「いっしょに前へ流れる」ものは vz に S.v の割合を足しておく
(function (root) {
  'use strict';
  var M = root.MOON, V = M.v, G = M.gl, PI = Math.PI, F = M.fx = {}, R = M.rng(911), clamp = M.clamp, lerp = M.lerp, K = M.PAT, B = M.build;
  F.p = []; F.s = []; F.d = []; F.l = []; F.w = []; F.tm = []; F.shake = 0; F.flash = [0, 0, 0]; F.kick = 0; F.max = 900;

  // ---- 小さな形: 破片・取る物
  function deb(seed) { return function () { var k = M.Kit(), m = k.mat({ c: '#4a4654', m: 0.85, r: 0.35, p: K.panel }), h = k.mat({ c: '#ff7a2a', e: 0.8, p: K.heat }), g = k.mat({ c: '#c79a45', m: 0.9, r: 0.3 }), q = M.rng(seed), i, a = [], n = 5 + q.i(3); for (i = 0; i < n; i++) { var w = i / n * PI * 2, r = q.r(0.5, 1.1); a.push([Math.cos(w) * r, Math.sin(w) * r * 0.7]); } k.use(m); k.plate(a, 'xy', -0.12, 0.12, {}); k.use(seed % 2 ? g : h); k.box(q.r(-0.3, 0.3), q.r(-0.2, 0.2), 0, 0.5, 0.3, 0.5, {}); k.use(h); k.box(q.r(-0.4, 0.4), 0, 0.05, 0.12, 0.9, 0.2, {}); return k.build({ pan: 0.6, ao: false }); }; }
  B.deb1 = deb(3); B.deb2 = deb(8); B.deb3 = deb(17);
  B.itFrag = function () { var k = M.Kit(), a = k.mat({ c: '#4fb0ff', e: 0.9, p: K.ice }), b = k.mat({ c: '#a8e4ff', e: 1, p: K.strip }); k.use(a); k.lathe(0, 0, 0, [[-1.7, 0.02], [-0.35, 0.72], [0.35, 0.72], [1.7, 0.02]], 6, { ax: 'y' }); k.use(b); k.torus(0, 0, 0, 1.5, 0.045, 28, 5); k.at(0, 0, 0, { pitch: 1.2 }, function () { k.torus(0, 0, 0, 1.8, 0.035, 28, 5); }); return k.build({ pan: 1, ao: false }); };
  B.itHeal = function () { var k = M.Kit(), a = k.mat({ c: '#4dffa0', e: 1, p: K.strip }), w = k.mat({ c: '#e8f4ff', m: 0.3, r: 0.3 }); k.use(w); k.torus(0, 0, 0, 2.0, 0.28, 28, 8); k.use(a); k.torus(0, 0, 0, 1.62, 0.09, 28, 6); k.box(0, 0, 0, 1.9, 0.56, 0.5, { b: 0.1 }); k.box(0, 0, 0, 0.56, 1.9, 0.5, { b: 0.1 }); return k.build({ pan: 1, ao: false }); };
  B.itKit = function () { var k = M.Kit(), w = k.mat({ c: '#e4e8ee', m: 0.4, r: 0.35, p: K.panel }), g = k.mat({ c: '#4dffa0', e: 1, p: K.strip }), d = k.mat({ c: '#3a4050', m: 0.8, r: 0.4 }); k.use(w); k.box(0, 0, 0, 3.0, 2.1, 2.1, { b: 0.35 }); k.use(d); k.box(0, 0, 0, 3.2, 0.34, 2.24, { b: 0.1 }); k.use(g); [1.1, -1.1].forEach(function (z) { k.box(0, 0, z, 1.2, 0.36, 0.1, {}); k.box(0, 0, z, 0.36, 1.2, 0.1, {}); }); return k.build({ pan: 1, ao: false }); };
  B.itCross = function () { var k = M.Kit(), r = k.mat({ c: '#ff3a4a', e: 1, p: K.strip }), b = k.mat({ c: '#3aa0ff', e: 1, p: K.strip }), g = k.mat({ c: '#d8b860', m: 0.95, r: 0.25 }); k.use(g); k.torus(0, 0, 0, 2.0, 0.16, 28, 8); k.use(r); k.at(0, 0, 0, { roll: 0.78 }, function () { k.box(0, 0, 0, 3.2, 0.4, 0.4, { b: 0.1 }); }); k.use(b); k.at(0, 0, 0, { roll: -0.78 }, function () { k.box(0, 0, 0.05, 3.2, 0.4, 0.4, { b: 0.1 }); }); return k.build({ pan: 1, ao: false }); };

  // ---- 粒を 1 つ足す
  var D0 = { x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, t: 0, T: 0.6, s0: 1, s1: 2, fr: 40, fe: -1, r: 1, g: 1, b: 1, a: 1, add: 1, rot: 0, vr: 0, drag: 0, asp: 1, fi: 0.05, e: 1 };
  F.add = function (q) { if (F.p.length >= F.max) F.p.shift(); var o = {}, k; for (k in D0) o[k] = D0[k]; for (k in q) o[k] = q[k]; F.p.push(o); return o; };
  F.spark = function (x, y, z, vx, vy, vz, T, w, r, g, b, drag) { if (F.s.length > 700) F.s.shift(); F.s.push({ x: x, y: y, z: z, vx: vx, vy: vy, vz: vz, t: 0, T: T, w: w, r: r, g: g, b: b, dr: drag || 1.2 }); };
  F.deb = function (x, y, z, vx, vy, vz, s, m, T, heat) { if (F.d.length > 110) F.d.shift(); F.d.push({ x: x, y: y, z: z, vx: vx, vy: vy, vz: vz, a: R.r(0, 6), b: R.r(0, 6), c: R.r(0, 6), wa: R.r(-5, 5), wb: R.r(-5, 5), s: s, m: m || 'deb' + (1 + R.i(3)), t: 0, T: T || 1.6, h: heat === undefined ? 0.8 : heat }); };
  F.light = function (x, y, z, r, c, k, T, vz) { F.l.push({ x: x, y: y, z: z, r: r, c: c, k: k, t: 0, T: T || 0.3, vz: vz || 0 }); if (F.l.length > 24) F.l.shift(); };
  F.after = function (t, fn) { F.tm.push({ t: t, f: fn }); };
  F.quake = function (k) { F.shake = Math.max(F.shake, k); };
  F.wave = function (x, y, z, r, T, c, vz, k) { F.w.push({ x: x, y: y, z: z, r: r, t: 0, T: T, c: c, vz: vz || 0, k: k === undefined ? 1 : k }); if (F.w.length > 14) F.w.shift(); };
  F.clear = function () { F.p.length = F.s.length = F.d.length = F.l.length = F.w.length = F.tm.length = 0; F.shake = 0; F.flash = [0, 0, 0]; F.kick = 0; };

  // ---- 爆発。s = 大きさ（1 = ドローン）、vz = 前へ流れる速さ
  F.boom = function (x, y, z, s, vz, o) {
    o = o || {}; vz = vz || 0; var i, n = Math.min(7, 2 + Math.round(s * 1.5)), a, b, c, sp, q = F.p.length > F.max * 0.7 ? 0.5 : 1, tr = o.c || [1, 1, 1];
    F.add({ x: x, y: y, z: z, vz: vz, T: 0.12, s0: s * 3.6, s1: s * 5.4, fr: 40, r: 2.0 * tr[0], g: 1.3 * tr[1], b: 0.8 * tr[2], a: 1 }); F.add({ x: x, y: y, z: z, vz: vz, T: 0.2, s0: s * 9, s1: s * 3, fr: 42, r: 2.4 * tr[0], g: 1.9 * tr[1], b: 1.6 * tr[2], a: 1, rot: R.r(-0.3, 0.3) }); F.add({ x: x, y: y, z: z, vz: vz, T: 0.42 + s * 0.04, s0: s * 1.6, s1: s * 7.5, fr: 41, r: 1.5 * tr[0], g: 0.8 * tr[1], b: 0.55 * tr[2], a: 0.8 });
    for (i = 0; i < n; i++) { a = R.r(0, 6.283); b = R.r(0, 1) * s * 1.1; c = R.r(-1, 1) * s * 0.8; F.add({ x: x + Math.cos(a) * b, y: y + Math.sin(a) * b, z: z + c, vx: Math.cos(a) * s * 2.2, vy: Math.sin(a) * s * 2.2 + 0.6, vz: vz, t: -i * 0.035, T: 0.62 + R() * 0.3 + s * 0.08, s0: s * R.r(1.4, 2.1), s1: s * R.r(2.6, 3.6), fr: 2, fe: 31, r: 1.25 * tr[0], g: 0.80 * tr[1], b: 0.56 * tr[2], a: 1, add: 0.18, rot: R.r(0, 6.28), vr: R.r(-0.7, 0.7), drag: 2 }); }
    for (i = 0; i < (2 + s * 1.4) * q; i++) { a = R.r(0, 6.283); F.add({ x: x + Math.cos(a) * s * 0.7, y: y + Math.sin(a) * s * 0.7, z: z + R.r(-1, 1) * s, vx: Math.cos(a) * s * 1.6, vy: Math.sin(a) * s * 1.6 + 1, vz: vz * 0.8, t: -0.16 - R() * 0.12, T: 1.1 + R() * 0.7, s0: s * 1.5, s1: s * 3.6, fr: 32 + R.i(8), r: 0.17, g: 0.13, b: 0.16, a: 0.5, add: 0, rot: R.r(0, 6.28), vr: R.r(-0.4, 0.4), drag: 1.4 }); }
    for (i = 0; i < (8 + s * 7) * q; i++) { a = R.r(0, 6.283); b = Math.acos(R.r(-1, 1)); sp = R.r(16, 52) * Math.sqrt(s); F.spark(x, y, z, Math.sin(b) * Math.cos(a) * sp, Math.sin(b) * Math.sin(a) * sp, Math.cos(b) * sp + vz, R.r(0.25, 0.8), 0.07 + 0.05 * s, 3.2 * tr[0], 1.5 * tr[1], 0.5 * tr[2], 1.6); }
    if (!o.nodeb) for (i = 0; i < Math.min(9, 2 + s * 2) * q; i++) { a = R.r(0, 6.283); sp = R.r(6, 24) * Math.sqrt(s); F.deb(x, y, z, Math.cos(a) * sp, Math.sin(a) * sp, vz + R.r(-14, 10), R.r(0.4, 0.9) * Math.sqrt(s), null, R.r(0.9, 2.0)); }
    F.light(x, y, z, 22 + s * 22, [1 * tr[0], 0.55 * tr[1], 0.25 * tr[2]], 3.2 + s, 0.34 + s * 0.05, vz);
  };
  // 大きな船がふきとぶ
  F.big = function (x, y, z, s, vz) {
    vz = vz || 0; F.flash = [0.5, 0.42, 0.4]; F.quake(2.2); F.wave(x, y, z, s * 9, 1.1, [1, 0.6, 0.35], vz); F.wave(x, y, z, s * 5, 0.7, [0.5, 0.75, 1], vz); F.add({ x: x, y: y, z: z, vz: vz, T: 0.9, s0: s * 5, s1: s * 26, fr: 41, r: 2.6, g: 1.6, b: 1.1, a: 1 }); F.add({ x: x, y: y, z: z, vz: vz, T: 0.6, s0: s * 30, s1: s * 6, fr: 46, r: 2.6, g: 1.6, b: 1.2, a: 1 }); F.light(x, y, z, s * 40, [1, 0.6, 0.35], 9, 1.2, vz);
    for (var i = 0; i < 9; i++) (function (i) { F.after(i * 0.07, function () { var a = R.r(0, 6.283), r = R.r(0.2, 1.7) * s; F.boom(x + Math.cos(a) * r, y + Math.sin(a) * r * 0.7, z + R.r(-1, 1) * s + vz * i * 0.07, s * R.r(0.5, 1.0), vz * 0.8); }); })(i);
  };
  F.hit = function (x, y, z, c, k, vz) { var i, n = k > 8 ? 9 : 4; F.add({ x: x, y: y, z: z, vz: vz, T: 0.1, s0: 1.4 + Math.min(3, k * 0.14), s1: 2.6 + Math.min(4, k * 0.2), fr: 42, r: c[0] * 2.4, g: c[1] * 2.4, b: c[2] * 2.4, a: 1, rot: R.r(0, 3) }); for (i = 0; i < n; i++) { var a = R.r(0, 6.283), s = R.r(10, 34); F.spark(x, y, z, Math.cos(a) * s, Math.sin(a) * s, vz - R.r(4, 30), R.r(0.12, 0.34), 0.055, c[0] * 2.6, c[1] * 2.6, c[2] * 2.6, 2); } };
  F.rock = function (x, y, z, r, v, vz, ice) { var i, n = Math.round(5 + Math.min(8, r)); for (i = 0; i < n; i++) { var a = R.r(0, 6.283), s = R.r(4, 17); F.deb(x + Math.cos(a) * r * 0.5, y + Math.sin(a) * r * 0.5, z, Math.cos(a) * s, Math.sin(a) * s, vz * 0.3 + R.r(-8, 14), r * R.r(0.1, 0.25), ice ? 'ice1' : 'rock' + (1 + R.i(4)), 1.8, 0); } for (i = 0; i < 6; i++) { var b = R.r(0, 6.283); F.add({ x: x + Math.cos(b) * r * 0.6, y: y + Math.sin(b) * r * 0.6, z: z, vx: Math.cos(b) * 5, vy: Math.sin(b) * 5, vz: vz * 0.2, T: 0.9 + R() * 0.5, s0: r * 0.7, s1: r * 1.8, fr: 32 + R.i(8), r: ice ? 0.35 : 0.30, g: ice ? 0.6 : 0.15, b: ice ? 0.9 : 0.14, a: 0.5, add: ice ? 0.6 : 0, rot: R.r(0, 6), vr: R.r(-0.5, 0.5), drag: 1.6 }); } F.add({ x: x, y: y, z: z, T: 0.16, s0: r * 1.6, s1: r * 2.6, fr: 40, r: 1.6, g: ice ? 1.8 : 0.9, b: ice ? 2.4 : 0.6 }); };
  F.puff = function (x, y, z, s, r, g, b, a, T, vz, add) { F.add({ x: x, y: y, z: z, vx: R.r(-1, 1), vy: R.r(-0.4, 1.4), vz: vz || 0, T: T, s0: s, s1: s * 2.4, fr: 32 + R.i(8), r: r, g: g, b: b, a: a, add: add || 0, rot: R.r(0, 6), vr: R.r(-0.6, 0.6), drag: 1 }); };
  F.glint = function (x, y, z, s, c, T, vz) { F.add({ x: x, y: y, z: z, vz: vz || 0, T: T || 0.3, s0: s, s1: s * 0.4, fr: 42, r: c[0], g: c[1], b: c[2], a: 1, rot: R.r(0, 1) }); };

  // ---- 1 コマ進める
  function mv(a, dt, dr) { var i, n = 0; for (i = 0; i < a.length; i++) { var q = a[i]; q.t += dt; if (q.t >= q.T) continue; if (q.t > 0) { var k = dr ? 1 - (q.drag || q.dr || 0) * dt : 1; if (k < 0) k = 0; q.x += q.vx * dt; q.y += q.vy * dt; q.z += q.vz * dt; if (dr) { q.vx *= k; q.vy *= k; if (q.dr) q.vz *= 1 - 0.3 * dt; } } a[n++] = q; } a.length = n; }
  F.step = function (dt) {
    var i, n; mv(F.p, dt, 1); mv(F.s, dt, 1); mv(F.d, dt, 0); for (i = 0; i < F.p.length; i++) F.p[i].rot += F.p[i].vr * dt; for (i = 0; i < F.d.length; i++) { var d = F.d[i]; d.a += d.wa * dt; d.b += d.wb * dt; }
    n = 0; for (i = 0; i < F.l.length; i++) { var l = F.l[i]; l.t += dt; l.z += l.vz * dt; if (l.t < l.T) F.l[n++] = l; } F.l.length = n; n = 0; for (i = 0; i < F.w.length; i++) { var w = F.w[i]; w.t += dt; w.z += w.vz * dt; if (w.t < w.T) F.w[n++] = w; } F.w.length = n;
    var tm = F.tm; F.tm = []; for (i = 0; i < tm.length; i++) { tm[i].t -= dt; if (tm[i].t <= 0) tm[i].f(); else F.tm.push(tm[i]); }
    F.shake = Math.max(0, F.shake - dt * (1.4 + F.shake * 1.6)); for (i = 0; i < 3; i++) F.flash[i] = Math.max(0, F.flash[i] - dt * (0.9 + F.flash[i] * 2.4)); F.kick = Math.max(0, F.kick - dt * 3);
  };
  // けむり（奥から）→ 光の順に置く
  F.draw = function (mesh) {
    var i, u, q, e, cam = G.cam.p, f = G.cam.b.f, o = G.org; function dep(p) { return (p.x - o[0] - cam[0]) * f[0] + (p.y - o[1] - cam[1]) * f[1] + (p.z - o[2] - cam[2]) * f[2]; }
    var sm = []; for (i = 0; i < F.p.length; i++) { q = F.p[i]; if (q.t < 0) continue; q.dd = dep(q); if (q.dd < 0.5) continue; if (q.add < 0.5) sm.push(q); } sm.sort(function (a, b) { return b.dd - a.dd; }); sm.forEach(one); for (i = 0; i < F.p.length; i++) { q = F.p[i]; if (q.t >= 0 && q.add >= 0.5 && q.dd >= 0.5) one(q); }
    function one(q) { u = q.t / q.T; e = 1 - (1 - u) * (1 - u); var fr = q.fe >= 0 ? lerp(q.fr, q.fe, u) : q.fr, a = q.fe >= 0 ? q.a : q.a * Math.min(1, u / q.fi) * (1 - u) * (q.add < 0.5 ? 1 : 1); G.spr(q.x, q.y, q.z, lerp(q.s0, q.s1, e), fr, q.r, q.g, q.b, a, q.add, q.rot, q.asp); }
    for (i = 0; i < F.s.length; i++) { q = F.s[i]; u = 1 - q.t / q.T; var k = 0.022 + 0.02 * u; G.strk(q.x, q.y, q.z, q.x - q.vx * k, q.y - q.vy * k, q.z - (q.vz - (F.v || 0) * 0.55) * k, q.w * u, q.w * 0.3 * u, q.r, q.g, q.b, u, 0); }
    for (i = 0; i < F.d.length; i++) { q = F.d[i]; u = q.t / q.T; var b = M.basis(q.a, q.b, q.c), s = q.s * (u > 0.75 ? (1 - u) * 4 : 1); G.put(mesh(q.m), b, [q.x, q.y, q.z], s, { h: q.h * Math.max(0, 1 - u * 1.4), s: q.a }); if (q.h > 0.4 && u < 0.6 && R() < 0.35) F.add({ x: q.x, y: q.y, z: q.z, T: 0.4, s0: q.s * 0.6, s1: q.s * 1.4, fr: 32 + R.i(8), r: 0.9, g: 0.35, b: 0.12, a: 0.35, add: 0.6, rot: q.a }); }
    for (i = 0; i < F.w.length; i++) { q = F.w[i]; u = q.t / q.T; e = 1 - (1 - u) * (1 - u); G.put(mesh('fxSph'), M.BASE, [q.x, q.y, q.z], q.r * (0.15 + e * 0.85), { c: q.c, e: 1.6 * q.k * (1 - u), f: 2, h: u, s: 1 }); }
  };
  // 近くて強い光を、4 つまで選ぶ
  F.lights = function (ex, at) { var a = ex.slice(), i; for (i = 0; i < F.l.length; i++) { var l = F.l[i], u = 1 - l.t / l.T; a.push({ x: l.x, y: l.y, z: l.z, r: l.r, c: l.c, k: l.k * u * u }); } a.forEach(function (l) { l.w = l.k * l.r / (30 + V.dist([l.x, l.y, l.z], at)); }); a.sort(function (p, q) { return q.w - p.w; }); return a.slice(0, 4); };
})(typeof window !== 'undefined' ? window : globalThis);

// 志布志「紅い月へ」: よける物の絵・のけぞりとすれすれの光・風の線・道しるべ。moon_view.js から W.dodge として使う
(function (root) {
  'use strict';
  var M = root.MOON, V = M.v, G = M.gl, W = M.scene, F = M.fx, PI = Math.PI, clamp = M.clamp, ss = M.ss, lerp = M.lerp, R = M.rng(424), B0 = M.BASE, D = W.dodge = {};
  var BLUE = [0.45, 1.25, 2.4], X = null;
  function hsh(a, b) { return M.h1(a * 7919 + b * 104729); }
  D.meshes = Object.keys(M.PIECE).concat(Object.keys(M.HOOP), ['oHub', 'bal', 'fence', 'gate', 'gate~']);
  function dir(a) { return M.basis(0, 0, a); }

  // ---- 障害物 1 つ。描いたら true
  //   ぶつかりそうな物は、近づくほど光が強くなる（よける相手が分かるように）
  function danger(S, q) { var dz = q.z - S.z, far = S.v * 1.5; if (S.mode !== 'rail' || dz < 0 || dz > far) return 0; var d = M.obD(q, S.P.x, S.P.y); return d > 5 ? 0 : (1 - dz / far) * (1 - clamp(d - 3, 0, 2) / 2); }
  function dim(dz) { return 0.4 + 0.6 * ss(4, 85, dz); }      // 近くの光は、少しおさえる（まぶしくて、つぎの並びが見えなくならないように）
  function past(dz) { return ss(-13, -1, dz); }      // 船を通りすぎた光は、カメラに近づくほどうすくする（画面が白くならないように）
  D.thing = function (S, q, o, li) {
    var k = q.k, dz = q.z - S.z, e, i, a, c, s, p; if (k === 'rock' || k === 'ice') { e = danger(S, q); if (e) o.f = Math.max(o.f || 0, e * 0.10 * (1 + Math.sin(W.t * 26))); return false; }
    if (k !== 'o' && k !== 'arm' && k !== 'hoop' && k !== 'laser' && k !== 'bal' && k !== 'gate') return false; if (dz < -34) return true; e = danger(S, q); o.e = 1.05 + e * (1.1 + 0.7 * Math.sin(W.t * 26)); p = [q.x, q.y, q.z];
    if (k === 'o') { if (q.mesh === 'oCont') o.c = CC[(q.v || 0) % 4]; G.put(W.mesh(q.mesh), q.rl ? dir(q.rl) : B0, q.mesh === 'pil' || q.mesh === 'beam' ? V.add(p, [0, q.mesh === 'pil' ? -25 * q.sc[1] : 0, 0]) : p, q.sc, o); if (q.rim && dz < 640) rim(q.rim, q.z - q.hz - 0.4, ss(640, 420, dz)); }
    else if (k === 'arm') { for (i = 0; i < q.n; i++) { a = q.a + i / q.n * PI * 2; c = Math.cos(a); s = Math.sin(a); G.put(W.mesh(q.mesh), dir(a), [q.x + c * q.len / 2, q.y + s * q.len / 2, q.z], q.sc, o); if (dz < 260) G.spr(q.x + c * q.len, q.y + s * q.len, q.z - 0.6, 1.5, 40, 2.2, 0.55, 0.3, 0.7); } G.put(W.mesh('oHub'), dir(q.a), [q.x, q.y, q.z - 0.5], [q.hub, q.hub, 1.7], o); }
    else if (k === 'hoop') { G.put(W.mesh(q.mesh), dir(q.a), p, 1, o); if (dz < 640) { c = ss(640, 420, dz); for (i = 0; i < 20; i++) { a = i / 20 * PI * 2; s = (i + 1) / 20 * PI * 2; G.strk(q.x + Math.cos(a) * q.gr, q.y + Math.sin(a) * q.gr, q.z - q.hz, q.x + Math.cos(s) * q.gr, q.y + Math.sin(s) * q.gr, q.z - q.hz, 0.2, 0.2, BLUE[0], BLUE[1], BLUE[2], c * 0.8, 5); } } }
    else if (k === 'laser' && q.big) ray(S, q, dz, e, li);
    else if (k === 'laser') { c = Math.cos(q.rl || 0) * q.hx; s = Math.sin(q.rl || 0) * q.hx; p = past(dz); a = (0.9 + 0.25 * Math.sin(W.t * 31 + q.x) + e * 0.6) * p; if (p > 0) { var n = dim(dz); G.strk(q.x - c, q.y - s, q.z, q.x + c, q.y + s, q.z, 0.95, 0.95, 2.5 * n, 0.42 * n, 0.34 * n, a, 4, q.x); G.strk(q.x - c, q.y - s, q.z, q.x + c, q.y + s, q.z, 0.2, 0.2, 3 * n, 2.2 * n, 1.9 * n, p, 5); } G.put(W.mesh('fence'), dir(q.rl || 0), [q.x - c, q.y - s, q.z], 0.8, { e: 1.4 }); G.put(W.mesh('fence'), dir((q.rl || 0) + PI), [q.x + c, q.y + s, q.z], 0.8, { e: 1.4 }); if (dz > 0 && dz < 110) li.push({ x: q.x, y: q.y, z: q.z, r: 30, c: [1, 0.25, 0.2], k: 1.3 }); }
    else if (k === 'bal') { G.put(W.mesh('bal'), M.basis(q.b, 0, 0), p, q.r * 0.96, o); G.spr(q.x, q.y - q.r, q.z, 1.8, 40, 2.2, 0.5, 0.3, 0.5 + 0.5 * Math.sin(W.t * 5 + q.x)); }
    else { G.put(W.mesh(q.s < 0 ? 'gate' : 'gate~'), B0, [q.x - q.s * 15, q.y - 23, q.z], 1, o); if (dz < 640) { a = q.x - q.s * 15; G.strk(a, q.y - 23, q.z - 3.6, a, q.y + 23, q.z - 3.6, 0.24, 0.24, BLUE[0], BLUE[1], BLUE[2], ss(640, 420, dz), 5); } }
    return true;
  };
  var CC = [[1.0, 0.42, 0.2], [0.24, 0.6, 0.78], [0.95, 0.9, 0.8], [0.72, 0.2, 0.28]];
  function rim(r, z, k) { [[r[0], r[2], r[1], r[2]], [r[1], r[2], r[1], r[3]], [r[1], r[3], r[0], r[3]], [r[0], r[3], r[0], r[2]]].forEach(function (q) { G.strk(q[0], q[1], z, q[2], q[3], z, 0.26, 0.26, BLUE[0], BLUE[1], BLUE[2], k, 5); }); }      // 通れる窓のふちは、青い光

  // 艦砲の光: はじめは細い赤い線（だんだん明るく、はやく点めつ）。着く少し前に、太い光になる
  function ray(S, q, dz, e, li) {
    var c = Math.cos(q.rl) * q.hx, s = Math.sin(q.rl) * q.hx, x0 = q.x - c, y0 = q.y - s, x1 = q.x + c, y1 = q.y + s, u, a; if (!q.on) { if (dz > S.v * 6.5) return; u = q.pre; a = (0.22 + 0.7 * u) * (0.65 + 0.35 * Math.sin(W.t * (9 + 30 * u))); G.strk(x0, y0, q.z, x1, y1, q.z, 0.16 + 0.34 * u, 0.16 + 0.34 * u, 2.6, 0.5, 0.32, a, 5); return; }
    var pa = past(dz + 2); if (pa <= 0) return; u = Math.min(1, (q.t1 || 0) / 0.16); a = (1 + 0.2 * Math.sin(W.t * 37 + q.x) + e * 0.5) * pa; var w = lerp(5.4, 3.1, u), n = dim(dz); G.strk(x0, y0, q.z, x1, y1, q.z, w, w, 2.7 * n, 0.62 * n, 0.4 * n, a, 4, q.z); G.strk(x0, y0, q.z, x1, y1, q.z, w * 0.36, w * 0.36, 3.2 * n, 2.5 * n, 2.1 * n, pa, 5); if (u < 1) G.spr(q.x, q.y, q.z, 30, 40, 1.6, 0.5, 0.3, 0.5 * (1 - u) * pa); if (dz > 0 && dz < 150) li.push({ x: q.x, y: q.y, z: q.z, r: 60, c: [1, 0.35, 0.22], k: 2.2 });
  }

  // ---- 道しるべ（星あかり）: 負けたあとだけ、通れる道を小さな光で見せる
  D.guide = function (S) { if (!S.lane || S.mode !== 'rail' || !S.lane.length || S.over) return; var h = S.help, L = S.lane, end = L[L.length - 1].z, i, z, c, a; if (h < 1) return; var st = 17, z0 = Math.ceil((S.z + 26) / st) * st, n = 14 + h * 6; for (i = 0; i < n; i++) { z = z0 + i * st; if (z > end || z < L[0].z) continue; c = S.laneAt(z); a = (0.35 + 0.2 * h) * ss(0, 30, z - S.z - 20) * (1 - i / n) * (0.7 + 0.3 * Math.sin(W.t * 6 - i)); G.spr(c[0], c[1], z, 1.3, 42, 0.7, 1.5, 2.6, a, 1, W.t + i); G.spr(c[0], c[1], z, 2.2, 40, 0.2, 0.7, 1.6, a * 0.6); } };

  // ---- 速さ 0〜1.2（絵と音の強さに使う）
  D.fast = function (S) { return S.mode === 'rail' ? clamp((S.v - 64) / 110, 0, 1.3) : 0; };
  // 風の線: 画面のふちの近くを流れる。速いほど、いきおいがあるほど多い
  D.wind = function (S) {
    var f = D.fast(S), fl = S.flow || 0, k = clamp(f * 0.75 + fl * 0.5, 0, 1.2), n = Math.round([16, 34, 54][clamp(G.q, 0, 2)] * k), i, C = W.C; if (S.mode !== 'rail' || S.id === 'core' || n < 2 || C.cw > 0.2) return; var rg = 230, col = S.id === 'light' ? [0.5, 1.0, 1.7] : S.id === 'bay' && S.dark < 0.5 ? [1.0, 0.8, 0.95] : S.id === 'run' && !S.inside() ? [0.75, 0.92, 1.25] : [1.05, 0.72, 0.66], L = S.v * (0.07 + 0.05 * fl);
    for (i = 0; i < n; i++) { var u = (S.z * (1.15 + hsh(i, 1) * 0.5) / rg + hsh(i, 2)) % 1, it = Math.floor(S.z * (1.15 + hsh(i, 1) * 0.5) / rg + hsh(i, 2)), a = hsh(i, it % 97 + 3) * PI * 2, r = 15 + hsh(i, it % 89 + 5) * 20, z = S.z + rg * (1 - u) - 30, al = k * ss(rg - 30, rg - 90, z - S.z) * ss(-30, 4, z - S.z) * 0.5, x = C.p[0] + Math.cos(a) * r * 1.35, y = C.p[1] + Math.sin(a) * r; if (al > 0.02) G.strk(x, y, z, x, y, z + L, 0.05 + 0.05 * fl, 0.03, lerp(col[0], 0.7, fl), lerp(col[1], 1.25, fl), lerp(col[2], 2.1, fl), al, 5); }
    if (fl > 0.25 && !C.dead) { var P = S.P, b = C.sb, p = C.sp; if (b && p) for (i = 0; i < 2; i++) { var q = M.loc(b, p, (i ? 4.4 : -4.4), 0.1, -0.8), al2 = (fl - 0.25) * 1.1; G.strk(q[0], q[1], q[2], q[0] - P.vx * 0.05, q[1] - P.vy * 0.05, q[2] - 9 - 12 * fl, 0.16, 0.02, 0.7, 1.4, 2.4, al2, 5); } }
  };

  D.fov = function (S) { return D.fast(S) * 0.11 + (S.flow || 0) * 0.09; };      // 速いほど、画角が広がる
  // ---- ぶつかったときのカメラ: はじかれた向きへゆれて、少し傾く
  D.cam = function (S, dt) {
    var C = W.C, j = C.jolt; if (!j) return; j.t += dt; var u = j.t / 0.7; if (u >= 1) { C.jolt = null; return; } var w = Math.exp(-u * 4.2) * Math.cos(u * 13) * j.s, w2 = Math.exp(-u * 3) * (1 - u) * j.s; C.p = V.add(C.p, [j.x * 1.9 * w, j.y * 1.4 * w, S.mode === 'rail' ? -2.6 * w2 : 0]); C.v = M.rollB(C.v, -j.x * 0.12 * w + j.s * 0.02 * Math.sin(j.t * 70) * w2);
  };
  D.event = function (e, S) {
    var P = S.P, C = W.C, vz = S.mode === 'rail' ? S.v : 0, i, a, k = e.k;
    if (k === 'reel') {
      C.jolt = { t: 0, x: e.nx, y: e.ny, s: e.s }; if (e.s < 0.5) { F.quake(0.5); return; } F.quake(1.5); F.kick = 0; F.flash = [0.15, 0.07, 0.04]; var x = e.x, y = e.y, z = P.z + 2.5; F.glint(x, y, z, 11, [2.8, 1.9, 1.1], 0.22, vz); F.wave(x, y, z, 9, 0.3, [1.4, 0.8, 0.5], vz, 0.9); F.light(x, y, z, 40, [1, 0.6, 0.35], 6, 0.3, vz);
      for (i = 0; i < 30; i++) { a = Math.atan2(e.ny, e.nx) + R.r(-1.3, 1.3); var s = R.r(14, 60); F.spark(x, y, z, Math.cos(a) * s, Math.sin(a) * s, vz * R.r(0.2, 0.9), R.r(0.3, 0.8), 0.10, 3.4, 1.7, 0.6, 1.4); } for (i = 0; i < 5; i++) F.deb(x, y, z, e.nx * R.r(4, 24) + R.r(-9, 9), e.ny * R.r(4, 20) + R.r(-9, 9), vz * R.r(0.3, 0.7), R.r(0.25, 0.55), null, 1.1); for (i = 0; i < 5; i++) F.puff(x + R.r(-1, 1), y + R.r(-1, 1), z - i, 1.2, 0.20, 0.15, 0.17, 0.55, 0.7, vz * 0.6);
    } else if (k === 'graze') {
      var c = e.roll ? [1.6, 1.2, 2.8] : [0.6, 1.7, 2.8]; F.kick = Math.max(F.kick, 0.3); F.glint(e.x, e.y, e.z + 1, 4 + Math.min(5, e.n * 0.6), c, 0.24, vz); for (i = 0; i < 9; i++) F.spark(e.x, e.y + R.r(-0.6, 0.6), e.z + R.r(-1, 2), e.side * R.r(-2, 10), R.r(-7, 7), vz * R.r(0.05, 0.4), R.r(0.2, 0.45), 0.07, c[0] * 1.4, c[1] * 1.4, c[2] * 1.4, 1);
    }
  };
})(typeof window !== 'undefined' ? window : globalThis);

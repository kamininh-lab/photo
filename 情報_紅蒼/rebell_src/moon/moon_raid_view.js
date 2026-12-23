// 志布志「紅い月へ」: ② のほかの区間に足した戦いの絵（moon_raid.js の S.hl・S.pals・S.wreck・S.deck を描く）。moon_war_view.js の W.war につなぐ
//   巡洋艦と駆逐艦（撃つ・けむりを出す・二つに割れる）/ ① の雲の原 / ③B のなぎはらう光の道すじ / ④ の落ちてくる艦と、その影
(function (root) {
  'use strict';
  var M = root.MOON, V = M.v, G = M.gl, F = M.fx, W = M.scene, X = W.X, A = W.war, B = M.build, PI = Math.PI, clamp = M.clamp, lerp = M.lerp, ss = M.ss, mesh = W.mesh, glow = X.glow, burst = X.burst, nova = X.nova, plume = X.plume, R = M.rng(1409);
  var FIRE = [3.8, 1.27, 0.26], ORG = [1, 0.5, 0.16], WHITE = [3, 2.7, 2.2], DARK = [0.26, 0.115, 0.215], LIT = [0.92, 0.46, 0.5];
  function hsh(a, b) { return M.h1(a * 7919 + b * 104729); }

  // 駆逐艦を、まん中で切った前と後ろ（切り口は赤く焼けている）
  function half(side) {
    return function () {
      var kit = M.Kit, d; M.Kit = function () {
        var K = kit.apply(M, arguments), bd = K.build; K.build = function (o) {
          var hot = K.mat({ c: '#ff8238', e: 1, p: M.PAT.heat }), dk = K.mat({ c: '#1a1820', m: 0.7, r: 0.6, p: M.PAT.grill }), i; M.warMesh.cutZ(K, side, -4); K.use(dk).box(0, 0.4, -4 + side * 0.9, 15, 10, 1.8, {}); K.use(hot).box(0, 0.4, -4 - side * 0.1, 11, 6, 0.8, {}); for (i = 0; i < 7; i++) K.use(i % 3 ? dk : hot).box(i * 2.3 - 7, Math.sin(i * 14) * 3.6, -4 - side * 1.2, 1, 1.8, 2.4 + (i * 1.7) % 3, {}); return bd.call(K, o);
        }; return K;
      }; try { d = B.escort(); } finally { M.Kit = kit; } return d;
    };
  }
  B.escF = half(1); B.escB = half(-1);

  // ================================================================ 巡洋艦（blockade）と駆逐艦（escort）
  var KIND = {
    blockade: { f: 'bowWreck', b: 'sternWreck', len: 100, w: 19, q: { g: 1.05, e: 0.6, b: 0.6 }, eng: [[29, 1, -97], [10, 1, -97], [-10, 1, -97], [-29, 1, -97]], L: 40, ew: 4.4, lamp: [0, 47, -49] },
    escort: { f: 'escF', b: 'escB', len: 56, w: 9, q: { g: 0.74, e: 0.34, b: 0.42 }, eng: [[5.4, 1.4, -56], [-5.4, 1.4, -56], [3.6, -7.4, -44], [-3.6, -7.4, -44]], L: 30, ew: 2.7, lamp: [0, 20, -29] }
  };
  function smoke(p, d, r, n, k, seed) {      // 流れるけむりと火。d = 流れる向きと長さ
    for (var i = 0; i < n; i++) { var a = (W.t * 0.62 + i / n + seed) % 1, q = V.mad(p, d, a); G.spr(q[0] + Math.sin(i * 5 + seed) * r * 0.5, q[1] + a * r, q[2], r * (0.7 + a * 2.3), 32 + (i + Math.floor(seed * 7)) % 8, 0.26, 0.17, 0.16, 0.72 * (1 - a) * Math.min(1, a * 6) * k, 0, a * 2.4 + i); if (a < 0.4) glow(q, r * (0.9 + a), FIRE, (0.4 - a) * 1.7 * k); }
  }
  function ship(S, H, li) {
    var K = KIND[H.mesh], o = H.pos(), b = H.b, s = H.s, bad = 1 - H.hp() / H.mhp, fl = 0, u = H.dt; if (!A.fn.seen(o, K.len * s * 1.2)) return; if (H.dead) { wreck(S, H, K, li); return; }
    H.parts.forEach(function (e) { fl = Math.max(fl, e.flash || 0); }); G.put(mesh(H.mesh), b, o, s, { e: 1, f: fl * 0.07, h: bad * 0.1 });
    var dead = H.parts.filter(function (e) { return e.nm === 'eng' && e.dead; }), L = K.L * (1 + 0.06 * Math.sin(W.t * 19 + H.x)); K.eng.forEach(function (e) { if (dead.some(function (d) { return d.P[0] * e[0] > 0; })) return; plume(o, b, e[0], e[1], e[2], s, L * s, K.ew * s, ORG, 0.85); }); var g = M.loc(b, o, 0, 4, -K.len * s * 1.15); li.push({ x: g[0], y: g[1], z: g[2], r: K.len * 1.1, c: ORG, k: 1.3 });
    var m = M.loc(b, o, K.lamp[0] * s, K.lamp[1] * s, K.lamp[2] * s); glow(m, K.w * 0.42 * s, FIRE, 0.45 + 0.35 * Math.sin(W.t * 5 + H.x));
    H.parts.forEach(function (e) { A.fn.part(S, H, e, li, K.q); }); if (bad > 0.35) smoke(M.loc(b, o, K.w * 0.3 * s, K.w * 0.5 * s, K.len * 0.2 * s), V.mul(b.f, -K.len * 0.9 * s), K.w * 0.42 * s, 5, clamp((bad - 0.35) * 2, 0, 1), 0.3);
  }
  // こわれる: 船体にそって爆発が走る → まん中から二つに割れる。gap があれば（脱出）、その間を通りぬける
  function wreck(S, H, K, li) {
    var o = H.pos(), b = H.b, s = H.s, u = H.dt, L = K.len * s, t = Math.max(0, u - 0.9), i, a, near = ss(L * 0.35, L * 1.3, V.dist(o, W.C.p)), way = H.gap !== undefined, end = way || H.id === 'cruiser' ? 1 : 1 - ss(H.T - 1.0, H.T - 0.2, u);
    if (t <= 0) { G.put(mesh(H.mesh), b, o, s, { e: 1 - u, h: 0.17 * ss(0, 0.9, u) }); K.eng.forEach(function (e) { plume(o, b, e[0], e[1], e[2], s, K.L * s * (1 - u), K.ew * s, ORG, 0.85 * (1 - u)); }); }
    else [1, -1].forEach(function (d) {
      var sep = way ? H.gap + t : t * 5 + t * t * 4, q = M.loc(b, o, d * t * 1.4, way ? d * t * 1.2 : d * t * 3 - t * t * 1.4, d * sep), n = M.turnB(b, d * t * (way ? 0.05 : 0.1) * (H.sw || 1), -d * t * (way ? 0.04 : 0.09), d * t * (way ? 0.08 : 0.15)), c = M.loc(n, q, 0, 0, d * 2); if (end < 0.02) return;
      G.put(mesh(d > 0 ? K.f : K.b), n, q, s * end, { e: Math.max(0.08, 0.7 - u * 0.4), h: (0.05 + 0.17 * ss(0.3, 2.2, u)) * (H.hk || 1) }); glow(c, K.w * s * (1.5 + 0.2 * Math.sin(W.t * 23 + d)) * end, FIRE, 0.75 * end * near); smoke(c, V.mad([0, L * 0.35, 0], b.f, -d * L * 0.35), K.w * 0.6 * s, 5, end * near, d > 0 ? 0.2 : 0.7);
      for (i = 0; i < 4; i++) { a = (u * 0.8 + i * 0.27 + (d > 0 ? 0 : 0.13)) % 1; if (u < 3.2) burst(M.loc(n, q, Math.sin(i * 7 + d) * K.w * 0.5 * s, K.w * 0.35 * s, d * L * (0.15 + i * 0.2)), a, L * 0.16 * end * near, i + d * 3 + 9); }
    });
    for (i = 0; i < 9; i++) { a = (u - i * 0.1) / 0.8; if (a > 0 && a < 1) burst(M.loc(b, o, Math.sin(i * 7) * K.w * 0.5 * s, (i % 2 ? 0.7 : 0.1) * K.w * s, L * (-0.86 + i * 0.21)), a, L * (0.24 + 0.1 * hsh(i, 3)) * near, i + 3); }
    nova(o, u - 0.9, L * 0.62 * near, 21); if (!way) nova(M.loc(b, o, 0, 4, -L * 0.6), u - 1.7, L * 0.42 * near, 43); li.push({ x: o[0] - o[0] * 0.3, y: o[1] + K.w, z: o[2] - K.w * 1.6, r: L * 2.6, c: [1, 0.45, 0.14], k: 9 * (u < 0.9 ? u * 0.4 : Math.exp(-1.7 * (u - 0.9))) * near });
  }
  A.hulks.blockade = A.hulks.escort = ship;

  // ================================================================ ② 砲火の道: 道のわきの景色の艦（船の届かない所にある）。描いたら true
  //   遠いうちは軽い形。br = 船団の一斉射撃で折れた時刻、hot = 前からこわれている艦（切り口が赤い）
  var GUNS = [[0, 55, 150, 0, 1], [0, 57, 40, 0, 1], [62, -8, 100, 0.94, 0.34], [-62, -8, 100, -0.94, 0.34], [66, -8, -96, 0.94, 0.34], [-66, -8, -96, -0.94, 0.34]];
  A.fn.scene = function (S, q, li) {
    if (S.id !== 'run') return false; var dz = q.z - S.z, end = S.cave[1]; if (S.inside() && q.z > end + 60 && end - S.z > 900) return true;      // 船倉の中では、出口が見えるまで外を描かない
    var K = KIND[q.m], o = [q.x, q.y, q.z], b = M.basis(q.yaw, q.pitch, q.roll), s = q.s, L = V.dist(o, W.C.p), i, a, p;
    if (K) {
      if (q.br !== undefined) { wreck(S, { pos: function () { return o; }, b: b, s: s, dt: S.t - q.br, T: 99, id: 'cruiser', mesh: q.m, sw: q.x > 0 ? -1 : 1, hk: 0.4 }, K, li); return true; }
      var big = q.m === 'blockade', near = big ? 200 * s > L * 0.32 : L < 900, k = ss(2600, 2350, dz); if (k < 0.02) return true; G.put(mesh(near ? q.m : big ? 'farA' : 'farB'), b, o, s * k * (near || big ? 1 : 0.56), { e: 1 }); if (L < 1500) glow(M.loc(b, o, K.lamp[0] * s, K.lamp[1] * s, K.lamp[2] * s), K.w * 0.42 * s, FIRE, 0.45 + 0.35 * Math.sin(W.t * 5 + q.x));
      if (L < 520) K.eng.forEach(function (e) { plume(o, b, e[0], e[1], e[2], s, K.L * s, K.ew * s, ORG, 0.8); }); return true;
    }
    if (q.m === 'gerF' || q.m === 'gerB') {
      G.put(mesh(q.m), b, o, s, { e: 1 }); if (q.m === 'gerF' || dz > 1500) return true; GUNS.forEach(function (g, i) { p = M.loc(b, o, g[0] * s, g[1] * s, g[2] * s); A.fn.part(S, { b: b }, { nm: 'gun', x: p[0], y: p[1], z: p[2], n: [g[3], g[4]], seed: i / 7, on: true }, li); });
      [44, -44].forEach(function (x) { plume(o, b, x, -16, -238, s, (96 + Math.sin(W.t * 11 + x) * 5) * s, 10.5 * s, ORG, 0.9); }); return true;
    }
    if (q.m === 'cetusH') { G.put(mesh(q.m), b, o, s, { e: 1 }); G.put(mesh('fxSph'), b, [o[0], o[1] + 6, o[2] + 4], [64, 62, 246], { c: [1, 0.55, 0.3], e: 0.21, f: 0, s: 26, w: 0.04 }); [-13, 0, 13].forEach(function (x, i) { plume(o, b, x, 2 - Math.abs(x) * 0.2, -216, 1, 46 + Math.sin(W.t * 9 + i) * 3, 7.4, ORG, 0.9); }); return true; }
    if (q.hot && dz < 1500) { G.put(mesh(q.m), b, o, s, { e: 0.3, h: 0.05 }); glow(o, 17 * s, FIRE, 0.4 + 0.12 * Math.sin(W.t * 9 + q.z)); smoke(o, V.mad([0, 30 * s, 0], b.f, (q.m === 'bowWreck' ? -50 : 50) * s), 9 * s, 4, 0.8, (q.z * 0.37) % 1); return true; }
    if (q.m === 'tunM' && dz < 1500) { G.put(mesh(q.m), b, o, s, { e: 1 }); for (i = 0; i < 7; i++) { a = i / 7 * PI * 2 + 0.3; p = [o[0] + Math.cos(a) * 40, o[1] + Math.sin(a) * 36, o[2] - 7 * b.f[2]]; glow(p, 7 + 2 * Math.sin(W.t * 13 + i * 2), FIRE, 0.55); if (i % 2) smoke(p, [Math.cos(a) * 14, 18 + Math.sin(a) * 8, -24 * b.f[2]], 5, 3, 0.7, i * 0.21); } if (dz > 0 && dz < 420) li.push({ x: 0, y: 1, z: q.z - 16, r: 90, c: ORG, k: 2 }); return true; }
    return false;
  };

  // ================================================================ ① 雲の原: 船の下に広がる雲。暗い底の上に、月の光を受けた明るい頭をのせて、もくもくした形にする
  function deck(S) {
    if (S.id !== 'bay' || !S.deck) { D.dk = 0; return; } var y = S.deck - S.alt; if (y < -470) return; D.dk = Math.min(1, (D.dk || 0) + W.dt * 1.4); var k = D.dk * ss(-470, -330, y), C = W.C.p, cz = 92, cx = 100, j0 = Math.floor((S.z - 40) / cz), i, j, H = S.hl && S.hl[0], up = 0, hx = 0, hz = 0; if (H) { up = Math.exp(-Math.pow((H.y - y + 6) / 46, 2)); hx = H.x; hz = S.z + H.z; }
    function puff(x, yy, z, s, f, c, l, a, r) { var d = Math.hypot(x - C[0], yy - C[1], z - C[2]); a *= ss(14, 120, d) * k; if (a > 0.02) G.spr(x, yy, z, s, 48 + f, c[0] * l, c[1] * l, c[2] * l, a, 0, r, 2.0); }
    for (j = j0 + 11; j >= j0; j--) for (i = -6; i <= 6; i++) {
      var h = hsh(i + 40, j + 7), g = hsh(i + 90, j + 3), f = hsh(i + 17, j + 61), x = i * cx + (h - 0.5) * 84, z = j * cz + (g - 0.5) * 80; if (Math.abs(x) > 240 + (z - S.z) * 0.62) continue;
      var n = ss(0.34, 0.66, M.fbm(x * 0.0052, z * 0.0034, 4.7, 3)), e = up ? Math.exp(-(Math.pow((x - hx) / 74, 2) + Math.pow((z - hz) / 120, 2))) * up : 0, yy = y - 24 + n * 26 + (h - 0.5) * 14 + e * 34, far = 1 - ss(860, 1090, z - S.z);
      puff(x, yy, z, 62 + g * 30 + e * 16, Math.floor(h * 7.99), DARK, 0.75 + n * 0.75 + e * 0.5, far * 0.97, (g - 0.5) * 0.4); if (z - S.z < 700 && n + e > 0.3) puff(x + (f - 0.5) * 50, yy + 13 + n * 9, z - 14, 25 + f * 24 + e * 12, Math.floor(f * 7.99), LIT, 0.55 + n * 0.55 + e * 0.4, far * (0.28 + 0.5 * n + e * 0.3) * (1 - ss(480, 700, z - S.z)), (f - 0.5) * 0.7);
    }
    if (H && !H.dead && H.y < y + 4) { var q = clamp((y - H.y) / 120, 0, 1); glow([H.x, y - 12, S.z + H.z - 60], 70, ORG, 0.5 * (1 - q)); glow([H.x + 8, y - 8, S.z + H.z + 10], 46, FIRE, 0.22 * (1 - q)); }      // 雲の下で、灯りが動く
    if (H && H.dead && H.y < y + 10) for (i = 0; i < 3; i++) { var t = (H.dt * 1.7 + i * 0.33) % 1; glow([H.x + Math.sin(i * 9 + Math.floor(H.dt * 1.7 + i * 0.33) * 5) * 40, y - 14, S.z + H.z + (i - 1) * 44], 74, FIRE, 0.6 * Math.pow(1 - t, 2)); }      // しずんだあと、雲の中で光る
  }

  // ================================================================ ③B なぎはらう光の道すじ。先に細い線が通った所を、光が通る
  function sweeps(S) { S.bm.forEach(function (b) { if (!b.sweep) return; var a = b.sweep[0], z = b.sweep[1], u = clamp(b.t < b.tele ? b.t / b.tele : (b.t - b.tele) / b.dur, 0, 1), m = V.lerp(a, z, u), k; if (b.t < b.tele) { k = 0.4 + 0.12 * Math.sin(W.t * 40); G.strk(a[0], a[1], S.z, m[0], m[1], S.z, b.r, b.r, 1.7, 0.2, 0.14, k, 5); } else if (u < 1) G.strk(m[0], m[1], S.z, z[0], z[1], S.z, b.r, b.r, 1.9, 0.24, 0.16, 0.5, 5); }); }

  // ================================================================ ④ 谷の上から落ちてくる艦。落ちる所に、影と赤い枠
  // 落ちてくる所の印: 黒い影・赤いわく・四すみの光の柱・下を向いた矢印（遠くからでも、どこに落ちるか分かるように）
  var RED = [3.6, 0.42, 0.26];
  function mark(S, w) {
    var y = -S.alt, k = w.st === 'fall' ? w.shadow : 0, B = w.box, i, z; if (k <= 0 || !B) return; var x0 = B.x - B.hx, x1 = B.x + B.hx, z0 = B.z - B.hz, z1 = B.z + B.hz, zn = Math.max(z0, S.z + 4), u = clamp(w.t / 2.35, 0, 1), p = 0.62 + 0.38 * Math.sin(W.t * (12 + 16 * u)), H = 34 * k;
    function ln(xa, ya, za, xb, yb, zb, r, q) { G.strk(xa, y + ya, za, xb, y + yb, zb, r, r, RED[0], RED[1], RED[2], q, 5); }
    for (i = 0; i < 9; i++) { z = lerp(z1, zn, i / 8); G.spr(B.x, y + 5 + u * 3, z, 11 + u * 11, 40, 0, 0, 0, 0.95 * k, 0, 0, 2.2); }
    ln(x0, 4, zn, x0, 4, z1, 0.9, k * p); ln(x1, 4, zn, x1, 4, z1, 0.9, k * p); ln(x0, 4, z0, x1, 4, z0, 0.9, k * p); ln(x0, 4, z1, x1, 4, z1, 0.9, k * p);
    [[x0, z0], [x1, z0], [x0, z1], [x1, z1]].forEach(function (c, j) { if (c[1] < S.z + 4) return; ln(c[0], 0, c[1], c[0], H, c[1], j < 2 ? 0.8 : 0.6, k * 0.85); glow([c[0], y + H, c[1]], 3.4 + p * 1.6, RED, k); });
    for (i = 0; i < 3; i++) { var q = (W.t * 1.1 + i / 3) % 1, h = lerp(62, 16, q), a = k * Math.sin(q * PI); if (z0 < S.z + 10) break; ln(B.x - 11, h + 9, z0, B.x, h, z0, 1.1, a); ln(B.x + 11, h + 9, z0, B.x, h, z0, 1.1, a); }
  }
  function fallen(S, li) {
    var w = S.wreck; if (!w) return; var b = M.basis(w.yaw, w.pitch, w.roll), p = [w.x, w.y, w.z], gy = -S.alt, i, q, n, u, g = w.from, t = w.t;
    if (w.st === 'fly') {
      G.put(mesh('blockade'), b, p, 1, { e: 0.8, h: 0.12 }); [29, 10, -10, -29].forEach(function (x, j) { if (j !== 1) plume(p, b, x, 1, -97, 1, 30 + 9 * Math.sin(W.t * 23 + j), 4.4, ORG, 0.55 + 0.3 * Math.sin(W.t * 31 + j * 2)); }); smoke(M.loc(b, p, 6, 10, 10), V.mad([0, 26, 0], b.f, -120), 13, 7, 1, 0.1); smoke(M.loc(b, p, -12, 4, -50), V.mad([0, 18, 0], b.f, -90), 10, 5, 1, 0.6);
      for (i = 0; i < 3; i++) { q = t * 0.9 + i / 3; n = Math.floor(q); burst(M.loc(b, p, Math.sin(n * 5 + i) * 16, 8 + hsh(n, i) * 12, -70 + hsh(n, i + 4) * 150), q % 1 / 0.8, 26 + 14 * hsh(n, i + 8), n + i); } li.push({ x: p[0] + 50, y: p[1] - 20, z: p[2] - 90, r: 260, c: FIRE, k: 2.2 }); return;
    }
    u = w.st === 'fall' ? clamp(t / 2.35, 0, 1) : 1; G.put(mesh('bowWreck'), b, p, 1, { e: 0.35, h: 0.2 }); glow(p, 30 + 4 * Math.sin(W.t * 21), FIRE, 0.8 * ss(20, 120, V.dist(p, W.C.p))); smoke(M.loc(b, p, 0, 6, 4), V.mad([0, 74, 0], b.f, u < 1 ? -40 : 10), 13, 8, ss(24, 130, V.dist(p, W.C.p)), 0.4); smoke(M.loc(b, p, -6, 9, 50), [-10, 60, 0], 9, 5, ss(24, 130, V.dist(p, W.C.p)), 0.8);
    q = [lerp(g[0], -172, u), lerp(g[1], gy + 12, u * u), lerp(g[2], w.gz + 74, u)]; n = M.basis(g[3] - u * 0.9, -0.5 * Math.sin(u * PI * 0.8), g[4] - u * 0.5); G.put(mesh('sternWreck'), n, q, 1, { e: 0.3, h: 0.2 }); smoke(q, [-14, 90, 0], 16, 7, 1, 0.9); glow(q, 34, FIRE, 0.7);
    nova([g[0], g[1], g[2]], t, 72, 7); if (w.st === 'fall') { li.push({ x: p[0], y: p[1] + 10, z: p[2] - 20, r: 260, c: FIRE, k: 2.4 }); for (i = 0; i < 5; i++) { q = (t * 1.5 + i * 0.2) % 1; burst(M.loc(b, p, Math.sin(i * 5) * 12, 6, i * 20), q, 20, i); } } else { li.push({ x: w.gx + 12, y: gy + 24, z: w.gz - 50, r: 150, c: FIRE, k: 1.8 + 0.4 * Math.sin(W.t * 17) }); nova([w.gx, gy + 14, w.gz - 10], t - 2.35, 46, 13); nova([-172, gy + 16, w.gz + 74], t - 2.6, 60, 29); }
  }

  // ================================================================ つなぐ
  var D = W.raid = {
    start: function () { D.dk = 0; },
    sky: function (S) { deck(S); if (S.wreck) mark(S, S.wreck); },
    draw: function (S, li) { var i; if (S.pals && !S.inside()) for (i = 0; i < S.pals.length; i++) A.fn.ally(S, S.pals[i], li); fallen(S, li); if (S.id === 'light') sweeps(S); },
    event: function (e, S) {
      var k = e.k, i, a, v = S.v; if (k === 'cut') {      // 石をたち切る
        F.quake(0.7); F.glint(e.x, e.y, e.z, e.r * 5, WHITE, 0.4, 0); for (i = 0; i < 34; i++) { a = R.r(0, 6.283); F.spark(e.x + e.d[0] * R.r(-1, 1) * e.r, e.y + e.d[1] * R.r(-1, 1) * e.r, e.z + e.d[2] * R.r(-1, 1) * e.r, Math.cos(a) * R.r(14, 46), Math.sin(a) * R.r(14, 46), R.r(-20, 24), R.r(0.4, 0.9), 0.12, 3, 1.3, 0.4); } F.wave(e.x, e.y, e.z, e.r * 2.1, 0.32, [1.1, 0.5, 0.25], 0, 0.4);
      } else if (k === 'fall') { F.quake(0.8); F.flash = [0.16, 0.10, 0.06]; } else if (k === 'crash') {      // 地面へ落ちた
        F.quake(1.5); F.flash = [0.2, 0.12, 0.08]; F.wave(e.x, e.y, e.z, 90, 0.9, [1.2, 0.55, 0.35], 0, 0.8); for (i = 0; i < 40; i++) { a = R.r(0, 6.283); var r = R.r(10, 30), s = R.r(8, 34); F.add({ x: e.x + Math.cos(a) * r * 0.8, y: e.y + R.r(-2, 3), z: e.z + Math.sin(a) * r * 2, vx: Math.cos(a) * s, vy: R.r(4, 22), vz: Math.sin(a) * s, T: R.r(1.0, 2.0), s0: R.r(4, 8), s1: R.r(16, 30), fr: 32 + R.i(8), r: 0.34, g: 0.15, b: 0.13, a: 0.6, add: 0, rot: R.r(0, 6), vr: R.r(-0.5, 0.5), drag: 1.4 }); } for (i = 0; i < 20; i++) F.spark(e.x + R.r(-12, 12), e.y + 4, e.z + R.r(-40, 40), R.r(-30, 30), R.r(10, 50), R.r(-20, 20), R.r(0.6, 1.2), 0.16, 3, 1.3, 0.4);
      }
    }
  };
})(typeof window !== 'undefined' ? window : globalThis);

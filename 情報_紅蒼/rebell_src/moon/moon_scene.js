// 志布志「紅い月へ」: 物語の場面（港・月からの帰り道・夜明け）。M.newSim('port' | 'space' | 'home') で作り、会話の合図は S.cue(ev)
//   S.cam = いまのカメラ（moon_view.js が使う）、S.paint(li) = 花びら・光の帯・札（毎コマ描く）、S.eng = エンジンの火（0〜1）
(function (root) {
  'use strict';
  var M = root.MOON, V = M.v, PI = Math.PI, DT = 1 / 60, SEC = M.SEC, B = M.build = M.build || {}, clamp = M.clamp, lerp = M.lerp, ss = M.ss, damp = M.damp;

  // ---------------------------------------------------------------- 形: 渡し守の舟（番傘と行灯）・札
  B.wasen = function () {      // 木の舟。長さ 約 8、水の線 y = 0。人の形は作らず、赤い番傘で舟の主を見せる
    var K = M.Kit(), P = M.PAT, wood = K.mat({ c: '#6b4a30', m: 0, r: 0.75, p: P.panel }), dk = K.mat({ c: '#3a271a', m: 0, r: 0.8 }), red = K.mat({ c: '#b81e2c', m: 0, r: 0.6, e: 0.10 }), rib = K.mat({ c: '#1c1416', m: 0.1, r: 0.6 }), pap = K.mat({ c: '#ffcf8a', m: 0, r: 0.8, e: 2.6 }), i, a;
    function sec(z, w, y, d) { return { z: z, p: [[-w, y], [-w * 0.92, y - d * 0.55], [-w * 0.45, y - d], [w * 0.45, y - d], [w * 0.92, y - d * 0.55], [w, y], [w * 0.88, y], [w * 0.8, y - d * 0.5], [-w * 0.8, y - d * 0.5], [-w * 0.88, y]] }; }
    K.use(wood); [[-4.2, 0.55, 1.05, 0.7], [-3.2, 0.92, 0.72, 0.95], [-1.2, 1.12, 0.52, 0.95], [1.2, 1.08, 0.52, 0.95], [3.0, 0.72, 0.8, 0.9], [4.4, 0.14, 1.5, 0.5]].reduce(function (p, q) { if (p) hullBox(p, q); return q; }, null);
    function hullBox(p, q) { var A = sec(p[0], p[1], p[2], p[3]).p, C = sec(q[0], q[1], q[2], q[3]).p, n = A.length, k; for (k = 0; k < n; k++) { var j = (k + 1) % n; K.quad([A[k][0], A[k][1], p[0]], [A[j][0], A[j][1], p[0]], [C[j][0], C[j][1], q[0]], [C[k][0], C[k][1], q[0]]); K.quad([C[k][0], C[k][1], q[0]], [C[j][0], C[j][1], q[0]], [A[j][0], A[j][1], p[0]], [A[k][0], A[k][1], p[0]]); } }
    K.use(dk); [-2.4, 0.2, 2.2].forEach(function (z) { K.box(0, 0.42, z, 1.9, 0.12, 0.5, {}); }); K.pipe([[0.7, -1.2, -4.6], [0.55, 1.4, -3.6], [0.35, 4.2, -2.6]], 0.06, 6);
    K.use(rib); K.pipe([[0, 0.4, -0.6], [0.12, 2.9, -0.7]], 0.05, 6); for (i = 0; i < 16; i++) { a = i / 16 * PI * 2; var b = (i + 1) / 16 * PI * 2, R1 = 1.75, y1 = 2.36, y0 = 3.0; K.use(i % 2 ? red : red); var p0 = [0.12, y0, -0.7], p1 = [0.12 + Math.cos(a) * R1, y1, -0.7 + Math.sin(a) * R1], p2 = [0.12 + Math.cos(b) * R1, y1, -0.7 + Math.sin(b) * R1]; K.tri(p0, p2, p1); K.tri(p0, p1, p2); K.use(rib); K.pipe([[p0[0], p0[1] + 0.02, p0[2]], [p1[0], p1[1] + 0.02, p1[2]]], 0.022, 4); }
    K.use(dk); K.pipe([[0, 0.9, 3.4], [0, 2.3, 3.5], [0, 2.4, 4.3]], 0.05, 6); K.use(pap); K.cyl(0, 1.85, 4.3, 0.3, 0.3, 0.8, 10, { ax: 'y' }); K.use(dk); K.cyl(0, 2.28, 4.3, 0.2, 0.2, 0.1, 10, { ax: 'y' }); K.cyl(0, 1.42, 4.3, 0.2, 0.2, 0.1, 10, { ax: 'y' }); return K.build({ pan: 1.2 });
  };
  B.hanacard = function () {      // 花札（月にすすき、の形だけ）
    var K = M.Kit(), w = K.mat({ c: '#e8e0d0', m: 0, r: 0.6 }), r = K.mat({ c: '#c01f2a', m: 0, r: 0.5, e: 0.25 }), k = K.mat({ c: '#17141a', m: 0, r: 0.6 }), y = K.mat({ c: '#ffe9b0', m: 0, r: 0.5, e: 1.2 }); K.use(k); K.box(0, 0, 0, 1.3, 2.0, 0.06, { b: 0.02 }); K.use(r); K.box(0, 0.12, 0.034, 1.14, 1.6, 0.02, {}); K.use(y); K.cyl(0, 0.36, 0.05, 0.36, 0.36, 0.02, 16, {}); K.use(w); K.box(0, 0, -0.036, 1.14, 1.84, 0.02, {}); K.use(k); (function () { var i, a, n = 9, p = []; for (i = 0; i <= n; i++) { a = -0.57 + 1.14 * i / n; p.push([a, -1.25 + Math.sqrt(0.9025 - a * a), 0.058]); } for (i = 0; i < n; i++) K.quad([p[i][0], -0.68, 0.058], [p[i + 1][0], -0.68, 0.058], p[i + 1], p[i]); })(); return K.build({ pan: 1 });
  };

  // ---------------------------------------------------------------- カメラの切りかえ。1 つの絵 = {p, a, p2, a2, T, f, f2}
  function director(S, SH) {
    var c = null, t = 0; S.cam = { p: [0, 3, -16], a: [0, 1, 0], f: 0.9 };
    S.shot = function (n) { if (!SH[n]) return; c = SH[n]; t = 0; S.shotN = n; if (c.go) c.go(); step(0); };
    // free でなければ、会話の枠にかくれないよう見るものを少し上へ
    function step(dt) { if (!c) return; t += dt; var u = M.out(clamp(t / (c.T || 8), 0, 1)), p = c.p2 ? V.lerp(c.p, c.p2, u) : c.p.slice(), a = c.a2 ? V.lerp(c.a, c.a2, u) : c.a.slice(), d = Math.max(0, t - (c.T || 8)) * 0.02; if (c.fola) a = V.add(a, c.fola(t)); p[0] += Math.sin(t * 0.5) * 0.12 + d; p[1] += Math.sin(t * 0.7 + 1) * 0.07; var f = lerp(c.f || 0.8, c.f2 || c.f || 0.8, u); if (!c.free) a = [a[0], a[1] - V.dist(p, a) * Math.tan(f / 2) * 0.26, a[2]]; S.cam = { p: p, a: a, f: f }; S.key = c.key || null; }
    S.camStep = step;
  }
  function base(S) { S.base = 0; S.v = 0; S.hold = true; S.quiet = true; S.scene = true; S.eng = 0; S.fx = {}; S.env = []; S.P.x = S.P.y = 0; }
  function harbor(S) {      // 夜と朝の港で同じ物
    var i, R = M.rng(5); for (i = 0; i < 4; i++) S.scn('quay', { x: -7, z: -190 + i * 200, sea: 1, len: 110 }); [[-12, 58, 0.4], [-12, 190, 1.1], [-12, 330, 0.2], [-12, -110, 0.8]].forEach(function (q) { S.scn('crane', { x: q[0] - 1, z: q[1], sea: 1, y: 6, len: 40, sw: q[2] }); }); for (i = 0; i < 6; i++) S.scn('boxes', { x: -46 - R.r(0, 16), z: -96 + i * 74, sea: 1, y: 6, len: 40, yaw: i % 2 ? PI / 2 : 0 });
    S.scn('lhouse', { x: 74, z: 210, sea: 1, y: -2, len: 40 }); [[34, 70, 1], [30, 150, 2], [44, -40, 3]].forEach(function (q) { S.scn('buoy', { x: q[0], z: q[1], sea: 1, len: 4, bob: q[2] }); }); S.scn('ferry', { x: 128, z: 330, sea: 1, len: 90, yaw: -0.5, lights: 1 });
  }
  function hover(S) { S.P.y = Math.sin(S.t * 1.1) * 0.14; S.P.roll = Math.sin(S.t * 0.8) * 0.02; }
  function mates(S, a, b) { S.wing('saki', a[0], a[1], a[2]); S.wing('hina', b[0], b[1], b[2]); S.wm.forEach(function (w) { w.yaw = 0; w.home = [w.x, w.y, w.z]; }); }
  function bob(S) { S.wm.forEach(function (w, i) { w.x = w.home[0] + (w.dx || 0); w.y = w.home[1] + Math.sin(S.t * 1.2 + i * 2) * 0.22 + (w.dy || 0); w.z = w.home[2] + (w.dz || 0); w.roll = Math.sin(S.t * 0.9 + i) * 0.03; }); }
  // 光の帯: 道 pts にそって、青い光が流れる
  function ribbon(pts, t, w, k, sp, seed) {
    var G = M.gl, n = 26, i, e = [0, 0, 0], q = [0, 0, 0], L = pts.length - 1; function at(u, o) { u = clamp(u, 0, 1) * L; var j = Math.min(L - 1, Math.floor(u)), f = u - j, a = pts[Math.max(0, j - 1)], b = pts[j], c = pts[j + 1], d = pts[Math.min(L, j + 2)], m; for (m = 0; m < 3; m++) o[m] = 0.5 * (2 * b[m] + (c[m] - a[m]) * f + (2 * a[m] - 5 * b[m] + 4 * c[m] - d[m]) * f * f + (3 * b[m] - a[m] - 3 * c[m] + d[m]) * f * f * f); return o; }
    for (i = 0; i < n; i++) { at(i / n, e); at((i + 1) / n, q); G.strk(e[0], e[1], e[2], q[0], q[1], q[2], w, w, 0.10, 0.36, 1.1, 0.26 * k, 5); G.strk(e[0], e[1], e[2], q[0], q[1], q[2], w * 0.22, w * 0.22, 0.4, 0.9, 2.2, 0.5 * k, 5); }
    for (i = 0; i < 16; i++) { var u = (i / 16 + t * (sp || 0.1)) % 1, f = Math.sin(u * PI); at(u, e); at(Math.max(0, u - 0.05), q); e[1] += Math.sin(u * 30 + i) * w * 0.8; G.strk(q[0], q[1], q[2], e[0], e[1], e[2], w * 0.10, w * 0.34, 0.5, 1.0, 2.6, 0.8 * k * f, 6); if (i % 2) G.spr(e[0], e[1], e[2], w * 1.5, 42, 0.5, 1.1, 2.6, 0.8 * k * f); }
  }

  // ================================================================ 出発: 夜の志布志の港
  SEC.port = function (S) {
    base(S); S.alt = 1.9; S.env = [{ k: 'sea' }]; harbor(S); mates(S, [19, 3.4, 22], [11, 0.2, 10]); S.dark = 0; var P = S.P, X = S.fx, i, R = M.rng(77), pet = [], wal = [], car = []; X.kado = 0; X.wall = 0; X.boat = 0; X.cards = -1; X.go = -1; X.ship = { x: 17, z: 132 }; S.lockCtl = 1;
    for (i = 0; i < 70; i++) pet.push([R.r(-26, 60), R.r(0, 26), R.r(30, 128), R.r(0.35, 0.8), R.r(0, 6)]); for (i = 0; i < 520; i++) wal.push([R.r(-64, 96), R(), R.r(-7, 7), R.r(1.0, 2.4), R.r(0, 6), R.r(0.6, 1.4)]); for (i = 0; i < 14; i++) car.push([R.r(-9, 9), R.r(-3, 6), R.r(0, 0.35), R.r(5, 11), R.r(0, 6)]);
    director(S, {
      ship: { p: [17, 9, -48], a: [-1, 6, 30], p2: [8.2, 3.0, -15.5], a2: [0.6, 2.6, 10], T: 7, f: 0.95, f2: 0.86 }, front: { p: [6.6, 1.7, 12.5], a: [0.4, 0.5, 0], p2: [4.2, 2.1, 12.8], T: 10, f: 0.6, key: [0.55, 0.62, 0.56] },
      wing: { p: [8.4, 2.4, -2.4], a: [3.0, 0.1, -0.6], p2: [6.6, 3.6, 1.6], a2: [2.6, 0.1, -0.7], T: 12, f: 0.56 }, wings: { p: [2.6, 3.4, -8.5], a: [13, 1.8, 15], p2: [4.6, 3.2, -7.5], a2: [15, 2.4, 18], T: 9, f: 0.66 }, moon: { p: [0.4, 1.0, -15], a: [6, 9, 40], p2: [0.8, 1.7, -14], a2: [7, 13.5, 46], T: 9, f: 0.72, f2: 0.62 },
      kado: { p: [6, 3.6, -11], a: [15, 4.6, 130], p2: [7, 3.8, -5], a2: [16, 4.8, 130], T: 10, f: 0.40, f2: 0.32 }, wall: { p: [4, 4.6, -15], a: [10, 9, 90], p2: [4, 5.4, -17], T: 9, f: 0.78 }, boat: { p: [15, 0.7, 26], a: [8, 1.2, 46], p2: [13.6, 1.0, 28], a2: [7, 1.4, 46], T: 8, f: 0.52 },
      cards: { p: [13, 3.2, 24], a: [6, 7, 92], p2: [12, 3.8, 20], T: 6, f: 0.80 }, engine: { p: [7.6, 1.5, -12.5], a: [0.4, 0.5, -1], p2: [5.4, 1.2, -13], T: 6, f: 0.62 },
      launch: { free: 1, p: [8.5, 0.9, 13], a: [0, 0.8, 0], T: 3.4, f: 0.92, f2: 0.5, fola: function (t) { return [0, P.y, P.z]; } }
    }); S.shot('ship');
    S.cue = function (e) {
      if (e === 'wing' || e === 'wings' || e === 'moon') S.shot(e); else if (e === 'front') S.shot('front'); else if (e === 'kado') { X.kadoOn = 1; S.shot('kado'); S.emit('sfx', { n: 'petal' }); } else if (e === 'wall') { X.wallOn = 1; S.shot('wall'); S.emit('sfx', { n: 'wall' }); } else if (e === 'boat') { X.boatOn = 1; S.shot('boat'); S.emit('sfx', { n: 'bell' }); }
      else if (e === 'cards') { X.cards = 0; S.shot('cards'); S.emit('sfx', { n: 'cards' }); } else if (e === 'engine') { X.engOn = 1; S.shot('engine'); S.emit('sfx', { n: 'engine' }); } else if (e === 'launch') { X.go = 0; S.shot('launch'); S.emit('sfx', { n: 'launch' }); }
    };
    S.step = function () {
      S.t += DT; hover(S); bob(S); X.kado = damp(X.kado, X.kadoOn && !X.burst ? 1 : X.burst ? 0.35 : 0, 1.4, DT); X.wall = damp(X.wall, X.wallOn && !X.burst ? 1 : 0, X.burst ? 5 : 1.1, DT); X.boat = damp(X.boat, X.boatOn ? 1 : 0, 1.0, DT); S.eng = damp(S.eng, X.engOn ? (X.go >= 0 ? 1 : 0.55) : 0, 2, DT);
      if (X.cards >= 0) { X.cards += DT; if (X.cards > 1.25 && !X.burst) { X.burst = 1; X.bt = 0; S.emit('blast', { x: 8, y: 8, z: 94, r: 20, soft: 1 }); S.emit('sfx', { n: 'burst' }); } } if (X.burst) X.bt += DT; if (X.go >= 0) { X.go += DT; var u = X.go; P.z = 9 * u * u + 6 * u; P.y = 0.7 * u * u; P.pitch = -0.06 * Math.min(1, u); P.boost = u > 0.8; S.wm.forEach(function (w, k) { var v = Math.max(0, u - 0.5 - k * 0.25); w.dz = 9 * v * v + 4 * v; w.dy = 0.6 * v * v; }); } S.camStep(DT); return S;
    };
    S.paint = function (li) {
      var G = M.gl, W = M.scene, t = S.t, i, q, y0 = -S.alt; li.push({ x: -8, y: 6, z: 3, r: 26, c: [1, 0.72, 0.42], k: 0.8 });
      if (S.shotN === 'front') li.push({ x: 4, y: 5, z: 8, r: 20, c: [1, 0.8, 0.62], k: 0.7 });
      if (X.kado > 0.02) { G.put(W.mesh('patrol'), M.basis(PI + 0.16, 0, Math.sin(t) * 0.015), [X.ship.x, y0 + Math.sin(t * 0.9) * 0.2, X.ship.z + (1 - X.kado) * 60], 1); G.spr(X.ship.x, y0 + 13, X.ship.z - 6, 9, 40, 1.2, 0.4, 1.5, 0.5 * X.kado); pet.forEach(function (p, k) { var a = t * 0.7 + p[4], x = X.ship.x - 6 + (p[0] - 17) * 0.8 + Math.sin(a) * 5, y = y0 + 1 + ((p[1] - t * 1.6 + 260) % 26), z = p[2] + Math.cos(a * 0.8) * 4; G.spr(x, y, z, p[3], 44, 1.0, 0.42, 0.62, 0.95 * X.kado, 0, a * 2); }); }
      if (X.wall > 0.01 || X.burst) { var bt = X.bt || 0, al = X.burst ? Math.max(0, 1 - bt / 2.6) : X.wall; if (al > 0.01) wal.forEach(function (w) { var a = t * w[5] + w[4], x = w[0] + Math.sin(a) * 3, y = y0 + (X.burst ? w[1] : ((w[1] + t * 0.05 * w[5]) % 1)) * 38 * (X.burst ? 1 : X.wall), z = 94 + w[2] + Math.cos(a) * 3; if (X.burst) { var dx = x - 8, dy = y - 7, l = Math.hypot(dx, dy) + 4, f = 60 * bt / (1 + bt * 0.7) * (14 / l + 0.35); x += dx / l * f; y += dy / l * f - bt * bt * 2; z -= f * 0.7 * w[5]; } G.spr(x, y, z, w[3] * 1.25, 44, 1.15, 0.36, 0.56, 0.95 * al, 0, a * 1.7); }); if (!X.burst) for (i = 0; i < 9; i++) G.spr(-56 + i * 18, y0 + 14, 97, 30, 40, 0.62, 0.14, 0.32, 0.42 * X.wall); }
      if (X.boat > 0.01) { var bx = lerp(40, 7, X.boat), bz = 47, bb = M.basis(-PI / 2 + 0.5 - 0.5 * X.boat, 0, Math.sin(t * 1.2) * 0.03); G.put(W.mesh('wasen'), bb, [bx, y0 + 0.62 + Math.sin(t * 1.1) * 0.08, bz], 1); q = M.loc(bb, [bx, y0 + 0.62, bz], 0, 1.85, 4.3); G.spr(q[0], q[1], q[2], 2.6, 40, 1.9, 1.1, 0.45, 0.9); li.push({ x: q[0], y: q[1] + 0.4, z: q[2], r: 13, c: [1, 0.66, 0.3], k: 2 }); }
      if (X.cards >= 0 && X.cards < 1.6) car.forEach(function (c) { var u = clamp((X.cards - c[2]) / 0.95, 0, 1); if (u <= 0 || u >= 1) return; var x = lerp(7, 8 + c[0] * 1.5, u), y = lerp(1.2, 7 + c[1], M.out(u)) + Math.sin(u * PI) * 3, z = lerp(47, 94, u * u * 0.5 + u * 0.5); G.put(W.mesh('hanacard'), M.basis(PI + Math.sin(t * c[3] + c[4]) * 0.5, 0.3, Math.sin(t * 3 + c[4]) * 0.6), [x, y, z], 1.5, { e: 1.8 }); G.strk(x - (x - 7) * 0.22, y - 0.6, z - 9, x, y, z, 0.05, 0.55, 2.4, 1.4, 0.5, 0.9, 6); G.spr(x, y, z, 3.4, 42, 2.0, 1.3, 0.5, 0.7); });
      if (S.eng > 0.05) { for (i = 0; i < 2; i++) if (S.rnd() < S.eng * 0.8) M.fx.puff(P.x + (S.rnd() - 0.5) * 6, y0 + 0.4, P.z - 5 - S.rnd() * 5, 1.2 + S.rnd(), 0.30, 0.28, 0.38, 0.35, 0.9, -14 * S.eng); }
    };
  };

  // ================================================================ 月からの帰り道（宇宙）
  SEC.space = function (S) {
    base(S); S.eng = 0.55; S.dark = 1; mates(S, [-10, 3, -12], [10, 2, -15]); var X = S.fx, P = S.P, PT = [[[-60, 70, -520], [-16, 12, -120], [-5, 1.6, -14], [-7, -2, 26], [-10, -14, 160], [10, -40, 420]], [[60, 80, -540], [20, 16, -130], [5.4, 2.2, -16], [8, -1, 22], [16, -10, 150], [30, -44, 420]], [[0, 90, -560], [4, 24, -150], [1, 5, -20], [2, 6.4, 24], [4, 0, 150], [16, -40, 420]]]; X.v = 0;
    director(S, { back: { p: [4.2, 1.2, 12], a: [-0.6, 1.5, -10], p2: [2.6, 1.7, 13.4], T: 12, f: 0.86, key: [0.5, 0.5, 0.7] }, ahead: { p: [-3.2, 3.6, -17], a: [1.4, -0.6, 30], p2: [-1.4, 3.2, -15.5], T: 14, f: 0.90 }, near: { p: [-4.6, 0.8, 7.6], a: [0.4, 0.5, 0], p2: [-3.4, 1.0, 8.4], T: 12, f: 0.62, key: [-0.6, 0.4, 0.7] }, voice: { p: [0, 3, -30], a: [0, 7, 40], p2: [0, 2.4, -24], T: 8, f: 0.7 } }); S.shot('back');
    S.cue = function (e) { if (e === 'noise') { S.shot('ahead'); S.emit('sfx', { n: 'noise' }); } else if (e === 'voice') { X.voice = 1; S.shot('voice'); S.emit('sfx', { n: 'voice' }); } else if (e === 'cut') { X.voice = 0; S.shot('near'); S.emit('sfx', { n: 'noise' }); } };
    S.step = function () { S.t += DT; hover(S); bob(S); X.v = damp(X.v, X.voice ? 1 : 0, 3, DT); S.camStep(DT); return S; }; S.paint = function (li) { PT.forEach(function (p, i) { for (var j = 0; j < 3; j++) ribbon(p.map(function (q, m) { var a = j * 2.1 + m * 0.9 + S.t * 0.35, r = m > 1 && m < 4 ? 0.5 : 5; return [q[0] + Math.cos(a) * r, q[1] + Math.sin(a) * r, q[2]]; }), S.t + i * 0.3 + j * 0.17, 0.16 + j * 0.05, 1 - X.v * 0.75, 0.11 + j * 0.02, i + 1); }); li.push({ x: -5, y: 2, z: 2, r: 20, c: [0.3, 0.6, 1], k: 1.5 * (1 - X.v) }, { x: 5, y: 2, z: 2, r: 20, c: [0.3, 0.6, 1], k: 1.5 * (1 - X.v) }); };
  };

  // ================================================================ 夜明けの海と、朝の港  // ================================================================ 分かれ道: 左に石の帯、右に光の道
  SEC.fork = function (S) {
    base(S); S.eng = 0.7; S.dark = 1; mates(S, [-9, 2.4, -7], [9, 1.6, -9]); var X = S.fx, R = M.rng(31), rk = [], rg = [], i, path = [[0, -1, 10]]; X.open = M.canLight(S.run); for (i = 0; i < 46; i++) { var z = R.r(46, 460); rk.push([-R.r(15, 40 + z * 0.24), R.r(-26 - z * 0.05, 30 + z * 0.05), z, R.r(2.2, 4 + z * 0.026), 1 + R.i(4), R.r(0, 6), R.r(0, 6)]); } for (i = 0; i < 8; i++) { rg.push([12 + i * 9 + i * i * 0.8, 1 + i * 2.2, 54 + i * 52]); path.push(rg[i]); }
    director(S, { main: { free: 1, p: [0, 3.6, -19], a: [0, 4.4, 40], p2: [0, 4.2, -21], T: 20, f: 0.98 } }); S.shot('main'); S.cue = function () { };
    S.step = function () { S.t += DT; hover(S); bob(S); S.camStep(DT); return S; };
    S.paint = function () { var G = M.gl, W = M.scene, t = S.t; rk.forEach(function (q) { G.put(W.mesh('rock' + q[4]), M.basis(q[5] + t * 0.12, q[6] + t * 0.07, 0), [q[0], q[1], q[2]], q[3]); }); rg.forEach(function (q, k) { G.put(W.mesh('ring'), M.basis(0.24, -0.05, t * 0.4 + k), q, 0.9, { e: X.open ? 1.6 + 0.5 * Math.sin(t * 4 - k) : 0.22 }); if (X.open) G.spr(q[0], q[1], q[2], 13, 40, 0.12, 0.35, 0.8, 0.3); }); for (var j = 0; j < 3; j++) ribbon(path.map(function (q, m) { return [q[0] + Math.sin(m * 2 + j * 2.1) * 2.2, q[1] + Math.cos(m * 2 + j * 2.1) * 2.2, q[2]]; }), t + j * 0.2, 0.3, X.open ? 1 : 0.16, 0.16, j + 1); };
  };
  // 炉の前の会話で使うカメラ（区間「炉」の本物の部屋を、そのまま使う）
  M.coreShots = function (S) { director(S, { room: { p: [19, 9, -26], a: [0, 1, 46], p2: [11, 6, -21], T: 12, f: 0.86 }, near: { p: [-9, 2.6, -13], a: [1, 1.5, 46], p2: [-7, 2.4, -11.5], T: 12, f: 0.66 }, pair: { p: [6.4, 1.6, 11.5], a: [0.2, 0.4, 0], p2: [5.0, 1.9, 12.4], T: 12, f: 0.62, key: [0.5, 0.5, 0.6] } }); S.shot('room'); S.cue = function (e) { if (e === 'noise') { S.shot('near'); S.emit('sfx', { n: 'noise' }); } else S.shot(e); }; };


  SEC.home = function (S) {
    base(S); S.eng = 0.5; S.dark = 0; S.alt = 42; S.part = 2; S.env = [{ k: 'sea' }]; mates(S, [-13, 4, 6], [13, 2, 2]); var X = S.fx, P = S.P, R = M.rng(12), i, IS = [[-70, 420, 0.42], [64, 720, 0.55], [-40, 1080, 0.5], [40, 1420, 0.62], [-20, 1780, 0.7]], path = [[2, -2, 14], [-14, -24, 150]]; IS.forEach(function (q, k) { S.scn('isle', { x: q[0], z: q[1], sea: 1, len: 200, s: q[2], yaw: k * 1.7 }); path.push([q[0] + (q[0] < 0 ? 52 : -52) * q[2] * 1.6, -S.alt + 5, q[1]]); }); path.push([0, -S.alt + 2, 2300]); X.flow = 0; X.boat = 0;
    director(S, { sea: { p: [-4, 3.8, -19], a: [0.6, -1.2, 40], p2: [-2.2, 4.4, -18], a2: [0.2, -2.4, 60], T: 14, f: 0.92 }, high: { p: [9, 22, -46], a: [-2, -34, 260], p2: [4, 30, -40], T: 14, f: 0.86 }, harbor: { p: [15, 7, -44], a: [0, 5, 40], p2: [8.4, 3.2, -16], a2: [0.6, 2.4, 10], T: 7, f: 0.92, f2: 0.84 }, boat: { p: [15, 0.9, 26], a: [8, 1.2, 46], p2: [13.4, 1.2, 28], a2: [7, 1.4, 46], T: 9, f: 0.52 }, ship: { p: [7.4, 1.8, 12.5], a: [0.6, 0.6, 0], p2: [5.0, 2.2, 13], T: 12, f: 0.62, key: [0.55, 0.5, 0.65] }, moon: { p: [-2.4, 1.5, -15], a: [14, 13, 21], p2: [-1.6, 2.0, -14.4], a2: [17, 15.5, 20], T: 12, f: 0.72 }, end: { p: [7, 2.8, -15], a: [0, 2.6, 14], p2: [20, 14, -40], a2: [2, 7, 40], T: 12, f: 0.84, free: 1 } }); S.shot('sea');
    S.cue = function (e) {
      if (e === 'flow') { X.flowOn = 1; S.emit('sfx', { n: 'flow' }); } else if (e === 'high') S.shot('high'); else if (e === 'harbor') { S.part = 3; S.sc.length = 0; S.alt = 1.9; S.eng = 0.12; S.wm[0].home = [19, 3.4, 22]; S.wm[1].home = [11, 0.2, 10]; S.z = 0; P.z = 0; harbor(S); S.shot('harbor'); } else if (e === 'boat') { X.boatOn = 1; X.boat = 1; S.shot('boat'); S.emit('sfx', { n: 'bell' }); } else if (e === 'ship' || e === 'moon' || e === 'end') S.shot(e);
    };
    S.step = function () { S.t += DT; hover(S); bob(S); X.flow = damp(X.flow, X.flowOn ? 1 : 0, 0.7, DT); S.camStep(DT); return S; };
    S.paint = function (li) {
      var G = M.gl, W = M.scene, t = S.t, y0 = -S.alt, q; if (S.part === 2) { for (var k = 0; k < 3; k++) ribbon(path.map(function (p, j) { return [p[0] + Math.sin(j * 2.1 + k * 2) * 7 * Math.min(1, j), p[1] + (j < 2 ? k * 1.4 : 0), p[2]]; }), t + k * 0.21, 1.4 + k * 0.4, X.flow * 0.9 + 0.1, 0.09, k + 3); IS.forEach(function (s, j) { var a = clamp(X.flow * 6 - j, 0, 1); if (a > 0) G.spr(s[0], y0 + 8, s[1], 120 * s[2], 40, 0.05, 0.22, 0.7, 0.35 * a); }); }
      else { li.push({ x: -9, y: 6, z: 3, r: 30, c: [1, 0.8, 0.55], k: 0.6 }); if (X.boat > 0) { var bb = M.basis(-PI / 2 + 0.1, 0, Math.sin(t * 1.2) * 0.03); G.put(W.mesh('wasen'), bb, [7, y0 + 0.62 + Math.sin(t * 1.1) * 0.08, 47], 1); q = M.loc(bb, [7, y0 + 0.62, 47], 0, 1.85, 4.3); G.spr(q[0], q[1], q[2], 1.8, 40, 1.2, 0.7, 0.3, 0.6); } }
    };
  };
})(typeof window !== 'undefined' ? window : globalThis);

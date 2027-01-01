// 第6章 第5話「桜島」：カメラ。走っている間は climb/up_cam.js の「うしろから追う目」、物語の場面では 決めた絵（関数）を たどる
//   C = UP.newCamera(Z)  C.snap(P, 向き)  C.to(関数 または null, つなぐ秒)  C.step(dt, P, o)  C.view(幅, 高さ)  C.on(カメラ, 場所)
//   C.aim(目, 場所, 画面の x, y, 画角) = その場所が 画面の (x, y) に写る 見る点   C.seam(x) = 画面の横 x に立つ、二つの時の境目（V.wp に入れる）
(function (G) {
  'use strict';
  var UP = G.UP, KV = G.KV, M = KV.M, RAD = Math.PI / 180, cl = UP.cl, lerp = UP.lerp, ease = UP.ease;
  function mix(a, b, k) { return [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)]; } UP.vmix = mix;
  UP.newCamera = function (Z) {
    var B = UP.newCam(), cv = Z.cv, st = Z.st, opt = Z.opt, C = { B: B, eye: [0, 3, -8], at: [0, 2, 0], fw: [0, 0, 1], fov: 50, yaw: Math.PI, now: null, was: null, k: 1, T: 1, t: 0, wt: 0, sh: 0 }; B.gd = 6.6;
    C.tall = function () { return cv.height > cv.width * 1.05; };
    function wide(f) { var a = cv.width / cv.height; return a >= 1 ? f : 2 * Math.atan(Math.tan(f * RAD / 2) * Math.min(1.42, 1 / Math.pow(a, 0.55))) / RAD; }      // たて長の画面では、少し広く
    C.snap = function (P, yaw) { B.snap(P, yaw); B.pit = 0.13; C.now = C.was = null; C.k = 1; C.sh = 0; C.yaw = B.yaw; take(chase()); };
    C.jolt = function (a) { B.jolt(a); C.sh = Math.max(C.sh, a); };
    // つぎの絵へ。f = function (t, dt) → { E 目, A 見る点, f 画角 }。null = 追う目へ もどる
    C.to = function (f, sec) { if (sec > 0) { C.was = C.now || 'go'; C.wt = C.t; C.k = 0; C.T = sec; } else { C.was = null; C.k = 1; } C.now = f || null; C.t = 0; };
    function chase() { var e = B.eye, d = B.fw; return { E: e.slice(), A: [e[0] + d[0] * 8, e[1] + d[1] * 8, e[2] + d[2] * 8], f: wide(B.fov) }; }
    function get(n, t, dt) { return typeof n === 'function' ? n(t, dt) : chase(); }
    function take(q) { var e = q.E, j = opt.calm ? 0 : C.sh * C.sh * (C.now ? 0.05 : 0), d; C.eye = [e[0] + j * Math.sin(st.T * 57), e[1] + j * Math.cos(st.T * 46), e[2]]; C.at = q.A; C.fov = q.f; d = [q.A[0] - e[0], q.A[1] - e[1], q.A[2] - e[2]]; C.fw = KV.nrm(d); }
    // P が null の間は、追う目は 動かさない
    C.step = function (dt, P, o) {
      var q, w, u; C.t += dt; if (C.k < 1) { C.k = Math.min(1, C.k + dt / C.T); C.wt += dt; } C.sh = Math.max(0, C.sh - dt * 2.6); if (P && (!C.now || C.was === 'go')) { B.step(dt, P, o); C.yaw = B.yaw; }
      q = get(C.now, C.t, dt); if (C.k < 1 && C.was) { w = get(C.was, C.wt, dt); u = ease(C.k); q = { E: mix(w.E, q.E, u), A: mix(w.A, q.A, u), f: lerp(w.f, q.f, u) }; } else C.was = null; take(q); };
    C.aim = function (e, p, nx, ny, f) { var d = [p[0] - e[0], p[1] - e[1], p[2] - e[2]], y = Math.atan2(d[0], d[2]), q = Math.atan2(d[1], Math.hypot(d[0], d[2])), T = Math.tan(f * RAD / 2), W = T * cv.width / cv.height, i, sy, cy, sq, cq, w; for (i = 0; i < 6; i++) { sy = Math.sin(y); cy = Math.cos(y); sq = Math.sin(q); cq = Math.cos(q); w = Math.max(0.05, d[0] * sy * cq + d[1] * sq + d[2] * cy * cq); y += (2 * nx - 1) * W - (d[2] * sy - d[0] * cy) / w; q -= (1 - 2 * ny) * T - (d[1] * cq - (d[0] * sy + d[2] * cy) * sq) / w; } return [e[0] + 10 * Math.sin(y) * Math.cos(q), e[1] + 10 * Math.sin(q), e[2] + 10 * Math.cos(y) * Math.cos(q)]; };
    // 目を通る たての面。画面の左がわが i の時、右がわが o の時
    C.seam = function (x, i, o) { var f = C.fw, r = Math.hypot(f[0], f[2]) || 1, m = (2 * x - 1) * Math.tan(C.fov * RAD / 2) * cv.width / cv.height; return { c: C.eye.slice(), n: KV.nrm([-f[2] / r - m * f[0], -m * f[1], f[0] / r - m * f[2]]), r: 0, i: i, o: o }; };
    C.view = function (w, h) { var f = C.fov * RAD, e = C.eye, d = C.fw; return { eye: e.slice(), fw: d.slice(), vp: M.mul(M.persp(f, w / h, 0.09, 2600), M.look(e, [e[0] + d[0], e[1] + d[1], e[2] + d[2]], [0, 1, 0])), px: 2 * Math.tan(f / 2) / h, as: w / h, fov: f }; }; C.on = B.on;
    return C;
  };
})(typeof window !== 'undefined' ? window : globalThis);

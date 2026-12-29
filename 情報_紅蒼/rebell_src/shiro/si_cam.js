// 第6章 第3話「城山」：カメラ
//   C = UP.newCamera(Z)  C.shot(名前 または 関数, つなぐ秒)  C.step(dt)  C.view(幅, 高さ)  C.on(カメラ, 場所)
//   走っている間は、道にそって うしろの ななめ上から。長くとぶときは、横へまわりこんで、かたむきと高さを見せる
//   場面の台本は、関数で「世界の場所」{ E 目, A 見る所, f 画角 } を返す。決まり：目は、二人の腰より上。水平線はかたむけない
(function (G) {
  'use strict';
  var UP = G.UP, KV = G.KV, M = KV.M, CO = UP.CO, S = UP.SO, RAD = Math.PI / 180, cl = UP.cl, sm = UP.sm, lerp = UP.lerp;
  function ease(t) { return t * t * (3 - 2 * t); }
  function rel(yaw, f, l, u) { return [Math.sin(yaw) * f + Math.cos(yaw) * l, u, Math.cos(yaw) * f - Math.sin(yaw) * l]; }      // 前 f・左 l・上 u → 世界のずれ
  function add(a, b) { return [a[0] + b[0], a[1] + b[1], a[2] + b[2]]; } function mix(a, b, k) { return [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)]; }
  UP.rel = rel; UP.vadd = add; UP.vmix = mix; UP.ease = ease;

  UP.newCamera = function (Z) {
    var st = Z.st, opt = Z.opt, cv = Z.cv, C = { now: 'title', was: null, k: 1, T: 1, t: 0, wasT: 0, eye: null, at: [0, 0, 0], fov: 58, jolt: 0, sw: 0 }, c = { d: 0, a: 0, o: -1.4, sw: 0, s1: 0, x: 0, x1: 0, sd: 1, f: 0, b: 0, h: 0, g: 0, g1: 0, fresh: 1 };
    C.tall = function () { return cv.height > cv.width * 1.05; }; var tall = C.tall;
    C.shot = function (n, sec) { if (sec > 0 && C.eye) { C.was = C.now; C.wasT = C.t; C.k = 0; C.T = sec; } else { C.was = null; C.k = 1; } C.now = n; C.t = 0; if (n === 'chase' && !(sec > 0)) c.fresh = 1; };
    // 道の上の点：道のり s・よこ d・道からの高さ h
    C.road = function (s, d, h) { var p = CO.pos(s, d || 0); p[1] += h || 0; return p; };
    // とぶときに まわりこむ側：山では、開けている側（谷のほう）
    function side(s) { if (s < CO.MT - 40) { var l = CO.at(CO.rise[0], cl(s, 0, CO.N - 1)), r = CO.at(CO.rise[1], cl(s, 0, CO.N - 1)); return l < r ? -1 : 1; } return Math.floor(s / 260) % 2 ? 1 : -1; }
    function follow(dt) {
      var R = Z.R, P = R.P, j = c.fresh, calm = opt.calm, k = function (r) { return j ? 1 : 1 - Math.exp(-dt * r); }, a = P.y - CO.y(P.s, P.d), f = P.air && P.st === 'run' ? R.fore() : null, T = f ? P.at + f.t : 0, big = f && T > 0.80 && f.t > 0.16, guard = R.mode === 'guard'; c.fresh = 0;
      if (big && c.sw < 0.06) c.sd = side(P.s + 14); c.d += (P.d * 0.80 - c.d) * k(3.2); c.a += (a - c.a) * k(a > c.a ? 4.2 : 5.5);
      // sw まわりこみの深さ・x よこへ出る分・g 守る場面の引き：2 段でならす（1 段だと、動きだしが カクッとする）
      var t1 = big ? cl((T - 0.6) * 1.3, 0, 1) * (calm ? 0.5 : 1) : 0, r2 = k(big ? 6.8 : 5.2); c.s1 += (t1 - c.s1) * r2; c.sw += (c.s1 - c.sw) * r2; c.x1 += (c.sd * t1 * 6.0 - c.x1) * r2; c.x += (c.x1 - c.x) * r2; c.g1 += ((guard ? 1 : 0) - c.g1) * k(4); c.g += (c.g1 - c.g) * k(4); C.sw = c.sw; C.sd = c.sd;
      var cv0 = CO.k(P.s + 12); c.o += (lerp(-1.45, -2.2, c.g) + 2.5 * cl(cv0 * 24, -1, 1) - c.o) * k(1.5); c.f += (((P.tb ? 6 : 0) + (P.bT > 0 ? 4 : 0) + cl((P.v - 24) * 0.35, 0, 4)) * (calm ? 0.5 : 1) - c.f) * k(calm ? 1.6 : 3); c.b += ((P.bT > 0 ? 1.0 : 0) + (P.tb ? 0.5 : 0) - c.b) * k(2.6);
      var p = tall(), b = lerp(lerp(6.35, 6.1, c.sw), 12.4, c.g) + c.b * 0.8 + (p ? 3.0 : 0) + c.a * 0.20, w = CO.w(P.s - b), lim = w + (P.s < CO.MT ? 0.35 : 2.2), d = cl(c.d + c.o * (1 - c.sw) + c.x, -lim, lim), s = P.s - b, h = (p ? 3.2 : lerp(2.05, 2.9, c.g)) - 0.15 * c.sw + 0.50 * c.a, E = CO.pos(s, d), g = CO.gy(cl(s, 0, CO.N - 3), d) - E[1] + 1.55; c.h += (Math.max(0, g - h) - c.h) * k(g - h > c.h ? 16 : 3); E[1] += h + c.h;
      var q = CO.pos(P.s + lerp(8.5, 2.2, c.sw), P.d * 0.62), L = CO.pos(P.s, P.d), up = lerp(0.62, 0.86, c.sw), A; A = [lerp(q[0], L[0], 0.42 * c.sw), lerp(q[1] + 1.0, L[1] + (P.y - CO.y(P.s, P.d)) + 0.75, up * cl(c.a, 0, 1) * 0.9 + 0.1), lerp(q[2], L[2], 0.42 * c.sw)]; return { E: E, A: A, f: (p ? 70 : 59) + c.f + 3 * c.sw };
    }
    var SHOT = C.SHOT = {
      chase: function (t, dt) { return follow(dt); },
      // たおれたとき：うしろ上から、ゆっくり まわる
      fall: function (t, dt) { var P = Z.R.P, L = CO.pos(P.s, P.d), y = CO.yaw(P.s) + Math.PI + 0.35 + 0.30 * t, d = tall() ? 8.5 : 6.4, e = add(L, rel(y, d, 0, 2.6)); return { E: e, A: [L[0], L[1] + 0.7, L[2]], f: tall() ? 66 : 52 }; }
    };
    // 見うしなったとき：その場に残って、遠ざかる背中と夕日を見る
    var keepE = null; SHOT.lost = function (t) { var P = Z.R.P, L = CO.pos(P.s, P.d), s = P.s, q; if (t < 0.02 || !keepE) keepE = { s: s, d: P.d }; q = CO.pos(Math.max(0, keepE.s - 5.2), cl(P.d * 0.5 + 1.0, -2, 2)); q[1] += 2.1 + 0.30 * t; return { E: q, A: [L[0], L[1] + 1.0 + 0.10 * t, L[2]], f: (tall() ? 64 : 50) - 1.2 * t }; };
    // 画面の (nx, ny) に p が来る向き。nx = 0 左〜1 右、ny = 0 上〜1 下。場面の台本で使う
    C.aim = function (e, p, nx, ny, f) { var d = [p[0] - e[0], p[1] - e[1], p[2] - e[2]], y = Math.atan2(d[0], d[2]), q = Math.atan2(d[1], Math.hypot(d[0], d[2])), T = Math.tan(f * RAD / 2), W = T * cv.width / cv.height, i, sy, cy, sq, cq, w; for (i = 0; i < 6; i++) { sy = Math.sin(y); cy = Math.cos(y); sq = Math.sin(q); cq = Math.cos(q); w = Math.max(0.05, d[0] * sy * cq + d[1] * sq + d[2] * cy * cq); y += (2 * nx - 1) * W - (d[2] * sy - d[0] * cy) / w; q -= (1 - 2 * ny) * T - (d[1] * cq - (d[0] * sy + d[2] * cy) * sq) / w; } return [e[0] + 10 * Math.sin(y) * Math.cos(q), e[1] + 10 * Math.sin(q), e[2] + 10 * Math.cos(y) * Math.cos(q)]; };
    // はじめの画面：場面係（si_scene.js）が置いた二人を、ゆっくり見わたす
    SHOT.title = function (t) { return C.titleAt ? C.titleAt(t) : { E: CO.pos(20, 0).map(function (v, i) { return v + (i === 1 ? 2.2 : 0); }), A: CO.pos(8, 0).map(function (v, i) { return v + (i === 1 ? 1.0 : 0); }), f: 48 }; };
    function get(n, t, dt) { return typeof n === 'function' ? n(t, dt) : SHOT[n](t, dt); }
    // 目が、地面と建物に もぐらないように
    function lift(e, dt, cut) { var g = S.hy(e[0], e[2]) + 0.9, n; if (e[1] < g) e[1] = g; n = S.house(e[0], e[2], 1.0); n = n > e[1] ? n + 1.2 - e[1] : 0; C.up = cut ? n : (C.up || 0) + (n - (C.up || 0)) * (1 - Math.exp(-dt * (n > (C.up || 0) ? 9 : 2.4))); if (C.up > 0.01) e[1] += C.up; }
    C.step = function (dt) {
      C.t += dt; if (C.k < 1) { C.k = Math.min(1, C.k + dt / C.T); C.wasT += dt; } C.jolt *= Math.exp(-dt * 5.5); var q = get(C.now, C.t, dt), w, u, j; if (C.k < 1 && C.was) { w = get(C.was, C.wasT, C.was === C.now ? 0 : dt); u = ease(C.k); q = { E: mix(w.E, q.E, u), A: mix(w.A, q.A, u), f: lerp(w.f, q.f, u) }; } else C.was = null;
      var e = q.E.slice(); j = opt.calm ? 0 : C.jolt * 0.16; e[1] += j * Math.sin(st.T * 44) * 0.7; e[0] += j * 0.35 * Math.sin(st.T * 57); if (C.now !== 'chase' && !C.free || C.k < 1 && !C.free) lift(e, dt, C.k === 1 && C.t <= dt * 1.5); C.eye = e; C.at = q.A; C.fov = q.f;
    };
    C.view = function (w, h) { var f = C.fov * RAD, d = KV.nrm([C.at[0] - C.eye[0], C.at[1] - C.eye[1], C.at[2] - C.eye[2]]); return { eye: C.eye.slice(), fw: d, vp: M.mul(UP.squeeze(M.persp(f, w / h, UP.NEAR || 0.3, UP.FARZ)), M.look(C.eye, C.at, [0, 1, 0])), px: 2 * Math.tan(f / 2) / h, as: w / h, fov: f }; };
    C.on = function (c, p) { var m = c.vp, x = m[0] * p[0] + m[4] * p[1] + m[8] * p[2] + m[12], y = m[1] * p[0] + m[5] * p[1] + m[9] * p[2] + m[13], w = m[3] * p[0] + m[7] * p[1] + m[11] * p[2] + m[15]; if (w < 0.05) return null; return [x / w * 0.5 + 0.5, 0.5 - y / w * 0.5]; };
    return C;
  };
})(typeof window !== 'undefined' ? window : globalThis);

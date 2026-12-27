// 第6章 第2話「空」：カメラ
//   C = UP.newCamera(Z)  C.shot(名前 または 関数, つなぐ秒)  C.step(dt, 見まわし)  C.view(幅, 高さ)  C.on(カメラ, 場所)
//   名前の付いた撮り方は「凧からのずれ」{ e 目, a 見る所, f 画角 }。場面の台本は、関数で「世界の場所」{ E, A, f } を返す
//   決まり：二人の足もとより下から見上げない（目は、いつも布の面より上）。水平線はかたむけない
(function (G) {
  'use strict';
  var UP = G.UP, KV = G.KV, M = KV.M, S = UP.SO, PI = Math.PI, RAD = PI / 180, cl = UP.cl, sm = UP.sm, lerp = UP.lerp, ang = S.ang;
  function ease(t) { return t * t * (3 - 2 * t); }
  function rel(yaw, f, l, u) { return [Math.sin(yaw) * f + Math.cos(yaw) * l, u, Math.cos(yaw) * f - Math.sin(yaw) * l]; }      // 前 f・左 l・上 u → 世界のずれ
  function add(a, b) { return [a[0] + b[0], a[1] + b[1], a[2] + b[2]]; } function mix(a, b, k) { return [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)]; }
  UP.rel = rel; UP.vadd = add; UP.vmix = mix; UP.ease = ease;

  UP.newCamera = function (Z) {
    var st = Z.st, F = Z.F, s = F.s, opt = Z.opt, cv = Z.cv, C = { yaw: 0, pit: 0, ox: 0, oy: 0, now: 'title', was: null, k: 1, T: 1, t: 0, wasT: 0, eye: null, at: [0, 0, 0], fov: 50, jolt: 0, low: 1.8, up: 0, sy: undefined };
    C.tall = function () { return cv.height > cv.width * 1.05; }; var tall = C.tall;
    C.shot = function (n, sec, low) { if (sec > 0 && C.eye) { C.was = C.now; C.wasT = C.t; C.k = 0; C.T = sec; } else { C.was = null; C.k = 1; } C.now = n; C.t = 0; C.low = low || 1.8; C.cy = s.yaw; if (n === 'dive' || n === 'ride') C.ox = C.oy = 0; };
    // 凧から見た場所（前 f・左 l・上 u）を、世界の場所に
    C.near = function (f, l, u, yaw) { return add([s.x, C.sy === undefined ? s.y : C.sy, s.z], rel(yaw === undefined ? s.yaw : yaw, f, l, u)); };
    // 点 p が画面の (nx, ny)（左上が 0, 0・右下が 1, 1）に来るように、見る所を決める
    C.aim = function (e, p, nx, ny, f) { var d = [p[0] - e[0], p[1] - e[1], p[2] - e[2]], y = Math.atan2(d[0], d[2]), q = Math.atan2(d[1], Math.hypot(d[0], d[2])), T = Math.tan(f * RAD / 2), W = T * cv.width / cv.height, i, sy, cy, sq, cq, w; for (i = 0; i < 6; i++) { sy = Math.sin(y); cy = Math.cos(y); sq = Math.sin(q); cq = Math.cos(q); w = Math.max(0.05, d[0] * sy * cq + d[1] * sq + d[2] * cy * cq); y += (2 * nx - 1) * W - (d[2] * sy - d[0] * cy) / w; q -= (1 - 2 * ny) * T - (d[1] * cq - (d[0] * sy + d[2] * cy) * sq) / w; } return [e[0] + 10 * Math.sin(y) * Math.cos(q), e[1] + 10 * Math.sin(q), e[2] + 10 * Math.cos(y) * Math.cos(q)]; };
    function fast(d, up, fov, look) { var p = cl(C.pit, -0.30, 0.75), y = C.yaw + C.ox * 0.4, c = Math.cos(p), q = tall() ? 1.45 : 1, e = rel(y, -d * c * q, 0, Math.max(1.5, d * Math.sin(p) * q + up * q)), a = rel(y, look * c, 0, 0.9 - look * Math.sin(p)); return { e: e, a: a, f: fov + (tall() ? 10 : 0) }; }
    var SHOT = C.SHOT = {
      // はじめの画面：前ななめ上から。うしろに海と桜島
      title: function (t) { var a = Math.sin(t * 0.10) * 0.10, y = -PI / 2 + 0.10 + a, d = tall() ? 12.5 : 11.2, e = [Math.sin(y) * d, 3.0 + 0.25 * Math.sin(t * 0.17), Math.cos(y) * d], sh = tall() ? 0 : 1.1; return { e: e, a: [-Math.cos(y) * sh, tall() ? -1.2 : 0.6, Math.sin(y) * sh], f: tall() ? 62 : 48 }; },
      chase: function () { var p = tall(), d = (p ? 15.4 : 10.4) + (opt.calm ? 0 : cl((s.v - 14) * 0.10, -0.4, 1.2)), y = C.yaw + C.ox, h = (p ? 5.6 : 3.9) + cl(-s.vy * 0.10, -0.5, 1.5) + C.oy, tn = opt.calm ? 0 : s.lean * 1.5; return { e: rel(y, -d, 0, Math.max(2.3, h)), a: add(rel(y, 6, 0, p ? 0.2 : 0.75), rel(s.yaw, 0, -tn, 0)), f: (p ? 72 : 58) + (opt.calm ? 0 : cl((s.v - 14) * 0.45, -2, 6)) }; },
      cut: function (t) { var p = tall(), a = 0.62 - 0.12 * sm(0, 1.6, t), d = p ? 8.6 : 6.6; return { e: rel(C.cy + a, d, 0, 2.7), a: [0, p ? 0.2 : 0.45, 0], f: p ? 58 : 46 }; },
      fall: function (t) { var p = tall(), d = p ? 12.5 : 9.6; return { e: rel(C.yaw + 0.5, -d, 0, 6.4 + 1.2 * sm(0, 1, t)), a: rel(C.yaw, 3, 0, -1.6), f: p ? 72 : 60 }; },
      power: function () { var p = tall(), d = p ? 14.5 : 11.5; return { e: rel(C.yaw - 0.55, -d, 0, 4.6), a: rel(C.yaw, 1.5, 0, 1.6), f: p ? 72 : 62 }; },
      down: function (t) { var p = tall(), d = p ? 15 : 12; return { e: rel(C.yaw + 0.5 * sm(0, 2.5, t), -d, 0, 5.4), a: rel(C.yaw, 2, 0, 0.4), f: p ? 68 : 54 }; },
      // かけらを追う急降下：うしろの、少し上から
      dive: function (t) { return fast(9.4 - 1.2 * sm(0, 2, t), 2.5, 62 + (opt.calm ? 0 : 8 * sm(26, 40, s.v) + (s.dv ? 3 * s.dv.ok : 0)), 16); },
      // 大通りを翔ける：低く、近く。鳥居の所だけ、もっと低く
      ride: function () { var u = s.rd ? s.rd.u || 0 : 0, g = sm(196, 236, u) * (1 - sm(286, 302, u)); return fast(8.6 - 1.4 * g, 2.0 - 0.9 * g, 64 + (opt.calm ? 0 : 9 * sm(26, 44, s.v)), 15); }
    };
    function get(n, t) { var c = typeof n === 'function' ? n(t) : SHOT[n](t); if (c.E) c.abs = 1; return c; }
    // 目が、地面・山・建物に もぐらないようにする。建物をよけるときは、とび上がらずに、すっと持ち上げる（場面の切りかわりでは、すぐに）
    function lift(e, dt, cut) {
      var x = e[0], z = e[2], g = (S.house && S.hy(x, z) <= 0.5 ? 0.3 : F.floor(x, z)) + C.low; if (e[1] < g) e[1] = g; var up = S.house && S.hy(x, z) <= 0.5 ? S.house(x, z, 1.2) : 0, n = up ? Math.max(0, up + 1.8 - e[1]) : 0;
      C.up = cut ? n : C.up + (n - C.up) * (1 - Math.exp(-dt * (n > C.up ? 9 : 2.4))); if (C.up < 0.01) C.up = 0; e[1] += C.up;
    }
    C.step = function (dt, lk) {
      var k = s.mode === 'tether' ? 1.7 : s.mode === 'dive' || s.mode === 'ride' ? 5 : 2.3; C.yaw = ang(C.yaw + ang(s.yaw - C.yaw) * (1 - Math.exp(-dt * k))); C.pit += (s.pit - C.pit) * (1 - Math.exp(-dt * 3.2)); C.t += dt; if (C.k < 1) { C.k = Math.min(1, C.k + dt / C.T); C.wasT += dt; }
      if (lk) { C.ox = cl(C.ox - lk.x, -2.6, 2.6); C.oy = cl(C.oy + lk.y * 2.5, -1.4, 5); C.idle = Math.abs(lk.x) + Math.abs(lk.y) > 1e-4 ? 0 : (C.idle || 0) + dt; if (C.idle > 1.1) { C.ox *= Math.exp(-dt * 2.2); C.oy *= Math.exp(-dt * 2.2); } } else if (C.now !== 'chase') { C.ox *= Math.exp(-dt * 3); C.oy *= Math.exp(-dt * 3); }
      C.jolt *= Math.exp(-dt * 4.5); var soft = s.mode === 'cut' ? 5 : 14; C.sy = lerp(C.sy === undefined ? s.y : C.sy, s.y, 1 - Math.exp(-dt * soft)); if (Math.abs(C.sy - s.y) > 6) C.sy = s.y + (C.sy > s.y ? 6 : -6); if (s.mode === 'dive' || s.mode === 'ride') C.sy = s.y;
      var b = [s.x, C.sy, s.z], c = get(C.now, C.t), w, u, e, a; if (C.k < 1 && C.was) { w = get(C.was, C.wasT); u = ease(C.k);
        if (!c.abs && !w.abs) { var ya = Math.atan2(w.e[0], w.e[2]), yb = Math.atan2(c.e[0], c.e[2]), ra = Math.hypot(w.e[0], w.e[2]), rb = Math.hypot(c.e[0], c.e[2]), yy = ya + ang(yb - ya) * u, r = lerp(ra, rb, u); c = { e: [Math.sin(yy) * r, lerp(w.e[1], c.e[1], u), Math.cos(yy) * r], a: mix(w.a, c.a, u), f: lerp(w.f, c.f, u) }; /* 目は、凧のまわりを回りこむ（まん中を通りぬけない） */ }
        else c = { abs: 1, E: mix(w.abs ? w.E : add(b, w.e), c.abs ? c.E : add(b, c.e), u), A: mix(w.abs ? w.A : add(b, w.a), c.abs ? c.A : add(b, c.a), u), f: lerp(w.f, c.f, u) }; } else C.was = null;
      e = c.abs ? c.E.slice() : add(b, c.e); a = c.abs ? c.A : add(b, c.a); var j = opt.calm ? 0 : C.jolt * 0.10; e[0] += j * Math.sin(st.w * 61); e[1] += j * Math.sin(st.w * 73 + 1); lift(e, dt, c.abs || C.k === 1 && C.t <= dt); C.eye = e; C.at = a; C.fov = c.f;
    };
    C.view = function (w, h) { var f = C.fov * RAD, d = KV.nrm([C.at[0] - C.eye[0], C.at[1] - C.eye[1], C.at[2] - C.eye[2]]); return { eye: C.eye.slice(), fw: d, vp: M.mul(M.persp(f, w / h, 0.3, 14000), M.look(C.eye, C.at, [0, 1, 0])), px: 2 * Math.tan(f / 2) / h, as: w / h, fov: f }; };
    C.on = function (c, p) { var m = c.vp, x = m[0] * p[0] + m[4] * p[1] + m[8] * p[2] + m[12], y = m[1] * p[0] + m[5] * p[1] + m[9] * p[2] + m[13], w = m[3] * p[0] + m[7] * p[1] + m[11] * p[2] + m[15]; if (w < 0.05) return null; return [x / w * 0.5 + 0.5, 0.5 - y / w * 0.5]; };
    return C;
  };
})(typeof window !== 'undefined' ? window : globalThis);

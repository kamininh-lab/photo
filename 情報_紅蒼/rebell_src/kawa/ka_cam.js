// 第6章 第4話「甲突川」：カメラ
//   C = UP.newCamera(Z)  C.shot(名前 または 関数, つなぐ秒)  C.step(dt)  C.view(幅, 高さ)  C.on(カメラ, 場所)  C.aim(目, 場所, 画面の x, y, 画角)
//   aim 投げる前：二人の肩ごしに、川かみを見る ・ fly 石のうしろ、水面の近く ・ sink 沈んだ所に 残る ・ end 石が 先へ ぬけていく
//   決まり：目は 二人の腰より上。水平線は かたむけない。橋をくぐる間は、アーチの まん中へ よる
(function (G) {
  'use strict';
  var UP = G.UP, KV = G.KV, KW = UP.KW, M = KV.M, RAD = Math.PI / 180, cl = UP.cl, sm = UP.sm, lerp = UP.lerp, ease = UP.ease, mix = UP.vmix;
  UP.newCamera = function (Z) {
    var st = Z.st, opt = Z.opt, cv = Z.cv, C = { now: 'title', was: null, k: 1, T: 1, t: 0, wasT: 0, eye: null, at: [0, 0, 0], fov: 58, jolt: 0 }, c = { d: 0, y: 1, a: 0, f: 0, b: 0, fresh: 1 };
    C.tall = function () { return cv.height > cv.width * 1.05; }; var tall = C.tall;
    C.shot = function (n, sec) { if (sec > 0 && C.eye) { C.was = C.now; C.wasT = C.t; C.k = 0; C.T = sec; } else { C.was = null; C.k = 1; } C.now = n; C.t = 0; if (n === 'fly' && !(C.was === 'fly')) c.fresh = 1; };
    function follow(dt) {
      var P = Z.R.P, j = c.fresh, k = function (r) { return j ? 1 : 1 - Math.exp(-dt * r); }, b = tall() ? 9.6 : 7.4, s = P.s - b, i, g, w = 0, ad = 0, o; c.fresh = 0;
      // 橋と水門：目が くぐる所では、その口の まん中へ よせて 低くする
      for (i = 0; i < KW.BR.length; i++) { g = KW.BR[i]; o = s - g.s; if (o > -16 && o < 5) { w = sm(-16, -3.5, o) * (1 - sm(2.5, 5, o)); ad = near(KW.ARCH, P.d); } } for (i = 0; i < 2; i++) { o = s - KW.GATE[i].s; if (o > -14 && o < 4) { w = sm(-14, -2.5, o) * (1 - sm(1.8, 4, o)); ad = near(KW.GD, P.d); } }
      c.d += (P.d * 0.90 - c.d) * k(5.5); c.y += (P.y - c.y) * k(P.y > c.y ? 2.6 : 2.0); c.a += (P.d - c.a) * k(3.4); c.f += ((P.v - 26) * (opt.calm ? 0.3 : 0.85) - c.f) * k(2);
      var h = (tall() ? 3.3 : 2.55) + 0.42 * c.y; h = lerp(h, 2.35, w); return { E: KW.pos(s, cl(lerp(c.d, ad + cl(c.d - ad, -1.5, 1.5), w), -19.5, 19.5), h), A: KW.pos(P.s + 15, c.a * 0.92, 0.75 + 0.30 * c.y), f: (tall() ? 70 : 57) + cl(c.f, -3, 9) }; }
    function near(L, d) { var i, b = 99, r = 0; for (i = 0; i < L.length; i++) if (Math.abs(L[i] - d) < b) { b = Math.abs(L[i] - d); r = L[i]; } return r; }
    var SHOT = C.SHOT = { fly: function (t, dt) { return follow(dt); } }, keep = null;
    // 投げる前：こちら岸の側の うしろから。二人は 画面の左、川かみは 右に ひらける
    SHOT.aim = function (t) { var P = Z.R.P, s = KW.PIER[Z.R.pier], a = -P.aim * 1.4, q = tall(), sw = 0.05 * Math.sin(st.T * 0.5); return { E: KW.pos(s - (q ? 6.8 : 5.4), KW.PD + 0.1 + sw, 2.12), A: KW.pos(s + 16, KW.PD - (q ? 1.9 : 7.0) - a * 2.2, 1.0), f: q ? 62 : 51 }; };
    SHOT.sink = function (t) { var P = Z.R.P; if (t < 0.02 || !keep) keep = { s: P.s, d: P.d, y: C.eye ? C.eye.slice() : null, a: C.at.slice(), f: C.fov }; var k = ease(cl(t / 1.2, 0, 1)); return { E: mix(keep.y || KW.pos(P.s - 7, P.d, 2.6), KW.pos(keep.s - 5.4, cl(keep.d * 0.9, -18, 18), 2.1), k), A: mix(keep.a, KW.pos(keep.s + 1.5, keep.d, 0.1), k), f: lerp(keep.f, 46, k) }; };
    // 区間を ぬけた：目は ゆっくりになり、石は 先へ
    SHOT.end = function (t) { var P = Z.R.P; if (t < 0.02 || !keep) keep = { s: P.s, d: P.d, y: C.eye ? C.eye.slice() : null, a: C.at.slice(), f: C.fov }; var k = 1 - Math.exp(-t * 1.5); return { E: KW.pos(keep.s - 7.4 + 7 * k, cl(keep.d * 0.85, -18, 18), 2.7 + 1.2 * k), A: KW.pos(keep.s + 24, keep.d * 0.7, 1.2 + 1.4 * k), f: keep.f }; };
    SHOT.title = function (t) { return C.titleAt ? C.titleAt(t) : { E: KW.pos(-6, 8, 3), A: KW.pos(20, 4, 1), f: 50 }; };
    C.aim = function (e, p, nx, ny, f) { var d = [p[0] - e[0], p[1] - e[1], p[2] - e[2]], y = Math.atan2(d[0], d[2]), q = Math.atan2(d[1], Math.hypot(d[0], d[2])), T = Math.tan(f * RAD / 2), W = T * cv.width / cv.height, i, sy, cy, sq, cq, w; for (i = 0; i < 6; i++) { sy = Math.sin(y); cy = Math.cos(y); sq = Math.sin(q); cq = Math.cos(q); w = Math.max(0.05, d[0] * sy * cq + d[1] * sq + d[2] * cy * cq); y += (2 * nx - 1) * W - (d[2] * sy - d[0] * cy) / w; q -= (1 - 2 * ny) * T - (d[1] * cq - (d[0] * sy + d[2] * cy) * sq) / w; } return [e[0] + 10 * Math.sin(y) * Math.cos(q), e[1] + 10 * Math.sin(q), e[2] + 10 * Math.cos(y) * Math.cos(q)]; };
    function get(n, t, dt) { if (!Z.R && n !== 'title' && typeof n !== 'function') return { E: C.eye || [0, 3, -6], A: C.at, f: C.fov }; return typeof n === 'function' ? n(t, dt) : SHOT[n](t, dt); }
    C.step = function (dt) {
      C.t += dt; if (C.k < 1) { C.k = Math.min(1, C.k + dt / C.T); C.wasT += dt; } C.jolt *= Math.exp(-dt * 7); var q = get(C.now, C.t, dt), w, u, j; if (C.k < 1 && C.was) { w = get(C.was, C.wasT, C.was === C.now ? 0 : dt); u = ease(C.k); q = { E: mix(w.E, q.E, u), A: mix(w.A, q.A, u), f: lerp(w.f, q.f, u) }; } else C.was = null;
      var e = q.E.slice(); j = opt.calm ? 0 : C.jolt * 0.11; e[1] += j * Math.sin(st.T * 46) * 0.7; e[0] += j * 0.3 * Math.sin(st.T * 57); e[1] = Math.max(0.55, e[1]); C.eye = e; C.at = q.A; C.fov = q.f; };
    C.view = function (w, h) { var f = C.fov * RAD, d = KV.nrm([C.at[0] - C.eye[0], C.at[1] - C.eye[1], C.at[2] - C.eye[2]]); return { eye: C.eye.slice(), fw: d, vp: M.mul(UP.squeeze(M.persp(f, w / h, UP.NEAR, UP.FARZ)), M.look(C.eye, C.at, [0, 1, 0])), px: 2 * Math.tan(f / 2) / h, as: w / h, fov: f }; };
    C.on = function (c, p) { var m = c.vp, x = m[0] * p[0] + m[4] * p[1] + m[8] * p[2] + m[12], y = m[1] * p[0] + m[5] * p[1] + m[9] * p[2] + m[13], w = m[3] * p[0] + m[7] * p[1] + m[11] * p[2] + m[15]; if (w < 0.05) return null; return [x / w * 0.5 + 0.5, 0.5 - y / w * 0.5]; };
    return C;
  };
})(typeof window !== 'undefined' ? window : globalThis);

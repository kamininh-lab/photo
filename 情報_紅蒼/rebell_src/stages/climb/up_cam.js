// カメラ：上る人のうしろから追い、つぎの足場のほうへゆっくり向く。目はいつも腰より上（足もとから見上げる絵は出さない）
//   yaw = 目のある向き（0 = +z がわ）、pit = 見おろす角度。pit がマイナスのときは、目の場所はそのままで、首だけ上を向く
(function (G) {
  'use strict';
  var UP = G.UP, PI = Math.PI, cl = UP.cl, sm = UP.sm, lerp = UP.lerp, ang = UP.ang, LOW = 0.10;
  UP.newCam = function () {
    var C = { yaw: 0, pit: 0.26, gd: 4.7, d: 4.7, t: [0, 1.35, 18.5], free: 9, goal: null, eye: [0, 3, 23], fw: [0, 0, -1], fov: 50, off: 1.35, shot: null, shk: 0, dip: 0, dv: 0, tm: 0, base: 0, air: 0, fall: 0, low: 0, rf: 0, rd: 0, sq: 1 };
    function dir(y, p) { var c = Math.cos(p); return [Math.sin(y) * c, Math.sin(p), Math.cos(y) * c]; }
    // すぐに、その人のうしろへ置く
    C.snap = function (P, yaw) { C.yaw = yaw === undefined ? ang(P.yaw + PI) : yaw; C.pit = 0.26; C.d = C.gd; C.off = 1.35; C.t = [P.x, P.y + 1.35, P.z]; C.shot = null; C.free = 9; C.goal = null; C.dip = C.dv = C.shk = C.fall = C.low = C.rd = 0; C.sq = 1; C.base = P.y; place(P); };
    C.reset = function () { C.goal = 1; C.free = 9; };
    C.jolt = function (a) { C.shk = Math.max(C.shk, a); C.dv -= a * 1.6; };

    // o.hit(x, y, z, 半径) = そこが物の中か。目が物の中に入りそうなときは、人のほうへ寄る（はなれたら、ゆっくりもどる）
    // o: { look {x,y,z}, next {x,y,z} つぎの足場, follow 自動で向く, calm ゆれをひかえめ, roof 頭の上の屋根の高さ（目を、その下へ入れる） }
    C.step = function (dt, P, o) {
      C.tm += dt; var lx = o.look ? o.look.x : 0, ly = o.look ? o.look.y : 0; if (o.look && o.look.z) C.gd = cl(C.gd * Math.exp(o.look.z), 2.9, 9); if (lx || ly) { C.free = 0; C.goal = null; } else C.free += dt; if (C.shot) { play(dt, P); return; }
      C.yaw = ang(C.yaw - lx); C.pit = cl(C.pit + ly, -0.95, 1.20); var N = o.next, air = P.st !== 'ground' && P.st !== 'gdash', fall = P.falling || (P.vy < -11 && P.top - P.y > 4), k, w, e, h = 9, el = 0, tp = 0.26; C.fall += ((fall ? 1 : 0) - C.fall) * (1 - Math.exp(-dt * (fall ? 3.2 : 4.5)));
      if (N) {
        var dx = N.x - P.x, dz = N.z - P.z; h = Math.hypot(dx, dz); el = Math.atan2(N.y - P.y, Math.max(h, 2.4)); e = ang(Math.atan2(-dx, -dz) - C.yaw); w = sm(1.0, 2.8, h);
        if (C.goal !== null) { C.yaw = ang(C.yaw + e * (1 - Math.exp(-dt * 9))); if (Math.abs(e) < 0.03 || C.tm > 1e9) C.goal = null; }
        else if (o.follow !== false && C.free > 2.4 && !fall) { var mv = P.m > 0.1 ? (P.ix * dx + P.iz * dz) / Math.max(h, 0.1) : 1, r = (1.6 + (o.calm ? 0 : 1.0) * sm(0.7, 1.5, Math.abs(e))) * w * (mv > 0 ? 1 : 0.35) * sm(2.4, 3.2, C.free); C.yaw = ang(C.yaw + cl(e * 2.3, -r, r) * dt); }
        tp = cl(0.30 - 0.50 * el, lerp(0.02, -0.10, sm(0.65, 1.05, el)), 0.62);
      } else if (C.goal !== null) { e = ang(P.yaw + PI - C.yaw); C.yaw = ang(C.yaw + e * (1 - Math.exp(-dt * 9))); if (Math.abs(e) < 0.03) C.goal = null; }
      if (P.up > 0) tp = 0.16; if (C.free > 2.4 && o.follow !== false) C.pit += (tp - C.pit) * (1 - Math.exp(-dt * (1.5 + (o.calm ? 0 : 1.7) * sm(0.06, 0.28, Math.abs(tp - C.pit))))); if (C.fall > 0.02) C.pit += (0.80 - C.pit) * C.fall * (1 - Math.exp(-dt * 2.6));
      // 見る所：胸より少し上。床の高さを追い、とんでいる間は、ゆっくり追いかける
      e = P.st === 'ride' || P.st === 'shot'; C.rd += ((e ? 1 : 0) - C.rd) * (1 - Math.exp(-dt * (e ? 7 : 3))); k = 1 - Math.exp(-dt * (13 + 22 * C.rd)); C.t[0] += (P.x - C.t[0]) * k; C.t[2] += (P.z - C.t[2]) * k; var y = P.y; C.off += (lerp(1.35 + 0.30 * sm(0.15, 0.8, el), 0.55, C.fall) - C.off) * (1 - Math.exp(-dt * 3)); w = y + C.off - C.t[1]; C.t[1] += w * (1 - Math.exp(-dt * ((air ? 3.2 + Math.abs(w) * 5.5 : 9) + 22 * C.rd)));
      C.dv += (-C.dip * 150 - C.dv * 15) * dt; C.dip = cl(C.dip + C.dv * dt, -0.35, 0.2); C.shk = Math.max(0, C.shk - dt * 2.6); var gd = C.gd * (1 + 0.42 * C.fall + 0.30 * C.rd) * (P.up > 0 ? 1.12 : 1); C.d += (gd - C.d) * (1 - Math.exp(-dt * 3.4)); var v = Math.max(0, -P.vy - 9) / 25; k = 50 + (o.calm ? 5 : 15) * Math.min(1, v) + (P.st === 'slide' || P.st === 'gdash' ? (o.calm ? 1 : 5) : 0) + (o.calm ? 1 : 6) * C.rd; C.fov += (k - C.fov) * (1 - Math.exp(-dt * (k > C.fov ? 7 : 4))); k = !fall && o.roof < P.y + 3.5 ? 1 : 0; if (k) C.rf = o.roof; C.low += (k - C.low) * (1 - Math.exp(-dt * (k ? 7 : 1.3)));
      if (o.hit) { var D = dir(C.yaw, Math.max(C.pit, LOW)), j, q = 1; for (j = 0; j < 8; j++) { q = 1 - j * 0.08; if (!o.hit(C.t[0] + D[0] * C.d * q, Math.max(C.t[1] + D[1] * C.d * q, P.y + 1.05), C.t[2] + D[2] * C.d * q, 0.34)) break; } if (j === 8) q = 1; C.sq += (q - C.sq) * (1 - Math.exp(-dt * (q < C.sq ? 12 : 1.5))); }
      place(P, o.calm);
    };
    function place(P, calm) {
      var pe = Math.max(C.pit, LOW), d = dir(C.yaw, pe), s = calm ? 0 : C.shk * C.shk * 0.10, e = C.eye, z; z = C.d * C.sq; e[0] = C.t[0] + d[0] * z + s * Math.sin(C.tm * 97); e[1] = C.t[1] + d[1] * z + (calm ? 0 : C.dip) + s * Math.cos(C.tm * 121); e[2] = C.t[2] + d[2] * z; if (P) { var m = Math.max(P.y + 1.05, 0.5); if (C.low > 0.01 && e[1] > C.rf - 0.35) e[1] = lerp(e[1], C.rf - 0.35, sm(0, 1, C.low)); if (e[1] < m) e[1] = m; }
      // 見る向き：ふだんは人の胸の上。首だけ上を向くとき（pit が LOW より小さい）も、体が画面の上下から出ない所まで
      var q = [C.t[0] - e[0], C.t[1] + (calm ? 0 : C.dip) - e[1], C.t[2] - e[2]], hz = Math.hypot(q[0], q[2]) || 0.01, up = P && C.pit >= LOW ? Math.atan2(q[1], hz) : -C.pit, hf = C.fov * PI / 360; if (P) up = cl(up, Math.atan2(P.y + 1.25 - e[1], hz) - 0.80 * hf, Math.atan2(P.y + 0.90 - e[1], hz) + 0.76 * hf);
      hf = Math.cos(up) / hz; C.fw = [q[0] * hf, Math.sin(up), q[2] * hf];
    }
    // ---- きまった絵：[{ t 秒, eye, at, fov }, …] を、なめらかにたどる。place 0 = すぐ ----
    C.play = function (L, loop) { C.shot = { L: L, t: 0, loop: !!loop }; };
    C.from = function () { var d = 5; return { eye: C.eye.slice(), at: [C.eye[0] + C.fw[0] * d, C.eye[1] + C.fw[1] * d, C.eye[2] + C.fw[2] * d], fov: C.fov }; };
    C.stop = function (P) { if (!C.shot) return; C.shot = null; if (P) { var dx = C.eye[0] - P.x, dz = C.eye[2] - P.z; C.yaw = Math.atan2(dx, dz); C.pit = cl(Math.atan2(C.eye[1] - P.y - 1.35, Math.hypot(dx, dz)), 0.02, 0.7); C.d = cl(Math.hypot(dx, C.eye[1] - P.y - 1.35, dz), 2, 9); C.t = [P.x, P.y + 1.35, P.z]; C.free = 2.2; } };
    function play(dt) {
      var S = C.shot, L = S.L, i = 0, a, b, u, k, z = L[L.length - 1].t; S.t += dt; if (S.loop && S.t > z) S.t -= z; while (i < L.length - 1 && L[i + 1].t <= S.t) i++; a = L[i]; b = L[Math.min(i + 1, L.length - 1)]; u = b === a ? 0 : cl((S.t - a.t) / (b.t - a.t), 0, 1); if (!b.lin) u = u * u * (3 - 2 * u); var e = C.eye, p = []; for (k = 0; k < 3; k++) { e[k] = lerp(a.eye[k], b.eye[k], u); p.push(lerp(a.at[k], b.at[k], u) - e[k]); } k = Math.hypot(p[0], p[1], p[2]) || 1; C.fw = [p[0] / k, p[1] / k, p[2] / k]; C.fov = lerp(a.fov || 50, b.fov || 50, u); S.end = S.t >= L[L.length - 1].t;
    }
    // 描くときの形。たて長の画面では、少し広く見せる
    C.cam = function (w, h) { var M = G.KV.M, as = w / h, f = C.fov * PI / 180, e = C.eye, d = C.fw; if (as < 1) f = 2 * Math.atan(Math.tan(f / 2) * Math.min(1.42, 1 / Math.pow(as, 0.55))); return { eye: e.slice(), fw: d.slice(), vp: M.mul(M.persp(f, as, 0.09, 2600), M.look(e, [e[0] + d[0], e[1] + d[1], e[2] + d[2]], [0, 1, 0])), px: 2 * Math.tan(f / 2) / h, as: as, fov: f }; };
    // 画面の中の場所（0〜1）。うしろにあるときは null
    C.on = function (cam, p) { var v = cam.vp, w = v[3] * p[0] + v[7] * p[1] + v[11] * p[2] + v[15]; if (w < 0.1) return null; return [(v[0] * p[0] + v[4] * p[1] + v[8] * p[2] + v[12]) / w * 0.5 + 0.5, (v[1] * p[0] + v[5] * p[1] + v[9] * p[2] + v[13]) / w * 0.5 + 0.5, w]; };
    return C;
  };
})(typeof window !== 'undefined' ? window : globalThis);

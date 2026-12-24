// 6 つの層を、下から順にならべる道具。道の順番は W.route（自動の遊び手・カメラの案内・道しるべの光が使う）
//   場所は、塔の軸のまわりの角度（度。0 = 南 +z、90 = 東 +x、180 = 北、270 = 西。1 周ごとに 360 ふえる）と、軸からの遠さ r で書く
(function (G) {
  'use strict';
  var UP = G.UP, PI = Math.PI, RAD = PI / 180;
  UP.Z = UP.Z || [];
  UP.newBuilder = function (W) {
    var C = { W: W, zone: 0, deg: 0, r: 11 };
    C.at = function (deg, r) { return [r * Math.sin(deg * RAD), r * Math.cos(deg * RAD)]; };
    // 置くだけ。yaw をはぶくと道の進む向き、o.out なら外向き、o.tw はそこからのひねり
    C.pol = function (k, deg, r, y, o) { o = o || {}; var p = C.at(deg, r), yaw = o.yaw !== undefined ? o.yaw : deg * RAD + (o.out ? 0 : PI / 2) + (o.tw || 0), it = W.put(k, p[0], y, p[1], yaw, o); it.deg = deg; it.r = r; return it; };
    // 道に足す。need: j とぶ・r 紅・s 蒼・u 上への風・b はねる・m のり物・w 歩く
    C.node = function (it, need, o) { W.route.push(Object.assign({ it: it, need: need || 'j', zone: C.zone, n: W.route.length }, o || {})); return it; };
    C.go = function (k, deg, r, y, o) { o = o || {}; C.deg = deg; C.r = r; return C.node(C.pol(k, deg, r, y, o), o.need, o.node); };
    C.to = function (k, x, y, z, yaw, o) { o = o || {}; var it = W.put(k, x, y, z, yaw, o); it.deg = C.deg; it.r = Math.hypot(x, z); return C.node(it, o.need, o.node); };
    // 龍の光：a から b へ、n 個ならべる（hop = まん中のふくらみ）
    C.lights = function (d0, r0, y0, d1, r1, y1, n, hop) { for (var i = 0; i < n; i++) { var u = n > 1 ? i / (n - 1) : 0.5, p = C.at(d0 + (d1 - d0) * u, r0 + (r1 - r0) * u); W.lights.push({ x: p[0], y: y0 + (y1 - y0) * u + (hop || 0) * 4 * u * (1 - u), z: p[1], n: W.lights.length, zone: C.zone }); } };
    C.flag = function (it, name, lx, lz) { var c = Math.cos(it.yaw), s = Math.sin(it.yaw), x = it.x + (lx || 0) * c + (lz || 0) * s, z = it.z - (lx || 0) * s + (lz || 0) * c; W.flags.push({ n: W.flags.length, x: x, y: it.y, z: z, yaw: it.yaw, it: it, name: name, zone: C.zone }); };
    // 写真の場所：いっしょに写る景色の向き look（度）、立つ所
    C.photo = function (it, name, cap, look) { W.photos.push({ n: W.photos.length, it: it, x: it.x, y: it.y, z: it.z, name: name, cap: cap, look: look * RAD, zone: C.zone }); };
    // 印：r 紅い矢印・s 蒼い矢印・x 両方（近道）
    C.mark = function (k, it, lx, lz, tw) { W.marks.push({ k: k, it: it, lx: lx || 0, lz: lz || 0, yaw: tw || 0 }); };
    // 近道：a（印を置く足場）から、紅と蒼の技をつないで届く「龍の風だまり」。のると、b の高さまで風がはこぶ
    C.cut = function (a, deg, r, up, b, o) { o = o || {}; var s = C.pol('kaze', deg, r, a.y + up, {}), n = W.cuts.length, dx = s.x - a.x, dz = s.z - a.z, l = Math.hypot(dx, dz); W.winds.push({ k: 'up', x: s.x, z: s.z, r: 1.2, y0: s.y, y1: b.y + (o.over || 0.9), v: 7.6, cut: n }); W.cuts.push({ n: n, from: a, it: s, to: b, zone: C.zone, up: Math.round(b.y - a.y) }); if (!o.nomark) W.marks.push({ k: 'x', it: a, lx: o.lx || 0, lz: o.lz || 0, yaw: Math.atan2(dx, dz) - a.yaw }); W.lights.push({ x: a.x + dx * 0.62, y: a.y + 4.3, z: a.z + dz * 0.62, n: W.lights.length, zone: C.zone }); return s; };
    C.deco = function (k, x, y, z, yaw, o) { return W.put('deco', x, y, z, yaw || 0, Object.assign({ k: k }, o || {})); };
    C.decop = function (k, deg, r, y, o) { return C.pol('deco', deg, r, y, Object.assign({ k: k }, o || {})); };
    // 動き方：上下・道にそって・外と内
    C.updown = function (h, per, ph) { return function (t, q) { var u = ((t / per + (ph || 0)) % 1 + 1) % 1, a = u < 0.08 ? 0 : u < 0.46 ? UP.sm(0.08, 0.46, u) : u < 0.58 ? 1 : u < 0.96 ? 1 - UP.sm(0.58, 0.96, u) : 0; q.y = h * a; }; };
    C.sway = function (deg, amp, per, ph, out) { var a = deg * RAD + (out ? 0 : PI / 2), x = Math.sin(a), z = Math.cos(a); return function (t, q) { var s = amp * Math.sin((t / per + (ph || 0)) * PI * 2); q.x = x * s; q.z = z * s; }; };
    C.bob = function (h, per, ph) { return function (t, q) { q.y = h * Math.sin((t / per + (ph || 0)) * PI * 2); }; };
    C.spin = function (v) { return function (t, q) { q.w = v * t; }; };
    return C;
  };
  UP.buildCourse = function () { var W = UP.newWorld(), C = UP.newBuilder(W); for (var i = 0; i < 6; i++) { C.zone = i; if (UP.Z[i]) UP.Z[i](C, W); } W.start = { x: 0, y: 0, z: 18.5, yaw: PI }; W.reset(0); return W; };
})(typeof window !== 'undefined' ? window : globalThis);

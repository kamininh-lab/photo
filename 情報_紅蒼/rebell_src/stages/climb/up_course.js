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
    // ふりこ（deg の向きへ、長さ L の綱で、角度 A まで）・ピストン（すばやく上がり、ゆっくり下がる）・輪をえがく
    C.swing = function (deg, L, A, per, ph) { var a = deg * RAD, x = Math.sin(a), z = Math.cos(a); return function (t, q) { var g = A * Math.sin((t / per + (ph || 0)) * PI * 2); q.x = x * L * Math.sin(g); q.z = z * L * Math.sin(g); q.y = L * (1 - Math.cos(g)); }; };
    C.piston = function (h, per, ph) { return function (t, q) { var u = ((t / per + (ph || 0)) % 1 + 1) % 1; q.y = h * (u < 0.16 ? UP.sm(0, 0.16, u) : u < 0.52 ? 1 : 1 - UP.sm(0.52, 0.86, u)); }; };
    C.orbit = function (r, per, ph, tw) { return function (t, q) { var g = (t / per + (ph || 0)) * PI * 2; q.x = r * Math.sin(g); q.z = r * Math.cos(g); if (tw) q.w = g * tw; }; };
    // ==== 分かれ道 ====
    //   C.way(層, 番号 1 か 2, { name, sub, star, dir 向き（1 = 角度がふえる）, k 余分にまわる回数, r まん中の遠さ, list })
    //   list = [種類, 指定 o, { g 前とのすきま（ふちからふち）, up 前からの高さ（はぶくと、残りを等分）, need, node, tw ひねり, dr 横へずらす, half まん中からふちまで, any(it) ほかにのれる物,
    //            lt この足場までの間に置く光の数, hop, mk 'r'・'s' 紅・蒼の印, ph: { name, cap, dr, up } 写真の所, ride: { k, sag, len } 前の足場から線で運ぶ, wind: { r, y, h, v, per, on, ph } 足場の上の風, go: 後から呼ぶ関数,
    //            loop: { len, up, side, n, v } 輪をえがいて飛ぶ物（折り鶴・ほうき星。len 先・up 上まで運ぶ）, car: { len, up, turn, bump } 走る台車（len 先・up 上まで） }]
    //   旗から旗までの、すきまと高さが、ちょうど合うように配る
    function edge(it, dx, dz) { var h = it.hf, b = it.cb, l = Math.hypot(dx, dz) || 1, c, s, u, w; if (h !== undefined) return h; if (b.t === 'cyl') return b.r; dx /= l; dz /= l; c = Math.cos(it.yaw); s = Math.sin(it.yaw); u = Math.abs(dx * c - dz * s); w = Math.abs(dx * s + dz * c); var X = it.ex ? it.ex[0] : b.hx, Z = it.ex ? it.ex[1] : b.hz; return Math.min(u > 1e-4 ? X / u : 1e9, w > 1e-4 ? Z / w : 1e9); }
    function flagOf(z) { for (var i = 0; i < W.flags.length; i++) if (W.flags[i].zone === z) return W.flags[i]; }
    C.edge = edge;
    C.way = function (z, no, D) {
      var fa = z ? flagOf(z - 1).it : null, tb = flagOf(z).it, A = fa ? { x: fa.x, z: fa.z, y: fa.by, yaw: fa.yaw, cb: fa.b[0], deg: fa.deg, r: fa.r } : { x: 0, z: 18.5, y: 0, yaw: PI, cb: { t: 'cyl', r: 0.6 }, deg: 0, r: 18.5 }, B = { x: tb.x, z: tb.z, y: tb.by, yaw: tb.yaw, cb: tb.b[0], deg: tb.deg, r: tb.r }, N = D.list.length, ln = { id: z * 3 + no, zone: z, no: no, name: D.name, sub: D.sub, star: D.star, col: no, nodes: [], from: fa, to: tb }, i, u;
      if (D.b) { B.deg = D.b[0]; B.r = D.b[1]; var bp = C.at(D.b[0], D.b[1]); B.x = bp[0]; B.z = bp[1]; } if (D.bh) { B.cb = { t: 'cyl', r: D.bh }; }
      var dg = D.dir > 0 ? ((B.deg - A.deg) % 360 + 360) % 360 + 360 * (D.k || 0) : -(((A.deg - B.deg) % 360 + 360) % 360 + 360 * (D.k || 0)), w0 = D.w === undefined ? 0.14 : D.w, w1 = D.w1 === undefined ? w0 : D.w1;
      function spot(u, rm, dr) { var r = (D.rf ? D.rf(u, rm, A, B) : rm + (A.r - rm) * (1 - UP.sm(0, w0, u)) + (B.r - rm) * UP.sm(1 - w1, 1, u)) + (dr || 0), p = C.at(A.deg + dg * u, r); return p; }
      function yawAt(u, rm) { var a = spot(Math.max(0, u - 0.004), rm), b = spot(Math.min(1, u + 0.004), rm); return Math.atan2(b[0] - a[0], b[1] - a[1]); }
      var L = D.list.map(function (e) { var o = e[1] || {}, q = e[2] || {}, K = UP.KIND[e[0]], c = K.col(Object.assign({}, o)), oo = Object.assign({}, o); if (K.ext) { K.col(oo); } return { k: e[0], o: o, q: q, cb: c[0], ex: K.ext ? K.ext(oo) : null, hf: q.half }; });
      // rm = まん中の遠さ、gs = すきまの伸び縮み。最後の足場から旗までの、すきまのずれを返す
      var p2; function lay(rm, gs) {
        var pr = A, u = 0; L.forEach(function (e) { var g = e.q.ride ? e.q.ride.len : e.q.g === undefined ? 2.1 : e.q.g; if (!e.q.ride && e.q.g !== 0) g *= gs; var lo = u, hi = u + 0.002, k; function gap(v) { var p = spot(v, rm, e.q.dr); e.x = p[0]; e.z = p[1]; e.yaw = yawAt(v, rm) + (e.q.tw || 0); var dd = Math.hypot(e.x - pr.x, e.z - pr.z); if (e.q.ride && e.q.ride.curve) { dd = 0; for (var s = 0, a0 = spot(u, rm, e.q.dr), a1; s < 24; s++) { a1 = spot(u + (v - u) * (s + 1) / 24, rm, e.q.dr); dd += Math.hypot(a1[0] - a0[0], a1[1] - a0[1]); a0 = a1; } } return dd - edge(pr, e.x - pr.x, e.z - pr.z) - edge(e, pr.x - e.x, pr.z - e.z); } for (k = 0; k < 900 && gap(hi) < g; k++) { lo = hi; hi += 0.002; } for (k = 0; k < 18; k++) { var m = (lo + hi) / 2; if (gap(m) < g) lo = m; else hi = m; } gap(hi); e.u = u = hi; e.g = g; pr = e; var ln = (e.q.loop || e.q.car || {}).len; if (ln) { for (k = 0; k < 900; k++) { u += 0.001; p2 = spot(u, rm, e.q.dr); if (Math.hypot(p2[0] - e.x, p2[1] - e.z) >= ln) break; } e.u2 = u; pr = { x: p2[0], z: p2[1], yaw: e.yaw, cb: e.cb, ex: e.ex, hf: e.hf, u: u }; } });
        if (u >= 1) return -99 * u; var st = Math.hypot(B.x - pr.x, B.z - pr.z), rem = 0, a0 = [pr.x, pr.z], a1, s; for (s = 1; s <= 60; s++) { a1 = spot(u + (1 - u) * s / 60, rm); rem += Math.hypot(a1[0] - a0[0], a1[1] - a0[1]); a0 = a1; } // 何周もまわる道では、道にそった残りの長さで見る
        return (rem > 9 ? rem : st) - edge(pr, B.x - pr.x, B.z - pr.z) - edge(B, pr.x - B.x, pr.z - B.z) - (D.g1 === undefined ? 1.8 : D.g1);
      }
      function solve(f, a, b) { var fa = f(a), fb = f(b), k, m; if (fa * fb > 0) return Math.abs(fa) < Math.abs(fb) ? a : b; for (k = 0; k < 26; k++) { m = (a + b) / 2; if (f(m) * fa > 0) a = m; else b = m; } return (a + b) / 2; }
      var rm = D.r, gs = solve(function (g) { return lay(rm, g); }, 0.72, 1.22), er = lay(rm, gs); if (Math.abs(er) > 0.05) { rm = solve(function (r) { return lay(r, gs); }, D.r - 4, D.r + 5); er = lay(rm, gs); }
      // 高さ：決めていない所に、残りを等分する
      var H = B.y - A.y - (D.up1 === undefined ? 0 : D.up1), nf = D.up1 === undefined ? 1 : 0; L.forEach(function (e) { if (e.q.up === undefined) nf++; else H -= e.q.up; }); function stack(s) { var y = A.y; L.forEach(function (e) { y += e.q.up === undefined ? s / W.grav(y) : e.q.up; e.y = y; }); return B.y - y - (D.up1 === undefined ? s / W.grav(y) : D.up1); }
      var sh = nf ? H / nf : 0, sa = 0, sb = 6; if (nf && z === 5) { for (i = 0; i < 40; i++) { sh = (sa + sb) / 2; if (stack(sh) > 0) sa = sh; else sb = sh; } } stack(sh);
      ln.rep = { rm: rm, gs: gs, er: er, sh: sh, dg: dg };
      // 置く
      var zs = C.zone, pn = null, pe = A, pi = fa, L0 = W.lights.length; C.zone = z; L.forEach(function (e, i) {
        var q = e.q, mv = q.mv ? (q.mv(e, C) || q.mv) : undefined, o = Object.assign({}, e.o); if (mv) o.mv = mv; if (q.car) { o.car = carPath(e, rm); W.put('sen', 0, 0, 0, 0, { r: { k: 'track', skin: 'track', p: o.car, c: e.o.c } }).zone = z; } var lp = q.loop ? loopPath(e, rm) : null; if (lp) o.mv = loopMv(lp, e, 0, q.loop); if (q.o) Object.assign(o, q.o(e, C, W)); var it = W.put(e.k, e.x, e.y, e.z, e.yaw, o), n; e.it = it; it.deg = (Math.atan2(e.x, e.z) / RAD + 360) % 360; it.r = Math.hypot(e.x, e.z); n = Object.assign({ it: it, need: q.need || (q.ride ? 'z' : 'j'), zone: z, lane: ln.id, n: ln.nodes.length }, q.node || {}); if (q.any) n.any = q.any(it, e, C, W); if (lp) { n.any = [it]; for (var c0 = 1; c0 < (q.loop.n || 2); c0++) { var oc = Object.assign({}, o); oc.mv = loopMv(lp, e, c0 / (q.loop.n || 2), q.loop); if (o.c !== undefined) oc.c = o.c + c0; n.any.push(W.put(e.k, e.x, e.y, e.z, e.yaw, oc)); } lp.n = W.loops.push(lp); } ln.nodes.push(n);
        if (q.ride) { // 前の足場のふちから、この足場の上まで
          var dx = e.x - pe.x, dz = e.z - pe.z, l = Math.hypot(dx, dz), a = edge(pe, dx, dz), b = edge(e, -dx, -dz), R = q.ride, zip = R.k === 'zip', s0 = R.s0 === undefined ? (zip ? 0.7 : 0.5) : R.s0, h0 = R.h0 === undefined ? (zip ? 1.0 : 0.15) : R.h0, h1 = R.h1 === undefined ? (zip ? 0.9 : 0.5) : R.h1, P = [], m = Math.max(3, Math.round(l / 4)), j; for (j = 0; j <= m; j++) { var v = j / m, t = a + s0 + (l - a - s0 - Math.max(0, b - (R.in || 0.9))) * v, uu = pe.u === undefined ? 0 : pe.u, c = R.curve ? spot(uu + (e.u - uu) * (t / l), rm, 0) : [pe.x + dx * t / l, pe.z + dz * t / l]; P.push([c[0], pe.y + h0 + (e.y + h1 - pe.y - h0) * Math.min(1, v / 0.82) + (R.f ? R.f(v) : -(R.sag || 0) * 4 * v * (1 - v)), c[1]]); } var rd = W.ride(R.k, P, R.o || {}); rd.from = pi; rd.to = it; rd.lane = ln.id; rd.skin = R.skin || R.k; n.ride = rd; W.put('sen', 0, 0, 0, 0, { r: rd }).zone = z; }
        if (q.wind) { var w = q.wind; W.winds.push({ k: 'up', x: e.x, z: e.z, r: w.r || 1.25, y0: e.y + (w.y0 || 0), y1: e.y + w.h, v: w.v || 7, per: w.per, on: w.on, ph: w.ph || 0, skin: w.skin, it: it }); }
        if (q.mk) C.mark(q.mk, it, 0, q.mz || 0, -(q.tw || 0));
        if (q.lt) { var h = q.hop === undefined ? 0.7 : q.hop; for (var g = 0; g < q.lt; g++) { var f = (g + 1) / (q.lt + 1); if (n.ride) { n.ride.p.at(n.ride.L * f, RP); W.lights.push({ x: RP.x, y: RP.y + 0.9, z: RP.z, n: W.lights.length, zone: z }); } else W.lights.push({ x: pe.x + (e.x - pe.x) * f, y: pe.y + (e.y - pe.y) * f + 1.0 + h * 4 * f * (1 - f), z: pe.z + (e.z - pe.z) * f, n: W.lights.length, zone: z }); } }
        if (q.lz) q.lz.forEach(function (v) { W.lights.push({ x: e.x + (v[1] || 0), y: e.y + v[0], z: e.z + (v[2] || 0), n: W.lights.length, zone: z }); });
        if (q.ph) { var pq = C.at(it.deg, it.r + q.ph.dr), pk = W.put(q.ph.k || 'grate', pq[0], e.y + (q.ph.up === undefined ? 0.7 : q.ph.up), pq[1], it.deg * RAD + PI / 2, q.ph.o || { w: 2.1, d: 2.1 }); C.photo(pk, q.ph.name, q.ph.cap, q.ph.look === undefined ? it.deg : q.ph.look); }
        if (q.go) q.go(it, e, C, W); if (pn && pi && pi.o.launch === true) pi.o.launch = { to: it, h: pi.o.lh }; pn = n; pe = e.u2 ? { x: spot(e.u2, rm, q.dr)[0], z: spot(e.u2, rm, q.dr)[1], y: e.y + ((q.loop || q.car).up || 0), yaw: e.yaw, cb: e.cb, ex: e.ex, hf: e.hf, u: e.u2 } : e; pi = it;
      });
      // 龍の光が 10 個にたりなければ、まだ光のない、とぶだけのつなぎのまん中に、間をあけて足す
      var miss = (D.lit || 10) - (W.lights.length - L0), gp = []; ln.nodes.forEach(function (n, i) { var a = L[i - 1], b = L[i]; if (i && !b.q.lt && !b.q.lz && !b.q.ride && !b.q.car && !b.q.loop && !a.q.car && !a.q.loop && !a.q.wind && /^[jrs]$/.test(n.need) && !(a.o.launch || a.o.geyser || a.o.bubble || a.o.lift || b.o.bubble)) gp.push([a, b, n.need]); });
      miss = Math.min(miss, gp.length); for (i = 0; i < miss; i++) { var ga = gp[Math.floor((i + 0.5) * gp.length / miss)], pa = ga[0], pb = ga[1], ea = edge(pa, pb.x - pa.x, pb.z - pa.z), eb = edge(pb, pa.x - pb.x, pa.z - pb.z), gl = Math.hypot(pb.x - pa.x, pb.z - pa.z) || 1, gm = (ea + (gl - eb)) / 2 / gl; W.lights.push({ x: pa.x + (pb.x - pa.x) * gm, y: pa.y + (pb.y - pa.y) * (ga[2] === 'r' ? 0.62 : 0.5) + (ga[2] === 'j' ? 1.7 : 1.4), z: pa.z + (pb.z - pa.z) * gm, n: W.lights.length, zone: z }); }
      // 台車の線路：道にそって、外へふくらみ、くるりと回って上る
      function carPath(e, rm) { var c = e.q.car, P = [], n = 14, i, v, p, a, R = c.r || 3.4; for (i = 0; i <= n; i++) { v = i / n; p = spot(e.u + (e.u2 - e.u) * v, rm, (c.out || 0) * Math.sin(v * PI)); if (c.turn) { a = UP.sm(0, 1, v) * PI * 2 * c.turn; var y0 = e.yaw, s = c.turn > 0 ? 1 : -1; p = [p[0] + (Math.cos(y0) * (1 - Math.cos(a)) * s + Math.sin(y0) * Math.sin(Math.abs(a))) * R, p[1] + (-Math.sin(y0) * (1 - Math.cos(a)) * s + Math.cos(y0) * Math.sin(Math.abs(a))) * R]; } P.push([p[0], e.y + (c.up || 0) * (c.f ? c.f(v) : UP.sm(0, 1, v) * 0.5 + v * 0.5) + (c.bump || 0) * Math.sin(v * PI * 2) * -1 * (1 - v), p[1]]); } return UP.path(P); }
      function loopPath(e, rm) { var c = e.q.loop, P = [], n = 6, i, v, p, sd = c.side === undefined ? 4.4 : c.side; for (i = 0; i <= n; i++) { v = i / n; p = spot(e.u + (e.u2 - e.u) * v, rm, (e.q.dr || 0)); P.push([p[0], e.y + (c.up || 0) * UP.sm(0, 1, v), p[1]]); } for (i = n; i >= 0; i--) { v = i / n; p = spot(e.u + (e.u2 - e.u) * v, rm, (e.q.dr || 0) + sd * (i === n || i === 0 ? 0.62 : 1)); P.push([p[0], e.y + (c.up || 0) * UP.sm(0, 1, v) + 0.5 * Math.sin(v * PI), p[1]]); } P.push(P[0].slice()); return UP.path(P); }
      function loopMv(lp, e, ph, c) { var v = c.v || 2.8, Q = {}; return function (t, q) { var d = ((t * v / lp.L + ph) % 1 + 1) % 1 * lp.L; lp.at(d, Q); q.x = Q.x - e.x; q.y = Q.y - e.y + 0.10 * Math.sin(t * 2.1 + ph * 9); q.z = Q.z - e.z; q.w = UP.ang(Math.atan2(Q.tx, Q.tz) - e.yaw); }; }
      if (pi && pi.o.launch === true) pi.o.launch = { to: tb, h: pi.o.lh }; C.zone = zs; ln.last = D.last || 'j'; W.lanes.push(ln); return ln;
    }; var RP = {};
    // となりの道へうつれる所。a・b = [道の番号, 何番め]。間に板を置くなら it（板）をわたす
    C.link = function (a, b, need) { W.links.push({ a: a, b: b, need: need || 'j' }); };
    // 層の中で、となりの道どうしがいちばん近い所をさがして、渡り板をかける（動かない足場だけ。1 つの組に 1 つ）
    C.cross = function (z, pairs) {
      var R = W.route.filter(function (n) { return n.zone === z; }), of = function (no) { return no ? (W.lanes.filter(function (l) { return l.zone === z && l.no === no; })[0] || { nodes: [] }).nodes : R; };
      function still(n) { var o = n.it.o; return !(n.any || n.it.mv || o.lift || o.bubble || o.car || o.blink || o.crumble || o.bounce || o.launch || o.geyser || o.tone !== undefined || n.vent || n.ex || n.it.k === 'niji' || n.it.k === 'chim' || n.it.k === 'gall'); }
      function blocked(x, z, y0, y1, p, q) { return W.bodies.some(function (o) { return o.it !== p && o.it !== q && o.y1 + o.hiT > y0 && o.y0 < y1 && W.topAt(o, x, z, 0.7) > -1e6; }); }
      (pairs || [[0, 1], [0, 2], [1, 2]]).forEach(function (pr) {
        var A = of(pr[0]), B = of(pr[1]), best = null, bs = 1e9; A.forEach(function (a, i) { if (!still(a) || i < 1 || i > A.length - 2) return; B.forEach(function (b, j) { if (!still(b) || j < 1 || j > B.length - 2) return; var p = a.it, q = b.it, dx = q.x - p.x, dz = q.z - p.z, l = Math.hypot(dx, dz), g = l - edge({ cb: p.b[0], yaw: p.yaw, ex: p.ext }, dx, dz) - edge({ cb: q.b[0], yaw: q.yaw, ex: q.ext }, -dx, -dz), h = q.by - p.by, s = Math.abs(g - 2.6) + Math.abs(h) * 1.6 + (g < 0.8 ? 9 : 0) + (Math.min(i, A.length - 1 - i) < 2 || Math.min(j, B.length - 1 - j) < 2 ? 7 : 0); if (Math.abs(h) > 1.4 || g > 8) return; if (s < bs) { var ek = edge({ cb: p.b[0], yaw: p.yaw, ex: p.ext }, dx, dz), v, f; for (v = 0; v < 7; v++) { f = ek + g * (v + 0.5) / 7; if (blocked(p.x + dx / l * f, p.z + dz / l * f, Math.min(p.by, q.by) - 0.4, Math.max(p.by, q.by) + 2.1, p, q)) return; } bs = s; best = { a: a, b: b, i: i, j: j, g: g, h: h, dx: dx / l, dz: dz / l, ea: edge({ cb: p.b[0], yaw: p.yaw, ex: p.ext }, dx, dz) }; } }); });
        if (!best) return; var k = best, p = k.a.it, w = Math.max(1.1, k.g - 0.5), m = k.ea + k.g / 2, it = W.put('ita', p.x + k.dx * m, p.by + k.h / 2, p.z + k.dz * m, Math.atan2(k.dx, k.dz), { d: Math.min(w, 5.4) }); it.zone = z; it.x0 = 1;
        W.links.push({ a: [z * 3 + pr[0], k.i], b: [z * 3 + pr[1], k.j], need: 'j', it: it }, { a: [z * 3 + pr[1], k.j], b: [z * 3 + pr[0], k.i], need: 'j', it: it });
      });
    };
    return C;
  };
  UP.WAY = UP.WAY || [];
  // 足場ごとに、つぎに行ける所を書きこむ：it.nx = [{ n 行き先, lane 道の番号, need, x 渡り }]、it.nd = 自分の番
  function weave(W) {
    var R = W.route, z = 0, i, main = [], q; for (i = 0; i < 6; i++) main.push({ id: i * 3, zone: i, no: 0, name: (UP.LANE0 || [])[i] ? UP.LANE0[i].name : '', sub: (UP.LANE0 || [])[i] ? UP.LANE0[i].sub : '', star: (UP.LANE0 || [])[i] ? UP.LANE0[i].star : 2, col: 0, nodes: [], from: null, to: null });
    R.forEach(function (n) { n.lane = main[n.zone].id; main[n.zone].nodes.push(n); }); main.forEach(function (l, i) { l.from = i ? main[i - 1].to : null; l.to = l.nodes[l.nodes.length - 1].it; }); W.lanes = main.concat(W.lanes).sort(function (a, b) { return a.id - b.id; }); W.lane = {}; W.lanes.forEach(function (l) { W.lane[l.id] = l; }); W.nx0 = [];
    function own(n) { return n.any || [n.it]; } function add(n, e) { own(n).forEach(function (it) { (it.nx = it.nx || []).push(e); }); }
    W.lanes.forEach(function (l) { l.nodes.forEach(function (n, i) { own(n).forEach(function (it) { it.nd = n; it.ln = l.id; }); }); });
    W.lanes.forEach(function (l) { var a = l.nodes, e = { n: a[0], lane: l.id, need: a[0].need }; if (l.zone) add(W.lane[(l.zone - 1) * 3].nodes.slice(-1)[0], e); else W.nx0.push(e); for (var i = 0; i < a.length - 1; i++) add(a[i], { n: a[i + 1], lane: l.id, need: a[i + 1].need }); if (l.no) add(a[a.length - 1], { n: l.to.nd, lane: l.id, need: l.last }); });
    W.links.forEach(function (k) { var a = W.lane[k.a[0]].nodes[k.a[1]], b = W.lane[k.b[0]].nodes[k.b[1]]; if (a && b) { add(a, { n: b, lane: b.lane, need: k.need, x: 1 }); } });
  }
  UP.buildCourse = function () { var W = UP.newWorld(), C = UP.newBuilder(W); for (var i = 0; i < 6; i++) { C.zone = i; if (UP.Z[i]) UP.Z[i](C, W); } UP.WAY.forEach(function (f) { f(C, W); }); for (i = 0; i < 6; i++) if (W.lanes.length) C.cross(i); weave(W); W.start = { x: 0, y: 0, z: 18.5, yaw: PI }; W.reset(0); return W; };
})(typeof window !== 'undefined' ? window : globalThis);

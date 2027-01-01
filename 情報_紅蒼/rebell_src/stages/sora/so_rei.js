// 第6章 第2話「空」：なぎの仕組み — 三本の糸・糸守の投げ糸・トンビのおり・糸車・かけら
//   ※ 糸車と投げ糸、「糸で風を留める」という仕組みは、この話のために考えた仮の物
//   R = UP.newRopes(F)  R.step(dt, 入力)  R.cut() / R.can() / R.aim()  起きた事は F.ev に入れる
//   rope 糸が切れた・fray 糸がほつれた・warn 糸守がねらっている・throw 糸が飛んできた・dodge よけた・linecut 投げ糸を切った
//   上半分は計算だけ（Node でも動く）。下半分の R.life は、光の粒の描き手 P に並べる
(function (G) {
  'use strict';
  var UP = G.UP, S = UP.SO, PI = Math.PI, TAU = PI * 2, cl = UP.cl, sm = UP.sm, lerp = UP.lerp, ang = S.ang;
  var RED = 15, BLUE = 74, CONE = 0.88, FAN = 4.6;      // 紅の一太刀のとどく近さ・蒼の飛ぶ刃のとどく遠さと、ねらえる向き

  UP.newRopes = function (F) {
    var s = F.s, A = [S.WHEEL.x, S.WHEEL.y, S.WHEEL.z], HAND = [S.GUARD.x, S.GUARD.y + 1.45, S.GUARD.z], R = { act: false, show: 0, grow: 0, n: 0, T: 0, cd: 0, next: 24, shots: [], lines: [], tg: null, hand: HAND, spin: 0, wheel: 0 };
    function ev(k, q) { q = q || {}; q.k = k; F.ev.push(q); }
    // cut = [切れた糸のしるし] から始める（やり直しのとき）
    R.reset = function (cut) { R.L = S.ROPE.map(function (b, i) { return { i: i, b: b, w: b.w, name: b.name, cut: !!(cut && cut[i]), hit: 0, tc: cut && cut[i] ? -99 : 0, u: 0.5, sh: 0 }; }); R.n = R.L.filter(function (r) { return r.cut; }).length; R.shots = []; R.lines = []; R.cd = 0; R.next = R.n ? 9 : 24; R.tg = null; };
    // 糸を切るたびに、その糸が留めていた風がもどる
    // 切った数に合わせて、その糸の風だけを もどす。なぎの区間の中だけで呼ぶ（ほかの区間の風は S.AIR() のまま）
    R.wind = function () { var a = F.air, L = R.L; a.calm = L[2].cut ? 0.2 : 1 - 0.18 * R.n; a.th = L[2].cut ? 1 : 0; a.cf = L[0].cut ? 1 : 0; a.hz = L[1].cut ? 1 : 0; a.top = 300; a.ct = 300; };
    // 見張り凧 i の、いまの場所と向き。糸が切れると、いちど落ちて、風に乗って飛んでいく
    R.pose = function (i, o) {
      var r = R.L[i], b = r.b, t = R.T - r.tc; o = o || {}; o.x = b.x; o.y = b.y + 0.4 * Math.sin(R.T * 1.1 + i * 2); o.z = b.z; o.yaw = S.FW + (b.v > 60 ? 0.5 : b.v < -60 ? -0.5 : 0); o.pit = -0.05; o.lean = 0.02 * Math.sin(R.T * 1.3 + i); o.eye = 1; o.on = 1; if (r.sh > 0) { o.x += Math.sin(R.T * 63) * 0.4 * r.sh; o.y += Math.sin(R.T * 71) * 0.4 * r.sh; }
      if (r.cut) { var g = Math.max(0, t - 1.3), d = S.SAKU + PI + (i - 1) * 0.5; o.y += -11 * sm(0, 1.5, t) + 6.5 * g + 0.5 * g * g; o.x += Math.sin(d) * (3 * t + 1.1 * g * g); o.z += Math.cos(d) * (3 * t + 1.1 * g * g); if (r.av) { var h = sm(0, 1.1, t); o.x += r.av[0] * h; o.z += r.av[1] * h; } o.lean = 0.9 * Math.sin(t * 5 + i) * Math.exp(-t * 0.9) + 0.25 * Math.sin(t * 0.8); o.pit = 0.5 * Math.sin(t * 3.6) * Math.exp(-t) - 0.06; o.yaw += ang(d - o.yaw) * sm(0.8, 3.4, t); o.eye = Math.max(0, 1 - t * 3); if (t > 15 || t < 0) o.on = 0; } return o;
    };
    var P0 = {}; function top(i) { var o = R.pose(i, P0); return [o.x, o.y - 1.15, o.z]; }
    function on(B, u, sag) { return [lerp(A[0], B[0], u), lerp(A[1], B[1], u) - 4 * u * (1 - u) * sag, lerp(A[2], B[2], u)]; }
    R.top = top; R.pt = function (i, u) { return on(top(i), u, 4); };
    // 糸 i の、場所 (x, y, z) にいちばん近い点
    R.near = function (i, x, y, z) { var B = top(i), dx = B[0] - A[0], dy = B[1] - A[1], dz = B[2] - A[2], u = cl(((x - A[0]) * dx + (y - A[1]) * dy + (z - A[2]) * dz) / (dx * dx + dy * dy + dz * dz), 0.10, 0.97), p = on(B, u, 4); return { i: i, u: u, x: p[0], y: p[1], z: p[2], d: Math.hypot(p[0] - x, p[1] - y, p[2] - z) }; };
    // 蒼がねらう点：前のほうにある、いちばん近い所
    function ahead(i) { var B = top(i), k, q = null, m = 1e9; for (k = 2; k <= 24; k++) { var p = on(B, k / 25, 4), dx = p[0] - s.x, dy = p[1] - s.y, dz = p[2] - s.z, d = Math.hypot(dx, dy, dz), h = Math.hypot(dx, dz), a = h < 5 ? 0 : Math.abs(ang(Math.atan2(dx, dz) - s.yaw)), e = Math.abs(Math.atan2(dy, h)); if (d > BLUE || a > CONE || e > 1.15 && d > 24) continue; var c = d * (1 + 0.8 * a + 0.3 * e); if (c < m) { m = c; q = { i: i, u: k / 25, x: p[0], y: p[1], z: p[2], d: d }; } } return q; }
    // いま、ねらっている糸（道しるべと、自動の飛び手が使う）
    R.aim = function () { var b = null, m = 1e9; R.L.forEach(function (r) { if (r.cut) return; var q = R.near(r.i, s.x, s.y, s.z), e = q.d + Math.max(0, q.y - s.y + 6) * 5; if (e < m) { m = e; b = r.i; } }); return b === null ? undefined : b; };
    // いま J を押すと切れる糸（無ければ null）
    R.can = function () {
      if (s.mode !== 'fly' || s.snare || !R.act) return null; var L = []; R.L.forEach(function (r) { if (r.cut) return; var q = R.near(r.i, s.x, s.y, s.z); if (q.d < RED * (0.8 + 0.2 * F.wide) && s.front === 0) L.push(q); else if (s.front === 1) { q = ahead(r.i); if (q) L.push(q); } }); if (!L.length) return null; L.sort(function (a, b) { return a.d - b.d; }); L.front = s.front; return L; };
    // 切れた凧が、二人とカメラの上へ落ちてこないように、わきへよける向き（二人から見て、凧がいる側へ）
    function aside(b) { var lx = Math.cos(s.yaw), lz = -Math.sin(s.yaw), d = (b.x - s.x) * lx + (b.z - s.z) * lz, k = Math.max(0, 20 - Math.abs(d)) * (d < 0 ? -1 : 1); return [lx * k, lz * k]; }
    function done(q, many) { var r = R.L[q.i]; if (r.cut) return; r.cut = true; r.tc = R.T; r.av = aside(r.b); r.u = q.u; r.p = [q.x, q.y, q.z]; R.n++; R.wind(); R.next = Math.min(R.next, 10); F.boost(R.n < 3 ? 60 : 12, 3.4); ev('rope', { i: q.i, n: 3 - R.n, w: r.w, name: r.name, many: many || 1, one: many ? 1 : 0, p: r.p }); }
    // J：飛んでくる糸を切る → だめなら、近い糸を切る。紅は一太刀、蒼は飛ぶ刃を三度
    R.cut = function () {
      var l = R.lines.filter(function (l) { return l.st === 'fly' && Math.hypot(l.p[0] - s.x, l.p[1] - s.y, l.p[2] - s.z) < 26; })[0]; if (l && !s.snare) { l.st = 'end'; l.t = 0; ev('linecut', { p: l.p.slice() }); return true; }
      var L = R.can(); if (!L || R.cd > 0) return false; if (s.front === 0) { R.cd = 0.5; ev('stroke', { p: [L[0].x, L[0].y, L[0].z] }); L.forEach(function (q) { done(q, L.length); }); return true; }
      R.cd = 0.62; var q = L[0]; R.shots.push({ i: q.i, u: q.u, t: 0, T: Math.max(0.12, q.d / 150), a: [s.x, s.y + 1.0, s.z] }); ev('shoot', { p: [q.x, q.y, q.z] }); return true; };
    R.warn = function () { var m = 0; R.lines.forEach(function (l) { if (l.st === 'warn' || l.st === 'fly') m = 1; }); return m; };

    R.step = function (dt, q) {
      R.T += dt; R.cd = Math.max(0, R.cd - dt); R.L.forEach(function (r) { r.sh = Math.max(0, r.sh - dt * 1.6); }); var i, l, e; if (R.act && s.mode === 'fly' && q && q.cut && !s.snare) R.cut(); R.tg = R.can();
      for (i = R.shots.length - 1; i >= 0; i--) { l = R.shots[i]; l.t += dt; if (l.t < l.T) continue; R.shots.splice(i, 1); var r = R.L[l.i]; if (r.cut) continue; r.hit++; r.sh = 1; e = R.pt(l.i, l.u); if (r.hit >= 3) done({ i: l.i, u: l.u, x: e[0], y: e[1], z: e[2] }); else ev('fray', { i: l.i, hit: r.hit, p: e }); }
      // 糸守の投げ糸：1.6 秒ねらって（赤い線）、いまの進み方の先へ投げる。曲がれば よけられる
      if (R.act && s.mode === 'fly' && !s.snare && R.n < 3) { R.next -= dt; if (R.next <= 0) { R.lines.push({ st: 'warn', t: 0, p: HAND.slice() }); if (R.n >= 2) R.lines.push({ st: 'warn', t: -0.75, p: HAND.slice() }); R.next = 14 + 4 * Math.random(); ev('warn'); } }
      for (i = R.lines.length - 1; i >= 0; i--) {
        l = R.lines[i]; l.t += dt; if (l.st === 'warn') { if (s.mode !== 'fly') { R.lines.splice(i, 1); continue; } if (l.t >= 1.6) { var d = Math.hypot(s.x - HAND[0], s.y - HAND[1], s.z - HAND[2]); l.T = cl(d / 120, 0.95, 1.9); l.to = [s.x + Math.sin(s.yaw) * s.v * l.T, s.y + s.vy * l.T, s.z + Math.cos(s.yaw) * s.v * l.T]; l.st = 'fly'; l.t = 0; ev('throw'); } }
        else if (l.st === 'fly') { e = Math.min(1, l.t / l.T); l.p = [lerp(HAND[0], l.to[0], e), lerp(HAND[1], l.to[1], e) + 9 * Math.sin(PI * e), lerp(HAND[2], l.to[2], e)]; if (e >= 1) { var m = Math.hypot(s.x - l.to[0], s.y - l.to[1], s.z - l.to[2]); if (m < FAN / (0.6 + 0.4 * F.wide) && s.mode === 'fly' && F.catch1()) { l.st = 'hold'; l.t = 0; } else { l.st = 'end'; l.t = 0; ev('dodge', { p: l.p.slice() }); } } }
        else if (l.st === 'hold') { l.p = [s.x, s.y - 1.1, s.z]; if (!s.snare || s.mode !== 'fly') { l.st = 'end'; l.t = 0; } } else if (l.t > 1.4) R.lines.splice(i, 1); }
      R.spin += dt * (R.wheel || 0); };
    R.reset();
    R.act = false;

    // ================= ここから描く =================
    var GOLD = [1.0, 0.80, 0.30], HOT = [1.0, 0.93, 0.62], KU = [1.0, 0.30, 0.46], AO = [0.30, 0.72, 1.0], WH = [1, 1, 1], WARN = [1.0, 0.24, 0.20], INK = [0.05, 0.08, 0.16], E = [0, 0, 0];
    function far(p) { return Math.hypot(p[0] - E[0], p[1] - E[1], p[2] - E[2]); }
    function thread(P, a, b, k, c, w, al, gl) { P.ribbon(a, b, ((w || 0.022) + k * 0.0022) * (R.bold || 1), c, al, gl || 1.1, 0.92); }
    // 一本の糸。g = のびた割合（なぎの場面で、糸車から のびていく）
    function rope(P, t, r, g) {
      var B = top(r.i), N = 34, i, u, o = null, p, k, tt = R.T - r.tc, hot = R.tg && R.tg.some(function (q) { return q.i === r.i; }) ? 1 : 0, w = r.sh; if (!r.cut) {
        for (i = 0; i <= N; i++) { u = i / N; if (u > g + 0.02) break; p = on(B, Math.min(u, g), 4); if (w > 0) { var x = 4 * u * (1 - u) * w * 1.6 * Math.sin(u * 24 - t * 40); p[1] += x; } if (o) { k = far([(p[0] + o[0]) / 2, (p[1] + o[1]) / 2, (p[2] + o[2]) / 2]); P.ribbon(o, p, 0.05 + k * 0.0050, INK, 0.30 * R.show, 1, 0.9); thread(P, o, p, k, hot ? HOT : GOLD, 0.030, R.show, 1.25 + 0.5 * hot); P.ribbon(o, p, (0.20 + k * 0.0085) * (R.bold || 1), GOLD, (0.16 + 0.16 * hot + 0.3 * w + 0.10 * ((R.bold || 1) - 1)) * R.show, 1.1, 0.1); } o = p; }
        // 糸の中を、留められた風が 糸車へ流れていく
        for (i = 0; i < 9; i++) { u = 1 - ((t * 0.16 + i / 9) % 1); if (u > g) continue; p = on(B, u, 4); k = far(p); P.sheet(2, p[0], p[1], p[2], 0.26 + k * 0.007, 0.40 + k * 0.010, HOT, 0.85 * R.show, 0, 0, 0, 1.5); }
        for (i = 0; i < r.hit; i++) { p = on(B, cl(r.u + (i - 0.5) * 0.015, 0.05, 0.95), 4); }
        return; }
      if (tt > 5 || tt < 0) return; r.p = r.p || on(B, r.u, 4); // 切れたあと：糸車のほうは、力をなくして落ちていく（とちゅうから始めたときは、切れた所をここで決める）
      for (i = 0; i <= N; i++) { u = i / N * r.u; var f = 5.2 * tt * tt * (0.15 + 0.85 * u / r.u), cu = Math.sin(u * 40 + tt * 5) * 3.0 * u * sm(0, 0.9, tt), q = S.W(u * 3, 0); p = on(B, u, 4); p = [lerp(A[0], r.p[0], i / N) + cu, Math.max(F.floor(p[0], p[2]) + 0.3, lerp(A[1], r.p[1], i / N) - f), lerp(A[2], r.p[2], i / N) + Math.cos(u * 33 + tt * 4) * 2.4 * u * sm(0, 0.9, tt)]; if (o) { k = far(p); thread(P, o, p, k, GOLD, 0.03, (1 - sm(2.6, 4.8, tt)) * R.show, 1.1); } o = p; } o = null;
      for (i = 0; i <= 10; i++) { u = i / 10; p = [B[0] + 0.5 * Math.sin(tt * 7 - u * 6) * u, B[1] - 9 * u, B[2] + 0.5 * Math.cos(tt * 6 - u * 6) * u]; if (o) thread(P, o, p, far(p), GOLD, 0.03, 1 - 0.6 * u, 1.1); o = p; }
    }
    // トンビのおり：三本の糸が編んだ、金の玉。糸が切れるたびに、三分の一ずつ ほどける
    R.cage = 0;      // 0〜1（なぎの場面で編まれていく）
    function cage(P, t, C) {
      if (R.cage < 0.01) return; var q, i, j, o, p, g, r0 = 2.5 * (1.6 - 0.6 * sm(0, 1, R.cage)), k = far(C); R.L.forEach(function (r, z) { var tt = r.cut ? R.T - r.tc : 0; if (tt > 1.8) return; var a = R.cage * (1 - sm(0.2, 1.7, tt)), fall = 5 * tt * tt, B = top(z), rr = r0 * (1 + 0.5 * tt); if (!r.cut) { o = null; for (i = 0; i <= 12; i++) { g = i / 12; if (g > R.grow * 1.3) break; p = [lerp(B[0], C[0], g), lerp(B[1], C[1], g) - 4 * g * (1 - g) * 5, lerp(B[2], C[2], g)]; if (o) thread(P, o, p, far(p), GOLD, 0.02, 0.8 * a, 1.0); o = p; } }
        for (j = 0; j < 2; j++) { o = null; var th = z * 1.05 + j * 0.52 + t * 0.12, c = Math.cos(th), s0 = Math.sin(th), ti = (z - 1) * 0.55 + (j ? 0.35 : -0.2), n = 26; for (i = 0; i <= n; i++) { g = i / n * TAU; var X = Math.cos(g) * rr, Y = Math.sin(g) * rr, Y2 = Y * Math.cos(ti), Z2 = Y * Math.sin(ti); p = [C[0] + X * c + Z2 * s0, C[1] + Y2 - fall, C[2] - X * s0 + Z2 * c]; if (o) { P.ribbon(o, p, 0.022 + k * 0.0020, HOT, a, 1.35, 0.9); if (i % 2) P.ribbon(o, p, 0.12 + k * 0.006, GOLD, 0.22 * a, 1.1, 0.1); } o = p; } } });
    }
    // 投げ糸と、ねらいの赤い線
    function lines(P, t) {
      R.lines.forEach(function (l) {
        var i, u, o = null, p, k, me = [s.x, s.y - 0.4, s.z], n = 22; if (l.st === 'warn') { if (l.t < 0) return; var b = 0.45 + 0.55 * Math.abs(Math.sin(l.t * (6 + 5 * l.t))); for (i = 0; i <= 30; i++) { u = i / 30; p = [lerp(HAND[0], me[0], u), lerp(HAND[1], me[1], u), lerp(HAND[2], me[2], u)]; if (o && (i + Math.floor(t * 14)) % 3) { k = far(p); P.ribbon(o, p, 0.03 + k * 0.0026, WARN, b * sm(0, 0.3, l.t), 1.3, 0.6); } o = p; } var rr = 7.5 - 4.2 * sm(0, 1.6, l.t); P.sheet(3, me[0], me[1] + 0.8, me[2], rr, rr, WARN, 0.75 * b, 0, 0.05, 0, 1.4); return; }
        if (l.st === 'end') { p = l.p; for (i = 0; i <= n; i++) { u = i / n; p = [lerp(HAND[0], l.p[0], u) + Math.sin(u * 18 + l.t * 7) * 1.6 * u, Math.max(1, lerp(HAND[1], l.p[1], u) + 9 * Math.sin(PI * u) * (1 - l.t) - 9 * l.t * l.t * u), lerp(HAND[2], l.p[2], u) + Math.cos(u * 15 + l.t * 6) * 1.6 * u]; if (o) thread(P, o, p, far(p), GOLD, 0.03, 1 - sm(0.5, 1.4, l.t), 1.1); o = p; } return; }
        var sag = l.st === 'hold' ? 1.2 : 0; for (i = 0; i <= n; i++) { u = i / n; p = [lerp(HAND[0], l.p[0], u), lerp(HAND[1], l.p[1], u) + (l.st === 'fly' ? 9 * Math.sin(PI * u * Math.min(1, l.t / l.T)) * (1 - u) : -4 * u * (1 - u) * sag), lerp(HAND[2], l.p[2], u)]; if (l.st === 'fly') { p[0] += Math.sin(u * 26 - t * 30) * 0.7 * u; p[1] += Math.cos(u * 26 - t * 30) * 0.7 * u; } if (o) { k = far(p); thread(P, o, p, k, HOT, 0.05, 1, 1.5); P.ribbon(o, p, 0.24 + k * 0.007, GOLD, 0.3, 1.2, 0.1); } o = p; } P.sheet(2, l.p[0], l.p[1], l.p[2], 1.5, 2.0, HOT, 0.9, t * 9, 0, 0, 1.9);
        if (l.st === 'hold') for (i = 0; i < 3; i++) { var a = t * 5 + i * 2.1; o = null; for (var j = 0; j <= 14; j++) { u = j / 14 * TAU; p = [s.x + Math.cos(u) * 2.7, s.y + 0.2 + Math.sin(u + a) * 0.8, s.z + Math.sin(u) * 2.7]; if (o) P.ribbon(o, p, 0.05, HOT, 0.9, 1.4, 0.8); o = p; } }
      });
    }
    // 蒼の飛ぶ刃・いま切れる所のしるし
    function blades(P, t) {
      R.shots.forEach(function (l) { var u = l.t / l.T, b = R.pt(l.i, l.u), p = [lerp(l.a[0], b[0], u), lerp(l.a[1], b[1], u), lerp(l.a[2], b[2], u)], d = UP.vec.nrm([b[0] - l.a[0], b[1] - l.a[1], b[2] - l.a[2]]), sd = [d[2], 0, -d[0]], i, o = null, q, g; for (i = 0; i <= 10; i++) { g = (i / 10 - 0.5) * 2; q = [p[0] + sd[0] * g * 2.6 - d[0] * g * g * 1.6, p[1] + g * 1.7 - d[1] * g * g * 1.6, p[2] + sd[2] * g * 2.6 - d[2] * g * g * 1.6]; if (o) { P.ribbon(o, q, 0.42 * (1 - g * g) + 0.03, AO, 0.9, 1.7, 0.25); P.ribbon(o, q, 0.12 * (1 - g * g) + 0.02, WH, 1, 1.8, 0.7); } o = q; } P.streak(p[0] - d[0] * 12, p[1] - d[1] * 12, p[2] - d[2] * 12, p[0], p[1], p[2], 0.35, AO, 0.6, 0, 1.4, 0.3); });
      if (R.tg && R.act) R.tg.forEach(function (q, j) { if (s.front === 1 && j) return; var c = s.front ? AO : KU, k = far([q.x, q.y, q.z]), r = 0.9 + k * 0.030, a = t * 2.4, p = 0.75 + 0.25 * Math.sin(t * 9); P.sheet(3, q.x, q.y, q.z, r * 1.5, r * 1.5, c, 0.95 * p, 0, 0.09, 0.06, 1.5); [0, 1, 2, 3].forEach(function (i) { P.sheet(1, q.x, q.y, q.z, r * 0.12, r * 1.9, c, 0.55, a + i * PI / 4, 1, 0, 1.4); }); }); }
    // C = トンビ（おり）の場所
    R.life = function (P, t, eye, C) { E = eye; lines(P, t); blades(P, t); if (R.show < 0.01) return; R.L.forEach(function (r) { rope(P, t, r, R.grow); }); if (C) cage(P, t, C); };
    return R;
  };

  // ---------- 形：糸車（わく・巻き車）と、時の輪のかけら ----------
  if (S.KITE) {
    var WD = 'take';
    // 糸車のわく：竹と深紅の布。帝国の三つ巻きの紋
    S.KITE.stand = function (M) { var c = [0.92, 0.86, 0.78]; [-1, 1].forEach(function (s) { M.tube([[s * 0.95, 0.05, 1.25], [s * 0.82, 2.35, 0.04]], 0.085, 7, WD, { c: c }); M.tube([[s * 0.95, 0.05, -1.25], [s * 0.82, 2.35, -0.04]], 0.085, 7, WD, { c: c }); M.tube([[s * 0.95, 0.42, 1.12], [s * 0.95, 0.42, -1.12]], 0.06, 6, WD, { c: c }); M.box(s * 1.02 - 0.10, 0.0, -1.45, s * 1.02 + 0.10, 0.14, 1.45, { s: 'white', c: [0.32, 0.10, 0.14], bev: 0.03 }); M.puff(s * 0.82, 2.35, 0, 0.17, 0.17, 0.17, 'white', { nu: 10, nv: 7, c: [0.98, 0.78, 0.34], cb: [0.7, 0.5, 0.2] }); }); [[1.18], [-1.18]].forEach(function (q) { M.tube([[-1.0, 0.18, q[0]], [1.0, 0.18, q[0]]], 0.06, 6, WD, { c: c }); });
      M.quad([0.72, 0.40, -1.34], [-0.72, 0.40, -1.34], [-0.72, 1.36, -1.34], [0.72, 1.36, -1.34], 'hata', { uv: [0, 0, 0.96, 1], n: [0, 0, -1] }); M.quad([-0.72, 0.40, -1.33], [0.72, 0.40, -1.33], [0.72, 1.36, -1.33], [-0.72, 1.36, -1.33], 'hata', { uv: [0, 0, 0.96, 1], n: [0, 0, 1], c: [0.7, 0.7, 0.7] }); M.tube([[-1.0, 1.38, -1.335], [1.0, 1.38, -1.335]], 0.035, 6, WD, { c: c }); };
    // 巻き車：まん中が原点、軸は x。二つの輪と、金の糸をまいた胴
    S.KITE.reel = function (M) { var i, a, b, c = [0.95, 0.88, 0.78], N = 20, TA = Math.PI * 2; [-0.62, 0.62].forEach(function (x) { var L = []; for (i = 0; i <= N; i++) { a = i / N * TA; L.push([x, Math.sin(a) * 1.02, Math.cos(a) * 1.02]); } M.tube(L, 0.065, 6, WD, { c: c }); for (i = 0; i < 8; i++) { a = i / 8 * TA; M.tube([[x, Math.sin(a) * 0.12, Math.cos(a) * 0.12], [x, Math.sin(a) * 1.0, Math.cos(a) * 1.0]], 0.038, 5, WD, { c: c }); } }); for (i = 0; i < 16; i++) { a = i / 16 * TA; b = (i + 1) / 16 * TA; M.quad([-0.60, Math.sin(a) * 0.60, Math.cos(a) * 0.60], [0.60, Math.sin(a) * 0.60, Math.cos(a) * 0.60], [0.60, Math.sin(b) * 0.60, Math.cos(b) * 0.60], [-0.60, Math.sin(b) * 0.60, Math.cos(b) * 0.60], 'nawa', { uv: [0, i * 0.5, 4, i * 0.5 + 0.5], c: [1.25, 1.02, 0.52], e: 0.45 }); } M.tube([[-0.86, 0, 0], [0.86, 0, 0]], 0.07, 7, 'steel', { c: [0.7, 0.68, 0.7] }); M.tube([[0.86, 0, 0], [0.96, 0.0, 0], [0.96, 0.42, 0], [1.22, 0.42, 0]], 0.045, 6, 'steel', { c: [0.8, 0.72, 0.5] }); };
    // 時の輪のかけら：四つに割れた輪の、ひとつ（第1話と同じ形）
    S.KITE.kake = function (M) { var P = [], i, a, W2 = [0.030, 0.052, 0.054, 0.054, 0.054, 0.054, 0.054, 0.054, 0.054, 0.048, 0.022], n; for (i = 0; i <= 10; i++) { a = -0.62 + 1.24 * i / 10; P.push([Math.sin(a) * 0.5, Math.cos(a) * 0.5 - 0.44, 0]); } for (i = 0; i < 10; i++) M.tube([P[i], P[i + 1]], (W2[i] + W2[i + 1]) / 2, 8, 'white', { c: [1.0, 0.79, 0.42], e: 0.35 }); [0.05, -0.05].forEach(function (z) { M.tube(P.slice(1, 10).map(function (p) { return [p[0], p[1], z]; }), 0.013, 5, 'white', { c: [1.0, 0.96, 0.78], e: 1 }); }); [2, 5, 8].forEach(function (i) { a = -0.62 + 1.24 * i / 10; M.tube([[Math.sin(a) * 0.545, Math.cos(a) * 0.545 - 0.44, 0], [Math.sin(a) * 0.61, Math.cos(a) * 0.61 - 0.44, 0]], 0.016, 6, 'white', { c: [1.0, 0.84, 0.46], e: 0.5 }); }); };
  }
})(typeof window !== 'undefined' ? window : globalThis);

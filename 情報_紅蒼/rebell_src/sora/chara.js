// 人物の入れもの：動きの再生・つなぎ・表情・技の光。体の場所（x, y, z, 向き）は play.js が決め、ここは「その場所に、その姿で立たせる」だけ
(function () {
  'use strict';
  var CB = window.CHARB = {}, F = window.FACE;
  function cl(x, a, b) { return x < a ? a : x > b ? b : x; }
  function ease(t) { return t * t * (3 - 2 * t); }
  // 体が前へ出る動き：腰の通り道の分だけ、体の場所を進める（見た目の足もとは動かない）。phys = 進む速さは play.js が決める
  var RM = { tech1: 1, tech2: 1, tech3: 1, dash: 1, slide: 1, guard: 1, hit: 1, down: 1, recover: 1, airtech: 1 }, PHYS = { dash: 1, slide: 1 }, AIR = { jump: 1, airtech: 1, land: 1 };
  var SZ = 512;

  CB.create = function (K, id, js) {
    var gl = K.gl, f = K.figs[id], g = { id: id, f: f, by: {}, list: [], x: 0, y: 0, z: 0, yaw: 0, spin: 0, lean: 0, pit: 0, sy: 0, m: null, t: 0, rate: 1, fk: 1, fd: 0.14, O: [0, 0, 0], so: [0, 0, 0], X: [], live: null, ly: 0, lx: 0, face: 'auto', hot: 0, head: [0, 1.3, 0], hip: [0, 0.8, 0] }, i, sc = 1; K.use(f);
    var eye = eyeAt(); for (i = 0; i < 3; i++) { var X = window.FXV.create(K, id); X.eye = eye; X.busy = 0; X.tt = 0; X.fr = null; X.ghosts = i === 0; g.X.push(X); }
    Object.keys(K.anims).forEach(function (n) {
      var a = K.anims[n], x = a.x; sc = x.sc || 1; g.X[0].set(a); var c = a.fxc, m = { id: x.id, name: n, group: x.group, loop: !!x.loop, dur: x.dur || a.dur, face: x.face || [[0, 'normal']], a: a, path: c.path, cuts: c.cuts.filter(function (b) { return !b.q.soft; }).map(function (b) { return [b.q.t0, b.q.t1]; }), fx: !!(c.ev.length || c.cuts.length), rm: !!RM[x.id], phys: !!PHYS[x.id], air: !!AIR[x.id] }; g.list.push(m); g.by[m.id] = m;
    });
    g.hs = g.by.idle.path[0][2]; g.sc = sc; var root = K.byName.root, ri = f.nodes.indexOf(root), N = f.nodes.length, snap = new Float32Array(N * 10), neck = K.byName.neck, head = K.byName.head, fn = K.byName.face_normal;
    js.meshes.forEach(function (m) { m.primitives.forEach(function (p) { for (var k in p.attributes) js.accessors[p.attributes[k]].arr = null; js.accessors[p.indices].arr = null; var x = p.extras || {}; [x.lod, x.sil].forEach(function (q) { if (q !== undefined) js.accessors[q].arr = null; }); }); });
    function eyeAt() { var nd = js.nodes.find(function (n) { return n.name === 'face_normal'; }), p = js.meshes[nd.mesh].primitives[0].attributes, P = js.accessors[p.POSITION].arr, U = js.accessors[p.TEXCOORD_0].arr, E = F.WHO[id].E, u = 0.5 + F.WHO[id].x / F.W, v = 1 - (E - F.Y0) / F.W, b = 0, d = 9; for (var i = 0; i < U.length / 2; i++) { var q = Math.hypot(U[i * 2] - u, U[i * 2 + 1] - v); if (q < d) { d = q; b = i; } } return [Math.abs(P[b * 3]), P[b * 3 + 1], P[b * 3 + 2]]; }

    // ---- 腰の通り道 ----
    function path(m, t) { var L = m.path, x = cl(t * 60, 0, L.length - 1), i = Math.min(Math.floor(x), L.length - 2), w = x - i, a = L[i], b = L[i + 1]; return [a[0] + (b[0] - a[0]) * w, a[1] + (b[1] - a[1]) * w, a[2] + (b[2] - a[2]) * w]; }
    g.path = path;
    // 体の場所から見た、動きの原点（横・前・高さ）
    function origin(m, t) { var p = path(m, t), o = [0, 0, 0]; if (m.rm) { o[0] = -p[0]; o[1] = -p[1]; } if (m.air) o[2] = -Math.max(0, p[2] - g.hs); return o; }
    // ---- 動きを始める。from = 始める時刻、fade = 前の姿からのつなぎ（秒） ----
    g.play = function (id, o) {
      o = o || {}; var m = g.by[id], N2 = f.nodes, k; if (!m) return;
      if (g.m && o.fade !== 0) { for (var i = 0; i < N; i++) { var n = N2[i], b = i * 10; for (k = 0; k < 3; k++) { snap[b + k] = n.t[k]; snap[b + 7 + k] = n.s[k]; } for (k = 0; k < 4; k++) snap[b + 3 + k] = n.r[k]; } g.so = g.O.slice(); g.fk = 0; g.fd = o.fade || 0.14; } else g.fk = 1;
      if (g.live) { g.live.stop(g.t); g.live.fr = { m: new Float32Array(f.m), x: f.x, y: f.y, z: f.z, c: f.c, s: f.s }; g.live.busy = 2.8; g.live = null; }
      g.m = m; g.t = Math.min(o.from || 0, m.dur); g.rate = o.rate === undefined ? 1 : o.rate; g.laps = 0;
      if (m.fx) { var X = g.X[0]; for (i = 1; i < 3; i++) if (g.X[i].busy < X.busy) X = g.X[i]; X.set(m.a, true); X.busy = 9; X.fr = null; X.tt = g.t; g.live = X; X.mute = o.from || 0; if (X.mute > 0.02) { X.ev = X.ev.filter(function (e) { return (e.t1 === undefined ? e.t : e.t1) >= X.mute - 0.05; }); } }
    };
    // ---- 時間を進める。体が前へ出た分（その人の向きで、横・前）を返す ----
    g.tick = function (dt) {
      var m = g.m, t0 = g.t, d = [0, 0]; g.t += dt * g.rate; if (m.loop) { while (g.t >= m.dur) { g.t -= m.dur; g.laps++; } while (g.t < 0) g.t += m.dur; } else g.t = cl(g.t, 0, m.dur); if (g.fk < 1) g.fk = Math.min(1, g.fk + dt / g.fd);
      if (m.rm && !m.phys) { var a = path(m, t0), b = path(m, g.t); d = [b[0] - a[0], b[1] - a[1]]; } g.X.forEach(function (X) { if (X === g.live) X.tt = g.t; else if (X.busy > 0) { X.busy -= dt; X.tt += dt; } }); g.live2 = null; return d;
    };
    function mix(w) {
      var L = f.nodes, O = g.O, s0 = (g.so[0] - O[0]) / sc, s1 = (g.so[2] - O[2]) / sc, s2 = (g.so[1] - O[1]) / sc; for (var i = 0; i < N; i++) {
        var n = L[i], b = i * 10, t = n.t, r = n.r, s = n.s, x = snap[b], y = snap[b + 1], z = snap[b + 2]; if (i === ri) { x += s0; y += s1; z += s2; } t[0] = x + (t[0] - x) * w; t[1] = y + (t[1] - y) * w; t[2] = z + (t[2] - z) * w; s[0] = snap[b + 7] + (s[0] - snap[b + 7]) * w; s[1] = snap[b + 8] + (s[1] - snap[b + 8]) * w; s[2] = snap[b + 9] + (s[2] - snap[b + 9]) * w;
        var q0 = snap[b + 3], q1 = snap[b + 4], q2 = snap[b + 5], q3 = snap[b + 6], u = q0 * r[0] + q1 * r[1] + q2 * r[2] + q3 * r[3] < 0 ? -w : w, v = 1 - w; r[0] = q0 * v + r[0] * u; r[1] = q1 * v + r[1] * u; r[2] = q2 * v + r[2] * u; r[3] = q3 * v + r[3] * u; var l = 1 / (Math.sqrt(r[0] * r[0] + r[1] * r[1] + r[2] * r[2] + r[3] * r[3]) || 1); r[0] *= l; r[1] *= l; r[2] *= l; r[3] *= l;
      }
    }
    function turn(n, y, x) { var sy = Math.sin(y / 2), cy = Math.cos(y / 2), sx = Math.sin(x / 2), cx = Math.cos(x / 2), a = cy * sx, b = sy * cx, c = -sy * sx, d = cy * cx, r = n.r, e = r[0], h = r[1], i = r[2], j = r[3]; r[0] = d * e + a * j + b * i - c * h; r[1] = d * h - a * i + b * j + c * e; r[2] = d * i + a * h - b * e + c * j; r[3] = d * j - a * e - b * h - c * i; }
    // ---- 両手をのばして、頭の上の持ち手をにぎる（g.arm = 強さ 0〜1、g.bar = 持ち手の高さ〔足もとから〕、g.gw = 両手の間の半分） ----
    function qm(a, b) { return [a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1], a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0], a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3], a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2]]; }
    function qc(a) { return [-a[0], -a[1], -a[2], a[3]]; } function dot(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; } function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; } function add(a, b, k) { return [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k]; } function unit(a) { var l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }
    function qv(q, v) { var t = cross(q, v), u = cross(q, t); return [v[0] + 2 * (q[3] * t[0] + u[0]), v[1] + 2 * (q[3] * t[1] + u[1]), v[2] + 2 * (q[3] * t[2] + u[2])]; }
    function qa(a, b) { var c = cross(a, b), w = 1 + dot(a, b); if (w < 1e-5) return [1, 0, 0, 0]; var l = Math.sqrt(dot(c, c) + w * w); return [c[0] / l, c[1] / l, c[2] / l, w / l]; } function qx(a, r) { var s = Math.sin(r / 2); return [a[0] * s, a[1] * s, a[2] * s, Math.cos(r / 2)]; }
    function qb(X, Y, Z) { var t = X[0] + Y[1] + Z[2], s; if (t > 0) { s = Math.sqrt(t + 1) * 2; return [(Y[2] - Z[1]) / s, (Z[0] - X[2]) / s, (X[1] - Y[0]) / s, s / 4]; } if (X[0] > Y[1] && X[0] > Z[2]) { s = Math.sqrt(1 + X[0] - Y[1] - Z[2]) * 2; return [s / 4, (Y[0] + X[1]) / s, (Z[0] + X[2]) / s, (Y[2] - Z[1]) / s]; } if (Y[1] > Z[2]) { s = Math.sqrt(1 + Y[1] - X[0] - Z[2]) * 2; return [(Y[0] + X[1]) / s, s / 4, (Z[1] + Y[2]) / s, (Z[0] - X[2]) / s]; } s = Math.sqrt(1 + Z[2] - X[0] - Y[1]) * 2; return [(Z[0] + X[2]) / s, (Z[1] + Y[2]) / s, s / 4, (X[1] - Y[0]) / s]; }
    function qw(w) { return qb(unit([w[0], w[1], w[2]]), unit([w[4], w[5], w[6]]), unit([w[8], w[9], w[10]])); } function at(w) { return [w[12], w[13], w[14]]; }
    function ease4(n, q, k) { var r = n.r, u = r[0] * q[0] + r[1] * q[1] + r[2] * q[2] + r[3] * q[3] < 0 ? -k : k, v = 1 - k, l; for (var i = 0; i < 4; i++) r[i] = r[i] * v + q[i] * u; l = 1 / (Math.hypot(r[0], r[1], r[2], r[3]) || 1); for (i = 0; i < 4; i++) r[i] *= l; }
    // 手の骨の向き。Fw = 指の向き、Tw = 親指の側（どちらも体から見た向き。直角）
    function palmTo(by, e, d, Fw, Tw) { var F = unit(by['mi1' + e].t0), t = add(by['in1' + e].t0, by['li1' + e].t0, -1), Th = unit(add(t, F, -dot(t, F))), P = cross(F, Th).map(function (x) { return x * d; }), Pw = cross(Fw, Tw).map(function (x) { return x * d; }), M3 = [0, 1, 2].map(function (c) { return [0, 1, 2].map(function (r) { return Fw[r] * F[c] + Tw[r] * Th[c] + Pw[r] * P[c]; }); }); return qb(M3[0], M3[1], M3[2]); }
    function reach(k) {
      var lk = 0, lz = 0, by = K.byName, m = f.m, cy = Math.cos(g.yaw), sy = Math.sin(g.yaw); K.order.forEach(function (n) { KV.M.trs(n.t, n.r, n.s, n.l); if (n.par) KV.M.mul(n.par.w, n.l, n.w); else n.w.set(n.l); });
      [['L', 1], ['R', -1]].forEach(function (e) {
        var A = by['arm' + e[0]], B = by['fore' + e[0]], H = by['hand' + e[0]], d = e[1], gw = (g.gw || 0.15) * d, p = [g.x + cy * gw - sy * 0.035 - m[12], g.y + (g.bar || 1.6) - 0.062 - m[13], g.z - sy * gw - cy * 0.035 - m[14]], T = [m[0] * p[0] + m[1] * p[1] + m[2] * p[2], m[4] * p[0] + m[5] * p[1] + m[6] * p[2], m[8] * p[0] + m[9] * p[1] + m[10] * p[2]];
        var S = at(A.w), E0 = at(B.w), H0 = at(H.w), u0 = add(E0, S, -1), v0 = add(H0, E0, -1), a = Math.sqrt(dot(u0, u0)), b = Math.sqrt(dot(v0, v0)), D = add(T, S, -1), l = Math.sqrt(dot(D, D)), u = unit(D); lk += (D[1] - Math.sqrt(Math.max(0.01, (a + b) * (a + b) * 0.96 - D[0] * D[0]))) / 2; lz += D[2] / 2; l = cl(l, 0.05, (a + b) * 0.995); var ca = cl((a * a + l * l - b * b) / (2 * a * l), -1, 1), pole = [d * 0.85, -0.10, -0.50], w = unit(add(pole, u, -dot(pole, u))), E = add(add(S, u, a * ca), w, a * Math.sqrt(1 - ca * ca)), W = add(S, u, l);
        var q1 = qa(unit(u0), unit(add(E, S, -1))), Aq = qm(q1, qw(A.w)), rA = qm(qc(qw(A.par.w)), Aq), q2 = qa(unit(qv(q1, v0)), unit(add(W, E, -1))), Bq = qm(q2, qm(q1, qw(B.w))), rB = qm(qc(Aq), Bq);
        // 手のひらを前へ、指を持ち手の上からまわす
        var Fw = [0, 0.94, 0.342], Tw = [-d, 0, 0], Hq = palmTo(by, e[0], d, Fw, Tw), ax = unit(cross(Fw, cross(Fw, Tw).map(function (x) { return x * d; })));
        ease4(A, rA, k); ease4(B, rB, k); ease4(H, qm(qc(Bq), Hq), k); ['in', 'mi', 'ri', 'li'].forEach(function (n) { var Qp = Hq; [0.75, 1.45, 0.95].forEach(function (r, i) { var J = by[n + (i + 1) + e[0]], N1 = qm(qx(ax, r), qm(Qp, J.r0)); ease4(J, qm(qc(Qp), N1), k); Qp = N1; }); });
      }); g.lift = cl((g.lift || 0) + lk * 0.5, -0.2, 0.5); g.back = cl((g.back || 0) + lz * 0.5, -0.6, 0.6);
    }
    // ---- 片手ずつ、決まった場所へのばす。A = { L: { p 世界の場所, k 強さ 0〜1, o 指の曲げ }, R: … }（かけらへ のばす） ----
    // 手をつなぐときは、F 指の向き・P 手のひらの向き（世界の向き）・a 手首から合わせる所までの長さも渡す。p は、二人の手のひらが合わさる所。
    // 指は、相手の手のふちをまわって、甲をつつむ。数は、模型の手の大きさ（手のひらは幅 5 cm・厚み 2.8 cm、指は 2.5・1.8・1.8 cm）から決めた
    var HALF = 0.0115, GRIP = { in: [0.82, 1.55, 2.70], mi: [0.92, 1.60, 2.75], ri: [0.65, 1.50, 2.50], li: [0.28, 1.50, 1.95], th: [[0.15, 0.95, 0.25], [0.75, 0.60, -0.25], [0.92, -0.05, -0.40]] };   // 節ごとの向き。数だけなら、指の向きから手のひらの側へ曲げる角度。三つ組みは [指の向き, 手のひらの向き, 親指の側]
    function hold(by, e, Hq, Fw, Pw, Tw, k) {
      Object.keys(GRIP).forEach(function (n) {
        var Qp = Hq; GRIP[n].forEach(function (v, i) { var J = by[n + (i + 1) + e], nx = by[n + (i + 2) + e] || J, N = qm(Qp, J.r0); if (!v.length) v = [Math.cos(v), Math.sin(v), 0]; N = qm(qa(unit(qv(N, nx.t0)), unit([0, 1, 2].map(function (c) { return Fw[c] * v[0] + Pw[c] * v[1] + Tw[c] * v[2]; }))), N); ease4(J, qm(qc(Qp), N), k); Qp = N; });
      });
    }
    function hands(A) {
      var by = K.byName, m = f.m; K.order.forEach(function (n) { KV.M.trs(n.t, n.r, n.s, n.l); if (n.par) KV.M.mul(n.par.w, n.l, n.w); else n.w.set(n.l); });
      [['L', 1], ['R', -1]].forEach(function (e) {
        var q = A[e[0]]; if (!q || !(q.k > 0.01)) return; var k = ease(Math.min(1, q.k)), Aj = by['arm' + e[0]], Bj = by['fore' + e[0]], H = by['hand' + e[0]], d = e[1], loc = function (p) { return [m[0] * p[0] + m[1] * p[1] + m[2] * p[2], m[4] * p[0] + m[5] * p[1] + m[6] * p[2], m[8] * p[0] + m[9] * p[1] + m[10] * p[2]]; }, T = loc([q.p[0] - m[12], q.p[1] - m[13], q.p[2] - m[14]]), Fw, Pw, Tw, Hq; if (q.F) { Fw = unit(loc(q.F)); Pw = unit(loc(q.P)); Tw = cross(Pw, Fw).map(function (x) { return x * d; }); T = add(add(T, Fw, -q.a), Pw, -HALF); }
        var S = at(Aj.w), E0 = at(Bj.w), H0 = at(H.w), u0 = add(E0, S, -1), v0 = add(H0, E0, -1), a = Math.sqrt(dot(u0, u0)), b = Math.sqrt(dot(v0, v0)), D = add(T, S, -1), u = unit(D), l = cl(Math.sqrt(dot(D, D)) - (q.F ? 0 : 0.07), 0.10, (a + b) * 0.985), ca = cl((a * a + l * l - b * b) / (2 * a * l), -1, 1), pole = q.pole || [d * 0.40, -0.85, -0.30], w = unit(add(pole, u, -dot(pole, u))), E = add(add(S, u, a * ca), w, a * Math.sqrt(1 - ca * ca)), W = add(S, u, l);
        var q1 = qa(unit(u0), unit(add(E, S, -1))), Aq = qm(q1, qw(Aj.w)), rA = qm(qc(qw(Aj.par.w)), Aq), q2 = qa(unit(qv(q1, v0)), unit(add(W, E, -1))), Bq = qm(q2, qm(q1, qw(Bj.w))), rB; if (q.F) { Hq = palmTo(by, e[0], d, Fw, Tw); var v = unit(add(W, E, -1)), Dq = qm(Hq, qc(qm(Bq, H.r0))), tw = 2 * Math.atan2(dot(v, Dq), Dq[3]); tw -= Math.round(tw / 6.2832) * 6.2832; Bq = qm(qx(v, tw * 0.5), Bq); }      // 手首のひねりは、半分を、ひじから先で受ける
        rB = qm(qc(Aq), Bq); ease4(Aj, rA, k); ease4(Bj, rB, k); if (q.F) { ease4(H, qm(qc(Bq), Hq), k); hold(by, e[0], Hq, Fw, Pw, Tw, k); return; } ease4(H, H.r0, k * 0.7);
        if (q.o !== undefined) { var F = unit(by['mi1' + e[0]].t0), t = add(by['in1' + e[0]].t0, by['li1' + e[0]].t0, -1), Th = unit(add(t, F, -dot(t, F))), P = cross(F, Th).map(function (x) { return x * d; }), ax = unit(cross(F, P)); ['in', 'mi', 'ri', 'li'].forEach(function (n, z) { var x = ax; [0.8, 1.2, 0.8].forEach(function (r, i) { var J = by[n + (i + 1) + e[0]]; ease4(J, qm(qx(x, r * q.o * (1 + 0.08 * z)), J.r0), k); x = qv(qc(J.r0), x); }); }); }
      });
    }
    function rel(p) { return [p[0] - g.x, p[1] - g.y, p[2] - g.z]; }      // 足もとから見た場所。1 コマ前の手でも、凧の速さで置いていかれない
    g.hand = function (e) { var p = g.palm && g.palm[e]; return p ? [g.x + p[0], g.y + p[1], g.z + p[2]] : null; };
    function palm(e) { var w = K.byName['hand' + e].w; return K.toWorld(f, [w[12] + w[4] * 0.07, w[13] + w[5] * 0.07, w[14] + w[6] * 0.07]); }
    function mine(n) { var w = K.byName[n].w, p = rel(K.toWorld(f, [w[12], w[13], w[14]])), c = Math.cos(g.yaw), s = Math.sin(g.yaw); return [p[0] * c - p[2] * s, p[1], p[0] * s + p[2] * c]; }      // 骨の場所。足もとから見た、左・上・前
    // ---- 姿を作って、置く ----
    function set(t) { K.rest(); K.sample(g.m.a, t); if (g.fk < 1) mix(ease(g.fk)); if (Math.abs(g.ly) + Math.abs(g.lx) > 0.004) { turn(neck, g.ly * 0.42, g.lx * 0.35); turn(head, g.ly * 0.58, g.lx * 0.65); } if (g.arm > 0.01) reach(ease(Math.min(1, g.arm))); if (g.arms) hands(g.arms); fn.s[0] = fn.s[1] = fn.s[2] = 1; K.update(); }
    g.pose = function () {
      var O = g.O = origin(g.m, g.t), y = g.yaw + g.spin, c = Math.cos(y), s = Math.sin(y), h = g.arm > 0.01 ? ease(Math.min(1, g.arm)) : 0, bk = (g.back || 0) * h; if (!h) g.lift = g.back = 0; K.place(f, g.x + O[0] * c + (O[1] + bk) * s, g.z - O[0] * s + (O[1] + bk) * c, y, g.y + O[2] + g.sy + (g.lift || 0) * h, g.lean, g.pit); K.use(f); set(g.t); f.hot = g.hot > 0.004 ? [1, 0.95, 1, Math.min(0.85, g.hot)] : null;
      var h = head.w; g.head = K.toWorld(f, [h[12] + h[4] * 0.11 + h[8] * 0.02, h[13] + h[5] * 0.11 + h[9] * 0.02, h[14] + h[6] * 0.11 + h[10] * 0.02]); h = K.byName.hips.w; g.hip = K.toWorld(f, [h[12], h[13], h[14]]); h = K.byName.footL.w; var h2 = K.byName.footR.w; g.feet = [K.toWorld(f, [h[12], h[13], h[14]]), K.toWorld(f, [h2[12], h2[13], h2[14]])]; if (g.arms) { g.palm = { L: rel(palm('L')), R: rel(palm('R')) }; g.sho = { L: mine('armL'), R: mine('armR') }; }
    };
    // ---- 技の光 ----
    g.build = function (cam) { K.use(f); g.X.forEach(function (X) { X.vis = X === g.live || X.busy > 0; if (X.vis) X.build(X.tt, K.view(cam, X.fr || f)); }); };
    g.light = function (cam, o) { g.X.forEach(function (X) { if (X.vis) X.draw(K.view(cam, X.fr || f), o); }); };
    // 残像 [時刻, 濃さ, 進む向きのずれ]：技は動きの中のずれで、ダッシュ・紅蒼交錯は進む速さ（g.wind）で決める
    g.trail = function () { if (!g.live) return []; if (g.wind > 5) return [3, 2, 1].map(function (i) { return [Math.max(0, g.t - 0.026 * i * Math.min(g.rate, 2)), [0, 0.55, 0.36, 0.20][i], -Math.min(g.wind, 14) * 0.026 * i]; }); return g.fk >= 1 ? g.live.trail(g.t) : []; };
    g.ghost = function (L, cam, w, h) { K.use(f); var v = K.view(cam, f), b = v.vp, i = 0; g.live.ghost(L, v, w, h, function (t) { var q = L[i++]; v.vp = q[2] ? KV.M.mul(b, new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, q[2], 1])) : b; set(t); }); g.gx = g.live; set(g.t); };
    g.over = function () { if (g.gx) g.gx.overlay(); };

    // ---- 顔 ----
    var c = document.createElement('canvas'), ctx, cur, from = null, to = 'normal', k = 1, blink = 0, wait = 1.6 + Math.random() * 2.4, sig = '', wet = '', view, tex, pr; c.width = c.height = SZ; ctx = c.getContext('2d', { alpha: false }); cur = F.get('normal', id); pr = f.prims.find(function (p) { return p.node.name === 'face_normal'; });
    function paint() { F.draw(ctx, SZ, view || cur, id); tex = pr.over = K.texture(c, { tex: tex, clamp: 1 }); } paint();
    g.want = function () { if (g.face !== 'auto') return g.face; var L = g.m.face, n = L[0][1]; for (var i = 0; i < L.length; i++) if (L[i][0] <= g.t + 1e-4) n = L[i][1]; if (g.m.loop && g.mood) n = g.mood; return n === 'closed' && g.m.loop ? to === 'closed' ? 'normal' : to : n; };
    g.look = function (dt, now) {
      var w = g.want(); if (w !== to) { from = cur; to = w; k = 0; } if (now) k = 0.999;
      if (k < 1) { k = Math.min(1, k + dt / 0.14); cur = k >= 1 ? F.get(to, id) : F.mix(from || cur, F.get(to, id), ease(k)); }
      var b = 0; if (cur.open > 0.3) { wait -= dt; if (wait <= 0) { blink += dt; b = blink < 0.07 ? blink / 0.07 : blink < 0.11 ? 1 : Math.max(0, 1 - (blink - 0.11) / 0.13); if (blink > 0.24) { blink = 0; b = 0; wait = Math.random() < 0.16 ? 0.12 : 2.2 + Math.random() * 3.6; } } } else { blink = 0; if (wait < 0.6) wait = 0.6; }
      view = cur; if (b > 0) { view = Object.assign({}, cur); view.open = cur.open * (1 - b); if (typeof cur.openR === 'number') view.openR = cur.openR * (1 - b); view.by = cur.by - 1.2 * b; } var s = ''; for (var n in view) s += typeof view[n] === 'number' ? view[n].toFixed(2) + ',' : ''; wet = s !== sig ? s : '';
    };
    // 顔の絵を塗りなおす。eye から見て うしろ向き（120 度より横）のあいだは、塗らずに待つ。塗るのは 1 回 2 ミリ秒ほどかかり、まばたきのたびに 14 こまつづくため
    g.dry = function (eye) {
      if (!wet) return; if (eye) { var h = head.w, a = K.toWorld(f, [h[12], h[13], h[14]]), b = K.toWorld(f, [h[12] + h[8], h[13] + h[9], h[14] + h[10]]), d = 0, p = 0, q = 0, i; for (i = 0; i < 3; i++) { d += (b[i] - a[i]) * (eye[i] - a[i]); p += (b[i] - a[i]) * (b[i] - a[i]); q += (eye[i] - a[i]) * (eye[i] - a[i]); } if (d < -0.5 * Math.sqrt(p * q)) return; }
      sig = wet; wet = ''; paint();
    };
    g.play('idle', { fade: 0 }); return g;
  };
})();

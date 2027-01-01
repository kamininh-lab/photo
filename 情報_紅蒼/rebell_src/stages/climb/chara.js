// 人物の入れもの：動きの再生・つなぎ・表情・技の光。体の場所（x, y, z, 向き）は play.js が決め、ここは「その場所に、その姿で立たせる」だけ
(function () {
  'use strict';
  var CB = window.CHARB = {}, F = window.FACE;
  function cl(x, a, b) { return x < a ? a : x > b ? b : x; }
  function ease(t) { return t * t * (3 - 2 * t); }
  // 体が前へ出る動き：腰の通り道の分だけ、体の場所を進める（見た目の足もとは動かない）。phys = 進む速さは play.js が決める
  //   ふたりでする動き（p_…）は、立ち位置（up_actor.js の duet と、写真の場面）から、動きの中の足どりのまま動かす
  var RM = { tech1: 1, tech2: 1, tech3: 1, dash: 1, slide: 1, guard: 1, hit: 1, down: 1, recover: 1, airtech: 1 }, PHYS = { dash: 1, slide: 1 }, AIR = { jump: 1, airtech: 1, land: 1, djump: 1, fall: 1 };
  var BASE = { idle: 1, stance: 1, walk: 1, run: 1 };      // 立つ・歩く・走る

  CB.create = function (K, id, js) {
    var gl = K.gl, f = K.figs[id], g = { id: id, f: f, by: {}, list: [], x: 0, y: 0, z: 0, yaw: 0, spin: 0, lean: 0, pit: 0, sy: 0, m: null, t: 0, rate: 1, fk: 1, fd: 0.14, O: [0, 0, 0], so: [0, 0, 0], X: [], live: null, ly: 0, lx: 0, lip: '', face: 'auto', res: 512, hot: 0, gust: 0, gy: 0, gu: 0, head: [0, 1.3, 0], hip: [0, 0.8, 0] }, i, sc = 1; K.use(f);
    var eye = eyeAt(); for (i = 0; i < 3; i++) { var X = window.FXV.create(K, id); X.eye = eye; X.busy = 0; X.tt = 0; X.fr = null; X.ghosts = i === 0; g.X.push(X); }
    Object.keys(K.anims).forEach(function (n) {
      var a = K.anims[n], x = a.x; sc = x.sc || 1; if (x.fx) x.fx = x.fx.filter(function (e) { return e.k !== 'guide' && x.id !== 'djump'; });      // はしご・かべの線は、このステージの絵とかさなるので出さない
      g.X[0].set(a); var c = a.fxc, m = { id: x.id, name: n, group: x.group, loop: !!x.loop, dur: x.dur || a.dur, face: x.face || [[0, 'normal']], a: a, path: c.path, cuts: c.cuts.filter(function (b) { return !b.q.soft; }).map(function (b) { return [b.q.t0, b.q.t1]; }), fx: !!(c.ev.length || c.cuts.length), rm: !!RM[x.id], phys: !!PHYS[x.id], air: !!AIR[x.id], pair: x.pair || null }; g.list.push(m); g.by[m.id] = m;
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
      var m = g.m, t0 = g.t, d = [0, 0]; gt += dt * (0.7 + 0.5 * g.gust); g.t += dt * g.rate; if (m.loop) { while (g.t >= m.dur) { g.t -= m.dur; g.laps++; } while (g.t < 0) g.t += m.dur; } else g.t = cl(g.t, 0, m.dur); if (g.fk < 1) g.fk = Math.min(1, g.fk + dt / g.fd);
      if (m.rm && !m.phys) { var a = path(m, t0), b = path(m, g.t); d = [b[0] - a[0], b[1] - a[1]]; } g.X.forEach(function (X) { if (X === g.live) X.tt = g.t; else if (X.busy > 0) { X.busy -= dt; X.tt += dt; } }); g.live2 = null; return d;
    };
    // 大鎌を出す・しまうときのつなぎ：にぎった手の中で大きさを変える（手からはなれた所で、小さくなって うかないように）
    var wi = id === 'kurenai' ? f.nodes.indexOf(K.byName.scythe) : -1, GRIP = [-0.009, -0.054, 0];
    function grip(n, b, w) { var out = n.s[0] < 0.5, e = Math.max(0.001, out ? 1 - w * 1.8 : w * 1.8 - 0.8), k; if (out) { for (k = 0; k < 3; k++) n.t[k] = snap[b + k]; for (k = 0; k < 4; k++) n.r[k] = snap[b + 3 + k]; } for (k = 0; k < 3; k++) { n.t[k] = GRIP[k] + (n.t[k] - GRIP[k]) * e; n.s[k] = e; } }
    function mix(w) {
      var L = f.nodes, O = g.O, s0 = (g.so[0] - O[0]) / sc, s1 = (g.so[2] - O[2]) / sc, s2 = (g.so[1] - O[1]) / sc; for (var i = 0; i < N; i++) {
        var n = L[i], b = i * 10, t = n.t, r = n.r, s = n.s, x = snap[b], y = snap[b + 1], z = snap[b + 2]; if (i === wi && s[0] < 0.5 !== snap[b + 7] < 0.5) { grip(n, b, w); continue; } if (i === ri) { x += s0; y += s1; z += s2; } t[0] = x + (t[0] - x) * w; t[1] = y + (t[1] - y) * w; t[2] = z + (t[2] - z) * w; s[0] = snap[b + 7] + (s[0] - snap[b + 7]) * w; s[1] = snap[b + 8] + (s[1] - snap[b + 8]) * w; s[2] = snap[b + 9] + (s[2] - snap[b + 9]) * w;
        var q0 = snap[b + 3], q1 = snap[b + 4], q2 = snap[b + 5], q3 = snap[b + 6], u = q0 * r[0] + q1 * r[1] + q2 * r[2] + q3 * r[3] < 0 ? -w : w, v = 1 - w; r[0] = q0 * v + r[0] * u; r[1] = q1 * v + r[1] * u; r[2] = q2 * v + r[2] * u; r[3] = q3 * v + r[3] * u; var l = 1 / (Math.sqrt(r[0] * r[0] + r[1] * r[1] + r[2] * r[2] + r[3] * r[3]) || 1); r[0] *= l; r[1] *= l; r[2] *= l; r[3] *= l;
      }
    }
    function turn(n, y, x) { var sy = Math.sin(y / 2), cy = Math.cos(y / 2), sx = Math.sin(x / 2), cx = Math.cos(x / 2), a = cy * sx, b = sy * cx, c = -sy * sx, d = cy * cx, r = n.r, e = r[0], h = r[1], i = r[2], j = r[3]; r[0] = d * e + a * j + b * i - c * h; r[1] = d * h - a * i + b * j + c * e; r[2] = d * i + a * h - b * e + c * j; r[3] = d * j - a * e - b * h - c * i; }
    // ---- 両手をのばして、頭の上の持ち手をにぎる（g.arm = 強さ 0〜1、g.bar = 持ち手の高さ〔足もとから〕、g.gw = 両手の間の半分） ----
    //   g.edge = [高さ, 前への長さ] があるときは、足場のふちに手をつく（とどく間だけ。体は動かさない）
    function qm(a, b) { return [a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1], a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0], a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3], a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2]]; }
    function qc(a) { return [-a[0], -a[1], -a[2], a[3]]; } function dot(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; } function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; } function add(a, b, k) { return [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k]; } function unit(a) { var l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }
    function qv(q, v) { var t = cross(q, v), u = cross(q, t); return [v[0] + 2 * (q[3] * t[0] + u[0]), v[1] + 2 * (q[3] * t[1] + u[1]), v[2] + 2 * (q[3] * t[2] + u[2])]; }
    function qa(a, b) { var c = cross(a, b), w = 1 + dot(a, b); if (w < 1e-5) return [1, 0, 0, 0]; var l = Math.sqrt(dot(c, c) + w * w); return [c[0] / l, c[1] / l, c[2] / l, w / l]; } function qx(a, r) { var s = Math.sin(r / 2); return [a[0] * s, a[1] * s, a[2] * s, Math.cos(r / 2)]; }
    function qb(X, Y, Z) { var t = X[0] + Y[1] + Z[2], s; if (t > 0) { s = Math.sqrt(t + 1) * 2; return [(Y[2] - Z[1]) / s, (Z[0] - X[2]) / s, (X[1] - Y[0]) / s, s / 4]; } if (X[0] > Y[1] && X[0] > Z[2]) { s = Math.sqrt(1 + X[0] - Y[1] - Z[2]) * 2; return [s / 4, (Y[0] + X[1]) / s, (Z[0] + X[2]) / s, (Y[2] - Z[1]) / s]; } if (Y[1] > Z[2]) { s = Math.sqrt(1 + Y[1] - X[0] - Z[2]) * 2; return [(Y[0] + X[1]) / s, s / 4, (Z[1] + Y[2]) / s, (Z[0] - X[2]) / s]; } s = Math.sqrt(1 + Z[2] - X[0] - Y[1]) * 2; return [(Z[0] + X[2]) / s, (Z[1] + Y[2]) / s, s / 4, (X[1] - Y[0]) / s]; }
    function qw(w) { return qb(unit([w[0], w[1], w[2]]), unit([w[4], w[5], w[6]]), unit([w[8], w[9], w[10]])); } function at(w) { return [w[12], w[13], w[14]]; }
    function ease4(n, q, k) { var r = n.r, u = r[0] * q[0] + r[1] * q[1] + r[2] * q[2] + r[3] * q[3] < 0 ? -k : k, v = 1 - k, l; for (var i = 0; i < 4; i++) r[i] = r[i] * v + q[i] * u; l = 1 / (Math.hypot(r[0], r[1], r[2], r[3]) || 1); for (i = 0; i < 4; i++) r[i] *= l; }
    function reach(k) {
      var lk = 0, lz = 0, eg = g.edge, by = K.byName, m = f.m, cy = Math.cos(g.yaw), sy = Math.sin(g.yaw); K.order.forEach(function (n) { KV.M.trs(n.t, n.r, n.s, n.l); if (n.par) KV.M.mul(n.par.w, n.l, n.w); else n.w.set(n.l); });
      [['L', 1], ['R', -1]].forEach(function (e) {
        var A = by['arm' + e[0]], B = by['fore' + e[0]], H = by['hand' + e[0]], d = e[1], gw = (g.gw || 0.15) * d, fz = eg ? eg[1] : -0.035, p = [g.x + cy * gw + sy * fz - m[12], g.y + (eg ? eg[0] + 0.045 : (g.bar || 1.6) - 0.062) - m[13], g.z - sy * gw + cy * fz - m[14]], kk = k, T = [m[0] * p[0] + m[1] * p[1] + m[2] * p[2], m[4] * p[0] + m[5] * p[1] + m[6] * p[2], m[8] * p[0] + m[9] * p[1] + m[10] * p[2]];
        var S = at(A.w), E0 = at(B.w), H0 = at(H.w), u0 = add(E0, S, -1), v0 = add(H0, E0, -1), a = Math.sqrt(dot(u0, u0)), b = Math.sqrt(dot(v0, v0)), D = add(T, S, -1), l = Math.sqrt(dot(D, D)), u = unit(D); lk += (D[1] - Math.sqrt(Math.max(0.01, (a + b) * (a + b) * 0.96 - D[0] * D[0]))) / 2; lz += D[2] / 2; if (eg) kk = k * cl(1.6 - 4 * (l - (a + b) * 0.9) / (a + b), 0, 1); l = cl(l, 0.05, (a + b) * 0.995); var ca = cl((a * a + l * l - b * b) / (2 * a * l), -1, 1), pole = eg ? [d * 0.75, 0.25, -0.60] : [d * 0.85, -0.10, -0.50], w = unit(add(pole, u, -dot(pole, u))), E = add(add(S, u, a * ca), w, a * Math.sqrt(1 - ca * ca)), W = add(S, u, l);
        var q1 = qa(unit(u0), unit(add(E, S, -1))), Aq = qm(q1, qw(A.w)), rA = qm(qc(qw(A.par.w)), Aq), q2 = qa(unit(qv(q1, v0)), unit(add(W, E, -1))), Bq = qm(q2, qm(q1, qw(B.w))), rB = qm(qc(Aq), Bq);
        // 手のひらを前へ、指を持ち手の上からまわす
        var F = unit(by['mi1' + e[0]].t0), t = add(by['in1' + e[0]].t0, by['li1' + e[0]].t0, -1), Th = unit(add(t, F, -dot(t, F))), P = cross(F, Th).map(function (x) { return x * d; }), Fw = eg ? [0, -0.17, 0.985] : [0, 0.94, 0.342], Tw = [-d, 0, 0], Pw = cross(Fw, Tw).map(function (x) { return x * d; }), M3 = [0, 1, 2].map(function (c) { return [0, 1, 2].map(function (r) { return Fw[r] * F[c] + Tw[r] * Th[c] + Pw[r] * P[c]; }); }), Hq = qb(M3[0], M3[1], M3[2]), ax = unit(cross(Fw, Pw));
        ease4(A, rA, kk); ease4(B, rB, kk); ease4(H, qm(qc(Bq), Hq), kk); ['in', 'mi', 'ri', 'li'].forEach(function (n) { var Qp = Hq; (eg ? [0.30, 0.45, 0.25] : [0.75, 1.45, 0.95]).forEach(function (r, i) { var J = by[n + (i + 1) + e[0]], N1 = qm(qx(ax, r), qm(Qp, J.r0)); ease4(J, qm(qc(Qp), N1), kk); Qp = N1; }); });
      }); if (!eg) g.lift = cl((g.lift || 0) + lk * 0.5, -0.2, 0.5); if (!eg) g.back = cl((g.back || 0) + lz * 0.5, -0.6, 0.6);
    }
    // ---- 風：髪・リボン・帯を、風下へなびかせる（g.gust = 強さ 0〜1、g.gy = 吹いていく向き、g.gu = 下から吹き上げる割合 0〜1） ----
    //   関節ごとに、小さな角度を足すだけ（動きと布の計算は、そのまま）。体の側へ押しこむ向きには、ほとんど動かさない。スカートは、ほんの少しだけ
    var LV = null, gt = id === 'aoi' ? 1.7 : 0; function leaves() {
      LV = []; function a(L, W, o, up) { L.forEach(function (n, i) { var q = K.byName[n]; if (!q || !q.par) return; if (!o) { var l = Math.hypot(q.t0[0], q.t0[2]) || 1; o = [q.t0[0] / l, q.t0[2] / l]; } LV.push([q, q.par, W[Math.min(i, W.length - 1)], i, o, LV.length * 0.7, up === undefined ? 1 : up]); }); }
      function row(p, n, x) { for (var L = [], i = 1; i <= n; i++) L.push(p + i + (x || '')); return L; }
      a(['hairF'], [0.10], [0, 1]); ['hairFR', 'hairFL', 'hairSR', 'hairSL', 'hairBR', 'hairBL'].forEach(function (n) { a([n], [0.13]); }); a(['ahoge'], [-0.24], [0, 1]);
      a(row('sideR', 4), [0.08, 0.13, 0.15, 0.17], [-0.95, 0.3]); a(row('sideL', 4), [0.08, 0.13, 0.15, 0.17], [0.95, 0.3]); a(row('pony', 7), [0.02, 0.04, 0.12, 0.14, 0.15, 0.16, 0.17], [0, -1]); a(row('ponyL', 5), [0.12, 0.14, 0.15, 0.16, 0.17], [0.25, -0.97]); a(row('ponyR', 5), [0.12, 0.14, 0.15, 0.16, 0.17], [-0.25, -0.97]);
      a(row('rib', 4, 'L'), [0.10, 0.14, 0.16, 0.18], [0.3, -0.95]); a(row('rib', 4, 'R'), [0.10, 0.14, 0.16, 0.18], [-0.3, -0.95]); a(row('sash', 4), [0.04, 0.08, 0.10, 0.12], [1, 0]); a(['tie'], [0.14], [0, 1]);
      for (var i = 0; i < 10; i++) { a(['sk' + i + 'a', 'sk' + i + 'b'], [0.035, 0.05], null, 0); if (i < 6) { a(['pep' + i], [0.05], null, 0); a(['wrmL' + i], [0.10], null, 0); a(['wrmR' + i], [0.10], null, 0); } if (i < 3) a(['chm' + i], [0.12], null, 0); }      // wrm = 紅の足もとの布、chm = 蒼の鞘のかざり
    }
    function sway() {
      if (!LV) leaves(); var m = f.m, v = [Math.sin(g.gy), 0, Math.cos(g.gy)], X = m[0] * v[0] + m[2] * v[2], Z = m[8] * v[0] + m[10] * v[2], l = Math.hypot(X, Z) || 1, W = new Map(); X /= l; Z /= l; K.order.forEach(function (n) { KV.M.trs(n.t, n.r, n.s, n.l); if (n.par) KV.M.mul(n.par.w, n.l, n.w); else n.w.set(n.l); });
      LV.forEach(function (e) {
        var n = e[0], p = e[1], o = e[4], u = g.gu * e[6], x = X * (1 - u) + o[0] * u, z = Z * (1 - u) + o[1] * u, h = Math.hypot(x, z) || 1, k; x /= h; z /= h; k = e[2] < 0 ? 1 : cl(0.56 + 0.5 * (o[0] * x + o[1] * z), 0.10, 1);
        k *= g.gust * e[2] * (e[6] ? 1 : 1 - g.gu) * (0.70 + 0.30 * Math.sin(gt * 5.2 - e[3] * 0.95 + e[5]) + 0.14 * Math.sin(gt * 11.3 - e[3] * 1.4 + e[5] * 2)); if (Math.abs(k) < 0.002) return;
        var q = W.get(p); if (!q) W.set(p, q = qc(qw(p.w))); var d = qm(qx(qv(q, [-z, 0, x]), k), n.r); n.r[0] = d[0]; n.r[1] = d[1]; n.r[2] = d[2]; n.r[3] = d[3];      // [-z, 0, x] = 下へたれた物を、(x, z) の向きへ起こす軸
      });
    }
    // ---- 姿を作って、置く ----
    function set(t) { K.rest(); K.sample(g.m.a, t); if (g.fk < 1) mix(ease(g.fk)); if (Math.abs(g.ly) + Math.abs(g.lx) > 0.004) { turn(neck, g.ly * 0.42, g.lx * 0.35); turn(head, g.ly * 0.58, g.lx * 0.65); } if (g.gust > 0.01) sway(); if (g.arm > 0.01) reach(ease(Math.min(1, g.arm))); fn.s[0] = fn.s[1] = fn.s[2] = 1; K.update(); }
    g.pose = function () {
      var O = g.O = origin(g.m, g.t), y = g.yaw + g.spin, c = Math.cos(y), s = Math.sin(y), h = g.arm > 0.01 ? ease(Math.min(1, g.arm)) : 0, bk = (g.back || 0) * h + (g.fz || 0); if (!h) g.lift = g.back = 0; K.place(f, g.x + O[0] * c + (O[1] + bk) * s, g.z - O[0] * s + (O[1] + bk) * c, y, g.y + O[2] + g.sy + (g.lift || 0) * h, g.lean, g.pit); K.use(f); set(g.t); f.hot = g.hot > 0.004 ? [1, 0.95, 1, Math.min(0.85, g.hot)] : null;
      var h = head.w; g.head = K.toWorld(f, [h[12] + h[4] * 0.11 + h[8] * 0.02, h[13] + h[5] * 0.11 + h[9] * 0.02, h[14] + h[6] * 0.11 + h[10] * 0.02]); h = K.byName.hips.w; g.hip = K.toWorld(f, [h[12], h[13], h[14]]); h = K.byName.footL.w; var h2 = K.byName.footR.w; g.feet = [K.toWorld(f, [h[12], h[13], h[14]]), K.toWorld(f, [h2[12], h2[13], h2[14]])];
    };
    // ---- 技の光 ----
    // 光る目（覚醒の表情）は、技の光が無いときも出すので、専用の入れものを使う
    g.eyes = function () { if (view && view.glw > 0.02 && !g.live) { if (!g.E) { g.E = window.FXV.create(K, id).free(); g.E.eye = eye; g.X.push(g.E); g.E.busy = 0; g.E.tt = 0; g.E.fr = null; } g.E.busy = 0.1; g.E.fr = null; g.E.tt += 0.016; } g.X.forEach(function (X) { X.glow = view && (X === g.live || X === g.E && !g.live) ? view.glw : 0; }); };
    g.build = function (cam) { K.use(f); g.eyes(); g.X.forEach(function (X) { X.vis = X === g.live || X.busy > 0; if (X.vis) X.build(X.tt, K.view(cam, X.fr || f)); }); };
    g.light = function (cam, o) { g.X.forEach(function (X) { if (X.vis) X.draw(K.view(cam, X.fr || f), o); }); };
    // 残像 [時刻, 濃さ, 進む向きのずれ]：技は動きの中のずれで、ダッシュ・紅蒼交錯は進む速さ（g.wind）で決める
    g.trail = function () { if (!g.live) return []; if (g.wind > 5) return [3, 2, 1].map(function (i) { return [Math.max(0, g.t - 0.026 * i * Math.min(g.rate, 2)), [0, 0.55, 0.36, 0.20][i], -Math.min(g.wind, 14) * 0.026 * i]; }); return g.fk >= 1 ? g.live.trail(g.t) : []; };
    g.ghost = function (L, cam, w, h) { K.use(f); var v = K.view(cam, f), b = v.vp, i = 0; g.live.ghost(L, v, w, h, function (t) { var q = L[i++]; v.vp = q[2] ? KV.M.mul(b, new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, q[2], 1])) : b; set(t); }); g.gx = g.live; set(g.t); };
    g.over = function () { if (g.gx) g.gx.overlay(); };

    // ---- 顔 ----。表情の名前は、動きの中の指定（face）か、g.face で選んだ物。'smile:a' = ほほえみの目で「あ」の口。g.lip = いましゃべっている母音（a i u e o n。空 = だまっている）
    var c = document.createElement('canvas'), ctx, cur, from = null, to = 'normal', k = 1, blink = 0, wait = 1.6 + Math.random() * 2.4, sig = '', view, tex, pr, SZ = 0, ph = 0, due = 0; function size() { SZ = g.res; c.width = c.height = SZ; ctx = c.getContext('2d', { alpha: false }); sig = ''; } size(); pr = f.prims.find(function (p) { return p.node.name === 'face_normal'; });
    function get(n) { var q = n.split(':'), e = F.get(q[0], id); return q[1] ? F.say(e, q[1], 1, id) : e; } cur = get('normal');
    function paint() { F.draw(ctx, SZ, view || cur, id); tex = pr.over = K.texture(c, { tex: tex, clamp: 1 }); } paint();
    g.want = function () { var n = base(); return g.lip && n.indexOf(':') < 0 ? n + ':' + g.lip : n; };
    function base() { if (g.face !== 'auto') return g.face; var L = g.m.face, n = L[0][1], b = BASE[g.m.id]; for (var i = 0; i < L.length; i++) if (L[i][0] <= g.t + 1e-4) n = L[i][1]; if (b && g.mood) n = g.mood; return n === 'closed' && b ? to === 'closed' ? 'normal' : to.split(':')[0] : n; }
    g.look = function (dt, now) {
      var w = g.want(), lip = w.indexOf(':') > 0 || to.indexOf(':') > 0; if (w !== to) { from = cur; to = w; k = 0; } if (now) k = 0.999; if (g.res !== SZ) size();
      if (k < 1) { k = Math.min(1, k + dt / (lip ? 0.10 : to === 'closed' || to === 'calm' ? 0.12 : 0.15)); cur = k >= 1 ? get(to) : F.mix(from || cur, get(to), ease(k)); }
      // まばたき（目を開けている表情のときだけ。白目・うずまき・＞＜ では、しない）
      var b = 0; if (cur.open > 0.3 && cur.wh < 0.3 && cur.guru < 0.3 && cur.tight < 0.3) { wait -= dt; if (wait <= 0) { blink += dt; b = blink < 0.07 ? blink / 0.07 : blink < 0.11 ? 1 : Math.max(0, 1 - (blink - 0.11) / 0.13); if (blink > 0.24) { blink = 0; b = 0; wait = Math.random() < 0.16 ? 0.12 : 2.2 + Math.random() * 3.6; } } } else { blink = 0; if (wait < 0.6) wait = 0.6; }
      view = cur; if (b > 0) { view = Object.assign({}, cur); view.open = cur.open * (1 - b); if (typeof cur.openR === 'number') view.openR = cur.openR * (1 - b); view.by = cur.by - 1.2 * b; }
      // 目の中の動き（うるうる・うずまき・ハートと星）。1 秒に 15 回まで描きなおす
      ph += dt; if (view.uru > 0.05 || view.guru > 0.05 || view.hrt > 0.05 || view.hosi > 0.05) { due += dt; if (view === cur) view = Object.assign({}, cur); view.uw = ph * 5.5; if (k >= 1 && !b && due < 0.066) return false; due = 0; }
      var s = ''; for (var n in view) s += typeof view[n] === 'number' ? view[n].toFixed(2) + ',' : ''; if (s !== sig) { sig = s; paint(); return true; } return false;
    };
    g.play('idle', { fade: 0 }); return g;
  };
})();

// 第6章 第3話「城山」：バイクに乗る体。二人の 3D モデルの骨を、バイクの席・つま先の棒・持ち手に合わせる。髪・リボン・服のすそは、風と はずみで ゆれる
//   chara.js の姿を作る所（set）から、g.ride() を呼ぶ（make_shiro.py が、つなぐ）
//   R = UP.newRider(K, g, bk)  R.w 乗る姿の強さ 0〜1・R.up 腰をうかせる 0〜1・R.fb 体を前へ＋／うしろへ−・R.tuck ふせる 0〜1・R.hang 曲がる側へ体を出す（右＋）・R.ly, lx 見る向き（左＋・下＋）
//   R.set(dt, 速さのベクトル, 加速度) のあとで g.pose()。座標は、バイクの足もとから x 左・y 上・z 前（si_bike.js と同じ）
(function (G) {
  'use strict';
  var UP = G.UP, S = UP.SO, cl = UP.cl, sm = UP.sm, lerp = UP.lerp;
  // ---------- 向き（4 つの数）の道具 ----------
  function qm(a, b) { return [a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1], a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0], a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3], a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2]]; }
  function qc(a) { return [-a[0], -a[1], -a[2], a[3]]; }
  function dot(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }
  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  function add(a, b, k) { return [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k]; }
  function len(a) { return Math.sqrt(dot(a, a)); }
  function unit(a) { var l = len(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }
  function qv(q, v) { var t = cross(q, v), u = cross(q, t); return [v[0] + 2 * (q[3] * t[0] + u[0]), v[1] + 2 * (q[3] * t[1] + u[1]), v[2] + 2 * (q[3] * t[2] + u[2])]; }
  function qa(a, b) { var c = cross(a, b), w = 1 + dot(a, b); if (w < 1e-5) return [1, 0, 0, 0]; var l = Math.sqrt(dot(c, c) + w * w); return [c[0] / l, c[1] / l, c[2] / l, w / l]; }
  function rx(r) { return [Math.sin(r / 2), 0, 0, Math.cos(r / 2)]; } function ry(r) { return [0, Math.sin(r / 2), 0, Math.cos(r / 2)]; } function rz(r) { return [0, 0, Math.sin(r / 2), Math.cos(r / 2)]; }
  function mix(a, b, t) { var u = a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3] < 0 ? -t : t, v = 1 - t, r = [a[0] * v + b[0] * u, a[1] * v + b[1] * u, a[2] * v + b[2] * u, a[3] * v + b[3] * u], l = 1 / (Math.hypot(r[0], r[1], r[2], r[3]) || 1); return [r[0] * l, r[1] * l, r[2] * l, r[3] * l]; }
  function put(n, q, k) { var r = n.r, m = k >= 1 ? q : mix(r, q, k); r[0] = m[0]; r[1] = m[1]; r[2] = m[2]; r[3] = m[3]; }
  var I4 = [0, 0, 0, 1];
  // 持ち手をにぎる指：節ごとの向き（手の甲の線から、手のひらの側へ曲げる角度）
  var BAR = { in: [0.62, 1.75, 2.75], mi: [0.70, 1.85, 2.85], ri: [0.74, 1.90, 2.90], li: [0.70, 1.80, 2.80], th: [[0.42, 0.46, 0.78], [0.50, 0.86, 0.12], [0.82, 0.55, -0.16]] };
  // のびる長さのわからない、先の 1 本（髪・ネクタイ）の、先までのずれ
  var TIP = { ahoge: [0.0, 0.075, -0.035], hairBR: [-0.01, -0.13, -0.05], hairBL: [0.01, -0.13, -0.05], hairSR: [-0.015, -0.15, 0.0], hairSL: [0.015, -0.15, 0.0], hairF: [0, -0.09, 0.02], hairFR: [-0.02, -0.09, 0.01], hairFL: [0.02, -0.09, 0.01], tie: [0, -0.10, 0.02] };
  // [骨の列, 形をたもつ強さ, 風のうけやすさ, 重さ]
  var CH = {
    kurenai: [[['rib1L', 'rib2L', 'rib3L', 'rib4L'], 0.05, 1.0, 1], [['rib1R', 'rib2R', 'rib3R', 'rib4R'], 0.05, 1.0, 1], [['ahoge'], 0.30, 0.9, 0.5], [['hairBR'], 0.42, 0.9, 1], [['hairBL'], 0.42, 0.9, 1], [['hairSR'], 0.50, 0.9, 1], [['hairSL'], 0.50, 0.9, 1], [['hairF'], 0.80, 0.5, 1], [['hairFR'], 0.74, 0.5, 1], [['hairFL'], 0.74, 0.5, 1], [['tie'], 0.55, 0.6, 1]],
    aoi: [[['pony1', 'pony2', 'pony3', 'pony4', 'pony5', 'pony6', 'pony7'], 0.035, 1.0, 1], [['ponyL1', 'ponyL2', 'ponyL3', 'ponyL4', 'ponyL5'], 0.035, 1.05, 1], [['ponyR1', 'ponyR2', 'ponyR3', 'ponyR4', 'ponyR5'], 0.035, 0.95, 1], [['sideR1', 'sideR2', 'sideR3', 'sideR4'], 0.16, 0.75, 1], [['sideL1', 'sideL2', 'sideL3', 'sideL4'], 0.16, 0.75, 1], [['rib1L', 'rib2L', 'rib3L', 'rib4L'], 0.05, 1.0, 1], [['rib1R', 'rib2R', 'rib3R', 'rib4R'], 0.05, 1.0, 1], [['sash1', 'sash2', 'sash3', 'sash4'], 0.06, 0.9, 1], [['hairF'], 0.80, 0.5, 1], [['hairFR'], 0.74, 0.5, 1], [['hairFL'], 0.74, 0.5, 1]] };

  UP.newRider = function (K, g, bk) {
    var B = S.BIKE, id = g.id, f = g.f, R = { w: 1, up: 0, fb: 0, tuck: 0, hang: 0, ly: 0, lx: 0, sh: 0, v: [0, 0, 0], a: [0, 0, 0], dt: 0, fresh: true, t: Math.random() * 9, foot: 0, L: [] }, by = {}, c = { up: 0, fb: 0, tuck: 0, hang: 0, ly: 0, lx: 0, sq: 0, sv: 0 };
    f.nodes.forEach(function (n) { by[n.name] = n; }); if (by.scythe) f.hide.scythe = true;
    CH[id].forEach(function (q) { var N = q[0].map(function (n) { return by[n]; }), T = N.map(function (n, i) { return N[i + 1] ? N[i + 1].t0 : TIP[n.name] || (N.length > 1 ? n.t0 : [0, -0.1, 0]); }); R.L.push({ N: N, T: T, l: T.map(len), st: q[1], wd: q[2], gr: q[3], P: null, V: null, par: N[0].par, k: q[0][0] }); });

    // バイクに合わせて体を置き、手の場所を決める。v = 速さ（世界の向き、m/秒）、a = 加速度
    R.set = function (dt, v, a) {
      var q = bk.q, e = function (k, r) { c[k] += (R[k] - c[k]) * (1 - Math.exp(-dt * r)); }; R.dt = dt; R.t += dt; if (v) R.v = v; if (a) R.a = a; if (R.fresh) { for (var k in c) if (R[k] !== undefined) c[k] = R[k]; } e('up', 11); e('fb', 12); e('tuck', 9); e('hang', 8); e('ly', 9); e('lx', 9);
      // ひざの ばね：つき上げられると しずみ、もどる
      var ac = cl((R.a[1] || 0) * 0.0032, -0.05, 0.05), n = Math.max(1, Math.ceil(dt * 120)), i, h = dt / n; for (i = 0; i < n; i++) { c.sv += ((-ac - c.sq) * 190 - c.sv * 17) * h; c.sq = cl(c.sq + c.sv * h, -0.10, 0.05); }
      g.x = q.x; g.y = q.y; g.z = q.z; g.yaw = q.yaw; g.lean = q.lean; g.pit = -q.pit; g.sy = 0; g.spin = 0;
      if (R.w > 0.01) { var m = bk.m.fk, X = [m[0], m[1], m[2]], Yf = [m[4], m[5], m[6]], Zf = [m[8], m[9], m[10]]; g.arms = {}; [['L', 1], ['R', -1]].forEach(function (e) { var d = e[1], p = bk.fork([B.grip[0] * d, B.grip[1], B.grip[2]]), F = unit([0, 1, 2].map(function (i) { return Zf[i] * 0.90 + Yf[i] * 0.42 - X[i] * d * 0.10; })), P = unit([0, 1, 2].map(function (i) { return -Yf[i] * 0.90 + Zf[i] * 0.42; })); P = unit(add(P, F, -dot(P, F))); g.arms[e[0]] = { p: add(p, P, -0.0165), k: R.w * (R.off && R.off[e[0]] !== undefined ? R.off[e[0]] : 1), F: F, P: P, a: 0.050, g: BAR, pole: [d * 0.95, 0.10 - 0.35 * c.tuck + 0.2 * c.up, -0.42] }; }); if (R.free) for (k in R.free) g.arms[k] = R.free[k]; } else g.arms = R.free || null;
    };

    // 2 本の骨の足：S0 付け根、T 足首の場所、pole ひざの向き。付け根からの、上の骨・下の骨の向きを返す
    function leg(e, S0, Qh, T, pole, w, foot) {
      var A = by['thigh' + e], Bn = by['shin' + e], F = by['foot' + e], a = len(Bn.t0), b = len(F.t0), D = add(T, S0, -1), l = cl(len(D), 0.15, (a + b) * 0.997), u = unit(D), ca = cl((a * a + l * l - b * b) / (2 * a * l), -1, 1), p = unit(add(pole, u, -dot(pole, u))), E = add(add(S0, u, a * ca), p, a * Math.sqrt(1 - ca * ca)), W = add(S0, u, l), Qa = qa(unit(Bn.t0), unit(add(E, S0, -1))), Qb = qm(qa(unit(qv(Qa, F.t0)), unit(add(W, E, -1))), Qa); put(A, qm(qc(Qh), Qa), w); put(Bn, qm(qc(Qa), Qb), w); put(F, qm(qc(Qb), foot), w); R['sn' + e] = Qb; put(by['toe' + e], rx(-0.10), w); return unit(add(E, S0, -1));
    }
    // ---------- 姿 ----------
    g.ride = function () {
      var w = R.w, q = bk.q; if (w < 0.004) { R.fresh = true; return; } var t = R.t, sp = Math.min(1, len(R.v) / 24), jit = sp * 0.006 * (Math.sin(t * 61) + 0.6 * Math.sin(t * 97.3)) + R.sh * 0.02 * Math.sin(t * 73), up = cl(c.up, 0, 1), tk = c.tuck, fb = c.fb, root = by.root, i, k;
      for (i = 0; i < 3; i++) root.t[i] = lerp(root.t[i], 0, w); put(root, I4, w);
      // 腰：席にすわる → うかせる。前後の体重、曲がるときの はりだし
      var L = 0.46 + 0.40 * up + 0.52 * tk + 0.16 * fb * up + 0.10 * fb, Ph = [-c.hang * 0.085, lerp(0.822, 0.925, up) - 0.030 * tk * (1 - up) - 0.045 * Math.max(0, -fb) * up + c.sq * (0.35 + 0.65 * up) + jit, lerp(-0.255, -0.300, up) + fb * lerp(0.03, 0.115, up)], rl = c.hang * 0.20 - q.lean * 0.26, tw = -c.hang * 0.10 + q.st * 0.25, Qh = qm(qm(ry(tw * 0.4), rz(rl * 0.5)), rx(L * 0.40)), Qs = qm(qm(ry(tw * 0.7), rz(rl * 0.75)), rx(L * 0.70)), Qc = qm(qm(ry(tw), rz(rl)), rx(L)), h = by.hips; for (i = 0; i < 3; i++) h.t[i] = lerp(h.t[i], Ph[i], w); put(h, Qh, w); put(by.spine, qm(qc(Qh), Qs), w); put(by.chest, qm(qc(Qs), Qc), w);
      var Ps = add(Ph, qv(Qh, by.spine.t0), 1), Pc = add(Ps, qv(Qs, by.chest.t0), 1), Pn = add(Pc, qv(Qc, by.neck.t0), 1);
      // 頭：バイクがかたむいても、道の先を見る
      var hy = cl(c.ly, -1.5, 1.5), hx = cl(0.10 + c.lx + q.pit * 0.62 - 0.10 * tk, -0.6, 0.75), Qd = qm(qm(rz(-q.lean * 0.42), ry(hy)), rx(hx)), Qn = mix(Qc, Qd, 0.50); put(by.neck, qm(qc(Qc), Qn), w); put(by.head, qm(qc(Qn), Qd), w); var Pd = add(Pn, qv(Qn, by.head.t0), 1);
      // 足
      var U = {}; [['L', 1], ['R', -1]].forEach(function (e) { var d = e[1], n = by['thigh' + e[0]], S0 = add(Ph, qv(Qh, n.t0), 1), out = Math.max(0, -c.hang * d), T = [d * (B.peg[0] - 0.004), B.peg[1] + 0.083, B.peg[2] - 0.050], ft = qm(ry(d * 0.12), rx(0.06 - 0.10 * up)); if (R.foot && e[0] === (R.foot > 0 ? 'L' : 'R')) { k = Math.abs(R.foot); T = [lerp(T[0], d * 0.27, k), lerp(T[1], 0.075, k), lerp(T[2], 0.02, k)]; ft = qm(ry(d * 0.3), rx(0)); } U[e[0]] = leg(e[0], S0, Qh, T, [d * (0.34 + 0.75 * out - 0.12 * tk), 0.42, 1], w, ft); });
      // 肩のかざりとそでは、うでの向きに少しついていく（うでの向きは、手を合わせたあとに決まるので、前のこまの向きで）
      ['L', 'R'].forEach(function (e) { put(by['clav' + e], qm(rz((e === 'L' ? 1 : -1) * 0.06), ry((e === 'L' ? -1 : 1) * (0.10 + 0.10 * tk))), w); if (R['ar' + e]) { put(by['sho' + e], mix(I4, R['ar' + e], 0.16), w); put(by['slv' + e], mix(I4, R['ar' + e], 0.42), w); } });
      var Qy = qm(ry(0.10), rx(0.42 - 0.2 * up)); if (by.saya) put(by.saya, qm(qc(Qh), Qy), w);
      skirt(Qh, Ph, U, up, sp, t, w); flap(Qc, Qy, sp, t, w); chains({ head: [Qd, Pd], hips: [Qh, Ph], chest: [Qc, Pc], pony2: null }, sp, t, w); R.fresh = false;
    };
    // うでの向きを、つぎのこまのために おぼえる（g.pose のあとで呼ぶ）
    R.after = function () { ['L', 'R'].forEach(function (e) { var r = by['arm' + e].r; R['ar' + e] = r[3] < 0 ? [-r[0], -r[1], -r[2], -r[3]] : r.slice(); }); };

    // ---------- すそ：前は ももの上に、うしろは席の上に のせる。風では、上へ めくれない ----------
    var sl = 0; function skirt(Qh, Ph, U, up, sp, t, w) {
      sl += (cl(-(R.a[1] || 0) * 0.004, -0.05, 0.10) - sl) * 0.2; var i, ul = U.L, ur = U.R; for (i = 0; i < 10; i++) {
        var A = by['sk' + i + 'a'], Bn = by['sk' + i + 'b'], d = i > 5 ? -1 : 1, j = i > 5 ? 10 - i : i, u = d > 0 ? ul : ur, a, b, wv = (0.03 + 0.05 * sp) * Math.sin(t * 13 + i * 1.7) + 0.03 * sp * Math.sin(t * 23.7 + i * 2.9); if (!A) continue;
        if (j === 0) { a = add([(ul[0] + ur[0]) / 2, (ul[1] + ur[1]) / 2, (ul[2] + ur[2]) / 2], [0, 0.20, 0.10], 1); b = add(a, [0, -0.42, 0], 1); }
        else if (j === 1) { a = add(u, [d * 0.10, 0.30, 0], 1); b = add(u, [d * 0.10, 0.02, 0], 1); }
        else if (j === 2) { a = add([u[0] * 0.55, u[1] * 0.45, u[2] * 0.55], [d * 0.62, -0.16, 0], 1); b = add([u[0] * 0.6, u[1] * 0.6, u[2] * 0.6], [d * 0.30, -0.46, 0], 1); }
        else if (j === 3) { a = [d * 0.70, -0.56 - 0.12 * up, -0.34]; b = [d * 0.26, -0.80, -0.42]; }
        else if (j === 4) { a = [d * 0.44, -0.40 - 0.30 * up, -0.80]; b = [d * 0.18, -0.46 - 0.40 * up, -0.84]; }
        else { a = [0, -0.26 - 0.36 * up, -0.95]; b = [0, -0.22 - 0.52 * up, -0.95]; }
        a = unit(a); b = unit(b); a = unit([a[0], a[1] + Math.min(0.10, wv * 0.5 + sl * 0.6), a[2]]); b = unit([b[0] + wv * 0.4, b[1] + Math.min(0.14, wv + sl), b[2]]);
        var ph = Math.atan2(A.t0[0], A.t0[2]), r0 = unit(Bn.t0), Qa = qm(qa(unit(qv(Qh, r0)), a), Qh), Qb = qm(qa(unit(qv(Qa, r0)), b), Qa); put(A, qm(qc(Qh), Qa), w); put(Bn, qm(qc(Qa), Qb), w);
      } }

    // ---------- 紅の足もとの布・上着のすそ・蒼の鞘のかざり：下へ垂れ、走れば うしろへ なびく。足や体のある側へは、lo より深く入れない ----------
    function flap(Qc, Qy, sp, t, w) {
      function go(n, Q, d, i, gr, wd, lo, hi, fl) {
        if (!n) return; var D = qv(Q, d), N = qv(Q, unit(add(n.t0, d, -dot(n.t0, d)))), s = t * 15 - i * 1.05, T = unit(add(add(D, [0, -gr, -wd * sp], 1), N, fl * sp * (0.6 * Math.sin(s) + 0.4 * Math.sin(s * 1.73 + 1)))), m = dot(T, N);
        put(n, qm(qc(Q), qm(qa(D, unit(add(T, N, cl(m, -lo, hi) - m))), Q)), w);
      }
      for (var i = 0; i < 6; i++) { ['L', 'R'].forEach(function (e) { go(by['wrm' + e + i], R['sn' + e], unit(by['foot' + e].t0), i + (e === 'L' ? 0 : 2.4), 0.45, 0.75, 0.13, 0.30, 0.15); }); go(by['pep' + i], Qc, [0, -1, 0], i, 0.15, 0.20, 0.03, 0.22, 0.10); if (i < 3) go(by['chm' + i], Qy, [0, -1, 0], i, 1, 1.2, 9, 9, 0.30); }
    }

    // ---------- 髪・リボン：点をつないだ ひも。世界の向きの上で、体といっしょに動く場所から計る ----------
    function chains(base, sp, t, w) {
      var m = f.m, i, j, n, s, L = R.L, dt = Math.min(R.dt, 0.05), N = R.fresh ? 50 : Math.max(dt > 0 ? 1 : 0, Math.ceil(dt * 100)), h = R.fresh ? 0.016 : dt / (N || 1), O = {}, ax = cl(R.a[0], -40, 40), ay = cl(R.a[1], -40, 40), az = cl(R.a[2], -40, 40);
      function toW(v) { return [m[0] * v[0] + m[4] * v[1] + m[8] * v[2], m[1] * v[0] + m[5] * v[1] + m[9] * v[2], m[2] * v[0] + m[6] * v[1] + m[10] * v[2]]; } function toL(v) { return [m[0] * v[0] + m[1] * v[1] + m[2] * v[2], m[4] * v[0] + m[5] * v[1] + m[6] * v[2], m[8] * v[0] + m[9] * v[1] + m[10] * v[2]]; }
      var hc = toW(add(base.head[1], qv(base.head[0], [0, 0.115, 0.0]), 1)), nb = toW(base.chest[1]), hb = toW(base.hips[1]);
      for (i = 0; i < L.length; i++) {
        var q = L[i], pn = q.par.name, bs = base[pn] || (O[pn]); if (!bs) continue; var Q0 = bs[0], P0 = add(bs[1], qv(Q0, q.N[0].t0), 1), W0 = toW(P0), rest = [], Qr = Q0, p; n = q.N.length;
        for (j = 0; j < n; j++) rest.push(unit(toW(qv(Q0, q.T[j]))));
        if (!q.P || R.fresh) { q.P = []; q.V = []; p = W0; for (j = 0; j < n; j++) { p = add(p, rest[j], q.l[j]); q.P.push(p.slice()); q.V.push([0, 0, 0]); } }
        var cy = q.k.charAt(0) === 'r' || q.k.charAt(0) === 's' && q.k.charAt(1) === 'a'; for (s = 0; s < N; s++) { p = W0; for (j = 0; j < n; j++) { var x = q.P[j], v = q.V[j], fw = q.wd * 1.55, wv = sp * (15 * Math.sin(t * 10.5 - j * 0.95 + i) + 9 * Math.sin(t * 17.3 - j * 1.4 + i * 2.1)), k = Math.exp(-3.4 * h), ox = x[0], oy = x[1], oz = x[2], vx = R.v[0], vz = R.v[2], vl = Math.hypot(vx, vz) || 1; v[0] = (v[0] + (-vx * fw - ax * 0.7 + wv * vz / vl) * h) * k; v[1] = (v[1] + (-9.8 * q.gr - R.v[1] * fw * 0.8 - ay * 0.6 + wv * 0.45) * h) * k; v[2] = (v[2] + (-vz * fw - az * 0.7 - wv * vx / vl) * h) * k; x[0] += v[0] * h; x[1] += v[1] * h; x[2] += v[2] * h;
          var tx = p[0] + rest[j][0] * q.l[j], ty = p[1] + rest[j][1] * q.l[j], tz = p[2] + rest[j][2] * q.l[j], kk = 1 - Math.pow(1 - q.st, h * 90); x[0] += (tx - x[0]) * kk; x[1] += (ty - x[1]) * kk; x[2] += (tz - x[2]) * kk;
          // 頭と背中に めりこまない
          if (q.l.length > 1) { var dx = x[0] - hc[0], dy = x[1] - hc[1], dz = x[2] - hc[2], r = Math.hypot(dx, dy, dz), rr = 0.150; if (!cy && r < rr) { r = rr / (r || 1); x[0] = hc[0] + dx * r; x[1] = hc[1] + dy * r; x[2] = hc[2] + dz * r; } var ux = nb[0] - hb[0], uy = nb[1] - hb[1], uz = nb[2] - hb[2], u = cl(((x[0] - hb[0]) * ux + (x[1] - hb[1]) * uy + (x[2] - hb[2]) * uz) / (ux * ux + uy * uy + uz * uz), -0.2, 1.7); dx = x[0] - hb[0] - ux * u; dy = x[1] - hb[1] - uy * u; dz = x[2] - hb[2] - uz * u; r = Math.hypot(dx, dy, dz); rr = 0.105; if (r < rr) { r = rr / (r || 1); x[0] = hb[0] + ux * u + dx * r; x[1] = hb[1] + uy * u + dy * r; x[2] = hb[2] + uz * u + dz * r; } }
          if (cy) { var lo = toL(x), yy = lo[2] > -0.75 ? 0.80 + 0.20 * cl((-lo[2] - 0.45) / 0.3, 0, 1) * 0.35 : -9; if (Math.abs(lo[0]) < 0.12 && lo[1] < yy) { lo[1] = yy; lo = toW(lo); x[0] = lo[0]; x[1] = lo[1]; x[2] = lo[2]; } }
          var ex = x[0] - p[0], ey = x[1] - p[1], ez = x[2] - p[2], el = q.l[j] / (Math.hypot(ex, ey, ez) || 1e-6); x[0] = p[0] + ex * el; x[1] = p[1] + ey * el; x[2] = p[2] + ez * el; v[0] += ((x[0] - ox) / h - v[0]) * 0.8; v[1] += ((x[1] - oy) / h - v[1]) * 0.8; v[2] += ((x[2] - oz) / h - v[2]) * 0.8; p = x; } }
        p = W0; var Pl = P0; for (j = 0; j < n; j++) { var D = toL(unit(add(q.P[j], p, -1))), Qj = qm(qa(unit(qv(Qr, q.T[j])), D), Qr); put(q.N[j], qm(qc(Qr), Qj), w); if (q.N[j].name === 'pony2') O.pony2 = [Qj, Pl]; Pl = add(Pl, qv(Qj, q.T[j]), 1); Qr = Qj; p = q.P[j]; }
      }
    }
    return R;
  };
})(typeof window !== 'undefined' ? window : globalThis);

// 第6章 第5話「桜島」：光の粒と、場面に置く物（ねらいの輪・はじける光・二人の尾・山の上の 時の輪・海のフェリー・かもめ）
//   X = UP.newFx(Z)  X.tick(dt)  X.put() 形のある物（V.begin のあと）  X.life(Q, t, 目) 光の粒
//   X.burst(場所, 色, 数, 速さ) ・ X.flash(場所, 色, 大きさ, 秒) ・ X.ring(場所, 色, 大きさ, 秒) ・ X.chips(場所, 色, 数, 大きさ) ・ X.stream(場所から, 場所へ, 色, 数)
//   光の色は ほとんど二色だけ：夜は 紅、昼は 蒼。時の輪だけ、金
(function (G) {
  'use strict';
  var UP = G.UP, TS = UP.TS, KV = G.KV, PI = Math.PI, TAU = PI * 2, cl = UP.cl, sm = UP.sm, lerp = UP.lerp, KU = [1.0, 0.30, 0.42], AO = [0.28, 0.72, 1.0], WH = [1, 1, 1], GOLD = [1.0, 0.76, 0.36];
  UP.COL = { k: KU, a: AO, w: WH, g: GOLD, t: [KU, AO] };
  UP.newFx = function (Z) {
    var st = Z.st, W = Z.W, V = Z.V, X = { calm: false, cnt: 1, sea: 1, wa: 1, ring: null, wak: { k: 1, sp: 1, al: 1 }, deco: [], tail: 1 }, PT = [], TR = [[], []], seed = 7, kmn = [], t = 0, i; function rnd() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }
    for (i = 0; i < 9; i++) kmn.push({ s: -60 + 46 * i + 20 * UP.hs(i, 1), d: (i % 2 ? 1 : -1) * (18 + 30 * UP.hs(i, 2)), h: 9 + 12 * UP.hs(i, 3), r: 7 + 10 * UP.hs(i, 4), v: (i % 3 ? 1 : -1) * (0.30 + 0.25 * UP.hs(i, 5)), p: 9 * UP.hs(i, 6) });
    X.clear = function () { PT.length = 0; TR[0].length = TR[1].length = 0; X.deco.length = 0; X.best = null; X.wa = 1; X.sea = 1; X.wak = { k: 1, sp: 1, al: 1 }; X.tail = 1; }; X.cut = function () { TR[0].length = TR[1].length = 0; };
    X.burst = function (p, c, n, v) { n = Math.round(n * X.cnt); for (var i = 0; i < n; i++) { var g = rnd() * TAU, u = rnd() * 2 - 1, w = Math.sqrt(1 - u * u), q = (1.2 + 3.2 * rnd()) * (v || 1); PT.push({ k: 2, p: p.slice(), v: [Math.cos(g) * w * q, u * q + 1.0, Math.sin(g) * w * q], g: 2.4, t: 0, L: 0.45 + 0.55 * rnd(), r: 0.10 + 0.09 * rnd(), c: i % 4 ? c : WH }); } };
    X.flash = function (p, c, r, L) { PT.push({ k: 9, p: p.slice(), v: [0, 0, 0], g: 0, t: 0, L: L || 0.32, r: r || 1.6, c: c }); };
    X.ringAt = function (p, c, r, L, up) { PT.push({ k: up ? 4 : 3, p: p.slice(), v: [0, 0, 0], g: 0, t: 0, L: L || 0.5, r: r || 2, c: c }); };
    X.chips = function (p, c, n, sz) { for (var i = 0; i < n * X.cnt; i++) { var g = rnd() * TAU, q = 1.4 + 3.6 * rnd(); PT.push({ k: 8, p: [p[0], p[1] + rnd() * 1.1, p[2]], v: [Math.cos(g) * q, 2.4 + 4 * rnd(), Math.sin(g) * q], g: 11, t: 0, L: 0.8 + 0.5 * rnd(), r: (sz || 0.08) * (0.7 + rnd()), c: c, s: rnd() }); } };
    X.smoke = function (p, c, n, r) { for (var i = 0; i < n * X.cnt; i++) { var g = rnd() * TAU; PT.push({ k: 6, p: [p[0] + Math.cos(g) * 0.3, p[1] + 0.1, p[2] + Math.sin(g) * 0.3], v: [Math.cos(g) * (0.6 + rnd()), 0.5 + 0.7 * rnd(), Math.sin(g) * (0.6 + rnd())], g: 0, t: 0, L: 0.7 + 0.5 * rnd(), r: r || 0.5, c: c, s: rnd() }); } };
    // 光が 集まってくる（絵はがき・時の輪）
    X.gather = function (p, c, n, r, L) { for (var i = 0; i < n * X.cnt; i++) { var g = rnd() * TAU, u = rnd() * 2 - 1, w = Math.sqrt(1 - u * u), q = r * (0.7 + 0.5 * rnd()), l = (L || 0.8) * (0.7 + 0.5 * rnd()); PT.push({ k: 5, a: [p[0] + Math.cos(g) * w * q, p[1] + u * q, p[2] + Math.sin(g) * w * q], b: p.slice(), p: p.slice(), v: [0, 0, 0], g: 0, t: 0, L: l, r: 0.10 + 0.06 * rnd(), c: i % 3 ? c : WH }); } };
    X.tick = function (dt) {
      t += dt; var i, q, k, P = Z.P, A = Z.A, g, h; for (i = PT.length - 1; i >= 0; i--) { q = PT[i]; q.t += dt; if (q.t > q.L) { PT.splice(i, 1); continue; } if (q.k === 5) { k = q.t / q.L; k = k * k; for (h = 0; h < 3; h++) q.p[h] = lerp(q.a[h], q.b[h], k); continue; } q.v[1] -= q.g * dt; for (h = 0; h < 3; h++) q.p[h] += q.v[h] * dt; if (q.k === 6) { q.v[0] *= 0.96; q.v[2] *= 0.96; } } if (PT.length > 460) PT.splice(0, PT.length - 460);
      // 走る二人の 光の尾：紅の足もとから 紅、蒼から 蒼。前の人が 明るい
      if (st.sc === 'play' && P && A && X.tail) [0, 1].forEach(function (w) { g = Z.GS[UP.IDS[w]]; var L = TR[w], v = Math.hypot(P.vx, P.vz); L.push([g.x, g.y + (P.st === 'ground' ? 0.55 : 0.75), g.z, t, cl((v - 4.5) / 5, 0, 1) * (P.st === 'ground' ? 0.55 : 1) + (P.st === 'slide' || P.st === 'rise' || P.st === 'gdash' || Z.E && Z.E.hom ? 0.6 : 0)]); while (L.length && t - L[0][3] > 0.55) L.shift(); });
      if (X.step) X.step(dt); };
    // ---------- 形のある物 ----------
    X.put = function (tm, e) {
      var i, k, q, p, s0 = Z.sNow || 0, now = Z.now(); // 海：昼の フェリーは 行き来し、夜は 灯をつけて 止まっている
      if (X.sea && e[1] < 130) { q = X.feri(); V.put('feri', [q[0], q[1], q[2], PI / 2 + (Math.cos(tm * 0.020 + 1.3) > 0 ? 0 : PI), 1.5], { t: 1 }); V.put('feri', [-120, 0.0, -470, PI / 2 + 0.16, 1.5], { t: 0, gw: [0.02, 0.01, 0.01] }); }
      if (X.sea && s0 < 560) kmn.forEach(function (b, i) { var a = b.p + tm * b.v, c = TS.at(b.s, b.d); if (Math.hypot(c[0] - e[0], c[2] - e[2]) > 190) return; var y = Math.max(b.h, TS.ph(b.s) + 4) + 1.6 * Math.sin(tm * 0.7 + i), f = Math.sin(tm * 0.9 + i * 2) > 0.1 ? Math.floor(tm * 7 + i) % 4 : 1; V.put('kamome' + f, UP.m4(c[0] + Math.cos(a) * b.r, y, c[2] + Math.sin(a) * b.r, -a + (b.v > 0 ? PI : 0), 1.5, 0, b.v > 0 ? -0.35 : 0.35), { t: 1 }); });
      // 山の上の 時の輪：四つの かけらが、止まったまま うかんでいる
      if (X.wa > 0.01) { p = X.waAt(); for (i = 0; i < 4; i++) V.put('kakera', UP.m4(p[0], p[1], p[2], p[3], 2.6 * X.wa * X.wak.k, 0, i * PI / 2 + PI / 4 + (X.wak.r || 0)), { gw: [0.10 * X.wak.al, 0.07 * X.wak.al, 0.02 * X.wak.al], al: X.wak.al }); }
      for (i = 0; i < X.deco.length; i++) if (X.deco[i].put) X.deco[i].put(tm, e); };
    X.feri = function () { return [lerp(-330, 300, Math.sin(st.w * 0.020 + 1.3) * 0.5 + 0.5), 0.0, -560]; };      // 昼の フェリーの いまの場所
    X.waAt = function () { var q = X.wak.at || TS.at(967, 0, 102.5); return [q[0], q[1] + 0.25 * Math.sin(st.T * 0.6), q[2], X.wak.yaw === undefined ? TS.yaw(960) : X.wak.yaw]; };
    // ---------- 光の粒 ----------
    X.life = function (Q, tm, e) {
      var i, k, q, p, a, b, c, n, E = Z.E, play = st.sc === 'play';
      PT.forEach(function (q) { var f = 1 - q.t / q.L, r; if (q.k === 9) Q.sheet(0, q.p[0], q.p[1], q.p[2], q.r * (1.35 - 0.35 * f), q.r * (1.35 - 0.35 * f), q.c, f * f * 0.9, 0, 0, 0, 1.3); else if (q.k === 3) { r = q.r * (1 - f * f * 0.85); Q.flat(3, q.p[0], q.p[1], q.p[2], r, q.c, f * 0.9, 0.10 + 0.10 * (1 - f), 0.05, 1.5); } else if (q.k === 4) { r = q.r * (1 - f * f * 0.85); Q.sheet(3, q.p[0], q.p[1], q.p[2], r, r, q.c, f * 0.9, 0, 0.08 + 0.10 * (1 - f), 0, 1.5); } else if (q.k === 8) Q.leaf(8, q.p[0], q.p[1], q.p[2], q.r, q.t * 1.8, q.s, q.c, f); else if (q.k === 6) { r = q.r * (1.5 - 0.8 * f); Q.sheet(9, q.p[0], q.p[1], q.p[2], r, r, q.c, f * 0.5, 0, q.s, 0, 0.9); } else if (q.k === 5) Q.sheet(2, q.p[0], q.p[1], q.p[2], q.r, q.r * 1.4, q.c, sm(0, 0.15, q.t) * 0.95, 0.2, 0, 0, 1.7); else Q.sheet(2, q.p[0], q.p[1], q.p[2], q.r, q.r * 1.4, q.c, Math.sin(PI * f), 0.2, 0, 0, 1.8); });
      if (play) [0, 1].forEach(function (w) { var L = TR[w], on = w === Z.P.who; for (i = 1; i < L.length; i++) { a = L[i - 1]; b = L[i]; k = (1 - (t - b[3]) / 0.55) * b[4] * (on ? 1 : 0.55); if (k < 0.03 || Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) > 3) continue; Q.ribbon(a, b, 0.05 + 0.13 * k, UP.COL.t[w], 0.5 * k, 1.3, 0.35); if (on) Q.ribbon(a, b, 0.02 + 0.03 * k, WH, 0.4 * k, 1.3, 0.2); } });
      // ねらいの輪：ダッシュで 当たりに行ける敵
      q = E && E.tgt; if (play && q && !E.hom) { c = UP.COL.t[Z.P.who]; k = 0.5 + 0.5 * Math.sin(tm * 9); Q.sheet(3, q.x, q.y, q.z, 0.95 + 0.10 * k, 0.95 + 0.10 * k, c, 0.95, tm * 1.5, 0.07, 0, 1.6); Q.sheet(3, q.x, q.y, q.z, 0.62, 0.62, WH, 0.55, 0, 0.05, 0, 1.3); for (i = 0; i < 4; i++) { a = tm * 1.2 + i * PI / 2; Q.sheet(2, q.x, q.y, q.z, 0.16, 0.5, WH, 0.0, a); } }
      if (E && E.s !== undefined && st.sc !== 'scene') {
        // 絵はがき：遠くからも 見つかる 小さな光。今の時に 無い半分は、うすく またたく
        W.cards.forEach(function (c) { if (E.got[c.n] || Math.abs(c.s - E.s) > 60) return; var on = c.tone === Z.P.who, y = c.y + 0.10 * Math.sin(tm * 2.1 + c.n), col = UP.COL.t[c.tone], f = 0.75 + 0.25 * Math.sin(tm * 2.6 + c.n); Q.sheet(0, c.x, y, c.z, on ? 0.95 : 0.5, on ? 0.95 : 0.5, col, on ? 0.50 : 0.34 * f, 0, 0, 0, 1.1); if (on) { Q.sheet(3, c.x, y, c.z, 0.72, 0.72, WH, 0.35 * f, 0, 0.05, 0, 1.2); } else Q.sheet(2, c.x, y, c.z, 0.20, 0.30, col, 0.75 * f, 0.2, 0, 0, 1.3); });
        // 見張りの灯：踏める時だけ 光る
        E.foes.forEach(function (f, i) { if (f.k !== 'tobi' || Math.abs(f.o.s - E.s) > 75 || f.al < 0.05) return; var on = f.tone === Z.P.who, col = UP.COL.t[f.tone]; Q.sheet(0, f.x, f.y, f.z, on ? 1.5 : 0.6, on ? 1.5 : 0.6, col, f.al * (on ? 0.42 : 0.30), 0, 0, 0, 1.15); if (!on) Q.sheet(3, f.x, f.y, f.z, 0.55, 0.55, col, 0.5 * f.al, 0, 0.08, 0, 1.1); });
        // 灯ろう：まだ 火の無い物には、昼だけ しるしの輪。ついた火は、どちらの時にも 見える
        W.hidane.forEach(function (h) { if (Math.abs(h.s - E.s) > 60) return; k = 0.5 + 0.5 * Math.sin(tm * 2.2); if (h.on) { Q.sheet(0, h.x, h.y + 1.25, h.z, 1.5 + 0.1 * k, 1.5 + 0.1 * k, GOLD, 0.55, 0, 0, 0, 1.25); for (i = 0; i < 5; i++) { a = (tm * 0.55 + i * 0.2) % 1; Q.sheet(0, h.x + 0.10 * Math.sin(tm * 3 + i * 2), h.y + 1.2 + a * 0.9, h.z + 0.10 * Math.cos(tm * 2.6 + i), 0.10 * (1 - a) + 0.03, 0.14 * (1 - a) + 0.03, [1, 0.6, 0.25], (1 - a) * 0.9, 0, 0, 0, 1.5); } } else if (Z.P.who === 1) { Q.flat(3, h.x, h.y + 0.06, h.z, 1.5 + 0.12 * k, GOLD, 0.7, 0.08, 0.10, 1.4); Q.streak(h.x, h.y, h.z, h.x, h.y + 3.4, h.z, 0.34, GOLD, 0.30, 0, 1.1); } });
        // 時守の 胸の火：ねらう所
        b = E.boss; if (b && b.open > 0) { k = 0.5 + 0.5 * Math.sin(tm * 8); c = UP.COL.t[b.core]; p = [b.x + Math.sin(b.yaw) * 0.75, b.y + b.cy, b.z + Math.cos(b.yaw) * 0.75]; Q.sheet(0, p[0], p[1], p[2], 1.5 + 0.2 * k, 1.5 + 0.2 * k, c, 0.75, 0, 0, 0, 1.4); Q.sheet(2, p[0], p[1], p[2], 0.7, 1.1 + 0.2 * k, WH, 0.8, 0.2, 0, 0, 1.6); } }
      // 山の上の 時の輪：遠くからも 見える 金の光。月が のぼるまで 止まっている
      if (X.wa > 0.01 && Z.now() !== undefined) { p = X.waAt(); a = Math.hypot(p[0] - e[0], p[1] - e[1], p[2] - e[2]); k = X.wa * X.wak.al; n = 1 + a * 0.006; p[1] += sm(60, 160, a) * 2.6 * (n - 1); Q.sheet(0, p[0], p[1], p[2], 4.2 * n, 4.2 * n, GOLD, 0.42 * k, 0, 0, 0, 1.15); if (a > 46) { Q.sheet(3, p[0], p[1], p[2], 3.2 * n, 3.2 * n, GOLD, 0.60 * k * sm(46, 90, a), 0, 0.10, 0, 1.3); Q.streak(p[0], p[1] - 4 * n, p[2], p[0], p[1] + 46, p[2], 0.9 * n, GOLD, 0.26 * k, 0, 1.1); } else for (i = 0; i < 18; i++) { b = tm * 0.25 * X.wak.sp + i * TAU / 18; Q.sheet(2, p[0] + Math.cos(b) * 2.9 * Math.cos(p[3]), p[1] + Math.sin(b) * 2.9, p[2] - Math.cos(b) * 2.9 * Math.sin(p[3]), 0.10, 0.16, i % 3 ? GOLD : WH, (0.45 + 0.45 * Math.sin(tm * 3 + i * 1.7)) * k, 0.2, 0, 0, 1.5); } }
      // 一筆駆け：いちばん よかった時の、自分の影
      q = X.best; if (q && play) { for (i = 1; i < q.length; i++) { a = q[i - 1]; b = q[i]; k = i / q.length; c = UP.COL.t[b[3] || 0]; if (Math.hypot(b[0] - a[0], b[2] - a[2]) < 4) Q.ribbon([a[0], a[1] + 0.9, a[2]], [b[0], b[1] + 0.9, b[2]], 0.05 + 0.08 * k, c, 0.4 * k, 1.2, 0.3); } b = q[q.length - 1]; if (b) { Q.sheet(0, b[0], b[1] + 0.9, b[2], 0.9, 0.9, UP.COL.t[b[3] || 0], 0.6, 0, 0, 0, 1.2); Q.sheet(2, b[0], b[1] + 0.9, b[2], 0.3, 0.5, WH, 0.7, 0.2, 0, 0, 1.4); } }
      for (i = 0; i < X.deco.length; i++) if (X.deco[i].life) X.deco[i].life(Q, tm, e); };
    X.PT = PT; return X;
  };
})(typeof window !== 'undefined' ? window : globalThis);

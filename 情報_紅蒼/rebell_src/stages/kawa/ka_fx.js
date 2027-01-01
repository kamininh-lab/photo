// 第6章 第4話「甲突川」：光。石と 光の尾・水に ふれる所の しぼむ輪・波紋（中に 別の時の空）・しぶき・灯・流れのすじ・かけら
//   X = UP.newFx(Z)  X.tick(dt)  X.put(put) 形のある物  X.life(Q, t, 目) 光の粒  X.ring(s, d, 種類, 強さ, 濃さ)  X.splash(場所, 強さ, 色)  X.burst(場所, 色, 数)
//   光の色は ほとんど二色だけ：紅のふれた所は 紅、蒼のふれた所は 蒼。灯と 水門の しるしだけ、別の色
(function (G) {
  'use strict';
  var UP = G.UP, KW = UP.KW, PI = Math.PI, TAU = PI * 2, cl = UP.cl, sm = UP.sm, lerp = UP.lerp, KU = [1.0, 0.30, 0.46], AO = [0.28, 0.70, 1.0], WH = [1, 1, 1], GOLD = [1.0, 0.74, 0.34], JADE = [0.42, 1.0, 0.80], GR = 9.8;
  UP.COL = { k: KU, a: AO, w: WH, g: GOLD, j: JADE };
  UP.newFx = function (Z) {
    var st = Z.st, V = Z.V, X = { calm: false, cnt: 1, stone: true, kage: null, kakera: [], lights: [], wake: 1 }, TR = [], RP = [], PT = [], BR = [], t = 0, fl = [], seed = 1, hot = 0, last = null; function rnd() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }
    X.clear = function () { TR.length = RP.length = PT.length = BR.length = 0; X.kage = null; X.kakera = []; X.lights = []; hot = 0; X.stone = true; }; X.cut = function () { TR.length = 0; };
    X.ring = function (s, d, k, a, o, sp, L) { var p = KW.pos(s, d, 0); X.ringAt(p, k, a, o, sp, L); };
    X.ringAt = function (p, k, a, o, sp, L, v) { RP.push({ v: v || null,  x: p[0], z: p[2], k: k, a0: a, o0: o, t: 0, L: L || 2.6, sp: sp || 1, r: 0.3, a: a, o: o }); if (RP.length > 12) RP.shift(); };
    X.splash = function (p, v, c, n) { n = Math.round((n || 14) * X.cnt); for (var i = 0; i < n; i++) { var g = rnd() * TAU, q = (0.5 + 1.6 * rnd()) * v; PT.push({ k: 0, p: [p[0] + Math.cos(g) * 0.15, 0.05, p[2] + Math.sin(g) * 0.15], v: [Math.cos(g) * q, (1.6 + 2.6 * rnd()) * v, Math.sin(g) * q], g: GR, t: 0, L: 0.35 + 0.35 * rnd(), r: 0.030 + 0.045 * rnd(), c: i % 3 ? c || WH : WH }); } };
    X.burst = function (p, c, n, v) { n = Math.round(n * X.cnt); for (var i = 0; i < n; i++) { var g = rnd() * TAU, u = rnd() * 2 - 1, w = Math.sqrt(1 - u * u), q = (1 + 2.5 * rnd()) * (v || 1); PT.push({ k: 2, p: p.slice(), v: [Math.cos(g) * w * q, u * q + 0.8, Math.sin(g) * w * q], g: 1.6, t: 0, L: 0.5 + 0.6 * rnd(), r: 0.09 + 0.08 * rnd(), c: i % 4 ? c : WH }); } };
    X.flash = function (p, c, r, L) { PT.push({ k: 9, p: p.slice(), v: [0, 0, 0], g: 0, t: 0, L: L || 0.35, r: r || 1.6, c: c }); };
    X.chips = function (p, c, n, sz) { for (var i = 0; i < n; i++) { var g = rnd() * TAU, q = 1 + 3 * rnd(); PT.push({ k: 8, p: [p[0], p[1] + rnd() * 1.5, p[2]], v: [Math.cos(g) * q, 2 + 3.5 * rnd(), Math.sin(g) * q], g: GR, t: 0, L: 0.9 + 0.5 * rnd(), r: (sz || 0.07) * (0.7 + rnd()), c: c, s: rnd() }); } };
    X.heat = function (w) { hot = w ? 2 : 1; last = w; };
    X.tick = function (dt) {
      t += dt; var R = Z.R, P = R && R.P, i, q, p; for (i = RP.length - 1; i >= 0; i--) { q = RP[i]; q.t += dt; if (q.t > q.L) { RP.splice(i, 1); continue; } q.r = (0.35 + 5.4 * Math.sqrt(q.t) * q.sp + 1.1 * q.t); if (q.v) { var m = Math.exp(-dt * 1.5); q.x += q.v[0] * dt; q.z += q.v[2] * dt; q.v[0] *= m; q.v[2] *= m; } q.a = q.a0 * Math.pow(1 - q.t / q.L, 1.15); q.o = q.o0 * sm(0, 0.10, q.t) * (1 - sm(q.L * 0.45, q.L, q.t)); } V.rp = RP;
      for (i = PT.length - 1; i >= 0; i--) { q = PT[i]; q.t += dt; if (q.t > q.L) { PT.splice(i, 1); continue; } q.v[1] -= q.g * dt; q.p[0] += q.v[0] * dt; q.p[1] += q.v[1] * dt; q.p[2] += q.v[2] * dt; if (q.g > 5 && q.p[1] < 0.02) { PT.splice(i, 1); } } if (PT.length > 420) PT.splice(0, PT.length - 420);
      if (P && P.st === 'fly' && st.sc !== 'title') { p = KW.pos(P.s, P.d, P.y); TR.push([p[0], p[1], p[2], t, P.last < 0 ? 2 : P.last, P.ch]); } else if (X.fly) { p = X.fly; TR.push([p[0], p[1], p[2], t, X.flyc === undefined ? 3 : X.flyc, 0]); } while (TR.length && t - TR[0][3] > 1.05 || TR.length > 90) TR.shift();
      V.bl = []; if (Z.P && Z.P.on) [0, 1].forEach(function (i) { if (Z.P.hide[i]) return; var g = Z.P.g(i); V.bl.push([g.x, g.y, g.z, 0.42]); });
      V.pl = X.lights.slice(0, 3); if (P && P.st === 'fly') { p = KW.pos(P.s, P.d, P.y + 0.5); V.pl.push({ p: [p[0], p[1], p[2], 1.1 + 0.5 * P.ch], c: P.last === 0 ? KU : P.last === 1 ? AO : WH }); } };
    // ---------- 形のある物 ----------
    X.put = function (put) {
      var R = Z.R, e = Z.C.eye || [0, 0, 0], c = KW.inv(e[0], e[2], X.s), s0 = X.s = c[0], i, P = R && R.P, tt = R ? R.t : st.w; function far(s, r) { return Math.abs(s - s0) > (r || 420); }
      KW.BR.forEach(function (b) { if (far(b.s, 700)) return; put('hashi', KW.put(b.s, 0, 0), { r: 34, cy: 3 }); (b.shut || []).forEach(function (i) { put('fusagi', KW.put(b.s, KW.ARCH[i], 0), {}); }); if (b.shut && !far(b.s, 260)) KW.ARCH.forEach(function (d, i) { if (b.shut.indexOf(i) < 0) put('tsuri', KW.put(b.s - 2.8, d, 3.9), {}); }); });
      KW.OB.forEach(function (o) { if (far(o.s, 300)) return; var n, w; if (o.k === 0) { n = Math.ceil(o.w / 4 - 0.01); for (i = 0; i < n; i++) put('fune', KW.put(o.s, o.d + (i + 0.5) * o.w * 2 / n - o.w, 0.03 * Math.sin(st.w * 1.3 + i * 2 + o.s), 0, [o.w / n / 4, 1, 1], 0, 0.012 * Math.sin(st.w * 1.1 + i + o.s)), {}); } else if (o.k === 1) { put('ita', KW.put(o.s, o.d, 0, 0, [o.w, 1, 1]), { r: o.w }); [-1, 1].forEach(function (e) { put('hashira', KW.put(o.s, o.d + e * o.w, 0)); }); } else if (o.k === 2) { w = KW.wave(o, tt); if (w.h > 0.02) put('nami', KW.put(w.s, 0, 0, 0, [1, w.h, 0.75 + 0.3 * w.h]), { r: 23, gw: [0.16, 0.26, 0.42] }); } else put('iwa', KW.put(o.s, o.d, 0, o.s, o.w / 1.3)); });
      KW.GATE.forEach(function (g, j) { if (far(g.s, 420)) return; put('mon', KW.put(g.s, 0, 0), { r: 26, cy: 4 }); KW.GD.forEach(function (d, i) { var y = R ? R.door(j, i) : -0.2 + 3.7 * KW.open(g, i, tt); put('tobira', KW.put(g.s, d, y), { r: 8, gw: y > 1.6 ? [0.02, 0.16, 0.13] : [0.20, 0.03, 0.05] }); }); });
      KW.KUI.forEach(function (k, i) { if (far(k.s, 260)) return; if (R && R.kui[i]) { [[0, 0], [0.5, 1.2], [-0.6, 2.4]].forEach(function (q) { put('kake', KW.put(k.s + q[0], k.d + q[0] * 0.6, -0.05, q[1], 1, 0, q[0])); }); } else put('kui', KW.put(k.s, k.d, 0), { gw: [0.20, 0.03, 0.08].map(function (v) { return v * (0.7 + 0.5 * Math.sin(st.w * 5)); }) }); });
      KW.PIER.forEach(function (s) { if (!far(s, 200)) put('sanbashi', KW.put(s, KW.PD, 0), { r: 12 }); }); if (X.kage) put('sanbashi', KW.put(X.kage.s, -KW.PD, 0, PI), { r: 12 });
      if (R) KW.LA.forEach(function (q, i) { if (far(q[0], 170)) return; put(R.lamps[i] ? 'hi1' : 'hi0', KW.put(q[0], q[1], q[2] + 0.06 * Math.sin(st.w * 1.7 + i) + (R.lamps[i] ? 0.5 : 0), st.w * 0.3 + i, 1.5)); });
      if (P && X.stone && (P.st === 'fly' || P.st === 'sink' && P.t < 0.9 || P.st === 'done' && (R.goalOn || R.far || P.t < 1.1))) put('ishi', KW.put(P.s, P.d, P.st === 'sink' ? P.y - P.t * 0.7 : P.y, P.roll, 0.23, 0.10), { gw: hue(P.last, 0.30) });
      if (P && X.stone && P.st === 'aim' && Z.P) { var h = Z.P.hand(); put('ishi', KW.mat(h[0], h[1], h[2], 0.4, 0.075, 0.5)); } if (X.fly) put(X.flyk || 'ishi', KW.mat(X.fly[0], X.fly[1], X.fly[2], st.w * 9, X.flyr || 0.23), { gw: X.flyk ? [0.1, 0.5, 0.4] : [0.1, 0.1, 0.16] });
      if (X.kage && X.kage.al > 0.02) { var p = KW.pos(X.kage.s, -KW.PD - 0.9, 0.54); put(X.kage.n || 'kage0', KW.mat(p[0], p[1], p[2], KW.yaw(X.kage.s) + (X.kage.y === undefined ? PI / 2 : X.kage.y), X.kage.k || 1), { al: X.kage.al }); }
      X.kakera.forEach(function (q) { if (q.r > 0.005) put('kakera', KW.mat(q.p[0], q.p[1], q.p[2], q.y || 0, q.r, 0, q.l || 0), { gw: [0.06, 0.30, 0.22] }); });
    };
    function hue(w, k) { var c = w === 0 ? KU : w === 1 ? AO : WH; return [c[0] * k, c[1] * k, c[2] * k]; }
    // ---------- 光の粒 ----------
    X.life = function (Q, tm, e) {
      var R = Z.R, P = R && R.P, i, j, q, p, a, b, k, n, c, u, s = X.s || 0;
      PT.forEach(function (q) { var f = 1 - q.t / q.L; if (q.k === 9) Q.sheet(0, q.p[0], q.p[1], q.p[2], q.r * (1.3 - 0.3 * f), q.r * (1.3 - 0.3 * f), q.c, f * f * 0.9, 0, 0, 0, 1.3); else if (q.k === 8) Q.leaf(8, q.p[0], q.p[1], q.p[2], q.r, q.t * 1.6, q.s, q.c, f); else if (q.k === 0) Q.sheet(0, q.p[0], q.p[1], q.p[2], q.r, q.r, q.c, f, 0, 0, 0.5, 1.5); else Q.sheet(2, q.p[0], q.p[1], q.p[2], q.r, q.r * 1.4, q.c, Math.sin(PI * f), 0.2, 0, 0, 1.8); });
      // 尾：紅と 蒼の すじが よりあう。つながるほど 太く明るい
      for (i = 1; i < TR.length; i++) { a = TR[i - 1]; b = TR[i]; k = 1 - (t - b[3]) / 1.0; if (k <= 0) continue; c = b[4] === 0 ? KU : b[4] === 1 ? AO : b[4] === 3 ? JADE : [0.75, 0.80, 0.95]; n = 0.6 + 0.16 * b[5]; Q.ribbon(a, b, 0.055 + 0.10 * k * n, c, 0.62 * k * k * (0.7 + 0.3 * n), 1.35, 0.35); Q.ribbon(a, b, 0.018 + 0.02 * k, WH, 0.5 * k * k, 1.4, 0.2);
        if (b[5] > 0) for (j = 0; j < 2; j++) { u = b[3] * 15 + j * PI; var u0 = a[3] * 15 + j * PI, r = 0.20 * (0.5 + 0.5 * k); Q.ribbon([a[0] + Math.cos(u0) * r, a[1] + Math.sin(u0) * r, a[2]], [b[0] + Math.cos(u) * r, b[1] + Math.sin(u) * r, b[2]], 0.030, j ? AO : KU, 0.55 * k * k * cl(b[5] / 2, 0, 1), 1.5, 0.2); } }
      if (X.fly) Q.sheet(0, X.fly[0], X.fly[1], X.fly[2], 0.7, 0.7, X.flyc === undefined ? JADE : WH, 0.7, 0, 0, 0, 1.3);
      if (P && P.st === 'fly' && X.stone) {
        p = KW.pos(P.s, P.d, P.y); c = P.last === 0 ? KU : P.last === 1 ? AO : WH; Q.sheet(0, p[0], p[1], p[2], 0.62 + 0.14 * P.ch, 0.62 + 0.14 * P.ch, c, 0.55, 0, 0, 0, 1.2);
        // 水に ふれる所：しぼむ輪。白い輪に 重なった時が、ちょうど
        q = R.next(); b = KW.pos(q.s, q.d, 0.06); k = cl(1 - q.t / 1.25, 0, 1); a = 0.25 + 0.75 * k; var w = R.win(), ok = q.t < UP.ISHI.OK * w, pt = q.t < UP.ISHI.PITA * w, r0 = 1.05, r1 = r0 + q.t * 3.6; c = pt ? WH : ok ? GOLD : JADE;
        Q.flat(3, b[0], b[1], b[2], r0, WH, 0.85 * a, 0.10, ok ? 0.5 : 0.05, 1.5); Q.flat(3, b[0], b[1] + 0.02, b[2], r1, c, a, 0.13 / r1, 0, 1.7); Q.streak(b[0], 0.05, b[2], b[0], 1.0 + 1.6 * k, b[2], 0.10, c, 0.42 * a, 0, 1.2); if (ok) Q.sheet(0, b[0], 0.1, b[2], 1.5, 0.7, c, 0.8, 0, 0, 0, 1.3);
        // 石の影
        b = KW.pos(P.s, P.d, 0.04); Q.flat(0, b[0], b[1], b[2], 0.45, [0.5, 0.6, 0.8], 0.35, 0, 0, 0.8);
      }
      // 投げる前：川かみへの ねらい
      if (P && P.st === 'aim' && st.sc === 'play' && Z.W && Z.W.wait <= 0) { a = Math.tan(P.aim * 0.3 - 0.20); k = 0.35 + 0.65 * (P.hold ? R.pow() : 0.3); for (i = 0; i < 14; i++) { u = (i + (tm * 1.6) % 1) / 14; q = 4 + 34 * u * (0.5 + 0.5 * k); p = KW.pos(P.s + q, P.d + a * q - 0.4, 0.10); Q.flat(3, p[0], p[1], p[2], 0.34, i % 2 ? KU : AO, Math.sin(PI * u) * 0.95 * k, 0.24, 0.3, 1.5); } }
      // 灯
      if (R) KW.LA.forEach(function (q, i) { var o = Math.abs(q[0] - s); if (o > 210) return; p = KW.pos(q[0], q[1], q[2] + 0.06 * Math.sin(st.w * 1.7 + i) + (R.lamps[i] ? 0.5 : 0)); if (R.lamps[i]) { Q.sheet(0, p[0], p[1], p[2], 1.5, 1.5, GOLD, 0.50, 0, 0, 0, 1.2); } else { k = 0.5 + 0.5 * Math.sin(tm * 2.4 + i); n = 1 + o * 0.006; Q.sheet(0, p[0], p[1], p[2], 1.7 * n, 1.7 * n, [0.74, 0.82, 1.0], 0.46 + 0.2 * k, 0, 0, 0, 1.25); Q.sheet(3, p[0], p[1], p[2], (1.05 + 0.07 * k) * n, (1.05 + 0.07 * k) * n, WH, 0.72, 0, 0.06, 0, 1.3); Q.streak(p[0], 0.1, p[2], p[0], p[1], p[2], 0.05, [0.74, 0.82, 1.0], 0.5, 0, 1.1); } });
      // 水門のしるし：ひらいた口は 翡翠、とじた口は 赤
      KW.GATE.forEach(function (g, j) { var o = g.s - s; if (o < -5 || o > 260) return; KW.GD.forEach(function (d, i) { var y = R ? R.door(j, i) : 0, op = y > 1.9; for (n = -1; n < 2; n += 2) { p = KW.pos(g.s - 1.75, d + n * 5.5, 6.6); Q.sheet(0, p[0], p[1], p[2], 0.9, 0.9, op ? JADE : [1, 0.20, 0.22], 0.9, 0, 0, 0, 1.5); } p = KW.pos(g.s - 2, d, 0.08); Q.flat(0, p[0], p[1], p[2], 4.4, op ? JADE : [1, 0.16, 0.20], op ? 0.35 : 0.22, 0, 0, 1); }); });
      // 横の流れ：水の上を走る 白い すじ
      KW.FLOW.forEach(function (f, j) { if (f.s1 < s - 10 || f.s0 > s + 130) return; n = Math.round(26 * X.cnt); for (i = 0; i < n; i++) { u = (UP.hs(i, j) + tm * (0.20 + 0.10 * UP.hs(i, j + 5))) % 1; q = f.s0 + 8 + UP.hs(i, j + 9) * (f.s1 - f.s0 - 16); if (Math.abs(q - s) > 120) continue; a = (u * 42 - 21) * (f.a > 0 ? 1 : -1); p = KW.pos(q, a, 0.07); b = KW.pos(q, a + (f.a > 0 ? 3.4 : -3.4), 0.07); Q.streak(p[0], p[1], p[2], b[0], b[1], b[2], 0.06, [0.80, 0.92, 1], 0.55 * Math.sin(PI * u), 1, 1.1); } });
      // さか波の てっぺんの しぶき
      KW.OB.forEach(function (o) { if (o.k !== 2 || o.s < s - 8 || o.s > s + 130) return; var w = KW.wave(o, R ? R.t : st.w); if (w.h < 0.15) return; n = Math.round(22 * X.cnt); for (i = 0; i < n; i++) { u = (UP.hs(i, 31) + tm * 0.9) % 1; p = KW.pos(w.s - 0.2 - u * 0.9, -21 + 42 * UP.hs(i, 7), w.h * (0.95 - 0.5 * u) + 0.25 * Math.sin(PI * u)); Q.sheet(0, p[0], p[1], p[2], 0.16 + 0.12 * u, 0.13, WH, (1 - u) * 0.7 * w.h, 0, 0, 0.5, 1.0); } });
      if (X.shard) { p = X.shard; k = 0.75 + 0.25 * Math.sin(tm * 2.2); Q.sheet(0, p[0], p[1], p[2], 1.9 * k * (X.shardk || 1), 1.9 * k * (X.shardk || 1), JADE, 0.75, 0, 0, 0, 1.4); Q.sheet(2, p[0], p[1], p[2], 0.9 * k, 1.5 * k, WH, 0.9, 0.2, 0, 0, 1.6); if (X.shardk > 2) Q.streak(p[0], 0.1, p[2], p[0], 26, p[2], 1.1, JADE, 0.34 * k, 0, 1.2); }
      X.kakera.forEach(function (q, i) { Q.sheet(0, q.p[0], q.p[1], q.p[2], q.r * 4.2, q.r * 4.2, JADE, 0.42, 0, 0, 0, 1.2); });
    };
    X.TR = TR; X.RP = RP; X.PT = PT; return X;
  };
})(typeof window !== 'undefined' ? window : globalThis);

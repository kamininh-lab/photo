// 第6章 第2話「空」：風のしるし・留め糸・つばさの先の帯・合体技の光・光の粒・風の羽。粒は up_spark.js（SP）にまかせる
//   X = UP.newWindFx(F)  X.tick(dt, …) で進めて、X.life(SP, 時刻, 目, {…}) で並べる
//   いつも見える物 = 輪をかくトンビ・まい上がる木の葉。蒼が前のときだけ見える物 = 青い風の線
//   時刻 t は 2 つ：wt = 風の時計（なぎでは止まる。木の葉は空中で止まって見える）、t = 二人の時計
(function (G) {
  'use strict';
  var UP = G.UP, S = UP.SO, PI = Math.PI, TAU = PI * 2, cl = UP.cl, sm = UP.sm, lerp = UP.lerp;
  var GOLD = [1.0, 0.80, 0.30], KU = [1.0, 0.30, 0.46], AO = [0.30, 0.72, 1.0], WH = [1, 1, 1], WIND = [0.30, 0.80, 1.0], JADE = [0.36, 1.0, 0.78], INK = [0.05, 0.08, 0.16];
  var LEAF = [[0.42, 0.66, 0.26], [0.58, 0.78, 0.30], [0.34, 0.56, 0.24], [0.86, 0.80, 0.36], [0.86, 0.42, 0.26]];
  function wrap(x, m) { return x - Math.floor(x / m) * m; }
  function seeds(n, k, s) { var r = UP.rng(s), a = [], i, j; for (i = 0; i < n; i++) { a[i] = []; for (j = 0; j < k; j++) a[i][j] = r(); } return a; }

  UP.newWindFx = function (F) {
    var X = { see: 1, cnt: 1, line: 'on', cut: null, tr: [[], []], hx: 0, k: null, calm: false }, s = F.s, PET = seeds(120, 5, 77), LIN = seeds(46, 4, 12), CLF = seeds(22, 4, 5), DST = seeds(46, 4, 9), HGH = seeds(40, 5, 31), RID = seeds(90, 5, 63), H = S.HOME, E = [0, 0, 0], m = null;

    // m = 凧の行列。front = 前の人（0〜1 でなめらかに）
    X.tick = function (dt, q) {
      m = q.m; X.see += ((s.front && !q.hide ? 1 : 0) - X.see) * (1 - Math.exp(-dt * (q.hide ? 14 : 4))); if (X.cut) X.cut.t += dt * (s.sl || 1); X.hx = s.cross > 0 ? Math.min(1, X.hx + dt * 5) : Math.max(0, X.hx - dt * 1.4);
      // つばさの先の帯：速いとき、強く曲がるとき、昇るときに出る
      [[4.3, 0.28, 0.4], [-4.3, 0.28, 0.4]].forEach(function (p, i) { var L = X.tr[i], w = S.pt(m, p), k = q.on ? cl(0.55 * sm(15.5, 23, s.v) + 0.40 * sm(0.45, 0.75, Math.abs(s.lean)) + 0.7 * X.hx + 0.25 * sm(1, 4, s.vy), 0, 1) : 0; L.unshift([w[0], w[1], w[2], k, 0]); if (L.length > 34) L.pop(); L.forEach(function (o) { o[4] += dt; }); });
    };
    X.clear = function () { X.tr = [[], []]; X.cut = null; X.hx = 0; };
    X.snap = function (p) { X.cut = { t: 0, p: p.slice() }; };

    function far(x, y, z) { return Math.hypot(x - E[0], y - E[1], z - E[2]); }
    // 風の線：紺のふちどりを先に、明るい線をあとに並べる（空や雲の前でも、町の前でも見える）
    var SP = null, IN = [];
    function line(o, p, w, c, a) { SP.ribbon(o, p, w * 1.75, INK, a * 0.42, 1, 0.92); IN.push([o, p, w, c, a]); } function flush() { IN.forEach(function (q) { SP.ribbon(q[0], q[1], q[2], q[3], q[4], 1.25, 0.94); }); IN.length = 0; }
    function arrow(L, c, a) {
      var n = L.length - 1, j, o, p, k = 0, b, w; if (a < 0.03) return; for (j = 1; j <= n; j++) { o = L[j - 1]; p = L[j]; k = far(p[0], p[1], p[2]); b = a * sm(0, 0.5, (j - 0.4) / n) * sm(4, 16, k) * (1 - sm(330, 520, k)); if (b < 0.03) continue; line(o, p, (0.07 + k * 0.0054) * (0.45 + 0.55 * j / n), c, b); }
      b = a * sm(4, 16, k) * (1 - sm(330, 520, k)); if (b < 0.03) return; w = 0.07 + k * 0.0054; var d = UP.vec.nrm([p[0] - o[0], p[1] - o[1], p[2] - o[2]]), e = [p[0] - E[0], p[1] - E[1], p[2] - E[2]], sd = UP.vec.nrm([d[1] * e[2] - d[2] * e[1], d[2] * e[0] - d[0] * e[2], d[0] * e[1] - d[1] * e[0]]), l = 0.7 + k * 0.022, T = [p[0] + d[0] * l * 0.5, p[1] + d[1] * l * 0.5, p[2] + d[2] * l * 0.5]; [1, -1].forEach(function (q) { line([T[0] - d[0] * l + sd[0] * q * l * 0.62, T[1] - d[1] * l + sd[1] * q * l * 0.62, T[2] - d[2] * l + sd[2] * q * l * 0.62], T, w, c, b); });
    }
    // ---------- 街の熱：まい上がる木の葉と、蒼に見える風の線 ----------
    function thermal(P, t) {
      var i, r, h, g, d, c, x, z, k, a, HT = F.air.top, W = F.wide, n = Math.round(PET.length * X.cnt); for (i = 0; i < n; i++) {
        r = PET[i]; h = 10 + wrap(r[0] * HT + t * (3.0 + 2.2 * r[1]), HT); g = r[2] * TAU + t * (0.62 - 0.30 * r[3]); d = (7 + 56 * Math.sqrt(r[3])) * W * (0.72 + 0.28 * sm(10, 80, h)); c = S.lean(h); x = c[0] + Math.sin(g) * d; z = c[1] + Math.cos(g) * d; k = far(x, h, z); a = sm(10, 34, h) * (1 - sm(HT - 50, HT, h)) * sm(2.5, 9, k); if (a < 0.02) continue; P.leaf(5, x, h + 1.6 * Math.sin(t * 1.3 + i), z, 0.13 + Math.min(0.75, k * 0.0046), t * 0.8 + r[4] * 9, r[4], LEAF[i % 5], a); }
      var q = X.see * F.air.th; if (q < 0.02 || X.line === 'off') return; var N = Math.round(LIN.length * (X.cnt > 0.6 ? 1 : 0.6)), j, u, b, L; for (i = 0; i < N; i++) { // らせんを描いて昇る、風の矢じるし
        r = LIN[i]; b = s.y - 72; u = wrap(r[0] * 190 + t * (10 + 4 * r[1]) - b, 190) / 190; h = b + u * 190; if (h < 4) continue; g = r[2] * TAU + t * 0.55; d = (22 + 42 * r[3]) * W; L = []; for (j = 0; j <= 8; j++) { var hh = h + j * 3.0, gg = g + j * 0.15; c = S.lean(hh); L.push([c[0] + Math.sin(gg) * d, hh, c[1] + Math.cos(gg) * d]); } arrow(L, i % 4 ? WIND : WH, sm(0, 0.16, u) * (1 - sm(0.80, 1, u)) * (1 - sm(HT - 18, HT + 12, h)) * q); }
      // いまの高さの、風のはば（点線の輪）
      c = S.lean(s.y); d = Math.hypot(s.x - c[0], s.z - c[1]); a = q * 0.85 * (1 - sm(150, 260, d)) * (s.mode === 'fly' || s.mode === 'tether' ? 1 : 0) * (1 - sm(HT - 40, HT, s.y)); if (a > 0.02) for (i = 0; i < 40; i++) { g = (i + wrap(t * 0.8, 1)) / 40 * TAU; u = g + 0.085; b = S.TH.r * 0.80 * W; x = c[0] + Math.sin(g) * b; z = c[1] + Math.cos(g) * b; k = far(x, s.y - 1.5, z); line([x, s.y - 1.5, z], [c[0] + Math.sin(u) * b, s.y - 1.5, c[1] + Math.cos(u) * b], 0.06 + k * 0.0044, JADE, a * sm(3, 12, k), 0); }
    }
    // ---------- 城山の崖：ぶつかって昇る風 ----------
    function cliff(P, t) {
      var q = X.see * F.air.cf * (1 - sm(420, 620, F.at())), i, j, r, u, v, L, p, k, w, f, e, y; if (q < 0.02 || X.line === 'off') return; for (i = 0; i < CLF.length; i++) {
        r = CLF[i]; v = -108 + 216 * (i + r[0]) / CLF.length; u = wrap(r[1] + t * 0.16, 1); f = S.foot(v); e = S.edge(v); L = []; for (j = 0; j <= 7; j++) { k = u * 1.15 + j * 0.045; w = lerp(f - 62, e + 6, sm(0, 0.95, k)); y = lerp(26 + 16 * r[2], (i % 2 ? Math.max(S.TOP + 26, Math.min(F.air.ct - 14, s.y + 34)) : S.TOP + 30) + 10 * r[3], Math.pow(cl(k, 0, 1.4), 1.25)); p = S.W(w, v + 3 * Math.sin(k * 5 + i)); L.push([p[0], Math.max(y, 6), p[1]]); } arrow(L, i % 3 ? WIND : WH, Math.sin(PI * u) * q); }
    }
    // ---------- 桜島の風：前から後ろへ流れる、うすい雲のすじ。波は、白い高まりになって近づく ----------
    function high(P, t) {
      var q = F.air.hz * sm(S.HZ.y0 - 14, S.HZ.y1, s.y) * (1 - sm(S.HZ.r0 + 40, S.HZ.r1 + 40, F.at())), i, j, r, u, L, d, dx, dz, k, o, p, a, B = 190; if (q < 0.02) return; d = s.wdir; dx = Math.sin(d); dz = Math.cos(d);
      for (i = 0; i < HGH.length * (X.cnt > 0.6 ? 1 : 0.6); i++) { r = HGH[i]; u = wrap(r[0] * B - t * 34 - (s.x * dx + s.z * dz), B) - B * 0.38; var v = wrap(r[1] * 130 - (s.x * dz - s.z * dx) + 65, 130) - 65, h = wrap(r[2] * 70 - s.y + 35, 70) - 35; if (Math.abs(v) < 5 && Math.abs(h) < 4) v += v < 0 ? -5 : 5; a = q * (1 - sm(0.34, 0.5, Math.abs(v) / 130)) * (1 - sm(0.36, 0.5, Math.abs(h) / 70)) * sm(-B * 0.38, -B * 0.24, u) * (1 - sm(B * 0.42, B * 0.60, u)); if (a < 0.02) continue; o = null; for (j = 0; j <= 7; j++) { var w = u + j * (2.4 + 2.2 * r[3]); p = [s.x + dx * w + dz * v, s.y + h + 0.7 * Math.sin(w * 0.11 + r[4] * 9), s.z + dz * w - dx * v]; if (o) { k = far(p[0], p[1], p[2]); P.ribbon(o, p, (0.05 + k * 0.0034) * Math.sin(PI * (j - 0.5) / 7), i % 3 ? WH : WIND, a * (i % 3 ? 0.42 : 0.42 + 0.4 * X.see) * sm(4, 14, k), 1.05, 0.35); } o = p; } }
      if (s.wd !== null && s.mode === 'fly') { a = (1 - sm(96, 118, s.wd)) * (0.45 + 0.55 * (1 - sm(8, 70, s.wd))); [0, 1, 2].forEach(function (z) { o = null; var m = s.wd + z * 4.5; for (j = -13; j <= 13; j++) { v = j * 4.4; h = 5.5 * Math.cos(j * 0.115) - 3 - z * 1.8 + 0.8 * Math.sin(j * 0.9 + t * 6); w = m + v * v * 0.0046; p = [s.x + dx * w + dz * v, s.y + h, s.z + dz * w - dx * v]; if (o) { k = far(p[0], p[1], p[2]); P.ribbon(o, p, (0.16 + k * 0.0075) * (1 - 0.25 * z), z ? WH : JADE, a * (z ? 0.55 : 0.95) * (1 - sm(8, 13, Math.abs(j))), 1.25, z ? 0.3 : 0.7); if (!z && j % 4 === 0) P.sheet(0, p[0], p[1] - 1.5, p[2], 5.5, 3.6, WH, 0.24 * a, 0, 0, 0, 1.0); } o = p; } }); }
    }
    // ---------- 光の粒（道しるべ）と、風の羽 ----------
    function grains(P, t, L, D) {
      var i, j, g, k, a, r; for (i = 0; L && i < L.length; i++) { g = L[i]; if (g.k) { if (g.k < 1) { a = (1 - g.k) * sm(3.5, 9, far(g.x, g.y, g.z)); if (a < 0.02) continue; r = 1 - Math.pow(1 - g.k, 2); P.sheet(0, g.x, g.y, g.z, 0.9 + 0.8 * r, 0.9 + 0.8 * r, [1, 0.90, 0.56], 0.55 * a, 0, 0, 0, 1.3); P.sheet(2, g.x, g.y, g.z, 0.7 + 0.5 * r, 0.95 + 0.7 * r, [1, 0.97, 0.82], a, 0, 0, 0, 1.8); for (j = 0; j < 9; j++) { k = j * 2.4 + i; r = 0.5 + 2.3 * (1 - Math.pow(1 - g.k, 2.4)) * (0.7 + 0.3 * Math.sin(j * 5.1)); P.sheet(j % 3 ? 0 : 2, g.x + Math.cos(k) * r, g.y + Math.sin(k * 1.7) * r * 0.8 - 1.6 * g.k * g.k, g.z + Math.sin(k) * r, 0.10, 0.13, j % 2 ? GOLD : WH, a, 0, 0, 0, 1.7); } } continue; } k = far(g.x, g.y, g.z); if (k > 420) continue; a = (1 - sm(300, 420, k)) * sm(1, 5, k); r = 0.55 + k * 0.0085; P.sheet(0, g.x, g.y, g.z, r * 2.1, r * 2.1, GOLD, 0.55 * a, 0, 0, 0, 1.2); P.sheet(2, g.x, g.y, g.z, r * 1.25, r * 1.7, [1, 0.95, 0.72], a, 0.12 * Math.sin(t * 3 + i), 0, 0, 1.7); }
      for (i = 0; D && i < D.length; i++) { g = D[i]; if (!g.on) continue; k = far(g.x, g.y, g.z); if (k > 380) continue; var z = g.k || 0, w = t * 1.3 + i, c = Math.cos(w), n = Math.sin(w), y = g.y + 0.35 * Math.sin(t * 1.7 + i) + z * 5; a = (1 - sm(280, 380, k)) * (1 - z); r = (0.62 + k * 0.010) * (1 + z); P.sheet(0, g.x, y, g.z, r * 3.0, r * 3.0, JADE, 0.40 * a, 0, 0, 0, 1.2); [1, -1].forEach(function (q) { P.put(5, g.x + c * 0.16 * r * q, y, g.z - n * 0.16 * r * q, c * 0.34 * r, 0, -n * 0.34 * r, 0.42 * r * c * q * 0.4, 1.35 * r, -0.42 * r * n * q * 0.4, [0.92, 1, 0.98], 0.95 * a, 0, 0, 0, 1.15); }); P.streak(g.x - c * 0.1 * r, y - 1.9 * r, g.z + n * 0.1 * r, g.x, y + 1.2 * r, g.z, 0.05 * r, GOLD, a, 1, 1.4, 0.8); P.sheet(2, g.x, y + 0.9 * r, g.z, 0.7 * r, 0.9 * r, WH, a * (0.5 + 0.5 * Math.sin(t * 5 + i * 2)), 0, 0, 0, 1.7); }
    }
    // ---------- 翔ける：三つの風の帯と、まきあがる並木の葉 ----------
    var W3 = [JADE, WH, GOLD]; function rush(P, t, k0) {
      if (k0 < 0.02) return; var i, j, u, g, o, p, r, k, a, f = [Math.sin(s.yaw) * Math.cos(s.pit), -Math.sin(s.pit), Math.cos(s.yaw) * Math.cos(s.pit)], sx = Math.cos(s.yaw), sz = -Math.sin(s.yaw); for (j = 0; j < 3; j++) { o = null; for (i = 0; i <= 40; i++) { u = i / 40; g = t * 2.6 + j * TAU / 3 + u * 5.2; r = 5.4 + 1.6 * Math.sin(u * 7 + j); var w = 9 - u * 44; p = [s.x + f[0] * w + sx * Math.cos(g) * r, s.y + f[1] * w + 1.2 + Math.sin(g) * r * 0.62, s.z + f[2] * w + sz * Math.cos(g) * r]; if (o) { k = far(p[0], p[1], p[2]); P.ribbon(o, p, (0.10 + 0.10 * u) * (1 + k * 0.02), W3[j], 0.80 * k0 * sm(0, 0.12, u) * (1 - sm(0.55, 1, u)) * sm(2.5, 6, k), 1.35, 0.35); } o = p; } }
      for (i = 0; i < RID.length * X.cnt; i++) { r = RID[i]; u = wrap(r[0] + t * (0.45 + 0.35 * r[1]), 1); w = 16 - u * 60; g = r[2] * TAU + t * 1.5; var d = 4 + 13 * r[3]; p = [s.x + f[0] * w + sx * Math.cos(g) * d, s.y + f[1] * w - 1.5 + Math.abs(Math.sin(g)) * d * 0.55, s.z + f[2] * w + sz * Math.cos(g) * d]; k = far(p[0], p[1], p[2]); P.leaf(5, p[0], p[1], p[2], 0.12 + k * 0.0045, t * 1.6 + r[4] * 9, r[4], LEAF[i % 5], k0 * Math.sin(PI * u) * sm(1.8, 4.5, k)); }
    }
    // ---------- 急降下：かけらの後ろに残る、光の尾。三すじの光が、管のように巻いている（管の中 = 早く追いつく所） ----------
    var wk = {}; function wake(P, t) {
      var d = s.dv, i, j, n = 34, o, p, g, u, k, a, r, m, sx, sz; if (s.mode !== 'dive' || !d) return; for (j = 0; j < 3; j++) { o = null; for (i = 0; i <= n; i++) { u = i / n; m = d.m - 1 + (d.g + 0.6) * u; F.wake(m, wk); sx = -Math.cos(wk.yaw); sz = Math.sin(wk.yaw); g = m * 0.20 - t * 5 + j * TAU / 3; r = d.r * 0.86 * (1 - 0.86 * sm(0.55, 1, u)); p = [wk.x + sx * Math.cos(g) * r, wk.y + 0.7 + Math.sin(g) * r * 0.8, wk.z + sz * Math.cos(g) * r]; if (o) { k = far(p[0], p[1], p[2]); a = (0.62 + 0.36 * d.ok) * sm(0, 0.10, u) * sm(4, 10, k); P.ribbon(o, p, 0.075 + k * 0.0040, j ? GOLD : WH, a, 1.25 + 0.35 * d.ok, 0.85); } o = p; } }
      o = null; for (i = 0; i <= n; i++) { u = i / n; F.wake(d.m + 3 + (d.g - 3) * u, wk); p = [wk.x, wk.y + 0.7, wk.z]; if (o) { k = far(p[0], p[1], p[2]); P.ribbon(o, p, (0.9 - 0.5 * u) * (0.8 + k * 0.012), GOLD, (0.30 + 0.30 * d.ok) * sm(0, 0.12, u) * sm(6, 13, k), 1.15, 0.45); P.ribbon(o, p, 0.05 + k * 0.004, WH, (0.45 + 0.45 * d.ok) * sm(0, 0.12, u) * sm(6, 13, k), 1.5, 0.6); } o = p; }
      for (i = 0; i < 26 * X.cnt; i++) { u = wrap(i * 0.618 - t * 0.55, 1); F.wake(d.m + d.g * u, wk); g = i * 2.4 + t * 1.6; r = d.r * (0.25 + 0.7 * wrap(i * 0.37, 1)); sx = -Math.cos(wk.yaw); sz = Math.sin(wk.yaw); p = [wk.x + sx * Math.cos(g) * r, wk.y + 0.7 + Math.sin(g) * r * 0.8, wk.z + sz * Math.cos(g) * r]; k = far(p[0], p[1], p[2]); P.sheet(2, p[0], p[1], p[2], 0.10 + k * 0.010, 0.16 + k * 0.015, i % 3 ? GOLD : WH, (0.6 + 0.4 * d.ok) * Math.sin(Math.PI * u) * sm(3, 8, k), g * 0.3, 0, 0, 1.6); }
    }
    // ---------- 糸を切る：紅と蒼の刃の光が、凧の頭の両わきを回りこんで、下の糸で交わる ----------
    function slash(P, t) {
      if (s.mode !== 'cut' || !m) return; var T = s.t, j, i, u, o, p, g, h = sm(0.80, 1.05, T), a = sm(0.80, 0.86, T) * (1 - sm(1.06, 1.24, T)), R = S.pt(m, S.RING); function bz(q, u) { var v = 1 - u, b0 = v * v * v, b1 = 3 * v * v * u, b2 = 3 * v * u * u, b3 = u * u * u; return S.pt(m, [q * (0.45 * b0 + 2.5 * b1 + 2.1 * b2), 1.25 * b0 + 1.9 * b1 - 2.2 * b2 + S.RING[1] * b3, 0.9 * b0 + 4.6 * b1 + 3.4 * b2 + S.RING[2] * b3]); }
      if (a > 0.01) for (j = 0; j < 2; j++) { var q = j ? 1 : -1, c = (j ? 1 : 0) === s.front ? AO : KU; o = null; for (i = 0; i <= 22; i++) { u = h - (1 - i / 22) * 0.62; if (u < 0) continue; p = bz(q, u); g = i / 22; if (o) { P.ribbon(o, p, 0.06 + 0.40 * g, c, 0.85 * a * g * g, 1.7, 0.30); P.ribbon(o, p, 0.02 + 0.12 * g, WH, 0.95 * a * g * g, 1.6, 0.7); } o = p; } if (o && T < 1.06) P.sheet(2, o[0], o[1], o[2], 0.8, 1.1, c, a, t * 3, 0, 0, 1.9); }
      if (X.cut && X.cut.t < 0.26) { u = X.cut.t / 0.26; g = 1 - u; var c0 = X.cut.p, w = 3.2 + 5.5 * Math.pow(u, 0.4), cy = Math.cos(s.yaw), sy = Math.sin(s.yaw); [[KU, 1], [AO, -1]].forEach(function (q) { var dx = cy * q[1] * 0.80, dz = -sy * q[1] * 0.80, dy = 0.60; P.streak(c0[0] - dx * w, c0[1] - dy * w, c0[2] - dz * w, c0[0] + dx * w, c0[1] + dy * w, c0[2] + dz * w, 0.42 * g + 0.02, q[0], g, 0.5, 1.9, 0.35); P.streak(c0[0] - dx * w, c0[1] - dy * w, c0[2] - dz * w, c0[0] + dx * w, c0[1] + dy * w, c0[2] + dz * w, 0.13 * g + 0.01, WH, g, 0.5, 1.8, 0.7); }); P.sheet(0, c0[0], c0[1], c0[2], 3.4 * (0.5 + u), 3.4 * (0.5 + u), WH, 0.8 * g * g, 0, 0, 0, 1.6); }
    }
    // ---------- 進む速さを感じる、細かいちり ----------
    function dust(P, t, on) {
      if (!on) return; var i, r, B = 46, Y = 26, V5 = s.mode === 'dive' || s.mode === 'ride' ? 1 : 0, c = [s.x + Math.sin(s.yaw) * 8, s.y, s.z + Math.cos(s.yaw) * 8], a = (X.calm ? 0.16 : 0.24 + 0.30 * sm(14, 24, s.v) + 0.25 * V5) * (1 - 0.8 * F.air.calm), l = 0.03 + 0.045 * sm(12, 25, s.v), vx = Math.sin(s.yaw) * s.v, vz = Math.cos(s.yaw) * s.v; for (i = 0; i < DST.length * X.cnt; i++) { r = DST[i]; var x = wrap(r[0] * B - c[0] + B / 2, B) - B / 2, y = wrap(r[1] * Y + (s.th > 0.1 ? t * 3 : 0) - c[1] + Y / 2, Y) - Y / 2, z = wrap(r[2] * B - c[2] + B / 2, B) - B / 2, e = (1 - sm(B * 0.36, B * 0.5, Math.abs(x))) * (1 - sm(B * 0.36, B * 0.5, Math.abs(z))) * (1 - sm(Y * 0.36, Y * 0.5, Math.abs(y))); x += c[0]; y += c[1]; z += c[2]; e *= sm(2.5, 6, far(x, y, z)) * a; P.streak(x - vx * l, y - s.vy * l, z - vz * l, x, y, z, 0.022 + 0.012 * V5, WH, e, 1, 1.0, 0.5); }
    }
    // ---------- 留め糸：根もとの糸まきから、凧の下の輪まで ----------
    function rope(P, t) {
      var N = 40, i, u, o = null, p, k, A = [H.x, 2.3, H.z], R, sag, b, c = X.cut, tt = c ? c.t : 0, w, hit; if (s.mode !== 'tether' && s.mode !== 'cut' && !s.tied || !m) return; R = S.pt(m, S.RING); if (!c) {
        sag = lerp(15, 1.2, s.taut); w = s.taut; for (i = 0; i <= N; i++) { u = i / N; b = 4 * u * (1 - u); p = [lerp(A[0], R[0], u) - b * 5 * (1 - w) + w * 0.22 * Math.sin(u * PI * 7) * Math.sin(t * 46), lerp(A[1], R[1], u) - b * sag, lerp(A[2], R[2], u) - b * 3.6 * (1 - w)]; if (o) { k = far((p[0] + o[0]) / 2, (p[1] + o[1]) / 2, (p[2] + o[2]) / 2); P.ribbon(o, p, 0.022 + k * 0.0021, w > 0.3 ? [1, 0.88, 0.50] : GOLD, 0.95, 1.0 + 0.7 * w, 0.92); if (w > 0.25) P.ribbon(o, p, 0.16 + k * 0.006, GOLD, 0.35 * w, 1.2, 0.1); } o = p; } return; }
      // 切れたあと：下がわは、くるくる落ちていく。上がわは、短く残って流れる
      for (i = 0; i <= N; i++) { u = i / N; b = 4 * u * (1 - u); var f = 4.4 * tt * tt * (0.25 + 0.75 * u), cu = Math.sin(u * 22 + tt * 5) * 2.4 * u * sm(0, 0.8, tt); p = [lerp(A[0], c.p[0], u) - b * 5 * sm(0, 0.6, tt) + cu, Math.max(0.4, lerp(A[1], c.p[1], u) - b * 9 * sm(0, 0.6, tt) - f), lerp(A[2], c.p[2], u) + Math.cos(u * 19 + tt * 4) * 2.0 * u * sm(0, 0.8, tt)]; if (o) { k = far(p[0], p[1], p[2]); P.ribbon(o, p, 0.022 + k * 0.0021, GOLD, 0.95 * (1 - sm(2.4, 3.4, tt)), 1.0, 0.92); } o = p; }
      tail(P, t);
    }
    // 凧に残った、糸の切れはし（切ったあとも、ずっと付いている）
    function tail(P, t) { if (!m || s.mode === 'tether' || s.tied) return; var R = S.pt(m, S.RING), o = null, i, u, p, k, bx = -Math.sin(s.yaw), bz = -Math.cos(s.yaw); for (i = 0; i <= 9; i++) { u = i / 9; p = [R[0] + bx * 3.6 * u + 0.22 * u * Math.sin(t * 7 - u * 6), R[1] - 1.5 * u * (1 - 0.35 * u) + 0.25 * u * Math.sin(t * 9 - u * 7), R[2] + bz * 3.6 * u + 0.22 * u * Math.cos(t * 6 - u * 6)]; if (o) { k = far(p[0], p[1], p[2]); P.ribbon(o, p, 0.018 + k * 0.0012, GOLD, 0.9 * (1 - 0.5 * u), 1.0, 0.9); } o = p; } }
    // ---------- つばさの先の帯 ----------
    function trail(P) { X.tr.forEach(function (L, j) { for (var i = 1; i < L.length; i++) { var a = L[i - 1], b = L[i], k = (1 - i / L.length); k *= k * b[3]; if (k < 0.01) continue; P.ribbon(a, b, 0.05 + 0.05 * (i / L.length), s.cross > 0 || X.hx > 0.1 ? (j ? KU : AO) : WH, 0.62 * k, 1.1, 0.4); } }); }
    // ---------- 紅蒼交錯：紅と蒼の、二すじの うず ----------
    function helix(P, t) {
      var k = X.hx, i, j, g, r, y, o, p, u; if (k < 0.01) return; for (j = 0; j < 2; j++) { o = null; for (i = 0; i <= 44; i++) { u = i / 44; g = t * 7.5 - u * 9.5 + j * PI; r = 3.4 + 3.4 * u; y = s.y + 1.6 - u * 26; p = [s.x + Math.sin(g) * r, y, s.z + Math.cos(g) * r]; if (o) { P.ribbon(o, p, 0.34 * (1 - 0.5 * u), j ? AO : KU, 0.85 * k * (1 - u) * sm(0, 0.08, u + 0.02), 1.5, 0.35); if (i % 4 === 0) P.sheet(2, p[0], p[1], p[2], 0.30, 0.46, j ? AO : KU, 0.8 * k * (1 - u), 0.2, 0, 0, 1.8); } o = p; } }
      for (i = 0; i < 3; i++) { u = wrap(t * 1.5 + i / 3, 1); P.flat(3, s.x, s.y - 1 - 14 * u, s.z, 3 + 9 * u, i % 2 ? AO : KU, k * (1 - u) * 0.6, 0.06, 0, 1.4); } P.sheet(0, s.x, s.y - 1.5, s.z, 6, 4, WH, 0.35 * k, 0, 0, 0, 1.2);
    }
    // ---------- 地面に落ちる影・降りる場所のしるし・トンビと並んだときの光 ----------
    function marks(P, t, q) {
      var L = UP.skyAt(34).L, h = s.y - F.floor(s.x, s.z), x = s.x, z = s.z, y, i, a; for (i = 0; i < 2; i++) { y = F.floor(x, z); h = Math.max(0, s.y - y); x = s.x - L[0] / L[1] * h; z = s.z - L[2] / L[1] * h; } y = F.floor(x, z) + 0.5; a = 0.75 * (1 - 0.55 * sm(20, 160, h)); var c = Math.cos(s.yaw), n = Math.sin(s.yaw), w = 5.2 + h * 0.016, d = 2.6 + h * 0.012; P.put(0, x, y, z, c * w, 0, -n * w, n * d, 0, c * d, INK, a, 0, 0.62, 0, 0.2);
      if (F.roam && s.mode === 'fly') { var D = S.W(S.DECK.u, 0), k = F.at(), g; a = 1 - sm(500, 720, k); for (i = 0; i < 3; i++) { g = wrap(t * 0.45 + i / 3, 1); P.flat(3, D[0], S.TOP + 0.6 + g * 16, D[1], 13 + 5 * g, i ? GOLD : KU, a * Math.sin(PI * g) * 0.8, 0.05, 0, 1.3); } }
      if (q && q.k > 0.02) for (i = 0; i < 10; i++) { g = i / 10 * TAU + t * 1.2; P.sheet(2, q.x + Math.sin(g) * 1.9, q.y + 0.5 * Math.sin(t * 3 + i), q.z + Math.cos(g) * 1.9, 0.16, 0.26, i % 2 ? GOLD : WH, q.k * (0.5 + 0.5 * Math.sin(t * 6 + i * 2)), 0.2, 0, 0, 1.6); }
    }
    // q = { wt 風の時計, pal ならぶトンビ, grain 光の粒, hane 風の羽, on 凧に乗っている, rush 翔ける帯の強さ, low 町の近くか }
    X.life = function (P, t, eye, q) { E = eye; SP = P; if (eye[1] < UP.CLOUD_Y - 4) { thermal(P, q.wt); cliff(P, q.wt); high(P, q.wt); flush(); grains(P, t, q.grain, q.hane); } if (m && q.on) { rope(P, t); if (s.mode !== 'cut' && !X.notail) tail(P, t); if (s.mode !== 'hand') marks(P, t, q.pal); trail(P); helix(P, t); slash(P, t); rush(P, t, q.rush || 0); wake(P, t); dust(P, t, s.mode === 'fly' || s.mode === 'tether' || s.mode === 'dive' || s.mode === 'ride'); } };
    return X;
  };
})(typeof window !== 'undefined' ? window : globalThis);

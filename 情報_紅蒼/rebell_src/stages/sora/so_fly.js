// 第6章 第2話「空」：凧の飛び方と、三つの風。画面と音には触らない（Node だけでも動く）
//   F = UP.newFly()  F.s = いまの様子  F.step(dt, { sx 右+, sy 機首上げ+, cut, swap, cross })  F.ev = 起きた事の列（読む側が空にする）
//   s.mode: tether 糸につながれている・cut 糸を切る場面・fly 風だけで飛ぶ・dive かけらを追う急降下・ride 大通りを翔ける・hand 場面の台本がうごかす・down 下に着いた
//   向き：yaw 0 = 南（+z）、ふえると左（東）へ。lean 正 = 右へかたむく。pit 正 = 機首下げ
(function (G) {
  'use strict';
  var UP = G.UP, S = UP.SO, PI = Math.PI, RAD = PI / 180, cl = UP.cl, sm = UP.sm, lerp = UP.lerp, GR = 9.8;
  // 前に立つ人のちがい。0 = 紅：昇る風をよくつかみ、よく曲がる。1 = 蒼：下がりにくく、遠くまで滑る
  var WHO = S.WHO = [{ id: 'kurenai', bank: 50, lift: 1.35, sink: 1.25, v: 13.2, vmin: 9.5, vmax: 25 }, { id: 'aoi', bank: 43, lift: 1.0, sink: 0.80, v: 14.6, vmin: 10, vmax: 27 }];
  function ang(a) { while (a > PI) a -= 2 * PI; while (a < -PI) a += 2 * PI; return a; }
  S.ang = ang;

  // ---------- 三つの風：場所 → 上へ吹く強さ（m/s） ----------
  //   街の熱（th）：陽にあたためられた大通りから、柱になって昇る。城山の崖（cf）：海からの風が、崖にぶつかって昇る
  //   桜島の風（hz）：城山の上の高い所を、桜島から吹いてくる。向かっていくと、凧が浮く
  //   A = 風の強さ（0 = 止まっている）。calm = なぎの深さ、top・ct = 街の熱と崖の風が とどく高さ
  S.AIR = function () { return { th: 1, cf: 1, hz: 1, calm: 0, top: 250, ct: 250 }; };
  var ALL = S.AIR(); S.HZ = { y0: 222, y1: 246, r0: 330, r1: 470, v: 11, up: 1.55 };
  S.sway = function (T) { return S.SAKU + 0.42 * Math.sin(T * 0.16) + 0.16 * Math.sin(T * 0.41 + 1); };      // 桜島の風の向き：ゆっくり左右にふれる
  S.wind = function (x, y, z, wide, o, A) {
    o = o || {}; A = A || ALL; wide = wide || 1; var T = S.TH, D = S.DECK, H = S.HZ, c = S.lean(y), r = Math.hypot(x - c[0], z - c[1]), R = T.r * wide, a = (1 - sm(R * 0.60, R, r)) * (0.45 + 0.55 * sm(6, 46, y)) * (1 - sm(A.top - 70, A.top, y));
    var q = S.U(x, z), f = S.foot(q[1]), e = S.edge(q[1]), b = sm(f - 74 * wide, f - 22, q[0]) * (1 - sm(e + 4, e + 34, q[0])) * (1 - sm(105, 165, Math.abs(q[1]))) * (1 - sm(A.ct - 32, A.ct, y)) * sm(8, 34, y);
    o.th = a * A.th; o.cf = b * A.cf; o.hz = sm(H.y0, H.y1, y) * (1 - sm(H.r0, H.r1, Math.hypot(x - D.x, z - D.z))) * A.hz; o.r = r; o.R = R; o.c = c; o.up = Math.max(o.th * T.w * (0.92 + 0.08 * wide), o.cf * 3.6); return o;
  };
  // 滑る速さ v での、下がる速さ（m/s）
  S.sink = function (v, w) { return (0.9 + 0.01467 * (v - 11) * (v - 11)) * w.sink; };
  // いまの場所から城山の崖まで滑って、崖の風に乗るのに要る高さ
  S.CLIFF = 66; S.need = function (x, z, who) { var w = WHO[who], q = S.U(x, z), d = Math.max(0, S.foot(cl(q[1], -90, 90)) - 48 - q[0]); return S.CLIFF + d * S.sink(w.v, w) / (w.v + 1.9); };

  // ---------- 決まった道すじ：点 [u, v, y, しるし] を、なめらかにつなぐ。at(m) = 道のり m の場所と向き、しるし u、曲がりぐあい bend（1 m で変わる向き） ----------
  S.path = function (P) {
    var n = P.length - 1, N = 32, Q = [], L = [0], i, k, t, p; function c(a, b, d, e, t) { return 0.5 * (2 * b + (d - a) * t + (2 * a - 5 * b + 4 * d - e) * t * t + (3 * b - a - 3 * d + e) * t * t * t); }
    for (i = 0; i <= n * N; i++) { k = Math.min(n - 1, Math.floor(i / N)); t = i / N - k; var A = P[Math.max(0, k - 1)], B = P[k], C = P[k + 1], E = P[Math.min(n, k + 2)]; p = [0, 1, 2].map(function (j) { return c(A[j], B[j], C[j], E[j], t); }); var w = S.W(p[0], p[1]); Q.push([w[0], p[2], w[1], B[3] === undefined ? p[0] : lerp(B[3], C[3], t)]); if (i) L.push(L[i - 1] + Math.hypot(Q[i][0] - Q[i - 1][0], Q[i][1] - Q[i - 1][1], Q[i][2] - Q[i - 1][2])); }
    function get(m, o) { var a = 0, b = Q.length - 1, c; m = cl(m, 0, L[b]); while (b - a > 1) { c = (a + b) >> 1; if (L[c] <= m) a = c; else b = c; } t = (m - L[a]) / (L[b] - L[a] || 1); o.x = lerp(Q[a][0], Q[b][0], t); o.y = lerp(Q[a][1], Q[b][1], t); o.z = lerp(Q[a][2], Q[b][2], t); o.u = lerp(Q[a][3], Q[b][3], t); return o; }
    var a0 = {}, b0 = {}; function dir(m) { get(m - 3, a0); get(m + 3, b0); return Math.atan2(b0.x - a0.x, b0.z - a0.z); } return { len: L[L.length - 1], at: function (m, o) { o = o || {}; get(m, o); o.bend = ang(dir(Math.min(L[L.length - 1], m + 7)) - dir(Math.max(0, m - 7))) / 14; o.yaw = dir(m); o.pit = -Math.atan2(b0.y - a0.y, Math.hypot(b0.x - a0.x, b0.z - a0.z) || 1); return o; } };
  };
  // 急降下：トンビのおりの上から、照国神社と大鳥居の上をこえて、照国通りへ
  S.DIVE = [[330, -8, 262], [262, -4, 222], [126, -40, 128], [-10, 4, 62], [-145, 52, 40], [-258, 92, 39], [-318, 109, 40]];
  // 翔ける：天文館通の交差点から、照国通りの並木の上を まっすぐ。大鳥居（しるし 262）をくぐり、参道、神門の上をこえて、城山の崖をかけ上がる
  //   しるし = 大鳥居まで あと何 m か（262 − 道のり）。鳥居のあとは、崖の上の手すりで 392、終わりで 404 になるように ふってある
  S.RIDE = [[-384, 93, 48, -280], [-350, 103.5, 40, -244], [-315, 109.5, 32, -209], [-290, 103.5, 26, -183], [-258, 92, 20, -149], [-201, 72, 14, -89], [-145, 52, 12.2, -29], [-89, 30, 11.6, 31], [-21, 6, 11.4, 103], [35, -14, 11.4, 163], [81, -29, 11.0, 211], [104, -37.5, 9.0, 235], [129.2, -46.4, 6.2, 262],
    [150, -53, 6.6, 272], [171, -63, 8.4, 281], [203, -78.5, 13.5, 291], [225, -89, 20, 297], [247, -99, 29, 303], [275, -108, 37, 311], [305, -108.5, 45, 320], [338, -97, 55, 334], [361, -80, 67, 348], [377, -58, 84, 363], [388, -36, 106, 378], [397, -16, 126, 392], [405, 0, 134, 404]];

  UP.newFly = function () {
    var F = { ev: [], wide: 1, fails: 0, inv: false, air: S.AIR(), phase: 'tie', waves: false }, s = F.s = {}, wo = {}, H = S.HOME, PD = S.path(S.DIVE), PR = S.path(S.RIDE), pa = {}, pb = {};
    F.PD = PD; F.PR = PR;
    function ev(k, q) { q = q || {}; q.k = k; F.ev.push(q); }
    // 下にある物の高さ：soil = 地面と林（展望所の上は、石だたみ）、floor = 屋根もふくめて（つばさのはばを考えて、4 m 以内の建物も見る）
    F.soil = function (x, z) { var q = S.U(x, z); return Math.abs(q[0] - S.DECK.u - 6) < 31 && Math.abs(q[1]) < 27 ? S.TOP : Math.max(0.3, S.hy(x, z) + S.leaf(x, z)); };
    F.floor = function (x, z) { var a = F.soil(x, z); return a === S.TOP ? a : Math.max(a, S.house(x, z, 4)); };
    function base() { s.lean = 0; s.pit = 0; s.v = 14; s.vy = 0; s.up = 0; s.th = s.cf = s.hz = 0; s.face = 0; s.wdir = S.SAKU; s.taut = 0; s.swap = 1; s.cross = 0; s.t = 0; s.T = s.T || 0; s.best = 0; s.in0 = 0; s.rise = 0; s.path = 0; s.fast = 0; s.redT = 0; s.near = 1e9; s.out = 0; s.on = 0; s.left = 0; s.snap = 0; s.sl = 1; s.used = 0; s.why = ''; s.snare = 0; s.held = 0; s.bst = null; s.wd = null; s.wn = 2.4; s.nose = 9; s.up0 = false; s.gz = null; s.want = 0; s.dv = null; s.rd = null; s.fn = null; s.h = null; s.tied = 0; s.end = 0; }
    function put(u, v, y, yaw) { var p = S.W(u, v); s.x = p[0]; s.z = p[1]; s.y = y; s.yaw = yaw; }
    // ---- はじめる場所（やり直しのときも、ここから） ----
    F.tether = function () { base(); s.mode = 'tether'; s.front = 1; s.power = 1; put(H.u - 14, H.v - 6, H.h, S.FW); };
    F.place = function (k, front) {
      base(); s.mode = 'fly'; s.front = front === undefined ? 1 : front; s.power = 1; if (k === 'cliff') put(176, -6, 124, S.FW); else if (k === 'high') put(366, -40, 246, S.SAKU + 1.15); else if (k === 'nagi') put(352, -14, 286, S.FW + PI - 0.1); else if (k === 'free') put(S.TH.u - 40, S.TH.v - 120, 150, S.FW); else put(S.TH.u - 128, S.TH.v + 34, 74, S.FW - 0.30); s.y0 = s.y; };      // まっすぐ飛ぶだけでは、昇る風の横を通りすぎる
    F.tether();

    // ---- 1 こま ----
    F.step = function (dt, q) {
      s.T += dt; var m = s.mode; if (m === 'tether') { control(dt, q); hold(dt, q); if (q.swap) swap(); if (q.cut) cut(); }
      else if (m === 'cut') falling(dt, q);
      else if (m === 'fly') { s.t += dt; control(dt, q); air(dt, q); if (q.swap) swap(); if (q.cross) cross(); judge(dt); }
      else if (m === 'dive') { s.t += dt; dive(dt, q); }
      else if (m === 'ride') { s.t += dt; ride(dt, q); }
      else if (m === 'hand') { s.t += dt; var x = s.x, y = s.y, z = s.z; if (s.fn) s.fn(dt, s.t, s); s.vy = (s.y - y) / dt; }
      else if (m === 'down') settle(dt);
      s.swap = Math.min(1, s.swap + dt / 0.45);
    };
    function swap() { if (s.swap < 1) return; s.front ^= 1; s.swap = 0; ev('swap', { front: s.front }); }
    function cut() { s.mode = 'cut'; s.t = 0; ev('cut'); }
    F.CUT = 4.3;      // 切る場面の長さ（秒）
    F.skip = function () { if (s.mode === 'cut') { s.t = Math.max(s.t, F.CUT - 0.35); s.y = Math.min(s.y, H.h - 26); } };
    function cross() { if (s.power < 1 || s.cross > 0) { ev('nocross'); return; } s.power = 0; s.cross = 2.1; s.used++; if (s.snare) F.free(1); ev('cross'); }
    // 場面の台本が、凧をうごかす。fn(dt, 時刻, s)
    F.hand = function (fn) { s.mode = 'hand'; s.t = 0; s.fn = fn; s.cross = 0; s.bst = null; s.snare = 0; }; F.fly = function () { s.mode = 'fly'; s.fn = null; s.t = 0; s.swap = 1; s.sl = 1; };
    // 風がもどった所の、ひと押し：T 秒かけて h m 上がる
    F.boost = function (h, T) { s.bst = { t: 0, T: T || 3.2, h: h + (s.bst ? s.bst.h * 0.5 : 0) }; };
    // 糸守の糸にからめられた・ふりほどいた（by 1 = 自分で）
    F.catch1 = function () { if (s.snare || s.cross > 0) return false; s.snare = 1; s.held = 0; ev('snared'); return true; }; F.free = function (by) { if (!s.snare) return; s.snare = 0; ev('unsnare', { by: by || 0 }); };

    // ---- 傾きと機首と速さ ----
    function control(dt, q) {
      var w = WHO[s.front], sy = F.inv ? -q.sy : q.sy, bk = w.bank * RAD * q.sx, k = 1 - Math.exp(-dt / 0.28); s.lean += (bk - s.lean) * k; if (s.mode === 'tether') sy *= 0.35;
      var tv = sy > 0 ? lerp(w.v, w.vmin, sy) : lerp(w.v, w.vmax, -sy), v0 = s.v; if (s.snare) tv = Math.min(tv, 10); s.v += (tv - s.v) * (1 - Math.exp(-dt / 1.15)); s.dv0 = (s.v - v0) / dt; s.om = GR * Math.tan(s.lean) / Math.max(9, s.v); s.yaw = ang(s.yaw - s.om * dt); s.want = sy; var hi = sy > 0.35; s.nose = hi && !s.up0 ? 0 : s.nose + dt; s.up0 = hi;
    }
    // ---- 糸につながれている間：輪の中では落ちない。はしへ行くと、糸が張って引きもどす ----
    function hold(dt, q) {
      var dx = s.x - H.x, dz = s.z - H.z, d = Math.hypot(dx, dz) || 1, nx = dx / d, nz = dz / d, k = sm(H.r - 9, H.r + 3, d), fx = Math.sin(s.yaw), fz = Math.cos(s.yaw), out = fx * nx + fz * nz, was = s.taut; s.taut = lerp(s.taut, k * cl(0.35 + out, 0, 1), 1 - Math.exp(-dt * 9)); if (was < 0.42 && s.taut >= 0.42) ev('taut');
      if (k > 0 && out > -0.55) { var side = fx * nz - fz * nx, turn = Math.abs(s.lean) > 0.10 ? -Math.sign(s.lean) : side > 0 ? -1 : 1; /* 近いほうへ曲げる */ s.yaw = ang(s.yaw + turn * k * 1.5 * dt); s.lean += (-turn * 0.42 * k - s.lean) * (1 - Math.exp(-dt * 3)) * 0.6; }
      var v = s.v * (1 - 0.35 * k * cl(out, 0, 1)); s.x += fx * v * dt; s.z += fz * v * dt; dx = s.x - H.x; dz = s.z - H.z; d = Math.hypot(dx, dz) || 1; if (d > H.r + 4) { s.x = H.x + dx / d * (H.r + 4); s.z = H.z + dz / d * (H.r + 4); }
      var ty = H.h + 7 * (F.inv ? -q.sy : q.sy) + 1.2 * Math.sin(s.T * 0.9) - 3 * s.taut, y0 = s.y; s.y += (ty - s.y) * (1 - Math.exp(-dt * 0.9)); s.vy = (s.y - y0) / dt; s.up = 0; tilt(dt);
    }
    // ---- 糸を切ったあと：音が消え、いったん落ちて、風をつかむ ----
    function falling(dt, q) {
      s.t += dt; var T = s.t, to = Math.atan2(S.TH.x - s.x, S.TH.z - s.z), cutAt = 1.05, y0 = s.y; s.sl = T < 0.25 ? lerp(1, 0.30, T / 0.25) : T < cutAt + 0.35 ? 0.30 : lerp(0.30, 1, sm(cutAt + 0.35, cutAt + 0.9, T)); // 時間のおそさ
      var k = 1 - Math.exp(-dt * 0.9); s.yaw = ang(s.yaw + ang(to - s.yaw) * k); s.lean += (0.10 * Math.sin(T * 5) * sm(cutAt, cutAt + 0.5, T) * (1 - sm(3.2, 4.1, T)) - s.lean) * (1 - Math.exp(-dt * 4)); s.v += (13.5 - s.v) * k; s.x += Math.sin(s.yaw) * s.v * s.sl * 0.8 * dt; s.z += Math.cos(s.yaw) * s.v * s.sl * 0.8 * dt;
      if (!s.snap && T >= cutAt) { s.snap = 1; ev('snap'); } if (T < cutAt) { s.y += (H.h - s.y) * (1 - Math.exp(-dt)); } else { var f = T - cutAt, g = -15 * sm(0.15, 1.15, f) * (1 - sm(1.55, 2.75, f)); s.y += (g + 2.2 * Math.max(0, F.inv ? -q.sy : q.sy)) * dt; } if (s.snap === 1 && T > cutAt + 1.75) { s.snap = 2; ev('catch'); }
      s.vy = (s.y - y0) / dt; s.taut = T < cutAt ? 0.75 : 0; var p = T < cutAt ? 0 : 0.42 * sm(cutAt + 0.1, cutAt + 0.9, T) * (1 - sm(cutAt + 1.5, cutAt + 2.6, T)) - 0.12 * sm(cutAt + 1.7, cutAt + 2.3, T) * (1 - sm(cutAt + 2.6, F.CUT, T)); s.pit += (p - s.pit) * (1 - Math.exp(-dt * 8));
      if (T >= F.CUT) { s.mode = 'fly'; s.t = 0; s.snap = 0; s.sl = 1; s.y0 = s.y; s.swap = 1; ev('free'); }
    }
    // ---- 風の中を飛ぶ ----
    function air(dt, q) {
      var w = WHO[s.front], A = F.air, h = S.HZ; S.wind(s.x, s.y, s.z, F.wide, wo, A); s.th = wo.th; s.cf = wo.cf; s.hz = wo.hz; s.wdir = S.sway(s.T); s.face = Math.cos(ang(s.yaw - s.wdir));
      // 桜島の風は、向かっているほど、よく浮く。機首を上げたまま止まりかけると、浮かなくなる
      s.up = Math.max(wo.up, wo.hz * h.up * sm(0.45 - 0.2 * (F.wide - 1), 0.92, s.face) * sm(8.8, 12.2, s.v)) * w.lift; var c = Math.max(0.5, Math.cos(s.lean)), sk = S.sink(s.v, w) * Math.pow(1 / c, 1.2) * (1 + 0.9 * A.calm) + 4 * s.snare, vy = s.up - sk - s.v * s.dv0 / GR; s.sk = sk;
      if (s.cross > 0) { s.cross -= dt; vy = 23 * sm(0, 0.35, 2.1 - s.cross) * sm(0, 0.5, s.cross) + 1; }
      if (s.bst) { s.bst.t += dt; var b = s.bst.t / s.bst.T; if (b >= 1) s.bst = null; else vy += s.bst.h / s.bst.T * 30 * b * b * (1 - b) * (1 - b); }
      if (s.snare) { s.held += dt; if (s.held > 4 || s.held > 0.5 && q && q.cut) F.free(s.held > 4 ? 0 : 1); }
      gust(dt); s.vy += (vy - s.vy) * (1 - Math.exp(-dt / 0.22)); var y0 = s.y; s.y += s.vy * dt; if (s.y > 332) s.y = 332; // 雲の下まで
      // 風に流される。昇る柱の中では、柱のかたむきに合わせて流れる（同じ傾きで回れば、柱から外れない）
      var i = sm(0.05, 0.6, s.th), st = 1 - A.calm, bx = lerp(S.BREEZE[0] * st, S.BREEZE[0] / 2.5 * 0.16 * Math.max(0, s.vy), i), bz = lerp(S.BREEZE[1] * st, S.BREEZE[1] / 2.5 * 0.16 * Math.max(0, s.vy), i); bx = lerp(bx, -Math.sin(s.wdir) * h.v, s.hz); bz = lerp(bz, -Math.cos(s.wdir) * h.v, s.hz); s.x += (Math.sin(s.yaw) * s.v + bx) * dt; s.z += (Math.cos(s.yaw) * s.v + bz) * dt; s.path += s.v * dt; tilt(dt);
      // 遠くへ行きすぎたら、向かい風が城山のほうへ押しもどす
      var d = Math.hypot(s.x, s.z), k = sm(760, 960, d); if (k > 0) { var a = ang(Math.atan2(-s.x, -s.z) - s.yaw); s.yaw = ang(s.yaw + cl(a, -1, 1) * k * 1.3 * dt); if (!s.out) { s.out = 1; ev('far'); } } else if (d < 720) s.out = 0;
      // 覚えておく数（失敗の理由と、記録に使う）
      s.best = Math.max(s.best, s.y); if (s.up > sk) { s.rise += Math.max(0, s.y - y0); s.in0 += dt; } if (s.v > 19) s.fast += dt; if (!s.front) s.redT += s.th < 0.1 ? dt : 0;
      var on = s.th > 0.25 ? 1 : s.cf > 0.3 ? 2 : s.hz > 0.5 ? 3 : 0; if (on !== s.on) { if (on) ev('lift', { w: on }); else if (s.on) ev('leave', { w: s.on, y: s.y }); if (s.on === 1 && !on) s.left = s.y; s.on = on; }
    }
    // ---- 桜島の風の波：前から来る。とどく時に機首を上げると、大きく昇る ----
    function gust(dt) {
      if (!F.waves || s.hz < 0.5 || s.snare) { s.wd = null; s.wn = Math.max(s.wn, 1.0); return; } if (s.wd === null) { s.wn -= dt; if (s.wn <= 0) { s.wd = 116; ev('gust'); } return; } s.wd -= 33 * dt; if (s.wd > 0) return; // とどいてから 0.25 秒おくれて押しても、間に合う
      var ok = s.nose < 0.95 * F.wide && s.face > 0.45; if (!ok && s.wd > -33 * 0.25) return; s.wd = null; s.wn = 1.6; F.boost(ok ? 12 : 3, ok ? 1.7 : 1.2); ev('wave', { ok: ok });
    }
    // 機首の見た目：速いと下がり、昇る力や ↑ で上がる
    function tilt(dt) { var p = cl((s.v - 14) / 13, -0.34, 1) * 0.42 - cl(s.vy, -4, 8) * 0.016 - 0.05 * (s.want || 0); if (s.cross > 0) p = -0.55; else if (s.bst) p -= 0.22; s.pit += (p - s.pit) * (1 - Math.exp(-dt / 0.32)); }
    // ---- 下に着いたか ----
    F.at = function () { var D = S.DECK; return Math.hypot(s.x - D.x, s.z - D.z); };
    function judge(dt) {
      var f; s.near = Math.min(s.near, F.at()); // 前に高い屋根や崖があれば、風のクッションで少し持ち上がる
      var a = F.floor(s.x + Math.sin(s.yaw) * s.v * 0.9, s.z + Math.cos(s.yaw) * s.v * 0.9), b = F.floor(s.x, s.z), k = 1 - 0.5 * F.air.calm; f = Math.max(b, a); if (s.y < f + 7 && s.y > f - 9 && f > 3) { s.y += (3.2 + 4.0 * sm(f + 7, f, s.y)) * k * dt * sm(f + 7, f + 2, s.y); s.v = Math.max(9, s.v - 3.2 * dt); }
      if (s.y < b + 2.6) down(b);
    }
    function curve(x1, y1, z1, vx, vy, vz, T) { s.h = { a: [s.x, s.y, s.z], b: [x1, y1, z1], u: [Math.sin(s.yaw) * s.v * T, s.vy * T, Math.cos(s.yaw) * s.v * T], w: [vx * T, vy * T, vz * T], T: T, t: 0 }; }
    function down(f) {
      var dv = s.mode === 'dive', T = dv ? 2.7 : 1.9, l = dv ? 52 : 9; s.mode = 'down'; s.snare = 0; if (!F.roam) F.fails++; var x = s.x + Math.sin(s.yaw) * l, z = s.z + Math.cos(s.yaw) * l, w = s.yaw, g; if (dv) { PD.at(s.dv.m + l, pb); x = pb.x; z = pb.z; w = pb.yaw; } g = dv ? 17 : F.floor(x, z); /* 急降下は、通りの まん中の、並木の上で止まる */ if (g > s.y + 9 || !dv && S.leaf(x, z) > 1) { x = s.x + Math.sin(s.yaw) * 2; z = s.z + Math.cos(s.yaw) * 2; g = Math.max(f, F.floor(x, z)); } var sea = S.sea(x, z); if (sea && !dv) g = 0.4; curve(x, g + 0.95, z, Math.sin(w) * 0.8, 0, Math.cos(w) * 0.8, T); s.where = sea ? 'sea' : S.leaf(x, z) > 1 ? 'hill' : g > S.hy(x, z) + 2.6 ? 'roof' : 'ground'; s.why = why(); ev('down', { where: s.where, why: s.why });
    }
    // 足りなかった理由を、一つだけ
    function why() { if (F.phase === 'dive') return 'miss'; if (F.phase === 'nagi') return s.fast > 8 ? 'nfast' : 'nagi'; if (F.phase === 'cliff' || F.phase === 'high') return s.cf > 0.05 || s.near < 190 ? 'edge' : 'cliff'; if (s.rise < 14) return 'nolift'; if (s.fast > 5 && s.fast > s.t * 0.22) return 'fast'; if (s.redT > 9 && s.redT > 0.5 * (s.t - s.in0)) return 'red'; if ((s.left || s.best) < 116) return 'early'; return 'away'; }
    function settle(dt) {
      var h = s.h, t, a, i, p = [], y0 = s.y; h.t = Math.min(h.T, h.t + dt); t = h.t / h.T; var t2 = t * t, t3 = t2 * t; for (i = 0; i < 3; i++) p[i] = (2 * t3 - 3 * t2 + 1) * h.a[i] + (t3 - 2 * t2 + t) * h.u[i] + (-2 * t3 + 3 * t2) * h.b[i] + (t3 - t2) * h.w[i]; if (h.t < h.T) { a = Math.atan2(p[0] - s.x, p[2] - s.z); if (Math.hypot(p[0] - s.x, p[2] - s.z) > 0.6 * dt) s.yaw = ang(s.yaw + ang(a - s.yaw) * (1 - Math.exp(-dt * 5))); }
      s.x = p[0]; s.y = p[1]; s.z = p[2]; s.vy = (s.y - y0) / dt; s.lean += (-s.lean) * (1 - Math.exp(-dt * 3)); a = -0.34 * sm(0.25, 0.7, t) * (1 - sm(0.86, 1, t)); s.pit += (a - s.pit) * (1 - Math.exp(-dt * 7)); s.v = lerp(s.v, 3, 1 - Math.exp(-dt * 1.2)); s.up = 0; s.th = s.cf = s.hz = 0; if (h.t >= h.T && !h.done) { h.done = 1; s.pit = 0; ev(s.end ? 'landed' : 'settled'); }
    }

    // ---- 急降下：落ちていくかけらの、光の尾を追う。尾のまん中を飛ぶほど、早く追いつく ----
    //   d = { m 道のり, g かけらまで, kx・ky 凧のずれ（右+・上+）, ox・oy かけらのずれ, L 光の尾 [道のり, 右, 上]…, tx・ty 凧の所の尾, e 尾からのずれ, ok 乗りぐあい 0〜1, r 尾の太さ }
    //   2 回とどかなかったら、3 回めは道の終わりで かけらのほうから近づく
    F.dive = function () { base(); s.mode = 'dive'; s.front = 0; s.power = 0; s.v = 24; var d = s.dv = { m: 0, g: 60, kx: 0, ky: 0, vx: 0, vy: 0, ox: 0, oy: 0, L: [], tx: 0, ty: 0, e: 0, ok: 0, r: 2.6 * F.wide, best: 0 }, i, k; sway(d, 0, 1); for (i = 0; i <= 20; i++) { k = sm(0.1, 1, i / 20); d.L.push([3 * i, d.ox * k, d.oy * k]); } dive(1 / 60, { sx: 0, sy: 0 }); s.t = 0; };
    function side(yaw) { return [-Math.cos(yaw), Math.sin(yaw)]; }      // その向きの右（x, z）
    function bank(b) { return cl(-b * s.v * s.v / GR * 0.55, -0.5, 0.5); }      // 道の曲がりに合わせた かたむき
    function sway(d, t, w) { d.ox = (11.5 * Math.sin(t * 0.62 + 0.9) + 2.2 * Math.sin(t * 1.5)) * (0.42 + 0.58 * w); d.oy = (4.8 * Math.sin(t * 0.74 + 1.3) + 1.0 * Math.sin(t * 1.9)) * (0.42 + 0.58 * w); }
    F.shard = function (o) { var d = s.dv; PD.at(d.m + d.g, o); var r = side(o.yaw); o.x += r[0] * d.ox; o.z += r[1] * d.ox; o.y += d.oy; return o; };
    // 光の尾の、道のり m の所。o = { x, y, z, yaw, kx, ky }
    F.wake = function (m, o) { var L = s.dv.L, i = L.length - 1, a, b, t, r; while (i > 1 && L[i - 1][0] > m) i--; a = L[i - 1]; b = L[i]; t = cl((m - a[0]) / (b[0] - a[0] || 1), 0, 1); o.kx = lerp(a[1], b[1], t); o.ky = lerp(a[2], b[2], t); PD.at(m, o); r = side(o.yaw); o.x += r[0] * o.kx; o.z += r[1] * o.kx; o.y += o.ky; return o; };
    function dive(dt, q) {
      var d = s.dv, t = s.t, sy = F.inv ? -q.sy : q.sy, k = 1 - Math.exp(-dt / 0.16), w = 1 - sm(PD.len - 330, PD.len - 200, d.m), y0 = s.y, lx = lerp(8, 17, w), help = F.fails > 1; s.v += (41 + 4 * d.ok - s.v) * (1 - Math.exp(-dt / 1.4)); d.m += s.v * dt; d.vx += (q.sx * 19 - d.vx) * k; d.vy += (sy * 14 - d.vy) * k; d.kx = cl(d.kx + d.vx * dt, -lx, lx); d.ky = cl(d.ky + d.vy * dt, -12 + 6 * (1 - w), 14);
      sway(d, t, w); if (d.m + d.g > d.L[d.L.length - 1][0] + 1.5) d.L.push([d.m + d.g, d.ox, d.oy]); while (d.L.length > 3 && d.L[1][0] < d.m - 6) d.L.shift(); F.wake(d.m + 4, pb); d.tx = pb.kx; d.ty = pb.ky; d.e = Math.hypot(d.kx - d.tx, d.ky - d.ty);
      var ok = 1 - sm(d.r, d.r * 2.7, d.e); d.ok += (ok - d.ok) * (1 - Math.exp(-dt * 6)); d.g -= (1.0 + 6.2 * ok + (help ? 26 * (1 - w) : 0)) * dt; if (d.g < 3.4 && !d.done) { d.g = 3.4; if (ok > 0.25 || help && w < 0.4) { d.done = 1; ev('caught', { t: t }); } }
      PD.at(d.m, pa); var r = side(pa.yaw); s.x = pa.x + r[0] * d.kx; s.z = pa.z + r[1] * d.kx; s.y = pa.y + d.ky; s.vy = (s.y - y0) / dt; s.yaw = ang(pa.yaw - d.vx * 0.010); s.pit += (pa.pit - d.vy * 0.012 - s.pit) * (1 - Math.exp(-dt * 6)); s.lean += (d.vx * 0.030 + bank(pa.bend) - s.lean) * (1 - Math.exp(-dt * 7)); s.up = 0; s.want = sy;
      if (!d.done && d.m > PD.len - 70) down(F.floor(s.x, s.z));
    }
    // ---- 翔ける：三つの風に押されて、照国通りの並木の上を、城山へ。ビルの間は右左に 3.4 m、広い通りは 6 m、鳥居では 1.4 m まで ----
    F.ride = function () { base(); s.mode = 'ride'; s.front = 0; s.power = 0; s.v = 26; s.rd = { m: 0, kx: 0, ky: 0, vx: 0, vy: 0 }; ride(1 / 60, { sx: 0, sy: 0 }); s.t = 0; };
    function ride(dt, q) {
      var d = s.rd, sy = F.inv ? -q.sy : q.sy, k = 1 - Math.exp(-dt / 0.16), y0 = s.y, u = pa.u === undefined ? -280 : pa.u, lim = 3.4 + 2.8 * sm(20, 60, u) - 4.8 * sm(196, 236, u) * (1 - 0.28 * sm(270, 288, u) - 0.72 * sm(306, 324, u)), tv = u < 180 ? 38 : u < 300 ? 33 : u < 392 ? 46 : 22; s.v += (tv - s.v) * (1 - Math.exp(-dt / 0.9)); d.m += s.v * dt; d.vx += (q.sx * 15 - d.vx) * k; d.vy += (sy * 9 - d.vy) * k; d.kx += d.vx * dt; d.ky += d.vy * dt; var kx = cl(d.kx, -lim, lim), ky = cl(d.ky, -1.6, u < 200 ? 9 : 1.2); if (kx !== d.kx) { d.kx = lerp(d.kx, kx, 1 - Math.exp(-dt * 9)); d.vx *= 0.8; } if (ky !== d.ky) { d.ky = lerp(d.ky, ky, 1 - Math.exp(-dt * 9)); d.vy *= 0.8; }
      PR.at(d.m, pa); var r = side(pa.yaw); s.x = pa.x + r[0] * d.kx; s.z = pa.z + r[1] * d.kx; s.y = pa.y + d.ky; s.vy = (s.y - y0) / dt; s.yaw = ang(pa.yaw - d.vx * 0.010); s.pit += (cl(pa.pit, -0.86, 0.6) - d.vy * 0.014 - s.pit) * (1 - Math.exp(-dt * 6)); s.lean += (d.vx * 0.034 + bank(pa.bend) - s.lean) * (1 - Math.exp(-dt * 5)); s.up = 0; s.want = sy; d.u = pa.u;
      if (d.m >= PR.len - 0.5) land();
    }
    // 展望所の輪へ、ふわりと降りる
    function land() { var D = S.DECK, r = S.W(D.u, 0), dx = r[0] - s.x, dz = r[1] - s.z, l = Math.hypot(dx, dz) || 1; s.mode = 'down'; s.end = 1; curve(r[0], S.TOP + 0.98, r[1], dx / l * 1.2, -0.2, dz / l * 1.2, 2.7); ev('land'); }
    return F;
  };

  // ---------- 自動の飛び手（確かめるときに使う） ----------
  //   kind: good = 風をよく知る人、slow = はじめての人（手がおそく、まよう）、none = さわらない人、dive = 下げっぱなしの人。R = 三本の糸（so_rei.js）
  UP.newBot = function (F, kind, R) {
    var B = { t: 0, mem: [], side: 1, on: 0, pt: 0 }, s = F.s, slow = kind === 'slow', ph = ''; function head(x, z, k) { var a = ang(Math.atan2(x - s.x, z - s.z) - s.yaw); return cl(-a * (k || 1.6), -1, 1); } function face(y) { return cl(-ang(y - s.yaw) * 2.2, -1, 1); }
    B.next = function (dt) {
      B.t += dt; B.pt += dt; if (F.phase !== ph) { ph = F.phase; B.pt = 0; B.set = 0; B.on = 0; B.dir = 0; } var q = { sx: 0, sy: 0 }, c, dx, dz, r, m = s.mode;
      if (kind === 'none') { if (m === 'tether' && B.t > 12) q.cut = 1; return q; } if (m === 'tether') { q.sx = Math.sin(B.t * 0.7) * 0.7; if (B.pt > (slow ? 9 : 3)) q.cut = 1; return q; }
      if (m === 'dive') { var d = s.dv; q.sx = cl((d.tx - d.kx) * 0.34, -1, 1) * (slow ? 0.7 : 1); q.sy = cl((d.ty - d.ky) * 0.40, -1, 1) * (slow ? 0.7 : 1); return lag(q); } if (m === 'ride') { q.sx = Math.sin(B.t) * 0.4; return q; } if (m !== 'fly') return q; if (kind === 'dive') { q.sy = -1; return q; }
      if (s.snare) { q.cut = s.held > (slow ? 1.4 : 0.55) ? 1 : 0; }
      if (ph === 'town') {
        c = S.lean(s.y); dx = s.x - c[0]; dz = s.z - c[1]; r = Math.hypot(dx, dz); if (!B.go && s.y > S.need(s.x, s.z, 1) + (slow ? 6 : 60)) B.go = 1; if (B.go) { if (s.front === 0) q.swap = 1; var p = S.W(S.foot(0) - 30, 0); q.sx = head(p[0], p[1]); }
        else { if (!slow && s.front === 1) q.swap = 1; if (slow && !B.on) { if (s.th > 0.3) { B.late = (B.late || 0) + dt; if (B.late > 0.9) B.on = 1; } else if (s.t > 6 && s.th < 0.1) q.sx = head(c[0], c[1]); } else { if (r > (slow ? 60 : 34)) q.sx = head(c[0], c[1]); else { if (!B.set) { B.set = 1; B.side = (Math.sin(s.yaw) * dz - Math.cos(s.yaw) * dx) > 0 ? -1 : 1; } q.sx = B.side * (slow ? 0.62 + 0.3 * Math.sin(B.t * 1.3) : 0.92); } } } }
      else if (ph === 'cliff') { if (!slow && s.front === 1 && s.cf > 0.2) q.swap = 1; var u = S.U(s.x, s.z); B.dir = B.dir || 1; if (u[1] > 74) B.dir = -1; if (u[1] < -74) B.dir = 1; p = u[0] < S.foot(u[1]) - 60 ? S.W(S.foot(u[1]) - 20, u[1] * 0.5) : S.W(S.foot(u[1]) - 14, u[1] + B.dir * 46); q.sx = head(p[0], p[1], 2); }
      else if (ph === 'high') { if (slow && s.front === 1 && s.t > 9) q.swap = 1; q.sx = face(s.wdir); if (s.wd !== null && s.wd < (slow ? 24 : 14)) q.sy = 1; }
      else if (ph === 'nagi' && R) { var g = R.aim(); if (g !== undefined) { var e = R.near(g, s.x, s.y, s.z), n = Math.hypot(e.x - s.x, e.z - s.z); q.sx = head(e.x, e.z, 2); q.sy = cl((e.y + 4 - s.y) / 24, -0.8, 0.3); if (!slow && s.front === 1 && e.d < 60) q.swap = 1; if (R.can()) q.cut = 1; if (R.warn && R.warn() > 0) q.sx = Math.sin(B.t * 0.9) > 0 ? 1 : -1; if (n < 3) q.sx = 0; } }
      return lag(q);
    };
    function lag(q) { if (slow) { B.mem.push(q.sx); if (B.mem.length > 22) B.mem.shift(); q.sx = B.mem[0]; } return q; } return B;
  };
})(typeof window !== 'undefined' ? window : globalThis);

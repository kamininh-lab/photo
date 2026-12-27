// 第6章 第2話「空」：二人・凧・トンビ・見張り凧・糸車・番の兵・かけらを、毎こま その場所に置く
//   P = UP.newCrew(Z)  P.step(dt)
//   P.cast[i] = fn(g, dt)   場面の台本が、その人の場所と姿を決める（null なら、凧の上に立つ）。i = 0 紅・1 蒼
//   P.link = { k, h }       手をつなぐ強さ 0〜1 と、つなぐ高さ（足もとから m）。P.reach[i] = { p 場所, k }  もう片方の手を のばす
//   P.eye[i] = [x, y, z]    見る所。P.close = 0〜1  凧の上で、二人が 手のとどく近さに寄る
//   P.lead = 'tie'…         かけらを運ぶトンビの うごき。P.kake = 'foot'（トンビの足）・'hand'（紅の手）・{x, y, z, …}・null
(function (G) {
  'use strict';
  var UP = G.UP, S = UP.SO, PI = Math.PI, TAU = PI * 2, cl = UP.cl, sm = UP.sm, lerp = UP.lerp, ang = S.ang, IDS = UP.IDS, ease = UP.ease;
  var FAR = [[0.10, 0.012, 0.86], [-0.08, 0.012, -0.72]], NEAR = [[-0.33, 0.012, 0.46], [0.33, 0.012, 0.42]];      // FAR = 前・後ろの立つ所、NEAR = 寄りそうときの 紅・蒼の立つ所（凧の座標：左 x・高さ・前 z）

  UP.newCrew = function (Z) {
    var V = Z.V, L = V.life, F = Z.F, s = F.s, st = Z.st, C = Z.C, R = Z.R, Y = Z.Y, GS = Z.GS, P = { cast: [null, null], hide: [false, false], link: { k: 0, h: 1.0 }, reach: [null, null], eye: [null, null], mood: [null, null], close: 0, lead: 'tie', kake: 'foot', kiteOn: true, glint: 1, gs: 1, cage: null, guard: 1 };

    // ---------- 二人 ----------
    //   ふだんは「land」のとちゅうで止めた、両手を広げて釣り合いをとる姿。立ったまま、凧といっしょにかたむく
    P.stand = function (g, fade) { g.my = 'stand'; g.play('land', { from: 0.27, fade: fade, rate: 0 }); g.face = g.id === 'aoi' ? 'normal' : 'smile'; };
    P.free = function () { P.cast[0] = P.cast[1] = null; P.reach[0] = P.reach[1] = null; P.eye[0] = P.eye[1] = null; P.mood[0] = P.mood[1] = null; P.hide[0] = P.hide[1] = false; P.link.k = 0; P.link.h = 1.0; P.link.p = null; P.close = 0; P.deep = 0; P.gs = 1; P.kiteOn = true; IDS.forEach(function (id) { GS[id].arms = null; }); };
    function girls(dt) {
      var A = L.kite[0].m, fast = s.mode === 'dive' || s.mode === 'ride', crouch = cl(Math.abs(s.lean) * 0.10 + 0.05 * sm(16, 24, s.v) + 0.10 * C.jolt + (fast ? 0.05 : 0), 0, 0.17), rise = s.mode === 'fly' && s.vy > 1.5 ? 1 : 0; IDS.forEach(function (id, i) {
        var g = GS[id]; if (P.cast[i]) { P.cast[i](g, dt); g.tick(dt); } else {
          var slot = i === s.front ? 0 : 1, k = ease(cl(s.swap, 0, 1)), a = spot(1 - slot, i), b = spot(slot, i), w = Math.sin(PI * k), p = [lerp(a[0], b[0], k) + (slot ? -0.42 : 0.42) * w, b[1] + 0.28 * w, lerp(a[2], b[2], k)], q = S.pt(A, p); g.x = q[0]; g.y = q[1]; g.z = q[2]; g.yaw = s.yaw; g.lean = s.lean * 0.80; g.pit = cl(s.pit * 0.45, -0.30, 0.30); g.tick(dt);
          if (g.my === 'stand' || g.my === 'fall') { var t = g.my === 'fall' ? 0.44 : 0.25 + crouch + 0.022 * Math.sin(st.w * 2.3 + i * 2) + (slot ? 0.02 : 0); g.t += (t - g.t) * (1 - Math.exp(-dt * 7)); if (g.my === 'stand' && s.mode !== 'down') g.face = s.snare ? 'pain' : s.mode === 'ride' ? (i ? 'smile' : 'laugh') : s.mode === 'dive' ? (i ? 'serious' : 'shout') : F.phase === 'nagi' && s.mode === 'fly' ? 'serious' : i ? (rise || st.sc === 'title' ? 'smile' : 'normal') : rise ? 'laugh' : 'smile'; }
          else if (g.my === 'hop' && s.swap >= 1 && g.t > 0.75 || g.my === 'power' && s.cross < 0.25 && g.t > 1.3 || g.my === 'swing' && g.t > (g.end || 0.95)) P.stand(g, 0.22); }
        if (P.mood[i]) g.face = P.mood[i];
        var slt = i === s.front ? 0 : 1, ly = slt ? 0.22 * Math.sin(st.w * 0.37 + 1) - s.lean * 0.3 : -s.lean * 0.55 + 0.08 * Math.sin(st.w * 0.5), lx = slt ? -0.05 : 0.04 + 0.10 * cl(-s.vy / 6, -0.6, 1), e = P.eye[i], d; if (P.cast[i]) { ly = 0.05 * Math.sin(st.w * 0.6 + i); lx = 0; } if (e) { ly = cl(ang(Math.atan2(e[0] - g.x, e[2] - g.z) - g.yaw), -1.15, 1.15) * 0.95; d = Math.hypot(e[0] - g.x, e[2] - g.z); lx = cl(-Math.atan2(e[1] - g.y - 1.45, d) * 0.8 - Math.max(0, g.pit) * 0.9, -0.62, P.deep || 0.20); } var kk = 1 - Math.exp(-dt * 5); g.ly = lerp(g.ly || 0, ly, kk); g.lx = lerp(g.lx || 0, lx, kk); g.look(dt);
      });
      arms(dt);
    }
    function spot(n, i) { var a = FAR[n], b = NEAR[i], k = P.close; return [lerp(a[0], b[0], k), a[1], lerp(a[2], b[2], k)]; }
    // 手をつなぐ：二人の まん中の、同じ場所へ手をのばす。もう片方の手は、P.reach の場所へ
    // 手のひらを合わせて、にぎる：立っているときは、紅の手が前で手のひらは後ろ向き、蒼の手が後ろで手のひらは前向き。前へのばすときは、紅の手が上になる。
    // 腕がとどかないときは、合わせる所を、二人の肩のまん中のほうへ寄せる
    function clasp(a, b, qa, qb, m) {
      var dx = b.x - a.x, dz = b.z - a.z, l = Math.hypot(dx, dz) || 1, sg = -dz * (Math.sin(a.yaw) + Math.sin(b.yaw)) + dx * (Math.cos(a.yaw) + Math.cos(b.yaw)) < 0 ? -1 : 1, N = [-dz / l * sg, 0, dx / l * sg], c, lo = 0, hi = 1, n, u;
      var G = [[a, qa, 1, 0.032], [b, qb, -1, 0.040]].map(function (e) { var g = e[0], h = g.sho ? g.sho[g.hs2] : [g.hs2 === 'L' ? 0.09 : -0.09, 1.11, 0], p = Math.cos(g.yaw), q = Math.sin(g.yaw); return { q: e[1], a: e[3], D: [dx / l * e[2], 0, dz / l * e[2]], s: [g.x + h[0] * p + h[2] * q, g.y + h[1], g.z - h[0] * q + h[2] * p] }; }), S = UP.vmix(G[0].s, G[1].s, 0.5);
      function far(u) {
        c = UP.vmix(m, S, u); return Math.max.apply(null, G.map(function (o) {
          var v = [c[0] - o.s[0], c[1] - o.s[1], c[2] - o.s[2]], t = cl(Math.atan2(v[0] * o.D[0] + v[2] * o.D[2], Math.max(0.01, -v[1])), 0.60, 0.86), f = 0.85 * cl((v[0] * N[0] + v[2] * N[2]) / (Math.hypot(v[0], v[1], v[2]) || 1), -0.2, 0.9), r = Math.sqrt(1 - f * f);
          o.F = [0, 1, 2].map(function (i) { return r * (o.D[i] * Math.sin(t) - (i === 1 ? Math.cos(t) : 0)) + N[i] * f; }); return Math.hypot(v[0] - o.F[0] * o.a, v[1] - o.F[1] * o.a, v[2] - o.F[2] * o.a);
        }));
      }
      if (far(0) > 0.322) { for (n = 0; n < 10; n++) { u = (lo + hi) / 2; if (far(u) > 0.322) lo = u; else hi = u; } far(hi); }
      var A = G[0].F, B = G[1].F, P = [A[1] * B[2] - A[2] * B[1], A[2] * B[0] - A[0] * B[2], A[0] * B[1] - A[1] * B[0]], k = (P[0] * N[0] + P[2] * N[2] + P[1] * 0.5 > 0 ? -1 : 1) / (Math.hypot(P[0], P[1], P[2]) || 1);
      G.forEach(function (o, i) { o.q.p = c; o.q.F = o.F; o.q.P = P.map(function (v) { return v * (i ? -k : k); }); o.q.a = o.a; }); return c;
    }
    function arms() {
      var a = GS.kurenai, b = GS.aoi, H = [{}, {}], any = [0, 0], m; if (P.link.k > 0.01) { m = P.link.p ? P.link.p() : [(a.x + b.x) / 2, (a.y + b.y) / 2 + P.link.h, (a.z + b.z) / 2]; [a, b].forEach(function (g, i) { var o = i ? a : b, dx = o.x - g.x, dz = o.z - g.z, l = dx * Math.cos(g.yaw) - dz * Math.sin(g.yaw); g.hs2 = l > 0 ? 'L' : 'R'; H[i][g.hs2] = { p: m, k: P.link.k, o: 0.8 }; any[i] = 1; }); if (a.hs2 !== b.hs2) m = clasp(a, b, H[0][a.hs2], H[1][b.hs2], m); }
      [a, b].forEach(function (g, i) { var r = P.reach[i]; if (r && r.k > 0.01) { var sd = r.side || (P.link.k > 0.01 ? g.hs2 === 'L' ? 'R' : 'L' : 'R'); H[i][sd] = { p: r.p, k: r.k, o: r.o === undefined ? 0.15 : r.o }; any[i] = 1; } g.arms = any[i] ? H[i] : null; }); P.mid = m;
    }

    // ---------- 凧の形：つばさのしなり・尾 ----------
    var kq = P.kq = { x: 0, y: 0, z: 0, yaw: 0, pit: 0, lean: 0, fl: [0, 0], ta: 0, tp: 0, eye: 1 }, flex = 0, fv = 0;
    function kite(dt) {
      if (!P.kiteOn) { L.setKite(null, 0); return; } var load = cl((s.vy - (st.vy || 0)) / Math.max(dt, 0.004) * 0.010, -0.3, 0.3); st.vy = s.vy; fv += ((0.07 + load + 0.05 * sm(0.2, 0.8, Math.abs(s.lean)) - flex) * 90 - fv * 9) * dt; flex = cl(flex + fv * dt, -0.12, 0.34); var live = 1 - 0.85 * F.air.calm * (s.mode === 'fly' || s.mode === 'hand' ? 1 : 0), fast = s.mode === 'dive' || s.mode === 'ride' ? 1.6 : 1, fl = (0.018 * Math.sin(st.w * 9.1) + 0.012 * Math.sin(st.w * 14.3)) * live * fast, slack = s.mode === 'cut' && s.snap === 1 ? 0.10 * Math.sin(st.w * 21) : 0, still = s.mode === 'down' && s.h ? 1 - 0.8 * sm(0.8, 1, s.h.t / s.h.T) : 1;
      var at = Z.kite && Z.kite(), ln = at ? 0.05 * Math.sin(st.w * 0.9) : s.lean; kq.x = at ? at[0] : s.x; kq.y = at ? at[1] : s.y; kq.z = at ? at[2] : s.z; kq.yaw = at ? S.FW : s.yaw; kq.pit = at ? 0 : s.pit; kq.lean = ln; kq.fl[0] = flex + (fl + slack) * still - s.lean * 0.05; kq.fl[1] = flex + (fl * 0.8 - slack) * still + s.lean * 0.05; kq.ta = lerp(kq.ta, s.lean * 0.42 + 0.03 * Math.sin(st.w * 6) * live, 1 - Math.exp(-dt * 6)); kq.tp = lerp(kq.tp, -0.10 - 0.16 * (s.want || 0) + 0.02 * Math.sin(st.w * 7.7) * live, 1 - Math.exp(-dt * 6)); var on = s.mode === 'tether' || s.mode === 'cut' && !s.snap; kq.eye = lerp(kq.eye, on ? 0.75 + 0.25 * Math.sin(st.w * 2.4) : 0, 1 - Math.exp(-dt * (on ? 6 : 2.2))); L.setKite(kq, 0); L.kites[0].forEach(function (r) { r.nk = 0; });
    }

    // ---------- トンビ：輪をかいて回る。近づくと 1 羽が、しばらく並んで飛ぶ ----------
    var pals = P.pals = S.BIRD.map(function () { return { on: 0, k: 0, t: 0 }; }), cry = 6;
    P.wipe = function () { pals.forEach(function (p) { p.on = 0; p.k = 0; }); st.pal = null; P.flock = null; };      // P.flock(番号, 入れ物, 時刻) = 場面が、トンビの居場所を決めるとき
    function birds(dt) {
      var B = L.tobi, A = L.kite[0].m, i, r, o, p, d, bd = 1e9, bi = -1, now = null; for (i = 0; i < pals.length; i++) { r = B[i]; o = S.birdAt(r.b, st.wt, r.o); if (P.flock) P.flock(i, o, st.wt); p = pals[i]; d = Math.hypot(o.x - s.x, o.y - s.y, o.z - s.z); if (d < bd) { bd = d; bi = i; }
        if (p.on || p.k > 0.001) { p.t += dt; if (p.on && (p.t > 10 || s.mode !== 'fly')) p.on = 0; p.k = cl(p.k + (p.on ? dt / 1.5 : -dt / 2.6), 0, 1); var k = ease(p.k), q = S.pt(A, [p.side * 7.4, 1.0 + 0.5 * Math.sin(st.w * 1.1), 2.2 + 0.8 * Math.sin(st.w * 0.7)]); o.x = lerp(o.x, q[0], k); o.y = lerp(o.y, q[1], k); o.z = lerp(o.z, q[2], k); o.yaw = o.yaw + ang(s.yaw - o.yaw) * k; o.lean = lerp(o.lean, s.lean * 0.9, k); o.pit = lerp(o.pit, s.pit * 0.6, k); if (p.on && p.k >= 1) { now = { x: o.x, y: o.y, z: o.z, k: 1 }; if (p.t > 3 && !p.said) { p.said = 1; Z.hook('pal'); } } } }
      if (s.mode === 'fly' && F.air.calm < 0.5 && bd < 12 && !pals.some(function (p) { return p.on || p.k > 0; }) && st.T - (st.palT || -99) > 14) { p = pals[bi]; o = B[bi].o; st.palT = st.T; p.on = 1; p.t = 0; p.said = 0; p.k = 0.001; p.side = (o.x - s.x) * Math.cos(s.yaw) - (o.z - s.z) * Math.sin(s.yaw) > 0 ? 1 : -1; Z.SN.play('tobi', 1, [o.x, o.y, o.z], 'p'); } st.pal = now;
      cry -= dt; if (cry < 0) { cry = 9 + 9 * Math.random(); if (bi >= 0 && st.sc === 'play' && s.mode !== 'cut' && st.flow > 0.5) Z.SN.play('tobi', cl(1.5 - bd / 220, 0.35, 1), null, 'f', 0.96 + 0.08 * Math.random()); }
    }
    // ---- かけらを運ぶトンビ：決めた所へ、本物のトンビのように曲がりながら向かう ----
    var o = L.lead, bv = [0, 0, 0], first = true, goal = P.goal = { x: 0, y: 0, z: 0, v: 22 }; P.leadAt = function (x, y, z, yaw) { o.x = x; o.y = y; o.z = z; if (yaw !== undefined) { o.yaw = yaw; bv = [Math.sin(yaw) * 11, 0, Math.cos(yaw) * 11]; } first = false; }; P.bird = o;
    function want() {
      var t = st.wt, a, p, H = S.HOME, m = P.lead; goal.v = 24; if (m === 'tie') { a = t * 0.17; goal.x = H.x + Math.sin(a) * (H.r + 17); goal.z = H.z + Math.cos(a) * (H.r + 17); goal.y = H.h + 9 + 3 * Math.sin(t * 0.6); }
      else if (m === 'town') { goal.y = cl(s.y + 15, 84, 236); p = S.lean(goal.y); a = t * 0.38; goal.x = p[0] + Math.sin(a) * 27; goal.z = p[1] + Math.cos(a) * 27; }
      else if (m === 'glide') { p = S.W(S.foot(0) - 24, 26 * Math.sin(t * 0.3)); var d = Math.hypot(p[0] - s.x, p[1] - s.z) || 1, k = Math.min(1, 46 / d); goal.x = lerp(s.x, p[0], k); goal.z = lerp(s.z, p[1], k); goal.y = s.y + 2; goal.v = 28; }
      else if (m === 'cliff') { var v = 58 * Math.sin(t * 0.21); p = S.W(S.foot(v) - 20, v); goal.x = p[0]; goal.z = p[1]; goal.y = cl(s.y + 13, 112, 268); }
      else if (m === 'high') { goal.x = s.x + Math.sin(s.wdir) * 34 + 5 * Math.sin(t * 0.5); goal.z = s.z + Math.cos(s.wdir) * 34 + 5 * Math.cos(t * 0.4); goal.y = Math.min(s.y + 9, 322); goal.v = 30; }
      else if (m === 'away') { goal.x = o.x + 60 * Math.sin(S.SAKU + 0.4); goal.z = o.z + 60 * Math.cos(S.SAKU + 0.4); goal.y = o.y + 10; }
      else if (typeof m === 'function') m(goal, t); }
    function lead(dt) {
      if (!P.lead) { o.y = -99; first = true; return; } if (P.lead === 'stop') return; var q = st.flow === undefined ? 1 : st.flow; dt *= q; if (dt <= 0) return; want(); if (first) { first = false; o.x = goal.x; o.y = goal.y; o.z = goal.z; bv = [0, 0, 0]; } var dx = goal.x - o.x, dy = goal.y - o.y, dz = goal.z - o.z, d = Math.hypot(dx, dy, dz) || 1, v = Math.min(goal.v, d * 1.1), k = 1 - Math.exp(-dt * 1.7); bv[0] += (dx / d * v - bv[0]) * k; bv[1] += (dy / d * v * 0.8 - bv[1]) * k; bv[2] += (dz / d * v - bv[2]) * k; o.x += bv[0] * dt; o.y += bv[1] * dt; o.z += bv[2] * dt; var h = Math.hypot(bv[0], bv[2]), y0 = o.yaw; if (h > 1.2) o.yaw = ang(o.yaw + ang(Math.atan2(bv[0], bv[2]) - o.yaw) * (1 - Math.exp(-dt * 4))); var w = ang(o.yaw - y0) / Math.max(dt, 1e-3); o.lean = lerp(o.lean || 0, cl(-w * 0.75, -0.8, 0.8), 1 - Math.exp(-dt * 3)); o.pit = lerp(o.pit || 0, cl(-Math.atan2(bv[1], Math.max(4, h)), -0.5, 0.6) * 0.7, 1 - Math.exp(-dt * 3));
    }

    // ---------- 見張り凧・糸車・番の兵・かけら ----------
    var Q = [0, 1, 2].map(function () { return { fl: [0, 0], ta: 0, tp: -0.1 }; }), hand = { x: 0, y: 0, z: 0, k: 0.24 }, foot = { x: 0, y: 0, z: 0 }, stand = { x: S.WHEEL.x, y: S.TOP, z: S.WHEEL.z, yaw: S.FW + PI }, reel = { x: S.WHEEL.x, y: S.WHEEL.y, z: S.WHEEL.z, yaw: S.FW + PI, roll: 0 };
    Y.x = S.GUARD.x; Y.y = S.TOP; Y.z = S.GUARD.z; Y.yaw = S.FW + PI; Y.play('post');
    function props(dt) {
      Q.forEach(function (q, i) { if (!P.guard) { L.setKite(null, i + 1); return; } R.pose(i, q); if (!q.on) { L.setKite(null, i + 1); return; } var t = R.T + i * 1.7, c = R.L[i].cut ? 1 : 0; q.fl[0] = 0.10 + 0.03 * Math.sin(t * 2.1) + c * 0.16 * Math.sin(t * 7); q.fl[1] = 0.10 + 0.03 * Math.sin(t * 2.1 + 0.4) + c * 0.16 * Math.sin(t * 7 + 0.7); q.ta = 0.06 * Math.sin(t * 1.3); L.setKite(q, i + 1); L.kites[i + 1].forEach(function (r) { r.nk = 0.45; }); });
      if (P.guard) { reel.roll = R.spin; L.setOne('stand', stand); L.setOne('reel', reel); L.one.reel.nk = 0.3; Y.on = Y.al > 0.02; Y.tick(dt); } else { L.setOne('stand', null); L.setOne('reel', null); Y.on = false; }
      var k = P.kake, q; if (!k || k === 'foot' && !P.lead) { L.setOne('kake', null); P.kp = null; return; } if (k === 'foot') { var z = (o.k || 1.5); q = foot; q.x = o.x - Math.sin(o.yaw) * 0.16 * z; q.y = o.y - 0.30 * z; q.z = o.z - Math.cos(o.yaw) * 0.16 * z; q.yaw = o.yaw; q.pit = 0; q.k = 0.55; q.roll = 0; } else if (k === 'hand') { q = hand; var g = GS.kurenai, r = P.reach[0], sd = r && r.side || (g.hs2 === 'L' ? 'R' : 'L'), m = g.hand(sd) || g.hip; q.x = m[0]; q.y = m[1] + 0.05; q.z = m[2]; q.yaw = g.yaw; q.k = 0.24; } else q = k; L.setOne('kake', q); L.one.kake.nk = 0; P.kp = [q.x, q.y, q.z]; P.kk = q.k || 1;
    }
    P.step = function (dt) { kite(dt); lead(dt); girls(dt); birds(dt); props(dt); };

    // ---------- 光：かけらの かがやき・兵の胸の火・消えていく光 ----------
    var GOLD = [1.0, 0.84, 0.42], WH = [1, 0.98, 0.90], LAV = [0.74, 0.66, 1.0]; P.life = function (SPP, t, eye) {
      var p = P.kp, d, r, a; if (p && P.glint > 0.01) { d = Math.hypot(p[0] - eye[0], p[1] - eye[1], p[2] - eye[2]); r = (0.26 + 0.24 * sm(3, 22, d) + d * 0.012) * (0.55 + 0.45 * Math.min(1, P.kk || 1)) * P.gs; a = P.glint; SPP.sheet(0, p[0], p[1], p[2], r * 2.6, r * 2.6, GOLD, 0.55 * a, 0, 0, 0, 1.3); SPP.sheet(2, p[0], p[1], p[2], r * (1.5 + 0.35 * Math.sin(t * 5)), r * (2.3 + 0.5 * Math.sin(t * 5)), WH, 0.95 * a, 0.10 * Math.sin(t * 1.7), 0, 0, 1.9); if (d < 60) for (var i = 0; i < 7; i++) { var u = (t * 0.55 + i / 7) % 1, w = i * 2.4 + t; SPP.sheet(2, p[0] + Math.sin(w) * r * (0.4 + u), p[1] - u * r * 1.6, p[2] + Math.cos(w) * r * (0.4 + u), 0.10 * r, 0.16 * r, GOLD, (1 - u) * 0.8 * a, 0, 0, 0, 1.5); } }
      if (Y.on && Y.chest && Y.fire > 0.05) { d = Math.hypot(Y.x - eye[0], Y.y - eye[1], Y.z - eye[2]); if (d < 160) SPP.sheet(0, Y.chest[0], Y.chest[1], Y.chest[2], 0.55, 0.55, [1.0, 0.46, 0.18], 0.35 * Y.fire * Y.al, 0, 0, 0, 1.2); }
      // 兵が光になっていく：下から上へ、金の粒がのぼる
      if (Y.on && Y.al < 0.98) { var g = 1 - Y.al, n = 70, j, h, x, z; for (j = 0; j < n; j++) { u = (j * 0.618 + t * (0.20 + 0.16 * S.hash(j))) % 1; h = S.hash(j + 7) * 1.7; x = (S.hash(j + 30) - 0.5) * 0.7; z = (S.hash(j + 60) - 0.5) * 0.7; a = Math.sin(PI * u) * sm(0, 0.25, g) * (1 - sm(0.92, 1, g) * 0.6); SPP.sheet(2, Y.x + x * (1 + u) + Math.sin(t + j) * 0.2 * u, Y.y + h + u * 2.8, Y.z + z * (1 + u), 0.07, 0.11, j % 5 < 3 ? GOLD : LAV, a, 0, 0, 0, 1.7); } }
    };
    return P;
  };
})(typeof window !== 'undefined' ? window : globalThis);

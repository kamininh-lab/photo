// 第6章 第3話「城山」：走りの決まり。速さ・ハンドル・ジャンプ・着地・熱・入れかわり・昨日の影・伝令。画面には触らない（Node でも動く）
//   R = UP.newRace({ run, s, hard }) → R.step(dt, { x 右＋, y 前へ伏せる＋／体を起こす−, tb ターボ, sw 入れかわる })。R.ev に、起きた事 [{ k 名前, … }] がたまる
//   主人公の 2 台は、1 つの「すじ」（R.P）を走る。前の 1 台がすじの先頭、もう 1 台は GAP m うしろの、同じ道すじを走る（R.pose(0 紅 / 1 蒼)）
//   向き：s 道のり・d まん中から右へ・y 高さ・p 前後のかたむき（前が上がると ＋）・K 曲がり（左へ＋）
(function (G) {
  'use strict';
  var UP = G.UP, C = UP.CO, cl = UP.cl, sm = UP.sm, lerp = UP.lerp, GR = 17, GAP = 3.15, TOP = 48.5;
  // 二人の違い：al 曲がり角で たえられる強さ・tv ターボの速さ・ht ターボの熱・ok 着地のゆるさ・lat 横の速さ・ac 出足
  var WHO = [{ al: 16.0, tv: 10.5, ht: 0.33, ok: 1, lat: 8.2, ac: 15 }, { al: 23.0, tv: 6.5, ht: 0.235, ok: 1.28, lat: 8.8, ac: 11 }];
  function rng(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function body(s, d) { return { s: s, d: d || 0, v: 0, vd: 0, y: C.gy(s, d || 0), vy: 0, p: 0, vp: 0, air: false, at: 0, top: 0, wob: 0, bst: 0, bT: 0, lean: 0, st: 'run', sT: 0, inv: 0, m: 0, whl: 0, nami: 0, k: 0 }; }
  var slope = C.slope;
  C.GAP = GAP;

  // ================= 1 台ぶんの、1 こまの動き =================
  //   c = { x, y, tb }、q = 乗る人の数（WHO の形）、o = { v 速さの めやす, soft 転ばない }。起きた事を b.ev に入れる
  function step(b, c, q, o, dt) {
    var e = b.ev, s = b.s, k = C.k(s), ak = Math.abs(k), rd = (C.y0(s + 3) - C.y0(s - 3)) / 6, su = b.air ? null : C.surf(s, b.d), vt, a, i, L, nk = 0, lim, x = c.x || 0;
    b.k = k; for (i = 0; i <= 16; i += 4) nk = Math.max(nk, Math.abs(C.k(s + i))); b.sf = su ? su.k : ''; if (b.inv > 0) b.inv -= dt; if (b.wob > 0) b.wob = Math.max(0, b.wob - dt); if (b.bT > 0) { b.bT -= dt; if (b.bT <= 0) b.bst = 0; }
    // ---- 前へ ----
    if (b.st === 'fall') { b.sT -= dt; b.v += (0 - b.v) * (1 - Math.exp(-dt * 2.6)); b.vd *= Math.exp(-dt * 3); if (b.sT <= 0) { b.st = 'run'; b.v = 6; b.inv = 1.6; b.p = Math.atan(rd); b.vp = 0; e.push({ k: 'back' }); } }
    else {
      vt = o.v + (c.tb ? q.tv : 0) + (b.bT > 0 ? b.bst * Math.min(1, b.bT * 2.2) : 0) - rd * 15; lim = Math.sqrt(q.al / Math.max(nk, 1e-3)) * (c.tb ? 1.16 : 1); b.hot = lim < vt; vt = Math.min(vt, lim, TOP); if (su && su.k === 'hai') vt *= 0.70; if (b.wob > 0) vt *= 0.80; if (o.cap !== undefined) vt = Math.min(vt, o.cap); if (o.pace !== undefined) vt = o.pace;
      if (b.air) a = c.tb ? 1.5 : -0.6; else a = b.v < vt ? (c.tb || b.bT > 0 ? q.ac + 6 : q.ac * 0.62) * cl((vt - b.v) / 2.2, 0, 1) : -Math.min(17, (b.v - vt) * 2.2); b.v = cl(b.v + a * dt, 2, TOP + 3);
    }
    // ---- 横へ ----
    var kd = 1 + k * b.d, ds = b.v * dt / cl(kd, 0.55, 1.6), tx, w = C.w(s) - 0.42, gp = b.air ? 1.9 : su && su.k === 'hai' ? 1.7 : b.wob > 0 ? 3 : 9.5, push;
    if (b.st === 'fall') tx = b.vd; else if (Math.abs(x) > 0.08) tx = x * q.lat * cl(b.v / 9, 0.3, 1.08) * (b.air ? 0.62 : 1); else tx = o.lane === false ? 0 : lane(b, o) * (b.air ? 0.35 : 1); b.vd += (tx - b.vd) * (1 - Math.exp(-dt * gp));
    push = b.v * b.v * ak / q.al; if (!b.air && push > 0.86 && !o.rail) b.vd += Math.sign(k) * (push - 0.86) * 15 * dt * (su && su.k === 'hai' ? 2 : 1); if (b.air && !o.rail) b.vd += k * b.v * b.v * 0.42 * dt;
    b.d += b.vd * dt; b.rub = 0; if (Math.abs(b.d) > w) { b.d = cl(b.d, -w, w); if (Math.abs(b.vd) > 1.2 && !b.air && b.st === 'run') { b.v -= Math.min(9 * dt * (1 + Math.abs(b.vd) * 0.3), b.v * 0.5); b.rub = Math.sign(b.d); } b.vd *= -0.12; }
    b.s = Math.min(s + ds, C.N - 3);
    // ---- 上下 ----
    var y0 = b.y, G1 = C.gy(b.s, b.d, b.y), nm = null, j; L = C.here(b.s); for (i = 0; i < L.length; i++) { j = L[i]; if (j.k === 'nami' && b.s > j.s0 && b.s < j.s1 && b.d > j.d0 && b.d < j.d1) nm = j; }
    if (!b.air) {
      if (nm) { // こまかい しわ：前輪をうかせると すべるように こえる。そのままだと、はねて おそくなる
        var bs = C.y(b.s, b.d), ok = b.p > Math.atan(rd) + 0.13; G1 = bs + nm.h * (ok ? 0.92 : 0.5) + (G1 - bs - nm.h * 0.5) * (ok ? 0.12 : 0.55); if (!b.nami) { b.nami = 1; e.push({ k: 'nami', ok: ok }); } if (!ok && b.st === 'run') { b.v -= b.v * 0.42 * dt; b.sh = 1; } if (ok) b.nmOk = (b.nmOk || 0) + ds; b.y += (G1 - b.y) * (1 - Math.exp(-dt * 24)); b.vy = b.v * rd; }
      else {
        if (b.nami) { if (b.nmOk > 11) e.push({ k: 'suri' }); b.nami = 0; b.nmOk = 0; b.y = Math.max(b.y, G1); }
        var ball = b.y + b.vy * dt - 0.5 * GR * dt * dt; if (G1 < ball - (b.st === 'run' ? 0.010 : 0.12)) { // 道が、体より早く さがる → うく
          b.air = true; b.at = 0; b.y0 = b.y; b.top = 0; b.m0 = b.vy / Math.max(6, b.v); var pop = c.y < -0.3 ? 1 : 0; if (b.st === 'run' && b.vy - b.v * rd > 1.6) { b.vy += 0.55 * pop; b.vp = 0.10 + 0.034 * (b.vy - b.v * rd) + 0.22 * pop; e.push({ k: 'jump', vy: b.vy - b.v * rd, pop: pop }); } b.vy -= GR * dt; b.y = ball; }
        else { var vg = (G1 - y0) / dt; if (vg - b.vy > 26) { b.hit = vg; vg = b.vy + 26; } b.vy += (vg - b.vy) * Math.min(1, dt * 34); b.y = G1; } }
    } else {
      b.at += dt; var up = cl(b.p - Math.atan(b.vy / Math.max(8, b.v)) * 0.5, -0.6, 0.7), g = GR * (1 - 0.16 * Math.max(0, up) / 0.7 + 0.30 * Math.max(0, -up) / 0.6); b.vy -= g * dt; b.y += b.vy * dt; b.top = Math.max(b.top, b.y - G1); if (b.y <= G1) { if (b.st === 'fall') { b.air = false; b.y = G1; b.vy = 0; } else land(b, q, o, G1); }
    }
    // ---- 前後のかたむき ----（手をはなしていると、頭は とぶ弧に ゆっくり ついていく。そのまま着くと「まあまあ」、自分で合わせると「ぴたり」になる速さ）
    var gd = Math.atan(slope(b.s, b.d, b.y)), t; if (b.st === 'fall') { b.p += b.vp * dt; b.vp *= Math.exp(-dt * 2); }
    else if (b.air) { if (o.auto || o.soft) { t = (Math.atan(rd) + 0.03 - b.p) * 2.6; if (Math.abs(c.y || 0) > 0.12) t = -c.y * 2.0; } else t = Math.abs(c.y || 0) > 0.12 ? -c.y * 2.35 : (Math.atan(b.vy / Math.max(8, b.v)) - b.p) * 0.6; b.vp += (t - b.vp) * (1 - Math.exp(-dt * (Math.abs(c.y || 0) > 0.12 ? 11 : o.auto || o.soft ? 10 : 2.2))); b.p = cl(b.p + b.vp * dt, -1.25, 1.35); }
    else { t = c.y < -0.25 ? 0.42 * Math.min(1, -c.y) * (b.v > 8 ? 1 : 0) : c.y > 0.25 ? -0.02 : 0; b.whl += (t - b.whl) * (1 - Math.exp(-dt * (t > b.whl ? 6.5 : 9))); if (nm && !(b.whl > 0.1)) gd += 0.10 * Math.cos((b.s - nm.s0) * 2 * Math.PI / nm.p); b.vp = 0; b.p += (gd + b.whl - b.p) * (1 - Math.exp(-dt * 26)); }
    // 体のかたむき（右へ＋）
    t = b.air ? b.vd * 0.05 : cl(-Math.atan(b.v * b.v * k / 15) * 0.80 + b.vd * 0.055, -0.86, 0.86); b.lean += (t - b.lean) * (1 - Math.exp(-dt * 8)); if (b.sh > 0) b.sh = Math.max(0, b.sh - dt * 3);
  }
  // 何も押していないとき、いちばん近い車線へ そっと寄る（わだちの上にいるときは、わだちへ）
  function lane(b, o) { var r = C.rut(b.s), l = C.lane(b.s), n, t; if (Math.abs(b.d - r) < 0.62) t = r; else { n = cl(Math.round(b.d / l - 0.5) + 0.5, -1.5, 1.5) * l; t = n; } b.rut = Math.abs(b.d - r) < 0.42; return cl((t - b.d) * 1.9, -1.8, 1.8) + (b.rut ? (C.rut(b.s + 2) - r) / 2 * b.v : 0); }
  // 着地：バイクのかたむきと、道のかたむきのちがいで決まる
  function land(b, q, o, G1) {
    var late = b.sw && b.sw.air && b.sw.t < 0.86; b.x1 = 0;
    var m = slope(b.s, b.d, G1 + 0.05), D = b.p - Math.atan(m), vi = b.v * m - b.vy, k = q.ok * (o.soft ? 1.5 : 1), big = b.at > 0.34 || b.top > 0.7, r = D > -0.15 * k && D < 0.21 * k ? 'pita' : D > -0.36 * k && D < 0.46 * k ? 'ok' : D > -0.66 * k && D < 0.92 * k || o.soft || o.auto || !big ? 'ara' : 'fall'; if (late && r !== 'fall') { r = 'ara'; big = true; b.bT = 0; b.sw.air = false; b.sw.fy = 1; } b.air = false; b.y = G1; b.vy = b.v * m; b.whl = Math.max(0, D * 0.4); b.imp = cl(vi / 14, 0, 1.4);
    if (!big) { if (r === 'ara') b.v *= 0.93; b.ev.push({ k: 'ton', imp: b.imp }); return; } b.last = { r: r, D: D, at: b.at, top: b.top }; b.ev.push({ k: 'land', r: r, D: D, at: b.at, top: b.top, imp: b.imp, late: !!late });
    if (r === 'pita') { b.bst = Math.max(b.bT > 0 ? b.bst : 0, 4.6 + 0.7 * Math.min(6, b.ren || 0)); b.bT = Math.max(b.bT, 1.0); b.ren = (b.ren || 0) + 1; } else { b.ren = 0; if (r === 'ok') b.v *= 0.965; else if (r === 'ara') { b.v *= 0.74; b.wob = 0.55; } else fall(b, D > 0 ? 'back' : 'front'); }
    if (b.zan && r !== 'fall' && r !== 'ara') { b.bst = Math.max(b.bst, b.zan * (r === 'pita' ? 1.15 : 1)); b.bT = Math.max(b.bT, 1.7); b.v += 2.5; } b.zan = 0;      // 紅蒼交錯の いきおいは、着地で はじける
  }
  function fall(b, why) { if (b.st === 'fall' || b.inv > 0) return false; var g = C.gy(b.s, b.d, b.y); b.st = 'fall'; b.sT = 1.45; if (!b.air || b.y < g + 0.2) { b.air = false; b.y = g; } b.vp = why === 'front' ? -4.5 : why === 'back' ? 3.2 : 0; b.fallK = why; b.bT = 0; b.ev.push({ k: 'fall', why: why }); return true; }

  // ================= レース =================
  UP.newRace = function (o) {
    o = o || {}; var rnd = rng(o.seed || 7), R = { t: 0, run: o.run || 1, ev: [], P: null, E: [], T: null, hard: o.hard || 0, mode: 'chase', gap: 0, far: 0, n: { pita: 0, cross: 0, haji: 0, fall: 0, over: 0, suri: 0, sw: 0, mizu: 0 }, kt: {}, id: 0, end: false, gust: 0, soft: !!o.soft, ln: o.v || (o.s || 0) > 20 ? 0 : 1, gf: 1, fl: null }, P, tr = [];
    C.run = R.run; C.GIM[R.run].forEach(function (g) { g.t = g.big && g.s0 > (o.s || 0) + 70 && !o.flat ? -1 : 9; g.up = g.t < 0 ? 0 : 1; }); P = R.P = body(o.s || 0, o.d || 0); P.f = o.f || 0; P.h = [0.12, 0.12]; P.tm = 0; P.sw = null; P.cd = 0; P.over = -1; P.ram = 0; P.ev = []; P.tail = 0;
    // 伝令：いつも先を走る。はじめの間は、周ごとに決める
    var T = R.T = body((o.s || 0) + (o.gap === undefined ? 60 : o.gap), 0); T.ev = []; T.h = 0.3; T.on = o.gap !== null; if (T.on) R.gap = o.gap === undefined ? 60 : o.gap; T.sl = 0; T.c = { x: 0, y: 0, tb: false }; T.dt = 0; T.w = 0;
    var AI = { al: 30, tv: 8, ht: 0, ok: 9, lat: 7, ac: 18 };
    R.fall = function (w) { return fall(P, w || 'side'); };

    // 追う・守るときの、伝令の速さ
    function wantGap(s) { return R.run === 1 ? (s < 1450 ? lerp(120, 62, sm(100, 1450, s)) : lerp(62, 26, sm(1450, 2500, s))) : lerp(105, 9, sm(60, 2060, s)); }
    function messenger(dt) {
      if (!T.on) return; var g = T.s - P.s, w = wantGap(P.s), v = C.vmax(T.s), c = T.c, f, bl, t; R.gap = g; if (T.sl > 0) T.sl -= dt; T.w += dt;
      if (R.mode === 'guard') { v = 25.5; T.dt -= dt; if (T.dt <= 0) { T.dt = 2.6 + rnd() * 1.6; t = [-1.5, -0.5, 0.5, 1.5][rnd() * 4 | 0]; if (Math.abs(t * C.lane(T.s) - T.d) < 1) t = -t; T.go = t * C.lane(T.s); T.sg = 0.55; } if (T.sg > 0) T.sg -= dt; }
      else { f = g > w ? lerp(1, R.soft ? 0.88 : 1, sm(w, w + 90, g)) : lerp(1.20, 1, sm(w - 26, w, g)); if (R.soft) f *= g > w ? 0.94 : 1; v = v * f - (T.sl > 0 ? 5 : 0); t = Math.max(7.5, w * 0.5); T.esc = g < t + 2 ? 1 : 0; if (g < t) v = Math.max(v, P.v + (t - g) * 1.1); T.go = C.rut(T.s + 9); }
      bl = C.block(T.s, T.go, 34, 1.0); t = bl ? bl.d + (T.go >= bl.d ? 1 : -1) * (bl.a + 1.5) : T.go; if (bl && Math.abs(t) > C.w(T.s) - 0.8) t = bl.d - (t > 0 ? 1 : -1) * (bl.a + 1.5); c.x = T.sg > 0 && !bl ? 0 : cl((t - T.d) * 0.55 + (R.mode === 'guard' ? 0 : (C.rut(T.s + 3) - C.rut(T.s)) / 3 * T.v / 7), -1, 1); c.y = 0; c.tb = false; if (T.stop) v = T.stop.v; step(T, c, AI, { v: v, auto: 1, soft: 1, rail: 1, pace: v + (T.stop ? 0 : -(C.y0(T.s + 3) - C.y0(T.s - 3)) / 6 * 12) }, dt); T.ev.length = 0;
      if (R.mode === 'chase' && !T.stop) { t = Math.max(7.5, w * 0.5); g = T.s - P.s; if (g < t) T.s += Math.min(9, t - g) * 1.6 * dt; if (T.s < P.s + 5) T.s = P.s + 5; T.s = Math.min(C.N - 3, T.s); }      // どんなに速くても、追いこせない（とどくのは、二周めの橋の手前から）
    }
    // 昨日の影：伝令が、前に走った時の姿。追いこすと ほどけて、伝令に近づく
    R.spawn = function (a, d, kind) { var s = P.s + a, e = body(s, d === undefined ? C.rut(s) : d); e.v = C.vmax(s) * 0.9; e.id = ++R.id; e.ev = []; e.kind = kind || 0; e.al = 0; e.c = { x: 0, y: 0, tb: false }; e.go = e.d; e.th = 1 + rnd() * 1.5; e.w = 0; e.no = 1 + (rnd() * 300 | 0); e.on = true; e.atk = 0; e.vf = 0.80 + 0.06 * rnd(); R.E.push(e); return e; };
    function ghosts(dt) {
      for (var i = R.E.length - 1; i >= 0; i--) {
        var e = R.E[i], a = e.s - P.s, c = e.c, v, bl, t; if (!e.on) { e.al -= dt * 1.6; e.s += e.v * dt * 0.6; e.y = Math.max(e.y, C.gy(e.s, e.d)); e.w += dt; if (e.al <= 0) R.E.splice(i, 1); continue; } e.al = Math.min(1, e.al + dt * 1.6); e.th -= dt; e.w += dt; v = C.vmax(e.s) * e.vf * (a > 70 ? 0.8 : a < -6 ? 0.98 : 1);
        // となりへ寄せてくる：光って（0.55 秒）から、寄る
        if (e.kind > 0 && e.th < 0 && Math.abs(a) < 7 && Math.abs(e.d - P.d) < 3.4 && !e.air && !P.air && e.atk <= 0) { e.atk = 1.25; e.go = P.d; e.th = 2.4 + rnd() * 1.5; R.ev.push({ k: 'nerai', e: e }); } if (e.atk > 0) { e.atk -= dt; if (e.atk > 0.70) e.go = e.d; else e.go = P.d; if (e.atk <= 0) e.go = cl(e.d, -4, 4); }
        else if (e.th < -0.4) { e.th = 1.6 + rnd() * 1.8; e.go = cl(e.d + (rnd() < 0.5 ? -1 : 1) * C.lane(e.s), -1.5 * C.lane(e.s), 1.5 * C.lane(e.s)); if (rnd() < 0.55) e.go = C.rut(e.s + 12); }
        bl = C.block(e.s, e.go, 30, 0.9); t = bl ? bl.d + (e.go >= bl.d ? 1 : -1) * (bl.a + 1.4) : e.go; if (Math.abs(t) > C.w(e.s) - 0.7) t = -Math.sign(t) * (C.w(e.s) - 0.9); c.x = cl((t - e.d) * (e.atk > 0 ? 0.9 : 0.5), -1, 1); step(e, c, AI, { v: v, auto: 1, soft: 1, rail: 1 }, dt); e.ev.length = 0; if (a < -16 || a > 170) { e.on = false; if (a < -16) R.ev.push({ k: 'nuku', e: e }), T.sl = Math.max(T.sl, 0) + 0.9; }
      }
    }
    function burst(e, how) { e.on = false; R.n.haji++; T.sl = Math.max(T.sl, 0) + 1.6; P.tm = Math.min(1, P.tm + 0.25); R.ev.push({ k: 'haji', e: e, how: how }); }
    function meet(dt) { // ぶつかり：前輪がうしろに当たると こちらが、横から切りこむと むこうが たおれる
      if (P.st !== 'run' || P.sw && P.sw.air) return; for (var i = 0; i < R.E.length; i++) {
        var e = R.E[i]; if (!e.on || e.al < 0.5) continue; var a = e.s - P.s, d = e.d - P.d, y = e.y - P.y, rv = P.v - e.v; if (Math.abs(d) > 0.95 || a > 2.0 || a < -GAP - 1.6) continue;
        if (P.air && P.vy < 0 && y < -0.35 && y > -1.75 && Math.abs(a) < 1.5) { P.vy = 6.2; P.at = 0.2; P.y0 = P.y; burst(e, 'fumi'); continue; } if (Math.abs(y) > 0.85) continue;
        if (Math.abs(P.vd) > 1.7 && Math.sign(P.vd) === Math.sign(d || P.vd) && Math.abs(a) < 1.5) { if (P.f === 0) { burst(e, 'ate'); P.vd *= -0.25; } else { e.d += Math.sign(d || 1) * 0.5; e.vd += Math.sign(d || 1) * 7; e.atk = 0; e.go = cl(e.d + Math.sign(d || 1) * 3, -5, 5); P.vd *= 0.3; if (e.hitT > R.t - 1.2) burst(e, 'ate'); else R.ev.push({ k: 'osu', e: e }); e.hitT = R.t; } continue; }
        if (a < -0.9 && Math.abs(P.vd) > 0.7 && Math.abs(d) < 0.85) { burst(e, 'kiri'); continue; }      // 前へ切りこんだ
        if (a > 0.55 && Math.abs(d) < 0.62 && rv > 0.3) { if (P.inv > 0) continue; if (rv > 13 && !R.soft) fall(P, 'front'); else { P.v = Math.max(8, e.v - 3); P.wob = 0.7; P.inv = 0.7; P.h[P.f] = Math.min(0.98, P.h[P.f] + 0.06); R.ev.push({ k: 'tsuku', e: e }); } continue; }
        if (Math.abs(a) < 1.5 && e.atk > 0 && Math.abs(e.vd) > 1.2 && P.inv <= 0) { P.vd += Math.sign(-d || 1) * 6.5; P.wob = 0.55; P.v *= 0.90; P.inv = 0.8; e.atk = 0; e.vd *= -0.4; R.ev.push({ k: 'osare', e: e }); }
      } }
    function cars() { // 止まった車：横は はじかれ、正面は たおれる。屋根より上なら、のれる
      if (P.st !== 'run') return; var L = C.here(P.s + 1.0), i, o; for (i = 0; i < L.length; i++) { o = L[i]; if (o.k !== 'kuruma') continue; var y = P.y - C.y(P.s, P.d), a = P.s + 0.9 - o.s0, dd = P.d - o.d, w = o.a + 0.36; if (a < 0 || P.s - 0.5 > o.s1 || Math.abs(dd) > w || y > o.h - 0.5) continue; if (Math.abs(dd) > o.a - 0.12 || P.inv > 0) { P.d = o.d + (dd >= 0 ? 1 : -1) * (w + 0.02); P.vd = (dd >= 0 ? 1 : -1) * 2.2; if (P.inv <= 0) { P.v *= 0.86; P.wob = 0.4; P.inv = 0.5; R.ev.push({ k: 'kasuru', o: o }); } } else { P.s = o.s0 - 1.0; P.v = 4; fall(P, 'front'); R.ev.push({ k: 'shomen', o: o }); } } }

    // しわは、伝令が走りぬけた うしろで めくれ上がる（追いつきかけているときは、目の前で）
    function peel(dt) { var L = C.GIM[R.run], ah = R.run === 1 ? 104 : 74, i, g; for (i = 0; i < L.length; i++) { g = L[i]; if (!g.big || g.t > 2 || g.s0 > P.s + 330) continue; if (g.t < 0) { if (g.s0 < P.s + ah || T.on && R.mode === 'chase' && T.s > g.s1 + 2 && g.s0 < P.s + 230) { g.t = 0; R.ev.push({ k: 'meku', o: g }); } else continue; } g.t += dt; g.up = g.t > 1.4 ? 1 : cl(1 - Math.exp(-g.t * 5.2) * Math.cos(g.t * 9.5), 0, 1.16); if (g.t > 1.4) g.t = 9; } }
    // 熱：前は ターボと風で上がり、うしろは さめる
    function heat(c, dt) {
      var f = P.f, b = 1 - f, h = P.h, q = WHO[f], su = P.sf, tail = 0, i, e; for (i = 0; i < R.E.length; i++) { e = R.E[i]; if (e.on && e.s - P.s > 1.8 && e.s - P.s < 11 && Math.abs(e.d - P.d) < 0.9) tail = 1; } if (R.mode !== 'guard' && T.on && T.s - P.s > 1.8 && T.s - P.s < 12 && Math.abs(T.d - P.d) < 0.9) tail = 1; P.tail += (tail - P.tail) * (1 - Math.exp(-dt * 5));
      var up = P.over >= 0 ? 0 : (c.tb ? q.ht : 0) + (P.v > 14 ? 0.016 : 0) + (su === 'hai' ? 0.10 : 0) - P.tail * 0.07 - (c.tb || P.tail > 0.5 ? 0 : 0.050) + (R.mode === 'guard' ? 0.085 + 0.16 * R.gust : 0) - (P.rut && !c.tb ? 0.02 : 0); if (P.over >= 0) up = -0.36; h[f] = Math.max(0, h[f] + up * dt); h[b] = Math.max(0, h[b] - 0.25 * dt);
      if (su === 'mizu') { if (!P.wet) { P.wet = 1; R.n.mizu++; h[f] = Math.max(0, h[f] - 0.45); h[b] = Math.max(0, h[b] - 0.45); if (P.over >= 0) P.over = -1; R.ev.push({ k: 'mizu' }); } } else if (P.wet && !P.air) P.wet = 0;
      if (h[f] >= 1 && P.over < 0 && P.st === 'run') { h[f] = 1; P.over = f; P.v *= 0.58; P.bT = 0; P.ren = 0; R.n.over++; R.ev.push({ k: 'over', f: f }); } if (P.over >= 0 && h[P.over] < 0.30) { R.ev.push({ k: 'cool', f: P.over }); P.over = -1; } if (P.st === 'run' && !P.sw) P.tm = Math.min(1, P.tm + dt * (0.115 + 0.10 * P.tail)); }
    // 入れかわる：うしろの一台が、風のかげから 飛びだす。空中なら 紅蒼交錯
    function swap() {
      if (P.sw || P.cd > 0 || P.st !== 'run') return; var y = P.y - C.gy(P.s, P.d), air = P.air && P.at > 0.08 && (y > 0.55 || P.vy > 2.5), t = P.tm; if (P.air && (!air || P.x1)) return; if (air) P.x1 = 1; P.sw = { t: 0, D: air ? 0.62 : 0.50, air: air, from: P.f, side: P.d > 0 ? -1 : 1, tm: t, over: P.over, hot: P.over >= 0 }; P.f = 1 - P.f; P.over = P.over === P.f ? P.over : -1; P.cd = 0.62; R.n.sw++; P.tm = 0; if (air) { P.h[0] = Math.max(0, P.h[0] - 0.30); P.h[1] = Math.max(0, P.h[1] - 0.30); P.zan = 9 + 5 * t; P.v += 1.5; P.vy = Math.max(P.vy, 0.5) + 1.2; R.n.cross++; R.ev.push({ k: 'cross', tm: t }); } else { if (P.sw.hot) t = 0; P.bst = 1.0 + 10 * t * t; P.bT = 0.6 + 1.0 * t; R.ev.push({ k: 'swap', tm: t }); } }

    R.step = function (dt, c) {
      if (R.end) return; c = c || {}; R.t += dt; var q = WHO[P.f], i, L, vm = C.vmax(P.s), op = { v: vm, soft: R.soft }, tb = !!c.tb && P.over < 0 && P.st === 'run'; if (P.cd > 0) P.cd -= dt; if (c.sw) swap(); P.tb = tb;
      if (P.over >= 0) op.cap = 9.5; if (P.tail > 0.3) op.v += 2.2 * P.tail; if (R.mode === 'guard') { var g = P.s - T.s; op.pace = T.v + cl((6.4 - g) * 1.1, -5, 5) + (P.bT > 0 ? 1.5 : 0); if (P.over >= 0) op.pace = Math.min(op.pace, T.v - 5); } if (R.cap !== undefined) op.cap = R.cap;
      step(P, { x: c.x, y: c.y, tb: tb }, q, op, dt); if (P.sw) { P.sw.t += dt / P.sw.D; if (P.sw.fy) P.sw.fy = Math.max(0, P.sw.fy - dt * 6); if (P.sw.t >= 1) P.sw = null; } if (R.ln > 0) R.ln = Math.max(0, R.ln - dt / 1.5); R.gf += ((P.st === 'fall' ? 0.75 : 1) - R.gf) * (1 - Math.exp(-dt * 5)); if (P.st === 'fall' && !R.fl) { i = past(GAP * R.gf); if (i[5]) R.fl = { y: i[2], v: i[6] }; } if (R.fl) { R.fl.v -= GR * dt; R.fl.y += R.fl.v * dt; }
      peel(dt); messenger(dt); ghosts(dt); meet(dt); cars(); heat({ tb: tb }, dt); if (R.mode === 'guard') guard(dt);
      // 切手
      C.KITTE.forEach(function (k, i) { if (k[0] !== R.run || R.kt[i]) return; if (Math.abs(P.s - k[1]) < 1.6 && Math.abs(P.d - k[2]) < 1.35 && Math.abs(P.y + 0.8 - C.y(k[1], k[2]) - k[3]) < 1.55) { R.kt[i] = 1; R.ev.push({ k: 'kitte', i: i }); } });
      L = P.ev.splice(0); for (i = 0; i < L.length; i++) { var e = L[i]; if (e.k === 'land') { if (e.r === 'pita') { R.n.pita++; P.h[P.f] = Math.max(0, P.h[P.f] - 0.10); P.tm = Math.min(1, P.tm + 0.15); } } else if (e.k === 'fall') { R.n.fall++; P.tm = 0; } else if (e.k === 'suri') { R.n.suri++; P.tm = Math.min(1, P.tm + 0.2); } R.ev.push(e); }
      tr.push([P.s, P.d, P.y, P.p, P.lean, P.air ? 1 : 0, P.vy, P.st === 'fall' ? 1 : 0]); if (tr.length > 260) tr.splice(0, 80);
    };
    // 守る場面：伝令の熱。二人が前の風をうけている間は、さめる
    R.guard = function () { R.mode = 'guard'; T.h = 0.42; T.dt = 1.6; T.go = T.d; T.sg = 0; R.gT = 0; R.shield = 0; T.stop = null; };
    function guard(dt) { R.gT += dt; var g = P.s - T.s, on = P.st === 'run' && g > 0.6 && g < 14 && Math.abs(P.d - T.d) < 1.15 ? 1 : 0, w; R.shield += (on - R.shield) * (1 - Math.exp(-dt * 6)); w = (R.gT % 9.5) - 5.2; R.gust = sm(0, 0.6, w) * (1 - sm(2.7, 3.4, w)); if (w > -1.1 && w - dt <= -1.1) R.ev.push({ k: 'kaze' }); T.h = Math.max(0.05, T.h + dt * (on ? -0.055 : (0.082 + 0.10 * R.gust) * (R.soft ? 0.6 : 1))); if (T.h >= 1) { T.h = 1; if (!T.dead) { T.dead = true; R.ev.push({ k: 'tomaru' }); } } }

    // ---------- 2 台の、いまの場所と姿 ----------
    function past(b) { var s = P.s - b, i = tr.length - 1, a, c, t; if (b <= 0.01) return [P.s, P.d, P.y, P.p, P.lean, P.air ? 1 : 0, P.vy, P.st === 'fall' ? 1 : 0]; while (i > 0 && tr[i][0] > s) i--; a = tr[i] || [P.s, P.d, P.y, P.p, P.lean]; c = tr[i + 1]; if (!c || a[0] > s) { var d = a[1], y = C.gy(s, d); return [s, d, y, Math.atan(slope(s, d, y)), a[4], 0, 0, 0]; } t = cl((s - a[0]) / (c[0] - a[0] || 1), 0, 1); return a.map(function (v, j) { return j === 5 || j === 7 ? v : v + (c[j] - v) * t; }); }
    R.pose = function (i, o) { // o = { s, d, y, p, lean, air, off うしろへ m }
      o = o || {}; var w = P.f === i ? 0 : 1, e = 0, a; if (P.sw) { e = P.sw.t * P.sw.t * (3 - 2 * P.sw.t); w = P.f === i ? 1 - e : e; } var ln = R.ln * R.ln * (3 - 2 * R.ln), b = GAP * w * R.gf * (1 - 0.92 * ln); a = past(b); o.s = a[0]; o.d = a[1] + ln * lerp(-0.85, 0.85, w); o.y = a[2]; o.p = a[3]; o.lean = a[4]; o.air = !!a[5]; o.vy = a[6]; o.w = w; o.fall = P.st === 'fall' && P.f === i; if (a[7] && w > 0.5) { o.p = Math.atan(slope(o.s, o.d, o.y)); o.lean = 0; } if (R.fl && w > 0.5) { if (!a[5]) R.fl = null; else if (R.fl.y < o.y) { o.y = Math.max(C.gy(o.s, o.d, R.fl.y), R.fl.y); if (o.y > R.fl.y) { o.air = false; o.p = Math.atan(slope(o.s, o.d, o.y)); } } } o.sw = 0;      // 空中で前の人がころぶと、うしろの人は 前へ進まないまま うく：高さだけは、自分の重さで落とす
      if (P.sw) { var n = Math.sin(Math.PI * P.sw.t), in_ = P.f === i; o.sw = in_ ? 1 : -1; o.swt = P.sw.t; o.d = cl(o.d + P.sw.side * n * (in_ ? 1.05 : -0.45), -C.w(o.s) + 0.4, C.w(o.s) - 0.4); if (P.sw.air || P.sw.fy) o.y += n * (in_ ? 1.35 : -0.10) * (P.sw.air ? 1 : P.sw.fy * P.sw.fy * (3 - 2 * P.sw.fy)); else if (P.sw.fy === undefined) o.lean += P.sw.side * (in_ ? 1 : -0.4) * Math.sin(2 * Math.PI * P.sw.t) * 0.42; } var g = C.gy(o.s, o.d, o.y); if (o.y < g) o.y = g; return o; };
    R.fore = function () { if (!P.air) return null; var s = P.s, y = P.y, vy = P.vy, v = P.v, t = 0, h = 1 / 30, g; while (t < 3) { t += h; s += v * h; vy -= GR * h; y += vy * h; g = C.gy(s, P.d, y); if (y <= g) return { s: s, y: g, m: slope(s, P.d, g + 0.05), t: t }; } return null; };
    // 合図を待つ間（のこり left 秒）：伝令は もう走っている。合図のときに、決めた間合いになる
    R.idle = function (left) { if (!T.on) return; if (!T.s1) { T.s1 = T.s; T.vw = Math.min(T.v, (T.s - P.s - 2.4) / 2.9); } T.s = T.s1 - T.vw * Math.max(0, left); T.d = C.rut(T.s); T.y = C.gy(T.s, T.d); T.p = Math.atan(slope(T.s, T.d)); R.gap = T.s - P.s; };
    R.reset = function () { tr.length = 0; }; P.v = o.v === undefined ? 0 : o.v; T.v = T.on ? C.vmax(T.s) : 0; R.WHO = WHO; return R;
  };
  UP.raceBody = body; UP.raceStep = step;
})(typeof window !== 'undefined' ? window : globalThis);

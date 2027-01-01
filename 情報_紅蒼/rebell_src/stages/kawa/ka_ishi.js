// 第6章 第4話「甲突川」：水切りの遊び。画面には触らない（Node でも動く。検査は kawa の自動の遊び手）
//   R = UP.newStone({ who, soft })  R.ready(pier, who) 投げる用意 → R.step(dt, { hold ため, x かじ −1〜1（+ が こちら岸＝画面の左）, k 紅を押した, a 蒼を押した })
//   起きた事は R.ev にたまる：throw skip cross lamp hit wave kui mid end sink land
//   決まり：水にふれる ちょうどに押すと、跳ねる。紅 = 高く長く（1.1 秒）、蒼 = 低く速く（0.56 秒）。押さないと、よわく跳ねて 遅くなり、やがて沈む
//   R.goalOn = 最後の区間（川原に着くと land）・R.far = 遠投（一つの石で、どこまでも）
//   紅と蒼を かわるがわる「ぴたり」で 4 回つなぐと「紅蒼交錯」：石が いきおいを取りもどす
(function (G) {
  'use strict';
  var UP = G.UP, KW = UP.KW, cl = UP.cl, sm = UP.sm, GR = 9.8;
  var C = UP.ISHI = { V: [30, 27, 23], VMAX: 38, VMIN: 14.5, UP: [5.35, 2.75], K: [[0.995, 0.93], [1.035, 0.97]], MISS: [0.8, 2.1], PITA: 0.065, OK: 0.14, LATE: 0.10, EARLY: 0.30, AX: 17, VX: 11, EDGE: 20.9, CHAIN: 4, R: 0.16 };
  // いまの高さ y・上への速さ vy から、水にふれるまでの秒
  UP.tl = function (y, vy) { var h = Math.max(0, y - 0.05); return (vy + Math.sqrt(vy * vy + 2 * GR * h)) / GR; };
  UP.newStone = function (o) {
    o = o || {}; var P = { st: 'wait', s: 0, d: KW.PD, y: 1, v: 0, vd: 0, vy: 0, n: 0, pita: 0, who: 0, ch: 0, last: -1, pt: 0, aim: 0, roll: 0, t: 0, at: 0, dist: 0 }, R = { P: P, ev: [], t: 0, soft: !!o.soft, ease: 1, pier: 0, lamps: KW.LA.map(function () { return 0; }), kui: KW.KUI.map(function () { return 0; }), stats: { stones: 0, pita: 0, ok: 0, skip: 0, cross: 0, lamps: 0, best: 0 }, freeze: 0 }, pr = null, late = null, mids = {};
    function ev(k, q) { q = q || {}; q.k = k; R.ev.push(q); }
    R.win = function () { return (R.soft ? 1.7 : 1) * R.ease; };      // 押せる間の広さ（しくじると すこしずつ広がる）
    R.tl = function () { return UP.tl(P.y, P.vy); };
    // つぎに 水にふれる所
    R.next = function () { var t = R.tl(); return { s: P.s + P.v * t, d: P.d + P.vd * t, t: t }; };
    R.pow = function () { return 1 - Math.abs(1 - P.pt % 2); };
    R.ready = function (i, who) { R.pier = i; var s = KW.PIER[i]; P.st = 'aim'; P.s = s; P.d = KW.PD; P.y = 1.25; P.v = P.vd = P.vy = 0; P.n = P.ch = 0; P.last = -1; P.pt = 0; P.aim = 0; P.who = who === undefined ? 1 - P.who : who; P.from = s; P.t = 0; P.hold = false; pr = late = null; mids = {}; R.ev.length = 0; };
    R.sec = function () { return KW.SEC[KW.sec(KW.PIER[R.pier])]; };
    function launch() { var g = Math.abs(R.pow() - 0.81), q = R.win(), r = g < 0.07 * q ? 0 : g < 0.2 * q ? 1 : 2; P.st = 'fly'; P.v = C.V[r]; P.vy = 0.6; P.vd = Math.tan(P.aim * 0.3 - 0.20) * P.v; P.y = 1.05; P.s += 0.9; P.d -= 0.4; P.at = 0; R.stats.stones++; R.t0 = R.t; ev('throw', { r: r, who: P.who }); }      // さん橋は こちら岸にあるので、まっすぐ = すこし川のまん中へ
    function sink(why, q) { if (P.st !== 'fly') return; P.st = 'sink'; P.t = 0; P.why = why; P.dist = P.s - P.from; R.stats.best = Math.max(R.stats.best, P.n); q = q || {}; q.why = why; ev('sink', q); }
    function skip(w, r) { // w だれ（−1 = 押さなかった）、r 'pita' 'ok' 'miss'
      var x = w < 0 ? null : C.K[w][r === 'pita' ? 0 : 1]; P.n++; R.stats.skip++; if (w < 0) { P.v *= C.MISS[0]; P.vy = C.MISS[1]; P.ch = 0; } else { P.v = Math.min(C.VMAX, P.v * x); P.vy = C.UP[w]; }
      var cross = false; if (r === 'pita') { P.pita++; R.stats.pita++; P.ch = P.last >= 0 && P.last !== w && P.ch > 0 ? P.ch + 1 : 1; if (P.ch >= C.CHAIN) { cross = true; P.ch = 0; P.v = Math.min(C.VMAX, P.v * 1.14); P.vy += w ? 0.3 : 1.1; R.stats.cross++; } } else { if (r === 'ok') R.stats.ok++; P.ch = 0; } P.last = w; P.at = 0;
      if (P.v < C.VMIN) { ev('skip', { who: w, r: r, n: P.n, dead: 1 }); sink('slow'); return; } ev('skip', { who: w, r: r, n: P.n, ch: P.ch, cross: cross }); if (cross) ev('cross'); }
    function grade(dt) { var q = R.win(); dt = Math.abs(dt); return dt < C.PITA * q ? 'pita' : dt < C.OK * q ? 'ok' : null; }
    function press(w) { // 水にふれるまでの 残りで、よしあしを決める
      if (late && P.t - late.t < C.LATE * R.win()) { var l = late; late = null; P.n--; R.stats.skip--; P.v = l.v; P.ch = l.ch; P.last = l.last; P.y = 0.05; skip(w, P.t - l.t < C.PITA * R.win() ? 'pita' : 'ok'); return; }
      if (pr) return; var t = R.tl(); if (t > C.EARLY) return; pr = { w: w, r: grade(t), t: t }; if (!pr.r) ev('early', { who: w }); }
    function land() { P.y = 0.05; var z = pr; pr = null; if (z && z.r) skip(z.w, z.r); else { late = z ? null : { t: P.t, v: P.v, ch: P.ch, last: P.last }; skip(-1, 'miss'); } }
    // 物に 当たったか
    function touch(s0) {
      var i, b, x, o, a, w; for (i = 0; i < KW.BR.length; i++) { b = KW.BR[i]; if (Math.abs(P.s - b.s) < 2.6) { for (a = 0, w = 99; a < 4; a++) { x = Math.abs(P.d - KW.ARCH[a]); if (x < w) { w = x; o = a; } } if (Math.hypot(w, Math.max(0, P.y - 0.1)) > KW.AR - 0.06) return ['ashi']; if (b.shut && b.shut.indexOf(o) >= 0) return ['futa']; } }
      for (i = 0; i < KW.OB.length; i++) { o = KW.OB[i]; if (Math.abs(P.s - o.s) > 12) continue; if (o.k === 2) { w = KW.wave(o, R.t); if (w.h > 0.1 && s0 <= w.s + 0.5 && P.s >= w.s - 0.5 && P.y < w.h * 0.92) return ['nami']; continue; } if (Math.abs(P.d - o.d) > o.w + 0.1) continue; if (o.k === 0 && Math.abs(P.s - o.s) < 0.9 && P.y < 0.52) return ['fune']; if (o.k === 1 && Math.abs(P.s - o.s) < 0.25 && P.y > 0.86 && P.y < 1.84) return ['ita']; if (o.k === 3 && Math.hypot(P.s - o.s, P.d - o.d) < o.w * 0.78 && P.y < 1.3 * o.w / 1.3) return ['iwa']; }
      for (i = 0; i < KW.GATE.length; i++) { o = KW.GATE[i]; if (Math.abs(P.s - o.s) > 1.3) continue; for (a = 0, w = -1; a < 3; a++) if (Math.abs(P.d - KW.GD[a]) < KW.GW - 0.1) w = a; if (w < 0) return ['hashira']; if (Math.abs(P.s - o.s) < 0.45 && P.y > R.door(i, w) - 0.05 && P.y < R.door(i, w) + 4.4) return ['tobira']; }
      for (i = 0; i < KW.KUI.length; i++) { o = KW.KUI[i]; if (!R.kui[i] && Math.hypot(P.s - o.s, P.d - o.d) < 1.7 && P.y < 4.2) { R.kui[i] = 1; P.vy = 4.9; P.y = Math.max(P.y, 0.3); P.v = Math.min(C.VMAX, Math.max(P.v, 27) * 1.05); P.at = 0; pr = null; ev('kui', { i: i }); } }
      return null; }
    // とびらの 下のはしの高さ。くいを こわした水門は、開いたまま
    R.door = function (i, a) { return -0.2 + 3.7 * (R.kui[i] ? 1 : KW.open(KW.GATE[i], a, R.t)); };
    R.step = function (dt, c) {
      c = c || {}; R.t += dt; P.t += dt; var i, n, h, s0, g, f, q; if (P.st === 'aim') { P.aim = cl(P.aim + (c.x || 0) * dt * 1.5, -1, 1); if (c.hold) { P.hold = true; P.pt += dt * 0.95; } else if (P.hold) { P.hold = false; launch(); } return; }
      if (P.st !== 'fly') return; if (c.k) press(0); else if (c.a) press(1); if (P.st !== 'fly') return;
      n = Math.max(1, Math.ceil(dt / 0.005)); h = dt / n; while (n-- && P.st === 'fly') {
        s0 = P.s; g = 0; for (i = 0; i < KW.FLOW.length; i++) { f = KW.FLOW[i]; if (P.s > f.s0 && P.s < f.s1) g = f.a * sm(f.s0, f.s0 + 14, P.s) * (1 - sm(f.s1 - 14, f.s1, P.s)) * (P.y < 0.9 ? 1 : 0.45); } q = c.x || 0; P.vd += (q * C.AX + g) * h; if (!q) P.vd *= Math.exp(-1.4 * h); P.vd = cl(P.vd, -C.VX, C.VX); P.vy -= GR * h; P.y += P.vy * h; P.s += P.v * h; P.d += P.vd * h; P.at += h; P.roll += P.v * h * 1.2;
        if ((R.goalOn || R.far) && P.s > 2264 && KW.shoreAt(P.s, P.d) > 0 && P.y < 1.2) { P.st = 'done'; P.t = 0; P.dist = P.s - P.from; ev('land'); return; }
        if (Math.abs(P.d) > C.EDGE) { sink('kishi'); return; } f = touch(s0); if (f) { sink(f[0]); return; }
        if (P.y <= 0.05 && P.vy < 0) land(); if (P.st !== 'fly') return;
        for (i = 0; i < KW.LA.length; i++) { f = KW.LA[i]; if (!R.lamps[i] && Math.abs(P.s - f[0]) < 1.3 && Math.abs(P.d - f[1]) < 1.9 && Math.abs(P.y - f[2]) < 1.5) { R.lamps[i] = 1; R.stats.lamps++; ev('lamp', { i: i }); } }
        if (!R.far) for (i = R.pier + 1; i < KW.PIER.length; i++) if (!mids[i] && P.s > KW.PIER[i] && KW.PIER[i] < R.sec().end) { mids[i] = 1; ev('mid', { i: i }); }
        if (P.s >= R.sec().end && !R.goalOn && !R.far) { P.st = 'done'; P.t = 0; P.dist = P.s - P.from; ev('end'); return; } if ((R.goalOn || R.far) && P.s > 2352) { sink('sugi'); return; }
      } };
    return R;
  };
})(typeof window !== 'undefined' ? window : globalThis);

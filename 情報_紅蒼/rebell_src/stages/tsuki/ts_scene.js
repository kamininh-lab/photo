// 第6章 第5話「桜島」：場面の台本。title はじめの画面・open となりの昼と夜・mid 茶屋の長いす・toki1 時守の前・toki2 戦いのあと・isu 長いす・scope 望遠鏡・rail 昼を 終わらせる・moon 紅い月・last 翌朝
//   台本は function* で書く。yield 秒 = 待つ、yield 関数 = 関数が true を返すまで待つ（進め方は 第3・4話と同じ）。終わると FL.after(場面の名) へ。とばしても、同じ所へ行く
//   場面ごとの「見る人に感じてほしい事」：title ならんでいるのに、空がちがう ／ open となりにいるのに、さわれない ／ mid 失う前の昼が、いとおしい ／ toki1 止めたい気持ちは、わたしの中にもある
//     toki2 敵だった者と、同じ物を見る ／ isu・scope まだ 見ていたい ／ rail 自分の指で、昼を終わらせる ／ moon こわいのに、きれい ／ last あしたは、来た
//   二つの時の 境目：sp.x = 画面の横の どこか（0 左〜1 右）。紅は いつも 道の左（＋d）= 夜、蒼は 右（−d）= 昼。前から見ると左右が入れかわるので、境目の左右も 入れかえる
//   カメラの決まり：目は、二人の腰より上。水平線は かたむけない
(function (G) {
  'use strict';
  var UP = G.UP, TS = UP.TS, KV = G.KV, PI = Math.PI, TAU = PI * 2, cl = UP.cl, sm = UP.sm, lerp = UP.lerp, ease = UP.ease, mix = UP.vmix, T = UP.TALK, B = UP.BITS;
  function add(a, b) { return [a[0] + b[0], a[1] + b[1], a[2] + b[2]]; } function dir(y, d, u) { return [Math.sin(y) * d, u || 0, Math.cos(y) * d]; }
  UP.newScenes = function (Z) {
    var M = Z.M, H = Z.H, SN = Z.SN, C = Z.C, X = Z.X, V = Z.V, F = Z.FO, W = Z.W, st = Z.st, opt = Z.opt, COL = UP.COL, SC = { on: null, t: 0, inp: null }, cur = null, tw = [], LIST = {}, sp = { on: 0, x: 0.5, i: 0, o: 1, k: 0 }, md = { day: 0, moon: 0 };
    // ---------- 進め方 ----------
    SC.run = function (n) { tw = []; SC.t = 0; SC.on = n; st.sc = 'scene'; Z.ao = null; H.mode('play'); H.scene(true); H.skip(false); SN.hush(0); SN.still(false); begin(); cur = { n: n, g: LIST[n](), w: 0, f: null }; };
    SC.tick = function (dt, inp) {
      var i, q, r, n = 0; SC.inp = inp; for (i = tw.length - 1; i >= 0; i--) { q = tw[i]; q.t += dt; r = cl(q.t / q.T, 0, 1); q.o[q.k] = lerp(q.a, q.b, q.e ? q.e(r) : ease(r)); if (r >= 1) tw.splice(i, 1); } if (!cur) return; SC.t += dt; if (SC.t > 0.7) H.skip(!st.white && !st.dark);
      while (cur && n++ < 30) { if (cur.w > 0) { cur.w -= dt; if (cur.w > 0) return; } if (cur.f) { if (!cur.f(dt)) return; cur.f = null; } q = cur; r = cur.g.next(); if (cur !== q) return; if (r.done) { over(); return; } if (typeof r.value === 'function') cur.f = r.value; else cur.w = r.value || 0; dt = 0; } };
    // 終わり：暗くして つぎへ。rail と moon は、絵を切らずに つながる
    function over() { var n = SC.on; cur = null; if (n === 'rail' || n === 'moon' || n === 'last') { leave(n); return; } Z.dip(function () { leave(n); }); }
    function leave(n) { if (SC.on !== n) return; var w = st.white; SC.on = null; Z.ao = Z.focus = null; H.endStory(); H.scene(false); H.skip(false); H.card(null); Z.FL.after(n); if (n === 'moon' && SC.on === 'last') { st.white = w; tween(st, 'white', 0, 1.6); } }
    SC.skip = function () { var n = SC.on; if (!cur || !n) return; SN.play('ui', 0.7); cur = null; H.skip(false); H.hands = false; H.hold(null); H.hint(''); Z.dip(function () { if (n === 'moon' && !Z.FL.run.part && !SC.sent) Z.FL.result(); st.white = 0; leave(n); }); };
    SC.stop = function () { cur = null; SC.on = null; Z.ao = null; tw = []; sp.on = 0; sp.k = 0; SC.sent = 0; }; // 画面の中の 昼の広さ（0〜1）と、二つが ならんでいる度合い（夜が左なら＋）。曲が これに ついてくる
    SC.mix = function () { var x = cl(sp.x, 0, 1); return sp.on ? sp.i * x + sp.o * (1 - x) : sp.k; }; SC.two = function () { var x = cl(sp.x, 0, 1); return sp.on && sp.i !== sp.o ? sm(0.02, 0.25, x) * (1 - sm(0.75, 0.98, x)) * (sp.i ? -1 : 1) : 0; };
    SC.cut = function () { V.wp = sp.on ? C.seam(sp.x, sp.i, sp.o) : { c: [0, 0, 0], r: 0, i: sp.k, o: sp.k }; };
    function tween(o, k, v, sec, e) { tw = tw.filter(function (q) { return q.o !== o || q.k !== k; }); if (!(sec > 0)) { o[k] = v; return; } tw.push({ o: o, k: k, a: o[k] || 0, b: v, T: sec, t: 0, e: e }); }
    function talk(L, on) { var fin = 0; H.story(L, { line: on, end: function () { fin = 1; } }); return function () { return fin; }; } function snd(n, v, k) { SN.play(n, v === undefined ? 1 : v, null, null, k); } function flash(k) { st.fl = Math.max(st.fl, opt.calm ? k * 0.4 : k); } function deco(o) { X.deco.push(o); return o; }
    // ---------- 時と 空 ----------
    function solo(k, tone) { sp.on = 0; sp.k = k; Z.tone = tone === undefined ? k : tone; } function split(x, i, o, tone) { sp.on = 1; sp.x = x; sp.i = i; sp.o = o; Z.tone = tone === undefined ? 1 : tone; } function sky(q) { Object.assign(md, q); V.mood(q); } function flow(k, v, sec, e) { tween(md, k, v, sec, e); deco({ put: function () { V.env[k] = md[k]; } }); }
    // むこう岸の 昼の町（望遠の絵の時だけ 置く）。フェリーの いまの場所の、むこうがわ
    function mati(y) { var x = Math.round(X.feri()[0] / 60) * 60; deco({ put: function () { [-1, 0, 1].forEach(function (i) { V.put('kishi', [x + i * 290, y || 2, -800, PI, 2.6], { t: 1 }); }); } }); }
    function sora(az, el) { var a = az * PI / 180, e = el * PI / 180; return [Math.sin(a) * Math.cos(e), Math.sin(e), Math.cos(a) * Math.cos(e)]; }      // 空の方角（度）→ 向き
    // ---------- 人 ----------
    function begin() { base = [null, null]; M.clear(); M.start(); M.hide = [0, 0]; X.clear(); sp.on = 0; sp.k = 0; Z.tone = 0; Z.focus = null; md = { day: 0, moon: 0 }; SC.sent = 0; }
    function face(a, b) { if (a) M.face(0, a); if (b) M.face(1, b); } function look(a, b) { if (a !== undefined) M.eye[0] = a; if (b !== undefined) M.eye[1] = b; } function at(s, d, y) { return TS.at(s, d, y === undefined ? TS.ph(s) : y); }
    function head(i) { return function () { var g = M.g(i); return g.seat ? near(i, 0, [0.616, 0.760][i], [-0.326, -0.095][i]) : [g.x, g.y + (i ? 1.47 : 1.40), g.z]; }; } function mid() { return mix(head(0)(), head(1)(), 0.5); } function near(i, l, u, f) { return M.near(M.g(i), l, u, f); }
    // 手のひら：人 i の 手を、場所 p（世界）に 置く。F 指の向き・P 手のひらの向き（体から見た 左・上・前）・k 強さ・h 手の形（0 ひらく・1 みかんを持つ・2 こぶし）・a 手首から 合わせる所まで・pole ひじの出る向き
    function te(i, p, F, P, k, h, a, pole) { var g = M.g(i), c = Math.cos(g.yaw), s = Math.sin(g.yaw); function w(v) { return [c * v[0] + s * v[2], v[1], -s * v[0] + c * v[2]]; } return { p: p, F: w(F), P: w(P), k: k === undefined ? 1 : k, h: h || 0, a: a === undefined ? 0.07 : a, pole: pole }; }
    var base = [null, null];      // その人の ふだんの 手の置き場（下ろした腕・長いすに ついた手）。hands(人) で ここへ もどる
    function down(i) { base[i] = function () { function e(d) { return te(i, near(i, d * 0.215, 0.71, 0.05), [d * 0.06, -1, 0.18], [-d, 0, 0.3], 1, 0.75); } return { L: e(1), R: e(-1) }; }; hands(i); } function free(i) { base[i] = null; M.arm[i] = null; }
    function pair(s, w, y, turn, fade) { var h = TS.yaw(s); M.stand(0, at(s, w, y), h + turn[0], 'idle', fade); M.stand(1, at(s, -w, y), h + turn[1], 'idle', fade); M.g(0).seat = M.g(1).seat = 0; } function hands(i, L, R) { M.arm[i] = L || R || base[i] ? function () { var o = base[i] ? base[i]() : {}; if (L) o.L = L(); if (R) o.R = R(); return o; } : null; }
    // 腰かける：b = [x, y, z, 向き] の長いすの、横 l の所。足は 前へたらす。紅は、足を ぶらぶらさせて、両手を 横につく。蒼は、つま先を 地面につけて、手は ひざの上（動きの まま）
    var HIP = [[0.113, -0.204], [0.234, -0.157]];      // 「すわる」動きの 腰の高さと、うしろへの ずれ（はかった値）
    function seat(i, b, l, o) {
      o = o || {}; var c = Math.cos(b[3]), s = Math.sin(b[3]), f0 = o.f === undefined ? 0.03 : o.f, top = b[1] + (o.h === undefined ? 0.465 : o.h); function at2(x, y, f) { return [b[0] + c * x + s * f, y, b[2] - s * x + c * f]; }
      M.stand(i, at2(l, top + 0.110 - HIP[i][0], f0 - HIP[i][1]), b[3] + (o.turn || 0), 'sit'); M.g(i).seat = 1;
      M.leg[i] = function () { var w = st.w, q = {}; ['L', 'R'].forEach(function (e, n) { var x = l + (n ? -0.075 : 0.075), sw = i ? 0 : 0.5 + 0.5 * Math.sin(w * 1.9 + n * PI); q[e] = i ? { p: at2(x, b[1] + 0.125, f0 + 0.33 + 0.05 * n), k: 1, pole: [x - l, 0.5, 1], a: 0.45 } : { p: at2(x, b[1] + 0.17 + 0.05 * sw, f0 + 0.34 + 0.14 * sw), k: 1, pole: [x - l, 0.6, 1], a: 0.35 - 0.7 * sw }; }); return q; };
      base[i] = i ? null : function () { function e(d) { return te(0, at2(l + d * 0.235, top + 0.012, f0 + 0.02), [d * 0.45, -0.12, 0.88], [0, -1, -0.1], 1, 0.12, 0.06, [d * 0.8, 0.1, -0.9]); } return { L: e(1), R: e(-1) }; }; hands(i); }
    // ---------- 撮り方 ----------
    function cam(f, sec) { C.to(f, sec || 0); Z.ao = null; } function ao(r) { Z.ao = { r: r, k: 0.72, far: 70 }; }      // ao = 寄った絵の、すみの暗さの 大きさ（m）
    function wideK() { return C.tall() ? 1.34 : 1; } function K(t, T) { return ease(cl(t / T, 0, 1)); }
    function dolly(e0, e1, a0, a1, sec, f0, f1) { return function (t) { var k = K(t, sec), g = C.tall() ? 13 : 0; return { E: mix(e0, e1, k), A: mix(a0, a1, k), f: lerp(f0, f1 === undefined ? f0 : f1, k) + g }; }; }
    // 人をうつす：p = 場所（関数）、yaw = どちらから、d 距離、u 目の高さの差、(x, y) = 画面のどこに。[はじめ, 終わり] と書くと、T 秒かけて動く
    function port(o) { return function (t) { var k = K(t, o.T || 5); function L(a) { return typeof a === 'object' ? lerp(a[0], a[1], k) : a; } var p = typeof o.p === 'function' ? o.p() : o.p, y = L(o.yaw), d = L(o.d) * (o.keep ? 1 : wideK()), f = L(o.f) + (C.tall() ? 12 : 0), E = [p[0] + Math.sin(y) * d, p[1] + L(o.u), p[2] + Math.cos(y) * d], x = L(o.x), v = L(o.y); return { E: E, A: C.aim(E, p, C.tall() ? 0.5 + (x - 0.5) * 0.5 : x, C.tall() ? v * 0.84 : v, f), f: f }; }; }
    function aimed(E, p, x, y, f) { f += C.tall() ? 12 : 0; return { E: E, A: C.aim(E, p, C.tall() ? 0.5 + (x - 0.5) * 0.5 : x, y, f), f: f }; }
    function low() { var v = Z.cv; return v.width > v.height * 1.9; }
    var PEAK = [360, 470, 2260];      // 山の いただき
    function bear(p) { return Math.atan2(PEAK[0] - p[0], PEAK[2] - p[2]); } function ringAt() { var p = X.waAt(); return [p[0], p[1], p[2]]; }

    // ================= title：ならんでいるのに、空がちがう =================
    //   二つの時の境目は、月の出の 赤い光の すぐ右。左は 赤くもえる夜、右は 青い昼
    var SB = -0.213;
    SC.title = function () {
      begin(); var s = -9.5, m = at(s, 0, 1.6), h = TS.yaw(s); pair(s, 0.60, 1.6, [PI + 0.62, PI - 0.62]); face('smile', 'smile'); M.eye[0] = add(head(1)(), [0, 0.02, -0.6]); M.eye[1] = add(head(0)(), [0, 0.02, -0.9]); void h;
      function sx() { return C.tall() ? 0.5 : low() ? 0.72 : 0.66; }
      C.to(function (t) { var tl = C.tall(), q = tl ? 50 : 40, d = tl ? 4.9 : 4.1, a = SB + PI + 0.016 * Math.sin(t * 0.19), E = add(m, dir(a, d, 0.74 + 0.03 * Math.sin(t * 0.23))); return { E: E, A: C.aim(E, [m[0], m[1] + 1.16, m[2]], sx(), tl ? 0.66 : 0.68, q), f: q }; });
      split(sx(), 0, 1); SC.ti = function () { sp.x = sx(); }; };

    // ================= open：となりにいるのに、さわれない =================
    LIST.open = function* () {
      var s = -9.5, h = TS.yaw(s), m = at(s, 0, 1.6), r = { a: 0, g: 1, c: 0.24 }, hr, p; X.wa = 0.8; SN.music('open'); solo(0); st.white = 1; tween(st, 'white', 0, 1.8); M.hide[1] = 1; M.stand(0, at(s, 0.45, 1.6), h, 'idle'); M.al[0] = 1;
      // つないでいたはずの 手が、なにも にぎっていない（夜の紅）
      function te0(i) { var d = i ? 1 : -1; return function () { return te(i, near(i, d * 0.32, 1.00, 0.24), [d * 0.20, 0.10, 1], [-d * 0.30, 1, 0], 1, r.g, 0.07, [d * 0.5, -1, -0.3]); }; }
      function teCam(i) { var d = i ? -1 : 1; return function (t) { var k = K(t, 4), q = near(i, -d * 0.31, 1.02, 0.28); return aimed(add(q, dir(h + d * lerp(0.95, 0.80, k), lerp(0.66, 0.54, k), 0.26)), q, 0.5 + d * 0.02, 0.46, 32); }; }
      hands(0, null, te0(0)); face('normal'); cam(teCam(0)); ao(0.3); yield 1.7; tween(r, 'g', 1.8, 0.28); yield 0.75; tween(r, 'g', 0.1, 0.8); yield 1.2;
      free(0); M.pose(0, 'idle', { fade: 0 }); face('surprise'); look(at(s, -0.9, 3.0)); cam(port({ p: head(0), yaw: [h + 0.60, h + 0.52], d: [1.62, 1.50], u: 0.0, x: 0.45, y: 0.42, f: 31, T: 4 })); yield 0.7; yield talk(T.op1); yield 0.3;
      // 同じ所の、昼の蒼
      M.hide = [1, 0]; M.stand(1, at(s, -0.45, 1.6), h, 'idle'); solo(1); flash(0.5); r.g = 1; hands(1, te0(1)); face(null, 'normal'); cam(teCam(1)); ao(0.3); yield 0.7; tween(r, 'g', 1.8, 0.28); yield 0.6; tween(r, 'g', 0.1, 0.7); yield 0.9;
      free(1); M.pose(1, 'idle', { fade: 0 }); face(null, 'surprise'); look(undefined, at(s, 0.9, 3.0)); cam(port({ p: head(1), yaw: [h - 0.42, h - 0.34], d: [1.62, 1.50], u: 0.0, x: 0.55, y: 0.46, f: 31, T: 4 })); yield 0.6; yield talk(T.op2); yield 0.3;
      // 一つの絵の中に、夜と昼が ならぶ
      M.hide = [0, 0]; pair(s, 0.46, 1.6, [-PI / 2 + 0.2, PI / 2 - 0.2]); M.al[1] = 0; split(1.08, 0, 1); look(at(s, -3, 3), at(s, 3, 3)); cam(port({ p: function () { return [m[0], m[1] + 1.30, m[2]]; }, yaw: SB + PI, d: [3.5, 2.8], u: [-0.30, -0.24], x: 0.5, y: 0.56, f: 40, T: 6 })); yield 0.8; snd('toki', 1); tween(sp, 'x', 0.5, 1.7); yield 0.35; tween(M.al, 1, 1, 0.5); yield 1.5; look(head(1), head(0)); face('surprise', 'surprise'); yield 0.7; yield talk(T.op3, function (q) { if (q.who === 'aoi') face('normal', 'normal'); }); yield 0.2;
      // 手のひらを あわせようとする。すりぬける
      pair(s, 0.40, 1.6, [-PI / 2, PI / 2]); look(function () { return [m[0], 2.95, m[2]]; }, function () { return [m[0], 2.95, m[2]]; });
      function hira(i) { var d = i ? 1 : -1; return function () { return te(i, near(i, d * 0.03, 1.19, r.c), [d * 0.10, 1, 0.14], [0, -0.14, 1], r.a, 0.05, 0.07, [d * 0.7, -1, -0.2]); }; } hands(0, null, hira(0)); hands(1, hira(1)); tween(r, 'a', 1, 0.8);
      hr = add(m, [0, 1.22, 0]); cam(port({ p: hr, yaw: SB + PI, d: [1.60, 1.30], u: [0.14, 0.08], x: 0.5, y: 0.49, f: 33, T: 4 })); ao(0.35); yield 1.1; tween(r, 'c', 0.375, 1.0); yield 1.25; tween(r, 'c', 0.47, 0.9); yield 0.22; p = add(hr, dir(SB + PI, 0.05)); snd('surinuke', 1); X.flash(p, COL.w, 0.5, 0.5); X.burst(p, COL.k, 8, 0.35); X.burst(p, COL.a, 8, 0.35); X.ringAt(p, COL.w, 0.55, 0.9, 1); yield 1.3; face('sad', 'sad'); tween(r, 'c', 0.28, 1.0); yield 0.5;
      cam(port({ p: head(0), yaw: [h + PI + 0.62, h + PI + 0.55], d: [1.55, 1.42], u: 0, x: 0.40, y: 0.45, f: 32, T: 5 })); split(0.68, 0, 1, 0); tween(r, 'a', 0, 0.8); yield 0.5; yield talk(T.op4); yield 0.4;
      // 蒼のほうから：同じ日の、昼と夜
      free(0); free(1); split(0.36, 0, 1); cam(port({ p: head(1), yaw: [h + PI - 0.50, h + PI - 0.42], d: [1.9, 1.75], u: 0, x: 0.62, y: 0.45, f: 32, T: 6 })); look(head(1), head(0)); face('sad', 'normal'); yield 0.3; yield talk(T.op5); yield 0.3;
      // 山を見あげる：夜の側に、赤い光
      split(0.5, 0, 1); pair(s, 0.52, 1.6, [0, 0], 0.3); look(PEAK, PEAK); face('normal', 'normal'); r.p = 0; hands(0, null, function () { return te(0, near(0, -0.30, 1.47, 0.27), [-0.42, 0.60, 0.68], [0.25, -0.70, 0.55], r.p, 3, 0.07, [-0.9, -0.7, -0.2]); }); tween(r, 'p', 1, 0.5); cam(function (t) { var k = K(t, 6), E = add(m, dir(SB + PI, lerp(3.2, 4.2, k), lerp(0.90, 0.55, k))), f = lerp(44, 40, k) + (C.tall() ? 14 : 0); return { E: E, A: C.aim(E, add(m, [0, 1.3, 0]), 0.5, lerp(0.50, 0.60, k), f), f: f }; }); yield 1.5; yield talk(T.op6); yield 0.4;
      cam(function (t) { var k = K(t, 6.5), E = add(m, [0, 2.6, 0]), q = ringAt(), f = lerp(12.5, 27, k), g = add(E, sora(-7.5, 13).map(function (v) { return v * 900; })); q = [q[0], q[1] + 14, q[2]]; return { E: E, A: mix(C.aim(E, q, 0.44, 0.60, f), C.aim(E, g, 0.56, 0.44, f), sm(0.10, 1, k)), f: f + (C.tall() ? 9 : 0) }; }); free(0); solo(0); M.hide = [1, 1]; snd('kane', 0.35); yield 1.5; yield talk(T.op7.slice(0, 1)); yield 0.5; M.hide = [0, 0]; pair(s, 0.52, 1.6, [0.1, -0.1]); look(PEAK, PEAK); solo(1); M.hide[0] = 1; cam(port({ p: head(1), yaw: [h - 0.55, h - 0.48], d: [1.55, 1.42], u: -0.04, x: 0.55, y: 0.45, f: 30, T: 5 })); yield 0.4; face(null, 'sad'); yield talk(T.op7.slice(1)); yield 0.7;
      // 行こ！
      M.hide = [0, 0]; pair(s, 0.50, 1.6, [PI + 0.9, PI - 0.9]); look(head(1), head(0)); split(0.5, 0, 1); cam(port({ p: mid, yaw: SB + PI, d: [2.7, 2.45], u: -0.10, x: 0.5, y: 0.45, f: 36, T: 5 })); face('grin', 'normal'); M.pose(0, 'cheer', { fade: 0.2 }); yield 0.3; yield talk(T.op8.slice(0, 1)); face('smile', 'smile'); M.pose(0, 'idle', { fade: 0.3 }); yield talk(T.op8.slice(1)); yield 0.2;
      // 走りだす。境目が 右へ流れて、蒼は 夜の中の うすい光になる
      look(null, null); M.walk(0, [at(-14, 0.55, 1.6), at(7, 0.55, 1.6)], 5.6, { run: 1, stay: 1 }); M.walk(1, [at(-14, -0.55, 1.6), at(7, -0.55, 1.6)], 5.6, { run: 1, stay: 1 }); face('grin', 'smile'); SN.music('a'); cam(function (t) { var g = mix(M.near(M.g(0), 0, 0, 0), M.near(M.g(1), 0, 0, 0), 0.5), E = add(g, dir(h + PI + 0.02, 3.9, 1.15)), f = 50 + (C.tall() ? 12 : 0); return { E: E, A: C.aim(E, add(g, [0, 0.9, 0]), 0.5, 0.66, f), f: f }; }); H.card(['第6章　第5話', 'あしたの月', '']); snd('tsuku', 0.8); yield 1.0; tween(sp, 'x', 1.15, 1.3); tween(M.al, 1, 0.36, 1.0); yield 1.9; };

    // ================= mid：失う前の昼が、いとおしい =================
    //   みかん：蒼が 昼の長いすに 置く → 同じ場所の 夜に ある → 紅が むいて食べる → さいごは だれもいない長いす。昼のみかんの上を 境目が通ると、夜には 皮だけ
    LIST.mid = function* () {
      var b = [W.BENCH.x, W.BENCH.y, W.BENCH.z, W.BENCH.yaw], h = TS.yaw(311), c = [b[0], b[1] + 0.9, b[2]], r = { k: 0, h: 0, g: 1 }, mk = { on: 0, p: null, k: 'mikan', two: 0, fu: null }, eat = { k: 0 }, oki; function bl(l, u, f) { return [b[0] + Math.cos(b[3]) * l + Math.sin(b[3]) * f, b[1] + u, b[2] - Math.sin(b[3]) * l + Math.cos(b[3]) * f]; }
      function su(i, l, u, f) { return near(i, l, u - 0.110 + HIP[i][0], f + HIP[i][1]); }      // 長いすの上の人から見た場所：左・座る面からの高さ・腰から前
      SN.music('mid'); X.wa = 0.6; seat(0, b, -0.40); seat(1, b, 0.40); oki = bl(0.0, 0.465, 0.07);
      deco({ put: function () { var N = { t: 0, gw: [0.40, 0.135, 0.012] }; if (mk.on) { V.put(mk.k, mk.p.concat([b[3] + 0.5, 1]), { t: 1 }); V.put(mk.k, mk.p.concat([b[3] + 0.5, 1]), N); } if (mk.fu) V.put('fusa', mk.fu.concat([b[3] + 0.3, 1]), N); if (mk.two) { V.put('mikan', oki.concat([b[3] + 0.5, 1]), { t: 1 }); V.put('kawa', oki.concat([b[3] + 0.9, 1]), N); } } });
      // うしろ姿。海のむこうの町が、半分ずつ
      face('smile', 'smile'); look(bl(-1.5, 0.9, 60), bl(1.5, 0.9, 60)); split(0.5, 1, 0); cam(function (t) { var k = K(t, 7), E = add(c, dir(h, lerp(3.35, 2.75, k), lerp(0.42, 0.32, k))), f = 40 + (C.tall() ? 14 : 0); return { E: E, A: C.aim(E, add(c, [0, 0.10, 0]), 0.5, 0.60, f), f: f }; }); yield 2.8; yield talk(T.mid1, function (q) { if (q.who === 'kurenai') look(bl(0.9, 0.9, 0.4)); }); yield 0.3;
      // 前から、二人
      split(0.5, 0, 1); cam(port({ p: function () { return add(c, [0, 0.14, 0]); }, yaw: [h + PI + 0.05, h + PI - 0.02], d: [2.75, 2.5], u: 0.10, x: 0.5, y: 0.46, f: 38, T: 7 })); face('pout', 'normal'); look(bl(0.6, 1.1, 0.5), bl(1.6, 0.6, 0.3)); yield 0.3; yield talk(T.mid2, function (q) { if (q.who === 'aoi') { look(undefined, oki); face(null, 'smile'); } }); yield 0.2;
      // みかんを 置く手。昼の長いすの、まん中
      solo(1); M.hide[0] = 1; hands(1, null, function () { var g = mix(su(1, -0.16, 0.30, 0.34), add(oki, [0, 0.072, 0]), r.h); if (r.g > 0.5) mk.p = add(g, [0, -0.072, 0]); return te(1, g, [-0.45, -0.30, 0.85], [0.05, -1, -0.15], r.k, r.g, 0.085, [-0.9, 0.1, -0.5]); }); mk.p = oki.slice(); mk.on = 1; r.k = 1; cam(port({ p: bl(0.0, 0.52, 0.06), yaw: [h + PI + 0.24, h + PI + 0.12], d: [1.10, 0.92], u: [0.40, 0.30], x: 0.5, y: 0.54, f: 34, T: 5 })); ao(0.16); yield 0.25; tween(r, 'h', 1, 0.9); yield 1.0; tween(r, 'g', 0.25, 0.3); mk.p = oki.slice(); snd('oku', 1); yield 0.40; mk.p = oki.slice(); tween(r, 'h', 0, 0.8); yield 0.9; hands(1);
      // 同じ絵のまま、夜になる。みかんは、そこにある
      split(-0.1, 0, 1, 0); M.hide = [0, 1]; M.al[0] = 0; snd('toki', 0.9); tween(sp, 'x', 1.1, 1.5); yield 0.5; tween(M.al, 0, 1, 0.7); yield 1.2; solo(0); yield 0.6; r.k = 0; r.h = 0; r.g = 0.3; hands(0, function () { var g = mix(su(0, 0.20, 0.20, 0.34), add(oki, [0, 0.072, 0]), r.h); return te(0, g, [0.45, -0.30, 0.85], [-0.05, -1, -0.15], r.k, r.g, 0.085, [0.9, 0.1, -0.5]); }); tween(r, 'k', 1, 0.4); tween(r, 'h', 1, 0.8); yield 0.8; tween(r, 'g', 1, 0.25); yield 0.25; snd('toru', 1); X.flash(add(oki, [0, 0.04, 0]), COL.g, 0.30, 0.4); yield 0.25;
      // ……あった！
      M.hide[1] = 0; hands(0, function () { var g = su(0, 0.05, 0.405 + 0.006 * Math.sin(st.w * 2), 0.17); mk.p = add(g, [0, 0.004, 0]); return te(0, g, [-0.62, 0.05, 0.78], [0, 1, 0.05], 1, 0.75, 0.075, [0.9, -0.9, -0.1]); }, null); look(function () { return mk.p; }, head(0)); face('surprise', 'smile'); cam(port({ p: head(0), yaw: [h + PI + 0.20, h + PI + 0.12], d: [1.62, 1.48], u: -0.02, x: 0.44, y: 0.40, f: 33, T: 5 })); ao(0.25); split(0.74, 0, 1, 0); yield 0.45; face('sparkle', 'smile'); yield talk(T.mid3); yield 0.4;
      split(0.34, 0, 1); cam(port({ p: head(1), yaw: [h + PI - 0.24, h + PI - 0.18], d: [1.75, 1.65], u: 0, x: 0.60, y: 0.43, f: 32, T: 5 })); ao(0.4); look(undefined, head(0)); face(null, 'smile'); yield 0.3; yield talk(T.mid4); yield 0.2;
      // むいて、ひとふさ 食べる
      mk.k = 'mikan2'; split(0.80, 0, 1, 0); hands(0, function () { var g = su(0, 0.07, 0.365, 0.16); mk.p = add(g, [0, 0.004, 0]); return te(0, g, [-0.62, 0.05, 0.78], [0, 1, 0.05], 1, 0.55, 0.075, [0.9, -0.9, -0.1]); }, function () { var g = mix(su(0, -0.06, 0.40, 0.17), su(0, -0.030, 0.515, 0.055), eat.k); mk.fu = eat.k > 0.05 && !eat.n ? add(g, [Math.sin(b[3]) * -0.02, 0.036, Math.cos(b[3]) * -0.02]) : null; return te(0, g, [0.45, 0.80, -0.10], [0.20, 0.10, -1], 1, 1.15, 0.085, [-0.9, -0.8, -0.1]); }); cam(port({ p: head(0), yaw: [h + PI + 0.34, h + PI + 0.26], d: [1.28, 1.16], u: -0.02, x: 0.46, y: 0.40, f: 31, T: 6 })); ao(0.2); face('normal'); look(function () { return mk.p; }); tween(eat, 'k', 1, 0.7); yield 0.75; look(null); eat.n = 1; snd('kamu', 1); face('calm'); yield 0.55; tween(eat, 'k', 0, 0.6); yield 0.55; face('melt'); yield 0.5; yield talk(T.mid5); yield 1.4;
      // 海を見る。わらった顔が、ゆっくり もどる
      mk.fu = null; mk.on = 0; hands(0); SN.hush(0.35); look(bl(-0.6, 0.8, 60), bl(0.6, 0.8, 60)); face('smile', 'normal'); split(0.58, 0, 1); cam(port({ p: function () { return add(mid(), [0, -0.06, 0]); }, yaw: [h + PI - 0.66, h + PI - 0.56], d: [2.45, 2.2], u: 0.05, x: 0.5, y: 0.44, f: 34, T: 9 })); yield 2.0; face('sad', undefined); yield 0.5; yield talk(T.mid6, function (q, i) { if (i === 1) { cam(port({ p: head(0), yaw: [h + PI + 0.62, h + PI + 0.52], d: [1.5, 1.38], u: 0, x: 0.42, y: 0.43, f: 30, T: 7 })); split(0.86, 0, 1, 0); } }); yield 0.9;
      split(0.24, 0, 1); cam(port({ p: head(1), yaw: [h + PI - 0.52, h + PI - 0.44], d: [1.5, 1.38], u: 0, x: 0.57, y: 0.43, f: 30, T: 6 })); look(undefined, bl(0.5, 0.5, 2)); face(null, 'sad'); yield 0.8; yield talk(T.mid7); yield 1.0;
      // むこう岸の、昼の町。フェリーが 横ぎる
      solo(1); M.hide = [1, 1]; cam(function (t) { var k = K(t, 9), E = add(c, [0, 17, 6]), q = X.feri(), f = lerp(12.5, 10, k) + (C.tall() ? 5 : 0); return { E: E, A: C.aim(E, [q[0], 9, q[2]], 0.50, 0.54, f), f: f }; }); mati(); yield 1.8; yield talk(T.mid8); yield 0.8;
      M.hide = [0, 0]; cam(port({ p: head(0), yaw: [h + PI + 0.16, h + PI + 0.10], d: [1.32, 1.2], u: 0.0, x: 0.47, y: 0.43, f: 29, T: 7 })); split(0.88, 0, 1, 0); look(bl(-0.6, 0.8, 60)); face('calm'); yield 0.9; face('gentle'); yield talk(T.mid9); yield 1.0; yield talk(T.mid10); yield 0.5;
      // だれもいない長いすに、みかんが 一つ。境目が その上を通ると、夜には 皮だけが のこっている
      SN.hush(0); mk.two = 1; M.hide = [1, 1]; split(-0.08, 0, 1, 1); cam(function (t) { var k = K(t, 6), q = add(oki, [0, 0.04, 0]), E = add(q, dir(h + PI + lerp(0.34, 0.22, k), lerp(1.25, 1.05, k), lerp(0.30, 0.24, k))), f = 32 + (C.tall() ? 8 : 0); return { E: E, A: C.aim(E, q, 0.5, 0.56, f), f: f }; }); ao(0.16); yield 1.5; snd('toki', 0.7); tween(sp, 'x', 1.08, 2.4); yield 2.2; Z.tone = 0; yield 1.3; };

    // ================= toki1：止めたい気持ちは、わたしの中にもある =================
    function yoroi(s, d, turn, o) { var p = at(s, d, 88); return F.act = Object.assign({ on: 1, x: p[0], y: 88, z: p[2], yaw: TS.yaw(s) + PI + (turn || 0), clip: 'post', fire: 0.8, ring: 1 }, o); }
    LIST.toki1 = function* () {
      var s = 888.5, h = TS.yaw(s), A = W.ARENA, o = yoroi(897, 0, 0, { bare: 1 }), c = [A.x, 88, A.z]; H.toki = '空の よろい'; SN.music('toki0'); X.wa = 1; function kao() { return [c[0], 91.55, c[2]]; }
      M.walk(0, [at(880.5, 0.75, 88), at(s, 0.75, 88)], 1.6, { end: function () { down(0); } }); M.walk(1, [at(880.0, -0.75, 88), at(s, -0.75, 88)], 1.6); look(kao, kao); face('normal', 'normal'); split(0.5, 0, 1, 0);
      cam(function (t) { var k = K(t, 7), E = at(lerp(876.5, 880.5, k), 0, 88 + lerp(1.5, 1.05, k)), f = lerp(44, 40, k) + (C.tall() ? 14 : 0); return { E: E, A: C.aim(E, [c[0], 90.6, c[2]], 0.5, 0.47, f), f: f }; }); yield 5.0;
      // よろいの 肩ごしに、町
      cam(function (t) { var k = K(t, 9), E = at(900.6, lerp(-1.5, -1.25, k), 88 + 4.55), f = 40 + (C.tall() ? 14 : 0); return { E: E, A: C.aim(E, at(s, 0, 89.2), 0.56, 0.62, f), f: f }; }); split(0.56, 1, 0); yield 2.4; yield talk(T.to1); yield 0.6;
      down(0); cam(port({ p: head(0), yaw: [h - 0.44, h - 0.36], d: [1.7, 1.55], u: -0.04, x: 0.45, y: 0.44, f: 32, T: 5 })); solo(0); face('serious', 'normal'); yield 0.4; yield talk(T.to2); yield 0.5;
      // うつろな かぶと
      function big(a, d, u, f) { return function (t) { var k = K(t, 8), E = add(c, dir(h + PI + a, lerp(d, d - 0.5, k), u)); return aimed(E, [c[0], 91.1, c[2]], 0.5, 0.42, f); }; } split(0.5, 0, 1); cam(big(0.28, 5.6, 1.3, 38)); tween(o, 'fire', 1.25, 1.2); yield 0.9; yield talk(T.to3); yield 0.4;
      solo(1); cam(port({ p: head(1), yaw: [h + 0.42, h + 0.36], d: [1.7, 1.55], u: -0.02, x: 0.56, y: 0.44, f: 32, T: 5 })); face(null, 'serious'); yield 0.3; yield talk(T.to4.slice(0, 1)); split(0.5, 0, 1); cam(big(-0.34, 5.0, 1.0, 36)); yield 0.8; tween(o, 'fire', 0.55, 1.5); yield talk(T.to4.slice(1)); yield 0.7;
      // よろいの 見ている物：昼の 海と、むこう岸の町
      M.hide = [1, 1]; o.al = 0; solo(1); cam(function (t) { var k = K(t, 10), E = at(893, 0, 93.4), q = X.feri(), f = lerp(17, 12, k) + (C.tall() ? 6 : 0); return { E: E, A: C.aim(E, [q[0], 30, q[2] - 240], 0.50, 0.44, f), f: f }; }); mati(60); yield 2.2; yield talk(T.to5); yield 0.9;
      M.hide = [0, 0]; o.al = 1; solo(0); down(0); cam(port({ p: head(0), yaw: [h - 0.26, h - 0.20], d: [1.35, 1.18], u: 0, x: 0.47, y: 0.44, f: 29, T: 8 })); face('sad', 'sad'); look(at(s + 3, 0.9, 88.5)); yield 1.4; yield talk(T.to6); SN.hush(0.5); yield 1.5; look(kao); face('resolve'); yield 0.5; yield talk(T.to7); yield 0.5;
      // 鐘。針が 立つ
      SN.hush(0); split(0.5, 0, 1, 0); free(0); M.pose(0, 'idle', { fade: 0 }); cam(function (t) { var k = K(t, 2.6), E = at(lerp(881.2, 880.2, k), 0, 88 + lerp(1.1, 1.5, k)); return aimed(E, [c[0], 90.5, c[2]], 0.5, 0.45, lerp(36, 44, k)); }); o.bare = 0; snd('kane', 1); tween(o, 'fire', 1.9, 0.8); X.ringAt([c[0], 88.1, c[2]], COL.g, 9, 1.5); C.jolt(0.7); look(kao, kao); yield 0.9; o.clip = 'attack'; o.hold = 0.30; o.f = 0.5; snd('hariT', 1); yield 0.9; };

    // ================= toki2：敵だった者と、同じ物を見る =================
    LIST.toki2 = function* () {
      var s = 889, h = TS.yaw(s), d0 = -2.6, o = yoroi(s, d0, 0, { clip: 'fall', hold: 0.50, fire: 0.9, ring: 0.95, bare: 1 }), c = [o.x, 88, o.z]; H.toki = '時守'; SN.music('toki1'); function kao() { return [c[0], 90.2, c[2]]; }
      M.stand(0, at(s - 4.6, d0 + 1.1, 88), h + 0.1); M.stand(1, at(s - 4.9, d0 - 1.0, 88), h); down(0); look(kao, kao); face('sad', 'normal'); split(0.5, 0, 1); cam(function (t) { var k = K(t, 7), E = at(s - lerp(7.6, 6.9, k), d0 + 0.1, 88 + 1.25); return aimed(E, [c[0], 89.4, c[2]], 0.5, 0.47, 38); }); yield 0.8; o.f = 1.3; o.hold = 0.10; o.clip = 'hiza'; yield 1.5; o.f = 1; tween(o, 'hold', 0.62, 1.1); yield 0.6; yield talk(T.ta1); yield 0.6;
      cam(port({ p: head(0), yaw: [h - 0.30, h - 0.24], d: [1.45, 1.32], u: 0, x: 0.47, y: 0.44, f: 30, T: 6 })); solo(0); yield 0.8; face('calm'); yield 0.5; yield talk(T.ta2, function () { face('gentle'); }); yield 0.5;
      // となりへ 歩いて、町のほうを向く
      free(0); split(0.5, 0, 1); cam(function (t) { var k = K(t, 5), E = at(s - lerp(6.6, 6.2, k), d0 + 0.2, 88 + 1.15); return aimed(E, [c[0], 89.3, c[2]], 0.5, 0.50, 38); }); look(null, null); M.walk(0, [at(s - 4.6, d0 + 1.1, 88), at(s - 1.5, d0 + 1.75, 88), at(s + 0.1, d0 + 1.75, 88)], 1.55, { end: function () { M.turn(0, h + PI, 4); down(0); } }); M.walk(1, [at(s - 4.9, d0 - 1.0, 88), at(s - 1.5, d0 - 1.75, 88), at(s + 0.1, d0 - 1.75, 88)], 1.55, { end: function () { M.turn(1, h + PI, 4); } }); yield 4.3; look(kao); face('smile', 'normal'); yield 0.4; yield talk(T.ta3); yield 0.5;
      // かぶとが、ゆっくり 町のほうへ 上がる。胸の火が しずまっていく
      M.hide = [1, 1]; split(0.5, 0, 1); cam(function (t) { var k = K(t, 6), E = at(s - lerp(3.9, 3.3, k), d0 + 0.9, 88 + lerp(0.62, 0.78, k)); return aimed(E, [c[0], 89.95, c[2]], 0.5, 0.45, 40); }); o.hold = 0.05; yield 0.5; tween(o, 'hold', 0.48, 2.4); yield 1.0; tween(o, 'fire', 0.45, 2.2); yield talk(T.ta4); yield 1.1;
      // 三つの うしろ姿と、町。胸の火が、しずかに 消える
      M.hide = [0, 0]; look(at(780, 0, 84), at(780, 0, 84)); split(0.5, 1, 0); M.stand(0, at(s + 0.1, d0 + 1.75, 88), h + PI); M.stand(1, at(s + 0.1, d0 - 1.75, 88), h + PI); down(0); cam(function (t) { var k = K(t, 11), E = at(s + lerp(6.0, 7.6, k), d0, 88 + lerp(1.55, 2.2, k)); return aimed(E, [c[0], 89.1, c[2]], 0.5, 0.60, 40); }); yield 2.2; tween(o, 'fire', 0.0, 3.5); yield 3.4; snd('kie', 0.8); for (var n = 0; n < 7; n++) X.gather([c[0] + (n - 3) * 0.1, 92.6, c[2]], COL.g, 1, 0.9, 2.2); yield 1.6; };

    // ================= isu・scope：まだ 見ていたい =================
    LIST.isu = function* () {
      var b = W.LOOK.isu, h = TS.yaw(936), c = [b[0], b[1] + 0.9, b[2]]; SN.music('look'); seat(0, b, -0.38); seat(1, b, 0.38); F.hide(); Z.FL.keeper(); split(0.5, 1, 0); look(at(700, 0, 70), at(700, 0, 70)); face('normal', 'normal');
      cam(function (t) { var k = K(t, 9), E = add(c, dir(h, lerp(3.1, 3.9, k), lerp(0.55, 0.90, k))), f = 42 + (C.tall() ? 14 : 0); return { E: E, A: C.aim(E, add(c, [0, 0.10, 0]), 0.5, 0.60, f), f: f }; }); yield 4.2;
      split(0.5, 0, 1); cam(port({ p: function () { return add(c, [0, 0.14, 0]); }, yaw: [h + PI + 0.06, h + PI - 0.02], d: [2.35, 2.1], u: 0.06, x: 0.5, y: 0.44, f: 36, T: 8 })); ao(0.5); yield 1.6; look(head(1), undefined); face('gentle'); yield 0.8; look(at(700, 0, 70), head(0)); face('resolve', 'smile'); yield talk(T.lo3); yield 1.3; };
    LIST.scope = function* () {
      var q = W.LOOK.scope, h = TS.yaw(933), P = [q[0] - 30, 0, -260]; SN.music('look'); Z.FL.keeper(); M.stand(0, [q[0] + Math.sin(h) * 0.66, q[1], q[2] + Math.cos(h) * 0.66], h + PI); M.stand(1, [q[0] - Math.cos(h) * 0.78 + Math.sin(h) * 0.50, q[1], q[2] + Math.sin(h) * 0.78 + Math.cos(h) * 0.50], h + PI - 0.3); look(at(700, 0, 60), at(700, 0, 60));
      base[0] = function () { function e(d) { return te(0, [q[0] + d * Math.cos(h + PI) * 0.16 + Math.sin(h) * 0.16, q[1] + 1.20, q[2] - d * Math.sin(h + PI) * 0.16 + Math.cos(h) * 0.16], [-d * 0.25, 0.25, 1], [-d, 0, -0.1], 1, 0.7, 0.07, [d * 0.9, -0.6, -0.2]); } return { L: e(1), R: e(-1) }; }; hands(0);
      cam(port({ p: mid, yaw: [h + 0.55, h + 0.45], d: [3.2, 2.9], u: 0.15, x: 0.46, y: 0.47, f: 38, T: 5 })); split(0.40, 1, 0); yield 1.6;
      // 筒の中：むこう岸の、赤い ポスト（昼）。うしろを 電車が 通る
      solo(1); M.hide = [1, 1]; snd('scope', 1); sky({ hi: { L: KV.nrm([0.42, 0.66, 0.62]) } }); var t0 = st.w; deco({ put: function () { var D = { t: 1 }, t = st.w - t0, n = Math.floor(t * 6.5) % 4, x = P[0] - 6.4 + t * 0.95; function at0(k, x, z, yw) { V.put(k, [x, 0.9, P[2] + z, yw, 1], D); } at0('asa', P[0], 0, PI); at0('kishi', P[0], 0, PI); at0('densha', P[0] + 25 - 5.0 * t, 0, PI); at0('posuto', P[0] + 1.2, 0.6, PI); at0('otona' + n, x, -3.0, PI / 2); at0('kodomo' + n, x + 0.02, -2.48, PI / 2); [[-0.3, 0.9, 2.2], [0.35, 1.3, -1.2], [2.3, 1.1, 0.6], [3.0, 0.7, -2.0]].forEach(function (q, i) { at0('hato' + (Math.sin(t * 2.1 + i * 1.9) > 0.1 ? 1 : 0), P[0] + q[0], q[1], q[2] + Math.floor(t * 0.7 + i * 0.4)); }); } }); H.scope(true); X.sea = 0; Z.focus = [P[0], 1, P[2] - 4];
      cam(function (t) { var k = K(t, 6), w = 0.5 * Math.exp(-t * 0.9), a = [P[0] + 1.2 + 9 * w * Math.sin(t * 1.3) + 0.10 * Math.sin(t * 0.7), 2.15 + 4 * w * Math.cos(t * 1.1) + 0.05 * Math.sin(t * 0.9), P[2] + 0.6], e = [P[0] + 7, 6.4, P[2] + 62]; return { E: e, A: a, f: lerp(8.6, 6.0, k) + (C.tall() ? 2.5 : 0) }; }); yield 2.6; yield talk(T.lo1); yield 0.3; yield talk(T.lo2.slice(0, 1)); yield 0.3; H.scope(false); X.deco.length = 0; X.sea = 1; Z.focus = null; sky({ hi: null });
      M.hide = [0, 0]; M.stand(0, [q[0] + Math.sin(h) * 0.66 + Math.cos(h) * 0.10, q[1], q[2] + Math.cos(h) * 0.66 - Math.sin(h) * 0.10], h + PI + 0.5); base[0] = null; cam(port({ p: mid, yaw: [h + PI - 0.86, h + PI - 0.74], d: [2.3, 2.1], u: 0.02, x: 0.5, y: 0.43, f: 36, T: 5 })); split(0.5, 0, 1); look(head(1), head(0)); face('normal', 'smile'); yield 0.3; yield talk(T.lo2.slice(1)); yield 0.9; };

    // ================= rail：自分の指で、昼を終わらせる =================
    var RS = 956.7;
    function tesuri(i, k) { var d = i ? -1 : 1; base[i] = function () { function e(n) { var v = at(RS + 0.44, d * 0.50 + n * 0.17, 95.985); return te(i, v, [-n * 0.10, -0.10, 1], [0, -1, -0.05], k ? k.a : 1, 0.25, 0.065, [n * 0.8, -0.5, -0.6]); } return { L: e(1), R: e(-1) }; }; hands(i); }
    LIST.rail = function* () {
      var h = TS.yaw(RS), m = at(RS, 0, 95), r = { k: 0, v: 0, say: 0, c: 0, a: 0 }, q = ringAt(); SN.music('rail'); Z.FL.keeper(); M.walk(0, [at(RS - 3.2, 0.50, 95), at(RS, 0.50, 95)], 1.3, { end: function () { tesuri(0, r); tesuri(1, r); tween(r, 'a', 1, 0.7); } }); M.walk(1, [at(RS - 3.2, -0.50, 95), at(RS, -0.50, 95)], 1.3); split(0.5, 0, 1); look(q, q); face('normal', 'normal'); sky({ day: 0 });
      cam(function (t) { var k = K(t, 5), E = at(RS - lerp(5.2, 4.3, k), 0, 95 + lerp(1.15, 1.05, k)); return aimed(E, add(m, [0, 1.35, 0]), 0.5, lerp(0.74, 0.73, k), 44); }); yield 4.2;
      // 長おしの間だけ、昼が 流れる。はなすと、止まる
      H.hands = true; cam(function (t) { var k = r.k, E = at(RS - lerp(4.3, 5.8, k), 0, 95 + lerp(1.05, 1.4, k)); return aimed(E, add(m, [0, 1.35, 0]), 0.5, lerp(0.73, 0.76, k), lerp(44, 40, k)); }, 0.01);
      yield function (dt) { var on = SC.inp && (SC.inp.hold.jump || Z.press()); r.v += ((on ? 1 : 0) - r.v) * (1 - Math.exp(-dt * 6)); r.k = Math.min(1, r.k + dt * r.v / 7.5); H.hold('時を すすめる', r.k); if (on) r.c = 1; else if (r.c && r.v < 0.25 && r.say < 2 && r.k > 0.12 && r.k < 0.92) { r.c = 0; r.say++; if (r.say === 1) { H.say(0, B.tomete[0][1], B.tomete[0][2]); } } V.mood({ day: day(r.k) }); if (SN.flow) SN.flow(r.k, r.v); return r.k >= 1; };
      H.hands = false; H.hold(null); if (SN.flow) SN.flow(1, 0); M.tone[1] = 0; snd('hitotsu', 1); yield 0.5; sp.o = 0; V.mood({ day: 0 }); solo(0); X.ringAt(add(m, [0, 1.1, 0]), COL.w, 3, 1.2, 1); yield 1.2; };
    function day(k) { return k < 0.5 ? sm(0.08, 0.55, k) * 1.0 : lerp(1.0, 2.0, sm(0.55, 1.0, k)); }

    // ================= moon：こわいのに、きれい =================
    //   紅い月は、山の右の肩から のぼる（方位 −17°→−13°、高さ 14°→31°。山の端は その方位で 22〜24°）。時の輪は、月に ひかれるように 上がって、月を 輪の中に おさめる
    LIST.moon = function* () {
      var h = TS.yaw(RS), m = at(RS, 0, 95), q0 = TS.at(967, 0, 102.5), r = { a: 0, x: 0.16, v: 0, w: 0, l: 0, m: 0, u: 0, s: 0 }, MD0 = sora(-17, 14), MD1 = sora(-13, 31), EY = at(RS - 5.2, 1.25, 95.95), rl = at(RS + 0.44, 0, 95.985), br = { k: 0, on: 0 }, W0 = 0.36, q1 = add(EY, MD1.map(function (v) { return v * 17; }));
      function wak() { return mix(q0, q1, r.u); } X.wak.at = q0.slice(); deco({ put: function () { V.env.md = KV.nrm(mix(MD0, MD1, r.m)); X.wak.at = wak(); X.wak.yaw = lerp(TS.yaw(960), Math.atan2(MD1[0], MD1[2]), r.u); } });
      M.tone = [0, 0]; solo(0); SN.music(null); X.wak.sp = 0; sky({ day: 0, moon: 0, md: MD0, ms: 0.108 }); pair(RS, W0, 95, [0, 0]); look(q0, q0); face('normal', 'normal');
      // 手すりの上で、小指が ふれる
      function yubi(i) { var d = i ? 1 : -1; return function () { return te(i, [rl[0] - d * Math.cos(h) * r.x, rl[1], rl[2] + d * Math.sin(h) * r.x], [d * 0.10, -0.10, 1], [0, -1, -0.05], 1, 0.14, 0.065, [d * 0.8, -0.5, -0.6]); }; }
      down(0); down(1); hands(0, null, yubi(0)); hands(1, yubi(1)); cam(port({ p: add(rl, [0, 0.02, 0.02]), yaw: [h + PI - 0.30, h + PI - 0.12], d: [0.95, 0.74], u: [0.50, 0.40], x: 0.5, y: 0.52, f: 32, T: 5 })); ao(0.16); yield 1.3; tween(r, 'x', 0.062, 1.5); yield 1.45; snd('fureru', 1); X.flash(add(rl, [0, 0.05, 0]), COL.w, 0.34, 0.8); yield 0.6; yield talk(T.mo1); yield 0.3;
      cam(port({ p: mid, yaw: [h + 0.10, h + 0.03], d: [1.55, 1.42], u: 0.0, x: 0.5, y: 0.42, f: 35, T: 6 })); ao(0.5); look(head(1), head(0)); face('surprise', 'surprise'); M.link.p = null; M.link.h = 0.84; hands(0); hands(1); tween(M.link, 'k', 1, 0.6); yield 0.9; yield talk(T.mo2); yield 0.4;
      // 二人の顔が、紅く 染まっていく
      SN.music('moon'); tween(md, 'moon', 0.45, 3.0); deco({ put: function () { V.env.moon = md.moon; } }); look(add(q1, [0, 20, 60]), add(q1, [0, 20, 60])); face('normal', 'normal'); yield 2.6;
      // 山のむこうから、月。二人の背中ごしに、ゆっくり 引いていく
      pair(RS, W0, 95, [-0.16, -0.16]); M.link.k = 1; base = [null, null]; down(0); down(1); tween(r, 'm', 1, 13, function (k) { return sm(0, 1, k) * 0.35 + k * 0.65; }); tween(r, 'u', 1, 12); tween(md, 'moon', 1, 5); cam(function (t) { var k = K(t, 11), E = mix(at(RS - 2.9, 0.55, 96.25), EY, k), f = lerp(36, 47, k) + (C.tall() ? 12 : 0); return { E: E, A: C.aim(E, add(m, [0, 1.25, 0]), lerp(0.5, 0.48, k), lerp(0.84, 0.90, k), f), f: f }; }); yield 8.0; if (!SC.sent) { SC.sent = 1; Z.FL.result(); } yield 2.5;
      // 広場では、時守も ふりかえって 見ている。止まった 時計の中を、月が のぼっていく
      (function () { var t = TS.at(889, -2.6, 88), y = TS.yaw(889), a = { on: 1, x: t[0], y: 88, z: t[2], yaw: y, clip: 'hiza', hold: 0.30, f: 0.01, fire: 0, ring: 0.95, bare: 1 }, c = [t[0] - Math.sin(y) * 0.95, 90.50, t[2] - Math.cos(y) * 0.95]; F.act = a; tween(a, 'hold', 0.92, 3.0); M.hide = [1, 1];
        cam(function (t) { var k = K(t, 6), D = lerp(4.0, 4.35, k), E = add(c, MD1.map(function (v) { return -v * D; })); return { E: E, A: C.aim(E, add(E, MD1.map(function (v) { return v * 900; })), 0.5, 0.30, 52), f: 52 + (C.tall() ? 10 : 0) }; }); })(); yield 4.2;
      // 顔
      M.hide = [0, 0]; face('normal', 'normal'); cam(port({ p: mid, yaw: [h - 0.20, h - 0.10], d: [1.75, 1.5], u: -0.05, x: 0.5, y: 0.42, f: 34, T: 9 })); ao(0.5); yield 1.8; face('gentle'); yield talk(T.mo3); yield 0.9; look(undefined, head(0)); yield talk(T.mo4, function () { face(undefined, 'smile'); }); yield 1.2;
      // 時の輪が 回りだす。光の道が、手すりまで のびる
      look(q1, q1); X.wak.r = 0; tween(r, 'v', 2.6, 5, function (k) { return k * k; }); deco({ put: function () { var d = st.w - (r.l || st.w); r.l = st.w; r.w += d * r.v; X.wak.r = r.w; X.wak.sp = r.v * 3; } }); snd('wamawari', 1); SN.music('moon2'); br.on = 1; tween(br, 'k', 1, 3.2); deco({ life: michi }); cam(function (t) { var k = K(t, 6), E = mix(at(RS - 5.2, 1.25, 95.95), at(RS - 6.4, 1.52, 95.9), k), f = 46 + (C.tall() ? 12 : 0); return { E: E, A: C.aim(E, add(m, [0, 1.25, 0]), 0.48, 0.90, f), f: f }; }); yield 4.0;
      function path(u) { var a = at(RS + 0.6, 0, 96.05), e = wak(), c = mix(a, [e[0], e[1] - 1.35, e[2]], u); c[1] += 0.45 * Math.sin(u * PI); return c; }
      function michi(Q) { if (!br.on) return; var n = 17, i, u, e = wak(), a = X.wak.yaw, x = Math.cos(a) * 0.74, z = -Math.sin(a) * 0.74, c0, kk; for (i = 0; i < n; i++) { u = (i + 0.4) / n; kk = sm(u - 0.12, u + 0.02, br.k); if (kk < 0.02) continue; c0 = path(u); Q.ribbon([c0[0] - x, c0[1], c0[2] - z], [c0[0] + x, c0[1], c0[2] + z], 0.11, COL.g, 0.80 * kk, 1.3, 0.3); Q.ribbon([c0[0] - x, c0[1], c0[2] - z], [c0[0] + x, c0[1], c0[2] + z], 0.035, COL.w, 0.9 * kk, 1.5, 0.3); } Q.sheet(3, e[0], e[1], e[2], 2.55, 2.55, [1, 0.72, 0.48], 0.8 * br.k, 0, 0.05, 0, 1.4); }
      // 行こっか
      br.on = 0; cam(port({ p: mid, yaw: [h - 0.04, h - 0.10], d: [1.62, 1.48], u: 0, x: 0.5, y: 0.42, f: 34, T: 8 })); ao(0.5); look(head(1), head(0)); face('gentle', 'normal'); yield 0.8; yield talk(T.mo5); yield 0.3; face(undefined, 'surprise'); yield talk(T.mo6); yield 0.6; face('joy'); snd('tsuku', 0.8); yield talk(T.mo7); face('grin', 'smile'); yield 0.6;
      // 手を引いて、月の中へ。大きな 紅い月に、二つの影
      br.on = 1; base = [null, null]; free(0); free(1); (function () { var t0 = st.w; [0, 1].forEach(function (i) { var g = M.g(i), sd = i ? -1 : 1; M.stand(i, path(0.30), h, 'run'); g.t = i * 0.25; g.rate = 0.8; M.act[i] = function () { var u = cl(0.34 + (st.w - t0) * 0.115 - (i ? 0.022 : 0), 0, 0.985), c = path(u), a = X.wak.yaw; g.x = c[0] + Math.cos(a) * 0.34 * sd; g.y = c[1]; g.z = c[2] - Math.sin(a) * 0.34 * sd; g.yaw = a; }; }); })(); M.link.k = 1; M.link.h = 0.84; look(null, null); face('grin', 'smile'); snd('hikari', 1); SN.music('moon3'); var ma = Math.max(3.4, (SN.wait ? SN.wait() : 0) + 2.7);      // 光の中で、ふしが はじめて レの音へ 着く。その時に、まっ白になる
      cam(function (t) { var k = K(t, 5), e = wak(), D = lerp(15.5, 17.5, k); return { E: [e[0] - MD1[0] * D, Math.max(95.5, e[1] - MD1[1] * D), e[2] - MD1[2] * D], A: [e[0], e[1] - 0.15, e[2]], f: lerp(24, 20.5, k) + (C.tall() ? 8 : 0) }; }); yield ma - 1.1; tween(st, 'white', 1, 1.5); yield 4.2; };

    // ================= last：あしたは、来た =================
    LIST.last = function* () {
      var P = [-34, 0.9, -262], bx = [P[0] + 0.9, P[1], P[2] + 0.4]; M.hide = [1, 1]; solo(1); SN.music(null); X.wa = 0; X.sea = 0; sky({ day: 0.0, moon: 0, asa: 1 }); deco({ put: function () { V.put('asa', [P[0], P[1], P[2], PI, 1], { t: 1 }); V.put('posuto', [bx[0], bx[1], bx[2], PI, 1], { t: 1 }); } });
      st.white = 1; tween(st, 'white', 0, 2.0); cam(function (t) { var k = K(t, 9), E = [bx[0] - lerp(1.30, 1.05, k), bx[1] + lerp(1.12, 0.98, k), bx[2] - lerp(4.3, 3.5, k)], f = 42 + (C.tall() ? 14 : 0); return { E: E, A: C.aim(E, [bx[0], bx[1] + 0.95, bx[2]], C.tall() ? 0.36 : 0.33, 0.62, f), f: f }; }); yield 3.4; snd('kagi', 1); yield 1.1; snd('tobira', 1); yield 1.5; snd('kaban', 1); yield 2.2; snd('tobira', 0.8, 1); yield 1.2;
      cam(function (t) { var k = K(t, 7), E = [bx[0] - 0.02, bx[1] + 0.56, bx[2] - lerp(1.42, 1.22, k)], f = 36 + (C.tall() ? 10 : 0); return { E: E, A: C.aim(E, [bx[0], bx[1] + 0.82, bx[2]], C.tall() ? 0.42 : 0.40, 0.56, f), f: f }; }); ao(0.4); yield 3.0; tween(st, 'white', 1, 1.6); yield 1.7; };
    SC.LIST = LIST; return SC;
  };
})(typeof window !== 'undefined' ? window : globalThis);

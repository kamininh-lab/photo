// 第6章 第4話「甲突川」：場面の台本。title はじめの画面・open 日の沈んだ川・mid むこうからの輪・end 結び
//   台本は function* で書く。yield 秒 = 待つ、yield 関数 = 関数が true を返すまで待つ。とばすと、end(true) だけが動く（進め方は 第3話 si_scene.js と同じ）
//   場面ごとの「見る人に感じてほしい事」：title もう すぐ そこなのに ／ open 手をのばしても、もどされる ／ mid だれかが、むこうにいる ／ end 手が届かなくても、届くものがある
//   むこう岸の人影は、さいごまで 顔を見せない。だれかは言わない（主君の決めた事）。町の人は、二人に気づかない
//   カメラの決まり：目は、二人の腰より上。水平線はかたむけない
(function (G) {
  'use strict';
  var UP = G.UP, KW = UP.KW, PI = Math.PI, TAU = PI * 2, cl = UP.cl, sm = UP.sm, lerp = UP.lerp, ease = UP.ease, IDS = UP.IDS, T = UP.TALK, rel = UP.rel, add = UP.vadd, mix = UP.vmix, FL = 0.55, BS = KW.BR[0].s, JADE = [0.42, 1.0, 0.80];
  UP.newScenes = function (Z) {
    var P = Z.P, H = Z.H, SN = Z.SN, SP = Z.SP, C = Z.C, X = Z.X, st = Z.st, opt = Z.opt, GS = Z.GS, W = null, SC = { on: null, t: 0 }, cur = null, tw = [], LIST = {}, props = [];
    // ---------- 進め方 ----------
    SC.run = function (n) { W = Z.W; tw = []; SC.t = 0; SC.on = n; st.sc = 'scene'; st.late = []; props = []; H.menu(false); H.done(null); H.mode('play'); H.scene(true); H.skip(false); H.hint(''); H.why(null); H.card(null); H.hush(); SN.hush(0); SN.still(false); cur = { n: n, g: LIST[n].play(), w: 0, f: null }; };
    SC.tick = function (dt) {
      var i, q, r, n = 0; for (i = tw.length - 1; i >= 0; i--) { q = tw[i]; q.t += dt; r = cl(q.t / q.T, 0, 1); q.o[q.k] = lerp(q.a, q.b, q.e ? q.e(r) : ease(r)); if (r >= 1) tw.splice(i, 1); } if (!cur) return; SC.t += dt; if (SC.t > 0.7) H.skip(!st.white && !st.dark);
      while (cur && n++ < 30) { if (cur.w > 0) { cur.w -= dt; if (cur.w > 0) return; } if (cur.f) { if (!cur.f(dt)) return; cur.f = null; } q = cur; r = cur.g.next(); if (cur !== q) return; if (r.done) { done(false); return; } if (typeof r.value === 'function') cur.f = r.value; else cur.w = r.value || 0; dt = 0; } };
    function done(skip) { var c = cur; if (!c) return; cur = null; SC.on = null; tw = []; props = []; st.slow = 1; Z.deco.length = 0; H.endStory(); H.scene(false); H.skip(false); H.card(null); LIST[c.n].end(skip); }
    SC.skip = function () { if (cur) { SN.play('ui', 0.7); done(true); } }; SC.stop = function () { cur = null; SC.on = null; tw = []; props = []; st.slow = 1; Z.deco.length = 0; H.endStory(); H.card(null); };
    SC.put = function (put) { for (var i = 0; i < props.length; i++) props[i](put); };
    function tween(o, k, v, sec, e) { tw = tw.filter(function (q) { return q.o !== o || q.k !== k; }); if (!(sec > 0)) { o[k] = v; return; } tw.push({ o: o, k: k, a: o[k] || 0, b: v, T: sec, t: 0, e: e }); }
    function lin(k) { return k; } function talk(L, on) { var fin = 0; H.story(L, { line: on, end: function () { fin = 1; } }); return function () { return fin; }; }
    function snd(n, v, k) { SN.play(n, v === undefined ? 1 : v, null, null, k); } function flash(k) { st.fl = Math.max(st.fl, opt.calm ? k * 0.4 : k); } function deco(f) { Z.deco.push(f); return f; }

    // ---------- 人 ----------
    function begin() { P.free(); P.hide = [0, 0]; P.act = [null, null]; P.arm = [null, null]; P.eye = [null, null]; X.clear(); X.stone = false; X.fly = null; X.shard = null; SP.clear(); C.jolt = 0; Z.focus = null; P.face(0, 'auto'); P.face(1, 'auto'); }
    function face(a, b) { if (a) P.face(0, a); if (b) P.face(1, b); } function look(a, b) { if (a !== undefined) P.eye[0] = a; if (b !== undefined) P.eye[1] = b; }
    function head(i) { return function () { var g = P.g(i); return [g.x, g.y + (i ? 1.47 : 1.40), g.z]; }; } function mid() { return mix(head(0)(), head(1)(), 0.5); }
    function near(i, l, u, f) { return P.near(P.g(i), l, u, f); } var Y = KW.yaw;      // 川かみの向き。+PI/2 = こちら岸（左）、−PI/2 = むこう岸（右）
    // 船着き場に ならんで立つ：紅が 川かみ側。yaw = むこう岸を見る
    function pier(s, turn) { var y = Y(s) + (turn === undefined ? -PI / 2 : turn); P.stand(0, KW.pos(s + 0.44, KW.PD + 0.75, FL), y); P.stand(1, KW.pos(s - 0.46, KW.PD + 0.95, FL), y); }
    // 川かみを向いて ならぶ：紅が 川のほう、蒼が 岸のほう
    function up(s, turn) { var y = Y(s) + (turn || 0); P.stand(0, KW.pos(s + 0.2, KW.PD + 0.50, FL), y); P.stand(1, KW.pos(s, KW.PD + 1.42, FL), y); }
    function hands(i, L, R) { P.arm[i] = function () { var o = {}; if (L) o.L = L(); if (R) o.R = R(); return o; }; }
    // ---------- 撮り方 ----------
    function cam(f, sec) { C.shot(f, sec || 0); } function wideK() { return C.tall() ? 1.34 : 1; }
    function dolly(e0, e1, a0, a1, sec, f0, f1) { return function (t) { var k = ease(cl(t / sec, 0, 1)), g = C.tall() ? 13 : 0; return { E: mix(e0, e1, k), A: mix(a0, a1, k), f: lerp(f0, f1 === undefined ? f0 : f1, k) + g }; }; }
    // 人をうつす：p = 場所（関数）、yaw = どちらから、d 距離、u 目の高さの差、(x, y) = 画面のどこに。[はじめ, 終わり] と書くと、T 秒かけて動く
    function port(o) { return function (t) { var k = ease(cl(t / (o.T || 5), 0, 1)); function L(a) { return typeof a === 'object' ? lerp(a[0], a[1], k) : a; } var p = typeof o.p === 'function' ? o.p() : o.p, y = L(o.yaw), d = L(o.d) * wideK(), f = L(o.f) + (C.tall() ? 12 : 0), E = [p[0] + Math.sin(y) * d, p[1] + L(o.u), p[2] + Math.cos(y) * d]; return { E: E, A: C.aim(E, p, C.tall() ? 0.5 + (L(o.x) - 0.5) * 0.5 : L(o.x), C.tall() ? L(o.y) * 0.80 : L(o.y) < 0.5 ? L(o.y) - 0.11 : L(o.y), f), f: f }; }; }
    // 水の上を 跳ねる物：L = [[s, d], …] を 順に。f(i, 場所) = ふれた時。終わると true
    function hopper(L, v, h, f) { var i = 0, u = 0; X.fly = KW.pos(L[0][0], L[0][1], 0.1); return function (dt) { var a = L[i], b = L[i + 1], l, p; if (!b) return true; l = Math.hypot(b[0] - a[0], b[1] - a[1]); u += dt * v / l; if (u >= 1) { i++; u -= 1; f(i, KW.pos(b[0], b[1], 0), i === L.length - 1); a = L[i]; b = L[i + 1]; if (!b) return true; } p = Math.max(0, Math.min(1, u)); X.fly = KW.pos(lerp(a[0], b[0], p), lerp(a[1], b[1], p), 0.08 + h * 4 * p * (1 - p)); return false; }; }

    // ================= title：船着き場の二人。うしろに、石橋の灯と 桜島 =================
    SC.title = function () {
      begin(); UP.sky.k = 0.25; P.stand(0, KW.pos(0.25, KW.PD + 0.55, FL), 0); P.stand(1, KW.pos(-0.05, KW.PD + 1.42, FL), 0); var g = P.g(0), h = P.g(1), M; g.yaw = Y(0) - 0.42; h.yaw = Y(0) + 0.20; M = [(g.x + h.x) / 2, FL + 1.18, (g.z + h.z) / 2]; X.shard = KW.pos(4, -16, 1.5); X.shardk = 0.7; look(X.shard, add(head(0)(), [0, 0, 0])); P.eye[1] = KW.pos(14, -15, 1.4); face('smile', 'normal');
      hands(0, null, function () { return { p: near(0, -0.20, 1.02, 0.22), k: 0.9, o: 0.5, pole: [-0.7, -0.6, -0.3] }; });
      C.titleAt = function (t) { var q = C.tall() ? 52 : 38, E = add(M, KW.dir(0, (C.tall() ? 4.9 : 3.9), -1.55 + 0.10 * Math.sin(t * 0.18), 0.36 + 0.03 * Math.sin(t * 0.23))); return { E: E, A: C.aim(E, M, C.tall() ? 0.5 : 0.60, C.tall() ? 0.47 : 0.59, q), f: q }; };
    };

    // ================= open：手をのばしても、もどされる =================
    LIST.open = {
      play: function* () {
        var i, r = { k: 0 }, c = X.shard, y = Y(BS) - PI / 2, run, n; begin(); UP.sky.k = 0; st.fl = 1.4; SN.music('open'); up(0, -0.05); face('smile', 'normal'); look(KW.pos(260, 30, 26), KW.pos(260, 30, 26));
        // うしろ姿と、日の沈んだ川
        cam(port({ p: mid, yaw: [Y(0) + PI + 0.16, Y(0) + PI + 0.02], d: [6.4, 4.2], u: [0.75, 0.35], x: 0.36, y: 0.51, f: 42, T: 9 })); yield 2.6; yield talk(T.op1); yield 0.6;
        // むこう岸に、かけらの光
        X.shard = KW.pos(0.5, -15.2, 1.7); X.shardk = 0; tween(X, 'shardk', 1, 1.2); snd('toki', 1); yield 0.5; look(X.shard, X.shard); pier(0, -1.0); face('surprise', 'surprise');
        cam(port({ p: mid, yaw: Y(0) - 1.32, d: [2.5, 2.2], u: 0.05, x: 0.47, y: 0.44, f: 36, T: 5 })); yield 0.7; yield talk(T.op2); yield 0.3;
        pier(0); look(X.shard, X.shard); cam(function (t) { var k = ease(cl(t / 5, 0, 1)), E = KW.pos(-1.7, KW.PD + lerp(4.6, 3.7, k), 2.35), q = lerp(44, 36, k) + (C.tall() ? 12 : 0); return { E: E, A: C.aim(E, X.shard, 0.64, 0.50, q), f: q }; }); hands(0, null, function () { return { p: near(0, -0.16, 1.32, 0.55), k: r.k, o: 0.3, pole: [-0.5, -0.7, 0] }; }); tween(r, 'k', 1, 0.5); yield 1.2; face('grin', 'normal'); yield talk(T.op3);
        // 橋を 走って渡る。まん中で、時間が ねじれる
        P.arm = [null, null]; run = function (d0, v, fr) { [0, 1].forEach(function (i) { var g, d = d0 + i * 1.3, s = BS + (i ? -0.72 : 0.72); P.stand(i, KW.pos(s, d, KW.deck(d) + 0.02), y, 'run'); g = P.g(i); g.t = (g.t || 0) + i * 0.2; P.act[i] = function (dt) { d -= (v.v || 0) * dt; var p = KW.pos(s, d, KW.deck(d) + 0.02); g.x = p[0]; g.y = p[1]; g.z = p[2]; g.yaw = y; }; }); look(KW.pos(BS, -60, 5), KW.pos(BS, -60, 5)); };
        function follow(a, f) { return function (t) { var m = mid(), E = add(m, KW.dir(BS, a[0], a[1], a[2])), q = f + (C.tall() ? 14 : 0); return { E: E, A: C.aim(E, m, C.tall() ? 0.5 : a[3], 0.42, q), f: q }; }; }
        n = { v: 5.2 }; run(15, n); face('grin', 'smile'); SN.music('open'); cam(follow([5.4, -3.4, 0.35, 0.42], 44)); for (i = 0; i < 7; i++) { snd('kutsu', 0.8); yield 0.27; }
        st.white = 0; snd('nejire', 1); tween(st, 'white', 1, 0.45); X.warp = 1; yield 0.5; run(25.5, n); cam(follow([3.0, -4.6, 0.55, 0.46], 46)); tween(st, 'white', 0, 0.5); for (i = 0; i < 5; i++) { snd('kutsu', 0.8); yield 0.27; }
        // 立ちどまる。さっきと 同じ灯
        n.v = 0; i = KW.deck(19) + 0.02; P.stand(0, KW.pos(BS + 0.42, 19.3, i), y + 0.5, 'idle', 0.25); P.stand(1, KW.pos(BS - 0.42, 19.9, i), y + 0.9, 'idle', 0.25); c = KW.pos(BS + 2.42, 11, KW.deck(11) + 1.5); look(c, c); face('surprise', 'normal'); cam(port({ p: mid, yaw: [y - 0.50, y - 0.38], d: [2.7, 2.4], u: 0.06, x: 0.46, y: 0.43, f: 38, T: 6 })); yield 0.7; yield talk(T.op4); yield 0.2;
        // もう一度、もう一度
        for (var j = 0; j < 2; j++) { st.white = 1; tween(st, 'white', 0, 0.3); snd('nejire', 0.7); run(8 - j * 3, { v: 6 }); cam(follow(j ? [4.5, 3.5, 0.5, 0.56] : [4.2, -3.8, 0.9, 0.42], 46)); for (i = 0; i < 3; i++) { snd('kutsu', 0.7); yield 0.24; } tween(st, 'white', 1, 0.22); yield 0.25; }
        // 岸へ もどった二人
        pier(0); st.white = 1; tween(st, 'white', 0, 0.8); X.shard = KW.pos(0.5, -15.2, 1.7); look(X.shard, X.shard); face('sad', 'sad'); cam(port({ p: mid, yaw: [Y(0) + 1.95, Y(0) + 2.15], d: [4.4, 3.5], u: [0.55, 0.35], x: 0.34, y: 0.50, f: 42, T: 9 })); yield 1.0; yield talk(T.op5); yield 0.4;
        // けった小石。波紋の中だけ、昼の空
        cam(port({ p: head(0), yaw: Y(0) - 1.20, d: [1.9, 1.75], u: -0.02, x: 0.54, y: 0.46, f: 36, T: 4 })); look(KW.pos(0.9, KW.PD - 4, 0), X.shard); yield 1.1; snd('keru', 1); i = KW.pos(1.0, KW.PD - 5.5, 0);
        cam(function (t) { var k = ease(cl(t / 5, 0, 1)), E = KW.pos(-1.4, KW.PD + 1.2, 2.55), q = 46 + (C.tall() ? 10 : 0); return { E: E, A: C.aim(E, KW.pos(1.2, KW.PD - 6.2, 0), 0.50, 0.52, q), f: q }; }); yield hopper([[0.6, KW.PD - 0.6], [1.0, KW.PD - 4.6]], 7, 0.5, function () { }); X.fly = null; snd('pasha', 1); X.splash(i, 0.8); X.ringAt(KW.pos(1.0, KW.PD - 4.6, 0), 0, 1, 1, 1.0, 5.5); snd('toki', 0.9); yield 1.5; face('surprise', 'surprise'); look(i, i);
        yield talk(T.op6); cam(port({ p: mid, yaw: [Y(0) - 1.55, Y(0) - 1.35], d: 2.6, u: 0.0, x: 0.50, y: 0.44, f: 36, T: 6 })); X.ringAt(i, 0, 0.6, 0.7, 1.1, 4); look(i, head(0)); yield 0.3; yield talk(T.op7, function (q) { if (q.who === 'kurenai') { face('serious', 'smile'); look(head(1), head(0)); } });
        // 川かみを見る。長い 長い川
        up(0, 0); look(KW.pos(300, 0, 2), KW.pos(300, 0, 2)); cam(dolly(KW.pos(-3.6, KW.PD + 0.4, 2.3), KW.pos(-4.6, KW.PD - 0.4, 5.0), KW.pos(20, 3, 1.2), KW.pos(40, 2, 0.4), 7, 44, 48)); yield 1.3; yield talk(T.op8.slice(0, 1)); face('grin', 'smile'); look(head(1), head(0)); P.g(0).yaw += 0.55; P.g(1).yaw -= 0.55;
        cam(port({ p: mid, yaw: [Y(0) - 0.16, Y(0) - 0.04], d: [2.5, 2.25], u: 0, x: 0.5, y: 0.45, f: 36, T: 6 })); yield 0.4; yield talk(T.op8.slice(1)); yield talk(T.op9); snd('ishi', 0.5); yield 0.4;
        cam(port({ p: mid, yaw: Y(0) + PI - 0.05, d: [4.2, 7.5], u: [0.5, 1.6], x: 0.5, y: 0.66, f: 46, T: 6 })); look(KW.pos(200, 0, 1), KW.pos(200, 0, 1)); P.g(0).yaw = P.g(1).yaw = Y(0) - 0.1; H.card(['第6章　第4話', 'むこう岸', '']); snd('tsuku', 0.6); yield 3.4; H.card(null); yield 0.4; },
      end: function () { X.shard = null; X.stone = true; Z.W.from('p0'); } };

    // ================= mid：だれかが、むこうにいる =================
    LIST.mid = {
      play: function* () {
        var s = KW.PIER[5], i, p, L; begin(); UP.sky.k = 1.02; st.fl = 1; SN.music('mid'); up(s, -0.2); face('smile', 'smile'); look(head(1), head(0)); P.g(0).yaw += 0.45; P.g(1).yaw -= 0.45;
        cam(port({ p: mid, yaw: [Y(s) - 0.40, Y(s) - 0.28], d: [3.3, 2.8], u: [0.15, 0.05], x: 0.42, y: 0.46, f: 40, T: 7 })); yield 1.2; yield talk(T.mid1); yield 0.3;
        // しずかになる。暗いむこうから、輪が 一つずつ 近づいてくる
        SN.hush(0.9); pier(s, -1.25); look(KW.pos(s + 7, -16, 0.2), KW.pos(s + 7, -16, 0.2)); cam(function (t) { var k = ease(cl(t / 7, 0, 1)), E = KW.pos(s - 1.5, KW.PD + 4.0, 2.55), q = lerp(48, 42, k) + (C.tall() ? 12 : 0); return { E: E, A: C.aim(E, KW.pos(s + 4.5, lerp(-9, -2, k), 0), 0.50, 0.40, q), f: q }; }); yield 1.5;
        L = [[9.5, -15, 0.30], [7.6, -8.6, 0.34], [6.0, -3.0, 0.38], [4.6, 1.8, 0.42], [3.5, 5.8, 0.46], [2.6, 9.0, 0]]; for (i = 0; i < L.length; i++) { p = KW.pos(s + L[i][0], L[i][1], 0); X.ringAt(p, 2, 0.9, 1, 0.75, 4.2); X.splash(p, 0.7, [1, 0.9, 0.85], 10); snd('pasha', 0.45 + i * 0.09, i % 2); SN.hop(5 - i, 1, 'ok'); if (i === 2) face('surprise', 'surprise'); yield 0.62 - i * 0.07; }
        look(KW.pos(s + 2.6, 8.6, 0), KW.pos(s + 2.6, 8.6, 0)); snd('chapun', 0.5); yield 1.5; cam(port({ p: mid, yaw: [Y(s) - 1.35, Y(s) - 1.25], d: [2.35, 2.1], u: 0.03, x: 0.5, y: 0.44, f: 36, T: 5 })); yield 0.5; yield talk(T.mid2, function (q) { if (q.who === 'kurenai') look(KW.pos(s + 9, -20, 1.5), undefined); }); yield 0.5;
        // むこう岸は、暗い
        face('serious', 'normal'); look(KW.pos(s + 9, -20, 1.5), KW.pos(s + 9, -20, 1.5)); cam(function (t) { var k = ease(cl(t / 6, 0, 1)), E = KW.pos(s - 1.6, KW.PD + 3.6, 2.15), q = lerp(40, 33, k) + (C.tall() ? 12 : 0); return { E: E, A: C.aim(E, KW.pos(s + 6, -18, 2.4), 0.55, 0.46, q), f: q }; }); yield 1.0; yield talk(T.mid3); yield 2.2; cam(port({ p: mid, yaw: Y(s) - 1.15, d: 2.5, u: 0.03, x: 0.5, y: 0.45, f: 36, T: 5 })); face('calm', 'normal'); look(head(1), head(0)); yield talk(T.mid4, function (q) { if (q.who === 'kurenai') { face('serious', 'smile'); look(KW.pos(s + 40, -6, 2), head(0)); } }); SN.hush(0); yield 0.5; },
      end: function () { X.stone = true; SN.hush(0); Z.W.from('p5'); } };

    // ================= end：手が届かなくても、届くものがある =================
    LIST.end = {
      play: function* () {
        var i, p, a, a0, b0, L, K = { al: 0, n: 'kage1' }, hand = { k: 0, h: 0 }, q = { r: 0.085, p: null, y: 0 }, gs = 2318, gd = -11.5, sh = Math.max(0, KW.shoreAt(gs, gd)), sky = 1.72, near0, ring = { a: 0, R: 0.5, k: 0, h: 0 }; LIST.end.sent = 0; begin(); UP.sky.k = 1.56; SN.music(null); SN.hush(0);
        // 川原に着いた石。しずかに ゆれて、とまる
        P.hide = [1, 1]; props.push(function (put) { put('ishi2', KW.put(gs, gd, sh + 0.06, 0.6 + 0.4 * Math.exp(-SC.t * 2) * Math.sin(SC.t * 20), 0.20, 0.05), { gw: [0.10, 0.07, 0.05] }); }); q = KW.pos(gs + 0.5, gd + 0.9, sh + 0.75); X.lights = [{ p: [q[0], q[1], q[2], 1.5], c: [1.0, 0.62, 0.30] }]; q = { r: 0.085, p: null, y: 0 }; cam(function (t) { var k = ease(cl(t / 5.5, 0, 1)), E = KW.pos(gs - lerp(1.75, 1.10, k), gd + lerp(1.0, 0.72, k), sh + lerp(0.72, 0.46, k)), f = 42 + (C.tall() ? 10 : 0); return { E: E, A: C.aim(E, KW.pos(gs, gd, sh + 0.05), 0.5, 0.60, f), f: f }; }); yield 2.9; snd('ishi', 0.25); yield talk(T.end1); yield 0.5;
        // 川の長さが、もどる。はじめの船着き場
        snd('toki', 0.8); tween(st, 'white', 1, 0.9); yield 1.0; props = []; X.lights = []; P.hide = [0, 0]; UP.sky.k = sky; pier(0); look(KW.pos(0.5, -15, 1.6), KW.pos(0.5, -15, 1.6)); face('surprise', 'surprise'); SN.music('end'); cam(port({ p: mid, yaw: [Y(0) + 1.90, Y(0) + 2.02], d: [6.0, 4.6], u: [0.7, 0.45], x: 0.34, y: 0.54, f: 42, T: 7 })); tween(st, 'white', 0, 1.4); yield 2.2; yield talk(T.end2); yield 0.8;
        // 暗がりから、かけらが 跳ねて返ってくる
        X.kage = { s: 0, al: 0, n: 'kage1' }; X.flyk = 'kakera'; X.flyr = 0.13; X.flyc = undefined; L = [[0.5, -12.2], [0.75, -6.2], [0.55, -0.8], [0.80, 3.8], [0.60, 7.6], [0.62, 10.4], [0.50, KW.PD - 0.1]]; look(function () { return X.fly || KW.pos(0.5, 10, 1); }, function () { return X.fly || KW.pos(0.5, 10, 1); }); snd('nage', 0.35, 1);
        cam(function (t) { var E = KW.pos(-1.9, KW.PD + 3.3, 2.15), f = 44 + (C.tall() ? 12 : 0); return { E: E, A: C.aim(E, KW.pos(0.5, 0, 0.5), 0.60, 0.50, f), f: f }; }); hands(0, function () { return { p: near(0, 0.05, 1.00, 0.38), k: hand.h, o: 0.9, pole: [0.8, -0.5, -0.2] }; }, function () { return { p: near(0, -0.05, 1.00, 0.38), k: hand.h, o: 0.9, pole: [-0.8, -0.5, -0.2] }; }); yield 0.25;
        yield hopper(L, 9.2, 0.62, function (i, p, last) { if (last) return; X.ringAt(p, 2, 1, 1, 0.9, 4.4); X.splash(p, 0.8, JADE, 12); snd('pasha', 0.7 + i * 0.06, i % 2); SN.hop(i, i % 2, 'pita'); if (i === 3) tween(hand, 'h', 1, 0.7); });
        // 手の中へ
        a = near(0, 0, 1.02, 0.40); q.p = X.fly.slice(); X.fly = null; X.kakera = [q]; near0 = q.p.slice(); q.u = 0; tween(q, 'u', 1, 0.30); deco(function () { if (!q.hold) q.p = mix(near0, near(0, 0, 1.05, 0.40), q.u); q.y = st.w * 0.8; }); yield 0.3; snd('kakera', 1); snd('tsuku', 0.7); flash(0.6); SP.fire('grab', a); LIST.end.sent = 1; W.result(); look(a, a); face('surprise', 'surprise'); cam(port({ p: mid, yaw: [Y(0) - 1.30, Y(0) - 1.42], d: [2.3, 2.0], u: [0.02, -0.02], x: 0.5, y: 0.42, f: 36, T: 5 })); yield 1.5; face('calm', 'smile'); yield 1.5;
        // 顔を あげる。まむかいの船着き場に、人影
        look(KW.pos(0, -14, 1.9), a); yield 0.9; X.kage.al = 0; tween(X.kage, 'al', 1, 1.6); SN.hush(0.55); deco(function (Q) { var b = KW.pos(1.1, -20.3, 4.6), m = X.kage ? X.kage.al : 0; if (m < 0.02) return; Q.sheet(0, b[0], b[1], b[2], 3.4, 3.4, [1, 0.72, 0.40], 0.42 * m, 0, 0, 0, 1.1); b = KW.pos(0, -14.6, 1.5); Q.sheet(0, b[0], b[1], b[2], 1.7, 2.1, [1, 0.66, 0.36], 0.28 * m, 0, 0, 0, 1.0); });
        cam(function (t) { var k = ease(cl(t / 8, 0, 1)), E = KW.pos(-0.02, KW.PD + lerp(3.5, 2.7, k), 2.0), f = lerp(36, 25, k) + (C.tall() ? 10 : 0); return { E: E, A: C.aim(E, KW.pos(0, -13.9, 1.45), 0.5, 0.43, f), f: f }; }); yield 2.9; X.kage.n = 'kage0'; yield 1.6;
        face('surprise', 'normal'); cam(port({ p: head(0), yaw: [Y(0) - 1.62, Y(0) - 1.55], d: [1.55, 1.35], u: 0, x: 0.47, y: 0.45, f: 32, T: 5 })); look(KW.pos(0, -14, 1.9), head(0)); yield 1.2; yield talk(T.end3); yield 0.6; yield talk(T.end4); yield 0.8; face('calm', 'normal'); yield talk(T.end5); yield 0.3;
        // 人影は、波紋といっしょに 消える。灯だけが のこる
        cam(function (t) { var k = ease(cl(t / 6, 0, 1)), E = KW.pos(-0.02, KW.PD + 3.0, 2.02), f = lerp(27, 33, k) + (C.tall() ? 10 : 0); return { E: E, A: C.aim(E, KW.pos(0, -13.5, 1.2), 0.5, 0.45, f), f: f }; }); yield 1.1; X.ring(0.2, -10.6, 2, 1, 1, 1.0, 4.5); SN.hop(7, 1, 'pita'); tween(X.kage, 'al', 0, 2.2); yield 1.3; X.ring(0.2, -9.4, 2, 0.6, 0.7, 0.8, 4); yield 2.0; SN.hush(0);
        // 四つのかけらが 回りだす。時の輪
        look(function () { return q.p; }, function () { return q.p; }); face('smile', 'smile'); L = [q]; q.hold = 1; q.b = q.p.slice(); for (i = 1; i < 4; i++) { p = { r: 0.001, p: q.p.slice(), y: 0, b: q.p.slice() }; L.push(p); tween(p, 'r', 0.15, 1.2); } tween(q, 'r', 0.15, 1.2); X.kakera = L; a = KW.pos(1.0, KW.PD - 2.6, 1.9); tween(ring, 'a', 1, 2.4); tween(ring, 'R', 1.25, 3.0); ring.w = 0; ring.v = 1.4; tween(ring, 'v', 7, 5.5, lin);
        deco(function (Q, t) { var k = ring.a, o = ring.dt = st.w - (ring.l || st.w), b = Y(0), i, c, s, w; ring.l = st.w; ring.w += o * ring.v; L.forEach(function (z, i) { w = ring.w + i * PI / 2; c = Math.cos(w) * ring.R; s = Math.sin(w) * ring.R; z.p = mix(z.b, [a[0] + Math.sin(b) * c, a[1] + s, a[2] + Math.cos(b) * c], k); z.y = w; }); k = ring.k; if (k > 0.01) { for (i = 0; i < 40; i++) { w = ring.w + i / 40 * TAU; c = w + TAU / 40; Q.ribbon([a[0] + Math.sin(b) * Math.cos(w) * ring.R, a[1] + Math.sin(w) * ring.R, a[2] + Math.cos(b) * Math.cos(w) * ring.R], [a[0] + Math.sin(b) * Math.cos(c) * ring.R, a[1] + Math.sin(c) * ring.R, a[2] + Math.cos(b) * Math.cos(c) * ring.R], 0.06 + 0.05 * k, i % 2 ? JADE : [1, 0.9, 0.7], 0.8 * k, 1.5, 0.2); } Q.sheet(0, a[0], a[1], a[2], ring.R * 1.9 * k, ring.R * 1.9 * k, [0.86, 1, 0.95], 0.85 * k, 0, 0, 0, 1.4); } });
        X.lights = [{ p: [a[0], a[1], a[2], 0.01], c: JADE }]; deco(function () { X.lights[0].p[3] = 1.2 + 3 * ring.k; }); snd('tsuku', 1); cam(port({ p: function () { return mix(mid(), a, 0.4); }, yaw: [Y(0) + 2.05, Y(0) + 1.85], d: [4.3, 5.2], u: [0.35, 0.5], x: 0.48, y: 0.50, f: 44, T: 8 })); yield 2.2; tween(ring, 'k', 1, 2.2); snd('hikari', 1); yield 1.6;
        // 顔を見あわせ（輪の光が、二人を てらす）、手をつないで、光のほうへ
        p = KW.pos(0.1, KW.PD - 1.5, 2.0); X.lights.push({ p: [p[0], p[1], p[2], 2.6], c: [0.10, 0.42, 0.40] });
        cam(port({ p: mid, yaw: Y(0) - 1.50, d: [2.3, 2.1], u: 0, x: 0.5, y: 0.44, f: 36, T: 4 })); look(head(1), head(0)); face('smile', 'smile'); yield 1.5; face('happy', 'smile'); yield 0.7;
        function te(w, o) { var g = mix(near(0, -0.33, 0.80, 0.08), near(1, 0.33, 0.80, 0.08), 0.5 + w); return { p: g, k: hand.g || 0, o: 0.6, pole: [o, -0.6, -0.5] }; } P.arm[0] = function () { return { R: te(-0.12, -0.5) }; }; P.arm[1] = function () { return { L: te(0.12, 0.5) }; }; p = [P.g(0), P.g(1)]; i = Math.hypot(p[0].x - p[1].x, p[0].z - p[1].z); i = (i - 0.66) / 2 / i; a0 = (p[1].x - p[0].x) * i; b0 = (p[1].z - p[0].z) * i; p[0].x += a0; p[0].z += b0; p[1].x -= a0; p[1].z -= b0; tween(hand, 'g', 1, 0.7); cam(port({ p: mid, yaw: [Y(0) + PI / 2 + 0.16, Y(0) + PI / 2 + 0.06], d: [3.6, 3.0], u: [0.4, 0.25], x: 0.5, y: 0.52, f: 42, T: 5 })); look(a, a); yield 1.0;
        tween(ring, 'R', 1.9, 3); [0, 1].forEach(function (i) { var g = P.g(i); g.play('walk', { fade: 0.3, from: i ? 0.5 : 0 }); P.act[i] = function (dt) { var m = KW.dir(0, 0, -1, 0), v = 0.55 * dt; if (KW.inv(g.x, g.z, 0)[1] > KW.PD + 0.1) { g.x += m[0] * v; g.z += m[2] * v; } }; }); snd('hikari', 0.7); yield 0.8; tween(st, 'white', 1, 2.6); yield 3.6; },
      end: function (skip) { X.kage = null; X.kakera = []; X.lights = []; X.fly = null; X.flyk = null; H.card(null); if (skip && !LIST.end.sent) { W.result(); } SN.music('clear'); still(); st.white = Z.EMB ? 1 : 0; st.dark = 0; W.finish(); } };
    // 結果の窓の うしろ：灯のともった川と、船着き場の二人
    function still() { begin(); UP.sky.k = 1.7; up(0, 0); face('smile', 'smile'); look(KW.pos(60, -6, 2), KW.pos(60, -6, 2)); C.shot(port({ p: mid, yaw: Y(0) + PI - 0.05, d: 5.0, u: 0.75, x: 0.26, y: 0.58, f: 42 }), 0); } SC.still = still;
    SC.LIST = LIST; return SC;
  };
})(typeof window !== 'undefined' ? window : globalThis);

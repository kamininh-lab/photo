// 第6章 第4話「甲突川」：話の進み方。区切り・起きた事への答え（音・光・ひとこと）・沈んだ時・記録・本体への知らせ
//   区切り（cp）：open 日の沈んだ川 → p0 浅瀬 → p1・p2 石の橋 → p3・p4 さかさまの流れ → mid むこうからの輪 → p5・p6 帝国の水門 → p7 むこう岸 → end 結び。en = 遠投（一つの石で、どこまでも）
//   W = UP.newFlow(Z)  W.begin() / W.cont() / W.pickup(区切り) / W.endless()  W.tick(dt, 押した物)
//   W.run = いまの一回 { cp, t 秒, n 投げた石, p ぴたり, o よし, h 跳ねた数, x 紅蒼交錯, l ともした灯（番号の列） }
(function (G) {
  'use strict';
  var UP = G.UP, KW = UP.KW, cl = UP.cl, sm = UP.sm, lerp = UP.lerp, B = UP.BITS, RANKS = ['D', 'C', 'B', 'A', 'S'], ORDER = ['open', 'p0', 'p1', 'p2', 'p3', 'p4', 'mid', 'p5', 'p6', 'p7', 'end'];
  var MUS = ['p1', 'p2', 'p2', 'p3', 'p3', 'p4', 'p4', 'p5'], SKY = [0.10, 0.34, 0.46, 0.72, 0.86, 1.12, 1.26, 1.50];      // 船着き場ごとの 曲と、空のふけぐあい
  // ひとことを言う所：[道のり, 名前, 案内]
  var SPOT = [[262, 'fune', 'fune'], [352, 'ita', 'ita'], [300, 'arch'], [560, 'hashi'], [806, 'nami'], [780, 'flow', 'kaji'], [1345, 'kui'], [1418, 'tobi'], [1990, 'half'], [2205, 'near']];
  UP.newFlow = function (Z) {
    var H = Z.H, SN = Z.SN, X = Z.X, C = Z.C, P = Z.P, st = Z.st, opt = Z.opt, sv = Z.sv, W = { run: null, wait: 0, fails: 0, pier: 0, miss: 0 }, R = null, combo = 0, nice = 0;
    function say(L) { if (L) L.forEach(function (q) { H.say(q[0], q[1], q[2]); }); } function tell(L) { H.hush(); say(L); } W.say = say; function once(k) { return Z.once(k); }
    function big(k) { var q = UP.BIGS[k]; if (q) H.big3(q[0], q[1], q[2]); }
    function fresh(cp) { return { cp: cp || 'open', t: 0, n: 0, p: 0, o: 0, h: 0, x: 0, l: [], go: 1 }; } W.fresh = fresh;
    function save() { var r = W.run; if (r && !r.part && !r.far) sv.s = r.go ? { cp: r.cp, t: Math.round(r.t), n: r.n, p: r.p, o: r.o, h: r.h, x: r.x, l: r.l.slice() } : null; Z.keep(); } W.save = save;
    function stone() { R = Z.newStone({ soft: opt.soft }); W.run.l.forEach(function (i) { R.lamps[i] = 1; }); W.R = R; return R; }

    // ================= 区切りから始める =================
    function play() { Z.wipe(); W.wait = 0; W.slow = 0; combo = 0; st.sc = 'play'; H.menu(false); H.done(null); H.mode('play'); H.scene(false); SN.hush(0); SN.still(false); }
    W.from = function (cp) {
      var r = W.run; r.cp = cp; if (cp === 'open' || cp === 'mid' || cp === 'end') { Z.wipe(); H.menu(false); H.done(null); save(); Z.scene.run(cp); return; }
      play(); st.told = st.told || {}; W.fails = 0; stone(); W.pier = +cp.charAt(1); if (W.pier > 5) R.kui[0] = 1; aim(0, 0); big(cp); save(); };
    // 船着き場に 立つ。who = 投げる人
    function aim(who, sec) { var i = W.pier; W.wait = 0; W.slow = 0; combo = 0; R.goalOn = i === 7 && !W.run.far; R.far = !!W.run.far; R.soft = opt.soft; R.ease = Math.min(2, 1 + W.fails * 0.2); R.ready(i, who); P.ready(i, who); X.shard = i === 7 || R.far ? KW.pos(2318, -12.6, 2.4) : null; X.shardk = 4.2; X.cut(); C.shot('aim', sec || 0); H.why(null); H.hint(''); H.hop(0); st.skyTo = W.run.far ? 0.3 : SKY[i]; if (!sec) { UP.sky.k = st.skyTo; Z.q.cut = 1; } SN.music(W.run.far ? 'p5' : MUS[i]); SN.hush(0); st.slow = 1; }
    W.begin = function () { W.run = fresh('open'); st.told = {}; W.from('open'); };
    W.cont = function () { var s = sv.s; if (!s) { W.begin(); return; } W.run = Object.assign(fresh(s.cp), s, { go: 1, l: s.l.slice() }); st.told = {}; W.from(s.cp); };
    W.pickup = function (cp) { W.run = fresh(cp); W.run.part = 1; st.told = {}; W.from(cp); };
    W.endless = function () { W.run = fresh('en'); W.run.far = 1; st.told = { fune: 1, ita: 1, arch: 1, hashi: 1, nami: 1, flow: 1, kui: 1, tobi: 1, half: 1, near: 1, t1: 1, t2: 1, t3: 1, hit: 9 }; play(); W.fails = 0; stone(); W.pier = 0; aim(0, 0); big('en'); say(B.en); };
    W.retry = function () { if (!W.run) return; if (W.run.far) { W.endless(); return; } if (!R) { W.from(W.run.cp); return; } H.menu(false); SN.still(false); aim(R.P.who, 0); };

    // ================= 起きた事への答え =================
    function free() { return H.saying() < 1; } function when(s) { var i = KW.sec(s); return i === 2 ? 1 : i === 4 ? 2 : i === 3 ? 1 : 0; }      // 波紋の中に うつる「別の時」：昼 → 星の夜 → 朝やけ
    function at() { var q = R.P; return KW.pos(q.s, q.d, q.y); }
    W.ON = {
      throw: function (e) { var r = W.run; r.n++; P.throwNow(); SN.play('nage', 1, null, null, e.r); H.hush(); C.shot('fly', 0.75); H.pop(['いい投げ！', 'まずまず', 'すこし 弱い'][e.r], ['gold', '', 'ng'][e.r]); if (r.n === 1 || once('go')) say(B.go); if (e.r === 0) X.flash(at(), UP.COL.w, 1.2); save(); if (!st.told.t1) { H.hint('push'); if (W.pier === 0) say(B.t1); st.told.t1 = 1; } },
      skip: function (e) {
        var r = W.run, p = at(), k = when(R.P.s), c = e.who === 0 ? UP.COL.k : e.who === 1 ? UP.COL.a : UP.COL.w, o = e.r === 'pita' ? 1 : e.r === 'ok' ? 0.62 : 0.16, i; r.h++; H.hop(e.n); i = KW.dir(R.P.s, R.P.v * 0.80, R.P.vd * 0.8, 0); X.ringAt(p, k, 0.5 + 0.5 * o, o, e.r === 'pita' ? 1.5 : 1, 2.6, e.who < 0 ? null : i); X.splash(p, e.r === 'miss' ? 0.8 : 1.15, c, e.r === 'pita' ? 22 : 13); SN.hop(e.n, e.who, e.r);
        if (e.r === 'miss') { combo = 0; SN.play('yowa', 1); st.told.hit = Math.max(0, (st.told.hit || 0)); W.miss++; if (!e.dead) H.pop('よわい', 'ng'); return; }
        SN.play('pasha', 1, null, null, e.who); H.press(e.who); st.told.hit = (st.told.hit || 0) + 1; W.miss = 0; if (e.r === 'pita') { r.p++; combo++; H.pop(combo > 1 ? 'ぴたり！ ×' + combo : 'ぴたり！', 'jade'); C.jolt = Math.max(C.jolt, 0.55); X.flash([p[0], 0.2, p[2]], c, 2.0); st.stop = opt.calm ? 0.015 : 0.03; if (free() && once('pita1')) say(B.pita1); } else { r.o++; combo = 0; H.pop('よし', ''); }
        if (st.told.hit === 1 && W.pier === 0) { tell(B.t2); say(B.t3); } if (st.told.hit === 3 && H.hinted() === 'push') H.hint(''); if (e.ch === 2 && once('crossAsk')) { H.hint('cross'); st.hintT = st.T; } },
      cross: function () { W.run.x++; SN.play('kousaku', 1); H.cross(); H.big('紅蒼交錯', '', 'cross', 1.1); st.fl = Math.max(st.fl, opt.calm ? 0.10 : 0.30); st.stop = opt.calm ? 0.03 : 0.08; C.jolt = 1; var p = at(); X.burst(p, UP.COL.k, 22, 1.8); X.burst(p, UP.COL.a, 22, 1.8); X.ringAt(p, when(R.P.s), 1, 1, 2.2, 3.4); if (free() && once('cross1')) say(B.cross1); if (H.hinted() === 'cross') H.hint(''); },
      early: function (e) { SN.play('hazure', 1); H.press(e.who); H.pop('はやい', 'ng'); },
      lamp: function (e) { var q = KW.LA[e.i], p = KW.pos(q[0], q[1], q[2]); if (W.run.l.indexOf(e.i) < 0) W.run.l.push(e.i); SN.play('hi', 1, null, null, W.run.l.length); X.flash(p, UP.COL.g, 2.2, 0.5); X.burst(p, UP.COL.g, 14); H.pop('灯が ともった', 'gold'); if (free() && once('lamp1')) say(B.lamp1); },
      kui: function (e) { var q = KW.KUI[e.i], p = KW.pos(q.s, q.d, 1.6); SN.play('kui', 1); SN.play('suimon', 0.8); X.chips(p, [0.55, 0.48, 0.62], 16, 0.16); X.burst(p, [1, 0.3, 0.3], 30, 2); X.flash(p, [1, 0.5, 0.4], 4, 0.5); C.jolt = 1.2; st.stop = opt.calm ? 0.04 : 0.09; H.big('くいを こわした！', e.i < 2 ? '水門は、ひらいたまま' : '', 'gold', 1.5); if (e.i < 2 && once('kui1')) say(B.kui1); },
      mid: function (e) { W.pier = e.i; W.fails = 0; W.run.cp = 'p' + e.i; save(); SN.play('tsuku', 0.6); H.pop('ここから 投げられる', 'gold'); st.skyTo = SKY[e.i]; },
      end: function () { cleared(); },
      land: function () { W.fails = 0; SN.play('jari', 1); W.run.cp = 'end'; X.cut(); if (W.run.far) { finishFar(); return; } W.wait = 1.6; W.next = 'end'; H.hint(''); H.hush(); C.shot('sink', 1.0); SN.music(null); save(); },
      sink: function (e) { sunk(e.why); } };

    // ---------- 区間を ぬけた ----------
    function cleared() { var n = { 220: 1, 712: 3, 1232: 'mid', 1704: 7 }[R.sec().end]; W.fails = 0; W.next = n; W.run.cp = n === 'mid' ? 'mid' : 'p' + n; save(); SN.play('tsuku', 1); H.hint(''); H.hush(); C.shot('end', 0.4); st.slow = 0.35; W.glide = 1; H.big(R.sec().name + 'を ぬけた', '跳ねた ' + R.P.n + ' 回', 'gold', 1.9); W.wait = 2.1; W.sunk = 0; }
    // ---------- 沈んだ ----------
    var HIT = { ashi: 'ishi', futa: 'ki', fune: 'ki', ita: 'ki', iwa: 'ishi', hashira: 'ishi', tobira: 'tetsu', kishi: 'ishi' };
    function sunk(k) { var p = at(), w = UP.WHY[k]; if (W.run.far) { farEnd(k); return; } W.fails++; combo = 0; if (HIT[k]) { SN.play(HIT[k], 1); X.chips(p, [0.7, 0.68, 0.74], 6, 0.05); C.jolt = 0.9; } SN.play('chapun', 1); X.splash([p[0], 0, p[2]], 1.3, UP.COL.w, 26); X.ringAt(p, 0, 0.7, 0, 0.8, 2.4); C.shot('sink', 0.5); H.hint(''); H.hush(); H.why(w[0], w[1]); SN.hush(0.5); W.wait = 2.5; W.sunk = 1; W.next = W.pier; save(); }
    function farEnd(k) { var p = at(); SN.play(HIT[k] || 'chapun', 1); X.splash([p[0], 0, p[2]], 1.4, UP.COL.w, 26); C.shot('sink', 0.6); finishFar(UP.WHY[k][0]); }
    function finishFar(why) { var P0 = R.P, d = Math.round(P0.dist), had = sv.far || 0, k = d >= 2000 ? 4 : d >= 1100 ? 3 : d >= 600 ? 2 : d >= 250 ? 1 : 0; if (d > had) { sv.far = d; } Z.keep(); H.hush(); H.hint(''); SN.hush(0.5); W.run.go = 0; st.sc = 'done'; W.last = { rank: RANKS[k], head: why ? '遠投 ' + d + ' m' : 'むこう岸まで、一石で！', rows: [['とんだ長さ', d + ' m'], ['いちばん 遠く', sv.far + ' m'], ['跳ねた数', P0.n + ' 回'], ['ぴたり', P0.pita + ' 回']], note: why ? '沈んだわけ：' + why + (d > had && had ? '　／　いちばん遠く（' + (d - had) + ' m のばした）' : '') : '' }; Z.later(1.3, function () { H.done(W.last); SN.play('rank', 0.8); }); }

    // ================= 毎こま =================
    W.tick = function (dt, q) {
      if (st.sc !== 'play' || !R) return; var P0 = R.P, i, e, k; if (W.run.go) W.run.t += dt; UP.sky.k += ((st.skyTo === undefined ? 0 : st.skyTo) - UP.sky.k) * (1 - Math.exp(-dt * 0.5));
      if (W.wait > 0) { W.wait -= dt / (st.slow || 1); if (!W.sunk) st.white = sm(0.5, 0.05, W.wait) * (W.next === 'end' ? 0 : 1); if (W.sunk && W.wait < 1.9 && q.any) W.wait = 0; if (W.wait <= 0) next(); return; }
      st.slow = 1; if (P0.st === 'aim') { if (!P0.hold && P0.t > 0.9 && once('a' + W.pier)) intro(W.pier); else if (W.fails > 0 && P0.t > 0.35 && P0.t < 2 && W.toldF !== W.run.n) { W.toldF = W.run.n; if (W.fails === 3) tell(B.easy); else { k = nice++; tell(k % 2 ? B.again[(k >> 1) % 4] : B.nice[(k >> 1) % 4]); } } return; }
      if (P0.st !== 'fly') return;
      // はじめの 3 回：水にふれる すぐ前だけ、時間を ゆっくりにして 教える
      if ((st.told.hit || 0) < 3 && W.pier === 0 && !W.run.far) { i = R.tl(); if (P0.vy < 0 && i < 0.34 && i > 0.01) st.slow = 0.34; }
      if (!W.run.far) for (i = 0; i < SPOT.length; i++) { e = SPOT[i]; if (P0.s > e[0] && P0.s < e[0] + 40 && once(e[1])) { tell(B[e[1]]); if (e[2]) { H.hint(e[2]); st.hintT = st.T; } } } else if (P0.s > 1000 && once('en2')) say(B.en2);
      k = H.hinted(); if (k && k !== 'push' && st.T - st.hintT > 4.5) H.hint(''); };
    function intro(i) { if (W.fails) return; if (i === 3) tell(B.saka); else if (i === 5) tell(B.mon); else if (i === 7) tell(B.kishi); }
    function next() { var n = W.next, w = R.P.who; st.white = 0; st.slow = 1; if (n === 'mid' || n === 'end') { W.from(n); return; } if (W.sunk) { W.sunk = 0; aim(1 - w, 0); return; } W.pier = n; W.run.cp = 'p' + n; aim(1 - w, 0); st.fl = 0.8; big('p' + n); }

    // ================= 評価 =================
    //   行：[名前, 書き方, ◆ 0〜3]。S は 12 のうち 10
    W.grade = function () { var r = W.run, t = r.p + r.o + 1e-6, a = r.p / Math.max(1, r.h), m = [r.n <= 6 ? 3 : r.n <= 10 ? 2 : r.n <= 18 ? 1 : 0, a >= 0.6 ? 3 : a >= 0.4 ? 2 : a >= 0.2 ? 1 : 0, r.l.length >= 32 ? 3 : r.l.length >= 20 ? 2 : r.l.length >= 10 ? 1 : 0, r.x >= 10 ? 3 : r.x >= 5 ? 2 : r.x >= 1 ? 1 : 0], n = m[0] + m[1] + m[2] + m[3], k = n >= 10 ? 4 : n >= 8 ? 3 : n >= 5 ? 2 : n >= 3 ? 1 : 0; if (r.part) k = Math.min(k, 2); return { rank: RANKS[k], total: n, time: Math.round(r.t), stones: r.n, pita: r.p, hops: r.h, lamps: r.l.length, cross: r.x, part: r.part ? 1 : 0, m: m }; };
    W.result = function () { Z.post('result', { data: W.grade() }); };      // かけらが 手にもどった所で 1 度、結びの後に もう 1 度、本体へ知らせる
    W.finish = function () { var g = W.grade(), b = sv.best; sv.n++; if (!g.part && (!b || RANKS.indexOf(g.rank) > RANKS.indexOf(b.r) || g.rank === b.r && g.stones < b.n)) sv.best = { r: g.rank, n: g.stones }; W.run.go = 0; W.last = Object.assign(g, { rows: rows(g), note: g.part ? '区間から始めたときは、B まで' : '' }); if (!g.part) sv.s = null; Z.keep(); if (Z.EMB) { W.sent = st.T; Z.post('clear', { data: g }); } else W.stay(); };
    W.stay = function () { st.white = st.dark = 0; st.sc = 'done'; W.sent = 0; H.scene(false); H.done(W.last); SN.play('rank', 0.9); };      // 本体が閉じなかったときは、自分で結果を出す
    function rows(g) { return [['投げた石', g.stones + ' こ', g.m[0]], ['ぴたり', g.pita + ' 回（' + Math.round(100 * g.pita / Math.max(1, g.hops)) + '%）', g.m[1]], ['ともした灯', g.lamps + ' / 40', g.m[2]], ['紅蒼交錯', g.cross + ' 回', g.m[3]]]; }
    W.again = function () { H.done(W.last); }; W.aim = aim; W.ORDER = ORDER; W.RANKS = RANKS; W.SKY = SKY; return W;
  };
})(typeof window !== 'undefined' ? window : globalThis);

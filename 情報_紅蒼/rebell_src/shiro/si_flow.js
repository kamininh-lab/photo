// 第6章 第3話「城山」：話の進み方。区切り・起きた事への答え（音・光・ひとこと）・前の夕方の影・やり直し・記録・本体への知らせ
//   区切り（cp）：open 夕日 → a0〜a4 一周め → mid 届かない → b0〜b3 二周め → guard 風よけ → end 橋の むこう。 time = 坂くだり（伝令なし・いちばん速い時間）
//   W = UP.newFlow(Z)  W.begin() / W.cont() / W.from(区切り, やり直しか) / W.time()  W.tick(dt, 押した物)
//   W.run = いまの一回 { cp, t 秒, f ころんだ, m 見うしなった・止まった, p ぴたり, x 紅蒼交錯, h はじいた影, o 熱くなりすぎた }
(function (G) {
  'use strict';
  var UP = G.UP, C = UP.CO, cl = UP.cl, sm = UP.sm, lerp = UP.lerp, IDS = UP.IDS, B = UP.BITS;
  var ORDER = ['open', 'a0', 'a1', 'a2', 'a3', 'a4', 'mid', 'b0', 'b1', 'b2', 'b3', 'guard', 'end'], RANKS = ['D', 'C', 'B', 'A', 'S'], NK = 12;
  // 区切りの はじめ方：r 周・s 道のり・v 速さ・gap 伝令まで・mus 曲
  var CP = {
    a0: { r: 1, s: 4, v: 0, gap: 66, mus: 'run1' }, a1: { r: 1, s: 470, v: 13, gap: 100, mus: 'run1' }, a2: { r: 1, s: 880, v: 18, gap: 88, mus: 'run1' }, a3: { r: 1, s: 1462, v: 22, gap: 60, mus: 'run2' }, a4: { r: 1, s: 2108, v: 25, gap: 44, mus: 'run2' },
    b0: { r: 2, s: 4, v: 0, gap: 74, mus: 'run2' }, b1: { r: 2, s: 470, v: 13, gap: 88, mus: 'run2' }, b2: { r: 2, s: 872, v: 18, gap: 66, mus: 'run2' }, b3: { r: 2, s: 1462, v: 22, gap: 40, mus: 'run2' }, guard: { r: 2, s: 2076, v: 25.5, gap: 8, mus: 'guard' } };
  // 前の夕方の影が出る所：[道のり, 何 m 先に, 出し方 0 走るだけ・1 寄せてくる]
  var GH = { 1: [[905, 62, 0], [930, 74, 0], [1150, 66, 1], [1500, 72, 0], [1512, 84, 1], [1700, 70, 1], [1712, 84, 0], [1880, 72, 1], [2150, 78, 0], [2160, 92, 1], [2300, 80, 1], [2480, 84, 0]], 2: [[150, 58, 0], [330, 60, 1], [500, 56, 0], [640, 60, 1], [895, 62, 0], [906, 76, 1], [1030, 64, 1], [1200, 66, 0], [1210, 80, 1], [1480, 72, 1], [1490, 86, 0], [1500, 98, 1], [1680, 74, 1], [1692, 88, 1], [1840, 76, 0], [1850, 88, 1]] };
  UP.newFlow = function (Z) {
    var H = Z.H, SN = Z.SN, SP = Z.SP, X = Z.X, K = Z.C, P = Z.P, st = Z.st, opt = Z.opt, sv = Z.sv, GS = Z.GS, W = { ph: 'a', pt: 0, run: null, wait: 0, sec: 0, count: 0, NK: NK, fails: 0 }, R = null;
    function say(L, k) { if (L && (k || !R || R.P.st !== 'fall')) L.forEach(function (q) { H.say(q[0], q[1], q[2]); }); } W.say = say; function tell(L) { H.hush(); say(L, 1); }      // say ＝ 走りながらの ひとこと（ころんでいる間は言わない）・tell ＝ かならず言う
    function once(k) { return Z.once(k); }
    function big(k) { var q = UP.BIGS[k]; H.big3(q[0], q[1], q[2]); } function face(i, f, sec) { P.face(i, f, sec); }
    function fresh(cp) { return { cp: cp || 'open', t: 0, f: 0, m: 0, p: 0, x: 0, h: 0, o: 0, go: 1 }; } W.fresh = fresh;
    function save() { var r = W.run; if (r && (r.part || r.time)) { Z.keep(); return; } sv.s = r && r.go ? { cp: r.cp, t: Math.round(r.t * 10) / 10, f: r.f, m: r.m, p: r.p, x: r.x, h: r.h, o: r.o } : null; Z.keep(); }
    function mark(cp) { W.run.cp = cp; W.fails = 0; save(); } W.save = save;
    function side() { return !R.P.air || innerHeight > innerWidth * 1.1 ? '' : K.sd > 0 ? ' r' : ' l'; }      // 大きな字：空中では、走る人に かさねないで、行く先のがわに出す
    function at(i) { var q = P.at(i === undefined ? R.P.f : i); return [q.x, q.y + 0.6, q.z]; }

    // ================= 区切りから始める =================
    W.from = function (cp, re) {
      var q = CP[cp], r = W.run; Z.wipe(); W.wait = 0; W.count = 0; W.meet = 0; W.pt = 0; W.gi = 0; W.combo = 0; W.warn = 0; st.sc = 'play'; H.menu(false); H.done(null); H.mode('play'); H.scene(false); H.skip(false); H.hint(''); H.why(null); H.card(null); r.cp = cp; if (cp === 'open' || cp === 'mid' || cp === 'end') { save(); Z.scene.run(cp); return; }
      if (!re) { W.fails = 0; st.told = {}; } W.ph = cp === 'guard' ? 'guard' : cp.charAt(0); W.easy = opt.soft || W.fails > 1; R = Z.newRace({ run: q.r, s: q.s, v: q.v, gap: q.gap, soft: W.easy, seed: 7 + W.fails * 13 }); P.auto = true; P.fresh(); K.shot('chase', 0); X.clear();
      W.sec = C.sec(q.s); W.nm = null; W.gi = 0; GH[q.r].forEach(function (g, i) { if (g[0] < q.s) W.gi = i + 1; }); H.phase(W.ph === 'guard' ? 'guard' : W.ph); SN.music(q.mus); SN.hush(0); R.cap = undefined; IDS.forEach(function (id) { GS[id].face = 'auto'; });
      if (W.easy && !opt.soft && once('soft')) Z.later(1.2, function () { say(B.soft); });
      if (cp === 'guard') { R.guard(); R.T.d = 0; R.P.d = 0; big('guard'); H.hint('guard'); st.hintT = st.T; } else if (q.s < 20) { W.count = 2.9; if (!re) big(cp); } else if (!re) big(cp); else Z.later(0.5, function () { tell(B.again[W.fails % B.again.length]); }); save(); };
    W.begin = function () { W.run = fresh('open'); W.fails = 0; st.told = {}; W.from('open'); };
    W.cont = function () { var s = sv.s; if (!s) { W.begin(); return; } W.run = Object.assign(fresh(s.cp), s, { go: 1 }); W.fails = 0; st.told = {}; W.from(s.cp); };
    W.pickup = function (cp) { W.run = fresh(cp); W.run.part = 1; W.fails = 0; st.told = {}; W.from(cp); };
    W.retry = function () { if (W.run.time) { W.time(); return; } W.from(W.run.cp, true); };
    // 坂くだり：伝令なし。しわは、はじめから全部めくれている。前の いちばん速い走りが、影になって いっしょに走る
    W.time = function () { W.run = fresh('time'); W.run.time = 1; Z.wipe(); W.wait = 0; st.sc = 'play'; H.menu(false); H.done(null); H.mode('play'); H.scene(false); H.skip(false); H.hint(''); H.why(null); H.card(null); W.ph = 'time'; W.easy = opt.soft; W.combo = 0; W.pt = 0; W.meet = 0; R = Z.newRace({ run: 1, s: 4, v: 0, gap: null, soft: opt.soft, flat: 1 }); P.auto = true; P.fresh(); K.shot('chase', 0); X.clear(); W.sec = 0; W.nm = null; W.gi = 99; H.phase('time'); SN.music('run2'); SN.hush(0); IDS.forEach(function (id) { GS[id].face = 'auto'; }); W.count = 2.9; big('time'); W.rec = []; W.old = ghostLoad(); st.told = { lead: 1 }; };
    var GK = 'rebell_shiro_ghost'; function ghostLoad() { var a; try { a = JSON.parse(localStorage.getItem(GK) || 'null'); } catch (_) { } return a && Array.isArray(a.L) && a.L.length > 80 && a.L.length < 24000 && a.L.length % 4 === 0 && a.L.every(function (v) { return typeof v === 'number' && isFinite(v); }) && a.t === sv.tt ? a : null; }
    function ghostStep() { // 0.1 秒ごとの、道のり・よこ・高さ・かたむき
      var t = W.run.t, B0 = R.P, L = W.rec, a = W.old, i, u, o; while (L.length / 4 <= t * 10 && L.length < 24000) L.push(Math.round(B0.s * 20), Math.round(B0.d * 100), Math.round((B0.y - C.y(B0.s, B0.d)) * 100), Math.round(B0.p * 200));
      if (!a) { P.old = null; return; } i = Math.floor(t * 10); u = t * 10 - i; if ((i + 2) * 4 > a.L.length) { P.old = null; return; } o = P.old = P.old || { al: 1, on: true, vd: 0, lean: 0, v: 0, ev: [] }; function g(k, z) { return lerp(a.L[i * 4 + k], a.L[i * 4 + 4 + k], u) / z; } var s0 = g(0, 20); o.v = (a.L[i * 4 + 4] - a.L[i * 4]) / 2; o.vd = (a.L[i * 4 + 5] - a.L[i * 4 + 1]) / 10; o.s = cl(s0, 0, C.N - 4); o.d = g(1, 100); o.y = C.y(o.s, o.d) + g(2, 100); o.p = g(3, 200); o.air = g(2, 100) > C.hump(o.s, o.d) + 0.12; o.lean = cl(-Math.atan(o.v * o.v * C.k(o.s) / 15) * 0.8, -0.8, 0.8); }

    // ================= 起きた事への答え =================
    var PIT = 0; W.ON = {
      jump: function (e) { SN.play('jump', cl(e.vy / 7, 0.3, 1.1)); X.leap(at(), e.vy); if (e.vy > 4 && once('air')) { H.hint('air'); st.hintT = st.T; } if (e.vy > 6) face(R.P.f, 'grin', 1.2); },
      ton: function (e) { SN.play('ton', cl(e.imp + 0.15, 0.15, 0.7)); },
      land: function (e) {
        var r = W.run, f = R.P.f, p = at(); K.jolt = Math.max(K.jolt, 0.35 + e.imp * 0.8); X.land(p, e.imp, e.r); if (e.r === 'pita') { r.p++; W.combo++; PIT = W.combo; SN.play('pita', 1, null, null, Math.min(7, W.combo - 1)); H.pop(W.combo > 1 ? 'ぴたり！ ×' + W.combo : 'ぴたり！', 'jade'); st.stop = opt.calm ? 0.02 : 0.035; SP.fire('nice', [p[0], p[1] - 0.6, p[2]]); if (once('pita1')) say(B.pita1); face(f, 'grin', 1.4); if (H.hinted() === 'air') H.hint(''); }
        else { W.combo = 0; SN.play(e.r === 'ok' ? 'chaku' : 'ara', cl(0.5 + e.imp * 0.6, 0.4, 1.1)); if (e.r === 'ara') { H.pop(e.late ? '入れかわりが、間にあわない' : '着地が みだれた', 'ng'); face(f, 'surprise', 1.0); if (!e.late && once('ara1')) { say(B.ara1); H.hint('air'); st.hintT = st.T; } } } },
      fall: function (e) { W.run.f++; W.combo = 0; H.pop('ころんだ', 'ng'); SN.play('fall', 1); K.jolt = 1.6; X.crash(at()); K.shot('fall', 0.35); face(0, 'surprise', 1.6); face(1, 'surprise', 1.6); if (R.mode !== 'guard') { H.hush(); if (Math.random() < 0.6) tell(R.P.f ? B.fall2 : B.fall); } },
      back: function () { K.shot('chase', 0.8); SN.play('start', 0.6); },
      swap: function (e) { SN.play('swap', 0.7 + 0.5 * e.tm, null, null, e.tm); X.swap(e.tm); if (R.P.f) { if (once('swapped')) say(B.swapped); } else if (once('swapped2')) say(B.swapped2); if (H.hinted() === 'swap') H.hint(''); if (e.tm > 0.6) H.pop('とび出した！', 'gold'); if (R.mode === 'guard' && once('kawaru')) say(B.kawaru); },
      cross: function (e) { W.run.x++; SN.play('cross', 1, null, null, e.tm); st.stop = opt.calm ? 0.04 : 0.07; X.cross(e.tm); H.big('紅蒼交錯', '', 'cross' + side(), 1.0); st.fl = Math.max(st.fl, opt.calm ? 0.12 : 0.34); face(0, 'shout', 1.0); face(1, 'grin', 1.2); if (H.hinted() === 'cross') H.hint(''); st.told.cross = 1; },
      over: function (e) { W.run.o++; W.combo = 0; K.jolt = Math.max(K.jolt, 1.1); SN.play('over', 1); H.pop('熱くなりすぎた！', 'ng'); X.steam(at(), 1); if (once('over')) tell(B.over); face(e.f, 'surprise', 1.6); H.hint('swap'); st.hintT = st.T; }, cool: function () { SN.play('cool', 0.8); },
      mizu: function () { SN.play('mizu', 1); H.pop('ひんやり', 'jade'); X.splash(at()); },
      nami: function (e) { SN.play(e.ok ? 'suri' : 'gata', 0.7); if (!e.ok && once('nami2')) say(B.nami2); }, suri: function () { H.pop('すべりこえた！', 'jade'); SN.play('pita', 0.6, null, null, 2); if (H.hinted() === 'nami') H.hint(''); },
      haji: function (e) { var q = e.e, p = C.pos(q.s, q.d); p[1] = q.y + 0.8; W.run.h++; SN.play('haji', 1); H.pop({ fumi: 'とびこえた！', ate: 'はじいた！', kiri: '切りこんだ！' }[e.how], 'gold'); X.burst(p, q.v, C.yaw(q.s)); st.stop = opt.calm ? 0.03 : 0.045; K.jolt = Math.max(K.jolt, 0.6); if (once('haji')) say(B.haji); },
      nuku: function (e) { var q = e.e, p = C.pos(q.s, q.d); p[1] = q.y + 0.8; SN.play('nuku', 0.7); X.burst(p, q.v, C.yaw(q.s), 0.5); }, osu: function () { SN.play('ate', 0.8); K.jolt = Math.max(K.jolt, 0.4); X.spark(at(), 8); }, osare: function () { SN.play('ate', 1); K.jolt = 0.9; H.pop('ぶつけられた', 'ng'); X.spark(at(), 14); }, tsuku: function () { SN.play('ate', 1.1); K.jolt = 1.0; H.pop('ぶつかった', 'ng'); X.spark(at(), 12); W.combo = 0; },
      nerai: function (e) { SN.play('nerai', 0.9); e.e.aim = 1; if (once('nerai')) tell(B.nerai); }, kasuru: function () { SN.play('suru', 1); K.jolt = 0.5; X.spark(at(), 10); W.combo = 0; }, shomen: function () { X.spark(at(), 20); },
      kitte: function (e) { var had = sv.kitte >> e.i & 1; sv.kitte |= 1 << e.i; Z.keep(); SN.play('kitte', 1); H.big('「' + UP.KITTE[e.i] + '」', '切手' + (had ? '' : '　' + UP.bits(sv.kitte) + ' / ' + NK), 'gold' + side(), 1.5); SP.fire('grab', at()); X.stamp(e.i); },
      meku: function (e) { var o = e.o, p = C.pos(o.s0 + o.L * 0.7, cl((Math.max(o.d0, -C.w(o.s0)) + Math.min(o.d1, C.w(o.s0))) / 2, -5, 5)); SN.play('meku', cl(o.h * 0.55, 0.4, 1.2), p); X.peel(o); if (R.run === 1 && once('meku')) tell(B.meku); if (R.run === 2 && once('more')) say(B.more); },
      kaze: function () { SN.play('kaze', 1); H.pop('向かい風！', 'gold'); if (once('kaze') || Math.random() < 0.3) say(B.kaze); }, tomaru: function () { fail('tomaru'); } };

    // ================= 失敗と、やり直し =================
    function fail(k) { if (W.wait > 0) return; W.run.m++; W.fails++; W.wait = 3.2; W.combo = 0; H.hint(''); H.card(null); var w = UP.WHY[k]; H.why(w[0], w[1]); H.hush(); SN.hush(0.65); SN.play('miss', 1); K.shot('lost', 1.2); face(0, 'sad', 3); face(1, 'sad', 3); R.cap = 6; save(); }
    function lost() { return R.n.fall > 1 ? (H.k === 'key' ? 'mfall' : 'mpad') : R.n.over > 0 ? 'mover' : 'miss'; }

    // ================= 毎こま =================
    W.tick = function (dt, q) {
      if (st.sc !== 'play' || !R) return; var B0 = R.P, s = B0.s, ph = W.ph, i, L, g, k; W.pt += dt;
      if (W.wait > 0) { W.wait -= dt; if (W.wait <= 0 || W.wait < 2.4 && q && (q.ok || q.sw || q.hit)) { W.wait = 0; W.retry(); } return; }
      if (W.count > 0) { i = Math.ceil(W.count); W.count -= dt; if (W.count <= 0) { go(); } else if (Math.ceil(W.count) !== i && Math.ceil(W.count) <= 2 || W.count > 2.89) SN.play('count', 0.8, null, null, 0); return; }
      if (W.run.go) W.run.t += dt; if (W.run.time) ghostStep();
      // 区間の かわりめ
      i = C.sec(s); if (i > W.sec) { W.sec = i; if (ph === 'a' || ph === 'b') { k = ph + i; if (CP[k]) { mark(k); W.nm = UP.BIGS[k]; sect(k); } } else if (ph === 'time') { W.nm = ['坂くだり', C.SEC[i].n, H.mms(W.run.t)]; SN.play('note', 0.5, null, null, 4 + i); } }
      if (W.nm && !B0.air) { H.big3(W.nm[0], W.nm[1], W.nm[2]); W.nm = null; }      // 区間の名は、着地してから（とんでいる二人に かさねない）
      // 前の夕方の影
      if (ph === 'a' || ph === 'b') { L = GH[R.run]; while (W.gi < L.length && s >= L[W.gi][0]) { g = L[W.gi++]; if (R.E.length < 4) { R.spawn(g[1], undefined, g[2]); if (once('ghost')) Z.later(0.8, function () { tell(B.ghost); }); else if (R.run === 1 && s > 1140 && once('ghost2')) say(B.ghost2); } } }
      teach(s, ph); if (ph === 'time') { if (s >= C.END) finishTime(); return; }
      if (ph === 'guard') { guard(s); return; }
      // 伝令までの間：はなれすぎると、見うしなう
      if (R.gap > 168 && !W.warn) { W.warn = 1; SN.play('nerai', 0.6); tell(once('far') ? B.far : B.far2); } else if (R.gap < 140) W.warn = 0; if (R.gap > 238) { fail(lost()); return; }
      if (ph === 'a') { if (R.gap < 46 && s > 1900 && once('near')) say(B.near); if (s > 2520 && once('smoke')) { tell(B.smoke); R.T.hot = 1; } if (s > 2706 && !B0.air && B0.st === 'run') { mark('mid'); Z.scene.run('mid'); } }
      else if (ph === 'b') { if (s > 1500 && R.gap < 60 && once('call')) { say(B.call); } if (s > 1800 && once('call2')) say(B.call2); if (s > 2050) { if (R.gap > 11) { R.T.stop = { v: Math.max(9, B0.v - lerp(5, 11, sm(20, 90, R.gap))) }; } else R.T.stop = null; if (R.gap < 11 && !B0.air && B0.st === 'run' && s < 2470 || s > 2470) meet(); } } };
    function go() { var B0 = R.P, h = Z.hold && Z.hold.cut, good = h && Z.holdT < 0.42; B0.v = good ? 9 : 5; SN.play('go', 1); X.launch(at(0), at(1)); if (good) { B0.bst = 8; B0.bT = 1.6; H.pop('ロケットスタート！', 'gold'); SN.play('pita', 0.9, null, null, 4); } H.hint('run'); st.hintT = st.T; if (W.run.time) return; if (R.run === 1) { if (once('go')) { say(B.go); Z.later(2.6, function () { if (once('lead')) say(B.lead); }); } } else if (once('go')) say(B.go2); }
    function sect(k) { if (k === 'a1' || k === 'b1') { if (once('hair')) say(B.hair); } if (k === 'a2') Z.later(2.2, function () { if (once('rut')) say(B.rut); }); if (k === 'a3') { SN.music('run2'); Z.later(1.0, function () { if (once('town')) say(B.town); }); } if (k === 'b2') Z.later(1.2, function () { if (once('ours')) say(B.ours); }); }
    // 操作の案内：はじめて要る所で、1 度だけ
    function teach(s, ph) {
      var B0 = R.P, h = H.hinted(), i, L; if (h && st.T - st.hintT > (h === 'run' ? 8 : h === 'guard' ? 9 : 6.5)) H.hint(''); if (ph === 'guard') return; if (B0.h[B0.f] > 0.56 && R.run === 1 && once('hot')) { say(B.hot); H.hint('swap'); st.hintT = st.T; }
      if (!st.told.nami) { L = C.here(s + 34); for (i = 0; i < L.length; i++) if (L[i].k === 'nami' && L[i].s0 > s) { st.told.nami = 1; say(B.nami); H.hint('nami'); st.hintT = st.T; } }
      if (R.n.sw > 0 && s > 840 && !st.told.crossAsk && !st.told.cross && ph !== 'time') { L = C.here(s + 40); for (i = 0; i < L.length; i++) if (L[i].k === 'kami' && L[i].h >= 1.45 && L[i].s0 > s) { st.told.crossAsk = 1; say(B.cross); H.hint('cross'); st.hintT = st.T; } }
      if (B0.top !== undefined && !B0.air && C.gy(s, B0.d, B0.y) > C.y(s, B0.d) + 1.8 && s > 1470) { L = C.here(s); for (i = 0; i < L.length; i++) if (L[i].k === 'kuruma' && L[i].roof && s > L[i].s0 && s < L[i].s1 && Math.abs(B0.d - L[i].d) < L[i].a && once('roof')) say(B.roof); } }
    // 伝令に ならぶ → 風よけ
    function meet() { if (W.meet) return; W.meet = 1; R.T.stop = null; if (R.T.s < R.P.s + 3 || R.T.s > R.P.s + 40) R.T.s = R.P.s + 9; tell(B.meet); R.guard(); mark('guard'); W.ph = 'guard'; W.pt = 0; H.phase('guard'); SN.music('guard'); Z.later(1.0, function () { big('guard'); H.hint('guard'); st.hintT = st.T; }); }
    function guard(s) { if (R.shield > 0.8 && W.pt > 11 && once('karui')) say(B.karui); if (R.T.h > 0.72 && once('hot2')) tell(B.hot2); else if (R.shield < 0.2 && W.pt > 6 && Math.floor(W.pt / 7) !== W.outN) { W.outN = Math.floor(W.pt / 7); say(B.out); } if (s > C.END - 150 && once('hashi')) tell(B.hashi); if (s >= C.END - 30) { mark('end'); Z.scene.run('end'); } }

    // ================= 評価 =================
    //   行：[名前, 書き方, ◆ 0〜3]。いちばん上は、15 のうち 13
    W.grade = function () { var r = W.run, t = Math.round(r.t), m = [t < 172 ? 3 : t < 190 ? 2 : t < 225 ? 1 : 0, r.f === 0 ? 3 : r.f < 3 ? 2 : r.f < 6 ? 1 : 0, r.p >= 20 ? 3 : r.p >= 11 ? 2 : r.p >= 4 ? 1 : 0, r.x >= 9 ? 3 : r.x >= 5 ? 2 : r.x >= 1 ? 1 : 0, r.h >= 9 ? 3 : r.h >= 5 ? 2 : r.h >= 1 ? 1 : 0], n = m.reduce(function (a, b) { return a + b; }, 0) - Math.min(3, r.m), k = n >= 13 ? 4 : n >= 10 ? 3 : n >= 7 ? 2 : n >= 4 ? 1 : 0; if (r.part) k = Math.min(k, 2); return { rank: RANKS[k], total: n, time: t, sec: r.t, fall: r.f, miss: r.m, pita: r.p, cross: r.x, haji: r.h, kitte: UP.bits(sv.kitte), part: r.part ? 1 : 0, m: m }; };
    // かけらが もどった所で 1 度、結びの後に もう 1 度、本体へ知らせる
    W.result = function () { Z.post('result', { data: W.grade() }); };
    W.finish = function () { var g = W.grade(), b = sv.best; sv.n++; if (!g.part && (!b || RANKS.indexOf(g.rank) > RANKS.indexOf(b.r) || g.rank === b.r && g.time < b.t)) sv.best = { r: g.rank, t: g.time }; W.run.go = 0; W.last = g; if (!g.part) sv.s = null; Z.keep(); if (Z.EMB) { W.sent = st.T; Z.post('clear', { data: g }); } else done(g); };
    W.stay = function () { st.white = 0; done(W.last); };      // 本体が閉じなかったときは、自分で結果を出す
    function rows(g) { return [['走った時間', H.mmss(g.time), g.m[0]], ['ころんだ', g.fall + ' 回' + (g.miss ? '（やり直し ' + g.miss + ' 回）' : ''), g.m[1]], ['ぴたり着地', g.pita + ' 回', g.m[2]], ['紅蒼交錯', g.cross + ' 回', g.m[3]], ['はじいた影', g.haji + ' 台', g.m[4]]]; }
    function done(g) { st.sc = 'done'; W.sent = 0; H.scene(false); H.done(Object.assign({}, g, { time: g.sec === undefined ? g.time : g.sec, rows: rows(g), note: g.part ? '区切りから始めたときは、B まで' : '' })); SN.play('rank', 0.9); }
    function finishTime() { var t = Math.floor(W.run.t * 100) / 100, had = sv.tt, k = t < 76 ? 4 : t < 82 ? 3 : t < 90 ? 2 : t < 102 ? 1 : 0, best = !had || t < had; if (best) { sv.tt = t; Z.keep(); try { localStorage.setItem(GK, JSON.stringify({ t: t, L: W.rec })); } catch (_) { } } W.run.go = 0; st.sc = 'done'; R.cap = 0; SN.play('kitte', 1); SN.hush(0.4); W.last = { rank: RANKS[k], time: t, rows: [['こんどの時間', H.mms(t)], ['いちばん速い', H.mms(sv.tt)], ['ころんだ', W.run.f + ' 回'], ['ぴたり着地', W.run.p + ' 回']], note: best ? had ? 'いちばん速い走り！（' + (had - t).toFixed(2) + ' 秒 ちぢめた）' : 'はじめての記録' : 'あと ' + (t - sv.tt).toFixed(2) + ' 秒' }; W.lastTime = 1; Z.later(0.9, function () { // 前へまわって、夕日を受けた二人を うつす
        K.shot(function (t) { var a = P.at(0), b = P.at(1), y = C.yaw(R.P.s), tall = K.tall(), m = [(a.x + b.x) / 2, (a.y + b.y) / 2 + 1.05, (a.z + b.z) / 2], q = 38 + (tall ? 16 : 0), E = UP.vadd(m, UP.rel(y, 6.4 + 0.9 * sm(0, 4, t), -1.5, 0.30)); return { E: E, A: K.aim(E, m, tall ? 0.5 : 0.27, tall ? 0.27 : 0.56, q), f: q }; }, 0); P.face(0, 'smile', 99); P.face(1, 'smile', 99); H.done(W.last); SN.play('rank', 0.8); }); }
    W.again = function () { H.done(W.last.rows ? W.last : Object.assign({}, W.last, { time: W.last.sec, rows: rows(W.last), note: '' })); };
    W.big = big; W.at = at; W.CP = CP; W.ORDER = ORDER; W.RANKS = RANKS; return W;
  };
})(typeof window !== 'undefined' ? window : globalThis);

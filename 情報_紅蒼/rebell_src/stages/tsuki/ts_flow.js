// 第6章 第5話「桜島」：話の進み方。区切り・走る 1 こま・時を かわる・もどされる・起きた事への答え・手助け・一筆駆け・評価・本体への知らせ
//   区切り（cp）：open となりの昼と夜 → a0・a1 海べの道 → b0 松の林 → mid 茶屋 → b1 → c0〜c2 溶岩の谷 → d0 色のない坂 → toki 時守 → e0 展望所 → end 紅い月。en = 一筆駆け（休みなし）
//   FL = UP.newFlow(Z)  FL.begin() / FL.cont() / FL.pickup(区切り) / FL.endless()  FL.tick(dt, 押した物)  FL.after(場面の名) 場面が 終わった
//   FL.run = いまの一回 { cp, t 秒, f もどった数, n かわった数, x 紅蒼交錯, p ぴったり, c 絵はがきの番号の列, fire 灯ろう }
//   落ちても 当たっても、すぐ前の足場まで 時が もどるだけ。何度でも やりなおせる
(function (G) {
  'use strict';
  var UP = G.UP, TS = UP.TS, K = UP.K, cl = UP.cl, sm = UP.sm, lerp = UP.lerp, B = UP.BITS, RANKS = ['D', 'C', 'B', 'A', 'S'], ORDER = ['open', 'a0', 'a1', 'b0', 'mid', 'b1', 'c0', 'c1', 'c2', 'd0', 'toki', 'e0', 'end'], RUN = K.RUN;
  var START = { b1: [321, 0, 22.6], e0: [907, 0, 88] }, MUS = { a0: 'a', a1: 'a', b0: 'b', b1: 'b', c0: 'c', c1: 'c', c2: 'c', d0: 'd', toki: 'toki', e0: 'look' };
  // ひとことを言う所：[道のり, 名前, だれの時だけ]
  var SPOT = [[-9, 'go'], [3.2, 'hashi', 0], [13, 'hashi1', 1], [30.5, 'hi', 1], [36, 'hi1', 0], [115, 'tooi'], [134, 'noboru'], [194, 'mori', 1], [200, 'mori2', 0], [212, 'hei'], [240, 'kago'], [262, 'nagare'], [421, 'tani'], [470, 'hidane'], [516, 'kabe'], [564, 'rensa'], [627, 'rensa1'], [742, 'semaru'], [821, 'saka2'], [862, 'hiroba'], [933, 'look'], [941, 'look2']];
  // 操作の 案内：[ここから, ここまで, 名前, だれの時だけ]
  var HINT = [[-40, 5, 'mv'], [1.5, 9, 'sw', 0], [28, 34, 'sw2', 1], [53, 63.5, 'up'], [73, 83, 'sq'], [112, 127, 'sl'], [133, 141, 'ri'], [211, 226, 'hei'], [469, 484, 'hidane'], [517, 530, 'kabe'], [562, 578, 'tobi']];

  UP.newFlow = function (Z) {
    var H = Z.H, SN = Z.SN, X = Z.X, C = Z.C, P = Z.P, W = Z.W, E = Z.E, A = Z.A, V = Z.V, F = Z.FO, st = Z.st, opt = Z.opt, sv = Z.sv, I = UP.blank(), COL = UP.COL, FL = { run: null, rec: [], rw: null, safe: null, fails: 0, fs: -99, look: 0, wT: 9, swT: -9, air: 0, aut: 0, gray: 0, hm: 0, near: '', best: null, end: 0 }, nice = 0, MAIN = W.main;
    function say(L) { if (L) L.forEach(function (q) { H.say(q[0], q[1], q[2]); }); } function tell(L) { H.hush(); say(L); } FL.say = say; function once(k) { return Z.once(k); } function hp(y) { return [P.x, P.y + (y === undefined ? 0.9 : y), P.z]; }
    function big(k) { var q = UP.BIGS[k]; if (q) H.big3(q[0], q[1], q[2]); } function music(n) { SN.music(n); }
    function fresh(cp) { return { cp: cp || 'open', t: 0, f: 0, n: 0, x: 0, p: 0, c: [], fire: 0, go: 1 }; } FL.fresh = fresh;
    function save() { var r = FL.run; if (r && !r.part && !r.en) sv.s = r.go ? { cp: r.cp, t: Math.round(r.t), f: r.f, n: r.n, x: r.x, p: r.p, c: r.c.slice(), fire: r.fire } : null; if (r) r.c.forEach(function (n) { if (sv.c.indexOf(n) < 0) sv.c.push(n); }); Z.keep(); } FL.save = save;
    // 昼と夜の 半分が そろった絵はがき
    function pairs(L) { return UP.CARDS.reduce(function (n, t, i) { return n + (W.cards.every(function (c) { return c.i !== i || L.indexOf(c.n) >= 0; }) ? 1 : 0); }, 0); } FL.pairs = pairs;

    // ================= 区切りから始める =================
    function spot(cp) { var q = START[cp], p; if (q) { p = TS.at(q[0], q[1], q[2]); return { s: q[0], x: p[0], y: p[1], z: p[2], yaw: TS.yaw(q[0]) }; } return W.cps.filter(function (c) { return c.k === cp; })[0]; }
    function put(cp) {
      var c = spot(cp), r = FL.run; W.reset(0); W.fire(0, r.fire || ORDER.indexOf(cp) > 7 ? 1 : 0); P.who = 0; W.who = 0; P.freeze = false; P.put(c.x, c.y, c.z, c.yaw); P.ev.length = 0; A.put(P); C.snap(P); E.got = {}; r.c.forEach(function (n) { E.got[n] = 1; }); E.quiet = false; E.stop(); E.reset(c.s); E.s = c.s; E.d = 0; E.ev.length = 0; E.safeT = 1; V.wp = { c: [0, 0, 0], r: 0, i: 0, o: 0 }; V.mood({ day: 0, moon: 0, gray: 0, gr: 9999, nami: null }); H.who(0); if (SN.when) SN.when(0, 1); X.cut();
      FL.rec = []; FL.rw = null; FL.safe = { x: c.x, y: c.y, z: c.z, yaw: c.yaw, who: 0, it: null }; FL.fails = 0; FL.fs = -99; FL.gray = 0; FL.wT = 9; FL.swT = -9; FL.aut = 0; FL.end = 0; FL.near = ''; help(0); F.act = null; mate(1 / 60); Z.q.cut = 1;
      if (cp === 'e0') keeper(); }
    // 戦いの あと：空のよろいは、町を向いて 残る
    function keeper() { var p = TS.at(889, -2.6, 88); F.act = { on: 1, x: p[0], y: 88, z: p[2], yaw: TS.yaw(889) + Math.PI, clip: 'hiza', hold: 0.60, fire: 0.04, ring: 0.85, bare: 1 }; } FL.keeper = keeper;
    function play(cp) { Z.wipe(); H.menu(false); H.done(null); H.mode('play'); H.scene(false); H.look(false); SN.hush(0); SN.still(false); K.RUN = RUN; FL.look = 0; st.sc = 'play'; put(cp); music(MUS[cp]); }
    FL.from = function (cp) {
      var r = FL.run; r.cp = cp; save(); if (cp === 'open' || cp === 'mid' || cp === 'end') { scene(cp === 'end' ? 'rail' : cp); return; } if (cp === 'toki' && !r.en && !st.told.toki) { scene('toki1'); return; }
      play(cp); if (cp === 'toki') fight(); big(cp); };
    function scene(n) { Z.wipe(); H.menu(false); H.done(null); H.look(false); K.RUN = RUN; FL.look = 0; E.quiet = true; Z.SC.run(n); } FL.scene = scene;
    // 場面が 終わった
    FL.after = function (n) { var r = FL.run; if (n === 'open') FL.from('a0'); else if (n === 'mid') FL.from('b1'); else if (n === 'toki1') { st.told.toki = 1; FL.from('toki'); } else if (n === 'toki2') { r.tk = 1; FL.from('e0'); } else if (n === 'isu' || n === 'scope') resume(); else if (n === 'rail') scene('moon'); else if (n === 'moon') { if (Z.NOLAST) FL.finish(); else scene('last'); } else if (n === 'last') { if (Z.ONLY) { FL.sent = st.T; Z.post('after'); } else FL.finish(); } };      // #last で 翌朝だけを 見せた時は、記録に 入れない
    // 展望所で さわった物の あと：元の所へ
    function resume() { var q = FL.keep; Z.wipe(); H.mode('play'); H.scene(false); H.look(true); K.RUN = 3.4; FL.look = 1; st.sc = 'play'; E.quiet = false; P.freeze = false; P.who = q.who; W.who = q.who; P.put(q.x, q.y, q.z, q.yaw); A.put(P); C.snap(P); V.wp = { c: [0, 0, 0], r: 0, i: P.who, o: P.who }; H.who(P.who); keeper(); mate(1 / 60); Z.q.cut = 1; st.fl = 0.8; music('look'); }
    FL.begin = function () { FL.run = fresh('open'); st.told = {}; FL.from('open'); };
    FL.cont = function () { var s = sv.s; if (!s) { FL.begin(); return; } FL.run = Object.assign(fresh(s.cp), s, { go: 1, c: s.c.slice() }); st.told = {}; if (s.cp === 'toki') st.told.toki = 1; FL.from(s.cp); };
    FL.pickup = function (cp) { FL.run = fresh(cp); FL.run.part = 1; st.told = {}; FL.from(cp); };
    FL.endless = function () { var r = FL.run = fresh('a0'); r.en = 1; r.left = 3; st.told = { toki: 1 }; SPOT.forEach(function (q) { st.told[q[1]] = 1; }); HINT.forEach(function (q) { st.told['h_' + q[2]] = 1; }); play('a0'); big('en'); say(B.en); FL.best = Z.kage(); FL.log = []; FL.lt = 0; };
    FL.retry = function () { var r = FL.run; if (!r) return; H.menu(false); SN.still(false); if (r.en) { FL.endless(); return; } if (st.sc !== 'play') return; r.f++; FL.from(r.cp); };
    function fight() { var b = E.start(); b.yaw = TS.yaw(884) + Math.PI; b.T = 1.6; F.act = null; music('toki'); SN.play('kane', 1); }

    // ================= 時を かわる =================
    function wave(to) { var w = V.wp, was = w.r > 0 ? w.i : w.o; V.wp = { c: [P.x, P.y + 0.9, P.z], r: 0.5, i: to, o: was === to ? 1 - to : was, t: 0 }; FL.wT = 0; C.jolt(0.32); H.who(to); if (SN.when) SN.when(to); } FL.wave = wave;
    // かわったあと、体が 物の中に入らないか。入るなら かわらない
    function can() { var k = P.who ^ 1, q; W.who = k; q = W.push(P.x, P.z, P.y + 0.02, K.TALL, K.RAD * 0.7, K.STEP); W.who = P.who; return !q[2]; }
    function turn(k) { if (k === P.who) return; P.who = k; W.who = k; A.on({ k: 'swap', who: k }, P); wave(k); }
    // 手びき：落ちながら、足もとに もう一つの時の 足場しか 無い時は、ひとりでに かわる
    function rescue() { if (!opt.soft || P.st !== 'air' || P.vy > -2.5 || E.hom || st.T - FL.aut < 0.5) return false; var a = W.ground(P.x, P.z, P.y, 0.25, 0.1, 7).ref, b; if (a && a !== W.floor) return false; W.who = P.who ^ 1; b = W.ground(P.x, P.z, P.y, 0.25, 0.1, 7).ref; W.who = P.who; if (!b || b === W.floor || !can()) return false; FL.aut = st.T; return true; }

    // ================= もどされる =================
    var HITS = { yari: 1, tama: 1, kabe: 1, hari: 1, wa: 1, nami: 1 };
    function back(why) {
      if (FL.rw || FL.end || st.sc !== 'play') return; var r = FL.run, L = FL.rec, n = L.length, i, t1; r.f++; if (r.en) { if (r.left <= 0) { over(why); return; } r.left--; }
      if (Math.abs(E.s - FL.fs) > 26) FL.fails = 0; FL.fs = E.s; FL.fails++; t1 = st.T - (E.boss ? 1.3 : HITS[why] ? 0.9 : 0); for (i = n - 1; i >= 0; i--) if (L[i][6] <= t1 && (L[i][5] || E.boss && P.gnd !== undefined && L[i][7] === 2)) break; FL.rw = { k: n - 1, to: i, v: Math.max(150, (n - 1 - Math.max(0, i)) / 0.7), why: why }; H.rw(true); H.hush(); H.hint(''); var w = UP.WHY[why]; if (w) H.why(w[0], w[1]); SN.play('back', 1); SN.hush(0.55); E.hom = null; E.tgt = null; P.falling = false; X.cut(); st.slow = 1; st.stop = 0; if (HITS[why]) { SN.play('itai', 1, null, null, P.who); X.burst(hp(), COL.t[P.who], 16, 1.2); C.jolt(0.8); } }
    FL.back = back;
    function rewind(dt) { var q = FL.rw, L = FL.rec, i = Math.max(q.to, 0, Math.floor(q.k -= dt * q.v)), e = L[i]; if (e) { P.x = e[0]; P.y = e[1]; P.z = e[2]; P.yaw = e[3]; P.vx = P.vy = P.vz = 0; turn(e[4]); } if (q.k > Math.max(q.to, 0)) return;
      var o = q.to >= 0 && e ? { x: e[0], y: e[1], z: e[2], yaw: e[3], who: e[4], it: e[8] } : FL.safe, g = o.it, a, b, c, s; L.length = Math.max(0, q.to); turn(o.who); if (g && !g.o.r) { c = Math.cos(g.yaw); s = Math.sin(g.yaw); a = (o.x - g.x) * c - (o.z - g.z) * s; b = (o.x - g.x) * s + (o.z - g.z) * c; a = cl(a, -g.o.hx + 0.6, g.o.hx - 0.6); b = cl(b, -g.o.hz + 0.6, g.o.hz - 0.9); o.x = g.x + a * c + b * s; o.z = g.z - a * s + b * c; }
      P.put(o.x, o.y + 0.02, o.z, o.yaw); P.ev.length = 0; A.put(P); FL.rw = null; H.rw(false); SN.hush(0); E.safeT = 1.5; E.s = TS.sd(P.x, P.z)[0]; if (E.nami.on) E.nami.s = E.s - 32; E.foes.forEach(function (f) { if (!f.dead && f.st !== 'idle') { f.st = 'idle'; f.t = 0; } }); b = E.boss; if (b && b.st !== 'end') { b.st = 'wait'; b.t = 0; b.T = 0.8; b.hands = []; b.rings = []; b.open = 0; } FL.whyT = st.T + 1.5; save();
      if (FL.fails === 3) tell(B.easy); else if (FL.fails === 1 && !E.boss && st.T - nice > 24) { nice = st.T; tell(B.again[FL.run.f % 4]); } help(!opt.soft && FL.fails >= 3 ? 1 : opt.soft && FL.fails >= 4 ? 2 : 0); }

    // ================= 手助け =================
    function help(k) { FL.hm = k; H.help(k === 1 ? '手びきを 入れる' : k === 2 ? E.boss ? '時守の 火を 弱める' : 'つぎの 足場へ' : ''); }
    FL.help = function () {
      var k = FL.hm, b = E.boss, i, g, c, s, l; if (!k || FL.rw || st.sc !== 'play') return; SN.play('ui', 1); if (k === 1) { opt.soft = true; H.soft(true); Z.keep(); FL.fails = 1; help(0); H.pop('手びきを 入れた', 'gold'); return; } FL.fails = 0; help(0);
      if (b) { b.hp = Math.max(1, b.hp - 2); H.pop('火が 弱まった', 'gold'); return; } s = E.s; for (i = 0; i < MAIN.length; i++) { g = MAIN[i]; if (g.s - (g.o.hz || g.o.r) * 0.6 > s + 1.5 && g.o.tone === undefined && !g.o.crumble) break; } if (i >= MAIN.length) return; l = -(g.o.hz || g.o.r) * 0.55; c = g.yaw; X.flash(hp(), COL.g, 2.4, 0.5); if (g.k === 'saka') l = 0; P.put(g.x + Math.sin(c) * l, g.y + 0.1, g.z + Math.cos(c) * l, c); P.ev.length = 0; A.put(P, 1); C.snap(P); FL.rec = []; E.s = TS.sd(P.x, P.z)[0]; E.safeT = 1.5; if (E.nami.on) E.nami.s = E.s - 36; FL.safe = { x: P.x, y: P.y, z: P.z, yaw: c, who: P.who, it: g }; X.flash(hp(), COL.g, 2.4, 0.5); };

    // ================= 起きた事への答え =================
    function strikeFx(e) { var p = [e.x, e.y, e.z], c = COL.t[e.who]; A.on({ k: 'jump', n: 1 }, P); X.burst(p, c, e.boss ? 40 : 24, e.boss ? 2.2 : 1.6); X.flash(p, c, e.boss ? 4 : 2.4, 0.35); X.ringAt(p, COL.w, e.boss ? 4 : 2.4, 0.4, 1); C.jolt(e.boss ? 1 : 0.55); st.stop = opt.calm ? 0.02 : e.boss ? 0.10 : 0.05; SN.play(e.boss ? 'hitB' : 'hit', 1, null, null, Math.min(6, e.n)); if (e.n > 1 && !e.boss) H.pop('つづけて ' + e.n, e.who ? 'a' : 'k'); }
    var ON = {
      lock: function (e) { A.on({ k: 'slide' }, P); X.ringAt(hp(), COL.t[P.who], 1.6, 0.3, 1); }, hit: strikeFx,
      cross: function () { var r = FL.run, p = hp(); r.x++; SN.play('kousaku', 1); H.big('紅蒼交錯', '', 'cross', 1.1); st.fl = Math.max(st.fl, opt.calm ? 0 : 0.18); st.stop = opt.calm ? 0.03 : 0.09; C.jolt(1); X.burst(p, COL.k, 20, 1.8); X.burst(p, COL.a, 20, 1.8); if (H.saying() < 1 && once('cross1')) say(B.cross1); },
      warn: function (e) { SN.play('warn', 1, [e.f.x, e.f.y + 1, e.f.z]); }, yari: function (e) { SN.play('yari', 1, [e.f.x, e.f.y + 1, e.f.z]); }, down: function (e) { SN.play('yoroi', 1); X.chips([e.f.x, e.f.y + 0.6, e.f.z], e.f.tone ? [0.5, 0.6, 0.8] : [0.8, 0.5, 0.55], 10, 0.09); if (once('hei1')) say(B.hei1); },
      fire: function (e) { var p = [e.h.x, e.h.y + 1.3, e.h.z]; FL.run.fire = 1; save(); SN.play('hi', 1); X.flash(p, COL.g, 3, 0.6); X.burst(p, COL.g, 26, 1.2); H.pop('灯ろうに 火が ついた', 'gold'); H.hint(''); st.told.h_hidane = 1; },
      card: function (e) { var r = FL.run, c = e.c, p = [c.x, c.y, c.z]; r.c.push(c.n); save(); SN.play(e.full ? 'hagaki2' : 'hagaki', 1); X.burst(p, COL.t[c.tone], 18, 1); X.flash(p, e.full ? COL.g : COL.t[c.tone], e.full ? 3 : 1.8, 0.45); if (e.full) H.big(UP.CARDS[c.i], '絵はがきが、一枚に なった', 'gold', 1.9); else H.pop('絵はがき ' + (c.tone ? '昼の 半分' : '夜の 半分'), c.tone ? 'a' : 'k'); if (e.full ? once('fuda2') : once('fuda')) say(e.full ? B.fuda2 : B.fuda); },
      hurt: function (e) { back(e.why); }, nami: function () { SN.play('nami', 1); if (once('saka')) tell(B.saka); }, namiend: function () { SN.play('tsuku', 0.7); },
      b_ready: function (e) { var w = e.a[0] === 'wa', k = w ? 't_wa' : 't_hari'; SN.play(w ? 'tame' : 'hariT', 1); if (once('h_' + k)) { tell(B[k]); FL.bh = k; } H.hint(FL.bh === k || FL.fails > 1 ? k : ''); }, b_go: function (e) { SN.play(e.a[0] === 'wa' ? 'tame' : 'hari', 0.9); }, b_ring: function (e) { SN.play('wa', 1, null, null, e.tone); C.jolt(0.3); },
      b_open: function (e) { SN.play('shin', 1); X.ringAt([E.boss.x, E.boss.y + 1.8, E.boss.z], COL.t[e.core], 4, 0.6, 1); if (once('t_suki')) { tell(B.t_suki); FL.bo = 1; } else if (E.boss.hp <= 2 && once('t_last')) tell(B.t_last); H.hint(FL.bo === 1 || FL.fails > 1 ? 't_open' : ''); if (E.boss.hp < 4) FL.bo = 0; }, b_close: function (e) { H.hint(''); if (e.took < 2) SN.play('no', 1); },
      b_hit: function (e) { C.jolt(1); if (e.hp > 0 && e.hp % 2 === 0) H.hint(''); }, b_phase: function (e) { tell(e.ph === 1 ? B.t_2 : B.t_3); SN.play('kane', 0.8); music(e.ph === 1 ? 'toki2' : 'toki3'); },
      b_end: function () { var b = E.boss; H.hint(''); H.hush(); help(0); st.slow = opt.calm ? 1 : 0.25; FL.end = 1; FL.run.tk = 1; music(null); SN.play('owari', 1); X.burst([b.x, b.y + 2, b.z], COL.g, 46, 2.4); X.flash([b.x, b.y + 2, b.z], COL.w, 6, 0.7); Z.later(1.5, function () { st.slow = 1; if (FL.run.en) { Z.dip(function () { E.stop(); keeper(); FL.end = 0; music('d'); }); return; } Z.dip(function () { scene('toki2'); }); }); } };
    function pev(e) { A.on(e, P); if (e.k === 'swap') { FL.run.n++; FL.swT = st.T; FL.air = P.st !== 'ground' && P.st !== 'gdash'; wave(P.who); SN.play(P.who ? 'hiru' : 'yoru', 1); } else if (e.k === 'land') { C.jolt(cl(e.v * 0.03, 0.05, 0.4)); var g = e.b && e.b.it; if (g && g.o.tone === P.who && FL.air && st.T - FL.swT < 0.30) { FL.run.p++; FL.air = 0; H.pop('ぴったり！', P.who ? 'a' : 'k'); SN.play('pita', 1, null, null, FL.run.p); X.ringAt([P.x, P.y + 0.06, P.z], COL.t[P.who], 2.6, 0.5); } } else if (e.k === 'rise' || e.k === 'slide') X.ringAt(hp(0.3), COL.t[P.who], 1.9, 0.35); }

    // ================= 区切りに 着いた =================
    function reach() { var g = P.gnd && P.gnd.it, r = FL.run, s = E.s; if (P.st !== 'ground' || !g || g.o.tone !== undefined || g.o.crumble) return; W.cps.forEach(function (c) { if (ORDER.indexOf(c.k) <= ORDER.indexOf(r.cp) || s < c.s - 1.5 || s > c.s + 24 || Math.abs(P.y - c.y) > 3) return; got(c.k); }); }
    function got(k) {
      var r = FL.run; if (k === 'mid' && r.en) { r.cp = k; return; } if (k === 'toki' && r.en) { r.cp = k; music('toki'); big('toki'); fight(); return; } if (k === 'mid' || k === 'toki') { if (FL.end) return; FL.end = 1; H.hint(''); H.hush(); music(null); Z.later(k === 'mid' ? 0.5 : 0.2, function () { Z.dip(function () { FL.from(k); }); }); return; }
      r.cp = k; FL.fails = 0; help(0); save(); SN.play('flag', 1); X.ringAt([P.x, P.y + 0.06, P.z], COL.g, 4, 0.9); X.burst(hp(), COL.g, 20, 1.1); music(MUS[k]); if (r.en) { big(k); return; } if (UP.BIGS[k]) big(k); else H.pop('ここから やりなおせる', 'gold'); if (once('hata')) say(B.hata); }

    // ================= 走る 1 こま =================
    FL.tick = function (dt, inp) {
      var h = inp.hit, r = FL.run, c, w, n, i, L, e, g, d; if (r.go && !FL.end) r.t += dt; if (FL.whyT && st.T > FL.whyT) { FL.whyT = 0; H.why(null); } if (h.flag) FL.help();
      if (FL.rw) { rewind(dt); W.step(dt); E.hom = null; E.tgt = null; return; }
      c = Math.cos(C.yaw); w = Math.sin(C.yaw); I.mx = c * inp.sx - w * inp.sy; I.mz = -w * inp.sx - c * inp.sy; if (Z.bot) Z.bot(I, inp); if (FL.end) { I.mx = I.mz = 0; h = {}; } I.jumpHold = !!inp.hold.jump; d = dt * st.slow; if (st.stop > 0) { st.stop -= dt; d *= 0.06; } n = cl(Math.ceil(d / 0.0175), 1, 4); if (FL.look && h.jump && FL.near) { touch(FL.near); return; }
      for (i = 0; i < n; i++) { I.jump = !i && !!h.jump; I.dash = !i && !!h.dash; I.swap = false; if (!i && (h.swap || rescue())) { if (can()) I.swap = true; else { SN.play('no', 1); H.pop('ここでは かわれない', 'ng'); } } E.before(d / n, I); if (E.hom) { if (I.swap) { E.hom = null; P.step(d / n, I); } else E.fly(d / n); } else P.step(d / n, I); W.step(d / n); E.step(d / n); }
      L = P.ev.splice(0); for (i = 0; i < L.length; i++) pev(L[i]); L = E.ev.splice(0); for (i = 0; i < L.length && st.sc === 'play'; i++) if (ON[L[i].k]) ON[L[i].k](L[i]); if (st.sc !== 'play') return;
      g = P.gnd && P.gnd.it; w = P.st === 'ground' && g && g.o.tone === undefined && !g.o.crumble; if (w) { FL.safe = { x: P.x, y: P.y, z: P.z, yaw: P.yaw, who: P.who, it: g }; FL.kuz = 0; } else if (P.st === 'ground' && g) FL.kuz = g.o.crumble ? 1 : 0;
      if (!FL.rw) { FL.rec.push([P.x, P.y, P.z, P.yaw, P.who, w ? 1 : 0, st.T, P.st === 'ground' ? 2 : 0, w ? g : null]); if (FL.rec.length > 1500) FL.rec.shift(); }
      e = TS.sd(P.x, P.z)[0]; if (P.y < TS.ph(e) - TS.KILL(e) || P.gnd === W.floor && P.y < 0.5) back(P.gnd === W.floor && e < 190 ? 'umi' : FL.kuz ? 'kuzure' : other() ? 'toki' : 'ochi');
      if (!FL.rw && !FL.end) { reach(); if (st.sc !== 'play') return; spots(); hints(); if (!E.boss && !FL.look && e > 933.5 && r.cp === 'e0') lookout(); if (r.en && e > 940 && P.st === 'ground') over(null); } if (FL.look) near(); mood(dt); if (r.en) kage(dt); };
    // 落ちた所の すぐ上に、もう一つの時の 足場が あったか
    function other() { var i, L = FL.rec, e, q, k, g; for (i = L.length - 1; i > 0 && i > L.length - 70; i--) { e = L[i]; W.who = e[4] ^ 1; q = W.ground(e[0], e[2], e[1], 0.5, 0.6, 0.8).ref; W.who = P.who; if (q && q !== W.floor && q.it && q.it.o.tone === (e[4] ^ 1)) return true; } return false; }
    function spots() { var i, q, s = E.s; for (i = 0; i < SPOT.length; i++) { q = SPOT[i]; if (s < q[0] || s > q[0] + 22 || st.told[q[1]] || q[2] !== undefined && q[2] !== P.who) continue; if (q[1] === 'hidane' && FL.run.fire || H.saying() > 1) continue; st.told[q[1]] = 1; tell(B[q[1]]); } if (FL.run.fire && P.who === 0 && s > 470 && s < 503 && once('hidane1')) say(B.hidane1); }
    function hints() { if (E.boss || FL.look) return; var i, q, s = E.s, n = ''; for (i = 0; i < HINT.length; i++) { q = HINT[i]; if (s > q[1]) { if (s > q[1] + 3) st.told['h_' + q[2]] = 1; continue; } if (s < q[0] || q[3] !== undefined && q[3] !== P.who || st.told['h_' + q[2]] && FL.fails < 2) continue; if (q[2] === 'hidane' && FL.run.fire) continue; n = q[2]; } if (!n && opt.soft && P.st === 'ground') { q = ahead(); if (q && q.o.tone !== undefined && q.o.tone !== P.who) n = q.o.tone ? 'ask1' : 'ask0'; } H.hint(n); }
    // つぎに 乗る足場
    function ahead() { var i, g; for (i = 0; i < MAIN.length; i++) { g = MAIN[i]; if (g.s - (g.o.hz || g.o.r) > E.s + 0.1) return g.s - (g.o.hz || g.o.r) - E.s < 5 ? g : null; } return null; }
    function mood() { var N = E.nami, g, y, p; if (N.on) { g = E.s - N.s; y = TS.yaw(N.s); p = TS.at(N.s, 0, 0); FL.gray = Math.min(1, FL.gray + 0.03); V.mood({ gray: FL.gray, gr: lerp(5, 60, sm(4, 44, g)), nami: [Math.sin(y), Math.cos(y), p[0] * Math.sin(y) + p[2] * Math.cos(y), 1] }); } else if (FL.gray > 0) { FL.gray = Math.max(0, FL.gray - 0.02); V.mood({ gray: FL.gray, nami: null }); } }

    // ================= 展望所：ゆっくり 歩く =================
    function lookout() { FL.look = 1; K.RUN = 3.4; P.capA = 3.4; H.look(true); H.hint(FL.run.en ? '' : 'look'); Z.later(5, function () { if (H.hinted() === 'look') H.hint(''); }); music('look'); }
    function near() { var L = W.LOOK, q = [['isu', L.isu, 1.7, 'すわる'], ['scope', L.scope, 1.6, 'のぞく'], ['rail', L.rail, 2.3, '立つ']], i, b = '', t = ''; if (!FL.run.en) for (i = 0; i < 3; i++) if (Math.hypot(P.x - q[i][1][0], P.z - q[i][1][2]) < q[i][2] && P.st === 'ground') { b = q[i][0]; t = q[i][3]; } if (b !== FL.near) { FL.near = b; H.jump(t); H.hint(b); } }
    function touch(k) { H.hint(''); H.jump(''); FL.keep = { x: P.x, y: P.y, z: P.z, yaw: P.yaw, who: P.who }; FL.near = ''; P.freeze = true; SN.play('ui', 1); if (k === 'rail') { FL.end = 1; music(null); } Z.dip(function () { if (k === 'rail') FL.from('end'); else scene(k); }); }

    // ================= 相棒：もう一つの時を、となりで 走っている =================
    function mate(dt) { var g = A.lead, o = A.mate, c = Math.cos(g.yaw), s = Math.sin(g.yaw), k = P.who ? 1 : -1; if (o.m.id !== g.m.id || Math.abs(o.t / o.m.dur - g.t / g.m.dur) > 0.35 && !o.m.loop) o.play(g.m.id, { from: g.t / g.m.dur * (o.by[g.m.id] || o.m).dur, fade: 0.1, rate: g.rate }); if (!o.m.loop) o.t = g.t / g.m.dur * o.m.dur; o.rate = o.m.loop ? g.rate : 0; o.x = g.x + c * 1.15 * k; o.z = g.z - s * 1.15 * k; o.y = g.y; o.yaw = g.yaw; o.spin = g.spin; o.lean = g.lean; o.pit = g.pit; o.sy = g.sy; o.air = g.air; o.arm = 0; o.edge = null; o.hot = 0; o.ly = o.lx = 0; o.gust = g.gust; o.gy = g.gy; o.gu = g.gu; o.tick(dt); o.look(dt); }
    FL.follow = function (dt) { var e = UP.ahead(W, E.s, 11), b = E.boss, s0 = P.st, n = b ? { x: b.x, y: b.y + 1.4, z: b.z } : { x: e.x, y: e.y + 4.6, z: e.z }; if (E.hom) P.st = 'slide'; A.step(dt, P, b ? { x: b.x, y: b.y + 2, z: b.z } : e); P.st = s0; mate(dt); return n; };
    FL.show = function () { var r = FL.run, N = E.nami, b = E.boss; H.show({ s: E.s, t: r.t, cards: pairs(r.c), name: FL.look ? '展望所' : TS.SEC[TS.sec(E.s)].n, nami: N.on && !FL.rw ? E.s - N.s : null, gs: N.on ? N.s : null, boss: b ? { hp: b.hp, max: b.max } : null, left: r.en ? r.left : null }); };

    // ================= 一筆駆け =================
    function kage(dt) { var t = FL.run.t, i, L = FL.best, n = Math.floor(t * 8), a, b, u, q = []; while (FL.lt <= t) { FL.log.push(Math.round(P.x * 10), Math.round(P.y * 10), Math.round(P.z * 10), P.who); FL.lt += 0.125; } X.best = null; if (!L || n * 4 + 7 >= L.length) return; for (i = Math.max(0, n - 7); i <= n; i++) q.push([L[i * 4] / 10, L[i * 4 + 1] / 10, L[i * 4 + 2] / 10, L[i * 4 + 3]]); a = q[q.length - 1]; b = [L[n * 4 + 4] / 10, L[n * 4 + 5] / 10, L[n * 4 + 6] / 10, L[n * 4 + 7]]; u = t * 8 - n; q.push([lerp(a[0], b[0], u), lerp(a[1], b[1], u), lerp(a[2], b[2], u), b[3]]); X.best = q; }
    function over(why) {
      var r = FL.run, s = Math.max(0, Math.round(E.s + 12)), t = Math.round(r.t), had = sv.en, up = !had || (why ? !had.t && s > had.s : !had.t || t < had.t), k; FL.end = 1; r.go = 0; if (up) { sv.en = why ? { s: s } : { s: 960, t: t }; Z.kage(FL.log); } Z.keep(); k = why ? s > 860 ? 2 : s > 400 ? 1 : 0 : t <= 250 ? 4 : t <= 330 ? 3 : 2; H.hush(); H.hint(''); help(0); SN.hush(0.5); if (why) { SN.play('back', 1); st.slow = 0.3; } else SN.play('tsuku', 1);
      FL.last = { rank: RANKS[k], head: why ? '一筆駆け ' + s + ' m' : 'いちばん上まで、一筆で！', rows: [['時間', H.time(t)], ['進んだ 長さ', s + ' m'], ['ぴったり', r.p + ' 回'], ['紅蒼交錯', r.x + ' 回']], note: why ? '止まったわけ：' + UP.WHY[why][0] : had && had.t ? up ? 'いちばん速い！（' + (had.t - t) + ' 秒 ちぢめた）' : 'いちばん速いのは ' + H.time(had.t) : 'はじめて 駆けあがった！' }; Z.later(1.2, function () { st.slow = 1; st.sc = 'done'; H.done(FL.last); SN.play('rank', 0.8); SN.hush(0); music('end'); }); }

    // ================= 評価 =================
    //   行：[名前, 書き方, ◆ 0〜3]。S は 12 のうち 10
    FL.grade = function () { var r = FL.run, n = pairs(r.c), m = [r.t <= 270 ? 3 : r.t <= 360 ? 2 : r.t <= 510 ? 1 : 0, r.f <= 2 ? 3 : r.f <= 6 ? 2 : r.f <= 14 ? 1 : 0, n >= 10 ? 3 : n >= 7 ? 2 : n >= 4 ? 1 : 0, r.x >= 8 ? 3 : r.x >= 5 ? 2 : r.x >= 2 ? 1 : 0], q = m[0] + m[1] + m[2] + m[3], k = q >= 10 ? 4 : q >= 8 ? 3 : q >= 5 ? 2 : q >= 3 ? 1 : 0; if (r.part) k = Math.min(k, 2); return { rank: RANKS[k], total: q, time: Math.round(r.t), back: r.f, cards: n, cross: r.x, pita: r.p, swaps: r.n, part: r.part ? 1 : 0, m: m }; };
    FL.result = function () { Z.post('result', { data: FL.grade() }); };      // 紅い月が のぼった所で 1 度、結びの後に もう 1 度、本体へ知らせる
    FL.finish = function () { var g = FL.grade(), b = sv.best; sv.n++; if (!g.part && (!b || RANKS.indexOf(g.rank) > RANKS.indexOf(b.r) || g.rank === b.r && g.time < b.t)) sv.best = { r: g.rank, t: g.time }; FL.last = Object.assign(g, { rows: rows(g), note: g.part ? '区間から始めたときは、B まで' : '' }); save(); FL.run.go = 0; if (!g.part) sv.s = null; Z.keep(); if (Z.EMB) { FL.sent = st.T; Z.post('clear', { data: g }); } else FL.stay(); };
    FL.stay = function () { if (!FL.last) { Z.title(); return; } st.white = st.dark = 0; st.sc = 'done'; FL.sent = 0; H.scene(false); H.done(FL.last); SN.play('rank', 0.9); SN.hush(0); music('end'); };      // 本体が閉じなかったときは、自分で結果を出す
    function rows(g) { return [['時間', H.time(g.time), g.m[0]], ['時が もどった', g.back + ' 回', g.m[1]], ['そろった 絵はがき', g.cards + ' / 10', g.m[2]], ['紅蒼交錯', g.cross + ' 回', g.m[3]]]; }
    FL.again = function () { H.done(FL.last); };
    // 絵はがき帳：絵は焼きこまず、その場の 昼と夜を 自分で写す
    FL.album = function () { var L = sv.c.concat(FL.run ? FL.run.c : []); H.album(UP.CARDS.map(function (t, i) { function has(k) { return W.cards.some(function (c) { return c.i === i && c.tone === k && L.indexOf(c.n) >= 0; }); } var d = has(1), n = has(0); return { cv: Z.photo(i, d || n), d: d, n: n, t: t }; })); };
    FL.ORDER = ORDER; FL.RANKS = RANKS; FL.put = put; FL.turn = turn; return FL;
  };
})(typeof window !== 'undefined' ? window : globalThis);

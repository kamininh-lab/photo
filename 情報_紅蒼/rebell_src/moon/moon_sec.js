// 志布志「紅い月へ」: 区間の台本（何が、どこで出てくるか）。M.SEC.<名>(S) が、敵・じゃまな物・景色・かけら・せりふを置く
//   script の行 = [進んだ長さ, すること]。S.hold のあいだ（ボス）は進まない
(function (root) {
  'use strict';
  var M = root.MOON, V = M.v, PI = Math.PI, DT = 1 / 60, clamp = M.clamp, damp = M.damp, SEC = M.SEC = {};
  // ---- 編隊の道 [[秒, x, y, 前へのへだたり], …]
  var W = {
    swoop: function (s, y) { y = y || 0; return [[0, 74 * s, 26 + y, 270], [1.5, 34 * s, 10 + y, 150], [2.9, 2 * s, 1 + y, 92], [4.3, -20 * s, 4 + y, 70], [5.4, -52 * s, 14 + y, 80], [6.4, -110 * s, 34, 120]]; },
    dive: function (s) { return [[0, 22 * s, 64, 210], [1.4, 15 * s, 28, 140], [2.6, 7 * s, 2, 96], [4, -10 * s, -4, 76], [5.4, -40 * s, 14, 100], [6.6, -100 * s, 44, 160]]; },
    pass: function (s) { return [[0, 30 * s, 17, -20], [1.0, 21 * s, 9, 52], [2.3, 5 * s, 3, 122], [3.6, -12 * s, -1, 112], [4.9, -25 * s, 5, 66], [6.1, -70 * s, 22, 14], [6.6, -96 * s, 30, -12]]; },
    front: function (x, y) { var s = x < 0 ? -1 : 1; return [[0, x * 0.5, y + 10, 330], [2.1, x, y, 146], [3.6, x, y, 92], [4.8, x + 7 * s, y + 3, 58], [5.9, x + 34 * s, y + 20, 14], [6.3, x + 52 * s, y + 28, -8]]; },
    ring: function (ph, r, z) { var a = [], i; for (i = 0; i <= 12; i++) { var t = i / 12, w = ph + t * PI * 3; a.push([t * 7, Math.cos(w) * (r || 11) * (t > 0.92 ? 4 : 1), 1 + Math.sin(w) * (r || 11) * 0.7 * (t > 0.92 ? 4 : 1), i === 0 ? 260 : (z || 84) + (1 - t) * 40]); } return a; },
    rise: function (s) { return [[0, 26 * s, -13, 190], [1.1, 19 * s, 3, 132], [2.5, 5 * s, 8, 96], [3.9, -14 * s, 2, 82], [5.4, -64 * s, 18, 80]]; },
    weave: function (s) { return [[0, 0, 24, 310], [1.6, 15 * s, 6, 180], [2.8, -13 * s, -3, 132], [4.0, 12 * s, 5, 94], [5.2, -10 * s, 0, 62], [6.4, -44 * s, 20, 24], [6.9, -70 * s, 30, -4]]; }
  };
  M.WAVE = W;
  function vee(n) { return { ox: function (i) { return (i % 2 ? 1 : -1) * Math.ceil(i / 2) * 6.5; }, oy: function (i) { return -Math.ceil(i / 2) * 1.4; }, oz: function (i) { return Math.ceil(i / 2) * 6; } }; }
  function fire(at, ev, n, k, c, sp) { return { at: at, ev: ev, n: n, k: k || 'aim', c: c || 1, sp: sp || 78 }; }
  function mix(a, b) { var o = {}, k; for (k in a) o[k] = a[k]; for (k in b) o[k] = b[k]; return o; }
  function script(S, a) { a.sort(function (p, q) { return p[0] - q[0]; }); S.scr = a; S.si = 0; }
  function frag(S, id, x, y, dz) { S.item('frag', { id: id, x: x, y: y, dz: dz || 170 }); }

  // ================================================================ 区間① 志布志湾の空
  SEC.bay = function (S) {
    S.base = 62; S.alt = 12; S.env = [{ k: 'sea' }]; S.wing('saki', -15, 5, 18); S.wing('hina', 15, 4, 23); S.altV = 0; S.space = 0;
    var i, R = M.rng(3);
    // 港: 左に岸壁とクレーン、右に防波堤の灯台とフェリー
    for (i = 0; i < 5; i++) S.scn('quay', { x: -34, z: -160 + i * 200, sea: 1, len: 110 }); for (i = 0; i < 5; i++) S.scn('crane', { x: -40, z: 70 + i * 150, sea: 1, y: 6, len: 40, sw: i * 0.6 }); for (i = 0; i < 9; i++) S.scn('boxes', { x: -88 - R.r(0, 30), z: -40 + i * 96, sea: 1, y: 6, len: 40, yaw: (R.i(2) ? 0 : PI / 2) });
    S.scn('lhouse', { x: 46, z: 560, sea: 1, y: -2, len: 40 }); [180, 330, 480, 700, 860].forEach(function (z, k) { S.scn('buoy', { x: k % 2 ? 25 : -20, z: z, sea: 1, len: 4, bob: k }); }); S.scn('ferry', { x: 66, z: 1120, sea: 1, len: 90, yaw: 0.04, lights: 1 });
    // 枇榔島と、沖の岩
    S.scn('isle', { x: 210, z: 2560, sea: 1, len: 300, s: 1.1 }); for (i = 0; i < 44; i++) { var g = M.isleAt(PI + R.r(-1.75, 1.35), R.r(0.55, 0.93)); S.scn('palm', { x: 210 + g[0] * 1.1, z: 2560 + g[2] * 1.1, sea: 1, y: g[1] * 1.1 - 0.6, len: 14, s: R.r(0.9, 1.5), yaw: R.r(0, 6) }); }
    [[-14, 1980, 1], [15, 2070, 0.9], [-2, 2170, 0.75], [-19, 2250, 1.25], [18, 2330, 1.2], [4, 2430, 0.8], [-12, 2500, 1], [21, 2560, 1.3], [-24, 2630, 1.4], [8, 2700, 0.9]].forEach(function (r, k) { S.rock({ k: 'searock', x: r[0], y: -10, z: r[1], r: 12.5 * r[2], s: r[2], wx: 0, wy: 0, a: 0, b: k * 1.7, v: 0, d: 20 }); });
    S.climbA = 2760; S.climbB = 4300;
    S.upd = function () {
      var u = M.ss(S.climbA, S.climbB, S.adv), a0 = S.alt, up = S.adv > S.climbA ? M.ss(S.climbA, S.climbA + 500, S.adv) : 0; S.altV = S.deckOn ? damp(S.altV, clamp((S.deck + 74 - S.alt) * 0.9, 0, 60), 2.5, DT) : damp(S.altV, up * (S.adv < 4300 ? 60 : S.space ? 90 : 34), 0.8, DT); S.alt += S.altV * DT; S.climb = S.altV; S.by0 = -8;
      S.dark = damp(S.dark, S.space ? 1 : S.adv > 4500 ? 0.62 : S.adv > 3600 ? 0.3 : 0, 0.35, DT); S.flame = damp(S.flame, S.burn ? 1 : 0, S.burn ? 1.1 : 0.9, DT); if (S.burn) { S.lockCtl = 0.35; }
      S.ob.forEach(function (o) { if (o.k === 'searock') o.y = -S.alt + 2; });
    };
    var A = [
      [10, function () { S.say('bay1'); }], [70, function () { S.wave('drone', 5, 0.24, W.swoop(1), {}); }], [260, function () { S.wave('drone', 5, 0.24, W.swoop(-1), {}); frag(S, 0, -13, 5, 190); }],
      [470, function () { S.say('bay2'); S.wave('fighter', 3, 0, W.front(0, 4), mix(vee(), { fire: fire(2.0, 1.1, 2) })); }], [640, function () { S.add('patrol', { x: 24, dz: 420, vz: 12 }); S.say('ship'); }], [760, function () { S.wave('drone', 6, 0.2, W.rise(-1), {}); }],
      [930, function () { frag(S, 1, 15, -4, 200); S.wave('fighter', 4, 0.32, W.pass(1), { fire: fire(3.2, 0.9, 2) }); }], [1160, function () { [-10, 0, 10].forEach(function (x, k) { S.after(k * 0.35, function () { S.add('rammer', { x: x, y: 14, dz: 180, ax0: x * 0.6, d0: 180 }); }); }); S.say('ram'); }],
      [1400, function () { S.add('patrol', { x: -22, dz: 400, vz: 14 }); S.add('patrol', { x: 21, dz: 500, vz: 8 }); }], [1560, function () { for (var k = 0; k < 6; k++) S.add('drone', { path: W.ring(k / 6 * PI * 2), delay: 0.01 }); }], [1720, function () { S.say('isle'); frag(S, 2, 4, -5, 400); }],
      [1900, function () { S.wave('fighter', 4, 0.3, W.weave(1), { fire: fire(2.2, 1.0, 2) }); }], [2150, function () { S.wave('drone', 6, 0.18, W.dive(-1), {}); }], [2380, function () { S.item('heal', { x: 0, y: 4, dz: 260 }); S.wave('fighter', 3, 0.3, W.pass(-1), { fire: fire(3.0, 0.8, 2) }); }],
      [2740, function () { S.say('climb'); S.emit('climb'); }], [2920, function () { S.wave('fighter', 5, 0, W.front(0, 0), mix(vee(), { fire: fire(2.2, 1.2, 2) })); }], [3160, function () { frag(S, 3, -12, 7, 210); S.wave('drone', 8, 0.16, W.weave(-1), {}); }], [3330, function () { S.add('stealer', { x: 40, y: 26, dz: 200 }); S.say('stealer'); }],
      [3560, function () { S.add('mboat', { x: -9, y: 5, dz: 210 }); S.say('missile'); }], [3700, function () { S.rescue('hina', { n: 2, T: 13 }); }], [3960, function () { S.wave('drone', 6, 0.2, W.swoop(1, -2), {}); }], [3940, function () { if (M.raid) M.raid.deck(S); }], [4130, function () { if (M.raid) M.raid.bay(S); }], [4140, function () { frag(S, 4, 13, 1, 200); S.add('gunship', { x: 8, y: 5, dz: 200, stay: 12, fire: fire(2.2, 2.0, 9, 'fan', 5, 72) }); S.say('heavy'); }],
      [4380, function () { [0, 1, 2, 3].forEach(function (k) { S.after(k * 0.4, function () { S.add('rammer', { x: k % 2 ? 26 : -26, y: 12, dz: 180, ax0: (k - 1.5) * 5, d0: 180 }); }); }); }], [4560, function () { S.say('space1'); frag(S, 5, -8, -5, 200); S.wave('fighter', 6, 0.26, function (i) { return W.ring(i / 6 * 6.28, 12, 90); }, { fire: fire(2.4, 1.6, 2) }); }],
      [4820, function () { S.add('gunship', { x: -11, y: 6, dz: 200, stay: 11, fire: fire(2.2, 2.3, 9, 'fan', 5, 72) }); S.add('gunship', { x: 11, y: 1, dz: 215, stay: 11, fire: fire(3.3, 2.3, 9, 'fan', 5, 72) }); }], [5050, function () { frag(S, 6, 10, 6, 200); S.wave('drone', 6, 0.18, W.swoop(-1), {}); }], [5250, function () { S.item('kit', { x: 0, y: 0, dz: 200 }); S.say('harpy0'); }],
      [5430, function () { S.hold = true; S.quiet = false; M.BOSS.harpy(S, function () { S.hold = false; }); }],
      [5500, function () { S.say('exit'); S.space = 1; }], [5580, function () { S.burn = 1; S.emit('burn'); }], [5960, function () { S.burn = 0; S.lockCtl = 0; S.say('earth'); S.emit('silence'); }], [6740, function () { S.clear(); }]
    ]; script(S, A);
  };

  // ================================================================ 区間② 帝国の艦隊（自由に飛ぶ）
  SEC.fleet = function (S, o) {
    var P = S.P, B, i, esc = []; S.mode = 'free'; S.free = { c: [0, 10, 0], r: 560 }; S.env = [{ k: 'space' }]; P.x = 60; P.y = 96; P.z = -520; P.yaw = -0.08; P.pitch = 0.12; S.dark = 1;
    [['frag', 7, 0, 58, 150], ['frag', 8, 74, -34, -110], ['frag', 9, -40, 62, -104], ['frag', 10, 0, -58, 120], ['frag', 11, 250, 40, -60], ['kit', 0, 0, 40, -240], ['cross', 0, -78, -36, -150]].forEach(function (q) { S.item(q[0], { id: q[1], x: q[2], y: q[3], z: q[4] }); });
    B = M.BOSS.cetus(S, function () { S.after(0.4, function () { if (S.sail) S.sail(S.clear); else S.clear(); }); });
    [[250, 12, -110, 0.35], [-270, -46, 60, -0.2], [90, 120, 300, 2.7]].forEach(function (q, k) {      // 護衛艦（たおすと得点とかけら）
      var e = S.add('gunship', { k: 'escort', x: q[0], y: q[1], z: q[2], yaw: q[3], hp: 170, r: 13, arm: 1, pts: 2000, size: 5, on: true, solid: 1, still: 1, nm: 'escort' }); e.fire = { at: 5 + k, ev: 3.4, n: 99, k: 'fan', c: 5, sp: 84, sprd: 0.08 }; e.upd = 1; esc.push(e); if (k === 0) { e.drop = 'cross'; }
    });
    S.wing('saki', 0, 0, 0); S.wing('hina', 0, 0, 0); S.wm[0].rad = 150; S.wm[1].rad = 230; S.wm[1].yb = -20; S.wm.forEach(function (w) { w.x = Math.cos(w.a) * w.rad; w.z = Math.sin(w.a) * w.rad; });
    var heals = [[0, 6, 262], [-250, -50, 90], [230, 40, 150]].map(function (p) { return { p: p, t: 0, it: S.item('heal', { x: p[0], y: p[1], z: p[2] }) }; });
    var next = 3, wv = 0, said = {}; if (!M.war2) { S.say('fleet1'); S.after(5, function () { S.say('fleet2'); }); S.after(13, function () { S.say('fleet3'); }); }      // 幕があるときの無線は moon_war.js から
    function spawn(k, n, q) { var a = S.rnd() * 6.28, r = 300, x = clamp(P.x + P.b.f[0] * 200 + Math.cos(a) * 120, -420, 420), y = clamp(P.y + S.rnd.r(-40, 80), -140, 180), z = clamp(P.z + P.b.f[2] * 200 + Math.sin(a) * 120, -460, 460), j; for (j = 0; j < n; j++) S.add(k, Object.assign({ x: x + j * 14, y: y + j * 5, z: z + j * 10 }, q || {})); }
    S.upd = function () {
      esc.forEach(function (e, k) { if (e.dead) return; var ev = !S.act ? 5 : S.act > 1 ? 0.5 : 3; e.x += Math.sin(e.yaw) * ev * DT; e.z += Math.cos(e.yaw) * ev * DT; e.yaw += 0.012 * DT * (k === 1 ? -1 : 1); }); heals.forEach(function (h) { if (S.it.indexOf(h.it) >= 0) return; h.t += DT; if (h.t > 24) { h.t = 0; h.it = S.item('heal', { x: h.p[0], y: h.p[1], z: h.p[2] }); } }); if (B.dead) return; next -= DT; var live = S.en.filter(function (e) { return !e.boss && !e.dead && (e.k === 'fighter' || e.k === 'stealth' || e.k === 'mboat' || e.k === 'rammer') && !e.tag && !e.duel; }).length;
      if (S.lockCtl > 0.5) return; if (next <= 0 && live < (S.waveN || 5)) { wv++; next = S.waveT || 7.5; var k = wv % 6; if (k === 1 || k === 2 || k === 4) spawn('fighter', 3); else if (k === 3) spawn('stealth', 2); else if (k === 5) spawn('mboat', 1); else { spawn('fighter', 2); spawn('stealth', 1); } if (k === 3 && !said.s) { said.s = 1; S.say('stealth'); } } if (next < 0) next = 0.8;
      if (!S.act && S.t > 34 && !said.r) { said.r = 1; S.rescue('saki', { n: 2, T: 20 }); } if ((S.act ? S.act === 3 && S.actT > 45 : S.t > 70) && B.ph === 0 && !said.h) { said.h = 1; S.say('fleethint'); }
    };
    if (M.war2) M.war2(S, o || {}, { B: B, esc: esc, heals: heals });      // 三つの幕（moon_war.js）
  };

  // ---- 岩の帯を、進む長さに合わせて敷く
  function field(S, o) { var next = 0; return function () { while (next < S.adv + 60) { var far = 470, r = S.rnd; if (o.on(next)) { var big = r() < o.big, sz = big ? r.r(7, 13) : r.r(2.6, 5.4), side = r() < 0.5 ? -1 : 1, x = big ? side * r.r(14, 40) : r.r(-26, 26), y = big ? r.r(-20, 22) : r.r(-13, 15); S.rock({ k: o.k || 'rock', v: 1 + r.i(o.n || 4), x: x, y: y, z: S.z + (next - S.adv) + far, r: sz, hp: big ? undefined : 4 + sz * 1.4, vx: r.r(-2.4, 2.4), vy: r.r(-1.6, 1.6), vz: 0, d: big ? 22 : 15 }); } next += o.gap(next); } }; }

  // ================================================================ 区間③A 紅い石の帯
  SEC.belt = function (S) {
    S.base = 62; S.dark = 1; S.env = [{ k: 'belt' }]; S.by0 = -11; S.by1 = 12; S.wing('saki', -15, 6, 20); S.wing('hina', 15, 5, 26);
    var f = field(S, { big: 0.3, on: function (z) { return z < 4500 && !(z > 1250 && z < 1720) && !(z > 3480 && z < 3800); }, gap: function (z) { return z < 700 ? 34 : z < 2600 ? 24 : 20; } }); S.upd = function () { f(); };
    function turRock(x, y, dz, r) { var o = S.rock({ x: x, y: y, dz: dz, r: r, wx: 0, wy: 0, b: S.rnd.r(0, 6), v: 1 + S.rnd.i(3), d: 22 }), e = S.add('turret', { x: x, y: y + r * 0.95, dz: dz, base: 1, per: 1.9, up: 1 }); return e; }
    function mines(dz, gx, gy) { for (var i = -3; i <= 3; i++) for (var j = -1; j <= 1; j++) { var x = i * 7, y = j * 8 + 1; if (Math.hypot(x - gx, (y - gy) * 1.2) < 8.5) continue; S.add('mine', { x: x, y: y, dz: dz + Math.abs(i) * 3 }); } }
    script(S, [
      [10, function () { S.say('belt1'); }], [180, function () { S.wave('drone', 6, 0.2, W.weave(1), {}); }], [420, function () { S.say('belt2'); S.wave('fighter', 3, 0.3, W.pass(1), { fire: fire(3.0, 0.9, 2) }); }],
      [660, function () { S.add('miner', { x: 0, y: 5, dz: 200, stay: 14 }); S.say('miner'); }], [900, function () { S.wave('drone', 6, 0.18, W.swoop(-1), {}); }], [1060, function () { S.add('miner', { x: -10, y: 2, dz: 200, stay: 12 }); S.add('miner', { x: 10, y: 6, dz: 220, stay: 12 }); }],
      [1130, function () { S.say('mines'); mines(420, -7, 1); mines(540, 9, -4); mines(660, 0, 6); S.item('heal', { x: 0, y: 6, dz: 664 }); }], [1560, function () { S.wave('fighter', 4, 0.28, W.weave(-1), { fire: fire(2.2, 1.0, 2) }); }],
      [1800, function () { S.say('rocktur'); turRock(-16, -9, 300, 9); turRock(17, -10, 380, 10); }], [2000, function () { turRock(-2, -15, 300, 11); S.wave('drone', 6, 0.16, W.dive(1), {}); }], [2200, function () { M.trooper(S, { x: -7, y: 3, dz: 190, stay: 14 }); M.trooper(S, { x: 8, y: 5, dz: 205, stay: 14 }); S.say('shieldp'); }],
      [2560, function () { S.item('kit', { x: 13, y: -7, dz: 260 }); [0, 1, 2, 3].forEach(function (k) { S.after(k * 0.42, function () { S.add('rammer', { x: k % 2 ? 24 : -24, y: 10, ax0: (k - 1.5) * 5, dz: 170, d0: 170 }); }); }); }], [2860, function () { S.add('stealth', { x: 10, y: 4, dz: 180 }); S.add('stealth', { x: -10, y: 4, dz: 190 }); S.say('stealth'); }],
      [3160, function () { S.rescue('saki', { n: 2, T: 13 }); }], [3260, function () { S.say('gorge'); [[-46, 4, 40], [47, -6, 40], [-44, 6, 38], [48, 4, 42], [0, -58, 44], [2, 62, 46]].forEach(function (q, k) { S.rock({ x: q[0], y: q[1], dz: 430 + (k % 4 < 2 ? 0 : 90) + (k > 3 ? 40 : 0), r: q[2], v: 1 + k % 4, wx: 0.05, wy: 0, vx: 0, vy: 0, d: 24 }); }); }], [3560, function () { S.wave('fighter', 5, 0.24, W.front(0, 2), mix(vee(), { fire: fire(2.1, 1.1, 2) })); }],
      [3858, function () { if (M.raid) M.raid.belt(S); }], [3860, function () { S.add('miner', { x: 0, y: -2, dz: 200, stay: 11 }); S.wave('drone', 6, 0.16, W.swoop(1), {}); }], [4100, function () { S.add('mboat', { x: 10, y: 6, dz: 210, stay: 10 }); mines(430, 6, 4); }], [4420, function () { S.item('heal', { x: 0, y: 0, dz: 240 }); S.say('crab0'); }],
      [4640, function () { S.hold = true; M.BOSS.crab(S, function () { S.hold = false; }); }], [4700, function () { S.say('belt_end'); }], [5080, function () { S.clear(); }]
    ]);
  };

  // ================================================================ 区間③B 青い光の道（速い）
  SEC.light = function (S) {
    S.base = 92; S.dark = 1; S.env = [{ k: 'light' }]; S.by0 = -11; S.by1 = 12; S.vk = 1; S.ringN = 0; S.wing('saki', -15, 6, 20); S.wing('hina', 15, 5, 26);
    var f = field(S, { k: 'ice', n: 2, big: 0.16, on: function (z) { return z > 500 && z < 6500 && !(z > 3700 && z < 4700); }, gap: function (z) { return z < 2400 ? 62 : 46; } }), nr = 260, ri = 0; function rp(z) { return [Math.sin(z * 0.0041) * 11 + Math.sin(z * 0.0093) * 4, 1 + Math.sin(z * 0.0057 + 1) * 7]; } S.rp = rp; S.way = S.xw = 0;      // S.way = 道の上で進んだ長さ。となりの艦と戦うあいだ（S.adv は止まる）も、道と輪はつづく
    S.upd = function () {
      if (S.raid) S.xw += S.v * DT; S.way = S.adv + S.xw; f(); while (nr < S.way + 430 && nr < 6700 + S.xw) { var q = rp(nr); S.item('ring', { x: q[0], y: q[1], z: S.z + (nr - S.way), i: ri++, fn: function (t) { S.score += Math.min(10, S.ringN) * 60; S.vk = Math.min(1.45, S.vk + 0.03); S.P.bst = Math.min(100, S.P.bst + 14); S.P.cross = Math.min(100, S.P.cross + 1.6); if (S.ringN === 10) S.say('ring10'); }, miss: function () { S.ringN = 0; S.vk = Math.max(1, S.vk - 0.12); S.emit('ringmiss'); } }); nr += S.raid ? 290 : nr < 2400 ? 150 : 180; }
      if (S.adv > 6700 || S.boss) S.vk = damp(S.vk, 1, 1.5, DT); S.bendT[0] = Math.sin(S.adv * 0.0013) * 0.9; S.bendT[1] = Math.sin(S.adv * 0.0021 + 1) * 0.5;
    };
    script(S, [
      [10, function () { S.say('light1'); }], [420, function () { S.wave('drone', 6, 0.16, W.weave(1), {}); }], [900, function () { S.say('light2'); S.wave('drone', 8, 0.14, W.swoop(-1), {}); }], [1400, function () { S.wave('fighter', 4, 0.26, W.pass(1), { fire: fire(2.8, 0.8, 2) }); }],
      [1900, function () { S.add('stealth', { x: 8, y: 3, dz: 180 }); }], [2300, function () { [0, 1, 2, 3].forEach(function (k) { S.after(k * 0.36, function () { S.add('rammer', { x: k % 2 ? 24 : -24, y: 10, ax0: (k - 1.5) * 5, dz: 170, d0: 170 }); }); }); }], [2800, function () { S.item('heal', { x: rp(3060)[0], y: rp(3060)[1], dz: 260 }); S.wave('drone', 8, 0.14, W.dive(1), {}); }],
      [3250, function () { S.add('mboat', { x: -8, y: 5, dz: 210, stay: 9 }); S.wave('drone', 5, 0.16, W.swoop(1), {}); }], [3560, function () { S.rescue('saki', { n: 2, T: 12 }); }], [4330, function () { if (M.raid) M.raid.light(S); }], [4350, function () { S.add('stealth', { x: 8, y: 3, dz: 180 }); S.add('stealth', { x: -8, y: 5, dz: 190 }); }],
      [4780, function () { S.say('light3'); S.wave('fighter', 6, 0.22, function (i) { return W.ring(i / 6 * 6.28, 12, 92); }, { fire: fire(2.2, 1.4, 2) }); }], [5250, function () { S.item('kit', { x: rp(5510 + S.xw)[0], y: rp(5510 + S.xw)[1], dz: 260 }); [0, 1, 2, 3, 4].forEach(function (k) { S.after(k * 0.3, function () { S.add('rammer', { x: k % 2 ? 24 : -24, y: 10, ax0: (k - 2) * 5, dz: 170, d0: 170 }); }); }); }], [5800, function () { S.add('gunship', { x: 0, y: 7, dz: 205, stay: 9, fire: fire(2.0, 1.9, 9, 'fan', 5, 74) }); S.wave('drone', 8, 0.14, W.weave(-1), {}); }],
      [6420, function () { S.item('heal', { x: 0, y: 0, dz: 260 }); S.say('hydra0'); }], [6780, function () { S.hold = true; M.BOSS.hydra(S, function () { S.hold = false; }); }], [6860, function () { S.say('light_end'); }], [7380, function () { S.clear(); }]
    ]);
  };

  // ================================================================ 区間④ 月の谷と要塞
  //   地面 0〜2500、みぞ 2500〜5500、要塞の中 5500〜6900
  SEC.valley = function (S) {
    S.base = 64; S.dark = 1; S.alt = 13; S.env = [{ k: 'ground', a: -400, b: 2560 }, { k: 'trench', a: 2520, b: 5560 }, { k: 'tunnel', a: 5560, b: 7400 }]; S.wing('saki', -14, 7, 20); S.wing('hina', 14, 6, 26);
    function spire(x, z, s) { S.scn('spire', { x: x, z: z, sea: 1, s: s || 1, len: 10, yaw: x }); if (Math.abs(x) < 24) S.box({ k: 'spirec', x: x, y: -S.alt + 30 * (s || 1), z: z, hx: 3.4 * (s || 1), hy: 32 * (s || 1), hz: 3.4 * (s || 1), d: 17, inv: 1 }); }
    function beam(z, y) { S.box({ k: 'beam', x: 0, y: y, z: z, hx: 28, hy: 2.2, hz: 2.6, d: 16 }); } function pil(z, x, mv, ph) { S.box({ k: 'pil', x: x, y: -S.alt + 25, z: z, hx: 3.2, hy: 27, hz: 3.2, d: 16, upd: mv ? function (q) { q.x = x + Math.sin(q.age * 1.25 + ph) * mv; } : null }); }
    // 光の柵: 横（v = 0）か縦（v = 1）の光。ついたり消えたり
    function fence(z, v, at, per, ph) { S.box({ k: 'fence', v: v, x: v ? at : 0, y: v ? 1 : at, z: z, hx: v ? 0.7 : 22, hy: v ? 20 : 0.7, hz: 0.7, d: 14, nopush: 1, on: true, per: per, ph: ph || 0, upd: per ? function (q) { var c = (q.age + q.ph) % per; q.on = c < per * 0.55; q.pre = c > per * 0.8 ? (c - per * 0.8) / (per * 0.2) : 0; } : null }); }
    // 門: 左右から閉まる。gap = すきまの半分、c = 開いている所
    function gate(z, c, g0, g1, near) { [-1, 1].forEach(function (s) { S.box({ k: 'gate', s: s, x: 0, y: -S.alt + 23, z: z, hx: 15, hy: 23.4, hz: 3.4, d: 17, upd: function (q) { var dz = q.z - S.z, u = clamp((near - dz) / (near - 14), 0, 1), g = M.lerp(g0, g1 + S.help * 0.8, u); q.g = g; q.x = c + s * (g + 15); } }); }); }
    var i, R = M.rng(8);
    [[-20, 330], [16, 420], [-9, 560], [22, 640], [-22, 760], [4, 880], [-16, 1010], [19, 1090], [-21, 1260], [20, 1400], [-20, 1480], [21, 1620], [-19, 1760], [7, 1900], [-21, 2060], [18, 2160], [-6, 2300]].forEach(function (q) { spire(q[0], q[1], 1); }); for (i = 0; i < 26; i++) spire((i % 2 ? 1 : -1) * R.r(36, 130), 120 + i * 94, R.r(0.8, 1.6)); for (i = 0; i < 12; i++) S.scn('dome', { x: (i % 2 ? 1 : -1) * R.r(44, 110), z: 200 + i * 190, sea: 1, s: R.r(0.8, 1.5), len: 24 });
    // みぞの中のしかけ
    beam(2760, -6); beam(2840, 5); beam(2920, -6); pil(3030, -8); pil(3090, 8); pil(3150, -2); beam(3240, 6.5); fence(3330, 0, -2, 2.2, 0); fence(3390, 0, 5, 2.2, 1.1); gate(3520, 0, 14, 4.6, 260); pil(3640, 0, 11, 0); pil(3710, 0, 11, 2); beam(3800, -5); beam(3800, 8.5); fence(3900, 1, -7, 0); fence(3900, 1, 7, 0); fence(3980, 1, 0, 2.0, 0.5); gate(4110, -7, 15, 4.4, 240); gate(4230, 7, 15, 4.4, 240); beam(4350, 1); pil(4430, -11); pil(4430, 11); fence(4500, 0, -5, 0); fence(4500, 0, 6, 0); pil(4620, 0, 12, 1); beam(4700, -6); pil(4780, 0, 12, 3); beam(4860, 7); gate(4990, 0, 15, 4.2, 220); fence(5090, 0, 0, 1.9, 0); fence(5140, 1, 0, 1.9, 0.9); beam(5240, 6); beam(5290, -5); gate(5420, 0, 16, 5, 260);
    // 要塞の中: 閉まる扉
    [5720, 5880, 6040, 6200].forEach(function (z, k) { gate(z, [0, -8, 8, 0][k], 16, 4.3, 230); }); fence(6300, 0, -3, 0); fence(6350, 1, 4, 0); fence(6400, 0, 5, 0); pil(6480, -7); pil(6480, 9);
    function tw(x, y, dz, w) { return S.add('turret', { x: x, y: y, dz: dz, wall: w, up: 1, per: 2.1 }); } function walker(x, dz) { return S.add('walker', { x: x, y: -S.alt + 8.6, dz: dz, vz: 8 }); }
    S.upd = function () { S.bendT[0] = S.adv < 2400 ? Math.sin(S.adv * 0.0016) * 0.8 : 0; S.quiet = S.adv > 5500; S.wm.forEach(function (w) { if (S.adv > 2400) { w.by = 13; w.bx = w.who === 'saki' ? -9 : 9; w.bz = 34; } }); };
    if (M.raid) M.raid.valley(S);      // 谷の上の空の艦隊戦と、落ちてくる艦（moon_raid.js）
    script(S, [
      [10, function () { S.say('valley1'); }], [120, function () { S.wave('fighter', 4, 0.3, W.pass(-1), { fire: fire(3.0, 0.9, 2) }); }], [360, function () { walker(-6, 330); S.say('walker'); }], [560, function () { S.wave('drone', 7, 0.18, W.swoop(1), {}); }], [760, function () { walker(9, 330); walker(-13, 420); }], [980, function () { S.wave('fighter', 4, 0.28, W.weave(1), { fire: fire(2.2, 1.0, 2) }); }],
      [1060, function () { S.rescue('hina', { n: 2, T: 13 }); }], [1300, function () { S.add('gunship', { x: 0, y: 7, dz: 200, stay: 11, fire: fire(2.1, 2.0, 9, 'fan', 5, 72) }); }], [1400, function () { S.item('heal', { x: -13, y: 0, dz: 300 }); walker(2, 360); S.wave('drone', 6, 0.18, W.dive(-1), {}); }], [1680, function () { M.trooper(S, { x: 0, y: 6, dz: 200, stay: 12 }); S.wave('fighter', 3, 0.3, W.front(-8, 5), { fire: fire(2.2, 1.1, 2) }); }], [1920, function () { [0, 1, 2, 3].forEach(function (k) { S.after(k * 0.4, function () { S.add('rammer', { x: k % 2 ? 26 : -26, y: 16, ax0: (k - 1.5) * 5, dz: 180, d0: 180 }); }); }); }],
      [2160, function () { S.say('trench'); S.item('kit', { x: 0, y: -2, dz: 330 }); }], [2560, function () { S.emit('trench'); tw(-20, 4, 300, -1); tw(20, -2, 360, 1); }], [2800, function () { S.wave('drone', 5, 0.18, [[0, 0, 40, 260], [1.4, -8, 8, 150], [2.8, 8, 0, 100], [4.2, -6, 4, 76], [5.6, 0, 36, 60]], {}); }], [3020, function () { tw(-20, -4, 300, -1); tw(20, 6, 330, 1); }],
      [3300, function () { S.add('gunship', { x: 0, y: 4, dz: 200, stay: 8, fire: fire(2.0, 2.1, 9, 'fan', 3, 74) }); }], [3560, function () { tw(20, 2, 300, 1); tw(-20, 8, 380, -1); S.item('heal', { x: 0, y: 3, dz: 330 }); }], [3860, function () { S.say('trench2'); S.wave('drone', 6, 0.16, [[0, 0, 40, 260], [1.4, 9, 6, 150], [2.8, -9, 2, 100], [4.2, 7, 5, 76], [5.6, 0, 36, 60]], {}); }], [4260, function () { tw(-20, 0, 300, -1); tw(20, 0, 300, 1); }], [4500, function () { M.trooper(S, { x: 0, y: 4, dz: 200, stay: 8 }); }],
      [4880, function () { tw(-20, 6, 300, -1); tw(20, -4, 300, 1); S.say('fort'); }], [5160, function () { S.item('heal', { x: 0, y: -4, dz: 330 }); }], [5520, function () { S.emit('fort'); S.say('fort2'); }], [5800, function () { tw(-19, 4, 260, -1); }], [6060, function () { S.wave('drone', 5, 0.2, [[0, 0, 0, 260], [1.6, 8, 5, 140], [3.0, -8, -2, 96], [4.4, 6, 4, 60], [5.6, 14, 8, -10]], {}); }], [6420, function () { S.say('core0'); }], [6780, function () { S.clear(); }]
    ]);
  };

  // ================================================================ 炉（船は止まり、部屋が回る）
  SEC.core = function (S) {
    S.base = 0; S.v = 0; S.dark = 1; S.env = [{ k: 'core' }]; S.bx = 24; S.by0 = -15; S.by1 = 17; S.hold = true; S.quiet = true; var heal = 26; M.BOSS.furnace(S, function () { S.after(0.2, function () { S.clear(); }); });
    S.upd = function () { heal -= DT; if (heal <= 0 && S.boss && !S.boss.dead) { heal = 30; var it = S.item('heal', { x: S.rnd.r(-14, 14), y: 12, z: S.z + 60 }); it.vz0 = 1; it.upd = function (t) { t.z -= 11 * DT; t.y += (Math.sin(t.t * 1.4) * 3 - t.y) * DT * 0.8; if (t.z < S.z - 6) t.t = 99; }; } };
  };

  // ================================================================ 脱出: うしろから炎
  SEC.escape = function (S) {
    S.base = 104; S.dark = 1; S.alt = 13; S.env = [{ k: 'tunnel', a: -400, b: 3560 }, { k: 'ground', a: 3560, b: 14000 }]; S.fireD = 95; S.quiet = true; S.wing('saki', -10, 6, 30); S.wing('hina', 10, 5, 38);
    function gate(z, c, g0, g1, near) { [-1, 1].forEach(function (s) { S.box({ k: 'gate', s: s, x: 0, y: -S.alt + 23, z: z, hx: 15, hy: 23.4, hz: 3.4, d: 16, upd: function (q) { var dz = q.z - S.z, u = clamp((near - dz) / (near - 14), 0, 1), g = M.lerp(g0, g1 + S.help * 0.8, u); q.g = g; q.x = c + s * (g + 15); } }); }); }
    // 落ちてくるはり: 上から落ちて、その高さで止まる
    function drop(z, y, near) { S.box({ k: 'beam', x: 0, y: 40, z: z, hx: 28, hy: 2.2, hz: 2.6, d: 18, rl: S.rnd.r(-0.12, 0.12), upd: function (q) { var dz = q.z - S.z; if (dz < near && !q.go) { q.go = 1; S.sfx('creak', q.x, q.y, q.z); } if (q.go) q.y = damp(q.y, y, 7, DT); } }); } function pil(z, x) { S.box({ k: 'pil', x: x, y: 34, z: z, hx: 3.2, hy: 27, hz: 3.2, d: 18, upd: function (q) { if (q.z - S.z < 330) { if (!q.go) { q.go = 1; S.sfx('creak', q.x, q.y, q.z); } q.y = damp(q.y, -S.alt + 25, 6, DT); } } }); }
    drop(420, -5, 260); drop(560, 6, 270); gate(720, 0, 16, 5, 330); pil(880, -8); pil(940, 8); drop(1080, 0.5, 300); gate(1240, -7, 16, 5, 330); drop(1400, -6, 300); pil(1500, 1); drop(1620, 7, 300); gate(1800, 7, 16, 5, 330); pil(1960, -10); pil(1960, 10); drop(2080, -5, 300); drop(2180, 7, 300); gate(2340, 0, 16, 4.8, 330); pil(2500, 6); pil(2570, -6); pil(2640, 5); drop(2780, 1, 300); gate(2960, 0, 16, 4.6, 330); drop(3120, -6, 300); gate(3340, 0, 18, 6, 340);
    [300, 640, 1000, 1330, 1700, 2030, 2430, 2700, 3040, 3260].forEach(function (z, k) { S.item('ring', { x: [0, 0, 0, -7, 7, 0, 0, 0, 0, 0][k], y: [4, 0, 6, 4, 0, 1, 4, 2, -2, 3][k], z: z, fn: function () { S.P.bst = Math.min(100, S.P.bst + 24); S.score += 300; } }); });
    S.upd = function () {
      if (S.adv < 3480) { var k = S.v / S.base; S.fireD = clamp(S.fireD + (k < 0.9 ? -30 : k > 1.2 ? 26 : 3) * DT, 0, 130); if (S.fireD <= 6 && S.P.inv <= 0) { S.hitP(16, S.P.x, S.P.y, S.z - 6, 'fire'); S.fireD = 34; } if (S.fireD < 40 && !S.flags.hot) { S.flags.hot = 1; S.say('hurry'); } } else S.fireD = damp(S.fireD, 420, 1, DT); S.shakeE = S.adv < 3480 ? 0.5 : 0; S.lit = M.ss(3560, 4000, S.adv); };
    script(S, [[10, function () { S.say('esc1'); }], [700, function () { S.say('esc2'); }], [1500, function () { S.say('esc3'); S.item('heal', { x: 0, y: 4, dz: 420 }); }], [2300, function () { S.say('esc4'); }], [3480, function () { if (M.raid) M.raid.exit(S); }], [3520, function () { S.emit('out'); S.say('esc5'); S.lockCtl = 0.6; }], [4190, function () { if (M.raid) M.raid.escape(S); }], [4300, function () { S.clear(); }]]);
  };
})(typeof window !== 'undefined' ? window : globalThis);

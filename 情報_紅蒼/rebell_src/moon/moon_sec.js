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
  // 通れる道の上で、並びと並びのまん中へ置く（取りに行って、ぶつからないように）。dz = 船から先の長さ
  function mid(S, dz) { var z = S.z + dz, L = S.lane, i, c; for (i = 1; i < L.length; i++) if (L[i].z > z) { z = (L[i].z + L[i - 1].z) / 2; break; } c = S.laneAt(z); return { x: c[0], y: c[1], z: z }; }
  function onWay(S, k, dz, q) { return S.item(k, mix(mid(S, dz || 260), q || {})); }
  function frag(S, id, dz) { onWay(S, 'frag', dz || 260, { id: id }); }
  M.onWay = onWay;

  // ================================================================ 区間① 志布志湾の空
  //   港のクレーンと積み荷 → 沖の石柱 → 雲をぬける空の封鎖線 → ハルピュイア。道のりの数え方（S.adv）は 1 秒に 62 のまま、世界は K 倍長い
  SEC.bay = function (S) {
    S.base = 96; S.advK = 62 / 96; S.alt = 12; S.env = [{ k: 'sea' }]; S.wing('saki', -15, 5, 18); S.wing('hina', 15, 4, 23); S.altV = 0; S.space = 0;
    var i, K = 96 / 62, R = M.rng(3);
    // 港: 左に岸壁とクレーン、右に防波堤の灯台とフェリー
    for (i = 0; i < 8; i++) S.scn('quay', { x: -34, z: -160 + i * 200, sea: 1, len: 110 }); for (i = 0; i < 9; i++) S.scn('crane', { x: -40, z: 70 + i * 150, sea: 1, y: 6, len: 40, sw: i * 0.6 }); for (i = 0; i < 15; i++) S.scn('boxes', { x: -88 - R.r(0, 30), z: -40 + i * 96, sea: 1, y: 6, len: 40, yaw: (R.i(2) ? 0 : PI / 2) });
    S.scn('lhouse', { x: 46, z: 760, sea: 1, y: -2, len: 40 }); [180, 330, 480, 640, 860, 1040, 1260, 1420].forEach(function (z, k) { S.scn('buoy', { x: k % 2 ? 27 : -24, z: z, sea: 1, len: 4, bob: k }); }); S.scn('ferry', { x: 66, z: 1120 * K, sea: 1, len: 90, yaw: 0.04, lights: 1 });
    // 沖: 道のわきを、石柱が次々に流れる
    for (i = 0; i < 46; i++) { var rs = i % 5 ? R.r(0.5, 1.0) : R.r(1.2, 1.8); S.scn('searock', { x: (i % 2 ? 1 : -1) * (23 + rs * 18 + R.r(0, 30)), z: 1760 + i * 56, y: 1, sea: 1, s: rs, len: 20, yaw: R.r(0, 6) }); }
    // 枇榔島
    var IZ = 2560 * K; S.scn('isle', { x: 210, z: IZ, sea: 1, len: 300, s: 1.1 }); for (i = 0; i < 44; i++) { var g = M.isleAt(PI + R.r(-1.75, 1.35), R.r(0.55, 0.93)); S.scn('palm', { x: 210 + g[0] * 1.1, z: IZ + g[2] * 1.1, sea: 1, y: g[1] * 1.1 - 0.6, len: 14, s: R.r(0.9, 1.5), yaw: R.r(0, 6) }); }
    // 空: 封鎖の気球が、道のわきに並ぶ
    for (i = 0; i < 40; i++) S.scn('bal', { x: (i % 2 ? 1 : -1) * R.r(34, 84), z: 2900 * K + i * 100, y: R.r(-16, 26), s: R.r(4, 6.4), len: 12, yaw: R.r(0, 6) });
    S.course([
      { a: 330, b: 1130, gap: 165, k: ['hang', 'posts', 'towers', 'bars'], th: 'port' }, { a: 1130, b: 2000, gap: 158, k: ['posts', 'hoop', 'towers', 'web'], th: 'sea' }, { a: 2000, b: 2760, gap: 150, k: ['posts', 'hoop', 'half', 'towers', 'chain'], th: 'sea' },
      { a: 2760, b: 3700, gap: 142, k: ['chain', 'web', 'hoop', 'plate'], th: 'navy', ring: 0.2 }, { a: 3700, b: 4560, gap: 136, k: ['web', 'arms', 'chain', 'hoop', 'cross'], th: 'navy', ring: 0.2 }, { a: 4560, b: 5400, gap: 128, k: ['arms', 'plate', 'web', 'fan', 'cross', 'hoop'], th: 'navy', ring: 0.2 }
    ]);
    S.climbA = 2760; S.climbB = 4300;
    S.upd = function () {
      var u = M.ss(S.climbA, S.climbB, S.adv), a0 = S.alt, up = S.adv > S.climbA ? M.ss(S.climbA, S.climbA + 500, S.adv) : 0; S.altV = S.deckOn ? damp(S.altV, clamp((S.deck + 74 - S.alt) * 0.9, 0, 60), 2.5, DT) : damp(S.altV, up * (S.adv < 4300 ? 60 : S.space ? 90 : 34), 0.8, DT); S.alt += S.altV * DT; S.climb = S.altV; S.by0 = -8;
      S.dark = damp(S.dark, S.space ? 1 : S.adv > 4500 ? 0.62 : S.adv > 3600 ? 0.3 : 0, 0.35, DT); S.flame = damp(S.flame, S.burn ? 1 : 0, S.burn ? 1.1 : 0.9, DT); if (S.burn) { S.lockCtl = 0.35; }
    };
    var A = [
      [10, function () { S.say('bay1'); }], [70, function () { S.wave('drone', 4, 0.24, W.swoop(1), {}); }], [260, function () { frag(S, 0, 330); }],
      [470, function () { S.say('bay2'); S.wave('fighter', 3, 0, W.front(0, 4), mix(vee(), { fire: fire(2.0, 1.1, 1) })); }], [640, function () { S.add('patrol', { x: 31, dz: 420, vz: 12 }); S.say('ship'); }], [760, function () { S.wave('drone', 4, 0.2, W.rise(-1), {}); }],
      [930, function () { frag(S, 1); }], [1160, function () { [-7, 7].forEach(function (x, k) { S.after(k * 0.45, function () { S.add('rammer', { x: x, y: 14, dz: 180, ax0: x * 0.6, d0: 180 }); }); }); S.say('ram'); }],
      [1400, function () { S.add('patrol', { x: -31, dz: 430, vz: 12 }); }], [1560, function () { for (var k = 0; k < 4; k++) S.add('drone', { path: W.ring(k / 4 * PI * 2), delay: 0.01 }); }], [1720, function () { S.say('isle'); frag(S, 2, 330); }],
      [1900, function () { S.wave('fighter', 3, 0.3, W.weave(1), { fire: fire(2.2, 1.0, 1) }); }], [2380, function () { onWay(S, 'heal', 260); }],
      [2740, function () { S.say('climb'); S.emit('climb'); }], [2920, function () { S.wave('fighter', 3, 0, W.front(0, 0), mix(vee(), { fire: fire(2.2, 1.2, 1) })); }], [3160, function () { frag(S, 3); S.wave('drone', 5, 0.16, W.weave(-1), {}); }], [3330, function () { S.add('stealer', { x: 40, y: 26, dz: 200 }); S.say('stealer'); }],
      [3560, function () { S.add('mboat', { x: -9, y: 5, dz: 210 }); S.say('missile'); }], [3700, function () { S.rescue('hina', { n: 2, T: 13 }); }], [3940, function () { if (M.raid) M.raid.deck(S); }], [4130, function () { if (M.raid) M.raid.bay(S); }], [4140, function () { frag(S, 4); S.add('gunship', { x: 8, y: 5, dz: 200, stay: 9, fire: fire(2.2, 2.4, 9, 'fan', 3, 72) }); S.say('heavy'); }],
      [4380, function () { [0, 1].forEach(function (k) { S.after(k * 0.5, function () { S.add('rammer', { x: k % 2 ? 26 : -26, y: 12, dz: 180, ax0: (k - 0.5) * 9, d0: 180 }); }); }); }], [4560, function () { S.say('space1'); frag(S, 5); S.wave('fighter', 3, 0.26, function (i) { return W.ring(i / 3 * 6.28, 12, 90); }, { fire: fire(2.4, 1.6, 1) }); }],
      [4820, function () { S.add('gunship', { x: -9, y: 6, dz: 200, stay: 8, fire: fire(2.2, 2.5, 9, 'fan', 3, 72) }); }], [5050, function () { frag(S, 6); S.wave('drone', 4, 0.18, W.swoop(-1), {}); }], [5250, function () { onWay(S, 'kit', 200); S.say('harpy0'); }],
      [5430, function () { S.hold = true; S.quiet = false; M.BOSS.harpy(S, function () { S.hold = false; }); }],
      [5500, function () { S.say('exit'); S.space = 1; }], [5580, function () { S.burn = 1; S.emit('burn'); }], [5960, function () { S.burn = 0; S.lockCtl = 0; S.say('earth'); S.emit('silence'); }], [6740, function () { S.clear(); }]
    ]; script(S, A);
  };

  // ================================================================ 区間② 前半 砲火の道: 帝国の艦と艦のあいだを、止まらずにすりぬける
  //   艦の列 → 装甲戦艦のまん中 → こわれた艦の野原 → 十字の砲火 → 折れた輸送艦の腹の中 → 旗艦の前。撃ち合いと、折れる艦（brk）は moon_raid.js
  SEC.run = function (S) {
    var H0 = 7000, H1 = 9200, GZ = 3010, R = M.rng(52), i, z, b; S.base = 118; S.dark = 1; S.by0 = -9; S.by1 = 11; S.env = [{ k: 'space' }, { k: 'tunnel', a: H0, b: H1, m: 'tunH', y: -19 }]; S.cave = [H0, H1]; S.wing('saki', -15, 6, 20); S.wing('hina', 15, 5, 26);
    // 艦の列: 両がわに、巡洋艦と駆逐艦がこちらを向いてならぶ。頭の上と足の下にも
    [-1, 1].forEach(function (s) { for (i = 0, z = 430 + (s > 0 ? 130 : 0); z < 2620; i++, z += 262) { b = (i + (s > 0 ? 1 : 0)) % 2 === 0; S.scn(b ? 'blockade' : 'escort', { x: s * (b ? 74 : 54) + s * R.r(0, 6), y: R.r(-12, 8), z: z, yaw: PI + R.r(-0.07, 0.07), roll: s * R.r(0, 0.1), len: 110, eng: 1 }); if (i % 2) S.scn('blockade', { x: s * R.r(190, 300), y: R.r(-90, 30), z: z + 90, yaw: PI + R.r(-0.5, 0.5), s: R.r(0.9, 1.3), len: 140, eng: 1 }); } });
    [920, 1700, 2360].forEach(function (z, k) { S.scn('escort', { x: k % 2 ? 9 : -8, y: 33, z: z, yaw: PI + (k - 1) * 0.24, len: 60, eng: 1 }); }); [640, 1420, 2140].forEach(function (z, k) { S.scn('blockade', { x: k % 2 ? 14 : -16, y: -72, z: z, yaw: PI - (k - 1) * 0.3, len: 110, eng: 1 }); });
    S.sc.filter(function (c) { return c.m === 'blockade' && Math.abs(c.x) < 90 && c.y > -20; }).forEach(function (c, k) { if (k === 1 || k === 4 || k === 7) c.brk = 1; });
    // 装甲戦艦ゲリュオン: 三つの船体のまん中を通りぬける
    ['gerF', 'gerB'].forEach(function (m) { S.scn(m, { x: 0, y: 11, z: GZ, yaw: PI, len: 260, eng: 1 }); });
    // こわれた艦の野原
    for (i = 0, z = 3520; z < 6480; i++, z += 236) { S.scn(i % 3 ? 'sternWreck' : 'bowWreck', { x: (i % 2 ? 1 : -1) * R.r(76, 96), y: R.r(-26, 12), z: z, yaw: (i % 4 < 2 ? 0 : PI) + R.r(-0.12, 0.12), roll: R.r(-0.5, 0.5), s: R.r(0.8, 1.05), len: 110, hot: 1 }); }
    sides(S, 53, 3500, 6560, 74, function (i, R) { return R.i(3) ? 'oWreck2' : 'oWreck1'; }, 0.8, 3.2, 12.6); sides(S, 54, 3700, 6500, 210, function (i) { return i % 2 ? 'sternWreck' : 'bowWreck'; }, 0.4, 1.2, 112);
    // 折れた輸送艦の、入り口と出口（中は S.env の tunnel）
    S.scn('tunM', { x: 0, y: 1, z: H0, len: 60 }); S.scn('tunM', { x: 0, y: 1, z: H1, yaw: PI, len: 60 });
    // 旗艦の前: 両がわに護衛艦。むこうに旗艦（つぎの戦いで、二人が飛びこむ場所と同じへだたり）
    [-1, 1].forEach(function (s) { for (i = 0, z = 9420 + (s > 0 ? 150 : 0); z < 13100; i++, z += z < 10600 ? 300 : 236) { b = S.scn(i % 2 ? 'blockade' : 'escort', { x: s * (i % 2 ? 78 : 58), y: R.r(-16, 6), z: z, yaw: PI + s * 0.05, roll: s * 0.06, len: 110, eng: 1 }); if (i === (s > 0 ? 7 : 11)) b.brk = 1; } }); S.scn('cetusH', { x: -210, y: -70, z: 14040, len: 240, far: 1, eng: 1 });
    for (i = 0, z = 10840; z < 13000; i++, z += 360) S.scn(i % 2 ? 'blockade' : 'escort', { x: i % 4 < 2 ? 10 : -12, y: i % 2 ? -72 : 34, z: z, yaw: PI + (i % 3 - 1) * 0.26, len: 110, eng: 1 });      // さいごの列は、上と下もふさぐ
    S.course([
      { a: 330, b: 1300, gap: 164, k: ['posts', 'web', 'hoop', 'chain'], th: 'navy' }, { a: 1300, b: 2560, gap: 154, k: ['fire', 'arms', 'web', 'posts', 'hoop', 'cross'], th: 'navy', ring: 0.2 }, { a: 2560, b: 3420, gap: 150, k: ['web', 'fan', 'fire', 'cross', 'bars'], th: 'navy' },
      { a: 3420, b: 5000, gap: 148, k: ['wreck', 'hoop', 'plate', 'towers'], th: 'navy', ring: 0.15 }, { a: 5000, b: 6600, gap: 140, k: ['wreck', 'arms', 'plate', 'wreck', 'half', 'hoop'], th: 'navy', ring: 0.2 }, { a: 6600, b: 6940, gap: 132, k: ['fire', 'web'], th: 'navy' },
      { a: 7060, b: 8160, gap: 130, k: ['plate', 'doors', 'press', 'bars', 'cross'], th: 'hold', ring: 0.2 }, { a: 8160, b: 9160, gap: 122, k: ['fan', 'doors', 'half', 'press', 'lid', 'cross'], th: 'hold', ring: 0.2 }, { a: 9260, b: 10560, gap: 128, k: ['arms', 'web', 'chain', 'cross', 'hoop', 'fan'], th: 'navy', ring: 0.2 },
      { a: 10560, b: 11800, gap: 126, k: ['fire', 'fan', 'mines', 'cross', 'half', 'arms'], th: 'navy', ring: 0.2 }, { a: 11800, b: 12960, gap: 122, k: ['fire', 'arms', 'web', 'fire', 'cross', 'fan', 'hoop'], th: 'navy', ring: 0.3 }
    ]);
    function tw(s, y, dz) { S.add('turret', { x: s * 21.5, y: y, dz: dz, wall: s, up: 1, per: 2.4 }); }
    S.upd = function () { S.bendT[0] = S.adv > 3300 && S.adv < 6200 ? Math.sin((S.adv - 3300) * 0.0021) * 0.8 : 0; }; if (M.raid) M.raid.run(S);
    script(S, [
      [10, function () { S.say('run1'); }], [560, function () { S.say('ally1'); }], [640, function () { S.wave('drone', 4, 0.2, W.swoop(1), {}); }], [900, function () { frag(S, 7, 330); }], [1000, function () { S.say('runfire'); }], [1420, function () { S.wave('fighter', 3, 0.28, W.weave(-1), { fire: fire(2.2, 1.2, 1) }); }],
      [1760, function () { S.say('ally2'); }], [2080, function () { [0, 1].forEach(function (k) { S.after(k * 0.5, function () { S.add('rammer', { x: k % 2 ? 26 : -26, y: 12, dz: 190, ax0: (k - 0.5) * 8, d0: 190 }); }); }); }], [2400, function () { S.say('runger'); }], [2760, function () { onWay(S, 'heal', 330); }],
      [3480, function () { S.say('runwreck'); }], [3760, function () { S.add('stealth', { x: 8, y: 4, dz: 190 }); }], [4120, function () { frag(S, 8, 330); }], [4560, function () { S.add('mboat', { x: -9, y: 5, dz: 220, stay: 8 }); }], [5240, function () { S.wave('drone', 4, 0.16, W.weave(1), {}); }], [5700, function () { onWay(S, 'kit', 330); }],
      [6060, function () { S.add('gunship', { x: 0, y: 6, dz: 215, stay: 6, fire: fire(2.0, 2.3, 9, 'fan', 3, 74) }); }], [6780, function () { S.say('runhold'); }], [7180, function () { tw(-1, 4, 430); }], [7760, function () { tw(1, 7, 430); }], [8240, function () { onWay(S, 'heal', 330); }],
      [9190, function () { S.emit('holdout'); S.say('runlast'); }], [9760, function () { S.add('stealth', { x: -8, y: 5, dz: 200 }); }], [10420, function () { onWay(S, 'heal', 330); }], [12480, function () { S.say('runend'); }], [13400, function () { S.clear(); }]
    ]);
  };

  // ================================================================ 区間② 後半 帝国の艦隊（自由に飛ぶ）
  SEC.fleet = function (S, o) {
    var P = S.P, B, i, esc = [], solo = !(o && (o.cp || o.acts)); S.mode = 'free';      // solo = いまの短い戦い（三つの幕は、前の版の区切りの記録から来たときだけ。moon_war.js）
    S.free = { c: [0, 10, 0], r: 560 }; S.env = [{ k: 'space' }]; P.x = 60; P.y = 96; P.z = -520; P.yaw = -0.08; P.pitch = 0.12; S.dark = 1;
    (solo ? [] : [['frag', 7, 0, 58, 150], ['frag', 8, 74, -34, -110]]).concat([['frag', 9, -40, 62, -104], ['frag', 10, 0, -58, 120], ['frag', 11, 250, 40, -60], ['kit', 0, 0, 40, -240], ['cross', 0, -78, -36, -150]]).forEach(function (q) { S.item(q[0], { id: q[1], x: q[2], y: q[3], z: q[4] }); });
    B = M.BOSS.cetus(S, function () { S.after(0.4, function () { if (S.sail) S.sail(S.clear); else S.clear(); }); });
    [[250, 12, -110, 0.35], [-270, -46, 60, -0.2], [90, 120, 300, 2.7]].slice(0, solo ? 2 : 3).forEach(function (q, k) {      // 護衛艦（たおすと得点とかけら）
      var e = S.add('gunship', { k: 'escort', x: q[0], y: q[1], z: q[2], yaw: q[3], hp: 170, r: 13, arm: 1, pts: 2000, size: 5, on: true, solid: 1, still: 1, nm: 'escort' }); e.fire = { at: 5 + k, ev: 3.4, n: 99, k: 'fan', c: 5, sp: 84, sprd: 0.08 }; e.upd = 1; esc.push(e); if (k === 0) { e.drop = 'cross'; }
    });
    S.wing('saki', 0, 0, 0); S.wing('hina', 0, 0, 0); S.wm[0].rad = 150; S.wm[1].rad = 230; S.wm[1].yb = -20; S.wm.forEach(function (w) { w.x = Math.cos(w.a) * w.rad; w.z = Math.sin(w.a) * w.rad; });
    var heals = [[0, 6, 262], [-250, -50, 90], [230, 40, 150]].map(function (p) { return { p: p, t: 0, it: S.item('heal', { x: p[0], y: p[1], z: p[2] }) }; });
    var next = solo ? 7 : 3, wv = 0, said = {}; if (!M.war2) { S.say('fleet1'); S.after(5, function () { S.say('fleet2'); }); S.after(13, function () { S.say('fleet3'); }); }      // 幕があるときの無線は moon_war.js から
    function spawn(k, n, q) { var a = S.rnd() * 6.28, r = 300, x = clamp(P.x + P.b.f[0] * 200 + Math.cos(a) * 120, -420, 420), y = clamp(P.y + S.rnd.r(-40, 80), -140, 180), z = clamp(P.z + P.b.f[2] * 200 + Math.sin(a) * 120, -460, 460), j; for (j = 0; j < n; j++) S.add(k, Object.assign({ x: x + j * 14, y: y + j * 5, z: z + j * 10 }, q || {})); }
    S.upd = function () {
      esc.forEach(function (e, k) { if (e.dead) return; var ev = !S.act ? 5 : S.act > 1 ? 0.5 : 3; e.x += Math.sin(e.yaw) * ev * DT; e.z += Math.cos(e.yaw) * ev * DT; e.yaw += 0.012 * DT * (k === 1 ? -1 : 1); }); heals.forEach(function (h) { if (S.it.indexOf(h.it) >= 0) return; h.t += DT; if (h.t > 24) { h.t = 0; h.it = S.item('heal', { x: h.p[0], y: h.p[1], z: h.p[2] }); } }); if (B.dead) return; next -= DT; var live = S.en.filter(function (e) { return !e.boss && !e.dead && (e.k === 'fighter' || e.k === 'stealth' || e.k === 'mboat' || e.k === 'rammer') && !e.tag && !e.duel; }).length;
      if (S.lockCtl > 0.5) return; if (next <= 0 && live < (S.waveN || 5)) { wv++; next = S.waveT || 7.5; var k = wv % 6, m = solo ? 1 : 0; if (k === 1 || k === 2 || k === 4) spawn('fighter', 3 - m); else if (k === 3) spawn('stealth', 2 - m); else if (k === 5) spawn('mboat', 1); else { spawn('fighter', 2 - m); spawn('stealth', 1); } if (k === 3 && !said.s) { said.s = 1; S.say('stealth'); } } if (next < 0) next = 0.8;
      if (!S.act && S.t > 34 && !said.r) { said.r = 1; S.rescue('saki', { n: 2, T: 20 }); } if ((S.act ? S.act === 3 && S.actT > 45 : S.t > 70) && B.ph === 0 && !said.h) { said.h = 1; S.say('fleethint'); }
    };
    if (M.war2) M.war2(S, o || {}, { B: B, esc: esc, heals: heals });      // 三つの幕（moon_war.js）
  };

  // ================================================================ 区間③A 紅い石の帯: 石の原 → 機雷 → 大きな石の中の洞くつ → 待ちぶせ → カルキノス
  // 道のわきを流れる物。船の届く所の外（横 24、上下 15 より先）に、散らして置く。m(i) = 立体、R1 = 大きさ 1 のときの半径
  function sides(S, seed, z0, z1, gap, m, s0, s1, R1, skip) {
    var R = M.rng(seed), i = 0, z = z0, s, a, d; for (; z < z1; z += gap * R.r(0.7, 1.3), i++) { s = i % 6 ? R.r(s0, s0 + (s1 - s0) * 0.45) : R.r(s0 + (s1 - s0) * 0.6, s1); d = s * R1 + R.r(0, 30); a = i % 7; if (skip && skip(z, s * R1)) continue; S.scn(m(i, R), Object.assign({ z: z, s: s, len: s * R1 + 4, yaw: R.r(0, 6.28), pitch: R.r(0, 6.28) }, a === 3 ? { x: R.r(-34, 34), y: S.by0 - 7 - d } : a === 6 ? { x: R.r(-34, 34), y: S.by1 + 7 + d } : { x: (i % 2 ? 1 : -1) * (S.bx + 7 + d), y: R.r(-30, 32) })); }
  }
  SEC.belt = function (S) {
    var K = 98 / 62, C0 = Math.round(2560 * K), C1 = C0 + 1320, i, a; S.base = 98; S.advK = 62 / 98; S.dark = 1; S.by0 = -9; S.by1 = 11; S.env = [{ k: 'belt' }, { k: 'tunnel', a: C0, b: C1, m: 'tunR', y: -19 }]; S.cave = [C0, C1]; S.wing('saki', -15, 6, 20); S.wing('hina', 15, 5, 26);
    sides(S, 12, 40, 7700, 62, function (i, R) { return 'rock' + (1 + R.i(4)); }, 3.5, 17, 1.15, function (z, r) { return z + r > C0 - 40 && z - r < C1 + 40; });
    [C0 + 4, C1 - 4].forEach(function (z, k) { for (i = 0; i < 10; i++) { a = i / 10 * PI * 2 + k; S.scn('rock' + (1 + i % 4), { x: Math.cos(a) * 55, y: 1 + Math.sin(a) * 53, z: z, s: 24, len: 30, yaw: i * 2, pitch: i }); if (i % 2) S.scn('rock' + (1 + (i + 1) % 4), { x: Math.cos(a) * 104, y: Math.sin(a) * 96, z: z + (k ? -44 : 44), s: 44, len: 50, yaw: i, pitch: i * 2 }); } });
    S.course([
      { a: 90, b: 1080, gap: 158, k: ['rocks', 'posts', 'hoop', 'towers'], th: 'stone', ring: 0.15 }, { a: 1080, b: 1540, gap: 168, k: ['mines', 'hoop', 'mines', 'rocks'], th: 'stone' }, { a: 1540, b: 2500, gap: 142, k: ['rocks', 'posts', 'arms', 'half', 'bars', 'hoop'], th: 'stone', ring: 0.15 },
      { a: 2580, b: 3370, gap: 130, k: ['posts', 'plate', 'arms', 'towers', 'lid', 'cross'], th: 'stone', ring: 0.2 }, { a: 3420, b: 4040, gap: 134, k: ['rocks', 'hoop', 'arms', 'posts'], th: 'stone' }, { a: 4040, b: 4540, gap: 124, k: ['mines', 'arms', 'rocks', 'cross', 'half', 'hoop'], th: 'stone', ring: 0.2 }
    ]);
    // 岩の砲台: 道のわき（船の届かない所）から撃ってくる
    function turRock(s, y, dz, r) { S.rock({ x: s * (S.bx + 6 + r), y: y, dz: dz, r: r, wx: 0, wy: 0, b: S.rnd.r(0, 6), v: 1 + S.rnd.i(3), d: 22 }); S.add('turret', { x: s * (S.bx + 5 + r), y: y + r * 0.95, dz: dz, base: 1, per: 2.1, up: 1 }); }
    script(S, [
      [10, function () { S.say('belt1'); }], [180, function () { S.wave('drone', 4, 0.2, W.weave(1), {}); }], [420, function () { S.say('belt2'); S.wave('fighter', 2, 0.3, W.pass(1), { fire: fire(3.0, 1.1, 1) }); }],
      [660, function () { S.add('miner', { x: 0, y: 5, dz: 210, stay: 11 }); S.say('miner'); }], [900, function () { S.wave('drone', 4, 0.18, W.swoop(-1), {}); }], [1080, function () { S.say('mines'); }], [1130, function () { onWay(S, 'heal', 420); }], [1560, function () { S.wave('fighter', 3, 0.28, W.weave(-1), { fire: fire(2.2, 1.2, 1) }); }],
      [1800, function () { S.say('rocktur'); turRock(-1, -9, 420, 9); turRock(1, -7, 560, 10); }], [2130, function () { M.trooper(S, { x: 0, y: 5, dz: 200, stay: 10 }); S.say('shieldp'); }],
      [2470, function () { S.say('gorge'); }], [2600, function () { onWay(S, 'kit', 280); }], [2820, function () { S.add('stealth', { x: 9, y: 3, dz: 180 }); S.say('stealth'); }],
      [3160, function () { S.rescue('saki', { n: 2, T: 13 }); }], [3560, function () { S.wave('fighter', 3, 0.24, W.front(0, 2), mix(vee(), { fire: fire(2.1, 1.3, 1) })); }],
      [3858, function () { if (M.raid) M.raid.belt(S); }], [3870, function () { S.wave('drone', 4, 0.16, W.swoop(1), {}); }], [4090, function () { S.add('mboat', { x: 10, y: 6, dz: 210, stay: 9 }); }], [4420, function () { onWay(S, 'heal', 240); S.say('crab0'); }],
      [4640, function () { S.hold = true; M.BOSS.crab(S, function () { S.hold = false; }); }], [4700, function () { S.say('belt_end'); }], [5080, function () { S.clear(); }]
    ]);
  };

  // ================================================================ 区間③B 青い光の道（いちばん速い空）: 光の帯が、通れる道をさしている。輪をつないで、もっと速く
  SEC.light = function (S) {
    S.base = 132; S.advK = 92 / 132; S.dark = 1; S.env = [{ k: 'light' }]; S.by0 = -10; S.by1 = 11; S.vk = 1; S.ringN = 0; S.wing('saki', -15, 6, 20); S.wing('hina', 15, 5, 26);
    S.rp = function (z) { return S.laneAt(z); }; S.way = 0;      // 光の道 = 通れる道。S.way = 道の上で進んだ長さ（世界の z と同じ）
    sides(S, 21, 60, 10600, 84, function (i, R) { return 'ice' + (1 + R.i(2)); }, 3, 13, 1.2);
    var RQ = { fn: function () { S.score += Math.min(10, S.ringN) * 60; S.vk = Math.min(1.15, S.vk + 0.02); S.flow = Math.min(1, S.flow + 0.07); S.P.bst = Math.min(100, S.P.bst + 14); S.P.cross = Math.min(100, S.P.cross + 1.6); if (S.ringN === 10) S.say('ring10'); }, miss: function () { S.ringN = 0; S.vk = Math.max(1, S.vk - 0.06); S.emit('ringmiss'); } };
    S.iceRing = RQ; S.course([
      { a: 160, b: 1700, gap: 186, k: ['hoop', 'rocks', 'posts', 'towers'], th: 'ice', ring: 1, rq: RQ }, { a: 1700, b: 3300, gap: 170, k: ['rocks', 'posts', 'arms', 'hoop', 'bars'], th: 'ice', ring: 1, rq: RQ },
      { a: 3300, b: 5000, gap: 162, k: ['arms', 'posts', 'rocks', 'bars', 'hoop', 'towers'], th: 'ice', ring: 1, rq: RQ }, { a: 5000, b: 6480, gap: 160, k: ['arms', 'cross', 'posts', 'rocks', 'bars', 'hoop'], th: 'ice', ring: 1, rq: RQ }
    ]);
    S.upd = function () { S.way = S.z; if (S.adv > 6600 || S.boss) S.vk = damp(S.vk, 1, 1.5, DT); S.bendT[0] = Math.sin(S.adv * 0.0013) * 0.9; S.bendT[1] = Math.sin(S.adv * 0.0021 + 1) * 0.5; };
    script(S, [
      [10, function () { S.say('light1'); }], [420, function () { S.wave('drone', 4, 0.16, W.weave(1), {}); }], [900, function () { S.say('light2'); S.wave('drone', 4, 0.14, W.swoop(-1), {}); }], [1400, function () { S.wave('fighter', 3, 0.26, W.pass(1), { fire: fire(2.8, 1.0, 1) }); }],
      [1900, function () { S.add('stealth', { x: 8, y: 3, dz: 180 }); }], [2300, function () { [0, 1].forEach(function (k) { S.after(k * 0.5, function () { S.add('rammer', { x: k % 2 ? 24 : -24, y: 10, ax0: (k - 0.5) * 8, dz: 180, d0: 180 }); }); }); }], [2800, function () { onWay(S, 'heal', 300); S.wave('drone', 4, 0.14, W.dive(1), {}); }],
      [3250, function () { S.add('mboat', { x: -8, y: 5, dz: 210, stay: 8 }); }], [3560, function () { S.rescue('saki', { n: 2, T: 12 }); }], [4330, function () { if (M.raid) M.raid.light(S); }], [4350, function () { S.add('stealth', { x: -8, y: 5, dz: 190 }); }],
      [4780, function () { S.say('light3'); S.wave('fighter', 3, 0.22, function (i) { return W.ring(i / 3 * 6.28, 12, 92); }, { fire: fire(2.2, 1.6, 1) }); }], [5250, function () { onWay(S, 'kit', 300); [0, 1].forEach(function (k) { S.after(k * 0.4, function () { S.add('rammer', { x: k % 2 ? 24 : -24, y: 10, ax0: (k - 0.5) * 9, dz: 180, d0: 180 }); }); }); }], [5800, function () { S.add('gunship', { x: 0, y: 7, dz: 205, stay: 8, fire: fire(2.0, 2.3, 9, 'fan', 3, 74) }); S.wave('drone', 3, 0.16, W.weave(-1), {}); }],
      [6420, function () { onWay(S, 'heal', 300); S.say('hydra0'); }], [6780, function () { S.hold = true; M.BOSS.hydra(S, function () { S.hold = false; }); }], [6860, function () { S.say('light_end'); }], [7380, function () { S.clear(); }]
    ]);
  };

  // ================================================================ 区間④ 月の谷と要塞: 谷の塔とアーチ → 船が落ちてくる → せまいみぞ → 要塞の中の扉
  //   ground → trench → tunnel。道のりの数え方（S.adv）は 1 秒に 64 のまま、世界は K 倍長い。景色の切りかわりは S.adv で決める
  SEC.valley = function (S) {
    var K = 98 / 64, i, R = M.rng(8); S.base = 98; S.advK = 64 / 98; S.dark = 1; S.alt = 13; S.env = [{ k: 'ground', a: -400, b: 2560 * K }, { k: 'trench', a: 2520 * K, b: 5560 * K }, { k: 'tunnel', a: 5560 * K, b: 7400 * K }]; S.wing('saki', -14, 7, 20); S.wing('hina', 14, 6, 26);
    for (i = 0; i < 56; i++) { var s = R.r(0.7, 1.5); S.scn('spire', { x: (i % 2 ? 1 : -1) * (26 + 5 * s + R.r(0, i % 3 ? 24 : 90)), z: 90 + i * 66, sea: 1, s: s, len: 10, yaw: i }); } for (i = 0; i < 18; i++) S.scn('dome', { x: (i % 2 ? 1 : -1) * R.r(58, 120), z: 200 + i * 196, sea: 1, s: R.r(0.8, 1.5), len: 24 });
    S.course([
      { a: 120, b: 1000, gap: 150, k: ['towers', 'posts', 'hoop', 'half'], th: 'moon', ring: 0.15 }, { a: 1000, b: 2060, gap: 138, k: ['posts', 'arms', 'towers', 'hoop', 'half', 'web'], th: 'moon', ring: 0.15 }, { a: 2060, b: 2500, gap: 70, k: ['clear'], at: [10, 2] },      // 落ちてきた船が、左をふさぐ
      { a: 2540, b: 3600, gap: 132, k: ['bars', 'posts', 'cross', 'web', 'plate'], th: 'fort', ring: 0.15 }, { a: 3600, b: 4600, gap: 124, k: ['doors', 'posts', 'press', 'bars', 'arms', 'half'], th: 'fort', ring: 0.2 }, { a: 4600, b: 5560, gap: 116, k: ['doors', 'cross', 'fan', 'plate', 'web', 'lid', 'press'], th: 'fort', ring: 0.2 },
      { a: 5600, b: 6400, gap: 112, k: ['doors', 'press', 'web', 'cross', 'plate', 'doors'], th: 'fort', ring: 0.25 }
    ]);
    function tw(x, y, dz, w) { return S.add('turret', { x: x, y: y, dz: dz, wall: w, up: 1, per: 2.4 }); } function walker(s, dz) { return S.add('walker', { x: s * 29, y: -S.alt + 8.6, dz: dz, vz: 8 }); }
    S.upd = function () { S.bendT[0] = S.adv < 2400 ? Math.sin(S.adv * 0.0016) * 0.8 : 0; S.quiet = S.adv > 5500; S.wm.forEach(function (w) { if (S.adv > 2400) { w.by = 9; w.bx = w.who === 'saki' ? -9 : 9; w.bz = 34; } }); };
    if (M.raid) M.raid.valley(S);      // 谷の上の空の艦隊戦と、落ちてくる艦（moon_raid.js）
    script(S, [
      [10, function () { S.say('valley1'); }], [120, function () { S.wave('fighter', 3, 0.3, W.pass(-1), { fire: fire(3.0, 1.1, 1) }); }], [360, function () { walker(-1, 420); S.say('walker'); }], [560, function () { S.wave('drone', 4, 0.18, W.swoop(1), {}); }], [760, function () { walker(1, 420); }], [980, function () { S.wave('fighter', 3, 0.28, W.weave(1), { fire: fire(2.2, 1.2, 1) }); }],
      [1060, function () { S.rescue('hina', { n: 2, T: 13 }); }], [1300, function () { S.add('gunship', { x: 0, y: 7, dz: 200, stay: 9, fire: fire(2.1, 2.3, 9, 'fan', 3, 72) }); }], [1400, function () { onWay(S, 'heal', 300); }], [1680, function () { M.trooper(S, { x: 0, y: 6, dz: 200, stay: 9 }); S.wave('fighter', 2, 0.3, W.front(-8, 5), { fire: fire(2.2, 1.3, 1) }); }], [1920, function () { [0, 1].forEach(function (k) { S.after(k * 0.5, function () { S.add('rammer', { x: k % 2 ? 26 : -26, y: 16, ax0: (k - 0.5) * 8, dz: 180, d0: 180 }); }); }); }],
      [2440, function () { S.say('trench'); onWay(S, 'kit', 330); }], [2560, function () { S.emit('trench'); tw(-20.5, 4, 420, -1); tw(20.5, -2, 520, 1); }], [2800, function () { S.wave('drone', 3, 0.18, [[0, 0, 40, 260], [1.4, -8, 8, 150], [2.8, 8, 0, 100], [4.2, -6, 4, 76], [5.6, 0, 36, 60]], {}); }], [3020, function () { tw(20.5, 6, 420, 1); }],
      [3300, function () { S.add('gunship', { x: 0, y: 4, dz: 200, stay: 7, fire: fire(2.0, 2.3, 9, 'fan', 3, 74) }); }], [3560, function () { tw(-20.5, 8, 420, -1); onWay(S, 'heal', 330); }], [3860, function () { S.say('trench2'); S.wave('drone', 3, 0.16, [[0, 0, 40, 260], [1.4, 9, 6, 150], [2.8, -9, 2, 100], [4.2, 7, 5, 76], [5.6, 0, 36, 60]], {}); }], [4260, function () { tw(20.5, 0, 420, 1); }], [4500, function () { M.trooper(S, { x: 0, y: 4, dz: 200, stay: 7 }); }],
      [4880, function () { tw(-20.5, 6, 420, -1); S.say('fort'); }], [5160, function () { onWay(S, 'heal', 330); }], [5520, function () { S.emit('fort'); S.say('fort2'); }], [6060, function () { S.wave('drone', 3, 0.2, [[0, 0, 0, 260], [1.6, 8, 5, 140], [3.0, -8, -2, 96], [4.4, 6, 4, 60], [5.6, 14, 8, -10]], {}); }], [6420, function () { S.say('core0'); }], [6780, function () { S.clear(); }]
    ]);
  };

  // ================================================================ 炉（船は止まり、部屋が回る）
  SEC.core = function (S) {
    S.base = 0; S.v = 0; S.dark = 1; S.env = [{ k: 'core' }]; S.bx = 24; S.by0 = -15; S.by1 = 17; S.hold = true; S.quiet = true; var heal = 26; M.BOSS.furnace(S, function () { S.after(0.2, function () { S.clear(); }); });
    S.upd = function () { heal -= DT; if (heal <= 0 && S.boss && !S.boss.dead) { heal = 30; var it = S.item('heal', { x: S.rnd.r(-14, 14), y: 12, z: S.z + 60 }); it.vz0 = 1; it.upd = function (t) { t.z -= 11 * DT; t.y += (Math.sin(t.t * 1.4) * 3 - t.y) * DT * 0.8; if (t.z < S.z - 6) t.t = 99; }; } };
  };

  // ================================================================ 脱出: うしろから炎。いちばん速い道を、落ちてくるはりと閉まる扉をよけながら
  SEC.escape = function (S) {
    var OUT = 3560 * 146 / 104; S.base = 146; S.advK = 104 / 146; S.dark = 1; S.alt = 13; S.env = [{ k: 'tunnel', a: -400, b: OUT }, { k: 'ground', a: OUT, b: 22000 }]; S.fireD = 95; S.quiet = true; S.wing('saki', -10, 6, 30); S.wing('hina', 10, 5, 38);
    var RQ = { fn: function () { S.P.bst = Math.min(100, S.P.bst + 24); S.flow = Math.min(1, S.flow + 0.12); S.score += 300; } };
    S.course([{ a: 250, b: 1300, gap: 160, k: ['drop', 'doors', 'fall', 'plate'], th: 'fort', ring: 0.4, rq: RQ }, { a: 1300, b: 2400, gap: 146, k: ['doors', 'drop', 'press', 'fall', 'web'], th: 'fort', ring: 0.4, rq: RQ }, { a: 2400, b: 3340, gap: 132, k: ['drop', 'fall', 'cross', 'doors', 'plate', 'web', 'press'], th: 'fort', ring: 0.4, rq: RQ }]);
    // 炎: おそくなると近づく。のけぞっているあいだは、あまり近づかない（1 回ぶつかっただけで、追いつかれないように）
    S.upd = function () {
      if (S.adv < 3480) { var k = S.v / S.base; S.fireD = clamp(S.fireD + (S.P.reel || S.P.inv > 0.4 ? -8 : k < 0.9 ? -30 : k > 1.2 ? 26 : 3) * DT, 0, 130); if (S.fireD <= 6 && S.P.inv <= 0) { S.hitP(14, S.P.x, S.P.y, S.z - 6, 'fire'); S.fireD = 34; } if (S.fireD < 40 && !S.flags.hot) { S.flags.hot = 1; S.say('hurry'); } } else S.fireD = damp(S.fireD, 420, 1, DT); S.shakeE = S.adv < 3480 ? 0.5 : 0; S.lit = M.ss(3560, 4000, S.adv); };
    script(S, [[10, function () { S.say('esc1'); }], [700, function () { S.say('esc2'); }], [1500, function () { S.say('esc3'); onWay(S, 'heal', 480); }], [2300, function () { S.say('esc4'); }], [3480, function () { if (M.raid) M.raid.exit(S); }], [3520, function () { S.emit('out'); S.say('esc5'); S.lockCtl = 0.6; }], [4190, function () { if (M.raid) M.raid.escape(S); }], [4300, function () { S.clear(); }]]);
  };
})(typeof window !== 'undefined' ? window : globalThis);

// 第6章 第5話「桜島」：道の足場・敵・しかけの置き場。画面には触らない（Node でも動く）
//   足場の種類：iwa 溶岩の岩・saka 坂の岩・maru まるい広場・kuzu くずれる岩（ここまで、どちらの時にもある。tone を付けると片方だけ）
//     昼だけ：hashi 木の橋・dai 木の台・kago みかんの かご（動く）   夜だけ：hi 灯の石・michi 灯の石だたみ・nagare ながれ灯（動く）
//   tone = その足場がある時（0 夜・1 昼）。need = 昼に 火を入れると、夜に あらわれる（灯ろうの番号）
//   W.cps 区切り・W.foes 兵と見張りの灯・W.kabe 時のかべ・W.hidane 灯ろう・W.cards 絵はがきの半分・W.nami 止まった時の波・W.GUIDE 道しるべ
(function (G) {
  'use strict';
  var UP = G.UP, TS = UP.TS, cl = UP.cl, lerp = UP.lerp, PI = Math.PI;
  function slab(o) { return [{ t: 'box', hx: o.hx, hz: o.hz, y1: 0, y0: -(o.d || 0.5) }]; } function disk(o) { return [{ t: 'cyl', r: o.r, y1: 0, y0: -(o.d || 0.5) }]; }
  UP.KIND = { iwa: { col: slab }, saka: { col: function (o) { return [{ t: 'ramp', hx: o.hx, hz: o.hz, y1: -o.up / 2, ra: 0, rb: o.up, y0: -o.d }]; } }, maru: { col: disk }, kuzu: { col: disk }, hashi: { col: slab }, dai: { col: slab }, kago: { col: slab }, hi: { col: disk }, michi: { col: slab }, nagare: { col: disk } };
  UP.DAYK = { hashi: 1, dai: 1, kago: 1 }; UP.NIGHTK = { hi: 1, michi: 1, nagare: 1 };
  UP.buildCourse = function () {
    var W = UP.newWorld(), n = 0, main = [], ra = W.rideAt; W.R = 1e6; W.foes = []; W.kabe = []; W.hidane = []; W.cards = []; W.cps = []; W.props = [];
    W.rideAt = function (x, y, z, vy) { var q = ra(x, y, z, vy); return q && q.r.tone !== undefined && q.r.tone !== W.who ? null : q; };
    function put(k, s, d, y, o) { var p = TS.at(s, d), it; o.sd = ++n; if (UP.DAYK[k]) o.tone = 1; else if (UP.NIGHTK[k]) o.tone = 0; it = W.put(k, p[0], y, p[2], TS.yaw(s) + (o.yaw || 0), o); it.s = s; it.d = d; o.sec = TS.sec(s); it.L = o.r || o.hz; if (!o.side) main.push(it); if (o.need !== undefined) it.b.forEach(function (b) { b.off = true; }); return it; }
    function iwa(s, d, y, hx, hz, o) { return put('iwa', s, d, y, Object.assign({ hx: hx, hz: hz, d: 9 }, o)); } function saka(s, d, y, hx, hz, up, o) { return put('saka', s, d, y, Object.assign({ hx: hx, hz: hz, up: up, d: 9 }, o)); } function kuzu(s, d, y, r, o) { return put('kuzu', s, d, y, Object.assign({ r: r, d: 1.6, crumble: 0.85 }, o)); }
    function hashi(s, d, y, hz, o) { return put('hashi', s, d, y, Object.assign({ hx: 0.95, hz: hz, d: 0.3 }, o)); } function dai(s, d, y, h, o) { return put('dai', s, d, y, Object.assign({ hx: h || 1.35, hz: h || 1.35, d: 0.35 }, o)); } function kago(s, d, y, o) { return put('kago', s, d, y, Object.assign({ hx: 1.1, hz: 1.1, d: 0.5 }, o)); }
    function hi(s, d, y, r, o) { return put('hi', s, d, y, Object.assign({ r: r || 1.4, d: 0.5 }, o)); } function michi(s, d, y, hz, o) { return put('michi', s, d, y, Object.assign({ hx: 1.15, hz: hz, d: 0.5 }, o)); } function nagare(s, d, y, o) { return put('nagare', s, d, y, Object.assign({ r: 1.25, d: 0.6 }, o)); }
    function hei(s, d, y, tone, o) { var p = TS.at(s, d); W.foes.push(Object.assign({ k: 'hei', i: W.foes.length, s: s, x: p[0], y: y, z: p[2], yaw: TS.yaw(s) + PI, tone: tone }, o)); } function tobi(s, d, y, tone, o) { var p = TS.at(s, d); W.foes.push(Object.assign({ k: 'tobi', i: W.foes.length, s: s, x: p[0], y: y, z: p[2], yaw: TS.yaw(s) + PI, tone: tone }, o)); }
    function kabe(s, y, tone, o) { var p = TS.at(s, 0); W.kabe.push(Object.assign({ i: W.kabe.length, s: s, x: p[0], y: y, z: p[2], yaw: TS.yaw(s), tone: tone, hx: 2.9, h: 5.2 }, o)); } function card(i, tone, s, d, y) { var p = TS.at(s, d); W.cards.push({ i: i, tone: tone, x: p[0], y: y, z: p[2], s: s, n: W.cards.length }); }
    function cp(k, s, d, y) { var p = TS.at(s, d); W.cps.push({ k: k, s: s, x: p[0], y: y, z: p[2], yaw: TS.yaw(s) }); } function prop(k, s, d, y, yaw, o) { var p = TS.at(s, d); W.props.push(Object.assign({ k: k, x: p[0], y: y, z: p[2], yaw: TS.yaw(s) + (yaw || 0), s: s }, o)); }

    // ================= 一の道 海べの道 =================
    // 体験：夜に 無い橋が、昼には ある
    cp('a0', -12, 0, 1.6); iwa(-5, 0, 1.6, 5.4, 13); hashi(14, 0.3, 1.62, 6.6); iwa(26, 0.5, 1.8, 4.8, 6); card(1, 1, 14, 0.3, 2.5); card(1, 0, 27, 3.4, 2.7);
    // 体験：昼に 無い道を、夜は 灯の石が つないでいる
    hi(35.4, 0.2, 1.9); hi(40, -1.3, 2.3); hi(44.6, -0.4, 2.7); iwa(54, -1, 3.2, 5, 6); card(2, 0, 40, -1.3, 3.3); dai(44, -6.6, 3.0, 1.3, { side: 1 }); card(2, 1, 44, -6.6, 3.9);
    // 習得：登りながら 替える
    dai(61.4, 1.5, 4.7); hi(61.7, -1.8, 6.2); iwa(72, 0, 7.8, 5.2, 8); card(0, 1, 72, 4.0, 8.7); card(0, 0, 72, -4.0, 8.7);
    // 習得：とびながら 替える。昼・夜・昼・夜
    dai(84, 0.2, 7.9); hi(89.5, -0.5, 8.0); dai(95, 0.5, 8.1); hi(100.5, 0, 8.3); iwa(106.4, 0.6, 8.6, 1.7, 1.7); iwa(118, 1, 9.4, 5, 6.2);
    // 応用：蒼の すべりで 遠くへ、紅の かけ上がりで 高くへ
    dai(135.5, 0.8, 9.6, 1.6); iwa(151, 0, 13, 6, 10.5); cp('a1', 146, 0, 13);
    // 達成：走ったまま、昼の橋と 夜の石だたみを ぬりかえていく
    hashi(167, 0, 13.0, 5.2); michi(177.5, 0, 13.05, 5.0); hashi(187.5, 0, 13.1, 4.6);

    // ================= 二の道 松の林 =================
    iwa(201, 0, 13.4, 6, 9.2); cp('b0', 199, 0, 13.4); iwa(222, 0, 14.8, 6.4, 8.4); hei(224, 0, 14.8, 0); hei(238.5, 1.2, 15.6, 1, { far: 1 }); iwa(238, 0.5, 15.6, 5.2, 5.0);
    // みかんの かご（昼）と、ながれ灯（夜）。まん中で 乗りかえる
    function ring(a, b, d0, d1, y0, y1, T, ph) { return function (t, Q) { var u = ((t / T + ph) % 1 + 1) % 1, e, f, p; if (u < 0.46) { e = u / 0.46; f = 0; } else if (u < 0.5) { e = 1; f = (u - 0.46) / 0.04; } else if (u < 0.96) { e = 1 - (u - 0.5) / 0.46; f = 1; } else { e = 0; f = 1 - (u - 0.96) / 0.04; } p = TS.at(lerp(a, b, e), lerp(d0, d1, UP.ease(f)), 0); Q.ax = p[0]; Q.az = p[2]; Q.ay = lerp(y0, y1, e) + 0.12 * Math.sin(t * 1.7 + ph * 9); }; }
    function mover(f, s, d, y) { var b = TS.at(s, d); return function (t, Q) { f(t, Q); Q.x = Q.ax - b[0]; Q.y = Q.ay - y; Q.z = Q.az - b[2]; }; }
    var i, f, c; for (i = 0; i < 4; i++) { f = ring(247, 271, -0.6, 4.2, 16.4, 19.2, 15, i / 4); c = kago(247, 0, 16.4, { mv: mover(f, 247, 0, 16.4), side: i ? 1 : 0 }); } for (i = 0; i < 4; i++) { f = ring(268, 291, -2.9, -7.2, 19.0, 21.2, 15, i / 4 + 0.175); nagare(268, 0, 19, { mv: mover(f, 268, 0, 19), side: i ? 1 : 0 }); }
    W.ROPE = { a: 245, b: 273, d: [-0.6, 4.2], y: [16.4, 19.2] }; W.NAGA = { a: 268, b: 291, d: [-2.9, -7.2], y: [19.0, 21.2] }; card(3, 1, 259, -0.6, 20.0); card(3, 0, 281, -2.9, 22.4);
    iwa(300, -1, 21.8, 5.6, 6.6); card(4, 1, 302, 4.0, 22.7); iwa(318, 0, 22.6, 8.2, 9.2); cp('mid', 314, 0, 22.6); prop('chaya', 318, 5.3, 22.6, -PI / 2); card(4, 0, 318, -6.4, 23.5);
    // 大岩の まわりを、昼と夜の 段で のぼる
    iwa(337, 0, 23.6, 4.6, 6.6); cp('b1', 333, 0, 23.6); hei(339.5, -1.4, 23.6, 1); hi(346, -2.8, 26.2, 1.5); dai(350, 2.4, 28.2, 1.5); hi(355.2, -1.2, 30.6, 1.5); iwa(364, 0, 32.8, 4.6, 5.4); hei(366, 0.4, 32.8, 0);
    // 昼は 荷の綱で ひとすべり。夜は 灯の石を つたう
    var Z = []; for (i = 0; i <= 8; i++) { var u = i / 8, p = TS.at(lerp(369.8, 409, u), lerp(1.6, 0.4, u)); Z.push([p[0], lerp(34.2, 33.6, u) - 2.3 * 4 * u * (1 - u), p[2]]); } W.TSUNA = W.ride('zip', Z, { v: 12.5, v0: 5, ve: 6, a: 10, hop: 4.2, g: 1.5, tone: 1 });
    hi(375.5, -2.2, 32.4, 1.5, { side: 1 }); hi(382.5, -3.6, 31.8, 1.5, { side: 1 }); hi(389.5, -2.4, 31.6, 1.5, { side: 1 }); hi(396.5, -3.4, 32.2, 1.5, { side: 1 }); hi(403.5, -1.8, 32.8, 1.5, { side: 1 });

    // ================= 三の道 溶岩の谷 =================
    iwa(419, 0, 33.2, 5.6, 8.4); cp('c0', 415, 0, 33.2); kuzu(433.5, 0.4, 33.8, 1.6); kuzu(439.8, -1.0, 34.5, 1.6); kuzu(446.2, 0.6, 35.3, 1.6); kuzu(452.8, 1.2, 36.0, 1.5, { tone: 0 }); kuzu(459.2, -0.4, 36.7, 1.5, { tone: 1 }); kuzu(465.6, 0.2, 37.4, 1.5, { tone: 0 }); card(5, 1, 459.2, -0.4, 38.4); card(5, 0, 465.6, 0.2, 39.2);
    // 昼に 火を入れた灯ろうは、夜も ともっている
    iwa(476, 0, 38.2, 5.4, 7.0); (function () { var q = TS.at(478.6, 2.9); W.hidane.push({ i: 0, x: q[0], y: 38.2, z: q[2], s: 478.6 }); })(); hi(487.6, 0.8, 38.8, 1.4, { need: 0 }); hi(493.2, -0.9, 39.5, 1.4, { need: 0 }); hi(498.8, 0.5, 40.2, 1.4, { need: 0 }); card(6, 1, 476, -4.0, 39.1); card(6, 0, 493.2, -0.9, 40.7);
    iwa(511, 0, 41.2, 5.0, 8.0); cp('c1', 507, 0, 41.2);
    // 時の かべ：走りながら 替えて ぬける
    iwa(537, 0, 41.8, 2.7, 17.2, { d: 5 }); kabe(527, 41.8, 0); kabe(534, 41.8, 1); kabe(541, 41.8, 0, { go: 5.0, back: 8 }); kabe(549, 41.8, 1, { go: 5.0, back: 8 });
    // 見張りの灯を ふんで、いちばん広い谷を こえる
    iwa(562, 0, 43.2, 5.2, 6.6); cp('c2', 559, 0, 43.2); tobi(575.5, 0, 45.4, 0); tobi(583, -1.0, 46.4, 0); iwa(593, 0, 46.6, 3.4, 3.4, { d: 14 }); tobi(603.5, 0.6, 48.6, 0); tobi(611, -0.6, 49.4, 1); tobi(618.5, 0.8, 50.2, 0); tobi(626, -0.4, 50.8, 1); card(7, 0, 603.5, 0.6, 51.0); card(7, 1, 611, -0.6, 51.8);
    iwa(638, 0, 51.4, 5.0, 6.8); hei(640, -1.6, 51.4, 0); hei(641, 1.8, 51.4, 1);
    // 紅で 高くへ、蒼で 遠くへ
    iwa(652.5, 0.4, 55.0, 3.6, 3.8, { d: 12 }); kuzu(668.5, 0, 55.4, 1.9, { crumble: 1.1 });

    // ================= 四の道 色のない坂 =================
    iwa(684, 0, 56.0, 5.4, 8.2); cp('d0', 681, 0, 56); W.nami = { s0: 692, s1: 866, go: 690 }; saka(701.5, 0, 57.2, 3.4, 9.0, 2.4); hashi(716.5, 0.2, 58.5, 5.6); michi(728, 0, 59.0, 5.4); iwa(739, 0, 60.4, 3.6, 4.4);
    dai(748.2, 1.0, 61.6, 1.5); hi(753.8, -1.0, 62.8, 1.5); saka(765, 0, 65.0, 3.2, 7.4, 3.2); hei(769, 0.4, 66.0, 1); michi(780.4, 0, 67.0, 6.4); hashi(793, 0, 68.2, 5.6, {}); saka(806.5, 0, 70.6, 3.2, 7.4, 3.0); tobi(820, 0.5, 74.2, 0); tobi(827.5, -0.5, 75.6, 1); iwa(836, 0, 76.2, 3.4, 3.6); card(8, 0, 820, 0.5, 76.8); card(8, 1, 827.5, -0.5, 78.2);
    hi(843.6, -0.8, 77.8, 1.5); dai(849.4, 0.8, 79.4, 1.5); hi(855, -0.6, 81.2, 1.5); saka(867, 0, 84.6, 4.6, 8.6, 4.6);

    // ================= 時守の広場 → 展望所 =================
    W.ARENA = (function () { var p = TS.at(897, 0); return { x: p[0], z: p[2], y: 88.0, r: 16.2, s: 897 }; })(); put('maru', 897, 0, 88.0, { r: 16.2, d: 10 }); cp('toki', 884, 0, 88.0);
    iwa(916.8, 0, 89.3, 3.4, 2.7); iwa(921.5, 0, 90.8, 3.0, 1.9); iwa(925.5, 0, 92.2, 3.0, 1.9); iwa(929.5, 0, 93.6, 3.0, 1.9); iwa(946, 0, 95.0, 11, 14.2, { d: 8, deck: 1 }); cp('e0', 936, 0, 95.0); card(9, 1, 940, -7.5, 95.9); card(9, 0, 940, 7.5, 95.9);
    W.LOOK = { s: 946, y: 95, rail: TS.at(957.2, 0, 95), yaw: TS.yaw(946), isu: TS.at(936.6, 5.2, 95.045).concat([TS.yaw(936) + PI]), scope: TS.at(933.4, -5.4, 95.045).concat([TS.yaw(933) + PI]) }; W.BENCH = (function () { var p = TS.at(311.0, 3.5); return { s: 311, x: p[0], y: 22.6, z: p[2], yaw: TS.yaw(311) + PI }; })();

    // 道しるべ：足場の まん中を つなぐ（カメラと 顔の向き・自動の遊び手）
    W.main = main; W.GUIDE = []; main.forEach(function (it) { var h = Math.min(it.L || 1, 30), e; (h > 4 ? [-0.7, 0, 0.7] : [0]).forEach(function (q) { e = TS.at(it.s + q * h, it.d); W.GUIDE.push([it.s + q * h, e[0], it.y + (it.k === 'saka' ? it.o.up * 0.35 * q / 0.7 : 0), e[2]]); }); }); W.GUIDE.sort(function (a, b) { return a[0] - b[0]; }); c = W.GUIDE[W.GUIDE.length - 1]; W.GUIDE.push([1000, TS.px(1000), 100, TS.pz(1000)]);
    W.fire = function (i, on) { W.items.forEach(function (it) { if (it.o.need === i) it.b.forEach(function (b) { b.off = !on; }); }); W.hidane[i].on = on ? 1 : 0; };
    W.reset(0); W.hidane.forEach(function (h) { W.fire(h.i, 0); }); return W;
  };
  // 道の上の、道のり s より先 d メートルの点
  UP.ahead = function (W, s, d) { var L = W.GUIDE, i, q = s + d; for (i = 1; i < L.length - 1 && L[i][0] < q; i++); var a = L[i - 1], b = L[i], t = cl((q - a[0]) / Math.max(0.01, b[0] - a[0]), 0, 1); return { x: lerp(a[1], b[1], t), y: lerp(a[2], b[2], t), z: lerp(a[3], b[3], t) }; };
})(typeof window !== 'undefined' ? window : globalThis);

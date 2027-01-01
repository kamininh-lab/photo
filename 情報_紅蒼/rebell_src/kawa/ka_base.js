// 第6章 第4話「甲突川」：川の決まり。画面には触らない（Node でも動く）
//   川の目もり：s = 川にそった道のり（進むほど +）、d = 川のまん中からのよこ（+ が 左岸＝こちら岸、− が 右岸）、y = 水面からの高さ。長さ m
//   川は ゆるく曲がる。遊びの計算は (s, d, y) だけで行い、描くときに KW.pos で世界の場所へ直す。+z が はじめの向き。世界では +x が 画面の左
//   この川と橋は「時が ずれた川」の、この話のための形（本物の川の幅・曲がり方・橋の場所とはちがう。実在の橋の名は出さない）
(function (G) {
  'use strict';
  var UP = G.UP, PI = Math.PI, cl = UP.cl, sm = UP.sm, lerp = UP.lerp;
  UP.NEAR = 0.3; UP.FARZ = 14000; UP.squeeze = function (P) { for (var i = 0; i < 4; i++) P[i * 4 + 2] = 0.998 * P[i * 4 + 2] - 0.002 * P[i * 4 + 3]; return P; };
  UP.ease = function (t) { return t * t * (3 - 2 * t); };
  UP.rel = function (yaw, f, l, u) { return [Math.sin(yaw) * f + Math.cos(yaw) * l, u || 0, Math.cos(yaw) * f - Math.sin(yaw) * l]; };      // 前 f・左 l・上 u → 世界のずれ
  UP.vadd = function (a, b, k) { k = k === undefined ? 1 : k; return [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k]; }; UP.vmix = function (a, b, k) { return [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)]; };
  UP.hs = function (i, j) { var x = Math.sin(i * 127.1 + (j || 0) * 311.7) * 43758.5453; return x - Math.floor(x); };

  var KW = UP.KW = { HW: 22, BANK: 3.1, S0: -160, S1: 2620, GOAL: 2300 }, ST = 2, N = (KW.S1 - KW.S0) / ST + 1, TX = new Float64Array(N), TZ = new Float64Array(N);
  KW.yaw = function (s) { s = cl(s, KW.S0, KW.S1); var k = sm(-20, 160, s) * (1 - 0.0 * s); return (0.40 * Math.sin(s / 236) + 0.16 * Math.sin(s / 101 + 0.9) - 0.16 * Math.sin(0.9)) * k; };
  (function () { var i, a, o = Math.round(-KW.S0 / ST), x = 0, z = 0; for (i = o; i < N; i++) { TX[i] = x; TZ[i] = z; a = KW.yaw(KW.S0 + (i + 0.5) * ST); x += Math.sin(a) * ST; z += Math.cos(a) * ST; } x = z = 0; for (i = o; i >= 0; i--) { TX[i] = x; TZ[i] = z; a = KW.yaw(KW.S0 + (i - 0.5) * ST); x -= Math.sin(a) * ST; z -= Math.cos(a) * ST; } })();
  KW.pos = function (s, d, y) { var q = (s - KW.S0) / ST, i = cl(Math.floor(q), 0, N - 2), f = q - i, a = KW.yaw(s), x = TX[i] + (TX[i + 1] - TX[i]) * f, z = TZ[i] + (TZ[i + 1] - TZ[i]) * f; return [x + Math.cos(a) * (d || 0), y || 0, z - Math.sin(a) * (d || 0)]; };
  // 川の上の向き（前 f・左 l）→ 世界
  KW.dir = function (s, f, l, u) { return UP.rel(KW.yaw(s), f, l, u); };
  // 世界 → (s, d)。near = だいたいの s（無ければ、ぜんぶ さがす）
  KW.inv = function (x, z, near) { var i, b = 0, m = 1e9, d, a = near === undefined ? 0 : cl(Math.floor((near - KW.S0) / ST) - 60, 0, N - 1), e = near === undefined ? N : Math.min(N, a + 121); for (i = a; i < e; i++) { d = (TX[i] - x) * (TX[i] - x) + (TZ[i] - z) * (TZ[i] - z); if (d < m) { m = d; b = i; } } var s = KW.S0 + b * ST, y = KW.yaw(s), dx = x - TX[b], dz = z - TZ[b]; return [s + dx * Math.sin(y) + dz * Math.cos(y), dx * Math.cos(y) - dz * Math.sin(y)]; };

  // ================= 川に ある物 =================
  // 橋：s。四つのアーチ（まん中の d = ±5.5, ±16.5、半径 4.2）。shut = ふさがっているアーチ（0 左はし〜3 右はし。+d が左）
  KW.ARCH = [16.5, 5.5, -5.5, -16.5]; KW.AR = 4.2;
  KW.BR = [{ s: -46 }, { s: 318, shut: [1] }, { s: 436, shut: [0, 2] }, { s: 592, shut: [1, 3] }, { s: 1010, shut: [] }, { s: 1842, shut: [0, 3] }, { s: 2020, shut: [1, 2] }, { s: 2436 }];
  // 障害：k = 0 舟（よけるか、紅で こえる）・1 わたし板（蒼で くぐるか、よける）・2 さか波（むかってくる。紅で こえる）・3 岩（よける）。w = よこの半分
  KW.OB = [
    { k: 0, s: 128, d: 6, w: 4 }, { k: 0, s: 172, d: -8, w: 4 },
    { k: 0, s: 276, d: -3, w: 8 }, { k: 1, s: 372, d: -4, w: 12 }, { k: 0, s: 404, d: 11, w: 8 }, { k: 1, s: 486, d: 4, w: 15 }, { k: 0, s: 540, d: 0, w: 9 }, { k: 1, s: 648, d: -3, w: 17 }, { k: 0, s: 690, d: 5, w: 8 },
    { k: 2, s: 836, d: 0, w: 22 }, { k: 3, s: 872, d: -7, w: 2.6 }, { k: 2, s: 932, d: 0, w: 22 }, { k: 3, s: 968, d: 8, w: 2.6 }, { k: 2, s: 1076, d: 0, w: 22 }, { k: 3, s: 1120, d: 0, w: 3 }, { k: 2, s: 1160, d: 0, w: 22 }, { k: 0, s: 1204, d: -8, w: 8 },
    { k: 0, s: 1330, d: 5, w: 7 }, { k: 1, s: 1408, d: 0, w: 15 }, { k: 2, s: 1500, d: 0, w: 22 }, { k: 0, s: 1536, d: -7, w: 8 },
    { k: 0, s: 1778, d: 0, w: 14 }, { k: 1, s: 1900, d: 3, w: 17 }, { k: 2, s: 1960, d: 0, w: 22 }, { k: 3, s: 2068, d: 9, w: 2.8 }, { k: 0, s: 2112, d: 0, w: 16 }, { k: 1, s: 2170, d: 0, w: 22 }, { k: 2, s: 2240, d: 0, w: 22 }];
  // 横の流れ：s0〜s1 の間、石を よこへ おす（a = 左へ +、m/s²）
  KW.FLOW = [{ s0: 790, s1: 900, a: -8 }, { s0: 940, s1: 1050, a: 8 }, { s0: 1092, s1: 1210, a: -9 }, { s0: 1880, s1: 1990, a: 8 }, { s0: 2050, s1: 2140, a: -8 }];
  // 水門：三つの口（d）。とびらが 順番に 上がる。T = ひと回りの秒・on = 開いている割合
  KW.GATE = [{ s: 1450, T: 3.6, on: 0.55, p: 0 }, { s: 1600, T: 3.0, on: 0.52, p: 0.4 }]; KW.GD = [13.5, 0, -13.5]; KW.GW = 5.6;
  // 杭：時を とめている くい。石を 当てると こわれる
  KW.KUI = [{ s: 1372, d: -9 }, { s: 1556, d: 8 }, { s: 1690, d: -2 }];
  // 投げる場所（石だんの船着き場。こちら岸）。区間の入口と、とちゅうの控え
  KW.SEC = [
    { id: 'asase', s: 0, end: 220, name: '浅瀬' }, { id: 'hashi', s: 236, end: 712, name: '石の橋', mid: [456] },
    { id: 'saka', s: 744, end: 1232, name: 'さかさまの流れ', mid: [988] }, { id: 'mon', s: 1264, end: 1704, name: '帝国の水門' }, { id: 'kishi', s: 1726, end: 2300, name: 'むこう岸' }];
  KW.PIER = [0, 236, 456, 744, 988, 1264, 1476, 1726]; KW.PD = 13;      // 船着き場の さき（d）。石は ここから とぶ
  // 灯：[s, d, 高さ]。紅（高い）か 蒼（低い）の道の上に
  KW.LA = [[62, 6, 1.3], [100, -2, 1.2], [150, 0, 1.3], [200, 3, 1.1], [290, 9, 1.4], [318, 5.5, 1.1], [356, -12, 1.2], [420, -2, 0.7], [436, 5.5, 1.1], [512, -10, 1.3], [560, -10, 1.3], [592, 16.5, 1.1], [668, 6, 0.8], [700, -8, 1.3], [800, 8, 1.2], [856, 6, 1.5], [905, -6, 1.2], [950, 0, 1.3], [1010, -16.5, 1.1], [1060, -4, 1.3], [1098, 10, 1.5], [1180, -12, 1.4], [1222, 8, 1.1], [1300, 8, 1.3], [1350, -10, 1.2], [1420, 2, 0.7], [1516, 6, 1.5], [1580, 0, 1.2], [1640, -13, 1.2], [1665, 4, 1.1], [1790, 15, 1.3], [1842, 5.5, 1.1], [1872, -6, 1.3], [1938, 10, 1.3], [2000, 16, 1.2], [2020, 16.5, 1.1], [2092, -14, 1.3], [2140, 4, 1.4], [2200, -6, 1.3], [2262, 0, 1.3]];
  KW.shoreAt = function (s, d) { var x = (s - 2312) / 46, a = Math.max(0, 1 - x * x), e = -KW.HW + 15 * Math.sqrt(a) * (s < 2312 ? 0.9 : 1); return d < e ? Math.min(0.9, (e - d) * 0.11) : -1; };      // 川原の高さ。水なら −1
  KW.sec = function (s) { var i, k = 0; for (i = 0; i < KW.SEC.length; i++) if (s >= KW.SEC[i].s - 8) k = i; return k; };
  // さか波の、いまの場所：決まった所を、行ったり来たりせず、手前へ 進んでは もどる（T = 4 秒）。t = 川の時計
  KW.wave = function (o, t) { var u = (t / 4 + UP.hs(o.s, 3)) % 1; return { s: o.s + 9 - 18 * u, h: 0.92 * sm(0, 0.18, u) * (1 - sm(0.82, 1, u)) }; };
  KW.open = function (g, i, t) { var u = (t / g.T + g.p + i / 3) % 1, r = 0.10; return u < g.on ? sm(0, r, u) : 1 - sm(g.on, g.on + r, u); };      // とびらの上がりぐあい 0〜1
})(typeof window !== 'undefined' ? window : globalThis);

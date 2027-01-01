// 第6章 第5話「桜島」：数の決まりと、道の形。画面には触らない（Node でも動く）
//   道は 1 本の曲がった線。s = はじめからの道のり（m）、d = 道からの ずれ（世界の +x がわが ＋。うしろから見ると、画面の左）、y = 海からの高さ
//   +z = 島のおくへ進む向き。うしろ（−z）が 海と、むこう岸の町
//   時は 2 つ：0 = 紅の夜（月の出を待つ夜）・1 = 蒼の昼。UP.IDS の順と同じなので、「いまの人」＝「いまの時」
(function (G) {
  'use strict';
  var UP = G.UP, K = UP.K, cl = UP.cl, sm = UP.sm, lerp = UP.lerp, PI = Math.PI;
  // この話の走りは、谷山の空（climb）より速い
  Object.assign(K, { G: 22, RUN: 6.8, WALK: 1.5, J1: 8.2, J2: 7.4, ACC: 46, DEC: 46, AIR: 26, AIRD: 7, RISE: 7.6, RISEH: 3.0, RISEC: 4.2, SLIDE: 14, SLIDET: 0.40, GD: 11.5, GDT: 0.26, GDC: 0.30, LONG: 60, BIG: 7, CHI: 1.05, VMAX: 17 });
  UP.ease = function (t) { return t * t * (3 - 2 * t); };
  UP.hs = function (i, j) { var x = Math.sin(i * 127.1 + (j || 0) * 311.7) * 43758.5453; return x - Math.floor(x); };
  var TS = UP.TS = { NIGHT: 0, DAY: 1, END: 960 };
  function n2(x, z) { var i = Math.floor(x), j = Math.floor(z), u = x - i, v = z - j; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); return lerp(lerp(UP.hs(i, j), UP.hs(i + 1, j), u), lerp(UP.hs(i, j + 1), UP.hs(i + 1, j + 1), u), v); } TS.n2 = n2;
  function table(T, x) { var i; if (x <= T[0][0]) return T[0][1]; for (i = 1; i < T.length; i++) if (x < T[i][0]) return lerp(T[i - 1][1], T[i][1], (x - T[i - 1][0]) / (T[i][0] - T[i - 1][0])); return T[T.length - 1][1]; } TS.table = table;
  function soft(T, x) { var i; if (x <= T[0][0]) return T[0][1]; for (i = 1; i < T.length; i++) if (x < T[i][0]) return lerp(T[i - 1][1], T[i][1], sm(T[i - 1][0], T[i][0], x)); return T[T.length - 1][1]; }

  // ---------- 道の線：向き（度）を決めて、つないでいく ----------
  var HD = [[30, 0], [90, 9], [150, -6], [200, -16], [262, 20], [330, 26], [392, -18], [440, -10], [520, 10], [600, -6], [690, 4], [740, 30], [800, -24], [850, -6], [880, 0]], S0 = -80, N = 1180, TX = [], TZ = [], TH = [], i, x = 0, z = S0;
  for (i = 0; i <= N; i++) { var h = soft(HD, S0 + i + 0.5) * PI / 180; TX.push(x); TZ.push(z); TH.push(soft(HD, S0 + i) * PI / 180); x += Math.sin(h); z += Math.cos(h); }
  function tab(T, s) { var u = s - S0, k = cl(Math.floor(u), 0, N - 1); return T[k] + (T[k + 1] - T[k]) * (u - k); }
  TS.px = function (s) { return tab(TX, s); }; TS.pz = function (s) { return tab(TZ, s); }; TS.yaw = function (s) { return tab(TH, s); };
  TS.at = function (s, d, y) { var h = tab(TH, s); return [tab(TX, s) + Math.cos(h) * (d || 0), y || 0, tab(TZ, s) - Math.sin(h) * (d || 0)]; };
  // 世界の場所 → [道のり, ずれ]
  TS.sd = function (x, z) { var a = 0, b = N, m, s, k; while (b - a > 1) { m = (a + b) >> 1; if (TZ[m] <= z) a = m; else b = m; } s = S0 + a + cl((z - TZ[a]) / (TZ[a + 1] - TZ[a]), -60, 60); for (k = 0; k < 9; k++) { var h = tab(TH, s), e = (x - tab(TX, s)) * Math.sin(h) + (z - tab(TZ, s)) * Math.cos(h); s += cl(e, -40, 40) * 0.8; if (Math.abs(e) < 0.02) break; } h = tab(TH, s); return [s, (x - tab(TX, s)) * Math.cos(h) - (z - tab(TZ, s)) * Math.sin(h)]; };

  // ---------- 高さ：道の目安・道の下の くぼみの深さ・両がわの土手 ----------
  var PH = [[-30, 1.6], [20, 1.7], [54, 3.2], [72, 7.8], [118, 9.4], [150, 12.6], [190, 13], [230, 15], [247, 16.4], [291, 21], [320, 22.6], [338, 23.6], [364, 32.6], [420, 33.2], [476, 38.2], [511, 41.2], [550, 42], [593, 46.6], [638, 51.4], [653, 54.6], [690, 56], [716, 58.5], [740, 60.4], [766, 65], [793, 68.2], [808, 71], [836, 76.2], [856, 81.2], [872, 86.6], [882, 88], [914, 88], [931, 94], [938, 95], [960, 95]],
    DEP = [[0, 7.4], [150, 7.0], [200, 5.6], [400, 5.6], [428, 11], [480, 17], [640, 17], [690, 9], [740, 7], [860, 7], [884, 6], [920, 6], [960, 7]],
    SIDE = [[0, 4.4], [150, 4.6], [200, 6.2], [400, 6.0], [440, 8], [500, 9], [640, 9], [700, 5.0], [860, 3.0], [880, 1.0], [960, 0]];      // くぼみの底から、土手がどれだけ上がるか
  TS.ph = function (s) { return table(PH, s); }; TS.dep = function (s) { return table(DEP, s); }; TS.KILL = function (s) { return Math.min(TS.dep(s) - 1.2, 8.5); };
  // 道のまわりの地面（見た目だけ。足場は ts_course.js）
  TS.near = function (s, d, x, z) {
    var r = n2(x * 0.085, z * 0.085) * 0.6 + n2(x * 0.21, z * 0.21) * 0.3 + n2(x * 0.5, z * 0.5) * 0.12, e = Math.abs(d + 1.8 * Math.sin(s * 0.07)), b = TS.ph(s), D = TS.dep(s), w = sm(440, 480, s) * (1 - sm(640, 690, s)), h;
    h = b - D + sm(6.0 + 5 * w, 21 + 11 * w, e) * table(SIDE, s) * (0.72 + 0.62 * r) + 2.0 * r; h += sm(46, 150, e) * (6 + 12 * n2(x * 0.021, z * 0.021)) * sm(150, 260, s) * (1 - 0.8 * sm(760, 880, s)); return h; };
  // 島の地面の高さ。遠くは、三つの峰のある山
  var MX = 360, MZ = 2260, MR = 1420;
  TS.land = function (x, z) {
    var q = TS.sd(x, z), s = q[0], sh = sm(4, 74, z + 7 * n2(x * 0.03, 3.3) - 0.00022 * x * x), h = TS.near(Math.min(s, 1040), q[1], x, z); if (s > 940) h = lerp(h, 88 + (z - TS.pz(960)) * 0.12 + 7 * n2(x * 0.05, z * 0.05), sm(966, 1040, s));
    h += sm(60, 320, Math.abs(q[1])) * 10 * n2(x * 0.02, z * 0.02);
    var cx = x - MX, cz = z - MZ, d = Math.hypot(cx, cz * 1.06), a = Math.atan2(cx, cz), m = Math.pow(cl(1 - d / MR, 0, 1), 1.55) * 900, g = Math.abs(Math.sin(a * 9 + 1.7 * n2(a * 5, d * 0.004))) * 0.6 + Math.abs(Math.sin(a * 23 + 2 * n2(a * 9, 7))) * 0.4;
    m -= g * 70 * sm(0, 180, m) * (1 - sm(470, 640, m)); m = Math.min(m, 560 + 36 * Math.sin(cx * 0.015) + 24 * Math.sin(cx * 0.034 + 1)); m += 52 * Math.exp(-((cx + 215) * (cx + 215)) / 18000 - cz * cz / 80000) + 30 * Math.exp(-((cx - 190) * (cx - 190)) / 12000 - cz * cz / 80000);
    h = Math.max(h, 0) + Math.max(0, m - 8) * sm(1000, 1420, z); return lerp(-2.6, h, sh) - (sh < 0.02 ? 1 : 0);
  };
  // 区間：k 名・n 題・s0〜s1
  TS.SEC = [{ k: 'a', n: '海べの道', s0: -30, s1: 190 }, { k: 'b', n: '松の林', s0: 190, s1: 418 }, { k: 'c', n: '溶岩の谷', s0: 418, s1: 690 }, { k: 'd', n: '色のない坂', s0: 690, s1: 872 }, { k: 't', n: '時守', s0: 872, s1: 930 }, { k: 'e', n: '展望所', s0: 930, s1: 970 }];
  TS.sec = function (s) { for (var i = 0; i < TS.SEC.length - 1; i++) if (s < TS.SEC[i].s1) return i; return TS.SEC.length - 1; };
})(typeof window !== 'undefined' ? window : globalThis);

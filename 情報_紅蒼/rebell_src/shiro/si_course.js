// 第6章 第3話「城山」：道の上にある物の表と、その高さ。画面には触らない（Node でも動く。物理は si_race.js、絵は si_slope.js・si_life.js）
//   同じ夕方をくり返しすぎて、道に「しわ」ができている。しわは、回るたびに ふえる
//     kami めくれた道（跳び台）・oka まるい しわ・nami こまかい しわ・dai 高い所がつづく しわ（はしは、がけ）
//     hai 桜島の灰（すべる、熱がたまる）・mizu わき水と、止まった打ち水（冷える）・kuruma 止まった車・kitte 切手
//   [種類, s0, 長さ m, d0, d1, 高さ m, もっと]。d は、まん中から右へ。d0・d1 をはぶくと道いっぱい
(function (G) {
  'use strict';
  var UP = G.UP, C = UP.CO, cl = UP.cl, sm = UP.sm, lerp = UP.lerp, PI = Math.PI;
  // ---------- 表：1 周め・2 周め（はじめの区切りから橋まで）。守る場面は、2 周めの つづき ----------
  var T1 = [
    // はじまり：まるい しわで、はねる
    ['oka', 92, 15, null, null, 0.85], ['kami', 146, 8, null, null, 1.05],
    // 上の曲がり角：わき水と灰
    ['mizu', 214, 7, 0.6, 4.4], ['hai', 252, 16, -4.5, -0.4], ['nami', 306, 20, -4.7, 0.2, 0.34, 5], ['mizu', 396, 7, -4.4, -0.8], ['oka', 448, 11, null, null, 0.8],
    // 九十九折：急な下りの、大きなジャンプ
    ['kami', 545, 9, null, null, 1.55], ['kami', 592, 9, -4.7, 1.0, 1.35], ['hai', 590, 15, 1.4, 4.6], ['oka', 690, 12, null, null, 1.0], ['mizu', 752, 6, 0.4, 4.4], ['nami', 806, 20, null, null, 0.36, 5], ['kami', 842, 9, null, null, 1.6],
    // 谷の道
    ['kami', 946, 9, -4.7, -0.1, 1.5], ['mizu', 948, 8, 0.8, 4.5], ['kami', 986, 9, null, null, 1.45], ['oka', 1030, 13, null, null, 1.15], ['hai', 1062, 18, -4.6, 0.0], ['kami', 1112, 9, 0.0, 4.7, 1.4], ['hai', 1180, 14, -4.6, -0.6], ['hai', 1198, 12, 0.6, 4.6], ['kami', 1222, 12, null, null, 2.45], ['nami', 1284, 20, null, null, 0.36, 5], ['kami', 1322, 10, null, null, 1.6], ['mizu', 1446, 9, -5.8, 5.8, 0, { sui: 1 }],
    // 国道：止まった車の間
    ['kami', 1496, 11, null, null, 1.45], ['kami', 1592, 13, -2.4, 6.7, 2.35], ['nami', 1676, 25, -6.7, 1.0, 0.36, 5], ['oka', 1742, 17, null, null, 1.5], ['mizu', 1806, 10, -1.6, 5.8, 0, { sui: 1 }], ['kami', 1846, 12, null, null, 1.9], ['oka', 1900, 17, null, null, 1.6], ['kami', 1946, 12, -6.7, 1.6, 1.8], ['hai', 1950, 22, 2.2, 6.4], ['nami', 2008, 25, null, null, 0.38, 5], ['kami', 2052, 12, null, null, 1.9],
    ['oka', 2170, 17, null, null, 1.5], ['kami', 2212, 12, -6.7, 0.6, 1.9], ['mizu', 2214, 10, 1.4, 5.8, 0, { sui: 1 }], ['kami', 2318, 13, null, null, 2.3], ['kami', 2392, 11, null, null, 1.5], ['kami', 2430, 11, null, null, 1.7], ['kami', 2470, 12, null, null, 2.0], ['hai', 2560, 24, -6.4, -0.6], ['kami', 2622, 13, null, null, 2.4]];
  var T2 = [
    ['nami', 80, 20, null, null, 0.34, 5], ['kami', 114, 9, null, null, 1.3], ['kami', 147, 8, -4.7, 0.6, 1.1], ['mizu', 150, 8, 1.2, 4.5], ['hai', 206, 16, 0.4, 4.6], ['mizu', 268, 7, -4.4, 0.2], ['kami', 306, 9, null, null, 1.35], ['hai', 356, 20, -4.6, -0.2], ['oka', 446, 12, null, null, 0.9],
    ['kami', 546, 9, null, null, 1.6], ['kami', 580, 9, null, null, 1.7], ['mizu', 612, 7, 0.4, 4.5], ['kami', 688, 10, null, null, 1.6], ['hai', 742, 14, -4.6, 0.2], ['kami', 800, 10, null, null, 1.8], ['kami', 838, 11, null, null, 2.0],
    ['nami', 892, 25, -4.7, 0.8, 0.38, 5], ['kami', 940, 10, null, null, 1.8], ['dai', 976, 34, -4.7, 0.6, 1.9], ['mizu', 984, 9, 1.4, 4.5], ['kami', 1030, 10, null, null, 1.7], ['hai', 1070, 20, null, null], ['kami', 1112, 10, null, null, 1.7], ['kami', 1184, 11, null, null, 2.0], ['kami', 1226, 13, null, null, 2.7], ['kami', 1290, 11, -4.7, 1.2, 1.9], ['mizu', 1292, 8, 1.6, 4.5], ['kami', 1330, 11, null, null, 1.9], ['mizu', 1446, 9, -5.8, 5.8, 0, { sui: 1 }],
    ['kami', 1490, 12, null, null, 1.9], ['nami', 1536, 25, 0.0, 6.7, 0.40, 5], ['kami', 1588, 13, -6.7, 2.2, 2.4], ['kami', 1664, 12, null, null, 2.0], ['kami', 1704, 12, null, null, 2.1], ['mizu', 1752, 10, -5.8, 1.6, 0, { sui: 1 }], ['dai', 1790, 40, -1.2, 6.7, 2.2], ['kami', 1862, 13, null, null, 2.5], ['oka', 1930, 17, null, null, 1.5],
    // 守りながら走る所：となりどうしで こえられる、まるい しわ
    ['oka', 2186, 17, null, null, 1.1], ['mizu', 2262, 10, -5.8, 5.8, 0, { sui: 1 }], ['oka', 2330, 18, null, null, 1.3], ['nami', 2410, 20, null, null, 0.30, 5], ['oka', 2492, 18, null, null, 1.4], ['mizu', 2566, 10, -5.8, 5.8, 0, { sui: 1 }], ['oka', 2642, 20, null, null, 1.6]];
  // 止まった車：[種類, s, d, 向き（1 = 同じ向き・−1 = 向かってくる）]。バスとトラックの屋根は、上を走れる
  var K1 = [['kei', 1538, -4.6, 1], ['hat', 1546, 1.5, 1], ['taxi', 1562, 4.6, 1], ['bus', 1620, 1.6, 1], ['bus', 1634, 1.6, 1], ['sed', 1628, -4.6, 1], ['van', 1656, 4.6, 1], ['ktr', 1712, 4.6, 1], ['hat', 1722, -1.5, 1], ['kei', 1786, -4.6, 1], ['taxi', 1826, 4.6, 1], ['sed', 1876, -1.5, 1], ['van', 1930, 4.6, 1], ['trk', 1974, -1.6, 1], ['kei', 1990, 4.6, 1], ['hat', 2086, 1.5, 1], ['taxi', 2098, -4.6, 1],
    ['bus', 2240, -1.6, 1], ['kei', 2256, 4.4, 1], ['sed', 2276, 1.5, 1], ['hat', 2290, -4.6, 1], ['trk', 2350, 1.6, 1], ['van', 2364, -4.6, 1], ['kei', 2504, -1.5, 1], ['taxi', 2516, 4.6, 1], ['hat', 2534, 1.5, 1], ['bus', 2654, 1.6, 1], ['sed', 2660, -4.6, 1], ['kei', 2688, 4.6, 1]];
  var K2 = [['taxi', 1530, -4.6, 1], ['hat', 1520, 1.5, 1], ['bus', 1616, -1.6, 1], ['bus', 1630, -1.6, 1], ['kei', 1622, 4.6, 1], ['van', 1646, 4.6, 1], ['hat', 1690, 1.5, 1], ['sed', 1730, -4.6, 1], ['ktr', 1738, 4.6, 1], ['trk', 1772, 4.6, 1], ['kei', 1812, -4.6, 1], ['taxi', 1836, -4.6, 1], ['hat', 1900, 1.5, 1], ['van', 1910, -4.6, 1], ['kei', 1966, 4.6, 1], ['sed', 1980, -1.5, 1],
    ['hat', 2226, 4.6, 1], ['taxi', 2240, -4.6, 1], ['kei', 2300, 4.6, 1], ['van', 2376, -4.6, 1], ['sed', 2452, 4.6, 1], ['hat', 2460, -4.6, 1], ['kei', 2540, 4.6, 1], ['taxi', 2610, -4.6, 1], ['hat', 2700, 4.6, 1]];
  C.SZ = { kei: [0.74, 1.70, 1.62], ktr: [0.74, 1.70, 1.62], hat: [0.84, 1.96, 1.46], sed: [0.86, 2.30, 1.42], taxi: [0.86, 2.30, 1.46], van: [0.85, 2.36, 1.92], trk: [1.05, 3.10, 2.62], bus: [1.25, 5.20, 2.96] }; var ROOF = { bus: 1, trk: 1, van: 1 };
  // 切手 12 枚：[周, s, d, 道からの高さ]。高い所の物は、とび方の くふうが要る
  C.KITTE = [[1, 160, 0, 3.3], [1, 262, 3.0, 0.9], [1, 566, 0, 4.0], [1, 862, 0, 4.3], [1, 1244, 0, 6.0], [1, 1636, 1.6, 4.2], [1, 1866, 0, 5.2], [1, 2492, 0, 5.4], [2, 590, 0, 4.6], [2, 992, -2.4, 3.1], [2, 1250, 0, 6.8], [2, 1886, 0, 6.4]];

  // ---------- 1 つの物 ----------
  function item(a, run) { var o = { k: a[0], s0: a[1], L: a[2], s1: a[1] + a[2], d0: a[3] === null || a[3] === undefined ? -99 : a[3], d1: a[4] === null || a[4] === undefined ? 99 : a[4], h: a[5] || 0, run: run, up: 1 }, k; if (a[0] === 'nami') o.p = a[6] || 5; else if (a[6]) for (k in a[6]) o[k] = a[6][k]; o.big = o.k === 'kami' || o.k === 'oka' || o.k === 'nami' || o.k === 'dai'; return o; }
  function car(a) { var z = C.SZ[a[0]]; a[2] = a[2] < 0 ? (a[2] > -3 ? -1.68 : -4.95) : a[2] < 3 ? 1.68 : 4.95; return { k: 'kuruma', t: a[0], s: a[1], d: a[2], dir: a[3] || 1, a: z[0], b: z[1], h: z[2], roof: ROOF[a[0]] ? 1 : 0, s0: a[1] - z[1], s1: a[1] + z[1], d0: a[2] - z[0], d1: a[2] + z[0] }; }
  C.GIM = { 1: T1.map(function (a) { return item(a, 1); }), 2: T2.map(function (a) { return item(a, 2); }) }; C.CAR = { 1: K1.map(car), 2: K2.map(car) };
  // 道のりの 16 m ごとの表
  var BN = {}; [1, 2].forEach(function (r) { var B = BN[r] = {}; C.GIM[r].concat(C.CAR[r]).forEach(function (o) { for (var i = Math.floor((o.s0 - 1) / 16); i <= Math.floor((o.s1 + 1) / 16); i++) (B[i] || (B[i] = [])).push(o); }); }); var NONE = [];
  C.run = 1; C.here = function (s) { return BN[C.run][Math.floor(s / 16)] || NONE; };

  // ---------- しわの高さ：u = はじめからの長さ、よこの はしは 0.7 m で なだらかに ----------
  function prof(o, u) { var L = o.L, h = o.h, t; if (u <= 0 || u >= L) return 0; if (o.k === 'kami') return h * Math.pow(u / L, 1.62); if (o.k === 'oka') { t = u / L; return h * (t < 0.36 ? sm(0, 0.36, t) : t < 0.54 ? 1 : 1 - sm(0.54, 1, t)); } if (o.k === 'nami') return h * 0.5 * (1 - Math.cos(2 * PI * u / o.p)); if (o.k === 'dai') return h * (u < 7 ? sm(0, 7, u) : 1); return 0; }
  function edge(o, d) { return Math.min(o.d0 < -50 ? 1 : sm(0, 0.7, d - o.d0), o.d1 > 50 ? 1 : sm(0, 0.7, o.d1 - d)); }
  C.prof = prof; C.edge = edge;
  C.hump = function (s, d) { var L = C.here(s), y = 0, i, o; for (i = 0; i < L.length; i++) { o = L[i]; if (o.big && s > o.s0 && s < o.s1 && d > o.d0 && d < o.d1) y = Math.max(y, prof(o, s - o.s0) * edge(o, d) * o.up); } return y; };
  // 走れる高さ。y = いまの高さ（屋根の上にいるときだけ、屋根を地面と見る）
  C.gy = function (s, d, y) { var b = C.y(s, d), r = b + C.hump(s, d), L, i, o; if (y !== undefined) { L = C.here(s); for (i = 0; i < L.length; i++) { o = L[i]; if (o.k === 'kuruma' && o.roof && s > o.s0 && s < o.s1 && Math.abs(d - o.d) < o.a + 0.12 && y > b + o.h - 0.55) r = Math.max(r, b + o.h); } } return r; };
  // 道のかたむき（前へ 1 m で上がる高さ）。とび出し台の はしは がけなので、がけの向こうは かたむきに入れない（入れると、とぶ瞬間に 1 こまだけ 頭が下がる）
  C.slope = function (s, d, y) { var g = C.gy(s, d, y), a = (C.gy(s + 0.45, d, y) - g) / 0.45, b = (g - C.gy(s - 0.45, d, y)) / 0.45; return a < -1.2 && b > a + 0.8 ? b : b < -1.2 && a > b + 0.8 ? a : (a + b) / 2; };
  // 路面の種類（灰・水）
  C.surf = function (s, d) { var L = C.here(s), i, o; for (i = 0; i < L.length; i++) { o = L[i]; if ((o.k === 'hai' || o.k === 'mizu') && s > o.s0 && s < o.s1 && d > o.d0 && d < o.d1) return o; } return null; };
  // 前にある、よけるべき車（s〜s+r、横のはば w）
  C.block = function (s, d, r, w) { var b = null, L = C.CAR[C.run], i, o; for (i = 0; i < L.length; i++) { o = L[i]; if (o.s1 < s - 1 || o.s0 > s + r) continue; if (Math.abs(o.d - d) < o.a + w && (!b || o.s0 < b.s0)) b = o; } return b; };

  // ---------- 伝令が走りつづけた ひとすじ（わだち）：曲がり角の内がわを ぬう、いちばん速い線 ----------
  (function () { var N = C.N, A = new Float32Array(N), Bf = new Float32Array(N), i, j; for (i = 0; i < N; i++) { var k = C.K[i], w = C.H[i] - 1.5; A[i] = i < 40 ? 0 : cl(-k * 62, -1, 1) * w * 0.86; if (i > 1470) { A[i] = 0; } } for (i = 0; i < N; i++) { var a = 0, b = 0, g = i > 1440 ? 26 : 15; for (j = -Math.ceil(g * 2.4); j <= g * 2.4; j += 2) { var q = Math.exp(-0.5 * j * j / (g * g)); a += A[cl(i + j, 0, N - 1)] * q; b += q; } Bf[i] = a / b; } // 街では、止まった車をよける線
    C.K1rut = C.CAR[1]; for (i = 1470; i < N; i++) { var t = 0; C.CAR[1].forEach(function (c) { if (Math.abs(c.d) < 3) t += (c.d > 0 ? -1 : 1) * 1.5 * Math.exp(-0.5 * Math.pow((i - c.s) / 15, 2)); }); Bf[i] += cl(t, -2.6, 2.6); } C.RUT = Bf; C.rut = function (s) { return C.at(Bf, s); }; })();

  // ================= しわの面：路面と同じ形の表（si_slope.js の描き方）で =================
  //   点 = 場所 3・向き 3・[s, d, 印, わだちからの遠さ]・立ち上がり。印 = 0〜1 ふちの光・−1 めくれた切り口
  C.wrinkle = function (o) {
    var V = [], I = [], MK = [], n = 0, ds = o.k === 'nami' ? 0.5 : 0.6, S0 = [], D0 = [], s, d, i, j, p = [], w = C.w((o.s0 + o.s1) / 2) - 0.02, a0 = Math.max(o.d0, -w), a1 = Math.min(o.d1, w), b = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9], cliff = o.k === 'kami' || o.k === 'dai', e = 1e-3; var ns = Math.max(4, Math.ceil(o.L / ds)); for (i = 0; i <= ns; i++) S0.push(o.s0 + o.L * i / ns); if (cliff) S0[ns] = o.s1 - e; var nd = Math.max(4, Math.ceil((a1 - a0) / 0.75)); if (o.d0 > -50) D0.push(a0 + 0.001, a0 + 0.2, a0 + 0.42); for (i = 0; i <= nd; i++) { d = a0 + (a1 - a0) * i / nd; if ((o.d0 < -50 || d > a0 + 0.6) && (o.d1 > 50 || d < a1 - 0.6)) D0.push(d); } if (o.d1 < 50) D0.push(a1 - 0.42, a1 - 0.2, a1 - 0.001); if (D0[0] > a0 + 0.01 && o.d0 < -50) D0.unshift(a0);
    function hy(s, d) { return prof(o, s - o.s0) * edge(o, d); }
    function vert(s, d, y, nx, ny, nz, mk, h, dep) { C.pos(s, d, p); V.push(p[0], y, p[2], nx, ny, nz, s, d, h, mk < -0.5 ? (mk > -1.5 ? 0 : dep) : C.rut ? d - C.rut(s) : 9); MK.push(mk < -0.5 ? mk / 2 : mk); b[0] = Math.min(b[0], p[0]); b[1] = Math.min(b[1], y); b[2] = Math.min(b[2], p[2]); b[3] = Math.max(b[3], p[0]); b[4] = Math.max(b[4], y); b[5] = Math.max(b[5], p[2]); return n++; }
    for (i = 0; i <= ns; i++) for (j = 0; j < D0.length; j++) { s = S0[i]; d = D0[j]; var h = hy(s, d), y = C.y(s, d) + h + 0.022, g0 = 0.15, sa = Math.max(o.s0, s - g0), sb = Math.min(o.s1 - e, s + g0), ms = (hy(sb, d) + C.y(sb, d) - hy(sa, d) - C.y(sa, d)) / (sb - sa || 1), md = (hy(s, d + 0.1) + C.y(s, d + 0.1) - hy(s, d - 0.1) - C.y(s, d - 0.1)) / 0.2, yw = C.yaw(s), f = [Math.sin(yw), Math.cos(yw)], l = Math.hypot(1, ms, md), nx = (-ms * f[0] - md * -f[1]) / l, nz = (-ms * f[1] - md * f[0]) / l, mk = cliff ? sm(1.15, 0.0, o.s1 - s) : o.k === 'oka' ? 0.8 * (1 - sm(0.2, 1.0, Math.abs(s - o.s0 - o.L * 0.40))) : 0.7 * (1 - sm(0.1, 0.6, Math.abs(((s - o.s0) % o.p) - o.p / 2))); vert(s, d, y, nx, 1 / l, nz, mk * edge(o, d), h); }
    var m = D0.length; for (i = 0; i < ns; i++) for (j = 0; j < m - 1; j++) { var q = i * m + j; I.push(q, q + 1, q + m + 1, q, q + m + 1, q + m); }
    // めくれた はしの、切り口（むこうを向く面）と、裏
    if (cliff) { var yw = C.yaw(o.s1), fx = Math.sin(yw), fz = Math.cos(yw), top = [], bot = []; for (j = 0; j < m; j++) { d = D0[j]; h = hy(o.s1 - e, d); y = C.y(o.s1, d); top.push(vert(o.s1 - e, d, y + h + 0.022, fx, 0, fz, -1, h)); bot.push(vert(o.s1 - 0.10 - 0.30 * h, d, y + Math.max(0, h * 0.02), fx, 0, fz, -2, 0, h)); } for (j = 0; j < m - 1; j++) I.push(top[j], top[j + 1], bot[j + 1], top[j], bot[j + 1], bot[j]); }
    return { V: V, I: I, mk: MK, n: n, b: b, s0: o.s0, s1: o.s1, o: o };
  };
  // 灰と水の面：[道のり, よこ, ふちからの遠さ, 種類 1 灰・2 水]
  C.patchOf = function (o) { var V = [], I = [], n = 0, p = [], w = C.w((o.s0 + o.s1) / 2), a0 = Math.max(o.d0 - 0.5, -w), a1 = Math.min(o.d1 + 0.5, w), s0 = o.s0 - 0.8, s1 = o.s1 + 0.8, ns = Math.ceil((s1 - s0) / 1.2), nd = Math.ceil((a1 - a0) / 0.9), b = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9], i, j; for (i = 0; i <= ns; i++) for (j = 0; j <= nd; j++) { var s = s0 + (s1 - s0) * i / ns, d = a0 + (a1 - a0) * j / nd; C.pos(s, d, p); var y = C.y(s, d) + 0.03; V.push(p[0], y, p[2], 0, 1, 0, s, d, Math.min(s - s0, s1 - s, o.d0 < -50 ? 9 : d - a0, o.d1 > 50 ? 9 : a1 - d), o.k === 'hai' ? 1 : 2); b[0] = Math.min(b[0], p[0]); b[1] = Math.min(b[1], y); b[2] = Math.min(b[2], p[2]); b[3] = Math.max(b[3], p[0]); b[4] = Math.max(b[4], y); b[5] = Math.max(b[5], p[2]); n++; if (i && j) { var q = n - 1, r = q - nd - 1; I.push(r - 1, r, q, r - 1, q, q - 1); } } return { V: V, I: I, n: n, b: b, s0: o.s0, s1: o.s1, o: o }; };
  // めくれた はしから立つ、うすい光のまく
  C.shine = function (o) { var V = [], I = [], n = 0, p = [], w = C.w(o.s1) - 0.05, a0 = Math.max(o.d0, -w), a1 = Math.min(o.d1, w), nd = Math.ceil((a1 - a0) / 0.8), b = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9], j, k, s = o.s1 + 0.02; for (j = 0; j <= nd; j++) { var d = a0 + (a1 - a0) * j / nd, h = prof(o, o.L - 1e-3) * edge(o, cl(d, a0 + 0.01, a1 - 0.01)), y = C.y(s, d); C.pos(s, d, p); for (k = 0; k < 2; k++) { var yy = y + h + (k ? 1.5 : 0); V.push(p[0], yy, p[2], 0, 1, 0, s, d, k ? 0 : 1, 3); b[1] = Math.min(b[1], yy); b[4] = Math.max(b[4], yy); n++; } b[0] = Math.min(b[0], p[0]); b[2] = Math.min(b[2], p[2]); b[3] = Math.max(b[3], p[0]); b[5] = Math.max(b[5], p[2]); if (j) I.push(n - 4, n - 3, n - 1, n - 4, n - 1, n - 2); } return { V: V, I: I, n: n, b: b, s0: o.s0, s1: o.s1, o: o }; };

  // ---------- 区切り（つづきから始める所）と、その所の速さの めやす ----------
  C.SEC = [{ s: 0, n: '城山' }, { s: 470, n: '九十九折' }, { s: 880, n: '谷の道' }, { s: 1470, n: '止まった街' }, { s: 2110, n: '橋まで' }];
  C.sec = function (s) { var i = C.SEC.length; while (--i > 0 && s < C.SEC[i].s); return i; };
  C.vmax = function (s) { return s < 470 ? lerp(19.5, 21.5, s / 470) : s < 880 ? 22.5 : s < 1440 ? lerp(22.5, 24, (s - 880) / 560) : lerp(24, 31, sm(1440, 1540, s)); };
  C.END = 2902; C.GOAL = 2975;      // 橋の手前と、わたり終わり
})(typeof window !== 'undefined' ? window : globalThis);

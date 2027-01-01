// 第6章 第2話「空」：場所の決まり。画面には触らない（Node でも動く）
//   原点 = 天文館と城山展望台の まん中。x 東(+)・z 南(+)・y 上、長さ m。本物の鹿児島の街と同じ大きさ（1 が 1 m）
//   照国通りの向きにそった目もり：u = 天文館から城山の向き（北西）、v = その右手（北東）
//   街・山・海の形は、本物の地図から（so_map.js）。ここには、風・糸まき・展望所など、この話のために置いた物の場所を書く
(function (G) {
  'use strict';
  var UP = G.UP, PI = Math.PI, sm = UP.sm, cl = UP.cl, lerp = UP.lerp;
  var S = UP.SO = {}, A0 = S.A0 = Math.atan2(0.753, -0.658), cu = Math.cos(A0), su = Math.sin(A0);
  S.W = function (u, v) { return [u * cu + v * su, -u * su + v * cu]; };
  S.U = function (x, z) { return [x * cu - z * su, x * su + z * cu]; };
  S.FW = Math.atan2(cu, -su);      // 城山へ向く向き（yaw）
  function hash(i) { var x = Math.sin(i * 127.1) * 43758.5453; return x - Math.floor(x); } S.hash = hash;

  // ---------- 城山：南東の崖が、町を向いている。展望所は、本物の城山展望台の場所 ----------
  var TOP = S.TOP = 107, DU = 425;
  S.DECK = (function () { var p = S.W(DU, 0); return { u: DU, v: 0, x: p[0], z: p[1], y: TOP }; })();
  S.SOCK = [-27.5, 7.4, -21];      // 展望所の吹き流し（展望所の まん中から見た場所：x = 城山の奥の向き, 高さ, z）
  // 街の熱（昇る風）：天文館通の交差点（市電の通りと 天文館通りが出あう所）の上。留め糸の根もと（HOME）は、天文館公園の まん中
  function spot(x, z, o) { var q = S.U(x, z); o.u = q[0]; o.v = q[1]; o.x = x; o.z = z; return o; }
  S.TH = spot(228, 288, { r: 74, w: 4.6, top: 330 }); S.HOME = spot(284, 530, { y: 0, r: 60, h: 104 });
  // 桜島のある向き（yaw）。高い所の風は、ここから吹いてくる
  S.SAKU = Math.atan2(9.5, 1);
  // なぎの場面（※ 置き方は仮）：展望所の糸車から、三つの見張り凧へのびる糸。トンビのおりは、三つの凧の まん中
  //   w = その糸が留めている風（cf 崖の風・hz 桜島の風・th 街の風）
  function at(u, v, y) { var p = S.W(u, v); return { u: u, v: v, x: p[0], z: p[1], y: y }; }
  S.at3 = at; S.WHEEL = at(409, 14, TOP + 2.35); S.GUARD = at(411.6, 11.2, TOP); S.CAGE = at(300, 0, 238);
  // 帝国の旗：展望所に 5 本（二人が降りてくる道は あけておく）と、町の糸まきに 4 本。w = 布の のびる向き
  S.FLAGS = [[403.2, 19.5, 0], [403.2, 26, 0.7], [403.2, -14.5, 1.9], [441.5, 5.5, 2.6], [441.5, 21, 3.4]].map(function (q) { var p = at(q[0], q[1], TOP); return { x: p.x, y: TOP, z: p.z, w: S.FW - 1.35, k: 2.5, p: q[2] }; }); [[-3, -2.4], [3, -2.4], [-3, 2.4], [3, 2.4]].forEach(function (q, i) { S.FLAGS.push({ x: S.HOME.x + q[0], y: 0.4, z: S.HOME.z + q[1], w: 0.4, k: 2.2, p: i * 1.3, home: 1 }); });
  S.ROPE = [Object.assign(at(195, -105, 206), { w: 'cf', name: '崖の風' }), Object.assign(at(165, 10, 262), { w: 'hz', name: '桜島の風' }), Object.assign(at(210, 120, 228), { w: 'th', name: '街の風' })];
  // 海からの風で、昇る風の柱は 高い所ほど 城山のほうへ かたむく：高さ y での まん中 [x, z]
  S.BREEZE = [-2.0, -1.5]; S.lean = function (y) { var k = Math.max(0, y - 40) * 0.16; return [S.TH.x + S.BREEZE[0] / 2.5 * k, S.TH.z + S.BREEZE[1] / 2.5 * k]; };
  // 崖の足もとと、上のふち（u）。谷の入りこみで、でこぼこにする
  S.foot = function (v) { return 336 + 17 * Math.sin(v / 74 + 0.5) + 11 * Math.sin(v / 31 + 1.1) + 5 * Math.sin(v / 13.7) + 110 * sm(150, 430, Math.abs(v - 30)); };
  S.edge = function (v) { return S.foot(v) + 52 + 13 * Math.sin(v / 47 + 2) + 7 * Math.sin(v / 19 + 0.4) + 46 * sm(70, 260, Math.abs(v)); };
  // 照国通りの まん中の線（u, v）：市電の通りの角から、大鳥居をくぐって、照国神社の門まで。W = 通りの はばが広がる所（u）
  S.TERU = [[-384, 93], [-362, 100], [-315, 110], [-292, 104], [-258, 92], [-201, 72], [-179, 64], [-145, 52], [-89, 30], [-44, 14], [-21, 6], [1, -2], [35, -14], [81, -29], [104, -37], [129, -46], [149, -52], [171, -63], [203, -78], [225, -88], [247, -99]]; S.TERUW = -84;
  S.steep = function (x, z) { return Math.hypot(S.hy(x + 5, z) - S.hy(x - 5, z), S.hy(x, z + 5) - S.hy(x, z - 5)) / 10; };
  // 城山の白い崖（シラスの肌）：展望所の前に せり出した肩。S.wall(v) = 崖の面の u、S.brow = 肩の上の高さ（h = もとの地面）、S.bare = 林の無い所の強さ 0〜1（※ 場所と形は、この話のために決めた）
  S.wall = function (v) { var a = Math.abs(v - 6) / 56; return 373 + 27 * a * a * a + 2.4 * Math.sin(v / 11.5 + 1.3) + 1.3 * Math.sin(v / 4.9); };
  var BC = S.W(392, 6); function brow(x, z) { var dx = x - BC[0], dz = z - BC[1]; if (dx * dx + dz * dz > 4900) return null; var q = S.U(x, z), a = Math.abs(q[1] - 6) / 56; return a >= 1 ? null : { v: q[1], d: q[0] - S.wall(q[1]), a: a, e: 1 - sm(0.72, 1, a) }; }
  S.brow = function (x, z, h) { var b = brow(x, z); if (!b || b.d < 0 || b.d > 40) return h; var t = 99.2 - 2.6 * b.a * b.a + 0.07 * b.d + 0.5 * Math.sin(b.v / 8); return t > h ? h + (t - h) * b.e : h; };
  S.bare = function (x, z) { var b = brow(x, z); return b ? sm(-9, -4, b.d) * (1 - sm(22, 30, b.d)) * sm(0, 0.35, b.e) : 0; };
  // 林の、葉のてっぺんまでの高さ（ぶつからない高さを決めるときに使う）。展望所の前は、あいている
  S.leaf = function (x, z) { var h = S.hy(x, z); if (h < 9) return 0; var d = Math.hypot(x - S.DECK.x, z - S.DECK.z); return 11 * sm(9, 18, h) * sm(34, 60, d) * (1 - S.bare(x, z)); };
})(typeof window !== 'undefined' ? window : globalThis);

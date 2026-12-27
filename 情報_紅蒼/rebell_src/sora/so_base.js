// 第6章 第2話「空」：場所と地形の決まり。画面には触らない（Node でも動く）
//   原点 = 天文館の輪（街の熱）と、城山展望所の まん中。x 東(+)・z 南(+)・y 上、長さ m
//   町の通りにそった目もり：u = 天文館から城山の向き（北西）、v = その右手（北東）
//   ※ 山と海と川の場所は本当の鹿児島にならったが、形と町なみは この話のために作った物
(function (G) {
  'use strict';
  var UP = G.UP, PI = Math.PI, sm = UP.sm, cl = UP.cl, lerp = UP.lerp;
  var S = UP.SO = {}, A0 = S.A0 = Math.atan2(0.753, -0.658), cu = Math.cos(A0), su = Math.sin(A0);
  S.W = function (u, v) { return [u * cu + v * su, -u * su + v * cu]; };
  S.U = function (x, z) { return [x * cu - z * su, x * su + z * cu]; };
  S.FW = Math.atan2(cu, -su);      // 城山へ向く向き（yaw）
  function hash(i) { var x = Math.sin(i * 127.1) * 43758.5453; return x - Math.floor(x); } S.hash = hash;

  // ---------- 海岸・川 ----------
  S.coast = function (z) { return 742 - z * 0.10 + 22 * Math.sin(z / 210 + 0.6) + 60 * sm(500, 1500, z) - 40 * sm(-600, -1500, z); };
  // 港のでっぱり（埠頭）：[z0, z1, 沖へのびる長さ]
  S.PIER = [[-330, -190, 120], [60, 118, 150], [330, 400, 110]];
  S.sea = function (x, z) { if (x < S.coast(z)) return false; for (var i = 0; i < S.PIER.length; i++) { var p = S.PIER[i]; if (z > p[0] && z < p[1] && x < S.coast((p[0] + p[1]) / 2) + p[2]) return false; } return true; };
  S.riv = function (u) { return -545 + 46 * Math.sin(u / 260 + 0.4) + 60 * sm(200, 900, u); };      // 川のまん中（v）
  S.RW = 17;      // 川はばの半分

  // ---------- 城山：南東の崖が、町を向いている。上は平らで、北西へなだらかに下がる ----------
  var TOP = S.TOP = 107, DU = 425;
  S.DECK = (function () { var p = S.W(DU, 0); return { u: DU, v: 0, x: p[0], z: p[1], y: TOP }; })();
  S.SOCK = [-27.5, 7.4, -21];      // 展望所の吹き流し（展望所の まん中から見た場所：x = 城山の奥の向き, 高さ, z）
  // 街の熱（昇る風）：天文館の大通りの上。留め糸の根もと（HOME）は、その 140 m 手前
  S.TH = (function () { var p = S.W(-330, 0); return { u: -330, v: 0, x: p[0], z: p[1], r: 74, w: 4.6, top: 330 }; })();
  S.HOME = (function () { var p = S.W(-448, 30); return { u: -448, v: 30, x: p[0], z: p[1], y: 0, r: 60, h: 92 }; })();
  // 桜島のある向き（yaw）。高い所の風は、ここから吹いてくる
  S.SAKU = Math.atan2(9.5, 1);
  // なぎの場面（※ 置き方は仮）：展望所の糸車から、三つの見張り凧へのびる糸。トンビのおりは、三つの凧の まん中
  //   w = その糸が留めている風（cf 崖の風・hz 桜島の風・th 街の風）
  function at(u, v, y) { var p = S.W(u, v); return { u: u, v: v, x: p[0], z: p[1], y: y }; }
  S.at3 = at; S.WHEEL = at(409, 14, TOP + 2.35); S.GUARD = at(411.6, 11.2, TOP); S.CAGE = at(300, 0, 238);
  // 帝国の旗：展望所に 5 本（二人が降りてくる道は あけておく）と、町の糸まきに 4 本。w = 布の のびる向き
  S.FLAGS = [[403.2, 19.5, 0], [403.2, 26, 0.7], [403.2, -14.5, 1.9], [441.5, 5.5, 2.6], [441.5, 21, 3.4]].map(function (q) { var p = at(q[0], q[1], TOP); return { x: p.x, y: TOP, z: p.z, w: S.FW + PI - 1.35, k: 2.5, p: q[2] }; }); [[-3, -2.4], [3, -2.4], [-3, 2.4], [3, 2.4]].forEach(function (q, i) { S.FLAGS.push({ x: S.HOME.x + q[0], y: 0.4, z: S.HOME.z + q[1], w: 0.4, k: 2.2, p: i * 1.3, home: 1 }); });
  S.ROPE = [Object.assign(at(195, -105, 206), { w: 'cf', name: '崖の風' }), Object.assign(at(165, 10, 262), { w: 'hz', name: '桜島の風' }), Object.assign(at(210, 120, 228), { w: 'th', name: '街の風' })];
  // 海からの風で、昇る風の柱は 高い所ほど 城山のほうへ かたむく：高さ y での まん中 [x, z]
  S.BREEZE = [-2.0, -1.5]; S.lean = function (y) { var k = Math.max(0, y - 40) * 0.16; return [S.TH.x + S.BREEZE[0] / 2.5 * k, S.TH.z + S.BREEZE[1] / 2.5 * k]; };
  function n2(x, z) { return 0.5 * Math.sin(x / 31 + 1.3 * Math.sin(z / 47)) + 0.3 * Math.sin(z / 19 + x / 53) + 0.2 * Math.sin((x + z) / 11.3); }
  // 崖の足もとと、上のふち（u）。谷の入りこみで、でこぼこにする
  S.foot = function (v) { return 336 + 17 * Math.sin(v / 74 + 0.5) + 11 * Math.sin(v / 31 + 1.1) + 5 * Math.sin(v / 13.7) + 110 * sm(150, 430, Math.abs(v - 30)); };
  S.edge = function (v) { return S.foot(v) + 52 + 13 * Math.sin(v / 47 + 2) + 7 * Math.sin(v / 19 + 0.4) + 46 * sm(70, 260, Math.abs(v)); };
  // 尾根の高さ：展望所のまわりは 107 m。北東に小さな峰、南西は低くなっていく
  var RG = [[-470, 0], [-410, 26], [-330, 58], [-250, 84], [-180, 90], [-120, 101], [-60, TOP], [60, TOP], [120, 101], [190, 106], [260, 118], [330, 104], [410, 70], [490, 30], [560, 0]];
  S.ridge = function (v) { if (v <= RG[0][0] || v >= RG[RG.length - 1][0]) return 0; var i = 0; while (RG[i + 1][0] < v) i++; var a = RG[Math.max(0, i - 1)], b = RG[i], c = RG[i + 1], d = RG[Math.min(RG.length - 1, i + 2)], t = (v - b[0]) / (c[0] - b[0]), m0 = (c[1] - a[1]) / (c[0] - a[0]) * (c[0] - b[0]), m1 = (d[1] - b[1]) / (d[0] - b[0]) * (c[0] - b[0]), t2 = t * t, t3 = t2 * t; return Math.max(0, (2 * t3 - 3 * t2 + 1) * b[1] + (t3 - 2 * t2 + t) * m0 + (-2 * t3 + 3 * t2) * c[1] + (t3 - t2) * m1); };
  // 木の無い、白っぽい崖の強さ（0〜1）。展望所の真下と、ほかに 2 か所
  S.bare = function (u, v) { var a = (u - S.foot(v)) / (S.edge(v) - S.foot(v)), n = 0.16 * Math.sin(v / 9 + 2 * Math.sin(u / 7)) + 0.12 * Math.sin(v / 4.1 + u / 5.3), b = Math.max(1 - Math.abs(v + 4) / 54, Math.max(1 - Math.abs(v - 172) / 36, 1 - Math.abs(v + 148) / 26)), k = sm(0.26, 0.46, a + n) * (1 - sm(0.90, 1.04, a + n * 0.5)); return k * sm(0.05, 0.40, b + n); };
  S.hill = function (x, z) {
    var q = S.U(x, z), u = q[0], v = q[1]; if (u < 290 || v < -520 || v > 640) return 0; var f = S.foot(v), e = S.edge(v), H = S.ridge(v), n = n2(x, z), a = cl((u - f) / (e - f), 0, 1);
    var fr = a <= 0 ? 0 : a < 1 ? 0.10 * a + 0.90 * Math.pow(sm(0, 1, a), 0.72) : 1, bk = 1 - 0.72 * sm(560, 980, u) - 0.28 * sm(980, 1500, u), sd = cl(H / 60, 0, 1), h = H * fr * bk; if (u > e) h += (n * 6 + 5 * sm(0, 90, u - e)) * sd * bk;
    if (a > 0 && a < 1) h += n * 6.5 * Math.sin(a * PI) * sd;
    var d = Math.max(Math.abs(u - DU - 6) - 31, Math.abs(v) - 27);      // 展望所のまわりは平ら
    return Math.max(0, lerp(TOP, h, sm(0, 16, d)));
  };
  // 高さの地図（早く読むため、4 m のます目にためる）
  var HC = {}; S.hy = function (x, z) { var i = Math.floor(x / 4), j = Math.floor(z / 4), fx = x / 4 - i, fz = z / 4 - j; function g(a, b) { var k = a * 4096 + b, c = HC[k]; return c === undefined ? (HC[k] = S.hill(a * 4, b * 4)) : c; } return (g(i, j) * (1 - fx) + g(i + 1, j) * fx) * (1 - fz) + (g(i, j + 1) * (1 - fx) + g(i + 1, j + 1) * fx) * fz; };
})(typeof window !== 'undefined' ? window : globalThis);

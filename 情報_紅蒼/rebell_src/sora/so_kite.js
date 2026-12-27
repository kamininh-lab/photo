// 第6章 第2話「空」：トンビに化けた、帝国の見張り凧（形と絵）と、空をまわる本物のトンビ
//   ※ 見張り凧の姿（トンビの形・竹の骨・深紅に金の布・ガラスの目）は 仮の物。まだ決まった設定ではない
//   凧の座標：+z が頭、+x が左のつばさ、y = 0 が二人の立つ布の面。つばさと尾は、べつべつに動く部品
(function (G) {
  'use strict';
  var UP = G.UP, S = UP.SO, X = UP.SHAPE, D = UP.drawKit, PI = Math.PI, TAU = PI * 2, Z = D.S, cl = UP.cl; UP.USE = null;
  // ---------- 絵 ----------
  D.add('take', 0.34, 1.0, function (g, r) { // 竹：ふし 1 つぶん
    g.fillStyle = D.lin(g, 0, 0, Z, 0, [[0, '#a97f3e'], [0.3, '#e3c078'], [0.5, '#f3dca0'], [0.75, '#d3a95e'], [1, '#a97f3e']]); g.fillRect(0, 0, Z, Z); for (var i = 0; i < 70; i++) D.rect(g, r() < 0.5 ? 'rgba(255,246,206,0.20)' : 'rgba(110,70,20,0.14)', r() * Z, 0, 1 + r() * 5, Z); D.rect(g, 'rgba(90,56,18,0.75)', 0, 236, Z, 12); D.rect(g, 'rgba(255,240,196,0.85)', 0, 222, Z, 14); D.rect(g, 'rgba(120,80,30,0.30)', 0, 248, Z, 40); });
  function feathers(g, r, base, dark, edge, shaft) { // 羽の絵：下ほど先。うろこのように重ねる
    D.fill(g, base); var row, i, n = 6, h = Z / 5; for (row = -1; row < 6; row++) for (i = -1; i <= n; i++) { var w = Z / n, x = i * w + (row & 1 ? w / 2 : 0), y = Z - row * h, k = r(); g.beginPath(); g.moveTo(x, y - h * 1.5); g.lineTo(x + w, y - h * 1.5); g.lineTo(x + w, y - h * 0.40); g.quadraticCurveTo(x + w, y, x + w / 2, y + 6); g.quadraticCurveTo(x, y, x, y - h * 0.40); g.closePath(); g.fillStyle = D.lin(g, 0, y - h * 1.4, 0, y, [[0, D.mix(dark, base, 0.2 * k)], [0.75, D.mix(base, dark, 0.35 * k)], [1, edge]]); g.fill(); g.lineWidth = 3.5; g.strokeStyle = 'rgba(28,14,6,0.55)'; g.stroke(); D.line(g, shaft, 3, [[x + w / 2, y - h * 1.3], [x + w / 2, y - 6]]); for (var j = 0; j < 7; j++) { var q = y - h * (0.15 + 0.15 * j); D.line(g, 'rgba(30,16,6,0.16)', 2, [[x + w / 2, q], [x + w * 0.08, q + 12]]); D.line(g, 'rgba(30,16,6,0.16)', 2, [[x + w / 2, q], [x + w * 0.92, q + 12]]); } } D.grain(g, 0.16, 0.35); }
  D.add('hane', 1.5, 1.35, function (g, r) { feathers(g, r, '#7a5232', '#4c3020', '#c39a66', 'rgba(232,206,160,0.75)'); });
  D.add('hura', 1.5, 1.35, function (g, r) { feathers(g, r, '#a98a66', '#7d6146', '#dcc6a0', 'rgba(255,240,210,0.7)'); });
  D.add('mon', 1, 1, function (g, r) { // 凧の背の布：帝国の旗と同じ、深紅に黒の帯と金のふち、帝国の紋章（形は原画から写した so_mon.js）。布は 1.76 × 2.58 m なので、よこ長に描いておく
    var i, au = '#e6c48a', K = 2.58 / 1.76; D.fill(g, '#980f22'); for (i = 0; i < 128; i++) { D.rect(g, i % 2 ? 'rgba(255,120,120,0.06)' : 'rgba(30,0,6,0.10)', i * 4, 0, 2, Z); D.rect(g, i % 2 ? 'rgba(255,120,120,0.05)' : 'rgba(30,0,6,0.08)', 0, i * 4, Z, 2); }
    g.fillStyle = D.rad(g, 256, 256, 60, 390, [[0, 'rgba(255,70,70,0.22)'], [1, 'rgba(40,0,10,0.42)']]); g.fillRect(0, 0, Z, Z); D.rect(g, '#1b141c', 170, 0, 172, Z); for (i = 0; i < 40; i++) D.rect(g, 'rgba(255,240,240,0.035)', 170 + i * 4.3, 0, 2, Z); [[164, 9], [180, 3], [339, 9], [329, 3]].forEach(function (q) { D.rect(g, au, q[0], 0, q[1], Z); });
    [[20, 13, 9, 6], [44, 29, 4, 3]].forEach(function (q) { D.rect(g, au, q[0], q[1], Z - q[0] * 2, q[3]); D.rect(g, au, q[0], Z - q[1] - q[3], Z - q[0] * 2, q[3]); D.rect(g, au, q[0], q[1], q[2], Z - q[1] * 2); D.rect(g, au, Z - q[0] - q[2], q[1], q[2], Z - q[1] * 2); });
    g.save(); g.translate(256, 300); g.scale(K, 1); g.translate(0, 24); UP.drawMon(g, 0, 5, 150, 'rgba(20,0,6,0.55)'); UP.drawMon(g, 0, 0, 150, au, '#fff0c8'); g.restore(); D.grain(g, 0.14, 0.4); });
  D.add('nawa', 0.12, 0.30, function (g, r) { D.fill(g, '#e8d29a'); for (var i = -8; i < 20; i++) { D.line(g, 'rgba(110,76,26,0.55)', 14, [[-20, i * 46], [Z + 20, i * 46 + 200]]); D.line(g, 'rgba(255,250,224,0.7)', 7, [[-20, i * 46 + 16], [Z + 20, i * 46 + 216]]); } });
  UP.SWAY0 = UP.MAT.nawa.i + 1;      // ここから後ろの絵は、風で ふるえる布
  D.add('hanef', 1, 1, function (g, r) { // 羽 1 枚（下がつけ根、上が先）。まわりは すきとおる
    g.clearRect(0, 0, Z, Z); g.beginPath(); g.moveTo(150, Z + 4); g.bezierCurveTo(60, 380, 40, 150, 170, 40); g.bezierCurveTo(230, 0, 300, 0, 350, 40); g.bezierCurveTo(470, 150, 450, 380, 362, Z + 4); g.closePath(); g.fillStyle = D.lin(g, 0, Z, 0, 0, [[0, '#8a6240'], [0.45, '#5c3b24'], [0.86, '#3a2417'], [1, '#2a180e']]); g.fill(); g.lineWidth = 12; g.strokeStyle = '#c9a36c'; g.stroke(); g.save(); g.clip(); D.line(g, '#e8cd98', 12, [[256, Z], [262, 60]]); for (var i = 0; i < 26; i++) { var y = 40 + i * 20; D.line(g, 'rgba(20,10,4,0.28)', 5, [[258, y + 26], [40, y - 20]]); D.line(g, 'rgba(20,10,4,0.28)', 5, [[258, y + 26], [474, y - 20]]); } for (i = 0; i < 5; i++) D.rect(g, 'rgba(24,12,6,0.16)', 0, 70 + i * 86, Z, 26); g.restore(); });
  D.add('nunof', 1, 1, function (g, r) { D.fill(g, '#f4f0e6'); for (var i = 0; i < 64; i++) D.rect(g, i % 2 ? 'rgba(120,100,80,0.10)' : 'rgba(255,255,255,0.3)', i * 8, 0, 4, Z); g.fillStyle = D.lin(g, 0, 0, 0, Z, [[0, 'rgba(60,20,20,0.30)'], [0.2, 'rgba(60,20,20,0)']]); g.fillRect(0, 0, Z, Z); });
  D.add('hata', 1, 1, function (g) { g.clearRect(0, 0, Z, Z); if (UP.HATA_IMG) g.drawImage(UP.HATA_IMG, 0, 0, Z, Z); else D.fill(g, '#980f22'); });      // 帝国の旗：原画を平らにのばした絵（so_hata.js）
  D.add('hakage', 1, 1, function (g, r) { // 葉のかたまり：木のりんかくを、葉の形にする
    g.clearRect(0, 0, Z, Z); var i, L = []; for (i = 0; i < 400; i++) { var a = r() * TAU, d = 226 * Math.pow(r(), 0.60) * (0.80 + 0.20 * Math.sin(a * 5 + 1)); L.push([256 + Math.cos(a) * d, 256 + Math.sin(a) * d, a + (r() - 0.5) * 1.9, 0.40 + r() * 0.26, i / 400]); } L.forEach(function (q) { g.save(); g.translate(q[0], q[1]); g.rotate(q[2]); g.scale(q[3], q[3]); g.beginPath(); g.moveTo(-30, 0); g.quadraticCurveTo(0, -23, 40, 0); g.quadraticCurveTo(0, 23, -30, 0); g.closePath(); g.fillStyle = D.mix('#4a7d3c', '#c6e48e', q[4] * (0.55 + 0.45 * r())); g.fill(); g.lineWidth = 2.5; g.strokeStyle = 'rgba(20,46,18,0.55)'; g.stroke(); D.line(g, 'rgba(240,255,210,0.55)', 2.4, [[-24, 0], [32, 0]]); g.restore(); }); });
  UP.CUT.push('hanef', 'hata', 'hakage'); Object.assign(UP.RELIEF || (UP.RELIEF = {}), {});
  X.grip = function () { };      // up_view.js が呼ぶ（この話では使わない）

  // ---------- 形の道具 ----------
  function both(M, a, b, c, d, top, bot, o) { // 表と裏のある四角。a b c d は、上から見て左まわり
    var k = o || {}; M.quad(a, b, c, d, top, { c: k.c, uv: k.uv, fit: k.fit, n: k.n, n4: k.n4, e: k.e }); var h = 0.025, q = k.uv; function dn(p) { return [p[0], p[1] - h, p[2]]; }
    M.quad(dn(b), dn(a), dn(d), dn(c), bot, { c: k.cu || k.c, uv: q ? [q[2], q[1], q[0], q[3]] : undefined, fit: k.fit }); }
  function pole(M, P, r) { M.tube(P, r, 6, 'take', {}); }
  var BR = [0.98, 0.94, 0.90], S5 = Math.sin, C5 = Math.cos;

  // つばさ（左）。つけ根 x = 0.86 を 0 として かく。s = 1 左・−1 右
  function wing(M, s) {
    var P = [[0, 1.34, -1.20, 0], [0.62, 1.62, -1.22, 0.10], [1.25, 1.86, -1.12, 0.17], [1.90, 1.92, -0.96, 0.20], [2.50, 1.72, -0.78, 0.20], [2.95, 1.36, -0.60, 0.18]], i, j, n = 4; // [x, 前のふち z, 後ろのふち z, 高さ]
    function V(x, y, z) { return [s * x, y, z]; } function camb(u) { return 0.16 * S5(PI * Math.pow(u, 0.7)); }
    function at(i, u) { var p = P[i]; return V(p[0], p[3] + camb(u) * (1 - 0.35 * p[0] / 3), p[1] + (p[2] - p[1]) * u); }
    for (i = 0; i < P.length - 1; i++) for (j = 0; j < n; j++) { var a = at(i, j / n), b = at(i + 1, j / n), c = at(i + 1, (j + 1) / n), d = at(i, (j + 1) / n), u0 = P[i][0] / 1.5, u1 = P[i + 1][0] / 1.5, v0 = 1 - j / n * 1.9, v1 = 1 - (j + 1) / n * 1.9, k = [1, 1.0, 0.95], w = P[i][0] > 1.2 && j > 0 ? [1.45, 1.42, 1.36] : [0.95, 0.92, 0.88];
      if (s > 0) both(M, a, b, c, d, 'hane', 'hura', { uv: [u0, v0, u1, v1], c: k, cu: w }); else both(M, b, a, d, c, 'hane', 'hura', { uv: [u1, v0, u0, v1], c: k, cu: w }); }
    // 後ろのふちの羽（風で ふるえる）
    for (i = 0; i < 9; i++) { var t = i / 9 * 2.95, q = 0, x0, x1, f, z0, y0; while (q < P.length - 2 && P[q + 1][0] < t + 0.16) q++; f = (t + 0.16 - P[q][0]) / (P[q + 1][0] - P[q][0]); z0 = P[q][2] + (P[q + 1][2] - P[q][2]) * f + 0.10; y0 = P[q][3] + (P[q + 1][3] - P[q][3]) * f + 0.03; x0 = t - 0.05; x1 = t + 0.40; feather(M, s, [(x0 + x1) / 2, y0, z0], 0.46, 0.62, PI + 0.06 + 0.04 * i); }
    // 先の、指のような羽 6 枚
    for (i = 0; i < 6; i++) feather(M, s, [2.62 + 0.10 * S5(i * 0.6), 0.22 - i * 0.012, 1.44 - i * 0.36], 0.44, 1.95 - 0.10 * Math.abs(i - 2), PI / 2 + 0.02 + i * 0.185, 0.16);
    // 竹の骨
    pole(M, P.map(function (p) { return V(p[0], p[3] + 0.05, p[1] - 0.05); }), 0.042); pole(M, P.map(function (p, i) { return at(i, 0.52); }).map(function (p) { return [p[0], p[1] + 0.03, p[2]]; }), 0.030); [1, 3].forEach(function (i) { pole(M, [0, 0.33, 0.66, 1].map(function (u) { var p = at(i, u); return [p[0], p[1] + 0.035, p[2]]; }), 0.024); });
  }
  // 羽 1 枚：つけ根 p、はば w、長さ l、向き a（0 = 前、PI/2 = 外、PI = 後ろ）、up = 先のそり
  function feather(M, s, p, w, l, a, up) { var dx = S5(a) * s, dz = C5(a), rx = C5(a) * s, rz = -S5(a), h = up || 0, n = 2, i; for (i = 0; i < n; i++) { var t0 = i / n, t1 = (i + 1) / n, y0 = p[1] + h * t0 * t0, y1 = p[1] + h * t1 * t1, A = [p[0] * s + dx * l * t0 - rx * w / 2, y0, p[2] + dz * l * t0 - rz * w / 2], B = [p[0] * s + dx * l * t0 + rx * w / 2, y0, p[2] + dz * l * t0 + rz * w / 2], Cc = [p[0] * s + dx * l * t1 + rx * w / 2, y1, p[2] + dz * l * t1 + rz * w / 2], E = [p[0] * s + dx * l * t1 - rx * w / 2, y1, p[2] + dz * l * t1 - rz * w / 2]; if (s > 0) both(M, B, A, E, Cc, 'hanef', 'hanef', { uv: [1, t0, 0, t1], c: [1.05, 1.0, 0.95], cu: [1.4, 1.32, 1.22] }); else both(M, A, B, Cc, E, 'hanef', 'hanef', { uv: [0, t0, 1, t1], c: [1.05, 1.0, 0.95], cu: [1.4, 1.32, 1.22] }); } }
  // 胴：竹のわく・紋の布・頭・下の輪
  function body(M) {
    var i, w = 0.88, z0 = -1.95, z1 = 1.75, dk = [0.92, 0.9, 0.86]; both(M, [-w, 0, 1.22], [w, 0, 1.22], [w, 0, -1.36], [-w, 0, -1.36], 'mon', 'mon', { uv: [1, 1, 0, 0], cu: [0.8, 0.8, 0.8] });
    both(M, [-w, 0, z1], [w, 0, z1], [w, 0, 1.22], [-w, 0, 1.22], 'hane', 'hura', { c: dk }); both(M, [-w, 0, -1.36], [w, 0, -1.36], [w * 0.72, 0, z0], [-w * 0.72, 0, z0], 'hane', 'hura', { c: dk });
    [-1, 1].forEach(function (s) { pole(M, [[s * w, 0.03, z1 + 0.1], [s * w, 0.03, 0], [s * w, 0.03, -1.36], [s * w * 0.72, 0.03, z0 - 0.1]], 0.055); pole(M, [[s * w, -0.02, 1.7], [s * w * 0.5, -0.52, 0.9], [s * w * 0.4, -0.60, 0], [s * w * 0.5, -0.50, -1.0], [s * w * 0.72, -0.02, z0]], 0.035); }); [z1, 1.22, -1.36, z0].forEach(function (z, i) { var a = i === 3 ? w * 0.72 : w; pole(M, [[-a - 0.12, 0.05, z], [a + 0.12, 0.05, z]], 0.045); }); [0.9, 0, -1.0].forEach(function (z, i) { pole(M, [[-w, 0, z], [-w * 0.45, -0.56, z], [w * 0.45, -0.56, z], [w, 0, z]], 0.030); });
    // 足をかける、低い手すり（前だけ）
    pole(M, [[-w, 0.05, 1.45], [-w * 0.96, 0.46, 1.55], [0, 0.56, 1.62], [w * 0.96, 0.46, 1.55], [w, 0.05, 1.45]], 0.038); [-0.42, 0.42].forEach(function (x) { pole(M, [[x, 0.05, 1.52], [x, 0.52, 1.60]], 0.026); });
    // 頭：まるい、はりこ。くちばし
    M.puff(0, 0.10, 2.32, 0.50, 0.40, 0.78, 'hane', { nu: 14, nv: 9, c: [1.12, 1.05, 0.98], cb: [0.80, 0.74, 0.68] }); M.puff(0, 0.02, 1.78, 0.62, 0.30, 0.50, 'hane', { nu: 12, nv: 7, c: [1.0, 0.95, 0.9], cb: [0.7, 0.66, 0.6] }); M.puff(0, 0.10, 3.04, 0.17, 0.15, 0.24, 'white', { nu: 10, nv: 6, c: [0.98, 0.80, 0.30], cb: [0.8, 0.6, 0.2] });
    var B = [[-0.13, 0.16, 3.12], [0.13, 0.16, 3.12], [0.11, 0.00, 3.10], [-0.11, 0.00, 3.10]], T = [0, -0.16, 3.52], M1 = [0, 0.10, 3.42], bk = [0.20, 0.18, 0.20]; M.tri(B[0], M1, B[1], 'white', { c: [0.30, 0.27, 0.28] }); M.tri(B[1], M1, T, 'white', { c: bk }); M.tri(M1, B[0], T, 'white', { c: bk }); M.tri(B[2], B[1], T, 'white', { c: bk }); M.tri(B[0], B[3], T, 'white', { c: bk }); M.tri(B[3], B[2], T, 'white', { c: bk });
    [-1, 1].forEach(function (s) { M.puff(s * 0.36, 0.22, 2.62, 0.13, 0.13, 0.14, 'white', { nu: 10, nv: 7, c: [0.86, 0.68, 0.30], cb: [0.6, 0.44, 0.16] }); });
    // 四すみから下の輪へのひも、鉄の輪
    [[-w, 0, 1.6], [w, 0, 1.6], [-w * 0.8, 0, -1.5], [w * 0.8, 0, -1.5]].forEach(function (p) { M.tube([p, [0, S.RING[1], S.RING[2]]], 0.014, 4, 'nawa', {}); }); var L = []; for (i = 0; i <= 14; i++) L.push([S5(i / 14 * TAU) * 0.13, S.RING[1] - 0.12 + C5(i / 14 * TAU) * 0.13, S.RING[2]]); M.tube(L, 0.028, 6, 'steel', { c: [0.62, 0.62, 0.68] });
  }
  S.RING = [0, -1.15, 0.25];
  // 目：見張りのガラス玉（つながれている間は、赤く光る）
  function eyes(M) { [-1, 1].forEach(function (s) { M.puff(s * 0.425, 0.235, 2.67, 0.085, 0.085, 0.09, 'white', { nu: 10, nv: 7, c: [1.0, 0.22, 0.16], cb: [0.9, 0.1, 0.1], e: 1.0 }); }); }
  // 尾：先が まん中で へこむ（トンビの尾は、三味線の ばちの形）
  function tail(M) { // つけ根が原点、−z へのびる
    var i, n = 7; for (i = 0; i < n; i++) { var u = (i / (n - 1) - 0.5) * 2, a = u * 0.46, l = 1.95 + 0.42 * Math.abs(u); feather(M, 1, [u * 0.34, 0.02 - 0.010 * i, 0.12], 0.52, l, PI - a, 0.05); } pole(M, [[-0.40, 0.05, -0.25], [0, 0.07, -0.30], [0.40, 0.05, -0.25]], 0.030); pole(M, [[-0.62, 0.05, -1.05], [0, 0.08, -1.10], [0.62, 0.05, -1.05]], 0.024); }
  // つばさの先の、長い吹き流し（切れたあと、うしろへ流れる）
  S.HINGE = { l: [0.86, 0.02, 0], r: [-0.86, 0.02, 0], t: [0, 0.02, -1.95] };
  // 空をまわる、本物のトンビ：つばさを少し上げて、すべるように飛ぶ
  function tobi(M) {
    var b = [0.42, 0.28, 0.18], lb = [0.62, 0.44, 0.28]; M.puff(0, 0, 0.02, 0.085, 0.075, 0.27, 'white', { nu: 8, nv: 6, c: lb, cb: [0.5, 0.34, 0.22] }); M.puff(0, 0.025, 0.30, 0.052, 0.050, 0.075, 'white', { nu: 8, nv: 5, c: [0.72, 0.54, 0.36], cb: lb }); M.tri([-0.02, 0.02, 0.36], [0.02, 0.02, 0.36], [0, 0.0, 0.42], 'white', { c: [0.2, 0.2, 0.2] });
    function two(a, b2, c, d, col, cu) { M.quad(a, b2, c, d, 'white', { c: col }); M.quad(b2, a, d, c, 'white', { c: cu }); }
    [1, -1].forEach(function (s) { function V(x, y, z) { return [s * x, y, z]; } function q(a, b2, c, d, k, u) { if (s > 0) two(a, b2, c, d, k, u); else two(b2, a, d, c, k, u); }
      q(V(0.05, 0.03, -0.14), V(0.42, 0.10, -0.10), V(0.42, 0.10, 0.17), V(0.05, 0.03, 0.15), b, [0.50, 0.36, 0.25]); q(V(0.42, 0.10, -0.10), V(0.60, 0.13, -0.05), V(0.60, 0.13, 0.13), V(0.42, 0.10, 0.17), [0.36, 0.24, 0.16], [0.92, 0.84, 0.72]); for (var i = 0; i < 5; i++) { var z = 0.12 - i * 0.045, a = 0.06 + i * 0.20; q(V(0.58, 0.13, z - 0.045), V(0.86 - 0.03 * i, 0.17, z - 0.028 - Math.tan(a) * 0.27), V(0.86 - 0.03 * i, 0.17, z + 0.002 - Math.tan(a) * 0.27), V(0.58, 0.13, z), [0.20, 0.13, 0.09], [0.24, 0.17, 0.12]); } });
    two([-0.05, 0.01, -0.20], [-0.13, 0.01, -0.50], [0, 0.01, -0.455], [0.05, 0.01, -0.20], b, [0.6, 0.45, 0.32]); two([-0.05, 0.01, -0.20], [0, 0.01, -0.455], [0.13, 0.01, -0.50], [0.05, 0.01, -0.20], b, [0.6, 0.45, 0.32]); }
  // 帝国の旗の布：さおは x = 0。ゆれと、風のないときの垂れは up_view.js（uWv = 1 なびく … 0 に近いと垂れる）
  function hcloth(M) { var i, n = 14; for (i = 0; i < n; i++) { var a = i / n, b = (i + 1) / n, x0 = 0.035 + a * 1.15, x1 = 0.035 + b * 1.15, m = 1.92, j; for (j = 0; j < 3; j++) { var y0 = m + j * 0.2533, y1 = y0 + 0.2533, v0 = j / 3, v1 = (j + 1) / 3; M.quad([x0, y0, 0.004], [x1, y0, 0.004], [x1, y1, 0.004], [x0, y1, 0.004], 'hata', { uv: [a, v0, b, v1], n: [0, 0, 1] }); M.quad([x1, y0, -0.004], [x0, y0, -0.004], [x0, y1, -0.004], [x1, y1, -0.004], 'hata', { uv: [b, v0, a, v1], n: [0, 0, -1] }); } } }
  S.KITE = { hcloth: hcloth, body: body, wl: function (M) { wing(M, 1); }, wr: function (M) { wing(M, -1); }, tail: tail, eyes: eyes, tobi: tobi };

  // ---------- 凧のいまの形 → 行列 ----------
  function mul(a, b, o) { for (var c = 0; c < 4; c++) for (var r = 0; r < 4; r++) o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3]; return o; }
  // 向き yaw・機首 pit（正 = 下げ）・かたむき lean（正 = 右へ）→ 行列。kv.js の K.place と同じ順
  S.mat = function (o, x, y, z, yaw, pit, lean, k) { var cy = C5(yaw), sy = S5(yaw), cp = C5(pit), sp = S5(pit), cr = C5(lean), sr = S5(lean); k = k || 1; o[0] = (cy * cr + sy * sp * sr) * k; o[1] = cp * sr * k; o[2] = (-sy * cr + cy * sp * sr) * k; o[3] = 0; o[4] = (-cy * sr + sy * sp * cr) * k; o[5] = cp * cr * k; o[6] = (sy * sr + cy * sp * cr) * k; o[7] = 0; o[8] = sy * cp * k; o[9] = -sp * k; o[10] = cy * cp * k; o[11] = 0; o[12] = x; o[13] = y; o[14] = z; o[15] = 1; return o; };
  S.pt = function (m, p) { return [m[0] * p[0] + m[4] * p[1] + m[8] * p[2] + m[12], m[1] * p[0] + m[5] * p[1] + m[9] * p[2] + m[13], m[2] * p[0] + m[6] * p[1] + m[10] * p[2] + m[14]]; };
  S.mul = mul;
})(typeof window !== 'undefined' ? window : globalThis);

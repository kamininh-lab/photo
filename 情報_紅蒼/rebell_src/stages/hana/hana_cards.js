// ===== hana_cards.js =====
// 花札 48 枚と裏の絵。通常は新しい細密画、読込失敗時とNodeでは下記のドット絵を使用。
//   松に鶴・芒に月・桜に幕・裏の 4 枚は、ユーザーの絵（HANA_ART.cards。232x332）をそのまま使う。
//   残りの 45 枚は、ここでドットを打って描く（内がわ 96x144 のドット → 2 倍に拡大。わくは、ユーザーの札のわくを借りる）。
//   図柄は、昔からの花札の題材（月ごとの草木・短冊・生きものと道具）をもとに、私が描いた（特定のメーカーの札は写していない）。
//   raster(id) は画面に依らない（Node でも動く。rebell_src/dev/hana_cards_dump.js で一覧にして目で見る）。
var HanaCards = (function () {
  'use strict';
  var LW = 116, LH = 166, IX = 10, IY = 11, IW = 96, IH = 144;      // ドットでの大きさ。内がわ（絵）は (10, 11) から 96x144
  var W = 232, H = 332;                                              // 札 1 枚の大きさ（ユーザーの札と同じ）
  var C = { cream: 0xf6e2c8, black: 0x14100d, red: 0xc8302c, red2: 0x8a1c22, pink: 0xf4a8b8, pink2: 0xd85c7c, green: 0x4f7a3a, green2: 0x2c4f26, green3: 0x8fb060,
    brown: 0x6a4428, brown2: 0x3a2416, gold: 0xf2c44a, gold2: 0xc0862a, purple: 0x7848a8, purple2: 0x482a74, lilac: 0xb890dc, blue: 0x3c5cb0, blue2: 0x22387a, sky: 0x7c9ad8,
    white: 0xf8f4ec, grey: 0x9c958c, yellow: 0xf2d23c, orange: 0xe07a28, skin: 0xf0c8a0, olive: 0x7c8c2e, tan: 0xb07c44, navy: 0x1c2444, wood: 0xb48a52 };

  // ---------------------------------------------------------------- ドットを打つ道具
  function Buf(bg) { this.d = new Int32Array(IW * IH); this.d.fill(bg); this.flip = false; this.ox = 0; this.oy = 0; }
  var B = Buf.prototype;
  B.px = function (x, y, c) { x = Math.round(x) + this.ox; y = Math.round(y) + this.oy; if (this.flip) x = IW - 1 - x; if (x < 0 || y < 0 || x >= IW || y >= IH) return; this.d[y * IW + x] = c; };
  B.rect = function (x, y, w, h, c) { var i, j; for (j = 0; j < h; j++) for (i = 0; i < w; i++) this.px(x + i, y + j, c); };
  B.ell = function (cx, cy, rx, ry, c) { var x0 = Math.floor(cx - rx), x1 = Math.ceil(cx + rx), y0 = Math.floor(cy - ry), y1 = Math.ceil(cy + ry), x, y, dx, dy;
    for (y = y0; y <= y1; y++) for (x = x0; x <= x1; x++) { dx = (x - cx) / (rx + 0.35); dy = (y - cy) / (ry + 0.35); if (dx * dx + dy * dy <= 1) this.px(x, y, c); } };
  B.disc = function (cx, cy, r, c) { this.ell(cx, cy, r, r, c); };
  B.line = function (x0, y0, x1, y1, c, t) { var n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)))), r = ((t || 1) - 1) / 2, i, x, y;
    for (i = 0; i <= n; i++) { x = x0 + (x1 - x0) * i / n; y = y0 + (y1 - y0) * i / n; if (r <= 0) this.px(x, y, c); else this.ell(x, y, r, r, c); } };
  function qpt(q, s) { return [(1 - s) * (1 - s) * q[0] + 2 * (1 - s) * s * q[2] + s * s * q[4], (1 - s) * (1 - s) * q[1] + 2 * (1 - s) * s * q[3] + s * s * q[5]]; }
  B.curve = function (x0, y0, cx, cy, x1, y1, c, t) { var q = [x0, y0, cx, cy, x1, y1], p = [x0, y0], i, n; for (i = 1; i <= 16; i++) { n = qpt(q, i / 16); this.line(p[0], p[1], n[0], n[1], c, t); p = n; } };
  B.poly = function (p, c) { var ys = p.map(function (q) { return q[1]; }), y0 = Math.floor(Math.min.apply(null, ys)), y1 = Math.ceil(Math.max.apply(null, ys)), y, i, j, k, xs, a, e;
    for (y = y0; y <= y1; y++) { xs = [];
      for (i = 0, j = p.length - 1; i < p.length; j = i++) { a = p[i]; e = p[j]; if ((a[1] <= y + 0.5) !== (e[1] <= y + 0.5)) xs.push(a[0] + (y + 0.5 - a[1]) * (e[0] - a[0]) / (e[1] - a[1])); }
      xs.sort(function (q, w) { return q - w; });
      for (k = 0; k + 1 < xs.length; k += 2) for (i = Math.round(xs[k]); i <= Math.round(xs[k + 1]); i++) this.px(i, y, c); } };

  function flower5(b, x, y, r, c1, c2) { var i, a; for (i = 0; i < 5; i++) { a = -Math.PI / 2 + i * Math.PI * 2 / 5; b.disc(x + Math.cos(a) * r * 0.62, y + Math.sin(a) * r * 0.62, r * 0.5, c1); } b.disc(x, y, r * 0.3, c2); }
  function leaf(b, x, y, len, ang, wid, c, c2) { var dx = Math.cos(ang), dy = Math.sin(ang), nx = -dy, ny = dx;
    b.poly([[x, y], [x + dx * len * 0.5 + nx * wid, y + dy * len * 0.5 + ny * wid], [x + dx * len, y + dy * len], [x + dx * len * 0.5 - nx * wid, y + dy * len * 0.5 - ny * wid]], c);
    if (c2 !== undefined) b.line(x, y, x + dx * len * 0.9, y + dy * len * 0.9, c2, 1); }

  // ---------------------------------------------------------------- 月ごとの草木
  function fan(b, cx, cy, r) { var x, y, i, a;      // 松の葉のかたまり（半円の扇）
    for (y = -r; y <= 0; y++) for (x = -r; x <= r; x++) if (x * x + y * y <= r * r) b.px(cx + x, cy + y, C.green2);
    for (i = 0; i <= 8; i++) { a = Math.PI + i * Math.PI / 8; b.line(cx, cy, cx + Math.cos(a) * (r - 1), cy + Math.sin(a) * (r - 1), C.green, 1); }
    for (i = 0; i < 8; i++) { a = Math.PI + (i + 0.5) * Math.PI / 8; b.px(cx + Math.cos(a) * r, cy + Math.sin(a) * r, C.green3); }
    b.line(cx - r, cy + 1, cx + r, cy + 1, C.brown2, 1); }
  function pine(b) {
    b.curve(26, 144, 36, 112, 54, 98, C.brown, 5); b.curve(54, 98, 68, 92, 82, 74, C.brown, 4); b.curve(40, 118, 30, 96, 22, 84, C.brown2, 3); b.curve(54, 98, 50, 76, 50, 56, C.brown2, 2);
    fan(b, 24, 84, 20); fan(b, 76, 76, 20); fan(b, 50, 54, 18); fan(b, 22, 40, 15); fan(b, 74, 32, 15); fan(b, 64, 128, 16); fan(b, 14, 126, 12);
  }
  function plum(b) {
    b.line(10, 144, 30, 106, C.brown2, 5); b.line(30, 106, 24, 74, C.brown2, 4); b.line(24, 74, 50, 46, C.brown2, 3); b.line(50, 46, 46, 14, C.brown2, 2);
    b.line(30, 106, 62, 96, C.brown2, 3); b.line(62, 96, 84, 68, C.brown2, 2); b.line(50, 46, 76, 36, C.brown2, 2);
    [[50, 44, 8], [22, 72, 8], [64, 98, 8], [84, 66, 7], [44, 16, 7], [76, 34, 7], [14, 110, 6], [38, 90, 6]].forEach(function (q) { flower5(b, q[0], q[1], q[2], C.red, C.yellow); });
    [[60, 22], [88, 50], [12, 56], [76, 114], [34, 34], [86, 96]].forEach(function (q) { b.disc(q[0], q[1], 2.5, C.red2); });
  }
  function cherry(b) {
    b.line(92, 144, 70, 104, C.brown2, 5); b.line(70, 104, 76, 64, C.brown2, 4); b.line(76, 64, 52, 34, C.brown2, 3); b.line(70, 104, 36, 84, C.brown2, 3); b.line(36, 84, 16, 50, C.brown2, 2); b.line(52, 34, 30, 14, C.brown2, 2);
    var p = [[16, 48], [30, 14], [52, 32], [76, 62], [36, 84], [60, 12], [84, 30], [10, 22], [44, 56], [22, 72], [64, 46], [86, 84], [50, 100], [14, 100], [78, 14], [34, 36], [58, 76], [26, 118]], i;
    for (i = 0; i < p.length; i++) flower5(b, p[i][0], p[i][1], i % 3 ? 8 : 7, i % 4 === 1 ? C.pink2 : C.pink, i % 4 === 1 ? C.pink : C.red);
  }
  function wisteria(b, ls) { ls = ls || 1;
    b.curve(0, 10, 48, 28, 96, 8, C.green2, 3);
    [[10, 12, 2.6], [30, 19, 0.5], [52, 21, 2.6], [72, 17, 0.5], [90, 10, 2.6]].forEach(function (q) { leaf(b, q[0], q[1], 12, q[2], 3, C.green, C.green3); });
    [[14, 14, 70], [32, 20, 100], [50, 22, 80], [68, 19, 108], [86, 12, 64]].forEach(function (q) { var y, r, n = 0;
      b.line(q[0], q[1], q[0], q[1] + 8, C.green2, 1);
      for (y = q[1] + 8; y < q[1] + q[2] * ls; y += 5) { r = 5.2 - 3.4 * (y - q[1]) / (q[2] * ls); b.disc(q[0] - r * 0.7, y, r, n % 2 ? C.purple : C.lilac); b.disc(q[0] + r * 0.7, y + 2, r, n % 2 ? C.lilac : C.purple); n++; } });
  }
  function irisFlower(b, x, y) { b.line(x, y + 8, x, y + 22, C.green2, 2); b.ell(x - 8, y + 4, 7, 4, C.purple2); b.ell(x + 8, y + 4, 7, 4, C.purple2); b.ell(x, y + 8, 5, 6, C.purple); b.ell(x, y - 4, 4, 8, C.purple); b.ell(x, y - 5, 2, 5, C.lilac);
    b.line(x, y + 4, x, y + 10, C.yellow, 1); b.px(x - 8, y + 4, C.yellow); b.px(x + 8, y + 4, C.yellow); }
  function iris(b) {
    [[10, 60, -4], [24, 30, 3], [38, 76, -2], [52, 44, 4], [66, 66, -3], [80, 36, 2], [90, 84, 3]].forEach(function (q, k) { b.poly([[q[0] - 4, 144], [q[0] + q[2], q[1]], [q[0] + 4, 144]], k % 2 ? C.green : C.green2); });
    [[28, 26], [58, 42], [82, 30], [14, 58]].forEach(function (q) { irisFlower(b, q[0], q[1]); });
  }
  function peonyFlower(b, x, y, r) { var i, a; b.disc(x, y, r, C.red2); for (i = 0; i < 9; i++) { a = i * Math.PI * 2 / 9; b.disc(x + Math.cos(a) * r * 0.66, y + Math.sin(a) * r * 0.66, r * 0.36, C.red); }
    for (i = 0; i < 6; i++) { a = 0.5 + i * Math.PI * 2 / 6; b.disc(x + Math.cos(a) * r * 0.34, y + Math.sin(a) * r * 0.34, r * 0.26, C.pink2); } b.disc(x, y, r * 0.2, C.yellow); }
  function peony(b) {
    [[18, 78, 2.2], [54, 70, 0.4], [30, 96, 2.8], [80, 60, -0.6], [86, 128, 0.3], [40, 132, 2.9], [62, 30, -1.0], [8, 30, 1.2]].forEach(function (q) { leaf(b, q[0], q[1], 26, q[2], 8, C.green, C.green2); });
    peonyFlower(b, 34, 46, 24); peonyFlower(b, 64, 104, 21);
  }
  function clover(b) {
    [[48, 144, 18, 92, 6, 40], [48, 144, 48, 84, 66, 18], [48, 144, 78, 104, 92, 58], [48, 144, 30, 110, 34, 54], [48, 144, 70, 120, 88, 104]].forEach(function (q, k) { var i, p, side;
      b.curve(q[0], q[1], q[2], q[3], q[4], q[5], C.green2, 2);
      for (i = 2; i <= 12; i++) { p = qpt(q, i / 12); side = (i + k) % 2 ? 4 : -4; b.ell(p[0] + side, p[1] - 1, 3, 2, C.green);
        if (i % 2 === 0) { b.disc(p[0] - side, p[1] - 2, 2.2, C.red); b.px(p[0] - side, p[1] - 3, C.pink); } else b.disc(p[0] - side * 0.6, p[1] + 2, 1.6, C.pink2); } });
  }
  function pampas(b) {      // 地は黒、穂は金（ユーザーの「芒に月」に合わせる）。下に、暗い丘
    b.poly([[0, 144], [0, 126], [28, 118], [58, 126], [96, 114], [96, 144]], 0x3a2a10); b.line(0, 126, 28, 118, C.gold2, 1); b.line(28, 118, 58, 126, C.gold2, 1); b.line(58, 126, 96, 114, C.gold2, 1);
    [[18, 144, 8, 70, 30, 26], [32, 144, 44, 80, 18, 50], [48, 144, 54, 70, 74, 18], [60, 144, 82, 90, 92, 44], [74, 144, 70, 100, 90, 80], [8, 144, 2, 110, 12, 82], [40, 144, 34, 96, 50, 60], [84, 144, 92, 120, 80, 104]].forEach(function (q) {
      var i, s, p, o = [q[0], q[1]], dx, dy, l, len;
      for (i = 1; i <= 32; i++) { s = i / 32; p = qpt(q, s); b.line(o[0], o[1], p[0], p[1], s > 0.45 ? C.gold : C.gold2, s > 0.45 ? 2 : 1);
        if (s > 0.4) { dx = p[0] - o[0]; dy = p[1] - o[1]; l = Math.sqrt(dx * dx + dy * dy) || 1; dx /= l; dy /= l; len = 7 * (1 - Math.abs(s - 0.72) * 2.4);
          if (len > 1) { b.line(p[0], p[1], p[0] - dy * len + dx * 3, p[1] + dx * len + dy * 3, C.gold, 1); b.line(p[0], p[1], p[0] + dy * len + dx * 3, p[1] - dx * len + dy * 3, C.gold2, 1); } }
        o = p; } });
  }
  function mum(b, x, y, r) { var i, a; for (i = 0; i < 16; i++) { a = i * Math.PI / 8; b.line(x, y, x + Math.cos(a) * r, y + Math.sin(a) * r, i % 2 ? C.yellow : C.gold, 3); }
    for (i = 0; i < 16; i++) { a = (i + 0.5) * Math.PI / 8; b.line(x, y, x + Math.cos(a) * r * 0.62, y + Math.sin(a) * r * 0.62, C.orange, 1); } b.disc(x, y, r * 0.22, C.orange); }
  function chrys(b) {
    b.line(34, 62, 30, 144, C.green2, 2); b.line(64, 112, 60, 144, C.green2, 2); b.line(74, 44, 66, 96, C.green2, 2);
    [[20, 92, 2.6], [44, 84, 0.5], [16, 120, 2.9], [48, 128, 0.2], [80, 78, -0.2], [84, 132, 0.4], [52, 58, -0.5]].forEach(function (q) { leaf(b, q[0], q[1], 18, q[2], 7, C.green, C.green2); });
    mum(b, 32, 42, 22); mum(b, 64, 102, 19); mum(b, 76, 34, 11);
  }
  function mapleLeaf(b, x, y, r, c, rot) { var p = [], i, a, rr; rot = rot || 0;
    for (i = 0; i < 7; i++) { a = rot - Math.PI / 2 + (i - 3) * 0.66; rr = r * (1 - Math.abs(i - 3) * 0.13); p.push([x + Math.cos(a) * rr, y + Math.sin(a) * rr]); if (i < 6) { a += 0.33; p.push([x + Math.cos(a) * r * 0.42, y + Math.sin(a) * r * 0.42]); } }
    p.push([x + Math.cos(rot + Math.PI / 2) * r * 0.2, y + Math.sin(rot + Math.PI / 2) * r * 0.2]); b.poly(p, c);
    b.line(x, y, x + Math.cos(rot + Math.PI / 2) * r * 0.6, y + Math.sin(rot + Math.PI / 2) * r * 0.6, C.brown2, 1); }
  function maple(b) {
    b.line(0, 6, 40, 30, C.brown2, 4); b.line(40, 30, 70, 70, C.brown2, 3); b.line(70, 70, 60, 120, C.brown2, 2); b.line(40, 30, 78, 22, C.brown2, 2); b.line(52, 48, 24, 84, C.brown2, 2);
    [[22, 34, 13, 0, 0.3], [58, 18, 12, 1, -0.4], [82, 40, 13, 0, 0.8], [38, 62, 13, 2, 3.4], [72, 84, 14, 0, 2.6], [20, 98, 13, 1, 3.0], [52, 116, 13, 0, 0.2], [84, 122, 12, 2, 3.6], [14, 64, 9, 1, 1.0]]
      .forEach(function (q) { mapleLeaf(b, q[0], q[1], q[2], [C.red, C.orange, C.red2][q[3]], q[4]); });
  }
  function willow(b) {
    b.curve(4, 144, 14, 80, 2, 0, C.brown, 5); b.curve(6, 60, 30, 30, 60, 4, C.brown2, 2);
    [[14, 0, 96], [24, 0, 120], [34, 0, 84], [44, 0, 110], [54, 0, 92], [64, 0, 126], [74, 0, 80], [84, 0, 104], [92, 0, 70]].forEach(function (q, k) { var y, x, s;
      for (y = q[1]; y < q[2]; y++) { x = q[0] + Math.sin((y + k * 7) / 9) * 2.2; b.px(x, y, C.green2); if (y % 5 === 0) { s = y % 10 ? 3 : -3; b.line(x, y, x + s, y + 3, C.green, 1); b.px(x + s, y + 3, C.green3); } } });
  }
  function kiri(b) {
    [[24, 122, 22], [72, 122, 22], [48, 108, 24]].forEach(function (q, k) { var i, a, c = k === 2 ? C.green : C.green2; b.disc(q[0], q[1], q[2], c); b.poly([[q[0] - q[2], q[1]], [q[0], q[1] + q[2] + 8], [q[0] + q[2], q[1]]], c);
      for (i = -2; i <= 2; i++) { a = Math.PI / 2 + i * 0.5; b.line(q[0], q[1] - q[2] * 0.5, q[0] + Math.cos(a) * q[2], q[1] - q[2] * 0.5 + Math.sin(a) * q[2] * 1.3, C.green3, 1); } });
    [[48, 86, 48, 14], [44, 90, 20, 36], [52, 90, 76, 36]].forEach(function (q) { var i, s, x, y; b.line(q[0], q[1], q[2], q[3], C.brown, 2);
      for (i = 0; i <= 6; i++) { s = i / 6; x = q[0] + (q[2] - q[0]) * s; y = q[1] + (q[3] - q[1]) * s; b.ell(x - 5, y, 4, 3, C.purple); b.ell(x + 5, y - 2, 4, 3, C.purple2); b.px(x - 6, y - 1, C.lilac); b.px(x + 4, y - 3, C.lilac); }
      b.disc(q[2], q[3] - 3, 3, C.lilac); });
  }
  var PLANT = [pine, plum, cherry, wisteria, iris, peony, clover, pampas, chrys, maple, willow, kiri];

  // ---------------------------------------------------------------- 短冊
  function tanzaku(b, kind) { var c = kind === 'ao' ? C.blue : C.red, d = kind === 'ao' ? C.blue2 : C.red2, i;
    b.poly([[38, 30], [58, 28], [58, 114], [38, 116]], C.black); b.poly([[40, 32], [56, 30], [56, 112], [40, 114]], c); b.line(40, 32, 40, 114, d, 1); b.line(56, 30, 56, 112, d, 1);
    if (kind === 'aka') for (i = 0; i < 5; i++) { b.line(45, 43 + i * 13, 51, 41 + i * 13, C.black, 1); b.line(48, 41 + i * 13, 47, 49 + i * 13, C.black, 1); b.px(50, 47 + i * 13, C.black); } }      // 赤短は、字のような印つき

  // ---------------------------------------------------------------- 生きものと道具
  function warbler(b, x, y) { b.poly([[x - 9, y - 1], [x - 22, y + 5], [x - 21, y - 1], [x - 10, y - 4]], C.olive); b.ell(x, y, 11, 6, C.olive); b.ell(x + 1, y + 3, 8, 3, 0xd8d27a); b.disc(x + 10, y - 5, 5, C.olive);
    b.px(x + 12, y - 6, C.black); b.line(x + 14, y - 5, x + 18, y - 4, C.orange, 1); b.line(x - 2, y + 6, x - 3, y + 10, C.brown2, 1); b.line(x + 3, y + 6, x + 3, y + 10, C.brown2, 1); b.line(x - 6, y - 2, x + 2, y - 3, C.green2, 1); }
  function cuckoo(b) { b.disc(68, 30, 17, C.red); b.disc(61, 24, 15, C.cream);      // 赤い三日月
    var x = 36, y = 44; b.poly([[x - 2, y - 2], [x - 16, y - 20], [x + 6, y - 6]], C.navy); b.poly([[x + 2, y + 2], [x + 20, y + 14], [x + 8, y - 2]], 0x3a4468); b.ell(x, y, 10, 5, C.navy); b.ell(x - 1, y + 2, 7, 2, C.grey);
    b.disc(x - 10, y - 4, 4, C.navy); b.line(x - 14, y - 5, x - 18, y - 6, C.orange, 1); b.px(x - 11, y - 5, C.white); b.poly([[x + 8, y], [x + 22, y + 2], [x + 20, y + 6], [x + 8, y + 3]], C.navy); }
  function bridge(b) { var seg = [[0, 124, 36, 106], [28, 112, 64, 94], [56, 100, 96, 80]];
    seg.forEach(function (q) { var i; b.poly([[q[0], q[1]], [q[2], q[3]], [q[2], q[3] + 11], [q[0], q[1] + 11]], C.wood); b.line(q[0], q[1], q[2], q[3], C.brown2, 1); b.line(q[0], q[1] + 11, q[2], q[3] + 11, C.brown2, 1);
      for (i = 1; i < 6; i++) b.line(q[0] + (q[2] - q[0]) * i / 6, q[1] + (q[3] - q[1]) * i / 6, q[0] + (q[2] - q[0]) * i / 6, q[1] + (q[3] - q[1]) * i / 6 + 10, C.brown, 1); });
    [[30, 110], [60, 98], [4, 126], [90, 86]].forEach(function (q) { b.rect(q[0], q[1] + 8, 3, 12, C.brown2); });
    [[6, 138, 30], [40, 132, 26], [66, 124, 24]].forEach(function (q) { b.line(q[0], q[1], q[0] + q[2], q[1], C.blue, 1); b.line(q[0] + 6, q[1] + 4, q[0] + q[2] - 4, q[1] + 4, C.sky, 1); }); }
  function butterfly(b, x, y, s, c1, c2) { b.disc(x - 6 * s, y - 4 * s, 6 * s, c1); b.disc(x + 6 * s, y - 4 * s, 6 * s, c1); b.disc(x - 5 * s, y + 5 * s, 4 * s, c2); b.disc(x + 5 * s, y + 5 * s, 4 * s, c2);
    b.disc(x - 7 * s, y - 5 * s, 2 * s, C.black); b.disc(x + 7 * s, y - 5 * s, 2 * s, C.black); b.px(x - 5 * s, y + 5 * s, C.white); b.px(x + 5 * s, y + 5 * s, C.white);
    b.line(x, y - 6 * s, x, y + 7 * s, C.black, 2); b.line(x, y - 6 * s, x - 4 * s, y - 12 * s, C.black, 1); b.line(x, y - 6 * s, x + 4 * s, y - 12 * s, C.black, 1); }
  function boar(b, x, y) { var body = 0x7a5434, dark = C.brown2, i; b.rect(x - 16, y + 8, 5, 12, dark); b.rect(x - 6, y + 9, 5, 11, dark); b.rect(x + 8, y + 9, 5, 11, dark); b.rect(x + 17, y + 8, 5, 12, dark);
    b.ell(x, y, 26, 14, body); b.ell(x - 2, y - 7, 22, 7, dark); b.ell(x + 26, y + 3, 12, 10, body); b.ell(x + 37, y + 7, 5, 4, 0xa88058); b.px(x + 40, y + 7, dark); b.px(x + 38, y + 6, dark);
    b.poly([[x + 20, y - 8], [x + 24, y - 15], [x + 28, y - 7]], dark); b.px(x + 29, y, C.black); b.px(x + 30, y, C.black); b.line(x + 33, y + 10, x + 36, y + 6, C.white, 1); b.curve(x - 26, y - 2, x - 32, y - 8, x - 29, y - 12, dark, 1);
    for (i = 0; i < 6; i++) b.line(x - 18 + i * 7, y - 13, x - 16 + i * 7, y - 17, dark, 1); }
  function goose(b, x, y, s) { var c = 0xf0e4c4, d = C.gold2;
    b.poly([[x - 2 * s, y], [x - 12 * s, y - 12 * s], [x - 6 * s, y - s]], c); b.poly([[x + 2 * s, y], [x + 12 * s, y - 10 * s], [x + 7 * s, y + s]], c);
    b.line(x - 12 * s, y - 12 * s, x - 9 * s, y - 6 * s, d, 1); b.line(x + 12 * s, y - 10 * s, x + 9 * s, y - 4 * s, d, 1);
    b.ell(x, y + s, 7 * s, 3 * s, c); b.line(x - 5 * s, y + s, x - 14 * s, y + 4 * s, c, 2); b.disc(x - 15 * s, y + 4 * s, 2, c); b.line(x - 17 * s, y + 4 * s, x - 20 * s, y + 5 * s, C.orange, 1); b.px(x - 15 * s, y + 3 * s, C.black);
    b.poly([[x + 6 * s, y], [x + 11 * s, y + 2 * s], [x + 6 * s, y + 3 * s]], d); }
  function cup(b, x, y) { var i; b.poly([[x - 23, y - 1], [x + 23, y - 1], [x + 15, y + 15], [x + 7, y + 19], [x - 7, y + 19], [x - 15, y + 15]], C.black);
    b.poly([[x - 22, y], [x + 22, y], [x + 14, y + 14], [x + 6, y + 18], [x - 6, y + 18], [x - 14, y + 14]], C.red); b.ell(x, y, 22, 4, C.red2); b.ell(x, y, 19, 2.4, 0xd84a3a);
    for (i = -22; i <= 22; i++) if (Math.abs(i) > 19 || i % 3 === 0) b.px(x + i, y - 4 + Math.round(Math.abs(i) / 8), C.gold);
    b.poly([[x - 6, y + 18], [x + 6, y + 18], [x + 9, y + 25], [x - 9, y + 25]], C.red2); b.line(x - 9, y + 25, x + 9, y + 25, C.gold, 1);
    b.line(x - 5, y + 6, x + 5, y + 6, C.gold, 1); b.line(x - 6, y + 9, x + 6, y + 9, C.gold, 1); b.line(x - 4, y + 12, x + 4, y + 12, C.gold, 1); b.line(x, y + 4, x, y + 15, C.gold, 1); b.line(x - 3, y + 15, x + 3, y + 15, C.gold, 1); }
  function deer(b, x, y) { var c = C.tan, d = C.brown2; b.rect(x - 14, y + 8, 3, 18, d); b.rect(x - 7, y + 9, 3, 17, d); b.rect(x + 8, y + 9, 3, 17, d); b.rect(x + 14, y + 8, 3, 18, d);
    b.ell(x, y, 20, 10, c); b.poly([[x + 10, y - 6], [x + 20, y - 26], [x + 26, y - 24], [x + 20, y + 2]], c); b.ell(x + 20, y - 28, 7, 5, c); b.ell(x + 13, y - 27, 4, 3, c);      // 顔は、うしろを向く
    b.px(x + 11, y - 27, d); b.px(x + 19, y - 30, C.black); b.poly([[x + 24, y - 31], [x + 29, y - 35], [x + 27, y - 28]], c);
    b.line(x + 21, y - 33, x + 19, y - 44, d, 1); b.line(x + 19, y - 40, x + 14, y - 46, d, 1); b.line(x + 20, y - 38, x + 25, y - 45, d, 1); b.line(x + 24, y - 33, x + 30, y - 42, d, 1); b.line(x + 28, y - 39, x + 33, y - 41, d, 1);
    [[-10, -3], [-3, 2], [4, -4], [10, 3], [-14, 3], [0, -6]].forEach(function (q) { b.px(x + q[0], y + q[1], C.white); b.px(x + q[0] + 1, y + q[1], C.white); }); b.ell(x - 20, y - 3, 3, 3, C.white); }
  function rainman(b) { var x = 48, y = 58, i, xx, yy;
    for (yy = -20; yy <= 0; yy++) for (xx = -24; xx <= 24; xx++) if (xx * xx / 576 + yy * yy / 400 <= 1) b.px(x + xx, y + yy, (Math.floor((xx + 24) / 8) % 2) ? 0xd8b050 : 0xc09038);      // 傘
    b.line(x - 24, y, x + 24, y, C.brown2, 1); b.line(x, y - 22, x, y - 20, C.brown2, 2); b.line(x + 6, y, x + 6, y + 40, C.brown2, 1);
    b.disc(x - 2, y + 8, 5, C.skin); b.poly([[x - 7, y + 4], [x + 3, y + 4], [x, y - 3], [x - 4, y - 3]], C.black); b.px(x, y + 8, C.black);      // 人
    b.poly([[x - 10, y + 14], [x + 8, y + 14], [x + 14, y + 54], [x - 16, y + 54]], C.blue2); b.poly([[x - 4, y + 14], [x + 2, y + 14], [x + 1, y + 54], [x - 5, y + 54]], C.blue); b.line(x - 10, y + 30, x + 10, y + 30, C.gold2, 2);
    b.rect(x - 14, y + 55, 10, 3, C.black); b.rect(x + 2, y + 55, 10, 3, C.black); b.rect(x - 11, y + 58, 2, 3, C.black); b.rect(x + 5, y + 58, 2, 3, C.black);
    b.ell(82, 128, 6, 4, C.green3); b.disc(86, 124, 3, C.green3); b.px(87, 123, C.black); b.line(77, 130, 73, 134, C.green, 1); b.line(84, 132, 90, 136, C.green, 1);      // かえる
    for (i = 0; i < 3; i++) b.curve(56 + i * 4, 136 + i * 3, 70, 132 + i * 3, 96, 138 + i * 3, i % 2 ? C.sky : C.blue, 1); }
  function swallow(b, x, y) { b.poly([[x - 4, y - 2], [x - 26, y - 16], [x - 10, y + 2]], C.navy); b.poly([[x + 2, y + 2], [x + 12, y + 24], [x - 4, y + 4]], C.navy); b.ell(x, y, 11, 5, C.navy); b.ell(x + 2, y + 3, 7, 2, C.white);
    b.disc(x + 11, y - 3, 4, C.navy); b.disc(x + 12, y, 2, C.red); b.line(x + 14, y - 4, x + 18, y - 4, C.gold2, 1); b.px(x + 12, y - 4, C.white);
    b.line(x - 10, y, x - 28, y - 4, C.navy, 1); b.line(x - 10, y + 2, x - 27, y + 8, C.navy, 1); b.line(x - 10, y + 1, x - 18, y + 2, C.navy, 2); }
  function phoenix(b, x, y) { var i;
    [[-8, 4, -34, 20, -40, 52, C.red], [-6, 6, -22, 34, -18, 62, C.gold], [-4, 6, -8, 30, 2, 56, C.orange]].forEach(function (q) { b.curve(x + q[0], y + q[1], x + q[2], y + q[3], x + q[4], y + q[5], q[6], 3); b.disc(x + q[4], y + q[5], 4, q[6]); b.disc(x + q[4], y + q[5], 2, C.purple2); });
    b.poly([[x - 4, y - 2], [x - 34, y - 22], [x - 30, y - 6], [x - 20, y + 2]], C.red); b.poly([[x - 4, y - 2], [x - 28, y - 14], [x - 22, y - 2]], C.gold);
    b.poly([[x + 4, y - 2], [x + 34, y - 22], [x + 30, y - 6], [x + 20, y + 2]], C.red); b.poly([[x + 4, y - 2], [x + 28, y - 14], [x + 22, y - 2]], C.gold);
    b.ell(x, y, 10, 7, C.gold); b.ell(x, y + 2, 6, 4, C.orange); b.curve(x + 4, y - 4, x + 12, y - 12, x + 8, y - 20, C.gold, 3); b.disc(x + 8, y - 21, 4, C.gold); b.px(x + 9, y - 22, C.black); b.line(x + 11, y - 21, x + 16, y - 19, C.orange, 1);
    for (i = 0; i < 3; i++) b.line(x + 6 + i * 2, y - 25, x + 4 + i * 3, y - 31, C.red, 1); }
  function storm(b) { b.rect(0, 0, IW, 72, C.black); b.poly([[0, 70], [IW, 58], [IW, IH], [0, IH]], C.red2);      // 柳のカス: 雷と太鼓
    b.poly([[70, 0], [44, 44], [58, 44], [30, 100], [72, 36], [56, 36], [84, 0]], C.gold); b.poly([[72, 4], [52, 40], [62, 40], [44, 76], [66, 38], [58, 38], [78, 4]], C.yellow);
    b.disc(26, 116, 13, C.black); b.disc(26, 116, 10, C.red); b.disc(26, 116, 4, C.gold); b.line(70, 96, 92, 132, C.black, 2); b.line(80, 92, 60, 134, C.black, 2); }
  // ユーザーの絵が読めなかったときの代わり（松に鶴・桜に幕・芒に月・裏）
  function craneBird(b, x, y) { b.line(x - 2, y + 14, x - 4, y + 44, C.gold2, 2); b.line(x + 6, y + 14, x + 8, y + 44, C.gold2, 2); b.poly([[x - 16, y + 6], [x - 34, y + 24], [x - 22, y + 2]], C.black); b.ell(x, y + 2, 18, 12, C.white); b.ell(x - 10, y + 6, 10, 7, C.grey);
    b.curve(x + 10, y - 4, x + 22, y - 20, x + 10, y - 38, C.white, 4); b.curve(x + 11, y - 12, x + 20, y - 22, x + 11, y - 34, C.black, 2); b.disc(x + 9, y - 40, 4, C.white); b.rect(x + 6, y - 45, 6, 3, C.red); b.px(x + 10, y - 41, C.black); b.line(x + 12, y - 40, x + 24, y - 44, C.gold, 2); }
  function curtain(b) { var i; b.poly([[0, 78], [IW, 96], [IW, IH], [0, IH]], C.red); for (i = 0; i < 6; i++) b.line(6 + i * 17, 82 + i * 3, 2 + i * 17, IH, C.red2, 2); b.line(0, 78, IW, 96, C.gold, 2); b.line(0, 84, IW, 102, C.red2, 1);
    b.line(14, 82, 14, 110, C.gold, 2); b.disc(14, 112, 4, C.gold); b.line(11, 116, 11, 128, C.gold2, 1); b.line(14, 116, 14, 130, C.gold2, 1); b.line(17, 116, 17, 128, C.gold2, 1); }
  function backArt() { var b = new Buf(C.black), i, a; flower5(b, 48, 72, 26, C.red2, C.gold); flower5(b, 48, 72, 22, C.red, C.gold);
    for (i = 0; i < 5; i++) { a = -Math.PI / 2 + i * Math.PI * 2 / 5; b.line(48, 72, 48 + Math.cos(a) * 12, 72 + Math.sin(a) * 12, C.gold, 1); b.disc(48 + Math.cos(a) * 13, 72 + Math.sin(a) * 13, 1.5, C.gold); }
    for (i = 0; i < 3; i++) { b.curve(4, 20 + i * 6, 20, 6 + i * 6, 40, 20 + i * 6, C.gold2, 1); b.curve(56, 128 + i * 6, 76, 114 + i * 6, 92, 128 + i * 6, C.gold2, 1); }
    return b; }

  // ---------------------------------------------------------------- 1 枚ずつ
  var TAN = { 1: 'aka', 5: 'aka', 9: 'aka', 13: 'plain', 17: 'plain', 21: 'ao', 25: 'plain', 33: 'ao', 37: 'ao', 42: 'plain' };      // 短冊の札
  function art(id) {
    var m = Math.floor(id / 4), k = id % 4, b = new Buf(m === 7 ? C.black : C.cream);
    function plant(dy) { b.oy = dy || 0; PLANT[m](b); b.oy = 0; }
    switch (id) {
      case 0: b.disc(72, 24, 15, C.red); plant(44); craneBird(b, 44, 72); break;
      case 8: plant(); curtain(b); break;
      case 28: b.disc(60, 38, 24, C.gold); b.disc(54, 32, 5, C.gold2); b.disc(68, 46, 4, C.gold2); plant(); break;
      case 4: plant(); warbler(b, 44, 62); break;
      case 12: wisteria(b, 0.55); b.oy = 74; cuckoo(b); b.oy = 0; break;
      case 16: plant(); bridge(b); break;
      case 20: plant(); butterfly(b, 76, 34, 1.2, C.yellow, C.orange); butterfly(b, 20, 122, 0.9, C.white, C.yellow); break;
      case 24: plant(); boar(b, 40, 112); break;
      case 29: plant(); goose(b, 40, 26, 1.3); goose(b, 72, 46, 1.3); goose(b, 42, 68, 1.2); break;
      case 32: plant(); cup(b, 50, 64); break;
      case 36: plant(); deer(b, 40, 106); break;
      case 40: plant(); rainman(b); break;
      case 41: plant(); swallow(b, 56, 62); swallow(b, 34, 110); break;
      case 43: storm(b); break;
      case 44: plant(24); phoenix(b, 48, 36); break;
      case 47: b.rect(0, 100, IW, 44, C.gold); b.rect(0, 100, IW, 2, C.gold2); plant(); break;      // 桐のカスの 1 枚は、下が色ちがい
      default:
        if (TAN[id]) { plant(); tanzaku(b, TAN[id]); }
        else { b.flip = (k === 3 || id === 46); plant(); b.flip = false; }      // カスの 2 枚目は、左右を入れかえる
    }
    return b;
  }
  // 札 1 枚のドット絵（わくつき）。{ w, h, data: RGBA }
  function raster(id) {
    var b = id === 'back' ? backArt() : art(id), out = new Uint8ClampedArray(LW * LH * 4), x, y, c, o, ex, ey, edge;
    for (y = 0; y < LH; y++) for (x = 0; x < LW; x++) {
      ex = Math.min(x, LW - 1 - x); ey = Math.min(y, LH - 1 - y); edge = Math.min(ex, ey);
      if (x >= IX && x < IX + IW && y >= IY && y < IY + IH) c = b.d[(y - IY) * IW + (x - IX)];
      else c = edge < 4 ? C.black : edge < 7 ? (edge === 5 ? C.gold : C.gold2) : C.black;
      o = (y * LW + x) * 4; out[o] = c >> 16 & 255; out[o + 1] = c >> 8 & 255; out[o + 2] = c & 255; out[o + 3] = ex + ey < 2 ? 0 : 255;
    }
    return { w: LW, h: LH, data: out };
  }

  // ---------------------------------------------------------------- 画面で使う（ブラウザーだけ）
  var sheet = null, cache = {}, SLOT = { 0: 0, 28: 1, 8: 2, back: 3 };
  var deck=null;
  function init(img,faces) { sheet = img || null; deck=faces || null; cache = {}; }
  function fineCard(g,id){
    // 3か月（4列×3段）ずつを、春夏秋冬の順で田の字に配置。
    var sw=deck.naturalWidth/8, sh=deck.naturalHeight/6;
    var x=id%4+4*(Math.floor(id/12)%2),y=Math.floor(id%12/4)+3*Math.floor(id/24);
    g.imageSmoothingEnabled=true;
    g.fillStyle='#100e13';g.fillRect(2,0,W-4,H);g.fillRect(0,2,W,H-4);
    var foil=g.createLinearGradient(0,0,W,H);
    foil.addColorStop(0,'#b68a41');foil.addColorStop(.24,'#ffe8a0');foil.addColorStop(.48,'#a46424');foil.addColorStop(.75,'#ffdc85');foil.addColorStop(1,'#b88539');
    g.strokeStyle=foil;g.lineWidth=3;g.strokeRect(7,7,W-14,H-14);
    g.drawImage(deck,x*sw+4,y*sh+5,sw-8,sh-10,14,14,W-28,H-28);
    g.lineWidth=2;g.strokeRect(13,13,W-26,H-26);
    if(id===1 || id===5 || id===9){
      var poem=id===9?'みよしの':'あかよろし';
      g.save();g.translate(116,165);g.rotate(.186);
      g.font='bold 36px "Yu Mincho","Hiragino Mincho ProN",serif';g.textAlign='center';g.textBaseline='middle';
      g.fillStyle='#ffedbc'; g.shadowColor='#700d0b';g.shadowBlur=3;
      for(var i=0;i<poem.length;i++) g.fillText(poem[i],0,40*(i-(poem.length-1)/2));
      g.restore();
    }
  }
  function get(id) {
    if (cache[id]) return cache[id];
    var cv = document.createElement('canvas'), g, r, t; cv.width = W; cv.height = H; g = cv.getContext('2d'); g.imageSmoothingEnabled = false;
    if (deck && id!=='back') fineCard(g,id);
    else if (sheet && SLOT[id] !== undefined) g.drawImage(sheet, SLOT[id] * W, 0, W, H, 0, 0, W, H);
    else {
      r = raster(id); t = document.createElement('canvas'); t.width = r.w; t.height = r.h; t.getContext('2d').putImageData(new ImageData(r.data, r.w, r.h), 0, 0);
      if (sheet) { g.drawImage(sheet, 0, 0, W, H, 0, 0, W, H); g.drawImage(t, IX, IY, IW, IH, 20, 22, 192, 288); }      // ユーザーの札のわくを借りて、内がわだけ自分の絵
      else g.drawImage(t, 0, 0, W, H);
    }
    cache[id] = cv; return cv;
  }
  function back() { return get('back'); }

  return { W: W, H: H, raster: raster, init: init, get: get, back: back };
})();
if (typeof module !== 'undefined') module.exports = HanaCards;

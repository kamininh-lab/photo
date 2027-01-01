// 題字「名を呼ぶ城」。筆の運びを 1 画ずつ書いた物（字の形のデータは使わない）。k（0〜1）で、書いていく途中も描ける
//   TSURU.moji.draw(ctx, x, y, s, k, 色)  … 縦書き。x は中心、y は上、s は 1 字の大きさ（px）
//   TSURU.moji.seal(ctx, x, y, s) … 朱の印（鶴の丸ではなく、折り鶴）
(function (G) {
  'use strict';
  var T = G.TSURU = G.TSURU || {};
  // 1 字は 100×100。1 画 = [x, y, 筆の太さ] の並び
  var J = {
    名: [[[47, 4, 3], [44, 11, 8], [34, 25, 7], [18, 42, 1.4]], [[38, 20, 4], [52, 17, 6], [70, 13, 9], [75, 17, 10], [64, 36, 9], [45, 55, 7], [12, 75, 1]], [[34, 30, 3], [41, 37, 8], [49, 45, 5]], [[36, 57, 5], [38, 68, 8], [40, 82, 8], [42, 97, 5]], [[38, 61, 4], [54, 58, 6], [75, 53, 9], [80, 57, 10], [77, 73, 9], [73, 94, 6]], [[42, 91, 5], [56, 89, 6], [76, 87, 7]]],
    を: [[[20, 24, 3], [42, 22, 7], [74, 16, 5]], [[53, 3, 3], [49, 17, 8], [37, 38, 7], [17, 57, 2], [31, 45, 4], [46, 40, 7], [56, 48, 8], [57, 68, 4]], [[88, 34, 3], [68, 45, 8], [43, 60, 7], [31, 75, 7], [37, 90, 8], [58, 96, 8], [84, 92, 3]]],
    呼: [[[9, 28, 5], [11, 41, 8], [14, 64, 6]], [[10, 31, 4], [24, 28, 6], [36, 25, 8], [40, 29, 9], [38, 45, 8], [35, 62, 6]], [[14, 58, 5], [24, 57, 6], [36, 55, 6]], [[86, 4, 3], [76, 12, 9], [59, 20, 7], [43, 24, 1.5]], [[49, 32, 3], [55, 39, 8], [59, 47, 5]], [[92, 24, 3], [85, 34, 8], [75, 46, 2]], [[40, 59, 5], [60, 55, 7], [82, 51, 9], [98, 52, 5]], [[67, 24, 5], [69, 40, 9], [70, 63, 9], [69, 87, 10], [63, 99, 9], [49, 88, 1.2]]],
    ぶ: [[[42, 9, 3], [54, 15, 8], [60, 24, 7], [49, 33, 3]], [[49, 33, 3], [43, 43, 6], [52, 55, 8], [61, 70, 9], [54, 86, 9], [39, 88, 5], [31, 80, 1.4]], [[29, 50, 3], [22, 64, 8], [11, 79, 7], [21, 80, 1.4]], [[70, 50, 3], [82, 62, 8], [92, 79, 8]], [[76, 15, 3], [83, 24, 8], [86, 32, 4]], [[90, 8, 3], [97, 17, 8], [100, 25, 4]]],
    城: [[[3, 41, 4], [18, 37, 7], [36, 33, 5]], [[19, 15, 5], [22, 33, 9], [23, 56, 9], [23, 76, 6]], [[1, 84, 6], [18, 75, 8], [40, 61, 1.5]], [[39, 33, 5], [58, 29, 7], [80, 25, 8], [99, 25, 4]], [[46, 32, 5], [46, 52, 9], [42, 74, 8], [27, 99, 1]], [[47, 52, 5], [58, 49, 6], [67, 48, 8], [67, 64, 8], [62, 80, 8], [53, 74, 1.5]], [[63, 3, 5], [67, 26, 10], [75, 54, 10], [86, 79, 10], [98, 96, 10], [102, 76, 1.2]], [[90, 41, 3], [83, 59, 8], [68, 80, 5], [52, 95, 1]], [[80, 5, 3], [88, 11, 8], [93, 19, 5]]]
  }, SET = [['名', 0, 0, 1], ['を', -.10, 1.05, .70], ['呼', .03, 1.72, 1.02], ['ぶ', .12, 2.78, .72], ['城', -.02, 3.50, 1.26]], TALL = 4.80;
  function cr(p) { var o = [], n = p.length, i, k, j; for (i = 0; i < n - 1; i++) { var a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(n - 1, i + 2)]; for (k = 0; k < 16; k++) { var t = k / 16, q = []; for (j = 0; j < 3; j++) q.push(.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t * t * t)); o.push(q); } } o.push(p[n - 1].slice()); return o; }
  function rnd(s) { return function () { s = (s * 16807) % 2147483647; return s / 2147483647; }; }
  // 1 画を、いくつもの細い毛のすじで描く。はやく引いた所は、かすれる
  function stroke(c, p, X, Y, s, k, seed) {
    var d = cr(p), n = Math.max(2, Math.ceil(d.length * k)), R = rnd(seed), i, h, H = 15, u = s / 100, len = [0]; for (i = 1; i < d.length; i++) len[i] = len[i - 1] + Math.hypot(d[i][0] - d[i - 1][0], d[i][1] - d[i - 1][1]); var L = len[d.length - 1] || 1;
    function side(i, e) { var a = d[Math.max(0, i - 1)], b = d[Math.min(d.length - 1, i + 1)], x = b[0] - a[0], y = b[1] - a[1], l = Math.hypot(x, y) || 1, w = d[i][2] * .62 * e; return [X + (d[i][0] - y / l * w) * u, Y + (d[i][1] + x / l * w) * u]; }
    // 本体
    c.beginPath(); for (i = 0; i < n; i++) { var e = 1 + .10 * Math.sin(i * .9 + seed) * R(); var q = side(i, e); i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1]); } for (i = n - 1; i >= 0; i--) { q = side(i, -(1 + .10 * Math.sin(i * 1.3 + seed) * R())); c.lineTo(q[0], q[1]); } c.closePath(); c.fill();
    // 入りの、まるみ
    c.beginPath(); c.arc(X + d[0][0] * u, Y + d[0][1] * u, d[0][2] * .62 * u, 0, 7); c.fill();
    // かすれ：終わりのほうほど、毛のすじの分だけ抜く
    c.save(); c.globalCompositeOperation = 'destination-out'; for (h = 0; h < H; h++) { var o = (h + .5) / H * 2 - 1, a = .34 + .5 * R(), z = a + .16 + .40 * R(), on = false; if (R() < .35) continue; c.beginPath(); for (i = 0; i < n; i++) { var f = len[i] / L; if (f < a || f > z || d[i][2] < 3) { on = false; continue; } q = side(i, o * .96); on ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1]); on = true; } c.lineWidth = (.35 + .75 * R()) * u; c.lineCap = 'round'; c.globalAlpha = .35 + .5 * R(); c.stroke(); } c.restore();
  }
  T.moji = {
    tall: TALL, count: SET.reduce(function (n, q) { return n + J[q[0]].length; }, 0),
    draw: function (c, x, y, s, k, col) {
      var i, j, n = 0, all = T.moji.count, at = k * all; c.save(); c.fillStyle = c.strokeStyle = col || '#fff'; for (i = 0; i < SET.length; i++) { var q = SET[i], g = J[q[0]], w = s * q[3]; for (j = 0; j < g.length; j++, n++) { var f = at - n; if (f <= 0) { c.restore(); return; } stroke(c, g[j], x - w * .52 + q[1] * s, y + q[2] * s, w, Math.min(1, f), 7919 + i * 131 + j * 17); } } c.restore();
    },
    // 朱の印：四角の中に、白ぬきの折り鶴
    seal: function (c, x, y, s) {
      var R = rnd(77), i; c.save(); c.translate(x, y); c.rotate(-.04); c.fillStyle = '#c4301c'; c.beginPath(); var P = [[0, 0], [1, .02], [.99, 1], [.01, .98]]; for (i = 0; i < 4; i++) { var a = P[i], b = P[(i + 1) % 4], k; for (k = 0; k < 9; k++) { var t = k / 9, j = (R() - .5) * .035; c[i || k ? 'lineTo' : 'moveTo']((a[0] + (b[0] - a[0]) * t + j) * s, (a[1] + (b[1] - a[1]) * t + j) * s); } } c.closePath(); c.fill();
      c.fillStyle = '#fbeedb'; T.crane(c, s * .5, s * .56, s * .82, 0); c.globalCompositeOperation = 'destination-out'; for (i = 0; i < 26; i++) { c.globalAlpha = .5 * R(); c.beginPath(); c.arc(R() * s, R() * s, s * .02 * R(), 0, 7); c.fill(); } c.restore();
    }
  };
  // 折り鶴（横から見た形）。x,y 中心、s 幅。2 色目を渡すと、折り目のかげが付く
  T.crane = function (c, x, y, s, fold) {
    var F = c.fillStyle, q = [[1, [-.02, .10], [.26, .04], [.30, -.40]], [0, [.08, .20], [.18, .02], [.56, -.28]], [0, [-.08, .20], [-.17, .02], [-.46, -.25], [-.44, -.14]], [0, [-.47, -.26], [-.60, -.09], [-.42, -.12]], [0, [-.20, .06], [.21, .06], [.02, .32]], [0, [-.21, .08], [.16, .09], [-.10, -.48]]], i, j; for (i = 0; i < q.length; i++) { c.fillStyle = q[i][0] && fold ? fold : F; c.beginPath(); for (j = 1; j < q[i].length; j++) c[j > 1 ? 'lineTo' : 'moveTo'](x + q[i][j][0] * s, y + q[i][j][1] * s); c.closePath(); c.fill(); } c.fillStyle = F;
    if (s > 26) { c.save(); c.strokeStyle = 'rgba(40,20,40,.35)'; c.lineWidth = Math.max(.6, s * .012); c.beginPath(); c.moveTo(x - .10 * s, y - .48 * s); c.lineTo(x - .02 * s, y + .085 * s); c.moveTo(x - .20 * s, y + .07 * s); c.lineTo(x + .20 * s, y + .07 * s); c.moveTo(x + .02 * s, y + .07 * s); c.lineTo(x + .02 * s, y + .31 * s); c.stroke(); c.restore(); }
  };
})(typeof window !== 'undefined' ? window : globalThis);

// 画面の飾り：筆の線・墨の帯・和紙・千羽鶴を、読みこみのあいだに描いて作る（外の絵は使わない）
//   TSURU.deco() … CSS の --fude（灯の線の形）--band（字のうしろの墨）--washi（和紙）を入れる
//   TSURU.garland(cv, { cols, rows, top, big }) → { fit(), set(渡した数, 早送りか), n } … 千羽鶴。上から、夜の藍 → 朱 → 金 → 夜明けの白
(function (G) {
  'use strict';
  var T = G.TSURU = G.TSURU || {}, D = G.document;
  function canvas(w, h) { var c = D.createElement('canvas'); c.width = w; c.height = h; return c; }
  function rng(s) { return function () { s = (s * 16807) % 2147483647; return s / 2147483647; }; }
  function sm(a, b, x) { x = (x - a) / (b - a); x = x < 0 ? 0 : x > 1 ? 1 : x; return x * x * (3 - 2 * x); }
  function wave(r, n, step) { var k = [], i, o = new Float32Array(n); for (i = 0; i <= Math.ceil(n / step) + 2; i++) k.push(r()); for (i = 0; i < n; i++) { var u = i / step, j = Math.floor(u), f = u - j; f = f * f * (3 - 2 * f); o[i] = k[j] * (1 - f) + k[j + 1] * f; } return o; }
  // 筆で、左から右へ 1 本。o = { c 色, a 濃さ, l 左のはらい(px), r 右のかすれ(px), dry かすれはじめる所, edge 上下のゆれ, seed }
  function stroke(w, h, o) {
    var c = canvas(w, h), g = c.getContext('2d'), im = g.createImageData(w, h), d = im.data, r = rng(o.seed || 7), t = wave(r, w, 60), b = wave(r, w, 84), L = wave(r, h, 2.6), R = wave(r, h, 2.0), dr = wave(r, h, 1.15), al = wave(r, w, 26), x, y, i = 0;
    for (y = 0; y < h; y++) for (x = 0; x < w; x++, i += 4) {
      var v = (y + 0.5) / h, u = x / w, e = sm(t[x] * o.edge, t[x] * o.edge + 0.11, v) * (1 - sm(1 - b[x] * o.edge - 0.11, 1 - b[x] * o.edge, v)), a = e * sm(L[y] * o.l, L[y] * o.l + 5, x) * (1 - sm(w - R[y] * o.r - 10, w - R[y] * o.r, x)), k = Math.max(sm(o.dry, 1, u), o.both ? sm(1 - o.dry, 0, u) : 0);
      if (k > 0) a *= 1 - k * sm(0.62 - 0.5 * k, 0.78 - 0.4 * k, dr[y] * 0.8 + al[x] * 0.24); d[i] = o.c[0]; d[i + 1] = o.c[1]; d[i + 2] = o.c[2]; d[i + 3] = 255 * a * o.a;
    } g.putImageData(im, 0, 0); return c;
  }
  function washi() {
    var c = canvas(256, 256), g = c.getContext('2d'), r = rng(41), i, k; for (i = 0; i < 1500; i++) { g.fillStyle = r() < 0.5 ? 'rgba(90,60,30,.05)' : 'rgba(255,255,255,.10)'; g.fillRect(r() * 256, r() * 256, 1 + r() * 2, 1 + r() * 2); }
    g.lineCap = 'round'; for (i = 0; i < 90; i++) { var x = r() * 256, y = r() * 256, a = r() * 6.3, l = 10 + r() * 34, q = (r() - 0.5) * 1.6; g.strokeStyle = r() < 0.45 ? 'rgba(110,76,40,.13)' : 'rgba(255,252,240,.30)'; g.lineWidth = 0.5 + r() * 0.8; for (k = 0; k < 4; k++) { var ox = k & 1 ? -256 : 0, oy = k & 2 ? -256 : 0; g.beginPath(); g.moveTo(x + ox, y + oy); g.quadraticCurveTo(x + ox + Math.cos(a) * l * 0.5, y + oy + Math.sin(a) * l * 0.5, x + ox + Math.cos(a + q) * l, y + oy + Math.sin(a + q) * l); g.stroke(); } } return c;
  }
  T.deco = function () {
    var S = D.documentElement.style; function put(n, c) { S.setProperty(n, 'url(' + c.toDataURL('image/png') + ')'); }
    put('--fude', stroke(560, 44, { c: [255, 255, 255], a: 1, l: 9, r: 46, dry: 0.66, edge: 0.26, seed: 23 })); put('--band', stroke(900, 96, { c: [9, 8, 18], a: 0.84, l: 74, r: 96, dry: 0.74, edge: 0.20, seed: 77, both: 1 })); put('--washi', washi());
    // 送りの印（文が出そろったら光る折り鶴）。T.crane の大きさは、はしからはしまでの幅。体の色は fillStyle で決まる（決めないと黒になり、暗い幕の上で見えない）
    var n = D.getElementById('next'); if (n && T.crane) { var g = n.getContext('2d'); g.fillStyle = '#fff3da'; T.crane(g, 25, 27, 44, '#e3aa4c'); }
  };

  // ---- 千羽鶴 ----
  var SKY = [[88, 104, 214], [126, 98, 206], [196, 74, 132], [226, 74, 54], [246, 140, 84], [252, 200, 116], [255, 246, 226]];
  function sky(u, k) { var x = Math.min(0.9999, Math.max(0, u)) * (SKY.length - 1), i = Math.floor(x), f = x - i, a = SKY[i], b = SKY[i + 1]; return 'rgb(' + [0, 1, 2].map(function (j) { return Math.round(Math.min(255, (a[j] + (b[j] - a[j]) * f) * k)); }) + ')'; }
  function tiny(g, x, y, s, u, turn) { // 小さい折り鶴。明るい面と、かげの面
    g.save(); g.translate(x, y); g.scale(s * turn, s); g.fillStyle = sky(u, 0.72); g.beginPath(); g.moveTo(1, -0.74); g.lineTo(0.04, 0.02); g.lineTo(0.20, 0.50); g.closePath(); g.fill(); g.beginPath(); g.moveTo(0.86, 0.34); g.lineTo(0.12, 0.20); g.lineTo(0.10, 0.52); g.closePath(); g.fill();
    g.fillStyle = sky(u, 1.06); g.beginPath(); g.moveTo(-0.92, -0.80); g.lineTo(0.10, 0.10); g.lineTo(-0.16, 0.54); g.closePath(); g.fill(); g.beginPath(); g.moveTo(-1.0, 0.10); g.lineTo(-0.74, 0.02); g.lineTo(-0.10, 0.30); g.lineTo(0.02, 0.56); g.lineTo(-0.30, 0.50); g.closePath(); g.fill(); g.restore();
  }
  T.garland = function (cv, o) {
    var g = cv.getContext('2d'), C = o.cols, Rw = o.rows, A = { n: 0 }, w = 0, h = 0, ord = [], r = rng(o.seed || 5), i, j; for (i = 0; i < Rw; i++) { var L = []; for (j = 0; j < C; j++) L.push(j); for (j = C - 1; j > 0; j--) { var q = Math.floor(r() * (j + 1)), t = L[j]; L[j] = L[q]; L[q] = t; } ord.push(L); }
    function at(k) { var row = Math.floor(k / C), col = ord[row][k % C], cw = w / C, rh = (h - o.top) / Rw; return { x: (col + 0.5) * cw + Math.sin(row * 0.35 + col) * cw * 0.05, y: o.top + (row + 0.55) * rh + ((col * 7) % 5 - 2) * rh * 0.12, s: Math.min(cw * 0.56, rh * (o.big ? 0.72 : 0.92)), u: (row + 0.5) / Rw, col: col, row: row }; }
    function string(p) { g.strokeStyle = 'rgba(246,236,216,.20)'; g.lineWidth = Math.max(0.6, w / C * 0.05); g.beginPath(); g.moveTo(p.x, p.row ? p.y - (h - o.top) / Rw : 0); g.lineTo(p.x, p.y); g.stroke(); }
    A.at = at; A.fit = function () { var d = Math.min(2, G.devicePixelRatio || 1), W = Math.max(8, Math.round(cv.clientWidth * d)), H = Math.max(8, Math.round(cv.clientHeight * d)); if (W === w && H === h) return; w = cv.width = W; h = cv.height = H; var n = A.n; A.n = 0; A.set(n); };
    A.set = function (n) { n = Math.max(0, Math.min(C * Rw, n)); if (n < A.n) { g.clearRect(0, 0, w, h); A.n = 0; } if (w < 9) { A.n = 0; A.want = n; return; } for (var k = A.n; k < n; k++) { var p = at(k); string(p); tiny(g, p.x, p.y, p.s, p.u, (p.col + p.row) % 3 ? 1 : -1); } A.n = n; };
    return A;
  };
  T.sky = sky; T.tiny = tiny; T.stroke = stroke;
})(window);

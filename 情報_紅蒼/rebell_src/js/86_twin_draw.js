// 第4章の外伝「月が分かたれた夜」の絵（86_twin.js の R.Twin が呼ぶ。2026-12-13。中身は私の解釈）。
//   背景（480x270 の粗い絵）: 上に夜の空と海・二つの月（青が左 = 女神、紅が右 = 神。刻で満ち欠けし、夜喰みに喰われ、緒が切れると はなれていく）、
//     下に歩ける地面（浜／干瀬／集落／川／岬）。送りの輪・囲い石と縄・影・島の人・弾・海へ帰る光も、ここに描く。
//   人物（細かい層）: 女神 = 月詠 ルイのドット絵（REBELL_RUI）、神 = 帝王の若い姿のドット絵（REBELL_KOUGETSU）。光背・月の緒（紅と青の撚り糸）・石が留めている数も、細かい層に描く。
//   HUD（1920x1080）: 二人の体力・交錯ゲージ・刻・段の札・ひとこと・案内。はじまりの絵巻と、最後の「それから」の札も、ここで描く。
(function () {
  'use strict';
  var R = window.REBELL, G = R.game, I = R.input, PI = Math.PI, W = 480, H = 270, clamp = R.clamp || function (v, a, b) { return v < a ? a : v > b ? b : v; };
  var COL = { tsuku: '#8fd0ff', kou: '#ff6a8a' }, RGB = ['143,208,255', '255,106,138'], NAME = { tsuku: '月詠', kou: '紅月' }, OL = '#120a30', GOLD = '#ffe9a8', FOLKC = ['#e8d8b0', '#d8a0a0', '#a0c8d8', '#c8d8a0', '#d8c0e8', '#f0c890'];
  var MY = 40, MR = 13;      // 空の月の高さと大きさ（粗い絵の点）
  var cvLo = null, gLo = null, BG = {}, IMG = {}, ICON = {}, C = null;
  function hash(n) { n = (n | 0) * 374761393; n = (n ^ (n >>> 13)) * 1274126177; n = n ^ (n >>> 16); return ((n >>> 0) % 10007) / 10007; }
  function load(src) { var im = new Image(); im.src = src; return im; }
  function ready(im) { return im && im.complete && im.naturalWidth; }
  function rd(v) { return Math.round(v); }
  function setup() {
    var D;
    C = R.Twin.core;
    if (!cvLo) { cvLo = R.mk(W, H); gLo = cvLo.getContext('2d'); gLo.imageSmoothingEnabled = false; }
    D = window.REBELL_RUI; if (D && !IMG.tsuku) { IMG.tsuku = load(D.img); ICON.tsuku = load(D.pics.normal); ICON.tsukuSad = load(D.pics.sad); }
    D = window.REBELL_KOUGETSU; if (D && !IMG.kou) { IMG.kou = load(D.img); ICON.kou = load(D.pics.normal); ICON.kouCold = load(D.pics.cold); }
  }

  // ================================================================ 背景（段ごとに 1 度だけ描く）: 0 浜 / 1 干瀬 / 2 集落 / 3 川 / 4 岬
  //   2026-12-22 に描きこんだ（質感は 61_paint.js）。地面は、左が青い月、右が紅い月の色をうっすら受ける
  var NIGHTLEAF = ['#0c1a20', '#12262a', '#1a3634', '#264a3e', '#366048', '#5a8a5c'];
  function shade(g, x, y, rx, ry, a) { g.fillStyle = 'rgba(6,8,30,' + (a || 0.36) + ')'; g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, PI * 2); g.fill(); }
  function paintBg(act) {
    var cv = R.mk(W, H), g = cv.getContext('2d'), P = R.Paint, i, k, x, y, gr, rx, ry, Y0 = C.Y0 - 6, GH = H - Y0, t, L;
    function rock(px, py, w, h, pal, sd) { shade(g, px + 2, py, w * 0.52, h * 0.24); g.drawImage(P.boulder(w, h, pal, sd), rd(px - w / 2), rd(py - h * 0.82)); }
    function bush(px, py, w, h, sd) { shade(g, px, py, w * 0.44, 3.4); g.drawImage(P.bush(w, h, NIGHTLEAF, sd), rd(px - w / 2), rd(py - h + 3)); }
    // 空と海
    g.drawImage(P.bake(W, 70, P.ramp('#03041a', '#0a1240', 6).concat(P.ramp('#0f1a50', '#22357e', 5)), function (px, py) { return py / 69; }, 1.4), 0, 0);
    for (i = 0; i < 150; i++) { x = hash(i * 7 + act) * W; y = hash(i * 13 + 5) * 64; g.fillStyle = (i % 5 === 0 ? 'rgba(255,220,190,' : i % 5 === 1 ? 'rgba(180,220,255,' : 'rgba(255,255,255,') + (0.2 + 0.6 * hash(i * 3)) + ')'; g.fillRect(x | 0, y | 0, 1, 1); if (i % 22 === 0) { g.globalAlpha = 0.5; g.fillRect((x | 0) - 1, y | 0, 3, 1); g.fillRect(x | 0, (y | 0) - 1, 1, 3); g.globalAlpha = 1; } }
    for (i = 0; i < 460; i++) { x = 20 + hash(i * 17 + 3) * 440; y = 5 + (x - 20) * 0.1 + (hash(i * 29) - 0.5) * (14 + 10 * hash(i * 41)); k = P.vn(x, y, 32, 16, 7); if (k < 0.34) continue; g.fillStyle = (k > 0.66 ? 'rgba(214,206,255,' : 'rgba(170,190,255,') + (0.08 + 0.3 * (k - 0.34)) + ')'; g.fillRect(x | 0, y | 0, 1 + (i % 9 === 0 ? 1 : 0), 1); }      // 天の川
    g.drawImage(P.bake(W, Y0 - 70, P.ramp('#2c5ca4', '#0e2856', 6), function (px, py) { return py / (Y0 - 71) * 0.9 + (P.vn(px, py * 5, 16, 8, 5) - 0.5) * 0.5; }, 1), 0, 70);
    g.fillStyle = 'rgba(210,228,255,0.45)'; g.fillRect(0, 70, W, 1);
    [[14, 78, 7], [404, 66, 6], [120, 40, 3], [336, 34, 3]].forEach(function (q, n) { g.fillStyle = n < 2 ? '#14205a' : '#1c2c6c'; for (k = 0; k < q[1]; k++) { y = Math.sin(k / q[1] * PI) * q[2] * (0.8 + 0.3 * Math.sin(k * 0.21 + n)) + P.vn(k * 3, n * 30, 8, 8, 3) * 1.4; g.fillRect(q[0] + k, 71 - rd(y), 1, rd(y)); } });      // 沖の島かげ
    for (i = 0; i < 70; i++) { y = 72 + (hash(i * 11 + 2) * (Y0 - 74) | 0); g.fillStyle = 'rgba(190,215,255,' + (0.1 + 0.18 * hash(i)) + ')'; g.fillRect(hash(i * 5 + 1) * W | 0, y, 3 + (y - 70) * 0.4 + hash(i * 3) * 6 | 0, 1); }
    if (act === 0) {      // 浜: 月明かりの砂。風のすじ・ぬれた波うちぎわ・二柱の舟
      P.put(g, P.tex('sand', ['#545274', '#696786', '#827e98', '#9a95a8', '#b2acb6', '#ccc5c4'], { seed: 51, amp: 0.13 }), 0, Y0, W, GH);
      gr = g.createLinearGradient(0, Y0 + 40, 0, H); gr.addColorStop(0, 'rgba(255,240,220,0)'); gr.addColorStop(1, 'rgba(255,236,210,0.16)'); g.fillStyle = gr; g.fillRect(0, Y0, W, GH);
      P.inShape(g, P.tex('sand', ['#2a3462', '#364272', '#445082', '#546092', '#6a78a6', '#8a9ac4'], { seed: 52 }), W, GH, function (q) { q.beginPath(); q.moveTo(0, 0); q.lineTo(W, 0); for (k = W; k >= 0; k -= 8) q.lineTo(k, 13 + Math.sin(k * 0.031) * 3 + Math.sin(k * 0.083) * 1.6); q.fill(); }, 2, 0, Y0);
      for (i = 0; i < 60; i++) { k = i % 2; g.fillStyle = k ? 'rgba(255,130,160,0.34)' : 'rgba(170,216,255,0.42)'; y = Y0 + (hash(i * 7) * 13 | 0); g.fillRect((k ? 257 : 223) + (hash(i * 3) - 0.5) * (12 + (y - Y0) * 1.4) | 0, y, 2 + (hash(i) * 4 | 0), 1); }      // ぬれた砂に映る、二つの月
      P.foam(g, 0, W, Y0 + 1, 3, '#eef6ff', 5, 0.9);
      rock(60, 244, 26, 18, ['#22284a', '#343c60', '#4a5276', '#646c90', '#868eae', '#aab2cc'], 3); rock(412, 124, 20, 14, ['#22284a', '#343c60', '#4a5276', '#646c90', '#868eae', '#aab2cc'], 5); rock(228, 256, 16, 11, ['#22284a', '#343c60', '#4a5276', '#646c90', '#868eae', '#aab2cc'], 8); rock(440, 236, 34, 22, ['#22284a', '#343c60', '#4a5276', '#646c90', '#868eae', '#aab2cc'], 11);
      // 浜へ引きあげた舟
      shade(g, 46, 122, 26, 5, 0.4); for (x = 0; x < 50; x++) { k = Math.abs(x - 25) / 25; y = rd(k * k * 9); t = rd((1 - k * k) * 9 + 2); g.fillStyle = '#3a2838'; g.fillRect(21 + x, 112 - y, 1, t); g.fillStyle = '#6a4a50'; g.fillRect(21 + x, 112 - y, 1, 2); g.fillStyle = '#a0787a'; g.fillRect(21 + x, 111 - y, 1, 1); if (x % 9 === 4) { g.fillStyle = '#261a28'; g.fillRect(21 + x, 114 - y, 1, t - 2); } }
      g.fillStyle = '#7a5a5e'; g.fillRect(36, 107, 20, 1); g.fillRect(44, 88, 2, 22); g.fillStyle = '#c8c4dc'; for (y = 0; y < 14; y++) g.fillRect(47, 90 + y, rd(3 + Math.sin(y / 14 * PI) * 9), 1); g.fillStyle = '#9a96b8'; for (y = 0; y < 14; y += 4) g.fillRect(47, 90 + y, rd(3 + Math.sin(y / 14 * PI) * 9), 1);
      for (i = 0; i < 34; i++) { x = hash(i * 13 + 4) * W | 0; y = Y0 + 22 + (hash(i * 19 + 2) * (GH - 28) | 0); g.fillStyle = 'rgba(40,40,80,0.4)'; g.fillRect(x, y + 2, 3, 1); if (i % 4 === 0) { g.fillStyle = '#e8a8b0'; g.fillRect(x, y, 3, 1); g.fillRect(x + 1, y - 1, 1, 3); } else if (i % 4 === 1) { g.fillStyle = '#f0ece8'; g.fillRect(x, y, 3, 2); g.fillStyle = '#b8a8b8'; g.fillRect(x + 1, y + 1, 1, 1); } else { g.fillStyle = '#dcd6d8'; g.fillRect(x, y, 2, 1); g.fillRect(x + 1, y - 1, 1, 2); } }      // ヒトデ・貝・サンゴのかけら
    } else if (act === 1) {      // 干瀬（ひし）: 潮の引いた、珊瑚の浅瀬。潮だまりに、二つの月が映る
      P.put(g, P.tex('rock', ['#1c2644', '#2a3654', '#3a4664', '#4a5674', '#5e6a88', '#7a88a4'], { seed: 53, cw: 32, ch: 256 / 14, crack: 1.3 }), 0, Y0, W, GH);
      P.put(g, P.bake(256, 256, ['#26334f', '#2f3d5b', '#384767', '#425172'], function (px, py) { var m = P.fbm(px, py, 64, 64, 54); return m > 0.6 + (P.hash(px, py, 3) - 0.5) * 0.06 ? null : 0.2 + m * 0.7 + (P.vn(px, py, 8, 8, 55) - 0.5) * 0.4; }, 0.7), 0, Y0, W, GH);      // 砂と海藻がうすくかぶった所
      L = [];
      for (i = 0; i < 90 && L.length < 13; i++) { x = 26 + hash(i * 9 + 2) * 428; y = Y0 + 18 + hash(i * 4 + 7) * (GH - 34); rx = 13 + hash(i * 3) * 17; ry = rx * (0.34 + hash(i * 8) * 0.12); if (L.some(function (q) { return Math.abs(q[0] - x) < q[2] + rx + 8 && Math.abs(q[1] - y) < q[3] + ry + 6; })) continue; L.push([x, y, rx, ry]); }
      function pools(q, gx, dy) { L.forEach(function (e) { q.beginPath(); q.ellipse(e[0], e[1] - Y0 + dy, e[2] + gx, e[3] + gx * 0.7, 0, 0, PI * 2); q.fill(); }); }
      P.inShape(g, P.tex('sand', ['#6a7ca0', '#8496b8', '#a2b4d0'], { seed: 55 }), W, GH, function (q) { pools(q, 2, 1); }, 1.6, 0, Y0);
      P.inShape(g, P.tex('sand', ['#0c1c40', '#10244c'], { seed: 56 }), W, GH, function (q) { pools(q, 0.6, 0); }, 1.6, 0, Y0);
      P.inShape(g, P.tex('sand', ['#12305e', '#183c70', '#1f4a84', '#2a5c98'], { seed: 57, amp: 0.2 }), W, GH, function (q) { pools(q, -0.6, 1.6); }, 1.6, 0, Y0);
      L.forEach(function (e, n) {
        for (k = 0; k < 7; k++) { y = e[1] + (hash(n * 9 + k) - 0.4) * e[3]; g.fillStyle = 'rgba(170,216,255,0.6)'; g.fillRect(e[0] - e[2] * 0.42 + (hash(k + n) - 0.5) * 6 | 0, y | 0, 2 + (k % 3), 1); g.fillStyle = 'rgba(255,120,150,0.55)'; g.fillRect(e[0] + e[2] * 0.36 + (hash(k * 3 + n) - 0.5) * 6 | 0, y | 0, 2 + (k % 3), 1); }
        for (k = 0; k < 4; k++) { x = e[0] + (hash(n * 5 + k) - 0.5) * e[2] * 1.7; y = e[1] + e[3] * (0.62 + hash(k * 7 + n) * 0.5); t = [['#7a3a62', '#b8608a', '#f0a0c0'], ['#2a6a70', '#409a98', '#8adcd0'], ['#6a4a8a', '#9470bc', '#ccb0ee']][(n + k) % 3]; for (i = -4; i <= 4; i++) { ry = Math.max(1, rd((1 - i * i / 22) * 5 + (hash(n + k * 3 + i) - 0.5) * 2)); g.fillStyle = t[0]; g.fillRect((x | 0) + i, (y | 0) - ry, 1, ry + 1); g.fillStyle = t[1]; g.fillRect((x | 0) + i, (y | 0) - ry, 1, Math.max(1, ry - 2)); if (i < 2) { g.fillStyle = t[2]; g.fillRect((x | 0) + i, (y | 0) - ry - (i % 3 === 0 ? 1 : 0), 1, 1); } } }      // 枝サンゴ
      });
      for (i = 0; i < 26; i++) { x = hash(i * 13 + 1) * W | 0; y = Y0 + 10 + (hash(i * 19) * (GH - 14) | 0); if (i % 3) { g.fillStyle = '#56486a'; g.fillRect(x, y, 4, 2); g.fillStyle = '#a090b4'; g.fillRect(x, y, 2, 1); } else { g.fillStyle = '#10142c'; g.fillRect(x - 2, y, 6, 2); g.fillRect(x - 1, y - 1, 4, 4); g.fillRect(x, y - 3, 1, 8); g.fillRect(x + 2, y - 3, 1, 8); g.fillStyle = '#4a4a80'; g.fillRect(x, y, 1, 1); } }      // サンゴのかけらと、ウニ
      P.foam(g, 0, W, Y0, 3, '#e6f2ff', 6, 0.8);
    } else if (act === 2) {      // 集落: 草地・砂の道・茅ぶきの家・石垣・畑
      P.put(g, P.tex('grass', ['#1c3230', '#253f36', '#30503e', '#3e6448', '#527c54', '#74a066'], { seed: 58, h: 4, n: 3000, flower: ['#e8d8a0', '#ffffff'], fn: 18 }), 0, Y0, W, GH);
      for (i = 0; i < 9; i++) bush(14 + i * 57 + hash(i * 7) * 22, Y0 + 5 + hash(i * 3) * 4, 40 + hash(i) * 16, 22 + hash(i * 5) * 8, 40 + i);
      var road = function (lw) { return function (q) { q.lineWidth = lw; q.lineCap = 'round'; q.translate(0, -Y0); q.beginPath(); q.moveTo(40, 122); q.quadraticCurveTo(160, 150, 240, 178); q.lineTo(420, 178); q.stroke(); q.beginPath(); q.moveTo(36, 182); q.lineTo(240, 178); q.stroke(); q.beginPath(); q.moveTo(44, 238); q.quadraticCurveTo(150, 214, 240, 180); q.stroke(); q.beginPath(); q.ellipse(C.FIRE.x, C.FIRE.y + 2, 32, 20, 0, 0, PI * 2); q.fill(); }; };
      P.inShape(g, P.tex('grass', ['#182a2a', '#1e3430', '#263f36'], { seed: 59, n: 900 }), W, GH, road(24), 3, 0, Y0);
      P.inShape(g, P.tex('sand', ['#5a5654', '#6e6a62', '#827c70', '#98907e', '#aea48e', '#c6bca4'], { seed: 60, amp: 0.05 }), W, GH, road(18), 2.4, 0, Y0);
      for (i = 0; i < 60; i++) { x = 60 + hash(i * 7) * 360 | 0; y = 171 + (hash(i * 3) * 15 | 0); g.fillStyle = 'rgba(40,38,52,0.5)'; g.fillRect(x, y + 1, 3, 1); g.fillStyle = '#c6bca4'; g.fillRect(x, y, 2, 1); }
      for (k = 0; k < 2; k++) for (i = 0; i < 5; i++) { x = [300, 110][k]; y = [214, 244][k] + i * 5; g.fillStyle = '#2c2a2c'; g.fillRect(x, y, 86, 3); g.fillStyle = '#443e3a'; g.fillRect(x, y, 86, 1); for (t = 0; t < 14; t++) { g.fillStyle = t % 3 ? '#5a8a5c' : '#8ab86a'; g.fillRect(x + 2 + t * 6 + (i % 2) * 2, y - 2, 1, 3); g.fillRect(x + 1 + t * 6 + (i % 2) * 2, y - 3, 3, 1); } }      // 畑のうね
      [[18, 106], [12, 166], [22, 222]].forEach(function (h, n) {      // 茅ぶきの家（戸口が右）
        shade(g, h[0] + 14, h[1] + 27, 24, 5, 0.45);
        for (x = 0; x < 26; x++) { g.fillStyle = x % 5 === 0 ? '#2e221c' : x % 5 === 1 ? '#7a5e44' : '#5a4432'; g.fillRect(h[0] + x, h[1] + 8, 1, 18); } g.fillStyle = 'rgba(10,8,20,0.45)'; g.fillRect(h[0], h[1] + 10, 26, 4); g.fillStyle = '#8a8c9c'; g.fillRect(h[0] - 1, h[1] + 25, 28, 2);
        g.fillStyle = '#150f10'; g.fillRect(h[0] + 18, h[1] + 14, 6, 12); g.fillStyle = '#8a6a4c'; g.fillRect(h[0] + 17, h[1] + 13, 8, 1); g.fillRect(h[0] + 17, h[1] + 13, 1, 13); g.fillStyle = '#1c1416'; g.fillRect(h[0] + 5, h[1] + 15, 6, 5); g.fillStyle = '#c89a5a'; g.fillRect(h[0] + 6, h[1] + 16, 4, 3);
        for (y = 0; y < 21; y++) { rx = 5 + y * 0.86; for (x = rd(-rx); x <= rx; x++) { k = P.hash(x + 40, (y >> 1) + n * 9, 4); g.fillStyle = y % 5 === 4 ? '#6a5430' : x > rx * 0.35 ? (k < 0.5 ? '#8a7040' : '#7a6238') : k < 0.3 ? '#a88a52' : k < 0.75 ? '#bea062' : '#d8bc7c'; g.fillRect(h[0] + 13 + x, h[1] - 9 + y, 1, 1); } if (P.hash(y, n, 8) < 0.6) g.fillRect(h[0] + 13 + rd(rx) + 1, h[1] - 9 + y, 1, 1); }      // 屋根
        g.fillStyle = '#5a4628'; g.fillRect(h[0] + 7, h[1] - 11, 13, 3); g.fillStyle = '#d8bc7c'; g.fillRect(h[0] + 7, h[1] - 11, 13, 1);
      });
      [[0, 142, 46], [0, 200, 40]].forEach(function (q, n) { for (x = q[0]; x < q[2]; x += 5) { y = q[1] + rd(Math.sin(x * 0.2 + n) * 1); g.fillStyle = 'rgba(6,8,30,0.4)'; g.fillRect(x, y + 4, 6, 2); g.fillStyle = ['#6a7088', '#7c849c', '#5a6078'][(x + n) % 3]; g.fillRect(x, y - (x % 3), 5, 5 + (x % 3)); g.fillStyle = '#a8b0c6'; g.fillRect(x, y - (x % 3), 4, 1); } });      // 石垣
      for (i = 0; i < 18; i++) { t = i / 18 * PI * 2; x = C.FIRE.x + Math.cos(t) * 27; y = C.FIRE.y + 2 + Math.sin(t) * 16; g.fillStyle = 'rgba(6,8,30,0.45)'; g.fillRect((x | 0) - 2, (y | 0) + 1, 6, 2); g.fillStyle = i % 2 ? '#8890a8' : '#6a7088'; g.fillRect((x | 0) - 2, (y | 0) - 2, 5, 4); g.fillStyle = '#bcc4da'; g.fillRect((x | 0) - 2, (y | 0) - 2, 4, 1); }      // 御願の石の輪
      bush(452, 128, 46, 30, 71); bush(462, 236, 40, 26, 72); bush(210, 256, 30, 18, 73);
    } else if (act === 3) {      // 川
      P.put(g, P.tex('grass', ['#14282a', '#1b3431', '#244238', '#305442', '#42704e', '#649662'], { seed: 61, h: 5, n: 3400, flower: ['#bfe0ff', '#e8d8f0'], fn: 22 }), 0, Y0, W, GH);
      for (i = 0; i < 12; i++) { x = 14 + i * 41 + hash(i * 9) * 14; if (Math.abs(x - 240) < 34) continue; bush(x, Y0 + 6 + hash(i * 4) * 6, 44 + hash(i) * 18, 26 + hash(i * 5) * 10, 80 + i); }
      var mid = (C.RIV0 + C.RIV1) / 2, hw = (C.RIV1 - C.RIV0) / 2, bank = function (e) { return function (q) { q.fillRect(C.RIV0 - e, 0, C.RIV1 - C.RIV0 + e * 2, GH); }; };
      P.inShape(g, P.tex('rock', ['#20283e', '#343e58', '#4a5472', '#646e8c', '#828cab', '#aab4cc'], { seed: 62, cw: 16, ch: 256 / 20, crack: 1.1 }), W, GH, bank(5), 2.4, 0, Y0);
      for (y = Y0; y < H; y++) for (x = C.RIV0; x < C.RIV1; x += 1) { k = Math.abs(x + 0.5 - mid) / hw; t = 0.75 - k * k * 0.8 + (P.vn(x * 2 + 64, y * 0.5, 8, 16, 63) - 0.5) * 0.7; g.fillStyle = ['#0c2450', '#123468', '#1a4882', '#265e9c', '#3c7cba'][clamp(Math.floor(t * 5), 0, 4)]; g.fillRect(x, y, 1, 1); }
      for (i = 0; i < 40; i++) { k = i % 2; x = k ? C.RIV1 - 1 - (hash(i * 3) * 3 | 0) : C.RIV0 + (hash(i * 3) * 3 | 0); y = Y0 + (hash(i * 7) * GH | 0); g.fillStyle = 'rgba(214,234,255,0.6)'; g.fillRect(x, y, 1, 2 + (hash(i) * 3 | 0)); }
      for (i = 0; i < 26; i++) { k = i % 2; x = (k ? C.RIV1 + 5 : C.RIV0 - 6) + (hash(i * 5) - 0.5) * 5 | 0; y = Y0 + 12 + (i * 7 + hash(i) * 4 | 0); for (t = 0; t < 4; t++) { g.fillStyle = t % 2 ? '#4a7c56' : '#6aa266'; g.fillRect(x + t - 1, y - 4 - (hash(i + t * 3) * 5 | 0), 1, 6); } }      // 川べりの草
      [[60, 236, 22, 15, 21], [120, 142, 16, 11, 22], [330, 244, 24, 16, 23], [404, 150, 18, 12, 24], [186, 250, 14, 10, 25]].forEach(function (q) { rock(q[0], q[1], q[2], q[3], ['#20283e', '#343e58', '#4a5472', '#646e8c', '#828cab', '#aab4cc'], q[4]); });
    } else {      // 岬: 海へ突き出た岩の台地
      P.put(g, P.tex('sand', ['#0a1c44', '#0e2450', '#14305e', '#1c3e72'], { seed: 64, amp: 0.2 }), 0, Y0, W, GH);
      var cape = function (dy) { return function (q) { q.beginPath(); q.moveTo(-4, GH + 4); q.lineTo(-4, 30 + dy); q.quadraticCurveTo(10, 2 + dy, 60, dy); q.lineTo(420, dy); q.quadraticCurveTo(470, 2 + dy, W + 4, 30 + dy); q.lineTo(W + 4, GH + 4); q.fill(); }; };
      P.inShape(g, P.tex('sand', ['#9ab0d8', '#c4d6f0', '#eaf4ff'], { seed: 65 }), W, GH, cape(-3), 3, 0, Y0);
      P.inShape(g, P.tex('rock', ['#23273f', '#343952', '#474c68', '#5b6080', '#757a9a', '#9a9fbe'], { seed: 66, cw: 256 / 6, ch: 256 / 9, crack: 1.5 }), W, GH, cape(0), 2, 0, Y0);
      P.put(g, P.bake(256, 256, ['#2c4440', '#3a5a4c', '#527a5a'], function (px, py) { var m = P.fbm(px, py, 32, 32, 67) + (P.hash(px, py, 5) - 0.5) * 0.08; return m < 0.62 ? null : (m - 0.6) * 3.4; }, 1), 0, Y0 + 20, W, GH - 20);      // 岩のくぼみの草
      for (i = 0; i < 70; i++) { x = hash(i * 11 + 3) * W | 0; y = Y0 + 16 + (hash(i * 17 + 1) * (GH - 20) | 0); g.fillStyle = i % 3 ? '#527a5a' : '#7aa070'; g.fillRect(x, y - 2, 1, 3); g.fillRect(x + 2, y - 3, 1, 4); }
      [[26, 150, 26, 26, 31], [454, 152, 28, 28, 32], [70, 252, 24, 16, 33], [410, 250, 26, 17, 34], [130, 112, 14, 10, 35], [352, 110, 15, 11, 36]].forEach(function (q) { rock(q[0], q[1], q[2], q[3], ['#1c2038', '#2e334e', '#454b68', '#60668a', '#8288aa', '#b0b6d4'], q[4]); });
    }
    if (act > 1) P.foam(g, 0, act === 3 ? C.RIV0 - 4 : W, Y0, 2, '#dcecff', 7, 0.7); if (act === 3) P.foam(g, C.RIV1 + 4, W, Y0, 2, '#dcecff', 8, 0.7);
    // 月の色: 左は青、右は紅。手前は少し暗く
    g.save(); g.globalCompositeOperation = 'source-atop';
    gr = g.createRadialGradient(120, Y0, 10, 120, Y0, 280); gr.addColorStop(0, 'rgba(110,170,255,0.17)'); gr.addColorStop(1, 'rgba(110,170,255,0)'); g.fillStyle = gr; g.fillRect(0, Y0, W, GH);
    gr = g.createRadialGradient(360, Y0, 10, 360, Y0, 280); gr.addColorStop(0, 'rgba(255,80,130,0.15)'); gr.addColorStop(1, 'rgba(255,80,130,0)'); g.fillStyle = gr; g.fillRect(0, Y0, W, GH);
    gr = g.createLinearGradient(0, 190, 0, H); gr.addColorStop(0, 'rgba(6,6,30,0)'); gr.addColorStop(1, 'rgba(6,6,30,0.34)'); g.fillStyle = gr; g.fillRect(0, 190, W, H - 190); g.restore();
    return cv;
  }

  // ================================================================ 空: 二つの月（青が左、紅が右）
  function gapOf(Z) { var ov = Z.koku && !Z.ecl ? clamp((Z.mb + Z.mr - 1.3) / 0.7, 0, 1) : 0; return 17 + Z.moonGap * 150 - ov * 7; }
  //   full = 満ちぐあい（0.3 三日月 〜 1 満月）/ ecl = 喰われぐあい（0〜1）/ flip = 欠けていく向き
  function oneMoon(g, x, col, lite, rgb, full, ecl, k, flip, t) {
    var gr, y = MY, a = k * full * (1 - ecl * 0.9), p;
    gr = g.createRadialGradient(x, y, 2, x, y, 42); gr.addColorStop(0, 'rgba(' + rgb + ',' + 0.55 * a + ')'); gr.addColorStop(0.5, 'rgba(' + rgb + ',' + 0.16 * a + ')'); gr.addColorStop(1, 'rgba(' + rgb + ',0)'); g.fillStyle = gr; g.fillRect(x - 42, 0, 84, 84);
    g.fillStyle = col; g.beginPath(); g.arc(x, y, MR, 0, PI * 2); g.fill();
    g.fillStyle = lite; g.fillRect(x - 6 + flip * 2, y - 7, 5, 2); g.fillRect(x + flip * 3 - 2, y + 4, 3, 2); g.fillRect(x - 2, y - 1, 2, 2);
    g.save(); g.beginPath(); g.arc(x, y, MR + 0.5, 0, PI * 2); g.clip();
    if (full < 0.985) { g.fillStyle = 'rgba(6,8,34,0.9)'; g.beginPath(); g.arc(x + flip * full * 2 * MR, y, MR * 1.04, 0, PI * 2); g.fill(); }      // 欠けている所
    if (ecl > 0.01) { g.fillStyle = 'rgba(8,2,18,0.97)'; g.beginPath(); g.arc(x, y - (1 - ecl) * 2 * MR, MR * 1.06, 0, PI * 2); g.fill(); }      // 喰われている所（上から、闇がかぶさる）
    g.restore();
    if (ecl > 0.3) { g.strokeStyle = 'rgba(' + rgb + ',' + 0.75 * ecl + ')'; g.lineWidth = 1; g.beginPath(); g.arc(x, y, MR + 0.5, 0, PI * 2); g.stroke(); }
    for (p = 0; p < 12; p++) { g.fillStyle = 'rgba(' + rgb + ',' + (0.34 - p * 0.022) * a + ')'; g.fillRect(x - 3 - p * 1.3 + (hash(p + (t >> 4) + (flip > 0 ? 0 : 50)) - 0.5) * 6, 72 + p * 1.6, 6 + p * 2.6, 1); }      // 海の上の、月の道
  }
  function sky(g, Z, t) {
    var gap = gapOf(Z), bx = 240 - gap, rx = 240 + gap, k = Z.linkOn || Z.state !== 'play' ? 1 : 0.7, ov = Z.koku && !Z.ecl ? clamp((Z.mb + Z.mr - 1.3) / 0.7, 0, 1) : 0, p, i, x, y, gr, n;
    for (i = 0; i < 3; i++) { x = ((t * (0.04 + i * 0.015) + i * 190) % (W + 220)) - 220; g.fillStyle = 'rgba(255,226,160,' + (0.05 + 0.02 * i) + ')'; g.fillRect(x, 12 + i * 17, 170, 2); g.fillRect(x + 26, 14 + i * 17, 120, 1); }      // 金のかすみ
    oneMoon(g, bx, '#bfe0ff', '#e6f4ff', '140,200,255', Z.mb, Z.eb, k, 1, t);
    oneMoon(g, rx, '#ff5a8c', '#ff9ab8', '255,90,140', Z.mr, Z.er, k, -1, t);
    if (ov > 0.05) {      // 重なりの刻: 二つの月が寄って、あいだが白く光る
      gr = g.createRadialGradient(240, MY, 1, 240, MY, 30); gr.addColorStop(0, 'rgba(255,250,230,' + 0.5 * ov + ')'); gr.addColorStop(1, 'rgba(255,250,230,0)'); g.fillStyle = gr; g.fillRect(210, MY - 30, 60, 60);
      g.fillStyle = 'rgba(255,255,255,' + 0.7 * ov + ')'; g.beginPath(); g.ellipse(240, MY, 3.4, MR * 0.9, 0, 0, PI * 2); g.fill();
    }
    if (Z.tied && Z.moonGap < 0.02 && gap > 14) { p = 0.5 + 0.5 * Math.sin(t * 0.05); g.strokeStyle = 'rgba(255,255,255,' + (0.35 + 0.3 * p) * Z.link + ')'; g.lineWidth = 1; g.beginPath(); g.moveTo(bx + MR, MY); g.lineTo(rx - MR, MY); g.stroke(); }
    n = Math.min(48, Z.sent);      // 帰した光が、海に灯る（留めて帰した影の数だけ。沖へ、ゆっくり流れていく）
    for (i = 0; i < n; i++) {
      x = (hash(i * 23 + 7) * W + t * (0.012 + 0.01 * hash(i * 5))) % W; y = 73 + hash(i * 11 + 3) * 15; p = 0.5 + 0.5 * Math.sin(t * 0.04 + i * 1.7);
      g.fillStyle = 'rgba(255,233,168,' + (0.35 + 0.5 * p) + ')'; g.fillRect(x | 0, y | 0, 1, 1); if (i % 4 === 0) { g.fillStyle = 'rgba(255,233,168,' + 0.2 * p + ')'; g.fillRect((x | 0) - 1, y | 0, 3, 1); }
    }
    for (i = 0; i < 7; i++) {      // またたく星
      p = Math.sin(t * 0.03 + i * 2.1); if (p < 0.7) continue;
      x = (hash(i * 31 + 4) * W) | 0; y = (hash(i * 17 + 9) * 58) | 0; g.fillStyle = 'rgba(255,255,255,' + (p - 0.7) * 3 + ')'; g.fillRect(x - 1, y, 3, 1); g.fillRect(x, y - 1, 1, 3);
    }
  }
  function tendril(g, b, mx, p, t) {      // 月へのびる、闇の腕
    var x0 = b.x, y0 = b.y - 28, x1 = x0 + (mx - x0) * p, y1 = y0 + (MY + 8 - y0) * p, cx = (x0 + x1) / 2 + Math.sin(t * 0.05) * 8 * p;
    g.lineCap = 'round'; g.strokeStyle = '#0c0316'; g.lineWidth = 6; g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo(cx, (y0 + y1) / 2, x1, y1); g.stroke();
    g.strokeStyle = '#3a1458'; g.lineWidth = 2; g.stroke();
  }

  // ================================================================ 影
  function blob(g, x, y, rx, ry, col, hit) { g.fillStyle = hit ? '#ffffff' : col; g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, PI * 2); g.fill(); }
  function body(g, e, x, y, w, hit, t) {
    var i, a, k, s;
    if (e.k === 'root') {
      for (i = 0; i < 7; i++) { a = i / 7 * PI * 2 + Math.sin(t * 0.03 + i) * 0.2; g.strokeStyle = hit ? '#ffffff' : '#2a0e40'; g.lineWidth = 2; g.beginPath(); g.moveTo(x, y - 4); g.quadraticCurveTo(x + Math.cos(a) * 8, y - 10, x + Math.cos(a) * 14, y - 2 + Math.sin(a) * 5); g.stroke(); }
      blob(g, x, y - 5, 7, 6, '#3a1458', hit); g.fillStyle = 'rgba(255,80,160,' + (0.6 + 0.4 * w) + ')'; g.fillRect(x - 2, y - 7, 4, 3); return;
    }
    if (e.k === 'oni') {      // 殻の影: 白い殻の輪（月の緒でしか切れない）
      blob(g, x, y - 8, 10, 9 + w, '#22083a', hit); g.fillStyle = hit ? '#ffffff' : '#22083a'; g.fillRect(x - 8, y - 18, 3, 5); g.fillRect(x + 5, y - 18, 3, 5);
      g.strokeStyle = 'rgba(220,220,240,0.75)'; g.lineWidth = 1; g.beginPath(); g.ellipse(x, y - 8, 12, 11, 0, 0, PI * 2); g.stroke();
      g.fillStyle = '#ffd84a'; g.fillRect(x - 5, y - 10, 3, 2); g.fillRect(x + 2, y - 10, 3, 2); return;
    }
    if (e.k === 'aka') {      // 紅い影: 角のある、かたい影（剣をはじく）
      blob(g, x, y - 6, 6, 6 + w * 0.5, '#8a1030', hit); g.fillStyle = hit ? '#ffffff' : '#d8284a'; g.fillRect(x - 5, y - 13, 2, 4); g.fillRect(x + 3, y - 13, 2, 4); g.fillRect(x - 1, y - 14 - (w > 0 ? 1 : 0), 2, 3);
      g.fillStyle = '#ffe9a8'; g.fillRect(x - 3, y - 8, 2, 2); g.fillRect(x + 1, y - 8, 2, 2); g.fillStyle = 'rgba(255,255,255,0.7)'; g.fillRect(x - 4, y - 4, 3, 1);
      if (e.gnaw > 0) { g.fillStyle = '#ffe9a8'; g.fillRect(x - 2, y - 4 + ((t >> 2) % 2), 4, 2); } return;
    }
    if (e.k === 'ao') {      // 青い影: ゆらめく、背の高い影（光がすり抜ける）
      g.fillStyle = hit ? '#ffffff' : 'rgba(70,130,220,0.85)'; g.beginPath(); g.ellipse(x, y - 8, 5, 8 + w, 0, 0, PI * 2); g.fill();
      g.fillStyle = hit ? '#ffffff' : 'rgba(150,200,255,0.8)'; g.fillRect(x - 1 + rd(w), y - 1, 2, 3); g.fillRect(x - 3, y - 16 - rd(w), 2, 3); g.fillRect(x + 2, y - 15 + rd(w), 1, 2);
      g.fillStyle = '#0a1a40'; g.fillRect(x - 2, y - 11, 4, 3); g.fillStyle = '#ffffff'; g.fillRect(x - 1, y - 10, 2, 1); return;
    }
    if (e.k === 'oboro') {      // 朧: かすみ（囲いに留めるまで、うすい）
      for (i = 0; i < 3; i++) blob(g, x + [-4, 3, 0][i] + Math.sin(t * 0.05 + i * 2) * 1.5, y - 6 - [0, 1, 4][i], 5, 4, i === 2 ? '#9a90c0' : '#6a6090', hit);
      g.fillStyle = '#1a1430'; g.fillRect(x - 3, y - 9, 2, 2); g.fillRect(x + 1, y - 9, 2, 2); return;
    }
    if (e.k === 'ude') {      // 影の腕: ふり上げて、たたきつける（赤い輪の中が、あぶない）
      k = e.slamT || 0; a = -k * 10; s = e.x < 240 ? 5 : -5;
      if (k > 0) { g.fillStyle = 'rgba(255,90,120,' + 0.14 * k + ')'; g.beginPath(); g.arc(x, y, 30, 0, PI * 2); g.fill(); g.strokeStyle = 'rgba(255,90,120,' + (0.3 + 0.6 * k) + ')'; g.lineWidth = 1; g.stroke(); }
      g.lineCap = 'round'; g.strokeStyle = hit ? '#ffffff' : '#1a0838'; g.lineWidth = 7; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + w * 2, y - 14 + a * 0.3, x + s, y - 26 + a); g.stroke();
      g.lineWidth = 3; for (i = -1; i <= 1; i++) { g.beginPath(); g.moveTo(x + s, y - 26 + a); g.lineTo(x + s + i * 5, y - 33 + a + Math.abs(i)); g.stroke(); }
      g.fillStyle = 'rgba(160,215,255,' + (0.7 + 0.3 * w) + ')'; g.fillRect(x - 1, y - 16 + rd(a * 0.5), 3, 3); return;
    }
    if (e.k === 'me') {      // 影の眼: 宙に浮く、紅い瞳
      k = y - 14 + rd(w * 2); blob(g, x, k, 8, 7, '#1a0838', hit); g.fillStyle = '#f0e8ff'; g.beginPath(); g.ellipse(x, k, 6, 4, 0, 0, PI * 2); g.fill();
      g.fillStyle = '#ff4a6a'; g.beginPath(); g.arc(x, k, 2.6, 0, PI * 2); g.fill(); g.fillStyle = '#12041e'; g.fillRect(x - 1, k - 1, 2, 2);
      g.strokeStyle = hit ? '#ffffff' : '#1a0838'; g.lineWidth = 1; for (i = 0; i < 5; i++) { a = -PI / 2 + (i - 2) * 0.5; g.beginPath(); g.moveTo(x + Math.cos(a) * 7, k + Math.sin(a) * 6); g.lineTo(x + Math.cos(a) * 11, k + Math.sin(a) * 10); g.stroke(); }
      return;
    }
    if (e.k === 'tobi') { blob(g, x, y - 12 + w, 5, 5, '#3a1a6a', hit); g.fillStyle = hit ? '#ffffff' : '#3a1a6a'; g.fillRect(x - 1, y - 7 + w, 2, 4); g.fillStyle = '#ff6ad0'; g.fillRect(x - 1, y - 13 + w, 3, 2); return; }
    if (e.k === 'hashi') { blob(g, x, y - 5, 6, 4, '#4a1048', hit); g.fillStyle = hit ? '#ffffff' : '#4a1048'; g.fillRect(x - Math.sign(e.vx || 1) * 9, y - 6, 5, 2); g.fillStyle = '#ff4a5e'; g.fillRect(x - 3, y - 6, 2, 1); g.fillRect(x + 1, y - 6, 2, 1); return; }
    blob(g, x, y - 6, 6, 6 + w * 0.6, e.k === 'sarai' ? '#1e2a5a' : '#2c1050', hit);
    if (e.k === 'sarai') { g.strokeStyle = hit ? '#ffffff' : '#1e2a5a'; g.lineWidth = 2; g.beginPath(); g.moveTo(x - 5, y - 6); g.lineTo(x - 10, y - 2 + w * 2); g.moveTo(x + 5, y - 6); g.lineTo(x + 10, y - 2 - w * 2); g.stroke(); g.fillStyle = '#bfe4ff'; g.fillRect(x - 1, y - 8, 3, 2); }
    else { g.fillStyle = '#e8d8ff'; g.fillRect(x - 3, y - 8, 2, 2); g.fillRect(x + 1, y - 8, 2, 2); }
  }
  function enemy(g, e, t) {
    var x = rd(e.x), y = rd(e.y), w = Math.sin((t + e.ph * 20) * 0.12), k, cy = e.k === 'me' ? y - 14 : y - 6;
    if (e.app > 0) { k = 1 - e.app / 34; g.fillStyle = 'rgba(40,10,70,' + (0.3 + 0.4 * k) + ')'; g.beginPath(); g.ellipse(x, y, e.r * (0.4 + k), e.r * 0.35 * (0.4 + k), 0, 0, PI * 2); g.fill(); return; }
    g.fillStyle = 'rgba(10,6,30,0.35)'; g.beginPath(); g.ellipse(x, y + 1, e.r, e.r * 0.35, 0, 0, PI * 2); g.fill();
    if (e.k === 'oboro' && !(e.held > 0)) g.globalAlpha = 0.36 + 0.12 * Math.sin(t * 0.2 + e.ph);
    body(g, e, x, y, w, e.hit > 0, t);
    g.globalAlpha = 1;
    if (e.held > 0) { g.strokeStyle = 'rgba(255,138,168,0.95)'; g.lineWidth = 1; g.setLineDash([2, 2]); g.lineDashOffset = t * 0.3; g.beginPath(); g.arc(x, cy, e.r + 3, 0, PI * 2); g.stroke(); g.setLineDash([]); }      // 留められている: 紅い縄の輪
    if (e.glow > 0) { g.strokeStyle = 'rgba(200,236,255,0.85)'; g.lineWidth = 1; g.beginPath(); g.arc(x, cy, e.r + 1, 0, PI * 2); g.stroke(); }      // 青い光に まかれている
    if (e.deny > 0) { g.strokeStyle = 'rgba(225,225,240,' + e.deny / 6 + ')'; g.lineWidth = 1; g.beginPath(); g.arc(x, cy, e.r + 4 + (6 - e.deny), 0, PI * 2); g.stroke(); }      // 効かなかった
  }
  function boss(g, b, t, Z) {
    var x = rd(b.x), y = rd(b.y), ph2 = b.hp < b.max * 0.45, hit = b.hit > 0, i, a, w, col = ph2 ? '#3a0828' : '#1a0838', stun = b.st === 'stun', sq = stun ? 0.72 : 1, eb, er, core;
    if (b.a <= 0.01) return;
    g.globalAlpha = b.a;
    g.fillStyle = 'rgba(10,6,30,0.4)'; g.beginPath(); g.ellipse(x, y + 4, 26, 8, 0, 0, PI * 2); g.fill();
    for (i = 0; i < 8; i++) { a = i / 8 * PI * 2 + t * (stun ? 0.004 : 0.02); w = Math.sin(t * 0.06 + i * 1.7); g.strokeStyle = hit ? '#ffffff' : col; g.lineWidth = 4; g.lineCap = 'round'; g.beginPath(); g.moveTo(x, y - 12 * sq); g.quadraticCurveTo(x + Math.cos(a) * 22, y - 14 * sq + Math.sin(a) * 12, x + Math.cos(a + w * 0.4) * (stun ? 28 : 34), y - (stun ? 2 : 10) + Math.sin(a + w * 0.4) * (stun ? 8 : 18)); g.stroke(); }
    blob(g, x, y - 14 * sq, 22, (18 + Math.sin(t * 0.07) * 1.2) * sq, col, hit);
    eb = Z.ecl === 'blue' || Z.ecl === 'both' || (b.st === 'eat' && b.eatK === 'blue'); er = Z.ecl === 'red' || Z.ecl === 'both' || (b.st === 'eat' && b.eatK === 'red');
    core = eb && er ? 'rgba(255,255,255,0.95)' : eb ? 'rgba(150,210,255,0.95)' : er ? 'rgba(255,110,150,0.95)' : ph2 ? 'rgba(255,70,110,0.9)' : 'rgba(190,110,255,0.9)';      // 喰った月の色が、腹の中で光る
    if (stun) { g.fillStyle = core; g.fillRect(x - 7, y - 12 * sq, 14, 2); }
    else { g.fillStyle = core; g.beginPath(); g.ellipse(x, y - 12, 7 + Math.sin(t * 0.1) * 1.5 + (eb || er ? 2 : 0), 5 + (eb || er ? 1 : 0), 0, 0, PI * 2); g.fill(); g.fillStyle = eb || er ? '#12041e' : '#ffffff'; g.fillRect(x - 1, y - 13, 2, 2); }
    for (i = 0; i < 6; i++) { g.fillStyle = (t + i * 13) % 90 < 6 ? col : '#ffe9a8'; g.fillRect(x - 15 + i * 6 + (i % 2), y - 24 * sq + (i % 3) * 3, 2, 2); }
    if (stun) for (i = 0; i < 3; i++) { a = t * 0.12 + i * 2.09; g.fillStyle = '#ffe9a8'; g.fillRect(rd(x + Math.cos(a) * 16), rd(y - 32 + Math.sin(a) * 4), 2, 2); }
    if (b.st === 'hold' || b.st === 'eat' || b.st === 'last') { g.strokeStyle = 'rgba(200,184,255,0.55)'; g.lineWidth = 1; g.setLineDash([3, 3]); g.lineDashOffset = -t * 0.3; g.beginPath(); g.ellipse(x, y - 14, 28 + Math.sin(t * 0.1), 23, 0, 0, PI * 2); g.stroke(); g.setLineDash([]); }      // 何も通らない
    if (b.deny > 0) { g.strokeStyle = 'rgba(225,225,240,' + b.deny / 6 + ')'; g.lineWidth = 1; g.beginPath(); g.ellipse(x, y - 14, 30 + (6 - b.deny), 25, 0, 0, PI * 2); g.stroke(); }
    if (b.st === 'lunge' && b.stT < 38) { g.strokeStyle = 'rgba(255,90,120,' + (0.3 + 0.5 * (b.stT / 38)) + ')'; g.lineWidth = 2; g.setLineDash([4, 4]); g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(b.la) * 140, y + Math.sin(b.la) * 140); g.stroke(); g.setLineDash([]); }
    g.globalAlpha = 1;
  }
  function folk(g, f, i, t) {
    var x = rd(f.x), y = rd(f.y), c = FOLKC[f.c], b;
    if (f.st === 'lost' || f.t < 0) return;
    if (f.st === 'safe') { x = rd(C.FIRE.x + Math.cos(i * 2.4) * (11 + (i % 3) * 4)); y = rd(C.FIRE.y + 6 + Math.sin(i * 2.4) * (5 + (i % 2) * 3)); }
    b = f.st === 'walk' ? ((t >> 3) + i) % 2 : 0;
    g.fillStyle = 'rgba(10,6,30,0.3)'; g.fillRect(x - 3, y, 6, 1);
    if (f.st === 'fear') { g.fillStyle = c; g.fillRect(x - 3, y - 5, 6, 5); g.fillStyle = '#e8c8a8'; g.fillRect(x - 2 + ((t >> 2) % 2), y - 8, 4, 3); g.fillStyle = '#ffe14a'; g.fillRect(x + 4, y - 12, 1, 3); g.fillRect(x + 4, y - 8, 1, 1); return; }
    g.fillStyle = c; g.fillRect(x - 2, y - 7 - b, 5, 5); g.fillStyle = '#3a3040'; g.fillRect(x - 2 + b * 2, y - 2, 2, 2); g.fillRect(x + 1 - b, y - 2, 2, 2);
    g.fillStyle = '#e8c8a8'; g.fillRect(x - 2, y - 10 - b, 4, 3); g.fillStyle = '#2a2030'; g.fillRect(x - 2, y - 11 - b, 4, 1);
    if (f.st === 'walk' && f.calm) { g.fillStyle = f.calm === 1 ? 'rgba(170,220,255,0.9)' : 'rgba(255,150,175,0.9)'; g.fillRect(x, y - 14 - b, 1, 1); }      // 守られている（青 = 女神のそば / 紅 = 囲いの中）
    if (f.st === 'held') { g.fillStyle = c; g.fillRect(x - 5, y - 9 + ((t >> 2) % 2), 2, 2); g.fillRect(x + 4, y - 9 - ((t >> 2) % 2), 2, 2); if ((t >> 3) % 2) { g.fillStyle = '#ff4a5e'; g.fillRect(x - 1, y - 22, 2, 5); g.fillRect(x - 1, y - 16, 2, 2); } }      // さらわれている: 赤い「！」
  }

  // ================================================================ 祈りの輪・囲い石
  function zones(g, Z, t) {
    var a = Z.P[0], S = Z.stones, i, v, rr, an, gr;
    if (a.ring > 1) {      // 送りの輪
      v = a.ring;
      gr = g.createRadialGradient(a.x, a.y, v * 0.2, a.x, a.y, v); gr.addColorStop(0, 'rgba(143,208,255,0.04)'); gr.addColorStop(0.86, 'rgba(143,208,255,0.17)'); gr.addColorStop(1, 'rgba(143,208,255,0)'); g.fillStyle = gr; g.beginPath(); g.arc(a.x, a.y, v, 0, PI * 2); g.fill();
      g.strokeStyle = 'rgba(210,240,255,0.9)'; g.lineWidth = 1; g.setLineDash([5, 4]); g.lineDashOffset = -t * 0.4; g.beginPath(); g.arc(a.x, a.y, v, 0, PI * 2); g.stroke(); g.setLineDash([]);
      rr = (t * 0.6) % v; g.strokeStyle = 'rgba(210,240,255,' + 0.4 * (1 - rr / v) + ')'; g.beginPath(); g.arc(a.x, a.y, rr, 0, PI * 2); g.stroke();
      for (i = 0; i < 6; i++) { an = t * 0.02 + i * PI / 3; g.fillStyle = '#ffffff'; g.fillRect(rd(a.x + Math.cos(an) * v), rd(a.y + Math.sin(an) * v) - 1, 1, 2); }
    }
    if (Z.tri) { g.fillStyle = 'rgba(255,106,138,' + (0.09 + 0.03 * Math.sin(t * 0.08)) + ')'; g.beginPath(); g.moveTo(S[0].x, S[0].y); g.lineTo(S[1].x, S[1].y); g.lineTo(S[2].x, S[2].y); g.closePath(); g.fill(); }      // 三つの石の内がわ
    S.forEach(function (s) {
      g.fillStyle = 'rgba(255,106,138,' + (s.cnt ? 0.09 : 0.045) + ')'; g.beginPath(); g.arc(s.x, s.y, C.ISHI_R, 0, PI * 2); g.fill();      // 影を留めているあいだ、濃くなる
      g.strokeStyle = 'rgba(255,150,178,' + (s.cnt ? 0.6 : 0.28 + 0.1 * Math.sin(t * 0.1 + s.x)) + ')'; g.lineWidth = 1; g.setLineDash([2, 4]); g.lineDashOffset = t * 0.25; g.stroke(); g.setLineDash([]);
    });
    Z.ropes.forEach(function (r) {      // 縄（しめなわ）と、紙垂
      var p, q, x, y, mx = (r[0].x + r[1].x) / 2, my = (r[0].y + r[1].y) / 2 - 5;
      g.strokeStyle = '#e8dcc0'; g.lineWidth = 1; g.beginPath(); g.moveTo(r[0].x, r[0].y - 8); g.quadraticCurveTo(mx, my + 3, r[1].x, r[1].y - 8); g.stroke();
      for (p = 1; p <= 3; p++) { q = p / 4; x = rd((1 - q) * (1 - q) * r[0].x + 2 * q * (1 - q) * mx + q * q * r[1].x); y = rd((1 - q) * (1 - q) * (r[0].y - 8) + 2 * q * (1 - q) * (my + 3) + q * q * (r[1].y - 8)); g.fillStyle = '#ffffff'; g.fillRect(x, y + 1, 1, 2); g.fillRect(x + 1, y + 2, 1, 2); }
    });
  }
  function stone(g, s, t) {
    var x = rd(s.x), y = rd(s.y), k = s.hp / C.ISHI_HP, h = rd(12 * Math.min(1, s.t / 8));
    g.fillStyle = 'rgba(10,6,30,0.4)'; g.beginPath(); g.ellipse(x, y + 1, 6, 2, 0, 0, PI * 2); g.fill();
    g.fillStyle = '#5a6078'; g.fillRect(x - 3, y - h, 7, h); g.fillStyle = '#8a92aa'; g.fillRect(x - 3, y - h, 2, h); g.fillStyle = '#3a4058'; g.fillRect(x + 3, y - h + 1, 1, Math.max(0, h - 1)); g.fillStyle = '#8a92aa'; g.fillRect(x - 2, y - h - 1, 5, 1);
    if (h < 10) return;
    g.fillStyle = 'rgba(255,90,130,' + (0.6 + 0.4 * Math.sin(t * 0.1)) + ')'; g.fillRect(x - 1, y - h + 2, 3, 3);      // 紅いしるし
    g.fillStyle = '#e8dcc0'; g.fillRect(x - 4, y - h + 7, 9, 1); g.fillStyle = '#ffffff'; g.fillRect(x - 3, y - h + 8, 1, 2); g.fillRect(x + 2, y - h + 8, 1, 2);
    if (k < 0.6) { g.fillStyle = '#1a1c30'; g.fillRect(x, y - h + 5, 1, 4); if (k < 0.3) { g.fillRect(x - 2, y - 4, 1, 3); g.fillRect(x + 1, y - 6, 1, 3); } }      // ひび
  }

  // ================================================================ 場面（粗い層）
  function scene() {
    var g = gLo, Z = C.z(), t = Z.t + Z.idleT, act = Z.state === 'part' || Z.state === 'finish' ? 4 : Z.act, i, y, gr, L, s, v, b = Z.boss, gap, u, e, x;
    if (!BG[act]) BG[act] = paintBg(act);
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.drawImage(BG[act], 0, 0);
    sky(g, Z, t);
    for (i = 0; i < 8; i++) { g.fillStyle = 'rgba(160,210,255,' + (0.1 + 0.08 * Math.sin(t * 0.04 + i)) + ')'; g.fillRect(((hash(i * 5) * W + t * (0.1 + i * 0.02)) % (W + 40)) - 40, 72 + i * 2.4, 14 + i * 2, 1); }
    if (Z.dark > 0.01) { gr = g.createLinearGradient(0, 60, 0, 130); gr.addColorStop(0, 'rgba(30,6,60,' + 0.75 * Z.dark + ')'); gr.addColorStop(1, 'rgba(30,6,60,0)'); g.fillStyle = gr; g.fillRect(0, 60, W, 70); }      // 海から上がる闇
    if (act === 2) {      // 御願の火
      g.fillStyle = '#5a4030'; g.fillRect(C.FIRE.x - 4, C.FIRE.y - 1, 8, 3);
      for (i = 0; i < 5; i++) { v = (t * 0.25 + i * 3) % 12; g.fillStyle = ['#fff0a0', '#ffb040', '#ff6a30'][i % 3]; g.fillRect(rd(C.FIRE.x - 3 + hash(i + (t >> 3)) * 6), rd(C.FIRE.y - 3 - v), 2, 2); }
      gr = g.createRadialGradient(C.FIRE.x, C.FIRE.y - 4, 2, C.FIRE.x, C.FIRE.y - 4, 44); gr.addColorStop(0, 'rgba(255,190,90,0.3)'); gr.addColorStop(1, 'rgba(255,190,90,0)'); g.fillStyle = gr; g.fillRect(C.FIRE.x - 44, C.FIRE.y - 48, 88, 88);
      if (Z.call) {      // 迎えを待つ家: 戸口に、あかり。女神を呼ぶ、青い輪
        s = Z.call; v = 0.5 + 0.5 * Math.sin(t * 0.12);
        gr = g.createRadialGradient(s.x, s.y + 2, 1, s.x, s.y + 2, 26); gr.addColorStop(0, 'rgba(255,214,130,' + (0.55 + 0.25 * v) + ')'); gr.addColorStop(1, 'rgba(255,214,130,0)'); g.fillStyle = gr; g.fillRect(s.x - 26, s.y - 24, 52, 52);
        g.fillStyle = '#ffe9a8'; g.fillRect(s.x - 6, s.y - 2, 6, 10);
        g.strokeStyle = 'rgba(170,220,255,' + (0.5 + 0.4 * v) + ')'; g.lineWidth = 1; g.setLineDash([3, 3]); g.lineDashOffset = -t * 0.3; g.beginPath(); g.arc(s.x + 6, s.y + 4, 16 + v * 2, 0, PI * 2); g.stroke(); g.setLineDash([]);
        y = s.y - 20 + Math.round(v * 2); g.fillStyle = '#bfe4ff'; g.fillRect(s.x + 4, y - 6, 5, 5); g.fillRect(s.x + 5, y - 1, 3, 2); g.fillRect(s.x + 6, y + 1, 1, 1);      // 下向きのしるし
      }
    } else if (act === 3) {
      for (i = 0; i < 14; i++) { y = C.Y0 - 6 + ((hash(i * 3) * 170 + t * 0.5) % 172); g.fillStyle = 'rgba(190,225,255,0.4)'; g.fillRect(C.RIV0 + 4 + hash(i * 7) * 18, y, 1, 4); }
      if (Z.bridge > 0.01) { g.fillStyle = 'rgba(190,230,255,' + 0.75 * Z.bridge + ')'; g.fillRect(C.RIV0 - 2, 168, (C.RIV1 - C.RIV0 + 4) * Z.bridge, 20); g.fillStyle = 'rgba(255,255,255,' + 0.8 * Z.bridge + ')'; g.fillRect(C.RIV0 - 2, 168, (C.RIV1 - C.RIV0 + 4) * Z.bridge, 1); g.fillRect(C.RIV0 - 2, 187, (C.RIV1 - C.RIV0 + 4) * Z.bridge, 1); }
      Z.lamps.forEach(function (q) {
        g.fillStyle = '#6a7088'; g.fillRect(q.x - 2, q.y - 8, 4, 9); g.fillRect(q.x - 4, q.y - 12, 8, 4); g.fillStyle = q.lit ? '#e6f6ff' : '#2a3048'; g.fillRect(q.x - 2, q.y - 11, 4, 2);
        if (q.lit) { gr = g.createRadialGradient(q.x, q.y - 10, 1, q.x, q.y - 10, 30); gr.addColorStop(0, 'rgba(170,220,255,0.45)'); gr.addColorStop(1, 'rgba(170,220,255,0)'); g.fillStyle = gr; g.fillRect(q.x - 30, q.y - 40, 60, 60); }
        else { g.strokeStyle = 'rgba(170,220,255,0.4)'; g.lineWidth = 1; g.beginPath(); g.arc(q.x, q.y, 22, 0, PI * 2); g.stroke(); if (q.v > 0) { g.strokeStyle = '#e6f6ff'; g.lineWidth = 2; g.beginPath(); g.arc(q.x, q.y, 22, -PI / 2, -PI / 2 + PI * 2 * q.v / q.need); g.stroke(); } }      // 輪の中で祈ると、ともる
      });
    }
    zones(g, Z, t);
    if (Z.ped && !Z.ped.done) [[Z.ped.a, RGB[0]], [Z.ped.b, RGB[1]]].forEach(function (q) {      // 月の台座
      v = 0.5 + 0.5 * Math.sin(t * 0.1); g.fillStyle = '#6a7088'; g.beginPath(); g.ellipse(q[0].x, q[0].y, 12, 5, 0, 0, PI * 2); g.fill();
      g.strokeStyle = 'rgba(' + q[1] + ',' + (0.6 + 0.4 * v) + ')'; g.lineWidth = 2; g.beginPath(); g.ellipse(q[0].x, q[0].y, 12 + v * 2, 5 + v, 0, 0, PI * 2); g.stroke(); g.fillStyle = 'rgba(' + q[1] + ',0.25)'; g.fillRect(q[0].x - 4, q[0].y - 30, 8, 30);
    });
    Z.sweeps.forEach(function (q) {      // 夜喰みの腕が、なぎはらう帯
      if (q.t < 0) return; v = q.t < 56 ? 0.15 + 0.35 * (q.t / 56) : 0.9; g.fillStyle = q.t < 56 ? 'rgba(255,70,110,' + v + ')' : 'rgba(40,8,60,' + v + ')';
      if (q.h) g.fillRect(0, q.v - 11, W, 22); else g.fillRect(q.v - 11, C.Y0 - 6, 22, H);
      if (q.t >= 56) { g.fillStyle = 'rgba(255,200,230,0.8)'; if (q.h) g.fillRect(0, q.v - 1, W, 2); else g.fillRect(q.v - 1, C.Y0 - 6, 2, H); }
    });
    Z.steps.forEach(function (q) { g.fillStyle = 'rgba(' + (q.i ? '255,150,178' : '170,220,255') + ',' + 0.55 * q.t / 46 + ')'; g.fillRect(rd(q.x) - 1, rd(q.y), 3, 1); });      // 光の足あと
    Z.stones.forEach(function (q) { stone(g, q, t); });
    L = Z.en.slice().sort(function (p, q) { return p.y - q.y; }); L.forEach(function (q) { enemy(g, q, t); });
    Z.folk.forEach(function (f, n) { folk(g, f, n, t); });
    if (b) {
      boss(g, b, t, Z); gap = gapOf(Z);
      if (b.a > 0.05) {
        if (b.st === 'eat') tendril(g, b, b.eatK === 'blue' ? 240 - gap : 240 + gap, Z.eatP, t);
        else if (b.hp > 0 && (b.st === 'hold' || b.st === 'last')) { if (Z.ecl === 'blue' || Z.ecl === 'both') tendril(g, b, 240 - gap, 1, t); if (Z.ecl === 'red' || Z.ecl === 'both') tendril(g, b, 240 + gap, 1, t); }
      }
    }
    Z.shots.forEach(function (q) { s = rd(q.x); y = rd(q.y); if (q.pl) { g.fillStyle = '#ffffff'; g.fillRect(s - 1, y - 7, 3, 3); g.fillStyle = 'rgba(143,208,255,0.6)'; g.fillRect(rd(s - q.vx * 1.5) - 1, rd(y - 6 - q.vy * 1.5), 2, 2); } else { g.fillStyle = '#12041e'; g.fillRect(s - 2, y - 2, 5, 5); g.fillStyle = '#ff6ad0'; g.fillRect(s - 1, y - 1, 3, 3); } });
    Z.motes.forEach(function (m) {      // 祓われた影が、光になって、海へ帰る
      for (i = 0; i < 3; i++) {
        u = clamp(m.t / 80 - i * 0.035, 0, 1); e = u * u * (3 - 2 * u); x = m.x + (m.tx - m.x) * e; y = m.y + (74 - m.y) * e - Math.sin(u * PI) * 26;
        g.fillStyle = m.big ? 'rgba(255,233,168,' + (1 - i * 0.33) + ')' : 'rgba(191,228,255,' + (0.85 - i * 0.3) + ')'; g.fillRect(rd(x), rd(y), i ? 1 : 2, i ? 1 : 2);
      }
      if (m.big && m.t % 6 < 3) { g.fillStyle = '#ffffff'; g.fillRect(rd(x) - 1, rd(y), 4, 1); g.fillRect(rd(x), rd(y) - 1, 1, 4); }
    });
    Z.rings.forEach(function (q) {
      v = q.t / 34;
      if (q.k === 'ishi') { g.strokeStyle = 'rgba(255,150,178,' + (1 - v) + ')'; g.lineWidth = 2; g.beginPath(); g.arc(q.x, q.y, C.ISHI_R * Math.min(1, v * 2.2), 0, PI * 2); g.stroke(); return; }
      if (q.k === 'slam') { g.strokeStyle = 'rgba(255,90,120,' + (1 - v) + ')'; g.lineWidth = 2; g.beginPath(); g.arc(q.x, q.y, 30 * Math.min(1, v * 3), 0, PI * 2); g.stroke(); return; }
      if (q.k === 'lamp') { g.strokeStyle = 'rgba(255,255,255,' + (1 - v) + ')'; g.lineWidth = 2; g.beginPath(); g.arc(q.x, q.y - 6, 64 * v, 0, PI * 2); g.stroke(); return; }
      g.strokeStyle = 'rgba(255,255,255,' + (1 - v) + ')'; g.lineWidth = 4; g.beginPath(); g.arc(q.x, q.y - 6, 140 * v, 0, PI * 2); g.stroke();
      g.strokeStyle = 'rgba(255,106,138,' + (1 - v) + ')'; g.lineWidth = 2; g.beginPath(); g.arc(q.x, q.y - 6, 118 * v, 0, PI * 2); g.stroke(); g.strokeStyle = 'rgba(143,208,255,' + (1 - v) + ')'; g.beginPath(); g.arc(q.x, q.y - 6, 96 * v, 0, PI * 2); g.stroke();
    });
    if (Z.pillar > 0.01) {      // 紅蒼交錯: 空までとどく、光の柱
      v = Z.pillar; gr = g.createLinearGradient(Z.px - 34, 0, Z.px + 34, 0); gr.addColorStop(0, 'rgba(143,208,255,0)'); gr.addColorStop(0.32, 'rgba(143,208,255,' + 0.5 * v + ')'); gr.addColorStop(0.5, 'rgba(255,255,255,' + 0.92 * v + ')'); gr.addColorStop(0.68, 'rgba(255,106,138,' + 0.5 * v + ')'); gr.addColorStop(1, 'rgba(255,106,138,0)');
      g.fillStyle = gr; g.fillRect(Z.px - 34, 0, 68, Z.py);
    }
    Z.fx.forEach(function (f) { g.fillStyle = f.c; g.globalAlpha = Math.min(1, f.t / 10); g.fillRect(rd(f.x), rd(f.y), 2, 2); }); g.globalAlpha = 1;
    if (Z.dawn > 0.01) { gr = g.createLinearGradient(0, 20, 0, 100); gr.addColorStop(0, 'rgba(255,170,150,0)'); gr.addColorStop(1, 'rgba(255,190,140,' + 0.5 * Z.dawn + ')'); g.fillStyle = gr; g.fillRect(0, 0, W, 100); g.fillStyle = 'rgba(255,225,200,' + 0.1 * Z.dawn + ')'; g.fillRect(0, 0, W, H); }
    if (Z.moonGap > 0.01) {      // 緒が切れたあと: 空が、青と紅に分かれる
      v = Math.min(1, Z.moonGap * 3); gr = g.createLinearGradient(0, 0, W, 0); gr.addColorStop(0, 'rgba(70,130,255,' + 0.2 * v + ')'); gr.addColorStop(0.46, 'rgba(70,130,255,0)'); gr.addColorStop(0.54, 'rgba(255,60,100,0)'); gr.addColorStop(1, 'rgba(255,60,100,' + 0.2 * v + ')'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
    }
    if (Z.koku && !Z.ecl && Z.state === 'play') {      // 刻の色
      v = Z.mb - Z.mr;
      if (v > 0.1) { g.fillStyle = 'rgba(70,130,255,' + 0.13 * v / 0.7 + ')'; g.fillRect(0, 0, W, H); } else if (v < -0.1) { g.fillStyle = 'rgba(255,60,100,' + 0.13 * -v / 0.7 + ')'; g.fillRect(0, 0, W, H); } else { g.fillStyle = 'rgba(255,240,200,0.06)'; g.fillRect(0, 0, W, H); }
    }
    v = Math.max(Z.eb, Z.er);
    if (v > 0.01) {      // 月を喰われた闇
      g.fillStyle = 'rgba(6,2,20,' + (0.3 * v + 0.22 * Math.min(Z.eb, Z.er)) + ')'; g.fillRect(0, 0, W, H);
      if (Z.eb > Z.er + 0.2) { g.fillStyle = 'rgba(255,60,100,' + 0.1 * Z.eb + ')'; g.fillRect(0, 0, W, H); } else if (Z.er > Z.eb + 0.2) { g.fillStyle = 'rgba(70,130,255,' + 0.1 * Z.er + ')'; g.fillRect(0, 0, W, H); }
    }
    if (Z.white > 0) { g.fillStyle = 'rgba(255,255,255,' + Z.white + ')'; g.fillRect(0, 0, W, H); }
  }

  // ================================================================ 人物・光背・月の緒（細かい層）
  function spr(F, im, f, x, y, face, k, a, sy) { if (!ready(im) || !f) return; F.save(); F.globalAlpha = a === undefined ? 1 : a; F.translate(x, y); F.scale(face * k, k * (sy || 1)); F.drawImage(im, f[0], f[1], f[2], f[3], -f[4], -f[5], f[2], f[3]); F.restore(); }
  function fr(D, n, i) { var a = D && D.frames && D.frames[n]; return a ? a[i % a.length] : null; }
  function sealed(Z, p) { return Z.state === 'play' && (p.i ? Z.kR <= 0 : Z.kB <= 0); }
  function halo(F, Z, p, t) {      // 光背: 祈っているあいだ、大きく明るい。月を喰われると、消える
    var pr = p.pray >= C.PRAY, pw = Z.state === 'play' ? (p.i ? Z.kR : Z.kB) : 1, cx = p.x, cy = p.y - 26, r, a, i, an, len;
    if (p.down || sealed(Z, p) || (Z.part && Z.part.snap > 120)) return;
    r = 8.5 + (pr ? 1.6 + Math.sin(t * 0.15) * 0.8 : 0); a = (pr ? 0.9 : 0.42) * clamp(pw, 0.5, 1.3);
    F.save(); F.globalAlpha = a * 0.22; F.fillStyle = 'rgb(' + RGB[p.i] + ')'; F.beginPath(); F.arc(cx, cy, r, 0, PI * 2); F.fill();
    F.globalAlpha = a; F.strokeStyle = 'rgb(' + RGB[p.i] + ')'; F.lineWidth = 0.7; F.beginPath(); F.arc(cx, cy, r, 0, PI * 2); F.stroke();
    F.lineWidth = 0.5; for (i = 0; i < 12; i++) { an = i / 12 * PI * 2 + t * 0.006 * (p.i ? -1 : 1); len = (i % 2 ? 2.2 : 4) + (pr ? 1.5 : 0); F.beginPath(); F.moveTo(cx + Math.cos(an) * (r + 1), cy + Math.sin(an) * (r + 1)); F.lineTo(cx + Math.cos(an) * (r + 1 + len), cy + Math.sin(an) * (r + 1 + len)); F.stroke(); }
    F.restore();
  }
  function person(F, Z, p, t) {
    var D = p.i ? window.REBELL_KOUGETSU : window.REBELL_RUI, im = p.i ? IMG.kou : IMG.tsuku, f, bob = p.mv ? 0 : Math.sin(t * 0.07 + p.i * 2) * 0.4, snap = Z.part && Z.part.snap, pr = p.pray >= C.PRAY, al = sealed(Z, p) ? 0.72 : 1, i, v;
    if (p.inv > 0 && p.inv < 600 && (t >> 1) % 2 && !p.down) return;
    F.fillStyle = 'rgba(10,6,30,0.35)'; F.beginPath(); F.ellipse(p.x, p.y + 1, 8, 2.6, 0, 0, PI * 2); F.fill();
    halo(F, Z, p, t);
    if (p.i) {
      f = p.mv ? fr(D, 'walk', p.wt >> 3) : fr(D, 'idle', 0);
      if (p.down) spr(F, im, fr(D, 'idle', 0), p.x, p.y, p.face, 0.5, 0.7, 0.7); else spr(F, im, f, p.x, p.y + bob, p.face, 0.5, al);
      if (p.at > 0 && !p.down) { F.save(); F.globalAlpha = p.at / 12; F.strokeStyle = '#ff6a8a'; F.lineWidth = 3; F.lineCap = 'round'; F.beginPath(); F.arc(p.x, p.y - 10, 24, p.aim - 1.2 + (1 - p.at / 12) * 1.4, p.aim + 0.2 + (1 - p.at / 12) * 1.2); F.stroke(); F.strokeStyle = '#ffffff'; F.lineWidth = 1; F.stroke(); F.restore(); }
      if (pr) for (i = 0; i < 3; i++) { v = (t * 0.03 + i / 3) % 1; F.fillStyle = 'rgba(255,150,178,' + (1 - v) * (p.mend ? 1 : 0.6) + ')'; F.fillRect(p.x - 6 + i * 6, p.y - v * 14, 1, 1.6); }      // 祈り（石を直しているあいだ、紅い光が立ちのぼる）
    } else {
      // 2026-12-13: 女神の衣（星の外套）の姿のドット絵（REBELL_RUI の g_idle / g_pray / g_offer / g_moon。ユーザーが作り直した絵）。
      //   歩くコマは無いので、すべるように進む（足もとに、青い光の粒）。光を放つ = 手をさしのべる ／ 祈り = 手を合わせて目を閉じる ／ 紅蒼交錯 = 三日月をかかげる ／ 倒れる・別れ = うなだれる
      var Fg = D.frames, q = t % 220, tk = G.state === 'talk' ? G.talk : null, ln = tk && tk.lines ? tk.lines[tk.i] : null, sayT = ln && ln.who === 'tsuku' ? tk.t : -1;
      f = p.down ? Fg.g_pray[3]
        : snap ? (snap < 150 ? Fg.g_idle[0] : D.seq('g_pray', snap - 150, 16))
        : Z.pillar > 0.3 ? D.seq('g_moon', (1 - Z.pillar) * 40 + 8, 8)
        : sayT >= 0 && (ln.face === 'gentle' || ln.face === 'smile') ? D.seq('g_offer', sayT, 9)      // 話すとき: やさしい台詞は手をさしのべ、かなしい台詞は胸に手、考える台詞は手を合わせる
        : sayT >= 0 && ln.face === 'sad' ? Fg.g_pray[0] : sayT >= 0 && ln.face === 'think' ? Fg.g_pray[1]
        : pr && !tk ? Fg.g_pray[2]
        : p.at > 0 ? Fg.g_offer[1 + Math.min(2, (10 - p.at) >> 2)]
        : p.pray > 8 ? Fg.g_pray[p.pray > C.PRAY * 0.6 ? 1 : 0]
        : q < 4 || (q >= 9 && q < 13) ? Fg.g_idle[1] : q < 9 ? Fg.g_idle[2] : Fg.g_idle[(t >> 6) & 1 ? 3 : 0];
      if (p.down) spr(F, im, f, p.x, p.y, p.face, 0.5, 0.75, 0.82);
      else {
        if (p.mv && !snap) { bob = Math.sin(p.wt * 0.2) * 0.5 - 0.6; for (i = 0; i < 3; i++) { v = (p.wt * 0.05 + i / 3) % 1; F.fillStyle = 'rgba(190,232,255,' + (1 - v) * 0.75 + ')'; F.fillRect(p.x - p.face * (3 + v * 11) + Math.sin(p.wt * 0.3 + i * 2) * 1.2, p.y - 1 - v * 5, 1, 1); } }
        spr(F, im, f, p.x, p.y + bob, p.face, 0.5, al);
      }
      if (Z.act === 3 && p.x > C.RIV0 && p.x < C.RIV1 && Z.state === 'play') { F.strokeStyle = 'rgba(190,230,255,0.8)'; F.lineWidth = 0.8; F.beginPath(); F.ellipse(p.x, p.y + 1, 7 + (t % 20) * 0.4, 2.4 + (t % 20) * 0.12, 0, 0, PI * 2); F.stroke(); }
      if (pr) for (i = 0; i < 4; i++) { v = (t * 0.02 + i / 4) % 1; F.fillStyle = 'rgba(210,240,255,' + (1 - v) * 0.8 + ')'; F.fillRect(p.x - 9 + i * 6 + Math.sin(t * 0.05 + i) * 2, p.y - 2 - v * 22, 1, 1.6); }      // 祈り（青い光が立ちのぼる）
    }
    if (!p.down && p.pray > 6 && p.pray < C.PRAY) { F.strokeStyle = 'rgba(' + RGB[p.i] + ',0.9)'; F.lineWidth = 1; F.beginPath(); F.arc(p.x, p.y + 1, 9, -PI / 2, -PI / 2 + PI * 2 * p.pray / C.PRAY); F.stroke(); }      // 祈りはじめるまで
    if (p.down && p.rev > 0) { F.strokeStyle = '#ffe9a8'; F.lineWidth = 1.6; F.beginPath(); F.arc(p.x, p.y - 12, 13, -PI / 2, -PI / 2 + PI * 2 * p.rev / 80); F.stroke(); }
  }
  function threadLine(F, Z, t) {      // 月の緒: 紅と青の、撚り糸
    var a = Z.P[0], b = Z.P[1], v = Z.link, dx = b.x - a.x, dy = b.y - a.y, d = Math.sqrt(dx * dx + dy * dy) || 1, part = Z.state === 'part', w, nx = -dy / d, ny = dx / d, n = Math.max(6, rd(d / 4)), dk = Math.min(Z.eb, Z.er), i, u, s;
    if (v <= 0.02 || !Z.tied) return;
    w = part ? Math.max(0.5, 2 - d / 140) : 0.7 + Z.pw * 0.8;
    if (part) v *= 0.55 + 0.45 * Math.sin(t * (0.1 + d * 0.002)) * (d > 150 ? 1 : 0.3) + 0.2;
    v = clamp(v, 0, 1);
    F.save(); F.lineCap = 'round';
    F.globalAlpha = (0.2 + 0.4 * dk) * v; F.strokeStyle = '#ffffff'; F.lineWidth = w + 3.6 + dk * 4; F.beginPath(); F.moveTo(a.x, a.y - 10); F.lineTo(b.x, b.y - 10); F.stroke();
    [['#8fd0ff', 0], ['#ff6a8a', PI]].forEach(function (c) {
      F.globalAlpha = v; F.strokeStyle = c[0]; F.lineWidth = w * 0.75; F.beginPath();
      for (i = 0; i <= n; i++) { u = i / n; s = Math.sin(u * d * 0.2 - t * 0.09 + c[1]) * 1.5 * Math.sin(u * PI); if (i) F.lineTo(a.x + dx * u + nx * s, a.y - 10 + dy * u + ny * s); else F.moveTo(a.x, a.y - 10); }
      F.stroke();
    });
    F.globalAlpha = v * 0.9; F.strokeStyle = '#ffffff'; F.lineWidth = Math.max(0.4, w * 0.3); F.beginPath(); F.moveTo(a.x, a.y - 10); F.lineTo(b.x, b.y - 10); F.stroke();
    F.fillStyle = '#ffffff'; for (i = 0; i < 3; i++) { u = ((t * 0.012 + i / 3) % 1); F.fillRect(a.x + dx * u - 0.8, a.y + dy * u - 10.8, 1.6, 1.6); }
    F.restore();
  }
  function chars(F, SCALE, ox, oy) {
    var Z = C.z(), t = Z.t + Z.idleT, L;
    F.save(); F.setTransform(SCALE, 0, 0, SCALE, ox * SCALE, oy * SCALE); F.imageSmoothingEnabled = false;
    Z.stones.forEach(function (s) {      // 石が留めている数（神は、数える）と、石の持ち
      if (s.cnt > 0) { F.font = '700 8px ' + R.UI.MIN; F.textAlign = 'center'; F.lineWidth = 2.2; F.strokeStyle = OL; F.strokeText(C.KANJI[Math.min(12, s.cnt)], s.x, s.y - 16); F.fillStyle = '#ffc0d0'; F.fillText(C.KANJI[Math.min(12, s.cnt)], s.x, s.y - 16); }
      if (s.hp < C.ISHI_HP - 1) { F.fillStyle = OL; F.fillRect(s.x - 6, s.y + 3, 12, 2.4); F.fillStyle = s.hp < 35 ? '#ff4a5e' : '#ffb8c8'; F.fillRect(s.x - 5.5, s.y + 3.5, 11 * Math.max(0, s.hp) / C.ISHI_HP, 1.4); }
    });
    threadLine(F, Z, t);
    L = Z.P.slice().sort(function (a, b) { return a.y - b.y; }); L.forEach(function (p) { person(F, Z, p, t); });
    Z.texts.forEach(function (q) { F.globalAlpha = Math.min(1, q.t / 20); F.font = '700 9px ' + R.UI.MIN; F.textAlign = 'center'; F.lineWidth = 2.4; F.strokeStyle = OL; F.strokeText(q.s, q.x, q.y); F.fillStyle = q.c; F.fillText(q.s, q.x, q.y); }); F.globalAlpha = 1;
    F.restore();
  }

  // ================================================================ HUD
  function bar(g, x, y, w, v, col, flip) {
    var U = R.UI; U.panel(g, x, y, w, 34, 6, '#15122e', '#ffffff', 4);
    var iw = (w - 12) * clamp(v, 0, 1); if (iw > 1) { g.fillStyle = col; g.fillRect(flip ? x + w - 6 - iw : x + 6, y + 6, iw, 22); g.fillStyle = 'rgba(255,255,255,.5)'; g.fillRect(flip ? x + w - 6 - iw : x + 6, y + 7, iw, 3); }
  }
  function face(g, im, x, y, w, col) { var U = R.UI, h = rd(w * 0.68); U.panel(g, x - 4, y - 4, w + 8, h + 8, 8, col, null); if (ready(im)) { g.save(); U.cham(g, x, y, w, h, 6); g.clip(); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(im, x, y, w, h); g.restore(); } }
  function vtext(g, s, x, y, size, col, font, stroke, sw) { var i; for (i = 0; i < s.length; i++) R.UI.T(g, s.charAt(i), x, y + i * size * 1.06, size, col, 'center', font, stroke, sw); }
  function ell(g, x, y, rx, ry) { g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, PI * 2); g.fill(); }
  // ---- 絵巻の部品
  function nightSea(g, hy, t) {
    var gr, i;
    gr = g.createLinearGradient(0, 0, 0, hy); gr.addColorStop(0, '#03041a'); gr.addColorStop(0.65, '#0c1648'); gr.addColorStop(1, '#1c2c78'); g.fillStyle = gr; g.fillRect(0, 0, 1920, hy);
    for (i = 0; i < 150; i++) { g.fillStyle = 'rgba(255,255,255,' + (0.2 + 0.6 * hash(i * 3)) * (0.7 + 0.3 * Math.sin(t * 0.03 + i)) + ')'; g.fillRect(hash(i * 7) * 1920, hash(i * 13) * (hy - 30), 3, 3); }
    gr = g.createLinearGradient(0, hy, 0, 1080); gr.addColorStop(0, '#1a4a8a'); gr.addColorStop(1, '#081a3c'); g.fillStyle = gr; g.fillRect(0, hy, 1920, 1080 - hy);
    g.fillStyle = 'rgba(200,225,255,0.35)'; g.fillRect(0, hy, 1920, 3);
    for (i = 0; i < 26; i++) { g.fillStyle = 'rgba(160,210,255,' + (0.1 + 0.08 * Math.sin(t * 0.04 + i)) + ')'; g.fillRect(((hash(i * 5) * 1920 + t * (0.3 + i * 0.04)) % 2100) - 160, hy + 14 + i * ((1080 - hy) / 28), 80 + i * 6, 3); }
  }
  function cardMoon(g, x, y, r, i, a, hy, t) {      // i = 0 青 / 1 紅。hy = 水平線（海に、月の道）
    var rgb = i ? '255,90,140' : '140,200,255', gr, p;
    gr = g.createRadialGradient(x, y, r * 0.2, x, y, r * 2.8); gr.addColorStop(0, 'rgba(' + rgb + ',' + 0.55 * a + ')'); gr.addColorStop(1, 'rgba(' + rgb + ',0)'); g.fillStyle = gr; g.fillRect(x - r * 2.8, y - r * 2.8, r * 5.6, r * 5.6);
    g.globalAlpha = a; g.fillStyle = i ? '#ff5a8c' : '#bfe0ff'; g.beginPath(); g.arc(x, y, r, 0, PI * 2); g.fill();
    g.fillStyle = i ? 'rgba(206,44,98,0.5)' : 'rgba(150,186,232,0.6)';      // 月の海
    [[-0.3, -0.18, 0.24], [0.28, 0.26, 0.17], [0.12, -0.46, 0.11], [-0.14, 0.42, 0.13], [0.46, -0.12, 0.08]].forEach(function (m) { g.beginPath(); g.arc(x + m[0] * r, y + m[1] * r, m[2] * r, 0, PI * 2); g.fill(); });
    gr = g.createRadialGradient(x - r * 0.36, y - r * 0.38, r * 0.05, x, y, r); gr.addColorStop(0, 'rgba(255,255,255,0.6)'); gr.addColorStop(0.55, 'rgba(255,255,255,0)'); gr.addColorStop(1, i ? 'rgba(110,8,48,0.4)' : 'rgba(50,84,160,0.4)');
    g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, PI * 2); g.fill(); g.globalAlpha = 1;
    if (hy) for (p = 0; p < 22; p++) { g.fillStyle = 'rgba(' + rgb + ',' + (0.34 - p * 0.013) * a + ')'; g.fillRect(x - 14 - p * 5 + (hash(p + (t >> 4) + i * 50) - 0.5) * 26, hy + 8 + p * ((1080 - hy) / 24), 28 + p * 10, 5); }
  }
  function fig(g, x, y, s, i) {      // 神の小さな姿（絵巻の影絵）: 衣と、光背
    var gr;
    gr = g.createRadialGradient(x, y - 70 * s, 4, x, y - 70 * s, 92 * s); gr.addColorStop(0, 'rgba(' + RGB[i] + ',0.5)'); gr.addColorStop(1, 'rgba(' + RGB[i] + ',0)'); g.fillStyle = gr; g.fillRect(x - 92 * s, y - 162 * s, 184 * s, 184 * s);
    g.strokeStyle = 'rgba(' + RGB[i] + ',0.95)'; g.lineWidth = 3; g.beginPath(); g.arc(x, y - 84 * s, 26 * s, 0, PI * 2); g.stroke();
    g.fillStyle = i ? '#3a0c1c' : '#0e2a4a'; g.beginPath(); g.moveTo(x - 24 * s, y); g.lineTo(x - 12 * s, y - 70 * s); g.lineTo(x + 12 * s, y - 70 * s); g.lineTo(x + 24 * s, y); g.closePath(); g.fill();
    g.beginPath(); g.arc(x, y - 84 * s, 13 * s, 0, PI * 2); g.fill();
    g.fillStyle = 'rgba(' + RGB[i] + ',0.95)'; g.fillRect(x - 12 * s, y - 70 * s, 24 * s, 3);
  }
  function boat(g, x, y, s, t) {      // 二柱をのせた舟と、舵
    g.strokeStyle = '#0a0618'; g.lineWidth = 9 * s; g.lineCap = 'round'; g.beginPath(); g.moveTo(x + 150 * s, y - 22 * s); g.lineTo(x + 236 * s, y + 84 * s); g.stroke();      // 舵
    g.fillStyle = '#0a0618'; g.beginPath(); g.moveTo(x + 214 * s, y + 60 * s); g.lineTo(x + 262 * s, y + 96 * s); g.lineTo(x + 236 * s, y + 112 * s); g.lineTo(x + 204 * s, y + 80 * s); g.closePath(); g.fill();
    fig(g, x - 56 * s, y + 6 * s, s, 0); fig(g, x + 56 * s, y + 6 * s, s, 1);
    g.strokeStyle = 'rgba(255,255,255,' + (0.6 + 0.3 * Math.sin(t * 0.06)) + ')'; g.lineWidth = 3; g.beginPath(); g.moveTo(x - 44 * s, y - 40 * s); g.lineTo(x + 44 * s, y - 40 * s); g.stroke();      // 緒
    g.fillStyle = '#0a0618'; g.beginPath(); g.moveTo(x - 200 * s, y - 30 * s); g.quadraticCurveTo(x - 150 * s, y + 44 * s, x, y + 48 * s); g.quadraticCurveTo(x + 150 * s, y + 44 * s, x + 200 * s, y - 30 * s); g.quadraticCurveTo(x, y + 14 * s, x - 200 * s, y - 30 * s); g.fill();
    g.fillStyle = 'rgba(200,225,255,0.5)'; g.fillRect(x - 150 * s, y + 46 * s, 300 * s, 3);
  }
  function hazeBands(g, t, top, bot) {      // すやり霞（金の雲）: 絵巻の上と下
    var gr, i, x;
    gr = g.createLinearGradient(0, 0, 0, top + 40); gr.addColorStop(0, 'rgba(196,156,88,0.97)'); gr.addColorStop(0.7, 'rgba(214,180,112,0.9)'); gr.addColorStop(1, 'rgba(226,196,130,0)'); g.fillStyle = gr; g.fillRect(0, 0, 1920, top + 40);
    gr = g.createLinearGradient(0, bot - 40, 0, 1080); gr.addColorStop(0, 'rgba(226,196,130,0)'); gr.addColorStop(0.2, 'rgba(218,186,120,0.92)'); gr.addColorStop(1, 'rgba(196,156,88,0.98)'); g.fillStyle = gr; g.fillRect(0, bot - 40, 1920, 1120 - bot);
    g.fillStyle = 'rgba(224,194,130,0.92)'; for (i = 0; i < 10; i++) { x = ((i * 250 + t * 0.18) % 2400) - 240; ell(g, x, top + 4 + (i % 3) * 12, 180, 22); ell(g, 1920 - x, bot + 4 - (i % 2) * 14, 210, 24); }
    for (i = 0; i < 70; i++) { g.fillStyle = 'rgba(255,244,200,' + (0.25 + 0.5 * hash(i * 7)) + ')'; g.fillRect(hash(i * 3) * 1920, i % 2 ? hash(i * 11) * top : bot + 20 + hash(i * 13) * (1040 - bot), 4, 4); }      // 金の砂子
  }
  function emakiCard(g, Z) {
    var U = R.UI, q = Z.emaki, c = C.EMAKI[q.i], t = q.t, a = Math.min(1, t / 40), i, gr, x, y, v, D, f, n = c.lines.length, tt = Z.t;
    g.fillStyle = '#000000'; g.fillRect(0, 0, 1920, 1080); g.globalAlpha = a;
    if (c.bg === 'fune') {      // 二つの月の下、夜の海をわたる舟
      nightSea(g, 600, tt); cardMoon(g, 850, 330, 92, 0, 1, 600, tt); cardMoon(g, 1070, 330, 92, 1, 1, 600, tt);
      g.fillStyle = 'rgba(255,255,255,0.6)'; g.fillRect(942, 328, 36, 4);
      boat(g, 960 + Math.sin(tt * 0.008) * 30, 650 + Math.sin(tt * 0.04) * 6, 1, tt);
    } else if (c.bg === 'se') {      // 舵が、浅い瀬にかかる
      nightSea(g, 470, tt); cardMoon(g, 1500, 220, 60, 0, 0.9, 470, tt); cardMoon(g, 1640, 220, 60, 1, 0.9, 470, tt);
      x = 1180; y = 800; v = Math.min(1, t / 160);
      gr = g.createRadialGradient(x, y, 10, x, y, 420); gr.addColorStop(0, 'rgba(150,240,230,' + 0.75 * v + ')'); gr.addColorStop(0.5, 'rgba(90,200,220,' + 0.3 * v + ')'); gr.addColorStop(1, 'rgba(90,200,220,0)'); g.fillStyle = gr; g.fillRect(x - 420, y - 240, 840, 480);      // 瀬の光
      for (i = 0; i < 4; i++) { f = ((t * 0.006 + i / 4) % 1); g.strokeStyle = 'rgba(220,255,250,' + (1 - f) * 0.7 * v + ')'; g.lineWidth = 4; g.beginPath(); g.ellipse(x, y, 60 + f * 320, 16 + f * 86, 0, 0, PI * 2); g.stroke(); }
      g.save(); g.translate(880, 640 + Math.sin(tt * 0.04) * 4); g.rotate(0.07 * v); boat(g, 0, 0, 1.3, tt); g.restore();
      for (i = 0; i < 14; i++) { g.fillStyle = 'rgba(255,255,255,' + (0.4 + 0.5 * hash(i + (tt >> 3))) * v + ')'; g.fillRect(x - 60 + hash(i * 5 + (tt >> 3)) * 120, y - 30 - hash(i * 9 + (tt >> 3)) * 60, 5, 5); }
    } else if (c.bg === 'shima') {      // 珊瑚が盛りあがり、島になる
      nightSea(g, 600, tt); cardMoon(g, 330, 250, 70, 0, 0.9, 600, tt); cardMoon(g, 1590, 250, 70, 1, 0.9, 600, tt);
      v = Math.min(1, t / 240); v = v * v * (3 - 2 * v); y = 640 - 250 * v;
      for (i = 0; i < 5; i++) { gr = g.createLinearGradient(0, y - 300, 0, y + 60); gr.addColorStop(0, 'rgba(255,244,210,0)'); gr.addColorStop(1, 'rgba(255,244,210,' + 0.16 * v + ')'); g.fillStyle = gr; g.fillRect(700 + i * 110 + Math.sin(tt * 0.02 + i) * 14, y - 300, 60, 380); }      // 立ちのぼる光
      g.fillStyle = '#1a1432'; g.beginPath(); g.moveTo(380, 660); g.quadraticCurveTo(700, y + 40, 960, y); g.quadraticCurveTo(1220, y + 40, 1540, 660); g.closePath(); g.fill();
      g.strokeStyle = 'rgba(255,220,230,' + 0.6 * v + ')'; g.lineWidth = 4; g.beginPath(); g.moveTo(520, 640); g.quadraticCurveTo(740, y + 44, 960, y + 2); g.quadraticCurveTo(1180, y + 44, 1400, 640); g.stroke();
      for (i = 0; i < 46; i++) { x = 520 + hash(i * 7) * 880; f = Math.abs(x - 960) / 440; g.fillStyle = hash(i * 3) < 0.5 ? 'rgba(255,170,200,0.55)' : 'rgba(255,255,255,0.5)'; g.fillRect(x, y + 30 + f * f * (630 - y) + hash(i * 11) * (640 - y - f * f * (630 - y)) * 0.6, 7, 5); }      // 珊瑚
      for (i = 0; i < 3; i++) { f = ((t * 0.005 + i / 3) % 1); g.strokeStyle = 'rgba(220,240,255,' + (1 - f) * 0.6 + ')'; g.lineWidth = 4; g.beginPath(); g.ellipse(960, 668, 560 + f * 360, 20 + f * 40, 0, 0, PI * 2); g.stroke(); }
      if (v > 0.6) { g.globalAlpha = a * clamp((v - 0.6) / 0.3, 0, 1); fig(g, 910, y + 6, 0.8, 0); fig(g, 1010, y + 6, 0.8, 1); g.globalAlpha = a; }
      for (i = 0; i < 9; i++) { f = clamp((t - 300 - i * 26) / 40, 0, 1); if (f <= 0) continue; x = 640 + hash(i * 13 + 2) * 640; g.fillStyle = 'rgba(255,200,110,' + f + ')'; g.fillRect(x, y + 70 + Math.abs(x - 960) * 0.36 + hash(i * 5) * 30, 7, 9); }      // 灯
    } else {      // futa: 数える神と、送る女神
      nightSea(g, 640, tt); cardMoon(g, 560, 260, 96, 0, 1, 640, tt); cardMoon(g, 1360, 260, 96, 1, 1, 640, tt);
      g.fillStyle = '#141030'; g.beginPath(); g.moveTo(0, 1080); g.lineTo(0, 760); g.quadraticCurveTo(480, 640, 960, 700); g.quadraticCurveTo(1440, 640, 1920, 760); g.lineTo(1920, 1080); g.closePath(); g.fill();
      for (i = 0; i < 24; i++) { x = 1020 + hash(i * 7 + 1) * 800; y = 730 + hash(i * 5 + 3) * 120 + Math.abs(x - 1400) * 0.05; g.fillStyle = 'rgba(255,200,110,' + (0.6 + 0.4 * Math.sin(tt * 0.05 + i)) + ')'; g.fillRect(x, y, 8, 10); }      // 灯（神のがわ: 数えられている）
      for (i = 0; i < 16; i++) { f = ((tt * 0.003 + hash(i * 11)) % 1); x = 120 + hash(i * 3 + 5) * 700; g.fillStyle = 'rgba(200,236,255,' + (1 - f) * 0.9 + ')'; g.fillRect(x + Math.sin(f * 6 + i) * 20, 760 - f * 420, 6, 6); }      // 帰る光（女神のがわ: 空と海へ）
      D = window.REBELL_RUI; f = fr(D, 'g_pray', 2); g.imageSmoothingEnabled = false;      // 送る女神: 女神の衣で、手を合わせて祈る（2026-12-13 の新しいドット絵）
      v = clamp((t - 200) / 60, 0, 1);      // 月の緒（二柱の胸の高さ。人物のうしろに描く）
      if (v > 0) { gr = g.createLinearGradient(850, 0, 1070, 0); gr.addColorStop(0, '#8fd0ff'); gr.addColorStop(0.5, '#ffffff'); gr.addColorStop(1, '#ff6a8a'); g.globalAlpha = a * v * 0.35; g.strokeStyle = gr; g.lineWidth = 18; g.lineCap = 'round'; g.beginPath(); g.moveTo(850, 668); g.quadraticCurveTo(960, 668 + 22 * Math.sin(tt * 0.03), 850 + 220 * v, 668); g.stroke(); g.globalAlpha = a * v; g.lineWidth = 5; g.stroke(); g.globalAlpha = a; }
      gr = g.createRadialGradient(836, 650, 10, 836, 650, 210); gr.addColorStop(0, 'rgba(150,212,255,0.34)'); gr.addColorStop(1, 'rgba(150,212,255,0)'); g.fillStyle = gr; g.fillRect(620, 440, 430, 420);      // 女神のうしろの、青い月あかり（星の外套は、夜の海に沈みやすいので）
      if (f && ready(IMG.tsuku)) { g.save(); g.translate(830, 786); g.scale(4.4, 4.4); g.drawImage(IMG.tsuku, f[0], f[1], f[2], f[3], -f[4], -f[5], f[2], f[3]); g.restore(); } else fig(g, 830, 786, 1.6, 0);
      D = window.REBELL_KOUGETSU; f = fr(D, 'idle', 0);
      if (f && ready(IMG.kou)) { g.save(); g.translate(1090, 786); g.scale(-4.4, 4.4); g.drawImage(IMG.kou, f[0], f[1], f[2], f[3], -f[4], -f[5], f[2], f[3]); g.restore(); } else fig(g, 1090, 786, 1.6, 1);
    }
    hazeBands(g, tt, 120, c.bg === 'futa' ? 836 : 800);
    U.panel(g, 1756, 150, 104, 500, 8, 'rgba(18,8,40,0.9)', '#e8c878', 4); vtext(g, '月が分かたれた夜', 1808, 222, 50, '#ffe9a8', U.MIN, OL, 6);
    y = 962 - (n - 1) * 34;
    c.lines.forEach(function (s, k) { g.globalAlpha = clamp((t - 50 - k * 80) / 40, 0, 1); U.T(g, s, 960, y + k * 68, 46, '#1a0c2a', 'center', U.MIN, 'rgba(255,244,210,0.75)', 6); });
    g.globalAlpha = t > 60 + n * 80 ? 0.5 + 0.4 * Math.sin(t * 0.1) : 0; U.T(g, I.touchOn ? 'タップ ▶' : 'ENTER ▶', 1870, 1052, 28, '#3a1c28', 'right', U.font, 'rgba(255,244,210,0.7)', 5); g.globalAlpha = 1;
  }
  function epiCard(g, Z) {
    var U = R.UI, q = Z.epi, c = C.EPI[q.i], t = q.t, a = Math.min(1, t / 40), i, gr, x, y, D, f, tt = Z.t;
    g.fillStyle = '#000000'; g.fillRect(0, 0, 1920, 1080); g.globalAlpha = a;
    if (c.bg === 'sky' || c.bg === 'sea') {
      gr = g.createLinearGradient(0, 0, 0, 1080); gr.addColorStop(0, '#04051a'); gr.addColorStop(0.6, '#101a48'); gr.addColorStop(1, '#0a1c44'); g.fillStyle = gr; g.fillRect(0, 0, 1920, 1080);
      for (i = 0; i < 120; i++) { g.fillStyle = 'rgba(255,255,255,' + (0.2 + 0.6 * hash(i * 3)) + ')'; g.fillRect(hash(i * 7) * 1920, hash(i * 13) * 620, 3, 3); }
      cardMoon(g, 330, 230, 74, 0, 1, 0, tt); cardMoon(g, 1590, 230, 74, 1, 1, 0, tt);
      if (c.bg === 'sea') { g.fillStyle = '#0a1c44'; g.fillRect(0, 640, 1920, 440); [[700, RGB[0]], [1220, RGB[1]]].forEach(function (m, n) { y = 660 + Math.min(300, t * 0.7) + n * 30; gr = g.createLinearGradient(0, y - 220, 0, y); gr.addColorStop(0, 'rgba(' + m[1] + ',0)'); gr.addColorStop(1, 'rgba(' + m[1] + ',0.9)'); g.fillStyle = gr; g.fillRect(m[0] - 4, y - 220, 8, 220); g.fillStyle = '#ffffff'; g.fillRect(m[0] - 5, y - 6, 10, 10); }); }
    } else if (c.bg === 'one') {      // 空には、紅い月だけ。青い月は、浜にのぼる
      nightSea(g, 700, tt); cardMoon(g, 1380, 250, 84, 1, 1, 700, tt);
      i = Math.min(1, t / 260); cardMoon(g, 430, 820 - 104 * i, 92, 0, 0.55 * i, 0, tt);      // 字にかからないよう、浜のきわに
      g.fillStyle = '#141030'; g.beginPath(); g.moveTo(0, 1080); g.lineTo(0, 820); g.quadraticCurveTo(520, 760, 1100, 860); g.lineTo(1920, 900); g.lineTo(1920, 1080); g.closePath(); g.fill();
      for (i = 0; i < 18; i++) { f = ((tt * 0.003 + hash(i * 11)) % 1); x = 160 + hash(i * 3 + 5) * 640; g.fillStyle = 'rgba(200,236,255,' + (1 - f) * 0.9 + ')'; g.fillRect(x + (430 - x) * f * 0.6, 850 - f * 170, 6, 6); }
    } else if (c.bg === 'beach') {
      gr = g.createLinearGradient(0, 0, 0, 640); gr.addColorStop(0, '#2a3a78'); gr.addColorStop(0.7, '#e8a8a0'); gr.addColorStop(1, '#ffd8b0'); g.fillStyle = gr; g.fillRect(0, 0, 1920, 640);
      g.fillStyle = 'rgba(255,120,150,0.55)'; g.beginPath(); g.arc(420, 190, 46, 0, PI * 2); g.fill();      // 朝の空に残る、うすい紅い月
      gr = g.createLinearGradient(0, 640, 0, 800); gr.addColorStop(0, '#5a86b8'); gr.addColorStop(1, '#9ac0d8'); g.fillStyle = gr; g.fillRect(0, 640, 1920, 160);
      gr = g.createLinearGradient(0, 780, 0, 1080); gr.addColorStop(0, '#f4f1e4'); gr.addColorStop(1, '#d8d0c0'); g.fillStyle = gr; g.fillRect(0, 780, 1920, 300);
      g.fillStyle = 'rgba(255,255,255,0.8)'; for (i = 0; i < 1920; i += 28) g.fillRect(i + ((t >> 3) % 28), 778 + Math.sin(i * 0.05 + t * 0.05) * 4, 18, 4);
      D = window.REBELL_RUI; f = fr(D, 'wind', [1, 2, 3, 2][(t >> 4) & 3]); if (f && ready(IMG.tsuku)) { g.imageSmoothingEnabled = false; g.save(); g.translate(1240, 900); g.scale(-4.4, 4.4); g.drawImage(IMG.tsuku, f[0], f[1], f[2], f[3], -f[4], -f[5], f[2], f[3]); g.restore(); }      // 今のルイ: 朝の風に、髪がなびく
    } else if (c.bg === 'throne') {
      gr = g.createLinearGradient(0, 0, 0, 1080); gr.addColorStop(0, '#1a0410'); gr.addColorStop(1, '#3a0818'); g.fillStyle = gr; g.fillRect(0, 0, 1920, 1080);
      gr = g.createRadialGradient(960, 330, 20, 960, 330, 420); gr.addColorStop(0, 'rgba(255,60,90,0.55)'); gr.addColorStop(1, 'rgba(255,60,90,0)'); g.fillStyle = gr; g.fillRect(440, 0, 1040, 760); g.fillStyle = '#d83a5a'; g.beginPath(); g.arc(960, 330, 170, 0, PI * 2); g.fill();
      g.fillStyle = '#08020a';      // 城の影
      for (i = 0; i < 5; i++) { x = 960 - (300 - i * 44); y = 760 - i * 92; g.fillRect(x, y, (300 - i * 44) * 2, 96); g.beginPath(); g.moveTo(x - 70, y + 14); g.lineTo(x + 30, y - 26); g.lineTo(960 * 2 - x - 30, y - 26); g.lineTo(960 * 2 - x + 70, y + 14); g.fill(); }
      g.fillRect(0, 850, 1920, 230); for (i = 0; i < 16; i++) g.fillRect(40 + i * 124, 810 - (hash(i) * 60 | 0), 70, 60);
      for (i = 0; i < 40; i++) { g.fillStyle = 'rgba(255,200,120,' + (0.4 + 0.5 * hash(i * 3)) + ')'; g.fillRect(700 + hash(i * 7) * 520, 420 + hash(i * 5) * 420, 5, 7); }
    }
    g.globalAlpha = 1;
    if (c.cap) U.T(g, c.cap, 960, 150, 44, '#ffffff', 'center', U.MIN, OL, 8);
    y = c.bg === 'end' ? 500 : c.bg === 'beach' ? 300 : c.bg === 'one' ? 404 : c.bg === 'sea' ? 440 : 860 - c.lines.length * 40;      // sea: 沈む光の筋にかからないよう、空のがわへ
    if (c.who) { g.globalAlpha = clamp((t - 30) / 30, 0, 1); U.T(g, c.who, 960, y - 76, 34, c.col, 'center', U.font, OL, 8); }
    c.lines.forEach(function (s, n) { g.globalAlpha = clamp((t - 50 - n * 70) / 40, 0, 1); U.T(g, s, 960, y + n * 78, c.bg === 'end' && !n ? 72 : 48, '#ffffff', 'center', U.MIN, OL, 10); });
    g.globalAlpha = t > 50 + c.lines.length * 70 ? 0.5 + 0.4 * Math.sin(t * 0.1) : 0; U.T(g, I.touchOn ? 'タップ ▶' : 'ENTER ▶', 1820, 1030, 30, '#ffffff', 'right', U.font, OL, 6); g.globalAlpha = 1;
  }
  function actCard(g, Z) {      // 段の札（縦書き。右に段、左に名）
    var U = R.UI, n = Z.name, s = Z.sub || '', h = Math.max(n.length * 55, s.length * 100) + 76, y = 150;
    g.globalAlpha = Math.min(1, Z.nameT / 30);
    var ox = Z.nameX || 0;
    U.panel(g, 836 + ox, y, 248, h, 10, 'rgba(14,8,40,0.84)', '#e8c878', 4); U.panel(g, 846 + ox, y + 10, 228, h - 20, 7, null, 'rgba(232,200,120,0.5)', 2);
    vtext(g, n, 1026 + ox, y + 84, 52, '#ffe9a8', U.MIN, OL, 6); vtext(g, s, 912 + ox, y + 122, 94, '#ffffff', U.MIN, OL, 10);
    if (Z.nar) {      // 語りの一行（絵巻と同じ声）。札のあとから、ゆっくり出る
      var a = Math.min(1, Z.nameT / 30) * clamp(((Z.nameD || 190) - Z.nameT - 36) / 40, 0, 1), w, ny = y + h + 74;
      if (a > 0) { g.globalAlpha = a; g.font = '42px ' + U.MIN; w = g.measureText(Z.nar).width; U.panel(g, 960 - w / 2 - 120, ny - 44, w + 240, 62, 10, 'rgba(8,4,28,0.6)', null); g.fillStyle = 'rgba(232,200,120,0.85)'; g.fillRect(960 - w / 2 - 96, ny - 16, 64, 2); g.fillRect(960 + w / 2 + 32, ny - 16, 64, 2); U.T(g, Z.nar, 960, ny, 42, '#fff4d8', 'center', U.MIN, OL, 8); }
    }
    g.globalAlpha = 1;
  }
  // ポーズのあいだの「手引き」: 決まりと、影の相性を見返せる（その段までに出たものだけ）
  var GUIDE_EN = [[1, '殻の影', '月の緒でしか切れない。二人ではさむ'], [1, '朧（おぼろ）', '囲いに留めたときだけ、祓える'], [2, 'さらう影', '島の人を、海へ引く。囲いの縄は、通れない'], [2, '紅い影', '青い光でしか祓えない。石をこわしに来る'],
    [2, '青い影', '剣でしか祓えない。女神を、ねらう'], [3, '闇の根', '剣で断つ（川の、神のがわ）'], [4, '影の腕', '剣でしか断てない。ふり上げたら、はなれる'], [4, '影の眼', '青い光でしか祓えない']];
  function guide(g, Z) {
    var U = R.UI, act = Z.act, y, L, i, x, pad = I.usePad, touch = I.touchOn;
    g.fillStyle = 'rgba(6,2,20,0.78)'; g.fillRect(0, 0, 1920, 1080);
    U.T(g, 'PAUSE', 960, 96, 64, '#ffffff', 'center', U.font, '#3a1470', 10); U.T(g, '―― 手引き ――', 960, 146, 30, GOLD, 'center', U.MIN, OL, 6);
    // 二柱
    U.panel(g, 110, 172, 830, act > 0 ? 196 : 112, 10, 'rgba(10,18,52,0.92)', COL.tsuku, 3); U.panel(g, 980, 172, 830, act > 0 ? 196 : 112, 10, 'rgba(46,8,22,0.92)', COL.kou, 3);
    U.T(g, '月詠　' + (touch ? '画面の左半分' : pad ? '左スティック' : 'W A S D'), 140, 218, 34, COL.tsuku, 'left', U.font, OL, 6); U.T(g, '紅月　' + (touch ? '画面の右半分' : pad ? '右スティック' : '← ↑ ↓ →'), 1010, 218, 34, COL.kou, 'left', U.font, OL, 6);
    U.T(g, '動く …… 青い月の光を放つ（軽い・遠くへ届く）', 140, 262, 26, '#ffffff', 'left', U.font, OL, 5); U.T(g, '動く …… 近くの影を、剣で払う（重い）', 1010, 262, 26, '#ffffff', 'left', U.font, OL, 5);
    if (act > 0) {
      U.T(g, '立ち止まる …… 祈る。送りの輪の中の影を、海へ帰す', 140, 302, 26, '#ffffff', 'left', U.font, OL, 5); U.T(g, '立ち止まる …… 囲い石を打つ（三つまで）', 1010, 302, 26, '#ffffff', 'left', U.font, OL, 5);
      U.T(g, act >= 3 ? '川を渡れる。灯籠のそばで祈ると、灯がともる' : '祈るあいだ、光は撃てない', 140, 342, 26, '#c8d8ff', 'left', U.font, OL, 5); U.T(g, '石のそば・縄・三つの石の内がわ ―― 影を留める', 1010, 342, 26, '#ffd0dc', 'left', U.font, OL, 5);
    }
    // 月の緒
    y = act > 0 ? 410 : 326;
    L = ['月の緒 ―― ふれた影を切り、闇の弾を消す。二人が近いほど強く、離れすぎると ほどける（寄れば、また結ばれる）'];
    if (act > 0) { L.push('留めた影を 青い光で祓うと「帰した」―― ゲージが 2 倍たまり、二人が少し癒える。石は、留めたぶんだけ傷む（そばで祈ると直る）'); L.push('ゲージが満ちたら、二人を重ねる ―― 紅蒼交錯。倒れた相手は、寄りそうと起こせる'); }
    if (act >= 3) L.push('刻 ―― 青の刻は 女神が強く 神が弱い ／ 紅の刻は その逆 ／ 重なりの刻は 二人とも強い（ゲージ 2 倍）');
    if (act >= 4) L.push('月蝕 ―― 青い月を喰われたら 神の剣で「影の腕」を断つ ／ 紅い月なら 女神の光で「影の眼」を祓う');
    L.forEach(function (t2, k) { U.T(g, t2, 960, y + k * 40, 26, k ? '#ffffff' : GOLD, 'center', U.font, OL, 5); });
    // 影の相性
    y += L.length * 40 + 22; L = GUIDE_EN.filter(function (e) { return e[0] <= act; });
    if (L.length) {
      U.T(g, '―― 影の相性 ――', 960, y, 28, GOLD, 'center', U.MIN, OL, 6);
      L.forEach(function (e, k) { x = k % 2 ? 980 : 110; i = y + 44 + (k >> 1) * 40; U.T(g, e[1], x + 30, i, 26, '#e0b8ff', 'left', U.font, OL, 5); U.T(g, e[2], x + 230, i, 26, '#ffffff', 'left', U.font, OL, 5); });
    }
  }
  function hud(g) {
    var U = R.UI, Z = C.z(), a = Z.P[0], b = Z.P[1], t = Z.t + Z.idleT, v, s, x, i, k, K, pad = I.twinPad, play = Z.state === 'play', sb, sr, hy;
    if (G.state === 'clear' || G.state === 'gameover') { if (Z.state === 'epi') { g.fillStyle = '#04020e'; g.fillRect(0, 0, 1920, 1080); } return; }      // 結果の画面: 遊んでいる間の表示は出さない。クリアの画面のうしろに、「完」の札を残さない
    if (Z.state === 'epi') { epiCard(g, Z); return; }
    if (Z.state === 'emaki') { emakiCard(g, Z); return; }
    if (Z.fade > 0.01) { g.fillStyle = 'rgba(4,2,16,' + Z.fade + ')'; g.fillRect(0, 0, 1920, 1080); }
    if (G.state === 'talk' || Z.state === 'ready') return;
    if (Z.state !== 'part') {
      sb = play && Z.kB <= 0; sr = play && Z.kR <= 0;
      // 二人の体力
      R.Feel.hp('tsuku', a.hp / a.max, true); R.Feel.hp('kou', b.hp / b.max, true);
      face(g, ICON.tsuku, 40, 36, 132, COL.tsuku); U.T(g, '月詠', 196, 72, 36, COL.tsuku, 'left', U.font, OL, 8); bar(g, 190, 86, 420, a.hp / a.max, a.down ? '#555a70' : sb ? '#5a6a90' : COL.tsuku, false);
      face(g, ICON.kou, 1748, 36, 132, COL.kou); U.T(g, '紅月', 1724, 72, 36, COL.kou, 'right', U.font, OL, 8); bar(g, 1310, 86, 420, b.hp / b.max, b.down ? '#555a70' : sr ? '#90606a' : COL.kou, true);
      if (sb) U.T(g, '月を喰われた ―― 光と祈りは、封じられている', 190, 152, 26, '#e0d8ff', 'left', U.font, OL, 6);
      if (sr) U.T(g, '月を喰われた ―― 剣と石は、封じられている', 1730, 152, 26, '#e0d8ff', 'right', U.font, OL, 6);
      if (Z.canPray) {
        U.T(g, '帰した光　' + Z.sent, 610, 72, 26, GOLD, 'right', U.font, OL, 6);
        s = ''; for (i = 0; i < 3; i++) s += i < Z.stones.length ? '◆' : '◇'; U.T(g, '囲い石　' + s, 1310, 72, 26, '#ffc8d4', 'left', U.font, OL, 6);
        if (play && Z.koku && !Z.ecl) { U.T(g, Z.kB > 1.2 ? '強' : '弱', 284, 70, 26, Z.kB > 1.2 ? GOLD : '#8088a0', 'left', U.font, OL, 6); U.T(g, Z.kR > 1.2 ? '強' : '弱', 1636, 70, 26, Z.kR > 1.2 ? GOLD : '#8088a0', 'right', U.font, OL, 6); }
      }
      // 交錯ゲージ（まん中。左から青、右から紅がのびて、まん中で出会う）
      U.panel(g, 720, 40, 480, 40, 8, '#15122e', '#ffffff', 4); v = clamp(Z.gauge / 100, 0, 1) * 234;
      if (v > 1) { g.fillStyle = COL.tsuku; g.fillRect(726, 46, v, 28); g.fillStyle = COL.kou; g.fillRect(1194 - v, 46, v, 28); }
      if (Z.gauge >= 100) { g.fillStyle = 'rgba(255,255,255,' + (0.5 + 0.5 * Math.sin(t * 0.3)) + ')'; g.fillRect(726, 46, 468, 28); U.T(g, '二人を重ねる ―― 紅蒼交錯', 960, 110, 30, '#ffffff', 'center', U.font, OL, 8); }
      else if (Z.tied && !Z.linkOn && play) U.T(g, '月の緒　ほどけている', 960, 110, 28, '#ff9ab8', 'center', U.font, OL, 6);
      // 刻（空の月の下）
      if (play && Z.ecl) U.T(g, Z.ecl === 'both' ? '皆既 ―― 二つの月が、喰われている' : Z.ecl === 'blue' ? '月蝕 ―― 青い月が、喰われている' : '月蝕 ―― 紅い月が、喰われている', 960, 270, 30, '#d8c8ff', 'center', U.MIN, OL, 8);
      else if (play && Z.koku) {
        K = C.KOKU[Z.koku.ph]; v = 1 - Z.koku.t / K.len; k = Z.kokuT > 0 ? 1 + 0.5 * Math.min(1, Z.kokuT / 40) : 1;
        U.T(g, K.n, 960, 270, rd(34 * k), K.c, 'center', U.MIN, OL, 8);
        g.fillStyle = 'rgba(18,10,48,0.8)'; g.fillRect(858, 284, 204, 10); g.fillStyle = K.c; g.fillRect(860, 286, 200 * v, 6);
        K = C.KOKU[(Z.koku.ph + 1) % 4]; U.T(g, '▶ ' + K.n, 1076, 296, 22, K.c, 'left', U.font, OL, 5);
      }
      if (Z.act === 2) U.T(g, 'かぞえた人　' + Z.safe + ' / 12' + (Z.lost ? '　　さらわれた人　' + Z.lost : ''), 1730, 200, 32, Z.lost ? '#ffb8c8' : '#ffffff', 'right', U.font, OL, 8);
      if (Z.act === 3 && Z.lamps.length) { s = '灯　'; Z.lamps.forEach(function (q) { s += q.lit ? '●' : '○'; }); U.T(g, s, 190, 200, 32, COL.tsuku, 'left', U.font, OL, 8); U.T(g, '闇の根　' + Math.max(0, Z.roots), 1730, 200, 32, COL.kou, 'right', U.font, OL, 8); }
      if (Z.boss && Z.boss.hp > 0 && Z.boss.st !== 'rise') {
        k = Z.boss; U.T(g, '夜喰み', 960, 1012, 30, '#e0b8ff', 'center', U.font, OL, 8); bar(g, 560, 1022, 800, k.hp / k.max, k.st === 'stun' ? '#ffe9a8' : k.st === 'hold' || k.st === 'eat' || k.st === 'last' ? '#6a5a90' : k.hp < k.max * 0.45 ? '#ff4a7a' : '#b070ff', false);
        [0.7, 0.4, 0.1].forEach(function (m) { g.fillStyle = 'rgba(255,255,255,0.85)'; g.fillRect(566 + 788 * m - 1, 1024, 3, 30); });      // 月を喰う所
      }
    }
    if (Z.nameT > 0 && Z.name) actCard(g, Z);
    if (Z.banner) { k = Z.banner; g.globalAlpha = Math.min(1, k.t / 16, (k.d - k.t) / 6 + 0.2); U.T(g, k.text, 960, 520, 132, k.col, 'center', U.MIN, '#ff4fb0', 16); U.T(g, k.text, 960, 520, 132, k.col, 'center', U.MIN, '#37e6ff', 6); g.globalAlpha = 1; }
    if (Z.speech && !Z.paused) {      // ひとこと（顔と名前）。刻の札（y 270〜300）の下。長い文は 2 行に
      k = Z.speech; i = k.who === 'kou';
      U.say(g, { x: i ? 990 : 230, y: 314, w: 700, h: 104, nm: NAME[k.who], c: COL[k.who], text: k.text, px: 28, npx: 24, min: 26, right: i, down: true, fill: 'rgba(14,10,40,0.86)', a: clamp(Math.min(k.t / 12, (k.d - k.t) / 8 + 0.2), 0, 1), fw: 108, fh: 73, face: function (g2, x2, y2, w2) { face(g2, ICON[k.who], x2, y2, w2, COL[k.who]); } });
    }
    hy = Z.boss && Z.boss.hp > 0 ? 962 : 1010;
    if (Z.paused) { guide(g, Z); return; }      // ポーズ: 手引きの札（下に、90_main.js のポーズのメニュー）
    if (Z.hint) { v = Z.state === 'part' ? 0.6 + 0.4 * Math.sin(t * 0.06) : 1; g.globalAlpha = v; U.T(g, Z.hint, 960, hy, Z.state === 'part' ? 44 : 30, '#ffffff', 'center', Z.state === 'part' ? U.MIN : U.font, OL, 8); g.globalAlpha = 1; }
    if (Z.tip) { k = Z.tip; g.globalAlpha = Math.min(1, k.t / 20, (k.d - k.t) / 12 + 0.1); v = hy - (Z.hint ? 50 : 0); g.font = '30px ' + U.font; x = g.measureText(k.text).width + 60; U.panel(g, 960 - x / 2, v - 36, x, 48, 8, 'rgba(14,10,40,0.82)', '#e8c878', 3); U.T(g, k.text, 960, v, 30, GOLD, 'center', U.font, OL, 6); g.globalAlpha = 1; }      // はじめての影・できごとの案内
    if (Z.state === 'part' && Z.part.snap > 110) { g.globalAlpha = clamp((Z.part.snap - 110) / 50, 0, 1) * (1 - Z.fade); U.T(g, '―― こうして、月は、分かたれた。', 960, 470, 56, '#ffffff', 'center', U.MIN, OL, 10); g.globalAlpha = 1; }      // 語りの一行（緒が切れたあと）
    if (((Z.act === 0 && Z.state !== 'part') || (Z.state === 'part' && !Z.part.snap)) && !I.touchOn) { U.T(g, I.usePad ? '左スティック　月詠' : 'W A S D　月詠', 60, 1040, 30, COL.tsuku, 'left', U.font, OL, 6); U.T(g, I.usePad ? '紅月　右スティック' : '紅月　← ↑ ↓ →', 1860, 1040, 30, COL.kou, 'right', U.font, OL, 6); }
    if (I.touchOn) ['l', 'r'].forEach(function (n, j) {      // 指のスティック
      var q = pad && pad[n], cx = q ? q.u * 1920 : (j ? 1640 : 280), cy = q ? q.v * 1080 : 860; g.globalAlpha = q ? 0.6 : 0.25; g.strokeStyle = j ? COL.kou : COL.tsuku; g.lineWidth = 6; g.beginPath(); g.arc(cx, cy, 130, 0, PI * 2); g.stroke();
      g.fillStyle = j ? COL.kou : COL.tsuku; g.beginPath(); g.arc(cx + (q ? q.x * 130 : 0), cy + (q ? q.y * 130 : 0), 46, 0, PI * 2); g.fill(); g.globalAlpha = 1;
    });
    if (Z.state === 'over' || Z.state === 'lost') { g.fillStyle = 'rgba(20,0,30,' + Math.min(0.6, (100 - Z.overT) / 100) + ')'; g.fillRect(0, 0, 1920, 1080); }
  }

  R.TwinDraw = {
    setup: setup,
    draw: function (F, SCALE) {
      if (!C) setup();
      var Z = C.z(); if (!Z) return;
      F.setTransform(1, 0, 0, 1, 0, 0); F.globalAlpha = 1; F.globalCompositeOperation = 'source-over'; F.imageSmoothingEnabled = false;
      if (Z.state === 'epi' || Z.state === 'emaki') { F.fillStyle = '#000000'; F.fillRect(0, 0, W * SCALE, H * SCALE); return; }
      scene();
      var ox = Z.shake > 0.5 ? rd((Math.random() - 0.5) * Z.shake) : 0, oy = Z.shake > 0.5 ? rd((Math.random() - 0.5) * Z.shake) : 0;
      F.drawImage(cvLo, ox * SCALE, oy * SCALE, W * SCALE, H * SCALE);
      chars(F, SCALE, ox, oy);
      F.setTransform(1, 0, 0, 1, 0, 0);
    },
    hud: function (g2) { if (!C) setup(); if (C.z()) hud(g2); },
    // クリアの画面（60_hud.js の R.drawClear）: 紅と蒼の代わりに、女神と神の顔
    clearFaces: function (g, y) { if (!C) setup(); face(g, ICON.tsukuSad || ICON.tsuku, 636, y || 96, 300, COL.tsuku); face(g, ICON.kouCold || ICON.kou, 984, y || 96, 300, COL.kou); }
  };
})();

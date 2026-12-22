// 第5章 第1話（佐多岬）の絵: R.SataDraw。動きは 87_sata.js（R.Sata）。
//   世界は 480x270 の粗い画面に描いて 3 倍に広げる（地面・岩・海・木の葉・暗がり）。人物は細かい解像度で（紅・蒼のドット絵と、帝国騎士のシートの色を変えた兵）。HUD は 1920x1080。
//   地面の絵・灯台・社殿・行列・小びん・隊長の顔は、すべてコードで描く（新しい画像ファイルは使わない）。絵の細部は私の解釈。
//   ・社殿は赤く、屋根のつまにハートの形の「猪目」（実在の御崎神社の特ちょう。観光庁の解説文）。鳥居などの、確かめていない細部は描かない。
//   ・行列は、先払い → 鉾（先に赤と青の旗）→ 笛 → 太鼓 → 神輿 の順（広報誌の「先払い、鉾が神輿を先導」「笛や太鼓」）。衣装の色・人数は私の解釈。
(function () {
  'use strict';
  var R = window.REBELL, G = R.game, clamp = R.clamp || function (v, a, b) { return v < a ? a : v > b ? b : v; };
  var PI = Math.PI, W = 480, H = 270;
  var COL = { kurenai: '#ff4fb0', aoi: '#37e6ff', hakobi: '#ff7a8e' }, NM = { kurenai: '紅', aoi: '蒼', hakobi: '隊長' };
  // 操作の表（すること・キーボード・タッチのボタン・パッド。61_kit.js の U.keys）
  var KEYS = [['移動', '矢印 / WASD', '◀ ▶ ▲ ▼', 'スティック'], ['斬る', 'J', '斬る', 'X'], ['さがす（足もとを探る）', 'K', 'さがす', 'Y'], ['小びんをかざす（向き）', 'U', 'かざす', 'LT'], ['ダッシュ', 'L / Shift', 'ダッシュ', 'B / RT'], ['交代', 'Q', '交代', 'LB / RB']];
  var cv = null, g = null, cvHi = null, h = null, GR = {}, Z = null, C = null, faceC = {};
  function mk(w, hh) { var c = document.createElement('canvas'); c.width = w; c.height = hh; return c; }
  function hash(n) { n = (n | 0) * 374761393; n = (n ^ (n >>> 13)) * 1274126177; n = n ^ (n >>> 16); return ((n >>> 0) % 10007) / 10007; }
  function setup() {
    if (cv) return; C = R.Sata.core;
    cv = mk(W, H); g = cv.getContext('2d'); cvHi = mk(W, H); h = cvHi.getContext('2d');
  }

  // ================================================================ 地面（区画ごとに 1 回だけ作る）
  function blob(x, c, cx, cy, r, col, n, s) {      // ぎざぎざの丸（岩・砂の島）
    x.fillStyle = col; x.beginPath();
    for (var i = 0; i <= n; i++) { var a = i / n * PI * 2, rr = r * (0.82 + 0.3 * hash(s * 31 + i * 7)); if (i) x.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr * 0.86); else x.moveTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr * 0.86); }
    x.closePath(); x.fill();
  }
  function speck(x, w, hh, cols, n, s, area) {
    for (var i = 0; i < n; i++) { var px = hash(s + i * 3) * w | 0, py = hash(s + i * 3 + 1) * hh | 0; if (area && !area(px, py)) continue; x.fillStyle = cols[i % cols.length]; x.fillRect(px, py, 1 + (hash(s + i * 3 + 2) * 2 | 0), 1); }
  }
  function inSea(A, x, y) { for (var i = 0; i < A.sea.length; i++) { var q = A.sea[i]; if (x >= q[0] && x < q[0] + q[2] && y >= q[1] && y < q[1] + q[3]) return true; } return false; }
  function pathLine(x, P, w) { x.lineCap = 'round'; x.lineJoin = 'round'; x.strokeStyle = '#ffffff'; x.lineWidth = w; x.beginPath(); P.forEach(function (p, i) { if (i) x.lineTo(p[0], p[1]); else x.moveTo(p[0], p[1]); }); x.stroke(); }
  // 2026-12-22: 地面・海・木・岩を描きこんだ（質感は 61_paint.js）。どれも 1 度だけ描いておき、毎コマは貼るだけ
  var ROCKP = ['#2a2632', '#403a48', '#585160', '#726a78', '#8e8692', '#b2aab2'], WARMP = ['#38303a', '#524852', '#6a5f68', '#83777e', '#9c9094', '#bcb0ae'];
  var LEAFP = [['#10261a', '#183822', '#244e2a', '#346834', '#4c8642', '#78ac54'], ['#142a14', '#20401c', '#325a26', '#4a7832', '#689a42', '#98be5c'], ['#0e2620', '#163a2c', '#225038', '#326a46', '#4a8856', '#74ae6c']];
  var SEAP = { iso: ['#8ac6bc', '#5cb0b4', '#3e9aae', '#2e84a2', '#246e92', '#1b5a80', '#144a6e'], beach: ['#bfe6cc', '#86d6c8', '#54c0c4', '#36a6bc', '#288cae', '#1f749c', '#185e88'] };
  var BC = {}, TC = {}, OC = {}, LH = null;
  function bould(r, n, moss) {      // 岩 1 つ（大きさ・形・こけ）
    var k = Math.round(r) + '|' + n % 7 + '|' + (moss ? 1 : 0); if (BC[k]) return BC[k];
    return (BC[k] = R.Paint.boulder(Math.round(r * 2) + 2, Math.round(r * 1.86), ROCKP, n % 7 + 3, moss ? ['#2e4a2a', '#3e6434', '#5a8444', '#7aa45a'] : null));
  }
  function rockAt(x, cx, cy, r, n, moss) {
    var c = bould(r, n, moss); x.fillStyle = 'rgba(10,8,24,0.32)'; x.beginPath(); x.ellipse(cx + 3, cy + r * 0.52, r * 1.04, r * 0.42, 0, 0, PI * 2); x.fill();
    x.drawImage(c, Math.round(cx - c.width / 2), Math.round(cy - c.height * 0.56));
  }
  function tuft(x, X, Y, n, c1, c2) { for (var i = 0; i < n; i++) { x.fillStyle = i % 2 ? c1 : c2; x.fillRect(X + i - (n >> 1), Y - 3 - (hash(X * 7 + i * 3) * 4 | 0), 1, 4 + (hash(X * 5 + i) * 2 | 0)); } }
  function buildGround(A) {
    var c = mk(A.w, A.h), x = c.getContext('2d'), P = R.Paint, i, q, k, X, Y, gr;
    x.imageSmoothingEnabled = false;
    if (A.kind === 'iso') {      // 岩の磯: 割れた岩の面。海に近いほど、ぬれて色が濃い
      P.put(x, P.tex('rock', WARMP, { seed: 71, cw: 256 / 5, ch: 256 / 7, crack: 1.5 }), 0, 0, A.w, A.h);
      P.put(x, P.bake(256, 256, ['#5e5560', '#6e646e', '#80757c', '#92868a'], function (px, py) { var m = P.fbm(px, py, 64, 64, 72); return m > 0.5 + (P.hash(px, py, 3) - 0.5) * 0.05 ? null : 0.3 + (P.vn(px, py, 8, 8, 73) - 0.5) * 0.8 + (P.hash(px, py, 4) - 0.5) * 0.3; }, 1), 0, 0, A.w, A.h);      // 砂利の所
      var S = [[150, 300, 70], [300, 250, 55], [480, 290, 60], [610, 110, 40], [120, 120, 36], [560, 330, 40]], isl = function (g1) { return function (qx) { S.forEach(function (s, n) { blob(qx, null, s[0], s[1], s[2] + g1, '#ffffff', 14, 90 + n); }); }; };
      P.inShape(x, P.tex('sand', ['#6e6460', '#83776c', '#9a8c7a'], { seed: 74 }), A.w, A.h, isl(3), 3);
      P.inShape(x, P.tex('sand', ['#b09a74', '#c2ac82', '#d2bd92', '#dfcca2', '#ead9b4', '#f6eacc'], { seed: 75, amp: 0.1 }), A.w, A.h, isl(-1), 3);
      gr = x.createLinearGradient(0, 312, 0, 352); gr.addColorStop(0, 'rgba(26,34,60,0)'); gr.addColorStop(1, 'rgba(26,34,60,0.5)'); x.fillStyle = gr; x.fillRect(0, 312, 640, 40);
      gr = x.createLinearGradient(604, 0, 640, 0); gr.addColorStop(0, 'rgba(26,34,60,0)'); gr.addColorStop(1, 'rgba(26,34,60,0.5)'); x.fillStyle = gr; x.fillRect(604, 120, 36, 232);
      for (i = 0; i < 120; i++) { X = hash(i * 5 + 2) * 640 | 0; Y = 70 + hash(i * 5 + 3) * 274 | 0; if (i % 4 === 0 && Y > 250) { x.fillStyle = '#2e5a4a'; x.fillRect(X, Y, 5, 1); x.fillStyle = '#4a8264'; x.fillRect(X + 1, Y - 1, 3, 1); x.fillRect(X + 4, Y + 1, 3, 1); } else if (i % 4 === 1) { x.fillStyle = 'rgba(20,16,30,0.35)'; x.fillRect(X, Y + 2, 3, 1); x.fillStyle = i % 8 === 1 ? '#fff2e6' : '#f0b8a8'; x.fillRect(X, Y, 3, 2); } else if (i % 4 === 2 && Y < 230) tuft(x, X, Y, 5, '#567a48', '#7a9e5a'); else rockAt(x, X, Y, 2.4 + hash(i) * 2.6, i, false); }      // 海藻・貝・草・小石
      P.put(x, P.tex('strata', ['#262030', '#332c3c', '#433a4a', '#554a58', '#6a5e6a', '#867a80'], { seed: 76, band: 256 / 18 }), 0, 0, A.w, 62);      // 崖
      for (i = 0; i < A.w; i += 7) { k = 10 + hash(i) * 34 | 0; x.fillStyle = 'rgba(12,10,24,0.32)'; x.fillRect(i, 8 + (hash(i + 1) * 20 | 0), 1 + (hash(i + 2) * 2 | 0), k); }
      x.fillStyle = 'rgba(12,10,24,0.4)'; x.fillRect(0, 62, A.w, 5); for (i = 0; i < 40; i++) rockAt(x, hash(i * 9) * A.w, 60 + hash(i * 3) * 6, 3 + hash(i) * 6, i, i % 5 === 0);      // 崖のすその岩
      for (i = 0; i < 26; i++) { X = hash(i * 21 + 4) * A.w | 0; if (X > 588 && X < 660) continue; Y = 6 + hash(i * 7) * 40 | 0; x.drawImage(P.bush(16 + (i % 3) * 6, 10 + (i % 3) * 3, LEAFP[i % 3], i + 3), X - 9, Y - 6); }      // 崖にはえた木
      x.fillStyle = 'rgba(10,8,24,0.45)'; x.fillRect(592, 0, 64, 66);
      for (i = 0; i < 9; i++) { x.drawImage(P.tex('rock', ['#5e584e', '#787062', '#928a78', '#aca490', '#c4bca6', '#dcd6c0'], { seed: 77, cw: 16, ch: 256 / 20, crack: 1.1 }), 0, i * 9, 56, 7, 596, i * 7, 56, 7); x.fillStyle = '#e6dfc8'; x.fillRect(596, i * 7, 56, 1); x.fillStyle = 'rgba(20,16,36,0.5)'; x.fillRect(596, i * 7 + 5, 56, 2); }      // 石の階段
      x.fillStyle = '#6e665a'; x.fillRect(592, 0, 4, 64); x.fillRect(652, 0, 4, 64); x.fillStyle = '#b8b09a'; x.fillRect(592, 0, 1, 64); x.fillRect(652, 0, 1, 64);
    } else if (A.kind === 'forest') {      // 照葉樹の森: 下草・落ち葉・石だたみ
      P.put(x, P.tex('grass', ['#16281a', '#1e3620', '#284626', '#34582e', '#466e38', '#648c4a'], { seed: 78, h: 4, n: 3000 }), 0, 0, A.w, A.h);
      P.put(x, P.bake(256, 256, ['#241f16', '#33291c', '#443524', '#58452e'], function (px, py) { var m = P.fbm(px, py, 64, 64, 79); return m < 0.56 + (P.hash(px, py, 3) - 0.5) * 0.12 ? null : 0.36 + (P.hash(px, py, 4) - 0.5) * 0.7; }, 1), 0, 0, A.w, A.h);      // 土と落ち葉
      for (i = 0; i < 700; i++) { x.fillStyle = ['#7a5a30', '#9a7238', '#6a7a3a', '#4a6a34'][i % 4]; x.fillRect(hash(i * 3 + 9) * A.w | 0, hash(i * 3 + 10) * A.h | 0, 2, 1); }
      for (i = 0; i < 90; i++) { X = hash(i * 11 + 5) * A.w | 0; Y = hash(i * 11 + 6) * A.h | 0; for (k = 0; k < 9; k++) { var an = -PI * k / 8; x.fillStyle = k % 2 ? '#3e7a40' : '#5a9850'; for (q = 1; q < 7; q++) x.fillRect(X + Math.cos(an) * q | 0, Y + Math.sin(an) * q * 0.7 + q * q * 0.06 | 0, 1, 1); } }      // シダ
      var road = function (w1, w2) { return function (qx) { pathLine(qx, A.path, w1); pathLine(qx, A.path2, w2); }; }, pave = P.tex('rock', ['#544e44', '#6e675a', '#888070', '#a09886', '#b8b09c', '#d2cab4'], { seed: 81, cw: 256 / 14, ch: 256 / 20, crack: 1.4 });
      P.inShape(x, P.tex('sand', ['#1e1a16', '#2c261e', '#3a3228'], { seed: 82 }), A.w, A.h, road(27, 22), 3);
      P.inShape(x, pave, A.w, A.h, road(20, 16), 2.4);
      P.inShape(x, pave, A.w, A.h, function (qx) { qx.beginPath(); qx.ellipse(A.shrine.cx, A.shrine.cy, 64, 44, 0, 0, PI * 2); qx.fill(); }, 3);      // 境内の石だたみ
      for (i = 0; i < 90; i++) { var t = hash(i * 13), PT = i % 3 ? A.path : A.path2, m = Math.min(PT.length - 2, t * (PT.length - 1) | 0), u = t * (PT.length - 1) - m, sd = i % 2 ? 1 : -1; X = PT[m][0] + (PT[m + 1][0] - PT[m][0]) * u + sd * (9 + hash(i) * 4); Y = PT[m][1] + (PT[m + 1][1] - PT[m][1]) * u + (hash(i * 7) - 0.5) * 8; tuft(x, X | 0, Y | 0, 4 + i % 3, '#4a7a3c', '#6e9e4c'); }
      A.dark.forEach(function (d) { P.put(x, P.tex('rock', ['#16121a', '#201a24', '#2c2430', '#3a303e', '#4a3e4c'], { seed: 83, cw: 32, ch: 256 / 11, crack: 1.4 }), d[0], d[1], d[2], d[3]); });
      A.block.forEach(function (b, n) { if (n === A.block.length - 1) return; x.fillStyle = 'rgba(8,6,16,0.4)'; x.fillRect(b[0] + 2, b[1] + b[3], b[2], 3); P.put(x, P.tex('rock', ROCKP, { seed: 84, cw: 256 / 14, ch: 256 / 20, crack: 1.3 }), b[0], b[1], b[2], b[3]); x.fillStyle = '#b2aab2'; x.fillRect(b[0], b[1], b[2], 1); x.fillStyle = 'rgba(12,10,24,0.5)'; x.fillRect(b[0], b[1] + b[3] - 2, b[2], 2); for (i = 0; i < b[2]; i += 5) if (hash(b[0] + i) < 0.4) { x.fillStyle = i % 2 ? '#3e6434' : '#5a8444'; x.fillRect(b[0] + i, b[1], 5, 2); } });
      (A.cliff || []).forEach(function (d, n) {      // 岬の崖（ごつごつした岩の帯）
        P.put(x, P.tex('rock', ['#1e1a22', '#2e2832', '#403844', '#544a58', '#6a5f6c', '#8a7e88'], { seed: 85, cw: 32, ch: 256 / 11, crack: 1.5 }), d[0], d[1], d[2], d[3]);
        for (i = 0; i < d[2]; i += 9) { rockAt(x, d[0] + i + 4, d[1] + d[3] - 2, 7 + hash(n * 50 + i) * 5, i, hash(i) < 0.4); rockAt(x, d[0] + i + 4, d[1] + 3, 6 + hash(n * 60 + i) * 4, i + 3, false); }
        x.fillStyle = 'rgba(12,10,24,0.45)'; x.fillRect(d[0], d[1] + d[3] + 4, d[2], 3);
      });
    } else {      // 浜: 風のすじのついた砂。上に道・石垣・草地
      P.put(x, P.tex('sand', ['#c8b07c', '#d6c08e', '#e2cea0', '#ecdab2', '#f4e6c6', '#fff6de'], { seed: 86, amp: 0.1 }), 0, 0, A.w, A.h);
      gr = x.createLinearGradient(0, 286, 0, 332); gr.addColorStop(0, 'rgba(120,96,70,0)'); gr.addColorStop(0.7, 'rgba(112,96,84,0.4)'); gr.addColorStop(1, 'rgba(84,92,104,0.6)'); x.fillStyle = gr; x.fillRect(0, 286, A.w, 46);      // ぬれた砂
      for (X = 0; X < A.w; X += 3) { Y = 292 + Math.sin(X * 0.02) * 5 + Math.sin(X * 0.071) * 3; if (hash(X) < 0.55) { x.fillStyle = ['#3e4a30', '#5a5a34', '#2e3c2c'][X % 3]; x.fillRect(X, Y + hash(X + 1) * 4 | 0, 3 + (hash(X + 2) * 3 | 0), 1); } if (hash(X + 5) < 0.04) { x.fillStyle = '#fffaf0'; x.fillRect(X, Y - 3 | 0, 3, 2); x.fillStyle = '#d0a890'; x.fillRect(X + 1, Y - 2 | 0, 1, 1); } }      // 打ちあげられた海藻と貝
      for (i = 0; i < 46; i++) { X = hash(i * 17 + 3) * A.w | 0; Y = 100 + hash(i * 17 + 4) * 190 | 0; if (i % 3) { x.fillStyle = 'rgba(90,70,50,0.3)'; x.fillRect(X, Y + 1, 5, 1); x.fillStyle = '#fff6de'; x.fillRect(X, Y, 4, 1); } else { x.fillStyle = 'rgba(80,60,40,0.35)'; x.fillRect(X + 1, Y + 3, 14, 2); x.fillStyle = '#8a7258'; x.fillRect(X, Y, 14, 3); x.fillStyle = '#b89e7c'; x.fillRect(X, Y, 13, 1); x.fillRect(X + 9, Y - 3, 2, 3); } }      // 風のあと・流木
      P.inShape(x, P.tex('grass', ['#3e6632', '#4c7a3a', '#5e9044', '#74a650', '#90bc62', '#b2d47c'], { seed: 87, h: 5, n: 3200, flower: ['#ffffff', '#ffe27a'], fn: 40 }), A.w, 110, function (qx) { qx.fillRect(0, 44, A.w, 36); }, 5);
      for (i = 0; i < 80; i++) tuft(x, hash(i * 7) * A.w | 0, 82 + hash(i * 7 + 1) * 14 | 0, 4 + i % 4, '#5e9044', '#90bc62');
      for (i = 0; i < 9; i++) { X = 60 + i * 98 + hash(i) * 30 | 0; if (Math.abs(X - 112) < 40 || Math.abs(X - 380) < 34) continue; for (k = 0; k < 9; k++) { var a1 = -PI * (0.06 + k / 8 * 0.88); for (q = 0; q < 12; q++) { x.fillStyle = q > 7 ? '#a6d070' : k % 2 ? '#4a8a44' : '#6aa850'; x.fillRect(X + Math.cos(a1) * q | 0, 68 + Math.sin(a1) * q * 0.7 + q * q * 0.04 | 0, 2, 1); } } x.fillStyle = '#ffffff'; x.fillRect(X - 2, 55, 5, 3); x.fillRect(X - 1, 53, 1, 6); x.fillRect(X + 1, 53, 1, 6); x.fillStyle = '#ffd2dc'; x.fillRect(X, 56, 1, 1); }      // 浜の草花
      P.put(x, P.bake(256, 256, ['#7e7464', '#8c8270', '#9a907c', '#aaa08a'], function (px, py) { return 0.5 + (P.vn(px, py, 64, 16, 88) - 0.5) * 0.6 + (P.hash(px, py, 5) - 0.5) * 0.4; }, 1), 0, 0, A.w, 38);      // 浦の道
      x.fillStyle = 'rgba(60,50,44,0.22)'; x.fillRect(0, 12, A.w, 3); x.fillRect(0, 26, A.w, 3);
      P.put(x, P.tex('rock', ['#4a443c', '#645c50', '#7e7566', '#988e7c', '#b2a894', '#d0c6b0'], { seed: 89, cw: 16, ch: 256 / 24, crack: 1.1 }), 0, 37, A.w, 11); x.fillStyle = '#ddd4be'; x.fillRect(0, 37, A.w, 1); x.fillStyle = 'rgba(20,16,30,0.35)'; x.fillRect(0, 45, A.w, 3); x.fillStyle = 'rgba(20,30,20,0.35)'; x.fillRect(0, 48, A.w, 4);      // 低い石垣
      var N = A.net; x.fillStyle = 'rgba(60,46,34,0.25)'; x.fillRect(N[0] - 18, N[1] - 8, 40, 20); x.strokeStyle = 'rgba(58,66,74,0.85)'; x.lineWidth = 1;      // 浜に干した網と、浮き
      for (i = -14; i <= 14; i += 4) { x.beginPath(); x.moveTo(N[0] + i, N[1] - 10); x.lineTo(N[0] + i + 6, N[1] + 10); x.stroke(); x.beginPath(); x.moveTo(N[0] - 16, N[1] + i * 0.6); x.lineTo(N[0] + 18, N[1] + i * 0.6 + 2); x.stroke(); }
      [[-18, -10, '#e8703a'], [22, 9, '#e8703a'], [-16, 11, '#f0c040'], [20, -9, '#3a7ac0']].forEach(function (d) { x.fillStyle = 'rgba(40,30,20,0.3)'; x.fillRect(N[0] + d[0], N[1] + d[1] + 4, 5, 1); x.fillStyle = d[2]; x.fillRect(N[0] + d[0], N[1] + d[1], 4, 4); x.fillStyle = 'rgba(255,255,255,0.6)'; x.fillRect(N[0] + d[0], N[1] + d[1], 2, 1); });
    }
    // 海の地（岸から遠いほど深い色。波は毎コマ描く）
    if (A.sea.length) P.sea(x, A.w, A.h, function (px, py) { return inSea(A, px, py); }, A.sea, SEAP[A.kind], A.kind === 'iso' ? 60 : 66, 90);
    // 潮だまり
    A.pools.forEach(function (p, n) {
      function pool(gx, dy) { return function (qx) { qx.beginPath(); qx.ellipse(p[2] + 8, p[3] + 8 + dy, p[2] + gx, p[3] + gx * 0.7, 0, 0, PI * 2); qx.fill(); }; } var w = p[2] * 2 + 16, hh = p[3] * 2 + 16;
      P.inShape(x, P.tex('rock', WARMP, { seed: 91, cw: 16, ch: 256 / 24, crack: 1 }), w, hh, pool(5, 1), 1.6, p[0] - p[2] - 8, p[1] - p[3] - 8);
      P.inShape(x, P.tex('sand', ['#1c4a66', '#24607c'], { seed: 92 }), w, hh, pool(1, 0), 1.6, p[0] - p[2] - 8, p[1] - p[3] - 8);
      P.inShape(x, P.tex('sand', ['#2c7894', '#3c90a6', '#56aab6', '#7cc6c8'], { seed: 93, amp: 0.16 }), w, hh, pool(-1, 1.6), 1.4, p[0] - p[2] - 8, p[1] - p[3] - 8);
      for (i = 0; i < 5; i++) { X = p[0] + (hash(n * 9 + i) - 0.5) * p[2] * 1.3 | 0; Y = p[1] + (hash(n * 5 + i) - 0.2) * p[3] * 0.8 | 0; x.fillStyle = ['#e87a8a', '#f0b060', '#2e6a50', '#8a6ab0', '#2e6a50'][i]; x.fillRect(X, Y, 3, 1); x.fillRect(X + 1, Y - 1, 1, 3); }
      x.fillStyle = 'rgba(214,246,255,0.6)'; x.fillRect(p[0] - p[2] * 0.5, p[1] - p[3] * 0.4, p[2] * 0.4, 1); x.fillRect(p[0] - p[2] * 0.3, p[1] - p[3] * 0.4 - 2, p[2] * 0.2, 1);
    });
    // 動かない岩（上から見た、丸い岩）
    A.rocks.forEach(function (r, n) { rockAt(x, r[0], r[1], r[2], n, A.kind === 'forest'); if (A.kind !== 'forest') return; tuft(x, r[0] - r[2] | 0, r[1] + r[2] * 0.7 | 0, 5, '#4a7a3c', '#6e9e4c'); });
    return c;
  }

  // ================================================================ 兵の色（帝国騎士のシートの、色あいだけ替える）
  var SOL = {};
  function recolor(f, col) {
    var M = SOL[col] || (SOL[col] = typeof WeakMap === 'function' ? new WeakMap() : null); if (!M) return f.c;
    var c = M.get(f); if (c) return c;
    c = mk(f.c.width, f.c.height); var q = c.getContext('2d'); q.drawImage(f.c, 0, 0);
    q.globalCompositeOperation = 'color'; q.fillStyle = col; q.fillRect(0, 0, c.width, c.height);
    q.globalCompositeOperation = 'destination-in'; q.drawImage(f.c, 0, 0); q.globalCompositeOperation = 'source-over';
    M.set(f, c); return c;
  }
  function kf(grp, i) { var S = R.SPR.kcap; if (!S || !S[grp]) return null; var a = S[grp]; return a[i < a.length ? i : a.length - 1]; }
  function putK(F, f, x, y, face, col, white) {
    if (!f) return;
    var c = white ? R.tinted(f, '#ffffff') : col ? recolor(f, col) : f.c;      // col が無ければ、シートの色のまま（隊長。2026-12-17: 顔グラフィックの銀と紅の鎧に合わせた。前は金色に替えていた）
    F.save(); F.translate(Math.round(x * 2) / 2, Math.round(y * 2) / 2); F.scale((face < 0 ? -1 : 1) * 0.5, 0.5); F.drawImage(c, -f.ox, -f.oy); F.restore();
  }

  // ================================================================ 世界（粗い画面）
  function drawSea(x, A, cx, cy, t) {
    A.sea.forEach(function (s) {
      var x0 = s[0] - cx, y0 = s[1] - cy, i;
      for (i = 0; i < 26; i++) {      // 波のきらめき
        var wx = x0 + ((hash(i * 7 + A.w) * s[2] + t * (0.15 + hash(i) * 0.2)) % s[2]), wy = y0 + 6 + hash(i * 7 + 3) * (s[3] - 8);
        x.fillStyle = 'rgba(200,240,255,' + (0.25 + 0.25 * Math.sin(t * 0.05 + i)) + ')'; x.fillRect(wx | 0, wy | 0, 4 + (i % 3) * 2, 1);
      }
      x.fillStyle = 'rgba(255,255,255,0.75)';      // 寄せる波のふち
      for (i = 0; i < s[2]; i += 3) { var top = s[1] === 0 ? null : y0 + Math.sin(i * 0.11 + t * 0.04) * 1.6; if (top !== null && !inSea(A, s[0] + i, s[1] - 2)) x.fillRect(x0 + i, (top - 1) | 0, 3, 2); }
      if (s[0] > 0) for (i = 0; i < s[3]; i += 3) { var lx = x0 + Math.sin(i * 0.13 + t * 0.04) * 1.6; if (!inSea(A, s[0] - 2, s[1] + i)) x.fillRect((lx - 1) | 0, y0 + i, 2, 3); }
    });
  }
  function drawLighthouse(x, L, cx, cy, t) {
    var X = L[0] - cx, Y = L[1] - cy;
    if (!LH) { LH = mk(64, 44); var q0 = LH.getContext('2d'), P = R.Paint; q0.fillStyle = 'rgba(220,244,255,0.75)'; q0.beginPath(); q0.ellipse(32, 32, 29, 9, 0, 0, PI * 2); q0.fill(); q0.drawImage(P.boulder(52, 34, ROCKP, 6), 6, 4); q0.drawImage(P.boulder(22, 16, ROCKP, 9), 0, 22); q0.drawImage(P.boulder(20, 14, ROCKP, 11), 42, 24); q0.drawImage(P.bush(24, 13, LEAFP[0], 4), 30, 14); q0.drawImage(P.bush(16, 10, LEAFP[1], 6), 12, 18); }
    x.drawImage(LH, Math.round(X - 32), Math.round(Y - 14));
    x.fillStyle = 'rgba(0,0,0,0.3)'; x.fillRect(X - 2, Y + 2, 10, 3);
    x.fillStyle = '#f4f4f0'; x.fillRect(X - 4, Y - 24, 8, 26); x.fillStyle = '#c8c8c4'; x.fillRect(X + 2, Y - 24, 2, 26);      // 白い灯台
    x.fillStyle = '#3a3a44'; x.fillRect(X - 5, Y - 30, 10, 6); x.fillStyle = '#ffe8a0'; x.fillRect(X - 3, Y - 29, 6, 3); x.fillStyle = '#3a3a44'; x.fillRect(X - 3, Y - 33, 6, 3);
    var a = t * 0.02; x.save(); x.globalCompositeOperation = 'lighter'; x.globalAlpha = 0.22; x.fillStyle = '#fff4c0';
    x.beginPath(); x.moveTo(X, Y - 28); x.arc(X, Y - 28, 70, a - 0.12, a + 0.12); x.closePath(); x.fill(); x.restore();
  }
  function drawBoat(x, b, cx, cy, t, enemy, go) {
    var X = b[0] - cx + (go ? go * 0.5 : 0), Y = b[1] - cy + Math.sin(t * 0.05) * 1 + (go ? go * 0.12 : 0);
    if (go > 400) return;
    x.fillStyle = 'rgba(0,30,60,0.35)'; x.beginPath(); x.ellipse(X, Y + 4, 18, 4, 0, 0, PI * 2); x.fill();
    x.fillStyle = enemy ? '#2a2430' : '#8a5a3a'; x.beginPath(); x.moveTo(X - 18, Y - 2); x.lineTo(X + 18, Y - 2); x.lineTo(X + 12, Y + 4); x.lineTo(X - 12, Y + 4); x.closePath(); x.fill();
    x.fillStyle = enemy ? '#4a4058' : '#b07a4a'; x.fillRect(X - 16, Y - 3, 32, 2);
    if (enemy) { x.fillStyle = '#7af3ff'; x.globalAlpha = 0.6 + 0.3 * Math.sin(t * 0.1); x.fillRect(X + 8, Y - 8, 3, 4); x.globalAlpha = 1; x.fillStyle = '#5a1a2a'; x.fillRect(X - 4, Y - 14, 2, 12); x.fillStyle = '#a02a3a'; x.fillRect(X - 2, Y - 14, 8, 5); }
  }
  function drawShrine(x, A, cx, cy, t) {      // 赤い社殿（つまに猪目）
    var X = A.shrine.x - cx, Y = A.shrine.y - cy;
    x.fillStyle = 'rgba(0,0,0,0.3)'; x.fillRect(X - 32, Y + 14, 64, 6);
    x.fillStyle = '#8a8478'; x.fillRect(X - 34, Y + 12, 68, 6); x.fillStyle = '#a8a090'; x.fillRect(X - 34, Y + 12, 68, 2);      // 石の基壇
    x.fillStyle = '#c8302a'; x.fillRect(X - 26, Y - 8, 52, 21); x.fillStyle = '#a82420'; x.fillRect(X - 26, Y + 6, 52, 7);
    x.fillStyle = '#e8d8b0'; x.fillRect(X - 8, Y - 2, 16, 12); x.fillStyle = '#c8302a'; x.fillRect(X - 1, Y - 2, 2, 12);
    x.fillStyle = '#3a2a2a'; x.beginPath(); x.moveTo(X - 34, Y - 6); x.lineTo(X, Y - 24); x.lineTo(X + 34, Y - 6); x.lineTo(X + 30, Y - 3); x.lineTo(X, Y - 20); x.lineTo(X - 30, Y - 3); x.closePath(); x.fill();      // 屋根
    x.fillStyle = '#c8302a'; x.beginPath(); x.moveTo(X - 22, Y - 7); x.lineTo(X, Y - 19); x.lineTo(X + 22, Y - 7); x.closePath(); x.fill();
    x.fillStyle = '#ffd890'; heart(x, X, Y - 12, 3);      // 猪目（ハート形）
    x.fillStyle = '#d8b040'; x.fillRect(X - 26, Y - 8, 52, 1);
  }
  function heart(x, X, Y, s) { x.beginPath(); x.moveTo(X, Y + s); x.bezierCurveTo(X - s * 2, Y - s * 0.2, X - s, Y - s * 1.6, X, Y - s * 0.5); x.bezierCurveTo(X + s, Y - s * 1.6, X + s * 2, Y - s * 0.2, X, Y + s); x.fill(); }
  function drawSign(x, s, cx, cy, big) {
    var X = s.x - cx, Y = s.y - cy, w = big ? 26 : 18;
    x.fillStyle = 'rgba(0,0,0,0.3)'; x.fillRect(X - w / 2 + 2, Y + 8, w, 3);
    x.fillStyle = '#5a3a22'; x.fillRect(X - 1, Y - 2, 2, 12); if (big) x.fillRect(X - w / 2 + 2, Y - 2, 2, 12), x.fillRect(X + w / 2 - 4, Y - 2, 2, 12);
    x.fillStyle = '#c8a878'; x.fillRect(X - w / 2, Y - 12, w, 11); x.fillStyle = '#8a6a44'; x.fillRect(X - w / 2, Y - 2, w, 1);
    x.fillStyle = '#3a2a1a'; for (var i = 0; i < 3; i++) x.fillRect(X - w / 2 + 3, Y - 10 + i * 3, w - 6 - (i * 3) % 5, 1);
  }
  function drawProc(x, P, cx, cy, t, k) {      // 行列（k = 大きさ。道の上は 1、浜では 1.6）
    if (!P.on) return;
    var X = P.x - cx, Y = P.y - cy, i, sp = 13 * k;
    var who = ['saki', 'hoko', 'fue', 'fue', 'taiko', 'mikoshi', 'hito', 'hito', 'hito'];
    for (i = 0; i < who.length; i++) {
      var px = X - i * sp - (i >= 5 ? 8 * k : 0), py = Y + Math.abs(Math.sin(t * 0.08 + i)) * -1 * k;
      if (px < -60 || px > W + 60) continue;
      person(x, px, py, k, who[i], t + i * 9, i);
    }
  }
  function person(x, X, Y, k, kind, t, n) {
    function r(a, b, w, hh, c) { x.fillStyle = c; x.fillRect(Math.round(X + a * k), Math.round(Y + b * k), Math.max(1, Math.round(w * k)), Math.max(1, Math.round(hh * k))); }
    if (kind === 'mikoshi') {      // 神輿（担ぎ手 4 人）
      r(-12, 1, 26, 2, 'rgba(0,0,0,0.25)');
      [-10, -4, 4, 10].forEach(function (dx, n) { r(dx - 1, -6, 3, 6, n % 2 ? '#2a2a3a' : '#f0ece0'); r(dx - 1, -9, 3, 3, '#e8c8a0'); });
      r(-13, -11, 28, 2, '#5a3a22'); r(-6, -18, 13, 8, '#2a1a14'); r(-5, -17, 11, 6, '#c89a30'); r(-8, -21, 17, 3, '#d8b040'); r(-1, -24, 3, 3, '#ffe890');
      return;
    }
    r(-3, 1, 7, 1, 'rgba(0,0,0,0.25)'); r(-2, -4, 2, 4, '#2a2a3a'); r(1, -4, 2, 4, '#2a2a3a'); r(-2, -9, 5, 5, '#f0ece0'); r(-1, -12, 3, 3, '#e8c8a0'); r(-1, -13, 3, 1, '#1a1a1a');
    if (kind === 'hoko') {      // 鉾: 長い竿の先に、赤と青の旗
      x.strokeStyle = '#6a4a2a'; x.lineWidth = Math.max(1, k * 0.8); x.beginPath(); x.moveTo(X + 2 * k, Y - 8 * k); x.lineTo(X + 12 * k, Y - 26 * k); x.stroke();
      var fl = Math.sin(t * 0.12) * 1.5;
      r(12, -27 + fl * 0.2, 5, 3, '#e8283a'); r(12, -24 + fl * 0.3, 5, 3, '#2a6ae8'); r(11, -29, 2, 2, '#d8b040');
    } else if (kind === 'fue') { r(2, -10, 5, 1, '#c8a060'); }
    else if (kind === 'taiko') { r(2, -9, 5, 5, '#8a3a2a'); r(3, -8, 3, 3, '#e8d8b0'); }
    else if (kind === 'saki') { r(2, -12, 1, 9, '#6a4a2a'); }
    else { r(-2, -9, 5, 5, ['#4a5a7a', '#7a5a4a', '#5a7a5a'][(n || 0) % 3]); }
  }
  function drawCone(x, L, cx, cy) {
    if (L.st === 'stun') return;
    var X = L.x - cx, Y = L.y - cy - 6, m = L.meter, al = L.st === 'alert' ? 0.26 : 0.18 + m * 0.18, col = L.st === 'alert' ? '#ff4a5e' : m > 0.5 ? '#ffb04a' : '#fff0a0';
    x.save(); x.globalAlpha = al; x.fillStyle = col;
    x.beginPath(); x.moveTo(X, Y); x.arc(X, Y, 98, L.a - 0.56, L.a + 0.56); x.closePath(); x.fill();
    x.globalAlpha = al * 0.8; x.beginPath(); x.arc(X, Y, 15, 0, PI * 2); x.fill();
    x.globalAlpha = Math.min(1, al * 2.2); x.strokeStyle = col; x.lineWidth = 1; x.beginPath(); x.moveTo(X, Y); x.arc(X, Y, 98, L.a - 0.56, L.a + 0.56); x.closePath(); x.stroke();      // 光のふち（どこまで見られているか）
    x.restore();
  }
  function drawWorld() {
    var A = Z.A, t = Z.t + Z.idleT, sh = Z.shake > 0.5 ? (Math.random() - 0.5) * Z.shake : 0;
    var cx = Math.round(Z.camX + sh), cy = Math.round(Z.camY + sh * 0.6), i;
    Z.cx = cx; Z.cy = cy;
    if (!GR[A.id]) GR[A.id] = buildGround(A);
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.imageSmoothingEnabled = false; g.globalCompositeOperation = 'source-over';
    g.fillStyle = '#000'; g.fillRect(0, 0, W, H);
    if (cy < 0 || cx < 0) outside(g, A, cx, cy, t);      // 地図の外（会話でカメラを寄せたとき）
    g.drawImage(GR[A.id], -cx, -cy);
    drawSea(g, A, cx, cy, t);
    A.pools.forEach(function (p) { g.fillStyle = 'rgba(220,250,255,' + (0.3 + 0.2 * Math.sin(t * 0.06 + p[0])) + ')'; g.fillRect(p[0] - cx - 3, p[1] - cy + 1, 6, 1); });
    if (A.lighthouse) drawLighthouse(g, A.lighthouse, cx, cy, t);
    if (A.boat) drawBoat(g, A.boat, cx, cy, t, A.id !== 'iso', A.id !== 'iso' ? Z.boatGo : 0);
    if (A.id === 'iso') drawBoat(g, [664, 340], cx, cy, t, true, 0);
    if (A.shrine) drawShrine(g, A, cx, cy, t);
    A.signs.forEach(function (s) { drawSign(g, s, cx, cy, A.id === 'odomari'); });
    if (A.id === 'odomari') drawProc(g, Z.proc.beach ? { on: false } : Z.proc, cx, cy, t, 1);
    // くだける岩
    var B0 = Z.boss;
    Z.rocks.forEach(function (q, n) { if (q.broken) { g.fillStyle = '#5a5460'; for (var k = 0; k < 5; k++) g.fillRect(q.x - cx - 8 + hash(n * 9 + k) * 16, q.y - cy - 4 + hash(n * 9 + k + 4) * 8, 3, 2); return; } var j = q.hitT > 0 ? (Math.random() - 0.5) * 2 : 0; rockAt(g, q.x - cx + j, q.y - cy, q.r, n + 40, false); g.fillStyle = 'rgba(40,30,30,0.6)'; for (var k2 = 0; k2 < 3 - q.hp; k2++) g.fillRect(q.x - cx - 4 + k2 * 3, q.y - cy - 6 + k2 * 2, 4, 1); });
    // 舟着き場の囲い（隊長戦の間だけ。杭と縄）
    if (Z.arena && !(B0 && B0.gone)) {
      var Q = Z.arena, X0 = Q[0] - cx, Y0 = Q[1] - cy, k;
      g.strokeStyle = 'rgba(200,160,90,0.75)'; g.lineWidth = 1; g.setLineDash([3, 2]); g.strokeRect(X0 + 0.5, Y0 + 0.5, Q[2] - 1, Q[3] - 1); g.setLineDash([]);
      for (k = 0; k <= Q[2]; k += 50) { post(g, X0 + k, Y0); post(g, X0 + k, Y0 + Q[3]); }
      for (k = 50; k < Q[3]; k += 50) { post(g, X0, Y0 + k); post(g, X0 + Q[2], Y0 + k); }
    }
    // 見張りの光
    Z.looks.forEach(function (L) { drawCone(g, L, cx, cy); });
    // 隊長の技の知らせ
    var B = B0;
    if (B && !B.gone && B.st === 'thrust' && B.stT < 34) { g.strokeStyle = 'rgba(255,90,106,' + (0.3 + 0.4 * ((B.stT >> 2) % 2)) + ')'; g.lineWidth = 3; g.beginPath(); g.moveTo(B.x - cx, B.y - cy - 8); g.lineTo(B.x - cx + B.ax * 90, B.y - cy - 8 + B.ay * 90); g.stroke(); }
    if (B && !B.gone && B.st === 'sweep' && B.stT < 32) { g.strokeStyle = 'rgba(255,176,74,' + (0.3 + 0.5 * (B.stT / 32)) + ')'; g.lineWidth = 2; g.beginPath(); g.ellipse(B.x - cx, B.y - cy - 4, 46, 36, 0, 0, PI * 2); g.stroke(); }
    if (B && B.shield && !B.gone) { g.save(); g.globalAlpha = 0.25 + 0.1 * Math.sin(t * 0.2); g.strokeStyle = '#ffe8a0'; g.lineWidth = 2; g.beginPath(); g.ellipse(B.x - cx, B.y - cy - 12, 16, 20, 0, 0, PI * 2); g.stroke(); g.restore(); }
    // 小びんをかざした向き（星砂が流れる）
    if (Z.kz > 0 && Z.kzA !== null && Z.kzA !== undefined) {
      for (i = 0; i < 14; i++) { var u = ((t * 1.6 + i * 9) % 90) / 90, d2 = 10 + u * 80; g.fillStyle = 'rgba(191,246,255,' + ((1 - u) * Math.min(1, Z.kz / 30)) + ')'; g.fillRect(Z.x - cx + Math.cos(Z.kzA) * d2 + Math.sin(i * 3) * 3, Z.y - cy - 10 + Math.sin(Z.kzA) * d2 + Math.cos(i * 3) * 3, 2, 2); }
    }
    // とても近いときだけ、隠れた かけら のまわりが、かすかにまたたく
    var tg = Z.bottle.tgt; if (tg && !tg.real && Z.bottle.d < 30 && (t >> 3) % 3 === 0) { g.fillStyle = 'rgba(191,246,255,0.8)'; g.fillRect(tg.x - cx + (hash(t >> 3) - 0.5) * 10, tg.y - cy + (hash((t >> 3) + 5) - 0.5) * 6, 1, 1); }
    // 出た かけら（拾える）
    Z.loose.forEach(function (f) { glowOrb(g, f.x - cx, f.y - cy - 6 - Math.abs(Math.sin((t + f.x) * 0.08)) * 3, '#bff6ff', 1); });
    // 影
    g.fillStyle = 'rgba(0,0,0,0.28)';
    shadow(Z.x, Z.y, 8); var pt = partner(); if (pt) shadow(pt[0], pt[1], 7);
    Z.looks.forEach(function (L) { shadow(L.x, L.y, 8); }); Z.cars.forEach(function (c) { if (c.st !== 'escaped' && c.st !== 'gone') shadow(c.x, c.y, 8); });
    if (B && !B.gone) shadow(B.x, B.y, 10);
    function shadow(x0, y0, r) { g.beginPath(); g.ellipse(x0 - cx, y0 - cy, r, r * 0.32, 0, 0, PI * 2); g.fill(); }
  }
  // 地図の上の外: 磯と参道は岬の崖、浜は道のうしろの丘
  function outside(x, A, cx, cy, t) {      // 1 枚の帯（高さ 120）を作っておいて貼る
    var hgt = -cy, i, c = OC[A.id], q, P = R.Paint; if (hgt <= 0 && cx >= 0) return;
    if (!c) {
      c = OC[A.id] = mk(A.w + 60, 120); q = c.getContext('2d'); q.imageSmoothingEnabled = false;
      if (A.kind === 'beach') { P.put(q, P.tex('grass', ['#2e5428', '#3a6830', '#4c7e3a', '#629648', '#7eb05c', '#a4cc78'], { seed: 94, h: 5 }), 0, 0, c.width, 120); for (i = 0; i < 70; i++) q.drawImage(P.bush(34 + i % 4 * 6, 26 + i % 3 * 5, LEAFP[i % 3], i % 9 + 2), hash(i * 7) * c.width - 20, i * 1.35 - 14); }
      else { P.put(q, P.tex('strata', ['#1e1a26', '#2a2432', '#383040', '#483e4c', '#5c505c', '#786c74'], { seed: 95, band: 256 / 16 }), 0, 0, c.width, 120); for (i = 0; i < 46; i++) rockAt(q, hash(i * 5) * c.width, i * 2.6, 8 + hash(i * 9) * 10, i, i % 4 === 0); if (A.kind === 'forest') for (i = 0; i < 24; i++) q.drawImage(P.bush(24, 16, LEAFP[i % 3], i % 7 + 2), hash(i * 11 + 2) * c.width, hash(i * 3) * 104); }
    }
    x.fillStyle = A.kind === 'beach' ? '#2e5428' : '#1e1a26'; x.fillRect(0, 0, W, Math.max(0, hgt)); x.drawImage(c, -30 - cx, hgt - 120);
  }
  function post(x, X, Y) { x.fillStyle = '#5a3a22'; x.fillRect(Math.round(X) - 1, Math.round(Y) - 6, 3, 7); x.fillStyle = '#8a6a44'; x.fillRect(Math.round(X) - 1, Math.round(Y) - 6, 3, 1); }
  function glowOrb(x, X, Y, col, k) {
    x.save(); x.globalCompositeOperation = 'lighter';
    var gr = x.createRadialGradient(X, Y, 0, X, Y, 9 * k); gr.addColorStop(0, 'rgba(255,255,255,0.9)'); gr.addColorStop(0.3, col); gr.addColorStop(1, 'rgba(0,0,0,0)');
    x.fillStyle = gr; x.beginPath(); x.arc(X, Y, 9 * k, 0, PI * 2); x.fill(); x.restore();
    x.fillStyle = '#ffffff'; x.fillRect(Math.round(X) - 1, Math.round(Y) - 1, 2, 2);
  }
  function partner() { var T = Z.trail; if (T.length < 16) return null; var p = T[T.length - 16]; return p; }

  // ================================================================ 人物（細かい解像度）
  var AOI_ATK = [1, 4, 3];
  function heroFrame(who, t) {
    var S = R.SPR[who], u;
    if (Z.state === 'over') return R.frame(who, 'down', Math.min(2, Z.overT >> 3));
    if (Z.hurtT > 0 || Z.stunT > 0) return R.frame(who, 'hurt', 0);
    if (Z.bowT > 0) return R.frame(who, 'land', 0);
    if (Z.srch > 0) return R.frame(who, 'land', Z.srch > 12 ? 0 : 1);
    if (Z.kz > 110) return R.frame(who, S.gem ? 'gem' : 'idle', ((150 - Z.kz) / 8 | 0));
    if (Z.atk > 0) { u = 1 - Z.atk / Z.atkLen; if (who === 'aoi') return R.frame(who, 'atk', AOI_ATK[Math.min(2, u * 3 | 0)]); var L = S.atk.length; return R.frame(who, 'atk', Math.min(L - 1, u * L | 0)); }
    if (Z.dashT > 0) return R.frame(who, 'dash', (t >> 2) % 3);
    if (Z.moving) return R.frame(who, 'run', ((Z.walkA / 5) | 0) % 4);
    if (Z.state === 'goal' || (G.talk && G.talk.key === 'sata_end' && Z.proc.beach)) return R.frame(who, 'stance', (t >> 4) % 3);
    return R.frame(who, 'idle', (t >> 4) % 4);
  }
  function drawPeople(F, SCALE) {
    var cx = Z.cx, cy = Z.cy, t = Z.t + Z.idleT, L = [], p = G.pl, who = p.who, pt = partner(), ow = who === 'kurenai' ? 'aoi' : 'kurenai';
    L.push({ y: Z.y, f: function () {
      var blink = Z.inv > 0 && Z.hurtT <= 0 && Z.state !== 'over' && (Z.inv >> 2) % 2;
      if (!blink) {
        if (Z.dashT > 0) { F.globalAlpha = 0.3; R.drawFrame(F, heroFrame(who, t), Z.x - cx - Z.dvx * 8, Z.y - cy - Z.dvy * 8, 0.5, Z.face); F.globalAlpha = 1; }
        R.drawFrame(F, heroFrame(who, t), Z.x - cx, Z.y - cy, 0.5, Z.face, Z.hurtT > 10 ? '#ffffff' : null);
      }
      if (Z.atk > 0) {      // 斬撃の弧
        var u = 1 - Z.atk / Z.atkLen, rr = who === 'kurenai' ? 24 : 20, sw = Z.atkN ? -1 : 1, X = Z.x - cx, Y = Z.y - cy - 8;
        F.strokeStyle = COL[who]; F.globalAlpha = Math.max(0, 1 - u * 0.9); F.lineWidth = who === 'kurenai' ? 3 : 2; F.beginPath();
        F.arc(X, Y, rr, Z.dir - sw * (1.2 - u * 2.2), Z.dir + sw * (0.2 + u * 1.0), sw < 0); F.stroke(); F.strokeStyle = '#ffffff'; F.lineWidth = 1; F.stroke(); F.globalAlpha = 1;
      }
    } });
    if (pt && R.SPR[ow]) L.push({ y: pt[1], f: function () {
      var T = Z.trail, prev = T[Math.max(0, T.length - 20)], fc = prev && pt[0] < prev[0] - 0.3 ? -1 : prev && pt[0] > prev[0] + 0.3 ? 1 : Z.face;
      var fr = Z.bowT > 0 ? R.frame(ow, 'land', 0) : pt[2] ? R.frame(ow, 'run', ((t / 5) | 0) % 4) : R.frame(ow, 'idle', ((t >> 4) + 2) % 4);
      F.globalAlpha = 0.95; R.drawFrame(F, fr, pt[0] - cx, pt[1] - cy, 0.5, fc); F.globalAlpha = 1;
    } });
    else if (!pt && R.SPR[ow] && Z.state !== 'over') L.push({ y: Z.y - 1, f: function () { R.drawFrame(F, R.frame(ow, Z.bowT > 0 ? 'land' : 'idle', Z.bowT > 0 ? 0 : ((t >> 4) + 2) % 4), Z.x - cx - 16 * Z.face, Z.y - cy - 1, 0.5, Z.face); } });
    Z.looks.forEach(function (Lk) { L.push({ y: Lk.y, f: function () { drawLook(F, Lk, cx, cy, t); } }); });
    Z.cars.forEach(function (c) { if (c.st === 'escaped' || c.st === 'gone') return; L.push({ y: c.y, f: function () { drawCar(F, c, cx, cy, t); } }); });
    var B = Z.boss; if (B && !B.gone) L.push({ y: B.y, f: function () { drawBoss(F, B, cx, cy, t); } });
    Z.orbs.forEach(function (o) { if (!o.dead) L.push({ y: o.y + 10, f: function () { orb(F, o, cx, cy, t); } }); });
    L.sort(function (a, b) { return a.y - b.y; });
    F.save(); F.setTransform(SCALE, 0, 0, SCALE, 0, 0); F.imageSmoothingEnabled = false;
    L.forEach(function (q) { q.f(); });
    if (Z.proc.beach) drawProc(F, Z.proc, cx, cy, t, 1.6);
    F.restore();
  }
  function lantern(F, X, Y, t, col) {
    F.save(); F.globalCompositeOperation = 'lighter'; var gr = F.createRadialGradient(X, Y, 0, X, Y, 10); gr.addColorStop(0, col || 'rgba(255,240,170,0.9)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
    F.fillStyle = gr; F.beginPath(); F.arc(X, Y, 10, 0, PI * 2); F.fill(); F.restore();
    F.fillStyle = '#3a3030'; F.fillRect(X - 2, Y - 3, 4, 1); F.fillStyle = '#ffe8a0'; F.fillRect(X - 1.5, Y - 2, 3, 3);
  }
  function drawLook(F, L, cx, cy, t) {
    var X = L.x - cx, Y = L.y - cy, grp = L.st === 'stun' ? 'kneel' : L.st === 'alert' ? 'stance' : (L.path || L.st === 'back') ? 'walk' : 'idle';
    var f = kf(grp, grp === 'walk' ? ((L.walk / 6) | 0) % 4 : grp === 'kneel' ? 0 : (t >> 4) % 3);
    if (f) putK(F, f, X, Y, L.face, '#3a6ab0'); else fallback(F, X, Y, '#3a6ab0');
    if (L.st !== 'stun') lantern(F, X + L.face * 8, Y - 14, t);
    if (L.st === 'stun') for (var i = 0; i < 3; i++) { var a = t * 0.08 + i * 2.1; F.fillStyle = '#fff4c0'; F.fillRect(X + Math.cos(a) * 7, Y - 30 + Math.sin(a) * 2, 1.5, 1.5); }
  }
  function drawCar(F, c, cx, cy, t) {
    var X = c.x - cx, Y = c.y - cy, grp = c.hitT > 0 ? 'hurt' : (c.run || c.st === 'flee') ? 'run' : c.st === 'wait' ? 'idle' : 'walk';
    var f = kf(grp, grp === 'idle' ? (t >> 4) % 3 : ((c.walk / 6) | 0) % 4);
    if (f) putK(F, f, X, Y, c.face, '#6a7480', c.hitT > 6); else fallback(F, X, Y, '#6a7480');
    if (c.st !== 'flee') {      // 背中の籠（中で青い光がゆれる）
      var bx = X - c.face * 6, by = Y - 26;
      F.fillStyle = '#4a3a2a'; F.fillRect(bx - 5, by - 4, 10, 11); F.fillStyle = '#6a5a3a'; for (var i = 0; i < 3; i++) F.fillRect(bx - 5 + i * 4, by - 4, 1, 11);
      F.save(); F.globalCompositeOperation = 'lighter'; F.globalAlpha = 0.6 + 0.3 * Math.sin(t * 0.15 + c.x); F.fillStyle = '#7af3ff'; F.fillRect(bx - 3, by - 2, 6, 7); F.restore();
    }
  }
  function drawBoss(F, B, cx, cy, t) {
    var X = B.x - cx, Y = B.y - cy, grp, i2, f;
    switch (B.st) {
      case 'thrust': grp = B.stT < 34 ? 'stance' : 'thrust'; i2 = B.stT < 34 ? (t >> 4) % 3 : 1; break;
      case 'sweep': grp = 'senpu'; i2 = B.stT < 30 ? 0 : Math.min(3, (B.stT - 30) >> 3); break;
      case 'decoy': grp = B.stT < 40 ? 'taunt' : 'guard'; i2 = 0; break;
      case 'stag': grp = 'hurtbig'; i2 = (B.stT >> 4) % 2; break;
      case 'down': grp = 'kneel'; i2 = 1; break;
      case 'enter': grp = 'stance'; i2 = (t >> 4) % 3; break;
      default: grp = 'walk'; i2 = ((B.walk / 6) | 0) % 4;
    }
    f = kf(grp, i2);
    var fc = B.st === 'thrust' && B.stT >= 34 ? (B.ax >= 0 ? 1 : -1) : B.face;
    if (f) putK(F, f, X, Y, fc, null, B.flash > 4); else fallback(F, X, Y, '#b8902a');
    // 竿の先の灯籠
    var lx = X + fc * 14, ly = Y - 34 + Math.sin(t * 0.06) * 1;
    F.strokeStyle = '#3a2a1a'; F.lineWidth = 1; F.beginPath(); F.moveTo(X + fc * 4, Y - 14); F.lineTo(lx, ly + 3); F.stroke();
    lantern(F, lx, ly, t, B.shield ? 'rgba(255,232,160,1)' : 'rgba(255,240,170,0.8)');
    if (B.st === 'stag') for (var i = 0; i < 3; i++) { var a = t * 0.1 + i * 2.1; F.fillStyle = '#fff4c0'; F.fillRect(X + Math.cos(a) * 8, Y - 38 + Math.sin(a) * 2, 1.5, 1.5); }
  }
  function orb(F, o, cx, cy, t) {
    var X = o.x - cx, Y = o.y - cy;
    F.save(); F.globalCompositeOperation = 'lighter';
    var gr = F.createRadialGradient(X, Y, 0, X, Y, 12); gr.addColorStop(0, 'rgba(255,255,230,0.95)'); gr.addColorStop(0.35, 'rgba(255,220,140,0.7)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
    F.fillStyle = gr; F.beginPath(); F.arc(X, Y, 12, 0, PI * 2); F.fill(); F.restore();
    F.fillStyle = '#fff8e0'; F.fillRect(X - 1.5, Y - 1.5, 3, 3);
    F.fillStyle = 'rgba(0,0,0,0.2)'; F.beginPath(); F.ellipse(X, Y + 14, 5, 1.5, 0, 0, PI * 2); F.fill();
  }
  function fallback(F, X, Y, col) { F.fillStyle = col; F.fillRect(X - 4, Y - 24, 8, 24); F.fillStyle = '#e8c8a0'; F.fillRect(X - 3, Y - 30, 6, 6); }

  // ================================================================ 上の層（木の葉・岩屋の暗がり・弾・つぶ）
  function drawHigh() {
    var A = Z.A, cx = Z.cx, cy = Z.cy, t = Z.t + Z.idleT;
    h.setTransform(1, 0, 0, 1, 0, 0); h.globalAlpha = 1; h.clearRect(0, 0, W, H); h.imageSmoothingEnabled = false;
    // 木の葉（二人が下にいると、すける）
    Z.trees.forEach(function (q, n) {
      var X = q[0] - cx, Y = q[1] - cy - 14; if (X < -30 || X > W + 30 || Y < -30 || Y > H + 40) return;
      var under = Math.abs(Z.x - q[0]) < q[2] && Z.y < q[1] + 6 && Z.y > q[1] - q[2] * 1.6;
      h.globalAlpha = under ? 0.45 : 1;
      var tk = Math.round(q[2]) + '|' + n % 3, tc = TC[tk] || (TC[tk] = R.Paint.bush(Math.round(q[2] * 2.5), Math.round(q[2] * 2.2), LEAFP[n % 3], n % 3 * 5 + Math.round(q[2])));
      h.fillStyle = '#33261a'; h.fillRect(X - 3, Y + 5, 6, 11); h.fillStyle = '#5e4830'; h.fillRect(X - 2, Y + 5, 2, 11); h.fillStyle = '#33261a'; h.fillRect(X - 5, Y + 14, 10, 2);
      h.drawImage(tc, Math.round(X - tc.width / 2), Math.round(Y - tc.height * 0.56));
      h.globalAlpha = 1;
    });
    // 岩屋の暗がり（小びんの光だけが明かり）
    A.dark.forEach(function (d) {
      var X = d[0] - cx, Y = d[1] - cy; if (X > W || Y > H || X + d[2] < 0 || Y + d[3] < 0) return;
      h.save(); h.beginPath(); h.rect(X, Y, d[2], d[3]); h.clip();
      h.fillStyle = 'rgba(4,2,10,0.93)'; h.fillRect(X, Y, d[2], d[3]);
      if (R.Sata.core.inDark(Z.x, Z.y) || Math.abs(Z.x - (d[0] + d[2] / 2)) < d[2]) {
        var r = 18 + 34 * Z.bottle.v + Math.sin(t * 0.1) * 1.5, gx = Z.x - cx, gy = Z.y - cy - 10;
        h.globalCompositeOperation = 'destination-out';
        var gr = h.createRadialGradient(gx, gy, 0, gx, gy, r); gr.addColorStop(0, 'rgba(0,0,0,1)'); gr.addColorStop(0.65, 'rgba(0,0,0,0.85)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
        h.fillStyle = gr; h.beginPath(); h.arc(gx, gy, r, 0, PI * 2); h.fill();
        h.globalCompositeOperation = 'source-over'; h.fillStyle = 'rgba(120,220,255,' + (0.06 + 0.08 * Z.bottle.v) + ')'; h.beginPath(); h.arc(gx, gy, r, 0, PI * 2); h.fill();
      }
      h.restore();
    });
    // 弾・つぶ
    Z.bolts.forEach(function (b) { glowOrb(h, b.x - cx, b.y - cy, '#fff4c0', b.big ? 1.1 : 0.8); });
    Z.fx.forEach(function (p) { if (p.k) return; h.globalAlpha = Math.min(1, p.t / p.T * 1.5); h.fillStyle = p.c; h.fillRect(Math.round(p.x - cx), Math.round(p.y - cy), p.s, p.s); });
    h.globalAlpha = 1;
    // 朝の光（岬の磯は夜明け、だんだん明るく）
    if (A.id === 'iso') { h.fillStyle = 'rgba(255,170,110,' + Math.max(0.04, 0.16 - Z.t / 30000) + ')'; h.fillRect(0, 0, W, H); }
    if (Z.white > 0) { h.fillStyle = 'rgba(255,255,255,' + Z.white + ')'; h.fillRect(0, 0, W, H); }
    if (Z.fade > 0) { h.fillStyle = 'rgba(4,3,12,' + Z.fade + ')'; h.fillRect(0, 0, W, H); }
  }
  function drawTexts(F, SCALE) {
    var U = R.UI, k = SCALE / 4, cx = Z.cx, cy = Z.cy, A = Z.A, t = Z.t + Z.idleT;
    F.save(); F.setTransform(k, 0, 0, k, 0, 0);
    U.pops(F, Z.pops, function (q) { return [(q.x - cx) * 4, (q.y - cy) * 4, q.big ? 40 : 30, q.c, q.t / 12]; });
    if (Z.state === 'play') {
      Z.looks.forEach(function (L) { if (L.st === 'watch' && L.meter > 0.05) U.T(F, L.meter > 0.6 ? '？！' : '？', (L.x - cx) * 4, (L.y - cy - 40) * 4, 34 + L.meter * 16, L.meter > 0.6 ? '#ffb04a' : '#fff0a0', 'center', U.font, '#120a30', 6); else if (L.st === 'alert') U.T(F, '！', (L.x - cx) * 4, (L.y - cy - 40) * 4, 48, '#ff5a6a', 'center', U.font, '#120a30', 7); });
      var E = A.exit, ok = Z.foundA >= Z.need;
      U.T(F, A.exitTxt + (ok ? '' : '（かけら あと ' + (Z.need - Z.foundA) + '）'), (E[0] + E[2] / 2 - cx) * 4, (E[1] + E[3] / 2 - cy + (A.id === 'iso' ? 22 : A.id === 'sando' ? 26 : 0)) * 4, 30, ok ? ((t >> 4) % 2 ? '#ffe8a0' : '#ffffff') : '#a8a0c8', 'center', U.font, '#120a30', 5);
      if (Z.sign) U.T(F, '立て札', (Z.sign.x - cx) * 4, (Z.sign.y - cy - 20) * 4, 26, '#ffe8a0', 'center', U.font, '#120a30', 5);
    }
    F.restore();
  }

  // ================================================================ HUD（1920x1080）
  function bar(g2, x, y, w, hh, v, c1, c2) {
    g2.fillStyle = 'rgba(10,6,30,0.75)'; g2.fillRect(x - 3, y - 3, w + 6, hh + 6);
    var gr = g2.createLinearGradient(x, 0, x + w, 0); gr.addColorStop(0, c1); gr.addColorStop(1, c2 || c1); g2.fillStyle = gr; g2.fillRect(x, y, Math.round(w * clamp(v, 0, 1)), hh);
    g2.strokeStyle = 'rgba(255,255,255,0.8)'; g2.lineWidth = 2; g2.strokeRect(x - 1, y - 1, w + 2, hh + 2);
  }
  // 星砂の小びん（光の強さ v。かざした回数の残り n）
  function bottle(g2, X, Y, s, v, t, n, rin) {
    g2.save(); g2.translate(X, Y); g2.scale(s, s);
    if (v > 0.02) { g2.globalCompositeOperation = 'lighter'; var gr = g2.createRadialGradient(0, 10, 0, 0, 10, 120); gr.addColorStop(0, 'rgba(150,240,255,' + (0.55 * v) + ')'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g2.fillStyle = gr; g2.beginPath(); g2.arc(0, 10, 120, 0, PI * 2); g2.fill(); g2.globalCompositeOperation = 'source-over'; }
    if (rin > 0) { g2.strokeStyle = 'rgba(191,246,255,' + rin + ')'; g2.lineWidth = 3; g2.beginPath(); g2.arc(0, 14, 50 + (1 - rin) * 50, 0, PI * 2); g2.stroke(); }
    g2.fillStyle = '#8a6a44'; g2.fillRect(-14, -70, 28, 16); g2.fillStyle = '#b08a5a'; g2.fillRect(-14, -70, 28, 4);      // コルクの栓
    g2.fillStyle = 'rgba(200,240,255,0.22)'; g2.strokeStyle = 'rgba(230,250,255,0.9)'; g2.lineWidth = 4;
    g2.beginPath(); g2.moveTo(-12, -54); g2.lineTo(-12, -38); g2.quadraticCurveTo(-46, -26, -46, 10); g2.quadraticCurveTo(-46, 56, 0, 58); g2.quadraticCurveTo(46, 56, 46, 10); g2.quadraticCurveTo(46, -26, 12, -38); g2.lineTo(12, -54); g2.closePath(); g2.fill(); g2.stroke();
    g2.save(); g2.clip();
    g2.fillStyle = '#e8dcc0'; g2.fillRect(-50, 18, 100, 44);      // 星砂
    for (var i = 0; i < 70; i++) { var sx = -40 + hash(i * 3) * 80, sy = 20 + hash(i * 3 + 1) * 36, tw = Math.sin(t * 0.12 + i * 1.7) * 0.5 + 0.5; g2.fillStyle = 'rgba(' + (v > 0.05 && tw * v > 0.25 ? '191,246,255' : '255,250,230') + ',' + (0.4 + 0.6 * tw * Math.max(0.15, v)) + ')'; star(g2, sx, sy, 2.5 + (v > 0.5 ? tw * 1.5 : 0)); }
    if (v > 0.05) { g2.globalCompositeOperation = 'lighter'; g2.fillStyle = 'rgba(122,243,255,' + (0.35 * v) + ')'; g2.fillRect(-50, -40, 100, 100); g2.globalCompositeOperation = 'source-over'; }
    g2.restore();
    g2.fillStyle = 'rgba(255,255,255,0.5)'; g2.fillRect(-32, -16, 5, 30);
    g2.restore();
    for (var k = 0; k < R.Sata.core.KZMAX; k++) { g2.fillStyle = k < n ? '#bff6ff' : 'rgba(255,255,255,0.18)'; star(g2, X - 40 * s + k * 40 * s, Y + 86 * s, 9 * s); }
  }
  function star(g2, x, y, r) { g2.beginPath(); for (var i = 0; i < 10; i++) { var a = -PI / 2 + i * PI / 5, rr = i % 2 ? r * 0.45 : r; if (i) g2.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); else g2.moveTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } g2.closePath(); g2.fill(); }
  var BX = 1772, BY = 880;      // HUD の小びんの位置
  function hud(g2) {
    var U = R.UI, p = G.pl, t = Z.t + Z.idleT, A = Z.A;
    if (G.state === 'talk') { if (Z.bottle.v > 0.05 || (G.talk && G.talk.key === 'sata_end')) bottle(g2, BX, BY, 1, Z.bottle.v, t, Z.kzN, 0); return; }
    // 左上: 二人の顔と体力
    g2.fillStyle = 'rgba(18,10,48,0.7)'; g2.fillRect(16, 10, 560, 112); g2.strokeStyle = COL[p.who]; g2.lineWidth = 3; g2.strokeRect(16, 10, 560, 112);
    ['kurenai', 'aoi'].forEach(function (k, n) {
      var on = p.who === k; g2.globalAlpha = on ? 1 : 0.5;
      if (U.drawFace) U.drawFace(g2, k, Z.hp < 30 ? 'damage' : 'normal', 'hud', 28 + n * 76, 22, 66, 46);
      g2.strokeStyle = on ? COL[k] : 'rgba(255,255,255,0.3)'; g2.lineWidth = on ? 3 : 1; g2.strokeRect(28 + n * 76, 22, 66, 46);
      g2.globalAlpha = 1;
    });
    U.T(g2, (p.who === 'kurenai' ? '紅' : '蒼') + (p.who === 'kurenai' ? '　くだく・重い一撃' : '　足音が静か・はやい'), 190, 50, 24, COL[p.who], 'left', U.font, '#120a30', 4);
    bar(g2, 32, 84, 420, 18, Z.hp / R.Sata.core.HPMAX, Z.hp < 30 ? '#ff4a5e' : '#5aff8a', Z.hp < 30 ? '#ff9a6a' : '#b8ffd0');
    U.T(g2, Math.ceil(Z.hp) + ' / ' + R.Sata.core.HPMAX, 466, 102, 22, '#ffffff', 'left', U.font, '#120a30', 4);
    // 右上: 区画と かけら
    g2.fillStyle = 'rgba(18,10,48,0.7)'; g2.fillRect(1300, 10, 606, 112); g2.strokeStyle = '#ffe8a0'; g2.lineWidth = 2; g2.strokeRect(1300, 10, 606, 112);
    U.T(g2, A.name, 1320, 52, 32, '#ffe8a0', 'left', U.MIN || U.font, '#120a30', 5);
    var okN = Z.foundA >= Z.need;
    if (Z.boss) U.T(g2, '本物の灯を、小びんで見わける', 1320, 92, 24, '#ffe8a0', 'left', U.font, '#120a30', 4);
    else U.T(g2, 'この区画の かけら ' + Z.foundA + ' / ' + Z.need + (okN ? '　先へ進める' : ''), 1320, 92, 24, okN ? '#b8ffd0' : '#ffffff', 'left', U.font, '#120a30', 4);
    U.T(g2, '取り返した ' + Z.found, 1890, 52, 24, '#bff6ff', 'right', U.font, '#120a30', 4);
    if (Z.lost) U.T(g2, '舟へ運ばれた ' + Z.lost, 1890, 92, 20, '#ff9ab0', 'right', U.font, '#120a30', 4);
    // 右下: 星砂の小びん
    bottle(g2, BX, BY, 1, Z.bottle.v, t, Z.kzN, Z.bottle.v > 0.03 ? clamp(1 - (Math.round(78 - 66 * Z.bottle.v) - Z.bottle.rinT) / 16, 0, 1) : 0);
    U.T(g2, '星砂の小びん', BX, BY + 128, 22, '#bff6ff', 'center', U.font, '#120a30', 4);
    // 小びんへ飛んでいく光
    Z.fx.forEach(function (q) {
      if (q.k !== 'fly') return; var u = 1 - q.t / q.T, e = u * u * (3 - 2 * u), x0 = q.x * 4, y0 = q.y * 4, x1 = BX, y1 = BY + 10, mx = (x0 + x1) / 2, my = Math.min(y0, y1) - 200;
      var X = (1 - e) * (1 - e) * x0 + 2 * (1 - e) * e * mx + e * e * x1, Y = (1 - e) * (1 - e) * y0 + 2 * (1 - e) * e * my + e * e * y1;
      g2.save(); g2.globalCompositeOperation = 'lighter'; var gr = g2.createRadialGradient(X, Y, 0, X, Y, 28); gr.addColorStop(0, 'rgba(255,255,255,0.95)'); gr.addColorStop(0.4, 'rgba(122,243,255,0.6)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g2.fillStyle = gr; g2.beginPath(); g2.arc(X, Y, 28, 0, PI * 2); g2.fill(); g2.restore();
    });
    // 左下: 操作（区画のはじめだけ）
    if (Z.tipT > 0 && !Z.boss && !Z.paused && !Z.banner) U.keys(g2, { x: 16, y: 1056, up: true, w: 470, rows: KEYS, lh: 38, c: '#ffe8a0', kc: '#ffe8a0', a: Math.min(1, Z.tipT / 40), t: { y: 150, up: false, px: 22, lh: 36 } });
    // 立て札
    if (Z.sign) {
      var L = Z.sign.lines, w = 1000, hh = 66 + (L.length - 1) * 46;
      g2.fillStyle = 'rgba(48,32,18,0.92)'; g2.fillRect(460, 150, w, hh); g2.strokeStyle = '#c8a878'; g2.lineWidth = 4; g2.strokeRect(460, 150, w, hh);
      L.forEach(function (s, i) { U.T(g2, s, 960, 196 + i * 46, i ? 28 : 34, i ? '#fff4e0' : '#ffe8a0', 'center', i ? U.font : (U.MIN || U.font), '#2a1a0a', 5); });
    }
    // 隊長の体力
    var B = Z.boss;
    if (B && B.st !== 'enter' && !B.gone && Z.state !== 'talk') {
      g2.fillStyle = 'rgba(18,10,48,0.75)'; g2.fillRect(420, 970, 1000, 60);
      U.T(g2, '運び手の隊長', 440, 1010, 28, '#ffd890', 'left', U.MIN || U.font, '#120a30', 5); bar(g2, 640, 988, 760, 22, B.hp / B.max, '#ffb04a', '#ffe8a0');
      if (B.shield) U.T(g2, '光の幕', 1020, 1000, 22, '#120a30', 'center', U.font, '#ffe8a0', 4);
    }
    // 題
    if (Z.banner) U.ribbon(g2, Z.banner);
    // ひとこと
    if (Z.speech && !Z.paused) {
      var S = Z.speech;
      U.say(g2, { x: 540, y: 840, w: 1040, nm: NM[S.who], c: COL[S.who], text: S.text, a: Math.min(1, S.t / 12), face: function (g3, x, y, w, h) { if (S.who === 'hakobi') face(g3, x, y, w, h, 'normal', t); else if (U.drawFace) U.drawFace(g3, S.who, 'normal', 'hud', x, y, w, h); } });
    }
    if (Z.paused) U.pause(g2, { rows: KEYS });
  }

  // ================================================================ 隊長の顔（会話の帯と、ひとことの枠。兜の面頬ごしの顔。コードで描くドット絵）
  var hkPic = {};
  (function () { var HK = window.REBELL_HAKOBI; if (HK && HK.pics && HK.pics.normal) { hkPic.normal = new Image(); hkPic.normal.src = HK.pics.normal; } })();      // 先に読んでおく（ひとことの枠は normal だけ使う）
  function face(g2, x, y, w, hh, expr, tt) {
    var HK = window.REBELL_HAKOBI, pk = HK && HK.pics && (HK.pics[expr] ? expr : 'normal'), pim;      // 2026-12-17: ユーザーの顔グラフィック（09_hakobi_art.js）。読めないときは、下のコードの顔
    if (pk && HK.pics[pk]) { pim = hkPic[pk]; if (!pim) { pim = hkPic[pk] = new Image(); pim.src = HK.pics[pk]; } if (pim.complete && pim.naturalWidth) { var sw = pim.naturalWidth * 0.78, sh2 = sw * hh / w; g2.save(); g2.imageSmoothingEnabled = true; g2.drawImage(pim, (pim.naturalWidth - sw) / 2, Math.max(0, (pim.naturalHeight - sh2) * 0.35), sw, Math.min(sh2, pim.naturalHeight), x, y, w, hh); g2.restore(); return; } }
    var key = expr || 'normal', c = faceC[key];
    if (!c) {
      c = faceC[key] = mk(90, 62); var q = c.getContext('2d');
      function r(a, b, w2, h2, col) { q.fillStyle = col; q.fillRect(a, b, w2, h2); }
      r(0, 0, 90, 62, '#1a1206');
      r(20, 6, 50, 56, '#2e2a30'); r(16, 14, 58, 48, '#2e2a30'); r(24, 4, 42, 4, '#4a4450');      // 兜
      r(22, 8, 46, 3, '#b8902a'); r(44, 2, 2, 8, '#d8b040'); r(18, 18, 4, 40, '#4a4450'); r(68, 18, 4, 40, '#4a4450');
      r(26, 22, 38, 12, '#0a0608');      // 面頬のすき間
      var eye = key === 'pain' ? '#c8a060' : key === 'anger' ? '#ffb04a' : '#ffe8a0', ey = key === 'scorn' ? 27 : 26, eh = key === 'scorn' ? 2 : key === 'pain' ? 2 : 3;
      r(32, ey, 8, eh, eye); r(50, ey, 8, eh, eye); if (key === 'calm') { r(32, 27, 8, 1, '#0a0608'); r(50, 27, 8, 1, '#0a0608'); }
      for (var i = 0; i < 5; i++) r(28 + i * 8, 38, 4, 14, '#1e1a20');      // 面頬の格子
      r(26, 36, 38, 2, '#b8902a'); r(26, 54, 38, 2, '#b8902a');
      r(4, 34, 12, 16, '#3a3030'); r(6, 38, 8, 10, '#ffe8a0'); r(8, 40, 4, 6, '#fff8e0');      // 灯籠の明かり
      r(74, 40, 14, 22, '#5a1a2a'); r(76, 42, 10, 18, '#7a2a3a');      // 外套の襟
    }
    g2.save(); g2.imageSmoothingEnabled = false;
    g2.drawImage(c, 0, 0, 90, 62, x, y, w, hh);
    g2.globalCompositeOperation = 'lighter'; g2.globalAlpha = 0.25 + 0.1 * Math.sin((tt || 0) * 0.1);
    var gr = g2.createRadialGradient(x + w * 0.11, y + hh * 0.68, 0, x + w * 0.11, y + hh * 0.68, w * 0.3); gr.addColorStop(0, '#ffe8a0'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g2.fillStyle = gr; g2.fillRect(x, y, w, hh);
    g2.restore();
  }

  R.SataDraw = {
    setup: setup,
    face: face,
    draw: function (F, SCALE) {
      setup(); Z = R.Sata.core.z(); if (!Z || !Z.A) return;
      drawWorld();
      F.setTransform(1, 0, 0, 1, 0, 0); F.globalAlpha = 1; F.globalCompositeOperation = 'source-over'; F.imageSmoothingEnabled = false;
      F.drawImage(cv, 0, 0, W * SCALE, H * SCALE);
      drawPeople(F, SCALE);
      drawHigh();
      F.setTransform(1, 0, 0, 1, 0, 0); F.imageSmoothingEnabled = false; F.drawImage(cvHi, 0, 0, W * SCALE, H * SCALE);
      drawTexts(F, SCALE);
    },
    hud: function (g2) { Z = R.Sata.core.z(); if (Z && Z.A) hud(g2); }
  };
})();

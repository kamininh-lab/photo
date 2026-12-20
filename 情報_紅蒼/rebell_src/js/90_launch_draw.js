// 第5章 第5話（内之浦）の絵: R.UchinouraDraw。動きは 90_launch.js（R.Uchinoura）。
//   背景は 480x270 の粗い画面に描いて広げる。人物はドット絵を 1 倍（紅・蒼・兵）で、野間舌卿は少し大きく。HUD は 1920x1080。
//   背景・帝国の打ち上げ筒・マンタ・霧・波は、すべてコードで描く（新しい画像ファイルは使わない）。
//   名所はユーザーが選んだ「内之浦宇宙空間観測所」だけ。出典で確かめたことだけを形にした（細部の形・色・配置は私の解釈で、写しではない）:
//   ・太平洋に面した山の、山腹を削った台地に施設が並ぶ（JAXA 宇宙科学研究所・肝付町）／ 大きなパラボラアンテナ（34m パラボラアンテナ。ISAS の施設の案内）。
//   ・帝国の打ち上げ筒・発射台・見張り・飛空艇は作り話。実在のロケットや建物の形は写していない。施設の中に入る場面は、実際の決まり（建屋には入れない）とはちがう物語の中のこと。
//   ・会話の顔の帯が画面の上 4 割をおおうので、話に出る物（アンテナ・打ち上げ筒・紅い月・光のすじ）は y 112 より下に描く。
(function () {
  'use strict';
  var R = window.REBELL, G = R.game, I = R.input, clamp = R.clamp || function (v, a, b) { return v < a ? a : v > b ? b : v; };
  var PI = Math.PI, W = 480, H = 270;
  var C = null, cv = null, g = null, BG = {}, IMG = {}, FACE = {}, Zr = null;
  var COL = { kurenai: '#ff4fb0', aoi: '#37e6ff', hinata: '#ffd84a', saki: '#7ad8ff', noma: '#ff8ad0', kado: '#b88aff', heisi: '#9ab8ff', heichou: '#ffc070' };
  var NM = { kurenai: '紅', aoi: '蒼', hinata: 'ひなた', saki: '咲', noma: '野間舌卿' };
  function mk(w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
  function hash(n) { n = (n | 0) * 374761393; n = (n ^ (n >>> 13)) * 1274126177; n = n ^ (n >>> 16); return ((n >>> 0) % 10007) / 10007; }
  function load(src) { if (!src) return null; var im = new Image(); im.src = src; return im; }
  function ready(im) { return !!(im && im.complete && im.naturalWidth); }
  function setup() {
    if (C) return; C = R.Uchinoura.core;
    cv = mk(W, H); g = cv.getContext('2d');
    var HB = window.REBELL_HIBI, SK = window.REBELL_SAKI, KD = window.REBELL_KADO;
    if (HB) { IMG.hinata = load(HB.img); if (HB.pics) { FACE.hinata = load(HB.pics.grin || HB.pics.smile); } }
    if (SK) { IMG.saki = load(SK.img); if (SK.pics) { FACE.saki = load(SK.pics.normal); } }
    if (KD && KD.battle) IMG.kado = load(KD.battle.img);
  }

  // ================================================================ 背景の部品（粗い画面）
  function grad(x, y0, y1, st) { var gr = x.createLinearGradient(0, y0, 0, y1); st.forEach(function (s) { gr.addColorStop(s[0], s[1]); }); return gr; }
  function ridge(x, base, amp, col, seed, x0, x1, step) {
    x.fillStyle = col; x.beginPath(); x.moveTo(x0 === undefined ? 0 : x0, H);
    for (var i = (x0 || 0); i <= (x1 === undefined ? W : x1); i += (step || 6)) x.lineTo(i, base - amp * (0.5 + 0.5 * Math.sin(i * 0.021 + seed) * Math.cos(i * 0.013 + seed * 2)) - hash(i + seed * 97) * 3);
    x.lineTo(x1 === undefined ? W : x1, H); x.closePath(); x.fill();
  }
  function stars(x, n, y1, seed, dim) { for (var i = 0; i < n; i++) { var a = hash(i * 13 + seed), b = hash(i * 31 + seed * 7); x.fillStyle = 'rgba(255,255,255,' + ((dim || 0.5) + hash(i + seed) * 0.4) + ')'; x.fillRect((a * W) | 0, (b * y1) | 0, 1, 1); } }
  // 山：x0〜x1 に、てっぺん top の山（左右で高さのちがう、急な斜面）
  function mount(x, x0, x1, top, peakX, col) { x.fillStyle = col; x.beginPath(); x.moveTo(x0, H); x.lineTo(x0, top + 70); x.quadraticCurveTo(peakX - 40, top + 6, peakX, top); x.quadraticCurveTo(peakX + 50, top + 4, x1, top + 64); x.lineTo(x1, H); x.closePath(); x.fill(); }
  // 山腹を削った台地（平らな段と、白っぽい切り通しの壁）
  function terrace(x, x0, x1, y, col, wall) { x.fillStyle = wall || '#b8b0a0'; x.fillRect(x0, y - 4, x1 - x0, 4); x.fillStyle = col || '#8a9a7a'; x.fillRect(x0 - 2, y, x1 - x0 + 4, 3); }
  // 大きなパラボラアンテナ（皿を斜め上へ向けた形。私の解釈の形）
  function dish(x, cx, by, s, col) {
    col = col || '#f0f2f4';
    x.fillStyle = '#8a8e96'; x.fillRect(cx - 2 * s, by - 10 * s, 4 * s, 10 * s); x.fillRect(cx - 6 * s, by - 2 * s, 12 * s, 2 * s);
    x.save(); x.translate(cx, by - 13 * s); x.rotate(-0.55);
    x.fillStyle = col; x.beginPath(); x.ellipse(0, 0, 13 * s, 5 * s, 0, PI, PI * 2); x.closePath(); x.fill();
    x.fillStyle = 'rgba(120,130,150,0.55)'; x.beginPath(); x.ellipse(0, -0.5 * s, 10 * s, 3 * s, 0, PI, PI * 2); x.closePath(); x.fill();
    x.strokeStyle = '#b8bcc4'; x.lineWidth = Math.max(1, s * 0.8); x.beginPath(); x.moveTo(-9 * s, -1 * s); x.lineTo(0, -10 * s); x.lineTo(9 * s, -1 * s); x.stroke();
    x.restore();
  }
  function house(x, X, Y, w, h, roof, wall) { x.fillStyle = wall || '#d8d0c0'; x.fillRect(X, Y - h, w, h); x.fillStyle = roof || '#6a5a7a'; x.beginPath(); x.moveTo(X - 1, Y - h); x.lineTo(X + w / 2, Y - h - 3); x.lineTo(X + w + 1, Y - h); x.closePath(); x.fill(); }
  function banner(x, X, Y, h) { x.fillStyle = '#3a2a2a'; x.fillRect(X, Y - h, 1, h); x.fillStyle = '#8a1428'; x.fillRect(X + 1, Y - h, 6, 11); x.fillStyle = '#e0b040'; x.fillRect(X + 3, Y - h + 3, 2, 2); x.fillRect(X + 2, Y - h + 6, 4, 1); }
  // 帝国の打ち上げ台（足場の塔。作り話）
  function gantry(x, cx, by, h, lit) {
    x.fillStyle = '#2a1a2e'; x.fillRect(cx + 16, by - h, 8, h); x.fillRect(cx - 24, by - h * 0.55, 6, h * 0.55);
    x.strokeStyle = '#4a2a3e'; x.lineWidth = 1;
    for (var y = by - h; y < by; y += 8) { x.beginPath(); x.moveTo(cx + 16, y); x.lineTo(cx + 24, y + 8); x.moveTo(cx + 24, y); x.lineTo(cx + 16, y + 8); x.stroke(); }
    for (var y2 = by - 6; y2 > by - h; y2 -= 18) { x.fillStyle = '#3a2232'; x.fillRect(cx + 4, y2, 12, 2); }
    x.fillStyle = '#1e1420'; x.fillRect(cx - 34, by - 6, 68, 6);
    x.fillStyle = '#8a1428'; x.fillRect(cx + 17, by - h + 4, 6, 8); x.fillStyle = '#e0b040'; x.fillRect(cx + 19, by - h + 7, 2, 2);
    if (lit) { for (var i = 0; i < 5; i++) { x.fillStyle = i % 2 ? '#ff5a6a' : '#ffd84a'; x.fillRect(cx + 19, by - h + 18 + i * 22, 2, 2); } }
  }
  function sea(x, y0, y1, c0, c1, glint) {
    x.fillStyle = grad(x, y0, y1, [[0, c0], [1, c1]]); x.fillRect(0, y0, W, y1 - y0);
    for (var i = 0; i < 70; i++) { var yy = y0 + 2 + hash(i * 7) * (y1 - y0 - 3), xx = hash(i * 11) * W; x.fillStyle = glint || 'rgba(255,255,255,0.18)'; x.fillRect(xx | 0, yy | 0, 3 + (hash(i) * 6 | 0), 1); }
  }

  var BUILD = {
    // 朝の内之浦の港。東の海から日がのぼる。左の山の山腹に、削った台地とアンテナ（観測所を外から見た姿）。手前は岸壁
    minato: function (x) {
      x.fillStyle = grad(x, 0, 150, [[0, '#6c9ee0'], [0.6, '#bcd2ee'], [1, '#f8dcb4']]); x.fillRect(0, 0, W, 150);
      x.fillStyle = 'rgba(255,240,200,0.9)'; x.beginPath(); x.arc(330, 146, 12, PI, PI * 2); x.fill();
      x.fillStyle = 'rgba(255,230,170,0.25)'; x.beginPath(); x.arc(330, 146, 26, PI, PI * 2); x.fill();
      sea(x, 146, 214, '#4a7ab8', '#2a4a7a', 'rgba(255,240,210,0.35)');
      mount(x, 0, 250, 54, 92, '#3e6a48'); mount(x, 380, W, 92, 450, '#456e4e');
      ridge(x, 150, 20, '#2e5a3c', 2.1, 0, 240);
      // 山腹の台地とアンテナ（左の山）
      terrace(x, 46, 112, 120, '#9aa88a'); terrace(x, 120, 178, 136, '#9aa88a'); terrace(x, 70, 130, 100, '#9aa88a');
      x.fillStyle = '#e8e4dc'; x.fillRect(76, 92, 14, 8); x.fillRect(132, 128, 18, 8); x.fillRect(150, 130, 8, 6);
      dish(x, 100, 120, 1.0);
      // 町と岸
      for (var i = 0; i < 26; i++) house(x, 8 + i * 17 + (hash(i) * 6 | 0), 172 + (hash(i * 3) * 6 | 0), 10 + (hash(i * 5) * 5 | 0), 6 + (hash(i * 9) * 4 | 0), ['#6a5a7a', '#7a4a4a', '#4a5a7a'][i % 3]);
      x.fillStyle = '#5a6a7a'; x.fillRect(0, 178, W, 4);
      sea(x, 182, 222, '#2e5a8a', '#1e3a62', 'rgba(255,255,255,0.22)');
      // 漁船
      [[60, 206], [300, 210], [410, 204]].forEach(function (b, n) { x.fillStyle = '#f0f0f0'; x.fillRect(b[0], b[1], 24, 5); x.fillStyle = '#2a4a8a'; x.fillRect(b[0] + 2, b[1] + 4, 20, 2); x.fillStyle = '#d8d8d8'; x.fillRect(b[0] + 14, b[1] - 6, 6, 6); x.fillStyle = '#8a8a8a'; x.fillRect(b[0] + 6, b[1] - 12, 1, 12); });
      // 岸壁
      x.fillStyle = '#8a8c90'; x.fillRect(0, 222, W, 48); x.fillStyle = '#a6a8ac'; x.fillRect(0, 222, W, 3); x.fillStyle = '#6a6c70';
      for (var j = 0; j < W; j += 40) x.fillRect(j, 225, 1, 45);
      x.fillStyle = '#3a3c40'; [40, 200, 380].forEach(function (b) { x.fillRect(b, 228, 8, 5); x.fillRect(b + 2, 226, 4, 2); });
      x.fillStyle = 'rgba(0,0,0,0.18)'; x.fillRect(0, 252, W, 18);
    },
    // 昼の坂道。左は山腹の切り通しと台地、右の下に内之浦湾。アンテナが近い
    saka: function (x) {
      x.fillStyle = grad(x, 0, 160, [[0, '#4a86d8'], [1, '#bcdcf6']]); x.fillRect(0, 0, W, 160);
      for (var i = 0; i < 6; i++) { var cx0 = 40 + i * 80 + hash(i) * 30, cy0 = 30 + hash(i * 7) * 50; x.fillStyle = 'rgba(255,255,255,0.8)'; x.beginPath(); x.ellipse(cx0, cy0, 22, 6, 0, 0, PI * 2); x.ellipse(cx0 + 12, cy0 - 4, 12, 6, 0, 0, PI * 2); x.fill(); }
      sea(x, 150, 200, '#3a72b8', '#2a5a96', 'rgba(255,255,255,0.3)');
      x.fillStyle = '#5a8a5e'; x.beginPath(); x.moveTo(280, 200); x.quadraticCurveTo(350, 160, 480, 168); x.lineTo(480, 200); x.closePath(); x.fill();
      for (var k = 0; k < 14; k++) house(x, 300 + k * 12, 196 - (k % 3), 7, 4 + (k % 2) * 2, '#7a5a6a');
      mount(x, 0, 300, 40, 120, '#3a6644');
      terrace(x, 20, 140, 132, '#a0ae90'); terrace(x, 150, 270, 150, '#a0ae90'); terrace(x, 60, 180, 104, '#a0ae90');
      x.fillStyle = '#e6e2da'; x.fillRect(40, 122, 30, 10); x.fillRect(80, 126, 12, 6); x.fillRect(176, 140, 26, 10); x.fillRect(90, 96, 20, 8);
      dish(x, 226, 150, 1.6);
      // 道とガードレール・帝国の旗
      x.fillStyle = '#6a6e72'; x.fillRect(0, 200, W, 70); x.fillStyle = '#7e8286'; x.fillRect(0, 200, W, 3);
      x.fillStyle = '#d8dce0'; for (var j = 0; j < W; j += 24) x.fillRect(j, 206, 2, 12); x.fillRect(0, 208, W, 2); x.fillRect(0, 213, W, 2);
      [30, 170, 330, 450].forEach(function (b) { banner(x, b, 206, 30); });
      x.fillStyle = '#f0f0e0'; for (var m = 0; m < W; m += 46) x.fillRect(m, 250, 22, 2);
      x.fillStyle = 'rgba(0,0,0,0.15)'; x.fillRect(0, 256, W, 14);
    },
    // 夕方の発射場の台地。東の海の上に紅い月がのぼる。奥の台地に帝国の打ち上げ台
    dai: function (x) {
      x.fillStyle = grad(x, 0, 170, [[0, '#1c1440'], [0.55, '#5a2e66'], [1, '#e08a6a']]); x.fillRect(0, 0, W, 170);
      stars(x, 40, 90, 3, 0.3);
      sea(x, 166, 208, '#3a2a5a', '#1e1a3a', 'rgba(255,140,140,0.28)');
      mount(x, 0, 150, 96, 40, '#2a2a3e'); ridge(x, 176, 14, '#26243a', 4.2, 0, 480);
      terrace(x, 150, 330, 170, '#5a5a6a', '#7a7480'); terrace(x, 0, 140, 160, '#5a5a6a', '#7a7480');
      dish(x, 60, 160, 1.2, '#d8d0e0');
      gantry(x, 250, 170, 74, true);
      // 台地の床（コンクリート）
      x.fillStyle = '#5c5a66'; x.fillRect(0, 208, W, 62); x.fillStyle = '#76747e'; x.fillRect(0, 208, W, 3);
      x.fillStyle = '#d8b040'; for (var j = 10; j < W; j += 30) { x.fillRect(j, 214, 14, 2); }
      x.strokeStyle = 'rgba(255,255,255,0.18)'; x.lineWidth = 1; for (var k = 0; k < W; k += 60) { x.beginPath(); x.moveTo(k, 211); x.lineTo(k - 30, 270); x.stroke(); }
      [20, 460].forEach(function (b) { banner(x, b, 214, 34); });
      x.fillStyle = 'rgba(0,0,0,0.2)'; x.fillRect(0, 254, W, 16);
    },
    // 夜の発射台。紅い月は、東の海の低い所に大きく。打ち上げ筒は、場面ごとに動かすので、ここには描かない
    pad: function (x) {
      x.fillStyle = grad(x, 0, 180, [[0, '#06041a'], [0.7, '#1a1240'], [1, '#3a1a3a']]); x.fillRect(0, 0, W, 180);
      stars(x, 140, 170, 9, 0.45);
      sea(x, 168, 204, '#20183e', '#100c24', 'rgba(255,90,110,0.3)');
      ridge(x, 178, 10, '#140e24', 7.1, 0, 480);
      gantry(x, 226, 204, 120, true);
      // 発射台の床（鉄の格子）
      x.fillStyle = '#2a2632'; x.fillRect(0, 204, W, 66); x.fillStyle = '#4a4656'; x.fillRect(0, 204, W, 3);
      x.strokeStyle = 'rgba(160,150,190,0.22)'; x.lineWidth = 1; for (var j = 0; j < W; j += 12) { x.beginPath(); x.moveTo(j, 208); x.lineTo(j, 270); x.stroke(); } for (var k = 212; k < 270; k += 10) { x.beginPath(); x.moveTo(0, k); x.lineTo(W, k); x.stroke(); }
      x.fillStyle = '#d8b040'; x.fillRect(0, 230, W, 1);
      [16, 464].forEach(function (b) { banner(x, b, 210, 36); });
      x.fillStyle = 'rgba(0,0,0,0.25)'; x.fillRect(0, 254, W, 16);
    }
  };
  function bgOf(k) { if (!BG[k] && BUILD[k]) { var c = mk(W, H); BUILD[k](c.getContext('2d')); BG[k] = c; } return BG[k]; }

  // 紅い月（東の海の低い所。会話の帯にかくれないように）
  function redMoon(x, cx, cy, r, t, blue) {
    x.fillStyle = 'rgba(255,60,80,0.12)'; x.beginPath(); x.arc(cx, cy, r * 1.8, 0, PI * 2); x.fill();
    x.fillStyle = '#c8243a'; x.beginPath(); x.arc(cx, cy, r, 0, PI * 2); x.fill();
    x.fillStyle = 'rgba(255,140,140,0.35)'; x.beginPath(); x.arc(cx - r * 0.25, cy - r * 0.2, r * 0.7, 0, PI * 2); x.fill();
    x.fillStyle = 'rgba(90,10,30,0.4)'; [[0.3, 0.2, 0.18], [-0.35, 0.35, 0.12], [0.1, -0.4, 0.1]].forEach(function (q) { x.beginPath(); x.arc(cx + q[0] * r, cy + q[1] * r, q[2] * r, 0, PI * 2); x.fill(); });
    if (blue > 0) {      // 月のふちが青く光る（PV の予告と同じ絵）
      x.save(); x.globalCompositeOperation = 'lighter';
      x.strokeStyle = 'rgba(90,200,255,' + 0.35 * blue + ')'; x.lineWidth = 12; x.beginPath(); x.arc(cx, cy, r + 5, 0, PI * 2); x.stroke();
      x.strokeStyle = 'rgba(140,225,255,' + (0.75 * blue + 0.2 * blue * Math.sin(t * 0.12)) + ')'; x.lineWidth = 4; x.beginPath(); x.arc(cx, cy, r + 1.5, 0, PI * 2); x.stroke();
      x.strokeStyle = 'rgba(230,250,255,' + 0.7 * blue + ')'; x.lineWidth = 1.5; x.beginPath(); x.arc(cx, cy, r, 0, PI * 2); x.stroke();
      x.restore();
    }
  }
  // 帝国の打ち上げ筒（作り話。深紅と金の筒に、青い光の芯を入れた かご）
  function rocket(x, cx, by, s, t, core, fire) {
    x.save(); x.translate(cx, by); x.scale(s, s);
    if (fire) { for (var i = 0; i < 6; i++) { x.fillStyle = ['rgba(255,240,180,0.9)', 'rgba(255,160,80,0.8)', 'rgba(255,90,60,0.6)'][i % 3]; x.beginPath(); x.ellipse(0, 8 + i * 5 + Math.sin(t * 0.9 + i) * 2, 6 - i * 0.6, 8 + i * 2, 0, 0, PI * 2); x.fill(); } }
    x.fillStyle = '#5a1020'; x.fillRect(-7, -70, 14, 70); x.fillStyle = '#7a1a2c'; x.fillRect(-7, -70, 5, 70);
    x.fillStyle = '#d8a840'; x.fillRect(-8, -12, 16, 3); x.fillRect(-8, -52, 16, 2);
    x.fillStyle = '#3a0a16'; x.beginPath(); x.moveTo(-7, -4); x.lineTo(-14, 4); x.lineTo(-7, 0); x.closePath(); x.fill(); x.beginPath(); x.moveTo(7, -4); x.lineTo(14, 4); x.lineTo(7, 0); x.closePath(); x.fill();
    // 光の芯のかご
    x.fillStyle = '#2a0a14'; x.fillRect(-6, -46, 12, 18);
    if (core) { x.save(); x.globalCompositeOperation = 'lighter'; x.fillStyle = 'rgba(120,220,255,' + (0.7 + 0.3 * Math.sin(t * 0.2)) + ')'; x.beginPath(); x.arc(0, -37, 5, 0, PI * 2); x.fill(); x.fillStyle = 'rgba(160,240,255,0.3)'; x.beginPath(); x.arc(0, -37, 10, 0, PI * 2); x.fill(); x.restore(); }
    x.strokeStyle = '#d8a840'; x.lineWidth = 1; for (var j = -46; j <= -28; j += 6) { x.beginPath(); x.moveTo(-6, j); x.lineTo(6, j); x.stroke(); }
    x.fillStyle = '#d8a840'; x.beginPath(); x.moveTo(-7, -70); x.lineTo(0, -86); x.lineTo(7, -70); x.closePath(); x.fill();
    x.fillStyle = '#8a1428'; x.beginPath(); x.moveTo(-5, -70); x.lineTo(0, -82); x.lineTo(5, -70); x.closePath(); x.fill();
    x.restore();
  }
  // 横から見たマンタ（左が頭。face で向き）と、乗っている咲
  function mantaSide(F, x, y, t, face) {
    F.save(); F.translate(x, y); F.scale(-face * 1.6, 1.6);      // 横から見たマンタ（1.6 倍）
    var fl = Math.sin(t * 0.25) * 2.2;
    F.fillStyle = '#1c3a6a'; F.beginPath(); F.moveTo(-22, 1); F.quadraticCurveTo(-8, -6 - fl, 14, -2); F.quadraticCurveTo(20, 1, 13, 4); F.quadraticCurveTo(-2, 7, -22, 1); F.fill();
    F.fillStyle = '#d8ecff'; F.beginPath(); F.moveTo(-20, 2); F.quadraticCurveTo(-2, 7, 12, 4); F.lineTo(10, 3); F.quadraticCurveTo(-2, 5, -20, 2); F.fill();
    F.fillStyle = '#2a5a9a'; F.beginPath(); F.moveTo(-4, -3); F.quadraticCurveTo(4, -14 - fl * 2, 12, -10 - fl * 2); F.quadraticCurveTo(6, -4, 6, -2); F.closePath(); F.fill();
    F.strokeStyle = '#1c3a6a'; F.lineWidth = 1; F.beginPath(); F.moveTo(15, 2); F.quadraticCurveTo(26, 3 + fl, 36, fl * 1.4); F.stroke();
    F.fillStyle = '#bff6ff'; F.fillRect(-17, -1, 1.5, 1.5);
    F.restore();
    var D = window.REBELL_SAKI;
    if (D && D.frames && ready(IMG.saki)) { var f = D.frames.idle[0], k = 44 / f[3]; spr(F, IMG.saki, f, x + face * 4, y - 6, face, k); }      // 背に乗る咲
  }
  function spr(F, im, f, x, y, face, k, a) { if (!ready(im) || !f) return; F.save(); F.globalAlpha = a === undefined ? 1 : a; F.translate(x, y); F.scale(face * k, k); F.drawImage(im, f[0], f[1], f[2], f[3], -f[4], -f[5], f[2], f[3]); F.restore(); }
  function shadow(F, x, y, w, a) { F.fillStyle = 'rgba(10,6,30,' + (a || 0.32) + ')'; F.beginPath(); F.ellipse(x, y, w, w * 0.28, 0, 0, PI * 2); F.fill(); }

  // ================================================================ 人物の絵
  function at(a, i) { return a ? a[Math.max(0, Math.min(a.length - 1, i | 0))] : null; }
  function loop(a, t, sp) { return a ? a[(((t / (sp || 8)) | 0) % a.length + a.length) % a.length] : null; }
  function grp(S, name) { return S && S[name] && S[name].length ? S[name] : S ? (S.stance || S.idle) : null; }
  function fromSpec(S, e) { return at(grp(S, e[0]), e[1]); }
  // 技の絵（出だし・当たっている間・戻り）
  function mvFrame(S, f) {
    var m = f.mv, a = m.a, t = f.mvT;
    if (m.leap) { if (t < m.st) return fromSpec(S, a.s[0]); if (f.air) return fromSpec(S, a.a[f.vy < -2 ? 0 : f.vy < 1.5 ? Math.min(1, a.a.length - 1) : a.a.length - 1]); return fromSpec(S, at(a.r, (t - m.st) / 6) || a.r[0]); }
    if (t < m.st) return fromSpec(S, at(a.s, t / m.st * a.s.length));
    if (t < m.st + m.act) { var u = t - m.st; return fromSpec(S, m.hits || m.rush || a.a.length > 3 ? a.a[((u / 4) | 0) % a.a.length] : at(a.a, u / m.act * a.a.length)); }
    return fromSpec(S, at(a.r, (t - m.st - m.act) / Math.max(1, m.rec) * a.r.length));
  }
  function fighterFrame(S, f, t, look) {
    var noma = look === 'noma', kcap = look === 'kcap';
    if (f.st === 'move' && f.mv) return mvFrame(S, f);
    switch (f.st) {
      case 'walk': return loop(grp(S, 'walk'), f.walkDir < 0 ? -t : t, 6);
      case 'guard': return at(grp(S, 'guard'), noma ? 1 : kcap ? 1 : 2);
      case 'block': return at(grp(S, 'guard'), noma || kcap ? 1 : 3);
      case 'jump': if (noma) return at(grp(S, 'jump'), f.vy < -1 ? 1 : f.vy < 1.5 ? 2 : 3); return at(grp(S, 'jump'), f.vy < -3 ? 1 : f.vy < -0.5 ? 2 : f.vy < 2 ? 3 : 4);
      case 'land': return at(grp(S, 'land'), f.stT / 3);
      case 'hit': return at(grp(S, 'hurt'), f.stT < 6 ? 0 : 1);
      case 'stag': return noma ? at(grp(S, 'hurt'), 2) : kcap ? at(grp(S, 'hurtbig'), 1) : at(grp(S, 'hurtbig'), 1);
      case 'air': case 'kofly': return noma || kcap ? at(grp(S, 'knock'), f.vy < 0 ? 0 : 1) : at(grp(S, 'hurtbig'), f.vy < 0 ? 0 : 1);
      case 'down': case 'kodown': return kcap ? at(grp(S, 'defeat'), f.stT / 6) : noma ? at(grp(S, 'down'), f.stT / 6) : at(grp(S, 'down'), f.stT / 6);
      case 'getup': return kcap ? at(grp(S, 'kneel'), f.stT / 10) : at(grp(S, 'getup'), f.stT / 6);
      case 'fwd': return at(grp(S, 'dash'), 2);
      case 'back': return at(grp(S, noma ? 'walk' : 'dodge'), 0);
      case 'laugh': return loop(grp(S, 'laugh'), t, 7);
      case 'roar': return loop(grp(S, 'roar'), t, 7);
      case 'win': return noma ? loop(grp(S, 'win'), t, 10) : kcap ? at(grp(S, 'taunt'), 1) : at(grp(S, 'win'), f.stT / 8);
      case 'kneel': return noma ? at(grp(S, 'getup'), 0) : kcap ? at(grp(S, 'kneel'), 1) : at(grp(S, 'down'), 2);
    }
    var st = grp(S, 'stance'); if (noma) return loop(st, t, 12);
    return st.length > 2 ? st[1 + ((t >> 5) & 1)] : st[(t >> 4) % st.length];
  }
  // 兵の色（帝国騎士のシートの色あいだけ替える）
  var SOL = {};
  function recolor(f, col) {
    var M = SOL[col] || (SOL[col] = typeof WeakMap === 'function' ? new WeakMap() : null); if (!M) return f.c;
    var c = M.get(f); if (c) return c;
    c = mk(f.c.width, f.c.height); var q = c.getContext('2d'); q.drawImage(f.c, 0, 0);
    q.globalCompositeOperation = 'color'; q.fillStyle = col; q.fillRect(0, 0, c.width, c.height);
    q.globalCompositeOperation = 'destination-in'; q.drawImage(f.c, 0, 0); q.globalCompositeOperation = 'source-over';
    M.set(f, c); return c;
  }
  function putF(F, f, x, y, face, k, opt) {
    if (!f) return; opt = opt || {};
    var c = opt.white ? R.tinted(f, '#ffffff') : opt.col ? recolor(f, opt.col) : f.c;
    F.save(); if (opt.a !== undefined) F.globalAlpha = opt.a; F.translate(Math.round(x), Math.round(y)); F.scale(face * k, k); F.drawImage(c, -f.ox, -f.oy); F.restore();
    if (opt.glow) { F.save(); F.globalCompositeOperation = 'lighter'; F.globalAlpha = opt.glow; F.translate(Math.round(x), Math.round(y)); F.scale(face * k, k); F.drawImage(R.tinted(f, opt.glowCol || '#ff4ab0'), -f.ox, -f.oy); F.restore(); }
  }
  function lookOf(e) { return e.T ? e.T.look : 'noma'; }
  function drawFighter(F, f, t) {
    if (!f || f.out) return;
    var hero = f.side === 'p', look = hero ? 'hero' : lookOf(f), S = hero ? R.SPR[f.key] : look === 'noma' ? R.SPR.noma : R.SPR.kcap;
    if (!S) return;
    var fr = fighterFrame(S, f, t, look), k = hero ? 1 : f.T.k || 1;
    shadow(F, f.x, 239, f.air ? 10 : 14, f.air ? 0.2 : 0.34);
    var white = f.flash > 0 && (f.flash >> 1) % 2 === 0, blink = f.inv > 0 && (t >> 1) % 3 === 0 && f.st !== 'move';
    var opt = { white: white, a: blink ? 0.55 : 1 };
    if (!hero && look === 'kcap') opt.col = f.T.col;
    if (!hero && f.T.rage && !f.ko) { opt.glow = 0.16 + 0.08 * Math.sin(t * 0.2); }
    if (hero && f.mv && f.mv.cost) { opt.glow = 0.3; opt.glowCol = C.HB[f.key].col; }
    putF(F, fr, f.x, f.y, f.face, k, opt);
    // 予告（ガードできない技・肩突進）
    if (f.warn && f.mv && C.phase(f) === 's' && (t >> 2) % 2) {
      var hy = Math.round(f.y - f.h * k - 16), xx = Math.round(f.x);
      F.fillStyle = '#ff3048'; F.fillRect(xx - 1, hy, 3, 8); F.fillRect(xx - 1, hy + 10, 3, 3);
      F.strokeStyle = 'rgba(255,60,90,0.6)'; F.lineWidth = 1; F.beginPath(); F.arc(f.x, f.y - 40, 26 + (t % 10), 0, PI * 2); F.stroke();
    }
    if (!hero && f.st === 'guard') {
      F.save(); F.globalCompositeOperation = 'lighter'; F.globalAlpha = 0.45 + 0.2 * Math.sin(t * 0.5);
      for (var i = -4; i <= 4; i++) { F.fillStyle = i % 2 ? '#ffc0e4' : '#ffffff'; F.fillRect(Math.round(f.x + f.face * (16 - Math.abs(i))) - 1, Math.round(f.y - 30 + i * 5), 2, 4); }
      F.restore();
    }
    // 斬撃の弧（当たっている間）
    if (f.mv && f.mv.box && C.phase(f) === 'a' && !f.mv.throw) slashArc(F, f, t);
  }
  function slashArc(F, f, t) {
    var m = f.mv, b = C.atkBox(f, m.box), col = f.side === 'p' ? C.HB[f.key].col : f.T.look === 'noma' ? '#ff6ac0' : '#e0e8ff';
    var cx = b.x + b.w / 2, cy = b.y + b.h / 2, rx = b.w / 2 + 4, ry = b.h / 2 + 2, u = (f.mvT - m.st) / Math.max(1, m.act);
    F.save(); F.globalCompositeOperation = 'lighter';
    F.strokeStyle = col; F.globalAlpha = 0.75 * (1 - u * 0.5); F.lineWidth = m.big ? 3 : 2;
    F.beginPath(); F.ellipse(cx, cy, rx, ry, 0, f.face > 0 ? -1.3 : PI - 0.8 + u, f.face > 0 ? 0.8 - u : PI + 1.3); F.stroke();
    F.globalAlpha = 0.35; F.lineWidth = 1; F.strokeStyle = '#ffffff'; F.beginPath(); F.ellipse(cx, cy, rx - 3, ry - 2, 0, f.face > 0 ? -1.1 : PI - 0.6, f.face > 0 ? 0.6 : PI + 1.1); F.stroke();
    F.restore();
  }
  // ひなた（REBELL_HIBI）の小さな絵
  function hinaAt(F, x, y, grpName, t, face, a, sc) {
    var D = window.REBELL_HIBI; if (!D || !D.frames || !ready(IMG.hinata)) return;
    var A = D.frames[grpName] || D.frames.idle, f = A[((t / 10) | 0) % A.length], k = 62 * (sc || 1) / D.frames.idle[0][3];
    spr(F, IMG.hinata, f, x, y, face, k, a);
  }
  // 角崎卿（REBELL_KADO.battle。なめらかに縮めて描く）
  function kadoAt(F, x, y, grpName, i, face, a) {
    var D = window.REBELL_KADO; if (!D || !D.battle || !ready(IMG.kado)) return;
    var A = D.battle.frames[grpName] || D.battle.frames.idle, f = A[Math.max(0, Math.min(A.length - 1, i | 0))];
    F.save(); F.imageSmoothingEnabled = true; spr(F, IMG.kado, f, x, y, face, D.battle.k, a); F.restore();
  }

  // ================================================================ 場面（背景の上の動くもの）
  function sceneProps(F, Z, t) {
    var bg = Z.bg, sev = Z.sev || {}, talk = Z.st === 'talk' || Z.st === 'done';
    if (bg === 'dai') {
      redMoon(F, 400, 150, 15, t, 0);
      rocket(F, 250, 170, 0.6, t, true, false);
    }
    if (bg === 'pad') {
      var launched = sev.launch ? Z.sceneT - sev.launch : -1, moonT = sev.moon ? Z.sceneT - sev.moon : -1;
      var blue = moonT >= 0 ? Math.min(1, moonT / 40) : 0;
      redMoon(F, 404, 138, 30, t, blue);
      // カウントダウンの板（勝負の間と、会話の間）
      countBoard(F, Z, t, launched);
      if (launched < 0) rocket(F, 226, 204, 1.25, t, true, false);
      else {
        // 打ち上げ: 少し上がってから、東の海の月へ向かって弧を描く（作り話。帯にかくれないよう低い弧）
        var u = Math.min(1, launched / 200), px, py, s;
        if (u < 0.25) { var v = u / 0.25; px = 226; py = 204 - v * 40; s = 1.25; }
        else { var w2 = (u - 0.25) / 0.75; px = 226 + (404 - 226) * w2; py = 164 - Math.sin(w2 * PI) * 30 + (138 - 164) * w2; s = 1.25 * (1 - w2 * 0.85); }
        if (u < 1) {
          F.save(); F.globalCompositeOperation = 'lighter'; F.strokeStyle = 'rgba(140,220,255,0.55)'; F.lineWidth = 2; F.beginPath(); F.moveTo(226, 200);
          for (var q = 0; q <= 20; q++) { var uu = u * q / 20, xx, yy; if (uu < 0.25) { xx = 226; yy = 204 - uu / 0.25 * 40; } else { var ww = (uu - 0.25) / 0.75; xx = 226 + 178 * ww; yy = 164 - Math.sin(ww * PI) * 30 - 26 * ww; } F.lineTo(xx, yy); }
          F.stroke(); F.restore();
          rocket(F, px, py, s, t, true, true);
          if (launched < 60) { for (var i = 0; i < 6; i++) { F.fillStyle = 'rgba(220,220,230,' + (0.5 - launched / 140) + ')'; F.beginPath(); F.arc(226 + (i - 2.5) * 14, 206 - (launched % 20), 10 + launched * 0.3, 0, PI * 2); F.fill(); } }
        } else if (launched < 260) {      // とどいた瞬間だけ、月が白く光る
          var ga = 0.8 * (1 - (launched - 200) / 60);
          F.save(); F.globalCompositeOperation = 'lighter'; F.fillStyle = 'rgba(170,230,255,' + ga + ')'; F.beginPath(); F.arc(404, 138, 34 + (launched - 200) * 0.4, 0, PI * 2); F.fill(); F.restore();
        }
      }
      // 投光器の光
      F.save(); F.globalCompositeOperation = 'lighter'; F.fillStyle = 'rgba(255,240,200,0.05)';
      [[40, 204], [440, 204]].forEach(function (s0, n) { var a = Math.sin(t * 0.01 + n) * 0.3; F.beginPath(); F.moveTo(s0[0], s0[1]); F.lineTo(s0[0] + Math.sin(a) * 200 - 40, 0); F.lineTo(s0[0] + Math.sin(a) * 200 + 40, 0); F.closePath(); F.fill(); });
      F.restore();
    }
    if (bg === 'minato') {
      // 丘の上に降りた飛空艇（帝国の）
      airship(F, 150 + Math.sin(t * 0.01) * 2, 112, 0.45, t);
    }
  }
  function countBoard(F, Z, t, launched) {
    var B = C.BT[Z.bi], show = (Z.st !== 'talk' && Z.st !== 'done' && B && B.count) || (Z.sev && Z.sev.count && launched < 0);
    if (!show) return;
    var sec = Z.st === 'talk' || Z.st === 'done' ? (Z.scene === 'uchinoura_end' ? Math.max(0, 9 - Math.floor((Z.sceneT - (Z.sev.count || 0)) / 60)) : 120) : Math.ceil(Z.time / 60);
    var s = 'T-' + Math.floor(sec / 60) + ':' + ('0' + (sec % 60)).slice(-2);
    F.fillStyle = '#100810'; F.fillRect(246, 142, 44, 13); F.strokeStyle = '#8a1428'; F.lineWidth = 1; F.strokeRect(246.5, 142.5, 43, 12);
    F.fillStyle = sec <= 30 && (t >> 3) % 2 ? '#ffffff' : '#ff5a6a'; F.font = '9px monospace'; F.textAlign = 'center'; F.fillText(s, 268, 152); F.textAlign = 'left';
  }
  function airship(F, X, Y, s, t) {
    F.save(); F.translate(X, Y); F.scale(s, s);
    F.fillStyle = '#3a2232'; F.beginPath(); F.ellipse(0, 0, 60, 14, 0, 0, PI * 2); F.fill();
    F.fillStyle = '#5a2a3a'; F.beginPath(); F.ellipse(-6, -3, 50, 8, 0, 0, PI * 2); F.fill();
    F.fillStyle = '#2a1824'; F.fillRect(-20, 10, 40, 9); F.fillStyle = '#ffd84a'; for (var i = 0; i < 5; i++) F.fillRect(-16 + i * 8, 13, 3, 2);
    F.fillStyle = '#8a1428'; F.fillRect(40, -12, 14, 10); F.fillStyle = '#e0b040'; F.fillRect(45, -9, 4, 4);
    F.fillStyle = 'rgba(255,200,120,' + (0.5 + 0.3 * Math.sin(t * 0.2)) + ')'; F.fillRect(-64, -2, 4, 4);
    F.restore();
  }

  // 会話の間の人物（場面ごとの立ち位置。私の解釈）
  function talkCast(F, Z, t) {
    var sc = Z.scene, sev = Z.sev || {}, S = R.SPR, tense = !!(sev.patrol || sev.noma || sev.roar) && sc !== 'uchinoura_end';
    var hs = function (who, x, face) {
      var A = S[who]; if (!A) return;
      var f = tense ? (A.stance.length > 2 ? A.stance[1 + ((t >> 5) & 1)] : A.stance[0]) : loop(A.idle, t + (who === 'aoi' ? 9 : 0), 16);
      if (sc === 'uchinoura_end' && sev.moon) f = at(A.surprise || A.idle, 1);
      shadow(F, x, 239, 12); putF(F, f, x, 238, face, 1);
    };
    var hX = 0;
    // 咲とマンタ（はじめの場面は、マンタで港に降りてくる）
    var arrive = sc === 'uchinoura' ? Math.min(1, Z.sceneT / 90) : 1;
    var chase = sev.chase ? Z.sceneT - sev.chase : -1;
    if (chase >= 0 && chase < 160) { var u = chase / 160; mantaSide(F, 70 + u * 330, 214 - Math.sin(u * PI) * 70 - u * 40, t, 1); }
    else mantaSide(F, 52 + hX, 214 - (1 - arrive) * 60 + Math.sin(t * 0.05) * 2, t, 1);
    hinaAt(F, 88 + hX, 238, tense ? 'stance' : 'idle', t, 1);
    hs('aoi', 122 + hX, 1); hs('kurenai', 156 + hX, 1);
    // 相手
    var e = Z.e;
    if (sc === 'uchinoura' && sev.patrol) { var f1 = fighterFrame(S.kcap, { st: 'idle', stT: 0 }, t, 'kcap'); putF(F, f1, 350, 238, -1, 1, { col: C.ET.heisi.col }); putF(F, f1, 392, 238, -1, 1, { col: C.ET.heisi.col, a: 0.85 }); }
    if (sc === 'uchinoura_mid1' && sev.patrol) { var f2 = fighterFrame(S.kcap, { st: 'idle', stT: 0 }, t, 'kcap'); putF(F, f2, 350, 238, -1, C.ET.heichou.k, { col: C.ET.heichou.col }); }
    if ((sc === 'uchinoura_boss' && sev.noma) || sc === 'uchinoura_rage' || sc === 'uchinoura_end') {
      var N = S.noma, nf, nx = 352, glow = 0;
      if (sc === 'uchinoura_boss') { var nt = Z.sceneT - sev.noma; nx = 352 + Math.max(0, 40 - nt) * 2; nf = nt < 20 ? loop(N.walk, t, 6) : sev.count ? loop(N.stance, t, 12) : loop(N.laugh, t, 7); }
      else if (sc === 'uchinoura_rage') { nf = sev.roar ? loop(N.roar, t, 7) : loop(N.stance, t, 12); glow = sev.roar ? 0.25 : 0; }
      else nf = at(N.getup, 0);      // 勝ったあと: ひざをついたまま
      if (N) { shadow(F, nx, 239, 16); putF(F, nf, nx, 238, -1, C.ET.noma.k, glow ? { glow: glow } : {}); }
    }
    // 角崎卿（花びらの中から）
    if (sc === 'uchinoura_end' && sev.petals) {
      var pt = Z.sceneT - sev.petals, ex = sev.exit ? Z.sceneT - sev.exit : -1, a = ex >= 0 ? Math.max(0, 1 - ex / 50) : Math.min(1, pt / 40);
      petals(F, 410, 200, t, ex >= 0 ? 1 + ex / 20 : Math.max(0, 1 - pt / 80));
      if (a > 0) { shadow(F, 410, 239, 12, 0.3 * a); kadoAt(F, 410, 238, ex >= 0 ? 'exit' : pt < 40 ? 'bow' : sev.kpoem ? 'chant' : 'idle', ex >= 0 ? ex / 12 : pt < 40 ? pt / 10 : (t / 12) % 4, -1, a); }
      if (ex >= 0) petals(F, 410, 200, t, 1);
    }
  }
  function petals(F, x, y, t, a) {
    if (a <= 0) return; F.save(); F.globalAlpha = Math.min(1, a);
    for (var i = 0; i < 26; i++) { var s = hash(i * 17), r = 10 + s * 40, an = t * 0.03 + i; F.fillStyle = i % 3 ? '#f0a8d8' : '#c8a0ff'; F.fillRect(Math.round(x + Math.cos(an) * r), Math.round(y - 20 + Math.sin(an * 1.3) * r * 0.6), 2, 1); }
    F.restore();
  }

  // ================================================================ 戦いの場
  function arenaCast(F, Z, t) {
    var p = C.hero(), q = C.partner(), e = Z.e;
    // うしろの仲間（左のはし）: ひなた・咲・休んでいる方
    // うしろ（岸の奥）で見守る: 休んでいる方・ひなた・マンタの咲。少し小さく、うすく
    if (q && q.out && !Z.sup) { var Sq = R.SPR[q.key]; if (Sq) putF(F, q.ko ? at(Sq.down, 2) : loop(Sq.idle, t, 16), 14, 226, 1, 0.72, { a: 0.8 }); }
    hinaAt(F, 34, 226, Z.asCd.hinata <= 0 && (t >> 5) % 4 === 0 ? 'senbu2' : 'idle', t, 1, 0.8, 0.72);
    if (!Z.proj.some(function (q2) { return q2.k === 'manta'; })) mantaSide(F, 30, 172 + Math.sin(t * 0.05) * 2, t, 1);
    // 霧・波・試験管・マンタ
    Z.mists.forEach(function (m) {
      var a = Math.min(1, m.t / 10, (m.T - m.t) / 30);
      for (var i = 0; i < 7; i++) { F.fillStyle = 'rgba(255,110,190,' + (0.18 * a) + ')'; F.beginPath(); F.ellipse(m.x + (i - 3) * 7 + Math.sin(t * 0.07 + i) * 3, 230 - (i % 3) * 3, 10, 7, 0, 0, PI * 2); F.fill(); }
    });
    Z.proj.forEach(function (q2) {
      if (q2.k === 'shock') { F.save(); F.globalCompositeOperation = 'lighter'; F.fillStyle = 'rgba(255,100,190,0.7)'; F.beginPath(); F.moveTo(q2.x - 8, 238); F.lineTo(q2.x, 238 - 18 - Math.sin(t * 0.6) * 3); F.lineTo(q2.x + 8, 238); F.closePath(); F.fill(); F.restore(); }
      if (q2.k === 'vial') { F.save(); F.translate(q2.x, q2.y - 4); F.rotate(q2.spin); F.fillStyle = '#e8f0ff'; F.fillRect(-2, -4, 4, 7); F.fillStyle = '#ff5ab8'; F.fillRect(-2, 0, 4, 3); F.restore(); }
      if (q2.k === 'manta') mantaSide(F, q2.x, q2.y, t, q2.vx > 0 ? 1 : -1);
    });
    // 二人（相手を先に、守り手が手前でもよいように、動いている方を手前に）
    if (Z.sup) drawFighter(F, e, t);      // 交錯の間は、二人を別に描く
    else if (p && p.mv) { drawFighter(F, e, t); drawFighter(F, p, t); } else { drawFighter(F, p, t); drawFighter(F, e, t); }
    // 交錯（二人で斬りこむ）
    if (Z.sup) {
      var S2 = Z.sup, ex = e.x, sp = S2.t;
      F.save(); F.globalCompositeOperation = 'lighter'; F.fillStyle = 'rgba(255,255,255,' + (0.05 + 0.05 * Math.sin(sp * 0.5)) + ')'; F.fillRect(0, 0, W, H); F.restore();
      ['kurenai', 'aoi'].forEach(function (k, n) {
        var A = R.SPR[k]; if (!A) return;
        var ph = Math.floor((sp - 20) / 10), mine = (ph % 2 === 0) === (n === 0), side = (ph + n) % 2 ? 1 : -1, x = ex + side * (mine ? 22 : 60), fr = mine ? loop(A[k === 'kurenai' ? 'senpu' : 'renjin'], sp, 3) : loop(A.dash, sp, 4);
        if (sp < 20) { x = S2.x0 - S2.face * n * 20 + (ex - S2.x0) * sp / 20 * 0.7; fr = at(A.dash, 2); }
        putF(F, fr, x, 238, sp < 20 ? S2.face : -side, 1, { glow: 0.3, glowCol: C.HB[k].col });
      });
      if (sp >= 20) { F.save(); F.globalCompositeOperation = 'lighter'; F.strokeStyle = (Math.floor(sp / 5) % 2) ? '#ff4fb0' : '#37e6ff'; F.lineWidth = 2; F.beginPath(); var a0 = sp * 0.7; F.moveTo(ex + Math.cos(a0) * 40, 198 + Math.sin(a0) * 30); F.lineTo(ex - Math.cos(a0) * 40, 198 - Math.sin(a0) * 30); F.stroke(); F.restore(); }
    }
  }
  function fxDraw(F, Z, t) {
    Z.fx.forEach(function (q) {
      var u = q.t / q.T;
      if (q.k === 'spark') { F.fillStyle = q.c || '#ffffff'; F.globalAlpha = 1 - u; F.fillRect(Math.round(q.x), Math.round(q.y), 2, 2); F.globalAlpha = 1; }
      else if (q.k === 'just') { F.save(); F.globalCompositeOperation = 'lighter'; F.strokeStyle = 'rgba(190,246,255,' + (1 - u) + ')'; F.lineWidth = 2; F.beginPath(); F.arc(q.x, q.y, 10 + u * 30, 0, PI * 2); F.stroke(); F.restore(); }
      else if (q.k === 'flashSp') { F.save(); F.globalCompositeOperation = 'lighter'; F.strokeStyle = q.c; F.globalAlpha = 1 - u; F.lineWidth = 3; F.beginPath(); F.arc(q.x, q.y, 8 + u * 50, 0, PI * 2); F.stroke(); F.restore(); }
      else if (q.k === 'enter') { F.save(); F.globalCompositeOperation = 'lighter'; F.fillStyle = q.c; F.globalAlpha = (1 - u) * 0.6; F.fillRect(q.x - 2, 160 + u * 30, 4, 78 - u * 30); F.restore(); }
      else if (q.k === 'leave') { var A = R.SPR[q.who]; if (A) putF(F, at(A.jump, 2), q.x - q.face * u * 70, 238 - Math.sin(u * PI) * 50, q.face, 1, { a: 1 - u }); }
      else if (q.k === 'eye') { for (var i = 0; i < 10; i++) { var an = i / 10 * PI * 2 + u * 4; F.fillStyle = i % 2 ? '#ffe46a' : '#ffffff'; F.globalAlpha = 1 - u; F.fillRect(Math.round(q.x + Math.cos(an) * (10 + u * 26)), Math.round(q.y + Math.sin(an) * (10 + u * 26)), 2, 2); } F.globalAlpha = 1; }
    });
  }

  // ================================================================ HUD（1920x1080）
  function bar(g2, x, y, w, h, v, c1, c2, rv, rtl) {
    g2.fillStyle = 'rgba(10,6,30,0.85)'; g2.fillRect(x - 3, y - 3, w + 6, h + 6);
    var vw = Math.round(w * clamp(v, 0, 1)), rw = Math.round(w * clamp(rv || 0, 0, 1));
    if (rw > 0) { g2.fillStyle = 'rgba(200,40,70,0.7)'; g2.fillRect(rtl ? x + w - vw - rw : x + vw, y, rw, h); }
    var gr = g2.createLinearGradient(x, 0, x + w, 0); gr.addColorStop(0, c1); gr.addColorStop(1, c2 || c1); g2.fillStyle = gr; g2.fillRect(rtl ? x + w - vw : x, y, vw, h);
    g2.fillStyle = 'rgba(255,255,255,0.25)'; g2.fillRect(rtl ? x + w - vw : x, y, vw, Math.max(2, h * 0.3));
    g2.strokeStyle = 'rgba(255,255,255,0.85)'; g2.lineWidth = 2; g2.strokeRect(x - 1, y - 1, w + 2, h + 2);
  }
  function box(g2, x, y, w, h, line, a) { g2.fillStyle = 'rgba(16,10,44,' + (a || 0.82) + ')'; g2.fillRect(x, y, w, h); g2.strokeStyle = line || '#bff6ff'; g2.lineWidth = 3; g2.strokeRect(x, y, w, h); }
  function faceBox(g2, who, x, y, w, h, mood) {
    var U = R.UI;
    g2.fillStyle = '#1a1030'; g2.fillRect(x, y, w, h);
    if ((who === 'kurenai' || who === 'aoi') && U.drawFace && U.drawFace(g2, who, mood || 'normal', 'hud', x, y, w, h)) return;
    var im = FACE[who];
    if (ready(im)) { var sw = im.naturalWidth * 0.8, sh = sw * h / w; g2.drawImage(im, (im.naturalWidth - sw) / 2, Math.max(0, (im.naturalHeight - sh) * 0.3), sw, Math.min(sh, im.naturalHeight), x, y, w, h); return; }
    U.T(g2, NM[who] || '?', x + w / 2, y + h * 0.66, Math.round(h * 0.5), COL[who] || '#ffffff', 'center', U.font, '#120a30', 4);
  }
  function foeFace(g2, e, x, y, w, h) {
    var U = R.UI;
    g2.fillStyle = '#1a1030'; g2.fillRect(x, y, w, h);
    if (e.T.look === 'noma') {
      var im = R.IMG.nomaIcons, D = window.REBELL_NOMA, i = e.ko || e.st === 'hit' || e.st === 'stag' ? 2 : e.st === 'laugh' ? 3 : e.T.rage ? 1 : 0;
      if (ready(im) && D && D.iconSize) { g2.drawImage(im, i * D.iconSize[0], 0, D.iconSize[0], D.iconSize[1], x, y, w, h); return; }
    }
    // 兵: 帝国の紋（深紅に金）
    g2.fillStyle = '#5a1020'; g2.fillRect(x + 8, y + 8, w - 16, h - 16); g2.fillStyle = '#e0b040';
    g2.beginPath(); g2.moveTo(x + w / 2, y + 16); g2.lineTo(x + w - 20, y + h / 2); g2.lineTo(x + w / 2, y + h - 16); g2.lineTo(x + 20, y + h / 2); g2.closePath(); g2.fill();
    g2.fillStyle = e.T.col; g2.fillRect(x + w / 2 - 6, y + h / 2 - 6, 12, 12);
  }
  function keyRows() {
    if (I.touchOn) return [['歩く・ガード', '◀ ▶（相手と逆でガード）'], ['弱 ・ 強', '弱 ・ 強'], ['投げ', '近くで ▶ ＋ 強'], ['必殺技', '▼ ＋ 強（ゲージ 1 本）'], ['対空', '▲ ＋ 強'], ['跳ぶ ・ ステップ', '跳ぶ ・ ステップ'], ['交代 ・ 援護 ・ 交錯', '交代 ・ 援護 ・ 交錯']];
    if (I.usePad) return [['歩く・ガード', '十字 ← →（相手と逆でガード）'], ['弱 ・ 強', 'X ・ Y'], ['投げ', '近くで → ＋ Y'], ['必殺技', '↓ ＋ Y（ゲージ 1 本）'], ['対空', '↑ ＋ Y'], ['跳ぶ ・ ステップ', 'A ・ B'], ['交代 ・ 援護 ・ 交錯', 'LB ・ LT ・ LB＋RB']];
    return [['歩く・ガード', '← →（相手と逆でガード）'], ['弱 ・ 強', 'J ・ K'], ['投げ', '近くで → ＋ K'], ['必殺技', '↓ ＋ K（ゲージ 1 本）'], ['対空', '↑ ＋ K'], ['跳ぶ ・ ステップ', 'Space ・ L'], ['交代 ・ 援護 ・ 交錯', 'Q ・ U ・ F']];
  }
  function hud(g2) {
    var U = R.UI, Z = C.z(); if (!Z) return;
    if (G.state !== 'shoot' || Z.st === 'talk' || Z.st === 'done') return;
    var t = Z.t, p = C.hero(), q = C.partner(), e = Z.e, B = C.BT[Z.bi];
    if (!p || !e) return;
    // 左上: 二人
    var mood = p.ko ? 'sad' : p.hp < p.max * 0.3 || p.st === 'hit' ? 'damage' : Z.st === 'win' ? 'joy' : 'normal';
    box(g2, 16, 14, 150, 104, C.HB[p.key].col); faceBox(g2, p.key, 22, 20, 138, 92, mood);
    U.T(g2, p.n, 186, 52, 34, C.HB[p.key].col, 'left', U.MIN || U.font, '#120a30', 5);
    bar(g2, 260, 30, 560, 30, p.hp / p.max, '#ffe46a', '#ff8a4a', p.rec / p.max);
    if (q) {
      faceBox(g2, q.key, 186, 70, 60, 42, q.ko ? 'sad' : 'normal'); if (q.ko) { g2.fillStyle = 'rgba(0,0,0,0.5)'; g2.fillRect(186, 70, 60, 42); }
      bar(g2, 260, 84, 300, 14, q.hp / q.max, '#9a9ab8', '#c8c8e0', q.rec / q.max);
      var sw = q.ko ? 'たおれている' : Z.swCd > 0 ? '交代まで ' + Math.ceil(Z.swCd / 60) : '交代できる';
      U.T(g2, sw, 580, 98, 20, q.ko ? '#ff9ab0' : Z.swCd > 0 ? '#9a9ab8' : '#9affc8', 'left', U.font, '#120a30', 3);
    }
    // 右上: 相手
    box(g2, 1754, 14, 150, 104, e.T.boss ? '#ff8ad0' : '#bff6ff'); foeFace(g2, e, 1760, 20, 138, 92);
    U.T(g2, e.n, 1734, 102, 34, e.T.boss ? '#ff8ad0' : '#ffffff', 'right', U.MIN || U.font, '#120a30', 5);
    bar(g2, 1100, 30, 600, 30, e.hp / e.max, '#ff5a8a', '#ff9ad0', 0, true);
    U.T(g2, B.sub, 1100, 98, 20, '#bff6ff', 'left', U.font, '#120a30', 3);
    // まん中: のこり時間（最後は打ち上げのカウントダウン）
    var sec = Math.ceil(Z.time / 60);
    if (B.count) {
      box(g2, 846, 10, 228, 104, '#ff5a6a');
      U.T(g2, '打ち上げまで', 960, 42, 22, '#ffc0c8', 'center', U.font, '#120a30', 3);
      U.T(g2, 'T-' + Math.floor(sec / 60) + ':' + ('0' + (sec % 60)).slice(-2), 960, 98, 50, sec <= 30 && (t >> 4) % 2 ? '#ffffff' : '#ff5a6a', 'center', U.font, '#120a30', 6);
    } else {
      box(g2, 890, 10, 140, 104, '#ffd84a');
      U.T(g2, String(sec), 960, 92, 64, sec <= 10 && (t >> 4) % 2 ? '#ff5a6a' : '#ffffff', 'center', U.font, '#120a30', 7);
    }
    // 左下: ゲージ
    var bars = Math.floor(Z.meter / 100);
    U.T(g2, 'ゲージ', 40, 1000, 22, '#ffe98a', 'left', U.font, '#120a30', 3);
    for (var i = 0; i < 3; i++) { var v = clamp((Z.meter - i * 100) / 100, 0, 1); g2.fillStyle = 'rgba(10,6,30,0.85)'; g2.fillRect(126 + i * 156, 980, 150, 26); g2.fillStyle = v >= 1 ? (bars >= 3 && (t >> 3) % 2 ? '#ffffff' : '#ffd84a') : '#8a7a3a'; g2.fillRect(126 + i * 156, 980, Math.round(150 * v), 26); g2.strokeStyle = '#ffffff'; g2.lineWidth = 2; g2.strokeRect(125 + i * 156, 979, 152, 28); }
    var tc = I.touchOn, pd = I.usePad;
    U.T(g2, '必殺技 ' + (tc ? '▼＋強' : pd ? '↓＋Y' : '↓＋K'), 128, 1046, 22, bars >= 1 ? '#ffffff' : '#6a6a8a', 'left', U.font, '#120a30', 3);
    U.T(g2, '紅蒼交錯 ' + (tc ? '交錯' : pd ? 'LB＋RB' : 'F'), 400, 1046, 22, bars >= 3 && !q.ko ? '#ff9ad0' : '#6a6a8a', 'left', U.font, '#120a30', 3);
    // 右下: 援護（咲・ひなた）
    ['saki', 'hinata'].forEach(function (k, n) {
      var x = 1560 + n * 170, y = 952, cd = Z.asCd[k], T = k === 'saki' ? 900 : 1200;
      box(g2, x, y, 150, 104, Z.asNext === k && cd <= 0 ? '#ffffff' : COL[k]); faceBox(g2, k, x + 6, y + 6, 138, 92, '');
      if (cd > 0) { g2.fillStyle = 'rgba(6,2,20,0.7)'; g2.fillRect(x + 6, y + 6, 138, Math.round(92 * cd / T)); U.T(g2, String(Math.ceil(cd / 60)), x + 75, y + 70, 40, '#ffffff', 'center', U.font, '#120a30', 5); }
    });
    U.T(g2, '援護 ' + (I.touchOn ? '援護' : I.usePad ? 'LT' : 'U'), 1890, 940, 22, '#bff6ff', 'right', U.font, '#120a30', 3);
    // コンボ
    if (Z.combo >= 2 && Z.st === 'fight') { U.T(g2, Z.combo + ' HIT', 60, 340, 64, '#ffd84a', 'left', U.MIN || U.font, '#120a30', 8); U.T(g2, 'COMBO', 64, 378, 24, '#ffffff', 'left', U.font, '#120a30', 4); }
    // 星砂の目: 相手の次の技
    if (Z.eye > 0 && e.next && e.T.moves[e.next] && !e.ko) {
      var nm = e.T.moves[e.next].name || { thrust: '突き', bash: '盾うち', combo: '連撃', moon: '大振り', senpu: '回転斬り', leap: '跳び斬り', combo3: '三連打' }[e.next] || e.next;
      box(g2, e.x * 4 - 130, (e.y - e.h * (e.T.k || 1)) * 4 - 120, 260, 56, '#ffe46a', 0.75); U.T(g2, '次: ' + nm, e.x * 4, (e.y - e.h * (e.T.k || 1)) * 4 - 80, 28, '#ffe46a', 'center', U.font, '#120a30', 4);
    }
    // はじめの勝負だけ: 操作の一覧
    if (Z.bi === 0 && (Z.st === 'intro' || Z.st === 'fight')) {
      var kr = keyRows(); box(g2, 16, 134, 520, 44 + kr.length * 34, '#bff6ff', 0.7);
      U.T(g2, '操作', 32, 166, 24, '#bff6ff', 'left', U.font, '#120a30', 4);
      kr.forEach(function (r2, n) { var yy = 202 + n * 34; U.T(g2, r2[0], 36, yy, 21, '#ffffff', 'left', U.font, '#120a30', 4); U.T(g2, r2[1], 524, yy, 21, '#ffe98a', 'right', U.font, '#120a30', 4); });
    }
    // ふき出し
    if (Z.speech) {
      var Sp = Z.speech; g2.globalAlpha = Math.min(1, Sp.t / 12); box(g2, 560, 130, 800, 96, COL[Sp.who] || '#ffffff');
      faceBox(g2, Sp.who, 572, 138, 104, 80, '');
      U.T(g2, NM[Sp.who] || '', 694, 166, 26, COL[Sp.who] || '#ffffff', 'left', U.MIN || U.font, '#120a30', 5);
      U.T(g2, Sp.text, 694, 206, Sp.text.length > 24 ? 24 : 28, '#ffffff', 'left', U.font, '#120a30', 5); g2.globalAlpha = 1;
    }
    Z.pops.forEach(function (q2) { var up = (q2.T - q2.t) * 1.6; g2.globalAlpha = Math.min(1, q2.t / 12); U.T(g2, q2.s, q2.x * 4, q2.y * 4 - up, q2.big ? 54 : 40, q2.c, 'center', U.font, '#120a30', 7); g2.globalAlpha = 1; });
    if (Z.banner) {
      var B2 = Z.banner, u2 = 1 - B2.t / B2.T, a2 = Math.min(1, B2.t / 20, u2 * 8), sl = (1 - Math.min(1, u2 * 6)) * 300;
      g2.globalAlpha = a2; g2.fillStyle = 'rgba(10,4,24,0.6)'; g2.fillRect(0, 380, 1920, 130); g2.fillStyle = B2.c; g2.fillRect(0, 380, 1920, 4); g2.fillRect(0, 506, 1920, 4);
      U.T(g2, B2.s, 960 + sl, 466, 72, B2.c, 'center', U.MIN || U.font, '#120a30', 10); if (B2.sub) U.T(g2, B2.sub, 960 - sl, 498, 24, '#ffffff', 'center', U.SERIF || U.font, '#120a30', 4); g2.globalAlpha = 1;
    }
    if (Z.st === 'lost' || (Z.st === 'over' && Z.stT > 60) || (Z.st === 'late' && Z.stT > 60)) { g2.fillStyle = 'rgba(10,4,24,' + Math.min(0.55, (Z.stT - 60) / 80) + ')'; g2.fillRect(0, 0, 1920, 1080); }
    if (Z.paused && !R.drawPauseMenu) { g2.fillStyle = 'rgba(6,2,20,0.6)'; g2.fillRect(0, 0, 1920, 1080); U.T(g2, 'PAUSE', 960, 520, 90, '#ffffff', 'center', U.font, '#3a1470', 10); }
  }

  // ================================================================ 入口
  R.UchinouraDraw = {
    setup: setup,
    draw: function (F, SCALE) {
      if (!C) setup();
      var Z = C.z(); if (!Z) return; Zr = Z;
      var t = Z.t + Z.idleT;
      var ox = Z.shake > 0.5 ? Math.round((Math.random() - 0.5) * Z.shake) : 0, oy = Z.shake > 0.5 ? Math.round((Math.random() - 0.5) * Z.shake) : 0;
      F.setTransform(1, 0, 0, 1, 0, 0); F.globalAlpha = 1; F.globalCompositeOperation = 'source-over'; F.imageSmoothingEnabled = false;
      var bgc = bgOf(Z.bg); if (bgc) F.drawImage(bgc, ox * SCALE, oy * SCALE, W * SCALE, H * SCALE);
      F.save(); F.setTransform(SCALE, 0, 0, SCALE, ox * SCALE, oy * SCALE); F.imageSmoothingEnabled = false;
      sceneProps(F, Z, t);
      if (Z.st === 'talk' || Z.st === 'done') talkCast(F, Z, t);
      else if (Z.e) { arenaCast(F, Z, t); fxDraw(F, Z, t); }
      if (Z.flash > 0) { F.fillStyle = 'rgba(255,255,255,' + Z.flash + ')'; F.fillRect(-8, -8, W + 16, H + 16); }
      F.restore(); F.setTransform(1, 0, 0, 1, 0, 0);
    },
    hud: function (g2) { if (!C) setup(); var Z = C.z(); if (Z) { Zr = Z; hud(g2); } }
  };
})();

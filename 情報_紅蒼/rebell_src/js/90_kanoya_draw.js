// 第5章 第4話（鹿屋）の絵: R.KanoyaDraw。動きは 90_kanoya.js（R.Kanoya）。
//   背景は 480x270 の粗い画面に描いて広げる。人物は細かい解像度で（紅・蒼のドット絵、ひなた・咲のシート、帝国騎士のシートの色を変えた兵。隊長はシートの色のまま）。
//   猟犬・刈り取りの機兵・灯・横から見たマンタ・飛空艇・背景は、すべてコードで描く（新しい画像ファイルは使わない）。HUD は 1920x1080。
//   名所の絵は、出典で確かめたことだけを形にした（細部の形・色・配置は私の解釈で、写しではない）:
//   ・荒平天神: 砂の参道が、海に突き出た小高い岩場へつづく・岩場の上に社・対岸に開聞岳（市・県観光連盟）。鳥居は出典で確かめられなかったので描かない。
//   ・輝北の丘: 標高 550m の高台・眼下の錦江湾に桜島・宇宙をイメージした天文台（輝北天球館。4 階にドーム）（市・県観光連盟・観光協会）。
//   ・かのやばら園: 広い敷地いっぱいのばら・霧島ヶ丘公園のとなり（市）。花の数・品種は描き分けない（出典で数が食いちがうため）。
//   ・吾平山上陵: 玉砂利の参道・そばを流れる姶良川・鳥居（県観光連盟）・岩屋の陵（市・県）。杉並木は出典が無いので、木は種類を決めずに描く。
//   ・帝国の飛行場は作り話（実在の基地の歴史にはふれない。ユーザーの答え）。
(function () {
  'use strict';
  var R = window.REBELL, G = R.game, I = R.input, clamp = R.clamp || function (v, a, b) { return v < a ? a : v > b ? b : v; };
  var PI = Math.PI, W = 480, H = 270;
  var C = null, cv = null, g = null, BG = {}, IMG = {}, FACE = {}, KK = {}, Zr = null;
  var COL = { kurenai: '#ff4fb0', aoi: '#37e6ff', hinata: '#ffd84a', saki: '#7ad8ff', hakobi: '#ff7a8e' };
  var NM = { kurenai: '紅', aoi: '蒼', hinata: 'ひなた', saki: '咲', hakobi: '隊長' };
  function mk(w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
  function hash(n) { n = (n | 0) * 374761393; n = (n ^ (n >>> 13)) * 1274126177; n = n ^ (n >>> 16); return ((n >>> 0) % 10007) / 10007; }
  function load(src) { if (!src) return null; var im = new Image(); im.src = src; return im; }
  function ready(im) { return !!(im && im.complete && im.naturalWidth); }
  function setup() {
    if (C) return; C = R.Kanoya.core;
    cv = mk(W, H); g = cv.getContext('2d');
    var HB = window.REBELL_HIBI, SK = window.REBELL_SAKI, HK = window.REBELL_HAKOBI;
    if (HB) { IMG.hinata = load(HB.img); if (HB.pics) { FACE.hinata = load(HB.pics.grin || HB.pics.smile); FACE.hinata_h = load(HB.pics.fluster || HB.pics.cry); } }
    if (SK) { IMG.saki = load(SK.img); if (SK.pics) { FACE.saki = load(SK.pics.normal); FACE.saki_h = load(SK.pics.trouble || SK.pics.surprise); } }
    if (HK && HK.pics) { FACE.hakobi = load(HK.pics.normal); }
  }

  // ================================================================ 背景の部品（粗い画面）
  function grad(x, y0, y1, st) { var gr = x.createLinearGradient(0, y0, 0, y1); st.forEach(function (s) { gr.addColorStop(s[0], s[1]); }); return gr; }
  function ridge(x, base, amp, col, seed, x0, x1) {
    x0 = x0 || 0; x1 = x1 === undefined ? W : x1;
    x.fillStyle = col; x.beginPath(); x.moveTo(x0, H);
    for (var i = x0; i <= x1; i += 3) x.lineTo(i, base - amp * (0.55 + 0.25 * Math.sin(i * 0.011 + seed) + 0.2 * Math.sin(i * 0.034 + seed * 3)));
    x.lineTo(x1, H); x.closePath(); x.fill();
  }
  function blob(x, cx, cy, r, col, n, s, sq) {
    x.fillStyle = col; x.beginPath();
    for (var i = 0; i <= n; i++) { var a = i / n * PI * 2, rr = r * (0.8 + 0.32 * hash(s * 31 + i * 7)); var px = cx + Math.cos(a) * rr, py = cy + Math.sin(a) * rr * (sq || 0.8); if (i) x.lineTo(px, py); else x.moveTo(px, py); }
    x.closePath(); x.fill();
  }
  function cone(x, cx, base, w, h, col) { x.fillStyle = col; x.beginPath(); x.moveTo(cx - w, base); x.quadraticCurveTo(cx - w * 0.35, base - h * 0.55, cx - 3, base - h); x.lineTo(cx + 3, base - h); x.quadraticCurveTo(cx + w * 0.35, base - h * 0.55, cx + w, base); x.closePath(); x.fill(); }
  function sakurajima(x, cx, base, s, col, col2) {      // 桜島（海に浮かぶ、峰の並んだ山）
    x.fillStyle = col; x.beginPath(); x.moveTo(cx - 46 * s, base);
    x.quadraticCurveTo(cx - 26 * s, base - 8 * s, cx - 12 * s, base - 19 * s); x.lineTo(cx - 6 * s, base - 22 * s); x.lineTo(cx, base - 19 * s); x.lineTo(cx + 7 * s, base - 24 * s); x.lineTo(cx + 13 * s, base - 20 * s);
    x.quadraticCurveTo(cx + 28 * s, base - 9 * s, cx + 50 * s, base); x.closePath(); x.fill();
    if (col2) { x.fillStyle = col2; x.fillRect(cx - 40 * s, base - 1, 86 * s, 1); }
  }
  function stars(x, n, y1, seed, dim) {
    for (var i = 0; i < n; i++) { var sx = hash(i * 13 + seed) * W, sy = hash(i * 29 + seed + 7) * y1, b = hash(i * 7 + seed + 3); x.fillStyle = 'rgba(255,255,255,' + ((dim || 0.25) + b * 0.6) + ')'; x.fillRect(sx | 0, sy | 0, b > 0.85 ? 2 : 1, b > 0.85 ? 2 : 1); }
  }
  function roseBush(x, X, Y, r, seed, cols) {
    blob(x, X, Y, r, '#2a5a2a', 9, seed); blob(x, X - r * 0.2, Y - r * 0.25, r * 0.75, '#3a7a34', 8, seed + 3);
    for (var i = 0; i < Math.max(3, r * 1.4); i++) { var a = hash(seed * 7 + i) * PI * 2, d = hash(seed * 11 + i) * r * 0.85; x.fillStyle = cols[(hash(seed + i * 5) * cols.length) | 0]; x.fillRect(Math.round(X + Math.cos(a) * d), Math.round(Y + Math.sin(a) * d * 0.7), 2, 2); }
  }
  function banner(x, X, Y, h) {      // 帝国の旗（深紅に、金の紋）
    x.fillStyle = '#3a3038'; x.fillRect(X, Y - h, 1, h);
    x.fillStyle = '#7a1428'; x.fillRect(X + 1, Y - h + 1, 9, 14); x.fillStyle = '#5a0c1c'; x.fillRect(X + 1, Y - h + 13, 9, 2);
    x.fillStyle = '#e8c060'; x.fillRect(X + 4, Y - h + 5, 3, 3); x.fillRect(X + 5, Y - h + 4, 1, 5);
  }

  // ================================================================ 背景（動かない所。いちど描いて取っておく）
  var BUILD = {
    // 荒平天神の浜（夕方）。錦江湾・対岸の開聞岳・砂の参道・岩場の上の社
    //   会話のあいだは、画面の上 4 割を顔の帯がおおう。話に出る物（社・開聞岳）は、その下（y 112 より下）に見えるように置く
    arahira: function (x) {
      x.fillStyle = grad(x, 0, 128, [[0, '#2e2462'], [0.45, '#8e4e80'], [0.8, '#e8865e'], [1, '#ffcc8a']]); x.fillRect(0, 0, W, 129);
      var sx = 330, sy = 116, sg = x.createRadialGradient(sx, sy, 0, sx, sy, 70); sg.addColorStop(0, 'rgba(255,244,210,0.95)'); sg.addColorStop(0.25, 'rgba(255,200,140,0.5)'); sg.addColorStop(1, 'rgba(255,150,90,0)');
      x.fillStyle = sg; x.fillRect(sx - 80, sy - 80, 160, 160); x.fillStyle = '#fff2c8'; x.beginPath(); x.arc(sx, sy, 8, 0, PI * 2); x.fill();
      for (var i = 0; i < 7; i++) { x.fillStyle = 'rgba(255,190,170,0.45)'; x.fillRect((i * 83 + 20) % W, 24 + (i % 3) * 16, 50 + (i % 2) * 34, 2); x.fillRect((i * 83 + 34) % W, 26 + (i % 3) * 16, 32, 1); }
      ridge(x, 127, 4, '#7a4a72', 2.1);
      cone(x, 112, 128, 22, 17, '#6a4068');      // 対岸の開聞岳
      ridge(x, 129, 2, '#5e3a62', 4.6);
      x.fillStyle = grad(x, 128, 156, [[0, '#a06a88'], [0.5, '#6a5a92'], [1, '#3e4c86']]); x.fillRect(0, 128, W, 28);
      for (i = 0; i < 12; i++) { x.fillStyle = 'rgba(255,220,170,' + (0.5 - i * 0.035) + ')'; x.fillRect(sx - 6 - hash(i) * 10, 130 + i * 2, 12 + hash(i + 9) * 18, 1); }
      // 海に突き出た岩場と、上の社（拝殿へは急な石段）
      blob(x, 216, 146, 22, '#3a3040', 12, 4, 0.7); blob(x, 220, 136, 15, '#4a3e4e', 11, 5, 0.9); blob(x, 217, 128, 10, '#54485a', 9, 6, 0.9);
      blob(x, 204, 126, 6, '#2e4a34', 8, 7); blob(x, 230, 124, 5, '#2e4a34', 8, 8); blob(x, 234, 132, 4, '#36563a', 8, 9);
      x.fillStyle = '#c8b8a0'; x.fillRect(211, 121, 14, 1);      // 社の土台
      x.fillStyle = '#3a2228'; x.fillRect(213, 114, 10, 7); x.fillStyle = '#ffd890'; x.fillRect(217, 116, 2, 3);      // 社（灯りのともる戸口）
      x.fillStyle = '#6a3a2a'; x.beginPath(); x.moveTo(209, 115); x.lineTo(218, 109); x.lineTo(227, 115); x.closePath(); x.fill();
      x.fillStyle = '#8a4a34'; x.fillRect(209, 114, 18, 1);
      x.fillStyle = '#d8c8a8'; for (i = 0; i < 8; i++) x.fillRect(224 + i, 122 + i * 3, 2, 1);      // 急な石段
      x.strokeStyle = 'rgba(230,210,170,0.7)'; x.lineWidth = 1; x.beginPath(); x.moveTo(227, 121); x.lineTo(234, 144); x.stroke();      // 手すりのロープ
      // 浜（砂）と、岩場へつづく砂の参道
      x.fillStyle = grad(x, 152, 270, [[0, '#c8a888'], [0.2, '#dcbc94'], [1, '#a88866']]);
      x.beginPath(); x.moveTo(0, 156); x.quadraticCurveTo(160, 150, 300, 156); x.quadraticCurveTo(400, 160, W, 154); x.lineTo(W, H); x.lineTo(0, H); x.closePath(); x.fill();
      x.fillStyle = '#d8bc94'; x.beginPath(); x.moveTo(194, 156); x.lineTo(206, 148); x.lineTo(232, 148); x.lineTo(254, 156); x.closePath(); x.fill();
      x.fillStyle = 'rgba(120,100,140,0.35)'; x.fillRect(0, 156, W, 3);
      for (i = 0; i < 90; i++) { x.fillStyle = hash(i * 3) > 0.5 ? 'rgba(255,240,210,0.4)' : 'rgba(120,90,70,0.3)'; x.fillRect((hash(i * 5) * W) | 0, (160 + hash(i * 7) * 106) | 0, 2, 1); }
    },
    // 輝北の丘（夜）。高台から見おろす錦江湾と桜島・遠くの町と飛行場の灯・天文台のドーム
    kihoku: function (x) {
      x.fillStyle = grad(x, 0, 140, [[0, '#04051a'], [0.6, '#10163a'], [1, '#26285a']]); x.fillRect(0, 0, W, 141);
      x.save(); x.translate(240, 64); x.rotate(-0.42); var mw = x.createLinearGradient(0, -22, 0, 22); mw.addColorStop(0, 'rgba(180,170,255,0)'); mw.addColorStop(0.5, 'rgba(200,190,255,0.16)'); mw.addColorStop(1, 'rgba(180,170,255,0)'); x.fillStyle = mw; x.fillRect(-320, -22, 640, 44); x.restore();
      stars(x, 420, 136, 11, 0.15);
      x.fillStyle = '#121c44'; x.fillRect(0, 130, W, 14);      // 眼下の湾
      for (var j = 0; j < 30; j++) { x.fillStyle = 'rgba(200,210,255,' + (0.15 + hash(j * 13) * 0.25) + ')'; x.fillRect((hash(j * 11) * 300) | 0, (132 + hash(j * 17) * 10) | 0, 2, 1); }      // 湾に映る星あかり
      sakurajima(x, 150, 138, 0.85, '#2a2e56', 'rgba(170,190,250,0.6)');
      ridge(x, 134, 4, '#141a34', 5.2, 250, W);
      for (var i = 0; i < 60; i++) { x.fillStyle = hash(i * 9) > 0.7 ? 'rgba(255,230,150,0.9)' : 'rgba(255,200,120,0.55)'; x.fillRect((300 + hash(i * 4) * 180) | 0, (132 + hash(i * 6) * 8) | 0, 1, 1); }
      for (i = 0; i < 16; i++) { x.fillStyle = 'rgba(170,220,255,0.85)'; x.fillRect(8 + i * 6, 140, 1, 1); }      // 遠くの飛行場の灯の列
      // 丘（手前）
      x.fillStyle = grad(x, 140, 270, [[0, '#1e3030'], [1, '#0c1818']]); x.beginPath(); x.moveTo(0, 148); x.quadraticCurveTo(120, 140, 250, 145); x.quadraticCurveTo(380, 150, W, 142); x.lineTo(W, H); x.lineTo(0, H); x.closePath(); x.fill();
      for (i = 0; i < 140; i++) { x.fillStyle = hash(i * 3 + 1) > 0.5 ? 'rgba(80,120,100,0.5)' : 'rgba(20,40,40,0.6)'; x.fillRect((hash(i * 5 + 2) * W) | 0, (150 + hash(i * 7 + 3) * 118) | 0, 1, 2); }
      // 天文台（宇宙をイメージした建物の上に、白いドーム）。敵と仲間のあいだの奥
      x.fillStyle = '#4a5068'; x.fillRect(240, 124, 36, 22); x.fillStyle = '#5a6280'; x.fillRect(244, 119, 28, 6); x.fillStyle = '#3a4058'; x.fillRect(240, 133, 36, 2);
      x.fillStyle = '#c8ccdc'; x.beginPath(); x.arc(258, 119, 10, PI, 0); x.fill(); x.fillStyle = '#9aa0b8'; x.fillRect(256, 109, 4, 10);
      x.fillStyle = 'rgba(255,230,160,0.8)'; for (i = 0; i < 3; i++) x.fillRect(245 + i * 10, 128, 4, 3);
      x.fillStyle = '#2a3048'; x.fillRect(228, 145, 60, 3);
    },
    // かのやばら園（朝）。広い敷地いっぱいのばら・アーチ・遠くの山なみ。奥に帝国の陣
    bara: function (x) {
      x.fillStyle = grad(x, 0, 116, [[0, '#7ab8f0'], [0.6, '#c4e2ff'], [1, '#fff0d8']]); x.fillRect(0, 0, W, 117);
      for (var i = 0; i < 5; i++) blob(x, 40 + i * 104, 26 + (i % 2) * 14, 12 + (i % 3) * 4, 'rgba(255,255,255,0.75)', 10, 20 + i, 0.45);
      ridge(x, 108, 12, '#8aa0b8', 1.7); ridge(x, 114, 7, '#6a8a8a', 3.3);
      x.fillStyle = grad(x, 112, 270, [[0, '#6aa058'], [1, '#3e7a38']]); x.fillRect(0, 112, W, H - 112);
      var CO = ['#e8304a', '#ff7aa8', '#fff2f2', '#ffd24a', '#ff8a3a', '#c84ac8', '#f0f0ff'];
      for (var r = 0; r < 4; r++) for (i = 0; i < 26; i++) roseBush(x, (i * 19 + r * 9) % (W + 20) - 6, 118 + r * 7, 5 + r, r * 100 + i, CO);
      // アーチ
      [[30, 132], [446, 132]].forEach(function (a, n) { x.strokeStyle = '#e8e8f0'; x.lineWidth = 2; x.beginPath(); x.arc(a[0], a[1], 16, PI, 0); x.stroke(); x.fillStyle = '#e8e8f0'; x.fillRect(a[0] - 17, a[1], 2, 14); x.fillRect(a[0] + 15, a[1], 2, 14); for (var k = 0; k < 18; k++) { var aa = PI + k / 17 * PI; blob(x, a[0] + Math.cos(aa) * 16, a[1] + Math.sin(aa) * 16, 2.4, '#2e6a2a', 6, n * 50 + k); x.fillStyle = CO[(k + n) % 3]; x.fillRect(Math.round(a[0] + Math.cos(aa) * 16), Math.round(a[1] + Math.sin(aa) * 16), 2, 2); } });
      // 帝国の陣（奥）
      banner(x, 70, 140, 26); banner(x, 150, 138, 26); x.fillStyle = '#5a1420'; x.beginPath(); x.moveTo(94, 140); x.lineTo(110, 124); x.lineTo(126, 140); x.closePath(); x.fill(); x.fillStyle = '#3a0c16'; x.fillRect(106, 132, 8, 8);
      // 歩く所（砂利の道）と、手前の花壇
      x.fillStyle = '#d8c8a0'; x.beginPath(); x.moveTo(0, 146); x.lineTo(W, 142); x.lineTo(W, 210); x.lineTo(0, 212); x.closePath(); x.fill();
      for (i = 0; i < 160; i++) { x.fillStyle = hash(i * 7) > 0.5 ? 'rgba(160,140,110,0.5)' : 'rgba(255,250,230,0.5)'; x.fillRect((hash(i * 3) * W) | 0, (146 + hash(i * 5) * 64) | 0, 1, 1); }
      for (i = 0; i < 24; i++) roseBush(x, i * 21 + 4, 222 + (i % 2) * 6, 9, 900 + i, CO);
    },
    // 帝国の飛行場（夕方。作り話）。格納庫・滑走路・照明の塔（つないだ飛空艇は、毎コマ描く方で、格納庫の前のまん中に）
    field: function (x) {
      x.fillStyle = grad(x, 0, 126, [[0, '#2a1a4a'], [0.5, '#7a3a5a'], [0.85, '#e0704a'], [1, '#ffb070']]); x.fillRect(0, 0, W, 127);
      for (var i = 0; i < 6; i++) { x.fillStyle = 'rgba(60,30,60,0.5)'; x.fillRect((i * 97) % W, 34 + (i % 3) * 20, 80, 3); }
      ridge(x, 118, 16, '#3a2240', 0.9); ridge(x, 124, 8, '#2a1830', 2.7);
      // 格納庫
      [[0, 60], [360, 120]].forEach(function (hg) { var X0 = hg[0], w = hg[1]; x.fillStyle = '#3a3a48'; x.fillRect(X0, 96, w, 34); x.fillStyle = '#4a4a5a'; x.beginPath(); x.ellipse(X0 + w / 2, 98, w / 2, 14, 0, PI, 0); x.fill(); x.fillStyle = '#7a1428'; x.fillRect(X0, 110, w, 3); x.fillStyle = '#1e1e28'; x.fillRect(X0 + w * 0.25, 114, w * 0.5, 16); for (var k = 0; k < w; k += 8) { x.fillStyle = 'rgba(255,255,255,0.08)'; x.fillRect(X0 + k, 96, 1, 34); } });
      // 照明の塔
      [[96, 130], [330, 130]].forEach(function (p) { x.fillStyle = '#2a2a34'; x.fillRect(p[0], p[1] - 50, 2, 50); x.fillRect(p[0] - 4, p[1] - 52, 10, 4); x.fillStyle = '#fff4c8'; x.fillRect(p[0] - 3, p[1] - 51, 8, 2); });
      banner(x, 160, 130, 22); banner(x, 300, 130, 22);
      // 滑走路
      x.fillStyle = grad(x, 128, 270, [[0, '#4a4650'], [1, '#2e2c34']]); x.fillRect(0, 128, W, H - 128);
      x.fillStyle = '#ffd040'; x.fillRect(0, 150, W, 1); x.fillRect(0, 222, W, 1);
      for (i = 0; i < 12; i++) { x.fillStyle = 'rgba(240,240,250,0.7)'; x.fillRect(i * 44 + 6, 186, 22, 2); }
      for (i = 0; i < 70; i++) { x.fillStyle = 'rgba(255,255,255,0.06)'; x.fillRect((hash(i * 3) * W) | 0, (132 + hash(i * 5) * 136) | 0, 6, 1); }
      x.fillStyle = '#5a5664'; x.fillRect(196, 146, 70, 4); x.fillStyle = '#7a7684'; x.fillRect(200, 145, 62, 1);      // 飛空艇の乗り場
    },
    // 吾平（夜明け前）。玉砂利の参道・そばの川・鳥居（参道の先の鳥居は、会話の帯の下に見えるように）
    aira: function (x) {
      x.fillStyle = grad(x, 0, 132, [[0, '#121838'], [0.6, '#3a4878'], [1, '#a88aa0']]); x.fillRect(0, 0, W, 133);
      stars(x, 60, 70, 77, 0.1);
      // 奥の森と山
      ridge(x, 126, 26, '#1c2a34', 6.1); ridge(x, 132, 14, '#16222a', 1.4);
      for (var i = 0; i < 26; i++) { var tx = i * 19 + (i % 3) * 4, th = 70 + hash(i) * 40; if (tx > 214 && tx < 266) continue; x.fillStyle = '#1a242a'; x.fillRect(tx, 132 - th, 3, th + 40); blob(x, tx + 1, 132 - th, 12 + hash(i + 5) * 6, i % 2 ? '#1e3030' : '#22363a', 9, 200 + i, 1.2); }
      // 参道（奥へ細くなる）と、左の川
      x.fillStyle = grad(x, 132, 270, [[0, '#1e2a2e'], [1, '#14201e']]); x.fillRect(0, 132, W, H - 132);
      x.fillStyle = '#8a8a88'; x.beginPath(); x.moveTo(228, 134); x.lineTo(252, 134); x.lineTo(470, 270); x.lineTo(150, 270); x.closePath(); x.fill();
      for (i = 0; i < 220; i++) { var yy = 136 + hash(i * 5) * 134, k2 = (yy - 134) / 136; x.fillStyle = hash(i * 3) > 0.5 ? 'rgba(220,220,214,0.6)' : 'rgba(90,90,96,0.5)'; x.fillRect((240 - 12 - 78 * k2 + hash(i * 9) * (24 + 244 * k2)) | 0, yy | 0, 1, 1); }
      x.fillStyle = '#2a5a7a'; x.beginPath(); x.moveTo(170, 134); x.lineTo(196, 134); x.lineTo(90, 270); x.lineTo(0, 270); x.lineTo(0, 248); x.closePath(); x.fill();
      // 鳥居（参道の先）
      x.fillStyle = '#d8d0c0'; x.fillRect(231, 116, 2, 20); x.fillRect(247, 116, 2, 20); x.fillRect(227, 115, 26, 2); x.fillRect(229, 120, 22, 1); x.fillRect(239, 117, 2, 3);
      x.fillStyle = 'rgba(255,220,200,0.25)'; x.fillRect(0, 130, W, 3);
    }
  };
  function bgOf(k) { if (!BG[k] && BUILD[k]) { var c = mk(W, H); BUILD[k](c.getContext('2d')); BG[k] = c; } return BG[k]; }

  // ================================================================ 飛空艇（光の芯を積んだ帝国の船）
  function airship(x, X, Y, s, t, glow) {
    x.save(); x.translate(X, Y); x.scale(s, s);
    x.fillStyle = '#4a3a44'; x.beginPath(); x.ellipse(0, 0, 40, 11, 0, 0, PI * 2); x.fill();
    x.fillStyle = '#6a5260'; x.beginPath(); x.ellipse(-2, -3, 36, 6, 0, 0, PI * 2); x.fill();
    x.fillStyle = '#7a1428'; for (var i = -30; i <= 30; i += 10) x.fillRect(i, -10, 2, 20);
    x.fillStyle = '#3a2a34'; x.beginPath(); x.moveTo(34, -2); x.lineTo(48, -12); x.lineTo(46, 0); x.lineTo(48, 12); x.lineTo(34, 2); x.closePath(); x.fill();
    x.fillStyle = '#2a2026'; x.fillRect(-14, 10, 26, 7); x.fillStyle = '#ffd890'; for (i = 0; i < 4; i++) x.fillRect(-11 + i * 6, 12, 3, 2);
    if (glow) { var gr = x.createRadialGradient(0, 18, 0, 0, 18, 12); gr.addColorStop(0, 'rgba(190,246,255,0.95)'); gr.addColorStop(1, 'rgba(100,200,255,0)'); x.fillStyle = gr; x.fillRect(-12, 6, 24, 24); }
    x.fillStyle = (t >> 3) % 2 ? '#ff3a4a' : '#7a1a24'; x.fillRect(-40, -1, 2, 2);
    x.restore();
  }

  // ================================================================ 毎コマ描く背景（動く所）
  function scene(Z, t) {
    var bg = (Z.scene === 'kanoya_end' && Z.sev.aira) ? 'aira' : Z.bg, i, ev, u;
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
    var B = bgOf(bg); if (B) g.drawImage(B, 0, 0); else { g.fillStyle = '#202030'; g.fillRect(0, 0, W, H); }
    if (bg === 'arahira') {
      for (i = 0; i < 18; i++) { var wx = ((i * 53 + t * 0.2) % (W + 40)) - 20; g.fillStyle = 'rgba(255,230,210,0.35)'; g.fillRect(wx | 0, 132 + (i % 6) * 4, 10 + (i % 3) * 6, 1); }
      g.fillStyle = 'rgba(255,255,255,0.55)'; for (i = 0; i < W; i += 5) g.fillRect(i, Math.round(155 + Math.sin(i * 0.08 + t * 0.05) * 1.2), 3, 1);
      for (i = 0; i < 2; i++) { var bx = ((t * 0.3 + i * 200) % (W + 60)) - 30, by = 50 + i * 12 + Math.sin(t * 0.03 + i) * 3; g.fillStyle = '#3a2440'; g.fillRect(bx | 0, by | 0, 2, 1); g.fillRect((bx + 2) | 0, (by - 1) | 0, 2, 1); g.fillRect((bx - 2) | 0, (by - 1) | 0, 2, 1); }
    } else if (bg === 'kihoku') {
      for (i = 0; i < 40; i++) { var k = (t * 0.02 + hash(i * 17) * 10) % 1; if (k > 0.15) continue; g.fillStyle = 'rgba(255,255,240,' + (1 - k / 0.15) + ')'; g.fillRect((hash(i * 23) * W) | 0, (hash(i * 31) * 118) | 0, 2, 2); }
      var ss = t % 420; if (ss < 24) { var s0 = (((t / 420) | 0) * 97) % 300 + 60; g.strokeStyle = 'rgba(255,255,255,' + (1 - ss / 24) + ')'; g.lineWidth = 1; g.beginPath(); g.moveTo(s0 + ss * 3, 20 + ss * 1.2); g.lineTo(s0 + ss * 3 - 14, 20 + ss * 1.2 - 6); g.stroke(); }
      g.fillStyle = (t >> 4) % 2 ? '#ff3a4a' : '#5a1018'; g.fillRect(30, 139, 1, 1); g.fillRect(90, 139, 1, 1);
      if (Z.scene === 'kanoya_mid1' && (ev = Z.sev.airship)) { u = clamp((Z.sceneT - ev) / 420, 0, 1); airship(g, 470 - u * 420, 60 + u * 76, 0.5 - u * 0.36, t, true); }
    } else if (bg === 'bara') {
      for (i = 0; i < 26; i++) { var px = ((hash(i * 7) * W + t * (0.3 + hash(i) * 0.3)) % (W + 20)) - 10, py = ((hash(i * 11) * H + t * (0.25 + hash(i * 3) * 0.2)) % H); g.fillStyle = i % 3 ? '#ff7aa8' : '#ffe0ea'; g.fillRect(px | 0, py | 0, 2, 1); }
    } else if (bg === 'field') {
      var up = 0, gx = 0;
      if (Z.scene === 'kanoya_end' && (ev = Z.sev.launch)) { u = clamp((Z.sceneT - ev) / 420, 0, 1); up = u * u; gx = u * 330; }      // 低い所を右へ横切ってから、上がっていく（会話の帯の下で見えるように）
      if (!(Z.scene === 'kanoya_end' && Z.sev.launch && up >= 1)) {
        g.strokeStyle = 'rgba(60,50,60,' + (1 - up) + ')'; g.lineWidth = 1; g.beginPath(); g.moveTo(204, 131); g.lineTo(208, 146); g.moveTo(256, 131); g.lineTo(252, 146); g.stroke();
        airship(g, 230 + gx, 121 - up * 64, 0.9 - up * 0.35, t, true);
      }
      g.save(); g.globalCompositeOperation = 'lighter'; [[97, 80], [331, 80]].forEach(function (p, n) { var a = Math.sin(t * 0.01 + n * 2) * 0.3; g.fillStyle = 'rgba(255,240,190,0.07)'; g.beginPath(); g.moveTo(p[0], p[1]); g.lineTo(p[0] - 40 + a * 60, 200); g.lineTo(p[0] + 30 + a * 60, 200); g.closePath(); g.fill(); }); g.restore();
    } else if (bg === 'aira') {
      g.fillStyle = 'rgba(200,210,230,0.12)'; for (i = 0; i < 5; i++) g.fillRect(((t * 0.15 + i * 120) % (W + 160)) - 160, 128 + i * 9, 160, 5);
      g.fillStyle = 'rgba(200,240,255,0.4)'; for (i = 0; i < 10; i++) { var ry = 138 + i * 13, rx = 174 - (ry - 134) * 0.68 + ((t * 0.4 + i * 9) % 14); g.fillRect(rx | 0, ry, 6, 1); }
    }
  }

  // ================================================================ 人物
  function at(a, i) { return a ? a[Math.max(0, Math.min(a.length - 1, i | 0))] : null; }
  function loop(a, t, sp) { return a ? a[((t / (sp || 8)) | 0) % a.length] : null; }
  function prog(a, A, from, len) { return a ? at(a, (A.t - from) / Math.max(1, len) * a.length) : null; }
  function sg(who, grp) { var S = R.SPR[who]; if (!S) return null; return S[grp] && S[grp].length ? S[grp] : S.idle; }
  function kg(grp) { var S = R.SPR.kcap; if (!S) return null; return S[grp] && S[grp].length ? S[grp] : S.idle; }
  function hb(grp) { var D = window.REBELL_HIBI; if (!D || !D.frames) return null; return D.frames[grp] && D.frames[grp].length ? D.frames[grp] : D.frames.idle; }
  function heroK(who) { if (KK[who]) return KK[who]; var f = R.SPR[who] && R.SPR[who].idle && R.SPR[who].idle[0]; return (KK[who] = f && f.h ? 46 / f.h : 0.5); }
  function talking() { return G.state === 'talk'; }
  function tense() { var e = Zr.sev || {}; return talking() && (Zr.scene === 'kanoya_boss' || ((e.patrol || e.scouts || e.mech) && Zr.scene !== 'kanoya_end')); }      // 会話の中で、敵が来たあとは構える
  function mineP(u) { var A = Zr.anim; return A && A.kind === 'p' && (A.u === u || (A.sk === 'cross' && (u.key === 'kurenai' || u.key === 'aoi'))) ? A : null; }
  function mineE(e) { var A = Zr.anim; return A && A.kind === 'e' && A.u === e ? A : null; }
  function heroFrame(u, t) {
    var who = u.key, A = mineP(u), h0;
    if (u.down) return at(sg(who, 'down'), 99);
    if (A) {
      h0 = A.hits[0] || 18;
      switch (A.sk === 'cross' ? 'cross' : A.S.anim) {
        case 'atk': case 'combo': case 'spin': case 'thrust':
          if (A.t < h0 - 10) return loop(sg(who, 'dash'), t, 4);
          return prog(sg(who, A.S.anim), A, h0 - 10, A.hits[A.hits.length - 1] - h0 + 22);
        case 'cross': return A.t < 20 ? loop(sg(who, 'dash'), t, 4) : prog(sg(who, who === 'kurenai' ? 'senpu' : 'iai'), A, 20, 40);
        case 'gem': return prog(sg(who, 'gem'), A, 0, 30);
        case 'stance': return prog(sg(who, 'stance'), A, 0, 20);
        case 'guard': return prog(sg(who, 'guard'), A, 0, 16);
        case 'potion': return loop(sg(who, 'joy'), t, 8);
      }
    }
    if (u.hurtT > 0) return at(sg(who, 'hurt'), 0);
    if (u.pose === 'win') return at(sg(who, 'win'), u.poseT / 8);
    if (u.guard) return at(sg(who, 'guard'), 99);
    if (talking() && !tense()) return loop(sg(who, 'idle'), t, 16);
    var S = sg(who, 'stance'); return S.length > 2 ? S[1 + ((t >> 5) & 1)] : S[(t >> 4) % S.length];
  }
  function hinaFrame(u, t) {
    var A = mineP(u), h0;
    if (u.down) return at(hb('hurt'), 99);
    if (A) {
      h0 = A.hits[0] || 18;
      switch (A.S.anim) {
        case 'kick': return A.t < h0 - 8 ? loop(hb('dash'), t, 4) : prog(hb('kick'), A, h0 - 8, 20);
        case 'eye': return prog(hb('stance'), A, 0, 16);
        case 'heal': return loop(hb('senbu2'), t, 6);
        case 'dance': return loop(hb('senbu'), t, 5);
        case 'guard': return prog(hb('guard'), A, 0, 14);
        case 'potion': return at(hb('victory'), 0);
      }
    }
    if (u.hurtT > 0) return at(hb('hurt'), 0);
    if (u.pose === 'win') return loop(hb('victory'), u.poseT, 10);
    if (u.guard) return at(hb('guard'), 2);
    return loop(hb(talking() && !tense() ? 'idle' : 'stance'), t, talking() && !tense() ? 16 : 20);
  }
  function spr(F, im, f, x, y, face, k, a) { if (!ready(im) || !f) return; F.save(); F.globalAlpha = a === undefined ? 1 : a; F.translate(x, y); F.scale(face * k, k); F.drawImage(im, f[0], f[1], f[2], f[3], -f[4], -f[5], f[2], f[3]); F.restore(); }
  function shadow(F, x, y, w) { F.fillStyle = 'rgba(10,10,30,0.3)'; F.beginPath(); F.ellipse(x, y, w, w * 0.3, 0, 0, PI * 2); F.fill(); }
  // 兵の色（帝国騎士のシートの、色あいだけ替える。88_ogawa_draw.js と同じやり方）
  var SOL = {};
  function recolor(f, col) {
    var M = SOL[col] || (SOL[col] = typeof WeakMap === 'function' ? new WeakMap() : null); if (!M) return f.c;
    var c = M.get(f); if (c) return c;
    c = mk(f.c.width, f.c.height); var q = c.getContext('2d'); q.drawImage(f.c, 0, 0);
    q.globalCompositeOperation = 'color'; q.fillStyle = col; q.fillRect(0, 0, c.width, c.height);
    q.globalCompositeOperation = 'destination-in'; q.drawImage(f.c, 0, 0); q.globalCompositeOperation = 'source-over';
    M.set(f, c); return c;
  }
  function putK(F, f, x, y, face, k, col, white, a) {
    if (!f) { F.fillStyle = col || '#9a9aa6'; F.fillRect(x - 4, y - 24, 8, 24); return; }
    var c = white ? R.tinted(f, '#ffffff') : col ? recolor(f, col) : f.c;
    F.save(); if (a !== undefined) F.globalAlpha = a; F.translate(x, y); F.scale(face * k, k); F.drawImage(c, -f.ox, -f.oy); F.restore();
  }
  function kK(big) { var f = kg('idle'), h0 = f && f[0] && f[0].h || 74; return (big ? 58 : 42) / h0; }
  function foeFrame(e, t) {
    var A = mineE(e), h0;
    if (e.dead) return at(kg('defeat'), e.dieT / 8);
    if (A) {
      h0 = A.hits[0];
      switch (A.a.anim) {
        case 'melee': if (A.t < h0 - 10) return loop(kg('run'), t, 4); return prog(kg(e.key === 'tate' ? 'bash' : e.key === 'yari' ? 'thrust' : 'atk'), A, h0 - 10, 22);
        case 'rush': if (A.t < h0 - 10) return loop(kg('dash'), t, 4); return prog(kg(e.boss ? 'senpu' : 'combo'), A, h0 - 10, 26);
        case 'shot': return prog(kg('stance'), A, 0, 20);
        case 'cast': case 'mend': return prog(kg('wave'), A, 0, Math.max(20, h0));
        case 'guard': return prog(kg('guard'), A, 0, 16);
        case 'aim': return e.boss ? prog(kg('awaken'), A, 0, 30) : prog(kg('stance'), A, 0, 20);
        case 'decoy': return prog(kg('taunt'), A, 0, 30);
      }
    }
    if (e.hurtT > 0) return at(kg('hurt'), 0);
    if (e.broken) return at(kg('kneel'), 99);
    if (e.guard) return at(kg('guard'), 99);
    if (e.talkPose === 'kneel') return at(kg('kneel'), 99);
    return loop(kg(talking() ? 'idle' : 'stance'), t + e.id * 7, 16);
  }
  // 横から見たマンタ（左が頭）
  function mantaSide(F, x, y, t, k, down) {
    var fl = down ? 0 : Math.sin(t * 0.15) * 2.2;
    F.fillStyle = '#1c3a6a'; F.beginPath(); F.moveTo(x - 22, y + 1); F.quadraticCurveTo(x - 8, y - 6 - fl, x + 14, y - 2); F.quadraticCurveTo(x + 20, y + 1, x + 13, y + 4); F.quadraticCurveTo(x - 2, y + 7, x - 22, y + 1); F.fill();
    F.fillStyle = '#d8ecff'; F.beginPath(); F.moveTo(x - 20, y + 2); F.quadraticCurveTo(x - 2, y + 7, x + 12, y + 4); F.lineTo(x + 10, y + 3); F.quadraticCurveTo(x - 2, y + 5, x - 20, y + 2); F.fill();
    F.fillStyle = '#2a5a9a'; F.beginPath(); F.moveTo(x - 4, y - 3); F.quadraticCurveTo(x + 4, y - 14 - fl * 2, x + 12, y - 10 - fl * 2); F.quadraticCurveTo(x + 6, y - 4, x + 6, y - 2); F.closePath(); F.fill();      // 向こう側のつばさ
    F.strokeStyle = '#1c3a6a'; F.lineWidth = 1; F.beginPath(); F.moveTo(x + 15, y + 2); F.quadraticCurveTo(x + 26, y + 3 + fl, x + 36, y + fl * 1.4); F.stroke();
    F.fillStyle = '#1c3a6a'; F.fillRect(x - 25, y - 1, 4, 2); F.fillStyle = '#bff6ff'; F.fillRect(x - 17, y - 1, 1.5, 1.5);
  }
  function drawSaki(F, u, t) {
    var D = window.REBELL_SAKI, A = mineP(u), x = u.x, y = u.y, yo = 0, k = D && D.frames && D.frames.idle ? 44 / D.frames.idle[0][3] : 0.7;
    if (A && A.S.anim === 'dive') yo = A.t < 24 ? -A.t * 2.2 : A.t < 30 ? -52 + (A.t - 24) * 8.6 : 0;
    if (A && (A.S.anim === 'veil' || A.S.anim === 'lift')) yo = -Math.sin(A.t / A.T * PI) * 8;
    if (u.down) { shadow(F, x, y + 2, 16); mantaSide(F, x, y - 1, t, 1, true); if (D && ready(IMG.saki)) { F.save(); F.translate(x + 2, y - 4); F.rotate(-PI / 2); var f0 = D.frames.idle[0]; F.globalAlpha = 0.85; F.scale(k, k); F.drawImage(IMG.saki, f0[0], f0[1], f0[2], f0[3], -f0[4], -f0[5] * 0.5, f0[2], f0[3]); F.restore(); } return; }
    shadow(F, x, y + 20, 14 + yo * 0.1);
    mantaSide(F, x, y + 2 + yo, t, 1, false);
    if (D && ready(IMG.saki)) spr(F, IMG.saki, loop(D.frames.idle, t, 16), x + 1, y - 2 + yo + Math.sin(t * 0.15) * 1.4, -1, k);
    if (u.flash > 0 && (u.flash >> 1) % 2) { F.save(); F.globalCompositeOperation = 'lighter'; F.globalAlpha = 0.6; if (D && ready(IMG.saki)) spr(F, IMG.saki, D.frames.idle[0], x + 1, y - 2 + yo, -1, k); F.restore(); }
  }
  function drawHero(F, u, t) {
    if (u.key === 'saki') return drawSaki(F, u, t);
    if (u.key === 'hinata') {
      var D = window.REBELL_HIBI, f = hinaFrame(u, t), k = D && D.frames && D.frames.idle ? 44 / D.frames.idle[0][3] : 0.78;
      shadow(F, u.x, u.y, 9); spr(F, IMG.hinata, f, u.x, u.y, -1, k, u.down ? 0.8 : 1);
      if (u.flash > 0 && (u.flash >> 1) % 2) { F.save(); F.globalCompositeOperation = 'lighter'; spr(F, IMG.hinata, f, u.x, u.y, -1, k, 0.6); F.restore(); }
      return;
    }
    if (!R.SPR[u.key]) return;
    var fr = heroFrame(u, t), kk = heroK(u.key);
    shadow(F, u.x, u.y, 10);
    if (u.charged) { F.save(); F.globalCompositeOperation = 'lighter'; F.globalAlpha = 0.35 + 0.2 * Math.sin(t * 0.3); R.drawFrame(F, fr, u.x, u.y, kk * 1.08, -1, COL[u.key]); F.restore(); }
    if (fr) R.drawFrame(F, fr, u.x, u.y, kk, -1, u.flash > 0 && (u.flash >> 1) % 2 ? '#ffffff' : null);
    if (u.taunt > 0) { F.strokeStyle = 'rgba(255,90,120,0.7)'; F.lineWidth = 1; F.beginPath(); F.ellipse(u.x, u.y, 14, 4, 0, 0, PI * 2); F.stroke(); }
    if (u.mikiri) { F.fillStyle = (t >> 2) % 2 ? '#ffffff' : '#bff6ff'; F.fillRect(u.x - 8, u.y - 40, 2, 2); }
  }
  // 敵
  function dog(F, x, y, t, e, act) {
    var r = act ? Math.sin(t * 0.7) : Math.sin(t * 0.1) * 0.3, b = Math.abs(Math.sin(t * 0.35)) * (act ? 1.5 : 0);
    F.strokeStyle = '#2a2a34'; F.lineWidth = 1.6;
    [[-7, 1], [-3, -1], [4, 1], [8, -1]].forEach(function (l) { F.beginPath(); F.moveTo(x + l[0], y - 7 - b); F.lineTo(x + l[0] + r * 3 * l[1], y); F.stroke(); });
    F.fillStyle = '#4a4a58'; F.fillRect(x - 10, y - 13 - b, 19, 7); F.fillStyle = '#3a6ab0'; F.fillRect(x - 8, y - 12 - b, 15, 1.5);
    F.fillStyle = '#5a5a6a'; F.fillRect(x + 6, y - 17 - b, 9, 6); F.fillStyle = '#3a3a46'; F.fillRect(x + 10, y - 12 - b, 6, 2);
    F.fillStyle = (t >> 3) % 2 ? '#ff3a4a' : '#ff8a8a'; F.fillRect(x + 12, y - 16 - b, 2, 1.5);
    F.strokeStyle = '#4a4a58'; F.beginPath(); F.moveTo(x - 10, y - 12 - b); F.lineTo(x - 15, y - 17 - b + r * 2); F.stroke();
    F.fillStyle = '#4a4a58'; F.fillRect(x + 7, y - 20 - b, 2, 3);
  }
  function saw(F, X, Y, r, a) {
    F.fillStyle = '#c8ccd8'; F.beginPath(); for (var i = 0; i < 16; i++) { var q = a + i / 16 * PI * 2, rr = i % 2 ? r : r * 0.78; if (i) F.lineTo(X + Math.cos(q) * rr, Y + Math.sin(q) * rr); else F.moveTo(X + Math.cos(q) * rr, Y + Math.sin(q) * rr); } F.closePath(); F.fill();
    F.fillStyle = '#5a5a68'; F.beginPath(); F.arc(X, Y, r * 0.35, 0, PI * 2); F.fill();
  }
  function mower(F, x, y, t, e, act) {
    var sp = act && (act.a.anim === 'rush' || act.a.anim === 'aim') ? 0.6 : 0.12, a = t * sp, b = act && act.a.anim === 'melee' ? Math.sin(Math.min(1, act.t / act.hits[0]) * PI) * 6 : 0;
    F.fillStyle = '#26242c'; F.fillRect(x - 28, y - 10, 54, 10); for (var i = 0; i < 6; i++) { F.fillStyle = '#3a3842'; F.beginPath(); F.arc(x - 23 + i * 9, y - 5, 4, 0, PI * 2); F.fill(); }
    F.fillStyle = '#6a6a78'; F.fillRect(x - 22, y - 40, 38, 30); F.fillStyle = '#7a7a8a'; F.fillRect(x - 22, y - 40, 38, 4);
    F.fillStyle = '#7a1428'; F.fillRect(x - 14, y - 30, 12, 10); F.fillStyle = '#e8c060'; F.fillRect(x - 10, y - 27, 4, 4);
    F.fillStyle = '#4a4a58'; F.fillRect(x + 4, y - 50, 16, 12); F.fillStyle = (t >> 2) % 2 ? '#ff3a4a' : '#ff8a6a'; F.fillRect(x + 12, y - 46, 7, 2);
    F.fillStyle = '#4a4a58'; F.fillRect(x - 20, y - 46, 4, 6); F.fillStyle = 'rgba(80,80,90,0.5)'; F.beginPath(); F.arc(x - 18, y - 52 - (t % 30) * 0.4, 3 + (t % 30) * 0.1, 0, PI * 2); F.fill();
    F.strokeStyle = '#5a5a68'; F.lineWidth = 3; F.beginPath(); F.moveTo(x + 14, y - 34); F.lineTo(x + 30 + b, y - 32); F.moveTo(x + 14, y - 18); F.lineTo(x + 28 + b, y - 14); F.stroke();
    saw(F, x + 33 + b, y - 32, 10, a); saw(F, x + 31 + b, y - 13, 9, -a * 1.1);
    if (sp > 0.3 && (t >> 1) % 2) { F.fillStyle = '#ffe98a'; F.fillRect(x + 42 + b, y - 28 + (t % 5), 2, 1); F.fillRect(x + 40 + b, y - 10 - (t % 4), 2, 1); }
  }
  function lantern(F, e, t) {
    var x = e.x, y = e.y - 14 + Math.sin(t * 0.08 + e.id) * 2, seenReal = e.seen && e.real, seenFake = e.seen && !e.real;
    F.save(); F.globalCompositeOperation = 'lighter';
    var gr = F.createRadialGradient(x, y, 0, x, y, 14); gr.addColorStop(0, seenReal ? 'rgba(255,240,150,0.95)' : seenFake ? 'rgba(255,120,110,0.5)' : 'rgba(255,230,170,0.8)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
    F.fillStyle = gr; F.beginPath(); F.arc(x, y, 14, 0, PI * 2); F.fill(); F.restore();
    F.fillStyle = '#3a3030'; F.fillRect(x - 3, y - 6, 6, 1); F.fillRect(x - 3, y + 5, 6, 1);
    F.fillStyle = seenFake ? '#c86a5a' : '#ffe8a0'; F.fillRect(x - 3, y - 5, 6, 10);
    if (seenReal) { F.fillStyle = '#ffffff'; F.fillRect(x - 0.5, y - 4, 1, 8); F.fillRect(x - 3, y - 0.5, 6, 1); }
    if (seenFake) { F.fillStyle = '#3a1010'; F.fillRect(x - 1, y - 4, 1, 3); F.fillRect(x, y - 1, 1, 3); }
  }
  function prop(F, e, x, y, t) {
    if (e.key === 'tate') { F.fillStyle = '#5a6478'; F.fillRect(x + 6, y - 30, 9, 22); F.fillStyle = '#7a1428'; F.fillRect(x + 8, y - 24, 5, 8); F.fillStyle = '#e8c060'; F.fillRect(x + 9.5, y - 22, 2, 2); }
    else if (e.key === 'yumi') { F.fillStyle = '#6a4a2a'; F.fillRect(x + 4, y - 24, 12, 2); F.fillStyle = '#3a3030'; F.fillRect(x + 14, y - 29, 1.5, 12); }
    else if (e.key === 'tomo') { F.fillStyle = '#4a3a2a'; F.fillRect(x + 9, y - 38, 1.5, 34); var gl = 0.6 + 0.3 * Math.sin(t * 0.2); F.save(); F.globalCompositeOperation = 'lighter'; F.fillStyle = 'rgba(255,220,140,' + gl * 0.5 + ')'; F.beginPath(); F.arc(x + 10, y - 40, 6, 0, PI * 2); F.fill(); F.restore(); F.fillStyle = '#ffe8a0'; F.fillRect(x + 8, y - 43, 4, 5); }
  }
  function drawFoe(F, e, t) {
    var A = mineE(e), a = e.dead ? Math.max(0, 1 - e.dieT / 40) : 1, white = e.flash > 0 && (e.flash >> 1) % 2;
    if (a <= 0) return;
    if (e.look === 'lantern') { F.globalAlpha = a; lantern(F, e, t); F.globalAlpha = 1; return; }
    shadow(F, e.x, e.y, e.big ? 22 : e.look === 'dog' ? 10 : 10);
    F.globalAlpha = a;
    if (e.look === 'dog') dog(F, e.x, e.y, t, e, !!A);
    else if (e.look === 'mower') mower(F, e.x, e.y, t, e, A);
    else { var f = foeFrame(e, t); putK(F, f, e.x, e.y, 1, kK(e.big), e.look === 'captain' ? null : e.col, white); if (!e.dead) prop(F, e, e.x, e.y, t); }
    if (white && (e.look === 'dog' || e.look === 'mower')) { F.save(); F.globalCompositeOperation = 'lighter'; F.fillStyle = 'rgba(255,255,255,0.5)'; F.fillRect(e.x - (e.big ? 30 : 16), e.y - (e.big ? 56 : 22), e.big ? 76 : 34, e.big ? 56 : 22); F.restore(); }
    F.globalAlpha = 1;
    if (e.ward) { F.save(); F.strokeStyle = 'rgba(255,230,150,' + (0.5 + 0.3 * Math.sin(t * 0.2)) + ')'; F.lineWidth = 1.2; F.setLineDash([3, 3]); F.lineDashOffset = -t * 0.5; F.beginPath(); F.ellipse(e.x, e.y - 26, 26, 34, 0, 0, PI * 2); F.stroke(); F.restore(); }
    if (e.broken && !e.dead) { for (var i = 0; i < 3; i++) { var q = t * 0.12 + i * 2.1; F.fillStyle = '#ffe04a'; F.fillRect(e.x + Math.cos(q) * 10, e.y - (e.big ? 62 : 46) + Math.sin(q) * 3, 2, 2); } }
    if (e.cover > 0 && !e.dead) { F.strokeStyle = 'rgba(150,200,255,0.6)'; F.lineWidth = 1; F.beginPath(); F.arc(e.x + 4, e.y - 20, 18, -PI / 2.4, PI / 2.4); F.stroke(); }
  }
  // 会話のあいだに、その場にいる敵（戦いの前に並ぶ・隊長がひざをつく）
  function talkFoes(Z) {
    var L = [], C2 = C, B = C2.BT, ev, k, keys = null, mk2 = function (key, n, kneel, dx, keys2) { var E = C2.ET[key], p = C2.slotOf(keys2 || [key], n); return { id: 900 + n, key: key, look: E.look, col: E.col, big: !!E.big, boss: !!E.boss, x: p[0] + (dx || 0), y: p[1], hurtT: 0, flash: 0, dieT: 0, talkPose: kneel ? 'kneel' : null }; };
    if (Z.scene === 'kanoya' && (ev = Z.sev.patrol)) keys = B[0].foes;
    else if (Z.scene === 'kanoya_mid1' && Z.sev.scouts) { ev = Z.sev.scouts; keys = B[1].foes; }
    else if (Z.scene === 'kanoya_mid2' && Z.sev.mech) { ev = Z.sev.mech; keys = B[2].foes; }
    else if (Z.scene === 'kanoya_boss') { ev = 1; keys = ['hakobi']; }
    else if (Z.scene === 'kanoya_end' && !Z.sev.aira) return [mk2('hakobi', 0, true)];
    if (!keys) return L;
    k = Z.scene === 'kanoya_boss' ? 0 : clamp(1 - (Z.sceneT - ev) / 50, 0, 1);
    keys.forEach(function (key, n) { L.push(mk2(key, n, false, -k * 140, keys)); });
    return L;
  }
  function units(F, Z, t) {
    var L = [];
    Z.party.forEach(function (p) { L.push({ y: p.y, f: function () { drawHero(F, p, t + p.id * 5); } }); });
    var foes = Z.foes.length ? Z.foes : talking() ? talkFoes(Z) : [];
    foes.forEach(function (e) { L.push({ y: e.y, f: function () { drawFoe(F, e, t); } }); });
    L.sort(function (a, b) { return a.y - b.y; }).forEach(function (q) { q.f(); });
    if (Z.veil > 0) Z.party.forEach(function (p) { if (p.down) return; F.strokeStyle = 'rgba(150,230,255,' + (0.35 + 0.15 * Math.sin(t * 0.1 + p.id)) + ')'; F.lineWidth = 1; F.beginPath(); F.ellipse(p.x, p.y - 20, 15, 24, 0, 0, PI * 2); F.stroke(); });
  }
  function elCol(el, who) { var E = C.EL[el]; return E ? E.c : COL[who] || '#ffffff'; }
  function fxDraw(F, Z, t) {
    var A = Z.anim, i;
    // 飛んでいく弾（矢・灯の弾）
    if (A && A.kind === 'e' && (A.a.anim === 'shot' || A.a.anim === 'cast') && A.t < A.hits[0]) {
      var p = clamp((A.t - (A.hits[0] - 14)) / 14, 0, 1);
      if (p > 0) A.tg.forEach(function (d) { var x0 = A.u.x + 10, y0 = A.u.y - 26, x1 = d.x, y1 = d.y - 22, X = x0 + (x1 - x0) * p, Y = y0 + (y1 - y0) * p - Math.sin(p * PI) * 10; if (A.a.anim === 'shot') { F.strokeStyle = '#e8e0d0'; F.lineWidth = 1; F.beginPath(); F.moveTo(X - 6, Y); F.lineTo(X, Y); F.stroke(); } else { F.save(); F.globalCompositeOperation = 'lighter'; F.fillStyle = 'rgba(255,200,120,0.85)'; F.beginPath(); F.arc(X, Y, 4, 0, PI * 2); F.fill(); F.restore(); } });
    }
    Z.fx.forEach(function (q) {
      var u = q.t / q.T, a = 1 - u, r;
      F.globalAlpha = a;
      switch (q.k) {
        case 'spark': F.fillStyle = q.c; F.fillRect(q.x - 0.75, q.y - 0.75, 1.5, 1.5); break;
        case 'slash':
          r = (q.big ? 30 : 20) * (0.7 + u * 0.5); F.lineCap = 'round';
          F.strokeStyle = elCol(q.el, q.who); F.lineWidth = 4 * a + 1; F.beginPath(); F.arc(q.x, q.y, r, -1.1 + u, 0.9 + u); F.stroke();
          F.strokeStyle = '#ffffff'; F.lineWidth = 1.2; F.stroke(); break;
        case 'cross':
          r = (q.big ? 40 : 28) * Math.min(1, u * 3);
          [[COL.kurenai, -1], [COL.aoi, 1]].forEach(function (c) { F.strokeStyle = c[0]; F.lineWidth = 4; F.beginPath(); F.moveTo(q.x - c[1] * r, q.y + r * 0.7); F.lineTo(q.x + c[1] * r, q.y - r * 0.7); F.stroke(); F.strokeStyle = '#ffffff'; F.lineWidth = 1.2; F.stroke(); }); break;
        case 'hit': F.strokeStyle = '#ffffff'; F.lineWidth = 2; F.beginPath(); F.arc(q.x, q.y, 4 + u * 12, 0, PI * 2); F.stroke(); break;
        case 'burn': F.fillStyle = 'rgba(255,150,80,' + a * 0.8 + ')'; F.beginPath(); F.arc(q.x, q.y, 3 + u * 12, 0, PI * 2); F.fill(); break;
        case 'veil': F.strokeStyle = '#bff6ff'; F.lineWidth = 1.5; F.beginPath(); F.ellipse(q.x, q.y, 8 + u * 10, 12 + u * 14, 0, 0, PI * 2); F.stroke(); break;
        case 'aura': for (i = 0; i < 6; i++) { var ax = q.x + (hash(i * 7 + q.t) - 0.5) * (q.big ? 40 : 24); F.fillStyle = 'rgba(255,90,110,' + a * 0.8 + ')'; F.fillRect(ax, q.y + 10 - u * 30 - i * 3, 1.5, 6); } break;
        case 'cover': F.strokeStyle = '#9ac8ff'; F.lineWidth = 2; F.beginPath(); F.arc(q.x + 6, q.y, 14 + u * 4, -1, 1); F.stroke(); break;
        case 'eye':
          F.strokeStyle = '#ffe46a'; F.lineWidth = 2; F.beginPath(); F.arc(q.x, q.y, 10 + u * 300, 0, PI * 2); F.stroke();
          for (i = 0; i < 12; i++) { var qa = i / 12 * PI * 2 + u, rr = 10 + u * 300; F.fillStyle = '#fff6c0'; F.fillRect(q.x + Math.cos(qa) * rr, q.y + Math.sin(qa) * rr * 0.6, 2, 2); } break;
      }
    });
    F.globalAlpha = 1; F.lineCap = 'butt';
  }

  // ================================================================ HUD（1920x1080）
  function bar(g2, x, y, w, h, v, c1, c2) {
    g2.fillStyle = 'rgba(10,6,30,0.8)'; g2.fillRect(x - 3, y - 3, w + 6, h + 6);
    var gr = g2.createLinearGradient(x, 0, x + w, 0); gr.addColorStop(0, c1); gr.addColorStop(1, c2 || c1); g2.fillStyle = gr; g2.fillRect(x, y, Math.round(w * clamp(v, 0, 1)), h);
    g2.strokeStyle = 'rgba(255,255,255,0.8)'; g2.lineWidth = 2; g2.strokeRect(x - 1, y - 1, w + 2, h + 2);
  }
  function box(g2, x, y, w, h, line) { g2.fillStyle = 'rgba(16,10,44,0.82)'; g2.fillRect(x, y, w, h); g2.strokeStyle = line || '#bff6ff'; g2.lineWidth = 3; g2.strokeRect(x, y, w, h); }
  function faceBox(g2, who, x, y, w, h, mood) {
    var U = R.UI;
    g2.fillStyle = '#1a1030'; g2.fillRect(x, y, w, h);
    if ((who === 'kurenai' || who === 'aoi') && U.drawFace && U.drawFace(g2, who, mood === 'h' ? 'damage' : mood === 'd' ? 'sad' : mood === 'w' ? 'joy' : 'normal', 'hud', x, y, w, h)) return;
    var im = FACE[who + (mood === 'h' || mood === 'd' ? '_h' : '')] || FACE[who];
    if (ready(im)) { var sw = im.naturalWidth * 0.8, sh = sw * h / w; g2.drawImage(im, (im.naturalWidth - sw) / 2, Math.max(0, (im.naturalHeight - sh) * 0.3), sw, Math.min(sh, im.naturalHeight), x, y, w, h); return; }
    U.T(g2, NM[who] || '?', x + w / 2, y + h * 0.66, Math.round(h * 0.5), COL[who] || '#ffffff', 'center', U.font, '#120a30', 4);
  }
  function moodOf(p) { return p.down ? 'd' : (p.hurtT > 0 || p.hp < p.max * 0.3) ? 'h' : p.pose === 'win' ? 'w' : ''; }
  function wrap(s, n) {
    var out = [], i = 0;
    while (i < s.length) { var e = Math.min(s.length, i + n); if (e < s.length) { for (var j = e; j > i + n - 8; j--) { if ('、。）」'.indexOf(s.charAt(j - 1)) >= 0) { e = j; break; } } } out.push(s.slice(i, e)); i = e; }
    return out;
  }
  function star(g2, x, y, r, fill, line) {
    g2.beginPath(); for (var i = 0; i < 8; i++) { var a = i / 8 * PI * 2 - PI / 2, rr = i % 2 ? r * 0.42 : r; if (i) g2.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); else g2.moveTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } g2.closePath();
    if (fill) { g2.fillStyle = fill; g2.fill(); } if (line) { g2.strokeStyle = line; g2.lineWidth = 2; g2.stroke(); }
  }
  function keyRows() {
    if (I.touchOn) return [['選ぶ', '十字・項目をさわる'], ['決める', '決定'], ['もどる', 'もどる'], ['早送り', 'もどる を長押し'], ['JUST', '当たる瞬間に 決定']];
    if (I.usePad) return [['選ぶ', '十字'], ['決める', 'A'], ['もどる', 'B'], ['早送り', 'B を長押し'], ['JUST', '当たる瞬間に A']];
    return [['選ぶ', '↑ ↓ ・ マウス'], ['決める', 'J ・ Enter'], ['もどる', 'K ・ Shift'], ['早送り', 'Shift を長押し'], ['JUST', '当たる瞬間に J']];
  }
  var ALW = { snipe: 1, spin2: 1, h_issen: 1 };
  function hud(g2) {
    var U = R.UI, Z = C.z(); if (!Z) return;
    Z.hit = [];
    if (G.state !== 'shoot') return;
    var t = Z.t + Z.idleT, A = Z.anim, M = Z.menu, cur = Z.cur, SK = C.SK, EA = C.EA, EL = C.EL, B = C.BT[Z.bi], i, y;
    var PX = function (u) { return u.x * 4; }, PY = function (u) { return u.y * 4; };
    // 左上: 戦いの場所
    box(g2, 16, 14, 430, 78, '#ffd84a');
    U.T(g2, B.name, 34, 56, 34, '#ffffff', 'left', U.MIN || U.font, '#120a30', 5);
    U.T(g2, B.sub + '　　' + (Z.bi + 1) + ' / ' + C.BT.length, 34, 82, 18, '#bff6ff', 'left', U.font, '#120a30', 3);
    // 上のまん中: 動く順番
    var ox = 960 - (9 * 96 - 8) / 2;
    U.T(g2, '順番', ox - 12, 62, 26, '#ffffff', 'right', U.font, '#120a30', 4);
    Z.order.forEach(function (u, n) {
      var x = ox + n * 96, y0 = 14, w = 88, h = 70, now = n === 0;
      if (u.side === 'p') faceBox(g2, u.key, x, y0, w, h, moodOf(u));
      else { var gr = g2.createLinearGradient(0, y0, 0, y0 + h); gr.addColorStop(0, '#5a1830'); gr.addColorStop(1, '#2a0c18'); g2.fillStyle = gr; g2.fillRect(x, y0, w, h); U.T(g2, u.sh, x + w / 2, y0 + 48, u.sh.length > 1 ? 28 : 36, u.boss ? '#ffd0a0' : '#ffb0c0', 'center', U.font, '#120a30', 4); }
      g2.strokeStyle = now ? ((t >> 3) % 2 ? '#ffffff' : '#ffe04a') : u.side === 'p' ? COL[u.key] : '#ff5a6a'; g2.lineWidth = now ? 5 : 2; g2.strokeRect(x, y0, w, h);
      if (now) U.T(g2, 'いま', x + w / 2, y0 + h + 22, 20, '#ffe04a', 'center', U.font, '#120a30', 4);
    });
    // 右上: 星砂と紅蒼交錯
    box(g2, 1470, 14, 434, 104, '#ffe46a');
    U.T(g2, '星砂', 1488, 54, 26, '#ffe46a', 'left', U.font, '#120a30', 4);
    for (i = 0; i < 10; i++) star(g2, 1580 + i * 31, 44, 13, i < Z.drops ? '#ffe46a' : 'rgba(255,255,255,0.12)', i < Z.drops ? '#fff6c0' : 'rgba(255,255,255,0.3)');
    var crs = Z.cross >= 100;
    U.T(g2, '交錯', 1488, 100, 26, crs ? ((t >> 3) % 2 ? '#ffffff' : '#ff4fb0') : '#ffffff', 'left', U.font, '#120a30', 4);
    bar(g2, 1580, 82, 300, 20, Z.cross / 100, '#ff4fb0', '#37e6ff');
    if (crs) U.T(g2, 'READY', 1730, 99, 20, '#ffffff', 'center', U.font, '#120a30', 4);
    // 敵の体力・弱点・盾のしるし・次の動き
    Z.foes.forEach(function (e, n) {
      if (e.dead || e.deco) return;
      var X = PX(e), Y = PY(e), top = Y - (e.big ? 250 : 176);
      bar(g2, X - 70, Y + 12, 140, 10, e.hp / e.max, e.boss ? '#ff7a8e' : '#ff4a5e', '#ffb0a0');
      var wk = e.known && e.weak ? EL[e.weak] : null;
      g2.fillStyle = 'rgba(16,10,44,0.85)'; g2.fillRect(X - 72, Y + 30, 46, 30); g2.strokeStyle = wk ? wk.c : '#8a8aa0'; g2.lineWidth = 2; g2.strokeRect(X - 72, Y + 30, 46, 30);
      U.T(g2, wk ? wk.n : '？', X - 49, Y + 54, 22, wk ? wk.c : '#c8c8d8', 'center', U.font, '#120a30', 3);
      for (var s = 0; s < e.shMax; s++) { var sx = X - 14 + s * 22, on = s < e.shield && !e.broken; g2.fillStyle = on ? '#bff6ff' : 'rgba(255,255,255,0.15)'; g2.beginPath(); g2.moveTo(sx, Y + 32); g2.lineTo(sx + 8, Y + 45); g2.lineTo(sx, Y + 58); g2.lineTo(sx - 8, Y + 45); g2.closePath(); g2.fill(); }
      if (e.broken) U.T(g2, 'BREAK', X + 36, Y + 54, 24, (t >> 3) % 2 ? '#ffe04a' : '#ffffff', 'left', U.font, '#120a30', 4);
      var chips = []; if (e.guard) chips.push('かまえ'); if (e.cover > 0) chips.push('守り'); if (e.exposed > 0) chips.push('弱り'); if (e.ward) chips.push('灯の陣');
      if (chips.length) U.T(g2, chips.join('・'), X, Y + 84, 20, '#c8e0ff', 'center', U.font, '#120a30', 4);
      var it = e.intent, a = it && EA[it], vis = a && (e.seen || ALW[it]);
      if (vis) {
        var lb = a.n + (a.tg === 'one' && e.itg ? ' → ' + e.itg.n : a.tg === 'all' ? ' → 全体' : ''), warn = !!ALW[it], wd = Math.max(160, lb.length * 24 + 30);
        g2.fillStyle = warn ? 'rgba(90,10,30,0.88)' : 'rgba(16,10,44,0.85)'; g2.fillRect(X - wd / 2, top - 44, wd, 40); g2.strokeStyle = warn ? ((t >> 3) % 2 ? '#ff5a6a' : '#ffffff') : '#ffe98a'; g2.lineWidth = 2; g2.strokeRect(X - wd / 2, top - 44, wd, 40);
        U.T(g2, (warn ? '！ ' : '次: ') + lb, X, top - 15, 22, warn ? '#ffffff' : '#ffe98a', 'center', U.font, '#120a30', 4);
      }
    });
    // 選んでいる相手
    if (Z.st === 'menu' && M && M.lv === 'target') {
      M.tl.forEach(function (u, n) {
        var X = PX(u), Y = PY(u), hh = u.side === 'e' ? (u.big ? 240 : u.deco ? 110 : u.look === 'dog' ? 100 : 176) : 190, w2 = u.big ? 200 : 130;
        Z.hit.push({ kind: 'tgt', i: n, x: X - w2 / 2, y: Y - hh, w: w2, h: hh + 20 });
        if (n === M.tsel) {
          var bo = Math.sin(t * 0.2) * 8;
          g2.fillStyle = '#ffe04a'; g2.beginPath(); g2.moveTo(X - 20, Y - hh - 40 + bo); g2.lineTo(X + 20, Y - hh - 40 + bo); g2.lineTo(X, Y - hh - 12 + bo); g2.closePath(); g2.fill(); g2.strokeStyle = '#120a30'; g2.lineWidth = 3; g2.stroke();
          g2.strokeStyle = 'rgba(255,224,74,0.8)'; g2.lineWidth = 3; g2.strokeRect(X - w2 / 2, Y - hh, w2, hh + 20);
        }
      });
    }
    // JUST の輪（当たる瞬間に「決定」）
    if (A && A.just && !A.just.done) {
      var d = A.just.at - A.t, JW = C.JW;
      if (d >= 0 && d <= 32) {
        var tg0 = A.kind === 'p' ? (A.S.tg === 'foes' ? C.aliveFoes(true)[0] : A.tg[0]) : A.tg[0];
        if (tg0) {
          var X0 = PX(tg0), Y0 = PY(tg0) - (tg0.big ? 110 : 80), inW = d <= JW, rr = 46 + d * 6;
          g2.strokeStyle = 'rgba(255,255,255,0.7)'; g2.lineWidth = 3; g2.beginPath(); g2.arc(X0, Y0, 46, 0, PI * 2); g2.stroke();
          g2.strokeStyle = inW ? '#7dff9a' : '#ffffff'; g2.lineWidth = inW ? 7 : 4; g2.beginPath(); g2.arc(X0, Y0, rr, 0, PI * 2); g2.stroke();
          if (inW) U.T(g2, A.kind === 'p' ? 'いま！' : '受けて！', X0, Y0 - rr - 12, 30, '#7dff9a', 'center', U.font, '#120a30', 5);
        }
      }
    }
    // 右下: 仲間
    box(g2, 1196, 836, 708, 234, '#ff9ae0');
    Z.party.forEach(function (p, n) {
      var y0 = 846 + n * 56, act = cur === p && (Z.st === 'menu' || (A && A.u === p));
      if (act) { g2.fillStyle = 'rgba(255,255,255,0.12)'; g2.fillRect(1202, y0 - 4, 696, 56); g2.strokeStyle = p.col; g2.lineWidth = 3; g2.strokeRect(1202, y0 - 4, 696, 56); }
      faceBox(g2, p.key, 1208, y0, 58, 48, moodOf(p));
      U.T(g2, p.n, 1280, y0 + 34, 28, p.col, 'left', U.font, '#120a30', 4);
      var lo = p.hp < p.max * 0.3;
      bar(g2, 1388, y0 + 16, 250, 18, p.hp / p.max, lo ? '#ff4a5e' : '#5aff8a', lo ? '#ff9a6a' : '#b8ffd0');
      U.T(g2, p.hp + '/' + p.max, 1652, y0 + 34, 24, lo ? '#ffb0b0' : '#ffffff', 'left', U.font, '#120a30', 4);
      if (p.down) { g2.fillStyle = 'rgba(20,10,30,0.6)'; g2.fillRect(1202, y0 - 4, 696, 56); U.T(g2, '倒れている', 1514, y0 + 34, 26, '#ff9ab0', 'center', U.font, '#120a30', 4); }
      var ch = []; if (p.guard) ch.push(['防', '#bff6ff']); if (p.charged) ch.push(['溜', '#ff9ae0']); if (p.mikiri) ch.push(['見', '#37e6ff']); if (p.taunt > 0) ch.push(['引', '#ff5a6a']); if (Z.veil > 0 && !p.down) ch.push(['膜', '#7ad8ff']);
      ch.slice(0, 3).forEach(function (c, k) { var cx = 1800 + k * 32; g2.fillStyle = 'rgba(10,6,30,0.9)'; g2.fillRect(cx, y0 + 10, 28, 28); g2.strokeStyle = c[1]; g2.lineWidth = 2; g2.strokeRect(cx, y0 + 10, 28, 28); U.T(g2, c[0], cx + 14, y0 + 32, 20, c[1], 'center', U.font, '#120a30', 3); });
      if (Z.st === 'menu' && M && M.lv === 'target') { var ti = M.tl.indexOf(p); if (ti >= 0) { Z.hit.push({ kind: 'tgt', i: ti, x: 1202, y: y0 - 4, w: 696, h: 56 }); if (ti === M.tsel) { g2.strokeStyle = '#ffe04a'; g2.lineWidth = 4; g2.strokeRect(1202, y0 - 4, 696, 56); } } }
    });
    // 左下: 選ぶ（コマンド）
    box(g2, 16, 836, 460, 234, cur && cur.side === 'p' ? cur.col : '#ff5a6a');
    box(g2, 492, 836, 688, 234, '#bff6ff');
    if (Z.st === 'menu' && M && cur) {
      var tgtMode = M.lv === 'target', S2 = tgtMode ? SK[M.sk] : null;
      U.T(g2, tgtMode ? 'だれに？　' + S2.n : M.lv === 'skill' ? cur.n + 'の技' : cur.n + 'の番', 34, 876, 30, tgtMode ? '#ffe04a' : cur.col, 'left', U.font, '#120a30', 5);
      if (M.lv !== 'top') { g2.fillStyle = 'rgba(255,255,255,0.12)'; g2.fillRect(352, 846, 114, 40); g2.strokeStyle = '#ffffff'; g2.lineWidth = 2; g2.strokeRect(352, 846, 114, 40); U.T(g2, 'もどる', 409, 876, 24, '#ffffff', 'center', U.font, '#120a30', 4); Z.hit.push({ kind: 'back', x: 352, y: 846, w: 114, h: 40 }); }
      M.items.forEach(function (it, n) {
        var y0 = 892 + n * 35, sel = n === M.sel, dim = tgtMode && !sel;
        if (sel) { g2.fillStyle = tgtMode ? 'rgba(255,224,74,0.18)' : 'rgba(255,255,255,0.2)'; g2.fillRect(24, y0, 444, 33); U.T(g2, '▶', 44, y0 + 27, 24, '#ffe04a', 'center', U.font, '#120a30', 4); }
        var c = it.dis ? '#6a6a80' : it.hot ? ((t >> 3) % 2 ? '#ff9ae0' : '#bff6ff') : dim ? '#8a8aa0' : '#ffffff';
        U.T(g2, it.n, 66, y0 + 27, 27, c, 'left', U.font, '#120a30', 4);
        if (it.cost) { for (var k2 = 0; k2 < it.cost; k2++) star(g2, 448 - k2 * 24, y0 + 17, 10, Z.drops >= it.cost ? '#ffe46a' : '#6a6a80'); }
        if (!tgtMode) Z.hit.push({ kind: 'item', i: n, x: 24, y: y0, w: 444, h: 33 });
      });
      // 説明
      var it2 = M.items[M.sel], txt = it2 ? it2.d : '';
      if (tgtMode) { var tt = M.tl[M.tsel]; txt = tt ? (tt.side === 'e' ? (tt.deco ? '灯（どれが本物？）' : tt.n + '　体力 ' + Math.ceil(tt.hp / tt.max * 100) + '%' + (tt.known && tt.weak ? '　弱点: ' + EL[tt.weak].n : '　弱点: ？')) : tt.n + '　' + (tt.down ? '倒れている' : tt.hp + '/' + tt.max)) : ''; }
      wrap(txt, 22).slice(0, 3).forEach(function (s, n) { U.T(g2, s, 512, 884 + n * 40, 30, '#ffffff', 'left', U.font, '#120a30', 4); });
    } else {
      var who = cur && cur.side === 'p' ? cur.n + 'の番' : cur ? cur.n + 'の番' : '';
      U.T(g2, Z.st === 'win' ? '勝利！' : who, 34, 876, 30, cur && cur.side === 'p' ? cur.col : '#ff9ab0', 'left', U.font, '#120a30', 5);
      if (Z.msg) wrap(Z.msg.s, 21).slice(0, 2).forEach(function (s, n) { U.T(g2, s, 512, 890 + n * 44, 34, Z.msg.c, 'left', U.font, '#120a30', 5); });
      if (Z.st === 'act') U.T(g2, I.touchOn ? '「もどる」を長押しで、早送り' : I.usePad ? 'B を長押しで、早送り' : 'K か Shift を長押しで、早送り', 1164, 1020, 22, '#bff6ff', 'right', U.font, '#120a30', 3);
    }
    var kr = keyRows();
    U.T(g2, kr[1][0] + ' ' + kr[1][1] + '　' + kr[2][0] + ' ' + kr[2][1], 1164, 1054, 20, '#9a9ab8', 'right', U.font, '#120a30', 3);
    // はじめの戦いだけ: 操作の一覧
    if (Z.bi === 0 && Z.st !== 'win' && Z.st !== 'over') {
      box(g2, 16, 104, 430, 46 + kr.length * 36, '#bff6ff');
      U.T(g2, '操作', 34, 138, 24, '#bff6ff', 'left', U.font, '#120a30', 4);
      kr.forEach(function (r2, n) { var yy = 178 + n * 36; U.T(g2, r2[0], 40, yy, 22, '#ffffff', 'left', U.font, '#120a30', 4); U.T(g2, r2[1], 430, yy, 22, '#ffe98a', 'right', U.font, '#120a30', 4); });
    }
    // ふき出し（戦いの中のひとこと）
    if (Z.speech) {
      var Sp = Z.speech; g2.globalAlpha = Math.min(1, Sp.t / 12); box(g2, 470, 116, 980, 104, COL[Sp.who] || '#ffffff');
      faceBox(g2, Sp.who, 484, 126, 112, 84, '');
      U.T(g2, NM[Sp.who] || '', 614, 158, 28, COL[Sp.who] || '#ffffff', 'left', U.MIN || U.font, '#120a30', 5);
      U.T(g2, Sp.text, 614, 202, Sp.text.length > 26 ? 26 : 30, '#ffffff', 'left', U.font, '#120a30', 5); g2.globalAlpha = 1;
    }
    // 数字
    Z.pops.forEach(function (q) { var up = (q.T - q.t) * 1.6; g2.globalAlpha = Math.min(1, q.t / 12); U.T(g2, q.s, q.x * 4, q.y * 4 - up, q.big ? 54 : 40, q.c, 'center', U.font, '#120a30', 7); g2.globalAlpha = 1; });
    if (Z.banner) {
      var B2 = Z.banner, u2 = 1 - B2.t / B2.T, a2 = Math.min(1, B2.t / 20, u2 * 8), sl = (1 - Math.min(1, u2 * 6)) * 300;
      g2.globalAlpha = a2; g2.fillStyle = 'rgba(10,4,24,0.6)'; g2.fillRect(0, 350, 1920, 130); g2.fillStyle = B2.c; g2.fillRect(0, 350, 1920, 4); g2.fillRect(0, 476, 1920, 4);
      U.T(g2, B2.s, 960 + sl, 436, 72, B2.c, 'center', U.MIN || U.font, '#120a30', 10); if (B2.sub) U.T(g2, B2.sub, 960 - sl, 468, 24, '#ffffff', 'center', U.SERIF || U.font, '#120a30', 4); g2.globalAlpha = 1;
    }
    if (Z.st === 'over' || Z.st === 'lost') { g2.fillStyle = 'rgba(10,4,24,' + Math.min(0.6, Z.stT / 80) + ')'; g2.fillRect(0, 0, 1920, 1080); U.T(g2, '四人とも、倒れてしまった……', 960, 540, 60, '#ff9ab0', 'center', U.MIN || U.font, '#120a30', 9); }
    if (Z.paused && !R.drawPauseMenu) { g2.fillStyle = 'rgba(6,2,20,0.6)'; g2.fillRect(0, 0, 1920, 1080); U.T(g2, 'PAUSE', 960, 520, 90, '#ffffff', 'center', U.font, '#3a1470', 10); }
  }

  // ================================================================ 入口
  R.KanoyaDraw = {
    setup: setup,
    draw: function (F, SCALE) {
      if (!C) setup();
      var Z = C.z(); if (!Z) return; Zr = Z;
      var t = Z.t + Z.idleT; scene(Z, t);
      var ox = Z.shake > 0.5 ? Math.round((Math.random() - 0.5) * Z.shake) : 0, oy = Z.shake > 0.5 ? Math.round((Math.random() - 0.5) * Z.shake) : 0;
      F.setTransform(1, 0, 0, 1, 0, 0); F.globalAlpha = 1; F.globalCompositeOperation = 'source-over'; F.imageSmoothingEnabled = false;
      F.drawImage(cv, ox * SCALE, oy * SCALE, W * SCALE, H * SCALE);
      F.save(); F.setTransform(SCALE, 0, 0, SCALE, ox * SCALE, oy * SCALE); F.imageSmoothingEnabled = false;
      units(F, Z, t); fxDraw(F, Z, t);
      if (Z.flash > 0) { F.fillStyle = 'rgba(255,255,255,' + Z.flash + ')'; F.fillRect(-8, -8, W + 16, H + 16); }
      F.restore(); F.setTransform(1, 0, 0, 1, 0, 0);
    },
    hud: function (g2) { if (!C) setup(); var Z = C.z(); if (Z) { Zr = Z; hud(g2); } }
  };
})();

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
  function pathLine(x, P, w, col, edge) {
    x.lineCap = 'round'; x.lineJoin = 'round';
    if (edge) { x.strokeStyle = edge; x.lineWidth = w + 4; x.beginPath(); P.forEach(function (p, i) { if (i) x.lineTo(p[0], p[1]); else x.moveTo(p[0], p[1]); }); x.stroke(); }
    x.strokeStyle = col; x.lineWidth = w; x.beginPath(); P.forEach(function (p, i) { if (i) x.lineTo(p[0], p[1]); else x.moveTo(p[0], p[1]); }); x.stroke();
  }
  function buildGround(A) {
    var c = mk(A.w, A.h), x = c.getContext('2d'), i, q;
    if (A.kind === 'iso') {
      x.fillStyle = '#7a7480'; x.fillRect(0, 0, A.w, A.h);      // 岩の磯
      for (i = 0; i < 60; i++) blob(x, c, hash(i * 5) * A.w, 60 + hash(i * 5 + 1) * 300, 14 + hash(i * 5 + 2) * 26, i % 3 ? '#6a6470' : '#86808c', 9, i);
      [[150, 300, 70], [300, 250, 55], [480, 290, 60], [610, 110, 40], [120, 120, 36], [560, 330, 40]].forEach(function (s, k) { blob(x, c, s[0], s[1], s[2], '#d6c49a', 14, 90 + k); blob(x, c, s[0] + 4, s[1] - 3, s[2] * 0.7, '#e4d4ac', 12, 120 + k); });
      speck(x, A.w, A.h, ['#5a5460', '#9a94a0', '#c8b890'], 2600, 11);
      x.fillStyle = '#3a3240'; x.fillRect(0, 0, A.w, 62);      // 崖
      for (i = 0; i < 9; i++) { x.fillStyle = i % 2 ? '#4a4250' : '#2e2834'; x.fillRect(0, 8 + i * 6, A.w, 2); }
      x.fillStyle = '#5a5262'; x.fillRect(0, 58, A.w, 4);
      x.fillStyle = '#9a9488'; x.fillRect(596, 0, 56, 64);      // 石の階段
      for (i = 0; i < 8; i++) { x.fillStyle = i % 2 ? '#b0aa9c' : '#8a8478'; x.fillRect(598, 4 + i * 7, 52, 5); }
    } else if (A.kind === 'forest') {
      x.fillStyle = '#2c4628'; x.fillRect(0, 0, A.w, A.h);
      speck(x, A.w, A.h, ['#365a30', '#22381e', '#4a6a34', '#3e5228'], 7000, 21);
      for (i = 0; i < 40; i++) blob(x, c, hash(i * 9) * A.w, hash(i * 9 + 1) * A.h, 10 + hash(i * 9 + 2) * 18, i % 2 ? '#34522c' : '#283e22', 10, 300 + i);
      pathLine(x, A.path, 20, '#9a9284', '#5a5448'); pathLine(x, A.path2, 16, '#8a8274', '#4e483e');
      for (i = 0; i < 260; i++) { var t = hash(i * 13), P = A.path, k = Math.min(P.length - 2, t * (P.length - 1) | 0), u = t * (P.length - 1) - k; x.fillStyle = i % 3 ? '#b0a898' : '#7a7468'; x.fillRect(P[k][0] + (P[k + 1][0] - P[k][0]) * u + (hash(i * 13 + 1) - 0.5) * 16, P[k][1] + (P[k + 1][1] - P[k][1]) * u + (hash(i * 13 + 2) - 0.5) * 16, 3, 2); }
      A.dark.forEach(function (d) { x.fillStyle = '#2a2428'; x.fillRect(d[0], d[1], d[2], d[3]); speck(x, A.w, A.h, ['#3a3238', '#1e1a1e'], 900, d[0], function (px, py) { return px >= d[0] && px < d[0] + d[2] && py >= d[1] && py < d[1] + d[3]; }); });
      A.block.forEach(function (b, n) { if (n === A.block.length - 1) return; x.fillStyle = '#5a5258'; x.fillRect(b[0], b[1], b[2], b[3]); x.fillStyle = '#7a7278'; x.fillRect(b[0], b[1], b[2], 2); x.fillStyle = '#3a3438'; x.fillRect(b[0], b[1] + b[3] - 2, b[2], 2); });
      var S = A.shrine; x.fillStyle = '#a8a090'; x.beginPath(); x.ellipse(S.cx, S.cy, 64, 44, 0, 0, PI * 2); x.fill();      // 境内の石だたみ
      for (i = 0; i < 120; i++) { x.fillStyle = i % 2 ? '#b8b0a0' : '#948c7c'; x.fillRect(S.cx - 60 + hash(i * 17) * 120, S.cy - 40 + hash(i * 17 + 1) * 80, 5, 3); }
      (A.cliff || []).forEach(function (q, n) {      // 岬の崖（ごつごつした岩の帯）
        x.fillStyle = '#3e383e'; x.fillRect(q[0], q[1], q[2], q[3]);
        for (i = 0; i < q[2]; i += 9) { blob(x, c, q[0] + i + 4, q[1] + q[3] - 2, 8 + hash(n * 50 + i) * 5, '#4a4248', 9, n * 50 + i); blob(x, c, q[0] + i + 4, q[1] + 3, 7 + hash(n * 60 + i) * 4, '#4a4248', 9, n * 60 + i); }
        for (i = 0; i < q[2]; i += 13) blob(x, c, q[0] + i + 6, q[1] + q[3] / 2, 5 + hash(n * 70 + i) * 4, '#5e5660', 8, n * 70 + i);
        x.fillStyle = '#2a2428'; x.fillRect(q[0], q[1] + q[3] - 2, q[2], 2);
      });
    } else {
      x.fillStyle = '#e6d4a6'; x.fillRect(0, 0, A.w, A.h);      // 浜
      speck(x, A.w, A.h, ['#d6c494', '#f2e4bc', '#c8b484', '#fff4d0'], 9000, 31);
      var gr = x.createLinearGradient(0, 290, 0, 336); gr.addColorStop(0, 'rgba(160,140,100,0)'); gr.addColorStop(1, 'rgba(140,120,84,0.55)'); x.fillStyle = gr; x.fillRect(0, 290, A.w, 46);      // ぬれた砂
      x.fillStyle = '#5e8a46'; x.fillRect(0, 48, A.w, 30); for (i = 0; i < 300; i++) { x.fillStyle = i % 2 ? '#6e9a52' : '#4a7438'; x.fillRect(hash(i * 7) * A.w, 70 + hash(i * 7 + 1) * 18, 2, 3); }
      x.fillStyle = '#9a8e78'; x.fillRect(0, 0, A.w, 40);      // 浦の道
      speck(x, A.w, 40, ['#a89c84', '#8a7e6a'], 1600, 41);
      x.fillStyle = '#6a6258'; x.fillRect(0, 40, A.w, 8); for (i = 0; i < A.w; i += 12) { x.fillStyle = '#7e766a'; x.fillRect(i + 1, 41, 10, 3); }      // 低い石垣
      var N = A.net; x.strokeStyle = 'rgba(70,60,50,0.8)'; x.lineWidth = 1;      // 浜に干した網
      for (i = -14; i <= 14; i += 4) { x.beginPath(); x.moveTo(N[0] + i, N[1] - 10); x.lineTo(N[0] + i + 6, N[1] + 10); x.stroke(); x.beginPath(); x.moveTo(N[0] - 16, N[1] + i * 0.6); x.lineTo(N[0] + 18, N[1] + i * 0.6 + 2); x.stroke(); }
    }
    // 海の地（波は毎コマ描く）
    A.sea.forEach(function (s) { var gr2 = x.createLinearGradient(0, s[1], 0, s[1] + s[3]); gr2.addColorStop(0, '#2a8ab0'); gr2.addColorStop(1, '#14507a'); x.fillStyle = gr2; x.fillRect(s[0], s[1], s[2], s[3]); });
    // 潮だまり
    A.pools.forEach(function (p) { x.fillStyle = '#8a8070'; x.beginPath(); x.ellipse(p[0], p[1], p[2] + 3, p[3] + 2, 0, 0, PI * 2); x.fill(); x.fillStyle = '#3a8aa8'; x.beginPath(); x.ellipse(p[0], p[1], p[2], p[3], 0, 0, PI * 2); x.fill(); x.fillStyle = 'rgba(190,240,255,0.5)'; x.fillRect(p[0] - p[2] * 0.5, p[1] - p[3] * 0.4, p[2] * 0.4, 1); });
    // 動かない岩（上から見た、丸い岩）
    A.rocks.forEach(function (r, n) { rockAt(x, r[0], r[1], r[2], n, A.kind === 'forest'); });
    return c;
  }
  function rockAt(x, cx, cy, r, n, moss) {
    x.fillStyle = 'rgba(0,0,0,0.25)'; x.beginPath(); x.ellipse(cx + 2, cy + r * 0.5, r, r * 0.5, 0, 0, PI * 2); x.fill();
    blob(x, null, cx, cy, r, '#5a5460', 10, n + 500); blob(x, null, cx - 1, cy - 2, r * 0.82, '#7a7480', 10, n + 600); blob(x, null, cx - r * 0.3, cy - r * 0.35, r * 0.4, '#9a94a0', 8, n + 700);
    if (moss) blob(x, null, cx + r * 0.2, cy - r * 0.3, r * 0.45, '#4a6a3a', 8, n + 800);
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
    blob(x, null, X, Y + 6, 22, '#4a4450', 12, 901); blob(x, null, X - 2, Y + 3, 16, '#6a6470', 10, 902); blob(x, null, X + 6, Y + 8, 8, '#3e6a3a', 8, 903);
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
  function outside(x, A, cx, cy, t) {
    var hgt = -cy, i;
    if (A.kind === 'beach') {
      x.fillStyle = '#4a7a3a'; x.fillRect(0, 0, W, hgt);
      for (i = 0; i < 40; i++) { var tx = ((i * 53) % (A.w + 60)) - 30 - cx, ty = hgt - 10 - hash(i * 7) * Math.max(10, hgt - 14); if (tx < -20 || tx > W + 20) continue; blob(x, null, tx, ty, 9 + hash(i * 3) * 6, i % 2 ? '#2e5428' : '#3e6a32', 9, i + 40); }
      x.fillStyle = '#6a8a4a'; x.fillRect(0, hgt - 3, W, 3);
    } else {
      x.fillStyle = '#3a343a'; x.fillRect(0, 0, W, hgt);
      for (i = 0; i < 30; i++) { var rx = ((i * 41) % (A.w + 40)) - 20 - cx, ry = hgt - 6 - hash(i * 5) * Math.max(8, hgt - 10); if (rx < -24 || rx > W + 24) continue; blob(x, null, rx, ry, 10 + hash(i * 9) * 10, i % 2 ? '#4a4248' : '#2e2830', 10, i + 70); }
      if (A.kind === 'forest') for (i = 0; i < 16; i++) { var vx = ((i * 37) % A.w) - cx, vy = hgt - 4 - hash(i * 11) * 30; if (vx > -10 && vx < W + 10) blob(x, null, vx, vy, 5 + hash(i) * 4, '#3a5a2e', 8, i + 90); }      // 崖に生えた草
    }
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
      h.fillStyle = '#4a3a24'; h.fillRect(X - 2, Y + 6, 4, 10);
      blob(h, null, X, Y, q[2], '#1e3a1c', 10, n * 3 + 1); blob(h, null, X - 2, Y - 3, q[2] * 0.8, '#2e5428', 10, n * 3 + 2); blob(h, null, X - q[2] * 0.3, Y - q[2] * 0.35, q[2] * 0.4, '#4a7a3a', 8, n * 3 + 3);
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
    Z.pops.forEach(function (q) { F.globalAlpha = Math.min(1, q.t / 12); U.T(F, q.s, (q.x - cx) * 4, (q.y - cy) * 4, q.big ? 40 : 30, q.c, 'center', U.font, '#120a30', 6); F.globalAlpha = 1; });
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
    if (Z.tipT > 0 && !Z.boss) {
      var I = R.input, pad = I.usePad, tch = I.touchOn, rows = pad ? [['移動', '左スティック'], ['斬る', 'X'], ['さがす', 'Y'], ['かざす', 'LT'], ['ダッシュ', 'B / RT'], ['交代', 'LB / RB']] : tch ? [['移動', '◀ ▶ ▲ ▼'], ['斬る', '斬る'], ['さがす', 'さがす'], ['かざす', 'かざす'], ['ダッシュ', 'ダッシュ'], ['交代', '交代']] : [['移動', '矢印 / WASD'], ['斬る', 'J'], ['さがす（足もとを探る）', 'K'], ['小びんをかざす（向き）', 'U'], ['ダッシュ', 'L / Shift'], ['交代', 'Q']];
      g2.globalAlpha = Math.min(1, Z.tipT / 40); g2.fillStyle = 'rgba(18,10,48,0.7)'; g2.fillRect(16, 760, 470, 26 + rows.length * 38);
      rows.forEach(function (r2, i) { U.T(g2, r2[0], 36, 798 + i * 38, 24, '#ffffff', 'left', U.font, '#120a30', 4); U.T(g2, r2[1], 466, 798 + i * 38, 24, '#ffe8a0', 'right', U.font, '#120a30', 4); });
      g2.globalAlpha = 1;
    }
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
    if (Z.banner) {
      var B2 = Z.banner, u = 1 - B2.t / B2.T, a = Math.min(1, B2.t / 20, u * 8), sl = (1 - Math.min(1, u * 6)) * 300;
      g2.globalAlpha = a; g2.fillStyle = 'rgba(10,4,24,0.6)'; g2.fillRect(0, 330, 1920, 130); g2.fillStyle = B2.c; g2.fillRect(0, 330, 1920, 4); g2.fillRect(0, 456, 1920, 4);
      U.T(g2, B2.s, 960 + sl, 416, 72, B2.c, 'center', U.MIN || U.font, '#120a30', 10); if (B2.sub) U.T(g2, B2.sub, 960 - sl, 448, 24, '#ffffff', 'center', U.SERIF || U.font, '#120a30', 4); g2.globalAlpha = 1;
    }
    // ひとこと
    if (Z.speech) {
      var S = Z.speech, sa = Math.min(1, S.t / 12);
      g2.globalAlpha = sa; g2.fillStyle = 'rgba(18,10,48,0.84)'; g2.fillRect(540, 840, 1040, 110); g2.strokeStyle = COL[S.who] || '#ffffff'; g2.lineWidth = 4; g2.strokeRect(540, 840, 1040, 110);
      if (U.drawFace && S.who !== 'hakobi') U.drawFace(g2, S.who, 'normal', 'hud', 556, 852, 120, 86); else if (S.who === 'hakobi') face(g2, 556, 852, 120, 86, 'normal', t);
      U.T(g2, NM[S.who] || '', 700, 882, 30, COL[S.who] || '#ffffff', 'left', U.MIN || U.font, '#120a30', 5); U.T(g2, S.text, 700, 930, S.text.length > 24 ? 28 : 32, '#ffffff', 'left', U.font, '#120a30', 5);
      g2.globalAlpha = 1;
    }
    if (Z.paused) { g2.fillStyle = 'rgba(6,2,20,0.45)'; g2.fillRect(0, 0, 1920, 1080); }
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

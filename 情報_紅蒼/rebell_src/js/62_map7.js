// 第7章のマップ（62_map.js の CH[6]。日置・市来・串木野）の、動く物と、はじめて来たときの「青い線」。2027-01-02
//   下絵は 09_map7_art.js（tools/make_world_map7.py が描く）。岸の線・線路・風車の場所（REBELL_MAP7_DATA）も、そこに入っている。座標は下絵の 1 ドット = 2
//   R.Map7.under(g, m, C)  下絵のすぐ上: 西の海へかたむく紅い月と、浜までのびる光の道・岸に寄せる波・甑島の船・漁船の灯・電車・新幹線・風車の羽根・窯のけむり・冠岳の霧・カモメ
//   R.Map7.ring()          何も出さない（第6章の「時の輪」は、もう集め終わっている）
//   R.Map7.over(g, m)      はじめて来たとき: 白い頁に、青い線が一本 引かれて、それが吹上浜から羽島までの岸になり、線から夜明け前の色がしみ出す
//     （「第6章 完」の絵の、「白い頁に、青い線が 一本。―― それは、海に 似ていた。」の つづき。この見せ方は、作り手の案）
//   ぼかし（shadowBlur・filter）は使わない（iPhone の Safari で重い・くずれる）。光は、先に作った丸い絵を重ねる
(function () {
  'use strict';
  var R = window.REBELL, PI = Math.PI, clamp = R.clamp, D = window.REBELL_MAP7_DATA || { coast: [], rail: [], wind: [] };
  var MOON = [330, 262, 27], PATHX = [352, 312, 655, 470];      // 月のまん中と大きさ・光の道（月の下 → 吹上浜）
  function lens(P) { var L = [0], i; for (i = 1; i < P.length; i++) L.push(L[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); return L; }
  function on(P, L, d) { var k = 1; d = clamp(d, 0, L[L.length - 1]); while (k < P.length - 1 && d > L[k]) k++; var u = (d - L[k - 1]) / (L[k] - L[k - 1] || 1); return [P[k - 1][0] + (P[k][0] - P[k - 1][0]) * u, P[k - 1][1] + (P[k][1] - P[k - 1][1]) * u]; }
  var LINE = D.coast.slice().reverse(), LL = LINE.length > 1 ? lens(LINE) : null;      // 南（吹上浜）→ 北（羽島の先）
  var BEACH = D.coast.filter(function (p) { return p[0] > 625 && p[1] > 326; }), RAIL = D.rail.slice().sort(function (a, b) { return lens(b)[b.length - 1] - lens(a)[a.length - 1]; }).slice(0, 2), RL = RAIL.map(lens);
  var FERRY = [[486, 198], [452, 214], [380, 224], [280, 228], [160, 222], [-20, 206]], FL = lens(FERRY);
  function rng(s) { return function () { s = (s * 16807) % 2147483647; return s / 2147483647; }; }
  var glow = null, moon = null, puff = null, GL = [], BOAT = [[272, 348], [214, 300], [286, 392], [120, 300], [470, 330]], page = null, px = null;
  function disc(S, n) { var c = R.mk(n, n), x = c.getContext('2d'), q = x.createRadialGradient(n / 2, n / 2, 0, n / 2, n / 2, n / 2); S.forEach(function (e) { q.addColorStop(e[0], e[1]); }); x.fillStyle = q; x.fillRect(0, 0, n, n); return c; }
  function build() {
    var r = rng(91), i, j, k, x, h;
    glow = disc([[0, 'rgba(255,236,180,1)'], [0.25, 'rgba(255,200,110,.5)'], [1, 'rgba(255,170,80,0)']], 64); puff = disc([[0, 'rgba(255,255,255,.9)'], [0.5, 'rgba(255,255,255,.4)'], [1, 'rgba(255,255,255,0)']], 64);
    // 紅い月（ドットの丸。下へいくほど、横のしまで切れる。第2章・第5章の地図の月と同じ形）
    moon = R.mk(60, 60); x = moon.getContext('2d');
    for (j = -MOON[2]; j <= MOON[2]; j++) { h = Math.round(Math.sqrt(MOON[2] * MOON[2] - j * j)); k = (j + MOON[2]) / (2 * MOON[2]); if ((k > 0.5 && j % 4 === 0) || (k > 0.78 && j % 2 === 0)) continue; x.fillStyle = k < 0.3 ? '#ff5a78' : k < 0.6 ? '#ec3658' : '#c81e48'; x.fillRect(30 - h, 30 + j, h * 2, 1); }
    x.fillStyle = '#ff8c9c'; [[-15, -14, 9], [-17, -13, 12], [-17, -12, 11], [-15, -11, 8]].forEach(function (q) { x.fillRect(30 + q[0], 30 + q[1], q[2], 1); });
    for (i = 0; i < 130; i++) { k = Math.pow(i / 130, 0.9); GL.push([k, (r() - 0.5) * (22 + 26 * k), r() * 6.3, 0.03 + r() * 0.04, 3 + r() * 9 * (0.5 + k) | 0]); }      // 光の道の、きらめき
  }
  function dot(g, x, y, w, h, c) { g.fillStyle = c; g.fillRect(Math.round(x) * 2, Math.round(y) * 2, w * 2, h * 2); }
  function lamp(g, x, y, s, a) { g.globalCompositeOperation = 'lighter'; g.globalAlpha = a; g.drawImage(glow, x * 2 - s / 2, y * 2 - s / 2, s, s); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; }
  function train(g, P, L, d, n, gap, c1, c2, al) { for (var i = 0; i < n; i++) { var q = d - i * gap; if (q < 0 || q > L[L.length - 1]) continue; var p = on(P, L, q); g.globalAlpha = al; dot(g, p[0] - 2, p[1] - 2, 5, 3, '#0c0a20'); dot(g, p[0] - 2, p[1] - 3, 4, 3, c1); dot(g, p[0] - 1, p[1] - 2, 1, 1, c2); dot(g, p[0] + 1, p[1] - 2, 1, 1, c2); } g.globalAlpha = 1; }
  function under(g, m) {
    var t = m.t, i, p, u, a, x, y, k; if (!glow) build();
    g.save(); g.imageSmoothingEnabled = false; g.lineCap = 'round'; g.lineJoin = 'round';
    // 月と、光の道
    g.globalAlpha = 0.95; g.drawImage(moon, (MOON[0] - 30) * 2, Math.round(MOON[1] - 30 + Math.sin(t * 0.008)) * 2, 120, 120);
    for (i = 0; i < GL.length; i++) {
      p = GL[i]; a = Math.sin(t * p[3] + p[2]); if (a < -0.15) continue; k = p[0]; x = MOON[0] + 4 + (PATHX[2] - 14 - MOON[0]) * k * k * 0.55 + (PATHX[2] - 14 - MOON[0]) * k * 0.45 + p[1] * (1 - 0.45 * k); y = MOON[1] + 32 + (PATHX[3] - MOON[1] - 32) * k;
      g.globalAlpha = (0.30 + 0.55 * Math.max(0, a)) * (1 - 0.42 * k); dot(g, x - p[4] / 2 + Math.sin(t * 0.03 + p[2]) * 2, y, p[4], 1, i % 5 ? '#ff5478' : '#ffc0b8');
    } g.globalAlpha = 1;
    // 岸に寄せる波（二重。寄せて、消える）
    for (k = 0; k < 2; k++) {
      u = (t / 210 + k * 0.5) % 1; a = Math.sin(PI * u); g.globalAlpha = 0.75 * a; g.strokeStyle = '#e8fbff'; g.lineWidth = 3; g.beginPath();
      for (i = 0; i < BEACH.length; i++) { p = BEACH[i]; x = (p[0] - 11 * (1 - u) - 1 + Math.sin(p[1] * 0.11 + k * 2) * 2.2) * 2; if (i) g.lineTo(x, p[1] * 2); else g.moveTo(x, p[1] * 2); } g.stroke();
    } g.globalAlpha = 1;
    // 甑島への船・漁船の灯
    u = (t * 0.10) % (FL[FL.length - 1] * 2.4); if (u < FL[FL.length - 1]) { p = on(FERRY, FL, u); dot(g, p[0] - 6, p[1], 13, 3, '#f4f6ff'); dot(g, p[0] - 3, p[1] - 2, 7, 2, '#dfe6ff'); dot(g, p[0] - 5, p[1] + 2, 11, 1, '#3a78c8'); dot(g, p[0] + 8, p[1] + 1, 8, 1, 'rgba(190,230,255,.5)'); lamp(g, p[0], p[1], 46, 0.5); }
    for (i = 0; i < BOAT.length; i++) { p = BOAT[i]; x = p[0] + Math.sin(t * 0.004 + i * 2) * 7; y = p[1] + Math.round(Math.sin(t * 0.04 + i)); dot(g, x - 3, y, 7, 2, '#c8d0ec'); dot(g, x - 1, y - 2, 2, 2, '#8a92b8'); lamp(g, x, y - 2, 70 + 8 * Math.sin(t * 0.09 + i * 3), 0.8); dot(g, x - 2, y + 4, 5, 1, 'rgba(255,230,160,.5)'); }
    // 電車
    for (i = 0; i < RAIL.length; i++) train(g, RAIL[i], RL[i], (t * (i ? 0.34 : 0.42) + i * 300) % (RL[i][RL[i].length - 1] + 220), 3, 5.4, i ? '#ffe9a0' : '#ff6a78', '#fff6d0', 1);
    // 風車
    g.strokeStyle = '#f2f6ff'; g.lineWidth = 2.4;
    for (i = 0; i < D.wind.length; i++) { p = D.wind[i]; a = t * 0.045 + i * 0.7; g.beginPath(); for (k = 0; k < 3; k++) { g.moveTo(p[0] * 2 + 1, p[1] * 2 + 1); g.lineTo(p[0] * 2 + 1 + Math.cos(a + k * 2.094) * 11, p[1] * 2 + 1 + Math.sin(a + k * 2.094) * 11); } g.stroke(); if (((t + i * 9) >> 5) % 3 === 0) dot(g, p[0], p[1], 1, 1, '#ff3c58'); }
    // 窯のけむり（美山）・冠岳の霧
    for (i = 0; i < 7; i++) { u = (t * 0.0036 + i / 7) % 1; g.globalAlpha = 0.34 * Math.sin(PI * u); k = 14 + 44 * u; g.drawImage(puff, 779 * 2 + 46 * u * u - Math.sin(u * 7 + i) * 5 - k / 2, 290 * 2 - 74 * u - k / 2, k, k); }
    for (i = 0; i < 7; i++) { u = (t * 0.0007 + i * 0.173) % 1; g.globalAlpha = 0.24 * Math.sin(PI * u); g.drawImage(puff, 1180 + 300 * u - 90, 214 + (i % 4) * 22 + Math.sin(t * 0.006 + i) * 5, 190, 42); } g.globalAlpha = 1;
    // カモメ（串木野の港と、羽島の浦）
    g.strokeStyle = '#ffffff'; g.lineWidth = 2.6;
    for (i = 0; i < 6; i++) { a = t * 0.011 + i * 1.3; x = (i < 4 ? 900 : 760) + Math.cos(a) * (56 + i * 9); y = (i < 4 ? 330 : 300) + Math.sin(a) * 24; u = Math.sin(t * 0.22 + i * 2) * 4; g.beginPath(); g.moveTo(x - 8, y - u); g.quadraticCurveTo(x - 3, y - 4, x, y); g.quadraticCurveTo(x + 3, y - 4, x + 8, y - u); g.stroke(); }
    g.restore();
  }
  // ---- 白い頁と、青い線。m.rew = 残りのコマ、m.rewT = 全体のコマ
  function stroke(x, d) { var i, p; x.beginPath(); x.moveTo(LINE[0][0], LINE[0][1]); for (i = 1; i < LINE.length && LL[i] < d; i++) x.lineTo(LINE[i][0], LINE[i][1]); p = on(LINE, LL, d); x.lineTo(p[0], p[1]); x.stroke(); return p; }
  function over(g, m) {
    var T = m.rewT, t = T - m.rew, lg = T > 200, u, v, w, p, i, r, q; if (!LL) return;
    if (!page) { page = R.mk(960, 540); px = page.getContext('2d'); }
    u = lg ? clamp((t - 64) / 176, 0, 1) : clamp(t / 46, 0, 1); u = u * u * (3 - 2 * u); v = lg ? clamp((t - 262) / 138, 0, 1) : clamp((t - 46) / 64, 0, 1); if (T === 90 && m.rew <= 24) { u = 1; v = clamp(1 - m.rew / 24, 0, 1); }      // T = 90: 決定で とばした
    px.globalCompositeOperation = 'source-over'; px.globalAlpha = 1; px.fillStyle = '#fbf9f3'; px.fillRect(0, 0, 960, 540);
    r = rng(7); px.fillStyle = '#efeadf'; for (i = 0; i < 260; i++) px.fillRect(r() * 960 | 0, r() * 540 | 0, 1 + r() * 4 | 0, 1);      // 紙の目
    px.lineCap = 'round'; px.lineJoin = 'round';
    if (v > 0) {      // 線から、色がしみ出す（ふちは、うすい線を十二回 重ねて、水彩のように）
      w = 1500 * v * v + 30 * v; px.globalCompositeOperation = 'destination-out'; px.strokeStyle = '#000';
      for (i = 0; i < 12; i++) { px.globalAlpha = 0.07 + 0.03 * i; px.lineWidth = Math.max(1, w - i * (1.5 + 12 * Math.min(1, v * 3))); stroke(px, LL[LL.length - 1]); } px.globalAlpha = 1; px.lineWidth = Math.max(1, w - 12 * (1.5 + 12 * Math.min(1, v * 3))); stroke(px, LL[LL.length - 1]);
      if (v > 0.86) { px.globalAlpha = (v - 0.86) / 0.14; px.fillRect(0, 0, 960, 540); }
      px.globalAlpha = 1; px.globalCompositeOperation = 'source-over';
    }
    g.imageSmoothingEnabled = false; g.drawImage(page, 0, 0, 1920, 1080);
    if (u > 0 && v < 1) {
      g.save(); g.scale(2, 2); g.lineCap = 'round'; g.lineJoin = 'round'; q = LL[LL.length - 1] * u;
      g.globalAlpha = 0.20 * (1 - v); g.lineWidth = 9; g.strokeStyle = '#3f8ef0'; stroke(g, q); g.globalAlpha = 1 - v; g.lineWidth = 3; g.strokeStyle = '#2468d8'; p = stroke(g, q);
      if (u < 1) { g.globalAlpha = 1; g.fillStyle = '#1b4fb4'; g.beginPath(); g.arc(p[0], p[1], 3 + Math.sin(t * 0.5) * 0.6, 0, PI * 2); g.fill(); g.globalAlpha = 0.35; g.fillStyle = '#6ab4ff'; g.beginPath(); g.arc(p[0], p[1], 9, 0, PI * 2); g.fill(); }
      g.restore();
    }
    g.globalAlpha = 1;
  }
  function rewTick(m, C) {
    var t = m.rewT - m.rew, lg = m.rewT > 200; if (lg && t === 64) R.snd('chime');
    if (!m.iro7 && (t >= (lg ? 262 : 46) || m.rewT === 90)) { m.iro7 = true; R.snd('levelup'); R.bgm(C.bgm || 'title'); }
  }
  R.Map7 = { under: under, ring: function () { }, over: over, rewTick: rewTick };
})();

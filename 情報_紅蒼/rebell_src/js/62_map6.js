// 第6章のマップ（62_map.js の CH[5]。KAGOSHIMA CITY の過去編）の、動く物と、時の巻きもどし。2026-12-25
//   下絵は 09_map6_art.js（tools/make_world_map6.py が描く。第1章の下絵と、形も場所も同じで、昼の光）。座標は 1920x1080（下絵の 1 ドット = 2）
//   R.Map6.under(g, m, C)  下絵のすぐ上: 雲の影・海のきらめき・フェリー・小舟・路面電車・電車・カモメ・トンビ・桜島の煙・
//                          学園のまわりの「色の抜けた」円（はじめのマス = 玉龍学園をクリアすると、色がもどる）・いちばん上の白い雲
//   R.Map6.ring(g, m, C)   時の輪（四つに割れた輪）。集めたかけら = クリアしたマスの数（四つのかけら・時の輪の見せ方は、私の案）
//   R.Map6.over(g, m)      はじめて来たときの、時の巻きもどし: 第1章の夜の地図が、時計の針の動きで、昼の地図に変わる（m.rew = 残りのコマ、m.rewT = 全体のコマ）
(function () {
  'use strict';
  var R = window.REBELL, G = R.game, U = R.UI, T = U.T, PI = Math.PI, clamp = R.clamp;
  var GOLD = '#ffd36a', INK = '#12304e';
  // 動く物の道すじ（下絵の座標。make_world_map6.py --lines が印字した物の写し）
  var TRAM = [[[526, 190], [509, 203], [475, 230], [454, 252], [444, 270], [437, 287], [431, 303], [424, 317], [416, 327], [402, 338], [382, 349], [356, 360], [322, 370], [294, 380], [271, 389], [252, 399], [235, 409], [228, 427], [229, 454], [234, 479], [241, 503], [250, 528], [258, 554]],
    [[372, 355], [371, 368], [367, 395], [366, 421], [367, 448], [373, 473], [383, 497], [390, 523], [395, 553]]];
  var RAIL = [[[410, 184], [462, 184], [491, 186], [505, 188], [519, 186], [533, 182], [547, 174], [561, 164], [575, 153], [587, 140], [599, 126], [611, 112], [621, 96], [632, 80], [642, 63], [651, 45], [658, 32], [665, 19]],
    [[222, 556], [219, 493], [216, 442], [214, 405], [212, 384], [206, 359], [203, 347], [186, 328], [164, 302], [146, 274], [128, 243], [105, 206], [79, 166], [53, 130], [28, 100], [9, 81], [-8, 67]]];
  var FERRY = [[602, 217], [625, 226], [662, 239], [708, 252], [740, 259], [760, 263]], CR = [1784, 502], SC = [960, 248, 150, 86];      // CR = 桜島の火口、SC = 学園のまん中と、色の抜けた円の広さ
  function lens(P) { var L = [0], i; for (i = 1; i < P.length; i++) L.push(L[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); return L; }
  function on(P, L, d) { d = clamp(d, 0, L[L.length - 1]); for (var k = 1; k < P.length; k++) if (d <= L[k]) { var u = (d - L[k - 1]) / (L[k] - L[k - 1] || 1); return [P[k - 1][0] + (P[k][0] - P[k - 1][0]) * u, P[k - 1][1] + (P[k][1] - P[k - 1][1]) * u, P[k][0] - P[k - 1][0]]; } var e = P[P.length - 1]; return [e[0], e[1], 0]; }
  var TL = TRAM.map(lens), RL = RAIL.map(lens), FL = lens(FERRY);
  function rng(s) { return function () { s = (s * 16807) % 2147483647; return s / 2147483647; }; }
  // ---- 雲（やわらかいかたまりを重ねて 1 回だけ描く）と、その影
  var clouds = null, puff = null, gray = null, grayOf = null, glit = null;
  function build() {
    var r = rng(77), k, i, c, x, w, h;
    puff = R.mk(64, 64); x = puff.getContext('2d'); var gr = x.createRadialGradient(32, 32, 2, 32, 32, 32); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.5, 'rgba(255,255,255,.62)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = gr; x.fillRect(0, 0, 64, 64);
    clouds = [];
    for (k = 0; k < 4; k++) {
      w = 300 + k * 50; h = 150; c = R.mk(w, h); x = c.getContext('2d');
      for (i = 0; i < 46; i++) { var u = r(), a = 1 - Math.abs(u - 0.5) * 1.5, s = 26 + 58 * r() * a; x.globalAlpha = 0.72; x.drawImage(puff, w * (0.12 + 0.76 * u) - s / 2, h * (0.60 - 0.30 * r() * a) - s / 2, s, s * 0.86); }
      var sh = R.mk(w, h), y = sh.getContext('2d'); y.drawImage(c, 0, 0); y.globalCompositeOperation = 'source-in'; y.fillStyle = '#123052'; y.fillRect(0, 0, w, h);
      x.globalCompositeOperation = 'source-atop'; x.globalAlpha = 1; gr = x.createLinearGradient(0, 0, 0, h); gr.addColorStop(0.35, 'rgba(255,255,255,0)'); gr.addColorStop(0.9, 'rgba(120,150,196,.55)'); x.fillStyle = gr; x.fillRect(0, 0, w, h);      // 下の側は、うすい青
      clouds.push({ c: c, s: sh, w: w, h: h });
    }
    glit = []; r = rng(5); for (i = 0; i < 90; i++) { var gx = 1180 + r() * 720, gy = r() * 1070; if (gx > 1500 && gy > 230 && gy < 820) continue; glit.push([gx, gy, r() * 6.3, 0.03 + r() * 0.05, 1 + r() * 3 | 0]); }
  }
  // 学園のまわりの、色の抜けた絵（下絵から切り出して、色を消し、だ円の形にぼかす）
  function buildGray(img) {
    var w = SC[2] * 2, h = SC[3] * 2, c = R.mk(w, h), x = c.getContext('2d');
    x.imageSmoothingEnabled = false; x.drawImage(img, (SC[0] - SC[2]) / 2, (SC[1] - SC[3]) / 2, w / 2, h / 2, 0, 0, w, h);
    x.globalCompositeOperation = 'saturation'; x.fillStyle = '#808080'; x.fillRect(0, 0, w, h);
    x.globalCompositeOperation = 'multiply'; x.fillStyle = '#c3c9d8'; x.fillRect(0, 0, w, h);
    x.globalCompositeOperation = 'destination-in'; x.save(); x.translate(w / 2, h / 2); x.scale(1, h / w); var gr = x.createRadialGradient(0, 0, 0, 0, 0, w / 2); gr.addColorStop(0, '#000'); gr.addColorStop(0.84, '#000'); gr.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = gr; x.fillRect(-w, -w, w * 2, w * 2); x.restore();
    return c;
  }
  function dot(g, x, y, w, h, c) { g.fillStyle = c; g.fillRect(Math.round(x) * 2, Math.round(y) * 2, w * 2, h * 2); }      // 下絵と同じ大きさのドット
  function cars(g, P, L, d, n, gap, wh, c1, c2) {      // 線の上を走る、n 両の車
    for (var i = 0; i < n; i++) { var q = d - i * gap; if (q < 0 || q > L[L.length - 1]) continue; var p = on(P, L, q); dot(g, p[0] - 1, p[1] + 1, wh, 2, 'rgba(40,40,70,.35)'); dot(g, p[0] - 2, p[1] - 2, wh, 3, c1); dot(g, p[0] - 2, p[1] - 3, wh, 1, c2); }
  }
  function bird(g, x, y, s, f, col, sh) {      // 羽ばたく鳥（上から見た「へ」の字）と、地面の影
    if (sh) { g.strokeStyle = 'rgba(16,40,70,.22)'; g.lineWidth = 3; g.beginPath(); g.moveTo(x - s + sh, y + sh * 1.3); g.lineTo(x + sh, y + sh * 1.3 - 3); g.lineTo(x + s + sh, y + sh * 1.3); g.stroke(); }
    g.strokeStyle = col; g.lineWidth = 3.4; g.beginPath(); g.moveTo(x - s, y - f * s * 0.55); g.quadraticCurveTo(x - s * 0.45, y - s * 0.42 - f * 2, x, y); g.quadraticCurveTo(x + s * 0.45, y - s * 0.42 - f * 2, x + s, y - f * s * 0.55); g.stroke();
  }
  function done(C, k) { return !!(C.stages[k] != null && G.ranks && G.ranks[C.stages[k]]); }
  function colorK(m, C) {      // 学園の色: 0 = 抜けている、1 = もどった（クリアして帰ってきたときは、2 秒ほどかけて広がる）
    if (!done(C, 0)) return 0;
    return m.colorNew && m.wait > 0 ? clamp((m.colorNew - m.wait - 36) / 120, 0, 1) : 1;
  }
  function under(g, m, C) {
    var t = m.t, i, p, x, y, k; if (!clouds) build();
    if (C.img && C.img.complete && C.img.naturalWidth && grayOf !== C.img) { grayOf = C.img; gray = buildGray(C.img); }
    g.save(); g.imageSmoothingEnabled = false; g.lineCap = 'round'; g.lineJoin = 'round';
    for (i = 0; i < glit.length; i++) { p = glit[i]; var gl = Math.sin(t * p[3] + p[2]); if (gl > 0.55) { g.globalAlpha = (gl - 0.55) * 1.9; g.fillStyle = '#fffbe2'; g.fillRect(Math.round(p[0] / 2) * 2, Math.round(p[1] / 2) * 2, 2 + p[4] * 4, 2); } }      // 海のきらめき
    g.globalAlpha = 1;
    // 電車と路面電車
    for (i = 0; i < 2; i++) { var RT = RL[i][RL[i].length - 1] + 260, rd = (t * (i ? 0.46 : 0.52) + i * 300) % RT; cars(g, RAIL[i], RL[i], i ? rd - 60 : RT - rd - 90, i ? 5 : 3, 6, 5, i ? '#dfe8f0' : '#e8ecec', i ? '#3f7fc4' : '#7f97a8'); }
    for (i = 0; i < 6; i++) { k = i < 4 ? 0 : 1; var TT = TL[k][TL[k].length - 1], td = (t * 0.17 + i * (k ? 110 : 118)) % (TT * 2); if (td > TT) td = TT * 2 - td; cars(g, TRAM[k], TL[k], td, 2, 4, 4, i % 3 === 1 ? '#f0d24c' : '#fbf3da', i % 3 === 1 ? '#fff0a8' : '#4f9a5c'); }
    // フェリー（港で少し休んで、行ったり来たり）と、小さな舟
    var FT = FL[FL.length - 1], cyc = (t * 0.16) % (FT * 2 + 60), fd = cyc < 30 ? 0 : cyc < 30 + FT ? cyc - 30 : cyc < 60 + FT ? FT : FT * 2 + 60 - cyc, dir = cyc < 45 + FT ? 1 : -1, mv = fd > 0.5 && fd < FT - 0.5; p = on(FERRY, FL, fd);
    if (mv) for (i = 1; i < 12; i++) { g.globalAlpha = 0.5 * (1 - i / 12); dot(g, p[0] - dir * (8 + i * 2.4), p[1] - 1 - dir * i * 0.8 + (i % 2), 2, 1, '#ffffff'); dot(g, p[0] - dir * (8 + i * 2.4), p[1] + 1 - dir * i * 0.8 + i * 0.35, 2, 1, '#ffffff'); }
    g.globalAlpha = 1; dot(g, p[0] - 7, p[1] + 1, 16, 2, 'rgba(10,50,90,.35)'); dot(g, p[0] - 8, p[1] - 1, 16, 2, '#f8f6ee'); dot(g, p[0] - 7, p[1] + 1, 14, 1, '#c8483c'); dot(g, p[0] - 5, p[1] - 3, 10, 2, '#e8eef2'); dot(g, p[0] - 4, p[1] - 2, 8, 1, '#5f8fb0'); dot(g, p[0] - dir * 2 - 1, p[1] - 5, 2, 2, '#f08c3c');
    [[690, 330, 0], [716, 176, 2], [640, 424, 4], [702, 468, 1], [688, 118, 3], [742, 380, 5], [664, 512, 2]].forEach(function (q, j) { var sx = q[0] + Math.sin(t * 0.004 + q[2]) * 9, sy = q[1] + Math.sin(t * 0.03 + q[2]) * 0.6; dot(g, sx - 3, sy + 1, 7, 1, 'rgba(255,255,255,.45)'); dot(g, sx - 2, sy - 1, 5, 2, '#fbf8ee'); dot(g, sx - 1, sy - (j % 2 ? 6 : 3), 1, j % 2 ? 5 : 2, j % 2 ? '#ffffff' : '#4a90b8'); if (j % 2) dot(g, sx, sy - 5, 2, 3, '#ffffff'); });
    // 学園: 昼休みの人かげ（色がもどってから）
    var ck = colorK(m, C);
    if (ck > 0.6) for (i = 0; i < 12; i++) { x = 440 + (i * 37) % 46 + Math.sin(t * 0.012 * (1 + i % 3) + i * 2) * 6; y = 131 + (i * 23) % 15 + Math.cos(t * 0.010 + i) * 2; dot(g, x + 1, y + 1, 1, 1, 'rgba(60,50,60,.4)'); dot(g, x, y - 1, 1, 2, i % 2 ? '#2e3c74' : '#ffffff'); dot(g, x, y - 2, 1, 1, '#3a2a28'); }
    if (gray && ck < 1) {      // 色の抜けた円と、止まった時計
      g.globalAlpha = 1 - ck; g.drawImage(gray, SC[0] - SC[2], SC[1] - SC[3]); g.globalAlpha = (1 - ck) * 0.9;
      g.setLineDash([14, 10]); g.lineDashOffset = -t * 0.12; g.lineWidth = 3; g.strokeStyle = '#fff3c4'; g.beginPath(); g.ellipse(SC[0], SC[1], SC[2] - 6, SC[3] - 5, 0, 0, PI * 2); g.stroke(); g.setLineDash([]);
      clock(g, SC[0] - 88, SC[1] - 6, 46, -PI / 2 + (ck > 0 ? ck * PI * 4 : Math.max(0, Math.sin(t * 0.10)) * 0.05 * (t % 63 < 20 ? 1 : 0)), -PI / 2 + ck * PI / 3, (1 - ck * ck) * 0.92);      // 正午で止まったまま。色がもどるとき、針が動きだす
    }
    if (ck > 0 && ck < 1) for (i = 0; i < 3; i++) { var rk = ck * 1.3 - i * 0.15; if (rk > 0 && rk < 1) { g.globalAlpha = 0.9 * (1 - rk); g.lineWidth = 9 - i * 2; g.strokeStyle = i % 2 ? '#ffffff' : GOLD; g.beginPath(); g.ellipse(SC[0], SC[1], SC[2] * (0.3 + rk * 3), SC[3] * (0.3 + rk * 3), 0, 0, PI * 2); g.stroke(); } }
    g.globalAlpha = 1;
    // カモメとトンビ
    for (i = 0; i < 9; i++) { var a = t * (0.006 + i % 3 * 0.0016) + i * 2.1, bx = 1320 + (i * 97) % 220 + Math.cos(a) * (70 + i * 9), by = (i < 5 ? 420 : 820) + (i * 53) % 130 + Math.sin(a * 1.3) * 46; bird(g, bx, by, 9 + i % 3 * 2, Math.sin(t * 0.17 + i * 1.7) * 0.6, '#ffffff', 16); }
    p = t * 0.0075; bird(g, 640 + Math.cos(p) * 116, 420 + Math.sin(p) * 60, 21, Math.sin(t * 0.02) * 0.12, '#6b4a34', 34);
    // 桜島の煙（白い。東へながれる）
    g.imageSmoothingEnabled = true;
    for (i = 0; i < 26; i++) { var s = ((t * 0.0011 + i / 26) % 1), r0 = 13 + 74 * s; x = CR[0] + 6 + 118 * s + Math.sin(i * 7.7 + t * 0.006) * (4 + 16 * s); y = CR[1] - 8 - 330 * Math.pow(s, 0.86) + Math.cos(i * 5.1) * 9; g.globalAlpha = 0.62 * Math.min(1, s * 9) * Math.pow(1 - s, 0.8); g.drawImage(puff, x - r0, y - r0 * 0.86, r0 * 2, r0 * 1.72); }
    // 雲の影と、高い所の雲（ゆっくり東へ）
    [[0, 120, 0.21, 0], [620, 610, 0.17, 1], [1210, 930, 0.24, 2], [1500, 60, 0.19, 3], [330, 890, 0.22, 1]].forEach(function (q, j) {
      var K = clouds[q[3]], W = 1920 + 900, cx = (q[0] + t * q[2]) % W - 520, cy = q[1]; g.globalAlpha = 0.22; g.drawImage(K.s, cx + 70, cy + 96, K.w * 1.5, K.h * 1.5); g.globalAlpha = j === 1 ? 0.42 : 0.66; g.drawImage(K.c, cx, cy - 70, K.w * 1.5, K.h * 1.5);
    });
    g.restore();
  }
  // 時計の文字盤（線だけ）
  function clock(g, x, y, r, am, ah, al) {
    var i, a; g.save(); g.globalAlpha = al; g.translate(x, y); g.lineCap = 'round';
    g.fillStyle = 'rgba(18,24,52,.34)'; g.beginPath(); g.arc(0, 0, r, 0, PI * 2); g.fill(); g.lineWidth = Math.max(3, r * 0.07); g.strokeStyle = '#fff3c4'; g.stroke();
    for (i = 0; i < 12; i++) { a = i * PI / 6; var q = i % 3 ? 0.84 : 0.74; g.lineWidth = Math.max(2, r * (i % 3 ? 0.04 : 0.07)); g.beginPath(); g.moveTo(Math.cos(a) * r * q, Math.sin(a) * r * q); g.lineTo(Math.cos(a) * r * 0.92, Math.sin(a) * r * 0.92); g.stroke(); }
    g.strokeStyle = GOLD; g.lineWidth = Math.max(4, r * 0.10); g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(ah) * r * 0.46, Math.sin(ah) * r * 0.46); g.stroke();
    g.strokeStyle = '#ffffff'; g.lineWidth = Math.max(3, r * 0.06); g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(am) * r * 0.70, Math.sin(am) * r * 0.70); g.stroke();
    g.fillStyle = '#ffffff'; g.beginPath(); g.arc(0, 0, r * 0.08, 0, PI * 2); g.fill(); g.restore();
  }
  // 時の輪: 四つに割れた輪。集めたかけらは、金色に光る
  function ring(g, m, C) {
    var x = 1580, y = 122, r = 62, t = m.t, n = 0, k, a0, a1; g.save(); g.lineCap = 'butt';
    U.panel(g, 1486, 30, 314, 184, 16, 'rgba(14,8,40,.72)', 'rgba(255,211,106,.7)', 3);
    for (k = 0; k < C.NODE.length; k++) {
      var got = done(C, k); if (got) n++; a0 = -PI / 2 + k * PI / 2 + 0.10; a1 = a0 + PI / 2 - 0.20; var pop = got && m.newT > 0 && m.wait <= 0 && k === m.at ? Math.sin(t * 0.3) * 4 : 0;
      if (got) { g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.30 + 0.10 * Math.sin(t * 0.06 + k); g.lineWidth = 26; g.strokeStyle = GOLD; g.beginPath(); g.arc(x, y, r + pop, a0, a1); g.stroke(); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; g.lineWidth = 14; g.strokeStyle = '#fff2c0'; g.beginPath(); g.arc(x, y, r + pop, a0, a1); g.stroke(); g.lineWidth = 6; g.strokeStyle = '#e0962c'; g.beginPath(); g.arc(x, y, r - 5 + pop, a0, a1); g.stroke(); }
      else { g.globalAlpha = 0.75; g.lineWidth = 3; g.strokeStyle = '#a99ac8'; g.setLineDash([7, 6]); g.beginPath(); g.arc(x, y, r + 6, a0, a1); g.stroke(); g.beginPath(); g.arc(x, y, r - 7, a0, a1); g.stroke(); g.setLineDash([]); g.globalAlpha = 1; }
    }
    T(g, String(n), x - 12, y + 16, 46, n ? GOLD : '#e8e0ff', 'center', U.font, '#120a30', 6); T(g, '/4', x + 22, y + 16, 26, '#e8e0ff', 'center', U.font, '#120a30', 5);
    T(g, '時の輪', 1664, 108, 32, '#ffffff', 'left', U.font, '#120a30', 6); T(g, 'かけら', 1664, 146, 26, GOLD, 'left', U.font, '#120a30', 5);
    g.restore();
  }
  // 時の巻きもどし
  function over(g, m) {
    if (!(m.rew > 0)) return;
    var N = m.rewT, u = 1 - m.rew / N, first = N > 120, F = first ? 1 : 1.55, w = R.ease(clamp((u - 0.12 * F) / (0.48 * F), 0, 1)), S = PI * 2 * w, c0 = R.MAP_DEBUG.CH[0], cx = 960, cy = 540, al = 1 - clamp((u - 0.60 * F) / (0.12 * (first ? 1 : 0.5)), 0, 1);
    g.save(); g.imageSmoothingEnabled = false;
    if (w < 1) {      // 針がまだ通っていない所は、第1章の夜の地図
      g.save(); g.beginPath(); g.moveTo(cx, cy); g.arc(cx, cy, 1300, -PI / 2, -PI / 2 + PI * 2 - S); g.closePath(); g.clip();
      if (c0.img && c0.img.complete && c0.img.naturalWidth) g.drawImage(c0.img, 0, 0, 1920, 1080); else { g.fillStyle = '#140a30'; g.fillRect(0, 0, 1920, 1080); }
      g.fillStyle = 'rgba(8,4,26,.28)'; g.fillRect(0, 0, 1920, 1080); g.restore();
    }
    var ah = -PI / 2 - S, am = -PI / 2 - S * 12, i;
    g.globalAlpha = al; g.globalCompositeOperation = 'lighter'; g.lineCap = 'round';
    if (w > 0 && w < 1) for (i = 0; i < 10; i++) { g.globalAlpha = al * 0.10 * (1 - i / 10); g.fillStyle = '#ffe9a8'; g.beginPath(); g.moveTo(cx, cy); g.arc(cx, cy, 1300, ah + i * 0.012, ah + (i + 1) * 0.012 + 0.002); g.closePath(); g.fill(); }      // 針の光の尾
    g.globalCompositeOperation = 'source-over'; g.globalAlpha = al;
    var r = 400 * (0.86 + 0.14 * R.ease(clamp(u / 0.14, 0, 1))) * (1 + 0.5 * (1 - al)); g.globalAlpha = al * clamp(u / 0.08, 0, 1);
    g.lineWidth = 6; g.strokeStyle = '#ffe9a8'; g.beginPath(); g.arc(cx, cy, r, 0, PI * 2); g.stroke(); g.lineWidth = 2; g.beginPath(); g.arc(cx, cy, r + 18, 0, PI * 2); g.stroke();
    for (i = 0; i < 60; i++) { var a = i * PI / 30, q = i % 5 ? 0.95 : 0.88; g.lineWidth = i % 5 ? 3 : 8; g.beginPath(); g.moveTo(cx + Math.cos(a) * r * q, cy + Math.sin(a) * r * q); g.lineTo(cx + Math.cos(a) * r * 0.98, cy + Math.sin(a) * r * 0.98); g.stroke(); }
    function hand(a, len, wd, col) { g.strokeStyle = 'rgba(18,10,48,.8)'; g.lineWidth = wd + 8; g.beginPath(); g.moveTo(cx - Math.cos(a) * 40, cy - Math.sin(a) * 40); g.lineTo(cx + Math.cos(a) * len, cy + Math.sin(a) * len); g.stroke(); g.strokeStyle = col; g.lineWidth = wd; g.stroke(); }
    hand(ah, r * 0.62, 16, GOLD); hand(am, r * 0.90, 9, '#ffffff'); g.fillStyle = '#ffffff'; g.beginPath(); g.arc(cx, cy, 16, 0, PI * 2); g.fill();
    if (first) {
      var ta = clamp((u - 0.08) / 0.06, 0, 1) * (1 - clamp((u - 0.52) / 0.06, 0, 1)), tb = clamp((u - 0.68) / 0.06, 0, 1) * (1 - clamp((u - 0.94) / 0.06, 0, 1));
      g.globalAlpha = ta; if (ta > 0) T(g, '時が、巻きもどる――', cx, 1010, 46, '#ffffff', 'center', U.font, '#120a30', 9);
    }
    var fl = clamp((u - 0.55 * F) / (0.05 * F), 0, 1) * al; if (fl > 0) { g.globalAlpha = fl * 0.8; g.fillStyle = '#fffbea'; g.fillRect(0, 0, 1920, 1080); }
    if (first && tb > 0) {      // 駅の名前にかからないように下へ。うしろに、うすい帯をしく
      g.globalAlpha = tb; var bd = g.createLinearGradient(0, 910, 0, 1080); bd.addColorStop(0, 'rgba(18,48,78,0)'); bd.addColorStop(0.5, 'rgba(18,48,78,.56)'); bd.addColorStop(1, 'rgba(18,48,78,.74)'); g.fillStyle = bd; g.fillRect(0, 910, 1920, 170);
      T(g, '紅い月が のぼるまえの、鹿児島。', cx, 1022 + (1 - tb) * 10, 58, '#ffffff', 'center', U.font, INK, 12);
    }
    g.restore();
  }
  // 巻きもどしのあいだの、針の音（はやくなっていく）
  function rewTick(m, C) { var u = 1 - m.rew / m.rewT, F = m.rewT > 120 ? 1 : 1.55, iv = u < 0.12 * F ? 24 : Math.max(4, Math.round(16 - 18 * u / F)); if (u < 0.58 * F && m.rew % iv === 0) R.snd('tick'); if (!m.day6 && u >= 0.60 * F) { m.day6 = true; R.snd('levelup'); R.bgm(C.bgm); } }
  R.Map6 = { under: under, ring: ring, over: over, rewTick: rewTick, clock: clock, SC: SC, colorK: colorK };
})();

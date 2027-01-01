// 第6章のマップ（62_map.js の CH[5]。KAGOSHIMA CITY の過去編）の、動く物と、時の巻きもどし。2026-12-25
//   下絵は 09_map6_art.js（tools/make_world_map6.py が描く。第1章の下絵と、形も場所も同じで、昼の光）。座標は 1920x1080（下絵の 1 ドット = 2）
//   R.Map6.under(g, m, C)  下絵のすぐ上: 雲の影・海のきらめき・フェリー・小舟・路面電車・電車・カモメ・トンビ・桜島の煙・
//                          学園のまわりの「色の抜けた」円（はじめのマス = 玉龍学園をクリアすると、色がもどる）・いちばん上の白い雲
//                          空のマス（2 つめ）をクリアするまでは、城山から糸でつながれた三つの凧。クリアすると糸が切れて、町に風のすじが流れる（2026-12-27）
//                          城山のマス（3 つめ）をクリアするまでは、城山から橋までの坂だけが、夕方のまま止まっている。クリアすると日が沈んで、橋のむこうに赤いポストと鳩がのこる（2026-12-29）
//                          甲突川のマス（4 つめ）をクリアするまでは、川を 石の光が跳ねていって、途中で沈む。クリアすると、両岸に灯がともり、石の光が むこうから返ってくる（2027-01-01）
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
  function windK(m, C) {      // 空の風: 0 = 糸で留められている、1 = もどった（クリアして帰ってきたときは、2 秒ほどかけて広がる）
    if (!done(C, 1)) return 0;
    return m.windNew && m.wait > 0 ? clamp((m.windNew - m.wait - 40) / 110, 0, 1) : 1;
  }
  function duskIn(m, C) {      // 城山の、止まった夕方が見えている: 空をクリアしてから（はじめて帰ってきたときは、風がもどったあとに、うかび上がる）
    if (!done(C, 1)) return 0;
    return m.windNew && m.wait > 0 ? clamp((m.windNew - m.wait - 130) / 50, 0, 1) : 1;
  }
  function duskK(m, C) {      // 城山の日: 0 = 沈まない、1 = 沈んだ（クリアして帰ってきたときは、3 秒ほどかけて、灯が橋をわたり、日が沈む）
    if (!done(C, 2)) return 0;
    return m.duskNew && m.wait > 0 ? clamp((m.duskNew - m.wait - 30) / 190, 0, 1) : 1;
  }
  // ---- 空（2026-12-27、第2話「つながれた風」）: 城山の糸車に、糸で留められた三つの見張り凧と、もどった風
  //   凧とトンビは、上から見た同じ形の絵（24 の向き）。凧だけ、竹の骨と赤い布がある。凧は動かず、トンビは輪をかく
  var REEL = [604, 478], TAKO = [[470, 318, 0.6], [1002, 604, 2.4], [1182, 494, 4.1]], DIR = 24, BN = 56, birds = null, HILL = [], LEAF = [];
  var WING = [[2, -5], [6, -8], [11, -9.5], [16, -8], [20.5, -4], [17.5, -3.6], [20, -0.6], [16.6, -1], [18.4, 2.4], [14.6, 1.2], [15, 4], [10, 2.6], [5, 4], [2, 5]];
  function birdArt(fake) {
    var L = [], n, i, k, c, x, d, o, s, y; function poly(P, m, col) { x.fillStyle = col; x.beginPath(); P.forEach(function (q, j) { if (j) x.lineTo(q[0] * m, q[1]); else x.moveTo(q[0] * m, q[1]); }); x.closePath(); x.fill(); }
    for (n = 0; n < DIR; n++) {
      c = R.mk(BN, BN); x = c.getContext('2d'); x.translate(BN / 2, BN / 2); x.rotate(n / DIR * PI * 2);
      for (k = -1; k < 2; k += 2) {
        poly(WING, k, fake ? '#8a5a34' : '#7d5638'); poly([[14, -7.6], [20.5, -4], [17.5, -3.6], [20, -0.6], [16.6, -1], [18.4, 2.4], [14.6, 1.2], [15, 4], [12.4, 3]], k, '#3b2820'); poly([[3, -4], [9, -6.6], [13, -6], [9, -3.6], [4, -1.4]], k, fake ? '#c08a4c' : '#b08a62');
        poly([[0, 6], [2, 6], [5.4, 15], [0, 12.6]], k, fake ? '#6b4428' : '#5c402c');
      }
      poly([[-2.6, -8], [2.6, -8], [3, 0], [2, 8], [-2, 8], [-3, 0]], 1, fake ? '#6b4428' : '#6a4830'); poly([[-2, -8], [-1.6, -11], [0, -13], [1.6, -11], [2, -8]], 1, fake ? '#e0b050' : '#d8c4a4');
      if (fake) { x.strokeStyle = '#f0cc84'; x.lineWidth = 1.1; x.beginPath(); x.moveTo(-18, -5); x.lineTo(0, -4); x.lineTo(18, -5); x.moveTo(0, -8); x.lineTo(0, 13); x.stroke(); poly([[-4.4, -4], [4.4, -4], [3.6, 4.6], [-3.6, 4.6]], 1, '#d8242c'); poly([[-1.4, -1.4], [1.4, -1.4], [1.4, 1.6], [-1.4, 1.6]], 1, '#ffd66a'); }
      d = x.getImageData(0, 0, BN, BN); o = new Uint8Array(BN * BN); for (i = 0; i < o.length; i++) o[i] = d.data[i * 4 + 3] > 110 ? 1 : 0;      // ふちを、ドットの形にそろえて、こい線で囲む
      for (i = 0; i < o.length; i++) { k = i * 4; y = i / BN | 0; if (o[i]) d.data[k + 3] = 255; else if (i % BN && (i + 1) % BN && y && y < BN - 1 && (o[i - 1] || o[i + 1] || o[i - BN] || o[i + BN])) { d.data[k] = 36; d.data[k + 1] = 22; d.data[k + 2] = 26; d.data[k + 3] = 255; } else d.data[k + 3] = 0; }
      x.putImageData(d, 0, 0); s = R.mk(BN, BN); y = s.getContext('2d'); y.drawImage(c, 0, 0); y.globalCompositeOperation = 'source-in'; y.fillStyle = '#0e2444'; y.fillRect(0, 0, BN, BN); L.push({ c: c, s: s });
    } return L;
  }
  function buildSky() {
    var r = rng(41), i, u, w; birds = { t: birdArt(false), k: birdArt(true) };
    for (i = 0; i < 170; i++) { u = r(); w = (r() - 0.5) * (i % 5 ? 116 : 150) * (0.55 + 0.45 * Math.sin(PI * u)); HILL.push([772 - 226 * u + w * 0.87, 214 + 398 * u + w * 0.5, r()]); }      // 城山の木々
    for (i = 0; i < 64; i++) LEAF.push([r(), r(), 0.7 + r() * 0.6, r() * 6.3, r() < 0.5 ? '#4fa23e' : '#8ccc52']);
  }
  function soar(g, A, x, y, th, al, sh) {      // th = 向き（0 = 右）、sh = 町に落ちる影までの へだたり
    var n = ((Math.round((th / (PI * 2) + 0.25) * DIR) % DIR) + DIR) % DIR, w = BN * 2; x = Math.round((x - BN) / 2) * 2; y = Math.round((y - BN) / 2) * 2;
    if (sh) { g.globalAlpha = 0.30 * al; g.drawImage(A[n].s, x + sh + 8, y + sh * 1.4 + 8, w - 16, w - 16); } g.globalAlpha = al; g.drawImage(A[n].c, x, y, w, w);
  }
  function thread(g, x0, y0, x1, y1, sag, al) {      // 糸。こい線の上に金の線を重ねて、明るい屋根の上でも見えるように
    g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo((x0 + x1) / 2, (y0 + y1) / 2 + sag, x1, y1); g.globalAlpha = 0.5 * al; g.lineWidth = 6; g.strokeStyle = '#4a1c22'; g.stroke(); g.globalAlpha = al; g.lineWidth = 2.6; g.strokeStyle = '#ffdf7a'; g.stroke();
  }
  function tako(g, t, k) {      // 三つの見張り凧。k = 風のもどりぐあい（糸は一本ずつ切れて、凧は風に乗って遠くへ）
    var i, p, x, y, u, q, h, mx, my; if (k >= 1) return;
    dot(g, REEL[0] / 2 - 5, REEL[1] / 2 - 1, 11, 6, 'rgba(20,20,50,.45)'); dot(g, REEL[0] / 2 - 5, REEL[1] / 2 - 5, 11, 8, '#2c1a2c'); dot(g, REEL[0] / 2 - 4, REEL[1] / 2 - 4, 9, 6, '#a8202c'); dot(g, REEL[0] / 2 - 4, REEL[1] / 2 - 4 + (t >> 3) % 3 * 2, 9, 1, '#ffd66a');      // 糸車
    for (i = 0; i < 3; i++) {
      p = TAKO[i]; q = clamp((k - i * 0.13) * 4.2, 0, 1); u = clamp((k - i * 0.13 - 0.06) / 0.62, 0, 1); u = u * u; h = q > 0 ? 0 : k > 0 || Math.sin(t * 0.01 + p[2]) > 0.8 ? 1.6 : 0;
      x = p[0] + Math.sin(t * 0.017 + p[2]) * 8 - u * (p[0] + 160) + (t % 4 < 2 ? h : -h); y = p[1] + Math.sin(t * 0.023 + p[2] * 2) * 6 - u * (150 + i * 60) - Math.sin(u * 5) * 40;
      mx = (x + REEL[0]) / 2; my = (y + REEL[1]) / 2;
      if (q <= 0) { thread(g, x, y + 4, REEL[0], REEL[1] - 6, 22, 1); u = (t * 0.008 + i * 0.37) % 1.6; if (u < 1) { g.globalAlpha = Math.sin(PI * u); g.fillStyle = '#ffffff'; h = 2 * u * (1 - u); g.beginPath(); g.arc(x * (1 - u) * (1 - u) + (mx) * h + REEL[0] * u * u, (y + 4) * (1 - u) * (1 - u) + (my + 22) * h + (REEL[1] - 6) * u * u, 4.5, 0, PI * 2); g.fill(); } }
      else if (q < 1) {
        thread(g, x, y + 4, x + (mx - x) * (1 - q * 0.6) + 40 * q, y + (my - y) * (1 - q * 0.5) + 70 * q, 30 * q, 1 - q); thread(g, REEL[0], REEL[1] - 6, REEL[0] + (mx - REEL[0]) * (1 - q), REEL[1] + (my - REEL[1]) * (1 - q) + 60 * q, -60 * q, 1 - q);      // 切れた糸のはしが、はねる
        g.globalAlpha = 1 - q; g.lineWidth = 12 * (1 - q) + 2; g.strokeStyle = '#ffffff'; g.beginPath(); g.arc(mx, my, 14 + 84 * q, 0, PI * 2); g.stroke(); g.lineWidth = 5; g.strokeStyle = GOLD; g.beginPath(); for (var j = 0; j < 8; j++) { h = j * PI / 4 + 0.3; g.moveTo(mx + Math.cos(h) * (18 + 60 * q), my + Math.sin(h) * (18 + 60 * q)); g.lineTo(mx + Math.cos(h) * (40 + 96 * q), my + Math.sin(h) * (40 + 96 * q)); } g.stroke();
      }
      soar(g, birds.k, x, y, q > 0 ? Math.sin(t * 0.1 + i) * 0.5 - u * 1.2 : 0, 1, 40);
    } g.globalAlpha = 1;
  }
  function flow(a, i) {      // 風の道: 桜島のほう（右）から、町と城山の上を、左へ。ところどころで輪をかく
    var y0 = 190 + (i % 7) * 104, c = 0.26 + (i * 0.27) % 0.42, b = clamp((a - c) / 0.17, 0, 1), th = i % 2 ? 0 : b * PI * 2, r = 54 + i % 3 * 12;
    return [1760 - 1780 * a - Math.sin(th) * r, y0 - 130 * a + Math.sin(a * 8 + i * 1.7) * 26 - (1 - Math.cos(th)) * r];
  }
  function ribbon(g, i, head, len, w, al) {      // 先の細い、風の帯
    var n = i % 2 ? 24 : 84, P = [], j, s, a, p, q, dx, dy, d, h, z; if (al <= 0.01 || head <= 0 || head - len > 1.12) return;
    for (j = 0; j <= n; j++) P.push(flow(head - len * j / n, i));
    for (z = 0; z < 2; z++) {
      g.beginPath(); for (j = 0; j <= n * 2 + 1; j++) { a = j <= n ? j : n * 2 + 1 - j; s = a / n; p = P[Math.max(0, a - 1)]; q = P[Math.min(n, a + 1)]; dx = q[0] - p[0]; dy = q[1] - p[1]; d = Math.hypot(dx, dy) || 1; h = w * Math.pow(Math.sin(PI * clamp(s * 0.94 + 0.03, 0, 1)), 0.7) * (1 - 0.45 * s) * (j <= n ? 0.5 : -0.5); p = P[a]; if (j) g.lineTo(p[0] - dy / d * h + (z ? 0 : 5), p[1] + dx / d * h + (z ? 0 : 8)); else g.moveTo(p[0] + (z ? 0 : 5), p[1] + (z ? 0 : 8)); }
      g.closePath(); g.globalAlpha = al * (z ? 1 : 0.42); g.fillStyle = z ? '#ffffff' : '#2a5a92'; g.fill();
    }
  }
  function wind(g, t, k, dk) {      // もどった風。はじめの一吹きは、町をいっきに渡る。そのあとは、ときどき流れる
    var i, u, p, a, x, y; if (k < 1) for (i = 0; i < 16; i++) ribbon(g, i, k * 2.1 - (i * 0.37) % 0.55, 0.46, 18 - i % 3 * 3, 0.92 * clamp(k * 6, 0, 1));
    a = clamp(k * 3 - 2, 0, 1); for (i = 0; i < 7; i++) { u = (t * (0.0019 + i % 3 * 0.0003) + i * 0.377) % 1; ribbon(g, i * 3 + 1, u * 1.5, 0.30, 11 - i % 2 * 3, 0.78 * a * Math.min(1, u * 5)); }
    for (i = 0; i < LEAF.length; i++) { p = LEAF[i]; if (k >= 1 && i % 3) continue; u = k < 1 ? k * 1.9 * p[2] - p[0] * 0.55 : (t * 0.0028 * p[2] + p[0]) % 1; if (u <= 0 || u >= 1) continue; a = flow(u, i % 13); x = a[0] / 2 + Math.sin(t * 0.09 + p[3]) * 8; y = a[1] / 2 + (p[1] - 0.5) * 70 + Math.cos(t * 0.11 + p[3]) * 7; a = t + i * 5 >> 3 & 3; dot(g, x + 8, y + 12, 3, 2, 'rgba(14,36,68,.28)'); dot(g, x - 1, y - 1, a === 1 ? 7 : 6, a === 3 ? 4 : 5, '#1f4a24'); dot(g, x, y, a === 1 ? 5 : 4, a === 3 ? 2 : 3, p[4]); dot(g, x + 1, y, 2, 1, '#e4f8b8'); }      // 舞う葉
    for (i = 0; i < HILL.length; i++) { p = HILL[i]; u = Math.sin(t * 0.055 + p[0] * 0.022 - p[1] * 0.008 + p[2] * 0.7); if (u > 0.55) { g.globalAlpha = (u - 0.55) * 2.0 * k; dot(g, p[0] / 2, p[1] / 2, 3 + (i & 1), 1 + (i & 1), dk && inDusk(p[0], p[1]) ? '#ffc070' : '#c4ec8c'); } }      // 木々の葉うらが、波のように光る
    g.globalAlpha = 1;
  }
  // ---- 城山（2026-12-29、第3話「沈まない夕日」）: 坂だけが夕方のまま。日は沈みかけては引きもどされ、伝令の灯が、同じ坂を何度も下る。灯は、橋の手まえで消える
  //   DK = 夕方のだ円（中心と半径）、SUN = 夕日（西のはし。y は、沈む線の高さ）、RUN = 灯の道すじ（下絵の座標。展望所 → 九十九折 → 橋 → ポスト）、RB = 橋の手まえの番号
  var DK = { x: 528, y: 552, a: 216, b: 176 }, SUN = [330, 622], SR = 21, dusk = null, duskOf = null, sun = null, halo = null, air = null, POST = [187, 337];
  var RUN = [[300, 256], [317, 263], [324, 271], [303, 273], [286, 268], [271, 266], [258, 281], [240, 303], [222, 325], [208, 341], [200, 349], [189, 345]], RB = 9, UL = lens(RUN);
  function inDusk(x, y) { var u = (x - DK.x) / DK.a, v = (y - DK.y) / DK.b; return u * u + v * v < 0.86; }
  function buildDusk(img) {      // 下絵を切り出して、1 ドットずつ、夕日の色に直す（明るさ → むらさき・赤・だいだい・金。西ほど明るく、東へ長い影）
    var w = DK.a, h = DK.b, c = R.mk(w, h), x = c.getContext('2d', { willReadFrequently: true }), r = rng(29), i, j, k, q, u, v, L, m, gr, d, D, E, hw;
    var RAMP = [[0, 36, 20, 74], [0.26, 92, 38, 92], [0.46, 190, 72, 84], [0.64, 246, 128, 70], [0.82, 255, 190, 104], [1, 255, 240, 190]];
    x.imageSmoothingEnabled = false; x.drawImage(img, (DK.x - w) / 2, (DK.y - h) / 2, w, h, 0, 0, w, h); D = x.getImageData(0, 0, w, h); d = D.data; E = new Float32Array(w * h);
    for (i = 0; i < E.length; i++) E[i] = (d[i * 4] * 0.34 + d[i * 4 + 1] * 0.50 + d[i * 4 + 2] * 0.16) / 255;
    for (j = 0; j < h; j++) for (i = 0; i < w; i++) {
      k = (j * w + i) * 4; L = E[j * w + i]; m = L; for (q = 1; q < 7; q++) { u = i - q; v = j + (q >> 1); if (u >= 0 && v < h) m = Math.min(m, E[v * w + u] + 0.05 * q); }      // 西どなりの暗い所（木・壁）から、影がのびる
      u = Math.hypot(i - (SUN[0] - DK.x + w) / 2, (j - (SUN[1] - DK.y + h) / 2) * 1.1) / w; L = L * 0.52 + m * 0.48; L = clamp((L - 0.12) * 1.05 + 0.30 * (1 - clamp(u * 1.5, 0, 1)) - 0.16 * clamp(u * 1.3 - 0.35, 0, 1), 0, 1);
      for (q = 1; q < RAMP.length - 1 && L > RAMP[q][0];) q++; u = (L - RAMP[q - 1][0]) / (RAMP[q][0] - RAMP[q - 1][0]); v = d[k + 1] > d[k] + 12 && d[k + 1] > d[k + 2] + 12 ? 0.30 : 0.18;      // 緑は、もとの色を少しのこす
      for (gr = 0; gr < 3; gr++) { m = RAMP[q - 1][gr + 1] + (RAMP[q][gr + 1] - RAMP[q - 1][gr + 1]) * u; d[k + gr] = m * (1 - v) + d[k + gr] * v * 0.86; }
    }
    for (i = 0; i < E.length; i++) if (E[i] < 0.50 && r() < 0.05 && i > w && i % w > w * 0.42) { k = i * 4; if (d[k + 1] < d[k] + 4) { d[k] = 255; d[k + 1] = 226; d[k + 2] = 130; } }      // 家々の、窓のあかり
    x.putImageData(D, 0, 0);
    x.globalCompositeOperation = 'destination-in'; x.save(); x.translate(w / 2, h / 2); x.scale(1, h / w); gr = x.createRadialGradient(0, 0, 0, 0, 0, w / 2); gr.addColorStop(0, '#000'); gr.addColorStop(0.86, '#000'); gr.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = gr; x.fillRect(-w, -w * 2, w * 2, w * 4); x.restore();
    dusk = R.mk(w * 2, h * 2); i = dusk.getContext('2d'); i.imageSmoothingEnabled = false; i.drawImage(c, 0, 0, w * 2, h * 2);
    function glow(S) { var a = R.mk(128, 128), y = a.getContext('2d'), z = y.createRadialGradient(64, 64, 0, 64, 64, 64); S.forEach(function (e) { z.addColorStop(e[0], e[1]); }); y.fillStyle = z; y.fillRect(0, 0, 128, 128); return a; }
    halo = glow([[0, 'rgba(255,214,130,1)'], [0.22, 'rgba(255,160,70,.55)'], [0.6, 'rgba(255,110,60,.16)'], [1, 'rgba(255,90,60,0)']]); air = glow([[0, 'rgba(255,196,96,.96)'], [0.28, 'rgba(255,142,58,.72)'], [0.62, 'rgba(244,92,64,.28)'], [1, 'rgba(230,70,80,0)']]);
    sun = R.mk((SR + 2) * 4, (SR + 2) * 4); x = sun.getContext('2d');      // 夕日（ドットの丸。下のほうに、雲の切れ目）
    for (k = 0; k < 2; k++) for (j = -SR - 1; j <= SR + 1; j++) { i = SR + (k ? 0 : 1); if (Math.abs(j) > i) continue; hw = Math.round(Math.sqrt(i * i - j * j)); x.fillStyle = !k ? '#5a1626' : j === 1 || j === 6 || j === 10 || j === 13 ? '#a02a44' : j < -14 ? '#ffe06a' : j < -7 ? '#ffb83c' : j < 0 ? '#ff8a34' : j < 7 ? '#fa5a36' : '#e0303c'; x.fillRect((SR + 2 - hw) * 2, (SR + 2 + j) * 2, hw * 4, 2); }
  }
  function lamp(g, q, len, al, c1, c2) {      // 坂を下る灯と、光の尾。q = 道のり
    var i, p, n = 26; for (i = n; i > 0; i--) { if (q - i * len / n < 0) continue; p = on(RUN, UL, q - i * len / n); g.globalAlpha = al * Math.min(1, 1.5 * (1 - i / n)); dot(g, p[0] - (i < 9 ? 1 : 0), p[1], i < 9 ? 3 : 2, i < 14 ? 2 : 1, i > 12 ? c2 : c1); }
    p = on(RUN, UL, q); g.globalAlpha = al * 0.9; g.globalCompositeOperation = 'lighter'; g.drawImage(halo, p[0] * 2 - 38, p[1] * 2 - 38, 78, 78); g.globalCompositeOperation = 'source-over'; g.globalAlpha = al; dot(g, p[0] - 1, p[1] - 1, 3, 3, c1); dot(g, p[0], p[1], 1, 1, '#ffffff');
  }
  function sunset(g, t, k, al) {      // 止まった夕方。k = 日の沈みぐあい、al = うかび上がりぐあい
    var P = 330, u = (t % P) / P, e = UL[RB], q, s, i, a, c, fl = 0, x = SUN[0], y = SUN[1], hv; if (k >= 1 || al <= 0 || !dusk) return;
    if (k > 0) { s = clamp((k - 0.46) / 0.46, 0, 1); s = s * s * (3 - 2 * s); c = 1 - clamp((k - 0.52) / 0.44, 0, 1); c = c * c * (3 - 2 * c); s = 0.30 + 0.76 * s; }
    else { a = clamp((u - 0.80) / 0.07, 0, 1); s = 0.30 + 0.17 * Math.min(1, u / 0.80) * (1 - a); c = 1; fl = u > 0.80 ? 1 - clamp((u - 0.80) / 0.16, 0, 1) : 0; }      // 沈みかけて、引きもどされる
    g.globalAlpha = al * Math.min(1, c * 3);
    if (c < 1) { g.save(); g.beginPath(); g.arc(x, y - 20, 30 + 460 * c, 0, PI * 2); g.clip(); g.drawImage(dusk, DK.x - DK.a, DK.y - DK.b); g.restore(); g.globalAlpha = 0.8 * Math.min(1, c * 3); g.lineWidth = 5; g.strokeStyle = '#ffe9b0'; g.beginPath(); g.arc(x, y - 20, 30 + 460 * c, -0.85, 0.42); g.stroke(); }      // 夕方の光が、西へ引いていく
    else { g.drawImage(dusk, DK.x - DK.a, DK.y - DK.b); g.globalAlpha = al * (0.8 + 0.2 * fl); g.setLineDash([14, 10]); g.lineDashOffset = -t * 0.12; g.lineWidth = 3 + 3 * fl; g.strokeStyle = fl > 0.3 ? '#ffffff' : '#ffe6b0'; g.beginPath(); g.ellipse(DK.x, DK.y, DK.a - 10, DK.b - 8, 0, 0, PI * 2); g.stroke(); g.setLineDash([]); }
    // 夕日
    g.globalAlpha = al * (0.86 + 0.08 * Math.sin(t * 0.05)) * (1 - clamp((s - 0.8) / 0.26, 0, 1)); hv = 270 + 70 * fl; g.drawImage(air, x - hv / 2, y - 26 - hv / 2, hv, hv);
    hv = Math.round(clamp((SR * 2 + 2) * (1 - s), 0, SR * 2 + 2)) * 2; if (hv > 1) { g.globalAlpha = al; g.drawImage(sun, 0, 2, sun.width, hv, x - sun.width / 2, y - hv, sun.width, hv); }
    a = 1 - clamp((s - 0.75) / 0.31, 0, 1); g.globalAlpha = al * Math.min(1, a * 2); i = 28 + Math.round(8 * (s - 0.3)); dot(g, x / 2 - i, y / 2, i * 2, 1, '#fff0b0'); dot(g, x / 2 - i, y / 2 + 1, i * 2, 1, '#8a2a40'); dot(g, x / 2 - i + 6 + (t >> 4) % 3, y / 2 + 3, i + 4, 1, '#ffe08a'); dot(g, x / 2 - 8 - (t >> 5) % 2, y / 2 + 6, 18, 1, '#ffc060');      // 沈む線と、光のゆれ
    if (fl > 0) { g.globalAlpha = al * fl; g.lineWidth = 4; g.strokeStyle = '#ffffff'; g.beginPath(); g.arc(x, y - 26, 54 + 50 * (1 - fl), -PI * 0.5 - PI * 1.6 * fl, -PI * 0.5); g.stroke(); }      // 時計の針を、もどすように
    // 伝令の灯
    if (k <= 0) { if (u < 0.80) { q = u / 0.80; q = e * (q < 0.06 ? q * 0.6 : 0.036 + (q - 0.06) * 1.0255); lamp(g, q, 74, al * Math.min(1, u * 24), '#fff6c4', '#ffd45c'); } else if (u < 0.92) { a = (u - 0.80) / 0.12; for (i = 0; i < 40; i++) { q = e * (1 - i / 40); if (Math.abs(1 - q / e - a) > 0.16) continue; c = on(RUN, UL, q); g.globalAlpha = al * 0.8 * (1 - Math.abs(1 - q / e - a) / 0.16); dot(g, c[0], c[1], 2, 2, '#ffffff'); } } }      // 光が、坂の上へ巻きもどる
    else if (k < 0.46) { q = k / 0.42; a = UL[UL.length - 1] * Math.min(1, q); i = Math.sin(q * PI * 3) * 6; c = Math.min(1, q * 12) * (1 - clamp((q - 1) / 0.09, 0, 1)); if (q < 0.86) { lamp(g, Math.min(UL[RB] - 1, a + 17 + i), 40, c, '#ff3c58', '#c8143a'); lamp(g, Math.min(UL[RB] - 1, a + 17 - i), 40, c, '#4c8cff', '#1c3cc8'); } lamp(g, a, 74, c, '#fff6c4', '#ffd45c'); }      // 紅と蒼の灯が、かわるがわる前で風をよける
    g.globalAlpha = 1;
  }
  function post(g, t, k) {      // 日が沈んだあと: 橋のむこうの赤いポストと、鳩。手紙が着くと、光がこぼれる
    var i, u, x, y, a, X = POST[0], Y = POST[1], f; if (k < 0.36) return; a = clamp((k - 0.36) / 0.08, 0, 1); g.globalAlpha = a;
    dot(g, X - 3, Y + 5, 9, 1, 'rgba(20,20,50,.4)'); dot(g, X - 2, Y - 5, 5, 11, '#4a1018'); dot(g, X - 1, Y - 4, 3, 9, '#e02a34'); dot(g, X - 1, Y - 4, 1, 8, '#ff7a6a'); dot(g, X - 2, Y - 5, 5, 1, '#ff5a50'); dot(g, X - 1, Y - 6, 3, 1, '#4a1018'); dot(g, X - 1, Y - 1, 3, 1, '#fff2d8'); dot(g, X - 2, Y + 4, 5, 1, '#7a1a24');
    if (k > 0.42 && k < 1) { u = (k - 0.42) / 0.58; g.globalAlpha = 1 - clamp(u * 2.4, 0, 1); g.lineWidth = 6; g.strokeStyle = '#fff2c0'; g.beginPath(); g.arc(X * 2, Y * 2, 12 + 150 * u, 0, PI * 2); g.stroke(); for (i = 0; i < 22; i++) { a = clamp(u * 1.6 - i * 0.022, 0, 1); if (a <= 0 || a >= 1) continue; g.globalAlpha = Math.sin(PI * a); x = X + Math.sin(i * 2.4 + a * 5) * (5 + 16 * a); y = Y - 2 - a * (34 + i % 5 * 9); dot(g, x, y, i % 3 ? 1 : 2, i % 3 ? 1 : 2, i % 2 ? '#ffe9a0' : '#ffb84c'); } }      // 金の光になって、のぼっていく
    a = clamp((k - 0.80) / 0.2, 0, 1); for (i = 0; i < 5; i++) {      // 鳩。ときどき、橋のまわりを一まわり
      f = (t + i * 7) % 760; u = f > 520 ? (f - 520 - i * 4) / 210 : 0; x = X * 2 + [-26, -44, -14, -62, 14][i]; y = Y * 2 + [8, -6, -16, 6, -10][i]; g.globalAlpha = a;
      if (u > 0 && u < 1) { u = u * u * (3 - 2 * u) * PI * 2; bird(g, x + Math.sin(u) * (96 + i * 8) + (1 - Math.cos(u)) * 26, y - (1 - Math.cos(u)) * (62 + i * 5), 7, Math.sin(t * 0.55 + i) * 0.9, i % 2 ? '#ffffff' : '#d8dee8', 9); }
      else { f = (t >> 4) + i * 3 & 7; dot(g, x / 2 - 1, y / 2 - 1, 5, 4, 'rgba(24,30,64,.78)'); dot(g, x / 2, y / 2, 3, 2, i % 2 ? '#ffffff' : '#c2cad8'); dot(g, x / 2 + (i % 2 ? 3 : -1), y / 2 - (f === 2 || f === 4 ? 0 : 1), 1, 1, '#5a6a8a'); }
    } g.globalAlpha = 1;
  }
  // ---- 甲突川（2027-01-01、第4話「むこう岸」）: RIV = 川のまん中の線（川しも → 川かみ。下絵の座標）。橋の下は、かくれる
  var RIV = [[252, 391], [246, 385], [240, 379], [227, 367], [216, 356], [205, 344], [196, 333], [188, 319], [180, 305], [172, 289], [166, 277]], VL = lens(RIV);
  function rivK(m, C) { if (!done(C, 3)) return 0; return m.rivNew && m.wait > 0 ? clamp((m.rivNew - m.wait - 24) / 180, 0, 1) : 1; }
  function hopLight(g, q, al, c, f) {      // 跳ねる石の光。q = 道のり、f = いくつめの はねの どこか（0〜1）
    var p = on(RIV, VL, q), h = Math.round(Math.sin(PI * f) * 7); g.globalAlpha = al * 0.35; dot(g, p[0], p[1] + 1, 3, 1, '#0a2448'); g.globalCompositeOperation = 'lighter'; g.globalAlpha = al * 0.8; g.drawImage(halo, p[0] * 2 - 26, (p[1] - h) * 2 - 26, 54, 54); g.globalCompositeOperation = 'source-over'; g.globalAlpha = al; dot(g, p[0] - 1, p[1] - 1 - h, 3, 3, c); dot(g, p[0], p[1] - h, 1, 1, '#ffffff'); }
  function rip(g, q, u, al, c) { var p = on(RIV, VL, q); if (u <= 0 || u >= 1) return; g.globalAlpha = al * (1 - u); g.lineWidth = 4 - 2.4 * u; g.strokeStyle = c; g.beginPath(); g.ellipse(p[0] * 2, p[1] * 2, 4 + 22 * u, 2 + 11 * u, 0.9, 0, PI * 2); g.stroke(); }
  function river(g, t, k, al) {
    var P = 300, T = VL[VL.length - 1], n = 11, i, q, u, a, p, x, y, e; if (al <= 0 || !halo) return;
    if (k > 0) for (i = 0; i < 26; i++) {      // 両岸の灯。川しもから順に、ともっていく
      a = clamp(k * 3 - i * 0.05, 0, 1); if (a <= 0) continue; q = T * ((i >> 1) + 0.5) / 13; p = on(RIV, VL, q); e = on(RIV, VL, Math.min(T, q + 3)); u = on(RIV, VL, Math.max(0, q - 3)); x = e[0] - u[0]; y = e[1] - u[1]; u = Math.hypot(x, y) || 1; e = (i % 2 ? 1 : -1) * 9; y = y / u * e; x = x / u * e; u = y; y = p[1] + x; x = p[0] - u;
      g.globalCompositeOperation = 'lighter'; g.globalAlpha = al * a * (0.50 + 0.14 * Math.sin(t * 0.07 + i * 1.9)); g.drawImage(halo, x * 2 - 22, y * 2 - 22, 46, 46); g.globalCompositeOperation = 'source-over'; g.globalAlpha = al * a; dot(g, x - 1, y + 1, 3, 1, '#4a2018'); dot(g, x - 1, y - 2, 3, 3, '#ff9a2c'); dot(g, x - 1, y - 2, 2, 2, '#fff3b4'); }
    // 石。クリアするまでは、六つめで沈む。クリアしたあとは、むこうへ着いて、みどりの光になって 返ってくる
    if (k <= 0) { u = (t % P) / P; q = u / 0.62; e = T * 0.60 / 6; if (q < 1) { a = q * 6; i = a | 0; hopLight(g, e * a, al * Math.min(1, q * 9), '#ffffff', a - i); } for (i = 0; i < 7; i++) rip(g, e * i, (u - 0.62 * i / 6) / 0.14, al * (i === 6 ? 1 : 0.9), '#ffffff'); }
    else {
      u = k < 1 ? k : (t % 560) / 560; q = k < 1 ? clamp((u - 0.10) / 0.36, 0, 1) : clamp(u / 0.34, 0, 1); a = k < 1 ? clamp((u - 0.56) / 0.40, 0, 1) : clamp((u - 0.46) / 0.34, 0, 1);
      if (q > 0 && q < 1) { i = q * n | 0; hopLight(g, T * q, al, '#ffffff', q * n - i); } if (a > 0 && a < 1) { i = a * n | 0; hopLight(g, T * (1 - a), al, '#8affe0', a * n - i); }
      for (i = 1; i < n; i++) { if (q > i / n) rip(g, T * i / n, (q - i / n) * 5, al, '#ffffff'); if (a > i / n) rip(g, T * (1 - i / n), (a - i / n) * 5, al, '#a8ffe8'); } }
    g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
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
    // 城山の、止まった夕方（と、日が沈んだあとのポストと鳩）
    if (C.img && C.img.complete && C.img.naturalWidth && duskOf !== C.img) { duskOf = C.img; buildDusk(C.img); }
    var di = duskIn(m, C), dk = duskK(m, C); if (di > 0) { sunset(g, t, dk, di); if (dk > 0) post(g, t, dk); }
    if (dk > 0.9) river(g, t, rivK(m, C), m.duskNew && m.wait > 0 ? clamp((dk - 0.9) * 10, 0, 1) : 1);
    // カモメとトンビ
    for (i = 0; i < 9; i++) { var a = t * (0.006 + i % 3 * 0.0016) + i * 2.1, bx = 1320 + (i * 97) % 220 + Math.cos(a) * (70 + i * 9), by = (i < 5 ? 420 : 820) + (i * 53) % 130 + Math.sin(a * 1.3) * 46; bird(g, bx, by, 9 + i % 3 * 2, Math.sin(t * 0.17 + i * 1.7) * 0.6, '#ffffff', 16); }
    // 空の、糸でつながれた凧と、もどった風（風がもどると、三羽のトンビが加わって、大きな輪をかく）
    if (!birds) buildSky(); var wk = windK(m, C); if (wk > 0) wind(g, t, wk, di > 0.5 && dk < 0.6); tako(g, t, wk);
    p = t * 0.0075; soar(g, birds.t, 640 + Math.cos(p) * 116, 420 + Math.sin(p) * 60, Math.atan2(Math.cos(p) * 60, -Math.sin(p) * 116), 1, 34);
    if (wk > 0.5) for (i = 0; i < 3; i++) { p = t * (0.0085 + i * 0.0011) + i * 2.1; k = 1 + 2.4 * (1 - clamp(wk * 2 - 1, 0, 1)); soar(g, birds.t, 790 + i * 60 + Math.cos(p) * (120 + i * 34) * k, 500 + i * 34 + Math.sin(p) * (70 + i * 16) * k, Math.atan2(Math.cos(p) * (70 + i * 16), -Math.sin(p) * (120 + i * 34)), clamp(wk * 4 - 2, 0, 1), 44); }
    g.globalAlpha = 1;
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
    for (k = 0; k < 4; k++) {      // かけらは四つ（そのあとのマスは、数えない）
      var got = done(C, k); if (got) n++; a0 = -PI / 2 + k * PI / 2 + 0.10; a1 = a0 + PI / 2 - 0.20; var pop = got && m.newT > 0 && m.wait <= 0 && k === m.at ? Math.sin(t * 0.3) * 4 : 0;
      if (got) { g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.30 + 0.10 * Math.sin(t * 0.06 + k); g.lineWidth = 26; g.strokeStyle = GOLD; g.beginPath(); g.arc(x, y, r + pop, a0, a1); g.stroke(); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; g.lineWidth = 14; g.strokeStyle = '#fff2c0'; g.beginPath(); g.arc(x, y, r + pop, a0, a1); g.stroke(); g.lineWidth = 6; g.strokeStyle = '#e0962c'; g.beginPath(); g.arc(x, y, r - 5 + pop, a0, a1); g.stroke(); }
      else { g.globalAlpha = 0.75; g.lineWidth = 3; g.strokeStyle = '#a99ac8'; g.setLineDash([7, 6]); g.beginPath(); g.arc(x, y, r + 6, a0, a1); g.stroke(); g.beginPath(); g.arc(x, y, r - 7, a0, a1); g.stroke(); g.setLineDash([]); g.globalAlpha = 1; }
    }
    T(g, String(n), x - 12, y + 16, 46, n ? GOLD : '#e8e0ff', 'center', U.font, '#120a30', 6); T(g, '/4', x + 22, y + 16, 26, '#e8e0ff', 'center', U.font, '#120a30', 5);
    if (n > 3) { g.globalCompositeOperation = 'lighter'; for (k = 0; k < 8; k++) { a0 = t * 0.012 + k * PI / 4; g.globalAlpha = 0.5 + 0.4 * Math.sin(t * 0.09 + k * 2.1); g.fillStyle = k % 2 ? '#8affe0' : '#fff2c0'; g.beginPath(); g.arc(x + Math.cos(a0) * (r + 3), y + Math.sin(a0) * (r + 3), 4.5, 0, PI * 2); g.fill(); } g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; }      // 四つ そろった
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
  R.Map6 = { under: under, ring: ring, over: over, rewTick: rewTick, clock: clock, SC: SC, colorK: colorK, duskK: duskK, rivK: rivK };
})();

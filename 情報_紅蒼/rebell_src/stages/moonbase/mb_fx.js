// 第5章の外伝「月の裏側」: 明かり・光のにじみ・空気の粒・水面。
//   MB.lamp(x, y, 半径, 色, 強さ) … そのコマの明かりを 1 つ置く（画面の px）。地形と奥の絵だけを照らす（人物と敵は、いつも明るいまま）
//   MB.glow(g, x, y, 半径, 色, 強さ) … その場に光をたす。　MB.air … 部屋のテーマごとの粒（月のちり・胞子・火の粉・数字・雪・歯車の火花・四角い光）
(function () {
  'use strict';
  var R = window.REBELL, G = R.game, MB = window.MB, D = MB.D, clamp = R.clamp, GW = 960, GH = 540, dots = {}, L = [];

  // 画面の側だけの乱数。遊びの側の R.rand（Math.random）を使うと、同じ種で遊び直したときの並びがずれるので、分けておく
  var vs = 20261224; MB.vr = function (a, b) { vs = (vs * 1664525 + 1013904223) >>> 0; return a + (b - a) * vs / 4294967296; };

  // ---- 丸い光の絵（色ごとに 1 枚）----
  function rgba(c, a) { var n = parseInt(c.slice(1), 16); if (c.length === 4) n = parseInt(c[1] + c[1] + c[2] + c[2] + c[3] + c[3], 16); return 'rgba(' + (n >> 16) + ',' + ((n >> 8) & 255) + ',' + (n & 255) + ',' + a + ')'; }
  function dot(col) {
    var c = dots[col], k, q; if (c) return c;
    c = dots[col] = R.mk(128, 128); k = c.getContext('2d'); q = k.createRadialGradient(64, 64, 0, 64, 64, 64);
    q.addColorStop(0, col); q.addColorStop(0.22, rgba(col, 0.62)); q.addColorStop(0.5, rgba(col, 0.22)); q.addColorStop(0.78, rgba(col, 0.055)); q.addColorStop(1, rgba(col, 0)); k.fillStyle = q; k.fillRect(0, 0, 128, 128); return c;
  }
  MB.dotOf = dot;
  MB.glow = function (g, x, y, r, col, a, ry) {
    if (a <= 0.01 || x < -r || x > R.W + r) return; var o = g.globalCompositeOperation, s = g.imageSmoothingEnabled, b = g.globalAlpha; g.globalCompositeOperation = 'lighter'; g.imageSmoothingEnabled = true; g.globalAlpha = Math.min(1, a);
    ry = ry || r; g.drawImage(dot(col), x - r, y - ry, r * 2, ry * 2); g.globalCompositeOperation = o; g.imageSmoothingEnabled = s; g.globalAlpha = b;
  };

  // ---- 明かりの地図（240 x 135 に描いて、かけ算と足し算）----
  var LM = R.mk(240, 135), lm = LM.getContext('2d'), LA = R.mk(240, 135), la = LA.getContext('2d');
  var AMB = { moon: '#bdb6dc', lock: '#b8bad8', cave: '#a99fe0', bamboo: '#cfeadb', bamboo2: '#8fa8e0', forge: '#ccaeb0', library: '#a4a6d8', ice: '#a8c4ea', tower: '#bcb2ea', hall: '#b49cda' };
  MB.lamp = function (x, y, r, col, a) { if (x > -r && x < R.W + r && y > -r && y < R.H + r) L.push(x, y, r, col, a == null ? 1 : a); };
  MB.lightClear = function () { L.length = 0; };
  MB.lightDraw = function (g, th) {      // g = 世界の絵（ドットの単位）
    var i, k = 240 / R.W, n = L.length; if (MB.quality > 2) return;
    la.setTransform(1, 0, 0, 1, 0, 0); la.globalCompositeOperation = 'source-over'; la.globalAlpha = 1; la.fillStyle = '#000'; la.fillRect(0, 0, 240, 135); la.globalCompositeOperation = 'lighter';
    for (i = 0; i < n; i += 5) { la.globalAlpha = Math.min(1, L[i + 4]); la.drawImage(dot(L[i + 3]), (L[i] - L[i + 2]) * k, (L[i + 1] - L[i + 2]) * k, L[i + 2] * 2 * k, L[i + 2] * 2 * k); }
    lm.globalCompositeOperation = 'source-over'; lm.fillStyle = AMB[th] || '#aaa'; lm.fillRect(0, 0, 240, 135); lm.globalCompositeOperation = 'lighter'; lm.drawImage(LA, 0, 0);
    g.imageSmoothingEnabled = true; g.globalCompositeOperation = 'multiply'; g.drawImage(LM, 0, 0, GW, GH); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.20; g.drawImage(LA, 0, 0, GW, GH);
    g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; g.imageSmoothingEnabled = false;
  };

  // ---- 明るい所のにじみ ----
  var B1 = R.mk(240, 135), b1 = B1.getContext('2d'), B2 = R.mk(80, 45), b2 = B2.getContext('2d');
  MB.bloom = function (g, W, k) {
    if (MB.quality > 1) return;
    b1.globalCompositeOperation = 'copy'; b1.imageSmoothingEnabled = true; b1.drawImage(W, 0, 0, 240, 135); b1.globalCompositeOperation = 'multiply'; b1.drawImage(B1, 0, 0); b1.drawImage(B1, 0, 0);
    b2.globalCompositeOperation = 'copy'; b2.imageSmoothingEnabled = true; b2.drawImage(B1, 0, 0, 80, 45);
    g.imageSmoothingEnabled = true; g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.34 * k; g.drawImage(B1, 0, 0, GW, GH); g.globalAlpha = 0.42 * k; g.drawImage(B2, 0, 0, GW, GH);
    g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; g.imageSmoothingEnabled = false;
  };

  // ---- まわりを少し暗く ----
  var VG = R.mk(240, 135), v = VG.getContext('2d'), q = v.createRadialGradient(120, 62, 62, 120, 66, 152); q.addColorStop(0, 'rgba(6,2,24,0)'); q.addColorStop(0.6, 'rgba(6,2,24,.16)'); q.addColorStop(1, 'rgba(5,2,20,.66)'); v.fillStyle = q; v.fillRect(0, 0, 240, 135);
  MB.vignette = function (g) { g.imageSmoothingEnabled = true; g.drawImage(VG, 0, 0, GW, GH); g.imageSmoothingEnabled = false; };

  // ---- 空気の粒 ----
  var A = MB.air = [], KIND = {
    moon: { n: 26, vy: [-0.10, 0.06], vx: [-0.16, 0.02], col: ['#cfc6e8', '#8f86b8', '#ffffff'], s: 1 }, lock: { n: 12, vy: [-0.06, 0.06], vx: [-0.05, 0.05], col: ['#9fb4e8', '#ffffff'], s: 1 }, cave: { n: 24, vy: [-0.16, -0.02], vx: [-0.06, 0.06], col: ['#a78bff', '#6cc6ff', '#ffffff'], s: 1, gl: 1 },
    bamboo: { n: 30, vy: [0.05, 0.26], vx: [-0.22, 0.06], col: ['#c8ffd0', '#8fe8b0', '#fff6c8'], s: 1, sway: 1, gl: 1 }, forge: { n: 34, vy: [-0.95, -0.25], vx: [-0.12, 0.22], col: ['#ff8a2a', '#ffd36a', '#ff5a2a'], s: 1, sway: 1, gl: 1 }, library: { n: 20, vy: [-0.16, -0.05], vx: [-0.04, 0.04], col: ['#7af3ff', '#9fb0ff', '#ffe9a8'], s: 1, num: 1 },
    ice: { n: 38, vy: [0.12, 0.42], vx: [-0.30, 0.02], col: ['#ffffff', '#cfe8ff', '#9fd0ff'], s: 1, sway: 1 }, tower: { n: 26, vy: [-0.30, -0.06], vx: [-0.08, 0.08], col: ['#ffd98a', '#9fe0ff', '#ffffff'], s: 1, gl: 1 }, hall: { n: 34, vy: [-0.24, -0.05], vx: [-0.05, 0.07], col: ['#c77dff', '#ff7ad1', '#8f5cff'], s: 2, sq: 1 }
  };
  function put(o, K, any) { o.x = MB.vr(-10, R.W + 10); o.y = any ? MB.vr(0, R.H) : K.vy[0] + K.vy[1] < 0 ? R.H + 6 : -6; o.vx = MB.vr(K.vx[0], K.vx[1]); o.vy = MB.vr(K.vy[0], K.vy[1]); o.k = MB.vr(0.35, 1.25); o.c = K.col[Math.floor(MB.vr(0, K.col.length - 0.01))]; o.p = MB.vr(0, 6.28); o.n = Math.floor(MB.vr(0, 1.99)); o.s = K.sq ? MB.vr(1.2, 3.4) : o.k > 0.95 ? 0.8 : 0.4; }
  MB.airStep = function (th, cx, cy) {      // (cx, cy) = カメラの動き。奥行き o.k の分だけ、粒も流れる
    var K = KIND[th] || KIND.moon, i, o, n = Math.round(K.n * [1, 1, 0.6, 0.3][MB.quality]); if (A.th !== th) { A.length = 0; A.th = th; }
    while (A.length < n) { o = {}; put(o, K, true); A.push(o); } if (A.length > n) A.length = n;
    for (i = 0; i < n; i++) { o = A[i]; o.x += o.vx - cx * o.k * 0.8; o.y += o.vy - cy * o.k * 0.8; if (K.sway) o.x += Math.sin(G.t * 0.02 + o.p) * 0.12; if (o.y < -10 || o.y > R.H + 10) put(o, K); if (o.x < -14) o.x += R.W + 26; if (o.x > R.W + 14) o.x -= R.W + 26; }
  };
  MB.airDraw = function (g, front) {      // front = 人物の手前の粒（近いもの）
    var th = A.th, K = KIND[th], i, o, a; if (!K) return;
    for (i = 0; i < A.length; i++) {
      o = A[i]; if ((o.k > 0.95) !== !!front) continue; a = 0.35 + 0.45 * Math.abs(Math.sin(G.t * 0.025 + o.p));
      g.globalAlpha = a; g.fillStyle = o.c;
      if (K.num) { g.font = '700 5px "Consolas",monospace'; g.globalAlpha = a * 0.7; g.fillText(o.n, R.dot(o.x), R.dot(o.y)); }
      else if (K.sq) { g.globalAlpha = a * 0.55; g.fillRect(R.dot(o.x), R.dot(o.y), R.dot(o.s), R.dot(o.s)); }
      else g.fillRect(R.dot(o.x), R.dot(o.y), o.s, o.s);
      if (K.gl && o.k > 0.7) MB.glow(g, o.x + 0.4, o.y + 0.4, 3.4, o.c, a * 0.35);
    }
    g.globalAlpha = 1;
  };

  // ---- 床のあたりの、うすい もや ----
  var MIST = { moon: null, lock: ['#8fa8e8', 0.05], cave: ['#7a5cff', 0.13], bamboo: ['#9fffd0', 0.11], forge: ['#ff6a2a', 0.13], library: ['#5a7cff', 0.10], ice: ['#cfeaff', 0.20], tower: ['#9f8cff', 0.11], hall: ['#c05cff', 0.13] };
  MB.mist = function (g, cam) {
    var K = MIST[MB.room.d.theme], i, x, s = MB.view.oy, y, H; if (!K || MB.quality > 1) return; H = MB.room.H; g.globalCompositeOperation = 'lighter'; g.imageSmoothingEnabled = true;
    for (i = 0; i < 7; i++) { x = ((i * 131 - cam * 0.92 + G.t * (i % 2 ? 0.10 : -0.07)) % 700 + 700) % 700 - 150; y = Math.min(H, R.H - s) - 26 + (i * 37) % 22; g.globalAlpha = K[1] * (0.7 + 0.3 * Math.sin(G.t * 0.01 + i * 1.7)); g.drawImage(dot(K[0]), x - 110, y - 30, 220, 60); }
    g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; g.imageSmoothingEnabled = false;
  };

  // ---- 水・溶けた鉄・氷の水 ----
  var MR = R.mk(GW, 72), mr = MR.getContext('2d');
  function hash(n) { var s = Math.sin(n * 127.1) * 43758.5453; return s - Math.floor(s); }
  MB.poolLight = function (cam, oy) { MB.pools.forEach(function (p) { if (p.kind !== 'iron') return; for (var x = p.x + 24; x < p.x + p.w; x += 48) MB.lamp(x - cam, p.y + oy + 4, 92, '#ff7a2a', 0.72 + 0.06 * Math.sin(G.t * 0.05 + x)); }); };
  MB.pool = function (g, W, p, cam, oy) {      // g = 世界の絵（ドットの単位）。人物より手前に描く
    var x0 = Math.max(0, Math.round((p.x - cam) * D)), x1 = Math.min(GW, Math.round((p.x + p.w - cam) * D)), y = Math.round((p.y + oy) * D), w = x1 - x0, h = Math.min(GH - y, Math.round(p.h * D)), i, t = G.t, s, n, k, u, q; if (w <= 0 || h <= 0 || y > GH) return;
    if (p.kind === 'iron') {
      q = g.createLinearGradient(0, y, 0, y + h); q.addColorStop(0, '#fff2a8'); q.addColorStop(0.10, '#ffb23a'); q.addColorStop(0.42, '#f2581a'); q.addColorStop(1, '#7a160c'); g.fillStyle = q; g.fillRect(x0, y, w, h);
      for (i = Math.floor((x0 + cam * D) / 26); i < (x1 + cam * D) / 26 + 1; i++) {      // 黒くかたまった皮が、ゆっくり流れる
        for (k = 0; k < 3; k++) { n = hash(i * 3.1 + k * 7.7); u = i * 26 + n * 20 + Math.sin(t * 0.008 + n * 9) * 10 - cam * D; s = 8 + hash(i + k * 2.3) * 22; if (u + s < x0 || u > x1) continue; g.fillStyle = k ? 'rgba(90,16,14,.62)' : 'rgba(54,10,14,.78)'; g.fillRect(Math.round(Math.max(x0, u)), y + 7 + k * 15 + Math.round(n * 6), Math.round(Math.min(s, x1 - u)), 2 + k); }
      }
      for (i = x0; i < x1; i += 4) { s = Math.round(Math.sin((i + cam * D) * 0.05 + t * 0.045) * 1.6 + Math.sin((i + cam * D) * 0.021 - t * 0.03) * 1.6); g.fillStyle = '#fff6c0'; g.fillRect(i, y + s - 1, Math.min(4, x1 - i), 2); g.fillStyle = '#ffb23a'; g.fillRect(i, y + s + 1, Math.min(4, x1 - i), 3); }
      for (i = 0; i < 3; i++) { n = hash(Math.floor((t + i * 41) / 92) * 5.7 + i + p.x); u = ((t + i * 41) % 92) / 92; s = x0 + n * w; if (u < 0.5) { g.fillStyle = '#ffe27a'; k = Math.round(2 + u * 9); g.fillRect(Math.round(s) - k, y - Math.round(k * 0.6), k * 2, Math.round(k * 0.6)); } else if (u < 0.75) MB.glow2(g, s, y - (u - 0.5) * 90, 14, '#ffb23a', 1.6 - u * 2); }
      return;
    }
    // うつりこみ: 水面のすぐ上を写して、さかさに、波でずらして重ねる
    var ice = p.kind === 'ice', H = Math.min(h, 70, y); mr.globalCompositeOperation = 'copy'; mr.drawImage(W, x0, y - H, w, H, 0, 0, w, H);
    g.fillStyle = ice ? '#0a1c3c' : '#06302c'; g.fillRect(x0, y, w, h);
    g.globalAlpha = ice ? 0.42 : 0.46; for (i = 0; i < H - 2; i += 2) { s = Math.round(Math.sin(i * 0.34 + t * 0.06) * (0.6 + i * 0.05)); g.drawImage(MR, 0, H - i - 2, w, 2, x0 + s, y + i, w, 2); }
    g.globalAlpha = 1; q = g.createLinearGradient(0, y, 0, y + h); if (ice) { q.addColorStop(0, 'rgba(120,190,255,.34)'); q.addColorStop(0.4, 'rgba(40,90,180,.26)'); q.addColorStop(1, 'rgba(6,12,40,.86)'); } else { q.addColorStop(0, 'rgba(110,255,220,.34)'); q.addColorStop(0.4, 'rgba(20,130,120,.26)'); q.addColorStop(1, 'rgba(2,26,30,.88)'); } g.fillStyle = q; g.fillRect(x0, y, w, h);
    for (i = x0; i < x1; i += 3) { u = i + cam * D; s = Math.round(Math.sin(u * 0.045 + t * 0.05) * 1.2 + Math.sin(u * 0.11 - t * 0.037) * 0.8); g.fillStyle = ice ? '#dff2ff' : '#c8fff0'; g.fillRect(i, y + s, Math.min(3, x1 - i), 1); g.fillStyle = ice ? 'rgba(150,210,255,.6)' : 'rgba(110,240,210,.6)'; g.fillRect(i, y + s + 1, Math.min(3, x1 - i), 2); }
    g.fillStyle = ice ? 'rgba(230,246,255,.75)' : 'rgba(190,255,235,.55)';
    for (i = 0; i < w / 60; i++) { n = hash(i * 3.7 + p.x); u = Math.sin(t * 0.03 + n * 20); if (u > 0.2) g.fillRect(x0 + Math.round(n * w), y + 5 + Math.round(hash(i * 9.1) * (h - 12)), Math.round(4 + u * 10), 1); }
    if (ice) for (i = 0; i < w / 110; i++) { n = hash(i * 5.3 + p.x * 0.7); u = x0 + Math.round(n * (w - 50) + Math.sin(t * 0.006 + i) * 8); s = Math.round(Math.sin(t * 0.03 + i * 2) * 1.5); k = 20 + Math.round(hash(i + 0.4) * 30); g.fillStyle = '#e8f6ff'; g.fillRect(u, y - 3 + s, k, 3); g.fillStyle = '#8fc0ee'; g.fillRect(u + 2, y + s, k - 4, 4); }      // 流れる氷
  };
  MB.glow2 = function (g, x, y, r, col, a) { if (a <= 0.01) return; g.globalCompositeOperation = 'lighter'; g.globalAlpha = Math.min(1, a); g.imageSmoothingEnabled = true; g.drawImage(dot(col), x - r, y - r, r * 2, r * 2); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; g.imageSmoothingEnabled = false; };      // ドットの単位で
})();

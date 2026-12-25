// 紅と蒼の顔（第 2 版・セルルック）。もとは art/3Dモデル/紅と蒼/作成用/view/face.js（同じ中身。じかに直さない）。昔の四角の分は、m_face_b.js が足す
// 紅と蒼の顔の絵を描く（canvas 2D）。単位は mm。x = 顔のまん中から本人の左へ、y = あごの先から上へ。目と目の間 = 100。
// モデルに焼きこむ表情も、表示ページのまばたき・表情の切りかえも、この 1 つのファイルで描く。  FACE.use('kurenai' | 'aoi') で人を選ぶ
(function (root) {
  'use strict';
  var F = {}; root.FACE = F;
  F.W = 210; F.Y0 = -5;                                            // 絵の範囲：横 210mm、下端 = あごの先の 5mm 下
  // ---- 二人の形と色。目の点は [外（目じり）へ +, 上へ +]、目がしら → 目じりの順 ----
  F.WHO = {
    kurenai: {
      SKIN: '#fdcdbd', E: 112, x: 50, lineC: '#5a2430',
      U: [[-22.8, 6.2], [-16.6, 13.0], [-8.0, 17.8], [2.0, 19.5], [12.0, 17.8], [20.6, 11.8], [26.8, 0.8]],       // 上まぶた（目の開いている所の上のふち）
      L: [[-22.8, 6.2], [-20.8, -6.4], [-13.4, -15.2], [-1.0, -18.4], [12.4, -17.6], [22.4, -10.8], [26.8, 0.8]],  // 下まぶた（線は引かない）
      C: [[-23.0, -4.6], [-15.0, -10.4], [-6, -13.6], [4, -14.6], [14.0, -13.4], [23.2, -9.0], [31.0, -2.4]],   // 閉じた線
      H: [[-23.0, -9.4], [-15.4, -1.8], [-6, 3.2], [4, 4.7], [14.0, 2.6], [23.2, -3.2], [31.0, -10.4]],             // にっこり閉じた線
      rx: 17.0, ry: 20.8, iy: 0.8, ix: -2.4,
      lash: [[0, 0.7, 0.2], [0.10, 1.9, 0.3], [0.28, 4.0, 0.3], [0.50, 4.7, 0.3], [0.70, 4.8, 0.4], [0.86, 4.9, 0.5], [1, 4.4, 0.9]], wj: 0.90, tail: [-26.8, 1.0],
      wing: [[34.4, -1.2], [29.6, -5.0], [20.8, -12.6], [25.4, -6.4]], lashC: ['#4a1c1e', '#1c0c14', '#160910', '#2c1016'],
      spike: [[0.79, 5.4, 1.6, 1.0]],
      low: [[0.68, 1.0, -1.5], [0.74, 1.7, -1.4]], lowC: '#8a4440', lid: 8.0, fold: [[-24.0, 21.6], [-17.0, 27.0], [-7.0, 30.0], [5.0, 29.4], [17.0, 25.4]], foldW: 0.95, foldC: '126,54,48',
      white: ['#f7eef1', '#b9a9bb'], shy: 5.2,
      iris: { rim: '#2a0e46', top: '#2c1560', a: '#5a2f9e', b: '#8f50c6', c: '#e08fdc', d: '#f6b4e6', pu: '#35105a', ring: 'rgba(58,18,100,0.0)', ray: '214,160,246', hot: 'rgba(255,196,240,0.95)', cell: 0 },
      brow: { p: [[-24.2, 54.4], [-14, 59.0], [-3, 60.2], [9.8, 55.6], [23.0, 44.2]], w: [0.6, 2.8, 3.2, 2.4, 0.6], c: '#7c3324' },
      my: 49.5, ny: 26, mouthC: '#6e2a2c', lip: 0, blush: '244,104,98', nose: 1.25
    },
    aoi: {
      SKIN: '#fbd3ce', E: 110, x: 50, lineC: '#4a2440',
      U: [[-24.4, 3.2], [-17.4, 7.6], [-9.2, 10.2], [0.2, 11.0], [9.0, 10.0], [15.6, 7.0], [19.4, 3.4]],
      L: [[-24.4, 3.2], [-24.2, -8.0], [-16.8, -15.6], [-3.0, -17.8], [7.2, -16.8], [14.6, -9.6], [19.4, 3.4]],
      C: [[-24.0, -5.0], [-15.6, -9.4], [-6.6, -11.8], [2.4, -12.4], [11.8, -11.0], [20.2, -7.4], [27.4, -2.0]],
      H: [[-24.0, -7.2], [-16, -1.2], [-7, 3.0], [2.4, 4.2], [11.8, 2.2], [20.2, -2.4], [27.4, -8.4]],
      rx: 14.2, ry: 15.6, iy: -3.0, ix: -2.2,
      lash: [[0, 0.8, 0.3], [0.10, 2.6, 0.4], [0.26, 5.2, 0.4], [0.50, 6.6, 0.4], [0.74, 7.0, 0.5], [0.90, 7.0, 0.8], [1, 5.6, 1.0]], wj: 0.86, tail: [-30.4, -2.0],
      wing: [[31.4, 9.4], [25.4, 5.2], [12.8, -10.4], [17.4, -2.6]], lashC: ['#2a1220', '#120b16', '#1a0d14', '#6a2a24'],
      spike: [[0.03, -5.0, -3.0, 0.7], [0.08, -5.4, -0.4, 0.7], [0.15, -4.4, 1.6, 0.8], [0.62, 4.6, 3.8, 0.9], [0.84, 6.0, 3.6, 1.0]],
      low: [[0.33, -0.6, -1.9], [0.58, 0.8, -2.3], [0.68, 2.0, -1.8], [0.77, 2.4, -1.6], [0.86, 2.0, -1.4]], lowC: '#1c1018', lid: 7.6, fold: [[-28.0, 16.2], [-19, 19.6], [-8, 20.8], [3, 20.4], [13, 19.0]], foldW: 0.62, foldC: '66,34,48', crease: [[-30.8, 9.4], [-26.0, 13.4], [-20.4, 18.4]],
      white: ['#eaf0fa', '#9ba6c2'], shy: 4.6,
      iris: { rim: '#0d1444', top: '#1d2f8c', a: '#2f5fd0', b: '#5a9cf0', c: '#9fd2ff', d: '#e2f3ff', pu: '#0b1444', ring: 'rgba(14,30,104,0.75)', ray: '206,236,255', hot: 'rgba(232,247,255,0.97)', cell: 1 },
      brow: { p: [[-34.5, 30.2], [-23, 35.2], [-7, 37.2], [11, 36.4], [33.0, 31.4]], w: [0.4, 3.1, 3.3, 2.1, 0.4], c: '#2f3c92', o: '#10163f' },
      my: 43, ny: 27, mouthC: '#4a1c2c', lip: 1, blush: '232,96,116', nose: 1.1
    }
  };
  // ---- 表情。open 目の開き / low 下まぶたの上がり / tilt 上まぶたの傾き(+ = きりっと) / arc 閉じた目の弧(1 = にっこり) / gx, gy 目線(mm、+x = 本人の左)
  //      is ひとみの大きさ / by まゆの高さ / ba まゆの角度(+ = 内がわが下がる) / bb まゆの丸み / mw 口の幅 / mc 口角(+ = 上がる) / mo 口の開き / ma 左右の差 / bl ほお / tear なみだ / kira 目の光
  F.DEF = { open: 0.96, openR: null, low: 0, tilt: 0, arc: 0, gx: 0, gy: 0, is: 1, by: 0, ba: 0, bb: 1, mw: 40, mc: 0.7, mo: 0, ma: 0, my: 0, bl: 0.6, tear: 0, kira: 0, mt: 1 };
  F.SETS = {
    kurenai: {
      normal: { label: 'いつもの笑顔', mw: 45, mc: 0.86 },
      smile: { label: 'にこっ', open: 0.90, low: 0.30, by: 2, ba: -3, mw: 46, mc: 1.0, bl: 0.85 },
      laugh: { label: 'わあい！', open: 0.98, low: 0.12, by: 4, ba: -4, mw: 50, mc: 0.9, mo: 0.95, bl: 0.95, kira: 1 },
      happy: { label: 'にっこり（目をつむる）', open: 0, arc: 1, by: 2.5, ba: -4, mw: 48, mc: 0.9, mo: 0.80, bl: 1 },
      wink: { label: 'ウインク', open: 0.96, openR: 0, arc: 1, by: 2.5, ba: -3, mw: 44, mc: 1.0, mo: 0.42, ma: 0.25, bl: 0.9 },
      serious: { label: 'まけないよ！', open: 0.92, tilt: 0.55, by: -5, ba: 12, bb: 0.5, mw: 34, mc: 0.25, bl: 0.5 },
      shout: { label: 'いっけえー！', open: 0.98, tilt: 0.65, by: -5, ba: 15, bb: 0.4, mw: 46, mc: 0.35, mo: 1.0, bl: 0.6 },
      surprise: { label: 'ええっ！？', open: 1.16, is: 0.86, by: 8, ba: -5, bb: 1.4, mw: 22, mc: -0.1, mo: 0.75, bl: 0.6 },
      shy: { label: 'てれてれ', open: 0.74, low: 0.16, tilt: -0.25, gx: 4.5, gy: -4, by: 1, ba: -9, mw: 26, mc: 0.45, bl: 1.7 },
      pain: { label: 'いたっ', open: 0.0, arc: -0.4, by: -3, ba: 12, bb: 0.4, mw: 36, mc: -0.5, mo: 0.30, bl: 0.6 },
      sad: { label: 'しょんぼり', open: 0.76, tilt: -0.55, gx: 1, gy: -4, by: 1, ba: -14, bb: 0.7, mw: 28, mc: -0.60, bl: 0.45 },
      cry: { label: 'ぐすん（なみだ）', open: 0, arc: -0.2, by: 0.5, ba: -16, bb: 0.6, mw: 30, mc: -0.70, bl: 0.95, tear: 1 },
      calm: { label: 'しずかに目を閉じる', open: 0, by: -1.5, ba: 3, bb: 0.8, mw: 28, mc: 0.02, bl: 0.45 },
      closed: { label: '目を閉じる', open: 0, mc: 0.6 }
    },
    aoi: {
      normal: { label: 'おだやか', open: 0.86, mw: 34, mc: 0.30 },
      smile: { label: 'ふふっ', open: 0.74, low: 0.32, by: 1.5, ba: -4, mw: 40, mc: 0.95, bl: 0.85 },
      laugh: { label: 'うれしい！', open: 0.92, low: 0.16, by: 3, ba: -5, mw: 38, mc: 0.9, mo: 0.62, bl: 0.95, kira: 1 },
      happy: { label: 'にこにこ（目をつむる）', open: 0, arc: 1, by: 2, ba: -5, mw: 38, mc: 0.95, bl: 1 },
      wink: { label: 'ウインク', open: 0.92, openR: 0, arc: 1, by: 2, ba: -3, mw: 36, mc: 0.95, ma: 0.25, bl: 0.9 },
      serious: { label: '集中', open: 0.84, tilt: 0.45, by: -4, ba: 10, bb: 0.6, mw: 28, mc: 0.05, bl: 0.45 },
      shout: { label: 'はああっ！', open: 0.94, tilt: 0.60, by: -4, ba: 14, bb: 0.5, mw: 34, mc: 0.15, mo: 0.80, bl: 0.5 },
      surprise: { label: 'えっ……？', open: 1.20, is: 0.86, by: 7, ba: -5, bb: 1.3, mw: 18, mc: -0.05, mo: 0.55, bl: 0.6 },
      shy: { label: 'はずかしい……', open: 0.68, low: 0.18, tilt: -0.25, gx: -4.5, gy: -4.5, by: 0.5, ba: -10, mw: 22, mc: 0.35, bl: 1.8 },
      pain: { label: 'くっ……', open: 0.26, tilt: 0.35, low: 0.40, by: -4, ba: 12, bb: 0.4, mw: 30, mc: -0.40, mo: 0.18, bl: 0.5 },
      sad: { label: 'かなしい', open: 0.66, tilt: -0.55, gx: -1, gy: -4, by: 0.5, ba: -14, bb: 0.7, mw: 24, mc: -0.50, bl: 0.4, tear: 1 },
      cry: { label: 'なみだ……', open: 0, by: 0, ba: -14, bb: 0.7, mw: 22, mc: -0.55, bl: 0.75, tear: 1 },
      calm: { label: 'しずかに目を閉じる', open: 0, by: -1.5, ba: 2, bb: 0.8, mw: 24, mc: 0.02, bl: 0.4 },
      closed: { label: '目を閉じる', open: 0, mw: 36, mc: 0.5 }
    }
  };
  F.ORDER = ['normal', 'smile', 'laugh', 'happy', 'wink', 'serious', 'shout', 'surprise', 'shy', 'sad', 'cry', 'pain', 'calm'];
  F.use = function (w) { F.who = w; F.SET = F.SETS[w]; F.SKIN = F.WHO[w].SKIN; return F; };
  F.get = function (n, w) { var o = {}, k, S = F.SETS[w || F.who]; for (k in F.DEF) o[k] = F.DEF[k]; for (k in S.normal) if (k !== 'label') o[k] = S.normal[k]; var s = typeof n === 'string' ? S[n] || {} : n; for (k in s) if (k !== 'label') o[k] = s[k]; return o; };
  F.mix = function (a, b, t) { var o = {}; for (var k in a) { var x = a[k], y = b[k]; if (k === 'openR' && (x === null || y === null)) { if (x === null && y === null) { o[k] = null; continue; } x = x === null ? a.open : x; y = y === null ? b.open : y; } o[k] = typeof x === 'number' && typeof y === 'number' ? x + (y - x) * t : (t < 0.5 ? x : y); } return o; };
  F.use('kurenai');
  function L(a, b, t) { return a + (b - a) * t; }
  function cl(x, a, b) { return x < a ? a : x > b ? b : x; }
  function ss(a, b, x) { var t = cl((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }
  // 点の列を通る なめらかな線（n 等分）
  function spl(P, n) { var o = [], m = P.length - 1; for (var i = 0; i <= n; i++) { var x = i / n * m, j = Math.min(m - 1, Math.floor(x)), t = x - j, a = P[Math.max(0, j - 1)], b = P[j], c = P[j + 1], d = P[Math.min(m, j + 2)]; o.push([0, 1].map(function (k) { return 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t * t * t); })); } return o; }
  function tab(T, t, k) { for (var i = 0; i < T.length - 1; i++) if (t <= T[i + 1][0]) { var q = (t - T[i][0]) / (T[i + 1][0] - T[i][0]); return L(T[i][k], T[i + 1][k], q * q * (3 - 2 * q)); } return T[T.length - 1][k]; }
  function pth(g, P, st) { P.forEach(function (p, i) { i || !st ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]); }); }
  function glow(g, x, y, r, c, sy) { g.save(); g.translate(x, y); g.scale(1, sy); var q = g.createRadialGradient(0, 0, 0, 0, 0, r); q.addColorStop(0, c); q.addColorStop(0.5, c.replace(/([\d.]+)\)$/, function (_, a) { return a * 0.42 + ')'; })); q.addColorStop(1, c.replace(/[\d.]+\)$/, '0)')); g.fillStyle = q; g.fillRect(-r, -r, r * 2, r * 2); g.restore(); }

  F.draw = function (g, S, e, who) {
    var w = F.WHO[who || F.who], k = S / F.W; g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.fillStyle = w.SKIN; g.fillRect(0, 0, S, S);
    g.setTransform(k, 0, 0, -k, S / 2, S + F.Y0 * k); g.lineCap = 'round'; g.lineJoin = 'round'; var gr;
    [-1, 1].forEach(function (s) {
      // ほおの赤みと、ななめの細い線 3 本
      glow(g, s * 54, w.E - 28, 27, 'rgba(' + w.blush + ',' + 0.52 * Math.min(1.5, e.bl) + ')', 0.58);
      if (e.bl > 0.3) { g.strokeStyle = 'rgba(' + w.blush + ',' + Math.min(0.80, 0.50 * e.bl) + ')'; g.lineWidth = 0.7; for (var i = 0; i < 3; i++) { var x = s * 53 + (i - 1) * 5.0, y = w.E - 28 + (i - 1) * 0.8; g.beginPath(); g.moveTo(x - 1.4, y - 2.4); g.lineTo(x + 1.4, y + 2.4); g.stroke(); } }
    });
    [-1, 1].forEach(function (s) { var z = w.SKIN, c0 = 'rgba(' + [1, 3, 5].map(function (i) { return parseInt(z.substr(i, 2), 16); }).join(',') + ','; gr = g.createLinearGradient(s * 80, 0, s * 92, 0); gr.addColorStop(0, c0 + '0)'); gr.addColorStop(1, c0 + '1)'); g.fillStyle = gr; g.fillRect(s > 0 ? 80 : -106, -10, 26, 230); });
    // 鼻：木の葉の形の小さな光と、影の点（紅）・ななめの短い線（蒼）
    var ny = w.E - w.ny;
    if (w.lip) { // 蒼
      g.fillStyle = 'rgba(255,247,243,0.95)'; g.beginPath(); g.moveTo(-6.0, ny - 2.6); g.quadraticCurveTo(-4.8, ny + 2.0, 3.4, ny + 6.2); g.quadraticCurveTo(4.2, ny + 1.0, 0.6, ny - 2.4); g.quadraticCurveTo(-3.2, ny - 5.0, -6.0, ny - 2.6); g.fill();
      g.strokeStyle = 'rgba(92,40,56,0.70)'; g.lineWidth = 0.6; g.beginPath(); g.moveTo(3.5, ny + 5.8); g.quadraticCurveTo(4.0, ny + 1.0, 0.6, ny - 2.6); g.stroke();
      g.fillStyle = 'rgba(84,34,46,0.92)'; g.beginPath(); g.moveTo(-0.6, ny - 6.6); g.quadraticCurveTo(2.6, ny - 9.4, 4.6, ny - 13.2); g.quadraticCurveTo(1.8, ny - 10.8, -1.1, ny - 7.3); g.closePath(); g.fill();
    } else {     // 紅
      g.save(); g.shadowColor = 'rgba(255,232,216,0.9)'; g.shadowBlur = 1.2 * k; g.fillStyle = 'rgba(255,240,229,0.96)'; g.beginPath(); g.moveTo(5.2, ny + 5.4); g.quadraticCurveTo(-3.4, ny + 5.6, -6.6, ny + 1.4); g.quadraticCurveTo(-6.4, ny - 2.0, -2.6, ny - 3.0); g.quadraticCurveTo(2.2, ny - 1.6, 5.2, ny + 5.4); g.fill(); g.restore();
      g.fillStyle = 'rgba(112,54,54,0.90)'; g.beginPath(); g.moveTo(-0.6, ny - 2.0); g.quadraticCurveTo(2.0, ny - 1.6, 3.4, ny - 3.8); g.quadraticCurveTo(2.6, ny - 5.8, 1.0, ny - 5.2); g.quadraticCurveTo(-0.2, ny - 4.0, -0.6, ny - 2.0); g.fill();
    }
    [-1, 1].forEach(function (s) { eye(g, s, e, w); });
    mouth(g, e, w);
    g.restore();
  };
  // 髪ごしに見せる線（まゆと上まつげ）だけの絵。背景はすきとおる
  F.drawOver = function (g, S, e, who) {
    var w = F.WHO[who || F.who], k = S / F.W; g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, S, S); g.setTransform(k, 0, 0, -k, S / 2, S + F.Y0 * k); g.lineCap = 'round'; g.lineJoin = 'round';
    [-1, 1].forEach(function (s) { eye(g, s, e, w, 1); }); g.restore();
  };

  // 目 1 つ。s = +1 本人の左 / -1 右。中は「目がしら → 目じり」の向きで描く
  function eye(g, s, e, w, over) {
    var op = s < 0 && e.openR !== null && e.openR !== undefined ? e.openR : e.open, i, N = 40, c = w.iris;
    g.save(); g.translate(s * w.x, w.E); g.scale(s, 1);
    var o1 = Math.min(1, op), ex = Math.max(0, op - 1), hap = cl(e.arc, 0, 1), cr = cl(-e.arc, 0, 1);
    var base = w.C.map(function (p, j) { var h = w.H[j]; return [L(p[0], h[0], hap), L(p[1], h[1], hap) + cr * 6 * (j / 6 - 0.4)]; });
    var up = w.U.map(function (p, j) { var t = j / 6, m = Math.sin(Math.PI * t), y = p[1] * (1 + ex * 0.9 * m) - e.tilt * 7.5 * (0.75 - t) * (0.35 + 0.65 * m); return [L(base[j][0], p[0], o1), L(base[j][1], y, o1)]; });
    var lo = w.L.map(function (p, j) { var t = j / 6, m = Math.sin(Math.PI * t), y = p[1] * (1 + ex * 0.25 * m) + e.low * 9 * m, q = ss(0, 0.55, op); return [L(base[j][0], p[0], q), L(base[j][1] - 0.4, y, q)]; });
    var U = spl(up, N), D = spl(lo, N), O = U[N];
    if (!over) {
      if (op > 0.06) {
        g.save(); g.beginPath(); pth(g, U, 1); for (i = N; i >= 0; i--) g.lineTo(D[i][0], D[i][1]); g.closePath(); g.clip();
        // 白目：地の色と、上まぶたの下の、くっきりした影
        g.fillStyle = w.white[0]; g.fillRect(-45, -45, 95, 95);
        g.fillStyle = w.white[1]; g.beginPath(); pth(g, U, 1); for (i = N; i >= 0; i--) g.lineTo(U[i][0], U[i][1] - w.shy * (0.55 + 0.75 * Math.pow(Math.abs(i / N * 2 - 1), 1.5)) * Math.min(1, 0.4 + 0.6 * o1)); g.closePath(); g.fill();
        // ひとみ：濃いふち → 上は暗い色、下へ向かって明るい → 下に三日月の明るい所
        var cx = (w.ix || 0) + e.gx * s, cy = w.iy + e.gy, rx = w.rx * e.is, ry = w.ry * e.is, a, t;
        g.fillStyle = c.rim; sup(g, cx, cy, rx, ry); g.fill();
        g.save(); sup(g, cx, cy, rx - 1.7, ry - 1.5); g.clip();
        var q = g.createLinearGradient(0, cy + ry, 0, cy - ry); q.addColorStop(0, c.top); q.addColorStop(0.26, c.top); q.addColorStop(0.40, c.a); q.addColorStop(0.55, c.a); q.addColorStop(0.68, c.b); q.addColorStop(0.86, c.c); q.addColorStop(1, c.c); g.fillStyle = q; g.fillRect(cx - rx, cy - ry, rx * 2, ry * 2);
        // 上のうつりこみ（やや明るい、ななめの窓）
        g.fillStyle = 'rgba(' + c.ray + ',0.20)'; g.beginPath(); g.moveTo(cx - rx * 0.62 * s, cy + ry * 0.30); g.lineTo(cx - rx * 0.10 * s, cy + ry * 0.78); g.lineTo(cx + rx * 0.30 * s, cy + ry * 0.62); g.lineTo(cx - rx * 0.20 * s, cy + ry * 0.16); g.closePath(); g.fill();
        // 光彩：放射の明るい筋と、ひとみのまわりの輪
        if (c.cell) { for (i = 0; i < 9; i++) { a = Math.PI * (1.10 + 0.80 * i / 8); g.strokeStyle = 'rgba(' + c.ray + ',' + (0.20 + 0.22 * Math.sin(Math.PI * i / 8)) + ')'; g.lineWidth = i % 2 ? 1.0 : 1.9; g.beginPath(); g.moveTo(cx + Math.cos(a) * rx * 0.60, cy + Math.sin(a) * ry * 0.60); g.lineTo(cx + Math.cos(a) * rx * 0.88, cy + Math.sin(a) * ry * 0.88); g.stroke(); }
          g.strokeStyle = c.ring; g.lineWidth = 0.95; g.beginPath(); g.ellipse(cx, cy - ry * 0.02, rx * 0.54, ry * 0.60, 0, Math.PI * 1.02, Math.PI * 1.98); g.stroke(); }
        else { glow(g, cx + rx * 0.50 * s, cy - ry * 0.34, rx * 0.42, 'rgba(' + c.ray + ',0.62)', 1.1); glow(g, cx - rx * 0.46 * s, cy - ry * 0.36, rx * 0.34, 'rgba(' + c.ray + ',0.40)', 1.2); }
        // 下の三日月
        g.fillStyle = c.d; g.beginPath(); g.moveTo(cx - rx * 0.62, cy - ry * 0.74); g.quadraticCurveTo(cx - rx * 0.44, cy - ry * 0.50, cx, cy - ry * 0.49); g.quadraticCurveTo(cx + rx * 0.44, cy - ry * 0.50, cx + rx * 0.62, cy - ry * 0.74); g.quadraticCurveTo(cx, cy - ry * 1.16, cx - rx * 0.62, cy - ry * 0.74); g.closePath(); g.fill();
        // 瞳孔（中がわずかに明るい）
        g.fillStyle = c.pu; g.beginPath(); g.ellipse(cx, cy - ry * 0.10, rx * (c.cell ? 0.26 : 0.23), ry * (c.cell ? 0.34 : 0.30), 0, 0, 7); g.fill(); g.fillStyle = c.cell ? 'rgba(66,104,214,0.75)' : 'rgba(96,44,150,0.60)'; g.beginPath(); g.ellipse(cx, cy - ry * 0.12, rx * 0.11, ry * 0.17, 0, 0, 7); g.fill();
        g.restore();
        // 上まぶたの落ち影（ひとみの上のほう）
        g.fillStyle = 'rgba(20,6,40,0.42)'; g.beginPath(); pth(g, U, 1); for (i = N; i >= 0; i--) g.lineTo(U[i][0], U[i][1] - 3.6 * Math.min(1, o1)); g.closePath(); g.fill();
        // 光（左右で同じ向き。見る人の左に大きいだ円、右上に小さい点、右下に短いななめ）
        var hy0 = Math.min(cy + ry * 0.26, U[Math.round(N * (s > 0 ? 0.34 : 0.62))][1] - 5.6); g.fillStyle = '#ffffff'; g.beginPath(); g.ellipse(cx - rx * 0.62 * s, hy0, rx * 0.250, ry * 0.185, 0.26 * s, 0, 7); g.fill();
        g.globalAlpha = c.cell ? 1 : 0.55; g.beginPath(); g.ellipse(cx + rx * 0.52 * s, cy + ry * 0.38, rx * 0.085, ry * 0.080, 0, 0, 7); g.fill(); g.globalAlpha = c.cell ? 0.92 : 0.75; g.beginPath(); g.ellipse(cx + rx * 0.60 * s, cy - ry * 0.40, rx * 0.065, ry * 0.125, -0.5 * s, 0, 7); g.fill(); g.globalAlpha = 1;
        if (e.kira > 0) { g.globalAlpha = Math.min(1, e.kira); star(g, cx + rx * 0.30 * s, cy + ry * 0.24, 3.6); g.globalAlpha = 1; }
        // なみだ：下にたまる光
        if (e.tear > 0) { g.globalAlpha = Math.min(1, e.tear); var td = D.map(function (p) { return p; }), tg = g.createLinearGradient(0, w.L[3][1] + 7, 0, w.L[3][1]); tg.addColorStop(0, 'rgba(210,238,255,0)'); tg.addColorStop(1, 'rgba(226,246,255,0.95)'); g.fillStyle = tg; g.beginPath(); pth(g, td, 1); for (i = N; i >= 0; i--) g.lineTo(D[i][0], D[i][1] + 6 * Math.sin(Math.PI * i / N)); g.closePath(); g.fill(); g.globalAlpha = 1; }
        g.restore();
        // 下まぶた：線はひとみの下だけ。目じりに、短いまつげ
        g.strokeStyle = w.lowC; g.lineCap = 'round'; if (op > 0.30) { var i0 = Math.round(N * (c.cell ? 0.36 : 0.40)), i1 = Math.round(N * (c.cell ? 0.70 : 0.62)); g.fillStyle = c.cell ? w.lowC : c.rim; g.beginPath(); for (i = i0; i <= i1; i++) i === i0 ? g.moveTo(D[i][0], D[i][1] + 0.5) : g.lineTo(D[i][0], D[i][1] + 0.5); for (i = i1; i >= i0; i--) g.lineTo(D[i][0], D[i][1] - 0.7 * Math.sin(Math.PI * (i - i0) / (i1 - i0))); g.closePath(); g.fill(); }
        if (op > 0.45) w.low.forEach(function (z) { var p = D[Math.round(z[0] * N)]; g.lineWidth = c.cell ? 0.8 : 0.6; g.beginPath(); g.moveTo(p[0], p[1] + 0.2); g.quadraticCurveTo(p[0] + z[1] * 0.25, p[1] + z[2] * 0.55, p[0] + z[1], p[1] + z[2]); g.stroke(); });
      }
      // ふたえ
      if (op > 0.25) { var fa = 0.78 * Math.min(1, (op - 0.25) * 3), FL = spl(w.fold.map(function (p, j) { return [p[0], p[1] - (1 - o1) * (j === 0 ? 5 : 9) * 1.0 + ex * 8]; }), 30), F1 = [], F2 = []; FL.forEach(function (p, i) { var h = w.foldW * Math.pow(Math.sin(Math.PI * Math.min(1, 0.06 + 0.90 * i / 30)), 0.8); F1.push([p[0], p[1] + h]); F2.push([p[0], p[1] - h]); }); g.fillStyle = 'rgba(' + w.foldC + ',' + fa + ')'; g.beginPath(); pth(g, F1, 1); pth(g, F2.reverse()); g.closePath(); g.fill(); if (w.crease && o1 > 0.5) { g.strokeStyle = 'rgba(' + w.foldC + ',0.72)'; g.lineWidth = 0.75; g.beginPath(); g.moveTo(w.crease[0][0], w.crease[0][1]); g.quadraticCurveTo(w.crease[1][0], w.crease[1][1], w.crease[2][0], w.crease[2][1]); g.stroke(); } }
    }
    // 上まつげ：太い線。目じりへ行くほど太く、くさびになる
    var th = op < 0.12 ? 0.80 : 1, A = [], B = []; for (i = 0; i <= N; i++) { t = i / N; var p0 = U[Math.max(0, i - 1)], p1 = U[Math.min(N, i + 1)], dx = p1[0] - p0[0], dy = p1[1] - p0[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l, nyy = dx / l; A.push([U[i][0] + nx * tab(w.lash, t, 1) * th, U[i][1] + nyy * tab(w.lash, t, 1) * th]); B.push([U[i][0] - nx * tab(w.lash, t, 2) * th, U[i][1] - nyy * tab(w.lash, t, 2) * th]); }
    var lg = g.createLinearGradient(-24, 0, 34, 0); lg.addColorStop(0, w.lashC[0]); lg.addColorStop(0.28, w.lashC[1]); lg.addColorStop(0.70, w.lashC[2]); lg.addColorStop(0.92, w.lashC[3]); lg.addColorStop(1, w.lashC[3]); g.fillStyle = lg;
    var W4 = w.wing, wo = w.U[6], cls = ss(0.1, 0.5, op), wy = function (p, z) { return [O[0] + (p[0] - wo[0]) * L(0.72, 1, cls), O[1] + (p[1] - wo[1]) * L(z, 1, cls) - (1 - cls) * (hap > 0.5 ? 2.0 : 0.5)]; };
    var w0 = wy(W4[0], 0.35), w1 = wy(W4[1], 0.30), w2 = wy(W4[2], 0.16), w3 = wy(W4[3], 0.1);
    var je = Math.round(N * L(1, w.wj, cls)), ae = A[je], ad = [ae[0] - A[je - 2][0], ae[1] - A[je - 2][1]], al = Math.hypot(w0[0] - ae[0], w0[1] - ae[1]) * 0.42 / (Math.hypot(ad[0], ad[1]) || 1);
    g.beginPath(); g.moveTo(L(U[0][0] - 1.6, w.tail[0], cls), L(U[0][1] - 1.4, w.tail[1], cls)); g.quadraticCurveTo(L(U[0][0], w.tail[0], 0.5), L(U[0][1], w.tail[1], 0.36), A[1][0], A[1][1]); pth(g, A.slice(1, je + 1)); g.quadraticCurveTo(ae[0] + ad[0] * al, ae[1] + ad[1] * al, w0[0], w0[1]); g.quadraticCurveTo(L(w0[0], w1[0], 0.6), L(w0[1], w1[1], 0.6) + 0.6, w1[0], w1[1]); g.quadraticCurveTo(L(w1[0], w2[0], 0.5) - 0.5, L(w1[1], w2[1], 0.5), w2[0], w2[1]); g.quadraticCurveTo(w3[0], w3[1], B[N][0], B[N][1]); for (i = N; i >= 0; i--) g.lineTo(B[i][0], B[i][1]); g.closePath(); g.fill();
    var shut = op < 0.12; w.spike.forEach(function (z) { if (shut && z[0] < 0.6) return; var j = Math.round(z[0] * N), p = shut ? B[j] : A[j], q0 = U[Math.max(0, j - 1)], q1 = U[Math.min(N, j + 1)], l = Math.hypot(q1[0] - q0[0], q1[1] - q0[1]) || 1, ux = (q1[0] - q0[0]) / l * z[3], uy = (q1[1] - q0[1]) / l * z[3], fy = shut ? (hap > 0.5 ? 0.10 : -0.62) : z[2] < 0 ? 1 : L(0.3, 1, cls), up1 = shut ? 0.7 : -0.7, bx = p[0], by = p[1] + up1, tx = p[0] + z[1] * (shut ? 0.8 : 1), ty = p[1] + z[2] * fy - (shut && hap > 0.5 ? 3.0 : 0), mx = L(bx, tx, 0.55) - 0.25 * z[1], my = L(by, ty, 0.55) + 0.12 * z[2]; g.beginPath(); g.moveTo(bx - ux, by - uy); g.quadraticCurveTo(mx, my, tx, ty); g.quadraticCurveTo(mx + ux * 0.9, my + uy * 0.9, bx + ux, by + uy); g.closePath(); g.fill(); });
    // 閉じた目のなみだ：まつげの下に 1 つぶ
    if (e.tear > 0 && op < 0.12 && !over) { var tp = U[27], tx0 = tp[0], ty0 = tp[1] - 2.2, tr = 3.7; g.save(); g.beginPath(); g.moveTo(tx0, ty0); g.bezierCurveTo(tx0 + 1.2, ty0 - 3.6, tx0 + tr, ty0 - 5.2, tx0 + tr, ty0 - 8.2); g.arc(tx0, ty0 - 8.2, tr, 0, -Math.PI, true); g.bezierCurveTo(tx0 - tr, ty0 - 5.2, tx0 - 1.2, ty0 - 3.6, tx0, ty0); g.closePath(); g.fillStyle = 'rgba(206,234,255,0.94)'; g.fill(); g.strokeStyle = 'rgba(88,140,214,0.75)'; g.lineWidth = 0.8; g.stroke(); g.fillStyle = 'rgba(255,255,255,0.98)'; g.beginPath(); g.ellipse(tx0 - 1.1, ty0 - 8.0, 1.0, 1.7, 0.3, 0, 7); g.fill(); g.restore(); }
    // まゆ
    var b = w.brow, an = e.ba * Math.PI / 180, P = b.p.map(function (p, n) { var x = p[0] - 2, y = (p[1] - b.p[2][1]) * e.bb; return [2 + x * Math.cos(an) - y * Math.sin(an), b.p[2][1] + e.by + x * Math.sin(an) + y * Math.cos(an)]; }), M = spl(P, 24), BA = [], BB = [];
    M.forEach(function (p, n) { t = n / 24; var x = t * 4, j = Math.min(3, Math.floor(x)), wd = L(b.w[j], b.w[j + 1], x - j) / 2; BA.push([p[0], p[1] + wd]); BB.push([p[0], p[1] - wd]); });
    g.fillStyle = b.c; g.beginPath(); pth(g, BA, 1); pth(g, BB.reverse()); g.closePath(); g.fill(); if (b.o) { g.strokeStyle = b.o; g.lineWidth = 0.7; g.stroke(); }
    g.restore();
  }
  function sup(g, x, y, a, b) { g.beginPath(); for (var i = 0; i <= 64; i++) { var t = i / 64 * Math.PI * 2, c = Math.cos(t), s = Math.sin(t), px = x + a * (c < 0 ? -1 : 1) * Math.pow(Math.abs(c), 0.86), py = y + b * (s < 0 ? -1 : 1) * Math.pow(Math.abs(s), 0.86); i ? g.lineTo(px, py) : g.moveTo(px, py); } g.closePath(); }
  function star(g, x, y, r) { g.fillStyle = '#fff'; g.beginPath(); for (var i = 0; i < 8; i++) { var a = i / 8 * Math.PI * 2, k = i % 2 ? r * 0.28 : r; i ? g.lineTo(x + Math.cos(a) * k, y + Math.sin(a) * k) : g.moveTo(x + Math.cos(a) * k, y + Math.sin(a) * k); } g.closePath(); g.fill(); }
  function mouth(g, e, w) {
    var y = w.my + e.my, h = e.mw / 2, c = e.mc * 5.2, A = [-h, y + c * (1 - e.ma)], B = [h, y + c * (1 + e.ma)], mid = y - e.mc * 3.4;
    if (e.mo > 0.03) {
      var H = e.mo * (w.lip ? 26 : 32), tY = mid + 2.6 + (e.mc > 0.3 ? 1.6 : 0) - e.mo * 0.6, bY = tY - H, r = e.mc > 0.3 ? 0.62 : 0.80, shape = function () { g.beginPath(); g.moveTo(A[0], A[1]); g.bezierCurveTo(A[0] * 0.55, tY, B[0] * 0.55, tY, B[0], B[1]); g.bezierCurveTo(B[0] * 0.96, L(B[1], bY, 0.62), B[0] * r, bY, 0, bY); g.bezierCurveTo(A[0] * r, bY, A[0] * 0.96, L(A[1], bY, 0.62), A[0], A[1]); g.closePath(); };
      g.save(); shape(); var q = g.createLinearGradient(0, tY, 0, bY); q.addColorStop(0, '#8e2030'); q.addColorStop(1, '#b8323e'); g.fillStyle = q; g.fill(); g.clip();
      g.fillStyle = '#f58a8a'; g.beginPath(); g.ellipse(0, bY + H * 0.12, h * 0.74, H * 0.42, 0, 0, 7); g.fill(); g.fillStyle = 'rgba(255,190,186,0.75)'; g.beginPath(); g.ellipse(-h * 0.14, bY + H * 0.34, h * 0.26, H * 0.07, 0.1, 0, 7); g.fill();
      if (e.mt && e.mo > 0.25) { g.fillStyle = '#fffaf8'; g.beginPath(); g.moveTo(A[0], A[1] + 2); g.lineTo(B[0], B[1] + 2); g.lineTo(B[0], B[1] - 1); g.bezierCurveTo(B[0] * 0.6, tY - H * 0.20 - 1.4, A[0] * 0.6, tY - H * 0.20 - 1.4, A[0], A[1] - 1); g.closePath(); g.fill(); }
      g.restore(); g.strokeStyle = w.mouthC; g.lineWidth = 1.35; shape(); g.stroke(); g.lineWidth = 1.9; g.beginPath(); g.moveTo(A[0], A[1]); g.bezierCurveTo(A[0] * 0.55, tY, B[0] * 0.55, tY, B[0], B[1]); g.stroke();
      g.strokeStyle = 'rgba(214,110,104,0.55)'; g.lineWidth = 1.0; g.beginPath(); g.moveTo(-h * 0.26, bY - 3.4); g.quadraticCurveTo(0, bY - 4.4, h * 0.26, bY - 3.4); g.stroke();
      if (w.lip) { g.strokeStyle = 'rgba(240,120,136,0.55)'; g.lineWidth = 2.0; g.beginPath(); g.moveTo(-h * 0.55, bY + H * 0.08); g.quadraticCurveTo(0, bY - 2.4, h * 0.55, bY + H * 0.08); g.stroke(); }
    } else {
      if (w.lip) { // 蒼：うすい桃色のつやのあるくちびる
        var lx = h * 0.70, l1 = g.createLinearGradient(0, mid + 1, 0, mid - 7.8), yy = function (x) { var t = Math.abs(x) / h; return mid + c * 0.95 * Math.pow(t, 1.9); }; l1.addColorStop(0, 'rgba(238,116,132,0.74)'); l1.addColorStop(0.55, 'rgba(246,138,148,0.56)'); l1.addColorStop(1, 'rgba(250,150,156,0.10)');
        g.fillStyle = l1; g.beginPath(); g.moveTo(-lx, yy(lx)); g.quadraticCurveTo(-lx * 0.5, mid - 0.4, 0, mid - 0.4); g.quadraticCurveTo(lx * 0.5, mid - 0.4, lx, yy(lx)); g.bezierCurveTo(lx * 0.78, mid - 5.2, lx * 0.42, mid - 7.6, 0, mid - 7.4); g.bezierCurveTo(-lx * 0.42, mid - 7.6, -lx * 0.78, mid - 5.2, -lx, yy(lx)); g.fill();
        g.fillStyle = 'rgba(240,132,146,0.40)'; g.beginPath(); g.moveTo(-lx * 0.92, yy(lx * 0.92)); g.quadraticCurveTo(-lx * 0.34, mid + 3.0, 0, mid + 1.9); g.quadraticCurveTo(lx * 0.34, mid + 3.0, lx * 0.92, yy(lx * 0.92)); g.quadraticCurveTo(lx * 0.4, mid - 0.4, 0, mid - 0.4); g.quadraticCurveTo(-lx * 0.4, mid - 0.4, -lx * 0.92, yy(lx * 0.92)); g.fill();
        g.fillStyle = 'rgba(255,255,255,0.92)'; g.beginPath(); g.ellipse(2.8, mid - 3.6, 2.1, 0.85, 0.05, 0, 7); g.fill(); g.beginPath(); g.ellipse(-2.8, mid - 3.7, 1.0, 0.6, 0, 0, 7); g.fill();
      }
      var ML = [], MA = [], MB = [], mi; for (mi = 0; mi <= 24; mi++) { var mt = mi / 24, m1 = 1 - mt, cyy = mid - c * 0.10; ML.push([m1 * m1 * m1 * A[0] + 3 * m1 * m1 * mt * A[0] * 0.52 + 3 * m1 * mt * mt * B[0] * 0.52 + mt * mt * mt * B[0], m1 * m1 * m1 * A[1] + 3 * m1 * m1 * mt * cyy + 3 * m1 * mt * mt * cyy + mt * mt * mt * B[1]]); } ML.forEach(function (p, n) { var u = Math.abs(n / 12 - 1), h2 = (0.36 + 0.42 * Math.pow(u, 1.6)); MA.push([p[0], p[1] + h2]); MB.push([p[0], p[1] - h2]); }); g.fillStyle = w.mouthC; g.beginPath(); pth(g, MA, 1); pth(g, MB.reverse()); g.closePath(); g.fill(); g.strokeStyle = w.mouthC;
      if (Math.abs(e.mc) > 0.2) { g.lineWidth = 1.55; [[A, -1], [B, 1]].forEach(function (z) { var p = z[0], d = z[1]; g.beginPath(); g.moveTo(p[0] - d * 1.8, p[1] - 0.7 * Math.sign(e.mc)); g.lineTo(p[0] + d * 0.5, p[1] + 0.9 * Math.sign(e.mc)); g.stroke(); }); }
      if (w.lip) { g.fillStyle = 'rgba(150,96,112,0.55)'; g.beginPath(); g.ellipse(0, mid - 11.6, 2.6, 0.55, 0, 0, 7); g.fill(); }
    }
  }
})(typeof window !== 'undefined' ? window : globalThis);

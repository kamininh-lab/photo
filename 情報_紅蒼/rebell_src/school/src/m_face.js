// 紅と蒼の顔の絵を描く（canvas 2D）。単位は mm。x = 顔のまん中から本人の左へ、y = あごの先から上へ。目と目の間 = 100。
// モデルに焼きこむ表情も、表示ページのまばたき・表情の切りかえも、この 1 つのファイルで描く。  FACE.use('kurenai' | 'aoi') で人を選ぶ
(function (root) {
  
  var F = {}; root.FACE = F;
  F.W = 210; F.Y0 = -5;                                            // 絵の範囲：横 210mm、下端 = あごの先の 5mm 下
  // ---- 二人の形と色。目の点は [外（目じり）へ +, 上へ +]、目がしら → 目じりの順 ----
  F.WHO = {
    kurenai: {
      SKIN: '#ffcfbd', E: 110, x: 50, lineC: '#5a2430',
      U: [[-20.8, 3.4], [-17.2, 11.0], [-9.0, 16.8], [1.5, 18.6], [12.0, 16.4], [20.8, 9.8], [26.6, 0.4]],       // 上まぶた（目じりは外へ長く、低い）
      L: [[-20.8, 3.4], [-18.8, -8.6], [-11.8, -16.8], [-0.4, -20.0], [11.4, -17.6], [20.4, -10.8], [26.6, 0.4]],  // 下まぶた
      C: [[-20.5, -6.0], [-13.5, -11.0], [-5, -13.8], [4, -14.6], [13.0, -13.2], [21.2, -9.4], [28.0, -3.8]],   // 閉じた線
      H: [[-20.5, -10], [-14, -2.4], [-5.5, 2.8], [4, 4.4], [13.2, 2.2], [21.4, -3.2], [28.0, -10.2]],             // にっこり閉じた線
      rx: 16.2, ry: 19.4, iy: -0.8, ix: -2.6,
      lash: [[0, 0.5, 0.3], [0.12, 1.5, 0.6], [0.35, 3.2, 0.9], [0.62, 4.4, 1.2], [0.85, 5.2, 1.9], [1, 4.0, 2.4]], wj: 0.88,
      wing: [[33.0, 1.4], [28.6, -2.6], [23.6, -9.0], [23.4, -4.4]], lashC: ['#5c2424', '#2a1018', '#1e0a13', '#33131a'],
      spike: [[0.07, -2.6, 0.9, 0.7], [0.15, -2.2, 2.0, 0.8], [0.62, 1.4, 2.4, 0.8], [0.74, 2.6, 2.7, 0.9], [0.85, 3.5, 2.0, 0.9]],
      low: [[0.70, 1.0, -2.2], [0.79, 1.7, -2.3], [0.88, 2.2, -1.8]], lid: 8.0, fold: [[-29, 18.0], [-19, 26.6], [-3, 31.0], [13, 29.4], [24, 22.6]], foldC: '134,66,62',
      iris: { rim: '#2c1052', top: '#40207c', a: '#6c39ae', b: '#9b55cf', c: '#cf86ea', d: '#f6c0fb', pu: '#210a40', ring: 'rgba(214,160,250,0.55)', ray: '236,196,255', hot: 'rgba(255,206,255,0.85)' },
      brow: { p: [[-29, 50.4], [-18, 56.6], [-4, 59.4], [11, 57.2], [26, 48.4]], w: [0.9, 2.3, 2.6, 2.0, 0.4], c: '#8c3a28' },
      my: 49.5, ny: 25, mouthC: '#7a2a30', lip: 0, blush: '255,92,84', nose: 1.25
    },
    aoi: {
      SKIN: '#ffd8d0', E: 106, x: 50, lineC: '#4a2440',
      U: [[-23.6, 1.0], [-18.8, 8.6], [-10, 13.8], [0.5, 15.8], [11.0, 15.0], [19.8, 10.4], [25.4, 2.4]],
      L: [[-23.6, 1.0], [-19.4, -7.6], [-10.5, -13.4], [0.5, -15.2], [11.2, -13.0], [19.6, -6.8], [25.4, 2.4]],
      C: [[-22.5, -6.4], [-14, -10.0], [-6, -12.0], [2.5, -12.6], [11.8, -11.2], [20.0, -7.8], [27.0, -3.0]],
      H: [[-22.5, -8], [-15, -1.6], [-6.5, 2.8], [2.5, 4.0], [11.8, 2.0], [20.0, -2.6], [27.0, -8.4]],
      rx: 15.0, ry: 17.2, iy: 0.2, ix: -2.0,
      lash: [[0, 0.5, 0.3], [0.12, 1.6, 0.6], [0.35, 3.6, 0.9], [0.62, 5.2, 1.1], [0.85, 6.2, 1.6], [1, 4.6, 2.0]], wj: 0.80,
      wing: [[35.6, 9.0], [29.8, 3.8], [24.2, -3.0], [23.4, 0.2]], lashC: ['#3c1c34', '#1a0f24', '#170b1c', '#5c1c2e'],
      spike: [[0.05, -3.2, 1.0, 0.7], [0.12, -3.2, 2.4, 0.8], [0.20, -2.2, 3.0, 0.8], [0.46, 0.6, 2.8, 0.8], [0.58, 1.7, 3.4, 0.9], [0.69, 2.9, 3.6, 0.9], [0.79, 4.2, 3.0, 0.9]],
      low: [[0.30, -0.8, -2.2], [0.66, 0.9, -2.6], [0.75, 1.7, -2.6], [0.84, 2.4, -2.2]], lid: 7.6, fold: [[-33, 13.6], [-23, 20.0], [-5, 24.4], [12, 24.6], [27, 20.4]], foldC: '104,54,84',
      iris: { rim: '#0e1c56', top: '#173086', a: '#2459cc', b: '#3f8df0', c: '#7cc2ff', d: '#cdefff', pu: '#0a1546', ring: 'rgba(160,212,255,0.60)', ray: '206,236,255', hot: 'rgba(220,246,255,0.90)' },
      brow: { p: [[-31, 34.6], [-20, 40.2], [-4, 43.0], [14, 42.4], [31, 37.0]], w: [1.0, 3.3, 2.7, 1.9, 0.4], c: '#22307a' },
      my: 43, ny: 27, mouthC: '#6a2a44', lip: 1, blush: '255,104,128', nose: 1.1
    },
    shikaku: {       // 昔の四角：細い四角の眼鏡ごしの、切れ長の赤茶の目。ほくろは本人の左のほほ
      SKIN: '#ffd3ba', E: 110, x: 48, lineC: '#4a2420', boy: 1, mole: [61, 65, 1.55],
      U: [[-19.5, 0.4], [-15.8, 6.6], [-8.2, 11.0], [1.0, 12.8], [10.8, 11.8], [18.6, 7.6], [24.2, 1.6]],
      L: [[-19.5, 0.4], [-16.4, -6.0], [-9.2, -10.6], [0.5, -12.2], [10.4, -10.8], [18.4, -5.6], [24.2, 1.6]],
      C: [[-19.0, -4.6], [-12.6, -7.8], [-5.2, -9.4], [3.0, -9.8], [11.6, -8.4], [19.2, -5.2], [25.0, -1.0]],
      H: [[-19.0, -7.0], [-13.4, -1.4], [-5.4, 2.2], [3.0, 3.2], [11.6, 1.4], [19.2, -2.8], [25.0, -8.0]],
      rx: 12.4, ry: 14.4, iy: 0.6, ix: -1.6,
      lash: [[0, 0.5, 0.3], [0.12, 1.3, 0.6], [0.35, 2.5, 0.9], [0.62, 3.1, 1.0], [0.85, 3.2, 1.1], [1, 2.2, 1.0]], wj: 0.88,
      wing: [[26.8, 2.6], [25.0, 0.6], [22.8, -2.6], [22.2, -1.0]], lashC: ['#40221f', '#20101a', '#160b14', '#301820'],
      spike: [],
      low: [], lid: 5.2, fold: [[-25, 12.0], [-17, 16.8], [-3.5, 20.0], [11.5, 19.0], [23.5, 13.4]], foldC: '128,70,62',
      iris: { rim: '#2a1014', top: '#40181c', a: '#702e2c', b: '#a05244', c: '#cc8468', d: '#f2c4a4', pu: '#1c080c', ring: 'rgba(240,180,150,0.50)', ray: '255,216,192', hot: 'rgba(255,212,184,0.80)' },
      brow: { p: [[-26, 31.6], [-13, 34.8], [1, 36.4], [15, 35.4], [30, 30.6]], w: [3.4, 7.0, 6.6, 4.4, 0.8], c: '#241826' },
      my: 48, ny: 29, mouthC: '#74322c', lip: 0, blush: '244,116,92', nose: 1.0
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
      normal: { label: 'おだやか', open: 0.86, mw: 35, mc: 0.42 },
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
    },
    shikaku: {
      normal: { label: 'ふだん', open: 0.92, mw: 38, mc: 0.38, bl: 0.20 },
      smile: { label: 'やわらかい笑み', open: 0.84, low: 0.22, by: 1.5, ba: -3, mw: 44, mc: 0.92, ma: 0.10, bl: 0.29 },
      laugh: { label: 'あははっ', open: 0.90, low: 0.18, by: 3, ba: -4, mw: 44, mc: 0.9, mo: 0.60, bl: 0.45 },
      happy: { label: 'にっこり（目をつむる）', open: 0, arc: 1, by: 2, ba: -4, mw: 42, mc: 0.95, bl: 0.45 },
      wink: { label: 'ウインク', open: 0.9, openR: 0, arc: 1, by: 2, ba: -3, mw: 42, mc: 0.95, bl: 0.4 },
      serious: { label: 'まじめ', open: 0.86, tilt: 0.42, by: -3.5, ba: 9, bb: 0.6, mw: 32, mc: -0.02, bl: 0.10 },
      shout: { label: 'さけぶ', open: 1.0, tilt: 0.5, by: -3.5, ba: 13, bb: 0.4, mw: 44, mc: 0.10, mo: 1.0, bl: 0.15 },
      surprise: { label: 'えっ', open: 1.24, is: 0.82, by: 7, ba: -4, bb: 1.2, mw: 20, mc: -0.05, mo: 0.55, bl: 0.20 },
      shy: { label: 'てれる', open: 0.70, low: 0.16, tilt: -0.2, gx: 5, gy: -3, by: 1, ba: -8, mw: 28, mc: 0.5, bl: 1.1 },
      sad: { label: 'かなしい', open: 0.74, tilt: -0.45, gy: -3, by: 1, ba: -12, bb: 0.7, mw: 28, mc: -0.42, bl: 0.15 },
      cry: { label: 'なみだ', open: 0, by: 0, ba: -13, bb: 0.7, mw: 26, mc: -0.5, bl: 0.4, tear: 1 },
      pain: { label: 'くっ', open: 0.30, tilt: 0.3, low: 0.4, by: -4, ba: 12, bb: 0.4, mw: 34, mc: -0.35, mo: 0.28, bl: 0.20 },
      calm: { label: 'しずかに目を閉じる', open: 0, by: -1, ba: 2, bb: 0.8, mw: 30, mc: 0.12, bl: 0.15 },
      closed: { label: '目を閉じる', open: 0, mw: 38, mc: 0.38 }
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
    // 前髪の下のうすい影、りんかくの赤み
    gr = g.createLinearGradient(0, 200, 0, w.E + 34); gr.addColorStop(0, 'rgba(226,120,110,' + (w.boy ? 0.12 : 0.30) + ')'); gr.addColorStop(0.55, 'rgba(236,146,134,' + (w.boy ? 0.06 : 0.14) + ')'); gr.addColorStop(1, 'rgba(240,160,150,0)'); g.fillStyle = gr; g.fillRect(-105, w.E + 30, 210, 120);
    [-1, 1].forEach(function (s) {
      // ほおの赤みと、ななめの細い線 3 本
      glow(g, s * 55, w.E - 32, 25, 'rgba(' + w.blush + ',' + 0.50 * Math.min(1.5, e.bl) + ')', 0.60);
      if (e.bl > 0.3) { g.strokeStyle = 'rgba(' + w.blush + ',' + Math.min(0.75, 0.42 * e.bl) + ')'; g.lineWidth = 0.75; for (var i = 0; i < 3; i++) { var x = s * 55 + (i - 1) * 5.4, y = w.E - 31; g.beginPath(); g.moveTo(x - 1.5, y - 3.2); g.lineTo(x + 1.5, y + 3.2); g.stroke(); } }
    });
    [-1, 1].forEach(function (s) { var z = w.SKIN, c0 = 'rgba(' + [1, 3, 5].map(function (i) { return parseInt(z.substr(i, 2), 16); }).join(',') + ','; gr = g.createLinearGradient(s * 80, 0, s * 92, 0); gr.addColorStop(0, c0 + '0)'); gr.addColorStop(1, c0 + '1)'); g.fillStyle = gr; g.fillRect(s > 0 ? 80 : -106, -10, 26, 230); });
    // 鼻：小さい影と光
    var ny = w.E - w.ny; glow(g, 0, ny - 1, 11, 'rgba(255,120,110,0.26)', 0.7);
    if (w.boy) { // 昔の四角：鼻すじの細い線と、小さい光
      g.strokeStyle = 'rgba(150,74,58,0.80)'; g.lineWidth = 1.25; g.beginPath(); g.moveTo(3.2, ny + 8.5); g.quadraticCurveTo(4.2, ny + 1.5, 4.9, ny - 2.2); g.quadraticCurveTo(3.6, ny - 4.4, 0.4, ny - 3.9); g.stroke();
      g.fillStyle = 'rgba(255,250,240,0.80)'; g.beginPath(); g.ellipse(-1.8, ny + 3.4, 1.5, 4.6, -0.16, 0, 7); g.fill();
    } else if (w.lip) { // 蒼
      g.strokeStyle = 'rgba(128,52,72,0.85)'; g.lineWidth = 1.05; g.beginPath(); g.moveTo(1.0, ny - 1.6); g.quadraticCurveTo(1.6, ny - 4.0, 3.0, ny - 6.6); g.stroke();
      g.fillStyle = 'rgba(255,255,252,0.96)'; g.beginPath(); g.moveTo(-3.6, ny - 1.4); g.quadraticCurveTo(-3.4, ny + 2.6, 1.2, ny + 6.4); g.quadraticCurveTo(1.8, ny + 2.2, 0.4, ny + 0.2); g.quadraticCurveTo(-1.4, ny - 1.6, -3.6, ny - 1.4); g.fill();
    } else {     // 紅
      g.fillStyle = 'rgba(150,60,62,0.86)'; g.beginPath(); g.moveTo(1.5, ny - 1.0); g.quadraticCurveTo(4.0, ny - 2.8, 2.0, ny - 5.0); g.quadraticCurveTo(2.2, ny - 2.8, 1.5, ny - 1.0); g.fill();
      g.fillStyle = 'rgba(255,255,252,0.96)'; g.beginPath(); g.ellipse(-1.6, ny + 1.8, 2.1 * w.nose, 3.0 * w.nose, -0.55, 0, 7); g.fill();
    }
    [-1, 1].forEach(function (s) { eye(g, s, e, w); });
    mouth(g, e, w);
    if (w.mole) { g.fillStyle = 'rgba(74,34,30,0.95)'; g.beginPath(); g.arc(w.mole[0], w.mole[1], w.mole[2], 0, 7); g.fill(); }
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
      // まぶたのうすい赤み
      if (op > 0.2) { g.beginPath(); pth(g, U, 1); for (i = N; i >= 0; i--) g.lineTo(U[i][0], U[i][1] + w.lid * 1.1 * Math.sin(Math.PI * (0.06 + 0.88 * i / N))); g.closePath(); g.fillStyle = 'rgba(236,120,116,0.24)'; g.fill(); }
      if (op > 0.06) {
        g.save(); g.beginPath(); pth(g, U, 1); for (i = N; i >= 0; i--) g.lineTo(D[i][0], D[i][1]); g.closePath(); g.clip();
        var wt = g.createLinearGradient(0, w.U[3][1], 0, w.L[3][1]); wt.addColorStop(0, '#a893bb'); wt.addColorStop(0.28, '#d9cde2'); wt.addColorStop(0.50, '#fbf8fb'); wt.addColorStop(1, '#ffffff'); g.fillStyle = wt; g.fillRect(-40, -40, 90, 90);
        // ひとみ
        var cx = (w.ix || 0) + e.gx * s, cy = w.iy + e.gy, rx = w.rx * e.is, ry = w.ry * e.is, a, t;
        g.fillStyle = c.rim; sup(g, cx, cy, rx, ry); g.fill();
        g.save(); sup(g, cx, cy, rx - 1.15, ry - 1.15); g.clip();
        var q = g.createLinearGradient(0, cy + ry, 0, cy - ry); q.addColorStop(0, c.top); q.addColorStop(0.24, c.top); q.addColorStop(0.44, c.a); q.addColorStop(0.66, c.b); q.addColorStop(0.86, c.c); q.addColorStop(1, c.d); g.fillStyle = q; g.fillRect(cx - rx, cy - ry, rx * 2, ry * 2);
        // 上のうつりこみ（窓のような明るい所）
        g.save(); g.translate(cx + 3.0 * s, cy + ry * 0.46); g.rotate(-0.12 * s); g.fillStyle = 'rgba(' + c.ray + ',0.22)'; g.beginPath(); g.ellipse(0, 0, rx * 0.44, ry * 0.22, 0, 0, 7); g.fill(); g.restore();
        // 光彩のすじ
        for (i = 0; i < 40; i++) { t = i / 40 * Math.PI * 2; var dn = 0.5 - 0.5 * Math.sin(t), k0 = 0.46 + 0.06 * Math.sin(i * 3.7), k1 = 0.80 + 0.12 * Math.sin(i * 5.3 + 1); g.strokeStyle = 'rgba(' + c.ray + ',' + (0.03 + 0.24 * dn * dn) + ')'; g.lineWidth = i % 2 ? 0.55 : 0.95; g.beginPath(); g.moveTo(cx + Math.cos(t) * rx * k0, cy + Math.sin(t) * ry * k0); g.lineTo(cx + Math.cos(t) * rx * k1, cy + Math.sin(t) * ry * k1); g.stroke(); }
        // 下の花びらのような明るい所
        for (i = 0; i < 5; i++) { a = -Math.PI / 2 + (i - 2) * 0.42; g.save(); g.translate(cx + Math.cos(a) * rx * 0.70, cy + Math.sin(a) * ry * 0.70); g.rotate(a + Math.PI / 2); var hh = g.createLinearGradient(0, -ry * 0.24, 0, ry * 0.20); hh.addColorStop(0, c.hot); hh.addColorStop(1, c.hot.replace(/[\d.]+\)$/, '0.10)')); g.fillStyle = hh; g.beginPath(); g.ellipse(0, 0, rx * 0.13, ry * 0.19, 0, 0, 7); g.fill(); g.restore(); }
        glow(g, cx, cy - ry * 0.82, rx * 0.86, c.hot, 0.46);
        // 瞳孔と、そのまわりの輪
                g.fillStyle = c.pu; g.beginPath(); g.ellipse(cx, cy - 1.0, rx * 0.27, ry * 0.35, 0, 0, 7); g.fill(); glow(g, cx, cy - ry * 0.24, rx * 0.20, 'rgba(' + c.ray + ',0.35)', 1.0);
        // ふちの内がわの明るい線（下だけ）
        g.strokeStyle = c.hot; g.lineWidth = 0.8; g.beginPath(); g.ellipse(cx, cy, rx - 2.3, ry - 2.3, 0, Math.PI * 1.16, Math.PI * 1.84); g.stroke(); g.restore();
        // 上まぶたの影
        g.strokeStyle = 'rgba(36,10,46,0.24)'; g.lineWidth = 15; g.beginPath(); pth(g, U, 1); g.stroke(); g.strokeStyle = 'rgba(36,10,46,0.36)'; g.lineWidth = 8; g.beginPath(); pth(g, U, 1); g.stroke();
        // 光（左右で同じ向き。見る人の左上）
        var top = Math.min(cy + ry * 0.40, U[Math.round(N * (s > 0 ? 0.34 : 0.62))][1] - w.lash[3][2] - 5.4); g.fillStyle = '#ffffff'; g.beginPath(); g.ellipse(cx - rx * 0.44 * s, top, rx * 0.23, ry * 0.21, 0.30 * s, 0, 7); g.fill();
        g.globalAlpha = 0.95; g.beginPath(); g.ellipse(cx + rx * 0.48 * s, cy - ry * 0.46, rx * 0.11, ry * 0.10, 0, 0, 7); g.fill(); g.globalAlpha = 1;
        if (e.kira > 0) { g.globalAlpha = Math.min(1, e.kira); star(g, cx + rx * 0.40 * s, cy + ry * 0.16, 3.6); g.globalAlpha = 1; }
        // なみだ：下にたまる光
        if (e.tear > 0) { g.globalAlpha = Math.min(1, e.tear); var td = D.map(function (p) { return p; }), tg = g.createLinearGradient(0, w.L[3][1] + 7, 0, w.L[3][1]); tg.addColorStop(0, 'rgba(210,238,255,0)'); tg.addColorStop(1, 'rgba(226,246,255,0.95)'); g.fillStyle = tg; g.beginPath(); pth(g, td, 1); for (i = N; i >= 0; i--) g.lineTo(D[i][0], D[i][1] + 6 * Math.sin(Math.PI * i / N)); g.closePath(); g.fill(); g.globalAlpha = 1; }
        g.restore();
        // 下まぶたの線：目じりから まん中へ細くなる
        g.fillStyle = w.lashC[0]; g.globalAlpha = 0.90; g.beginPath(); for (i = 15; i <= N; i++) i === 15 ? g.moveTo(D[i][0], D[i][1]) : g.lineTo(D[i][0], D[i][1]); for (i = N; i >= 15; i--) g.lineTo(D[i][0] + 0.3 * (i - 15) / (N - 15), D[i][1] - 1.7 * Math.pow((i - 15) / (N - 15), 0.75)); g.closePath(); g.fill(); g.globalAlpha = 1;
        g.strokeStyle = 'rgba(200,88,88,0.50)'; g.lineWidth = 0.8; g.beginPath(); for (i = 3; i <= 17; i++) i === 3 ? g.moveTo(D[i][0], D[i][1]) : g.lineTo(D[i][0], D[i][1]); g.stroke();
        if (op > 0.45) { g.strokeStyle = w.lashC[0]; g.lineWidth = 0.75; w.low.forEach(function (z) { var p = D[Math.round(z[0] * N)]; g.beginPath(); g.moveTo(p[0], p[1] + 0.2); g.quadraticCurveTo(p[0] + z[1] * 0.25, p[1] + z[2] * 0.55, p[0] + z[1], p[1] + z[2]); g.stroke(); }); }
      }
      // ふたえ
      if (op > 0.25) { var fa = 0.78 * Math.min(1, (op - 0.25) * 3), FL = spl(w.fold.map(function (p, j) { return [p[0], p[1] - (1 - o1) * (j === 0 ? 5 : 9) * 1.0 + ex * 8]; }), 30), F1 = [], F2 = []; FL.forEach(function (p, i) { var h = 0.62 * Math.sin(Math.PI * Math.min(1, 0.10 + 0.86 * i / 30)); F1.push([p[0], p[1] + h]); F2.push([p[0], p[1] - h]); }); g.fillStyle = 'rgba(' + w.foldC + ',' + fa + ')'; g.beginPath(); pth(g, F1, 1); pth(g, F2.reverse()); g.closePath(); g.fill(); }
    }
    // 上まつげ：太い線。目じりへ行くほど太く、くさびになる
    var th = op < 0.12 ? 0.80 : 1, A = [], B = []; for (i = 0; i <= N; i++) { t = i / N; var p0 = U[Math.max(0, i - 1)], p1 = U[Math.min(N, i + 1)], dx = p1[0] - p0[0], dy = p1[1] - p0[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l, nyy = dx / l; A.push([U[i][0] + nx * tab(w.lash, t, 1) * th, U[i][1] + nyy * tab(w.lash, t, 1) * th]); B.push([U[i][0] - nx * tab(w.lash, t, 2) * th, U[i][1] - nyy * tab(w.lash, t, 2) * th]); }
    var lg = g.createLinearGradient(-24, 0, 34, 0); lg.addColorStop(0, w.lashC[0]); lg.addColorStop(0.28, w.lashC[1]); lg.addColorStop(0.76, w.lashC[2]); lg.addColorStop(1, w.lashC[3]); g.fillStyle = lg;
    var W4 = w.wing, wo = w.U[6], cls = ss(0.1, 0.5, op), wy = function (p, z) { return [O[0] + (p[0] - wo[0]) * L(0.72, 1, cls), O[1] + (p[1] - wo[1]) * L(z, 1, cls) - (1 - cls) * (hap > 0.5 ? 2.0 : 0.5)]; };
    var w0 = wy(W4[0], 0.35), w1 = wy(W4[1], 0.30), w2 = wy(W4[2], 0.16), w3 = wy(W4[3], 0.1);
    var je = Math.round(N * L(1, w.wj, cls)), ae = A[je], ad = [ae[0] - A[je - 2][0], ae[1] - A[je - 2][1]], al = Math.hypot(w0[0] - ae[0], w0[1] - ae[1]) * 0.42 / (Math.hypot(ad[0], ad[1]) || 1);
    g.beginPath(); g.moveTo(U[0][0] - 1.6, U[0][1] - 1.4); pth(g, A.slice(0, je + 1)); g.quadraticCurveTo(ae[0] + ad[0] * al, ae[1] + ad[1] * al, w0[0], w0[1]); g.quadraticCurveTo(L(w0[0], w1[0], 0.6), L(w0[1], w1[1], 0.6) + 0.6, w1[0], w1[1]); g.quadraticCurveTo(L(w1[0], w2[0], 0.5) - 0.5, L(w1[1], w2[1], 0.5), w2[0], w2[1]); g.quadraticCurveTo(w3[0], w3[1], B[N][0], B[N][1]); for (i = N; i >= 0; i--) g.lineTo(B[i][0], B[i][1]); g.closePath(); g.fill();
    var shut = op < 0.12; w.spike.forEach(function (z) { if (shut && z[0] < 0.6) return; var j = Math.round(z[0] * N), p = shut ? B[j] : A[j], q0 = U[Math.max(0, j - 1)], q1 = U[Math.min(N, j + 1)], l = Math.hypot(q1[0] - q0[0], q1[1] - q0[1]) || 1, ux = (q1[0] - q0[0]) / l * z[3], uy = (q1[1] - q0[1]) / l * z[3], fy = shut ? (hap > 0.5 ? 0.10 : -0.62) : L(0.3, 1, cls), up1 = shut ? 0.7 : -0.7, bx = p[0], by = p[1] + up1, tx = p[0] + z[1] * (shut ? 0.8 : 1), ty = p[1] + z[2] * fy - (shut && hap > 0.5 ? 3.0 : 0), mx = L(bx, tx, 0.55) - 0.25 * z[1], my = L(by, ty, 0.55) + 0.12 * z[2]; g.beginPath(); g.moveTo(bx - ux, by - uy); g.quadraticCurveTo(mx, my, tx, ty); g.quadraticCurveTo(mx + ux * 0.9, my + uy * 0.9, bx + ux, by + uy); g.closePath(); g.fill(); });
    if (op > 0.3 && !over) { g.strokeStyle = 'rgba(178,74,66,0.55)'; g.lineWidth = 0.7; g.beginPath(); for (i = 9; i <= 24; i++) i === 9 ? g.moveTo(U[i][0], U[i][1] + 1.4) : g.lineTo(U[i][0], U[i][1] + 1.4); g.stroke(); }
    // 閉じた目のなみだ：まつげの下に 1 つぶ
    if (e.tear > 0 && op < 0.12 && !over) { var tp = U[27], tx0 = tp[0], ty0 = tp[1] - 2.2, tr = 3.7; g.save(); g.beginPath(); g.moveTo(tx0, ty0); g.bezierCurveTo(tx0 + 1.2, ty0 - 3.6, tx0 + tr, ty0 - 5.2, tx0 + tr, ty0 - 8.2); g.arc(tx0, ty0 - 8.2, tr, 0, -Math.PI, true); g.bezierCurveTo(tx0 - tr, ty0 - 5.2, tx0 - 1.2, ty0 - 3.6, tx0, ty0); g.closePath(); g.fillStyle = 'rgba(206,234,255,0.94)'; g.fill(); g.strokeStyle = 'rgba(88,140,214,0.75)'; g.lineWidth = 0.8; g.stroke(); g.fillStyle = 'rgba(255,255,255,0.98)'; g.beginPath(); g.ellipse(tx0 - 1.1, ty0 - 8.0, 1.0, 1.7, 0.3, 0, 7); g.fill(); g.restore(); }
    // まゆ
    var b = w.brow, an = e.ba * Math.PI / 180, P = b.p.map(function (p, n) { var x = p[0] - 2, y = (p[1] - b.p[2][1]) * e.bb; return [2 + x * Math.cos(an) - y * Math.sin(an), b.p[2][1] + e.by + x * Math.sin(an) + y * Math.cos(an)]; }), M = spl(P, 24), BA = [], BB = [];
    M.forEach(function (p, n) { t = n / 24; var x = t * 4, j = Math.min(3, Math.floor(x)), wd = L(b.w[j], b.w[j + 1], x - j) / 2; BA.push([p[0], p[1] + wd]); BB.push([p[0], p[1] - wd]); });
    g.fillStyle = b.c; g.beginPath(); pth(g, BA, 1); pth(g, BB.reverse()); g.closePath(); g.fill();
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
      g.strokeStyle = w.mouthC; g.lineWidth = 1.35; g.beginPath(); g.moveTo(A[0], A[1]); g.bezierCurveTo(A[0] * 0.52, mid - c * 0.10, B[0] * 0.52, mid - c * 0.10, B[0], B[1]); g.stroke();
      if (Math.abs(e.mc) > 0.2) { g.lineWidth = 1.7; [[A, -1], [B, 1]].forEach(function (z) { var p = z[0], d = z[1]; g.beginPath(); g.moveTo(p[0] - d * 1.8, p[1] - 0.7 * Math.sign(e.mc)); g.lineTo(p[0] + d * 0.5, p[1] + 0.9 * Math.sign(e.mc)); g.stroke(); }); }
      if (!w.lip) { g.strokeStyle = 'rgba(220,110,104,0.45)'; g.lineWidth = 0.9; g.beginPath(); g.moveTo(-4.4, mid - 6.8); g.quadraticCurveTo(0, mid - 7.8, 4.4, mid - 6.8); g.stroke(); }
    }
  }
})(typeof window !== 'undefined' ? window : globalThis);

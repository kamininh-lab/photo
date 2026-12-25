'use strict';
// ============================================================
//  m_face_b.js : 昔の四角の、新しい顔（第 2 版。原画の表情 8 つと、いままでの名前）。m_face.js の口（WHO・SETS・get・draw）のうち、四角の分だけを、ここの物にかえる
//    もとは art/3Dモデル/昔の四角/作成用/view/face.js（そこから make_face_b.py で作る。じかに直さない）
//    表情：normal 通常・smile 微笑・serious 真剣・surprise 驚き・worry 困惑・panic 焦り・idea ひらめき・happy 満足・laugh・wink・shout・shy・pain・sad・cry・calm・closed
// ============================================================
(function () {
  var BOX = {};
  (function (root) {
    var F = {}; root.FACE = F;
    F.W = 210; F.Y0 = -5;                                            // 絵の範囲：横 210mm、下端 = あごの先の 5mm 下
    // ---- 二人の形と色。目の点は [外（目じり）へ +, 上へ +]、目がしら → 目じりの順 ----
    F.WHO = {
      // 昔の四角（学生）：切れ長の目・太く黒い上まつげ・赤茶のひとみに紺の瞳孔。原画（前のシートの胸から上の絵）を、頭の形にそって正面へ開いて写した
      shikaku: {
        SKIN: '#fdccb7', E: 130, x: 50, lineC: '#2c1220', boy: 1,
        U: [[-20.6, 1.8], [-15.6, 5.6], [-9.6, 7.9], [-2.4, 8.6], [5.0, 7.6], [11.6, 4.3], [16.8, -0.6]],
        L: [[-20.6, 1.8], [-17.6, 1.1], [-15.8, -3.6], [-7.2, -7.4], [4.2, -8.1], [11.2, -6.4], [16.0, -0.6]],
        C: [[-21.6, -1.6], [-15.6, -4.2], [-9.0, -5.8], [-2.0, -6.4], [5.6, -5.8], [12.8, -3.8], [19.4, -0.6]],
        H: [[-21.2, -4.4], [-15.6, 0.6], [-9.0, 3.8], [-2.0, 4.8], [5.6, 3.4], [12.8, -0.4], [19.4, -5.4]],
        rx: 9.3, ry: 10.6, iy: 2.4, ix: -3.6, sx: [-23, 1.12],
        lash: [[0, 0.8, 0.2], [0.10, 2.1, 0.3], [0.28, 4.2, 0.3], [0.50, 4.4, 0.4], [0.70, 4.1, 0.5], [0.86, 3.9, 0.6], [1, 3.0, 0.9]], wj: 0.90, tail: [-23.0, 0.2],
        wing: [[22.4, -1.0], [19.4, -2.5], [16.4, -3.4], [16.6, -1.8]], lashC: ['#34121c', '#0f0912', '#0b0810', '#150b12'],
        spike: [], low: [], lowC: '#a8504a', lid: 6.0, fold: [[-21.0, 8.8], [-16.4, 12.6], [-9.8, 15.7], [1.0, 17.0], [9.6, 16.0], [15.8, 13.8]], foldW: 0.95, foldC: '150,66,68',
        white: ['#fbf5f7', '#dfcfd9'], shy: 1.3,
        iris: { rim: '#2c1524', d: '#e4827c', pu: '#0a1230', cell: 0, st: [[0, '#120c18'], [0.38, '#1a101e'], [0.50, '#3c2230'], [0.575, '#602f3d'], [0.65, '#8c4650'], [0.72, '#b05c60'], [0.80, '#cc6c6d'], [0.87, '#dd7a78'], [1, '#d27276']] },
        brow: { p: [[-30.0, 25.6], [-20.0, 29.4], [-6.0, 32.4], [10.0, 32.8], [31.0, 29.0]], w: [2.0, 5.6, 6.6, 5.0, 0.8], c: '#0e0b16' },
        my: 59.0, ny: 35, mouthC: '#33101c', lip: 0, blush: '236,120,104', nose: 1, mole: [65.6, 82.0, 1.55, 1.65]
      }
    };
    // ---- 表情。open 目の開き / low 下まぶたの上がり / tilt 上まぶたの傾き(+ = きりっと) / arc 閉じた目の弧(1 = にっこり) / gx, gy 目線(mm、+x = 本人の左)
    //      is ひとみの大きさ / by まゆの高さ / ba まゆの角度(+ = 内がわが下がる) / bb まゆの丸み / mw 口の幅 / mc 口角(+ = 上がる) / mo 口の開き / ma 左右の差 / bl ほお / tear なみだ / kira 目の光
    F.DEF = { open: 0.96, openR: null, low: 0, tilt: 0, arc: 0, gx: 0, gy: 0, is: 1, by: 0, ba: 0, bb: 1, mw: 40, mc: 0.7, mo: 0, ma: 0, my: 0, bl: 0.6, tear: 0, kira: 0, mt: 1, sw: 0, bd: 0, msk: 0 };
    F.SETS = {
      // 原画の 8 つ：通常 normal・微笑 smile・真剣 serious・驚き surprise・困惑 worry・焦り panic・ひらめき idea・満足 happy。ほかは、いままでの名前のまま使えるように
      shikaku: {
        normal: { label: '通常', open: 0.96, mw: 60, mc: 0.30, bl: 0 },
        smile: { label: '微笑', open: 0.91, low: 0.11, by: 0.4, ba: 0, mw: 61, mc: 0.52, msk: -0.40 },
        serious: { label: '真剣', open: 0.80, tilt: 0.50, by: -5.0, ba: 5, bb: 0.7, mw: 52, mc: -0.12, msk: 0.6 },
        surprise: { label: '驚き', open: 1.45, is: 0.84, by: 7, ba: -2, bb: 1.25, bd: 2.5, mw: 48, mc: -0.30, mo: 0.74, sw: 0.5 },
        worry: { label: '困惑', open: 1.10, is: 0.92, tilt: -0.35, by: 1, ba: -14, bb: 1.0, bd: 5.5, mw: 46, mc: -0.42, sw: 1 },
        panic: { label: '焦り', open: 0.46, openR: 1.06, tilt: 0.20, low: 0.30, by: 0, ba: 1, bb: 0.9, bd: 6, mw: 46, mc: -0.42, mo: 0.56, sw: 1 },
        idea: { label: 'ひらめき', open: 1.30, is: 0.95, by: 6.5, ba: -2, bb: 1.2, bd: 3, mw: 54, mc: 0.45, mo: 0.80, kira: 0 },
        happy: { label: '満足', open: 0, arc: 1, by: 3.5, ba: -3, bb: 1.15, mw: 66, mc: 0.95, mo: 0.66, msk: 0.5 },
        soft: { label: 'やさしい', open: 0.46, low: 0.16, tilt: 0.25, by: -3.2, ba: 5, bb: 0.75, mw: 57, mc: 0.40, msk: -0.4 },      // 動画「ほほえむ」の目
        laugh: { label: 'わらう', open: 0.86, low: 0.30, by: 3, ba: -4, mw: 64, mc: 0.90, mo: 0.72 },
        wink: { label: 'ウインク', open: 0, openR: 0.95, arc: 1, by: 2.5, ba: -3, mw: 60, mc: 0.80, msk: 0.7 },
        shout: { label: 'さけぶ', open: 1.12, is: 0.90, tilt: 0.45, by: -2.5, ba: 6, bb: 0.8, mw: 56, mc: -0.10, mo: 1.0 },
        shy: { label: 'てれる', open: 0.70, low: 0.16, gx: 4.0, gy: -1.6, by: 1.5, ba: -7, mw: 46, mc: 0.40, bl: 1.0, msk: 0.4 },
        pain: { label: '苦しい', open: 0.34, tilt: 0.35, low: 0.40, by: -4, ba: 6, bb: 0.7, mw: 50, mc: -0.45, mo: 0.34, sw: 0.9 },
        sad: { label: 'かなしい', open: 0.72, tilt: -0.40, gx: -1, gy: -1.6, by: 0.5, ba: -15, bb: 0.8, mw: 42, mc: -0.50 },
        cry: { label: 'なみだ', open: 0, by: 0, ba: -16, bb: 0.8, mw: 42, mc: -0.55, tear: 1 },
        calm: { label: 'しずかに目を閉じる', open: 0, by: -1.0, ba: -1, bb: 0.9, mw: 50, mc: 0.16 },
        closed: { label: '目を閉じる', open: 0, mc: 0.30 }
      }
    };
    F.ORDER = ['normal', 'smile', 'laugh', 'happy', 'wink', 'serious', 'shout', 'surprise', 'shy', 'sad', 'cry', 'pain', 'calm'];
    F.ORDERS = { shikaku: ['normal', 'smile', 'serious', 'surprise', 'worry', 'panic', 'idea', 'happy', 'soft', 'laugh', 'wink', 'shout', 'shy', 'sad', 'cry', 'pain', 'calm'] };
    F.use = function (w) { F.who = w; F.SET = F.SETS[w]; F.SKIN = F.WHO[w].SKIN; return F; };
    F.get = function (n, w) { var o = {}, k, S = F.SETS[w || F.who]; for (k in F.DEF) o[k] = F.DEF[k]; for (k in S.normal) if (k !== 'label') o[k] = S.normal[k]; var s = typeof n === 'string' ? S[n] || {} : n; for (k in s) if (k !== 'label') o[k] = s[k]; return o; };
    F.mix = function (a, b, t) { var o = {}; for (var k in a) { var x = a[k], y = b[k]; if (k === 'openR' && (x === null || y === null)) { if (x === null && y === null) { o[k] = null; continue; } x = x === null ? a.open : x; y = y === null ? b.open : y; } o[k] = typeof x === 'number' && typeof y === 'number' ? x + (y - x) * t : (t < 0.5 ? x : y); } return o; };
    F.use('shikaku');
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
      if (w.boy) boyBase(g, e, w, k); else [-1, 1].forEach(function (s) {
        // ほおの赤みと、ななめの細い線 3 本
        glow(g, s * 54, w.E - 28, 27, 'rgba(' + w.blush + ',' + 0.52 * Math.min(1.5, e.bl) + ')', 0.58);
        if (e.bl > 0.3) { g.strokeStyle = 'rgba(' + w.blush + ',' + Math.min(0.80, 0.50 * e.bl) + ')'; g.lineWidth = 0.7; for (var i = 0; i < 3; i++) { var x = s * 53 + (i - 1) * 5.0, y = w.E - 28 + (i - 1) * 0.8; g.beginPath(); g.moveTo(x - 1.4, y - 2.4); g.lineTo(x + 1.4, y + 2.4); g.stroke(); } }
      });
      [-1, 1].forEach(function (s) { var z = w.SKIN, c0 = 'rgba(' + [1, 3, 5].map(function (i) { return parseInt(z.substr(i, 2), 16); }).join(',') + ','; gr = g.createLinearGradient(s * 80, 0, s * 92, 0); gr.addColorStop(0, c0 + '0)'); gr.addColorStop(1, c0 + '1)'); g.fillStyle = gr; g.fillRect(s > 0 ? 80 : -106, -10, 26, 230); });
      // 鼻：木の葉の形の小さな光と、影の点（紅）・ななめの短い線（蒼）
      var ny = w.E - w.ny;
      if (w.boy) boyNose(g, w, ny); else if (w.lip) { // 蒼
        g.fillStyle = 'rgba(255,247,243,0.95)'; g.beginPath(); g.moveTo(-6.0, ny - 2.6); g.quadraticCurveTo(-4.8, ny + 2.0, 3.4, ny + 6.2); g.quadraticCurveTo(4.2, ny + 1.0, 0.6, ny - 2.4); g.quadraticCurveTo(-3.2, ny - 5.0, -6.0, ny - 2.6); g.fill();
        g.strokeStyle = 'rgba(92,40,56,0.70)'; g.lineWidth = 0.6; g.beginPath(); g.moveTo(3.5, ny + 5.8); g.quadraticCurveTo(4.0, ny + 1.0, 0.6, ny - 2.6); g.stroke();
        g.fillStyle = 'rgba(84,34,46,0.92)'; g.beginPath(); g.moveTo(-0.6, ny - 6.6); g.quadraticCurveTo(2.6, ny - 9.4, 4.6, ny - 13.2); g.quadraticCurveTo(1.8, ny - 10.8, -1.1, ny - 7.3); g.closePath(); g.fill();
      } else {     // 紅
        g.save(); g.shadowColor = 'rgba(255,232,216,0.9)'; g.shadowBlur = 1.2 * k; g.fillStyle = 'rgba(255,240,229,0.96)'; g.beginPath(); g.moveTo(5.2, ny + 5.4); g.quadraticCurveTo(-3.4, ny + 5.6, -6.6, ny + 1.4); g.quadraticCurveTo(-6.4, ny - 2.0, -2.6, ny - 3.0); g.quadraticCurveTo(2.2, ny - 1.6, 5.2, ny + 5.4); g.fill(); g.restore();
        g.fillStyle = 'rgba(112,54,54,0.90)'; g.beginPath(); g.moveTo(-0.6, ny - 2.0); g.quadraticCurveTo(2.0, ny - 1.6, 3.4, ny - 3.8); g.quadraticCurveTo(2.6, ny - 5.8, 1.0, ny - 5.2); g.quadraticCurveTo(-0.2, ny - 4.0, -0.6, ny - 2.0); g.fill();
      }
      [-1, 1].forEach(function (s) { eye(g, s, e, w); });
      (w.boy ? boyMouth : mouth)(g, e, w); if (w.boy) boyOver(g, e, w);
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
      g.save(); g.translate(s * w.x, w.E); g.scale(s, 1); if (w.sx) { g.translate(w.sx[0], 0); g.scale(w.sx[1], 1); g.translate(-w.sx[0], 0); }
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
          if (w.boy) boyIris(g, cx, cy, rx, ry, s, c, U, o1, N); else {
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
          }
          // なみだ：下にたまる光
          if (e.tear > 0) { g.globalAlpha = Math.min(1, e.tear); var td = D.map(function (p) { return p; }), tg = g.createLinearGradient(0, w.L[3][1] + 7, 0, w.L[3][1]); tg.addColorStop(0, 'rgba(210,238,255,0)'); tg.addColorStop(1, 'rgba(226,246,255,0.95)'); g.fillStyle = tg; g.beginPath(); pth(g, td, 1); for (i = N; i >= 0; i--) g.lineTo(D[i][0], D[i][1] + 6 * Math.sin(Math.PI * i / N)); g.closePath(); g.fill(); g.globalAlpha = 1; }
          g.restore();
          // 下まぶた：線はひとみの下だけ。目じりに、短いまつげ
          if (w.boy) boyLow(g, D, op, N, w); else { g.strokeStyle = w.lowC; g.lineCap = 'round'; if (op > 0.30) {  var i0 = Math.round(N * (c.cell ? 0.36 : 0.40)), i1 = Math.round(N * (c.cell ? 0.70 : 0.62)); g.fillStyle = c.cell ? w.lowC : c.rim; g.beginPath(); for (i = i0; i <= i1; i++) i === i0 ? g.moveTo(D[i][0], D[i][1] + 0.5) : g.lineTo(D[i][0], D[i][1] + 0.5); for (i = i1; i >= i0; i--) g.lineTo(D[i][0], D[i][1] - 0.7 * Math.sin(Math.PI * (i - i0) / (i1 - i0))); g.closePath(); g.fill(); }
          if (op > 0.45) w.low.forEach(function (z) { var p = D[Math.round(z[0] * N)]; g.lineWidth = c.cell ? 0.8 : 0.6; g.beginPath(); g.moveTo(p[0], p[1] + 0.2); g.quadraticCurveTo(p[0] + z[1] * 0.25, p[1] + z[2] * 0.55, p[0] + z[1], p[1] + z[2]); g.stroke(); }); }
        }
        // ふたえ
        if (op > 0.25) { var fa = 0.78 * Math.min(1, (op - 0.25) * 3), FL = spl(w.fold.map(function (p, j) { return [p[0], p[1] - (1 - o1) * (j === 0 ? 5 : 9) * 1.0 + ex * 8]; }), 30), F1 = [], F2 = []; FL.forEach(function (p, i) { var h = w.boy ? (i / 30 < 0.5 ? L(0.25, 1.35, ss(0, 0.22, i / 30)) : 1.35) * L(1, 0.26, ss(0.26, 0.60, i / 30)) * (i > 24 ? (30 - i) / 6 : 1) : w.foldW * Math.pow(Math.sin(Math.PI * Math.min(1, 0.06 + 0.90 * i / 30)), 0.8); F1.push([p[0], p[1] + h]); F2.push([p[0], p[1] - h]); }); g.fillStyle = 'rgba(' + w.foldC + ',' + fa + ')'; g.beginPath(); pth(g, F1, 1); pth(g, F2.reverse()); g.closePath(); g.fill(); if (w.crease && o1 > 0.5) { g.strokeStyle = 'rgba(' + w.foldC + ',0.72)'; g.lineWidth = 0.75; g.beginPath(); g.moveTo(w.crease[0][0], w.crease[0][1]); g.quadraticCurveTo(w.crease[1][0], w.crease[1][1], w.crease[2][0], w.crease[2][1]); g.stroke(); } }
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
      var b = w.brow, an = e.ba * Math.PI / 180, P = b.p.map(function (p, n) { var x = p[0] - 2, y = (p[1] - b.p[2][1]) * e.bb; return [2 + x * Math.cos(an) - y * Math.sin(an), b.p[2][1] + e.by + (e.bd || 0) * s * 0.5 + x * Math.sin(an) + y * Math.cos(an)]; }), M = spl(P, 24), BA = [], BB = [];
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
    // ---------- 四角だけの描き方 ----------
    // 地の色の上：目のくぼみの影（鼻すじの付け根から、まゆの下へ細くなる くさび）・ほおの赤み（てれたときだけ）
    function boyBase(g, e, w) {
      [-1, 1].forEach(function (s) {
        var dy = cl(e.by * 0.55 + (e.bd || 0) * s * 0.25, -3, 6), y = w.E + dy; g.save(); g.scale(s, 1);
        var q = g.createLinearGradient(12, 0, 52, 0); q.addColorStop(0, 'rgba(230,126,104,' + (s < 0 ? 0.70 : 0.40) + ')'); q.addColorStop(0.45, 'rgba(236,140,116,0.60)'); q.addColorStop(1, 'rgba(244,166,140,0)'); g.fillStyle = q;
        g.beginPath(); g.moveTo(12.6, y + 9.0); g.quadraticCurveTo(11.6, y + 19.0, 20.0, y + 25.0); g.quadraticCurveTo(34.0, y + 29.2, 52.0, y + 27.2); g.quadraticCurveTo(38.0, y + 23.6, 27.0, y + 19.6); g.quadraticCurveTo(17.0, y + 15.6, 12.6, y + 9.0); g.closePath(); g.fill();
        if (e.bl > 0.05) { glow(g, 54, w.E - 34, 25, 'rgba(' + w.blush + ',' + 0.50 * Math.min(1.4, e.bl) + ')', 0.52); g.strokeStyle = 'rgba(' + w.blush + ',' + Math.min(0.80, 0.55 * e.bl) + ')'; g.lineWidth = 0.8; for (var i = 0; i < 3; i++) { g.beginPath(); g.moveTo(47 + i * 5.4, w.E - 37); g.lineTo(50 + i * 5.4, w.E - 31); g.stroke(); } }
        g.restore();
      });
    }
    // ひとみ：上の半分は、まつげの影でほとんど黒。下へ向かって赤茶に明るくなり、いちばん下に明るい三日月。まん中に紺の瞳孔。見る人の左上にななめの四角い白い光、右上に小さい光
    function boyIris(g, cx, cy, rx, ry, s, c, U, o1, N) {
      g.fillStyle = c.rim; sup(g, cx, cy, rx, ry); g.fill(); g.save(); sup(g, cx, cy, rx - 1.35, ry - 1.35); g.clip();
      var q = g.createLinearGradient(0, cy + ry, 0, cy - ry); c.st.forEach(function (z) { q.addColorStop(z[0], z[1]); }); g.fillStyle = q; g.fillRect(cx - rx, cy - ry, rx * 2, ry * 2);
      g.fillStyle = c.d; g.beginPath(); g.moveTo(cx - rx * 0.56, cy - ry * 0.62); g.quadraticCurveTo(cx, cy - ry * 0.40, cx + rx * 0.62, cy - ry * 0.56); g.quadraticCurveTo(cx + rx * 0.30, cy - ry * 0.98, cx, cy - ry * 0.96); g.quadraticCurveTo(cx - rx * 0.34, cy - ry * 0.94, cx - rx * 0.56, cy - ry * 0.62); g.closePath(); g.fill();
      g.restore();
      g.save(); sup(g, cx, cy, rx - 0.4, ry - 0.4); g.clip(); g.fillStyle = c.pu; g.beginPath(); g.ellipse(cx - 0.08 * rx * s, cy + ry * 0.21, rx * 0.50, ry * 0.75, 0, 0, 7); g.fill(); g.fillStyle = 'rgba(24,40,78,0.60)'; g.beginPath(); g.ellipse(cx - 0.02 * rx * s, cy - ry * 0.10, rx * 0.25, ry * 0.27, 0.2 * s, 0, 7); g.fill();
      // 上まぶたの落ち影
      q = g.createLinearGradient(0, cy + ry * 0.80, 0, cy + ry * 0.16); q.addColorStop(0, 'rgba(8,8,20,0.98)'); q.addColorStop(0.55, 'rgba(10,10,26,0.80)'); q.addColorStop(1, 'rgba(12,12,34,0)'); g.fillStyle = q; g.fillRect(cx - rx, cy + ry * 0.16, rx * 2, ry);
      g.restore();
      // 光（左右で同じ向き）
      var hx = cx - rx * 0.44 * s, hy = Math.min(cy + ry * 0.40, U[Math.round(N * (s > 0 ? 0.34 : 0.62))][1] - 2.1), sz = Math.min(rx, 9.3) / 9.4; g.save(); g.translate(hx, hy); g.scale(s, 1); g.rotate(-0.30); g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(-1.7 * sz, 1.1 * sz); g.quadraticCurveTo(-0.2 * sz, 2.2 * sz, 1.7 * sz, 1.5 * sz); g.quadraticCurveTo(2.1 * sz, -0.4 * sz, 1.2 * sz, -1.8 * sz); g.quadraticCurveTo(-0.6 * sz, -1.9 * sz, -1.9 * sz, -1.0 * sz); g.closePath(); g.fill(); g.restore();
      g.fillStyle = 'rgba(244,226,222,' + (s < 0 ? 0.88 : 0.55) + ')'; g.beginPath(); g.ellipse(cx + rx * 0.38 * s, hy + 0.2, rx * 0.105, ry * 0.105, 0, 0, 7); g.fill();
    }
    // 下まぶた：ひとみの下は濃い線、目がしら側と目じり側は、赤茶の細い線
    function boyLow(g, D, op, N, w) {
      if (op < 0.22) return; var ln = function (a, b, c, m) { var i, i0 = Math.round(N * a), i1 = Math.round(N * b); g.fillStyle = c; g.beginPath(); for (i = i0; i <= i1; i++) i === i0 ? g.moveTo(D[i][0], D[i][1] + 0.25) : g.lineTo(D[i][0], D[i][1] + 0.25); for (i = i1; i >= i0; i--) g.lineTo(D[i][0], D[i][1] - m * Math.sin(Math.PI * (i - i0) / (i1 - i0))); g.closePath(); g.fill(); };
      ln(0.26, 0.56, '#b85c52', 0.75); ln(0.60, 0.99, 'rgba(196,110,98,0.80)', 0.70); ln(0.40, 0.76, '#4a1c2b', 0.82);
    }
    // 鼻：鼻すじの白いくさび（本人の右の面）・赤茶の鼻すじの線・鼻先の下の短い濃い線・鼻の穴の点
    function boyNose(g, w, ny) {
      g.fillStyle = 'rgba(255,252,248,0.97)'; g.beginPath(); g.moveTo(-0.9, ny + 25.0); g.quadraticCurveTo(-6.6, ny + 14.6, -14.6, ny + 7.0); g.quadraticCurveTo(-17.2, ny + 3.8, -14.2, ny + 1.9); g.quadraticCurveTo(-8.4, ny + 0.8, -3.0, ny + 5.4); g.quadraticCurveTo(-1.0, ny + 13.0, -0.9, ny + 25.0); g.closePath(); g.fill();
      var q = g.createLinearGradient(0, ny + 26, 0, ny - 14); q.addColorStop(0, 'rgba(206,112,92,0)'); q.addColorStop(0.30, 'rgba(206,112,92,0.75)'); q.addColorStop(0.62, 'rgba(196,96,82,0.95)'); q.addColorStop(1, 'rgba(206,112,92,0)'); g.fillStyle = q;
      g.beginPath(); g.moveTo(-0.7, ny + 25.0); g.quadraticCurveTo(0.2, ny + 11.0, 0.8, ny + 2.0); g.quadraticCurveTo(1.8, ny - 4.0, 4.6, ny - 12.6); g.quadraticCurveTo(-0.4, ny - 9.0, -0.8, ny - 3.0); g.quadraticCurveTo(-1.6, ny + 9.0, -0.7, ny + 25.0); g.closePath(); g.fill();
      g.fillStyle = '#3a1420'; g.beginPath(); g.moveTo(0.5, ny - 2.2); g.quadraticCurveTo(1.7, ny - 6.4, 0.3, ny - 13.4); g.quadraticCurveTo(-1.5, ny - 9.0, -0.9, ny - 4.4); g.closePath(); g.fill();
      g.fillStyle = 'rgba(150,62,56,0.95)'; g.beginPath(); g.ellipse(10.2, ny - 11.0, 1.9, 0.95, -0.35, 0, 7); g.fill();
    }
    // 口：両はしが濃く、まん中が赤い細い線。下に、短い赤いくちびるの影。開いた口は、上の線が太い台形
    function boyMouth(g, e, w) {
      var y = w.my + e.my, h = e.mw / 2, c = e.mc * 5.4, k = (e.msk || 0) * 2.6, up = (e.mc > 0 ? 1 : 0), A = [-h, y + c - k], B = [h, y + c + k], mid = y - e.mc * 2.4;
      if (e.mo > 0.03) {
        var H = e.mo * 33, tY = mid + 4.6 - (e.mc > 0.3 ? 1.6 : 0), bY = tY - H, r = e.mc > 0.3 ? 0.56 : 0.92, sh = e.mc > 0.3 ? 0.50 : 0.78, shape = function () { g.beginPath(); g.moveTo(A[0], A[1]); g.bezierCurveTo(A[0] * 0.60, tY - k * 0.6 + 1.0, B[0] * 0.60, tY + k * 0.6 + 1.0, B[0], B[1]); g.bezierCurveTo(B[0] * 1.00, L(B[1], bY, sh), B[0] * r, bY, 0, bY); g.bezierCurveTo(A[0] * r, bY, A[0] * 1.00, L(A[1], bY, sh), A[0], A[1]); g.closePath(); };
        g.save(); shape(); g.fillStyle = '#6e1a2c'; g.fill(); g.clip(); g.fillStyle = '#ee6a78'; g.beginPath(); g.ellipse(0, bY + H * 0.06, h * 0.78, H * 0.46, 0, 0, 7); g.fill(); g.fillStyle = 'rgba(255,170,170,0.85)'; g.beginPath(); g.ellipse(-h * 0.10, bY + H * 0.34, h * 0.30, H * 0.055, 0.08, 0, 7); g.fill();
        if (e.mt && e.mo > 0.28) { g.fillStyle = '#fffaf6'; g.beginPath(); g.moveTo(A[0], A[1] + 4); g.lineTo(B[0], B[1] + 4); g.lineTo(B[0] * 0.92, B[1] - 1.5); g.bezierCurveTo(B[0] * 0.6, tY - H * 0.15 - 3.2, A[0] * 0.6, tY - H * 0.15 - 3.2, A[0] * 0.92, A[1] - 1.5); g.closePath(); g.fill(); }
        g.restore(); g.strokeStyle = w.mouthC; g.lineWidth = 1.6; shape(); g.stroke(); g.lineWidth = 2.7; g.beginPath(); g.moveTo(A[0], A[1]); g.bezierCurveTo(A[0] * 0.60, tY - k * 0.6 + 1.0, B[0] * 0.60, tY + k * 0.6 + 1.0, B[0], B[1]); g.stroke();
        g.fillStyle = 'rgba(150,58,62,0.85)'; g.beginPath(); g.moveTo(-6.5, bY - 5.4); g.quadraticCurveTo(0, bY - 3.8, 6.5, bY - 5.4); g.quadraticCurveTo(0, bY - 7.6, -6.5, bY - 5.4); g.fill(); return;
      }
      var P = [], M1 = [], M2 = [], i, t, u, n = 40; for (i = 0; i <= n; i++) { t = i / n; u = 1 - t; var cy = mid - c * 0.10, dip = Math.sin(Math.PI * t * 2) * 0.5; P.push([u * u * u * A[0] + 3 * u * u * t * A[0] * 0.52 + 3 * u * t * t * B[0] * 0.52 + t * t * t * B[0], u * u * u * A[1] + 3 * u * u * t * (cy - k * 0.4) + 3 * u * t * t * (cy + k * 0.4) + t * t * t * B[1] + dip * 0.5]); }
      P.forEach(function (p, j) { var a = Math.abs(j / n * 2 - 1), wd = L(0.55, 1.35, Math.pow(a, 1.5)) * (a > 0.93 ? L(1, 0.55, (a - 0.93) / 0.07) : 1); M1.push([p[0], p[1] + wd]); M2.push([p[0], p[1] - wd]); });
      var q = g.createLinearGradient(-h, 0, h, 0); q.addColorStop(0, w.mouthC); q.addColorStop(0.24, w.mouthC); q.addColorStop(0.40, '#c9584e'); q.addColorStop(0.58, '#c9584e'); q.addColorStop(0.74, w.mouthC); q.addColorStop(1, w.mouthC); g.fillStyle = q; g.beginPath(); pth(g, M1, 1); pth(g, M2.reverse()); g.closePath(); g.fill();
      var ly = mid - 11.6; g.fillStyle = 'rgba(222,112,98,0.88)'; g.beginPath(); g.moveTo(-8.6, ly + 1.3); g.quadraticCurveTo(0, ly + 1.7, 8.6, ly + 1.0); g.quadraticCurveTo(5.0, ly - 1.9, 0, ly - 1.9); g.quadraticCurveTo(-5.0, ly - 1.8, -8.6, ly + 1.3); g.closePath(); g.fill();
    }
    // いちばん上：ほくろ・汗
    function boyOver(g, e, w) {
      g.fillStyle = '#2b0f18'; g.beginPath(); g.ellipse(w.mole[0], w.mole[1], w.mole[2], w.mole[3], -0.12, 0, 7); g.fill();
      if (e.sw > 0.02) { var drop = function (x, y, r, l, sx) { g.save(); g.translate(x, y); g.scale(sx, 1); x = y = 0; g.beginPath(); g.moveTo(x + r * 0.35, y + l); g.bezierCurveTo(x + r * 0.5, y + l * 0.45, x + r, y + l * 0.30, x + r, y); g.arc(x, y, r, 0, -Math.PI, true); g.bezierCurveTo(x - r, y + l * 0.40, x + r * 0.1, y + l * 0.6, x + r * 0.35, y + l); g.closePath(); g.fillStyle = 'rgba(240,250,255,0.97)'; g.fill(); g.strokeStyle = 'rgba(120,176,214,0.85)'; g.lineWidth = 0.7; g.stroke(); g.fillStyle = 'rgba(150,206,236,0.75)'; g.beginPath(); g.ellipse(x + r * 0.42, y - r * 0.10, r * 0.26, r * 0.60, 0.2, 0, 7); g.fill(); g.restore(); }; g.globalAlpha = Math.min(1, e.sw); drop(57.5, 62.5, 4.8, 16.5, 0.90); if (e.sw > 0.8) drop(-55.5, 62, 4.2, 14, 0.90); g.globalAlpha = 1; }
    }
  })(BOX);
  var N = BOX.FACE, F = window.FACE, get = F.get, draw = F.draw; F.WHO.shikaku = N.WHO.shikaku; F.SETS.shikaku = N.SETS.shikaku;
  F.get = function (n, w) { return (w || F.who) === 'shikaku' ? N.get(n, 'shikaku') : get(n, w); };
  F.draw = function (g, S, e, who) { return (who || F.who) === 'shikaku' ? N.draw(g, S, e, 'shikaku') : draw(g, S, e, who); };
})();

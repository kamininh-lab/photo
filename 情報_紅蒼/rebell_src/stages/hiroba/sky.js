// ふたつの月の広場：空・紅い月と蒼い月・桜島と街・海・ぬれた石だたみの床。絵はこの場で描く（画像ファイルは使わない）
// 向き：-z = 桜島と海（左の空が紅、右の空が蒼）、+z = 街。月の光は 2 本の影を作り、紅い光がさえぎられた所は蒼く、蒼い光がさえぎられた所は紅くなる
(function () {
  'use strict';
  var SK = window.SKYB = {}, TAU = Math.PI * 2, RAD = Math.PI / 180;
  function dir(az, el) { return [Math.sin(az * RAD) * Math.cos(el * RAD), Math.sin(el * RAD), -Math.cos(az * RAD) * Math.cos(el * RAD)]; }
  SK.dir = dir;
  SK.MR = dir(-18.5, 10.6); SK.MB = dir(19.5, 12.2);                 // 見える月の場所
  SK.LR = dir(-38, 43); SK.LB = dir(37, 47);                         // 影を作る光の向き（見た目がよいように、月より高くしてある）
  SK.X = 20; SK.Z = 16; SK.SEA = -1.7;                               // 広場の半分の大きさ・海の高さ
  var LH = 30, SH = 75;                                              // 街と山の絵の高さ・空の絵の高さ（度）
  function rng(s) { return function () { s |= 0; s = s + 0x6D2B79F5 | 0; var t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function canvas(w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
  function sm(a, b, x) { var t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); }
  function side(az) { return sm(-0.55, 0.55, Math.sin(az * RAD)); }   // 0 = 紅の空、1 = 蒼の空
  var PAL = {
    k: { sky: [[0, '#07050f'], [0.34, '#12082a'], [0.62, '#2a0f3c'], [0.80, '#571849'], [0.92, '#96305a'], [1, '#d85a70']], haze: 'rgba(255,110,130,', cloud: ['rgba(126,40,92,0.20)', 'rgba(255,150,160,0.10)'], far: '#4a1b50', far2: '#5d2458', mid: '#26112f', near: '#130920', win: ['255,150,170', '255,196,140', '255,96,140'], neon: ['#ff4f86', '#ff86ac', '#ffb27a'], rim: 'rgba(255,120,150,' },
    a: { sky: [[0, '#04060f'], [0.34, '#07132e'], [0.62, '#0a2450'], [0.80, '#0f4672'], [0.92, '#1f7aa4'], [1, '#56bdd6']], haze: 'rgba(110,220,255,', cloud: ['rgba(24,74,130,0.22)', 'rgba(170,230,255,0.10)'], far: '#164069', far2: '#1d5079', mid: '#0b2141', near: '#071022', win: ['130,226,255', '196,224,255', '92,160,255'], neon: ['#3fd6f2', '#8ab4ff', '#58f0d8'], rim: 'rgba(120,220,255,' }
  };
  // 二つの色の絵を、横の場所（方角）で混ぜて 1 枚にする
  function blend(ck, ca, f) { var w = ca.width, h = ca.height, g = ca.getContext('2d'), G = g.createLinearGradient(0, 0, w, 0), i; for (i = 0; i <= 48; i++) G.addColorStop(i / 48, 'rgba(0,0,0,' + f(i / 48).toFixed(4) + ')'); g.globalCompositeOperation = 'destination-in'; g.fillStyle = G; g.fillRect(0, 0, w, h); g.globalCompositeOperation = 'source-over'; var out = canvas(w, h), o = out.getContext('2d'); o.drawImage(ck, 0, 0); G = o.createLinearGradient(0, 0, w, 0); for (i = 0; i <= 48; i++) G.addColorStop(i / 48, 'rgba(0,0,0,' + (1 - f(i / 48)).toFixed(4) + ')'); o.globalCompositeOperation = 'destination-in'; o.fillStyle = G; o.fillRect(0, 0, w, h); o.globalCompositeOperation = 'lighter'; o.drawImage(ca, 0, 0); return out; }
  var SP = {};
  function puff(g, x, y, rx, ry, col) {                              // うすい丸を何百も重ねると、ブラウザーの細かい点の模様が目立つので、いちど描いた丸をはる
    var m = col.match(/(\d+),\s*(\d+),\s*(\d+),\s*([\d.]+)/), k = m[1] + ',' + m[2] + ',' + m[3], c = SP[k]; if (!c) { c = SP[k] = canvas(128, 128); var h = c.getContext('2d'), D = h.createImageData(128, 128), i, j; for (j = 0; j < 128; j++) for (i = 0; i < 128; i++) { var o = (j * 128 + i) * 4, r = Math.hypot(i - 63.5, j - 63.5) / 64; D.data[o] = +m[1]; D.data[o + 1] = +m[2]; D.data[o + 2] = +m[3]; D.data[o + 3] = Math.round(255 * Math.max(0, 1 - r)); } h.putImageData(D, 0, 0); }
    g.globalAlpha = +m[4]; g.drawImage(c, x - rx, y - ry, rx * 2, ry * 2); g.globalAlpha = 1;
  }

  // ---- 空（360°×75°。地平線が下のふち） ----
  function band(P) {
    var W = 2048, H = 512, c = canvas(W, H), g = c.getContext('2d'), r = rng(77), G = g.createLinearGradient(0, 0, 0, H), i; P.sky.forEach(function (q) { G.addColorStop(q[0], q[1]); }); g.fillStyle = G; g.fillRect(0, 0, W, H);
    function cloud(cx, cy, w, h, col, n) { for (var j = 0; j < n; j++) { var u = r() * 2 - 1, x = cx + u * w, y = cy + (r() - 0.5) * h * (1 - u * u * 0.6), a = w * (0.10 + r() * 0.16), b = h * (0.10 + r() * 0.16); [-W, 0, W].forEach(function (s) { if (x + s + a > 0 && x + s - a < W) puff(g, x + s, y, a, b, col); }); } }
    for (i = 0; i < 9; i++) cloud(r() * W, H * (0.52 + 0.30 * r()), 150 + 160 * r(), 20 + 24 * r(), P.cloud[0], 44); for (i = 0; i < 8; i++) cloud(r() * W, H * (0.72 + 0.20 * r()), 130 + 130 * r(), 10 + 12 * r(), P.cloud[1], 36); return c;
  }
  // ---- 手前の陸（半周 180°×30° ずつ。背景はすきとおる） ----
  var LW = 4096, LHP = 768, DX = LW / 180, DY = LHP / LH, SIGN = ['天文館', '玉龍', '錦江湾', '桜島', '城山', '紅蒼', '鴨池', '照国'];
  function city(g, P, o) {
    var q = rng(o.seed), x = o.x0, nth = o.nth || 0, k; while (x < o.x1) {
      var w = o.step * (0.55 + 0.95 * q()), m = o.amp ? o.amp((x + w / 2 - o.x0) / (o.x1 - o.x0)) : 1, h = (o.lo * (0.4 + 0.6 * q()) + (o.hi - o.lo) * Math.pow(q(), 1.8)) * m, y0 = o.base - h, t = q(), z = o.win || 6;
      g.fillStyle = o.col; g.fillRect(x, y0, w + 1, h + 60);
      if (t < 0.20 && h > 110) { g.fillRect(x + w * 0.28, y0 - 20, w * 0.44, 22); g.fillRect(x + w * 0.48, y0 - 74, 3, 58); g.fillStyle = '#ff5a6a'; g.fillRect(x + w * 0.48 - 1.5, y0 - 77, 6, 6); } else if (t < 0.30 && h > 90) { g.beginPath(); g.moveTo(x, y0 + 1); g.lineTo(x + w * 0.5, y0 - w * 0.30); g.lineTo(x + w, y0 + 1); g.fill(); }
      var row = q() < 0.35 ? 0.62 : 0; for (var yy = y0 + z * 1.6; yy < o.base + 8; yy += z * 2.1) { var lit = row && q() < 0.4; for (var xx = x + z; xx < x + w - z * 1.4; xx += z * 1.9) if (lit ? q() < 0.85 : q() < o.lamp) { g.fillStyle = 'rgba(' + P.win[Math.floor(q() * 3)] + ',' + (0.22 + 0.68 * q() * q()).toFixed(2) + ')'; g.fillRect(xx, yy, z, z * 1.05); } }
      if (o.edge && h > 100) {
        var n = P.neon[Math.floor(q() * 3)]; g.save(); g.shadowColor = n; g.shadowBlur = 16; g.strokeStyle = n; g.globalAlpha = 0.9; g.lineWidth = 2.6; if (t > 0.72) { g.beginPath(); g.moveTo(x + 2, y0 + 3); g.lineTo(x + 2, y0 + h * 0.7); g.stroke(); } if (t > 0.5) { g.beginPath(); g.moveTo(x, y0); g.lineTo(x + w, y0); g.stroke(); }
        if (t > 0.56 && t < 0.86 && w > 58) { var sg = SIGN[nth++ % SIGN.length], fs = 30, bx = x + w * 0.5 - 20; g.fillStyle = '#0a0614'; g.globalAlpha = 0.85; g.fillRect(bx, y0 + 20, 40, 14 + sg.length * (fs + 4)); g.fillStyle = n; g.globalAlpha = 0.20; g.fillRect(bx, y0 + 20, 40, 14 + sg.length * (fs + 4)); g.globalAlpha = 0.95; g.lineWidth = 2.2; g.strokeRect(bx, y0 + 20, 40, 14 + sg.length * (fs + 4)); g.fillStyle = '#fff'; g.font = '700 ' + fs + 'px "Yu Gothic UI","Hiragino Sans",Meiryo,sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; for (k = 0; k < sg.length; k++) g.fillText(sg[k], bx + 20, y0 + 44 + k * (fs + 4)); }
        if (t > 0.90) { g.lineWidth = 2.4; g.beginPath(); g.ellipse(x + w / 2, y0 - 46, w * 0.85, 11, 0, 0, 7); g.stroke(); g.lineWidth = 1.4; g.beginPath(); g.ellipse(x + w / 2, y0 - 34, w * 0.56, 7, 0, 0, 7); g.stroke(); } g.restore();
      }
      x += w + (q() < 0.3 ? 6 + q() * 22 : 0);
    }
  }
  function ridge(g, P, x0, x1, base, hi, seed, col, rim) { var r = rng(seed), N = 60, i, L = []; for (i = 0; i <= N; i++) { var u = i / N; L.push([x0 + (x1 - x0) * u, base - hi * (0.45 + 0.30 * Math.sin(u * 9 + seed) + 0.18 * Math.sin(u * 23 + seed * 2) + 0.07 * r()) * sm(0, 0.12, u) * sm(0, 0.12, 1 - u)]); } g.fillStyle = col; g.beginPath(); g.moveTo(x0, base + 6); L.forEach(function (p) { g.lineTo(p[0], p[1]); }); g.lineTo(x1, base + 6); g.fill(); if (rim) { g.strokeStyle = rim; g.lineWidth = 1.6; g.beginPath(); L.forEach(function (p, j) { j ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]); }); g.stroke(); } }
  function lights(g, P, x0, x1, y, n, seed) { var r = rng(seed); for (var i = 0; i < n; i++) { var x = x0 + (x1 - x0) * r(), a = 0.35 + 0.6 * r(), s = 2 + 2.6 * r(); g.fillStyle = 'rgba(' + P.win[Math.floor(r() * 3)] + ',' + a.toFixed(2) + ')'; g.fillRect(x, y - 3 - 9 * r() * r(), s, s); } }
  function front(P) {
    var c = canvas(LW, LHP), g = c.getContext('2d'), r = rng(31), i, X = function (az) { return (az / 180 + 0.5) * LW; }, B = LHP - 4, G;
    // 遠くの山なみ（左）と、開聞岳の形（右の遠く）
    ridge(g, P, X(-92), X(-26), B, 74, 5, P.far2, P.rim + '0.22)'); ridge(g, P, X(28), X(92), B, 46, 9, P.far2, P.rim + '0.22)'); g.fillStyle = P.far2; g.beginPath(); g.moveTo(X(46), B + 4); g.quadraticCurveTo(X(51.5), B - 12, X(54.6), B - 72); g.quadraticCurveTo(X(55.3), B - 78, X(56), B - 72); g.quadraticCurveTo(X(59), B - 12, X(65), B + 4); g.fill(); g.strokeStyle = P.rim + '0.32)'; g.lineWidth = 1.6; g.stroke();
    // 桜島：北岳・中岳・南岳の三つの頂（西から見た形）と、南岳の噴煙
    var hill = [[-520, 0], [-430, 20], [-330, 58], [-236, 112], [-168, 154], [-128, 166], [-92, 160], [-58, 146], [-22, 150], [12, 144], [44, 152], [82, 160], [112, 152], [150, 122], [214, 78], [286, 46], [380, 24], [500, 0]], sx = 1.16, sy = 1.30, hx = X(0.5), hy = B; hill = hill.map(function (p) { return [p[0] * sx, p[1] * sy]; });
    for (i = 0; i < 230; i++) { var u = Math.pow(i / 229, 1.5), z = 15 + 96 * Math.pow(u, 0.8), px = hx + 92 + u * u * 470 + Math.sin(u * 7) * 12 + (r() - 0.5) * z * 1.5, py = hy - 200 - Math.pow(u, 0.74) * 330 + (r() - 0.5) * z * 1.2, d = z * (0.45 + 0.5 * r()); puff(g, px, py, d * 1.05, d * 0.9, 'rgba(52,34,76,' + (0.40 * Math.pow(1 - u, 1.1) + 0.016).toFixed(3) + ')'); if (i % 2) puff(g, px - d * 0.34, py - d * 0.36, d * 0.72, d * 0.6, P.haze + (0.13 * (1 - u)).toFixed(3) + ')'); }
    function shape() { g.beginPath(); g.moveTo(hx - 600, hy + 6); hill.forEach(function (p, j) { var q = hill[j + 1]; if (!j) g.lineTo(hx + p[0], hy - p[1]); if (q) g.quadraticCurveTo(hx + p[0] + (q[0] - p[0]) * 0.45, hy - p[1] - (q[1] - p[1]) * 0.25, hx + q[0], hy - q[1]); }); g.lineTo(hx + 600, hy + 6); }
    G = g.createLinearGradient(0, hy - 220, 0, hy); G.addColorStop(0, P.far); G.addColorStop(1, P.mid); g.fillStyle = G; shape(); g.fill(); g.save(); g.clip();
    for (i = 0; i < 46; i++) { var qx = hx - 420 + i * 18.6, h0 = (150 - Math.abs(i - 22) * 4.4) * sy; g.strokeStyle = i % 2 ? 'rgba(10,4,24,0.22)' : P.rim + '0.11)'; g.lineWidth = 4 + r() * 7; g.beginPath(); g.moveTo(hx - 40 + (qx - hx) * 0.42, hy - h0); g.quadraticCurveTo(hx + (qx - hx) * 0.8, hy - h0 * 0.5, qx + (qx - hx) * 0.5, hy); g.stroke(); }
    G = g.createLinearGradient(0, hy - 60, 0, hy); G.addColorStop(0, P.haze + '0)'); G.addColorStop(1, P.haze + '0.20)'); g.fillStyle = G; g.fillRect(0, hy - 60, LW, 66); g.restore();
    g.strokeStyle = P.rim + '0.60)'; g.lineWidth = 2; g.beginPath(); hill.forEach(function (p, j) { var q = hill[j + 1]; if (!j) g.moveTo(hx + p[0], hy - p[1]); if (q) g.quadraticCurveTo(hx + p[0] + (q[0] - p[0]) * 0.45, hy - p[1] - (q[1] - p[1]) * 0.25, hx + q[0], hy - q[1]); }); g.stroke();
    lights(g, P, hx - 520, hx + 480, hy, 130, 71); lights(g, P, X(-90), X(-30), B, 70, 72); lights(g, P, X(32), X(90), B, 70, 73);
    // 両はし：港の低い建物（街へつづく）
    city(g, P, { x0: X(-90), x1: X(-61), base: B, lo: 26, hi: 96, step: 62, seed: 41, lamp: 0.24, col: P.mid, amp: function (u) { return 1.25 - u; } }); city(g, P, { x0: X(61), x1: X(90), base: B, lo: 26, hi: 96, step: 62, seed: 43, lamp: 0.24, col: P.mid, amp: function (u) { return 0.25 + u; } }); return c;
  }
  function back(P) {
    var c = canvas(LW, LHP), g = c.getContext('2d'), B = LHP - 4, G; ridge(g, P, LW * 0.12, LW * 0.92, B, 190, 17, P.far, P.rim + '0.25)');       // 城山
    city(g, P, { x0: -30, x1: LW + 30, base: B, lo: 90, hi: 300, step: 88, seed: 901, lamp: 0.22, col: P.mid, amp: function (u) { return 0.36 + 0.64 * sm(0, 0.16, u) * sm(0, 0.16, 1 - u); } }); G = g.createLinearGradient(0, B - 260, 0, B); G.addColorStop(0, P.haze + '0)'); G.addColorStop(1, P.haze + '0.16)'); g.globalCompositeOperation = 'source-atop'; g.fillStyle = G; g.fillRect(0, B - 260, LW, 264); g.globalCompositeOperation = 'source-over';
    // 観覧車
    var fx = LW * 0.335, fy = B - 236, R = 96, n = P.neon, i; g.fillStyle = P.mid; g.fillRect(fx - 120, B - 128, 240, 140); g.save(); g.strokeStyle = P.near; g.lineWidth = 7; g.beginPath(); g.moveTo(fx - 40, B - 124); g.lineTo(fx, fy); g.lineTo(fx + 40, B - 124); g.stroke(); g.shadowColor = n[1]; g.shadowBlur = 14; g.strokeStyle = n[1]; g.lineWidth = 3; g.beginPath(); g.arc(fx, fy, R, 0, 7); g.stroke(); g.lineWidth = 1.6; g.beginPath(); g.arc(fx, fy, R * 0.82, 0, 7); g.stroke(); for (i = 0; i < 16; i++) { var a = i * TAU / 16; g.globalAlpha = 0.6; g.beginPath(); g.moveTo(fx, fy); g.lineTo(fx + Math.cos(a) * R, fy + Math.sin(a) * R); g.stroke(); g.globalAlpha = 1; g.fillStyle = n[i % 3]; g.beginPath(); g.arc(fx + Math.cos(a) * R, fy + Math.sin(a) * R + 5, 7, 0, 7); g.fill(); } g.restore();
    city(g, P, { x0: -30, x1: LW + 30, base: B, lo: 84, hi: 420, step: 124, seed: 417, lamp: 0.26, col: P.near, edge: 1, win: 7, amp: function (u) { return 0.24 + 0.76 * sm(0.02, 0.24, u) * sm(0.02, 0.24, 1 - u); } }); return c;
  }
  // ---- 月（明るさと、海の模様だけ。色はシェーダーで） ----
  function moon() {
    var S = 512, c = canvas(S, S), g = c.getContext('2d'), r = rng(19), G = g.createRadialGradient(206, 196, 20, 256, 256, 262), i; G.addColorStop(0, '#ffffff'); G.addColorStop(0.62, '#dcdcdc'); G.addColorStop(0.90, '#a2a2a2'); G.addColorStop(1, '#707070'); g.fillStyle = G; g.fillRect(0, 0, S, S);
    function spot(x, y, a, b, k, rot) { var q = g.createRadialGradient(0, 0, 0.1, 0, 0, 1); q.addColorStop(0, 'rgba(70,70,70,' + k + ')'); q.addColorStop(0.65, 'rgba(80,80,80,' + k * 0.62 + ')'); q.addColorStop(1, 'rgba(90,90,90,0)'); g.save(); g.translate(x, y); g.rotate(rot || 0.3); g.scale(a, b); g.fillStyle = q; g.beginPath(); g.arc(0, 0, 1, 0, 7); g.fill(); g.restore(); }
    [[170, 190, 92, 62, 0.44], [300, 130, 74, 48, 0.36], [350, 262, 98, 74, 0.42], [220, 340, 82, 50, 0.34], [112, 300, 46, 38, 0.30], [400, 390, 52, 40, 0.24], [262, 236, 46, 34, 0.30], [196, 104, 40, 28, 0.24]].forEach(function (q) { spot.apply(null, q); }); for (i = 0; i < 46; i++) spot(r() * S, r() * S, 5 + r() * 17, 5 + r() * 14, 0.10 + 0.22 * r(), r() * 3); for (i = 0; i < 20; i++) { g.strokeStyle = 'rgba(255,255,255,' + (0.05 + 0.10 * r()).toFixed(2) + ')'; g.lineWidth = 1 + r(); g.beginPath(); g.arc(r() * S, r() * S, 5 + r() * 16, 3.4, 5.6); g.stroke(); } return c;
  }
  // ---- 床のまん中の魔法陣（赤の層 = 外がわ、緑の層 = 内がわ）。見て回せるページと同じ形 ----
  function circle() {
    var FM = 2.70, S = 2048, M = S / FM, c = canvas(S, S), g = c.getContext('2d'), i, k; g.fillStyle = '#000'; g.fillRect(0, 0, S, S); g.translate(S / 2, S / 2); g.globalCompositeOperation = 'lighter'; g.lineCap = 'butt';
    function ring(R, w, col) { g.strokeStyle = col; g.lineWidth = w * M; g.beginPath(); g.arc(0, 0, R * M, 0, 7); g.stroke(); } function ray(a, r0, r1, w, col) { g.strokeStyle = col; g.lineWidth = w * M; g.beginPath(); g.moveTo(Math.cos(a) * r0 * M, Math.sin(a) * r0 * M); g.lineTo(Math.cos(a) * r1 * M, Math.sin(a) * r1 * M); g.stroke(); }
    var R = '#f00', r1 = '#a00', r2 = '#600', E = '#0f0', e1 = '#0a0', e2 = '#060';
    ring(1.285, 0.013, R); ring(1.255, 0.0035, r1); ring(1.075, 0.0060, R); ring(1.050, 0.0025, r2); for (i = 0; i < 180; i++) ray(i * TAU / 180, i % 5 ? 1.232 : 1.214, 1.253, i % 5 ? 0.0022 : 0.0045, i % 5 ? r1 : R);
    var tx = 'REBELL ◆ 紅蒼交錯 ◆ KURENAI ◆ AOI ◆ REBELL ◆ 紅蒼交錯 ◆ KURENAI ◆ AOI ◆ ', ar = Array.from(tx), wd = ar.map(function (h) { return h === ' ' ? 0.5 : /[\u3000-\u9fff]/.test(h) ? 1.5 : h === '◆' ? 1.0 : h === 'I' ? 0.62 : 1; }), sum = wd.reduce(function (a, b) { return a + b; }, 0), acc = 0; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#d00'; ar.forEach(function (h, j) { var a = (acc + wd[j] / 2) / sum * TAU; acc += wd[j]; if (h === ' ') return; g.save(); g.rotate(a); g.translate(0, -1.143 * M); g.font = (h === '◆' ? 30 : 74) + 'px "Yu Mincho","Hiragino Mincho ProN","Noto Serif JP",Georgia,serif'; g.fillText(h, 0, 0); g.restore(); });
    ring(0.965, 0.0050, e1); ring(0.700, 0.0095, E); ring(0.665, 0.0030, e1); ring(0.430, 0.0070, E); ring(0.400, 0.0025, e2); ring(0.140, 0.0080, E); ring(0.110, 0.0025, e1);
    for (i = 0; i < 4; i++) { ray(i * TAU / 4, 0.150, 1.030, 0.0055, E); ray(i * TAU / 4 + TAU / 8, 0.430, 0.965, 0.0035, e1); } for (i = 0; i < 48; i++) ray(i * TAU / 48, i % 4 ? 0.675 : 0.640, 0.695, 0.0035, i % 4 ? e1 : E); for (i = 0; i < 24; i++) ray((i + 0.5) * TAU / 24, 0.405, 0.424, 0.0030, e1);
    for (k = 0; k < 2; k++) { g.strokeStyle = k ? e1 : E; g.lineWidth = 0.0048 * M; g.beginPath(); for (i = 0; i <= 4; i++) { var q = (i + k * 0.5) * TAU / 4; g[i ? 'lineTo' : 'moveTo'](Math.cos(q) * 0.965 * M, Math.sin(q) * 0.965 * M); } g.stroke(); }
    for (i = 0; i < 8; i++) { var a8 = i * TAU / 8, l8 = i % 2 ? 0.075 : 0.125, w8 = i % 2 ? 0.014 : 0.020; g.fillStyle = i % 2 ? e1 : E; g.beginPath(); g.moveTo(Math.cos(a8) * l8 * M, Math.sin(a8) * l8 * M); g.lineTo(Math.cos(a8 + 1.2) * w8 * M, Math.sin(a8 + 1.2) * w8 * M); g.lineTo(Math.cos(a8 - 1.2) * w8 * M, Math.sin(a8 - 1.2) * w8 * M); g.fill(); g.strokeStyle = i % 2 ? e2 : E; g.lineWidth = 0.004 * M; g.beginPath(); g.arc(Math.cos(a8) * 0.832 * M, Math.sin(a8) * 0.832 * M, (i % 2 ? 0.026 : 0.042) * M, 0, 7); g.stroke(); } return c;
  }
  // ---- 波・水たまり・雲のもとの模様（256、つなぎ目なし）。RG = 波のかたむき、B = 大きなむら、A = こまかいむら ----
  function noise() {
    var N = 256, H = new Float32Array(N * N), A = new Float32Array(N * N), B = new Float32Array(N * N), x, y;
    function oct(T, n, amp, seed) { var r = rng(seed), L = new Float32Array(n * n), i; for (i = 0; i < n * n; i++) L[i] = r() * 2 - 1; for (y = 0; y < N; y++) for (x = 0; x < N; x++) { var u = x / N * n, v = y / N * n, a = Math.floor(u), b = Math.floor(v), f = u - a, h = v - b; f = f * f * f * (f * (f * 6 - 15) + 10); h = h * h * h * (h * (h * 6 - 15) + 10); var p = L[b * n + a], q = L[b * n + (a + 1) % n], s = L[(b + 1) % n * n + a], t = L[(b + 1) % n * n + (a + 1) % n]; T[y * N + x] += amp * ((p + (q - p) * f) * (1 - h) + (s + (t - s) * f) * h); } }
    oct(H, 8, 1, 3); oct(H, 16, 0.55, 4); oct(H, 32, 0.30, 5); oct(H, 64, 0.16, 6); oct(B, 4, 1, 7); oct(B, 8, 0.55, 8); oct(B, 16, 0.30, 9); oct(B, 32, 0.16, 10); oct(A, 32, 1, 11); oct(A, 64, 0.7, 12); oct(A, 128, 0.5, 13);
    var o = new Uint8Array(N * N * 4), cl = function (v) { return Math.max(0, Math.min(255, Math.round(v))); }; for (y = 0; y < N; y++) for (x = 0; x < N; x++) { var i = y * N + x, dx = H[y * N + (x + 1) % N] - H[y * N + (x + N - 1) % N], dy = H[(y + 1) % N * N + x] - H[(y + N - 1) % N * N + x]; o[i * 4] = cl(128 + dx * 300); o[i * 4 + 1] = cl(128 + dy * 300); o[i * 4 + 2] = cl(128 + B[i] * 78); o[i * 4 + 3] = cl(128 + A[i] * 62); } return { d: o, n: N };
  }

  var HD = '#version 300 es\nprecision highp float; precision highp int; precision highp sampler2D; precision highp sampler2DShadow;\n';
  // 空の色（向き d）。lod = ぼかし、sf = 月のふちのぼかし（映りこみ用）
  var LIB = SK.LIB = 'uniform sampler2D uSky, uGA, uGB, uMo; uniform vec3 uMR, uMB; uniform vec2 uPx; uniform float uT;\nconst float PI = 3.14159265; const float MT = 0.0905;\n' +
    'float hs(vec2 p){ p = fract(p * vec2(0.1031, 0.1030)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x * 7.13 + p.y * 3.7); }\n' +
    'float side(vec3 d){ return smoothstep(-0.55, 0.55, d.x / max(length(d.xz), 1e-4)); }\n' +
    'vec4 land(float az, float el, float l){ float v = 1.0 - el / ' + (LH * RAD).toFixed(5) + '; if (v < 0.0) return vec4(0.0); v = min(v, 0.9935); if (abs(az) < PI * 0.5) return textureLod(uGA, vec2(clamp(az / PI + 0.5, 0.0005, 0.9995), v), l); float b = az > 0.0 ? az : az + 2.0 * PI; return textureLod(uGB, vec2(clamp((b - PI * 0.5) / PI, 0.0005, 0.9995), v), l); }\n' +
    'vec4 luna(vec3 d, vec3 M, vec3 lo, vec3 hi, float sf, out float r){ float z = max(dot(d, M), 0.05); vec3 X = normalize(cross(M, vec3(0.0, 1.0, 0.0))), Y = cross(X, M); vec2 q = vec2(dot(d, X), dot(d, Y)) / z / MT; r = dot(d, M) < 0.2 ? 60.0 : length(q); float aa = max(uPx.x / MT * 1.3, sf); vec3 t = textureLod(uMo, clamp(q, -1.0, 1.0) * vec2(0.5, -0.5) + 0.5, max(0.0, log2(uPx.x / MT * 256.0 + 1e-3) + sf * 6.0)).rgb; return vec4(mix(lo, hi, smoothstep(0.30, 0.98, t.r)), 1.0 - smoothstep(1.0 - aa, 1.0 + aa * 0.4, r)); }\n' +
    'float glow(float r){ return 0.55 * exp(-max(r - 1.0, 0.0) * 3.0) + 0.17 * exp(-max(r - 1.0, 0.0) * 0.80); }\n' +
    'vec3 sky(vec3 d, float l, float sf){ float az = atan(d.x, -d.z), el = asin(clamp(d.y, 0.0, 1.0)); vec3 c = textureLod(uSky, vec2(az / (2.0 * PI) + 0.5, 1.0 - min(el / ' + (SH * RAD).toFixed(5) + ', 0.998)), l * 0.5).rgb;\n' +
    '  if (sf < 0.05) { vec2 p = vec2(az * cos(el), el) * 34.0, i = floor(p), f = fract(p); float h = hs(i + 7.0); if (h > 0.60) { vec2 o = vec2(hs(i + 19.0), hs(i + 43.0)) * 0.8 + 0.1; float s = hs(i + 71.0), rr = length(f - o) / 34.0 / uPx.x, w = 0.45 + 0.9 * s * s; c += mix(vec3(1.0, 0.86, 0.90), vec3(0.84, 0.92, 1.0), hs(i + 91.0)) * exp(-rr * rr / (w * w)) * (0.18 + 0.95 * s * s) * (0.72 + 0.28 * sin(uT * (0.8 + 2.0 * s) + h * 60.0)) * smoothstep(0.03, 0.30, el); } }\n' +
    '  float r1, r2; vec4 a1 = luna(d, uMR, vec3(0.66, 0.035, 0.10), vec3(1.0, 0.42, 0.40) * 1.10, sf, r1), a2 = luna(d, uMB, vec3(0.10, 0.34, 0.80), vec3(0.86, 0.98, 1.0) * 1.08, sf, r2); vec4 g = land(az, el, l); float op = 1.0 - g.a;\n' +
    '  c += (vec3(1.0, 0.20, 0.32) * glow(r1) + vec3(0.22, 0.60, 1.0) * glow(r2)) * (0.30 + 0.70 * op) * 0.92; c = mix(c, a1.rgb, a1.a); c = mix(c, a2.rgb, a2.a);\n' +
    '  float hi = max(g.r, max(g.g, g.b)) / max(g.a, 0.02); c = c * op + g.rgb * (1.0 + 1.5 * smoothstep(0.55, 0.95, hi)); return c; }\n';
  var VS = HD + 'in vec3 aPos; out vec2 vN; void main(){ vN = aPos.xy; gl_Position = vec4(aPos.xy, 0.9999, 1.0); }';
  var FS = HD + LIB + 'in vec2 vN; out vec4 o; uniform mat4 uInv; uniform vec3 uE; uniform sampler2D uNo;\n' +
    'vec2 wv(vec2 p, float l){ return textureLod(uNo, p, l).rg * 2.0 - 1.0; }\n' +
    'float path(vec3 d, vec3 M, float n){ vec2 a = normalize(d.xz), b = normalize(M.xz); float s = a.x * b.y - a.y * b.x; if (dot(a, b) < 0.0) return 0.0; float w = 0.055 + 0.10 * smoothstep(0.0, 0.35, -d.y); return exp(-s * s / (w * w)) * (0.20 + 1.15 * smoothstep(0.50, 0.86, n)); }\n' +
    'void main(){ vec4 h = uInv * vec4(vN, 1.0, 1.0); vec3 d = normalize(h.xyz / h.w - uE), c;\n' +
    '  if (d.y > -0.0004) c = sky(d, 0.0, 0.0);\n' +
    '  else { vec2 f = uE.xz - d.xz * (uE.y / d.y); if (abs(f.x) < ' + (SK.X - 0.15).toFixed(2) + ' && abs(f.y) < ' + (SK.Z - 0.15).toFixed(2) + ' && uE.y > 0.0) discard;\n' +
    '    float t = (uE.y - (' + SK.SEA.toFixed(2) + ')) / -d.y; vec2 p = uE.xz + d.xz * t; float l = max(0.0, log2(t * uPx.x * 7.0 / max(-d.y, 0.02) * 0.35)), k = 1.0 / (1.0 + t * 0.010), sd = side(d);\n' +
    '    vec2 n = wv(p * 0.034 + uT * vec2(0.010, 0.006), l) + wv(p.yx * 0.071 + uT * vec2(-0.012, 0.009), l + 1.0) * 0.7 + wv(p * 0.19 + uT * vec2(0.02, -0.016), l + 2.4) * 0.45; vec3 N = normalize(vec3(n.x * 0.34 * k, 1.0, n.y * 0.34 * k)), R = reflect(d, N); R.y = abs(R.y) + 0.004; R = normalize(R);\n' +
    '    float F = 0.04 + 0.96 * pow(1.0 - clamp(dot(-d, N), 0.0, 1.0), 4.0); vec3 deep = mix(vec3(0.052, 0.012, 0.055), vec3(0.008, 0.036, 0.074), sd); c = mix(deep, sky(R, 3.0, 0.30) * 0.86, clamp(F * 0.92 + 0.10, 0.0, 0.9)); float sp = 0.5 + 0.5 * clamp(n.x * 0.9 + n.y * 1.2, -1.0, 1.0);\n' +
    '    c += vec3(1.0, 0.26, 0.34) * path(d, uMR, sp) * 0.80 + vec3(0.34, 0.74, 1.0) * path(d, uMB, sp) * 0.86; vec3 hz = mix(vec3(0.42, 0.12, 0.24), vec3(0.09, 0.34, 0.46), sd); c = mix(c, hz, smoothstep(80.0, 900.0, t) * 0.55); }\n' +
    '  c += (hs(gl_FragCoord.xy + 0.37) - 0.5) / 255.0; o = vec4(c, 1.0); }';

  // ---- 床 ----
  var FV = HD + 'in vec3 aPos; uniform mat4 uVP; out vec3 vP; void main(){ vP = aPos; gl_Position = uVP * vec4(aPos, 1.0); }';
  // 月の光の、動く影（人物・かかし）。床と、箱の上などで使う
  SK.MOONSH = 'uniform sampler2DShadow uS0, uS1; uniform mat4 uV0, uV1; uniform vec3 uLR, uLB;\nfloat ms(sampler2DShadow s, mat4 V, vec3 p){ vec4 q = V * vec4(p, 1.0); vec3 c = q.xyz / q.w * 0.5 + 0.5; if (c.x < 0.004 || c.x > 0.996 || c.y < 0.004 || c.y > 0.996 || c.z > 1.0) return 1.0; float k = 1.25 / float(textureSize(s, 0).x), z = c.z - 0.0008; return (texture(s, vec3(c.xy, z)) * 2.0 + texture(s, vec3(c.xy + vec2(k, k * 0.4), z)) + texture(s, vec3(c.xy + vec2(-k, -k * 0.4), z)) + texture(s, vec3(c.xy + vec2(-k * 0.4, k), z)) + texture(s, vec3(c.xy + vec2(k * 0.4, -k), z))) / 6.0; }\n' +
    'uniform vec4 uBlob[8]; float blob(vec3 p){ float a = 1.0; for (int i = 0; i < 8; i++) { vec4 b = uBlob[i]; if (b.w <= 0.0) continue; float h = b.y - p.y; if (h < -0.25) continue; float r = b.w * (1.0 + 0.16 * max(h, 0.0)), q = length(p.xz - b.xz) / r; a *= 1.0 - 0.62 * exp(-q * q * 2.2) / (1.0 + 0.22 * max(h, 0.0)); } return a; }\n';
  var FF = HD + LIB + SK.MOONSH + 'in vec3 vP; out vec4 o; uniform vec3 uE; uniform vec2 uRes; uniform sampler2D uNo, uLm, uDe, uFl, uRT; uniform vec4 uRot; uniform float uRfl;\n' +
    'const vec3 CK = vec3(1.0, 0.16, 0.36), CA = vec3(0.10, 0.62, 1.0);\n' +
    'void main(){ vec3 p = vP, V = uE - p; float dist = length(V); V /= dist; vec2 dx = dFdx(p.xz), dy = dFdy(p.xz); float px = max(length(dx), length(dy)); float w = smoothstep(-2.6, 2.6, p.x);\n' +
    // 石だたみ：1.25m のます。1 枚ごとに明るさ・ざらつきがちがう
    '  vec2 tp = p.xz / 1.25, id = floor(tp), fr = abs(fract(tp) - 0.5) * 1.25; float jo = 1.0 - smoothstep(0.010, 0.010 + px, 0.625 - max(fr.x, fr.y)), h1 = hs(id + 11.0), h2 = hs(id + 57.0); jo *= clamp(0.06 / px, 0.0, 1.0);\n' +
    '  vec4 nl = texture(uNo, p.xz * 0.047), nh = texture(uNo, p.xz * 0.39); float wet = smoothstep(0.44, 0.60, nl.b * 0.80 + nh.b * 0.16 + (h1 - 0.5) * 0.10 + 0.02); vec3 al = mix(vec3(0.150, 0.118, 0.165), vec3(0.108, 0.132, 0.182), w) * (0.80 + 0.40 * h1) * (0.82 + 0.36 * nh.a) * mix(1.0, 0.62, wet) * (1.0 - 0.55 * jo);\n' +
    '  vec2 lu = vec2(p.x / 44.0 + 0.5, p.z / 36.0 + 0.5); vec4 lm = texture(uLm, lu); float b = blob(p), s0 = min(lm.r, ms(uS0, uV0, p + uLR * 0.01)), s1 = min(lm.g, ms(uS1, uV1, p + uLB * 0.01)); float ao = lm.a * b;\n' +
    '  vec3 lamp = mix(mix(vec3(1.0, 0.42, 0.50), vec3(1.0, 0.86, 0.72), smoothstep(-13.0, -3.0, p.x)), vec3(0.46, 0.80, 1.0), smoothstep(3.0, 13.0, p.x)) * lm.b;\n' +
    '  vec3 li = mix(vec3(0.44, 0.27, 0.50), vec3(0.25, 0.36, 0.60), w) * ao + vec3(1.0, 0.27, 0.37) * 1.45 * s0 * mix(0.55, 1.0, ao) + vec3(0.27, 0.62, 1.0) * 1.45 * s1 * mix(0.55, 1.0, ao) + lamp * 2.6 * ao; vec3 c = al * li;\n' +
    // 埋めこみの光と、床の字・線
    '  vec4 de = texture(uDe, vec2(p.x / 40.0 + 0.5, p.z / 32.0 + 0.5)); vec3 ci = mix(CK, CA, w); c = mix(c, vec3(0.62, 0.60, 0.66) * li * 0.55, de.g * 0.75); vec2 q = p.xz / 6.6; float r = length(p.xz) / 6.6 * 2.70, in1 = step(r, 1.33), mc = 0.0; if (r < 1.6) { float s1a = sin(uRot.x), c1 = cos(uRot.x), s2 = sin(-uRot.x * 0.62), c2 = cos(-uRot.x * 0.62); mat2 m1 = mat2(c1, s1a, -s1a, c1), m2 = mat2(c2, s2, -s2, c2); vec2 gx = dFdx(q), gy = dFdy(q); mc = (textureGrad(uFl, m1 * q + 0.5, m1 * gx, m1 * gy).r + textureGrad(uFl, m2 * q + 0.5, m2 * gx, m2 * gy).g) * in1; }\n' +
    '  float gl = (exp(-abs(r - 1.18) * 6.0) * 0.45 + exp(-r * 2.2) * 0.50) * smoothstep(1.9, 1.2, r); vec3 em = ci * mc * (1.05 + 1.3 * uRot.y) + mix(ci, vec3(1.0), 0.55) * mc * mc * 0.40 + ci * gl * (0.10 + 0.30 * uRot.y) + ci * de.r * (1.25 + 0.25 * sin(uT * 1.7 + p.x * 0.5 + p.z * 0.35)) + ci * de.b * 0.22;\n' +
    // 映りこみ：ぬれた所はくっきり、かわいた所はぼんやり
    '  float ro = mix(3.6, 0.5, wet) + jo * 1.5 + (h2 - 0.5) * 0.9 * (1.0 - wet), cv = clamp(V.y, 0.0, 1.0), F = 0.05 + 0.95 * pow(1.0 - cv, 4.0); vec2 rp = (nh.rg - 0.5) * mix(0.030, 0.010, wet) + (nl.rg - 0.5) * 0.010, uv = gl_FragCoord.xy / uRes + rp * vec2(0.55, 1.0) * clamp(3.0 / dist, 0.25, 1.0); vec4 rt = uRfl > 0.5 ? textureLod(uRT, uv, clamp(ro - 0.6, 0.0, 5.0)) : vec4(0.0); vec3 R = reflect(-V, normalize(vec3(rp.x * 2.0, 1.0, rp.y * 2.0))); R.y = max(R.y, 0.005);\n' +
    '  vec3 rs = sky(normalize(R), 1.5 + ro, 0.16 + 0.22 * (1.0 - wet)), re = mix(rs * mix(0.62, 1.0, smoothstep(0.2, 1.0, lm.a)), rt.rgb / max(rt.a, 1e-3), clamp(rt.a, 0.0, 1.0)); float kr = mix(0.20, 0.62, wet) * mix(0.42, 1.0, F) + F * 0.30; c = c * (1.0 - kr * 0.55) + re * kr * mix(1.0, 0.55, jo); c += em;\n' +
    '  vec3 fog = mix(vec3(0.30, 0.10, 0.20), vec3(0.06, 0.22, 0.34), w); c = mix(c, fog, smoothstep(14.0, 70.0, dist) * 0.40); o = vec4(c, 1.0); }';

  SK.create = function (K) {
    var gl = K.gl, S = { t: 0, pow: 0, rot: 0 }, PS = K.prog(VS, FS), PF = K.prog(FV, FF), T = {};
    function tex(c, o) { o = o || {}; var t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, !!o.pre); if (c.d) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, c.n, c.m || c.n, 0, gl.RGBA, gl.UNSIGNED_BYTE, c.d); else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, o.rep ? gl.REPEAT : gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, o.rep === 2 ? gl.REPEAT : gl.CLAMP_TO_EDGE); var AF = gl.getExtension('EXT_texture_filter_anisotropic'); if (AF && o.af) gl.texParameterf(gl.TEXTURE_2D, AF.TEXTURE_MAX_ANISOTROPY_EXT, o.af); return t; }
    S.tex = tex; var W = [];
    // 絵を描く仕事（時間がかかるので、1 つずつ呼ぶ）
    S.jobs = [
      function () { T.sky = tex(blend(band(PAL.k), band(PAL.a), function (u) { return side((u - 0.5) * 360); }), { rep: 1 }); T.no = tex(noise(), { rep: 2, af: 4 }); T.mo = tex(moon()); },
      function () { W[0] = front(PAL.k); }, function () { T.la = tex(blend(W[0], front(PAL.a), function (u) { return side((u - 0.5) * 180); }), { pre: 1 }); W[0] = null; },
      function () { W[1] = back(PAL.k); }, function () { T.lb = tex(blend(W[1], back(PAL.a), function (u) { return side(90 + u * 180); }), { pre: 1 }); W[1] = null; },
      function () { T.fl = tex(circle(), { af: 8 }); }
    ];
    S.T = T; S.setMaps = function (lm, de) { T.lm = tex(lm); T.de = tex(de, { af: 8 }); };
    var q = gl.createVertexArray(), b = gl.createBuffer(), fv = gl.createVertexArray(), fb = gl.createBuffer(), X = SK.X, Z = SK.Z, L = [], i, j, nx = 10, nz = 8; gl.bindVertexArray(q); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 0, 0);
    for (j = 0; j < nz; j++) for (i = 0; i < nx; i++) { var x0 = -X + 2 * X * i / nx, x1 = -X + 2 * X * (i + 1) / nx, z0 = -Z + 2 * Z * j / nz, z1 = -Z + 2 * Z * (j + 1) / nz; L.push(x0, 0, z0, x0, 0, z1, x1, 0, z1, x0, 0, z0, x1, 0, z1, x1, 0, z0); } gl.bindVertexArray(fv); gl.bindBuffer(gl.ARRAY_BUFFER, fb); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(L), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 0, 0); gl.bindVertexArray(null); var nf = L.length / 3;
    function inv(a) { var o = new Float32Array(16), b00 = a[0] * a[5] - a[1] * a[4], b01 = a[0] * a[6] - a[2] * a[4], b02 = a[0] * a[7] - a[3] * a[4], b03 = a[1] * a[6] - a[2] * a[5], b04 = a[1] * a[7] - a[3] * a[5], b05 = a[2] * a[7] - a[3] * a[6], b06 = a[8] * a[13] - a[9] * a[12], b07 = a[8] * a[14] - a[10] * a[12], b08 = a[8] * a[15] - a[11] * a[12], b09 = a[9] * a[14] - a[10] * a[13], b10 = a[9] * a[15] - a[11] * a[13], b11 = a[10] * a[15] - a[11] * a[14], d = 1 / (b00 * b11 - b01 * b10 + b02 * b09 + b03 * b08 - b04 * b07 + b05 * b06); o[0] = (a[5] * b11 - a[6] * b10 + a[7] * b09) * d; o[1] = (a[2] * b10 - a[1] * b11 - a[3] * b09) * d; o[2] = (a[13] * b05 - a[14] * b04 + a[15] * b03) * d; o[3] = (a[10] * b04 - a[9] * b05 - a[11] * b03) * d; o[4] = (a[6] * b08 - a[4] * b11 - a[7] * b07) * d; o[5] = (a[0] * b11 - a[2] * b08 + a[3] * b07) * d; o[6] = (a[14] * b02 - a[12] * b05 - a[15] * b01) * d; o[7] = (a[8] * b05 - a[10] * b02 + a[11] * b01) * d; o[8] = (a[4] * b10 - a[5] * b08 + a[7] * b06) * d; o[9] = (a[1] * b08 - a[0] * b10 - a[3] * b06) * d; o[10] = (a[12] * b04 - a[13] * b02 + a[15] * b00) * d; o[11] = (a[9] * b02 - a[8] * b04 - a[11] * b00) * d; o[12] = (a[5] * b07 - a[4] * b09 - a[6] * b06) * d; o[13] = (a[0] * b09 - a[1] * b07 + a[2] * b06) * d; o[14] = (a[13] * b01 - a[12] * b03 - a[14] * b00) * d; o[15] = (a[8] * b03 - a[9] * b01 + a[10] * b00) * d; return o; }
    S.bind = function (n, t, u, name) { if (!u[name]) return; gl.activeTexture(gl.TEXTURE0 + n); gl.bindTexture(gl.TEXTURE_2D, t); gl.uniform1i(u[name], n); };
    S.common = function (u, cam) { S.bind(3, T.sky, u, 'uSky'); S.bind(5, T.la, u, 'uGA'); S.bind(6, T.lb, u, 'uGB'); S.bind(7, T.mo, u, 'uMo'); gl.uniform3fv(u.uMR, SK.MR); gl.uniform3fv(u.uMB, SK.MB); gl.uniform2f(u.uPx, cam.px, 0); gl.uniform1f(u.uT, S.t); };
    S.shadow = function (u) { S.bind(8, K.moons[0].t, u, 'uS0'); S.bind(9, K.moons[1].t, u, 'uS1'); gl.uniformMatrix4fv(u.uV0, false, K.moons[0].vp); gl.uniformMatrix4fv(u.uV1, false, K.moons[1].vp); gl.uniform3fv(u.uLR, SK.LR); gl.uniform3fv(u.uLB, SK.LB); gl.uniform4fv(u['uBlob[0]'], S.blobs); };
    S.blobs = new Float32Array(32);
    // cam: { eye, vp, px = 1 画素の角度 }
    // 空：景色と床のあとに、まだ何も描いていない所だけへ（かくれる所を塗らないぶん軽い）
    S.sky = function (cam) { gl.useProgram(PS.p); var u = PS.u; gl.enable(gl.DEPTH_TEST); gl.depthMask(false); gl.disable(gl.BLEND); gl.disable(gl.CULL_FACE); gl.uniformMatrix4fv(u.uInv, false, inv(cam.vp)); gl.uniform3fv(u.uE, cam.eye); S.common(u, cam); S.bind(4, T.no, u, 'uNo'); gl.bindVertexArray(q); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.bindVertexArray(null); gl.depthMask(true); gl.enable(gl.DEPTH_TEST); };
    S.floor = function (cam, w, h, refl) { gl.useProgram(PF.p); var u = PF.u; gl.enable(gl.DEPTH_TEST); gl.depthMask(true); gl.disable(gl.BLEND); gl.disable(gl.CULL_FACE); gl.uniformMatrix4fv(u.uVP, false, cam.vp); gl.uniform3fv(u.uE, cam.eye); gl.uniform2f(u.uRes, w, h); S.common(u, cam); S.shadow(u); S.bind(4, T.no, u, 'uNo'); S.bind(10, T.lm, u, 'uLm'); S.bind(11, T.de, u, 'uDe'); S.bind(12, T.fl, u, 'uFl'); S.bind(0, refl ? K.pool.t : T.mo, u, 'uRT'); gl.uniform1f(u.uRfl, refl ? 1 : 0); gl.uniform4f(u.uRot, S.rot, S.pow, 0, 0); gl.bindVertexArray(fv); gl.drawArrays(gl.TRIANGLES, 0, nf); gl.bindVertexArray(null); };
    return S;
  };
})();

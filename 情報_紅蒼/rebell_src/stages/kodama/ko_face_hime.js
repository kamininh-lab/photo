// このみ姫の顔。目・まゆ・口の形と色は、立ち絵と、設定シートの「表情バリエーション」から読み取ったもの
(function (F) {
  'use strict';
  F.WHO.hime = { whr: 1, top: 60,
    SKIN: '#fcd7cc', E: 97, x: 47.5, lineC: '#4a2438',
    U: [[-23.4, 4.0], [-17.8, 11.0], [-9.4, 15.9], [0.8, 17.6], [10.6, 15.6], [19.0, 9.0], [25.0, -2.6]],
    L: [[-23.4, 4.0], [-21.8, -6.6], [-14.2, -14.8], [-2.0, -18.0], [10.8, -17.2], [20.0, -11.6], [25.0, -2.6]],
    C: [[-23.4, -5.0], [-15.4, -10.2], [-6.2, -13.2], [3.4, -14.2], [13.2, -13.0], [22.0, -9.0], [29.4, -3.0]],
    H: [[-23.4, -9.0], [-15.6, -1.6], [-6.4, 3.0], [3.4, 4.3], [13.2, 2.0], [22.2, -3.8], [30.0, -11.2]],
    rx: 15.8, ry: 18.0, iy: 0.9, ix: -1.4,
    lash: [[0, 0.8, 0.2], [0.10, 2.4, 0.3], [0.26, 4.6, 0.3], [0.48, 5.6, 0.3], [0.68, 6.0, 0.4], [0.86, 6.4, 0.6], [1, 5.6, 1.2]], wj: 0.90, tail: [-29.2, 1.0],
    wing: [[34.6, -5.4], [30.0, -7.6], [20.6, -13.8], [24.6, -8.2]], lashC: ['#4a2430', '#221628', '#1a1226', '#241c38'],
    spike: [[0.05, -5.8, -2.6, 0.7], [0.12, -5.0, -0.2, 0.6], [0.72, 4.6, 3.4, 0.6], [0.83, 7.4, 3.8, 0.8]],
    low: [[0.60, 0.5, -1.7], [0.69, 1.1, -1.9], [0.78, 1.8, -1.6], [0.87, 1.9, -1.1]], lowC: '#54263a', lid: 7.8, fold: [[-21.0, 21.4], [-13.0, 25.6], [-2.0, 26.8], [10.0, 25.0], [22.4, 18.6]], foldW: 0.62, foldC: '170,84,84', crease: null,
    white: ['#f3ebf2', '#c2b6cc'], shy: 6.0,
    iris: { rim: '#2a0f2a', top: '#43143c', a: '#823058', b: '#c04a60', c: '#ea6673', d: '#f69a94', pu: '#2a1230', ring: 'rgba(90,16,40,0.5)', ray: '255,140,150', hot: 'rgba(255,220,216,0.95)', cell: 0,
      fn: function (g, cx, cy, rx, ry, s, e, T) {
        var X = function (x) { return cx + x * rx * s; }, Y = function (y) { return cy + y * ry; }, q = g.createLinearGradient(0, Y(1), 0, Y(-1));
        // 上：暗い赤紫。見る人の左がわは、少し紫に寄る
        q.addColorStop(0, '#3c1838'); q.addColorStop(0.16, '#5c2446'); q.addColorStop(0.40, '#8a3059'); q.addColorStop(0.72, '#8e3259'); q.addColorStop(1, '#7a2a4c'); g.fillStyle = q; g.fillRect(cx - rx, cy - ry, rx * 2, ry * 2);
        T.glow(g, X(-0.62), Y(-0.02), rx * 0.62, 'rgba(144,66,132,0.66)', 1.4);
        // 下の扇：明るい朱。右は水平のすこし下、左はななめ下で切れる
        q = g.createLinearGradient(0, Y(0.05), 0, Y(-1)); q.addColorStop(0, '#d8505f'); q.addColorStop(0.36, '#ea6673'); q.addColorStop(1, '#f68e8c'); g.fillStyle = q; g.beginPath(); g.moveTo(X(0.10), Y(0.10)); g.quadraticCurveTo(X(0.66), Y(0.06), X(1.04), Y(-0.24)); g.lineTo(X(1.1), Y(-1.1)); g.lineTo(X(-0.72), Y(-1.1)); g.lineTo(X(-0.74), Y(-0.62)); g.quadraticCurveTo(X(-0.40), Y(-0.36), X(-0.20), Y(0.0)); g.closePath(); g.fill();
        T.glow(g, X(0.20), Y(-0.78), rx * 0.80, 'rgba(255,178,166,0.55)', 0.62);
        // 放射の、クリーム色の筋
        [[-0.13, -0.42, -0.24, -0.76, 1.0], [0.10, -0.48, 0.12, -0.82, 1.15], [0.32, -0.42, 0.44, -0.74, 1.15], [0.52, -0.30, 0.72, -0.54, 0.95]].forEach(function (r) { var x0 = X(r[0]), y0 = Y(r[1]), x1 = X(r[2]), y1 = Y(r[3]), dx = x1 - x0, dy = y1 - y0, l = Math.hypot(dx, dy), nx = -dy / l * r[4], ny = dx / l * r[4]; g.fillStyle = 'rgba(255,222,212,0.90)'; g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo(x0 + dx * 0.62 + nx * 1.5, y0 + dy * 0.62 + ny * 1.5, x1, y1); g.quadraticCurveTo(x0 + dx * 0.62 - nx * 1.5, y0 + dy * 0.62 - ny * 1.5, x0, y0); g.fill(); });
        // 上のまん中：青灰の、さかさの三角（空のうつりこみ）
        q = g.createLinearGradient(0, Y(0.95), 0, Y(0.32)); q.addColorStop(0, '#3a467e'); q.addColorStop(0.5, '#4a5ca2'); q.addColorStop(1, '#5a6eb6'); g.fillStyle = q; g.beginPath(); g.moveTo(X(-0.42), Y(0.80)); g.quadraticCurveTo(X(-0.14), Y(1.06), X(0.14), Y(0.90)); g.quadraticCurveTo(X(0.12), Y(0.56), X(-0.02), Y(0.40)); g.quadraticCurveTo(X(-0.08), Y(0.34), X(-0.16), Y(0.42)); g.quadraticCurveTo(X(-0.32), Y(0.58), X(-0.42), Y(0.80)); g.closePath(); g.fill();
        // 瞳孔
        g.fillStyle = '#28102e'; g.beginPath(); g.ellipse(cx, Y(0.0), rx * 0.265, ry * 0.285, 0, 0, 7); g.fill(); g.fillStyle = 'rgba(86,40,78,0.55)'; g.beginPath(); g.ellipse(X(0.02), Y(-0.03), rx * 0.13, ry * 0.15, 0, 0, 7); g.fill();
        if (e.glw > 0.02) { g.globalAlpha = Math.min(1, e.glw); q = g.createRadialGradient(cx, Y(-0.1), 0, cx, Y(-0.1), ry * 1.05); q.addColorStop(0, 'rgba(255,236,236,0.95)'); q.addColorStop(0.26, 'rgba(255,120,140,0.92)'); q.addColorStop(0.7, 'rgba(240,40,90,0.60)'); q.addColorStop(1, 'rgba(240,40,90,0.10)'); g.fillStyle = q; g.fillRect(cx - rx, cy - ry, rx * 2, ry * 2); g.globalAlpha = 1; }
      },
      // 光：見る人の左にやわらかい丸、右上に小さい白、左下のふちに短い白
      hl: function (g, cx, cy, rx, ry, s, ha, ur, ux, uy, U, T) {
        var x = cx - rx * 0.62 * s + ux, y = Math.min(cy + ry * 0.27, U[Math.round(40 * (s > 0 ? 0.30 : 0.64))][1] - 5.4) + uy, r = rx * 0.29 * (1 + 0.2 * ur), q; g.globalAlpha = ha;
        q = g.createRadialGradient(x - r * 0.1, y + r * 0.2, 0, x, y, r); q.addColorStop(0, '#ffffff'); q.addColorStop(0.58, '#f4f8ff'); q.addColorStop(0.82, 'rgba(206,214,250,0.92)'); q.addColorStop(1, 'rgba(170,150,226,0)'); g.fillStyle = q; g.beginPath(); g.ellipse(x, y, r, r * 1.06, 0, 0, 7); g.fill();
        g.fillStyle = '#ffffff'; var y2 = Math.min(cy + ry * 0.55, U[Math.round(40 * (s > 0 ? 0.72 : 0.22))][1] - 4.0); g.beginPath(); g.ellipse(cx + rx * 0.52 * s + ux, y2 + uy, rx * 0.125 * (1 + 0.3 * ur), ry * 0.115 * (1 + 0.3 * ur), 0, 0, 7); g.fill();
        g.beginPath(); g.ellipse(cx - rx * 0.76 * s, cy - ry * 0.40, rx * 0.15, ry * 0.062, 0.45 * s, 0, 7); g.fill();
        if (ur > 0.02) { g.globalAlpha = ha * ur * 0.9; g.beginPath(); g.ellipse(cx + rx * 0.20 * s - ux, cy - ry * 0.60 + uy, rx * 0.40, ry * 0.15, 0, 0, 7); g.fill(); g.globalAlpha = ha * ur * 0.75; g.beginPath(); g.ellipse(cx + rx * 0.60 * s + uy, cy - ry * 0.14 - ux, rx * 0.11, ry * 0.09, 0, 0, 7); g.fill(); } g.globalAlpha = 1;
      } },
    // 目じりの、青いくさび
    lashFn: function (g, wy, cls, U, A, T) { if (cls < 0.05) return; var a = wy([36.6, -7.2], 0.3), b = wy([28.4, -2.6], 0.3), c = wy([25.4, -11.0], 0.2); g.globalAlpha = cls; g.fillStyle = '#34427e'; g.beginPath(); g.moveTo(b[0], b[1]); g.quadraticCurveTo(L(a[0], b[0], 0.5), L(a[1], b[1], 0.5) - 0.8, a[0], a[1]); g.quadraticCurveTo(L(a[0], c[0], 0.5), L(a[1], c[1], 0.5) + 1.2, c[0], c[1]); g.quadraticCurveTo(L(b[0], c[0], 0.4), L(b[1], c[1], 0.4), b[0], b[1]); g.closePath(); g.fill(); g.globalAlpha = 1; },
    brow: { p: [[-27.0, 38.6], [-15, 43.8], [-1, 45.8], [13.0, 43.6], [29.0, 35.4]], w: [0.4, 1.5, 1.9, 1.5, 0.4], c: '#3a2740' },
    my: 36, ny: 30.5, tick: 0.62, mouthC: '#5a2636', lip: 0, blush: '244,112,116', nose: 1,
    // 鼻：小さな木の葉の光と、その下の点
    noseFn: function (g, ny, T) { g.fillStyle = 'rgba(255,248,242,0.96)'; g.beginPath(); g.moveTo(-0.9, ny + 7.6); g.quadraticCurveTo(1.8, ny + 5.4, 2.8, ny + 1.7); g.quadraticCurveTo(1.4, ny + 0.6, 0.0, ny + 1.1); g.quadraticCurveTo(-1.3, ny + 3.8, -0.9, ny + 7.6); g.fill(); g.fillStyle = 'rgba(92,40,58,0.92)'; g.beginPath(); g.moveTo(-1.1, ny - 1.6); g.quadraticCurveTo(0.6, ny - 0.4, 1.3, ny - 2.2); g.quadraticCurveTo(0.9, ny - 3.8, -0.1, ny - 3.6); g.quadraticCurveTo(-0.9, ny - 2.8, -1.1, ny - 1.6); g.fill(); },
    // 口の線のまん中は、桃色。下に、うすいくちびるの影
    lipFn: function (g, h, mid, c, e, ML, T) { if (e.cat > 0.5 || e.wav > 0.7) return; g.strokeStyle = '#dc8488'; g.lineWidth = 1.15; g.lineCap = 'round'; g.beginPath(); for (var i = 9; i <= 15; i++) i === 9 ? g.moveTo(ML[i][0], ML[i][1]) : g.lineTo(ML[i][0], ML[i][1]); g.stroke(); g.strokeStyle = 'rgba(232,130,132,0.55)'; g.lineWidth = 1.3; g.beginPath(); g.moveTo(-h * 0.22, mid - 3.5); g.quadraticCurveTo(0, mid - 4.7, h * 0.22, mid - 3.5); g.stroke(); },
    // 顔の上半分にかかる、紫のかげ（闇の微笑）
    drkFn: function (g, a, w, T) { var q = g.createLinearGradient(0, 178, 0, 40); q.addColorStop(0, 'rgba(38,22,72,0)'); q.addColorStop(0.06, 'rgba(38,22,72,' + 0.80 * a + ')'); q.addColorStop(0.44, 'rgba(48,26,80,' + 0.66 * a + ')'); q.addColorStop(0.72, 'rgba(70,40,100,' + 0.30 * a + ')'); q.addColorStop(1, 'rgba(90,56,120,' + 0.10 * a + ')'); g.fillStyle = q; g.fillRect(-106, 0, 212, 178); }
  };
  function L(a, b, t) { return a + (b - a) * t; }
  F.SETS.hime = {
    // ── 設定シートにある表情 ──
    normal: { label: '通常（穏やか）', open: 0.92, mw: 32, mc: 0.60, bl: 0.6 },
    smile: { label: 'やさしい笑顔（安心させる）', open: 0, arc: 1, by: 1.5, ba: -4, mw: 37, mc: 1.0, bl: 1.05 },
    gentle: { label: 'ほほえみ', open: 0.70, low: 0.22, by: 1.5, ba: -5, mw: 35, mc: 0.92, bl: 0.85 },
    worry: { label: '心配（気がかり・不安）', open: 0.96, by: 2, ba: -13, mo: 0.16, mw: 18, mc: -0.12, mt: 0, bl: 0.5 },
    surprise: { label: '驚き（はっとする）', open: 1.10, is: 0.92, by: 6, ba: -7, bb: 1.2, rnd: 0.85, mo: 0.68, mw: 17, mc: 0, mt: 0, bl: 0.6 },
    sad: { label: '悲しみ（切なさ・涙をこらえる）', open: 0.43, tilt: -0.16, gy: -2.5, by: -1.5, ba: -13, bb: 0.7, uru: 0.7, mw: 24, mc: 0.02, bl: 0.4, tear: 0.6 },
    lonely: { label: '孤独（ひとりで抱える寂しさ）', open: 0.36, tilt: -0.06, gx: -2.5, gy: -4.0, by: -2.5, ba: -9, bb: 0.6, mw: 21, mc: 0.02, bl: 0.35 },
    resolve: { label: '決意（守りたい・強い意志）', open: 0.80, tilt: 0.42, by: -5, ba: 11, bb: 0.35, mw: 25, mc: 0.06, bl: 0.45 },
    dark: { label: '闇の微笑（なにかを知るような）', open: 0.52, tilt: 0.25, low: 0.16, by: -5, ba: 5, bb: 0.5, mw: 36, mc: 0.82, ma: 0.35, bl: 0, drk: 1, glw: 0.18 },
    puzzled: { label: '戸惑い（迷い）', open: 0, arc: 0.72, by: 0.5, ba: -13, mw: 26, mc: 0.50, bl: 1.45 },
    thanks: { label: '感謝', open: 0, arc: 0.85, by: 2, ba: -6, mw: 33, mc: 0.92, bl: 1.0 },
    melan: { label: '憂い', open: 0.37, tilt: 0.10, gx: 3.5, gy: -3.5, by: -3, ba: -4, bb: 0.6, mw: 24, mc: 0.25, bl: 0.4 },
    waver: { label: '惑い（揺れる）', open: 0.58, gx: -3.5, gy: -1.0, by: 1, ba: -15, bb: 0.8, uru: 0.6, mw: 14, mc: -0.30, bl: 0.4 },
    relief: { label: '安堵（ほっとする）', open: 0, arc: 0.9, by: 3, ba: -9, mo: 0.11, mw: 31, mc: 0.80, mt: 0, bl: 1.05 },
    pray: { label: '祈り（願いを込めて）', open: 0, by: -1, ba: -7, bb: 0.8, mw: 17, mc: 0.10, bl: 0.5 },
    // ── 動きと、ほかの場面のための表情（設定シートに無いもの） ──
    laugh: { label: 'うれしい！', open: 0.94, low: 0.14, by: 3, ba: -5, mw: 37, mc: 0.9, mo: 0.58, bl: 0.95, kira: 1 },
    shy: { label: '照れる', open: 0.62, low: 0.18, gx: -4, gy: -4, by: 0.5, ba: -12, mw: 22, mc: 0.45, bl: 1.6, bls: 0.6 },
    down: { label: '目を伏せる', open: 0.52, tilt: -0.55, gy: -9, by: 0, ba: -18, bb: 0.75, uru: 0.6, mw: 19, mc: -0.15, bl: 0.45 },
    call: { label: '呼びかける', open: 1.0, by: 4, ba: -10, mw: 28, mc: 0.25, mo: 0.60, bl: 0.6 },
    cry: { label: 'なみだ', open: 0.50, tilt: -0.35, low: 0.18, gy: -3, by: 0, ba: -17, bb: 0.6, knit: 0.4, uru: 1, tear: 1, run: 0.9, mw: 21, mc: 0.20, wav: 0.4, bl: 0.9 },
    closed: { label: '目を閉じる', open: 0, mc: 0.6 }
  };
  F.HIME_GROUPS = [['設定シートの表情', ['normal', 'smile', 'worry', 'surprise', 'sad', 'lonely', 'resolve', 'dark', 'puzzled', 'thanks', 'melan', 'waver', 'relief', 'pray']], ['場面のための表情', ['gentle', 'laugh', 'shy', 'call', 'down', 'cry']]];
  // しゃべる口は、ひかえめに（あごを大きく開けない）
  var say0 = F.say; F.say = function (e, v, k, who) { var o = say0(e, v, k, who), q = F.VOW[v], n = F.SETS.hime.normal; if ((who || F.who) !== 'hime' || !q) return o; o.mo = L(e.mo || 0, q.mo * 0.60, k); o.mw = L(e.mw, (Math.min(e.mw, n.mw) * 0.35 + n.mw * 0.65) * q.w * 0.78, k); return o; };
})(typeof window !== 'undefined' ? window.FACE : globalThis.FACE);

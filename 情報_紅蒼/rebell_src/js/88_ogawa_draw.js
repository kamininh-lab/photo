// 第5章 第2話（雄川の滝）の絵: R.OgawaDraw。動きは 88_ogawa.js（R.Ogawa）。
//   川は 480x270 の粗い画面に描いて広げる（岸・水・岩・落ちこみ・うず・舟）。人物は細かい解像度で（紅・蒼・咲のドット絵と、帝国騎士のシートの色を変えた兵）。HUD は 1920x1080。
//   滝・渓谷・橋・大クス・舟・マンタは、すべてコードで描く（新しい画像ファイルは使わない）。絵の細部は私の解釈。
//   ・滝の場面: 広い断崖・壁面を伝う細い水のすじ（伏流水）・エメラルドグリーンの滝つぼ（県の観光サイト・町のガイドマップ）。岩の形や滝の本数などの細部は、写しではない。
//   ・瀧見大橋: 渓谷の高い所にかかるアーチ橋（ガイドマップ）。上から見た帯と、水に落ちる影で描く。
//   ・大クスの場面: 川の岸に立つ大きなクスノキと、うしろの橋。木の形・橋の形は私の解釈。
(function () {
  'use strict';
  var R = window.REBELL, G = R.game, clamp = R.clamp || function (v, a, b) { return v < a ? a : v > b ? b : v; };
  var PI = Math.PI, W = 480, H = 270;
  var COL = { kurenai: '#ff4fb0', aoi: '#37e6ff', hakobi: '#ff7a8e', saki: '#7ad8ff' }, NM = { kurenai: '紅', aoi: '蒼', hakobi: '隊長', saki: '大倉' };
  // 操作の表（すること・キーボード・タッチのボタン・パッド。61_kit.js の U.keys）
  var KEYS = [['かじ', '↑ ↓ / W S', '▲ ▼', 'スティック ↑ ↓'], ['こぐ／さおで止める', '→ ／ ←', '▶ ／ ◀', '→ ／ ←'], ['斬る（流木・樽・小舟）', 'J', '斬る', 'X'], ['小びんをかざす（流れ筋）', 'K', 'かざす', 'Y'], ['ひとこぎ（急加速）', 'L / Shift', 'こぐ', 'B / RT'], ['交代', 'Q', '交代', 'LB / RB']];
  var cv = null, g = null, cvHi = null, h = null, Z = null, C = null, sakiImg = null, sakiPic = null;
  function mk(w, hh) { var c = document.createElement('canvas'); c.width = w; c.height = hh; return c; }
  function hash(n) { n = (n | 0) * 374761393; n = (n ^ (n >>> 13)) * 1274126177; n = n ^ (n >>> 16); return ((n >>> 0) % 10007) / 10007; }
  function setup() {
    if (cv) return; C = R.Ogawa.core;
    cv = mk(W, H); g = cv.getContext('2d'); cvHi = mk(W, H); h = cvHi.getContext('2d');
    var D = window.REBELL_SAKI; if (D && D.img) { sakiImg = new Image(); sakiImg.src = D.img; }
    if (D && D.pics && D.pics.normal) { sakiPic = new Image(); sakiPic.src = D.pics.normal; }      // 咲の顔（フェイスカットインの絵。会話と同じもの）
  }
  // 2026-12-22: 岸・水・岩・滝・大クスを描きこんだ（質感は 61_paint.js）。どれも 1 度だけ描いておき、毎コマは貼るだけ
  var ROCKG = ['#1e2329', '#30363c', '#474d51', '#62686a', '#838983', '#aab0a4'], MOSSG = ['#22401f', '#335a2a', '#4c7a38', '#74a252'];
  var LEAFG = [['#0d2216', '#14331d', '#1f4c28', '#2f6832', '#48873f', '#74ac55'], ['#12280f', '#1d3d18', '#2e5a24', '#477a32', '#679c44', '#9cc262'], ['#0b221c', '#123629', '#1c4c36', '#2a6646', '#408458', '#68aa72']];
  var SANDG = ['#80735a', '#978968', '#b0a27e', '#c8ba94', '#dfd2ac', '#f2e8c8'];
  var CW = 256, CK = {}, CN = [], TT = {}, BA = {}, AR = {};
  function bush(w, hh, p, n) { var k = w + '|' + hh + '|' + p + '|' + n; return BA[k] || (BA[k] = R.Paint.bush(w, hh, LEAFG[p], n + 1)); }
  function stone(w, hh, n, moss) { var k = 's' + w + '|' + hh + '|' + n + (moss ? 'm' : ''); return BA[k] || (BA[k] = R.Paint.boulder(w, hh, ROCKG, n + 2, moss ? MOSSG : null)); }
  function rockAt(x, cx, cy, r, n, wet) {      // 川の中の岩（白い水がまわりをかこむ）
    var k = Math.round(r) + '|' + n % 6 + (wet ? 'm' : ''), c = AR[k], w = Math.round(r * 2) + 2, hh = Math.round(r * 1.9), q;
    if (!c) {
      c = AR[k] = mk(w + 18, hh + 12); q = c.getContext('2d');
      R.Paint.inShape(q, R.Paint.tex('sand', ['#a8dcd8', '#cdeeea', '#ffffff'], { seed: 7, amp: 0.2, wl: 256 / 64 }), c.width, c.height, function (z) { z.beginPath(); z.ellipse(w / 2 + 5, hh * 0.66 + 4, w / 2 + 5, hh * 0.36 + 3, 0, 0, PI * 2); z.fill(); }, 2.4);
      q.fillStyle = 'rgba(8,46,52,0.55)'; q.beginPath(); q.ellipse(w / 2 + 8, hh * 0.7 + 4, w / 2 + 1, hh * 0.32, 0, 0, PI * 2); q.fill();
      q.drawImage(stone(w, hh, n % 6, wet), 8, 2);
    }
    x.drawImage(c, Math.round(cx - w / 2 - 8), Math.round(cy - hh * 0.56 - 2));
  }
  function tuft(x, X, Y, n, c1, c2, up) { for (var i = 0; i < n; i++) { x.fillStyle = i % 2 ? c1 : c2; x.fillRect(X + i - (n >> 1), Y - up - (hash(X * 7 + i * 3) * up | 0), 1, up + (hash(X * 5 + i) * up | 0)); } }
  // 節の種類ごとの質感: out = 岸のそと、up / dn = 上と下の岸の帯（水ぎわにそって、1 列ずつ ずらして貼る）、deep = 水、wu / wd = 岸に近い浅い水
  function bankTex(kind) {
    if (TT[kind]) return TT[kind];
    var P = R.Paint, o = TT[kind] = {}, gorge = kind === 'gorge', q, gr, i, x, y, j;
    o.up = mk(256, 64); o.dn = mk(256, 40);
    if (gorge) {      // 谷: 岩かべ（上の岸は かべの面、下の岸は 岩の上の面）と森
      o.out = P.tex('leaf', ['#091a13', '#0f2719', '#173821', '#22502b', '#347038'], { seed: 3, r: 10 });
      q = o.up.getContext('2d'); q.drawImage(P.tex('rock', ROCKG, { seed: 101, cw: 256 / 9, ch: 32, crack: 1.5 }), 0, 0, 256, 64, 0, 0, 256, 64);
      q.drawImage(P.bake(256, 64, MOSSG, function (X, Y) { var m = P.fbm(X, Y, 32, 32, 5) - Y / 64 * 0.12 + (P.hash(X, Y, 6) - 0.5) * 0.06; return m < 0.56 ? null : (m - 0.5) * 3; }, 1), 0, 0);
      gr = q.createLinearGradient(0, 0, 0, 64); gr.addColorStop(0, 'rgba(255,255,230,0.1)'); gr.addColorStop(0.5, 'rgba(10,20,30,0.12)'); gr.addColorStop(1, 'rgba(6,18,26,0.6)'); q.fillStyle = gr; q.fillRect(0, 0, 256, 64);
      for (i = 0; i < 256; i += 3) { q.fillStyle = 'rgba(8,16,22,0.3)'; q.fillRect(i, 20 + (hash(i) * 30 | 0), 1, 6 + (hash(i + 1) * 16 | 0)); }
      q = o.dn.getContext('2d'); q.drawImage(P.tex('rock', ROCKG, { seed: 102, cw: 256 / 11, ch: 256 / 14, crack: 1.4 }), 0, 0, 256, 40, 0, 0, 256, 40);
      q.drawImage(P.bake(256, 40, MOSSG, function (X, Y) { var m = P.fbm(X, Y, 32, 32, 8) + Y / 40 * 0.16 + (P.hash(X, Y, 6) - 0.5) * 0.06; return m < 0.58 ? null : (m - 0.5) * 3; }, 1), 0, 0);
      q.fillStyle = '#10262a'; q.fillRect(0, 0, 256, 1); q.fillStyle = 'rgba(214,226,206,0.5)'; for (i = 0; i < 256; i++) if (hash(i + 9) < 0.8) q.fillRect(i, 1, 1, 1);
    } else {      // 里: 川原の石・土手の草・田んぼ
      o.out = mk(256, 256); q = o.out.getContext('2d'); P.put(q, P.tex('grass', ['#33622e', '#417434', '#52883e', '#699e4a', '#88b85c', '#aed27c'], { seed: 11, h: 4 }), 0, 0, 256, 256);
      for (y = 0; y < 4; y++) for (x = 0; x < 4; x++) {
        var X0 = x * 64 + 4, Y0 = y * 64 + 5, k = (x * 3 + y) % 4; q.fillStyle = '#5a4a30'; q.fillRect(X0 - 2, Y0 - 2, 60, 58); q.fillStyle = '#a8905e'; q.fillRect(X0 - 2, Y0 - 2, 60, 1); q.fillRect(X0 - 2, Y0 - 2, 1, 58);
        if (k === 1) { q.drawImage(P.bake(56, 54, ['#4a90a4', '#66aab6', '#8cc6ca', '#bce2de'], function (a, b) { return 0.45 + (P.vn(a, b, 32, 8, y + 3) - 0.5) * 0.9; }, 1), X0, Y0); for (j = 4; j < 54; j += 6) for (i = 3; i < 56; i += 4) { q.fillStyle = '#3e7a34'; q.fillRect(X0 + i, Y0 + j - 2, 1, 3); q.fillStyle = '#86bc58'; q.fillRect(X0 + i + 1, Y0 + j - 3, 1, 2); } }      // 水をはった田
        else for (j = 0; j < 54; j += 3) { q.fillStyle = k === 2 ? '#a89a3e' : '#3c7a32'; q.fillRect(X0, Y0 + j, 56, 3); q.fillStyle = k === 2 ? '#d2c05c' : k ? '#5e9e44' : '#6eae4c'; q.fillRect(X0, Y0 + j, 56, 2); for (i = 0; i < 56; i += 2) if (hash(i * 7 + j * 31 + k) < 0.4) { q.fillStyle = k === 2 ? '#eede8a' : '#9acc66'; q.fillRect(X0 + i, Y0 + j, 1, 1); } }
      }
      var gravel = P.tex('rock', SANDG, { seed: 13, cw: 8, ch: 256 / 40, crack: 0.7 }), G2 = P.tex('grass', ['#2c5a2a', '#3a6c32', '#4c823c', '#649a48', '#86b65a', '#aed27c'], { seed: 12, h: 5, flower: ['#ffffff', '#ffe070'], fn: 60 });
      q = o.up.getContext('2d'); q.drawImage(gravel, 0, 0, 256, 64, 0, 0, 256, 64); P.inShape(q, G2, 256, 64, function (z) { z.fillRect(0, 0, 256, 46); }, 4); q.fillStyle = 'rgba(70,54,40,0.5)'; q.fillRect(0, 61, 256, 3); q.fillStyle = 'rgba(20,40,20,0.22)'; q.fillRect(0, 0, 256, 3);
      q = o.dn.getContext('2d'); q.drawImage(gravel, 0, 80, 256, 40, 0, 0, 256, 40); P.inShape(q, G2, 256, 48, function (z) { z.fillRect(0, 15, 256, 40); }, 4); q.fillStyle = 'rgba(255,250,226,0.5)'; q.fillRect(0, 1, 256, 1);
    }
    // 水: 深い所と、岸に近い浅い所
    o.deep = P.bake(256, 256, gorge ? ['#0e5a54', '#126a60', '#187a6c', '#20907c', '#2ca48c', '#40b89c'] : ['#155e7a', '#1a708c', '#24849c', '#3098ac', '#42acba', '#5cc0c6'], function (X, Y) { return 0.42 + (P.fbm(X, Y, 64, 32, 15) - 0.5) * 0.9 + (P.vn(X, Y, 32, 8, 16) - 0.5) * 0.3; }, 1);
    function shallow(seed) {
      return P.bake(256, 44, gorge ? ['#23887a', '#35a48e', '#55bca0', '#84d2b6', '#b4e6cc'] : ['#2e92a4', '#48acb4', '#6cc4c4', '#9adad0', '#cceedd'], function (X, Y) {
        var u = 1 - Y / 44 + (P.fbm(X, Y, 32, 16, seed) - 0.5) * 0.9, m; if (u < 0.5 + (P.hash(X, Y, 17) - 0.5) * 0.16) return null; m = P.vn(X, Y, 8, 8, seed + 1);
        return (u - 0.5) * 1.5 + (Y < 24 && m > 0.66 ? (gorge ? -0.4 : -0.24) : 0) + (P.hash(X, Y, 18) - 0.5) * 0.12;      // 水の下に見える石
      }, 1);
    }
    o.wu = shallow(19); o.wd = mk(256, 44); q = o.wd.getContext('2d'); q.translate(0, 44); q.scale(1, -1); q.drawImage(shallow(21), 0, 0);
    q = o.wu.getContext('2d'); q.globalCompositeOperation = 'source-atop'; q.fillStyle = gorge ? 'rgba(4,34,40,0.42)' : 'rgba(10,50,70,0.2)'; q.fillRect(0, 0, 256, gorge ? 9 : 4);      // 岸のかげ
    return o;
  }
  function farm(q, X, Y, n) {      // 里の家（かわら屋根）
    var c = n % 2 ? ['#3c4250', '#525a6a', '#6c7686'] : ['#5a3a30', '#7a5040', '#9c6c54'], i; q.fillStyle = 'rgba(20,30,20,0.35)'; q.fillRect(X + 2, Y + 19, 32, 4); q.fillStyle = '#d8cbb0'; q.fillRect(X + 3, Y + 11, 26, 10); q.fillStyle = '#b8a888'; q.fillRect(X + 3, Y + 11, 26, 2); q.fillStyle = '#4a3626'; q.fillRect(X + 6, Y + 14, 6, 7); q.fillRect(X + 18, Y + 14, 7, 4); q.fillStyle = '#ffe9a8'; q.fillRect(X + 19, Y + 15, 2, 2); q.fillRect(X + 22, Y + 15, 2, 2);
    for (i = 0; i < 12; i++) { q.fillStyle = c[i === 0 ? 2 : i % 3 === 2 ? 0 : 1]; q.fillRect(X + 6 - (i >> 1), Y + i, 20 + (i >> 1) * 2, 1); } q.fillStyle = c[2]; for (i = 0; i < 24; i += 3) q.fillRect(X + 4 + i, Y + 2 + (i % 2), 1, 8); q.fillStyle = c[0]; q.fillRect(X, Y + 11, 32, 1);
  }
  function chunk(ci) {      // 川は長いので、幅 256 の切れはしに分けて、見える所だけを作る
    var S = Z.S, key = S.id + ':' + ci, c = CK[key]; if (c) return c;
    var P = R.Paint, gorge = S.kind === 'gorge', o = bankTex(S.kind), q, x, i, wx0 = ci * CW, wx, X, t, b, top = Z.C.top, bot = Z.C.bot, n = top.length, k, w, hh;
    c = CK[key] = mk(CW, H + 12); q = c.getContext('2d'); q.imageSmoothingEnabled = false; q.translate(0, 6);      // 上下に 6 ずつ余白（画面がゆれたときのため）
    function at(L, v) { v = clamp(v / C.STEP, 0, n - 1.001); var a = Math.floor(v); return Math.round(L[a] + (L[a + 1] - L[a]) * (v - a)); }
    P.put(q, o.out, 0, -6, CW, H + 12, 0, 0);
    for (x = 0; x < CW; x += 2) {
      t = at(top, wx0 + x); b = at(bot, wx0 + x); q.drawImage(o.up, x, 0, 2, 64, x, t - 64, 2, 64); q.drawImage(o.dn, x, 0, 2, 40, x, b, 2, 40);
      P.put(q, o.deep, x, t, 2, b - t, x, t); q.drawImage(o.wu, x, 0, 2, 44, x, t, 2, 44); q.drawImage(o.wd, x, 0, 2, 44, x, b - 44, 2, 44);
    }
    for (i = Math.floor((wx0 - 70) / 22); i <= Math.ceil((wx0 + CW + 70) / 22); i++) {      // かざり（となりの切れはしと、同じ所に描く）
      wx = i * 22; X = wx - wx0; t = at(top, wx); b = at(bot, wx); var h1 = hash(i * 3), h2 = hash(i * 5 + 1), h3 = hash(i * 7 + 2);
      if (gorge) {
        for (k = 0; k < 2; k++) { w = 44 + (h2 * 3 | 0) * 6; hh = 30 + (h3 * 2 | 0) * 4; q.drawImage(bush(w, hh, (i + k + 90) % 3, (i + 60 + k * 3) % 4), X - w / 2 + k * 9 | 0, t - 62 - hh * 0.7 - 24 + k * 22 - h1 * 8 | 0); }
        if (h1 < 0.34) { q.fillStyle = 'rgba(214,240,244,0.5)'; for (k = 40; k > 0; k--) if (hash(i * 31 + k) < 0.85) q.fillRect(X + Math.round(Math.sin(k * 0.3 + i)), t - k, 1, 1); q.fillStyle = 'rgba(255,255,255,0.7)'; q.fillRect(X - 3, t, 7, 1); q.fillRect(X - 1, t + 2, 5, 1); }      // 岩かべを伝う水
        if (h2 < 0.5) { w = 12 + (h3 * 3 | 0) * 4; q.drawImage(stone(w, Math.round(w * 0.9), (i + 60) % 5, h1 < 0.6), X - w / 2 | 0, t - w * 0.5 | 0); }
        if (h3 < 0.6) tuft(q, X + 8, t - 20 - (h2 * 24 | 0), 6, '#4c8a40', '#7ab458', 3);
        if (h1 > 0.4) { w = 14 + (h2 * 3 | 0) * 4; q.drawImage(stone(w, Math.round(w * 0.9), (i + 62) % 5, h3 < 0.7), X - w / 2 + 6 | 0, b - 4 - (h3 * 3 | 0)); }
        for (k = 0; k < 2; k++) { w = 48 + (h3 * 3 | 0) * 6; hh = 32 + (h2 * 2 | 0) * 4; q.drawImage(bush(w, hh, (i + k + 91) % 3, (i + 61 + k * 2) % 4), X - w / 2 - k * 8 | 0, b + 14 + k * 22 + h1 * 8 | 0); }
      } else {
        if (h1 < 0.6) tuft(q, X + (h2 * 10 | 0), t - 1, 7, '#5a9244', '#9cc666', 4);
        if (h2 < 0.5) tuft(q, X + (h3 * 12 | 0), b + 6, 7, '#4c8a3c', '#a8d070', 4);
        if (h3 < 0.4) { w = 8 + (h1 * 3 | 0) * 3; q.drawImage(stone(w, Math.round(w * 0.9), (i + 60) % 5, false), X - w / 2 | 0, (i % 2 ? t - 8 : b + 1) | 0); }
        if ((i + 600) % 3 === 0) { w = 36 + (h1 * 3 | 0) * 6; hh = 24 + (h2 * 3 | 0) * 3; q.drawImage(bush(w, hh, (i + 90) % 2, (i + 60) % 4), X - w / 2 | 0, t - 30 - hh | 0); q.drawImage(bush(w + 6, hh + 4, (i + 91) % 2, (i + 62) % 4), X - w / 2 + 14 | 0, b + 24 + h3 * 8 | 0); }
        if ((i + 600) % 13 === 4) farm(q, X, t - 78, i + 600);
      }
    }
    CN.push(key); if (CN.length > 8) delete CK[CN.shift()]; return c;
  }
  function isleArt(q, k) {      // 中州
    var key = 'i' + q.rx + '|' + q.ry + '|' + k % 3, c = AR[key]; if (c) return c;
    var P = R.Paint, w = q.rx * 2 + 24, hh = q.ry * 2 + 30, x, j; c = AR[key] = mk(w, hh); x = c.getContext('2d');
    function oval(g1, g3, dy) { return function (z) { z.beginPath(); z.ellipse(w / 2, hh / 2 + 4 + dy, q.rx + g1, q.ry + g3, 0, 0, PI * 2); z.fill(); }; }
    P.inShape(x, P.tex('sand', ['#a8dcd8', '#d2f0ea', '#ffffff'], { seed: 7, amp: 0.2, wl: 256 / 64 }), w, hh, oval(7, 5, 1), 3);
    P.inShape(x, P.tex('sand', ['#6e614a', '#8a7a5c'], { seed: 23 }), w, hh, oval(1, 1, 1), 2);
    P.inShape(x, P.tex('sand', SANDG, { seed: 24, amp: 0.14 }), w, hh, oval(0, 0, -1), 2);
    P.inShape(x, P.tex('grass', ['#33622e', '#417434', '#52883e', '#699e4a', '#88b85c', '#aed27c'], { seed: 11, h: 4 }), w, hh, function (z) { z.beginPath(); z.ellipse(w / 2 + 6, hh / 2 + 2, q.rx * 0.66, q.ry * 0.56, 0, 0, PI * 2); z.fill(); }, 3);
    for (j = 0; j < 4; j++) x.drawImage(bush(24 + j % 2 * 6, 17, (j + k) % 2, j), w / 2 - 44 + j * 21, hh / 2 - 14 + (j % 2) * 4); for (j = 0; j < 4; j++) x.drawImage(stone(9, 8, j, false), w / 2 + [-66, -54, 48, 58][j], hh / 2 + [2, 8, 7, 0][j]);
    return c;
  }
  function glowOrb(x, X, Y, col, k) {
    x.save(); x.globalCompositeOperation = 'lighter';
    var gr = x.createRadialGradient(X, Y, 0, X, Y, 9 * k); gr.addColorStop(0, 'rgba(255,255,255,0.9)'); gr.addColorStop(0.3, col); gr.addColorStop(1, 'rgba(0,0,0,0)');
    x.fillStyle = gr; x.beginPath(); x.arc(X, Y, 9 * k, 0, PI * 2); x.fill(); x.restore();
    x.fillStyle = '#ffffff'; x.fillRect(Math.round(X) - 1, Math.round(Y) - 1, 2, 2);
  }
  // 兵の色（帝国騎士のシートの、色あいだけ替える。87_sata_draw.js と同じやり方）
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
    if (!f) { F.fillStyle = col || '#9a9aa6'; F.fillRect(x - 4, y - 24, 8, 24); return; }
    var c = white ? R.tinted(f, '#ffffff') : col ? recolor(f, col) : f.c;      // col が無ければ、シートの色のまま（隊長。2026-12-17: 顔グラフィックの銀と紅の鎧に合わせた。前は金色に替えていた）
    F.save(); F.translate(Math.round(x * 2) / 2, Math.round(y * 2) / 2); F.scale((face < 0 ? -1 : 1) * 0.5, 0.5); F.drawImage(c, -f.ox, -f.oy); F.restore();
  }
  function putSaki(F, x, y, face, t) {
    var D = window.REBELL_SAKI; if (!D || !sakiImg || !sakiImg.complete || !D.frames || !D.frames.idle) return;
    var A = D.frames.idle, f = A[(t >> 4) % A.length];
    F.save(); F.imageSmoothingEnabled = false; F.translate(x, y); F.scale((face < 0 ? -1 : 1) * 0.5, 0.5); F.drawImage(sakiImg, f[0], f[1], f[2], f[3], -f[4], -f[5], f[2], f[3]); F.restore();
  }
  function lantern(F, X, Y, col) {
    F.save(); F.globalCompositeOperation = 'lighter'; var gr = F.createRadialGradient(X, Y, 0, X, Y, 10); gr.addColorStop(0, col || 'rgba(255,240,170,0.9)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
    F.fillStyle = gr; F.beginPath(); F.arc(X, Y, 10, 0, PI * 2); F.fill(); F.restore();
    F.fillStyle = '#3a3030'; F.fillRect(X - 2, Y - 3, 4, 1); F.fillStyle = '#ffe8a0'; F.fillRect(X - 1.5, Y - 2, 3, 3);
  }

  // ================================================================ 舟・いかだ・マンタ（粗い画面）
  function hull(x, X, Y, len, wid, c1, c2, tilt) {
    x.save(); x.translate(X, Y); if (tilt) x.rotate(tilt);
    x.fillStyle = 'rgba(0,30,40,0.3)'; x.beginPath(); x.ellipse(0, 3, len / 2 + 2, wid / 2 + 1, 0, 0, PI * 2); x.fill();
    x.fillStyle = c1; x.beginPath(); x.moveTo(len / 2 + 3, 0); x.quadraticCurveTo(len / 4, -wid / 2 - 1, -len / 2, -wid / 2 + 1); x.lineTo(-len / 2, wid / 2 - 1); x.quadraticCurveTo(len / 4, wid / 2 + 1, len / 2 + 3, 0); x.fill();
    x.fillStyle = c2; x.beginPath(); x.moveTo(len / 2 - 2, 0); x.quadraticCurveTo(len / 4, -wid / 2 + 2, -len / 2 + 2, -wid / 2 + 3); x.lineTo(-len / 2 + 2, wid / 2 - 3); x.quadraticCurveTo(len / 4, wid / 2 - 2, len / 2 - 2, 0); x.fill();
    x.fillStyle = c1; x.fillRect(-4, -wid / 2 + 2, 2, wid - 4); x.fillRect(-len / 2 + 6, -wid / 2 + 2, 2, wid - 4);
    x.restore();
  }
  function raft(x, X, Y, t, glow) {      // 丸太を組んだ いかだ（まん中に、光の芯の筒）
    x.fillStyle = 'rgba(0,30,40,0.3)'; x.fillRect(X - 19, Y - 7, 40, 18);
    for (var i = 0; i < 5; i++) { x.fillStyle = i % 2 ? '#6a4a2a' : '#7e5a34'; x.fillRect(X - 18, Y - 9 + i * 4, 36, 4); x.fillStyle = '#4a3420'; x.fillRect(X - 18, Y - 6 + i * 4, 36, 1); }
    x.fillStyle = '#3a2a1a'; x.fillRect(X - 12, Y - 10, 2, 20); x.fillRect(X + 10, Y - 10, 2, 20);
    if (glow) { x.fillStyle = '#2a2430'; x.fillRect(X - 3, Y - 4, 12, 7); x.fillStyle = '#bff6ff'; x.fillRect(X - 1, Y - 2, 8, 3); glowOrb(x, X + 3, Y - 1, 'rgba(122,243,255,0.8)', 1.5 + 0.2 * Math.sin(t * 0.1)); }
  }
  function manta(x, X, Y, t, k) {      // 咲のマンタ（上から見た形）
    var fl = Math.sin(t * 0.12) * 3 * k;
    x.fillStyle = '#2a3560'; x.beginPath(); x.moveTo(X + 12 * k, Y); x.quadraticCurveTo(X + 2 * k, Y - 6 * k, X - 4 * k, Y - 17 * k - fl); x.quadraticCurveTo(X - 8 * k, Y - 5 * k, X - 10 * k, Y); x.quadraticCurveTo(X - 8 * k, Y + 5 * k, X - 4 * k, Y + 17 * k + fl); x.quadraticCurveTo(X + 2 * k, Y + 6 * k, X + 12 * k, Y); x.fill();
    x.fillStyle = '#3a4a78'; x.beginPath(); x.ellipse(X, Y, 8 * k, 5 * k, 0, 0, PI * 2); x.fill();
    x.fillStyle = '#9ec2e8'; x.fillRect(X + 9 * k, Y - 3 * k, 3 * k, 1); x.fillRect(X + 9 * k, Y + 2 * k, 3 * k, 1);
    x.strokeStyle = '#2a3560'; x.lineWidth = 1; x.beginPath(); x.moveTo(X - 10 * k, Y); x.lineTo(X - 22 * k, Y + Math.sin(t * 0.1) * 2); x.stroke();
  }

  // ================================================================ 川（粗い画面）
  function drawRiver() {
    var S = Z.S, CC = Z.C, t = Z.t + Z.idleT, sh = Z.shake > 0.5 ? (Math.random() - 0.5) * Z.shake : 0, cx = Math.round(Z.camX + sh), oy = Math.round(sh * 0.6), i, sx, wx;
    var gorge = S.kind === 'gorge', n = CC.top.length, ST8 = C.STEP;
    Z.cx = cx;
    function T(x) { return CC.top[clamp(Math.round(x / ST8), 0, n - 1)] + oy; }
    function B(x) { return CC.bot[clamp(Math.round(x / ST8), 0, n - 1)] + oy; }
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.imageSmoothingEnabled = false; g.globalCompositeOperation = 'source-over';
    // 岸と水（作っておいた切れはしを貼る）
    if (sh) { g.fillStyle = gorge ? '#0f2719' : '#417434'; g.fillRect(0, 0, W, H); }
    for (i = Math.floor(cx / CW); i <= Math.floor((cx + W - 1) / CW); i++) g.drawImage(chunk(i), i * CW - cx, oy - 6);
    if (t % 20 === 7) chunk(Math.floor((cx + W - 1) / CW) + 1);      // 次の切れはしを、先に作っておく
    // 岸の白い波
    g.fillStyle = 'rgba(255,255,255,0.6)';
    for (sx = 0; sx < W; sx += 4) { wx = cx + sx; if (hash((wx >> 2) + (t >> 3)) > 0.45) { g.fillRect(sx, T(wx) + 1, 3, 1); g.fillRect(sx, B(wx) - 2, 3, 1); } if (hash((wx >> 2) * 3 + (t >> 4)) > 0.72) { g.fillRect(sx, T(wx) + 4, 4, 1); g.fillRect(sx, B(wx) - 5, 4, 1); } }
    // 流れのすじ
    for (i = 0; i < 46; i++) {
      var u = hash(i * 17 + 3), spd = 0.9 + hash(i * 5) * 1.2; sx = W + 30 - ((t * spd * (S.cur + (Z.state === 'play' || Z.state === 'boss' ? Z.vx - S.cur : 0) * 0.6) + hash(i * 29) * (W + 60)) % (W + 60)); wx = cx + sx;
      var yy = T(wx) + 5 + (B(wx) - T(wx) - 10) * u; g.fillStyle = 'rgba(210,250,255,' + (0.12 + 0.2 * hash(i * 7)) + ')'; g.fillRect(sx | 0, yy | 0, 6 + (hash(i * 3) * 12 | 0), 1);
    }
    // 速い流れ（白いすじ）
    CC.streaks.forEach(function (L) {
      if (L[1] < cx - 10 || L[0] > cx + W + 10) return;
      for (var x0 = Math.max(L[0], cx - 8); x0 < Math.min(L[1], cx + W + 8); x0 += 10) { var ph = ((x0 - t * 2.4) % 20 + 20) % 20; g.fillStyle = 'rgba(255,255,255,0.5)'; g.fillRect(x0 - cx - ph, L[2] + oy - 9 + (hash(x0) * 4 | 0), 8, 1); g.fillRect(x0 - cx - ph + 4, L[2] + oy + 7 - (hash(x0 + 1) * 4 | 0), 8, 1); }
    });
    // 小びんをかざしている間: 星砂が、よい流れ筋をしめす
    if (Z.kz > 0 && !Z.boss) {
      for (i = 0; i < 30; i++) { wx = Z.x + 16 + i * 11 + ((t * 1.5) % 11); if (wx > S.len + 200) break; var ly = C.laneAt(wx) + oy, a = Math.min(1, Z.kz / 30) * (1 - i / 34); g.fillStyle = 'rgba(191,246,255,' + a + ')'; g.fillRect(wx - cx, ly + Math.sin(i * 1.3 + t * 0.1) * 2, 2, 2); if (i % 3 === 0) { g.fillStyle = 'rgba(255,255,255,' + a + ')'; g.fillRect(wx - cx + 3, ly - 3 + Math.cos(i + t * 0.07) * 2, 1, 1); } }
    }
    // 中州
    CC.isles.forEach(function (q, k) { sx = q.x - cx; if (sx < -100 || sx > W + 100) return; var im = isleArt(q, k); g.drawImage(im, Math.round(sx - im.width / 2), Math.round(q.y + oy - im.height / 2 - 4)); });
    // うず
    CC.eddies.forEach(function (e) {
      sx = e.x - cx; if (sx < -40 || sx > W + 40) return;
      g.strokeStyle = 'rgba(255,255,255,0.55)'; g.lineWidth = 1;
      for (var j = 0; j < 3; j++) { g.beginPath(); for (var a2 = 0; a2 < 5; a2 += 0.3) { var rr = (a2 / 5) * e.r * (0.5 + j * 0.25), aa = a2 + t * 0.09 + j * 2.1, px = sx + Math.cos(aa) * rr, py = e.y + oy + Math.sin(aa) * rr * 0.8; if (a2) g.lineTo(px, py); else g.moveTo(px, py); } g.stroke(); }
      g.fillStyle = 'rgba(6,40,50,0.4)'; g.beginPath(); g.ellipse(sx, e.y + oy, 5, 4, 0, 0, PI * 2); g.fill();
    });
    // 落ちこみ（川の段。白い波の切れ目が「舌」）
    Z.chutes.forEach(function (c) {
      sx = c.x - cx; if (sx < -20 || sx > W + 20) return;
      var y0 = T(c.x) + 1, y1 = B(c.x) - 1, yy2;
      for (yy2 = y0; yy2 < y1; yy2 += 2) {
        var dd = Math.abs(yy2 - (c.y + oy)), inT = dd < c.w / 2;
        if (inT) { g.fillStyle = 'rgba(10,70,80,0.35)'; g.fillRect(sx - 2, yy2, 14 - dd * 0.3, 2); continue; }
        g.fillStyle = '#ffffff'; g.fillRect(sx - 1 + (hash(yy2 + (t >> 2)) * 3 | 0), yy2, 5 + (hash(yy2 * 3 + (t >> 2)) * 7 | 0), 2);
        g.fillStyle = 'rgba(255,255,255,0.45)'; g.fillRect(sx + 8, yy2, 8 + (hash(yy2 * 7 + (t >> 3)) * 10 | 0), 1);
        if (((yy2 - y0) | 0) % 14 < 2) g.drawImage(stone(9 + (yy2 - y0 | 0) % 3, 9, (yy2 - y0 >> 1) % 5, true), sx - 7, yy2 - 4 | 0);
      }
      g.fillStyle = 'rgba(255,255,255,0.8)'; g.fillRect(sx + 12, c.y + oy - 1, 16, 1); g.fillRect(sx + 18, c.y + oy - 6, 10, 1); g.fillRect(sx + 18, c.y + oy + 5, 10, 1);
    });
    // 岩
    Z.rocks.forEach(function (q, k) {
      sx = q.x - cx; if (sx < -30 || sx > W + 30) return;
      if (q.broken) { for (var j = 0; j < 5; j++) g.drawImage(stone(6 + j % 2 * 2, 6, j, false), sx - 11 + hash(k * 9 + j) * 16 | 0, q.y + oy - 6 + hash(k * 9 + j + 4) * 8 | 0); return; }
      var jx = q.hitT > 0 ? (Math.random() - 0.5) * 2 : 0; rockAt(g, sx + jx, q.y + oy, q.r, k, !q.brk);
      if (q.brk) { glowOrb(g, sx, q.y + oy, 'rgba(122,243,255,' + (0.45 + 0.25 * Math.sin(t * 0.12 + k)) + ')', 1.3); g.fillStyle = 'rgba(40,30,30,0.6)'; for (var k2 = 0; k2 < 2 - q.hp; k2++) g.fillRect(sx - 4 + k2 * 3, q.y + oy - 5, 5, 1); }
    });
    // しずく
    Z.drops.forEach(function (d) { if (d.got) return; sx = d.x - cx; if (sx < -10 || sx > W + 10) return; glowOrb(g, sx, d.y + oy + Math.sin(t * 0.1 + d.x) * 1.5, 'rgba(122,243,255,0.75)', 0.7); });
    // 流木・樽・運び手の小舟（舟の人は、細かい層で描く）
    Z.objs.forEach(function (o) {
      sx = o.x - cx; if (sx < -40 || sx > W + 40) return; var yy3 = o.y + oy + Math.sin(o.ph) * 1;
      if (o.k === 'log') { g.save(); g.translate(sx, yy3); g.rotate(o.a); g.fillStyle = 'rgba(255,255,255,0.5)'; g.fillRect(-19, -5, 34, 10); g.fillStyle = o.hitT > 4 ? '#ffffff' : '#6a4a2c'; g.fillRect(-16, -4, 32, 8); g.fillStyle = '#8a6a44'; g.fillRect(-16, -4, 32, 2); g.fillStyle = '#c8a878'; g.fillRect(14, -3, 2, 6); g.fillStyle = '#4a3420'; g.fillRect(-6, -1, 8, 1); g.fillRect(-4, -8, 2, 5); g.restore(); }
      else if (o.k === 'barrel') { g.fillStyle = 'rgba(255,255,255,0.5)'; g.beginPath(); g.ellipse(sx - 2, yy3 + 1, 8, 6, 0, 0, PI * 2); g.fill(); g.fillStyle = '#5a3a22'; g.beginPath(); g.ellipse(sx, yy3, 6, 5, 0, 0, PI * 2); g.fill(); g.fillStyle = '#8a6238'; g.beginPath(); g.ellipse(sx, yy3 - 1, 4, 3, 0, 0, PI * 2); g.fill(); g.fillStyle = (t >> 3) % 2 ? '#ff5a4a' : '#ffe8a0'; g.fillRect(sx - 1, yy3 - 2, 2, 2); }
      else hull(g, sx, yy3 + 2, 40, 14, '#2a2430', '#4a4058', 0);
    });
    // 先を行く 荷の いかだ
    if (Z.raftOn && !Z.boss && (Z.state === 'play' || Z.state === 'trans' || Z.state === 'talk')) { raft(g, Z.x + Z.gap - cx, Z.raftY + oy, t, true); }
    // 隊長の いかだ・樽流しの知らせ
    var Bs = Z.boss;
    if (Bs) {
      if (Bs.tele !== null && Bs.st === 'barrels' && Bs.stT < 46) { g.fillStyle = 'rgba(255,90,106,' + (0.25 + 0.25 * ((Bs.stT >> 2) % 2)) + ')'; g.fillRect(0, T(Bs.x), W, Bs.tele + oy - 24 - T(Bs.x)); g.fillRect(0, Bs.tele + oy + 24, W, B(Bs.x) - Bs.tele - oy - 24); g.fillStyle = 'rgba(191,246,255,0.5)'; g.fillRect(0, Bs.tele + oy - 1, W, 2); }
      if (Bs.st === 'sweep' && Bs.stT < 34) { g.strokeStyle = 'rgba(255,176,74,' + (0.3 + 0.5 * (Bs.stT / 34)) + ')'; g.lineWidth = 2; g.beginPath(); g.ellipse(Bs.x - 10 - cx, Bs.y + oy, 52, 44, 0, 0, PI * 2); g.stroke(); }
      raft(g, Bs.x - cx, Bs.y + oy + Math.sin(t * 0.07), t, Bs.st !== 'down' && !Z.ev.pass);
      if (Bs.shield) { g.save(); g.globalAlpha = 0.3 + 0.1 * Math.sin(t * 0.2); g.strokeStyle = '#ffe8a0'; g.lineWidth = 2; g.beginPath(); g.ellipse(Bs.x - cx, Bs.y + oy - 4, 26, 20, 0, 0, PI * 2); g.stroke(); g.restore(); }
      if (Z.ev.pass) { var pu = Math.min(1, (Z.sceneT - Z.ev.pass) / 50); glowOrb(g, Bs.x - cx + pu * 260, Bs.y + oy - 10 - Math.sin(pu * PI) * 70, 'rgba(122,243,255,0.9)', 1.6); }
    }
    // 二人の舟
    Z.wake.forEach(function (w) { if (w[2] <= 0) return; g.fillStyle = 'rgba(255,255,255,' + (w[2] / 20 * 0.5) + ')'; g.fillRect(w[0] - cx - 3, w[1] + oy - 5 - (20 - w[2]) * 0.3, 4, 1); g.fillRect(w[0] - cx - 3, w[1] + oy + 5 + (20 - w[2]) * 0.3, 4, 1); });
    if (Z.state !== 'over' || Z.overT < 40) hull(g, Z.x - cx - 1, Z.y + oy + 2 + Math.sin(t * 0.15) * 0.8, 46, 15, '#6e4a2a', '#a87a48', Z.spin ? Math.sin(Z.spin) * 0.5 : Z.vy * 0.08);
    // マンタの影（水の上）
    var M = Z.manta; g.fillStyle = 'rgba(0,20,30,0.22)'; g.beginPath(); g.ellipse(M.x - cx + 6, clamp(M.y + 46, T(M.x) + 6, B(M.x) - 6), 11, 5, 0, 0, PI * 2); g.fill();
  }

  // ================================================================ 人物（細かい解像度）
  var AOI_ATK = [1, 4, 3];
  function heroFrame(who, t, act) {
    var S = R.SPR[who], u;
    if (Z.state === 'over') return R.frame(who, 'down', Math.min(2, Z.overT >> 3));
    if (Z.hurtT > 0) return R.frame(who, 'hurt', 0);
    if (act && Z.atk > 0) { u = 1 - Z.atk / Z.atkLen; if (who === 'aoi') return R.frame(who, 'atk', AOI_ATK[Math.min(2, u * 3 | 0)]); var L = S.atk.length; return R.frame(who, 'atk', Math.min(L - 1, u * L | 0)); }
    if (act && Z.kz > 220) return R.frame(who, S.gem ? 'gem' : 'idle', ((260 - Z.kz) / 8 | 0));
    if (Z.state === 'goal') return R.frame(who, 'stance', (t >> 4) % 3);
    return R.frame(who, 'idle', ((t >> 4) + (act ? 0 : 2)) % 4);
  }
  function drawPeople(F, SCALE) {
    var cx = Z.cx, t = Z.t + Z.idleT, who = G.pl.who, ow = who === 'kurenai' ? 'aoi' : 'kurenai', bob = Math.sin(t * 0.15) * 0.8;
    F.save(); F.setTransform(SCALE, 0, 0, SCALE, 0, 0); F.imageSmoothingEnabled = false;
    // 運び手の小舟の兵
    Z.objs.forEach(function (o) { if (o.k !== 'boat') return; var sx = o.x - cx; if (sx < -30 || sx > W + 30) return; putK(F, kf('idle', (t >> 4) % 3), sx, o.y + 3, -1, '#3a6ab0', o.hitT > 6); lantern(F, sx - 9, o.y - 12); });
    // 隊長
    var B = Z.boss;
    if (B && !(Z.ev.kusu)) {
      var grp = B.st === 'sweep' ? 'senpu' : B.st === 'stag' ? 'hurtbig' : B.st === 'down' ? 'kneel' : B.st === 'decoy' ? 'guard' : B.st === 'bolts' ? 'taunt' : 'stance';
      var fi = B.st === 'sweep' ? (B.stT < 34 ? 0 : Math.min(3, (B.stT - 34) >> 3)) : B.st === 'down' ? 1 : (t >> 4) % 3;
      putK(F, kf(grp, fi), B.x - cx - 6, B.y + 4, -1, null, B.flash > 4);
      F.strokeStyle = '#3a2a1a'; F.lineWidth = 1; F.beginPath(); F.moveTo(B.x - cx - 10, B.y - 12); F.lineTo(B.x - cx - 22, B.y - 30); F.stroke(); lantern(F, B.x - cx - 22, B.y - 32, B.shield ? 'rgba(255,232,160,1)' : 'rgba(255,240,170,0.8)');
      if (B.st === 'stag') for (var i = 0; i < 3; i++) { var a = t * 0.1 + i * 2.1; F.fillStyle = '#fff4c0'; F.fillRect(B.x - cx - 6 + Math.cos(a) * 8, B.y - 34 + Math.sin(a) * 2, 1.5, 1.5); }
    }
    // 先を行く いかだ の隊長（遠くに小さく見える）
    if (Z.raftOn && !B && (Z.state === 'play' || Z.state === 'trans' || Z.state === 'talk')) putK(F, kf('stance', (t >> 4) % 3), Z.x + Z.gap - cx - 6, Z.raftY + 4, -1, null);
    // 囮の灯
    Z.orbs.forEach(function (o) {
      if (o.dead) return; var X = o.x - cx, Y = o.y;
      F.save(); F.globalCompositeOperation = 'lighter'; var gr = F.createRadialGradient(X, Y, 0, X, Y, 12); gr.addColorStop(0, 'rgba(255,255,230,0.95)'); gr.addColorStop(0.35, 'rgba(255,220,140,0.7)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); F.fillStyle = gr; F.beginPath(); F.arc(X, Y, 12, 0, PI * 2); F.fill(); F.restore();
      F.fillStyle = '#5a3a22'; F.fillRect(X - 4, Y + 3, 8, 2); F.fillStyle = '#fff8e0'; F.fillRect(X - 1.5, Y - 1.5, 3, 3);
    });
    // 二人（へさきに、いま動かしている方。ともに、もう一人）
    if (!(Z.state === 'over' && Z.overT >= 40)) {
      var blink = Z.inv > 0 && Z.hurtT <= 0 && Z.state !== 'over' && (Z.inv >> 2) % 2, X0 = Z.x - cx, Y0 = Z.y + 3 + bob;
      if (!blink) {
        if (R.SPR[ow]) R.drawFrame(F, heroFrame(ow, t, false), X0 - 8, Y0, 0.5, 1);
        if (Z.dashT > 0) { F.globalAlpha = 0.3; R.drawFrame(F, heroFrame(who, t, true), X0 - 2, Y0, 0.5, 1); F.globalAlpha = 1; }
        R.drawFrame(F, heroFrame(who, t, true), X0 + 6, Y0, 0.5, 1, Z.hurtT > 10 ? '#ffffff' : null);
      }
      if (Z.atk > 0) {
        var u = 1 - Z.atk / Z.atkLen, P = C.ST[who], sw = Z.atkN ? -1 : 1;
        F.strokeStyle = COL[who]; F.globalAlpha = Math.max(0, 1 - u * 0.9); F.lineWidth = who === 'kurenai' ? 3 : 2; F.beginPath();
        F.arc(X0 + 6, Y0 - 8, P.reach - 6, -sw * (P.arc - u * P.arc * 2), sw * (0.2 + u * P.arc), sw < 0); F.stroke(); F.strokeStyle = '#ffffff'; F.lineWidth = 1; F.stroke(); F.globalAlpha = 1;
      }
    }
    // 咲のマンタ（谷の上を飛ぶ）
    var M = Z.manta; manta(F, M.x - cx, M.y, t, 1); putSaki(F, M.x - cx - 1, M.y + 3, 1, t);
    if (Z.rescueT > 0) { F.strokeStyle = 'rgba(184,255,208,' + Math.min(1, Z.rescueT / 30) + ')'; F.lineWidth = 1.5; F.beginPath(); F.ellipse(Z.x - cx, Z.y, 24, 14, 0, 0, PI * 2); F.stroke(); }
    F.restore();
  }

  // ================================================================ 上の層（橋・弾・つぶ）
  function drawHigh() {
    var S = Z.S, cx = Z.cx, t = Z.t + Z.idleT, i;
    h.setTransform(1, 0, 0, 1, 0, 0); h.globalAlpha = 1; h.clearRect(0, 0, W, H); h.imageSmoothingEnabled = false;
    Z.bolts.forEach(function (b) { glowOrb(h, b.x - cx, b.y, '#fff4c0', 0.8); });
    Z.fx.forEach(function (p) { if (p.k) return; h.globalAlpha = Math.min(1, p.t / p.T * 1.5); h.fillStyle = p.c; h.fillRect(Math.round(p.x - cx), Math.round(p.y), p.s, p.s); });
    h.globalAlpha = 1;
    if (S.bridge) {      // 瀧見大橋（高い所のアーチ橋。上から見た帯と、水に落ちる影）
      var bx = S.bridge - cx;
      if (bx > -160 && bx < W + 60) {
        if (!AR.bridge) {
          var c = AR.bridge = mk(84, H), q = c.getContext('2d'), P = R.Paint;
          q.fillStyle = 'rgba(0,20,24,0.3)'; q.fillRect(52, 0, 30, H); q.fillStyle = 'rgba(0,20,24,0.16)'; for (i = 0; i < H; i += 26) q.fillRect(42, i, 40, 4);
          q.fillStyle = '#6a7078'; q.fillRect(0, 0, 4, H); q.fillRect(36, 0, 4, H); q.fillStyle = '#9aa2aa'; q.fillRect(0, 0, 1, H); q.fillRect(36, 0, 1, H); q.fillStyle = '#4e545c'; for (i = 0; i < H; i += 26) { q.fillRect(0, i, 40, 3); q.fillStyle = '#868e96'; q.fillRect(0, i, 40, 1); q.fillStyle = '#4e545c'; }      // アーチの骨組み
          q.drawImage(P.bake(30, H, ['#6e747c', '#7e848c', '#8e949c', '#a0a6ac'], function (X, Y) { return 0.5 + (P.vn(X, Y, 16, 32, 31) - 0.5) * 0.5 + (P.hash(X, Y, 32) - 0.5) * 0.5; }, 1), 5, 0);
          q.fillStyle = '#c8cdd2'; q.fillRect(5, 0, 4, H); q.fillRect(31, 0, 4, H); q.fillStyle = '#eef1f3'; q.fillRect(5, 0, 1, H); q.fillRect(34, 0, 1, H); q.fillStyle = '#8a9098'; q.fillRect(8, 0, 1, H); q.fillRect(31, 0, 1, H); for (i = 0; i < H; i += 9) { q.fillStyle = '#7a8088'; q.fillRect(5, i, 2, 2); q.fillRect(33, i, 2, 2); }      // 歩道と、らんかんの柱
          q.fillStyle = 'rgba(255,255,255,0.86)'; for (i = 4; i < H; i += 22) q.fillRect(19, i, 2, 10);
        }
        h.drawImage(AR.bridge, Math.round(bx - 5), 0);
      }
    }
    if (Z.sec === 0 && Z.x < 500) {      // 滝つぼを出た所: うしろに、滝のしぶき（右へ行くほど うすれる）
      var sw = clamp(240 - Z.x * 0.6, 0, 240), sp0 = clamp(0.6 - Z.x / 800, 0, 0.6), sg;
      if (sw > 2 && sp0 > 0.01) { sg = h.createLinearGradient(0, 0, sw, 0); sg.addColorStop(0, 'rgba(255,255,255,' + sp0 + ')'); sg.addColorStop(0.45, 'rgba(255,255,255,' + sp0 * 0.55 + ')'); sg.addColorStop(1, 'rgba(255,255,255,0)'); h.fillStyle = sg; h.fillRect(0, 0, sw, H); }
    }
    if (Z.white > 0) { h.fillStyle = 'rgba(255,255,255,' + Z.white + ')'; h.fillRect(0, 0, W, H); }
    if (Z.fade > 0) { h.fillStyle = 'rgba(4,3,12,' + Z.fade + ')'; h.fillRect(0, 0, W, H); }
  }
  function drawTexts(F, SCALE) {
    var U = R.UI, k = SCALE / 4, cx = Z.cx, S = Z.S;
    F.save(); F.setTransform(k, 0, 0, k, 0, 0);
    U.pops(F, Z.pops, function (q) { return [(q.x - cx) * 4, q.y * 4, q.big ? 40 : 30, q.c, q.t / 12]; });
    if (S.bridge && S.bridge - cx > -60 && S.bridge - cx < W + 40) U.T(F, '瀧見大橋', (S.bridge - cx + 15) * 4, 198 * 4, 30, '#ffffff', 'center', U.MIN || U.font, '#120a30', 6);
    Z.chutes.forEach(function (c) { var sx = c.x - cx; if (!c.done && sx > 150 && sx < W - 10) U.T(F, '▶', (sx - 12) * 4, (c.y + 3) * 4, 30, (Z.t >> 3) % 2 ? '#bff6ff' : '#ffffff', 'center', U.font, '#120a30', 5); });
    F.restore();
  }

  // ================================================================ 会話の場面（粗い画面に 1 枚で描く）
  // 滝つぼの場面: 広い断崖を、水が細いすじで伝い落ちる。下に、エメラルドグリーンの滝つぼ
  function fallsArt() {      // 動かない所（1 度だけ描く）。絵の中の高さは、画面より UP だけ下
    if (AR.falls) return AR.falls;
    var P = R.Paint, c = AR.falls = mk(W, H), q = c.getContext('2d'), i, k, x, y, w; q.imageSmoothingEnabled = false; q.translate(0, -52);
    q.drawImage(P.bake(W, 32, ['#86c0e8', '#a2d2f0', '#c2e4f6', '#e4f4fa'], function (X, Y) { return Y / 30 + (P.vn(X, Y, 64, 8, 3) - 0.5) * 0.24; }, 1), 0, 50);
    for (i = 0; i < 27; i++) q.drawImage(bush(46, 26, (i + 2) % 3, i % 4), i * 19 - 22, 56 + hash(i * 3) * 7 | 0);      // 崖の上の森
    q.drawImage(P.tex('rock', ['#22262a', '#343a3c', '#4a504e', '#646a64', '#828880', '#a6aa9e'], { seed: 111, cw: 256 / 9, ch: 256 / 6, crack: 1.3 }), 0, 0, 256, 104, 0, 78, 256, 104); q.drawImage(P.tex('rock', ['#22262a', '#343a3c', '#4a504e', '#646a64', '#828880', '#a6aa9e'], { seed: 111, cw: 256 / 9, ch: 256 / 6, crack: 1.3 }), 0, 0, 224, 104, 256, 78, 224, 104);      // 断崖
    for (y = 84; y < 178; y += 13) for (x = 0; x < W; x += 2) { k = y + Math.round((P.vn(x, y, 64, 64, 33) - 0.5) * 12); if (hash((x >> 3) + y) < 0.3) continue; q.fillStyle = 'rgba(12,16,20,0.3)'; q.fillRect(x, k + 1, 2, 2); q.fillStyle = 'rgba(210,216,200,0.18)'; q.fillRect(x, k, 2, 1); }      // 岩の段
    q.drawImage(P.bake(W, 104, ['#24441f', '#36602b', '#50803a', '#76a452'], function (X, Y) { var m = P.fbm(X, Y, 64, 32, 34) + (P.hash(X, Y, 35) - 0.5) * 0.08 - Math.max(0, 1 - Math.abs(X - 340) / 60) * 0.3; return m < 0.6 ? null : (m - 0.56) * 3.4; }, 1), 0, 78);
    var gr = q.createLinearGradient(0, 78, 0, 182); gr.addColorStop(0, 'rgba(4,14,20,0.5)'); gr.addColorStop(0.16, 'rgba(4,14,20,0.05)'); gr.addColorStop(0.7, 'rgba(4,14,20,0.12)'); gr.addColorStop(1, 'rgba(4,20,26,0.62)'); q.fillStyle = gr; q.fillRect(0, 78, W, 104);
    gr = q.createLinearGradient(0, 0, W, 0); gr.addColorStop(0, 'rgba(4,12,20,0.6)'); gr.addColorStop(0.24, 'rgba(4,12,20,0)'); gr.addColorStop(0.86, 'rgba(4,12,20,0)'); gr.addColorStop(1, 'rgba(4,12,20,0.5)'); q.fillStyle = gr; q.fillRect(0, 78, W, 104);
    for (i = 0; i < 24; i++) q.drawImage(bush(44, 24, i % 3, (i + 2) % 4), i * 22 - 24, 66 + hash(i * 5 + 3) * 6 | 0);      // 落ち口の手前の木
    for (i = 0; i < 20; i++) { x = hash(i * 19) * W; y = 96 + hash(i * 19 + 1) * 74; if (Math.abs(x - 340) < 40) continue; w = 12 + (i % 3) * 5; q.drawImage(bush(w, Math.round(w * 0.66), i % 3, i % 4), x - w / 2 | 0, y | 0); }      // 岩についた草
    for (i = 0; i < 44; i++) {      // 壁面を伝う細い水（伏流水）
      x = 14 + hash(i * 23) * (W - 28); y = 88 + hash(i * 23 + 1) * 34; k = Math.min(181, y + 50 + hash(i * 23 + 2) * 60); q.fillStyle = 'rgba(226,246,252,' + (0.3 + 0.3 * hash(i * 23 + 3)) + ')';
      for (var yy = y | 0; yy < k; yy++) if (hash(i * 97 + yy) < 0.86) q.fillRect((x + Math.sin(yy * 0.07 + i) * 2) | 0, yy, i % 5 === 0 ? 2 : 1, 1);
    }
    // 滝つぼ（エメラルドグリーン）: 落ち口に近いほど明るい
    q.drawImage(P.bake(W, 144, ['#0a4e50', '#0f6460', '#157c70', '#1e9a84', '#36b89a', '#6ad2b0', '#a8ead0'], function (X, Y) {
      var d = Math.sqrt(Math.pow((X - 340) / 150, 2) + Math.pow(Y / 46, 2)), t = 0.8 - Math.min(1.7, d) * 0.3 + (P.fbm(X, Y, 64, 16, 36) - 0.5) * 0.44 + Math.sin((Y + (P.vn(X, Y, 32, 32, 37) - 0.5) * 18) * 0.7) * 0.04; if (Y < 10) t -= (10 - Y) * 0.05 * (Math.abs(X - 340) < 46 ? 0 : 1); return clamp(t, 0, 1);
    }, 1), 0, 178);
    for (i = 0; i < 34; i++) { x = hash(i * 29 + 1) * W; if (Math.abs(x - 340) < 34) continue; w = 10 + (hash(i * 7) * 4 | 0) * 4; q.fillStyle = 'rgba(220,255,245,0.5)'; q.fillRect(x - w * 0.7 | 0, 184, w * 1.4 | 0, 1); q.drawImage(stone(w, Math.round(w * 0.8), i % 5, i % 3 > 0), x - w / 2 | 0, 176 - (hash(i * 11) * 4 | 0)); }      // 岸の岩
    var shore = P.tex('rock', ROCKG, { seed: 102, cw: 32, ch: 256 / 11, crack: 1.4 });      // 手前の岩場（左は展望所の下、右は画面のすみ）
    [[[0, 250], [30, 244], [196, 250], [222, 258], [236, 272], [262, 284], [270, 324], [0, 324]], [[W, 246], [446, 250], [424, 262], [392, 268], [372, 284], [352, 324], [W, 324]]].forEach(function (L) { function shp(o) { return function (z) { z.translate(0, -230); z.beginPath(); L.forEach(function (p, n) { if (n) z.lineTo(p[0], p[1] + o); else z.moveTo(p[0], p[1] + o); }); z.fill(); }; } P.inShape(q, P.tex('sand', ['#5cc0a4', '#a8ead0', '#e8fff6'], { seed: 7, amp: 0.2, wl: 256 / 64 }), W, 94, shp(-2), 4, 0, 230); P.inShape(q, shore, W, 94, shp(2), 3, 0, 230); });
    q.globalCompositeOperation = 'source-atop'; q.drawImage(P.bake(W, 80, MOSSG, function (X, Y) { if (X > 210 && X < 390) return null; var m = P.fbm(X, Y, 32, 32, 39) + (P.hash(X, Y, 6) - 0.5) * 0.06; return m < 0.6 || Y < 8 ? null : (m - 0.54) * 3; }, 1), 0, 250); q.globalCompositeOperation = 'source-over';
    [[12, 258, 34, 0], [206, 262, 26, 1], [238, 282, 20, 2], [408, 268, 30, 3], [452, 252, 40, 4], [380, 288, 22, 1]].forEach(function (e) { q.drawImage(stone(e[2], Math.round(e[2] * 0.8), e[3], true), e[0] - e[2] / 2, e[1] - e[2] * 0.5); });
    // 展望所（板ばり）
    q.drawImage(P.bake(152, 34, ['#4a3826', '#64503a', '#7e684c', '#988062', '#b49c7a'], function (X, Y) { var p = Math.floor(X / 9); return X % 9 === 0 ? 0 : 0.45 + (hash(p + 3) - 0.5) * 0.3 + (P.vn(X, Y, 4, 32, 38) - 0.5) * 0.5; }, 1), 33, 240);
    q.fillStyle = '#d2bc96'; q.fillRect(33, 240, 152, 1); q.fillStyle = '#3a2a1c'; q.fillRect(33, 252, 152, 2); q.fillStyle = 'rgba(10,16,20,0.4)'; q.fillRect(33, 254, 152, 20);
    for (i = 0; i < 8; i++) { q.fillStyle = '#4a3826'; q.fillRect(35 + i * 21, 225, 3, 16); q.fillStyle = '#9a8264'; q.fillRect(35 + i * 21, 225, 1, 16); } q.fillStyle = '#6a543c'; q.fillRect(33, 226, 152, 2); q.fillRect(33, 233, 152, 2); q.fillStyle = '#b89e7a'; q.fillRect(33, 226, 152, 1); q.fillRect(33, 233, 152, 1);
    return c;
  }
  function pour(x, X, Y, w, hh, t) {      // 落ちる水: 白いすじの絵を、下へ流す
    if (!AR.pour) { var P = R.Paint; AR.pour = P.bake(64, 256, ['#8cc6cc', '#b4dee0', '#d8f0f0', '#ffffff'], function (a, b) { return 0.35 + (P.vn(a, b, 4, 64, 41) - 0.5) * 0.9 + (P.vn(a, b, 16, 32, 42) - 0.5) * 0.6 + 0.2; }, 1); }
    var o = 255 - (t * 3 | 0) % 256, k = Math.min(hh, 256 - o); x.drawImage(AR.pour, 0, o, w, k, X, Y, w, k); if (k < hh) x.drawImage(AR.pour, 0, 0, w, hh - k, X, Y + k, w, hh - k);
  }
  function sceneFalls(F, SCALE) {
    var t = Z.sceneT, i, x, y, UP = 52;      // 会話の枠が下を隠すので、絵を上へずらす（人物が枠の上に見えるように）
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.imageSmoothingEnabled = false; g.drawImage(fallsArt(), 0, 0); g.translate(0, -UP);
    // 本流（右寄りの、太い流れ。上がせまく、下で広がる）
    g.fillStyle = 'rgba(6,20,26,0.4)'; g.fillRect(314, 82, 52, 98); g.save(); g.beginPath(); g.moveTo(326, 80); g.lineTo(356, 80); g.lineTo(358, 112); g.lineTo(364, 128); g.lineTo(368, 182); g.lineTo(312, 182); g.lineTo(316, 124); g.lineTo(324, 108); g.closePath(); g.clip(); pour(g, 308, 80, 64, 104, t); g.restore();
    for (i = 0; i < 26; i++) { x = 312 + hash(i * 5) * 56; y = 100 + (t * (1.8 + hash(i) * 1.4) + hash(i * 9) * 82) % 82; g.fillStyle = 'rgba(255,255,255,' + (0.35 + 0.4 * hash(i * 5 + 1)) + ')'; g.fillRect(x | 0, y | 0, 1, 3 + (i % 3) * 2); }
    for (i = 0; i < 44; i += 2) { x = 14 + hash(i * 23) * (W - 28); y = 90 + (t * 1.4 + hash(i * 23 + 1) * 90) % 90; g.fillStyle = 'rgba(255,255,255,0.7)'; g.fillRect((x + Math.sin(y * 0.07 + i) * 2) | 0, y | 0, 1, 4); }      // 細い水の、流れる光
    for (i = 0; i < 34; i++) { g.fillStyle = 'rgba(220,255,245,' + (0.24 + 0.24 * Math.sin(t * 0.05 + i)) + ')'; g.fillRect((hash(i * 7) * W + Math.sin(t * 0.02 + i) * 5) | 0, 190 + hash(i * 7 + 1) * 60 | 0, 6 + (i % 3) * 5, 1); }
    for (i = 0; i < 4; i++) { var ru0 = ((t * 0.5 + i * 22) % 88) / 88; g.strokeStyle = 'rgba(226,255,246,' + 0.4 * (1 - ru0) + ')'; g.lineWidth = 1; g.beginPath(); g.ellipse(340, 184, 30 + ru0 * 90, 5 + ru0 * 17, 0, 0, PI); g.stroke(); }      // 広がる波
    for (i = 0; i < 40; i++) { x = 340 + (hash(i + (t >> 2) * 3) - 0.5) * 78; y = 184 - hash(i * 3 + (t >> 2)) * 10 * (1 - Math.abs(x - 340) / 44); g.fillStyle = i % 3 ? 'rgba(255,255,255,0.8)' : 'rgba(255,255,255,0.4)'; g.fillRect(x | 0, y | 0, i % 3 ? 3 : 5, 2); }      // 落ち口のしぶき
    if (!AR.mist) { var q = (AR.mist = mk(180, 60)).getContext('2d'), gm = q.createRadialGradient(90, 30, 4, 90, 30, 80); gm.addColorStop(0, 'rgba(255,255,255,0.5)'); gm.addColorStop(1, 'rgba(255,255,255,0)'); q.scale(1, 0.4); q.translate(0, 45); q.fillStyle = gm; q.fillRect(0, -60, 180, 180); }
    g.drawImage(AR.mist, 250, 148 + Math.sin(t * 0.03) * 2); g.globalAlpha = 0.7; g.drawImage(AR.mist, 268 + Math.sin(t * 0.017) * 8, 138); g.globalAlpha = 1;
    // 小舟（岸に残された舟）
    hull(g, 236, 250, 46, 15, '#6e4a2a', '#a87a48', -0.05);
    // 隊長の いかだ（合図 raft で、流れ出す）
    var ru = Z.ev.raft ? Math.min(1, (t - Z.ev.raft) / 150) : 0;
    if (ru < 1) { g.globalAlpha = 1 - ru * ru; raft(g, 392 + ru * 120, 222 + ru * 30, t, true); g.globalAlpha = 1; }
    F.setTransform(1, 0, 0, 1, 0, 0); F.imageSmoothingEnabled = false; F.drawImage(cv, 0, 0, W * SCALE, H * SCALE);
    F.save(); F.setTransform(SCALE, 0, 0, SCALE, 0, -UP * SCALE); F.imageSmoothingEnabled = false;
    if (ru < 1) { F.globalAlpha = 1 - ru * ru; putK(F, kf('stance', (t >> 4) % 3), 386 + ru * 120, 226 + ru * 30, -1, null); lantern(F, 372 + ru * 120, 196 + ru * 30); F.globalAlpha = 1; }
    R.drawFrame(F, R.frame('kurenai', 'idle', (t >> 4) % 4), 92, 240, 0.5, 1); R.drawFrame(F, R.frame('aoi', 'idle', ((t >> 4) + 2) % 4), 114, 240, 0.5, 1);
    if (Z.ev.manta) { var mu = Math.min(1, (t - Z.ev.manta) / 70), e = mu * mu * (3 - 2 * mu), mx = -30 + e * 190, my = 80 + e * 118 + Math.sin(t * 0.06) * 3; manta(F, mx, my, t, 1.5); putSaki(F, mx - 1, my + 3, 1, t); }
    if (Z.ev.glow) { var gu = Math.min(1, (t - Z.ev.glow) / 30); F.save(); F.globalCompositeOperation = 'lighter'; var gr2 = F.createRadialGradient(104, 224, 0, 104, 224, 26); gr2.addColorStop(0, 'rgba(160,245,255,' + 0.8 * gu + ')'); gr2.addColorStop(1, 'rgba(0,0,0,0)'); F.fillStyle = gr2; F.beginPath(); F.arc(104, 224, 26, 0, PI * 2); F.fill(); F.restore(); }
    F.restore();
  }
  // 大クスの場面: 川の岸に立つ、大きなクスノキ。うしろに橋、遠くに湾
  function kusuArt() {      // 動かない所（1 度だけ描く）: far = 空・山・湾、near = 向こう岸から手前まで
    if (AR.kusu) return AR.kusu;
    var P = R.Paint, o = AR.kusu = { far: mk(W, H), near: mk(W, H) }, q = o.far.getContext('2d'), i, x, y, w, k, gr; q.imageSmoothingEnabled = false; q.translate(0, -48);
    q.drawImage(P.bake(W, 72, ['#6caee4', '#8cc2ec', '#b0d8f2', '#d4ecf6', '#f0f6ee'], function (X, Y) { return Y / 72 + (P.vn(X, Y, 128, 8, 3) - 0.5) * 0.2; }, 1), 0, 48);
    [[276, 60, 66, 9], [384, 54, 84, 11], [326, 80, 44, 7], [446, 82, 40, 6]].forEach(function (c, n) { q.drawImage(P.cloud(c[2], c[3], '#c8dcec', '#ffffff', n + 3, 0.2), c[0], c[1]); });
    function ridge(x0, base, amp, seed, c1, c2) { for (x = x0; x < W; x++) { var h1 = amp * (P.vn(x, 0, 64, 64, seed) * 0.7 + P.vn(x, 0, 16, 16, seed + 1) * 0.3); q.fillStyle = c1; q.fillRect(x, base - h1 | 0, 1, h1 + 1 | 0); if (P.vn(x, 0, 8, 8, seed + 2) > 0.5) { q.fillStyle = c2; q.fillRect(x, base - h1 + 2 | 0, 1, h1 * 0.5 | 0); } } }
    ridge(210, 118, 40, 51, '#9ab6ca', '#a8c2d4'); ridge(230, 118, 24, 55, '#7c9cb4', '#8aaabf');      // 湾の向こうの山なみ
    q.drawImage(P.bake(W, 16, ['#4e92b8', '#66a6c6', '#84bcd2', '#aed6e2'], function (X, Y) { return 0.4 + (P.vn(X, Y, 32, 4, 57) - 0.5) * 1.1; }, 1), 0, 117);      // 湾
    q = o.near.getContext('2d'); q.imageSmoothingEnabled = false; q.translate(0, -48);
    P.inShape(q, P.tex('grass', ['#2c5a2a', '#3a6c32', '#4c823c', '#649a48', '#86b65a', '#aed27c'], { seed: 12, h: 5 }), W, 48, function (z) { z.fillRect(0, 6, W, 42); }, 3, 0, 122);      // 向こう岸と土手
    for (i = 0; i < 34; i++) { w = 26 + (hash(i * 3) * 3 | 0) * 6; q.drawImage(bush(w, Math.round(w * 0.6), i % 3, i % 4), i * 15 - 14, 124 + hash(i) * 8 - w * 0.3 | 0); }
    farm(q, 236, 136, 1); farm(q, 442, 132, 2);
    q.drawImage(P.bake(W, 156, ['#155a74', '#1b6c86', '#24829a', '#3298aa', '#4cb0b8', '#78c8c6'], function (X, Y) { return 0.82 - Math.min(0.5, Y / 90 * 0.5) + (P.fbm(X, Y, 64, 16, 58) - 0.5) * 0.6 - (Y < 5 ? 0.3 : 0); }, 1), 0, 166);
    for (i = 0; i < 40; i++) { w = 8 + (hash(i * 5) * 3 | 0) * 3; q.drawImage(stone(w, Math.round(w * 0.8), i % 5, false), hash(i * 9) * W | 0, 161 + hash(i * 11) * 4 | 0); }
    // 橋（コンクリートのけた橋。形は私の解釈）
    for (i = 0; i < 5; i++) { x = 290 + i * 44; q.fillStyle = '#767c84'; q.fillRect(x, 150, 9, 22); q.fillStyle = '#a4aab0'; q.fillRect(x, 150, 3, 22); q.fillStyle = '#565c64'; q.fillRect(x - 2, 150, 13, 2); q.fillStyle = 'rgba(8,40,56,0.4)'; q.fillRect(x - 1, 172, 11, 12); q.fillStyle = 'rgba(230,250,255,0.6)'; q.fillRect(x - 3, 172, 15, 1); }
    q.drawImage(P.bake(222, 8, ['#8a9098', '#9aa0a8', '#aeb4ba', '#c4c9ce'], function (X, Y) { return Y < 1 ? 1 : Y > 6 ? 0 : 0.55 + (P.vn(X, Y, 16, 8, 59) - 0.5) * 0.7; }, 1), 260, 142); q.fillStyle = 'rgba(8,40,56,0.35)'; q.fillRect(262, 150, 220, 2);
    for (i = 0; i < 37; i++) { q.fillStyle = '#d8dde0'; q.fillRect(262 + i * 6, 137, 1, 5); } q.fillStyle = '#eef1f2'; q.fillRect(260, 136, 222, 1);
    // 手前の岸
    P.inShape(q, P.tex('sand', ['#5e5240', '#746650'], { seed: 23 }), 320, 90, function (z) { z.beginPath(); z.moveTo(0, 60); z.lineTo(288, 54); z.lineTo(306, 74); z.lineTo(0, 88); z.fill(); }, 3, 0, 176);
    P.inShape(q, P.tex('sand', SANDG, { seed: 24, amp: 0.12 }), 320, 90, function (z) { z.beginPath(); z.moveTo(0, 50); z.lineTo(284, 48); z.lineTo(300, 70); z.lineTo(0, 82); z.fill(); }, 3, 0, 176);
    P.inShape(q, P.tex('grass', ['#2c5a2a', '#3a6c32', '#4c823c', '#649a48', '#86b65a', '#aed27c'], { seed: 12, h: 5, flower: ['#ffffff', '#ffe070'], fn: 60 }), 320, 100, function (z) { z.beginPath(); z.moveTo(0, 10); z.lineTo(250, 22); z.lineTo(288, 64); z.lineTo(0, 72); z.fill(); }, 4, 0, 168);
    // 大クス: 根・幹・枝・こんもりした葉
    gr = q.createRadialGradient(140, 226, 10, 140, 226, 110); gr.addColorStop(0, 'rgba(0,26,12,0.6)'); gr.addColorStop(1, 'rgba(0,26,12,0)'); q.save(); q.translate(0, 226 * 0.8); q.scale(1, 0.2); q.fillStyle = gr; q.fillRect(20, 100, 240, 260); q.restore();
    var bark = P.bake(256, 256, ['#22170f', '#34251a', '#483526', '#5e4734', '#7a6048', '#9a7e60'], function (X, Y) { return 0.44 + (P.vn(X, Y, 8, 64, 61) - 0.5) * 0.9 + (P.vn(X, Y, 4, 32, 62) - 0.5) * 0.4 - (((X % 64) - 32) / 64) * 0.1; }, 1);
    P.inShape(q, bark, 280, 110, function (z) {
      z.beginPath(); z.moveTo(96, 106); z.quadraticCurveTo(116, 92, 114, 60); z.quadraticCurveTo(112, 44, 106, 30); z.lineTo(174, 30); z.quadraticCurveTo(166, 46, 166, 62); z.quadraticCurveTo(166, 94, 190, 106); z.quadraticCurveTo(168, 102, 158, 105); z.quadraticCurveTo(146, 98, 134, 106); z.quadraticCurveTo(116, 100, 96, 106); z.fill();
      z.lineCap = 'round'; z.lineWidth = 11; [[120, 40, 62, 4], [140, 40, 140, 0], [160, 40, 220, 6]].forEach(function (b) { z.beginPath(); z.moveTo(b[0], b[1]); z.quadraticCurveTo((b[0] + b[2]) / 2, b[1] - 8, b[2], b[3]); z.stroke(); });
    }, 1.4, 0, 120);
    q.fillStyle = 'rgba(12,8,6,0.4)'; q.fillRect(154, 150, 10, 72); for (i = 0; i < 7; i++) { q.fillStyle = 'rgba(12,8,6,0.45)'; q.fillRect(118 + i * 6, 156 + hash(i * 3) * 16 | 0, 1, 40 + hash(i * 5) * 22 | 0); }      // 幹のかげと、深いしわ
    for (k = 0; k < 3; k++) for (i = 0; i < [30, 26, 16][k]; i++) {      // 葉: 暗い奥 → 明るい手前（左上から光）
      var a = hash(i * 11 + k * 401) * PI * 2, rr = Math.sqrt(hash(i * 11 + 1 + k * 401)), px = 140 + Math.cos(a) * rr * (112 - k * 16) - k * 8, py = 98 + Math.sin(a) * rr * (42 - k * 8) - k * 7; w = 58 - k * 8;
      q.drawImage(bush(w, 38 - k * 6, k === 0 ? 0 : k === 1 ? 2 : 1, i % 4), px - w / 2 | 0, py - 19 | 0);
    }
    for (i = 0; i < 30; i++) { q.fillStyle = 'rgba(226,246,170,0.5)'; q.fillRect(40 + hash(i * 3) * 200 | 0, 222 + hash(i * 5) * 14 | 0, 4 + (i % 3) * 3, 1); }      // こもれび
    // 木のまわりの低い柵と、立て札（確かめていない飾りは描かない）
    for (i = 0; i < 8; i++) { q.fillStyle = '#5a4630'; q.fillRect(98 + i * 12, 222, 3, 9); q.fillStyle = '#b89e7a'; q.fillRect(98 + i * 12, 222, 1, 9); } q.fillStyle = '#7a6248'; q.fillRect(96, 224, 90, 2); q.fillStyle = '#c8ae88'; q.fillRect(96, 224, 90, 1);
    q.fillStyle = 'rgba(10,30,14,0.4)'; q.fillRect(204, 220, 14, 2); q.fillStyle = '#5a3a22'; q.fillRect(208, 204, 3, 17); q.fillStyle = '#7a5838'; q.fillRect(197, 194, 25, 15); q.fillStyle = '#d2b48a'; q.fillRect(198, 195, 23, 13); q.fillStyle = '#5a4028'; for (i = 0; i < 3; i++) q.fillRect(201, 198 + i * 3, 17 - i * 3, 1);
    for (i = 0; i < 14; i++) tuft(q, hash(i * 17) * 250 | 0, 236 + hash(i * 13) * 6 | 0, 6, '#4c8a3c', '#a8d070', 4);
    for (i = 0; i < 9; i++) { w = 9 + (i % 3) * 4; q.drawImage(stone(w, Math.round(w * 0.8), i % 5, false), 20 + i * 31 + hash(i) * 10 | 0, 244 - i | 0); }
    return o;
  }
  function sceneKusu(F, SCALE) {
    var t = Z.sceneT, i, UP = 48, A = kusuArt();
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.imageSmoothingEnabled = false; g.drawImage(A.far, 0, 0); g.translate(0, -UP);
    var su = Z.ev.kusu ? (t - Z.ev.kusu) : 0; g.fillStyle = '#2a2430'; g.fillRect(360 + su * 0.05, 118 - su * 0.004, 18, 3); g.fillRect(366 + su * 0.05, 113 - su * 0.004, 6, 5); g.fillRect(369 + su * 0.05, 109 - su * 0.004, 1, 4); g.fillStyle = 'rgba(240,250,255,0.7)'; g.fillRect(356 + su * 0.05, 121 - su * 0.004, 24, 1);      // 北へ行く帝国の船
    g.drawImage(A.near, 0, UP);
    for (i = 0; i < 34; i++) { g.fillStyle = 'rgba(220,250,255,' + (0.24 + 0.2 * Math.sin(t * 0.05 + i)) + ')'; var wx = (hash(i * 7) * W + t * 0.2) % W | 0, wy = 172 + hash(i * 7 + 1) * 96 | 0; if (wx > 300 || wy < 178) g.fillRect(wx, wy, 6 + i % 3 * 3, 1); }
    for (i = 0; i < 5; i++) { var lf = (t * 0.35 + i * 41) % 150; g.fillStyle = i % 2 ? '#a8cc62' : '#5a9244'; g.fillRect(70 + i * 34 + Math.sin(lf * 0.07 + i) * 9 | 0, 100 + lf * 0.9 | 0, 2, 1); }      // 散る葉
    hull(g, 304, 252, 46, 15, '#6e4a2a', '#a87a48', 0.03);
    manta(g, 368, 232 + Math.sin(t * 0.05) * 2, t, 1.6);
    F.setTransform(1, 0, 0, 1, 0, 0); F.imageSmoothingEnabled = false; F.drawImage(cv, 0, 0, W * SCALE, H * SCALE);
    F.save(); F.setTransform(SCALE, 0, 0, SCALE, 0, -UP * SCALE); F.imageSmoothingEnabled = false;
    R.drawFrame(F, R.frame('kurenai', 'idle', (t >> 4) % 4), 222, 240, 0.5, -1); R.drawFrame(F, R.frame('aoi', 'idle', ((t >> 4) + 2) % 4), 244, 242, 0.5, -1); putSaki(F, 266, 242, -1, t);
    if (Z.ev.bottle) { var gu = Math.min(1, (t - Z.ev.bottle) / 30); F.save(); F.globalCompositeOperation = 'lighter'; var gr2 = F.createRadialGradient(234, 224, 0, 234, 224, 34); gr2.addColorStop(0, 'rgba(160,245,255,' + 0.85 * gu + ')'); gr2.addColorStop(1, 'rgba(0,0,0,0)'); F.fillStyle = gr2; F.beginPath(); F.arc(234, 224, 34, 0, PI * 2); F.fill(); F.restore(); }
    if (Z.fade > 0) { F.fillStyle = 'rgba(4,3,12,' + Z.fade + ')'; F.fillRect(0, -100, W, H + 200); }
    F.restore();
  }

  // ================================================================ HUD（1920x1080）
  function bar(g2, x, y, w, hh, v, c1, c2) {
    g2.fillStyle = 'rgba(10,6,30,0.75)'; g2.fillRect(x - 3, y - 3, w + 6, hh + 6);
    var gr = g2.createLinearGradient(x, 0, x + w, 0); gr.addColorStop(0, c1); gr.addColorStop(1, c2 || c1); g2.fillStyle = gr; g2.fillRect(x, y, Math.round(w * clamp(v, 0, 1)), hh);
    g2.strokeStyle = 'rgba(255,255,255,0.8)'; g2.lineWidth = 2; g2.strokeRect(x - 1, y - 1, w + 2, hh + 2);
  }
  function star(g2, x, y, r) { g2.beginPath(); for (var i = 0; i < 10; i++) { var a = -PI / 2 + i * PI / 5, rr = i % 2 ? r * 0.45 : r; if (i) g2.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); else g2.moveTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } g2.closePath(); g2.fill(); }
  function bottle(g2, X, Y, v, t, n) {      // 星砂の小びん（第1話と同じ形）
    g2.save(); g2.translate(X, Y);
    if (v > 0.02) { g2.globalCompositeOperation = 'lighter'; var gr = g2.createRadialGradient(0, 10, 0, 0, 10, 120); gr.addColorStop(0, 'rgba(150,240,255,' + (0.55 * v) + ')'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g2.fillStyle = gr; g2.beginPath(); g2.arc(0, 10, 120, 0, PI * 2); g2.fill(); g2.globalCompositeOperation = 'source-over'; }
    g2.fillStyle = '#8a6a44'; g2.fillRect(-14, -70, 28, 16); g2.fillStyle = '#b08a5a'; g2.fillRect(-14, -70, 28, 4);
    g2.fillStyle = 'rgba(200,240,255,0.22)'; g2.strokeStyle = 'rgba(230,250,255,0.9)'; g2.lineWidth = 4;
    g2.beginPath(); g2.moveTo(-12, -54); g2.lineTo(-12, -38); g2.quadraticCurveTo(-46, -26, -46, 10); g2.quadraticCurveTo(-46, 56, 0, 58); g2.quadraticCurveTo(46, 56, 46, 10); g2.quadraticCurveTo(46, -26, 12, -38); g2.lineTo(12, -54); g2.closePath(); g2.fill(); g2.stroke();
    g2.save(); g2.clip(); g2.fillStyle = '#e8dcc0'; g2.fillRect(-50, 18, 100, 44);
    for (var i = 0; i < 70; i++) { var sx = -40 + hash(i * 3) * 80, sy = 20 + hash(i * 3 + 1) * 36, tw = Math.sin(t * 0.12 + i * 1.7) * 0.5 + 0.5; g2.fillStyle = 'rgba(' + (v > 0.05 && tw * v > 0.25 ? '191,246,255' : '255,250,230') + ',' + (0.4 + 0.6 * tw * Math.max(0.15, v)) + ')'; star(g2, sx, sy, 2.5 + (v > 0.5 ? tw * 1.5 : 0)); }
    if (v > 0.05) { g2.globalCompositeOperation = 'lighter'; g2.fillStyle = 'rgba(122,243,255,' + (0.35 * v) + ')'; g2.fillRect(-50, -40, 100, 100); g2.globalCompositeOperation = 'source-over'; }
    g2.restore(); g2.fillStyle = 'rgba(255,255,255,0.5)'; g2.fillRect(-32, -16, 5, 30); g2.restore();
    for (var k = 0; k < C.KZMAX; k++) { g2.fillStyle = k < n ? '#bff6ff' : 'rgba(255,255,255,0.18)'; star(g2, X - 40 + k * 40, Y + 86, 9); }
  }
  var BTX = 1772, BTY = 880;
  function sakiFace(g2, x, y, w, hh) {
    var D = window.REBELL_SAKI; g2.fillStyle = '#103a6a'; g2.fillRect(x, y, w, hh);
    if (sakiPic && sakiPic.complete && sakiPic.naturalWidth) { g2.drawImage(sakiPic, x, y + (hh - w * 60 / 88) / 2, w, w * 60 / 88); return; }
    if (!D || !sakiImg || !sakiImg.complete || !D.frames || !D.frames.idle) return;
    var f = D.frames.idle[0], sw = Math.min(f[2], 40), sh2 = sw * hh / w; g2.save(); g2.imageSmoothingEnabled = false; g2.drawImage(sakiImg, f[0] + (f[2] - sw) / 2, f[1] + 1, sw, sh2, x, y, w, hh); g2.restore();
  }
  function hud(g2) {
    var U = R.UI, p = G.pl, t = Z.t + Z.idleT, S = Z.S;
    if (G.state === 'talk') { if (Z.ev.glow || Z.ev.bottle) bottle(g2, BTX, BTY, Z.bottle.v, t, Z.kzN); return; }
    // 左上: 二人の顔と、舟の傷み
    g2.fillStyle = 'rgba(18,10,48,0.7)'; g2.fillRect(16, 10, 560, 112); g2.strokeStyle = COL[p.who]; g2.lineWidth = 3; g2.strokeRect(16, 10, 560, 112);
    ['kurenai', 'aoi'].forEach(function (k, n) {
      var on = p.who === k; g2.globalAlpha = on ? 1 : 0.5;
      if (U.drawFace) U.drawFace(g2, k, Z.hp < 30 ? 'damage' : 'normal', 'hud', 28 + n * 76, 22, 66, 46);
      g2.strokeStyle = on ? COL[k] : 'rgba(255,255,255,0.3)'; g2.lineWidth = on ? 3 : 1; g2.strokeRect(28 + n * 76, 22, 66, 46); g2.globalAlpha = 1;
    });
    U.T(g2, (p.who === 'kurenai' ? '紅　大鎌で一刀・岩をくだく' : '蒼　かじが速い・すばやい剣'), 190, 50, 24, COL[p.who], 'left', U.font, '#120a30', 4);
    bar(g2, 32, 84, 270, 18, Z.hp / C.HPMAX, Z.hp < 30 ? '#ff4a5e' : '#5aff8a', Z.hp < 30 ? '#ff9a6a' : '#b8ffd0');
    U.T(g2, '舟 ' + Math.ceil(Z.hp), 314, 102, 22, '#ffffff', 'left', U.font, '#120a30', 4);
    U.T(g2, Z.saved ? 'マンタの助け ―' : 'マンタの助け ●', 566, 102, 18, Z.saved ? '#8a86a8' : '#b8ffd0', 'right', U.font, '#120a30', 4);
    // 右上: 区間・進み・荷との間
    g2.fillStyle = 'rgba(18,10,48,0.7)'; g2.fillRect(1300, 10, 606, 112); g2.strokeStyle = '#bff6ff'; g2.lineWidth = 2; g2.strokeRect(1300, 10, 606, 112);
    U.T(g2, S.name, 1320, 52, 32, '#bff6ff', 'left', U.MIN || U.font, '#120a30', 5);
    U.T(g2, '光のしずく ' + Z.drop, 1890, 52, 24, '#bff6ff', 'right', U.font, '#120a30', 4);
    if (Z.boss) U.T(g2, 'こいで近づいて斬る／囮の灯は小びんで', 1320, 96, 24, '#ffe8a0', 'left', U.font, '#120a30', 4);
    else {
      var pr = clamp(Z.x / S.len, 0, 1), gp = clamp((Z.x + Z.gap) / S.len, 0, 1.05);
      g2.fillStyle = 'rgba(255,255,255,0.25)'; g2.fillRect(1320, 86, 400, 8); g2.fillStyle = '#5aff8a'; g2.fillRect(1320, 86, 400 * pr, 8);
      g2.fillStyle = '#ffffff'; g2.fillRect(1320 + 400 * pr - 3, 78, 6, 24); if (gp <= 1) { g2.fillStyle = '#ffd890'; g2.fillRect(1320 + 400 * gp - 3, 78, 6, 24); }
      var far = Z.gap > 820; U.T(g2, '荷まで ' + Math.round(Z.gap / 5) + ' m', 1890, 100, 24, far ? ((t >> 3) % 2 ? '#ff5a6a' : '#ffffff') : Z.gap < 380 ? '#b8ffd0' : '#ffffff', 'right', U.font, '#120a30', 4);
    }
    // 右下: 星砂の小びん
    bottle(g2, BTX, BTY, Z.bottle.v, t, Z.kzN);
    U.T(g2, '星砂の小びん', BTX, BTY + 128, 22, '#bff6ff', 'center', U.font, '#120a30', 4);
    Z.fx.forEach(function (q) {
      if (q.k !== 'fly') return; var u = 1 - q.t / q.T, e = u * u * (3 - 2 * u), x0 = q.x * 4, y0 = q.y * 4, mx = (x0 + BTX) / 2, my = Math.min(y0, BTY) - 200;
      var X = (1 - e) * (1 - e) * x0 + 2 * (1 - e) * e * mx + e * e * BTX, Y = (1 - e) * (1 - e) * y0 + 2 * (1 - e) * e * my + e * e * (BTY + 10);
      g2.save(); g2.globalCompositeOperation = 'lighter'; var gr = g2.createRadialGradient(X, Y, 0, X, Y, 22); gr.addColorStop(0, 'rgba(255,255,255,0.95)'); gr.addColorStop(0.4, 'rgba(122,243,255,0.6)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g2.fillStyle = gr; g2.beginPath(); g2.arc(X, Y, 22, 0, PI * 2); g2.fill(); g2.restore();
    });
    // 左下: 操作（はじめだけ）
    if (Z.tipT > 0 && !Z.boss && !Z.paused && !Z.banner) U.keys(g2, { x: 16, y: 1056, up: true, w: 500, rows: KEYS, lh: 38, c: '#bff6ff', kc: '#bff6ff', a: Math.min(1, Z.tipT / 40), t: 0 });
    // 隊長の体力
    var B = Z.boss;
    if (B && B.st !== 'enter' && Z.state !== 'talk') {
      g2.fillStyle = 'rgba(18,10,48,0.75)'; g2.fillRect(420, 970, 1000, 60);
      U.T(g2, '運び手の隊長', 440, 1010, 28, '#ffd890', 'left', U.MIN || U.font, '#120a30', 5); bar(g2, 640, 988, 760, 22, B.hp / B.max, '#ffb04a', '#ffe8a0');
      if (B.shield) U.T(g2, '光の幕', 1020, 1000, 22, '#120a30', 'center', U.font, '#ffe8a0', 4);
    }
    if (Z.banner) U.ribbon(g2, Z.banner);
    if (Z.speech && !Z.paused) {
      var Sp = Z.speech;
      U.say(g2, { x: 540, y: 840, w: 1040, nm: NM[Sp.who], c: COL[Sp.who], text: Sp.text, a: Math.min(1, Sp.t / 12), face: function (g3, x, y, w, h) { if (Sp.who === 'hakobi') { if (R.SataDraw) R.SataDraw.face(g3, x, y, w, h, 'normal', t); } else if (Sp.who === 'saki') sakiFace(g3, x, y, w, h); else if (U.drawFace) U.drawFace(g3, Sp.who, 'normal', 'hud', x, y, w, h); } });
    }
    if (Z.state === 'over' && Z.lost) U.T(g2, '荷を、見うしなった……', 960, 520, 56, '#ff9ab0', 'center', U.MIN || U.font, '#120a30', 8);
    if (Z.paused) U.pause(g2, { rows: KEYS });
  }

  R.OgawaDraw = {
    setup: setup,
    draw: function (F, SCALE) {
      setup(); Z = R.Ogawa.core.z(); if (!Z || !Z.S) return;
      F.setTransform(1, 0, 0, 1, 0, 0); F.globalAlpha = 1; F.globalCompositeOperation = 'source-over'; F.imageSmoothingEnabled = false;
      if (Z.scene === 'falls' && Z.state === 'ready') { sceneFalls(F, SCALE); return; }
      if (Z.scene === 'kusu') { sceneKusu(F, SCALE); return; }
      drawRiver();
      F.drawImage(cv, 0, 0, W * SCALE, H * SCALE);
      drawPeople(F, SCALE);
      drawHigh();
      F.setTransform(1, 0, 0, 1, 0, 0); F.imageSmoothingEnabled = false; F.drawImage(cvHi, 0, 0, W * SCALE, H * SCALE);
      drawTexts(F, SCALE);
    },
    hud: function (g2) { Z = R.Ogawa.core.z(); if (Z && Z.S) hud(g2); }
  };
})();

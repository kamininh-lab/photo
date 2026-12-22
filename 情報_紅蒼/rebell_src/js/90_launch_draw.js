// 第5章 第5話（内之浦）の絵: R.UchinouraDraw。動きは 90_launch.js（R.Uchinoura）。
//   背景は 480x270 の粗い画面に描いて広げる。人物はドット絵を 1 倍（紅・蒼・兵）で、野間舌卿は少し大きく。HUD は 1920x1080。
//   背景・帝国の打ち上げ筒・マンタ・霧・波は、すべてコードで描く（新しい画像ファイルは使わない）。
//   名所はユーザーが選んだ「内之浦宇宙空間観測所」だけ。出典で確かめたことだけを形にした（細部の形・色・配置は私の解釈で、写しではない）:
//   ・太平洋に面した山の、山腹を削った台地に施設が並ぶ（JAXA 宇宙科学研究所・肝付町）／ 大きなパラボラアンテナ（34m パラボラアンテナ。ISAS の施設の案内）。
//   ・帝国の打ち上げ筒・発射台・見張り・飛空艇は作り話。実在のロケットや建物の形は写していない。施設の中に入る場面は、実際の決まり（建屋には入れない）とはちがう物語の中のこと。
//   ・会話の顔の帯が画面の上 4 割をおおうので、話に出る物（アンテナ・打ち上げ筒・紅い月・光のすじ）は y 112 より下に描く。
//   2026-12-20 の手直し（依頼「ステージ５のクオリティを上げてください。」。ユーザーが選んだのは 見せ方と演出・打撃の手ごたえ・敵の見た目と技・舞台と場面 の 4 つ。形と数は私の解釈）:
//   ・カメラ: 二人の間合いで寄る（90_launch.js の view()。最大 1.55 倍）。背景は 遠景（空・月・沖の海）・中景（山・アンテナ・町・発射台）・近景（床）の 3 枚に分け、
//     寄るほど奥がずれる（奥行き）。会話の場面は寄らない（いままでと同じ絵）。
//   ・必殺技・紅蒼交錯・野間舌卿の出力解放のカットイン（画面を暗くして、顔の帯）、勝負の前の「VS」の画面、K.O. で倒れた方へ寄る。
//   ・当たりの光（白い芯と放射のすじ・斬ったすじ・衝撃の輪）、ガードの六角の光、土ぼこり、止まっている間の小きざみなゆれ、点火試験の炎の柱、兵長の地走り。
//   ・兵の色: 鎧は黒っぽい鋼のまま、布と光だけを隊の色（帝国兵 = 青、兵長 = 金）にする（色相を回す）。
//   ・背景の動き: 波のきらめき・漁船・カモメ・雲・旗・湯気・灯り・投光器・見物の兵の影・最後の 30 秒の赤い警報。打ち上げの煙・炎・光のすじ。
//   ・休んでいる子・ひなた・マンタは、戦いの場のはしに立たせない（援護と交代のときだけ、画面の外から入ってくる）。
(function () {
  'use strict';
  var R = window.REBELL, G = R.game, I = R.input, clamp = R.clamp || function (v, a, b) { return v < a ? a : v > b ? b : v; };
  var PI = Math.PI, W = 480, H = 270;
  var C = null, BG = {}, IMG = {}, FACE = {}, NPIC = {}, Zr = null;
  var COL = { kurenai: '#ff4fb0', aoi: '#37e6ff', hinata: '#ffd84a', saki: '#7ad8ff', noma: '#ff8ad0', kado: '#b88aff', heisi: '#9ab8ff', heichou: '#ffc070' };
  var NM = { kurenai: '紅', aoi: '蒼', hinata: 'ひなた', saki: '咲', noma: '野間舌卿' };
  function mk(w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
  function hash(n) { n = (n | 0) * 374761393; n = (n ^ (n >>> 13)) * 1274126177; n = n ^ (n >>> 16); return ((n >>> 0) % 10007) / 10007; }
  function load(src) { if (!src) return null; var im = new Image(); im.src = src; return im; }
  function ready(im) { return !!(im && im.complete && im.naturalWidth); }
  function setup() {
    if (C) return; C = R.Uchinoura.core;
    var HB = window.REBELL_HIBI, SK = window.REBELL_SAKI, KD = window.REBELL_KADO, NO = window.REBELL_NOMA;
    if (HB) { IMG.hinata = load(HB.img); if (HB.pics) { FACE.hinata = load(HB.pics.grin || HB.pics.smile); } }
    if (SK) { IMG.saki = load(SK.img); if (SK.pics) { FACE.saki = load(SK.pics.normal); } }
    if (KD && KD.battle) IMG.kado = load(KD.battle.img);
    if (NO && NO.pics) ['shout', 'attack', 'laugh', 'glare'].forEach(function (k) { NPIC[k] = load(NO.pics[k]); });      // VS とカットインの野間舌卿（会話の顔と同じ絵）
  }

  // ================================================================ 背景の部品（粗い画面）
  // 2026-12-22: 山の木・海・町・床を描きこんだ（質感は 61_paint.js）。どの層も 1 度だけ描き、あとは貼るだけ（重さは前と同じ）
  var WOOD = { day: ['#122c1d', '#1b3f28', '#285632', '#3a6e3e', '#548c4e', '#82b268'], noon: ['#15321b', '#204823', '#31622d', '#467c39', '#649a49', '#98c268'], far: ['#33594e', '#3f6a5a', '#4d7b68', '#5f8d77', '#77a189', '#9abca2'], dusk: ['#120e22', '#1b152f', '#271f3e', '#362a4e', '#4c3960', '#7a5474'], night: ['#07050d', '#0c0917', '#120e21', '#1a142c', '#261c38', '#3c2b48'] };
  function stars(x, n, y1, seed, dim) { for (var i = 0; i < n; i++) { var a = hash(i * 13 + seed), b = hash(i * 31 + seed * 7), X = (a * W) | 0, Y = (b * y1) | 0; x.fillStyle = (i % 5 ? 'rgba(255,255,255,' : i % 10 ? 'rgba(170,200,255,' : 'rgba(255,200,180,') + ((dim || 0.5) + hash(i + seed) * 0.4) + ')'; x.fillRect(X, Y, 1, 1); if (i % 17 === 0) { x.fillRect(X - 1, Y, 3, 1); x.fillRect(X, Y - 1, 1, 3); } } }
  function skyArt(x, cols, y1) { x.drawImage(R.Paint.bake(W, y1, cols, function (X, Y) { return Y / y1 + (R.Paint.vn(X, Y, 128, 16, 3) - 0.5) * 0.07; }, 1), 0, 0); }
  function sunArt(x, cx, cy, r, disc, halo) { [[2.6, 0.14], [1.9, 0.2], [1.4, 0.3]].forEach(function (k) { x.globalAlpha = k[1]; x.fillStyle = halo; for (var y = -Math.round(r * k[0]); y < 0; y++) { var w = Math.floor(Math.sqrt(r * r * k[0] * k[0] - y * y)); x.fillRect(cx - w, cy + y, w * 2, 1); } }); x.globalAlpha = 1; x.fillStyle = disc; for (var y2 = -r; y2 < 0; y2++) { var w2 = Math.floor(Math.sqrt(r * r - y2 * y2)); x.fillRect(cx - w2, cy + y2, w2 * 2, 1); } }
  // 海: cols = 暗い → 明るい。lx = 光の道の中心（無ければ null）
  function seaArt(x, y0, y1, cols, lx, lc) {
    var P = R.Paint, h = y1 - y0, i, y; x.drawImage(P.bake(W, h, cols, function (X, Y) { return 0.62 - Y / h * 0.34 + (P.vn(X, Y, 32, 4, 5) - 0.5) * 0.5 + (P.vn(X, Y, 16, 2, 6) - 0.5) * 0.24 - (Y < 1 ? 0.3 : 0); }, 1), 0, y0);
    if (lx !== null && lx !== undefined) for (y = 1; y < h; y++) for (i = 0; i < 4; i++) { var w = 5 + y * 0.7, X0 = lx + (hash(y * 7 + i * 31) - 0.5) * w * 2; x.fillStyle = lc; x.globalAlpha = 0.7 * (1 - Math.abs(X0 - lx) / (w * 1.2)); x.fillRect(X0 | 0, y0 + y, 2 + (hash(y + i) * 5 | 0), 1); } x.globalAlpha = 1;
  }
  // 山：x0〜x1 に、てっぺん top の山（左右で高さのちがう、急な斜面）
  function mount(x, x0, x1, top, peakX) { x.beginPath(); x.moveTo(x0, H); x.lineTo(x0, top + 70); x.quadraticCurveTo(peakX - 40, top + 6, peakX, top); x.quadraticCurveTo(peakX + 50, top + 4, x1, top + 64); x.lineTo(x1, H); x.closePath(); x.fill(); }
  // 山すそ: 山のはし（X, Y）から、（x1, y1）まで なだらかに下ろす（mount と ridge は、はしが まっすぐ下へ切れるので、見える所には これを足す）
  function foot(x, X, Y, x1, y1) { x.beginPath(); x.moveTo(X, Y); x.quadraticCurveTo(X + (x1 - X) * 0.42, Y + (y1 - Y) * 0.36, x1, y1); x.lineTo(X, y1); x.closePath(); x.fill(); }
  function ridge(x, base, amp, seed, x0, x1) { x.beginPath(); x.moveTo(x0, H); for (var i = x0; i <= x1; i += 6) x.lineTo(i, base - amp * (0.5 + 0.5 * Math.sin(i * 0.021 + seed) * Math.cos(i * 0.013 + seed * 2)) - hash(i + seed * 97) * 3); x.lineTo(x1, H); x.closePath(); x.fill(); }
  // 木におおわれた山: 形（draw が白で塗る）に葉を敷き、谷のかげと、尾根の光を足す。side = 光の来る向き（-1 左 / 1 右）
  function wood(x, pal, draw, seed, side, dark) {
    var P = R.Paint, c = P.inShape(null, P.tex('leaf', pal, { seed: 1, r: 5, n: 1500 }), W, H, draw, 4), q = c.getContext('2d'); q.globalCompositeOperation = 'source-atop';
    function fold(X, Y) { return P.vn(X - Y * 0.55 * side + 768, Y, 64, 256, seed) * 0.6 + P.vn(X - Y * 0.4 * side + 768, Y, 32, 64, seed + 1) * 0.4 + (P.hash(X >> 1, Y >> 1, seed) - 0.5) * 0.1; }
    q.globalAlpha = 0.5; q.drawImage(P.bake(W, H, [pal[0]], function (X, Y) { return fold(X, Y) < 0.44 ? 0 : null; }, 0), 0, 0); q.globalAlpha = 0.24; q.drawImage(P.bake(W, H, [pal[5]], function (X, Y) { return fold(X, Y) > 0.6 ? 0 : null; }, 0), 0, 0); q.globalAlpha = 1;
    if (dark) { var gr = q.createLinearGradient(0, dark[0], 0, dark[1]); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, dark[2]); q.fillStyle = gr; q.fillRect(0, 0, W, H); }
    x.drawImage(c, 0, 0);
  }
  // 山腹を削った台地: うしろの切り通し・平らな段・手前の、ます目の土どめ・柵。物は y の線の上に立つ
  function terrace(x, x0, x1, y, o) {
    var P = R.Paint, w = x1 - x0, i; o = o || { cut: ['#6e604e', '#8c7c64', '#aa997c', '#c8b896'], flat: '#9aa38c', lit: '#c8d0b4', wall: ['#7e8078', '#989a90', '#b4b6aa', '#d2d4c8'] };
    x.drawImage(P.bake(w, 17, o.cut, function (X, Y) { var e = 3 + P.vn(X, 0, 32, 32, y) * 8 + Math.max(0, 9 - X) + Math.max(0, X - w + 9); return Y < e ? null : 0.46 + (P.vn(X, Y, 8, 4, y + 1) - 0.5) * 0.9 + (Y < e + 1.4 ? 0.36 : 0) - (Y > 14 ? 0.16 : 0); }, 1), x0, y - 17);
    x.fillStyle = o.flat; x.fillRect(x0 - 2, y, w + 4, 3); x.fillStyle = o.lit; x.fillRect(x0 - 2, y, w + 4, 1);
    x.drawImage(P.bake(w + 4, 11, o.wall, function (X, Y) { if (Y > 10 - Math.max(0, 7 - X) - Math.max(0, X - w + 3)) return null; return (X + Y) % 9 === 0 || Y % 5 === 4 ? 0.95 : 0.2 + (P.vn(X, Y, 8, 8, y + 2) - 0.5) * 0.5 - Y * 0.02; }, 0.8), x0 - 2, y + 3);
    x.globalAlpha = 0.6; x.fillStyle = o.lit; x.fillRect(x0, y - 3, w, 1); for (i = x0; i < x1; i += 4) x.fillRect(i, y - 3, 1, 3); x.globalAlpha = 1;
  }
  // 白い建物（窓の列・ひさし・屋上の箱）
  function block(x, X, Y, w, h, o) {
    o = o || { wall: '#ece8de', shade: '#c4c2bc', roof: '#ffffff', win: '#5e7ea6', glow: '#8fb0d2' }; x.fillStyle = 'rgba(10,20,20,0.3)'; x.fillRect(X + 2, Y - 1, w + 3, 2); x.fillStyle = o.wall; x.fillRect(X, Y - h, w, h); x.fillStyle = o.shade; x.fillRect(X + w - 3, Y - h, 3, h); x.fillRect(X, Y - 1, w, 1); x.fillStyle = o.roof; x.fillRect(X - 1, Y - h, w + 2, 1);
    for (var j = Y - h + 3; j < Y - 2; j += 4) for (var i = X + 2; i < X + w - 4; i += 4) { x.fillStyle = hash(i * 7 + j) < 0.4 ? o.glow : o.win; x.fillRect(i, j, 2, 2); }
    x.fillStyle = o.shade; x.fillRect(X + (w >> 2), Y - h - 3, Math.max(3, w >> 2), 3); x.fillStyle = o.roof; x.fillRect(X + (w >> 2), Y - h - 3, Math.max(3, w >> 2), 1);
  }
  // 大きなパラボラアンテナ（皿を斜め上へ向けた形。私の解釈の形）
  function dish(x, cx, by, s, dim) {
    var w = Math.ceil(40 * s), h = Math.ceil(40 * s), c = mk(w, h), q = c.getContext('2d'), i, C = dim ? ['#4c4560', '#7e7592', '#a89eb8', '#d6cce0', '#5a5270'] : ['#5e646e', '#98a0aa', '#c4cad2', '#f6f8fa', '#7a828e']; q.translate(w / 2, h);
    q.fillStyle = C[1]; q.fillRect(-9 * s, -4 * s, 18 * s, 4 * s); q.fillStyle = C[2]; q.fillRect(-9 * s, -4 * s, 18 * s, Math.max(1, s * 0.8)); q.fillStyle = C[0]; q.fillRect(-6 * s, -2.6 * s, 2 * s, 1.4 * s); q.fillRect(3 * s, -2.6 * s, 2 * s, 1.4 * s);
    q.fillStyle = C[1]; q.beginPath(); q.moveTo(-4 * s, -4 * s); q.lineTo(-2.4 * s, -13 * s); q.lineTo(2.4 * s, -13 * s); q.lineTo(4 * s, -4 * s); q.fill(); q.fillStyle = C[2]; q.fillRect(-2.4 * s, -13 * s, 1.6 * s, 9 * s); q.fillStyle = C[0]; q.fillRect(1.4 * s, -13 * s, 1.4 * s, 9 * s); q.fillRect(-4 * s, -14 * s, 8 * s, 2 * s);
    q.translate(0, -15 * s); q.rotate(-0.55);
    q.fillStyle = C[4]; q.beginPath(); q.ellipse(0, 0.6 * s, 13.6 * s, 6.4 * s, 0, 0, PI); q.fill();      // 皿のうら
    q.strokeStyle = C[0]; q.lineWidth = Math.max(0.8, s * 0.5); for (i = -4; i <= 4; i++) { q.beginPath(); q.moveTo(i * 3 * s, 0.6 * s); q.lineTo(i * 0.9 * s, 6 * s); q.stroke(); }
    q.fillStyle = C[2]; q.beginPath(); q.ellipse(0, 0, 13.6 * s, 4.4 * s, 0, 0, PI * 2); q.fill(); q.fillStyle = C[3]; q.beginPath(); q.ellipse(0, -0.3 * s, 13 * s, 3.8 * s, 0, 0, PI * 2); q.fill(); q.fillStyle = C[2]; q.beginPath(); q.ellipse(1.6 * s, 0.5 * s, 9 * s, 2.5 * s, 0, 0, PI * 2); q.fill(); q.fillStyle = C[1]; q.beginPath(); q.ellipse(2.6 * s, 0.9 * s, 5 * s, 1.4 * s, 0, 0, PI * 2); q.fill();
    q.strokeStyle = C[1]; q.lineWidth = Math.max(1, s * 0.7); q.beginPath(); q.moveTo(-9 * s, 0); q.lineTo(0, -11 * s); q.lineTo(9 * s, 0); q.moveTo(0, 2 * s); q.lineTo(0, -11 * s); q.stroke(); q.fillStyle = C[3]; q.fillRect(-1.6 * s, -12.4 * s, 3.2 * s, 2.2 * s);
    q.setTransform(1, 0, 0, 1, 0, 0); var im = q.getImageData(0, 0, w, h), d = im.data; for (i = 3; i < d.length; i += 4) d[i] = d[i] > 110 ? 255 : 0; q.putImageData(im, 0, 0);
    x.drawImage(c, Math.round(cx - w / 2), Math.round(by - h));
  }
  // 港町の家（かわら屋根・窓）。n で色と形が変わる
  function house(x, X, Y, w, h, n) {
    var RF = [['#38404e', '#525c6e', '#788699'], ['#6a342a', '#8e4c3c', '#b87058'], ['#2c4868', '#42658a', '#6c8eb2'], ['#4c4a44', '#6c6a62', '#908e84']][n % 4], WL = [['#ece2cc', '#c4b698'], ['#d8dce0', '#acb4be'], ['#e8d2b4', '#bea080']][n % 3], rh = Math.max(3, h * 0.5 | 0), i; x.fillStyle = WL[0]; x.fillRect(X, Y - h, w, h); x.fillStyle = WL[1]; x.fillRect(X + w - 3, Y - h, 3, h); x.fillRect(X, Y - h, w, 1);
    for (i = X + 2; i < X + w - 4; i += 5) { x.fillStyle = '#48607e'; x.fillRect(i, Y - h + 3, 3, 3); x.fillStyle = '#a8c8e4'; x.fillRect(i, Y - h + 3, 1, 1); } if (h > 8) { x.fillStyle = '#5a4030'; x.fillRect(X + 2 + n % 3 * 2, Y - 4, 3, 4); }
    for (i = 0; i < rh; i++) { var in0 = Math.round(i * (n % 2 ? 0.9 : 0.35)); x.fillStyle = i === rh - 1 ? RF[2] : (i + X) % 2 ? RF[1] : RF[0]; x.fillRect(X - 1 + in0, Y - h - i, w + 2 - in0 * 2, 1); }
  }
  function pline(x, x0, y0, x1, y1, col) { var n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) || 1; x.fillStyle = col; for (var i = 0; i <= n; i++) x.fillRect(Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), 1, 1); }
  // 帝国の打ち上げ台（足場の塔。作り話）。灯りは動く絵（gantryLights）で
  function gantry(x, cx, by, h, big) {
    var y, L = big ? '#6e4c64' : '#6a465c', M = '#47304a', D = '#2a1b30'; x.fillStyle = 'rgba(20,8,24,0.7)'; x.fillRect(cx + 16, by - h, 10, h);
    for (y = by - h; y < by; y += 9) { pline(x, cx + 17, y, cx + 24, y + 8, M); pline(x, cx + 24, y, cx + 17, y + 8, M); x.fillStyle = L; x.fillRect(cx + 15, y, 12, 1); }
    x.fillStyle = L; x.fillRect(cx + 15, by - h, 2, h); x.fillStyle = M; x.fillRect(cx + 17, by - h, 1, h); x.fillStyle = D; x.fillRect(cx + 25, by - h, 2, h);
    for (y = by - 8; y > by - h + 8; y -= 18) { x.fillStyle = M; x.fillRect(cx + 3, y, 13, 3); x.fillStyle = L; x.fillRect(cx + 3, y, 13, 1); x.fillStyle = '#d8a840'; x.fillRect(cx + 3, y + 1, 2, 1); pline(x, cx + 8, y + 3, cx + 15, y + 9, M); x.fillStyle = L; x.fillRect(cx + 27, y, 5, 1); x.fillRect(cx + 31, y - 3, 1, 4); }      // 腕と、裏の足場
    x.fillStyle = D; x.fillRect(cx - 25, by - h * 0.55, 8, h * 0.55); x.fillStyle = L; x.fillRect(cx - 25, by - h * 0.55, 1, h * 0.55); x.fillRect(cx - 26, by - h * 0.55, 10, 1); for (y = by - h * 0.55 + 6; y < by; y += 8) { x.fillStyle = M; x.fillRect(cx - 24, y, 6, 1); }      // 燃料の柱
    pline(x, cx - 17, by - h * 0.5, cx - 6, by - h * 0.4, M); pline(x, cx + 20, by - h, cx + 44, by, 'rgba(110,76,100,0.5)'); pline(x, cx + 16, by - h, cx - 40, by, 'rgba(110,76,100,0.35)');
    x.fillStyle = D; x.fillRect(cx - 38, by - 7, 76, 7); x.fillStyle = L; x.fillRect(cx - 38, by - 7, 76, 1); x.fillStyle = M; for (y = cx - 36; y < cx + 36; y += 6) x.fillRect(y, by - 5, 4, 4); x.fillStyle = D; x.fillRect(cx - 46, by - 3, 92, 3); x.fillStyle = L; x.fillRect(cx - 46, by - 3, 92, 1);
    x.fillStyle = '#8a1428'; x.fillRect(cx + 17, by - h + 3, 8, 13); x.fillStyle = '#b82a40'; x.fillRect(cx + 17, by - h + 3, 2, 13); x.fillStyle = '#e0b040'; x.fillRect(cx + 20, by - h + 6, 2, 3); x.fillRect(cx + 19, by - h + 10, 4, 1);
  }
  // 床: cols = 暗い → 明るい。line = 目地（奥の一点へ集まる線）の間かく
  function floorArt(x, y0, cols, line, joint, seed) {
    var P = R.Paint, h = H - y0, k, y; x.drawImage(P.bake(W, h, cols, function (X, Y) { var m = P.vn(X, Y * 2, 64, 32, seed), t = 0.6 - Y / h * 0.24 + (m - 0.5) * 0.34 + (P.hash(X, Y, seed + 1) - 0.5) * 0.3; return Y < 1 ? 1 : Y < 3 ? 0.86 : m > 0.76 ? t - 0.16 : t; }, 1), 0, y0);
    if (line) { x.globalAlpha = 0.5; for (k = -14; k <= 14; k++) { var X0 = 240 + k * line, X1 = 240 + k * line * 1.9; pline(x, X0, y0 + 3, X1, H, joint); } [0.16, 0.42, 0.82].forEach(function (u) { x.fillStyle = joint; x.fillRect(0, y0 + 3 + (h - 3) * u | 0, W, 1); }); x.globalAlpha = 1; }
    for (k = 0; k < 9; k++) { var cx = hash(k * 17 + seed) * W, cy = y0 + 6 + hash(k * 19 + seed) * (h - 12); for (y = 0; y < 16; y++) { cx += (hash(k * 31 + y + seed) - 0.4) * 4; cy += (hash(k * 37 + y + seed) - 0.5) * 2; x.fillStyle = 'rgba(0,0,0,0.22)'; x.fillRect(cx | 0, cy | 0, 2, 1); } }      // ひび
  }
  function shrub(x, X, Y, w, h, pal, n) { x.drawImage(R.Paint.bush(w, h, pal, n), Math.round(X - w / 2), Math.round(Y - h * 0.86)); }

  // ================================================================ 背景（遠景 far・中景 mid・近景 near の 3 枚。寄ると、奥ほどゆっくりずれる）
  var FAC = { far: 0.2, mid: 0.55, near: 1 };
  var LAYERS = {
    // 朝の内之浦の港。東の海から日がのぼる。左の山の山腹に、削った台地とアンテナ（観測所を外から見た姿）。手前は岸壁
    minato: {
      far: function (x) {
        skyArt(x, ['#5a8fd8', '#7eaae2', '#a4c5ec', '#cadcee', '#f0e2cc', '#fcdcaa'], 150); sunArt(x, 330, 147, 12, '#fff6d8', '#ffe6a8');
        seaArt(x, 146, 216, ['#274a80', '#345f98', '#4777b0', '#6493c6', '#90b6da', '#c8dcec'], 330, '#fff0cc'); x.fillStyle = '#274a80'; x.fillRect(0, 214, W, H - 214);
      },
      mid: function (x) {
        wood(x, WOOD.far, function (q) { mount(q, 380, W, 92, 450); foot(q, 381, 161, 352, 186); }, 21, 1);
        wood(x, WOOD.day, function (q) { mount(q, 0, 250, 54, 92); foot(q, 249, 117, 372, 186); }, 23, 1);      // 山すそは、町の うしろまで下ろす
        terrace(x, 70, 130, 100); block(x, 76, 100, 20, 9); block(x, 112, 100, 10, 6);
        wood(x, WOOD.day.map(function (c) { return R.Paint.mix(c, '#0c2a20', 0.16); }), function (q) { ridge(q, 156, 14, 2.1, 0, 240); foot(q, 239, 140, 306, 186); }, 27, 1);
        terrace(x, 46, 112, 120); terrace(x, 120, 178, 136); block(x, 52, 120, 24, 9); block(x, 130, 136, 22, 9); block(x, 156, 136, 12, 7); dish(x, 100, 120, 1.05);
        var i, n; for (i = 0; i < 30; i++) { n = i * 3 + 1; house(x, 2 + i * 16 + (hash(n) * 6 | 0), 171 + (hash(n + 1) * 3 | 0), 11 + (hash(n + 2) * 5 | 0), 7 + (hash(n + 3) * 3 | 0), i * 5 + 2); if (i % 4 === 1) shrub(x, 10 + i * 16, 174, 16, 11, WOOD.day, i); }
        for (i = 0; i < 22; i++) { n = i * 7 + 90; house(x, 4 + i * 22 + (hash(n) * 7 | 0), 179, 15 + (hash(n + 2) * 6 | 0), 9 + (hash(n + 3) * 4 | 0), i * 3 + 1); if (i % 5 === 3) shrub(x, 22 * i, 180, 18, 12, WOOD.noon, i); }
        for (i = 0; i < 9; i++) { x.fillStyle = '#4a4238'; x.fillRect(24 + i * 54, 156, 1, 24); x.fillRect(21 + i * 54, 159, 7, 1); } for (i = 0; i < 8; i++) for (n = 0; n < 54; n += 2) { x.fillStyle = 'rgba(50,44,40,0.6)'; x.fillRect(24 + i * 54 + n, 160 + Math.round(Math.sin(n / 54 * PI) * 3), 2, 1); }      // 電柱と電線
        x.drawImage(R.Paint.bake(W, 6, ['#4c5866', '#667484', '#8896a4', '#aeb8c2'], function (X, Y) { return Y < 1 ? 1 : X % 30 < 1 ? 0 : 0.6 - Y * 0.1 + (R.Paint.vn(X, Y, 8, 4, 31) - 0.5) * 0.5; }, 1), 0, 178); for (i = 0; i < 16; i++) { x.fillStyle = '#20242c'; x.fillRect(14 + i * 30, 180, 4, 4); }      // 向こうの岸壁と、古タイヤ
        seaArt(x, 184, 224, ['#16305a', '#1e4070', '#2a5488', '#3c6ca0', '#5a8aba', '#9cc0de'], null); x.fillStyle = '#16305a'; x.fillRect(0, 222, W, H - 222);
        for (i = 0; i < 60; i++) { x.fillStyle = ['rgba(236,226,204,0.3)', 'rgba(142,76,60,0.3)', 'rgba(20,36,60,0.4)'][i % 3]; x.fillRect(hash(i * 9) * W | 0, 185 + (hash(i * 5) * 9 | 0), 4 + (hash(i) * 9 | 0), 1); }      // 町のうつりこみ
      },
      near: function (x) {
        floorArt(x, 222, ['#5e6066', '#74767c', '#8a8c90', '#a0a2a6', '#c0c2c4'], 34, '#4e5056', 41); var i;
        for (i = 0; i < W; i += 12) { x.fillStyle = '#e0b030'; x.fillRect(i, 223, 6, 2); x.fillStyle = '#2c2c34'; x.fillRect(i + 6, 223, 6, 2); }      // 岸壁のふち（しま模様）
        [40, 200, 380].forEach(function (b) { x.fillStyle = 'rgba(0,0,0,0.3)'; x.fillRect(b - 1, 233, 14, 2); x.fillStyle = '#2c2e34'; x.fillRect(b, 227, 10, 7); x.fillRect(b - 2, 225, 14, 3); x.fillStyle = '#5e626c'; x.fillRect(b - 2, 225, 14, 1); x.fillRect(b + 1, 228, 2, 5); });      // 舟をつなぐ柱
        [[8, 0], [444, 1]].forEach(function (b) { x.fillStyle = 'rgba(0,0,0,0.3)'; x.fillRect(b[0], 235, 30, 2); [[0, 226, '#2c6cae', '#5294d2'], [15, 226, '#d8a024', '#f0c456'], [7, 217, '#2c6cae', '#5294d2']].forEach(function (k) { x.fillStyle = k[2]; x.fillRect(b[0] + k[0], k[1], 14, 9); x.fillStyle = k[3]; x.fillRect(b[0] + k[0], k[1], 14, 2); x.fillStyle = 'rgba(0,0,0,0.3)'; x.fillRect(b[0] + k[0] + 3, k[1] + 4, 8, 2); }); });      // 魚の箱
        for (i = 0; i < 26; i++) { x.fillStyle = i % 2 ? '#c8b48a' : '#8e7c58'; x.fillRect(250 + Math.cos(i * 0.5) * (7 - i * 0.1) | 0, 230 + Math.sin(i * 0.5) * 2.4 | 0, 2, 1); }      // 巻いたロープ
      }
    },
    // 昼の坂道。左は山腹の切り通しと台地、右の下に内之浦湾。アンテナが近い
    saka: {
      far: function (x) {
        skyArt(x, ['#3a78d2', '#5690de', '#7cabe8', '#a4c8f2', '#cce2f8', '#e8f2f8'], 156);
        seaArt(x, 150, 206, ['#1e4c8c', '#2a60a4', '#3a78bc', '#5494d0', '#7eb4e2', '#c0def2'], null); x.fillStyle = '#1e4c8c'; x.fillRect(0, 200, W, H - 200);
      },
      mid: function (x) {
        wood(x, WOOD.noon, function (q) { mount(q, 0, 300, 40, 120); q.beginPath(); q.moveTo(299, 104); q.quadraticCurveTo(328, 146, 380, 206); q.lineTo(299, 206); q.closePath(); q.fill(); }, 33, 1);      // 山すそ（湾へ下る）
        terrace(x, 60, 180, 104); block(x, 90, 104, 28, 10); block(x, 146, 104, 14, 7); terrace(x, 20, 140, 132); block(x, 40, 132, 34, 13); block(x, 82, 132, 16, 8);
        for (var i = 0; i < 40; i++) { x.fillStyle = '#c4beae'; x.fillRect(142 + i * 1.2 | 0, 122 + i * 0.7 | 0, 2, 2); x.fillStyle = '#8e8878'; x.fillRect(142 + i * 1.2 | 0, 124 + i * 0.7 | 0, 2, 1); }      // 台地をつなぐ坂道
        terrace(x, 150, 270, 150); block(x, 170, 150, 30, 12); dish(x, 226, 150, 1.7);
        wood(x, WOOD.day, function (q) { q.beginPath(); q.moveTo(296, 212); q.quadraticCurveTo(360, 166, 480, 168); q.lineTo(480, 214); q.lineTo(296, 214); q.closePath(); q.fill(); }, 37, -1);
        for (i = 0; i < 17; i++) house(x, 306 + i * 11, 200 - (i % 3) - Math.max(0, 6 - i) * 1.4 | 0, 9 + i % 3, 6 + i % 2 * 2, i * 3 + 1); for (i = 0; i < 6; i++) shrub(x, 316 + i * 30, 204, 18, 11, WOOD.noon, i + 2);
      },
      near: function (x) {
        var i, k; for (i = 0; i < 26; i++) shrub(x, i * 20 - 6 + hash(i) * 8, 206, 20 + (i % 3) * 5, 13 + (i % 2) * 3, i % 2 ? WOOD.noon : WOOD.day, i % 4 + 1);
        for (i = 0; i < 120; i++) { x.fillStyle = i % 2 ? '#649a49' : '#98c268'; x.fillRect(hash(i * 7) * W | 0, 199 + hash(i * 3) * 4 | 0, 1, 5); if (i % 9 === 0) { x.fillStyle = i % 2 ? '#ffffff' : '#ffe070'; x.fillRect(hash(i * 7) * W | 0, 198, 2, 2); } }
        floorArt(x, 204, ['#46494e', '#54575c', '#64676c', '#767a7e', '#9a9ea0'], 0, '', 43);
        x.fillStyle = 'rgba(0,0,0,0.26)'; x.fillRect(0, 217, W, 3); for (k = 0; k < W; k += 28) { x.fillStyle = '#8e969e'; x.fillRect(k, 204, 3, 14); x.fillStyle = '#eef2f4'; x.fillRect(k, 204, 1, 14); }
        [[205, 0], [212, 1]].forEach(function (b) { x.fillStyle = '#f2f5f6'; x.fillRect(0, b[0], W, 1); x.fillStyle = '#d2d8dc'; x.fillRect(0, b[0] + 1, W, 2); x.fillStyle = '#98a2aa'; x.fillRect(0, b[0] + 3, W, 1); });      // ガードレール
        x.fillStyle = 'rgba(240,240,232,0.85)'; x.fillRect(0, 224, W, 2); for (k = 6; k < W; k += 46) { x.fillStyle = '#ece8d4'; x.fillRect(k, 250, 24, 3); x.fillStyle = 'rgba(70,72,76,0.5)'; x.fillRect(k + (hash(k) * 16 | 0), 250, 3, 1); x.fillRect(k + (hash(k + 1) * 16 | 0), 252, 4, 1); }
      }
    },
    // 夕方の発射場の台地。東の海の上に紅い月がのぼる。奥の台地に帝国の打ち上げ台
    dai: {
      far: function (x) {
        skyArt(x, ['#181236', '#2c1c4e', '#4a2862', '#74386e', '#a8546e', '#d8806c', '#f0a878'], 170); stars(x, 50, 84, 3, 0.3);
        seaArt(x, 166, 212, ['#181432', '#241c44', '#342656', '#4c3468', '#744a78', '#c07a88'], 400, '#ff7a84'); x.fillStyle = '#181432'; x.fillRect(0, 208, W, H - 208);
      },
      mid: function (x) {
        var o = { cut: ['#2c2440', '#3a3050', '#4c3e60', '#665272'], flat: '#4e465e', lit: '#8a7690', wall: ['#2e283e', '#3c344c', '#4e445e', '#6c5c76'] }, B = { wall: '#554c68', shade: '#383050', roof: '#8a7a98', win: '#2a2440', glow: '#ffcf7a' };
        wood(x, WOOD.dusk, function (q) { mount(q, 0, 150, 96, 40); foot(q, 149, 159, 206, 184); }, 51, 1); terrace(x, 0, 140, 160, o); block(x, 84, 160, 34, 12, B); block(x, 14, 160, 22, 9, B); dish(x, 60, 160, 1.25, true);
        wood(x, WOOD.dusk.map(function (c) { return R.Paint.mix(c, '#0c0818', 0.3); }), function (q) { ridge(q, 180, 12, 4.2, 0, 480); }, 55, 1);
        terrace(x, 150, 330, 170, o); block(x, 162, 170, 20, 9, B); block(x, 300, 170, 22, 10, B); gantry(x, 250, 170, 74);
        for (var i = 0; i < 9; i++) { x.fillStyle = 'rgba(255,207,122,0.8)'; x.fillRect(156 + i * 21, 172, 2, 1); }      // 台地のふちの灯り
      },
      near: function (x) {
        var i, k; x.fillStyle = 'rgba(16,10,30,0.86)'; for (k = 0; k < W; k += 40) { x.fillRect(k, 188, 2, 21); pline(x, k, 188, k - 4, 184, 'rgba(16,10,30,0.86)'); } x.fillStyle = 'rgba(24,16,40,0.5)'; for (i = 0; i < W; i += 4) for (k = 190; k < 208; k += 4) { x.fillRect(i, k, 2, 1); x.fillRect(i + 2, k + 2, 2, 1); x.fillRect(i + 1, k + 1, 1, 1); x.fillRect(i + 3, k + 3, 1, 1); } x.fillStyle = 'rgba(140,110,140,0.6)'; x.fillRect(0, 188, W, 1);      // 金あみの柵
        [96, 384].forEach(function (b) { x.fillStyle = '#1c1428'; x.fillRect(b, 150, 3, 58); x.fillStyle = '#5a4660'; x.fillRect(b, 150, 1, 58); x.fillStyle = '#1c1428'; x.fillRect(b - 6, 146, 15, 5); [0, 5, 10].forEach(function (d) { x.fillStyle = '#ffeab0'; x.fillRect(b - 5 + d, 147, 3, 3); }); x.globalAlpha = 0.12; x.fillStyle = '#ffe6a0'; for (k = 0; k < 58; k++) x.fillRect(b + 1 - 6 - k * 0.7 | 0, 151 + k, 12 + k * 1.4 | 0, 1); x.globalAlpha = 1; });      // 投光器の柱
        floorArt(x, 208, ['#3a3648', '#4a4658', '#5a5668', '#6c687a', '#8a8494'], 38, '#2e2a3c', 45);
        for (i = -10; i < W; i += 14) for (k = 0; k < 4; k++) { x.fillStyle = '#d8a838'; x.fillRect(i + k, 214 + 3 - k, 7, 1); x.fillStyle = '#241e30'; x.fillRect(i + 7 + k, 214 + 3 - k, 7, 1); }      // 黄と黒の帯
        x.fillStyle = 'rgba(255,140,110,0.1)'; x.fillRect(0, 208, W, 24);
      }
    },
    // 夜の発射台。紅い月は、東の海の低い所に大きく。打ち上げ筒は、場面ごとに動かすので、ここには描かない
    pad: {
      far: function (x) {
        skyArt(x, ['#05030f', '#0a071c', '#130d2c', '#1f143e', '#30194a', '#4a2048'], 180);
        x.globalAlpha = 0.2; x.drawImage(R.Paint.bake(W, 170, ['#4a3a80', '#7a6ab0', '#b8a8d8'], function (X, Y) { var d = Math.abs(Y - (30 + X * 0.22)) / 34, m = R.Paint.fbm(X, Y, 64, 32, 61) * (1.2 - d); return m < 0.46 ? null : (m - 0.44) * 2.6; }, 1), 0, 0); x.globalAlpha = 1; stars(x, 170, 170, 9, 0.45);      // 天の川
        seaArt(x, 168, 208, ['#0c081c', '#140e2a', '#1e153a', '#2c1c48', '#4a2658', '#8a3c60'], 404, '#ff4a62'); x.fillStyle = '#0c081c'; x.fillRect(0, 204, W, H - 204);
      },
      mid: function (x) {
        wood(x, WOOD.night, function (q) { ridge(q, 182, 12, 7.1, 0, 480); }, 63, 1); for (var i = 0; i < 14; i++) { x.fillStyle = i % 3 ? 'rgba(255,190,110,0.7)' : 'rgba(120,220,255,0.7)'; x.fillRect(hash(i * 13) * W | 0, 186 + hash(i * 7) * 12 | 0, 1, 1); }
        gantry(x, 226, 204, 120, true);
      },
      near: function (x) {
        var P = R.Paint, i, k; [[0, '#241c34', '#4a3c5c'], [5, '#5a1424', '#92283c']].forEach(function (b) { x.fillStyle = b[1]; x.fillRect(0, 195 + b[0], W, 4); x.fillStyle = b[2]; x.fillRect(0, 195 + b[0], W, 1); }); for (i = 20; i < W; i += 60) { x.fillStyle = '#3a2e4c'; x.fillRect(i, 193, 5, 12); x.fillStyle = '#6a5a7a'; x.fillRect(i, 193, 1, 12); }      // 奥の配管
        x.drawImage(P.bake(W, 66, ['#16121e', '#201b2a', '#2c2638', '#3a3448', '#524a62'], function (X, Y) { var py = Y < 20 ? Y % 10 : (Y - 20) % 15, sx = Math.floor((X - 240) / (1 + Y / 90) + 480), px = sx % 24, t = 0.5 - Y / 66 * 0.16 + (P.vn(X, Y, 32, 16, 65) - 0.5) * 0.34 + (P.hash(X, Y, 66) - 0.5) * 0.16; if (Y < 1) return 1; if (py === 0 || px === 0) return 0; if (py === 1 || px === 1) return t + 0.24; if ((px === 4 || px === 20) && py === 3) return 0.95; return (Math.floor((sx + (Math.floor(Y / 10) % 2) * 12) / 24) % 3 === 0) && Y % 3 === 0 ? t - 0.26 : t; }, 1), 0, 204);      // 鉄板と格子の床
        for (i = -10; i < W; i += 16) for (k = 0; k < 4; k++) { x.fillStyle = '#d8a838'; x.fillRect(i + k, 229 + 3 - k, 8, 1); x.fillStyle = '#16121e'; x.fillRect(i + 8 + k, 229 + 3 - k, 8, 1); }
        var ml = x.createRadialGradient(404, 204, 6, 404, 204, 130); ml.addColorStop(0, 'rgba(255,80,100,0.2)'); ml.addColorStop(1, 'rgba(255,80,100,0)'); x.fillStyle = ml; x.fillRect(240, 204, 240, 66);      // 床にうつる月の光
      }
    }
  };
  function layerOf(k, L) { var key = k + '.' + L; if (!BG[key] && LAYERS[k] && LAYERS[k][L]) { var c = mk(W, H); LAYERS[k][L](c.getContext('2d')); BG[key] = c; } return BG[key]; }
  // 層の写し方（f = 1 が戦いの場と同じ。小さいほど、寄ってもずれにくい = 遠い）
  function layerT(V, f) { var z = 1 + (V.z - 1) * f, cx = 240 + (V.cx - 240) * f, b = 270 + (V.bottom - 270) * f; return { z: z, left: cx - 240 / z, top: b - 270 / z }; }

  // ---------------------------------------------------------------- 背景の動く物
  // 雲・カモメ・帝国の紋は、先に小さな絵にしておいて貼る（毎コマ なめらかな曲線を塗ると、窓が小さいとき、Intel の内蔵 GPU で描画が落ちて、画面が まっ黒になった。2026-12-22）
  var SPC = {};
  function sprOf(key, w, h, k, fn) { var c = SPC[key]; if (c) return c; c = SPC[key] = mk(Math.ceil(w * k), Math.ceil(h * k)); var x = c.getContext('2d'); x.scale(k, k); fn(x); return c; }
  var CLP = { day: ['#b4cbe8', '#ffffff', 1], dusk: ['#4a2a5c', '#c8708a', 0.8] };
  function clouds(F, t, n, y0, y1, sp, pal, seed) {
    var C = CLP[pal]; F.globalAlpha = C[2];
    for (var i = 0; i < n; i++) {
      var w = 34 + (hash(i * 7 + seed) * 4 | 0) * 16, key = 'c' + pal + w + '|' + i % 4, c = SPC[key] || (SPC[key] = R.Paint.cloud(w, Math.round(w / 7), C[0], C[1], i % 4 + 5, 0.2)), x = ((hash(i * 13 + seed) * (W + 160) + t * sp * (0.6 + hash(i + seed) * 0.6)) % (W + 160)) - 80;
      F.drawImage(c, Math.round(x - c.width / 2), Math.round(y0 + hash(i * 29 + seed) * (y1 - y0) - 12));
    }
    F.globalAlpha = 1;
  }
  function gulls(F, t, n, y0, y1, seed, col) {
    col = col || '#f4f6fa'; var sm = F.imageSmoothingEnabled; F.imageSmoothingEnabled = true;
    for (var i = 0; i < n; i++) (function (s, f) {      // s = 大きさ、f = 羽の上げ下げ（11 とおり）
      var sp = 0.3 + hash(i * 3 + seed) * 0.35, x = ((hash(i * 17 + seed) * (W + 80) + t * sp) % (W + 80)) - 40, y = y0 + hash(i * 23 + seed) * (y1 - y0) + Math.sin(t * 0.03 + i) * 4, w = s * 4 + 4;
      F.drawImage(sprOf('g' + s.toFixed(2) + col + f, w, 8, 5, function (g) { var fl = f * 0.44; g.translate(w / 2, 4); g.strokeStyle = col; g.lineWidth = 1; g.beginPath(); g.moveTo(-s * 2, -fl); g.lineTo(0, 0); g.lineTo(s * 2, -fl); g.stroke(); }), x - w / 2, y - 4, w, 8);
    })(1.6 + hash(i + seed) * 1.4, Math.round(Math.sin(t * 0.25 + i * 1.7) * 5));
    F.imageSmoothingEnabled = sm;
  }
  function glints(F, t, y0, y1, n, col, seed) {
    F.fillStyle = col;
    for (var i = 0; i < n; i++) {
      var a = Math.sin(t * 0.03 + hash(i * 5 + seed) * 6.28); if (a < 0.35) continue;
      var xx = ((hash(i * 11 + seed) * W + t * 0.12 * ((i % 3) - 1)) % W + W) % W;
      F.globalAlpha = a; F.fillRect(xx | 0, (y0 + hash(i * 7 + seed) * (y1 - y0)) | 0, 2 + (hash(i + seed) * 5 | 0), 1);
    }
    F.globalAlpha = 1;
  }
  // はためく帝国の旗（深紅に金）
  function flag(F, X, Y, h, t, seed) {
    F.fillStyle = '#3a2a2a'; F.fillRect(X, Y - h, 1, h);
    var w = function (i) { return Math.sin(t * 0.18 + i * 0.75 + seed) * 1.4 * (i / 8); };
    F.fillStyle = '#8a1428'; F.beginPath(); F.moveTo(X + 1, Y - h);
    for (var i = 1; i <= 8; i++) F.lineTo(X + 1 + i, Y - h + w(i));
    for (i = 8; i >= 0; i--) F.lineTo(X + 1 + i, Y - h + 11 + w(i));
    F.closePath(); F.fill();
    F.fillStyle = '#e0b040'; var w0 = Math.round(w(3)); F.fillRect(X + 3, Y - h + 3 + w0, 2, 2); F.fillRect(X + 2, Y - h + 6 + w0, 4, 1);
  }
  // やわらかい煙の粒（ふちをぼかす）
  function puff(F, x, y, r, rgb, a) {
    if (a <= 0.005 || r <= 0.3) return;
    var g = F.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, 'rgba(' + rgb + ',' + a + ')'); g.addColorStop(0.55, 'rgba(' + rgb + ',' + a * 0.6 + ')'); g.addColorStop(1, 'rgba(' + rgb + ',0)');
    F.fillStyle = g; F.beginPath(); F.arc(x, y, r, 0, PI * 2); F.fill();
  }
  // 立ちのぼる湯気
  function steam(F, x, y, t, seed, n, rgb, tall) {
    for (var i = 0; i < (n || 5); i++) {
      var ph = ((t * 0.5 + i * 22 + seed * 13) % 110) / 110, px = x + Math.sin(ph * 5 + i + seed) * 3 + ph * 6, py = y - ph * (tall || 34), r = 3 + ph * 9;
      puff(F, px, py, r, rgb || '230,230,240', 0.26 * Math.sin(Math.min(1, ph * 3) * PI / 2) * (1 - ph));
    }
  }
  function lamp(F, x, y, col, a) { F.globalAlpha = a; F.fillStyle = col; F.fillRect(Math.round(x), Math.round(y), 2, 2); F.save(); F.globalCompositeOperation = 'lighter'; F.globalAlpha = a * 0.35; F.beginPath(); F.arc(x + 1, y + 1, 4, 0, PI * 2); F.fill(); F.restore(); F.globalAlpha = 1; }
  function twinkle(F, t, n, y1, seed) {
    for (var i = 0; i < n; i++) {
      var a = 0.5 + 0.5 * Math.sin(t * (0.04 + hash(i + seed) * 0.05) + i * 2.3); if (a < 0.7) continue;
      var xx = (hash(i * 41 + seed) * W) | 0, yy = (hash(i * 59 + seed) * y1) | 0; F.fillStyle = 'rgba(255,255,255,' + a + ')'; F.fillRect(xx, yy, 1, 1);
      if (a > 0.96) { F.fillRect(xx - 1, yy, 3, 1); F.fillRect(xx, yy - 1, 1, 3); }
    }
  }
  // 見物の帝国兵の影（小さく、黒っぽく。ときどき武器をかかげる）
  function crowd(F, xs, y, t, k) {
    var S = R.SPR.kcap; if (!S || !R.tinted) return;
    xs.forEach(function (x0, i) {
      var cheer = (t + i * 47) % 260 < 36, A = cheer ? S.taunt : S.idle, f = A[((t / 14 + i) | 0) % A.length];
      F.save(); F.globalAlpha = 0.92; F.translate(Math.round(x0), Math.round(y)); F.scale((x0 > 240 ? -1 : 1) * k, k); F.drawImage(R.tinted(f, '#1a1226'), -f.ox, -f.oy); F.restore();
    });
  }
  function boats(F, t) {
    [[60, 206], [300, 210], [410, 204]].forEach(function (b, n) {
      var X = Math.round(b[0] + Math.sin(t * 0.004 + n) * 6), Y = b[1] + Math.round(Math.sin(t * 0.045 + n * 2) * 1.2);
      F.fillStyle = 'rgba(8,20,44,0.4)'; F.fillRect(X + 1, Y + 6, 26, 3); F.fillStyle = '#c4ccd6'; F.fillRect(X, Y, 26, 5); F.fillStyle = '#ffffff'; F.fillRect(X - 2, Y - 1, 29, 2); F.fillStyle = '#2a4a8a'; F.fillRect(X + 1, Y + 3, 24, 1); F.fillStyle = '#a03028'; F.fillRect(X + 2, Y + 5, 22, 1); F.fillStyle = '#e8ecf0'; F.fillRect(X + 13, Y - 8, 9, 7); F.fillStyle = '#ffffff'; F.fillRect(X + 12, Y - 9, 11, 1); F.fillStyle = '#4a6a90'; F.fillRect(X + 14, Y - 6, 3, 3); F.fillRect(X + 18, Y - 6, 3, 3); F.fillStyle = '#e88a30'; F.fillRect(X + 3, Y - 2, 3, 2); F.fillStyle = '#8a8a8a'; F.fillRect(X + 6, Y - 12, 1, 12);
      F.fillStyle = '#c8243a'; F.fillRect(X + 7, Y - 12 + Math.round(Math.sin(t * 0.2 + n)), 4, 2);
      F.fillStyle = 'rgba(255,255,255,0.4)'; F.fillRect(X - 3 + ((t >> 3) % 3), Y + 6, 30, 1);
    });
  }
  function gantryLights(F, cx, by, h, t, fast) {
    for (var i = 0; i < 5; i++) { var y = by - h + 18 + i * 22; if (y > by - 8) break; lamp(F, cx + 19, y, i % 2 ? '#ff5a6a' : '#ffd84a', 0.4 + 0.6 * (((t / (fast ? 8 : 20) + i) | 0) % 2)); }
    // てっぺんの回る警告灯（光の帯が左右にふれる）
    var a = t * (fast ? 0.16 : 0.06), bx = cx + 20, byy = by - h - 2;
    F.fillStyle = '#ffb02a'; F.fillRect(bx - 1, byy - 1, 3, 3);
    var L = Math.cos(a) * 60, bg = F.createLinearGradient(bx, byy, bx + L, byy); bg.addColorStop(0, 'rgba(255,190,80,' + (0.1 + 0.08 * Math.abs(Math.cos(a))) + ')'); bg.addColorStop(1, 'rgba(255,190,80,0)');
    F.save(); F.globalCompositeOperation = 'lighter'; F.fillStyle = bg;
    F.beginPath(); F.moveTo(bx, byy); F.lineTo(bx + L, byy - 8); F.lineTo(bx + L, byy + 8); F.closePath(); F.fill(); F.restore();
  }

  var ANIM = {
    minato: {
      far: function (F, Z, t) {
        clouds(F, t, 6, 18, 96, 0.05, 'day', 3);
        glints(F, t, 148, 212, 46, 'rgba(255,244,214,0.85)', 1);
        gulls(F, t, 4, 60, 120, 5);
      },
      mid: function (F, Z, t) {
        airship(F, 150 + Math.sin(t * 0.01) * 2, 112 + Math.sin(t * 0.03) * 1.5, 0.45, t);      // 丘の上に降りた飛空艇（帝国の）
        glints(F, t, 184, 220, 30, 'rgba(255,255,255,0.6)', 2);
        boats(F, t);
        gulls(F, t, 3, 150, 190, 11, '#ffffff');
      },
      near: function (F, Z, t) { F.fillStyle = 'rgba(255,255,255,0.5)'; for (var i = 0; i < 8; i++) F.fillRect(((i * 61 + t * 0.4) % (W + 20) - 10) | 0, 221, 8, 1); }      // 岸壁に寄せる波の白
    },
    saka: {
      far: function (F, Z, t) { clouds(F, t, 8, 14, 112, 0.07, 'day', 7); glints(F, t, 152, 198, 36, 'rgba(255,255,255,0.7)', 4); gulls(F, t, 3, 110, 150, 9); },
      mid: function (F, Z, t) { lamp(F, 225, 126, '#ff5a6a', 0.3 + 0.7 * (((t / 30) | 0) % 2)); },      // アンテナの先の灯り
      near: function (F, Z, t) { [30, 170, 330, 450].forEach(function (b, n) { flag(F, b, 206, 30, t, n * 1.7); }); }
    },
    dai: {
      far: function (F, Z, t) { redMoon(F, 400, 150, 15, t, 0); twinkle(F, t, 18, 90, 4); clouds(F, t, 6, 62, 136, 0.04, 'dusk', 2); },
      mid: function (F, Z, t) {
        crowd(F, [168, 184, 300, 316], 170, t, 0.42);
        rocket(F, 250, 170, 0.6, t, true, false); steam(F, 244, 168, t, 1, 4, '230,220,240', 26);
        gantryLights(F, 250, 170, 74, t, false);
      },
      near: function (F, Z, t) { [20, 460].forEach(function (b, n) { flag(F, b, 214, 34, t, n * 2.3); }); }
    },
    pad: {
      far: function (F, Z, t) {
        var sev = Z.sev || {}, moonT = sev.moon ? Z.sceneT - sev.moon : -1;
        redMoon(F, 404, 138, 30, t, moonT >= 0 ? Math.min(1, moonT / 40) : 0);
        twinkle(F, t, 30, 160, 9);
      },
      mid: function (F, Z, t) { padProps(F, Z, t); },
      near: function (F, Z, t) {
        [16, 464].forEach(function (b, n) { flag(F, b, 210, 36, t, n * 2.1); });
        [70, 150, 330, 410].forEach(function (x, n) { steam(F, x, 206, t, n * 3, 3, '200,200,220', 22); });      // 床の格子から立つ湯気
      }
    }
  };

  // 紅い月（東の海の低い所。会話の帯にかくれないように）
  function redMoon(x, cx, cy, r, t, blue) {
    x.fillStyle = 'rgba(255,60,80,0.12)'; x.beginPath(); x.arc(cx, cy, r * 1.8, 0, PI * 2); x.fill();
    x.fillStyle = '#c8243a'; x.beginPath(); x.arc(cx, cy, r, 0, PI * 2); x.fill();
    x.fillStyle = 'rgba(255,140,140,0.35)'; x.beginPath(); x.arc(cx - r * 0.25, cy - r * 0.2, r * 0.7, 0, PI * 2); x.fill();
    x.fillStyle = 'rgba(90,10,30,0.4)'; [[0.3, 0.2, 0.18], [-0.35, 0.35, 0.12], [0.1, -0.4, 0.1]].forEach(function (q) { x.beginPath(); x.arc(cx + q[0] * r, cy + q[1] * r, q[2] * r, 0, PI * 2); x.fill(); });
    if (blue > 0) {      // 月のふちが青く光る（PV の予告と同じ絵）
      x.save(); x.globalCompositeOperation = 'lighter';
      x.strokeStyle = 'rgba(90,200,255,' + 0.35 * blue + ')'; x.lineWidth = 12; x.beginPath(); x.arc(cx, cy, r + 5, 0, PI * 2); x.stroke();
      x.strokeStyle = 'rgba(140,225,255,' + (0.75 * blue + 0.2 * blue * Math.sin(t * 0.12)) + ')'; x.lineWidth = 4; x.beginPath(); x.arc(cx, cy, r + 1.5, 0, PI * 2); x.stroke();
      x.strokeStyle = 'rgba(230,250,255,' + 0.7 * blue + ')'; x.lineWidth = 1.5; x.beginPath(); x.arc(cx, cy, r, 0, PI * 2); x.stroke();
      x.restore();
    }
  }
  // 帝国の打ち上げ筒（作り話。深紅と金の筒に、青い光の芯を入れた かご）
  function rocket(x, cx, by, s, t, core, fire) {
    x.save(); x.translate(cx, by); x.scale(s, s);
    if (fire) { for (var i = 0; i < 6; i++) { x.fillStyle = ['rgba(255,240,180,0.9)', 'rgba(255,160,80,0.8)', 'rgba(255,90,60,0.6)'][i % 3]; x.beginPath(); x.ellipse(0, 8 + i * 5 + Math.sin(t * 0.9 + i) * 2, 6 - i * 0.6, 8 + i * 2, 0, 0, PI * 2); x.fill(); } }
    ['#4a0c1a', '#7a1a2c', '#a83446', '#8e2436', '#6c1626', '#4e0e1c', '#360814'].forEach(function (c, n) { x.fillStyle = c; x.fillRect(-7 + n * 2, -70, 2, 70); });
    [-12, -52, -24, -66].forEach(function (y, n) { ['#8a6420', '#e8bc54', '#fff0b0', '#e0b040', '#b08430', '#8a6420', '#5e4414'].forEach(function (c, m) { x.fillStyle = c; x.fillRect(-8 + m * 2.3, y, 2.4, n < 2 ? 3 : 1); }); }); x.fillStyle = 'rgba(255,220,150,0.5)'; x.fillRect(-1, -21, 2, 7); x.fillRect(-3, -19, 6, 1);
    x.fillStyle = '#3a0a16'; x.beginPath(); x.moveTo(-7, -4); x.lineTo(-14, 4); x.lineTo(-7, 0); x.closePath(); x.fill(); x.beginPath(); x.moveTo(7, -4); x.lineTo(14, 4); x.lineTo(7, 0); x.closePath(); x.fill();
    // 光の芯のかご
    x.fillStyle = '#2a0a14'; x.fillRect(-6, -46, 12, 18);
    if (core) { x.save(); x.globalCompositeOperation = 'lighter'; x.fillStyle = 'rgba(120,220,255,' + (0.7 + 0.3 * Math.sin(t * 0.2)) + ')'; x.beginPath(); x.arc(0, -37, 5, 0, PI * 2); x.fill(); x.fillStyle = 'rgba(160,240,255,0.3)'; x.beginPath(); x.arc(0, -37, 10, 0, PI * 2); x.fill(); x.restore(); }
    x.strokeStyle = '#d8a840'; x.lineWidth = 1; for (var j = -46; j <= -28; j += 6) { x.beginPath(); x.moveTo(-6, j); x.lineTo(6, j); x.stroke(); }
    x.fillStyle = '#d8a840'; x.beginPath(); x.moveTo(-7, -70); x.lineTo(0, -86); x.lineTo(7, -70); x.closePath(); x.fill();
    x.fillStyle = '#a83446'; x.beginPath(); x.moveTo(-5, -70); x.lineTo(0, -82); x.lineTo(0, -70); x.closePath(); x.fill(); x.fillStyle = '#5a1020'; x.beginPath(); x.moveTo(5, -70); x.lineTo(0, -82); x.lineTo(0, -70); x.closePath(); x.fill();
    x.restore();
  }
  // 横から見たマンタ（左が頭。face で向き）と、乗っている咲
  function mantaSide(F, x, y, t, face) {
    F.save(); F.translate(x, y); F.scale(-face * 1.6, 1.6);      // 横から見たマンタ（1.6 倍）
    var fl = Math.sin(t * 0.25) * 2.2;
    F.fillStyle = '#1c3a6a'; F.beginPath(); F.moveTo(-22, 1); F.quadraticCurveTo(-8, -6 - fl, 14, -2); F.quadraticCurveTo(20, 1, 13, 4); F.quadraticCurveTo(-2, 7, -22, 1); F.fill();
    F.fillStyle = '#d8ecff'; F.beginPath(); F.moveTo(-20, 2); F.quadraticCurveTo(-2, 7, 12, 4); F.lineTo(10, 3); F.quadraticCurveTo(-2, 5, -20, 2); F.fill();
    F.fillStyle = '#2a5a9a'; F.beginPath(); F.moveTo(-4, -3); F.quadraticCurveTo(4, -14 - fl * 2, 12, -10 - fl * 2); F.quadraticCurveTo(6, -4, 6, -2); F.closePath(); F.fill();
    F.strokeStyle = '#1c3a6a'; F.lineWidth = 1; F.beginPath(); F.moveTo(15, 2); F.quadraticCurveTo(26, 3 + fl, 36, fl * 1.4); F.stroke();
    F.fillStyle = '#bff6ff'; F.fillRect(-17, -1, 1.5, 1.5);
    F.restore();
    var D = window.REBELL_SAKI;
    if (D && D.frames && ready(IMG.saki)) { var f = D.frames.idle[0], k = 44 / f[3]; spr(F, IMG.saki, f, x + face * 4, y - 6, face, k); }      // 背に乗る咲
  }
  function spr(F, im, f, x, y, face, k, a) { if (!ready(im) || !f) return; F.save(); F.globalAlpha = a === undefined ? 1 : a; F.translate(x, y); F.scale(face * k, k); F.drawImage(im, f[0], f[1], f[2], f[3], -f[4], -f[5], f[2], f[3]); F.restore(); }
  function shadow(F, x, y, w, a) { F.fillStyle = 'rgba(10,6,30,' + (a || 0.32) + ')'; F.beginPath(); F.ellipse(x, y, w, w * 0.28, 0, 0, PI * 2); F.fill(); }

  // ================================================================ 人物の絵
  function at(a, i) { return a ? a[Math.max(0, Math.min(a.length - 1, i | 0))] : null; }
  function loop(a, t, sp) { return a ? a[(((t / (sp || 8)) | 0) % a.length + a.length) % a.length] : null; }
  function grp(S, name) { return S && S[name] && S[name].length ? S[name] : S ? (S.stance || S.idle) : null; }
  function fromSpec(S, e) { return at(grp(S, e[0]), e[1]); }
  // 技の絵（出だし・当たっている間・戻り）
  function mvFrame(S, f) {
    var m = f.mv, a = m.a, t = f.mvT;
    if (m.leap) { if (t < m.st) return fromSpec(S, a.s[0]); if (f.air) return fromSpec(S, a.a[f.vy < -2 ? 0 : f.vy < 1.5 ? Math.min(1, a.a.length - 1) : a.a.length - 1]); return fromSpec(S, at(a.r, (t - m.st) / 6) || a.r[0]); }
    if (t < m.st) return fromSpec(S, at(a.s, Math.max(0, t) / m.st * a.s.length));
    if (t < m.st + m.act) { var u = t - m.st; return fromSpec(S, m.hits || m.rush || a.a.length > 3 ? a.a[((u / 4) | 0) % a.a.length] : at(a.a, u / m.act * a.a.length)); }
    return fromSpec(S, at(a.r, (t - m.st - m.act) / Math.max(1, m.rec) * a.r.length));
  }
  function fighterFrame(S, f, t, look) {
    var noma = look === 'noma', kcap = look === 'kcap';
    if (f.st === 'move' && f.mv) return mvFrame(S, f);
    switch (f.st) {
      case 'walk': return loop(grp(S, 'walk'), f.walkDir < 0 ? -t : t, 6);
      case 'guard': return at(grp(S, 'guard'), noma ? 1 : kcap ? 1 : 2);
      case 'block': return at(grp(S, 'guard'), noma || kcap ? 1 : 3);
      case 'jump': if (noma) return at(grp(S, 'jump'), f.vy < -1 ? 1 : f.vy < 1.5 ? 2 : 3); return at(grp(S, 'jump'), f.vy < -3 ? 1 : f.vy < -0.5 ? 2 : f.vy < 2 ? 3 : 4);
      case 'land': return at(grp(S, 'land'), f.stT / 3);
      case 'hit': return at(grp(S, 'hurt'), f.stT < 6 ? 0 : 1);
      case 'stag': return noma ? at(grp(S, 'hurt'), 2) : kcap ? at(grp(S, 'hurtbig'), 1) : at(grp(S, 'hurtbig'), 1);
      case 'air': case 'kofly': return noma || kcap ? at(grp(S, 'knock'), f.vy < 0 ? 0 : 1) : at(grp(S, 'hurtbig'), f.vy < 0 ? 0 : 1);
      case 'down': case 'kodown': return kcap ? at(grp(S, 'defeat'), f.stT / 6) : noma ? at(grp(S, 'down'), f.stT / 6) : at(grp(S, 'down'), f.stT / 6);
      case 'getup': return kcap ? at(grp(S, 'kneel'), f.stT / 10) : at(grp(S, 'getup'), f.stT / 6);
      case 'fwd': return at(grp(S, 'dash'), 2);
      case 'back': return at(grp(S, noma ? 'walk' : 'dodge'), 0);
      case 'laugh': return loop(grp(S, 'laugh'), t, 7);
      case 'roar': return loop(grp(S, 'roar'), t, 7);
      case 'win': return noma ? loop(grp(S, 'win'), t, 10) : kcap ? at(grp(S, 'taunt'), 1) : at(grp(S, 'win'), f.stT / 8);
      case 'kneel': return noma ? at(grp(S, 'getup'), 0) : kcap ? at(grp(S, 'kneel'), 1) : at(grp(S, 'down'), 2);
    }
    var st = grp(S, 'stance'); if (noma) return loop(st, t, 12);
    return st.length > 2 ? st[1 + ((t >> 5) & 1)] : st[(t >> 4) % st.length];
  }
  // 兵の色: 鎧（色の薄い所）は黒っぽい鋼に、布と光（紫の濃い所）だけを隊の色へ（色相を回す）。コマごとに 1 回だけ作って取っておく
  var SOL = {};
  function rgb2hsl(r, g, b) {
    var mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2, h = 0, s = 0, d = mx - mn;
    if (d > 0) { s = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn); h = (mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4) * 60; }
    return [h, s, l];
  }
  function hsl2rgb(h, s, l) { var a = s * Math.min(l, 1 - l); function f(n) { var k = (n + h / 30) % 12; return l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1)); } return [f(0), f(8), f(4)]; }
  function recolor(f, col) {
    var M = SOL[col] || (SOL[col] = typeof WeakMap === 'function' ? new WeakMap() : null); if (!M) return f.c;
    var c = M.get(f); if (c) return c;
    c = mk(f.c.width, f.c.height); var q = c.getContext('2d'); q.drawImage(f.c, 0, 0);
    try {
      var im = q.getImageData(0, 0, c.width, c.height), d = im.data, tc = rgb2hsl(parseInt(col.substr(1, 2), 16) / 255, parseInt(col.substr(3, 2), 16) / 255, parseInt(col.substr(5, 2), 16) / 255);
      for (var i = 0; i < d.length; i += 4) {
        if (!d[i + 3]) continue;
        var hs = rgb2hsl(d[i] / 255, d[i + 1] / 255, d[i + 2] / 255), o;
        if (hs[1] > 0.24 && hs[0] > 215 && hs[0] < 340) o = hsl2rgb(tc[0], Math.min(1, hs[1] * 1.05 + 0.05), Math.min(0.92, hs[2] * (tc[2] > 0.45 ? 1.06 : 1)));      // 布と光
        else o = hsl2rgb(216, hs[1] * 0.3, hs[2] * 0.96);      // 鎧: 色みを落として、少し青みの鋼
        d[i] = o[0] * 255; d[i + 1] = o[1] * 255; d[i + 2] = o[2] * 255;
      }
      q.putImageData(im, 0, 0);
    } catch (err) {      // 読めないとき（念のため）は、前の塗り方
      q.globalCompositeOperation = 'color'; q.fillStyle = col; q.fillRect(0, 0, c.width, c.height);
      q.globalCompositeOperation = 'destination-in'; q.drawImage(f.c, 0, 0); q.globalCompositeOperation = 'source-over';
    }
    M.set(f, c); return c;
  }
  function putF(F, f, x, y, face, k, opt) {
    if (!f) return; opt = opt || {};
    var c = opt.white ? R.tinted(f, '#ffffff') : opt.col ? recolor(f, opt.col) : f.c;
    F.save(); if (opt.a !== undefined) F.globalAlpha = opt.a; F.translate(Math.round(x), Math.round(y)); F.scale(face * k, k); F.drawImage(c, -f.ox, -f.oy); F.restore();
    if (opt.glow) { F.save(); F.globalCompositeOperation = 'lighter'; F.globalAlpha = opt.glow; F.translate(Math.round(x), Math.round(y)); F.scale(face * k, k); F.drawImage(R.tinted(f, opt.glowCol || '#ff4ab0'), -f.ox, -f.oy); F.restore(); }
  }
  function lookOf(e) { return e.T ? e.T.look : 'noma'; }
  function drawFighter(F, f, t) {
    if (!f || f.out) return;
    var hero = f.side === 'p', look = hero ? 'hero' : lookOf(f), S = hero ? R.SPR[f.key] : look === 'noma' ? R.SPR.noma : R.SPR.kcap;
    if (!S) return;
    var fr = fighterFrame(S, f, t, look), k = hero ? 1 : f.T.k || 1;
    shadow(F, f.x, 239, f.air ? 10 : 14, f.air ? 0.2 : 0.34);
    var white = f.flash > 0 && (f.flash >> 1) % 2 === 0, blink = f.inv > 0 && (t >> 1) % 3 === 0 && f.st !== 'move';
    var opt = { white: white, a: blink ? 0.55 : 1 };
    if (!hero && look === 'kcap') opt.col = f.T.col;
    if (!hero && f.T.rage && !f.ko) { opt.glow = 0.16 + 0.08 * Math.sin(t * 0.2); }
    if (!hero && f.mv && f.mv.final) { opt.glow = 0.4 + 0.15 * Math.sin(t * 0.6); opt.glowCol = '#ff3a8a'; }
    if (hero && f.mv && f.mv.cost) { opt.glow = 0.3; opt.glowCol = C.HB[f.key].col; }
    var jx = Zr && Zr.stop > 0 && Zr.t - (f.lastHitT === undefined ? -99 : f.lastHitT) <= 14 ? ((Zr.t & 1) ? 1.5 : -1.5) : 0;      // 当たって止まっている間、小きざみにゆれる
    // 出力解放の突進: うしろに残像
    if (!hero && f.mv && f.mv.final && C.phase(f) === 'a') { for (var gi = 1; gi <= 3; gi++) putF(F, fr, f.x - f.face * gi * 10, f.y, f.face, k, { a: 0.3 - gi * 0.07, glow: 0.3, glowCol: '#ff4a9a' }); }
    putF(F, fr, f.x + jx, f.y, f.face, k, opt);
    // 予告: ガードできない技・突進 = 赤い「!」、つかみ = 黄色い「!」と、手の光
    if (f.warn && f.mv && C.phase(f) === 's' && (t >> 2) % 2) {
      var hy = Math.round(f.y - f.h * k - 16), xx = Math.round(f.x);
      F.fillStyle = '#ff3048'; F.fillRect(xx - 1, hy, 3, 8); F.fillRect(xx - 1, hy + 10, 3, 3);
      F.strokeStyle = 'rgba(255,60,90,0.6)'; F.lineWidth = 1; F.beginPath(); F.arc(f.x, f.y - 40, 26 + (t % 10), 0, PI * 2); F.stroke();
    }
    if (!hero && f.mv && f.mv.grab && C.phase(f) === 's') {
      var gy = Math.round(f.y - f.h * k - 16), gx = Math.round(f.x);
      if ((t >> 2) % 2) { F.fillStyle = '#ffe23a'; F.fillRect(gx - 1, gy, 3, 8); F.fillRect(gx - 1, gy + 10, 3, 3); }
      F.save(); F.globalCompositeOperation = 'lighter'; F.fillStyle = 'rgba(255,226,90,' + (0.25 + 0.2 * Math.sin(t * 0.7)) + ')'; F.beginPath(); F.arc(f.x + f.face * 16, f.y - 40, 8, 0, PI * 2); F.fill(); F.restore();
    }
    if (!hero && f.st === 'guard') {
      F.save(); F.globalCompositeOperation = 'lighter'; F.globalAlpha = 0.45 + 0.2 * Math.sin(t * 0.5);
      for (var i = -4; i <= 4; i++) { F.fillStyle = i % 2 ? '#ffc0e4' : '#ffffff'; F.fillRect(Math.round(f.x + f.face * (16 - Math.abs(i))) - 1, Math.round(f.y - 30 + i * 5), 2, 4); }
      F.restore();
    }
    // 斬撃の弧（当たっている間）
    if (f.mv && f.mv.box && C.phase(f) === 'a' && !f.mv.throw) slashArc(F, f, t);
  }
  function slashArc(F, f, t) {
    var m = f.mv, b = C.atkBox(f, m.box), col = f.side === 'p' ? C.HB[f.key].col : f.T.look === 'noma' ? '#ff6ac0' : f.T.col, wide = f.side === 'p' || m.big;
    var cx = b.x + b.w / 2, cy = b.y + b.h / 2, rx = b.w / 2 + 4, ry = b.h / 2 + 2, u = (f.mvT - m.st) / Math.max(1, m.act);
    F.save(); F.globalCompositeOperation = 'lighter';
    F.strokeStyle = col; F.globalAlpha = 0.5 * (1 - u * 0.5); F.lineWidth = wide ? 6 : 4;
    F.beginPath(); F.ellipse(cx, cy, rx, ry, 0, f.face > 0 ? -1.3 : PI - 0.8 + u, f.face > 0 ? 0.8 - u : PI + 1.3); F.stroke();
    F.globalAlpha = 0.85 * (1 - u * 0.5); F.lineWidth = m.big ? 3 : 2;
    F.beginPath(); F.ellipse(cx, cy, rx, ry, 0, f.face > 0 ? -1.3 : PI - 0.8 + u, f.face > 0 ? 0.8 - u : PI + 1.3); F.stroke();
    F.globalAlpha = 0.6; F.lineWidth = 1; F.strokeStyle = '#ffffff'; F.beginPath(); F.ellipse(cx, cy, rx - 3, ry - 2, 0, f.face > 0 ? -1.1 : PI - 0.6, f.face > 0 ? 0.6 : PI + 1.1); F.stroke();
    F.restore();
  }
  // ひなた（REBELL_HIBI）の小さな絵
  function hinaAt(F, x, y, grpName, t, face, a, sc) {
    var D = window.REBELL_HIBI; if (!D || !D.frames || !ready(IMG.hinata)) return;
    var A = D.frames[grpName] || D.frames.idle, f = A[((t / 10) | 0) % A.length], k = 62 * (sc || 1) / D.frames.idle[0][3];
    spr(F, IMG.hinata, f, x, y, face, k, a);
  }
  // 角崎卿（REBELL_KADO.battle。なめらかに縮めて描く）
  function kadoAt(F, x, y, grpName, i, face, a) {
    var D = window.REBELL_KADO; if (!D || !D.battle || !ready(IMG.kado)) return;
    var A = D.battle.frames[grpName] || D.battle.frames.idle, f = A[Math.max(0, Math.min(A.length - 1, i | 0))];
    F.save(); F.imageSmoothingEnabled = true; spr(F, IMG.kado, f, x, y, face, D.battle.k, a); F.restore();
  }

  // ================================================================ 夜の発射台の動く物（打ち上げ筒・カウントダウンの板・投光器・打ち上げの場面）
  function padProps(F, Z, t) {
    var sev = Z.sev || {}, launched = sev.launch ? Z.sceneT - sev.launch : -1, B = C.BT[Z.bi], late = Z.st === 'fight' && B && B.count && Z.time <= 30 * 60;
    // 投光器の光（最後の 30 秒は赤く、速くふれる）
    F.save(); F.globalCompositeOperation = 'lighter'; F.fillStyle = late ? 'rgba(255,80,90,0.07)' : 'rgba(255,240,200,0.05)';
    [[40, 204], [440, 204]].forEach(function (s0, n) { var a = Math.sin(t * (late ? 0.03 : 0.01) + n) * 0.3; F.beginPath(); F.moveTo(s0[0], s0[1]); F.lineTo(s0[0] + Math.sin(a) * 200 - 40, 0); F.lineTo(s0[0] + Math.sin(a) * 200 + 40, 0); F.closePath(); F.fill(); });
    F.restore();
    gantryLights(F, 226, 204, 120, t, late || launched >= 0);
    countBoard(F, Z, t, launched);
    if (launched < 0) { rocket(F, 226, 204, 1.25, t, true, false); steam(F, 214, 204, t, 2, 4, '220,220,235', 30); steam(F, 238, 204, t, 5, 4, '220,220,235', 30); return; }
    // 打ち上げ: 少し上がってから、東の海の月へ向かって弧を描く（作り話。帯にかくれないよう低い弧）
    var u = Math.min(1, launched / 200), px, py, s;
    function pathAt(uu) { if (uu < 0.25) return [226, 204 - uu / 0.25 * 40]; var ww = (uu - 0.25) / 0.75; return [226 + 178 * ww, 164 - Math.sin(ww * PI) * 30 - 26 * ww]; }
    if (u < 0.25) { s = 1.25; } else { s = 1.25 * (1 - (u - 0.25) / 0.75 * 0.85); }
    var pp = pathAt(u); px = pp[0]; py = pp[1];
    // 地面の炎の照り返しと、横へひろがる煙
    if (launched < 150) {
      var ga = launched < 20 ? launched / 20 : 1 - (launched - 20) / 130;
      F.save(); F.globalCompositeOperation = 'lighter'; F.fillStyle = 'rgba(255,140,60,' + 0.35 * ga + ')'; F.beginPath(); F.ellipse(226, 206, 120, 26, 0, 0, PI * 2); F.fill(); F.restore();
    }
    for (var i = 0; i < 16; i++) {
      var side = i % 2 ? 1 : -1, sp2 = 0.4 + hash(i * 7) * 0.9, d = Math.min(150, launched * sp2) * side, r = Math.min(34, 6 + launched * 0.18 * (0.6 + hash(i) * 0.8)), a2 = Math.max(0, 0.55 - launched / 520);
      if (a2 <= 0) continue;
      var warm = Math.max(0, 1 - launched / 90);
      puff(F, 226 + d, 204 - r * 0.45 - hash(i * 3) * 8, r * 1.25, Math.round(210 + 40 * warm) + ',' + Math.round(205) + ',' + Math.round(215 - 60 * warm), a2 * 0.9);
    }
    // 光のすじ（太い光と細い芯。とどいたあと、ゆっくり消える）
    var fade = launched < 200 ? 1 : Math.max(0, 1 - (launched - 200) / 220);
    if (fade > 0) {
      F.save(); F.globalCompositeOperation = 'lighter'; F.lineCap = 'round';
      [[8, 'rgba(90,190,255,' + 0.22 * fade + ')'], [4, 'rgba(140,220,255,' + 0.5 * fade + ')'], [1.5, 'rgba(235,250,255,' + 0.9 * fade + ')']].forEach(function (st) {
        F.lineWidth = st[0]; F.strokeStyle = st[1]; F.beginPath(); F.moveTo(226, 200); for (var q = 0; q <= 24; q++) { var p2 = pathAt(u * q / 24); F.lineTo(p2[0], p2[1]); } F.stroke();
      });
      F.restore();
    }
    if (u < 1) {
      // 噴き出す炎と、筒のうしろの煙
      for (var j = 0; j < 8; j++) { var tj = j / 8, q2 = pathAt(Math.max(0, u - tj * 0.08)); puff(F, q2[0] + Math.sin(t * 0.3 + j) * 2, q2[1] + 6, 4 + tj * 10 * s, '230,225,240', 0.34 * (1 - tj)); }
      rocket(F, px, py, s, t, true, true);
    } else if (launched < 290) {      // とどいた瞬間: 月が白く光り、光の線が四方へ
      var gb = Math.max(0, 1 - (launched - 200) / 90);
      F.save(); F.globalCompositeOperation = 'lighter'; F.fillStyle = 'rgba(170,230,255,' + 0.8 * gb + ')'; F.beginPath(); F.arc(404, 138, 34 + (launched - 200) * 0.4, 0, PI * 2); F.fill();
      F.strokeStyle = 'rgba(200,240,255,' + 0.7 * gb + ')'; F.lineWidth = 1.5; for (var k = 0; k < 10; k++) { var an = k / 10 * PI * 2 + launched * 0.01; F.beginPath(); F.moveTo(404 + Math.cos(an) * 36, 138 + Math.sin(an) * 36); F.lineTo(404 + Math.cos(an) * (60 + (launched - 200) * 0.9), 138 + Math.sin(an) * (60 + (launched - 200) * 0.9)); F.stroke(); }
      F.restore();
    }
  }
  function countBoard(F, Z, t, launched) {
    var B = C.BT[Z.bi], show = (Z.st !== 'talk' && Z.st !== 'done' && B && B.count) || (Z.sev && Z.sev.count && launched < 0);
    if (!show) return;
    var sec = Z.st === 'talk' || Z.st === 'done' ? (Z.scene === 'uchinoura_end' ? Math.max(0, 9 - Math.floor((Z.sceneT - (Z.sev.count || 0)) / 60)) : 120) : Math.ceil(Z.time / 60);
    var s = 'T-' + Math.floor(sec / 60) + ':' + ('0' + (sec % 60)).slice(-2);
    F.fillStyle = '#100810'; F.fillRect(246, 142, 44, 13); F.strokeStyle = '#8a1428'; F.lineWidth = 1; F.strokeRect(246.5, 142.5, 43, 12);
    F.fillStyle = sec <= 30 && (t >> 3) % 2 ? '#ffffff' : '#ff5a6a'; F.font = '9px monospace'; F.textAlign = 'center'; F.fillText(s, 268, 152); F.textAlign = 'left';
  }
  function airship(F, X, Y, s, t) {
    F.save(); F.translate(X, Y); F.scale(s, s);
    F.fillStyle = '#3a2232'; F.beginPath(); F.ellipse(0, 0, 60, 14, 0, 0, PI * 2); F.fill();
    F.fillStyle = '#5a2a3a'; F.beginPath(); F.ellipse(-6, -3, 50, 8, 0, 0, PI * 2); F.fill();
    F.fillStyle = '#2a1824'; F.fillRect(-20, 10, 40, 9); F.fillStyle = '#ffd84a'; for (var i = 0; i < 5; i++) F.fillRect(-16 + i * 8, 13, 3, 2);
    F.fillStyle = '#8a1428'; F.fillRect(40, -12, 14, 10); F.fillStyle = '#e0b040'; F.fillRect(45, -9, 4, 4);
    F.fillStyle = 'rgba(255,200,120,' + (0.5 + 0.3 * Math.sin(t * 0.2)) + ')'; F.fillRect(-64, -2, 4, 4);
    F.fillStyle = 'rgba(255,255,255,0.25)'; F.fillRect(-58 + ((t >> 1) % 6), 4, 2, 1);
    F.restore();
  }

  // 会話の間の人物（場面ごとの立ち位置。私の解釈）
  function talkCast(F, Z, t) {
    var sc = Z.scene, sev = Z.sev || {}, S = R.SPR, tense = !!(sev.patrol || sev.noma || sev.roar) && sc !== 'uchinoura_end';
    var hs = function (who, x, face) {
      var A = S[who]; if (!A) return;
      var f = tense ? (A.stance.length > 2 ? A.stance[1 + ((t >> 5) & 1)] : A.stance[0]) : loop(A.idle, t + (who === 'aoi' ? 9 : 0), 16);
      if (sc === 'uchinoura_end' && sev.moon) f = at(A.surprise || A.idle, 1);
      shadow(F, x, 239, 12); putF(F, f, x, 238, face, 1);
    };
    var hX = 0;
    // 咲とマンタ（はじめの場面は、マンタで港に降りてくる）
    var arrive = sc === 'uchinoura' ? Math.min(1, Z.sceneT / 90) : 1;
    var chase = sev.chase ? Z.sceneT - sev.chase : -1;
    if (chase >= 0 && chase < 160) { var u = chase / 160; mantaSide(F, 70 + u * 330, 214 - Math.sin(u * PI) * 70 - u * 40, t, 1); }
    else mantaSide(F, 52 + hX, 214 - (1 - arrive) * 60 + Math.sin(t * 0.05) * 2, t, 1);
    hinaAt(F, 88 + hX, 238, tense ? 'stance' : 'idle', t, 1);
    hs('aoi', 122 + hX, 1); hs('kurenai', 156 + hX, 1);
    // 相手
    if (sc === 'uchinoura' && sev.patrol) { var f1 = fighterFrame(S.kcap, { st: 'idle', stT: 0 }, t, 'kcap'); putF(F, f1, 350, 238, -1, 1, { col: C.ET.heisi.col }); putF(F, f1, 392, 238, -1, 1, { col: C.ET.heisi.col, a: 0.85 }); }
    if (sc === 'uchinoura_mid1' && sev.patrol) { var f2 = fighterFrame(S.kcap, { st: 'idle', stT: 0 }, t, 'kcap'); putF(F, f2, 350, 238, -1, C.ET.heichou.k, { col: C.ET.heichou.col }); }
    if ((sc === 'uchinoura_boss' && sev.noma) || sc === 'uchinoura_rage' || sc === 'uchinoura_end') {
      var N = S.noma, nf, nx = 352, glow = 0;
      if (sc === 'uchinoura_boss') { var nt = Z.sceneT - sev.noma; nx = 352 + Math.max(0, 40 - nt) * 2; nf = nt < 20 ? loop(N.walk, t, 6) : sev.count ? loop(N.stance, t, 12) : loop(N.laugh, t, 7); }
      else if (sc === 'uchinoura_rage') { nf = sev.roar ? loop(N.roar, t, 7) : loop(N.stance, t, 12); glow = sev.roar ? 0.25 : 0; }
      else nf = at(N.getup, 0);      // 勝ったあと: ひざをついたまま
      if (N) { shadow(F, nx, 239, 16); putF(F, nf, nx, 238, -1, C.ET.noma.k, glow ? { glow: glow } : {}); }
    }
    // 角崎卿（花びらの中から）
    if (sc === 'uchinoura_end' && sev.petals) {
      var pt = Z.sceneT - sev.petals, ex = sev.exit ? Z.sceneT - sev.exit : -1, a = ex >= 0 ? Math.max(0, 1 - ex / 50) : Math.min(1, pt / 40);
      petals(F, 410, 200, t, ex >= 0 ? 1 + ex / 20 : Math.max(0, 1 - pt / 80));
      if (a > 0) { shadow(F, 410, 239, 12, 0.3 * a); kadoAt(F, 410, 238, ex >= 0 ? 'exit' : pt < 40 ? 'bow' : sev.kpoem ? 'chant' : 'idle', ex >= 0 ? ex / 12 : pt < 40 ? pt / 10 : (t / 12) % 4, -1, a); }
      if (ex >= 0) petals(F, 410, 200, t, 1);
    }
  }
  function petals(F, x, y, t, a) {
    if (a <= 0) return; F.save(); F.globalAlpha = Math.min(1, a);
    for (var i = 0; i < 26; i++) { var s = hash(i * 17), r = 10 + s * 40, an = t * 0.03 + i; F.fillStyle = i % 3 ? '#f0a8d8' : '#c8a0ff'; F.fillRect(Math.round(x + Math.cos(an) * r), Math.round(y - 20 + Math.sin(an * 1.3) * r * 0.6), 2, 1); }
    F.restore();
  }

  // ================================================================ 戦いの場
  // 点火試験: 予告（床の格子が光る・火の粉）→ 炎の柱
  function fireDraw(F, Z, t) {
    var Fz = Z.fire; if (!Fz) return;
    var warn = Fz.t < Fz.warn, bt = Fz.t - Fz.warn;
    Fz.zones.forEach(function (zi) {
      var x0 = C.AX0 + zi * Fz.zw, w = Fz.zw, cx = x0 + w / 2;
      F.save(); F.globalCompositeOperation = 'lighter';
      if (warn) {
        var k = Fz.t / Fz.warn, a = 0.18 + 0.4 * k + 0.16 * Math.sin(t * (0.3 + k * 0.6));
        F.fillStyle = 'rgba(255,110,40,' + a + ')'; F.fillRect(Math.round(x0 + 3), 234, Math.round(w - 6), 10);
        F.fillStyle = 'rgba(255,200,90,' + a + ')'; for (var gx = x0 + 6; gx < x0 + w - 4; gx += 6) F.fillRect(Math.round(gx), 234, 1, 10);
        for (var i = 0; i < 6; i++) { var ph = ((t * 1.3 + i * 17 + zi * 31) % 40) / 40; F.fillStyle = 'rgba(255,180,80,' + (0.8 * (1 - ph)) + ')'; F.fillRect(Math.round(x0 + 6 + hash(i * 7 + zi) * (w - 12)), Math.round(236 - ph * 26 * (0.5 + k)), 1, 2); }
        if ((t >> 3) % 2) { F.fillStyle = 'rgba(255,230,120,0.9)'; F.fillRect(Math.round(cx - 1), 220, 3, 6); F.fillRect(Math.round(cx - 1), 228, 3, 2); }
      } else {
        var life = bt / Fz.burn, hgt = (bt < 5 ? bt / 5 : life > 0.75 ? (1 - life) / 0.25 : 1) * 124;
        for (var j = 0; j < 5; j++) {
          var fx0 = x0 + 4 + j * (w - 8) / 4, hh = hgt * (0.7 + 0.3 * Math.sin(t * 0.7 + j * 1.9 + zi)), ww = (w - 8) / 4 + 6;
          var gr = F.createLinearGradient(0, GYD, 0, GYD - hh); gr.addColorStop(0, 'rgba(255,250,220,0.95)'); gr.addColorStop(0.3, 'rgba(255,190,80,0.85)'); gr.addColorStop(0.75, 'rgba(255,80,50,0.5)'); gr.addColorStop(1, 'rgba(255,40,60,0)');
          F.fillStyle = gr; F.beginPath(); F.moveTo(fx0 - ww / 2, GYD + 4); F.quadraticCurveTo(fx0 - ww * 0.6, GYD - hh * 0.5, fx0 + Math.sin(t * 0.5 + j) * 3, GYD - hh); F.quadraticCurveTo(fx0 + ww * 0.6, GYD - hh * 0.5, fx0 + ww / 2, GYD + 4); F.closePath(); F.fill();
        }
        var gg = F.createRadialGradient(cx, GYD, 0, cx, GYD, w * 1.1); gg.addColorStop(0, 'rgba(255,150,60,' + 0.35 * (1 - life) + ')'); gg.addColorStop(1, 'rgba(255,90,40,0)');
        F.fillStyle = gg; F.beginPath(); F.arc(cx, GYD, w * 1.1, PI, PI * 2); F.fill();
      }
      F.restore();
    });
  }
  var GYD = 240;
  function arenaCast(F, Z, t) {
    var p = C.hero(), e = Z.e;
    // 霧・波・試験管・マンタ
    Z.mists.forEach(function (m) {
      var a = Math.min(1, m.t / 10, (m.T - m.t) / 30);
      for (var i = 0; i < 7; i++) { F.fillStyle = 'rgba(255,110,190,' + (0.18 * a) + ')'; F.beginPath(); F.ellipse(m.x + (i - 3) * 7 + Math.sin(t * 0.07 + i) * 3, 230 - (i % 3) * 3, 10, 7, 0, 0, PI * 2); F.fill(); }
    });
    fireDraw(F, Z, t);
    Z.proj.forEach(function (q2) {
      if (q2.k === 'shock') { F.save(); F.globalCompositeOperation = 'lighter'; F.fillStyle = 'rgba(255,100,190,0.7)'; F.beginPath(); F.moveTo(q2.x - 8, 238); F.lineTo(q2.x, 238 - 18 - Math.sin(t * 0.6) * 3); F.lineTo(q2.x + 8, 238); F.closePath(); F.fill(); F.restore(); }
      if (q2.k === 'wave') {      // 地走り: 地面をはう三日月の光と、うしろの火花
        var d = q2.vx > 0 ? 1 : -1; F.save(); F.globalCompositeOperation = 'lighter';
        F.fillStyle = q2.col || '#ffc070'; F.globalAlpha = 0.85; F.beginPath(); F.moveTo(q2.x + d * 8, 238); F.quadraticCurveTo(q2.x + d * 2, 238 - 26, q2.x - d * 6, 238 - 22 - Math.sin(t * 0.8) * 2); F.quadraticCurveTo(q2.x, 238 - 10, q2.x - d * 4, 238); F.closePath(); F.fill();
        F.fillStyle = '#ffffff'; F.globalAlpha = 0.8; F.fillRect(Math.round(q2.x + d * 2) - 1, 222, 2, 14);
        for (var i2 = 1; i2 < 6; i2++) { F.globalAlpha = 0.5 - i2 * 0.08; F.fillStyle = q2.col || '#ffc070'; F.fillRect(Math.round(q2.x - d * i2 * 6), 236 - (hash(i2 + (t >> 2)) * 6 | 0), 2, 2); }
        F.restore();
      }
      if (q2.k === 'vial') { F.save(); F.translate(q2.x, q2.y - 4); F.rotate(q2.spin); F.fillStyle = '#e8f0ff'; F.fillRect(-2, -4, 4, 7); F.fillStyle = '#ff5ab8'; F.fillRect(-2, 0, 4, 3); F.restore(); }
      if (q2.k === 'manta') mantaSide(F, q2.x, q2.y, t, q2.vx > 0 ? 1 : -1);
    });
    // 二人（動いている方を手前に）
    if (Z.sup) drawFighter(F, e, t);      // 交錯の間は、二人を別に描く
    else if (p && p.mv) { drawFighter(F, e, t); drawFighter(F, p, t); } else { drawFighter(F, p, t); drawFighter(F, e, t); }
    // 交錯（二人で斬りこむ）
    if (Z.sup) {
      var S2 = Z.sup, ex = e.x, sp = S2.t;
      F.save(); F.globalCompositeOperation = 'lighter'; F.fillStyle = 'rgba(255,255,255,' + (0.05 + 0.05 * Math.sin(sp * 0.5)) + ')'; F.fillRect(-40, -40, W + 80, H + 80); F.restore();
      ['kurenai', 'aoi'].forEach(function (k, n) {
        var A = R.SPR[k]; if (!A) return;
        var ph = Math.floor((sp - 20) / 10), mine = (ph % 2 === 0) === (n === 0), side = (ph + n) % 2 ? 1 : -1, x = ex + side * (mine ? 22 : 60), fr = mine ? loop(A[k === 'kurenai' ? 'senpu' : 'renjin'], sp, 3) : loop(A.dash, sp, 4);
        if (sp < 20) { x = S2.x0 - S2.face * n * 20 + (ex - S2.x0) * sp / 20 * 0.7; fr = at(A.dash, 2); }
        putF(F, fr, x, 238, sp < 20 ? S2.face : -side, 1, { glow: 0.3, glowCol: C.HB[k].col });
      });
      if (sp >= 20) {
        F.save(); F.globalCompositeOperation = 'lighter';
        for (var s3 = 0; s3 < 2; s3++) { var a0 = sp * 0.7 + s3 * 1.3; F.strokeStyle = ((Math.floor(sp / 5) + s3) % 2) ? '#ff4fb0' : '#37e6ff'; F.lineWidth = 3 - s3; F.beginPath(); F.moveTo(ex + Math.cos(a0) * 46, 198 + Math.sin(a0) * 34); F.lineTo(ex - Math.cos(a0) * 46, 198 - Math.sin(a0) * 34); F.stroke(); }
        F.restore();
      }
    }
  }
  function hexPath(F, x, y, r) { F.beginPath(); for (var i = 0; i < 6; i++) { var a = PI / 6 + i * PI / 3; if (i) F.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); else F.moveTo(x + Math.cos(a) * r, y + Math.sin(a) * r); } F.closePath(); }
  function fxDraw(F, Z, t) {
    Z.fx.forEach(function (q) {
      var u = q.t / q.T;
      if (q.k === 'spark') { F.fillStyle = q.c || '#ffffff'; F.globalAlpha = 1 - u; F.fillRect(Math.round(q.x), Math.round(q.y), 2, 2); F.globalAlpha = 1; }
      else if (q.k === 'burst') {      // 白い芯と、放射のすじ
        var s = q.s || 1, r = (5 + u * 18) * s; F.save(); F.globalCompositeOperation = 'lighter';
        F.fillStyle = 'rgba(255,255,255,' + (1 - u) + ')'; F.beginPath(); F.arc(q.x, q.y, Math.max(0.5, (1 - u) * 7 * s), 0, PI * 2); F.fill();
        F.strokeStyle = q.c; F.globalAlpha = 1 - u; F.lineWidth = Math.max(1, 2.4 * (1 - u) * Math.min(1.4, s));
        for (var i = 0; i < 9; i++) { var an = i / 9 * PI * 2 + (q.dir || 1) * 0.3, r0 = r * 0.45; F.beginPath(); F.moveTo(q.x + Math.cos(an) * r0, q.y + Math.sin(an) * r0); F.lineTo(q.x + Math.cos(an) * r * (i % 2 ? 0.8 : 1.15), q.y + Math.sin(an) * r * (i % 2 ? 0.8 : 1.15)); F.stroke(); }
        F.restore();
      }
      else if (q.k === 'slash') {      // 斬ったすじ（白い芯と色のふち）
        var L = 34 * (q.s || 1) * (0.7 + u * 0.4), ca = Math.cos(q.a), sa = Math.sin(q.a); F.save(); F.globalCompositeOperation = 'lighter'; F.lineCap = 'round';
        F.strokeStyle = q.c; F.globalAlpha = 0.9 * (1 - u); F.lineWidth = 4 * (1 - u) + 1; F.beginPath(); F.moveTo(q.x - ca * L / 2, q.y - sa * L / 2); F.lineTo(q.x + ca * L / 2, q.y + sa * L / 2); F.stroke();
        F.strokeStyle = '#ffffff'; F.lineWidth = 1.5 * (1 - u) + 0.5; F.beginPath(); F.moveTo(q.x - ca * L * 0.4, q.y - sa * L * 0.4); F.lineTo(q.x + ca * L * 0.4, q.y + sa * L * 0.4); F.stroke();
        F.restore();
      }
      else if (q.k === 'ring') { F.save(); F.globalCompositeOperation = 'lighter'; F.strokeStyle = q.c || '#ffffff'; F.globalAlpha = 1 - u; F.lineWidth = Math.max(0.5, 3 * (1 - u)); F.beginPath(); F.ellipse(q.x, q.y, q.r * (0.3 + u * 0.9), q.r * (0.3 + u * 0.9) * 0.8, 0, 0, PI * 2); F.stroke(); F.restore(); }
      else if (q.k === 'hex') {      // ガードの六角の光（JUST は大きく白く）
        var hr = q.just ? 12 + u * 16 : 9 + u * 6; F.save(); F.globalCompositeOperation = 'lighter';
        F.fillStyle = q.c; F.globalAlpha = 0.22 * (1 - u); hexPath(F, q.x, q.y, hr); F.fill();
        F.strokeStyle = q.c; F.globalAlpha = 1 - u; F.lineWidth = q.just ? 2 : 1.5; hexPath(F, q.x, q.y, hr); F.stroke();
        if (q.just) { F.globalAlpha = 0.6 * (1 - u); hexPath(F, q.x, q.y, hr * 0.6); F.stroke(); }
        F.restore();
      }
      else if (q.k === 'dust') { F.fillStyle = 'rgba(225,215,205,' + (0.45 * (1 - u)) + ')'; F.beginPath(); F.arc(q.x, q.y, (q.s || 3) * (0.5 + u * 0.9), 0, PI * 2); F.fill(); }
      else if (q.k === 'just') { F.save(); F.globalCompositeOperation = 'lighter'; F.strokeStyle = 'rgba(190,246,255,' + (1 - u) + ')'; F.lineWidth = 2; F.beginPath(); F.arc(q.x, q.y, 10 + u * 30, 0, PI * 2); F.stroke(); F.restore(); }
      else if (q.k === 'flashSp') { F.save(); F.globalCompositeOperation = 'lighter'; F.strokeStyle = q.c; F.globalAlpha = 1 - u; F.lineWidth = 3; F.beginPath(); F.arc(q.x, q.y, 8 + u * 50, 0, PI * 2); F.stroke(); F.restore(); }
      else if (q.k === 'enter') {      // 交代: 画面のはしから光のすじが走り、光の柱から入る
        F.save(); F.globalCompositeOperation = 'lighter'; F.fillStyle = q.c;
        if (q.from !== undefined) { var hx = q.from + (q.x - q.from) * Math.min(1, u * 2.2); F.globalAlpha = (1 - u) * 0.8; F.fillRect(Math.min(q.from, hx), 196, Math.abs(hx - q.from), 3); F.globalAlpha = (1 - u) * 0.4; F.fillRect(Math.min(q.from, hx), 190, Math.abs(hx - q.from), 15); }
        F.globalAlpha = (1 - u) * 0.6; F.fillRect(q.x - 2, 160 + u * 30, 4, 78 - u * 30); F.restore();
      }
      else if (q.k === 'leave') { var A = R.SPR[q.who]; if (A) putF(F, at(A.jump, 2), q.x - q.face * u * 170, 238 - Math.sin(Math.min(1, u * 1.4) * PI) * 56, q.face, 1, { a: 1 - u * 0.6 }); }
      else if (q.k === 'hina') {      // ひなた: はしから跳んできて、星砂をかざし、もどる
        var hx2, hy2 = 238, g2 = 'senbu2', fc = q.face;
        if (u < 0.22) { var v = u / 0.22; hx2 = q.from + (q.x - q.from) * v; hy2 = 238 - Math.sin(v * PI) * 30; g2 = 'jump'; }
        else if (u < 0.78) { hx2 = q.x; }
        else { var v2 = (u - 0.78) / 0.22; hx2 = q.x + (q.from - q.x) * v2; hy2 = 238 - Math.sin(v2 * PI) * 30; g2 = 'jump'; fc = -q.face; }
        shadow(F, hx2, 239, 9, 0.25); hinaAt(F, hx2, hy2, g2, q.t, fc, 1, 0.9);
      }
      else if (q.k === 'eye') { for (var i2 = 0; i2 < 10; i2++) { var an2 = i2 / 10 * PI * 2 + u * 4; F.fillStyle = i2 % 2 ? '#ffe46a' : '#ffffff'; F.globalAlpha = 1 - u; F.fillRect(Math.round(q.x + Math.cos(an2) * (10 + u * 26)), Math.round(q.y + Math.sin(an2) * (10 + u * 26)), 2, 2); } F.globalAlpha = 1; }
    });
  }
  // カットインの間は、戦いの場を暗くする
  function cutDark(Z) {
    var c = Z.cut; if (!c) return Z.sup ? 0.3 : 0;
    var a = Math.min(1, c.t / 4, (c.T - c.t) / 6); return (c.k === 'cross' ? 0.72 : 0.6) * Math.max(0, a);
  }

  // ================================================================ HUD（1920x1080）
  function bar(g2, x, y, w, h, v, c1, c2, rv, rtl) {
    g2.fillStyle = 'rgba(10,6,30,0.85)'; g2.fillRect(x - 3, y - 3, w + 6, h + 6);
    var vw = Math.round(w * clamp(v, 0, 1)), rw = Math.round(w * clamp(rv || 0, 0, 1));
    if (rw > 0) { g2.fillStyle = 'rgba(200,40,70,0.7)'; g2.fillRect(rtl ? x + w - vw - rw : x + vw, y, rw, h); }
    var gr = g2.createLinearGradient(x, 0, x + w, 0); gr.addColorStop(0, c1); gr.addColorStop(1, c2 || c1); g2.fillStyle = gr; g2.fillRect(rtl ? x + w - vw : x, y, vw, h);
    g2.fillStyle = 'rgba(255,255,255,0.25)'; g2.fillRect(rtl ? x + w - vw : x, y, vw, Math.max(2, h * 0.3));
    g2.strokeStyle = 'rgba(255,255,255,0.85)'; g2.lineWidth = 2; g2.strokeRect(x - 1, y - 1, w + 2, h + 2);
  }
  function box(g2, x, y, w, h, line, a) { g2.fillStyle = 'rgba(16,10,44,' + (a || 0.82) + ')'; g2.fillRect(x, y, w, h); g2.strokeStyle = line || '#bff6ff'; g2.lineWidth = 3; g2.strokeRect(x, y, w, h); }
  function faceBox(g2, who, x, y, w, h, mood) {
    var U = R.UI;
    g2.fillStyle = '#1a1030'; g2.fillRect(x, y, w, h);
    if ((who === 'kurenai' || who === 'aoi') && U.drawFace && U.drawFace(g2, who, mood || 'normal', 'hud', x, y, w, h)) return;
    var im = FACE[who];
    if (ready(im)) { var sw = im.naturalWidth * 0.8, sh = sw * h / w; g2.drawImage(im, (im.naturalWidth - sw) / 2, Math.max(0, (im.naturalHeight - sh) * 0.3), sw, Math.min(sh, im.naturalHeight), x, y, w, h); return; }
    U.T(g2, NM[who] || '?', x + w / 2, y + h * 0.66, Math.round(h * 0.5), COL[who] || '#ffffff', 'center', U.font, '#120a30', 4);
  }
  function foeFace(g2, e, x, y, w, h) {
    var U = R.UI;
    g2.fillStyle = '#1a1030'; g2.fillRect(x, y, w, h);
    if (e.T.look === 'noma') {
      var im = R.IMG.nomaIcons, D = window.REBELL_NOMA, i = e.ko || e.st === 'hit' || e.st === 'stag' ? 2 : e.st === 'laugh' ? 3 : e.T.rage ? 1 : 0;
      if (ready(im) && D && D.iconSize) { g2.drawImage(im, i * D.iconSize[0], 0, D.iconSize[0], D.iconSize[1], x, y, w, h); return; }
    }
    // 兵: 帝国の紋（深紅に金）
    crest(g2, x + w / 2, y + h / 2, Math.min(w, h) / 2 - 8, e.T.col);
  }
  function crest(g2, cx, cy, r, col) {
    var sm = g2.imageSmoothingEnabled; g2.imageSmoothingEnabled = true;
    g2.drawImage(sprOf('k' + r + col, r * 2, r * 2, 1.25, function (g) {
      g.translate(r, r); g.fillStyle = '#5a1020'; g.fillRect(-r, -r, r * 2, r * 2); g.fillStyle = '#e0b040';
      g.beginPath(); g.moveTo(0, -r + 8); g.lineTo(r - 12, 0); g.lineTo(0, r - 8); g.lineTo(-r + 12, 0); g.closePath(); g.fill();
      g.fillStyle = col; g.fillRect(-r * 0.18, -r * 0.18, r * 0.36, r * 0.36);
    }), cx - r, cy - r, r * 2, r * 2);
    g2.imageSmoothingEnabled = sm;
  }
  // 操作の表（すること・キーボード・タッチ・パッド。61_kit.js の U.keys）
  var KEYS = [['歩く・ガード', '← →（相手と逆でガード）', '◀ ▶（相手と逆でガード）', '十字 ← →（相手と逆でガード）'], ['弱 ・ 強', 'J ・ K', '弱 ・ 強', 'X ・ Y'], ['投げ', '近くで → ＋ K', '近くで ▶ ＋ 強', '近くで → ＋ Y'], ['必殺技', '↓ ＋ K（ゲージ 1 本）', '▼ ＋ 強（ゲージ 1 本）', '↓ ＋ Y（ゲージ 1 本）'], ['対空', '↑ ＋ K', '▲ ＋ 強', '↑ ＋ Y'], ['跳ぶ ・ ステップ', 'Space ・ L', '跳ぶ ・ ステップ', 'A ・ B'], ['交代 ・ 援護 ・ 交錯', 'Q ・ U ・ F', '交代 ・ 援護 ・ 交錯', 'LB ・ LT ・ LB＋RB']];
  // 戦いの場の位置 → HUD の位置（カメラの寄りを入れる）
  function w2s(x, y) { var V = C.view(); return [(x - V.left) * V.z * 4, (y - V.top) * V.z * 4]; }

  // ---------------------------------------------------------------- カットイン
  // 斜めの帯（y0 = 上のふち、h = 高さ、sk = かたむき）の形
  function bandPath(g2, y0, h, sk) { g2.beginPath(); g2.moveTo(-80, y0 + sk); g2.lineTo(2000, y0 - sk); g2.lineTo(2000, y0 + h - sk); g2.lineTo(-80, y0 + h + sk); g2.closePath(); }
  function bandEdge(g2, y0, h, sk, col) {
    [[y0 + sk, y0 - sk], [y0 + h + sk, y0 + h - sk]].forEach(function (e) { g2.lineWidth = 8; g2.strokeStyle = '#ffffff'; g2.beginPath(); g2.moveTo(-80, e[0]); g2.lineTo(2000, e[1]); g2.stroke(); g2.lineWidth = 3; g2.strokeStyle = col; g2.beginPath(); g2.moveTo(-80, e[0] + 7); g2.lineTo(2000, e[1] + 7); g2.stroke(); });
  }
  function speedLines(g2, y0, h, t, dir, col, a) {
    g2.save(); g2.globalCompositeOperation = 'lighter';
    for (var i = 0; i < 10; i++) { g2.globalAlpha = a * 0.32; g2.fillStyle = i % 2 ? col : '#ffffff'; var lx = ((t * 80 * dir + i * 290 + i * i * 37) % 2400 + 2400) % 2400 - 240; g2.fillRect(lx, y0 + 12 + i * (h - 24) / 10, 240 + (i % 3) * 80, 3 + (i % 3)); }
    g2.restore();
  }
  // 顔の帯（紅・蒼）。dir = 1 は左から、-1 は右から
  function heroBand(g2, who, y0, h, sk, k, a, t, faceX, faceW) {
    var col = C.HB[who].col, blue = who === 'aoi', dark = blue ? '#06123a' : '#2a0624', dir = blue ? -1 : 1;
    g2.save(); g2.globalAlpha = a; g2.translate((1 - k) * 2100 * -dir, 0);
    bandPath(g2, y0, h, sk); g2.save(); g2.clip();
    var gr = g2.createLinearGradient(0, y0 - sk, 0, y0 + h + sk); gr.addColorStop(0, dark); gr.addColorStop(1, blue ? '#16348a' : '#6a1450'); g2.fillStyle = gr; g2.fillRect(-80, y0 - sk - 10, 2100, h + sk * 2 + 20);
    if (R.UI.drawFace) R.UI.drawFace(g2, who, 'anger', 'band', faceX, y0 - sk, faceW, h + sk * 2);
    var fg = g2.createLinearGradient(faceX, 0, faceX + 220, 0); fg.addColorStop(0, dark); fg.addColorStop(1, 'rgba(0,0,0,0)'); g2.fillStyle = fg; g2.fillRect(faceX - 2, y0 - sk - 10, 222, h + sk * 2 + 20);
    fg = g2.createLinearGradient(faceX + faceW - 220, 0, faceX + faceW, 0); fg.addColorStop(0, 'rgba(0,0,0,0)'); fg.addColorStop(1, dark); g2.fillStyle = fg; g2.fillRect(faceX + faceW - 220, y0 - sk - 10, 224, h + sk * 2 + 20);
    speedLines(g2, y0 - sk, h + sk * 2, t, dir, col, 1);
    g2.restore();
    bandEdge(g2, y0, h, sk, col);
    g2.restore();
  }
  function spCut(g2, c) {
    var U = R.UI, who = c.who, col = C.HB[who].col, blue = who === 'aoi', k = R.ease(clamp(c.t / 7, 0, 1)), a = clamp((c.T - c.t) / 6, 0, 1);
    var y0 = 380, h = 280, sk = 56;
    heroBand(g2, who, y0, h, sk, k, a, c.t, blue ? 980 : 140, 860);
    g2.save(); g2.globalAlpha = a * k; var nx = blue ? 520 : 1400, zoom = 1 + Math.max(0, 1 - c.t / 10) * 0.6;
    g2.translate(nx, y0 + h / 2 + 30); g2.scale(zoom, zoom);
    U.T(g2, '必殺技', 0, -96, 34, '#ffffff', 'center', U.font, '#120a30', 5);
    U.T(g2, c.name, 0, 40, 132, col, 'center', U.MIN || U.font, '#ffffff', 10);
    g2.restore();
  }
  function crossCut(g2, c) {
    var U = R.UI, t = c.t, a = clamp((c.T - t) / 8, 0, 1);
    heroBand(g2, 'kurenai', 140, 270, 50, R.ease(clamp(t / 8, 0, 1)), a, t, 900, 900);
    heroBand(g2, 'aoi', 650, 270, 50, R.ease(clamp((t - 6) / 8, 0, 1)), a, t, 120, 900);
    if (t >= 20) {
      var k2 = R.ease(clamp((t - 20) / 8, 0, 1)), s = 1 + (1 - k2) * 1.6, chars = ['紅', '蒼', '交', '錯'], cols = ['#ff4fb0', '#37e6ff', '#ff7ad1', '#7af3ff'];
      if (t < 26) { g2.fillStyle = 'rgba(255,255,255,' + (0.6 * (1 - (t - 20) / 6)) + ')'; g2.fillRect(0, 0, 1920, 1080); }
      g2.save(); g2.globalAlpha = a * k2; g2.translate(960, 560); g2.scale(s, s);
      g2.fillStyle = 'rgba(10,4,24,0.7)'; g2.fillRect(-560, -120, 1120, 210);
      for (var i = 0; i < 4; i++) U.T(g2, chars[i], -330 + i * 220, 40, 170, cols[i], 'center', U.MIN || U.font, '#ffffff', 12);
      U.T(g2, 'C R O S S   R E B E L L I O N', 0, 82, 30, '#ffffff', 'center', U.SERIF || U.font, '#120a30', 6);
      g2.restore();
    }
  }
  function nomaCut(g2, c) {
    var U = R.UI, t = c.t, k = R.ease(clamp(t / 8, 0, 1)), a = clamp((c.T - t) / 8, 0, 1), y0 = 330, h = 340, sk = 60, col = '#ff8ad0';
    g2.save(); g2.globalAlpha = a; g2.translate((1 - k) * 2100, 0);
    bandPath(g2, y0, h, sk); g2.save(); g2.clip();
    var gr = g2.createLinearGradient(0, y0 - sk, 0, y0 + h + sk); gr.addColorStop(0, '#20030f'); gr.addColorStop(1, '#6a0c36'); g2.fillStyle = gr; g2.fillRect(-80, y0 - sk - 10, 2100, h + sk * 2 + 20);
    g2.fillStyle = 'rgba(255,60,120,0.08)'; for (var sx = -200; sx < 2000; sx += 90) { g2.beginPath(); g2.moveTo(sx, y0 - sk); g2.lineTo(sx + 40, y0 - sk); g2.lineTo(sx - 60, y0 + h + sk); g2.lineTo(sx - 100, y0 + h + sk); g2.closePath(); g2.fill(); }      // 警告のしま
    var im = NPIC.shout || NPIC.attack;
    if (ready(im)) { var ph = h + sk * 2, pw = ph * im.naturalWidth / im.naturalHeight; g2.imageSmoothingEnabled = true; g2.drawImage(im, 1840 - pw, y0 - sk, pw, ph); var fg = g2.createLinearGradient(1840 - pw, 0, 1840 - pw + 200, 0); fg.addColorStop(0, '#3a0620'); fg.addColorStop(1, 'rgba(0,0,0,0)'); g2.fillStyle = fg; g2.fillRect(1840 - pw - 2, y0 - sk - 10, 204, ph + 20); }
    speedLines(g2, y0 - sk, h + sk * 2, t, -1, col, 1);
    g2.restore();
    bandEdge(g2, y0, h, sk, col);
    U.T(g2, '野間舌卿', 560, y0 + 70, 40, '#ffffff', 'center', U.MIN || U.font, '#120a30', 6);
    U.T(g2, '出力解放', 560, y0 + 210, 130, col, 'center', U.MIN || U.font, '#ffffff', 10);
    var L = C.SAY.nomaFinal; if (L) U.T(g2, L[1], 560, y0 + 292, 38, '#ffe46a', 'center', U.font, '#120a30', 6);
    g2.restore();
  }
  function drawCut(g2, Z) { var c = Z.cut; if (!c) return; if (c.k === 'sp') spCut(g2, c); else if (c.k === 'cross') crossCut(g2, c); else if (c.k === 'noma') nomaCut(g2, c); }

  // ---------------------------------------------------------------- 勝負の前の「VS」の画面
  function vsCard(g2, Z) {
    var U = R.UI, b = C.BT[Z.bi], e = Z.e, t = Z.stT, T = Z.vsT, kin = R.ease(clamp(t / 14, 0, 1)), out = R.ease(clamp((t - (T - 14)) / 14, 0, 1)), wo = out * 2200;
    g2.save();
    g2.fillStyle = 'rgba(6,2,20,' + (0.9 * (1 - out)) + ')'; g2.fillRect(0, 0, 1920, 1080);
    // 左: 紅と蒼
    g2.save(); g2.translate(-(1 - kin) * 1300 - wo, 0);
    g2.beginPath(); g2.moveTo(0, 0); g2.lineTo(1040, 0); g2.lineTo(880, 1080); g2.lineTo(0, 1080); g2.closePath(); g2.save(); g2.clip();
    var gr = g2.createLinearGradient(0, 0, 900, 1080); gr.addColorStop(0, '#3a0a30'); gr.addColorStop(1, '#0a1a4a'); g2.fillStyle = gr; g2.fillRect(0, 0, 1100, 1080);
    [['kurenai', 170], ['aoi', 560]].forEach(function (q) {
      if (R.UI.drawFace) R.UI.drawFace(g2, q[0], 'anger', 'band', 0, q[1], 960, 330);
      var fg = g2.createLinearGradient(0, q[1], 0, q[1] + 330); fg.addColorStop(0, 'rgba(10,4,24,0.55)'); fg.addColorStop(0.2, 'rgba(10,4,24,0)'); fg.addColorStop(0.8, 'rgba(10,4,24,0)'); fg.addColorStop(1, 'rgba(10,4,24,0.55)'); g2.fillStyle = fg; g2.fillRect(0, q[1], 1000, 330);
      g2.fillStyle = C.HB[q[0]].col; g2.fillRect(0, q[1] + 326, 1000, 6);
    });
    speedLines(g2, 0, 1080, t, 1, '#ff9ad0', 0.6);
    g2.restore();
    g2.lineWidth = 10; g2.strokeStyle = '#ffffff'; g2.beginPath(); g2.moveTo(1040, 0); g2.lineTo(880, 1080); g2.stroke();
    U.T(g2, '紅', 90, 300, 110, C.HB.kurenai.col, 'center', U.MIN || U.font, '#ffffff', 10);
    U.T(g2, '蒼', 90, 690, 110, C.HB.aoi.col, 'center', U.MIN || U.font, '#ffffff', 10);
    g2.restore();
    // 右: 相手
    g2.save(); g2.translate((1 - kin) * 1300 + wo, 0);
    g2.beginPath(); g2.moveTo(1040, 0); g2.lineTo(1920, 0); g2.lineTo(1920, 1080); g2.lineTo(880, 1080); g2.closePath(); g2.save(); g2.clip();
    gr = g2.createLinearGradient(1920, 0, 1000, 1080); gr.addColorStop(0, '#4a0a1a'); gr.addColorStop(1, '#14061e'); g2.fillStyle = gr; g2.fillRect(860, 0, 1060, 1080);
    if (e.T.look === 'noma') {
      var im = b.count ? NPIC.shout : NPIC.laugh;
      if (ready(im)) { var ph = 760, pw = ph * im.naturalWidth / im.naturalHeight; g2.imageSmoothingEnabled = true; g2.drawImage(im, 1920 - pw + 40, 120, pw, ph); }
    } else {
      g2.save(); g2.globalAlpha = 0.35; g2.translate(1460, 470); g2.rotate(0.12); crest(g2, 0, 0, 330, e.T.col); g2.restore();
      var S = R.SPR.kcap, f = S && S.stance ? S.stance[1] : null;
      if (f) { var cimg = recolor(f, e.T.col); g2.imageSmoothingEnabled = false; g2.save(); g2.translate(1450, 860); var ks = 7 * (e.T.k || 1); g2.scale(-ks, ks); g2.drawImage(cimg, -f.ox, -f.oy); g2.restore(); }
    }
    speedLines(g2, 0, 1080, t, -1, '#ff8ad0', 0.5);
    g2.restore();
    g2.lineWidth = 10; g2.strokeStyle = '#ffffff'; g2.beginPath(); g2.moveTo(1040, 0); g2.lineTo(880, 1080); g2.stroke();
    U.T(g2, e.n, 1860, 940, 76, e.T.boss ? '#ff8ad0' : COL[e.key] || '#ffffff', 'right', U.MIN || U.font, '#120a30', 10);
    g2.restore();
    // まん中の「VS」
    var vk = R.ease(clamp((t - 8) / 8, 0, 1)), vs = 1 + (1 - vk) * 2.4;
    if (vk > 0) {
      g2.save(); g2.globalAlpha = vk * (1 - out); g2.translate(960, 560); g2.scale(vs, vs); g2.rotate(-0.08);
      g2.font = 'italic bold 230px ' + (U.SERIF || 'serif'); g2.textAlign = 'center'; g2.lineJoin = 'round';
      g2.lineWidth = 26; g2.strokeStyle = '#120a30'; g2.strokeText('VS', 0, 80);
      var vg = g2.createLinearGradient(0, -90, 0, 80); vg.addColorStop(0, '#ffffff'); vg.addColorStop(0.55, '#ffe46a'); vg.addColorStop(1, '#ff8a4a'); g2.fillStyle = vg; g2.fillText('VS', 0, 80);
      g2.restore();
      if (t >= 14 && t < 20) { g2.fillStyle = 'rgba(255,255,255,' + (0.5 * (1 - (t - 14) / 6)) + ')'; g2.fillRect(0, 0, 1920, 1080); }
    }
    // 勝負の名前
    g2.globalAlpha = kin * (1 - out) * (Z.paused ? 0 : 1);      // 一時停止のメニューと重ならないように
    g2.fillStyle = 'rgba(10,4,24,0.8)'; g2.fillRect(560, 960, 800, 110); g2.fillStyle = b.boss ? '#ff8ad0' : '#bff6ff'; g2.fillRect(560, 960, 800, 4);
    U.T(g2, b.name, 960, 1018, 52, '#ffe46a', 'center', U.MIN || U.font, '#120a30', 8);
    U.T(g2, b.sub, 960, 1056, 24, '#ffffff', 'center', U.font, '#120a30', 4);
    if (Z.lostNow) U.T(g2, '再戦', 960, 120, 56, '#ff9ab0', 'center', U.MIN || U.font, '#120a30', 8);
    if (t > 20) U.T(g2, (I.touchOn ? '弱' : I.usePad ? 'X' : 'ENTER') + ' で とばす', 1890, 1060, 22, '#bff6ff', 'right', U.font, '#120a30', 3);
    g2.globalAlpha = 1;
    g2.restore();
  }

  function hud(g2) {
    var U = R.UI, Z = C.z(); if (!Z) return;
    if (G.state !== 'shoot' || Z.st === 'talk' || Z.st === 'done') return;
    var t = Z.t, p = C.hero(), q = C.partner(), e = Z.e, B = C.BT[Z.bi];
    if (!p || !e) return;
    if (Z.st === 'vs') { vsCard(g2, Z); if (Z.paused) U.pause(g2, { rows: KEYS }); return; }
    // 左上: 二人
    var mood = p.ko ? 'sad' : p.hp < p.max * 0.3 || p.st === 'hit' ? 'damage' : Z.st === 'win' ? 'joy' : 'normal';
    box(g2, 16, 14, 150, 104, C.HB[p.key].col); faceBox(g2, p.key, 22, 20, 138, 92, mood);
    U.T(g2, p.n, 186, 52, 34, C.HB[p.key].col, 'left', U.MIN || U.font, '#120a30', 5);
    bar(g2, 260, 30, 560, 30, p.hp / p.max, '#ffe46a', '#ff8a4a', p.rec / p.max);
    if (q) {
      faceBox(g2, q.key, 186, 70, 60, 42, q.ko ? 'sad' : 'normal'); if (q.ko) { g2.fillStyle = 'rgba(0,0,0,0.5)'; g2.fillRect(186, 70, 60, 42); }
      bar(g2, 260, 84, 300, 14, q.hp / q.max, '#9a9ab8', '#c8c8e0', q.rec / q.max);
      var sw = q.ko ? 'たおれている' : Z.swCd > 0 ? '交代まで ' + Math.ceil(Z.swCd / 60) : '交代できる';
      U.T(g2, sw, 580, 98, 20, q.ko ? '#ff9ab0' : Z.swCd > 0 ? '#9a9ab8' : '#9affc8', 'left', U.font, '#120a30', 3);
    }
    // 右上: 相手
    box(g2, 1754, 14, 150, 104, e.T.boss ? '#ff8ad0' : '#bff6ff'); foeFace(g2, e, 1760, 20, 138, 92);
    U.T(g2, e.n, 1734, 102, 34, e.T.boss ? '#ff8ad0' : '#ffffff', 'right', U.MIN || U.font, '#120a30', 5);
    bar(g2, 1100, 30, 600, 30, e.hp / e.max, '#ff5a8a', '#ff9ad0', 0, true);
    U.T(g2, B.sub, 1100, 98, 20, '#bff6ff', 'left', U.font, '#120a30', 3);
    // まん中: のこり時間（最後は打ち上げのカウントダウン）
    var sec = Math.ceil(Z.time / 60);
    if (B.count) {
      box(g2, 846, 10, 228, 104, '#ff5a6a');
      U.T(g2, '打ち上げまで', 960, 42, 22, '#ffc0c8', 'center', U.font, '#120a30', 3);
      U.T(g2, 'T-' + Math.floor(sec / 60) + ':' + ('0' + (sec % 60)).slice(-2), 960, 98, 50, sec <= 30 && (t >> 4) % 2 ? '#ffffff' : '#ff5a6a', 'center', U.font, '#120a30', 6);
    } else {
      box(g2, 890, 10, 140, 104, '#ffd84a');
      U.T(g2, String(sec), 960, 92, 64, sec <= 10 && (t >> 4) % 2 ? '#ff5a6a' : '#ffffff', 'center', U.font, '#120a30', 7);
    }
    // 左下: ゲージ
    var bars = Math.floor(Z.meter / 100);
    U.T(g2, 'ゲージ', 40, 1000, 22, '#ffe98a', 'left', U.font, '#120a30', 3);
    for (var i = 0; i < 3; i++) { var v = clamp((Z.meter - i * 100) / 100, 0, 1); g2.fillStyle = 'rgba(10,6,30,0.85)'; g2.fillRect(126 + i * 156, 980, 150, 26); g2.fillStyle = v >= 1 ? (bars >= 3 && (t >> 3) % 2 ? '#ffffff' : '#ffd84a') : '#8a7a3a'; g2.fillRect(126 + i * 156, 980, Math.round(150 * v), 26); g2.strokeStyle = '#ffffff'; g2.lineWidth = 2; g2.strokeRect(125 + i * 156, 979, 152, 28); }
    var tc = I.touchOn, pd = I.usePad;
    U.T(g2, '必殺技 ' + (tc ? '▼＋強' : pd ? '↓＋Y' : '↓＋K'), 128, 1046, 22, bars >= 1 ? '#ffffff' : '#6a6a8a', 'left', U.font, '#120a30', 3);
    U.T(g2, tc ? '紅蒼「交錯」' : '紅蒼交錯 ' + (pd ? 'LB＋RB' : 'F'), 400, 1046, 22, bars >= 3 && !q.ko ? '#ff9ad0' : '#6a6a8a', 'left', U.font, '#120a30', 3);
    // 右下: 援護（咲・ひなた）
    ['saki', 'hinata'].forEach(function (k, n) {
      var x = 1560 + n * 170, y = 952, cd = Z.asCd[k], T = k === 'saki' ? 900 : 1200;
      box(g2, x, y, 150, 104, Z.asNext === k && cd <= 0 ? '#ffffff' : COL[k]); faceBox(g2, k, x + 6, y + 6, 138, 92, '');
      if (cd > 0) { g2.fillStyle = 'rgba(6,2,20,0.7)'; g2.fillRect(x + 6, y + 6, 138, Math.round(92 * cd / T)); U.T(g2, String(Math.ceil(cd / 60)), x + 75, y + 70, 40, '#ffffff', 'center', U.font, '#120a30', 5); }
    });
    U.T(g2, I.touchOn ? '「援護」' : '援護 ' + (I.usePad ? 'LT' : 'U'), 1890, 940, 22, '#bff6ff', 'right', U.font, '#120a30', 3);
    // コンボ
    if (Z.combo >= 2 && Z.st === 'fight') { var cz = 1 + Math.max(0, 6 - Z.comboT) * 0.05; g2.save(); g2.translate(60, Z.bi === 0 ? 500 : 340); g2.scale(cz, cz); U.T(g2, Z.combo + ' HIT', 0, 0, 64, '#ffd84a', 'left', U.MIN || U.font, '#120a30', 8); U.T(g2, 'COMBO', 4, 38, 24, '#ffffff', 'left', U.font, '#120a30', 4); g2.restore(); }
    // 点火試験の警告
    if (Z.fire && Z.fire.t < Z.fire.warn && (t >> 3) % 2) { box(g2, 700, 236, 520, 64, '#ff6a3a', 0.75); U.T(g2, '点火試験 ―― 光る床から離れて！', 960, 280, 30, '#ffb070', 'center', U.font, '#120a30', 5); }
    // 星砂の目: 相手の次の技
    if (Z.eye > 0 && e.next && e.T.moves[e.next] && !e.ko) {
      var nm = e.T.moves[e.next].name || { thrust: '突き', bash: '盾うち', combo: '連撃', moon: '大振り', senpu: '回転斬り', leap: '跳び斬り', combo3: '三連打', jab: '小突き' }[e.next] || e.next;
      var es = w2s(e.x, e.y - e.h * (e.T.k || 1));
      box(g2, es[0] - 130, es[1] - 120, 260, 56, '#ffe46a', 0.75); U.T(g2, '次: ' + nm, es[0], es[1] - 80, 28, '#ffe46a', 'center', U.font, '#120a30', 4);
    }
    // はじめの勝負だけ: 操作の一覧
    if (Z.bi === 0 && (Z.st === 'intro' || Z.st === 'fight') && !Z.paused && !Z.banner) U.keys(g2, { x: 16, y: 134, w: 520, rows: KEYS, title: '操作', px: 21, lh: 34, c: '#bff6ff', kc: '#ffe98a', fill: 'rgba(16,10,44,0.7)', t: 0 });
    // ふき出し
    if (Z.speech && !Z.paused) { var Sp = Z.speech; U.say(g2, { x: 560, y: 130, w: 800, h: 100, nm: NM[Sp.who], c: COL[Sp.who], text: Sp.text, px: 28, npx: 26, min: 26, a: Math.min(1, Sp.t / 12), down: true, fw: 104, fh: 80, face: function (g3, x, y, w, h) { faceBox(g3, Sp.who, x, y, w, h, ''); } }); }
    drawCut(g2, Z);
    U.pops(g2, Z.pops, function (q2) { var ps = w2s(q2.x, q2.y), pz = q2.big ? 1 + Math.max(0, q2.t - q2.T + 6) * 0.08 : 1; return [ps[0], ps[1] - (q2.T - q2.t) * 1.6, (q2.big ? 54 : 40) * pz, q2.c, q2.t / 12, 7]; });
    if (Z.banner) U.ribbon(g2, Z.banner, { y: 380 });
    if (Z.st === 'lost' || (Z.st === 'over' && Z.stT > 60) || (Z.st === 'late' && Z.stT > 60)) { g2.fillStyle = 'rgba(10,4,24,' + Math.min(0.55, (Z.stT - 60) / 80) + ')'; g2.fillRect(0, 0, 1920, 1080); }
    if (Z.paused) U.pause(g2, { rows: KEYS });
  }

  // ================================================================ 入口
  R.UchinouraDraw = {
    setup: setup,
    draw: function (F, SCALE) {
      if (!C) setup();
      var Z = C.z(); if (!Z) return; Zr = Z;
      F.save();
      var t = Z.t + Z.idleT, V = C.view(), talk = Z.st === 'talk' || Z.st === 'done';
      var ox = Z.shake > 0.5 ? Math.round((Math.random() - 0.5) * Z.shake) : 0, oy = Z.shake > 0.5 ? Math.round((Math.random() - 0.5) * Z.shake) : 0;
      F.setTransform(1, 0, 0, 1, 0, 0); F.globalAlpha = 1; F.globalCompositeOperation = 'source-over'; F.imageSmoothingEnabled = false;
      // 背景の 3 枚（遠景はゆらさない。中景・近景と人物はゆれる）
      ['far', 'mid', 'near'].forEach(function (L) {
        var T = layerT(V, FAC[L]), sx = L === 'far' ? 0 : ox, sy = L === 'far' ? 0 : oy;
        F.setTransform(SCALE * T.z, 0, 0, SCALE * T.z, (-T.left * T.z + sx) * SCALE, (-T.top * T.z + sy) * SCALE); F.imageSmoothingEnabled = false;
        var c = layerOf(Z.bg, L); if (c) F.drawImage(c, 0, 0);
        var A = ANIM[Z.bg]; if (A && A[L]) A[L](F, Z, t);
      });
      // 戦いの場（近景と同じ写し方）
      var Tn = layerT(V, 1);
      F.setTransform(SCALE * Tn.z, 0, 0, SCALE * Tn.z, (-Tn.left * Tn.z + ox) * SCALE, (-Tn.top * Tn.z + oy) * SCALE); F.imageSmoothingEnabled = false;
      if (talk) talkCast(F, Z, t);
      else if (Z.e) {
        var dk = cutDark(Z); if (dk > 0) { F.fillStyle = 'rgba(4,2,16,' + dk + ')'; F.fillRect(-40, -40, W + 80, H + 80); }
        arenaCast(F, Z, t); fxDraw(F, Z, t);
      }
      F.setTransform(1, 0, 0, 1, 0, 0);
      // 最後の 30 秒: 画面のふちが赤く脈打つ（警報）
      var B = C.BT[Z.bi];
      if (!talk && B && B.count && Z.st === 'fight' && Z.time <= 30 * 60) {
        var ra = 0.16 + 0.12 * Math.sin(t * 0.16), vg = F.createRadialGradient(W * SCALE / 2, H * SCALE / 2, H * SCALE * 0.35, W * SCALE / 2, H * SCALE / 2, W * SCALE * 0.62);
        vg.addColorStop(0, 'rgba(255,30,60,0)'); vg.addColorStop(1, 'rgba(255,30,60,' + ra + ')'); F.fillStyle = vg; F.fillRect(0, 0, W * SCALE, H * SCALE);
      }
      if (Z.flash > 0) { F.fillStyle = 'rgba(255,255,255,' + Z.flash + ')'; F.fillRect(0, 0, W * SCALE, H * SCALE); }
      F.restore(); F.setTransform(1, 0, 0, 1, 0, 0);
    },
    hud: function (g2) { if (!C) setup(); var Z = C.z(); if (Z) { Zr = Z; hud(g2); } }
  };
})();

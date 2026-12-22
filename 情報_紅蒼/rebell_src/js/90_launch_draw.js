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
  function grad(x, y0, y1, st) { var gr = x.createLinearGradient(0, y0, 0, y1); st.forEach(function (s) { gr.addColorStop(s[0], s[1]); }); return gr; }
  function ridge(x, base, amp, col, seed, x0, x1, step) {
    x.fillStyle = col; x.beginPath(); x.moveTo(x0 === undefined ? 0 : x0, H);
    for (var i = (x0 || 0); i <= (x1 === undefined ? W : x1); i += (step || 6)) x.lineTo(i, base - amp * (0.5 + 0.5 * Math.sin(i * 0.021 + seed) * Math.cos(i * 0.013 + seed * 2)) - hash(i + seed * 97) * 3);
    x.lineTo(x1 === undefined ? W : x1, H); x.closePath(); x.fill();
  }
  function stars(x, n, y1, seed, dim) { for (var i = 0; i < n; i++) { var a = hash(i * 13 + seed), b = hash(i * 31 + seed * 7); x.fillStyle = 'rgba(255,255,255,' + ((dim || 0.5) + hash(i + seed) * 0.4) + ')'; x.fillRect((a * W) | 0, (b * y1) | 0, 1, 1); } }
  // 山：x0〜x1 に、てっぺん top の山（左右で高さのちがう、急な斜面）
  function mount(x, x0, x1, top, peakX, col) { x.fillStyle = col; x.beginPath(); x.moveTo(x0, H); x.lineTo(x0, top + 70); x.quadraticCurveTo(peakX - 40, top + 6, peakX, top); x.quadraticCurveTo(peakX + 50, top + 4, x1, top + 64); x.lineTo(x1, H); x.closePath(); x.fill(); }
  // 山すそ: 山のはし（X, Y）から、（x1, y1）まで なだらかに下ろす（mount と ridge は、はしが まっすぐ下へ切れるので、見える所には これを足す）
  function foot(x, X, Y, x1, y1, col) { x.fillStyle = col; x.beginPath(); x.moveTo(X, Y); x.quadraticCurveTo(X + (x1 - X) * 0.42, Y + (y1 - Y) * 0.36, x1, y1); x.lineTo(X, y1); x.closePath(); x.fill(); }
  // 山腹を削った台地（平らな段と、白っぽい切り通しの壁）
  function terrace(x, x0, x1, y, col, wall) { x.fillStyle = wall || '#b8b0a0'; x.fillRect(x0, y - 4, x1 - x0, 4); x.fillStyle = col || '#8a9a7a'; x.fillRect(x0 - 2, y, x1 - x0 + 4, 3); }
  // 大きなパラボラアンテナ（皿を斜め上へ向けた形。私の解釈の形）
  function dish(x, cx, by, s, col) {
    col = col || '#f0f2f4';
    x.fillStyle = '#8a8e96'; x.fillRect(cx - 2 * s, by - 10 * s, 4 * s, 10 * s); x.fillRect(cx - 6 * s, by - 2 * s, 12 * s, 2 * s);
    x.save(); x.translate(cx, by - 13 * s); x.rotate(-0.55);
    x.fillStyle = col; x.beginPath(); x.ellipse(0, 0, 13 * s, 5 * s, 0, PI, PI * 2); x.closePath(); x.fill();
    x.fillStyle = 'rgba(120,130,150,0.55)'; x.beginPath(); x.ellipse(0, -0.5 * s, 10 * s, 3 * s, 0, PI, PI * 2); x.closePath(); x.fill();
    x.strokeStyle = '#b8bcc4'; x.lineWidth = Math.max(1, s * 0.8); x.beginPath(); x.moveTo(-9 * s, -1 * s); x.lineTo(0, -10 * s); x.lineTo(9 * s, -1 * s); x.stroke();
    x.restore();
  }
  function house(x, X, Y, w, h, roof, wall) { x.fillStyle = wall || '#d8d0c0'; x.fillRect(X, Y - h, w, h); x.fillStyle = roof || '#6a5a7a'; x.beginPath(); x.moveTo(X - 1, Y - h); x.lineTo(X + w / 2, Y - h - 3); x.lineTo(X + w + 1, Y - h); x.closePath(); x.fill(); }
  // 帝国の打ち上げ台（足場の塔。作り話）。灯りは動く絵（gantryLights）で
  function gantry(x, cx, by, h) {
    x.fillStyle = '#2a1a2e'; x.fillRect(cx + 16, by - h, 8, h); x.fillRect(cx - 24, by - h * 0.55, 6, h * 0.55);
    x.strokeStyle = '#4a2a3e'; x.lineWidth = 1;
    for (var y = by - h; y < by; y += 8) { x.beginPath(); x.moveTo(cx + 16, y); x.lineTo(cx + 24, y + 8); x.moveTo(cx + 24, y); x.lineTo(cx + 16, y + 8); x.stroke(); }
    for (var y2 = by - 6; y2 > by - h; y2 -= 18) { x.fillStyle = '#3a2232'; x.fillRect(cx + 4, y2, 12, 2); }
    x.fillStyle = '#1e1420'; x.fillRect(cx - 34, by - 6, 68, 6);
    x.fillStyle = '#8a1428'; x.fillRect(cx + 17, by - h + 4, 6, 8); x.fillStyle = '#e0b040'; x.fillRect(cx + 19, by - h + 7, 2, 2);
  }
  function sea(x, y0, y1, c0, c1, glint) {
    x.fillStyle = grad(x, y0, y1, [[0, c0], [1, c1]]); x.fillRect(0, y0, W, y1 - y0);
    for (var i = 0; i < 70; i++) { var yy = y0 + 2 + hash(i * 7) * (y1 - y0 - 3), xx = hash(i * 11) * W; x.fillStyle = glint || 'rgba(255,255,255,0.18)'; x.fillRect(xx | 0, yy | 0, 3 + (hash(i) * 6 | 0), 1); }
  }

  // ================================================================ 背景（遠景 far・中景 mid・近景 near の 3 枚。寄ると、奥ほどゆっくりずれる）
  var FAC = { far: 0.2, mid: 0.55, near: 1 };
  var LAYERS = {
    // 朝の内之浦の港。東の海から日がのぼる。左の山の山腹に、削った台地とアンテナ（観測所を外から見た姿）。手前は岸壁
    minato: {
      far: function (x) {
        x.fillStyle = grad(x, 0, 150, [[0, '#6c9ee0'], [0.6, '#bcd2ee'], [1, '#f8dcb4']]); x.fillRect(0, 0, W, 150);
        x.fillStyle = 'rgba(255,240,200,0.9)'; x.beginPath(); x.arc(330, 146, 12, PI, PI * 2); x.fill();
        x.fillStyle = 'rgba(255,230,170,0.25)'; x.beginPath(); x.arc(330, 146, 26, PI, PI * 2); x.fill();
        sea(x, 146, 214, '#4a7ab8', '#2a4a7a', 'rgba(255,240,210,0.35)'); x.fillStyle = '#2a4a7a'; x.fillRect(0, 214, W, H - 214);
      },
      mid: function (x) {
        mount(x, 0, 250, 54, 92, '#3e6a48'); foot(x, 249, 117, 372, 186, '#3e6a48'); mount(x, 380, W, 92, 450, '#456e4e'); foot(x, 381, 161, 352, 186, '#456e4e');      // 山すそは、町の うしろまで下ろす
        ridge(x, 150, 20, '#2e5a3c', 2.1, 0, 240); foot(x, 239, 134, 306, 186, '#2e5a3c');
        terrace(x, 46, 112, 120, '#9aa88a'); terrace(x, 120, 178, 136, '#9aa88a'); terrace(x, 70, 130, 100, '#9aa88a');
        x.fillStyle = '#e8e4dc'; x.fillRect(76, 92, 14, 8); x.fillRect(132, 128, 18, 8); x.fillRect(150, 130, 8, 6);
        dish(x, 100, 120, 1.0);
        for (var i = 0; i < 26; i++) house(x, 8 + i * 17 + (hash(i) * 6 | 0), 172 + (hash(i * 3) * 6 | 0), 10 + (hash(i * 5) * 5 | 0), 6 + (hash(i * 9) * 4 | 0), ['#6a5a7a', '#7a4a4a', '#4a5a7a'][i % 3]);
        x.fillStyle = '#5a6a7a'; x.fillRect(0, 178, W, 4);
        sea(x, 182, 222, '#2e5a8a', '#1e3a62', 'rgba(255,255,255,0.22)'); x.fillStyle = '#1e3a62'; x.fillRect(0, 222, W, H - 222);
      },
      near: function (x) {
        x.fillStyle = '#8a8c90'; x.fillRect(0, 222, W, 48); x.fillStyle = '#a6a8ac'; x.fillRect(0, 222, W, 3); x.fillStyle = '#6a6c70';
        for (var j = 0; j < W; j += 40) x.fillRect(j, 225, 1, 45);
        x.fillStyle = '#3a3c40'; [40, 200, 380].forEach(function (b) { x.fillRect(b, 228, 8, 5); x.fillRect(b + 2, 226, 4, 2); });
        x.fillStyle = 'rgba(0,0,0,0.18)'; x.fillRect(0, 252, W, 18);
      }
    },
    // 昼の坂道。左は山腹の切り通しと台地、右の下に内之浦湾。アンテナが近い
    saka: {
      far: function (x) {
        x.fillStyle = grad(x, 0, 160, [[0, '#4a86d8'], [1, '#bcdcf6']]); x.fillRect(0, 0, W, 160);
        sea(x, 150, 200, '#3a72b8', '#2a5a96', 'rgba(255,255,255,0.3)'); x.fillStyle = '#2a5a96'; x.fillRect(0, 200, W, H - 200);
      },
      mid: function (x) {
        mount(x, 0, 300, 40, 120, '#3a6644');
        x.fillStyle = '#3a6644'; x.beginPath(); x.moveTo(299, 104); x.quadraticCurveTo(328, 146, 380, 206); x.lineTo(299, 206); x.closePath(); x.fill();      // 山すそ（湾へ下る）
        terrace(x, 20, 140, 132, '#a0ae90'); terrace(x, 150, 270, 150, '#a0ae90'); terrace(x, 60, 180, 104, '#a0ae90');
        x.fillStyle = '#e6e2da'; x.fillRect(40, 122, 30, 10); x.fillRect(80, 126, 12, 6); x.fillRect(176, 140, 26, 10); x.fillRect(90, 96, 20, 8);
        dish(x, 226, 150, 1.6);
        x.fillStyle = '#5a8a5e'; x.beginPath(); x.moveTo(300, 206); x.quadraticCurveTo(360, 166, 480, 168); x.lineTo(480, 210); x.lineTo(300, 210); x.closePath(); x.fill();
        for (var k = 0; k < 14; k++) house(x, 306 + k * 12, 198 - (k % 3) - Math.max(0, 6 - k) * 2, 7, 4 + (k % 2) * 2, '#7a5a6a');
      },
      near: function (x) {
        x.fillStyle = '#6a6e72'; x.fillRect(0, 200, W, 70); x.fillStyle = '#7e8286'; x.fillRect(0, 200, W, 3);
        x.fillStyle = '#d8dce0'; for (var j = 0; j < W; j += 24) x.fillRect(j, 206, 2, 12); x.fillRect(0, 208, W, 2); x.fillRect(0, 213, W, 2);
        x.fillStyle = '#f0f0e0'; for (var m = 0; m < W; m += 46) x.fillRect(m, 250, 22, 2);
        x.fillStyle = 'rgba(0,0,0,0.15)'; x.fillRect(0, 256, W, 14);
      }
    },
    // 夕方の発射場の台地。東の海の上に紅い月がのぼる。奥の台地に帝国の打ち上げ台
    dai: {
      far: function (x) {
        x.fillStyle = grad(x, 0, 170, [[0, '#1c1440'], [0.55, '#5a2e66'], [1, '#e08a6a']]); x.fillRect(0, 0, W, 170);
        stars(x, 40, 90, 3, 0.3);
        sea(x, 166, 208, '#3a2a5a', '#1e1a3a', 'rgba(255,140,140,0.28)'); x.fillStyle = '#1e1a3a'; x.fillRect(0, 208, W, H - 208);
      },
      mid: function (x) {
        mount(x, 0, 150, 96, 40, '#2a2a3e'); foot(x, 149, 159, 206, 184, '#2a2a3e'); ridge(x, 176, 14, '#26243a', 4.2, 0, 480);
        terrace(x, 150, 330, 170, '#5a5a6a', '#7a7480'); terrace(x, 0, 140, 160, '#5a5a6a', '#7a7480');
        dish(x, 60, 160, 1.2, '#d8d0e0');
        gantry(x, 250, 170, 74);
      },
      near: function (x) {
        x.fillStyle = '#5c5a66'; x.fillRect(0, 208, W, 62); x.fillStyle = '#76747e'; x.fillRect(0, 208, W, 3);
        x.fillStyle = '#d8b040'; for (var j = 10; j < W; j += 30) { x.fillRect(j, 214, 14, 2); }
        x.strokeStyle = 'rgba(255,255,255,0.18)'; x.lineWidth = 1; for (var k = 0; k < W; k += 60) { x.beginPath(); x.moveTo(k, 211); x.lineTo(k - 30, 270); x.stroke(); }
        x.fillStyle = 'rgba(0,0,0,0.2)'; x.fillRect(0, 254, W, 16);
      }
    },
    // 夜の発射台。紅い月は、東の海の低い所に大きく。打ち上げ筒は、場面ごとに動かすので、ここには描かない
    pad: {
      far: function (x) {
        x.fillStyle = grad(x, 0, 180, [[0, '#06041a'], [0.7, '#1a1240'], [1, '#3a1a3a']]); x.fillRect(0, 0, W, 180);
        stars(x, 140, 170, 9, 0.45);
        sea(x, 168, 204, '#20183e', '#100c24', 'rgba(255,90,110,0.3)'); x.fillStyle = '#100c24'; x.fillRect(0, 204, W, H - 204);
      },
      mid: function (x) {
        ridge(x, 178, 10, '#140e24', 7.1, 0, 480);
        gantry(x, 226, 204, 120);
      },
      near: function (x) {
        x.fillStyle = '#2a2632'; x.fillRect(0, 204, W, 66); x.fillStyle = '#4a4656'; x.fillRect(0, 204, W, 3);
        x.strokeStyle = 'rgba(160,150,190,0.22)'; x.lineWidth = 1; for (var j = 0; j < W; j += 12) { x.beginPath(); x.moveTo(j, 208); x.lineTo(j, 270); x.stroke(); } for (var k = 212; k < 270; k += 10) { x.beginPath(); x.moveTo(0, k); x.lineTo(W, k); x.stroke(); }
        x.fillStyle = '#d8b040'; x.fillRect(0, 230, W, 1);
        x.fillStyle = 'rgba(0,0,0,0.25)'; x.fillRect(0, 254, W, 16);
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
  function clouds(F, t, n, y0, y1, sp, col, seed) {
    var sm = F.imageSmoothingEnabled; F.imageSmoothingEnabled = true;
    for (var i = 0; i < n; i++) (function (w) {
      var x = ((hash(i * 13 + seed) * (W + 140) + t * sp * (0.6 + hash(i + seed) * 0.6)) % (W + 140)) - 70, y = y0 + hash(i * 29 + seed) * (y1 - y0), sw = w * 2 + 4, sh = w * 0.72 + 4;
      F.drawImage(sprOf('c' + w.toFixed(3) + col, sw, sh, 5, function (g) {
        g.translate(w + 2, w * 0.42 + 2); g.fillStyle = col; g.beginPath(); g.ellipse(0, 0, w, w * 0.26, 0, 0, PI * 2); g.ellipse(w * 0.4, -w * 0.14, w * 0.5, w * 0.24, 0, 0, PI * 2); g.ellipse(-w * 0.45, 1, w * 0.4, w * 0.18, 0, 0, PI * 2); g.fill();
      }), x - w - 2, y - w * 0.42 - 2, sw, sh);
    })(18 + hash(i * 7 + seed) * 26);
    F.imageSmoothingEnabled = sm;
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
      F.fillStyle = '#f0f0f0'; F.fillRect(X, Y, 24, 5); F.fillStyle = '#2a4a8a'; F.fillRect(X + 2, Y + 4, 20, 2); F.fillStyle = '#d8d8d8'; F.fillRect(X + 14, Y - 6, 6, 6); F.fillStyle = '#8a8a8a'; F.fillRect(X + 6, Y - 12, 1, 12);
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
        clouds(F, t, 5, 18, 90, 0.05, 'rgba(255,255,255,0.75)', 3);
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
      far: function (F, Z, t) { clouds(F, t, 7, 14, 96, 0.07, 'rgba(255,255,255,0.82)', 7); glints(F, t, 152, 198, 36, 'rgba(255,255,255,0.7)', 4); gulls(F, t, 3, 110, 150, 9); },
      mid: function (F, Z, t) { lamp(F, 225, 126, '#ff5a6a', 0.3 + 0.7 * (((t / 30) | 0) % 2)); },      // アンテナの先の灯り
      near: function (F, Z, t) { [30, 170, 330, 450].forEach(function (b, n) { flag(F, b, 206, 30, t, n * 1.7); }); }
    },
    dai: {
      far: function (F, Z, t) { redMoon(F, 400, 150, 15, t, 0); twinkle(F, t, 18, 90, 4); clouds(F, t, 3, 70, 120, 0.04, 'rgba(255,160,170,0.18)', 2); },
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
    x.fillStyle = '#5a1020'; x.fillRect(-7, -70, 14, 70); x.fillStyle = '#7a1a2c'; x.fillRect(-7, -70, 5, 70);
    x.fillStyle = '#d8a840'; x.fillRect(-8, -12, 16, 3); x.fillRect(-8, -52, 16, 2);
    x.fillStyle = '#3a0a16'; x.beginPath(); x.moveTo(-7, -4); x.lineTo(-14, 4); x.lineTo(-7, 0); x.closePath(); x.fill(); x.beginPath(); x.moveTo(7, -4); x.lineTo(14, 4); x.lineTo(7, 0); x.closePath(); x.fill();
    // 光の芯のかご
    x.fillStyle = '#2a0a14'; x.fillRect(-6, -46, 12, 18);
    if (core) { x.save(); x.globalCompositeOperation = 'lighter'; x.fillStyle = 'rgba(120,220,255,' + (0.7 + 0.3 * Math.sin(t * 0.2)) + ')'; x.beginPath(); x.arc(0, -37, 5, 0, PI * 2); x.fill(); x.fillStyle = 'rgba(160,240,255,0.3)'; x.beginPath(); x.arc(0, -37, 10, 0, PI * 2); x.fill(); x.restore(); }
    x.strokeStyle = '#d8a840'; x.lineWidth = 1; for (var j = -46; j <= -28; j += 6) { x.beginPath(); x.moveTo(-6, j); x.lineTo(6, j); x.stroke(); }
    x.fillStyle = '#d8a840'; x.beginPath(); x.moveTo(-7, -70); x.lineTo(0, -86); x.lineTo(7, -70); x.closePath(); x.fill();
    x.fillStyle = '#8a1428'; x.beginPath(); x.moveTo(-5, -70); x.lineTo(0, -82); x.lineTo(5, -70); x.closePath(); x.fill();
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

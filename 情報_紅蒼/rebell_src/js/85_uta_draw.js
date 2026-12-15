// 第4章 第5話「百合ヶ浜」の絵（85_uta.js の R.Uta が呼ぶ。2026-12-13。中身は私の解釈）。
//   背景（480x270 の粗い絵）: 夜明け前の海・青い月と紅い月・沖の帝国の船・白い砂の浜・海の上の「月の門」（潮が満ちるほど、輪が閉じて光る）・満ちてくる潮。
//   人物（細かい層）: 左に紅と蒼、右に角崎卿（REBELL_KADO.battle の戦うコマ）、まん中の奥に ひなた・ひまり・レオナ・咲。終わりの会話で、海の上にルイ。
//   HUD（1920x1080）: 二つの段と音符・札・潮と星砂・角崎卿の番の数・ひとこと。
//   2026-12-16（「第4章の角崎戦をもっと古文や和風っぽい雰囲気にして、エモくしてください」。絵はどれもコードで描く。私の解釈）:
//     札 = 和紙に墨。呪の番の歌は、右の色紙に縦書きの散らし書き。段 = 紫紙（紅）と紺紙（蒼）に金泥の青海波、斬る輪は金泥の円相。
//     「良」と判「左勝」「右勝」は朱印。幕開きは和紙の帯に大きな墨の字。呪の番の間は、角崎卿の右に歌の短冊（上の句は紫の墨、下の句は墨。
//     結びを返すと「返」の印が押されて、短冊が二つに斬れる）と、段の上に「上の句」「下の句」の目じるし。背景の空に、絵巻の金の霞（すやり霞）。
//     決着の余韻 = 十番の歌（小町）が、夜空に縦書きで一行ずつ浮かび、判「左勝」が押され、やがて潮へ溶けていく。
//   2026-12-16（「最後にやられるシーンで俳句を詠むシーンを入れてほしい」。私の解釈）: 余韻のあと、角崎卿の一句（haiku）。
//     角崎卿から花びらが寄って色紙（打曇）になり、筆が一行ずつ書く → 名と落款 → 句は花びらになって、月へ。
//     筆文字は、手もとの明朝を、コードで墨らしくしたもの（筆のふるえ・にじみ・かすれ・墨だまり。ぬれた墨は少し濃い）。新しいフォントは使わない。
(function () {
  'use strict';
  var R = window.REBELL, G = R.game, I = R.input, PI = Math.PI, W = 480, H = 270, clamp = R.clamp || function (v, a, b) { return v < a ? a : v > b ? b : v; };
  var COL = { kurenai: '#ff4fb0', aoi: '#37e6ff', saki: '#7ad8ff', himari: '#ff9ac8', leona: '#9aa8ff', hinata: '#ffb24a', kado: '#e0b8ff' };
  var NM = { kurenai: '紅', aoi: '蒼', saki: '大倉', himari: 'ひまり', leona: 'レオナ', hinata: 'ひなた', kado: '角崎卿' };
  var JX = 440, LY = [270, 390], PXE = 92, OL = '#120a30';      // 斬る輪の x・段の y・8 分音符 1 つぶんの幅
  var INK = '#241a26', MURA = '#4a2266', SHU = '#c8283c', KIN = '#d8b25a', KIN2 = '#f3dc96', WASHI = '#f4ead2';      // 墨・紫の墨（角崎卿）・朱・金泥・明るい金・和紙
  var cvBg = null, cvLo = null, gLo = null, IMG = {}, ICON = {}, C = null, TX = {};      // TX = 下ごしらえした絵（和紙・青海波・円相）
  function hash(n) { n = (n | 0) * 374761393; n = (n ^ (n >>> 13)) * 1274126177; n = n ^ (n >>> 16); return ((n >>> 0) % 10007) / 10007; }
  function load(src) { var im = new Image(); im.src = src; return im; }
  function ready(im) { return im && im.complete && im.naturalWidth; }
  // ---- 和紙・青海波・円相（一度だけ描いておく）----
  function mkWashi(w, h) {      // 和紙の地: 楮の繊維と、金砂子
    var c = R.mk(w, h), g = c.getContext('2d'), i, x, y, L, a, s;
    g.fillStyle = WASHI; g.fillRect(0, 0, w, h); g.lineCap = 'round';
    for (i = 0; i < 1100; i++) {
      x = hash(i * 7 + 3) * w; y = hash(i * 11 + 5) * h; L = 6 + hash(i * 13 + 1) * 34; a = hash(i * 17 + 2) * PI * 2;
      g.strokeStyle = hash(i * 19 + 4) < 0.55 ? 'rgba(130,100,60,0.10)' : 'rgba(255,255,255,0.42)'; g.lineWidth = 0.6 + hash(i * 23 + 6) * 0.9;
      g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(a + 0.6) * L * 0.5, y + Math.sin(a + 0.6) * L * 0.5, x + Math.cos(a) * L, y + Math.sin(a) * L); g.stroke();
    }
    for (i = 0; i < 320; i++) { x = hash(i * 29 + 1) * w; y = hash(i * 31 + 2) * h; s = 1 + hash(i * 37 + 3) * 3.4; g.fillStyle = hash(i * 41 + 4) < 0.7 ? 'rgba(206,164,70,0.5)' : 'rgba(255,226,140,0.7)'; g.fillRect(x, y, s, s * (0.6 + hash(i * 43 + 5) * 0.8)); }
    return c;
  }
  function mkSeigaiha(w, h, r) {      // 青海波（波の文様）を金泥で。右へ行くほど うすく
    var c = R.mk(w, h), g = c.getContext('2d'), x, y, row, k, gr;
    g.lineWidth = 1.6;
    for (row = 0, y = 0; y < h + r; row++, y += r * 0.5) {
      for (x = (row % 2 ? r : 0) - 2 * r; x < w + 2 * r; x += 2 * r) {
        g.globalCompositeOperation = 'destination-out'; g.beginPath(); g.arc(x, y, r, PI, 0); g.closePath(); g.fill();      // 奥の波を、手前の波でかくす
        g.globalCompositeOperation = 'source-over'; g.strokeStyle = KIN;
        for (k = 1; k <= 4; k++) { g.beginPath(); g.arc(x, y, r * k / 4, PI, 0); g.stroke(); }
      }
    }
    g.globalCompositeOperation = 'destination-in'; gr = g.createLinearGradient(0, 0, w, 0); gr.addColorStop(0, 'rgba(0,0,0,1)'); gr.addColorStop(0.55, 'rgba(0,0,0,0.6)'); gr.addColorStop(1, 'rgba(0,0,0,0.1)');
    g.fillStyle = gr; g.fillRect(0, 0, w, h); g.globalCompositeOperation = 'source-over';
    return c;
  }
  function mkEnso(r0, col) {      // 円相（金泥の筆で、ひと息に描いた輪）。はじめが太く、終わりがかすれる
    var S = Math.ceil(r0 * 2 + 30), c = R.mk(S, S), g = c.getContext('2d'), N = 260, i, u, an, rr, w;
    for (i = 0; i < N; i++) {
      u = i / N; an = -PI * 0.42 + u * PI * 1.86; rr = r0 + Math.sin(u * 9) * 0.8 + (hash(i * 5 + 1) - 0.5) * 1.2; w = (1 - u) * 9 + 2.5;
      if (u > 0.68 && hash(i * 7 + 2) < (u - 0.68) * 2.4) continue;
      g.globalAlpha = 0.5 + 0.45 * hash(i * 3 + 3); g.fillStyle = col; g.beginPath(); g.arc(S / 2 + Math.cos(an) * rr, S / 2 + Math.sin(an) * rr, w / 2, 0, PI * 2); g.fill();
    }
    g.globalAlpha = 1;
    return c;
  }
  function rrect(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
  // 和紙の札（影・繊維・ふちの焼け・金と紫の二重のふち）
  function paper(g2, x, y, w, h, frame) {
    var gr;
    g2.save(); g2.shadowColor = 'rgba(0,0,0,0.55)'; g2.shadowBlur = 24; g2.shadowOffsetY = 8; g2.fillStyle = WASHI; g2.fillRect(x, y, w, h); g2.restore();
    if (TX.washi) g2.drawImage(TX.washi, 0, 0, Math.min(w, TX.washi.width), Math.min(h, TX.washi.height), x, y, w, h);
    gr = g2.createLinearGradient(x, 0, x + w, 0); gr.addColorStop(0, 'rgba(150,110,60,0.22)'); gr.addColorStop(0.08, 'rgba(150,110,60,0)'); gr.addColorStop(0.92, 'rgba(150,110,60,0)'); gr.addColorStop(1, 'rgba(150,110,60,0.22)'); g2.fillStyle = gr; g2.fillRect(x, y, w, h);
    gr = g2.createLinearGradient(0, y, 0, y + h); gr.addColorStop(0, 'rgba(150,110,60,0.2)'); gr.addColorStop(0.1, 'rgba(150,110,60,0)'); gr.addColorStop(0.9, 'rgba(150,110,60,0)'); gr.addColorStop(1, 'rgba(150,110,60,0.24)'); g2.fillStyle = gr; g2.fillRect(x, y, w, h);
    if (frame === false) return;
    g2.strokeStyle = KIN; g2.lineWidth = 4; g2.strokeRect(x + 7, y + 7, w - 14, h - 14);
    g2.strokeStyle = 'rgba(96,48,130,0.75)'; g2.lineWidth = 1.5; g2.strokeRect(x + 14, y + 14, w - 28, h - 28);
  }
  // 朱印（角の丸い四角に、字を白く抜く。2 字は縦に、4 字は右の列から）。印のかすれも少し
  function seal(g2, cx, cy, s, txt, col, rot, a) {
    var n = txt.length, fs = n === 1 ? s * 0.6 : s * 0.36, i;
    g2.save(); g2.translate(cx, cy); g2.rotate(rot || 0); g2.globalAlpha = a === undefined ? 1 : a;
    g2.fillStyle = col || SHU; rrect(g2, -s / 2, -s / 2, s, s, s * 0.12); g2.fill();
    g2.strokeStyle = 'rgba(255,240,222,0.85)'; g2.lineWidth = Math.max(2, s * 0.035); rrect(g2, -s * 0.41, -s * 0.41, s * 0.82, s * 0.82, s * 0.08); g2.stroke();
    g2.fillStyle = '#fff4e2'; g2.font = 'bold ' + Math.round(fs) + 'px ' + R.UI.MIN; g2.textAlign = 'center'; g2.textBaseline = 'middle';
    if (n === 1) g2.fillText(txt, 0, s * 0.02);
    else if (n === 2) { g2.fillText(txt[0], 0, -s * 0.19); g2.fillText(txt[1], 0, s * 0.2); }
    else { g2.fillText(txt[0], s * 0.19, -s * 0.19); g2.fillText(txt[1], s * 0.19, s * 0.2); g2.fillText(txt[2], -s * 0.19, -s * 0.19); g2.fillText(txt[3] || '', -s * 0.19, s * 0.2); }
    g2.fillStyle = 'rgba(255,236,220,0.35)'; for (i = 0; i < 16; i++) g2.fillRect((hash(i * 13 + n) - 0.5) * s * 0.9, (hash(i * 17 + n) - 0.5) * s * 0.9, 1 + hash(i * 5) * s * 0.05, 1 + hash(i * 7) * s * 0.03);
    g2.textBaseline = 'alphabetic'; g2.restore();
  }
  // 縦書き（上から下へ、1 字ずつ）。y = 1 字めの上の端
  function vtext(g2, s, x, y, size, col, gap) {
    var k = gap || size * 1.08, i;
    g2.font = size + 'px ' + R.UI.MIN; g2.textAlign = 'center'; g2.textBaseline = 'middle'; g2.fillStyle = col;
    for (i = 0; i < s.length; i++) g2.fillText(s[i], x, y + i * k + k / 2);
    g2.textBaseline = 'alphabetic';
  }
  // 横書きを、はばに収まる大きさで（収まらなければ、字を小さく）
  function fitT(g2, s, x, y, size, col, maxW, align, font) {
    var U = R.UI, f = font || U.MIN, sz = size;
    g2.font = sz + 'px ' + f; while (sz > 14 && g2.measureText(s).width > maxW) { sz--; g2.font = sz + 'px ' + f; }
    U.T(g2, s, x, y, sz, col, align || 'left', f);
  }
  function setup() {
    var D;
    C = R.Uta.core;
    if (!cvLo) { cvLo = R.mk(W, H); gLo = cvLo.getContext('2d'); gLo.imageSmoothingEnabled = false; cvBg = R.mk(W, H); paintBg(cvBg.getContext('2d')); }
    if (!TX.washi) { TX.washi = mkWashi(1260, 520); TX.sei = mkSeigaiha(1620, 96, 22); TX.enso = mkEnso(40, KIN); TX.ensoBig = mkEnso(120, '#1c1024'); }
    D = window.REBELL_KADO; if (D && !IMG.kado) { if (D.battle) IMG.kado = load(D.battle.img); if (D.pics && D.pics.normal) ICON.kado = load(D.pics.normal); }
    D = window.REBELL_HIMARI; if (D && !IMG.himari) { IMG.himari = load(D.img); if (D.icons) ICON.himari = load(D.icons.normal); }
    D = window.REBELL_LEONA; if (D && !IMG.leona) { IMG.leona = load(D.img); if (D.icons) ICON.leona = load(D.icons.normal); }
    D = window.REBELL_SAKI; if (D && !IMG.saki) { IMG.saki = load(D.img); if (D.pics && D.pics.normal) ICON.saki = load(D.pics.normal); }
    D = window.REBELL_HIBI; if (D && !IMG.hinata) { IMG.hinata = load(D.img); if (D.pics && D.pics.smile) ICON.hinata = load(D.pics.smile); }
    D = window.REBELL_RUI; if (D && !IMG.rui) IMG.rui = load(D.img);
  }

  // ================================================================ 背景
  function paintBg(g) {
    var i, x, y, gr = g.createLinearGradient(0, 0, 0, 150);
    gr.addColorStop(0, '#05061c'); gr.addColorStop(0.55, '#0c1640'); gr.addColorStop(1, '#1c3a6e'); g.fillStyle = gr; g.fillRect(0, 0, W, 150);
    for (i = 0; i < 110; i++) { x = hash(i * 7 + 1) * W; y = hash(i * 13 + 5) * 138; g.fillStyle = 'rgba(255,255,255,' + (0.25 + 0.6 * hash(i * 3)) + ')'; g.fillRect(x | 0, y | 0, 1, 1); }
    // 紅い月（小さく、遠く）
    gr = g.createRadialGradient(92, 38, 1, 92, 38, 26); gr.addColorStop(0, 'rgba(255,90,140,0.4)'); gr.addColorStop(1, 'rgba(255,90,140,0)'); g.fillStyle = gr; g.fillRect(60, 6, 64, 64);
    g.fillStyle = '#ff5a8c'; g.beginPath(); g.arc(92, 38, 7, 0, PI * 2); g.fill(); g.fillStyle = '#ff9ab8'; g.fillRect(89, 34, 3, 2);
    // 青い月（大きく、門の真上）
    gr = g.createRadialGradient(300, 50, 4, 300, 50, 70); gr.addColorStop(0, 'rgba(140,200,255,0.55)'); gr.addColorStop(1, 'rgba(140,200,255,0)'); g.fillStyle = gr; g.fillRect(220, 0, 160, 130);
    g.fillStyle = '#cfe8ff'; g.beginPath(); g.arc(300, 50, 21, 0, PI * 2); g.fill(); g.fillStyle = '#a8cff5'; g.beginPath(); g.arc(306, 45, 5, 0, PI * 2); g.fill(); g.beginPath(); g.arc(292, 57, 3.5, 0, PI * 2); g.fill();
    // 海
    gr = g.createLinearGradient(0, 150, 0, H); gr.addColorStop(0, '#16407a'); gr.addColorStop(0.4, '#0e2c5e'); gr.addColorStop(1, '#0a1c44'); g.fillStyle = gr; g.fillRect(0, 150, W, 120);
    // 与論島の影（左の水平線）と、沖の帝国の船
    g.fillStyle = '#070c24'; g.beginPath(); g.moveTo(0, 150); g.lineTo(0, 141); g.quadraticCurveTo(40, 133, 86, 140); g.quadraticCurveTo(120, 144, 150, 150); g.fill();
    [[412, 1], [440, 1.3], [466, 0.9]].forEach(function (s) { var sx = s[0], k = s[1]; g.fillStyle = '#060818'; g.fillRect(sx - 9 * k, 146, 18 * k, 4); g.fillRect(sx - 4 * k, 142, 8 * k, 4); g.fillRect(sx - 1, 137, 2, 5); g.fillStyle = '#ff4a6a'; g.fillRect(sx, 137, 1, 1); g.fillStyle = '#c070ff'; g.fillRect(sx - 6 * k, 147, 1, 1); g.fillRect(sx + 5 * k, 147, 1, 1); });
    // 月の光の道
    for (i = 0; i < 26; i++) { y = 152 + i * 2.4; g.fillStyle = 'rgba(170,215,255,' + (0.3 - i * 0.008) + ')'; g.fillRect(300 - 6 - i * 1.1 + (hash(i) - 0.5) * 8, y, 12 + i * 2.2, 1); }
    // 2026-12-16: 絵巻の金の霞（すやり霞）。二つの月と、沖の船をよけて、空に 3 本
    kasumi(g, 372, 15, 112, 7); kasumi(g, -10, 100, 150, 7); kasumi(g, 404, 124, 80, 5);
  }
  function kasumi(g, x, y, w, h) {      // すやり霞: 角の丸い金の帯。両端は、うすく消える
    var r = h / 2, gr = g.createLinearGradient(x, 0, x + w, 0);
    gr.addColorStop(0, 'rgba(216,178,90,0)'); gr.addColorStop(0.18, 'rgba(216,178,90,0.3)'); gr.addColorStop(0.82, 'rgba(216,178,90,0.3)'); gr.addColorStop(1, 'rgba(216,178,90,0)');
    g.fillStyle = gr; rrect(g, x, y, w, h, r); g.fill();
    gr = g.createLinearGradient(x, 0, x + w, 0); gr.addColorStop(0, 'rgba(243,220,150,0)'); gr.addColorStop(0.3, 'rgba(243,220,150,0.45)'); gr.addColorStop(0.7, 'rgba(243,220,150,0.45)'); gr.addColorStop(1, 'rgba(243,220,150,0)');
    g.fillStyle = gr; g.fillRect(x + r, y, w - 2 * r, 1);
  }
  function sand(g, t) {      // 白い砂の浜（左右の端は、海へ落ちていく）
    var gr = g.createLinearGradient(0, 206, 0, H); gr.addColorStop(0, '#f4f1e4'); gr.addColorStop(0.5, '#dcd8cc'); gr.addColorStop(1, '#a8b0c8');
    g.fillStyle = gr; g.beginPath(); g.moveTo(-10, H); g.quadraticCurveTo(20, 214, 110, 209); g.lineTo(380, 209); g.quadraticCurveTo(462, 214, W + 10, H); g.fill();
    g.fillStyle = 'rgba(255,255,255,0.7)'; for (var i = 0; i < 46; i++) { var x = 20 + hash(i * 11) * 440, y = 213 + hash(i * 17) * 50; if ((i + (t >> 4)) % 7 === 0) g.fillRect(x | 0, y | 0, 1, 1); }      // 星砂のきらめき
  }
  function gate(g, t, v, open) {      // 月の門: 水平線の上の光の輪。open（潮）が進むほど、輪が閉じて、中が光る
    if (v <= 0.01) return;
    var cx = 300, cy = 150, r = 44, a = PI * (0.3 + 0.7 * open), i, gr;
    gr = g.createRadialGradient(cx, cy - 8, 2, cx, cy - 8, r + 12); gr.addColorStop(0, 'rgba(150,210,255,' + (0.1 + 0.45 * open) * v + ')'); gr.addColorStop(1, 'rgba(150,210,255,0)');
    g.fillStyle = gr; g.beginPath(); g.arc(cx, cy, r + 12, PI, 0); g.fill();
    g.strokeStyle = 'rgba(224,184,255,' + 0.9 * v + ')'; g.lineWidth = 2; g.beginPath(); g.arc(cx, cy, r, PI * 1.5 - a / 2, PI * 1.5 + a / 2); g.stroke();
    g.strokeStyle = 'rgba(255,255,255,' + 0.8 * v + ')'; g.lineWidth = 0.7; g.beginPath(); g.arc(cx, cy, r - 3, PI * 1.5 - a / 2, PI * 1.5 + a / 2); g.stroke();
    for (i = 0; i < 12; i++) { var an = PI + (i + 0.5) / 12 * PI + Math.sin(t * 0.01) * 0.04, on = Math.abs(an - PI * 1.5) < a / 2; g.fillStyle = on ? 'rgba(255,240,200,' + (0.6 + 0.4 * Math.sin(t * 0.1 + i)) * v + ')' : 'rgba(200,160,255,' + 0.25 * v + ')'; g.fillRect(Math.round(cx + Math.cos(an) * (r + 6)) - 1, Math.round(cy + Math.sin(an) * (r + 6)) - 1, 2, 3); }      // 輪のまわりの、歌の字
    g.fillStyle = 'rgba(190,225,255,' + 0.25 * v * open + ')'; g.fillRect(cx - 5, 71, 10, 79);      // 月から門へ降りる光
    g.strokeStyle = 'rgba(224,184,255,' + 0.3 * v + ')'; g.lineWidth = 1; g.beginPath(); g.ellipse(cx, cy + 4, r, 5, 0, 0, PI * 2); g.stroke();
  }
  function scene() {
    var g = gLo, Z = C.z(), t = Z.t + Z.idleT, i, y, tv = Z.tideV / C.TIDE_MAX, wy;
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.drawImage(cvBg, 0, 0);
    for (i = 0; i < 16; i++) { y = 156 + i * 3.4; g.fillStyle = 'rgba(160,210,255,' + (0.1 + 0.08 * Math.sin(t * 0.04 + i)) + ')'; g.fillRect(((hash(i * 5) * W + t * (0.1 + i * 0.012)) % (W + 40)) - 40, y, 18 + i * 2, 1); }
    gate(g, t, Z.gate, Z.state === 'flood' ? 1 : Z.gateHold != null ? Z.gateHold : tv);      // gateHold = 決着のあと、半ば開いたままの門（潮の高さから切りはなす）
    if (Z.rui.a > 0.01) { g.fillStyle = 'rgba(190,230,255,' + 0.35 * Z.rui.a + ')'; g.beginPath(); g.ellipse(300, 204, 16, 3, 0, 0, PI * 2); g.fill(); }
    sand(g, t);
    // 満ちてくる潮（手前から、浜をのむ）
    wy = H - 4 - tv * 44 + Math.sin(t * 0.05) * 1.2;
    g.fillStyle = 'rgba(22,70,130,0.6)'; g.fillRect(0, wy, W, H - wy); g.fillStyle = 'rgba(190,230,255,0.75)'; for (i = 0; i < W; i += 6) g.fillRect(i + ((t >> 3) % 6), Math.round(wy + Math.sin(i * 0.2 + t * 0.06) * 1.2), 4, 1);
    Z.fx.forEach(function (f) { g.fillStyle = f.c; g.globalAlpha = Math.min(1, f.t / 10); g.fillRect(Math.round(f.x), Math.round(f.y), 2, 2); }); g.globalAlpha = 1;
    if (Z.dawn > 0.01) { var gr = g.createLinearGradient(0, 60, 0, 160); gr.addColorStop(0, 'rgba(255,170,150,0)'); gr.addColorStop(1, 'rgba(255,190,140,' + 0.55 * Z.dawn + ')'); g.fillStyle = gr; g.fillRect(0, 0, W, 160); g.fillStyle = 'rgba(255,230,200,' + 0.12 * Z.dawn + ')'; g.fillRect(0, 0, W, H); }
    if (Z.state === 'flood') { g.fillStyle = 'rgba(40,90,200,' + Math.min(0.5, Z.seq / 160) + ')'; g.fillRect(0, 0, W, H); }
    if (Z.white > 0) { g.fillStyle = 'rgba(255,255,255,' + Z.white + ')'; g.fillRect(0, 0, W, H); }
  }

  // ================================================================ 人物
  function spr(F, im, f, x, y, face, k, a) { if (!ready(im) || !f) return; F.save(); F.globalAlpha = a === undefined ? 1 : a; F.translate(x, y); F.scale(face * k, k); F.drawImage(im, f[0], f[1], f[2], f[3], -f[4], -f[5], f[2], f[3]); F.restore(); }
  function shadow(F, x, y, w) { F.fillStyle = 'rgba(20,30,70,0.3)'; F.beginPath(); F.ellipse(x, y, w, w * 0.3, 0, 0, PI * 2); F.fill(); }
  function fr(D, g, i) { var a = D && D.frames && D.frames[g]; return a ? a[i % a.length] : null; }
  function heroFrame(who, Z, t) {
    var h = Z.hero[who], S = R.SPR[who], n;
    if (G.pl.chars[who].down || Z.state === 'lost' || (Z.state === 'over' && Z.overA > 10)) return R.frame(who, 'down', 2);
    if (h.hurt > 0) return R.frame(who, 'hurt', 0);
    if (h.atk > 0) { n = S.atk.length; return R.frame(who, 'atk', clamp(((1 - h.atk / 16) * n) | 0, 0, n - 1)); }
    if (S.stance && (Z.state === 'play' || Z.state === 'card')) return R.frame(who, 'stance', S.stance.length > 2 ? 1 + ((t >> 5) & 1) : (t >> 4) % S.stance.length);      // 2026-12-14: 新しいシートの構えは 0 → 2 で構えていく並びなので、構えきった 2 コマだけを回す
    return R.frame(who, 'idle', (t >> 4) % 4);
  }
  // 角崎卿のコマ（2026-12-13 の夕方: ユーザーが作り直した 80 コマ。REBELL_KADO.battle.frames は「動きの名前 → 4 コマ」。make_imperial2.py）
  //   動き: idle 待機 / declare 宣告 / kneel 膝をつく / turn 振り返り / draw 抜刀 / gale 疾風 / rise 斬り上げ / fall 斬り下ろし / bow 一礼 / laugh 高笑い /
  //         chant 詠唱 / moon 月の光 / ward 結界 / sleeve 袖の舞 / dragon 紫龍 / exit 花びらの退場
  //   会話の所作（65_talk.js の台詞の kpose）: [動き, コマの並び, 1 コマの長さ]。台詞のはじめから順に見せて、並びの終わりで止まる。kpose の無い台詞は、表情（face）から選ぶ
  var KSEQ = {
    bow: ['bow', [0, 1, 2, 3, 3, 3, 2, 1, 0], 8], intro: ['declare', [0], 8], point: ['declare', [0, 1, 2], 9], high: ['declare', [1, 2, 3], 10],
    chuckle: ['laugh', [0, 1, 2], 11], muse: ['laugh', [0, 1], 14], card: ['chant', [0, 1], 12], draw: ['draw', [0, 1, 2, 3], 8], sleeve: ['sleeve', [0, 1, 2, 3, 0], 9],
    back: ['turn', [0, 1, 2], 12], glance: ['turn', [2, 3], 16], moon: ['moon', [0, 0, 1, 2, 3], 15], kneel: ['kneel', [3], 8], stagger: ['kneel', [0], 8]
  };
  var KFACE = { elegant: 'point', pleased: 'chuckle', scheme: 'muse', think: 'muse', dark: 'high', attack: 'draw', surprise: 'stagger' };
  function evSeen(tk, name) { for (var i = 0; i <= tk.i && i < tk.lines.length; i++) if (tk.lines[i].ev === name) return true; return false; }
  function kadoFrame(Z, t, tk, ln) {
    var D = window.REBELL_KADO, B = D && D.battle, F = B && B.frames, k = Z.kado, p = k.pose, pt = k.pt, q, n, mine = !!(tk && ln && ln.who === 'kado');
    if (!F || !F.exit) return null;
    function at(g, i) { var a = F[g]; return a[clamp(i | 0, 0, a.length - 1)]; }
    function seq(s, age) { return at(s[0], s[1][clamp((age / s[2]) | 0, 0, s[1].length - 1)]); }
    function idle() { n = t % 117; return at('idle', n < 42 ? 0 : n < 65 ? 1 : n < 71 ? 2 : n < 99 ? 3 : 0); }      // 息づかいと まばたき（動作プレビューと同じ間）
    // 花びらになって去る・花びらの中から現れる（透明度に合わせて、4 コマを送る）
    if (k.leave || (k.show && k.a < 0.995)) return at('exit', (1 - k.a) * 4);
    // 倒れる・起きる・番を落とす（のけぞる → ひざをつく）・番を取る（高笑い）
    if (p === 'down') return at('kneel', pt < 8 ? 0 : pt < 20 ? 1 : 2);
    if (p === 'getup') return at('kneel', pt < 18 ? 2 : 3);
    if (p === 'hitbig') return at('kneel', pt < 14 ? 0 : pt < 30 ? 1 : 2);
    if (p === 'hit' && pt < 44) return at('kneel', pt < 14 ? 0 : pt < 32 ? 1 : 3);
    if (p === 'counter' && pt < 60) return at('laugh', pt < 8 ? 1 : pt < 18 ? 2 : (((pt - 18) / 10) | 0) % 2 ? 2 : 3);
    // 会話
    if (tk) {
      if (tk.key === 'yurigahama_end') {
        if (tk.i < 2 && !(mine && ln.kpose && ln.kpose !== 'kneel')) return at('kneel', 3);      // 倒されたあと: 片ひざのまま、二人を見上げる
        if (evSeen(tk, 'drop') && !(mine && ln.ev === 'drop')) return at('moon', (t >> 5) & 1 ? 2 : 3);      // 手のひらに受けた光を、持ったまま
      }
      if (mine) { q = KSEQ[ln.kpose] || KSEQ[KFACE[ln.face]]; if (q) return seq(q, tk.t - (ln.ev === 'kado' ? 44 : 0)); }
      return idle();
    }
    if (Z.state === 'play') {
      if (Z.rd.def.kind === 'ju') {
        if (Z.ri >= 9) return k.k > 0 ? at('dragon', k.k > 6 ? 2 : 3) : at('dragon', (t >> 4) & 1);      // 奥義: 胸の光から、紫の龍。音符がとどく拍で、龍を放つ
        return k.k > 0 ? at('chant', 3) : at('chant', (t >> 5) & 1 ? 2 : 1);      // 詠唱: 短冊の札をかかげて詠む。音符がとどく拍で、札を放つ
      }
      if (k.k > 0) { n = (12 - k.k) >> 2; return Z.ri >= 6 ? at('gale', 1 + n) : Z.ri >= 3 ? at('fall', n) : at('rise', 1 + n); }      // 太刀: 序 = 斬り上げ・破 = 斬り下ろし・急（玉龍閃）= 疾風
      return at('draw', 3);
    }
    if (Z.state === 'card') return Z.rd.def.kind !== 'ju' ? at('draw', pt >> 3) : Z.ri >= 9 ? at('dragon', pt < 24 ? 0 : 1) : at('chant', pt < 12 ? 0 : (t >> 5) & 1 ? 2 : 1);      // 番の札: 剣の番は抜刀、呪の番は短冊の札を取り出す
    return idle();
  }
  // 奥で見守る 4 人（ひなた・ひまり・レオナ・咲）の大きさ: 4 人とも同じ背丈（WATCH_H ドット）にそろえる（2026-12-16。それまでは 0.5・0.46・0.5・0.48 の決め打ちで、
  //   96 コマのシートに差しかえたあと 28〜30 ドットにばらついていた）。立ち姿（idle）の絵の高さから倍率を出す（83_seal.js の nsc と同じ考え方）。
  var WATCH_H = 30;
  function wsc(D) { var f = D && D.frames && D.frames.idle && D.frames.idle[0]; return f && f[3] ? WATCH_H / f[3] : 0.5; }
  function chars(F, SCALE, ox, oy) {
    var Z = C.z(), t = Z.t + Z.idleT, p = G.pl, f, n, D, tk = G.state === 'talk' ? G.talk : null, ln = tk && tk.lines ? tk.lines[tk.i] : null, sp = ln ? ln.who : (Z.speech ? Z.speech.who : '');
    F.save(); F.setTransform(SCALE, 0, 0, SCALE, ox * SCALE, oy * SCALE); F.imageSmoothingEnabled = false;
    // 奥: 見守る 4 人
    D = window.REBELL_HIBI; n = Z.npc.hinata; shadow(F, 166, 219, 7); spr(F, IMG.hinata, fr(D, n.pose === 'victory' ? 'victory' : (sp === 'hinata' || sp === 'hibi') ? 'taunt' : 'idle', t >> 4), 166, 219, 1, wsc(D));
    D = window.REBELL_HIMARI; n = Z.npc.himari; shadow(F, 194, 217, 7); spr(F, IMG.himari, fr(D, n.pose && D && D.frames[n.pose] ? n.pose : sp === 'himari' ? 'talk' : 'idle', t >> 4), 194, 217, 1, wsc(D));
    D = window.REBELL_LEONA; n = Z.npc.leona; shadow(F, 216, 218, 7); spr(F, IMG.leona, fr(D, n.pose && D && D.frames[n.pose] ? n.pose : sp === 'leona' ? 'device' : 'idle', t >> 4), 216, 218, 1, wsc(D));
    D = window.REBELL_SAKI; shadow(F, 240, 217, 7); spr(F, IMG.saki, fr(D, 'idle', t >> 4), 240, 217, -1, wsc(D));
    // ルイ（終わりの会話。門の前の、水の上）
    //   2026-12-13: 作り直したドット絵（1 つの動き = 4 コマ）。所作は、台詞のはじめから順に見せて、最後のコマで止める（D.seq）。去るときは、花びらになって消える
    if (Z.rui.a > 0.01 && (D = window.REBELL_RUI) && D.seq) {
      n = t % 200; f = n < 4 ? D.frames.idle[1] : n < 9 ? D.frames.idle[2] : n < 13 ? D.frames.idle[1] : D.frames.idle[(t >> 6) & 1 ? 3 : 0];
      if (!Z.rui.on) f = D.seq('vanish', (1 - Z.rui.a) * 4, 1);
      else if (tk && (sp === 'ruiN' || sp === 'rui')) f = ln.rpose && D.frames[ln.rpose] ? D.seq(ln.rpose, tk.t, 8) : ln.face === 'think' ? D.seq('think', tk.t, 8) : ln.face === 'gentle' ? D.seq('offer', tk.t, 8) : ln.face === 'sad' ? D.seq('chest', tk.t, 9) : D.frames.wind[[1, 2, 3, 2][(t >> 4) & 3]];
      spr(F, IMG.rui, f, 300, 204 + Math.sin(t * 0.04) * 1.2, -1, 0.56, Z.rui.on ? Z.rui.a : Math.min(1, Z.rui.a * 2.2));
    }
    // 角崎卿
    if (Z.kado.a > 0.01) {
      //   2026-12-13: ユーザーが作り直した大きなドット絵（REBELL_KADO.battle。k = 描くときの倍率）。細かい絵なので、ここだけ なめらかに縮める
      //   同じ日の夕方の 80 コマ: 太刀筋・短冊の札・月の光・紫の龍・花びらは、絵の中に入っている（前は、ここで手で描いていた）
      var KK = (window.REBELL_KADO.battle && window.REBELL_KADO.battle.k) || 0.95;
      var kPetal = Z.kado.leave || (Z.kado.show && Z.kado.a < 0.995), kA = kPetal ? Math.min(1, Z.kado.a * 2.2) : Z.kado.a;      // 花びらのコマは、最後まで見えるように、濃いめに出す
      f = kadoFrame(Z, t, tk, ln); shadow(F, 388, 234, 12 * Z.kado.a);
      F.imageSmoothingEnabled = true; F.imageSmoothingQuality = 'high';
      spr(F, IMG.kado, f, 388, 234, -1, KK, kA);
      if (Z.kado.flash > 0 && (Z.kado.flash >> 1) % 2) { F.globalCompositeOperation = 'lighter'; spr(F, IMG.kado, f, 388, 234, -1, KK, 0.8); F.globalCompositeOperation = 'source-over'; }
      F.imageSmoothingEnabled = false;
    }
    // 蒼と紅
    [['aoi', 78, 236], ['kurenai', 112, 233]].forEach(function (q) {
      var who = q[0], h = Z.hero[who];
      if (!R.SPR[who]) return;
      shadow(F, q[1], q[2], 10);
      if (!(h.hurt > 0 && (h.hurt >> 1) % 2)) R.drawFrame(F, heroFrame(who, Z, t + (who === 'aoi' ? 8 : 0)), q[1] + (h.atk > 8 ? 6 : 0), q[2], 0.8, 1);
      if (h.atk > 6) { F.strokeStyle = COL[who]; F.globalAlpha = (h.atk - 6) / 10; F.lineWidth = 2.5; F.lineCap = 'round'; F.beginPath(); F.arc(q[1] + 18, q[2] - 26, 26, -1.2, 0.9); F.stroke(); F.strokeStyle = '#ffffff'; F.lineWidth = 0.8; F.stroke(); F.globalAlpha = 1; }
    });
    // 紅蒼交錯
    if (Z.state === 'finish' && Z.seq >= 20 && Z.seq < 60) {
      var u = (Z.seq - 20) / 40, Ln = 70 * Math.min(1, u * 3); F.lineCap = 'round'; F.globalAlpha = 1 - u * 0.8;
      [[COL.kurenai, -1], [COL.aoi, 1]].forEach(function (c) { F.strokeStyle = c[0]; F.lineWidth = 5; F.beginPath(); F.moveTo(388 - c[1] * Ln, 206 + Ln * 0.6); F.lineTo(388 + c[1] * Ln, 206 - Ln * 0.6); F.stroke(); F.strokeStyle = '#ffffff'; F.lineWidth = 1.5; F.stroke(); });
      F.globalAlpha = 1;
    }
    // 手前の潮（足もとをぬらす）
    var wy = H - 4 - Z.tideV / C.TIDE_MAX * 44; if (wy < 238) { F.fillStyle = 'rgba(22,70,130,0.42)'; F.fillRect(0, wy + 1.5, W, H - wy); }
    if (Z.fade > 0.01) { F.globalAlpha = Z.fade; F.fillStyle = '#06041a'; F.fillRect(-8, -8, W + 16, H + 16); F.globalAlpha = 1; }
    F.restore();
  }

  // ================================================================ HUD（1920x1080）
  function bar(g2, x, y, w, h, v, c1, c2) {
    g2.fillStyle = 'rgba(10,6,30,0.75)'; g2.fillRect(x - 3, y - 3, w + 6, h + 6);
    var gr = g2.createLinearGradient(x, 0, x + w, 0); gr.addColorStop(0, c1); gr.addColorStop(1, c2 || c1); g2.fillStyle = gr; g2.fillRect(x, y, Math.round(w * clamp(v, 0, 1)), h);
    g2.strokeStyle = 'rgba(255,255,255,0.8)'; g2.lineWidth = 2; g2.strokeRect(x - 1, y - 1, w + 2, h + 2);
  }
  function faceIcon(g2, who, x, y) {
    var U = R.UI, im = ICON[who], k, w, h;
    if (who === 'kurenai' || who === 'aoi') { if (U.drawFace) U.drawFace(g2, who, 'normal', 'hud', x, y + 14, 88, 60); return; }
    if (!ready(im)) return;
    k = Math.min(88 / im.naturalWidth, 88 / im.naturalHeight); w = im.naturalWidth * k; h = im.naturalHeight * k; g2.drawImage(im, x + (88 - w) / 2, y + (88 - h) / 2, w, h);
  }
  function box(g2, x, y, w, h, c, a) {      // 2026-12-16: 漆の箱に、金のふち（内側に、その子の色の細い線）
    g2.fillStyle = 'rgba(20,10,22,' + (a || 0.86) + ')'; g2.fillRect(x, y, w, h); g2.strokeStyle = KIN; g2.lineWidth = 3; g2.strokeRect(x, y, w, h);
    g2.save(); g2.globalAlpha *= 0.85; g2.strokeStyle = c; g2.lineWidth = 1.5; g2.strokeRect(x + 5, y + 5, w - 10, h - 10); g2.restore();
  }
  function disc(g2, x, y, r, fill, line, lw) { g2.beginPath(); g2.arc(x, y, r, 0, PI * 2); if (fill) { g2.fillStyle = fill; g2.fill(); } if (line) { g2.strokeStyle = line; g2.lineWidth = lw || 4; g2.stroke(); } }
  function label(g2, s, x, y, sz, c) { if (s) R.UI.T(g2, s, x, y + sz * 0.36, s.length >= 3 ? sz * 0.82 : sz, c || '#ffffff', 'center', R.UI.MIN || R.UI.font, OL, 6); }
  function lanes(g2, Z) {
    var U = R.UI, rd = Z.rd, play = Z.state === 'play', t = C.now(), e = C.E(), L, i, n, nt, x, x2, y, a, col, lc = [COL.kurenai, COL.aoi], keys = I.touchOn ? ['紅', '蒼'] : ['J', 'K'], d;
    g2.globalAlpha = play ? 1 : 0.45;
    for (L = 0; L < 2; L++) {
      y = LY[L];
      // 2026-12-16: 段 = 紅は紫紙、蒼は紺紙。金泥の青海波と、金の線（内側に、その子の色）
      var gr = g2.createLinearGradient(300, 0, 1920, 0); gr.addColorStop(0, L ? 'rgba(16,34,92,0.88)' : 'rgba(74,18,78,0.88)'); gr.addColorStop(1, L ? 'rgba(8,10,40,0.42)' : 'rgba(26,8,36,0.42)'); g2.fillStyle = gr; g2.fillRect(300, y - 48, 1620, 96);
      if (TX.sei) { g2.save(); g2.globalAlpha *= 0.2; g2.drawImage(TX.sei, 300, y - 48); g2.restore(); }
      g2.fillStyle = KIN; g2.fillRect(300, y - 48, 1620, 2); g2.fillRect(300, y + 46, 1620, 2);
      g2.fillStyle = lc[L]; g2.fillRect(300, y - 45, 1620, 1); g2.fillRect(300, y + 44, 1620, 1);
      if (U.drawFace) U.drawFace(g2, L ? 'aoi' : 'kurenai', C.alive(L ? 'aoi' : 'kurenai') ? 'normal' : 'blank', 'hud', 304, y - 30, 88, 60);
      disc(g2, JX, y, 40, Z.lanePress[L] > 0 ? (L ? 'rgba(55,230,255,0.5)' : 'rgba(255,79,176,0.5)') : 'rgba(255,255,255,0.07)', Z.lanePress[L] > 0 ? '#ffffff' : 'rgba(255,255,255,0.45)', Z.lanePress[L] > 0 ? 7 : 2);
      if (TX.enso) g2.drawImage(TX.enso, JX - TX.enso.width / 2, y - TX.enso.height / 2);      // 斬る輪 = 金泥の円相
      g2.fillStyle = 'rgba(20,10,22,0.92)'; g2.fillRect(236, y - 30, 56, 60); g2.strokeStyle = KIN; g2.lineWidth = 3; g2.strokeRect(236, y - 30, 56, 60); g2.strokeStyle = lc[L]; g2.lineWidth = 1.5; g2.strokeRect(241, y - 25, 46, 50);
      U.T(g2, keys[L], 264, y + 13, 34, '#ffffff', 'center', U.MIN || U.font, OL, 6);
    }
    g2.globalAlpha = 1;
    if (!play || rd.t0 === null) return;
    // 小節の線と、数え始めの拍
    for (i = -1; i <= rd.len / 8 + 1; i++) { x = JX + (rd.t0 + i * 8 * e - t) / e * PXE; if (x > 480 && x < 1920) { g2.fillStyle = 'rgba(216,178,90,0.3)'; g2.fillRect(x - 1, LY[0] - 48, 2, 216); } }
    for (i = 0; i < 4; i++) { x = JX + (rd.cnt0 + i * 2 * e - t) / e * PXE; if (x > JX - 20 && x < 1920) { g2.fillStyle = 'rgba(255,240,160,0.8)'; g2.fillRect(x - 3, 322, 6, 16); } }
    // 2026-12-16: 呪の番は、歌の「上の句」「下の句」の始まりに、目じるし（句の はじめの音符の、半拍まえ）
    if (rd.def.kind === 'ju') [[rd.kamiB, '上の句'], [rd.shimoB, '下の句']].forEach(function (m) {
      if (m[0] < 0) return;
      var mx = JX + (rd.t0 + m[0] * e - t) / e * PXE - PXE / 2;
      if (mx < 300 || mx > 1900) return;
      g2.fillStyle = 'rgba(243,220,150,0.7)'; g2.fillRect(mx - 1, LY[0] - 48, 3, LY[1] - LY[0] + 96);
      g2.fillStyle = 'rgba(20,10,22,0.85)'; g2.fillRect(mx - 34, LY[0] - 45, 30, 90); g2.strokeStyle = 'rgba(216,178,90,0.8)'; g2.lineWidth = 1.5; g2.strokeRect(mx - 34, LY[0] - 45, 30, 90);
      vtext(g2, m[1], mx - 19, LY[0] - 42, 24, KIN2, 28);
    });
    // 結びの二択
    if (rd.q && rd.ans === null) {
      x = JX + (rd.t0 + rd.musB * e - t) / e * PXE;
      if (x < 1960) for (L = 0; L < 2; L++) {
        y = LY[L]; g2.fillStyle = L ? 'rgba(14,44,98,0.96)' : 'rgba(84,18,80,0.96)'; g2.fillRect(x, y - 42, 520, 84); g2.strokeStyle = KIN; g2.lineWidth = 4; g2.strokeRect(x, y - 42, 520, 84); g2.strokeStyle = 'rgba(243,220,150,0.55)'; g2.lineWidth = 1.5; g2.strokeRect(x + 6, y - 36, 508, 72);
        disc(g2, x, y, 40, '#ffd36a', '#ffffff', 4); label(g2, '結', x, y, 34, '#3a1a00');
        U.T(g2, rd.q.a[L], x + 56, y + 12, rd.q.a[L].length > 13 ? 26 : 32, '#ffffff', 'left', U.MIN || U.font, OL, 6);
      }
    }
    // 音符（遠いものから描く = 近いものが上）
    for (i = rd.notes.length - 1; i >= 0; i--) {
      n = rd.notes[i]; if (n.st === 1 || n.st === 2) continue;
      nt = rd.t0 + n.b * e; d = (nt - t) / e; x = JX + d * PXE; x2 = JX + (d + n.len) * PXE; if (x > 1980 || x2 < 300) continue;
      a = n.type === 'echo' ? clamp((4.6 - d) / 1.4, 0, 1) : 1; if (a <= 0) continue; g2.globalAlpha = a;
      if (n.lane === 2) {
        g2.fillStyle = '#ffd36a'; g2.fillRect(x - 5, LY[0], 10, LY[1] - LY[0]);
        for (L = 0; L < 2; L++) { disc(g2, x, LY[L], 38, n.got[L] !== null ? '#ffffff' : '#ffd36a', '#ffffff', 4); label(g2, n.lab, x, LY[L], 28, '#3a1a00'); }
      } else {
        L = n.lane; y = LY[L]; col = lc[L];
        if (n.type === 'mu' && d > 2.6) { y = (LY[0] + LY[1]) / 2; col = '#8a86b0'; }
        if (n.type === 'hold') { if (n.st === 3) x = JX; g2.fillStyle = L ? 'rgba(55,230,255,0.55)' : 'rgba(255,79,176,0.55)'; g2.fillRect(x, y - 22, Math.max(0, x2 - x), 44); g2.fillStyle = '#ffffff'; g2.fillRect(x, y - 24, Math.max(0, x2 - x), 3); g2.fillRect(x, y + 21, Math.max(0, x2 - x), 3); disc(g2, x2, y, 22, col, '#ffffff', 3); }
        if (n.type === 'no') { disc(g2, x, y, 36, '#1c0c34', '#c070ff', 4); label(g2, n.lab, x, y, 32, '#e0c8ff'); g2.strokeStyle = '#ff4a6a'; g2.lineWidth = 5; g2.beginPath(); g2.moveTo(x - 26, y - 26); g2.lineTo(x + 26, y + 26); g2.stroke(); }
        else if (n.type === 'heavy') { disc(g2, x, y, 44, col, '#ff4a4a', 7); label(g2, n.lab, x, y, 28); }
        else { disc(g2, x, y, 36, col, '#ffffff', 4); label(g2, n.type === 'mu' && d > 2.6 ? '？' : n.lab, x, y, 30); }
      }
      g2.globalAlpha = 1;
    }
    Z.rings.forEach(function (q) { var v = q.t / 16, yy = q.L === 2 ? null : LY[q.L]; g2.globalAlpha = 1 - v; (yy === null ? LY : [yy]).forEach(function (y3) { disc(g2, JX, y3, 40 + v * 46, null, q.c, 6); }); g2.globalAlpha = 1; });
    if (Z.judge) {
      var J = Z.judge, ja = Math.min(1, J.t / 8), big = Math.max(0, (J.t - 20) / 6); y = J.L === 2 ? (LY[0] + LY[1]) / 2 : LY[J.L];
      if (J.s === '良' || J.s === '可' || J.s === '結び！') seal(g2, JX + 70, y - 60, (J.s === '結び！' ? 76 : 60) * (1 + big * 0.5), J.s === '結び！' ? '結' : J.s, J.s === '良' ? SHU : J.s === '可' ? '#2a5a8a' : '#a87818', -0.08, ja);      // 2026-12-16: 「良」は朱印、「可」は藍の印、「結び！」は金の印（押した瞬間は、少し大きく）
      else { g2.globalAlpha = ja; U.T(g2, J.s, JX + 70, y - 52 - (26 - J.t) * 1.2, 44, J.c, 'center', U.MIN || U.font, OL, 8); g2.globalAlpha = 1; }
    }
    if (Z.combo >= 5) U.T(g2, Z.combo + ' 連', 360, 342, 30, '#fff0a0', 'center', U.MIN || U.font, OL, 6);
    // 問いの覚え書き
    if (rd.q) { U.T(g2, rd.q.q, 1110, 492, 30, '#fff0a0', 'center', U.MIN || U.font, OL, 6); U.T(g2, '歌の終わりの「結」で、答えの段を斬る', 1110, 530, 22, '#c8c0f0', 'center', U.font, OL, 5); }
    else U.T(g2, '6 割より多く斬れば、太刀を返す', 1110, 492, 26, '#c8c0f0', 'center', U.font, OL, 5);
  }
  // 番の札（2026-12-16: 和紙に墨。呪の番は、右に色紙を置いて、歌を縦書きの散らし書きで）
  function card(g2, Z) {
    var U = R.UI, M = U.MIN || U.font, rd = Z.rd, def = rd.def, q = rd.q, t = Z.t, touch = I.touchOn, Y = 444, Hd = q ? 512 : 330, R1 = q ? 1170 : 1250, yy;
    paper(g2, 330, Y, 1260, Hd);
    U.T(g2, '第 ' + C.NUM[rd.i] + ' 番', 366, Y + 58, 42, INK, 'left', M);
    U.T(g2, def.sub + (def.kind === 'ju' ? '' : '　「' + def.name + '」'), 556, Y + 56, 32, MURA, 'left', M);
    U.T(g2, C.ACTN[Z.act] + 'の幕', R1, Y + 54, 26, '#7a5a40', 'right', M);
    g2.fillStyle = KIN; g2.fillRect(366, Y + 76, R1 - 366, 2);
    if (q) {
      var pm = def.poem.slice(), mk = q.mask;      // mask = 穴うめの問いのとき、歌の中の答えの字を □ にかくす（2026-12-13。前は、答えが同じ札に全文で出ていた）
      if (mk) pm[mk[0]] = pm[mk[0]].slice(0, mk[1]) + '□' + pm[mk[0]].slice(mk[1] + 1);
      shikishi(g2, 1196, Y + 30, 360, 442, pm, def.by);
      seal(g2, 392, Y + 128, 44, '問', SHU, -0.06);
      fitT(g2, q.q, 426, Y + 142, 34, INK, 740, 'left', M);
      U.T(g2, '上の段（' + (touch ? '紅' : 'J') + '）', 370, Y + 210, 26, '#c0306a', 'left', M); fitT(g2, q.a[0], 560, Y + 212, 34, INK, 600, 'left', M);
      U.T(g2, '下の段（' + (touch ? '蒼' : 'K') + '）', 370, Y + 264, 26, '#1f6fa8', 'left', M); fitT(g2, q.a[1], 560, Y + 266, 34, INK, 600, 'left', M);
      g2.fillStyle = 'rgba(120,90,60,0.35)'; g2.fillRect(366, Y + 292, 804, 1);
      fitT(g2, '答えは、歌の終わりに流れてくる「結」を、その段のキーで斬る。', 366, Y + 330, 22, '#5a4650', 800, 'left', M);
      yy = Y + 366;
      if (def.gim) { fitT(g2, 'しかけ：' + def.gim, 366, yy, 22, MURA, 800, 'left', M); yy += 36; }
      if (Z.why) { fitT(g2, 'さっきの答え：' + Z.why[1][0], 366, yy, 21, '#2f6e3a', 800, 'left', M); fitT(g2, '　　　　　　　' + Z.why[1][1], 366, yy + 30, 21, '#2f6e3a', 800, 'left', M); }      // 長いので、2 行に折る
    } else {
      if (TX.ensoBig) { g2.save(); g2.globalAlpha *= 0.3; g2.drawImage(TX.ensoBig, 1430 - TX.ensoBig.width / 2, Y + 150 - TX.ensoBig.height / 2); g2.restore(); }      // 右: 墨の円相に、太刀の名
      vtext(g2, def.name, 1430, Y + 150 - def.name.length * 30, 52, INK, 60);
      fitT(g2, '角崎卿の太刀が、音符になって流れてくる。', 366, Y + 128, 30, INK, 880, 'left', M);
      fitT(g2, '左の輪に重なる拍で、上の段は ' + (touch ? '「紅」' : 'J') + '、下の段は ' + (touch ? '「蒼」' : 'K') + ' で斬る。', 366, Y + 176, 30, INK, 880, 'left', M);
      fitT(g2, '帯 = 押したまま　／　金の音符 = 二つ同時　／　6 割より多く斬れば、太刀を返す', 366, Y + 228, 24, MURA, 880, 'left', M);
    }
    if ((t >> 4) % 2 || Z.cardT < 24) U.T(g2, touch ? '「紅」か「蒼」で、はじめる' : 'Enter / J / K ：はじめる', q ? 768 : 808, Y + Hd - 20, 28, SHU, 'center', M);
    U.T(g2, '← →：音のずれ ' + (C.adj() > 0 ? '+' : '') + C.adj() + ' ms', 1556, Y + Hd - 20, 20, '#7a6a70', 'right', M);
  }
  // 色紙（呪の番の札の右）: 歌を、5 行の縦書きで散らし書き（右の行から。行の書き出しの高さを変える）。左下に、作者
  var CHIRASHI = [0, 46, 12, 64, 30];
  function shikishi(g2, x, y, w, h, pm, by) {
    var i, gr = g2.createLinearGradient(0, y, 0, y + h);
    gr.addColorStop(0, '#e9dcf2'); gr.addColorStop(0.3, '#fbf6ec'); gr.addColorStop(1, '#f5ead6');      // 上に、うすい紫の雲（打曇り）
    g2.save(); g2.shadowColor = 'rgba(60,30,20,0.35)'; g2.shadowBlur = 10; g2.shadowOffsetY = 3; g2.fillStyle = gr; g2.fillRect(x, y, w, h); g2.restore();
    if (TX.washi) { g2.save(); g2.globalAlpha *= 0.45; g2.drawImage(TX.washi, 400, 0, w, h, x, y, w, h); g2.restore(); }
    g2.strokeStyle = KIN; g2.lineWidth = 3; g2.strokeRect(x + 4, y + 4, w - 8, h - 8);
    for (i = 0; i < pm.length; i++) vtext(g2, pm[i], x + w - 52 - i * 60, y + 30 + CHIRASHI[i], 38, INK, 41);
    vtext(g2, by, x + 30, y + h - 30 - by.length * 25, 22, '#6a5560', 25);
  }
  // 呪の番の短冊（角崎卿の右）: 上の句は、角崎卿が詠みかける（紫の墨）。下の句は、紅と蒼が返す（墨）。歌が進むと、字が現れる。
  //   □（穴うめの答え）は、結果まで残す。結びを返すと、□ に朱で答えの字が入り、「返」の印が押されて、短冊が斬れる。返せないと、紫ににごる
  function tanzaku(g2, Z) {
    var rd = Z.rd, def = rd.def, q = rd.q, e = C.E(), x = 1764, y = 452, w = 108, h = 500, pm = def.poem.slice(), mk = q && q.mask, res = Z.state === 'result' && Z.res, won = res && Z.res.win, hi = -1, b, fu, fl, a, cut, dd, cy0, cy1, up, lo;
    if (mk) { if (!won) pm[mk[0]] = pm[mk[0]].slice(0, mk[1]) + '□' + pm[mk[0]].slice(mk[1] + 1); hi = mk[0] === 3 ? mk[1] : mk[0] === 4 ? pm[3].length + 1 + mk[1] : -1; }      // 答えの字は、下の句（左の行）にある
    up = pm[0] + '　' + pm[1] + '　' + pm[2]; lo = pm[3] + '　' + pm[4];
    b = rd.t0 === null ? -99 : (C.now() - rd.t0) / e;
    fu = res ? 1 : clamp((b - rd.kamiB + 0.5) / Math.max(1, rd.shimoB - rd.kamiB), 0, 1); fl = res ? 1 : clamp((b - rd.shimoB + 0.5) / Math.max(1, rd.lastB + 1 - rd.shimoB), 0, 1);
    a = res ? clamp(((Z.res.win ? 120 : 150) - Z.res.t) / 20, 0, 1) : clamp((b + 8) / 4, 0, 1); if (a <= 0) return;
    g2.save(); g2.globalAlpha *= a;
    g2.strokeStyle = '#8a5ab8'; g2.lineWidth = 2; g2.beginPath(); g2.moveTo(x + w / 2, y + 12); g2.lineTo(x + w / 2 - 6, y - 16); g2.moveTo(x + w / 2, y + 12); g2.lineTo(x + w / 2 + 6, y - 16); g2.stroke();      // 短冊をつるす紐
    cut = won ? Math.min(1, Z.res.t / 12) : 0;
    if (!cut) tz(g2, x, y, w, h, up, lo, fu, fl, hi, res && !won);
    else {      // 斜めに斬れて、上の半分は左上へ、下の半分は右下へ
      dd = cut * 10; cy0 = y + h * 0.42; cy1 = y + h * 0.58;
      g2.save(); g2.translate(-dd * 0.4, -dd); g2.beginPath(); g2.moveTo(x - 30, y - 30); g2.lineTo(x + w + 30, y - 30); g2.lineTo(x + w + 30, cy1); g2.lineTo(x - 30, cy0); g2.closePath(); g2.clip(); tz(g2, x, y, w, h, up, lo, fu, fl, hi, false); g2.restore();
      g2.save(); g2.translate(dd * 0.4, dd); g2.beginPath(); g2.moveTo(x - 30, cy0); g2.lineTo(x + w + 30, cy1); g2.lineTo(x + w + 30, y + h + 30); g2.lineTo(x - 30, y + h + 30); g2.closePath(); g2.clip(); tz(g2, x, y, w, h, up, lo, fu, fl, hi, false); g2.restore();
      if (Z.res.t < 16) { g2.strokeStyle = 'rgba(255,255,255,' + (1 - Z.res.t / 16) + ')'; g2.lineWidth = 4; g2.beginPath(); g2.moveTo(x - 30, cy0 - 3); g2.lineTo(x + w + 30, cy1 + 3); g2.stroke(); }
      seal(g2, x + w / 2 + 4, y + h * 0.8, 64 * (1 + Math.max(0, 1 - Z.res.t / 6) * 0.6), '返', SHU, 0.1, Math.min(1, Z.res.t / 4));
    }
    g2.restore();
  }
  function tz(g2, x, y, w, h, up, lo, fu, fl, hi, dim) {      // 短冊の紙と、二行の歌
    var gr = g2.createLinearGradient(0, y, 0, y + h);
    gr.addColorStop(0, '#d9c6ee'); gr.addColorStop(0.2, '#f8f2e6'); gr.addColorStop(0.82, '#f8f2e6'); gr.addColorStop(1, '#cfe0f2');      // 上に紫、下に藍の、うすい雲
    g2.save(); g2.shadowColor = 'rgba(0,0,0,0.5)'; g2.shadowBlur = 16; g2.shadowOffsetY = 5; g2.fillStyle = gr; g2.fillRect(x, y, w, h); g2.restore();
    if (TX.washi) { g2.save(); g2.globalAlpha *= 0.4; g2.drawImage(TX.washi, 800, 0, w, h, x, y, w, h); g2.restore(); }
    g2.strokeStyle = KIN; g2.lineWidth = 2; g2.strokeRect(x + 3, y + 3, w - 6, h - 6);
    col(g2, up, x + w - 34, y + 22, fu, MURA, -1);
    col(g2, lo, x + 34, y + 22 + 52, fl, INK, hi);
    if (dim) { g2.fillStyle = 'rgba(70,24,100,0.38)'; g2.fillRect(x, y, w, h); }
  }
  function col(g2, s, x, y, f, c, hi) {      // 縦の一行を、f（0〜1）のぶんだけ書く（書きかけの字は、うすく）。hi = 朱で書く字（穴うめの答え）
    var n = s.length, k = f * n, i, a, A0 = g2.globalAlpha;
    g2.font = '24px ' + R.UI.MIN; g2.textAlign = 'center'; g2.textBaseline = 'middle';
    for (i = 0; i < n; i++) { a = clamp(k - i, 0, 1); if (a <= 0) break; g2.globalAlpha = A0 * a; g2.fillStyle = (i === hi || s[i] === '□') ? SHU : c; g2.fillText(s[i], x, y + i * 26 + 13); }
    g2.globalAlpha = A0; g2.textBaseline = 'alphabetic';
  }
  // 決着の余韻（2026-12-16）: 十番の歌（小町）が、夜空に縦書きで一行ずつ浮かぶ → 判「左勝」→ 潮へ溶けていく。時刻は 85_uta.js の YO
  var YOIN_X = [1040, 928, 816, 704, 592], YOIN_Y = [150, 210, 160, 236, 186];
  function yoin(g2, Z) {
    var Y = C.YO, s = Z.seq, def = C.RD[C.RD.length - 1], pm = def.poem, U = R.UI, i, j, a, k, v, u, x, y, dk, gr, sc;
    if (s < Y.col0 - 30) return;
    dk = clamp((s - (Y.col0 - 30)) / 40, 0, 1) * (1 - clamp((s - (Y.end - 40)) / 40, 0, 1));
    gr = g2.createLinearGradient(0, 0, 0, 1080); gr.addColorStop(0, 'rgba(4,4,20,' + 0.55 * dk + ')'); gr.addColorStop(0.6, 'rgba(4,4,20,' + 0.3 * dk + ')'); gr.addColorStop(1, 'rgba(4,4,20,' + 0.12 * dk + ')');
    g2.fillStyle = gr; g2.fillRect(0, 0, 1920, 1080);      // 夜を少し深く（歌が読めるように）
    u = s < Y.melt ? 0 : (s - Y.melt) / (Y.meltEnd - Y.melt);      // 2026-12-16: 溶けきるのは meltEnd（前は end - 24 = 同じコマ。そのあとに一句が入った）
    g2.save(); g2.font = '54px ' + U.MIN; g2.textAlign = 'center'; g2.textBaseline = 'middle'; g2.shadowColor = 'rgba(150,200,255,0.9)'; g2.shadowBlur = 18;
    for (i = 0; i < pm.length; i++) for (j = 0; j < pm[i].length; j++) {
      a = clamp((s - Y.col0 - i * Y.colGap - j * 2) / 10, 0, 1); if (a <= 0) break;
      k = i * 10 + j; v = clamp((u - (1 - j / 7) * 0.34 - hash(k * 7 + 3) * 0.12) / 0.5, 0, 1);      // 下の字から順に、潮へ沈んで溶けていく
      x = YOIN_X[i] + Math.sin(s * 0.03 + k) * 5 * v; y = YOIN_Y[i] + j * 58 + 29 + v * v * 150;
      g2.globalAlpha = a * (1 - v) * 0.96; g2.fillStyle = v > 0 ? 'rgb(' + ((232 - v * 70) | 0) + ',' + ((242 - v * 30) | 0) + ',255)' : '#eef4ff';
      g2.fillText(pm[i][j], x, y);
    }
    g2.restore();
    a = clamp((s - (Y.col0 + pm.length * Y.colGap + 6)) / 20, 0, 1) * (1 - clamp(u * 1.6, 0, 1));
    if (a > 0) { g2.save(); g2.globalAlpha = a * 0.85; vtext(g2, def.by, 500, 300, 28, '#cfd8f0', 30); g2.restore(); }      // 作者（落款のように、歌の終わりの左へ）
    if (s >= Y.han) {
      a = clamp((s - Y.han) / 3, 0, 1) * (1 - clamp(u * 1.4, 0, 1)); sc = 1 + Math.max(0, 1 - (s - Y.han) / 8) * 0.7;
      if (a > 0) { g2.save(); g2.translate(500, 500); g2.scale(sc, sc); seal(g2, 0, 0, 88, '左勝', SHU, -0.06, a); g2.restore(); }
      a = clamp((s - Y.han - 10) / 20, 0, 1) * (1 - clamp(u * 1.4, 0, 1));
      if (a > 0) { g2.save(); g2.globalAlpha = a; vtext(g2, '十番歌合　判は左の勝ち', 424, 300, 26, KIN2, 28); g2.restore(); }      // 判詞（落款の、さらに左）
    }
  }
  // 角崎卿の一句（2026-12-16）: 時刻は 85_uta.js の YO（kuPaper・kuCol・kuSign・kuSeal・kuChiru）、句は KU。
  //   色紙は、小町の歌があったところ（青い月の左）。1 字ずつ、上から下へ筆が進む（字の形は明朝。にじみ・かすれは、一度だけ描いておく）
  var KUC = { x: 610, y: 110, w: 480, h: 520 }, KUX = [1000, 886, 772], KUY = [160, 194, 222], KUP = 78, KUS = 70, SUMI = '#1d1418', PET = ['#ff9ad8', '#ffd0ee', '#c070ff', '#f4c8ff'], inkGl = {}, inkTmp = null;
  function inkGlyph(ch, size, seed) {      // 墨の字: 筆のふるえ（少しずらして重ねる）・にじみ（ぼかしの影）・かすれ（細い白い筋）・墨だまり
    var key = ch + '_' + size + '_' + seed, S, c, g, i, x, y, w, h, gr;
    if (inkGl[key]) return inkGl[key];
    S = Math.ceil(size * 1.5); c = R.mk(S, S); g = c.getContext('2d');
    g.font = '600 ' + size + 'px ' + R.UI.MIN; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = SUMI;
    g.shadowColor = 'rgba(46,28,40,0.55)'; g.shadowBlur = size * 0.08;
    for (i = 0; i < 4; i++) { g.save(); g.globalAlpha = i ? 0.4 : 1; g.translate(S / 2 + (hash(seed * 31 + i * 7) - 0.5) * size * 0.04, S / 2 + (hash(seed * 17 + i * 5) - 0.5) * size * 0.04); g.rotate((hash(seed * 13 + i) - 0.5) * 0.05); g.fillText(ch, 0, 0); g.restore(); }
    g.shadowBlur = 0; g.shadowColor = 'rgba(0,0,0,0)';
    g.globalCompositeOperation = 'destination-out';      // かすれ: 筆の運びにそって（たて・ななめ。横に切る筋は入れない）。字の下のほう（筆が かわいてくる所）に多く
    for (i = 0; i < 26; i++) {
      x = S * 0.15 + hash(seed * 41 + i * 3) * S * 0.7; y = S * 0.3 + Math.sqrt(hash(seed * 43 + i * 5)) * S * 0.55; w = 0.5 + hash(seed * 47 + i) * 1.1; h = size * (0.06 + hash(seed * 53 + i) * 0.16);
      g.globalAlpha = 0.22 + hash(seed * 61 + i) * 0.36; g.save(); g.translate(x, y); g.rotate([0, 0.3, -0.3, 0.75, -0.75][(hash(seed * 59 + i) * 5) | 0]); g.fillRect(-w / 2, -h / 2, w, h); g.restore();
    }
    g.globalCompositeOperation = 'source-atop'; g.globalAlpha = 1;      // 墨だまり（筆の入りと止め）
    for (i = 0; i < 5; i++) { x = S * (0.22 + hash(seed * 67 + i) * 0.56); y = S * (0.22 + hash(seed * 71 + i) * 0.56); gr = g.createRadialGradient(x, y, 0, x, y, size * 0.16); gr.addColorStop(0, 'rgba(0,0,0,0.55)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(x - size * 0.2, y - size * 0.2, size * 0.4, size * 0.4); }
    g.globalCompositeOperation = 'source-over';
    return (inkGl[key] = c);
  }
  function inkChar(g2, gl, cx, cy, p, age) {      // p = 筆の進み（0〜1。上から下へ、少しななめに）。age = 書き終えてからのコマ（ぬれた墨は濃く、かわくと落ち着く）
    var S = gl.width, x0 = cx - S / 2, y0 = cy - S / 2, src = gl, k, gr, e, B = 0.3, wet;
    if (p <= 0) return;
    if (p < 1) {
      if (!inkTmp || inkTmp.width < S) inkTmp = R.mk(S, S);
      k = inkTmp.getContext('2d'); k.globalCompositeOperation = 'source-over'; k.globalAlpha = 1; k.clearRect(0, 0, inkTmp.width, inkTmp.height); k.drawImage(gl, 0, 0);
      e = p * (1 + B) * S; gr = k.createLinearGradient(0, e - B * S, S * 0.14, e); gr.addColorStop(0, 'rgba(0,0,0,1)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
      k.globalCompositeOperation = 'destination-in'; k.fillStyle = gr; k.fillRect(0, 0, S, S); k.globalCompositeOperation = 'source-over'; src = inkTmp;
    }
    g2.drawImage(src, 0, 0, S, S, x0, y0, S, S);
    wet = p < 1 ? 1 : clamp(1 - age / 32, 0, 1);
    if (wet > 0) { g2.save(); g2.globalAlpha *= wet * 0.4; g2.globalCompositeOperation = 'multiply'; g2.drawImage(src, 0, 0, S, S, x0, y0, S, S); g2.restore(); }
  }
  function petal(g2, x, y, r, rot, c, a) {      // 花びら（先に、小さな切れこみ）
    if (a <= 0.01) return;
    g2.save(); g2.globalAlpha *= a; g2.translate(x, y); g2.rotate(rot); g2.fillStyle = c;
    g2.beginPath(); g2.moveTo(0, -r); g2.quadraticCurveTo(r * 0.95, -r * 0.25, r * 0.16, r); g2.lineTo(0, r * 0.74); g2.lineTo(-r * 0.16, r); g2.quadraticCurveTo(-r * 0.95, -r * 0.25, 0, -r); g2.fill(); g2.restore();
  }
  function kuCard(g2, x, y, w, h) {      // 色紙: 打曇（上に紫、下に藍の、うすい雲）・和紙と金砂子・金のふち
    var gr;
    g2.save(); g2.shadowColor = 'rgba(0,0,0,0.6)'; g2.shadowBlur = 30; g2.shadowOffsetY = 10; g2.fillStyle = '#f6efde'; g2.fillRect(x, y, w, h); g2.restore();
    if (TX.washi) { g2.save(); g2.globalAlpha *= 0.6; g2.drawImage(TX.washi, 300, 0, w, Math.min(h, TX.washi.height), x, y, w, h); g2.restore(); }
    gr = g2.createLinearGradient(0, y, 0, y + h); gr.addColorStop(0, 'rgba(112,64,168,0.45)'); gr.addColorStop(0.15, 'rgba(112,64,168,0)'); gr.addColorStop(0.85, 'rgba(56,86,168,0)'); gr.addColorStop(1, 'rgba(56,86,168,0.4)');
    g2.fillStyle = gr; g2.fillRect(x, y, w, h);
    g2.strokeStyle = KIN; g2.lineWidth = 3; g2.strokeRect(x + 5, y + 5, w - 10, h - 10);
    g2.strokeStyle = 'rgba(216,178,90,0.55)'; g2.lineWidth = 1; g2.strokeRect(x + 11, y + 11, w - 22, h - 22);
  }
  function kuPos(K, i, j, idx) {      // 句の 1 字の置き場所: 漢字は大きく、かなは少し小さく詰める。手で書いたように、少しゆらす
    var y = KUY[i], k, big;
    for (k = 0; k < j; k++) y += KUP * (K.cols[i].charCodeAt(k) >= 0x4e00 ? 1.04 : 0.9);
    big = K.cols[i].charCodeAt(j) >= 0x4e00;
    return { x: KUX[i] + (hash(idx * 19 + 2) - 0.5) * 8, y: y + KUP * (big ? 1.04 : 0.9) / 2, r: (hash(idx * 23 + 4) - 0.5) * 0.06, sz: big ? KUS : Math.round(KUS * 0.86) };
  }
  function haiku(g2, Z) {
    var Y = C.YO, K = C.KU, s = Z.seq, D = s - Y.kuChiru, CX = KUC.x + KUC.w / 2, CY = KUC.y + KUC.h / 2, i, j, n, u, a, f, x, y, x0, y0, x1, y1, x2, y2, h1, h2, st, p, sc, cA, idx, Dd, q;
    if (!Y.kuCol || s < Y.kuPaper) return;
    // 花びらが寄って、色紙になる（片ひざの角崎卿の胸のあたりから、弧を描いて）
    for (j = 0; j < 36; j++) {
      u = clamp((s - Y.kuPaper - j * 0.5) / 26, 0, 1); if (u <= 0) continue;
      a = u < 1 ? Math.min(1, u * 4) : 1 - clamp((s - Y.kuPaper - j * 0.5 - 26) / 8, 0, 1); if (a <= 0) continue;
      h1 = hash(j * 13 + 5); h2 = hash(j * 29 + 7);
      x0 = 1540 + (h1 - 0.5) * 90; y0 = 780 + (h2 - 0.5) * 120; x2 = KUC.x + 30 + hash(j * 37 + 1) * (KUC.w - 60); y2 = KUC.y + 30 + hash(j * 41 + 3) * (KUC.h - 60);
      x1 = (x0 + x2) / 2 + (h2 - 0.5) * 260; y1 = Math.min(y0, y2) - 140 - h1 * 140;
      n = 1 - (1 - u) * (1 - u);      // 寄るほど、ゆっくり
      x = (1 - n) * (1 - n) * x0 + 2 * (1 - n) * n * x1 + n * n * x2; y = (1 - n) * (1 - n) * y0 + 2 * (1 - n) * n * y1 + n * n * y2;
      petal(g2, x, y, 7 + h1 * 6, s * 0.12 + j, PET[j % 4], a);
    }
    f = clamp((s - Y.kuPaper - 10) / 26, 0, 1); cA = f * (1 - clamp((D - 18) / 30, 0, 1));      // 色紙の濃さ（できあがる → 最後は花びらになって消える）
    if (cA > 0) {
      sc = 0.93 + 0.07 * (1 - (1 - f) * (1 - f));
      g2.save(); g2.globalAlpha = cA; g2.translate(CX, CY + Math.sin(s * 0.03) * 3); g2.rotate(Math.sin(s * 0.02) * 0.006); g2.scale(sc, sc); g2.translate(-CX, -CY);      // 浜の風で、ゆるく揺れる
      kuCard(g2, KUC.x, KUC.y, KUC.w, KUC.h);
      for (idx = 0, i = 0; i < K.cols.length; i++) for (j = 0; j < K.cols[i].length; j++, idx++) {      // 句: 右の行から。花びらになるときも、右の行から順に
        st = Y.kuCol[i] + j * Y.kuCh; p = clamp((s - st) / (Y.kuCh * 1.4), 0, 1); if (p <= 0) continue;
        a = 1 - clamp((D - idx * 1.5) / 16, 0, 1); if (a <= 0) continue;
        q = kuPos(K, i, j, idx);
        g2.save(); g2.globalAlpha *= a; g2.translate(q.x, q.y); g2.rotate(q.r); inkChar(g2, inkGlyph(K.cols[i][j], q.sz, idx), 0, 0, p, s - st - Y.kuCh * 1.4); g2.restore();
      }
      for (j = 0; j < K.sign.length; j++) { st = Y.kuSign + j * 7; p = clamp((s - st) / 10, 0, 1); if (p > 0) inkChar(g2, inkGlyph(K.sign[j], 32, 100 + j), 676, 436 + j * 36 + 18, p, s - st - 10); }      // 名
      if (s >= Y.kuSeal) { a = clamp((s - Y.kuSeal) / 3, 0, 1); sc = 1 + Math.max(0, 1 - (s - Y.kuSeal) / 8) * 0.7; g2.save(); g2.translate(676, 562); g2.scale(sc, sc); seal(g2, 0, 0, 50, K.sign, SHU, 0.05, a * cA); g2.restore(); }      // 落款
      g2.restore();
    }
    if (D <= 0) return;
    // 句が花びらになって、月へ（右上の、青い月のほうへ。風が強まるように、だんだん速く）
    for (idx = 0, i = 0; i < K.cols.length; i++) for (j = 0; j < K.cols[i].length; j++, idx++) {
      Dd = D - idx * 1.5; if (Dd <= 0) continue; q = kuPos(K, i, j, idx);
      for (n = 0; n < 7; n++) {
        h1 = hash(idx * 61 + n * 7 + 3); h2 = hash(idx * 53 + n * 11 + 9);
        x = q.x + (h1 - 0.5) * 56 + Dd * (3.2 + h1 * 3.4) + Dd * Dd * 0.03 + Math.sin(Dd * 0.08 + n) * 10; y = q.y + (h2 - 0.5) * 56 - Dd * (1.4 + h2 * 2.0) - Dd * Dd * 0.012 + Math.cos(Dd * 0.06 + idx) * 6;
        petal(g2, x, y, 6 + h2 * 6, Dd * (0.06 + h1 * 0.1) + n, PET[(idx + n) % 4], Math.min(1, Dd / 4) * (1 - clamp((Dd - 22) / 18, 0, 1)));
      }
    }
    for (n = 0; n < 40; n++) {      // 色紙も、花びらに
      Dd = D - 14 - hash(n * 17 + 1) * 14; if (Dd <= 0) continue;
      h1 = hash(n * 23 + 5); h2 = hash(n * 31 + 7);
      x = KUC.x + h1 * KUC.w + Dd * (2.6 + h2 * 3.0) + Dd * Dd * 0.03; y = KUC.y + h2 * KUC.h - Dd * (1.0 + h1 * 1.8) - Dd * Dd * 0.012 + Math.sin(Dd * 0.07 + n) * 8;
      petal(g2, x, y, 6 + h1 * 6, Dd * 0.08 + n, PET[n % 4], Math.min(1, Dd / 4) * (1 - clamp((Dd - 18) / 18, 0, 1)));
    }
  }
  function hud(g2) {
    var U = R.UI, Z = C.z(), p = G.pl, rd = Z.rd, i, x, c, v, pre = Z.state === 'ready' || Z.state === 'between' || Z.state === 'goal';
    if (G.state === 'talk') return;
    if (Z.state === 'finish') { yoin(g2, Z); haiku(g2, Z); }      // 決着の余韻（夜空の歌）と、角崎卿の一句。HUD の下に描く
    g2.save(); if (Z.state === 'finish') g2.globalAlpha = 1 - clamp((Z.seq - 96) / 24, 0, 1) * 0.88;      // 余韻のあいだは、HUD をうすく
    // 左上: 二人の体力
    box(g2, 16, 16, 368, 180, COL[p.who], 0.7);
    g2.fillStyle = 'rgba(20,10,22,0.92)'; g2.fillRect(296, 4, 80, 26); g2.strokeStyle = KIN; g2.lineWidth = 2; g2.strokeRect(296, 4, 80, 26); U.T(g2, '左方', 336, 25, 20, KIN2, 'center', U.MIN || U.font);      // 歌合の「左方（ひだりかた）」
    ['kurenai', 'aoi'].forEach(function (k, m) {
      var ch = p.chars[k], y = 26 + m * 62, r = ch.hp / ch.max;
      if (U.drawFace) U.drawFace(g2, k, ch.down ? 'blank' : 'normal', 'hud', 26, y, 78, 52);
      U.T(g2, NM[k], 116, y + 26, 28, COL[k], 'left', U.MIN || U.font, OL, 5); U.T(g2, ch.down ? 'DOWN' : m ? '下の段' : '上の段', 116, y + 50, 17, ch.down ? '#ff6a7a' : '#c8c0f0', 'left', U.font, OL, 4);
      bar(g2, 196, y + 12, 172, 18, r, r < 0.3 ? '#ff4a5e' : '#5aff8a', r < 0.3 ? '#ff9a6a' : '#b8ffd0');
    });
    var sp = R.SPR && R.SPR.items; g2.imageSmoothingEnabled = false;
    if (sp && sp.potion) g2.drawImage(sp.potion, 30, 156, 22, 28); U.T(g2, '×' + (p.potions || 0) + '　（1）', 60, 182, 24, '#ffffff', 'left', U.font, OL, 5);
    // 上のまん中: 角崎卿と、番の数
    if (!pre) {
      U.T(g2, '右方', 690, 52, 22, KIN2, 'right', U.MIN || U.font, OL, 4);      // 歌合の「右方（みぎかた）」
      U.T(g2, '角崎卿', 800, 56, 34, COL.kado, 'right', U.MIN || U.font, OL, 7);
      for (i = 0; i < C.KHP; i++) { x = 824 + i * 40 + (i >= 6 ? 24 : i >= 3 ? 12 : 0); g2.fillStyle = 'rgba(10,6,30,0.8)'; g2.fillRect(x - 2, 30, 36, 28); g2.fillStyle = i < C.KHP - Z.kado.hp ? 'rgba(255,255,255,0.18)' : i === Z.ri && Z.state !== 'finish' ? '#fff0a0' : '#c070ff'; g2.fillRect(x, 32, 32, 24); }
      if (rd && Z.state !== 'finish') U.T(g2, '第 ' + C.NUM[rd.i] + ' 番　' + rd.def.sub + '「' + rd.def.name + '」', 960, 104, 28, '#ffffff', 'center', U.MIN || U.font, OL, 6);
    }
    // 右上: 潮・星砂・時間
    var sec = ((G.stg && G.stg.time) || 0) / 60, mm = Math.floor(sec / 60), ss = Math.floor(sec % 60), hot = Z.tide >= C.TIDE_MAX - 4;
    box(g2, 1536, 16, 368, 196, '#7ad8ff', 0.7);
    U.T(g2, '潮', 1556, 58, 30, '#8fd0ff', 'left', U.MIN || U.font, OL, 5); U.T(g2, Z.tide + ' / ' + C.TIDE_MAX, 1884, 58, 28, hot ? ((Z.t >> 3) % 2 ? '#ff6a7a' : '#ffffff') : '#dff2ff', 'right', U.font, OL, 5);
    for (i = 0; i < C.TIDE_MAX; i++) { g2.fillStyle = i < Z.tide ? (hot ? '#ff6a9a' : '#37a6ff') : 'rgba(255,255,255,0.16)'; g2.fillRect(1556 + i * 20.5, 70, 17, 14); }
    v = Z.star >= C.WISH;
    U.T(g2, '星砂', 1556, 126, 26, '#fff0a0', 'left', U.MIN || U.font, OL, 5); x = (Z.star % C.WISH) / C.WISH + (Z.star >= C.WISH * 2 ? 1 : 0); bar(g2, 1640, 108, 244, 16, x, '#ffd36a', '#fff6c0');
    if (rd && rd.star > 0 && x < 1) { g2.fillStyle = 'rgba(255,246,192,0.45)'; g2.fillRect(1640 + Math.round(244 * x), 108, Math.round(244 * Math.min(1 - x, rd.star / C.WISH)), 16); }      // この番で集めているぶん（番を取ると、手に入る）
    U.T(g2, v ? (I.touchOn ? '「願い」：潮を押し戻す' : 'Space：星砂の願い（潮を押し戻す）') : '「良」で集め、番を取ると手に入る', 1884, 156, 19, v ? ((Z.t >> 3) % 2 ? '#fff0a0' : '#ffffff') : '#a8a0c8', 'right', U.font, OL, 4);
    if (v) U.T(g2, '×' + Math.floor(Z.star / C.WISH), 1640, 156, 22, '#fff0a0', 'left', U.font, OL, 4);
    U.T(g2, 'TIME', 1556, 196, 20, '#bfe4ff', 'left', U.SERIF || U.font, OL, 5); U.T(g2, mm + ':' + ('0' + ss).slice(-2), 1700, 198, 26, '#ffffff', 'left', U.font, OL, 5); U.T(g2, '取られた番 ' + (Z.fails + Z.miss * 2), 1884, 196, 18, '#c8c0f0', 'right', U.font, OL, 4);
    g2.restore();
    // 段と音符
    if (!pre && Z.state !== 'finish' && Z.state !== 'over' && Z.state !== 'lost' && Z.state !== 'flood' && rd) lanes(g2, Z);
    if (Z.state === 'card' && !Z.paused) card(g2, Z);
    if (Z.state === 'result' && Z.res && rd.def.kind === 'ken') U.T(g2, '斬った拍　' + Math.round(Z.res.acc * 100) + ' %', 960, 620, 34, Z.res.win ? '#fff0a0' : '#ff8aa8', 'center', U.MIN || U.font, OL, 6);
    // ひとこと（画面の下の細い帯）
    if (Z.speech && !Z.paused) {
      var S = Z.speech, two = S.text.length > 1; c = COL[S.who] || '#ffffff';
      box(g2, 420, 962, 1080, 104, c, 0.9); faceIcon(g2, S.who, 430, 970);
      if (!two) U.T(g2, NM[S.who] || '', 536, 998, 22, c, 'left', U.MIN || U.font, OL, 5);
      S.text.forEach(function (ln, m) { U.T(g2, ln, 536, (two ? 1006 : 1042) + m * 42, 30, '#ffffff', 'left', U.font, OL, 5); });
      if (two) U.T(g2, NM[S.who] || '', 1484, 992, 20, c, 'right', U.MIN || U.font, OL, 4);
    }
    if (Z.paused) {
      g2.fillStyle = 'rgba(6,2,20,0.55)'; g2.fillRect(0, 0, 1920, 1080); U.T(g2, 'PAUSE', 960, 330, 90, '#ffffff', 'center', U.font, '#3a1470', 10); U.T(g2, I.touchOn ? '「Ⅱ」で再開（1 小節おいて、続きから）' : 'Esc / Enter で再開（1 小節おいて、続きから）', 960, 400, 30, '#c8c0f0', 'center', U.font, OL, 5);
      box(g2, 510, 450, 900, 330, '#8fd0ff', 0.85);
      (I.touchOn ? [['上の段（紅）を斬る', '左下の「紅」'], ['下の段（蒼）を斬る', '右下の「蒼」'], ['帯', '押したまま'], ['金の音符', '「紅」と「蒼」を同時に'], ['黒い「ず」', '斬らない'], ['星砂の願い（潮を押し戻す）', '「願い」'], ['回復薬', '「薬」']] : [['上の段（紅）を斬る', 'J'], ['下の段（蒼）を斬る', 'K'], ['帯', '押したまま'], ['金の音符', 'J と K を同時に'], ['黒い「ず」', '斬らない'], ['星砂の願い（潮を押し戻す）', 'Space'], ['回復薬', '1']]).forEach(function (k, m) { U.T(g2, k[0], 540, 496 + m * 42, 25, '#c8c0f0', 'left', U.font, OL, 4); U.T(g2, k[1], 1380, 496 + m * 42, 25, '#bfe4ff', 'right', U.font, OL, 4); });
    }
    if (Z.banner && !Z.paused) {
      var B = Z.banner, u = 1 - B.t / B.T, a = Math.min(1, B.t / 20, u * 8), sl = (1 - Math.min(1, u * 6)) * 300, by = Z.state === 'card' ? 300 : 540, wn = B.kind === 'win', sc;
      g2.globalAlpha = a;
      if (B.kind === 'act') {      // 2026-12-16: 幕開き = 和紙の帯に、大きな墨の字。右に「歌合」の朱印
        paper(g2, 410 + sl, by - 70, 1100, 132, false); g2.fillStyle = KIN; g2.fillRect(410 + sl, by - 70, 1100, 3); g2.fillRect(410 + sl, by + 59, 1100, 3);
        U.T(g2, B.s, 940 + sl, by + 24, 68, INK, 'center', U.MIN || U.font);
        seal(g2, 1430 + sl, by - 4, 84, '歌合', SHU, -0.06, a);
      } else if (wn || B.kind === 'lose') {      // 判 = 番を取ったら「左勝」（紅と蒼）、取られたら「右勝」（角崎卿）の印
        sc = 1 + Math.max(0, 1 - u * 9) * 0.7;
        g2.fillStyle = 'rgba(10,6,24,0.74)'; g2.fillRect(0, by - 72, 1920, 136); g2.fillStyle = wn ? KIN : '#8a5ab8'; g2.fillRect(0, by - 72, 1920, 3); g2.fillRect(0, by + 61, 1920, 3);
        U.T(g2, B.s, 900 + sl, by + 12, 62, B.c, 'center', U.MIN || U.font, OL, 10);
        U.T(g2, wn ? '判　――　左（紅・蒼）の勝ち' : '判　――　右（角崎卿）の勝ち', 900 + sl, by + 50, 24, wn ? KIN2 : '#d8b8f0', 'center', U.MIN || U.font, OL, 5);
        g2.save(); g2.translate(1330 + sl, by - 6); g2.scale(sc, sc); seal(g2, 0, 0, 96, wn ? '左勝' : '右勝', wn ? SHU : '#5a2a7a', -0.08, a); g2.restore();
      } else {
        g2.fillStyle = 'rgba(6,10,40,0.7)'; g2.fillRect(0, by - 60, 1920, 110); g2.fillStyle = B.c; g2.fillRect(0, by - 60, 1920, 4); g2.fillRect(0, by + 46, 1920, 4);
        U.T(g2, B.s, 960 + sl, by + 18, 62, B.c, 'center', U.MIN || U.font, OL, 10);
      }
      g2.globalAlpha = 1;
    }
    if (rd && rd.def.kind === 'ju' && (Z.state === 'play' || Z.state === 'result') && !Z.paused) tanzaku(g2, Z);      // 呪の番の短冊（判の帯より手前に）
    if (Z.flash > 0) { g2.fillStyle = 'rgba(255,60,80,' + Z.flash * 0.5 + ')'; g2.fillRect(0, 0, 1920, 1080); }
  }

  var cam = 0;      // 会話のあいだ、画面を少し上へ送る（人物が、会話の窓に隠れないように）
  R.UtaDraw = {
    setup: setup,
    draw: function (F, SCALE) {
      if (!C) setup();
      var Z = C.z(); if (!Z) return;
      scene();
      var ox = Z.shake > 0.5 ? Math.round((Math.random() - 0.5) * Z.shake) : 0, oy = Z.shake > 0.5 ? Math.round((Math.random() - 0.5) * Z.shake) : 0;
      F.setTransform(1, 0, 0, 1, 0, 0); F.globalAlpha = 1; F.globalCompositeOperation = 'source-over'; F.imageSmoothingEnabled = false;
      var want = G.state === 'talk' ? 44 : 0; cam += (want - cam) * 0.1; if (Math.abs(want - cam) < 0.6) cam = want;
      var cy = Math.round(cam);
      if (cy > 0) { F.fillStyle = '#4a6a96'; F.fillRect(0, (H - cy - 1) * SCALE, W * SCALE, (cy + 1) * SCALE); }
      F.drawImage(cvLo, ox * SCALE, (oy - cy) * SCALE, W * SCALE, H * SCALE);
      chars(F, SCALE, ox, oy - cy);
      F.setTransform(1, 0, 0, 1, 0, 0);
    },
    hud: function (g2) { if (!C) setup(); if (C.z()) hud(g2); }
  };

  // ================================================================ 第4章の終わり（90_main.js の 'ending4'）
  R.drawEnding4 = function (F) {
    var U = R.UI, t = G.stateT, a = Math.min(1, t / 60), i, x, y, gr = F.createLinearGradient(0, 0, 0, 760);
    gr.addColorStop(0, '#0a1238'); gr.addColorStop(0.7, '#3a4a8a'); gr.addColorStop(1, '#ffb48a'); F.fillStyle = '#04061a'; F.fillRect(0, 0, 1920, 1080); F.globalAlpha = a; F.fillStyle = gr; F.fillRect(0, 0, 1920, 760);
    for (i = 0; i < 50; i++) { x = hash(i * 13) * 1920; y = hash(i * 29) * 420; F.fillStyle = 'rgba(255,255,255,' + (0.25 + 0.4 * hash(i + (t >> 4))) + ')'; F.fillRect(x, y, 3, 3); }
    F.fillStyle = 'rgba(205,232,255,0.9)'; F.beginPath(); F.arc(1400, 260, 96, 0, PI * 2); F.fill(); F.fillStyle = 'rgba(255,100,150,0.75)'; F.beginPath(); F.arc(500, 220, 40, 0, PI * 2); F.fill();
    F.fillStyle = '#1c3c78'; F.fillRect(0, 760, 1920, 320);
    F.fillStyle = '#f2efe2'; F.beginPath(); F.moveTo(300, 1080); F.quadraticCurveTo(700, 800, 960, 800); F.quadraticCurveTo(1220, 800, 1620, 1080); F.fill();      // 百合ヶ浜
    for (i = 0; i < 30; i++) if ((i + (t >> 4)) % 5 === 0) { F.fillStyle = '#fff6c0'; F.fillRect(520 + hash(i * 7) * 880, 850 + hash(i * 11) * 200, 5, 5); }
    F.globalAlpha = Math.min(1, Math.max(0, (t - 30) / 50));
    U.T(F, '第4章　YORON ISLAND', 960, 430, 64, '#bfe4ff', 'center', U.MIN || U.font, OL, 8);
    U.T(F, '完', 960, 560, 120, '#ffffff', 'center', U.MIN || U.font, OL, 10);
    F.globalAlpha = Math.min(1, Math.max(0, (t - 100) / 50));
    U.T(F, '光は、道の島を北へ。　―― 二つの月の物語は、つづく', 960, 660, 34, '#e0e6ff', 'center', U.SERIF || U.font, OL, 5);      // 2026-12-15: 前は「門は、半ば開いた。」。次の章（大隅）へつながる一言に
    if (t > 120 && (t >> 5) % 2) U.T(F, 'ENTER', 960, 1030, 30, '#6a6490', 'center', U.font, OL, 4);
    F.globalAlpha = 1;
  };
})();

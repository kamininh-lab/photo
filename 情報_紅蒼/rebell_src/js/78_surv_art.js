// 第3章 第5話（古仁屋）のサバイバルの、町の形と絵（R.SurvArt）。遊び方は 78_survivor.js（R.Surv）。
//   夜の古仁屋の港を、上から見下ろした形（110 x 80 マス、1 マス 16 ドット）。北は高台の森と神社、まん中に町、南に岸壁と大島海峡。
//   町の並び・建物・船・灯台などは、私の解釈（実際の古仁屋の地図を写したものではない）。
//   col: 0 = 歩ける / 1 = 建物・木・崖（だれも通れない。空を飛ぶ影だけ越える）/ 2 = 海（影は通れる。二人は入れない）
(function () {
  'use strict';
  var R = window.REBELL, T = 16, MW = 110, MH = 80, SEA = 60, PI = Math.PI;
  var A = null;

  function mk(w, h, fn) { var c = R.mk(w, h), g = c.getContext('2d'), P = R.painter(g); fn(P, g); return c; }
  function hash(n) { n = (n | 0) * 374761393; n = (n ^ (n >>> 13)) * 1274126177; n = n ^ (n >>> 16); return ((n >>> 0) % 10007) / 10007; }

  // ================================================================ 町の形
  function layout() {
    var col = new Uint8Array(MW * MH), rnd = R.rng(5151), B = [], trees = [], lamps = [], bol = [], boats = [], parks = [];
    function set(x, y, v) { if (x >= 0 && y >= 0 && x < MW && y < MH) col[y * MW + x] = v; }
    function get(x, y) { return x < 0 || y < 0 || x >= MW || y >= MH ? 1 : col[y * MW + x]; }
    function rect(x, y, w, h, v) { for (var j = y; j < y + h; j++) for (var i = x; i < x + w; i++) set(i, j, v); }
    function free(x, y, w, h, pad) { for (var j = y - pad; j < y + h + pad; j++) for (var i = x - pad; i < x + w + pad; i++) if (get(i, j) !== 0) return false; return true; }
    function inPlaza(x, y, w, h) { return x + w > 34 && x < 76 && y + h > 33 && y < 60; }
    // 海と崖
    rect(0, SEA, MW, MH - SEA, 2);
    for (var y = 0; y < SEA; y++) for (var x = 0; x < MW; x++) if (x < 2 || x >= MW - 2 || y < 3) set(x, y, 1);
    rect(88, SEA, 4, 15, 0); rect(89, 72, 2, 2, 1);      // 東の防波堤と灯台
    rect(12, SEA, 3, 8, 0);      // 西の桟橋
    // 大きな建物
    B.push({ x: 52, y: 4, w: 7, h: 3, k: 'shrine' }); rect(52, 4, 7, 3, 1);
    B.push({ x: 18, y: 49, w: 14, h: 7, k: 'terminal' }); rect(18, 49, 14, 7, 1);
    B.push({ x: 76, y: 47, w: 6, h: 8, k: 'store' }); rect(76, 47, 6, 8, 1);
    B.push({ x: 84, y: 47, w: 6, h: 8, k: 'store' }); rect(84, 47, 6, 8, 1);
    // 町の家（通りで区切ったブロックに 1〜3 軒。広場には建てない）
    var VX = [2, 18, 34, 50, 66, 82, 98, 108], HY = [3, 13, 24, 35, 46, 57];
    for (var bj = 0; bj < HY.length - 1; bj++) for (var bi = 0; bi < VX.length - 1; bi++) {
      var x0 = VX[bi] + 2, x1 = VX[bi + 1] - 1, y0 = HY[bj] + 2, y1 = HY[bj + 1] - 1;
      if (x1 - x0 < 5 || y1 - y0 < 4) continue;
      if (bj === 0 && bi === 3) continue;      // 神社の前の石段
      if (rnd() < 0.16 && !inPlaza(x0, y0, x1 - x0, y1 - y0)) { parks.push({ x: x0, y: y0, w: x1 - x0, h: y1 - y0 }); continue; }      // 小さな公園・畑
      var tries = 0, n = 0;
      while (tries++ < 14 && n < 3) {
        var w = 4 + Math.floor(rnd() * 4), h = 3 + Math.floor(rnd() * 3), hx = x0 + Math.floor(rnd() * Math.max(1, x1 - x0 - w + 1)), hy = y0 + Math.floor(rnd() * Math.max(1, y1 - y0 - h + 1));
        if (hx + w > x1 || hy + h > y1 || inPlaza(hx, hy, w, h) || !free(hx, hy, w, h, 1)) continue;
        B.push({ x: hx, y: hy, w: w, h: h, k: rnd() < 0.55 ? 'red' : 'flat', s: Math.floor(rnd() * 1000) }); rect(hx, hy, w, h, 1); n++;
      }
    }
    // 木（ガジュマル・ビロウ・ソテツ。1 マスの幹）。広場のまん中と通りには置かない
    for (var i = 0; i < 420 && trees.length < 95; i++) {
      var tx = 3 + Math.floor(rnd() * (MW - 6)), ty = 4 + Math.floor(rnd() * (SEA - 7));
      var onRoad = VX.some(function (v) { return Math.abs(tx - v) <= 1; }) || HY.some(function (v) { return Math.abs(ty - v) <= 1; });
      if (onRoad || (tx > 38 && tx < 72 && ty > 37 && ty < 58) || ty >= SEA - 3 || !free(tx, ty, 1, 1, 1)) continue;
      trees.push({ x: tx, y: ty, k: rnd() < 0.45 ? 'gaju' : rnd() < 0.6 ? 'palm' : 'cycad', s: Math.floor(rnd() * 1000) }); set(tx, ty, 1);
    }
    parks.forEach(function (p) { for (var q = 0; q < 3; q++) { var tx2 = p.x + 1 + Math.floor(rnd() * Math.max(1, p.w - 2)), ty2 = p.y + 1 + Math.floor(rnd() * Math.max(1, p.h - 2)); if (free(tx2, ty2, 1, 1, 1)) { trees.push({ x: tx2, y: ty2, k: 'gaju', s: q * 77 }); set(tx2, ty2, 1); } } });
    // 街灯（通りの角）・係船柱・船
    for (var a = 1; a < VX.length - 1; a++) for (var b = 1; b < HY.length; b++) { var lx = VX[a] + 1, ly = HY[b] - 1; if (get(lx, ly) === 0 && !(lx > 40 && lx < 70 && ly > 40 && ly < 56)) lamps.push({ x: lx * T + 8, y: ly * T + 10 }); }
    [[40, 40], [70, 40], [40, 56], [70, 56], [55, 38]].forEach(function (q) { lamps.push({ x: q[0] * T + 8, y: q[1] * T + 10 }); });
    for (var bx = 4; bx < MW - 4; bx += 6) if (!(bx >= 11 && bx <= 15) && !(bx >= 87 && bx <= 92)) bol.push({ x: bx * T + 8, y: SEA * T - 5 });
    boats.push({ x: 9 * T, y: 63 * T, k: 0, f: 1 }, { x: 18 * T, y: 62 * T + 6, k: 1, f: -1 }, { x: 8 * T, y: 68 * T, k: 1, f: 1 }, { x: 18 * T, y: 67 * T, k: 0, f: -1 }, { x: 30 * T, y: 62 * T, k: 2, f: 1 });
    return { col: col, B: B, trees: trees, lamps: lamps, bol: bol, boats: boats, parks: parks, VX: VX, HY: HY };
  }

  // ================================================================ 地面の絵（1 回だけ描く）
  function drawMap(L) {
    var c = R.mk(MW * T, MH * T), g = c.getContext('2d'), P = R.painter(g), rnd = R.rng(818), x, y, i;
    // 地面: 石だたみの広場・アスファルトの通り・家のまわりの土と草
    g.fillStyle = '#1d2232'; g.fillRect(0, 0, MW * T, SEA * T);
    for (y = 3; y < SEA; y++) for (x = 2; x < MW - 2; x++) {
      var k = hash(x * 131 + y * 71), road = L.VX.some(function (v) { return x >= v - 1 && x <= v + 1; }) || L.HY.some(function (v) { return y >= v - 1 && y <= v + 1; });
      var plaza = x > 34 && x < 76 && y > 33 && y < 60;
      if (plaza) { g.fillStyle = (x + y) % 2 ? '#2a2e42' : '#282c3f'; g.fillRect(x * T, y * T, T, T); g.fillStyle = '#20243a'; g.fillRect(x * T, y * T, T, 1); g.fillRect(x * T, y * T, 1, T); if (k < 0.08) { g.fillStyle = '#323650'; g.fillRect(x * T + 4, y * T + 5, 6, 4); } }
      else if (road) { g.fillStyle = k < 0.5 ? '#202436' : '#1e2234'; g.fillRect(x * T, y * T, T, T); if (k < 0.12) { g.fillStyle = '#272b40'; g.fillRect(x * T + (k * 90 | 0) % 12, y * T + (k * 300 | 0) % 12, 3, 2); } }
      else { g.fillStyle = k < 0.3 ? '#1a2a2a' : k < 0.6 ? '#1c2c2c' : '#1d2a30'; g.fillRect(x * T, y * T, T, T); if (k > 0.85) { g.fillStyle = '#25403a'; g.fillRect(x * T + (k * 70 | 0) % 12, y * T + (k * 130 | 0) % 12, 2, 2); g.fillRect(x * T + (k * 170 | 0) % 12 + 1, y * T + (k * 230 | 0) % 12, 1, 2); } }
    }
    // 通りの白線（横の通り）
    L.HY.forEach(function (v) { if (v <= 3 || v >= 57) return; for (x = 3; x < MW - 3; x += 2) { g.fillStyle = 'rgba(200,200,220,0.16)'; g.fillRect(x * T + 2, v * T + 7, 10, 2); } });
    // 公園・畑
    L.parks.forEach(function (p) { g.fillStyle = '#1a3326'; g.fillRect(p.x * T, p.y * T, p.w * T, p.h * T); for (i = 0; i < p.w * p.h * 3; i++) { g.fillStyle = rnd() < 0.5 ? '#21402e' : '#173022'; g.fillRect(p.x * T + rnd() * p.w * T, p.y * T + rnd() * p.h * T, 2, 3); } g.strokeStyle = '#2c4a38'; g.strokeRect(p.x * T + 0.5, p.y * T + 0.5, p.w * T - 1, p.h * T - 1); });
    // 神社の石段と鳥居
    for (y = 7; y < 13; y++) { g.fillStyle = y % 2 ? '#3a3a4c' : '#34344a'; g.fillRect(54 * T, y * T, 3 * T, T); g.fillStyle = '#2a2a3a'; g.fillRect(54 * T, y * T + 14, 3 * T, 2); }
    P.rect(53 * T + 4, 9 * T, 3, 22, '#a8282a'); P.rect(57 * T + 9, 9 * T, 3, 22, '#a8282a'); P.rect(53 * T, 9 * T - 2, 5 * T, 4, '#c03030'); P.rect(53 * T - 2, 9 * T - 5, 5 * T + 4, 3, '#2a1a1a'); P.rect(53 * T + 2, 9 * T + 4, 5 * T - 4, 2, '#a8282a');
    // 岸壁（コンクリート・白い線・古タイヤ）
    g.fillStyle = '#353a4e'; g.fillRect(0, (SEA - 3) * T, MW * T, 3 * T);
    for (x = 0; x < MW; x++) { g.fillStyle = '#2e3346'; g.fillRect(x * T, (SEA - 3) * T, 1, 3 * T); }
    g.fillStyle = '#4a5068'; g.fillRect(0, SEA * T - 4, MW * T, 4); g.fillStyle = '#c8c8b0'; g.fillRect(0, SEA * T - 8, MW * T, 1);
    // 防波堤・桟橋
    g.fillStyle = '#3a3f54'; g.fillRect(88 * T, SEA * T, 4 * T, 15 * T); g.fillStyle = '#2a2e40'; g.fillRect(88 * T, SEA * T, 2, 15 * T); g.fillRect(92 * T - 2, SEA * T, 2, 15 * T); g.fillRect(88 * T, 75 * T - 3, 4 * T, 3);
    for (y = SEA; y < 75; y += 2) { g.fillStyle = '#30344a'; g.fillRect(88 * T + 4, y * T + 6, 4 * T - 8, 1); }
    g.fillStyle = '#4a3a2a'; g.fillRect(12 * T, SEA * T, 3 * T, 8 * T); for (y = SEA * T; y < 68 * T; y += 4) { g.fillStyle = '#3a2c20'; g.fillRect(12 * T, y, 3 * T, 1); } g.fillStyle = '#2a2018'; g.fillRect(12 * T, 68 * T - 2, 3 * T, 2);
    // 海（深い藍色。岸に近いほど少し明るい）と波
    for (y = SEA; y < MH; y++) { var u = (y - SEA) / (MH - SEA); g.fillStyle = 'rgb(' + Math.round(10 - 4 * u) + ',' + Math.round(30 - 12 * u) + ',' + Math.round(66 - 22 * u) + ')'; g.fillRect(0, y * T, MW * T, T); }
    g.fillStyle = '#0a2850'; for (x = 0; x < MW * T; x += 6) g.fillRect(x, SEA * T, 4, 2);
    for (i = 0; i < 900; i++) { x = rnd() * MW * T; y = SEA * T + 10 + rnd() * (MH - SEA) * T; if ((x > 88 * T && x < 92 * T && y < 75 * T) || (x > 12 * T && x < 15 * T && y < 68 * T)) continue; g.fillStyle = rnd() < 0.5 ? 'rgba(90,140,220,0.18)' : 'rgba(60,100,180,0.16)'; g.fillRect(x, y, 4 + rnd() * 8, 1); }
    // 防波堤・桟橋はもう一度上に（波の線を消す）
    g.fillStyle = '#3a3f54'; g.fillRect(88 * T + 2, SEA * T, 4 * T - 4, 15 * T - 3);
    for (y = SEA; y < 75; y += 2) { g.fillStyle = '#30344a'; g.fillRect(88 * T + 4, y * T + 6, 4 * T - 8, 1); }
    // 灯台（白い塔・赤い頭）
    P.disc(90 * T, 73 * T, 14, '#20243a'); P.disc(90 * T, 72 * T + 6, 12, '#e8e8f0'); P.disc(90 * T, 72 * T + 4, 9, '#c8c8d8'); P.disc(90 * T, 72 * T + 3, 7, '#c03030'); P.disc(90 * T, 72 * T + 2, 4, '#ffe8a0');
    // 係船柱
    L.bol.forEach(function (b) { P.ell(b.x, b.y + 2, 4, 2, '#15182a'); P.rect(b.x - 3, b.y - 4, 6, 6, '#5a5f78'); P.rect(b.x - 4, b.y - 6, 8, 3, '#6a708a'); P.rect(b.x - 2, b.y - 6, 3, 1, '#8a90a8'); });
    // 古タイヤ（岸の海がわ）
    for (x = 3; x < MW - 3; x += 4) { if ((x >= 11 && x <= 15) || (x >= 87 && x <= 92)) continue; P.ell(x * T + 8, SEA * T + 2, 5, 3, '#0e0e14'); P.ell(x * T + 8, SEA * T + 1, 3, 1.5, '#22222c'); }
    // 船（漁船。海に浮かぶ）
    L.boats.forEach(function (b) { drawBoat(P, b.x, b.y, b.k, b.f); });
    // 建物
    L.B.forEach(function (b) { drawBuilding(P, g, b, rnd); });
    // 崖の上の森（北・東・西のふち）
    for (y = 0; y < SEA; y++) for (x = 0; x < MW; x++) {
      if (!(x < 2 || x >= MW - 2 || y < 3)) continue;
      var kk = hash(x * 17 + y * 89);
      g.fillStyle = kk < 0.5 ? '#0e1c1a' : '#102220'; g.fillRect(x * T, y * T, T, T);
      if (kk < 0.6) { P.disc(x * T + 8 + (kk * 10 | 0) - 5, y * T + 8, 9, kk < 0.3 ? '#14302a' : '#163428'); P.disc(x * T + 6, y * T + 5, 4, '#1e4436'); }
    }
    return c;
  }
  function drawBoat(P, x, y, k, f) {
    var L = k === 2 ? 46 : 34, Wd = k === 2 ? 14 : 11, cx = x, cy = y;
    P.ell(cx, cy + 3, L / 2 + 3, Wd / 2 + 2, 'rgba(0,0,0,0.25)');
    P.ell(cx, cy, L / 2, Wd / 2, '#d8d8e0'); P.ell(cx, cy, L / 2 - 2, Wd / 2 - 2, k === 1 ? '#2a5aa0' : '#e8e4d8');
    P.rect(cx + f * (L / 2 - 6) - 3, cy - 1, 6, 2, '#c8c0b0');
    P.rect(cx - f * 4 - 5, cy - 4, 10, 7, '#f0f0f4'); P.rect(cx - f * 4 - 4, cy - 3, 8, 2, '#5a8ac8'); P.rect(cx - f * 4 - 5, cy + 3, 10, 1, '#a8a8b8');
    if (k === 2) { P.rect(cx + f * 8 - 1, cy - 9, 2, 9, '#a0a0b0'); P.rect(cx + f * 8 - 4, cy - 9, 8, 1, '#a0a0b0'); }
    P.px(cx - f * 4, cy - 6, '#ffd36a');
  }
  function drawBuilding(P, g, b, rnd) {
    var x = b.x * T, y = b.y * T, w = b.w * T, h = b.h * T, i, j;
    P.rect(x + 3, y + h - 2, w, 5, 'rgba(0,0,0,0.35)');      // 影
    if (b.k === 'shrine') {
      P.rect(x, y + 8, w, h - 8, '#3a2a22'); P.rect(x - 4, y - 2, w + 8, 14, '#2a2430'); P.rect(x - 4, y - 2, w + 8, 3, '#4a4058'); for (i = 0; i < w + 8; i += 4) P.rect(x - 4 + i, y + 1, 1, 10, '#221c28');
      P.rect(x + w / 2 - 10, y + 16, 20, h - 16, '#5a3a24'); P.rect(x + w / 2 - 1, y + 16, 2, h - 16, '#2a1a10'); P.rect(x + w / 2 - 14, y + 12, 28, 3, '#c03030');
      for (i = 0; i < 2; i++) { P.rect(x + 8 + i * (w - 20), y + h - 4, 4, 6, '#a8a8b0'); P.rect(x + 7 + i * (w - 20), y + h - 6, 6, 2, '#c8c8d0'); }
      return;
    }
    if (b.k === 'terminal') {      // 港の待合所（平らな屋根・大きな窓・ひさし）
      P.rect(x, y, w, h - 14, '#4a5068'); P.rect(x + 2, y + 2, w - 4, h - 18, '#565c78');
      for (i = 0; i < 6; i++) P.rect(x + 10 + i * (w - 20) / 5, y + 6, 10, 8, '#3e4460');      // 屋上の室外機
      P.rect(x + w - 40, y + 20, 28, 20, '#3a4058'); P.rect(x + w - 38, y + 22, 24, 3, '#5a6080');
      P.rect(x, y + h - 14, w, 14, '#2e3248');
      for (i = 0; i < w - 16; i += 14) { P.rect(x + 8 + i, y + h - 12, 10, 8, '#ffd88a'); P.rect(x + 8 + i, y + h - 12, 10, 2, '#fff0c0'); }
      P.rect(x - 2, y + h - 16, w + 4, 3, '#6a7090'); P.rect(x + w / 2 - 12, y + h - 12, 24, 12, '#ffe8b0'); P.rect(x + w / 2 - 1, y + h - 12, 2, 12, '#c8a870');
      return;
    }
    if (b.k === 'store') {      // 倉庫（波板の屋根）
      P.rect(x, y, w, h - 10, '#3e4a5a'); for (i = 0; i < w; i += 3) P.rect(x + i, y, 1, h - 10, '#34404e');
      P.rect(x, y + (h - 10) / 2 - 1, w, 2, '#4e5a6a'); P.rect(x, y + h - 10, w, 10, '#2a3240'); P.rect(x + 8, y + h - 9, w - 16, 9, '#384252');
      for (i = 0; i < w - 16; i += 4) P.rect(x + 8 + i, y + h - 9, 1, 9, '#2e3646'); P.rect(x + 4, y + h - 9, 3, 3, '#ffcf70');
      return;
    }
    var red = b.k === 'red', roofH = h - 10, s = b.s || 0;
    if (red) {      // 赤瓦の屋根（白いしっくいの筋）
      P.rect(x - 1, y - 1, w + 2, roofH + 2, '#3a1a18'); P.rect(x, y, w, roofH, '#8a3a2e');
      for (j = 0; j < roofH; j += 4) for (i = (j / 4) % 2 ? 2 : 0; i < w; i += 5) P.rect(x + i, y + j, 4, 3, (i + j + s) % 3 ? '#9a4434' : '#a24e3a');
      P.rect(x, y + roofH / 2 - 1, w, 2, '#d8d0c0'); P.rect(x + w / 2 - 1, y, 2, roofH, 'rgba(216,208,192,0.5)');
      if (s % 3 === 0) { P.rect(x + w / 2 - 3, y + roofH / 2 - 6, 6, 5, '#c8a878'); P.rect(x + w / 2 - 2, y + roofH / 2 - 8, 4, 2, '#e0c890'); }      // 屋根の上の魔よけ（小さな像）
    } else {      // 平らなコンクリートの屋根（給水タンク）
      P.rect(x, y, w, roofH, '#4a4e60'); P.rect(x + 2, y + 2, w - 4, roofH - 4, '#535868'); P.rect(x, y, w, 2, '#5e6476');
      if (s % 2) { P.disc(x + w - 9, y + 8, 5, '#6a7088'); P.disc(x + w - 9, y + 7, 3, '#8a90a8'); }
      if (s % 5 === 1) { P.rect(x + 4, y + roofH - 8, 10, 4, '#3a3e50'); }
    }
    // 正面の壁（窓の灯り・戸）
    P.rect(x, y + roofH, w, 10, red ? '#cfc6b4' : '#9a9cac'); P.rect(x, y + roofH, w, 1, '#ffffff');
    for (i = 6; i < w - 8; i += 14) { var lit = hash(s + i) < 0.7; P.rect(x + i, y + roofH + 3, 7, 5, lit ? '#ffd27a' : '#2a2e40'); if (lit) P.rect(x + i, y + roofH + 3, 7, 1, '#fff0c0'); }
    P.rect(x + w - 10, y + roofH + 2, 6, 8, red ? '#6a4a34' : '#4a4e60');
  }

  // ================================================================ 敵（影）の絵。影は藍色のからだに、青い月の光のふち。目は 78_survivor.js が暗さの上に光らせて描く
  var DK = '#120e2c', MD = '#1c1842', RM = '#4658c8', RL = '#7a8aff';
  function sprKage(k) { return mk(16, 18, function (P) { P.ell(8, 8, 5.5, 5.5, DK); P.rect(2.5, 8, 11, 5, DK); for (var i = 0; i < 3; i++) P.rect(3 + i * 4, 12, 3, 3 + ((k + i) % 2) * 2, DK); P.ell(9, 9, 3, 3, MD); P.rect(5, 3, 5, 1, RM); P.rect(4, 4, 1, 3, RM); P.px(5, 4, RL); }); }
  function sprKani(k) { return mk(22, 16, function (P) { var a = k ? 1 : -1, i; for (i = 0; i < 3; i++) { P.line(7 - i, 9 + i, 2 - i, 13 + a * (i % 2), 1, DK); P.line(15 + i, 9 + i, 20 + i, 13 - a * (i % 2), 1, DK); } P.ell(11, 9, 7, 4.5, DK); P.ell(12, 10, 4, 2.5, MD); P.ell(3, 5, 3, 2.5, DK); P.ell(19, 5, 3, 2.5, DK); P.rect(1, 2, 2, 2, DK); P.rect(20, 2, 2, 2, DK); P.rect(6, 5, 10, 1, RM); P.px(2, 3, RL); P.px(19, 3, RL); P.rect(9, 3, 1, 3, DK); P.rect(13, 3, 1, 3, DK); }); }
  function sprUo(k) { return mk(20, 12, function (P) { P.ell(10, 6, 7, 2.5, DK); P.line(3, 6, 0, 3, 1, DK); P.line(3, 6, 0, 9, 1, DK); if (k) { P.line(9, 5, 5, 0, 2, DK); P.line(11, 5, 14, 0, 2, DK); } else { P.line(9, 7, 5, 11, 2, DK); P.line(11, 7, 14, 11, 2, DK); } P.rect(6, 4, 9, 1, RM); P.px(16, 5, RL); }); }
  function sprKurage(k) { return mk(18, 22, function (P) { P.ell(9, 7, 7, 6, DK); P.rect(2, 7, 14, 3, DK); P.ell(9, 8, 4, 3, MD); P.rect(5, 2, 7, 1, RM); P.rect(3, 3, 2, 2, RM); for (var i = 0; i < 4; i++) { var bx = 4 + i * 3.4, ph = (k + i) % 3; P.line(bx, 10, bx + (ph - 1), 14, 1, DK); P.line(bx + (ph - 1), 14, bx, 18 + (i % 2), 1, DK); } }); }
  function sprEi(k) { return mk(28, 16, function (P) { var f = k ? -2 : 1; P.ell(13, 8, 6, 4, DK); P.line(13, 6, 1, 8 + f, 3, DK); P.line(13, 6, 25 - 0, 8 + f, 3, DK); P.line(13, 10, 3, 9 + f, 2, DK); P.line(13, 10, 23, 9 + f, 2, DK); P.line(13, 11, 13, 16, 1, DK); P.rect(9, 5, 8, 1, RM); P.px(3, 7 + f, RL); P.px(23, 7 + f, RL); }); }
  function sprOni(k) { return mk(36, 36, function (P) { P.ell(18, 15, 13, 13, '#160c30'); P.rect(5, 15, 26, 12, '#160c30'); for (var i = 0; i < 5; i++) P.rect(5 + i * 5.4, 25, 4, 5 + ((k + i) % 2) * 3, '#160c30'); P.ell(19, 17, 8, 8, '#241446'); P.line(8, 6, 4, -1, 3, '#160c30'); P.line(28, 6, 32, -1, 3, '#160c30'); P.rect(10, 3, 14, 1, '#7a3aff'); P.rect(7, 5, 2, 6, '#7a3aff'); P.px(4, 0, '#b08aff'); P.px(32, 0, '#b08aff'); }); }
  // 影のヤドカリ（2026-12-05 の作りこみ）。shell = 背中に、月の光のふちが光る巻き貝のから。から が割れると、小さな影の蟹になる
  function sprYado(k, shell) {
    return mk(22, 18, function (P) {
      var a = k ? 1 : -1, i;
      if (shell) {
        for (i = 0; i < 3; i++) P.line(13 + i, 12 + i * 0.5, 17 + i, 15 + a * (i % 2), 1, DK);
        P.ell(16, 11, 4, 3, DK); P.ell(19, 8, 2.5, 2, DK); P.px(20, 6, RL);      // 前に出た からだと はさみ
        P.ell(9, 9, 8, 7, '#1a1640'); P.ell(9, 9, 6.5, 5.5, '#262058'); P.ell(8, 8, 4, 3.5, '#1a1640'); P.ell(8, 8, 2, 1.8, '#262058');      // 巻き貝
        P.rect(4, 3, 8, 1, RM); P.rect(2, 5, 1, 4, RM); P.px(3, 4, RL); P.px(11, 2, RL); P.rect(13, 6, 1, 4, RM);
      } else {
        for (i = 0; i < 3; i++) { P.line(9 - i, 11 + i, 5 - i, 14 + a * (i % 2), 1, DK); P.line(13 + i, 11 + i, 17 + i, 14 - a * (i % 2), 1, DK); }
        P.ell(11, 11, 5, 3.5, DK); P.ell(12, 12, 3, 2, MD); P.ell(6, 8, 2.5, 2, DK); P.ell(16, 8, 2.5, 2, DK); P.rect(8, 8, 7, 1, RM); P.px(5, 7, RL); P.px(16, 7, RL);
      }
    });
  }
  // 目の位置（足もと (0,0) からのずれ）と色
  var EYES = { kage: [[-3, -9], [2, -9]], kani: [[-3, -12], [3, -12]], uo: [[7, -6]], kurage: [[-3, -13], [2, -13]], ei: [[-4, -9], [4, -9]], oni: [[-8, -19], [-3, -20], [3, -20], [8, -19]], yado: [[7, -10], [9, -11]], yadoN: [[-3, -10], [3, -10]] };

  // ================================================================ 逃げおくれた町の人（2026-12-05 の作りこみ。私の解釈）。f: 0 = 立つ / 1・2 = 歩く / 3 = 手をふる。右向き、足もとが (8, 25)
  //   oji = 漁師のおじさん（はちまき・長ぐつ）/ ko = 子ども（麦わら帽子）/ ane = 店のお姉さん（エプロン）/ oba = おばあさん（大島紬の着物・つえ）
  function sprTown(k, f) {
    return mk(16, 26, function (P) {
      var x = 8, sk = '#e8b890', skD = '#c08a64', lg = f === 1 ? 1 : f === 2 ? -1 : 0, i;
      if (k === 'ko') {      // 子ども（背が低い）
        P.rect(x - 3 + lg, 22, 2, 3, '#c83a30'); P.rect(x + 1 - lg, 22, 2, 3, '#c83a30');
        P.rect(x - 3 + lg, 20, 2, 2, sk); P.rect(x + 1 - lg, 20, 2, 2, sk);
        P.rect(x - 3, 18, 6, 2, '#3a6ab0'); P.rect(x - 4, 13, 8, 5, '#f0f0f0'); P.rect(x - 4, 13, 8, 1, '#ffffff');
        if (f === 3) { P.rect(x + 4, 9, 2, 5, '#f0f0f0'); P.rect(x + 4, 8, 2, 2, sk); } else { P.rect(x - 5, 14, 1, 4, sk); P.rect(x + 4, 14, 1, 4, sk); }
        P.rect(x - 3, 8, 6, 5, sk); P.rect(x - 3, 12, 6, 1, skD); P.px(x + 1, 10, '#2a1a10');
        P.rect(x - 5, 8, 10, 1, '#d8b060'); P.rect(x - 3, 5, 6, 3, '#e0c070'); P.rect(x - 3, 7, 6, 1, '#c83a30');      // 麦わら帽子
        return;
      }
      if (k === 'oba') {      // おばあさん（少し前かがみ。泥染めの大島紬に、細かい柄）
        P.rect(x - 3, 23, 2, 2, '#6a5a4a'); P.rect(x + 1, 23, 2, 2, '#6a5a4a');
        P.rect(x - 4, 11, 8, 12, '#3a2a22'); for (i = 0; i < 12; i++) P.px(x - 3 + (i * 3) % 7, 12 + ((i * 5) % 10), '#5a4232'); P.rect(x - 4, 15, 8, 2, '#8a6a40');
        P.rect(x + 12 - 8 + 1, 13, 1, 12, '#7a5a34'); P.rect(x + 4, 13, 2, 1, '#7a5a34');      // つえ
        if (f === 3) { P.rect(x + 4, 7, 2, 5, '#3a2a22'); P.rect(x + 4, 6, 2, 2, sk); } else { P.rect(x + 3, 14, 2, 4, '#3a2a22'); P.px(x + 4, 18, sk); }
        P.rect(x - 2, 5, 6, 6, sk); P.rect(x - 2, 9, 6, 2, skD); P.px(x + 2, 7, '#2a1a10'); P.px(x + 3, 9, '#a07060');
        P.rect(x - 3, 4, 7, 2, '#e0e0e8'); P.rect(x - 3, 5, 2, 3, '#d0d0d8'); P.ell(x - 2, 3, 2, 1.5, '#e8e8f0');      // 白い髪とおだんご
        return;
      }
      var C = k === 'oji' ? { top: '#2a3a6a', bot: '#3a3a48', hair: '#2a2420', boot: '#e0c030' } : { top: '#c84a6a', bot: '#3a2a3a', hair: '#1a1418', boot: '#5a3a2a' };
      P.rect(x - 3 + lg, 22, 2, 3, C.boot); P.rect(x + 1 - lg, 22, 2, 3, C.boot);
      if (k === 'oji') { P.rect(x - 3 + lg, 19, 2, 3, C.boot); P.rect(x + 1 - lg, 19, 2, 3, C.boot); }
      P.rect(x - 3, 15, 6, 6, C.bot); P.rect(x - 1, 17, 1, 4, 'rgba(0,0,0,0.3)');
      P.rect(x - 4, 9, 8, 7, C.top);
      if (k === 'ane') { P.rect(x - 3, 11, 6, 9, '#f4ecd8'); P.rect(x - 3, 11, 6, 1, '#ffffff'); P.rect(x - 4, 3, 2, 10, C.hair); }      // エプロン・長い髪
      if (k === 'oji') { P.rect(x - 4, 9, 8, 1, '#e8e8e8'); P.px(x + 3, 10, '#e8e8e8'); }      // 首のタオル
      if (f === 3) { P.rect(x + 4, 4, 2, 6, C.top); P.rect(x + 4, 2, 2, 2, sk); } else { P.rect(x - 5, 10, 1, 4, C.top); P.rect(x + 4, 10, 1, 4, C.top); P.rect(x - 5, 14, 1, 1, sk); P.rect(x + 4, 14, 1, 1, sk); }
      P.rect(x - 3, 3, 6, 6, sk); P.rect(x - 3, 7, 6, 2, skD); P.px(x + 1, 5, '#2a1a10');
      P.rect(x - 3, 2, 6, 2, C.hair); P.rect(x - 3, 3, 1, 3, C.hair);
      if (k === 'oji') { P.rect(x - 3, 3, 6, 1, '#f4f4f4'); P.rect(x - 5, 3, 2, 2, '#f4f4f4'); }      // はちまき
    });
  }
  // 石の灯籠。lit = 月の光がともったとき（窓が青く光る）
  function sprLantern(lit) {
    return mk(12, 20, function (P) {
      P.ell(6, 18, 5, 2, 'rgba(0,0,0,0.35)'); P.rect(1, 16, 10, 2, '#4a4e64'); P.rect(2, 15, 8, 1, '#5a5f78');
      P.rect(4, 10, 4, 5, '#5a5f78'); P.rect(4, 10, 1, 5, '#6a708a');
      P.rect(2, 6, 8, 4, '#5a5f78'); P.rect(4, 7, 4, 2, lit ? '#bfe8ff' : '#1a1e30'); if (lit) P.px(5, 7, '#ffffff');
      P.rect(0, 4, 12, 2, '#6a708a'); P.rect(1, 3, 10, 1, '#7a809a'); P.rect(5, 1, 2, 2, '#6a708a');
    });
  }
  // ルリカケス（奄美の青い鳥）。f = 羽の上げ下げ
  function sprBird(f) {
    return mk(12, 9, function (P) {
      P.ell(6, 5, 3.5, 2.2, '#8a3a20'); P.ell(8, 4, 2.2, 2, '#2a4ab8'); P.px(10, 4, '#e8e0d0'); P.px(8, 3, '#ffffff'); P.rect(1, 5, 3, 1, '#2a4ab8');      // 胸と背は栗色、頭と尾は瑠璃色
      if (f) { P.line(5, 4, 3, 0, 2, '#3a5ad0'); P.px(3, 0, '#8ab0ff'); } else { P.line(5, 5, 3, 8, 2, '#3a5ad0'); P.px(3, 8, '#8ab0ff'); }
    });
  }
  function sprNote() { return mk(9, 11, function (P) { P.ell(3, 8.5, 2.6, 2, '#c8a0ff'); P.px(2, 8, '#ffffff'); P.rect(5, 1, 1, 8, '#c8a0ff'); P.rect(6, 1, 2, 1, '#c8a0ff'); P.rect(7, 2, 1, 2, '#c8a0ff'); }); }

  // ================================================================ 拾うもの・木箱・光
  function sprGem(k) { var C = [['#bfe8ff', '#7ab8ff', '#ffffff'], ['#7ad0ff', '#2a7aff', '#e0f8ff'], ['#ffe08a', '#e0a020', '#fffbe0']][k], s = [5, 7, 9][k];
    return mk(s + 2, s + 3, function (P) { P.disc(s / 2 + 1, s / 2 + 1, s / 2, C[1]); P.disc(s / 2 + 2, s / 2, s / 2 - 0.5, 'rgba(0,0,0,0)'); P.ctx.globalCompositeOperation = 'destination-out'; P.disc(s / 2 + 2.2, s / 2 - 0.2, s / 2 - 1, '#000'); P.ctx.globalCompositeOperation = 'source-over'; P.px(s / 2, 1, C[2]); P.px(1, s / 2, C[0]); }); }
  function sprCrate(br) { return mk(16, 14, function (P) { if (br) { P.rect(1, 9, 5, 3, '#6a4a2a'); P.rect(8, 10, 6, 2, '#5a3a20'); P.rect(4, 6, 3, 2, '#7a5a34'); return; } P.rect(1, 2, 14, 11, '#6a4a2a'); P.rect(2, 3, 12, 9, '#8a6238'); P.rect(1, 2, 14, 1, '#a07a48'); P.line(2, 3, 13, 11, 1, '#6a4a2a'); P.line(13, 3, 2, 11, 1, '#6a4a2a'); P.rect(1, 12, 14, 1, '#3a2614'); }); }
  function sprItem(k) {
    return mk(14, 14, function (P) {
      if (k === 'sugar') { P.ell(7, 8, 5, 4, '#5a3418'); P.ell(6, 7, 3.5, 2.5, '#7a4a24'); P.px(5, 6, '#e8d8c0'); P.px(8, 8, '#e8d8c0'); P.px(6, 9, '#c8b090'); }      // 黒糖
      else if (k === 'shell') { P.ell(7, 8, 5, 4, '#e8d0b8'); P.ell(8, 9, 3, 2, '#f8e8d8'); P.line(3, 6, 11, 11, 1, '#c8a080'); P.rect(10, 4, 3, 3, '#e8d0b8'); P.px(11, 5, '#a07050'); }      // ほら貝
      else if (k === 'bell') { P.ell(7, 8, 4, 4, '#d8b040'); P.rect(3, 8, 9, 3, '#d8b040'); P.rect(6, 2, 2, 3, '#a08030'); P.px(6, 6, '#fff0b0'); P.disc(7, 12, 1, '#806020'); }      // 月の鈴
      else if (k === 'chest') { P.rect(1, 4, 12, 9, '#2a3a8a'); P.rect(1, 4, 12, 3, '#3a52b8'); P.rect(1, 7, 12, 1, '#ffd36a'); P.rect(6, 6, 2, 4, '#ffd36a'); P.rect(1, 4, 1, 9, '#ffd36a'); P.rect(12, 4, 1, 9, '#ffd36a'); P.px(4, 5, '#bfe8ff'); }      // 月の宝箱
    });
  }
  function glowSpr(r, rgb) { var c = R.mk(r * 2, r * 2), g = c.getContext('2d'), gr = g.createRadialGradient(r, r, 0, r, r, r); gr.addColorStop(0, 'rgba(' + rgb + ',0.75)'); gr.addColorStop(0.4, 'rgba(' + rgb + ',0.25)'); gr.addColorStop(1, 'rgba(' + rgb + ',0)'); g.fillStyle = gr; g.fillRect(0, 0, r * 2, r * 2); return c; }

  // 木の上の葉（人や影より上に描く。下にいるとすける）
  function canopy(t) {
    var k = t.k, r = k === 'gaju' ? 15 : k === 'palm' ? 13 : 9;
    var c = mk(r * 2 + 4, r * 2 + 4, function (P) {
      var o = r + 2;
      if (k === 'palm') { for (var i = 0; i < 7; i++) { var a = i / 7 * PI * 2 + 0.3; P.line(o, o, o + Math.cos(a) * r, o + Math.sin(a) * r * 0.8, 3, '#1a4a34'); P.line(o, o, o + Math.cos(a) * (r - 2), o + Math.sin(a) * (r - 2) * 0.8, 1, '#2a6a48'); } P.disc(o, o, 2, '#4a3a20'); }
      else if (k === 'cycad') { for (var j = 0; j < 9; j++) { var b = j / 9 * PI * 2; P.line(o, o, o + Math.cos(b) * r, o + Math.sin(b) * r * 0.8, 2, '#1e4a2c'); } P.disc(o, o, 2, '#5a4a24'); }
      else { P.disc(o, o + 1, r, '#12302a'); P.disc(o - 4, o - 3, r - 5, '#183c30'); P.disc(o + 5, o - 1, r - 6, '#163828'); P.disc(o - 2, o - 6, 4, '#22503c'); }
    });
    return { img: c, x: t.x * T + 8 - (r + 2), y: t.y * T + 2 - (r + 2) - 6, r: [t.x * T - 10, t.y * T - 24, 36, 30] };
  }

  // (tx, ty) にいちばん近い、まわり 8 マスも歩けるマスの足もと（灯籠・神社の前など。木や家の上に置かない）
  function spot(col, tx, ty) {
    for (var r = 0; r < 9; r++) for (var dy = -r; dy <= r; dy++) for (var dx = -r; dx <= r; dx++) {
      if (Math.max(Math.abs(dx), Math.abs(dy)) !== r) continue;
      var x = tx + dx, y = ty + dy, ok = true;
      for (var j = -1; j <= 1 && ok; j++) for (var i = -1; i <= 1; i++) { var xx = x + i, yy = y + j; if (xx < 0 || yy < 0 || xx >= MW || yy >= SEA - 1 || col[yy * MW + xx] !== 0) { ok = false; break; } }
      if (ok) return { x: x * T + 8, y: y * T + 10 };
    }
    return { x: tx * T + 8, y: ty * T + 10 };
  }

  R.SurvArt = {
    T: T, MW: MW, MH: MH, SEA: SEA,
    build: function () {
      if (A) return A;
      var L = layout();
      A = { L: L, col: L.col, map: drawMap(L), lamps: L.lamps, en: {}, white: {}, eyes: EYES };
      A.en.kage = [sprKage(0), sprKage(1)]; A.en.kani = [sprKani(0), sprKani(1)]; A.en.uo = [sprUo(0), sprUo(1)]; A.en.kurage = [sprKurage(0), sprKurage(1), sprKurage(2)];
      A.en.ei = [sprEi(0), sprEi(1)]; A.en.oni = [sprOni(0), sprOni(1)];
      A.en.yado = [sprYado(0, true), sprYado(1, true)]; A.en.yadoN = [sprYado(0, false), sprYado(1, false)];
      // 2026-12-05 の作りこみ: 町の人・灯籠・ルリカケス・音符と、町の中の目印（待合所の戸口・神社の前・灯台の下・灯籠 8 つ）
      A.town = {}; ['oji', 'ko', 'ane', 'oba'].forEach(function (k) { A.town[k] = [0, 1, 2, 3].map(function (f) { return sprTown(k, f); }); });
      A.lantern = [sprLantern(false), sprLantern(true)]; A.bird = [sprBird(0), sprBird(1)]; A.note = sprNote();
      A.door = { x: 25 * T, y: 56 * T + 8 }; A.shrine = spot(L.col, 55, 8); A.light = { x: 90 * T, y: 70 * T + 8 };
      A.lanterns = [[45, 36], [65, 36], [37, 48], [73, 48], [22, 29], [88, 29], [55, 19], [101, 44]].map(function (q) { return spot(L.col, q[0], q[1]); });
      A.gem = [sprGem(0), sprGem(1), sprGem(2)]; A.crate = [sprCrate(false), sprCrate(true)];
      A.item = { sugar: sprItem('sugar'), shell: sprItem('shell'), bell: sprItem('bell'), chest: sprItem('chest') };
      A.glow = { blue: glowSpr(10, '120,200,255'), gold: glowSpr(12, '255,210,120'), lamp: glowSpr(40, '255,200,120'), moon: glowSpr(16, '150,200,255'), red: glowSpr(14, '255,90,80') };
      A.canopy = L.trees.map(canopy);
      // 木の幹は地面の絵に描きこむ
      var g = A.map.getContext('2d'), P = R.painter(g);
      L.trees.forEach(function (t) { var x = t.x * T + 8, y = t.y * T + 12; P.ell(x + 2, y + 2, 7, 3, 'rgba(0,0,0,0.35)'); P.rect(x - 2, y - 8, 4, 10, t.k === 'palm' ? '#6a5434' : '#4a3a2a'); if (t.k === 'gaju') { P.line(x - 2, y, x - 5, y + 2, 1, '#4a3a2a'); P.line(x + 2, y, x + 5, y + 2, 1, '#4a3a2a'); } });
      L.lamps.forEach(function (l) { P.ell(l.x + 1, l.y + 1, 3, 1.5, 'rgba(0,0,0,0.4)'); P.rect(l.x - 1, l.y - 14, 2, 14, '#5a5f78'); P.rect(l.x - 3, l.y - 16, 6, 3, '#6a708a'); P.rect(l.x - 2, l.y - 14, 4, 1, '#ffe8b0'); });
      return A;
    },
    white: function (c) { return c._w || (c._w = R.tint(c, '#ffffff')); },
    drawBoat: drawBoat
  };
})();

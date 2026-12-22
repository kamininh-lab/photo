// 第3章 第5話（古仁屋）のサバイバルの、町の形と絵（R.SurvArt）。遊び方は 78_survivor.js（R.Surv）。
//   夜の古仁屋の港を、上から見下ろした形（110 x 80 マス、1 マス 16 ドット）。北は高台の森と神社、まん中に町、南に岸壁と大島海峡。
//   町の並び・建物・船・灯台などは、私の解釈（実際の古仁屋の地図を写したものではない）。
//   2026-12-05 の強化（ユーザーが選んだ「町の絵と仕掛け」）: 商店街・漁協・学校と校庭・西の桟橋・やぐらと提灯のつな・漁網・ドラム缶・自動販売機・屋根の猫などを足した。
//   置き場所と形は私の解釈で、店や学校に実在の名前はつけていない（看板は絵だけ）。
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
    // ---- 2026-12-05 の強化「町の絵と仕掛け」（ユーザーが選んだ。置き場所と形は、私の解釈。店や学校に、実在の名前はつけていない）----
    //   名所は、家と木を作りおえたあとで置きかえる（乱数の順番を変えないので、ほかの町並みは前のまま）
    function wipe(x, y, w, h) {
      var k, b, t;
      for (k = B.length - 1; k >= 0; k--) { b = B[k]; if ((b.k === 'red' || b.k === 'flat') && b.x < x + w && b.x + b.w > x && b.y < y + h && b.y + b.h > y) { rect(b.x, b.y, b.w, b.h, 0); B.splice(k, 1); } }
      for (k = trees.length - 1; k >= 0; k--) { t = trees[k]; if (t.x >= x && t.x < x + w && t.y >= y && t.y < y + h) { set(t.x, t.y, 0); trees.splice(k, 1); } }
    }
    function put(x, y, w, h, k, v) { B.push({ x: x, y: y, w: w, h: h, k: k, v: v | 0, s: x * 7 + y }); rect(x, y, w, h, 1); }
    put(54, 43, 3, 3, 'yagura');      // 広場のまん中の、お祭りのやぐら
    wipe(20, 37, 13, 8); put(20, 40, 4, 4, 'shop', 0); put(24, 40, 4, 4, 'shop', 1); put(28, 40, 5, 4, 'shop', 2);      // 商店街（魚屋・青果と黒糖の店・食堂。待合所の向かい）
    B.forEach(function (b) { if (b.k === 'store' && b.x === 76) b.k = 'gyokyo'; });      // 漁協（東の倉庫のひとつ）
    for (var pk = parks.length - 1; pk >= 0; pk--) if (parks[pk].x === 84 && parks[pk].y === 15) parks.splice(pk, 1);
    wipe(84, 15, 13, 8); put(85, 15, 11, 3, 'school'); trees.push({ x: 95, y: 21, k: 'gaju', s: 5 }); set(95, 21, 1);      // 学校（北東の公園のかわりに、校舎と校庭）
    put(72, 52, 2, 1, 'truck');      // 広場の東のはしの軽トラ
    // 漁網（岸壁に干してある。上を歩く影の足がおそくなる）・提灯のつなを張る竹ざお（やぐらのまわりに 4 本）
    var nets = [[69, 57, 5, 2], [43, 57, 5, 2], [15, 57, 4, 2], [77, 55, 4, 2]].map(function (q) { return { x: q[0] * T, y: q[1] * T, w: q[2] * T, h: q[3] * T }; });
    var poles = [[47, 39], [63, 39], [47, 49], [63, 49]].map(function (q) { return { x: q[0] * T + 8, y: q[1] * T + 12 }; });
    // 街灯（通りの角）・係船柱・船
    for (var a = 1; a < VX.length - 1; a++) for (var b = 1; b < HY.length; b++) { var lx = VX[a] + 1, ly = HY[b] - 1; if (get(lx, ly) === 0 && !(lx > 40 && lx < 70 && ly > 40 && ly < 56)) lamps.push({ x: lx * T + 8, y: ly * T + 10 }); }
    [[40, 40], [70, 40], [40, 56], [70, 56], [55, 38]].forEach(function (q) { lamps.push({ x: q[0] * T + 8, y: q[1] * T + 10 }); });
    for (var bx = 4; bx < MW - 4; bx += 6) if (!(bx >= 11 && bx <= 15) && !(bx >= 87 && bx <= 92)) bol.push({ x: bx * T + 8, y: SEA * T - 5 });
    boats.push({ x: 9 * T, y: 63 * T, k: 0, f: 1 }, { x: 18 * T, y: 62 * T + 6, k: 1, f: -1 }, { x: 8 * T, y: 68 * T, k: 1, f: 1 }, { x: 18 * T, y: 67 * T, k: 0, f: -1 }, { x: 30 * T, y: 62 * T, k: 2, f: 1 });
    return { col: col, B: B, trees: trees, lamps: lamps, bol: bol, boats: boats, parks: parks, VX: VX, HY: HY, nets: nets, poles: poles, wins: [], vend: [], cats: [] };
  }

  // ================================================================ 地面の絵（1 回だけ描く）
  // 2026-12-22: 地面・海・森に質感をつけた（部品は 61_paint.js の R.Paint）。色は暗いまま（影と灯りが見分けられるように）
  var TX = null, YARD = ['#121f1f', '#172927', '#1d332f', '#254038', '#315241', '#466a4e'], PARK = ['#12261c', '#183224', '#1f3f2d', '#2a5038', '#3a6646', '#54845a'], WOODN = ['#0a1615', '#0f211e', '#152d28', '#1c3b32', '#274d3e', '#3a6850'];
  function texs() {
    var q = R.Paint, h = q.hash, v = q.vn;
    TX = {
      plaza: q.tex('brick', ['#161a2b', '#20253a', '#282d43', '#30364e', '#3a415b', '#48506c'], { bw: 16, bh: 16, seed: 3 }), road: q.tex('flat', ['#151928', '#1b1f31', '#21263a', '#292e44', '#363c55'], { seed: 12, a: 0.3, b: 0.4 }),
      yard: q.tex('grass', YARD, { seed: 4, n: 1900, h: 3 }), park: q.tex('grass', PARK, { seed: 6, n: 2600, h: 4, flower: ['#8a86c0', '#b88aa8', '#a8b0d0'], fn: 30 }), quay: q.tex('flat', ['#242a3c', '#2d3347', '#373d54', '#434a63', '#565e7a'], { seed: 15, a: 0.34, b: 0.24, cell: 32 }),
      wood: q.tex('leaf', WOODN, { seed: 2, r: 8, n: 760 }), dirt: q.tex('flat', ['#1e1d26', '#25242e', '#2c2b36', '#353441', '#444352'], { seed: 14, a: 0.4, b: 0.34, cell: 32 }), street: q.tex('brick', ['#1d1a24', '#2a2531', '#342f3c', '#3f3948', '#4b4456', '#5e566a'], { bw: 256 / 24, bh: 8, seed: 5 }),
      plank: q.bake(256, 256, ['#241a10', '#382a1a', '#483824', '#5a4830', '#6e5a3c', '#86704c'], function (x, y) { var bd = y >> 2, k = y & 3, off = (h(bd, 1, 5) * 64) | 0, sg = ((x + off) & 255) >> 6; if (k === 3) return 0.04; return 0.52 + (h(bd, sg, 6) - 0.5) * 0.4 + (v(x, y, 32, 4, 7) - 0.5) * 0.36 + (k === 0 ? 0.16 : 0); }, 0.8)
    };
    return TX;
  }
  function isRoad(L, x, y) { return L.VX.some(function (v) { return x >= v - 1 && x <= v + 1; }) || L.HY.some(function (v) { return y >= v - 1 && y <= v + 1; }); }
  function isPlaza(x, y) { return x > 34 && x < 76 && y > 33 && y < 60; }
  // 草のふち（通りへ、少しはみ出す）と、建物の右と下に落ちる影
  function edges(P, g, L) {
    var x, y, i, d, k, h; function soft(xx, yy) { return xx >= 2 && xx < MW - 2 && yy >= 3 && yy < SEA - 3 && (isPlaza(xx, yy) || isRoad(L, xx, yy)); }
    for (y = 3; y < SEA - 3; y++) for (x = 2; x < MW - 2; x++) {
      var px = x * T, py = y * T; if (soft(x, y)) continue;
      for (d = 0; d < 4; d++) { if (!soft(x + [1, -1, 0, 0][d], y + [0, 0, 1, -1][d])) continue;
        for (i = 0; i < T; i++) { h = hash(px * 7 + py * 13 + i * 31 + d * 101); k = h < 0.3 ? 0 : 1 + (h * 3 | 0); if (!k) continue; g.fillStyle = YARD[2 + (h * 37 % 3 | 0)]; if (d === 0) g.fillRect(px + T, py + i, k, 1); else if (d === 1) g.fillRect(px - k, py + i, k, 1); else if (d === 2) g.fillRect(px + i, py + T, 1, k); else g.fillRect(px + i, py - k, 1, k); } }
    }
    L.B.forEach(function (b) { var bx = b.x * T, by = b.y * T, w = b.w * T, hh = b.h * T; g.fillStyle = 'rgba(3,5,18,.3)'; g.fillRect(bx + w, by + 4, 5, hh); g.fillRect(bx + 4, by + hh, w + 1, 4); g.fillStyle = 'rgba(3,5,18,.22)'; g.fillRect(bx + w + 5, by + 8, 3, hh - 4); g.fillRect(bx + 8, by + hh + 4, w, 2); });
  }
  function drawMap(L) {
    var c = R.mk(MW * T, MH * T), g = c.getContext('2d'), P = R.painter(g), rnd = R.rng(818), x, y, i;
    // 地面: 石だたみの広場・アスファルトの通り・家のまわりの土と草
    var q = R.Paint; texs(); g.fillStyle = '#1d2232'; g.fillRect(0, 0, MW * T, SEA * T);
    for (y = 3; y < SEA; y++) for (x = 2; x < MW - 2; x++) {
      var k = hash(x * 131 + y * 71), road = isRoad(L, x, y), plaza = isPlaza(x, y);
      g.drawImage(plaza ? TX.plaza : road ? TX.road : TX.yard, (x * T) & 255, (y * T) & 255, T, T, x * T, y * T, T, T);
      if (plaza && k < 0.05) { g.fillStyle = 'rgba(120,134,180,.14)'; g.fillRect(x * T, y * T, T, T); } else if (road && k < 0.05) { g.fillStyle = 'rgba(8,10,24,.34)'; g.fillRect(x * T + 3, y * T + 4, 8, 6); g.fillRect(x * T + 5, y * T + 3, 5, 8); }      // 色ちがいの敷石・つぎはぎのあと
    }
    edges(P, g, L);
    // 通りの白線（横の通り）
    L.HY.forEach(function (v) { if (v <= 3 || v >= 57) return; for (x = 3; x < MW - 3; x += 2) { g.fillStyle = 'rgba(200,200,220,0.16)'; g.fillRect(x * T + 2, v * T + 7, 10, 2); } });
    // 公園・畑
    L.parks.forEach(function (p) { q.put(g, TX.park, p.x * T, p.y * T, p.w * T, p.h * T); for (i = 0; i < p.w * p.h * 3; i++) { rnd(); rnd(); rnd(); } g.strokeStyle = '#34543f'; g.strokeRect(p.x * T + 0.5, p.y * T + 0.5, p.w * T - 1, p.h * T - 1); });
    drawYard(P, g); drawStreet(P, g);      // 2026-12-05 の強化: 学校の校庭・商店街の石だたみ・やぐらのまわりの輪
    // 神社の石段と鳥居
    for (y = 7; y < 13; y++) { q.put(g, TX.quay, 54 * T, y * T, 3 * T, T); g.fillStyle = 'rgba(170,184,230,.24)'; g.fillRect(54 * T, y * T, 3 * T, 1); g.fillStyle = '#1c2032'; g.fillRect(54 * T, y * T + 13, 3 * T, 3); g.fillRect(54 * T + (y % 2 ? 14 : 30), y * T, 1, 13); }
    P.rect(53 * T + 4, 9 * T, 3, 22, '#a8282a'); P.rect(57 * T + 9, 9 * T, 3, 22, '#a8282a'); P.rect(53 * T, 9 * T - 2, 5 * T, 4, '#c03030'); P.rect(53 * T - 2, 9 * T - 5, 5 * T + 4, 3, '#2a1a1a'); P.rect(53 * T + 2, 9 * T + 4, 5 * T - 4, 2, '#a8282a');
    // 岸壁（コンクリート・白い線・古タイヤ）
    q.put(g, TX.quay, 0, (SEA - 3) * T, MW * T, 3 * T); g.fillStyle = 'rgba(8,10,26,.3)'; g.fillRect(0, (SEA - 3) * T, MW * T, 1); g.fillStyle = 'rgba(150,164,210,.16)'; g.fillRect(0, (SEA - 3) * T + 1, MW * T, 1);
    for (x = 0; x < MW; x += 2) { g.fillStyle = '#20263a'; g.fillRect(x * T, (SEA - 3) * T, 1, 3 * T); g.fillStyle = 'rgba(150,164,210,.18)'; g.fillRect(x * T + 1, (SEA - 3) * T, 1, 3 * T); }
    g.fillStyle = '#4a5068'; g.fillRect(0, SEA * T - 4, MW * T, 4); g.fillStyle = '#c8c8b0'; g.fillRect(0, SEA * T - 8, MW * T, 1);
    // 海（深い藍色。岸に近いほど少し明るい）と波。防波堤と桟橋は、このあとに上へ描く
    q.sea(g, MW * T, MH * T, function (X, Y) { return Y >= SEA * T && !(X >= 88 * T && X < 92 * T && Y < 75 * T) && !(X >= 12 * T && X < 15 * T && Y < 68 * T); }, [[0, SEA * T, MW * T, (MH - SEA) * T]], ['#24547e', '#1a4470', '#133660', '#0e2a50', '#0a2042', '#071834'], 74, 61);
    g.fillStyle = '#0a2850'; for (x = 0; x < MW * T; x += 6) g.fillRect(x, SEA * T, 4, 2);
    for (i = 0; i < 900; i++) { x = rnd() * MW * T; y = SEA * T + 10 + rnd() * (MH - SEA) * T; if ((x > 88 * T && x < 92 * T && y < 75 * T) || (x > 12 * T && x < 15 * T && y < 68 * T)) continue; g.fillStyle = rnd() < 0.5 ? 'rgba(90,140,220,0.18)' : 'rgba(60,100,180,0.16)'; g.fillRect(x, y, 4 + rnd() * 8, 1); }
    // 防波堤（コンクリートのかたまり・ふちの影・足もとの波）
    g.fillStyle = 'rgba(2,8,24,.45)'; g.fillRect(92 * T, SEA * T + 2, 5, 15 * T); g.fillRect(88 * T + 3, 75 * T, 4 * T + 2, 5); q.put(g, TX.quay, 88 * T, SEA * T, 4 * T, 15 * T);
    for (y = SEA; y < 75; y += 2) { g.fillStyle = '#20263a'; g.fillRect(88 * T, y * T + 6, 4 * T, 1); g.fillStyle = 'rgba(150,164,210,.2)'; g.fillRect(88 * T, y * T + 7, 4 * T, 1); }
    g.fillStyle = '#5a627e'; g.fillRect(88 * T, SEA * T, 2, 15 * T); g.fillStyle = '#1a2034'; g.fillRect(92 * T - 2, SEA * T, 2, 15 * T); g.fillRect(88 * T, 75 * T - 3, 4 * T, 3); for (y = SEA * T; y < 75 * T; y += 3) { g.fillStyle = 'rgba(150,196,240,.34)'; if (hash(y) < 0.6) g.fillRect(88 * T - 2, y, 1, 3); if (hash(y + 7) < 0.6) g.fillRect(92 * T + 1, y, 1, 3); }
    // 西の桟橋。木の板・くい・ふちの影
    g.fillStyle = 'rgba(2,8,24,.5)'; g.fillRect(12 * T + 2, SEA * T, 3 * T + 3, 8 * T + 5); q.put(g, TX.plank, 12 * T, SEA * T, 3 * T, 8 * T);
    g.fillStyle = '#7a6444'; g.fillRect(12 * T, SEA * T, 1, 8 * T); g.fillStyle = '#2a1e12'; g.fillRect(15 * T - 1, SEA * T, 1, 8 * T); g.fillRect(12 * T, 68 * T - 3, 3 * T, 3);
    for (y = SEA + 1; y < 68; y += 3) { P.rect(12 * T - 2, y * T + 4, 3, 5, '#2e2418'); P.rect(15 * T - 1, y * T + 4, 3, 5, '#2e2418'); P.px(12 * T - 2, y * T + 4, '#7a6444'); P.px(15 * T - 1, y * T + 4, '#7a6444'); }
    // 灯台（白い塔・赤い頭）
    P.disc(90 * T, 73 * T, 14, '#20243a'); P.disc(90 * T, 72 * T + 6, 12, '#e8e8f0'); P.disc(90 * T, 72 * T + 4, 9, '#c8c8d8'); P.disc(90 * T, 72 * T + 3, 7, '#c03030'); P.disc(90 * T, 72 * T + 2, 4, '#ffe8a0');
    // 係船柱
    L.bol.forEach(function (b) { P.ell(b.x, b.y + 2, 4, 2, '#15182a'); P.rect(b.x - 3, b.y - 4, 6, 6, '#5a5f78'); P.rect(b.x - 4, b.y - 6, 8, 3, '#6a708a'); P.rect(b.x - 2, b.y - 6, 3, 1, '#8a90a8'); });
    // 古タイヤ（岸の海がわ）
    for (x = 3; x < MW - 3; x += 4) { if ((x >= 11 && x <= 15) || (x >= 87 && x <= 92)) continue; P.ell(x * T + 8, SEA * T + 2, 5, 3, '#0e0e14'); P.ell(x * T + 8, SEA * T + 1, 3, 1.5, '#22222c'); }
    // 船（漁船。海に浮かぶ）
    L.boats.forEach(function (b) { drawBoat(P, b.x, b.y, b.k, b.f); });
    // 漁網・提灯の竹ざお（2026-12-05 の強化）
    L.nets.forEach(function (n) { drawNet(P, g, n); });
    L.poles.forEach(function (p) { P.ell(p.x + 2, p.y + 1, 4, 1.5, 'rgba(0,0,0,0.35)'); P.rect(p.x - 1, p.y - 28, 2, 28, '#6e7038'); for (var k = 4; k < 28; k += 7) P.rect(p.x - 1, p.y - k, 2, 1, '#8a8c4a'); P.rect(p.x - 2, p.y - 1, 4, 2, '#4a4a2a'); });
    // 建物
    L.B.forEach(function (b) { drawBuilding(P, g, b, rnd, L); });
    drawDecor(P, g, L);      // 自動販売機・ポスト・トロ箱・のぼり・大漁旗・ベンチ・猫の居場所（2026-12-05 の強化）
    // 崖の上の森（北・東・西のふち）
    for (y = 0; y < SEA; y++) for (x = 0; x < MW; x++) {
      if (!(x < 2 || x >= MW - 2 || y < 3)) continue;
      g.drawImage(TX.wood, (x * T) & 255, (y * T) & 255, T, T, x * T, y * T, T, T);
      if (y === 2 && x >= 2 && x < MW - 2) for (i = 0; i < T; i++) { var kk = hash(x * 171 + i * 89), e = 2 + (kk * 5 | 0); g.fillStyle = WOODN[1 + (kk * 29 % 3 | 0)]; g.fillRect(x * T + i, 3 * T, 1, e); g.fillStyle = 'rgba(2,5,16,.4)'; g.fillRect(x * T + i, 3 * T + e, 1, 3); }
      if (x === 1 && y >= 3) for (i = 0; i < T; i++) { var k1 = hash(y * 173 + i * 83), e1 = 1 + (k1 * 5 | 0); g.fillStyle = WOODN[1 + (k1 * 29 % 3 | 0)]; g.fillRect(2 * T, y * T + i, e1, 1); g.fillStyle = 'rgba(2,5,16,.36)'; g.fillRect(2 * T + e1, y * T + i, 3, 1); }
      if (x === MW - 2 && y >= 3) for (i = 0; i < T; i++) { var k2 = hash(y * 179 + i * 97), e2 = 1 + (k2 * 5 | 0); g.fillStyle = WOODN[1 + (k2 * 29 % 3 | 0)]; g.fillRect(x * T - e2, y * T + i, e2, 1); }
    }
    return c;
  }
  // ---- 2026-12-05 の強化「町の絵と仕掛け」の絵（形と色は、私の解釈）----
  // 学校の校庭（夜の土のグラウンド・だ円の白線・ゴール・鉄棒・朝礼台・旗のポール）と、低いへい
  function drawYard(P, g) {
    var x = 84 * T, y = 15 * T, w = 13 * T, h = 8 * T, i, cx = x + w / 2 - 4, cy = y + 5 * T + 6;
    R.Paint.put(g, TX.dirt, x, y, w, h);
    g.strokeStyle = 'rgba(214,214,226,0.34)'; g.lineWidth = 1;
    g.beginPath(); g.ellipse(cx, cy, 74, 27, 0, 0, PI * 2); g.stroke(); g.beginPath(); g.ellipse(cx, cy, 60, 17, 0, 0, PI * 2); g.stroke();
    g.fillStyle = 'rgba(214,214,226,0.34)'; g.fillRect(cx - 1, cy - 27, 1, 10); g.fillRect(cx - 1, cy + 17, 1, 10);
    [cx - 92, cx + 86].forEach(function (gx, k) { P.rect(gx, cy - 9, 6, 1, '#d8d8e4'); P.rect(gx, cy + 8, 6, 1, '#d8d8e4'); P.rect(gx + (k ? 5 : 0), cy - 9, 1, 18, '#d8d8e4'); for (var j = -7; j < 8; j += 3) P.px(gx + (k ? 2 : 3), cy + j, 'rgba(216,216,228,0.5)'); });      // ゴール
    for (i = 0; i < 3; i++) { var bx = x + 10 + i * 13; P.rect(bx, y + 3 * T + 8, 1, 8 - i, '#8a90a8'); P.rect(bx + 10, y + 3 * T + 8, 1, 8 - i, '#8a90a8'); P.rect(bx, y + 3 * T + 8 + i, 11, 1, '#b0b6cc'); }      // 鉄棒（高さちがいで 3 つ）
    P.rect(cx - 9, y + 3 * T + 5, 18, 6, '#6a708a'); P.rect(cx - 9, y + 3 * T + 5, 18, 1, '#9aa0b8'); P.rect(cx - 5, y + 3 * T + 11, 10, 2, '#4a4e64');      // 朝礼台
    P.rect(cx + 34, y + 3 * T - 6, 1, 20, '#c8c8d8'); P.px(cx + 34, y + 3 * T - 7, '#ffe08a');      // 旗のポール
    g.strokeStyle = '#4c5066'; g.lineWidth = 2; g.strokeRect(x + 1, y + 1, w - 2, h - 2); g.fillStyle = '#2b2a33'; g.fillRect(cx - 14, y + h - 2, 28, 2);      // へい（南のまん中が校門）
    P.rect(cx - 16, y + h - 6, 3, 6, '#7a8098'); P.rect(cx + 13, y + h - 6, 3, 6, '#7a8098'); P.rect(cx - 16, y + h - 7, 3, 1, '#b0b6cc'); P.rect(cx + 13, y + h - 7, 3, 1, '#b0b6cc');
  }
  // 商店街の石だたみ（待合所の向かいの通り）と、やぐらのまわりの盆踊りの輪
  function drawStreet(P, g) {
    var x, y, i;
    for (y = 44; y < 49; y++) for (x = 20; x < 33; x++) { g.drawImage(TX.street, (x * T) & 255, (y * T) & 255, T, T, x * T, y * T, T, T); }
    for (x = 20 * T; x < 33 * T; x += 8) { g.fillStyle = (x >> 3) % 2 ? '#5c3c36' : '#38485a'; g.fillRect(x + 1, 46 * T + 6, 6, 3); }
    g.fillStyle = '#4a4458'; g.fillRect(20 * T, 44 * T, 13 * T, 1); g.fillRect(20 * T, 49 * T - 1, 13 * T, 1);
    // 盆踊りの輪（石だたみに、うすい白い点線が二重に）
    for (i = 0; i < 64; i++) { var a = i / 64 * PI * 2; if (i % 2) continue; g.fillStyle = 'rgba(232,224,204,0.26)'; g.fillRect(Math.round(55 * T + 8 + Math.cos(a) * 66), Math.round(44 * T + 10 + Math.sin(a) * 50), 3, 1); g.fillStyle = 'rgba(232,224,204,0.16)'; g.fillRect(Math.round(55 * T + 8 + Math.cos(a) * 84), Math.round(44 * T + 10 + Math.sin(a) * 64), 3, 1); }
  }
  // 漁網（あみ目・ふちの綱・だいだいと黄色の浮き）
  function drawNet(P, g, n) {
    var i;
    g.fillStyle = 'rgba(30,52,58,0.5)'; g.fillRect(n.x + 1, n.y + 1, n.w - 2, n.h - 2);
    g.save(); g.beginPath(); g.rect(n.x + 1, n.y + 1, n.w - 2, n.h - 2); g.clip(); g.strokeStyle = 'rgba(136,190,178,0.6)'; g.lineWidth = 1;
    for (i = -n.h; i < n.w + n.h; i += 5) { g.beginPath(); g.moveTo(n.x + i + 0.5, n.y); g.lineTo(n.x + i + n.h + 0.5, n.y + n.h); g.stroke(); g.beginPath(); g.moveTo(n.x + i + n.h + 0.5, n.y); g.lineTo(n.x + i + 0.5, n.y + n.h); g.stroke(); }
    g.restore();
    g.strokeStyle = '#8f8a6c'; g.lineWidth = 1; g.strokeRect(n.x + 1.5, n.y + 1.5, n.w - 3, n.h - 3);
    for (i = 0; i <= n.w - 4; i += 12) { P.disc(n.x + 2 + i, n.y + 2, 2, (i / 12) % 2 ? '#e08a2a' : '#e8d040'); P.disc(n.x + 2 + i, n.y + n.h - 2, 2, (i / 12) % 2 ? '#e8d040' : '#e08a2a'); }
  }
  // 自動販売機（夜にいちばん明るい。暗さの上に光らせる場所を L.vend に残す）
  function vend(P, L, x, y, c) { P.ell(x + 5, y + 1, 6, 2, 'rgba(0,0,0,0.4)'); P.rect(x, y - 15, 10, 16, c || '#e6eaf2'); P.rect(x, y - 15, 10, 1, '#ffffff'); P.rect(x + 1, y - 13, 8, 7, '#bfe8ff'); for (var i = 0; i < 3; i++) { P.rect(x + 2 + i * 2.5, y - 12, 2, 2, ['#e04a3a', '#3a8ae0', '#e0c030'][i]); P.rect(x + 2 + i * 2.5, y - 9, 2, 2, ['#3ab86a', '#e04a3a', '#f0f0f0'][i]); } P.rect(x + 1, y - 5, 8, 1, '#8a90a8'); P.rect(x + 3, y - 3, 4, 2, '#2a2e40'); L.vend.push({ x: x + 5, y: y - 9 }); }
  function drawDecor(P, g, L) {
    var i, x, y;
    // 自動販売機: 待合所の右はし・食堂のよこ・校門のよこ・漁協のよこ
    vend(P, L, 31 * T + 3, 56 * T + 2); vend(P, L, 33 * T - 11, 44 * T + 3, '#d8423a'); vend(P, L, 90 * T + 14, 23 * T + 1); vend(P, L, 82 * T - 12, 55 * T + 3, '#3a6ab0');
    // 赤いポスト（待合所の左はし）・掲示板
    x = 18 * T + 4; y = 56 * T + 3; P.ell(x + 3, y, 4, 1.5, 'rgba(0,0,0,0.4)'); P.rect(x + 2, y - 4, 2, 4, '#5a1a18'); P.rect(x, y - 12, 6, 8, '#d0342c'); P.rect(x, y - 12, 6, 1, '#f06a5a'); P.rect(x + 1, y - 9, 4, 1, '#2a1010'); P.rect(x, y - 7, 6, 1, '#f0f0f0');
    x = 21 * T; P.rect(x, y - 13, 1, 13, '#5a4a34'); P.rect(x + 13, y - 13, 1, 13, '#5a4a34'); P.rect(x, y - 14, 14, 9, '#3a5a44'); P.rect(x + 1, y - 13, 12, 7, '#4a7054'); P.rect(x + 2, y - 12, 4, 5, '#f0f0e8'); P.rect(x + 7, y - 12, 5, 3, '#f0e0a0'); P.rect(x + 7, y - 8, 3, 2, '#e8c0c0');
    // 魚屋の前: トロ箱（氷と魚）。青果の店の前: 木箱のくだもの・黒糖のかご。食堂の前: いす
    y = 44 * T + 5;
    for (i = 0; i < 3; i++) { x = 20 * T + 6 + i * 17; P.rect(x, y, 13, 8, '#dfe7f0'); P.rect(x, y, 13, 1, '#ffffff'); P.rect(x + 1, y + 1, 11, 5, '#bfe0f4'); P.rect(x + 2, y + 2, 5, 2, i === 1 ? '#e06a5a' : '#5a8ac8'); P.rect(x + 7, y + 4, 4, 1, i === 2 ? '#e0c060' : '#8ab0d8'); P.rect(x, y + 7, 13, 1, '#8a94a4'); }
    for (i = 0; i < 3; i++) { x = 24 * T + 7 + i * 17; P.rect(x, y, 13, 8, '#7a5a34'); P.rect(x, y, 13, 1, '#a07a48'); P.rect(x + 1, y + 1, 11, 5, '#3a2a18'); for (var k = 0; k < 4; k++) P.disc(x + 3 + k * 2.6, y + 3 + (k % 2), 1.6, [['#f0a030', '#e8d040'], ['#5ab04a', '#e04a3a'], ['#6a3c1c', '#8a5428']][i][k % 2]); P.rect(x, y + 7, 13, 1, '#3a2614'); }
    for (i = 0; i < 2; i++) { x = 29 * T + 4 + i * 26; P.rect(x, y + 2, 7, 2, '#8a6238'); P.rect(x + 1, y + 4, 1, 4, '#5a3a20'); P.rect(x + 5, y + 4, 1, 4, '#5a3a20'); }
    // のぼり（商店街の南がわに 3 本）
    for (i = 0; i < 3; i++) { x = 21 * T + 8 + i * 4 * T; y = 49 * T - 2; P.rect(x, y - 22, 1, 22, '#c8c8d8'); P.rect(x + 1, y - 22, 5, 15, ['#d8423a', '#2a6ab8', '#e0a020'][i]); P.rect(x + 1, y - 22, 5, 1, '#ffffff'); P.rect(x + 2, y - 19, 3, 2, '#fff4e0'); P.rect(x + 2, y - 15, 3, 2, '#fff4e0'); P.rect(x + 2, y - 11, 3, 2, '#fff4e0'); P.ell(x + 1, y, 3, 1.2, 'rgba(0,0,0,0.4)'); }
    // 漁協の前: 大漁旗（赤い日の出と波）・浮き玉の山・ロープ
    x = 76 * T - 9; y = 56 * T - 2; P.ell(x + 1, y + 1, 3, 1.2, 'rgba(0,0,0,0.4)'); P.rect(x, y - 34, 1, 34, '#c8c8d8'); P.rect(x + 1, y - 34, 19, 13, '#f4f0e4'); P.rect(x + 1, y - 34, 19, 1, '#ffffff'); P.disc(x + 10, y - 28, 4, '#d8342c'); P.rect(x + 1, y - 24, 19, 3, '#2a5ab0'); for (i = 0; i < 5; i++) P.rect(x + 2 + i * 4, y - 25, 2, 1, '#6aa0e8'); P.rect(x + 1, y - 34, 2, 13, '#e0a020');
    x = 82 * T - 30; y = 56 * T + 2; for (i = 0; i < 5; i++) P.disc(x + (i % 3) * 5 + (i > 2 ? 2.5 : 0), y - (i > 2 ? 4 : 0), 2.6, ['#3a9a8a', '#e08a2a', '#4ab0a0', '#e8d040', '#2a7a6a'][i]);
    // 広場のベンチ（街灯のそばに 2 つ）
    [[41, 41], [69, 41]].forEach(function (q) { var bx = q[0] * T + 14, by = q[1] * T + 6; P.rect(bx + 1, by + 5, 20, 2, 'rgba(0,0,0,0.3)'); P.rect(bx, by, 20, 3, '#8a6238'); P.rect(bx, by, 20, 1, '#b08a54'); P.rect(bx + 1, by + 3, 2, 3, '#4a4e64'); P.rect(bx + 17, by + 3, 2, 3, '#4a4e64'); P.rect(bx, by - 4, 20, 2, '#7a5630'); });
    // 猫の居場所（魚屋の屋根の上・赤瓦の家の屋根の上）。絵は 78_survivor.js が、しっぽを動かして描く
    L.cats.push({ x: 21 * T + 10, y: 41 * T + 4, f: 1 });
    var rh = L.B.filter(function (b) { return b.k === 'red' && b.x > 56 && b.x < 76 && b.y > 24 && b.y < 34; })[0]; if (rh) L.cats.push({ x: rh.x * T + rh.w * T - 14, y: rh.y * T + 12, f: -1 });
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
  // 建物の絵に、雨と潮のよごれ・屋上の目地・手すり壁の影を重ねる（2026-12-22）
  function drawBuilding(P, g, b, rnd, L) {
    drawBody(P, g, b, rnd, L);
    var rh = b.h * T - ({ red: 10, flat: 10, terminal: 16, store: 10, school: 20, gyokyo: 16, shop: 32 }[b.k] || 0), x = b.x * T, y = b.y * T, w = b.w * T, i, s = b.s || b.x * 7 + b.y; if (rh === b.h * T) return;
    if (b.k === 'flat' || b.k === 'terminal' || b.k === 'school') {
      for (i = 22; i < w - 8; i += 24) { P.rect(x + i, y + 3, 1, rh - 6, 'rgba(12,14,32,.34)'); P.rect(x + i + 1, y + 3, 1, rh - 6, 'rgba(180,190,230,.1)'); } for (i = 22; i < rh - 6; i += 24) { P.rect(x + 3, y + i, w - 6, 1, 'rgba(12,14,32,.34)'); P.rect(x + 3, y + i + 1, w - 6, 1, 'rgba(180,190,230,.1)'); }
      P.rect(x + 2, y + 2, w - 4, 3, 'rgba(8,10,26,.34)'); P.rect(x + 2, y + 5, 3, rh - 7, 'rgba(8,10,26,.24)'); P.rect(x, y, 1, rh, 'rgba(190,200,240,.24)'); P.rect(x + w - 1, y, 1, rh, 'rgba(8,10,26,.4)'); P.rect(x, y + rh - 1, w, 1, 'rgba(8,10,26,.4)');
      if (b.k === 'terminal') { P.rect(x + 24, y + 34, 34, 22, '#434962'); P.rect(x + 24, y + 34, 34, 2, '#6a7192'); P.rect(x + 24, y + 54, 34, 2, '#262b40'); P.rect(x + 28, y + 40, 26, 3, '#2c3148'); P.rect(x + 28, y + 46, 26, 3, '#2c3148'); P.line(x + 58, y + 46, x + 96, y + 46, 2, '#3a4058'); P.line(x + 96, y + 46, x + 96, y + 70, 2, '#3a4058'); P.rect(x + 122, y + 56, 12, 9, '#3a4058'); P.rect(x + 122, y + 56, 12, 2, '#767ea0'); P.ell(x + 150, y + 66, 14, 5, 'rgba(120,150,210,.16)'); P.ell(x + 74, y + 24, 9, 3, 'rgba(120,150,210,.14)'); }      // 屋上の機械・配管・水たまり
    }
    g.save(); g.globalCompositeOperation = 'overlay'; g.globalAlpha = 0.6; R.Paint.put(g, R.Paint.tex('flat', ['#30303c', '#5c5c68', '#808088', '#a4a4ac', '#dcdce4'], { seed: 21, a: 0.7, b: 0.3, st: 0.4 }), x, y, w, rh, s * 37, s * 11); g.restore();
  }
  function drawBody(P, g, b, rnd, L) {
    var x = b.x * T, y = b.y * T, w = b.w * T, h = b.h * T, i, j, wins = L.wins;
    P.rect(x + 3, y + h - 2, w, 5, 'rgba(0,0,0,0.35)');      // 影
    // ---- 2026-12-05 の強化「町の絵と仕掛け」の建物（私の解釈）----
    if (b.k === 'yagura') {      // お祭りのやぐら（紅白の幕・赤い手すり・大太鼓）。うしろの柱と上のわくは、葉と同じ層で人より上に描く（yagTop）
      P.rect(x + 2, y + 6, w - 4, h - 22, '#7a5632'); for (i = 0; i < w - 4; i += 6) P.rect(x + 2 + i, y + 6, 1, h - 22, '#644424');      // 台の床
      P.rect(x + 1, y + 4, w - 2, 3, '#a8282a'); P.rect(x + 1, y + 4, w - 2, 1, '#d84a40'); P.rect(x + 1, y + 6, 2, h - 22, '#a8282a'); P.rect(x + w - 3, y + 6, 2, h - 22, '#a8282a');      // 手すり
      P.rect(x + w / 2 - 9, y + 21, 18, 6, '#4a2a16'); P.rect(x + w / 2 - 9, y + 21, 18, 1, '#6a4020');      // 太鼓の台
      P.ell(x + w / 2, y + 15, 10.5, 9.5, '#3a1a10'); P.ell(x + w / 2, y + 15, 9, 8, '#f0e4c8'); P.ell(x + w / 2, y + 15, 3.2, 2.8, '#e0d0a4'); P.ell(x + w / 2 - 3, y + 12, 2, 1.2, '#fffaf0');      // 大太鼓（打つ面が前）
      for (i = 0; i < 10; i++) P.px(Math.round(x + w / 2 + Math.cos(i / 10 * PI * 2) * 9.8), Math.round(y + 15 + Math.sin(i / 10 * PI * 2) * 8.8), '#d8b040');      // びょう
      P.rect(x + 1, y + h - 17, w - 2, 3, '#a8282a'); P.rect(x + 1, y + h - 17, w - 2, 1, '#d84a40');      // 前の手すり
      for (i = 0; i < w - 2; i += 8) { P.rect(x + 1 + i, y + h - 14, 4, 12, '#d03a34'); P.rect(x + 5 + i, y + h - 14, Math.min(4, w - 6 - i), 12, '#f2ece0'); }      // 紅白の幕
      P.rect(x + 1, y + h - 14, w - 2, 1, '#5a3a22'); P.rect(x + 1, y + h - 2, w - 2, 2, '#3a2414');
      P.rect(x, y + h - 22, 3, 22, '#5a3a22'); P.rect(x + w - 3, y + h - 22, 3, 22, '#5a3a22'); P.rect(x, y + h - 22, 1, 22, '#7a5632'); P.rect(x + w - 3, y + h - 22, 1, 22, '#7a5632');      // 前の柱
      return;
    }
    if (b.k === 'truck') {      // 軽トラ（白。荷台に網と浮き）
      P.rect(x + 1, y + 2, w - 2, h - 5, '#e4e6ec'); P.rect(x + 1, y + 2, w - 2, 1, '#ffffff'); P.rect(x + w - 11, y, 10, h - 3, '#eef0f4'); P.rect(x + w - 9, y + 1, 7, 4, '#5a8ac8'); P.rect(x + w - 9, y + 1, 7, 1, '#9ac0f0');
      P.rect(x + 2, y + 3, w - 14, 6, '#3a4a5a'); P.rect(x + 4, y + 4, 6, 4, '#4a6a6a'); P.disc(x + 14, y + 6, 2, '#e08a2a'); P.disc(x + 17, y + 5, 2, '#e8d040');
      P.rect(x + 4, y + h - 4, 5, 3, '#15151c'); P.rect(x + w - 9, y + h - 4, 5, 3, '#15151c'); P.px(x + w - 1, y + 7, '#ffe8a0'); P.px(x + 1, y + 7, '#d8423a');
      return;
    }
    if (b.k === 'school') {      // 学校の校舎（平らな屋根・時計・ならんだ教室の窓。職員室だけ灯りがついている）
      var rs = h - 20;
      P.rect(x, y, w, rs, '#50556a'); P.rect(x + 2, y + 2, w - 4, rs - 4, '#5a6076'); P.rect(x, y, w, 2, '#666c84');
      P.rect(x + 12, y + 7, 14, 8, '#484d62'); P.rect(x + 30, y + 7, 14, 8, '#484d62'); P.disc(x + w - 20, y + 13, 6, '#727890'); P.disc(x + w - 20, y + 12, 4, '#8e94ac');      // 屋上: 室外機・給水タンク
      P.rect(x, y + rs, w, 20, '#c9c6ba'); P.rect(x, y + rs, w, 1, '#ffffff'); P.rect(x, y + h - 3, w, 3, '#8a887e'); P.rect(x, y + rs + 10, w, 1, '#aeaba0');
      for (i = 6; i < w - 12; i += 12) { if (i > w / 2 - 20 && i < w / 2 + 10) continue; var on = i > w - 54 && i < w - 20; P.rect(x + i, y + rs + 3, 9, 6, on ? '#ffe6a0' : '#28304a'); P.rect(x + i + 4, y + rs + 3, 1, 6, on ? '#d8b860' : '#3a4460'); P.rect(x + i, y + rs + 12, 9, 5, '#28304a'); P.rect(x + i + 4, y + rs + 12, 1, 5, '#3a4460'); if (on) wins.push({ x: x + i, y: y + rs + 3, w: 9, h: 6 }); }
      P.rect(x + w / 2 - 11, y + rs + 5, 22, 15, '#3a4058'); P.rect(x + w / 2 - 9, y + rs + 7, 18, 13, '#586088'); P.rect(x + w / 2 - 1, y + rs + 7, 2, 13, '#3a4058'); P.rect(x + w / 2 - 13, y + rs + 3, 26, 2, '#8a90a8');      // 玄関
      P.disc(x + w / 2, y + rs - 6, 6, '#3a3e52'); P.disc(x + w / 2, y + rs - 6, 5, '#f4f4f8'); P.rect(x + w / 2, y + rs - 10, 1, 4, '#2a2a3a'); P.rect(x + w / 2, y + rs - 6, 3, 1, '#2a2a3a');      // 時計
      return;
    }
    if (b.k === 'shop') {      // 商店街の店（瓦の屋根・看板・明るい店先・しまのひさし）。v: 0 = 魚屋 / 1 = 青果と黒糖の店 / 2 = 食堂。看板は文字のかわりに、絵のしるし
      var SC = [['#24406c', '#3a6aa8', '#eaf2ff'], ['#7a2424', '#c0403a', '#fff2e2'], ['#3a2c1c', '#6a5030', '#f4e6c8']][b.v], rh = h - 20, mx = x + w / 2;
      P.rect(x - 1, y - 1, w + 2, rh + 2, '#1c1c26'); P.rect(x, y, w, rh, '#474c5e');
      for (j = 0; j < rh; j += 4) for (i = (j / 4) % 2 ? 2 : 0; i < w; i += 5) P.rect(x + i, y + j, Math.min(4, w - i), 3, (i + j) % 3 ? '#50566a' : '#5a6076');
      P.rect(x, y + rh / 2 - 1, w, 2, '#6a708a'); P.rect(x + w - 1, y, 1, rh, '#2a2c3a');
      P.rect(x + 3, y + rh - 12, w - 6, 11, SC[0]); P.rect(x + 3, y + rh - 12, w - 6, 1, SC[1]); P.rect(x + 3, y + rh - 2, w - 6, 1, '#101018');      // 看板
      if (b.v === 0) { P.ell(mx - 2, y + rh - 6, 7, 3, SC[2]); P.poly([[mx + 5, y + rh - 6], [mx + 10, y + rh - 10], [mx + 10, y + rh - 2]], SC[2]); P.px(mx - 6, y + rh - 7, SC[0]); P.rect(mx - 18, y + rh - 7, 6, 1, SC[1]); P.rect(mx + 14, y + rh - 5, 6, 1, SC[1]); }      // 魚
      else if (b.v === 1) { P.disc(mx - 9, y + rh - 6, 3, '#f0a030'); P.disc(mx - 1, y + rh - 6, 3, '#e8d040'); P.px(mx - 9, y + rh - 10, '#5ab04a'); P.rect(mx + 6, y + rh - 9, 8, 6, '#6a3c1c'); P.rect(mx + 7, y + rh - 8, 3, 2, '#a06a38'); }      // みかん・たんかん・黒糖
      else { P.rect(mx - 8, y + rh - 7, 16, 2, SC[2]); P.ell(mx, y + rh - 5, 7, 3, SC[2]); P.rect(mx - 8, y + rh - 9, 16, 2, SC[0]); P.rect(mx - 3, y + rh - 11, 1, 3, SC[2]); P.rect(mx + 2, y + rh - 11, 1, 3, SC[2]); }      // どんぶりと湯気
      P.rect(x, y + rh, w, 20, '#2c2a34'); P.rect(x + 3, y + rh + 3, w - 6, 15, '#ffd88a'); P.rect(x + 3, y + rh + 3, w - 6, 2, '#fff2c8'); wins.push({ x: x + 3, y: y + rh + 3, w: w - 6, h: 15, shop: 1 });      // 明るい店先
      if (b.v === 0) { for (i = 0; i < w - 14; i += 11) { P.rect(x + 6 + i, y + rh + 10, 9, 7, '#e8f0f8'); P.rect(x + 7 + i, y + rh + 11, 6, 2, (i / 11) % 2 ? '#5a8ac8' : '#e06a5a'); } P.rect(x + 5, y + rh + 7, w - 10, 1, '#c8a060'); }
      else if (b.v === 1) { for (i = 0; i < w - 14; i += 9) { P.rect(x + 6 + i, y + rh + 11, 7, 6, '#7a5a34'); P.disc(x + 8 + i, y + rh + 11, 1.6, ['#f0a030', '#5ab04a', '#e04a3a', '#e8d040'][(i / 9) % 4]); P.disc(x + 11 + i, y + rh + 12, 1.6, ['#e8d040', '#f0a030', '#6a3c1c', '#5ab04a'][(i / 9) % 4]); } P.rect(x + 5, y + rh + 7, w - 10, 1, '#c8a060'); }
      else { for (i = 0; i < 5; i++) { P.rect(x + 10 + i * 10, y + rh + 3, 9, 8, '#26366a'); P.rect(x + 13 + i * 10, y + rh + 5, 3, 3, '#e8ecf8'); } P.rect(x + 8, y + rh + 3, w - 30, 1, '#5a3a20'); P.rect(x + w - 20, y + rh + 5, 12, 13, '#6a4a2c'); P.rect(x + w - 15, y + rh + 5, 1, 13, '#3a2414'); P.ell(x + 5, y + rh + 9, 3, 4.5, '#d8423a'); P.rect(x + 4, y + rh + 4, 3, 1, '#2a1a14'); P.rect(x + 4, y + rh + 13, 3, 1, '#2a1a14'); P.px(x + 5, y + rh + 8, '#ffb08a'); L.vend.push({ x: x + 5, y: y + rh + 9, red: 1 }); }      // のれん・戸・赤ちょうちん
      for (i = 0; i < w; i += 6) { P.rect(x + i, y + h - 1, 3, 5, SC[1]); P.rect(x + i + 3, y + h - 1, Math.min(3, w - i - 3), 5, SC[2]); } P.rect(x, y + h + 4, w, 1, 'rgba(0,0,0,0.35)');      // ひさし
      return;
    }
    if (b.k === 'gyokyo') {      // 漁協（青みどりの波板の屋根に白い帯・製氷の塔・開いたシャッターの中の灯りとトロ箱・事務所の戸）
      P.rect(x, y, w, h - 16, '#3a5a64'); for (i = 0; i < w; i += 3) P.rect(x + i, y, 1, h - 16, '#30505a');
      P.rect(x, y + (h - 16) / 2 - 1, w, 2, '#4e707a'); P.rect(x + 4, y + 8, w - 8, 4, '#e8ecf0'); P.rect(x + 4, y + 8, w - 8, 1, '#ffffff'); for (i = 0; i < 3; i++) P.disc(x + 14 + i * 10, y + 10, 1.5, '#2a5ab0');
      P.rect(x + w - 28, y + 22, 22, 30, '#22323a'); P.rect(x + w - 27, y + 20, 20, 30, '#5a7a84'); P.rect(x + w - 25, y + 22, 16, 26, '#6a8a94'); P.rect(x + w - 27, y + 20, 20, 2, '#8aaab4'); P.rect(x + w - 20, y + 50, 6, 30, '#4a6a74'); P.rect(x + w - 19, y + 50, 1, 30, '#6a8a94');      // 製氷の塔と、氷のすべり台
      P.rect(x, y + h - 16, w, 16, '#2a3a44'); P.rect(x + 5, y + h - 14, w - 34, 14, '#ffe0a0'); P.rect(x + 5, y + h - 14, w - 34, 2, '#8a9aa4'); wins.push({ x: x + 5, y: y + h - 12, w: w - 34, h: 12, shop: 1 });
      for (i = 0; i < w - 46; i += 11) { P.rect(x + 8 + i, y + h - 7, 9, 6, '#e8f0f8'); P.rect(x + 9 + i, y + h - 6, 6, 2, (i / 11) % 2 ? '#5a8ac8' : '#8ab0d8'); }
      P.rect(x + w - 24, y + h - 13, 16, 13, '#3a4a58'); P.rect(x + w - 22, y + h - 11, 5, 4, '#ffcf70'); wins.push({ x: x + w - 22, y: y + h - 11, w: 5, h: 4 });
      for (i = 0; i < 6; i++) P.disc(x + 8 + i * 7, y + h - 19, 3, i % 2 ? '#e08a2a' : '#3a9a8a');      // 軒につるした浮き玉
      return;
    }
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
      for (i = 0; i < w - 16; i += 14) { P.rect(x + 8 + i, y + h - 12, 10, 8, '#ffd88a'); P.rect(x + 8 + i, y + h - 12, 10, 2, '#fff0c0'); wins.push({ x: x + 8 + i, y: y + h - 12, w: 10, h: 8, shop: 1 }); }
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
      if (s % 3 === 0 && w >= 80 && roofH >= 30) {      // 屋上の物干し（2026-12-05）: さお 2 本と、洗たく物
        var ly = y + roofH - 16; P.rect(x + 6, ly, 1, 9, '#8a90a8'); P.rect(x + 40, ly, 1, 9, '#8a90a8'); P.rect(x + 6, ly + 1, 35, 1, '#c8c8d8');
        for (i = 0; i < 5; i++) P.rect(x + 9 + i * 6, ly + 2, 4, 3 + (s + i) % 3, ['#e8e8f0', '#6a9ad8', '#e8a0b0', '#f0e0a0', '#e8e8f0'][(s + i) % 5]);
      }
    }
    // 正面の壁（窓の灯り・戸）
    P.rect(x, y + roofH, w, 10, red ? '#cfc6b4' : '#9a9cac'); P.rect(x, y + roofH, w, 1, '#ffffff');
    for (i = 6; i < w - 8; i += 14) { var lit = hash(s + i) < 0.7; P.rect(x + i, y + roofH + 3, 7, 5, lit ? '#ffd27a' : '#2a2e40'); if (lit) { P.rect(x + i, y + roofH + 3, 7, 1, '#fff0c0'); wins.push({ x: x + i, y: y + roofH + 3, w: 7, h: 5 }); } }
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

  // ---- 2026-12-05 の強化「町の絵と仕掛け」（私の解釈）----
  // ドラム缶。k: 0 = 立っている / 1・2 = けられて転がっている。足もとが (8, 16)
  function sprDrum(k) {
    return mk(16, 18, function (P) {
      if (!k) { P.ell(8, 16, 6, 2, 'rgba(0,0,0,0.35)'); P.rect(3, 4, 10, 12, '#b8482a'); P.rect(3, 4, 2, 12, '#d8683a'); P.rect(11, 4, 2, 12, '#8a3220'); P.rect(3, 7, 10, 1, '#7a2a1a'); P.rect(3, 12, 10, 1, '#7a2a1a'); P.ell(8, 4, 5, 2, '#d8683a'); P.ell(8, 4, 3.5, 1.2, '#8a3220'); P.rect(6, 9, 4, 2, '#ffe04a'); P.px(7, 9, '#2a1a10'); }
      else { var a = k === 1 ? 0.2 : 0.2 + PI / 4, c = Math.cos(a) * 5, s = Math.sin(a) * 5; P.ell(8, 16, 7, 2, 'rgba(0,0,0,0.35)'); P.disc(8, 10, 6.5, '#7a2a1a'); P.disc(8, 10, 5.5, '#b8482a'); P.line(8 - c, 10 - s, 8 + c, 10 + s, 1, '#ffe04a'); P.line(8 + s, 10 - c, 8 - s, 10 + c, 1, '#8a3220'); P.disc(8, 10, 1.6, '#d8683a'); }
    });
  }
  // 猫（屋根の上。f = しっぽの向き）。足もとが (5, 8)
  function sprCat(f) { return mk(11, 9, function (P) { P.ell(5, 6, 3.5, 2.5, '#e8e0d0'); P.ell(4, 6, 2, 1.5, '#c89a5a'); P.rect(6, 1, 4, 4, '#e8e0d0'); P.px(6, 0, '#e8e0d0'); P.px(9, 0, '#e8e0d0'); P.px(6, 1, '#c89a5a'); if (f) { P.line(2, 6, 0, 3, 1, '#c89a5a'); } else { P.line(2, 7, 0, 7, 1, '#c89a5a'); P.px(0, 6, '#c89a5a'); } }); }
  // 提灯のつな（やぐらから 4 本の竹ざおへ・商店街の上をジグザグに）。葉と同じ層で、人や影より上に描く。lights = 提灯ひとつずつの場所（暗さの上に光らせる）
  function festLines(segs, lights) {
    var x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    segs.forEach(function (s) { x0 = Math.min(x0, s[0], s[2]); y0 = Math.min(y0, s[1], s[3]); x1 = Math.max(x1, s[0], s[2]); y1 = Math.max(y1, s[1], s[3]); });
    x0 -= 4; y0 -= 4; x1 += 4; y1 += 22;
    var c = mk(x1 - x0, y1 - y0, function (P) {
      segs.forEach(function (s, si) {
        var len = Math.hypot(s[2] - s[0], s[3] - s[1]), n = Math.max(2, Math.round(len / 13)), q = n * 4, i, px = 0, py = 0;
        for (i = 0; i <= q; i++) { var u = i / q, x = s[0] + (s[2] - s[0]) * u - x0, y = s[1] + (s[3] - s[1]) * u + Math.sin(u * PI) * len * 0.07 - y0; if (i) P.line(px, py, x, y, 1, '#4a4452'); px = x; py = y; }
        for (i = 2; i < q; i += 4) { var u2 = i / q, lx = Math.round(s[0] + (s[2] - s[0]) * u2), ly = Math.round(s[1] + (s[3] - s[1]) * u2 + Math.sin(u2 * PI) * len * 0.07) + 1, red = ((i >> 2) + si) % 2 === 0; P.rect(lx - x0 - 1, ly - y0, 3, 4, red ? '#d8423a' : '#f0e6cc'); P.rect(lx - x0 - 1, ly - y0, 3, 1, '#2a2020'); P.px(lx - x0, ly - y0 + 4, '#2a2020'); P.px(lx - x0, ly - y0 + 2, red ? '#ff9a7a' : '#ffffff'); lights.push({ x: lx, y: ly + 2, red: red ? 1 : 0 }); }
      });
    });
    return { img: c, x: x0, y: y0, r: [0, 0, 0, 0] };
  }
  // やぐらの上のわく（うしろの柱 2 本・紅白の はり・まん中の大きな提灯）。やぐらのうしろに立つと、すける
  function yagTop() {
    var c = mk(56, 28, function (P) {
      P.rect(3, 4, 3, 24, '#5a3a22'); P.rect(50, 4, 3, 24, '#5a3a22'); P.rect(3, 4, 1, 24, '#7a5632'); P.rect(50, 4, 1, 24, '#7a5632');
      P.rect(1, 3, 54, 4, '#5a3a22'); P.rect(1, 3, 54, 1, '#8a6238'); for (var i = 0; i < 54; i += 8) { P.rect(1 + i, 7, 4, 3, '#d03a34'); P.rect(5 + i, 7, Math.min(4, 50 - i), 3, '#f2ece0'); }
      P.rect(26, 0, 4, 3, '#5a3a22'); P.ell(28, 14, 4.5, 6, '#d8423a'); P.rect(25, 8, 6, 1, '#2a2020'); P.rect(25, 19, 6, 1, '#2a2020'); P.rect(27, 10, 1, 8, '#ff9a7a'); P.rect(27, 20, 2, 3, '#e0a020');
    });
    return { img: c, x: 54 * T - 4, y: 43 * T - 24, r: [54 * T - 8, 43 * T - 30, 64, 36] };
  }

  // 木の上の葉（人や影より上に描く。下にいるとすける）
  function canopy(t) {
    var k = t.k, r = k === 'gaju' ? 15 : k === 'palm' ? 13 : 9;
    var c = mk(r * 2 + 4, r * 2 + 4, function (P) {
      var o = r + 2;
      if (k === 'gaju') { P.ctx.drawImage(R.Paint.bush(r * 2 + 4, r * 2, ['#0c211f', '#12302a', '#1a4034', '#265442', '#386c52', '#5a9070'], (t.s | 0) % 7 + 1), 0, 2); return; }
      // 上から見た、放射にのびる葉（まん中のすじと、両側の小さな葉）
      var n = k === 'palm' ? 9 : 13, C = k === 'palm' ? ['#123a2c', '#1c5038', '#2c6c4a', '#4c946a'] : ['#143a24', '#1e4c2e', '#2e663c', '#548a50'], i, j; 
      for (i = 0; i < n; i++) { var a = (i * 5 % n) / n * PI * 2 + 0.3, ca = Math.cos(a), sa = Math.sin(a) * 0.84, lt = sa < 0 || ca < -0.4 ? 1 : 0; for (j = 2; j <= r; j += 0.7) { var hw = Math.round((k === 'palm' ? 2.6 : 1.4) * Math.sin(Math.PI * Math.min(1, j / r * 0.86 + 0.14))), X = o + ca * j, Y = o + sa * j + (j / r) * (j / r) * 2, q; for (q = -hw; q <= hw; q++) P.px(Math.round(X - sa * q), Math.round(Y + ca * q), (Math.floor(j) + (q < 0 ? 1 : 0)) % 3 === 0 ? C[0] : C[q === 0 ? 2 + lt : q < 0 ? 1 + lt : 1]); } }
      P.disc(o, o, 2, '#4a3a20'); P.px(o - 1, o - 1, '#8a7040');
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
      // 2026-12-05 の強化「町の絵と仕掛け」: ドラム缶・猫の絵、窓と自動販売機の灯りの場所、漁網、やぐら（太鼓をたたく所）、提灯のつな
      A.drum = [sprDrum(0), sprDrum(1), sprDrum(2)]; A.cat = [sprCat(0), sprCat(1)];
      A.wins = L.wins; A.vend = L.vend; A.nets = L.nets; A.cats = L.cats;
      A.yag = { x: 55 * T + 8, y: 44 * T + 8, spot: { x: 55 * T + 8, y: 47 * T + 2 } };
      A.drums = [[16, 56], [38, 57], [58, 57], [75, 56], [83, 56], [27, 46], [86, 23], [46, 31], [9, 35]].map(function (q) { return spot(L.col, q[0], q[1]); });
      A.fest = [];
      A.canopy.push(yagTop());
      A.canopy.push(festLines([[864, 668, L.poles[0].x, L.poles[0].y - 28], [912, 668, L.poles[1].x, L.poles[1].y - 28], [865, 714, L.poles[2].x, L.poles[2].y - 28], [911, 714, L.poles[3].x, L.poles[3].y - 28]], A.fest));
      A.canopy.push(festLines([[326, 700, 374, 784], [374, 784, 422, 700], [422, 700, 470, 784], [470, 784, 518, 700]], A.fest));
      A.glow.warm = glowSpr(7, '255,190,110'); A.glow.fest = glowSpr(6, '255,120,90'); A.glow.fire = glowSpr(30, '255,170,90');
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

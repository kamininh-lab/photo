// 第3章 第4話（住用のマングローブ）の部屋づくりと絵。R.RogueMap（ゲームの中身は 77_roguelite.js の R.Rogue）。
//   2026-12-05 の要望「ステージ４を…見下ろし方アクション・ローグライトゲームにして、かなり作りこんでください」。
//   ユーザーが選んだこと: 月の光が集まる水路の迷路（入るたびに形が変わる）／部屋をつなぐ迷路＋月の加護を選ぶ／倒れたら加護は消え、月のしずくで少し強くなる。
//   部屋の形・色・敵の絵・祠や宝箱の絵は、私の解釈。
//   ・部屋は 30x17 マス（1 マス 16 ドット。画面 1 枚ぶん）。ボスの部屋だけ 36x24（画面がついてくる）。
//   ・マスの種類 V: 0 泥 / 1 浅瀬（歩ける。足がおそい）/ 2 深い水（歩けない。ダッシュなら越えられる。弾は通る）/ 3 板の道 / 4 根の壁 / 5 ヒルギの木 / 6 外の壁 / 7 戸口
//   ・部屋の形（池・水路・十字・小島・林・根・板の道・ふたつ池）は、区画ごとの重みで選び、乱数で毎回つくる。戸口から部屋のまん中へは、かならず歩いて行けるようにする。
(function () {
  'use strict';
  var R = window.REBELL, PI = Math.PI, T = 16;
  var WALK = [1, 1, 0, 1, 0, 0, 0, 1], SOLID = [0, 0, 0, 0, 1, 1, 1, 0];
  function hash(n) { n = (n | 0) * 374761393; n = (n ^ (n >>> 13)) * 1274126177; n = n ^ (n >>> 16); return ((n >>> 0) % 10007) / 10007; }

  // 区画の名前と色（0 = 宵の入り江（入口の桟橋も）、1 = 夜の根の回廊、2 = 月夜の月だまり（ボスも））
  var ZONES = [
    { name: '入り江の水路', en: 'ZONE 1  -  INLET CHANNELS', dark: [34, 18, 62, 0.2] },
    { name: 'ヒルギの根の回廊', en: 'ZONE 2  -  ROOT CORRIDORS', dark: [8, 16, 40, 0.36] },
    { name: '月だまり', en: 'ZONE 3  -  MOON POOLS', dark: [8, 18, 54, 0.4] }
  ];
  var PAL = [
    { mud: '#43382c', mudL: '#584a3a', mudD: '#2c241c', sh: '#3a4c4e', shL: '#5a6e6c', deep: '#1a3444', deepL: '#2c4e60', pl: '#7e6040', plD: '#3e2e1c', plL: '#a28258',
      lf: '#203e2c', lfM: '#31583a', lfL: '#51804a', rt: '#33231a', rtM: '#553a26', rtL: '#78583a', wall: '#0f170f', moon: '#c8b8ff' },
    { mud: '#373226', mudL: '#4a4434', mudD: '#241f16', sh: '#2e4440', shL: '#4a6460', deep: '#132c34', deepL: '#22444e', pl: '#6e5438', plD: '#352818', plL: '#8e7050',
      lf: '#173422', lfM: '#25492e', lfL: '#3f6a40', rt: '#2b1e16', rtM: '#4a3222', rtL: '#6a4e34', wall: '#0a120c', moon: '#a8c8ff' },
    { mud: '#33353a', mudL: '#464a50', mudD: '#22242a', sh: '#2a4656', shL: '#4c7086', deep: '#102a44', deepL: '#22486a', pl: '#66564a', plD: '#30281e', plL: '#8a7a6a',
      lf: '#16302e', lfM: '#22463e', lfL: '#4a7a7a', rt: '#28202a', rtM: '#463848', rtL: '#6a5a72', wall: '#080e14', moon: '#bfe4ff' }
  ];
  // 部屋の形の重み（区画ごと）
  var KINDS = ['pond', 'channel', 'cross', 'islands', 'grove', 'roots', 'walk', 'twin'];
  var WEIGHT = [[3, 3, 1, 2, 3, 1, 1, 2], [1, 2, 2, 1, 3, 4, 1, 1], [2, 1, 2, 2, 1, 1, 3, 2]];

  // ================================================================ 部屋の形
  // o = { zone, kind, doors: { n, s, w, e }, w, h, seed }。返すもの: { w, h, V, reach, anchor, trees, seed }
  function gen(rnd, o) {
    var w = o.w || 30, h = o.h || 17, V = new Uint8Array(w * h), x, y, i, k = o.kind, D = o.doors || {};
    var cx = w / 2, cy = (h + 1) / 2, trees = [];
    function inb(x, y) { return x >= 1 && y >= 2 && x <= w - 2 && y <= h - 2; }
    function set(x, y, c) { if (inb(x, y)) V[y * w + x] = c; }
    function get(x, y) { return x < 0 || y < 0 || x >= w || y >= h ? 6 : V[y * w + x]; }
    function ri(a, b) { return a + Math.floor(rnd() * (b - a + 1)); }
    function ell(ex, ey, rx, ry, inner, rim) {
      for (var yy = 2; yy < h - 1; yy++) for (var xx = 1; xx < w - 1; xx++) {
        var d = Math.hypot((xx + 0.5 - ex) / rx, (yy + 0.5 - ey) / ry);
        if (d < 0.74) set(xx, yy, inner); else if (rim !== undefined && d < 1.08 && V[yy * w + xx] === 0) set(xx, yy, rim);
      }
    }
    function box(x0, y0, x1, y1, c) { for (var yy = y0; yy <= y1; yy++) for (var xx = x0; xx <= x1; xx++) set(xx, yy, c); }
    function nearDoor(x, y) { return (Math.abs(x + 0.5 - cx) < 3.5 && (y < 6 || y > h - 5)) || (Math.abs(y + 0.5 - cy) < 3 && (x < 5 || x > w - 6)); }
    function tree(x, y) { if (!inb(x, y) || V[y * w + x] === 2 || nearDoor(x, y)) return false; for (var q = 0; q < trees.length; q++) if (Math.abs(trees[q][0] - x) < 3 && Math.abs(trees[q][1] - y) < 3) return false; set(x, y, 5); trees.push([x, y]); return true; }
    for (y = 0; y < h; y++) for (x = 0; x < w; x++) V[y * w + x] = y < 2 || y === h - 1 || x === 0 || x === w - 1 ? 6 : 0;
    if (k === 'pond') {
      var pcx = cx + (rnd() - 0.5) * 6, pcy = cy + (rnd() - 0.5) * 2, prx = 4 + rnd() * 3.5, pry = 2.6 + rnd() * 1.6;
      ell(pcx, pcy, prx, pry, 2, 1);
      if (rnd() < 0.55) box(Math.round(pcx - prx - 1), Math.round(pcy) - 0, Math.round(pcx + prx), Math.round(pcy), 3);
      for (i = 0; i < 12; i++) { var a = rnd() * PI * 2; tree(Math.round(pcx + Math.cos(a) * (prx + 2.6)), Math.round(pcy + Math.sin(a) * (pry + 2))); if (trees.length >= 4) break; }
      for (i = 0; i < 3; i++) ell(ri(3, w - 4), ri(3, h - 3), 1.6 + rnd(), 1.2 + rnd() * 0.6, 1);
    } else if (k === 'channel' || k === 'cross') {
      var hor = k === 'cross' || rnd() < 0.5, ver = k === 'cross' || !hor, b0, b1;
      if (hor) { var r0 = Math.round(cy) - 1 + ri(-2, 1); box(1, r0 - 1, w - 2, r0 + 2, 1); box(1, r0, w - 2, r0 + 1, 2); b0 = ri(4, 9); b1 = ri(w - 11, w - 6); box(b0, r0 - 1, b0 + 1, r0 + 2, 3); if (rnd() < 0.7) box(b1, r0 - 1, b1 + 1, r0 + 2, 3); }
      if (ver) { var c0 = Math.round(cx) - 1 + ri(-5, 5); box(c0 - 1, 2, c0 + 2, h - 2, 1); box(c0, 2, c0 + 1, h - 2, 2); b0 = ri(3, 6); box(c0 - 1, b0, c0 + 2, b0 + 1, 3); b1 = ri(h - 6, h - 4); if (rnd() < 0.7) box(c0 - 1, b1, c0 + 2, b1 + 1, 3); }
      if (k === 'cross') { var ix = Math.round(cx) - 2, iy = Math.round(cy) - 2; if (rnd() < 0.6) { box(ix, iy, ix + 3, iy + 2, 0); tree(ix + 1, iy + 1); } }
      for (i = 0; i < 20 && trees.length < 5; i++) tree(ri(3, w - 4), ri(3, h - 3));
    } else if (k === 'islands') {
      var n = ri(3, 5);
      for (i = 0; i < n; i++) { var ex = ri(4, w - 5), ey = ri(4, h - 4); if (nearDoor(ex, ey)) continue; ell(ex + 0.5, ey + 0.5, 2 + rnd() * 1.6, 1.5 + rnd() * 0.8, 2, 1); }
      for (i = 0; i < 20 && trees.length < 4; i++) tree(ri(3, w - 4), ri(3, h - 3));
    } else if (k === 'grove') {
      for (y = 4; y < h - 2; y += ri(3, 4)) for (x = 3 + ri(0, 2); x < w - 3; x += ri(4, 6)) { if (rnd() < 0.7) tree(x, y); else if (!nearDoor(x, y) && rnd() < 0.5) set(x, y, 4); }
      for (i = 0; i < 4; i++) ell(ri(3, w - 4), ri(3, h - 3), 1.8 + rnd() * 1.4, 1.2 + rnd() * 0.7, 1);
    } else if (k === 'roots') {
      var m = ri(4, 6);
      for (i = 0; i < m; i++) {
        var sx = ri(3, w - 4), sy = ri(3, h - 4), L = ri(3, 7), dh = rnd() < 0.5;
        for (var j = 0; j < L; j++) { var tx = sx + (dh ? j : 0), ty = sy + (dh ? 0 : j); if (!nearDoor(tx, ty) && Math.hypot(tx + 0.5 - cx, ty + 0.5 - cy) > 2.5) set(tx, ty, 4); }
      }
      for (i = 0; i < 3; i++) ell(ri(3, w - 4), ri(3, h - 3), 1.8 + rnd() * 1.2, 1.2 + rnd() * 0.6, 1);
      for (i = 0; i < 12 && trees.length < 3; i++) tree(ri(3, w - 4), ri(3, h - 3));
    } else if (k === 'walk') {      // 水の上の板の道
      box(1, 2, w - 2, h - 2, 2);
      var ix0 = ri(5, 7), iy0 = ri(4, 5), ix1 = w - 1 - ix0, iy1 = h - 1 - iy0 + 1;
      box(ix0, iy0, ix1, iy0 + 1, 3); box(ix0, iy1 - 1, ix1, iy1, 3); box(ix0, iy0, ix0 + 1, iy1, 3); box(ix1 - 1, iy0, ix1, iy1, 3);
      box(Math.round(cx) - 3, Math.round(cy) - 2, Math.round(cx) + 2, Math.round(cy) + 1, 3);
      box(Math.round(cx) - 1, iy0, Math.round(cx), iy1, 3); box(ix0, Math.round(cy) - 1, ix1, Math.round(cy), 3);
      [[2, 3], [w - 5, 3], [2, h - 5], [w - 5, h - 5]].forEach(function (q) { if (rnd() < 0.7) { box(q[0], q[1], q[0] + 2, q[1] + 2, 1); box(q[0], q[1], q[0] + 1, q[1] + 1, 0); tree(q[0], q[1]); } });
    } else if (k === 'twin') {
      var off = 6 + rnd() * 2.5;
      ell(cx - off, cy, 3 + rnd() * 1.5, 2.4 + rnd(), 2, 1); ell(cx + off, cy, 3 + rnd() * 1.5, 2.4 + rnd(), 2, 1);
      if (rnd() < 0.6) tree(Math.round(cx) - 1, Math.round(cy) - 1);
      for (i = 0; i < 14 && trees.length < 4; i++) tree(ri(3, w - 4), ri(3, h - 3));
    } else if (k === 'arena') {      // 区画の門の部屋（まん中に月の水門が開く）
      ell(cx, cy, 9, 5.4, 1); box(Math.round(cx) - 3, Math.round(cy) - 2, Math.round(cx) + 2, Math.round(cy) + 1, 0);
      [[4, 4], [w - 5, 4], [4, h - 4], [w - 5, h - 4]].forEach(function (q) { tree(q[0], q[1]); });
      [[2, 2], [w - 4, 2], [2, h - 4], [w - 4, h - 4]].forEach(function (q) { box(q[0], q[1], q[0] + 1, q[1] + 1, 2); });
    } else if (k === 'shrine') {      // 月の祠（奥の小島に祠）
      ell(cx, 5.2, 8, 3.2, 2, 1); box(Math.round(cx) - 2, 3, Math.round(cx) + 1, 5, 0); box(Math.round(cx) - 1, 6, Math.round(cx), 8, 3);
      tree(4, 9); tree(w - 5, 9); for (i = 0; i < 2; i++) ell(ri(4, w - 5), ri(10, h - 3), 1.6 + rnd(), 1.1, 1);
    } else if (k === 'calm') {      // 区画の入口・宝箱の部屋
      for (i = 0; i < 3; i++) ell(ri(3, w - 4), ri(3, h - 3), 1.8 + rnd() * 1.6, 1.2 + rnd() * 0.8, 1);
      for (i = 0; i < 16 && trees.length < 4; i++) tree(ri(3, w - 4), ri(3, h - 3));
    } else if (k === 'hub') {      // 入口の桟橋（ほのかが待つ）
      box(1, 2, w - 2, h - 2, 2); box(1, 2, 3, h - 2, 1); box(w - 4, 2, w - 2, h - 2, 1); box(1, 2, 2, h - 2, 0); box(w - 3, 2, w - 2, h - 2, 0);
      box(Math.round(cx) - 1, 2, Math.round(cx), h - 2, 3); box(6, 9, Math.round(cx) - 1, 12, 3);
      tree(1, 4); tree(w - 2, 6); tree(2, h - 3); tree(w - 3, h - 4); set(5, 4, 5); trees.push([5, 4]); set(w - 7, 12, 5); trees.push([w - 7, 12]);
    } else if (k === 'boss') {      // 最奥・月の泉
      ell(cx, cy - 1, 14, 8.6, 1); box(Math.round(cx) - 9, Math.round(cy) - 5, Math.round(cx) + 8, Math.round(cy) + 3, 0);
      [[2, 2], [w - 6, 2], [2, h - 6], [w - 6, h - 6]].forEach(function (q) { box(q[0], q[1], q[0] + 3, q[1] + 3, 2); });
      [[4, 8], [w - 5, 8], [5, h - 9], [w - 6, h - 9]].forEach(function (q) { tree(q[0], q[1]); });
      box(Math.round(cx) - 1, h - 6, Math.round(cx), h - 2, 3);
    }
    // 戸口
    var dn = Math.round(cx) - 1, dm = Math.round(cy) - 1;
    function door(xs, ys) { for (var q = 0; q < xs.length; q++) V[ys[q] * w + xs[q]] = 7; }
    function clr(x0, y0, x1, y1) { for (var yy = y0; yy <= y1; yy++) for (var xx = x0; xx <= x1; xx++) if (inb(xx, yy)) { var v = V[yy * w + xx]; if (v === 2) V[yy * w + xx] = 3; else if (SOLID[v]) V[yy * w + xx] = 0; } }
    if (D.n) { door([dn, dn + 1, dn, dn + 1], [0, 0, 1, 1]); clr(dn - 1, 2, dn + 2, 4); }
    if (D.s) { door([dn, dn + 1], [h - 1, h - 1]); clr(dn - 1, h - 4, dn + 2, h - 2); }
    if (D.w) { door([0, 0], [dm, dm + 1]); clr(1, dm - 1, 3, dm + 2); }
    if (D.e) { door([w - 1, w - 1], [dm, dm + 1]); clr(w - 4, dm - 1, w - 2, dm + 2); }
    // まん中から歩いて行けるように（行けない戸口は、まっすぐ板の道を通す）
    var anchor = -1, best = 1e9;
    for (y = 2; y < h - 1; y++) for (x = 1; x < w - 1; x++) { if (!WALK[V[y * w + x]]) continue; var dd = Math.hypot(x + 0.5 - cx, y + 0.5 - cy); if (dd < best) { best = dd; anchor = y * w + x; } }
    if (anchor < 0) { anchor = Math.round(cy) * w + Math.round(cx); V[anchor] = 0; }
    var reach = flood(V, w, h, anchor), ax = anchor % w, ay = (anchor / w) | 0;
    function carve(x0, y0) {
      var xx = x0, yy = y0, guard = 0;
      while ((xx !== ax || yy !== ay) && guard++ < 200) {
        if (xx !== ax && (yy === ay || guard % 2)) xx += xx < ax ? 1 : -1; else if (yy !== ay) yy += yy < ay ? 1 : -1;
        if (!inb(xx, yy)) continue; var v = V[yy * w + xx]; if (v === 2) V[yy * w + xx] = 3; else if (SOLID[v]) V[yy * w + xx] = 0;
      }
    }
    var ends = []; if (D.n) ends.push([dn, 2]); if (D.s) ends.push([dn, h - 2]); if (D.w) ends.push([1, dm]); if (D.e) ends.push([w - 2, dm]);
    ends.forEach(function (q) { if (!reach[q[1] * w + q[0]]) { carve(q[0], q[1]); carve(q[0] + (q[1] === dm ? 0 : 1), q[1] + (q[1] === dm ? 1 : 0)); } });
    reach = flood(V, w, h, anchor);
    trees = trees.filter(function (q) { return V[q[1] * w + q[0]] === 5; });
    return { w: w, h: h, V: V, reach: reach, anchor: anchor, trees: trees, seed: o.seed || 1, kind: k };
  }
  function flood(V, w, h, a) {
    var r = new Uint8Array(w * h), q = [a], i, x, y, k, nx, ny, j; r[a] = 1;
    while (q.length) { i = q.pop(); x = i % w; y = (i / w) | 0; for (k = 0; k < 4; k++) { nx = x + [1, -1, 0, 0][k]; ny = y + [0, 0, 1, -1][k]; if (nx < 0 || ny < 0 || nx >= w || ny >= h) continue; j = ny * w + nx; if (!r[j] && WALK[V[j]]) { r[j] = 1; q.push(j); } } }
    return r;
  }
  function pickKind(rnd, zone) { var W2 = WEIGHT[zone], s = 0, i, r; for (i = 0; i < W2.length; i++) s += W2[i]; r = rnd() * s; for (i = 0; i < W2.length; i++) { r -= W2[i]; if (r < 0) return KINDS[i]; } return KINDS[0]; }

  // ================================================================ 区画の迷路（5x4 のます目に部屋をつなぐ）
  // 返すもの: { gw, gh, rooms: [{ id, gx, gy, type, doors, dist }], start, gate }。type: start / battle / gate / shrine / chest / device
  function maze(rnd, zone) {
    var GW = 5, GH = 4, want = [7, 8, 9][zone], cells = {}, L = [], i, tries = 0;
    function key(x, y) { return x + ',' + y; }
    function add(x, y) { var r = { id: L.length, gx: x, gy: y, type: 'battle', doors: { n: false, s: false, w: false, e: false }, dist: 0 }; cells[key(x, y)] = r; L.push(r); return r; }
    function nb(x, y) { var n = 0; if (cells[key(x + 1, y)]) n++; if (cells[key(x - 1, y)]) n++; if (cells[key(x, y + 1)]) n++; if (cells[key(x, y - 1)]) n++; return n; }
    function link(a, b) { if (b.gx > a.gx) { a.doors.e = b.doors.w = true; } else if (b.gx < a.gx) { a.doors.w = b.doors.e = true; } else if (b.gy > a.gy) { a.doors.s = b.doors.n = true; } else { a.doors.n = b.doors.s = true; } }
    var st = add(2, GH - 1); st.type = 'start';
    while (L.length < want && tries++ < 4000) {
      var a = L[Math.floor(rnd() * L.length)], d = Math.floor(rnd() * 4), nx = a.gx + [1, -1, 0, 0][d], ny = a.gy + [0, 0, 1, -1][d];
      if (nx < 0 || ny < 0 || nx >= GW || ny >= GH || cells[key(nx, ny)]) continue;
      if (nb(nx, ny) > 1 && rnd() < 0.85) continue;
      if (a === st && d === 2) continue;
      link(a, add(nx, ny));
    }
    // 輪を 1 つ（あれば）
    for (i = 0; i < L.length; i++) { var p = L[i], q2 = cells[key(p.gx + 1, p.gy)]; if (q2 && !p.doors.e && rnd() < 0.25) { link(p, q2); break; } }
    // 入口からの部屋の数
    var Q = [st], seen = {}; seen[st.id] = 1;
    while (Q.length) { var c = Q.shift(); [[1, 0, 'e'], [-1, 0, 'w'], [0, 1, 's'], [0, -1, 'n']].forEach(function (v) { var o = cells[key(c.gx + v[0], c.gy + v[1])]; if (o && c.doors[v[2]] && !seen[o.id]) { seen[o.id] = 1; o.dist = c.dist + 1; Q.push(o); } }); }
    var dead = L.filter(function (r) { return r !== st && ['n', 's', 'w', 'e'].filter(function (k) { return r.doors[k]; }).length === 1; }).sort(function (a2, b2) { return b2.dist - a2.dist; });
    var gate = dead[0] || L.slice().sort(function (a2, b2) { return b2.dist - a2.dist; })[0]; gate.type = 'gate';
    var rest = dead.filter(function (r) { return r !== gate; });
    if (rest.length) rest.shift().type = 'shrine';
    else { var cand = L.filter(function (r) { return r.type === 'battle' && r.dist >= 2; }); if (cand.length) cand[0].type = 'shrine'; }
    if (zone > 0 || rnd() < 0.6) { var c2 = rest.length ? rest.shift() : L.filter(function (r) { return r.type === 'battle' && r.dist >= 1; })[0]; if (c2) c2.type = 'chest'; }
    if (zone > 0) { var bs = L.filter(function (r) { return r.type === 'battle' && r.dist >= 2; }); if (bs.length) bs[Math.floor(rnd() * bs.length)].type = 'device'; }
    return { gw: GW, gh: GH, rooms: L, start: st, gate: gate, cells: cells, key: key };
  }

  // ================================================================ 部屋の絵（下の層 1 枚と、上の層の葉）
  var canopyC = {};
  function canopy(zi, n) {
    var k = zi + ':' + n; if (canopyC[k]) return canopyC[k];
    var C = PAL[zi], c = R.mk(48, 38), P = R.painter(c.getContext('2d')), i, a, rr;
    P.ox = 24; P.oy = 20;
    for (i = 0; i < 9; i++) { a = i / 9 * PI * 2 + n; rr = 6 + hash(i * 13 + n * 7) * 4; P.disc(Math.cos(a) * 13, Math.sin(a) * 9, rr, C.lf); }
    P.disc(0, 0, 13, C.lf);
    for (i = 0; i < 8; i++) { a = i / 8 * PI * 2 + n * 2; P.disc(Math.cos(a) * 9 - 1, Math.sin(a) * 6 - 2, 5 + hash(i * 5 + n) * 2, C.lfM); }
    for (i = 0; i < 6; i++) { a = PI * (1.05 + i * 0.13); P.disc(Math.cos(a) * 8, Math.sin(a) * 6 - 1, 2.5 + hash(i + n * 3) * 1.5, C.lfL); }
    for (i = 0; i < 26; i++) P.px(Math.round((hash(i * 31 + n) - 0.5) * 34), Math.round((hash(i * 17 + n * 5) - 0.6) * 22), i % 3 ? C.lfL : C.moon);
    return (canopyC[k] = R.outline(c, '#081008'));
  }
  function paint(room, zi) {
    var w = room.w, h = room.h, V = room.V, C = PAL[zi], c = R.mk(w * T, h * T), g = c.getContext('2d'), P = R.painter(g), x, y, v, X, Y, i, s = room.seed || 1, over = [];
    function hs(n) { return hash(n * 7 + s * 131); }
    function at(x, y) { return x < 0 || y < 0 || x >= w || y >= h ? 6 : V[y * w + x]; }
    function wet(v) { return v === 1 || v === 2; }
    function boardish(v) { return v === 3 || v === 7; }
    // 1) 下地
    for (y = 0; y < h; y++) for (x = 0; x < w; x++) {
      v = at(x, y); X = x * T; Y = y * T;
      var base = v === 2 ? C.deep : v === 1 ? C.sh : v === 6 ? C.wall : C.mud;
      if (v === 3 || v === 4 || v === 5 || v === 7) base = wet(at(x - 1, y)) || wet(at(x + 1, y)) || wet(at(x, y - 1)) || wet(at(x, y + 1)) ? (at(x - 1, y) === 2 || at(x + 1, y) === 2 || at(x, y - 1) === 2 || at(x, y + 1) === 2 ? C.deep : C.sh) : C.mud;
      P.rect(X, Y, T, T, base);
    }
    // 2) 水ぎわ・泥・水の模様
    for (y = 0; y < h; y++) for (x = 0; x < w; x++) {
      v = at(x, y); X = x * T; Y = y * T;
      if (v === 0) {
        for (i = 0; i < 7; i++) P.px(X + (hs(x * 97 + y * 13 + i) * 16 | 0), Y + (hs(x * 31 + y * 71 + i * 5) * 16 | 0), i % 2 ? C.mudL : C.mudD);
        if (hs(x * 3 + y * 5) < 0.12) { P.rect(X + 6, Y + 8, 3, 2, C.mudD); P.px(X + 6, Y + 7, C.mudL); }      // カニの穴
        if (hs(x * 11 + y * 3) < 0.07) P.px(X + 9, Y + 4, '#a89040');      // 落ち葉
        if (wet(at(x, y - 1))) P.rect(X, Y, T, 1, C.shL);
        if (wet(at(x, y + 1))) P.rect(X, Y + T - 2, T, 2, C.mudD);
      } else if (v === 1) {
        for (i = 0; i < 3; i++) { var lx = X + (hs(x * 13 + y * 7 + i) * 12 | 0), ly = Y + 2 + i * 5; P.rect(lx, ly, 3 + (hs(i + x) * 4 | 0), 1, C.shL); }
        if (hs(x * 5 + y * 9) < 0.3) P.px(X + (hs(x + y * 3) * 15 | 0), Y + (hs(x * 2 + y) * 15 | 0), C.mud);
        if (at(x, y - 1) === 0) P.rect(X, Y, T, 1, C.mudL);
      } else if (v === 2) {
        for (i = 0; i < 2; i++) P.rect(X + (hs(x * 17 + y * 3 + i) * 10 | 0), Y + 3 + i * 7, 4, 1, C.deepL);
        if (!wet(at(x, y - 1)) && at(x, y - 1) !== 6 && !boardish(at(x, y - 1))) { P.rect(X, Y, T, 2, C.mudD); P.rect(X, Y + 2, T, 1, C.sh); }
        else if (at(x, y - 1) === 1) P.rect(X, Y, T, 1, C.sh);
      }
    }
    // 3) 板の道
    for (y = 0; y < h; y++) for (x = 0; x < w; x++) {
      v = at(x, y); if (!boardish(v)) continue; X = x * T; Y = y * T;
      var hor = (boardish(at(x - 1, y)) || boardish(at(x + 1, y))) && !(boardish(at(x, y - 1)) && boardish(at(x, y + 1)) && !boardish(at(x - 1, y)));
      var L0 = boardish(at(x - 1, y)) || at(x - 1, y) === 6 ? 0 : 1, R0 = boardish(at(x + 1, y)) || at(x + 1, y) === 6 ? 0 : 1, U0 = boardish(at(x, y - 1)) || at(x, y - 1) === 6 ? 0 : 1, D0 = boardish(at(x, y + 1)) || at(x, y + 1) === 6 ? 0 : 1;
      P.rect(X + L0, Y + U0, T - L0 - R0, T - U0 - D0, C.plD);
      if (hor) { for (i = 0; i < 4; i++) { P.rect(X + i * 4 + (i ? 0 : L0), Y + U0 + 1, 3 - (i ? 0 : L0), T - U0 - D0 - 2, C.pl); P.rect(X + i * 4 + (i ? 0 : L0), Y + U0 + 1, 3 - (i ? 0 : L0), 1, C.plL); if (hs(x * 9 + y + i) < 0.3) P.px(X + i * 4 + 1, Y + 7, C.plD); } }
      else { for (i = 0; i < 4; i++) { P.rect(X + L0 + 1, Y + i * 4 + (i ? 0 : U0), T - L0 - R0 - 2, 3 - (i ? 0 : U0), C.pl); P.rect(X + L0 + 1, Y + i * 4 + (i ? 0 : U0), T - L0 - R0 - 2, 1, C.plL); } }
      if (L0 && wet(at(x - 1, y))) { P.rect(X, Y + 2, 2, 3, C.rt); P.rect(X, Y + 11, 2, 3, C.rt); }
      if (R0 && wet(at(x + 1, y))) { P.rect(X + T - 2, Y + 2, 2, 3, C.rt); P.rect(X + T - 2, Y + 11, 2, 3, C.rt); }
      if (D0 && wet(at(x, y + 1))) P.rect(X, Y + T - 1, T, 1, 'rgba(0,0,0,0.35)');
    }
    // 4) 根・木の幹・外の壁
    function arch(fx, fy, tx, ty, lift, c1, c2) {      // 支柱根のアーチ（足 fx,fy から幹 tx,ty へ、上にふくらむ）
      for (var q = 0; q <= 14; q++) { var u = q / 14, px = fx + (tx - fx) * u, py = fy + (ty - fy) * u - Math.sin(u * PI) * lift; P.rect(px - 1, py - 1, 2, 2, c1); if (c2 && q % 2) P.px(px - 1, py - 1, c2); }
    }
    for (y = 0; y < h; y++) for (x = 0; x < w; x++) {
      v = at(x, y); X = x * T; Y = y * T;
      if (v === 4) {
        for (i = 0; i < 4; i++) arch(X + 1 + i * 4 + (hs(x + y * 7 + i) * 2 | 0), Y + 15, X + 8 + (hs(i * 3 + x) - 0.5) * 6, Y - 2, 4 + hs(i + y) * 4, C.rt, C.rtM);
        P.disc(X + 8, Y - 1, 4.5, C.lf); P.disc(X + 7, Y - 2, 3, C.lfM); P.px(X + 6, Y - 4, C.lfL); P.px(X + 9, Y - 3, C.lfL);
      } else if (v === 5) {
        for (i = 0; i < 7; i++) { var a = i / 7 * PI * 2 + hs(x * 3 + y); arch(X + 8 + Math.cos(a) * 12, Y + 11 + Math.sin(a) * 5, X + 8 + Math.cos(a) * 2, Y + 2, 5, C.rt, C.rtM); }
        P.rect(X + 5, Y - 8, 6, 14, C.rt); P.rect(X + 6, Y - 8, 2, 14, C.rtM); P.px(X + 6, Y - 6, C.rtL); P.px(X + 6, Y - 1, C.rtL);
        for (i = 0; i < 8; i++) { var px2 = X + 8 + (hs(i * 7 + x) - 0.5) * 30, py2 = Y + 8 + (hs(i * 3 + y) - 0.5) * 22, tv = at(px2 >> 4, py2 >> 4); if (tv === 0 || tv === 1) { P.rect(px2, py2 - 3, 1, 3, C.rtM); P.px(px2, py2 - 3, C.rtL); } }      // 呼吸根
        over.push({ img: canopy(zi, (x * 7 + y * 3) % 4), x: X + 8 - 24, y: Y - 34, r: [X - 18, Y - 30, 52, 34] });
      }
    }
    for (y = 0; y < h; y++) for (x = 0; x < w; x++) {
      if (at(x, y) !== 6) continue; X = x * T; Y = y * T;
      for (i = 0; i < 2; i++) P.disc(X + (hs(x * 5 + y * 3 + i) * 16 | 0), Y + (hs(x * 7 + y * 11 + i) * 16 | 0), 5 + hs(x + y + i) * 3, i ? C.lfM : C.lf);
      if (hs(x * 13 + y) < 0.5) P.px(X + (hs(x + 1) * 15 | 0), Y + (hs(y + 2) * 15 | 0), C.lfL);
      var inner = (at(x, y + 1) !== 6 && y + 1 < h) || (at(x + 1, y) !== 6 && x + 1 < w) || (at(x - 1, y) !== 6 && x > 0) || (at(x, y - 1) !== 6 && y > 0);
      if (inner && (y === 1 || y === h - 1 || x === 0 || x === w - 1)) for (i = 0; i < 2; i++) arch(X + 2 + i * 8, Y + 15, X + 6 + i * 5, Y + 2, 3, C.rt, C.rtM);
    }
    // 上の層: 上の壁から垂れる葉（奥行きの感じ）
    var top = R.mk(w * T, 18), PT = R.painter(top.getContext('2d'));
    for (x = 0; x < w * T; x += 5) { var hh = 4 + hash(x * 3 + s) * 9; PT.disc(x, 2, 4 + hash(x + s) * 3, C.lf); PT.rect(x, 2, 2, hh, C.lfM); if (hash(x * 7 + s) < 0.4) PT.px(x + 1, hh + 1, C.lfL); }
    over.push({ img: top, x: 0, y: 2 * T - 12, r: null, top: true });
    // 光る水（夜光虫）と、水のマス（動く模様用）
    var waters = [];
    for (i = 0; i < w * h; i++) if (V[i] === 2 || V[i] === 1) waters.push(i);
    return { lo: c, over: over, waters: waters };
  }

  // ================================================================ 敵・仕かけの絵
  var ART = null;
  function art() {
    if (ART) return ART;
    var A = {};
    function mk(w, h, ox, oy, f) { var c = R.mk(w, h), P = R.painter(c.getContext('2d')); P.ox = ox; P.oy = oy; f(P); return R.outline(c, '#0c0814'); }
    // カニ機兵（横へ走る・赤い装甲）。0,1 = 歩き / 2 = 突進
    A.crab = [0, 1, 2].map(function (f) {
      return mk(34, 24, 17, 19, function (P) {
        var lg = f === 1 ? 1 : 0;
        for (var i = 0; i < 3; i++) { var sx = 5 + i * 2.6, ph = (i + lg) % 2 ? 1 : -1; P.line(-sx, -5, -sx - 5, -1 + ph, 1, '#5a2a2a'); P.line(-sx - 5, -1 + ph, -sx - 6, 2, 1, '#3a1a1a'); P.line(sx, -5, sx + 5, -1 - ph, 1, '#5a2a2a'); P.line(sx + 5, -1 - ph, sx + 6, 2, 1, '#3a1a1a'); }
        var up = f === 2 ? -3 : 0;
        P.ell(-12, -9 + up, 4.5, 3.5, '#9a3a32'); P.ell(-13, -10 + up, 3, 2, '#d0604a'); P.rect(-17, -12 + up, 3, 2, '#e8e0d8'); P.rect(-17, -8 + up, 3, 1, '#e8e0d8');
        P.ell(12, -9 + up, 4.5, 3.5, '#9a3a32'); P.ell(11, -10 + up, 3, 2, '#d0604a'); P.rect(14, -12 + up, 3, 2, '#e8e0d8'); P.rect(14, -8 + up, 3, 1, '#e8e0d8');
        P.ell(0, -6, 9, 5, '#7a2e2a'); P.ell(-1, -7, 8, 4, '#b04a3a'); P.ell(-3, -8, 4, 2, '#e07a5a'); P.rect(-8, -5, 16, 1, '#4a4a5a'); P.rect(-6, -4, 12, 1, '#2a2a34');
        P.rect(-4, -14, 1, 4, '#4a4a5a'); P.rect(3, -14, 1, 4, '#4a4a5a'); P.disc(-4, -15, 1.6, '#ff3048'); P.disc(3, -15, 1.6, '#ff3048'); P.px(-4, -16, '#ffd0d8'); P.px(3, -16, '#ffd0d8');
      });
    });
    // ハゼ型の地雷（ぴょんぴょん跳ねてくる）。0 = ふつう / 1 = 跳ぶ
    A.mine = [0, 1].map(function (f) {
      return mk(18, 14, 9, 11, function (P) {
        var sq = f ? -1 : 0;
        P.ell(0, -3 + sq, 6, 3 - sq * 0.5, '#4e5e50'); P.ell(-1, -4 + sq, 4, 2, '#7a8a6e'); P.rect(-6, -1 + sq, 12, 1, '#2e3a30');
        P.rect(-1, -8 + sq, 3, 2, '#5a6a5a'); P.rect(-7, -5 + sq, 2, 3, '#3e4a40'); P.rect(5, -5 + sq, 3, 2, '#3e4a40');
        P.disc(3, -5 + sq, 1.6, '#ffd36a'); P.px(3, -6 + sq, '#ffffff');
      });
    });
    // 水砲台（半分水につかった筒）
    A.tur = mk(22, 24, 11, 18, function (P) {
      P.ell(0, 0, 8, 3, '#2a2a38'); P.rect(-6, -10, 12, 10, '#5a5a6e'); P.rect(-6, -10, 3, 10, '#7a7a90'); P.rect(-6, -3, 12, 1, '#3a3a48');
      P.ell(0, -11, 6, 3, '#6a6a80'); P.ell(-1, -12, 4, 2, '#9a9ab0'); P.rect(-1, -17, 3, 6, '#3a3a48'); P.rect(-1, -17, 3, 1, '#9a9ab0');
      P.disc(3, -6, 1.6, '#ff8a3a'); P.px(3, -7, '#ffe0a0');
    });
    // 吸光ドローン（黒い球。輪はゲームの側で回して描く）
    A.abs = mk(18, 18, 9, 9, function (P) { P.disc(0, 0, 6, '#22163a'); P.disc(-1, -1, 4.6, '#3a2860'); P.disc(0, 0, 2.6, '#9a7aff'); P.disc(0, 0, 1.2, '#ffffff'); P.px(-3, -4, '#8a78c0'); });
    // 吸光装置（水に沈めた杭）。0 = 動いている / 1 = こわれた
    A.dev = [0, 1].map(function (br) {
      return mk(26, 46, 13, 40, function (P) {
        P.ell(0, 0, 11, 4, '#1a1a26'); P.rect(-6, -32, 12, 32, br ? '#2a2a30' : '#30303e'); P.rect(-6, -32, 3, 32, br ? '#3a3a40' : '#4e4e62');
        P.rect(-9, -12, 3, 6, '#3a3a48'); P.rect(6, -18, 3, 6, '#3a3a48'); P.rect(-11, -8, 3, 8, '#2a2a34'); P.rect(8, -14, 3, 14, '#2a2a34');
        P.rect(-2, -28, 4, 18, br ? '#1a1a22' : '#5ac8ff'); if (!br) { P.rect(-1, -27, 1, 16, '#d8f6ff'); P.rect(-7, -35, 14, 4, '#4a4a5c'); P.px(0, -36, '#ff3048'); }
        else { P.line(-2, -26, 2, -20, 1, '#5a5a66'); P.line(1, -18, -2, -12, 1, '#5a5a66'); P.rect(-7, -33, 6, 2, '#3a3a44'); P.rect(2, -34, 5, 3, '#3a3a44'); }
      });
    });
    // 月の祠。0 = まだ / 1 = 使った
    A.shrine = [0, 1].map(function (used) {
      return mk(26, 30, 13, 26, function (P) {
        P.rect(-10, -4, 20, 4, '#5a5a66'); P.rect(-10, -4, 20, 1, '#8a8a96'); P.rect(-7, -18, 14, 14, '#6a6a76'); P.rect(-7, -18, 3, 14, '#8a8a98');
        P.rect(-10, -22, 20, 4, '#3e3e4a'); P.rect(-12, -20, 24, 2, '#4e4e5c'); P.rect(-10, -22, 20, 1, '#7a7a88');
        P.disc(0, -11, 4, used ? '#4a4a58' : '#bfe4ff'); if (!used) { P.disc(1, -12, 3, '#6a6a76'); P.px(-2, -13, '#ffffff'); }
        P.rect(-3, -4, 6, 1, '#3a3a44');
      });
    });
    // 宝箱（名瀬と同じ形）
    function chest(c1, c2, c3, open) {
      return mk(16, 15, 1, 1, function (P) {
        if (open) { P.rect(1, 0, 12, 4, c3); P.rect(2, 1, 10, 2, c2); P.rect(1, 5, 12, 8, c2); P.rect(2, 5, 10, 3, '#1c0e06'); P.rect(1, 9, 12, 1, c3); }
        else { P.rect(1, 2, 12, 11, c2); P.rect(1, 2, 12, 4, c1); P.rect(1, 6, 12, 1, c3); P.rect(6, 5, 2, 4, '#fff0a0'); P.rect(1, 2, 12, 1, '#ffffff'); }
        P.rect(0, open ? 5 : 2, 1, open ? 8 : 11, '#2a1408'); P.rect(13, open ? 5 : 2, 1, open ? 8 : 11, '#2a1408'); P.rect(1, 12, 12, 1, '#2a1408');
      });
    }
    A.chest = [chest('#9ad8ff', '#4a88c8', '#24487a', false), chest('#9ad8ff', '#4a88c8', '#24487a', true)];
    // 月のしずく（4 コマで光がまわる）
    A.drop = [0, 1, 2, 3].map(function (f) {
      return mk(10, 12, 5, 10, function (P) {
        P.disc(0, -3, 3, '#5ac8ff'); P.rect(-1, -8, 2, 3, '#5ac8ff'); P.px(0, -9, '#5ac8ff'); P.disc(0, -3, 2, '#bfeaff');
        P.px(f % 2 ? 1 : -1, -4 - (f >> 1), '#ffffff');
      });
    });
    // 入口の桟橋: ちょうちん・小舟
    A.lantern = mk(10, 18, 5, 16, function (P) { P.rect(-1, -6, 2, 6, '#3a2a1a'); P.rect(-3, -14, 6, 8, '#ffb04a'); P.rect(-3, -14, 6, 1, '#5a3a1a'); P.rect(-3, -7, 6, 1, '#5a3a1a'); P.rect(-2, -13, 2, 5, '#ffe0a0'); });
    A.canoe = mk(40, 12, 20, 8, function (P) { P.ell(0, 0, 17, 3, '#5a3a22'); P.ell(0, -1, 15, 2, '#8a5a34'); P.rect(-12, -1, 24, 1, '#3a2414'); P.rect(-2, -2, 4, 1, '#c89a5a'); });
    return (ART = A);
  }

  R.RogueMap = { T: T, WALK: WALK, SOLID: SOLID, ZONES: ZONES, PAL: PAL, gen: gen, maze: maze, paint: paint, pickKind: pickKind, art: art, hash: hash, flood: flood };
})();

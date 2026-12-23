// 志布志「紅い月へ」: 通れる道（コース）と、障害物の並び。画面なしで動く
//   先に「通れる道」の点 S.lane [{ z, x, y, k, d }] を決めて、そのまわりに M.ROW の並びを置く。道の上は、いつでも通れる
//   S.course([{ a, b, gap, k: [並び…], th, e, ring（輪が付く割合）, rq（輪の決まり）, at（道の場所を決める） }]) … 道のり S.adv が a〜b の所へ、gap ずつ（船の先へ、少しずつ置く）
//   S.lay(z0, z1, gap, [並び…], { th, e, ring })        … 世界の z0〜z1 へ、いま全部置く
(function (root) {
  'use strict';
  var M = root.MOON, clamp = M.clamp, PI = Math.PI, DT = 1 / 60, AHEAD = 820, WING = 4.3, BODY = 1.3;

  // 立体の名前 → もとの大きさの半分 [横, 縦, 奥ゆき]。置くときの大きさに合わせて、のびちぢみさせる（moon_dodge_mesh.js の形と同じにする）
  M.PIECE = { oLeg: [1.7, 34, 1.7], oBoom: [34, 1.5, 1.5], oStack: [6, 30, 6], oCont: [6, 2.7, 2.7], oCable: [0.3, 34, 0.3], oStone: [3.4, 34, 3.4], oTower: [3, 34, 3], oIce: [2.6, 34, 2.6], oSlab: [10, 10, 1.6], oRockWall: [10, 10, 5], oArm: [8, 1.2, 1.1], oDrill: [8, 1.3, 1.3], oIceArm: [8, 1.1, 0.8], oFan: [7, 2.6, 0.7], oPress: [10, 10, 4], oWreck1: [8, 5, 1.2], oWreck2: [12, 3.4, 1.4], pil: [3, 27, 3], beam: [28, 2.2, 2.5] };
  // 輪: 内がわの半径・外がわの半径・奥ゆき
  M.HOOP = { oHoop: [9, 12.6, 2], oArch: [9.4, 14.6, 4], oIceHoop: [9, 12.4, 1.8], oRib: [10, 13, 1.6] };
  // 場所ごとの部品（fr = わくを付ける）
  var TH = M.THEME = {
    port: { post: 'oLeg', bar: 'oBoom', tower: 'oStack', slab: 'oSlab', hoop: 'oHoop', arm: 'oArm', fan: 'oFan', rock: 'rock', d: 8 },
    sea: { post: 'oStone', bar: 'oBoom', tower: 'oStone', slab: 'oRockWall', hoop: 'oArch', arm: 'oArm', fan: 'oFan', rock: 'rock', d: 8 },
    navy: { fr: 1, post: 'oLeg', bar: 'oBoom', tower: 'oTower', slab: 'oSlab', hoop: 'oHoop', arm: 'oArm', fan: 'oFan', rock: 'rock', d: 9 },
    hold: { fr: 1, post: 'oLeg', bar: 'oBoom', tower: 'oStack', slab: 'oSlab', hoop: 'oRib', arm: 'oArm', fan: 'oFan', rock: 'rock', d: 9 },
    stone: { post: 'oStone', bar: 'oBoom', tower: 'oStone', slab: 'oRockWall', hoop: 'oArch', arm: 'oDrill', fan: 'oFan', rock: 'rock', d: 9 },
    ice: { post: 'oIce', bar: 'oIce', tower: 'oIce', slab: 'oRockWall', hoop: 'oIceHoop', arm: 'oIceArm', fan: 'oIceArm', rock: 'ice', d: 9 },
    moon: { post: 'oTower', bar: 'oBoom', tower: 'oTower', slab: 'oRockWall', hoop: 'oArch', arm: 'oArm', fan: 'oFan', rock: 'rock', d: 9 },
    fort: { post: 'pil', bar: 'beam', tower: 'oTower', slab: 'oSlab', hoop: 'oHoop', arm: 'oArm', fan: 'oFan', rock: 'rock', d: 10 }
  };

  // ---- 部品を置く
  function put(S, r, m, x, y, hx, hy, o) {
    var b = M.PIECE[m], q = { k: 'o', mesh: m, x: x, y: y, z: r.z, hx: hx, hy: hy, hz: b[2], d: r.T.d }, a; for (a in o || {}) q[a] = o[a]; if (q.oz) q.z += q.oz; q.sc = [hx / b[0], hy / b[1], q.hz / b[2]]; return S.box(q);
  }
  function post(S, r, x, o) { var m = r.T.post, w = M.PIECE[m][0]; return put(S, r, m, x, (r.Y0 + r.Y1) / 2, w, 34, o); }
  function bar(S, r, y, o) { var m = r.T.bar, b = M.PIECE[m]; return b[0] < b[1] ? put(S, r, m, 0, y, b[0], 34, Object.assign({ rl: PI / 2, swap: 1 }, o)) : put(S, r, m, 0, y, Math.max(28, r.X + 8), b[1], o); }      // 氷の柱は、横にたおして使う
  function barH(r) { var b = M.PIECE[r.T.bar]; return Math.min(b[0], b[1]); }
  function slab(S, r, x0, x1, y0, y1, o) { return x1 - x0 < 1 || y1 - y0 < 1 ? null : put(S, r, r.T.slab, (x0 + x1) / 2, (y0 + y1) / 2, (x1 - x0) / 2, (y1 - y0) / 2, o); }
  function stone(S, r, x, y, R, o) { return S.rock(Object.assign({ k: r.T.rock, x: x, y: y, z: r.z, r: R, d: r.T.d, hp: R < 4.4 ? 8 : 0, wx: S.rnd.r(-0.8, 0.8), wy: S.rnd.r(-0.8, 0.8) }, o)); }
  function each(S, r, f) { [-1, 1].forEach(f); }

  // ================================================================ 並び。r = { z, x, y（通れる所）, px, py（1 つ前の所）, w, h（すき間の半分）, X, Y0, Y1（ふさぐ広さ）, T, o }
  //   ax = 道がずれる向き（x・y・b = 両方・a = 自由）、dep = 奥ゆき
  var ROW = M.ROW = {}, R;
  function def(name, ax, dep, f) { f.ax = ax; f.dep = dep; ROW[name] = f; }
  // わく: 船の届かない外がわに立つ、かざりの柱とはり（f = 1 上下、2 左右、3 両方）
  function frame(S, r, f) { if (!r.T.fr) return; var X = r.X + 5; if (f & 1) [r.Y0 - 3.5, r.Y1 + 3.5].forEach(function (y) { put(S, r, 'oBoom', 0, y, X + 1.7, 1.5, { oz: 4.4 }); }); if (f & 2) [-X, X].forEach(function (x) { put(S, r, 'oLeg', x, (r.Y0 + r.Y1) / 2, 1.7, (r.Y1 - r.Y0) / 2 + 5, { oz: 1 }); }); }
  // たての柱: すき間が 1 つ
  def('posts', 'x', 7, function (S, r) { var hw = M.PIECE[r.T.post][0], xs = [], rnd = S.rnd; each(S, r, function (s) { var x = r.x + s * (r.w + hw + rnd.r(0, 1.6)); while (Math.abs(x) < r.X + 4) { xs.push(x); x += s * rnd.r(9, 14); } }); if (Math.abs(r.px - r.x) > r.w + hw && !xs.some(function (x) { return Math.abs(x - r.px) < 3.6; })) xs.push(r.px); xs.forEach(function (x) { post(S, r, x, { oz: rnd.r(-4, 4) }); }); frame(S, r, 1); });
  // 横のはり
  def('bars', 'y', 4, function (S, r) { var hh = barH(r), rnd = S.rnd, ys = []; each(S, r, function (s) { var y = r.y + s * (r.h + hh + rnd.r(0, 0.8)); while (y > r.Y0 - 3 && y < r.Y1 + 3) { ys.push(y); y += s * rnd.r(6.5, 9); } }); ys.forEach(function (y) { bar(S, r, y); }); frame(S, r, 2); });
  // 十字: 4 つのうちの 1 つだけが、道
  def('cross', 'b', 5, function (S, r) { var hw = M.PIECE[r.T.post][0], hh = barH(r); post(S, r, r.x + M.sgn(r.px - r.x) * (r.w + hw + S.rnd.r(0, 1)), { oz: -2 }); bar(S, r, r.y + M.sgn(r.py - r.y) * (r.h + hh + S.rnd.r(0, 0.8)), { oz: 2 }); frame(S, r, 3); });
  // 高さのちがう塔: 低い所の上を通る
  def('towers', 'a', 8, function (S, r) { var m = r.T.tower, tw = M.PIECE[m][0], rnd = S.rnd; function at(x, top) { put(S, r, m, x, top - 34, tw, 34, { oz: rnd.r(-5, 5) }); } at(r.x, r.y - r.h - rnd.r(0, 2)); each(S, r, function (s) { for (var x = r.x + s * (r.w + 0.3 + tw); Math.abs(x) < r.X + tw; x += s * (tw * 2 + rnd.r(0.8, 3))) at(x, Math.max(r.y, r.py) + rnd.r(1.5, 13)); }); });
  // つり下がる物: 高い所の下を通る
  def('hang', 'a', 6, function (S, r) { var rnd = S.rnd; function at(x, lo, n, sw) { var oz = rnd.r(-3, 3), ph = rnd.r(0, 6), j; for (j = 0; j < n; j++) hung(S, r, 'oCont', x, lo + 2.7 + j * 6.1, 6, 2.7, sw, ph, oz, rnd.i(4)); hung(S, r, 'oCable', x, lo + n * 6.1 - 0.7 + 34, 0.3, 34, sw, ph, oz, 0); } at(r.x, r.y + r.h + rnd.r(0.2, 2), 1, 0); each(S, r, function (s) { var x = r.x + s * (r.w + 6.3), k = 0; for (; Math.abs(x) < r.X + 6; x += s * rnd.r(14.6, 17)) at(x, Math.min(r.y, r.py) + rnd.r(-8, -2), 2, k++ ? 2 : 0); }); });
  function hung(S, r, m, x, y, hx, hy, sw, ph, oz, v) { put(S, r, m, x, y, hx, hy, { oz: oz, v: v, upd: sw ? function (q) { q.x = x + Math.sin(q.age * 1.1 + ph) * sw; } : null }); }
  // 気球の鎖: 細い鎖が何本も
  def('chain', 'x', 4, function (S, r) { var rnd = S.rnd; each(S, r, function (s) { var x = r.x + s * (r.w + 0.35 + rnd.r(0, 0.8)), n = 0; while (Math.abs(x) < r.X + 4) { put(S, r, 'oCable', x, (r.Y0 + r.Y1) / 2, 0.35, 34, { oz: rnd.r(-3, 3) }); if (n++ || Math.abs(x - r.x) > r.w + 4.8) S.rock({ k: 'bal', x: x, y: rnd.r(r.Y0 + 3, r.Y1 - 2), z: r.z, r: 4.4, d: r.T.d, hp: 10, wx: 0, wy: 0.4 }); x += s * rnd.r(6.6, 8.4); } }); });
  // 光の網: 通れる丸のまわりを、3〜4 本の光がかこむ（ゆっくり回る）
  def('web', 'a', 3, function (S, r) { var rnd = S.rnd, n = 3 + rnd.i(2), R0 = WING + r.e + 0.5, a0 = rnd.r(0, 6.28), w = rnd() < 0.5 ? 0 : rnd.s() * rnd.r(0.25, 0.5), i; for (i = 0; i < n; i++) ray(S, r, r.x, r.y, R0, a0 + i / n * PI * 2, w); });
  function ray(S, r, cx, cy, R0, a0, w) { function set(q) { var a = a0 + w * q.age; q.x = cx + Math.cos(a) * R0; q.y = cy + Math.sin(a) * R0; q.rl = a + PI / 2; } var q = S.box({ k: 'laser', x: cx, y: cy, z: r.z, hx: 30, hy: 0.45, hz: 0.5, d: r.T.d, upd: w ? set : null, nopush: 1 }); set(q); return q; }
  // 回る腕: 道のとなりに軸がある。羽は道まで届かない
  function arm(S, r, m, n, len, hw, hub, sp) { var rnd = S.rnd, s = Math.abs(r.px - r.x) < 1 ? rnd.s() : M.sgn(r.px - r.x), did = 0; [s, -s].forEach(function (d) { var x = r.x + d * (len + WING + r.e * 0.75 + 0.3); if (did && Math.abs(x) > r.X + 3) return; did = 1; S.put('r', { k: 'arm', mesh: m, x: x, y: r.y + rnd.r(-3, 3), z: r.z + (d === s ? 0 : 5), n: n, len: len, hw: hw, hub: hub, hz: 1.2, a: rnd.r(0, 6.28), w: rnd.s() * sp, d: r.T.d, sc: [len / 2 / M.PIECE[m][0], hw / M.PIECE[m][1], 1] }); post(S, r, x, { oz: (d === s ? 0 : 5) + 3 }); }); }      // 軸は、うしろの柱が支える
  def('arms', 'x', 7, function (S, r) { arm(S, r, r.T.arm, 2 + S.rnd.i(2), S.rnd.r(13, 16.5), M.PIECE[r.T.arm][1], 2.8, S.rnd.r(1.1, 1.9)); });
  def('fan', 'x', 7, function (S, r) { arm(S, r, r.T.fan, 4, 13, 2.4, 3.4, S.rnd.r(0.8, 1.3)); });
  // おしつぶす壁: 上下から来る。道の所だけは、とじきらない
  def('press', 'x', 5, function (S, r) { var rnd = S.rnd, ph = rnd.r(0, 6.28), i; for (i = -2; i <= 2; i++) { var x = r.x + i * 21; if (Math.abs(x) > r.X + 9) continue; each(S, r, function (s) { var on = i === 0, lo = on ? r.h + 0.3 : -0.4, y0 = r.y + s * (lo + 11), am = on ? 5 : 4.6, p2 = ph + i * 1.9; put(S, r, 'oPress', x, y0, 10, 11, { hz: 4, sd: s, upd: function (q) { q.y = y0 + s * am * (0.5 + 0.5 * Math.cos(q.age * 1.7 + p2)); } }); }); } });
  // 閉まる扉: 近づくと、左右から閉まる
  def('doors', 'x', 5, function (S, r) { each(S, r, function (s) { S.box({ k: 'gate', s: s, x: r.x + s * 32, y: (r.Y0 + r.Y1) / 2, z: r.z, hx: 15, hy: 23.4, hz: 3.4, d: r.T.d, g: 17, upd: function (q) { var dz = q.z - S.z, u = clamp((300 - dz) / 270, 0, 1); q.g = M.lerp(17, r.w + 0.2, u); q.x = r.x + s * (q.g + 15); } }); }); });
  // 岩: 道のまわりに、ばらばらに
  function scatter(S, r, n, rad, f) {      // 1 つ目は、いまの進路をふさぐ所に置く
    var rnd = S.rnd, a = [], i, t, x, y, R1, need = WING + r.e; function free(x, y, R1) { return Math.hypot(x - r.x, y - r.y) > R1 + need && a.every(function (b) { return Math.hypot(x - b[0], y - b[1]) > (R1 + b[2]) * 0.72; }); } var ux = r.px - r.x, uy = r.py - r.y, ul = Math.hypot(ux, uy) || 1; R1 = rad(); a.push([r.x + ux / ul * (R1 + need + 0.1), r.y + uy / ul * (R1 + need + 0.1), R1]); for (t = 0; t < 90 && a.length < n; t++) { R1 = rad(); x = rnd.r(-r.X - R1 * 0.6, r.X + R1 * 0.6); y = rnd.r(r.Y0 - R1 * 0.5, r.Y1 + R1 * 0.5); if (free(x, y, R1)) a.push([x, y, R1]); } a.forEach(function (b, i) { f(b[0], b[1], b[2], i); }); }
  def('rocks', 'a', 9, function (S, r) { scatter(S, r, 7 + S.rnd.i(3), function () { return S.rnd.r(2.6, 6.4); }, function (x, y, R1) { stone(S, r, x, y, R1, { oz: 0, z: r.z + S.rnd.r(-7, 7) }); }); });
  // こわれた船の板: ゆっくり回る
  def('wreck', 'a', 6, function (S, r) { scatter(S, r, 7 + S.rnd.i(3), function () { return S.rnd() < 0.7 ? 9.5 : 12.5; }, function (x, y, R1, i) { var m = R1 < 11 ? 'oWreck1' : 'oWreck2', b = M.PIECE[m], a0 = S.rnd.r(0, 6.28), w = S.rnd.s() * S.rnd.r(0.15, 0.7); put(S, r, m, x, y, b[0], b[1], { rl: a0, oz: S.rnd.r(-4, 4), v: i, upd: function (q) { q.rl = a0 + w * q.age; } }); }); });
  // 輪: 中をくぐる
  def('hoop', 'a', 5, function (S, r) { var m = r.T.hoop, b = M.HOOP[m]; S.put('h', { k: 'hoop', mesh: m, x: r.x, y: r.y, z: r.z, hx: b[1], hy: b[1], or: b[1], hz: b[2], hole: 'c', gr: b[0], ox: 0, oy: 0, d: r.T.d, a: S.rnd.r(0, 6.28) }); if (S.rnd() < 0.6) scatter(S, { z: r.z, x: r.x, y: r.y, px: r.px, py: r.py, X: r.X, Y0: r.Y0, Y1: r.Y1, e: b[1] - WING + 1, T: r.T }, 3, function () { return S.rnd.r(2.4, 4.6); }, function (x, y, R1) { stone(S, r, x, y, R1, {}); }); });
  // 窓のある壁: 四角い穴が 1 つ
  def('plate', 'a', 4, function (S, r) { var w = r.w + 0.6, h = r.h + 1.2, X = r.X + 6, Y0 = r.Y0 - 5, Y1 = r.Y1 + 5; slab(S, r, -X, r.x - w, Y0, Y1); slab(S, r, r.x + w, X, Y0, Y1); slab(S, r, r.x - w, r.x + w, r.y + h, Y1); slab(S, r, r.x - w, r.x + w, Y0, r.y - h); S.ob[S.ob.length - 1].rim = [r.x - w, r.x + w, r.y - h, r.y + h]; });
  // 片がわの壁（右か左・上か下）
  def('half', 'x', 4, function (S, r) { var s = M.sgn(r.px - r.x) || 1, X = r.X + 6, x = r.x + s * r.w; if (s < 0) slab(S, r, -X, x, r.Y0 - 5, r.Y1 + 5); else slab(S, r, x, X, r.Y0 - 5, r.Y1 + 5); });
  def('lid', 'y', 4, function (S, r) { var s = M.sgn(r.py - r.y) || 1, X = r.X + 6, y = r.y + s * (r.h + 0.3); if (s < 0) slab(S, r, -X, X, r.Y0 - 6, y); else slab(S, r, -X, X, y, r.Y1 + 6); });

  // ---- 落ちてくる物（脱出）: 上から落ちて、着く前に止まる。止まった所が、道の上と下・右と左
  function falling(S, q, up) { var y1 = q.y; q.y = y1 + up; q.upd = function (q) { var dz = q.z - S.z, u = clamp((S.base * 2.9 - dz) / (S.base * 1.1), 0, 1); if (u > 0 && !q.go) { q.go = 1; S.sfx('creak', q.x, y1, q.z); } q.y = y1 + up * (1 - u * u); }; return q; }
  def('drop', 'y', 4, function (S, r) { var hh = barH(r), rnd = S.rnd; each(S, r, function (s) { var y = r.y + s * (r.h + hh + rnd.r(0, 0.8)), n = 0; while (y > r.Y0 - 3 && y < r.Y1 + 3 && n++ < 2) { falling(S, bar(S, r, y, { rl: rnd.r(-0.02, 0.02) }), 46); y += s * rnd.r(6.5, 9); } }); });
  def('fall', 'x', 6, function (S, r) { var hw = M.PIECE[r.T.post][0], rnd = S.rnd, xs = []; each(S, r, function (s) { var x = r.x + s * (r.w + hw + rnd.r(0, 1.6)); while (Math.abs(x) < r.X + 2) { xs.push(x); x += s * rnd.r(10, 15); } }); if (Math.abs(r.px - r.x) > r.w + hw && !xs.some(function (x) { return Math.abs(x - r.px) < 3.6; })) xs.push(r.px); xs.forEach(function (x) { falling(S, post(S, r, x, { oz: rnd.r(-3, 3) }), 62); }); });
  // 艦砲の光: 細い線が先に見えて、着く少し前に、太く光る
  def('fire', 'a', 6, function (S, r) { var rnd = S.rnd, n = 3 + rnd.i(2), a0 = rnd.r(0, 6.28), R0 = WING + r.e + 1.9, i; for (i = 0; i < n; i++) gunRay(S, r, a0 + i / n * PI * 2, R0, i); });
  function gunRay(S, r, a, R0, i) { S.box({ k: 'laser', big: 1, x: r.x + Math.cos(a) * R0, y: r.y + Math.sin(a) * R0, z: r.z + (i % 3 - 1) * 2, hx: 60, hy: 1.4, hz: 1.4, rl: a + PI / 2, d: r.T.d + 2, on: false, pre: 0.05, nopush: 1, upd: function (q) { var dz = q.z - S.z, on = dz < S.base * (0.95 - i * 0.08); q.pre = clamp((S.base * 7 - dz) / (S.base * 6), 0.05, 1); if (on && !q.on) { q.t1 = 0; if (!i) S.sfx('bigbeam', q.x, q.y, q.z); } q.on = on; if (on) q.t1 = (q.t1 || 0) + DT; } }); }
  // 機雷: 通れる所のまわりに敷く（敵として置くので、撃てる）。近づくと光って、はれつする
  def('mines', 'a', 12, function (S, r) {
    var rnd = S.rnd, need = 11 + 0.6 * S.help, ux = r.px - r.x, uy = r.py - r.y, l = Math.hypot(ux, uy) || 1, a = [[r.x + ux / l * need, r.y + uy / l * need]], x, y; for (x = -21; x <= 21; x += 8.4) for (y = r.Y0 + 3; y <= r.Y1 - 2; y += 8.2) { var X = x + rnd.r(-1.4, 1.4), Y = y + rnd.r(-1.2, 1.2); if (Math.hypot(X - r.x, Y - r.y) > need && a.every(function (b) { return Math.hypot(X - b[0], Y - b[1]) > 6.4; })) a.push([X, Y]); } a.slice(0, 15).forEach(function (b) { S.add('mine', { x: b[0], y: b[1], dz: r.z - S.z + rnd.r(-6, 6) }); });
  });
  def('clear', 'a', 6, function () {});      // 何も置かない（道の場所だけ決める。{ at: [x, y] }）
  ROW.mines.solo = ROW.clear.solo = 1;

  // ================================================================ 道と、置く仕組み
  M.course = function (S) {
    var rnd = S.rnd, last = { x: 0, y: 1 }, bags = {}; S.lane = []; S.crs = null; S.holdSeg = null; S.rowN = 0;      // rowN = これまでに置いた並びの数
    // 次の「通れる所」。ずれは、加速していても間に合う長さまで
    function next(kind, r, gap) {
      if (r.o.at) { r.x = r.o.at[0]; r.y = r.o.at[1]; return; } var ax = ROW[kind].ax, T = gap / (Math.max(20, S.base) * 2.1), mx = clamp((T - 0.2) * 33, 5, 12.5), my = clamp((T - 0.2) * 24, 3.5, 8.5), XL = S.bx - 3.4, y0 = S.by0 + 3, y1 = S.by1 - 3, dx, dy;
      function pick(v, lo, hi, a, b) { var d = rnd.r(Math.min(a, b), b), s = rnd.s() * (Math.abs(v) > (hi - lo) * 0.3 && rnd() < 0.6 ? M.sgn(v - (lo + hi) / 2) * -1 : 1); if (Math.abs(v) > (hi - lo) * 0.3) s = rnd() < 0.7 ? -M.sgn(v - (lo + hi) / 2) : s; if (v + s * d > hi || v + s * d < lo) s = -s; return clamp(v + s * d, lo, hi); }
      if (ax === 'x') { dx = [r.w + 2.6, mx]; dy = [0, 2]; } else if (ax === 'y') { dx = [0, 2.4]; dy = [r.h + 2.6, my]; } else if (ax === 'b') { dx = [r.w + 1.8, mx]; dy = [r.h + 1.6, my]; } else { dx = [5, mx]; dy = [2, my * 0.8]; }
      r.x = pick(r.px, -XL, XL, dx[0], dx[1]); r.y = pick(r.py, y0, y1, dy[0], dy[1]);
    }
    function place(z, kind, g) {
      var e = (g.e === undefined ? 1.5 : g.e) + 0.45 * S.help, r = { z: z, px: last.x, py: last.y, w: WING + e, h: BODY + e, e: e, X: S.bx + 5.5, Y0: S.by0 - 3, Y1: S.by1 + 4, T: TH[g.th || 'navy'], o: g }, f = ROW[kind], n = S.ob.length; next(kind, r, last.z === undefined ? g.gap : Math.min(g.gap, z - last.z)); S.lane.push({ z: z, x: r.x, y: r.y, k: kind, d: f.dep }); S.rowN++; last = r; f(S, r);
      for (; n < S.ob.length; n++) S.ob[n].row = kind; if (g.ring && rnd() < g.ring) S.item('ring', Object.assign({ x: r.x, y: r.y, z: z + 7, i: S.lane.length, fn: function () { S.flow = Math.min(1, S.flow + 0.12); S.P.bst = Math.min(100, S.P.bst + 12); S.score += 200; } }, g.rq || {}));
    }
    function kindOf(g) { var id = g.k.join(), b = bags[id]; if (!b || !b.length) { b = bags[id] = g.k.slice(); for (var i = b.length - 1; i > 0; i--) { var j = rnd.i(i + 1), t = b[i]; b[i] = b[j]; b[j] = t; } if (b.length > 1 && b[b.length - 1] === (S.lane.length && S.lane[S.lane.length - 1].k)) b.unshift(b.pop()); } return b.pop(); }
    S.lay = function (z0, z1, gap, k, o) { var g = Object.assign({ gap: gap, k: k }, o), z = z0; for (; z <= z1; z += gap) place(z, kindOf(g), g); };
    S.course = function (segs) { S.crs = { segs: segs, z: S.z + 150 }; };
    S.courseStep = function () {
      while (S.lane.length > 1 && S.lane[1].z < S.z - 40) S.lane.shift(); var C = S.crs, g, A, i; if (!C) return; if (C.z < S.z + 230) C.z = S.z + 230;
      while (C.z < S.z + AHEAD) { g = null; if (S.hold) g = S.holdSeg; else { A = S.adv + (C.z - S.z) * S.advK; for (i = 0; i < C.segs.length; i++) if (A >= C.segs[i].a && A < C.segs[i].b) { g = C.segs[i]; break; } } if (!g) { C.z += 16; continue; } place(C.z, kindOf(g), g); C.z += g.gap * rnd.r(0.94, 1.08); }
    };
    // 道の上の、z の所
    S.laneAt = function (z) { var L = S.lane, i, u; if (!L.length) return [0, 1]; if (z <= L[0].z) return [L[0].x, L[0].y]; for (i = 1; i < L.length; i++) if (z < L[i].z) { u = M.io((z - L[i - 1].z) / (L[i].z - L[i - 1].z)); return [M.lerp(L[i - 1].x, L[i].x, u), M.lerp(L[i - 1].y, L[i].y, u)]; } i = L.length - 1; return [L[i].x, L[i].y]; };
  };
  // 道をたどるだけの自動操縦（通れることの確かめ用。画面の「自動操縦」は moon_main.js の M.pilot）
  M.laneBot = function (S) { return function () { var L = S.lane, P = S.P, i, t = null; for (i = 0; i < L.length; i++) if (L[i].z > S.z - 3 - L[i].d) { t = L[i]; break; } if (!t) return {}; return { x: clamp((t.x - P.x - P.vx * 0.09) * 0.7, -1, 1), y: clamp((t.y - P.y - P.vy * 0.09) * 0.8, -1, 1) }; }; };
})(typeof window !== 'undefined' ? window : globalThis);

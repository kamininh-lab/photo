// 第5章の外伝「月の裏側」: 地形の絵。部屋ごとに 1 枚の大きな絵（1 ます = 30 ドット）へ、先に描いておく。
//   絵のもと（MB_ART.kit[テーマ]）= 幅 16 × 高さ 10 ますの四角いかたまり 1 つ（まわりに 1 ますずつの余白）を、前もって計算した絵。
//     左右 2 ます・上下 2 ますが「はし」、まん中の 12 × 6 ますが くり返し。ますごとに「はしからの遠さ」を数えて、使う所を決める。
//   MB_ART.slab[テーマ] = 下から乗れる足場（長さ 6 ます。両はし 1 ますずつと、まん中のくり返し）
//   MB.land(id) → { c: 絵, x0, y0: 絵の左上の、部屋の中での位置（ドット） }。作るのに時間がかかるので、となりの部屋の分は、遊んでいる間に少しずつ作っておく（MB.landAhead）
(function () {
  'use strict';
  var R = window.REBELL, MB = window.MB, T = MB.T, B = T * MB.D, clamp = R.clamp;      // B = 1 ますのドット数（30）
  var KW = 16, KH = 10, keep = {}, order = [], jobs = null;
  var FLAT = { moon: ['#5a2a34', '#a8545a', '#1c0c14'], lock: ['#3a3f58', '#8a94b8', '#10121e'], cave: ['#4a2430', '#8a4450', '#160a10'], bamboo: ['#1c3a34', '#58a868', '#071512'], forge: ['#3a2a28', '#a8683a', '#140c0a'], library: ['#222a50', '#5a78c8', '#0a0c1c'], ice: ['#2c4a68', '#b8e4ff', '#0a1624'], tower: ['#3a3650', '#c8a860', '#100e1a'], hall: ['#2e2440', '#8a6ab8', '#0c0814'] };
  MB.FLAT = FLAT;

  // 部屋の「つまっている所」の地図。部屋の外は、つながっているものとして数える（はしの絵を出さない）
  function mask(d) {
    var L = MB.build(roomId(d)).solids, w = d.w, h = d.h + (d.sky || 0), oy = d.sky || 0, M = [], x, y, i, s;
    for (y = 0; y < h; y++) M.push(new Uint8Array(w));
    for (i = 0; i < L.length; i++) { s = L[i]; for (y = Math.round(s.y / T) + oy; y < Math.round((s.y + s.h) / T) + oy; y++) for (x = Math.round(s.x / T); x < Math.round((s.x + s.w) / T); x++) if (y >= 0 && y < h && x >= 0 && x < w) M[y][x] = 1; }
    return { m: M, w: w, h: h, oy: oy };
  }
  function roomId(d) { for (var k in MB.ROOMS) if (MB.ROOMS[k] === d) return k; return null; }

  function run(q, x, y, dx, dy, n) {      // (x, y) から dx, dy の向きへ、空いた所まで何ますか（n まで）
    var k = 0; while (k < n) { x += dx; y += dy; if (x < 0 || y < 0 || x >= q.w || y >= q.h) return n; if (!q.m[y][x]) return k; k++; } return n;
  }
  function painter(g, q, d, x0) {      // 1 段ずつ描く。x0 = 絵の左はしが、部屋の左から何ますめか（模様の続きを合わせる）
    var kit = MB.IM['kit_' + d.theme], F = FLAT[d.theme];
    g.imageSmoothingEnabled = false; return row;
    function row(y) {
      for (var x = 0; x < q.w; x++) {
        if (!q.m[y][x]) continue;
        var u = run(q, x, y, 0, -1, 9), n = run(q, x, y, 0, 1, 9), l = run(q, x, y, -1, 0, 9), r = run(q, x, y, 1, 0, 9);
        if (!kit) { g.fillStyle = F[0]; g.fillRect(x * B, y * B, B, B); if (u === 0) { g.fillStyle = F[1]; g.fillRect(x * B, y * B, B, 6); } continue; }
        cell(x, y, u, n, l, r);
      }
    }
    function cell(x, y, u, n, l, r) {
      var gx = x + x0 + (d.h > 30 ? 5 : 0), cx, cy, parts, vparts, i, j;
      cx = l < 2 && l <= r ? [[0, l, 1]] : r < 2 ? [[0, KW - 1 - r, 1]] : [[0, 2 + gx % 12, 1]];
      if (l === 0 && r === 0) cx = [[0, 0, 0.5], [0.5, KW - 0.5, 0.5]];
      cy = u < 2 && u <= n ? [[0, u, 1]] : n < 2 ? [[0, KH - 1 - n, 1]] : [[0, 2 + y % 6, 1]];
      if (u === 0 && n === 0) cy = [[0, 0, 0.5], [0.5, KH - 0.5, 0.5]];
      for (i = 0; i < cx.length; i++) for (j = 0; j < cy.length; j++) {
        parts = cx[i]; vparts = cy[j];
        g.drawImage(kit, (parts[1] + 1) * B, (vparts[1] + 1) * B, parts[2] * B, vparts[2] * B, (x + parts[0]) * B, (y + vparts[0]) * B, parts[2] * B, vparts[2] * B);
        if (u === 0 && j === 0 && y > 0) g.drawImage(kit, (parts[1] + 1) * B, 0, parts[2] * B, B, (x + parts[0]) * B, (y - 1) * B, parts[2] * B, B);      // 上にはみ出す草・へり
      }
    }
  }
  function paint(id) {
    var d = MB.ROOMS[id], q = mask(d), c = R.mk(q.w * B, q.h * B), g = c.getContext('2d'), row = painter(g, q, d, 0), y, o = { c: c, oy: q.oy * B, id: id, q: q, patch: {} }, steps = [];
    for (y = 0; y < q.h; y += 6) (function (y0) { steps.push(function () { for (var k = y0; k < Math.min(q.h, y0 + 6); k++) row(k); }); })(y);
    steps.push(function () { deep(g, q); });
    steps.push(function () { slabs(g, d, q); });
    d.things.forEach(function (t) { if (t[0] === 'brk' && t[6] === 'floor') steps.push(function () { o.patch[t[1]] = patch(d, q, t); }); });
    o.steps = steps; return o;
  }
  // ひびの床（こわせる床）: こわすまでは、となりと続いた床に見せる。左右へ 2 ますずつ広い 1 枚を別に描いておき、床があるあいだだけ、地形の上に重ねる（MB.drawPatch）
  function patch(d, q, t) {
    var x0 = Math.max(0, t[2] - 11), w = Math.min(q.w, t[2] + t[4] + 11) - x0, top = t[3] + q.oy - 1, a = Math.max(0, t[2] - 2), b = Math.min(q.w, t[2] + t[4] + 2), p = { m: q.m.map(function (r) { return r.slice(x0, x0 + w); }), w: w, h: q.h }, c = R.mk(w * B, q.h * B), g = c.getContext('2d'), row = painter(g, p, d, x0), e = R.mk((b - a) * B, (q.h - top) * B), x, y;
    for (y = top + 1; y <= top + t[5] && y < q.h; y++) for (x = t[2] - x0; x < t[2] - x0 + t[4]; x++) p.m[y][x] = 1;
    for (y = top + 1; y < q.h; y++) row(y); deep(g, p); e.getContext('2d').drawImage(c, -(a - x0) * B, -top * B); return { c: e, x: a * B, y: top * B };
  }
  MB.drawPatch = function (g, L, cx, cy) { MB.things.forEach(function (o) { var p = o.k === 'brk' && L.patch[o.id]; if (p) g.drawImage(p.c, p.x - cx + (o.shk > 0 ? (o.shk % 4 < 2 ? 2 : -2) : 0), p.y - cy); }); };
  // 奥まった所ほど暗く（空いた所からの遠さで）
  function deep(g, q) {
    var c = R.mk(q.w * 2, q.h * 2), k = c.getContext('2d'), I = k.createImageData(q.w * 2, q.h * 2), a = I.data, x, y, i, D = [], v, n, W = q.w * 2, H = q.h * 2;
    for (y = 0; y < H; y++) for (x = 0; x < W; x++) D.push(q.m[y >> 1][x >> 1] ? 99 : 0);
    for (n = 0; n < 2; n++) {
      for (y = 0; y < H; y++) for (x = 0; x < W; x++) { i = y * W + x; v = D[i]; if (x) v = Math.min(v, D[i - 1] + 1); if (y) v = Math.min(v, D[i - W] + 1); if (x && y) v = Math.min(v, D[i - W - 1] + 1.4); if (y && x < W - 1) v = Math.min(v, D[i - W + 1] + 1.4); D[i] = v; }
      for (y = H - 1; y >= 0; y--) for (x = W - 1; x >= 0; x--) { i = y * W + x; v = D[i]; if (x < W - 1) v = Math.min(v, D[i + 1] + 1); if (y < H - 1) v = Math.min(v, D[i + W] + 1); if (x < W - 1 && y < H - 1) v = Math.min(v, D[i + W + 1] + 1.4); if (y < H - 1 && x) v = Math.min(v, D[i + W - 1] + 1.4); D[i] = v; }
    }
    for (i = 0; i < D.length; i++) { v = D[i]; a[i * 4 + 3] = v <= 0 ? 0 : clamp((v - 1.2) / 5.2, 0, 0.9) * 255; a[i * 4] = 3; a[i * 4 + 1] = 2; a[i * 4 + 2] = 9; }
    k.putImageData(I, 0, 0); g.save(); g.globalCompositeOperation = 'source-atop'; g.imageSmoothingEnabled = true; g.drawImage(c, 0, 0, q.w * B, q.h * B); g.restore();
  }
  // 足場（下から乗れる板）。kind = テーマの名か 'lift'
  MB.slab = function (g, kind, x, y, w) {      // x, y, w はドット。y = 乗る面
    var im = MB.IM['slab_' + kind], F = FLAT[kind] || FLAT.lock, k, n, sx;
    if (!im) { g.fillStyle = F[2]; g.fillRect(x, y, w, 12); g.fillStyle = F[1]; g.fillRect(x, y, w, 4); return; }
    var U = Math.round(im.height * 0.25), H = im.height; g.drawImage(im, 0, 0, B, H, x, y - U, B, H);      // 絵の上 1/4 = 乗る面より上
    for (k = B; k < w - B; k += n) { n = Math.min(4 * B, w - B - k); sx = B; g.drawImage(im, sx, 0, n, H, x + k, y - U, n, H); }
    g.drawImage(im, im.width - B, 0, B, H, x + w - B, y - U, B, H);
  };
  function slabs(g, d, q) {
    (d.plat || []).forEach(function (p) { MB.slab(g, d.theme, p[0] * B, (p[1] + q.oy) * B, p[2] * B); });
    d.things.forEach(function (t) { if (t[0] === 'plat') MB.slab(g, d.theme, t[1] * B, (t[2] + q.oy) * B, t[3] * B); });
  }
  function finish(o, ms) { var t0 = performance.now(); while (o.steps.length) { o.steps.shift()(); if (ms && performance.now() - t0 > ms) return false; } return true; }
  MB.land = function (id) {
    var o = keep[id]; if (!o) { o = keep[id] = paint(id); } finish(o);
    order = order.filter(function (k) { return k !== id; }); order.push(id); drop(); return o;
  };
  function drop() {      // 持っておくのは 8 部屋まで。いまの部屋と、そのとなり（作りかけも）は捨てない
    var d = MB.room && MB.room.d, near = {}, k, i; if (d) { near[MB.room.id] = 1; for (k in d.doors) near[d.doors[k].to] = 1; }
    for (i = 0; order.length > 8 && i < order.length;) if (near[order[i]]) i++; else { delete keep[order[i]]; order.splice(i, 1); }
  }
  MB.landAhead = function () {      // となりの部屋を、少しずつ
    var d = MB.room && MB.room.d, k, id, o; if (!d) return;
    for (k in d.doors) { id = d.doors[k].to; o = keep[id]; if (o && !o.steps.length) continue; if (!o) { o = keep[id] = paint(id); order.unshift(id); return; } finish(o, 3); return; }
  };
  MB.landClear = function () { keep = {}; order = []; };
})();

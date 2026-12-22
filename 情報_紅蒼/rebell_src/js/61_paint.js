// 地面・岩・草・葉の質感（共通の部品）。2026-12-22、「背景と地形を描きこむ」（ユーザーの答え）のために作った。
//   どれも 1 度だけ小さな絵（256 x 256、上下左右がつながる）に描いておき、ステージの側は、それを貼るだけにする（毎コマの重さは変わらない）。
//   色は 5〜7 色の段（暗い → 明るい）を渡し、あいだは市松の点（ディザ）でつなぐ。ぼかしは使わない（ドット絵のまま）。
//   使い方: var t = R.Paint.tex('rock', ['#1c2444', …, '#8fb4d0'], { seed: 3 });   g.drawImage(t, sx, sy, 16, 16, x, y, 16, 16)  か  R.Paint.put(g, t, x, y, w, h, ox, oy)
(function () {
  'use strict';
  var R = window.REBELL, N = 256, CACHE = {};
  if (!R) return;
  var B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function h2(x, y, s) { var n = (Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(s | 0, 974634777)) | 0; n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; }
  function mod(a, n) { return ((a % n) + n) % n; }
  // なめらかなむら。cell = 1 マスの大きさ（256 を割り切る数にすると、つなぎ目が出ない）
  function vn(x, y, cw, ch, s) {
    var fx = x / cw, fy = y / ch, ix = Math.floor(fx), iy = Math.floor(fy), u = fx - ix, v = fy - iy, px = Math.round(N / cw), py = Math.round(N / ch);
    u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v);
    var x0 = mod(ix, px), x1 = mod(ix + 1, px), y0 = mod(iy, py), y1 = mod(iy + 1, py), a = h2(x0, y0, s), b = h2(x1, y0, s), c = h2(x0, y1, s), d = h2(x1, y1, s);
    return (a + (b - a) * u) * (1 - v) + (c + (d - c) * u) * v;
  }
  // 2 段重ねのむら（形をぬくときに使う。1 段だけだと、角ばる）
  function fbm(x, y, cw, ch, s) { var wx = x + (vn(x, y, cw / 2, ch / 2, s + 31) - 0.5) * cw * 0.7, wy = y + (vn(x, y, cw / 2, ch / 2, s + 32) - 0.5) * ch * 0.7; return vn(wx, wy, cw, ch, s) * 0.66 + vn(x, y, cw / 2, ch / 2, s + 33) * 0.34; }
  function rgb(c) { return [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)]; }
  // tone(x, y) = 0（暗い）〜 1（明るい）を、色の段に直す。di = 点の混ざりぐあい（0 = くっきり）
  function bake(w, h, pal, tone, di) {
    var c = R.mk(w, h), g = c.getContext('2d'), im = g.createImageData(w, h), d = im.data, P = pal.map(rgb), n = P.length - 1, x, y, k = 0, t, q;
    for (y = 0; y < h; y++) for (x = 0; x < w; x++, k += 4) {
      t = tone(x, y); if (t === null) continue;      // null = すける
      q = P[Math.max(0, Math.min(n, Math.floor(t * n + 0.5 + ((B4[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * di)))];
      d[k] = q[0]; d[k + 1] = q[1]; d[k + 2] = q[2]; d[k + 3] = 255;
    }
    g.putImageData(im, 0, 0); return c;
  }
  var KIND = {
    // 岩: 割れた面の集まり。左上から光が当たる。cw・ch = 1 つの面のだいたいの大きさ
    rock: function (o) {
      var cw = o.cw || 32, ch = o.ch || 256 / 11, nx = Math.round(N / cw), ny = Math.round(N / ch), s = o.seed || 1, cr = o.crack === undefined ? 1.6 : o.crack;
      return function (x, y) {
        var wx = x + (vn(x, y, 16, 16, s + 5) - 0.5) * 7, wy = y + (vn(x, y, 16, 16, s + 6) - 0.5) * 6, ix = Math.floor(wx / cw), iy = Math.floor(wy / ch), a, b, d1 = 1e9, d2 = 1e9, bx = 0, by = 0, bi = 0;
        for (b = iy - 1; b <= iy + 1; b++) for (a = ix - 1; a <= ix + 1; a++) {
          var ma = mod(a, nx), mb = mod(b, ny), px = (a + 0.15 + 0.7 * h2(ma, mb, s)) * cw, py = (b + 0.15 + 0.7 * h2(ma, mb, s + 1)) * ch, dx = (wx - px) / cw, dy = (wy - py) / ch, dd = Math.sqrt(dx * dx + dy * dy);
          if (dd < d1) { d2 = d1; d1 = dd; bx = dx; by = dy; bi = h2(ma, mb, s + 2); } else if (dd < d2) d2 = dd;
        }
        var e = (d2 - d1) * Math.min(cw, ch), t = 0.46 + (bi - 0.5) * 0.24 - (bx * 0.5 + by * 0.72) * 0.62 + (vn(x, y, 8, 8, s + 9) - 0.5) * 0.16 + (h2(x, y, s + 3) - 0.5) * 0.07;
        if (e < cr) t = 0.04; else if (e < cr + 1.4 && bx + by < 0) t += 0.24;      // 割れ目と、その内側のふちの光
        return t;
      };
    },
    // 砂: こまかい粒と、風や波のすじ。amp = すじの濃さ、wl = すじの間かく
    sand: function (o) {
      var s = o.seed || 1, wl = o.wl || 256 / 28, amp = o.amp === undefined ? 0.09 : o.amp;
      return function (x, y) {
        var r = Math.sin((y + (vn(x, y, 32, 64, s) - 0.5) * 22 + (vn(x, y, 128, 128, s + 4) - 0.5) * 26) * Math.PI * 2 / wl), t = 0.5 + (vn(x, y, 64, 32, s + 1) - 0.5) * 0.34 + r * amp + (h2(x, y, s + 2) - 0.5) * 0.12, k = h2(x, y, s + 7);
        return k < 0.004 ? 1 : k > 0.994 ? 0.08 : t;
      };
    },
    // 地層: うねる帯。band = 帯のあつさ
    strata: function (o) {
      var s = o.seed || 1, bh = o.band || 16, nb = Math.round(N / bh);
      return function (x, y) {
        var yy = y + (vn(x, y, 64, 256, s) - 0.5) * 16 + (vn(x, y, 16, 64, s + 1) - 0.5) * 4, b = Math.floor(yy / bh), f = yy / bh - b, q = mod(b, nb), t = 0.32 + h2(q, 3, s) * 0.42 + (vn(x, y, 32, 8, s + 2) - 0.5) * 0.2 + (h2(x, y, s + 3) - 0.5) * 0.1;
        if (f < 0.1) t += 0.18; if (f > 0.9) t -= 0.26;
        var ix = Math.floor(x / 16), k = h2(ix, q, s + 5), cx = ix * 16 + 4 + k * 8, cy = (b + 0.3 + k * 0.4) * bh, r = 1.4 + h2(ix, q, s + 6) * 2.4;      // うもれた小石
        if (k > 0.62 && Math.abs(x - cx) < r + 0.5 && Math.abs(yy - cy) < r * 0.7) t = yy < cy ? 0.92 : 0.62;
        return t;
      };
    },
    // 平らな面（コンクリート・アスファルト・土）: 大きなむら・細かい粒・たてのよごれ。a・b・st = それぞれの濃さ
    flat: function (o) {
      var s = o.seed || 1, a = o.a === undefined ? 0.3 : o.a, b = o.b === undefined ? 0.26 : o.b, st = o.st || 0, cell = o.cell || 64;
      return function (x, y) {
        var t = 0.52 + (fbm(x, y, cell, cell / 2, s) - 0.5) * a * 1.6 + (h2(x, y, s + 2) - 0.5) * b, k = h2(x >> 1, y, s + 7); if (st) t -= Math.max(0, vn(x, y, 8, 128, s + 5) - 0.56) * st * 2;
        return k < 0.004 ? t + 0.34 : k > 0.995 ? t - 0.34 : t;
      };
    },
    // 石積み: 1 つずつ明るさのちがう石。bw・bh = 石の大きさ
    brick: function (o) {
      var s = o.seed || 1, bw = o.bw || 32, bh = o.bh || 16, nx = Math.round(N / bw), ny = Math.round(N / bh);
      return function (x, y) {
        var r = Math.floor(y / bh), fx = x + (r % 2) * bw / 2 + (h2(r, 1, s) - 0.5) * 0, c = Math.floor(fx / bw), u = fx - c * bw, v = y - r * bh, k = h2(mod(c, nx), r % ny, s), t = 0.4 + (k - 0.5) * 0.3 + (vn(x, y, 8, 8, s + 1) - 0.5) * 0.2 + (h2(x, y, s + 2) - 0.5) * 0.07;
        if (v >= bh - 1 || u >= bw - 1) return 0.02; if (v < 1 || u < 1) return t + 0.28; if (v >= bh - 3) t -= 0.14; if (v < 3) t += 0.08;
        if (k > 0.8) { var q = u - bw * 0.3 - v * 0.5 + (h2(0, y, s + 3) - 0.5) * 2; if (Math.abs(q) < 0.8) t = 0.06; }      // ひび
        return t;
      };
    }
  };
  // 描いて作るもの: 草・葉（かたまりを、おくから手前へ重ねる）
  var DRAW = {
    grass: function (g, P, o) {
      var s = o.seed || 1, n = o.n || 2600, i, k, bh = o.h || 5, base = bake(N, N, P, function (x, y) { return 0.3 + (vn(x, y, 64, 32, s) - 0.5) * 0.36 + (vn(x, y, 16, 8, s + 1) - 0.5) * 0.16; }, 1), L = [];
      g.drawImage(base, 0, 0);
      for (i = 0; i < n; i++) L.push([Math.floor(h2(i, 1, s) * N), Math.floor(h2(i, 2, s) * N), h2(i, 3, s), h2(i, 4, s)]);
      L.sort(function (a, b) { return a[1] - b[1]; });
      function blade(x, y, q, r) {
        var hh = 2 + Math.floor(q * bh), lean = r < 0.33 ? -1 : r > 0.66 ? 1 : 0, lit = vn(mod(x, N), mod(y, N), 64, 32, s), top = Math.min(P.length - 1, Math.round((0.42 + lit * 0.5) * (P.length - 1) + (q > 0.8 ? 1 : 0)));
        for (k = 0; k < hh; k++) { g.fillStyle = P[Math.max(0, k < hh * 0.4 ? top - 2 : k < hh * 0.75 ? top - 1 : top)]; g.fillRect(x + (k > hh * 0.6 ? lean : 0), y - k, 1, 1); }
      }
      L.forEach(function (b) { blade(b[0], b[1], b[2], b[3]); if (b[1] < bh + 3) blade(b[0], b[1] + N, b[2], b[3]); });
      if (o.flower) for (i = 0; i < (o.fn || 26); i++) { var fx = Math.floor(h2(i, 8, s) * N), fy = Math.floor(h2(i, 9, s) * N), fc = o.flower[i % o.flower.length]; g.fillStyle = fc; g.fillRect(fx, fy - 3, 2, 2); g.fillStyle = P[P.length - 1]; g.fillRect(fx, fy - 3, 1, 1); }
    },
    leaf: function (g, P, o) {      // 点は、画素の列へ直に書く（1 点ずつ塗ると遅い）
      var s = o.seed || 1, n = o.n || 420, r0 = o.r || 9, i, L = [], top = P.length - 1, C = P.map(rgb), im = g.createImageData(N, N), d = im.data, k;
      for (k = 0; k < N * N * 4; k += 4) { d[k] = C[0][0]; d[k + 1] = C[0][1]; d[k + 2] = C[0][2]; d[k + 3] = 255; }
      for (i = 0; i < n; i++) L.push([h2(i, 1, s) * N, h2(i, 2, s) * N, r0 * (0.7 + h2(i, 3, s) * 0.7), h2(i, 4, s)]);
      L.sort(function (a, b) { return a[1] - b[1]; });
      function clump(cx, cy, r, q) {
        var x, y, a, lit = (q - 0.5) * 0.2, dx, dy, e, t, X0 = Math.floor(cx), Y0 = Math.floor(cy);
        for (y = -Math.ceil(r); y <= r; y++) for (x = -Math.ceil(r); x <= r; x++) {
          dx = x / r; dy = y / (r * 0.8); e = dx * dx + dy * dy; if (e > 1.12) continue; a = h2(X0 + x, Y0 + y, s + 5); if (e > 0.72 + a * 0.4) continue;
          t = 0.5 + lit - dx * 0.24 - dy * 0.44 + (a - 0.5) * 0.3; if (e > 0.8) t -= 0.22;
          a = C[Math.max(0, Math.min(top, Math.round(t * top)))]; k = (((Y0 + y + N) % N) * N + (X0 + x + N) % N) * 4; d[k] = a[0]; d[k + 1] = a[1]; d[k + 2] = a[2];
        }
      }
      L.forEach(function (b) { clump(b[0], b[1], b[2], b[3]); });
      g.putImageData(im, 0, 0);
    }
  };
  function tex(kind, pal, o) {
    o = o || {}; var key = kind + '|' + pal.join() + '|' + JSON.stringify(o), c;
    if (CACHE[key]) return CACHE[key];
    if (KIND[kind]) c = bake(N, N, pal, KIND[kind](o), o.di === undefined ? 1 : o.di);
    else { c = R.mk(N, N); DRAW[kind](c.getContext('2d'), pal, o); }
    CACHE[key] = c; return c;
  }
  // 長方形に敷きつめる。(ox, oy) = 絵の中の始まり（世界の座標を渡すと、動いても模様がすべらない）
  function put(g, t, x, y, w, h, ox, oy) {
    var X, Y, sx, sy, cw, ch; ox = mod(Math.round(ox === undefined ? x : ox), N); oy = mod(Math.round(oy === undefined ? y : oy), N);
    for (Y = 0, sy = oy; Y < h; Y += ch, sy = 0) { ch = Math.min(N - sy, h - Y); for (X = 0, sx = ox; X < w; X += cw, sx = 0) { cw = Math.min(N - sx, w - X); g.drawImage(t, sx, sy, cw, ch, x + X, y + Y, cw, ch); } }
  }
  function data(t) { return t.pxd || (t.pxd = t.getContext('2d').getImageData(0, 0, N, N).data); }
  // 1 本の木・しげみの形（葉の質感で、ふちはぎざぎざ）。canvas を返す
  function bush(w, h, pal, seed) {
    var c = R.mk(w, h), g = c.getContext('2d'), a = data(tex('leaf', pal, h < 24 ? { seed: 1, r: 5, n: 1500 } : { seed: 2, r: 8, n: 760 })), im = g.createImageData(w, h), d = im.data, x, y, i, B = [], n = 5 + Math.floor(w / 14), ox = (seed * 53) % N, oy = (seed * 31) % N, k, m;
    for (i = 0; i < n; i++) { var u = (i + 0.5) / n, br = Math.min(w * 0.2, h * 0.36) * (0.8 + h2(i, 6, seed) * 0.4); B.push([Math.max(br, Math.min(w - br, w * (0.14 + 0.72 * u))), Math.max(br, h * (0.62 - 0.26 * Math.sin(u * Math.PI) + (h2(i, 5, seed) - 0.5) * 0.16)), br]); }      // 丸は枠の中におさめる（はみ出すと、まっすぐ切れて見える）
    for (y = 0, k = 0; y < h; y++) for (x = 0; x < w; x++, k += 4) for (i = 0; i < n; i++) {
      var dx = x - B[i][0], dy = y - B[i][1], q = B[i][2] - h2(x >> 1, y >> 1, seed) * 2.4; if (dx * dx + dy * dy >= q * q) continue;
      m = (((y + oy) % N) * N + (x + ox) % N) * 4; d[k] = a[m]; d[k + 1] = a[m + 1]; d[k + 2] = a[m + 2]; d[k + 3] = 255; break;
    }
    g.putImageData(im, 0, 0); return c;
  }
  // 2 色をまぜる（u = 0 〜 1）・2 色のあいだを n 段に
  function mix(a, b, u) { var A = rgb(a), B = rgb(b), o = '#', i; for (i = 0; i < 3; i++) o += ('0' + Math.round(A[i] + (B[i] - A[i]) * u).toString(16)).slice(-2); return o; }
  function ramp(a, b, n) { var L = [], i; for (i = 0; i < n; i++) L.push(mix(a, b, n > 1 ? i / (n - 1) : 0)); return L; }
  // 形（draw が白で塗る）の中だけに、質感を敷く。rag = ふちの ぎざぎざの大きさ（点）
  function inShape(g, t, w, h, draw, rag, dx, dy) {
    var c = R.mk(w, h), q = c.getContext('2d'), x, y, k, im, d, S, X, Y; q.fillStyle = q.strokeStyle = '#ffffff'; draw(q); q.setTransform(1, 0, 0, 1, 0, 0);
    im = q.getImageData(0, 0, w, h); d = im.data; S = new Uint8Array(w * h); rag = rag || 0;
    for (k = 0; k < w * h; k++) S[k] = d[k * 4 + 3] > 127 ? 1 : 0;
    var e = Math.ceil(rag * 1.5) + 1;
    for (y = 0, k = 0; y < h; y++) for (x = 0; x < w; x++, k++) {
      if (!rag || (x >= e && y >= e && x < w - e && y < h - e && S[k] === S[k - e] && S[k] === S[k + e] && S[k] === S[k - e * w] && S[k] === S[k + e * w])) { d[k * 4] = d[k * 4 + 1] = d[k * 4 + 2] = 255; d[k * 4 + 3] = S[k] ? 255 : 0; continue; }      // ふちから遠い所は、そのまま
      X = Math.max(0, Math.min(w - 1, x + Math.round((vn(x, y, 8, 8, 91) - 0.5) * 2 * rag + (h2(x, y, 92) - 0.5) * rag * 0.5))); Y = Math.max(0, Math.min(h - 1, y + Math.round((vn(x, y, 8, 8, 93) - 0.5) * 2 * rag))); d[k * 4] = d[k * 4 + 1] = d[k * 4 + 2] = 255; d[k * 4 + 3] = S[Y * w + X] ? 255 : 0; }
    q.putImageData(im, 0, 0); q.globalCompositeOperation = 'source-in'; q.fillStyle = q.createPattern(t, 'repeat'); q.fillRect(0, 0, w, h); if (g) g.drawImage(c, dx || 0, dy || 0); return c;
  }
  // 海: 岸から遠いほど深い色。isSea(x, y) = その点が海か。rects = 塗る四角 [x, y, w, h]。pal = 浅い → 深い
  function sea(g, w, h, isSea, rects, pal, far, seed) {
    var q = 4, cw = Math.ceil(w / q) + 1, ch = Math.ceil(h / q) + 1, D = new Float32Array(cw * ch), x, y, k, p;
    for (y = 0; y < ch; y++) for (x = 0; x < cw; x++) D[y * cw + x] = isSea(Math.min(w - 1, x * q + 1), Math.min(h - 1, y * q + 1)) ? 999 : 0;
    for (p = 0; p < 2; p++) {      // 遠さを、行きと帰りの 2 回でひろげる
      for (y = 0; y < ch; y++) for (x = 0; x < cw; x++) { k = y * cw + x; if (!D[k]) continue; if (x) D[k] = Math.min(D[k], D[k - 1] + q); if (y) D[k] = Math.min(D[k], D[k - cw] + q); if (x && y) D[k] = Math.min(D[k], D[k - cw - 1] + q * 1.4); if (x < cw - 1 && y) D[k] = Math.min(D[k], D[k - cw + 1] + q * 1.4); }
      for (y = ch - 1; y >= 0; y--) for (x = cw - 1; x >= 0; x--) { k = y * cw + x; if (!D[k]) continue; if (x < cw - 1) D[k] = Math.min(D[k], D[k + 1] + q); if (y < ch - 1) D[k] = Math.min(D[k], D[k + cw] + q); if (x < cw - 1 && y < ch - 1) D[k] = Math.min(D[k], D[k + cw + 1] + q * 1.4); if (x && y < ch - 1) D[k] = Math.min(D[k], D[k + cw - 1] + q * 1.4); }
    }
    function dep(X, Y) { var fx = X / q, fy = Y / q, ix = Math.floor(fx), iy = Math.floor(fy), u = fx - ix, v = fy - iy, a = iy * cw + ix, x1 = ix < cw - 1 ? 1 : 0, y1 = iy < ch - 1 ? cw : 0; return (D[a] * (1 - u) + D[a + x1] * u) * (1 - v) + (D[a + y1] * (1 - u) + D[a + y1 + x1] * u) * v; }
    rects.forEach(function (r) {
      g.drawImage(bake(r[2], r[3], pal, function (X, Y) {
        var wx = r[0] + X, wy = r[1] + Y, d = dep(Math.max(0, Math.min(w - 1, wx + (vn(wx, wy, 32, 32, seed + 3) - 0.5) * 22)), Math.max(0, Math.min(h - 1, wy + (vn(wx, wy, 32, 32, seed + 4) - 0.5) * 18))), t = 1 - Math.exp(-d / far * 1.7) + (vn(wx, wy, 32, 16, seed) - 0.5) * 0.2 + Math.sin((wy + (vn(wx, wy, 32, 32, seed + 1) - 0.5) * 24) * 0.55) * 0.035, m = fbm(wx, wy, 32, 16, seed + 2);
        if (d < far && m > 0.62) t += (m - 0.6) * 1.6 * (1 - d / far);      // 水の下の、岩や藻のかげ
        return Math.max(0, Math.min(1, t));
      }, 1), r[0], r[1]);
    });
  }
  // 角ばった岩。pal = 暗い → 明るい。moss = こけの色の段（渡すと、上の面に生える）
  function boulder(w, h, pal, seed, moss) {
    var n = 7 + Math.floor(h2(seed, 1, 5) * 3), Rr = [], i; for (i = 0; i < n; i++) Rr.push(0.72 + h2(seed, i, 6) * 0.26);
    var c = bake(w, h, pal, function (x, y) {
      var dx = (x + 0.5 - w / 2) / (w / 2), dy = (y + 0.5 - h * 0.56) / (h * 0.5), a = (Math.atan2(dy, dx) / (Math.PI * 2) + 1) % 1 * n, k = Math.floor(a), f = a - k, r = Rr[k % n] + (Rr[(k + 1) % n] - Rr[k % n]) * f, d = Math.sqrt(dx * dx + dy * dy), q = h2(seed, 9, 7) * 0.4 - 0.2, t;
      if (dy > 0.72) return null; if (d > r) return null;
      t = dy < -0.18 + Math.abs(dx - q) * 0.4 ? 0.84 : dx < q + dy * 0.3 ? 0.54 : 0.28; t += (vn(x + seed * 13, y, 8, 8, seed) - 0.5) * 0.26 + (h2(x, y, seed) - 0.5) * 0.1; if (dy > 0.45) t -= 0.18;
      return d > r - 1.6 / (w / 2) ? (dx + dy > 0.2 ? 0.02 : t + 0.1) : t;
    }, 1);
    if (moss) { var g = c.getContext('2d'); g.globalCompositeOperation = 'source-atop'; g.drawImage(bake(w, h, moss, function (x, y) { var m = vn(x + seed * 17, y + seed * 7, 8, 8, 5) - y / h * 0.44; return m < 0.3 ? null : m * 1.5; }, 1), 0, 0); }
    return c;
  }
  // 雲: n 個のかたまり。lit = 明るい色、low = 下の影の色
  //   k = 大きさ（1 = 高さ 18 点ほど）
  function cloud(wd, n, low, lit, seed, side, k) {
    k = k || 1; var cw = Math.round(wd + 24 * k), ch = Math.round(24 * k), Q = [], q; for (q = 0; q < n; q++) Q.push([12 * k + wd * (q + 0.5) / n, (17 - Math.sin((q + 0.5) / n * Math.PI) * (4 + h2(q, 1, seed) * 5)) * k, (4 + h2(q, 2, seed) * 5) * k]);
    return bake(cw, ch, ramp(low, lit, 4), function (x, y) { var best = null, d, m; if (y > 18 * k) return null; for (m = 0; m < n; m++) { d = Math.pow(x - Q[m][0], 2) + Math.pow(y - Q[m][1], 2); if (d < Q[m][2] * Q[m][2]) { d = 0.62 - (y - Q[m][1]) / Q[m][2] * 0.5 + (x - Q[m][0]) / Q[m][2] * (side || 0); if (best === null || d > best) best = d; } } return best; }, 0.8);
  }
  // 空（色の段を、点でつなぐ）・日や月（まるい光の輪を 3 つ重ねる）
  function sky(g, w, h, cols, seed) { g.drawImage(bake(w, h, cols, function (x, y) { return y / h + (vn(x, y, 128, 16, seed || 3) - 0.5) * 0.07; }, 1), 0, 0); }
  function disc(g, cx, cy, r) { for (var y = -Math.ceil(r); y <= r; y++) { var q = r * r - y * y; if (q < 0) continue; var w = Math.floor(Math.sqrt(q)); g.fillRect(cx - w, cy + y, w * 2 + 1, 1); } }
  function sun(g, cx, cy, r, core, halo, a) { a = a || 1; [[2.7, 0.12], [2, 0.18], [1.45, 0.28]].forEach(function (k) { g.globalAlpha = k[1] * a; g.fillStyle = halo; disc(g, cx, cy, r * k[0]); }); g.globalAlpha = 1; g.fillStyle = core; disc(g, cx, cy, r); }
  // 遠くの海（横から見た帯）。cols = 暗い → 明るい。lx・lc = 光の道の中心と色
  function water(g, x0, y0, w, h, cols, seed, lx, lc) {
    g.drawImage(bake(w, h, cols, function (X, Y) { return 0.62 - Y / h * 0.34 + (vn(X, Y, 32, 4, seed) - 0.5) * 0.5 + (vn(X, Y, 16, 2, seed + 1) - 0.5) * 0.24 - (Y < 1 ? 0.3 : 0); }, 1), x0, y0);
    if (lx === undefined || lx === null) return; g.fillStyle = lc; for (var y = 1; y < h; y++) for (var i = 0; i < 4; i++) { var ww = 5 + y * 0.7, X0 = lx + (h2(y, i, seed) - 0.5) * ww * 2; g.globalAlpha = 0.7 * (1 - Math.abs(X0 - lx) / (ww * 1.2)); g.fillRect(X0 | 0, y0 + y, 2 + (h2(y, i, seed + 2) * 5 | 0), 1); } g.globalAlpha = 1;
  }
  // 遠くの山（ひだのある山はだ）。top(x) = 尾根の高さ（上から）。絵を返す
  function peak(w, h, pal, top, seed, mid) {
    mid = mid === undefined ? w / 2 : mid; var T = [], x; for (x = 0; x < w; x++) T.push(top(x));
    return bake(w, h, pal, function (X, Y) {
      var dd = Y - T[X]; if (dd < 0) return null; var sd = Math.max(-1, Math.min(1, (X - mid + (vn(dd, 3, 8, 8, seed + 5) - 0.5) * 16) / 15));
      return 0.52 + (vn(X - sd * dd * 0.55 + 768, dd * 0.6, 16, 128, seed) - 0.5) * 0.9 + (vn(X - sd * dd * 0.3 + 768, Y, 8, 32, seed + 1) - 0.5) * 0.36 - sd * 0.09 + (dd < 1.5 ? 0.3 : 0) + dd / h * 0.16;
    }, 1);
  }
  // ヤシの木。th = 幹の高さ、L = 葉の長さ、pal = 葉の色の段（暗い → 明るい 5 色）。足もとが (x, base) に来るように描く
  function palm(g, x, base, th, L, pal, seed, tr) {
    var q = seed % 5, H0 = Math.round(th / 6) * 6, key = 'palm|' + H0 + '|' + L + '|' + pal[0] + '|' + q, e = CACHE[key], y, k, i;
    if (!e) {
      var w = L * 2 + 20, h = H0 + L + 4, c = R.mk(w, h), a = c.getContext('2d'), Tk = tr || ['#4c3622', '#6e5034', '#92704c', '#b89468'], ox = w >> 1, lean = (h2(q, 1, 7) - 0.5) * H0 * 0.16, n = 12;
      var tx = function (v) { var u = v / H0; return ox + lean * u * u + Math.sin(u * 2.4 + q) * 1.6 - Math.sin(q) * 1.6; };
      for (y = 0; y < H0; y++) { var X = Math.round(tx(y)), wd = y < 3 ? 6 : 4, rg = y % 5 === 0; a.fillStyle = Tk[rg ? 0 : 1]; a.fillRect(X - (wd >> 1), h - 1 - y, wd, 1); a.fillStyle = Tk[rg ? 1 : 2]; a.fillRect(X - (wd >> 1), h - 1 - y, 2, 1); a.fillStyle = Tk[rg ? 2 : 3]; a.fillRect(X - (wd >> 1), h - 1 - y, 1, 1); }
      var cx = tx(H0), cy = h - H0, ord = []; for (k = 0; k < n; k++) ord.push(k); ord.sort(function (p, m) { return (p % 3) - (m % 3); });
      ord.forEach(function (kk) {
        var an = -Math.PI / 2 + (kk - (n - 1) / 2) * 0.46 + (h2(kk, q, 3) - 0.5) * 0.3, LL = L * (0.78 + h2(kk, q, 4) * 0.3), ly = kk % 3, up = Math.sin(an) < -0.75;
        for (i = 2; i <= LL; i += 0.7) {
          var t = i / LL, PX = Math.round(cx + Math.cos(an) * i), PY = Math.round(cy + Math.sin(an) * i * 0.7 + t * t * L * 0.6), ln = Math.round((1 + L * 0.2 * Math.sin(Math.PI * Math.min(1, t * 0.9 + 0.12))) * (up ? 0.7 : 1));
          a.fillStyle = pal[ly === 0 ? 0 : 1]; a.fillRect(PX, PY, 1, ln + 1); a.fillStyle = pal[ly === 0 ? 1 : ly === 1 ? 2 : 3]; a.fillRect(PX, PY, 1, Math.max(1, ln >> 1)); if (Math.floor(i) % 3 === 0) { a.fillStyle = pal[0]; a.fillRect(PX, PY + 1, 1, ln); } a.fillStyle = pal[ly === 0 ? 2 : ly === 1 ? 3 : 4]; a.fillRect(PX, PY, 1, 1);
        }
      });
      a.fillStyle = Tk[0]; a.fillRect(Math.round(cx) - 3, cy, 3, 3); a.fillRect(Math.round(cx) + 1, cy + 1, 3, 3); a.fillStyle = Tk[2]; a.fillRect(Math.round(cx) - 3, cy, 1, 1); a.fillRect(Math.round(cx) + 1, cy + 1, 1, 1);      // 実
      e = CACHE[key] = { c: c, ox: ox, h: h };
    }
    g.drawImage(e.c, Math.round(x - e.ox), Math.round(base - e.h));
  }
  // 広葉樹（幹と、葉のかたまり）。w・h = 葉の大きさ、th = 幹の見える高さ
  function tree(g, x, base, w, h, th, pal, seed, tr) {
    var Tk = tr || ['#3e2c1c', '#5e4630', '#806246'], y; for (y = 0; y < th + h * 0.4; y++) { var k = y < 4 ? 8 - y : 5; g.fillStyle = Tk[1]; g.fillRect(Math.round(x - k / 2), base - 1 - y, k, 1); g.fillStyle = Tk[2]; g.fillRect(Math.round(x - k / 2), base - 1 - y, 2, 1); g.fillStyle = Tk[0]; g.fillRect(Math.round(x + k / 2) - 1, base - 1 - y, 1, 1); }
    var b = CACHE['tree|' + w + '|' + h + '|' + pal.join() + '|' + seed % 6] || (CACHE['tree|' + w + '|' + h + '|' + pal.join() + '|' + seed % 6] = bush(w, h, pal, seed % 6 + 1)); g.drawImage(b, Math.round(x - w / 2), Math.round(base - th - h * 0.9));
  }
  // 波うちぎわの白い泡: y のまわりに、とぎれた線を n 本
  function foam(g, x0, x1, y, n, col, seed, a) {
    var x, k, Y; for (k = 0; k < n; k++) for (x = x0; x < x1; x += 2) { if (h2(x >> 3, k, seed) < 0.18 + k * 0.2) continue; Y = y + k * 5 + Math.round(Math.sin(x * 0.045 + k * 2) * 1.6 + (vn(x, k * 40, 16, 16, seed) - 0.5) * 5); g.globalAlpha = a * (1 - k * 0.24) * (0.6 + 0.4 * h2(x, k, seed)); g.fillStyle = col; g.fillRect(x, Y, 2, 1); if (h2(x, k, seed + 1) < 0.3) g.fillRect(x, Y + 1, 1, 1); } g.globalAlpha = 1;
  }
  R.Paint = { tex: tex, put: put, bake: bake, bush: bush, vn: vn, fbm: fbm, hash: h2, N: N, mix: mix, ramp: ramp, inShape: inShape, boulder: boulder, cloud: cloud, foam: foam, sea: sea, sky: sky, sun: sun, disc: disc, water: water, peak: peak, palm: palm, tree: tree };
})();

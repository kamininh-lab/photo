// 第6章 第3話「城山」：走る道から見える物だけを、まとめて描く（絵は変えずに、軽くする）
//   カメラは、いつも道の近くにいる。そこで「道の 8 m ごと（と、場面のカメラが通る所）に、見える物の番号」を、先に調べて表にしておく（si_mieru.js。作るのは tools/make_shiro_mieru.js）
//   見える家・箱・木・地面・道・遠い家を、1 つずつの列にまとめ、1 種類を 1〜4 回の命令で描く。もとの描き方（so_city.js など）は、ますの数だけ命令がいる
//   表に無い場所のカメラや、地図の形が表と合わないとき（M.sig がちがう）は、もとの描き方のまま。どちらでも、できる絵は同じ
//   UP.openMieru(軽い絵か) を待ってから、M = UP.newMatome(K, V)。M.jobs は、街・遠い陸・道・道ばたの物の、いちばん後。V.draw のはじめに M.look(cam)
(function (G) {
  'use strict';
  var UP = G.UP, CO = UP.CO, KD = 8, GN = 16, CELL = 8;      // 種類の数（0 家 1 箱 2 木 3 地面 4 道 5 遠い家 6 道ばたの物 7 山の道と、遠い山）・地面と道は、三角 16 こずつの組・表の 1 行は、道の 8 m

  // ---------- 前と同じ値を、もう一度 送る命令を、はぶく（K ができた、すぐ後に 1 回だけ） ----------
  //   値は、送り先（location）ごとに おぼえる。送り先は、描く式（program）ごとに別の物なので、まざらない
  UP.thrifty = function (gl) {
    function num(name, n) { var f = gl[name]; gl[name] = n === 1 ? function (l, a) { if (l && l.v !== a) { l.v = a; f.call(gl, l, a); } } : function (l, a, b, c, d) { if (!l) return; if (l.v === a && l.w === b && l.x === c && l.y === d) return; l.v = a; l.w = b; l.x = c; l.y = d; if (n === 2) f.call(gl, l, a, b); else if (n === 3) f.call(gl, l, a, b, c); else f.call(gl, l, a, b, c, d); }; }
    function vec(name, n) { var f = gl[name]; gl[name] = function (l, a) { if (!l) return; if (a.length !== n) { l.v = NaN; f.call(gl, l, a); return; } if (l.v === a[0] && l.w === a[1] && l.x === a[2] && (n < 4 || l.y === a[3])) return; l.v = a[0]; l.w = a[1]; l.x = a[2]; l.y = n < 4 ? undefined : a[3]; f.call(gl, l, a); }; }
    num('uniform1f', 1); num('uniform1i', 1); num('uniform2f', 2); num('uniform3f', 3); num('uniform4f', 4); vec('uniform3fv', 3); vec('uniform4fv', 4);
    var M4 = gl.uniformMatrix4fv; gl.uniformMatrix4fv = function (l, t, m) { if (!l) return; var i, o = l.m; if (m.length !== 16) { l.m = null; M4.call(gl, l, t, m); return; } if (o) { for (i = 0; i < 16; i++) if (o[i] !== m[i]) break; if (i === 16) return; } else o = l.m = new Float64Array(16); for (i = 0; i < 16; i++) o[i] = m[i]; M4.call(gl, l, t, m); };
  };

  UP.openMieru = async function (low) {
    var q = UP.MIERU && UP.MIERU[low ? 'l' : 'h'], a, u, i, o, T, k, n, v, d; UP.MIERU = null; UP.MT = null; if (!q || !G.DecompressionStream) return;
    a = atob(q); u = new Uint8Array(a.length); for (i = 0; i < a.length; i++) u[i] = a.charCodeAt(i); u = new Uint8Array(await new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());
    o = u[0] | u[1] << 8 | u[2] << 16 | u[3] << 24; T = JSON.parse(new TextDecoder().decode(u.subarray(4, 4 + o))); o += 4; T.K = []; function num() { var r = 0, s = 0, b; do { b = u[o++]; r += (b & 127) * Math.pow(2, s); s += 7; } while (b > 127); return r; }
    // 物ごとに：[前の番号との差, 見える区間の数, (前の区間のおわりからの差, 長さ − 1)…]
    for (k = 0; k < KD; k++) { n = num(); v = num(); d = { n: n, id: new Uint32Array(n), o: new Uint32Array(v), a: new Uint16Array(v), b: new Uint16Array(v) }; var p = -1, w = 0, j, m, e; for (i = 0; i < n; i++) { p = d.id[i] = p + 1 + num(); m = num(); for (j = 0, e = -1; j < m; j++, w++) { d.o[w] = i; d.a[w] = e + 1 + num(); e = d.b[w] = d.a[w] + num(); } } T.K.push(d); }
    d = {}; T.box.forEach(function (k, i) { d[k] = i; }); T.m = T.box.length; T.box = d; UP.MT = T;
  };

  UP.newMatome = function (K, V) {
    var gl = K.gl, C = V.city, F = V.far, R = V.road, T = C.trees, q = null, tab = UP.MT, M = { jobs: [], on: false, off: false, cell: -1, n: [], made: 0 }, S = null, ref = [0, 1e9, 0], cut = 0, KEY = new Float64Array(4096), OUT = new Uint32Array(1 << 16);
    UP.MT = null;

    // ---------- 物の番号：形を作った順。表を作る道具も、これを使う ----------
    //   目印の建物は、三角 8 こずつの組を「1 軒」と数える
    M.number = function () {
      var h = 2166136261, n = 0, b = 0, i, A, N; function mix(v) { h = Math.imul(h ^ (v & 65535), 16777619); h = Math.imul(h ^ (v >>> 16), 16777619); } q = C.core(); N = M.N = [0, 0, 0, 0, 0, 0, 0, 0]; A = q.A;
      A.forEach(function (g) {
        var L = [], P = g.v ? g.P : [], mk = C.marks.indexOf(g) >= 0, i; if (mk) for (i = 0; i < P.length; i += 4) { var e = P[Math.min(P.length, i + 4) - 1]; L.push([P[i][0], e[0] + e[1] - P[i][0]]); } else L = P; g.ob = L; g.h0 = N[0]; N[0] += L.length; g.b0 = N[1]; g.nx = g.f ? g.nb : 0; N[1] += g.nx; mix(Math.round(g.x * 8) + 1e6); mix(Math.round(g.z * 8) + 1e6); mix(L.length); mix(g.nx); for (i = 0; i < L.length; i++) mix(L[i][1]);
      });
      T.tiles.forEach(function (g) { g.t0 = N[2]; N[2] += g.n; mix(g.n); mix(g.x + 1e6); mix(g.z + 1e6); }); N[3] = Math.ceil(q.GR.I.length / 3 / GN); mix(q.GR.I.length); for (i = 0; i < q.GR.I.length; i += 997) mix(q.GR.I[i]); N[4] = Math.ceil(q.RD.I.length / 3 / GN); mix(q.RD.I.length); for (i = 0; i < q.RD.I.length; i += 499) mix(q.RD.I[i]);
      F.core().X.forEach(function (g) { g.f0 = N[5]; N[5] += g.n; mix(g.n); mix(g.x + 1e6); mix(g.z + 1e6); }); N[6] = V.lands.length; N[7] = R.L.length + 2; mix(N[6]); mix(N[7]); M.sig = (h >>> 0).toString(16); return M;
    };

    // ---------- 目の場所 → 表の行。道から はなれているときは、場面のカメラの ます。無ければ -1 ----------
    //   M.row = 道の上なら、道の 8 m ごとの番号（表を作る道具も使う）。h = 道の はしから、はみ出した長さ
    M.row = function (e) { var L = CO.on(e[0], e[2], 13), s, w, p, h, k; if (!L) return -1; s = L[0]; w = CO.yaw(s); p = CO.pos(s, L[1]); h = (e[0] - p[0]) * Math.sin(w) + (e[2] - p[2]) * Math.cos(w); k = e[1] - p[1]; return Math.abs(L[1]) < CO.w(s) + 2.6 && k > 0.8 && k < 9.6 && h > -7 && h < 2 ? Math.min(Math.ceil(CO.N / CELL) - 1, Math.floor(s / CELL)) : -1; };
    M.find = function (e) { var r = M.row(e), k; if (r >= 0) return r; k = tab.box[Math.floor(e[0] / 8) + '_' + Math.floor(e[1] / 6) + '_' + Math.floor(e[2] / 8)]; return k === undefined ? -1 : tab.n + k; };

    // ---------- 見える物の列を作る（1 回だけ） ----------
    function attr(L, st) { L.forEach(function (a) { gl.enableVertexAttribArray(a[0]); gl.vertexAttribPointer(a[0], a[1], a[2], a[3], st, a[4]); }); }
    function buf(t, d, u) { var b = gl.createBuffer(); gl.bindBuffer(t, b); gl.bufferData(t, d, u || gl.STATIC_DRAW); return b; }
    // 使いまわす列：描いている間に書きかえないように、3 つを順に使う。make(場所の列) は、列ごとの「つなぎ」を作る
    function ring(t, bytes, make) { var r = { i: 0, L: [] }, k; for (k = 0; k < 3; k++) { gl.bindVertexArray(null); var b = buf(t, Math.max(bytes, 64), gl.DYNAMIC_DRAW); r.L.push({ b: b, v: make(b) }); } gl.bindVertexArray(null); r.put = function (d, n) { r.i = (r.i + 1) % 3; var c = r.L[r.i]; gl.bindVertexArray(null); gl.bindBuffer(t, c.b); if (n) gl.bufferSubData(t, 0, d, 0, n); r.v = c.v; }; return r; }
    // 行ごとの、重さの合計の いちばん大きい値
    function most(k, wt) { var d = tab.K[k], D = new Float64Array(tab.n + tab.m + 1), i, m = 0, s = 0; for (i = 0; i < d.o.length; i++) { var w = wt ? wt(d.o[i]) : 1; D[d.a[i]] += w; D[d.b[i] + 1] -= w; } for (i = 0; i < D.length; i++) { s += D[i]; if (s > m) m = s; } return m; }
    function from(vao) { gl.bindVertexArray(vao); var b = gl.getVertexAttrib(0, gl.VERTEX_ATTRIB_ARRAY_BUFFER_BINDING), e = gl.getParameter(gl.ELEMENT_ARRAY_BUFFER_BINDING); gl.bindVertexArray(null); return [b, e]; }

    M.jobs.push(function () { // 家
      if (!tab) return; M.number(); if (M.sig !== tab.sg) { tab = null; return; } S = { h: {}, b: {}, t: {}, g: {}, r: {}, f: {} };
      var d = tab.K[0], A = q.A, i, j, k = 0, nv = 0, ni = 0, L = [], o; for (i = 0; i < d.n; i++) { while (k + 1 < A.length && A[k + 1].h0 <= d.id[i]) k++; L.push([A[k], A[k].ob[d.id[i] - A[k].h0]]); ni += L[i][1][1]; }
      var I = new Uint32Array(ni), O = S.h, rm = null, was = null, cap = 1 << 16, B = new ArrayBuffer(cap * 28), f = new Float32Array(B), u = new Uint32Array(B); O.s = new Uint32Array(d.n); O.n = new Uint32Array(d.n); O.x = new Float32Array(d.n); O.z = new Float32Array(d.n); O.rr = new Float32Array(d.n);
      for (i = 0, ni = 0; i < d.n; i++) { var g = L[i][0], a = L[i][1][0], n = L[i][1][1], x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; if (g !== was) { was = g; g.s16 = new Int16Array(g.V.buffer, g.V.byteOffset, g.V.byteLength >> 1); g.u32 = new Uint32Array(g.V.buffer, g.V.byteOffset, g.V.byteLength >> 2); rm = new Int32Array(g.V.byteLength / 20).fill(-1); }
        O.s[i] = ni; O.n[i] = n; for (j = a; j < a + n; j++) { var v = g.J[j], p = v * 10; if (rm[v] < 0) { if (nv >= cap) { cap *= 2; var B2 = new ArrayBuffer(cap * 28); new Uint8Array(B2).set(new Uint8Array(B)); B = B2; f = new Float32Array(B); u = new Uint32Array(B); } o = nv * 7; f[o] = g.s16[p] + g.x * 50; f[o + 1] = g.s16[p + 1]; f[o + 2] = g.s16[p + 2] + g.z * 50; f[o + 3] = g.s16[p + 3]; u[o + 4] = g.u32[v * 5 + 2]; u[o + 5] = g.u32[v * 5 + 3]; u[o + 6] = g.u32[v * 5 + 4]; rm[v] = nv++; } I[ni++] = rm[v]; o = g.s16[p] / 50; x0 = Math.min(x0, o); x1 = Math.max(x1, o); o = g.s16[p + 2] / 50; z0 = Math.min(z0, o); z1 = Math.max(z1, o); }
        O.x[i] = g.x + (x0 + x1) / 2; O.z[i] = g.z + (z0 + z1) / 2; O.rr[i] = Math.hypot(x1 - x0, z1 - z0) / 2; }
      O.I = I; var vb = buf(gl.ARRAY_BUFFER, new Uint8Array(B, 0, nv * 28)); O.R = ring(gl.ELEMENT_ARRAY_BUFFER, 4 * most(0, function (o) { return O.n[o]; }), function (b) { var v = gl.createVertexArray(); gl.bindVertexArray(v); gl.bindBuffer(gl.ARRAY_BUFFER, vb); attr([[0, 4, gl.FLOAT, false, 0], [1, 4, gl.BYTE, true, 16], [2, 2, gl.SHORT, false, 20], [3, 4, gl.UNSIGNED_BYTE, true, 24]], 28); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, b); return v; }); M.made += nv;
    });
    // 1 つずつの形を、たくさん置く物（箱・木・遠い家）：W = 1 つぶんの 4 バイトの数、fill(o, g, k, f, u, p) = 列 g の k 番目を、場所 p へ書く
    function many(O, k, list, base, W, fill, make) { var d = tab.K[k], i, j = 0, B = new ArrayBuffer(d.n * W * 4), f = new Float32Array(B), u = new Uint32Array(B); O.W = W; O.D = u; O.g = new Array(d.n); for (i = 0; i < d.n; i++) { while (j + 1 < list.length && list[j + 1][base] <= d.id[i]) j++; O.g[i] = list[j]; fill(i, list[j], d.id[i] - list[j][base], f, u, i * W); } O.f = f; O.R = ring(gl.ARRAY_BUFFER, 4 * W * most(k), make); }
    function inst(at) { return function (b) { var v = gl.createVertexArray(); gl.bindVertexArray(v); at(b); return v; }; }
    M.jobs.push(function () { // 箱・木・遠い家
      if (!tab) return; var X = F.core().X, b3 = null, b4, c = T.core(), id; q.A.forEach(function (g) { if (g.f && !b3) b3 = from(g.f); }); b4 = from(X[0].v); id = from(T.tiles[0].v);
      many(S.b, 1, q.A, 'b0', 9, function (i, g, k, f, u, p) { var B = g.B.buffer || g.B, a = g.B.byteOffset || 0, s = new Int16Array(B, a + k * 20, 10), w = new Uint16Array(B, a + k * 20, 10), y = new Uint8Array(B, a + k * 20, 20); f[p] = s[0] + g.x * 50; f[p + 1] = s[1]; f[p + 2] = s[2] + g.z * 50; f[p + 3] = s[3]; f[p + 4] = w[4]; f[p + 5] = w[5]; f[p + 6] = w[6]; u[p + 7] = y[14] | y[15] << 8; u[p + 8] = (y[16] | y[17] << 8 | y[18] << 16 | y[19] << 24) >>> 0; },
        inst(function (b) { gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, b3[1]); gl.bindBuffer(gl.ARRAY_BUFFER, b3[0]); attr([[0, 3, gl.FLOAT, false, 0]], 12); gl.bindBuffer(gl.ARRAY_BUFFER, b); attr([[1, 4, gl.FLOAT, false, 0], [2, 3, gl.FLOAT, false, 16], [4, 4, gl.UNSIGNED_BYTE, false, 28], [3, 4, gl.UNSIGNED_BYTE, true, 32]], 36); [1, 2, 3, 4].forEach(function (k) { gl.vertexAttribDivisor(k, 1); }); }));
      many(S.t, 2, T.tiles, 't0', 6, function (i, g, k, f, u, p) { var B = g.B.buffer, a = g.B.byteOffset + k * 16, s = new Int16Array(B, a, 8), y = new Uint8Array(B, a, 16); f[p] = s[0] + g.x * 50; f[p + 1] = s[1]; f[p + 2] = s[2] + g.z * 50; f[p + 3] = s[3]; f[p + 4] = s[4]; u[p + 5] = (y[10] | y[11] << 8 | y[12] << 16 | y[13] << 24) >>> 0; },
        inst(function (b) { gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, c.IB); gl.bindBuffer(gl.ARRAY_BUFFER, c.VB); attr([[0, 4, gl.FLOAT, false, 0], [1, 4, gl.FLOAT, false, 16]], 32); gl.bindBuffer(gl.ARRAY_BUFFER, b); tree(0); [2, 3, 4].forEach(function (k) { gl.enableVertexAttribArray(k); gl.vertexAttribDivisor(k, 1); }); }));
      many(S.f, 5, X, 'f0', 5, function (i, g, k, f, u, p) { var s = new Int16Array(g.B, k * 12, 4), y = new Uint8Array(g.B, k * 12, 12); f[p] = s[0] + g.x0; f[p + 1] = s[1] + g.z0; f[p + 2] = s[2]; f[p + 3] = s[3]; u[p + 4] = (y[8] | y[9] << 8 | y[10] << 16 | y[11] << 24) >>> 0; },
        inst(function (b) { gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, b4[1]); gl.bindBuffer(gl.ARRAY_BUFFER, b4[0]); attr([[0, 3, gl.FLOAT, false, 0]], 12); gl.bindBuffer(gl.ARRAY_BUFFER, b); attr([[1, 4, gl.FLOAT, false, 0], [2, 4, gl.UNSIGNED_BYTE, false, 16]], 20); [1, 2].forEach(function (k) { gl.vertexAttribDivisor(k, 1); }); }));
    });
    function tree(o) { gl.vertexAttribPointer(2, 4, gl.FLOAT, false, 24, o); gl.vertexAttribPointer(3, 1, gl.FLOAT, false, 24, o + 16); gl.vertexAttribPointer(4, 4, gl.UNSIGNED_BYTE, false, 24, o + 20); }
    M.jobs.push(function () { // 地面と道：もとの頂点のまま、番号の列だけを作る。道は、重ねる順（番号の順）をまもる
      if (!tab) return; [[S.g, 3, q.GR, function () { attr([[0, 3, gl.FLOAT, false, 0], [1, 4, gl.BYTE, true, 12]], 16); }], [S.r, 4, q.RD, function () { attr([[0, 2, gl.FLOAT, false, 0], [3, 4, gl.UNSIGNED_BYTE, true, 8]], 12); }]].forEach(function (z) {
        var O = z[0], d = tab.K[z[1]], I = z[2].I, vb = from(z[2].v)[0], i, n = 0; O.s = new Uint32Array(d.n); O.n = new Uint32Array(d.n); for (i = 0; i < d.n; i++) { O.s[i] = n; O.n[i] = Math.min(I.length, (d.id[i] + 1) * GN * 3) - d.id[i] * GN * 3; n += O.n[i]; } O.I = new Uint32Array(n); for (i = 0; i < d.n; i++) O.I.set(I.subarray(d.id[i] * GN * 3, d.id[i] * GN * 3 + O.n[i]), O.s[i]);
        O.R = ring(gl.ELEMENT_ARRAY_BUFFER, 8 * most(z[1], function (o) { return O.n[o]; }), function (b) { var v = gl.createVertexArray(); gl.bindVertexArray(v); gl.bindBuffer(gl.ARRAY_BUFFER, vb); z[3](); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, b); return v; }); });
      // 水の上にかかる道（橋・岸壁）：組の中の、その道の三角だけ（となりの ますの三角まで奥ゆきを書くと、7 cm 高い歩道が、すみの暗さを変えてしまう）
      var d = tab.K[4], O = S.r, W = O.w = new Array(d.n), i; q.RD.g.forEach(function (g) { for (var k = 0; k < q.RD.t.length; k++) if (q.RD.t[k].w && g[2 * k + 1]) for (i = 0; i < d.n; i++) { var c = d.id[i] * GN * 3, a = Math.max(c, g[2 * k]), b = Math.min(c + O.n[i], g[2 * k] + g[2 * k + 1]); if (b > a) (W[i] = W[i] || []).push([O.s[i] + a - c, b - a]); } });
      M.ready = true;
    });
    M.jobs.push(function () { if (UP.KEEP) return; q = q || C.core(); q.A.forEach(function (g) { g.V = g.B = g.s16 = g.u32 = g.ob = null; }); T.tiles.forEach(function (g) { g.B = null; }); F.core().X.forEach(function (g) { g.B = null; }); q.GR.I = q.RD.I = null; });      // もう使わない写しを、すてる

    // ---------- 行がかわったとき：見える物を、手前から ならべなおす ----------
    function room(n) { if (OUT.length < n) { var o = OUT; OUT = new Uint32Array(Math.max(n, o.length * 2)); OUT.set(o); } } function keys(n) { if (KEY.length < n) { var o = KEY; KEY = new Float64Array(Math.max(n, o.length * 2)); KEY.set(o); } }
    function sweep(k, c, f) { var d = tab.K[k], a = d.a, b = d.b, o = d.o, i, n = a.length; for (i = 0; i < n; i++) if (a[i] <= c && c <= b[i]) f(o[i]); }
    function near(k, c, dist) { var n = 0, d; sweep(k, c, function (o) { d = dist(o); if (d === null) return; keys(n + 1); KEY[n++] = Math.floor(Math.max(0, d + 60) * 16) * 2097152 + o; }); KEY.subarray(0, n).sort(); return n; }
    function indexes(O, k, c, only) { var p = 0; sweep(k, c, function (o) { if (only && !only[o]) return; var a = O.s[o], n = O.n[o], j; room(p + n); for (j = 0; j < n; j++) OUT[p + j] = O.I[a + j]; p += n; }); return p; }
    function build(c, e, ct) {
      var O, n, i, j, o, p, x = e[0], y = e[1], z = e[2], SL = 14; cut = ct; ref = [x, y, z];      // SL = つぎに ならべなおすまでに、目が動く分
      O = S.h; n = near(0, c, function (o) { return Math.hypot(O.x[o] - x, O.z[o] - z) - O.rr[o]; }); for (i = 0, p = 0; i < n; i++) { o = KEY[i] % 2097152; var a = O.s[o], m = O.n[o]; room(p + m); for (j = 0; j < m; j++) OUT[p + j] = O.I[a + j]; p += m; } O.R.put(OUT, p); O.c = p;
      function pour(O, n) { var W = O.W, D = O.D; room(n * W); for (i = 0, p = 0; i < n; i++) { o = (KEY[i] % 2097152) * W; for (j = 0; j < W; j++) OUT[p++] = D[o + j]; } O.R.put(OUT, p); O.c = n; }
      q.A.forEach(function (g) { g.bd = Math.hypot(g.x - x, g.z - z) - g.r - SL <= (g.bf || C.boxFar) * ct; }); O = S.b; pour(O, near(1, c, function (o) { return O.g[o].bd ? Math.hypot(O.f[o * 9] / 50 - x, O.f[o * 9 + 2] / 50 - z) : null; }));
      // 木：近さで、葉のかたまりの数（15・5・1）と、幹を出すかが決まる。手前から順なので、はじめの何本か、で分けられる
      var L = T.core().d, d0 = L[0] * ct + SL, d1 = L[1] * ct + SL, df = L[2] * (0.4 + 0.6 * ct) + SL, B = [0, 0, 0, 0]; O = S.t; n = near(2, c, function (o) { o *= 6; var d = Math.hypot(O.f[o] / 50 - x, O.f[o + 1] / 50 + O.f[o + 4] * 0.006 - y, O.f[o + 2] / 50 - z); return d > df ? null : d; }); for (i = 0; i < n; i++) { var d = Math.floor(KEY[i] / 2097152) / 16 - 60; if (d < d0) B[0]++; if (d < d1) B[1]++; if (d < d1 * 0.6 + 60) B[3]++; } B[2] = n; O.B = B; pour(O, n);
      O = S.f; F.core().X.forEach(function (g) { g.nn = Math.ceil(g.n * (C.LO ? 0.5 : 1) * (1 - 0.62 * UP.sm(3200, 7000, Math.max(0, Math.hypot(g.x - x, g.z - z) - 500)))); }); var id = tab.K[5].id; pour(O, near(5, c, function (o) { return id[o] - O.g[o].f0 < O.g[o].nn ? Math.hypot(O.f[o * 5] - x, O.f[o * 5 + 1] - z) : null; }));
      n = indexes(S.g, 3, c); S.g.R.put(OUT, n); S.g.c = n; n = indexes(S.r, 4, c); S.r.c = n; var k = 0; sweep(4, c, function (o) { if (S.r.w[o]) S.r.w[o].forEach(function (z) { room(n + k + z[1]); for (j = 0; j < z[1]; j++) OUT[n + k + j] = S.r.I[z[0] + j]; k += z[1]; }); }); S.r.R.put(OUT, n + k); S.r.c2 = k;
      V.lands.forEach(function (g) { g.hid = !g.run; }); sweep(6, c, function (o) { V.lands[tab.K[6].id[o]].hid = false; }); R.L.forEach(function (g) { g.hid = true; }); F.no = 3; sweep(7, c, function (o) { o = tab.K[7].id[o]; if (o < 2) F.no &= ~(1 << o); else R.L[o - 2].hid = false; }); M.no = F.no; F.no = 0;
    }
    M.look = function (cam) {
      var e = cam.eye, c, ct = C.cut || 1; if (!M.ready || M.off) c = -1; else c = M.find(e); if (c < 0) { if (M.on || M.on === null) { V.lands.forEach(function (g) { g.hid = false; }); R.L.forEach(function (g) { g.hid = false; }); } M.on = false; M.cell = -1; return; }
      if (c !== M.cell || ct !== cut || Math.hypot(e[0] - ref[0], e[1] - ref[1], e[2] - ref[2]) > 13) { build(c, e, ct); M.cell = c; M.n++; } M.on = true;
    };

    // ---------- 描く ----------
    function tri(O, n, a) { if (!n) return; gl.bindVertexArray(O.R.v); gl.drawElements(gl.TRIANGLES, n, gl.UNSIGNED_INT, (a || 0) * 4); C.calls++; C.drawn += n / 3; }
    // 順番と設定は、もとの C.draw と同じ：建物 → 地面の奥ゆきだけ → 木 → 地面と道の色 → 車と人
    C.fast = function (cam, s, t) {
      if (!M.on) return false; var U, T2 = C.T; gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.depthMask(true); gl.disable(gl.BLEND); gl.enable(gl.CULL_FACE); gl.cullFace(gl.BACK); gl.frontFace(gl.CCW); C.bind();
      if (S.h.c) { C.set(q.PW, cam, s, t); gl.uniform3f(q.PW.u.uO, 0, 0, 0); tri(S.h, S.h.c); } if (S.b.c) { C.set(q.PB, cam, s, t); gl.uniform3f(q.PB.u.uO, 0, 0, 0); gl.bindVertexArray(S.b.R.v); gl.drawElementsInstanced(gl.TRIANGLES, 18, gl.UNSIGNED_SHORT, 0, S.b.c); C.calls++; C.drawn += S.b.c * 6; }
      gl.useProgram(q.PZ.p); gl.uniformMatrix4fv(q.PZ.u.uVP, false, cam.vp); gl.colorMask(false, false, false, false); gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(1, 4); tri(S.g, S.g.c); gl.disable(gl.POLYGON_OFFSET_FILL); gl.colorMask(true, true, true, true);
      T.draw(cam, s, t, K.target && K.fx.n > 1); C.calls += T.calls; C.drawn += T.drawn;
      C.set(q.PG, cam, s, t); U = q.PG.u; gl.activeTexture(gl.TEXTURE5); gl.bindTexture(gl.TEXTURE_2D, T2.pl); gl.uniform1i(U.uPl, 5); gl.activeTexture(gl.TEXTURE6); gl.bindTexture(gl.TEXTURE_2D, T2.fl); gl.uniform1i(U.uFl, 6); gl.uniform2f(U.uPr, 3000, C.far); tri(S.g, S.g.c);
      if (S.r.c) { C.set(q.PR, cam, s, t); gl.depthMask(false); tri(S.r, S.r.c); gl.depthMask(true); if (S.r.c2) { gl.colorMask(false, false, false, false); tri(S.r, S.r.c2, S.r.c); gl.colorMask(true, true, true, true); } }
      gl.bindVertexArray(null); if (C.nori) { C.nori.draw(cam, s, t); C.calls += C.nori.calls; C.drawn += C.nori.drawn; } gl.activeTexture(gl.TEXTURE0); return true;
    };
    T.fast = function (ac) {
      if (!M.on) return false; var B = S.t.B, U = T.core().P.u; if (!S.t.c) { gl.enable(gl.CULL_FACE); gl.activeTexture(gl.TEXTURE0); return true; } gl.uniform3f(U.uO, 0, 0, 0); if (ac) gl.enable(gl.SAMPLE_ALPHA_TO_COVERAGE); gl.bindVertexArray(S.t.R.v); gl.bindBuffer(gl.ARRAY_BUFFER, S.t.R.L[S.t.R.i].b);
      function go(a, b, k, off) { if (b <= a) return; tree(a * 24); gl.drawElementsInstanced(gl.TRIANGLES, k, gl.UNSIGNED_SHORT, off || 0, b - a); T.calls++; T.drawn += k / 3 * (b - a); }
      go(0, B[0], 90); go(B[0], B[1], 30); go(B[1], B[2], 6); go(0, B[3], 6, 15 * 12); if (ac) gl.disable(gl.SAMPLE_ALPHA_TO_COVERAGE); gl.enable(gl.CULL_FACE); gl.bindVertexArray(null); gl.activeTexture(gl.TEXTURE0); return true;
    };
    F.fast = function (cam, s, t) {
      if (!M.on) return false; F.calls = F.drawn = 0; gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.depthMask(true); gl.disable(gl.BLEND); gl.disable(gl.CULL_FACE); var P = F.core();
      if (S.f.c) { C.bind(); C.set(P.PX, cam, s, t); gl.uniform3f(P.PX.u.uO, 0, 0, 0); gl.bindVertexArray(S.f.R.v); gl.drawElementsInstanced(gl.TRIANGLES, 18, gl.UNSIGNED_SHORT, 0, S.f.c); F.calls++; F.drawn += S.f.c * 6; gl.bindVertexArray(null); }
      if (M.no !== 3) { F.no = M.no; F.shapes(cam, s, t); F.no = 0; F.calls += M.no ? 1 : 2; F.drawn += (M.no & 1 ? 0 : P.QJ / 3) + (M.no & 2 ? 0 : P.QY / 3); } gl.enable(gl.CULL_FACE); return true;
    };
    return M;
  };
})(typeof window !== 'undefined' ? window : globalThis);

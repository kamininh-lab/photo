// 第6章 外伝「白い頁」：姫を立たせる（動き・つなぎ・顔・本）
(function () {
  'use strict';
  var KO = window.KO, KV = window.KV, F = window.FACE, cl = KO.cl; function ease(t) { return t * t * (3 - 2 * t); }
  KO.newHime = function (K, js) {
    var f = K.figs.hime, g = { id: 'hime', f: f, by: {}, x: 0, y: 0, z: 0, yaw: 0, t: 0, m: null, fk: 1, fd: 0.5, rate: 1, face: 'auto', lip: '', book: 1, hip: [0, 0.8, 0], head: [0, 1.4, 0] }, N, snap, SZ = 768, A = []; K.use(f); N = f.nodes; snap = new Float32Array(N.length * 10);
    Object.keys(K.anims).forEach(function (n) { var a = K.anims[n], x = a.x; g.by[x.id] = { id: x.id, loop: !!x.loop, dur: x.dur || a.dur, face: x.face || [[0, 'normal']], a: a }; }); js.meshes.forEach(function (m) { m.primitives.forEach(function (p) { for (var k in p.attributes) js.accessors[p.attributes[k]].arr = null; js.accessors[p.indices].arr = null; }); });
    g.play = function (id, o) { o = o || {}; if (!g.by[id] || g.m && g.m.id === id && !o.again) { g.rate = o.rate || g.rate; return; } if (g.m && o.fade !== 0) { N.forEach(function (n, i) { var b = i * 10, k; for (k = 0; k < 3; k++) { snap[b + k] = n.t[k]; snap[b + 7 + k] = n.s[k]; } for (k = 0; k < 4; k++) snap[b + 3 + k] = n.r[k]; }); g.fk = 0; g.fd = o.fade || 0.5; } g.m = g.by[id]; g.t = o.from || 0; g.rate = o.rate || 1; };
    g.tick = function (dt) { g.t += dt * g.rate; if (g.m.loop) g.t %= g.m.dur; else g.t = Math.min(g.t, g.m.dur); g.fk = Math.min(1, g.fk + dt / g.fd); };
    g.pose = function () {
      K.place(f, g.x, g.z, g.yaw, g.y, 0, 0); K.use(f); K.rest(); K.sample(g.m.a, g.t); if (g.fk < 1) { var w = ease(g.fk), v = 1 - w; N.forEach(function (n, i) { var b = i * 10, k, r = n.r, u; for (k = 0; k < 3; k++) { n.t[k] = snap[b + k] * v + n.t[k] * w; n.s[k] = snap[b + 7 + k] * v + n.s[k] * w; } u = snap[b + 3] * r[0] + snap[b + 4] * r[1] + snap[b + 5] * r[2] + snap[b + 6] * r[3] < 0 ? -w : w; for (k = 0; k < 4; k++) r[k] = snap[b + 3 + k] * v + r[k] * u; u = 1 / (Math.hypot(r[0], r[1], r[2], r[3]) || 1); for (k = 0; k < 4; k++) r[k] *= u; }); }
      if (K.byName.book) { var s = K.byName.book.s, q = Math.max(0.001, g.book); s[0] = Math.min(s[0], q); s[1] = Math.min(s[1], q); s[2] = Math.min(s[2], q); } if (K.byName.face_normal) { s = K.byName.face_normal.s; s[0] = s[1] = s[2] = 1; } K.update();
      var h = K.byName.hips.w, e = K.byName.head.w; g.hip = K.toWorld(f, [h[12], h[13], h[14]]); g.head = K.toWorld(f, [e[12], e[13] + 0.1, e[14]]); if (K.byName.book) { h = K.byName.book.w; g.bookP = K.toWorld(f, [h[12], h[13], h[14]]); } };
    // ---- 顔 ----
    var cur, from, to = 'normal', k = 1, blink = 0, wait = 2, sig = '', view; function get(n) { return F.get(n, 'hime'); }
    [[1, F.draw], [3, F.drawOver]].forEach(function (q) { var p = f.prims.find(function (p) { return p.x.face === q[0]; }); if (!p || !q[1]) return; var c = document.createElement('canvas'); c.width = c.height = SZ; A.push({ p: p, c: c, x: c.getContext('2d', { alpha: q[0] === 3 }), draw: q[1] }); });
    function paint() { A.forEach(function (o) { o.draw.call(F, o.x, SZ, view || cur, 'hime'); o.t = o.p.over = K.texture(o.c, { tex: o.t, clamp: 1 }); }); } cur = get('normal'); paint();
    g.look = function (dt) {
      var L = g.m.face, w = L[0][1], i; for (i = 0; i < L.length; i++) if (L[i][0] <= g.t + 1e-4) w = L[i][1]; if (g.face !== 'auto') w = g.face; if (w !== to) { from = cur; to = w; k = 0; } if (k < 1) { k = Math.min(1, k + dt / 0.24); cur = k >= 1 ? get(to) : F.mix(from || cur, get(to), ease(k)); }
      var b = 0; if (cur.open > 0.3) { wait -= dt; if (wait <= 0) { blink += dt; b = blink < 0.08 ? blink / 0.08 : blink < 0.12 ? 1 : Math.max(0, 1 - (blink - 0.12) / 0.15); if (blink > 0.27) { blink = b = 0; wait = 2.4 + Math.random() * 3.8; } } } view = cur; if (b > 0) { view = Object.assign({}, cur); view.open = cur.open * (1 - b); if (typeof cur.openR === 'number') view.openR = cur.openR * (1 - b); view.by = cur.by - 1.2 * b; }
      if (g.lip) view = F.say(view, g.lip, 1, 'hime'); var s = ''; for (var n in view) s += typeof view[n] === 'number' ? view[n].toFixed(2) + ',' : ''; if (s !== sig) { sig = s; paint(); } };
    g.play('hold', { fade: 0 }); return g;
  };
})();

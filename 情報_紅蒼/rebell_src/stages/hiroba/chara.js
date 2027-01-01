// 人物の入れもの：動きの再生・つなぎ・表情・技の光。体の場所（x, y, z, 向き）は play.js が決め、ここは「その場所に、その姿で立たせる」だけ
(function () {
  'use strict';
  var CB = window.CHARB = {}, F = window.FACE;
  function cl(x, a, b) { return x < a ? a : x > b ? b : x; }
  function ease(t) { return t * t * (3 - 2 * t); }
  // 体が前へ出る動き：腰の通り道の分だけ、体の場所を進める（見た目の足もとは動かない）。phys = 進む速さは play.js が決める
  //   ふたりでする動き（p_…）も、体の場所を動きに合わせて進める（play.js の「ふたりで」が、はじめの立ち位置を決める）
  var RM = { tech1: 1, tech2: 1, tech3: 1, tech4: 1, tech5: 1, tech6: 1, tech7: 1, combo: 1, shot: 1, dash: 1, slide: 1, roll: 1, backstep: 1, dodge: 1, guard: 1, hit: 1, blow: 1, down: 1, recover: 1, airtech: 1 }, PHYS = { dash: 1, slide: 1 }, AIR = { jump: 1, airtech: 1, land: 1, djump: 1, fall: 1 };
  var BASE = { idle: 1, stance: 1, walk: 1, run: 1 };      // 立つ・歩く・走る。まばたきと、たたかいの顔（g.mood）は、ここだけ
  // 動きの中の光に、音をつける。[時刻, 音の名前, 大きさ]。n = 漫符の名前
  var SE = { clap: ['clap', 1], quake: ['boom', 1], fang: ['stab', 0.8], fangs: ['stab', 1.1], wave: ['swing', 0.9], cutburst: ['hitL', 0.8], xburst: ['cross', 0.9], vanish: ['blink', 0.8], beam: ['guard', 0.8], lance: ['dash', 0.7] };
  function sounds(ev) {
    var L = []; ev.forEach(function (e) { var t = e.t === undefined ? Math.max(0, e.t0) : e.t; if (e.k === 'mark') L.push([t, e.n === 'pan' ? 'clap' : e.n === 'zzz' ? 'snooze' : 'pop', e.n === 'pan' ? 0.7 : 0.6]); else if (e.k === 'rain') e.p.forEach(function (q) { L.push([q[0], 'ice', 0.7]); }); else if (e.k === 'chain') { L.push([e.thr, 'chain', 1]); L.push([e.pull, 'chain', 0.7]); } else if (SE[e.k]) L.push([t, SE[e.k][0], SE[e.k][1] * (e.k === 'quake' ? Math.min(1.2, 0.4 + 0.5 * e.a) : 1)]); }); return L;
  }

  CB.create = function (K, id, js) {
    var gl = K.gl, f = K.figs[id], g = { id: id, f: f, by: {}, list: [], x: 0, y: 0, z: 0, yaw: 0, spin: 0, lean: 0, pit: 0, sy: 0, m: null, t: 0, rate: 1, fk: 1, fd: 0.14, O: [0, 0, 0], so: [0, 0, 0], X: [], live: null, ly: 0, lx: 0, bk: 0, gone: false, face: 'auto', res: 512, hot: 0, head: [0, 1.3, 0], hip: [0, 0.8, 0] }, i, sc = 1; K.use(f);
    var eye = eyeAt(); for (i = 0; i < 3; i++) { var X = window.FXV.create(K, id); X.eye = eye; X.busy = 0; X.tt = 0; X.fr = null; X.ghosts = i === 0; g.X.push(X); }
    Object.keys(K.anims).forEach(function (n) {
      var a = K.anims[n], x = a.x; sc = x.sc || 1; if (x.fx) x.fx = x.fx.filter(function (e) { return e.k !== 'guide' && x.id !== 'djump'; }); if (x.id === 'tech7' && id === 'kurenai') x.fx.push({ k: 'fangs', t: 1.22, z0: 0.85, z1: 2.25, n: 7, h: 0.98 });      // 広場では、まとのある前へも、牙がのびる
      g.X[0].set(a); var c = a.fxc, m = { id: x.id, name: n, group: x.group, loop: !!x.loop, dur: x.dur || a.dur, face: x.face || [[0, 'normal']], a: a, path: c.path, cuts: c.cuts.filter(function (b) { return !b.q.soft; }).map(function (b) { return [b.q.t0, b.q.t1]; }), fx: !!(c.ev.length || c.cuts.length), rm: !!RM[x.id] || !!x.pair, phys: !!PHYS[x.id], air: !!AIR[x.id], pair: x.pair || null, hide: x.hide || null, sn: sounds(c.ev) }; g.list.push(m); g.by[m.id] = m;
    });
    g.hs = g.by.idle.path[0][2]; g.sc = sc; var root = K.byName.root, ri = f.nodes.indexOf(root), N = f.nodes.length, snap = new Float32Array(N * 10), neck = K.byName.neck, head = K.byName.head, fn = K.byName.face_normal;
    js.meshes.forEach(function (m) { m.primitives.forEach(function (p) { for (var k in p.attributes) js.accessors[p.attributes[k]].arr = null; js.accessors[p.indices].arr = null; var x = p.extras || {}; [x.lod, x.sil].forEach(function (q) { if (q !== undefined) js.accessors[q].arr = null; }); }); });
    function eyeAt() { var nd = js.nodes.find(function (n) { return n.name === 'face_normal'; }), p = js.meshes[nd.mesh].primitives[0].attributes, P = js.accessors[p.POSITION].arr, U = js.accessors[p.TEXCOORD_0].arr, E = F.WHO[id].E, u = 0.5 + F.WHO[id].x / F.W, v = 1 - (E - F.Y0) / F.W, b = 0, d = 9; for (var i = 0; i < U.length / 2; i++) { var q = Math.hypot(U[i * 2] - u, U[i * 2 + 1] - v); if (q < d) { d = q; b = i; } } return [Math.abs(P[b * 3]), P[b * 3 + 1], P[b * 3 + 2]]; }

    // ---- 腰の通り道 ----
    function path(m, t) { var L = m.path, x = cl(t * 60, 0, L.length - 1), i = Math.min(Math.floor(x), L.length - 2), w = x - i, a = L[i], b = L[i + 1]; return [a[0] + (b[0] - a[0]) * w, a[1] + (b[1] - a[1]) * w, a[2] + (b[2] - a[2]) * w]; }
    g.path = path;
    // 体の場所から見た、動きの原点（横・前・高さ）
    function origin(m, t) { var p = path(m, t), o = [0, 0, 0]; if (m.rm) { o[0] = -p[0]; o[1] = -p[1]; } if (m.air) o[2] = -Math.max(0, p[2] - g.hs); o[1] -= g.bk; return o; }
    // ---- 動きを始める。from = 始める時刻、fade = 前の姿からのつなぎ（秒） ----
    g.play = function (id, o) {
      o = o || {}; var m = g.by[id], N2 = f.nodes, k; if (!m) return;
      if (g.m && o.fade !== 0) { for (var i = 0; i < N; i++) { var n = N2[i], b = i * 10; for (k = 0; k < 3; k++) { snap[b + k] = n.t[k]; snap[b + 7 + k] = n.s[k]; } for (k = 0; k < 4; k++) snap[b + 3 + k] = n.r[k]; } g.so = g.O.slice(); g.fk = 0; g.fd = o.fade || 0.14; } else g.fk = 1;
      if (g.live) { g.live.stop(g.t); g.live.fr = { m: new Float32Array(f.m), x: f.x, y: f.y, z: f.z, c: f.c, s: f.s }; g.live.busy = 2.8; g.live = null; }
      g.m = m; g.t = Math.min(o.from || 0, m.dur); g.rate = o.rate === undefined ? 1 : o.rate; g.laps = 0;
      if (m.fx) { var X = g.X[0]; for (i = 1; i < 3; i++) if (g.X[i].busy < X.busy) X = g.X[i]; X.set(m.a, true); X.busy = 9; X.fr = null; X.tt = g.t; g.live = X; X.mute = o.from || 0; if (X.mute > 0.02) { X.ev = X.ev.filter(function (e) { return (e.t1 === undefined ? e.t : e.t1) >= X.mute - 0.05; }); } }
    };
    // ---- 時間を進める。体が前へ出た分（その人の向きで、横・前）を返す ----
    g.tick = function (dt) {
      var m = g.m, t0 = g.t, d = [0, 0]; g.t += dt * g.rate; if (m.loop) { while (g.t >= m.dur) { g.t -= m.dur; g.laps++; } while (g.t < 0) g.t += m.dur; } else g.t = cl(g.t, 0, m.dur); if (g.fk < 1) g.fk = Math.min(1, g.fk + dt / g.fd);
      if (m.rm && !m.phys) { var a = path(m, t0), b = path(m, g.t); d = [b[0] - a[0], b[1] - a[1]]; } g.pt = t0; g.X.forEach(function (X) { if (X === g.live) X.tt = g.t; else if (X.busy > 0) { X.busy -= dt; X.tt += dt; } }); g.live2 = null; return d;
    };
    // 大鎌を出す・しまうときのつなぎ：にぎった手の中で大きさを変える（手からはなれた所で、小さくなって うかないように）
    var wi = id === 'kurenai' ? f.nodes.indexOf(K.byName.scythe) : -1, GRIP = [-0.009, -0.054, 0];
    function grip(n, b, w) { var out = n.s[0] < 0.5, e = Math.max(0.001, out ? 1 - w * 1.8 : w * 1.8 - 0.8), k; if (out) { for (k = 0; k < 3; k++) n.t[k] = snap[b + k]; for (k = 0; k < 4; k++) n.r[k] = snap[b + 3 + k]; } for (k = 0; k < 3; k++) { n.t[k] = GRIP[k] + (n.t[k] - GRIP[k]) * e; n.s[k] = e; } }
    function mix(w) {
      var L = f.nodes, O = g.O, s0 = (g.so[0] - O[0]) / sc, s1 = (g.so[2] - O[2]) / sc, s2 = (g.so[1] - O[1]) / sc; for (var i = 0; i < N; i++) {
        var n = L[i], b = i * 10, t = n.t, r = n.r, s = n.s, x = snap[b], y = snap[b + 1], z = snap[b + 2]; if (i === wi && s[0] < 0.5 !== snap[b + 7] < 0.5) { grip(n, b, w); continue; } if (i === ri) { x += s0; y += s1; z += s2; } t[0] = x + (t[0] - x) * w; t[1] = y + (t[1] - y) * w; t[2] = z + (t[2] - z) * w; s[0] = snap[b + 7] + (s[0] - snap[b + 7]) * w; s[1] = snap[b + 8] + (s[1] - snap[b + 8]) * w; s[2] = snap[b + 9] + (s[2] - snap[b + 9]) * w;
        var q0 = snap[b + 3], q1 = snap[b + 4], q2 = snap[b + 5], q3 = snap[b + 6], u = q0 * r[0] + q1 * r[1] + q2 * r[2] + q3 * r[3] < 0 ? -w : w, v = 1 - w; r[0] = q0 * v + r[0] * u; r[1] = q1 * v + r[1] * u; r[2] = q2 * v + r[2] * u; r[3] = q3 * v + r[3] * u; var l = 1 / (Math.sqrt(r[0] * r[0] + r[1] * r[1] + r[2] * r[2] + r[3] * r[3]) || 1); r[0] *= l; r[1] *= l; r[2] *= l; r[3] *= l;
      }
    }
    function turn(n, y, x) { var sy = Math.sin(y / 2), cy = Math.cos(y / 2), sx = Math.sin(x / 2), cx = Math.cos(x / 2), a = cy * sx, b = sy * cx, c = -sy * sx, d = cy * cx, r = n.r, e = r[0], h = r[1], i = r[2], j = r[3]; r[0] = d * e + a * j + b * i - c * h; r[1] = d * h - a * i + b * j + c * e; r[2] = d * i + a * h - b * e + c * j; r[3] = d * j - a * e - b * h - c * i; }
    // ---- 姿を作って、置く ----
    function set(t) { K.rest(); K.sample(g.m.a, t); if (g.fk < 1) mix(ease(g.fk)); if (Math.abs(g.ly) + Math.abs(g.lx) > 0.004) { turn(neck, g.ly * 0.42, g.lx * 0.35); turn(head, g.ly * 0.58, g.lx * 0.65); } fn.s[0] = fn.s[1] = fn.s[2] = 1; K.update(); }
    g.pose = function () {
      var O = g.O = origin(g.m, g.t), y = g.yaw + g.spin, c = Math.cos(y), s = Math.sin(y); K.place(f, g.x + O[0] * c + O[1] * s, g.z - O[0] * s + O[1] * c, y, g.y + O[2] + g.sy, g.lean, g.pit); K.use(f); set(g.t); f.hot = g.hot > 0.004 ? [1, 0.95, 1, Math.min(0.85, g.hot)] : null;
      var h = head.w; g.head = K.toWorld(f, [h[12] + h[4] * 0.11 + h[8] * 0.02, h[13] + h[5] * 0.11 + h[9] * 0.02, h[14] + h[6] * 0.11 + h[10] * 0.02]); g.gone = !!g.m.hide && g.m.hide.some(function (q) { return g.t >= q[0] && g.t < q[1]; }); h = K.byName.hips.w; g.hip = K.toWorld(f, [h[12], h[13], h[14]]); h = K.byName.footL.w; var h2 = K.byName.footR.w; g.feet = [K.toWorld(f, [h[12], h[13], h[14]]), K.toWorld(f, [h2[12], h2[13], h2[14]])];
    };
    // ---- 技の光 ----
    // 光る目（覚醒の表情）は、技の光が無いときも出すので、専用の入れものを使う
    g.eyes = function () { if (view && view.glw > 0.02 && !g.live) { if (!g.E) { g.E = window.FXV.create(K, id).free(); g.E.eye = eye; g.X.push(g.E); g.E.busy = 0; g.E.tt = 0; g.E.fr = null; } g.E.busy = 0.1; g.E.fr = null; g.E.tt += 0.016; } g.X.forEach(function (X) { X.glow = view && (X === g.live || X === g.E && !g.live) ? view.glw : 0; }); };
    g.build = function (cam) { K.use(f); g.eyes(); g.X.forEach(function (X) { X.vis = X === g.live || X.busy > 0; if (X.vis) X.build(X.tt, K.view(cam, X.fr || f)); }); };
    g.light = function (cam, o) { g.X.forEach(function (X) { if (X.vis) X.draw(K.view(cam, X.fr || f), o); }); };
    // 残像 [時刻, 濃さ, 進む向きのずれ]：技は動きの中のずれで、ダッシュ・紅蒼交錯は進む速さ（g.wind）で決める
    g.trail = function () { if (!g.live) return []; if (g.wind > 5) return [3, 2, 1].map(function (i) { return [Math.max(0, g.t - 0.026 * i * Math.min(g.rate, 2)), [0, 0.55, 0.36, 0.20][i], -Math.min(g.wind, 14) * 0.026 * i]; }); return g.fk >= 1 ? g.live.trail(g.t) : []; };
    g.ghost = function (L, cam, w, h) { K.use(f); var v = K.view(cam, f), b = v.vp, i = 0; g.live.ghost(L, v, w, h, function (t) { var q = L[i++]; v.vp = q[2] ? KV.M.mul(b, new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, q[2], 1])) : b; set(t); }); g.gx = g.live; set(g.t); };
    g.over = function () { if (g.gx) g.gx.overlay(); };

    // ---- 顔 ----。表情の名前は、動きの中の指定（face）か、g.face で選んだ物。'smile:a' = ほほえみの目で「あ」の口
    var c = document.createElement('canvas'), ctx, cur, from = null, to = 'normal', k = 1, blink = 0, wait = 1.6 + Math.random() * 2.4, sig = '', view, tex, pr, SZ = 0, ph = 0, due = 0; function size() { SZ = g.res; c.width = c.height = SZ; ctx = c.getContext('2d', { alpha: false }); sig = ''; } size(); pr = f.prims.find(function (p) { return p.node.name === 'face_normal'; });
    function get(n) { var q = n.split(':'), e = F.get(q[0], id); return q[1] ? F.say(e, q[1], 1, id) : e; } cur = get('normal');
    function paint() { F.draw(ctx, SZ, view || cur, id); tex = pr.over = K.texture(c, { tex: tex, clamp: 1 }); } paint();
    g.want = function () { if (g.face !== 'auto') return g.face; var L = g.m.face, n = L[0][1], b = BASE[g.m.id]; for (var i = 0; i < L.length; i++) if (L[i][0] <= g.t + 1e-4) n = L[i][1]; if (b && g.mood) n = g.mood; return n === 'closed' && b ? to === 'closed' ? 'normal' : to : n; };
    g.look = function (dt, now) {
      var w = g.want(), lip = w.indexOf(':') > 0 || to.indexOf(':') > 0; if (w !== to) { from = cur; to = w; k = 0; } if (now) k = 0.999; if (g.res !== SZ) size();
      if (k < 1) { k = Math.min(1, k + dt / (lip ? 0.10 : to === 'closed' || to === 'calm' ? 0.12 : 0.15)); cur = k >= 1 ? get(to) : F.mix(from || cur, get(to), ease(k)); }
      // まばたき（目を開けている表情のときだけ。白目・うずまき・＞＜ では、しない）
      var b = 0; if (cur.open > 0.3 && cur.wh < 0.3 && cur.guru < 0.3 && cur.tight < 0.3) { wait -= dt; if (wait <= 0) { blink += dt; b = blink < 0.07 ? blink / 0.07 : blink < 0.11 ? 1 : Math.max(0, 1 - (blink - 0.11) / 0.13); if (blink > 0.24) { blink = 0; b = 0; wait = Math.random() < 0.16 ? 0.12 : 2.2 + Math.random() * 3.6; } } } else { blink = 0; if (wait < 0.6) wait = 0.6; }
      view = cur; if (b > 0) { view = Object.assign({}, cur); view.open = cur.open * (1 - b); if (typeof cur.openR === 'number') view.openR = cur.openR * (1 - b); view.by = cur.by - 1.2 * b; }
      // 目の中の動き（うるうる・うずまき・ハートと星）。1 秒に 15 回まで描きなおす
      ph += dt; if (view.uru > 0.05 || view.guru > 0.05 || view.hrt > 0.05 || view.hosi > 0.05) { due += dt; if (view === cur) view = Object.assign({}, cur); view.uw = ph * 5.5; if (k >= 1 && !b && due < 0.066) return false; due = 0; }
      var s = ''; for (var n in view) s += typeof view[n] === 'number' ? view[n].toFixed(2) + ',' : ''; if (s !== sig) { sig = s; paint(); return true; } return false;
    };
    g.play('idle', { fade: 0 }); return g;
  };
})();

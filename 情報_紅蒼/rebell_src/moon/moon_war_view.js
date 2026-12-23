// 志布志「紅い月へ」: 宇宙戦の作りこみの絵（moon_war.js の S.al・S.fish・S.hl・S.shot3 を描く）。moon_view.js から W.war.… でよばれる
//   白帆船団・トビウオ・装甲戦艦ゲリュオン・盾に光を送る線・味方の一斉射撃・太い光・見せ場のカメラ・印
(function (root) {
  'use strict';
  var M = root.MOON, V = M.v, G = M.gl, F = M.fx, W = M.scene, X = W.X, PI = Math.PI, clamp = M.clamp, lerp = M.lerp, ss = M.ss, mesh = W.mesh, R = M.rng(977), A = W.war = { sal: [], hulks: {} };      // A.hulks[立体の名前] = ゲリュオンのほかの艦の描き方（moon_raid_view.js）
  var glow = X.glow, line = X.line, burst = X.burst, nova = X.nova, plume = X.plume, tele = X.tele, ICE = [0.16, 1.5, 3.4], FIRE = [3.8, 1.27, 0.26], GOLD = [2.6, 1.25, 0.32], SKY = [0.25, 0.72, 1], ORG = [1, 0.5, 0.16];
  var WHITE = [3, 2.9, 2.6], DIM = [0.55, 0.56, 0.6];
  function vec(q) { return [q.x, q.y, q.z]; }
  function seen(p, r) { var d = V.sub(p, W.C.p); return V.dot(d, W.C.v.f) > -r; }

  A.start = function () { A.sal.length = 0; A.hit = {}; A.beat = 0; if (W.raid) W.raid.start(); };
  A.sky = function (S) { if (W.raid) W.raid.sky(S); };      // 地形と雲のすぐあとに描く物

  // ================================================================ 白帆の船
  function ally(S, w, li) {
    var p = vec(w), u = S.t - w.down, b, d, i, k = 1; if (w.dead && (w.down < 0 || u > 4)) return; if (!seen(p, 90)) return; b = M.basis(w.yaw, w.pitch, w.roll); d = V.dist(p, W.C.p);
    if (w.dead) k = 1 - ss(1.7, 2.9, u); var bad = w.th ? 1 - w.hp : w.hurt ? 0.7 : 0, fl = A.hit[w.i] ? Math.max(0, 1 - (S.t - A.hit[w.i]) * 4) : 0;
    if (k > 0.01) G.put(mesh(d < 400 ? 'shira' : 'shiraF'), b, p, k, { c: S.id === 'belt' ? DIM : null, e: w.dead ? Math.max(0.1, 1 - u) : 1, f: fl * 0.4, h: w.dead ? 0.24 * k : bad * 0.1 });      // 石の帯は日ざしが強いので、白い布を少し暗く
    if (!w.dead) {
      var L = 30 + clamp(w.v, 0, 60) * 0.5 + Math.sin(W.t * 13 + w.i) * 2; plume(p, b, 6, 0, -70, 1, L, 3.8, SKY, 0.85); plume(p, b, -6, 0, -70, 1, L, 3.8, SKY, 0.85);
      if (d < 260 && li.length < 24) li.push({ x: p[0], y: p[1] - 4, z: p[2] - 76 * b.f[2], r: 60, c: SKY, k: 0.9 });
      if (bad > 0.12 && S.shot3 === null) for (i = 0; i < 4; i++) { var a = (W.t * 0.7 + i / 4) % 1, q = M.loc(b, p, 4 + a * 5, 11 + a * 26, -14 - a * 70); G.spr(q[0], q[1], q[2], 7 + a * 20, 32 + i, 0.26, 0.2, 0.2, bad * 0.7 * (1 - a), 0, a * 3 + i); if (i < 2) glow(M.loc(b, p, 4, 11, -14 + i * 16), 7 + Math.sin(W.t * 19 + i) * 1.4, FIRE, bad * 0.7); }
      return;
    }
    for (i = 0; i < 6; i++) { var t = u - i * 0.16; if (t > 0 && t < 0.9) burst(M.loc(b, p, Math.sin(i * 5) * 8, 4 + i % 2 * 8, 50 - i * 21), t / 0.9, 30 + i * 3, i + w.i); } nova(p, u - 1.15, 62, w.i + 3); if (u < 2.4) li.push({ x: p[0], y: p[1] + 14, z: p[2], r: 190, c: [1, 0.45, 0.14], k: 7 * Math.max(0, 1 - Math.abs(u - 1.1)) });
  }

  // ================================================================ トビウオ
  function fish(S, f, i) {
    var p = vec(f); if (!seen(p, 20)) return; var b = M.basis(f.yaw, f.pitch, f.roll), t = V.mad(p, b.f, -13); G.put(mesh('tobi'), b, p, 1.5, { e: 1 }); G.strk(t[0], t[1], t[2], p[0], p[1], p[2], 0.05, 0.34, 0.3, 1.0, 2.4, 0.75, 0); G.spr(p[0] - b.f[0] * 5, p[1] - b.f[1] * 5, p[2] - b.f[2] * 5, 2.4, 40, 0.4, 1.2, 2.6, 0.8);
  }

  // ================================================================ 装甲戦艦ゲリュオン
  var GQ = { g: 1.25, e: 1, b: 1 };
  function part(S, H, e, li, z) {      // 砲・エンジン・艦橋。z = 大きさ（砲・エンジン・艦橋）
    z = z || GQ; var p = [e.x, e.y, e.z], fl = (e.flash || 0), i, a, q, gz = z.g / 1.25;
    if (e.nm === 'gun') {
      var up = M.dir(H.b, e.n[0], e.n[1], 0), o = V.mad(p, up, -2.6 * gz), fw = M.dir(H.b, 0, 0, 1), d = e.see && !e.dead && e.hy !== undefined ? [Math.sin(e.hy) * Math.cos(e.hp2), -Math.sin(e.hp2), Math.cos(e.hy) * Math.cos(e.hp2)] : fw; e.vd = V.norm(e.vd ? V.lerp(e.vd, d, 1 - Math.exp(-6 * W.dt)) : d); var h = V.norm(V.mad(e.vd, up, -V.dot(e.vd, up))), dn = V.dot(e.vd, up); if (dn < 0.02) { d = V.norm(V.mad(h, up, 0.02)); } else d = e.vd;
      if (!isFinite(h[0]) || V.len(h) < 0.5) h = fw; G.put(mesh('gerT'), M.look(h, up), o, z.g, { f: fl * 0.8, e: e.dead ? 0.05 : 1 + (e.tele || 0) * 2, h: e.dead ? 0.2 : 0 });
      if (!e.dead) { q = V.mad(V.mad(o, up, 4.4 * gz), h, 4.4 * gz); G.put(mesh('gerG'), M.look(d, up), q, z.g, { f: fl * 0.8, e: 1 }); a = V.mad(q, d, 18.4 * gz); tele(a[0], a[1], a[2], e.tele || 0, 1.3); }
    } else if (e.nm === 'eng' && !e.dead && z !== GQ) { if (e.on) { tele(p[0] - H.b.f[0] * 3, p[1], p[2] - H.b.f[2] * 3, 0.3 + 0.2 * Math.sin(W.t * 6), 2); if (fl) glow(p, 12, WHITE, fl * 0.6); } }
    else if (e.nm === 'eng' && !e.dead) { var L = 96 + Math.sin(W.t * 11 + p[0]) * 5; G.strk(p[0], p[1], p[2], p[0] - H.b.f[0] * L, p[1] - H.b.f[1] * L, p[2] - H.b.f[2] * L, 10.5, 5, 2.5, 1.0, 0.34, 0.95, 1, p[0]); G.spr(p[0], p[1], p[2], 17, 40, 2.4, 1.1, 0.4, 0.8); li.push({ x: p[0], y: p[1], z: p[2] - 14 * H.b.f[2], r: 130, c: ORG, k: 1.7 }); if (e.on) tele(p[0] - H.b.f[0] * 6, p[1], p[2] - H.b.f[2] * 6, 0.25 + 0.2 * Math.sin(W.t * 6), 4); if (fl) glow(p, 30, WHITE, fl * 0.6); }
    else if (e.nm === 'bri' && !e.dead) { if (e.on) { G.spr(p[0], p[1], p[2], (24 + Math.sin(W.t * 5) * 2) * z.b, 40, 1.8, 0.6, 0.26, 0.55); a = V.sub(W.C.p, p); q = V.mad(p, V.norm(a), 13 * z.b); tele(q[0], q[1], q[2], e.tele || 0, 3.4 * (0.4 + 0.6 * z.b)); if (fl) glow(p, 24 * z.b, WHITE, fl * 0.5); } }
    if (!e.dead && !e.on && e.nm !== 'gun') G.put(mesh('fxSph'), H.b, p, e.nm === 'bri' ? [15 * z.b, 25 * z.b, 24 * z.b] : [19 * z.e, 19 * z.e, 16 * z.e], { c: [1, 0.55, 0.3], e: 0.2 + 0.05 * Math.sin(W.t * 3), f: 0, s: 14, w: 0.03 });      // まだ守られている部品は、うすい盾の光
    if (e.dead) { var r = e.nm === 'gun' ? 6 * gz : 15 * (e.nm === 'bri' ? z.b : z.e); glow(p, r * (1.5 + 0.3 * Math.sin(W.t * 17 + p[2])), FIRE, 0.6); for (i = 0; i < 4; i++) { a = (W.t * 0.8 + i / 4 + e.seed) % 1; q = [p[0] + Math.sin(i * 5) * r * 0.5, p[1] + a * r * 2.2, p[2] + a * r * (e.nm === 'eng' ? 4 : 2) * -H.b.f[2]]; G.spr(q[0], q[1], q[2], r * (0.7 + a * 1.9), 32 + i, 0.3, 0.2, 0.18, 0.75 * (1 - a), 0, a * 3 + i); if (i < 2) glow(q, r * (0.6 + a), FIRE, (1 - a) * 0.7); } }
  }
  function hulk(S, H, li) {
    var o = H.pos(), b = H.b, i, u = H.dt, bad = 1 - H.hp() / H.mhp, k = H.parts.reduce(function (m, e) { return Math.max(m, e.flash || 0); }, 0); if (H.mesh !== 'ger') { if (A.hulks[H.mesh]) A.hulks[H.mesh](S, H, li); return; }
    if (!H.dead) { G.put(mesh('gerF'), b, o, H.s, { e: 1, f: k * 0.06, h: bad * 0.08 }); G.put(mesh('gerB'), b, o, H.s, { e: 1, f: k * 0.06, h: bad * 0.1 }); H.parts.forEach(function (e) { part(S, H, e, li); }); return; }
    // しずむ: 船体にそって爆発が走る → まん中の輪から二つに折れる → 前と後ろが、べつべつに吹きとぶ
    var t = Math.max(0, u - 1.05), sep = 9 * t + 9 * t * t; [1, -1].forEach(function (s) {
      var sc = 1 - ss(s > 0 ? 2.7 : 3.1, s > 0 ? 3.5 : 3.9, u) * 0.999, q = M.loc(b, o, s * t * 5, s * t * 9 - t * t * 1.5, s * sep), n = M.turnB(b, s * t * 0.09, -s * t * 0.13, s * t * 0.16); if (sc > 0.02) G.put(mesh(s > 0 ? 'gerF' : 'gerB'), n, q, sc, { e: Math.max(0.05, 1 - u * 0.8), h: 0.05 + 0.2 * ss(0.2, 2.6, u) }); if (t > 0 && sc > 0.1) { [[0, 36], [44, -16], [-44, -16]].forEach(function (c, j) { var z = M.loc(n, q, c[0], c[1], s * 3); glow(z, 46 + 9 * Math.sin(W.t * 23 + j * 2), FIRE, 0.85 * sc); for (var m = 0; m < 3; m++) { var a = (W.t * 0.9 + m / 3 + j * 0.2) % 1, y = M.loc(n, q, c[0] + Math.sin(m * 4 + j) * 10, c[1] + a * 34, s * (4 - a * 30)); G.spr(y[0], y[1], y[2], 16 + a * 42, 32 + m + j, 0.26, 0.17, 0.15, 0.7 * (1 - a) * sc, 0, a * 2 + m); } }); }
      nova(M.loc(n, q, 0, 6, s * 110), u - (s > 0 ? 2.35 : 2.8), s > 0 ? 100 : 128, s > 0 ? 41 : 57);
    });
    for (i = 0; i < 13; i++) { var h = i * 0.115, c = i % 3, a = u - h; if (a > 0 && a < 0.85) burst(M.loc(b, o, [0, 44, -44][c] + Math.sin(i * 7) * 9, [40, -12, -12][c] + 10, -70 + (i % 2 ? 1 : -1) * i * 14), a / 0.85, 50 + (i * 37) % 30, i + 9); }
    nova(M.loc(b, o, 0, 6, 0), u - 1.05, 122, 33); var g = [u < 1.05 ? u * 3 : 13 * Math.exp(-1.6 * (u - 1.05)), u > 2.35 ? 9 * Math.exp(-1.6 * (u - 2.35)) : 0]; li.push({ x: o[0], y: o[1] + 40, z: o[2], r: 420, c: [1, 0.45, 0.13], k: g[0] }, { x: o[0], y: o[1] + 30, z: o[2] - 90, r: 380, c: [1, 0.5, 0.2], k: g[1] });
  }

  // ================================================================ 旗艦の盾に光を送る線（第一幕）
  function relays(S, li) {
    var B = S.boss, i, n = 0; if (!S.armada || S.act !== 1 || !B || B.dead) return; for (i = 0; i < S.armada.length; i += 4) {
      var e = S.armada[i]; if (e.relay !== 2 || e.dead) continue; var a = [e.x, e.y + 47 * e.s, e.z], d = V.norm(V.sub(a, [0, 6, 4])), q = 1 / Math.sqrt(d[0] * d[0] / 4096 + d[1] * d[1] / 3844 + d[2] * d[2] / 60516), z = V.mad([0, 6, 4], d, q), k, u, c = 0.75 + 0.25 * Math.sin(W.t * 4 + i); n++;
      G.strk(a[0], a[1], a[2], z[0], z[1], z[2], 3.6, 1.0, 1.9, 0.86, 0.2, 0.34 * c, 5); G.strk(a[0], a[1], a[2], z[0], z[1], z[2], 1.1, 0.34, 2.8, 1.9, 0.9, 0.8 * c, 5); for (k = 0; k < 6; k++) { u = (W.t * 0.42 + k / 6 + i * 0.07) % 1; var w = V.lerp(a, z, u); glow(w, lerp(26, 5, u), GOLD, 0.8); } glow(z, 16 + 4 * Math.sin(W.t * 7 + i), GOLD, 0.7); G.spr(a[0], a[1], a[2], 92 * e.s, 42, 2.6, 1.5, 0.5, 0.75 * c, 1, W.t * 0.6); glow(a, 46 * e.s, GOLD, 0.9);
    }
  }

  // ================================================================ 砲撃の光（味方は青白、帝国は赤）。奥へ進む区間では、船といっしょに動かす
  function salvos(S, li) {
    for (var i = A.sal.length - 1; i >= 0; i--) {
      var s = A.sal[i], t = S.t - s.t, u = t / s.T, L = V.dist(s.a, s.b), col = s.c, red = col === FIRE; if (S.mode === 'rail' && s.z !== S.z) { s.a = [s.a[0], s.a[1], s.a[2] + S.z - s.z]; s.b = [s.b[0], s.b[1], s.b[2] + S.z - s.z]; s.z = S.z; } if (t < 0) continue; if (t > s.T + 0.8 || t > 6) { A.sal.splice(i, 1); continue; }
      if (u < 1) { var h = V.lerp(s.a, s.b, u), b = V.lerp(s.a, s.b, Math.max(0, u - Math.min(0.4, 150 / L))), w = s.w * lerp(1, s.far ? 2.6 : 1, u); line(b, h, w * 2.4, col, 0.55); line(b, h, w, red ? [3.2, 2.0, 1.4] : [1.6, 2.4, 3.2], 1); glow(h, w * 4, col, 0.9); if (t < 0.16) { glow(s.a, s.w * 16 * (1 - t / 0.16), col, 1); G.spr(s.a[0], s.a[1], s.a[2], s.w * 18, 42, red ? 3.2 : 1, 2, red ? 1 : 3.2, 1 - t / 0.16, 1, i); } }
      else if (s.hit) burst(s.b, (t - s.T) / 0.8, s.hit, i + s.b[0]);
    }
  }

  // ================================================================ 太い光。先に赤い線（ねらいが止まると、通り道が見える）→ 芯だけ明るい、太い光
  A.beam = function (S, s, li) {
    var a = s.a, z = s.e, far = s.far, sz = far ? 46 : 15, u = clamp(s.t / s.tele, 0, 1), k, w, i;
    if (s.t < s.tele) {
      k = 0.45 + 0.55 * u * (0.6 + 0.4 * Math.sin(W.t * (18 + 34 * u))); G.strk(a[0], a[1], a[2], z[0], z[1], z[2], 0.14 + 0.2 * u, 0.14 + 0.2 * u, 2.8, 0.34, 0.26, k, 5); if (s.lock) G.strk(a[0], a[1], a[2], z[0], z[1], z[2], s.r * 1.1, s.r * 1.1, 1.1, 0.1, 0.08, 0.26 + 0.1 * Math.sin(W.t * 40), 5);
      glow(a, sz * (0.4 + u), FIRE, u); G.spr(a[0], a[1], a[2], sz * (3 - 2.2 * u), 41, 2.2, 0.6, 0.36, u * 0.8); G.spr(a[0], a[1], a[2], sz * (0.8 + u), 42, 2.8, 1.2, 0.6, u * u, 1, W.t * 2); return;
    }
    var P = S.P, d = V.norm(V.sub(z, a)), m = V.mad(a, d, V.dot(V.sub([P.x, P.y, P.z], a), d)), v = s.t - s.tele; k = Math.min(1, v * 16) * (1 - ss(s.dur * 0.3, s.dur + 0.2, v)); w = s.r * (1.55 + 0.1 * Math.sin(W.t * 60)) * k; G.strk(a[0], a[1], a[2], z[0], z[1], z[2], w * 1.25, w * 1.25, 1.15, 0.13, 0.06, 0.5 * k, 4, s.r); G.strk(a[0], a[1], a[2], z[0], z[1], z[2], w * 0.26, w * 0.26, 3.0, 1.9, 1.2, 0.9 * k, 5); G.strk(a[0], a[1], a[2], z[0], z[1], z[2], w * 2.1, w * 2.1, 1.3, 0.3, 0.16, k * 0.32, 3, W.t * 3); if (far) G.strk(a[0], a[1], a[2], m[0], m[1], m[2], 12 * k, w * 0.5, 2.0, 0.42, 0.16, 0.5 * k, 5);      // 近くを通るときに画面が白くならないように、明るいのは芯だけ
    glow(a, sz * 2.2 * k, FIRE, 1); G.spr(a[0], a[1], a[2], sz * 3 * k, 42, 3, 1.5, 0.9, 1, 1, W.t * 4); li.push({ x: m[0], y: m[1], z: m[2], r: 60, c: [1, 0.4, 0.22], k: 3 * k });
  };

  // ================================================================ 描く
  A.draw = function (S, li) {
    var i; if (S.al) for (i = 0; i < S.al.length; i++) ally(S, S.al[i], li); if (S.fish) for (i = 0; i < S.fish.length; i++) fish(S, S.fish[i], i); if (S.hl) for (i = 0; i < S.hl.length; i++) hulk(S, S.hl[i], li); if (W.raid) W.raid.draw(S, li); if (S.act) relays(S, li); if (A.sal.length) salvos(S, li);
  };

  // ================================================================ 見せ場のカメラ。ふだんのカメラを動かしたあとに、上書きする
  A.camera = function (S) {
    var c = S.shot3, C = W.C; if (!c) return false; var H = S.hl && S.hl[0], sail = c.k === 'sail'; if (!H && !sail) return false; var g = H && H.x < 0 ? -1 : 1, t = c.t, u = clamp(t / c.T, 0, 1), o = H ? H.pos() : null, p, v, f, w = 1, wide = clamp(1.2 * G.vh / G.vw, 0.68, 1.5), sx = Math.sin(W.t * 61) * 0.5 * F.shake, sy = Math.cos(W.t * 53) * 0.5 * F.shake;
    if (c.k === 'arrive') {      // 下から見上げる。へさきが、目の前まで来る
      p = [g * (325 - 62 * wide / 0.68) + sx, -40 + u * 6 + sy, -318 - 60 * (wide - 0.68) + u * 12]; var a = M.loc(H.b, o, 0, 10, lerp(236, 40, ss(0.2, 0.9, u))); v = M.look(V.norm(V.sub(a, p))); v = M.rollB(v, g * 0.12 * (1 - u)); f = lerp(0.5, 1.12, ss(0.08, 0.72, u)); w = 1 - ss(c.T - 0.8, c.T - 0.05, t);
    } else if (sail) {      // さいごの見せ場: 自分の船のすぐうしろから。白帆の船が、両がわを追いこして、紅い月のまわりにならぶ
      if (A.cut !== c) { A.cut = c; F.l.length = F.tm.length = 0; }      // 旗艦の爆発の光と、これから起きる爆発を消す（すぐそばの白い帆が、まっ白に焼ける）
      var P = S.P, e = M.io(u); p = [P.x + lerp(-16, 7, e), P.y + lerp(9, 5, e), P.z - lerp(40, 31, e) * wide / 0.68]; v = M.look(V.norm([lerp(0.20, 0.10, e), lerp(0.03, 0.15, e), 1])); v = M.rollB(v, lerp(0.09, -0.03, e)); f = lerp(1.0, 0.84, e);
    } else {      // 折れてしずむ。外がわから、まわりこむ（むこうに旗艦が見える）
      var an = 0.62 + u * 0.5, D = (400 + u * 120) * wide * 1.1; p = [325 * g + g * Math.cos(an) * D + sx * 3, 100 + u * 46 + sy * 3, -Math.sin(an) * D]; v = M.look(V.norm(V.sub([325 * g - g * 24, 26 - 8 * u, 0], p))); v = M.rollB(v, g * (0.07 - 0.12 * u)); f = 0.92 + u * 0.05;
    }
    C.p = w >= 1 ? p : V.lerp(C.p, p, w); C.v = w >= 1 ? v : M.mixB(C.v, v, w); C.fov = lerp(C.fov, f, w); C.cw = w; return true;
  };

  // ================================================================ 起きたこと
  A.event = function (e, S) {
    var k = e.k, i, w; if (W.raid) W.raid.event(e, S); if (k === 'salvo') { var L = V.dist(e.a, e.b), a = [e.a[0], e.a[1] + (e.small ? 0 : 12), e.a[2]], n = e.big ? 3 : e.small ? 1 : 2; for (i = 0; i < n; i++) A.sal.push({ a: a, b: n > 1 ? [e.b[0] + (i - 1) * L * 0.008, e.b[1] + (i % 2) * L * 0.006, e.b[2]] : e.b, t: S.t + i * 0.09, T: e.near ? 0.3 : e.small ? Math.max(0.1, L / 260) : e.big ? 0.72 : 0.95, w: e.small ? 0.22 : e.near ? 0.9 : e.big ? 2.1 : 1.3, far: L > 900, hit: e.small ? 0 : e.near ? 9 : L > 900 ? (e.big ? 74 : 40) : 16, c: e.red ? FIRE : ICE, z: S.z }); }
    else if (k === 'relay') { F.flash = [0.12, 0.09, 0.03]; F.quake(0.5); F.wave(0, 6, 4, 190, 0.9, [1.4, 0.8, 0.35], 0, 0.8); } else if (k === 'light') F.quake(0.3);
    else if (k === 'stage') { F.quake(0.9); F.flash = [0.14, 0.09, 0.05]; } else if (k === 'hullbreak') { F.quake(1.8); F.flash = [0.34, 0.26, 0.2]; } else if (k === 'act' && e.n === 3) { F.flash = [1.2, 1.0, 0.85]; F.quake(1); }
    else if (k === 'snap') { F.quake(0.9); F.flash = [0.15, 0.11, 0.07]; }
    else if (k === 'allydown') F.quake(0.5); else if (k === 'guarded') F.glint(e.x, e.y + 20, e.z, 60, [0.6, 2.0, 2.6], 0.6, 0); else if (k === 'fishsaved') F.glint(e.x, e.y, e.z, 16, [0.6, 2.4, 1.6], 0.5, 0); else if (k === 'allyhurt') { A.hit[e.i] = S.t; F.boom(e.x, e.y + 8, e.z, 3, 0); }
    else if (k === 'horn' && (S.al || S.pals)) (S.al || S.pals).forEach(function (q, j) { if (q.dead) return; F.after(j * 0.12, function () { F.glint(q.x, q.y + 30, q.z, 70, [1.6, 2.4, 3], 1.1, 0); F.wave(q.x, q.y + 20, q.z, 70, 1.2, [0.5, 1, 1.6], 0, 0.7); }); });
  };

  // ================================================================ 目標と印
  A.targets = function (S, a) {
    var q = [], on, i; function add(e) { q.push(e); } if (S.act === 1 && S.armada) { for (i = 0; i < S.armada.length; i += 4) if (S.armada[i].relay === 2 && !S.armada[i].dead) add(S.armada[i]); } else if (S.hl) S.hl.forEach(function (H) { if (!H.dead) H.now().forEach(add); });
    on = q.filter(function (e) { var p = W.px(e.x, e.y, e.z); return p[2] > 0 && p[0] > 30 && p[1] > 30 && p[0] < G.vw - 30 && p[1] < G.vh - 30; }); if (!on.length && q.length) { var P = S.P; q.sort(function (m, n) { return V.dot(V.norm(V.sub(vec(n), [P.x, P.y, P.z])), P.f) - V.dot(V.norm(V.sub(vec(m), [P.x, P.y, P.z])), P.f); }); on = [q[0]]; }      // 画面に 1 つも無いときだけ、いちばん近い向きの矢印を 1 つ
    on.forEach(function (e) { a.push([e, 0]); }); if (S.guard) a.push([{ x: S.guard.w.x, y: S.guard.w.y + 6, z: S.guard.w.z }, 1]);
  };
  A.marks = function (S, u) {
    var i, q, r; if (S.guard) { var w = S.guard.w; q = W.px(w.x, w.y + 74, w.z); if (q[2] > 5) { r = 40 * u; G.ui(q[0], q[1], r + 2 * u, 4.4 * u, 0, 3, 0, 0, 0.02, 0.03, 0.06, 0.8); G.ui(q[0] - r * (1 - w.hp), q[1], r * w.hp, 2.8 * u, 0, 3, 0, 0, lerp(1, 0.4, w.hp), lerp(0.35, 1, w.hp), 0.55, 1); } }
    if (S.duel) S.duel.forEach(function (d) { if (!d.help || d.end) return; q = W.px(d.fish.x, d.fish.y, d.fish.z); if (q[2] > 5 && q[2] < 420) G.ui(q[0], q[1], 13 * u, 13 * u, 0, 0, 0.9 * u + 0.2, 0.5, 0.45, 1, 0.75, 0.85); q = W.px(d.foe.x, d.foe.y + 3.4, d.foe.z); if (q[2] > 5 && q[2] < 420) G.ui(q[0], q[1] - 10 * u, 7 * u, 6 * u, PI, 4, 0, 0, 1, 0.72, 0.25, 0.9); });
  };
  A.radar = function (S, dot, u) {
    if (S.al) S.al.forEach(function (w) { if (!w.dead) dot(w.x, w.y, w.z, w.th && Math.sin(W.t * 12) > 0 ? [1, 0.7, 0.3] : [0.72, 0.9, 1], 2.8 * u); }); if (S.fish) S.fish.forEach(function (f) { dot(f.x, f.y, f.z, [0.5, 0.8, 1], 1.4 * u); }); if (S.hl) S.hl.forEach(function (H) { if (!H.dead) [-210, -140, -70, 0, 70, 140, 210].forEach(function (z) { var p = H.at(0, 0, z); dot(p[0], S.P.y, p[2], [0.75, 0.3, 0.3], 4 * u); }); });
  };
  A.fn = { ally: ally, part: part, seen: seen, scene: function () { return false; } };      // moon_raid_view.js で使う（scene は、そちらで差しかえる）
})(typeof window !== 'undefined' ? window : globalThis);

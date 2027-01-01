// 志布志「紅い月へ」: 宇宙戦の作りこみの決まり（画面なしで動く）。三つの幕・戦況・大きな艦・白帆船団・敵の艦隊の砲撃・区切り
//   ② の台本（moon_sec.js の SEC.fleet）のさいごに M.war2(S, o, { B: 旗艦, esc: 護衛艦, heals }) をよぶ。S.act = 1 開戦 / 2 大型艦 / 3 総攻撃
(function (root) {
  'use strict';
  var M = root.MOON, V = M.v, PI = Math.PI, DT = 1 / 60, clamp = M.clamp, damp = M.damp;
  M.ACTS = { 1: '開戦', 2: '大型艦', 3: '総攻撃' };

  // ================================================================ 大きな艦。部品（S.en の敵、part: 1）を、段の順にこわしていく。S.hl に入る
  //   q = { id, name, sub, mesh, x, y, z, yaw, s, parts: [{ stg, p: [x, y, z], hp, r, nm, … }], solid(x, y, z, r), move(H), stage(H, n), done(H), T: しずむまでの秒, tA: 装甲がゆるみ始める秒, world: 1 なら奥へ進む区間でも世界の場所 }
  M.hull = function (S, q) {
    var H = { id: q.id, name: q.name, sub: q.sub, mesh: q.mesh, q: q, x: 0, y: 0, z: 0, yaw: 0, pitch: 0, roll: 0, s: 1, t: 0, st: 0, stage: 0, parts: [], dead: false, dt: 0, T: 4, tA: 85, wk: 1, shake: 0 };
    ['x', 'y', 'z', 'yaw', 'pitch', 'roll', 's', 'T', 'tA'].forEach(function (k) { if (q[k] !== undefined) H[k] = q[k]; });
    H.pos = function () { return [H.x, H.y, (S.mode === 'rail' && !q.world ? S.z : 0) + H.z]; };
    H.at = function (x, y, z) { return M.loc(H.b, H.pos(), x * H.s, y * H.s, z * H.s); };
    H.place = function () { H.b = M.basis(H.yaw, H.pitch, H.roll); H.parts.forEach(function (e) { if (e.dead) return; var w = H.at(e.P[0], e.P[1], e.P[2]); e.x = w[0]; e.y = w[1]; e.z = w[2]; e.yaw = H.yaw; e.pitch = H.pitch; e.roll = H.roll; }); };
    H.parts = q.parts.map(function (p) { var e = S.add('part', Object.assign({ part: 1, boss: 1, keep: 1, on: false, solid: 1, nolock: 1, hull: H }, p)); e.P = p.p; return e; });
    H.stages = H.parts.reduce(function (a, e) { return Math.max(a, e.stg + 1); }, 0);
    H.now = function () { return H.parts.filter(function (e) { return e.stg === H.stage && !e.dead; }); }; H.left = function () { return H.now().length; };
    H.open = function (n) { H.stage = n; H.st = 0; H.now().forEach(function (e) { e.on = true; e.nolock = 0; }); };
    H.hp = function () { return H.parts.reduce(function (a, e) { return a + Math.max(0, e.dead ? 0 : e.hp); }, 0); }; H.need = H.parts; H.mhp = H.hp();
    H.solid = function (x, y, z, r) { if (H.dead || !q.solid) return null; var l = M.unloc(H.b, H.pos(), [x, y, z]), h = q.solid(l[0] / H.s, l[1] / H.s, l[2] / H.s, r / H.s), n; if (!h) return null; n = M.dir(H.b, h[0], h[1], h[2]); return [n[0], n[1], n[2], h[3] * H.s, h[4]]; };
    H.fall = function () { if (H.dead) return; H.dead = true; H.dt = 0; H.parts.forEach(function (e) { e.on = false; e.ghost = 1; e.solid = 0; e.nolock = 1; }); var o = H.pos(), n = H.al ? 0 : q.bonus || 0; S.score += n; S.emit('hullbreak', { id: H.id, x: o[0], y: o[1], z: o[2], name: H.name, sub: H.sub, pts: n, by: H.al ? 'al' : 'me' }); if (q.fall) q.fall(H); };
    H.leave = function () { H.gone = true; H.parts.forEach(function (e) { e.gone = true; }); };      // しずまずに、いなくなる
    H.upd = function () {
      H.t += DT; H.st += DT; H.shake = Math.max(0, H.shake - DT * 2);
      H.parts.forEach(function (e) { if (e.dead && e.flash > 0) e.flash = Math.max(0, e.flash - DT * 7); });      // こわれた部品も、白い光は消える
      if (H.dead) { H.dt += DT; if (S.rnd() < 0.13 && H.dt < H.T - 0.4) { var L = q.len || 60, w = H.at((S.rnd() - 0.5) * L * 0.16, (S.rnd() - 0.4) * L * 0.14, (S.rnd() - 0.5) * L * 0.9); S.emit('boom', { x: w[0], y: w[1], z: w[2], s: 1.5 + S.rnd() * 2.2, en: 'part' }); } if (q.move) q.move(H); H.place(); if (H.dt >= H.T) { H.gone = true; H.parts.forEach(function (e) { e.gone = true; }); if (q.done) q.done(H); } return; }
      H.wk = 1 + clamp((H.t - H.tA * (1 - 0.16 * S.help)) / 25, 0, 2); if (H.wk > 1.04 && !H.tired) { H.tired = 1; S.emit('tired', { id: H.id }); S.say('tired'); }
      if (q.move) q.move(H); H.place(); if (H.left() || H.hold) return; if (H.stage + 1 >= H.stages) { H.fall(); return; } H.open(H.stage + 1); S.emit('stage', { id: H.id, n: H.stage, left: H.left() }); if (q.stage) q.stage(H, H.stage);
    };
    H.open(0); H.place(); (S.hl = S.hl || []).push(H); return H;
  };

  // ---- 装甲戦艦ゲリュオンの形（+z が前、長さ 480）。船体 3 つ [z, 半分の幅, 半分の高さ] と、まん中の帯。立体（moon_war_mesh.js の gerF・gerB）と同じ数を使う
  var GA = [[-236, 14, 12], [-200, 18, 16], [-120, 21, 18], [0, 20, 17], [120, 17, 15], [200, 10, 9], [240, 3, 3]], GB = [[-238, 15, 15], [-200, 18, 17], [-100, 20, 18], [20, 18, 16], [120, 13, 12], [190, 6, 6], [216, 2, 2]];
  M.GER = { A: GA, B: GB, ca: [0, 36], cb: [44, -16], ring: [62, 78, 30, 4], strut: [130, -130] };
  function tube(T, cx, cy, x, y, z, r) {
    if (z < T[0][0] || z > T[T.length - 1][0]) return null; var i = 0; while (i < T.length - 2 && z > T[i + 1][0]) i++; var a = T[i], b = T[i + 1], u = clamp((z - a[0]) / (b[0] - a[0]), 0, 1), w = M.lerp(a[1], b[1], u) + r, h = M.lerp(a[2], b[2], u) + r, dx = (x - cx) / w, dy = (y - cy) / h, q = Math.pow(Math.abs(dx), 2.6) + Math.pow(Math.abs(dy), 2.6); if (q >= 1) return null;
    var k = Math.pow(q, 1 / 2.6) || 0.01, nx = dx / w, ny = dy / h, l = Math.hypot(nx, ny) || 1; if (l < 1e-6) { nx = 0; ny = l = 1; } return [nx / l, ny / l, 0, Math.min(6, (1 / k - 1) * Math.hypot(x - cx, y - cy) + 0.05)];
  }
  function rod(ax, ay, bx, by, z0, R, x, y, z, r) { var dx = bx - ax, dy = by - ay, u = clamp(((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy), 0, 1), ex = x - ax - dx * u, ey = y - ay - dy * u, ez = z - z0, d = Math.hypot(ex, ey, ez); return d < R + r && d > 1e-6 ? [ex / d, ey / d, ez / d, R + r - d + 0.05] : null; }
  M.gerSolid = function (x, y, z, r) {
    var h = tube(GA, 0, 36, x, y, z, r) || tube(GB, 44, -16, x, y, z, r) || tube(GB, -44, -16, x, y, z, r); if (h) return h;
    var rr = Math.hypot(x, y - 4), ez = 30 + r - Math.abs(z), o = 78 + r - rr, n = rr - 62 + r; if (ez > 0 && o > 0 && n > 0) { if (ez < o && ez < n) return [0, 0, z < 0 ? -1 : 1, ez + 0.05]; return o < n ? [x / rr, (y - 4) / rr, 0, Math.min(6, o + 0.05)] : [-x / rr, -(y - 4) / rr, 0, Math.min(6, n + 0.05)]; }
    var ex = 8 + r - Math.abs(x), ey = 24 + r - Math.abs(y - 70), eb = 17 + r - Math.abs(z + 70); if (ex > 0 && ey > 0 && eb > 0) { if (ex < ey && ex < eb) return [x < 0 ? -1 : 1, 0, 0, ex + 0.05]; if (ey < eb) return [0, y < 70 ? -1 : 1, 0, ey + 0.05]; return [0, 0, z < -70 ? -1 : 1, eb + 0.05]; }
    for (var i = 0; i < 2; i++) { var zz = i ? -130 : 130; if (Math.abs(z - zz) > 5 + r) continue; h = rod(0, 24, 40, -4, zz, 4, x, y, z, r) || rod(0, 24, -40, -4, zz, 4, x, y, z, r); if (h) return h; } return null;
  };

  // ---- ゲリュオンの戦い方: 砲 6 → エンジン 2（うしろの噴射は熱い）→ 艦橋
  function geryon(S, side, done) {
    var P = S.P, X = side * 325, T = [], bt = 3, mt = 2, H; function gun(x, y, z, nx, ny) { return { stg: 0, p: [x, y, z], n: [nx, ny, 0], hp: 45, r: 5.6, arm: 1, nm: 'gun', pts: 600, size: 2.4 }; }
    H = M.hull(S, { id: 'geryon', name: 'ゲリュオン', sub: '装甲戦艦', mesh: 'ger', len: 480, x: X, y: 30, z: 0, yaw: PI, T: 4.4, tA: 85, solid: M.gerSolid,
      parts: [gun(0, 55, 150, 0, 1), gun(0, 57, 40, 0, 1), gun(62, -8, 100, 0.94, 0.34), gun(-62, -8, 100, -0.94, 0.34), gun(66, -8, -96, 0.94, 0.34), gun(-66, -8, -96, -0.94, 0.34), { stg: 1, p: [44, -16, -238], n: [0.25, 0, -1], hp: 150, r: 15, arm: 1, nm: 'eng', pts: 1500, size: 4 }, { stg: 1, p: [-44, -16, -238], n: [-0.25, 0, -1], hp: 150, r: 15, arm: 1, nm: 'eng', pts: 1500, size: 4 }, { stg: 2, p: [0, 88, -66], n: [0, 1, 0], hp: 240, r: 12, nm: 'bri', pts: 4000, size: 5 }],
      move: function (h) {
        if (h.dead) { h.roll = side * h.dt * 0.012; h.y -= h.dt * 0.5 * DT; return; } var u = S.shot3 && S.shot3.k === 'arrive' ? clamp(S.shot3.t / S.shot3.T, 0, 1) : 1, k = 1 - Math.pow(1 - u, 2.6); h.x = M.lerp(side * 420, X, k); h.y = 30 + (1 - k) * 90 + (u >= 1 ? Math.sin(h.t * 0.35) * 2.5 : 0); h.z = (1 - k) * 1150; h.pitch = (1 - k) * 0.12; if (S.lockCtl) return; attack(h);
      },
      stage: function (h, n) { S.warAdd(0.04); S.say(n === 1 ? 'ger_eng' : 'ger_bri'); }, bonus: 2500, fall: function () { S.warAdd(0.04); S.es.length = 0; S.bm.length = 0; S.say('ger_end'); S.cut('snap', 4.4, done); }
    });
    function attack(h) {
      H.parts.forEach(function (e, i) {      // 砲: 船が見えていれば 2 発ずつ
        if (e.nm !== 'gun' || e.dead) return; var dx = P.x - e.x, dy = P.y - e.y, dz = P.z - e.z, d = Math.hypot(dx, dy, dz) || 1, n = M.dir(h.b, e.n[0], e.n[1], 0), see = d < 270 && (dx * n[0] + dy * n[1] + dz * n[2]) / d > -0.12, c; e.hy = Math.atan2(dx, dz); e.hp2 = -Math.asin(clamp(dy / d, -1, 1)); e.see = see; e.tc = (e.tc === undefined ? i * 0.45 : e.tc) + DT; c = e.tc % 2.9; e.tele = see && c > 2.4 ? (c - 2.4) * 2 : 0; if (see && (c < DT || (c > 0.22 && c - DT <= 0.22))) S.shoot(e, 'aim', { sp: 98 });
      });
      var en = H.parts.filter(function (e) { return e.nm === 'eng' && !e.dead; }); en.forEach(function (e) { var l = M.unloc(h.b, h.pos(), [P.x, P.y, P.z]); if (l[2] < -246 && l[2] > -350 && Math.hypot(l[0] - e.P[0], l[1] - e.P[1]) < 9.5) S.hitP(12, P.x, P.y, P.z, 'jet'); });
      if (h.stage === 1) { mt -= DT; if (mt <= 0) { mt = 5.4; var w = h.at(0, 56, -190); if (Math.hypot(P.x - w[0], P.y - w[1], P.z - w[2]) < 330) S.shoot({ x: w[0], y: w[1], z: w[2], k: 'part' }, 'mis', { c: 2 }); } }
      if (h.stage === 2) { bt -= DT; var b = by('bri'); b.tele = bt < 0.6 ? 1 - bt / 0.6 : 0; if (bt <= 0) { T.k = (T.k || 0) + 1; bt = T.k % 2 ? 3.4 : 4.6; var bd = Math.hypot(P.x - b.x, P.y - b.y, P.z - b.z); if (bd < 420) { if (T.k % 2) S.shoot(b, 'ring', { c: 7, sprd: 0.13, sp: 76, a: T.k * 0.5 }); else S.bigBeam(function () { return h.at(0, 40, 236); }, { own: b, r: 2.6 }); } } }
    }
    function by(n) { return H.parts.filter(function (e) { return e.nm === n; })[0]; } return H;
  }

  // ================================================================ 白帆船団（人の乗っていない船 6 隻）と、小さな無人機トビウオ
  // 置き場所 [x, y, z]。g = 大型艦が来る側（1 か -1）
  var SLOT = {
    1: function () { return [[-250, 40, -40], [285, 100, 10], [-345, -70, -170], [335, -50, -200], [-170, 130, -350], [165, -100, -370]]; },
    2: function (g) { return [[-g * 245, 115, -50], [-g * 310, 15, 200], [-g * 365, -60, -190], [g * 150, -130, -400], [-g * 170, 140, -330], [g * 40, 175, -420]]; },
    4: function () { return [[-128, 176, 560], [142, 160, 600], [-256, 226, 690], [270, 216, 730], [-60, 252, 770], [92, 108, 800]]; },      // さいごの見せ場: うしろから追いこして、紅い月のまわりにならぶ
    3: function () { return [[-165, 14, -335], [165, 14, -335], [-275, -12, -318], [275, -12, -318], [-55, 34, -345], [55, 34, -345]]; }
  };
  M.ALLY = ['しぶし丸', 'びろう丸', 'なつい丸', 'だぐり丸', 'おおすみ丸', 'せんげん丸'];
  // 船体の当たり（やわらかい: 傷なしで押し出す）
  function allySolid(w, x, y, z, r) {
    var dx = x - w.x, dy = y - w.y, dz = z - w.z, f = w.f, lz = dx * f[0] + dz * f[2], lx = dx * f[2] - dz * f[0], a = 14 + r, b = 13 + r, c = 74 + r, q = Math.sqrt(lx * lx / (a * a) + dy * dy / (b * b) + lz * lz / (c * c)); if (q >= 1) return null;
    if (q < 0.02) return [0, 1, 0, 6, 1]; var nx = lx / (a * a), ny = dy / (b * b), nz = lz / (c * c), l = Math.hypot(nx, ny, nz); nx /= l; ny /= l; nz /= l; return [nx * f[2] + nz * f[0], ny, -nx * f[0] + nz * f[2], Math.min(6, (1 / q - 1) * Math.hypot(lx, dy, lz) + 0.05), 1];
  }
  function allies(S) {
    var P = S.P, R = S.rnd, hard = S.solid, n = 0, nx = 0, help = 0, aidT = 12, figT = 8, far = 0; S.al = []; S.fish = []; S.duel = []; S.helped = 0; S.fishN = 0; S.side = 1;
    SLOT[1]().forEach(function (p, i) { S.al.push({ i: i, name: M.ALLY[i], x: p[0] * 0.55, y: p[1] - 90, z: p[2] - 700 - i * 30, a: null, p: p, mt: -0.3 - i * 0.22, T: 7.4, yaw: 0, pitch: 0, roll: 0, f: [0, 0, 1], v: 0, hp: 1, dead: false, down: 0, hurt: 0, th: 0, gun: 3 + i * 0.9, ph: i * 1.7 }); });
    S.al.forEach(function (w) { w.a = [w.x, w.y, w.z]; });
    S.alive = function () { return S.al.filter(function (w) { return !w.dead; }).length; };
    // 幕ごとの置き場所へ。cut = 1 なら、すぐ手前から（場面が切りかわるので、見えない所で動かす）
    S.slots = function (k, cut) { var q = SLOT[k](S.side); S.al.forEach(function (w) { w.p = q[w.i]; if (cut) { w.x = w.p[0]; w.y = w.p[1] - 6; w.z = w.p[2] - (cut === 2 ? 480 + w.i * 28 : 110); } w.a = [w.x, w.y, w.z]; w.mt = 0; w.T = cut === 2 ? 5.6 : cut ? 9 : 7; }); };
    S.solid = function (x, y, z, r) { var h = hard(x, y, z, r), i; if (h) return h; for (i = 0; i < S.al.length; i++) { var w = S.al[i]; if (w.dead || Math.abs(x - w.x) > 90 + r || Math.abs(z - w.z) > 90 + r || Math.abs(y - w.y) > 14 + r) continue; h = allySolid(w, x, y, z, r); if (h) return h; } return null; };
    S.sinkAlly = function (i) {      // 守れなかった船がしずむ。2 隻は必ず残る
      var w = S.al[i]; if (!w || w.dead) return; w.th = 0; if (S.alive() <= 2) { w.hurt = 1; S.emit('allyhurt', { i: i, name: w.name, x: w.x, y: w.y, z: w.z }); return; }
      w.dead = true; w.down = S.t; w.hp = 0; S.warAdd(-0.05); S.emit('allydown', { i: i, name: w.name, x: w.x, y: w.y, z: w.z });
    };
    // 味方の一斉射撃（絵と音だけ。c = 撃つ船の数）。遠い艦を k 隻しずめる
    function farPick(front, skip) { var a = S.armada || [], b = null, bs = -9, i; for (i = 0; i < a.length; i++) { var e = a[i]; if (e.dead || !e.wing || skip && skip.indexOf(e) >= 0) continue; var d = V.norm([e.x - P.x, e.y - P.y, e.z - P.z]), c = V.dot(d, P.f) * (front ? 1 : 0.3) + R() * 0.5; if (c > bs) { bs = c; b = e; } } return b; }
    // 大きな相手: 第二幕は大型艦、第三幕は旗艦（盾があるうちは、盾の表面に当たる）。絵だけで、体力はへらさない
    function big(w) {
      var H = S.hl && S.hl[0], B = S.boss, c, d, q, z, A, b, k; if (H && !H.dead) return { x: H.x, y: H.y + 20, z: H.z + (R() - 0.5) * 260 }; if (S.act !== 3 || !B || B.dead) return null;
      c = [0, 6, 4 + (R() - 0.5) * 300]; d = V.norm(V.sub([w.x, w.y, w.z], c)); if (B.ph) return { x: d[0] * 14, y: 10 + d[1] * 12, z: c[2] * 0.6 };
      q = [d[0] / 64, d[1] / 62, d[2] / 246]; z = (c[2] - 4) / 246; A = V.dot(q, q); b = z * q[2]; k = (Math.sqrt(b * b + A * (1 - z * z)) - b) / A; return { x: d[0] * k, y: 6 + d[1] * k, z: c[2] + d[2] * k };
    }
    S.volley = function (k) { var live = S.al.filter(function (w) { return !w.dead; }), t = [], i; for (i = 0; i < k; i++) { var e = farPick(1, t); if (!e) break; t.push(e); S.after(0.75 + i * 0.3, S.sinkFar.bind(S, e, 'al')); } live.forEach(function (w, j) { var e2 = t[j % (t.length || 1)] || farPick(0) || big(w); if (e2) S.emit('salvo', { i: w.i, a: [w.x, w.y, w.z], b: [e2.x, e2.y, e2.z], big: 1 }); }); S.emit('volley', { n: live.length }); };

    function ships() {
      S.al.forEach(function (w) {
        w.ph += DT; if (w.dead) { var q = S.t - w.down; w.y -= DT * Math.min(16, q * 5); w.x += w.f[0] * 9 * DT; w.z += w.f[2] * 9 * DT; w.roll += DT * 0.12 * (w.i % 2 ? 1 : -1); w.pitch += DT * 0.05; return; }
        w.mt += DT; var x = w.x, y = w.y, z = w.z, u = clamp(w.mt / w.T, 0, 1), k = 1 - Math.pow(1 - u, 3), s = Math.min(1, u * u); w.x = M.lerp(w.a[0], w.p[0], M.io(u)) + Math.sin(w.ph * 0.21) * 5 * s; w.y = M.lerp(w.a[1], w.p[1], M.ss(0, 0.8, u)) + Math.sin(w.ph * 0.47) * 3 * s; w.z = M.lerp(w.a[2], w.p[2], k) + Math.sin(w.ph * 0.13) * 7 * s;
        w.v = damp(w.v, (w.z - z) / DT, 4, DT); w.yaw = damp(w.yaw, clamp((w.x - x) / DT / Math.max(40, w.v), -0.35, 0.35), 2, DT); w.pitch = damp(w.pitch, clamp(-(w.y - y) / DT / Math.max(60, w.v), -0.2, 0.2), 2, DT); w.roll = damp(w.roll, -w.yaw * 0.7 + Math.sin(w.ph * 0.4) * 0.02, 2, DT); w.f = [Math.sin(w.yaw), 0, Math.cos(w.yaw)];
        w.gun -= DT; if (w.gun <= 0 && S.t > 5 && !S.calm) { w.gun = 3.4 + R() * 2.2 - S.aid * 0.5; var e = (S.act > 1 && R() < 0.6 ? big(w) : null) || farPick(0) || big(w); if (e) S.emit('salvo', { i: w.i, a: [w.x, w.y, w.z], b: [e.x, e.y, e.z] }); }
      });
      // 応援: 戦況がよいほど、遠い艦をしずめる・近くの敵をうつ間が短い
      if (S.t < 14 || S.lockCtl) return; aidT -= DT; if (aidT <= 0) { aidT = [24, 17, 12, 8][S.aid]; if (far < 18) { far++; S.volley(1); } } figT -= DT;
      if (figT <= 0) { figT = [22, 14, 9, 6][S.aid]; var t = S.en.filter(function (e) { return (e.k === 'fighter' || e.k === 'stealth') && !e.tag && !e.duel && !e.dead && e.on; })[0]; var w = S.al.filter(function (q) { return !q.dead; })[0]; if (t && w) { S.emit('salvo', { i: w.i, a: [w.x, w.y, w.z], b: [t.x, t.y, t.z], near: 1 }); S.after(0.3, function () { if (!t.dead && !t.gone) { t.nopts = 1; S.kill(t); } }); } }
    }

    // ---- トビウオと敵の追いかけっこ。help = 1 はトビウオが追われている組（敵をたおすと助かる）
    function at(d, a, o) { o[0] = d.c[0] + Math.cos(a) * d.r; o[1] = d.c[1] + Math.sin(a * 2 + d.q) * 20 + Math.sin(a * 0.7) * 8; o[2] = d.c[2] + Math.sin(a) * d.r * 1.2; return o; }
    function pose(e, d, a, tmp) { at(d, a, tmp); var x = tmp[0], y = tmp[1], z = tmp[2]; at(d, a + 0.04 * d.w, tmp); var f = V.norm([tmp[0] - x, tmp[1] - y, tmp[2] - z]); e.x = x; e.y = y; e.z = z; e.f = f; e.yaw = Math.atan2(f[0], f[2]); e.pitch = -Math.asin(clamp(f[1], -1, 1)); e.roll = d.w * 0.75 + Math.sin(a * 3) * 0.3; }
    function spawn() {
      var i, c, d, hp = help % 5 === 1 || help % 5 === 4; help++; for (i = 0; i < 5; i++) { c = [P.x + P.b.f[0] * R.r(120, 210) + R.r(-90, 90), clamp(P.y + R.r(-46, 60), -110, 150), P.z + P.b.f[2] * R.r(120, 210) + R.r(-90, 90)]; if (Math.hypot(c[0], c[2]) < 470 && !S.solid(c[0], c[1], c[2], 46)) break; if (i === 4) return; }
      if (hp && S.duel.filter(function (q) { return q.help; }).length >= 2) hp = false; d = { c: c, r: R.r(46, 72), q: R.r(0, 6), a: R.r(0, 6), w: R.s(), t: 0, T: hp ? 17 + S.losses * 2 : R.r(9, 14), help: hp ? 1 : 0, fish: { x: 0, y: 0, z: 0, yaw: 0, pitch: 0, roll: 0, f: [0, 0, 1], dead: false, n: ++n }, foe: null, end: 0 }; var tmp = [0, 0, 0], lag = 20 / d.r;
      d.foe = S.add('fighter', { ghost: 1, keep: 1, hp: 5, duel: 1, fly: function (e) { if (d.end && d.help && d.fish.dead) { e.x += e.f[0] * 80 * DT; e.y += 26 * DT; e.z += e.f[2] * 80 * DT; if (d.end > 3.4) e.gone = true; return; } pose(e, d, d.a - (d.help ? lag * d.w : -lag * d.w), tmp); if (d.help && R() < 0.05) S.emit('eshot', { x: e.x, y: e.y, z: e.z, w: 'fake', to: d.fish }); } }); d.foe.d = d; pose(d.fish, d, d.a, tmp); pose(d.foe, d, d.a - (d.help ? lag * d.w : -lag * d.w), tmp); d.tmp = tmp; S.duel.push(d); S.fish.push(d.fish);
    }
    function duels() {
      nx -= DT; if (S.t > 11 && !S.lockCtl && nx <= 0 && S.duel.length < (S.solo ? 3 : [0, 4, 4, 6][S.act])) { nx = 3.6; spawn(); }
      S.duel = S.duel.filter(function (d) {
        d.t += DT; if (!d.fish.dead && !d.home) { d.a += d.w * 60 / d.r * DT; pose(d.fish, d, d.a, d.tmp); if (!d.help && !d.foe.dead && R() < 0.05) S.emit('salvo', { a: [d.fish.x, d.fish.y, d.fish.z], b: [d.foe.x, d.foe.y, d.foe.z], small: 1 }); }
        if (d.end) { d.end += DT; if (d.end > 3.5 || d.foe.gone) { d.fish.gone = 1; return false; } if (!d.fish.dead) { d.home = 1; var f = d.fish; f.x += f.f[0] * 90 * DT; f.y += 34 * DT; f.z += f.f[2] * 90 * DT; f.pitch = damp(f.pitch, -0.5, 3, DT); f.roll = damp(f.roll, 0, 3, DT); } return true; }
        if (d.foe.dead || d.foe.gone) { d.end = 0.001; if (d.help && !d.foe.nopts) { S.fishN++; S.warAdd(0.03); S.score += 300; S.emit('fishsaved', { n: S.fishN, x: d.fish.x, y: d.fish.y, z: d.fish.z }); } return true; }
        if (d.t > d.T) { d.end = 0.001; if (d.help) { d.fish.dead = true; S.emit('boom', { x: d.fish.x, y: d.fish.y, z: d.fish.z, s: 1.2, en: 'fish' }); } else { d.foe.nopts = 1; S.kill(d.foe); } } return true;
      }); S.fish = S.fish.filter(function (f) { return !f.gone && !f.dead; });
    }
    S.alUpd = function () { ships(); duels(); };
  }

  // ================================================================ 守る場面: 船がねらわれる（同じときに 1 つだけ。咲を助ける場面とも重ねない）
  function guards(S) {
    var P = S.P, idle = 0, plan = { 1: [[25, 'ship'], [52, 'saki']], 2: [[20, 'saki'], [38, 'ship']], 3: [[14, 'saki'], [30, 'ship']] }, did = {}, saki = 0, hN = 0; S.guard = null;
    function saved() { var w = S.wm1('saki'); return saki || !w || w.out; }
    S.sakiDone = function (v) { if (v !== undefined) saki = v; return saki ? 1 : 0; };
    S.threat = function (i, q) {
      q = q || {}; var w = S.al[i], n = q.n || 3, j, G; if (!w || w.dead || S.guard) return null; G = S.guard = { i: i, w: w, t: 0, T: (q.T || 26) + S.losses * 3, foes: [], n: n }; w.th = 1;
      for (j = 0; j < n; j++) { var k = j / n * PI * 2, pr = { x: w.x, y: w.y, z: w.z, f: w.f, k: k }, e = S.add('fighter', { x: w.x - w.f[0] * 150 + Math.cos(k) * 30, y: w.y + 40 + Math.sin(k) * 20, z: w.z - w.f[2] * 150 + j * 8, ghost: 1, hp: 7, keep: 1, tag: 1, chase: pr, ox: 0, oy: 0, guard: 1 }); e.pr = pr; G.foes.push(e); } ring(G);
      S.say(['ally_help', 'ally_help2'][hN++ % 2]); S.emit('threat', { i: i, name: w.name, n: n, T: G.T }); return G;
    };
    function ring(G) { var w = G.w; G.foes.forEach(function (e, j) { var p = e.pr, a = p.k + G.t * 0.9, l = Math.sin(G.t * 0.55 + j * 2) * 52, c = Math.cos(a) * 32, s = Math.sin(a) * 24; p.f = w.f; p.x = w.x + w.f[2] * c + w.f[0] * l; p.y = w.y + s + 6; p.z = w.z - w.f[0] * c + w.f[2] * l; }); }
    function guard() {
      var G = S.guard, w = G.w, live = G.foes.filter(function (e) { return !e.dead && !e.gone; }); G.t += DT; G.n = live.length; w.hp = clamp(1 - G.t / G.T, 0, 1); ring(G);
      if (!live.length) { w.th = 0; w.hp = 1; S.guard = null; S.helped++; S.warAdd(0.06); S.score += 1000; S.say(['ally_ok2', 'ally_ok'][S.helped % 2]); S.emit('guarded', { i: w.i, name: w.name, x: w.x, y: w.y, z: w.z }); }
      else if (G.t >= G.T) { S.guard = null; S.sinkAlly(w.i); if (!w.dead) w.hp = 0.3; S.say(w.dead ? 'ally_lost' : 'ally_hurt'); live.forEach(function (e, j) { e.tag = 0; e.chase = { x: e.x + (j % 2 ? 1 : -1) * 900, y: 420, z: e.z + 700, f: [0, 0, 1] }; S.after(5, function () { e.gone = true; }); }); }
    }
    return function () {
      if (S.guard) { idle = 0; guard(); return; } var sk = S.wm1('saki'); if (sk && sk.ch) { idle = 0; return; } idle += DT; if (idle < 6) return;
      plan[S.act].some(function (q, j) {
        var key = S.act + '.' + j; if (did[key] || S.actT < q[0]) return false; did[key] = 1; if (q[1] === 'saki') { if (saved()) return false; saki = 1; S.rescue('saki', { n: 2, T: 20 }); return true; }
        var b = null, bd = 1e9; S.al.forEach(function (w) { if (w.dead) return; var d = Math.hypot(w.x - P.x - P.f[0] * 160, w.y - P.y, w.z - P.z - P.f[2] * 160); if (d < bd) { bd = d; b = w; } }); if (b) S.threat(b.i, { n: S.act === 3 && !S.solo ? 4 : 3 }); return true;
      });
    };
  }

  M.war2 = function (S, o, W) {
    var P = S.P, B = W.B, base = S.upd, rel = [], half = 0, gap = 0, end = 0, auto = 0;      // いまの ② は、はじめから旗艦との短い戦い（first）。三つの幕は、前の版の区切りの記録からつづけられるように残してある（o.cp。検査では o.acts）
    S.act = 1; S.actT = 0; S.t0 = 0; S.war = 0.3; S.aid = 1; S.waveN = 4;
    S.warAdd = function (d) { S.war = clamp(S.war + d, 0, 1); S.aid = Math.min(3, Math.floor(S.war * 4 + 1e-9)); };

    // ---- 第一幕: 旗艦の盾に光を送る巡洋艦 8 隻（遠い艦の先頭）。前の 4 隻は正面、あとの 4 隻は横とうしろ
    //      第二幕・第三幕のはじめには、しずんだ列へ、帝国の増援がへさきの向きに入ってくる（着くまで 8 秒）
    //      人がよく撃つと、48 隻は第二幕までにほとんどしずんで、味方の一斉射撃の相手がいなくなるため
    S.fill = function (groups, wait, again) {      // wait = 知らせを出すまでの秒。again = 区切りからのやり直し（そのときの艦の数は、区切りに入っている）
      var n = 0; groups.forEach(function (j) { for (var i = 0; i < 4; i++) { var e = S.armada[j * 4 + i]; e.relay = 0; if (again || !e.dead || S.t - e.down < 3.4) continue; e.dead = e.blown = false; e.on = true; e.hp = e.mhp = e.hp0; e.hitAt = -10; e.inT = S.t; n++; } });
      rel = rel.filter(function (e) { return e.relay; }); S.form(); if (n > 3) S.after(wait, function () { S.emit('fill', { n: n }); });
    };
    //      旗艦がしずんだあとの見せ場（S.calm）では、灯の消えた艦を、うしろに置いてきている（月の前に、かぶらないように）
    function inbound(ships) { ships.forEach(function (e) { if (e.dead) return; if (S.calm) { e.p = V.mad(e.p, [0, 0, 1], -4000); e.z = e.p[2]; return; } if (e.inT === undefined) return; var k = 1 - clamp((S.t - e.inT) / 8, 0, 1); if (!k) { e.inT = undefined; return; } e.p = V.mad(e.p, e.b.f, -1100 * k * k); e.x = e.p[0]; e.y = e.p[1]; e.z = e.p[2]; }); }
    S.onArmada = function (ships) { var form = S.form; S.form = function () { form(); inbound(ships); }; ships.forEach(function (e) { e.hp0 = e.mhp; }); rel = [0, 1, 10, 11, 9, 8, 7, 6].map(function (j, i) { var e = ships[j * 4]; e.relay = 1; e.half = i >> 2; return e; }); if (o.cp) back(o.cp); else if (!o.acts) first(); };
    S.relLeft = function () { return rel.filter(function (e) { return !e.dead; }).length; };
    S.onSink = function (e, by) { S.warAdd(e.relay ? 0.02 : by === 'al' ? 0.003 : 0.006); if (e.relay && S.act === 1) S.emit('relay', { n: S.relLeft(), x: e.x, y: e.y, z: e.z }); };
    function wave(h) { return rel.filter(function (e) { return e.half === h && !e.dead; }); }
    function light(h) { if (wave(h).length) S.say(['relay1', 'relay2'][h]); wave(h).forEach(function (e) { e.relay = 2; e.hp = e.mhp = 150; }); S.emit('light', { n: S.relLeft(), h: h }); }
    function act1() {
      if (half === 0) { if (S.actT >= 9) { half = 1; light(0); S.emit('act', { n: 1, name: M.ACTS[1] }); } return; }
      if (half === 1 && !wave(0).length) { gap += DT; if (gap >= 3) { half = 2; light(1); } }
      if (S.actT > 38 && !S.flags.loop) { S.flags.loop = 1; S.say('fleet3'); }
      if (S.actT > 84 && (auto -= DT) <= 0) { auto = 8; var e = rel.filter(function (q) { return q.relay === 2 && !q.dead; })[0]; if (e) S.sinkFar(e, 'al'); }      // 長引いたら、味方がしずめる
      if (half === 2 && !S.relLeft()) { end += DT; if (end >= 2.2) S.actTo(2); }
    }

    allies(S, o); var defend = guards(S);

    // ---- 見せ場: 決まった秒だけ、操作を止めてカメラを動かす（そのあいだは傷を受けない）
    var held = null; S.shot3 = null; function pose(x, y, z, yaw) { held = { x: x, y: y, z: z, yaw: yaw }; hold(); held = null; }
    function hold() { if (!held) return; P.x = held.x; P.y = held.y; P.z = held.z; P.yaw = held.yaw; P.pitch = 0.06; P.wy = P.wp = P.ax = P.ay = 0; P.acro = null; P.auto = 0; P.rollT = 0; P.chg = 0; P.locks = []; P.b = M.basis(P.yaw, P.pitch, 0); P.f = P.b.f.slice(); }
    S.cut = function (k, T, fn) { S.shot3 = { k: k, t: 0, T: T, fn: fn }; held = { x: P.x, y: P.y, z: P.z, yaw: P.yaw }; S.lockCtl = 1; P.inv = Math.max(P.inv, T + 1); };
    function cuts() { var c = S.shot3; if (!c) return; c.t += DT; hold(); S.es.length = 0; P.inv = Math.max(P.inv, 1); if (c.t >= c.T) { S.shot3 = null; held = null; S.lockCtl = 0; if (c.fn) c.fn(); if (S.over) S.shot3 = c; } }      // 区間が終わる見せ場は、さいごの絵のまま残す（突破の板のうしろ）
    // 太い光: 先に細い赤い線。ねらいは、撃つ 0.65 秒前に止まる。当たるのは光ったしゅんかん（hot）だけで、あとは光の残り
    //   まっすぐ飛ぶと当たり、曲がる・上がる・速さを変える・回転よけなら当たらない。横を向いて飛んでいる船には、砲手がねらいをはずす
    S.bigBeam = function (from, q) {
      q = q || {}; var aim = null; return S.beam(Object.assign({ tele: 1.25, dur: 0.75, hot: 0.06, r: 2.6, d: 16, big: 1, upd: function (b) {
        b.a = from(); var lock = b.t >= b.tele - 0.65, t = Math.max(0, b.tele + b.hot / 2 - b.t), d, l;
        if (!lock || !aim) { aim = V.mad([P.x, P.y, P.z], P.b.f, P.sp * t); if (q.miss) aim = V.mad(V.mad(aim, P.b.r, q.miss), P.b.u, 6); }
        else if (!b.lock) { d = V.norm(V.sub(b.a, [P.x, P.y, P.z])); if (V.dot(d, P.b.f) < 0.72) aim[1] += (S.rnd() < 0.5 ? -1 : 1) * 24; }
        b.lock = lock; d = V.sub(aim, b.a); l = V.len(d) || 1; b.e = V.mad(b.a, d, (l + 420) / l);
      } }, q));
    };

    // ---- 敵の艦隊の砲撃: 正面 ±32° の遠い艦だけ（それより横だと、曲がっても光をよこ切ってしまう）。3 回に 1 回は誘導弾 3 発。now = 1 なら、すぐに太い光（検査用）
    var ft = 0, fk = 0;
    S.farFire = function (now) {
      var a = [], i, k; ft = 5.5 + S.losses * 1.2 + (S.act === 2 ? 4 : S.solo ? 1.5 : 0); if (!S.armada) return null;
      for (i = 0; i < S.armada.length; i++) { var e = S.armada[i]; if (e.dead) continue; var d = V.norm([e.x - P.x, e.y - P.y, e.z - P.z]), c = V.dot(d, P.b.f), ok = c > 0.85 && c < 0.992; for (k = 1; ok && k < 9; k++) if (S.solid(P.x + d[0] * k * 55, P.y + d[1] * k * 55, P.z + d[2] * k * 55, 5)) ok = false; if (ok) a.push([c * 2.2 + (e.wing ? 0 : 0.1) + S.rnd() * 0.12, e, d]); }
      if (!a.length) { ft = 1; return null; } a.sort(function (p, q) { return q[0] - p[0]; }); var s = a[0][1], f = a[0][2]; fk++;
      if (!now && fk % 3 === 0) { var o = V.mad([P.x, P.y, P.z], f, 330), b = M.look(f); for (i = 0; i < 3; i++) { var x = i - 1, y = i === 1 ? 1 : -0.6; S.add('missile', { x: o[0] + b.r[0] * x * 16, y: o[1] + y * 10, z: o[2] + b.r[2] * x * 16, vx: b.r[0] * x * 30 - f[0] * 60, vy: y * 22, vz: b.r[2] * x * 30 - f[2] * 60, from: 'far' }); } S.emit('eshot', { x: o[0], y: o[1], z: o[2], w: 'mis', far: 1 }); if (!S.flags.fm) { S.flags.fm = 1; S.say('farmis'); } return s; }
      var first = !S.flags.fb; if (first) { S.flags.fb = 1; S.say('farfire'); }      // 開戦の一発目は、わざとそらして、赤い線の意味を見せる
      S.bigBeam(function () { return [s.x, s.y, s.z]; }, { far: 1, own: s, miss: first ? (V.dot(f, P.b.r) < 0 ? 15 : -15) : 0 }); return s;
    };
    function fleetFire() { if (S.lockCtl || B.dead || S.actT < (S.act === 1 ? 17.5 : 7)) return; ft -= DT; if (ft <= 0) S.farFire(); }
    B.gens.forEach(function (g) { var f = g.onDie; g.onDie = function (e) { f(e); S.warAdd(0.04); S.volley(2); }; });

    // ---- 幕を変える
    var wide = S.free, enter = {
      2: function (again) {
        S.fill([2, 3, 10, 11], 4.6, again); S.side = P.x < 0 ? -1 : 1; S.slots(2, 1); var g = S.side; S.waveN = 3; S.waveT = 9; S.free = { c: [g * 190, 40, 0], r: 640 };      // 飛べる広さを、大型艦の側へずらして広げる（回りこんでも「そっちは外だ」にならない）
        S.it.forEach(function (t) { if (t.x * g > 180) t.x = g * 165; }); W.heals.forEach(function (h) { if (h.p[0] * g > 180) h.p[0] = g * 165; });      // 大型艦の来る所にある物を、どける
        [[-g * 150, -100, 262], [g * 60, 170, 330], [-g * 40, 150, 440]].forEach(function (p, i) { var e = W.esc[i]; if (e && !e.dead) { e.x = p[0]; e.y = p[1]; e.z = p[2]; } });
        S.en.forEach(function (e) { if (!e.boss && !e.part && e.k !== 'escort' && !e.tag && !e.duel) e.gone = true; });
        pose(g * 150, 110, -430, g * 0.1); geryon(S, g, function () { S.actTo(3); }); S.cut('arrive', S.losses ? 1.6 : 3.8, function () { S.say('ger2'); }); S.say('ger1');
      },
      3: function (again) { S.free = wide; S.fill([0, 1, 10, 11], 4.4, again); S.after(3.4, function () { S.volley(2); }); S.say('all1'); S.after(4.6, function () { S.say('fleet2'); }); S.slots(3, 1); S.waveN = 4; S.waveT = 8; S.hl = null; pose(0, 104, -520, 0); aim(); }
    };
    S.actTo = function (n, again) {
      if (S.over || n <= S.act) return; S.act = n; S.actT = 0; if (!again) { P.hp = Math.min(100, P.hp + 60); P.kits = Math.min(3, P.kits + 1); } P.heal = 1; S.flags.low = 0; S.es.length = 0; S.bm.length = 0;
      S.emit('act', { n: n, name: M.ACTS[n] }); enter[n](again);
    };
    // ---- いまの ②: はじめから旗艦との戦い。船団が左右から前へ出て、すぐに一斉射撃。敵は少なめで、幕の知らせと区切りは出さない
    function first() { rel.forEach(function (e) { e.relay = 0; }); rel = []; half = 3; S.solo = 1; S.war = 0.5; S.warAdd(0); S.act = 3; S.waveN = 2; S.waveT = 15; S.slots(3, 1); pose(0, 104, -520, 0); aim(); S.after(4.6, function () { S.say('all1'); S.volley(2); }); S.after(9.4, function () { S.say('fleet2'); }); }
    function aim() { B.hush = 0; B.gens.forEach(function (g) { if (!g.dead) { g.on = true; g.nolock = 0; } }); }
    // ---- 終わり: 旗艦がしずんだあと、白帆の船が左右にならんで、汽笛を鳴らしながら月へ向かう
    S.sail = function (fn) {
      if (S.over) return; S.calm = 1; S.guard = null; S.duel.forEach(function (d) { d.foe.gone = true; }); S.duel = []; S.fish = []; S.en.forEach(function (e) { if (!e.boss) e.gone = true; }); S.ps.length = 0; if (S.form) S.form();
      pose(0, 190, 330, 0); S.slots(4, 2); S.wm.forEach(function (w, j) { w.ch = null; w.fix = [j ? 25 : -25, 184, 308]; w.cd = 99; }); S.cut('sail', 5.2, fn); S.after(0.5, function () { S.emit('horn', { n: S.alive() }); S.say('horn'); });
    };
    // ---- 区切り: 幕のはじめの様子。負けたとき・つづきからは、ここから
    S.cp = function () {
      return { v: 1, act: S.act, score: S.score, kills: S.kills, multi: S.multi, saved: S.saved, lost: S.lost, dmg: S.dmg, time: S.t + S.t0, shots: S.shots, hits: S.hits, best: S.best, sunk: S.sunk, helped: S.helped, fish: S.fishN,
        down: S.armada.filter(function (e) { return e.dead; }).map(function (e) { return e.index; }), al: S.al.map(function (w) { return w.dead ? 0 : 1; }), esc: W.esc.map(function (e) { return e.dead ? 0 : 1; }), war: S.war, frag: S.frag.slice(), ch: P.ch, kits: P.kits, cross: Math.round(P.cross), saki: !S.sakiDone() ? 0 : S.wm1('saki') && !S.wm1('saki').out ? 1 : 2 };
    };
    function back(c) {
      ['score', 'kills', 'multi', 'saved', 'lost', 'dmg', 'shots', 'hits', 'best', 'sunk', 'helped'].forEach(function (k) { S[k] = c[k]; }); S.fishN = c.fish; S.t0 = c.time; S.war = c.war; S.warAdd(0); S.frag = c.frag.slice(); S.it = S.it.filter(function (t) { return t.k !== 'frag' || !S.frag[t.id]; });
      c.down.forEach(function (n) { var e = S.armada[n]; e.dead = true; e.on = false; e.hp = 0; e.blown = true; e.down = -99; e.dz = e.z; }); var keep = 0; S.al.forEach(function (w, i) { if (c.al[i]) keep++; }); S.al.forEach(function (w, i) { if (!c.al[i] && keep >= 2) { w.dead = true; w.down = -99; w.y = -900; } });
      W.esc.forEach(function (e, i) { if (!c.esc[i]) { e.dead = e.gone = true; e.on = false; } }); P.ch = c.ch; P.kits = Math.min(3, Math.max(c.kits, o.losses ? 2 : 1)); P.cross = c.cross; if (c.saki) { S.sakiDone(1); if (c.saki === 2) S.wm = S.wm.filter(function (w) { return w.who !== 'saki'; }); } B.mute = 1; S.back = 1; half = 3; S.actTo(c.act, 1);
    }
    if (!o.cp) S.say('fleet1'); if (o.acts) { S.after(3, function () { S.say('ally1'); }); S.after(20.5, function () { S.say('ally2'); }); }
    B.hush = 1; B.gens.forEach(function (g) { g.on = false; g.nolock = 1; });      // 第三幕まで、盾の装置には当たらない（弾は、はじかれる）
    var hard = S.solid; S.solid = function (x, y, z, r) { var h = hard(x, y, z, r); if (h || !S.hl) return h; for (var i = 0; i < S.hl.length; i++) { h = S.hl[i].solid(x, y, z, r); if (h) return h; } return null; };
    var shotHit = S.solidShot; S.solidShot = function (x, y, z) { return shotHit(x, y, z) || !!(S.hl && S.hl.some(function (H) { return H.solid(x, y, z, 0.2); })); };
    S.upd = function (dt) { S.actT += DT; if (!S.lockCtl && !B.dead && S.t > 9 && S.war > 0.12) S.warAdd(-0.0016 * DT);      // 敵も、少しずつ押し返してくる
      cuts(); base(dt); if (S.act === 1) act1(); S.alUpd(); if (!S.lockCtl && !B.dead) defend(); fleetFire(); };
  };
})(typeof window !== 'undefined' ? window : globalThis);

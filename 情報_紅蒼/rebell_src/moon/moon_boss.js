// 志布志「紅い月へ」: ボスの戦い方（画面なしで動く）。M.BOSS.<名>(S) → S.boss。list(fn) で、描く部品を絵の側へ渡す
//   部品 = S.en の敵（part: 1）。on = 当てられる、solid = 当たるが効かない
(function (root) {
  'use strict';
  var M = root.MOON, V = M.v, PI = Math.PI, DT = 1 / 60, clamp = M.clamp, damp = M.damp, B0 = M.BOSS = {};

  function mk(S, id, name, sub) {
    var B = { id: id, name: name, sub: sub, t: 0, ph: 0, pt: 0, x: 0, y: 0, z: 0, yaw: PI, pitch: 0, roll: 0, parts: [], need: [], dead: false, dt: 0, cd: 2, k: -1, open: 0, glow: 0, shake: 0, wk: 1, tA: 50 };      // wk = 装甲のゆるみ（tA 秒をすぎると、25 秒ごとに 1 ずつ効きが増える。3 まで）
    B.pos = function () { return [B.x, B.y, (S.mode === 'rail' ? S.z : 0) + B.z]; };
    B.add = function (q, x, y, z) { var e = S.add('part', Object.assign({ part: 1, boss: 1, keep: 1 }, q)); e.P = [x, y, z]; B.parts.push(e); return e; };
    B.place = function () { B.b = M.basis(B.yaw, B.pitch, B.roll); var o = B.pos(); B.parts.forEach(function (e) { if (e.dead || e.free || !e.P) return; var w = M.loc(B.b, o, e.P[0], e.P[1], e.P[2]); e.x = w[0]; e.y = w[1]; e.z = w[2]; e.yaw = B.yaw; e.pitch = B.pitch; e.roll = B.roll; }); };
    B.at = function (x, y, z) { return M.loc(B.b, B.pos(), x, y, z); };
    B.phase = function (n) { B.ph = n; B.pt = 0; B.cd = 1.2; B.k = -1; S.emit('phase', { n: n, id: id }); };
    B.hp = function () { return B.need.reduce(function (a, e) { return a + Math.max(0, e.hp); }, 0); }; B.seal = function (a) { B.need = a; B.mhp = B.hp(); };
    B.tick = function () { B.t += DT; B.pt += DT; if (!B.dead) { B.wk = 1 + clamp((B.t - B.tA * (1 - 0.16 * S.help)) / 25, 0, 2); if (B.wk > 1.04 && !B.tiredS) { B.tiredS = 1; S.emit('tired', { id: id }); S.say('tired'); } } B.shake = Math.max(0, B.shake - DT * 2); };
    B.fall = function (T, fn) {      // たおれる: 爆発が続いて、さいごに大きく光る
      if (B.dead) return; B.dead = true; B.dt = 0; B.dT = T; B.dn = fn; S.es.length = 0; S.bm.length = 0; S.en.forEach(function (e) { if (!e.boss && !e.dead && !e.tag) { e.nopts = 1; S.kill(e); } }); B.parts.forEach(function (e) { e.on = false; e.ghost = 1; e.solid = 0; e.nolock = 1; }); S.emit('bossdown', { id: id }); S.P.inv = Math.max(S.P.inv, T + 1);
    };
    B.falling = function (spread) { if (!B.dead) return false; B.dt += DT; B.shake = 1; var n = B.dt < B.dT ? 0.12 : 0; if (S.rnd() < n) { var w = B.at((S.rnd() - 0.5) * spread[0], (S.rnd() - 0.5) * spread[1], (S.rnd() - 0.5) * spread[2]); S.emit('boom', { x: w[0], y: w[1], z: w[2], s: 1.4 + S.rnd() * 2, en: 'part' }); } if (B.dt >= B.dT && !B.gone) { B.gone = true; var o = B.pos(); S.emit('bigboom', { x: o[0], y: o[1], z: o[2] }); B.parts.forEach(function (e) { e.gone = true; }); S.boss = null; S.score += 5000; if (B.dn) B.dn(); } return true; };
    S.boss = B; var tell = function () { if (S.boss === B) S.emit('boss', { id: id, name: name, sub: sub }); }; if (S.t < 1) S.after(4.1, tell); else tell(); return B;      // はじめからいるボス（艦隊・炉）の警告は、区間の題が消えてから
  }
  function near(a, b) { return Math.abs(a - b); }
  function nearest(S, x, y) { return [clamp(S.P.x, -S.bx, S.bx), S.P.y]; }

  // ================================================================ 迎撃艦 ハルピュイア（区間① の終わり）
  B0.harpy = function (S, done) {
    var B = mk(S, 'harpy', 'ハルピュイア', '迎撃艦'), P = S.P, body, er, el, cn, side = 1; B.z = 460; B.y = 70; B.pitch = 0.3;
    body = B.add({ on: false, solid: 1, nolock: 1, hx: 6, hy: 5.4, hz: 17, hp: 1 }, 0, 0.5, 0); er = B.add({ hp: 210, arm: 1, r: 5.4, nm: 'e' }, 16.5, -1.6, 2); el = B.add({ hp: 210, arm: 1, r: 5.4, nm: 'e' }, -16.5, -1.6, 2); cn = B.add({ hp: 330, r: 5.8, on: false, solid: 1, nolock: 1, nm: 'c' }, 0, -7.4, 6); B.seal([er, el, cn]); B.cn = cn; B.er = er; B.el = el; B.beat = 0;
    function flap() { B.flap = (B.flap || 0) + DT * (B.ph === 3 ? 5 : 2.4); }
    function wingShot(s) { [0, 1, 2].forEach(function (i) { var w = B.at(s * (18 + i * 8), 5.5, 6); S.shoot({ x: w[0], y: w[1], z: w[2] }, 'fan', { c: 3, sprd: 0.075, sp: 74 + i * 6, lead: 0.2 }); }); }
    B.upd = function () {
      B.tick(); flap(); if (B.falling([60, 16, 40])) { B.y -= DT * (2 + B.dt * 5); B.roll += DT * 0.2; B.z += DT * 10; B.place(); return; }
      var tx = Math.sin(B.t * 0.55) * 9, ty = 4 + Math.sin(B.t * 0.9) * 3;
      if (B.ph === 0) { var a = M.io(Math.min(1, B.pt / 3.4)); B.z = M.lerp(460, 98, a); B.y = M.lerp(70, 4, a); B.pitch = 0.3 * (1 - a); if (B.pt > 3.8) { B.phase(1); S.say('harpy1'); } }
      else if (B.ph === 1 || B.ph === 3) {      // 羽の弾 → 小鳥 → 急降下
        B.x = damp(B.x, tx, 1.5, DT); B.y = damp(B.y, ty, 1.5, DT); B.z = damp(B.z, B.ph === 3 ? 92 : 98, 1.5, DT); B.roll = damp(B.roll, -Math.cos(B.t * 0.55) * 0.12, 3, DT); B.cd -= DT; if (B.wind > 0) { B.wind -= DT; B.glow = 1 - Math.max(0, B.wind) / 0.5; if (B.wind <= 0) { B.glow = 0; wingShot(side); if (er.dead || el.dead) S.after(0.35, function () { if (!B.dead) wingShot(-side); }); side = -side; } }
        if (B.cd <= 0) {
          B.k++; var k = B.k % 5; if (k === 0 || k === 1 || k === 3) { B.wind = 0.5; B.cd = 1.7; } else if (k === 2) { B.cd = 2.6; [0, 1, 2, 3].forEach(function (i) { var s = i % 2 ? 1 : -1, w = B.at(s * 24, 6, -2); S.add('drone', { delay: i * 0.18, path: [[0, w[0], w[1], B.z], [0.8, s * 34, 16, 92], [2.0, s * 20, -4 + i * 3, 62], [3.4, -s * 6, 4, 54], [4.6, -s * 28, 12, 30], [5.4, -s * 60, 26, -10]], fire: { at: 1.7, ev: 1.4, n: 2, k: 'aim', sp: 80 } }); }); } else { B.phase(2); B.cd = 0; S.sfx('screech', B.x, B.y, S.z + B.z); }
        } if (er.dead && el.dead && B.ph !== 4) { B.phase(4); S.es.length = 0; S.say('harpy2'); B.shake = 1; }
      } else if (B.ph === 2) {      // 急降下: 上がって、ねらった線の上を通りぬけ、上から前へもどる
        var u = B.pt; if (u < 1.3) { B.z = damp(B.z, 124, 3, DT); B.y = damp(B.y, 15, 3, DT); B.x = damp(B.x, P.x, 3, DT); B.pitch = damp(B.pitch, 0.12, 4, DT); B.lx = B.x; B.ly = P.y; B.warn = u / 1.3; } else if (u < 2.55) { B.warn = 0; var w2 = (u - 1.3) / 1.25; B.z = M.lerp(124, -46, w2 * w2); B.x = damp(B.x, B.lx, 6, DT); B.y = M.lerp(15, B.ly, M.ss(0, 0.45, w2)); B.pitch = 0.05; if (w2 > 0.3 && !B.scr) { B.scr = 1; S.sfx('ram', B.x, B.y, S.z + 40); } } else if (u < 4.6) { B.scr = 0; var w3 = (u - 2.55) / 2.05; B.z = M.lerp(-46, 98, M.io(w3)); B.y = M.lerp(34, 6, M.ss(0.35, 1, w3)) + Math.sin(w3 * PI) * 10; B.x = damp(B.x, 0, 1.4, DT); B.yaw = PI * M.ss(0.62, 0.95, w3); B.pitch = -0.1 * (1 - w3); } else { B.yaw = PI; B.phase(er.dead && el.dead ? 4 : 1); B.cd = 0.9; } if (B.ph === 1 && B.t > 200) B.ph = 1;
      } else if (B.ph === 4) {      // 腹の砲が開く: 太い光線と、扇の弾
        B.yaw = PI; B.x = damp(B.x, tx * 0.7, 1.4, DT); B.y = damp(B.y, 9 + Math.sin(B.t) * 2, 1.4, DT); B.z = damp(B.z, 88, 1.4, DT); B.roll = Math.sin(B.t * 2.1) * 0.06; B.open = damp(B.open, 1, 3, DT); if (B.pt > 1) { cn.on = true; cn.nolock = 0; } B.cd -= DT;
        if (B.cd <= 0) { B.k++; var j = B.k % 4; if (j === 0 || j === 2) { B.cd = 3.4; var hx = P.x, hy = P.y; S.beam({ tele: 1.3, dur: 1.2, r: 2.2, d: 18, own: cn, upd: function (b) { var w = B.at(0, -8.6, 17); if (b.t < b.tele - 0.5) { hx = damp(hx, P.x, 4, DT); hy = damp(hy, P.y, 4, DT); } else if (b.t > b.tele) { hx += clamp(P.x - hx, -1, 1) * 4 * DT; hy += clamp(P.y - hy, -1, 1) * 3 * DT; } b.a = w; b.e = V.mad(w, V.sub([hx, hy, S.z], w), 1.35); } }); } else if (j === 1) { B.cd = 1.5; wingShot(1); S.after(0.3, function () { if (!B.dead) wingShot(-1); }); } else { B.cd = 2.2; S.shoot(cn, 'mis', { c: 2, oy: 3 }); } }
        if (cn.dead) { S.say('harpy3'); B.fall(3.0, done); }
      } B.place(); if (B.ph === 2) { body.solid = 1; } body.ghost = 0;
    };
    B.list = function (f) { var o = B.pos(), b = B.b, fl = Math.sin(B.flap || 0) * 0.10 * (B.ph === 2 ? 0.4 : 1) + (B.ph === 2 ? -0.16 : 0); f('harpyB', b, o, 1, body); f('harpyWR', M.turnB(b, 0, 0, fl), o, 1, body, B.glow); f('harpyWL', M.turnB(b, 0, 0, -fl), o, 1, body, B.glow); [er, el].forEach(function (e) { if (!e.dead) f('harpyE', b, [e.x, e.y, e.z], 1, e); }); if (!cn.dead) f('harpyC', b, B.at(0, -5.2 - B.open * 1.4, 4), 1, cn, B.open); };
    B.smoke = function () { return [er.dead && B.at(16.5, 0, 0), el.dead && B.at(-16.5, 0, 0)].filter(Boolean); }; B.place(); return B;
  };

  // ================================================================ 旗艦 ケートス（区間②、自由に飛ぶ）。船は原点に止まっている
  var HU = [[-214, 24, 24, -13], [-200, 24, 25, -14], [-184, 26, 26, -14], [-130, 34, 32, -22], [-50, 38, 34, -26], [30, 36, 30, -22], [100, 28, 24, -12], [160, 18, 19, -1], [214, 5, 13, 6]];      // z, 半分の幅, 上, 下
  function hullAt(z) { var i = 0; while (i < HU.length - 2 && z > HU[i + 1][0]) i++; var a = HU[i], b = HU[i + 1], u = clamp((z - a[0]) / (b[0] - a[0]), 0, 1); return [M.lerp(a[1], b[1], u), M.lerp(a[2], b[2], u), M.lerp(a[3], b[3], u)]; }
  M.cetusHull = hullAt; var BX = [[0, 38, -84, 10, 7, 30], [0, 52, -104, 8, 12, 12], [0, 66, -106, 11, 3, 7]];
  // ぶつかったら [外向き x, y, z, 押し出す長さ]
  function cetusSolid(x, y, z, r) {
    if (z > -212 && z < 222) { var h = hullAt(z), cy = (h[1] + h[2]) / 2, hh = (h[1] - h[2]) / 2 + r, w = h[0] + r, dx = x / w, dy = (y - cy) / hh, q = Math.pow(Math.abs(dx), 2.6) + Math.pow(Math.abs(dy), 2.6); if (q < 1) { var k = Math.pow(q, 1 / 2.6) || 0.01, nx = dx / w, ny = dy / hh, l = Math.hypot(nx, ny) || 1; return [nx / l, ny / l, 0, Math.min(6, (1 / k - 1) * Math.hypot(x, y - cy) + 0.05)]; } if (z > 16 && z < 180) { var jy = M.lerp(-24, -9, (z - 16) / 164), jw = M.lerp(22, 4, (z - 16) / 164) + r; if (Math.abs(x) < jw && Math.abs(y - jy) < 9 + r) return [0, y < jy ? -1 : 1, 0, 9 + r - Math.abs(y - jy) + 0.05]; } }
    var ax = Math.abs(x); if (ax > 30 && ax < 106) { var u = (ax - 32) / 72, fy = M.lerp(-2, -30, u * u * 0.6 + u * 0.4), z0 = M.lerp(-150, -184, u), z1 = M.lerp(-40, -164, Math.pow(u, 0.85)), t = M.lerp(4.5, 0.6, u) + r; if (z > z0 - r && z < z1 + r && Math.abs(y - fy) < t) return [0, y < fy ? -1 : 1, 0, t - Math.abs(y - fy) + 0.05]; }
    for (var i = 0; i < 3; i++) { var b = BX[i], ex = b[3] + r - Math.abs(x - b[0]), ey = b[4] + r - Math.abs(y - b[1]), ez = b[5] + r - Math.abs(z - b[2]); if (ex > 0 && ey > 0 && ez > 0) { if (ex < ey && ex < ez) return [x < b[0] ? -1 : 1, 0, 0, ex + 0.05]; if (ey < ez) return [0, y < b[1] ? -1 : 1, 0, ey + 0.05]; return [0, 0, z < b[2] ? -1 : 1, ez + 0.05]; } } return null;
  }
  M.cetusSolid = cetusSolid;
  B0.cetus = function (S, done) {
    var B = mk(S, 'cetus', 'ケートス', '宇宙戦艦'), P = S.P, gens = [], tur = [], core, i, T = []; B.tA = 85; B.yaw = 0; B.shield = 1; B.door = 0; B.b = M.BASE;
    S.solid = cetusSolid; S.solidShot = function (x, y, z) { return cetusSolid(x, y, z, 0.2) && !(Math.abs(x) < 15 && z > -100 && z < -28 && y < -20); };
    // 盾の装置 3 つ: 背の前・右の横腹・左の後ろ
    [[0, 26.5, 78, 0], [26, 24, -6, -0.72], [-25, 23, -146, 0.72]].forEach(function (g, k) { var e = B.add({ hp: 150, arm: 1, r: 6.6, nm: 'gen', gk: k }, g[0] - Math.sin(g[3]) * 8, g[1] + Math.cos(g[3]) * 8, g[2]); e.base = g; e.onDie = function () { var n = gens.filter(function (q) { return !q.dead; }).length; S.emit('gen', { n: n }); if (n) S.say('gen' + n); }; gens.push(e); }); B.gens = gens;
    core = B.add({ hp: 380, r: 9.5, on: false, solid: 1, nolock: 1, nm: 'core' }, 0, -30, -64); core.solid = 0; B.core = core;
    [[24, 24, 40], [-24, 24, 40], [27, 22, -80], [-27, 22, -80], [30, -13, 0], [-30, -13, 0], [22, -26, -104], [-22, -26, -104], [22, -26, -24], [-22, -26, -24]].forEach(function (q, k) { var h = hullAt(q[2]), sx = q[0] < 0 ? -1 : 1, up = q[1] > 0 ? 1 : -1; var e = B.add({ hp: 26, arm: 1, r: 3.6, nm: 'tur', pts: 300, size: 1.9, up: up, seed: k * 0.13 }, q[0], up > 0 ? h[1] - 6 + (k < 4 ? 1.5 : 0) : h[2] + (k > 5 ? -1 : 6), q[2]); e.tc = k * 0.31; tur.push(e); T.push(e); }); B.tur = tur; B.seal(gens.concat([core]));
    B.upd = function () {
      B.tick(); if (B.falling([70, 50, 380])) { B.roll = B.dt * 0.03; B.y = -B.dt * 3; B.place(); return; } B.place();
      tur.forEach(function (e, k) { if (e.dead) return; var dx = P.x - e.x, dy = P.y - e.y, dz = P.z - e.z, d = Math.hypot(dx, dy, dz), see = d < 230 && (e.up > 0 ? dy > -6 : dy < 6); e.hy = Math.atan2(dx, dz); e.hp2 = -Math.asin(clamp(dy / (d || 1), -1, 1)); e.tc += DT; var c = e.tc % 2.6; e.tele = see && c > 2.2 ? (c - 2.2) / 0.4 : 0; if (see && c < DT) S.shoot(e, 'aim', { sp: 96, oy: e.up * 1.5 }); if (see && c > 0.2 && c - DT <= 0.2) S.shoot(e, 'aim', { sp: 96, oy: e.up * 1.5 }); });
      if (B.ph === 0 && gens.every(function (g) { return g.dead; })) { B.phase(1); S.emit('shielddown', {}); S.say('shield'); }
      if (B.ph === 0) { gens.forEach(function (g) { g.gt = (g.gt || g.gk * 1.1) + DT; var d = Math.hypot(P.x - g.x, P.y - g.y, P.z - g.z), c = g.gt % 3.4; g.tele = d < 200 && c > 2.9 ? (c - 2.9) * 2 : 0; if (!g.dead && d < 200 && c < DT) S.shoot(g, 'ring', { c: 6, sprd: 0.12, sp: 72, a: g.gt }); }); }
      if (B.ph >= 1) { B.shield = damp(B.shield, 0, 2, DT); var c = B.pt < 2.4 ? 0 : 1; B.door = damp(B.door, c, 1.6, DT); if (B.pt > 3.2) { core.on = true; core.nolock = 0; } if (B.pt > 3.2 && !core.dead) { B.cd -= DT; var d = Math.hypot(P.x - core.x, P.y - core.y, P.z - core.z), below = P.y < -20; core.tele = B.cd < 0.5 && below ? 1 - B.cd * 2 : 0; if (B.cd <= 0) { B.k++; if (below && d < 260) { if (B.k % 3 === 2) S.shoot(core, 'mis', { c: 3, oy: -4 }); else S.shoot(core, 'ring', { c: 8, sprd: 0.15, sp: 78, a: B.k * 0.4 }); B.cd = 2.1; } else B.cd = 0.6; } } if (core.dead) { S.say('cetus_end'); B.fall(4.2, done); } }
    };
    B.list = function (f) { var o = B.pos(), b = B.b; f('cetusH', b, o, 1, { flash: 0 }); gens.forEach(function (g) { var w = M.loc(b, o, g.base[0], g.base[1], g.base[2]); if (!g.dead) f('gen', M.turnB(b, 0, 0, g.base[3]), w, 1, g, 1); }); [1, -1].forEach(function (s) { f('cetusD', M.turnB(b, 0, s > 0 ? 0 : PI, 0), M.loc(b, o, s * (8 + B.door * 15.5), -28.4 - B.door * 0.8, -64), 1, { flash: 0 }); }); if (!core.dead && B.ph >= 1) f('core', M.basis(B.t * 0.8, B.t * 0.5, 0), [core.x, core.y, core.z], 6.4, core, 1); tur.forEach(function (e) { if (e.dead) return; var u = e.up, bb = u > 0 ? M.BASE : M.basis(0, 0, PI); f('turB', bb, [e.x, e.y, e.z], 1.15, e); f('turH', M.basis(e.hy || 0, e.hp2 || 0, u > 0 ? 0 : PI), [e.x, e.y + u * 2.0, e.z], 1.15, e); }); };
    B.place(); return B;
  };

  // ================================================================ 採掘機械 カルキノス（区間③A の終わり）
  B0.crab = function (S, done) {
    var B = mk(S, 'crab', 'カルキノス', '採掘機械'), P = S.P, cl = [], gap, body; B.tA = 42; B.z = 480; B.y = -40; B.lid = 0;
    body = B.add({ on: false, solid: 1, nolock: 1, hx: 13, hy: 6, hz: 9, hp: 1 }, 0, 0, 0);
    [1, -1].forEach(function (s) { var e = B.add({ hp: 230, arm: 1, r: 6.4, nm: 'claw' }, s * 24, 1, 20); e.free = 1; e.sd = s; e.w = 0; e.op = 0.3; e.hx0 = s * 25; cl.push(e); }); gap = B.add({ hp: 460, r: 6.6, on: false, solid: 1, nolock: 1, nm: 'gap' }, 0, 5.4, 1); B.seal(cl.concat([gap])); B.cl = cl; B.gap = gap;
    function rest(e) { return B.at(e.sd * (23 + Math.sin(B.t * 1.3 + e.sd) * 2), 1 + Math.sin(B.t * 1.7 + e.sd * 2) * 2, 17); }
    B.upd = function () {
      B.tick(); if (B.falling([40, 16, 30])) { B.roll += DT * 0.25; B.y -= DT * 5; B.z += DT * 12; B.place(); cl.forEach(function (e) { if (!e.dead) { var w = rest(e); e.x = w[0]; e.y = w[1]; e.z = w[2]; } }); return; }
      if (B.ph === 0) { var a = M.io(Math.min(1, B.pt / 3)); B.z = M.lerp(480, 84, a); B.y = M.lerp(-40, 1, a); if (B.pt > 3.4) { B.phase(1); S.say('crab1'); } }
      else if (B.ph !== 3) { B.x = damp(B.x, Math.sin(B.t * 0.6) * 11, 1.4, DT); B.y = damp(B.y, 1 + Math.sin(B.t * 0.85) * 3.4, 1.4, DT); B.z = damp(B.z, 84, 2, DT); B.roll = Math.sin(B.t * 0.7) * 0.1; }
      B.place();
      cl.forEach(function (e) {      // はさみ: 0 休む 1 かまえる 2 つきだす 3 もどる
        if (e.dead) return; e.w += DT; var r = rest(e), k; e.op = damp(e.op, e.st2 === 1 ? 1 : e.st2 === 2 ? 0.1 : 0.35, 8, DT); e.tele = 0;
        if (e.st2 === 1) { k = Math.min(1, e.w / 0.8); e.tele = k; if (e.w < 0.62) { e.gx = P.x + P.vx * 0.1; e.gy = P.y + P.vy * 0.1; } var bk = B.at(e.sd * 28, 5, 6); e.x = damp(e.x, bk[0], 8, DT); e.y = damp(e.y, bk[1], 8, DT); e.z = damp(e.z, bk[2], 14, DT); if (e.w > 0.85) { e.st2 = 2; e.w = 0; e.sx = e.x; e.sy = e.y; e.sz = e.z - S.z; S.sfx('ram', e.x, e.y, e.z); } } else if (e.st2 === 2) { k = Math.min(1, e.w / 0.42); k *= k; e.x = M.lerp(e.sx, e.gx, k); e.y = M.lerp(e.sy, e.gy, k); e.z = S.z + M.lerp(e.sz, 3, k); if (e.w > 0.62) { e.st2 = 3; e.w = 0; } } else { e.x = damp(e.x, r[0], 4, DT); e.y = damp(e.y, r[1], 4, DT); e.z = S.z + damp(e.z - S.z - S.v * DT, r[2] - S.z, 4, DT); }
      });
      if (B.ph === 1) { B.cd -= DT; if (B.cd <= 0) { B.k++; var live = cl.filter(function (e) { return !e.dead; }), c = live[B.k % (live.length || 1)], j = B.k % 4; if (j === 0 || j === 2) { if (c) { c.st2 = 1; c.w = 0; } B.cd = 1.9; if (live.length > 1 && j === 2) { S.after(0.5, function () { var d = live[(B.k + 1) % 2]; if (d && !d.dead && B.ph === 1) { d.st2 = 1; d.w = 0; } }); } } else if (j === 1) { B.cd = 2.0; [0, 1, 2].forEach(function (i) { S.after(i * 0.32, function () { if (B.dead || B.ph !== 1) return; var w = B.at((i - 1) * 12, -2, 14), f = V.norm([P.x + P.vx * 0.25 - w[0], P.y + P.vy * 0.25 - w[1], S.z - w[2]]); S.rock({ x: w[0], y: w[1], z: w[2], r: 3, hp: 7, vx: f[0] * 58, vy: f[1] * 58, vz: f[2] * 58 + S.v, d: 16, thrown: 1 }); S.sfx('throw', w[0], w[1], w[2]); }); }); } else { B.cd = 1.8; var m = B.at(0, -1, 13); S.shoot({ x: m[0], y: m[1], z: m[2] }, 'fan', { c: 7, sprd: 0.1, sp: 70 }); S.after(0.4, function () { if (!B.dead) S.shoot({ x: m[0], y: m[1], z: S.z + B.z - 13 }, 'fan', { c: 6, sprd: 0.1, sp: 70 }); }); } } if (cl[0].dead && cl[1].dead) { B.phase(2); S.say('crab2'); B.shake = 1; } }
      if (B.ph === 2) {      // 甲羅が開く（5 秒）→ 閉じる（2.4 秒）→ 回りながら突っこむ
        var u = B.pt % 9.4, op = u > 0.8 && u < 6.0; B.lid = damp(B.lid, op ? 1 : 0, 5, DT); gap.on = B.lid > 0.5; gap.nolock = gap.on ? 0 : 1; body.solid = gap.on ? 0 : 1; B.cd -= DT; if (op && B.cd <= 0) { B.k++; B.cd = 1.05; if (B.k % 3 === 2) { for (var i = 0; i < 3; i++) S.add('mine', { x: B.x + (i - 1) * 10, y: B.y + 8, z: S.z + B.z - 4, vx: (i - 1) * 9 + (P.x - B.x) * 0.3, vy: (P.y - B.y - 8) * 0.4, vz: S.v - 34 }); } else S.shoot(gap, 'ring', { c: 9, sprd: 0.17, sp: 66, a: B.k * 0.35 }); } if (!op && u > 6.2 && u < 6.3 && !B.rush) { B.rush = 1; B.warn = 0; S.sfx('screech', B.x, B.y, S.z + B.z); B.gx = P.x; B.gy = P.y; }
        if (B.rush) { B.rt = (B.rt || 0) + DT; if (B.rt < 0.8) { B.warn = B.rt / 0.8; B.gx = damp(B.gx, P.x, 5, DT); B.gy = damp(B.gy, P.y, 5, DT); B.x = damp(B.x, B.gx, 4, DT); B.y = damp(B.y, B.gy, 4, DT); B.spin = (B.spin || 0) + DT * 6; } else if (B.rt < 1.9) { B.warn = 0; var z = (B.rt - 0.8) / 1.1; B.z = M.lerp(84, 16, Math.sin(z * PI)); B.spin += DT * 14; } else { B.rush = 0; B.rt = 0; } }
        if (gap.dead) { S.say('crab3'); B.fall(3.0, done); }
      } B.place();
    };
    B.list = function (f) {
      var o = B.pos(), b = B.b, sp = B.rush ? B.spin : 0; if (sp) b = M.rollB(b, sp); f('crabB', b, o, 1, body); f('crabSR', M.turnB(b, 0, 0, B.lid * 0.75), M.loc(b, o, B.lid * 3.5, B.lid * 2.2, -1), 1, body); f('crabSL', M.turnB(b, 0, 0, -B.lid * 0.75), M.loc(b, o, -B.lid * 3.5, B.lid * 2.2, -1), 1, body); if (!gap.dead && B.lid > 0.05) f('core', M.basis(B.t, B.t * 0.7, 0), M.loc(b, o, 0, 5.4, 1), 4.2, gap, 1);
      cl.forEach(function (e) { if (e.dead) return; var s = M.loc(b, o, e.sd * 14.6, 0, 5), d = V.sub([e.x, e.y, e.z], s), L = V.len(d), n = Math.max(2, Math.round(L / 10.4)), bb = M.look(d), i; for (i = 0; i < n; i++) { var w = Math.sin((i + 0.5) / n * PI) * (n > 2 ? 2 : 4.2), q = V.mad(V.mad(s, d, i / n), bb.u, (i ? w : 0) * 0.4); f('crabA', bb, q, 0.92, e); } var cb = M.look([P.x * 0.2 + (e.st2 === 2 ? d[0] : 0), e.st2 === 2 ? d[1] : 0, e.st2 === 2 ? d[2] : -40]); f('crabC1', M.turnB(cb, -e.op * 0.42, 0, 0), [e.x, e.y, e.z], 0.86, e, e.tele); f('crabC2', M.turnB(cb, e.op * 0.42, 0, 0), [e.x, e.y, e.z], 0.86, e, e.tele); });
    }; B.smoke = function () { return cl.filter(function (e) { return e.dead; }).map(function (e) { return B.at(e.sd * 14.6, 0, 6); }); };
    B.place(); cl.forEach(function (e) { var w = rest(e); e.x = w[0]; e.y = w[1]; e.z = w[2]; }); return B;
  };

  // ================================================================ 機械蛇 ヒュドラ（区間③B の終わり）
  B0.hydra = function (S, done) {
    var B = mk(S, 'hydra', 'ヒュドラ', '機械蛇'), P = S.P, hd = [], eye, i; B.tA = 42; B.z = 520; B.y = 0; var N = [[0, 1], [0.95, 0.31], [0.59, -0.81], [-0.59, -0.81], [-0.95, 0.31]], W = ['aim', 'fan', 'mis', 'beam', 'big'];
    for (i = 0; i < 5; i++) { var e = B.add({ hp: 105, r: 4.0, nm: 'head', pts: 800, size: 2.4 }, 0, 0, 0); e.free = 1; e.n = i; e.w = i * 0.9; e.wk = W[i]; e.x = 0; e.y = 0; e.z = S.z + 500; hd.push(e); } eye = B.add({ hp: 330, r: 7.2, on: false, solid: 1, nolock: 1, nm: 'eye' }, 0, 0, 9); B.seal(hd.concat([eye])); B.hd = hd; B.eye = eye; B.rot = 0;
    function neck(e, u) { var a = N[e.n], c = Math.cos(B.rot), s = Math.sin(B.rot), nx = a[0] * c - a[1] * s, ny = a[0] * s + a[1] * c, p0 = B.at(-nx * 6.4, ny * 6.4, 6), p1 = [B.x + nx * 25, B.y + ny * 18, S.z + B.z - 12], p3 = [e.x, e.y, e.z], p2 = [M.lerp(p3[0], p1[0], 0.35), M.lerp(p3[1], p1[1], 0.35), e.z + 22], v = 1 - u; return [0, 1, 2].map(function (k) { return v * v * v * p0[k] + 3 * v * v * u * p1[k] + 3 * v * u * u * p2[k] + u * u * u * p3[k]; }); } B.neck = neck;
    B.upd = function () {
      B.tick(); if (B.falling([46, 36, 60])) { B.z += DT * 16; B.rot += DT; B.place(); return; } var live = hd.filter(function (e) { return !e.dead; }), rage = 1 + (5 - live.length) * 0.12;
      if (B.ph === 0) { var a = M.io(Math.min(1, B.pt / 3.2)); B.z = M.lerp(520, 118, a); if (B.pt > 3.4) { B.phase(1); S.say('hydra1'); } } else if (B.ph === 1) { B.x = damp(B.x, Math.sin(B.t * 0.5) * 7, 1.4, DT); B.y = damp(B.y, Math.sin(B.t * 0.7) * 4, 1.4, DT); } B.rot += DT * 0.22; B.roll = B.rot; B.place();
      hd.forEach(function (e) {
        if (e.dead) return; e.w += DT * rage; var a = N[e.n], c = Math.cos(B.rot), s = Math.sin(B.rot), nx = a[0] * c - a[1] * s, ny = a[0] * s + a[1] * c, T = 5.2, u = e.w % T, tx = B.x + nx * (19 + Math.sin(e.w * 0.9) * 4) + Math.sin(e.w * 1.7) * 3, ty = B.y + ny * 11 + Math.cos(e.w * 1.3) * 3, tz = 78 + Math.sin(e.w * 0.8 + e.n) * 9; e.tele = 0; if (B.ph === 1 && u > T - 1.0) { e.tele = u - T + 1; tz += e.tele * 12; } if (B.ph === 1 && u < DT * rage * 1.01 && e.w > 2) bite(e);
        var f = 3; e.x = damp(e.x, tx, f, DT); e.y = damp(e.y, ty, f, DT); e.z = S.z + damp(e.z - S.z - S.v * DT, tz, f, DT);
      });
      if (B.ph === 1 && !live.length) { B.phase(2); S.say('hydra2'); B.shake = 1; }
      if (B.ph === 2) { eye.on = B.pt > 1; eye.nolock = eye.on ? 0 : 1; B.z = damp(B.z, 90, 1.2, DT); B.x = damp(B.x, Math.sin(B.t * 0.9) * 12, 1.8, DT); B.y = damp(B.y, Math.sin(B.t * 1.2) * 6, 1.8, DT); B.cd -= DT; eye.tele = B.cd < 0.45 ? 1 - B.cd / 0.45 : 0; if (B.cd <= 0 && eye.on) { B.k++; if (B.k % 4 === 3) { B.cd = 2.6; for (var j = 0; j < 3; j++) beam(eye, (j - 1) * 9, 0.15 * j); } else { B.cd = 0.95; S.shoot(eye, 'ring', { c: 10, sprd: 0.1 + (B.k % 3) * 0.06, sp: 76, a: B.k * 0.3 }); } } if (eye.dead) { S.say('hydra3'); B.fall(3.0, done); } } B.place();
    };
    function beam(e, ox, dl) { var hx = P.x + ox, hy = P.y; S.beam({ tele: 1.0 + (dl || 0), dur: 0.9, r: 1.7, d: 17, own: e, upd: function (b) { if (b.t < b.tele - 0.3) { hx = damp(hx, P.x + ox, 4, DT); hy = damp(hy, P.y, 4, DT); } b.a = [e.x, e.y, e.z - 5]; b.e = V.mad(b.a, V.sub([hx, hy, S.z], b.a), 1.4); } }); }
    function bite(e) { if (e.wk === 'aim') [0, 0.14, 0.28, 0.42].forEach(function (t) { S.after(t, function () { if (!e.dead && !B.dead) S.shoot(e, 'aim', { sp: 92, oz: -6 }); }); }); else if (e.wk === 'fan') S.shoot(e, 'fan', { c: 5, sprd: 0.12, sp: 74, oz: -6 }); else if (e.wk === 'mis') S.shoot(e, 'mis', { c: 2, oz: -4 }); else if (e.wk === 'beam') beam(e, 0); else S.shoot(e, 'big', { sp: 60, oz: -6 }); }
    B.list = function (f) { f('hydB', B.b, B.pos(), 1, eye, eye.on ? 1 : 0.3); hd.forEach(function (e) { var n = 9, i, k = e.dead ? 3 : n; if (e.dead) { if (!e.ex) e.ex = [e.x - B.x, e.y - B.y, 0]; e.x = B.x + e.ex[0] * 0.5; e.y = B.y + e.ex[1] * 0.5; e.z = S.z + B.z - 18; } for (i = 0; i < k; i++) { var a = neck(e, i / n), b = neck(e, (i + 1) / n), d = V.sub(b, a); f('hydS', M.look(d), V.lerp(a, b, 0.5), 1.05 - i * 0.03, e.dead ? eye : e); } if (!e.dead) { var t = neck(e, 0.96), h = V.sub([M.lerp(e.x, P.x, 0.5), M.lerp(e.y, P.y, 0.5), S.z], [e.x, e.y, e.z]); f('hydH', M.look(h), [e.x, e.y, e.z], 1.12, e, e.tele); } }); };
    B.smoke = function () { return hd.filter(function (e) { return e.dead; }).map(function (e) { return neck(e, 3 / 9); }); }; B.place(); return B;
  };

  // ================================================================ 月面要塞 ベヒーモスの炉。船は止まり、部屋が炉のまわりを回る
  B0.furnace = function (S, done) {
    var B = mk(S, 'furnace', 'ベヒーモス', '月面要塞の炉'), P = S.P, D = 88, gun = [], pet = [], orb = [], core, i, sp = 0; B.tA = 70; B.z = D; B.b = M.BASE; B.yaw = 0; S.orb = 0; S.orbV = 0.2; B.op = 0; B.rage = 0;
    core = B.add({ hp: 700, r: 11.5, on: false, solid: 1, nolock: 1, nm: 'core' }, 0, 0, 0); for (i = 0; i < 4; i++) { var g = B.add({ hp: 100, arm: 1, r: 5.4, nm: 'gun', pts: 1200 }, 0, 0, 0); g.free = 1; g.a0 = i * PI / 2 + 0.4; g.y0 = i % 2 ? -8 : 9; g.w = i * 0.8; gun.push(g); } B.core = core; B.gun = gun; B.pet = pet; B.orbs = orb;
    B.seal(gun.concat([core])); B.mhp = 400 + 5 * 68 + 6 * 12 + 700; B.hp = function () { function su(a) { return a.reduce(function (n, e) { return n + Math.max(0, e.hp); }, 0); } return su(gun) + (B.ph < 2 ? 5 * 68 : B.ph === 2 ? su(pet) : 0) + (B.ph < 3 ? 6 * 12 : B.ph === 3 ? su(orb) : 0) + Math.max(0, core.hp); };
    function put(e, a, R, y) { a = M.wrap(a); e.ang = a; e.x = Math.sin(a) * R; e.y = y; e.z = S.z + D - Math.cos(a) * R; e.yaw = PI - a; e.front = Math.cos(a); }
    function guns() { gun.forEach(function (e, k) { if (e.dead) return; put(e, e.a0 + S.orb, 36, e.y0 + Math.sin(B.t * 0.8 + k) * 2.4); e.on = e.front > 0.05; e.solid = 1; e.nolock = e.on ? 0 : 1; e.w += DT; var c = e.w % 2.7, ok = e.front > 0.35 && B.ph === 1; e.tele = ok && c > 2.2 ? (c - 2.2) * 2 : 0; if (ok && c < DT) { var q = (e.sq = (e.sq || 0) + 1) % 3; if (q === 0) S.shoot(e, 'fan', { c: 5, sprd: 0.11, sp: 72, oz: -10 }); else if (q === 1) { [0, 0.16, 0.32].forEach(function (t) { S.after(t, function () { if (!e.dead && !B.dead) S.shoot(e, 'aim', { sp: 90, oz: -8 }); }); }); } else S.shoot(e, 'big', { sp: 58, oz: -10 }); } }); }
    function petals(n) { for (var k = 0; k < n; k++) { var e = B.add({ hp: 68, arm: 1, r: 9.5, nm: 'pet', pts: 600 }, 0, 0, 0); e.free = 1; e.a0 = k / n * PI * 2; e.grow = 0; pet.push(e); } }
    function orbs(n) { for (var k = 0; k < n; k++) { var e = B.add({ hp: 12, q: 1, r: 3.0, nm: 'orb', pts: 500, size: 1.5 }, 0, 0, 0); e.free = 1; e.a0 = k / n * PI * 2; e.tl = k % 2 ? 0.5 : -0.5; e.w = k * 0.5; orb.push(e); } }
    function rollOrbs() { orb.forEach(function (e, k) { if (e.dead) return; e.w += DT; var a = e.a0 + B.t * (1.15 + (k % 2) * 0.25), R = 27; put(e, a + S.orb * 0.4, R, Math.sin(a) * R * e.tl * 0.55 + Math.sin(B.t * 1.4 + k) * 2); e.on = e.front > -0.25; e.nolock = e.on ? 0 : 1; e.spin = B.t * 4 + k; var c = e.w % 3.1; e.tele = e.front > 0.3 && c > 2.7 ? (c - 2.7) * 2.5 : 0; if (e.front > 0.3 && c < DT) S.shoot(e, 'aim', { sp: 86 }); }); }
    function sweep(y, d, dl) { S.beam({ tele: 1.1 + (dl || 0), dur: 1.5, r: 1.6, d: 17, own: core, upd: function (b) { var u = clamp((b.t - b.tele) / b.dur, 0, 1), a = (-0.5 + u) * d * 1.15, f = [Math.sin(a), 0, -Math.cos(a)], x = 0; b.a = [Math.sin(a) * 10, y * 0.5, S.z + D - 10]; b.e = [Math.sin(a) * 118, y * 1.35, S.z + D - Math.cos(a) * 118]; } }); }
    B.upd = function () {
      B.tick(); var tv = 0.2 + P.x / S.bx * 0.42; if (P.boost) tv *= 1.9; if (P.brake) tv *= 0.35; S.orbV = damp(S.orbV, B.dead ? 0.1 : tv, 2.4, DT); S.orb += S.orbV * DT; B.place(); if (B.falling([26, 60, 26])) { B.rage = 1; return; }
      if (B.ph === 0) { guns(); if (B.pt > 3) { B.phase(1); S.say('fur1'); } }
      else if (B.ph === 1) { guns(); B.cd -= DT; if (B.cd <= 0 && S.count('drone') < 3) { B.cd = 9; var s = S.rnd() < 0.5 ? 1 : -1; S.wave('drone', 5, 0.22, [[0, 60 * s, 30, 130], [1.4, 30 * s, 10, 70], [2.8, 0, -2, 46], [4.2, -26 * s, 6, 56], [5.6, -80 * s, 24, 90]], {}); } if (gun.every(function (e) { return e.dead; })) { B.phase(2); petals(5); S.es.length = 0; S.say('fur2'); B.shake = 1; } }
      else if (B.ph === 2) { pet.forEach(function (e) { if (e.dead) return; e.grow = damp(e.grow, 1, 2, DT); put(e, e.a0 + S.orb * 1.0 + B.t * 0.15, 20.5, 0); e.on = e.front > 0.15 && e.grow > 0.8; e.solid = e.front > -0.2 ? 1 : 0; e.nolock = e.on ? 0 : 1; e.ghost = 1; }); B.cd -= DT; core.tele = B.cd < 0.5 ? 1 - B.cd * 2 : 0; if (B.cd <= 0) { B.k++; B.cd = 1.7; var w = { x: 0, y: (B.k % 2 ? 1 : -1) * 21, z: S.z + D - 14 }; if (B.k % 3 === 2) { sweep(P.y > 0 ? 5 : -4, B.k % 2 ? 1 : -1); B.cd = 2.6; } else S.shoot(w, 'fan', { c: 7, sprd: 0.11, sp: 68 }); } if (pet.length && pet.every(function (e) { return e.dead; })) { B.phase(3); orbs(6); S.es.length = 0; S.say('fur3'); } }
      else if (B.ph === 3) { rollOrbs(); if (orb.every(function (e) { return e.dead; })) { B.phase(4); S.es.length = 0; S.say('fur4'); B.shake = 1; } }
      else if (B.ph === 4) {      // 光があばれる
        B.rage = damp(B.rage, 1, 1.5, DT); B.op = damp(B.op, 1, 2.5, DT); if (B.pt > 1.4) { core.on = true; core.nolock = 0; } if (orb.length && !orb.every(function (e) { return e.dead; })) rollOrbs(); B.cd -= DT; core.tele = B.cd < 0.45 ? 1 - B.cd / 0.45 : 0; var half = core.hp < 410; if (half && !B.half) { B.half = 1; orb.length = 0; orbs(4); S.say('fur5'); }
        if (B.cd <= 0) { B.k++; var j = B.k % 5, src = { x: 0, y: 0, z: S.z + D - 13 }; if (j === 0) { B.cd = 2.0; var n = 12, gp = S.rnd() * 6.28; [0, 0.35, 0.7].forEach(function (t, m) { S.after(t, function () { if (B.dead) return; for (var q = 0; q < n; q++) { var a = q / n * 6.283 + gp + m * 0.26, r = 0.1 + m * 0.09; S.shoot(src, 'aim', { a: Math.cos(a) * r, b: Math.sin(a) * r, sp: 70, lead: 0 }); } }); }); } else if (j === 1 || j === 3) { B.cd = 3.0; sweep(P.y > 1 ? 7 : -6, 1, 0); if (half) sweep(P.y > 1 ? -6 : 8, -1, 0.5); } else if (j === 2) { B.cd = 2.6; for (var q = 0; q < 16; q++) (function (q) { S.after(q * 0.09, function () { if (B.dead) return; var a = q * 0.62 + B.k; S.shoot(src, 'aim', { a: Math.cos(a) * 0.16, b: Math.sin(a) * 0.16, sp: 80, lead: 0 }); S.shoot(src, 'aim', { a: -Math.cos(a) * 0.16, b: -Math.sin(a) * 0.16, sp: 80, lead: 0 }); }); })(q); } else { B.cd = 2.2; S.shoot(src, 'big', { sp: 56 }); S.after(0.5, function () { if (!B.dead) S.shoot(src, 'big', { sp: 64 }); }); } }
        if (core.dead) { S.say('fur6'); B.fall(4.6, done); }
      }
    };
    B.list = function (f) {
      var o = B.pos(), a = -S.orb; f('furB', M.basis(a, 0, 0), o, 1, { flash: 0 }, B.rage); if (!core.dead || !B.gone) f('core', M.basis(B.t * 0.5, B.t * 0.3, 0), o, 9 + B.op * 1.4 + Math.sin(B.t * 5) * 0.2 * B.rage, core, 1 + B.rage); for (var i = 0; i < 16; i++) { var w = i / 16 * PI * 2 - S.orb; if (Math.cos(w) > -0.42) f('furW', M.basis(w, 0, 0), o, 1, { flash: 0 }); } f('furF', M.basis(a, 0, 0), o, 1, { flash: 0 }, B.rage);
      gun.forEach(function (e) { if (!e.dead) { var d = V.sub([P.x, P.y, P.z], [e.x, e.y, e.z]), b1 = M.basis(e.yaw, 0, 0); f('furG', e.front > 0.3 ? M.mixB(b1, M.look(d), 0.6) : b1, [e.x, e.y, e.z], 1, e, e.tele); } }); pet.forEach(function (e) { if (!e.dead) f('furA', M.basis(e.yaw, 0, 0), [0, (1 - e.grow) * 60, S.z + D], 0.5 + e.grow * 0.5, e); }); orb.forEach(function (e) { if (!e.dead) f('furO', M.basis(e.spin, e.spin * 0.6, 0), [e.x, e.y, e.z], 1.15, e, e.tele); });
    }; B.place(); guns(); return B;
  };
})(typeof window !== 'undefined' ? window : globalThis);

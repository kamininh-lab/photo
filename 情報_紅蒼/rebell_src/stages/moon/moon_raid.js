// 志布志「紅い月へ」: ② のほかの区間に 1 つずつ足した戦いの決まり（画面なしで動く）
//   ① 雲の中から上がってくる巡洋艦 / ③A 石のかげの待ちぶせ / ③B となりを走る高速艦 / ④ 谷の上の艦隊戦と、落ちてくる艦 / 脱出 出口を守る戦い
//   台本（moon_sec.js）が M.raid.<名>(S) をよぶ。S.raid = いまの戦い { id, t, over() } か null（あいだは S.hold で、道のりが止まる）、S.foe = 敵の艦の帯（計器）、S.pals = いっしょにいる白帆の船
//   どの戦いも、知らせてから撃つ・何もしなくても終わる・白帆の船が 2 隻でも成り立つ。中身は私の解釈（ユーザーが選んだのは「ほかも 1 つずつ」と、区間ごとの 1 行の説明まで）
(function (root) {
  'use strict';
  var M = root.MOON, V = M.v, PI = Math.PI, DT = 1 / 60, clamp = M.clamp, damp = M.damp, lerp = M.lerp, ss = M.ss, RAID = M.raid = {};

  // ================================================================ 共通
  function ex(S, f) { (S.ex = S.ex || []).push(f); }
  // 戦いを始める。仲間を助けている間は待つ。make(R) で艦を出し、step(R) を毎コマ。R.over() で、台本が先へ進む
  //   seg = 戦いのあいだも流れてくる障害物の並び（S.holdSeg）。よけながら戦う
  function begin(S, id, make, step, seg) {
    var R = { id: id, t: 0, on: false }; R.over = function () { if (S.raid !== R) return; S.raid = null; S.foe = null; S.hold = false; S.holdSeg = null; if (R.end) R.end(); }; S.raid = R; S.hold = true; S.holdSeg = seg || null;
    ex(S, function () { if (S.raid !== R) return false; if (!R.on) { if (S.wm.some(function (w) { return w.ch && !w.out; })) return true; R.on = true; make(R); } R.t += DT; if (step) step(R); return S.raid === R; }); return R;
  }
  function call(S, F) { S.foe = F; S.emit('foe', { sub: F.sub, name: F.name }); }
  function gunP(stg, x, y, z, hp) { return { stg: stg, p: [x, y, z], n: [0, 1, 0], hp: hp, r: 5.4, arm: 1, nm: 'gun', pts: 500, size: 2.2 }; }
  // 艦の砲: 光って知らせてから、2 発ずつ。per = 間（秒）
  function guns(S, H, per, sp) {
    var P = S.P; H.parts.forEach(function (e, i) {
      if (e.nm !== 'gun' || e.dead || !e.on) return; var dx = P.x - e.x, dy = P.y - e.y, dz = P.z - e.z, d = Math.hypot(dx, dy, dz) || 1, c; e.hy = Math.atan2(dx, dz); e.hp2 = -Math.asin(clamp(dy / d, -1, 1)); e.see = true;
      if (e.tc === undefined) e.tc = per * (0.55 - (i % 4) * 0.27); e.tc += DT; if (e.tc < 0) return; c = e.tc % per; e.tele = c > per - 0.5 ? (c - per + 0.5) * 2 : 0; if (e.tc >= per && c < DT) { S.shoot(e, 'aim', { sp: sp }); e.b2 = 1; } if (e.b2 && c > 0.2) { e.b2 = 0; S.shoot(e, 'aim', { sp: sp }); }
    });
  }
  // 艦橋: 光って知らせてから、輪の弾と誘導弾を、かわりばんこに
  function bridge(S, H, per, q) {
    var e = H.now()[0]; if (!e || e.nm !== 'bri') return; e.tc = (e.tc === undefined ? per * 0.45 : e.tc) + DT; var c = e.tc % per; e.tele = c > per - 0.6 ? (c - per + 0.6) / 0.6 : 0;
    if (e.tc >= per && c < DT) { e.k2 = (e.k2 || 0) + 1; if (q.mis && e.k2 % 2 === 0) S.shoot(e, 'mis', { c: q.mis }); else S.shoot(e, 'ring', { c: q.c || 6, sprd: 0.13, sp: q.sp || 72, a: e.k2 * 0.6 }); }
  }
  function sunk(S, H) { S.es.length = 0; if (H.al) return; S.sunk++; S.kills++; }
  // ---- 白帆の船（奥へ進む区間）。S.al とは別に持つ（S.finish が S.al を記録へ書くため）。残った船だけ、少なくとも 2 隻
  function crew(S) { var a = S.run.al || [1, 1, 1, 1, 1, 1], q = [], i; a.forEach(function (v, j) { if (v) q.push(j); }); for (i = 0; q.length < 2; i++) if (q.indexOf(i) < 0) q.push(i); return q; }
  function pal(S, i, x, y, z) { var w = { i: i, name: M.ALLY[i], x: x, y: y, z: S.z + z, dz: z, yaw: 0, pitch: 0, roll: 0, f: [0, 0, 1], v: 40, hp: 1, dead: false, down: 0, hurt: 0, th: 0, ph: i * 1.7 }; (S.pals = S.pals || []).push(w); return w; }
  function sail(S, w, x, y, z) {      // 場所を決めると、むきは動いた分から
    var vx = (x - w.x) / DT, vy = (y - w.y) / DT, vz = (z - w.dz) / DT; w.ph += DT; w.x = x; w.y = y; w.dz = z; w.z = S.z + z; w.v = damp(w.v, 26 + Math.max(0, vz) * 0.5, 3, DT); w.yaw = damp(w.yaw, clamp(vx / 90, -0.35, 0.35), 2.5, DT); w.pitch = damp(w.pitch, clamp(-vy / 90, -0.35, 0.35), 2.5, DT); w.roll = damp(w.roll, -w.yaw * 0.9 + Math.sin(w.ph * 0.5) * 0.03, 2.5, DT); w.f = [Math.sin(w.yaw), 0, Math.cos(w.yaw)];
  }
  // 白帆の船の砲撃: いちばん弱っている部品へ。人の得点には入らない。wait = まだ、とどめはささない（さいごの部品は、LEFT だけ残して、二人にゆずる）
  var LEFT = 12;
  function assist(S, w, dmg, wait) {
    var t = null, b = 1e9, last = false; S.hl.forEach(function (H) { if (H.dead) return; var z = wait && H.left() === 1 && H.stage + 1 >= H.stages; H.now().forEach(function (e) { if (e.on && e.hp < b && !(z && e.hp <= LEFT + 1)) { b = e.hp; t = e; last = z; } }); }); if (!t) return; S.emit('salvo', { i: w.i, a: [w.x, w.y, w.z], b: [t.x, t.y, t.z], near: 1 });
    S.after(0.3, function () { if (t.dead || t.gone || !t.on) return; if (last) dmg = Math.min(dmg, t.hp - LEFT); if (dmg <= 0) return; if (t.hp <= dmg) { t.nopts = 1; if (t.hull.left() === 1 && t.hull.stage + 1 >= t.hull.stages) t.hull.al = 1; } S.hurt(t, dmg, ''); S.hits--; });
  }
  // ---- 太い光: 赤い線がねらい、.65 秒前に止まって、光る。miss = わざとそらす。通り道の石は、たち切る
  function thick(S, H, from, miss) {
    var P = S.P, q = null; return S.beam({ tele: 1.5, dur: 0.5, hot: 0.35, r: 2.4, d: 20, big: 1, own: H, upd: function (b) {
      var a = H.at(from[0], from[1], from[2]), p, d; if (!b.lock) { q = miss ? [P.x + (P.x > 0 ? -12 : 12), P.y + 4] : [P.x, P.y]; if (b.tele - b.t <= 0.65) b.lock = 1; } p = [q[0], q[1], S.z]; d = V.norm(V.sub(p, a)); b.a = a; b.e = V.mad(p, d, 130); if (b.t >= b.tele && b.t < b.tele + b.hot) cut(S, b);
    } });
  }
  function cut(S, b) {      // 光が、石をたち切る。かけらは絵だけ（船に当たらない）
    var d = V.norm(V.sub(b.e, b.a)), L = V.dist(b.e, b.a), up = V.norm(V.cross(d, [0, 0, 1])), R = S.rnd; S.ob.slice().forEach(function (q) {
      if (q.t !== 's' || q.dead || q.pass || q.r > 16 || q.z < S.z + 12) return; var c = [q.x, q.y, q.z], u = clamp(V.dot(V.sub(c, b.a), d), 0, L), p = V.mad(b.a, d, u), i; if (V.dist(p, c) > b.r + q.r * 0.9 + (q.cr || 0)) return; q.dead = true; S.emit('rock', { x: q.x, y: q.y, z: q.z, r: q.r, v: q.v }); S.emit('cut', { x: p[0], y: p[1], z: p[2], r: q.r, d: d });
      for (i = 0; i < 4; i++) { var g = i % 2 ? 1 : -1, o = V.mad(c, up, g * q.r * 0.5); S.rock({ k: q.k, x: o[0], y: o[1], z: o[2] + (i < 2 ? -1 : 1) * q.r * 0.35, r: q.r * R.r(0.4, 0.62), v: 1 + R.i(4), vx: up[0] * g * R.r(7, 13), vy: up[1] * g * R.r(7, 13) + R.r(-3, 3), vz: R.r(6, 22), wx: R.r(-2, 2), wy: R.r(-2, 2), d: 0, pass: 1, cut: 1 }); }
    });
  }
  // 太い光で切れる石を、船の前の決まった所へ流す（道の外。かすめても切れるように、cr だけ広く見る）。tf = 光る時、z = そのときの、船からの長さ
  //   時計は S.t で数える（戦いが先に終わると R.t は止まる。石は、そのまま うしろへ流れていく）
  function stone(S, R, x, y, z, r, tf) { var t1 = S.t - R.t + tf; S.rock({ x: x, y: y, z: S.z + z + S.base * (t1 - S.t), r: r, cr: 3.5, hp: 26, wx: 0.3, wy: 0.4, d: 11, upd: function (q) { q.z = S.z + z + S.base * (t1 - S.t); } }); }

  // ================================================================ ① 湾の空: 雲の中から、巡洋艦が左下へ上がってくる。砲 3 → 艦橋。17 秒で、はなれていく
  RAID.deck = function (S) { S.deck = S.alt + 78; S.deckOn = 1; };      // 雲の高さ。この上へ出た所で、船は高さをたもつ
  RAID.bay = function (S) {
    var H, IN = 4.4, OUT = 17, R = begin(S, 'bay', function () {
      if (!S.deck) RAID.deck(S);
      H = M.hull(S, { id: 'cruiser', name: '巡洋艦', sub: '帝国艦隊', mesh: 'blockade', len: 200, x: -95, y: -190, z: 210, s: 1, T: 4.6, tA: 999, bonus: 1500,
        parts: [gunP(0, 0, 21, -14, 20), gunP(0, 0, 19, 10, 20), gunP(0, 0, 17, 34, 20), { stg: 1, p: [0, 33, -46], n: [0, 1, 0], hp: 54, r: 11, nm: 'bri', pts: 1500, size: 4 }],
        move: function (h) {
          var t = R.t, u = ss(0.9, IN, t), q = Math.max(0, t - OUT), b = Math.sin(t * 0.7);
          if (h.dead) { var d = h.dt; h.y -= (6 + d * 17) * DT; h.x -= 3 * DT; h.z -= 9 * DT; h.roll += (0.06 + d * 0.05) * DT; h.pitch += 0.05 * DT; return; }
          h.x = lerp(-90, -53, u) - q * q * 3; h.y = lerp(-190, -13, u) + b * 1.6 * u + q * q * 7; h.z = lerp(214, 168, u) + q * q * 30; h.yaw = lerp(0.30, 0.15, u); h.pitch = -0.34 * (1 - ss(1.6, IN + 0.8, t)) - 0.16 * ss(0, 1.4, q); h.roll = -0.24 + Math.sin(t * 0.5) * 0.03;
        },
        stage: function () { S.say('ger_bri'); }, fall: function (h) { sunk(S, h); S.say('cru_end'); S.after(1.6, function () { M.onWay(S, 'heal', 230); }); }, done: function () { R.over(); }
      });
      call(S, H); S.say('cru1'); S.after(3.4, function () { S.say('cru2'); });
    }, function () {
      if (H.dead) return; if (R.t > OUT) { if (!R.go) { R.go = 1; S.say('cru_go'); H.parts.forEach(function (e) { e.on = false; e.nolock = 1; e.tele = 0; }); H.hold = 1; } if (R.t > OUT + 3.4) { H.leave(); M.onWay(S, 'heal', 230); R.over(); } return; }
      if (R.t < IN + 0.2) return; guns(S, H, 3.6, 86); bridge(S, H, 3.6, { mis: 2, c: 5 });
    }, { gap: 172, k: ['web', 'chain', 'hoop'], th: 'navy' });
    R.end = function () { S.deckOn = 0; };
  };

  // ================================================================ ③A 紅い石の帯: 大岩のかげから、駆逐艦が 2 隻。太い光が、石をたち切る。10 秒で白帆の船が 1 隻、助けに入る
  RAID.belt = function (S) {
    var rk = [], H = [], w = null, bt = 4.2, bn = 0, sn = 0, st = 12.2, end = 0, R;
    function ship(k) {
      var g = k ? 1 : -1, q = rk[k], X = g * 46, Y = k ? 16 : -5, Z = k ? 160 : 138, a = 1.0 + k * 0.5, hid = q.r + 62;
      return M.hull(S, { id: 'amb' + k, name: '駆逐艦', sub: '待ちぶせ', mesh: 'escort', len: 110, x: q.x, y: q.y - 4, z: q.z - S.z + hid, yaw: PI, s: 0.95, T: 3.4, tA: 999, bonus: 1000,
        parts: [gunP(0, 0, 6.4, 20, 20), gunP(0, 0, 8.6, -6, 20), { stg: 1, p: [0, 17, -28], n: [0, 1, 0], hp: 36, r: 8, nm: 'bri', pts: 900, size: 3 }],
        move: function (h) {
          var t = R.t, u = ss(a, a + 2.6, t), b = Math.sin(t * 0.8 + k * 2), zr = q.z - S.z; if (h.dead) { var d = h.dt; h.x += g * (5 + d * 6) * DT; h.y -= (3 + d * 5) * DT; h.z -= (8 + d * 26) * DT; h.roll += g * (0.2 + d * 0.3) * DT; h.pitch += 0.12 * DT; return; }
          h.x = lerp(q.x, X, u) + b * 1.6 * u; h.y = lerp(q.y - 4, Y, u) + Math.sin(t * 0.6 + k) * 1.4 * u; h.z = Math.max(lerp(300 + hid + k * 45 - S.base * Math.min(t, a), Z, u), zr > -20 ? zr + hid : 0); h.yaw = PI + g * 0.52 * u; h.pitch = 0.1 * u; h.roll = g * 0.12 * u + b * 0.03;
        },
        fall: function (h) { sunk(S, h); if (H[0].dead && H[1].dead) S.say('amb_end'); }
      });
    }
    R = begin(S, 'belt', function () {
      [[-62, 2, 300, 29], [64, 10, 345, 31]].forEach(function (q, k) { rk.push(S.rock({ x: q[0], y: q[1], dz: q[2], r: q[3], v: 1 + k * 2, wx: 0.04, wy: 0.03, d: 24 })); }); H = [ship(0), ship(1)]; S.after(0.02, function () { if (!R.rk) { R.rk = 1; stone(S, R, -26.5, -5, 78, 7.5, 5.7); } });
      call(S, { name: '駆逐艦 2 隻', sub: '待ちぶせ', need: H[0].parts.concat(H[1].parts), wk: 1, get dead() { return H[0].dead && H[1].dead; } }); S.say('amb1'); S.after(3.6, function () { S.say('amb2'); });
    }, function () {
      var t = R.t, h; if (t > 4) { guns(S, H[0], 3.4, 84); guns(S, H[1], 3.4, 84); bridge(S, H[0], 3.4, { c: 5 }); bridge(S, H[1], 3.4, { c: 5 }); }
      if (t >= bt && !end) { h = H[bn % 2].dead ? H[(bn + 1) % 2] : H[bn % 2]; if (!h.dead) thick(S, h, [0, 1.5, 60], bn === 0); bn++; bt += 4; var k = bn % 2; if (!H[k].dead) stone(S, R, k ? 26.5 : -26.5, k ? 8 : -5, k ? 95 : 78, 7.5, bt + 1.5); }
      if (t > 10 && !w) { w = pal(S, crew(S)[0], 34, -80, -190); S.say('amb_ally'); var t0 = R.t, q = 0, p = w; ex(S, function () { q += DT; var u = M.io(clamp(q / 3.6, 0, 1)), o = p.off = R.done2 ? (p.off || 0) + DT : 0; sail(S, p, lerp(34, 54, u) + Math.sin(q * 0.5) * 2, lerp(-80, -66, u) + Math.sin(q * 0.7) * 1.5 + o * o * 3, lerp(-190, 130, u) + o * o * 15); if (p.dz > 520) { S.pals.splice(S.pals.indexOf(p), 1); return false; } return true; }); }
      if (w && t > st && !end) { st += 0.95; assist(S, w, 16 + 2.8 * sn++, t < 19); }
      if (H[0].dead && H[1].dead) { end += DT; if (end > 1.5) { R.done2 = 1; R.over(); } }
    }, { gap: 172, k: ['rocks', 'hoop', 'posts'], th: 'stone' });
  };

  // ================================================================ ③B 青い光の道: うしろから高速艦が追いついて、となりを走る。砲 3 → エンジン 2。10 秒ごろ、前を横切って右がわへ。20 秒で曲がっていく
  RAID.light = function (S) {
    var P = S.P, H, IN = 4.2, OUT = 17.5, X0 = 8.0, X1 = 11.2, sw = 6.4, n = 0, R;
    function sweep() {      // なぎはらい: 細い線が先に通った道を、同じ速さで光が通る
      var k = n++ % 3, y = clamp(P.y, -8, 9), s = k === 0 ? [[-19, 10, 0], [19, -8, 0]] : k === 1 ? [[-21, y, 0], [21, y, 0]] : [[-19, -9, 0], [19, 10, 0]];
      S.beam({ tele: 1.15, dur: 1.0, r: 1.5, d: 14, own: H, sweep: s, upd: function (b) { var u = b.t < b.tele ? b.t / b.tele : clamp((b.t - b.tele) / b.dur, 0, 1), p = V.lerp(s[0], s[1], u); p[2] = S.z; b.a = H.at(9, 0, 24); b.e = V.mad(p, V.sub(p, b.a), 0.9); } });
    }
    R = begin(S, 'light', function () {
      H = M.hull(S, { id: 'racer', name: '高速艦', sub: '帝国艦隊', mesh: 'escort', len: 130, x: -84, y: -12, z: -150, s: 1.2, T: 3.4, tA: 999, bonus: 1500,
        parts: [gunP(0, 0, 5, 28, 19), gunP(0, 0, 7.2, 6, 19), gunP(0, 0, 8.4, -42, 19), { stg: 1, p: [5.6, 1.4, -57], n: [0, 0, -1], hp: 30, r: 5.6, arm: 1, nm: 'eng', pts: 800, size: 2.6 }, { stg: 1, p: [-5.6, 1.4, -57], n: [0, 0, -1], hp: 30, r: 5.6, arm: 1, nm: 'eng', pts: 800, size: 2.6 }],
        move: function (h) {
          var t = R.t, u = 1 - Math.pow(1 - clamp((t - 0.7) / (IN - 0.7), 0, 1), 2.4), q = Math.max(0, t - OUT), b = Math.sin(t * 0.9), c = ss(X0, X1, t), m = Math.sin(c * PI), g = lerp(-1, 1, c); if (h.dead) { var d = h.dt; g = h.x >= P.x ? 1 : -1; h.z -= (26 + d * 74) * DT; h.x += g * (Math.abs(h.x - P.x) < 46 ? 46 : 2 + d * 3) * DT; h.y += (Math.abs(h.x - P.x) < 46 ? 9 : -d * 5) * DT; h.roll -= g * (0.1 + d * 0.35) * DT; h.yaw += g * 0.16 * DT; return; }
          h.x = lerp(-84, g * 50, u) + b * 2.4 * u + g * q * q * 15; h.y = lerp(-12, 0, u) + Math.sin(t * 0.6) * 2 * u + m * 21 + q * q * 6; h.z = lerp(-150, 152, u) + Math.sin(t * 0.43) * 8 * u + q * q * 16; h.yaw = -0.05 * g * u + 0.5 * g * ss(0, 1.6, q) + 0.34 * m; h.roll = 0.2 * g * u + b * 0.05 - 0.5 * g * ss(0, 1.4, q) - 0.4 * m; h.pitch = -0.12 * (1 - u) - 0.36 * m;
        },
        stage: function () { S.say('par_eng'); sw = Math.min(sw, R.t + 1.6); }, fall: function (h) { sunk(S, h); S.say('par_end'); S.after(1.2, function () { M.onWay(S, 'heal', 300); }); }, done: function () { R.over(); }
      }); call(S, H); S.say('par1'); S.after(3.8, function () { S.say('par2'); });
    }, function () {
      if (H.dead) return; if (R.t > OUT) { if (!R.go) { R.go = 1; S.say('par_go'); H.parts.forEach(function (e) { e.on = false; e.nolock = 1; e.tele = 0; }); H.hold = 1; } if (R.t > OUT + 3) { H.leave(); R.over(); } return; }
      if (R.t < IN + 0.2) return; guns(S, H, 3.4, 92); if (R.t >= sw && (R.t < X0 - 2.2 || R.t > X1 - 0.1)) { sw = R.t + (H.stage ? 4.6 : 6.2); sweep(); }
    }, { gap: 196, k: ['hoop', 'rocks', 'posts'], th: 'ice', ring: 1, rq: S.iceRing });
  };

  // ================================================================ ② 砲火の道: 道の上の空を、船団がいっしょに飛ぶ。三度の一斉射撃で、道のわきの巡洋艦が折れる（道のりは止まらない）
  RAID.run = function (S) {
    var r = M.rng(52), at = [[-78, 86, 300], [88, 94, 350], [-168, 106, 450], [176, 114, 500], [-64, 140, 610], [82, 150, 780]], GZ = 3010, END = 12550, a = 5, e = 3.4;
    crew(S).forEach(function (i, k) { var w = pal(S, i, at[k][0], at[k][1] + 10, -260 - k * 90); w.at = at[k]; w.dz0 = -260 - k * 90; });
    function vec(q) { return [q.x, q.y, q.z]; } function pick(q) { return q.length ? q[Math.floor(r() * q.length)] : null; }
    function near() { return S.sc.filter(function (c) { return (c.m === 'blockade' || c.m === 'escort') && !c.br && !c.shot && c.z > S.z + 180 && c.z < S.z + 1100; }); }
    function foe() { var q = near(), f = (S.armada || []).filter(function (f) { return !f.dead; }); return pick(q.length && r() < 0.7 ? q : f); }
    // 光が着く場所。光は船といっしょに進む（moon_war_view.js の salvos）ので、止まっている艦をねらうときは、進む分だけ手前
    function hit(q, T) { return [q.x, q.y + (q.m ? 8 : 0), q.z - (q.m ? S.v * T : 0)]; }
    ex(S, function () {
      var L = S.pals, out = Math.max(0, S.adv - END) / 118, up = ss(3260, 3800, S.adv) * (1 - ss(9000, 9600, S.adv)), w, f, inn = S.inside(); if (S.adv > 13300) { S.pals = []; return false; }
      L.forEach(function (w, k) { var p = w.at, t = S.t + w.i * 2, u = M.io(clamp((S.t - 0.3 * k) / 5.6, 0, 1)), g = Math.exp(-Math.pow((w.z - GZ) / 340, 2)); sail(S, w, p[0] + M.sgn(p[0]) * 124 * g + Math.sin(t * 0.23) * 8, p[1] + 74 * up + 46 * g + Math.sin(t * 0.37) * 4 + out * out * 5, lerp(w.dz0, p[2] + 170 * up, u) + Math.sin(t * 0.17) * 20 * u + out * out * 26); });
      if (!inn && !out && (a -= DT) <= 0) { a = 0.8 + r() * 0.6; w = pick(L); f = foe(); if (f) S.emit('salvo', { i: w.i, a: vec(w), b: hit(f, 0.95) }); }
      if (!inn && (e -= DT) <= 0) { e = 0.9 + r() * 0.7; w = pick(L); f = foe(); if (f) S.emit('salvo', { i: -1, red: 1, a: [f.x, f.y + 12, f.z], b: [w.x + r.r(-70, 70), w.y + r.r(20, 60), w.z + r.r(-60, 60)] }); }
      S.sc.forEach(function (c) { if (!c.brk || c.shot || c.z - S.z > 640) return; c.shot = 1; L.forEach(function (w) { S.emit('salvo', { i: w.i, a: vec(w), b: hit(c, 0.72), big: 1 }); }); S.after(0.75, function () { c.br = S.t; S.emit('snap', { x: c.x, y: c.y, z: c.z, m: c.m }); }); });
      return true;
    });
  };

  // ================================================================ ④ 月の谷: 上の空で、船団と帝国の艦隊が撃ち合う（道のりは止まらない）。しずんだ巡洋艦が、道の左へ落ちてくる
  RAID.valley = function (S) {
    var r = M.rng(41), at = [[72, 84, 330], [165, 108, 400], [112, 140, 500], [250, 128, 520], [40, 168, 640], [196, 176, 690]], a = 0.6, e = 1.1, sink = [480, 900, 1320], W = null, GX = -19.5, HX = 18.6, HZ = 46, FALL = 2.35;
    crew(S).forEach(function (i, k) { var w = pal(S, i, at[k][0], at[k][1], at[k][2]); w.at = at[k]; });
    function far() { var q = (S.armada || []).filter(function (f) { return !f.dead; }); return q.length ? q[Math.floor(r() * q.length)] : null; }
    function vec(q) { return [q.x, q.y, q.z]; }
    ex(S, function () {
      var up = Math.max(0, S.adv - 2240) / 64, L = S.pals, f, w; if (S.adv > 2640) { S.pals = []; S.wreck = null; return false; }
      if (S.adv > 640 && !S.flags.sky1) { S.flags.sky1 = 1; S.say('sky1'); }
      L.forEach(function (w) { var p = w.at, t = S.t + w.i * 2; sail(S, w, p[0] + Math.sin(t * 0.23) * 12, p[1] + Math.sin(t * 0.37) * 4 + up * up * 9, p[2] + Math.sin(t * 0.17) * 26 + up * up * 12); });
      if (up <= 0 && (a -= DT) <= 0) { a = 0.7 + r() * 0.6; w = L[Math.floor(r() * L.length)]; f = W && W.st === 'fly' && r() < 0.6 ? W : far(); if (f) S.emit('salvo', { i: w.i, a: vec(w), b: vec(f) }); }
      if (up <= 0 && (e -= DT) <= 0) { e = 0.9 + r() * 0.8; w = L[Math.floor(r() * L.length)]; f = W && W.st === 'fly' && r() < 0.6 ? W : far(); if (f) S.emit('salvo', { i: -1, red: 1, a: vec(f), b: [w.x + r.r(-70, 70), w.y + r.r(20, 60), w.z + r.r(-60, 60)] }); }
      if (sink.length && S.adv > sink[0]) { sink.shift(); f = (S.armada || []).filter(function (q) { return !q.dead && q.wing; })[0]; if (f) { L.forEach(function (w) { S.emit('salvo', { i: w.i, a: vec(w), b: vec(f), big: 1 }); }); S.after(0.75, function () { S.sinkFar(f, 'al'); }); } }
      // 落ちてくる巡洋艦: 1300 から左の空に見える → 2080 で折れて落ちる
      if (S.adv > 1300 && !W && S.adv < 2080) W = S.wreck = { st: 'fly', t: 0, x: 0, y: 0, z: 0, yaw: 0, pitch: 0, roll: 0, shadow: 0, box: null };
      if (W) { W.t += DT; if (W.st === 'fly') { var u = ss(1300, 1760, S.adv); W.x = lerp(-420, -122, u); W.y = lerp(230, 116, u) + Math.sin(W.t * 0.5) * 3; W.z = S.z + lerp(760, 430, u); W.yaw = lerp(1.2, 0.42, u); W.roll = -0.16; if (S.adv >= 2080) fall(); } else if (W.st === 'fall') drop(); }
      return true;
    });
    function fall() {
      W.st = 'fall'; W.t = 0; W.from = [W.x, W.y, W.z, W.yaw, W.roll]; W.gx = GX; W.gz = S.z + S.base * 5.56; W.gy = -S.alt; S.say('fall1'); S.emit('fall', { x: W.x, y: W.y, z: W.z, gx: GX, gz: W.gz });
      W.box = S.box({ k: 'wreck', x: GX, y: W.gy + 8, z: W.gz, hx: HX, hy: 18, hz: HZ, d: 13, on: false, inv: 1 });
    }
    function drop() {      // 前の半分が、船の行く手へ。origin は折れ口（艦のまん中）なので、置く所は長さの半分だけ手前
      var u = clamp(W.t / FALL, 0, 1), q = W.from; W.shadow = ss(0, 0.7, W.t); W.x = lerp(q[0], GX - 0.5, u); W.y = lerp(q[1], W.gy + 12, u * u); W.z = lerp(q[2], W.gz - HZ, u); W.yaw = lerp(q[3], 0.1, u); W.pitch = 0.62 * Math.sin(u * PI * 0.94); W.roll = lerp(q[4], 0.2, u);
      if (u >= 1) { W.st = 'down'; W.box.on = true; S.emit('crash', { x: GX, y: W.gy + 4, z: W.gz }); }
    }
  };

  // ================================================================ 脱出: 出口の外で、船団が道をあけて待つ → 追っ手の巡洋艦を、いっしょに止める → 二つに割れた間を通りぬける
  // [出口の外での x, y, 出口からの長さ / 戦いのときの x, y, 前へのへだたり / 艦が割れたら、よける x, y, へだたり]。追っ手の艦（横はば 200）と重ならない並び
  var SIDE = [[-88, 10, 200, -90, 4, 58, -240, 44, -30], [90, 14, 260, 92, 8, 66, 242, 48, -24], [-100, 24, 430, -174, 20, 216, -262, 54, 190], [102, 26, 490, 176, 24, 222, 264, 58, 196], [-118, 46, 660, -98, 84, 336, -112, 74, 330], [120, 48, 720, 100, 90, 350, 114, 80, 344]];
  RAID.exit = function (S) {
    var u = 0, v = 0; crew(S).forEach(function (i, k) { var q = SIDE[k], w = pal(S, i, q[0], q[1], (3560 - S.adv) / S.advK + q[2]); w.q = q; w.wz = w.z; }); ex(S, function () {
      if (S.raid) u = Math.min(1, u + DT / 3.4); if (S.hl && S.hl[0] && S.hl[0].dead) v = Math.min(1, v + DT / 1.5);
      S.pals.forEach(function (w) { var q = w.q; w.wz += 34 * DT; if (u <= 0) w.from = w.wz - S.z; var k = M.io(u), j = ss(0, 1, v), t = S.t + w.i; function at(n) { return lerp(lerp(n < 2 ? q[n] : w.from, q[n + 3], k), q[n + 6], j); } sail(S, w, at(0) + Math.sin(t * 0.4) * 2, at(1) + Math.sin(t * 0.6) * 2, u <= 0 ? w.wz - S.z : at(2) + Math.sin(t * 0.3) * 4 * k); }); return true;
    });
  };
  RAID.escape = function (S) {
    var H, st = 5.2, sn = 0, pn = 0, R; if (!S.pals || !S.pals.length) RAID.exit(S); S.lockCtl = 0; S.quiet = false;
    R = begin(S, 'escape', function () {
      H = M.hull(S, { id: 'chaser', name: '巡洋艦', sub: '追っ手', mesh: 'blockade', len: 200, x: 8, y: 58, z: -240, s: 1, T: 3.9, tA: 999, bonus: 2000,
        parts: [gunP(0, 0, 21, -14, 30), gunP(0, 0, 19, 10, 30), gunP(0, 0, 17, 34, 30), { stg: 1, p: [0, 33, -46], n: [0, 1, 0], hp: 80, r: 11, nm: 'bri', pts: 1500, size: 4 }],
        move: function (h) {
          var t = R.t, u = clamp((t - 0.5) / 2.8, 0, 1), v = ss(2.9, 5.0, t); if (h.dead) { var d = h.dt; h.gap = ss(0.9, 2.5, d) * 66; h.z -= (d < 1 ? 6 : 24 + 74 * (d - 1)) * DT; h.y -= 1.5 * DT; return; }
          h.z = lerp(lerp(-240, 236, 1 - Math.pow(1 - u, 1.5)), 190, v) + Math.sin(t * 0.5) * 3 * v; h.x = lerp(8, 0, v) + Math.sin(t * 0.7) * 4 * v; h.y = lerp(58, 23, v) + Math.sin(t * 0.8) * 1.5 * v; h.yaw = -PI / 2 * v; h.roll = 0.36 * v + 0.12 * Math.sin(v * PI); h.pitch = 0.05 * (1 - v);
        },
        stage: function () { S.say('ger_bri'); }, fall: function (h) { sunk(S, h); S.say('pur_end'); }, done: function () { R.over(); }
      }); call(S, H); S.say('pur1'); M.onWay(S, 'heal', 300); S.after(3.8, function () { S.say('pur2'); });
    }, function () {
      if (H.dead || R.t < 4.6) return; guns(S, H, 2.8, 92); bridge(S, H, 2.8, { c: 7, sp: 76 }); if (R.t > st) { st += 0.8; var L = S.pals; assist(S, L[pn++ % L.length], 11 + 2 * sn++, R.t < 15); }
    });
  };
})(typeof window !== 'undefined' ? window : globalThis);

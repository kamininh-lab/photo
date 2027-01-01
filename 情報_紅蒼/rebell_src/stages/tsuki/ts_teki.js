// 第6章 第5話「桜島」：敵と しかけの動き（兵・見張りの灯・時のかべ・止まった時の波・時守）と、ねらって当てるダッシュ。画面には触らない（Node でも動く）
//   決まり：敵も、敵の攻撃も、片方の時にだけ ある。同じ時に いなければ、あたらない（替えると すりぬける）
//   E = UP.newTeki(W, P, { soft() })   1 こま = E.before(dt, I)（ダッシュの ねらい）→ E.hom ? E.fly(dt) : P.step(dt, I) → E.step(dt)
//   E.ev = 起きた事の列 { k: warn かまえる・yari 突く・hit 当てた・down たおれた・cross 二人で つづけて当てた・fire 灯ろうに火・card 絵はがき・hurt 当たった（why）・nami 波が はじまる・b_… 時守 }
(function (G) {
  'use strict';
  var UP = G.UP, TS = UP.TS, K = UP.K, cl = UP.cl, sm = UP.sm, lerp = UP.lerp, ang = UP.ang, PI = Math.PI, TAU = PI * 2;
  var HEI = { see: 9.5, near: 5.0, warn: 0.66, go: 0.20, rec: 1.05, reach: 3.5, w: 0.62 }, CORE = 2.55; UP.HEI = HEI;      // 兵：気づく・かまえる近さ・かまえ・突き・もどり・槍の とどき・はば。時守の 胸の高さ
  UP.newTeki = function (W, P, o) {
    var E = { t: 0, ev: [], hom: null, tgt: null, foes: [], chain: 0, who: -1, safeT: 0, nami: { on: 0, s: 0, done: 0 }, boss: null, got: {}, kabe: [] }, soft = function () { return o && o.soft && o.soft() ? 1 : 0; }; function ev(k, q) { q = q || {}; q.k = k; E.ev.push(q); return q; }
    E.reset = function (s) { // 道のり s から 先の敵を もとへ
      E.hom = E.tgt = null; E.chain = 0; E.who = -1; E.safeT = 0; E.foes = W.foes.map(function (f, i) { var q = E.foes[i]; return q && f.s < s - 4 && q.dead ? q : { o: f, i: i, k: f.k, x: f.x, y: f.y, z: f.z, yaw: f.yaw, tone: f.tone, st: 'idle', t: f.i * 0.7, dead: 0, gone: 0, al: 1, fire: 0 }; }); E.kabe = W.kabe.map(function (k) { return { o: k, s: k.s, al: 1, tone: k.tone, last: 0 }; }); E.nami.on = 0; E.nami.done = s > W.nami.s1 - 10 ? 1 : 0; };
    function same(f) { return f.tone === undefined || f.tone === P.who; } E.same = same;
    function hurt(why, q) { if (E.safeT > 0 || E.quiet) return false; E.safeT = 1.2; E.hom = null; ev('hurt', Object.assign({ why: why }, q || {})); return true; } E.hurt = hurt;

    // ================= ねらい =================
    function seek(I) {
      var b = null, bs = 1e9, air = P.st === 'air' || P.st === 'rise' || P.st === 'slide', m = Math.hypot(I.mx, I.mz), ux = m > 0.3 ? I.mx / m : Math.sin(P.yaw), uz = m > 0.3 ? I.mz / m : Math.cos(P.yaw); if (P.freeze || E.quiet || !air && P.st !== 'ground' && P.st !== 'gdash') return null;
      function test(f, x, y, z, R, lo, hi) { var dx = x - P.x, dz = z - P.z, h = Math.hypot(dx, dz), dy = y - P.y, c = (dx * ux + dz * uz) / (h || 1); if (h > R || dy < lo || dy > hi || h > 1.6 && c < 0.35) return; var s = h - 3.2 * c; if (s < bs) { bs = s; b = { f: f, x: x, y: y, z: z }; } }
      E.foes.forEach(function (f) { if (f.dead || f.gone > 0 || !same(f)) return; if (f.k === 'tobi') { if (air || f.y - P.y < 2.6) test(f, f.x, f.y, f.z, 10.5, -4.5, 5.0); } else test(f, f.x, f.y + 1.0, f.z, air ? 7.5 : 5.2, -3.5, 3.0); }); var B = E.boss; if (B && B.open > 0 && B.core === P.who) test(B, B.x + Math.sin(B.yaw) * 0.5, B.y + B.cy, B.z + Math.cos(B.yaw) * 0.5, 12, -4, 5); return b;
    }
    E.before = function (dt, I) {
      E.t += dt; E.safeT = Math.max(0, E.safeT - dt); if (E.hom) { I.dash = false; return; } E.tgt = seek(I); if (P.st === 'ground') { E.chain = 0; E.who = -1; }
      if (I.dash && E.tgt) { I.dash = false; var q = E.tgt; E.hom = { f: q.f, t: 0, v: 20 }; P.st = 'air'; P.sT = 0; P.gnd = null; P.c = null; P.hover = 0; P.cx = P.cz = 0; P.jb = P.db = 0; ev('lock', { f: q.f, x: q.x, y: q.y, z: q.z }); } };
    // ねらった敵へ まっすぐ とぶ
    E.fly = function (dt) {
      var h = E.hom, f = h.f, B = f === E.boss, x = f.x, y = B ? f.y + f.cy : f.k === 'tobi' ? f.y : f.y + 1.0, z = f.z; h.t += dt; P.t += dt; P.sT += dt; h.v = Math.min(30, h.v + 60 * dt); var dx = x - P.x, dy = y - 0.5 - P.y, dz = z - P.z, d = Math.hypot(dx, dy, dz), r = B ? 1.5 : f.k === 'tobi' ? 0.55 : 0.9, v = h.v * dt; P.yaw += cl(ang(Math.atan2(dx, dz) - P.yaw), -18 * dt, 18 * dt); P.vx = dx / d * h.v; P.vy = dy / d * h.v; P.vz = dz / d * h.v;
      if (!same(f) && !B || B && f.core !== P.who || f.dead || h.t > 0.9) { E.hom = null; P.vx *= 0.3; P.vz *= 0.3; P.vy = 3; P.jn = 1; P.ad[0] = P.ad[1] = 0; return; } if (d - r <= v) { P.x += dx / d * Math.max(0, d - r); P.y += dy / d * Math.max(0, d - r); P.z += dz / d * Math.max(0, d - r); E.hom = null; strike(f, 1); return; } P.x += dx / d * v; P.y += dy / d * v; P.z += dz / d * v; P.top = P.y; };
    // 当てた：はね上がって、とぶ・ダッシュが もう一度 使える
    function strike(f, hom) {
      var B = f === E.boss, cr = E.who >= 0 && E.who !== P.who && E.t - E.hitT < 2.6, d = P.yaw; E.chain++; E.who = P.who; E.hitT = E.t; P.st = 'air'; P.sT = 0; P.gnd = null; P.jn = 1; P.ad[0] = P.ad[1] = 0; P.cut = false; P.falling = false; P.fallT = P.airT = 0; P.hover = 0; P.sw = 0; P.capA = K.RUN; P.top = P.y;
      if (B) { P.vy = 9.6; P.vx = -Math.sin(d) * 3.2; P.vz = -Math.cos(d) * 3.2; } else if (f.k === 'tobi') { P.y = Math.max(P.y, f.y + 0.1); P.vy = hom ? 8.9 : 8.2; var v = hom ? 6.2 : Math.max(3, Math.hypot(P.vx, P.vz)); P.vx = Math.sin(d) * v; P.vz = Math.cos(d) * v; } else { P.vy = 6.6; P.vx = Math.sin(d) * 4.6; P.vz = Math.cos(d) * 4.6; }
      E.safeT = Math.max(E.safeT, 0.35); ev('hit', { f: f, who: P.who, n: E.chain, x: f.x, y: B ? f.y + f.cy : f.k === 'tobi' ? f.y : f.y + 1.1, z: f.z, boss: B ? 1 : 0 }); if (cr) ev('cross', { f: f, n: E.chain });
      if (B) bossHit(); else if (f.k === 'tobi') f.gone = 3.6; else { f.dead = 1; f.st = 'down'; f.t = 0; ev('down', { f: f }); } }

    // ================= 毎こま =================
    E.step = function (dt) {
      var i, f, dx, dz, d, a, q = TS.sd(P.x, P.z), s = q[0], sl = soft(), dash = P.st === 'gdash' || P.st === 'rise' || P.st === 'slide'; E.s = s; E.d = q[1];
      for (i = 0; i < E.foes.length; i++) {
        f = E.foes[i]; if (Math.abs(f.o.s - s) > 60) continue; f.t += dt; if (f.k === 'tobi') { f.gone = Math.max(0, f.gone - dt); f.al = f.gone > 0 ? 0 : Math.min(1, f.al + dt * 3); f.y = f.o.y + 0.22 * Math.sin(E.t * 1.9 + i); if (f.gone <= 0 && same(f) && !E.hom && !E.quiet && P.st !== 'ground' && Math.hypot(P.x - f.x, P.z - f.z) < 0.95 && Math.abs(P.y + 0.5 - f.y) < 1.15) strike(f, dash ? 1 : 0); continue; }
        if (f.dead) { f.al = Math.max(0, 1 - f.t / 1.6); continue; } dx = P.x - f.x; dz = P.z - f.z; d = Math.hypot(dx, dz); a = Math.atan2(dx, dz); var on = same(f) && Math.abs(P.y - f.y) < 2.6 && !E.quiet; f.near = d < HEI.see && on ? 1 : 0;
        if (f.st === 'idle') { f.fire += ((f.near ? 0.45 : 0.15) - f.fire) * (1 - Math.exp(-dt * 4)); if (f.near) f.yaw += cl(ang(a - f.yaw), -2.6 * dt, 2.6 * dt); if (on && d < HEI.near && Math.abs(ang(a - f.yaw)) < 0.5) { f.st = 'warn'; f.t = 0; ev('warn', { f: f }); } }
        else if (f.st === 'warn') { var T = HEI.warn * (1 + 0.55 * sl); f.fire = lerp(0.45, 1.5, sm(0, T, f.t)); if (f.t < T * 0.72) f.yaw += cl(ang(a - f.yaw), -3.4 * dt, 3.4 * dt); if (f.t >= T) { f.st = 'go'; f.t = 0; f.hx = f.x; f.hz = f.z; ev('yari', { f: f }); } }
        else if (f.st === 'go') { var l = -dx * Math.cos(f.yaw) + dz * Math.sin(f.yaw), w = dx * Math.sin(f.yaw) + dz * Math.cos(f.yaw); if (on && w > -0.2 && w < HEI.reach && Math.abs(l) < HEI.w && P.y - f.y < 1.9 && !dash) hurt('yari', { f: f }); if (f.t >= HEI.go) { f.st = 'rec'; f.t = 0; } }
        else if (f.st === 'rec') { f.fire += (0.3 - f.fire) * (1 - Math.exp(-dt * 3)); if (f.t >= HEI.rec) { f.st = 'idle'; f.t = 0; } }
        if (on && d < 1.35 && Math.abs(P.y - f.y) < 1.7 && dash && !E.hom) { strike(f, 0); continue; } if (on && d < 0.72 && !E.hom && P.st !== 'climb' && d > 1e-3) { P.x = f.x + dx / d * 0.72; P.z = f.z + dz / d * 0.72; } }
      // 時の かべ
      E.kabe.forEach(function (k) { var b = k.o, u; if (b.go) { u = (E.t * b.go * (1 - 0.3 * sl) + b.i * 3.1) % b.back; k.s = b.s + b.back * 0.5 - u; k.al = sm(0, 1.2, u) * sm(0, 1.2, b.back - u); } var e = s - k.s; k.warn = same(k) && Math.abs(e) < 7 ? 1 : 0; if (same(k) && k.al > 0.4 && Math.abs(q[1]) < b.hx + 0.5 && P.y < b.y + b.h && P.y > b.y - 3 && (Math.abs(e) < 0.42 || k.last * e < 0 && Math.abs(k.last) < 1.2 && Math.abs(e) < 1.2)) hurt('kabe', { s: k.s }); k.last = e; });
      // 灯ろう：昼の蒼が そばを通ると、火が入る
      W.hidane.forEach(function (h) { if (h.on || P.who !== 1 || E.quiet || Math.hypot(P.x - h.x, P.z - h.z) > 1.9 || Math.abs(P.y - h.y) > 2) return; W.fire(h.i, 1); ev('fire', { h: h }); });
      // 絵はがきの 半分
      W.cards.forEach(function (c) { if (E.got[c.n] || c.tone !== P.who || Math.hypot(P.x - c.x, P.z - c.z) > 1.15 || Math.abs(P.y + 0.7 - c.y) > 1.35) return; E.got[c.n] = 1; ev('card', { c: c, full: E.got[c.n] && W.cards.every(function (e) { return e.i !== c.i || E.got[e.n]; }) ? 1 : 0 }); });
      // 止まった時の波：はなれると 速く、せまると すこし ゆるむ
      var N = E.nami; if (!N.on && !N.done && s > W.nami.go && s < W.nami.s1 - 30 && !E.quiet) { N.on = 1; N.s = s - 40; ev('nami'); } if (N.on) { var g = s - N.s; N.s += (4.6 + 4.9 * sm(8, 30, g) + 6 * sm(34, 60, g)) * (1 - 0.22 * sl) * dt; if (N.s > W.nami.s1) N.s = W.nami.s1; if (s > W.nami.s1 + 4 && P.st === 'ground') { N.on = 0; N.done = 1; ev('namiend'); } else if (g < 0.2) hurt('nami'); }
      if (E.boss) bossStep(dt); };

    // ================= 時守 =================
    //   三つの段。一 針（とびこえるか、替える）→ 二 輪（替える）→ 三 針と輪。攻めの あとに 胸の火が出る。その色の人で 当て、色が かわったら 替えて もう一度 = 紅蒼交錯
    var AR = W.ARENA, PLAN = [[['hari', 0, 1], ['hari', 1, -1]], [['wa', [0, 1]], ['hari', 1, 1]], [['wa', [0, 1, 0]], ['hari2', 1]], [['wa', [1, 0, 1]], ['hari2', -1]]];
    E.start = function () { E.boss = { boss: 1, x: AR.x, y: AR.y, z: AR.z, yaw: PI, hp: 6, max: 6, ph: 0, st: 'wait', t: 0, T: 1.2, i: 0, q: [], hands: [], rings: [], open: 0, core: 0, cy: CORE, fire: 0.5, n: 0, hit: 0, kneel: 0, arm: 0 }; return E.boss; };
    E.stop = function () { E.boss = null; };
    function phase(B) { return B.hp > 4 ? 0 : B.hp > 2 ? 1 : 2; }
    function bossHit() { var B = E.boss; B.hp--; B.hit = 1; B.n++; B.took++; ev('b_hit', { hp: B.hp, core: B.core }); if (B.hp <= 0) { B.open = 0; B.st = 'end'; B.t = 0; B.hands = []; B.rings = []; ev('b_end'); return; } B.core ^= 1; if (B.took >= 2) { B.open = 0.01; } else B.open = Math.max(B.open, 2.4 + 1.2 * soft()); }
    function bossStep(dt) {
      var B = E.boss, sl = soft(), dx = P.x - B.x, dz = P.z - B.z, d = Math.hypot(dx, dz), a = Math.atan2(dx, dz), y = P.y - B.y, i, h; B.t += dt; B.hit = Math.max(0, B.hit - dt * 2.4); if (B.st !== 'end' && B.st !== 'open' && !B.still) B.yaw += cl(ang(a - B.yaw), -1.7 * dt, 1.7 * dt); B.kneel += ((B.st === 'open' || B.st === 'end' ? 1 : 0) - B.kneel) * (1 - Math.exp(-dt * 7)); B.cy = lerp(CORE, 1.7, B.kneel); if (B.still) return;
      if (d < 1.9 && !E.hom && B.st !== 'end' && y < 3.4 && d > 1e-3) { P.x = B.x + dx / d * 1.9; P.z = B.z + dz / d * 1.9; }
      var big = d, lim = AR.r - 0.5; if (big > lim && B.st !== 'end') { P.x = B.x + dx / d * lim; P.z = B.z + dz / d * lim; }
      if (B.st === 'wait') { B.fire += (0.45 - B.fire) * dt * 3; if (B.t >= B.T) next(B); }
      else if (B.st === 'ready') { B.fire = lerp(0.5, 1.5, sm(0, B.T, B.t)); if (B.t >= B.T) { B.st = 'act'; B.t = 0; ev('b_go', { a: B.a }); } }
      else if (B.st === 'act') { if (B.a[0] === 'wa') { if (B.ri < B.a[1].length) { if (B.t >= B.ri * B.gap) { B.rings.push({ tone: B.a[1][B.ri], r: 1.2, v: 9.4 * (1 - 0.22 * sl), hit: 0 }); ev('b_ring', { tone: B.a[1][B.ri] }); B.ri++; } } else if (B.t > (B.ri - 1) * B.gap + 1.5) done(B); } else if (B.t >= B.T2) { B.hands = []; done(B); } }
      else if (B.st === 'open') { B.open -= dt; B.fire = 1.3 + 0.3 * Math.sin(E.t * 9); if (B.open <= 0) { B.open = 0; B.st = 'wait'; B.t = 0; B.T = 0.9; ev('b_close', { took: B.took }); } }
      // 針：まわる。足もとの高さ。とびこえるか、替える
      for (i = 0; i < B.hands.length; i++) { h = B.hands[i]; if (B.st === 'act') { var u = cl(B.t / B.T2, 0, 1); h.a = h.a0 + h.dir * h.turn * (0.35 * u + 0.65 * UP.ease(u)); h.on = 1; } else h.on = sm(0, B.T, B.t) * 0.7; if (B.st === 'act' && h.tone === P.who && !E.hom) { var e = ang(a - h.a), w = 0.42 / Math.max(1, d) + 0.03; if (d < h.len && y < 0.72 && (Math.abs(e) < w || h.last * e < 0 && Math.abs(h.last) < 0.5 && Math.abs(e) < 0.5)) hurt('hari'); h.last = e; } else h.last = ang(a - h.a); }
      for (i = B.rings.length - 1; i >= 0; i--) { h = B.rings[i]; var r0 = h.r; h.r += h.v * dt; if (h.r > AR.r + 2) { B.rings.splice(i, 1); continue; } if (h.tone === P.who && !E.hom && y < 4.2 && (Math.abs(d - h.r) < 0.45 || (d - r0) * (d - h.r) < 0)) hurt('wa'); }
    }
    function next(B) { var p = phase(B), L; if (B.ph !== p) { B.ph = p; B.i = 0; ev('b_phase', { ph: p }); } L = PLAN[p === 2 ? 2 + (B.cyc || 0) % 2 : p]; if (B.i >= L.length) { B.i = 0; B.cyc = (B.cyc || 0) + 1; B.st = 'open'; B.t = 0; B.took = 0; B.open = 4.2 + 1.8 * soft() - 0.4 * p; ev('b_open', { core: B.core }); return; }
      var a = B.a = L[B.i++], sl = soft(); B.st = 'ready'; B.t = 0; B.T = (a[0] === 'wa' ? 0.95 : 1.05) * (1 + 0.35 * sl); B.ri = 0; B.gap = 1.12 + 0.4 * sl; B.hands = []; var base = Math.atan2(P.x - B.x, P.z - B.z); if (a[0] === 'hari') { B.hands.push({ tone: a[1], len: 15.6, a0: base - a[2] * 1.9, a: base - a[2] * 1.9, dir: a[2], turn: TAU * 1.06 + 0.4, last: 0, big: 1 }); B.T2 = (2.7 - 0.25 * p) * (1 + 0.3 * sl); } else if (a[0] === 'hari2') { B.hands.push({ tone: 0, len: 15.6, a0: base - a[1] * 1.7, a: base - a[1] * 1.7, dir: a[1], turn: TAU * 1.1, last: 0, big: 1 }, { tone: 1, len: 15.6, a0: base - a[1] * 1.7 + PI * 0.72, a: base - a[1] * 1.7 + PI * 0.72, dir: a[1], turn: TAU * 1.1, last: 0 }); B.T2 = 2.9 * (1 + 0.3 * sl); } ev('b_ready', { a: a }); }
    function done(B) { B.st = 'wait'; B.t = 0; B.T = 0.45; }
    E.reset(-99); return E;
  };
})(typeof window !== 'undefined' ? window : globalThis);

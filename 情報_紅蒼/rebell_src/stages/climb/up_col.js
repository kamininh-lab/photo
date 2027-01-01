// 上る世界：足場と当たり・動く足場・風。画面には触らない（Node でも動く）
//   物 1 つ = item。item は当たり（body）をいくつか持つ。動く item は、時刻 W.t だけで場所が決まる（くずれる・しずむ物だけ、のった時間を覚える）
(function (G) {
  'use strict';
  var UP = G.UP, cl = UP.cl, sm = UP.sm, BH = 4, NO = -1e9;
  function band(y) { return Math.max(0, Math.floor((y + 8) / BH)); }

  UP.newWorld = function () {
    var W = { t: 0, items: [], bodies: [], mov: [], tops: [], sol: [], winds: [], lights: [], photos: [], flags: [], route: [], marks: [], cuts: [], lanes: [], links: [], loops: [], who: 0, R: 30, H: UP.TOP }; UP.rideKit(W);
    function no(b) { return b.off || b.tone !== undefined && b.tone !== W.who; }      // いまは無い足場（消えている・色がちがう）

    // ---- 当たりを 1 つ足す。x,z まん中 / y1 上の面 / y0 下の面 / hx,hz 半分の長さ（または r 半径） / yaw 向き ----
    //   t: box 箱・cyl 筒・ramp 坂（手前 −z の高さ y1 + ra、奥 +z の高さ y1 + rb）   thru: 下から通りぬける
    function body(b) {
      b.c = Math.cos(b.yaw || 0); b.s = Math.sin(b.yaw || 0); b.yaw = b.yaw || 0; b.off = false; b.dx = b.dy = b.dz = b.dw = 0; if (b.t === 'ramp') { b.ra = b.ra || 0; b.rb = b.rb || 0; } b.hiT = b.t === 'ramp' ? Math.max(b.ra, b.rb) : 0; W.bodies.push(b); return b;
    }
    function reg(b, lo, hi) {                                       // lo, hi = 動く分の上下
      var i, a = band(b.y1 + lo - 0.6), z = band(b.y1 + b.hiT + hi + 0.1); for (i = a; i <= z; i++) (W.tops[i] = W.tops[i] || []).push(b);
      if (b.thru) return; a = band(b.y0 + lo - 0.1); for (i = a; i <= z; i++) (W.sol[i] = W.sol[i] || []).push(b);
    }

    // ---- 物を置く。k = 種類、(x, y, z) = 立つ面のまん中、yaw = 向き、o = 細かい指定 ----
    W.put = function (k, x, y, z, yaw, o) {
      var D = UP.KIND[k]; if (!D) throw new Error('知らない物: ' + k); o = o || {}; yaw = yaw || 0;
      var it = { k: k, x: x, y: y, z: z, yaw: yaw, o: o, n: W.items.length, bx: x, by: y, bz: z, bw: yaw, b: [], mv: o.mv || null, st: null, al: 1, zone: UP.zoneAt(y) }, c = Math.cos(yaw), s = Math.sin(yaw), L = D.col ? D.col(o) : [];
      L.forEach(function (q) {
        var b = body(Object.assign({}, D.is || {}, q, { x: x + (q.x || 0) * c + (q.z || 0) * s, z: z - (q.x || 0) * s + (q.z || 0) * c, y1: y + (q.y1 || 0), y0: y + (q.y0 === undefined ? -0.4 : q.y0), yaw: yaw + (q.yaw || 0), it: it, lx: q.x || 0, lz: q.z || 0, l1: q.y1 || 0, l0: q.y0 === undefined ? -0.4 : q.y0, lw: q.yaw || 0 }));
        ['slip', 'bounce', 'noClimb', 'note', 'belt', 'tone', 'launch'].forEach(function (n) { if (o[n] !== undefined && !q.side) b[n] = o[n]; }); it.b.push(b);
      }); it.ext = D.ext ? D.ext(o) : null;
      if (o.crumble) it.st = { k: 'crumble', T: o.crumble, t: 0, on: 0 }; else if (o.sink) it.st = { k: 'sink', d: 0, max: o.sink, on: 0 }; else if (o.lift) it.st = { k: 'lift', d: 0, v: 0, max: o.lift, on: 0 }; else if (o.blink) it.st = { k: 'blink' }; else if (o.bubble) it.st = { k: 'bubble', t: 0, on: 0, d: 0, v: 0, max: o.bubble, T: o.life || 3.6 }; else if (o.car) it.st = { k: 'car', d: 0, v: 0, on: 0 };
      var lo = 0, hi = 0, q = { x: 0, y: 0, z: 0, w: 0 }; if (it.mv) { for (var t = 0; t < 64; t += 0.21) { q.x = q.y = q.z = q.w = 0; it.mv(t, q); lo = Math.min(lo, q.y); hi = Math.max(hi, q.y); } lo -= 0.3; hi += 0.3; } if (o.sink) lo -= o.sink; if (o.lift) hi += o.lift + 0.3; if (o.bubble) hi += o.bubble + 0.3; if (o.car) { lo = o.car.y0 - y - 0.3; hi = o.car.y1 - y + 0.3; } it.b.forEach(function (b) { reg(b, lo, hi); });
      if (it.mv || it.st) { W.mov.push(it); it.live = true; } W.items.push(it); return it;
    };
    // 片づける：fn(item) が真の物を、当たりごと外す
    W.cut = function (fn) { function ok(b) { return !b.it || !fn(b.it); } W.items = W.items.filter(function (it) { return !fn(it); }); W.mov = W.mov.filter(function (it) { return !fn(it); }); W.bodies = W.bodies.filter(ok); [W.tops, W.sol].forEach(function (T) { for (var i = 0; i < T.length; i++) if (T[i]) T[i] = T[i].filter(ok); }); };
    var Q = { x: 0, y: 0, z: 0, w: 0 }, CP = {};
    function place(it, first) {
      var x = it.bx, y = it.by, z = it.bz, w = it.bw, s = it.st; if (it.mv) { Q.x = Q.y = Q.z = Q.w = 0; it.mv(W.t, Q); x += Q.x; y += Q.y; z += Q.z; w += Q.w; } if (s && s.k === 'sink') y -= s.d; else if (s && (s.k === 'lift' || s.k === 'bubble')) y += s.d; else if (s && s.k === 'car') { it.o.car.at(s.d, CP); x = CP.x; y = CP.y; z = CP.z; w = Math.atan2(CP.tx, CP.tz); } it.px = it.x; it.py = it.y; it.pz = it.z; it.pw = it.yaw; it.x = x; it.y = y; it.z = z; it.yaw = w;
      var c = Math.cos(w), n = Math.sin(w); for (var i = 0; i < it.b.length; i++) { var b = it.b[i], bx = x + b.lx * c + b.lz * n, bz = z - b.lx * n + b.lz * c; b.dx = first ? 0 : bx - b.x; b.dy = first ? 0 : y + b.l1 - b.y1; b.dz = first ? 0 : bz - b.z; b.dw = first ? 0 : w + b.lw - b.yaw; b.x = bx; b.z = bz; b.y1 = y + b.l1; b.y0 = y + b.l0; if (b.yaw !== w + b.lw) { b.yaw = w + b.lw; b.c = Math.cos(b.yaw); b.s = Math.sin(b.yaw); } }
    }
    function off(it, v) { for (var i = 0; i < it.b.length; i++) it.b[i].off = v; }
    // ついたり消えたりする足場：o.blink = [ひと回り, ついている長さ, ずれ]。al = 見える濃さ、warn = もうすぐ消える
    W.blinkAt = function (it, t) { var q = it.o.blink, u = ((t + (q[2] || 0)) % q[0] + q[0]) % q[0]; return { on: u < q[1], left: q[1] - u, u: u }; };
    W.step = function (dt) {
      W.t += dt; for (var i = 0; i < W.mov.length; i++) {
        var it = W.mov[i], s = it.st; if (W.only && !W.only(it)) { it.zz = 1; continue; } if (it.zz) { it.zz = 0; place(it, true); } if (s) {
          if (s.k === 'crumble') { if (s.on) { s.t += dt; if (s.t > s.T && s.t < s.T + 3.4) { if (it.al === 1) { it.al = 0; off(it, true); it.fell = W.t; } } else if (s.t >= s.T + 3.4) { s.on = 0; s.t = 0; it.al = 1; off(it, false); it.back = W.t; } } }
          else if (s.k === 'sink') { s.d = cl(s.d + (s.on > 0 ? 1.15 : -0.8) * dt, 0, s.max); s.on = Math.max(0, s.on - dt); }
          else if (s.k === 'lift') { var up = s.on > 0 && s.d < s.max, w = s.on > 0 ? (s.d < s.max ? Math.min(it.o.sp || 3.4, Math.sqrt(2 * 3 * Math.max(0.02, s.max - s.d))) : 0) : s.d > 0 ? -Math.min(4.5, Math.sqrt(2 * 3 * Math.max(0.02, s.d))) : 0; s.v += cl(w - s.v, -6 * dt, 3 * dt); if (!up && Math.abs(s.v) < 0.3 && !w) s.v = 0; s.d = cl(s.d + s.v * dt, 0, s.max); s.on = Math.max(0, s.on - dt); }
          else if (s.k === 'blink') { var q = W.blinkAt(it, W.t); off(it, !q.on); it.al = q.on ? 1 : 0; it.left = q.left; }
          // シャボン玉：のると上がって、T 秒でわれる。2.6 秒で、また下にできる
          else if (s.k === 'bubble') { if (s.on) { s.t += dt; if (s.t < s.T) { s.v = Math.min(it.o.sp || 2.6, s.v + 4 * dt); s.d = Math.min(s.max, s.d + s.v * dt); } else if (s.t < s.T + 2.6) { if (it.al === 1) { it.al = 0; off(it, true); it.fell = W.t; } } else { s.on = 0; s.t = s.d = s.v = 0; it.al = 1; off(it, false); it.back = W.t; } } }
          // 走る台車：のっている間だけ、線路を先へ。だれもいないと、もどってくる
          else if (s.k === 'car') { var ln = it.o.car.L, vm = it.o.v || 7, go = s.on > 0; w = go ? Math.min(vm, Math.sqrt(2 * 7 * Math.max(0, ln - s.d))) : -Math.min(vm * 1.4, Math.sqrt(2 * 7 * Math.max(0, s.d))); s.v += cl(w - s.v, -9 * dt, 6 * dt); if (Math.abs(w) < 0.25 && Math.abs(s.v) < 0.4) s.v = w; s.d = cl(s.d + s.v * dt, 0, ln); s.on = Math.max(0, s.on - dt); }
        } if (it.mv || s && (s.k === 'sink' || s.k === 'lift' || s.k === 'bubble' || s.k === 'car')) place(it);
      }
    };
    // のった（人が立っている間、毎回よぶ）
    W.stand = function (b) { var s = b.it && b.it.st; if (!s) return; if ((s.k === 'crumble' || s.k === 'bubble') && !s.on) { s.on = 1; s.t = 0; return s.k; } if (s.k === 'car') s.on = 1.4; if (s.k === 'sink') s.on = 0.12; else if (s.k === 'lift') s.on = 1.6; };
    // 時刻を合わせる（やり直し・旗へもどるとき）
    W.reset = function (t) { W.t = t || 0; W.mov.forEach(function (it) { var s = it.st; if (s) { if (s.k === 'crumble' || s.k === 'bubble') { s.on = 0; s.t = s.d = s.v = 0; it.al = 1; off(it, false); } else if (s.k === 'sink' || s.k === 'lift' || s.k === 'car') { s.d = 0; s.on = 0; s.v = 0; } else { var q = W.blinkAt(it, W.t); off(it, !q.on); it.al = q.on ? 1 : 0; } } place(it, true); }); };
    // 写しを取る・もどす（自動の遊び手が、先をためすため）
    W.save = function () { return { t: W.t, s: W.mov.map(function (it) { var s = it.st; return s ? [s.t, s.on, s.d, it.al, s.v] : 0; }) }; };
    W.load = function (o) { W.t = o.t; W.mov.forEach(function (it, i) { var s = it.st, q = o.s[i]; if (s) { s.t = q[0]; s.on = q[1]; s.d = q[2]; it.al = q[3]; s.v = q[4]; off(it, it.al === 0); } place(it, true); }); };

    // ---- 調べる ----
    // (x, z) での上の面。r だけ外でもよい。のっていなければ NO
    function topAt(b, x, z, r) {
      var dx = x - b.x, dz = z - b.z; if (b.t === 'cyl') { var R = b.r + r; return dx * dx + dz * dz <= R * R ? b.y1 : NO; }
      var lx = dx * b.c - dz * b.s, lz = dx * b.s + dz * b.c; if (lx > b.hx + r || lx < -b.hx - r || lz > b.hz + r || lz < -b.hz - r) return NO; if (b.t !== 'ramp') return b.y1; var u = cl((lz + b.hz) / (2 * b.hz), 0, 1); return b.y1 + b.ra + (b.rb - b.ra) * u;
    }
    W.topAt = topAt;
    // y + up より下で、いちばん高い床。lo = どこまで下をさがすか
    W.ground = function (x, z, y, r, up, lo) {
      var hi = y + up, lw = y - (lo === undefined ? 1 : lo), best = NO, ref = null, i, j, L, t; for (i = band(hi); i >= band(lw) && i >= 0; i--) { L = W.tops[i]; if (L) for (j = 0; j < L.length; j++) { if (no(L[j])) continue; t = topAt(L[j], x, z, r); if (t <= hi && t > best && t >= lw) { best = t; ref = L[j]; } } if (ref && best >= i * BH - 8) break; }
      if (!ref && lw <= 0 && hi >= 0) { best = 0; ref = W.floor; } return { y: best, ref: ref };
    };
    W.floor = { t: 'floor', y1: 0, y0: -4, dx: 0, dy: 0, dz: 0, dw: 0, it: null };
    // 体（下から up より上、高さ h）が当たらない所へずらす
    W.push = function (x, z, y, h, r, up) {
      var hit = 0, a = y + up, e = y + h, n, i, j, L, b, dx, dz; for (n = 0; n < 2; n++) { var moved = 0; for (i = band(a); i <= band(e); i++) { L = W.sol[i]; if (!L) continue; for (j = 0; j < L.length; j++) {
        b = L[j]; if (no(b) || b.y1 + b.hiT <= a || b.y0 >= e) continue; dx = x - b.x; dz = z - b.z;
        if (b.t === 'cyl') { var R = b.r + r, d = dx * dx + dz * dz; if (d >= R * R) continue; d = Math.sqrt(d); if (d < 1e-4) { x += R; } else { x = b.x + dx / d * R; z = b.z + dz / d * R; } hit = 1; moved = 1; continue; }
        var lx = dx * b.c - dz * b.s, lz = dx * b.s + dz * b.c, X = b.hx + r, Z = b.hz + r; if (lx >= X || lx <= -X || lz >= Z || lz <= -Z) continue; if (b.t === 'ramp' && topAt(b, x, z, r) <= a) continue;
        var qx = cl(lx, -b.hx, b.hx), qz = cl(lz, -b.hz, b.hz), ux = lx - qx, uz = lz - qz, l = ux * ux + uz * uz; if (l > 1e-10) { if (l >= r * r) continue; l = Math.sqrt(l); lx = qx + ux / l * r; lz = qz + uz / l * r; } else { var px = X - Math.abs(lx), pz = Z - Math.abs(lz); if (px < pz) lx = lx < 0 ? -X : X; else lz = lz < 0 ? -Z : Z; }
        x = b.x + lx * b.c + lz * b.s; z = b.z - lx * b.s + lz * b.c; hit = 1; moved = 1;
      } } if (!moved) break; } return [x, z, hit];
    };
    // 頭の上の、いちばん低い天井
    W.ceil = function (x, z, y, h, r) {
      var best = 1e9, a = y + h * 0.55, i, j, L, b; for (i = band(a); i <= band(y + h + 1.2); i++) { L = W.sol[i]; if (!L) continue; for (j = 0; j < L.length; j++) { b = L[j]; if (no(b) || b.y0 < a || b.y0 >= best) continue; if (topAt(b, x, z, r) !== NO) best = b.y0; } } return best;
    };
    // すきまに、体が入るか
    W.free = function (x, z, y, r) { var q = W.push(x, z, y, UP.K.TALL, r || UP.K.RAD, 0.05); return !q[2] && W.ceil(x, z, y, UP.K.TALL, r || UP.K.RAD) >= y + UP.K.TALL; };

    // ---- 風 ----
    // up: 上へ運ぶ柱 { x, z, r, y0, y1, v }。per・on・ph があれば、per 秒ごとに on 秒だけ、ふき上がる（蒸気・放水）   side: 横風 { y0, y1, x, z（向き）, v, per, on, ph }（前ぶれ 0.9 秒のあと、on 秒ふく）
    W.gust = function (w, t) { var u = ((t + (w.ph || 0)) % w.per + w.per) % w.per, a = w.per - w.on - 0.9; return u < a ? { k: 0, warn: 0 } : u < a + 0.9 ? { k: 0, warn: sm(a, a + 0.5, u) } : { k: sm(a + 0.9, a + 1.25, u) * (1 - sm(w.per - 0.35, w.per, u)), warn: 1 }; };
    W.jet = function (w, t) { if (!w.per) return { on: 1, warn: 0, u: 0 }; var u = ((t + (w.ph || 0)) % w.per + w.per) % w.per; return { on: u < w.on ? 1 : 0, u: u, warn: u >= w.on ? sm(w.per - 0.8, w.per, u) : 0 }; };
    var O = { up: 0, x: 0, z: 0, warn: 0, w: null };
    W.wind = function (x, y, z) {
      O.up = O.x = O.z = O.warn = 0; O.w = null; for (var i = 0; i < W.winds.length; i++) { var w = W.winds[i]; if (y < w.y0 || y > w.y1) continue; if (w.k === 'up') { var dx = x - w.x, dz = z - w.z; if (dx * dx + dz * dz < w.r * w.r && (!w.per || W.jet(w, W.t).on)) { O.up = Math.max(O.up, w.v * (1 - 0.55 * sm(w.y1 - 1.6, w.y1, y))); O.w = w; } } else { var g = W.gust(w, W.t), e = sm(w.y0, w.y0 + 1, y) * (1 - sm(w.y1 - 1, w.y1, y)); O.x += w.x * w.v * g.k * e; O.z += w.z * w.v * g.k * e; O.warn = Math.max(O.warn, g.warn * e); if (g.warn) O.w = O.w || w; } } return O;
    };
    // 重さ：星の階では、体がかるくなる
    W.grav = function (y) { return 1 - 0.40 * sm(300, 314, y); };
    return W;
  };
})(typeof window !== 'undefined' ? window : globalThis);

// 上る人の体の動き：走る・とぶ・2 段とび・紅のかけ上がり・蒼のすべり・よじのぼり・入れかわり・落ちる。画面には触らない（Node でも動く）
//   P.step(dt, I)   I = { mx, mz（進みたい向き。世界の x・z）, jump, jumpHold, dash, swap }。jump・dash・swap は押した瞬間だけ true
//   P.ev = 起きたことの列（見た目・音・進みが読んで、空にする）
(function (G) {
  'use strict';
  var UP = G.UP, K = UP.K, cl = UP.cl, sm = UP.sm, ang = UP.ang;

  UP.newPlayer = function (W) {
    var P = { x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, wx: 0, wz: 0, cx: 0, cz: 0, yaw: Math.PI, who: 0, st: 'ground', sT: 0, t: 0, gnd: W.floor, jn: 0, ad: [0, 0], coy: 0, jb: 0, db: 0, top: 0, airT: 0, fallT: 0, falling: false, lock: 0, capA: K.RUN, dx: 0, dz: 1, hover: 0, sw: 0, cut: true, gcd: 0, noC: 0, cush: 0, up: 0, c: null, m: 0, freeze: false, rd: -1, rs: 0, rv: 0, rx: 0, ry: 0, rz: 0, noR: 0, ev: [] }, RP = {};
    function ev(k, o) { o = o || {}; o.k = k; P.ev.push(o); }
    function st(s) { P.st = s; P.sT = 0; }
    function toward(tx, tz, a) { var dx = tx - P.vx, dz = tz - P.vz, d = Math.hypot(dx, dz); if (d <= a) { P.vx = tx; P.vz = tz; } else { P.vx += dx / d * a; P.vz += dz / d * a; } }
    function face(x, z, r) { var d = ang(Math.atan2(x, z) - P.yaw); P.yaw += cl(d, -r, r); }

    P.put = function (x, y, z, yaw) { P.x = x; P.y = y; P.z = z; if (yaw !== undefined) P.yaw = yaw; P.vx = P.vy = P.vz = P.wx = P.wz = P.cx = P.cz = 0; P.jn = 0; P.ad[0] = P.ad[1] = 0; P.coy = P.jb = P.db = P.airT = P.fallT = P.lock = P.hover = P.sw = P.gcd = P.noC = P.cush = P.up = 0; P.falling = false; P.capA = K.RUN; P.c = null; P.rd = -1; P.noR = 0; W.who = P.who; P.top = y; st('ground'); var r = W.ground(x, z, y, K.FOOT, 0.3, 0.6); P.gnd = r.ref || W.floor; if (r.ref) { P.y = P.top = r.y; } };
    P.save = function () { var o = {}, k; for (k in P) if (typeof P[k] !== 'function' && k !== 'ev' && k !== 'ad' && k !== 'c') o[k] = P[k]; o.ad = P.ad.slice(); o.c = P.c ? Object.assign({}, P.c) : null; return o; };
    P.load = function (o) { for (var k in o) if (k !== 'ad' && k !== 'c') P[k] = o[k]; P.ad = o.ad.slice(); P.c = o.c ? Object.assign({}, o.c) : null; W.who = P.who; P.ev.length = 0; };

    // ---- 横へ動く（細かく分けて、すりぬけない） ----
    //   空中では、頭の先 0.12 m が当たっても横へは押さない（天井は vert が見る）。止まっているときは、すきまがあるときだけ、めりこみを直す
    function move(dx, dz) {
      var d = Math.hypot(dx, dz), x0 = P.x, z0 = P.z, g = P.st === 'ground' || P.st === 'gdash', h = g ? K.TALL : K.TALL - 0.12, up = g ? K.STEP : 0.12, q; if (d < 1e-7) { q = W.push(P.x, P.z, P.y, h, K.RAD, up); if (q[2] && !W.push(q[0], q[1], P.y, h, K.RAD, up)[2]) { P.x = q[0]; P.z = q[1]; } return 1; }
      var n = Math.ceil(d / 0.10), i; for (i = 0; i < n; i++) { q = W.push(P.x + dx / n, P.z + dz / n, P.y, h, K.RAD, up); P.x = q[0]; P.z = q[1]; }
      return cl(((P.x - x0) * dx + (P.z - z0) * dz) / (d * d), 0, 1);
    }

    // ---- 始める ----
    function jump(n) {
      var b = P.gnd, vy = b && b.it && P.st === 'ground' ? cl(b.dy / Math.max(P.dt, 1e-4), 0, 4) : 0; if (!n && b && P.st === 'ground') { P.cx = cl(b.dx / Math.max(P.dt, 1e-4), -5, 5); P.cz = cl(b.dz / Math.max(P.dt, 1e-4), -5, 5); }
      P.vy = (n ? K.J2 : K.J1) + vy * 0.7; if (vy >= 4) P.vy = Math.max(P.vy, Math.min(12, b.dy / Math.max(P.dt, 1e-4)) + 1.6);      // 速く上がる足場からとぶと、いきおいがのる（追いこされない）
      P.jn = n + 1; P.jb = 0; P.coy = 0; P.cut = true; if (P.st === 'ground' || P.st === 'gdash') { P.top = P.y; P.airT = 0; P.fallT = 0; } P.gnd = null; P.hover = 0; var h = Math.hypot(P.vx, P.vz); if (h > 5.4) { P.vx *= 5.4 / h; P.vz *= 5.4 / h; } st('air'); ev('jump', { n: n });
    }
    function airDash(m) {
      var w = P.who; P.ad[w] = 1; P.db = 0; P.coy = 0; P.hover = 0; if (P.jn < 1) P.jn = 1; if (m > 0.2) P.yaw = Math.atan2(P.ix, P.iz);
      if (w === 0) { P.vy = K.RISE; P.cut = false; P.capA = K.RISEH; st('rise'); ev('rise'); } else { P.dx = Math.sin(P.yaw); P.dz = Math.cos(P.yaw); P.vy = 0; st('slide'); ev('slide'); }
    }
    function groundDash(m) { P.db = 0; P.gcd = K.GDC; if (m > 0.2) P.yaw = Math.atan2(P.ix, P.iz); P.dx = Math.sin(P.yaw); P.dz = Math.cos(P.yaw); st('gdash'); ev('gdash'); }
    P.swap = function () { P.who ^= 1; W.who = P.who; ev('swap', { who: P.who }); if ((P.st === 'air' || P.st === 'rise' || P.st === 'slide') && !P.sw) { P.sw = 1; P.hover = 0.16; if (P.vy < 0.6 && !P.falling) P.vy = Math.max(P.vy, 0.6); } };

    // ---- 床から離れる・のる ----
    function leave(coy) { P.gnd = null; P.coy = coy; P.top = P.y; P.airT = 0; P.fallT = 0; P.vy = 0; P.jn = 0; P.cut = false; st('air'); ev('leave'); }
    function landed(r, I) {
      var b = r.ref, v = -P.vy, d = Math.max(0, P.top - r.y), was = P.falling, soft = P.cush > 0; P.y = r.y; P.gnd = b; P.vy = 0; P.cx = P.cz = 0; P.capA = K.RUN; P.cush = 0; P.sw = 0; P.up = 0;
      if (b.bounce && v > 0.5) { var hi = I.jumpHold ? 1.10 : 1; P.vy = b.bounce * hi; P.jn = 1; P.ad[0] = P.ad[1] = 0; P.gnd = null; P.top = r.y; P.airT = P.fallT = 0; P.falling = false; P.cut = false; st('air'); ev('bounce', { b: b, d: d }); if (was) ev('nice', { d: d }); return; }
      P.jn = 0; P.ad[0] = P.ad[1] = 0; P.falling = false; P.fallT = 0; P.airT = 0; st('ground'); if (d > K.BIG || soft) { P.lock = d > K.LONG ? 0.95 : 0.30; P.vx = P.vz = 0; } ev('land', { v: v, d: d, b: b, soft: soft }); if (was && b !== W.floor) ev('nice', { d: d }); if (d > K.LONG) ev('lost', { d: d }); touch(b); if (b.launch && d <= K.LONG) { st('load'); P.lock = 0; P.vx = P.vz = 0; ev('load', { b: b }); }
    }
    function touch(b) { var k = W.stand(b); if (k) ev(k, { b: b }); }
    // ---- 線の乗り物に、つかまる・のる ----
    function grab() {
      if (P.noR > 0) return false; var q = W.rideAt(P.x, P.y, P.z, P.vy); if (!q) return false; var R = q.r; R.p.at(q.d, RP); P.rd = R.n; P.rs = q.d; P.rv = cl(P.vx * RP.tx + P.vz * RP.tz, R.v0, R.v); P.rx = P.x - RP.x; P.ry = P.y - RP.y; P.rz = P.z - RP.z; P.vx = P.vy = P.vz = P.cx = P.cz = 0; P.jn = 0; P.ad[0] = P.ad[1] = 0; P.sw = 0; P.hover = 0; P.capA = K.RUN; P.gnd = null; P.coy = 0; P.up = 0; var f = P.falling; P.falling = false; P.fallT = 0; P.top = P.y; st('ride'); ev('ride', { r: R }); if (f) ev('nice', { d: 0 }); return true;
    }
    function off(hop, v, jump) { P.rd = -1; P.noR = 0.55; P.vx = RP.tx * Math.min(v, 4.8); P.vz = RP.tz * Math.min(v, 4.8); P.cx = P.cz = 0; P.vy = hop; P.jn = 1; P.top = P.y; P.airT = P.fallT = 0; P.cut = !!jump; st('air'); if (jump) { P.jb = 0; ev('jump', { n: 0 }); } else ev('rideoff', {}); }

    // ---- よじのぼり：進む向きの少し先に、手の届くふちがあれば上る ----
    function climb(ux, uz) {
      if (P.noC > 0 || P.vy > 4.2) return false; var px = P.x + ux * (K.RAD + 0.20), pz = P.z + uz * (K.RAD + 0.20), r = W.ground(px, pz, P.y + K.CHI, 0.05, 0, K.CHI - K.CLO), b = r.ref; if (!b || b === W.floor || b.noClimb || b.bounce) return false;
      if (W.ceil(px, pz, r.y, K.TALL, K.RAD * 0.6) < r.y + K.TALL) return false; if (W.push(px, pz, r.y, K.TALL, K.RAD * 0.5, K.STEP)[2]) return false;
      var tx = P.x + ux * (K.RAD + 0.34), tz = P.z + uz * (K.RAD + 0.34); if (W.topAt(b, tx, tz, 0) < r.y - 0.4) { tx = px; tz = pz; } var dx = tx - b.x, dz = tz - b.z; P.c = { b: b, lx: dx * b.c - dz * b.s, lz: dx * b.s + dz * b.c, x: P.x, y: P.y, z: P.z, ux: ux, uz: uz }; P.yaw = Math.atan2(ux, uz); P.vx = P.vy = P.vz = 0; P.cx = P.cz = 0; st('climb'); ev('climb', { b: b, d: Math.max(0, P.top - r.y) }); return true;
    }

    // ---- 1 きざみ ----
    var S = {
      ground: function (dt, I, m) {
        var b = P.gnd, slip = b.slip || 0; if (P.lock > 0) { P.lock -= dt; m = 0; if (P.lock > 0.12) P.jb = P.db = 0; } var v = m < 0.55 ? K.WALK * cl(m / 0.5, 0, 1.1) : K.RUN * UP.lerp(0.80, 1, m); if (m < 0.08) v = 0; toward(P.ix * v, P.iz * v, (v ? (slip ? 8 : K.ACC) : (slip ? 3.2 : K.DEC)) * dt); if (m > 0.08) face(P.ix, P.iz, 15 * dt);
        if (P.jb > 0 && P.lock <= 0) return jump(0); if (P.db > 0 && P.gcd <= 0 && P.lock <= 0) return groundDash(m); if (b.launch && m < 0.1 && P.sT > 0.5) { st('load'); ev('load', { b: b }); return; }
        move((P.vx + P.wx) * dt, (P.vz + P.wz) * dt); if (b.belt) move((b.c * b.belt[0] + b.s * b.belt[1]) * dt, (-b.s * b.belt[0] + b.c * b.belt[1]) * dt); stay(K.COY);
      },
      gdash: function (dt, I, m) { var k = sm(K.GDT * 0.55, K.GDT, P.sT), v = UP.lerp(K.GD, m > 0.1 ? K.RUN : 1.6, k); P.vx = P.dx * v; P.vz = P.dz * v; if (P.jb > 0 && P.sT > 0.05) return jump(0); move(P.vx * dt, P.vz * dt); if (!stay(K.COY)) return; if (P.sT >= K.GDT) st('ground'); },
      air: function (dt, I, m) {
        if (grab()) return; P.airT += dt; if (P.jb > 0 && (P.coy > 0 ? 0 : P.jn) < 2) return jump(P.coy > 0 ? 0 : Math.max(1, P.jn)); if (P.db > 0 && !P.ad[P.who]) return airDash(m); if (P.capA < K.RUN) P.capA = Math.min(K.RISEC, P.capA + 6 * dt); steer(dt, m); var q = move((P.vx + P.wx + P.cx) * dt, (P.vz + P.wz + P.cz) * dt); P.cx *= Math.exp(-dt * 0.7); P.cz *= Math.exp(-dt * 0.7); if (m > 0.3 && climb(P.ix, P.iz)) return; vert(dt, I, P.vy > 1.5 && !I.jumpHold && P.cut && P.airT > 0.05 ? 2.1 : 1);
      },
      rise: function (dt, I, m) { if (grab()) return; P.airT += dt; if (P.jb > 0 && P.jn < 2 && P.sT > 0.12) return jump(1); if (P.db > 0 && !P.ad[P.who]) return airDash(m); steer(dt, m); move((P.vx + P.wx + P.cx) * dt, (P.vz + P.wz + P.cz) * dt); if (m > 0.3 && climb(P.ix, P.iz)) return; vert(dt, I, 1); if (P.st === 'rise' && P.sT > K.RISET) st('air'); },
      slide: function (dt, I, m) {
        if (grab()) return; P.airT += dt; if (P.jb > 0 && P.jn < 2 && P.sT > 0.08) return jump(1); if (P.db > 0 && !P.ad[P.who]) return airDash(m); if (m > 0.3) { var d = ang(Math.atan2(P.ix, P.iz) - P.yaw); P.yaw += cl(d, -2.6 * dt, 2.6 * dt); P.dx = Math.sin(P.yaw); P.dz = Math.cos(P.yaw); } P.vx = P.dx * K.SLIDE; P.vz = P.dz * K.SLIDE; var q = move(P.vx * dt, P.vz * dt); if (climb(P.dx, P.dz)) return;
        var r = W.ground(P.x, P.z, P.y, K.FOOT, 0.12, 0.05); if (r.ref && r.y >= P.y - 0.02) { P.vy = -0.6; return landed(r, I); } if (q < 0.4 || P.sT >= K.SLIDET) { P.vx = P.dx * K.RUN * (q < 0.4 ? 0.2 : 1); P.vz = P.dz * K.RUN * (q < 0.4 ? 0.2 : 1); P.vy = 0; P.cut = false; st('air'); }
      },
      // 線の上：決まった速さですべる。とぶと、はなれる（風のトンネルは、終わりまで運ぶ）
      ride: function (dt, I, m) {
        var R = W.rides[P.rd], w, e; w = Math.min(R.v, Math.sqrt(R.ve * R.ve + 2 * 11 * Math.max(0, R.L - P.rs))); P.rv += cl(w - P.rv, -22 * dt, R.a * dt); P.rs += P.rv * dt; R.p.at(P.rs, RP); e = Math.exp(-dt * 11); P.rx *= e; P.ry *= e; P.rz *= e; var x = RP.x + P.rx, y = RP.y + P.ry, z = RP.z + P.rz; P.vx = (x - P.x) / dt; P.vy = (y - P.y) / dt; P.vz = (z - P.z) / dt; P.x = x; P.y = y; P.z = z; P.top = y; P.airT += dt; if (Math.hypot(RP.tx, RP.tz) > 0.15) face(RP.tx, RP.tz, 9 * dt);
        if (P.jb > 0 && R.k !== 'flow' && P.sT > 0.14) return off(K.J1 * 0.94, P.rv, 1); if (P.rs >= R.L) off(R.hop, P.rv, 0);
      },
      // 花火の筒：まん中へ寄って、力をためて、つぎの足場へ打ち上がる
      load: function (dt, I, m) {
        var b = P.gnd, e; if (!b || !b.it || !b.launch) { st('air'); P.gnd = null; return; } e = 1 - Math.exp(-dt * 11); P.x += (b.x - P.x) * e; P.z += (b.z - P.z) * e; P.y = P.top = b.y1; if (P.jb > 0 && P.sT > 0.10) return jump(0); var q = b.it.o.launch, t = q.to; if (t) face(t.bx - P.x, t.bz - P.z, 9 * dt); if (P.sT < K.LOAD || !t) return;
        var g = K.G, top = Math.max(t.by, P.y) + (q.h || 2.4), v = Math.sqrt(2 * g * (top - P.y)), T = v / g + Math.sqrt(2 * (top - t.by) / g); P.x = b.x; P.z = b.z; P.vy = v; P.vx = (t.bx - P.x) / T; P.vz = (t.bz - P.z) / T; P.cx = P.cz = 0; P.gnd = null; P.jn = 1; P.ad[0] = P.ad[1] = 0; P.coy = 0; P.airT = P.fallT = 0; P.top = P.y; P.cut = false; st('shot'); ev('shot', { b: b });
      },
      shot: function (dt, I, m) { P.airT += dt; if (P.jb > 0 && P.jn < 2) return jump(1); if (P.db > 0 && !P.ad[P.who]) return airDash(m); var q = move(P.vx * dt, P.vz * dt); if (q < 0.5) { P.vx *= 0.2; P.vz *= 0.2; st('air'); } if (P.vy < 0 && m > 0.3 && climb(P.ix, P.iz)) return; vert(dt, I, 1); },
      climb: function (dt, I) {
        var c = P.c, b = c.b, u = cl(P.sT / K.CT, 0, 1); if (b.off) { P.c = null; P.jn = 1; P.noC = 0.3; st('air'); return; } c.x += b.dx; c.y += b.dy; c.z += b.dz; var tx = b.x + c.lx * b.c + c.lz * b.s, tz = b.z - c.lx * b.s + c.lz * b.c, ty = W.topAt(b, tx, tz, 0.3), a = sm(0, 0.72, u), h = sm(0.45, 1, u); P.y = UP.lerp(c.y, ty, a); P.x = UP.lerp(c.x, tx, h); P.z = UP.lerp(c.z, tz, h);
        if (u >= 1) { var ux = c.ux, uz = c.uz; P.c = null; P.y = ty; P.vy = -0.3; P.top = Math.min(P.top, ty + 0.5); var f = P.falling; P.falling = false; landed({ y: ty, ref: b }, { jumpHold: false }); if (f) ev('nice', { d: 0 }); if (P.m > 0.3) { P.vx = ux * 2.4; P.vz = uz * 2.4; } }
      }
    };
    function steer(dt, m) { var c = Math.min(P.capA, K.RUN) * (m < 0.08 ? 0 : Math.max(0.35, m)); toward(P.ix * c, P.iz * c, (m > 0.08 ? K.AIR : K.AIRD) * dt); if (m > 0.08) face(P.ix, P.iz, 11 * dt); }
    // 床の上にいるか（いれば高さを合わせる）。いなければ空中へ
    function stay(coy) {
      var r = W.ground(P.x, P.z, P.y, K.FOOT, K.STEP, 0.32), o = W.wind(P.x, P.y + 0.3, P.z); if (!r.ref) { leave(coy); return false; } if (o.up > 0 && r.ref !== W.floor) { leave(0); P.jn = 1; P.vy = 2.5; return false; } P.y = r.y; if (P.gnd !== r.ref) { P.gnd = r.ref; ev('step', { b: r.ref }); if (r.ref.launch) { P.top = P.y; P.vx = P.vz = 0; st('load'); ev('load', { b: r.ref }); return false; } if (r.ref.bounce) { P.vy = -2; landed(r, { jumpHold: false }); return false; } } touch(r.ref); P.top = P.y; return true;
    }
    function vert(dt, I, k) {
      var o = W.wind(P.x, P.y + 0.6, P.z), g = K.G * W.grav(P.y) * k, y0 = P.y, y1, r; P.coy = Math.max(0, P.coy - dt); if (P.hover > 0) { P.hover -= dt; if (P.vy < 1) g *= 0.22; }
      if (o.up > 0) { P.vy = Math.min(Math.max(P.vy, o.up), P.vy + 46 * dt); if (P.vy < o.up) g = 0; else g *= 0.4; P.jn = Math.min(P.jn, 1); P.ad[0] = P.ad[1] = 0; P.top = Math.min(P.top, y0 + 0.01); P.fallT = 0; if (!P.up) ev('updraft'); P.up = 0.2; if (P.falling) { P.falling = false; ev('nice', { d: 0 }); } } else P.up = Math.max(0, P.up - dt);
      P.fallT = P.vy < -3 ? P.fallT + dt : 0; var cap = K.VMAX + (K.VLONG - K.VMAX) * sm(0.9, 3.4, P.fallT);
      // 龍の風：長く落ちたあと、床の手前でふわりと受けとめる
      if (P.top - P.y > K.LONG - 2 && P.vy < -5) { r = W.ground(P.x, P.z, P.y, K.FOOT, 0, 16); if (r.ref) { var h = Math.max(0.05, P.y - r.y - 0.25), need = (P.vy * P.vy - 9) / (2 * h); if (need > 62) { if (!P.cush) ev('catch', { d: P.top - r.y, y: r.y }); P.cush += dt; P.vy = Math.min(-3, P.vy + Math.min(need * 1.12, 420) * dt); g = 0; } } }
      y1 = y0 + P.vy * dt - g * dt * dt / 2; P.vy = Math.max(-cap, P.vy - g * dt); P.top = Math.max(P.top, y1);
      if (y1 > y0) { var c = W.ceil(P.x, P.z, y0, K.TALL, K.RAD * 0.8); if (y1 + K.TALL > c) { y1 = Math.max(y0, c - K.TALL); if (P.vy > 0) P.vy = 0; } P.y = y1; return; }
      r = W.ground(P.x, P.z, y0, K.FOOT, 0.14, y0 - y1 + 0.02); if (r.ref && y1 <= r.y) return landed(r, I); P.y = y1; if (!P.falling && P.top - P.y > 6 && P.vy < -9) { P.falling = true; ev('fall', { y: P.top }); }
    }

    // 上がってくる足場が、空中の足もとを追いこしたら、その上にのる。下がってくる底に頭がふれたら、下へ（どちらも、横へはじかない）
    function meet(I) {
      var r = W.ground(P.x, P.z, P.y, K.FOOT, 0.34, 0), b = r.ref, c; if (b && b.it && b.dy > 1e-4 && r.y > P.y && r.y - b.dy <= P.y + 0.03) { P.y = r.y; if (P.vy < b.dy / P.dt + 0.4) { P.vy = Math.min(P.vy, -0.3); P.top = Math.max(r.y, Math.min(P.top, r.y + K.BIG)); landed(r, I); } return; }
      c = W.ceil(P.x, P.z, P.y, K.TALL, K.RAD * 0.8); if (c < P.y + K.TALL) { P.y = Math.max(P.y - 0.12, c - K.TALL); if (P.vy > 0) P.vy = 0; }
    }
    P.step = function (dt, I) {
      P.dt = dt; P.t += dt; P.sT += dt; P.gcd -= dt; P.noC -= dt; P.noR -= dt; W.who = P.who; var m = Math.min(1, Math.hypot(I.mx, I.mz)); if (P.freeze) m = 0; if (m > 0.02) { var h = Math.hypot(I.mx, I.mz); P.ix = I.mx / h; P.iz = I.mz / h; } else { P.ix = 0; P.iz = 0; m = 0; } P.m = m; P.jb = I.jump && !P.freeze ? K.BUF : P.jb - dt; P.db = I.dash && !P.freeze ? K.BUF : P.db - dt; if (I.swap && !P.freeze) P.swap();
      // 動く床に運ばれる
      var b = P.gnd; if ((P.st === 'ground' || P.st === 'gdash') && b && b.it) { if (b.off) leave(0.02); else if (b.dx || b.dy || b.dz || b.dw) { var ox = P.x - (b.x - b.dx), oz = P.z - (b.z - b.dz), c = Math.cos(b.dw), s = Math.sin(b.dw); P.x = b.x + ox * c + oz * s; P.z = b.z - ox * s + oz * c; P.y += b.dy; P.yaw += b.dw; var q = W.push(P.x, P.z, P.y, K.TALL, K.RAD, K.STEP); P.x = q[0]; P.z = q[1]; } }
      var o = W.wind(P.x, P.y + 0.6, P.z), k = P.st === 'ground' || P.st === 'gdash' ? 0.20 : /^(climb|slide|ride|load|shot)$/.test(P.st) ? 0 : 1; P.wx += (o.x * k - P.wx) * (1 - Math.exp(-dt * 7)); P.wz += (o.z * k - P.wz) * (1 - Math.exp(-dt * 7));
      if (P.st === 'air' || P.st === 'rise' || P.st === 'slide' || P.st === 'shot') meet(I);
      S[P.st](dt, I, m);
      // 塔から遠くへは、やさしい風がもどす
      var d = Math.hypot(P.x, P.z), R = W.R; if (d > R - 5) { if (d > R) { P.x *= R / d; P.z *= R / d; } else if (P.st !== 'ground') { var e = (d - R + 5) * 1.3 * dt / d; P.x -= P.x * e; P.z -= P.z * e; } }
    };
    P.ix = P.iz = 0; P.dt = 1 / 60; return P;
  };
  UP.blank = function () { return { mx: 0, mz: 0, jump: false, jumpHold: false, dash: false, swap: false }; };
})(typeof window !== 'undefined' ? window : globalThis);

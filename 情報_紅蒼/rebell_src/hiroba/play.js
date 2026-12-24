// 二人の動き：走る・とぶ・ダッシュ・すべりこみ・ガード・技・しぐさ・紅蒼交錯。相棒はここの think() が動かす
// 向き（yaw）：0 = +z、増えると +x（左まわり）。長さ m、時間 秒
(function () {
  'use strict';
  var PB = window.PLAYB = {}, PI = Math.PI, TAU = PI * 2;
  function cl(x, a, b) { return x < a ? a : x > b ? b : x; }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function sm(a, b, x) { var t = cl((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }
  function ang(d) { d = (d + PI) % TAU; if (d < 0) d += TAU; return d - PI; }
  var G = 20, JV = 7.1, JV2 = 6.4, RUN = 3.9, WALK = 1.15, STEP = 0.36, RAD = 0.26, TALL = 1.5, FOOT = 0.11;
  // 技の決まり。a = 始める時刻、r = [ためる・振る・振ったあと] の速さ、reach = 届く長さ、arc = とどく角度、pow = 強さ、near = 近づく先の間合い
  var TK = {
    kurenai: { tech1: { a: 0.22, r: [1.55, 1.0, 1.15], reach: 1.75, arc: 1.9, pow: 1.15, near: 1.05 }, tech2: { a: 0.24, r: [1.5, 1.0, 1.15], reach: 1.6, arc: 1.5, pow: 1.35, near: 1.0 }, tech3: { a: 0.20, r: [1.5, 1.05, 1.15], reach: 1.95, arc: 9, pow: 1.05, near: 1.0 }, airtech: { a: 0.42, r: [1.3, 1.0, 1.2], reach: 1.8, arc: 9, pow: 1.4, land: 1.21 } },
    aoi: { tech1: { a: 0.14, r: [1.7, 1.05, 1.25], reach: 1.6, arc: 1.4, pow: 0.9, near: 1.15 }, tech2: { a: 0.20, r: [1.65, 1.05, 1.2], reach: 1.6, arc: 1.7, pow: 0.95, near: 0.95 }, tech3: { a: 0.28, r: [1.6, 1.1, 1.2], reach: 1.5, arc: 1.4, pow: 0.75, near: 1.25 }, airtech: { a: 0.40, r: [1.35, 1.05, 1.25], reach: 1.65, arc: 9, pow: 1.1, land: 1.16 } }
  };
  var ALL = { j: 1, d: 1, a: 1, g: 1, k: 1, e: 1 }, FAST = { j: 1, d: 1, g: 1 }, EMO = ['joy', 'shy', 'surprise', 'sad', 'win', 'hit', 'down', 'summon'], REACT = { joy: 'joy', shy: 'joy', surprise: 'surprise', sad: 'shy', win: 'win', hit: 'surprise', down: 'surprise', summon: 'summon', gem: 'joy' };
  PB.EMO = EMO; PB.blank = function () { return { mx: 0, mz: 0, walk: false, jump: false, jumpHold: false, atk: false, dash: false, guard: false, guardP: false, awake: false, emote: null, face: undefined }; };

  // hook = { fx(だれ, {k, p, …}), snd(名前, 大きさ, 場所), say(文) }
  PB.create = function (K, W, GS, hook) {
    var P = { t: 0, all: [GS.kurenai, GS.aoi], lead: GS.kurenai, mate: GS.aoi, stop: 0, slow: 1, slowT: 0, hits: 0, hitT: 0, best: 0, gems: 0, link: null, linkCd: 0, fightT: 0, camYaw: 0, flash: 0, dim: 0, shake: 0, calm: false, react: null, idle: 0, log: {} }, ai = { go: 0, cd: 0, stuck: 0, far: 0, cool: 0, chain: 0, tgt: null, idle: 0, next: 9 };
    P.all.forEach(function (g) { g.st = 'loco'; g.sT = 0; g.sp = 0; g.wsp = 0; g.vy = 0; g.v0 = 1; g.air = 0; g.jn = 0; g.an = 0; g.ad = 0; g.coy = 0; g.grav = 1; g.fight = 0; g.awk = 0; g.lock = 0; g.ref = null; g.leanT = 0; g.tgt = null; g.hi = 0; g.q = 0; g.ft = 0; g.mv = 0; });
    function fx(g, k, o) { o = o || {}; o.k = k; if (!o.p) o.p = [g.x, g.y, g.z]; if (o.g === undefined) o.g = typeof g === 'string' ? o.p[1] - 5 : g.y; hook.fx(typeof g === 'string' ? g : g.id, o); }
    function snd(n, v, g) { hook.snd(n, v === undefined ? 1 : v, g ? [g.x, g.y, g.z] : null, g ? g.id : null); }
    function used(g, n) { if (g === P.lead && hook.used) hook.used(n); }
    function note(g, n) { P.log[g.id + ':' + n] = (P.log[g.id + ':' + n] || 0) + 1; }
    P.all.forEach(function (g) { var play = g.play; g.play = function (id, o) { note(g, id); play(id, o); }; });

    // ================= 場所を動かす =================
    function low(x, z, y) { return W.ground(x, z, y, FOOT, STEP).y < y - 0.5; }
    function move(g, dx, dz, keep) {                                  // keep = 足場のはしから出ない
      var d = Math.hypot(dx, dz); if (d < 1e-6) return 0; var n = Math.ceil(d / 0.09), i, x0 = g.x, z0 = g.z, h = g.st === 'slide' ? 0.75 : TALL; dx /= n; dz /= n;
      for (i = 0; i < n; i++) { var x = g.x + dx, z = g.z + dz; if (keep && !g.air && low(x, z, g.y)) { if (!low(x, g.z, g.y)) z = g.z; else if (!low(g.x, z, g.y)) x = g.x; else break; } var r = W.push(x, z, g.y, h, RAD, STEP, true); g.x = r[0]; g.z = r[1]; } return Math.hypot(g.x - x0, g.z - z0);
    }
    function ahead(g, v, dt, keep) { g.mv = move(g, Math.sin(g.yaw) * v * dt, Math.cos(g.yaw) * v * dt, keep) / Math.max(dt, 1e-4); }
    function mag(I) { return Math.min(1, Math.hypot(I.mx, I.mz)); }
    function steer(g, I, dt, rate, up, down) {
      var m = mag(I), want = 0, d = 0; if (m > 0.08) { d = ang(Math.atan2(I.mx, I.mz) - g.yaw); var mx = rate * dt * (Math.abs(d) > 1.9 ? 1.7 : 1); g.yaw += cl(d, -mx, mx); want = I.walk || m < 0.55 ? WALK * cl(m / 0.5, 0.6, 1.3) : RUN * lerp(0.82, 1, m) * (g.awk > 0 ? 1.22 : 1); want *= Math.max(0.15, Math.cos(Math.min(1.5, Math.abs(d)))); } else if (I.face !== undefined) { d = ang(I.face - g.yaw); g.yaw += cl(d, -4.2 * dt, 4.2 * dt) * sm(0.02, 0.5, Math.abs(d)); d = 0; }
      g.wsp = want; g.sp += cl(want - g.sp, -(down || 26) * dt, (up || 20) * dt); g.leanT = cl(-d * 0.30, -0.17, 0.17) * cl(g.sp / RUN, 0, 1.2);
    }
    function vertical(g, dt) {
      var r; if (!g.air) {
        r = W.ground(g.x, g.z, g.y, FOOT, STEP); if (r.y >= g.y - 0.30) { var dy = r.y - g.y; if (Math.abs(dy) > 0.012 && !(r.ref && r.ref.b)) g.sy = cl(g.sy - dy, -0.4, 0.4); g.y = r.y; g.ref = r.ref; if (r.ref && r.ref.b) r.ref.on = 1; return; }
        g.air = 1; g.vy = 0; g.v0 = 1; g.jn = 1; g.coy = 0.13; g.ref = null; g.grav = 1; if (g.st === 'loco' || g.st === 'land' || g.st === 'act' || g.st === 'guard') { g.st = 'air'; g.sT = 0; g.play('jump', { from: 0.80, fade: 0.16, rate: 0 }); } return;
      }
      g.coy = Math.max(0, g.coy - dt); g.vy = Math.max(-14, g.vy - G * g.grav * dt); var y1 = g.y + g.vy * dt;
      if (g.vy > 0) { var c = W.ceil(g.x, g.z, g.y, TALL, RAD * 0.8); if (y1 + TALL > c) { y1 = Math.max(g.y, c - TALL); g.vy = 0; } } else { r = W.ground(g.x, g.z, g.y, FOOT, STEP); if (y1 <= r.y) return landed(g, r); } g.y = y1;   // 箱のふちより少し下（STEP 以内）なら、上に乗る
    }
    function landed(g, r) {
      var v = -g.vy; if (r.y - g.y > 0.03) g.sy = cl(g.sy - (r.y - g.y), -0.4, 0.4); g.y = r.y; g.ref = r.ref; if (r.ref && r.ref.b) r.ref.on = 1; g.vy = 0; g.air = 0; g.jn = g.an = g.ad = 0; g.coy = 0; g.grav = 1; if (g.st === 'dash') return;
      if (g.st === 'airtech') { g.play('airtech', { from: Math.max(g.t, TK[g.id].airtech.land - 0.01), fade: 0.07, rate: 1.15 }); g.hi = 9; fx(g, 'dust', { s: 1.2 }); snd('land', 1, g); return; }
      if (v > 10.6 && g.st === 'air') { g.st = 'land'; g.sT = 0; g.lock = 0.46; g.sp = 0; g.play('land', { from: 0.335, fade: 0.05, rate: 1.35 }); fx(g, 'dust', { s: 1.9 }); fx(g, 'ring', { r: 0.9 }); snd('landL', 1, g); if (g === P.lead) P.shake = Math.max(P.shake, 0.7); return; }
      fx(g, 'dust', { s: 0.55 + v * 0.04 }); fx(g, 'step', { s: 1.7 }); snd('land', 0.55 + v * 0.03, g); if (g.wsp > 0.5) { g.st = 'loco'; g.sT = 0; g.play(g.wsp > 1.9 ? 'run' : 'walk', { fade: 0.12 }); } else { g.st = 'land'; g.sT = 0; g.lock = 0; g.sp *= 0.3; g.play('jump', { from: 1.07, fade: 0.05, rate: 1.35 }); }
    }

    // ================= 始める =================
    function loco(g, fight) { g.st = 'loco'; g.sT = 0; g.lock = 0; if (fight) g.fight = fight; }
    function jump(g, n) { used(g, 'jump'); g.ref = null; g.air = 1; g.jn = n + 1; g.coy = 0; g.vy = g.v0 = n ? JV2 : JV; g.grav = 1; g.st = 'air'; g.sT = 0; g.play('jump', { from: n ? 0.48 : 0.40, fade: n ? 0.09 : 0.07, rate: 0 }); if (n) { g.spin = TAU * (g.id === 'aoi' ? -1 : 1); fx(g, 'jet', { p: [g.x, g.y + 0.03, g.z], g: g.y - 9 }); snd('jump2', 1, g); } else { fx(g, 'dust', { s: 0.8 }); fx(g, 'step', { s: 1.5 }); snd('jump', 1, g); } }
    function dash(g, I) { used(g, 'dash'); if (mag(I) > 0.1) g.yaw = Math.atan2(I.mx, I.mz); g.st = 'dash'; g.sT = 0; g.lk = 0; if (g.air) { g.ad = 1; g.vy = 0; g.grav = 0; g.play('dash', { from: 0.46, fade: 0.06 }); } else g.play('dash', { from: 0.30, fade: 0.06 }); snd('dash', 1, g); if (!g.air) fx(g, 'dust', { s: 1.1 }); }
    function slide(g) { used(g, 'guard'); g.st = 'slide'; g.sT = 0; g.play('slide', { from: 0.14, fade: 0.09, rate: 1.15 }); snd('slide', 1, g); }
    function guard(g) { used(g, 'guard'); g.st = 'guard'; g.sT = 0; g.rel = 0; g.sp = 0; var L = aim(g, 4, null); if (L && g === P.lead) g.aimY = Math.atan2(L.x - g.x, L.z - g.z); else g.aimY = null; g.play('guard', { from: 0.04, fade: 0.10, rate: 1.7 }); snd('guard', 1, g); }
    function aim(g, range, I, skip) {
      var y = I && mag(I) > 0.1 ? Math.atan2(I.mx, I.mz) : g.yaw, best = null, bs = 99; W.dolls.forEach(function (d) { var dx = d.x - g.x, dz = d.z - g.z, l = Math.hypot(dx, dz) - d.r, a = Math.abs(ang(Math.atan2(dx, dz) - y)), dy = d.y + d.h * 0.5 - (g.y + 0.75); if (l > range || Math.abs(dy) > (g.air ? 2.2 : 1.35)) return; var s = l + a * 1.15 + (d === skip ? 1.4 : 0); if (a > 2.1 && l > 0.9) return; if (s < bs) { bs = s; best = d; } }); return best;
    }
    function tech(g, n, I) { used(g, 'atk'); var id = 'tech' + n, q = TK[g.id][id]; g.st = 'tech'; g.sT = 0; g.tn = n; g.q = 0; g.hi = 0; g.sp = 0; g.tgt = aim(g, 3.6, I); g.play(id, { from: q.a, fade: 0.10, rate: q.r[0] }); }
    function airtech(g, I) { used(g, 'atk'); var q = TK[g.id].airtech; g.st = 'airtech'; g.sT = 0; g.hi = 0; g.an++; g.vy = Math.max(g.vy, g.an > 1 ? 1.6 : 3.0); g.tgt = aim(g, 2.8, I); g.sw = 0; g.play('airtech', { from: q.a, fade: 0.08, rate: q.r[0] }); }
    function act(g, id, o) { used(g, 'awake'); used(g, 'emo'); o = o || {}; g.st = 'act'; g.sT = 0; g.sp = 0; g.lock = o.lock === undefined ? 0.25 : o.lock; g.once = 0; g.play(id, { from: o.from || 0, fade: o.fade || 0.20, rate: o.rate || 1 });
      // しぐさは、カメラの方を向いて見せる。相棒は、先頭とカメラのあいだを向く
      var y = P.camYaw, l = P.lead, w = id === 'awake' || id === 'gem' ? 0.5 : 0.14; g.fc = id === 'recover' ? null : g === l ? y + cl(ang(g.yaw - y), -w, w) : y + cl(ang(Math.atan2(l.x - g.x, l.z - g.z) - y), -0.62, 0.62); }
    function awake(g) { act(g, 'awake', { from: 0.18, rate: 1.2, lock: 1.5 }); snd('charge', g === P.lead ? 1 : 0.5, g); if (g === P.lead) P.react = { t: 0.18, id: 'awake' }; }
    function common(g, I, c) {
      if (c.j && I.jump) { jump(g, 0); return 1; } if (c.d && I.dash) { dash(g, I); return 1; } if (c.a && I.atk) { tech(g, 1, I); return 1; } if (c.g && I.guardP) { if (g.sp > 2.3) slide(g); else guard(g); return 1; } if (c.k && I.awake) { awake(g); return 1; }
      if (c.e && I.emote) { var id = I.emote; act(g, id, { fade: 0.22, lock: id === 'down' ? 1.4 : 0.3 }); if (id === 'summon') snd('summon', 1, g); else if (id === 'hit' || id === 'down') snd('hurt', 1, g); else snd('emote', 0.8, g); if (g === P.lead) P.react = { t: 0.35, id: REACT[id] }; return 1; } return 0;
    }

    // ================= 当てる =================
    function strike(g, q, pow, all) {
      var n = 0, fy = Math.sin(g.yaw), fz = Math.cos(g.yaw); W.dolls.forEach(function (d) {
        var dx = d.x - g.x, dz = d.z - g.z, l = Math.hypot(dx, dz), a = Math.abs(ang(Math.atan2(dx, dz) - g.yaw)), dy = d.y + d.h * 0.55 - (g.y + 0.80); if (l - d.r > q.reach || Math.abs(dy) > 1.25 || (a > q.arc && l > 0.55)) return; var ux = l > 0.05 ? dx / l : fy, uz = l > 0.05 ? dz / l : fz, p = pow * q.pow * (g.awk > 0 ? 1.45 : 1); knock(g, d, ux, uz, p); n++;
      }); if (n && g === P.lead && !all) { P.stop = Math.max(P.stop, P.calm ? 0 : 0.035 + 0.035 * Math.min(1.6, q.pow * pow)); } return n;
    }
    function knock(g, d, ux, uz, p) {
      d.vx += ux * 6.2 * p; d.vz += uz * 6.2 * p; d.vs += (Math.random() < 0.5 ? -1 : 1) * 7 * p; d.hit = 0.13; d.n++; var c = [d.x - ux * d.r * 0.7, d.y + d.h * (d.air ? 0.5 : 0.62), d.z - uz * d.r * 0.7]; fx(g, 'smash', { p: c, d: [ux, 0.25, uz], s: cl(0.55 + 0.42 * p, 0.6, 1.5), g: d.air ? d.y - 1.75 : d.y }); snd(p > 1.3 ? 'hitL' : 'hit', cl(0.6 + 0.3 * p, 0.6, 1.2), d); P.hits++; P.hitT = 2.4; P.best = Math.max(P.best, P.hits); if (g === P.lead) P.shake = Math.max(P.shake, 0.22 * p);
    }

    // ================= それぞれの動き =================
    var S = {
      loco: function (g, I, dt) {
        if (common(g, I, ALL)) return; steer(g, I, dt, 13); var v = g.sp, m = g.m.id, id = (g.wsp > 1.9 ? v > 0.6 : v > 2.2) ? 'run' : v > 0.22 ? 'walk' : g.fight > 0 ? 'stance' : 'idle', r = id === 'run' ? Math.max(0.80, v / 2.8) : id === 'walk' ? cl(v / 1.0, 0.7, 1.7) : 1;
        if (m !== id) { var c = (m === 'walk' || m === 'run') && (id === 'walk' || id === 'run'); g.play(id, { from: c ? g.t / g.m.dur * g.by[id].dur : 0, fade: id === 'idle' || id === 'stance' ? 0.24 : 0.14 }); g.ft = 0; } g.rate = r;
        if (id === 'run' || id === 'walk') { var u = g.t / g.m.dur, h = u < 0.5 ? 0 : 1; if (h !== g.fh) { g.fh = h; var s = h ? 1 : -1, w = id === 'run'; fx(g, 'step', { p: [g.x + Math.cos(g.yaw) * 0.07 * s, g.y, g.z - Math.sin(g.yaw) * 0.07 * s], s: w ? 1 : 0.6 }); snd('step', w ? 0.75 : 0.35, g); } }
        ahead(g, v, dt);
      },
      air: function (g, I, dt) {
        if (I.jump && (g.coy > 0 ? 0 : g.jn) < 2) return jump(g, g.coy > 0 ? 0 : g.jn); if (I.atk && g.an < 2) return airtech(g, I); if (I.dash && !g.ad) return dash(g, I);
        steer(g, I, dt, 7.5, 12, 5); g.grav = g.vy > 1.5 && !I.jumpHold && g.sT > 0.06 ? 2.1 : 1; var u = g.vy > 0 ? lerp(0.46, 0.73, 1 - cl(g.vy / g.v0, 0, 1)) : lerp(0.73, 1.0, cl(-g.vy / 7.5, 0, 1)); g.t += (u - g.t) * (1 - Math.exp(-dt * 20)); g.rate = 0; ahead(g, g.sp, dt);
      },
      land: function (g, I, dt) { g.lock -= dt; if (g.lock <= 0) { if (common(g, I, ALL)) return; if (mag(I) > 0.1) { loco(g); return S.loco(g, I, dt); } } g.sp *= Math.exp(-dt * 9); g.wsp = 0; ahead(g, g.sp, dt); if (g.t >= (g.m.id === 'jump' ? 1.85 : 1.9)) loco(g); },
      dash: function (g, I, dt) {
        var T = 0.30, m = mag(I), k = sm(0.13, T, g.sT); g.wsp = m > 0.1 ? RUN : 0; g.sp = lerp(9.6 * (g.awk > 0 ? 1.15 : 1), m > 0.1 ? RUN : g.air ? 2.4 : 2.0, k); if (g.sT > T) g.sp *= m > 0.1 ? 1 : Math.exp(-(g.sT - T) * 9); g.rate = g.t < 0.72 ? 1.4 : m > 0.1 && g.sT < T ? 0.4 : 1.15;
        if (g.sT < T) { g.lk -= dt; while (g.lk <= 0) { g.lk += 0.016; var a = Math.random() * TAU, r = 0.12 + 0.30 * Math.random(), c = Math.cos(g.yaw), s = Math.sin(g.yaw); fx(g, 'lane', { p: [g.x + c * Math.cos(a) * r, g.y + 0.72 + Math.sin(a) * r * 1.9, g.z - s * Math.cos(a) * r], d: [s, 0, c], s: 0.7 + 0.6 * Math.random() }); } }
        if (g.sT > 0.07 && I.jump && (g.air ? g.jn : 0) < 2) { g.sp = Math.min(g.sp, 6.4); return jump(g, g.air ? g.jn : 0); } if (g.sT > 0.09 && I.atk) return g.air ? (g.an < 2 ? airtech(g, I) : 0) : tech(g, 1, I); if (g.sT > 0.12 && I.guardP && !g.air) return slide(g);
        ahead(g, g.sp, dt); if (g.sT >= T) { g.grav = 1; if (g.air) { g.st = 'air'; g.sT = 0.2; g.v0 = 1; g.play('jump', { from: 0.80, fade: 0.14, rate: 0 }); return; } if (m > 0.1) { loco(g); g.play('run', { fade: 0.14 }); return; } if (common(g, I, ALL)) return; if (g.t > 1.35) loco(g); }
      },
      slide: function (g, I, dt) {
        g.sp = lerp(6.2, 1.6, sm(0.18, 0.72, g.sT)) * (1 - sm(0.72, 1.0, g.sT) * (mag(I) > 0.1 ? 0.2 : 1)); g.wsp = 0; if (mag(I) > 0.1) { var d = ang(Math.atan2(I.mx, I.mz) - g.yaw); g.yaw += cl(d, -2.2 * dt, 2.2 * dt); g.wsp = RUN; } ahead(g, g.sp, dt); var free = W.ceil(g.x, g.z, g.y, TALL, RAD) >= g.y + TALL;
        if (!free) { g.sp = Math.max(g.sp, 1.4); g.t = Math.min(g.t, 0.80); g.sT = Math.min(g.sT, 0.70); return; } if (g.t > 0.42 && I.jump) return jump(g, 0); if (g.t > 0.55 && I.atk) return tech(g, 1, I); if (g.t > 0.98) { if (common(g, I, ALL)) return; if (mag(I) > 0.1) { loco(g); g.sp = Math.max(g.sp, 1.8); g.play('run', { fade: 0.2 }); return; } } if (g.t > 1.55) loco(g);
      },
      guard: function (g, I, dt) {
        g.wsp = 0; if (mag(I) > 0.2) g.aimY = Math.atan2(I.mx, I.mz); if (g.aimY !== null) { var d = ang(g.aimY - g.yaw); g.yaw += cl(d, -9 * dt, 9 * dt); } var H = g.id === 'aoi' ? 0.60 : 0.64;
        if (!g.rel) { if (g.t >= H) { g.rate = 0; g.t = H + 0.022 * (1 + Math.sin(P.t * 4.2)); } if (!I.guard && g.sT > 0.34) { g.rel = 1; g.play('guard', { from: 1.40, fade: 0.12, rate: 1.2 }); } if (g.sT > 0.15 && common(g, I, { j: 1, d: 1, a: 1 })) return; } else { if (common(g, I, ALL)) return; if (mag(I) > 0.1 && g.sT > 0.4) return loco(g); if (g.t > 2.0) loco(g, 2); }
      },
      tech: function (g, I, dt) {
        var q = TK[g.id]['tech' + g.tn], c = g.m.cuts, a = c[0][0], b = c[c.length - 1][1], hu = g.awk > 0 ? 1.22 : 1, d; g.wsp = 0; if (I.atk && g.sT > 0.07) { g.q = 1; used(g, 'atk'); } g.rate = (g.t < a - 0.02 ? q.r[0] : g.t < b ? q.r[1] : q.r[2]) * hu;
        if (g.t < a + 0.02) { var y = g.tgt ? Math.atan2(g.tgt.x - g.x, g.tgt.z - g.z) : mag(I) > 0.2 ? Math.atan2(I.mx, I.mz) : null; if (y !== null) { d = ang(y - g.yaw); g.yaw += cl(d, -13 * dt, 13 * dt); } if (g.tgt) { var l = Math.hypot(g.tgt.x - g.x, g.tgt.z - g.z) - g.tgt.r, w = l - q.near; if (w > 0.03) move(g, (g.tgt.x - g.x) / (l + g.tgt.r) * Math.min(w, Math.min(8.5, w / Math.max(0.05, (a - g.t) / g.rate) * 1.1) * dt), (g.tgt.z - g.z) / (l + g.tgt.r) * Math.min(w, Math.min(8.5, w / Math.max(0.05, (a - g.t) / g.rate) * 1.1) * dt), true); } if (I.dash && g.sT < 0.12) return dash(g, I); }
        if (g.t > b + 0.05) { if (g.q) return tech(g, g.tn % 3 + 1, I); if (common(g, I, FAST)) return; if (g.t > b + 0.24) { if (I.awake || I.emote) { if (common(g, I, ALL)) return; } if (mag(I) > 0.1) { loco(g, 2.5); return S.loco(g, I, dt); } } if (g.t >= g.m.dur - 0.03) loco(g, 3); }
      },
      airtech: function (g, I, dt) {
        var q = TK[g.id].airtech; g.wsp = 0; if (g.air) { if (g.tgt && g.t < 0.8) { var d = ang(Math.atan2(g.tgt.x - g.x, g.tgt.z - g.z) - g.yaw), l = Math.hypot(g.tgt.x - g.x, g.tgt.z - g.z) - g.tgt.r - 0.75; g.yaw += cl(d, -9 * dt, 9 * dt); if (l > 0) move(g, Math.sin(g.yaw) * Math.min(l, 4.5 * dt), Math.cos(g.yaw) * Math.min(l, 4.5 * dt)); } else steer(g, I, dt, 3, 6, 4); g.grav = g.t < 1.0 ? 0.42 : 1.15; g.rate = g.t < 1.02 ? (g.t < 0.58 ? q.r[0] : q.r[1]) : 0; ahead(g, g.sp * 0.8, dt); if (g.t > 0.95 && I.dash && !g.ad) return dash(g, I); if (g.t > 0.95 && I.atk && g.an < 2) return airtech(g, I); return; }
        g.sp = 0; g.rate = 1.2; if (I.atk && g.t > q.land + 0.06) return tech(g, 1, I); if (g.t > q.land + 0.12) { if (common(g, I, ALL)) return; if (g.t > q.land + 0.26 && mag(I) > 0.1) { loco(g, 2); return S.loco(g, I, dt); } if (g.t >= g.m.dur - 0.03) loco(g, 3); }
      },
      act: function (g, I, dt) {
        if (g.fc !== null && g.sT < 0.75) { var fd = ang(g.fc - g.yaw); g.yaw += cl(fd, -9 * dt, 9 * dt); }
        g.wsp = 0; g.lock -= dt; var id = g.m.id, any = mag(I) > 0.1 || I.jump || I.atk || I.dash || I.guardP || I.awake || I.emote; if (id === 'awake' && !g.once && g.t >= 1.62) { g.once = 1; g.awk = 24; snd('burst', 1, g); if (g === P.lead) P.shake = Math.max(P.shake, 0.9); W.dolls.forEach(function (d) { var dx = d.x - g.x, dz = d.z - g.z, l = Math.hypot(dx, dz); if (l < 3.6 && Math.abs(d.y - g.y) < 2) knock(g, d, dx / l, dz / l, 0.9); }); }
        if (id === 'gem' && !g.once && g.t > 0.4) { g.once = 1; snd('gemL', 1, g); }
        if (id === 'down') { if (g.lock <= 0 && g.t >= g.m.dur - 0.05 && (any || g.sT > 7)) { act(g, 'recover', { from: 0.25, rate: 1.5, lock: 0.95 }); snd('emote', 0.7, g); } return; } if (g.lock <= 0) { if (common(g, I, ALL)) return; if (mag(I) > 0.1) { loco(g); return S.loco(g, I, dt); } } if (g.t >= g.m.dur - 0.02) loco(g, id === 'summon' || id === 'awake' || id === 'hit' ? 2.6 : 0);
      },
      link: function () { }
    };

    // ================= 1 人ぶんを進める =================
    function ctrl(g, I, dt) {
      if (g.ref && g.ref.b && !g.air) { g.x += g.ref.dx; g.z += g.ref.dz; g.y += g.ref.dy; var r = W.push(g.x, g.z, g.y, TALL, RAD, STEP, false); g.x = r[0]; g.z = r[1]; } g.sT += dt; g.fight = Math.max(0, g.fight - dt); g.awk = Math.max(0, g.awk - dt); g.leanT = 0; g.mv = 0; var was = g.st; S[g.st](g, I, dt);
      var d = g.tick(dt); if ((d[0] || d[1]) && g.st !== 'link') { var c = Math.cos(g.yaw), s = Math.sin(g.yaw); move(g, d[0] * c + d[1] * s, -d[0] * s + d[1] * c, true); }
      if (g.st === 'tech' || g.st === 'airtech') { var q = TK[g.id][g.st === 'tech' ? 'tech' + g.tn : 'airtech'], C = g.m.cuts; if (g.st === 'airtech' && g.air) { [0.68, 0.86, 1.0].forEach(function (t, i) { if (g.hi === i && g.t >= t) { g.hi++; if (!i) snd('swing', 1, g); strike(g, q, i === 2 ? 1 : 0.62); } }); } else if (g.st === 'tech') { if (g.sw !== g.hi && g.hi < C.length && g.t >= C[g.hi][0] - 0.02) { g.sw = g.hi; snd('swing', 0.8 + 0.2 * q.pow, g); } while (g.hi < C.length && g.t >= lerp(C[g.hi][0], C[g.hi][1], 0.42)) { g.hi++; g.sw = -1; strike(g, q, 1); } } }
      if (g.st !== 'link') vertical(g, dt); g.spin *= 1; if (g.spin) { var k = g.spin > 0 ? 1 : -1, v = Math.max(1.5, Math.abs(g.spin) * 6.5) * dt; g.spin = Math.abs(g.spin) <= v ? 0 : g.spin - k * v; } g.sy *= Math.exp(-dt * 14); if (Math.abs(g.sy) < 0.001) g.sy = 0; g.lean += (g.leanT - g.lean) * (1 - Math.exp(-dt * 9)); var pt = g.st === 'loco' ? cl((g.wsp - g.sp) * 0.035, -0.09, 0.10) : 0; g.pit += (pt - g.pit) * (1 - Math.exp(-dt * 8));
    }

    // ================= 相棒 =================
    function slot(L, y) {                                             // 相棒の立つ所：画面の左右、少し前。せまい所では、ほかの場所をさがす
      var c = P.camYaw, rx = Math.cos(c), rz = -Math.sin(c), fx2 = -Math.sin(c), fz = -Math.cos(c), s = P.mate.id === 'aoi' ? 1 : -1, C = [[1.12 * s, 0.10], [1.0 * s, 0.6], [0.72 * s, -0.05], [-1.12 * s, 0.10], [0.2 * s, 1.05], [0.62 * s, 0.35], [-0.72 * s, 0.1], [0, 0.66], [0, -0.66]];
      for (var i = 0; i < C.length; i++) { var x = L.x + rx * C[i][0] + fx2 * C[i][1], z = L.z + rz * C[i][0] + fz * C[i][1], q = W.push(x, z, y, TALL, RAD, STEP, true); if (Math.hypot(q[0] - x, q[1] - z) > 0.30) continue; var h = W.ground(q[0], q[1], y, FOOT, STEP); if (Math.abs(h.y - y) < 0.4 && W.ceil(q[0], q[1], h.y, TALL, RAD) > h.y + TALL) return [q[0], q[1], h.y]; } return null;
    }
    P.slot = slot;
    function warp(g, x, y, z, yaw) { fx(g, 'warp', {}); g.x = x; g.y = y; g.z = z; if (yaw !== undefined) g.yaw = yaw; g.vy = 0; g.air = 0; g.sp = 0; g.jn = g.an = g.ad = 0; g.grav = 1; g.ref = null; g.sy = 0; g.spin = 0; loco(g); g.play('idle', { fade: 0 }); g.hot = 0.8; fx(g, 'warp', {}); snd('warp', 1, g); }
    P.warp = warp;
    function think(g, L, dt) {
      var I = PB.blank(), busy = g.st === 'act' || g.st === 'link'; ai.cd -= dt; ai.cool -= dt; if (!L.air) P.safe = [L.x, L.y, L.z]; var y = P.safe ? P.safe[1] : L.y, s = L.air && ai.s ? ai.s : slot(L, y); if (s) ai.s = s; else s = null;
      if (P.react && (P.react.t -= dt) <= 0) { if ((g.st === 'loco' || g.st === 'land') && !g.air) { if (P.react.id === 'awake') I.awake = true; else I.emote = P.react.id; } P.react = null; }
      // いっしょにたたかう
      if (L.st === 'tech' || L.st === 'airtech') P.fightT = 1.5; P.fightT = Math.max(0, P.fightT - dt); if (P.fightT > 0 && !ai.tgt && ai.cool <= 0) { var b = null, bs = 99; W.dolls.forEach(function (d) { var l = Math.hypot(d.x - L.x, d.z - L.z), k = Math.hypot(d.x - g.x, d.z - g.z); if (l > 5.2 || k > 6.5 || Math.abs(d.by - g.y) > 2.2 || (d.air && g.y > 1)) return; var v = k + (d === L.tgt ? 1.1 : 0) + (d.air ? 1.0 : 0); if (v < bs) { bs = v; b = d; } }); ai.tgt = b; ai.tt = 0; ai.sd = 0; ai.blk = 0; }
      if (ai.tgt) { ai.tt += dt; if ((P.fightT <= 0 && g.st === 'loco') || ai.tt > 6 || Math.hypot(ai.tgt.x - L.x, ai.tgt.z - L.z) > 7) { ai.tgt = null; ai.cool = 0.5; } }
      if (ai.tgt && !busy) {
        var t = ai.tgt, dx = t.x - g.x, dz = t.z - g.z, l2 = Math.hypot(dx, dz), near = l2 - t.r < (t.air ? 0.9 : 1.7);
        // 先頭と同じかかしなら、横へ回りこんでから技を出す（先頭とカメラのあいだに立たない）
        if (!t.air && g.st === 'loco' && ai.tt < 2.4 && Math.hypot(L.x - t.x, L.z - t.z) < 3.4) { var aL = Math.atan2(L.x - t.x, L.z - t.z), df = ang(Math.atan2(-dx, -dz) - aL); if (!ai.sd) ai.sd = Math.abs(df) > 0.25 ? (df < 0 ? -1 : 1) : (Math.sin(P.camYaw - aL) < 0 ? 1 : -1); if (df * ai.sd < 1.45 && l2 < t.r + 3.2) { var q = cl((l2 - t.r - 1.35) * 1.2, -1, 1), ox = -dx / l2, oz = -dz / l2, wx = oz * ai.sd - ox * q, wz = -ox * ai.sd - oz * q, wl = Math.hypot(wx, wz) || 1; I.mx = wx / wl; I.mz = wz / wl; ai.stuck = 0; ai.far = 0; return I; } }
        if (g.st === 'loco') { if (!near) { I.mx = dx / l2; I.mz = dz / l2; } else if (t.air) { if (ai.cd <= 0) { I.jump = true; I.jumpHold = true; ai.cd = 1.4; } } else I.atk = true; } else if (g.st === 'tech') { if (l2 - t.r < 2.2 && P.fightT > 0.2 && g.t > g.m.cuts[0][0]) I.atk = true; } else if (g.st === 'air') { I.jumpHold = true; if (t.air && g.vy < 3.2 && l2 - t.r < 1.7 && g.an < 1) I.atk = true; } ai.stuck = 0; if (!near && g.st === 'loco' && g.wsp > 0.5 && g.mv < 0.8) { ai.blk = (ai.blk || 0) + dt; if (ai.blk > 0.14 && ai.cd <= 0) { I.jump = true; ai.cd = 0.8; } } else if (near) ai.blk = 0; if (g.air && !t.air && ai.blk > 0) { I.mx = dx / l2; I.mz = dz / l2; I.jumpHold = true; if (g.vy < 1.2 && g.jn < 2) I.jump = true; } if (ai.blk > 0.75 || Math.hypot(L.x - g.x, L.z - g.z) > 9) { ai.tgt = null; ai.blk = 0; ai.cool = 2.6; ai.far = 0.8; } return I;
      }
      if (!s) { I.face = Math.atan2(L.x - g.x, L.z - g.z); ai.go = 0; if (Math.hypot(L.x - g.x, L.z - g.z) > 9 || L.y - g.y > 3) ai.far = 0; return I; }
      var ex = s[0] - g.x, ez = s[1] - g.z, d = Math.hypot(ex, ez), dy = s[2] - g.y, moving = L.sp > 1.6; ai.go = d > (ai.go ? 0.16 : moving ? 0.35 : 0.62) ? 1 : 0; if (busy && g.lock > -0.4) ai.go = 0;
      if (ai.go) { var k = d > 1.25 || moving ? 1 : 0.5; if (moving && d < 0.9) k = cl(0.62 + d * 0.4, 0.62, 1); I.mx = ex / d * k; I.mz = ez / d * k; if (g.st === 'loco' && g.wsp > 0.5 && g.mv < g.sp * 0.45) ai.stuck += dt; else ai.stuck = Math.max(0, ai.stuck - dt * 2); if (d > 5 && g.st === 'loco' && ai.cd <= 0 && Math.abs(dy) < 0.4 && g.sp > 3) { I.dash = true; ai.cd = 1.2; } } else { ai.stuck = 0; I.face = L.st === 'act' ? Math.atan2(L.x - g.x, L.z - g.z) : L.yaw; }
      if (!g.air && ai.cd <= 0 && ai.go && (ai.stuck > 0.16 || (dy > 0.45 && d < 2.4))) { I.jump = true; ai.cd = 0.85; } if (g.air) { I.jumpHold = true; if (g.vy < 1.2 && g.jn < 2 && (dy > -0.15 && (dy > 0.1 || W.ground(g.x + ex / (d || 1) * 0.5, g.z + ez / (d || 1) * 0.5, g.y + 1.6, FOOT, 0).y > g.y + 0.1))) I.jump = true; }
      if (!L.air && (d > 7.5 || Math.abs(dy) > 1.0)) ai.far += dt; else ai.far = 0; if (ai.stuck > 1.3 || ai.far > 1.15 || d > 13) { ai.stuck = ai.far = 0; warp(g, s[0], s[2], s[1], L.yaw); return PB.blank(); }
      return I;
    }

    // ================= 入れかわる・紅蒼交錯 =================
    P.swap = function () { if (P.link) return; var a = P.lead; P.lead = P.mate; P.mate = a; ai.tgt = null; ai.s = null; ai.go = 0; ai.stuck = ai.far = 0; ai.cool = 0.4; P.react = null; P.lead.hot = 0.55; fx(P.lead, 'pick', { p: [P.lead.x, P.lead.y + 0.8, P.lead.z], s: 1.1 }); snd('swap', 1, P.lead); note(P.lead, 'swap'); };
    function line(a, b, y) { for (var i = 0; i <= 14; i++) { var x = lerp(a[0], b[0], i / 14), z = lerp(a[1], b[1], i / 14), h = W.ground(x, z, y, FOOT, STEP), q = W.push(x, z, y, TALL, RAD, STEP, false); if (Math.abs(h.y - y) > 0.3 || Math.hypot(q[0] - x, q[1] - z) > 0.03) return false; } return true; }
    P.cross = function () {
      var L = P.lead, i, k; if (P.link || L.air || L.st === 'act' && L.lock > 0) return false; if (P.linkCd > 0) return false; var base = P.camYaw + PI, T = [0, 0.4, -0.4, 0.8, -0.8, 1.3, -1.3, 1.9, -1.9, 2.5, -2.5, PI];
      for (k = 1; k > 0.5; k -= 0.35) for (i = 0; i < T.length; i++) { var y = base + T[i], f = [Math.sin(y), Math.cos(y)], r = [-f[1], f[0]], c = [L.x + f[0] * 2.5 * k, L.z + f[1] * 2.5 * k], pt = function (a, b) { return [c[0] + f[0] * a * k + r[0] * b * k, c[1] + f[1] * a * k + r[1] * b * k]; }, A = [pt(-2.1, -1.9), pt(-2.1, 1.9)], E = [pt(2.0, 1.8), pt(2.0, -1.8)]; if (line(A[0], E[0], L.y) && line(A[1], E[1], L.y)) { start(c, y, A, E, L.y, k); return true; } }
      hook.say('ここは せまくて、紅蒼交錯が 出せない。広い所で もう一度'); return false;
    };
    function start(c, y, A, E, h, k) {
      P.link = { t: 0, c: c, yaw: y, A: A, E: E, y: h, k: k, n: 0 }; P.all.forEach(function (g, i) { fx(g, 'warp', {}); g.x = A[i][0]; g.z = A[i][1]; g.y = h; g.air = 0; g.vy = 0; g.sp = 0; g.jn = g.an = g.ad = 0; g.ref = null; g.spin = 0; g.sy = 0; g.st = 'link'; g.sT = 0; g.lock = 0; g.yaw = Math.atan2(E[i][0] - A[i][0], E[i][1] - A[i][1]); g.play('tech1', { from: 0.02, fade: 0, rate: 0 }); g.hot = 0.8; fx(g, 'warp', {}); fx(g, 'burst', {}); }); ai.tgt = null; P.react = null; snd('charge', 1); snd('warp', 1);
    }
    var C0 = 0.66, C1 = 0.86;
    function linkStep(dt) {
      var q = P.link, t0 = q.t; q.t += dt; var t = q.t; P.all.forEach(function (g, i) {
        var c = g.m.cuts[0]; if (g.m.id === 'tech1') { var a = t < C0 ? lerp(0.05, c[0] - 0.02, sm(0, C0, t)) : t < C1 ? lerp(c[0] - 0.02, c[1], (t - C0) / (C1 - C0)) : c[1] + (t - C1) * 1.0; g.rate = dt > 0 ? (a - g.t) / dt : 0; } var u = cl((t - C0) / (C1 - C0), 0, 1), e = u * u * (3 - 2 * u); g.x = lerp(q.A[i][0], q.E[i][0], e); g.z = lerp(q.A[i][1], q.E[i][1], e);
        if (t >= C0 && t < C1) for (var j = 0; j < 3; j++) { var w = Math.random() * TAU, r = 0.1 + 0.35 * Math.random(), cy = Math.cos(g.yaw), sy = Math.sin(g.yaw); fx(g, 'lane', { p: [g.x + cy * Math.cos(w) * r, g.y + 0.75 + Math.sin(w) * r * 2, g.z - sy * Math.cos(w) * r], d: [sy, 0, cy], s: 1.6 }); }
      });
      P.dim = 0.55 * sm(0, 0.3, t) * (1 - sm(C1, C1 + 0.5, t)); if (t0 < C0 && t >= C0) { snd('dash', 1.2); snd('swing', 1.2, P.all[0]); snd('swing', 1.2, P.all[1]); }
      if (q.n < 1 && t >= (C0 + C1) / 2) { q.n = 1; P.slow = P.calm ? 0.55 : 0.20; P.slowT = 0.62; P.flash = P.calm ? 0 : 0.55; P.shake = 1.3; snd('cross', 1.2); P.all.forEach(function (g) { fx(g, 'cross', { p: [q.c[0], q.y + 0.95, q.c[1]], d: [Math.sin(g.yaw), 0.05 * (g.id === 'aoi' ? 1 : -1), Math.cos(g.yaw)], s: 4.6 * q.k, g: q.y }); }); }
      if (q.n === 1 && t >= C1 + 0.10) { q.n = 2; snd('burst', 1.2); P.shake = 1.6; P.all.forEach(function (g) { fx(g, 'burst', { p: [q.c[0], q.y, q.c[1]], g: q.y }); fx(g, 'ring', { p: [q.c[0], q.y, q.c[1]], g: q.y, r: g.id === 'aoi' ? 3.2 : 2.5 }); }); W.dolls.forEach(function (d, i) { var dx = d.x - q.c[0], dz = d.z - q.c[1], l = Math.hypot(dx, dz) || 1; if (l < 6.5 && Math.abs(d.y - q.y) < 2.5) { knock(P.all[i % 2], d, dx / l, dz / l, 1.9); knock(P.all[(i + 1) % 2], d, dx / l, dz / l, 0.8); } }); }
      if (t > C1 + 1.25) { P.link = null; P.linkCd = 0.8; P.dim = 0; P.all.forEach(function (g) { loco(g, 4); }); }
    }
    P.idleMate = function () { return ai; };

    // ================= 1 コマ =================
    P.step = function (dt, I) {
      P.flash *= Math.exp(-dt * 11); P.shake *= Math.exp(-dt * 6); P.stop = Math.max(0, P.stop - dt); if (P.slowT > 0) { P.slowT -= dt; if (P.slowT <= 0) P.slow = 1; } if (P.stop > 0) dt *= 0.08; else dt *= P.slow; P.t += dt; P.linkCd = Math.max(0, P.linkCd - dt); P.hitT -= dt; if (P.hitT <= 0) P.hits = 0; W.step(dt); var L = P.lead, M = P.mate, J;
      if (P.link) { linkStep(dt); P.all.forEach(function (g) { ctrl(g, PB.blank(), dt); }); } else {
        ctrl(L, I, dt); J = think(M, L, dt); ctrl(M, J, dt); var dx = M.x - L.x, dz = M.z - L.z, d = Math.hypot(dx, dz); if (d < 0.46 && Math.abs(M.y - L.y) < 1.2 && M.st !== 'act') { if (d < 0.01) { dx = 1; d = 1; } var r = W.push(M.x + dx / d * (0.46 - d) * 0.5, M.z + dz / d * (0.46 - d) * 0.5, M.y, TALL, RAD, STEP, true); if (M.air || !low(r[0], r[1], M.y)) { M.x = r[0]; M.z = r[1]; } }
        // 結晶
        W.gems.forEach(function (q) { if (q.on < 0.6) return; for (var i = 0; i < 2; i++) { var g = P.all[i]; if (q.big && g !== L) continue; if (Math.hypot(q.x - g.x, q.z - g.z) < q.r * 0.75 + 0.15 && Math.abs(q.y - g.y - 0.75) < 0.95) { q.t = q.big ? 20 : 12; q.on = 0; P.gems += q.big ? 5 : 1; fx(q.big ? g.id : q.k > 0.5 ? 'aoi' : 'kurenai', 'pick', { p: [q.x, q.y, q.z], s: q.big ? 2 : 1 }); snd('gem', 1, q); hook.gem && hook.gem(q); if (q.big) L.big = 1; break; } } }); if (L.big && !L.air && (L.st === 'loco' || L.st === 'land')) { L.big = 0; act(L, 'gem', { from: 0.1, lock: 1.1, rate: 1.1 }); P.react = { t: 0.7, id: 'joy' }; }
        // ひとやすみ：しばらく動かないと、相棒が声をかけるように、よろこんで見せる
        if (L.st === 'loco' && L.sp < 0.1 && M.st === 'loco' && M.sp < 0.1 && P.fightT <= 0) { ai.idle += dt; if (ai.idle > ai.next) { ai.idle = 0; ai.next = 14 + Math.random() * 10; P.react = { t: 0, id: Math.random() < 0.6 ? 'joy' : 'shy' }; } } else ai.idle = 0;
      }
      // 顔の向き：止まっているときは、ときどき相手を見る
      P.all.forEach(function (g) { var o = g === L ? M : L, free = (g.st === 'loco' || g.st === 'land') && !P.link, a = ang(Math.atan2(o.x - g.x, o.z - g.z) - g.yaw), see = free && g.sp < 0.3 && Math.abs(a) < 2.2 && (o.st === 'act' || Math.sin(P.t * 0.42 + (g.id === 'aoi' ? 2.2 : 0)) > 0.35), y = see ? cl(a, -0.95, 0.95) : 0, x = see ? cl(Math.atan2(g.head[1] - o.head[1], 1), -0.4, 0.4) : 0; if (g.look2) { y = g.look2[0]; x = g.look2[1]; } var k = 1 - Math.exp(-dt * 5); g.ly += (y - g.ly) * k; g.lx += (x - g.lx) * k; g.hot *= Math.exp(-dt * 7); });
    };
    P.act = act; P.TK = TK; return P;
  };
})();

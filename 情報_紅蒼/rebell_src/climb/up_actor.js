// 人物の動きを当てる人：up_play.js の体の動き（P）を見て、3D モデルの動き・表情・光を選ぶ。旗の所では、相棒も出てならぶ
(function (G) {
  'use strict';
  var UP = G.UP, PI = Math.PI, TAU = PI * 2, cl = UP.cl, sm = UP.sm, ang = UP.ang, lerp = UP.lerp;
  var TTL = { step: 0.5, lane: 0.3, jet: 1.6, ring: 1.3, dust: 1.7, smash: 2.0, pick: 1.1, warp: 2.1, cross: 3.1, burst: 3.0 };

  // 線の乗り物の姿：この時刻で止める。bar = 線につかまる持ち手の高さ（足もとから。up_shape2.js の取っ手と同じ）
  UP.POSE = { hang: 0.84, skate: 0.46, bar: 1.47 };

  // 走りの足の速さ：この速さ（m/秒）で進むとき、rate 1 で足がすべらない。モデルの走りを替えたら、測り直す
  var FOOT = { kurenai: 3.4, aoi: 3.56 };

  // hook = { snd(名前, 大きさ, 場所, だれ) }
  UP.newActor = function (K, GS, FR, hook) {
    var A = { t: 0, who: 0, lead: GS.kurenai, mate: GS.aoi, mt: { on: 0, k: 0, x: 0, y: 0, z: 0, yaw: 0, act: null }, scene: null, lost: 0, calm: false, trail: true, still: 0 }, sd = 0, last = { y: 0, st: 'ground' };
    function fx(g, k, o) { o = Object.assign({ k: k, t: A.t, p: [g.x, g.y, g.z], g: g.y, sd: 3 + (sd = (sd + 1) % 89) }, o || {}); var L = FR[g.id].ev; if (L.length > 64) L.shift(); L.push(o); } A.fx = fx;
    function snd(n, v, g) { hook.snd(n, v === undefined ? 1 : v, g ? [g.x, g.y + 0.6, g.z] : null, g ? g.id : null); }
    function pose(g, id, o) { g.play(id, o); g.ft = -1; }
    function up(g) { return g.air ? cl(g.t, 0.46, 1) : 0.7; }
    A.at = function (g, x, y, z, yaw) { g.x = x; g.y = y; g.z = z; if (yaw !== undefined) g.yaw = yaw; g.sy = g.spin = g.lean = g.pit = 0; };
    // はじめから立たせる（やり直し・旗へもどる）
    A.put = function (P, warp) { A.who = P.who; A.lead = GS[UP.IDS[P.who]]; A.mate = GS[UP.IDS[P.who ^ 1]]; var g = A.lead; A.at(g, P.x, P.y, P.z, P.yaw); g.air = 0; g.arm = A.mate.arm = 0; g.face = 'auto'; A.lost = 0; pose(g, 'idle', { fade: 0 }); last.y = P.y; last.st = 'ground'; A.mt.on = 0; A.mt.k = 0; if (warp) { g.hot = 0.9; fx(g, 'warp'); snd('warp', 1, g); } };

    // ---- 起きたこと 1 つ ----
    A.on = function (e, P) {
      var g = A.lead, v; switch (e.k) {
        case 'jump': g.air = 1; if (e.n) { pose(g, 'jump', { from: 0.48, fade: 0.09, rate: 0 }); g.spin = TAU * (P.who ? -1 : 1); fx(g, 'jet', { p: [P.x, P.y + 0.03, P.z], g: P.y - 9 }); snd('jump2', 1, g); } else { pose(g, 'jump', { from: 0.40, fade: 0.07, rate: 0 }); fx(g, 'dust', { s: 0.7 }); fx(g, 'step', { s: 1.4 }); snd('jump', 1, g); } g.face = 'auto'; A.lost = 0; break;
        case 'leave': g.air = 1; pose(g, 'jump', { from: 0.80, fade: 0.16, rate: 0 }); break;
        case 'rise': g.air = 1; pose(g, 'win', { from: 0.06, fade: 0.05, rate: 1.9 }); g.spin = TAU; fx(g, 'jet', { p: [P.x, P.y + 0.05, P.z], g: P.y - 9 }); fx(g, 'burst', { p: [P.x, P.y, P.z] }); snd('rise', 1, g); break;
        case 'slide': g.air = 1; pose(g, 'dash', { from: 0.46, fade: 0.05 }); g.spin = 0; fx(g, 'jet', { p: [P.x, P.y + 0.5, P.z], g: P.y - 9 }); snd('slide', 1, g); break;
        case 'gdash': pose(g, 'dash', { from: 0.30, fade: 0.06 }); fx(g, 'dust', { s: 1.1 }); snd('dash', 1, g); break;
        case 'climb': g.air = 1; pose(g, 'jump', { from: 0.60, fade: 0.06, rate: 0 }); snd('climb', 1, g); break;
        case 'bounce': g.air = 1; pose(g, 'jump', { from: 0.47, fade: 0.06, rate: 0 }); g.spin = TAU * (P.who ? -1 : 1); fx(g, 'jet', { p: [P.x, P.y + 0.03, P.z], g: P.y - 9 }); fx(g, 'ring', { r: 1.0 }); snd('bounce', 1, g); break;
        case 'land':
          g.air = 0; v = e.v; g.sy = 0; if (e.d > UP.K.BIG || e.soft) { pose(g, 'land', { from: 0.335, fade: 0.05, rate: e.d > UP.K.LONG ? 0.85 : 1.35 }); fx(g, 'dust', { s: 1.9 }); fx(g, 'ring', { r: e.soft ? 1.8 : 0.9 }); g.hold = e.d > UP.K.LONG ? 1.5 : 0.36; snd(e.soft ? 'soft' : 'landL', 1, g); if (e.d > UP.K.LONG) { A.lost = 1; g.face = 'pain'; } }
          else { fx(g, 'dust', { s: 0.45 + v * 0.04 }); fx(g, 'step', { s: 1.5 }); if (P.m < 0.1) { pose(g, 'jump', { from: 1.07, fade: 0.05, rate: 1.35 }); g.hold = 0.24; } else { g.hold = 0; pose(g, 'run', { fade: 0.10 }); } } break;
        // 線につかまる・レールをすべる・風のトンネルにのる
        case 'ride': g.air = 1; g.spin = 0; g.hold = 0; g.face = 'laugh'; A.joy = 1.8; A.rk = e.r.k; if (e.r.k === 'zip') { pose(g, 'jump', { from: UP.POSE.hang, fade: 0.12, rate: 0 }); g.bar = UP.POSE.bar; } else if (e.r.k === 'rail') pose(g, 'land', { from: UP.POSE.skate, fade: 0.12, rate: 0 }); else pose(g, 'jump', { from: 0.73, fade: 0.14, rate: 0 }); break;
        case 'rideoff': g.air = 1; pose(g, 'jump', { from: 0.48, fade: 0.09, rate: 0 }); g.spin = TAU * (P.who ? -1 : 1); fx(g, 'jet', { p: [P.x, P.y + 0.03, P.z], g: P.y - 9 }); break;
        // 花火の筒：しゃがんで、どーん
        case 'load': g.air = 0; g.spin = 0; g.sy = 0; pose(g, 'land', { from: 0.335, fade: 0.07, rate: 0.10 }); g.face = 'surprise'; break;
        case 'shot': g.air = 1; pose(g, 'win', { from: 0.06, fade: 0.05, rate: 1.5 }); g.spin = TAU * 2; g.face = 'laugh'; A.joy = 1.6; fx(g, 'jet', { p: [P.x, P.y + 0.05, P.z], g: P.y - 9 }); fx(g, 'burst', { p: [P.x, P.y, P.z] }); break;
        case 'fall': g.face = 'surprise'; break;
        case 'catch': fx(g, 'warp', { p: [P.x, e.y, P.z], g: e.y }); break;
        case 'nice': g.face = 'laugh'; A.joy = 1.4; fx(g, 'pick', { p: [P.x, P.y + 0.9, P.z], s: 1.4 }); break;
        case 'swap': swap(P); break;
      }
    };
    function swap(P) {
      var o = A.lead, g = A.mate, m = A.mt, two = m.on && m.k > 0.5 && P.st === 'ground' && !A.scene, id = o.m.id, t = o.t; A.who = P.who; A.lead = g; A.mate = o; if (two) { var q = [P.x, P.z, P.yaw]; P.x = m.x; P.z = m.z; P.yaw = m.yaw; m.x = q[0]; m.z = q[1]; m.yaw = q[2]; o.hold = 0; pose(o, 'idle', { fade: 0.25 }); o.face = 'auto'; fx(g, 'pick', { p: [P.x, P.y + 0.8, P.z], s: 1.0 }); snd('swap', 1, g); return; }
      g.arm = o.arm || 0; g.bar = o.bar; o.arm = 0; m.on = 0; m.k = 0; o.hot = 0; fx(o, 'warp', { p: [P.x, P.y, P.z], g: P.y }); A.at(g, P.x, P.y, P.z, P.yaw); g.sy = o.sy; g.air = o.air; g.hold = 0; g.face = 'auto'; g.hot = 0.85; if (o.air) { pose(g, 'jump', { from: cl(id === 'jump' ? t : 0.72, 0.5, 1), fade: 0, rate: 0 }); g.spin = Math.PI * (P.who ? -1 : 1); } else { id = id === 'run' || id === 'walk' ? id : 'idle'; pose(g, id, { from: Math.min(t, g.by[id].dur - 0.01), fade: 0 }); } fx(g, 'pick', { p: [P.x, P.y + 0.8, P.z], s: 1.3 }); snd('swap', 1, g);
    }

    // ---- 走る・立つ ----
    function loco(g, v, dt) {
      var id = v > 1.9 ? 'run' : v > 0.22 ? 'walk' : 'idle', m = g.m.id; if (m !== id) { var c = (m === 'walk' || m === 'run') && (id === 'walk' || id === 'run'); g.play(id, { from: c ? g.t / g.m.dur * g.by[id].dur : 0, fade: id === 'idle' ? 0.24 : 0.13 }); g.ft = -1; } g.rate = id === 'run' ? Math.max(0.72, v / FOOT[g.id]) : id === 'walk' ? cl(v / 1.0, 0.7, 1.7) : 1;
      if (id !== 'idle') { var f = Math.floor((g.t / g.m.dur + 0.12) * 2) % 2; if (f !== g.ft) { if (g.ft >= 0) { var s = f ? -1 : 1; fx(g, 'step', { p: [g.x + Math.cos(g.yaw) * 0.07 * s, g.y, g.z - Math.sin(g.yaw) * 0.07 * s], s: id === 'run' ? 1 : 0.6 }); snd('step', id === 'run' ? 1 : 0.6, g); } g.ft = f; } }
    }
    function finish(g, dt) { if (g.spin) { var k = g.spin > 0 ? 1 : -1, v = Math.max(1.5, Math.abs(g.spin) * 6.5) * dt; g.spin = Math.abs(g.spin) <= v ? 0 : g.spin - k * v; } g.sy *= Math.exp(-dt * 14); if (Math.abs(g.sy) < 0.001) g.sy = 0; g.hot = Math.max(0, (g.hot || 0) - dt * 3.4); g.look(dt); }

    // ---- 1 コマ。next = つぎの足場（顔を向ける） ----
    A.step = function (dt, P, next) {
      A.t += dt; var g = A.lead, S = A.scene, i; UP.IDS.forEach(function (id) { FR[id].ev = FR[id].ev.filter(function (e) { return A.t - e.t < (TTL[e.k] || 2.2); }); }); if (S) { act(dt, S); return; }
      var st = P.st, v = Math.hypot(P.vx, P.vz), b = P.gnd, dy = P.y - last.y - (b && b.it ? b.dy : 0); if (st === 'ground' && last.st === 'ground' && Math.abs(dy) > 0.012 && Math.abs(dy) < 0.5) g.sy = cl(g.sy - dy, -0.4, 0.4); last.y = P.y; last.st = st; g.x = P.x; g.y = P.y; g.z = P.z; g.yaw = P.yaw; g.hold = Math.max(0, (g.hold || 0) - dt); g.wind = 0; var lean = 0, pit = 0;
      if (st === 'ground') {
        A.still = v > 0.3 ? 0 : A.still + dt; if (g.hold > 0 && (P.m < 0.1 || P.lock > 0)) { } else { g.hold = 0; if (A.lost && P.m < 0.1) { if (A.lost === 1) { A.lost = 2; pose(g, 'sad', { fade: 0.25 }); g.face = 'sad'; g.hold = 1.7; } else { A.lost = 0; g.face = 'auto'; } } else { if (A.lost) { A.lost = 0; g.face = 'auto'; } loco(g, v, dt); } } lean = cl(-ang(Math.atan2(P.vx, P.vz) - P.yaw) * 0.25, -0.14, 0.14) * cl(v / 4.4, 0, 1);
      } else if (st === 'gdash') g.wind = v; else {
        A.still = 0; if (st === 'climb') { i = cl(P.sT / UP.K.CT, 0, 1); g.t = lerp(0.60, 0.88, i); pit = 0.20 * Math.sin(i * PI); }
        else if (st === 'ride') { i = ang(P.yaw - (A.yw === undefined ? P.yaw : A.yw)) / Math.max(dt, 0.001); lean = cl(-i * 0.13, -0.32, 0.32) + 0.035 * Math.sin(A.t * 2.7); pit = A.rk === 'rail' ? 0.14 : A.rk === 'zip' ? 0.13 + 0.05 * Math.sin(A.t * 3.3) : 0.10 * Math.sin(A.t * 2.1); if (A.rk === 'flow') g.sy += (0.10 * Math.sin(A.t * 4.4) - g.sy) * Math.min(1, dt * 9); }
        else if (st === 'load') { g.sx = 0; } else if (st === 'slide') { g.wind = 11; pit = 0.10; } else if (st === 'rise' || st === 'shot' || (g.m.id === 'win' && g.t < 0.95 && st === 'air')) { g.wind = st === 'rise' || st === 'shot' ? 7 : 0; }
        else { if (g.m.id !== 'jump') pose(g, 'jump', { from: P.vy > 0 ? 0.66 : 0.78, fade: 0.14, rate: 0 }); i = P.vy > 0 ? lerp(0.46, 0.73, 1 - cl(P.vy / 7.6, 0, 1)) : lerp(0.73, 1.0, cl(-P.vy / 7.5, 0, 1)); g.t += (i - g.t) * (1 - Math.exp(-dt * 20)); if (P.falling) { lean = 0.10 * Math.sin(A.t * 6.1); pit = 0.07 * Math.sin(A.t * 4.3 + 1); if (g.face === 'auto') g.face = 'surprise'; } else pit = cl(v * 0.018, 0, 0.09); }
      }
      i = st === 'ride' && A.rk === 'zip' ? 1 : 0; g.arm = cl((g.arm || 0) + (i ? dt * 9 : -dt * 7), 0, 1); A.yw = P.yaw; if (A.joy > 0) { A.joy -= dt; if (A.joy <= 0 && g.face === 'laugh') g.face = 'auto'; } g.lean += (lean - g.lean) * (1 - Math.exp(-dt * 9)); g.pit += (pit - g.pit) * (1 - Math.exp(-dt * 8));
      // 顔をつぎの足場へ向ける
      var ly = 0, lx = 0; if (next && !P.falling && st !== 'climb' && !g.spin && !A.lost) { var dx = next.x - g.x, dz = next.z - g.z, h = Math.hypot(dx, dz), a = ang(Math.atan2(dx, dz) - g.yaw); if (Math.abs(a) < 1.9) { ly = cl(a, -0.85, 0.85); lx = cl(-Math.atan2(next.y + 0.4 - g.y - 1.2, Math.max(h, 1.5)) * 0.8, -0.55, 0.35); } } var k = 1 - Math.exp(-dt * 5); g.ly += (ly - g.ly) * k; g.lx += (lx - g.lx) * k; g.tick(dt); finish(g, dt);
      // 相棒
      var m = A.mt, o = A.mate; if (m.on) { if (m.k <= 0) { A.at(o, m.x, m.y, m.z, m.yaw); o.air = 0; o.face = 'auto'; o.hot = 0.8; pose(o, 'idle', { fade: 0 }); fx(o, 'warp'); snd('warp', 0.7, o); } m.k = Math.min(1, m.k + dt * 3.2); } else m.k = Math.max(0, m.k - dt * 4); if (m.k > 0) { if (m.it) m.y = m.it.y + (m.dy || 0); o.x += (m.x - o.x) * (1 - Math.exp(-dt * 12)); o.z += (m.z - o.z) * (1 - Math.exp(-dt * 12)); o.y = m.y; o.yaw += ang(m.yaw - o.yaw) * (1 - Math.exp(-dt * 7)); o.wind = 0; o.lean = o.pit = 0; if (m.act) { if (o.m.id !== m.act) pose(o, m.act, { fade: 0.2 }); if (!o.m.loop && o.t >= o.m.dur - 0.02) { m.act = null; pose(o, 'idle', { fade: 0.25 }); } } else if (o.m.id !== 'idle') pose(o, 'idle', { fade: 0.25 }); a = ang(Math.atan2(g.x - o.x, g.z - o.z) - o.yaw); o.ly += (cl(a, -0.8, 0.8) - o.ly) * k; o.lx += (0 - o.lx) * k; o.tick(dt); finish(o, dt); }
    };

    // ---- 会話・写真の場面：二人を決めた場所に立たせ、決めた動きをさせる ----
    //   scene = { kurenai: { x, y, z, yaw, act, face, ly, lx }, aoi: {…} }
    A.stage = function (S, fade) { A.scene = S; if (!S) return; UP.IDS.forEach(function (id) { var g = GS[id], q = S[id]; g.on = !!q; if (!q) return; A.at(g, q.x, q.y, q.z, q.yaw); g.air = 0; g.hold = 0; g.wind = 0; pose(g, q.act || 'idle', { fade: fade || 0 }); if (id === 'aoi' && (q.act || 'idle') === 'idle') g.t = 1.3; g.face = q.face || 'auto'; g.ly = q.ly || 0; g.lx = q.lx || 0; q.was = q.act || 'idle'; g.look(0.3, true); g.look(0.3); }); };
    function act(dt, S) { UP.IDS.forEach(function (id) { var g = GS[id], q = S[id]; if (!q) return; var a = q.act || 'idle'; if (q.was !== a) { q.was = a; q.done = 0; pose(g, a, { fade: 0.22 }); } if (!g.m.loop && g.t >= g.m.dur - 0.02 && !q.stay) { q.act = q.was = 'idle'; pose(g, 'idle', { fade: 0.28 }); } var k = 1 - Math.exp(-dt * 10); g.x += (q.x - g.x) * k; g.y = q.y; g.z += (q.z - g.z) * k; g.yaw += ang(q.yaw - g.yaw) * (1 - Math.exp(-dt * 6)); g.face = q.face || 'auto'; k = 1 - Math.exp(-dt * 5); g.ly += ((q.ly || 0) - g.ly) * k; g.lx += ((q.lx || 0) - g.lx) * k; g.lean = g.pit = 0; g.tick(dt); finish(g, dt); }); }
    // いま見える人（濃さは f.di の網目で）
    A.seen = function () { if (A.scene) return UP.IDS.filter(function (id) { return A.scene[id]; }).map(function (id) { GS[id].f.di = 1; return GS[id]; }); var L = [A.lead]; A.lead.f.di = 1; if (A.mt.k > 0) { A.mate.f.di = A.mt.k >= 1 ? 1 : A.mt.k; L.push(A.mate); } return L; };
    return A;
  };
})(typeof window !== 'undefined' ? window : globalThis);

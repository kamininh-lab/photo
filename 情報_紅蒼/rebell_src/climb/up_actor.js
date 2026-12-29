// 人物の動きを当てる人：up_play.js の体の動き（P）を見て、3D モデルの動き・表情・光を選ぶ。旗の所では、相棒も出てならぶ
(function (G) {
  'use strict';
  var UP = G.UP, PI = Math.PI, TAU = PI * 2, cl = UP.cl, sm = UP.sm, ang = UP.ang, lerp = UP.lerp;
  var TTL = { step: 0.5, lane: 0.3, jet: 1.6, ring: 1.3, dust: 1.7, smash: 2.0, pick: 1.1, warp: 2.1, cross: 3.1, burst: 3.0 };

  // 線の乗り物の姿：この時刻で止める。bar = 線につかまる持ち手の高さ（足もとから。up_shape2.js の取っ手と同じ）
  UP.POSE = { hang: 0.84, skate: 0.46, bar: 1.47 };

  // 走りの足の速さ：この速さ（m/秒）で進むとき、rate 1 で足がすべらない。モデルの走りを替えたら、測り直す
  var FOOT = { kurenai: 3.4, aoi: 3.56 };

  // 立ちどまっているときのしぐさ（しばらく何も押さないと、1 つずつ）と、旗のそばで相棒がするしぐさ
  var REST = { kurenai: ['stretch', 'lookout', 'dance', 'goofy', 'yawn', 'hungry', 'peace'], aoi: ['lookout', 'gentle', 'think', 'stretch', 'listen', 'yawn', 'hatena'] };
  var WITH = { kurenai: ['peace', 'stretch', 'lookout', 'cheer', 'eat', 'come', 'goofy', 'wave'], aoi: ['gentle', 'lookout', 'think', 'clap', 'eat', 'nod', 'listen', 'wave'] };
  var PAIR = ['p_hifive', 'p_fist', 'p_whisper', 'p_back', 'p_promise', 'p_hug'];      // 旗のそばで長く休んでいると、ときどき、ふたりで
  // よじのぼり：足場のふちに手をつき、ひざを引きつけて、上で立つ（着地の動きの、しゃがんで手をつく所を使う）
  var LEDGE = [0.36, 0.60, 1.12];
  // 風の吹いていく向き（旗の布と同じ）
  var WIND = 0.7 + PI / 2;
  // 行く先を見るしぐさは、前を向いたまま。ほかは、カメラのほうへふり向いて、顔を見せる
  var AHEAD = { lookout: 1, point: 1, think: 1, balance: 1, listen: 1 };

  // hook = { snd(名前, 大きさ, 場所, だれ), gap(x, z, y) = その真下に足場が無い, eye() = カメラの場所 }
  UP.newActor = function (K, GS, FR, hook) {
    var A = { t: 0, who: 0, lead: GS.kurenai, mate: GS.aoi, mt: { on: 0, k: 0, x: 0, y: 0, z: 0, yaw: 0, act: null, go: null, w: 3 }, scene: null, lost: 0, big: 0, next: null, soft: 0, calm: false, trail: true, still: 0, wait: 6, eg: 0, egT: 0, tw: 0, two: 0, duo: null, bag: {} }, sd = 0, last = { y: 0, st: 'ground' };
    function fx(g, k, o) { o = Object.assign({ k: k, t: A.t, p: [g.x, g.y, g.z], g: g.y, sd: 3 + (sd = (sd + 1) % 89) }, o || {}); var L = FR[g.id].ev; if (L.length > 64) L.shift(); L.push(o); } A.fx = fx;
    function snd(n, v, g) { hook.snd(n, v === undefined ? 1 : v, g ? [g.x, g.y + 0.6, g.z] : null, g ? g.id : null); }
    function pose(g, id, o) { g.play(id, o); g.ft = -1; }
    function up(g) { return g.air ? cl(g.t, 0.46, 1) : 0.7; }
    A.at = function (g, x, y, z, yaw) { g.x = x; g.y = y; g.z = z; if (yaw !== undefined) g.yaw = yaw; g.sy = g.spin = g.lean = g.pit = g.fz = 0; };
    // 袋から 1 つずつ（全部出るまで、同じ物は出ない）
    function pick(key, L, ok) { var b = A.bag[key], i; if (!b || !b.length) b = A.bag[key] = L.slice(); do { i = Math.floor(Math.random() * b.length); var x = b.splice(i, 1)[0]; } while (b.length && ok && !ok(x)); return x; } A.pick = pick;
    // しゃべる口（g.say = UP.speech。言い終わると、とじる）
    function talk(g, dt) { var s = g.say; if (s && (s.t += dt) > s.len) s = g.say = null; g.lip = s ? s.at() : ''; }
    A.speak = function (i, t, P) { var g = GS[UP.IDS[i]]; if (g !== A.lead || P.st === 'ground' && P.m < 0.1) g.say = UP.speech(t); };
    // はじめから立たせる（やり直し・旗へもどる）
    A.put = function (P, warp) { A.who = P.who; A.lead = GS[UP.IDS[P.who]]; A.mate = GS[UP.IDS[P.who ^ 1]]; var g = A.lead; A.at(g, P.x, P.y, P.z, P.yaw); g.air = 0; g.arm = A.mate.arm = 0; g.face = 'auto'; g.hold = 0; g.say = A.mate.say = null; g.lip = A.mate.lip = ''; A.lost = A.big = A.soft = A.tw = A.two = 0; A.next = A.duo = null; A.still = 0; A.wait = 6; pose(g, 'idle', { fade: 0 }); last.y = P.y; last.st = 'ground'; A.mt.on = 0; A.mt.k = 0; A.mt.go = null; if (warp) { g.hot = 0.9; fx(g, 'warp'); snd('warp', 1, g); } };

    // ---- 起きたこと 1 つ ----
    A.on = function (e, P) {
      var g = A.lead, v; switch (e.k) {
        case 'jump': g.air = 1; if (e.n) { pose(g, 'djump', { from: 0.67, fade: 0.08, rate: 0 }); g.spin = 0; fx(g, 'jet', { p: [P.x, P.y + 0.03, P.z], g: P.y - 9 }); snd('jump2', 1, g); } else { pose(g, 'jump', { from: 0.40, fade: 0.07, rate: 0 }); fx(g, 'dust', { s: 0.7 }); fx(g, 'step', { s: 1.4 }); snd('jump', 1, g); } g.face = 'auto'; A.lost = 0; break;
        case 'leave': g.air = 1; pose(g, 'jump', { from: 0.80, fade: 0.16, rate: 0 }); break;
        case 'rise': g.air = 1; pose(g, 'win', { from: 0.06, fade: 0.05, rate: 1.9 }); g.spin = TAU; fx(g, 'jet', { p: [P.x, P.y + 0.05, P.z], g: P.y - 9 }); fx(g, 'burst', { p: [P.x, P.y, P.z] }); snd('rise', 1, g); break;
        case 'slide': g.air = 1; pose(g, 'dash', { from: 0.46, fade: 0.05 }); g.spin = 0; fx(g, 'jet', { p: [P.x, P.y + 0.5, P.z], g: P.y - 9 }); snd('slide', 1, g); break;
        case 'gdash': pose(g, 'dash', { from: 0.30, fade: 0.06 }); fx(g, 'dust', { s: 1.1 }); snd('dash', 1, g); break;
        case 'climb': g.air = 1; pose(g, 'land', { from: LEDGE[0], fade: 0.06, rate: 0 }); g.bar = 0; snd('climb', 1, g); break;
        case 'bounce': g.air = 1; pose(g, 'djump', { from: 0.67, fade: 0.06, rate: 0 }); g.spin = 0; fx(g, 'jet', { p: [P.x, P.y + 0.03, P.z], g: P.y - 9 }); fx(g, 'ring', { r: 1.0 }); snd('bounce', 1, g); break;
        case 'land':
          g.air = 0; v = e.v; g.sy = 0; A.soft = 0; if (e.d > UP.K.BIG || e.soft) { pose(g, 'land', { from: 0.335, fade: 0.05, rate: e.d > UP.K.LONG ? 0.85 : 1.35 }); fx(g, 'dust', { s: 1.9 }); fx(g, 'ring', { r: e.soft ? 1.8 : 0.9 }); g.hold = e.d > UP.K.LONG ? 1.5 : 0.36; snd(e.soft ? 'soft' : 'landL', 1, g); if (e.d > UP.K.LONG) { A.lost = 1; A.big = e.d > 34 ? 1 : 0; A.next = null; g.face = 'pain'; } }
          else { fx(g, 'dust', { s: 0.45 + v * 0.04 }); fx(g, 'step', { s: 1.5 }); if (P.m < 0.1) { pose(g, 'jump', { from: 1.07, fade: 0.05, rate: 1.35 }); g.hold = 0.24; } else { g.hold = 0; pose(g, 'run', { fade: 0.10 }); } } break;
        // 線につかまる・レールをすべる・風のトンネルにのる
        case 'ride': g.air = 1; g.spin = 0; g.hold = 0; g.face = P.who ? 'happy' : 'laugh'; A.joy = 1.8; A.rk = e.r.k; A.rt = 0; if (e.r.k === 'zip') { pose(g, 'hang', { fade: 0.13, rate: 1.15 }); g.bar = UP.POSE.bar; } else if (e.r.k === 'rail') pose(g, 'balance', { from: 0.3, fade: 0.12, rate: 1.4 }); else pose(g, 'swim', { fade: 0.20, rate: 1.25 }); break;
        case 'rideoff': g.air = 1; pose(g, 'jump', { from: 0.48, fade: 0.09, rate: 0 }); g.spin = TAU * (P.who ? -1 : 1); fx(g, 'jet', { p: [P.x, P.y + 0.03, P.z], g: P.y - 9 }); break;
        // 花火の筒：しゃがんで、どーん
        case 'load': g.air = 0; g.spin = 0; g.sy = 0; pose(g, P.who ? 'scared' : 'charge', { from: P.who ? 0.5 : 0, fade: 0.12 }); g.face = P.who ? 'tight' : 'sparkle'; break;
        case 'shot': g.air = 1; pose(g, 'win', { from: 0.06, fade: 0.05, rate: 1.5 }); g.spin = TAU * 2; g.face = P.who ? 'tight' : 'laugh'; A.joy = P.who ? 0.9 : 1.6; fx(g, 'jet', { p: [P.x, P.y + 0.05, P.z], g: P.y - 9 }); fx(g, 'burst', { p: [P.x, P.y, P.z] }); break;
        case 'fall': g.face = 'auto'; break;
        case 'catch': A.soft = 1; fx(g, 'warp', { p: [P.x, e.y, P.z], g: e.y }); break;
        case 'nice': g.face = 'laugh'; A.joy = 1.4; fx(g, 'pick', { p: [P.x, P.y + 0.9, P.z], s: 1.4 }); break;
        case 'swap': swap(P); break;
      }
    };
    function swap(P) {
      if (A.duo || A.mt.go) stop(); A.tw = A.two = 0; var o = A.lead, g = A.mate, m = A.mt, two = m.on && m.k > 0.5 && P.st === 'ground' && !A.scene, id = o.m.id, t = o.t; A.who = P.who; A.lead = g; A.mate = o; if (two) { var q = [P.x, P.z, P.yaw]; P.x = m.x; P.z = m.z; P.yaw = m.yaw; m.x = q[0]; m.z = q[1]; m.yaw = q[2]; o.hold = 0; pose(o, 'idle', { fade: 0.25 }); o.face = 'auto'; fx(g, 'pick', { p: [P.x, P.y + 0.8, P.z], s: 1.0 }); snd('swap', 1, g); return; }
      g.arm = o.arm || 0; g.bar = o.bar; o.arm = 0; m.on = 0; m.k = 0; o.hot = 0; fx(o, 'warp', { p: [P.x, P.y, P.z], g: P.y }); A.at(g, P.x, P.y, P.z, P.yaw); g.sy = o.sy; g.air = o.air; g.hold = 0; g.face = 'auto'; g.hot = 0.85; if (o.air) { if (id === 'hang' || id === 'swim' || id === 'balance') pose(g, id, { from: t % g.by[id].dur, fade: 0, rate: o.rate }); else pose(g, 'jump', { from: cl(id === 'jump' ? t : 0.72, 0.5, 1), fade: 0, rate: 0 }); g.fz = o.fz; g.spin = Math.PI * (P.who ? -1 : 1); } else { id = id === 'run' || id === 'walk' ? id : 'idle'; pose(g, id, { from: Math.min(t, g.by[id].dur - 0.01), fade: 0 }); } fx(g, 'pick', { p: [P.x, P.y + 0.8, P.z], s: 1.3 }); snd('swap', 1, g);
    }

    // ---- しぐさ：地面に立っていて、何も押していないときだけ。動きだすと、すぐ走る ----
    function quiet(P) { return P.st === 'ground' && P.m < 0.1 && P.lock <= 0 && Math.hypot(P.vx, P.vz) < 0.4; }
    function mood(g, id) { var m = g.by[id]; pose(g, id, { fade: 0.26 }); g.face = 'auto'; g.hold = m.loop ? 3.4 : m.dur - 0.06; A.two = AHEAD[id] ? 0 : 1; }
    // ひとことに合わせた、気持ちのしぐさ（長く落ちたあとは、起きあがってから）
    A.feel = function (id, P) { var g = A.lead; if (!id || !g.by[id] || A.scene || A.duo) return false; if (A.lost) { A.next = id; return true; } if (!quiet(P) || g.hold > 0) return false; mood(g, id); A.wait = A.still + g.hold + 5; return true; };
    function rest(g, P, dt) {
      A.eg = hook.gap && hook.gap(P.x + Math.sin(P.yaw) * 0.25, P.z + Math.cos(P.yaw) * 0.25, P.y) ? A.eg + dt : 0; if (A.eg > 0.4 && A.t > A.egT) { A.egT = A.t + 14; mood(g, 'balance'); g.hold = 1.7; return; }      // 足場のはしで、ふらふら
      if (A.still < A.wait || A.mt.go) return; if (A.still > 42) { mood(g, 'sit'); g.hold = 1e9; return; } mood(g, pick(g.id, REST[g.id])); A.wait = A.still + g.hold + 5 + Math.random() * 5;      // 長く休むと、すわる
    }
    // ---- 旗の所で、ふたりで：相棒が横まで歩いて来て、ハイタッチや指きりをする ----
    //   紅は、カメラから見て左。どちらも、カメラのほうへ少しひらく
    A.meet = function (id, P) {
      var g = A.lead, o = A.mate, m = A.mt, p = g.by[id] && g.by[id].pair, e = hook.eye && hook.eye(), i, a, x, z, s = P.who ? -1 : 1; if (!p || !e || m.k < 1 || A.duo || m.go || !quiet(P) || g.hold > 0) return false; var b = Math.atan2(e[0] - P.x, e[2] - P.z);
      for (i = 0; i < 9; i++) { a = b + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * 0.35; x = P.x + Math.cos(a) * p.g * s; z = P.z - Math.sin(a) * p.g * s; if (hook.gap(x, z, P.y) || hook.gap(x + Math.cos(a) * 0.16 * s, z - Math.sin(a) * 0.16 * s, P.y)) continue; m.go = { id: id, x: x, z: z, yaw: a, t: 0 }; m.act = null; A.two = 1; return true; } return false;
    };
    function stop() { var o = A.mate; if (A.duo) { A.duo = null; pose(o, 'idle', { fade: 0.25 }); o.face = 'auto'; } A.mt.go = null; }
    function duet(id) { A.duo = { id: id }; [A.lead, A.mate].forEach(function (g) { pose(g, id, { fade: 0.22 }); g.face = 'auto'; g.rate = 1; }); var m = A.lead.m; A.lead.hold = m.loop ? 4.6 : m.dur - 0.06; A.wait = A.still + A.lead.hold + 6; }
    // 空の果ての、おわり：記録をこえたら、よろこぶ。こえなければ、くやしがる
    A.end = function (best) { var g = A.lead, w = A.who, id = best ? w ? 'beam' : 'joy' : pick('end' + w, w ? ['relief', 'kuyashi', 'tired'] : ['kuyashi', 'awkward', 'tired']); mood(g, id); pose(g, id, { fade: 0 }); A.wait = g.hold + 4; };

    // ---- 走る・立つ ----
    function loco(g, v, dt) {
      var id = v > 1.9 ? 'run' : v > 0.22 ? 'walk' : 'idle', m = g.m.id; if (m !== id) { var c = (m === 'walk' || m === 'run') && (id === 'walk' || id === 'run'); g.play(id, { from: c ? g.t / g.m.dur * g.by[id].dur : 0, fade: id === 'idle' ? 0.24 : 0.13 }); g.ft = -1; } g.rate = id === 'run' ? Math.max(0.72, v / FOOT[g.id]) : id === 'walk' ? cl(v / 1.0, 0.7, 1.7) : 1;
      if (id !== 'idle') { var f = Math.floor((g.t / g.m.dur + 0.12) * 2) % 2; if (f !== g.ft) { if (g.ft >= 0) { var s = f ? -1 : 1; fx(g, 'step', { p: [g.x + Math.cos(g.yaw) * 0.07 * s, g.y, g.z - Math.sin(g.yaw) * 0.07 * s], s: id === 'run' ? 1 : 0.6 }); snd('step', id === 'run' ? 1 : 0.6, g); } g.ft = f; } }
    }
    // 髪とリボンにあたる風。v = 強さ、u = 下から吹き上げる割合。走っている間は、動きの方の計算にまかせる
    var wd = { v: 0.2, u: 0, y: WIND }; function breeze(dt, v, u, y) { var k = 1 - Math.exp(-dt * 2.6); wd.v += (v - wd.v) * k; wd.u += (u - wd.u) * k; wd.y += ang((y === undefined ? WIND : y) - wd.y) * k; UP.IDS.forEach(function (id) { var g = GS[id]; g.gust = wd.v; g.gu = wd.u; g.gy = wd.y; }); }
    function finish(g, dt) { if (g.spin) { var k = g.spin > 0 ? 1 : -1, v = Math.max(1.5, Math.abs(g.spin) * 6.5) * dt; g.spin = Math.abs(g.spin) <= v ? 0 : g.spin - k * v; } g.sy *= Math.exp(-dt * 14); if (Math.abs(g.sy) < 0.001) g.sy = 0; g.hot = Math.max(0, (g.hot || 0) - dt * 3.4); g.look(dt); }

    // ---- 1 コマ。next = つぎの足場（顔を向ける） ----
    A.step = function (dt, P, next) {
      A.t += dt; var g = A.lead, S = A.scene, i; UP.IDS.forEach(function (id) { FR[id].ev = FR[id].ev.filter(function (e) { return A.t - e.t < (TTL[e.k] || 2.2); }); }); if (S) { if (S.wv) S.wy = (S.wy === undefined ? WIND : S.wy) + S.wv * dt; breeze(dt, S.gust === undefined ? 0.24 : S.gust, S.up || 0, S.wy); act(dt, S); return; }
      var st = P.st, v = Math.hypot(P.vx, P.vz), b = P.gnd, dy = P.y - last.y - (b && b.it ? b.dy : 0); if (st === 'ground' && last.st === 'ground' && Math.abs(dy) > 0.012 && Math.abs(dy) < 0.5) g.sy = cl(g.sy - dy, -0.4, 0.4); last.y = P.y; last.st = st; g.x = P.x; g.y = P.y; g.z = P.z; g.yaw = P.yaw; g.hold = Math.max(0, (g.hold || 0) - dt); g.wind = 0; var lean = 0, pit = 0;
      A.P = P; if (P.m >= 0.1 || st !== 'ground') { A.wait = 5 + Math.random() * 3; A.eg = 0; A.two = 0; g.say = null; if (A.duo || A.mt.go) stop(); } if (st !== 'ride') g.fz = 0;
      if (st === 'ground') {
        A.still = v > 0.3 ? 0 : A.still + dt; if (g.hold > 0 && (P.m < 0.1 || P.lock > 0)) { } else { g.hold = 0; if (A.duo) stop();
          // 長く落ちたあと：（とくに長いときは、目を回して）→ ひとことに合った気持ち
          if (A.lost && P.m < 0.1 && A.lost < 3) { if (A.lost === 1 && A.big) { mood(g, 'stun'); g.hold = 2.3; } else { mood(g, A.next || 'awkward'); A.lost = 2; } A.lost++; A.wait = A.still + g.hold + 7; }
          else { if (A.lost) { A.lost = 0; A.next = null; g.face = 'auto'; } if (g.m.id !== 'idle' && !A.mt.go) A.two = 0; loco(g, v, dt); if (g.m.id === 'idle' && quiet(P)) rest(g, P, dt); } } lean = cl(-ang(Math.atan2(P.vx, P.vz) - P.yaw) * 0.25, -0.14, 0.14) * cl(v / 4.4, 0, 1);
      } else if (st === 'gdash') g.wind = v; else {
        A.still = 0; if (st === 'climb') { i = cl(P.sT / UP.K.CT, 0, 1); g.t = i < 0.5 ? lerp(LEDGE[0], LEDGE[1], i * 2) : lerp(LEDGE[1], LEDGE[2], i * 2 - 1); pit = 0.22 * Math.sin(i * PI); var e = hook.edge && hook.edge(); if (e) { g.edge = [e[0] - P.y, 0.34 - e[1]]; g.gw = 0.17; g.arm = cl(i * 9, 0, 1) * cl((0.80 - i) * 6, 0, 1); g.lift = g.back = 0; } }
        else if (st === 'ride') { i = ang(P.yaw - (A.yw === undefined ? P.yaw : A.yw)) / Math.max(dt, 0.001); lean = cl(-i * 0.13, -0.32, 0.32) + 0.035 * Math.sin(A.t * 2.7); pit = A.rk === 'rail' ? 0.14 : A.rk === 'zip' ? 0.13 + 0.05 * Math.sin(A.t * 3.3) : 0.10 * Math.sin(A.t * 2.1); if (A.rk === 'flow') { i = Math.atan2(P.vy, Math.max(0.6, v)); pit = -0.92 * i; g.fz = 0.86 * Math.sin(-g.pit) - 0.1; g.sy += (0.86 * (1 - Math.cos(g.pit)) - 0.12 + 0.08 * Math.sin(A.t * 4.4) - g.sy) * Math.min(1, dt * 9); }      // 風の中は、およいで進む（坂に合わせて、体をかたむける）
          if (A.rk === 'rail') { A.rt += dt; if (A.rt > 0.75 && g.m.id === 'balance') pose(g, 'land', { from: UP.POSE.skate, fade: 0.30, rate: 0 }); } }
        else if (st === 'load') { g.sx = 0; } else if (st === 'slide') { g.wind = 11; pit = 0.10; } else if (st === 'rise' || st === 'shot' || (g.m.id === 'win' && g.t < 0.95 && st === 'air')) { g.wind = st === 'rise' || st === 'shot' ? 7 : 0; }
        else if (P.falling) { // 長く落ちる：手足をばたばた。龍の風に受けとめられたら、ふわりと
          i = A.soft ? 'float' : 'fall'; if (g.m.id !== i) { pose(g, i, { fade: A.soft ? 0.16 : 0.24, rate: 1.15 }); g.face = A.soft ? 'blank' : 'auto'; } if (!A.soft) { lean = 0.10 * Math.sin(A.t * 6.1); pit = 0.07 * Math.sin(A.t * 4.3 + 1); }
        } else { var D = g.m.id === 'djump', q = D ? [0.67, 1.0, 1.40] : [0.46, 0.73, 1.0]; if (!D && g.m.id !== 'jump') pose(g, 'jump', { from: P.vy > 0 ? 0.66 : 0.78, fade: 0.14, rate: 0 }); i = P.vy > 0 ? lerp(q[0], q[1], 1 - cl(P.vy / 7.6, 0, 1)) : lerp(q[1], q[2], cl(-P.vy / 7.5, 0, 1)); g.t += (i - g.t) * (1 - Math.exp(-dt * (D ? 26 : 20))); if (!D) pit = cl(v * 0.018, 0, 0.09); }
      }
      i = st === 'ride' && A.rk === 'flow' || P.falling && A.soft || st === 'rise' ? 1 : 0; breeze(dt, i ? 0.75 : (0.17 + 0.17 * cl(P.y / 360, 0, 1)) * cl(1.15 - v * 0.3, 0.1, 1), i);
      // 立っている間は、体だけをカメラのほうへ向ける（進む向き P.yaw は変えない）
      i = 0; if (A.two && st === 'ground') { if (A.mt.go || A.duo) i = ang((A.mt.go || A.duo).yaw - P.yaw); else if (hook.eye) { i = hook.eye(); i = ang(Math.atan2(i[0] - g.x, i[2] - g.z) - P.yaw); i = Math.abs(i) < 0.5 ? 0 : i - (i > 0 ? 0.45 : -0.45); } } A.tw += ang(i - A.tw) * (1 - Math.exp(-dt * (A.two ? 6 : v > 0.3 || st !== 'ground' ? 16 : 5))); g.yaw = P.yaw + A.tw;
      if (st !== 'climb') { g.edge = null; g.gw = 0.15; } i = st === 'ride' && A.rk === 'zip' ? 1 : 0; if (st !== 'climb') g.arm = cl((g.arm || 0) + (i ? dt * 9 : -dt * 7), 0, 1); A.yw = P.yaw; if (A.joy > 0) { A.joy -= dt; if (A.joy <= 0 && /^(laugh|happy|tight)$/.test(g.face)) g.face = 'auto'; } g.lean += (lean - g.lean) * (1 - Math.exp(-dt * 9)); g.pit += (pit - g.pit) * (1 - Math.exp(-dt * 8));
      // 顔をつぎの足場へ向ける
      var ly = 0, lx = 0; if (next && !P.falling && st !== 'climb' && !g.spin && !A.lost) { var dx = next.x - g.x, dz = next.z - g.z, h = Math.hypot(dx, dz), a = ang(Math.atan2(dx, dz) - g.yaw); if (Math.abs(a) < 1.9) { ly = cl(a, -0.85, 0.85); lx = cl(-Math.atan2(next.y + 0.4 - g.y - 1.2, Math.max(h, 1.5)) * 0.8, -0.55, 0.35); } } talk(g, dt); if (A.duo) ly = lx = 0; else if (g.hold > 0.05 && st === 'ground') { ly *= A.two ? 0 : 0.5; lx *= A.two ? 0 : 0.5; } var k = 1 - Math.exp(-dt * 5); g.ly += (ly - g.ly) * k; g.lx += (lx - g.lx) * k; g.tick(dt); finish(g, dt);
      // 相棒
      var m = A.mt, o = A.mate; if (m.on) { if (m.k <= 0) { A.at(o, m.x, m.y, m.z, m.yaw); o.air = 0; o.face = 'auto'; o.hot = 0.8; pose(o, 'idle', { fade: 0 }); fx(o, 'warp'); snd('warp', 0.7, o); } m.k = Math.min(1, m.k + dt * 3.2); } else m.k = Math.max(0, m.k - dt * 4); if (m.k > 0) { if (m.it) m.y = m.it.y + (m.dy || 0); o.y = m.y; o.wind = 0; o.lean = o.pit = o.fz = 0;
        if (m.go) { // 横まで歩いて来る
          i = m.go; i.t += dt; dx = i.x - o.x; dz = i.z - o.z; h = Math.hypot(dx, dz); if (h > 0.02) { q = Math.min(h, 1.75 * dt); o.x += dx / h * q; o.z += dz / h * q; } m.x = o.x; m.z = o.z; m.yaw = h > 0.12 ? Math.atan2(dx, dz) : i.yaw; if (h > 0.12) { if (o.m.id !== 'walk') pose(o, 'walk', { fade: 0.14, rate: o.id === 'aoi' ? 2.3 : 1.8 }); } else if (o.m.id !== 'idle') pose(o, 'idle', { fade: 0.18 });
          if (h <= 0.02 && Math.abs(ang(i.yaw - o.yaw)) < 0.12 && Math.abs(ang(i.yaw - g.yaw)) < 0.12) { m.go = null; duet(i.id); A.duo.yaw = i.yaw; o.yaw = i.yaw; } else if (i.t > 4) m.go = null;
        } else { o.x += (m.x - o.x) * (1 - Math.exp(-dt * 12)); o.z += (m.z - o.z) * (1 - Math.exp(-dt * 12)); }
        if (A.duo) m.yaw = A.duo.yaw; o.yaw += ang(m.yaw - o.yaw) * (1 - Math.exp(-dt * 7)); if (m.go || A.duo) { } else if (m.act) { if (o.m.id !== m.act) pose(o, m.act, { fade: 0.2 }); m.lt = (m.lt || 0) + dt; if (o.m.id === 'sit' ? g.m.id !== 'sit' : o.m.loop ? m.lt > 3.6 : o.t >= o.m.dur - 0.02) { m.act = null; m.lt = 0; m.w = 4 + Math.random() * 4; pose(o, 'idle', { fade: 0.25 }); } } else { m.lt = 0; if (o.m.id !== 'idle') pose(o, 'idle', { fade: 0.25 }); if (g.m.id === 'sit') m.act = 'sit'; else if (m.k >= 1 && (m.w -= dt) < 0) { m.w = 5 + Math.random() * 4; m.n = (m.n || 0) + 1; if (m.n % 3 || !A.meet(pick('pair', PAIR), P)) m.act = pick('w' + o.id, WITH[o.id]); } } talk(o, dt); a = A.duo || m.act || m.go ? 0 : ang(Math.atan2(g.x - o.x, g.z - o.z) - o.yaw); o.ly += (cl(a, -0.8, 0.8) - o.ly) * k; o.lx += (0 - o.lx) * k; o.tick(dt); finish(o, dt); }
    };

    // ---- 会話・写真の場面：二人を決めた場所に立たせ、決めた動きをさせる ----
    //   scene = { kurenai: { x, y, z, yaw, act, face, ly, lx }, aoi: {…} }。from = 動きのとちゅうから・af = その動きの間だけの表情（'auto' = 動きに付いている表情）
    A.stage = function (S, fade) { A.scene = S; if (!S) return; UP.IDS.forEach(function (id) { var g = GS[id], q = S[id]; g.on = !!q; if (!q) return; A.at(g, q.x, q.y, q.z, q.yaw); g.air = 0; g.hold = 0; g.wind = 0; g.say = null; g.lip = ''; A.duo = null; A.mt.go = null; A.tw = A.two = 0; pose(g, q.act || 'idle', { from: q.from, fade: fade || 0 }); if (id === 'aoi' && (q.act || 'idle') === 'idle') g.t = 1.3; g.face = q.face || 'auto'; g.ly = q.ly || 0; g.lx = q.lx || 0; q.was = q.act || 'idle'; g.look(0.3, true); g.look(0.3); }); };
    function act(dt, S) { UP.IDS.forEach(function (id) { var g = GS[id], q = S[id]; if (!q) return; var a = q.act || 'idle'; if (q.was !== a) { q.was = a; q.t = 0; pose(g, a, { from: q.from, fade: 0.22, rate: q.rt || 1 }); } q.t = (q.t || 0) + dt; if (q.hl && a !== 'idle' && (q.hd || g.t >= q.hl[1])) { q.hd = (q.hd || 0) + dt; g.rate = 0; g.t = q.hl[1] - (q.hl[1] - q.hl[0]) * (0.5 - 0.5 * Math.cos(q.hd * 1.8)); }      // その姿のまま待つ（息をするくらい、ゆっくりゆれる）
      else if (a !== 'idle' && !q.stay && (g.m.loop ? q.t > 3.6 : g.t >= g.m.dur - 0.02)) { q.act = q.was = 'idle'; q.af = null; pose(g, 'idle', { fade: 0.28 }); } var k = 1 - Math.exp(-dt * 10); g.x += (q.x - g.x) * k; g.y = q.y; g.z += (q.z - g.z) * k; g.yaw += ang(q.yaw - g.yaw) * (1 - Math.exp(-dt * 6)); g.face = q.af || q.face || 'auto'; talk(g, dt); k = 1 - Math.exp(-dt * 5); g.ly += ((q.ly || 0) - g.ly) * k; g.lx += ((q.lx || 0) - g.lx) * k; g.lean = g.pit = 0; g.tick(dt); finish(g, dt); }); }
    // いま見える人（濃さは f.di の網目で）
    A.seen = function () { if (A.scene) return UP.IDS.filter(function (id) { return A.scene[id]; }).map(function (id) { GS[id].f.di = 1; return GS[id]; }); var L = [A.lead]; A.lead.f.di = 1; if (A.mt.k > 0) { A.mate.f.di = A.mt.k >= 1 ? 1 : A.mt.k; L.push(A.mate); } return L; };
    return A;
  };
})(typeof window !== 'undefined' ? window : globalThis);

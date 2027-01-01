// 第6章 第2話「空」：話の進み方。区間・起きた事への答え（音・光・ひとこと）・光の粒・風の羽・やり直し・記録・本体への知らせ
//   区切り（cp）：open 雲の上 → tie つながれた風 → town 一の風 → cliff 二の風 → high 三の風 → nagi なぎ → dive かけら → ride 翔ける
//   W = UP.newFlow(Z)  W.begin() / W.cont() / W.from(区切り) / W.roam()  W.tick(dt, 入力)  W.run = いまの一回 { cp, cut, t 秒, n 下に着いた数, sn つかまった数, one 一太刀, hane }
(function (G) {
  'use strict';
  var UP = G.UP, S = UP.SO, PI = Math.PI, TAU = PI * 2, cl = UP.cl, sm = UP.sm, lerp = UP.lerp, ang = S.ang, IDS = UP.IDS, B = UP.BITS;
  var ORDER = ['open', 'tie', 'town', 'cliff', 'high', 'nagi', 'dive', 'ride'], MUS = { tie: 7, town: 0, cliff: 1, high: 2, nagi: 9, dive: 6, ride: 6 }, NH = 12, RANKS = ['D', 'C', 'B', 'A', 'S'];
  UP.newFlow = function (Z) {
    var F = Z.F, s = F.s, R = Z.R, P = Z.P, H = Z.H, SN = Z.SN, SP = Z.SP, X = Z.X, C = Z.C, V = Z.V, st = Z.st, opt = Z.opt, sv = Z.sv, GS = Z.GS, Y = Z.Y, W = { ph: 'tie', pt: 0, run: null, grain: [], hane: [], wait: 0, NH: NH };
    function say(L) { if (!L) return; L.forEach(function (q) { H.say(q[0], q[1], q[2]); }); } W.say = say;
    function once(k) { return Z.once(k); }      // 一回の遊びで 1 度だけ
    function big(k, sub) { var q = UP.BIGS[k]; H.big3(q[0], q[1], sub === undefined ? q[2] : sub); }
    function fresh(cp) { return { cp: cp || 'open', cut: [0, 0, 0], t: 0, n: 0, sn: 0, one: 0, hane: 0, go: 1 }; }
    function save() { var r = W.run; if (r && r.part) { Z.keep(); return; } sv.s = r && r.go ? { cp: r.cp, cut: r.cut.slice(), t: Math.round(r.t * 10) / 10, n: r.n, sn: r.sn, one: r.one, hane: r.hane } : null; Z.keep(); }
    function mark(cp) { W.run.cp = cp; F.fails = 0; F.wide = 1; save(); } W.save = save;

    // ================= 世界のようす：ふだん・なぎ・もどる =================
    var GY = UP.GREY; W.world = function (k) {
      if (k === 'norm') { GY.k = 0; GY.a[3] = 0; GY.b.fill(0); st.flowTo = 1; st.still = 0; F.air = S.AIR(); R.act = false; R.show = 0.30; R.bold = 1; R.grow = 1; R.cage = 0; R.wheel = 0.6; Y.play('post', 0.3); Y.al = 1; Y.fire = 1; }
      if (k === 'nagi') { GY.k = 1; GY.a[0] = S.WHEEL.x; GY.a[1] = S.WHEEL.y; GY.a[2] = S.WHEEL.z; GY.a[3] = 9000; GY.b.fill(0); st.flow = st.flowTo = 0; st.still = 1; R.show = 1; R.bold = 1.7; R.grow = 1; R.cage = 1; R.wheel = 2.4; P.lead = 'stop'; P.leadAt(S.CAGE.x, S.CAGE.y, S.CAGE.z, S.FW + 2.4); P.kake = 'foot'; }
      if (k === 'after') { GY.k = 0; GY.a[3] = 0; st.flowTo = 1; st.still = 0; F.air = S.AIR(); R.act = false; R.show = 1; R.bold = 1; R.grow = 1; R.cage = 1; R.wheel = 0; } };
    // 切った糸の、色のもどった玉
    var orb = [0, 0, 0]; function orbs(dt) { var i, r; for (i = 0; i < 3; i++) { r = R.L[i]; if (!r.cut || !r.p) continue; orb[i] += dt; GY.b[i * 4] = r.p[0]; GY.b[i * 4 + 1] = r.p[1] - 40; GY.b[i * 4 + 2] = r.p[2]; GY.b[i * 4 + 3] = 300 * (1 - Math.exp(-orb[i] * 0.9)); } }

    // ================= 光の粒と、風の羽 =================
    function grains(ph) {
      var L = [], i, h, p, a, q; if (ph === 'town') for (i = 0; i < 20; i++) { h = 80 + i * 6.6; p = S.lean(h); a = S.FW + 1.2 + i * 0.86; L.push({ x: p[0] + Math.sin(a) * 18, y: h, z: p[1] + Math.cos(a) * 18, k: 0 }); }
      if (ph === 'cliff') for (i = 0; i < 18; i++) { a = 0.2 + i * 0.56; h = 122 + i * 6.6; var v = 60 * Math.sin(a); p = S.W(S.foot(v) - 15, v); L.push({ x: p[0], y: h, z: p[1], k: 0 }); }
      if (ph === 'nagi') { var A = S.W(352, -14); S.ROPE.forEach(function (b, j) { if (R.L[j].cut) return; q = R.pt(j, 0.55); for (i = 1; i <= 4; i++) { a = i / 5; L.push({ x: lerp(A[0], q[0], a), y: lerp(280, q[1] + 16, a), z: lerp(A[1], q[2], a), k: 0, still: 1 }); } }); }
      if (ph === 'ride') for (i = 0, h = 0; i < 46; i++) { a = 60 + i * 17; if (a > 505 && a < 575) continue; /* 鳥居の前後は、くぐる事だけに */ q = side(F.PR, a, (a < 505 ? 3.0 : 2.2) * Math.sin(i * 0.62), 1.3 + 1.1 * Math.sin(i * 0.9 + 1)); L.push({ x: q[0], y: q[1], z: q[2], k: 0, n: h++ }); }
      return L; }
    function side(D, m, kx, ky) { var o = D.at(m, {}), c = -Math.cos(o.yaw), n = Math.sin(o.yaw); return [o.x + c * kx, o.y + ky, o.z + n * kx]; }
    // 風の羽 12 枚：[区間, 場所]
    function feathers() {
      var L = [], c = S.lean(150), d = S.lean(206); function at(ph, x, y, z) { L.push({ ph: ph, x: x, y: y, z: z, on: 0, k: 0 }); } function uv(ph, u, v, y) { var p = S.W(u, v); at(ph, p[0], y, p[1]); }
      uv('town', S.TH.u - 70, S.TH.v, 60); at('town', c[0], 150, c[1]); at('town', d[0], 206, d[1]); uv('town', -60, -52, 122); uv('cliff', S.foot(-88) - 16, -88, 150); uv('cliff', S.foot(84) - 16, 84, 186); uv('cliff', S.DECK.u + 6, 0, 150); uv('high', 330, -70, 272); uv('high', 372, 40, 300);
      var q = side(F.PD, 330, 7, 5); at('dive', q[0], q[1], q[2]); q = side(F.PR, 250, 0, 7.6); at('ride', q[0], q[1], q[2]); q = side(F.PR, 512, 0, 0.2); at('ride', q[0], q[1], q[2]); return L; }
    W.hane = feathers(); function count(m) { var n = 0; while (m) { n += m & 1; m >>= 1; } return n; } W.count = count;
    // その区間から先の羽だけを出す（通りすぎた所のは、もう取れないので消す）。町と崖と高い空は、行き来できるので ずっと出す
    function showHane() { var ph = W.ph, open = ph === 'town' || ph === 'cliff' || ph === 'high' || F.roam; W.hane.forEach(function (q, i) { var had = W.run ? W.run.hane >> i & 1 : 0, sky = q.ph !== 'dive' && q.ph !== 'ride'; q.on = !had && (open && sky || q.ph === ph); if (q.on) q.k = 0; }); }
    function pick(dt) {
      var L = W.grain, i, g, d, near = s.mode === 'ride' || s.mode === 'dive', r = near ? 4.2 : 6.5, m = near ? 7 : 17, cy = s.y + 0.9; for (i = 0; i < L.length; i++) { g = L[i]; if (g.k > 0) { g.k = Math.min(1, g.k + dt * 2.6); continue; } if (g.vx !== undefined) { g.x += g.vx * dt; g.z += g.vz * dt; g.t += dt; if (g.t > 6) { g.k = 1; continue; } } d = Math.hypot(g.x - s.x, g.y - cy, g.z - s.z); if (d < m) { var u = 1 - Math.exp(-dt * (near ? 9 : 3.4) * (1 - d / m + 0.25)); g.x = lerp(g.x, s.x, u); g.y = lerp(g.y, cy, u); g.z = lerp(g.z, s.z, u); } if (d < r) { g.k = 0.01; got(g); } }
      for (i = 0; i < NH; i++) { g = W.hane[i]; if (!g.on) continue; if (g.k > 0) { g.k += dt * 1.4; if (g.k >= 1) g.on = 0; continue; } d = Math.hypot(g.x - s.x, g.y - cy, g.z - s.z); if (d < (near ? 5.5 : 9)) { g.k = 0.01; feather(i); } } }
    var tune = [0, 2, 4, 5, 7, 6, 4, 5, 7, 9, 10, 9]; function got(g) { W.got = (W.got || 0) + 1; SN.play('note', 0.5, null, null, g.n === undefined ? 4 + W.got % 8 : tune[g.n % tune.length] + 3); s.power = Math.min(1, s.power + 0.1); if (s.mode === 'fly') { s.y += g.still ? 0 : 0; F.boost(g.still ? 5 : 2.2, 1.1); } }
    function feather(i) { var r = W.run; if (r) r.hane |= 1 << i; sv.hane |= 1 << i; Z.keep(); SN.play('hane', 1); SP.fire('grab', [s.x, s.y + 1, s.z]); H.big('風の羽', count(sv.hane) + ' / ' + NH, 'jade'); }

    // ================= 区間 =================
    function enter(ph) { W.ph = F.phase = ph; W.pt = 0; F.waves = ph === 'high'; W.grain = grains(ph); showHane(); goal(ph); H.phase(ph); if (P.lead !== 'stop') P.lead = ph === 'dive' || ph === 'ride' ? 'away' : ph; if (MUS[ph] !== undefined) SN.music(MUS[ph]); } W.enter = enter;
    function goal(k) { H.goal(k ? UP.GOAL[k][0] : ''); } W.goal = goal;
    // 区切りから始める。re = やり直し
    W.from = function (cp, re) {
      var r = W.run, w; Z.wipe(); W.wait = 0; F.roam = false; st.sc = 'play'; H.menu(false); H.done(null); H.mode('play'); H.scene(false); H.skip(false); H.cut(false); H.hint(''); H.why(null); st.told = re && cp !== 'tie' ? st.told : {}; r.cp = cp;      // 糸の区間は、はじめの会話が「糸を切る」の合図につながるので、やり直しでも言いなおす
      if (re) { w = F.wide; F.wide = F.fails > 3 ? 1.5 : F.fails > 1 ? 1.25 : 1; if (F.wide > w) Z.later(0.9, function () { say(cp === 'dive' ? B.wide2 : B.wide); }); } else { F.fails = 0; F.wide = 1; }
      W.world('norm'); P.free(); P.guard = 1; P.kake = 'foot'; P.lead = cp; orb = [0, 0, 0]; W.can = 0; W.canR = false; W.reach = W.reach0 = false; H.count(null); if (cp !== 'nagi') R.reset(); SN.hush(0);
      if (cp === 'tie') { F.tether(); H.cut(false); enter('tie'); W.cutT = W.seen = 0; Z.shot('chase', re ? 0 : 1.6); H.hint('tether'); }
      else if (cp === 'dive') { W.world('after'); R.reset([1, 1, 1]); F.dive(); enter('dive'); P.lead = null; P.kake = W.sh = {}; P.close = 1; P.link.k = 1; Z.shot('dive', 0); H.hint('dive'); if (!re) { big('dive'); Z.later(0.5, function () { if (s.mode === 'dive') say(B.dive); }); } W.gn = 0; }
      else if (cp === 'ride') { W.world('after'); R.reset([1, 1, 1]); ride(); }
      else { F.place(cp, cp === 'nagi' ? 1 : cp === 'high' ? 1 : undefined); if (cp === 'nagi') { W.world('nagi'); R.reset(r.cut); R.act = true; R.wind(); R.L.forEach(function (q, i) { if (q.cut) { q.p = R.pt(i, 0.5); orb[i] = 9; } }); } enter(cp); if (cp === 'nagi') H.count(3 - R.n); Z.shot('chase', 0); if (!re) big(cp); hint(cp); SN.play('cloth', 0.7); C.yaw = s.yaw; }
      IDS.forEach(function (i) { P.stand(GS[i], 0); }); st.fl = re ? 0.7 : 0.9; save(); };
    function hint(cp) { H.hint(cp === 'nagi' ? 'nagi' : cp === 'high' ? 'high' : 'fly'); st.hintT = st.T; } W.hint = hint;
    function ride() { F.ride(); enter('ride'); P.lead = null; P.kake = 'hand'; P.close = 1; P.link.k = 1; P.link.h = 1.25; Z.shot('ride', 0); say(B.ride); } W.ride = ride;
    W.begin = function () { W.run = fresh('open'); st.told = {}; save(); Z.scene.run('open'); };
    W.cont = function () { var q = sv.s; if (!q) { W.begin(); return; } W.run = Object.assign(fresh(q.cp), q, { cut: q.cut.slice(), go: 1 }); if (q.cp === 'open') W.begin(); else W.from(q.cp); };
    W.pickup = function (cp) { W.run = fresh(cp); W.run.part = 1; W.from(cp); };      // クリアのあと：好きな区間から（段位は B まで）
    W.roam = function () { W.run = fresh('town'); W.run.go = 0; Z.wipe(); st.sc = 'play'; W.world('norm'); R.reset(); R.show = 0; P.guard = 0; P.free(); F.fails = 0; F.wide = 1; F.roam = true; F.place('free'); F.air.top = 320; F.air.ct = 320; H.menu(false); H.done(null); H.mode('play'); H.scene(false); H.skip(false); H.cut(false); H.why(null); W.ph = 'roam'; F.phase = 'roam'; F.waves = true; W.grain = []; W.run.hane = sv.hane; showHane(); goal('roam'); H.phase('roam'); P.lead = 'town'; P.kake = null; SN.music(2); SN.hush(0); Z.shot('chase', 0); C.yaw = s.yaw; IDS.forEach(function (i) { P.stand(GS[i], 0); }); st.fl = 0.8; H.hint('fly'); st.hintT = st.T; H.big('自由に飛ぶ', '風のある所を、好きなだけ'); };
    W.retry = function () { if (F.roam) { W.roam(); return; } W.from(W.run.cp === 'open' ? 'tie' : W.run.cp, true); };

    // ================= 起きた事 → 音・光・ひとこと =================
    function ring() { return S.pt(V.life.kite[0].m, S.RING); } function hip() { return [s.x, s.y + 0.9, s.z]; } function each(f) { IDS.forEach(function (id, i) { f(GS[id], i, id); }); }
    var ON = W.ON = {
      taut: function () { SN.play('taut', 0.9); C.jolt = Math.max(C.jolt, 0.5); },
      cut: function () { H.scene(true); H.cut(false); H.hint(''); goal(''); Z.later(0.5, function () { if (s.mode === 'cut') H.skip(true); }); H.hush(); say(B.go); SN.play('dash', 0.8); Z.shot('cut', 0.7); each(function (g, i) { g.play('tech1', { fade: 0.2, rate: i ? 0.60 : 0.80 }); g.my = 'cut'; g.face = 'auto'; }); },      // 二人の刃が、どちらも 0.8〜1.0 秒めに走る
      snap: function () { var p = ring(); X.snap(p); SN.play('slash', 1); SN.play('snap', 1); SN.music(null); st.hush = 1; st.fl = opt.calm ? 0.25 : 0.6; C.jolt = 1; SP.fire('burst', p, { r: 2.2 }); SP.fire('grab', p); each(function (g, i, id) { Z.fx(id, { k: 'ring', p: p, r: 2.4, sd: 3 }); }); Z.later(0.55, function () { if (s.mode !== 'cut') return; each(function (g) { g.my = 'fall'; g.play('land', { from: 0.44, fade: 0.28, rate: 0 }); g.face = 'surprise'; }); Z.shot('fall', 1.1); }); Z.later(1.0, function () { if (s.mode === 'cut') { H.hush(); say(B.drop); } }); },
      'catch': function () { st.hush = 0; SN.play('cloth', 1); SN.play('rise', 0.7); SN.music(0); C.jolt = 0.6; SP.fire('burst', [s.x, s.y - 0.5, s.z], { r: 3 }); H.hush(); say(B.got); Z.shot('chase', 1.5); each(function (g) { P.stand(g, 0.35); }); },
      free: function () { H.scene(false); H.skip(false); mark('town'); enter('town'); big('town'); hint('town'); if (once('tobi')) say(B.tobi); Z.later(2.6, function () { if (W.ph === 'town' && !s.on) say(B.town); }); },
      lift: function (e) { SN.play('lift', 0.9); if (F.roam) return; if (e.w === 1 && W.ph === 'town' && once('lift')) { H.hint('circle'); st.hintT = st.T; Z.later(0.8, function () { say(B.lift); }); } if (e.w === 2 && W.ph === 'town') { mark('cliff'); enter('cliff'); big('cliff'); H.hint('cliff'); st.hintT = st.T; Z.later(1.6, function () { say(B.cliff); }); } },
      leave: function (e) { SN.play('leave', 0.8); if (e.w === 1 && W.ph === 'town' && !W.reach && once('left' + Math.floor(W.run.t / 25))) say(B.left); },
      swap: function (e) { SN.play('swap', 0.9, null, IDS[e.front]); SP.fire('swap', hip()); each(function (g) { g.my = 'hop'; g.play('jump', { from: 0.42, fade: 0.10, rate: 1.0 }); }); },
      cross: function () { SN.play('power', 1); C.jolt = 0.9; st.fl = opt.calm ? 0.2 : 0.45; H.big('紅蒼交錯', '', 'gold'); H.hush(); H.say(0, 'せーのっ！', 0.9); H.say(1, '飛んで……！', 1.1); each(function (g, i, id) { g.my = 'power'; g.play('airtech', { from: 0.25, fade: 0.12, rate: 1.0 }); var f = UP.rel(s.yaw, 2.6, 0, 1.5), q = i ? 1 : -1; Z.fx(id, { k: 'cross', p: [s.x + f[0], s.y + f[1], s.z + f[2]], d: UP.rel(s.yaw, 0, q * 0.80, 0.60), s: 3.6, sd: 5 + i }); }); Z.shot('power', 0.5); Z.later(1.9, function () { if (s.mode === 'fly') Z.shot('chase', 0.9); }); },
      nocross: function () { SN.play('no', 0.8); }, far: function () { say(B.far); },
      gust: function () { SN.play('gust', 1); if (once('wave')) say(B.wave); var d = s.wdir, i; for (i = -2; i <= 2; i++) W.grain.push({ x: s.x + Math.sin(d) * 116 + Math.cos(d) * i * 5, y: s.y + 11 - Math.abs(i) * 1.2, z: s.z + Math.cos(d) * 116 - Math.sin(d) * i * 5, k: 0, vx: -Math.sin(d) * 33, vz: -Math.cos(d) * 33, t: 0 }); if (W.grain.length > 60) W.grain.splice(0, 20); },
      wave: function (e) { if (e.ok) { SN.play('waveok', 1); C.jolt = Math.max(C.jolt, 0.5); SP.fire('burst', hip(), { r: 3 }); W.waves = (W.waves || 0) + 1; if (once('waveok') || W.waves % 4 === 0) say(B.waveok); } else { SN.play('leave', 0.7); if (once('waveng' + (W.run.n || 0))) say(B.waveng); } },
      snared: function () { W.run.sn++; SN.play('taut', 1); SN.play('no', 0.6); C.jolt = 0.9; H.hush(); say(B.snare); H.cut('ほどく'); }, unsnare: function (e) { SN.play('snap', 0.9); SP.fire('burst', hip(), { r: 2 }); H.cut(false); if (e.by) C.jolt = 0.4; },
      warn: function () { SN.play('warn', 1); if (once('warn') || Math.random() < 0.34) say(B.warn); }, 'throw': function () { SN.play('throw', 1); }, dodge: function () { SN.play('dash', 0.5); if (once('dodge') || Math.random() < 0.4) say(B.dodge); }, linecut: function (e) { swing(); SN.play('slash', 0.9); SN.play('snap', 0.7); SP.fire('burst', e.p, { r: 1.6 }); if (once('line')) say(B.line); },
      stroke: function (e) { swing(e.p); SN.play('slash', 1); C.jolt = 0.7; Z.fx('kurenai', { k: 'ring', p: e.p, r: 3.0, sd: 4 }); }, shoot: function (e) { swing(e.p); SN.play('blade', 1); }, fray: function (e) { SN.play('fray', 1, null, null, e.hit); SP.fire('burst', e.p, { r: 1.4 }); },
      rope: function (e) {
        var r = W.run; r.cut[e.i] = 1; if (e.one) r.one++; F.fails = 0; F.wide = 1; SN.play('snap', 1); SN.play('back', 1, null, null, 3 - e.n); C.jolt = 1; st.fl = opt.calm ? 0.2 : 0.5; SP.fire('burst', e.p, { r: 4 }); SP.fire('grab', e.p); orb[e.i] = 0; H.count(e.n); SN.groups([R.L[0].cut, R.L[1].cut, R.L[2].cut]); SN.music(10); st.flowTo = [1, 0.5, 0.22, 0][e.n]; H.cut(false); save();
        if (e.n > 0) { if (e.many < 2 || e.i === W.lastRope) { H.hush(); say(B[e.w]); if (e.n === 1) say(B.two); } H.big('糸を、切った', 'のこり ' + e.n + '本', 'gold'); showHane(); } else { W.many = e.many; Z.later(0.0, function () { Z.scene.run('back'); }); } if (e.many > 1 && once('many')) { H.hush(); say(B.many); } },
      caught: function () { W.run.cp = 'ride'; F.fails = 0; save(); Z.scene.run('catch'); },
      land: function () { SN.play('soft', 1); Z.scene.run('end'); }, landed: function () { SN.play('cloth', 0.9); C.jolt = 0.4; if (Z.scene.on) Z.scene.sig.landed = 1; },
      down: function (e) { W.run.n++; H.cut(false); H.hint(''); SN.play('leave', 1); SN.hush(0.5); Z.shot('down', 0.9); H.hush(); each(function (g) { g.face = 'surprise'; }); save(); },
      settled: function () { SN.play('cloth', 1); if (s.why !== 'miss') { C.jolt = 0.45; SP.fire('dust', [s.x, s.y - 0.6, s.z]); } var w = UP.WHY[F.roam ? 'nolift' : s.why] || UP.WHY.away; H.why(F.roam ? '下に着いた' : w[0], F.roam ? 'もう一度、空へ' : w[1]); each(function (g) { g.face = 'smile'; }); say(B.again[F.fails % B.again.length]); W.wait = 2.6; }
    };
    // 糸を切る ひとふり：前の人が、刃をふる
    function swing(p) { var g = GS[IDS[s.front]]; g.my = 'swing'; g.play('tech1', { from: 0.12, fade: 0.08, rate: 1.7 }); g.face = 'shout'; g.end = Math.min(g.m.dur - 0.05, 0.95); }
    Z.hook = function (k) { if (k === 'pal') { W.pal = 1; SN.play('bird', 1); H.big('トンビと並んだ', '', 'gold'); say(B.pal); } };

    // ================= 毎こま =================
    W.tick = function (dt, q) {
      var ph = W.ph, need, u; if (st.sc !== 'play') return; W.pt += dt; if (W.run.go && !W.wait) W.run.t += dt;
      if (W.wait > 0) { W.wait -= dt; if (W.wait <= 0 || W.wait < 2.0 && q && (q.cut || q.cross || q.ok)) { W.wait = 0; W.retry(); } return; }
      pick(dt); if (F.roam) return; if (ph === 'nagi') orbs(dt);
      if (ph === 'tie') { if (W.pt > 1.2 && once('tie1')) say(B.tie); if (W.pt > 4.2 && s.mode === 'tether' && once('tobi')) { say(B.tobi); W.seen = W.pt + 5.9; } if (W.seen && W.pt > W.seen && s.taut >= 0.42 && once('taut')) { say(B.taut); W.cutT = W.pt + 3.7; } if (W.pt > 17 && !W.cutT) W.cutT = W.pt; if (W.cutT && W.pt > W.cutT && s.mode === 'tether' && once('cutask')) { say(B.cut); Z.later(sv.n ? 0.5 : 5.6, function () { if (s.mode === 'tether') { W.can = 1; H.cut('糸を切る'); goal('cut'); } }); } }
      else if (ph === 'town') { need = S.need(s.x, s.z, 1); if (s.on === 1 && s.y > 104 && once('noon')) say(B.noon); W.reach = s.mode === 'fly' && W.pt > 2 && (W.reach ? s.y > need - 8 : s.y > need + 3); if (W.reach && once('reach')) { SN.play('reach', 1); H.big('城山に届く高さ', '金色のしるしへ、滑ろう', 'jade'); say(B.reach); H.hint('fly'); st.hintT = st.T; } if (W.reach !== W.reach0) { W.reach0 = W.reach; goal(W.reach ? 'glide' : 'town'); P.lead = W.reach ? 'glide' : 'town'; } if (s.near < 420 && !s.front && s.th < 0.05 && once('heavy')) say(B.heavy); }
      else if (ph === 'cliff') { if (W.pt > 13 && once('three')) say(B.three); if (s.y > 214 && once('above')) say(B.above); if (s.mode === 'fly' && s.y > 234 && s.hz > 0.12) { mark('high'); enter('high'); big('high'); H.hint('high'); st.hintT = st.T; Z.later(1.4, function () { say(B.high); }); } }
      else if (ph === 'high') { if (s.y > 298 && once('cloud')) say(B.cloud); if (s.mode === 'fly' && s.y > 316) Z.scene.run('calm'); else if (s.mode === 'fly' && s.y < 214 && s.hz < 0.05) { enter('cliff'); } }
      else if (ph === 'nagi') { if (s.mode === 'fly' && !s.snare) { var c = R.tg, on = c && R.act; if (!!on !== W.canR) { W.canR = !!on; H.cut(on ? '糸を切る' : false); if (on) SN.play('note', 0.3, null, null, 9); } if (on && once(s.front ? 'blue' : 'red')) say(s.front ? B.blue : B.red); } }
      else if (ph === 'dive') { var d = s.dv; if (d && W.sh) { F.shard(W.sh); W.sh.k = 0.9; W.sh.roll = 0; W.sh.yaw = st.w * 2.2; W.sh.pit = Math.sin(st.w * 3.1) * 0.5; W.sh.lean = Math.sin(st.w * 2.3) * 0.7; } if (d && d.g < 22 && once('near' + W.run.n)) say(B.near); u = d ? Math.floor((60 - d.g) / 5) : 0; if (u > (W.gn || 0)) { W.gn = u; SN.play('note', 0.42, null, null, tune[u % tune.length] + 1); } }
      else if (ph === 'ride') { u = s.rd ? s.rd.u : 0; if (u > 205 && once('gate')) { H.hush(); say(B.gate); } if (u > 286 && once('up')) { H.hush(); say(B.up); } if (u > 246 && once('torii')) SN.play('gate', 1); } };

    // ================= 評価 =================
    //   行：[名前, 書き方, ◆ 0〜3]
    W.grade = function () { var r = W.run, h = count(r.hane), t = Math.round(r.t), m = [t < 330 ? 3 : t < 450 ? 2 : t < 660 ? 1 : 0, r.n === 0 ? 3 : r.n < 3 ? 2 : r.n < 6 ? 1 : 0, r.sn === 0 ? 3 : r.sn < 2 ? 2 : r.sn < 4 ? 1 : 0, h >= 10 ? 3 : h >= 6 ? 2 : h >= 3 ? 1 : 0, r.one], n = m.reduce(function (a, b) { return a + b; }, 0), k = n >= 13 ? 4 : n >= 10 ? 3 : n >= 7 ? 2 : n >= 4 ? 1 : 0; if (r.part) k = Math.min(k, 2); return { rank: RANKS[k], total: n, time: t, down: r.n, snare: r.sn, hane: h, one: r.one, part: r.part ? 1 : 0, m: m }; };
    // かけらを つかんだ所で 1 度、結びの後に もう 1 度、本体へ知らせる
    W.result = function () { Z.post('result', { data: W.grade() }); };
    W.finish = function () { var g = W.grade(), b = sv.best; sv.n++; if (!g.part && (!b || RANKS.indexOf(g.rank) > RANKS.indexOf(b.r) || g.rank === b.r && g.time < b.t)) sv.best = { r: g.rank, t: g.time }; W.run.go = 0; W.last = g; if (!g.part) sv.s = null; Z.keep(); if (Z.EMB) { W.sent = st.T; Z.post('clear', { data: g }); } else done(g); };
    W.stay = function () { st.white = 0; done(W.last); };      // 本体が閉じなかったときは、自分で結果を出す
    function done(g) { st.sc = 'done'; W.sent = 0; H.scene(false); H.done(g, sv); SN.play('rank', 0.8); }
    W.ORDER = ORDER; W.fresh = fresh; return W;
  };
})(typeof window !== 'undefined' ? window : globalThis);

// 志布志「紅い月へ」: 動き（moon_core の S）を 3D の絵にする。W.prep(区間) = 用意の手順、W.start(S)、W.event(e, S)、W.draw(S, dt, o)
//   カメラ・空・海・雲・地面・みぞ・トンネル・船・僚機・敵・弾・光線・取る物・照準の印
(function (root) {
  'use strict';
  var M = root.MOON, V = M.v, G = M.gl, F = M.fx, PI = Math.PI, W = M.scene = { t: 0 }, MS = {}, SKYS = {}, clamp = M.clamp, lerp = M.lerp, ss = M.ss, damp = M.damp, B0 = M.BASE, R = M.rng(4321), BK = M.basis(PI, 0, 0);
  var RED = [1, 0.17, 0.23], BLU = [0.2, 0.55, 1], GOLD = [1, 0.5, 0.16], SC = 0.56;      // SC = 船の大きさ
  W.C = { p: [0, 6, -21], b: B0, x: 0, y: 3, bo: 0, fov: 0.96, cl: 0, cine: null, out: 0, sh: 0, seaK: 1, wt: 0 };

  // ---------------------------------------------------------------- 形と空の用意
  function flip(d) {      // 左右を入れかえた形
    var v = d.v.slice(0), f = new Float32Array(v), b = new Int8Array(v), i, n = v.byteLength / 24, x = d.i.slice(); for (i = 0; i < n; i++) { f[i * 6] = -f[i * 6]; b[i * 24 + 12] = -Math.max(-127, b[i * 24 + 12]); } for (i = 0; i < x.length; i += 3) { var t = x[i + 1]; x[i + 1] = x[i + 2]; x[i + 2] = t; }
    var o = {}, k; for (k in d) o[k] = d[k]; o.v = v; o.i = x; o.lo = [-d.hi[0], d.lo[1], d.lo[2]]; o.hi = [-d.lo[0], d.hi[1], d.hi[2]]; return o;
  }
  function mesh(n) { var m = MS[n]; if (m) return m; var b = n.replace(/[~#]$/, ''), c = n.slice(-1), d = M.build[b](); return MS[n] = c === '~' ? G.mesh(flip(d), { name: n }) : c === '#' ? G.mesh(d, { name: n, fx: true }) : G.mesh(d, { name: n, fx: /^fx/.test(n) }); }
  W.mesh = mesh;
  var SKY = {
    sea: { zen: [0.006, 0.008, 0.03], mid: [0.03, 0.018, 0.07], hor: [0.23, 0.055, 0.10], gnd: [0.02, 0.01, 0.03], star: 1, starK: 1, neb: 0.55, nebA: [0.10, 0.02, 0.06], nebB: [0.04, 0.03, 0.14], glowC: [0.9, 0.12, 0.12], glowD: [0, 0.32, 1], seed: 3 },
    dawn: { zen: [0.02, 0.05, 0.16], mid: [0.16, 0.12, 0.26], hor: [0.95, 0.42, 0.22], gnd: [0.10, 0.06, 0.08], star: 0.25, starK: 0.4, neb: 0.5, nebA: [0.35, 0.12, 0.10], nebB: [0.10, 0.10, 0.24], glowC: [1.6, 0.7, 0.3], glowD: [0.2, 0.04, 1], seed: 21 },
    space: { zen: [0.002, 0.002, 0.007], mid: [0.003, 0.003, 0.009], hor: [0.004, 0.004, 0.012], gnd: [0.003, 0.003, 0.01], star: 1.5, starK: 1.5, neb: 1, nebA: [0.16, 0.02, 0.05], nebB: [0.03, 0.05, 0.2], glowC: [0.22, 0.03, 0.05], glowD: [0.3, 0.12, 1], seed: 7, starLow: 2 },
    light: { zen: [0.002, 0.005, 0.016], mid: [0.004, 0.012, 0.034], hor: [0.005, 0.016, 0.04], gnd: [0.002, 0.008, 0.024], star: 1.5, starK: 1.4, neb: 1.3, nebA: [0.02, 0.10, 0.30], nebB: [0.07, 0.03, 0.24], glowC: [0.3, 0.05, 0.06], glowD: [0.1, 0.1, 1], seed: 11, starLow: 2 },
    moon: { zen: [0.002, 0.002, 0.006], mid: [0.008, 0.004, 0.010], hor: [0.15, 0.024, 0.032], gnd: [0.07, 0.010, 0.014], star: 1.5, starK: 1.2, neb: 0.6, nebA: [0.12, 0.02, 0.04], nebB: [0.03, 0.03, 0.12], glowC: [0.45, 0.07, 0.06], glowD: [0.1, 0.02, 1], seed: 5 },
    fort: { zen: [0.03, 0.010, 0.014], mid: [0.12, 0.028, 0.026], hor: [0.19, 0.045, 0.036], gnd: [0.05, 0.014, 0.018], neb: 0.4, nebA: [0.3, 0.06, 0.03], nebB: [0.2, 0.03, 0.06], glowC: [0.5, 0.11, 0.07], glowD: [0, 0.05, 1], seed: 9 }
  };
  W.SKY = SKY; var SEN = { bay: ['sea', 'space'], run: ['space'], fleet: ['space'], belt: ['space'], light: ['light'], valley: ['moon', 'fort'], core: ['fort'], escape: ['fort', 'moon'], port: ['sea'], space: ['space'], fork: ['space'], home: ['dawn'] };
  var COM = ['blockade','farA','farB','bowWreck','sternWreck', 'picket', 'ship', 'fxSph', 'rock1', 'rock2', 'rock3', 'rock4', 'deb1', 'deb2', 'deb3', 'itFrag', 'itHeal', 'itKit', 'itCross', 'manta', 'skiff', 'missile'], NEED = {
    bay: ['quay', 'crane', 'boxes', 'lhouse', 'buoy', 'ferry', 'isle', 'palm', 'searock', 'drone', 'fighter', 'patrol', 'rammer', 'stealer', 'mboat', 'gunship', 'harpyB', 'harpyWR', 'harpyWL', 'harpyE', 'harpyC', 'gerT', 'gerG'],
    run: ['tunH', 'tunM', 'escort', 'escF', 'escB', 'gerF', 'gerB', 'gerT', 'gerG', 'cetusH', 'shira', 'shiraF', 'drone', 'fighter', 'stealth', 'stealth#', 'rammer', 'mboat', 'gunship', 'turB', 'turH'], fleet: ['fighter', 'stealth', 'stealth#', 'mboat', 'escort', 'cetusH', 'cetusD', 'gen', 'core', 'turB', 'turH', 'shira', 'shiraF', 'tobi', 'gerF', 'gerB', 'gerT', 'gerG'],
    belt: ['tunR', 'rock1h', 'rock2h', 'rock3h', 'rock4h', 'drone', 'fighter', 'miner', 'mine', 'turB', 'turH', 'trooper', 'shieldp', 'rammer', 'stealth', 'stealth#', 'mboat', 'crabB', 'crabSR', 'crabSL', 'crabA', 'crabC1', 'crabC2', 'core', 'escort', 'escF', 'escB', 'gerT', 'gerG', 'shira', 'shiraF'], light: ['ice1', 'ice2', 'ring', 'drone', 'fighter', 'stealth', 'stealth#', 'rammer', 'mboat', 'gunship', 'hydH', 'hydS', 'hydB', 'escort', 'escF', 'escB', 'gerT', 'gerG'],
    valley: ['gnd1', 'gnd2', 'gnd3', 'gndf1', 'gndf2', 'gndf3', 'shira', 'shiraF', 'spire', 'dome', 'trw1', 'trw2', 'trw3', 'trf', 'tun', 'fort', 'beam', 'pil', 'gate', 'gate~', 'fence', 'walker', 'leg', 'turB', 'turH', 'drone', 'fighter', 'gunship', 'rammer', 'trooper', 'shieldp', 'hills'], core: ['furB', 'furA', 'furG', 'furO', 'furW', 'furF', 'core', 'drone'], escape: ['tun', 'beam', 'pil', 'gate', 'gate~', 'ring', 'gnd1', 'gnd2', 'gnd3', 'gndf1', 'gndf2', 'gndf3', 'fort', 'spire', 'hills', 'gerT', 'gerG', 'shira', 'shiraF'],
    port: ['quay', 'crane', 'boxes', 'lhouse', 'buoy', 'ferry', 'patrol', 'wasen', 'hanacard'], space: [], fork: ['rock1', 'rock2', 'rock3', 'rock4', 'ring'], home: ['quay', 'crane', 'boxes', 'lhouse', 'buoy', 'ferry', 'isle', 'wasen']
  };
  W.prep = function (id) {      // まだ無い物だけを作る。1 つ = 1 コマで進められる大きさ
    var a = []; if (!W.baked) { W.baked = 1; G.bakes.forEach(function (f) { a.push(f); }); if (M.earthMap) { a.push(function () { G.bakeEarth(M.earthMap()); }); a.push(function () { G.bakeLand(M.landMap()); }); } G.readies().forEach(function (f) { a.push(f); }); }
    SEN[id].forEach(function (s) { if (!SKYS[s]) { SKYS[s] = 1; a.push(function () { G.bakeSky(s, SKY[s]); }); } }); COM.concat(NEED[id] || [], W.dodge ? W.dodge.meshes : []).forEach(function (n) { if (!MS[n]) { a.push(function () { mesh(n); }); } }); return a;
  };

  // ---------------------------------------------------------------- はじめ
  W.start = function (S) {
    W.breakups=[];W.cetusDown=null; if (W.war) W.war.start(S);
    var C = W.C, P = S.P; F.clear(); C.x = P.x * 0.72; C.y = P.y * 0.7 + 3; C.bo = 0; C.cl = 0; C.cine = null; C.out = 0; C.wt = 0; C.b = S.mode === 'free' ? P.b : B0; C.dead = 0; C.tr = [[], []]; C.et = 0; W.t = 0; C.dust = []; C.cloud = []; C.gone = 0; C.look = 0; C.bank = 0; C.p0 = null; C.cw = 0; C.fp = null; C.fpk = 0; W.hot = 3; var i;
    for (i = 0; i < 46; i++) C.dust.push({ x: R.r(-70, 70), y: R.r(-40, 46), z: S.z + R.r(-20, 300), k: R(), w: R.r(0.03, 0.09) });
  };

  // ---------------------------------------------------------------- カメラ
  function fovFor(v) { var a = G.R.w / G.R.h, t = Math.tan(v / 2); return a >= 1.6 ? v : 2 * Math.atan(Math.min(1.25, t * 1.6 / a)); }
  function P0(S) { return S.P.boost; }
  function dim(P) { return P.reel && P.reel.k > 0.5 ? 0.45 : 1; }      // のけぞりのあいだは、当たった光をおさえて、船の姿を見せる
  function camera(S, dt) { camera0(S, dt); if (W.war) W.war.camera(S, dt); if (W.dodge) W.dodge.cam(S, dt); }
  function camera0(S, dt) {
    if (S.cam) { var K = W.C, q0 = S.cam; K.p = q0.p; K.v = M.look(V.sub(q0.a, q0.p)); K.fov = q0.f; K.bo = damp(K.bo, P0(S) ? 1 : 0, 3, dt); K.cw = 1; return; }
    var C = W.C, P = S.P, b, p, bo = P.boost ? 1 : P.brake ? -0.55 : 0; C.bo = damp(C.bo, bo, 3.4, dt); C.bank = damp(C.bank, P.roll, 5, dt); C.sh = F.shake + (S.shakeE || 0) + (S.flame || 0) * 0.35 + (P.boost ? 0.06 : 0); var sx = (Math.sin(W.t * 61) + Math.sin(W.t * 37.3)) * 0.13 * C.sh, sy = (Math.sin(W.t * 53.7) + Math.cos(W.t * 43.1)) * 0.13 * C.sh;
    // 炉を破壊した後だけ艦の側方へカット。最終爆発と区間終了の間も構図を保つ。
    if(S.id==='fleet'&&S.boss&&S.boss.dead&&W.cetusDown===null)W.cetusDown=S.t-S.boss.dt;
    if(S.id==='fleet'&&W.cetusDown!==null){
      var age=S.t-W.cetusDown,u=clamp(age/4.6,0,1),angle=.77+u*.57;
      var dist=(365+u*124)*clamp(1.17*G.vh/G.vw,1,1.86);
      C.p=[Math.sin(angle)*dist,119+u*49,-Math.cos(angle)*dist];
      C.v=M.rollB(M.look(V.sub([sx*5,4-3*age+sy*5,0],C.p)),.085-.14*u);
      C.cw=1;C.fov=.89+u*.075;return;
    }
    if (S.mode === 'free') {
      C.cw = 0;      // 見せ場のカメラは、このあと W.war.camera が上書きする
      if (P.acro && P.acro.k === 'loop') { if (!C.p0) C.p0 = C.b; C.b = M.mixB(C.b, C.p0, 1 - Math.exp(-3 * dt)); p = V.mad(V.mad([P.x, P.y, P.z], C.b.f, -27), C.b.u, 6); C.fp = C.fp ? V.lerp(C.fp, p, 1 - Math.exp(-5 * dt)) : p; p = C.fp; }
      else { C.p0 = null; C.b = M.mixB(C.b, P.b, 1 - Math.exp(-(P.acro ? 3.4 : 5.2) * dt)); p = V.mad(V.mad([P.x, P.y, P.z], C.b.f, -20 - C.bo * 3.5), C.b.u, 4.4); if (C.fp && C.fpk > 0) { C.fpk -= dt; p = V.lerp(p, C.fp, C.fpk / 0.5); } }
      if (P.acro) C.fpk = 0.5; b = M.rollB(C.b, P.roll * 0.12); p = V.mad(V.mad(p, b.r, sx), b.u, sy);
    } else {
      C.x = damp(C.x, P.x * 0.72, 9, dt); C.y = damp(C.y, P.y * 0.70 + 3.1, 9, dt); p = [C.x + sx, C.y + sy, S.z - 20.5 - C.bo * 3.6]; b = M.basis(P.x * 0.0045 + P.ax * 0.10, 0.05 - P.ay * 0.09 - P.y * 0.002, C.bank * 0.11 + sx * 0.02);
      var q = C.cine; if (q) {      // 決めた動きのカメラ（ふりむいて地球を見る・要塞をふりかえる）
        q.t += dt; var u = q.t / q.T; if (u >= 1) C.cine = null; else { var w = M.io(clamp(u / 0.3, 0, 1)) * (1 - M.io(clamp((u - 0.78) / 0.22, 0, 1))), y2 = q.yaw * w, b2 = M.basis(y2 + Math.sin(u * 3) * 0.06, q.pitch * w + 0.05 * (1 - w), 0), at = [P.x, P.y, S.z]; p = V.lerp(p, V.add(V.mad(V.mad(at, b2.f, -q.d), b2.u, q.h || 2.4), V.mul(b2.r, q.sx || 0)), w); b = M.mixB(b, b2, w > 0.02 ? 1 : w * 50); C.cw = w; }
      } else C.cw = 0;
    }
    C.p = p; C.v = b; C.fov = damp(C.fov, 0.96 + C.bo * 0.13 + (P.crossT > 0 ? 0.10 : 0) - F.kick * 0.05 + (W.dodge ? W.dodge.fov(S) : 0), 5, dt);
  }
  W.cine = function (o) { W.C.cine = Object.assign({ t: 0, T: 6, yaw: PI, pitch: 0, d: 24 }, o); };

  // ---------------------------------------------------------------- 区間ごとの、光・空・もや
  function env(S) {
    var C = W.C, id = S.id, dk = S.dark || 0, E = { time: W.t, sunD: [0.42, 0.72, -0.52], sunC: [1.45, 1.42, 1.62], up: [0.17, 0.19, 0.32], dn: [0.17, 0.05, 0.085], envK: 1.25, stars: 1, bend: [0, 0, 60, 0], fog: [0, 0, 0, 0], fogC: [0, 0, 0], post: { bloom: 0.46, sat: 1.08 }, far: 5200, near: 0.8 }, P = S.P, moon = { d: [0.10, 0.27, 1], ang: 0.17, tint: [1.25, 0.13, 0.12], blue: [0.05, 0.22, 0.8], sun: [-0.75, 0.5, -0.35], amb: 0.09, vein: 0.5 };
    if (id === 'bay') {
      var hi = ss(500, 2200, S.alt), low = 1 - ss(20, 400, S.alt); C.cl = damp(C.cl, clamp((S.altV || 0) / 60, 0, 1), 1.2, W.dt); var th = C.cl * 0.24 + hi * 0.10, scl = Math.max(1, S.alt / 330); E.skyA = 'sea'; E.skyB2 = 'space'; E.skyMix = dk; E.envSlot = dk > 0.8 ? 'space' : 'sea'; E.skyB = M.basis(0, -th, 0); E.stars = 0.45 + dk * 0.6; E.bend = [0, -th / (2340 * scl), 130, 0]; E.envK = lerp(1.2, 1.35, dk);
      E.fog = [lerp(0.00078, 0.00042, hi), lerp(260, 700, hi), 0, 0]; E.fogC = [0.15 * (1 - dk), 0.048 * (1 - dk) + 0.01, 0.10 * (1 - dk) + 0.03]; moon.d = [0.10, lerp(0.27, 0.15, C.cl), 1]; moon.ang = lerp(0.17, 0.21, dk); E.moon = moon;
      if (!C.out) E.sea = { y: -S.alt, off: S.z, scl: scl, moonC: [1.0, 0.16, 0.2], deep: [0.010 + low * 0.004, 0.018, 0.05], ship: [P.x, P.y + S.alt, P.z], land: { x: M.LAND_BOX.x, z: M.LAND_BOX.z + 3300 + Math.max(0, S.z - 3200) * 0.66, w: M.LAND_BOX.w, h: M.LAND_BOX.h, k: ss(560, 1000, S.alt) }, cloud: ss(520, 900, S.alt) };
      else E.earth = earth([0, -1, 0.20], 1.27, 0.0); E.far = 2600 * scl + 400; if (S.flame > 0) { E.post.fade = 0.34 * S.flame * (0.8 + 0.2 * Math.sin(W.t * 31)); E.post.fadeC = [1, 0.52, 0.24]; E.fogC = V.lerp(E.fogC, [0.8, 0.25, 0.08], S.flame); }
    } else if (id === 'fleet' || id === 'run') { E.skyA = 'space'; moon.d = [0.22, 0.30, 1]; moon.ang = 0.27; moon.blue = [0.045, 0.19, 0.7]; E.moon = moon; E.earth = earth([-0.42, -0.80, 0.30], 0.92, 0.35); E.sunD = [-0.62, 0.6, -0.42]; E.sunC = [1.9, 1.78, 1.62]; E.up = [0.13, 0.13, 0.20]; E.dn = [0.09, 0.14, 0.26]; if (id === 'run') { E.bend = [S.bend[0] * 3e-4, 0, 60, 4e-6]; var hv = ss(S.cave[0] - 40, S.cave[0] + 90, S.z) * (1 - ss(S.cave[1] - 150, S.cave[1] + 6, S.z)); if (hv > 0) { E.sunC = V.mul(E.sunC, 1 - hv * 0.66); E.up = V.lerp(E.up, [0.20, 0.16, 0.17], hv); E.dn = V.lerp(E.dn, [0.17, 0.08, 0.06], hv); E.fog = [0.0021 * hv, 100, 0, 0]; E.fogC = [0.055 * hv, 0.024 * hv, 0.022 * hv]; } } }
    else if (id === 'belt') { E.skyA = 'space'; moon.d = [0.24, 0.26, 1]; moon.ang = 0.33; moon.blue = [0.035, 0.15, 0.55]; moon.lum = 0.6; E.moon = moon; E.sunD = [-0.55, 0.62, -0.5]; E.sunC = [1.95, 1.62, 1.42]; E.dn = [0.20, 0.05, 0.06]; E.fog = [0.0011, 190, 0, 0]; E.fogC = [0.10, 0.022, 0.03]; E.bend = [S.bend[0] * 3e-4, S.bend[1] * 3e-4, 60, 4e-6]; var cv = S.cave ? ss(S.cave[0] - 90, S.cave[0] + 110, S.z) * (1 - ss(S.cave[1] - 170, S.cave[1] + 10, S.z)) : 0; if (cv > 0) { E.sunC = V.mul(E.sunC, 1 - cv * 0.62); E.up = V.lerp(E.up, [0.10, 0.10, 0.20], cv); E.dn = V.lerp(E.dn, [0.17, 0.05, 0.05], cv); E.fog = [lerp(0.0011, 0.0019, cv), lerp(190, 110, cv), 0, 0]; E.fogC = V.lerp(E.fogC, [0.05, 0.012, 0.022], cv); } }
    else if (id === 'light') { E.skyA = 'light'; moon.d = [0.05, 0.20, 1]; moon.ang = 0.38; moon.blue = [0.035, 0.16, 0.6]; moon.lum = 0.5; E.moon = moon; E.sunD = [0.3, 0.7, -0.55]; E.sunC = [1.1, 1.45, 2.0]; E.up = [0.12, 0.22, 0.42]; E.dn = [0.05, 0.13, 0.30]; E.fog = [0.0010, 230, 0, 0]; E.fogC = [0.01, 0.035, 0.09]; E.bend = [S.bend[0] * 3.4e-4, S.bend[1] * 3.4e-4, 60, 4e-6]; }
    else if (id === 'valley' || id === 'escape') {
      var ins = id === 'valley' ? ss(5480, 5640, S.adv) : 1 - ss(3560, 3640, S.adv), tr = id === 'valley' ? ss(2440, 2600, S.adv) : 0; E.skyA = 'moon'; E.envSlot = ins > 0.5 ? 'fort' : 'moon'; E.sunD = [-0.5, 0.62, -0.42]; E.sunC = V.mul([1.85, 1.42, 1.34], 1 - ins * 0.72); E.up = V.lerp([0.13, 0.095, 0.15], [0.18, 0.085, 0.075], ins); E.dn = V.lerp([0.15, 0.045, 0.055], [0.14, 0.045, 0.035], ins); E.envK = 1.15; E.fog = [lerp(0.00125, 0.0016, ins), lerp(170, 90, ins), 0, 0]; E.fogC = V.lerp([0.13, 0.027, 0.036], [0.075, 0.018, 0.016], ins); E.bend = [S.bend[0] * 2.6e-4, 0, 60, 4e-6];
      E.earth = earth([0.18, 0.21, 1], 0.075, 0.5); E.shadow = { c: [P.x * 0.5, -4, S.z + 52], r: 74, d: 260 }; E.stars = 1 - ins; if (id === 'valley') { E.sunD = V.norm(V.lerp([-0.5, 0.62, -0.42], [-0.30, 0.9, -0.34], tr)); }
    } else if (id === 'core') { var B = S.boss, rg = B ? B.rage : 1; E.skyA = 'fort'; E.stars = 0; E.envK = 1.3; E.sunD = [0.25, 0.75, -0.6]; E.sunC = [0.95, 0.72, 0.62]; E.up = [0.24, 0.11, 0.095]; E.dn = [0.17, 0.055, 0.05]; E.fog = [0.0021, 90, 0, 0]; E.fogC = V.lerp([0.13, 0.035, 0.028], [0.05, 0.07, 0.17], rg); }
    else if (id === 'port') { E.skyA = 'sea'; E.stars = 0.8; moon.d = [0.12, 0.27, 1]; moon.ang = 0.22; moon.blue = [0.07, 0.30, 1.1]; E.moon = moon; E.sunD = S.key || [0.42, 0.72, -0.52]; E.sunC = [1.5, 1.45, 1.7]; E.up = [0.20, 0.21, 0.36]; E.fog = [0.0011, 110, 0, 0]; E.fogC = [0.15, 0.048, 0.10]; E.sea = { y: -S.alt, off: 0, scl: 1, moonC: [1.0, 0.16, 0.2], deep: [0.014, 0.018, 0.05], ship: [P.x, P.y + S.alt, P.z] }; E.far = 2600; E.shadow = { c: [2, 0, 8], r: 26, d: 90 }; }
    else if (id === 'space') { var sv = S.fx.v; E.skyA = 'space'; moon.d = [0.10, 0.17, -1]; moon.ang = 0.30; moon.blue = [0, 0, 0]; moon.lum = 0.85; moon.sun = [-0.6, 0.5, 0.5]; E.moon = moon; E.earth = earth([0.16, -0.22, 1], 0.42, 0.35); E.sunD = S.key || [-0.62, 0.6, -0.42]; E.sunC = V.mul([1.9, 1.78, 1.62], 1 - sv * 0.7); E.up = [0.13, 0.15, 0.24]; E.dn = [0.09, 0.14, 0.26]; if (sv > 0.01) { E.post.fade = sv * 0.72; E.post.fadeC = [0.05, 0, 0.01]; E.post.ca = sv * 0.01; } }
    else if (id === 'fork') { E.skyA = 'space'; moon.d = [0, 0.13, 1]; moon.ang = 0.24; moon.blue = [0.05, 0.22, 0.8]; E.moon = moon; E.sunD = [-0.4, 0.62, -0.67]; E.sunC = [1.75, 1.55, 1.5]; E.up = [0.15, 0.13, 0.22]; E.dn = [0.14, 0.05, 0.10]; }
    else if (id === 'home') { E.skyA = 'dawn'; E.stars = 0.2; E.sunD = S.key || [0.36, 0.62, -0.70]; E.sunC = [1.7, 1.32, 1.12]; E.up = [0.34, 0.33, 0.50]; E.dn = [0.30, 0.17, 0.17]; E.fog = [0.00095, 160, 0, 0]; E.fogC = [0.46, 0.25, 0.24]; E.sea = { y: -S.alt, off: S.part === 2 ? S.t * 46 : 0, scl: S.part === 2 ? 1.4 : 1, moonC: [1.5, 0.72, 0.38], refD: [0.2, 0.09, 1], deep: [0.03, 0.055, 0.10], ship: [P.x, P.y + S.alt, P.z] }; E.far = 3400; moon.d = [0.74, 0.44, 1]; moon.ang = 0.085; moon.blue = [0, 0, 0]; moon.lum = 0.55; moon.amb = 0.25; E.moon = moon; if (S.part === 3) E.shadow = { c: [2, 0, 8], r: 26, d: 90 }; }
    if (!E.shadow && G.q >= 1) E.shadow = { c: [P.x, P.y, P.z + (S.mode === 'free' ? 0 : 6)], r: 20, d: 90, k: 0.9 };
    E.post.blur = Math.max(0, C.bo) * 0.085 + (S.flow || 0) * 0.04 + (W.dodge ? W.dodge.fast(S) * 0.025 : 0) + F.kick * 0.05 + (S.flame || 0) * 0.05; E.post.flash = F.flash; if (P.flash > 0) { E.post.ca = P.flash * 0.014; E.post.flash = V.add(F.flash, [P.flash * 0.16 * dim(P), 0, 0.01 * P.flash]); }
    return E;
  }
  function earth(d, ang, day) { var D = V.norm(d), b = M.basis(130.5 * PI / 180 + 0.15, 0, 0); return { d: D, ang: ang, rot: EROT, sun: [-0.55, 0.62, -0.52], k: 1.15, amb: 0.1 }; }
  // 地球の向き: 見ている面のまん中に、日本の南が来るように回す
  var EROT = (function () { var lo = 134 * PI / 180, la = 20 * PI / 180, f = [Math.sin(lo) * Math.cos(la), Math.sin(la), Math.cos(lo) * Math.cos(la)], b = M.look(V.mul(f, -1)); return { r: [b.r[0], b.u[0], b.f[0]], u: [b.r[1], b.u[1], b.f[1]], f: [b.r[2], b.u[2], b.f[2]] }; })();

  // ---------------------------------------------------------------- 地形
  function hsh(a, b) { return M.h1(a * 7919 + b * 104729); }
  var ROT = [B0, M.basis(PI / 2, 0, 0), BK, M.basis(-PI / 2, 0, 0)];
  function terrain(S) {
    var y = -S.alt, z0 = S.z; S.env.forEach(function (e) {
      var i, j, a, b, x; if (e.k === 'ground') { a = Math.floor(Math.max(e.a, z0 - 140) / 200); b = Math.floor(Math.min(e.b - 1, z0 + 1250) / 200); for (j = a; j <= b; j++) for (i = -3; i <= 3; i++) { var dz = j * 200 + 100 - z0; if (Math.abs(i) * 200 - 160 > Math.max(0, dz + 120) * 1.15 + 60) continue; var h = hsh(i + 50, j + 9); G.put(mesh((dz > 430 ? 'gndf' : 'gnd') + (1 + Math.floor(h * 3))), ROT[Math.floor(h * 97) % 4], [i * 200, y, j * 200 + 100], 1, { c: [1, 1, 1] }); } G.put(mesh('hills'), B0, [0, y - 6, Math.min(e.b + 260, z0 + 1330)], [1.5, 1.1, 1], { c: [2.4, 0.62, 0.62], e: 0 }); }
      else if (e.k === 'trench') { a = Math.floor((Math.max(e.a, z0 - 60) - e.a) / 60); b = Math.floor((Math.min(e.b - 1, z0 + 900) - e.a) / 60); for (j = a; j <= b; j++) { var zz = e.a + j * 60 + 30; G.put(mesh('trw' + (1 + Math.floor(hsh(3, j) * 3))), B0, [-23.5, y, zz], 1); G.put(mesh('trw' + (1 + Math.floor(hsh(5, j) * 3))), BK, [23.5, y, zz], 1); G.put(mesh('trf'), j % 2 ? B0 : BK, [0, y, zz], 1); } if (z0 < e.a + 10) for (i = 0; i < 6; i++) [-1, 1].forEach(function (s) { G.put(mesh('trw' + (1 + (i + (s > 0 ? 1 : 0)) % 3)), ROT[1], [s * (53 + i * 60), y, e.a + 1], 1); }); }
      else if (e.k === 'tunnel') { a = Math.floor((Math.max(e.a, z0 - 40) - e.a) / 40); b = Math.floor((Math.min(e.b - 1, e.m && z0 < e.a - 260 ? e.a + 480 : z0 + 760) - e.a) / 40); if (z0 < e.a - 1500) b = a - 1;      /* 外から近づくときは、口の中だけを先に描く */ for (j = a; j <= b; j++) G.put(mesh(e.m || 'tun'), j % 2 ? B0 : BK, [0, e.y === undefined ? y : e.y, e.a + j * 40 + 20], 1); if (S.id === 'valley' && z0 < e.a + 40) G.put(mesh('fort'), B0, [0, y, e.a + 32], 1); if (S.id === 'escape' && z0 > e.b - 900) G.put(mesh('fort'), BK, [0, y, e.b - 30], 1); }
    });
  }
  function dust(S, E) {      // 流れる細かな光（速さの感じ）
    if (S.mode === 'free') { var P = S.P, i2; for (i2 = 0; i2 < 34; i2++) { var h = hsh(i2, 1) * 90, g = hsh(i2, 2) * 90, k = hsh(i2, 3) * 90, x = P.x + ((h - P.x) % 90 + 90) % 90 - 45, y = P.y + ((g - P.y) % 90 + 90) % 90 - 45, z = P.z + ((k - P.z) % 90 + 90) % 90 - 45, l = P.sp * 0.028; G.strk(x, y, z, x - P.b.f[0] * l, y - P.b.f[1] * l, z - P.b.f[2] * l, 0.035, 0.02, 0.6, 0.7, 1, 0.5, 5); } return; }
    if (S.id === 'core') return; var C = W.C, c = S.id === 'light' ? [0.35, 0.75, 1.4] : S.id === 'bay' ? (S.dark > 0.5 ? [0.6, 0.65, 0.9] : [0.7, 0.5, 0.66]) : S.id === 'run' && !S.inside() ? [0.6, 0.72, 1.0] : [0.8, 0.42, 0.36], n = S.id === 'light' ? 46 : 30, i, L = S.v * 0.085; for (i = 0; i < n; i++) { var d = C.dust[i]; if (d.z < S.z - 24) { d.z = S.z + 300 + d.k * 40; d.x = S.P.x * 0.6 + R.r(-64, 64); d.y = R.r(-36, 44); } if (S.id === 'bay' && d.y < -S.alt + 1) continue; if ((S.id === 'valley' || S.id === 'escape') && (Math.abs(d.x) > 21 || d.y < -11)) continue; var a = ss(0, 70, S.z + 300 - d.z) * ss(4, 46, d.z - C.p[2]) * 0.5; if (a < 0.02) continue; G.strk(d.x, d.y, d.z, d.x, d.y, d.z + L, d.w * 0.42, d.w * 0.42, c[0], c[1], c[2], a, 5); }
  }
  function clouds(S) {      // 雲をつきぬける
    var C = W.C, i, c; if (S.alt < 60 || S.alt > 1300) return; if (!C.cloud.length) for (i = 0; i < 54; i++) C.cloud.push({ x: R.r(-420, 420), h: 330 + Math.pow(R(), 0.8) * 520, z: S.z + R.r(120, 1500), s: R.r(70, 150), f: 48 + R.i(8), r: R.r(-0.4, 0.4), k: R.r(0.6, 1) });
    var q = []; C.cloud.forEach(function (c) { var dz = c.z - S.z + 20, y = c.h - S.alt; if (dz < 0) { if (S.alt < c.h + 60) { c.z += 1400; c.h = Math.max(c.h, S.alt + R.r(60, 420)); if (c.h > 900) c.h = -9999; } return; } if (Math.abs(c.x) < 40 && c.k > 0.8) c.x += 60 * M.sgn(c.x); q.push([dz, c, y]); }); q.sort(function (a, b) { return b[0] - a[0]; });
    q.forEach(function (e) { c = e[1]; var d = Math.hypot(e[0], c.x - C.p[0], e[2] - C.p[1]), a = ss(12, 120, d) * (1 - ss(1000, 1500, e[0])) * 0.8 * ss(60, 160, S.alt), l = 0.8 + 0.35 * clamp(e[2] / 260, -1, 1); if (a > 0.01) G.spr(c.x, e[2], c.z, c.s, c.f, 0.40 * l, 0.20 * l, 0.31 * l, a * 0.9, 0, c.r, 1.5); });
  }

  // ---------------------------------------------------------------- 船
  // 大きな船の噴射が目の前に来たら、うすくする（すぐ後ろを飛んでも、前が見えるように）
  function nearK(a, e, w) { var c = W.C.p, d = V.sub(e, a), t = clamp(V.dot(V.sub(c, a), d) / (V.dot(d, d) || 1), 0, 1); return clamp((V.dist(c, V.mad(a, d, t)) - w) / (w * 9), 0.08, 1); }
  function plume(p, b, x, y, z, s, L, w, c, k) { var a = M.loc(b, p, x * s, y * s, z * s), e = V.mad(a, b.f, -L); if (w > 1.2) k *= nearK(a, e, w); G.strk(a[0], a[1], a[2], e[0], e[1], e[2], w, w * 0.4, c[0] * 1.7, c[1] * 1.7, c[2] * 1.7, k, 1, x * 3 + z); G.spr(a[0], a[1], a[2], w * 1.15, 40, c[0] * 1.7 + 0.35, c[1] * 1.7 + 0.35, c[2] * 1.7 + 0.35, k * 0.8); }
  function shipB(S) { var P = S.P, ro = P.rollT > 0 ? -P.rollD * M.io(1 - P.rollT / 0.52) * PI * 2 : 0, b; if (S.mode === 'free') { b = M.turnB(P.b, -P.ay * 1.6 + (P.rx || 0), P.ax * 1.6 + (P.ry || 0), 0); } else b = M.basis(P.ax * 0.95 + (P.ry || 0), -P.ay * 0.85 + Math.sin(W.t * 1.7) * 0.012 + (P.rx || 0), 0); return M.rollB(b, P.roll + ro + (P.rr || 0) + Math.sin(W.t * 1.3) * 0.02); }
  function ship(S, E, li) {
    var C = W.C, P = S.P, p = [P.x, P.y + Math.sin(W.t * 2.1) * 0.08, P.z], b = shipB(S), rz = P.rz || 0, ch = P.ch === 'k' ? RED : BLU, bo = Math.max(0, C.bo), i, T = C.tr; if (C.dead) return; if (rz) { if (S.mode === 'free') p = V.mad(p, P.b.f, rz); else p[2] += rz; } C.sb = b; C.sp = p;
    G.put(mesh('ship'), b, p, SC, { f: Math.max(0, P.flash) * 0.6 * dim(P) + (P.inv > 0.1 && !S.shot3 && P.flash <= 0 && Math.sin(W.t * 40) > 0.4 && P.crossT <= 0 ? 0.25 : 0), e: 1 + (P.crossT > 0 ? 2 : 0) + bo * 0.5 });
    var en = S.eng === undefined ? 1 : S.eng, L = (3.2 + bo * 7 + Math.max(0, -C.bo) * -2.2 + Math.sin(W.t * 47) * 0.25) * en, w = (0.40 + bo * 0.16) * Math.min(1, en * 1.6); plume(p, b, -2.55, 0, -4.75, SC, L, w, RED, 1); plume(p, b, 2.55, 0, -4.75, SC, L, w, BLU, 1); plume(p, b, 0, 0.1, -4.6, SC, L * 0.62, w * 0.62, ch, 0.8);
    // 翼の先の尾
    if (W.dt > 0) [[-7.9, 0], [7.9, 1]].forEach(function (q) { T[q[1]].push(M.loc(b, p, q[0] * SC, 0.1, -1.4)); while (T[q[1]].length > (S.mode === 'free' ? 16 : 6 + Math.round((S.flow || 0) * 8))) T[q[1]].shift(); }); var tk = clamp(Math.abs(P.roll) * 0.6 + bo * 0.5 + (P.rollT > 0 ? 1 : 0) + (S.flow || 0) * 0.8, 0.08, 1); for (i = 0; i < 2; i++) { var a = T[i], c = i ? BLU : RED, j; for (j = 1; j < a.length; j++) { var u = j / a.length; G.strk(a[j - 1][0], a[j - 1][1], a[j - 1][2], a[j][0], a[j][1], a[j][2], 0.03 + u * 0.05, 0.04 + u * 0.05, c[0] + 0.3, c[1] + 0.3, c[2] + 0.3, u * u * tk * 0.8, 5); } }
    li.push({ x: p[0] - 3, y: p[1], z: p[2] - 5, r: 22, c: RED, k: (0.7 + bo) * en }, { x: p[0] + 3, y: p[1], z: p[2] - 5, r: 22, c: BLU, k: (0.7 + bo) * en });
    // ためている光
    if (P.chg > 0.12) { var k = clamp(P.chg / 0.55, 0, 1), n = M.loc(b, p, 0, -0.1, 5.2), full = k >= 1; G.spr(n[0], n[1], n[2], 1.1 + k * 1.7 + (full ? Math.sin(W.t * 26) * 0.25 : 0), 40, ch[0] * 2, ch[1] * 2, ch[2] * 2, k); G.spr(n[0], n[1], n[2], 1 + k * 2, 42, 2, 2, 2, k * 0.8, 1, W.t * 3); if (P.ch === 'k') G.spr(n[0], n[1], n[2] + 0.4, 0.8 + k * 1.5, 43, 2.0, 0.45, 0.5, k, 1, W.t * 9); else G.spr(n[0], n[1], n[2] + 0.4, 0.7 + k * 1.1, 45, 0.4, 0.9, 1.9, k * 0.8, 1, W.t * 4); for (i = 0; i < 5; i++) { var an = W.t * 7 + i * 1.257, rr = (1 - ((W.t * 2.4 + i * 0.2) % 1)) * 3.4; G.spr(n[0] + Math.cos(an) * rr, n[1] + Math.sin(an) * rr, n[2], 0.35, 40, ch[0] * 2.4, ch[1] * 2.4, ch[2] * 2.4, k * 0.9); } li.push({ x: n[0], y: n[1], z: n[2], r: 16, c: ch, k: k * 1.6 }); }
    if (P.rollT > 0) { var rk = Math.sin((1 - P.rollT / 0.52) * PI); G.put(mesh('fxSph'), M.rollB(b, W.t * 18), p, [4.9, 4.9, 5.2], { c: [0.45, 0.7, 1.2], e: 0.30 * rk, f: 0, s: 7, w: 0.05 * rk }); }
    if (P.flash > 0) G.put(mesh('fxSph'), b, p, [4.9, 2.9, 5.0], { c: [1, 0.22, 0.2], e: 0.9 * P.flash * dim(P), f: 0, s: 6, w: P.flash * 0.35 * dim(P) }); if (P.heal > 0) { G.put(mesh('fxSph'), b, p, [5.4, 3.8, 5.6], { c: [0.3, 1, 0.6], e: 1.3 * P.heal, f: 4, s: 5 }); }
    if (S.flame > 0.02) { G.put(mesh('fxSph'), B0, [p[0], p[1] - 0.3, p[2] + 1.2], [5.4, 3.3, 7.6], { c: [1.5, 0.6, 0.24], e: S.flame * 1.9, f: 3, h: S.flame }); for (i = 0; i < 12; i++) { var fa = i / 12 * 6.283 + Math.sin(W.t * 9 + i * 5) * 0.2, fl = (6 + 5 * hsh(i, Math.floor(W.t * 22))) * S.flame, fx = p[0] + Math.cos(fa) * 3.1, fy = p[1] - 0.2 + Math.sin(fa) * 1.7; G.strk(fx * 0.4 + p[0] * 0.6, fy * 0.4 + p[1] * 0.6, p[2] + 7.4, fx, fy, p[2] + 7.4 - fl, 0.7, 0.2, 1.9, 0.72, 0.28, S.flame * 0.55, 6); } for (i = 0; i < 3; i++) if (R() < S.flame) F.spark(p[0] + R.r(-4, 4), p[1] + R.r(-2, 2), p[2] + 4, R.r(-10, 10), R.r(-8, 8), S.v - 120, 0.35, 0.09, 3, 1.3, 0.4); li.push({ x: p[0], y: p[1], z: p[2] + 7, r: 26, c: [1, 0.45, 0.15], k: 3 * S.flame }); }
    if (P.hp < 30 && !S.over && R() < 0.3) F.puff(p[0] + R.r(-1, 1), p[1], p[2] - 2, 0.6, 0.10, 0.08, 0.10, 0.5, 0.9, S.mode === 'rail' ? S.v * 0.5 : 0);
    if (P.crossT > 0) crossFx(S, p, b, li);
  }
  function crossFx(S, p, b, li) {      // 紅蒼交錯: 2 つの三日月がまわって、前で交わる
    var P = S.P, u = 1.5 - P.crossT, f = P.f, i, a; if (u < 0.68) { var k = ss(0, 0.3, u), r = 9 * (1 - ss(0.3, 0.68, u)) + 2; for (i = 0; i < 2; i++) { a = u * 13 + i * PI; var c = i ? BLU : RED, q = V.add(V.add(p, V.mul(b.r, Math.cos(a) * r)), V.mul(b.u, Math.sin(a) * r)); G.spr(q[0], q[1], q[2] + 2, 4.5, 43, c[0] * 3, c[1] * 3, c[2] * 3, k, 1, a + PI / 2); G.spr(q[0], q[1], q[2] + 2, 5, 40, c[0] * 1.6, c[1] * 1.6, c[2] * 1.6, k * 0.8); li.push({ x: q[0], y: q[1], z: q[2], r: 40, c: c, k: 3 * k }); } }
    else { var v = (u - 0.68) / 0.82, w = 1 - v, ct = V.mad(p, f, 70), g = M.look(f), s = 150 * (0.3 + ss(0, 0.25, v) * 0.7); [[1, 1, RED], [-1, 1, BLU]].forEach(function (q) { var d = V.add(V.mul(g.r, q[0] * s), V.mul(g.u, q[1] * s * 0.62)), A = V.sub(ct, d), Z = V.add(ct, d); G.strk(A[0], A[1], A[2], Z[0], Z[1], Z[2], 7 * w + 0.4, 7 * w + 0.4, q[2][0] * 2.6, q[2][1] * 2.6, q[2][2] * 2.6, w * 1.4, 4, q[0]); G.strk(A[0], A[1], A[2], Z[0], Z[1], Z[2], 2.2 * w, 2.2 * w, 3, 3, 3, w, 5); }); G.spr(ct[0], ct[1], ct[2], 60 * w + 6, 42, 3, 2.6, 3, w, 1, v * 0.6); }
  }
  function wingmen(S, li) { S.wm.forEach(function (w) { var gone = w.out && w.outT > 3; if (gone || (W.C.cw > 0.05 && !S.scene && V.dist([w.x, w.y, w.z], W.C.p) < 27)) return; var b = M.basis(w.yaw, w.pitch, w.roll), p = [w.x, w.y, w.z], sk = w.who === 'saki'; G.put(mesh(sk ? 'manta' : 'skiff'), sk ? M.turnB(b, Math.sin(W.t * 2.4) * 0.05, 0, 0) : b, p, sk ? 0.62 : 0.66, { e: 1 }); if (sk) { plume(p, b, -1.25, 0, -3.5, 0.62, 3.2, 0.34, [0.2, 0.9, 0.9], 0.9); plume(p, b, 1.25, 0, -3.5, 0.62, 3.2, 0.34, [0.2, 0.9, 0.9], 0.9); } else { plume(p, b, -0.62, 0.45, -3.9, 0.66, 3.2, 0.38, [1, 0.62, 0.2], 0.9); plume(p, b, 0.62, 0.45, -3.9, 0.66, 3.2, 0.38, [1, 0.62, 0.2], 0.9); } if (w.out && R() < 0.5) F.puff(w.x, w.y, w.z - 2, 0.9, 0.12, 0.1, 0.12, 0.6, 1, S.v * 0.6); }); }

  // ---------------------------------------------------------------- 敵
  var ENG = { drone: [[0, 0, -1.5, 0.42, 2.0]], fighter: [[0.42, 0.06, -3.7, 0.3, 3], [-0.42, 0.06, -3.7, 0.3, 3]], rammer: [[0, 0, -3.6, 0.6, 5]], gunship: [[1.2, 0.1, -4.0, 0.5, 3], [-1.2, 0.1, -4.0, 0.5, 3]], trooper: [[0.45, 0.7, -1.7, 0.26, 2], [-0.45, 0.7, -1.7, 0.26, 2]], mboat: [[0.85, 0, -4.1, 0.42, 3], [-0.85, 0, -4.1, 0.42, 3]], miner: [[0.9, 0.3, -2.5, 0.4, 2.4], [-0.9, 0.3, -2.5, 0.4, 2.4]], missile: [[0, 0, -1.3, 0.3, 2.6]], stealth: [[0.8, 0, -2.6, 0.24, 2], [-0.8, 0, -2.6, 0.24, 2]], escort: [[5.4, 1.4, -56, 3.0, 26], [-5.4, 1.4, -56, 3.0, 26], [3.6, -7.4, -44, 2.2, 18], [-3.6, -7.4, -44, 2.2, 18]] };
  function tele(x, y, z, k, s) { if (k <= 0.02) return; G.spr(x, y, z, (1.2 + k * 2.2) * s, 40, 2.4, 0.7, 0.45, k); G.spr(x, y, z, (1.6 + k * 3.6) * s, 42, 2.4, 1.3, 0.9, k * k, 1, W.t * 2); G.spr(x, y, z, (3.4 - k * 2.4) * s, 41, 2, 0.6, 0.4, k * 0.8); }
  function enemy(S, e, li) {
    if (e.dead || e.gone || e.part || (e.delay && e.t < e.delay)) return; var P = S.P, dz = S.mode === 'rail' ? e.z - S.z : 0; if (dz > 900) return; var b = M.basis(e.yaw, e.pitch, e.roll), p = [e.x, e.y, e.z], s = e.s || 1, o = { f: e.flash * 0.85, e: 1 + e.tele * 2, s: e.seed * 9, h: e.mhp > 20 ? ss(0.5, 1, 1 - e.hp / e.mhp) * 0.35 : 0 }, m = e.k, i;
    if (m === 'turret') { var up = e.wall ? [-e.wall, 0, 0] : [0, e.up < 0 ? -1 : 1, 0], q = V.mad(p, up, 1.9), d = V.norm([Math.sin(e.hy || PI) * Math.cos(e.hp2 || 0), -Math.sin(e.hp2 || 0), Math.cos(e.hy || PI) * Math.cos(e.hp2 || 0)]); if (Math.abs(V.dot(d, up)) > 0.96) d = V.norm(V.add(d, [0, 0, -0.4])); G.put(mesh('turB'), M.look([0, 0, 1], up), p, 1.2, o); G.put(mesh('turH'), M.look(d, up), q, 1.2, o); var t = V.mad(q, d, 5.2); tele(t[0], t[1], t[2], e.tele, 0.9); return; }
    if (m === 'walker') { var wy = Math.sin(e.t * 5) * 0.25, B = [e.x, e.y - 2.4 + wy, e.z]; G.put(mesh('walker'), b, B, 1.12, o); for (i = 0; i < 6; i++) { var sd = i < 3 ? 1 : -1, fz = (i % 3 - 1) * 2.4, ph = e.t * 5 + (i % 2) * PI + (i < 3 ? 0 : PI), lb = M.basis(e.yaw + (sd > 0 ? 0 : PI) + (1 - i % 3) * 0.42 * sd * (sd > 0 ? 1 : 1) + Math.cos(ph) * 0.16, 0, Math.max(0, Math.sin(ph)) * 0.22); G.put(mesh('leg'), lb, M.loc(b, B, sd * 1.9, 0.2, fz), 1.12, o); } var w0 = M.loc(b, B, 0, 1.4, 5); tele(w0[0], w0[1], w0[2], e.tele, 1.5); return; }
    if (m === 'patrol') { G.put(mesh('patrol'), M.rollB(b, Math.sin(e.t * 1.1 + e.seed * 6) * 0.03), p, 1, o); for (i = 0; i < 2; i++) if (R() < 0.6) F.puff(e.x + R.r(-4, 4), e.y + 0.6, e.z + 21 * (e.yaw === 0 ? -1 : 1), 1.6, 0.42, 0.36, 0.46, 0.4, 0.9, 0); tele(e.x, e.y + 9.5, e.z - 9, e.tele, 1.3); return; }
    if (m === 'stealth') { if (e.vis > 0.45) G.put(mesh('stealth'), b, p, s, o); if (e.vis < 0.85) G.put(mesh('stealth#'), b, p, s * 1.03, { c: [0.55, 0.5, 1], e: 0.55 + Math.sin(W.t * 7 + e.seed * 9) * 0.2 + e.flash, f: 4, s: e.seed }); if (e.vis > 0.5) ENG.stealth.forEach(function (g) { plume(p, b, g[0], g[1], g[2], s, g[4], g[3], GOLD, 0.8); }); tele(p[0] + b.f[0] * 3.4, p[1] + b.f[1] * 3.4, p[2] + b.f[2] * 3.4, e.tele, 0.9); return; }
    if (m === 'mine') { b = M.basis(e.t * 0.5 + e.seed * 6, e.t * 0.31, 0); o.e = e.st ? (Math.sin(W.t * 50) > 0 ? 4 : 0.4) : 0.8 + 0.5 * Math.sin(W.t * 4 + e.seed * 6); G.put(mesh('mine'), b, p, s, o); G.spr(e.x, e.y, e.z, e.st ? 5 : 2.6, 40, 1.6, 0.25, 0.3, e.st ? 0.9 : 0.35); return; }
    if (m === 'shieldp') { G.put(mesh('shieldp'), b, p, 1.25, o); return; }
    G.put(mesh(m), b, p, s, o); var g = ENG[m]; if (g) for (i = 0; i < g.length; i++) plume(p, b, g[i][0], g[i][1], g[i][2], s, g[i][4], g[i][3], GOLD, 0.85);
    if (m === 'missile') { if (R() < 0.7) F.puff(e.x - b.f[0], e.y - b.f[1], e.z - b.f[2], 0.4, 0.28, 0.22, 0.26, 0.45, 0.7, S.mode === 'rail' ? S.v * 0.72 : 0); G.spr(e.x, e.y, e.z, 1.5, 40, 2, 0.6, 0.3, 0.6); }
    else if (m === 'rammer') { if (e.tele > 0) { G.put(mesh('fxSph'), b, p, [3.4, 3.4, 5.6], { c: [1, 0.35, 0.18], e: e.tele * 1.4, f: 3, h: e.tele }); tele(p[0] + b.f[0] * 5.4, p[1] + b.f[1] * 5.4, p[2] + b.f[2] * 5.4, e.tele, 1.5); } }
    else if (m === 'miner') { if (e.load > 0.02) { G.put(mesh('rock2'), M.basis(W.t, W.t * 0.7, 0), M.loc(b, p, 0, 0.2, 5), 3.0 * e.load, { h: e.tele * 0.6 }); } }
    else if (m === 'stealer') { if (e.suck > 0) suck(S, e); G.spr(e.x, e.y - 1.6, e.z, 2.4, 40, 0.5, 0.6, 1.8, 0.7); if (e.got && e.got.length) e.got.forEach(function (q2, j) { var a = W.t * 4 + j * PI; G.put(mesh('itFrag'), M.basis(W.t * 3, 0, 0), [e.x + Math.cos(a) * 2.6, e.y - 1, e.z + Math.sin(a) * 2.6], 0.6, { e: 1.5 }); }); }
    else tele(p[0] + b.f[0] * e.r * 0.95, p[1] + b.f[1] * e.r * 0.95, p[2] + b.f[2] * e.r * 0.95, e.tele, m === 'escort' ? 3 : 0.8 + (e.size || 1) * 0.12);
    if (e.tag) G.spr(e.x, e.y, e.z, 4.6, 41, 2, 0.8, 0.3, 0.3 + 0.2 * Math.sin(W.t * 9));
  }
  function suck(S, e) { var p = W.C.sp || [S.P.x, S.P.y, S.P.z], i; G.strk(e.x, e.y - 2, e.z, p[0], p[1], p[2], 0.5, 1.6, 0.4, 0.7, 2.2, 0.5 + e.suck * 0.5, 4, 2); for (i = 0; i < 7; i++) { var u = (W.t * 1.7 + i / 7) % 1, q = V.lerp(p, [e.x, e.y - 2, e.z], u); G.spr(q[0] + Math.sin(u * 9 + i) * 0.7, q[1] + Math.cos(u * 8 + i) * 0.7, q[2], 0.7, 40, 0.6, 1.2, 2.6, 0.9); } }
  function boss(S, li) {
    var B = S.boss; if (!B) return; B.list(function (n, b, p, s, e, g) { e = e || {}; G.put(mesh(n), b, p, s, { f: (e.flash || 0) * 0.75, e: g === undefined ? 1 : 0.75 + g * 1.5, h: e.mhp && e.mhp > 2 ? ss(0.45, 1, 1 - e.hp / e.mhp) * 0.45 : 0, s: 1 }); });
    B.parts.forEach(function (e) { if (e.dead || e.gone || !(e.tele > 0)) return; var d = V.norm(V.sub([S.P.x, S.P.y, S.P.z], [e.x, e.y, e.z])), r = e.r * 1.05; tele(e.x + d[0] * r, e.y + d[1] * r, e.z + d[2] * r, e.tele, e.nm === 'core' ? 2.6 : 1.5); });
    if (B.smoke && W.dt > 0) B.smoke().forEach(function (q) { if (R() < 0.45) F.puff(q[0], q[1], q[2], 1.8, 0.10, 0.07, 0.09, 0.6, 1.3, S.mode === 'rail' ? S.v - 26 : 0); if (R() < 0.25) F.add({ x: q[0], y: q[1], z: q[2], vz: S.mode === 'rail' ? S.v - 14 : 0, vy: 2, T: 0.5, s0: 1.4, s1: 3.4, fr: 0, fe: 24, r: 1.8, g: 1.5, b: 1.4, add: 0.3, rot: R.r(0, 6) }); });
    if (B.id === 'cetus') { if (B.shield > 0.02) { var fl = 0; B.gens.forEach(function (g) { fl = Math.max(fl, g.flash); }); G.put(mesh('fxSph'), B.b, [0, 6, 4], [64, 62, 246], { c: [1, 0.55, 0.3], e: 0.21 * B.shield, f: 0, s: 26, w: 0.04 + fl * 0.3 }); B.gens.forEach(function (g) { if (!g.dead) { G.spr(g.x, g.y, g.z, 9 + Math.sin(W.t * 5 + g.gk) * 1.2, 40, 1.4, 0.7, 0.3, 0.8); li.push({ x: g.x, y: g.y, z: g.z, r: 60, c: [1, 0.55, 0.25], k: 1.4 }); } }); } [-13, 0, 13].forEach(function (x, i) { plume([0, B.y, 0], B.b, x, 2 - Math.abs(x) * 0.2, -216, 1, 46 + Math.sin(W.t * 9 + i) * 3, 7.4, GOLD, 0.9); }); if (B.ph >= 1 && !B.core.dead) { G.spr(B.core.x, B.core.y, B.core.z, 20, 40, 1.6, 0.6, 0.3, 0.9 * B.door); li.push({ x: 0, y: -44, z: -64, r: 90, c: [1, 0.45, 0.2], k: 2.4 * B.door }); } }
    if (B.id === 'harpy' && B.ph !== 9) { [B.er, B.el].forEach(function (e) { if (!e.dead) { var q = M.loc(B.b, [e.x, e.y, e.z], 0, 0, -6); plume([e.x, e.y, e.z], B.b, 0, 0, -6.4, 1, 13, 2.4, GOLD, 0.9); } }); if (B.warn > 0) { var q = B.pos(); G.strk(q[0], q[1], q[2], B.lx, B.ly, S.z, 0.3, 0.3, 2, 0.4, 0.3, B.warn * (0.5 + 0.5 * Math.sin(W.t * 40)), 5); } }
    if (B.id === 'furnace') { var o = B.pos(), rg = B.rage; G.spr(o[0], o[1], o[2], 30 + rg * 16, 40, lerp(1.5, 0.5, rg), lerp(0.5, 0.9, rg), lerp(0.25, 2.2, rg), 0.7); li.push({ x: o[0], y: o[1], z: o[2] - 16, r: 150, c: rg > 0.5 ? [0.35, 0.6, 1] : [1, 0.42, 0.2], k: 2.4 + rg * 1.6 }); if (rg > 0.1) for (var i = 0; i < 5; i++) { var a = W.t * (0.7 + i * 0.13) + i * 1.3, l = 18 + 9 * Math.sin(W.t * 1.7 + i * 2); G.strk(o[0], o[1], o[2], o[0] + Math.cos(a) * l, o[1] + Math.sin(a * 1.3) * l, o[2] - 9, 2.4, 0.3, 0.5, 0.9, 2.6, rg * 0.8, 3, i); } }
    if (B.id === 'hydra') { G.spr(B.eye.x, B.eye.y, B.eye.z - 7, B.eye.on ? 9 : 5, 40, 0.5, 0.9, 2.2, B.eye.dead ? 0 : 0.8); } if (B.id === 'crab') { if (!B.gap.dead && B.lid > 0.1) { G.spr(B.gap.x, B.gap.y, B.gap.z - 4, 9 * B.lid, 40, 2, 0.8, 0.3, 0.8 * B.lid); li.push({ x: B.gap.x, y: B.gap.y + 3, z: B.gap.z - 6, r: 40, c: [1, 0.5, 0.2], k: 2 * B.lid }); } if (B.warn > 0) G.strk(B.x, B.y, S.z + B.z, B.gx, B.gy, S.z, 0.4, 0.4, 2, 0.4, 0.3, B.warn * (0.5 + 0.5 * Math.sin(W.t * 40)), 5); }
  }

  // ---------------------------------------------------------------- じゃまな物・景色・取る物
  function things(S, li) {
    var i, q, y0 = -S.alt; for (i = 0; i < S.sc.length; i++) { q = S.sc[i]; if (q.z - S.z > (q.far ? 5000 : q.eng ? 2600 : 1900)) continue; if (W.war && W.war.fn.scene(S, q, li)) continue; var y = q.y + (q.sea ? y0 : 0), rl = q.roll; if (q.bob !== undefined) { y += Math.sin(W.t * 1.3 + q.bob * 2) * 0.6; rl += Math.sin(W.t * 1.1 + q.bob) * 0.10; } if (S.alt > 700 && q.sea) continue; G.put(mesh(q.m), M.basis(q.yaw, q.pitch, rl), [q.x, y, q.z], q.s); if (q.m === 'lhouse') { var a = W.t * 0.9, hz = [q.x, y + 27, q.z]; G.strk(hz[0], hz[1], hz[2], hz[0] + Math.sin(a) * 260, hz[1] - 12, hz[2] + Math.cos(a) * 260, 0.8, 13, 1.0, 0.85, 0.6, 0.16, 2); G.spr(hz[0], hz[1], hz[2], 6 + 6 * Math.max(0, -Math.cos(a)), 40, 2, 1.7, 1.2, 0.9); } if (q.m === 'buoy') G.spr(q.x, y + 8.2, q.z, 2.4, 40, 2, 0.4, 0.3, 0.4 + 0.6 * Math.max(0, Math.sin(W.t * 3 + q.bob * 2))); }
    for (i = 0; i < S.ob.length; i++) {
      q = S.ob[i]; if (q.dead || q.z - S.z > 1000) continue; var o = { f: (q.flash || 0) * 0.5, h: q.cut ? Math.max(0, 0.5 - q.age * 0.3) : 0 };      // 光で切られた石は、切り口が赤い
      if (W.dodge && W.dodge.thing(S, q, o, li)) continue;
      if (q.k === 'rock') { G.put(mesh('rock' + (1 + (q.v - 1) % 4) + (S.id === 'belt' && q.r > 4 && q.z - S.z < 170 ? 'h' : '')), M.basis(q.a, q.b, 0), [q.x, q.y, q.z], q.r * 0.93, o); if (q.thrown && q.vz) G.spr(q.x, q.y, q.z, q.r * 1.7, 40, 1, 0.3, 0.15, 0.3); if (q.fid !== undefined && !S.frag[q.fid]) G.spr(q.x, q.y, q.z, q.r * 2, 40, 0.3, 0.7, 2, 0.4 + 0.2 * Math.sin(W.t * 5)); }
      else if (q.k === 'ice') { G.put(mesh('ice' + (1 + (q.v - 1) % 2)), M.basis(q.a, q.b, q.a * 0.5), [q.x, q.y, q.z], q.r * 1.05, o); G.spr(q.x, q.y, q.z, q.r * 1.9, 40, 0.10, 0.28, 0.75, 0.2); } else if (q.k === 'searock') G.put(mesh('searock'), M.basis(q.b, 0, 0), [q.x, q.y - 2, q.z], q.s, o); else if (q.k === 'beam') { if (q.y < 60) G.put(mesh('beam'), M.basis(0, 0, q.rl || 0), [q.x, q.y, q.z], 1, o); } else if (q.k === 'pil') G.put(mesh('pil'), B0, [q.x, q.y - 25, q.z], 1, o); else if (q.k === 'gate') G.put(mesh(q.s < 0 ? 'gate' : 'gate~'), B0, [q.x - q.s * 15, q.y - 23, q.z], 1, { e: 1 + 0.5 * Math.sin(W.t * 6) }); else if (q.k === 'fence') fence(S, q, li);
    }
    for (i = 0; i < S.it.length; i++) {
      q = S.it[i]; var sp = W.t * 1.6 + q.seed * 6, c; if (S.mode === 'rail' && q.z - S.z > 700) continue; if (q.k === 'ring') { if (q.got) { q.gt = (q.gt || 0) + W.dt; if (q.gt < 0.5) { var u = q.gt / 0.5; G.spr(q.x, q.y, S.z + 4, 12 + u * 26, 41, 0.6, 1.4, 2.6, (1 - u)); } } else { G.put(mesh('ring'), M.basis(0, 0, W.t * 0.4 + q.seed * 6), [q.x, q.y, q.z], 1, { e: 1.4 + 0.5 * Math.sin(W.t * 5 + q.seed * 9) }); G.spr(q.x, q.y, q.z, 13, 40, 0.12, 0.35, 0.8, 0.28); } continue; }
      var by = Math.sin(W.t * 2 + q.seed * 6) * 0.3; if (q.k === 'frag') { c = [0.35, 0.8, 2.2]; G.put(mesh('itFrag'), M.basis(sp, 0.2, 0), [q.x, q.y + by, q.z], 1.05, { e: 1.6 }); } else if (q.k === 'heal') { c = [0.35, 1.8, 0.9]; G.put(mesh('itHeal'), M.basis(PI + Math.sin(sp * 0.7) * 0.5, 0, 0), [q.x, q.y + by, q.z], 1.05, { e: 1.4 }); } else if (q.k === 'kit') { c = [0.9, 1.3, 1.6]; G.put(mesh('itKit'), M.basis(sp * 0.7, 0.25, 0), [q.x, q.y + by, q.z], 0.95, { e: 1.4 }); } else { c = [1.6, 0.6, 1.8]; G.put(mesh('itCross'), M.basis(PI + Math.sin(sp * 0.7) * 0.6, 0, 0), [q.x, q.y + by, q.z], 1.0, { e: 1.5 }); }
      var d = V.dist([q.x, q.y, q.z], W.C.p), far = clamp(d / 90, 1, 3.4); G.spr(q.x, q.y + by, q.z, 3.2 * far, 40, c[0], c[1], c[2], 0.5); G.spr(q.x, q.y + by, q.z, (4.4 + Math.sin(W.t * 5 + q.seed * 9) * 1.2) * far, 42, c[0] * 1.2, c[1] * 1.2, c[2] * 1.2, 0.7); if (q.k === 'frag') G.spr(q.x, q.y + by, q.z, 9 * far, 46, c[0], c[1], c[2], 0.45, 1, PI / 2, 1);
    }
  }
  function fence(S, q, li) {      // 光の柵: 元の台と、ついたり消えたりする光
    var y0 = -S.alt, on = q.on !== false, k = on ? 1 : q.pre ? 0.25 + 0.35 * q.pre * (Math.sin(W.t * 60) > 0 ? 1 : 0) : 0.07, a, b, i; if (q.v) { G.put(mesh('fence'), M.look([0, 0, 1], [-1, 0, 0]), [q.x, y0 + 1.4, q.z], 0.9, { e: 0.4 + k }); G.put(mesh('fence'), M.look([0, 0, 1], [1, 0, 0]), [q.x, 21, q.z], 0.9, { e: 0.4 + k }); G.put(mesh('beam'), B0, [0, 23.6, q.z], [0.88, 0.5, 0.5]); a = [q.x, y0 + 3.6, q.z]; b = [q.x, 19, q.z]; } else { G.put(mesh('fence'), B0, [-22, q.y, q.z], 0.9, { e: 0.4 + k }); G.put(mesh('fence'), BK, [22, q.y, q.z], 0.9, { e: 0.4 + k }); a = [-19.4, q.y, q.z]; b = [19.4, q.y, q.z]; }
    G.strk(a[0], a[1], a[2], b[0], b[1], b[2], on ? 1.05 : 0.3, on ? 1.05 : 0.3, 2.4, 0.42, 0.36, k * 1.2, 4, q.z); if (on) { for (i = 0; i < 2; i++) G.strk(a[0], a[1], a[2], b[0], b[1], b[2], 1.5, 1.5, 2.6, 0.9, 0.6, 0.7, 3, q.z * 0.1 + i * 3.7 + Math.floor(W.t * 20) * 0.37); if (q.z - S.z < 130 && q.z > S.z) li.push({ x: (a[0] + b[0]) / 2, y: (a[1] + b[1]) / 2, z: q.z, r: 34, c: [1, 0.25, 0.2], k: 1.6 }); }
  }

  // ---------------------------------------------------------------- 弾と光線
  function shots(S, li) {
    var i, s, c, L, v = S.mode === 'rail' ? 0 : 0; for (i = 0; i < S.ps.length; i++) {
      s = S.ps[i]; var d = s.d, x = s.x, y = s.y, z = s.z;
      if(s.far){
        var head=[x,y,z],wide=s.k==='kc'?1.85:s.k==='ac'?1.16:.7;
        var span=Math.min(s.v*s.t,s.v*.099),base=V.mad(head,d,-span),tint=s.ch==='k'?plasma:ice;
        var width=(.31+s.t*8.2)*wide;
        line(base,head,width*2.5,tint,.59);
        line(base,head,width,[3,2.7,2.4],1);
        glow(head,width*3.4,tint,.91);
        continue;
      }
      if (s.k === 'k') { L = 8; G.strk(x - d[0] * L, y - d[1] * L, z - d[2] * L, x, y, z, 0.24, 0.5, 2.6, 0.42, 0.5, 1, 0); G.spr(x, y, z, 1.5, 40, 1.8, 0.3, 0.35, 0.6); }
      else if (s.k === 'a') { L = 11; G.strk(x - d[0] * L, y - d[1] * L, z - d[2] * L, x, y, z, 0.13, 0.3, 0.5, 1.2, 2.8, 1, 0); }
      else if (s.k === 'kc') { var a = M.look(d), g = Math.min(1, s.t * 6), w = 5.6 * g, j; for (j = 0; j < 3; j++) { var q = [x - d[0] * j * 2.4, y - d[1] * j * 2.4, z - d[2] * j * 2.4]; G.spr(q[0], q[1], q[2], w * (1 - j * 0.12), 43, 3.0, 0.55, 0.6, 1 - j * 0.3, 1, 0); } G.spr(x, y, z, 8.5 * g, 40, 1.6, 0.2, 0.25, 0.7); li.push({ x: x, y: y, z: z, r: 40, c: RED, k: 2.4 }); if (W.dt > 0) F.spark(x + R.r(-4, 4), y + R.r(-1, 2), z, R.r(-6, 6), R.r(-6, 6), S.mode === 'rail' ? S.v : 0, 0.3, 0.08, 2.6, 0.5, 0.5); }
      else if (s.k === 'ac') { G.spr(x, y, z, 1.7, 40, 0.5, 1.2, 2.8, 1); G.spr(x, y, z, 2.0, 42, 1, 1.6, 2.8, 0.9, 1, W.t * 8); G.strk(x, y, z, x - d[0] * 7, y - d[1] * 7, z - d[2] * 7, 0.6, 0.1, 0.4, 1.0, 2.6, 0.9, 2); if (W.dt > 0) F.add({ x: x, y: y, z: z, vz: S.mode === 'rail' ? S.v * 0.8 : 0, T: 0.35, s0: 0.8, s1: 0.1, fr: 40, r: 0.4, g: 1, b: 2.4 }); }
      else if (s.k === 'r') { L = 5; G.strk(x - d[0] * L, y - d[1] * L, z - d[2] * L, x, y, z, 0.2, 0.5, 2.4, 2.2, 1.4, 1, 0); G.spr(x, y, z, 2, 42, 2, 1.8, 1.2, 0.8, 1, W.t * 9); }
      else { c = s.who === 'saki' ? [0.4, 1.8, 1.6] : [2.2, 1.2, 0.35]; L = 10; G.strk(x - d[0] * L, y - d[1] * L, z - d[2] * L, x, y, z, 0.13, 0.28, c[0], c[1], c[2], 0.9, 0); }
    }
    for (i = 0; i < S.es.length; i++) { s = S.es[i]; var big = s.k === 's', r = big ? 2.6 : 1.25, p = 1 + 0.12 * Math.sin(W.t * 26 + i * 2); G.spr(s.x, s.y, s.z, r * 1.55, 40, 0.02, 0, 0.02, 0.75, 0); G.spr(s.x, s.y, s.z, r * 1.7 * p, 40, 2.4, 0.42, 0.62, 1); G.spr(s.x, s.y, s.z, r * 0.62, 40, 3, 2.5, 2.4, 1); if (big) { G.spr(s.x, s.y, s.z, r * 1.7, 45, 2.6, 0.7, 0.6, 0.9, 1, W.t * 4); G.spr(s.x, s.y, s.z, r * 2.6, 41, 2, 0.4, 0.5, 0.5, 1); li.push({ x: s.x, y: s.y, z: s.z, r: 22, c: [1, 0.25, 0.3], k: 1.4 }); } var l = Math.hypot(s.vx, s.vy, s.vz) || 1, k = r * (big ? 5.6:3.8) / l; G.strk(s.x, s.y, s.z, s.x - s.vx * k, s.y - s.vy * k, s.z - s.vz * k, r * 0.55, 0.05, 2.0, 0.3, 0.5, 0.6, 2); }
    for (i = 0; i < S.bm.length; i++) { s = S.bm[i]; if (s.big && W.war) { W.war.beam(S, s, li); continue; } var A = s.a, Z = s.e, u = s.t / s.tele, bl = s.c === 1; if (s.t < s.tele) { var fk = 0.35 + 0.65 * u * (0.6 + 0.4 * Math.sin(W.t * (20 + 30 * u))); G.strk(A[0], A[1], A[2], Z[0], Z[1], Z[2], 0.14 + 0.12 * u, 0.14 + 0.12 * u, 2.6, 0.5, 0.35, fk, 5); G.strk(A[0], A[1], A[2], Z[0], Z[1], Z[2], s.r, s.r, 0.9, 0.12, 0.10, 0.12 + 0.12 * u, 5); G.spr(A[0], A[1], A[2], 2 + u * s.r * 3, 40, 2.6, 0.9, 0.5, u); G.spr(A[0], A[1], A[2], (1 - u) * s.r * 5 + 1, 41, 2, 0.6, 0.4, u * 0.8); } else { var v2 = s.t - s.tele, k2 = Math.min(1, v2 * 12) * (1 - ss(s.dur, s.dur + 0.22, v2)), w2 = s.r * (1.25 + 0.1 * Math.sin(W.t * 60)) * k2; G.strk(A[0], A[1], A[2], Z[0], Z[1], Z[2], w2 * 1.15, w2 * 1.15, 2.8, 0.75, 0.45, 1.3 * k2, 4, i); G.strk(A[0], A[1], A[2], Z[0], Z[1], Z[2], w2 * 0.42, w2 * 0.42, 3.4, 3.0, 2.6, k2, 5); G.strk(A[0], A[1], A[2], Z[0], Z[1], Z[2], w2 * 2, w2 * 2, 2, 0.6, 0.4, k2 * 0.6, 3, W.t * 3 + i); G.spr(A[0], A[1], A[2], s.r * 4.5 * k2, 40, 3, 1.4, 0.8, 1); G.spr(A[0], A[1], A[2], s.r * 6 * k2, 42, 3, 1.6, 1, 1, 1, W.t * 5); var m = V.lerp(A, Z, 0.55); li.push({ x: m[0], y: m[1], z: m[2], r: 60, c: [1, 0.4, 0.25], k: 3 * k2 }); if (W.dt > 0 && R() < 0.8) F.spark(Z[0] + R.r(-2, 2), Z[1] + R.r(-2, 2), S.P.z + 3, R.r(-20, 20), R.r(-20, 20), S.mode === 'rail' ? S.v : 0, 0.3, 0.07, 3, 1.4, 0.8); } }
  }
  // 青い光の道・もえる要塞の炎
  // 外周の封鎖艦。船体の描画・分割に同じ設計図を使う。
  M.build.blockade = function (half) {
    var K=M.Kit(), P=M.PAT;
    var hull=K.mat({c:'#525774',p:P.panel,m:.68}), dark=K.mat({c:'#242333',p:P.grill}),
        edge=K.mat({c:'#959bb2',p:P.panel}), red=K.mat({c:'#ac2138',p:P.strip}),
        slit=K.mat({c:'#ff3821',e:3.4}), windowLight=K.mat({c:'#ffbc65',e:2.3});
    function box(m,x,y,z,w,h,l,t,sh){K.use(m).box(x,y,z,w,h,l,{t:t,sh:sh});}
    function spine(m,sections){
      K.use(m).loft(sections.map(function(q){
        var z=q[0],w=q[1],y=q[2],h=q[3];
        return [[-w*.57,y+h,z],[w*.57,y+h,z],[w,y+.23*h,z],[.88*w,y-.42*h,z],
                [w*.4,y-h,z],[-w*.4,y-h,z],[-.88*w,y-.42*h,z],[-w,y+.23*h,z]];
      }));
    }
    spine(hull,[[-92,19,1,10],[-53,24,0,15],[6,18,0,12],[65,10,2,7],[106,3,5,2]]);
    spine(dark,[[-74,14,-5,8],[-27,12,-10,12],[30,8,-8,6],[75,2,0,2]]);
    spine(edge,[[-65,12,11,3],[-28,15,12,6],[30,8,10,2],[88,2,7,1]]);
    box(dark,0,19,-43,15,18,31,.56);
    box(hull,0,28,-46,25,6,17,.75);
    box(slit,0,28,-45,25.4,1.35,17.5,.78);
    box(edge,0,32,-46,20,2,15,.54);
    box(dark,0,39,-49,2,15,3);
    box(slit,0,47,-49,1.6,1.6,2);
    [-1,1].forEach(function(s){
      box(dark,s*20,0,-50,29,11,44,.5,[-s*6,0]);
      box(hull,s*29,1,-57,14,15,62,.42,[-s*5,1]);
      box(red,s*29,1,-73,14.6,15.6,6,.96);
      box(hull,s*26,3,-72,4,19,12,.6,[0,13]);
      box(red,s*26,23,-62,3,6,5,.6);
      box(dark,s*17,-1,22,8,10,128,.35,[-s*11,4]);
      box(slit,s*21,1,22,1.2,1.5,124,.66,[-s*13,3]);
      for(var j=0;j<6;j++){
        box(j===4?red:hull,s*(19-j*2.1),4+j*.33,-15+j*16,7,6,14,.82,[-s*2,.2]);
        box(windowLight,s*(23-j*2.1),-2+j*.54,-18+j*16,1,.95,6,1,[-s*.8,0]);
      }
      [10,29].forEach(function(x){
        K.use(dark).cyl(s*x,1,-91,7,8,10,8);
        K.use(slit).cyl(s*x,1,-96,5,5,1,8);
      });
      for(var i=0;i<3;i++){
        var z=-16+i*24;
        box(dark,0,18-i*2,z,12,5,11,.8);
        box(edge,s*2.8,19-i*2,z+9,1.7,1.65,16,.75);
      }
    });
    // 舷側装甲・放熱フィン・主機。左右の航行灯を分けて回頭時にも方向が分かるようにする。
    var cyan=K.mat({c:'#48edff',e:3}), ivory=K.mat({c:'#ffebc2',e:3});
    [-1,1].forEach(function(side){
      box(edge,side*32,4,-62,4,5,32,.68,[-side*3,1]);
      box(side>0?cyan:slit,side*34,6,-64,1.5,2,9);
      box(red,side*11,8,35,3,2,26,.5,[-side*4,-1]);
      for(var i=0;i<5;i++){
        box(edge,side*23,7,-63+i*6,6,4,2,.7,[0,1]);
        box(ivory,side*24,0,-60+i*7,1,1.2,3.8);
      }
      box(dark,side*6,34,-47,1,13,2);
      box(slit,side*6,41,-47,1,1,2);
      box(edge,side*8,-15,-24,6,9,41,.5,[-side*2,5]);
    });
    if(half){
      // 船体中央で各面を切断し、装甲の色と面の向きを引き継ぐ。
      var faces=K.T.splice(0);
      faces.forEach(function(f){
        var poly=[];
        for(var j=0;j<3;j++){
          var a=K.P[f[j]],b=K.P[f[(j+1)%3]];
          if(a[2]*half>=0)poly.push(a);
          if(a[2]*b[2]<0)poly.push(V.lerp(a,b,a[2]/(a[2]-b[2])));
        }
        K.use(f[3]);
        for(var k=2;k<poly.length;k++)K.tri(poly[0],poly[k-1],poly[k]);
      });
      box(dark,0,0,half*1.2,34,22,2.4);
      box(slit,0,0,0,22,9,1);
      for(var n=0;n<9;n++)box(n%3?dark:red,n*4-16,Math.sin(n*14)*5,0,2,4,5+n*1.3);
    }
    return K.build();
  };
  M.build.bowWreck=function(){return M.build.blockade(1);};
  M.build.sternWreck=function(){return M.build.blockade(-1);};

  // 遠方の斉射。飛翔時間を共通にして、発砲・迎撃・破片と音を同じ時計で進める。
  var plasma=[3.6,.32,.12], ice=[.14,1.75,3.7], fire=[3.8,1.27,.26];
  function glow(p,w,c,k,fr,aspect){
    G.spr(p[0],p[1],p[2],w,fr||40,c[0],c[1],c[2],k,1,0,aspect||1);
  }
  function line(a,b,w,c,k){
    G.strk(a[0],a[1],a[2],b[0],b[1],b[2],w*.13,w,c[0],c[1],c[2],k,0);
  }
  function burst(p,t,r,seed){
    if(t<0||t>=1)return;
    var fade=(1-t)*(1-t),rad=r*(1-Math.exp(-4*t));
    glow(p,r*(.54+t),fire,fade*1.5);
    glow(p,rad*1.7,fire,fade*.7,42);
    glow(p,r*.11,fire,fade*fade,40,17);
    for(var j=0;j<(G.q?11:5);j++){
      var a=j*2.4+seed, v=rad*(.33+.61*hsh(j,seed));
      var d=[Math.cos(a)*v,Math.sin(a)*v,(hsh(j+5,seed)-.5)*v];
      line(V.mad(p,d,.64+t*.32),V.add(p,d),r*.037,fire,fade);
    }
  }
  // 誘爆の火球、薄い衝撃環、回転する装甲片。時間と艦番号だけで軌道を再現する。
  function nova(p,t,s,seed){
    if(t<0||t>2.7)return;
    var i,q,a,u,fade=Math.max(0,1-t/2.7),k=Math.exp(-t*4.8),r=s*(1-Math.exp(-3*t));
    glow(p,s*(.66+t),[3.6,2.9,1.9],k);
    glow(p,s*.072,[3.2,1.7,.62],k,40,28);
    if(t<1.36){
      var prev=null;
      for(i=0;i<=48;i++){
        a=i*PI/24;
        q=V.add(p,[Math.cos(a)*r*1.49,(Math.sin(a)*.31+Math.cos(a)*.14)*r,Math.sin(a)*r]);
        if(prev)G.strk(prev[0],prev[1],prev[2],q[0],q[1],q[2],s*.014,s*.014,1.6,1.25,.68,Math.pow(1-t/1.36,2),0);
        prev=q;
      }
    }
    for(i=0;i<(G.q?13:7);i++){
      u=t-i*.029;if(u<0)continue;
      a=i*2.4+seed;
      var span=s*(.18+.31*hsh(i,seed))*Math.sqrt(u);
      q=V.add(p,[Math.cos(a)*span,Math.sin(a)*span*.81,span*(hsh(i,seed+13)-.5)]);
      var f=Math.min(1,u*2.1),size=s*(.13+.27*Math.sqrt(u));
      G.spr(q[0],q[1],q[2],size,32+i%8,.24,.126,.103,fade*.55*f,0,a+.3*u);
      if(u<1.05)G.spr(q[0],q[1],q[2],size,Math.min(31,Math.floor(u*31)),2.8,1.36,.58,1-u*.88,1,a);
    }
    for(i=0;i<(G.q?24:9);i++){
      a=i*2.4+seed;
      var d=[Math.sin(a),Math.cos(a)*.68,Math.sin(i*7.3)],v=s*(.25+.74*hsh(i+1,seed));
      q=V.mad(p,d,v*t);
      line(V.mad(q,d,-v*Math.min(t,.18)),q,s*.012,fire,fade*fade);
      if(i%2===0)G.put(mesh('deb'+(i%3+1)),M.basis(a+t*3,t*4,a-t),q,s*(.022+.025*hsh(i,seed))*fade,{h:fade});
    }
  }
  function warship(e,t,power){
    var b=e.b,p=e.p,s=e.s,u=t-e.down;
    if(!e.dead){
      var flash=Math.max(0,1-(t-e.hitAt)*7);
      cruiser(p,b,s,power,flash,e.wing);
      if(flash)glow(p,48*s,e.channel==='k'?fire:ice,flash);
      if(e.hp<e.mhp*.68){
        var q=M.loc(b,p,12*s,12*s,-32*s);
        glow(q,26*s,fire,.82+.15*Math.cos(22*t));
        for(var i=0;i<5;i++){
          var a=(t*.94+i/5)%1,w=M.loc(b,q,0,a*29*s,-a*67*s);
          G.spr(w[0],w[1],w[2],s*(11+25*a),33+i,.35,.23,.2,.75*(1-a),0,a*3);
        }
      }
      return;
    }
    if(u>3.3)return;
    if(u<.56)cruiser(p,b,s,Math.max(0,1-u*3),.14, e.wing);
    for(var j=0;j<6;j++){
      var h=u-j*.09;
      if(h>=0&&h<.83)burst(M.loc(b,p,Math.sin(j*7)*11*s,(j%2?8:-6)*s,(j*31-80)*s),h/.83,64*s,j+e.index);
    }
    if(u<.56)return;
    var dt=u-.56;
    for(var side=-1;side<=1;side+=2){
      var pos=M.loc(b,p,side*dt*s*10,side*dt*s*14,side*dt*s*37);
      var basis=M.turnB(b,side*dt*.38,dt*.26,side*dt*.67);
      var scale=s*(1-ss(1.65,2.68,dt));
      if(scale>.01){
        G.put(mesh(side>0?'bowWreck':'sternWreck'),basis,pos,scale,{e:.5,h:.7*Math.exp(-dt)});
        glow(pos,36*scale,fire,.75);
      }
    }
    nova(p,dt,s*135,e.index);
  }
  function cruiser(p,b,s,power,flash,wing){
    // 遠くて小さく見えるあいだは、軽い形にする（見た目は同じ。浮いた分で味方の艦隊を描く）
    var hull=200*s>V.dist(p,W.C.p)*.32?'blockade':wing?'farB':'farA';
    G.put(mesh(hull),b,p,s,{e:power,f:flash*.53,c:wing?[.82,.92,1.24]:[1.17,1.09,1.04]});
    [-1,1].forEach(function(side){
      var q=M.loc(b,p,side*21*s,0,-94*s);
      line(V.mad(q,b.f,-(46+4*Math.sin(W.t*17))*s),q,10*s,plasma,.65*power);
      glow(q,24*s,fire,.7*power);
    });
    glow(M.loc(b,p,0,47*s,-49*s),11*s,plasma,(.45+.4*Math.sin(W.t*5))*power);
  }
  M.build.picket = function(){
    var K=M.Kit();
    K.mat({c:'#7298b2',m:.75,p:M.PAT.panel});
    K.box(0,0,0,2.5,1.4,8,{t:.16});
    [-1,1].forEach(function(s){
      K.box(s*3,0,-3,1.65,.72,4.8,{t:.39,sh:[-s*2.5,.27]});
    });
    K.mat({c:'#56dfff',e:3});
    K.box(0,0,-4,1.8,.72,.3);
    return K.build();
  };

  // 実際の護衛艦・砲台の損傷を表示。旗艦が沈黙したら外周の一斉射撃も止む。
  function damage(S){
    var B=S.boss;
    if(!B||B.id!=='cetus')return;
    B.gens.concat(B.tur).forEach(function(e,i){
      if(!e.dead)return;
      var base=[e.x,e.y,e.z],r=i<3?5:2;
      glow(base,r*(1.1+.21*Math.sin(S.t*18+i)),fire,.61);
      for(var k=0;k<3;k++){
        var a=(S.t*1.43+i*.37+k/3)%1;
        var w=V.add(base,[Math.cos(i*5+k)*a*r,(e.up||1)*a*r*1.6,-a*a*r*3]);
        glow(w,r*(.38+.63*a),a<.3?fire:plasma,(1-a)*.85);
      }
    });
    S.en.forEach(function(e){
      if(e.k!=='escort'||e.dead||e.hp>.68*e.mhp)return;
      var p=[e.x,e.y,e.z],b=M.basis(e.yaw,0,0);
      var q=M.loc(b,p,3,4,-6);
      glow(q,7,fire,.72+.24*Math.sin(S.t*22));
      if(e.hp<.34*e.mhp)burst(q,(S.t*1.3+e.seed)%1,9,12);
    });
  }

  function front(S,sound,li){
    if(S.id==='fleet'){
      damage(S);
      var B=S.boss;
      if(B&&B.dead){
        for(var n=0;n<7;n++){
          var dt=B.dt-.41*n;
          if(dt>0&&dt<2.7){
            var place=B.at((n%2?1:-1)*21,18,145-n*49);
            nova(place,dt,39+n*3,n);
            if(dt<1.2)li.push({x:place[0]+38,y:place[1]+26,z:place[2],r:142,c:[1,.36,.08],k:12*(1-dt/1.2)});
          }
        }
        if(B.dt>2.66){
          nova(B.at(0,24,-32),B.dt-2.66,143,20);
          li.push({x:86,y:16,z:-46,r:265,c:[1,.46,.12],k:15*Math.exp(-1.75*(B.dt-2.66))});
        }
      }
    }
    for(var z=W.breakups.length-1;z>=0;z--){
      var wreck=W.breakups[z], age=S.t-wreck.time;
      if(age>=2.7){W.breakups.splice(z,1);continue;}
      nova(wreck.p,age,32,16+z);
    }
    if(!S.armada||S.inside())return;
    var t=S.t,free=S.id==='fleet',broken=free&&S.boss&&S.boss.ph>0;
    var power=free&&(!S.boss||S.boss.dead)?0:broken ? .55:1;
    var high=S.id==='valley'?1:S.id==='bay'?1-ss(200,980,S.alt):0;
    for(var j=0;j<S.armada.length/4;j++){
      var lead=S.armada[4*j],dir=lead.dir,right=lead.right,rad=lead.rad,side=lead.side;
      var p=lead.p,b=lead.b,s=lead.s,cs=dir[2],y=p[1];
      if(V.dot(V.sub(p,W.C.p),W.C.v.f)<-rad*.26)continue;
      for(var i=0;i<4;i++)warship(S.armada[4*j+i],t,power);
      if(lead.dead){
        var elapsed=t-lead.down;
        if(elapsed<1.58){
          var flashPos=V.mad(p,V.norm(V.sub(W.C.p,p)),s*58);
          li.push({x:flashPos[0],y:flashPos[1],z:flashPos[2],r:s*184,c:[1,.39,.08],k:10*Math.max(0,1-Math.abs(elapsed-.56))});
        }
      }
      if(!power||lead.dead)continue;
      var muzzle=M.loc(b,p,0,14*s,84*s);
      var period=(broken?5.7:3.8)+.22*(j%4);
      var clock=(t+j*1.62+.38)%period;
      var facing=V.dot(dir,W.C.v.f);
      if(sound&&facing>.22&&W.salvoS===S&&W.salvoTime<t){
        var dt=Math.min(.25,t-W.salvoTime),pan=clamp(V.dot(dir,W.C.v.r),-.9,.9);
        var volume=(free ? .28:.165)*power*facing;
        if(clock>=.46&&clock-dt<.46)sound('sfx','eshotbig',volume,pan,.59);
        if(clock>=1.2&&clock-dt<1.2)sound('sfx','boom2',volume*.88,pan,.69);
      }
      var target=V.mad(p,right,-side*rad*(.26+.08*Math.sin(t*.72+j)));
      target[1]=y-(lerp(.2,.06,high))*rad;
      var from=V.mad(target,right,side*rad*.32);
      from[1]-=(lerp(.115,.05,high))*rad;
      if(clock<.46)glow(muzzle,s*(8+clock*52),plasma,clock*1.85);
      for(i=0;i<3;i++){
        var u=(clock-.46-i*.147)/.74;
        var end=V.mad(target,right,i*side*rad*.032);
        end[1]+=i*.022*rad;
        if(i===0&&u>0&&u<1){
          line(muzzle,V.lerp(muzzle,end,u),rad*.0021,plasma,.49);
          glow(muzzle,rad*.034,fire,(1-u)*.87);
        }
        if(u>=0&&u<1){
          var tip=V.lerp(muzzle,end,u);
          line(V.lerp(muzzle,end,Math.max(0,u-.43)),tip,rad*.0039,plasma,.9);
          glow(tip,rad*.015,fire,.9);
          if(u>.26)line(V.lerp(from,end,Math.max(0,(u-.52)/.74)),V.lerp(from,end,(u-.26)/.74),rad*.0029,ice,.95);
        }
        burst(end,(u-1)*1.19,rad*(i ? .042:.078),j*7+i);
      }
      // 上下に分かれる小隊。遠景用の航跡は薄く、照準付近を通過させない。
      for(i=0;i<(G.q?3:2);i++){
        var a=t*.77+j+i*.092;
        var jet=V.mad(target,right,rad*(.115*Math.sin(a)+side*.107));
        jet[1]+=rad*(.048*Math.cos(a)+i*.013);
        var tail=V.mad(jet,right,-rad*.048*Math.cos(a));tail[1]+=rad*.02*Math.sin(a);
        line(tail,jet,.0029*rad,ice,.59);
        glow(jet,.009*rad,ice,.89);
        G.put(mesh('picket'),M.look(V.norm(V.sub(jet,tail))),jet,rad*.0024);
      }
    }
  }

  function special(S, li, sound) {
    front(S,sound,li);W.salvoTime=S.t;W.salvoS=S;
    var i; if (S.id === 'light' && S.rp) { var s0 = 24, m0 = Math.floor(S.z / s0) - 1, k; for (k = 0; k < 5; k++) { var pr = null; for (i = 0; i < 17; i++) { var zz2 = (m0 + i) * s0, c2 = S.rp(zz2 - S.z + S.way), a2 = k * 1.2566 + zz2 * 0.011, r2 = 13.5 + 2.5 * Math.sin(zz2 * 0.02 + k * 2), q2 = [c2[0] + Math.cos(a2) * r2 * 1.15, c2[1] + Math.sin(a2) * r2, zz2]; if (pr) { var fa = ss(0, 60, zz2 - S.z) * (1 - ss(250, 380, zz2 - S.z)) * (0.5 + 0.35 * Math.sin(zz2 * 0.05 - W.t * 9 + k)); if (fa > 0.02) { G.strk(pr[0], pr[1], pr[2], q2[0], q2[1], q2[2], 0.55, 0.55, 0.10, 0.42, 1.5, fa * 0.5, 5); G.strk(pr[0], pr[1], pr[2], q2[0], q2[1], q2[2], 0.13, 0.13, 0.6, 1.2, 2.2, fa, 5); } } pr = q2; } } }
    if (S.id === 'light') { var st = 46, k0 = Math.floor(S.z / st); for (i = 0; i < 16; i++) { var n = k0 + i, z = n * st, j; for (j = 0; j < 3; j++) { var h = hsh(n, j + 3), a = h * 6.283 + j * 2.1, r = 22 + hsh(n, j + 30) * 30, c = S.rp ? S.rp(z - S.z + S.way) : [0, 0], x = c[0] * 0.7 + Math.cos(a) * r, y = c[1] * 0.7 + Math.sin(a) * r * 0.8, l = 60 + h * 80; G.strk(x, y, z, x, y, z + l, 0.35 + h * 0.5, 0.35 + h * 0.5, 0.12, 0.45, 1.3, 0.62, 6); } if (i > 1 && n % 2 === 0) G.spr((S.rp ? S.rp(z - S.z + S.way)[0] : 0) * 0.6 + (hsh(n, 77) - 0.5) * 60, (hsh(n, 78) - 0.5) * 44, z, 40, 40, 0.03, 0.12, 0.34, 0.5 * ss(20, 90, z - S.z)); } }
    if (S.id === 'escape' && S.adv < 3860) { var d = clamp(S.fireD, 0, 130), ins = S.adv < 3575, zf = ins ? S.z - 14 - d * 0.55 : S.z - (S.adv - 3554) / S.advK; for (i = 0; i < 3; i++) if (W.dt > 0) { var an = R.r(0, 6.283), rr = Math.sqrt(R()) * (ins ? 19 : 14); F.add({ x: Math.cos(an) * rr, y: 7 + Math.sin(an) * rr * 0.9, z: zf + R.r(-8, 6), vx: ins ? 0 : Math.cos(an) * R.r(6, 20), vy: ins ? 0 : Math.sin(an) * R.r(6, 16) + 5, vz: ins ? S.v * 0.96 : R.r(16, 80), T: ins ? 0.5 : R.r(0.7, 1.2), s0: 7, s1: ins ? 15 : R.r(20, 32), fr: 2, fe: 29, r: 1.5, g: 0.95, b: 0.62, add: 0.25, rot: R.r(0, 6), vr: R.r(-0.5, 0.5), drag: 0.6 }); } li.push({ x: 0, y: 4, z: S.z - 16, r: 90, c: [1, 0.45, 0.15], k: 2.6 * (1 - d / 170) }); if (W.dt > 0 && R() < 0.10) { var sx = R.s() * R.r(17.5, 22), zz = S.z + R.r(40, 170); F.boom(sx, R.r(-8, 22), zz, R.r(1.3, 2.3), 0); F.quake(0.35); }      /* 壁ぎわだけ（道をかくさない） */ if (R() < 0.4) F.spark(R.r(-20, 20), 26, S.z + R.r(20, 140), R.r(-3, 3), -R.r(10, 40), 0, 0.8, 0.09, 3, 1.3, 0.4); }
    if (S.id === 'escape' && S.lit > 0) for (i = 0; i < 34; i++) { var h1 = hsh(i, 5), sp = 200 + hsh(i, 6) * 190, z1 = ((W.t * sp + h1 * 3000) % 1100) - 150, a1 = hsh(i, 7) * PI, r1 = 12 + hsh(i, 8) * 60, u1 = Math.max(0, z1) / 950, x1 = Math.cos(a1) * r1 * (1 - u1 * 0.6) + z1 * 0.15, y1 = 7 + Math.sin(a1) * r1 * 0.8 * (1 - u1 * 0.5) + z1 * 0.17, l1 = 36 + h1 * 60, f1 = S.lit * ss(-150, 0, z1) * (1 - ss(700, 950, z1)); G.strk(x1, y1, S.z + z1, x1 + l1 * 0.15, y1 + l1 * 0.17, S.z + z1 + l1, 0.5 + h1 * 0.7, 0.5 + h1 * 0.7, 0.25, 0.8, 2.3, f1, 6); if (i % 3 === 0) G.spr(x1 + l1 * 0.12, y1 + l1 * 0.14, S.z + z1 + l1 * 0.8, 2.4, 42, 0.8, 1.6, 2.8, f1, 1, i); }
    if (S.id === 'bay' && S.alt < 26 && W.dt > 0) { var P = S.P, hh = P.y + S.alt; if (hh < 9 && R() < 0.85) { var sd = R.s(); F.add({ x: P.x + sd * R.r(1, 5), y: -S.alt + 0.4, z: S.z - R.r(0, 6), vx: sd * R.r(3, 9), vy: R.r(3, 9) * (1.3 - hh / 9), vz: S.v * 0.25, T: 0.55, s0: 0.7, s1: 2.6, fr: 32 + R.i(8), r: 0.5, g: 0.45, b: 0.6, a: 0.5 * (1 - hh / 9), add: 0.2, rot: R.r(0, 6), drag: 1 }); } }
  }

  // ---------------------------------------------------------------- 起きたこと → 光と粒
  W.event = function (e, S) {
    var P = S.P, vz = S.mode === 'rail' ? S.v : 0, i, C = W.C, k = e.k; if (W.war) W.war.event(e, S); if (W.dodge) W.dodge.event(e, S); if(k==='detonate'){F.quake(e.wing ? .18:.48);F.kick=Math.max(F.kick,.15);}
    else if (k === 'boom') { var s = e.s; if(e.en==='escort')W.breakups.push({time:S.t,p:[e.x,e.y,e.z]}); if (e.en === 'missile') { F.boom(e.x, e.y, e.z, 0.7, vz * 0.6, { nodeb: 1 }); return; } F.boom(e.x, e.y, e.z, s, vz * 0.55); if (s > 1.9) F.quake(0.3 + s * 0.12); if (s > 3) F.wave(e.x, e.y, e.z, s * 6, 0.6, [1, 0.6, 0.4], vz * 0.5, 0.8); }
    else if (k === 'hit') { if (e.rock) F.hit(e.x, e.y, e.z, [1, 0.55, 0.35], e.d || 2, vz * 0.6); else F.hit(e.x, e.y, e.z, e.weak ? [0.4, 0.45, 0.6] : e.ch === 'k' ? [1, 0.4, 0.35] : e.ch === 'a' ? [0.4, 0.7, 1] : [1, 0.85, 0.5], e.d || 2, vz * 0.8); }
    else if (k === 'spark') F.hit(e.x, e.y, e.z, e.clang ? [1, 0.8, 0.45] : [0.7, 0.6, 0.6], 2, vz * 0.5); else if (k === 'blast' && e.soft) { F.wave(e.x, e.y, e.z, 34, 0.9, [1.5, 0.75, 0.9], 0, 1.2); F.wave(e.x, e.y, e.z, 20, 0.6, [1.6, 1.3, 0.8], 0, 1); F.glint(e.x, e.y, e.z - 1, 22, [2.4, 1.7, 1.2], 0.45, 0); F.quake(0.5); F.flash = [0.14, 0.08, 0.09]; for (i = 0; i < 26; i++) F.spark(e.x + R.r(-3, 3), e.y + R.r(-3, 3), e.z - 1, R.r(-34, 34), R.r(-20, 30), R.r(-30, 6), 0.9, 0.10, 2.4, 1.4, 0.6); } else if (k === 'blast') { F.boom(e.x, e.y, e.z, 2.6, vz * 0.4, { c: [1, 0.7, 1.3], nodeb: 1 }); F.wave(e.x, e.y, e.z, e.r, 0.45, [1, 0.4, 0.6], 0); F.quake(0.5); }
    else if (k === 'bigboom') F.big(e.x, e.y, e.z, S.mode === 'free' ? 60 : 16, vz); else if (k === 'rock') F.rock(e.x, e.y, e.z, e.r, e.v, vz, S.id === 'light'); else if (k === 'refl') { F.glint(e.x, e.y, e.z, 5, [2.4, 2.2, 1.6], 0.2, vz); F.kick = Math.max(F.kick, 0.4); }
    else if (k === 'shot') { var b = C.sb || B0, p = C.sp || [P.x, P.y, P.z]; if (e.ch === 'k') { var m = M.loc(b, p, 0, -0.2, 3.4); F.add({ x: m[0], y: m[1], z: m[2], vz: vz, T: 0.07, s0: 2.2, s1: 1, fr: 42, r: 2.8, g: 0.8, b: 0.7, rot: R.r(0, 3) }); } else { var m2 = M.loc(b, p, (P.gun ? 1 : -1) * 0.9, -0.2, 3.1); F.add({ x: m2[0], y: m2[1], z: m2[2], vz: vz, T: 0.05, s0: 1.4, s1: 0.6, fr: 42, r: 0.8, g: 1.6, b: 3 }); } }
    else if (k === 'chg') { F.kick = Math.max(F.kick, 0.6); var c0 = e.ch === 'k' ? [2.8, 0.6, 0.6] : [0.7, 1.5, 3]; F.add({ x: P.x, y: P.y, z: P.z + 3, vz: vz, T: 0.3, s0: 3, s1: 11, fr: 41, r: c0[0], g: c0[1], b: c0[2] }); }
    else if (k === 'eshot') { if (e.w === 'fake') { var t = e.to, d = V.sub([t.x + R.r(-3, 3), t.y + R.r(-3, 3), t.z], [e.x, e.y, e.z]), l = V.norm(d); F.spark(e.x, e.y, e.z, l[0] * 90, l[1] * 90, l[2] * 90 + vz, 0.4, 0.2, 2.6, 0.7, 0.5, 0); } else F.add({ x: e.x, y: e.y, z: e.z, vz: vz, T: 0.12, s0: 3, s1: 1.2, fr: 42, r: 2.4, g: 0.8, b: 0.6 }); }
    else if (k === 'hurt') { F.quake(0.9 + Math.min(1, e.d / 20)); for (i = 0; i < 10; i++) F.spark(P.x, P.y, P.z + 1, R.r(-24, 24), R.r(-20, 20), vz + R.r(-20, 20), 0.5, 0.08, 3, 1.2, 0.5); } else if (k === 'dead') { C.dead = 1; F.big(P.x, P.y, P.z, 4.5, vz * 0.4); F.boom(P.x, P.y, P.z, 3, vz * 0.4); F.quake(2.4); }
    else if (k === 'multi') { F.add({ x: e.x, y: e.y, z: e.z, vz: vz * 0.6, T: 0.4, s0: 4, s1: 18, fr: 41, r: 1.6, g: 1.5, b: 0.8 }); } else if (k === 'frag' || k === 'getkit' || k === 'getcross' || k === 'heal' || k === 'kit') { var c = k === 'frag' ? [0.6, 1.3, 2.8] : k === 'getcross' ? [2, 0.8, 2.2] : [0.6, 2.4, 1.2]; for (i = 0; i < 14; i++) { var a = i / 14 * 6.283; F.add({ x: P.x + Math.cos(a) * 4, y: P.y + Math.sin(a) * 3, z: P.z, vx: -Math.cos(a) * 5, vy: -Math.sin(a) * 4 + 3, vz: vz, T: 0.6, s0: 0.9, s1: 0.1, fr: 40, r: c[0], g: c[1], b: c[2] }); } F.add({ x: P.x, y: P.y, z: P.z, vz: vz, T: 0.4, s0: 3, s1: 12, fr: 41, r: c[0], g: c[1], b: c[2] }); F.glint(P.x, P.y, P.z + 1, 10, c, 0.3, vz); }
    else if (k === 'ring') F.kick = Math.max(F.kick, 0.8); else if (k === 'cross') { F.kick = 1; F.flash = [0.08, 0.06, 0.12]; } else if (k === 'crossboom') { F.flash = [0.42, 0.34, 0.5]; F.quake(1.8); F.wave(P.x, P.y, P.z + (S.mode === 'free' ? 0 : 50), 190, 0.7, [0.9, 0.5, 1], vz); F.wave(P.x, P.y, P.z + (S.mode === 'free' ? 0 : 50), 120, 0.5, [1, 0.3, 0.35], vz); }
    else if (k === 'boost') { F.kick = 0.5; F.add({ x: P.x, y: P.y, z: P.z - 3, vz: vz, T: 0.3, s0: 3, s1: 12, fr: 41, r: 0.9, g: 0.9, b: 1.4 }); } else if (k === 'gen' || k === 'guard') { F.quake(0.8); if (k === 'gen') F.flash = [0.2, 0.12, 0.06]; else F.boom(e.x, e.y, e.z, 1.3, vz * 0.6); } else if (k === 'shielddown') { F.flash = [0.4, 0.26, 0.16]; F.wave(0, 6, 0, 260, 1.4, [1, 0.6, 0.35], 0, 1.4); F.quake(1.4); }
    else if (k === 'phase') F.quake(0.8); else if (k === 'burn') C.burn = 1; else if (k === 'silence') { C.out = 1; W.cine({ T: 7.0, yaw: PI * 0.86, pitch: 0.16, d: 20, h: 3.2, sx: 3 }); } else if (k === 'out') { F.flash = [0.7, 0.6, 0.55]; F.quake(2); W.cine({ T: 6.4, yaw: PI * 0.93, pitch: -0.04, d: 26, h: 3 }); C.gone = 0.01; } else if (k === 'fragback') { for (i = 0; i < 12; i++) F.spark(e.x, e.y, e.z, R.r(-20, 20), R.r(-20, 20), vz * 0.5, 0.9, 0.12, 0.6, 1.4, 3); } else if (k === 'saved') { var w = S.wm1(e.who); if (w) F.glint(w.x, w.y, w.z, 14, [0.6, 2.4, 1.4], 0.4, vz); }
    else if (k === 'wmout') F.boom(e.x, e.y, e.z, 1, vz * 0.8);
  };

  // ---------------------------------------------------------------- 画面に重ねる印
  function px(x, y, z) { var q = G.project(x, y, z); return [q[0] * G.vw, q[1] * G.vh, q[2]]; } W.px = px;
  function missiles(S,u){
    var b=W.C.v;
    S.en.forEach(function(e){
      if(e.k!=='missile'||e.dead||e.gone)return;
      var d=V.sub([e.x,e.y,e.z],[S.P.x,S.P.y,S.P.z]),r=V.len(d);
      if(r>155)return;
      var q=px(e.x,e.y,e.z),x=q[0],y=q[1],k=clamp(1-r/155,.32,1);
      var w=(12+k*10)*u;
      if(q[2]>0&&x>w&&x<G.vw-w&&y>w&&y<G.vh-w){
        G.ui(x,y,w,w,PI/4,2,1.8*u,.4,1,.27,.14,.96);
      }else{
        var a=V.dot(d,b.r),h=V.dot(d,b.u),theta=Math.atan2(a,h);
        if(Math.hypot(a,h)<.1)theta=PI;
        x=G.vw*(.5+.32*Math.sin(theta));y=G.vh*(.5-.29*Math.cos(theta));
        G.ui(x,y,10*u,12*u,theta,4,0,0,1,.24,.1,.62+.31*k);
      }
    });
  }
  function marks(S) {
    var P = S.P, u = W.u || Math.min(G.vw / 1280, G.vh / 720), ch = P.ch === 'k' ? [1, 0.36, 0.40] : [0.42, 0.78, 1], i, q, C = W.C; if (S.over || C.dead || C.cw > 0.15 || S.flags.nohud) return; var f = P.f, n = px(P.x + f[0] * 46, P.y + f[1] * 46, P.z + f[2] * 46), z = px(P.x + f[0] * 125, P.y + f[1] * 125, P.z + f[2] * 125), hot = !!S.aim, w = 2 * u;
    if (n[2] > 0) { G.ui(n[0], n[1], 25 * u, 25 * u, 0, 0, 1.0 * u + 0.4, 0.52, 0, 0, 0, 0.35); G.ui(n[0], n[1], 24 * u, 24 * u, 0, 0, 0.8 * u + 0.25, 0.52, ch[0], ch[1], ch[2], 0.85); if (P.chg > 0.05) { var k = clamp(P.chg / 0.55, 0, 1); G.ui(n[0], n[1], 32 * u, 32 * u, 0, 1, k, 2.4 * u, k >= 1 ? 1 : ch[0], k >= 1 ? 1 : ch[1], k >= 1 ? 1 : ch[2], 0.9); } }
    if (z[2] > 0) { var c = hot ? [1, 0.93, 0.55] : ch; G.ui(z[0], z[1], 13 * u, 13 * u, 0, 0, 0.7 * u + 0.25, 0.48, c[0], c[1], c[2], 0.95); G.ui(z[0], z[1], 1.8 * u, 1.8 * u, 0, 3, 0, 0, c[0], c[1], c[2], 0.9); }
    P.locks.forEach(function (e, j) { q = px(e.x, e.y, e.z); if (q[2] > 0) { var s = (17 + 4 * Math.sin(W.t * 14)) * u; G.ui(q[0], q[1], s, s, 0, 2, 1.1 * u, 0.45, 0.45, 0.85, 1, 1); G.ui(q[0], q[1], s * 1.5, s * 1.5, W.t * 2 + j, 8, 4, 1.4 * u, 0.45, 0.85, 1, 0.7); } });
    for (i = 0; i < S.en.length; i++) { var e = S.en[i]; if (e.dead || e.gone || (e.delay && e.t < e.delay)) continue; if (e.tag) { q = px(e.x, e.y + 4, e.z); if (q[2] > 0) G.ui(q[0], q[1] - 12 * u, 8 * u, 7 * u, PI, 4, 0, 0, 1, 0.72, 0.25, 0.95); } if (e.hp < e.mhp && e.mhp > 13 && e.on && !e.boss && e.k !== 'shieldp') { q = px(e.x, e.y + e.r + 1.2, e.z); if (q[2] > 4 && q[2] < 260) { var bw = 20 * u, r = e.hp / e.mhp; G.ui(q[0], q[1], bw + 1.4, 3.2 * u, 0, 3, 0, 0, 0.02, 0.02, 0.05, 0.6); G.ui(q[0] - bw * (1 - r), q[1], bw * r, 2 * u, 0, 3, 0, 0, 1, 0.55, 0.3, 0.95); } } if (e.boss && e.on && e.hp > 0 && e.k === 'part' && !e.dead && e.nm && S.mode !== 'free' && e.flash > 0) { } }
    if(S.armada&&!S.inside())S.armada.forEach(function(e){
      var hot=S.aim===e||P.locks.indexOf(e)>=0;
      if(e.dead||(!hot&&e.hp===e.mhp))return;
      var pt=px(e.x,e.y,e.z);
      if(pt[2]<5)return;
      var x=pt[0],y=pt[1],w=clamp(1360*e.s/pt[2]*32,24,82)*u,h=w*.36;
      if(hot)G.ui(x,y,w,h,0,0,1.6*u,.28,1,.76,.25,1);
      var size=32*u,r=e.hp/e.mhp;
      G.ui(x,y-h-6*u,size+2,3*u,0,3,0,0,.025,.025,.07,.94);
      G.ui(x-size*(1-r),y-h-6*u,size*r,1.8*u,0,3,0,0,1,r*.57+.12,.09,.97);
    });
    missiles(S,u); if (W.war) W.war.marks(S, u);
    if (S.mode === 'free') { objective(S, u); radar(S, u); }
  }
  function targets(S) { var B = S.boss, a = []; if (B && B.id === 'cetus' && (!S.act || S.act === 3)) { if (B.ph === 0) B.gens.forEach(function (g) { if (!g.dead) a.push([g, 0]); }); else if (!B.core.dead) a.push([B.core, 0]); } if (W.war) W.war.targets(S, a); S.wm.forEach(function (w) { if (w.ch && !w.out) a.push([w, 1]); }); return a; } W.targets = targets;
  function objective(S, u) {      // 目標の印。画面の外なら、ふちに矢印
    targets(S).forEach(function (t) { var e = t[0], q = px(e.x, e.y, e.z), c = t[1] ? [0.45, 1, 0.7] : [1, 0.76, 0.3], x = q[0], y = q[1], out = q[2] <= 0 || x < 30 || y < 30 || x > G.vw - 30 || y > G.vh - 30; if (!out) { var s = clamp(2600 / q[2], 16, 46) * u; G.ui(x, y, s, s, PI / 4, 0, 0.8 * u + 0.3, 0.6, c[0], c[1], c[2], 0.85); } else { var d = V.sub([e.x, e.y, e.z], W.C.p), b = W.C.v, a = V.dot(d, b.r), h = V.dot(d, b.u), l = Math.hypot(a, h) || 1, cx = G.vw / 2, cy = G.vh / 2, rx = G.vw * 0.40, ry = G.vh * 0.36, X = cx + a / l * rx, Y = cy - h / l * ry; G.ui(X, Y, 11 * u, 14 * u, Math.atan2(a, h), 4, 0, 0, c[0], c[1], c[2], 0.6 + 0.35 * Math.sin(W.t * 6)); } });
    S.it.forEach(function (e) { if (e.k === 'ring') return; var q = px(e.x, e.y, e.z); if (q[2] < 30) return; var c = e.k === 'frag' ? [0.4, 0.8, 1] : [0.4, 1, 0.65]; G.ui(q[0], q[1], 7 * u, 7 * u, 0, 2, 0.9 * u, 0, c[0], c[1], c[2], 0.65); });
  }
  function radar(S, u) {      // 小さな丸い地図: まん中が自分、上が前
    var P = S.P, r = 58 * u, X = G.vw - r - 22 * u, Y = W.touch ? r + (W.radY || 112) * u : G.vh - r - 78 * u, k = r / 330, cy = Math.cos(P.yaw), sy = Math.sin(P.yaw), i; W.rad = [X, Y, r]; G.ui(X, Y, r, r, 0, 5, 0.2, 0, 0.02, 0.05, 0.12, 0.62); G.ui(X, Y, r, r, 0, 1, 1, 1.2 * u, 0.5, 0.75, 1, 0.55); G.ui(X, Y, r * 0.5, r * 0.5, 0, 1, 1, 1, 0.5, 0.75, 1, 0.22); G.ui(X, Y, r, r, 0, 7, 0.5, 0.93, 0.5, 0.75, 1, 0.5);
    function dot(x, y, z, c, s, kd) { var dx = x - P.x, dz = z - P.z, a = (dx * cy - dz * sy) * k, b = (dx * sy + dz * cy) * k, l = Math.hypot(a, b); if (l > r - 4) { a *= (r - 4) / l; b *= (r - 4) / l; } G.ui(X + a, Y - b, s, s, 0, kd || 3, 0.8, 0, c[0], c[1], c[2], 0.95); if (kd === 2) return; var h = clamp((y - P.y) * k * 0.6, -9 * u, 9 * u); if (Math.abs(h) > 3 * u) G.ui(X + a, Y - b - h / 2, 0.5, Math.abs(h) / 2, 0, 3, 0, 0, c[0], c[1], c[2], 0.5); }
    [-200, -140, -80, -20, 40, 100, 160, 205].forEach(function (z) { dot(0, P.y, z, [0.55, 0.4, 0.42], 3.2 * u, 3); }); for (i = 0; i < S.en.length; i++) { var e = S.en[i]; if (e.dead || e.gone || e.boss || e.k === 'missile') continue; dot(e.x, e.y, e.z, e.tag ? [1, 0.72, 0.25] : [1, 0.32, 0.35], (e.k === 'escort' ? 3.2 : 1.9) * u); } S.it.forEach(function (t) { if (t.k === 'frag') dot(t.x, t.y, t.z, [0.4, 0.8, 1], 1.5 * u); }); S.wm.forEach(function (w) { if (!w.out) dot(w.x, w.y, w.z, w.who === 'saki' ? [0.4, 1, 0.9] : [1, 0.7, 0.3], 1.8 * u); }); if (W.war) W.war.radar(S, dot, u); targets(S).forEach(function (t) { if (!t[1]) dot(t[0].x, t[0].y, t[0].z, [1, 0.8, 0.3], 4.2 * u, 2); }); G.ui(X, Y, 4 * u, 5.4 * u, 0, 4, 0, 0, 1, 1, 1, 0.95);
  }

  // ---------------------------------------------------------------- 1 コマ
  W.draw = function (S, dt, o) {
    o = o || {}; W.dt = dt; W.t += dt; F.v = S.mode === 'rail' ? S.v : 0; G.org[0] = G.org[1] = 0; G.org[2] = S.mode === 'rail' ? S.z : 0; if (S.flame > 0.93 && S.space) W.C.out = 1; F.step(dt); camera(S, dt); var E = env(S), li = [], i, C = W.C; if (o.fade !== undefined) { E.post.fade = Math.max(E.post.fade || 0, o.fade); if (o.fade > 0) E.post.fadeC = o.fadeC || [0, 0, 0]; }
    G.bend = E.bend; G.begin(); G.camera(C.p, C.v, fovFor(C.fov), E.near, E.far); terrain(S); if (S.id === 'bay') clouds(S); if (W.war) W.war.sky(S); things(S, li); for (i = 0; i < S.en.length; i++) enemy(S, S.en[i], li); boss(S, li); if (W.war) W.war.draw(S, li); wingmen(S, li); ship(S, E, li); F.draw(mesh); if (S.paint) S.paint(li); if (!S.scene) { dust(S, E); if (W.dodge) { W.dodge.wind(S); W.dodge.guide(S); } } special(S, li, o.sound); shots(S, li); if (!o.nomarks && !S.scene) marks(S);
    if (W.hot > 0) { W.hot--; var h0 = V.mad(C.p, C.v.f, 30); G.put(mesh('fxSph'), B0, h0, 0.01, { e: 0, f: 0, w: 0 }); G.spr(h0[0], h0[1], h0[2], 0.01, 0, 0, 0, 0, 0); G.strk(h0[0], h0[1], h0[2], h0[0], h0[1], h0[2] + 0.01, 0.01, 0.01, 0, 0, 0, 0, 0); }      // 見えない粒・光線・膜を 1 つずつ描いて、はじめて出る瞬間の引っかかりを無くす
    E.lights = F.lights(li, [S.P.x, S.P.y, S.P.z + (S.mode === 'free' ? 0 : 16)]); if (!o.dry) G.render(E); return E;
  };
  W.X = { glow: glow, line: line, burst: burst, nova: nova, plume: plume, tele: tele, cruiser: cruiser };      // moon_war_view.js で使う
})(typeof window !== 'undefined' ? window : globalThis);

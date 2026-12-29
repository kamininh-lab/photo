'use strict';
// ============================================================
//  m_boy.js : 昔の四角（玉龍学園の制服・眼鏡の少年）と、昼休みのみんな（止まった人かげ）
//    四角 = 紅と蒼と同じ作り方の 3D モデル（data/shikaku.kvz。作り手は dev/ch6_wip/boy。しぐさは 15 で、名前で呼ぶ）
//    みんな = この作品のために作った人形（止まっているので、形は 1 つずつ焼きこんである）
//    boyPut(x, y, z, 向き°, しぐさ)・boyAct('stand' か {act, go:[[x,z]…], v, then, turn, lk, shard, off})・boyTick・boyDraw
//    MINNA = みんなの立つ所。灯がうばわれると光の影になって止まり、灯がもどると色がもどる（うごきだすのは、チャイムの続きが鳴ってから）
// ============================================================
const DL = { hip: 0.80, neck: 0.53, sh: 0.47, sx: 0.165, up: 0.255, th: 0.40 };      // 腰の高さ・首・肩・肩はば・上うで・もも
const DC = { jk: '#24315c', jk2: '#1b2547', pt: '#2b3350', sk: '#2e3b6a', sk2: '#22305a', sh: '#f4f6fb', tie: '#8f2437', skin: '#ffd9bf', shoe: '#2a2430', sock: '#1f2847', gold: '#e8b84a' };

// ---------- 形 ----------
const mnRnd = s => { let v = s * 7919 + 13; return () => (v = (v * 16807 + 11) % 2147483647) / 2147483647; };
function dlTorso(b, o) {
  const g = o.girl, w = g ? 0.9 : 1, L = g ? DC.sk : DC.pt;
  b.at(mS(1, 1, 0.66), b => b.lathe([[-0.075, 0.118 * w, L], [-0.02, 0.146 * w, L], [0.035, 0.143 * w, L], [0.035, 0.150 * w, DC.jk], [0.15, 0.139 * w, DC.jk], [0.30, 0.161 * w, DC.jk], [0.41, 0.166 * w, DC.jk], [0.475, 0.128 * w, DC.jk], [0.505, 0.082, DC.jk], [0.505, 0.072, DC.sh], [0.532, 0.060, DC.sh], [0.532, 0.050, DC.skin], [0.60, 0.047, DC.skin]], 16, DC.jk));
  b.at(mM(mT(0, 0.265, -0.1085 * w), mX(0.17)), b => {
    b.slab([[-0.052, 0.225], [0, 0.0], [0.052, 0.225]], -0.004, 0.02, DC.sh);
    if (g) { b.slab([[-0.045, 0.205], [0, 0.182], [-0.040, 0.165]], -0.018, -0.006, DC.tie); b.slab([[0.045, 0.205], [0.040, 0.165], [0, 0.182]], -0.018, -0.006, DC.tie); b.box(-0.010, 0.172, -0.022, 0.010, 0.196, -0.006, DC.tie); } else b.slab([[-0.013, 0.205], [-0.019, 0.055], [0, 0.028], [0.019, 0.055], [0.013, 0.205]], -0.013, -0.004, DC.tie);
    for (const s of [-1, 1]) b.quad([[s * 0.058, 0.232, -0.006], [s * 0.004, -0.004, -0.010], [s * 0.030, 0.045, -0.013], [s * 0.088, 0.170, -0.005]], DC.jk2);
  });
  for (const y of [0.215, 0.135]) b.sph(0.004, y, -0.099 * w, 0.0095, DC.gold, 0, 5); b.at(mM(mT(-0.085 * w, 0.355, -0.095 * w), mY(-0.5)), b => b.slab([0, 1, 2, 3, 4, 5].map(i => [Math.sin(i * 1.0472) * 0.019, Math.cos(i * 1.0472) * 0.019]), -0.010, 0.0, DC.gold));      // 胸の校章：金の六角
  if (g) { const R = [[0.045, 0.128], [-0.02, 0.150], [-0.16, 0.186], [-0.305, 0.214]], N = 18; b.at(mS(1, 1, 0.80), b => { for (let i = 0; i < R.length - 1; i++) for (let j = 0; j < N * 2; j++) { const p = (r, k) => { const a = k / (N * 2) * 6.28318, q = R[r][1] * (k % 2 ? 1 : 1 - 0.055 * r); return [Math.sin(a) * q, R[r][0], Math.cos(a) * q]; }; b.quad([p(i, j), p(i, j + 1), p(i + 1, j + 1), p(i + 1, j)], j % 2 ? DC.sk : DC.sk2); } }); }
}
// 髪：頭のまるみに、毛たばを重ねる
function dlHair(b, o, R) {
  const c = o.hair, c2 = o.hair2 || c, st = o.style || 'short', fl = o.fluffy || 0; b.sph(0, 0.186, 0.015, 0.1285, c, 0, 12, 1.06);
  const lock = (P, r, k) => b.tube(P, [r * 0.55, r, r * 0.86, r * 0.52, 0.002], 6, k ? c2 : c);
  const nb = 9; for (let i = 0; i < nb; i++) { const u = (i / (nb - 1) - 0.5) * 2, w = (R() - 0.5) * 0.02, x = u * 0.105, d = Math.cos(u * 1.15), len = 0.030 + 0.030 * R() + (Math.abs(u) > 0.75 ? 0.045 : 0); lock([[x * 0.35, 0.312, 0.0], [x * 0.75, 0.306, -0.070 * d], [x * 0.98 + w * 0.4, 0.268, -0.116 * d], [x * 1.05 + w, 0.268 - len * 0.55, -0.132 * d - 0.004], [x * 1.08 + w * (1.5 + fl * 2), 0.268 - len, -0.128 * d - fl * 0.012]], 0.021, i % 3 === 1); }      // 前髪
  const ns = 17; for (let i = 0; i < ns; i++) { const a = 0.85 + (6.283 - 1.7) * i / (ns - 1), s = Math.sin(a), q = -Math.cos(a), v = R() * 0.03, lo = st === 'short' ? 0.105 - v : st === 'bob' ? 0.045 - v : 0.09, out = 1 + fl * (0.10 + 0.12 * R()) + (st === 'bob' ? 0.02 : 0), h = (R() - 0.5) * 0.02; lock([[s * 0.03, 0.315, q * 0.03 + 0.012], [s * 0.095, 0.285, q * 0.092 + 0.014], [s * 0.130, 0.215, q * 0.126 + 0.014], [s * 0.134 * out + h, 0.145, q * 0.130 * out + 0.012], [s * (st === 'bob' ? 0.106 : 0.126 * (1 + fl * 0.35)), lo, q * (st === 'bob' ? 0.104 : 0.122 * (1 + fl * 0.35)) + 0.010]], 0.030, i % 4 === 2); }
  if (fl) for (let i = 0; i < 9; i++) { const a = R() * 6.283, s = Math.sin(a), q = Math.cos(a), r = 0.05 + R() * 0.05; lock([[s * r * 0.4, 0.318, q * r * 0.4 + 0.01], [s * r, 0.330, q * r + 0.01], [s * r * 1.6, 0.318, q * r * 1.6 + 0.01], [s * r * 2.1, 0.292, q * r * 2.1 + 0.01], [s * r * 2.45, 0.285, q * r * 2.4 + 0.01]], 0.020, i % 2); }
  if (st === 'pony') { b.sph(0, 0.255, 0.146, 0.026, DC.tie, 0, 6); for (let i = 0; i < 6; i++) { const u = (i / 5 - 0.5) * 2; lock([[0, 0.258, 0.140], [u * 0.022, 0.262, 0.185], [u * 0.034, 0.215, 0.222], [u * 0.032, 0.120, 0.216], [u * 0.012, 0.030, 0.190]], 0.026, i % 2); } }
  if (st === 'twin') for (const s of [-1, 1]) { b.sph(s * 0.118, 0.150, 0.045, 0.019, DC.tie, 0, 6); for (let i = 0; i < 3; i++) lock([[s * 0.118, 0.15, 0.045], [s * 0.150, 0.125, 0.045 + i * 0.012], [s * 0.158, 0.060, 0.040 + i * 0.014], [s * 0.150, -0.01, 0.030 + i * 0.012], [s * 0.138, -0.070, 0.02]], 0.022, i % 2); }
  if (st === 'long') for (let i = 0; i < 9; i++) { const a = 1.7 + (6.283 - 3.4) * i / 8, s = Math.sin(a), q = -Math.cos(a); lock([[s * 0.110, 0.24, q * 0.105 + 0.014], [s * 0.128, 0.12, q * 0.120 + 0.014], [s * 0.124, -0.02, q * 0.118 + 0.022], [s * 0.118, -0.14, q * 0.112 + 0.028], [s * 0.10, -0.235 + 0.02 * (i % 3), q * 0.10 + 0.024]], 0.030, i % 3 === 1); }
}
function dlHead(b, o) {
  const R = mnRnd(o.seed || 1), S = o.skin || DC.skin; b.at(mT(0, 0.045, 0), b => {
    b.sph(0, 0.165, 0, 0.1185, S, 0, 14, 1.10); b.at(mM(mT(0, 0.088, -0.030), mS(1, 0.72, 0.92)), b => b.sph(0, 0, 0, 0.072, S, 0, 9)); for (const s of [-1, 1]) b.sph(s * 0.1165, 0.150, 0.004, 0.0205, S, 0, 6, 1.35); b.sph(0, 0.143, -0.1185, 0.0075, S, 0, 5);
    const oval = (x, y, z, w, h, c, dz) => b.at(mM(mT(x, y, z), mY(-x * 6.5)), b => b.slab([0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(i => [Math.sin(i * 0.62832) * w, Math.cos(i * 0.62832) * h]), -dz, 0.004, c));
    if (!o.glass) for (const s of [-1, 1]) { oval(s * 0.043, 0.168, -0.1095, 0.0125, 0.0215, '#2c2530', 0.004); oval(s * 0.043 - 0.004, 0.176, -0.1115, 0.004, 0.0055, '#ffffff', 0.005); b.at(mM(mT(s * 0.044, 0.207, -0.107), mY(-s * 0.28), mZ(s * -0.08)), b => b.box(-0.017, -0.0022, -0.004, 0.017, 0.0022, 0.004, o.hair)); if (o.girl) oval(s * 0.066, 0.138, -0.0955, 0.0125, 0.006, '#ffb9a6', 0.002); }
    b.at(mT(0, 0.105, -0.1045), b => { const m = o.mouth || 'smile'; if (m === 'open') oval(0, 0, 0, 0.013, 0.010, '#a8484c', 0.003); else b.tube([[-0.017, 0.0035, 0.001], [-0.008, -0.001, -0.002], [0.008, -0.001, -0.002], [0.017, 0.0035, 0.001]], [0.0018, 0.0024, 0.0024, 0.0018], 4, '#a8544f'); });
    if (o.glass) {                                             // 眼鏡：レンズが光って、目は見えない
      for (const s of [-1, 1]) b.at(mM(mT(s * 0.0465, 0.164, -0.1275), mY(-s * 0.14)), b => { const w = 0.0345, h = 0.0225, P = [[-w, h * 0.9, 0], [w, h, 0], [w * 0.93, -h * 0.8, 0], [w * 0.4, -h, 0], [-w * 0.7, -h, 0], [-w, -h * 0.5, 0]]; for (let i = 0; i < 6; i++) b.tube([P[i], P[(i + 1) % 6]], [0.0030, 0.0030], 5, '#1c1a24'); b.slab(P.map(q => [q[0] * 0.96, q[1] * 0.94]), -0.0012, 0.0012, '#dff0ff', 1); });
      b.tube([[-0.013, 0.170, -0.1300], [0, 0.174, -0.1320], [0.013, 0.170, -0.1300]], [0.0028], 5, '#1c1a24'); for (const s of [-1, 1]) { b.tube([[s * 0.081, 0.172, -0.1230], [s * 0.114, 0.172, -0.070], [s * 0.124, 0.168, 0.006]], [0.0028], 5, '#1c1a24'); b.at(mM(mT(s * 0.047, 0.207, -0.110), mY(-s * 0.28), mZ(s * -0.05)), b => b.box(-0.019, -0.0026, -0.004, 0.019, 0.0026, 0.004, o.hair)); }
    }
    dlHair(b, o, R);
  });
}
function dlArmU(b) { b.sph(0, -0.012, 0, 0.058, DC.jk, 0, 8); b.tube([[0, 0, 0], [0, -0.13, 0.002], [0, -DL.up - 0.01, 0]], [0.054, 0.050, 0.045], 9, DC.jk); }
function dlArmL(b, o) { b.sph(0, 0, 0, 0.0455, DC.jk, 0, 7); b.tube([[0, 0, 0], [0, -0.11, -0.003], [0, -0.196, 0]], [0.0455, 0.043, 0.041], 9, DC.jk); b.tube([[0, -0.190, 0], [0, -0.211, 0]], [0.036, 0.036], 9, DC.sh); const S = (o && o.skin) || DC.skin; b.at(mM(mT(0, -0.250, -0.002), mS(0.72, 1.25, 0.95)), b => b.sph(0, 0, 0, 0.036, S, 0, 7)); b.tube([[0, -0.225, -0.024], [0, -0.252, -0.040], [0, -0.272, -0.038]], [0.012, 0.012, 0.008], 5, S); }
function dlLegU(b, o) { if (o.girl) b.tube([[0, 0, 0], [0, -0.2, -0.004], [0, -DL.th, 0]], [0.066, 0.058, 0.045], 9, o.skin || DC.skin); else b.tube([[0, 0.02, 0], [0, -0.2, -0.004], [0, -DL.th - 0.01, 0]], [0.076, 0.070, 0.057], 9, DC.pt); }
function dlLegL(b, o) {
  if (o.girl) { b.sph(0, 0, 0, 0.0455, o.skin || DC.skin, 0, 7); b.tube([[0, 0, 0], [0, -0.055, 0.002]], [0.045, 0.045], 9, o.skin || DC.skin); b.tube([[0, -0.052, 0.002], [0, -0.16, 0.010], [0, -0.345, 0.004]], [0.047, 0.050, 0.035], 9, DC.sock); } else { b.sph(0, 0, 0, 0.0575, DC.pt, 0, 7); b.tube([[0, 0, 0], [0, -0.18, 0.006], [0, -0.350, 0.002]], [0.0575, 0.054, 0.050], 9, DC.pt); }
  b.at(mM(mT(0, -0.366, -0.030), mS(0.86, 0.66, 1.75)), b => b.sph(0, 0, 0, 0.052, DC.shoe, 0, 9)); b.box(-0.040, -0.401, -0.112, 0.040, -0.386, 0.052, '#191620');
}
// ---------- 姿勢 → 体の部分ごとの行列 ----------
//  q: y 腰の上下・lx 前へたおす・lz 横・ty 上半身のひねり・hx うなずく・hy 首の向き・aL/aR [前へ上げる, 横へ]・eL/eR ひじ・tL/tR もも・kL/kR ひざ・oL/oR 足のひらき
const DQ = () => ({ y: 0, lx: 0, lz: 0, ty: 0, hx: 0, hy: 0, aL0: 0.04, aL1: 0.10, eL: 0.16, aR0: 0.04, aR1: 0.10, eR: 0.16, tL: 0, kL: 0, tR: 0, kR: 0, oL: 0.03, oR: 0.03 });
function dlM(R, q) {
  const H = m4mul(R, mT(0, DL.hip + q.y, 0)), T = mM(H, mY(-q.ty), mX(-q.lx), mZ(q.lz)), o = { T, H: mM(T, mT(0, DL.neck - 0.012, 0), mY(-q.hy), mX(-q.hx)) };
  for (const [k, s] of [['L', -1], ['R', 1]]) { const U = mM(T, mT(s * DL.sx, DL.sh, 0), mX(q['a' + k + '0']), mZ(s * q['a' + k + '1'])), G = mM(H, mT(s * 0.076, 0, 0), mX(q['t' + k]), mZ(s * q['o' + k])); o['U' + k] = U; o['F' + k] = mM(U, mT(0, -DL.up, 0), mX(q['e' + k])); o['G' + k] = G; o['S' + k] = mM(G, mT(0, -DL.th, 0), mX(-q['k' + k])); }
  return o;
}
// 1 つの形に焼く（みんな用）
function dlBake(b, o, q) { const M = dlM(mS(o.sc || 1), Object.assign(DQ(), q)); b.at(M.T, b => dlTorso(b, o)); b.at(M.H, b => dlHead(b, o)); for (const k of ['L', 'R']) { b.at(M['U' + k], b => dlArmU(b)); b.at(M['F' + k], b => dlArmL(b, o)); b.at(M['G' + k], b => dlLegU(b, o)); b.at(M['S' + k], b => dlLegL(b, o)); } if (o.prop) o.prop(b, M); }

// ---------- 昔の四角 ----------
// 時の輪のかけら：割れた輪の、四分の一
MD_BUILD.kake = b => { const P = [], n = 11, a = i => -0.62 + 1.24 * i / (n - 1); for (let i = 0; i < n; i++) P.push([Math.sin(a(i)) * 0.5, Math.cos(a(i)) * 0.5 - 0.44, 0]); b.tube(P, [0.030, 0.052, 0.054, 0.054, 0.054, 0.054, 0.054, 0.054, 0.054, 0.048, 0.022], 6, '#e9c56a'); b.tube(P.map(p => [p[0] * 1.0, p[1] * 1.0, -0.050]), [0.013], 5, '#fff2c0', 1); b.tube(P.map(p => [p[0], p[1], 0.050]), [0.013], 5, '#fff2c0', 1); for (const i of [2, 5, 8]) { const s = Math.sin(a(i)), c = Math.cos(a(i)); b.tube([[s * 0.545, c * 0.545 - 0.44, 0], [s * 0.60, c * 0.60 - 0.44, 0]], [0.020, 0.006], 5, '#fff2c0', 1); } };
const BOY = { on: false, x: 0, y: 0, z: 0, yaw: 0, ty: null, act: 'stand', W: null, j: 0, v: 1.6, sp: 0, ph: 0, t: 0, shard: 0, lk: null, mood: null, now: '', mark: false, then: null, hand: [0, 0, 0], die: 0 };
const BOX = { shock: 0.13, lunge: 0.16, reach: 0.30, wave: 0.30 };                      // しぐさへ移る速さ（秒）。書いていない物は 0.36
function boyPlay(id, fade) { const g = HR.g.shikaku, n = id === 'stand' ? 'idle' : id; if (!g || BOY.now === n) return; BOY.now = n; g.play(n, { fade }); }
function boyPut(x, y, z, deg, act) { const B = BOY, g = HR.g.shikaku; B.on = true; B.x = x; B.z = z; B.y = y === null ? floorAt(x, 3, z, 9) : y; B.yaw = rad(deg); B.ty = null; B.act = act || 'stand'; B.W = null; B.sp = 0; B.lk = null; B.die = 0; B.mood = null; B.t = 0; B.now = ''; boyPlay(B.act, 0); if (g) { g.ly = g.lx = 0; g.hot = 0; g.cut = 1; boySet(); } }
function boyAct(o) {
  const B = BOY; if (typeof o === 'string') { B.act = o; B.t = 0; return; } if (o.off) { B.on = false; boySet(); return; } if (o.put) boyPut(...o.put); if (o.act) { B.act = o.act; B.t = 0; } if (o.shard !== undefined) B.shard = o.shard; if (o.lk !== undefined) B.lk = o.lk;
  if (o.turn !== undefined) B.ty = rad(o.turn); if (o.go) { B.W = o.go; B.j = 0; B.v = o.v || 1.5; B.then = o.then || null; }
}
function boySet() { const B = BOY, g = HR.g.shikaku; if (!g) return; g.vis = B.on && Math.hypot(B.x - CAM.eye[0], B.z - CAM.eye[2]) < 68; g.x = B.x; g.y = B.y; g.z = B.z; g.yaw = B.yaw; g.hot = Math.min(0.8, B.die * 1.5); g.mood = B.mood; }
function boyTick(dt) {
  const B = BOY, g = HR.g.shikaku; if (!B.on) { boySet(); return; } B.t += dt; let tgt = null;
  if (B.W) {
    const p = B.W[B.j], dx = p[0] - B.x, dz = p[1] - B.z, d = Math.hypot(dx, dz), s = B.v * dt; tgt = Math.atan2(dx, -dz); if (d <= s + 0.02) { B.x = p[0]; B.z = p[1]; if (++B.j >= B.W.length) { B.W = null; const f = B.then; B.then = null; if (f) f(); } } else { B.x += dx / d * s; B.z += dz / d * s; } B.sp += (B.v - B.sp) * Math.min(1, dt * 8);
    const f = floorAt(B.x, B.y + 0.1, B.z, STEPUP + 0.1); if (f > -50 && Math.abs(f - B.y) < 1) B.y += (f - B.y) * Math.min(1, dt * 14);
  } else { B.sp += (0 - B.sp) * Math.min(1, dt * 10); if (B.ty !== null) { tgt = B.ty; if (Math.abs(angD(tgt, B.yaw)) < 0.02) B.ty = null; } }
  if (tgt !== null) B.yaw += clamp(angD(tgt, B.yaw), -dt * 7, dt * 7);
  if (!g) return; const run = B.sp > 2.3, mv = B.sp > 0.35; boyPlay(mv ? (run ? 'run' : 'walk') : B.act, mv ? 0.20 : BOX[B.act] || 0.36); g.rate = !mv ? 1 : run ? clamp(B.sp / 3.25, 0.8, 1.6) : clamp(B.sp / 1.19, 0.6, 1.9);
  let y = 0, x = 0; if (B.lk) { const L = B.lk === 'k' ? H[0].P : B.lk === 'a' ? H[1].P : null, p = L ? [L.x, L.y + 1.32, L.z] : B.lk, dx = p[0] - B.x, dz = p[2] - B.z; y = clamp(angD(Math.atan2(dx, -dz), B.yaw), -0.95, 0.95); x = clamp(-Math.atan2(p[1] - B.y - 1.63, Math.hypot(dx, dz)), -0.55, 0.55); }
  const k = 1 - Math.exp(-dt * 6); g.ly += (-y - g.ly) * k; g.lx += (x - g.lx) * k; g.tick(dt); boySet(); { const d = [0, 0, 0, 0]; talkBob(B.say, 0.8, d); headPut(g, d, dt); } g.lip = B.say ? B.say.at() : ''; g.look(dt);
}
// 手のひらの場所（世界）
function boyPalm(g, s) { const K = HR.K, N = K.byName, a = bPos(N['hand' + s]), b = bPos(N['mi1' + s]); return K.toWorld(g.f, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2]); }
function boyDraw(dt) {
  minnaDraw(dt); const B = BOY, g = HR.g.shikaku; boySet(); if (!g || !g.vis || !g.f.m) return; HR.K.use(g.f); const a = boyPalm(g, 'R'), l = boyPalm(g, 'L'); B.hand = a;
  if (B.shard) {                                               // 手の中の、かけら
    const hd = B.act === 'hold' || B.act === 'look', p = hd ? [(a[0] + l[0]) / 2, (a[1] + l[1]) / 2 + 0.085, (a[2] + l[2]) / 2] : [a[0], a[1] + 0.075, a[2]], s = 0.24, u = 0.5 + 0.5 * Math.sin(ST.t * 2.4);
    prop('kake', mM(mT(p[0], p[1] + 0.03, p[2]), mY(-B.yaw + 0.3 * Math.sin(ST.t * 0.9)), mZ(0.4), mS(s)), { gc: [255, 236, 170], glow: 2.6 + u, rim: 0.5, sh: 0 }); fxAdd({ x: p[0], y: p[1] + 0.04, z: p[2], k: 0, s: 0.30 + 0.05 * u, s1: 0.30, l: 0.05, c: [255, 222, 140], a: 0.42 }); if (Math.random() < dt * 7) fxAdd({ x: p[0] + rr1(0.12), y: p[1] + rr1(0.08), z: p[2] + rr1(0.12), vy: 0.25, k: 4, s: 0.02, s1: 0.10, l: 0.8, c: [255, 236, 170], a: 0.9, fade: 1 }); RD.PL.push({ x: p[0], y: p[1] + 0.1, z: p[2], r: 3.4, c: [0.9 + 0.25 * u, 0.70 + 0.2 * u, 0.32] });
  }
}

// ---------- 昼休みの、みんな ----------
const HR1 = '#2a2430', HR2 = '#3a2a26', HR3 = '#4a342a', HR4 = '#23263a';
const bBall = (b, x, y, z, r) => { b.sph(x, y, z, r, '#f3f5fa', 0, 9); for (let i = 0; i < 7; i++) { const a = i * 2.4, h = -0.8 + 1.6 * i / 6, q = Math.sqrt(1 - h * h); b.sph(x + Math.cos(a) * q * r * 0.90, y + h * r * 0.90, z + Math.sin(a) * q * r * 0.90, r * 0.24, '#33384e', 0, 5); } };
const book = (b, m, c) => b.at(m, b => { b.box(-0.075, -0.010, -0.10, 0.075, 0.010, 0.10, c || '#c25a4a'); b.box(-0.070, -0.007, -0.103, 0.070, 0.007, 0.095, '#fff8ea'); });
const MN = {
  bTalk: [{ hair: HR1, seed: 21, mouth: 'open' }, { aR0: 0.70, aR1: 0.10, eR: 1.35, aL0: 0.02, eL: 0.25, ty: -0.12, hy: 0.10, tL: 0.10, kL: 0.12, tR: -0.06, oL: 0.06, oR: 0.06 }],
  gTalk: [{ girl: 1, hair: HR2, style: 'bob', seed: 22, sc: 0.95, mouth: 'open' }, { aL0: 0.55, aL1: -0.18, eL: 1.75, aR0: 0.42, aR1: -0.18, eR: 1.30, hy: -0.12, hx: 0.04 }],
  gStand: [{ girl: 1, hair: HR4, style: 'long', seed: 23, sc: 0.96 }, { aL0: 0.32, aL1: -0.22, eL: 0.50, aR0: 0.32, aR1: -0.22, eR: 0.50, hy: 0.14 }],
  gWave: [{ girl: 1, hair: HR3, style: 'pony', seed: 24, sc: 0.95, mouth: 'open' }, { aR0: 2.72, aR1: 0.32, eR: 0.62, lz: -0.05, aL0: 0.05, eL: 0.2, tR: 0.10, kR: 0.35 }],
  bRun: [{ hair: HR3, seed: 25, mouth: 'open' }, { y: -0.03, lx: 0.26, hx: -0.18, tL: 0.92, kL: 1.10, tR: -0.52, kR: 0.62, aL0: -0.85, eL: 1.45, aR0: 0.95, eR: 1.45, ty: 0.12 }],
  gRun: [{ girl: 1, hair: HR1, style: 'twin', seed: 26, sc: 0.95, mouth: 'open' }, { y: -0.03, lx: 0.20, hx: -0.14, tR: 0.80, kR: 0.95, tL: -0.45, kL: 0.70, aR0: -0.75, eR: 1.35, aL0: 0.85, eL: 1.35, ty: -0.12 }],
  bKick: [{ hair: HR1, seed: 27, mouth: 'open', prop: b => bBall(b, 0.10, 0.34, -0.74, 0.11) }, { lx: -0.18, hx: 0.16, tR: 1.15, kR: 0.22, tL: -0.10, kL: 0.16, aL0: 0.75, aL1: 0.55, eL: 0.4, aR0: -0.70, aR1: 0.35, eR: 0.3, ty: 0.22 }],
  bSit: [{ hair: HR4, seed: 28, prop: (b, M) => b.at(mM(M.FL, mT(0.10, -0.27, -0.06), mX(-1.25)), b => { b.box(-0.085, 0, -0.06, 0.085, 0.045, 0.06, '#c8403c'); b.box(-0.078, 0.02, -0.053, 0.078, 0.050, 0.053, '#fffaf0'); b.sph(-0.03, 0.05, 0, 0.016, '#d9483c', 0, 5); b.sph(0.035, 0.05, 0.01, 0.022, '#f0c040', 0, 5); }) }, { y: -0.36, lx: 0.10, hx: 0.22, tL: 1.52, kL: 1.50, tR: 1.52, kR: 1.50, aL0: 0.66, aL1: -0.10, eL: 1.20, aR0: 0.70, aR1: -0.08, eR: 1.30, oL: 0.10, oR: 0.10 }],
  gSit: [{ girl: 1, hair: HR2, style: 'long', seed: 29, sc: 0.96, prop: (b, M) => { book(b, mM(M.FL, mT(0.09, -0.26, -0.05), mX(-1.35), mZ(0.3)), '#3f6db0'); } }, { y: -0.36, lx: 0.08, hx: 0.42, tL: 1.50, kL: 1.50, tR: 1.50, kR: 1.50, aL0: 0.60, aL1: -0.14, eL: 1.35, aR0: 0.60, aR1: -0.14, eR: 1.35, oL: 0.0, oR: 0.0 }],
  gBook: [{ girl: 1, hair: HR1, style: 'bob', seed: 30, sc: 0.95, prop: (b, M) => { book(b, mM(M.FL, mT(0.06, -0.20, -0.08), mX(-0.2), mZ(1.35)), '#c25a4a'); book(b, mM(M.FL, mT(0.085, -0.20, -0.08), mX(-0.2), mZ(1.35)), '#4a8a5c'); } }, { aL0: 0.46, aL1: -0.20, eL: 1.72, aR0: 0.42, aR1: -0.22, eR: 1.66, tL: 0.26, kL: 0.10, tR: -0.22, kR: 0.16, hy: 0.2 }],
  bRead: [{ hair: HR3, seed: 31, prop: (b, M) => book(b, mM(M.FL, mT(0.09, -0.27, -0.05), mX(-1.1)), '#4a6a9c') }, { aL0: 0.66, aL1: -0.10, eL: 1.35, aR0: 0.55, aR1: -0.14, eR: 1.45, hx: 0.42, tR: 0.10, kR: 0.14 }],
  bUp: [{ hair: HR2, seed: 32, mouth: 'open' }, { hx: -0.40, lx: -0.05, aR0: 2.30, aR1: 0.20, eR: 0.35, aL0: 0.05, eL: 0.2 }],
};
for (const k in MN) MD_BUILD['mn_' + k] = b => dlBake(b, MN[k][0], MN[k][1]);
// [形, x, 床の高さ, z, 向き°]。床の高さは floorAt でそろえる
const MINNA = [
  ['bKick', 35.0, LOW, 53.0, 95], ['bRun', 31.6, LOW, 50.6, 70], ['bRun', 38.8, LOW, 56.4, -60], ['bUp', 30.4, LOW, 57.5, 80], ['gTalk', 54.6, LOW, 52.0, 200], ['gStand', 55.8, LOW, 52.7, 262], ['gWave', 60.5, LOW, 45.0, 238], ['bTalk', 50.4, LOW, 70.8, 30], ['bRun', 47.4, LOW, 75.0, 20], ['gRun', 24.0, LOW, 66.0, 60], ['bTalk', 67.6, LOW, 17.4, 90], ['gBook', 69.0, LOW, 17.2, -84],
  ['gTalk', 86.4, LOW, 70.0, 160], ['bTalk', 86.9, LOW, 71.3, -10], ['gWave', 90.0, LOW, 101.0, -40],
  ['bUp', 136.2, HY, 44.0, -120], ['gStand', 107.0, HY, 74.6, 40], ['bRead', 98.4, HY, 80.2, 140], ['gWave', 109.6, TERRACE, 45.0, 90], ['bRun', 122.0, TERRACE, 49.5, 110], ['gRun', 127.2, TERRACE, 66.0, 60],
  ['gBook', 71.0, 0.15, 2.5, -90], ['bTalk', 60.6, 0.15, 0.6, 90], ['gTalk', 61.9, 0.15, 0.7, -90], ['bRun', 46.4, 0.15, 0.7, 90], ['gStand', 40.4, 3.75, 2.5, 180], ['bRead', 57.0, 3.75, 0.55, 180], ['gTalk', 62.0, 7.35, 2.5, 60], ['bTalk', 63.1, 7.35, 2.0, -70], ['gRun', 78.6, 7.35, 0.8, 90], ['bUp', 50.6, 7.35, 0.6, 0],
  ['gBook', 128.4, 3.75, 9.8, 90], ['bTalk', 124.0, 7.35, 8.2, 100], ['gStand', 125.2, 7.35, 8.4, -80], ['bRead', 109.0, 10.95, 10.2, 170], ['gBook', 120.4, 10.95, 15.8, 0],
  ['gSit', 121.6, 0, -6.32, 180], ['bSit', 122.7, 0, -6.32, 180], ['bTalk', 116.6, 0, 1.0, 120], ['gWave', 137.6, 0, -2.0, -90], ['gBook', 105.6, 0.15, -23.6, 90], ['bRead', 112.6, 3.75, -21.6, 0], ['gStand', 134.6, 10.95, -21.7, 180],
  ['gTalk', 124.8, -1.25, 34.2, 180], ['bTalk', 124.4, -1.25, 32.9, 10], ['gRun', 117.6, 5.95, 27.0, 90], ['gWave', 131.8, 5.95, 34.6, -30],
].map((q, i) => ({ m: q[0], x: q[1], y0: q[2], y: null, z: q[3], a: q[4] * Math.PI / 180, i, zn: -1, k: 0, ph: i * 1.7 }));
const MNA = { on: true, live: 0, fz: 0 };                    // live = 1 で、色がもどって動きだす（チャイムの続き・歩くとき）。fz = 時が止まっている割合（校庭など、どの棟でもない所）
function minnaWalk(live) { MNA.on = true; MNA.live = live ? 1 : 0; if (live) MNA.fz = 0; }
function minnaDraw(dt) {
  if (!MNA.on || KE.on) return; const e = CAM.eye, bo = !!BOSS.f;
  for (const m of MINNA) {
    if (bo && Math.hypot(m.x - BOSS.c[0], m.z - BOSS.c[1]) < BOSS.R + 3 && (!MNA.live || Math.hypot(m.x - 44.6, m.z - 53.6) < 8.5 || Math.hypot(m.x - e[0], m.z - e[2]) < 6)) continue;      // 大機兵とたたかう輪の中には、だれも立たせない。結末で色がもどったら、三人から はなれた所にだけ
    const d = Math.hypot(m.x - e[0], m.z - e[2]); if (d > 62 || Math.abs(m.y0 + 1 - e[1]) > (m.y0 < -1 ? 30 : 5.5) && d > 14) continue; if (m.y === null) { const f = floorAt(m.x, m.y0 + 0.4, m.z, 0.9); m.y = f > -50 && Math.abs(f - m.y0) < 0.9 ? f : m.y0; m.zn = RD.zones.findIndex(z => m.x > z.a[0] && m.x < z.b[0] && m.y + 1 > z.a[1] && m.y + 1 < z.b[1] && m.z > z.a[2] && m.z < z.b[2]); }
    const t = MNA.live ? 0 : m.zn >= 0 ? (LAMPS[m.zn].lit ? 0 : 1) * (MNA.fz > 0 ? 1 : 0) : MNA.fz; m.k += clamp(t - m.k, -dt * 0.8, dt * 1.4); const k = m.k, u = MNA.live ? 1 : 0, M = mAt(m.x, m.y, m.z, m.a + u * 0.05 * Math.sin(ST.t * 0.7 + m.ph), 0, u * 0.012 * Math.sin(ST.t * 1.1 + m.ph)); if (u) { M[5] *= 1 + 0.006 * Math.sin(ST.t * 1.9 + m.ph); }
    let th = 0; if (!ST.cine && d < 9) { const ux = P.x - e[0], uz = P.z - e[2], L = Math.hypot(ux, uz) || 1, dx = m.x - e[0], dz = m.z - e[2], s = (dx * ux + dz * uz) / L, lat = Math.abs(dx * uz - dz * ux) / L, up = e[1] - m.y; if (up > -0.6 && up < 2.5) { if (d < 1.12) th = 0.86; else if (s > -0.36 && s < L - 0.22 && lat < 0.66) th = 0.76; } } m.th = m.th === undefined ? th : m.th + (th - m.th) * Math.min(1, dt * 10); if (m.th < 0.01) m.th = 0;      // カメラと主人公のあいだでは、すける
    prop('mn_' + m.m, M, { sh: k < 0.5 ? 1 : 0, tint: [0.66, 0.80, 1.18, 0.86 * k], rim: (0.25 + 1.5 * k) * (1 - m.th), die: 0.10 * k, far: 62, thin: m.th }); if (k > 0.5 && d < 26 && Math.random() < dt * 1.6) fxAdd({ x: m.x + rr1(0.25), y: m.y + 0.3 + Math.random() * 1.2, z: m.z + rr1(0.25), vy: 0.22, k: 0, s: 0.035, s1: 0, l: 1.6, c: [190, 214, 255], a: 0.8 });
  }
}

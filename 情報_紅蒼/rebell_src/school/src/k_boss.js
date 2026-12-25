'use strict';
// ============================================================
//  k_boss.js : 大機兵（グラウンドの決戦）。背中の、止まった大時計が「わすれられた時間」のしるし
//    くりかえし: 腕のたたきつけ（地面を走る輪を跳びこえる）→ 突進（横へよける）→ 光の玉（受けて打ち返す）→ 時計の針（地面をなぎはらう光を跳びこえる）
//    胸の火を射る・足を打つ・玉を返す → poise がたまると、ひざをつく（そのあいだは大きな痛手）
//    体力が 2/3・1/3 になると、時計の針が進んで、手ごわくなる。0 で「最後の一本」
// ============================================================
const BOSS = { f: null, ring: 0, R: 25.5, waves: [], hands: null, c: [42, 58], y: 0, end: false, t: 0 };
MD_BUILD.tokei = b => {                                      // 背の大時計（胸の骨につく。前が +z なので、背は −z）
  const z = -0.46, G = '#8a7440', K = '#2a2434'; b.at(mM(mT(0, 1.72, z), mX(Math.PI / 2)), q => { q.lathe([[-0.030, 0.80], [0.030, 0.80], [0.042, 0.86], [0.030, 0.92], [-0.030, 0.92], [-0.042, 0.86], [-0.030, 0.80]], 40, G); q.lathe([[-0.012, 0.70], [0.012, 0.70], [0.012, 0.675], [-0.012, 0.675], [-0.012, 0.70]], 36, G); q.lathe([[-0.05, 0.001], [-0.05, 0.12], [0.03, 0.12], [0.03, 0.001]], 16, K); });
  for (let i = 0; i < 12; i++) b.at(mM(mT(0, 1.72, z), mZ(i * Math.PI / 6)), q => { q.box(-0.020, 0.70, -0.014, 0.020, i % 3 ? 0.76 : 0.79, 0.014, '#ffffff', 1); q.box(-0.012, 0.12, -0.012, 0.012, 0.68, 0.0, i % 3 ? K : G); if (i % 3 === 0) q.slab([[-0.05, 0.92], [0.05, 0.92], [0, 1.06]], -0.02, 0.02, G); });
};
const hari = (L, w) => b => { b.slab([[-w * 0.6, -0.10], [w * 0.6, -0.10], [w, L * 0.72], [0, L], [-w, L * 0.72]], -0.07, -0.05, '#ffffff', 1); };
MD_BUILD.hariL = hari(0.66, 0.030); MD_BUILD.hariS = hari(0.44, 0.042);
MD_BUILD.tsuno = b => { for (const s of [-1, 1]) b.tube([[0.10 * s, 2.44, 0.06], [0.24 * s, 2.54, 0.08], [0.36 * s, 2.72, 0.06], [0.38 * s, 2.94, 0.0]], [0.055, 0.048, 0.030, 0.003], 8, '#c9a24a'); b.at(mM(mT(0, 2.50, 0.20), mS(1, 1.3, 0.5)), q => q.sph(0, 0, 0, 0.045, '#ffffff', 1, 8)); };
const bossHand = k => f => mM(mT(0, 1.72, -0.46), mZ(k * (f.clk || 0)), mI());
const DECO_B = [{ bone: 'chest', mesh: 'tokei', tint: [0, 0, 0, 0], glow: 2.6, gc: f => f.kneel > 0 ? [120, 110, 140] : f.ph > 1 ? [255, 120, 90] : [190, 160, 255] }, { bone: 'chest', mesh: 'hariL', m: bossHand(1), glow: 3.4, gc: () => [255, 226, 150] }, { bone: 'chest', mesh: 'hariS', m: bossHand(1 / 12), glow: 3.4, gc: () => [255, 190, 110] }, { bone: 'head', mesh: 'tsuno', tint: [0, 0, 0, 0], glow: 2.8 }];
function bossSpawn(st) {
  const [cx, cz] = BOSS.c, f = spawnFoe('b', cx, LOW, cz - 9, Math.PI, { st: st || 'sleep', deco: DECO_B, tag: 'boss' }); f.ph = 0; f.poise = 0; f.ba = 'wait'; f.bt = 0; f.last = ''; f.clk = 2.4; f.clkT = 2.4; f.y = LOW; BOSS.f = f; BOSS.waves.length = 0; BOSS.hands = null; BOSS.end = false; BOSS.y = LOW; return f;
}
function bossWake() { const f = BOSS.f; if (!f) return; f.st = 'wake'; f.t = 0; f.ba = 'roar'; f.bt = 0; f.ph = 1; f.clkT += 1.4; sfx('bwake', f.x, f.y + 3, f.z); }
const bossGo = (f, a) => { f.ba = a; f.bt = 0; f.hitP = 0; f.last = a; };
function bossWave(x, z, R, dmg) { BOSS.waves.push({ x, z, r: 0.6, R, dmg, hit: false }); }
function bossHurt(dmg, src, kind) { const r = playerHit(dmg * FG.k, src, kind); return r; }
function bossTick(f, dt) {
  f.d = Math.hypot(P.x - f.x, P.z - f.z); f.clk += (f.clkT - f.clk) * Math.min(1, dt * 1.6); f.bt += dt; const a = angTo(f, P.x, P.z), t = f.bt; f.vis = true; f.lk = [P.x, P.y, P.z]; f.see = 1;
  if (f.st === 'sleep') return; if (f.ba === 'wait') { f.st = 'fight'; return; }
  if (f.ba === 'roar') { if (t > 0.5 && !f.hitP) { f.hitP = 1; camKick(0.9); sfx('roar', f.x, f.y + 3, f.z); fxAdd({ x: f.x, y: f.y + 0.1, z: f.z, k: 1, flat: 1, s: 1, s1: 16, l: 1.0, c: [200, 140, 255], a: 0.9 }); if (f.ph > 1) bossSummon(f.ph === 2 ? 2 : 3); } if (t > 1.15 && f.st === 'wake') f.st = 'fight'; if (t > 2.0) bossGo(f, 'move'); return; }
  if (f.ba === 'end') { f.kneel = 1; f.wind = f.rec = 0; return; }
  if (f.kneel > 0) { f.kneel -= dt; f.open = f.kneel; if (Math.random() < dt * 14) fxAdd({ x: f.x + rr1(1.4), y: f.y + 2 + Math.random() * 2, z: f.z + rr1(1.4), vy: 1, k: 3, s: 0.3, s1: 1.0, l: 1.1, c: [150, 140, 160], add: 0, a: 0.4 }); if (f.kneel <= 0) { f.kneel = 0; f.open = 0; f.poise = 0; sfx('bwake', f.x, f.y + 3, f.z); bossGo(f, 'move'); f.cd = 0.4; } return; }
  if (PL.dead) { foeTurn(f, a, dt); return; }
  const sp = 1 + (f.ph - 1) * 0.14, W = k => f.K.W * k * FG.slow / sp;
  if (f.ba === 'move') {
    foeTurn(f, a, dt); if (f.d > 5.6) foeStep(f, Math.sin(f.yaw) * f.K.sp[f.d > 13 ? 1 : 0] * sp, -Math.cos(f.yaw) * f.K.sp[f.d > 13 ? 1 : 0] * sp, dt);
    if (f.cd <= 0 && t > 0.7 && Math.abs(angD(a, f.yaw)) < 0.5) {
      const L = []; if (f.d < 7.5) L.push('smash', 'smash', 'stomp'); if (f.d > 6) L.push('charge', 'charge'); if (f.d > 5) L.push('orbs'); if (f.ph > 1) L.push('orbs', 'hands'); if (f.ph > 2) L.push('hands', 'charge'); if (!L.length) L.push('stomp'); let n = L[Math.floor(Math.random() * L.length)]; if (n === f.last) n = L[Math.floor(Math.random() * L.length)]; if (n === 'hands' && BOSS.hands) n = 'smash'; bossGo(f, n);
      if (n === 'smash') { f.W = f.wind = W(1.0); sfx('mwind', f.x, f.y + 3, f.z); } if (n === 'stomp') { f.W = f.wind = W(0.72); sfx('mwind', f.x, f.y + 3, f.z); } if (n === 'charge') { f.W = f.wind = W(0.95); sfx('bcharge', f.x, f.y + 2, f.z); } if (n === 'orbs' || n === 'hands') sfx('lwind', f.x, f.y + 4, f.z);
    } return;
  }
  if (f.ba === 'smash' || f.ba === 'stomp') {
    if (f.wind > 0) { f.wind -= dt; if (f.wind > 0.25) foeTurn(f, a, dt, 1.5); if (f.wind <= 0) { f.wind = 0; const big = f.ba === 'smash', q = big ? 3.5 : 2.6, x = f.x + Math.sin(f.yaw) * q, z = f.z - Math.cos(f.yaw) * q; fxSmash(x, f.y, z, big ? 2.4 : 1.7); sfx('bsmash', x, f.y, z); camKick(0.9); if (Math.hypot(P.x - x, P.z - z) < (big ? 2.5 : 1.9) && P.y < f.y + 1.2) { const r = bossHurt(f.K.dmg * (big ? 1.1 : 0.8), f, 'heavy'); if (r === 'parry') { f.poise += 62; sfx('mbreak', x, f.y + 2, z); } } else bossWave(x, z, big ? 17 : 9, big ? 18 : 14); f.R = f.rec = big ? 1.5 : 0.9; f.open = big ? 1.5 : 0; } return; }
    f.rec -= dt; if (f.rec <= 0) { f.rec = 0; f.open = 0; if (f.ba === 'smash' && f.ph > 1 && Math.random() < 0.5 && f.d < 9) { bossGo(f, 'stomp'); f.W = f.wind = W(0.62); } else { bossGo(f, 'move'); f.cd = rnd2(f.K.cd) / sp; } } return;
  }
  if (f.ba === 'charge') {
    if (f.wind > 0) { f.wind -= dt; foeTurn(f, a, dt, 2.2); if (f.wind <= 0) { f.wind = 0; f.bt = 0; f.chg = 1.9; sfx('roar', f.x, f.y + 3, f.z); } return; }
    if (f.chg > 0) {
      f.chg -= dt; foeTurn(f, a, dt, 0.35); const v = 9.5 * sp; foeStep(f, Math.sin(f.yaw) * v, -Math.cos(f.yaw) * v, dt); f.dustT = (f.dustT || 0) + dt; if (f.dustT > 0.09) { f.dustT = 0; camKick(0.12); fxAdd({ x: f.x + rr1(1), y: f.y + 0.2, z: f.z + rr1(1), vy: 0.6, k: 3, s: 0.6, s1: 1.9, l: 1.0, c: [206, 190, 160], add: 0, a: 0.5, rot: Math.random() * 6 }); }
      if (!f.hitP && Math.hypot(P.x - f.x, P.z - f.z) < 2.3 && P.y < f.y + 2) { const r = bossHurt(f.K.dmg, f, 'heavy'); if (r !== 'dodge') f.hitP = 1; if (r === 'parry') { f.poise += 70; f.chg = 0; } } const out = Math.hypot(f.x - BOSS.c[0], f.z - BOSS.c[1]) > BOSS.R - 3; if (out) { f.chg = 0; f.crash = 1; sfx('bsmash', f.x, f.y, f.z); camKick(0.8); f.x = BOSS.c[0] + (f.x - BOSS.c[0]) * 0.985; f.z = BOSS.c[1] + (f.z - BOSS.c[1]) * 0.985; }
      if (f.chg <= 0) { f.R = f.rec = f.crash ? 2.6 : 1.5; f.open = f.rec; if (f.crash) f.poise += 30; f.crash = 0; } return;
    }
    f.rec -= dt; if (f.rec <= 0) { f.rec = f.open = 0; bossGo(f, 'move'); f.cd = rnd2(f.K.cd) / sp; } return;
  }
  if (f.ba === 'orbs') {
    foeTurn(f, a, dt, 1.4); const n = 3 + f.ph, dl = 0.42 / sp; if (t > 0.9 && f.hitP < n && t > 0.9 + f.hitP * dl) { const k = f.hitP++ - (n - 1) / 2, h = f.jh || [f.x, f.y + 4, f.z], b = { x: f.x + Math.cos(f.yaw) * k * 1.1, y: f.y + 4.2 + (n / 2 - Math.abs(k)) * 0.35, z: f.z + Math.sin(f.yaw) * k * 1.1, K: { dmg: 12 } }; orbShoot(b, 9.5, 12); ORBS[ORBS.length - 1].f = f; }
    if (t > 0.9 + n * dl + 0.6) { bossGo(f, 'move'); f.cd = rnd2(f.K.cd) / sp; } return;
  }
  if (f.ba === 'hands') {                                    // 時計の針：地面をなぎはらう 2 本の光
    if (t > 1.0 && !f.hitP) { f.hitP = 1; const s = Math.random() < 0.5 ? 1 : -1; BOSS.hands = { a: a + Math.PI * 0.75 * -s, s, t: 0, T: f.ph > 2 ? 8.5 : 6.5, v: 0.95 * sp, hit: 0 }; f.clkT += s * 6.283; sfx('hands', f.x, f.y + 1, f.z); } if (t > 1.6) { bossGo(f, 'move'); f.cd = 0.8; } return;
  }
}
function bossSummon(n) { const L = foesOf('boss').filter(f => f.k !== 'b'); for (let i = L.length; i < n; i++) { const a = Math.random() * 6.283, r = 13 + Math.random() * 6; spawnFoe(i === 2 ? 'c' : 'h', BOSS.c[0] + Math.sin(a) * r, LOW, BOSS.c[1] + Math.cos(a) * r, 0, { st: 'born', lock: 1, tag: 'boss' }); } }
function bossHit(f, dmg, o, hx, hy, hz) {
  if (f.ba === 'end') { if (o.kind !== 'arrow' && o.kind !== 'orb' && o.kind !== 'flask') bossLast(); return 'hit'; } if (f.st === 'sleep' || f.ba === 'roar' || f.ba === 'wait') { fxSpark(hx, hy, hz, 8, [200, 170, 255]); sfx('clang', hx, hy, hz); return 'block'; }
  const melee = o.kind !== 'arrow' && o.kind !== 'orb' && o.kind !== 'flask'; let k; if (f.kneel > 0) k = melee ? 2.1 : o.core || o.head ? 2.1 : 1; else if (melee) { k = 0.62; f.poise += o.kind === 'heavy' ? 52 : o.kind === 'issen' ? 80 : 21; } else if (o.kind === 'orb') { k = 1.1; f.poise += 36; } else if (o.core) { k = f.open > 0 ? 2.3 : 1.6; f.poise += f.open > 0 ? 44 : 27; } else k = 0.4;
  const h0 = f.hp; f.hp -= dmg * k; f.fl = 0.8; fxHit(hx, hy, hz, dmg * k, k > 1.5, f); if (!melee && !o.core && !o.head && o.kind === 'arrow') sfx('clang', hx, hy, hz);
  for (const [ph, q] of [[2, 0.667], [3, 0.333]]) if (f.ph < ph && f.hp <= f.hpM * q) { f.hp = Math.max(f.hp, f.hpM * q - 1); f.ph = ph; f.kneel = 0; f.open = 0; f.wind = f.rec = 0; f.poise = 0; f.st = 'wake'; f.t = 0; bossGo(f, 'roar'); f.clkT += 1.7; storyEvt('phase', f); return 'hit'; }
  if (f.hp <= 0) { f.hp = 1; bossEnd(f); return 'hit'; } if (f.poise >= 165 && f.kneel <= 0) { f.kneel = f.open = 5.2 - f.ph * 0.4; f.wind = f.rec = 0; f.chg = 0; f.ba = 'move'; f.bt = 0; sfx('bkneel', f.x, f.y + 1, f.z); camKick(0.7); fxSmash(f.x, f.y, f.z, 1.8); hudShout('いまだ！', 2); storyEvt('kneel', f); } return 'hit';
}
function bossEnd(f) { f.ba = 'end'; f.bt = 0; f.kneel = 1; f.wind = f.rec = 0; f.chg = 0; f.open = 1; BOSS.end = true; BOSS.waves.length = 0; BOSS.hands = null; ORBS.length = 0; for (const g of foesOf('boss')) if (g.k !== 'b') foeDie(g, {}, false); sfx('bkneel', f.x, f.y + 1, f.z); camKick(0.8); storyEvt('bossend', f); }
// 最後の一撃：左右から二人が跳んで、胸の前で X に交わる（紅蒼交錯）
function bossLast() {
  const f = BOSS.f; if (!f || f.last === 'ippon') return; f.last = 'ippon'; auHold(3); for (const h of H) if (h.PL.dead) plRaise(h, 0.5); tipClear();
  const a = Math.atan2(P.x - f.x, P.z - f.z), s = Math.sin(a), c = Math.cos(a), y = f.y, yw = Math.atan2(-s, c), at = (d, r) => [f.x + s * d + c * r, f.z + c * d - s * r], A = [at(8.2, -2.6), at(8.2, 2.6)], E = [at(-6.0, 3.0), at(-6.0, -3.0)], TX = 1.12, J = 0.36, C = [f.x + s * 1.3, y + 4.5, f.z + c * 1.3]; let done = 0, X = 0;
  DUO.stage = 1; A.forEach((q, i) => { stagePut(i, q[0], y, q[1], yw / D2R); H[i].by1 = Math.atan2(E[i][0] - q[0], -(E[i][1] - q[1])); H[i].mood = 'serious'; H[i].PL.inv = 9; withHero(H[i], () => fxWarp(P, H[i].c)); stageAct(i, 'stance'); }); sfx('link0'); if (typeof hudCut === 'function') hudCut();
  cine({ T: 6.2, cam: t => {
      if (t < TX - 0.12) { const k = hsSm(0, TX, t), e = at(12.6 - 2.4 * k, 0.6 * k), q = lookAt([e[0], y + 1.35 + 0.8 * k, e[1]], [f.x, y + 2.6 + 1.6 * k, f.z]); q.fov = 0.98 + 0.12 * k; return q; }
      if (t < 2.0) { const u = hsSm(TX - 0.12, 2.0, t), e = at(9.4 + 1.6 * u, 6.2 - 1.2 * u), q = lookAt([e[0], y + 4.2 + 0.8 * u, e[1]], [f.x, y + 4.2, f.z]); q.fov = 0.95; return q; }
      const u = hsSm(2.0, 6.2, t), e = at(-11.6 - 1.0 * u, 1.7 - 1.7 * u), q = lookAt([e[0], y + 1.05 + 0.35 * u, e[1]], [f.x, y + 2.7 + 0.5 * u, f.z]); q.fov = 1.0; return q; },
    tick: (t, dt) => {
      const u = clamp((t - TX + J) / (2 * J), 0, 1), w = u * u * (3 - 2 * u); H.forEach((h, i) => withHero(h, () => { P.x = A[i][0] + (E[i][0] - A[i][0]) * w; P.z = A[i][1] + (E[i][1] - A[i][1]) * w; P.y = y + 4 * 3.7 * u * (1 - u); P.eyeY = P.y + 1.38; if (u > 0 && u < 1) { P.by = h.by1; for (let j = 0; j < 4; j++) fxAdd({ x: P.x + rr1(0.3), y: P.y + 0.3 + Math.random(), z: P.z + rr1(0.3), vx: s * 3, vz: c * 3, k: j ? 0 : 2, len: 0.3, s: 0.12, s1: 0.01, l: 0.5, c: h.c, a: 1 }); } }));
      if (t > TX) BOSS.ring = Math.max(0.02, BOSS.ring - dt * 1.1);
      if (X > 0) { X = Math.max(0, X - dt * 0.9); const k = hsSm(0, 0.5, X), L = 5.6 + 2.4 * (1 - X); H.forEach((h, i) => { const g = i ? 1 : -1, dx = c * 0.72, dz = -s * 0.72, n = 0.62 * k; const p = (l, o) => [C[0] + dx * l - dx * o * g * 0.96, C[1] + 0.69 * l * g + 0.72 * o, C[2] + dz * l - dz * o * g * 0.96]; for (const [m, q] of [[n, h.c], [n * 0.3, [255, 250, 255]]]) fxQuad([p(-L, -m), p(L, -m), p(L, m), p(-L, m)], [[-1, -1], [1, -1], [1, 1], [-1, 1]], q, k, 2, 1); }); RD.PL.push({ x: C[0], y: C[1], z: C[2], r: 16, c: [3 * k, 2 * k, 3.4 * k] }); }
      if (f.st === 'dead' && f.t < 3.2 && Math.random() < dt * 60) fxAdd({ x: f.x + rr1(2), y: y + 0.5 + Math.random() * 5.5, z: f.z + rr1(2), vy: 1.2 + Math.random() * 2, k: Math.random() < 0.3 ? 4 : 0, s: 0.3, s1: 0.03, l: 1.8, c: Math.random() < 0.5 ? [255, 226, 150] : [200, 170, 255], a: 1 }); },
    on: [[TX - 0.72, () => stageAct(0, { id: 'tech1', from: 0 })], [TX - 0.54, () => stageAct(1, { id: 'tech1', from: 0 })], [TX - J, () => { sfx('swing2'); sfx('dodge'); }],
      [TX, () => { if (done) return; done = 1; X = 1; slowmo(CF.calm ? 0.4 : 0.14, 0.42); for (let i = 0; i < 3; i++) fxAdd({ x: C[0], y: C[1], z: C[2], k: i ? 1 : 4, s: 0.5, s1: 6 + i * 4, l: 0.5 + i * 0.25, c: i === 1 ? H[0].c : i === 2 ? H[1].c : [255, 244, 220], a: 1 }); fxSpark(C[0], C[1], C[2], 60, H[0].c, 10); fxSpark(C[0], C[1], C[2], 60, H[1].c, 10); fxLight(C[0], C[1], C[2], 28, [6, 4, 7], 0.9); hudShout('紅蒼交錯', 3); sfx('link1'); sfx('bdie', f.x, y + 3, f.z); camKick(CF.calm ? 0.35 : 1); f.fl = 1; }],
      [TX + 0.42, () => { H.forEach((h, i) => { withHero(h, () => { P.by = P.yaw = yw + (i ? 0.62 : -0.62); }); stageAct(i, { id: 'land', fade: 0.08 }); }); sfx('land'); sfx('link2'); }], [1.9, () => { f.kneel = 0; f.st = 'dead'; f.t = 0; f.hp = 0; }], [2.35, () => H.forEach((h, i) => { h.mood = 'calm'; stageAct(i, { id: 'win', fade: 0.3 }); })]],
    end: () => { if (f.st !== 'dead') { f.kneel = 0; f.st = 'dead'; f.t = 0; f.hp = 0; } DUO.stage = null; for (const h of H) { h.mood = null; h.PL.inv = 2; withHero(h, () => { P.y = floorAt(P.x, y + 1, P.z, 0); P.grounded = true; hGo('loco', 'idle', { fade: 0.25 }); }); } camReset(); storyEvt('bossdead', f); } });
}
// 地面を走る輪と、時計の針
function bossFx(dt) {
  if (ST.cine === 2 && BOSS.f) BOSS.f.fl = Math.max(0, BOSS.f.fl - dt * 2.6);
  const W = BOSS.waves; for (let i = W.length - 1; i >= 0; i--) {
    const w = W[i]; if (!w) continue; const r0 = w.r; w.r += dt * 10.5; const d = Math.hypot(P.x - w.x, P.z - w.z); if (!w.hit && d < w.r && d > r0 - 0.5 && w.r < w.R) { w.hit = true; if (P.y - BOSS.y < 0.32) bossHurt(w.dmg, { x: w.x, z: w.z }, 'quake'); else if (P.y - BOSS.y < 2.5) { plKi(6); } } if (w.r > w.R) { W.splice(i, 1); continue; }
    const k = 1 - w.r / w.R, n = 30; for (let j = 0; j < n; j++) { const a0 = j / n * 6.2832, a1 = (j + 1) / n * 6.2832, y = BOSS.y + 0.02, h = 0.42 + 0.25 * k, p = (a, q, z) => [w.x + Math.cos(a) * q, y + z, w.z + Math.sin(a) * q]; fxQuad([p(a0, w.r, 0), p(a1, w.r, 0), p(a1, w.r + 0.1, h), p(a0, w.r + 0.1, h)], [[-0.2, 1], [0.2, 1], [0.2, 0], [-0.2, 0]], [255, 150, 90], 0.9 * Math.min(1, k * 2.2), 9, 1); fxQuad([p(a0, w.r - 0.9, 0.02), p(a1, w.r - 0.9, 0.02), p(a1, w.r, 0.02), p(a0, w.r, 0.02)], [[-0.2, 0], [0.2, 0], [0.2, 1], [-0.2, 1]], [255, 120, 80], 0.5 * Math.min(1, k * 2), 9, 1); }
  }
  const H = BOSS.hands, f = BOSS.f; if (H && f) {
    H.t += dt; const on = hsSm(0, 0.9, H.t) * (1 - hsSm(H.T - 0.5, H.T, H.t)); if (H.t > 0.9) { H.a += H.s * H.v * dt; H.a2 = (H.a2 === undefined ? H.a + Math.PI : H.a2) - (f.ph > 2 ? H.s * H.v * 0.62 * dt : -H.s * H.v * dt); } else H.a2 = H.a + Math.PI; H.hit -= dt;
    for (const [a, L] of [[H.a, 21], [H.a2, 17]]) { const s = Math.sin(a), c = -Math.cos(a), px = -c, pz = s, y = BOSS.y + 0.06, w = 0.42, p = (u, v, h) => [f.x + s * u + px * v, y + h, f.z + c * u + pz * v]; fxQuad([p(1.6, -w, 0), p(1.6, w, 0), p(L, w, 0), p(L, -w, 0)], [[-1, 0.4], [1, 0.4], [1, 0], [-1, 0]], [255, 214, 120], on, 2, 1); fxQuad([p(1.6, 0, 0), p(L, 0, 0), p(L, 0, 0.46), p(1.6, 0, 0.46)], [[-0.1, 1], [0.1, 1], [0.1, 0], [-0.1, 0]], [255, 190, 100], on * 0.85, 9, 1); const dx = P.x - f.x, dz = P.z - f.z, u = dx * s + dz * c, v = dx * px + dz * pz; if (on > 0.95 && H.hit <= 0 && u > 1.4 && u < L && Math.abs(v) < 0.42 && P.y - BOSS.y < 0.34) { H.hit = 0.9; bossHurt(15, { x: f.x, z: f.z }, 'quake'); } }
    if (H.t > H.T || PL.dead) BOSS.hands = null;
  }
  // まわりを囲む、影のとばり
  if (BOSS.ring > 0) { const R = BOSS.R, n = 72, [cx, cz] = BOSS.c, h = 5.5 * hsSm(0, 1, BOSS.ring), S = 6.2832 * R / n, E = (camNow.last || CAM).eye, ex = E[0] - cx, ez = E[2] - cz, el = Math.hypot(ex, ez), out = hsSm(R - 1.6, R + 0.4, el); for (let j = 0; j < n; j++) { const am = (j + 0.5) / n * 6.2832, mx = Math.cos(am), mz = Math.sin(am), kv = hsSm(1.5, 8.5, Math.hypot(cx + mx * R - E[0], cz + mz * R - E[2])) * (1 - out * 0.86 * hsSm(-0.1, 0.5, (mx * ex + mz * ez) / (el || 1))); if (kv < 0.02) continue; const a0 = j / n * 6.2832, a1 = (j + 1) / n * 6.2832, p = (a, y) => [cx + Math.cos(a) * R, BOSS.y - 0.3 + y, cz + Math.sin(a) * R]; if (Math.hypot((p(a0, 0)[0] - P.x), (p(a0, 0)[2] - P.z)) > 60) continue; fxQuad([p(a0, 0), p(a1, 0), p(a1, h), p(a0, h)], [[j * S, 0], [(j + 1) * S, 0], [(j + 1) * S, h], [j * S, h]], [150, 104, 255], 0.62 * BOSS.ring * kv, 5, 1); } }
}
function bossClamp() { if (BOSS.ring < 0.5) return; const dx = P.x - BOSS.c[0], dz = P.z - BOSS.c[1], d = Math.hypot(dx, dz), R = BOSS.R - 0.7; if (d > R && d < R + 6) { P.x = BOSS.c[0] + dx / d * R; P.z = BOSS.c[1] + dz / d * R; } }

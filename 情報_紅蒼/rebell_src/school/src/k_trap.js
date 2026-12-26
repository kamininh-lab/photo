'use strict';
// ============================================================
//  k_trap.js : 仕掛け（監視の灯・光の糸・水たまりと きしむ床・消火器・黒板消しクリーナー・地窓）と、兵のひとりごと
//    kanAdd(x, y, z, 向き°, { w: ふり幅°, v: 速さ, see, g })  監視の灯。床から 2.4 m ほどの高さに付ける。見つかると「捜索」（戦いにはならない）
//    itoAdd([x,y,z], [x,y,z], { mv: [上下のはば, 速さ, ずれ], g })  光の糸。高さ 1.2 m は しゃがんで、0.3 m は 跳んで通る
//    yukaAdd('mizu' | 'kishi', x0, z0, x1, z1, y)  足音が大きくなる床
//    shokaAdd(x, y, z, もうある物か)  消火器。矢が当たると、けむりが ふき出す
//    cleanAdd(id, x, y, z, 向き°)  黒板消しクリーナー。少しして、大きな音が鳴る
//    madoAdd(id, x, z, y)  廊下と教室のあいだの、低い窓。くぐって、向こうへ
//    trapOff(g)  組 g の灯と糸を、止める（配電盤）。trapClear() で全部かたづける（k_story.js の stClear から）
// ============================================================
const TRP = { ito: [], yuka: [], shoka: [], mado: [], S0: [1, 2, 3, 4].map(f => ({ x: 32.5, y: FY(f), z: 0.32, st: 1 })), cd: 0, n: 0, say: [], sT: 6, li: -1 };
FK.k = { name: '監視の灯', hp: 10, sp: [0, 0, 0], W: 1, R: 0.5, dmg: 0, reach: 0, see: 12.5, rad: 0.3, ht: 0.6, par: 0, turn: 2, cd: [1, 1], fly: 1, hr: 0.36, cam: { w: 0.42 }, own: (f, dt) => kanTick(f, dt) };

function trapClear() { TRP.ito.length = TRP.yuka.length = TRP.mado.length = TRP.say.length = 0; TRP.shoka = TRP.S0.map(q => Object.assign({}, q, { t: 0, use: 0 })); TRP.cd = 0; TRP.sT = 7; }
// 仕掛けに見つかった：近くの兵が 2 人、かけつける。あとの兵は、手分けしてさがす
function trapFound(why) {
  if (TRP.cd > 0 || PL.dead) return; TRP.cd = 2.4; TRP.n++; hudShout(why, 3); const L = [P.x, P.y, P.z]; storyEvt('trap', why); if (AL.on) { AL.last = L; if (AL.ph < 2) alPhase(2); else if (AL.ph === 2) AL.t = AL.T0; } else sfx('al2');
  const q = FOES.filter(f => foeAlive(f) && !foeOut(f) && !f.K.fly && !f.deaf && !f.lock && f.st !== 'fight' && f.st !== 'call').map(f => [Math.hypot(f.x - P.x, f.z - P.z) + (Math.abs(f.y - P.y) > 2 ? 26 : 0), f]).filter(q => q[0] < 46).sort((a, b) => a[0] - b[0]).slice(0, 2); for (const [, f] of q) { f.lk = L.slice(); f.st = 'inv'; f.t = 0; f.way = null; f.wt = 0; f.call = 1; f.mk = -1; }
}
function trapOff(g) { for (const f of FOES) if (f.k === 'k' && (!g || f.kg === g)) f.dead2 = 1; for (const o of TRP.ito) if (!g || o.g === g) o.off = 1; sfx('camoff'); }

// ---------- 監視の灯 ----------
function kanAdd(x, y, z, yaw, o) { o = o || {}; const f = spawnFoe('k', x, y, z, yaw * D2R, { tag: o.tag || 'kan', drop: 1 }); f.sw = [(o.w === undefined ? 55 : o.w) * D2R, o.v || 0.55]; f.ph = o.ph || 0; f.kg = o.g || ''; f.dim = 0; f.rest = 0; if (o.see) f.seeK = o.see / FK.k.see; if (o.pit !== undefined) f.pit = o.pit; return f; }
function kanTick(f, dt) {
  if (AL.off > 0 || f.dead2) { if (!f.wo) { f.wo = 1; sfx('camoff', f.x, f.y, f.z); } f.see = 0; f.vis = false; f.d = Math.hypot(P.x - f.x, P.z - f.z); f.dim = Math.min(1, f.dim + dt * 5); return; } if (f.wo) { f.wo = 0; sfx('camon', f.x, f.y, f.z); } f.dim = Math.max(0, f.dim - dt * 3);
  if (f.rest > 0) { f.rest -= dt; f.see = 0; f.vis = false; f.d = Math.hypot(P.x - f.x, P.z - f.z); return; } foeSense(f, dt);
  if (f.see > 0.16 && f.lk) { const a = clamp(angD(angTo(f, f.lk[0], f.lk[2]), f.yaw), -f.sw[0] - 0.3, f.sw[0] + 0.3); f.hy += clamp(a - f.hy, -dt * 0.8, dt * 0.8); f.bp = (f.bp || 0) - dt * (1 + f.see * 2.5); if (f.bp <= 0) { f.bp = 0.5; sfx('spot', f.x, f.y, f.z); } }
  else { f.ph += dt * f.sw[1]; const w = clamp(Math.sin(f.ph) * 1.35, -1, 1) * f.sw[0]; f.hy += (w - f.hy) * Math.min(1, dt * 2.6); }
  if (f.see >= 1) { f.see = 0; f.rest = 3.4; trapFound('監視の灯に、見つかった！'); }
}
// 射ぬかれた：灯が消える（その音は、近くの兵に聞こえる）
function kanBreak(f) { f.st = 'dead'; f.t = 0; f.off = true; f.gone = 1; fxSpark(f.x, f.y, f.z, 26, [255, 230, 160], 6); fxAdd({ x: f.x, y: f.y, z: f.z, k: 1, s: 0.1, s1: 1.4, l: 0.3, c: [255, 226, 150], a: 0.9 }); for (let i = 0; i < 9; i++) fxAdd({ x: f.x + rr1(0.1), y: f.y, z: f.z + rr1(0.1), vx: rr1(1.6), vy: rr1(1), vz: rr1(1.6), g: 8, k: 7, s: 0.05, s1: 0.03, l: 0.9, c: [210, 200, 230], add: 0.3, a: 0.9, vr: rr1(8) }); sfx('camoff', f.x, f.y, f.z); noise(f.x, f.y - 2, f.z, 7, 'hit'); if (AL.on && !f.dead2) TRP.cut = (TRP.cut || 0) + 1; storyEvt('kan', f); }
MD_BUILD.kan0 = b => { b.lathe([[0.30, 0.001], [0.30, 0.075], [0.275, 0.085], [0.268, 0.050], [0.268, 0.001]], 14, BK0); b.tube([[0, 0.27, 0], [0, 0.10, 0]], [0.017, 0.017], 7, BK0); b.at(mT(0, 0.17, 0), q => q.lathe([[-0.012, 0.024], [0.012, 0.024]], 10, BR, 0, { cap: 1 })); };
MD_BUILD.kan1 = b => {                                       // 灯の頭：かさ（帝国の兜の形）と、まるい目。前が −z
  b.at(mT(0, 0.02, 0.0), q => q.lathe([[0.155, 0.012, BR], [0.135, 0.050, BK0], [0.100, 0.120, BK0], [0.060, 0.178, '#2a2436'], [0.046, 0.205, BR], [0.036, 0.200, BK0]], 18, BK0)); b.lathe([[-0.115, 0.001, BK0], [-0.112, 0.060, BK0], [-0.070, 0.105, BK0], [0.040, 0.118, '#2a2436']], 16, BK0);
  b.at(mM(mT(0, -0.030, -0.075), mX(-Math.PI / 2)), q => { q.lathe([[0.0, 0.074], [0.055, 0.078], [0.062, 0.070], [0.062, 0.058]], 16, BR); q.lathe([[0.052, 0.058], [0.060, 0.040], [0.066, 0.001]], 16, '#ffffff', 1); }); for (const s of [-1, 1]) b.tube([[0.060 * s, 0.115, -0.120], [0.120 * s, 0.185, -0.115], [0.150 * s, 0.270, -0.075]], [0.013, 0.010, 0.002], 5, BR);
};
function kanDraw(f, dt) {
  const y = f.yaw + (f.hy || 0), off = f.dim > 0.5 || f.rest > 0 && Math.sin(f.rest * 14) < 0, al = f.rest > 0 || AL.ph >= 2, su = f.see > 0.16, c = al ? [255, 74, 74] : su ? [255, 164, 60] : [255, 232, 160], k = off ? 0.06 : 1; prop('kan0', mT(f.x, f.y, f.z), { sh: 1, rim: 0.5 }); prop('kan1', mAt(f.x, f.y, f.z, y, -(f.pit === undefined ? 0.42 : f.pit), 0), { gc: off ? [70, 70, 90] : c, glow: off ? 0.4 : 3.2, sh: 1, rim: 0.6, flash: f.fl || 0 }); if (off) return;
  const s = Math.sin(y), q = -Math.cos(y), L = [f.x + s * 0.13, f.y - 0.06, f.z + q * 0.13]; RD.PL.push({ x: f.x + s * 1.9, y: f.y - 1.2, z: f.z + q * 1.9, r: 6, c: c.map(v => v / 255 * 0.85) }); fxAdd({ x: L[0], y: L[1], z: L[2], k: 0, s: 0.24, s1: 0.24, l: 0.05, c, a: 0.9 });
  // 床の光：いま本当に見つかる所（レーダーの形と同じ）。姿勢を低くすると、短くなる
  const C = rdrCone(f, ST.t).P, fy = f.fy === undefined ? (f.fy = floorAt(f.x, f.y, f.z, 0)) : f.fy, y0 = fy + 0.035, a = al ? 0.62 : su ? 0.55 : 0.40; if (C.length < 4) return;
  for (let i = 0; i + 3 < C.length; i += 2) { const p = [C[i], y0, C[i + 1]], r = [C[i + 2], y0, C[i + 3]]; fxQuad([[f.x, y0, f.z], p, r, [f.x, y0, f.z]], [[0, 1], [0, 0.55], [0, 0.55], [0, 1]], c, a, 9, 1); fxQuad([L, p, r, L], [[0, 1], [0, 0.12], [0, 0.12], [0, 1]], c, 0.13, 9, 1); }
  const n = C.length - 2; for (const j of [0, n]) fxQuad([[f.x, y0 + 0.01, f.z], [f.x, y0 + 0.01, f.z], [C[j] + 0.03, y0 + 0.01, C[j + 1] + 0.03], [C[j] - 0.03, y0 + 0.01, C[j + 1] - 0.03]], [[-1, 1], [1, 1], [1, 0.9], [-1, 0.9]], c, 0.7, 9, 1);
}

// ---------- 光の糸 ----------
function itoAdd(a, b, o) { TRP.ito.push(Object.assign({ a, b, y: a[1], u: 0, w: 0, id: TRP.ito.length }, o || {})); }
MD_BUILD.itomoto = b => { b.lathe([[-0.030, 0.034, BR], [0.0, 0.040, BR], [0.012, 0.030, BD], [0.020, 0.018, BK0]], 10, BR, 0, { cap: 1 }); b.lathe([[0.020, 0.016], [0.026, 0.001]], 10, '#ffffff', 1); };
const itoLive = o => !o.off && !o.cut && o.w <= 0 && AL.off <= 0;
function itoTick(dt) {
  const low = PL.cr > 0.5 || !!PL.box || ME.st === 'dodge', H0 = low ? 1.04 : 1.5; for (const o of TRP.ito) {
    if (o.mv) { o.u = Math.sin(ST.t * o.mv[1] + (o.mv[2] || 0)) * o.mv[0]; } if (o.w > 0) { o.w -= dt; continue; } if (!itoLive(o) || PL.dead || PL.hid || DUO.link) continue;
    const a = o.a, b = o.b, dx = b[0] - a[0], dz = b[2] - a[2], l2 = dx * dx + dz * dz || 1e-6, t = clamp(((P.x - a[0]) * dx + (P.z - a[2]) * dz) / l2, 0, 1), y = a[1] + (b[1] - a[1]) * t + o.u; if (Math.hypot(P.x - a[0] - dx * t, P.z - a[2] - dz * t) > 0.20 || y < P.y + 0.02 || y > P.y + H0) continue;
    o.w = 3.2; sfx('ito', P.x, y, P.z); fxSpark(P.x, y, P.z, 20, [255, 120, 140], 4); trapFound('光の糸に、ふれた！'); tipOnce('ito', '光の糸', '高い糸は、しゃがんで下を。低い糸は、跳びこえて。糸の出る金具を矢で射ると、切れるよ', 'crouch');
  }
}
function itoDraw() {
  for (const o of TRP.ito) {
    const a = [o.a[0], o.a[1] + o.u, o.a[2]], b = [o.b[0], o.b[1] + o.u, o.b[2]], mx = (a[0] + b[0]) / 2, mz = (a[2] + b[2]) / 2, d = Math.hypot(mx - P.x, mz - P.z); if (d > (PL.scope ? 90 : 34)) continue; const on = itoLive(o), dead = o.off || o.cut, sm = SMOKES.some(s => Math.hypot(s.x - mx, s.z - mz) < s.r + 2), c = [255, 84, 110];
    if (!o.cut) { prop('itomoto', m4mul(mLook(a, b, 1), mX(Math.PI / 2)), { gc: on ? c : [60, 60, 80], glow: on ? 3 : 0.3, sh: 0, rim: 0.4 }); prop('itomoto', m4mul(mLook(b, a, 1), mX(Math.PI / 2)), { gc: on ? c : [60, 60, 80], glow: on ? 3 : 0.3, sh: 0, rim: 0.4 }); } if (!on) continue;
    const k = 0.75 + 0.25 * Math.sin(ST.t * 9 + o.id); prop('lstick', mRod(a, b, sm || PL.scope ? 0.0065 : 0.0036), { gc: c, glow: 2.6 * k, sh: 0 }); const w = sm ? 0.10 : 0.045, L = Math.hypot(b[0] - a[0], b[2] - a[2]) || 1; fxQuad([[a[0], a[1] - w, a[2]], [b[0], b[1] - w, b[2]], [b[0], b[1] + w, b[2]], [a[0], a[1] + w, a[2]]], [[0, -1], [0, -1], [0, 1], [0, 1]], c, (sm ? 0.75 : 0.42) * k, 2, 1);
    const fy = o.fy === undefined ? (o.fy = floorAt(mx, o.a[1] + 0.2, mz, 0) + 0.03) : o.fy, nx = -(b[2] - a[2]) / L * 0.10, nz = (b[0] - a[0]) / L * 0.10; fxQuad([[a[0] - nx, fy, a[2] - nz], [b[0] - nx, fy, b[2] - nz], [b[0] + nx, fy, b[2] + nz], [a[0] + nx, fy, a[2] + nz]], [[0, -1], [0, -1], [0, 1], [0, 1]], c, 0.20 * k, 2, 1);
  }
}

// ---------- 床（足音の大きさ） ----------
function yukaAdd(k, x0, z0, x1, z1, y) { TRP.yuka.push({ k, x0, z0, x1, z1, y, w: 0 }); }
const yukaAt = () => TRP.yuka.find(q => P.x > q.x0 && P.x < q.x1 && P.z > q.z0 && P.z < q.z1 && Math.abs(P.y - q.y) < 0.4);
function trapStep(r, rn, cr) {
  const q = yukaAt(); if (!q) return r; const lo = cr > 0.5; if (q.k === 'mizu') { sfx('splash', P.x, P.y, P.z); fxAdd({ x: P.x, y: q.y + 0.03, z: P.z, k: 1, flat: 1, s: 0.1, s1: rn ? 1.0 : 0.6, l: 0.6, c: [200, 225, 255], a: 0.6 }); return (rn ? 14 : lo ? 3 : 9) * (CLB.suiei ? 0.25 : 1); } sfx('creak', P.x, P.y, P.z); q.w = 1; if (isAct()) storyEvt('kishi', rn ? 2 : lo ? 0 : 1); return rn ? 13 : lo ? (CLB.sado ? 0 : 1.4) : 8;
}
MD_BUILD.yk_kishi = b => { const C = ['#7d5836', '#8f6843', '#74502f', '#99704a', '#805b39', '#6e4b2c']; for (let i = 0; i < 6; i++) { const z0 = -0.5 + i / 6 + 0.006, z1 = -0.5 + (i + 1) / 6 - 0.006, h = i === 2 ? 0.018 : i === 4 ? 0.012 : 0.007; b.box(-0.5, 0, z0, i % 2 ? 0.06 : 0.5, h, z1, C[i]); if (i % 2) b.box(0.068, 0, z0, 0.5, h * 0.7, z1, C[(i + 3) % 6]); for (const x of [-0.46, 0.46]) b.box(x - 0.008, h, (z0 + z1) / 2 - 0.008, x + 0.008, h + 0.002, (z0 + z1) / 2 + 0.008, '#3a2a1c'); } };
MD_BUILD.yk_mizu = b => { const n = 44, R = i => { const a = i / n * 6.2832; return 0.5 * (0.84 + 0.09 * Math.sin(a * 2 + 0.6) + 0.05 * Math.sin(a * 3 + 1.9) + 0.02 * Math.sin(a * 5)); }; for (let i = 0; i < n; i++) { const a = i / n * 6.2832, e = (i + 1) / n * 6.2832, p = R(i), q = R((i + 1) % n); b.quad([[0, 0.004, 0], [Math.cos(e) * q, 0.004, Math.sin(e) * q], [Math.cos(a) * p, 0.004, Math.sin(a) * p], [0, 0.004, 0]], '#7fa2c4'); b.quad([[Math.cos(a) * p, 0.004, Math.sin(a) * p], [Math.cos(e) * q, 0.004, Math.sin(e) * q], [Math.cos(e) * q * 1.05, 0.001, Math.sin(e) * q * 1.05], [Math.cos(a) * p * 1.05, 0.001, Math.sin(a) * p * 1.05]], '#dfeefb'); } };
function yukaDraw(dt) { for (const q of TRP.yuka) { const cx = (q.x0 + q.x1) / 2, cz = (q.z0 + q.z1) / 2; if (Math.hypot(cx - P.x, cz - P.z) > 40) continue; q.w = Math.max(0, q.w - dt * 5); const w = q.x1 - q.x0, d = q.z1 - q.z0; if (q.k === 'mizu') { prop('yk_mizu', mM(mT(cx, q.y + 0.006, cz), mS(w * 1.1, 1, d * 1.1)), { sh: 0, rim: 1.4 }); if (Math.random() < dt * 0.7) fxAdd({ x: cx + rr1(w * 0.3), y: q.y + 0.02, z: cz + rr1(d * 0.3), k: 1, flat: 1, s: 0.03, s1: 0.32, l: 0.9, c: [190, 220, 255], a: 0.35 }); } else { const n = Math.max(1, Math.round(w / 1.0)); for (let i = 0; i < n; i++) prop('yk_kishi', mM(mT(q.x0 + (i + 0.5) * w / n, q.y + 0.004 - q.w * 0.006, cz), mS(w / n * 0.985, 1, d)), { sh: 0 }); } } }

// ---------- 消火器：矢が当たると、けむりが ふき出す ----------
function shokaAdd(x, y, z, st) { TRP.shoka.push({ x, y, z, st: st || 0, t: 0, use: 0 }); }
MD_BUILD.shoka = b => { b.lathe([[0.0, 0.001], [0.0, 0.078], [0.012, 0.082], [0.385, 0.082], [0.430, 0.058], [0.446, 0.028], [0.470, 0.026]], 14, '#d8342c'); b.lathe([[0.090, 0.0828], [0.300, 0.0828]], 14, '#f4f0e6'); b.box(-0.012, 0.465, -0.060, 0.012, 0.485, 0.045, '#23252c'); b.box(-0.010, 0.500, -0.075, 0.010, 0.515, 0.040, '#23252c'); b.tube([[0.02, 0.47, 0.0], [0.085, 0.44, 0.0], [0.100, 0.30, 0.01], [0.098, 0.13, 0.02]], [0.010, 0.010, 0.010, 0.013], 6, '#1c1d22'); b.sph(-0.02, 0.475, 0.02, 0.012, '#f0c030', 0, 6); };
function shokaTick(dt) {
  for (const q of TRP.shoka) { if (q.use) { q.t += dt; continue; } if (Math.abs(q.x - P.x) > 90) continue; for (const a of ARROWS) { const n = Math.hypot(a.vx, a.vy, a.vz) * dt, l = Math.hypot(a.vx, a.vy, a.vz) || 1; if (Math.hypot(a.x - q.x, a.y - q.y - 0.25, a.z - q.z) > n + 0.6) continue; let hit = Math.hypot(a.x - q.x, a.y - q.y - 0.25, a.z - q.z) < 0.42; for (let s = 0; s < n && !hit; s += 0.12) hit = Math.hypot(a.x - a.vx / l * s - q.x, (a.y - a.vy / l * s - q.y - 0.25) * 0.7, a.z - a.vz / l * s - q.z) < 0.22; if (hit) { shokaGo(q); break; } } }
}
function shokaGo(q) { q.use = 1; q.t = 0; sfx('syouka', q.x, q.y, q.z); smokePuff(q.x, q.y, q.z, 4.0, 10); fxSpark(q.x, q.y + 0.4, q.z, 16, [255, 210, 160], 5); hudShout('消火器の、けむり！', 1); for (const f of FOES) if (foeAlive(f) && !f.mach && !f.K.fly && !foeOut(f) && Math.hypot(f.x - q.x, f.z - q.z) < 3.4 && Math.abs(f.y - q.y) < 2) { f.daze = Math.max(f.daze, 3.2); f.wind = 0; f.tok = 0; } noise(q.x, q.y, q.z, 9, 'hit'); storyEvt('shoka', q); }

// ---------- 黒板消しクリーナー：少しして、大きな音 ----------
MD_BUILD.cleaner = b => { b.box(-0.15, 0, -0.10, 0.15, 0.17, 0.10, '#6f93a8'); b.box(-0.155, 0.17, -0.105, 0.155, 0.19, 0.105, '#4c6a7c'); b.box(-0.11, 0.190, -0.045, 0.11, 0.196, 0.045, '#1e2830'); b.box(0.09, 0.055, -0.104, 0.125, 0.090, -0.100, '#d8463c'); b.box(-0.12, 0.05, -0.103, 0.04, 0.10, -0.100, '#eef3f6'); b.tube([[0.15, 0.03, 0.06], [0.22, 0.01, 0.10], [0.30, 0.008, 0.04]], [0.007, 0.007], 5, '#23252c'); };
function cleanAdd(id, x, y, z, yaw) {
  addObj({ id, x, y, z, r: 1.8, cone: 1.2, pri: 0.3, label: '黒板消しクリーナーを、動かす', ok: o => !(o.go > 0), draw: (o, dt) => { const on = o.go > 0 && o.go < 2.6, s = on ? Math.sin(ST.t * 70) * 0.003 : 0; prop('cleaner', mAt(o.x + s, o.y, o.z, (yaw || 0) * D2R, 0, 0), { sh: 1, rim: 0.2 }); if (on && Math.random() < dt * 14) fxAdd({ x: o.x + rr1(0.1), y: o.y + 0.2, z: o.z + rr1(0.05), vy: 0.35, k: 3, s: 0.06, s1: 0.35, l: 1.1, c: [246, 240, 232], add: 0, a: 0.5 }); },
    tick: (o, dt) => { if (!(o.go > 0)) return; const b = o.go; o.go -= dt; if (b > 2.6 && o.go <= 2.6) { sfx('cleaner', o.x, o.y, o.z); noise(o.x, o.y - 0.8, o.z, 15, 'call'); storyEvt('clean', o); } if (o.go <= 0) o.go = 0; }, on: o => { o.go = 5.2; sfx('amc'); hudShout('スイッチ、オン', 0); tipOnce('clean', '黒板消しクリーナー', '少ししてから、大きな音が鳴る。見まわりが来る前に、はなれよう', null); } });
}

// ---------- 地窓：廊下と教室のあいだの、低い窓 ----------
MD_BUILD.jimado = b => {                                     // 前が −z。床から 0.62 m
  b.box(-0.56, 0, -0.030, 0.56, 0.045, 0.0, '#b98d5a'); b.box(-0.56, 0.60, -0.034, 0.56, 0.65, 0.0, '#b98d5a'); for (const s of [-1, 1]) b.box(s * 0.545 - 0.025, 0, -0.032, s * 0.545 + 0.025, 0.65, 0.0, '#b98d5a'); b.box(-0.52, 0.045, -0.006, 0.52, 0.60, -0.002, '#1d2230');
  for (const [x, z] of [[-0.40, -0.012], [-0.13, -0.022]]) { b.box(x - 0.13, 0.05, z - 0.008, x + 0.13, 0.595, z, '#d9c193'); for (let i = 0; i < 5; i++) b.box(x - 0.105 + i * 0.048, 0.085, z - 0.012, x - 0.090 + i * 0.048, 0.560, z - 0.007, '#8a6236'); } b.box(0.02, 0.05, -0.004, 0.50, 0.056, -0.001, '#ffd98a', 1);
};
function madoAdd(id, x, z, y) {
  const f = (z0, z1) => { const k = rayHit(x, y + 0.30, z0, x, y + 0.30, z1, 1); return k > 0.999 ? null : z0 + (z1 - z0) * k; }, a = f(z - 1.3, z + 1.3), b = f(z + 1.3, z - 1.3); if (a === null || b === null) { console.warn('地窓の壁が無い', id); return; } TRP.mado.push({ x, y, a, b });
  const go = (tz, yaw) => () => { sfx('door', x, y + 0.4, z); const m = mateH(); cine({ T: 0.95, on: [[0.02, () => $('fade').classList.add('on')], [0.34, () => { withHero(ME, () => { P.x = x; P.z = tz; P.y = y; P.vx = P.vz = 0; P.by = P.yaw = yaw; }); if (DUO.mode === 'follow') mateNear(m, true, true); camReset(); ST.room = undefined; }], [0.52, () => $('fade').classList.remove('on')]], end: () => { ME.PL.crouch = true; ME.PL.cr = 1; storyEvt('mado', id); } }); };
  addObj({ id: id + 'a', x, y: y + 0.35, z: a, r: 1.95, cone: 1.25, pri: 0.2, label: '地窓を、くぐる', ok: () => P.z < a, on: go(b + 0.55, Math.PI), draw: () => { prop('jimado', mT(x, y, a), { sh: 0, gc: [255, 214, 130], glow: 1.4 }); } }); addObj({ id: id + 'b', x, y: y + 0.35, z: b, r: 1.95, cone: 1.25, pri: 0.2, label: '地窓を、くぐる', ok: () => P.z > b, on: go(a - 0.55, 0), draw: () => { prop('jimado', mAt(x, y, b, Math.PI, 0, 0), { sh: 0, gc: [255, 214, 130], glow: 1.4 }); } });
}

// ---------- 配電盤：灯と糸を止める ----------
MD_BUILD.haiden = b => { b.box(-0.22, 0, -0.10, 0.22, 0.58, 0, '#b9c2c8'); b.box(-0.20, 0.02, -0.108, 0.20, 0.56, -0.10, '#d5dbdf'); b.box(-0.15, 0.36, -0.112, 0.15, 0.50, -0.107, '#2a3040'); for (let i = 0; i < 4; i++) b.box(-0.13 + i * 0.072, 0.40, -0.115, -0.09 + i * 0.072, 0.46, -0.111, '#ffffff', 1); b.box(0.13, 0.24, -0.120, 0.16, 0.32, -0.107, '#3a4048'); b.box(-0.16, 0.10, -0.111, 0.06, 0.18, -0.107, '#f0c030'); };
function haidenAdd(id, x, y, z, yaw, g, then) { addObj({ id, x, y: y + 1.2, z, r: 1.7, cone: 1.2, pri: 0.9, label: '配電盤の、スイッチを切る', ok: o => !o.done, draw: o => prop('haiden', mAt(o.x, o.y - 0.3, o.z, yaw * D2R, 0, 0), { sh: 1, gc: o.done ? [90, 200, 140] : [255, 90, 90], glow: 2.4 }), on: o => { o.done = 1; trapOff(g); toast('配電盤を、切った', '監視の灯と、光の糸が止まった'); storyEvt('haiden', id); if (then) then(); } }); }
// 眠りの矢・鏑矢を、拾う
function amObj(id, k, n, x, y, z) { pickObj(id, x, y + 0.55, z, AM_N[k] + 'を、もらう', (o, dt) => { const c = AM_C[k]; prop('ya', mM(mT(o.x, o.y + 0.30 + 0.05 * Math.sin(o.t * 1.8), o.z), mY(o.t * 0.8), mX(-Math.PI / 2), mS(0.8)), { gc: c, glow: 2.4 }); pickGlow(o.x, o.y, o.z, dt, 0.9); }, () => { if (k === 1) SH.nemu = Math.min(9, SH.nemu + n); else if (k === 2) SH.kabu = Math.min(9, SH.kabu + n); else SH.arr = Math.min(SH.arrM, SH.arr + n); sfx('pick'); toast(AM_N[k] + '　×' + amN(k), k === 1 ? '当たると、眠る。頭なら、すぐに' : k === 2 ? '鳴りながら飛んで、敵の気をひく' : ''); storyEvt('am', k); }); }

// ---------- 兵のひとりごと（気づいていないときだけ。頭の上に、小さな字） ----------
const FSAY = ['この「学食」とは、砦の名か？', '机が……小さい。', '「廊下は走るな」。よい掟だ。', 'チャイムが鳴ると、腹がへる。', '昼休みとは、戦のあいまか？', '黒板の字が、読めぬ……。', 'この床、よくみがいてある。', '「M&M」……。何の暗号だ？', '校訓の字が、むずかしい。', 'なぜ、タコの絵が合格なのだ。', 'よろいで階段は、つらい……。', '隊長、まだかな。', 'この箱、せまくないか？', '「立腰」……。腰を、立てる？', '上ばきとやらに、はきかえるべきか。', '弁当の、いいにおいがする。', '「掃除当番」。強そうな役だ。', 'この国の子らは、朝が早い。', '「飛龍」……。この国にも、龍がいるのか。', '黙想。……ねむくなるな。'];
const FBK = { sus: ['……む？', 'だれだ？', '何か、うごいた。'], inv: ['見てこよう。', 'たしかめる。'], search: ['どこへ行った。', '……気配が。'], hunt: ['手分けして、さがせ！', 'まだ、近くにいる。'], back: ['気のせいか……。', '持ち場へ、もどる。'], fight: ['いたぞ！', 'つかまえろ！'], call: ['のろしを上げろ！'], aid: ['おい、しっかりしろ！', 'こんな所で、寝るな！'], boxq: ['……この箱、あったか？'], leave: ['引きあげるぞ。'] };
function foeSays(f, s, t) { const L = TRP.say; for (let i = L.length - 1; i >= 0; i--) if (L[i].f === f) L.splice(i, 1); if (L.length > 2) L.shift(); L.push({ f, s, t: t || 2.4, T: t || 2.4 }); }
function sayTick(dt) {
  for (let i = TRP.say.length - 1; i >= 0; i--) { const o = TRP.say[i]; o.t -= dt; if (o.t <= 0 || !foeAlive(o.f) || foeOut(o.f)) TRP.say.splice(i, 1); } if (!AL.on) return;
  for (const f of FOES) { if (f.K.fly || f.k === 'b' || f.mach || f.lock) continue; if (f.pst !== f.st) { const o = f.pst; f.pst = f.st; if (o !== undefined && foeAlive(f) && f.d < 26 && FBK[f.st] && !(f.st === 'back' && o === 'fight') && Math.random() < 0.72) foeSays(f, FBK[f.st][Math.floor(Math.random() * FBK[f.st].length)], 1.9); } }
  if (AL.ph === 0 && !TALK.L && (TRP.sT -= dt) < 0) { const L = FOES.filter(f => foeAlive(f) && !f.K.fly && !f.mach && f.k !== 'b' && (f.st === 'post' || f.st === 'patrol') && f.see < 0.1 && f.d < 13 && f.d > 2 && Math.abs(f.y - P.y) < 1.5 && f.on); if (L.length) { let i = Math.floor(Math.random() * FSAY.length); if (i === TRP.li) i = (i + 1) % FSAY.length; TRP.li = i; foeSays(L[Math.floor(Math.random() * L.length)], FSAY[i], 3.6); TRP.sT = 11 + Math.random() * 9; } else TRP.sT = 1.5; }
}
function sayMarks(g, C, u) { for (const o of TRP.say) { const f = o.f; if (!f.on && f.d > 6 || f.d > 30) continue; const q = ovAt(C, f.x, f.y + f.K.ht + 0.34, f.z); if (q[2] < 0.5) continue; g.globalAlpha = Math.min(1, o.t * 3, (o.T - o.t) * 6 + 0.1); ovText(g, o.s, q[0], q[1] - 20 * u, clamp(15 * u * clamp(10 / q[2], 0.75, 1.15) + 2, 11, 21), '#fff3dc', F_BRS); g.globalAlpha = 1; } }

// ---------- 毎コマ ----------
function trapTick(dt) { if (TRP.cd > 0) TRP.cd -= dt; if (ST.cine === 2) return; itoTick(dt); shokaTick(dt); sayTick(dt); }
function trapDraw(dt) {
  for (const f of FOES) if (f.k === 'k' && !f.off && Math.hypot(f.x - P.x, f.z - P.z) < 60 && (Math.abs(f.y - P.y) < 8 || PL.scope)) kanDraw(f, dt); itoDraw(); yukaDraw(dt);
  for (const q of TRP.shoka) if (!q.st && Math.hypot(q.x - P.x, q.z - P.z) < 45 && Math.abs(q.y - P.y) < 6) prop('shoka', q.use ? mAt(q.x, q.y + 0.08, q.z, q.x * 3, 1.5, 0) : mAt(q.x, q.y, q.z, q.x * 3, 0, 0), { sh: 1, rim: 0.2 });
}
function trapRadar(g, X, Z, near, S) {
  for (const q of TRP.yuka) if (near(q.y)) { g.fillStyle = q.k === 'mizu' ? 'rgba(90,170,255,.45)' : 'rgba(210,150,80,.45)'; g.fillRect(X(q.x0), Z(q.z0), X(q.x1) - X(q.x0), Z(q.z1) - Z(q.z0)); }
  for (const q of TRP.mado) if (near(q.y)) { g.fillStyle = '#ffe08a'; g.fillRect(X(q.x) - 4, Z((q.a + q.b) / 2) - 1.6, 8, 3.2); } for (const q of TRP.shoka) if (near(q.y) && !q.use) { const x = X(q.x), z = Z(q.z); if (x > 0 && z > 0 && x < S && z < S) { g.fillStyle = '#ff6a5a'; g.beginPath(); g.arc(x, z, 2.2, 0, 7); g.fill(); } }
  for (const o of TRP.ito) if (near(o.a[1]) && !o.cut && !o.off) { g.strokeStyle = itoLive(o) ? 'rgba(255,90,120,.95)' : 'rgba(255,90,120,.25)'; g.lineWidth = 1.8; g.beginPath(); g.moveTo(X(o.a[0]), Z(o.a[2])); g.lineTo(X(o.b[0]), Z(o.b[2])); g.stroke(); }
}
// 矢が刺さった所のそばに、糸の金具があれば、糸が切れる（k_story.js の storyEvt から）
function trapStick(a) { for (const o of TRP.ito) { if (o.cut) continue; for (const p of [o.a, o.b]) if (Math.hypot(a.x - p[0], a.y - p[1] - o.u, a.z - p[2]) < 0.34) { o.cut = 1; sfx('ito', p[0], p[1], p[2]); fxSpark(p[0], p[1], p[2], 22, [255, 120, 140], 5); hudShout('糸が、切れた！', 1); plKi(6); storyEvt('itocut', o); return; } } }

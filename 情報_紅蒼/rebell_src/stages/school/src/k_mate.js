'use strict';
// ============================================================
//  k_mate.js : 相棒の頭（ついてくる・いっしょに戦う・受ける・頼まれたことをする）と、二人の大技「紅蒼交錯」
//    mateThink(m, L, dt) が、相棒の「したいこと」（m.I）を作る。体を動かすのは k_duo.js（先頭と同じ動き方）
//    足手まといにならないように：見つかる原因にはならない・とどかない所では光とともに近くへ・倒れても、しばらくで立つ
// ============================================================
// 立つ所の候補 [横（右が +）, 前]。カメラは右うしろにいるので、左よこと、少し前を先に選ぶ
const MATE_S = [[-1.15, 0.20], [1.20, 0.35], [-0.90, 0.85], [0.95, 0.95], [-0.80, -0.55], [0.85, -0.45], [0, 1.25], [-0.45, -0.95], [0.45, -0.95]];
function fxWarp(p, c) { for (let i = 0; i < 16; i++) fxAdd({ x: p.x + rr1(0.32), y: p.y + 0.1 + Math.random() * 1.3, z: p.z + rr1(0.32), vy: 1.4 + Math.random() * 2, k: 2, s: 0.05, s1: 0.01, len: 0.16, l: 0.36, c, a: 0.9 }); fxAdd({ x: p.x, y: p.y + 0.05, z: p.z, k: 1, flat: 1, s: 0.2, s1: 1.2, l: 0.36, c, a: 0.8 }); }
// そこに立てて、もとの点から見える所か。立てるなら [x, 床, z]
const _sq = { x: 0, y: 0, z: 0 }, _so = { floor: 0, ceil: 0 };
function spotClear(x, y, z, ax, ay, az) { _sq.x = x; _sq.y = y + 0.04; _sq.z = z; collide(_sq, _so); if (Math.hypot(_sq.x - x, _sq.z - z) > 0.09 || Math.abs(_so.floor - y) > 0.45 || _so.ceil - _so.floor < PH) return null; return rayHit(ax, ay + 0.75, az, _sq.x, _so.floor + 0.75, _sq.z, 1) > 0.999 ? [_sq.x, _so.floor, _sq.z] : null; }
const camBlock = (q, p) => { const e = CAM.eye, ax = p.x - e[0], az = p.z - e[2], l = Math.hypot(ax, az) || 1, bx = q[0] - e[0], bz = q[2] - e[2], t = (bx * ax + bz * az) / l; return t > 0.2 && t < l + 0.1 && Math.abs(bx * az - bz * ax) / l < 0.62 ? 1.3 : 0; };
const mateY = p => p.grounded ? p.y : clamp(floorAt(p.x, p.y, p.z, 0.1), p.y - 3, p.y);      // 先頭が跳んでいるあいだは、足の下の床の高さで考える
function mateSpot(m, L, near) {
  const p = L.P, py = mateY(p), sy = Math.sin(p.by), cy = -Math.cos(p.by), rx = Math.cos(p.by), rz = Math.sin(p.by), aim = L.PL.wep === 2 && FG.war > 0; let b = null, bs = 1e9;
  for (let i = 0; i < MATE_S.length; i++) { const s = MATE_S[i]; if (aim && s[1] > 0.3) continue; const q = spotClear(p.x + rx * s[0] + sy * s[1], py, p.z + rz * s[0] + cy * s[1], p.x, py, p.z); if (!q) continue; if (FOES.some(f => foeAlive(f) && Math.hypot(f.x - q[0], f.z - q[2]) < f.K.rad + 0.4 && Math.abs(f.y - q[1]) < 1.5)) continue; const c = i * 0.20 + (near ? 0 : Math.hypot(q[0] - m.P.x, q[2] - m.P.z) * 0.45) - (m.ai.si === i ? 0.25 : 0) + camBlock(q, p); if (c < bs) { bs = c; b = q; b.i = i; } }
  if (b) m.ai.si = b.i; return b;
}
// となりに立てる所が無いとき（先頭が、机や台の上・せまい所にいる）：まわりの低い床で、あいている所。返り値 = [x, 床, z, 選んだときの先頭の x, 高さ, z]
function mateLow(m, L) {
  const p = L.P, py = mateY(p), e = m.P, nr = Math.hypot(e.x - p.x, e.z - p.z) < 6 && Math.abs(e.y - py) < 2.4, C = [];
  const at = (x, z, c) => { const f = floorAt(x, py, z, 0.3); if (py - f > 2.4) return; const q = spotClear(x, f, z, p.x, py, p.z); if (!q || py - q[1] > 2.4 || q[1] > py + 0.3) return; C.push([c + (py - q[1]) * 0.25 + (nr ? Math.min(1.5, Math.abs(q[1] - e.y)) : 0) + Math.hypot(q[0] - e.x, q[2] - e.z) * 0.30 + camBlock(q, p), q]); };
  for (const r of [0.95, 1.35, 1.8]) for (let k = 0; k < 12; k++) at(p.x + Math.sin(k * 0.5236) * r, p.z - Math.cos(k * 0.5236) * r, r * 0.4);
  const T = DUO.trail; for (let i = T.length - 1; i >= 0 && i > T.length - 9; i--) { const q = T[i], d = Math.hypot(q[0] - p.x, q[2] - p.z); if (d > 0.8 && d < 3) at(q[0], q[2], 0.1 + d * 0.2); }      // 先頭が、跳ぶ前に立っていた所
  if (!C.length) return null; C.sort((u, v) => u[0] - v[0]); let b = C[0][1]; if (nr) for (let i = 0; i < C.length && i < 8; i++) if (navLine([e.x, e.y, e.z], C[i][1])) { b = C[i][1]; break; }      // まっすぐ歩いて行ける所を、先に
  return [b[0], b[1], b[2], p.x, py, p.z];
}
// 先頭のとなりへ移す（光とともに。quiet なら、だまって）
function mateNear(m, now, quiet) {
  const L = H[m.i ^ 1], p = L.P, s = mateSpot(m, L, true) || mateLow(m, L) || [p.x, p.y, p.z]; withHero(m, () => { if (!quiet) fxWarp(P, m.c); P.x = s[0]; P.y = s[1]; P.z = s[2]; P.vx = P.vz = P.vy = 0; P.by = p.by; P.grounded = true; P.eyeY = P.y + 1.38; m.sy = 0; m.by0 = undefined; PL.sp = 0; if (m.g) m.g.cut = 1; if (!PL.dead && m.st !== 'loco') hGo('loco', 'idle', { fade: 0 }); if (!quiet) { fxWarp(P, m.c); sfx('warp', P.x, P.y + 1, P.z); } });
  const a = m.ai; a.way = null; a.s = a.low = a.rest = null; a.no = false; a.stuck = a.far = 0; a.lnT = 0; a.tgt = null;
}
// 先頭が歩いた跡（とおい所から、追いつくときに使う）
function trailPush() { const T = DUO.trail, q = T[T.length - 1]; if (!P.grounded) return; if (!q || Math.hypot(q[0] - P.x, q[2] - P.z) > 0.4 || Math.abs(q[1] - P.y) > 0.35) { T.push([P.x, P.y, P.z]); if (T.length > 90) T.shift(); } }
// 目あての点へ歩く。返り値 = のこりの道のり。v = 出したい速さ
function mateGoto(m, x, y, z, dt, v) {
  const I = m.I, a = m.ai, d = Math.hypot(x - P.x, z - P.z); a.lnT = (a.lnT || 0) - dt; if (a.lnT <= 0) { NVT = 1; a.lnT = 0.16 + Math.random() * 0.06; const me = [P.x, P.y, P.z]; a.ln = d < 0.45 && Math.abs(y - P.y) < 0.5 || navLine(me, [x, y, z]) || d < 1.7 && Math.abs(y - P.y) < 0.36 && [0.42, 1.0].every(u => rayHit(P.x, P.y + u, P.z, x, y + u, z, 1) > 0.999); if (a.ln) a.way = null; else { let ok = false; if (a.way && a.wi < a.way.length && Math.hypot(a.to[0] - x, a.to[2] - z) < 1.6) ok = true; if (!ok) { const T = DUO.trail; let w = null; if (DUO.mode === 'follow' && !DUO.task && !a.low) for (let i = T.length - 1; i >= 0; i -= 2) if (Math.hypot(T[i][0] - P.x, T[i][2] - P.z) < 7 && navLine(me, T[i])) { w = T.slice(i); break; } if (!w) { const q = navPath(P.x, P.y, P.z, x, y, z, { lim: 5000 }); w = q && q.length > 1 ? q.slice(1) : null; a.no = !w || q.part || Math.abs(w[w.length - 1][1] - y) > 0.5; } else a.no = false; a.way = w; a.wi = 0; a.to = [x, y, z]; } } NVT = 0; }
  let tx = x, tz = z, left = d; if (!a.ln && a.way) { while (a.wi < a.way.length - 1 && Math.hypot(a.way[a.wi][0] - P.x, a.way[a.wi][2] - P.z) < 0.42) a.wi++; const q = a.way[Math.min(a.wi, a.way.length - 1)]; tx = q[0]; tz = q[2]; left = Math.max(d, 1.2); } const l = Math.hypot(tx - P.x, tz - P.z); if (l > 0.03) { I.wx = (tx - P.x) / l; I.wz = (tz - P.z) / l; I.v = v; } return left;
}
function mateTarget(m, L) {
  let b = null, bs = 1e9; for (const f of FOES) { if (!foeAlive(f) || (f.st !== 'fight' && f.st !== 'wake') || f.inv) continue; const fy = f.k === 'l' ? f.y - 1.3 : f.y; if (Math.abs(fy - P.y) > 1.7) continue; const d = Math.hypot(f.x - P.x, f.z - P.z), dl = DUO.mode === 'post' ? 0 : Math.hypot(f.x - L.P.x, f.z - L.P.z); if (dl > 9 || d > 9) continue; const s = d + (f === L.tgt ? 2.4 : 0) - (f.tg === m.i ? 2 : 0) + (f.k === 'l' ? 2 : 0) + (f === m.ai.tgt ? -0.8 : 0); if (s < bs) { bs = s; b = f; } } return b;
}
function mateThink(m, L, dt) {
  const I = m.I, a = m.ai, p = L.P, g = m.g; I.wx = I.wz = 0; I.run = I.atk = I.atkP = I.guard = I.jump = I.dodge = false; I.face = undefined; I.v = undefined; I.sp = 1; a.cd = Math.max(0, (a.cd || 0) - dt); if (PL.dead) { if (PL.deadT > (FG.war > 0 ? 11 : 3) && !DUO.fall && !bothDown()) plRaise(m, 0.4); return; } if (!g) return;
  const post = DUO.mode === 'post', dx = p.x - P.x, dz = p.z - P.z, d = Math.hypot(dx, dz), dy = p.y - P.y; PL.crouch = post ? !!DUO.low && SNP.bt <= 0 : L.PL.crouch || !!PL.box; if (PL.wep !== 1) PL.wep = 1; if (PL.box) { a.bxT = L.PL.sp > 0.3 ? 0.9 : (a.bxT || 0) - dt; if (a.bxT <= 0 && d < 2.4) { a.go = false; return; } }
  // ---- 打たれそうなら、受ける・はじき返す・かわす ----
  let th = null, tt = 9; for (const f of FOES) if (foeAlive(f) && f.st === 'fight' && f.tg === m.i && f.wind > 0 && f.wind < tt && Math.hypot(f.x - P.x, f.z - P.z) < f.K.reach + 1.3) { tt = f.wind; th = f; }
  if (th) { const key = th.id + ':' + th.W; if (a.thr !== key) { a.thr = key; const r = Math.random(); a.def = r < (m.i ? 0.34 : 0.20) ? 1 : r < 0.80 ? 2 : r < 0.94 ? 3 : 0; } const s = th.x - P.x, c = th.z - P.z, l = Math.hypot(s, c) || 1; if ((a.def === 1 && tt < 0.18) || (a.def === 2 && tt < 0.45)) { I.guard = true; a.hold = 0.22; } else if (a.def === 3 && tt < 0.22) { I.dodge = true; const k = a.dir = a.dir || (Math.random() < 0.5 ? -1 : 1); I.wx = -s / l * 0.6 - c / l * k; I.wz = -c / l * 0.6 + s / l * k; } if (I.guard || I.dodge) return; } else { a.dir = 0; if (a.hold > 0 && m.st === 'guard') { a.hold -= dt; if (a.hold > 0) { I.guard = true; return; } } }
  // ---- 頼まれたこと（印にふれる・扉をあけるなど） ----
  const T = DUO.task; if (T && T.i === m.i) {
    T.t += dt; if (!T.on) { const r = mateGoto(m, T.x, T.y, T.z, dt, CF_SP[CF.sp][1]); if (r < 0.30 || T.t > (T.lim || 5)) { if (r >= 0.8) { fxWarp(P, m.c); P.x = T.x; P.y = T.y; P.z = T.z; fxWarp(P, m.c); sfx('warp', P.x, P.y + 1, P.z); } I.wx = I.wz = 0; T.on = 1; T.t2 = T.dur || 1.0; P.by = T.yaw; P.vx = P.vz = 0; hGo('act', T.act || 'gem', { from: T.from || 0.2, fade: 0.14, rate: T.rate || 1.4 }); m.lock = T.t2; if (T.start) T.start(); } } else { m.lock = Math.max(m.lock, 0.1); T.t2 -= dt; if (T.t2 <= 0) { DUO.task = null; m.lock = 0; if (T.then) T.then(); } } return;
  }
  // ---- いっしょに戦う ----
  a.tT = (a.tT || 0) - dt; if (a.tT <= 0 || (a.tgt && !foeAlive(a.tgt))) { a.tT = 0.4; a.tgt = FG.war > 0 && !L.PL.crouch ? mateTarget(m, L) : null; if (post && a.tgt && Math.hypot(a.tgt.x - P.x, a.tgt.z - P.z) > 4) a.tgt = null; }
  const f = a.tgt, boss = f && f.k === 'b'; if (f && (d < 11 || post)) {
    m.fight = 2; const ex = f.x - P.x, ez = f.z - P.z, l = Math.hypot(ex, ez), w = l - f.K.rad * 0.7, busy = m.st !== 'loco'; I.face = Math.atan2(ex, -ez);
    if (m.st === 'atk') { const C = g.m.cuts, e = C[C.length - 1][1]; if (a.combo > 0 && m.q <= 0 && g.t > e - 0.12 && w < 2.4) { I.atkP = true; a.combo--; } return; } if (busy) return;
    const back = boss && (f.ba === 'smash' || f.ba === 'stomp' || f.ba === 'charge' || BOSS.hands), want = back ? 6.5 : a.cd > 0 ? 2.5 : 1.35;
    if (a.cd <= 0 && !back && w < 1.75 && Math.abs(angD(I.face, P.by)) < 1.0) { I.atkP = true; a.combo = 1 + Math.floor(Math.random() * 2.4); a.cd = (boss ? 1.5 : 1.0) + Math.random() * 1.1; return; }
    if (w > want + 0.35) { mateGoto(m, f.x - ex / l * (want + f.K.rad * 0.7), f.y > P.y + 1 ? P.y : f.y, f.z - ez / l * (want + f.K.rad * 0.7), dt, a.cd > 0 ? 2.4 : CF_SP[CF.sp][1]); if (a.no && !a.ln) { a.tgt = null; a.tT = 1.5; } }
    else if (w < want - 0.55 && a.cd > 0.2) { I.wx = -ex / l; I.wz = -ez / l; I.v = back ? CF_SP[CF.sp][1] : 1.5; } else if (a.cd > 0) { const k = a.sd = a.sd || (Math.random() < 0.5 ? -1 : 1); I.wx = -ez / l * k; I.wz = ex / l * k; I.v = 0.9; if (Math.random() < dt * 0.3) a.sd = -k; } a.far = 0; return;
  }
  // ---- 決めた所で待つ ----
  if (post) { const q = DUO.post; if (q) { const r = mateGoto(m, q[0], q[1], q[2], dt, DUO.pv || 2.6); if (r < 0.30) { I.wx = I.wz = 0; I.face = q[3]; } } return; }
  // ---- ついていく ----
  if (a.rest) { const r = a.rest; if (Math.hypot(r[0] - p.x, r[2] - p.z) < 1 && Math.abs(r[1] - p.y) < 0.6) { I.face = Math.atan2(dx, -dz); return; } a.rest = null; }      // どうしても行けない所なら、先頭が動くまで、その場で待つ
  a.sT = (a.sT || 0) - dt; const mv = L.PL.sp > 0.7, py = mateY(p); if (a.sT <= 0) {
    a.sT = mv ? 0.12 : 0.3; const w = a.low; if (w && (Math.hypot(w[3] - p.x, w[5] - p.z) > 0.35 || Math.abs(w[4] - py) > 0.2)) a.low = null;
    if (!a.low) { if (mv || !a.s || Math.hypot(a.s[0] - p.x, a.s[2] - p.z) > 1.9 || Math.abs(a.s[1] - py) > 0.6) a.s = mateSpot(m, L) || a.s0 || null; if (!a.s || (py - P.y > STEPUP && a.no && !a.ln && d < 5)) { a.low = mateLow(m, L); if (a.low) { a.s = a.low; a.no = false; a.way = null; a.lnT = 0; } } }      // となりが無い・歩いては行けない高い所なら、下で待つ
    if (a.s) a.s0 = null; }
  if (L.st === 'wall' && L.wn) { const w = L.wn, k = L.wc ? -L.wc : (-w[1] * Math.cos(CAM.yaw) + w[0] * Math.sin(CAM.yaw)) > 0 ? -1 : 1; for (const s of [k, -k]) { const x = p.x - w[1] * s * 0.74, z = p.z + w[0] * s * 0.74; if (rayHit(p.x, p.y + 0.6, p.z, x, p.y + 0.6, z, 1) > 0.999 && rayHit(x, p.y + 0.6, z, x - w[0] * 0.8, p.y + 0.6, z - w[1] * 0.8, 1) < 0.999) { a.s = [x, p.y, z]; a.sT = 0.2; a.ws = s; const u = (m.P.x - p.x) * -w[1] * s + (m.P.z - p.z) * w[0] * s, o = (m.P.x - p.x) * w[0] + (m.P.z - p.z) * w[1]; if (u < 0.38 && o < 2) { const gx = p.x - w[1] * s * (o > 0.55 ? 0.62 : u < -0.3 ? -0.66 : 0.10) + w[0] * 0.80, gz = p.z + w[0] * s * (o > 0.55 ? 0.62 : u < -0.3 ? -0.66 : 0.10) + w[1] * 0.80; if (rayHit(p.x, p.y + 0.6, p.z, gx, p.y + 0.6, gz, 1) > 0.999) { a.s = [gx, p.y, gz]; a.sT = 0.08; } } break; } } }      // 壁に張りついているときは、となりにならぶ
  if (PL.box && L.PL.box) { const c = Math.cos(CAM.yaw), s = Math.sin(CAM.yaw); for (const k of [-1, 1]) { const x = p.x + c * k * 1.02, z = p.z + s * k * 1.02; if (rayHit(p.x, p.y + 0.5, p.z, x, p.y + 0.5, z, 1) > 0.999) { a.s = [x, p.y, z]; a.sT = 0.2; break; } } }      // 箱をかぶっているときは、横にならぶ（うしろだと、画面の手前をふさぐ）
  if (a.low && a.s !== a.low) a.low = null; const t = a.s || [p.x, py, p.z], e = Math.hypot(t[0] - P.x, t[2] - P.z), dq = t[1] - P.y, go = a.s ? e > (a.go ? 0.18 : mv ? 0.30 : 0.60) || Math.abs(dq) > 0.6 : d > (a.go ? 1.0 : 1.4) || Math.abs(dq) > 0.6; a.go = go; if (go && m.st === 'loco') {
    const S = CF_SP[CF.sp], v = clamp((mv ? L.PL.sp : 0) + (e - 0.25) * 1.9, 0.7, S[1] * 1.22); mateGoto(m, t[0], t[1], t[2], dt, PL.crouch ? Math.min(v, S[0] * 0.75) : v); if (PL.sp < v * 0.3 && m.sT > 0.4) a.stuck = (a.stuck || 0) + dt; else a.stuck = Math.max(0, (a.stuck || 0) - dt * 2);
  } else { a.stuck = 0; if (!go) I.face = a.low && !L.lk ? Math.atan2(dx, -dz) : L.lk ? Math.atan2(L.lk[0] - P.x, -(L.lk[2] - P.z)) : mv ? undefined : p.by; }
  a.far = L.P.grounded && (d > 9 || Math.abs(dq) > 1.3 || (go && a.no && !a.ln)) ? (a.far || 0) + dt : 0; if ((a.stuck > 1.1 || a.far > 1.3 || d > 15) && L.P.grounded) { const w = a.wp; a.wn = w && Math.hypot(w[0] - p.x, w[2] - p.z) < 1 && Math.abs(w[1] - p.y) < 0.6 ? (a.wn || 0) + 1 : 0; a.wp = [p.x, p.y, p.z]; if (a.wn < 2 || d > 6) mateNear(m, true); else { a.rest = a.wp; a.stuck = a.far = 0; } }
}
// 頼む：相棒が { x, y, z, yaw, act, dur, start, then } の所へ行って、する
function mateAsk(o) { const m = mateH(); if (DUO.task || m.PL.dead || !m.on) return false; DUO.task = Object.assign({ i: m.i, t: 0, on: 0 }, o); m.ai.way = null; m.ai.lnT = 0; return true; }

// ============================================================
//  紅蒼交錯：二人が交差して、かけぬける
// ============================================================
const LK = { C0: 0.62, C1: 0.82, T: 1.75 };
// 走りぬける線をしらべる：0 = だめ・1 = まっすぐ・2 = 低い物（ベンチ・机）は、とびこえる
function linkLine(a, b, y) { for (const q of [a, b]) { _sq.x = q[0]; _sq.y = y + 0.04; _sq.z = q[1]; collide(_sq, _so); if (Math.hypot(_sq.x - q[0], _sq.z - q[1]) > 0.06 || Math.abs(_so.floor - y) > 0.4) return 0; } const r = h => rayHit(a[0], y + h, a[1], b[0], y + h, b[1], 1) > 0.999; return !r(1.45) || !r(2.1) ? 0 : r(0.25) && r(0.6) && r(1.0) ? 1 : 2; }
function linkGo(free) {
  const L = H[ACT], M = H[ACT ^ 1], p = L.P; if (DUO.link || ST.cine || L.PL.hid || L.PL.dead || !p.grounded || ['down', 'up', 'hurt'].includes(L.st)) return false; if (!free && SH.ki < 100) { sfx('no'); tipOnce('kino', '気合が、まだたりない', '敵に打ちこむ・はじき返す・かわすと、気合がたまるよ。いっぱいになったら「紅蒼交錯」', 'issen'); return false; } if (M.PL.dead || !M.on || DUO.mode === 'off' || M.hidden) { sfx('no'); toast(M.nm + 'が、動けない', 'そばで {act}。手をかすと、起きあがれる'); return false; } if (DUO.mode === 'post' && Math.hypot(M.P.x - p.x, M.P.z - p.z) > 9) { sfx('no'); toast('紅蒼交錯は、二人そろって', 'いまは、ふたてに分かれている'); return false; }
  let ty = p.yaw, bd = 9; for (const f of FOES) if (foeAlive(f) && f.st === 'fight' && f.k !== 'l') { const d = Math.hypot(f.x - p.x, f.z - p.z); if (d < bd) { bd = d; ty = Math.atan2(f.x - p.x, -(f.z - p.z)); } }
  const TR = [0, 0.4, -0.4, 0.8, -0.8, 1.3, -1.3, 1.9, -1.9, 2.5, -2.5, Math.PI]; for (const k of [1, 0.72, 0.46]) for (const o of TR) { const y = ty + o, s = Math.sin(y), c = -Math.cos(y), cx = p.x + s * 2.4 * k, cz = p.z + c * 2.4 * k, pt = (a, b) => [cx + s * a * k - c * b * k, cz + c * a * k + s * b * k], A = [pt(-2.1, 1.7), pt(-2.1, -1.7)], E = [pt(2.1, -1.6), pt(2.1, 1.6)]; const l0 = linkLine(A[0], E[0], p.y), l1 = l0 && linkLine(A[1], E[1], p.y); if (l1) { linkStart(cx, cz, y, A, E, p.y, k, free, l0 > 1 || l1 > 1 ? 1.05 : 0); return true; } }
  sfx('no'); toast('ここは、せまくて出せない', '広い所で、もう一度'); return false;
}
function linkStart(cx, cz, y, A, E, py, k, free, hop) {
  const q = DUO.link = { t: 0, x: cx, z: cz, y: py, yaw: y, A, E, k, n: 0, act: ACT, free: !!free, X: 0, hop: hop || 0 }; if (!free) SH.ki = 0; DUO.crossed++; if (ST.story) ST.story.link = (ST.story.link || 0) + 1; IN.q.atk = 0; CAM.from = CAM.eye.slice(); CAM.fy = CAM.yaw; CAM.fp = CAM.pitch; CAM.ft = 0.32; sfx('link0'); if (typeof hudCut === 'function') hudCut();
  H.forEach((h, i) => withHero(h, () => { fxWarp(P, h.c); P.x = A[i][0]; P.z = A[i][1]; P.y = py; P.vx = P.vz = P.vy = 0; P.grounded = true; P.by = Math.atan2(E[i][0] - A[i][0], -(E[i][1] - A[i][1])); PL.guard = false; PL.dodge = 0; PL.crouch = false; PL.cr = 0; PL.wep = 1; PL.bow = 0; hGo('link'); h.g.spin = 0; h.g.play('tech1', { from: 0.02, fade: 0, rate: 0 }); h.g.hot = 0.8; h.g.cut = 1; h.sy = 0; h.lean = h.pit = 0; h.by0 = undefined; fxWarp(P, h.c); fxLight(P.x, P.y + 1, P.z, 6, h.i ? [0.8, 1.6, 3] : [3, 0.9, 0.9], 0.5); })); slowmo(0.55, 0.5);
}
function linkTick(dt) {
  if (H.some(h => !(h.g.m.cuts && h.g.m.cuts.length))) { linkEnd(); return; }
  const q = DUO.link, { C0, C1 } = LK, t0 = q.t; q.t += dt; const t = q.t, u = clamp((t - C0) / (C1 - C0), 0, 1), e = u * u * (3 - 2 * u);
  H.forEach((h, i) => withHero(h, () => { const g = h.g, c = g.m.cuts[0]; h.sT += dt; const a = t < C0 ? 0.05 + (c[0] - 0.07) * hsSm(0, C0, t) : t < C1 ? c[0] - 0.02 + (c[1] - c[0] + 0.02) * u : c[1] + (t - C1); g.rate = dt > 0 ? (a - g.t) / dt : 0; g.tick(dt); P.x = q.A[i][0] + (q.E[i][0] - q.A[i][0]) * e; P.z = q.A[i][1] + (q.E[i][1] - q.A[i][1]) * e; P.y = q.y + q.hop * 4 * e * (1 - e); P.eyeY = P.y + 1.38; PL.inv = Math.max(PL.inv, 0.8); g.hot = Math.max(0, g.hot - dt * 2);
    if (t < C0 && Math.random() < dt * 50) { const w = Math.random() * 6.283; fxAdd({ x: P.x + Math.cos(w) * 1.2, y: P.y + 0.2 + Math.random() * 1.3, z: P.z + Math.sin(w) * 1.2, vx: -Math.cos(w) * 3.4, vz: -Math.sin(w) * 3.4, k: 0, s: 0.07, s1: 0.01, l: 0.32, c: h.c, a: 0.95 }); }
    if (t >= C0 && t < C1 + 0.05) for (let j = 0; j < 4; j++) fxAdd({ x: P.x + rr1(0.35), y: P.y + 0.2 + Math.random() * 1.3, z: P.z + rr1(0.35), vx: Math.sin(P.by) * 5, vz: -Math.cos(P.by) * 5, k: 2, s: 0.07, s1: 0.01, len: 0.20, l: 0.34, c: h.c, a: 0.95 }); }));
  if (t0 < C0 && t >= C0) { sfx('swing2'); sfx('dodge'); }
  if (q.n < 1 && t >= (C0 + C1) / 2) { q.n = 1; q.X = 1; slowmo(CF.calm ? 0.5 : 0.16, 0.5); camKick(CF.calm ? 0.3 : 0.9); sfx('link1'); hudShout('紅蒼交錯', 1); }
  if (q.n === 1 && t >= C1 + 0.10) {
    q.n = 2; sfx('link2'); camKick(CF.calm ? 0.3 : 1.0); for (const [c, r] of [[H[0].c, 5.4], [H[1].c, 7.2]]) fxAdd({ x: q.x, y: q.y + 0.07, z: q.z, k: 1, flat: 1, s: 0.5, s1: r, l: 0.55, c, a: 1 }); fxLight(q.x, q.y + 1.2, q.z, 11, [2.6, 1.6, 3.0], 0.5); fxSpark(q.x, q.y + 1, q.z, 34, H[0].c, 9); fxSpark(q.x, q.y + 1, q.z, 34, H[1].c, 9); let n = 0;
    for (const f of FOES.slice()) { if (!foeAlive(f) || f.st === 'born') continue; const d = Math.hypot(f.x - q.x, f.z - q.z) - f.K.rad; if (d > 7.2 || Math.abs((f.k === 'l' ? f.y - 1.3 : f.y) - q.y) > 2.6 || !(d < 2.5 || seeLine(q.x, q.y + 1.2, q.z, f.x, f.k === 'l' ? f.y : foeUp(f, 0.7), f.z))) continue; const h = H[n % 2]; n++; withHero(h, () => { const r = foeHit(f, 120, { kind: 'issen', last: 1, n: 'link' + DUO.crossed }); if (r) fxAdd({ x: f.x, y: foeUp(f, 0.6), z: f.z, k: 4, s: 0.6, s1: 2.2, l: 0.22, c: h.c, a: 1 }); }); if (f.k !== 'b' && foeAlive(f)) { const l = Math.hypot(f.x - q.x, f.z - q.z) || 1; f.kx += (f.x - q.x) / l * 5; f.kz += (f.z - q.z) / l * 5; f.daze = Math.max(f.daze, 1.2); } } noise(q.x, q.y, q.z, 14, 'hit'); storyEvt('link', n); if (q.done) q.done(n);
  }
  // 赤と青の、X の光
  if (q.X > 0) { q.X -= dt * 1.7; const a = clamp(q.X, 0, 1), L = 5.2 * q.k + 1.5 * (1 - a); H.forEach((h, i) => { const y = Math.atan2(q.E[i][0] - q.A[i][0], -(q.E[i][1] - q.A[i][1])), s = Math.sin(y), c = -Math.cos(y), up = i ? 0.22 : -0.22, w = 0.34 * a + 0.05; const P0 = (l, o) => [q.x + s * l, q.y + 1.05 + up * l + o, q.z + c * l]; fxQuad([P0(-L, -w), P0(L, -w), P0(L, w), P0(-L, w)], [[-1, -1], [1, -1], [1, 1], [-1, 1]], h.c, a, 2, 1); fxQuad([P0(-L, -w * 0.3), P0(L, -w * 0.3), P0(L, w * 0.3), P0(-L, w * 0.3)], [[-1, -1], [1, -1], [1, 1], [-1, 1]], [255, 250, 255], a, 2, 1); }); RD.PL.push({ x: q.x, y: q.y + 1.2, z: q.z, r: 9, c: [1.6 * a, 1.0 * a, 1.8 * a] }); }
  if (t > LK.T) linkEnd();
}
// 終わる（さいごの敵を大技でたおして、すぐ会話や見せ場が始まるときも、ここで きちんと終わらせる）
function linkEnd() {
  const q = DUO.link; if (!q) return; DUO.link = null; H.forEach((h, i) => withHero(h, () => { if (q.t > LK.C0) { P.x = q.E[i][0]; P.z = q.E[i][1]; } P.y = q.y; hGo('loco'); hPlay('stance', { fade: 0.22 }); h.fight = 3; h.by0 = undefined; PL.inv = Math.max(PL.inv, 0.6); })); DUO.trail.length = 0; CAM.from = CAM.eye.slice(); CAM.fy = CAM.yaw; CAM.fp = CAM.pitch; CAM.ft = 0.36; P.yaw = q.yaw;
}

'use strict';
// ============================================================
//  k_foe.js : 帝国の兵・隊長・機兵・見張り灯の頭脳（大機兵は k_boss.js）
//    st = post 立ち番 / patrol 見まわり / sus あやしむ / inv 物音を調べに行く / search さがす / back 持ち場へもどる / fight 戦う / sleep ねむる / wake 目をさます / born 出てくる / dead 倒れた
//    wind = ふりかぶりの残り（W = その長さ）、rec = 打ったあとのもどり、stag = よろめき、open = 大きな痛手になる間、daze = 目がくらんでいる
//  見つける：視野・明るさ・しゃがみ・見通し（ガラスは通す）で see が 0→1。聞く：noise()。仲間へは声で知らせる
//  同時に打ちかかるのは FG.max 人まで（相棒には 1 人まで）。ほかは、まわりを回って間合いをはかる
//  f.tg = ねらっている相手（0 紅・1 蒼）。1 人ずつ計算するあいだだけ、P・PL は、その相手の物になる（k_duo.js の withHero）
// ============================================================
const FOES = [];
const FG = { id: 1, max: 2, t: 0, paths: 0, war: 0, sus: 0, k: 1, slow: 1, kills: 0, ippon: 0 };      // k = 敵の力（はじめの章ほど小さい）、slow = ふりかぶりの長さ。どちらも、負けるたびに少しやさしく（k_story.js の stEase）。5 人より多いときは、もう 1 人 打ちかかる
const FK = {
  h: { name: '帝国の兵', hp: 92, sp: [1.25, 2.2, 3.7], W: 0.68, R: 0.62, dmg: 17, reach: 2.15, see: 17, rad: 0.42, ht: 1.95, par: 1.4, turn: 5.5, cd: [0.65, 1.5] },
  c: { name: '帝国の隊長', hp: 215, sp: [1.3, 2.4, 3.9], W: 0.56, R: 0.52, dmg: 21, reach: 2.35, see: 19, rad: 0.46, ht: 2.15, par: 1.15, turn: 6.5, cd: [0.75, 1.5], sc: 1.10 },
  m: { name: '機兵 第七型', hp: 340, sp: [1.35, 2.3, 3.5], W: 0.95, R: 0.85, dmg: 30, reach: 2.75, see: 16, rad: 0.72, ht: 2.55, par: 2.1, turn: 3.2, cd: [1.2, 2.2], mach: 1 },
  l: { name: '見張り灯', hp: 14, sp: [1.0, 1.6, 2.6], W: 1.05, R: 0.6, dmg: 12, reach: 13, see: 15, rad: 0.38, ht: 2.6, par: 0, turn: 4, cd: [1.6, 3.0], fly: 1 },
  b: { name: '大機兵', hp: 3300, sp: [1.6, 2.6, 4.2], W: 1.15, R: 1.0, dmg: 30, reach: 5.2, see: 60, rad: 1.5, ht: 5.6, par: 2.0, turn: 1.9, cd: [1.0, 1.8], mach: 1, sc: 2.2 },
};
const angTo = (f, x, z) => Math.atan2(x - f.x, -(z - f.z));
const angD = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b));
const rnd2 = a => a[0] + (a[1] - a[0]) * Math.random();
const foeAlive = f => f.st !== 'dead' && !f.off, foeOut = f => f.st === 'sleep' || f.st === 'nap' || f.st === 'held' || f.st === 'born';      // foeOut = 気を失っている・まだ出てきていない
const foeUp = (f, k) => f.y + f.K.ht * k;                    // 体の高さの割合 → 高さ

function spawnFoe(k, x, y, z, yaw, o) {
  const K = FK[k]; o = o || {}; const fy = K.fly ? y : floorAt(x, y + 0.1, z, STEPUP);
  const f = { k, K, id: FG.id++, mach: !!K.mach, sc: o.sc || K.sc || 1, x, y: fy < -50 ? y : fy, z, yaw: yaw || 0, hy: 0, hp: Math.round((o.hp || K.hp)), st: o.st || (o.path ? 'patrol' : 'post'), t: 0, see: 0, vis: false, losT: Math.random() * 0.12, d: 99, lost: 0, lk: null,
    wind: 0, W: K.W, rec: 0, R: K.R, stag: 0, open: 0, daze: 0, kneel: 0, up: 0, combo: 0, cd: 0.6 + Math.random(), tok: 0, tokT: 0, side: Math.random() < 0.5 ? -1 : 1, ring: 3.0 + Math.random() * 1.3, die: 0, fl: 0, mk: 0, kx: 0, kz: 0,
    home: [x, fy < -50 ? y : fy, z, yaw || 0], path: o.path || null, pi: 0, pw: 0, way: null, wi: 0, wt: 0, wx: 0, wz: 0, stuck: 0, g: o.g || 0, lock: o.lock || 0, off: !!o.off, deco: o.deco || (k === 'c' ? DECO_C : null), tint: o.tint, tag: o.tag || '', drop: o.drop, blind: o.blind || 0, seeK: o.seeK || 1, leash: o.leash || 0 };
  f.hpM = f.hp; if (f.st === 'born') { f.die = 1; if (typeof fxBorn === 'function') fxBorn(f); } FOES.push(f); return f;
}
function foeClear(tag) { for (let i = FOES.length - 1; i >= 0; i--) if (!tag || FOES[i].tag === tag) FOES.splice(i, 1); FG.war = 0; for (const h of H) { if (h.tgt && !FOES.includes(h.tgt)) h.tgt = null; if (h.ai && h.ai.tgt && !FOES.includes(h.ai.tgt)) h.ai.tgt = null; } }      // もういない敵を、ねらったままにしない
const foesOf = tag => FOES.filter(f => f.tag === tag && foeAlive(f));

// ---------- 動く ----------
const _fo = { floor: 0, ceil: 0 };
function foeStep(f, vx, vz, dt) {
  vx += f.kx; vz += f.kz; const q = Math.exp(-dt * 7); f.kx *= q; f.kz *= q; const L = Math.hypot(vx, vz) * dt, n = Math.max(1, Math.ceil(L / 0.14)), x0 = f.x, z0 = f.z;
  if (L < 1e-5 && !f.air) return 0;
  for (let i = 0; i < n; i++) { f.x += vx * dt / n; f.z += vz * dt / n; collide(f, _fo); if (_fo.floor > f.y + 0.9 || _fo.floor < f.y - 1.4) { f.x = x0; f.z = z0; f.air = 0; return 0; } f.y = _fo.floor > f.y ? Math.min(_fo.floor, f.y + dt / n * 6 + 0.05) : Math.max(_fo.floor, f.y - dt / n * 7 - 0.01); }
  f.air = Math.abs(f.y - _fo.floor) > 0.005; return Math.hypot(f.x - x0, f.z - z0);
}
const foeTurn = (f, a, dt, r) => { const d = angD(a, f.yaw), m = (r || f.K.turn) * dt; f.yaw += clamp(d, -m, m); return Math.abs(d); };
// 目標へ歩く（まっすぐ行けなければ、道をさがす）。着いたら true
function foeGo(f, tx, ty, tz, sp, dt, near, face) {
  const dx = tx - f.x, dz = tz - f.z, d = Math.hypot(dx, dz); if (d < (near || 0.45) && Math.abs(ty - f.y) < 1.4) { f.way = null; return true; }
  f.wt -= dt; let gx = tx, gz = tz;
  if (f.wt <= 0) {                                          // 0.25〜0.7 秒ごとに、行き方を考えなおす
    if (d < 9 && Math.abs(ty - f.y) < 0.9 && navLine([f.x, f.y, f.z], [tx, ty, tz], f.mach)) { f.way = null; f.wt = 0.25; f.str = 1; }
    else if (!f.way || Math.hypot(tx - f.wx, tz - f.wz) > 1.0) { if (FG.paths > 0) { FG.paths--; f.way = navPath(f.x, f.y, f.z, tx, ty, tz, { big: f.mach, lim: 7000 }); f.wi = 1; f.wx = tx; f.wz = tz; f.wt = 0.55 + Math.random() * 0.3; f.str = 0; f.noway = !f.way || (f.way.part && f.way.length < 3); } else f.wt = 0.05; }
    else f.wt = 0.3;
  }
  if (!f.str && f.way) { while (f.wi < f.way.length - 1 && Math.hypot(f.way[f.wi][0] - f.x, f.way[f.wi][2] - f.z) < 0.4) f.wi++; const q = f.way[Math.min(f.wi, f.way.length - 1)]; if (!q) return false; gx = q[0]; gz = q[2]; if (f.way.part && f.wi >= f.way.length - 1 && Math.hypot(gx - f.x, gz - f.z) < 0.5) return 'part'; }
  else if (!f.str) return false;
  const a = angTo(f, gx, gz), e = Math.hypot(gx - f.x, gz - f.z); if (e < 0.02) return false; const off = face === undefined ? foeTurn(f, a, dt) : foeTurn(f, face, dt), k = face === undefined ? clamp(1.35 - off * 0.75, 0.15, 1) : 1, m = foeStep(f, (gx - f.x) / e * sp * k, (gz - f.z) / e * sp * k, dt);
  if (m < sp * k * dt * 0.25) { f.stuck += dt; if (f.stuck > 0.7) { f.stuck = 0; f.wt = 0; f.way = null; f.str = 0; f.side *= -1; } } else f.stuck = 0;
  return false;
}

// ---------- 見る・聞く ----------
const foeEye = f => f.K.fly ? f.y : f.y + 1.62 * f.sc;
function foeLos(f) {                                         // 目から、主人公の頭か胸が見えるか
  const y = foeEye(f), ok = ty => seeLine(f.x, y, f.z, P.x, ty, P.z) && !smokeCut(f.x, y, f.z, P.x, ty, P.z); return ok(P.eyeY - 0.08) || (PL.cr < 0.5 && ok(P.y + 0.85));
}
const foeRange = (f, fight) => f.K.see * f.seeK * (fight ? 1.5 : (PL.cr > 0.5 ? 0.60 : 1) * (0.55 + 0.45 * PL.light)) * (AL.on ? AL.see : 1) * hideK(f, fight);
function foeSense(f, dt) {
  const dx = P.x - f.x, dz = P.z - f.z; f.d = Math.hypot(dx, dz); f.dh = P.y - f.y; if (PL.dead || ST.cine || f.blind) { f.vis = false; return; }
  f.losT -= dt; const fight = f.st === 'fight' || f.st === 'call', lit = 0.55 + 0.45 * PL.light, R = foeRange(f, fight);
  if (f.losT <= 0) {
    f.losT = 0.10 + Math.random() * 0.05; const a = Math.abs(angD(angTo(f, P.x, P.z), f.yaw + f.hy)), fov = f.K.cam ? f.K.cam.w : f.d < 2.0 ? 1.9 : fight ? 2.4 : f.st === 'sus' || f.st === 'search' || f.st === 'hunt' ? 1.15 : 0.96;
    f.vis = !(PL.hid && !f.peek) && f.daze <= 0 && f.d < R && !(f.K.cam && f.d < 1.7) && Math.abs(f.dh) < 6 && a < fov && foeLos(f);
  }
  if (f.vis) { f.lk = [P.x, P.y, P.z]; f.lost = 0; if (f.K.cam) f.see = Math.min(1.2, f.see + dt * (PL.sp > 3.6 ? 1.35 : PL.cr > 0.5 ? 0.85 : 1.05)); else if (!fight) f.see = Math.min(1.2, f.see + dt * (0.42 + 2.9 * Math.pow(clamp(1 - (f.d - 2.2) / Math.max(1, R - 2.2), 0, 1), 1.5)) * (PL.cr > 0.5 ? 0.72 : 1) * (PL.sp > 3.6 ? 1.3 : PL.sp < 0.4 ? 0.8 : 1) * lit); }
  else { f.lost += dt; f.see = Math.max(0, f.see - dt * (f.st === 'sus' ? 0.45 : 0.30)); }
}
// 物音：r の中にいる、戦っていない敵が、調べに来る（階がちがえば、半分しか届かない）
function noise(x, y, z, r, kind) {
  if (AL.chime > 0 && kind !== 'call') { if (kind === 'step') return; r *= 0.35; } alRing(x, y, z, r, kind); if (kind === 'kabura') snipeLure(x, y, z, r);      // チャイムのあいだは、物音が消える
  for (const f of FOES) {
    if (!foeAlive(f) || f.st === 'fight' || f.st === 'call' || foeOut(f) || f.K.fly || f.deaf) continue; const d = Math.hypot(f.x - x, f.z - z) + (Math.abs(f.y - y) > 2 ? r * 0.5 : 0); if (d > r) continue;
    f.lk = [x, y, z]; if (kind === 'call') { f.st = 'inv'; f.t = 0; f.way = null; f.wt = 0; f.call = 1; continue; }
    if (f.st === 'inv' && f.call) continue; if (f.st === 'hunt') { if (kind !== 'step' || d < r * 0.7) { f.hq0 = [x, y, z, null]; f.hw = 0; f.ht = 0; f.way = null; f.wt = 0; } continue; } if (f.st === 'post' || f.st === 'patrol' || f.st === 'back' || f.st === 'leave') { f.st = 'sus'; f.t = 0; f.mk = -1; sfx('huh', f.x, foeEye(f), f.z); } f.see = Math.max(f.see, kind === 'hit' ? 0.62 : 0.45);
  }
}
function foeAlert(f, far) {
  if (f.st === 'fight' || f.K.own || !foeAlive(f) || foeOut(f) && f.st !== 'sleep') return; const first = f.st !== 'fight'; f.st = 'fight'; f.t = 0; f.see = 1; f.lost = 0; f.way = null; f.wt = 0; f.cd = Math.max(f.cd, 0.5 + Math.random() * 0.5); f.call = 0; if (!f.lk) f.lk = [P.x, P.y, P.z];
  if (first) { f.mk = 1.3; sfx('alert', f.x, foeEye(f), f.z); if (typeof storyEvt === 'function') storyEvt('alert', f); }
  if (far !== 0) for (const g of FOES) if (g !== f && foeAlive(g) && g.st !== 'fight' && g.st !== 'call' && !foeOut(g) && ((f.g && g.g === f.g && Math.hypot(g.x - f.x, g.z - f.z) < 26) || Math.hypot(g.x - f.x, g.z - f.z) < 9) && Math.abs(g.y - f.y) < 2.4) { g.lk = f.lk.slice(); g.tellT = 0.35 + Math.random() * 0.5; }
}

// ねらう相手：見つける前は、動かしている方だけ。戦いでは、相棒に打たれた敵は、しばらく相棒をねらう。片方が倒れていれば、もう片方
function foeTg(f) {
  const a = H[ACT], b = H[ACT ^ 1], can = b.on && !b.hidden && !b.PL.dead && DUO.mode !== 'off'; if (f.mt !== undefined) { f.tg = f.mt; return; } if (f.k === 's') { f.tg = f.bait > 0 && can ? ACT ^ 1 : ACT; return; } if (f.st !== 'fight' || f.k === 'b' || !can || DUO.link) { f.tg = ACT; return; } if (a.PL.dead || (a.PL.hid && can)) { f.tg = ACT ^ 1; return; }
  if (f.wind > 0 && f.tg !== undefined) return; f.tg = f.ag > 0 && Math.hypot(b.P.x - f.x, b.P.z - f.z) < 9 && Math.abs(b.P.y - f.y) < 2 ? ACT ^ 1 : ACT;
}
// ---------- 1 人ぶん、1 コマ ----------
function foeTick(dt) {
  FG.t += dt; FG.paths = 1; let war = 0, sus = 0; const tk = [0, 0];
  for (const f of FOES) if (foeAlive(f) && (f.st === 'fight' || f.st === 'call')) { war++; if (f.tok) tk[f.tg === undefined ? ACT : f.tg]++; }
  for (const w of [ACT, ACT ^ 1]) if (tk[w] < (w === ACT ? FG.max + (war > 4 ? 1 : 0) : 1)) {                                        // 打ちかかる番を、近い順にわたす
    let b = null, bd = 1e9; for (const f of FOES) if (f.st === 'fight' && f.tg === w && !f.tok && !f.off && f.cd <= 0 && f.stag <= 0 && f.daze <= 0 && f.k !== 'l' && f.k !== 'b' && f.d < 14) { const d = f.d + (f.vis ? 0 : 4); if (d < bd) { bd = d; b = f; } } if (b) { b.tok = 1; b.tokT = 0; }
  }
  for (let i = FOES.length - 1; i >= 0; i--) {
    const f = FOES[i]; if (!f || f.off) continue; if (f.ag > 0) f.ag -= dt; foeTg(f); withHero(H[f.tg], () => foeOne(f, i, dt)); if (f.see > 0.25 && f.st !== 'fight' && foeAlive(f) && !foeOut(f)) sus = Math.max(sus, f.see);
  }
  foePush(dt); FG.war = Math.max(war, BOSS.f && foeAlive(BOSS.f) && BOSS.ring > 0.4 ? 1 : 0); FG.sus = sus;
}
function foeOne(f, i, dt) {
    f.t += dt; f.fl = Math.max(0, f.fl - dt * 5.5); f.mk = f.mk > 0 ? Math.max(0, f.mk - dt) : f.mk; if (f.cd > 0) f.cd -= dt; if (f.open > 0) f.open -= dt; if (f.daze > 0) f.daze -= dt; if (f.up > 0) f.up -= dt;
    if (f.tellT > 0) { f.tellT -= dt; if (f.tellT <= 0) foeAlert(f, 0); }
    if (f.st === 'dead') { if (f.t > (f.mach ? 0.7 : 0.45)) f.die = Math.min(1, f.die + dt / (f.k === 'b' ? 3.2 : 1.05)); if (typeof fxDying === 'function' && f.die < 1) fxDying(f, dt); if (f.die >= 1) { FOES.splice(i, 1); } return; }
    if (f.st === 'born') { f.die = Math.max(0, 1 - f.t / 0.9); if (f.t >= 0.95) { f.die = 0; f.st = f.lock ? 'post' : f.path ? 'patrol' : 'post'; if (f.lock) { f.lk = [P.x, P.y, P.z]; foeAlert(f, 0); } } return; }
    if (f.st === 'sleep') { f.see = 0; return; } if (f.st === 'nap' || f.st === 'held') { napTick(f, dt); return; } if (f.K.own) { f.K.own(f, dt); return; }
    if (f.st === 'wake') { if (f.t > (f.mach ? 1.15 : 0.4)) { f.st = 'post'; foeAlert(f, 0); } return; }
    if (f.k === 'b') { bossTick(f, dt); return; }
    foeSense(f, dt); if (f.k === 'l') { lanternTick(f, dt); return; }
    if (f.stag > 0) { f.stag -= dt; foeStep(f, 0, 0, dt); if (f.stag <= 0) { f.open = 0; if (f.st !== 'fight') foeAlert(f); f.cd = Math.max(f.cd, 0.25); } return; }
    if (f.st !== 'fight' && f.st !== 'call' && f.see >= 1) { foeAlert(f); return; } if (napSeen(f, dt)) return;
    FOE_ACT[f.st](f, dt); if (f.st !== 'fight' && f.st !== 'post') f.hy += (0 - f.hy) * Math.min(1, dt * 4);
}
// かさならないように、たがいに押しあう（紅・蒼とも）
function foePush(dt) {
  for (let i = 0; i < FOES.length; i++) {
    const a = FOES[i]; if (!foeAlive(a) || a.K.fly || foeOut(a)) continue; const ra = a.K.rad;
    for (let j = i + 1; j < FOES.length; j++) { const b = FOES[j]; if (!foeAlive(b) || b.K.fly || b.st === 'nap' || b.st === 'held' || Math.abs(a.y - b.y) > 1.5) continue; const dx = b.x - a.x, dz = b.z - a.z, d = Math.hypot(dx, dz), r = ra + b.K.rad + 0.25; if (d < r && d > 0.001) { const p = (r - d) * Math.min(1, dt * 8) * 0.5; if (a.k !== 'b') foeStep(a, -dx / d * p / dt, -dz / d * p / dt, dt); if (b.k !== 'b' && b.st !== 'sleep') foeStep(b, dx / d * p / dt, dz / d * p / dt, dt); } }
    for (const h of H) { if (!h.on || h.hidden || h.PL.hid || h.PL.dead || h.st === 'thru' || h.st === 'dodge' || DUO.link) continue; const p0 = h.P, dx = p0.x - a.x, dz = p0.z - a.z, d = Math.hypot(dx, dz), r = ra + 0.34; if (d < r && d > 0.001 && Math.abs(p0.y - a.y) < 1.8) { const p = r - d; p0.x += dx / d * p * 0.6; p0.z += dz / d * p * 0.6; collide(p0, CO); if (a.k !== 'b' && a.wind <= 0) foeStep(a, -dx / d * p * 3, -dz / d * p * 3, dt); } }
  }
}
const FOE_ACT = {
  post(f, dt) { foeTurn(f, f.home[3], dt, 2.2); f.hy = Math.sin(f.t * 0.55 + f.id * 1.7) * 0.62 * hsSm(0.5, 2.5, f.t); foeStep(f, 0, 0, dt); if (f.see > 0.30) foeSus(f); },
  patrol(f, dt) {
    if (f.see > 0.30) return foeSus(f); const q = f.path[f.pi % f.path.length];
    if (f.pw > 0) { f.pw -= dt; if (q[3] !== undefined && f.pwL) foeTurn(f, q[3], dt, 2.4); f.hy = Math.sin(f.pw * 1.6) * 0.7; if (f.pw <= 0) { f.pi = (f.pi + 1) % f.path.length; f.pwL = 0; f.wt = 0; f.way = null; } foeStep(f, 0, 0, dt); return; }
    const r = foeGo(f, q[0], q[4] === undefined ? f.home[1] : q[4], q[1], f.K.sp[0] * AL.spd, dt, 0.5); if (r) { f.pw = (q[2] === undefined ? 1.4 : q[2] || 0.02) / AL.spd; f.pwL = 1; }
  },
  sus(f, dt) {
    foeStep(f, 0, 0, dt); if (f.lk) foeTurn(f, angTo(f, f.lk[0], f.lk[2]), dt, 3.2); f.top = Math.max(f.top || 0, f.see);
    if (f.t > 1.5 && !f.vis) { if (f.top > 0.42 && f.lk) { f.st = 'inv'; f.t = 0; f.way = null; f.wt = 0; } else if (f.see < 0.12) foeBack(f); }
    else if (f.t > 4 && f.lk) { f.st = 'inv'; f.t = 0; }
  },
  inv(f, dt) {
    if (!f.lk) return foeBack(f); const L = f.leash && Math.hypot(f.lk[0] - f.home[0], f.lk[2] - f.home[2]) > f.leash; const r = L || foeGo(f, f.lk[0], f.lk[1], f.lk[2], f.K.sp[f.call ? 1 : 0] * (f.call ? 1 : 1.15), dt, f.call ? 1.6 : 1.0); if (r || f.t > 26 || f.noway) { f.st = 'search'; f.t = 0; f.sc0 = f.yaw; f.sp2 = null; }
  },
  search(f, dt) {
    const n = f.mach ? 5.5 : 6.5; if (f.t < 2.2) { foeTurn(f, f.sc0 + Math.sin(f.t * 1.9) * 1.1, dt, 2.6); foeStep(f, 0, 0, dt); }
    else { if (!f.sp2) { const a = Math.random() * 6.283, s = navSpot(f.x, f.y, f.z, 1.5, 4, f.mach); f.sp2 = s || [f.x + Math.sin(a), f.y, f.z + Math.cos(a)]; f.wt = 0; f.way = null; } if (foeGo(f, f.sp2[0], f.sp2[1], f.sp2[2], f.K.sp[0], dt, 0.5)) foeTurn(f, f.sc0 + 2.2 * Math.sin(f.t * 1.2), dt, 2.0); }
    if (f.t > n + (f.call ? 2.5 : 0)) { f.call = 0; foeBack(f); }
  },
  back(f, dt) { if (f.see > 0.30) return foeSus(f); const h = f.path ? f.path[f.pi % f.path.length] : null, r = foeGo(f, h ? h[0] : f.home[0], h && h[4] !== undefined ? h[4] : f.home[1], h ? h[1] : f.home[2], f.K.sp[0] * 1.15, dt, 0.5); if (r) { f.st = f.path ? 'patrol' : 'post'; f.t = 0; f.see = 0; } },
  fight: foeFight,
};
function foeSus(f) { f.st = 'sus'; f.t = 0; f.top = f.see; f.mk = -1; f.way = null; sfx('huh', f.x, foeEye(f), f.z); }
function foeBack(f) { if (AL.on && AL.ph === 2 && !f.lock && !f.K.fly) { alHuntOne(f); return; } f.st = 'back'; f.t = 0; f.mk = 0; f.way = null; f.wt = 0; f.tok = 0; f.see = Math.min(f.see, 0.1); f.top = 0; }

// ---------- 戦う ----------
function foeWind(f, k) { f.W = f.K.W * FG.slow * (k || 1) * (0.94 + Math.random() * 0.12); f.wind = f.W; f.up = 0; sfx(f.mach ? 'mwind' : 'fwind', f.x, foeEye(f), f.z); }
function foeFight(f, dt) {
  const K = f.K, L = f.lk || [P.x, P.y, P.z]; if (f.vis) f.lost = 0;
  if (f.lock) f.lk = [P.x, P.y, P.z];
  else if (f.lost > (f.mach ? 6.5 : 5.0) || PL.dead) { f.st = 'search'; f.t = 0; f.sc0 = f.yaw; f.sp2 = null; f.tok = 0; f.see = 0.2; f.mk = -1; sfx('huh', f.x, foeEye(f), f.z); return; }
  if (f.daze > 0) { foeStep(f, Math.sin(f.t * 2.1) * 0.5, Math.cos(f.t * 1.7) * 0.5, dt); f.tok = 0; return; }
  const a = angTo(f, P.x, P.z), d = f.d, reach = K.reach;
  if (f.wind > 0) {
    f.wind -= dt; if (f.wind > 0.14) foeTurn(f, a, dt, f.mach ? 1.6 : 3.4);
    const go = f.wind < (f.mach ? 0.30 : 0.22) && d > 1.25 ? (f.mach ? 2.4 : 4.6) : 0; foeStep(f, Math.sin(f.yaw) * go, -Math.cos(f.yaw) * go, dt);
    if (f.wind <= 0) { f.wind = 0; foeStrike(f); if (f.stag <= 0) { f.R = K.R * (f.combo > 0 ? 0.42 : 1); f.rec = f.R; } } return;
  }
  if (f.rec > 0) {
    f.rec -= dt; foeStep(f, 0, 0, dt); if (f.rec > 0) return; f.rec = 0; if (f.combo > 0 && d < reach + 1.4) { f.combo--; foeWind(f, 0.66); return; }
    f.combo = 0; f.tok = 0; f.cd = rnd2(K.cd) * (FG.war > 1 ? 1.25 : 0.8); return;
  }
  if (!f.vis && Math.hypot(L[0] - f.x, L[2] - f.z) > 0.9) { f.tok = 0; const r = foeGo(f, L[0], L[1], L[2], K.sp[2], dt, 0.8); if (r) f.lost += dt * 1.5; if (f.noway) f.lost += dt * 2; return; }
  if (f.tok) {
    f.tokT += dt; if (f.tokT > 5) { f.tok = 0; f.cd = 0.8; }
    if (d > reach * 0.92 || Math.abs(f.dh) > 1.3) { const r = foeGo(f, P.x, P.y, P.z, d > 5 ? K.sp[2] : K.sp[1] * 1.2, dt, reach * 0.85, d < 6 ? a : undefined); if (r === 'part' || f.noway) { f.tok = 0; f.cd = 1.2; } }
    else { const off = foeTurn(f, a, dt); foeStep(f, 0, 0, dt); if (off < 0.42 && f.cd <= 0) { f.combo = f.k === 'c' && Math.random() < 0.5 ? 1 : 0; foeWind(f); } }
    return;
  }
  const want = f.ring + (f.mach ? 0.8 : 0); foeTurn(f, a, dt);
  if (d > want + 1.3) foeGo(f, P.x, P.y, P.z, d > 7 ? K.sp[2] : K.sp[1], dt, want, d < 8 ? a : undefined);
  else {                                                     // まわりを回りながら、間合いをはかる
    const s = f.side * (f.up > 0 ? 0.4 : 1.05), rr = clamp((d - want) * 1.4, -1.5, 1.1), sx = Math.sin(a), cz = -Math.cos(a), vx = sx * rr - cz * s, vz = cz * rr + sx * s, m = foeStep(f, vx, vz, dt); f.way = null; f.wt = 0;
    if (m < Math.hypot(vx, vz) * dt * 0.3) { f.stuck += dt; if (f.stuck > 0.35) { f.side *= -1; f.stuck = 0; } } else f.stuck = 0; if (Math.random() < dt * 0.16) f.side *= -1;
  }
}
// 打ちおろした瞬間
function foeStrike(f) {
  if (DUO.link) return; const K = f.K, a = Math.abs(angD(angTo(f, P.x, P.z), f.yaw)); let hit;
  if (f.mach) { const s = 1.45, hx = f.x + Math.sin(f.yaw) * s, hz = f.z - Math.cos(f.yaw) * s; hit = Math.hypot(P.x - hx, P.z - hz) < 1.75 && Math.abs(P.y - f.y) < 1.1; fxSmash(hx, f.y, hz, 1); sfx('smash', hx, f.y, hz); if (isAct()) camKick(clamp(1.2 - f.d * 0.12, 0, 1) * 0.6); noise(hx, f.y, hz, 10, 'hit'); }
  else { hit = f.d < K.reach + 0.42 && a < 0.72 && Math.abs(f.dh) < 1.5; sfx('fswing', f.x, foeEye(f), f.z); fxFoeSlash(f); }
  if (!hit || PL.hid || !(seeLine(f.x, f.y + 1.2, f.z, P.x, P.y + 1.1, P.z) || foeLos(f))) return;
  const r = playerHit(K.dmg * FG.k, f, f.mach ? 'heavy' : 'spear'); if (r === 'parry') foeParried(f); else if (r === 'guard') { f.kx -= Math.sin(f.yaw) * 1.5; f.kz += Math.cos(f.yaw) * 1.5; }
}
function foeParried(f) { f.stag = f.open = f.K.par * (2 - FG.k * 1.0 > 1 ? 1.1 : 1); f.wind = f.rec = 0; f.combo = 0; f.tok = 0; f.cd = 0.8; f.fl = 0.6; f.kx -= Math.sin(f.yaw) * 2.2; f.kz += Math.cos(f.yaw) * 2.2; }
// 敵に当てる。o = { kind: men/do/kote/tsuki/heavy/issen/arrow/orb/flask, head, core, x, y, z }。返り値 = 'block'・'hit'・'ippon'・'kill'・''
function foeHit(f, dmg, o) {
  if (!foeAlive(f) || f.st === 'born' || f.inv) return ''; o = o || {}; const melee = o.kind !== 'arrow' && o.kind !== 'orb' && o.kind !== 'flask', back = Math.abs(angD(angTo(f, P.x, P.z), f.yaw)) > 1.75, nap = f.st === 'nap' || f.st === 'held', un = f.st !== 'fight' && f.st !== 'wake' && f.stag <= 0, hx = o.x === undefined ? f.x : o.x, hy = o.y === undefined ? foeUp(f, 0.62) : o.y, hz = o.z === undefined ? f.z : o.z;
  let k = 1, ip = false; if (f.k === 'b') return bossHit(f, dmg, o, hx, hy, hz); if (f.k === 's') return snipeHit(f, dmg, o, hx, hy, hz); if (f.k === 'w') return kusaHit(f, o, hx, hy, hz);
  if ((o.sure && f.stag <= 0) || (un && f.k !== 'l' && (nap || (melee ? back || f.daze > 0 : (o.head || o.core) && f.see < 0.5)))) { ip = true; dmg = f.k === 'h' ? 999 : f.k === 'c' ? 90 : 130; }
  else {
    if (f.open > 0) k *= f.mach ? 2.2 : 2.5;
    else if (melee && f.k === 'c' && f.st === 'fight' && !back && f.wind <= 0 && f.rec <= 0 && f.stag <= 0 && o.kind !== 'heavy' && o.kind !== 'issen' && Math.random() < 0.42) { f.up = 0.5; f.cd = Math.min(f.cd, 0.25); fxSpark(hx, hy, hz, 10, [200, 170, 255]); sfx('clang', hx, hy, hz); return 'block'; }
    else if (melee && f.k === 'h' && f.st === 'fight' && !back && f.hn >= 2 && FG.t - f.hT < 1.4 && f.wind <= 0 && f.rec <= 0 && f.daze <= 0 && o.kind !== 'heavy' && o.kind !== 'issen' && o.kind !== 'kote' && Math.random() < 0.38) { f.hn = 0; f.stag = 0; f.up = 0.55; f.cd = 0; f.tok = 1; f.tokT = 0; f.kx -= Math.sin(angTo(f, P.x, P.z)) * 3.4; f.kz += Math.cos(angTo(f, P.x, P.z)) * 3.4; fxSpark(hx, hy, hz, 10, [200, 170, 255]); sfx('clang', hx, hy, hz); return 'block'; }      // 同じ調子で打ちつづけると、受けられて、打ち返される
    if (f.mach) { if (melee && !back && f.open <= 0) k *= o.kind === 'heavy' || o.kind === 'issen' ? 0.8 : 0.45; if (!melee) k *= o.core ? 1.7 : o.kind === 'arrow' ? 0.35 : 1; } else if (o.head) k *= 2.1;
  }
  if (!isAct()) f.ag = 4; else if (f.ag > 0) f.ag -= 1.2; f.hn = (FG.t - (f.hT || -9) < 1.4 ? f.hn || 0 : 0) + (o.n !== undefined && f.hs === o.n ? 0 : 1); f.hs = o.n; f.hT = FG.t; f.hp -= dmg * k; f.fl = 1; f.lk = [P.x, P.y, P.z]; const pw = (o.kind === 'heavy' || o.kind === 'issen' ? 5 : 2.6) / (f.mach ? 2.6 : f.k === 'c' ? 1.5 : 1), a = angTo(f, P.x, P.z); f.kx -= Math.sin(a) * pw; f.kz += Math.cos(a) * pw; fxHit(hx, hy, hz, dmg * k, ip || k > 1.6, f);
  if (f.hp <= 0) { if (AL.on && melee && !nap) noise(f.x, f.y, f.z, ip ? (CLB.kendo ? 0 : 5) : 8, 'hit'); alWitness(f, o); foeDie(f, o, ip); return ip ? 'ippon' : 'kill'; }
  if (ip) { f.stag = f.open = f.mach ? 1.9 : 1.5; f.wind = f.rec = 0; f.tok = 0; FG.ippon++; foeAlert(f); return 'ippon'; }
  if (f.k === 'h') { if (o.kind === 'heavy' || o.kind === 'issen' || o.last || o.head) { f.stag = Math.max(f.stag, 0.75); f.wind = 0; f.tok = 0; } else if (f.wind <= 0 || o.kind === 'kote') { f.stag = Math.max(f.stag, 0.30); f.wind = 0; } }
  else if (f.k === 'c') { f.poise = (f.poise || 0) + dmg * k; if (f.poise > 62 || o.kind === 'heavy' || o.kind === 'issen' || o.kind === 'kote') { f.poise = 0; f.stag = Math.max(f.stag, 0.6); f.wind = 0; f.tok = 0; f.combo = 0; } }
  else if (f.mach) { f.poise = (f.poise || 0) + dmg * k; if (f.poise > 95) { f.poise = 0; f.stag = f.open = 1.7; f.wind = 0; f.tok = 0; sfx('mbreak', f.x, foeEye(f), f.z); } }
  if (f.st !== 'fight') { if (nap) f.st = 'post'; foeAlert(f); } return 'hit';
}
function foeDie(f, o, ip) {
  if (f.K.cam) { fxDrop(f); kanBreak(f); return; }
  f.st = 'dead'; f.t = 0; f.wind = f.rec = f.stag = f.open = 0; f.tok = 0; f.hp = 0; f.mk = 0; FG.kills++; if (ip) FG.ippon++; sfx(f.mach ? 'mdie' : 'fdie', f.x, foeEye(f), f.z); fxDrop(f); if (typeof storyEvt === 'function') storyEvt('kill', f);
}

// ---------- 影の提灯（浮かぶ、ひとつ目の提灯） ----------
function lanternTick(f, dt) {
  f.hv = f.hv || f.y; f.ph = (f.ph || f.id * 1.7) + dt; const a = angTo(f, P.x, P.z); let ty = f.hv + Math.sin(f.ph * 1.3) * 0.16;
  if (f.st !== 'fight') {
    if (f.see >= 1) { foeAlert(f); return; } if (f.path) { const q = f.path[f.pi % f.path.length], dx = q[0] - f.x, dz = q[1] - f.z, d = Math.hypot(dx, dz); if (d < 0.4) { f.pi++; } else if (f.see < 0.25) { foeTurn(f, Math.atan2(dx, -dz), dt, 2.2); f.x += dx / d * f.K.sp[0] * dt; f.z += dz / d * f.K.sp[0] * dt; } } else if (f.see < 0.25) f.yaw += Math.sin(f.ph * 0.5) * dt * 0.5; if (f.see > 0.25) foeTurn(f, a, dt, 2.5); f.y += (ty - f.y) * Math.min(1, dt * 2); return;
  }
  foeTurn(f, a, dt); if (!f.lock && f.lost > 7) { f.st = f.path ? 'patrol' : 'post'; f.see = 0; f.t = 0; return; }
  if (f.stag > 0) { f.stag -= dt; return; } ty = Math.max(P.y + 2.15, Math.min(P.y + 2.6, f.hv + 0.4)) + Math.sin(f.ph * 1.7) * 0.18; f.y += (ty - f.y) * Math.min(1, dt * 1.5);
  if (f.wind > 0) { f.wind -= dt; if (f.wind <= 0) { f.wind = 0; f.rec = f.R = 0.5; f.cd = rnd2(f.K.cd); orbShoot(f); } return; } if (f.rec > 0) f.rec -= dt;
  const w = 6.5, rr = clamp((f.d - w) * 0.6, -1.8, 1.8), s = f.side * 0.9, sx = Math.sin(a), cz = -Math.cos(a), nx = f.x + (sx * rr - cz * s) * dt, nz = f.z + (cz * rr + sx * s) * dt; if (rayHit(f.x, f.y, f.z, f.x + (nx - f.x) * 30, f.y, f.z + (nz - f.z) * 30, 1) >= 0.999) { f.x = nx; f.z = nz; } else f.side *= -1;
  if (f.cd <= 0 && f.vis && f.d < f.K.reach && ORBS.length < 4) { f.W = f.K.W * FG.slow; f.wind = f.W; sfx('lwind', f.x, f.y, f.z); }
}
// 光の玉（ゆっくり飛ぶ。受けで打ち返せる）
const ORBS = [];
function orbShoot(f, sp, dmg) { const ty = P.eyeY - 0.35, dx = P.x - f.x, dy = ty - f.y, dz = P.z - f.z, l = Math.hypot(dx, dy, dz) || 1, v = sp || 7.2; ORBS.push({ x: f.x + dx / l * 0.5, y: f.y + dy / l * 0.5, z: f.z + dz / l * 0.5, vx: dx / l * v, vy: dy / l * v, vz: dz / l * v, t: 0, f, mine: 0, dmg: dmg || f.K.dmg }); sfx('orb', f.x, f.y, f.z); }
function orbTick(dt) {
  for (let i = ORBS.length - 1; i >= 0; i--) {
    const o = ORBS[i]; if (!o) continue;                     // はね返した玉が決め手になると、まわりの玉もまとめて消える
    o.t += dt; if (!o.mine && o.t < 1.4) { const dx = P.x - o.x, dy = P.eyeY - 0.35 - o.y, dz = P.z - o.z, l = Math.hypot(dx, dy, dz) || 1, v = Math.hypot(o.vx, o.vy, o.vz), k = Math.min(1, dt * 0.9); o.vx += (dx / l * v - o.vx) * k; o.vy += (dy / l * v - o.vy) * k; o.vz += (dz / l * v - o.vz) * k; }
    const nx = o.x + o.vx * dt, ny = o.y + o.vy * dt, nz = o.z + o.vz * dt; let end = o.t > 6;
    if (rayHit(o.x, o.y, o.z, nx, ny, nz, 1) < 0.999) end = true; o.x = nx; o.y = ny; o.z = nz;
    if (!end && !o.mine && Math.hypot(P.x - o.x, P.z - o.z) < 0.55 && o.y > P.y && o.y < P.eyeY + 0.35 && !PL.hid) {
      const r = playerHit(o.dmg * FG.k, o, 'orb'); if (r === 'parry' && o.f && foeAlive(o.f)) { const g = o.f, dx = g.x - o.x, dy = (g.k === 'l' ? g.y : foeUp(g, 0.62)) - o.y, dz = g.z - o.z, l = Math.hypot(dx, dy, dz) || 1; o.mine = 1; o.t = 0; o.vx = dx / l * 17; o.vy = dy / l * 17; o.vz = dz / l * 17; } else if (r !== 'dodge') end = true;
    }
    if (!end && o.mine) for (const g of FOES) if (foeAlive(g) && Math.hypot(g.x - o.x, g.z - o.z) < g.K.rad + 0.35 && o.y > g.y - 0.5 && o.y < g.y + g.K.ht + 0.3) { foeHit(g, 60, { kind: 'orb', x: o.x, y: o.y, z: o.z }); end = true; break; }
    if (end) { fxSpark(o.x, o.y, o.z, 12, o.mine ? [255, 230, 150] : [190, 130, 255]); sfx('orbhit', o.x, o.y, o.z); if (ORBS[i] === o) ORBS.splice(i, 1); }
  }
}

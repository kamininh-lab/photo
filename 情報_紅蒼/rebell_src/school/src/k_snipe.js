'use strict';
// ============================================================
//  k_snipe.js : 遠見の兵（とおみのへい）… 光の遠眼鏡で、遠くから光の矢を放つ、帝国の兵。一騎打ちの相手
//    f.sn = hide かくれる → peek 立つ・きらり → aim 光のすじが追ってくる → lock すじが白く光る（もう動かない）→ rec 放ったあとのすき → duck → move つぎの所へ走る
//    look = 鏑矢の音のほうを見る。かくれれば（低いかべ・室外機のうしろで、しゃがむ）、ねらいは止まる
//    こちらは、立っているあいだと、走っているあいだに射る。3 回当てると倒れる（頭は 2 回ぶん。相棒の矢は 1 回ぶん）
//    剣で、ちょうどよく受ければ、光の矢を はね返せる。のぞき中の「入れかわる」で、相棒が おとりになる
//    snipeAdd(場所のならび [[x,y,z,向き°,名]…], { hits, lo:[[はじめに使う番号],[1 回当たったら],[2 回…]], wait })
// ============================================================
const SNP = { S: [], bt: 0, bcd: 0, ex: 0, sayN: 0, hitP: 0, k: 0 };        // S = 飛んでいる光の矢、bt = おとりの残り、bcd = つぎに頼めるまで
FK.s = { name: '遠見の兵', hp: 100, sp: [1.25, 3.2, 4.3], W: 0.5, R: 0.8, dmg: 24, reach: 160, see: 170, rad: 0.42, ht: 1.95, par: 1.2, turn: 4.2, cd: [1, 2], own: (f, dt) => snipeTick(f, dt) };
MD_TINT.s = [0.20, 0.33, 0.47, 0.42];
const SNC = [255, 92, 128], SNK = [214, 240, 255];
MD_BUILD.toomi = b => {                                      // 光の遠眼鏡：立てた槍の、目の高さに付けた、大きなレンズ
  const R = 0.150, L = []; for (let i = 0; i <= 28; i++) { const a = i / 28 * 6.28318; L.push([Math.cos(a) * R, Math.sin(a) * R, 0]); } b.tube(L, [0.016], 7, '#d8b45a'); b.at(mX(Math.PI / 2), q => { q.lathe([[0.004, 0.001], [0.004, 0.138]], 22, '#ffffff', 1); q.lathe([[-0.004, 0.138], [-0.004, 0.001]], 22, '#ffffff', 1); });
  for (let i = 0; i < 8; i++) { const a = i * 0.7854, c = Math.cos(a), s = Math.sin(a); b.tube([[c * R, s * R, 0], [c * (R + 0.034), s * (R + 0.034), 0]], [0.012, 0.004], 5, '#b08a34'); } b.tube([[-0.150, 0, 0], [-0.185, -0.03, -0.06], [-0.200, -0.06, -0.12]], [0.013, 0.013, 0.013], 6, '#9a7430'); b.lathe([[-0.12, 0.022], [-0.12, 0.034], [0, 0.034], [0, 0.022]], 10, '#d8b45a', 0, { x: -0.200, z: -0.120 });
};
MD_BUILD.maewa = b => { const L = []; for (let i = 0; i <= 22; i++) { const a = i / 22 * 6.28318; L.push([Math.sin(a) * 0.082, 1.955 + Math.cos(a) * 0.082, 0.150]); } b.tube(L, [0.013], 6, '#e0c060'); b.tube([[0, 1.873, 0.150], [0, 2.037, 0.150]], [0.007, 0.007], 5, '#e0c060'); b.at(mM(mT(0, 1.955, 0.152), mM(mZ(0.7854), mS(1, 1, 0.3))), q => q.box(-0.020, -0.020, -0.02, 0.020, 0.020, 0.02, '#ffffff', 1)); };
const DECO_S = [{ bone: 'head', mesh: 'maewa', tint: [0, 0, 0, 0], glow: 2.4, gc: () => [170, 225, 255] }, { bone: 'spear', mesh: 'toomi', tint: [0, 0, 0, 0], glow: 1.9, m: () => SNP.M || (SNP.M = mT(-0.258, 1.665, 0.114)), gc: f => f.gl > 0 || f.sn === 'lock' ? [255, 252, 230] : f.sn === 'aim' ? SNC : [120, 195, 255] }];

function snipeAdd(L, o) {
  o = o || {}; const i = o.i || 0, q = L[i], f = spawnFoe('s', q[0], q[1], q[2], q[3] * D2R, Object.assign({ tag: 'snipe', deco: DECO_S }, o.f || {})), e = (ST.story && ST.story.ease) || 0; f.nest = L; f.ni = i; f.lo = o.lo || null; f.hits = f.hitM = Math.max(1, (o.hits || 3) - (e >= 2 ? 1 : 0)); f.deaf = f.noNap = 1; f.low = 1; f.sn = 'hide'; f.sT = o.wait === undefined ? 3 : o.wait; f.shotN = 0; f.a = [P.x, P.y + 1.2, P.z]; return f;
}
const snipers = () => FOES.filter(f => f.k === 's' && foeAlive(f));
function snipeClear() { SNP.S.length = 0; SNP.bt = SNP.bcd = 0; SNP.k = 0; }
const snLens = f => { const s = Math.sin(f.yaw), c = Math.cos(f.yaw); return [f.x + c * 0.15 + s * 0.29, f.y + 1.665 + (f.dy || 0), f.z + s * 0.15 - c * 0.29]; };
const snGo = (f, s, t) => { f.sn = s; f.sT = t; f.s0 = 1; };

// ---------- 1 コマ（k_foe.js の foeOne から。P・PL は、ねらわれている方の物） ----------
function snipeTick(f, dt) {
  f.st = 'aim'; f.see = 0; f.d = Math.hypot(P.x - f.x, P.z - f.z); f.dh = P.y - f.y; if (f.bait > 0) f.bait -= dt; if (f.iv > 0) f.iv -= dt; if (f.gl > 0) f.gl -= dt; f.sT -= dt; const s = f.sn, bend = s === 'hide' || s === 'duck' ? 1 : 0; f.low += clamp(bend - f.low, -dt * 3.4, dt * 4.2); f.dy = -0.68 * f.low;
  if (f.stag > 0) { f.stag -= dt; f.up = 0; foeStep(f, 0, 0, dt); if (f.stag <= 0) snGo(f, 'duck', 0.5); return; }
  if ((ST.cine || PL.dead) && s !== 'move') { if (s !== 'hide') snGo(f, 'hide', 2); f.sT = Math.max(f.sT, 1.4); f.up = 0; foeStep(f, 0, 0, dt); return; }
  SN_ACT[s](f, dt, f.nest[f.ni]);
}
const SN_ACT = {
  hide(f, dt, q) { f.up = 0; foeTurn(f, q[3] * D2R, dt, 3); foeStep(f, 0, 0, dt); if (f.sT > 0) return; if (f.go !== undefined) { snGo(f, 'move', 9); f.way = null; f.wt = 0; return; } snGo(f, 'peek', 0.62 * FG.slow); },
  peek(f, dt) {
    foeTurn(f, angTo(f, P.x, P.z), dt); foeStep(f, 0, 0, dt); if (f.s0 && f.low < 0.35) { f.s0 = 0; f.gl = 0.95; const c = snLens(f); sfx('kira', f.x, c[1], f.z); snipeCall(f); storyEvt('kira', f); } if (f.sT <= 0) { snGo(f, 'aim', 9); f.aT = 0; f.hidT = 0; f.losT = 0; const a = angTo(f, P.x, P.z), s = Math.random() < 0.5 ? -1 : 1; f.a = [P.x + Math.cos(a) * 2.2 * s, P.y + 0.2, P.z + Math.sin(a) * 2.2 * s]; }
  },
  aim(f, dt) {
    if ((f.losT -= dt) <= 0) { f.losT = 0.08; f.vis = foeLos(f); } const T = (f.bait > 0 ? 2.5 : f.shotN ? 1.75 : 2.5) * FG.slow, ty = f.vis ? P.eyeY - 0.06 : f.a[1]; if (f.vis) { const k = 1 - Math.exp(-dt * (2.0 + 2.4 * f.aT / T)); f.a[0] += (P.x - f.a[0]) * k; f.a[1] += (ty - f.a[1]) * k; f.a[2] += (P.z - f.a[2]) * k; f.aT += dt; f.hidT = 0; } else { f.hidT += dt; f.aT = Math.max(0, f.aT - dt * 0.5); }
    foeTurn(f, angTo(f, f.a[0], f.a[2]), dt); foeStep(f, 0, 0, dt); if (f.s0) { f.s0 = 0; f.bz = 0; } if ((f.bz -= dt) <= 0 && f.vis) { f.bz = 0.42 - 0.28 * clamp(f.aT / T, 0, 1); if (f.tg === ACT) sfx('beam', f.x + (P.x - f.x) * 0.9, P.y + 1, f.z + (P.z - f.z) * 0.9); }
    f.ak = clamp(f.aT / T, 0, 1); if (f.aT >= T) { snGo(f, 'lock', 0.34 * FG.slow); f.gl = 0.3; } else if (f.hidT > 1.5) { snGo(f, 'duck', 0.4); f.go = undefined; if (Math.random() < 0.5) snipeNext(f); }
  },
  lock(f, dt) { foeStep(f, 0, 0, dt); if (f.sT <= 0) { snipeFire(f); snGo(f, 'rec', 1.05 * FG.slow); f.fl = 0.5; f.shotN++; } },
  rec(f, dt) { foeStep(f, 0, 0, dt); if (f.sT <= 0 && (f.sT < -0.5 || !SNP.S.some(o => o.f === f))) { snGo(f, 'duck', 0.45); if (Math.random() < 0.72) snipeNext(f); } },
  duck(f, dt) { f.up = 0; foeStep(f, 0, 0, dt); if (f.sT <= 0) snGo(f, 'hide', (f.go !== undefined ? 0.5 : 1.5) + Math.random() * 1.5); },
  move(f, dt) { f.up = 0; const q = f.nest[f.go]; if (foeGo(f, q[0], q[1], q[2], f.K.sp[2], dt, 0.35) || f.sT <= 0) { if (f.sT <= 0) { f.x = q[0]; f.z = q[2]; f.y = q[1]; } f.ni = f.go; f.go = undefined; snGo(f, 'hide', 1.3 + Math.random() * 1.6); } },
  look(f, dt) { f.up = 0; if (f.lk) foeTurn(f, angTo(f, f.lk[0], f.lk[2]), dt, 4); foeStep(f, 0, 0, dt); if (f.sT <= 0) snGo(f, 'duck', 0.5); },
};
// つぎに走る所をえらぶ（当てられるほど、奥へ）
function snipeNext(f) { const n = f.hitM - f.hits, L = (f.lo ? f.lo[Math.min(n, f.lo.length - 1)] : f.nest.map((_, i) => i)).filter(i => i !== f.ni); f.go = L.length ? L[Math.floor(Math.random() * L.length)] : undefined; }
// 相棒が、場所を言う
function snipeCall(f) { const q = f.nest[f.ni], m = mateH(), i = m.on && !m.PL.dead ? m.i : 2; if (f.bait > 0 || !q[4]) return; const s = q[4] + ['！', '', 'だ！'][i]; LENS.say = i === 0 ? '光った！　' + s : i === 1 ? '見えた。' + s + 'ね' : s; LENS.sayW = i; LENS.sayT = 3.4; }

// ---------- 光の矢 ----------
function snipeFire(f) {
  const c = snLens(f), d = v3n(f.a[0] - c[0], f.a[1] - c[1], f.a[2] - c[2]), v = 78; SNP.S.push({ x: c[0], y: c[1], z: c[2], vx: d[0] * v, vy: d[1] * v, vz: d[2] * v, t: 0, f, mine: 0, tg: f.tg }); sfx('snipe', f.x + (P.x - f.x) * 0.6, c[1], f.z + (P.z - f.z) * 0.6); fxSpark(c[0], c[1], c[2], 16, SNC, 6); fxLight(c[0], c[1], c[2], 9, [3, 1, 1.4], 0.25); if (f.bait > 0) { f.bait = 0; SNP.bt = 0; } storyEvt('snshot', f);
}
function snipeShots(dt) {
  for (let i = SNP.S.length - 1; i >= 0; i--) {
    const o = SNP.S[i]; o.t += dt; const n = Math.max(1, Math.ceil(Math.hypot(o.vx, o.vy, o.vz) * dt / 0.24)); let end = o.t > 2.2;
    for (let k = 0; k < n && !end; k++) {
      const nx = o.x + o.vx * dt / n, ny = o.y + o.vy * dt / n, nz = o.z + o.vz * dt / n, h = rayHit(o.x, o.y, o.z, nx, ny, nz, 1); if (h < 0.999 || ny < terrainY(nx, nz)) { fxSpark(o.x, o.y, o.z, 18, SNC, 5); fxAdd({ x: o.x, y: o.y, z: o.z, k: 4, s: 0.3, s1: 1.1, l: 0.2, c: [255, 214, 224], a: 1 }); sfx('clang', o.x, o.y, o.z); if (!o.mine) noise(o.x, o.y, o.z, 8, 'hit'); end = true; break; } o.x = nx; o.y = ny; o.z = nz;
      if (!o.mine) { if (!o.miss && Math.hypot(P.x - nx, P.z - nz) < 0.38 && ny > P.y && ny < P.eyeY + 0.22 && !PL.hid) { const r = playerHit(o.f.K.dmg * FG.k, { x: o.f.x, z: o.f.z }, 'orb'); if (r === 'parry') { const q = o.f, l = Math.hypot(q.x - nx, q.y + 1.3 - ny, q.z - nz) || 1; o.mine = 1; o.t = 0; o.vx = (q.x - nx) / l * 92; o.vy = (q.y + 1.3 - ny) / l * 92; o.vz = (q.z - nz) / l * 92; storyEvt('snback', o.f); } else if (r === 'dodge') o.miss = 1; else { SNP.hitP++; end = true; } } }
      else if (foeAlive(o.f) && Math.hypot(o.f.x - nx, o.f.z - nz) < 0.6) { snipeHit(o.f, 1, { kind: 'orb' }, nx, ny, nz); end = true; }
    }
    if (end) SNP.S.splice(i, 1); else { const l = Math.hypot(o.vx, o.vy, o.vz) || 1, c = o.mine ? [255, 236, 160] : SNC; for (let j = 0; j < 5; j++) fxAdd({ x: o.x - o.vx / l * j * 0.36, y: o.y - o.vy / l * j * 0.36, z: o.z - o.vz / l * j * 0.36, k: 0, s: 0.17 - j * 0.02, s1: 0.02, l: 0.30, c, a: 0.8 }); RD.PL.push({ x: o.x, y: o.y, z: o.z, r: 5, c: o.mine ? [2, 1.8, 1] : [2.4, 0.8, 1.2] }); }
  }
}
// 当てた（k_foe.js の foeHit から）。返り値は foeHit と同じ
function snipeHit(f, dmg, o, x, y, z) {
  if (f.low > 0.5 || f.iv > 0) return ''; const far = o.kind === 'arrow' || o.kind === 'orb', n = !far ? 3 : o.head && !(o.hom) ? 2 : 1; f.hits = f.hits > 1 ? Math.max(1, f.hits - n) : 0; f.fl = 1; f.iv = 0.9; f.gl = 0; f.rec = 0; fxHit(x, y, z, 40 * n, n > 1, f); fxSpark(x, y, z, 22, [255, 240, 190], 6); sfx('hit2', x, y, z);
  if (f.hits <= 0) { f.dy = 0; f.low = 0; f.hp = 0; hudShout(Math.round(Math.hypot(f.x - P.x, f.z - P.z)) + ' m　決着！', 2); storyEvt('snout', f); foeDie(f, o, true); return 'ippon'; }
  f.hp = f.hpM * f.hits / f.hitM; f.stag = 0.65; f.up = 0; f.sn = 'duck'; f.sT = 0.5; hudShout('当たった！　あと ' + f.hits, 1); snipeNext(f); storyEvt('snhit', f); return 'hit';
}
// 鏑矢の音がすると、思わず立って見る（k_foe.js の noise から）
function snipeLure(x, y, z, r) { for (const f of snipers()) if ((f.sn === 'hide' || f.sn === 'duck') && Math.hypot(f.x - x, f.z - z) < r * 0.6 && Math.abs(f.y - y) < 4) { f.lk = [x, y, z]; f.go = undefined; snGo(f, 'look', 2.6); f.mk = 1.0; sfx('huh', f.x, f.y + 1.6, f.z); hudShout('顔を、出した！', 1); storyEvt('lure', f); } }
// 相棒に、おとりをたのむ（のぞき中の「入れかわる」。k_lens.js の lensMate から）。たのめたら true
function snipeBait() {
  const L = snipers(); if (!L.length) return false; const m = lensPal(); if (!m) { sfx('no'); return true; } if (SNP.bcd > 0 || SNP.bt > 0) { sfx('no'); LENS.say = m.i ? 'まって。いま出たら、当たっちゃう' : 'ちょ、ちょっと まって！'; LENS.sayW = m.i; LENS.sayT = 2; return true; }
  const f = L[0]; if (f.sn === 'move' || f.stag > 0) { sfx('no'); return true; } SNP.bt = 5.2; SNP.bcd = 13; f.bait = 5.2; f.go = undefined; if (f.sn === 'aim' || f.sn === 'lock') { snGo(f, 'aim', 9); f.aT = 0; f.hidT = 0; } else if (f.sn !== 'peek') snGo(f, 'hide', 0.7); sfx('spot'); LENS.say = m.i ? 'まかせて。……こっちだよ' : 'まかせて！　こっちだよーっ！'; LENS.sayW = m.i; LENS.sayT = 3; withHero(m, () => { if (P.grounded) { hGo('act', 'gem', { from: 0.15, fade: 0.16, rate: 0.75 }); m.lock = 2.2; } }); storyEvt('bait'); return true;
}

// ---------- 時間で進む（tickGame から）・絵・画面の字 ----------
function snipeRun(dt) { if (SNP.S.length) snipeShots(dt); if (SNP.bt > 0) SNP.bt -= dt; if (SNP.bcd > 0) SNP.bcd -= dt; }
// カメラのほうを向いた、細い光の帯
function snRibbon(a, b, w0, w1, c, al, e, add) { const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [(a[0] + b[0]) / 2 - e[0], (a[1] + b[1]) / 2 - e[1], (a[2] + b[2]) / 2 - e[2]]; let n = v3x(d, v); const l = Math.hypot(n[0], n[1], n[2]); if (l < 1e-4) return; n = [n[0] / l, n[1] / l, n[2] / l]; fxQuad([[a[0] - n[0] * w0, a[1] - n[1] * w0, a[2] - n[2] * w0], [a[0] + n[0] * w0, a[1] + n[1] * w0, a[2] + n[2] * w0], [b[0] + n[0] * w1, b[1] + n[1] * w1, b[2] + n[2] * w1], [b[0] - n[0] * w1, b[1] - n[1] * w1, b[2] - n[2] * w1]], [[-1, 1], [1, 1], [1, 0.8], [-1, 0.8]], c, al, 9, add); }
function snipeDraw(dt) {
  const L = snipers(); if (!L.length) return; const C = camNow(), e = C.eye, px = Math.tan(C.fov / 2) / 360;                  // px = 1 m 先での、画面 1 点ぶんの大きさ
  for (const f of L) {
    const c = snLens(f), d = Math.hypot(c[0] - e[0], c[1] - e[1], c[2] - e[2]); if (f.gl > 0) { const k = Math.sin(Math.min(1, f.gl / 0.95) * Math.PI) * (0.75 + 0.25 * Math.sin(ST.t * 40)); for (const [s, a] of [[30, 1], [12, 1]]) fxAdd({ x: c[0], y: c[1], z: c[2], k: 4, s: s * px * d * (0.4 + k), s1: s * px * d * (0.4 + k), l: 0.03, c: s > 20 ? SNK : [255, 255, 250], a: a * Math.min(1, k + 0.3), rot: ST.t * 0.8 }); }
    if (f.sn !== 'aim' && f.sn !== 'lock') continue; const k = f.sn === 'lock' ? 1 : f.ak || 0, dir = v3n(f.a[0] - c[0], f.a[1] - c[1], f.a[2] - c[2]), R = 150, t = rayHit(c[0], c[1], c[2], c[0] + dir[0] * R, c[1] + dir[1] * R, c[2] + dir[2] * R, 1) * R, b = [c[0] + dir[0] * t, c[1] + dir[1] * t, c[2] + dir[2] * t], de = Math.hypot(b[0] - e[0], b[1] - e[1], b[2] - e[2]), col = f.sn === 'lock' ? [255, 246, 236] : SNC, al = f.sn === 'lock' ? 1 : (f.vis ? 0.35 + 0.5 * k : 0.22) * (0.85 + 0.15 * Math.sin(ST.t * (20 + 40 * k)));
    snRibbon(c, b, Math.max(0.014, 1.9 * px * d), Math.max(0.014, 1.9 * px * de), col, Math.min(1, al * 1.3), e, 0); snRibbon(c, b, Math.max(0.05, 6 * px * d), Math.max(0.05, 6 * px * de), col, al * 0.45, e, 1); const s = (5 + 7 * k) * px; fxAdd({ x: c[0], y: c[1], z: c[2], k: 4, s: s * d * 1.6, s1: s * d * 1.6, l: 0.03, c: col, a: 0.9, rot: 0.4 }); fxAdd({ x: b[0] - dir[0] * 0.03, y: b[1] - dir[1] * 0.03, z: b[2] - dir[2] * 0.03, k: 0, s: Math.max(0.05, 6 * px * de), s1: 0.02, l: 0.05, c: col, a: 0.9 });
  }
}
function snipeHud(g, C, cx, cy, u, now) {
  if (!PL.scope && !ST.cine && LENS.sayT > 0 && LENS.say) { const c = LENS.sayW === 2 ? '#f0b030' : CKA[LENS.sayW], t = (LENS.sayW === 2 ? '四角' : H[LENS.sayW].nm) + '「' + LENS.say + '」'; g.globalAlpha = Math.min(1, LENS.sayT * 2); ovText(g, t, cx, HU.box[1] + HU.box[3] * 0.70, 17 * u + 3, '#fff', F_BRS); const q = g.measureText(t).width; g.fillStyle = c; g.fillRect(cx - q / 2, HU.box[1] + HU.box[3] * 0.70 + 13 * u, q, 2.5); g.globalAlpha = 1; }
  const L = snipers(); if (!L.length || ST.cine || LENS.fly) return; const f = L[0], sc = PL.scope; if (!sc && !((SNP.k = (SNP.k || 0) + 1) % 30 - 1)) { const r = $('obj').getBoundingClientRect(); SNP.oy = r.bottom > 20 ? r.bottom + 20 : 96; } const fx = sc ? cx - 34 * u : HU.box[0] + 18 + 48 * u, y = sc ? 28 * u + 12 : SNP.oy || 140, aim = L.find(q => (q.sn === 'aim' || q.sn === 'lock') && q.tg === ACT), pk = L.find(q => q.sn === 'peek' && q.gl > 0);
  let s = f.K.name; ovText(g, s, fx, y, 15 * u + 3, '#ffe9f0', F_BRS); const w = g.measureText(s).width; for (let i = 0; i < f.hitM; i++) { const x = fx + w / 2 + (16 + i * 19) * u, r = 6.5 * u + 1; g.save(); g.translate(x, y); g.rotate(0.7854); g.fillStyle = 'rgba(20,10,30,.8)'; g.fillRect(-r - 1.5, -r - 1.5, r * 2 + 3, r * 2 + 3); g.fillStyle = i < f.hits ? '#ff6a90' : 'rgba(255,255,255,.18)'; g.fillRect(-r, -r, r * 2, r * 2); g.restore(); }
  if (aim) {
    const lock = aim.sn === 'lock', k = lock ? 1 : aim.ak || 0, a = angTo2(P, aim) - CAM.yaw - Math.PI / 2, R = (PL.scope ? 118 : 104) * u, X = PL.scope ? cx : HU.hx, Y = PL.scope ? cy : HU.hy, c = !aim.vis && !lock ? 'rgba(150,255,190,.9)' : lock ? '#ffffff' : '#ff5a78'; g.lineWidth = 7 * u; g.strokeStyle = 'rgba(10,18,44,.6)'; g.beginPath(); g.arc(X, Y, R, a - 0.42, a + 0.42); g.stroke(); g.strokeStyle = c; g.beginPath(); g.arc(X, Y, R, a - 0.42 * Math.max(0.12, k), a + 0.42 * Math.max(0.12, k)); g.stroke();
    const t = lock ? '来る！' : aim.vis ? 'ねらわれてる！' : 'かくれている'; ovText(g, t, X, Y - R - 22 * u, (aim.vis || lock ? 19 : 15) * u + 3, c.startsWith('rgba') ? '#a8ffc6' : c, F_BRS); if (aim.vis && !CF.calm) { g.globalAlpha = 0.16 + 0.22 * k * (0.6 + 0.4 * Math.sin(now * (14 + 18 * k))); g.strokeStyle = '#ff3a60'; g.lineWidth = 16 * u; g.strokeRect(HU.box[0], HU.box[1], HU.box[2], HU.box[3]); g.globalAlpha = 1; }
  }
}

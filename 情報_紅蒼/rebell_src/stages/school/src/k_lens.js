'use strict';
// ============================================================
//  k_lens.js : 望遠の弓（弓に、写真部の望遠レンズを付けて、遠くをねらう）
//    弓を持って「受ける」を押しているあいだ、のぞく（HS.lens・PL.scope）。引いてはなすと、速い矢。遠いほど落ち、風で流れる
//    目もり 1 つ = 0.0105 rad。落ちる分は 25 m ごとに 1 つ、風 4 m/秒 なら 横へも 25 m ごとに 1 つ
//    息を止める（走るキー）・手すりやしゃがみで ぶれが減る・相棒が 距離と風を読む（LENS.sp）・相棒も同時に射る（LENS.mt）
//    調べる = シャッター：写った敵に、しるしが付く（写真は 生徒手帳へ）
//    矢の種類 SH.am … 0 光の矢・1 眠りの矢・2 鏑矢（かぶらや。鳴りながら飛んで、敵を呼ぶ）
// ============================================================
const LENS = { k: 0, zi: 0, fov: 0.33, f0: 1, e0: null, sw: [0, 0], br: 1, out: 0, hold: 0, rest: 0, st: 0, sp: { f: null, t: 0, on: 0, d: 0, up: 0, sd: 0, los: 0, lt: 0 }, mt: null, mw: 0, mcd: 0, fly: null, fcT: -99, fl: 0, snap: null, say: '', sayT: 0, af: 0, n2: 0, rng: 0, rT: 0 };
const LZM = [3, 6, 12], LMIL = 0.0105, LG = 6.5, LV0 = 62, LV1 = 88;
const lensMax = () => CLB.shashin ? 3 : 2;
const AM_N = ['光の矢', '眠りの矢', '鏑矢'], AM_C = [[255, 232, 150], [150, 170, 255], [150, 255, 200]];
const amN = k => { k = k === undefined ? SH.am : k; return k === 1 ? SH.nemu : k === 2 ? SH.kabu : SH.arr; };
function amUse() { if (SH.am === 1) SH.nemu--; else if (SH.am === 2) SH.kabu--; else SH.arr--; }
function amNext() { if (!SH.hasB) return; for (let i = 1; i < 4; i++) { const k = (SH.am + i) % 3; if (k === 0 || amN(k) > 0) { if (k !== SH.am) { SH.am = k; sfx('amc'); hudShout(AM_N[k], 0); } else sfx('no'); return; } } }

// ---------- 風 ----------
const WIND = { v: 0, a: 0, bv: 0, ba: 0, t: 0, e: 0 };        // v = 強さ（m/秒）、a = 吹いていく向き（北 0・東 +）
function windSet(v, deg) { WIND.bv = v || 0; WIND.ba = (deg || 0) * D2R; WIND.v = WIND.bv; WIND.a = WIND.ba; }
function windTick(dt) {
  const W = WIND; W.t += dt; if (!W.bv) { W.v = 0; return; } W.v = W.bv * (0.80 + 0.24 * Math.sin(W.t * 0.37) + 0.16 * Math.sin(W.t * 0.93 + 1)); W.a = W.ba + 0.20 * Math.sin(W.t * 0.13);
  if (CF.calm || ST.indoor && !PL.scope) return; W.e += dt * (PL.scope ? 9 : 5); while (W.e > 1) { W.e--; const D = PL.scope ? 8 + Math.random() * Math.max(10, LENS.rng) * 0.8 : 3 + Math.random() * 9, b = camBasis(CAM.yaw, CAM.pitch), s = PL.scope ? LENS.fov * D : 5, x = CAM.eye[0] + b.f[0] * D + b.r[0] * rr1(s) - Math.sin(W.a) * s * 0.5, z = CAM.eye[2] + b.f[2] * D + b.r[2] * rr1(s) + Math.cos(W.a) * s * 0.5, y = CAM.eye[1] + b.f[1] * D + rr1(s * 0.6); fxAdd({ x, y, z, vx: Math.sin(W.a) * W.v, vy: -0.15 + rr1(0.2), vz: -Math.cos(W.a) * W.v, k: 7, s: 0.03 + (PL.scope ? LENS.fov * D * 0.010 : 0), s1: 0.02, l: 1.5, c: Math.random() < 0.5 ? [255, 226, 236] : [206, 232, 170], add: 0, a: 0.8, vr: rr1(7), fade: 1 }); }
}
const windAcc = () => { const k = LG * WIND.v / 4; return [Math.sin(WIND.a) * k, -Math.cos(WIND.a) * k]; };

// ---------- のぞく ----------
const lensOk = () => SH.lens && SH.hasB && PL.wep === 2 && isAct() && P.grounded && !PL.box && ST.mode === 'story';
function lensIn() {
  const h = ME, L = LENS; hGo('lens'); PL.scope = 1; L.k = 0; L.st = 0; L.e0 = CAM.eye.slice(); L.f0 = CAM.fov; L.y0 = CAM.yaw; L.p0 = CAM.pitch; L.zi = Math.min(L.zi, lensMax() - 1); L.fov = 1 / LZM[L.zi]; L.sp.f = null; L.sp.t = L.sp.on = 0; L.br = Math.max(L.br, 0.6); L.sw[0] = L.sw[1] = 0; L.rT = 0; L.ln = L.rail = 0; L.lx = undefined; sfx('lens'); h.fight = 3; PL.bow = 0;
  tipOnce('lens', '望遠レンズ', '{atk} をおして引き、はなして射る。遠いほど下へ落ちるから、目もりの分だけ上をねらおう。{hold} で、息を止める', null); storyEvt('scope');
}
function lensOut(quiet) { const L = LENS; if (!PL.scope) return; PL.scope = 0; ME.lift = 0; if (!quiet) { CAM.from = CAM.eye.slice(); CAM.fy = CAM.yaw; CAM.fp = CAM.pitch; CAM.ft = 0.24; } PL.bow = 0; L.mt = null; L.hold = 0; IN.lz = false; if (L.sayT > 0 && L.say === L.sayA) L.sayT = Math.min(L.sayT, 0.3); if (!quiet) sfx('lens2'); }
HS.lens = (h, I, dt) => {
  const L = LENS, m = wMag(I), rd = dt / Math.max(0.2, TS.t > 0 ? TS.k : 1); if (!isAct() || !lensOk()) { lensOut(); hGo('loco'); return; } L.st += rd; if (L.fly) { hVel(0, 0, 14, dt); hLoco(dt); return; }
  if (!I.guard || I.jump || I.dodge) { lensOut(); hGo('loco'); if (I.dodge) hDodge(I); return; }
  // 手すり・窓わくに、ひじをのせる（目の前の、低いかべ）。しゃがんでいるときは、そのふちから 目だけ出す
  if ((L.rT -= dt) <= 0) { L.rT = 0.15; const s = Math.sin(P.yaw), c = -Math.cos(P.yaw), hit = y => rayHit(P.x, P.y + y, P.z, P.x + s * 1.0, P.y + y, P.z + c * 1.0, 1) < 0.999; let top = 0; for (let y = 0.45; y < 1.45; y += 0.05) if (hit(y)) top = y + 0.03; L.rest = top > 0.5 && top < 1.34 && !hit(top + 0.10) ? top : 0; const b = camBasis(CAM.yaw, CAM.pitch), hg = (d, y) => rayHit(P.x, P.y + y, P.z, P.x + s * d, P.y + y, P.z + c * d, 1); L.nr = rayHit(CAM.eye[0], CAM.eye[1], CAM.eye[2], CAM.eye[0] + b.f[0] * 1.3, CAM.eye[1] + b.f[1] * 1.3, CAM.eye[2] + b.f[2] * 1.3, 1) > 0.999 ? 1.05 : 0; { const ey = P.eyeY + 0.04, fr = rayHit(P.x, ey, P.z, P.x + s * 2.4, ey, P.z + c * 2.4, 1) * 2.4, dh = rayHit(P.x, P.y + 0.7, P.z, P.x + s * 1.9, P.y + 0.7, P.z + c * 1.9, 2) * 1.9; L.rail = !L.rest && fr > 0.9 && dh < 1.88 ? 1 : 0; L.ln = L.rest ? clamp(fr - 0.12, 0, 1.15) : L.rail ? clamp(Math.min(dh + 0.55, fr - 0.12), 0, 1.95) : 0; } L.pull = !L.rest && !L.rail && PL.cr > 0.5 && hg(2.6, 0.7) < 0.999 && hg(2.9, 1.44) > 0.999 ? 1 : 0; L.rng = rayHit(CAM.eye[0], CAM.eye[1], CAM.eye[2], CAM.eye[0] + b.f[0] * 160, CAM.eye[1] + b.f[1] * 160, CAM.eye[2] + b.f[2] * 160, 1) * 160; }
  const base = 1.38 - 0.48 * PL.cr, want = L.rest ? Math.max(0, L.rest + 0.10 - base) : 0; h.lift = (h.lift || 0) + (want - (h.lift || 0)) * Math.min(1, dt * 9);
  const S = CF_SP[CF.sp][0] * 0.34; hTurn(P.yaw, 14, dt); { const u = L.pull && m < 0.06 ? 1.9 : 0; hVel(m > 0.06 ? I.wx / m * S : Math.sin(P.yaw) * u, m > 0.06 ? I.wz / m * S : -Math.cos(P.yaw) * u, 12, dt); } hLoco(dt); h.fight = 3;
  // 倍率・矢の種類・相棒・シャッター
  if (IN.take('zin')) { const o = L.zi; L.zi = Math.min(lensMax() - 1, L.zi + 1); if (o !== L.zi) sfx('zoom'); } if (IN.take('zout')) { const o = L.zi; L.zi = Math.max(0, L.zi - 1); if (o !== L.zi) sfx('zoom'); } if (IN.take('zcy')) { L.zi = (L.zi + 1) % lensMax(); sfx('zoom'); } L.fov += (1 / LZM[L.zi] - L.fov) * Math.min(1, rd * 16);
  // 息とぶれ
  const drawT = PL.bow > 0.45, hold = L.out <= 0 && (IN.run || IN.kind === 'touch' && drawT) && L.br > 0, amp = 0.0046 * (1 - 0.40 * PL.cr) * (L.rest || L.rail ? 0.42 : 1) * (hold ? 0.06 : 1) * (L.out > 0 ? 1.9 : 1) * (1 + 1.8 * m); L.hold = hold ? 1 : 0;
  if (hold) { L.br = Math.max(0, L.br - rd / (CLB.suiso ? 7 : 4.4)); slowmo(0.55, 0.06); if (L.br <= 0) { L.out = 2.4; sfx('breath'); } } else { if (L.out > 0) L.out -= rd; L.br = Math.min(1, L.br + rd / 4.5); } L.am = L.am === undefined ? amp : L.am + (amp - L.am) * Math.min(1, rd * 7); const t = ST.t0 = (ST.t0 || 0) + rd; L.sw[0] = L.am * (Math.sin(t * 1.13) + 0.45 * Math.sin(t * 2.41 + 1)); L.sw[1] = L.am * (0.8 * Math.sin(t * 1.57 + 2) + 0.4 * Math.sin(t * 3.1));
  // 引く・射る
  if (I.atk && amN() > 0 && L.st > 0.12) { const o = PL.bow; if (o === 0) sfx('bdraw'); PL.bow = Math.min(1, PL.bow + rd / (CLB.kyudo ? 0.62 : 0.85)); if (o < 1 && PL.bow >= 1) sfx('bfull'); } else if (PL.bow > 0) { if (PL.bow > 0.25) lensShoot(PL.bow); PL.bow = 0; } else if (I.atkP && amN() <= 0) { sfx('no'); if (SH.am) amNext(); }
  lensSpot(h, rd); if (IN.take('swap')) lensMate(); if (IN.take('act')) lensPhoto(); if (IN.q.issen) IN.q.issen = 0;
};
// カメラ（k_cam.js の camTick から）
function lensCam(dt) {
  const L = LENS, F = L.fly; if (F) { const a = F.a, l = Math.hypot(a.vx, a.vy, a.vz) || 1; if (!F.done) { F.p = [a.x, a.y, a.z]; F.d = [a.vx / l, a.vy / l, a.vz / l]; } const R = F.done ? 2.3 + F.done * 0.8 : 1.7, r = [Math.cos(Math.atan2(F.d[0], -F.d[2])), 0, Math.sin(Math.atan2(F.d[0], -F.d[2]))], e = [F.p[0] - F.d[0] * R + r[0] * 0.30, F.p[1] - F.d[1] * R + 0.26, F.p[2] - F.d[2] * R + r[2] * 0.30], q = lookAt(e, [F.p[0] + F.d[0] * 3, F.p[1] + F.d[1] * 3, F.p[2] + F.d[2] * 3]); return { eye: e, yaw: q.yaw, pitch: q.pitch, fov: 0.80 }; }
  L.k = Math.min(1, L.k + dt / Math.max(0.2, TS.t > 0 ? TS.k : 1) / 0.17); const k = hsSm(0, 1, L.k), s = Math.sin(P.yaw), c = -Math.cos(P.yaw), f = rayHit(P.x, P.eyeY + 0.04, P.z, P.x + s * 0.34, P.eyeY + 0.04, P.z + c * 0.34, 1) * 0.34 - 0.08, w = L.ln > 0.22 ? L.ln : Math.max(0, Math.min(0.22, f)); L.lx = L.lx === undefined ? w : L.lx + (w - L.lx) * Math.min(1, dt / Math.max(0.2, TS.t > 0 ? TS.k : 1) * 7); const e = [P.x + s * L.lx, P.eyeY + 0.04, P.z + c * L.lx];
  return { eye: k < 1 ? mix3(L.e0, e, k) : e, yaw: P.yaw + L.sw[0] * k - PL.kick * 0.004, pitch: clamp(P.pitch + L.sw[1] * k + PL.kick * 0.02, -1.5, 1.5), fov: L.f0 + (L.fov - L.f0) * k };
}

// ---------- 射る ----------
function lensShoot(pw) {
  const L = LENS, C = CAM, b = camBasis(C.yaw, C.pitch), v = LV0 + (LV1 - LV0) * pw, e = C.eye, w = windAcc(), am = SH.am, st = Math.min(0.7, rayHit(e[0], e[1], e[2], e[0] + b.f[0] * 0.8, e[1] + b.f[1] * 0.8, e[2] + b.f[2] * 0.8, 1) * 0.8 - 0.05);
  const a = { x: e[0] + b.f[0] * st, y: e[1] + b.f[1] * st, z: e[2] + b.f[2] * st, vx: b.f[0] * v, vy: b.f[1] * v, vz: b.f[2] * v, t: 0, pw, st: 0, c: AM_C[am], am, lens: 1, g: LG, wx: w[0], wz: w[1], life: 4, e: e.slice(), who: ACT }; amUse(); PL.arrT = 0; ME.shot = 0.3; sfx('shoot2'); PL.kick = Math.max(PL.kick, 0.9); ARROWS.push(a); storyEvt('shoot'); if (amN() <= 0 && am) SH.am = 0; const q = lensGuess(a);
  if (L.mt && am === 0) { L.mw = 0.13; } if (q && q.kill && am === 0 && !CF.calm && !q.f.K.cam) { const last = !FOES.some(f => f !== q.f && f !== L.mt && foeAlive(f) && !f.K.fly && f.st !== 'sleep' && f.tag === q.f.tag); if (q.d > (last ? 14 : 34) && (last || ST.t - L.fcT > 11)) { L.fcT = ST.t; L.fly = { a, f: q.f, t: 0, T: q.t, done: 0, d0: q.d }; } }
}
// この矢が、だれに当たりそうか（いまの場所のまま、先に飛ばしてみる）
function lensGuess(a) {
  let x = a.x, y = a.y, z = a.z, vx = a.vx, vy = a.vy, vz = a.vz; const h = 1 / 240; for (let i = 0; i < 720; i++) { vy -= a.g * h; vx += a.wx * h; vz += a.wz * h; const nx = x + vx * h, ny = y + vy * h, nz = z + vz * h, q = arrowFoe(nx, ny, nz); if (q) { const f = q[0], o = q[1], big = o.head || o.core; return { f, o, t: i * h, d: Math.hypot(nx - a.e[0], ny - a.e[1], nz - a.e[2]), kill: f.k === 's' ? f.hits <= 1 : f.k === 'h' ? big || 95 * a.pw >= f.hp : f.k === 'c' ? big && f.hp <= 230 : f.mach ? big && f.hp <= 175 : true }; } if ((i & 1) && rayHit(x, y, z, nx, ny, nz, 1) < 0.999 || ny < terrainY(nx, nz)) return { f: null, t: i * h, d: Math.hypot(nx - a.e[0], ny - a.e[1], nz - a.e[2]) }; x = nx; y = ny; z = nz; } return null;
}
// 矢の先が、敵のどこかに入っているか → [敵, {head|core}]
function arrowFoe(nx, ny, nz) {
  for (const f of FOES) {
    if (!foeAlive(f) || f.st === 'born' || f.low > 0.5 || Math.abs(nx - f.x) > 3 || Math.abs(nz - f.z) > 3) continue; const S = MD.st.get(f), seen = S && S.seen, nap = f.st === 'nap', J = f.jh && seen ? f.jh : [f.x, f.y + 1.76 * f.sc * (f.mach ? 1.34 : 1), f.z], C = f.mach ? (f.jc && seen ? f.jc : [f.x + Math.sin(f.yaw) * 0.2 * f.sc, f.y + 1.63 * f.sc, f.z - Math.cos(f.yaw) * 0.2 * f.sc]) : null; let o = null;
    if (f.K.fly) { if (Math.hypot(nx - f.x, ny - f.y, nz - f.z) < (f.K.hr || 0.46)) o = {}; } else if (nap) { if (Math.hypot(nx - f.x, nz - f.z) < 0.95 && ny > f.y && ny < f.y + 0.5) o = {}; }
    else if (C && Math.hypot(nx - C[0], ny - C[1], nz - C[2]) < 0.30 * f.sc && Math.abs(angD(Math.atan2(nx - f.x, -(nz - f.z)), f.yaw)) < 1.5) o = { core: 1 }; else if (Math.hypot(nx - J[0], ny - J[1], nz - J[2]) < 0.24 * f.sc) o = { head: 1 };
    else if (Math.hypot(nx - f.x, nz - f.z) < f.K.rad * (f.mach ? f.st === 'sleep' ? 0.46 : 0.72 : 0.78) && ny > f.y && ny < f.y + f.K.ht + (f.low ? f.dy : 0)) o = {}; if (o) return [f, o];
  } return null;
}
// 矢が当たった（k_duo.js の arrowTick から）。返り値 = foeHit と同じ
function arrowLand(a, f, o) {
  const d = a.e ? Math.hypot(f.x - a.e[0], f.y + (f.K.fly ? 0 : 1.3 * f.sc) - a.e[1], f.z - a.e[2]) : f.d, L = LENS;
  if (a.am === 1) {                                          // 眠りの矢：頭ならすぐ、体なら少しして眠る
    if (f.mach || f.K.fly || f.k === 'b' || f.noNap || f.lock && f.k === 'c') { sfx('clang', o.x, o.y, o.z); fxSpark(o.x, o.y, o.z, 8, a.c, 3); hudShout('かたい相手には、きかない', 0); return 'block'; } if (f.st === 'nap') return ''; fxSpark(o.x, o.y, o.z, 14, a.c, 2.4); sfx('nhit', f.x, f.y + 1, f.z); if (o.head) { hudShout('おやすみ', 1); napFoe(f); } else { f.slp = Math.max(0.1, f.slp || (f.k === 'c' ? 5 : 3.4)); if (f.st !== 'fight' && f.st !== 'call') { f.st = 'sus'; f.t = 0; f.top = 0.4; f.lk = a.e ? [f.x + Math.sin(f.yaw + 1), f.y, f.z - Math.cos(f.yaw + 1)] : [P.x, P.y, P.z]; f.mk = -1; } } storyEvt('neru', f); return 'hit';
  }
  if (a.am === 2) { const r = foeHit(f, 9, o); noise(o.x, o.y, o.z, 16, 'kabura'); return r; } if (!a.lens) return foeHit(f, 13 + 27 * a.pw, o); o.lens = 1; if ((o.head || o.core) && f.k !== 'b') o.sure = f.stag <= 0; const r = foeHit(f, a.hom ? 999 : 95 * a.pw, o); if (r && r !== 'block' && !a.hom) { L.row = (L.row || 0) + 1; if (L.row >= 10) ttlGet('sharp'); } if (r === 'ippon' || r === 'kill') { L.kn = (L.kn || 0) + 1; const v = ST.story; if (v) { v.snipe = (v.snipe || 0) + 1; v.far = Math.max(v.far || 0, Math.round(d)); } if (!a.hom) hudShout(Math.round(d) + ' m　' + (o.head ? '急所！' : o.core ? '胸の火！' : '命中！'), d > 40 || o.head ? 1 : 0); storyEvt('snipe', { f, d, head: !!o.head }); if (L.k2 && ST.t - L.k2 < 0.7) { L.n2++; hudShout('同時に、二人！', 2); plKi(20); if (ST.story) ST.story.duo = (ST.story.duo || 0) + 1; storyEvt('duo'); L.k2 = 0; } else L.k2 = ST.t; } if (L.fly && L.fly.a === a) { L.fly.done = 0.001; L.fly.hit = r; if (r === 'ippon' || r === 'kill') { L.fl = 0.5; sfx('shut'); phTake(placeName(f.x, f.y, f.z) + '　' + Math.round(d) + ' m'); } } return r;
}
// 時間で進む物（tickGame から。止まった時間でも進む分は rd で）
function lensTick(dt) {
  MD.far = PL.scope || LENS.fly ? 165 : 90; RD.near = PL.scope ? LENS.nr || 0 : 0; const L = LENS, rd = dt / Math.max(0.2, TS.t > 0 ? TS.k : 1); windTick(dt); L.fl = Math.max(0, L.fl - rd * 4.5); if (L.mcd > 0) L.mcd -= rd; if (L.sayT > 0) L.sayT -= rd; if (PL.scope && (ST.cine === 2 || ME.st !== 'lens')) lensOut(true);
  if (L.mw > 0 && (L.mw -= rd) <= 0) { const f = L.mt, m = mateH(); L.mt = null; L.mcd = 5; if (f && foeAlive(f) && SH.arr > 0) { SH.arr--; const e = [m.P.x, m.P.y + 1.25, m.P.z], y = f.K.fly ? f.y : f.y + 1.76 * f.sc, l = Math.hypot(f.x - e[0], y - e[1], f.z - e[2]) || 1; ARROWS.push({ x: e[0] + (f.x - e[0]) / l * 0.6, y: e[1] + 0.1, z: e[2] + (f.z - e[2]) / l * 0.6, vx: (f.x - e[0]) / l * 88, vy: (y - e[1]) / l * 88, vz: (f.z - e[2]) / l * 88, t: 0, pw: 1, st: 0, c: m.c.map(v => Math.min(255, v + 60)), am: 0, lens: 1, g: 0, hom: f, life: 3, e, who: m.i }); sfx('shoot2', e[0], e[1], e[2]); } }
  const F = L.fly; if (F) { F.t += rd; const a = F.a, gone = ARROWS.indexOf(a) < 0 || a.st; if (gone && !F.done) F.done = 0.001; if (F.done) { F.done += rd; slowmo(0.22, 0.08); if (F.done > 0.85) { L.fly = null; if (!PL.scope) camReset(); } } else { const left = Math.hypot(a.x - F.f.x, a.y - F.f.y - 1.4, a.z - F.f.z); slowmo(left < 9 ? 0.16 : 0.30, 0.08); if (F.t > 4) L.fly = null; } if (F.t > 0.25 && (IN.take('atk') || IN.take('act') || IN.take('jump'))) { L.fly = null; TS.t = 0; TS.k = 1; } }
  for (const f of FOES) { if (f.slp > 0 && foeAlive(f) && !foeOut(f)) { f.slp -= dt; if (Math.random() < dt * 6) fxAdd({ x: f.x + rr1(0.2), y: f.y + 1.9, z: f.z + rr1(0.2), vy: 0.4, k: 0, s: 0.05, s1: 0.01, l: 0.8, c: AM_C[1], a: 0.9 }); if (f.slp <= 0) { f.slp = 0; napFoe(f); hudShout('眠った', 0); } } if (f.tgT > 0) f.tgT -= dt; }
  if (TS.t <= 0 && F === null && L.fly) TS.k = 1;
}

// ---------- 相棒の観測（距離・落ちる分・風） ----------
const lensPal = () => { const m = mateH(); return m.on && !m.PL.dead && !DUO.solo && (DUO.mode === 'follow' || DUO.mode === 'post' && Math.hypot(m.P.x - P.x, m.P.z - P.z) < 16 && Math.abs(m.P.y - P.y) < 2) ? m : null; };
const LNUM = v => { const n = Math.round(v * 2) / 2, i = Math.floor(n); return (i ? i + 'つ' : '') + (n - i > 0 ? i ? '半' : '半分' : i ? '' : '0'); };
function lensSpot(h, rd) {
  const L = LENS, S = L.sp, C = CAM, b = camBasis(C.yaw, C.pitch), cone = Math.min(0.055, L.fov * 0.22); let bf = null, ba = cone; for (const f of FOES) { if (!foeAlive(f) || f.st === 'born' || f.low > 0.6 || foeOut(f) && f.st !== 'sleep') continue; const dx = f.x - C.eye[0], dy = f.y + (f.K.fly ? 0 : 1.3 * f.sc) - C.eye[1], dz = f.z - C.eye[2], d = Math.hypot(dx, dy, dz) || 1, c = (dx * b.f[0] + dy * b.f[1] + dz * b.f[2]) / d; if (c < 0.9 || d > 150) continue; const a = Math.acos(Math.min(1, c)) - (f === S.f ? cone * 0.25 : 0); if (a < ba) { ba = a; bf = f; } }
  if (bf !== S.f) { S.f = bf; S.t = S.on = 0; S.lt = 0; } if (!bf) return; if ((S.lt -= rd) <= 0) { S.lt = 0.2; S.los = seeLine(C.eye[0], C.eye[1], C.eye[2], bf.x, bf.y + (bf.K.fly ? 0 : 1.5 * bf.sc), bf.z) ? 1 : 0; } if (!S.los) { S.t = Math.max(0, S.t - rd); return; }
  const dx = bf.x - C.eye[0], dz = bf.z - C.eye[2], d = Math.hypot(dx, dz), t = d / LV1, w = windAcc(), l = d || 1; S.d = Math.hypot(d, bf.y + (bf.K.fly ? 0 : 1.3 * bf.sc) - C.eye[1]); S.up = 0.5 * LG * t * t / l / LMIL; S.sd = 0.5 * (w[0] * -dz / l + w[1] * dx / l) * t * t / l / LMIL; S.t += rd * (CLB.science ? 2 : 1);
  if (!S.on && S.t > 0.95 - 0.15 * alEase()) { S.on = 1; sfx('spot'); const m = lensPal(), s = Math.round(S.d) + 'm。' + (S.up >= 0.25 ? '上へ ' + LNUM(S.up) : 'そのまま') + (Math.abs(S.sd) >= 0.25 ? '、' + (S.sd > 0 ? '左' : '右') + 'へ ' + LNUM(Math.abs(S.sd)) : '') + (m && m.i === 0 ? 'だよ！' : m ? 'ね' : ''); L.say = s; L.sayW = m ? m.i : 2; L.sayT = 5; L.sayA = s; }
}
// 相棒にも、ねらってもらう
function lensMate() {
  if (snipeBait()) return; const L = LENS, m = lensPal(), f = L.sp.f; if (!m) { sfx('no'); return; } if (L.mt) { L.mt = null; sfx('no'); return; } if (!f || !L.sp.los || L.mcd > 0 || SH.arr < 2 || f.k === 'b' || f.K.fly && f.k !== 'l') { sfx('no'); L.say = L.mcd > 0 ? (m.i ? 'ごめんね、あとすこし' : 'ちょっと待って！') : (m.i ? 'だれをねらう？　まんなかに入れて' : 'どの子？　まんなかに入れて！'); L.sayW = m.i; L.sayT = 2.2; return; }
  L.mt = f; sfx('spot'); L.say = m.i ? 'うん。はなすのに、合わせるね' : 'まかせて！　いっしょにね！'; L.sayW = m.i; L.sayT = 3; storyEvt('pair');
}

// ---------- 写真：写った敵に、しるしが付く ----------
function lensPhoto() {
  const L = LENS, C = CAM, b = camBasis(C.yaw, C.pitch), ta = Math.tan(L.fov / 2); let n = 0, all = 0; for (const f of FOES) { if (!foeAlive(f) || f.st === 'born' || f.low > 0.6) continue; const dx = f.x - C.eye[0], dy = f.y + 1.2 - C.eye[1], dz = f.z - C.eye[2], d = dx * b.f[0] + dy * b.f[1] + dz * b.f[2]; if (d < 1 || Math.abs(dx * b.r[0] + dz * b.r[2] + dy * b.r[1]) > d * ta * 1.35 || Math.abs(dx * b.u[0] + dy * b.u[1] + dz * b.u[2]) > d * ta * 0.95 || !seeLine(C.eye[0], C.eye[1], C.eye[2], f.x, f.y + (f.K.fly ? 0 : 1.6 * f.sc), f.z)) continue; all++; if (!(f.tgT > 0)) n++; f.tgT = CLB.shashin ? 9999 : 60; }
  L.fl = 0.8; sfx('shut'); if (all) hudShout(all + ' 体に、しるし', 0); if (ST.story) ST.story.shot = (ST.story.shot || 0) + 1; phTake((ST.room ? placeName(P.x, P.y, P.z) : '玉龍学園') + 'から' + (all ? '　' + all + ' 体' : '')); storyEvt('photo', { n, all });
}
// しるしの付いた敵：壁ごしでも、小さな三角で見える
function lensTags(g, C, u) {
  for (const f of FOES) { if (!(f.tgT > 0) || !foeAlive(f) || foeOut(f) || f.d > 120 || f.on && f.d < 30) continue; const q = ovAt(C, f.x, f.y + (f.K.fly ? 0.7 : f.K.ht + 0.35), f.z); if (q[2] < 0.5) continue; const s = (7 + 5 * clamp(16 / Math.max(6, f.d), 0, 1)) * u + 2; g.globalAlpha = 0.85; g.fillStyle = f.st === 'fight' || f.st === 'call' ? '#ff5a5a' : '#8fe0ff'; g.strokeStyle = 'rgba(10,18,44,.8)'; g.lineWidth = 2; g.beginPath(); g.moveTo(q[0], q[1] + s); g.lineTo(q[0] - s * 0.8, q[1] - s * 0.5); g.lineTo(q[0] + s * 0.8, q[1] - s * 0.5); g.closePath(); g.stroke(); g.fill(); if (f.d > 8) ovText(g, Math.round(f.d) + 'm', q[0], q[1] - s * 1.35, 11 * u + 2, '#dff4ff', F_BRS); g.globalAlpha = 1; }
}
const PHO = { L: [], K: 'rebell_school_ph', M: 12 };
function phLoad() { try { PHO.L = JSON.parse(localStorage.getItem(PHO.K) || '[]'); if (!Array.isArray(PHO.L)) PHO.L = []; } catch (e) { PHO.L = []; } }
function phTake(cap) { LENS.snap = cap; }
// 描いた直後の画面を、小さく写す（f_game.js の frame から）
function phGrab() {
  const c = LENS.snap; if (!c) return; LENS.snap = null; try { const s = $('gl'), q = document.createElement('canvas'), W = 288, H0 = 192; q.width = W; q.height = H0; const k = Math.max(W / s.width, H0 / s.height), w = W / k, h = H0 / k; q.getContext('2d').drawImage(s, (s.width - w) / 2, (s.height - h) / 2, w, h, 0, 0, W, H0); PHO.L.push({ u: q.toDataURL('image/jpeg', 0.72), c }); while (PHO.L.length > PHO.M) PHO.L.shift(); if (!ST.noSave) localStorage.setItem(PHO.K, JSON.stringify(PHO.L)); } catch (e) { /* 写せない・残せないときは、そのまま */ }
}

// ---------- のぞいた画面（2D の板へ） ----------
function lensHud(g, cx, cy, u, now) {
  const L = LENS, W = HU.W, H0 = HU.H, B = HU.box; if (L.fl > 0) { g.fillStyle = 'rgba(255,255,255,' + (L.fl * 0.75).toFixed(2) + ')'; g.fillRect(0, 0, W, H0); }
  if (L.fly) { const h = H0 * 0.11; g.fillStyle = 'rgba(4,8,18,.92)'; g.fillRect(0, 0, W, h); g.fillRect(0, H0 - h, W, h); return; } const k = hsSm(0.35, 1, L.k); if (k <= 0) return; const tall = B[3] > B[2], hh = tall ? B[2] * 0.94 / 1.0 / 2 : B[3] * 0.425, hw = tall ? B[2] * 0.47 : Math.min(B[2] * 0.47, hh * 1.5), x0 = cx - hw, y0 = cy - hh, ppr = B[3] / 2 / Math.tan(CAM.fov / 2), ml = LMIL * ppr; HU.lx = [x0, y0, hw * 2, hh * 2];
  g.save(); g.globalAlpha = k; g.fillStyle = 'rgba(5,9,20,.90)'; g.beginPath(); g.rect(0, 0, W, H0); const r = 20 * u; g.moveTo(x0 + r, y0); g.arcTo(x0, y0, x0, y0 + hh * 2, r); g.arcTo(x0, y0 + hh * 2, x0 + hw * 2, y0 + hh * 2, r); g.arcTo(x0 + hw * 2, y0 + hh * 2, x0 + hw * 2, y0, r); g.arcTo(x0 + hw * 2, y0, x0, y0, r); g.closePath(); g.fill('evenodd');
  const line = (a, b, c, d) => { g.beginPath(); g.moveTo(a, b); g.lineTo(c, d); g.stroke(); }, ink = (c, w) => { g.strokeStyle = c; g.lineWidth = w; };
  // かぎかっこの枠
  for (const [i, w] of [['rgba(8,14,30,.55)', 4.5], ['rgba(255,255,255,.92)', 2]]) { ink(i, w); const m = 26 * u, l = 34 * u; for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { const x = cx + a * (hw - m), y = cy + b * (hh - m); g.beginPath(); g.moveTo(x - a * l, y); g.lineTo(x, y); g.lineTo(x, y - b * l); g.stroke(); } }
  // まんなか：円と目もり（下と横へ）
  for (const [c, w] of [['rgba(8,14,30,.6)', 3.4], ['rgba(255,255,255,.95)', 1.4]]) { ink(c, w); const R = 6 * u; line(cx - R * 3.2, cy, cx - R, cy); line(cx + R, cy, cx + R * 3.2, cy); line(cx, cy - R * 3.2, cx, cy - R); for (let i = 1; i <= 6; i++) { const y = cy + ml * i; if (y > cy + hh * 0.8) break; const q = (i % 2 ? 7 : 11) * u; line(cx - q, y, cx + q, y); } for (let i = 1; i <= 5; i++) for (const s of [-1, 1]) { const x = cx + s * ml * i; if (Math.abs(x - cx) > hw * 0.75) break; const q = (i % 2 ? 5 : 8) * u; line(x, cy - q, x, cy + q); } line(cx, cy + R, cx, Math.min(cy + ml * 6, cy + hh * 0.8)); }
  g.fillStyle = '#ff5560'; g.beginPath(); g.arc(cx, cy, 1.8 * Math.max(1, u), 0, 7); g.fill(); if (ml * 2 > 34) { g.font = '700 ' + (11 * u + 1).toFixed(0) + 'px ' + F_BRS; g.textAlign = 'left'; g.textBaseline = 'middle'; for (const i of [2, 4]) if (ml * i < hh * 0.78) { g.fillStyle = 'rgba(8,14,30,.7)'; g.fillText(i * 25 + 'm', cx + 16 * u + 1, cy + ml * i + 1); g.fillStyle = '#fff'; g.fillText(i * 25 + 'm', cx + 16 * u, cy + ml * i); } }
  // 引きぐあい
  if (PL.bow > 0) { const R = 30 * u; ink('rgba(8,14,30,.5)', 5 * u); g.beginPath(); g.arc(cx, cy, R, 0, 7); g.stroke(); ink(PL.bow >= 1 ? '#ffe282' : '#fff', 3 * u); g.beginPath(); g.arc(cx, cy, R, -1.571, -1.571 + 6.283 * PL.bow); g.stroke(); }
  // 相棒の読み：ここに落ちる・ねらう相手の枠
  const S = L.sp, f = S.f; if (f && S.los && HU.C) { const q = ovAt(HU.C, f.x, f.y + (f.K.fly ? 0 : 1.05 * f.sc), f.z), e = Math.max(12 * u, (f.K.fly ? 0.5 : 1.12 * f.sc) * ppr / Math.max(1, q[2])), c = S.on ? '#7dffb0' : 'rgba(255,255,255,.75)', w = e * (f.K.fly ? 1 : 0.62); ink(c, 2); for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { g.beginPath(); g.moveTo(q[0] + a * (w - w * 0.45), q[1] + b * e); g.lineTo(q[0] + a * w, q[1] + b * e); g.lineTo(q[0] + a * w, q[1] + b * (e - w * 0.45)); g.stroke(); } if (!S.on) { ink('#7dffb0', 3); line(q[0] - w, q[1] + e + 6, q[0] - w + 2 * w * clamp(S.t / 0.95, 0, 1), q[1] + e + 6); } if (S.on) { const x = cx + S.sd * ml, y = cy + S.up * ml; ink('rgba(8,14,30,.7)', 5); g.beginPath(); g.arc(x, y, 6.5 * u + 1, 0, 7); g.stroke(); ink('#ffd25a', 2.4); g.beginPath(); g.arc(x, y, 6.5 * u + 1, 0, 7); g.stroke(); } }
  if (L.mt && foeAlive(L.mt) && HU.C) { const m = mateH(), q = ovAt(HU.C, L.mt.x, L.mt.y + 2.15 * L.mt.sc, L.mt.z); if (q[2] > 0.3) { g.fillStyle = CKA[m.i]; g.beginPath(); g.moveTo(q[0], q[1]); g.lineTo(q[0] - 9 * u, q[1] - 14 * u); g.lineTo(q[0] + 9 * u, q[1] - 14 * u); g.fill(); ovText(g, m.nm, q[0], q[1] - 25 * u, 14 * u + 2, '#fff', F_BRS); } }
  // 下の帯：緑の数字（一眼レフの、のぞき窓の表示にならう）
  const by = Math.min(cy + hh + 6 * u, H0 - 30 * u), G = '#8dffb8', D = 'rgba(141,255,184,.28)', fs = 15 * u + 2, T = (s, x, c, al) => { g.font = '700 ' + fs.toFixed(1) + 'px ' + F_BRS; g.textAlign = al || 'left'; g.textBaseline = 'middle'; g.fillStyle = c || G; g.fillText(s, x, y1); }, y1 = tall ? cy + hh - 20 * u : by + 13 * u; if (tall) { g.fillStyle = 'rgba(5,9,20,.72)'; g.fillRect(x0, y1 - 15 * u, hw * 2, 30 * u); }
  let x = x0 + 14 * u; T('×' + LZM[L.zi], x); x += 46 * u + 6; T(f && S.los ? Math.round(S.d) + 'm' : L.rng < 158 ? Math.round(L.rng) + 'm' : '--m', x); x += 62 * u + 8; if (WIND.v > 0.3) { const a = angD(WIND.a, CAM.yaw); g.save(); g.translate(x + 9 * u, y1); g.rotate(a); g.fillStyle = G; g.beginPath(); g.moveTo(0, -9 * u); g.lineTo(5.5 * u, 6 * u); g.lineTo(0, 3 * u); g.lineTo(-5.5 * u, 6 * u); g.fill(); g.restore(); T('風 ' + WIND.v.toFixed(1), x + 22 * u); } else T('風 0', x + 4, D); x += 84 * u + 8;
  if (hw * 2 > 380) { const n = 12, bw = 7 * u; T('息', x, L.out > 0 ? '#ff8a7a' : G); for (let i = 0; i < n; i++) { g.fillStyle = i < L.br * n ? (L.out > 0 ? '#ff8a7a' : L.hold ? '#fff' : G) : D; g.fillRect(x + 22 * u + i * bw, y1 - 6 * u, bw - 2, 12 * u); } } else { g.fillStyle = D; g.fillRect(x0, y1 - 17 * u, hw * 2, 3); g.fillStyle = L.out > 0 ? '#ff8a7a' : G; g.fillRect(x0, y1 - 17 * u, hw * 2 * L.br, 3); }
  T(AM_N[SH.am] + '　' + amN(), x0 + hw * 2 - 14 * u, amN() ? '#' + AM_C[SH.am].map(v => Math.round(v).toString(16).padStart(2, '0')).join('') : '#ff8a7a', 'right'); if (L.rest || L.rail) { ovText(g, L.rest ? 'ひじを のせた' : '手すりから のぞく', cx, y0 + 20 * u, 12 * u + 1, '#cfe9ff', F_BRS); }
  if (L.sayT > 0 && L.say) { const c = L.sayW === 2 ? '#f0b030' : CKA[L.sayW], s = (L.sayW === 2 ? '四角' : H[L.sayW].nm) + '「' + L.say + '」'; g.globalAlpha = k * Math.min(1, L.sayT * 2); ovText(g, s, cx, (tall ? y0 + hh * 2 : cy + hh) - 48 * u, 17 * u + 3, '#fff', F_BRS); g.fillStyle = c; const w = g.measureText(s).width; g.fillRect(cx - w / 2, (tall ? y0 + hh * 2 : cy + hh) - 36 * u, w, 2.5); g.globalAlpha = k; }
  if (HU.hm > 0) { ink(HU.hmC ? 'rgba(255,214,90,' + HU.hm.toFixed(2) + ')' : 'rgba(255,255,255,' + HU.hm.toFixed(2) + ')', 3); for (let i = 0; i < 4; i++) { const a = 0.7854 + i * 1.5708, q = (12 + 10 * (1 - HU.hm)) * u, X = Math.cos(a), Y = Math.sin(a); line(cx + X * q, cy + Y * q, cx + X * (q + 11 * u), cy + Y * (q + 11 * u)); } }
  g.restore();
}
// 弓に付けた、望遠レンズの形（にぎりの、少し上）
MD_BUILD.tele = b => { b.at(mX(-Math.PI / 2), q => { q.lathe([[-0.05, 0.022], [-0.05, 0.026], [0.02, 0.028], [0.025, 0.034], [0.10, 0.034], [0.105, 0.037], [0.155, 0.040], [0.160, 0.036]], 14, '#2a2d38'); q.lathe([[0.108, 0.0385], [0.116, 0.0392]], 14, '#e0455a', 1); q.lathe([[0.150, 0.034], [0.151, 0.001]], 14, '#7fb8ff', 1); q.lathe([[-0.050, 0.001], [-0.051, 0.020]], 12, '#101624'); }); };

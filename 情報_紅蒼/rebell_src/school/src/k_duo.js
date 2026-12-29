'use strict';
// ============================================================
//  k_duo.js : 紅と蒼。体の動き・技・受け・弓・隠れる・入れかわり（相棒の頭は k_mate.js、姿勢とカメラは k_cam.js）
//    H[0] = 紅・H[1] = 蒼。ACT = いま動かしている方。P・PL は、いつも「いま計算している人」の体と力（相棒の番のあいだだけ、相棒の物になる）
//    P  = 場所と速さ。yaw・pitch = カメラの向き（動かしている方だけ）、by = 体の向き（北 0・東 +）、eyeY = 目の高さ
//    PL = 体力など。気合・矢・道具は SH（二人で共通）を読み書きする
//    1 人の動きは h.st（loco・air・dodge・guard・atk・chg・thru・airatk・bow・hurt・down・up・act）と、IN から作った I（したいこと）で進む
// ============================================================
const SH = { ki: 0, arr: 12, arrM: 12, smoke: 0, flask: 0, hasS: true, hasB: false, motes: 0, key: 0, lens: 0, nemu: 0, kabu: 0, am: 0, dan: '' };      // lens = 望遠レンズ・nemu と kabu = 眠りの矢と鏑矢・am = いまの矢・dan = 持っている箱の札
function mkPL() {
  const s = { hp: 100, hpM: 100, wep: 1, sheath: 0, crouch: false, cr: 0, guard: false, gT: 9, gCd: 0, sw: null, chg: 0, rdy: false, bow: 0, dodge: 0, dcd: 0, inv: 0, hid: null, hidT: 0, hidSeen: false, kick: 0, hurt: 0, hurtA: 0, dead: false, deadT: 0, light: 1, lightT: 0, sp: 0, calmT: 9, arrT: 9, use: 0, counter: 0, jd: 0, ipF: null, ipL: null, ipT: 0, foot: 0, act: null, scope: 0, box: null, boxT: 0, boxSeen: false, hidMv: 0 };
  for (const k in SH) Object.defineProperty(s, k, { get: () => SH[k], set: v => { SH[k] = v; }, enumerable: true }); return s;
}
const mkP = () => ({ x: 0, y: 0, z: 0, vx: 0, vz: 0, vy: 0, yaw: 0, pitch: 0, by: 0, eyeY: 1.4, grounded: true, fly: false });
const mkI = () => ({ wx: 0, wz: 0, run: false, atk: false, atkP: false, guard: false, jump: false, jumpH: false, dodge: false, slow: false });
const mkH = (i, id, nm, c) => ({ i, id, nm, c, P: mkP(), PL: mkPL(), I: mkI(), g: null, on: true, st: 'loco', sT: 0, T: null, tk: '', q: 0, hi: 0, rel: 0, hold: 0, ft: -1, lean: 0, pit: 0, sy: 0, tgt: null, fight: 0, away: 0, land: 0, sid: 0, hidden: false, aim: 0, lk: null, ai: {} });
const H = [mkH(0, 'kurenai', '紅', [255, 84, 96]), mkH(1, 'aoi', '蒼', [96, 176, 255])];
let ACT = 0, ME = H[0], P = H[0].P, PL = H[0].PL;
// 相棒の番のあいだだけ、P・PL を相棒の物にする
function withHero(h, fn) { const o = ME; if (o === h) return fn(); ME = h; P = h.P; PL = h.PL; try { return fn(); } finally { ME = o; P = o.P; PL = o.PL; } }
const lead = () => H[ACT], mateH = () => H[ACT ^ 1], isAct = () => ME === H[ACT];
//   lock = 入れかわれない　mode = 相棒: follow ついてくる・post 決めた所で待つ・off いない　link = 紅蒼交錯のあいだ　stage = 見せ場で立たせている
const DUO = { soft: 0, lock: 0, mode: 'follow', post: null, task: null, link: null, stage: null, trail: [], swT: 9, solo: 0, say: 0, crossed: 0 };
const TS = { k: 1, t: 0 };                                   // 時のゆるみ（打った手ごたえ・はじき返し・よけ）
function slowmo(k, t) { if (t >= TS.t || k < TS.k) { TS.k = k; TS.t = t; } }
const DODGE_T = 0.34;

// ---------- 技 ----------
// id = 動き、a = 始める時刻、r = [ためる・振る・振ったあと] の速さ、dmg = 刃の通るたびの威力、reach = とどく長さ、arc = とどく角度（左右それぞれ）、near = 近づく先の間合い、max = いちどに当たる数、last = しめ（よろめかせる）
const TK = {
  kurenai: {
    t1: { id: 'tech1', a: 0.30, r: [1.75, 1.10, 1.45], dmg: [28], reach: 2.35, arc: 1.30, near: 1.20, max: 4 }, t2: { id: 'tech2', a: 0.30, r: [1.70, 1.10, 1.45], dmg: [32], reach: 2.25, arc: 1.10, near: 1.15, max: 3 },
    t3: { id: 'tech3', a: 0.22, r: [1.60, 1.15, 1.35], dmg: [22, 26], reach: 2.45, arc: 9, near: 1.10, max: 6, last: 1, nm: '紅蓮旋風' }, hv: { id: 'tech3', a: 0.22, r: [1.60, 1.10, 1.20], dmg: [36, 46], reach: 3.05, arc: 9, near: 1.10, max: 9, last: 1, kind: 'heavy', nm: '紅蓮旋風', hold: 0.40 },
    air: { id: 'airtech', a: 0.42, r: [1.45, 1.05, 1.35], dmg: [16, 16, 24], reach: 2.10, arc: 9, near: 0.90, max: 5, land: 1.21, at: [0.68, 0.86, 1.0] },
  },
  aoi: {
    t1: { id: 'tech1', a: 0.16, r: [1.80, 1.10, 1.50], dmg: [18], reach: 1.95, arc: 1.00, near: 1.25, max: 2 }, t2: { id: 'tech3', a: 0.32, r: [1.75, 1.20, 1.45], dmg: [12, 12, 15], reach: 1.90, arc: 1.00, near: 1.15, max: 2 },
    t3: { id: 'tech2', a: 0.22, r: [1.70, 1.10, 1.35], dmg: [34], reach: 2.10, arc: 1.20, near: 1.10, max: 3, last: 1, nm: '月影・零' }, hv: { id: 'tech2', a: 0.20, r: [1.70, 1.10, 1.20], dmg: [64], reach: 2.20, arc: 1.30, near: 1.10, max: 9, last: 1, kind: 'heavy', nm: '月影・零', hold: 0.36 },
    air: { id: 'airtech', a: 0.40, r: [1.45, 1.10, 1.40], dmg: [14, 14, 22], reach: 1.90, arc: 9, near: 0.90, max: 4, land: 1.16, at: [0.66, 0.80, 0.96] },
  },
};
const HERO = { kurenai: { parry: 0.24, gT: 0.64, ki: 7, step: 0.075 }, aoi: { parry: 0.33, gT: 0.60, ki: 5, step: 0.070 } };

// ---------- 力 ----------
function plFull() {
  for (const h of H) { const s = h.PL; s.hpM = hpMax(); s.hp = s.hpM; s.dead = false; s.deadT = 0; s.hurt = 0; s.sw = null; s.bow = 0; s.chg = 0; s.rdy = false; s.guard = false; s.hid = null; s.dodge = 0; s.dcd = 0; s.inv = 1.0; s.crouch = false; s.kick = 0; s.scope = 0; s.box = null; s.boxT = 0; h.lift = 0; h.df = h.lf = null; h.reach = null; h.hidden = false; h.q = 0; h.tgt = null; h.fight = 0; h.away = 0; if (h.g) { h.g.spin = 0; h.g.hot = 0; h.g.face = 'auto'; } if (h.st !== 'loco') withHero(h, () => hGo('loco', 'idle', { fade: 0.1 })); }
  SH.arr = SH.arrM; DUO.link = null; DUO.task = null; ARROWS.length = THROWS.length = ORBS.length = MOTES.length = SMOKES.length = 0; TS.k = 1; TS.t = 0;
}
function plHeal(n) { if (PL.dead) return; PL.hp = Math.min(PL.hpM, PL.hp + n * (CLB.katei ? 1.4 : 1)); }
function plKi(n) { const o = SH.ki; SH.ki = Math.min(100, SH.ki + n); if (o < 100 && SH.ki >= 100) { sfx('kiful'); hudPulse('ki'); tipOnce('ki', '気合が、たまった', '二人の大技「紅蒼交錯」。まわりの敵を、まとめてたおせるよ', 'issen'); } }
function plMote() { plHeal(2.6); plKi(1.2); const m = H[ACT ^ 1]; if (!m.PL.dead) m.PL.hp = Math.min(m.PL.hpM, m.PL.hp + 1.6); SH.motes++; if (SH.hasB && SH.motes % 3 === 0) SH.arr = Math.min(SH.arrM, SH.arr + 1); sfx('mote'); }
const plBusy = () => ['atk', 'thru', 'airatk', 'dodge', 'hurt', 'down', 'up', 'chg', 'lull', 'drag', 'lens'].includes(ME.st) || PL.box || PL.dead || ST.cine || DUO.link;
function plWep(n) { if (n === PL.wep || (n === 1 && !SH.hasS) || (n === 2 && !SH.hasB)) return; PL.wep = n; PL.sheath = 1; PL.bow = 0; PL.chg = 0; PL.rdy = false; sfx(n === 2 ? 'drawb' : 'draws'); const c = ME.c; fxAdd({ x: P.x + Math.sin(P.by) * 0.3, y: P.y + 1.0, z: P.z - Math.cos(P.by) * 0.3, k: 4, s: 0.25, s1: 0.9, l: 0.28, c, a: 1 }); }

// ---------- 動きの切りかえ ----------
function hPlay(id, o) { const g = ME.g; if (g) { g.play(id, o); ME.ft = -1; } }
function hGo(st, id, o) { const h = ME; if (h.st === 'lens' && st !== 'lens') lensOut(); if (h.reach && st !== 'lull' && st !== 'drag') h.reach = null; if (h.df && st !== 'drag') h.df = null; h.st = st; h.sT = 0; h.hold = 0; if (st !== 'atk' && st !== 'thru' && st !== 'airatk') PL.sw = null; if (st !== 'guard') PL.guard = false; if (st !== 'chg') { PL.chg = 0; PL.rdy = false; } if (st !== 'bow') PL.bow = 0; if (id) hPlay(id, o); }
const hTurn = (a, rate, dt) => { const d = angD(a, P.by), m = rate * dt; P.by += clamp(d, -m, m); return Math.abs(d); };
const wMag = I => Math.min(1, Math.hypot(I.wx, I.wz)), wYaw = I => Math.atan2(I.wx, -I.wz);
function hVel(x, z, k, dt) { const a = 1 - Math.exp(-(P.grounded ? k : 3.5) * dt); P.vx += (x - P.vx) * a; P.vz += (z - P.vz) * a; }
function bodyMove(dx, dz) { const n = Math.max(1, Math.ceil(Math.hypot(dx, dz) / 0.1)); CUP = P.y < 0.1 && tierAt(P.x, P.z) ? TIERUP : STEPUP; for (let i = 0; i < n; i++) { P.x += dx / n; P.z += dz / n; collide(P, CO); } CUP = STEPUP; }
// 走りの足の速さ：1 倍のとき、足は地面を 毎秒 3.5 m でける（1 周 0.58 秒）。4.4 m/秒 からは、足の回転を上げすぎない（速く走るほど、足ふみに見えるため）
const runRate = v => { const r = v / 3.5; return r < 1.25 ? Math.max(0.72, r) : 1.25 + (r - 1.25) * 0.6; };
// 立つ・歩く・走る：進んだ速さで、足の速さを決める
function hLoco(dt) {
  const h = ME, g = h.g; if (!g) return; const v = PL.sp, cr = PL.cr > 0.4, still = h.fight > 0 && !cr && PL.wep === 1 ? 'stance' : 'idle', id = v > (cr ? 9 : 2.05) ? 'run' : v > 0.28 ? 'walk' : still, m = g.m.id;
  if (h.hold > 0) { h.hold -= dt; if (v < 0.5) return; h.hold = 0; } if (idleTick(h, dt, v)) return;
  if (m !== id) { const c = (m === 'walk' || m === 'run') && (id === 'walk' || id === 'run'); hPlay(id, { from: c ? g.t / g.m.dur * g.by[id].dur : 0, fade: id === 'idle' || id === 'stance' ? 0.24 : 0.13 }); }
  g.rate = id === 'run' ? runRate(v) : id === 'walk' ? clamp(v / 1.02, 0.7, 1.9) : 1;
}
// 足もとの音・物音・ほこり
function hStep(dt) {
  if (!P.grounded || PL.dodge > 0 || ME.st === 'down' || ME.st === 'up') return; const v = PL.sp, h = ME, cr = PL.cr, rn = v > CF_SP[CF.sp][0] * 1.25; h.str = v > 0.5 ? (h.str || 0) + dt * (rn ? 3.3 : cr > 0.5 ? 1.7 : v > 2 ? 2.9 : 2.1) : 0.6; if (h.str < 1) return; h.str = 0; PL.foot++;
  if (rn && !ST.indoor) { const s = Math.sin(P.by), c = -Math.cos(P.by); fxAdd({ x: P.x - s * 0.15 + rr1(0.08), y: P.y + 0.05, z: P.z - c * 0.15 + rr1(0.08), vx: -s * 0.5, vy: 0.35, vz: -c * 0.5, k: 3, s: 0.10, s1: 0.34, l: 0.5, c: [214, 200, 176], add: 0, a: 0.26, rot: Math.random() * 6 }); }
  if (!isAct()) return; if (cr < 0.5 || Math.random() < 0.5) auStep(!!ST.indoor, rn); if (ST.mode === 'story') noise(P.x, P.y, P.z, stepR(rn, cr), 'step');
}

// ---------- ねらう ----------
// 打つ相手：動きたい向き（なければ体の向き）に近く、手のとどく敵
function plTarget(R, cone, yaw) { let b = null, bs = 1e9; const y = yaw === undefined ? P.by : yaw; for (const f of FOES) { if (!foeAlive(f) || f.st === 'born') continue; const d = Math.hypot(f.x - P.x, f.z - P.z) - f.K.rad * 0.7, a = Math.abs(angD(Math.atan2(f.x - P.x, -(f.z - P.z)), y)); if (d > R || (a > cone && d > 0.7) || Math.abs((f.k === 'l' ? f.y - 1.2 : f.y) - P.y) > (f.k === 'l' ? 1.9 : 1.6)) continue; const s = d + a * 1.3 + (f.st === 'sleep' ? 3 : 0); if (s < bs && !wallAt(f.x, f.z, 0.05)) { bs = s; b = f; } } return b; }
const plBack = f => foeAlive(f) && f.k !== 'l' && f.k !== 'b' && f.st !== 'fight' && f.st !== 'wake' && f.st !== 'call' && f.st !== 'born' && f.st !== 'nap' && f.st !== 'held' && !f.K.fly && Math.abs(angD(angTo(f, P.x, P.z), f.yaw)) > 1.75;      // うしろを取っている

// ---------- 打つ ----------
function hAtk(k, I) {
  const h = ME, q = TK[h.id][k], y = wMag(I) > 0.25 ? wYaw(I) : isAct() ? P.yaw : P.by; hGo('atk', q.id, { from: q.a, fade: 0.09, rate: q.r[0] }); h.T = q; h.tk = k; h.q = h.jb = 0; h.hi = 0; h.sid++; h.fight = 5; h.swd = 0; h.tgt = plTarget(3.4, 2.0, y) || (PL.ipT > 0 ? PL.ipL : null); h.ay = h.tgt ? null : wMag(I) > 0.25 ? y : null; PL.sw = { kind: k, t: 0, ip: PL.ipT > 0 ? PL.ipL : null }; PL.crouch = false; PL.wep = 1;
}
// 刃の通り道にいる敵に当てる。返り値 = 当たった数
function plCut(q, i, kind, from) {
  const h = ME, act = isAct(), S = { reach: q.reach, arc: q.arc }, L = []; let n = 0, best = '';
  for (const f of FOES) {
    if (!foeAlive(f) || f.st === 'born' || (from && f.thru === h.sid)) continue; let dx = f.x - P.x, dz = f.z - P.z; if (from) { const ux = P.x - from[0], uz = P.z - from[1], l2 = ux * ux + uz * uz || 1e-6, t = clamp(((f.x - from[0]) * ux + (f.z - from[1]) * uz) / l2, 0, 1); dx = f.x - from[0] - ux * t; dz = f.z - from[1] - uz * t; }
    const d = Math.hypot(dx, dz) - f.K.rad * 0.7, a = from ? 0 : Math.abs(angD(Math.atan2(dx, -dz), P.by)), fy = f.k === 'l' ? f.y - 1.3 : f.y; if (d > (from ? 1.15 : S.reach) || (d > 0.6 && a > S.arc) || Math.abs(fy - P.y) > 1.7) continue; const y0 = P.y + 1.05; if (!seeLine(P.x, y0, P.z, f.x, clamp(y0, f.y + 0.2, f.y + f.K.ht), f.z)) continue; L.push([d + a * 0.4, f]);
  }
  L.sort((a, b) => a[0] - b[0]); const last = q.last && i === q.dmg.length - 1;
  for (const [, f] of L) {
    if (n >= q.max) break; n++; if (from) f.thru = h.sid; const k = 0.62, x = P.x + (f.x - P.x) * k, z = P.z + (f.z - P.z) * k, y = f.k === 'l' ? f.y : f.y + 1.18 * f.sc;
    const r = foeHit(f, q.dmg[i] * (act ? 1 : DUO.soft ? 0.15 : 0.42) * (PL.counter > 0 ? 1.3 : 1), { kind: q.kind || 'cut', last, sure: act && PL.sw && PL.sw.ip === f && i === 0, x, y, z, n: h.id + h.sid, who: h.i }); if (r === 'block') { if (act) { camKick(0.15); } best = best || 'block'; continue; } if (!r) continue;
    fxAdd({ x, y, z, k: 4, s: 0.3, s1: 1.1, l: 0.16, c: h.c, a: 0.9, rot: Math.random() * 6 }); plKi(r === 'ippon' ? 25 : HERO[h.id].ki * (act ? 1 : 0.4)); best = r === 'ippon' ? 'ippon' : best === 'ippon' ? best : 'hit';
  }
  if (!act) { if (best === 'hit' || best === 'ippon') sfx('hit', P.x, P.y + 1, P.z); return n; }
  if (best === 'ippon') { hudShout('一撃！', 1); sfx('ippon'); slowmo(0.12, 0.16); camKick(0.35); } else if (best === 'hit') { if (last && q.nm && i === q.dmg.length - 1) hudShout(q.nm, 0); sfx(last || q.kind === 'heavy' ? 'hit2' : 'hit'); slowmo(0.10, last || q.kind === 'heavy' ? 0.085 : q.dmg.length > 1 ? 0.028 : 0.05); camKick(q.kind === 'heavy' ? 0.36 : 0.13); }
  if (L.length) noise(P.x, P.y, P.z, best === 'ippon' ? (CLB.kendo ? 0 : AL.on ? 7 : 11) : 11, 'hit'); else if (i === 0 && !from && rayHit(P.x, P.y + 1.05, P.z, P.x + Math.sin(P.by) * 1.4, P.y + 1.05, P.z - Math.cos(P.by) * 1.4, 1) < 0.99) { sfx('wall'); noise(P.x, P.y, P.z, 8, 'hit'); }
  return n;
}

// ---------- 打たれた。返り値 = dodge（よけた）・parry（はじき返した）・guard（受けた）・hit ----------
function playerHit(dmg, src, kind) {
  if (PL.dead || PL.inv > 0 || ST.cine || ST.god || DUO.link || PL.hid || ME.hidden) return 'dodge'; const act = isAct(), h = ME, sa = Math.atan2(src.x - P.x, -(src.z - P.z)), a = Math.abs(angD(sa, P.by));
  if (PL.dodge > 0.05) { if (!PL.jd) { PL.jd = 1; if (act) { hudShout('ジャスト回避！', 2); sfx('just'); plKi(16); slowmo(0.28, 0.32); storyEvt('dodge'); } if (h.g) h.g.hot = 0.5; } return 'dodge'; }
  if (PL.guard && a < 1.75 && kind !== 'quake') {
    const gx = P.x + Math.sin(P.by) * 0.7, gz = P.z - Math.cos(P.by) * 0.7;
    if (PL.gT < HERO[h.id].parry + (CLB.karuta ? 0.06 : 0)) { sfx('parry'); fxSpark(gx, P.y + 1.15, gz, 26, h.c, 8); fxAdd({ x: gx, y: P.y + 1.15, z: gz, k: 1, s: 0.2, s1: 1.7, l: 0.28, c: h.c, a: 1 }); fxLight(gx, P.y + 1.2, gz, 7, h.i ? [1.0, 2.0, 3.2] : [3.2, 1.3, 1.2], 0.2); PL.gCd = 0; PL.counter = 1.3; if (h.g) h.g.hot = 0.4; if (act) { hudShout('はじき返し！', 2); plKi(20); slowmo(0.08, 0.13); camKick(0.25); storyEvt('parry'); } return 'parry'; }
    const k = (kind === 'heavy' ? 0.42 : 0.14) * (act ? 1 : 0.6); PL.hp -= dmg * k; PL.hurt = Math.max(PL.hurt, k); sfx('guard'); if (act) camKick(kind === 'heavy' ? 0.5 : 0.25); P.vx -= Math.sin(sa) * (kind === 'heavy' ? 6 : 3); P.vz += Math.cos(sa) * (kind === 'heavy' ? 6 : 3); fxSpark(gx, P.y + 1.1, gz, 8, [255, 214, 150]); if (PL.hp <= 0) plDown(); if (act) storyEvt('guard'); return 'guard';
  }
  const hv = kind === 'heavy', v = hv ? 7 : 3.4; PL.hp -= dmg * (act ? 1 : DUO.soft ? 0.8 : 0.55); PL.hurt = 1; PL.hurtA = sa; PL.inv = hv ? 0.9 : 0.55; PL.calmT = 0; h.q = 0; sfx('hurt'); if (act) camKick(0.7); P.vx -= Math.sin(sa) * v; P.vz += Math.cos(sa) * v; h.fight = 4; if (h.g) h.g.hot = 0.6;
  if (PL.hp <= 0) plDown(); else if (hv && P.grounded) { P.by = sa; hGo('down', 'down', { from: 0.30, fade: 0.06, rate: 1.7 }); PL.inv = 2.4; } else { if (P.grounded) { P.by += clamp(angD(sa, P.by), -1.4, 1.4); hGo('hurt', 'hit', { from: 0.10, fade: 0.05, rate: 1.7 }); } }
  if (act) storyEvt('hurt'); return 'hit';
}
// 倒れた：もう片方が立っていれば、入れかわって続く。二人とも倒れたら、旗から
function plDown() {
  if (PL.dead) return; const h = ME, act = isAct(), o = H[h.i ^ 1]; PL.hp = 0; PL.dead = true; PL.deadT = 0; PL.guard = false; PL.bow = 0; hGo('down', 'down', { from: 0.30, fade: 0.08, rate: 1.5 }); sfx('down');
  if (o.PL.dead || !o.on || DUO.mode === 'off' || DUO.solo) { storyEvt('down'); return; } if (act) { DUO.fall = 0.75; slowmo(0.35, 0.5); } DUO.dn = (DUO.dn || 0) + 1; if (ST.story) ST.story.swn = (ST.story.swn || 0) + 1;
}
const bothDown = () => H.every(h => h.PL.dead || !h.on) || (DUO.solo && PL.dead);
// 倒れている相棒を助け起こす（そばで「調べる」か、しばらく待つ）
function plRaise(h, k) { withHero(h, () => { if (!PL.dead) return; PL.dead = false; PL.deadT = 0; PL.hp = Math.max(1, PL.hpM * k); PL.inv = 2.2; hGo('up', 'recover', { from: 0.25, fade: 0.15, rate: 1.6 }); const c = h.c; fxAdd({ x: P.x, y: P.y + 0.06, z: P.z, k: 1, flat: 1, s: 0.3, s1: 1.8, l: 0.6, c, a: 0.9 }); fxSpark(P.x, P.y + 0.6, P.z, 18, c, 3); sfx('gset', P.x, P.y + 1, P.z); }); }

// ---------- 弓 ----------
const ARROWS = [], THROWS = [];
// カメラのまんなかがさす所へ、手もとから飛ばす
function arrowShoot(pw) {
  const C = CAM, b = camBasis(P.yaw, P.pitch), v = 27 + 25 * pw, e = C.eye, k0 = Math.max(0.3, (P.x - e[0]) * b.f[0] + (P.y + 1.2 - e[1]) * b.f[1] + (P.z - e[2]) * b.f[2] + 0.3), o = [e[0] + b.f[0] * k0, e[1] + b.f[1] * k0, e[2] + b.f[2] * k0], aim = rayHit(o[0], o[1], o[2], o[0] + b.f[0] * 60, o[1] + b.f[1] * 60, o[2] + b.f[2] * 60, 1) * 60; let D = clamp(aim, 3, 60), hit = null;
  for (const f of FOES) if (foeAlive(f)) { const dx = f.x - o[0], dy = (f.k === 'l' ? f.y : f.y + f.K.ht * 0.6) - o[1], dz = f.z - o[2], t = dx * b.f[0] + dy * b.f[1] + dz * b.f[2]; if (t > 1 && t < D && Math.hypot(dx - b.f[0] * t, dy - b.f[1] * t, dz - b.f[2] * t) < Math.max(0.5, f.K.rad) + 0.25) { D = t; hit = f; } }
  const s = [P.x + b.f[0] * 0.55 + b.r[0] * 0.10, P.y + 1.22, P.z + b.f[2] * 0.55 + b.r[2] * 0.10], T0 = [o[0] + b.f[0] * D, o[1] + b.f[1] * D, o[2] + b.f[2] * D], d1 = Math.hypot(T0[0] - s[0], T0[1] - s[1], T0[2] - s[2]), tm = d1 / v, T = [T0[0], T0[1] + 0.5 * 5 * tm * tm, T0[2]], l = Math.hypot(T[0] - s[0], T[1] - s[1], T[2] - s[2]) || 1;
  ARROWS.push({ x: s[0], y: s[1], z: s[2], vx: (T[0] - s[0]) / l * v, vy: (T[1] - s[1]) / l * v, vz: (T[2] - s[2]) / l * v, t: 0, pw, st: 0, c: SH.am ? AM_C[SH.am] : ME.c, am: SH.am, e: [P.x, P.y + 1.2, P.z] }); amUse(); if (amN() <= 0) SH.am = 0; PL.arrT = 0; ME.shot = 0.3; sfx('shoot'); camKick(0.08); storyEvt('shoot');
}
function arrowTick(dt) {
  for (let i = ARROWS.length - 1; i >= 0; i--) {
    const a = ARROWS[i]; if (!a) continue; a.t += dt; if (a.st) { if (a.t > 7) ARROWS.splice(i, 1); continue; } a.vy -= (a.g === undefined ? 5 : a.g) * dt; if (a.wx) { a.vx += a.wx * dt; a.vz += a.wz * dt; } if (a.hom && foeAlive(a.hom)) { const f = a.hom, J = f.K.fly ? [f.x, f.y, f.z] : f.jh || [f.x, f.y + 1.7 * f.sc, f.z], l = Math.hypot(J[0] - a.x, J[1] - a.y, J[2] - a.z) || 1; a.vx = (J[0] - a.x) / l * 88; a.vy = (J[1] - a.y) / l * 88; a.vz = (J[2] - a.z) / l * 88; } if (a.am === 2 && (a.wh = (a.wh || 0) - dt) <= 0) { a.wh = 0.16; sfx('kabu', a.x, a.y, a.z); } const L = Math.hypot(a.vx, a.vy, a.vz) * dt, n = Math.max(1, Math.ceil(L / (a.lens ? 0.22 : 0.30))); let end = a.t > (a.life || 4) ? 1 : 0;
    for (let k = 0; k < n && !end; k++) {
      const nx = a.x + a.vx * dt / n, ny = a.y + a.vy * dt / n, nz = a.z + a.vz * dt / n;
      const q = arrowFoe(nx, ny, nz); if (q) {
        const f = q[0], o = q[1]; o.kind = 'arrow'; o.x = nx; o.y = ny; o.z = nz; const r = arrowLand(a, f, o); end = 1; if (r === '' && f.inv && !a.hom) { sfx('clang', nx, ny, nz); fxSpark(nx, ny, nz, 9, a.c, 3); hudShout(f.st === 'sleep' ? 'びくともしない' : 'きかない！', 0); } if (r && r !== 'block' && a.am !== 1) { if (a.who === undefined || a.who === ACT) { HU.hm = 1; HU.hmC = o.head || o.core ? 1 : 0; } plKi(o.head || o.core ? 10 : 5); if (a.lens) sfx(o.head || o.core ? 'hit2' : 'hit'); else if (r === 'ippon') { hudShout('おみごと！', 1); sfx('ippon'); } else if (o.head || o.core) { hudShout(o.core ? '胸の火に命中！' : '急所！', 0); sfx('hit2'); } else sfx('hit'); storyEvt('arrow', f); } if (ARROWS[i] === a) ARROWS.splice(i, 1);
      }
      if (end) break; const h = rayHit(a.x, a.y, a.z, nx, ny, nz, 1);
      if (h < 0.999) { a.x += (nx - a.x) * h; a.y += (ny - a.y) * h; a.z += (nz - a.z) * h; a.st = 1; a.t = 0; sfx('stick', a.x, a.y, a.z); fxSpark(a.x, a.y, a.z, 5, a.c, 3); noise(a.x, a.y, a.z, a.am === 2 ? 18 : a.am === 1 ? 4 : 9, a.am === 2 ? 'kabura' : 'hit'); if (a.am === 2) sfx('kabu2', a.x, a.y, a.z); storyEvt('stick', a); end = 2; break; }
      a.x = nx; a.y = ny; a.z = nz; if (ny < terrainY(nx, nz)) { a.st = 1; a.t = 0; end = 2; sfx('stick', a.x, a.y, a.z); noise(a.x, a.y, a.z, a.am === 2 ? 18 : a.am === 1 ? 3 : 7, a.am === 2 ? 'kabura' : 'hit'); storyEvt('stick', a); }
    }
    if (end === 1 && ARROWS[i] === a) ARROWS.splice(i, 1); else if (!a.st) { fxAdd({ x: a.x, y: a.y, z: a.z, k: 0, s: a.lens ? 0.13 : 0.09, s1: 0.0, l: a.lens ? 0.5 : 0.28, c: a.c, a: 0.7 }); if (a.lens) { const l = Math.hypot(a.vx, a.vy, a.vz) || 1; for (let j = 1; j < 4; j++) fxAdd({ x: a.x - a.vx / l * j * 0.42, y: a.y - a.vy / l * j * 0.42, z: a.z - a.vz / l * j * 0.42, k: 0, s: 0.10, s1: 0.01, l: 0.42, c: a.c, a: 0.55 }); } }
  }
}
// ---------- 投げる道具 ----------
function plThrow(kind) {
  if (SH[kind] <= 0 || plBusy() || PL.hid) { if (SH[kind] <= 0) sfx('no'); return; } SH[kind]--; PL.use = 0.35; P.by = P.yaw; const b = camBasis(P.yaw, clamp(P.pitch + 0.20, -1.0, 1.0)), v = 10.5; THROWS.push({ kind, x: P.x + b.f[0] * 0.4 + b.r[0] * 0.15, y: P.y + 1.3, z: P.z + b.f[2] * 0.4 + b.r[2] * 0.15, vx: b.f[0] * v, vy: b.f[1] * v + 1.6, vz: b.f[2] * v, t: 0 }); sfx('throw'); if (P.grounded && ME.st === 'loco') { hGo('act', 'summon', { from: 0.35, fade: 0.08, rate: 2.0 }); ME.lock = 0.30; }
}
function throwTick(dt) {
  for (let i = THROWS.length - 1; i >= 0; i--) {
    const o = THROWS[i]; if (!o) continue; o.t += dt; o.vy -= 13 * dt; const nx = o.x + o.vx * dt, ny = o.y + o.vy * dt, nz = o.z + o.vz * dt; let hit = o.t > 3 || ny < terrainY(nx, nz) || rayHit(o.x, o.y, o.z, nx, ny, nz, 1) < 0.999; for (const f of FOES) if (foeAlive(f) && Math.hypot(f.x - nx, f.z - nz) < f.K.rad + 0.1 && ny > f.y && ny < f.y + f.K.ht) hit = true;
    if (!hit) { o.x = nx; o.y = ny; o.z = nz; continue; } const y = Math.max(floorAt(o.x, o.y + 0.1, o.z, 0.3), o.y - 3); THROWS.splice(i, 1);
    if (o.kind === 'smoke') { smokePuff(o.x, y, o.z, CLB.shodo ? 4.3 : 3.2, CLB.shodo ? 12 : 8); noise(o.x, y, o.z, 7, 'hit'); for (const f of FOES) if (foeAlive(f) && !f.mach && f.k !== 'l' && Math.hypot(f.x - o.x, f.z - o.z) < (CLB.shodo ? 3.6 : 2.6) && Math.abs(f.y - y) < 2) f.daze = Math.max(f.daze, 2.0); }
    else { fxAdd({ x: o.x, y: y + 0.4, z: o.z, k: 4, s: 1.2, s1: 3.2, l: 0.3, c: [190, 255, 235], a: 1 }); fxAdd({ x: o.x, y: y + 0.06, z: o.z, k: 1, flat: 1, s: 0.4, s1: 3.6, l: 0.45, c: [120, 255, 220], a: 0.9 }); fxSpark(o.x, y + 0.4, o.z, 30, [150, 255, 225], 9); fxLight(o.x, y + 0.8, o.z, 10, [1.4, 3.2, 2.6], 0.5); sfx('flash', o.x, y, o.z); noise(o.x, y, o.z, 13, 'hit'); for (const f of FOES) if (foeAlive(f) && f.k !== 'b' && Math.hypot(f.x - o.x, f.z - o.z) < 3.8 && Math.abs(f.y - y) < 2.6) { foeHit(f, 14, { kind: 'flask' }); f.daze = Math.max(f.daze, 3.6); f.wind = 0; f.tok = 0; } storyEvt('flask', o); }
  }
}

// ---------- 隠れる（掃除用具入れなど。二人とも入る） ----------
function hideIn(o) {
  if (PL.hid || plBusy()) return; PL.hid = o; PL.hidT = 0; PL.hidSeen = FOES.some(f => foeAlive(f) && f.st === 'fight' && f.k !== 'b' && (f.vis || f.lost < 0.8) && f.d < 14); hGo('loco', 'idle'); P.x = o.x; P.z = o.z; P.vx = P.vz = P.vy = 0; P.yaw = P.by = o.yaw; P.pitch = 0; P.eyeY = o.y + 1.42; ME.hidden = true; const m = mateH(); if (DUO.mode === 'follow') { m.hidden = true; m.P.x = o.ox; m.P.y = o.y; m.P.z = o.oz; m.PL.guard = false; } sfx('door', o.x, o.y + 1, o.z); storyEvt('hide');
}
function hideOut() { const o = PL.hid; if (!o) return; PL.hid = null; PL.moku = 0; o.lyaw = undefined; P.x = o.ox; P.z = o.oz; P.y = o.y; P.by = o.yaw; P.eyeY = o.y + 1.38; collide(P, CO); ME.hidden = false; const m = mateH(); if (m.hidden) { m.hidden = false; mateNear(m, true); } camReset(); sfx('door', o.x, o.y + 1, o.z); }
function hideTick(dt) {
  const h = PL.hid; PL.hidT += dt; P.eyeY = h.y + 1.42 + Math.sin(ST.t * 1.7) * 0.006; const lim = 0.62; let d = angD(P.yaw, h.yaw); if (Math.abs(d) > lim) P.yaw = h.yaw + clamp(d, -lim, lim); P.pitch = clamp(P.pitch, -0.35, 0.3); PL.sp = 0; PL.cr = 0; if (PL.hidT > 1 && PL.hp < PL.hpM * 0.5) plHeal(dt * 3); PL.hidMv = Math.max(0, PL.hidMv - dt * 0.12) + Math.abs(angD(P.yaw, h.lyaw === undefined ? P.yaw : h.lyaw)) * 0.8; h.lyaw = P.yaw; mokuso(dt);
  for (const f of FOES) { if (!foeAlive(f) || f.k === 'l') continue; f.peek = PL.hidSeen; if (!PL.hidSeen) { if (f.st === 'fight' && !f.lock) { f.vis = false; f.lost += dt; } continue; } if (f.st === 'fight') { f.lk = [h.ox, h.y, h.oz]; f.lost = Math.min(f.lost, 1); if (Math.hypot(f.x - h.ox, f.z - h.oz) < 1.5 && PL.hidT > 0.6) { PL.hidSeen = false; hideOut(); playerHit(10, f, 'spear'); return; } } }
  if (PL.hidT > 0.4 && (IN.take('act') || IN.take('jump') || IN.mz < -0.5)) hideOut();
}

// ============================================================
//  動きごとの 1 コマ
// ============================================================
// どの動きからでも移れる物。w = 許す物（j 跳ぶ・d かわす・a 打つ・g 受ける・b 弓）
function hCommon(I, w) {
  const h = ME; if (I.dodge && w.d && hDodge(I)) return true; if (I.jump && w.j && P.grounded) { hJump(); return true; }
  if (I.guard && w.g && lensOk()) { lensIn(); return true; }
  if (I.guard && w.g && SH.hasS && P.grounded && !PL.box) { if (PL.wep !== 1) plWep(1); hGuard(I); return true; }
  if (PL.wep === 2) { if (PL.box) return false; if (I.atk && w.b && amN() > 0) { hGo('bow'); PL.bow = 0.001; sfx('bdraw'); h.fight = 5; return true; } if (I.atkP && amN() <= 0) { sfx('no'); if (SH.am) amNext(); } return false; }
  if (I.atkP && w.a && SH.hasS && !PL.box) { hAtk('t1', I); h.fromPress = 1; return true; } return false;
}
const W_ALL = { j: 1, d: 1, a: 1, g: 1, b: 1 }, W_FAST = { j: 1, d: 1, g: 1 };
function hJump() { const h = ME; P.vy = CF.calm ? 5.6 : 6.6; P.grounded = false; PL.crouch = false; hGo('air', 'jump', { from: 0.40, fade: 0.07, rate: 0 }); h.an = 0; sfx('jump', P.x, P.y, P.z); }
function hDodge(I) {
  if (PL.dodge > 0 || PL.dcd > 0 || !P.grounded) return false; const m = wMag(I), y = m > 0.15 ? wYaw(I) : P.by + Math.PI; P.by = m > 0.15 ? y : P.by; ME.dv = [Math.sin(y) * 8.2, -Math.cos(y) * 8.2]; hGo('dodge', 'dash', { from: 0.32, fade: 0.05, rate: 1.4 }); PL.dodge = DODGE_T; PL.dcd = 0.60; PL.jd = 0; PL.crouch = false; ME.back = m <= 0.15; sfx('dodge', P.x, P.y + 1, P.z); return true;
}
function hGuard(I) { const h = ME; hGo('guard', 'guard', { from: 0.05, fade: 0.08, rate: 2.0 }); h.rel = 0; PL.guard = true; if (PL.gCd <= 0) PL.gT = 0; PL.gCd = 0.42; h.fight = 5; let b = null, bd = 6.5; for (const f of FOES) if (foeAlive(f) && f.st === 'fight') { const d = Math.hypot(f.x - P.x, f.z - P.z) - (f.wind > 0 ? 3 : 0); if (d < bd) { bd = d; b = f; } } if (b) h.ay = Math.atan2(b.x - P.x, -(b.z - P.z)); else h.ay = wMag(I) > 0.25 ? wYaw(I) : isAct() ? P.yaw : P.by; h.gf = b; P.by += clamp(angD(h.ay, P.by), -2.2, 2.2); sfx('gset', P.x, P.y + 1, P.z); }

const HS = {
  loco(h, I, dt) {
    if (hCommon(I, W_ALL) || wallTry(h, I, dt)) return; const S = CF_SP[CF.sp], m = wMag(I), cr = PL.cr; let v = 0; if (m > 0.06 && !(ST.freeze > 0)) { v = I.run && cr < 0.5 && m > 0.5 ? S[1] : S[0] * (FG.war > 0 && cr < 0.5 ? 1.12 : 1) * (m < 0.6 ? 0.5 : 1); v *= (1 - 0.46 * cr) * (I.sp || 1); if (I.v !== undefined) v = I.v; hTurn(wYaw(I), 13, dt); }
    hVel(m > 0.06 ? I.wx / m * v : 0, m > 0.06 ? I.wz / m * v : 0, 13, dt); if (I.face !== undefined && m <= 0.06) hTurn(I.face, 5, dt); hLoco(dt);
  },
  air(h, I, dt) {
    if (I.atkP && PL.wep === 1 && h.an < 1) { const q = TK[h.id].air; hGo('airatk', 'airtech', { from: q.a, fade: 0.08, rate: q.r[0] }); h.T = q; h.tk = 'air'; h.an = 1; h.hi = 0; h.sid++; h.fight = 5; h.tgt = plTarget(3.2, 1.6, wMag(I) > 0.25 ? wYaw(I) : P.by); P.vy = Math.max(P.vy, 2.6); PL.sw = { kind: 'air', t: 0, ip: null }; return; }
    const S = CF_SP[CF.sp], m = wMag(I), v = m > 0.06 ? (I.run ? S[1] : S[0]) : 0; if (m > 0.06) hTurn(wYaw(I), 7, dt); hVel(m > 0.06 ? I.wx / m * v : 0, m > 0.06 ? I.wz / m * v : 0, 3.5, dt); const g = h.g; if (!g) return; const u = P.vy > 0 ? 0.46 + 0.27 * (1 - clamp(P.vy / 6.6, 0, 1)) : 0.73 + 0.27 * clamp(-P.vy / 7.5, 0, 1); g.t += (u - g.t) * (1 - Math.exp(-dt * 20)); g.rate = 0;
  },
  dodge(h, I, dt) {
    const k = clamp(PL.dodge / DODGE_T, 0, 1), d = h.dv; P.vx = d[0] * (0.35 + 0.75 * k); P.vz = d[1] * (0.35 + 0.75 * k); if (Math.random() < dt * 46) { const c = h.c; fxAdd({ x: P.x + rr1(0.25), y: P.y + 0.3 + Math.random() * 1.0, z: P.z + rr1(0.25), vx: d[0] * 0.15, vz: d[1] * 0.15, k: 2, s: 0.05, s1: 0.01, len: 0.10, l: 0.22, c, a: 0.8 }); }
    if (I.atkP) h.q = 0.35; if (PL.dodge > 0) return; if (h.q > 0 && PL.wep === 1) { hAtk('t1', I); return; } if (hCommon(I, W_ALL)) return; P.vx *= 0.5; P.vz *= 0.5; hGo('loco'); hPlay(wMag(I) > 0.1 ? 'run' : h.fight > 0 ? 'stance' : 'idle', { fade: 0.16 });
  },
  guard(h, I, dt) {
    const g = h.g, G0 = HERO[h.id].gT; if (h.gf && foeAlive(h.gf)) h.ay = Math.atan2(h.gf.x - P.x, -(h.gf.z - P.z)); hTurn(h.ay, 10, dt); const m = wMag(I), v = m > 0.1 ? CF_SP[CF.sp][0] * 0.22 : 0; hVel(m > 0.1 ? I.wx / m * v : 0, m > 0.1 ? I.wz / m * v : 0, 11, dt);
    if (!h.rel) { if (g && g.t >= G0) { g.rate = 0; g.t = G0 + 0.022 * (1 + Math.sin(ST.t * 4.2)); } if (hCommon(I, PL.counter > 0 ? { j: 1, d: 1, a: 1 } : { d: 1, j: 1, a: 1 })) return; if (!I.guard && h.sT > 0.14) { h.rel = 1; PL.guard = false; if (g) hPlay('guard', { from: 1.42, fade: 0.10, rate: 1.5 }); } } else { if (hCommon(I, W_ALL)) return; if (m > 0.1 || h.sT > 0.75 || !g || g.t > 1.95) { hGo('loco'); } }
  },
  atk(h, I, dt) {
    const q = h.T, g = h.g, C = g.m.cuts, a = C[0][0], b = C[C.length - 1][1], hvy = q.kind === 'heavy'; PL.sw && (PL.sw.t += dt); if (I.atkP && h.sT > 0.06) { h.q = 0.42; h.jb = 0; } else if (h.q > 0) h.q -= dt; if (I.jump) { h.jb = 0.7; h.q = 0; } else if (h.jb > 0) h.jb -= dt; g.rate = g.t < a - 0.02 ? q.r[0] : g.t < b ? q.r[1] : q.r[2];
    hVel(0, 0, 14, dt); if (g.t < a + 0.03) hAim(h, q, a, dt); if (I.dodge && !hvy && hDodge(I)) return;
    if (h.swd < q.dmg.length && g.t >= C[Math.min(h.swd, C.length - 1)][0] - 0.03) { h.swd++; sfx(hvy || q.last ? 'swing2' : 'swing', P.x, P.y + 1, P.z); }
    while (h.hi < q.dmg.length && g.t >= C[Math.min(h.hi, C.length - 1)][0] + (C[Math.min(h.hi, C.length - 1)][1] - C[Math.min(h.hi, C.length - 1)][0]) * 0.42) { plCut(q, h.hi++, h.tk); if (h.st !== 'atk') return; }
    if (hvy && h.i === 0 && g.t > a && g.t < b && Math.random() < dt * 40) { const e = Math.random() * 6.283; fxAdd({ x: P.x + Math.cos(e) * 1.9, y: P.y + 0.15, z: P.z + Math.sin(e) * 1.9, vy: 1.6, k: 7, s: 0.07, s1: 0.01, l: 0.6, c: [255, 90, 110], a: 0.9, vr: 6 }); }
    if (g.t > b + 0.04) {
      if (h.jb > 0 && P.grounded) { h.jb = 0; hJump(); return; }      // 打っているあいだに押した「跳ぶ」は、打ち終わりに
      // 押しつづけていたら、ためる。押しなおしていたら、次の技へ
      if (I.atk && h.held > 0.30 && !hvy && h.q <= 0) { hCharge(h); return; } if (h.q > 0 && !hvy) { h.q = 0; hAtk(h.tk === 't1' ? 't2' : h.tk === 't2' ? 't3' : 't1', I); return; } if (hCommon(I, W_FAST)) return; if (g.t > b + (hvy ? 0.42 : 0.20) && wMag(I) > 0.1) { hGo('loco'); return; } if (h.q > 0 && hvy && g.t > b + 0.3) { hAtk('t1', I); return; }
    } if (g.t >= g.m.dur - 0.03) { hGo('loco'); hPlay('stance', { fade: 0.2 }); }
  },
  // ためる：打つボタンを押しつづける。たまってからはなすと、大技
  chg(h, I, dt) {
    const q = TK[h.id].hv, g = h.g; hVel(I.wx * 1.1, I.wz * 1.1, 10, dt); const t = plTarget(5, 1.6, wMag(I) > 0.25 ? wYaw(I) : isAct() ? P.yaw : P.by); hTurn(t ? Math.atan2(t.x - P.x, -(t.z - P.z)) : wMag(I) > 0.25 ? wYaw(I) : isAct() ? P.yaw : P.by, 7, dt); if (g.t >= q.hold) { g.rate = 0; g.t = q.hold + 0.012 * Math.sin(ST.t * 30) * (PL.rdy ? 1 : 0.3); } PL.chg += dt; h.fight = 5;
    if (Math.random() < dt * (PL.rdy ? 34 : 16)) { const e = Math.random() * 6.283, r = 1.1; fxAdd({ x: P.x + Math.cos(e) * r, y: P.y + 0.3 + Math.random() * 1.2, z: P.z + Math.sin(e) * r, vx: -Math.cos(e) * 3, vz: -Math.sin(e) * 3, k: 0, s: 0.06, s1: 0.01, l: 0.32, c: h.c, a: 0.9 }); }
    if (PL.chg > 0.40 && !PL.rdy) { PL.rdy = true; sfx('chg', P.x, P.y + 1, P.z); fxAdd({ x: P.x, y: P.y + 1.1, z: P.z, k: 4, s: 0.4, s1: 1.5, l: 0.28, c: h.c, a: 1 }); if (g) g.hot = 0.35; }
    if (hCommon(I, { d: 1, j: 1, g: 1 })) return; if (I.atk) return; if (!PL.rdy) { hAtk('t1', I); return; }
    if (h.i === 1) { hThru(h, I); return; } const y = P.by; hGo('atk'); h.st = 'atk'; h.T = q; h.tk = 'hv'; h.q = 0; h.hi = 0; h.swd = 0; h.sid++; h.tgt = null; h.ay = y; g.rate = q.r[0]; PL.sw = { kind: 'hv', t: 0, ip: null }; if (isAct()) hudShout(q.nm, 1);
  },
  // 蒼の大技：まっすぐ、かけぬけて斬る
  thru(h, I, dt) {
    const g = h.g, q = TK.aoi.hv, T = 0.27, v = h.sT < T ? 15.5 : 15.5 * Math.exp(-(h.sT - T) * 16), p0 = [P.x, P.z]; P.vx = Math.sin(P.by) * v; P.vz = -Math.cos(P.by) * v; h.from = p0; PL.sw && (PL.sw.t += dt); g.rate = g.t < 0.70 ? 1.5 : 1.25; if (h.sT < T + 0.06) h.cut = 1; if (hvTrail(h, dt)) { } if (h.sT > 0.62) { if (I.atkP) { hAtk('t1', I); return; } if (hCommon(I, W_FAST)) return; if (wMag(I) > 0.1 && h.sT > 0.72) { hGo('loco'); return; } } if (g.t >= g.m.dur - 0.03 || h.sT > 1.3) { hGo('loco'); hPlay('stance', { fade: 0.2 }); }
  },
  airatk(h, I, dt) {
    const q = h.T, g = h.g; PL.sw && (PL.sw.t += dt); if (!P.grounded) { if (h.tgt && foeAlive(h.tgt) && g.t < 0.85) { const f = h.tgt, a = Math.atan2(f.x - P.x, -(f.z - P.z)), d = Math.hypot(f.x - P.x, f.z - P.z) - f.K.rad - q.near; hTurn(a, 9, dt); const v = clamp(d * 6, 0, 6); hVel(Math.sin(P.by) * v, -Math.cos(P.by) * v, 9, dt); } P.grav = g.t < 1.0 ? 0.42 : 1.15; g.rate = g.t < 1.02 ? (g.t < 0.58 ? q.r[0] : q.r[1]) : 0; while (h.hi < 3 && g.t >= q.at[h.hi]) { if (!h.hi) sfx('swing2', P.x, P.y + 1, P.z); plCut(q, h.hi++, 'air'); if (h.st !== 'airatk') return; } return; }
    hVel(0, 0, 14, dt); g.rate = 1.3; if (I.atkP && g.t > q.land + 0.06) { hAtk('t2', I); return; } if (g.t > q.land + 0.12) { if (hCommon(I, W_ALL)) return; if (g.t > q.land + 0.26 && wMag(I) > 0.1) { hGo('loco'); return; } if (g.t >= g.m.dur - 0.03) { hGo('loco'); hPlay('stance', { fade: 0.2 }); } }
  },
  bow(h, I, dt) {
    const m = wMag(I), v = m > 0.06 ? CF_SP[CF.sp][0] * 0.62 : 0, y = isAct() ? P.yaw : h.ay || P.by; hTurn(y, 12, dt); hVel(m > 0.06 ? I.wx / m * v : 0, m > 0.06 ? I.wz / m * v : 0, 12, dt); hLoco(dt); h.fight = 5; if (I.dodge && hDodge(I)) return; if (I.guard) { if (lensOk()) lensIn(); else { plWep(1); hGuard(I); } return; }
    if (I.atk && amN() > 0) { const o = PL.bow; PL.bow = Math.min(1, PL.bow + dt / (CLB.kyudo ? 0.55 : 0.72)); if (o < 1 && PL.bow >= 1) sfx('bfull'); } else if (PL.bow > 0) { if (PL.bow > 0.22) arrowShoot(PL.bow); PL.bow = 0; h.sT = 0; } else if (h.sT > 0.35) { if (I.atkP && amN() <= 0) sfx('no'); if (h.sT > 0.9 || I.jump) { if (I.jump) { hJump(); return; } hGo('loco'); } }
  },
  hurt(h, I, dt) { hVel(0, 0, 6, dt); if (h.sT > 0.30 && hCommon(I, { d: 1, g: 1 })) return; if (h.sT > 0.42) { if (hCommon(I, W_ALL)) return; if (wMag(I) > 0.1 || h.sT > 0.7) { hGo('loco'); hPlay('stance', { fade: 0.2 }); } } },
  down(h, I, dt) { hVel(0, 0, 5, dt); if (PL.dead) return; if (h.sT > 0.85) hGo('up', 'recover', { from: 0.25, fade: 0.14, rate: 1.9 }); },
  up(h, I, dt) { hVel(0, 0, 10, dt); if (h.sT > 0.62 && (hCommon(I, W_ALL) || wMag(I) > 0.1)) { if (h.st === 'up') hGo('loco'); return; } if (h.g.t >= h.g.m.dur - 0.05) hGo('loco'); },
  // しぐさ（道具を投げる・見せ場の動き）
  act(h, I, dt) { hVel(0, 0, 12, dt); h.lock = (h.lock || 0) - dt; if (h.lock <= 0) { if (hCommon(I, W_ALL)) return; if (wMag(I) > 0.1) { hGo('loco'); return; } } if (!h.g.m.loop && h.g.t >= h.g.m.dur - 0.03) { hGo('loco'); hPlay('idle', { fade: 0.25 }); } },
};
function hCharge(h) { const q = TK[h.id].hv; hGo('chg', q.id, { from: q.a, fade: 0.14, rate: 1.2 }); PL.chg = 0; PL.rdy = false; }
function hThru(h, I) { const q = TK.aoi.hv, t = plTarget(6, 0.9, wMag(I) > 0.25 ? wYaw(I) : P.by); if (t) P.by = Math.atan2(t.x - P.x, -(t.z - P.z)); hGo('thru'); h.T = q; h.tk = 'hv'; h.sid++; h.hi = 0; h.g.rate = 1.5; PL.sw = { kind: 'hv', t: 0, ip: null }; PL.inv = Math.max(PL.inv, 0.42); sfx('swing2', P.x, P.y + 1, P.z); if (isAct()) hudShout(q.nm, 1); for (let i = 0; i < 10; i++) fxAdd({ x: P.x + rr1(0.4), y: P.y + 0.2 + Math.random() * 1.1, z: P.z + rr1(0.4), vx: Math.sin(P.by) * 6, vz: -Math.cos(P.by) * 6, k: 2, s: 0.06, s1: 0.01, len: 0.14, l: 0.3, c: h.c, a: 0.9 }); }
function hvTrail(h, dt) { if (h.sT > 0.34) return false; for (let i = 0; i < 2; i++) fxAdd({ x: P.x + rr1(0.2), y: P.y + 0.35 + Math.random() * 0.9, z: P.z + rr1(0.2), k: 0, s: 0.16, s1: 0.02, l: 0.34, c: h.c, a: 0.6 }); return true; }
// 打つ前：相手に体を向けて、間合いへふみこむ
function hAim(h, q, a, dt) {
  const f = h.tgt && foeAlive(h.tgt) ? h.tgt : null; if (f) { const dx = f.x - P.x, dz = f.z - P.z, l = Math.hypot(dx, dz), w = l - f.K.rad * 0.7 - q.near; hTurn(Math.atan2(dx, -dz), 15, dt); if (w > 0.03 && l > 0.01) { const left = Math.max(0.05, (a - h.g.t) / h.g.rate), v = Math.min(8.5, w / left * 1.1), m = Math.min(w, v * dt); bodyMove(dx / l * m, dz / l * m); } } else if (h.ay !== null && h.ay !== undefined) hTurn(h.ay, 15, dt);
}

// ---------- 上下の動き（跳ぶ・落ちる・段） ----------
function hVert(dt) {
  const h = ME, v0 = P.vy, y0 = P.y, was = P.grounded, gk = 22 * (h.st === 'airatk' ? P.grav || 1 : 1); P.vy -= gk * dt; let ny = P.y + (v0 + P.vy) * 0.5 * dt;                  // 速さの平均で進める（コマの長さがちがっても、同じ高さまで跳ぶ）
  if (P.vy > 0 && ny + PH > CO.ceil) { ny = CO.ceil - PH; P.vy = 0; } let hit = 0;
  if (P.vy > 0) { P.grounded = false; const up = CO.floor - ny; if (up > 0) { ny = CO.floor; if (up > 0.012) h.sy = clamp(h.sy - up, -0.4, 0.4); } }      // 上がっている途中は、着地にしない。段のふちに足がかかったら、段の上へ乗せて、そのまま跳びつづける（着地にすると、「空中」の動きから出られなくなる）
  else if (ny <= CO.floor) { if (!was) { hit = Math.max(0, -v0); const up = CO.floor - y0; if (up > 0.012) h.sy = clamp(h.sy - up, -0.4, 0.4); } ny = CO.floor; P.vy = 0; P.grounded = true; } else if (was && ny - CO.floor < 0.45) { ny = CO.floor; P.vy = 0; } else P.grounded = false; P.y = ny;
  if (P.y < -40) { tp(SPAWN.x, SPAWN.y, SPAWN.z, SPAWN.yaw); return; } if (was && P.grounded) { const d = P.y - y0; if (Math.abs(d) > 0.012 && Math.abs(d) < 0.5) h.sy = clamp(h.sy - d, -0.4, 0.4); }
  if (!P.grounded && was && P.vy <= 0 && ['loco', 'guard', 'act', 'bow', 'dodge', 'wall', 'drag', 'lens'].includes(h.st) && h.st !== 'dodge') { hGo('air', 'jump', { from: 0.80, fade: 0.16, rate: 0 }); h.an = 0; }
  if (P.grounded && (!was || h.st === 'air')) { const big = hit > 9.6; if (h.st === 'airatk') {      // 足がついたら、落ちてきた速さに関係なく、「空中」を終える
     h.g.play('airtech', { from: Math.max(h.g.t, h.T.land - 0.01), fade: 0.07, rate: 1.2 }); h.hi = 9; } else if (h.st === 'air') { const mv = wMag(h.I) > 0.1; hGo('loco'); if (big && !mv) { hPlay('land', { from: 0.335, fade: 0.05, rate: 1.35 }); h.hold = 0.55; } else if (mv) hPlay('run', { fade: 0.10 }); else { hPlay('jump', { from: 1.07, fade: 0.05, rate: 1.35 }); h.hold = 0.30; } }
    if (hit > 5.5) sfx('land', P.x, P.y, P.z); if (hit > 0 && (!ST.indoor || big)) for (let i = 0; i < 5; i++) { const e = Math.random() * 6.283; fxAdd({ x: P.x, y: P.y + 0.05, z: P.z, vx: Math.cos(e) * 1.1, vy: 0.3, vz: Math.sin(e) * 1.1, dr: 2, k: 3, s: 0.12, s1: 0.4, l: 0.5, c: [214, 200, 176], add: 0, a: 0.22, rot: Math.random() * 6 }); } }
}

// 点の真下の床（体の太さは考えない）。いまの足もと y の、上 0.5 m から下 0.46 m までに無ければ、y をそのまま返す
function floorPt(x, y, z) {
  let f = terrainY(x, z); if (f > y + 0.5) f = -1e9; const a = SOL.a, l = GRID.get((Math.floor(x / CELL) + 2048) * 4096 + (Math.floor(z / CELL) + 2048));
  if (l) for (let j = 0; j < l.length; j++) { const o = l[j] * 6, t = a[o + 4]; if (t > f && t <= y + 0.5 && x > a[o] && x < a[o + 3] && z > a[o + 2] && z < a[o + 5]) f = t; }
  return f < y - 0.46 ? y : f;
}
// 体を描く高さの目あて（足もとの高さとの差）。足もとは、体の太さ（半径 0.3 m）にかかる、いちばん高い床なので、下りるときは、1 段上のふちに支えられたままになる。
// 進む先が上り段でなければ、体のまん中の下の床へ下げる。ならす分だけおくれるので、進む向きに少し先の床を見る
function syGoal(h) {
  if (!P.grounded) return h.sg = 0; const v = Math.hypot(P.vx, P.vz); if (v < 0.3) { const c = floorPt(P.x, P.y, P.z) - P.y; return h.sg = h.sg < -0.03 && c < -0.03 ? c : 0; } const ux = P.vx / v, uz = P.vz / v; if (floorPt(P.x + ux * 0.32, P.y, P.z + uz * 0.32) > P.y - 0.03) return h.sg = 0;
  const k = Math.min(0.40, v * 0.04); return h.sg = Math.min(0, floorPt(P.x + ux * k, P.y, P.z + uz * k) - P.y);
}

// ---------- 1 人ぶん、1 コマ ----------
function stepHero(h, dt) {
  const s = PL, I = h.I, x0 = P.x, z0 = P.z; h.sT += dt; h.fight = Math.max(0, FG.war > 0 && h.fight > 0 ? Math.max(h.fight, 2) - 0 * dt : h.fight - dt); if (h.shot > 0) h.shot -= dt; h.cut = 0; h.from = null; const g = h.g; if (!g) return;
  if (PL.dodge > 0) { PL.dodge -= dt; if (PL.dodge <= 0) { PL.dodge = 0; PL.jd = 0; } }
  HS[h.st](h, I, dt); bodyMove(P.vx * dt, P.vz * dt); if (h.cut && h.from) { const n = plCut(h.T, 0, 'hv', h.from); if (n) h.hi += n; }
  const d = g.tick(dt); if ((d[0] || d[1]) && P.grounded) { const sy = Math.sin(P.by), cy = Math.cos(P.by); bodyMove(-d[0] * cy + d[1] * sy, -d[0] * sy - d[1] * cy); }
  hVert(dt); const mv = Math.hypot(P.x - x0, P.z - z0) / Math.max(dt, 1e-4); s.sp += (Math.min(mv, 9) - s.sp) * Math.min(1, dt * 14); hStep(dt);
  // 目の高さ（敵が見る所・音の中心）
  const ty = P.y + 1.38 - 0.48 * s.cr + (h.lift || 0), e = ty - P.eyeY; P.eyeY = Math.abs(e) > 1.5 ? ty : P.eyeY + e * (1 - Math.exp(-dt / 0.05));
  // 体のかたむきと、段をならす分
  const turn = angD(P.by, h.by0 === undefined ? P.by : h.by0) / Math.max(dt, 1e-3); h.by0 = P.by; const wl = h.st === 'loco' ? clamp(turn * 0.028, -0.15, 0.15) * clamp(s.sp / 4, 0, 1) : 0; h.lean += (wl - h.lean) * (1 - Math.exp(-dt * 8)); const wp = h.st === 'loco' && s.sp > 4.2 ? 0.07 : 0; h.pit += (wp - h.pit) * (1 - Math.exp(-dt * 7)); const sg = syGoal(h); h.sy += (sg - h.sy) * (1 - Math.exp(-dt * 14)); if (!sg && Math.abs(h.sy) < 0.001) h.sy = 0; g.hot = Math.max(0, (g.hot || 0) - dt * 2.6); if (g.spin) { const k = g.spin > 0 ? 1 : -1, v = Math.max(1.5, Math.abs(g.spin) * 6.5) * dt; g.spin = Math.abs(g.spin) <= v ? 0 : g.spin - k * v; }
}
// 時間で変わる力（二人とも）
function plCount(dt) {
  const s = PL, act = isAct(); s.gT += dt; s.gCd = Math.max(0, s.gCd - dt); s.inv = Math.max(0, s.inv - dt); s.dcd = Math.max(0, s.dcd - dt); s.hurt = Math.max(0, s.hurt - dt * 1.3); s.kick *= Math.exp(-dt * 7); s.sheath = Math.max(0, s.sheath - dt * 4); s.use = Math.max(0, s.use - dt); s.calmT += dt; s.arrT += dt; if (s.counter > 0) s.counter -= dt;
  if (s.dead) { s.deadT += dt; return; } const cr = s.crouch && P.grounded && !['atk', 'thru', 'dodge', 'guard', 'chg', 'hurt', 'down', 'up'].includes(ME.st) ? 1 : 0; s.cr += clamp(cr - s.cr, -dt * 6, dt * 6);
  if ((s.lightT -= dt) <= 0) { s.lightT = 0.2; const g = gvAt(P.x, P.eyeY, P.z), n = ENVC.T ? ENVC.T.id : 'noon'; s.light = clamp((g[0] + g[1] * 0.4) * (n === 'night' ? 0.35 : n === 'evening' ? 0.8 : 1.1) + g[2] * 0.6 + 0.12, 0.15, 1); }
  // 休んでいる方は、少しずつもどる
  if (act) { if (FG.war === 0 && s.calmT > 5 && s.hp < s.hpM * 0.55) plHeal(dt * 4); } else if (s.hp < s.hpM && s.calmT > 2) plHeal(dt * (FG.war ? 2.2 : 7));
}

// ---------- 操作 → したいこと ----------
function duoInput(dt) {
  const h = H[ACT], I = h.I, s = PL, f = IN.mz, r = IN.mx, sy = Math.sin(P.yaw), cy = Math.cos(P.yaw); P.pitch = clamp(P.pitch, -1.2, 1.1); I.wx = sy * f + cy * r; I.wz = -cy * f + sy * r; I.run = IN.run; I.guard = IN.guard; I.jump = I.dodge = I.atkP = false; I.face = undefined; I.sp = 1;
  h.held = IN.atk ? (h.held || 0) + dt : 0; I.atk = IN.atk; if (ST.mode !== 'story') { I.atk = I.guard = false; IN.q.atk = 0; } if (s.dead || s.hid) return;
  if (h.st === 'lens') { if (IN.q.swap > 0 && duoCan() && !FOES.some(q => foeAlive(q) && !foeOut(q) && q.k !== 'b')) { IN.take('swap'); lensOut(true); hGo('loco'); duoSwap(); return; }      // ねらう敵がいないときは、のぞいたまま入れかわる
    I.atkP = IN.take('atk'); if (IN.take('am')) amNext(); if (IN.take('jump')) I.jump = true; if (IN.take('crouch')) { s.crouch = !s.crouch; sfx('cloth'); } if (IN.crouch !== undefined && IN.bot) s.crouch = !!IN.crouch; return; }
  if (IN.take('swap')) duoSwap(); if (ST.mode === 'story') { if (IN.take('box')) boxToggle(); if (IN.take('am') && s.wep === 2) amNext(); if (IN.take('codec')) codecOpen(); if (IN.take('w1')) plWep(1); if (IN.take('w2')) plWep(2); if (IN.take('wnext')) plWep(s.wep === 1 ? 2 : 1); if (IN.take('smoke')) plThrow('smoke'); if (IN.take('flask')) plThrow('flask'); if (IN.take('issen')) linkGo(); I.atkP = IN.take('atk'); if (s.box && (I.atkP || I.guard)) { const z = I.atkP && !!s.ipF && SH.hasS; boxOff(z); I.atkP = z; } }
  if (IN.take('crouch')) { if (s.box) boxOff(); s.crouch = !s.crouch; sfx('cloth'); } if (IN.crouch !== undefined && IN.bot) s.crouch = !!IN.crouch;
  // 跳ぶ・かわす：敵が近いとき、動きながらなら、かわす（地面を走る光が来ているときは、跳ぶ）
  if (IN.jq !== undefined) IN.jq -= dt; if (IN.take('jump')) { if (s.box) boxOff(); IN.jq = 0.16; } if (IN.jq > 0 && P.grounded) {
    const near = ST.mode === 'story' && FOES.some(q => q.st === 'fight' && foeAlive(q) && Math.hypot(q.x - P.x, q.z - P.z) < (q.k === 'b' ? 9 : 5.2)), wave = BOSS.hands || BOSS.waves.some(w => { const d = Math.hypot(P.x - w.x, P.z - w.z); return d > w.r - 0.5 && d < w.r + 5; });
    if (near && !wave && wMag(I) > 0.3) { if (s.dcd <= 0) { I.dodge = true; IN.jq = 0; } } else { I.jump = true; IN.jq = 0; }
  }
}

// ---------- 入れかわる ----------
function duoCan() { const o = H[ACT], n = H[ACT ^ 1]; return !(ST.cine || o.PL.hid || DUO.lock || ST.panel || n.PL.dead || !n.on || n.hidden || DUO.link || DUO.mode === 'off'); }
function duoSwap(force) {
  if (!force && !duoCan()) { sfx('no'); return false; } const o = H[ACT], n = H[ACT ^ 1], far = Math.hypot(o.P.x - n.P.x, o.P.z - n.P.z) > 16 || Math.abs(o.P.y - n.P.y) > 2.6; if (far && DUO.mode === 'follow') mateNear(n, true);
  n.P.yaw = o.P.yaw; n.P.pitch = o.P.pitch; if (DUO.mode === 'post') { n.P.yaw = n.vy === undefined ? n.P.by : n.vy; o.vy = o.P.yaw; } CAM.from = CAM.eye.slice(); CAM.fy = CAM.yaw; CAM.ft = far && DUO.mode === 'post' ? 0 : 0.30; ACT ^= 1; ME = n; P = n.P; PL = n.PL; o.I = mkI(); n.I = mkI(); o.PL.crouch = n.PL.crouch = o.PL.crouch; o.held = 0; if (n.PL.wep !== o.PL.wep && FG.war === 0) n.PL.wep = o.PL.wep;
  if (['bow', 'chg', 'wall', 'drag', 'lens', 'lull'].includes(o.st)) withHero(o, () => hGo('loco', 'idle')); DUO.swT = 0; DUO.trail.length = 0; if (DUO.mode === 'post') { DUO.post = [o.P.x, o.P.y, o.P.z, o.P.by]; camReset(); ST.room = undefined; }
  n.fight = Math.max(n.fight, FG.war ? 3 : 0); if (n.g) n.g.hot = 0.75; sfx('swap'); fxAdd({ x: P.x, y: P.y + 0.06, z: P.z, k: 1, flat: 1, s: 0.3, s1: 1.7, l: 0.42, c: n.c, a: 1 }); fxSpark(P.x, P.y + 0.9, P.z, 14, n.c, 4); fxLight(P.x, P.y + 1.1, P.z, 5, n.i ? [0.8, 1.6, 2.8] : [2.8, 0.9, 0.9], 0.3); if (typeof hudSwap === 'function') hudSwap(); storyEvt('swap', n.i); return true;
}

// ---------- 毎コマ（tickGame から） ----------
function duoTick(dt) {
  if (ST.freeze > 0) ST.freeze -= dt;
  const A = H[ACT], B = H[ACT ^ 1]; DUO.swT += dt; duoInput(dt);
  if (DUO.fall > 0) { DUO.fall -= dt; if (DUO.fall <= 0) { DUO.fall = 0; if (H[ACT].PL.dead && !H[ACT ^ 1].PL.dead) { const nm = H[ACT].nm; duoSwap(true); hudShout(nm + 'が、たおれた！', 3); tipOnce('raise', nm + 'が、たおれた', 'そばへ行くと、手をかして起こせるよ。しばらく待てば、自分でも立ちあがる', 'act'); } } }
  withHero(A, () => plCount(dt)); withHero(B, () => plCount(dt)); if (DUO.link) { linkTick(dt); return; }
  if (PL.hid) { hideTick(dt); if (A.g) A.g.tick(dt); return; }
  stepHero(H[ACT], dt); trailPush(); const m = H[ACT ^ 1]; if (m.on && DUO.mode !== 'off') withHero(m, () => { mateThink(m, H[ACT], dt); stepHero(m, dt); });
  // うしろから打てるときの印（消えてから 0.2 秒までは、ふりむかれても一撃になる）
  PL.ipF = null; PL.ipT = Math.max(0, (PL.ipT || 0) - dt); if (PL.wep === 1 && !PL.dead) { const f = plTarget(2.5, 1.5); if (f && plBack(f)) { PL.ipF = PL.ipL = f; PL.ipT = 0.2; } }
  if (SH.hasB && SH.arr < 4 && PL.arrT > 2.4) { SH.arr++; PL.arrT = 0; }
}
// 見せ場のあいだ：体は止めて、息だけ続ける
function duoStill(dt) {
  for (const h of H) if (h.on && h.g) withHero(h, () => {
    h.sT += dt; const G = h.g; G.hot = Math.max(0, (G.hot || 0) - dt * 2.6); if (DUO.stage) {                // 見せ場・会話：台本（stageAct・stageGo）の動きを、そのまま進める。一度きりの動きは、終わったら立つ
      G.tick(dt); if (!G.m.loop && G.t >= G.m.dur - 0.03 && !['down', 'win', 'guard'].includes(G.m.id)) { hGo('act'); hPlay('idle', { fade: 0.28 }); h.lock = 9; } h.sy *= Math.exp(-dt * 14); return;
    }
    P.vx = P.vz = 0; PL.sp += (0 - PL.sp) * Math.min(1, dt * 10); PL.cr += clamp(0 - PL.cr, -dt * 6, dt * 6); PL.guard = false; if (PL.dead) { G.tick(dt); return; }
    if (['loco', 'bow', 'guard', 'chg', 'air', 'wall', 'drag', 'lull', 'lens'].includes(h.st) && P.grounded) { if (h.st !== 'loco') hGo('loco'); if (G.m.id !== 'idle') hPlay('idle', { fade: 0.24 }); G.rate = 1; }
    G.tick(dt); if (!P.grounded) { bodyMove(0, 0); hVert(dt); } if (!G.m.loop && G.t >= G.m.dur - 0.03 && h.st !== 'down') { hGo('loco'); hPlay('idle', { fade: 0.25 }); } h.sy *= Math.exp(-dt * 14);
  });
}
// 場所を変えたあと：相棒も、となりへ
function duoSettle() { DUO.trail.length = 0; const a = H[ACT], b = H[ACT ^ 1]; for (const h of H) { h.sy = h.sg = 0; h.lean = h.pit = 0; h.by0 = undefined; h.P.vx = h.P.vz = h.P.vy = 0; if (h.g) h.g.cut = 1; } a.P.by = a.P.yaw; b.P.yaw = a.P.yaw; if (a.st === 'air' || a.st === 'airatk') withHero(a, () => hGo('loco', 'idle', { fade: 0 })); if (DUO.mode !== 'post') mateNear(b, true, true); camReset(); }

'use strict';
// ============================================================
//  k_alert.js : 警戒の段階・通報と増援・手分けした捜索・レーダー
//    alOn({ rein, max, kind })  場面が使い始める。rein = 増援の出る所 [[x, y, z, 向き°, '場所の名'], …]、max = 増援の回数
//    AL.ph  0 平常 → 3 発見（だれかに見つかった）→ 2 捜索（見失った。手分けして、かくれ場所を調べる）→ 1 注意（見る目がきびしい）→ 0
//      発見のあいだ、一人が のろし を上げて「通報」する（AL.call）。矢・けむり・ひと打ちで止められる。とどくと、増援が来る
//    レーダー（右下の丸い地図）：敵の目のとどく範囲。いまの姿勢で「本当に見つかる距離」を、壁で切って描く
//  戦いだけの場面では使わない（AL.on = 0。前と同じ動き）
// ============================================================
const AL = { on: 0, ph: 0, t: 0, T0: 1, T: 0, n: 0, call: null, cd: 0, wave: 0, max: 1, rein: null, kind: null, lost: 0, chime: 0, off: 0, rings: [], see: 1, spd: 1, last: null, hq: [], up: 0, fl: 0, cuts: 0, jam: 0 };
const AL_N = ['平常', '注意', '捜索', '発見'], AL_C = ['#62e2b6', '#ffd25a', '#ff9a4a', '#ff5560'];
const alEase = () => Math.min(3, (ST.story && ST.story.ease) || 0);

function alOn(o) { o = o || {}; alOff(); AL.on = 1; AL.rein = o.rein || null; AL.max = o.max === undefined ? 1 : o.max; AL.kind = o.kind || ['h', 'h']; AL.cd = 2.6; }
function alOff() { AL.on = AL.ph = AL.t = AL.T = AL.n = AL.wave = AL.lost = AL.chime = AL.off = AL.up = AL.fl = AL.cuts = AL.jam = 0; AL.see = AL.spd = 1; AL.call = null; AL.last = null; AL.hq.length = 0; AL.rings.length = 0; for (let i = FOES.length - 1; i >= 0; i--) if (FOES[i].tmp) FOES.splice(i, 1); }
// その場所の名（増援の来る所を、四角が言うとき）
function placeName(x, y, z) { let b = null, a = 1e9; for (const r of ROOMS) { if (isOut(r) || x < r.x0 || x > r.x1 || z < r.z0 || z > r.z1 || Math.abs(r.y - y) > 1.6) continue; const s = (r.x1 - r.x0) * (r.z1 - r.z0); if (s < a) { a = s; b = r; } } return !b ? '外' : /階段/.test(b.name) ? '階段' : b.pass ? b.bld + 'の廊下' : b.name; }

function alPhase(n) {
  const o = AL.ph, e = alEase(); if (o === n) return; AL.ph = n; AL.see = [1, 1.14, 1.08, 1][n]; AL.spd = [1, 1.16, 1.2, 1][n]; AL.T = 0; AL.fl = 1;
  if (n === 3) { AL.n++; AL.cd = 2.6 + e * 1.2; AL.lost = 0; AL.last = [P.x, P.y, P.z]; sfx('al3'); storyEvt('found'); tipOnce('al3', '見つかった！', 'で しゃがんで、見えない所へ。だれにも見られずにいると、敵は「捜索」にうつる。のろしを上げて通報している敵は、矢や けむりで止められるよ', 'crouch'); }
  else if (n === 2) { AL.t = AL.T0 = 16 - 2.4 * e; AL.call = null; sfx('al2'); alHunt(); if (o === 3) tipOnce('al2', '捜索がはじまった', '敵が、手分けしてさがしている。かくれ場所の中も、調べに来る。前に立たれたら、じっと動かないで', 'act'); }
  else if (n === 1) { AL.t = AL.T0 = 22 - 3 * e; sfx('al1'); for (const f of FOES) if (f.st === 'hunt') foeBack(f); }
  else { sfx('al0'); if (o === 3) toast('あたりは、しずかになった', ''); }
}
function alTick(dt) {
  for (let i = AL.rings.length - 1; i >= 0; i--) if ((AL.rings[i].t += dt) > 1) AL.rings.splice(i, 1);
  for (let i = FOES.length - 1; i >= 0; i--) if (FOES[i].gone) FOES.splice(i, 1);
  if (AL.chime > 0) AL.chime = Math.max(0, AL.chime - dt); if (AL.off > 0) AL.off = Math.max(0, AL.off - dt); AL.fl = Math.max(0, AL.fl - dt * 1.6); AL.jam += ((AL.ph === 3 ? 1 : 0) - AL.jam) * Math.min(1, dt * 7);
  if (!AL.on || ST.mode !== 'story' || ST.cine === 2) return; let war = 0, up = 0;
  for (const f of FOES) {
    if (!foeAlive(f) || f.lock || f.k === 'b' || foeOut(f)) continue; if (f.st === 'fight' || f.st === 'call') { war++; if (f.vis) AL.last = [P.x, P.y, P.z]; } if (!f.K.fly && f.st !== 'leave') up++;
    if (f.tmp && (f.st === 'post' || f.st === 'patrol' || f.st === 'back')) { if (f.go) { f.go = 0; if (AL.ph === 3) { f.lk = (AL.last || [P.x, P.y, P.z]).slice(); foeAlert(f, 0); } else alHuntOne(f); } else if (AL.ph < 2) { f.st = 'leave'; f.t = 0; f.way = null; f.wt = 0; f.mk = 0; } }
  }
  AL.up = up; AL.T += dt;
  if (war) { if (AL.ph !== 3) alPhase(3); AL.lost = 0; alCall(dt); }
  else if (AL.ph === 3) { AL.lost += dt; if (AL.lost > 0.35) alPhase(up ? 2 : 0); }
  else if (AL.ph > 0) { AL.t -= dt * (up ? 1 : 6); if (AL.t <= 0) alPhase(AL.ph - 1); }
}

// ---------- 通報と増援 ----------
function alCall(dt) {
  const c = AL.call; if (c) { if (!foeAlive(c) || c.st !== 'call') { AL.call = null; AL.cd = 7; AL.cuts++; hudShout('通報を、止めた！', 1); sfx('cut'); plKi(8); storyEvt('cut'); } return; }
  if (!AL.rein || AL.wave >= AL.max || (AL.cd -= dt) > 0) return; let b = null, bs = -1e9;
  for (const f of FOES) { if (!foeAlive(f) || f.st !== 'fight' || f.lock || (f.k !== 'h' && f.k !== 'c') || f.tok || f.stag > 0 || f.daze > 0 || f.wind > 0 || f.rec > 0) continue; const s = Math.min(f.d, 18) - (f.k === 'c' ? 2 : 0); if (s > bs) { bs = s; b = f; } }
  if (!b) { AL.cd = 0.5; return; } AL.call = b; b.st = 'call'; b.t = 0; b.cl = 0; b.cs = 0; b.tok = 0; b.way = null; b.see = 0.3; b.mk = 0; sfx('call0', b.x, foeEye(b), b.z); if (AL.n < 3) say([['S', 'shout', '通報している！\nのろしを、止めて！']], { pr: 2 });
}
function alRein() {
  AL.wave++; const L = AL.rein.map(q => { const d = Math.hypot(q[0] - P.x, q[2] - P.z) + (Math.abs(q[1] - P.y) > 2 ? 8 : 0); return { q, s: (d < 9 ? 60 : 0) + (seeLine(P.x, P.eyeY, P.z, q[0], q[1] + 1.2, q[2]) ? 30 : 0) + d }; }).sort((a, b) => a.s - b.s), q = L[0].q;
  AL.kind.forEach((k, i) => { const s = i ? navSpot(q[0], q[1], q[2], 0.9, 2.6) || q : q, f = spawnFoe(k, s[0], s[1], s[2], (q[3] || 0) * D2R, { st: 'born', tag: 'rein', drop: 3, g: 90 }); f.tmp = f.go = 1; });
  sfx('al4'); say([['S', 'shout', '増援だ！\n' + (q[4] || placeName(q[0], q[1], q[2])) + 'から来る！']], { pr: 2 }); storyEvt('rein');
}

// ---------- 手分けして、さがす ----------
function alSpots(L) {
  const S = []; for (const h of HIDES) if (Math.abs(h.y - L[1]) < 1.4 && Math.hypot(h.ox - L[0], h.oz - L[2]) < 15) S.push([h.ox, h.y, h.oz, h]); S.sort((a, b) => Math.hypot(a[0] - L[0], a[2] - L[2]) - Math.hypot(b[0] - L[0], b[2] - L[2])); S.length = Math.min(S.length, 4);
  S.unshift([L[0], L[1], L[2], null]); for (let i = 0; i < 9; i++) { const s = navSpot(L[0], L[1], L[2], 2.5, 12); if (s && !S.some(q => Math.hypot(q[0] - s[0], q[2] - s[2]) < 2)) S.push([s[0], s[1], s[2], null]); } return S;
}
const AL_HN = new Set(['post', 'patrol', 'sus', 'inv', 'search', 'back']);
function alHunt() { const L = AL.last || [P.x, P.y, P.z]; AL.hq = alSpots(L); for (const f of FOES) if (foeAlive(f) && !f.lock && !f.K.fly && !f.deaf && AL_HN.has(f.st) && Math.abs(f.y - L[1]) < 2.6 && Math.hypot(f.x - L[0], f.z - L[2]) < 40) alHuntOne(f); }
function alHuntOne(f) { f.st = 'hunt'; f.t = 0; f.hq0 = f.hs0 = null; f.hw = 0; f.ht = 0; f.way = null; f.wt = 0; f.mk = -1; f.call = 0; f.tok = 0; f.see = Math.min(f.see, 0.2); f.noway = 0; }
// 仲間がたおれるのを見た兵：その場所へ走り、捜索になる（矢で遠くからなら、だれが射たかは分からない）
function alWitness(f, o) {
  if (!AL.on || f.K.fly) return; for (const g of FOES) {
    if (g === f || !foeAlive(g) || g.lock || g.K.fly || !AL_HN.has(g.st) && g.st !== 'hunt' || Math.abs(g.y - f.y) > 2.2) continue; const d = Math.hypot(g.x - f.x, g.z - f.z); if (d > 13 || (d > 2.4 && Math.abs(angD(angTo(g, f.x, f.z), g.yaw + (g.hy || 0))) > 1.05) || !seeLine(g.x, foeEye(g), g.z, f.x, f.y + 1.2, f.z)) continue;
    AL.last = [f.x, f.y, f.z]; sfx('huh', g.x, foeEye(g), g.z); if (AL.ph < 2) alPhase(2); else alHuntOne(g); g.hq0 = [f.x, f.y, f.z, null]; g.mk = 1.0;
  }
}
Object.assign(FOE_ACT, {
  // のろしを上げる：上げきると、増援が来る
  call(f, dt) {
    if (f.daze > 0) { f.st = 'fight'; return; } foeStep(f, 0, 0, dt); foeTurn(f, angTo(f, P.x, P.z), dt, 3); f.cl += dt / (4.4 + alEase() * 0.8); f.cs -= dt; const w = f.jw && f.d < 60 ? f.jw : [f.x, f.y + 1.2, f.z];
    if (f.cs <= 0) { f.cs = 0.55; sfx('call1', f.x, foeEye(f), f.z); fxAdd({ x: w[0], y: f.y + 2.3, z: w[2], k: 1, flat: 1, s: 0.2, s1: 1.7, l: 0.7, c: [255, 90, 90], a: 0.9 }); }
    if (Math.random() < dt * 55) fxAdd({ x: w[0] + rr1(0.05), y: f.y + 2.2, z: w[2] + rr1(0.05), vy: 4.5 + Math.random() * 3, k: 2, s: 0.05, s1: 0.01, len: 0.22, l: 0.55, c: [255, 120, 110], a: 0.95 }); if (Math.random() < dt * 12) fxAdd({ x: w[0], y: f.y + 2.25, z: w[2], k: 4, s: 0.10, s1: 0.5, l: 0.25, c: [255, 150, 120], a: 1 });
    if (f.cl >= 1) { AL.call = null; f.st = 'fight'; f.t = 0; f.cd = 0.8; alRein(); }
  },
  hunt(f, dt) {
    if (f.see > 0.36) return foeSus(f);
    if (f.hw > 0) {
      f.hw -= dt; foeStep(f, 0, 0, dt); const h = f.hs0; if (h) { foeTurn(f, Math.atan2(h.x - f.x, -(h.z - f.z)), dt, 4); if (PL.hid === h && hidePeek(f, dt)) return; } else { foeTurn(f, f.sc0 + Math.sin(f.hw * 2.3) * 1.35, dt, 2.7); f.hy = Math.sin(f.hw * 3.1) * 0.5; }
      if (f.hw <= 0) { if (h && PL.hid === h) hidePass(f); f.hq0 = f.hs0 = null; } return;
    }
    if (!f.hq0) { const Q = AL.hq; let bi = -1, bs = 1e9; Q.forEach((q, i) => { const s = Math.hypot(q[0] - f.x, q[2] - f.z) + (q[3] ? -2.5 : 0) + Math.random() * 3; if (s < bs) { bs = s; bi = i; } }); if (bi >= 0) f.hq0 = Q.splice(bi, 1)[0]; else { const L = AL.last || f.home, s = navSpot(L[0], L[1], L[2], 3, 14, f.mach); f.hq0 = s ? [s[0], s[1], s[2], null] : [f.home[0], f.home[1], f.home[2], null]; } f.way = null; f.wt = 0; f.ht = 0; }
    const q = f.hq0, r = foeGo(f, q[0], q[1], q[2], f.K.sp[1] * 0.94, dt, q[3] ? 0.45 : 0.8); f.ht += dt; if (r || f.noway || f.ht > 13) { f.hs0 = q[3] && r === true ? q[3] : null; f.hw = f.hs0 ? 2.5 : 1.1 + Math.random() * 0.8; f.sc0 = f.yaw; f.noway = 0; }
  },
  // 増援が帰る
  leave(f, dt) { if (!f.die && f.see > 0.30) return foeSus(f); if (f.die > 0 || f.t > 20 || f.noway || foeGo(f, f.home[0], f.home[1], f.home[2], f.K.sp[0] * 1.1, dt, 0.6)) { f.die = Math.min(1, (f.die || 0) + dt / 0.9); fxDying(f, dt); if (f.die >= 1) { f.st = 'dead'; f.off = true; f.gone = 1; } } },
});
// 用具入れの前に立たれた：じっとしていれば、行ってしまう。動くと、あけられる
function hidePeek(f, dt) {
  if (f.hw > 2.2) { PL.hidMv = 0; if (!f.hkS) { f.hkS = 1; sfx('knock', f.x, f.y + 1.2, f.z); } return false; } f.hkS = 0; if (PL.hidMv < 0.42) return false;
  hudShout('気づかれた！', 3); hideOut(); f.see = 1; foeAlert(f); f.cd = 0.9; return true;
}
function hidePass(f) { hudShout('……ふう。行った', 0); plKi(8); if (ST.story) ST.story.hush = (ST.story.hush || 0) + 1; storyEvt('hush', f); }

// ---------- 音の輪 ----------
function alRing(x, y, z, r, kind) { if (!AL.on || ST.mode !== 'story' || r < 2) return; if (AL.rings.length > 9) AL.rings.shift(); AL.rings.push({ x, y, z, r, t: 0, k: kind }); if (kind !== 'step' && r > 4.5 && Math.hypot(x - P.x, z - P.z) < 40) fxAdd({ x, y: floorAt(x, y + 0.3, z, 0.4) + 0.05, z, k: 1, flat: 1, s: 0.3, s1: Math.min(r, 9) * 0.9, l: 0.65, c: [150, 220, 255], a: 0.35 }); }

// ---------- レーダー ----------
const RDR = { S: 196, k: 2, sc: 4.4, cone: new Map(), sw: 0 };
// 敵の目のとどく形：いまの姿勢で見つかる距離まで、7 本の線を出して壁で切る（0.14 秒ごとに計算しなおす）
function rdrCone(f, now) {
  let q = RDR.cone.get(f); if (q && now - q.t < 0.14) return q; const fight = f.st === 'fight' || f.st === 'call', c = f.K.cam; if (!q) RDR.cone.set(f, q = { t: 0, P: [] }); q.t = now + Math.random() * 0.04;
  const R = foeRange(f, fight), w = c ? c.w : fight ? 1.2 : f.st === 'sus' || f.st === 'search' || f.st === 'hunt' ? 1.15 : 0.96, y = f.K.fly ? f.y - 0.6 : f.y + 1.3, a0 = f.yaw + (f.hy || 0), n = 8; q.P.length = 0;
  for (let i = 0; i <= n; i++) { const a = a0 - w + 2 * w * i / n, dx = Math.sin(a) * R, dz = -Math.cos(a) * R, k = rayHit(f.x, y, f.z, f.x + dx, y, f.z + dz, 0); q.P.push(f.x + dx * k, f.z + dz * k); } return q;
}
function rdrDraw(g, W, H) {
  const now = ST.t, S = RDR.S, k = W / S, scope = PL.scope ? 1.35 : 0, want = (scope || (ST.indoor ? 4.5 : 2.7)) * (CLB.bijutsu ? 0.74 : 1); RDR.sc += (want - RDR.sc) * 0.18; const sc = RDR.sc, cx = P.x, cz = P.z, X = x => (x - cx) * sc + S / 2, Z = z => (z - cz) * sc + S / 2, jam = AL.jam, near = y => Math.abs(y - P.y) < 2.6;
  g.setTransform(k, 0, 0, k, 0, 0); g.clearRect(0, 0, S, S); g.fillStyle = 'rgba(9,22,44,.90)'; g.fillRect(0, 0, S, S); g.textAlign = 'center'; g.textBaseline = 'middle';
  const cell = (r, f, l) => { const x = X(r.x0), z = Z(r.z0), w = (r.x1 - r.x0) * sc, h = (r.z1 - r.z0) * sc; if (x > S || z > S || x + w < 0 || z + h < 0) return; g.fillStyle = f; g.fillRect(x, z, w, h); g.strokeStyle = l; g.strokeRect(x, z, w, h); }; g.lineWidth = 1;
  for (const r of ROOMS) if (isOut(r)) cell(r, r === ST.room ? '#17395a' : '#102b46', 'rgba(96,150,190,.28)');
  for (const r of ROOMS) if (!isOut(r) && P.y - r.y > -1.7 && P.y - r.y < 1.85) cell(r, r === ST.room ? '#1f5a80' : r.pass ? '#17456a' : '#12365a', 'rgba(130,205,235,.55)');
  const G = goalNow(); g.save(); g.globalAlpha = 1 - jam * 0.86;
  for (const h of HIDES) if (near(h.y)) { const x = X(h.x), z = Z(h.z); if (x > 0 && z > 0 && x < S && z < S) { g.fillStyle = '#5fe0a8'; g.fillRect(x - 2.6, z - 2.6, 5.2, 5.2); } }
  if (typeof trapRadar === 'function') trapRadar(g, X, Z, near, S);
  for (const f of FOES) {
    if (!foeAlive(f) || f.k === 'b' && BOSS.ring <= 0.4 || f.st === 'born') continue; if (!scope && !near(f.y) && !(f.tgT > 0)) continue; const x = X(f.x), z = Z(f.z); if (x < -60 || z < -60 || x > S + 60 || z > S + 60) continue; const war = f.st === 'fight' || f.st === 'call', su = f.mk === -1 || f.st === 'hunt' || f.st === 'sus', out = foeOut(f);
    if (!out && !(f.daze > 0) && !(f.K.cam && AL.off > 0) && f.k !== 's') { const q = rdrCone(f, now), c = war ? '255,80,90' : su ? '255,190,80' : f.K.cam ? '255,240,170' : '120,225,255', gr = g.createRadialGradient(x, z, 2, x, z, Math.max(8, foeRange(f, war) * sc)); gr.addColorStop(0, 'rgba(' + c + ',.62)'); gr.addColorStop(1, 'rgba(' + c + ',.10)'); g.fillStyle = gr; g.beginPath(); g.moveTo(x, z); for (let i = 0; i < q.P.length; i += 2) g.lineTo(X(q.P[i]), Z(q.P[i + 1])); g.closePath(); g.fill(); }
    g.fillStyle = out ? '#7c8cab' : war ? '#ff4a55' : su ? '#ffc23c' : '#ff8a94'; g.beginPath(); if (f.K.fly) { g.moveTo(x, z - 4.4); g.lineTo(x + 4.4, z); g.lineTo(x, z + 4.4); g.lineTo(x - 4.4, z); } else g.arc(x, z, f.k === 'b' ? 8 : f.mach ? 5 : 3.8, 0, 7); g.fill(); g.strokeStyle = 'rgba(9,22,44,.9)'; g.stroke();
  }
  if (RDR.cone.size > FOES.length + 6) RDR.cone.clear(); g.restore();
  for (const o of AL.rings) if (Math.abs(o.y - P.y) < 3.5) { const u = o.t; g.strokeStyle = (o.k === 'step' ? 'rgba(150,215,255,' : 'rgba(255,240,170,') + ((1 - u) * 0.8).toFixed(2) + ')'; g.lineWidth = o.k === 'step' ? 1.2 : 2; g.beginPath(); g.arc(X(o.x), Z(o.z), Math.max(0.5, o.r * sc * Math.min(1, u * 1.6)), 0, 7); g.stroke(); }
  if (G) { const a = X(G[0]), b = Z(G[2]), d = Math.hypot(a - S / 2, b - S / 2), m = S / 2 - 13, q = d > m ? m / d : 1, x = S / 2 + (a - S / 2) * q, z = S / 2 + (b - S / 2) * q; g.save(); g.translate(x, z); g.rotate(0.7854); g.fillStyle = '#ffd76a'; const e = 4.6 + Math.sin(ST.t * 4); g.fillRect(-e, -e, e * 2, e * 2); g.strokeStyle = '#3a2a08'; g.lineWidth = 1.2; g.strokeRect(-e, -e, e * 2, e * 2); g.restore(); }
  if (jam > 0.05) { for (let i = 0; i < 46; i++) { const y = Math.random() * S, h = 0.8 + Math.random() * 2.4; g.fillStyle = Math.random() < 0.5 ? 'rgba(255,110,110,' + (jam * 0.34 * Math.random()).toFixed(2) + ')' : 'rgba(220,240,255,' + (jam * 0.26 * Math.random()).toFixed(2) + ')'; g.fillRect(Math.random() * S * 0.5 - 10, y, S * (0.3 + Math.random()), h); } }
  const m2 = mateH(); if (m2.on && !m2.hidden && DUO.mode !== 'off') { g.fillStyle = m2.i ? '#4aa8ff' : '#ff5a80'; g.strokeStyle = '#fff'; g.lineWidth = 1.2; g.beginPath(); g.arc(X(m2.P.x), Z(m2.P.z), 3.6, 0, 7); g.fill(); g.stroke(); }
  if (typeof BOY !== 'undefined' && BOY.on && BOY.mark && near(BOY.y)) { g.fillStyle = '#f0b030'; g.strokeStyle = '#fff'; g.beginPath(); g.arc(X(BOY.x), Z(BOY.z), 3.6, 0, 7); g.fill(); g.stroke(); }
  const s = Math.sin(P.yaw), c = Math.cos(P.yaw), a = 6.6, h = S / 2; if (PL.scope) { const w = 0.5 * (LENS.fov || 0.33) * 1.6; g.fillStyle = 'rgba(255,255,255,.20)'; g.beginPath(); g.moveTo(h, h); g.arc(h, h, S, P.yaw - Math.PI / 2 - w, P.yaw - Math.PI / 2 + w); g.fill(); }
  g.fillStyle = ACT ? '#2c93ff' : '#ff2c58'; g.strokeStyle = '#fff'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(h + s * a * 1.5, h - c * a * 1.5); g.lineTo(h + c * a * 0.8 - s * a * 0.7, h + s * a * 0.8 + c * a * 0.7); g.lineTo(h - c * a * 0.8 - s * a * 0.7, h - s * a * 0.8 + c * a * 0.7); g.closePath(); g.fill(); g.stroke();
  if (AL.ph) { g.strokeStyle = AL_C[AL.ph]; g.globalAlpha = 0.55 + 0.45 * Math.sin(ST.t * (AL.ph === 3 ? 12 : 5)); g.lineWidth = 5; g.beginPath(); const u = AL.ph === 3 ? 1 : clamp(AL.t / AL.T0, 0, 1); g.arc(h, h, h - 3, -1.571, -1.571 + 6.283 * u); g.stroke(); g.globalAlpha = 1; }
  g.setTransform(1, 0, 0, 1, 0, 0);
}
// 小地図の板の大きさと、段階の札（毎コマ）
function alHud() {
  const on = !!AL.on && ST.mode === 'story'; setC('body', 'al', on); if (!on) { for (let i = 1; i < 4; i++) setC('body', 'al' + i, false); return; } for (let i = 1; i < 4; i++) setC('body', 'al' + i, AL.ph === i);
  setQ('#al b', AL_N[AL.ph]); setQ('#al span', AL.ph === 3 ? (AL.call ? '通報中！' : '') : AL.ph ? AL.t.toFixed(1) : AL.chime > 0 ? 'チャイム ' + Math.ceil(AL.chime) : AL.off > 0 ? '灯 停止 ' + Math.ceil(AL.off) : '');
}
function alMini(m) { const n = RDR.S * RDR.k; if (AL.on && ST.mode === 'story') { if (m.width !== n) { m.width = m.height = n; } rdrDraw(m.getContext('2d'), n, n); return true; } if (m.width !== 164) { m.width = m.height = 164; } return false; }
// 通報している敵：頭の上に、のこりの輪
function alMarks(g, C, cx, cy, u) {
  for (const f of FOES) if (f.st === 'call' && foeAlive(f)) { const q = ovAt(C, f.x, f.y + 2.55, f.z), [x, y, o] = ovEdge(q, cx, cy, 58 * u), R = 19 * u + 4; g.lineWidth = 7 * u; g.strokeStyle = 'rgba(10,18,44,.75)'; g.beginPath(); g.arc(x, y, R, 0, 6.3); g.stroke(); g.strokeStyle = '#ff5560'; g.beginPath(); g.arc(x, y, R, -1.571, -1.571 + 6.283 * clamp(f.cl, 0, 1)); g.stroke(); ovText(g, '通報中', x, y + R + 13 * u, 14 * u + 2, '#ffd0d0', F_BRS); if (o !== false) { g.save(); g.translate(x, y); g.rotate(o); g.fillStyle = '#ff5560'; g.beginPath(); g.moveTo(R * 1.7, 0); g.lineTo(R * 1.2, -R * 0.4); g.lineTo(R * 1.2, R * 0.4); g.fill(); g.restore(); } }
}

'use strict';
// ============================================================
//  k_body.js : しのぶ体の動き
//    壁に張りつく（しゃがんで壁へおす。「打つ」でたたいて呼ぶ）・うしろから眠らせる・引きずって用具入れへ・段ボール箱・黙想
//    敵の側：眠っている仲間を見つけて起こす（aid）・箱をあやしむ（boxq）
//  眠らせる = 敵の胸の火に、うしろから手をかざす。火が小さくなって、しばらく眠る（音は出ない）
// ============================================================
// 箱の札。いる場所に合っていれば、動かないかぎり、だれも気にしない
const BOXK = {
  tosho: { nm: '図書', c: '#3f78c8', re: /図書|講義|^\d-|会議|職員|進路|パソコン|生徒会|書道|放送|保健|校長|事務|印刷|外国語|学習|廊下/ },
  kate: { nm: '家庭科', c: '#d8763a', re: /調理|家庭|被服|礼法|食堂|育龍|ピロティ/ },
  taiku: { nm: '体育', c: '#c23f52', re: /体育|アリーナ|道場|トレーニング|ホール|部室|グラウンド|テラス|器具|プール|更衣|玄関|昇降/ },
  rika: { nm: '理科', c: '#2f9a78', re: /理科|化学|生物|物理|視聴覚|美術|音楽|技術|中庭/ },
};
const boxFits = k => { const r = ST.room, B = BOXK[k]; return !!(B && r && (B.re.test(r.name) || r.pass && (B.re.test('廊下') || ROOMS.some(q => !q.pass && q.bld === r.bld && q.fl === r.fl && B.re.test(q.name) && Math.hypot(Math.max(q.x0 - P.x, 0, P.x - q.x1), Math.max(q.z0 - P.z, 0, P.z - q.z1)) < 3.2)))); };
// 敵の「見える距離」にかける数（姿勢・箱・壁）
function hideK(f, fight) {
  let k = 1; if (PL.box) { if (PL.boxSeen && fight) k = 1; else k = PL.boxT > 0.30 ? 0 : (boxFits(PL.box) ? 0.34 : 0.55) * (CLB.engeki ? 0.75 : 1); } else if (ME.st === 'wall') k = 0.76; else if (ME.st === 'drag') k = 1.15; return k;
}

// ---------- 箱 ----------
// 持っている札（SH.dan = 'kate tosho' のような字）から、いまの場所に合う物をえらぶ。無ければ、あとに拾った物
const boxOwn = () => SH.dan ? SH.dan.split(' ') : [];
const boxPick = () => { const L = boxOwn(); return L.find(k => boxFits(k)) || L[L.length - 1] || null; };
function boxGet(k, quiet) { const L = boxOwn().filter(q => q !== k); L.push(k); SH.dan = L.join(' '); if (!quiet) { sfx('pick'); toast('段ボール箱「' + BOXK[k].nm + '」', '札と、場所が合っていると、あやしまれにくい'); hudKeys(); } }
function danObj(id, k, x, y, z, yaw) { if (boxOwn().includes(k)) return; addObj({ id, x, y: y + 0.6, z, r: 1.9, cone: 1.3, pri: 0.7, label: '段ボール箱（' + BOXK[k].nm + '）を、もらう', draw: (o, dt) => { prop('dan_' + k, mAt(o.x, o.y - 0.6, o.z, (yaw || 0) * D2R, 0, 0), { sh: 1, rim: 0.3 }); pickGlow(o.x, o.y + 0.5, o.z, dt, 0.6); }, on: () => { delObj(id); boxGet(k); storyEvt('dan', k); } }); }
// 見せ場・会話が始まる：箱をぬぎ、手をはなし、のぞくのをやめる
function bodyDrop() {
  boxOff(); if (PL.scope) lensOut(true); LENS.fly = null; LENS.mt = null; for (const h of H) { if (h.lf) { if (h.lf.st === 'held') napFoe(h.lf); h.lf = null; } if (h.df || h.st === 'drag') dragEnd(h); if (h.st === 'wall' || h.st === 'lens' || h.st === 'lull') withHero(h, () => hGo('loco', 'idle')); h.reach = null; }
}
// 足音の大きさ（走る・歩く・しゃがむ。部活の心得と、床で変わる）
function stepR(rn, cr) { const r = rn ? (CLB.rikujo ? 6.2 : 9) : cr > 0.5 ? (CLB.sado ? 0 : 1) : 4.5; return typeof trapStep === 'function' ? trapStep(r, rn, cr) : r; }
function boxToggle() {
  if (PL.box) { boxOff(); return; } if (!SH.dan || ST.mode !== 'story') { sfx('no'); return; } if (ME.st !== 'loco' || !P.grounded || PL.hid || DUO.link || ST.cine) return;
  const seen = FOES.some(f => foeAlive(f) && !foeOut(f) && f.vis && (f.st === 'fight' || f.st === 'call' || f.see > 0.45)); for (const h of H) if (h === ME || DUO.mode === 'follow') { h.PL.box = boxPick(h.i); h.PL.boxT = 0; h.PL.boxSeen = seen; h.PL.crouch = true; h.bl = 0.6; } sfx('box', P.x, P.y, P.z); storyEvt('box');
  tipOnce('box', '段ボール箱', '止まっていれば、ただの箱に見える。動くとあやしまれる。同じ敵に、つづけて二度はきかないよ。もう一度おすと、ぬげる。敵のうしろなら、{atk} で とび出して一撃', 'box');
}
function boxOff(burst) { let n = 0; for (const h of H) if (h.PL.box) { h.PL.box = null; n = 1; if (burst) { const p = h.P; for (let i = 0; i < 12; i++) fxAdd({ x: p.x + rr1(0.3), y: p.y + 0.5 + Math.random() * 0.5, z: p.z + rr1(0.3), vx: rr1(3), vy: 1 + Math.random() * 2.5, vz: rr1(3), g: 7, k: 3, s: 0.10, s1: 0.16, l: 0.5, c: [201, 154, 95], add: 0, a: 0.9, vr: rr1(8) }); } } if (n) sfx('box', P.x, P.y, P.z); }
function boxTick(dt) { for (const h of H) { const s = h.PL; if (!s.box) { h.bl = 0; continue; } const mv = s.sp > 0.28; s.boxT = mv ? 0 : s.boxT + dt; h.bl += ((mv ? 0.23 : 0) - h.bl) * Math.min(1, dt * 12); s.crouch = true; if (h.st !== 'loco' && h.st !== 'air' && h === ME) boxOff(); } }
function boxDraw() { for (const h of H) { const s = h.PL, p = h.P; if (!s.box || !h.on || h.hidden) { h.bth = 0; continue; } const w = s.sp > 0.28 ? Math.sin(ST.t * 11 + h.i) * 0.035 : 0; let th = 0; if (h.i !== ACT && !ST.cine) { const e = CAM.eye, ux = P.x - e[0], uz = P.z - e[2], L = Math.hypot(ux, uz) || 1, dx = p.x - e[0], dz = p.z - e[2], a = (dx * ux + dz * uz) / L; if (a > -0.6 && a < L - 0.3 && Math.abs(dx * uz - dz * ux) / L < 0.88) th = 0.78; } else if (!ST.cine) { const e = CAM.eye; th = clamp((1.8 - Math.hypot(p.x - e[0], p.y + h.bl + 0.6 - e[1], p.z - e[2])) / 0.5, 0, 1) * 0.8; } h.bth = (h.bth || 0) + (th - (h.bth || 0)) * 0.22; prop('dan_' + s.box, mM(mAt(p.x, p.y + h.bl, p.z, p.by, 0, 0), mZ(w)), { sh: 1, rim: 0.2 * (1 - h.bth), thin: h.bth }); if (h.bl < 0.1 && Math.sin(ST.t * 0.9 + h.i * 2) > -0.86) prop('dan_me', mAt(p.x, p.y + h.bl, p.z, p.by, 0, 0), { gc: h.c.map(v => Math.min(255, v + 90)), glow: 1.5 }); } }
const danBuild = (c, pic) => b => {                          // 前が −z。札の色と、かんたんな絵で、中身の教科が分かる
  const w = 0.385, d = 0.375, h = 1.02, K = '#c99c62', D = '#a97c46', T = '#ecd9a8'; b.quad([[-w, 0, -d], [-w, h, -d], [w, h, -d], [w, 0, -d]], K); b.quad([[w, 0, d], [w, h, d], [-w, h, d], [-w, 0, d]], K); b.quad([[w, 0, -d], [w, h, -d], [w, h, d], [w, 0, d]], '#bd9058'); b.quad([[-w, 0, d], [-w, h, d], [-w, h, -d], [-w, 0, -d]], '#bd9058'); b.quad([[-w, h, -d], [-w, h, d], [w, h, d], [w, h, -d]], '#d3a86e');
  b.box(-0.006, h, -d, 0.006, h + 0.002, d, D); b.box(-0.045, h, -d - 0.002, 0.045, h + 0.003, d + 0.002, T); for (const s of [-1, 1]) { const z = s * (d + 0.002); b.box(-0.045, h - 0.13, Math.min(z, z - s * 0.002), 0.045, h, Math.max(z, z - s * 0.002), T); b.box(-0.10, 0.66, Math.min(z, z - s * 0.004), 0.10, 0.735, Math.max(z, z - s * 0.004), '#2a1a0c'); b.box(-w, 0.10, Math.min(z, z - s * 0.001), w, 0.112, Math.max(z, z - s * 0.001), D); }
  const z = -d - 0.004; b.box(-0.17, 0.24, z, 0.17, 0.52, z + 0.003, '#fbf7ea'); b.box(-0.17, 0.455, z - 0.001, 0.17, 0.52, z + 0.002, c); pic(b, z - 0.002, c); b.at(mY(Math.PI), q => { q.box(-0.17, 0.24, z, 0.17, 0.52, z + 0.003, '#fbf7ea'); q.box(-0.17, 0.455, z - 0.001, 0.17, 0.52, z + 0.002, c); pic(q, z - 0.002, c); });
};
MD_BUILD.dan_tosho = danBuild('#3f78c8', (b, z) => { b.box(-0.10, 0.28, z, -0.005, 0.42, z + 0.002, '#3f78c8'); b.box(0.005, 0.28, z, 0.10, 0.42, z + 0.002, '#3f78c8'); for (let i = 0; i < 3; i++) for (const s of [-1, 1]) b.box(s * 0.05 - 0.032, 0.305 + i * 0.035, z - 0.001, s * 0.05 + 0.032, 0.313 + i * 0.035, z + 0.001, '#ffffff'); });
MD_BUILD.dan_kate = danBuild('#d8763a', (b, z) => { b.box(-0.085, 0.28, z, 0.085, 0.38, z + 0.002, '#d8763a'); b.box(-0.115, 0.345, z, 0.115, 0.36, z + 0.002, '#d8763a'); b.box(-0.095, 0.388, z, 0.095, 0.400, z + 0.002, '#d8763a'); b.box(-0.014, 0.400, z, 0.014, 0.420, z + 0.002, '#d8763a'); });
MD_BUILD.dan_taiku = danBuild('#c23f52', (b, z) => { const r = 0.072, n = 12; for (let i = 0; i < n; i++) { const a = i / n * 6.283, e = (i + 1) / n * 6.283; b.quad([[0, 0.35, z], [Math.cos(a) * r, 0.35 + Math.sin(a) * r, z], [Math.cos(e) * r, 0.35 + Math.sin(e) * r, z], [0, 0.35, z]], '#c23f52'); b.quad([[0, 0.35, z], [Math.cos(e) * r, 0.35 + Math.sin(e) * r, z], [Math.cos(a) * r, 0.35 + Math.sin(a) * r, z], [0, 0.35, z]], '#c23f52'); } b.box(-0.07, 0.346, z - 0.002, 0.07, 0.354, z, '#ffffff'); b.box(-0.004, 0.28, z - 0.002, 0.004, 0.42, z, '#ffffff'); });
MD_BUILD.dan_rika = danBuild('#2f9a78', (b, z) => { b.box(-0.022, 0.36, z, 0.022, 0.425, z + 0.002, '#2f9a78'); b.box(-0.034, 0.418, z, 0.034, 0.430, z + 0.002, '#2f9a78'); for (let i = 0; i < 6; i++) { const w = 0.026 + i * 0.013; b.box(-w, 0.350 - i * 0.0125, z, w, 0.3625 - i * 0.0125, z + 0.002, '#2f9a78'); } });
MD_BUILD.dan_me = b => { for (const s of [-1, 1]) { b.sph(s * 0.036, 0.698, -0.367, 0.015, '#ffffff', 1, 8); } };

// ---------- 壁に張りつく ----------
function wallTry(h, I, dt) {
  const m = wMag(I); if (!isAct() || PL.cr < 0.6 || m < 0.5 || PL.box || ST.mode !== 'story' || I.run) { h.wp = 0; return false; }
  const dx = I.wx / m, dz = I.wz / m, k = rayHit(P.x, P.y + 0.6, P.z, P.x + dx * 0.66, P.y + 0.6, P.z + dz * 0.66, 1); if (k > 0.999 || !(RAY.nx || RAY.nz) || -(dx * RAY.nx + dz * RAY.nz) < 0.72) { h.wp = 0; return false; }
  h.wp = (h.wp || 0) + dt; if (h.wp < 0.20) return false; h.wn = [RAY.nx, RAY.nz]; h.wp = h.wo = h.we = 0; h.wc = 0; hGo('wall', 'idle', { fade: 0.18 }); sfx('cloth'); tipOnce('wall', '壁に、張りついた', '横へ動ける。{atk} で壁をたたくと、近くの敵が見に来る。はなれるときは、壁と反対へ', null); storyEvt('wall'); return true;
}
HS.wall = (h, I, dt) => {
  const n = h.wn, tx = -n[1], tz = n[0], m = wMag(I), out = m > 0.2 ? (I.wx * n[0] + I.wz * n[1]) / m : 0, s = I.wx * tx + I.wz * tz; if (I.jump) { hJump(); return; } if (I.dodge && hDodge(I)) return; if (!PL.crouch) { hGo('loco'); return; }
  if (I.guard) { hGo('loco'); if (hCommon(I, W_ALL)) return; return; } if (out > 0.62) { h.wo += dt; if (h.wo > 0.14) { hGo('loco'); return; } } else h.wo = 0;
  const k = rayHit(P.x, P.y + 0.6, P.z, P.x - n[0] * 0.95, P.y + 0.6, P.z - n[1] * 0.95, 1), gap = k * 0.95; if (k > 0.999) { h.we += dt; if (h.we > 0.10) { hGo('loco'); return; } } else h.we = 0;
  // 角：その先に壁が無ければ、止まってのぞく（おしつづければ、はなれて進む）
  const d = Math.abs(s) > 0.25 ? Math.sign(s) : 0; let c = 0; if (d) { const ax = P.x + tx * d * 0.42, az = P.z + tz * d * 0.42; if (rayHit(ax, P.y + 0.6, az, ax - n[0] * 0.8, P.y + 0.6, az - n[1] * 0.8, 1) > 0.999) c = d; } if (c) { h.wh = (h.wh || 0) + dt; if (h.wh > (I.run ? 0.05 : 0.70)) { h.wh = 0; hGo('loco'); return; } } else h.wh = 0;
  if (c) h.wc = c; else if (d) h.wc = 0; const v = d && !c ? CF_SP[CF.sp][0] * (I.run ? 0.95 : 0.60) : 0; hVel(tx * d * v - n[0] * (gap - 0.33) * 5, tz * d * v - n[1] * (gap - 0.33) * 5, 13, dt); const y = v ? Math.atan2(tx * d + n[0] * 0.5, -(tz * d + n[1] * 0.5)) : Math.atan2(n[0] + tx * h.wc * 0.8, -(n[1] + tz * h.wc * 0.8)); hTurn(y, 9, dt); hLoco(dt);
  h.kn = Math.max(0, (h.kn || 0) - dt); if (I.atkP && h.kn <= 0) { h.kn = 0.9; h.knT = 0.34; sfx('knock', P.x, P.y + 1, P.z); noise(P.x, P.y, P.z, 9, 'hit'); storyEvt('knock'); }
  if (h.knT > 0) { h.knT -= dt; const u = Math.sin(clamp(1 - h.knT / 0.34, 0, 1) * 9.4) > 0 ? 1 : 0.6; h.reach = { R: [P.x - n[0] * 0.36, P.y + 0.95, P.z - n[1] * 0.36], k: u }; if (h.knT <= 0) h.reach = null; }
};

// ---------- 眠らせる・引きずる・かくす ----------
const lullOk = f => foeAlive(f) && (f.k === 'h' || f.k === 'c') && !f.lock && !f.inv && !f.noNap && !foeOut(f) && f.st !== 'fight' && f.st !== 'call' && f.stag <= 0 && Math.abs(f.y - P.y) < 0.9 && Math.abs(angD(angTo(f, P.x, P.z), f.yaw)) > 1.7;
function lullGo(f) { const h = ME; if (!lullOk(f) || !P.grounded) return; h.lf = f; f.st = 'held'; f.t = 0; f.see = 0; f.mk = 0; f.way = null; hGo('lull', 'idle', { fade: 0.14 }); sfx('lull', f.x, f.y + 1.2, f.z); }
const lullT = f => (f.k === 'c' ? 1.9 : 1.35) * (CLB.sado ? 0.62 : 1);
HS.lull = (h, I, dt) => {
  const f = h.lf; if (!f || f.st !== 'held') { h.reach = null; h.lf = null; hGo('loco'); return; } const s = Math.sin(f.yaw), c = -Math.cos(f.yaw), T = lullT(f), u = h.sT / T, tx = f.x - s * 0.52, tz = f.z - c * 0.52; hVel((tx - P.x) * 9, (tz - P.z) * 9, 20, dt); hTurn(f.yaw, 14, dt); hLoco(dt); PL.crouch = false;
  const r = [Math.cos(f.yaw), Math.sin(f.yaw)], k = hsSm(0, 0.16, u) * (1 - hsSm(0.92, 1, u)), y = f.y + 1.20 * f.sc; h.reach = { R: [f.x + s * 0.24 + r[0] * 0.06, y, f.z + c * 0.24 + r[1] * 0.06], L: [f.x - r[0] * 0.24, f.y + 1.42 * f.sc, f.z - r[1] * 0.24], k };
  if (Math.random() < dt * 34) fxAdd({ x: f.x + s * 0.26 + rr1(0.16), y: y + rr1(0.16), z: f.z + c * 0.26 + rr1(0.16), vy: -0.2, k: 0, s: 0.05, s1: 0.0, l: 0.5, c: h.c, a: 0.9 }); if (u >= 1) { h.reach = null; h.lf = null; napFoe(f); hGo('loco'); plKi(8); storyEvt('lull', f); if (ST.story) ST.story.lull = (ST.story.lull || 0) + 1; tipOnce('nap', '眠らせた', '仲間に見つかると、起こされる。そばで {act} をおすと、引きずって運べる。用具入れに、かくしておこう', null); }
};
function napFoe(f, t) { f.st = 'nap'; f.t = 0; f.nt = t || (f.k === 'c' ? 34 : 50); f.found = 0; f.wind = f.rec = f.stag = 0; f.tok = 0; f.see = 0; f.mk = 0; f.way = null; f.daze = 0; f.zz = 0; sfx('nap', f.x, f.y + 0.6, f.z); storyEvt('nap', f); }
function napWake(g) { g.st = 'sus'; g.t = 0; g.top = 0.5; g.lk = [g.x + Math.sin(g.yaw), g.y, g.z - Math.cos(g.yaw)]; g.mk = -1; g.found = 0; g.see = 0.2; sfx('huh', g.x, foeEye(g), g.z); for (const h of H) if (h.df === g) dragEnd(h); if (AL.on) { AL.last = [g.x, g.y, g.z]; if (AL.ph < 1) alPhase(1); } }
function napTick(f, dt) {
  f.see = 0; f.hy = 0; f.vis = false; f.d = Math.hypot(P.x - f.x, P.z - f.z); if (f.st === 'held') { if (!H.some(q => q.lf === f && q.st === 'lull')) { f.st = 'post'; f.lk = [P.x, P.y, P.z]; foeAlert(f); } return; }
  const dr = H.some(h => h.df === f); f.nt -= dt * (dr ? 0.35 : 1); if (!dr) foeStep(f, 0, 0, dt); if (f.nt <= 0) napWake(f);
}
// ねむっている仲間・あやしい箱に、気づくか（0.22 秒ごと）
function napSeen(f, dt) {
  f.bsT = (f.bsT === undefined ? Math.random() * 0.22 : f.bsT) - dt; if (f.bsT > 0 || f.st === 'aid' || f.st === 'boxq' || f.st === 'fight' || f.st === 'call' || f.st === 'leave' || f.lock || f.daze > 0 || f.mach && f.st === 'sleep') return false; f.bsT = 0.22; const a0 = f.yaw + (f.hy || 0), ey = foeEye(f);
  for (const g of FOES) { if (g === f || g.st !== 'nap' || g.found || Math.abs(g.y - f.y) > 1.6) continue; const d = Math.hypot(g.x - f.x, g.z - f.z); if (d > 10.5 || d > 1.7 && Math.abs(angD(angTo(f, g.x, g.z), a0)) > 0.98 || !seeLine(f.x, ey, f.z, g.x, g.y + 0.35, g.z)) continue; g.found = 1; f.st = 'aid'; f.t = 0; f.aid = g; f.aw = 0; f.way = null; f.wt = 0; f.mk = 1.0; f.noway = 0; sfx('huh', f.x, ey, f.z); return true; }
  if (PL.box && PL.boxT > 0.3 && f.d < (CLB.engeki ? 2.1 : 3.1) && f.d > 0.1 && (f.st === 'inv' || f.st === 'search' || f.st === 'hunt' || f.st === 'sus' || !boxFits(PL.box)) && ST.t - (f.bxT === undefined ? -99 : f.bxT) > 13 && Math.abs(angD(angTo(f, P.x, P.z), a0)) < 1.25 && seeLine(f.x, ey, f.z, P.x, P.y + 0.7, P.z)) { f.st = 'boxq'; f.t = 0; f.bq = 0; f.way = null; f.wt = 0; f.mk = -1; sfx('huh', f.x, ey, f.z); return true; }
  return false;
}
Object.assign(FOE_ACT, {
  aid(f, dt) {
    const g = f.aid; if (f.see > 0.36) { if (g) g.found = 0; return foeSus(f); } if (!g || g.st !== 'nap' || f.t > 15 || f.noway) { if (g) g.found = 0; f.noway = 0; return foeBack(f); }
    const r = foeGo(f, g.x, g.y, g.z, f.K.sp[1], dt, 1.0); if (r || Math.hypot(g.x - f.x, g.z - f.z) < 1.25) { foeTurn(f, angTo(f, g.x, g.z), dt, 4); f.aw += dt; if (f.aw > 1.7) { napWake(g); if (AL.on && AL.ph < 2) { AL.last = [g.x, g.y, g.z]; alPhase(2); if (AL.n < 4) toast('仲間を、起こされた', 'ねむらせた敵は、かくしておこう'); } else foeBack(f); } }
  },
  boxq(f, dt) {
    if (!PL.box) { if (f.vis || f.d < 4) { f.see = 1; foeAlert(f); } else foeBack(f); return; } if (f.d > 1.35 && f.bq < 1.0) foeGo(f, P.x, P.y, P.z, f.K.sp[0], dt, 1.3); else { foeStep(f, 0, 0, dt); foeTurn(f, angTo(f, P.x, P.z), dt, 4); } f.bq += dt; f.hy = Math.sin(f.bq * 4) * 0.25;
    if (PL.sp > 0.4) { hudShout('箱が、動いた！', 3); boxOff(true); f.see = 1; foeAlert(f); return; }
    if (f.bq > 3.0) { const again = ST.t - (f.bxT === undefined ? -99 : f.bxT) < 40; f.bxT = ST.t; if (again && !CLB.engeki) { hudShout('さっきも、箱が……！', 3); boxOff(true); f.see = 1; foeAlert(f); return; } hudShout('……ただの、箱か', 0); f.see = 0; foeBack(f); if (ST.story) ST.story.boxed = (ST.story.boxed || 0) + 1; plKi(10); storyEvt('boxok', f); }
  },
});
function dragGo(f) { const h = ME; if (f.st !== 'nap' || h.st !== 'loco') return; h.df = f; PL.crouch = true; if (PL.wep) PL.sheath = 1; hGo('drag', 'idle', { fade: 0.18 }); sfx('cloth'); }
function dragEnd(h) { h = h || ME; h.df = null; h.reach = null; if (h.st === 'drag') withHero(h, () => hGo('loco', 'idle')); }
HS.drag = (h, I, dt) => {
  const f = h.df; if (!f || f.st !== 'nap') { dragEnd(); return; } if (I.atkP || I.jump || I.dodge || I.guard) { dragEnd(); return; } PL.crouch = true; const m = wMag(I), v = m > 0.1 ? CF_SP[CF.sp][0] * (CLB.rugby ? 0.95 : 0.52) : 0; hVel(m > 0.1 ? I.wx / m * v : 0, m > 0.1 ? I.wz / m * v : 0, 10, dt);
  let dx = f.x - P.x, dz = f.z - P.z, l = Math.hypot(dx, dz) || 1; const R = 1.05; if (l > R || l < 0.6) { const q = l > R ? R : 0.6; f.x = P.x + dx / l * q; f.z = P.z + dz / l * q; foeStep(f, 0, 0.0001, dt); dx = f.x - P.x; dz = f.z - P.z; l = Math.hypot(dx, dz) || 1; }
  f.yaw = Math.atan2(dx, -dz) + NAP_HD; hTurn(Math.atan2(dx, -dz), 10, dt); const mv = PL.sp > 0.2; if (h.g.m.id !== (mv ? 'walk' : 'idle')) hPlay(mv ? 'walk' : 'idle', { fade: 0.2 }); h.g.rate = mv ? -clamp(PL.sp / 1.02, 0.6, 1.4) : 1; const k = hsSm(0, 0.3, h.sT), nx = -dz / l, nz = dx / l, bx = P.x + dx / l * 0.42, bz = P.z + dz / l * 0.42; h.reach = { R: [bx - nx * 0.13, P.y + 0.42, bz - nz * 0.13], L: [bx + nx * 0.13, P.y + 0.42, bz + nz * 0.13], k };
  h.dgT = (h.dgT || 0) - dt; if (mv && h.dgT <= 0) { h.dgT = 0.55; sfx('drag', P.x, P.y, P.z); noise(P.x, P.y, P.z, 2.2, 'step'); }
};
const NAP_HD = Math.PI;                                      // たおれた敵の、頭の向き（体の向きとの差）
function stash(f, q) { dragEnd(); sfx('door', q.x, q.y + 1, q.z); fxSpark(q.x, q.y + 1.0, q.z, 26, [255, 226, 150], 2.5); fxLight(q.x, q.y + 1.2, q.z, 5, [2.2, 1.8, 0.9], 0.6); f.st = 'dead'; f.off = true; f.gone = 1; FG.kills++; plKi(14); for (const h of H) withHero(h, () => plHeal(12)); SH.arr = Math.min(SH.arrM, SH.arr + 2); if (ST.story) ST.story.stash = (ST.story.stash || 0) + 1; hudShout('かくした', 1); storyEvt('kill', f); storyEvt('stash', f); }

// ---------- 「調べる」の候補（k_obj.js の objTick から） ----------
function bodyActs(see) {
  if (ST.mode !== 'story' || PL.box) return false; const h = ME;
  if (h.st === 'drag') { let b = null, bd = 2.1; for (const q of HIDES) if (Math.abs(q.y - P.y) < 1) { const d = Math.hypot(q.x - P.x, q.z - P.z); if (d < bd) { bd = d; b = q; } } PL.act = b ? { label: '用具入れに、かくす', on: () => stash(h.df, b) } : { label: 'おろす', on: () => dragEnd() }; return true; } if (h.st !== 'loco' && h.st !== 'wall') return false;
  for (const f of FOES) { if (Math.abs(f.x - P.x) > 2 || Math.abs(f.z - P.z) > 2) continue; if (lullOk(f)) see(f.x, f.y + 0.9, f.z, 1.8, 1.35, 1.5, { label: '眠らせる', on: () => lullGo(f) }, 0.05); else if (f.st === 'nap') see(f.x, f.y + 0.9, f.z, 1.7, 1.7, 0.9, { label: '引きずって、はこぶ', on: () => dragGo(f) }, 0.05); } return false;
}
// 眠っている敵の「z」（重ねて描く板）
function bodyMarks(g, C, u) { for (const f of FOES) { if (f.st !== 'nap' || f.off || f.d > 40) continue; for (let i = 0; i < 3; i++) { const t = (ST.t * 0.55 + i / 3 + f.id * 0.37) % 1, q = ovAt(C, f.x + 0.18 * Math.sin(t * 5 + i), f.y + 0.45 + t * 0.95, f.z); if (q[2] < 0.4) continue; g.globalAlpha = Math.sin(t * 3.14) * 0.95; ovText(g, 'z', q[0], q[1], (11 + t * 15) * u * clamp(7 / q[2], 0.5, 1.4) + 3, f.nt < 8 ? '#ffb070' : '#cfe6ff'); } g.globalAlpha = 1; } }

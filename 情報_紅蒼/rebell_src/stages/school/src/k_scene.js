'use strict';
// ============================================================
//  k_scene.js : 見せ場（はじまり・二人の仕掛け・結末）と、空のひび
//    openingScene(end)   昼休みの校庭で、昔の四角と会う → 空にひび・大機兵 → 灯がうばわれる
//    pairCut(立つ所, end) 紅の印と蒼の印を、同時に断つ   liftShut(id, end) 紅が持ちあげ、蒼がくぐる
//    duoSplit(i, 場所)・duoJoin()  ふたてに分かれる・合流する
//    endingScene(end)    とどく手 → チャイムのつづき → 別れ
//  会話の中身・仕掛けは、この作品のために考えた案。四角が、なぜ のちに帝国の騎士になるのかは、ここでは言わない
// ============================================================
const finW = (v, s) => { const e = $('fin'); e.style.transition = s ? 'opacity ' + s + 's' : 'none'; e.style.opacity = v; };      // 画面いっぱいの、白い光（会話の枠は、その上に出る）
// ---------- 空のひび ----------
const CRK = { k: 0, on: 0, c: [47, 45, 2], L: null };
function crackMake() {
  const R = mkRnd(61225), L = []; for (let b = 0; b < 9; b++) { let a = b / 9 * 6.283 + (R() - 0.5) * 0.5, x = 0, y = 0, d = 0, w = 0.62 + R() * 0.4; const n = 5 + Math.floor(R() * 4); for (let i = 0; i < n; i++) { const l = 2.4 + R() * 3.4, c = a + (R() - 0.5) * 1.35, x1 = x + Math.cos(c) * l * 1.35, y1 = y + Math.sin(c) * l; L.push([x, y, x1, y1, d, d + l, w * (1 - i / (n + 0.6))]); if (R() < 0.36) { const e = c + (R() < 0.5 ? 1 : -1) * (0.6 + R() * 0.5), m = 1.6 + R() * 2.6; L.push([x1, y1, x1 + Math.cos(e) * m * 1.3, y1 + Math.sin(e) * m, d + l, d + l + m, w * 0.42 * (1 - i / (n + 1))]); } x = x1; y = y1; d += l; } } CRK.L = L;
}
function crackDraw(dt) {
  const C = CRK; C.k = clamp(C.k + (C.on ? dt * 1.6 : -dt * 0.45), 0, 1); if (C.k <= 0 || P.y > 4 || P.z < 12 && ST.cine !== 2) return; if (!C.L) crackMake(); const D = 34 * C.k, c = C.c, u = 0.86 + 0.14 * Math.sin(ST.t * 3.1), at = (x, y) => [c[0] + x, c[1] + y * 0.86, c[2] + y * 0.36];
  for (const q of C.L) { if (q[4] > D) continue; const f = Math.min(1, (D - q[4]) / (q[5] - q[4])), x1 = q[0] + (q[2] - q[0]) * f, y1 = q[1] + (q[3] - q[1]) * f, dx = x1 - q[0], dy = y1 - q[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l; for (const [w, col, a] of [[q[6] * 2.6, [150, 110, 255], 0.55 * u], [q[6] * 0.62, [255, 236, 255], 1]]) fxQuad([at(q[0] - nx * w, q[1] - ny * w), at(x1 - nx * w, y1 - ny * w), at(x1 + nx * w, y1 + ny * w), at(q[0] + nx * w, q[1] + ny * w)], [[0, -1], [0, -1], [0, 1], [0, 1]], col, a, 2, 1); }
  fxAdd({ x: c[0], y: c[1], z: c[2], k: 0, s: 9 * C.k, s1: 9 * C.k, l: 0.05, c: [200, 170, 255], a: 0.5 * u });
}
// ---------- 印（紅・蒼） ----------
const SEAL = { T: null, k: 0, on: false, t: 0 };
function sealSet(T, on) { if (T) SEAL.T = T; SEAL.on = !!on; }
function sealDraw(dt) {
  const S = SEAL; S.t += dt; S.k = clamp(S.k + (S.on ? dt * 1.8 : -dt * 3), 0, 1); if (!S.T || S.k <= 0) return; S.T.forEach((p, i) => { if (!p) return; const c = H[i].c, k = S.k, b = 0.5 + 0.5 * Math.sin(S.t * 2.6 + i * 3.14); for (let j = 0; j < 2; j++) prop('wa', mM(mT(p[0], p[1], p[2]), mY(S.t * (j ? -0.8 : 1.1)), mX(j ? 0.5 : -0.3), mS(0.62 * k, 0.62 * k, 1)), { gc: c, glow: 2.6 + b }); fxAdd({ x: p[0], y: p[1], z: p[2], k: 4, s: 0.42 * k, s1: 0.42, l: 0.05, c, a: 0.9, rot: S.t }); fxAdd({ x: p[0], y: p[1], z: p[2], k: 0, s: 1.0 * k, s1: 1.0, l: 0.05, c, a: 0.32 + 0.12 * b }); RD.PL.push({ x: p[0], y: p[1], z: p[2], r: 5, c: c.map(v => v / 255 * 1.2 * k) }); if (Math.random() < dt * 14) fxAdd({ x: p[0] + rr1(0.5), y: p[1] - 0.7, z: p[2] + rr1(0.5), vy: 0.7, k: 0, s: 0.05, s1: 0, l: 1.2, c, a: 0.9 }); });
}
// 二人を、それぞれの場所へ。遠ければ、光になってとぶ。A = [[x, z, 向き°], …]
function pairTo(A, y, then) {
  let n = 0; const ok = () => { if (++n === 2 && then) then(); }; H.forEach((h, i) => { const a = A[i], d = Math.hypot(h.P.x - a[0], h.P.z - a[1]); if (h.PL.dead) plRaise(h, 0.5); if (d > 7 || Math.abs(h.P.y - y) > 0.7) { withHero(h, () => fxWarp(P, h.c)); stagePut(i, a[0], y, a[1], a[2]); withHero(h, () => fxWarp(P, h.c)); ok(); } else stageGo(i, [[a[0], a[1]]], clamp(d / 0.85, 1.6, 6.5), () => { stageTurn(i, a[2]); ok(); }); if (STG.M[i]) STG.M[i].yf = a[2] * D2R; });
}
const CUT_JOY = [['joy', 'gentle'], ['proud', 'clap'], ['cheer', 'nod'], ['peace', 'laugh']]; let CUT_N = 0;      // 断ったあとの、二人のしぐさ [紅, 蒼]
// 「せーの」で、二つの印を断つ：紅の顔 → 蒼の顔 → 引いた絵で、同時の一太刀
function pairCut(A, y, end, line) {
  DUO.stage = 1; const T = SEAL.T, m = [(A[0][0] + A[1][0]) / 2, (A[0][1] + A[1][1]) / 2], a = A[0][2] * D2R, c = [(T[0][0] + T[1][0]) / 2, (T[0][1] + T[1][1]) / 2, (T[0][2] + T[1][2]) / 2], w = Math.hypot(A[0][0] - A[1][0], A[0][1] - A[1][1]), t0 = 1.85; pairTo(A, y);
  const up = (i, t) => { const q = A[i], b = q[2] * D2R, s = i ? 1 : -1, k = hsSm(0, 1, t), R = 1.95 - 0.35 * k, g = b + s * (0.62 - 0.12 * k), e = [q[0] + Math.sin(g) * R, y + 1.42, q[1] - Math.cos(g) * R], h = rayHit(q[0], y + 1.4, q[1], e[0], e[1], e[2], 1); if (h < 1) { e[0] = q[0] + (e[0] - q[0]) * Math.max(0.5, h - 0.08); e[2] = q[1] + (e[2] - q[1]) * Math.max(0.5, h - 0.08); } const o = lookAt(e, [q[0], y + 1.22, q[1]]); o.fov = 0.74; o.roll = s * 0.07; return o; };
  cine({ T: 4.5, cam: t => {
      if (t < 0.95) return up(0, t / 0.95); if (t < t0 - 0.22) return up(1, (t - 0.95) / 0.7);
      const k = hsSm(t0 - 0.22, 4.5, t), R = 2.0 + w * 0.58 - 0.5 * k, b = a + 0.42 - 0.34 * k, e = [m[0] - Math.sin(b) * R, y + 1.62 - 0.12 * k, m[1] + Math.cos(b) * R], h = rayHit(m[0], y + 1.6, m[1], e[0], e[1], e[2], 1); if (h < 1) { e[0] = m[0] + (e[0] - m[0]) * Math.max(0.4, h - 0.1); e[2] = m[1] + (e[2] - m[1]) * Math.max(0.4, h - 0.1); } const q = lookAt(e, [c[0] * 0.6 + m[0] * 0.4, y + 1.12, c[2] * 0.6 + m[1] * 0.4]); q.fov = 1.0 - 0.14 * k; return q; },
    on: [[0.02, () => { H.forEach((h, i) => { h.mood = 'serious'; const o = A[i][2]; if (Math.hypot(h.P.x - A[i][0], h.P.z - A[i][1]) < 0.12) stageTurn(i, o); }); if (line) say(line, { pr: 2 }); }], [0.90, () => H.forEach((h, i) => withHero(h, () => { if (Math.hypot(P.x - A[i][0], P.z - A[i][1]) > 0.1) { STG.M[i] = null; P.x = A[i][0]; P.z = A[i][1]; P.y = floorAt(P.x, y + 0.6, P.z, 0.4); } P.by = A[i][2] * D2R; stageAct(i, 'stance'); }))],
      [t0 - 0.46, () => H.forEach((h, i) => { stageAct(i, { id: 'tech1', from: i ? 0.0 : 0.15 }); h.g.hot = 0.3; })], [t0 - 0.2, () => sfx('swing2')],
      [t0, () => { sfx('link1'); camKick(CF.calm ? 0.3 : 0.8); slowmo(CF.calm ? 0.6 : 0.3, 0.3); T.forEach((p, i) => { const q = H[i].c; fxAdd({ x: p[0], y: p[1], z: p[2], k: 4, s: 0.8, s1: 4.2, l: 0.5, c: q, a: 1 }); fxAdd({ x: p[0], y: p[1], z: p[2], k: 1, s: 0.3, s1: 3.4, l: 0.7, c: q, a: 1 }); fxSpark(p[0], p[1], p[2], 40, q, 7); fxLight(p[0], p[1], p[2], 12, q.map(v => v / 255 * 5), 0.7); for (let j = 0; j < 26; j++) fxAdd({ x: p[0] + rr1(0.5), y: p[1] + rr1(0.5), z: p[2] + rr1(0.5), vx: rr1(2.4), vy: 0.5 + Math.random() * 2.4, vz: rr1(2.4), k: 7, s: 0.12 + Math.random() * 0.1, s1: 0.02, l: 1.0 + Math.random() * 0.5, c: q, a: 1, g: 3, vr: rr1(9) }); }); sealSet(null, false); hudShout('せーのっ！', 2); }],
      [3.0, () => { sfx('right'); const q = CUT_JOY[CUT_N++ % CUT_JOY.length]; H.forEach((h, i) => { const o = A[i ^ 1], v = Math.atan2(o[0] - A[i][0], -(o[1] - A[i][1])) / D2R; h.mood = i ? 'gentle' : 'laugh'; stageAct(i, { id: q[i], fade: 0.24 }); stageTurn(i, A[i][2] + angD(v * D2R, A[i][2] * D2R) / D2R * 1.12); h.lk = [o[0], y + 1.4, o[1]]; }); }]],      // 顔を見あわせる（少しだけ、手前へひらく）
    end: () => { DUO.stage = null; sealSet(null, false); for (const h of H) { h.mood = null; h.lk = null; h.P.by = A[h.i][2] * D2R; withHero(h, () => hGo('loco', 'idle', { fade: 0.2 })); } camReset(); if (end) end(); } });
}
// 青い月の光に、二人でふれる：光が二つに分かれて、大鎌と刀が、弓になる
const BOWS = { k: 0, t: 0 };                                 // k = 光のこさ（0 で見えない。場面の外では、置いてある光が見えている）
function bowScene(p, y, end) {
  const A = [[p[0] - 0.78, p[2] + 0.62, 32], [p[0] + 0.78, p[2] + 0.62, -32]], sm = hsSm, go = H.map(() => null); DUO.stage = 1; pairTo(A, y); for (const h of H) h.bare = true; let cut = 0; const hand = i => [p[0] + (i ? 0.12 : -0.12), p[1] + 0.10, p[2] + 0.10];
  const tie = k => H.forEach((h, i) => { h.reach = k > 0.01 && Math.hypot(h.P.x - A[i][0], h.P.z - A[i][1]) < 0.4 ? { [i ? 'R' : 'L']: hand(i), k } : null; h.lk = k > 0.01 ? [p[0], p[1] + 0.1, p[2]] : null; });
  cine({ T: 7.4, cam: t => {
      if (t < 2.75) { const k = sm(0, 2.75, t), e = [p[0] + 0.55 - 0.45 * k, p[1] + 0.34 - 0.06 * k, p[2] - 2.05 + 0.22 * k], q = lookAt(e, [p[0], p[1] + 0.08, p[2] + 0.3]); q.fov = 0.86; return q; }
      const k = sm(2.75, 7.4, t), a = -0.52 + 0.46 * k, R = 2.45 - 0.35 * k, e = [p[0] + Math.sin(a) * R, y + 1.02 + 0.20 * k, p[2] + 0.62 - Math.cos(a) * R], q = lookAt(e, [p[0], y + 0.92, p[2] + 0.62]); q.fov = 0.90; return q; },
    tick: (t, dt) => { if (!cut) { tie(sm(0.95, 1.65, t)); const g = 1 + 1.6 * sm(1.4, 2.6, t); RD.PL.push({ x: p[0], y: p[1], z: p[2], r: 4.5, c: [0.35 * g, 0.62 * g, 1.15 * g] }); if (Math.random() < dt * 40 * g) { const a = Math.random() * 6.28, r = 0.5 + Math.random() * 0.7; fxAdd({ x: p[0] + Math.cos(a) * r, y: p[1] + rr1(0.5), z: p[2] + Math.sin(a) * r, vx: -Math.cos(a) * r * 1.6, vy: 0, vz: -Math.sin(a) * r * 1.6, k: 0, s: 0.05, s1: 0.01, l: 0.6, c: [150, 210, 255], a: 0.95 }); } }
      if (t > 3.35) H.forEach((h, i) => { if (t < 6.3) { if (h.st !== 'bow') withHero(h, () => { hGo('bow'); }); h.ayaw = A[i][2] * D2R + (i ? 0.30 : -0.30); h.apit = 0.42 * sm(3.35, 4.1, t); h.PL.bow = Math.max(0.001, 0.85 * sm(4.0, 5.2, t)); } }); },
    on: [[0.05, () => say(['A', 'puzzled', '……よんでる、みたい。'], { pr: 2 })], [0.95, () => { H[0].mood = 'sparkle'; H[1].mood = 'hatto'; sfx('lamp1'); }], [1.5, () => sfx('mbreak', p[0], p[1], p[2])],
      [2.62, () => { sfx('link1'); hudBig('手に入れた', '月の弓', '青い月の光が、武器のかたちを変えた', 2); fxAdd({ x: p[0], y: p[1], z: p[2], k: 4, s: 0.6, s1: 4.6, l: 0.6, c: [170, 220, 255], a: 1 }); fxAdd({ x: p[0], y: p[1], z: p[2], k: 1, s: 0.3, s1: 4.2, l: 0.8, c: [150, 205, 255], a: 1 }); fxLight(p[0], p[1], p[2], 12, [1.6, 2.8, 5.0], 0.8); fxSpark(p[0], p[1], p[2], 50, [170, 220, 255], 6); if (end.got) end.got(); }],
      [2.75, () => { cut = 1; tie(0); H.forEach((h, i) => { h.bare = false; h.lk = null; h.mood = 'smile'; h.g.hot = 1; withHero(h, () => { plWep(2); PL.arrT = 9; P.by = A[i][2] * D2R; }); const q = h.P; for (let j = 0; j < 30; j++) { const u = j / 30; fxAdd({ x: p[0] + (q.x - p[0]) * u + rr1(0.1), y: p[1] + 0.2 * Math.sin(u * 3.14) + rr1(0.1), z: p[2] + (q.z - p[2]) * u + rr1(0.1), k: j % 3 ? 0 : 4, s: 0.12, s1: 0.01, l: 0.4 + u * 0.7, c: h.c, a: 1 }); } fxLight(q.x, q.y + 1.2, q.z, 6, h.c.map(v => v / 255 * 3), 0.7); }); }],
      [3.3, () => sfx('bdraw')], [5.3, () => { sfx('bfull'); H.forEach(h => fxAdd({ x: h.P.x, y: h.P.y + 0.05, z: h.P.z, k: 1, flat: 1, s: 0.3, s1: 1.9, l: 0.6, c: h.c, a: 1 })); }], [6.30, () => H.forEach(h => { h.mood = h.i ? 'happy' : 'sparkle'; withHero(h, () => { PL.bow = 0; hGo('act', 'idle', { fade: 0.25 }); }); })]],
    end: () => { if (!cut && end.got) end.got(); tie(0); DUO.stage = null; for (const h of H) { h.bare = false; h.mood = null; h.lk = null; h.reach = null; h.apit = 0; withHero(h, () => { if (PL.wep !== 2) plWep(2); PL.bow = 0; hGo('loco', 'idle', { fade: 0.2 }); }); } camReset(); end(); } });
}
// 紅がシャッターを持ちあげて、蒼がすべりこみ、中からあける。s = シャッター（X 向き・+z が中）
function liftShut(id, end) {
  const s = SHUT.find(q => q.id === id), y = s.y, A = [[s.x + 0.35, s.z - 0.62, 180], [s.x - 0.95, s.z - 1.15, 180]]; DUO.stage = 1; pairTo(A, y); s.lift = 0; H[0].bare = true;
  const up = k => { s.lift = k; s.hold = 1; s.k = 1 - 0.36 * k; const w = s.y + s.h * (1 - s.k); H[0].reach = k > 0 ? { L: [s.x + 0.35 + 0.24, Math.min(y + 1.62, w + 0.02), s.z - 0.10], R: [s.x + 0.35 - 0.24, Math.min(y + 1.62, w + 0.02), s.z - 0.10], k: Math.min(1, k * 4) } : null; };
  cine({ T: 5.7, cam: t => { const k = hsSm(0, 5.7, t), e = [s.x + 3.0 - 0.5 * k, y + 1.50 - 0.18 * k, s.z - 2.45 + 0.05 * k], q = lookAt(e, [s.x - 0.2, y + 0.92, s.z - 0.1]); q.fov = 0.98; return q; },
    tick: (t, dt) => { if (t > 1.0 && t < 3.88) { up(hsSm(1.0, 1.9, t)); if (Math.random() < dt * 20) fxAdd({ x: s.x + rr1(1.4), y: s.y + s.h * (1 - s.k), z: s.z, vy: -0.4, k: 3, s: 0.06, s1: 0.22, l: 0.6, c: [205, 200, 190], add: 0, a: 0.4 }); } if (t > 2.25 && t < 3.05) withHero(H[1], () => { P.z += dt * 3.2; P.x += dt * 0.35; }); },
    on: [[0.9, () => { stageTurn(0, 180); say(['K', 'resolve', 'ん〜〜っ……！　蒼、いまっ！', 'tight'], { pr: 2 }); H[0].mood = 'tight'; }], [1.05, () => sfx('shutter', s.x, y + 1, s.z)], [2.2, () => { stageAct(1, { id: 'slide', from: 0.05, turn: 180 }); sfx('dodge'); H[1].mood = 'focus'; }], [3.15, () => { withHero(H[1], () => { hGo('act', 'idle', { fade: 0.2 }); }); }], [3.6, () => { sfx('btn', s.x, y + 1, s.z + 1); say(['A', 'smile', 'あいたよ。……もう、いいよ。'], { pr: 2 }); }], [3.9, () => { s.hold = 0; s.k = 0.64; H[0].reach = null; shutSet(id, false); sfx('shutter', s.x, y + 1, s.z); H[0].mood = 'happy'; stageAct(0, 'joy'); }], [4.0, () => { stageTurn(1, 8); H[1].mood = 'smile'; H[1].lk = [H[0].P.x, y + 1.35, H[0].P.z]; }]],
    end: () => { s.hold = 0; s.k = Math.min(s.k, 0.5); shutSet(id, false); H[0].reach = null; H[0].bare = false; H[1].lk = null; DUO.stage = null; for (const h of H) { h.mood = null; withHero(h, () => hGo('loco', 'idle', { fade: 0.2 })); } camReset(); if (end) end(); } });
}
// ---------- ふたてに分かれる ----------
// i = その場に残る方（0 紅・1 蒼）、p = [x, y, z, 向き°]。もう一方を、動かす方にする
function duoSplit(i, p) { const h = H[i]; withHero(h, () => { P.x = p[0]; P.y = p[1]; P.z = p[2]; P.by = P.yaw = p[3] * D2R; P.vx = P.vz = 0; hGo('loco', 'idle'); }); h.vy = p[3] * D2R; DUO.post = [p[0], p[1], p[2], p[3] * D2R]; if (ACT === i) { DUO.mode = 'post'; duoSwap(true); DUO.post = [p[0], p[1], p[2], p[3] * D2R]; } DUO.mode = 'post'; }
function duoJoin(quiet) { if (DUO.mode !== 'post') return; DUO.mode = 'follow'; DUO.post = null; const m = mateH(); if (Math.hypot(m.P.x - P.x, m.P.z - P.z) > 6 || Math.abs(m.P.y - P.y) > 1) mateNear(m, true, quiet); }

// ---------- はじまり ----------
const OP = { K: [44.9, 59.4, -22], A: [46.15, 60.15, -36], B: [43.5, 55.9, 157] };
function openingScene(end) {
  DUO.stage = 1; DUO.mode = 'follow'; BOSS.f = null; foeClear(); SM.steal.length = 0; CRK.on = 0; CRK.k = 0; RD.gray = RD.grayT = 0; MNA.on = true; MNA.live = 1; MNA.fz = 0; for (const m of MINNA) m.k = 0; for (let i = 0; i < 5; i++) { LAMPS[i].lit = true; LAMPS[i].k = 1; RD.zones[i].g = 0; } ST.todLock = 1; setTod(true);
  stagePut(0, OP.K[0], null, OP.K[1], OP.K[2]); stagePut(1, OP.A[0], null, OP.A[1], OP.A[2]); BOY.shard = 0; boyPut(OP.B[0], null, OP.B[1], OP.B[2], 'stand'); BOY.lk = 'k'; finW(1, 0); const y = P.y, W1 = [47.9, y + 1.62, 54.6, 44.7, y + 0.98, 58.4, 0.92];
  talk([
    ['B', 'smile', '……あの。\n大丈夫？', { cam: 'over', lk: 'b', fb: 'worry' }],
    ['W', '', '', { t: 1.3, ev: () => finW(0, 1.4), cam: 'over' }],
    ['K', 'resolve', '……え。', { cam: 'k', fk: 'hatto', hk: 'gasp' }],
    ['A', 'surprise', 'この声……。', { cam: 'a', fa: 'hatto', ha: 'gasp' }],
    ['B', 'smile', '校庭の まんなかに、急に いたから。\nびっくりした。', { cam: 'b' }],
    ['B', 'smile', '立てる？\n保健室なら、開いてるよ。'],
    ['K', 'surprise', '…………四角？', { cam: 'k', fk: [[0, 'hatto'], [2.4, 'setsunai']], hk: 'lean' }],
    ['S', 'smile', 'うん。四角 明宏です。\n……あれ。どこかで、会ったっけ。', { cam: 'b', b: 'neck' }],
    ['A', 'fluster', 'な、名札！\nほら、名札に 書いてあったから。', { cam: 'a', b: 'stand', a: 'point', fa: [[0, 'startle'], [0.6, 'trouble'], [2.4, 'awkward']], hk: 'nod2' }],
    ['S', 'smile', '名札、つけてないけど。', { cam: 'b' }],
    ['A', 'puzzled', '（紅。……この人、\n　まだ、なにも知らない 四角だよ。）', { cam: 'two', lk: 'each', fa: 'sad', k: 'stand', a: { id: 'talk', fade: 0.3 }, ha: 'lean', fk: [[0, 'normal'], [0.9, 'sad']], hk: [[0.9, 'down']] }],
    ['K', 'regret', '（…………うん。）', { cam: 'k', lk: 'b', fk: [[0, 'sad'], [1.5, 'setsunai']], hk: [[0.3, 'deep']] }],
    ['S', 'smile', '二人とも、変わった服だね。\n演劇部の、衣装？', { cam: W1, k: { id: 'idle', fade: 0.3 }, fk: [[0, 'normal'], [0.7, 'surprise']], hk: [[0.5, 'down']], fa: [[0, 'normal'], [1.0, 'trouble']], ha: [[0.9, 'down']] }],
    ['K', 'wry', 'えっ。……そう！　それ！', { cam: 'two', k: ['surprise', { id: 'idea', at: 0.95 }], fk: [[0, 'surprise'], [1.05, 'awkward']], ha: [[1.5, 'nod']], fa: [[0, 'surprise'], [1.0, 'smile']] }],
    ['A', 'cool', '通りすがりの、演劇部です。', { a: { id: 'bow', hold: [1.15, 0.5] }, fa: [[0, 'calm'], [2.1, 'smile']], k: { id: 'nod', at: 0.8 }, fk: 'awkward' }],
    ['S', 'smile', 'はは。……へんな人たち。', { cam: 'b', fb: 'laugh' }],
  ], () => fallScene(() => talk([
    ['K', 'serious', 'あの よろい……帝国の！', { cam: 'k', lk: [42, LOW + 4, 49], b: 'shock', k: { id: 'point', hold: [1.0] }, fk: [[0, 'surprise'], [0.7, 'kiri']] }],
    ['A', 'awaken', '時環炉が こわれたとき、\nいっしょに 落ちてきたんだ……！', { cam: 'a', fa: [[0, 'hatto'], [1.3, 'focus']], ha: 'gasp', a: { id: 'stance', at: 1.2, fade: 0.3 } }],
    ['S', 'shout', 'みんなが……止まってる。\n色も、音も、消えていく。', { fb: 'surprise', cam: [46.4, y + 1.5, 53.4, 43.3, y + 1.05, 56.4, 0.95], b: { act: 'shock', turn: -70 } }],
    ['K', 'surprise', '四角！？　動けるの！？', { cam: 'k', lk: 'b', k: 'surprise', fk: [[0, 'startle'], [0.9, 'surprise']] }],
    ['S', 'serious', '……これ、かな。\nさっき、拾ったんだ。光ってたから。', { cam: 'b', b: { act: 'hold', shard: 1, turn: 157, lk: null } }],
    ['A', 'surprise', '（時の輪の、かけら……！）', { cam: 'a', fa: 'hatto', ha: 'gasp' }],
    ['S', 'serious', 'この学園には、灯が 五つある。\n時をつないでる、って いわれてる灯。', { cam: 'b', b: { act: 'look', lk: 'a' } }],
    ['S', 'serious', 'これを持ってると、見えるんだ。\nあれが、五つとも うばったところ。'],
    ['S', 'smile', 'でも、灯は 帰る場所を おぼえてる。\nそばで 手をかざせば、もどるはず。'],
    ['S', 'serious', 'ぼくは、放送室へ行く。\nあそこなら、校舎じゅうに 声が届く。', { cam: W1 }],
    ['K', 'surprise', 'えっ、待って！\nひとりじゃ あぶない――', { cam: 'k', k: 'no', fk: [[0, 'surprise'], [1.0, 'trouble']] }],
    ['S', 'smile', '大丈夫。\n……足は、速くないけど。', { cam: 'b', b: 'stand', fb: 'shy' }],
    ['W', '', '', { t: 1.7, cam: [47.4, y + 1.7, 62.6, 45.0, y + 1.0, 54.0, 0.95], b: { shard: 0, lk: null, go: [[47.6, 52.4], [56, 38], [63, 22]], v: 3.5 }, lk: 'b' }],
    ['K', 'serious', '……蒼。', { cam: 'k', fk: [[0, 'sad'], [0.9, 'kiri']], hk: [[0, 'down'], [0.9, 'nod']] }],
    ['A', 'awaken', 'うん。\nあの人には、さわらせない。', { cam: 'a', lk: 'each', a: 'resolve', fa: [[0, 'resolve'], [1.4, 'focus']], ha: 'nod' }],
    ['K', 'resolve', '行くよ！', { cam: 'two2', lk: null, k: 'stance', a: 'stance', auto: 1.1, fk: 'shout', fa: 'focus' }],
  ], () => { boyAct({ off: 1 }); finW(0, 0); DUO.stage = null; duoSettle(); if (end) end(); }, { stage: 1 })), { stage: 1 });
}
// 学校のチャイムが、とちゅうで止まる（音の高さが、ずるずると下がる）
function auChimeCut(t) { let s = t; for (const x of [0, 4, 2, -5]) { auBell(65 + x, s, 0.16, 2.2, AU.sfx); s += 0.62; } s += 0.35; auBell(65, s, 0.16, 1.4, AU.sfx); s += 0.62; for (let i = 0; i < 5; i++) auBell(66 - i * 0.9, s + i * 0.13, 0.12 - i * 0.018, 0.5, AU.sfx); auTone(s + 0.1, 1.5, 300, 40, 0.10, 0.02, AU.sfx, 'sawtooth'); auNoise(s + 0.25, 1.6, 'bandpass', 2600, 0.7, 0.10, 0.02, AU.sfx); }
function fallScene(end) {
  const y = LOW, g = [42, y, 49]; let done = 0; H[0].lk = H[1].lk = [46, y + 6, 10]; BOY.lk = [46, y + 6, 10]; BOY.act = 'stand';
  const land = () => { if (done) return; done = 1; const f = BOSS.f; f.dy = 0; f.fl = 1; for (let i = 0; i < 3; i++) fxSmash(g[0] + rr1(2), y, g[2] + rr1(2), 3.2 - i * 0.6); for (let i = 0; i < 46; i++) { const a = Math.random() * 6.283, v = 5 + Math.random() * 7; fxAdd({ x: g[0] + Math.cos(a) * 2, y: y + 0.3, z: g[2] + Math.sin(a) * 2, vx: Math.cos(a) * v, vy: 1 + Math.random() * 3, vz: Math.sin(a) * v, dr: 1.8, k: 3, s: 0.8, s1: 2.8, l: 1.8, c: [214, 200, 178], add: 0, a: 0.5, rot: Math.random() * 6 }); } sfx('bsmash', g[0], y, g[2]); sfx('mbreak', g[0], y, g[2]); camKick(CF.calm ? 0.4 : 1); for (const h of H) { h.mood = h.i ? 'startle' : 'tight'; h.lk = [42, y + 4, 49]; } stageAct(0, { id: 'guard', from: 0.1, turn: -14 }); stageAct(1, { id: 'surprise', turn: -20 }); gustAt(1, 0.3, 1, 0.1, 1.6); BOY.lk = [42, y + 5, 49]; BOY.act = 'shock'; BOY.ty = -14 * D2R; };
  const all = () => { if (!BOSS.f) bossSpawn('sleep'); land(); BOSS.f.dy = 0; BOSS.f.st = 'sleep'; SM.steal.length = 0; ST.todLock = undefined; ST.todS = 0.08; setTod(true); for (let i = 0; i < 5; i++) lampState(i, false); RD.gray = RD.grayT = ZG; MNA.live = 0; MNA.fz = 1; CRK.on = 1; CRK.k = 1; };
  if (auLive()) { auHold(16); auChimeCut(AU.ctx.currentTime + 0.25); }
  cine({ T: 12.6, cam: t => {
      if (t < 3.3) { const k = hsSm(0, 2.6, t), q = lookAt([48.6 - 0.8 * k, y + 1.75 - 0.35 * k, 64.4 - 0.6 * k], [45.2, y + 2.0 + 9 * hsSm(1.6, 3.3, t), 52]); q.fov = 1.0; return q; }
      if (t < 5.3) { const f = BOSS.f, h = f ? f.dy || 0 : 60, q = lookAt([48.6, y + 1.35, 65.2], [42.6, y + 3.4 + Math.min(17, h * 0.42), 49]); q.fov = 1.08; return q; }
      const k = hsSm(5.3, 11.0, t), k2 = hsSm(10.2, 12.6, t), A = [14, 13, 96], B = [27, 2.5, 82], C = [44.6, LOW + 1.55, 65.4], m = mix3, q = lookAt(m(m(A, B, k), C, k2), m(m([62, 3, 32], [47, LOW + 4, 47], k), [42.6, LOW + 3.2, 49], k2)); q.fov = 1.0 - 0.10 * k2; return q; },
    tick: t => { const f = BOSS.f; if (f && !done) { const u = clamp((t - 3.5) / 1.05, 0, 1); f.dy = 74 * (1 - u * u); f.yaw = Math.PI + (1 - u) * 1.2; if (Math.random() < 0.7) fxAdd({ x: f.x + rr1(1.6), y: y + f.dy + 4 + rr1(3), z: f.z + rr1(1.6), k: 0, s: 0.9, s1: 0.1, l: 0.7, c: [190, 150, 255], a: 0.9 }); if (u >= 1) land(); } },
    on: [[0.9, () => { BOY.act = 'up'; }], [2.95, () => { CRK.on = 1; sfx('veil'); camKick(0.35); for (const h of H) { h.mood = h.i ? 'hatto' : 'surprise'; h.lk = CRK.c; headSet(h.i, 'gasp'); } BOY.lk = CRK.c; gustAt(0.55, 0.3, 1, 0.15, 3); }], [3.4, () => { bossSpawn('sleep').dy = 74; sfx('bcharge', 42, 20, 49); }], [5.4, () => { sfx('roar', 42, y + 4, 49); steal(4); }], [6.1, () => steal(3)], [6.2, () => { MNA.live = 0; MNA.fz = 1; RD.grayT = ZG; ST.todLock = undefined; ST.todS = 0.08; setTod(); }], [6.8, () => steal(2)], [7.5, () => steal(1)], [8.2, () => steal(0)], [11.6, () => { sfx('bkneel', 42, y, 49); }]],
    end: () => { all(); H[0].lk = H[1].lk = null; if (end) end(); } });
}

// ---------- 結末：とどく手 ----------
//  月の裏側では、のばした手が届かず、四角は光の中へ消えた。昔の学園では、届く
const EN = { t: 0, S: [], on: 0 };
function lightsHome(dt) {                                     // 大機兵の胸から、五つの光が、それぞれの棟へ帰っていく
  for (let j = EN.S.length - 1; j >= 0; j--) { const s = EN.S[j], z = RD.zones[s.i], b = [(z.a[0] + z.b[0]) / 2, z.b[1] - 1, (z.a[2] + z.b[2]) / 2], a = [42, LOW + 4.4, 49]; s.t += dt / 2.6; const u = Math.min(1, s.t), k = u * u * (3 - 2 * u), x = a[0] + (b[0] - a[0]) * k, y = a[1] + (b[1] - a[1]) * k + 20 * Math.sin(u * Math.PI), zz = a[2] + (b[2] - a[2]) * k; for (let i = 0; i < 3; i++) fxAdd({ x: x + rr1(0.6), y: y + rr1(0.6), z: zz + rr1(0.6), vx: rr1(0.5), vy: -0.3, vz: rr1(0.5), k: i === 2 ? 4 : 0, s: 1.3, s1: 0.1, l: 1.5, c: [255, 222, 140], a: 0.95 }); fxAdd({ x, y, z: zz, k: 0, s: 4, s1: 4, l: 0.05, c: [255, 232, 170], a: 1 }); if (s.t >= 1) { EN.S.splice(j, 1); fxAdd({ x: b[0], y: b[1] + 2, z: b[2], k: 1, s: 2, s1: 26, l: 1.4, c: [255, 226, 150], a: 0.8 }); sfx('lamp1', b[0], b[1], b[2]); } }
}
function auChimeRest() { if (!auLive()) return 0; auHold(12); let s = AU.ctx.currentTime + 0.1; for (const ph of [[0, 2, 4, 0], [4, 0, 2, -5], [-5, 2, 4, 0]]) ph.forEach((x, i) => { auBell(65 + x, s, 0.16, i === 3 ? 3.4 : 2.3, AU.sfx); s += i === 3 ? 1.45 : 0.64; }); return 1; }
function endingScene(end, from) {                               // from = 2・3・4 で、その場面から（撮影の台本が使う）
  const y = LOW, f = BOSS.f; ST.god = true; for (const h of H) { if (h.PL.dead) plRaise(h, 0.6); h.PL.inv = 9; } SMOKES.length = 0; const K0 = [43.4, 57.6, 0], A0 = [45.0, 58.5, -8]; let hold = 0;
  const pose = () => { stagePut(0, K0[0], null, K0[1], K0[2]); stagePut(1, A0[0], null, A0[1], A0[2]); };
  // 1) 光が帰り、空のひびがふさがり、夜が明ける
  const s1 = () => { DUO.stage = 1; pose(); H[0].lk = H[1].lk = [42, y + 12, 30]; ST.todLock = 3; cine({ T: 9.2, cam: t => { if (t < 3.2) { const k = hsSm(0, 3.2, t), q = lookAt([46.8 - 0.7 * k, y + 1.7, 62.6 - 0.5 * k], [43.8, y + 1.7 + 2.6 * k, 50]); q.fov = 1.0; return q; } const a = 3.6 + (t - 3.2) * 0.035, R = 112 + t * 2, q = lookAt([82 + Math.sin(a) * R, 30 + t * 0.7, 32 - Math.cos(a) * R], [74, 4, 28]); q.fov = 1.0; return q; },
      tick: (t, dt) => { lightsHome(dt); ST.todLock = 3 + hsSm(1.5, 7.5, t) * 0.92; setTod(); }, on: [[0.4, () => { CRK.on = 0; sfx('lamp0'); H[0].mood = H[1].mood = 'calm'; gustAt(0.42, 0.3, 1, 0.1, 3); }], ...[0, 1, 2, 3, 4].map(i => [1.0 + i * 0.7, () => { EN.S.push({ i, t: 0 }); sfx('orb', 42, y + 4, 49); }])], end: () => { EN.S.length = 0; CRK.on = 0; CRK.k = 0; ST.todLock = 3.92; setTod(true); s2(); } }); };
  // 2) 少年が、かけらを返しに来る
  const s2 = () => { pose(); boyPut(45.4, null, 45.0, 185, 'stand'); BOY.shard = 0; boyAct({ go: [[44.4, 52.6]], v: 3.3, then: () => boyAct({ act: 'pant', turn: 188, lk: null }) }); const W2 = [47.4, y + 1.6, 54.2, 44.1, y + 1.0, 56.4, 0.95]; talk([
      ['W', '', '', { t: 0.7, cam: [41.6, y + 1.7, 60.6, 44.6, y + 1.2, 50, 0.95], lk: 'b', fk: 'surprise', fa: 'surprise' }],
      ['S', 'shout', 'おーい！　二人ともー！'], ['K', 'surprise', '四角！？\n出てきちゃったの！？', { cam: 'k', lk: 'b', k: 'surprise', fk: [[0, 'startle'], [1.2, 'surprise']], fa: 'surprise' }], ['W', '', '', { t: 1.0, cam: W2 }],
      ['S', 'smile', 'はぁ、はぁ……。\nやった、ね。', { cam: [45.7, y + 1.28, 54.5, 44.42, y + 0.86, 52.8, 0.80] }], ['K', 'joy', 'うん！　やったよ！', { cam: 'k', k: 'joy', a: 'gentle' }],
      ['S', 'smile', 'これ、返すよ。\n二人が、さがしてた物でしょ。', { cam: 'b', b: { act: 'hold', shard: 1, turn: 188, lk: 'k' } }], ['A', 'surprise', 'えっ……。\nどうして、それを？', { cam: 'a', fa: [[0, 'surprise'], [1.3, 'hatto']], ha: 'gasp' }],
      ['S', 'smile', 'わかるよ。……放送室の 窓から、\nずっと 見てたから。', { cam: 'b', fb: 'shy' }], ['K', 'warm', '……四角。', { cam: 'k', fk: 'setsunai', hk: 'tilt' }],
    ], s3, { stage: 1 }); };
  // 3) のこっていた ひびが、少年の足もとで ひらく。紅が、手をのばす
  const s3 = () => { DUO.stage = 1; let hit = 0; const c = [44.4, 52.6], up = v => { BOY.die = v; }, grab = () => { if (hit) return; hit = 1; finW(0.92, 0.06); setTimeout(() => finW(0, 1.1), 120); sfx('lamp1'); sfx('link2'); camKick(CF.calm ? 0.2 : 0.5); slowmo(0.25, 0.5); BOY.y = floorAt(c[0], 0, c[1], 9); BOY.dy = 0; BOY.die = 0; BOY.mood = 'surprise'; };
    BOY.lk = null; cine({ T: 6.6, cam: t => { if (t < 2.0) { const k = hsSm(0, 2, t), q = lookAt([46.9 - 0.3 * k, y + 1.55, 55.4 - 0.5 * k], [44.2, y + 1.0 + 0.2 * k, 52.8]); q.fov = 0.92; return q; } if (t < 3.55) { const k = hsSm(2.0, 3.5, t), q = lookAt([46.9 - 0.5 * k, y + 1.62, 58.2 - 2.1 * k], [44.35, y + 1.30, 53.0]); q.fov = 1.0 - 0.22 * k; return q; } const k = hsSm(3.75, 6.5, t), q = lookAt([46.5 - 0.12 * k, y + 1.46 - 0.06 * k, 54.3 - 1.75 * k], [44.35 - 0.12 * k, y + 1.22 + 0.03 * k, 53.0 + 0.26 * k]); q.fov = 0.78 - 0.05 * k; return q; },
      tick: (t, dt) => { if (t > 0.7 && !hit) { const k = hsSm(0.7, 3.2, t); BOY.y = floorAt(c[0], 0, c[1], 9) + 0.42 * k; up(0.30 * k); BOY.act = 'lunge'; BOY.ty = 171 * D2R; for (let j = 0; j < 3; j++) { const a = Math.random() * 6.283, r = 0.2 + Math.random() * 1.0; fxAdd({ x: c[0] + Math.cos(a) * r, y: y + 0.1, z: c[1] + Math.sin(a) * r, vy: 1.8 + Math.random() * 2.4, k: j ? 0 : 2, len: 0.4, s: 0.06, s1: 0.01, l: 0.8, c: [214, 200, 255], a: 0.95 }); } fxAdd({ x: c[0], y: y + 0.08, z: c[1], k: 0, flat: 1, s: 2.4 * k + 0.4, s1: 2.4 * k + 0.4, l: 0.05, c: [200, 180, 255], a: 0.8 }); RD.PL.push({ x: c[0], y: y + 0.6, z: c[1], r: 7, c: [1.6 * k, 1.3 * k, 2.6 * k] }); }
        if (t > 2.2) { const h = H[0], b = BOY.hand; if (t < 3.55 && !hit) h.reach = { R: [b[0], b[1], b[2]], k: hsSm(2.4, 3.3, t) }; else h.reach = { R: [b[0], b[1], b[2]], L: [b[0] - 0.02, b[1] + 0.03, b[2] - 0.08], k: 1 }; } if (t > 3.45) grab(); },
      on: [[0.6, () => { sfx('veil'); sfx('bcharge'); H[0].mood = 'startle'; H[1].mood = 'surprise'; headSet(0, 'gasp'); headSet(1, 'gasp'); gustAt(0.6, -0.4, 1, 0.5, 2.4); H[0].lk = H[1].lk = [44.4, y + 1.2, 52.6]; }], [1.3, () => say(['K', 'surprise', '四角っ！！', 'roar'], { pr: 2, T: 1.2 })], [1.9, () => { const g = H[0].P; H[0].bare = true; fxSpark(g.x, g.y + 1.0, g.z, 18, [255, 120, 150], 2.2); sfx('stick', g.x, g.y, g.z); stageGo(0, [[44.12, 54.0]], 5.2, () => { stageAct(0, 'stance'); stageTurn(0, 14); }); H[0].mood = 'roar'; }], [2.3, () => stageGo(1, [[42.7, 55.3]], 4.2)], [3.5, () => { say(['K', 'resolve', '……つかまえた！', 'kuyashi'], { pr: 2, T: 2.4 }); H[0].mood = 'kuyashi'; H[1].mood = 'hatto'; }], [4.8, () => { H[0].mood = 'hatto'; H[0].lk = [44.4, y + 1.62, 52.72]; H[1].mood = 'relief'; }]],
      end: () => { grab(); BOY.act = 'reach'; H[0].reach = null; H[0].bare = false; vqClear(); s4(); } }); };
  // 4) チャイムのつづき。色と、みんなが、もどってくる
  const s4 = () => { stagePut(0, 44.0, null, 54.5, 12); stagePut(1, 45.4, null, 55.2, -20); boyPut(44.35, null, 52.9, 184, 'stand'); BOY.shard = 0; BOY.lk = 'k'; finW(0, 0.4); const W4 = [46.9, y + 1.55, 51.9, 44.5, y + 1.05, 54.0, 0.92],
      W5 = t => { const n = innerWidth < innerHeight * 1.2, e = n ? [43.2, y + 1.76, 55.1] : [42.88, y + 1.42, 54.42], o = n ? [44.24, y + 1.24, 53.15] : [44.2, y + 1.29, 53.15], q = lookAt(mix3(e, o, CF.calm ? 0 : 0.05 * (1 - Math.exp(-t * 0.35))), o); q.fov = n ? 0.80 : 0.66; return q; }; talk([      // W5 = かけらをわたす手もと（顔と、手の上のかけらが、両方見える）
      ['S', 'serious', '…………っ。\n……あり、がとう。', { cam: 'b', fb: 'sad' }], ['K', 'sad', '……よかった。\n…………今度は、届いた。', { cam: 'k', lk: 'b', fk: [[0, 'relief'], [1.0, 'nakiwarai']], hk: 'breath', fa: 'setsunai' }], ['S', 'smile', '……今度は？', { cam: 'b', fb: 'normal' }], ['K', 'wry', '……なんでもない！', { cam: 'k', k: 'gentle', fk: [[0, 'awkward'], [1.3, 'happy']], fa: 'gentle' }],
      ['N', '', '――チャイムの つづきが、鳴りはじめた。', { cam: [40.2, y + 2.2, 62.6, 45.0, y + 2.4, 48, 1.0], ev: () => { if (!hold) { hold = 1; auChimeRest(); } finW(0.85, 0.5); setTimeout(() => finW(0, 1.6), 620); RD.grayT = 0; RD.gray = Math.min(RD.gray, 0.2); ST.todLock = 1; setTod(true); MNA.live = 1; MNA.fz = 0; for (const h of H) h.lk = [47, y + 8, 12]; BOY.lk = [47, y + 8, 12]; for (let i = 0; i < 60; i++) fxAdd({ x: 42 + rr1(14), y: y + Math.random() * 3, z: 50 + rr1(12), vy: 0.7 + Math.random(), k: i % 3 ? 0 : 4, s: 0.09, s1: 0.02, l: 3, c: [255, 232, 160], a: 0.95 }); }, auto: 3.4 }],
      ['S', 'smile', 'みんなが、動いてる……。\n昼休みの、つづきだ。', { cam: 'b', fb: 'idea' }], ['A', 'relief', 'お昼休み、まだ 半分 のこってるね。', { cam: 'a', lk: 'b', a: 'relief', fa: [[0, 'relief'], [1.6, 'smile']] }],
      ['S', 'smile', 'ねえ。……その鎌、\nだれが 作ったの？', { cam: W4, b: { lk: 'k' } }], ['K', 'surprise', '……え。', { cam: 'k', lk: 'b', fk: 'hatto', hk: 'gasp' }], ['K', 'warm', '…………友だち。\nすっごく、腕のいい。', { fk: [[0, 'setsunai'], [1.3, 'gentle']], hk: [[0, 'down'], [1.3, 'tilt']] }],
      ['S', 'smile', 'いいな。……ぼくも、いつか、\nそういうのを 作ってみたい。', { cam: 'b', fb: 'shy' }], ['A', 'smile', '作れるよ。\n……きっと。', { cam: 'a', fa: 'gentle', ha: [[0.2, 'nod']] }], ['K', 'grin', 'うん。ぜったい！', { cam: 'k', k: 'nod', fk: 'joy', fa: 'happy' }],
      ['S', 'smile', 'じゃあ、これ。\n……はい。', { cam: W5, b: { act: 'reach', shard: 1, lk: 'k' } }], ['N', '', '時の輪の かけらを、うけとった。', { cam: W4, b: { act: 'stand', shard: 0 }, ev: () => { sfx('omoi'); SM.kake = 1; const p = BOY.hand; fxSpark(p[0], p[1], p[2], 30, [255, 230, 160], 3); } }],
      ['S', 'smile', 'そうだ。\n名前、聞いてなかった。', { cam: 'b', fb: 'idea' }], ['K', 'tehe', '……ないしょ！', { cam: 'k', k: 'shh', fk: [[0, 'wink'], [1.9, 'smile']] }], ['A', 'tease', 'ふふっ。\n……いつか、わかるよ。', { cam: 'a', a: 'shh', fa: [[0, 'happy'], [1.0, 'smirk']], k: 'peace', fk: 'happy' }], ['S', 'smile', 'なにそれ。\n……じゃあ、それまで 覚えておく。', { cam: 'b', fb: 'laugh' }],
      ['W', '', '', { t: 1.6, cam: [45.5, y + 1.7, 58.6, 44.55, y + 1.25, 53.6, 0.95], ev: () => { sfx('warp'); EN.on = 1; } }],
      ['K', 'warm', '（……またね、四角。）', { cam: 'k', lk: 'b', k: { id: 'wave', rate: 0.8 }, fk: 'nakiwarai' }], ['K', 'resolve', '（かならず、むかえに行くから。）', { cam: 'k', fk: 'resolve', hk: [[0.1, 'nod']] }],
    ], s5, { stage: 1 }); };
  // 5) 二人は光になって、次のかけらのある空へ
  const s5 = () => { DUO.stage = 1; EN.on = 1; boyAct({ act: 'wave', lk: [44.7, y + 6, 54.8] }); let g = 0; const go = () => { if (g) return; g = 1; for (const h of H) { withHero(h, () => { fxWarp(P, h.c); fxLight(P.x, P.y + 1, P.z, 9, h.i ? [1, 2, 4] : [4, 1.2, 1.2], 0.8); }); h.hidden = true; } sfx('warp'); sfx('lamp0'); EN.on = 0; };
    cine({ T: 7.0, cam: t => { const k = hsSm(1.0, 7.0, t), q = lookAt([45.6 + 0.3 * k, y + 1.7 + 3.0 * k, 59.4 + 4 * k], [44.6 + 0.6 * k, y + 1.3 + 13 * k * k, 53.4 - 6 * k]); q.fov = 0.95; return q; }, tick: (t, dt) => { if (t > 1.0) go(); if (g && t < 5) for (const [i, c] of [[0, H[0].c], [1, H[1].c]]) { const u = (t - 1.0) * 5.5, a = t * 4 + i * 3.14, r = 0.9 / (1 + u * 0.06); for (let j = 0; j < 2; j++) fxAdd({ x: 44.7 + Math.cos(a) * r + rr1(0.1), y: y + 1 + u, z: 54.8 + Math.sin(a) * r + rr1(0.1), k: j ? 4 : 0, s: 0.4, s1: 0.05, l: 1.1, c, a: 1 }); } },
      on: [[0.05, () => gustAt(0.6, 0.15, 0.3, 0.9, 1.8)], [2.4, () => hudBig('一つめの かけらが、もどった', 'とどいた手', 'のこりの かけらは、三つ', 1)], [6.3, () => finW(1, 0.6)]], end: () => { go(); ST.todLock = 1; ST.god = false; EN.on = 0; finW(1, 0); if (end) end(); } }); };
  ({ 2: s2, 3: s3, 4: s4 }[from] || s1)();
}
// 別れの前：二人のからだから、光のつぶが、のぼりはじめる
function endTick(dt) { if (EN.on) for (const h of H) if (!h.hidden && Math.random() < dt * 34) fxAdd({ x: h.P.x + rr1(0.35), y: h.P.y + Math.random() * 1.4, z: h.P.z + rr1(0.35), vy: 0.8 + Math.random(), k: Math.random() < 0.3 ? 4 : 0, s: 0.07, s1: 0.01, l: 1.3, c: h.c, a: 0.95 }); }

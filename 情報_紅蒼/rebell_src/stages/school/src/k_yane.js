'use strict';
// ============================================================
//  k_yane.js : 狙う場面。k_steps.js のならびの、決めた所へ入れる（場所・敵・会話は、この作品のために考えた物）
//    tera  体育館の北のテラスから、校庭の兵を射る（的の けいこ のあと）
//    yane  本館の屋上から、中庭をわたる相棒を守る（図書室のあと）。下にいる方へ入れかわって、自分で わたってもいい
//    ikki  本館の屋上と 1号館の屋上で、遠見の兵との一騎打ち
//    nest  1号館の屋上から、大機兵の「楔」を射る（音楽室のあと）
// ============================================================
const stepAdd = (after, s) => { STEPS.splice(STEPS.findIndex(q => q.id === after) + 1, 0, s); };
const liveN = tag => foesOf(tag).filter(f => !foeOut(f)).length;                 // 立っている数（眠っている・かくした兵は、数えない）
const flY = (x, z, y) => floorAt(x, y + 1.3, z, 0.5);
// 矢がなくなっても、少しずつ もどる（手づまりに しない）
function arrDrip(f, dt, n) { if (SH.arr >= n) { f.ad = 0; return; } if ((f.ad = (f.ad || 0) + dt) > 2.0) { f.ad = 0; SH.arr++; sfx('pick'); if (once('drip')) toast('光の矢が、集まってきた', '矢がなくなっても、待てば 少しずつ もどる'); } }
const cntObj = (f, t, n, w) => { if (f.cn !== n) { f.cn = n; hudObj(t, (w || 'のこり') + ' ' + n); } };

// ===== 一の灯の、つづき：はじめての遠い的 =====
const TERA = [84.4, TERRACE, 42.6];
stepAdd('mato', {
  id: 'tera', ch: 1, cp: [144.6, HY, 71.4, 0], lamps: 1, tod: 0.58, obj: ['体育館の、北のテラスへ', '校庭を、見おろせる'], at: f => f.k > 1 ? null : f.k === 1 && inBox(82, 38, 96, 49, TERRACE) ? null : TERA,
  on(f) {
    f.k = 0; windSet(2.2, 100); say([['S', 'smile', 'つぎの灯は、1号館。……でも、校庭を よろいが見はってる。'], ['A', 'cool', '渡り廊下は、校庭から まる見えだね。'], ['K', 'grin', 'じゃあ、見つかる前に 射っちゃお！'], ['S', 'smile', '体育館の、北のテラスへ。校庭が、ぜんぶ見えるよ。']]);
    squad('kou', [['h', 70, LOW, 40, -90, { path: way([[70, 33, 2.6, -90], [70, 49, 2.6, -90]]) }], ['h', 61, LOW, 27, 180, { path: way([[61, 27, 3.0, 180], [50, 27, 3.0, 90]]) }], ['h', 57, LOW, 62, 0, { path: way([[57, 58, 2.6, 90], [57, 70, 2.6, 0]]) }], ['h', 44.4, LOW, 25.4, 180, { st: 'post' }], ['h', 29, LOW, 40, 90, { path: way([[29, 36, 3.2, 90], [29, 54, 3.2, 90]]) }], ['c', 25, LOW, 66, 60, { st: 'post' }]]);
    amObj('kabu', 2, 3, 86.6, TERRACE, 40.0);
  },
  evt(n, v, f) { if (n === 'snipe' && v2(v.f, 'kou')) { f.sn = (f.sn || 0) + 1; f.far = Math.max(f.far || 0, v.d); if (f.sn === 1) say([['K', 'joy', '当たった！　……あんなに、遠いのに。'], ['A', 'smile', 'ふふ。その調子。']], { pr: 2 }); else if (v.d > 48 && !f.lg) { f.lg = 1; say([['S', 'smile', '……いまの、' + Math.round(v.d) + ' メートル。弓道部でも、見たことない。']], { pr: 2 }); } } },
  tick(f, dt) {
    const n = liveN('kou'); if (f.k === 0) { if (n && !inBox(82, 38, 96, 49, TERRACE)) return false; f.k = 1; alOn({ rein: [[79, LOW, 60, 90, '校庭']], max: 1 }); say([['A', 'cool', '六体。……手すりに 近づくと、ひじを のせられるよ。'], ['S', 'smile', '遠いほど、矢は 落ちる。目もりの 分だけ、上をねらって。']], { pr: 2 }); tipOnce('tera', '遠くの兵を、ねらう', 'で、のぞく。ならんだ細い線が、距離の目もり。{zoom} で倍率、{hold} で息を止める。頭に当てれば、音もなく倒せる。', 'lens'); }
    cntObj(f, f.k < 2 ? '校庭の兵を、しりぞける' : '', n); arrDrip(f, dt, 3);
    if (f.k === 1 && AL.ph === 3 && !f.fd) { f.fd = 1; say([['A', 'awaken', '気づかれた……！　階段を、上がってくるよ。'], ['K', 'resolve', '上がってくる前に、数をへらす！']], { pr: 2 }); }
    if (f.k === 1 && !n && FG.war === 0) { f.k = 2; f.w = 5.4; hudObj(''); healBoth(20); SH.arr = Math.max(SH.arr, 14); say(f.fd ? [['K', 'grin', 'ふうっ。……よーし、ぜんぶ かたづいた！'], ['S', 'smile', 'これで、1号館へ わたれるよ。']] : [['K', 'cheer', '見つからずに、ぜんぶ！　へへっ！'], ['A', 'smile', '息、ぴったりだったね。'], ['S', 'smile', '……ほんとに、演劇部？']], { pr: 2 }); }
    if (f.k === 2) { f.w -= dt; return f.w <= 0; }
  },
  off() { alOff(); windSet(0, 0); delObj('kabu'); foeClear('kou'); },
});

// ===== 四の灯へ：屋上から、相棒を守る =====
//  H = 相棒が、かげから かげへ うつる所（中庭の、立て看板のうしろ）。さいごが、光の輪の所
const YN = { H: [[109.8, -2.6], [114.26, -3.4], [119.96, -2.2], [126.06, -4.6], [130.66, -8.7], [133.6, -10.7]] };
const YSAY = [
  { go: ['K', 'cheer', 'じゃ、行ってくる！　上は、まかせた！'], re: ['A', 'smile', 'うん。……ちゃんと、見てるからね。'], hop: ['いまだ！', 'つぎ、行くよ！', 'あと、ちょっと！', 'とどいた……！'], wait: ['K', 'serious', '前に、よろいがいる……。どかせる？'], hit: ['K', 'surprise', 'わっ、見つかった！'], up: ['A', 'awaken', '紅！　……いま、射るから！'], ok: ['K', 'joy', 'ついた！　輪が、つながったよ！'], bk: ['K', 'grin', 'ただいまーっ！'] },
  { go: ['A', 'cool', '行ってくるね。……上から、お願い。'], re: ['K', 'resolve', 'まかせて！　だれも、近づけない！'], hop: ['いまのうちに。', 'つぎ、行くね。', 'もう、少し……。', 'とどいた。'], wait: ['A', 'puzzled', '前に、よろいがいるの。……どかせる？'], hit: ['A', 'surprise', 'あ……見つかっちゃった！'], up: ['K', 'resolve', '蒼！　いま、射つから！'], ok: ['A', 'smile', 'ついたよ。……輪が、つながった。'], bk: ['A', 'smile', 'ただいま。……ありがと、紅。'] },
];
function yaneGo(f) {
  const who = f.who = mateH().i, y = flY(YN.H[0][0], YN.H[0][1], 0); f.k = 1; f.h = 0; f.cl = 0; f.wt = 0; tp(121.6, FY(5), 8.6, 0, -0.5); P.yaw = 0.1; duoSplit(who, [YN.H[0][0], y, YN.H[0][1], 90]); DUO.low = 1; DUO.pv = 3.6; DUO.soft = 1; alOn({ max: 0 });
  squad('yn', [['h', 117.2, 0, -4, 0, { path: way([[117.0, 0.4, 2.0, -90], [117.2, -8.6, 2.0, 90]]) }], ['h', 123.0, 0, -1, 180, { path: way([[123.2, 0.6, 2.2, 0], [122.4, -5.4, 2.2, 90]]) }], ['h', 128.8, 0, -6, 0, { path: way([[128.6, -0.6, 2.0, 90], [128.4, -9.6, 2.0, -90]]) }], ['h', 135.4, 0, -9.4, -90, { st: 'post' }], ['l', 121, 2.3, -7, 90, { path: way([[118, -7.4], [131, -6.6]]) }], ['m', 139.6, 0, -4.4, -90, { st: 'sleep' }]]);
  for (const q of foesOf('yn')) { q.mt = who; if (q.k === 'm') q.inv = 1; if (q.k === 'h') q.seeK = 0.80; if (q.k === 'l') q.seeK = 0.7; } hudObj('中庭をわたる ' + H[who].nm + 'を、守る', '前の兵を、上から射る'); say([YSAY[who].go, YSAY[who].re], { pr: 2 });
  tipOnce('yane', '屋上から、守る', 'で のぞいて、相棒の前にいる兵を射る。道があくと、相棒が つぎの かげへ走る。{am} で、眠りの矢や 鏑矢も使える。', 'lens');
  addObj({ id: 'yr', x: YN.H[5][0], y: 1.0, z: YN.H[5][1], r: 2.0, cone: 1.5, pri: 1, label: '光の輪を、ともす', ok: () => ACT === f.who && f.k === 1 && FG.war === 0, on: () => yaneRing(f), draw: (o, dt) => { const y0 = flY(o.x, o.z, 0) + 0.05, a = f.k > 1 ? 1 : 0.35 + 0.15 * Math.sin(o.t * 2); prop('wa', mM(mT(o.x, y0 + 0.02, o.z), mX(Math.PI / 2), mS(1.9, 1.9, 0.6)), { gc: [255, 214, 130], glow: 1.4 * a + 0.3 }); if (f.k > 1 || Math.random() < dt * 5) { const w = Math.random() * 6.283; fxAdd({ x: o.x + Math.cos(w) * 0.9, y: y0, z: o.z + Math.sin(w) * 0.9, vy: 1.2 + Math.random(), k: 0, s: 0.07, s1: 0.01, l: 1.2, c: [255, 224, 150], a: 0.95 }); } if (f.k > 1) RD.PL.push({ x: o.x, y: y0 + 0.8, z: o.z, r: 7, c: [1.5, 1.1, 0.5] }); } });
}
// j 番めの かげまで、いま行けるか（近くに、こっちを見ている兵がいない）
function yaneClear(j) {
  const a = YN.H[j - 1], b = YN.H[j]; for (const q of foesOf('yn')) {
    if (!foeAlive(q) || foeOut(q) || q.k === 'm') continue; const vx = b[0] - a[0], vz = b[1] - a[1], u = clamp(((q.x - a[0]) * vx + (q.z - a[1]) * vz) / (vx * vx + vz * vz), 0, 1), px = a[0] + vx * u, pz = a[1] + vz * u, d = Math.hypot(q.x - px, q.z - pz); if (d < (q.k === 'l' ? 3.0 : 4.2)) return false; if (d > 11) continue;
    for (const w of [[px, pz], b]) if (Math.abs(angD(angTo(q, w[0], w[1]), q.yaw + (q.hy || 0))) < 1.15 && seeLine(q.x, foeEye(q), q.z, w[0], 1.1, w[1])) return false;
  } return true;
}
function yaneRing(f) {
  if (f.k !== 1) return; f.k = 2; f.w = 2.6; const m = H[f.who]; sfx('right'); fxLight(YN.H[5][0], 1, YN.H[5][1], 9, [2.6, 2, 1], 1.0); withHero(m, () => { PL.crouch = false; if (ACT !== f.who) { DUO.low = 0; hGo('act', 'gem', { from: 0.15, fade: 0.16, rate: 0.9 }); m.lock = 2.2; } m.PL.inv = 9; }); say([YSAY[f.who].ok], { pr: 2 }); hudObj('');
  for (const q of foesOf('yn')) if (q.k !== 'm' && foeAlive(q)) { q.blind = 1; if (q.st === 'fight') foeBack(q); }
}
stepAdd('shiori', {
  id: 'yane', ch: 4, cp: [120.6, FY(4), 11.0, 180], lamps: 3, tod: 1.72, obj: ['屋上へ', '光の輪が、近道になる'], at: f => f.k === 0 ? [119.6, FY(4), 13.6] : f.k === 1 ? [YN.H[5][0], 0, YN.H[5][1]] : null,
  on(f) { f.k = 0; say([['S', 'serious', '光の輪が、見える？\n灯が三つ つながって、近道が ひらいたんだ。'], ['K', 'joy', 'とびこめー！']]); portal(119.6, FY(4), 13.6, [121.6, FY(5), 11.4, 0]); },
  evt(n, v, f) {
    if (n === 'found' && f.k === 1 && !f.fd) { f.fd = 1; const Y = YSAY[f.who]; say([Y.hit].concat(ACT !== f.who ? [Y.up] : []), { pr: 2 }); }
    if (n === 'snipe' && f.k === 1 && v2(v.f, 'yn') && !f.s1) { f.s1 = 1; say([['S', 'smile', 'すごい……。上からだと、だれも 気づかないね。']], { pr: 2 }); }
  },
  tick(f, dt) {
    if (f.k === 0) {
      if (P.y < 14) return false; f.k = 0.5; delObj('wa'); if (once('ch4')) chapBig(4); foeClear('lb'); const go = () => { DUO.stage = null; yaneGo(f); }, Y = FY(5); if (!once('yane')) { go(); return false; }
      DUO.stage = 1; pairTo([[121.16, 11.05, 122], [121.84, 9.95, 122]], Y); talk([
        ['K', 'joy', '屋上だーっ！\n桜島、おっきい！', { cam: [118.7, Y + 1.62, 8.9, 128.0, Y + 2.75, 14.7, 1.0, 118.1, Y + 1.95, 8.5, 7], k: 'joy', fa: 'sparkle', a: 'gentle' }], ['A', 'smile', 'きれい……。\nでも、紅。……下、見て。', { cam: 'two', lk: [128, 1, -6], a: ['lookout', { id: 'point', at: 2.2, own: 0 }], fa: [[0, 'melt'], [1.5, 'focus']], k: 'beam', fk: [[0, 'sparkle'], [1.9, 'hatena']] }], ['S', 'serious', '理科棟の前の、光の輪。……消えてる。\nだれかが行って、ともさないと。', { cam: 'two2', a: 'think', k: 'lookout', fk: 'hatena', fa: 'serious' }], ['A', 'cool', 'じゃあ、ふたてに 分かれよう。\nひとりは下、ひとりは ここから。', { cam: 'a', lk: 'each', a: 'point', ha: 'nod' }],
        ['K', 'resolve', 'うん！\n上の人が、弓で 守るんだね。', { cam: 'k', k: 'cheer', fk: [[0, 'laugh'], [1.4, 'proud']] }], ['S', 'smile', '……屋上は ほんとは、生徒だけで\n出ちゃ だめなんだけど。', { cam: 'two2', lk: null, k: 'awkward', fk: 'awkward', a: 'laugh', fa: 'happy' }], ['S', 'smile', '今日は、見なかったことに する。', { k: 'pray', fk: 'happy', a: 'bow', fa: 'smile' }],
      ], go, { stage: 1 }); return false;
    }
    if (f.k === 0.5) return false; const m = H[f.who]; arrDrip(f, dt, 3);
    if (f.k === 1) {
      if (m.PL.dead) { f.dn = (f.dn || 0) + dt; if (f.dn > 1.8) { f.dn = 0; const j = f.h = Math.max(0, f.h - 1), q = YN.H[j], y = flY(q[0], q[1], 0); for (const e of foesOf('yn')) if (foeAlive(e) && !foeOut(e) && e.st !== 'sleep') { e.see = 0; foeBack(e); } AL.ph = 0; withHero(m, () => { fxWarp(P, m.c); P.x = q[0]; P.y = y; P.z = q[1]; }); plRaise(m, 0.6); m.PL.inv = 5; if (ACT !== f.who) DUO.post = [q[0], y, q[1], Math.PI / 2]; DUO.low = 1; f.cl = 0; say([['S', 'serious', 'とばりで、かくした。……もう一回、そこから！']], { pr: 2 }); } return false; }
      if (ACT === f.who) { hudObj('中庭の先の、光の輪へ', '見つからずに'); for (let j = 5; j > f.h; j--) if (P.x > YN.H[j][0] - 0.6) { f.h = Math.min(4, j); break; } if ((f.av = (f.av || 0) - dt) <= 0) { f.av = 0.5; const c = FG.war === 0 && yaneClear(f.h + 1); if (c && !f.cw && f.t - (f.at1 || -9) > 5) { f.at1 = f.t; LENS.say = ACT ? 'いまだよ！　すすんで！' : 'いま。……だれも、見てないよ'; LENS.sayW = ACT ^ 1; LENS.sayT = 2.4; } f.cw = c; } return false; }
      const q = YN.H[f.h], r = Math.hypot(m.P.x - q[0], m.P.z - q[1]); DUO.post = [q[0], flY(q[0], q[1], 0), q[1], f.h === 5 ? 0 : Math.PI / 2]; if (r > 0.6) { f.cl = 0; return false; } DUO.low = 1; if (f.h === 5) { yaneRing(f); return false; }
      f.wt += dt; f.cl = FG.war === 0 && yaneClear(f.h + 1) ? f.cl + dt : 0; if (f.cl > 0.55) { f.h++; f.cl = 0; f.wt = 0; const b = YN.H[f.h]; DUO.post = [b[0], flY(b[0], b[1], 0), b[1], f.h === 5 ? 0 : Math.PI / 2]; DUO.low = 0; if (f.h < 5) { LENS.say = YSAY[f.who].hop[f.h - 1]; LENS.sayW = f.who; LENS.sayT = 2.2; } }
      if (f.wt > 13 && !f.hn) { f.hn = 1; say([YSAY[f.who].wait, ['S', 'smile', '頭をねらうか、眠りの矢なら、しずかに どかせるよ。']], { pr: 2 }); } hudObj('中庭をわたる ' + m.nm + 'を、守る', f.cl > 0 ? 'いま、走る' : '前の兵を、上から射る');
    } else if (f.k === 2) { f.w -= dt; if (f.w <= 0) { f.k = 3; f.w = 3.0; m.PL.inv = 0; if (ACT === f.who) { duoSwap(true); } duoJoin(true); mateNear(mateH(), true); say([YSAY[f.who].bk], { pr: 2 }); alOff(); } }
    else if (f.k === 3) { f.w -= dt; return f.w <= 0; }
  },
  off() { delObj('wa'); delObj('yr'); foeClear('yn'); alOff(); DUO.low = DUO.pv = DUO.soft = 0; duoJoin(true); for (const h of H) if (h.PL.dead) plRaise(h, 0.6); },
});

// ===== 四の灯へ：屋上の、一騎打ち =====
const IK = { C: () => GK.honCov, near: () => GK.honCov.findIndex(q => Math.hypot(P.x - q[0], P.z - q[2]) < 1.9 && Math.abs(P.y - q[1]) < 1) };
stepAdd('yane', {
  id: 'ikki', ch: 4, cp: [121.4, FY(5), 9.8, -90], lamps: 3, tod: 1.80, obj: ['室外機の かげへ', '{crouch} で、しゃがむ'], at: f => f.k === 1 && IK.near() < 0 ? GK.honCov[P.z > 13 ? 1 : 0] : null,
  on(f, re) {
    f.k = 0; duoJoin(true); windSet(3.0, 20); ST.snipe = 1; f.h0 = SNP.hitP; SH.arr = Math.max(SH.arr, 12); f.s = snipeAdd(GK.nest, { hits: 4, lo: [[0, 1], [1, 2, 3], [3, 4], [5, 6]], wait: 6.5 }); const s = f.s, Y = FY(5);
    const go = () => { f.k = 1; f.t1 = f.t || 0; s.sn = 'hide'; s.sT = 5.0; s.low = 1; hudObj('室外機の かげへ', '{crouch} で、しゃがむ'); say([['S', 'shout', '1号館の、屋上！　……あれは、「遠見の兵」！'], ['S', 'serious', '室外機のかげへ！　きらっと光ったら、すぐ来る！']], { pr: 2 }); }; if (!once('ikki')) { go(); return; }
    pairTo([[121.7, 9.0, -86], [121.4, 11.0, -92]], Y); s.sn = 'peek'; s.low = 0; s.sT = 9; const L = () => snLens(s), W = [116.9, Y + 1.5, 10.2]; let shot = 0;
    cine({ T: 5.6, cam: t => { if (t < 1.5) { const k = hsSm(0, 1.5, t), q = lookAt([126.4 - 0.5 * k, Y + 1.78, 10.0], [s.x, Y + 1.45, s.z]); q.fov = 0.95 - 0.45 * k; return q; } if (t < 3.1) { const k = hsSm(1.5, 3.1, t), q = lookAt([s.x + 3.0 - 0.6 * k, Y + 1.75, s.z + 1.5 - 0.3 * k], [s.x, Y + 1.42, s.z]); q.fov = 0.72; return q; } const q = lookAt([118.1, Y + 1.25, 12.5], [121.9, Y + 1.25, 9.7]); q.fov = 1.02; return q; },
      tick: (t, dt) => { s.a = W; s.low = 0; s.dy = 0; if (t > 1.7 && t < 2.8) { s.sn = 'aim'; s.vis = true; s.ak = (t - 1.7) / 1.1; } if (t >= 2.8 && t < 3.0) s.sn = 'lock'; }, on: [[0.55, () => { s.gl = 0.95; sfx('kira', P.x - 6, P.y + 1, P.z); }], [1.7, () => sfx('beam', s.x, Y + 1.5, s.z)], [2.2, () => sfx('beam', s.x, Y + 1.5, s.z)], [3.0, () => { if (!shot) { shot = 1; s.sn = 'rec'; s.sT = 1; sfx('snipe', P.x - 4, Y + 1.5, P.z); } }], [3.35, () => { fxSpark(119.6, Y + 0.5, 9.9, 40, SNC, 8); fxLight(119.6, Y + 0.6, 9.9, 8, [3, 1, 1.4], 0.4); fxAdd({ x: 119.6, y: Y + 0.05, z: 9.9, k: 1, flat: 1, s: 0.2, s1: 2.4, l: 0.5, c: SNC, a: 1 }); sfx('clang', 119.6, Y + 1, 9.9); camKick(0.9); for (const h of H) withHero(h, () => hGo('hurt', 'hit', { from: 0.1, fade: 0.06, rate: 1.0 })); say([['K', 'surprise', 'うわっ！？　な、なに！？'], ['A', 'awaken', '遠くから……ねらわれてる！']], { pr: 2 }); }]], end: go });
  },
  evt(n, v, f) {
    if (n === 'kira' && f.k >= 1 && !f.kr) { f.kr = 1; tipOnce('ikki', '屋上の、一騎打ち', 'で のぞいて射る。光ったら、かくれる。光の矢のあとが、ねらいめ。のぞき中の {swap} で、相棒が おとりになる。', 'lens'); }
    if (n === 'snhit') { const h = v.hits; say(h === 1 ? [['S', 'smile', 'あと、一回！　……いちばん奥へ、にげた！'], ['A', 'awaken', '遠いほど、落ちるよ。……目もり、よく見て。']] : f.h3 ? [['K', 'grin', 'もう一回、当たった！'], ['A', 'cool', 'うん。……この調子。']] : [['K', 'cheer', '当たった！　……場所を、かえた！'], ['A', 'cool', '奥へ、さがっていくよ。']], { pr: 2 }); f.h3 = 1; healBoth(12); }
    if (n === 'snback') say(ACT ? [['K', 'joy', 'はね返した！？　すごい、蒼！']] : [['A', 'joy', 'はね返した！？　……すごい、紅！']], { pr: 2 });
    if (n === 'lure' && !f.lu) { f.lu = 1; say([['K', 'grin', 'へへっ。音に、つられた！']], { pr: 2 }); }
    if (n === 'snout') { f.k = 3; f.w = 6.6; ST.snipe = 0; hudObj(''); if (SNP.hitP === f.h0) ttlGet('ikki'); slowmo(0.35, 0.8); say([['K', 'joy', 'やったーっ！　あたしたちの、勝ち！'], ['S', 'smile', '……すごい。ぼく、いま、息するの わすれてた。'], ['A', 'smile', 'ふふ。……二人とも、おつかれさま。']], { pr: 2 }); }
  },
  tick(f, dt) {
    if (f.k < 1) return false; arrDrip(f, dt, 4); if (f.k === 3) { f.w -= dt; return f.w <= 0; } const c = IK.near();
    if (f.k === 1) { if (c >= 0 && PL.crouch) { f.k = 2; f.c = c; const o = GK.honCov[c === 1 ? 0 : 1]; DUO.mode = 'post'; DUO.post = [o[0], o[1], o[2], -Math.PI / 2]; DUO.low = 1; DUO.pv = 4.4; hudObj('遠見の兵を、しりぞける', '光った所を、ねらう'); say(ACT ? [['K', 'resolve', '光って、撃って、かくれる！　……撃ったあとが、すき だよ！']] : [['A', 'cool', '光って、撃って、かくれる。……撃ったあとが、すき だよ。']], { pr: 2 }); } else if (f.t - f.t1 > 13 && !f.hn) { f.hn = 1; tipOnce('ikki0', 'かげに かくれる', '西のはしの 室外機のうしろで {crouch}。しゃがんでいれば、光の矢は とどかない。'); } }
    if (f.k === 2 && !snipers().length) { f.k = 3; f.w = 2; }
  },
  off() { ST.snipe = 0; snipeClear(); foeClear('snipe'); DUO.low = 0; DUO.pv = 0; duoJoin(true); windSet(0, 0); },
});

// ===== 終：1号館の屋上から、楔を射る =====
FK.w = { name: '光の楔', hp: 100, sp: [0, 0, 0], W: 1, R: 0.5, dmg: 0, reach: 0, see: 1, rad: 0.5, ht: 3.4, par: 0, turn: 0, cd: [1, 1], fly: 1, hr: 0.62, own: (f, dt) => kusaTick(f, dt) };
const KSC = [255, 112, 196];
MD_BUILD.kusabi = b => { b.lathe([[-2.9, 0.02], [-1.9, 0.30], [-0.75, 0.40], [-0.46, 0.30]], 6, '#3a2150', 0); b.lathe([[0.46, 0.30], [0.80, 0.38], [1.9, 0.16], [2.7, 0.01]], 6, '#3a2150', 0); for (let i = 0; i < 3; i++) { const a = i * 2.094, c = Math.cos(a), s = Math.sin(a); b.tube([[c * 0.30, -0.5, s * 0.30], [c * 0.50, 0, s * 0.50], [c * 0.30, 0.5, s * 0.30]], [0.035, 0.05, 0.035], 5, '#c9a24a'); } for (const y of [-1.3, 1.25]) b.lathe([[y, 0.30], [y + 0.05, 0.42], [y + 0.10, 0.30]], 6, '#c9a24a'); for (let i = 0; i < 3; i++) { const a = i * 2.094 + 1.047, c = Math.cos(a), s = Math.sin(a); b.tube([[c * 0.02, -2.7, s * 0.02], [c * 0.28, -1.75, s * 0.28], [c * 0.36, -0.85, s * 0.36]], [0.02, 0.05, 0.06], 4, '#ffffff', 1); b.tube([[c * 0.33, 0.85, s * 0.33], [c * 0.16, 1.8, s * 0.16], [c * 0.02, 2.6, s * 0.02]], [0.06, 0.045, 0.02], 4, '#ffffff', 1); } };
MD_BUILD.kusaT = b => { b.at(mM(mT(0, 0, 0.92), mI), q => { q.box(-0.52, -0.66, -0.03, 0.52, 0.66, 0.03, '#241a3c'); q.box(-0.56, 0.60, -0.045, 0.56, 0.70, 0.045, '#c9a24a'); q.box(-0.56, -0.70, -0.045, 0.56, -0.60, 0.045, '#c9a24a'); q.box(-0.16, -0.16, 0.03, 0.16, 0.16, 0.045, '#ff70c4', 1); }); };
// 楔を立てる。o = { n: まわる盾の数, v: 盾の速さ, mv: 上下のはば }
function kusaAdd(x, z, o) { const y = flY(x, z, LOW), f = spawnFoe('w', x, y + 2.9, z, 0, { tag: 'kusa', drop: 1 }); f.y0 = y + 2.9; f.pn = o.n || 0; f.pv = o.v || 1; f.mv = o.mv || 0; f.pa = Math.random() * 6; return f; }
function kusaTick(f, dt) { f.pa += f.pv * dt; if (f.mv) f.y = f.y0 + f.mv * (0.5 + 0.5 * Math.sin(f.t * 1.1)); f.see = 0; f.vis = false; f.d = Math.hypot(P.x - f.x, P.z - f.z); f.dh = 0; }
// 盾にかくれているか（矢の来る向きから見て）。返り値 = その盾の向き、なければ null
function kusaCov(f) { const a = Math.atan2(P.x - f.x, -(P.z - f.z)); for (let i = 0; i < f.pn; i++) { const b = Math.PI - (f.pa + i * 6.28318 / f.pn); if (Math.abs(angD(b, a)) < 0.66) return b; } return null; }
function kusaHit(f, o, x, y, z) {
  const c = kusaCov(f); if (o.kind !== 'arrow' || c !== null) { const s = Math.sin(c || 0), k = -Math.cos(c || 0); fxSpark(f.x + s * 0.95, f.y, f.z + k * 0.95, 18, [255, 226, 160], 6); sfx('clang', P.x + (f.x - P.x) * 0.2, P.y + 1, P.z + (f.z - P.z) * 0.2); hudShout('盾に、はじかれた', 0); return 'block'; }
  f.st = 'dead'; f.t = 0; f.off = true; f.gone = 1; for (let i = 0; i < 3; i++) fxSmash(f.x, f.y - 1.5 + i * 1.5, f.z, 1.2); fxSpark(f.x, f.y, f.z, 60, KSC, 11); fxAdd({ x: f.x, y: f.y, z: f.z, k: 4, s: 1, s1: 9, l: 0.5, c: [255, 220, 244], a: 1 }); fxAdd({ x: f.x, y: f.y, z: f.z, k: 1, s: 0.6, s1: 7, l: 0.7, c: KSC, a: 1 }); fxLight(f.x, f.y, f.z, 16, [3, 1.4, 2.4], 0.8); sfx('mbreak', P.x + (f.x - P.x) * 0.2, P.y, P.z + (f.z - P.z) * 0.2); camKick(0.4); storyEvt('kusa', f); return 'ippon';
}
function kusaDraw(dt) {
  const L = foesOf('kusa'); if (!L.length) return; const e = camNow().eye, b = BOSS.f, bx = b ? b.x : 42, bz = b ? b.z : 49; for (const f of L) {
    if (!foeAlive(f)) continue; const p = 0.8 + 0.2 * Math.sin(ST.t * 5 + f.id); prop('kusabi', mM(mT(f.x, f.y, f.z), mY(f.pa * 0.3)), { rim: 0.6, far: 170, sh: 1, gc: KSC, glow: 2.2 * p }); snRibbon([f.x, f.y + 2.6, f.z], [f.x, f.y + 19, f.z], 0.26, 0.03, KSC, 0.55 * p, e, 1); fxAdd({ x: f.x, y: f.y, z: f.z, k: 0, s: 1.15 * p, s1: 1.1, l: 0.05, c: KSC, a: 0.95 }); fxAdd({ x: f.x, y: f.y, z: f.z, k: 0, s: 0.5, s1: 0.5, l: 0.05, c: [255, 240, 250], a: 1 }); RD.PL.push({ x: f.x, y: f.y, z: f.z, r: 8, c: [1.8 * p, 0.7 * p, 1.4 * p] });
    for (let i = 0; i < f.pn; i++) prop('kusaT', mM(mT(f.x, f.y, f.z), mY(f.pa + i * 6.28318 / f.pn)), { gc: KSC, glow: 1.6, rim: 0.6, far: 170, sh: 1 }); snRibbon([f.x, f.y, f.z], [bx, LOW + 5.2, bz], 0.10, 0.16, KSC, 0.45 + 0.2 * p, e, 1);
  }
}
stepAdd('oto', {
  id: 'nest', ch: 6, cp: [111.4, 5.95, 31.6, 90], lamps: 5, tod: 2.62, obj: ['1号館の、屋上へ', '光の輪が、近道になる'], at: f => P.y < 12 ? [116.4, 5.95, 31.8] : f.k === 1 && !PL.scope ? (() => { const q = foesOf('kusa')[0]; return q ? [q.x, q.y, q.z] : null; })() : null,
  on(f) { f.k = 0; const Y = FY(5) + 0.34; portal(116.4, 5.95, 31.8, [52, Y, 10.5, 180]); CRK.on = 1; CRK.k = 1; say([['S', 'serious', '大機兵の足もとに、光の楔が四つ。\n……ひびから、力をもらってるんだ。'], ['A', 'cool', '1号館の屋上からなら、ぜんぶ ねらえるね。'], ['K', 'resolve', 'じゃあ、まず それを たおす！']]); },
  evt(n, v, f) {
    if (n !== 'kusa') return; const k = foesOf('kusa').filter(foeAlive).length; sfx('roar', 42, 4, 49); healBoth(14); SH.arr = Math.min(SH.arrM, SH.arr + 3); hudShout(k ? '楔を、くだいた！　あと ' + k : 'ぜんぶ、くだいた！', 2);
    if (k === 3) say([['K', 'cheer', 'くだけた！'], ['S', 'serious', '盾が まわってるのもある。すきまを、ねらって！']], { pr: 2 }); if (k === 2) say([['S', 'shout', '階段室から、よろいが 上がってくる！'], ACT ? ['K', 'resolve', 'こっちは、まかせて！　蒼は、射って！'] : ['A', 'awaken', 'こっちは、まかせて。……紅は、射って！']], { pr: 2 }); if (k === 1) say([['A', 'awaken', 'さいごの、ひとつ……！'], ['K', 'resolve', 'うん！']], { pr: 2 });
    if (k && k < 3 + (((ST.story || {}).ease || 0) >= 2 ? -1 : 0)) squad('ra', [['h', 30.0, FY(5), 8.2, 90, NEWH({ hp: 60 })], ['h', 28.6, FY(5), 8.9, 90, NEWH({ hp: 60 })]]);
  },
  tick(f, dt) {
    if (f.k === 0) { if (P.y < 14) return false; f.k = 1; delObj('wa'); foeClear('ot'); windSet(4.2, 70); kusaAdd(29, 37, { n: 0 }); kusaAdd(60, 41, { n: 1, v: 1.15 }); kusaAdd(21, 66, { n: 1, v: -0.95, mv: 1.4 }); kusaAdd(65, 71, { n: 2, v: 0.8 }); squad('ns', [['h', 34, LOW, 32, 90, { path: way([[34, 30, 2, 0], [24, 42, 2, 180]]) }], ['h', 57, LOW, 46, 0, { path: way([[56, 36, 2, 0], [66, 46, 2, 90]]) }], ['h', 26, LOW, 70, 0, { path: way([[26, 62, 2, 90], [18, 73, 2, 0]]) }], ['h', 61, LOW, 68, 0, { path: way([[60, 66, 2, 0], [71, 76, 2, 90]]) }]]); hudObj('光の楔を、くだく', 'のこり 4'); say([['K', 'serious', '見えた。……あの、赤く光ってるのだね。'], ['S', 'serious', 'まんなかの、光の玉を ねらって！'], ['A', 'cool', '風が、強いよ。……流れる分も、見てね。']], { pr: 2 }); tipOnce('nest', '光の楔', 'で のぞいて、まんなかの光の玉を射る。まわる盾は、矢をはじく。すきまが来るのを待とう。', 'lens'); }
    if (f.k === 1 && P.grounded && P.y < 12 && !PL.dead) { stWarp([52, FY(5) + 0.34, 10.5, 180]); say([['S', 'serious', 'あぶない！　……輪で、上へ もどすね。']], { pr: 2 }); return false; }      // 屋上から落ちた：上がってきた輪は、もう消えている
    const n = foesOf('kusa').filter(foeAlive).length; arrDrip(f, dt, 5); if (f.k === 1) { cntObj(f, '光の楔を、くだく', n); if (!n) { f.k = 2; f.w = 1.0; hudObj(''); } }
    if (f.k === 2) { f.w -= dt; if (f.w <= 0) { f.k = 3; for (const q of foesOf('ra').concat(foesOf('ns'))) if (foeAlive(q)) foeDie(q, {}, false); const b = BOSS.f, c = [b ? b.x : 42, b ? b.z : 49]; cine({ T: 4.2, cam: t => { const k = hsSm(0, 4.2, t), q = lookAt([52 - 3 * k, 15.6 - 2.4 * k, 13.5 + 9 * k], [c[0], LOW + 4.6, c[1]]); q.fov = 0.80 - 0.22 * k; return q; }, on: [[0.9, () => { sfx('roar', 42, 6, 40); camKick(0.6); fxLight(c[0], LOW + 6, c[1], 14, [3, 1.6, 1.0], 1.2); }], [1.6, () => say([['S', 'shout', '……目を、さます！　でも、ひびの力は もう とどかない！'], ['K', 'resolve', '行こう、蒼！　こんどこそ、決着！']], { pr: 2 })]], end: () => { f.end = 1; } }); } }
  }, fin: f => f.end,
  off() { delObj('wa'); foeClear('kusa'); foeClear('ra'); foeClear('ns'); windSet(0, 0); },
});

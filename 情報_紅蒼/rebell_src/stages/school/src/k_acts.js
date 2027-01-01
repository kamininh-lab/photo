'use strict';
// ============================================================
//  k_acts.js : 紅と蒼の、会話の表情・しゃべる口・しぐさ・目線・風と、立ちどまったときのしぐさ
//    見た目だけ。会話の文・長さ・進み方と、遊び（速さ・当たり・見つかりやすさ）には、さわらない
//    会話の 1 行（k_talk.js の {…}）に書ける物：
//      k, a    しぐさ：'nod' ／ { id, from, fade, rate, hold, own, mk, fx, at, stay } ／ ならべると、つづけてする ['startle', 'awkward']
//                hold = [止める時刻, 秒]（秒を書かなければ、次の行まで。止めているあいだも、息だけは続く）
//                own: 1 = 顔も、しぐさに入っている物（書かなければ、その行の顔）・mk: 1 = 漫符も出す・fx: 0 = 光や花びらを出さない・at = その行が出てからの秒
//                stay: 1 = その人の次のしぐさが書いてある行まで、止めたまま。'stand' = 武器をしまって、自然に立つ（stay つき。大鎌の刃が、となりの人の首や顔にかさなる所・しずかな所に）
//      fk, fa  3D の顔：'gentle' ／ [[0, 'surprise'], [1.2, 'relief']]（行が出てからの秒, 顔）。書かなければ、会話の絵の顔（F3）に合わせる
//      hk, ha  頭だけの小さなしぐさ（HEAD の名前）：'nod' ／ [[秒, 名前], …]。武器を持って立ったまま、うなずく・首をふる・はっとする・かしげる など
//      sp: 0   口を動かさない（（…）で始まる、心の声も動かさない）
//    ひとこと（say）は、[だれ, 絵の顔, 文, 3D の顔] の 4 つめで、3D の顔を選べる
// ============================================================
// 会話の絵の顔の名前 → 3D の顔の名前（会話の絵と 3D の表情を、ならべて見くらべて決めた）。いくつかある物は、文ごとに、どれか 1 つ
const F3 = {
  K: { normal: 'normal', joy: ['joy', 'laugh'], cheer: ['laugh', 'joy'], grin: 'proud', smile: ['happy', 'smile'], warm: 'gentle', tehe: 'tehe', wonder: 'hatena', blank: 'blank', surprise: 'surprise', serious: 'kiri', resolve: 'resolve', anger: 'angry', regret: 'kuyashi', sad: 'sad', shy: 'bashful', wry: 'awkward', silly: 'toboke', damage: 'pain' },
  A: { normal: 'normal', joy: 'joy', cheer: 'joy', smile: ['gentle', 'happy', 'smile'], cool: ['proud', 'normal'], awaken: 'focus', puzzled: 'hatena', relief: 'relief', dream: 'melt', tease: 'smirk', wry: 'awkward', fluster: 'trouble', surprise: 'surprise', blank: 'blank', damage: 'pain', sad: 'sad' },
};
function faceBy(w, f, s) { const v = (F3[w] || F3.K)[f] || 'normal'; if (!Array.isArray(v)) return v; let n = 0; for (let i = 0; i < s.length; i++) n = n * 31 + s.charCodeAt(i) & 0xffff; return v[n % v.length]; }
// 言い終わって、ひと息ついた顔（笑いっぱなし・おどろきっぱなしに、ならないように）
const REST = { joy: 'smile', laugh: 'smile', happy: 'smile', melt: 'smile', sparkle: 'smile', love: 'smile', tehe: 'wink', startle: 'surprise', shout: 'serious', roar: 'serious', angry: 'serious', relief: 'smile', blank: 'dots', toboke: 'smile', pain: 'awkward', wail: 'weep' };
// 相手が話しはじめたら、聞く顔に
const CALM = { joy: 'smile', laugh: 'smile', happy: 'smile', melt: 'smile', sparkle: 'smile', love: 'smile', tehe: 'smile', wink: 'smile', smirk: 'smile', proud: 'smile', relief: 'smile', awkward: 'normal', toboke: 'normal', shout: 'serious', roar: 'serious', angry: 'serious', focus: 'serious', kiri: 'serious', startle: 'normal', surprise: 'normal', hatto: 'normal', dots: 'normal', blank: 'normal', hatena: 'normal', trouble: 'normal', shy: 'normal', bashful: 'shy', pain: 'normal', kuyashi: 'sad', weep: 'sad', cry: 'sad', wail: 'sad' };
// この章だけの顔（原画の表情どうしを合わせた物）：泣き笑い・せつないほほえみ・はっとする・てへっ・きりっ・ぽかんと見あげる
CHARB.FX = {
  nakiwarai: { kurenai: { open: 0.62, low: 0.44, tilt: -0.42, by: 3, ba: -18, bb: 0.6, knit: 0.35, uru: 1, tear: 1, run: 0.55, mw: 38, mc: 0.80, bl: 1.25, bls: 0.3 }, aoi: { open: 0.60, low: 0.40, tilt: -0.40, by: 2, ba: -13, bb: 0.7, uru: 1, tear: 1, run: 0.4, mw: 32, mc: 0.80, bl: 1.15 } },
  setsunai: { kurenai: { open: 0.66, low: 0.28, tilt: -0.40, by: 2, ba: -16, bb: 0.7, uru: 0.9, mw: 30, mc: 0.55, bl: 0.9 }, aoi: { open: 0.62, low: 0.26, tilt: -0.36, by: 1.5, ba: -11, bb: 0.8, uru: 0.9, mw: 28, mc: 0.55, bl: 0.8 } },
  hatto: { kurenai: { open: 1.16, is: 0.82, by: 9, ba: -9, bb: 1.2, mw: 15, mc: -0.15, mo: 0.24, bl: 0.5, uru: 0.35 }, aoi: { open: 1.16, is: 0.84, by: 7, ba: -8, bb: 1.1, mw: 13, mc: -0.10, mo: 0.20, bl: 0.5, uru: 0.35 } },
  tehe: { kurenai: { open: 0, arc: 1, by: 7, ba: -7, cat: 0.6, tg: 1.1, mw: 40, mc: 0.9, bl: 1.35, bls: 0.6 }, aoi: { open: 0, openR: 0.7, arc: 1, by: 4, ba: -5, tg: 0.6, mw: 30, mc: 0.9, bl: 1.2 } },
  kiri: { kurenai: { open: 0.76, tilt: 0.92, low: 0.08, by: -19, ba: 23, bb: 0.25, knit: 0.5, mw: 23, mc: -0.20, bl: 0.4 }, aoi: { open: 0.70, tilt: 0.68, low: 0.08, by: -7, ba: 11, bb: 0.5, knit: 0.35, mw: 23, mc: -0.08, bl: 0.4 } },
  toboke: { kurenai: { open: 1.02, gx: 3, gy: 7, is: 0.92, uru: 0.3, by: 9, ba: -7, rnd: 0.85, mo: 0.50, mw: 20, mt: 0, bl: 0.8 }, aoi: { open: 1.0, gx: 2, gy: 5, is: 0.94, by: 6, ba: -7, rnd: 0.8, mo: 0.34, mw: 16, mt: 0, bl: 0.7 } },
};

// ---------- しゃべる口 ----------
// かなの母音（a i u e o、ん = n）を、1 秒に 8 つの速さで。漢字は読みが分からないので、2 つぶん動かす。t を進めて at() で、いまの口（'' = とじる）
const VWL = {}, HUSH = { '…': 0.14, '。': 0.30, '、': 0.20, '！': 0.25, '？': 0.25, '　': 0.08, ' ': 0.03, 'っ': 0.09, '\n': 0.22, '「': 0, '」': 0, '（': 0, '）': 0, '〜': 0.12, '―': 0.12 };
for (const [v, s] of [['a', 'あかさたなはまやらわがざだばぱぁゃ'], ['i', 'いきしちにひみりぎじぢびぴぃ'], ['u', 'うくすつぬふむゆるぐずづぶぷぅゅ'], ['e', 'えけせてねへめれげぜでべぺぇ'], ['o', 'おこそとのほもよろをごぞどぼぽぉょ'], ['n', 'ん']]) for (const c of s) VWL[c] = v;
function mouthOf(t) {
  const L = []; let s = 0, v = 'a', k = 0; for (let c of t) {
    const n = c.charCodeAt(0), d = 0.125; if (n > 0x30a0 && n < 0x30f7) c = String.fromCharCode(n - 96); if (HUSH[c] !== undefined) { L.push([s, '']); s += HUSH[c]; continue; } if (/[ぁぃぅぇぉゃゅょ]/.test(c) && L.length) { v = L[L.length - 1][1] = VWL[c]; continue; }
    if (c !== 'ー') v = VWL[c] || 'aiueo'[n % 5]; L.push([s, v]); s += d; if (!VWL[c] && c !== 'ー') { v = 'aoeiu'[(n >> 3) % 5]; L.push([s, v]); s += d; }
  }
  const B = [0]; L.forEach((e, j) => { if (j > 0 && e[1] && !L[j - 1][1]) { const b = B[B.length - 1]; if (e[0] - b > 0.45) B.push(e[0]); } });      // B = ことばの切れ目（頭のゆれが、使う）
  return { t: 0, len: s, B, at() { while (k + 1 < L.length && L[k + 1][0] <= this.t) k++; return this.t < s && L.length ? L[k][1] : ''; } };
}
const sayLip = (s, o) => /^（/.test(s) || (o && o.sp === 0) ? null : mouthOf(kfill(s));

// ---------- 表情 ----------
// 行が出たとき：[[秒, 顔], …] を、順に出す。1 つだけなら、言い終わったあとに、ひと息ついた顔へ
function faceSet(i, f) { const h = H[i], L = Array.isArray(f) ? f : [[0, f]]; h.fq = { L, j: 0, t: 0, one: L.length === 1, q: 0 }; faceTick(h, 0); }
function faceTick(h, dt) {
  const q = h.fq; if (!q) return; q.t += dt; while (q.j < q.L.length && q.L[q.j][0] <= q.t) h.mood = q.L[q.j++][1];
  if (q.one && q.j >= q.L.length && REST[h.mood]) { q.q = h.say ? 0 : q.q + dt; if (q.q > 0.9) { h.mood = REST[h.mood]; q.one = false; } }
}
function faceHear(i) { const h = H[i], c = CALM[h.mood]; h.fq = c ? { L: [[0.30, c]], j: 0, t: 0, one: false, q: 0 } : null; }

// ---------- しぐさ ----------
const ACTS = [null, null], STAND = { idle: 1, stance: 1, walk: 1, run: 1 };
const FIRST = { idle: 1, stance: 1, walk: 1, run: 1, jump: 1, land: 1, dash: 1, slide: 1, surprise: 1, shy: 1, sad: 1, joy: 1, hit: 1, down: 1, recover: 1, gem: 1, summon: 1, guard: 1, tech1: 1, tech2: 1, awake: 1, tech3: 1, airtech: 1, win: 1 };      // 前からある動き（顔も、その動きに入っている物。弓を持ったままでよい）
const actCut = i => { const h = H[i]; withHero(h, () => { hGo(DUO.stage ? 'act' : 'loco'); hPlay('idle', { fade: 0.32 }); if (DUO.stage) h.lock = 9; }); };
function actSet(i, q) { const h = H[i]; ACTS[i] = null; if (!h.g || h.PL.dead) return; const L = (Array.isArray(q) ? q : [q]).map(x => x === 'stand' ? { id: 'nod', hold: [0.04], stay: 1, fade: 0.28 } : typeof x === 'object' ? x : { id: x }).filter(x => h.g.by[x.id]); if (!L.length) return; ACTS[i] = { L, j: 0, t: 0, c: null, hd: 0 }; actTick(i, 0); }
function actTick(i, dt) {
  const A = ACTS[i], h = H[i], g = h.g; if (!A || !g) return; A.t += dt; const c = A.c, n = A.L[A.j];
  if (n && (n.at !== undefined ? A.t >= n.at : !c || g.m.id !== c.id || !g.m.loop && g.t >= g.m.dur - 0.30)) { A.j++; A.c = Object.assign({}, n); A.hd = 0; stageAct(i, n); h.fw = !(n.own === undefined ? FIRST[n.id] : n.own); return; }
  if (!c) return; if (g.m.id !== c.id) { if (!n) { ACTS[i] = null; h.fw = false; } return; }
  if (c.hold && g.t >= c.hold[0]) { if (A.hd < (c.hold[1] === undefined ? 1e9 : c.hold[1])) { A.hd += dt; g.rate = 0; g.t = c.hold[0] + 0.05 * (1 - Math.cos(A.hd * 1.9)); } else { c.hold = null; g.rate = c.rate || 1; } }
}
// 次の行に、その人のしぐさが書いてないとき：止めていた姿をほどいて、残りをする。くり返しのしぐさは、立つ姿へ
function actNext(i) { const A = ACTS[i], g = H[i].g; if (!A || !g) return; A.L = A.L.slice(0, A.j); const c = A.c; if (!c || g.m.id !== c.id || c.stay && c.hold) return; if (c.hold) { c.hold = null; g.rate = c.rate || 1; } if (g.m.loop && !STAND[g.m.id]) { ACTS[i] = null; actCut(i); } }
// 会話の終わり：止めていた姿・くり返しのしぐさを、ほどく（A.c が無い = 次のしぐさを待っているあいだに、とばした。前の姿が止まったまま）
function actEnd() { H.forEach((h, i) => { const A = ACTS[i]; if (A && !A.c && h.g && h.st === 'act' && h.g.rate === 0) { h.g.rate = 1; actCut(i); } else if (A && A.c && h.g && h.g.m.id === A.c.id) { const z = h.g.rate === 0; if (z) h.g.rate = A.c.rate || 1; if (z || h.g.m.loop && !STAND[h.g.m.id]) actCut(i); } ACTS[i] = null; h.fw = false; h.fq = h.hd = null; h.say = null; }); BOY.say = null; }

// ---------- 頭の小さなしぐさ ----------
// [秒, 下を向く, 左を向く, 左へかしげる, 胸を前へ]（ラジアン）。さいごの形のまま、次の行まで止まる
const HEAD = {
  nod: [[0], [0.15, 0.17], [0.34, -0.02], [0.52]], nod2: [[0], [0.13, 0.15], [0.27, 0.01], [0.41, 0.15], [0.60, -0.02], [0.75]], deep: [[0], [0.55, 0.20, 0, 0, 0.03], [1.15, 0.22, 0, 0, 0.03], [1.9, 0.05]],
  shake: [[0], [0.13, 0.02, 0.15], [0.31, 0.02, -0.15], [0.48, 0.01, 0.09], [0.65]], gasp: [[0], [0.10, -0.08, 0, 0, -0.06], [0.45, -0.04, 0, 0, -0.03], [1.3]],
  down: [[0], [0.55, 0.23, 0, 0, 0.03]], up: [[0], [0.6, -0.15]], tilt: [[0], [0.45, 0.02, 0, 0.12]], tiltR: [[0], [0.45, 0.02, 0, -0.12]], lean: [[0], [0.45, -0.06, 0, 0.03, 0.13]], breath: [[0], [0.7, -0.08, 0, 0, -0.05], [1.6, 0.11, 0, 0, 0.04], [2.5, 0.03]],
};
function headSet(i, q) { H[i].hd = q ? { L: Array.isArray(q) ? q : [[0, q]], j: 0, t: 0, K: null } : null; }
function headAt(h, dt, d) {
  const q = h.hd; if (!q) return; q.t += dt; while (q.j < q.L.length && q.L[q.j][0] <= q.t) { q.K = HEAD[q.L[q.j++][1]] || null; q.t0 = q.t; } const K = q.K; if (!K) return; const t = q.t - q.t0; let k = 0; while (k + 1 < K.length && K[k + 1][0] <= t) k++;
  const a = K[k], b = K[k + 1] || a, u = b === a ? 0 : hsSm(a[0], b[0], t); for (let n = 0; n < 4; n++) d[n] += (a[n + 1] || 0) + ((b[n + 1] || 0) - (a[n + 1] || 0)) * u;
}
// 話しているあいだ：ことばの切れ目ごとに、頭の向きを少し変えて、はじめに小さくうなずく。k = 大きさ（紅は大きく、蒼は小さく）
function talkBob(s, k, d) { if (!s || s.t >= s.len - 0.1) return; let n = 0; while (n + 1 < s.B.length && s.B[n + 1] <= s.t) n++; const u = s.t - s.B[n], r = Math.sin((n + 1) * 12.99 + s.len * 7.1) * 43758.5, a = r - Math.floor(r), c = (a * 7) % 1; d[0] += k * (0.055 * Math.sin(Math.PI * clamp(u / 0.36, 0, 1)) + 0.018 * Math.sin(s.t * 8.2) - 0.010); d[1] += k * (a - 0.5) * 0.13; d[2] += k * (c - 0.5) * 0.12; }
function headPut(g, d, dt) { const k = 1 - Math.exp(-dt * 13); g.nx += (d[0] - g.nx) * k; g.ny += (d[1] - g.ny) * k; g.nz += (d[2] - g.nz) * k; g.bx += (d[3] - g.bx) * k; }

// ---------- 目線 ----------
// 頭のとどかない分は、目だけで見る。聞いている人は、話している人を。話している人は、はじめに相手を見て、あとは少しだけ
function eyeLook(h, dt) {
  const g = h.g, p = h.P, o = H[h.i ^ 1], T = TALK; let q = null, w = 1; if (ST.cine === 2 && T.L) { q = h.lk; if (!q && (T.k === 'K' || T.k === 'A') && T.w <= 0 && o.on && !o.hidden) { q = [o.P.x, 0, o.P.z]; if (T.k === (h.i ? 'A' : 'K')) w = T.t < 1.5 ? 0.85 : 0.2; } }
  let e = 0; if (q) { const a = angD(Math.atan2(q[0] - p.x, -(q[2] - p.z)), p.by); if (Math.abs(a) < 2.4) e = clamp((-a - g.ly) * 7, -3.6, 3.6) * w; } h.ex = (h.ex || 0) + (e - (h.ex || 0)) * (1 - Math.exp(-dt * 10)); g.ex = Math.round(h.ex * 2) / 2;
}

// ---------- 風 ----------
// 髪・リボン・帯だけがなびく。gustAt(強さ, 吹いていく向き x, z, 下から吹き上げる割合, 続く長さ)
const GUST = { k: 0, y: 0, u: 0, d: 1 };
function gustAt(k, x, z, u, d) { GUST.k = Math.max(GUST.k, k); GUST.y = Math.atan2(x, z); GUST.u = u || 0; GUST.d = d || 1; }

// ---------- 立ちどまったとき ----------
// 近くに敵がいなくて、しばらく何もしないで立っていると、あたりを見たり、のびをしたり。動けば、すぐやめる
const IDLES = [['lookout', 'stretch', 'listen', 'think', 'hatena', 'yawn', 'proud'], ['lookout', 'think', 'listen', 'read', 'gentle', 'stretch', 'relief', 'hatena']];
function idleCalm(h) {
  const s = h.PL; if (ST.cine || TALK.L || ST.panel || ST.map || ST.resOn || FG.war > 0 || FG.sus > 0.05 || h.st !== 'loco' || s.wep !== 1 && !h.bare || s.dead || s.cr > 0.05 || s.hid || s.box || h.fight > 0 || h.lk || h.reach || !h.P.grounded) return false;
  return ST.mode !== 'story' || !FOES.some(f => foeAlive(f) && Math.abs(f.y - h.P.y) < 4 && Math.hypot(f.x - h.P.x, f.z - h.P.z) < 18);
}
function idleNow(i, id, at) { H[i].egQ = { id, t: at || 0, u: 0 }; }      // 節目のしぐさ（任務の終わり・やりなおし）。立っているときだけ出て、動きだしたら やめる
function idleTick(h, dt, v) {                                  // hLoco から。true = しぐさの最中（立つ・歩くに、切りかえない）
  const g = h.g, q = h.egQ; if (q) { q.u += dt; if (q.u > q.t + 2.5 || v > 0.3 && q.u > q.t) h.egQ = null; else if (q.u >= q.t && v < 0.05 && idleCalm(h) && g.by[q.id]) { h.egQ = null; h.eg = h.eg0 = q.id; h.egT = 5.6; h.still = 0; hPlay(q.id, { fade: 0.22 }); return true; } }
  if (h.eg) { if (v < 0.12 && g.m.id === h.eg && idleCalm(h) && (g.m.loop ? h.egT > 0 : g.t < g.m.dur - 0.05)) { h.egT -= dt; g.rate = 1; return true; } h.eg = null; h.still = 0; return false; }
  h.still = v < 0.05 && idleCalm(h) ? (h.still || 0) + dt : 0; if (!h.still) { h.egW = (h.i === ACT ? 11 : 8) + Math.random() * 8; return false; } if (h.still < (h.egW || 12) || H[h.i ^ 1].eg) return false;
  const L = IDLES[h.i].filter(id => g.by[id] && id !== h.eg0), id = L[Math.floor(Math.random() * L.length)]; h.egW = 9 + Math.random() * 9; h.still = 0; if (!id) return false; h.eg = h.eg0 = id; h.egT = 5.6; hPlay(id, { fade: 0.24 }); return true;
}

// ---------- はじめの画面 ----------
// 校庭に立つ二人が、ときどき、しぐさをする。[だれ, しぐさ, 顔, もう一人の しぐさ, 顔, 風]。もう一人は、そちらを見る
const TITA = { c: null, t: 0, j: 0, a: -1, u: 0 }, TITL = [[0, 'wave', 'laugh', '', 'gentle'], [1, 'gentle', 'gentle', '', 'smile', 0.5], [0, 'stretch', 'relief', '', 'smile'], [1, 'laugh', 'happy', 'proud', 'smirk'], [0, 'peace', 'joy', 'nod', 'gentle'], [1, 'lookout', 'calm', '', 'sparkle', 0.45], [0, 'idea', 'sparkle', 'hatena', 'hatena'], [1, 'wave', 'smile', 'peace', 'laugh'], [0, 'proud', 'proud', 'clap', 'happy']];
function titleOff() { TITA.c = null; TITA.a = -1; ACTS[0] = ACTS[1] = null; for (const h of H) { h.fq = h.hd = h.say = h.egQ = null; h.fw = false; h.lk = null; } }      // 遊びはじめる前と、はじめの画面へもどるとき（f_game.js の enter・titleSet から）
function titleTick(dt) {
  const T = TITA; if (T.c !== CINE) { T.c = CINE; T.t = 3.4; T.j = 0; T.a = -1; } T.t -= dt; if (T.a >= 0) { T.u += dt; const h = H[T.a]; if (h.st === 'act' && h.g.m.id !== 'idle') { T.t = Math.max(T.t, 3.6 + (T.j * 7 % 5) * 0.7); return; } T.a = -1; for (const g of H) { g.lk = null; faceSet(g.i, 'smile'); } return; }
  if (T.t > 0) return; const q = TITL[T.j++ % TITL.length], o = q[0] ^ 1, a = H[q[0]], b = H[o]; T.a = q[0]; T.u = 0; stageAct(q[0], { id: q[1], fade: 0.26 }); a.fw = b.fw = true; faceSet(q[0], q[2]); faceSet(o, [[0.5, q[4]]]); b.lk = [a.P.x, a.P.y + 1.4, a.P.z]; if (q[3]) ACTS[o] = { L: [{ id: q[3], at: 0.9, fade: 0.26, own: 1 }], j: 0, t: 0, c: null, hd: 0 }; if (q[5]) gustAt(q[5], 0.8, 0.5, 0.12, 2.6);
}

// ---------- 毎コマ ----------
function actsTick(dt) {                                        // tickGame から
  if (CINE && CINE.title && ST.menu === 'top' && !H[0].hidden && H[0].g && H[1].g) titleTick(dt);
  H.forEach((h, i) => { if (h.say) { h.say.t += dt; if (h.say.t >= h.say.len) h.say = null; } faceTick(h, dt); actTick(i, dt); }); const b = BOY.say; if (b) { b.t += dt; if (b.t >= b.len) BOY.say = null; } GUST.k = Math.max(0, GUST.k - dt * (GUST.k * 0.8 + 0.10) / GUST.d);
}
function actPose(h, dt) {                                      // duoPose から（顔を描く前に）
  h.up = clamp((h.up || 0) + (TALK.L ? dt : -dt) * 5, 0, 1); if (h.up > 0) h.crK *= 1 - hsSm(0, 1, h.up);      // しゃがんだまま会話に入っても、立って話す（しゃがんだ絵のままだと、会話の枠に顔がかくれる。あたり判定と見つかりやすさは、そのまま）
  const g = h.g, b = h.st === 'act' && !FIRST[g.m.id] ? 0 : 1; eyeLook(h, dt); const d = [0, 0, 0, 0]; headAt(h, dt, d); talkBob(h.say, h.i ? 0.8 : 1.2, d); headPut(g, d, dt); g.lip = h.say ? h.say.at() : ''; g.fw = h.fw ? 1 : 0; g.gust = GUST.k; g.gy = GUST.y; g.gu = GUST.u; h.bk = h.bk === undefined ? 1 : h.bk + clamp(b - h.bk, -dt * 6, dt * 6);      // bk = 弓の大きさ（しぐさのあいだは、光になって消える）
}

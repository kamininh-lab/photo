'use strict';
// ============================================================
//  k_story.js : 物語の道具（章の題字・灯・光の輪・記録・倒れたとき・ピアノ・うでだめし・結果）
//    場面のならびは k_steps.js（STEPS）、見せ場は k_scene.js、会話の枠は k_talk.js
//    storyNew() はじめから / storyFrom(記録, つづきか) / storyLeave() 片づけ / keikoBegin() うでだめし / endStory() 結末へ
// ============================================================
const CHAPS = [
  { id: 'gate', no: '序', name: 'あの日の、昼休み', at: '校庭' }, { id: 'arena', no: '一の灯', name: '朝の体育館', at: '第1体育館' }, { id: 'toschool', no: '二の灯', name: 'まなびの廊下', at: '1号館' }, { id: 'chime', no: '三の灯', name: '放送室の声', at: '本館' },
  { id: 'yane', no: '四の灯', name: '三つの炎', at: '屋上・理科棟' }, { id: 'piloti', no: '五の灯', name: '夕やけのピアノ', at: '3号館' }, { id: 'nest', no: '終', name: 'とどく手', at: '校庭' },
];
const HY = LOW + 0.15, D2R = Math.PI / 180;
const SM = { i: -1, s: null, t: 0, f: {}, dn: 0, steal: [] };                                       // いまの場面
const near = (x, y, z, r) => Math.hypot(P.x - x, P.z - z) < r && Math.abs(P.y - y) < 1.9;
const inBox = (x0, z0, x1, z1, y, h) => P.x > x0 && P.x < x1 && P.z > z0 && P.z < z1 && P.y > y - 0.9 && P.y < y + (h || 2.4);
const squad = (tag, L) => L.map(q => spawnFoe(q[0], q[1], q[2], q[3], (q[4] || 0) * D2R, Object.assign({ tag }, q[5] || {})));       // [種類, x, y, z, 向き°, {…}] のならび
const way = L => L.map(q => [q[0], q[1], q[2] === undefined ? 1.4 : q[2], q[3] === undefined ? undefined : q[3] * D2R]);              // 見まわりの道 [x, z, 待つ秒, 向き°]
const nearFoe = tag => { let b = null, d = 1e9; for (const f of foesOf(tag)) { if (foeOut(f)) continue; const e = Math.hypot(f.x - P.x, f.z - P.z); if (e < d) { d = e; b = f; } } return b && d > 9 ? [b.x, b.k === 'l' ? Math.max(P.y, b.y - 2) : b.y, b.z] : null; };
const chapBig = c => { const n = performance.now(); if (HU.bc === c && n - HU.bn < 40000) return; HU.bc = c; HU.bn = n; const q = CHAPS[c]; hudBig(q.no, q.name, q.at, c === 6 && !!ST.cine); };      // 章えらびから始めたとき、同じ題字を続けて出さない
const once = k => { const v = ST.story; if (!v) return true; v.sn = v.sn || {}; if (v.sn[k]) return false; v.sn[k] = 1; return true; };      // 1 回だけ見せる会話（やり直しのときは、くり返さない）

// ---------- 使いまわす仕掛け ----------
// 灯に火をともす
function lampObj(i, then, ok) { const p = LAMPS[i].p; addObj({ id: 'lamp', x: p[0], y: p[1] + 0.3, z: p[2], r: 2.2, cone: 1.25, pri: 1.2, label: '灯に、手をかざす', ok, on: () => { delObj('lamp'); vqClear(); lampLight(i, then); } }); }
// 光の輪：灯がつながると開く、近道
function portal(x, y, z, to, line) {
  addObj({
    id: 'wa', x, y: y + 1.15, z, r: 2.0, cone: 1.4, pri: 0.9, far: 60, label: '光の輪に入る', on: () => stWarp(to),
    draw: (o, dt) => { const k = hsSm(0, 1.6, o.t); for (let i = 0; i < 2; i++) prop('wa', mM(mT(o.x, o.y, o.z), mY(o.t * (i ? -0.5 : 0.7) + i * 1.57), mS(2.4 * k, 2.4 * k, 1.2)), { gc: i ? [255, 246, 214] : [255, 206, 110], glow: 2.6 }); if (Math.random() < dt * 26) { const a = Math.random() * 6.283, r = 0.9 * k; fxAdd({ x: o.x + Math.cos(a) * r, y: o.y - 1.0 + Math.random() * 0.4, z: o.z + Math.sin(a) * r, vy: 0.9 + Math.random() * 0.9, k: Math.random() < 0.3 ? 4 : 0, s: 0.05, s1: 0.01, l: 1.5, c: [255, 224, 150], a: 0.95 }); } fxAdd({ x: o.x, y: o.y, z: o.z, k: 0, s: 1.5 * k, s1: 1.4 * k, l: 0.05, c: [255, 210, 130], a: 0.24 }); RD.PL.push({ x: o.x, y: o.y, z: o.z, r: 8, c: [1.5 * k, 1.1 * k, 0.5 * k] }); },
  }); sfx('omoi', x, y + 1, z); if (line) say(line);
}
// 白くとけて、別の場所へ
function stWarp(to, then) { delObj('wa'); sfx('lamp0'); cine({ T: 1.5, on: [[0.05, () => { fxAdd({ x: P.x, y: P.y + 1, z: P.z, k: 1, flat: 1, s: 0.4, s1: 4, l: 0.8, c: [255, 224, 150], a: 1 }); }], [0.35, () => $('fade').classList.add('on')], [0.75, () => { tp(to[0], to[1], to[2], (to[3] || 0) * D2R); ST.room = undefined; if (then) then(); }], [0.95, () => $('fade').classList.remove('on')]] }); }
// 灯をかこむ、とばりの檻（見た目だけ。開くと消える）
const CAGE = { p: null, k: 0, on: false };
function cageDraw(dt) {
  CAGE.k = clamp(CAGE.k + (CAGE.on ? dt * 2 : -dt * 1.2), 0, 1); if (!CAGE.p || CAGE.k <= 0) return; const p = CAGE.p, s = 0.42, y0 = p[1] - 0.06, y1 = p[1] + 1.05, k = CAGE.k;
  for (const [a, b] of [[[-1, -1], [1, -1]], [[1, -1], [1, 1]], [[1, 1], [-1, 1]], [[-1, 1], [-1, -1]]]) { const q = (v, y) => [p[0] + v[0] * s, y, p[2] + v[1] * s]; fxQuad([q(a, y0), q(b, y0), q(b, y1), q(a, y1)], [[a[0] * 2 + ST.t * 0.1, 0], [a[0] * 2 + 1.6 + ST.t * 0.1, 0], [a[0] * 2 + 1.6, 1.2], [a[0] * 2, 1.2]], [170, 120, 255], 0.88 * k, 5, 1); }
}
function cageSet(p, on) { if (p) CAGE.p = p; CAGE.on = on; if (!on && CAGE.p && CAGE.k > 0.3) { const q = CAGE.p; sfx('veiloff', q[0], q[1], q[2]); for (let i = 0; i < 30; i++) fxAdd({ x: q[0] + rr1(0.45), y: q[1] + Math.random(), z: q[2] + rr1(0.45), vx: rr1(0.7), vy: 0.6 + Math.random() * 1.2, vz: rr1(0.7), k: Math.random() < 0.4 ? 7 : 0, s: 0.07, s1: 0.01, l: 1.2, c: [190, 150, 255], a: 0.95 }); } }
// 拾う物（1 回で消える）
function pickObj(id, x, y, z, label, draw, on) { addObj({ id, x, y, z, r: 1.8, cone: 1.3, pri: 0.7, label, draw, on: o => { delObj(id); fxSpark(x, y, z, 22, [255, 230, 170], 3); on(o); } }); }
const eraserObj = (id, x, y, z) => pickObj(id, x, y, z, '黒板消しを、もらう', pickDraw('eraser', 1.5, [255, 240, 200]), () => { PL.smoke = Math.min(3, PL.smoke + 1); sfx('pick'); toast('黒板消し　×' + PL.smoke, '投げると、粉のけむりが 二人をかくす'); tipOnce('smoke', '黒板消しのけむり', '{smoke} で投げる。けむりの中は、敵の目が とどかない。追われたときにも。'); });
const deskOf = (bld, fl, name) => { const r = ROOMS.find(q => q.bld === bld && q.fl === fl && q.name === name); return [r.x0 + 1.35, r.y + 1.12, (r.z0 + r.z1) / 2, r]; };

const v2 = (f, tag) => f && f.tag === tag;
const hex3 = s => [parseInt(s.slice(1, 3), 16), parseInt(s.slice(3, 5), 16), parseInt(s.slice(5, 7), 16)];
const stIdx = id => STEPS.findIndex(s => s.id === id);
function chapOf(id) { const s = STEPS[stIdx(id)]; return CHAPS[s ? s.ch : 0]; }

// ---------- 灯が、うばわれる（五つの光が、大機兵へ飛んでいく） ----------
function steal(i) { const z = RD.zones[i], p = LAMPS[i].p; LAMPS[i].lit = false; sfx('veil'); SM.steal.push({ i, t: 0, a: [clamp(p[0], z.a[0], z.b[0]), z.b[1] + 0.5, (z.a[2] + z.b[2]) / 2] }); }
function stealTick(dt) {
  for (let j = SM.steal.length - 1; j >= 0; j--) {
    const s = SM.steal[j], z = RD.zones[s.i]; s.t += dt / 2.7; z.g = Math.min(ZG, z.g + dt * ZG / 1.6); const u = Math.min(1, s.t), k = u * u * (3 - 2 * u), b = [42, LOW + 4.0, BOSS.c[1] - 9], x = s.a[0] + (b[0] - s.a[0]) * k, y = s.a[1] + (b[1] - s.a[1]) * k + 22 * Math.sin(u * Math.PI) * (1 - 0.3 * u), zz = s.a[2] + (b[2] - s.a[2]) * k;
    for (let i = 0; i < 3; i++) fxAdd({ x: x + rr1(0.5), y: y + rr1(0.5), z: zz + rr1(0.5), vx: rr1(0.6), vy: rr1(0.6) - 0.4, vz: rr1(0.6), k: i === 2 ? 4 : 0, s: 1.1, s1: 0.1, l: 1.3, c: [255, 214, 130], a: 0.9 }); fxAdd({ x, y, z: zz, k: 0, s: 3.4, s1: 3.4, l: 0.05, c: [255, 226, 160], a: 1 });
    if (s.t >= 1) { SM.steal.splice(j, 1); fxAdd({ x: b[0], y: b[1], z: b[2], k: 1, s: 1, s1: 8, l: 0.8, c: [190, 130, 255], a: 0.9 }); fxLight(b[0], b[1], b[2] + 2, 16, [2.2, 1.2, 3.0], 0.6); sfx('orbhit', b[0], b[1], b[2]); if (BOSS.f) BOSS.f.fl = 1; }
  }
}
// ---------- ピアノ（7 つの鍵） ----------
const PIA = { f: null, seq: [], cur: 0, w: 0, ok: 0, key: [2, 0, 1, 4] };                              // 黄・赤・橙・青 → ミ・ド・レ・ソ
function panelOpen(html, o) { const p = $('panel'); p.innerHTML = '<div class="pcard">' + html + '</div>'; p.classList.remove('hidden'); IN.clear(); ST.panel = o; if (document.pointerLockElement) { ST.relock = 1; document.exitPointerLock(); setTimeout(() => { ST.relock = 0; }, 250); } }
function panelClose() { $('panel').classList.add('hidden'); ST.panel = null; IN.clear(); lock(); }
function pianoOpen(f) {
  PIA.f = f; PIA.seq = []; PIA.w = 0; PIA.ok = 0;
  panelOpen('<h3>ピアノ</h3><p>四枚の絵の色を、左から順に。　<small id="piH"></small></p><div class="pnow"><i></i><i></i><i></i><i></i></div><div class="pkeys">' + DR_NOTE.map((n, i) => '<button data-k="' + i + '"><i style="background:' + n[2] + '"></i>' + n[0] + '<small>' + (i + 1) + '</small></button>').join('') + '</div><button class="bt" id="piX">やめる</button>', { tick: pianoTick });
  $('piH').textContent = IN.kind === 'pad' ? '◀▶ でえらび、A でひく。B でやめる' : IN.kind === 'touch' ? '鍵を、さわってひく' : '1〜7 のキーか、クリック。Esc でやめる'; for (const b of document.querySelectorAll('.pkeys button')) b.onpointerdown = e => { e.preventDefault(); pianoHit(+b.dataset.k); }; $('piX').onclick = panelClose; PIA.cur = 0; pianoCur();
}
function pianoCur() { document.querySelectorAll('.pkeys button').forEach((b, i) => { b.style.outline = IN.kind === 'pad' && i === PIA.cur ? '4px solid #ffcf5c' : ''; }); }
function pianoHit(k) {
  if (PIA.w > 0 || PIA.ok || !(k >= 0 && k < 7)) return; sfx('piano' + k); const b = document.querySelectorAll('.pkeys button')[k]; b.classList.add('dn'); setTimeout(() => b.classList.remove('dn'), 160); PIA.seq.push(k);
  document.querySelectorAll('.pnow i').forEach((e, i) => { const n = PIA.seq[i]; e.classList.toggle('on', n !== undefined); e.textContent = n === undefined ? '' : DR_NOTE[n][0]; e.style.background = n === undefined ? '' : DR_NOTE[n][2]; });
  if (PIA.seq.length === 4) { const ok = PIA.seq.every((v, i) => v === PIA.key[i]); PIA.w = ok ? 0.9 : 0.7; PIA.ok = ok ? 1 : 0; }
}
function pianoTick(dt) {
  if (PIA.w <= 0) return; PIA.w -= dt; if (PIA.w > 0) return; const f = PIA.f;
  if (PIA.ok) { panelClose(); f.ok = 1; sfx('right'); cageSet(null, false); duoJoin(); hudObj('灯に、手をかざす', 'ピアノの上'); say([['K', 'joy', 'ひけたー！　ねえ、いまの聞いた！？'], ['S', 'smile', '……うん。校舎じゅうに、きこえたよ。'], ['A', 'smile', '見て。とばりが、ほどけていく。']], { pr: 2 }); }
  else { sfx('wrong'); PIA.seq = []; f.miss++; document.querySelectorAll('.pnow i').forEach(e => { e.classList.remove('on'); e.textContent = ''; e.style.background = ''; }); $('piH').textContent = f.miss > 1 ? '絵の色は、左から　黄・赤・だいだい・青。' : 'ちがうみたい。もう一度。'; noise(DR.piano[0], DR.piano[1], DR.piano[2], 12, 'hit'); }
}
function panelKey(e) { if (ST.panel && ST.panel.key) { ST.panel.key(e); e.preventDefault(); return; } const n = /^(Digit|Numpad)([1-7])$/.exec(e.code); if (n) pianoHit(+n[2] - 1); else if (e.code === 'Escape' || e.code === 'KeyE' || e.code === 'Backspace') panelClose(); e.preventDefault(); }
function panelPad(i) { if (ST.panel && ST.panel.pad) { ST.panel.pad(i); return; } if (i === 14 || i === 15) { PIA.cur = (PIA.cur + (i === 14 ? 6 : 1)) % 7; pianoCur(); } else if (i === 0) pianoHit(PIA.cur); else if (i === 1 || i === 9) panelClose(); }

// ---------- 進める・記録する・やり直す ----------
function storyInit() {
  omoiSetup({ uwabaki: [0.42, 0.42], tokei: [0.5, 0.42], enpitsu: [0.5, 0.5], ribbon: [0.5, 0.5], tegami: [0.86, 0.62], shashin: [0.10, 0.5], kasa: [0.72, 0.5], gakufu: [0.62, 0.55], suzu: [0.14, 0.12], oshibana: [0.14, 0.5] });
  veil('st1', 104.0, HY, 40.12, 106.7, HY + 2.9, 40.30); veil('st2', 139.3, HY, 40.12, 142.0, HY + 2.9, 40.30); veil('kendo', 125.4, HY, 77.92, 128.0, HY + 2.5, 78.08);
  veil('aN', 113.4, TERRACE, 40.4, 136.0, TERRACE + 3.4, 40.6); veil('aS', 113.4, TERRACE, 76.6, 136.0, TERRACE + 3.4, 76.8); veil('aW', 113.3, TERRACE, 40.5, 113.5, TERRACE + 3.4, 76.7); veil('stg', 135.8, TERRACE, 40.5, 136.0, TERRACE + 3.4, 76.7);
  veil('e1', 75.9, 0.15, -0.30, 78.3, 3.1, -0.06); veil('k3', 141.1, 0.15, -21.22, 144.9, 3.1, -21.02); veil('k4', 88.1, 0.15, -21.22, 91.9, 3.1, -21.02);
  shutAdd('w0', true, 30.0, 3.04, 3.4, 0.15, 2.9);
  shutAdd('sh3', false, 88.0, 1.5, 3.0, FY(3), 2.9); shutAdd('sh4', false, 111.9, 9.0, 3.0, FY(3), 2.9); veil('w1', 28.3, FY(3), 2.96, 31.7, FY(3) + 2.9, 3.12); veil('w2', 75.9, FY(3), -0.30, 78.3, FY(3) + 2.9, -0.06); veil('w3', 94.9, FY(3), 10.0, 98.3, FY(3) + 2.9, 10.2); veil('w4', 93.94, FY(3), 4.1, 94.12, FY(3) + 2.9, 5.9); shutAdd('lib', false, 104.95, 9.0, 3.0, FY(4), 2.9); shutAdd('lib2', false, 124.36, 9.0, 3.0, FY(4), 2.9);
}
function stClear() {
  HU.kT = 0; HU.kR = null; $('koma').classList.remove('on');
  bodyDrop(); alOff(); trapClear(); snipeClear(); DUO.low = DUO.pv = DUO.soft = 0; windSet(0, 0); SH.am = 0; ST.snipe = 0; MD.far = 90; ST.god = false; foeClear(); for (const k in VEIL) veilSet(k, false, true); for (const s of SHUT) { shutSet(s.id, false, true); s.k = 0; } OBJ.length = 0; desksOn(false); CAGE.on = false; CAGE.k = 0; BOSS.f = null; BOSS.ring = 0; BOSS.end = false; BOSS.waves.length = 0; BOSS.hands = null; ST.chase = ST.sneak = 0; ST.god = false; RD.wave = null; SM.steal.length = 0; ST.todLock = undefined;
  if (TALK.L) { TALK.then = null; talkEnd(); } if (CINE) { CINE = null; ST.cine = 0; document.body.classList.remove('cine'); } if (ST.panel) { $('panel').classList.add('hidden'); ST.panel = null; } tipClear(); vqClear(); SM.dn = 0; $('fade').classList.remove('on'); finW(0, 0); GD.path = null; GD.to = null;
  boyAct({ off: 1 }); BOY.mark = 0; BOY.die = 0; SEAL.on = false; SEAL.k = 0; CRK.on = 0; CRK.k = 0; RGS.on = 0; RGS.k = 0; EN.on = 0; EN.S.length = 0; SH.key = 0; STG.M[0] = STG.M[1] = null; DUO.stage = null; DUO.mode = 'follow'; DUO.post = null; DUO.task = null; DUO.lock = 0; DUO.solo = 0; DUO.fall = 0; for (const h of H) { h.hidden = false; h.on = true; h.bare = false; h.lock = 0; h.rei = 0; h.reach = null; h.mood = null; h.moodT = 0; h.lk = null; }
}
function storyLeave() { if (SM.s && SM.s.off) SM.s.off(SM.f); SM.s = null; SM.i = -1; KE.on = false; FG.max = 2; stClear(); misOff(); hudObj(''); }
function stSave(s) {
  const v = ST.story; if (!v) return; if (v.clean) v.ease = Math.max(0, (v.ease || 0) - 1); v.clean = 1; v.cp = s.id; v.lamps = s.lamps; v.max = Math.max(v.max || 0, s.ch); v.it = { arr: SH.arr, smoke: SH.smoke, flask: SH.flask, nemu: SH.nemu, kabu: SH.kabu, dan: SH.dan }; CDC.left = cdcMax(); v.kills = FG.kills; v.ippon = FG.ippon; stEase(); save(); setC('#stamp', 'saved', true); SM.sv = 2.2; if (SM.i > 0) sfx('mote');
}
const LV = [0.80, 0.90, 1, 1, 1, 1.05, 1.05];      // 章ごとの、敵の力（はじめの二章は、おためし）
function stEase() { const e = Math.min(3, (ST.story && ST.story.ease) || 0), c = SM.s ? SM.s.ch || 0 : 0; FG.k = Math.pow(0.85, e) * (LV[c] || 1); FG.slow = Math.pow(1.12, e); }
function stGo(i, re) {
  const o = SM.s; if (o && o.off) o.off(SM.f); const s = STEPS[i]; if (!s) return; SM.i = i; SM.s = s; SM.t = 0; SM.f = { t: 0 }; stEase(); if (s.cp && !re) stSave(s); if (s.tod !== undefined) { ST.todS = s.tod; setTod(!!re); } hudObj(s.obj[0], s.obj[1]); s.on && s.on(SM.f, !!re);
}
// 記録の場所から、世界をつくり直して はじめる。retry = 倒れたあとの やり直し（会話は、くり返さない）
function stLoad(id, retry) {
  let i = Math.max(0, stIdx(id)); while (i > 0 && !STEPS[i].cp) i--; const s = STEPS[i], v = ST.story, I = q => i >= stIdx(q), op = s.id === 'gate' && SM.first; SM.s = null; stClear(); for (let k = 0; k < 5; k++) lampState(k, op || k < s.lamps); SH.hasS = true; SH.hasB = I('mato'); SH.lens = I('mato') ? 1 : 0; plFull(); for (const h of H) h.PL.wep = 1; SH.ki = 0; const it = v.it || {};
  RD.gray = RD.grayT = op ? 0 : ZG; MNA.on = true; MNA.live = op ? 1 : 0; MNA.fz = op ? 0 : 1; CRK.on = op ? 0 : 1; CRK.k = CRK.on;
  SH.arr = SH.hasB ? Math.max(8, it.arr || 0) : 0; SH.smoke = I('cor1') ? Math.max(retry ? 1 : 0, it.smoke || 0) : 0; SH.flask = I('phys') ? Math.max(1, it.flask || 0) : 0; SH.nemu = SH.lens ? it.nemu || 0 : 0; SH.kabu = SH.lens ? it.kabu || 0 : 0; SH.dan = stIdx('cor1') < i ? it.dan || 'kate' : ''; CDC.left = cdcMax(); FG.kills = v.kills || 0; FG.ippon = v.ippon || 0; FG.war = FG.sus = 0; stEase();
  if (!op && (s.ch < 6 || s.id === 'nest' || s.id === 'field')) bossSpawn('sleep'); if (I('chime')) shutSet('sh4', true, true); if (i < stIdx('shiori')) { shutSet('lib', true, true); shutSet('lib2', true, true); } if (i <= stIdx('cor1')) shutSet('w0', true, true); if (I('chem') && !I('phys')) { veilSet('k3', true, true); } tp(s.cp[0], s.cp[1], s.cp[2], s.cp[3] * D2R); ST.room = undefined; stGo(i, true); clubPut(); memoPut(); hudKeys(); if (retry) vqClear();
}
const story0 = o => Object.assign({ cp: 'gate', lamps: 0, max: 0, ease: 0, clean: 1, t: 0, kills: 0, ippon: 0, parry: 0, dodge: 0, down: 0, link: 0, swn: 0, it: {}, sn: {} }, o);      // 物語の記録の、はじめの形
function storyNew() { storyLeave(); ST.story = story0(); SM.first = 1; SM.bt = 0; SM.lab = 0; SM.kake = 0; enter('story'); stLoad('gate'); save(); }
function storyFrom(cp, cont) {
  if (!ST.story) ST.story = story0({ cp, mix: 1 }); if (!cont) { ST.story.mix = 1; ST.story.it = { arr: 12, smoke: 2, flask: 2, nemu: 3, kabu: 2, dan: 'kate tosho' }; ST.story.ease = 0; ST.story.sn = {}; }
  storyLeave(); SM.first = !cont && cp === 'gate' ? 1 : 0; SM.bt = 0; SM.lab = 0; enter('story'); stLoad(cp); ST.story.cp = STEPS[SM.i].id; ST.story.lamps = STEPS[SM.i].lamps; if (!cont && !CINE && !TALK.L && cp !== 'gate') chapBig(STEPS[SM.i].ch); save();
}
const DOWN_TIP = ['紅「輪が青白く ちぢんだら、受けて！　はじき返せるよ」', '蒼「打たれる直前に、横へ。……時が、ゆっくりになるよ」', '蒼「数が多いときは、しゃがんで、うしろから。……ね？」', '紅「自動販売機、見つけた？　お茶のんだら、元気いっぱい！」', '蒼「あぶない方は、うしろにさげて。入れかわれば、だいじょうぶ」', '紅「気合がたまったら、いつもの！　まよわず、どーん！」', '四角「……焦らないで。まず、相手の足もとを見て」', '蒼「倒れても、そばに行けば、手をかせるよ」'];
function storyEvt(n, a) {
  const v = ST.story; if (KE.on) { if (n === 'down') keikoEnd(); return; } if (ST.mode !== 'story') return;
  if (v) { if (n === 'parry') v.parry++; else if (n === 'dodge') v.dodge++; else if (n === 'found') v.found = (v.found || 0) + 1; else if (n === 'cut') v.cut = (v.cut || 0) + 1; else if (n === 'snipe') v.snp = (v.snp || 0) + 1; else if (n === 'neru') v.neru = (v.neru || 0) + 1; else if (n === 'stick') { if (a && a.lens) LENS.row = 0; if (a) trapStick(a); } else if (n === 'down') { v.down++; v.clean = 0; ST.downT = DOWN_TIP[Math.floor(Math.random() * DOWN_TIP.length)]; } }
  if (SM.s && SM.s.evt) SM.s.evt(n, a, SM.f);
}
function storySkip() { if (CINE && !CINE.title && !CINE.talk && CINE.t > 0.4 && !(BOSS.f && BOSS.f.last === 'ippon')) cineEnd(); }
function storyAt() { const s = SM.s; if (!s || bothDown() || ST.cine) return null; const a = typeof s.at === 'function' ? s.at(SM.f) : s.at; return a || null; }
function storyTick(dt) {
  if (SM.steal.length) stealTick(dt); endTick(dt); if (SM.sv > 0) { SM.sv -= dt; if (SM.sv <= 0) setC('#stamp', 'saved', false); } if (ST.mode !== 'story' || ST.resOn) return;
  if (bothDown()) {
    SM.dn += dt; if (KE.on) { if (SM.dn > 3.8) toTop(); return; } if (MIS.on) { if (SM.dn > 2.8) { misBegin(MIS.m.id); toast('任務を、もう一度', 'はじめから'); idleNow(0, 'kuyashi', 0.9); idleNow(1, 'nod', 2.0); } return; } if (SM.dn > 3.5) $('fade').classList.add('on');
    if (SM.dn > 4.0 && ST.story) { const v = ST.story; v.ease = Math.min(3, (v.ease || 0) + 1); stLoad(v.cp, true); save(); idleNow(0, 'kuyashi', 0.9); idleNow(1, 'nod', 2.0); toast('もう一度、ここから', v.ease < 3 || v.down < 5 ? '敵の力が、少し弱まった' : ''); } return;
  }
  SM.dn = 0; if (KE.on) return keikoTick(dt); if (MIS.on && misTick(dt)) return; if ((SM.tt = (SM.tt || 0) + dt) > 0.5) { SM.tt = 0; ttlTick(); } const s = SM.s; if (!s) return; if (ST.story && !ST.cine) ST.story.t += dt; const f = SM.f; if (ST.cine === 2) return; SM.t += dt; f.t = SM.t; const r = s.tick ? s.tick(f, dt) : false; if (SM.s === s && (r === true || r === 1 || (s.fin && s.fin(f)))) { if (MIS.on) misDone(); else stGo(SM.i + 1); }
}

// ---------- 結末と、結果 ----------
const RANKS = [[19, 'S', '二人の息、ぴったり！'], [15, 'A', 'みごとな攻略'], [11, 'B', 'いい調子'], [7, 'C', 'ここまで、とどいた'], [-1, 'D', 'とどいた手が、なにより']];
const mark = (v, L) => L.findIndex(q => v >= q) < 0 ? 0 : 3 - L.findIndex(q => v >= q);      // しきい値（大きい順に 3 つ）→ ◆ の数
function endStory(from) {
  const F = SM.f; if (F.done) return; F.done = 1; const v = ST.story || story0(), pd = v.parry + v.dodge, fo = v.found || 0, sn = v.snp || 0, m = [v.t < 35 * 60 ? 3 : v.t < 48 * 60 ? 2 : v.t < 70 * 60 ? 1 : 0, v.down === 0 ? 3 : v.down < 2 ? 2 : v.down < 4 ? 1 : 0, fo < 3 ? 3 : fo < 6 ? 2 : fo < 11 ? 1 : 0, mark(sn, [12, 6, 2]), mark(pd, [30, 15, 5]), mark(FG.ippon, [12, 6, 2]), mark(v.link, [6, 3, 1]), mark(omoi.size, [10, 6, 2])], n = m.reduce((a, b) => a + b, 0); let r = RANKS.find(q => n >= q[0]); if (v.mix && RANKS.indexOf(r) < 3) r = RANKS[3];
  ST.fin = { rank: r[1], time: Math.round(v.t), kills: FG.kills, ippon: FG.ippon, parry: v.parry, dodge: v.dodge, link: v.link || 0, down: v.down, found: fo, snipe: sn, omoi: omoi.size, koma: komaSeen.size, rooms: visited.size, lab: SM.lab ? 1 : 0, mix: v.mix ? 1 : 0 };
  if (!v.mix) { const k = q => RANKS.findIndex(x => x[1] === q); if (!ST.rec || k(r[1]) < k(ST.rec.r) || r[1] === ST.rec.r && v.t < ST.rec.t) ST.rec = { t: v.t, r: r[1] }; }
  ST.cleared = 1; SM.s = null; SM.i = -1; hudObj(''); OBJ.length = 0; tipClear(); save(); post('result', { data: resData() });
  endingScene(() => {
    ST.story = null; save(); stClear(); for (let i = 0; i < 5; i++) lampState(i, true); RD.gray = RD.grayT = 0; MNA.on = true; MNA.live = 1; MNA.fz = 0; ST.todS = 1; setTod(true); DUO.stage = 1; for (const h of H) h.hidden = true; boyPut(44.35, null, 52.9, 8, 'up'); BOY.lk = [47, LOW + 14, 10];
    CINE = { t: 0, T: 1e9, i: 0, on: [], title: 1, cam: t => { const a = CF.calm ? 0 : Math.sin(t * 0.09) * 0.06, q = lookAt([45.6 + Math.sin(a) * 5.4, LOW + 1.5, 52.9 + Math.cos(a) * 5.4], [45.6, LOW + 2.3, 46]); q.fov = 0.95; return q; } }; ST.cine = 2;
    showRes({ r: r[1], word: v.mix ? '区切りから遊んだので、段位は C まで' : r[2], rows: [['かかった時間', fmt(v.t), m[0]], ['二人とも倒れた回数', v.down + ' 回', m[1]], ['見つかった回数', fo + ' 回', m[2]], ['望遠の一射', sn + ' 回', m[3]], ['はじき返し・見切り', pd + ' 回', m[4]], ['うしろからの一撃', FG.ippon + ' 回', m[5]], ['紅蒼交錯', (v.link || 0) + ' 回', m[6]], ['みんなの わすれ物', omoi.size + ' / ' + OMOI.length, m[7]], ['しりぞけた数', FG.kills + ' 体'], ['見つけた ひとコマ', komaSeen.size + ' / ' + SCENES.length]] }); finW(0, 1.4);
  }, from);
}
const resData = () => Object.assign({}, ST.fin || { rank: 'D' });

// ---------- うでだめし（クリアしたあとの、連戦） ----------
const KE = { on: false, n: 0, w: 0 };
function keikoBegin() {
  storyLeave(); enter('story'); KE.on = true; KE.n = 0; KE.w = 2.4; for (let i = 0; i < 5; i++) lampState(i, true); RD.gray = RD.grayT = 0; MNA.on = false; for (const k of ['aN', 'aS', 'aW', 'stg']) veilSet(k, true, true); SH.hasS = SH.hasB = true; SH.lens = 1; SH.nemu = SH.kabu = 0; SH.dan = ''; plFull(); for (const h of H) h.PL.wep = 1; SH.smoke = SH.flask = 2; SH.ki = 0; FG.k = FG.slow = 1; FG.kills = FG.ippon = 0; tp(117, TERRACE, 58, Math.PI / 2); ST.todS = 2; setTod(true); hudBig('機兵と、うでだめし', '一組目', 'アリーナ'); hudObj('つぎつぎに来る相手を、しりぞける', '一組目'); say([['K', 'grin', 'どこまで いけるかな！'], ['A', 'smile', 'ふふ。……むりは、しないでね。']]);
}
function keikoTick(dt) {
  if (foesOf('ke').length) return; KE.w -= dt; if (KE.w > 0) return; if (KE.n > 0) { ST.keiko = Math.max(ST.keiko || 0, KE.n); save(); healBoth(14); for (const h of H) if (h.PL.dead) plRaise(h, 0.5); SH.arr = Math.min(SH.arrM, SH.arr + 3); if (KE.n % 3 === 0) { SH.smoke = Math.min(3, SH.smoke + 1); SH.flask = Math.min(3, SH.flask + 1); } }
  KE.n++; KE.w = 2.0; const n = KE.n, L = []; FG.max = n > 8 ? 3 : 2; for (let i = 0; i < Math.min(6, 2 + Math.floor(n / 2)); i++) L.push('h'); if (n % 2 === 0) L.push('l'); if (n >= 3) L.push('c'); if (n % 4 === 0) { L.length = Math.max(2, L.length - 2); L.push('m'); } if (n >= 9) L.push('c'); FG.k = 1 + Math.max(0, n - 5) * 0.05; L.forEach((k, i) => { const a = i / L.length * 6.283 + n; spawnFoe(k, 125 + Math.cos(a) * 8.5, TERRACE + (k === 'l' ? 2.2 : 0), 58 + Math.sin(a) * 13, 0, { st: 'born', lock: 1, tag: 'ke' }); }); hudObj('つぎつぎに来る相手を、しりぞける', n + ' 組目'); if (n > 1) hudBig('機兵と、うでだめし', n + ' 組目', '');
}
function keikoEnd() { const n = KE.n - 1; ST.keiko = Math.max(ST.keiko || 0, n); save(); ST.downT = 'うでだめし　' + n + ' 組をぬけて、ここまで。（いちばん長い記録　' + ST.keiko + ' 組）'; FG.max = 2; }

'use strict';
// ============================================================
//  f_game.js : 記録・時刻・はじめの画面とひと休み・地図・結果・1 コマの順番（tickGame → 描く）・本体（REBELL）とのやりとり
// ============================================================
const $ = id => document.getElementById(id);
const CO = { floor: 0, ceil: 1e9 };
const ST = { started: false, mode: 'story', cine: 0, panel: null, playT: 0, menu: true, map: false, t: 0, room: null, mapFloor: 1, mission: null, total: 0, tris: 0, fps: 60, drag: false, ti: 2, wi: 0 };
const QNAMES = ['軽量', '標準', '高画質'];
let visited = new Set();
let komaSeen = new Set();                  // 見つけた「青春のひとコマ」（SCENES の id）
const rkey = r => r.bld + '|' + r.fl + '|' + r.name;
const isOut = r => r.bld === '屋外' || r.bld === '第2グラウンド';
const SAVE = 'rebell_school_v1';

// ---------- 本体（REBELL）とのやりとり：第6章のマスとして開かれているとき（iframe の中）だけ、知らせを送る。入口は js/90_m_w_school.js ----------
//   送る: clear（クリアして、マップへ）・result（評価だけ先に）・quit（マップへもどる）・title（タイトルへ）・mute。受ける: mute（本体で M をおした）
const TYPE = 'rebell-school', EMBED = window.parent !== window, TAG = location.hash.slice(1).split('-');
function post(ev, x) { const m = Object.assign({ type: TYPE, event: ev }, x || {}); ST.sent = m; if (EMBED) { try { window.parent.postMessage(m, '*'); } catch (e) { /* 親が無いときは、何もしない */ } } }
function leave(ev, x) { save(); if (EMBED) post(ev, x); else location.href = 'index.html'; }
addEventListener('message', e => { const d = e.data; if (!EMBED || e.source !== window.parent || !d || d.type !== TYPE) return; if (d.event === 'mute' && typeof d.muted === 'boolean') { AU.on = !d.muted; if (AU.on) auStart(); applyEnv(); } });
// 音を出す・消す（tell = 本体にも知らせる）
function setSnd(on, tell) { AU.on = !!on; if (on) auStart(); applyEnv(); if (tell) post('mute', { muted: !on }); }

// ---------- 酔いにくくする設定 ----------
// 画面酔い（3D酔い）は、景色が速く流れるとき、急に向きが変わるとき、画面が細かくゆれるときに起こりやすい。人によって効く対策がちがうので、項目ごとに選べるようにする。
// sp = 歩く速さ（0 ゆっくり・1 ふつう・2 はやい）、fov = 視野（0 せまい・1 標準・2 広い）、sens = 視点の速さ（-4〜4。1 目盛りで 1.25 倍）、
// calm = 1 で画面の動きをひかえめに（花びら・雨・光の粒は少なくゆっくり、草木のゆれは小さく、フィルムの粒とはじめの画面の旋回は止める。ジャンプもおだやかに）、small = 1 で 3D の画面を小さめに表示（まわりは動かない枠）、inv = 1 で上下を逆に
const CF = { sp: 1, fov: 1, sens: 0, calm: 0, small: 0, inv: 0 };
const CF_SP = [[2.7, 4.4], [3.3, 5.3], [3.9, 6.4]];        // [歩き, 走り] m/s
const CF_FOV = [0.86, 0.98, 1.12];                           // 縦の視野 [rad]（55 度・69 度・80 度）
const sensK = () => Math.pow(1.25, CF.sens);

function loadSave() {
  if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) CF.calm = 1;      // OS で「動きを減らす」にしている人は、はじめから「ひかえめ」（自分で選びなおしたあとは、保存した設定を使う）
  try {
    const d = JSON.parse(localStorage.getItem(SAVE) || '{}'); visited = new Set(d.v || []); komaSeen = new Set(d.k || []); omoi = new Set(d.o || []); ST.best = d.best || 0; ST.cleared = d.clr ? 1 : 0; ST.rec = d.rec || null; ST.story = d.s && typeof d.s === 'object' && stIdx(d.s.cp) >= 0 ? story0(d.s) : null; ST.keiko = d.kei || 0;
    CLS.got = new Set((d.clb || []).filter(k => CLUBS.some(c => c[0] === k))); CLS.ttl = new Set((d.ttl || []).filter(k => TTL[k])); CLS.cdc = new Set(d.cdc || []); CLS.msn = d.msn && typeof d.msn === 'object' ? d.msn : {}; CLS.mm = d.mm || 0; CLS.mem = new Set((d.mem || []).filter(k => MEMO.some(m => m[0] === k)));
    if (d.wi >= 0 && d.wi < WEATHERS.length) ST.wi = d.wi; if (d.td >= 0 && d.td <= 3) ST.tdW = d.td; if (d.q >= 0 && d.q <= 2) RD.q = d.q; if (EMBED || TAG.includes('mute')) AU.on = !TAG.includes('mute'); else if (d.snd === 0 || d.snd === 1) AU.on = !!d.snd; for (const t of d.tp || []) HU.tips.add(t);
    const c = d.cf;
    if (Array.isArray(c)) {
      if (c[0] === 0 || c[0] === 1 || c[0] === 2) CF.sp = c[0]; if (c[1] === 0 || c[1] === 1 || c[1] === 2) CF.fov = c[1];
      if (c[2] >= -4 && c[2] <= 4) CF.sens = Math.round(c[2]); CF.calm = c[3] ? 1 : 0; CF.small = c[4] ? 1 : 0; CF.inv = c[5] ? 1 : 0;
    }
  } catch (e) { visited = new Set(); komaSeen = new Set(); omoi = new Set(); }
}
function save() {
  if (ST.noSave) return;
  try { localStorage.setItem(SAVE, JSON.stringify({ v: [...visited], k: [...komaSeen], o: [...omoi], best: ST.best || 0, clr: ST.cleared, rec: ST.rec, s: MIS.on ? MIS.keep : ST.story, kei: ST.keiko, clb: [...CLS.got], ttl: [...CLS.ttl], cdc: [...CLS.cdc], msn: CLS.msn, mm: CLS.mm, mem: [...CLS.mem], wi: ST.wi, td: ST.tdW, q: RD.q, snd: AU.on ? 1 : 0, tp: [...HU.tips], cf: [CF.sp, CF.fov, CF.sens, CF.calm, CF.small, CF.inv] })); } catch (e) { /* 保存できない環境では何もしない */ }
}
// ---------- 時間の流れ ----------
// 物語の時刻は、章の進みで決まる（ST.todS。0 朝・1 昼・2 夕方・3 夜・4 夜明け。小数はその途中）。学園を歩くときは、設定で選ぶ（ST.tdW）。
// ST.tod = いまの時刻、ST.todT = 目標。todTick() が、少しずつ近づける。ST.todLock を入れると、その時刻に止まる（撮影用）
function todFor() { return ST.todLock !== undefined ? ST.todLock : ST.mode === 'walk' ? ST.tdW || 0 : ST.todS || 0; }
function envNow(lazy) {
  setEnvAt(ST.tod || 0, ST.mode === 'walk' ? ST.wi : 0, lazy);
  const s = ENVC.T.name + (ST.mode === 'walk' ? '・' + WEATHERS[ST.wi].name : ''); if ($('env').textContent !== s) $('env').textContent = s;
}
function setTod(now) { ST.todT = todFor(); if (now || ST.tod === undefined) { ST.tod = ST.todT; envNow(); } }
function todTick(dt) {
  if (ST.tod === ST.todT) return; const d = ST.todT - ST.tod, done = Math.abs(d) < 0.0015; ST.tod = done ? ST.todT : ST.tod + clamp(d * Math.min(1, dt * 0.9), -dt * 0.25, dt * 0.25);
  ST.todN = (ST.todN || 0) + 1; envNow(!done && ST.todN % 4 !== 0);     // 影の作り直しは 4 コマに 1 回（動きおわるコマでは必ず）
}
// 天気・画質・音を反映して、表示とボタンの選択状態を更新する
function applyEnv(msg) {
  envNow(); save();
  for (const b of document.querySelectorAll('[data-wi]')) b.classList.toggle('sel', +b.dataset.wi === ST.wi);
  for (const b of document.querySelectorAll('[data-q]')) b.classList.toggle('sel', +b.dataset.q === RD.q);
  for (const b of document.querySelectorAll('[data-td]')) b.classList.toggle('sel', +b.dataset.td === (ST.tdW || 0));
  for (const b of document.querySelectorAll('[data-snd]')) b.classList.toggle('sel', (b.dataset.snd === '1') === AU.on);
  // 酔いにくくする設定
  RD.calm = CF.calm; document.body.classList.toggle('calm', !!CF.calm); document.body.classList.toggle('small', !!CF.small);
  for (const [k, v] of [['cfs', CF.sp], ['cff', CF.fov], ['cfc', CF.calm], ['cfv', CF.small], ['cfi', CF.inv]]) for (const b of document.querySelectorAll('[data-' + k + ']')) b.classList.toggle('sel', +b.dataset[k] === v);
  $('cfSens').value = CF.sens; $('cfSensV').textContent = CF.sens ? sensK().toFixed(2) + ' 倍' : '標準';
  auSet(); refreshOrbs(); menuText();
  if (msg) toast(msg);
}
// まだ見つけていない部屋に浮かべる「光のかけら」の位置を作り直す
function refreshOrbs() {
  const a = [];
  for (const r of ROOMS) {
    if (r.pass || visited.has(rkey(r))) continue;
    a.push((r.x0 + r.x1) / 2, r.y + 1.25, (r.z0 + r.z1) / 2, hash2(Math.round(r.x0 * 7), Math.round(r.z0 * 7), r.fl || 0));
  }
  setOrbs(new Float32Array(a));
}
// 建物や広場に入ったとき、名前を画面の中央に大きく出し、音を鳴らす（はじめて訪れた場所は長い音、二度目からは短い合図）
const seenAreas = new Set();
function showArea(name) {
  const el = $('area'); el.classList.remove('on');
  if (!HU.bigT && !(FG.war > 0)) { el.textContent = name; void el.offsetWidth; el.classList.add('on'); }      // 章の題字が出ているあいだと、戦いのあいだは、場所の名前を大きく出さない（左上の札には出る）
  auArea(!seenAreas.has(name)); seenAreas.add(name);
}
const CAMC = [82, 32];                                       // 空から見るときの、旋回の中心（校舎のまんなかあたり）

// ---------- 青春のひとコマ ----------
// 校内のあちこちに置いた小さな場面（e2_seishun.js の SCENES）。近づくと見つかり、漫画のコマのような札が画面の右に出る
function checkKoma() {
  if (FG.war > 0 || ST.cine || PL.hid) return;             // 戦いのあいだは、出さない
  for (const s of SCENES) {
    if (komaSeen.has(s.id)) continue;
    const dx = P.x - s.x, dz = P.z - s.z;
    if (dx * dx + dz * dz > s.r * s.r || Math.abs(P.y + 1 - s.y) > s.dy) continue;
    if (s.in && (P.x < s.in[0] || P.x > s.in[2] || P.z < s.in[1] || P.z > s.in[3])) continue;   // 壁ごしには見つからない（その部屋に入ってから）
    komaSeen.add(s.id); save(); $('kmN').textContent = komaSeen.size;
    showKoma(s); auKoma(); if (KOMA_SAY[s.id] && !saying()) say(KOMA_SAY[s.id]);
    if (komaSeen.size === 1) HU.kN = ['「ひとコマ」を見つけた', '止まったままの、みんなの昼休み。学園に ' + SCENES.length + ' か所。地図でふり返れるよ'];      // 札が引っこんでから出す（重ならないように）
    else if (komaSeen.size === SCENES.length) { auChime(true); say([['K', 'cheer', 'ひとコマ、ぜんぶ見つけた！'], ['A', 'smile', 'みんなの昼休み、覚えておこうね。']]); }
    return;
  }
}
// わすれ物：近づくと拾う。光の上限が少しふえる
function checkOmoi() {
  for (const o of OMOI) { if (o.y === undefined || omoi.has(o.id) || Math.hypot(o.x - P.x, o.z - P.z) > 1.35 || Math.abs(o.y - P.y - 0.9) > 1.4) continue; omoi.add(o.id); for (const h of H) h.PL.hpM = hpMax(); plHeal(20); save(); sfx('omoi'); fxSpark(o.x, o.y, o.z, 24, [255, 230, 170], 3); toast('わすれ物「' + o.name + '」', o.text + '（体力の上限 +4）', 7); $('omN').textContent = omoi.size; if (o.say) say(o.say); if (omoi.size === OMOI.length) say([['A', 'smile', 'わすれ物、これで ぜんぶだね。'], ['K', 'joy', 'みんな、よろこぶよ！']]); return; }
}
const hpMax = () => 100 + 5 * Math.floor(visited.size / 10) + 4 * omoi.size + (CLB.oen ? 15 : 0);
function showKoma(s) {
  const el = $('koma');
  el.innerHTML = '<div class="kb"><div class="kh"><span>昼休みの、ひとコマ</span><b></b></div><div class="kfx"></div><div class="kt"></div><div class="kx"></div></div>';
  const b = el.firstChild;
  b.children[0].lastChild.textContent = 'No.' + s.no + '　' + komaSeen.size + ' / ' + SCENES.length;
  b.children[1].textContent = s.fx; b.children[2].textContent = s.title; b.children[3].textContent = s.text;
  el.classList.remove('on'); void el.offsetWidth; el.classList.add('on');
  HU.kT = 7.6; HU.kS = s;                                  // 出ている長さは、k_hud.js の komaTick が数える
}

// 場所を移す（相棒も、となりへ）
function tp(x, y, z, yaw, pitch) { P.x = x; P.y = y; P.z = z; P.vx = P.vz = P.vy = 0; P.grounded = true; if (yaw !== undefined) P.yaw = yaw; P.pitch = pitch === undefined || pitch === 0 ? PITCH0 : pitch; P.eyeY = y + 1.38; duoSettle(); }
// 遊んでいる人が選んだワープ（地図・正門へ戻る）：画面を短く暗くして、暗いあいだに場所を移す（景色がいきなり切りかわらないように）。then = 移ったあとにすること
function warpTo(x, y, z, yaw, then) {
  if (ST.warping) return;
  const f = $('fade'); ST.warping = true; f.classList.add('on');
  setTimeout(() => { tp(x, y, z, yaw); ST.room = undefined; if (then) then(); f.classList.remove('on'); ST.warping = false; }, 150);
}
function fmt(t) { const m = Math.floor(t / 60), s = Math.floor(t % 60); return (m < 10 ? '0' : '') + m + ':' + (s < 10 ? '0' : '') + s; }

let toastTimer = 0;
function toast(msg, sub, T) {
  $('toast').innerHTML = '<b></b><span></span>';
  $('toast').firstChild.textContent = msg; $('toast').lastChild.textContent = sub || '';
  $('toast').classList.add('on'); clearTimeout(toastTimer);
  toastTimer = setTimeout(() => $('toast').classList.remove('on'), (T || 3.4) * 1000);
}

// ---------- 現在地 ----------
function findRoom() {
  let best = null, ba = 1e12;
  for (const r of ROOMS) {
    if (P.x < r.x0 || P.x > r.x1 || P.z < r.z0 || P.z > r.z1) continue;
    const dy = P.y - r.y;
    if (dy < -1.7 || dy > 1.85) continue;
    const a = (r.x1 - r.x0) * (r.z1 - r.z0);
    if (a < ba) { ba = a; best = r; }
  }
  return best;
}
function label(r) { return isOut(r) ? r.name : r.bld + ' ' + r.fl + '階 ／ ' + r.name; }
const roofN = () => P.y < 14 ? '' : P.x < 88.3 && P.z > -1 ? '1号館　屋上' : P.x > 94 && P.z > 7 ? '本館　屋上' : P.z < -12 ? '2号館　屋上' : '';
function updateRoom() {
  const r = findRoom();
  if (r === ST.room) return;
  ST.room = r;
  $('locR').textContent = r ? label(r) : roofN() || '屋外（校内）';
  $('locI').textContent = r && r.info ? r.info : ''; HU.lt = 0;
  const area = r ? (isOut(r) ? r.name : r.bld) : roofN() || null;
  if (area) { if (area !== ST.area && ST.started && FG.war === 0 && !ST.cine) showArea(area); ST.area = area; }
  if (!r || r.pass || !ST.started) return;
  const k = rkey(r);
  if (!visited.has(k)) {
    visited.add(k); refreshOrbs(); auChime(visited.size === ST.total); $('stN').textContent = visited.size; showMemo(r, visited.size); const h0 = PL.hpM; for (const h of H) h.PL.hpM = hpMax(); plHeal(8 + PL.hpM - h0); if (PL.hpM > h0) toast('体力の上限が、少しふえた', '光のかけら ' + visited.size + ' 個（10 個ごとに +5）'); if (ST.mode === 'story') { PL.arr = Math.min(PL.arrM, PL.arr + 1); fxSpark((r.x0 + r.x1) / 2, r.y + 1.25, (r.z0 + r.z1) / 2, 18, [255, 226, 150], 3); } save();
  }
  const m = ST.mission;
  if (m && m.list[m.i] === r) {
    m.i++;
    if (m.i >= m.list.length) {
      const t = ST.t - m.t0; ST.mission = null;
      const rec = !ST.best || t < ST.best; if (rec) { ST.best = t; save(); }
      toast('部屋めぐり、完了！　' + fmt(t), rec ? 'いちばん早い記録！' : 'いちばん早い記録は ' + fmt(ST.best));
      $('mission').textContent = ''; auChime(true);
    } else toast('とうちゃく！　つぎは「' + m.list[m.i].name + '」', label(m.list[m.i]));
  }
}
function startMission() {
  const c = ROOMS.filter(r => !r.pass && !isOut(r)), list = [];
  while (list.length < 5) { const r = c[Math.floor(Math.random() * c.length)]; if (!list.includes(r) && r !== ST.room) list.push(r); }
  ST.mission = { list, i: 0, t0: ST.t };
  toast('部屋めぐり、スタート！「' + list[0].name + '」へ', label(list[0]));
}

// ---------- 地図 ----------
function drawPlan(g, W, H, cx, cz, sc, fl, full) {
  if (!full && g.canvas && g.canvas.id === 'mini' && alMini(g.canvas)) return;      // しのぶ場面では、レーダー（k_alert.js）
  const X = x => (x - cx) * sc + W / 2, Z = z => (z - cz) * sc + H / 2;
  const ink = '#1c2a50', ff = 'px "BIZ UDPGothic","Hiragino Sans","Yu Gothic UI","Meiryo",sans-serif';      // 紺と白の、学園の案内図
  const C = { bg: '#e9eefb', bgA: 'rgba(233,238,251,.92)', line: 'rgba(46,66,118,.62)', court: '#cfe6cf', field: '#f0e4c4', out: '#dde5f6', pass: '#cbd6ee', got: '#ffe6a0', room: '#ffffff' };
  g.clearRect(0, 0, W, H);
  g.fillStyle = full ? C.bg : C.bgA; g.fillRect(0, 0, W, H);
  g.textAlign = 'center'; g.textBaseline = 'middle';
  const cell = (r, fill, fs) => {
    const x = X(r.x0), z = Z(r.z0), w = (r.x1 - r.x0) * sc, h = (r.z1 - r.z0) * sc;
    if (x > W || z > H || x + w < 0 || z + h < 0) return;
    g.fillStyle = fill; g.fillRect(x, z, w, h);
    g.strokeStyle = C.line; g.lineWidth = 1; g.strokeRect(Math.round(x) + 0.5, Math.round(z) + 0.5, Math.round(w), Math.round(h));
    if (!fs) return;
    g.font = fs + ff;
    let tw = g.measureText(r.name).width;
    if (full && tw >= w - 2 && tw * 0.72 < w - 2) { fs *= 0.72; g.font = fs + ff; tw *= 0.72; }   // 入らなければ少し小さく
    if (tw < w - 2 && h > fs) { g.fillStyle = ink; g.fillText(r.name, x + w / 2, z + h / 2); }
    else if (full && h > tw + 2 && w > fs) { g.save(); g.translate(x + w / 2, z + h / 2); g.rotate(Math.PI / 2); g.fillStyle = ink; g.fillText(r.name, 0, 0); g.restore(); }
  };
  for (const r of ROOMS) if (isOut(r)) cell(r, r === ST.room ? '#ffe08a' : /コート|野球/.test(r.name) ? C.court : r.name === 'グラウンド' ? C.field : C.out, full ? 12 : 10);
  for (const r of ROOMS) {
    if (isOut(r)) continue;
    if (full ? r.fl !== fl : (P.y - r.y < -1.7 || P.y - r.y > 1.85)) continue;
    const fill = r === ST.room ? '#ffd24a' : r.pass ? C.pass : visited.has(rkey(r)) ? C.got : C.room;
    cell(r, fill, r.pass && r.name !== 'WC' ? 0 : full ? Math.max(8, Math.min(12, sc * 3.4)) : 9);
  }
  if (ST.mode === 'story') {
    for (const L of LAMPS) { const x = X(L.p[0]), z = Z(L.p[2]); if (x < 0 || z < 0 || x > W || z > H || (!full && Math.abs(L.p[1] - P.y) > 4)) continue; g.fillStyle = L.lit ? '#ffb83a' : '#5a4a78'; g.strokeStyle = L.lit ? '#8a5a10' : '#2a2040'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(x, z - 8); g.quadraticCurveTo(x + 7, z + 1, x, z + 6); g.quadraticCurveTo(x - 7, z + 1, x, z - 8); g.fill(); g.stroke(); }
    if (!full) for (const f of FOES) if (f.st === 'fight' && Math.abs(f.y - P.y) < 2.5) { g.fillStyle = '#e02626'; g.beginPath(); g.arc(X(f.x), Z(f.z), f.k === 'b' ? 8 : 3.6, 0, 7); g.fill(); }
  }
  for (const o of OMOI) if (omoi.has(o.id) && full && o.fl === fl) { const x = X(o.x), z = Z(o.z); g.fillStyle = '#c2571e'; g.font = '13px serif'; g.fillText('✿', x, z); }
  const G = goalNow(); if (G) { const tx = clamp(X(G[0]), 9, W - 9), tz = clamp(Z(G[2]), 9, H - 9); g.strokeStyle = '#e02626'; g.lineWidth = 3; g.beginPath(); g.arc(tx, tz, (full ? 10 : 7) + 2 * Math.sin(ST.t * 5), 0, 7); g.stroke(); g.fillStyle = 'rgba(224,38,38,.25)'; g.fill(); if (full) { const n = clamp(Math.round((G[1] - B0) / FH) + 1, 1, 4); g.font = 'bold 13px "BIZ UDPGothic","Meiryo",sans-serif'; g.fillStyle = '#b01616'; g.fillText('もくてき' + (G[1] > 2.2 ? '（' + n + '階）' : ''), tx, tz - 20); } }
  // 二人：動かしている方は矢じり、相棒は丸
  const m2 = mateH(); if (m2.on && !m2.hidden && DUO.mode !== 'off' && (full || Math.abs(m2.P.y - P.y) < 2.6)) { g.fillStyle = m2.i ? '#3b9bf0' : '#ff4a72'; g.strokeStyle = '#fff'; g.lineWidth = 1.5; g.beginPath(); g.arc(X(m2.P.x), Z(m2.P.z), full ? 5.5 : 4.4, 0, 7); g.fill(); g.stroke(); }
  if (typeof BOY !== 'undefined' && BOY.on && BOY.mark && (full || Math.abs(BOY.y - P.y) < 2.6)) { g.fillStyle = '#e8a020'; g.strokeStyle = '#fff'; g.lineWidth = 1.5; g.beginPath(); g.arc(X(BOY.x), Z(BOY.z), full ? 5.5 : 4.4, 0, 7); g.fill(); g.stroke(); }
  const px = X(P.x), pz = Z(P.z), s = Math.sin(P.yaw), c = Math.cos(P.yaw), a = full ? 9 : 7;
  g.fillStyle = ACT ? '#1f7fe0' : '#e8204a'; g.strokeStyle = '#fff'; g.lineWidth = 1.5; g.beginPath();
  g.moveTo(px + s * a * 1.5, pz - c * a * 1.5); g.lineTo(px + c * a * 0.75 - s * a * 0.7, pz + s * a * 0.75 + c * a * 0.7); g.lineTo(px - c * a * 0.75 - s * a * 0.7, pz - s * a * 0.75 + c * a * 0.7);
  g.closePath(); g.fill(); g.stroke();
  // 方位記号：校舎は東西から 26.5 度傾いているので、地図の上は真北ではない（NORTH_DEG。公式の地図の建物の向きから）
  const nx = !full ? W / 2 : W - 24, ny = 32, na = NORTH_DEG * Math.PI / 180, sx = Math.sin(na), sy = -Math.cos(na);   // 丸い小地図では上の中央に置く
  g.strokeStyle = '#1d3557'; g.fillStyle = g.strokeStyle; g.lineWidth = 2;
  g.beginPath(); g.moveTo(nx - sx * 11, ny - sy * 11); g.lineTo(nx + sx * 9, ny + sy * 9); g.stroke();
  g.beginPath(); g.moveTo(nx + sx * 15, ny + sy * 15); g.lineTo(nx + sx * 6 - sy * 5, ny + sy * 6 + sx * 5); g.lineTo(nx + sx * 6 + sy * 5, ny + sy * 6 - sx * 5); g.closePath(); g.fill();
  g.font = 'bold 11px sans-serif'; g.fillText('N', nx + sx * 23, ny + sy * 23 + 1);
}
const MAPV = { cx: 56, cz: -36, sc: 3, zoom: 1, drag: null, moved: false };
function drawMap() {
  const cv = $('mapcv'), W = cv.clientWidth, H = cv.clientHeight;
  if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
  MAPV.sc = Math.min(W / 252, H / 352) * MAPV.zoom;
  drawPlan(cv.getContext('2d'), W, H, MAPV.cx, MAPV.cz, MAPV.sc, ST.mapFloor, true);
}
function buildMapSide() {
  const fb = $('floors'); fb.innerHTML = '';
  for (let f = 1; f <= 4; f++) { const b = document.createElement('button'); b.textContent = f + '階'; b.className = f === ST.mapFloor ? 'sel' : ''; b.onclick = () => { ST.mapFloor = f; buildMapSide(); drawMap(); }; fb.appendChild(b); }
  const walk = ST.mode === 'walk'; $('warpBox').classList.toggle('hidden', !walk); $('mapNote').textContent = (IN.kind === 'touch' ? 'つまんで拡大・なぞって移動' : 'ホイールで拡大・ドラッグで移動') + (walk ? '・地図を押すと、その場所へワープ' : '（赤い輪 = もくてき）');
  const wl = $('warps'); wl.innerHTML = '';
  if (walk) for (const w of WARPS) { const b = document.createElement('button'); b.textContent = w.name; b.onclick = () => warpTo(w.x, w.y, w.z, w.yaw, () => toggleMap(false)); wl.appendChild(b); }
  // 青春のひとコマのアルバム：見つけたものは名前を押すと読み返せる。まだのものは、場所の手がかりだけ
  const kl = $('komas'); kl.innerHTML = '';
  $('kmH').textContent = '昼休みの、ひとコマ（' + komaSeen.size + ' / ' + SCENES.length + '）';
  $('kword').textContent = komaSeen.size ? '名前をおすと、もう一度読めます。' : '学園のあちこちに、止まったままの昼休みがあります。近づくと、見つかります。';
  for (const s of SCENES) {
    const e = document.createElement('span'), has = komaSeen.has(s.id);
    e.textContent = has ? '✔ ' + s.title : '？ ' + s.hint;
    if (has) {
      e.className = 'got'; e.title = s.text;
      e.onclick = () => { const b = $('kword'); b.innerHTML = '<b></b>'; b.firstChild.textContent = 'No.' + s.no + '　' + s.title + '　「' + s.fx + '」'; b.appendChild(document.createTextNode(s.text)); };
    }
    kl.appendChild(e);
  }
  const ol = $('omL'); ol.innerHTML = ''; $('omW').textContent = omoi.size ? '名前をおすと、もう一度読めます。' : '学園の十か所に、だれかの わすれ物があります。';
  for (const o of OMOI) { const e = document.createElement('span'), has = omoi.has(o.id); e.textContent = has ? '✔ ' + o.name : '？ ' + o.b; if (has) { e.className = 'got'; e.onclick = () => { const b = $('omW'); b.innerHTML = '<b></b>'; b.firstChild.textContent = o.name; b.appendChild(document.createTextNode(o.text)); }; } ol.appendChild(e); }
  const sl = $('stamps'); sl.innerHTML = '';
  $('stH').textContent = '光のかけら（' + visited.size + ' / ' + ST.total + '）';
  $('word').textContent = visited.size ? '部屋の名前をおすと、二人のひとことを、もう一度読めます。' : '部屋に入ると、光のかけらが見つかります。';
  const groups = new Map();
  for (const r of ROOMS) { if (r.pass) continue; const k = isOut(r) ? '屋外' : r.bld; if (!groups.has(k)) groups.set(k, new Map()); groups.get(k).set(rkey(r), r); }
  for (const [k, m] of groups) {
    const d = document.createElement('div'); const got = [...m.keys()].filter(x => visited.has(x)).length;
    const h = document.createElement('h4'); h.textContent = k + '（' + got + '/' + m.size + '）'; d.appendChild(h);
    for (const [key, r] of m) {
      const s = document.createElement('span'), has = visited.has(key), q = wordOf(r), w = q ? q[2] : r.info || '';
      s.textContent = (has ? '✔ ' : '・') + (isOut(r) ? '' : r.fl + 'F ') + r.name;
      if (has) {                                           // 見つけた場所は、押すと言葉を読み返せる
        s.className = 'got'; s.title = w;
        s.onclick = () => { const b = $('word'); b.innerHTML = '<b></b>'; b.firstChild.textContent = label(r) + (q ? '　' + WHO[q[0]].nm : ''); b.appendChild(document.createTextNode(w)); };
      }
      d.appendChild(s);
    }
    sl.appendChild(d);
  }
}
function toggleMap(on) {
  if (on !== false && !ST.map && (ST.cine || PL.dead || ST.panel || ST.resOn || !ST.started)) return;
  ST.map = on === undefined ? !ST.map : on;
  $('map').classList.toggle('hidden', !ST.map);
  if (ST.map) {
    if (document.pointerLockElement) document.exitPointerLock(); IN.clear();
    const r = ST.room; ST.mapFloor = r && !isOut(r) ? r.fl : clamp(Math.round((P.y - B0) / FH) + 1, 1, 4);
    { const c = $('mapcv'), W = c.clientWidth || 900, H = c.clientHeight || 600; MAPV.zoom = clamp(Math.min(W / 160, H / 162) / Math.min(W / 252, H / 352), 1, 7); MAPV.cx = 74; MAPV.cz = 48; }      // はじめは、校舎とグラウンドが、ちょうど入る大きさで
    buildMapSide(); drawMap();
  } else if (ST.started && !ST.menu) lock();
}

// ---------- HUD ----------
function drawCompass() {
  const cv = $('cmp'), g = cv.getContext('2d'), W = cv.width, H = cv.height;
  g.clearRect(0, 0, W, H); g.textAlign = 'center'; g.textBaseline = 'middle';
  const yawDeg = P.yaw * 180 / Math.PI, deg = yawDeg - NORTH_DEG, names = { 0: '北', 90: '東', 180: '南', 270: '西', 45: '北東', 135: '南東', 225: '南西', 315: '北西' };
  for (let a = 0; a < 360; a += 15) {
    let d = ((a - deg) % 360 + 540) % 360 - 180;
    if (Math.abs(d) > 80) continue;
    const x = W / 2 + d * (W / 160);
    g.fillStyle = 'rgba(255,255,255,.85)';
    if (names[a]) { g.font = (a % 90 ? '11px' : 'bold 15px') + ' "BIZ UDPGothic","Meiryo",sans-serif'; g.fillStyle = a === 0 ? '#ffcf5c' : '#fff'; g.fillText(names[a], x, 13); }
    else g.fillRect(x - 0.5, 9, 1, 8);
  }
  const G = goalNow(); if (G) { const d = ((Math.atan2(G[0] - P.x, -(G[2] - P.z)) * 180 / Math.PI - yawDeg) % 360 + 540) % 360 - 180, x = W / 2 + clamp(d, -78, 78) * (W / 160); g.fillStyle = '#ffd76a'; g.beginPath(); g.moveTo(x, 31); g.lineTo(x - 7, 22); g.lineTo(x + 7, 22); g.fill(); }
  const m = ST.mission; if (m) {
    const t = m.list[m.i], dx = (t.x0 + t.x1) / 2 - P.x, dz = (t.z0 + t.z1) / 2 - P.z, dy = t.y - P.y, ud = dy > 1.8 ? ' ▲上の階' : dy < -1.8 ? ' ▼下の階' : '', ms = '部屋めぐり ' + (m.i + 1) + '/' + m.list.length + '：「' + t.name + '」（' + (isOut(t) ? '屋外' : t.bld + ' ' + t.fl + '階') + '）へ　約' + Math.round(Math.hypot(dx, dz)) + 'm' + ud + '　' + fmt(ST.t - m.t0);
    if ($('mission').textContent !== ms) $('mission').textContent = ms;
  }
  g.fillStyle = '#fff'; g.fillRect(W / 2 - 1, 22, 2, 9);
}
// ---------- はじめの画面・ひと休み ----------
// ST.menu = 'top' はじめの画面（二人が校庭に立つ）・'pause' ひと休み・false 出ていない
const vis = (id, on) => $(id).classList.toggle('hidden', !on);
const btn = (id, t, s) => { const b = $(id); b.children[0].textContent = t; b.children[1].textContent = s || ''; };
function menuText() {
  const top = ST.menu !== 'pause', sv = ST.story, c = sv ? chapOf(sv.cp) : null, walk = ST.mode === 'walk', mx = ST.cleared ? 99 : sv ? sv.max || 0 : 0; ST.askN = 0;
  btn('btnStory', top ? (sv ? 'つづきから' : ST.cleared ? 'もう一度、はじめる' : 'はじめる') : 'つづける', top && c ? c.no + '　' + c.name : '');
  btn('btnNew', 'はじめから', ''); btn('btnRetry', MIS.on ? 'この任務を、やりなおす' : 'この区切りから、やりなおす', MIS.on ? '任務 ' + misNo(MIS.m) : SM.s ? chapOf(SM.s.id).no : ''); btn('btnKeiko', '機兵と、うでだめし', ST.keiko ? 'いちばん ' + ST.keiko + ' 組' : ''); btn('btnMap6', EMBED ? '第6章のマップへもどる' : 'REBELL のタイトルへ', '');
  vis('btnNew', top && !!sv); vis('btnRetry', !top && !walk && !KE.on && !!ST.story); vis('btnMap', !top); vis('btnChap', top && mx > 0); vis('btnWalk', top && !!ST.cleared); vis('btnKeiko', top && !!ST.cleared); vis('btnTop', !top); vis('btnMis', top && !!ST.cleared && MIS_L.length > 0); btn('btnTecho', '生徒手帳', '心得 ' + CLS.got.size + '　めも ' + CLS.mem.size + '　称号 ' + CLS.ttl.size); btn('btnMis', '潜入と狙撃の、任務', misSum()); vis('btnTitle', EMBED && !top);
  $('pInfo').textContent = top ? '' : walk ? '昼休みの学園' : KE.on ? '機兵と、うでだめし　' + KE.n + ' 組目' : MIS.on ? '任務 ' + misNo(MIS.m) + '　' + MIS.m.nm : SM.s ? chapOf(SM.s.id).no + '　' + chapOf(SM.s.id).name : '';
  const L = []; if (ST.rec) L.push('クリア ' + fmt(ST.rec.t) + '　評価 ' + ST.rec.r); if (visited.size || komaSeen.size) L.push('光のかけら ' + visited.size + ' / ' + ST.total, 'ひとコマ ' + komaSeen.size + ' / ' + SCENES.length + '　わすれ物 ' + omoi.size + ' / ' + OMOI.length); $('best').textContent = L.join('\n');
  const cb = $('chapB'); cb.innerHTML = ''; CHAPS.forEach((q, i) => { if (i > mx) return; const b = document.createElement('button'), a = document.createElement('small'); b.type = 'button'; b.textContent = q.name; a.textContent = q.no; b.prepend(a); b.onclick = () => { panClose('chapP'); auStart(); storyFrom(q.id); }; cb.appendChild(b); });
  vis('optWalk', !!ST.cleared);
}
// on = false で閉じる。'top' = はじめの画面、ほかは「ひと休み」
function showMenu(on) {
  if (on && on !== 'top' && ST.started && (ST.cine && !(CINE && CINE.talk) || ST.resOn)) return; const was = ST.menu; ST.menu = on ? (on === 'top' || !ST.started ? 'top' : 'pause') : false; const m = $('menu'); m.classList.toggle('hidden', !on); m.classList.toggle('top', ST.menu === 'top'); m.classList.toggle('pause', ST.menu === 'pause'); $('hud').classList.toggle('hidden', !ST.started || ST.menu === 'top'); document.body.classList.toggle('paused', ST.menu === 'pause');
  if (!on) { for (const k of ['set', 'chapP', 'techo', 'misP']) panClose(k); return; } menuText(); IN.clear(); if (document.pointerLockElement) { ST.relock = 1; document.exitPointerLock(); setTimeout(() => { ST.relock = 0; }, 200); } if (ST.menu === 'pause' && !was) sfx('tynx'); if (IN.kind !== 'touch') $('btnStory').focus({ preventScroll: true });
}
function panOpen(id) { const e = $(id); e.classList.remove('hidden'); ST.pan = id; const b = e.querySelector('.bt.pri'); if (b && IN.kind !== 'touch') b.focus({ preventScroll: true }); }
function panClose(id) { if ($(id).classList.contains('hidden')) return false; $(id).classList.add('hidden'); if (ST.pan === id) ST.pan = null; if (ST.menu && IN.kind !== 'touch') $({ set: 'btnSet', techo: 'btnTecho', misP: 'btnMis' }[id] || 'btnChap').focus({ preventScroll: true }); return true; }
// はじめの画面へ：二人を校庭に立たせて、校舎を背に、ゆっくり見せる
function toTop() {
  storyLeave(); ST.started = false; ST.mode = 'story'; document.body.classList.remove('walk', 'res'); $('res').classList.add('hidden'); ST.resOn = false; const lit = !!ST.cleared; for (let i = 0; i < 5; i++) lampState(i, lit || !!(ST.story && ST.story.lamps > i)); ST.todS = ST.cleared ? 1 : 0.7; setTod(true); RD.gray = RD.grayT = 0; titleSet(); showMenu('top');
}
const titleSq = () => { const w = innerWidth / Math.max(1, innerHeight); return w > 1.1 ? Math.max(0, Math.min(1, (1.6 - w) / 0.27)) : 0; };      // 4:3 に近い画面：蒼を少し紅へよせて、題の字がかからないようにする
function titleSet() { titleOff(); DUO.stage = 1; DUO.mode = 'follow'; stagePut(0, 44.72, null, 59.5, 172); stagePut(1, 45.58 - 0.16 * titleSq(), null, 59.72, 194); for (const h of H) { h.mood = h.i ? 'smile' : 'smile'; h.moodT = 1e9; h.lk = null; } CINE = { t: 0, T: 1e9, i: 0, on: [], title: 1, cam: titleCam }; ST.cine = 2; }
function titleCam(t) { const a = CF.calm ? 0 : Math.sin(t * 0.11) * 0.10, wide = innerWidth / Math.max(1, innerHeight), R = wide > 1.1 ? 3.1 + 0.4 * titleSq() : 4.6, off = wide > 1.1 ? -0.95 : -0.44, e = [45.6 + off + Math.sin(0.10 + a) * R, LOW + 1.02 + (wide > 1.1 ? 0 : 0.5), 59.7 + Math.cos(0.10 + a) * R], q = lookAt(e, [45.6 + off, LOW + 1.16 + (wide > 1.1 ? 0 : -0.35), 59.7]); q.fov = 0.80; return q; }
// 遊びはじめる（物語・散歩のどちらでも）
function enter(mode) { ST.mode = mode; const first = !ST.started; ST.started = true; DUO.stage = null; titleOff(); for (const h of H) { h.mood = null; h.moodT = 0; h.lk = null; } $('res').classList.add('hidden'); ST.resOn = false; document.body.classList.remove('res'); document.body.classList.toggle('walk', mode === 'walk'); ST.room = undefined; auStart(); showMenu(false); hudKeys(); lock(); return first; }
// 昼休みの学園を歩く：敵も、とばりも無い。色と、みんなの声が帰ってきた学園。ワープ・時間・天気つき
function walkBegin() {
  storyLeave(); enter('walk'); for (const h of H) h.bare = true; RD.gray = RD.grayT = 0; for (const z of RD.zones) z.g = 0; for (const L of LAMPS) { L.lit = true; L.k = 1; } plFull(); PL.wep = 1; hudObj(''); if (ST.tdW === undefined) ST.tdW = 1; setTod(true); applyEnv(); tp(SPAWN.x, SPAWN.y, SPAWN.z, SPAWN.yaw); if (typeof minnaWalk === 'function') minnaWalk(true);
  toast('昼休みの学園', 'みんなの声が、帰ってきた。のんびり歩いてみよう'); memoPut(); walkBoy();
}
function walkKey(k) {
  if (k === 'KeyR') warpTo(SPAWN.x, SPAWN.y, SPAWN.z, SPAWN.yaw, () => toast('正門に もどった'));
  else if (k === 'KeyG') { if (ST.mission) { ST.mission = null; $('mission').textContent = ''; toast('部屋めぐりを、やめた'); } else startMission(); } else if (k === 'KeyY') { ST.wi = (ST.wi + 1) % WEATHERS.length; applyEnv('天気：' + WEATHERS[ST.wi].name); } else if (k === 'KeyT') { ST.tdW = ((ST.tdW || 0) + 1) % 4; setTod(); applyEnv('時間：' + ['朝', '昼', '夕方', '夜'][ST.tdW]); }
}
// ひと休みからもどる
function resume() { auStart(); showMenu(false); if (!TALK.L) lock(); }
function menuGo(id) {
  if (id === 'btnStory') { if (ST.menu === 'pause') resume(); else if (ST.story) storyFrom(ST.story.cp, true); else storyNew(); }
  else if (id === 'btnNew') { if (!ST.askN) { ST.askN = 1; btn('btnNew', 'もう一度おすと、はじめから', 'いまの続きは消えます'); setTimeout(() => { if (ST.askN && ST.menu) menuText(); }, 4000); return; } storyNew(); }
  else if (id === 'btnRetry') { if (MIS.on) misBegin(MIS.m.id); else if (ST.story) { ST.story.mix0 = 1; storyFrom(ST.story.cp, true); } } else if (id === 'btnMap') { showMenu(false); toggleMap(true); } else if (id === 'btnChap') panOpen('chapP'); else if (id === 'btnWalk') walkBegin(); else if (id === 'btnKeiko') keikoBegin(); else if (id === 'btnSet') panOpen('set'); else if (id === 'btnTecho') { techoDraw(); panOpen('techo'); } else if (id === 'btnMis') misMenu(); else if (id === 'btnTop') toTop();
  else if (id === 'btnMap6') leave('quit'); else if (id === 'btnTitle') leave('title');
}
// ---------- 結果 ----------
function showRes(q) {
  ST.res = q; ST.resOn = true; document.body.classList.add('res'); if (document.pointerLockElement) { ST.relock = 1; document.exitPointerLock(); setTimeout(() => { ST.relock = 0; }, 200); } IN.clear(); $('resR').textContent = q.r; $('resW').textContent = q.word; const T = $('resT'); T.innerHTML = '';
  for (const [a, b, n] of q.rows) { const r = T.insertRow(); r.insertCell().textContent = a; r.insertCell().textContent = b; r.insertCell().textContent = n === undefined ? '' : '◆'.repeat(n) + '◇'.repeat(3 - n); } $('rNext').textContent = EMBED ? '第6章のマップへ' : 'REBELL のタイトルへ'; $('res').classList.remove('hidden'); if (IN.kind !== 'touch') $('rNext').focus({ preventScroll: true });
}
function uiInit() {
  for (const b of document.querySelectorAll('#mlist button')) b.onclick = () => { if (!ST.menu || ST.pan) return; auStart(); sfx('btn'); menuGo(b.id); };
  for (const b of document.querySelectorAll('[data-close]')) b.onclick = () => { sfx('btn'); panClose(b.dataset.close); };
  $('rNext').onclick = () => { if (ST.resOn) leave('clear', { data: resData() }); }; $('rWalk').onclick = () => { if (ST.resOn) walkBegin(); }; $('rMis').onclick = () => { if (ST.resOn) { toTop(); misMenu(); } }; $('rAgain').onclick = () => { if (ST.resOn) storyNew(); };
  $('finHint').onclick = () => { if (ST.cine) storySkip(); }; $('box').addEventListener('click', () => { auStart(); talkPush(); }); $('skip').onclick = () => talkSkip();
  for (const [k, key] of [['cfs', 'sp'], ['cff', 'fov'], ['cfc', 'calm'], ['cfv', 'small'], ['cfi', 'inv']]) for (const b of document.querySelectorAll('[data-' + k + ']')) b.onclick = () => { CF[key] = +b.dataset[k]; applyEnv(); }; $('cfSens').oninput = () => { CF.sens = clamp(Math.round(+$('cfSens').value), -4, 4); applyEnv(); };
  for (const b of document.querySelectorAll('[data-wi]')) b.onclick = () => { ST.wi = +b.dataset.wi; applyEnv(); }; for (const b of document.querySelectorAll('[data-td]')) b.onclick = () => { ST.tdW = +b.dataset.td; if (ST.mode === 'walk') setTod(true); applyEnv(); }; for (const b of document.querySelectorAll('[data-q]')) b.onclick = () => { RD.q = +b.dataset.q; RD.shadowDirty = true; ST.scale = 1; applyEnv(); }; for (const b of document.querySelectorAll('[data-snd]')) b.onclick = () => setSnd(b.dataset.snd === '1', true);
  // 地図：ホイールで拡大縮小、ドラッグ（指）で移動、押した場所へワープ（散歩のとき）
  const cv = $('mapcv'); $('mapClose').onclick = () => toggleMap(false); cv.style.touchAction = 'none'; cv.addEventListener('wheel', e => { e.preventDefault(); MAPV.zoom = clamp(MAPV.zoom * (e.deltaY < 0 ? 1.2 : 1 / 1.2), 1, 7); drawMap(); }, { passive: false });
  const PT = MAPV.pt = new Map(), pinch = () => { const [a, b] = [...PT.values()]; return Math.hypot(a[0] - b[0], a[1] - b[1]) || 1; }, off = e => { PT.delete(e.pointerId); MAPV.drag = null; MAPV.pin = null; };      // 2 本の指でつまむと、大きさが変わる
  cv.addEventListener('pointerdown', e => { PT.set(e.pointerId, [e.clientX, e.clientY]); if (PT.size === 2) { MAPV.pin = { d: pinch(), z: MAPV.zoom }; MAPV.drag = null; MAPV.moved = true; return; } MAPV.drag = { x: e.clientX, y: e.clientY, cx: MAPV.cx, cz: MAPV.cz }; MAPV.moved = false; }); addEventListener('pointerup', off); addEventListener('pointercancel', off);
  addEventListener('pointermove', e => { if (PT.has(e.pointerId)) PT.set(e.pointerId, [e.clientX, e.clientY]); if (MAPV.pin && PT.size === 2 && ST.map) { MAPV.zoom = clamp(MAPV.pin.z * pinch() / MAPV.pin.d, 1, 7); drawMap(); return; } const d = MAPV.drag; if (!d || !ST.map) return; const dx = e.clientX - d.x, dy = e.clientY - d.y; if (Math.abs(dx) + Math.abs(dy) > 6) MAPV.moved = true; if (MAPV.moved) { MAPV.cx = d.cx - dx / MAPV.sc; MAPV.cz = d.cz - dy / MAPV.sc; drawMap(); } });
  cv.addEventListener('click', e => {
    if (MAPV.moved || ST.mode !== 'walk') return; const b = cv.getBoundingClientRect(), x = (e.clientX - b.left - cv.clientWidth / 2) / MAPV.sc + MAPV.cx, z = (e.clientY - b.top - cv.clientHeight / 2) / MAPV.sc + MAPV.cz; let best = null, ba = 1e12;
    for (const r of ROOMS) { if (x < r.x0 || x > r.x1 || z < r.z0 || z > r.z1 || (!isOut(r) && r.fl !== ST.mapFloor)) continue; const a = (r.x1 - r.x0) * (r.z1 - r.z0); if (a < ba) { ba = a; best = r; } } if (best) warpTo(x, best.y, z, P.yaw, () => { toggleMap(false); toast('「' + best.name + '」へワープ'); });
  });
  document.addEventListener('visibilitychange', () => { if (document.hidden && ST.started && !ST.menu && !ST.map && ST.mode === 'story' && !ST.cine && !ST.resOn && !ST.panel) showMenu('pause'); });
}
function counts() { $('stN').textContent = visited.size; $('stT').textContent = ST.total; $('kmN').textContent = komaSeen.size; $('kmT').textContent = SCENES.length; $('omN').textContent = omoi.size; $('meN').textContent = CLS.mem.size; $('meT').textContent = MEMO.length; clubApply(); }

// ---------- 1 コマ ----------
// 遊びを dt 秒すすめる（描かない。ボットは、これだけを早くくり返す）
function tickGame(dt) {
  inTick(dt); if (TS.t > 0) { TS.t -= dt; if (TS.t <= 0) { TS.t = 0; TS.k = 1; } } const sd = dt * TS.k; ST.t += sd; ST.playT += dt; ST.sdt = sd;
  if (ST.cine === 2) duoStill(sd); else duoTick(sd); if (ST.mode === 'story') { if (!ST.cine || CINE) { if (ST.cine !== 2 || BOSS.end) foeTick(sd); alTick(sd); trapTick(sd); arrowTick(sd); lensTick(sd); boxTick(sd); throwTick(sd); orbTick(sd); snipeRun(sd); } bossFx(sd); bossClamp(); } else if (IN.q.atk > 0) IN.q.atk = 0;
  objTick(sd); storyTick(sd); sfTick(dt); cineTick(sd); stageTick(sd); boyTick(sd); talkTick(dt); actsTick(sd); waveTick(sd); fxTick(sd); vqTick(dt); hudTick(dt); guideTick(dt); todTick(dt); camTick(sd); ST.acc = (ST.acc || 0) + dt;
  if (ST.acc > 0.1) { ST.acc = 0; updateRoom(); if (!ST.cine) { checkKoma(); checkOmoi(); } ST.indoor = hmapAt(P.x, P.z) > P.eyeY; ST.tick10 = 1; }
  if (ST.noDraw) { mdBegin(); shutTick(sd); deskTick(sd); for (const k in VEIL) VEIL[k].a = VEIL[k].on ? 1 : 0; FX.q.length = 0; }      // 絵をかかない早回し（検査）でも、シャッターと机は進める
}
function drawGame(w, h, now, dt) {
  const sd = ST.sdt === undefined ? dt : ST.sdt, c = camNow(); RD.PL.length = 0; mdBegin(); duoPose(sd); boyDraw(sd); objDraw(sd); guideDraw(sd); mdPre(c.eye, c.yaw, c.pitch, c.fov, w / h, sd); fxLights();
  RD.hurt = Math.max(PL.hurt * 0.8, PL.hp < PL.hpM * 0.3 && ST.mode === 'story' && !PL.dead ? 0.22 + 0.1 * Math.sin(ST.t * 6) : 0); RD.hide = PL.hid ? 1 : 0; renderWorld(c.eye, c.yaw, c.pitch, c.fov, w, h, now / 1000, dt, c.roll); hudDraw(c.eye, c.yaw, c.pitch, c.fov, now / 1000); IN.dx = IN.dy = 0;
}
function glSize() {                                          // 描画解像度：画素数に上限を設け、重いときは自動で少し下げる
  const c = $('gl'), cw = c.clientWidth, ch = c.clientHeight; let pr = Math.min(window.devicePixelRatio || 1, 1.25); pr = Math.min(pr, Math.sqrt(2300000 / Math.max(1, cw * ch))) * (ST.scale || 1); const w = Math.max(2, Math.floor(cw * pr)), h = Math.max(2, Math.floor(ch * pr)); if (c.width !== w || c.height !== h) { c.width = w; c.height = h; } return [w, h];
}
function frame(now) {
  requestAnimationFrame(frame); if (ST.hold) return; const dt = Math.min(0.05, (now - (ST.last || now)) / 1000); ST.last = now; const [w, h] = glSize(); ST.fps += (1 / Math.max(dt, 0.001) - ST.fps) * 0.05; ST.bootT = ST.bootT || now; ST.acc2 = (ST.acc2 || 0) + dt; const beat = ST.acc2 > 0.1; if (beat) ST.acc2 = 0; RD.gray = (RD.gray || 0) + ((RD.grayT || 0) - (RD.gray || 0)) * Math.min(1, dt * 1.6);
  // コマ落ちは酔いのもとになるので、重い状態が続いたら、画質 → 解像度の順に下げる
  ST.slow = (ST.started ? !ST.menu && !ST.map : true) && now - ST.bootT > 6000 && document.hasFocus() && ST.fps < 36 ? (ST.slow || 0) + dt : 0;
  if (ST.slow > 2.5) { ST.slow = 0; if (RD.q === 2) { RD.q = 1; RD.shadowDirty = true; applyEnv(); toast('重いので、画質を「標準」にしました', '「操作と設定」で、いつでも変えられます'); } else if ((ST.scale || 1) > 0.7) ST.scale = (ST.scale || 1) - 0.15; else if (RD.q === 1) { RD.q = 0; applyEnv(); toast('重いので、画質を「軽量」にしました', '「操作と設定」で、いつでも変えられます'); } }
  if (!ST.started) {                                         // はじめの画面
    inTick(0); if (CINE) CINE.t += dt; ST.t += dt; ST.sdt = dt; ST.cine = 0; DUO.stage = null; duoStill(dt); DUO.stage = 1; ST.cine = 2; actsTick(dt); fxTick(dt); camTick(dt); waveTick(dt); drawGame(w, h, now, dt); if (beat) auTick(false, null); return;
  }
  if (!ST.menu && !ST.map && !ST.warping && !ST.panel && !ST.resOn) {
    tickGame(dt); drawCompass(); ST.play = (ST.play || 0) + Math.min(1, (now - (ST.lastP || now)) / 1000); ST.lastP = now;
    if (ST.play - (ST.restT || 0) >= 1800 && FG.war === 0 && !ST.cine) { ST.restT = ST.play; toast('遊びはじめて ' + Math.round(ST.play / 60) + ' 分。少し休みませんか', '遠くを見て、目を休めましょう。気分が悪いときは、すぐにやめてください', 6); }
  } else { ST.lastP = 0; ST.sdt = 0; inTick(dt); IN.dx = IN.dy = 0; if (ST.panel && ST.panel.tick) ST.panel.tick(dt); if (ST.resOn) { ST.sdt = dt; ST.t += dt; if (CINE) CINE.t += dt; duoStill(dt); stageTick(dt); boyTick(dt); actsTick(dt); fxTick(dt); camTick(dt); } }
  if (beat) { const r = ST.room; auTick(!!ST.indoor, !r || isOut(r) ? null : /プール/.test(r.name) ? 'pool' : !r.pass && (r.x1 - r.x0) * (r.z1 - r.z0) < 300 ? 'room' : null); if (ST.map) drawMap(); else if (!ST.menu) { const m = $('mini'); drawPlan(m.getContext('2d'), m.width, m.height, P.x, P.z, 1.7, 0, false); } $('fps').textContent = Math.round(ST.fps) + ' fps'; } else if (AL.on && ST.mode === 'story' && !ST.menu && !ST.map && (ST.rf = (ST.rf || 0) + 1) % 3 === 0) alMini($('mini'));
  drawGame(w, h, now, dt); phGrab();
}
// 読みこみの帯。すこしずつ進めて、そのたびに画面へ出す
const ldStep = (k, s) => { $('ldB').style.transform = 'scaleX(' + k.toFixed(3) + ')'; if (s) $('ldT').textContent = s; return new Promise(r => setTimeout(r, 16)); };
function ldFail(s) { $('loading').classList.remove('hidden'); $('loading').classList.add('bad'); $('ldT').textContent = s; }
async function boot() {
  try {
    if (!initGL($('gl'))) { ldFail('このブラウザーでは、3D の画面を表示できません。新しい Edge・Chrome・Safari などで遊んでください。'); return; }
    if (!window.DecompressionStream) { ldFail('ブラウザーが古いため、二人のモデルを開けません。新しいブラウザーで遊んでください。'); return; }
    await ldStep(0.06, '校舎を、思い出しています'); buildWorld(); await ldStep(0.42); ST.tris = uploadWorld(); await ldStep(0.52); navInit(); await ldStep(0.58, 'お昼の光を、入れています'); mdInit(); fxInit(); RD.style = 1; ST.total = new Set(ROOMS.filter(r => !r.pass).map(rkey)).size; loadSave();
    for (const k of [...visited]) if (!ROOMS.some(r => !r.pass && rkey(r) === k)) visited.delete(k); for (const k of [...komaSeen]) if (!SCENES.some(s => s.id === k)) komaSeen.delete(k); for (const k of [...omoi]) if (!OMOI.some(o => o.id === k)) omoi.delete(k);
    lampSetup(); hideSetup(); storyInit(); counts(); ST.nameK = 1; ST.todS = 0.7; ST.todT = ST.tod = 0.7; await ldStep(0.70, '紅と蒼が、くつひもを結んでいます');
    await hrLoad(); for (const h of H) { h.g = HR.g[h.id]; h.g.h = h; h.g.fix = hrFix; } await ldStep(0.94, 'もうすぐ、お昼休みです');
    initInput(); uiInit(); phLoad(); techoInit(); hudInit(); applyEnv(); if (TAG.includes('touch') || (!EMBED && matchMedia('(pointer: coarse)').matches && navigator.maxTouchPoints > 0)) inKind('touch'); if (EMBED) document.body.classList.add('emb'); if (TAG.includes('dbg')) document.body.classList.add('dbg');
    toTop(); if (EMBED) auStart(); await ldStep(1); requestAnimationFrame(frame); setTimeout(() => $('loading').classList.add('hidden'), 120);
    window.GAME = { get P() { return P; }, get PL() { return PL; }, get ACT() { return ACT; }, H, DUO, SH, CAM, HR, ST, ROOMS, RD, ENVC, AU, MAT, SCENES, CF, TALK, SM, tp, warpTo, toggleMap, applyEnv, start: () => walkBegin(), collide: () => { collide(P, CO); return CO; }, showKoma, checkKoma, setTod, post, leave, toTop, showMenu };
  } catch (e) { ldFail('エラー: ' + e.message); console.error(e); window.GAME_ERROR = String(e && e.stack || e); }
}
$('gl').addEventListener('webglcontextlost', e => { e.preventDefault(); ST.hold = true; ldFail('表示が止まりました。もう一度、開いてください。区切りの記録は、残っています。'); });
addEventListener('load', () => setTimeout(boot, 30));

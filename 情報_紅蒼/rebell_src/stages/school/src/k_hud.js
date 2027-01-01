'use strict';
// ============================================================
//  k_hud.js : 画面の表示（二人の力・気づきの輪・敵の体力・打たれる合図・目的のしるし・案内・大きな字）
//    毎コマの細かい絵は 2D の板 #ov に描く。文字の多い所は HTML
//    hudObj(目的, そえ書き) / hudTip(題, 文) / tipOnce(id, 題, 文) / hudShout(字, 0..3) / hudBig(小, 大, そえ書き) / hudCut() 二人のカットイン
// ============================================================
const HU = { tips: new Set(), tipQ: [], tipT: 0, v: {}, hm: 0, hmC: 0, g: null, W: 0, H: 0, box: null, ck: 0, k: null };
const setT = (id, s) => { if (HU.v[id] !== s) { HU.v[id] = s; $(id).textContent = s; } };                    // 変わったときだけ書きかえる
const setC = (el, c, on) => { const k = el + '.' + c; on = !!on; if (HU.v[k] !== on) { HU.v[k] = on; const e = document.querySelector(el); if (e) e.classList.toggle(c, on); } };
const setQ = (el, s) => { const k = 'q:' + el; if (HU.v[k] !== s) { HU.v[k] = s; const e = document.querySelector(el); if (e) e.textContent = s; } };
const setS = (el, p, v) => { const k = el + ':' + p; if (HU.v[k] !== v) { HU.v[k] = v; const e = document.querySelector(el); if (e) e.style[p] = v; } };
function hudShout(s, lv) { if (HU.mute) return; const b = $('shout'); if (lv === 0 && b.querySelector('.l1,.l2,.l3')) return; for (const e of [...b.children]) if (lv === 0 ? e.className === 'l0' : lv !== 3 || e.className === 'l3') e.remove(); const d = document.createElement('div'); d.className = 'l' + lv; d.textContent = s; if (lv === 0) { HU.sd = -(HU.sd || 1); d.style.left = (HU.sd * (9 + Math.random() * 6)).toFixed(1) + 'vw'; d.style.top = (rr1(6)).toFixed(1) + 'vh'; } b.appendChild(d); setTimeout(() => d.remove(), lv === 3 ? 2700 : lv === 0 ? 700 : 1250); }
function hudBig(a, b, c, up) { const e = $('big'); e.classList.toggle('up', up === true || up === 1); e.classList.toggle('lo', up === 2); e.innerHTML = '<small></small><b></b><span></span>'; e.children[0].textContent = a; e.children[1].textContent = b; e.children[2].textContent = c || ''; e.classList.remove('on'); void e.offsetWidth; e.classList.add('on'); HU.bigT = 4.2; $('area').classList.remove('on'); }
function hudObj(t, sub) { const e = $('obj'); if (!t) { e.classList.remove('on'); HU.obj = ''; return; } if (HU.obj === t + '|' + (sub || '')) return; const nw = !HU.obj || HU.obj.split('|')[0] !== t; HU.obj = t + '|' + (sub || ''); e.children[1].textContent = t; HU.sub = sub || ''; e.children[2].textContent = kfill(HU.sub); e.classList.add('on'); if (nw) { e.classList.remove('new'); void e.offsetWidth; e.classList.add('new'); sfx('obj'); } }
// 案内の札（1 枚ずつ、順に出す）。文の中の {atk} などは、いまの操作の名前になる
function hudTip(title, text, T) { HU.tipQ.push({ title, text, T: T || 7.5 }); }
const TIP_NOW = new Set(['nap', 'wall', 'box', 'lens', 'kan', 'al3', 'hide']);        // いま要る案内：順番待ちにならばせず、すぐ出す
function tipOnce(id, title, text, key) { if (HU.tips.has(id) || ST.mode !== 'story') return; HU.tips.add(id); if (TIP_NOW.has(id) && HU.tipT > 0.4) { HU.tipT = 0.35; HU.tipQ.unshift({ title, text: key ? '{' + key + '}　' + text : text, T: 7.5 }); return; } hudTip(title, key ? '{' + key + '}　' + text : text); }
function tipClear() { HU.tipQ.length = 0; HU.tipT = Math.min(HU.tipT, 0.01); }
function komaTick(dt) {                                      // 見せ場・会話が始まったら引っこめる。見せてすぐだったときは、終わってから、もう一度
  if (ST.cine || ST.panel) { if (HU.kT > 0) { $('koma').classList.remove('on'); HU.kR = HU.kT > 3.2 ? HU.kS : null; HU.kT = 0; } HU.kW = 0.8; return; }
  if (HU.kR) { if ((HU.kW -= dt) <= 0) { const s = HU.kR; HU.kR = null; if (ST.mode === 'story' || ST.mode === 'walk') showKoma(s); } return; }
  if (HU.kT > 0 && (HU.kT -= dt) <= 0) $('koma').classList.remove('on'); if (HU.kN && HU.kT <= 0) { const q = HU.kN; HU.kN = null; toast(q[0], q[1], 4); }
}
function tipTick(dt) {
  komaTick(dt);
  setC('body', 'tipOn', $('tips').classList.contains('on')); setC('body', 'komaOn', $('koma').classList.contains('on'));
  const kOn = $('koma').classList.contains('on'); if (HU.tipT > 0.02 && kOn !== !!HU.tipH) { HU.tipH = kOn; $('tips').classList.toggle('on', !kOn); } if (kOn) return;      // 「ひとコマ」の札が出ているあいだは、案内の札は待つ
  if (HU.bigT > 3.9 && HU.tipT > 0.3 && HU.tipN && (IN.kind === 'touch' ? innerWidth > innerHeight : innerWidth < 1280)) { if (HU.tipT > 2.5) HU.tipQ.unshift(Object.assign({}, HU.tipN, { T: HU.tipT })); HU.tipT = 0.01; }      // せまい画面では、章の題に場所をゆずる（残りが長ければ、あとでもう一度）
  if (HU.tipT > 0) { HU.tipT -= dt; if (HU.tipT <= 0) { $('tips').classList.remove('on'); HU.tipG = 0.5; HU.tipN = null; } return; } if (HU.tipG > 0) { HU.tipG -= dt; return; } if (!HU.tipQ.length || ST.cine || (IN.kind === 'touch' || innerWidth < 1280) && HU.bigT > 0.7) return; const q = HU.tipQ.shift(); HU.tipN = q; HU.tipH = false; HU.tipT = q.T; tipText(); $('tips').classList.add('on'); sfx('tip');
}
const keyHtml = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/\{(\w+)\}/g, (_, n) => KEYN[n] ? '<kbd>' + kn(n) + '</kbd>' : _);
function tipText() { const q = HU.tipN; if (q) $('tips').innerHTML = '<b>' + keyHtml(q.title) + '</b>' + keyHtml(q.text); }
function hudPulse() { setC('#sIssen', 'ful', true); }
// 顔の絵：ふだん・たたかい・つらいとき
const HUF = [[['K', 'smile'], ['K', 'serious'], ['K', 'damage']], [['A', 'normal'], ['A', 'cool'], ['A', 'damage']]], HUC = [['K', 'resolve'], ['A', 'awaken']];
const imgSet = (im, w, f) => { const u = faceOf(w, f); if (im.dataset.k !== w + f) { im.dataset.k = w + f; im.src = u; } };
function hudCut() { const e = $('cut'); if (CF.calm) return; e.querySelectorAll('img').forEach((im, i) => imgSet(im, HUC[i][0], HUC[i][1])); e.classList.remove('on'); void e.offsetWidth; e.classList.add('on'); clearTimeout(HU.cutT); HU.cutT = setTimeout(() => e.classList.remove('on'), 640); }
function hudSwap() { HU.v.prompt = null; }
// 操作の一覧（H で出し入れ・設定の表）と、案内の字の作り直し
const OPS = [['move', '歩く'], ['run', '走る'], ['look', '見まわす'], ['atk', '打つ・弓を引く'], ['guard', '受ける・はじき返す'], ['lens', '弓を持って：望遠レンズをのぞく'], ['hold', 'のぞいて：息を止める'], ['zoom', 'のぞいて：倍率'], ['jump', '跳ぶ／敵の前では、かわす'], ['swap', '紅と蒼が、入れかわる'], ['issen', '紅蒼交錯（気合いっぱいで）'], ['crouch', 'しゃがむ'], ['act', '調べる・隠れる・手をかす'], ['wnext', '大鎌／刀と、弓を持ちかえる'], ['am', '矢の種類をかえる'], ['box', '段ボール箱を、かぶる・ぬぐ'], ['codec', '四角と、通信する'], ['smoke', 'けむり玉'], ['flask', '光るフラスコ'], ['map', '地図'], ['menu', 'ひと休み']];
function hudKeys() {
  const walk = ST.mode === 'walk', L = OPS.filter(([k]) => walk ? ['move', 'run', 'look', 'jump', 'swap', 'act', 'map', 'menu'].includes(k) : !(['look', 'smoke', 'flask', 'wnext', 'hold', 'zoom'].includes(k) || k === 'box' && !SH.dan || (k === 'lens' || k === 'am') && !SH.lens)), kb = IN.kind === 'kb';
  $('finHint').textContent = IN.kind === 'touch' ? '画面を長くおして、とばす' : (IN.kind === 'pad' ? 'A' : 'Enter') + ' でとばす'; $('mapClose').textContent = kb ? '地図をとじる（M）' : '地図をとじる'; $('skip').firstChild.textContent = '会話をとばす' + (IN.kind === 'touch' ? '' : IN.kind === 'pad' ? '（B 長おし）' : '（Enter 長おし）');
  $('keys').innerHTML = L.map(([k, t]) => '<kbd>' + kn(k) + '</kbd> ' + t).join('<br>'); tipText(); if (HU.sub) $('obj').children[2].textContent = kfill(HU.sub); HU.v.prompt = null; ['w1', 'w2', 'smoke', 'flask'].forEach((n, i) => { $('s' + (i + 1)).firstChild.textContent = IN.kind === 'pad' ? ['↑', '↑', '←', '→'][i] : i + 1; }); $('sIssen').firstChild.textContent = kn('issen').replace('紅蒼交錯', '★'); $('sw').innerHTML = '<kbd>' + kn('swap') + '</kbd>入れかわる';
  const T = $('ops'); while (T.rows.length > 1) T.deleteRow(1); for (const [k, t] of OPS) { const r = T.insertRow(); for (const s of [t, KEYN[k][0], KEYN[k][1], KEYN[k][2]]) r.insertCell().textContent = s; }
}

// 指の画面：左上の「もくてき」から下へ、放送・お知らせ・案内の札を、重ならないように積む（横長では、放送だけは右上。場所は page.html）
function hudStack() {
  if (IN.kind !== 'touch') { if (HU.stk) { HU.stk = 0; for (const k of ['pa', 'toast', 'koma', 'tips', 'area', 'big', 'shout']) setS('#' + k, 'top', ''); } return; } HU.stk = 1;
  const on = k => $(k).classList.contains('on'), o = $('obj'), tall = innerWidth < innerHeight, h = innerHeight; let y = o.offsetTop + (on('obj') ? o.offsetHeight + 6 : 0); const put = k => { setS('#' + k, 'top', y + 'px'); y += $(k).offsetHeight + 6; };
  if (tall && document.body.classList.contains('al')) { const a = $('al'); y = Math.max(y, a.offsetTop + a.offsetHeight + 8); } HU.bossY = y + 8; if (tall && HU.v['body.boss']) y += 42; if (!tall) setS('#pa', 'top', ''); else if (on('pa')) put('pa'); if (on('toast')) put('toast'); if (on('koma')) put('koma'); else if (on('tips')) put('tips');
  const b = $('big').classList; setS('#big', 'top', b.contains('lo') ? '' : b.contains('up') && ST.cine && !on('pa') ? '13vh' : Math.round(Math.max(h * (tall ? 0.33 : 0.38), ST.cine ? 0 : y + 4)) + 'px'); setS('#area', 'top', tall ? Math.round(Math.max(h * 0.3, y + 4)) + 'px' : ''); setS('#shout', 'top', tall ? Math.round(Math.max(h * 0.32, y + 32)) + 'px' : '');
}

// ---------- 1 コマ：文字と、体力の帯 ----------
function hudTick(dt) {
  if (HU.bigT) HU.bigT = Math.max(0, HU.bigT - dt);
  if (FG.war > 0 && !CINE && $('big').classList.contains('on')) { const a = $('big').getAnimations()[0]; if (a && a.currentTime > 900 && a.currentTime < 3500) { a.currentTime = 3500; HU.bigT = 0.9; } }
  if (FG.war > 0 && $('area').classList.contains('on')) { const a = $('area').getAnimations()[0]; if (a && a.currentTime > 500 && a.currentTime < 3020) a.currentTime = 3020; }      // 章の題字は、戦いが始まったら早めに引っこめる（敵がかくれないように）
  const s = PL, story = ST.mode === 'story', fight = story && s.hasS; tipTick(dt); alHud(); setC('body', 'scope', story && (!!s.scope || !!LENS.fly)); HU.hm = Math.max(0, HU.hm - dt * 3.4); setC('body', 'walk', !story); setC('body', 'la', ACT === 1); setC('body', 'boss', story && BOSS.f && BOSS.ring > 0.4);
  for (const h of H) {
    const q = '#hr' + h.i, a = h.PL, k = 'scaleX(' + clamp(a.hp / a.hpM, 0, 1).toFixed(3) + ')', low = a.hp < a.hpM * 0.3; setS(q + ' .bar i', 'transform', k); setS(q + ' .bar u', 'transform', k); setQ(q + ' .hp', String(Math.max(0, Math.ceil(a.hp)))); setC(q, 'sub', h.i !== ACT); setC(q, 'low', low && !a.dead); setC(q, 'dn', a.dead);
    const n = a.dead || a.hurt > 0.35 || low ? 2 : FG.war > 0 ? 1 : 0; if (HU.v['f' + h.i] !== n) { HU.v['f' + h.i] = n; imgSet(document.querySelector(q + ' img'), HUF[h.i][n][0], HUF[h.i][n][1]); }
  }
  setC('#vital .kw', 'hidden', !story); setC('#wep', 'hidden', !story); setC('#vital', 'ful', s.ki >= 100); setC('#sIssen', 'ful', s.ki >= 100); setC('#sw', 'hidden', DUO.mode === 'off' || H[ACT ^ 1].PL.dead); setS('#vital .ki i', 'transform', 'scaleX(' + (s.ki / 100).toFixed(3) + ')');
  if (story) { setQ('#s1 span', ACT ? '日本刀' : '大鎌'); setC('#s1', 'no', !s.hasB); setC('#s2', 'no', !s.hasB); setC('#s3', 'no', !s.smoke); setC('#s4', 'no', !s.flask); setC('#s1', 'sel', s.wep === 1); setC('#s2', 'sel', s.wep === 2); setQ('#s2 span', SH.am ? AM_N[SH.am] : '光の弓'); setQ('#s2 b', String(amN())); setQ('#s3 b', String(s.smoke)); setQ('#s4 b', String(s.flask)); }
  setC('body', 'war', story && FG.war > 0 && !ST.cine); HU.lt = (HU.lt || 0) + dt; setC('#loc', 'quiet', story && HU.lt > 5); if (IN.kind !== 'touch') setS('#obj', 'top', (story && HU.lt > 5.5 ? 12 : $('loc').offsetTop + $('loc').offsetHeight + 8) + 'px'); else setS('#obj', 'top', ''); hudStack();
  // 近くの物の案内
  let p = '', pw = -1; if (!ST.cine && !s.dead && !DUO.link) { if (s.scope || LENS.fly) p = ''; else if (s.hid) p = '{act}出る' + (s.moku > 0.6 ? '' : '　{crouch}おしつづけて、黙想'); else if (s.act) { const A = s.act; pw = A.who === undefined ? -1 : A.who; p = '{act}' + (typeof A.label === 'function' ? A.label(A) : A.label) + (pw >= 0 && pw !== ACT ? '（' + H[pw].nm + 'にまかせる）' : ''); } else if (s.ipF) p = '{atk}うしろから、一撃'; }
  if (HU.v.prompt !== p) { HU.v.prompt = p; const e = $('prompt'); if (p) e.innerHTML = keyHtml(p); e.className = (p ? 'on' : '') + (pw === 0 ? ' ck' : pw === 1 ? ' ca' : ''); }
  if (IN.kind === 'touch') { setC('#tAct', 'lit', s.act || s.hid); setC('#tIssen', 'hid', !fight); setC('#tIssen', 'lit', s.ki >= 100); setC('#tSmoke', 'hid', !story || !s.smoke); setC('#tFlask', 'hid', !story || !s.flask); setC('#tWep', 'hid', !story || !s.hasB); setC('.tb[data-t=atk]', 'hid', !fight); setC('.tb[data-t=guard]', 'hid', !fight); const ln = s.wep === 2 && SH.lens; setQ('.tb[data-t=guard]', ln ? (IN.lz ? 'もどす' : 'のぞく') : '受ける'); setC('.tb[data-t=guard]', 'lit', ln && IN.lz); setC('#tBox', 'hid', !story || !SH.dan); setC('#tBox', 'lit', !!s.box); setC('#tCodec', 'hid', !story || KE.on || !!s.scope); if (HU.v.tz !== !!s.scope) { HU.v.tz = !!s.scope; $('tSmoke').textContent = s.scope ? '倍率' : 'けむり'; $('tWep').innerHTML = s.scope ? '矢を<br>かえる' : '持ち<br>かえ'; } if (s.scope) setC('#tSmoke', 'hid', false); setC('.tb[data-t=swap]', 'hid', DUO.mode === 'off'); }
  setC('#slats', 'on', s.hid); const bd = story && bothDown(); if (bd && !HU.v.bd) { $('down').children[0].textContent = '時が、巻きもどる'; $('down').children[1].textContent = ST.downT || 'すぐ前の区切りから、もう一度'; } HU.v.bd = bd; setC('#down', 'on', bd && Math.min(H[0].PL.deadT, H[1].on ? H[1].PL.deadT : 9) > 0.6); if (story) for (let i = 0; i < 5; i++) { const on = !!(LAMPS[i] && LAMPS[i].lit); if (HU.v['lp' + i] !== on) { HU.v['lp' + i] = on; $('lamps').children[i].classList.toggle('on', on); } }
}

// ---------- 毎コマの絵 ----------
function hudInit() { HU.g = $('ov').getContext('2d'); hudKeys(); }
function ovSize() { const c = $('ov'), W = c.clientWidth, H = c.clientHeight; if (c.width !== W || c.height !== H) { c.width = W; c.height = H; } HU.W = W; HU.H = H; const r = $('gl').getBoundingClientRect(); HU.box = [r.left, r.top, r.width, r.height]; }
// 3D の点 → 画面 [x, y, 奥行き]（うしろなら奥行きが負）
function ovAt(C, x, y, z) { const dx = x - C.eye[0], dy = y - C.eye[1], dz = z - C.eye[2], b = C.b, u = dx * b.r[0] + dy * b.r[1] + dz * b.r[2], v = dx * b.u[0] + dy * b.u[1] + dz * b.u[2], d = dx * b.f[0] + dy * b.f[1] + dz * b.f[2], B = HU.box, k = 1 / (C.th * Math.max(0.05, Math.abs(d))); return [B[0] + B[2] * (0.5 + 0.5 * u * k / C.asp), B[1] + B[3] * (0.5 - 0.5 * v * k), d]; }
const F_BRS = '"BIZ UDPGothic","Hiragino Sans","Hiragino Kaku Gothic ProN","Yu Gothic UI","Meiryo",sans-serif', F_MIN = F_BRS, CKA = ['#ff7d9c', '#7cc6ff'];
function ovText(g, s, x, y, px, c, f, w) { g.font = (w || 700) + ' ' + px.toFixed(1) + 'px ' + (f || F_MIN); g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = Math.max(2, px * 0.16); g.strokeStyle = 'rgba(10,18,44,.86)'; g.strokeText(s, x, y); g.fillStyle = c; g.fillText(s, x, y); }
function hudDraw(eye, yaw, pitch, fov, now) {
  const g = HU.g; if (!g) return; ovSize(); g.clearRect(0, 0, HU.W, HU.H); if (HU.off || ST.menu || !ST.started || ST.cine === 2 || ST.resOn) return;
  const B = HU.box, C = { eye, b: camBasis(yaw, pitch), th: Math.tan(fov / 2), asp: B[2] / B[3] }, cx = B[0] + B[2] / 2, cy = B[1] + B[3] / 2, u = Math.min(B[3], B[2] * 0.75) / 720, s = PL, hq = ovAt(C, P.x, P.y + 1.0, P.z), hx = hq[2] > 0.3 ? hq[0] : cx, hy = hq[2] > 0.3 ? hq[1] : cy; HU.C = C;
  if (ST.mode === 'story') {
    HU.hx = hx; HU.hy = hy; const sc = s.scope || LENS.fly; if (!LENS.fly) { hudFoes(g, C, cx, cy, u, now); lensTags(g, C, u); alMarks(g, C, cx, cy, u); bodyMarks(g, C, u); sayMarks(g, C, u); } if (!sc) { hudMate(g, C, cx, cy, u); snipeHud(g, C, cx, cy, u, now); } if (s.hurt > 0.04 && !s.dead) { const a = s.hurtA - yaw - Math.PI / 2; g.strokeStyle = 'rgba(255,70,50,' + (s.hurt * 0.9).toFixed(2) + ')'; g.lineWidth = 9 * u; g.beginPath(); g.ellipse(hx, hy, 150 * u, 120 * u, 0, a - 0.42, a + 0.42); g.stroke(); }
    if (BOSS.f && BOSS.ring > 0.4) hudBoss(g, u);
  }
  if (!LENS.fly && !s.scope) hudGoal(g, C, cx, cy, u, now); if (ST.mode === 'story' && !ST.cine && !s.dead && (s.scope || LENS.fly)) { lensHud(g, cx, cy, u, now); if (s.scope && !LENS.fly && LENS.k >= 1 && HU.lx && DUO.mode === 'post' && !snipers().length) { const b = HU.box; HU.box = HU.lx; hudMate(g, C, cx, cy, u); HU.box = b; } snipeHud(g, C, cx, cy, u, now); return; } if (s.hid || s.dead || ST.cine) return;
  // 照準
  if (s.wep === 2 && ST.mode === 'story') { const k = s.bow, R = (30 - 21 * k) * u; g.strokeStyle = k >= 1 ? 'rgba(255,226,130,.98)' : 'rgba(255,248,226,.85)'; g.lineWidth = 2; if (k > 0) { g.beginPath(); g.arc(cx, cy, R, 0, 6.3); g.stroke(); } for (let i = 0; i < 4; i++) { const a = i * 1.5708, x = Math.cos(a), y = Math.sin(a); g.beginPath(); g.moveTo(cx + x * (R + 2), cy + y * (R + 2)); g.lineTo(cx + x * (R + 9 * u), cy + y * (R + 9 * u)); g.stroke(); } }
  if (s.wep === 2 && ST.mode === 'story') { g.fillStyle = 'rgba(255,248,226,.95)'; g.strokeStyle = 'rgba(10,18,44,.6)'; g.lineWidth = 1; g.beginPath(); g.arc(cx, cy, 2.4 * Math.max(1, u), 0, 6.3); g.fill(); g.stroke(); }
  if (HU.hm > 0 && s.wep === 2) { g.strokeStyle = HU.hmC ? 'rgba(255,214,90,' + HU.hm.toFixed(2) + ')' : 'rgba(255,255,255,' + HU.hm.toFixed(2) + ')'; g.lineWidth = 2.5; for (let i = 0; i < 4; i++) { const a = 0.7854 + i * 1.5708, r = (9 + 8 * (1 - HU.hm)) * u, x = Math.cos(a), y = Math.sin(a); g.beginPath(); g.moveTo(cx + x * r, cy + y * r); g.lineTo(cx + x * (r + 9 * u), cy + y * (r + 9 * u)); g.stroke(); } }
  if (s.wep === 1 && (s.rdy || s.chg > 0.05)) { const R = 46 * u, k = s.rdy ? 1 : clamp(s.chg / 0.40, 0, 1); g.lineWidth = 5 * u; g.strokeStyle = 'rgba(10,18,44,.5)'; g.beginPath(); g.arc(hx, hy, R, 0, 6.3); g.stroke(); g.strokeStyle = s.rdy ? '#fff' : CKA[ACT]; g.beginPath(); g.arc(hx, hy, R, -1.571, -1.571 + 6.283 * k); g.stroke(); }
}
// 画面の外にある物を、ふちに寄せる → [x, y, 向き（中にあれば false）]
function ovEdge(q, cx, cy, m, war) { const B = HU.box; let px = q[0], py = q[1], out = false; if (q[2] < 0.2 || px < B[0] + m || px > B[0] + B[2] - m || py < B[1] + m * 2 || py > B[1] + B[3] - m * 2) { let ax = q[0] - cx, ay = q[1] - cy; if (q[2] < 0) { ax = -ax; ay = -ay; } if (q[2] < 0 && Math.abs(ay) < Math.abs(ax) * 0.4) ay = Math.abs(ax) * 0.4; const k = Math.min((B[2] / 2 - m) / Math.max(1, Math.abs(ax)), (B[3] / 2 - m * 2.4) / Math.max(1, Math.abs(ay))); px = cx + ax * k; py = cy + ay * k; out = Math.atan2(ay, ax); } return [px, py, out]; }
// 相棒：はなれているとき・たおれているときだけ、名前としるしを出す
// 左下の体力の欄に、しるしが かぶらないように
function ovClear(r, u) { const B = HU.box, y = B[1] + B[3] - 232 * u; if (!PL.scope && r[0] < B[0] + 420 * u && r[1] > y) { r[1] = y; if (r[2] === false) r[2] = Math.PI / 2; } return r; }
function hudMate(g, C, cx, cy, u) {
  const m = mateH(), dn = m.PL.dead; if (!m.on || DUO.mode === 'off' || m.hidden || DUO.link || PL.dead) return; const d = Math.hypot(m.P.x - P.x, m.P.z - P.z), dy = m.P.y - P.y; if (!dn && d < 8 && Math.abs(dy) < 2) return; const q = ovAt(C, m.P.x, m.P.y + (dn ? 0.95 : 1.85), m.P.z), [x, y, o] = ovClear(ovEdge(q, cx, cy, 58 * u), u), c = CKA[m.i], r = 17 * u + 3;
  g.fillStyle = 'rgba(10,18,44,.8)'; g.beginPath(); g.arc(x, y, r + 3, 0, 6.3); g.fill(); if (o !== false) { g.save(); g.translate(x, y); g.rotate(o); g.fillStyle = c; g.beginPath(); g.moveTo(r * 1.8, 0); g.lineTo(r * 1.15, -r * 0.55); g.lineTo(r * 1.15, r * 0.55); g.fill(); g.restore(); }
  g.lineWidth = 3.5; g.strokeStyle = dn ? 'rgba(255,255,255,.25)' : c; g.beginPath(); g.arc(x, y, r, 0, 6.3); g.stroke(); if (dn) { g.strokeStyle = c; g.beginPath(); g.arc(x, y, r, -1.571, -1.571 + 6.283 * clamp(m.PL.deadT / (FG.war > 0 ? 11 : 3), 0, 1)); g.stroke(); } g.fillStyle = '#fff'; g.font = '700 ' + (17 * u + 3).toFixed(0) + 'px ' + F_BRS; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(m.nm, x, y + 1);
  ovText(g, dn ? (d < 2.4 ? kn('act') + ' 手をかす' : '助けに行く') : Math.round(d) + 'm' + (dy > 2 ? ' ▲' : dy < -2 ? ' ▼' : ''), x, y + r + 14 * u, 12 * u + 2, '#fff');
}
function hudFoes(g, C, cx, cy, u, now) {
  // 見えているか（1 コマに 2 人ずつ調べる）
  const n = FOES.length; for (let i = 0; i < Math.min(2, n); i++) { const f = FOES[HU.ck++ % n]; const e = PL.scope ? CAM.eye : [P.x, P.eyeY, P.z]; f.on = f.d < (PL.scope ? 150 : 45) && foeAlive(f) && seeLine(e[0], e[1], e[2], f.x, f.k === 'l' ? f.y : foeUp(f, 0.8), f.z); }
  const NM = [];                                             // この 1 コマで書いた名札（かさなったら、上へずらす）
  for (const f of FOES) {
    if (!foeAlive(f) || foeOut(f) || f.k === 'b' || f.d > (PL.scope ? 150 : 45)) continue; const top = f.K.fly ? f.y + 0.5 : f.y + f.K.ht + 0.10, q = ovAt(C, f.x, top, f.z), front = q[2] > 0.3, near = clamp(9 / Math.max(3, f.d), 0.45, 1.25), sz = 30 * u * near + 6, off = q[2] <= 0.3 || q[0] < HU.box[0] || q[0] > HU.box[0] + HU.box[2], war = f.st === 'fight' || f.st === 'call';
    if (!war && f.see > 0.10 && !PL.hid && !PL.scope) {                   // 気づきかけている：まんなかの輪の、その方角に弧
      const a = angTo2(P, f) - P.yaw - Math.PI / 2, k = clamp(f.see, 0, 1), R = 96 * u, w = 0.30; g.lineWidth = 7 * u; g.strokeStyle = 'rgba(10,18,44,.6)'; g.beginPath(); g.arc(HU.hx, HU.hy, R, a - w, a + w); g.stroke(); g.strokeStyle = k > 0.66 ? '#ff8a4a' : '#ffd25a'; g.beginPath(); g.arc(HU.hx, HU.hy, R, a - w * k, a + w * k); g.stroke();
    }
    if (front && !off && (f.on || f.mk > 0)) {
      if (f.mk > 0) ovText(g, '！', q[0], q[1] - sz * 0.6 - (war && f.k !== 'h' ? 24 * u : 0), sz * (1.2 + 0.6 * hsSm(1.0, 1.3, f.mk)), '#ff5a4a', F_BRS, 700); else if (!war && (f.mk === -1 || f.see > 0.25)) { ovText(g, '？', q[0], q[1] - sz * 0.6, sz, '#ffd25a', F_BRS, 700); }
      if (war && (f.hp < f.hpM || f.k !== 'h')) { const w = (f.mach ? 92 : f.k === 'c' ? 74 : 50) * u * near, h = Math.max(3, 5 * u * near), x = q[0] - w / 2, y = q[1] - 4; g.fillStyle = 'rgba(14,8,24,.75)'; g.fillRect(x - 1.5, y - 1.5, w + 3, h + 3); g.fillStyle = f.open > 0 ? '#ffe28a' : f.inv ? '#8a86a8' : '#ff6a86'; g.fillRect(x, y, w * clamp(f.hp / f.hpM, 0, 1), h); if (f.k !== 'h' && f.d < 16) { let ny = y - 10 * u; for (let i = 0; i < 3; i++) { const o = NM.find(o => Math.abs(o[0] - q[0]) < 84 * u && Math.abs(o[1] - ny) < 17 * u); if (!o) break; ny = o[1] - 18 * u; } NM.push([q[0], ny]); ovText(g, f.K.name, q[0], ny, 13 * u + 1, '#f4e6ff'); } }
    }
    if (war && f.wind > 0 && f.d < 20 && !PL.scope) {                     // 打たれる合図：ちぢむ輪。青白くなったら「返し」の間合い
      const k = f.wind / f.W, now2 = f.wind < 0.25; if (!off) { const m = ovAt(C, f.x, f.k === 'l' ? f.y : foeUp(f, 0.62), f.z), R = (10 + 54 * k) * u * (0.6 + near * 0.6); g.lineWidth = (now2 ? 4.5 : 2.5) * u; g.strokeStyle = now2 ? '#b8f4ff' : 'rgba(255,' + Math.round(90 + 100 * k) + ',90,.9)'; g.beginPath(); g.arc(m[0], m[1], R, 0, 6.3); g.stroke(); }
      else { const a = angTo2(P, f) - P.yaw - Math.PI / 2, R = 170 * u, x = HU.hx + Math.cos(a) * R, y = HU.hy + Math.sin(a) * R * 0.8; g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = now2 ? '#b8f4ff' : '#ff5a4a'; g.beginPath(); g.moveTo(20 * u, 0); g.lineTo(-6 * u, -15 * u); g.lineTo(-1 * u, 0); g.lineTo(-6 * u, 15 * u); g.fill(); g.restore(); }
    }
    if (f === PL.ipF && front) ovText(g, '一撃', q[0], q[1] - sz * 0.9, 21 * u + 5, '#ffe08a', F_BRS, 700);
  }
  for (const o of ORBS) if (!o.mine) { const q = ovAt(C, o.x, o.y, o.z), d = Math.hypot(o.x - P.x, o.z - P.z); if (q[2] > 0.3 && d < 9) { g.strokeStyle = d < 2.6 ? '#b8f4ff' : 'rgba(200,150,255,.8)'; g.lineWidth = 2.5 * u; g.beginPath(); g.arc(q[0], q[1], (12 + d * 5) * u, 0, 6.3); g.stroke(); } }
}
const angTo2 = (p, f) => Math.atan2(f.x - p.x, -(f.z - p.z));
// 指の画面（横長）では、体力の帯と「地図」のボタンのあいだに おさめる
function bossBox() { const t = performance.now(); if (!HU.bx || t - HU.bx[2] > 800) { const a = document.querySelector('.hr.sub').getBoundingClientRect(), b = document.querySelector('.tb[data-t=map]').getBoundingClientRect(), x = a.right + 14; HU.bx = [x, Math.max(120, b.left - 14 - x), t]; } return HU.bx; }
function hudBoss(g, u) {
  const f = BOSS.f, tch = IN.kind === 'touch', tall = tch && HU.W < HU.H, tb = tch && !tall ? bossBox() : null, W = tb ? tb[1] : tall ? HU.W - 28 : Math.min(560, HU.W * 0.62), x = tb ? tb[0] : tall ? 14 : (HU.W - W) / 2, y = tb ? 12 : tall ? HU.bossY || 150 : 64, k = clamp(f.hp / f.hpM, 0, 1); HU.bk = HU.bk === undefined || HU.bk < k ? k : HU.bk + (k - HU.bk) * 0.03; ovText(g, '大機兵', x + W / 2, y + 2, 16, '#fff'); const y1 = y + 15; g.fillStyle = 'rgba(14,8,24,.78)'; g.fillRect(x - 3, y1 - 3, W + 6, 16); g.fillStyle = '#ffe6b0'; g.fillRect(x, y1, W * HU.bk, 10); const q = g.createLinearGradient(0, y1, 0, y1 + 10); q.addColorStop(0, '#ffb27a'); q.addColorStop(1, '#e0452f'); g.fillStyle = f.kneel > 0 ? '#ffd86a' : q; g.fillRect(x, y1, W * k, 10);
  g.fillStyle = 'rgba(14,8,24,.9)'; for (const p of [1 / 3, 2 / 3]) g.fillRect(x + W * p - 1.5, y1 - 3, 3, 16); g.fillStyle = 'rgba(14,8,24,.7)'; g.fillRect(x + W * 0.2, y1 + 16, W * 0.6, 4); g.fillStyle = '#8fe0ff'; g.fillRect(x + W * 0.2, y1 + 16, W * 0.6 * clamp(f.kneel > 0 ? 1 : f.poise / 165, 0, 1), 4);
}
// 目的のしるし（金の菱形）。画面の外なら、ふちに矢じり
function hudGoal(g, C, cx, cy, u, now) {
  const L = goalNow(); if (!L) return; const [x, y, z] = L, d = Math.hypot(x - P.x, z - P.z), dy = y - P.y; if (d < 2.4 && Math.abs(dy) < 2.2) return; const q = ovAt(C, x, y + 1.5, z), m = 46 * u, [px, py, out] = ovEdge(q, cx, cy, m), war = FG.war > 0, al = war ? 0.35 : 0.92;
  const r = (9 + Math.sin(now * 3.2) * 1.2) * u; g.globalAlpha = al; g.save(); g.translate(px, py); if (out !== false) { g.save(); g.rotate(out); g.fillStyle = '#ffd76a'; g.beginPath(); g.moveTo(r * 2.7, 0); g.lineTo(r * 1.55, -r * 0.75); g.lineTo(r * 1.55, r * 0.75); g.fill(); g.restore(); } g.rotate(0.7854); g.fillStyle = 'rgba(30,18,40,.65)'; g.fillRect(-r - 2.5, -r - 2.5, r * 2 + 5, r * 2 + 5); g.fillStyle = '#ffd76a'; g.fillRect(-r, -r, r * 2, r * 2); g.fillStyle = '#fff6d6'; g.fillRect(-r * 0.45, -r * 0.45, r * 0.9, r * 0.9); g.restore();
  ovText(g, Math.round(GD.len > d * 0.8 ? GD.len : d) + 'm' + (dy > 2 ? ' ▲' : dy < -2 ? ' ▼' : ''), px, py + r * 2.7, 13 * u + 1, '#fff2cc'); g.globalAlpha = 1;
}

// ---------- 光の道しるべ：目的までの道を、床を走る光のつぶで見せる ----------
const GD = { path: null, len: 0, to: null, t: 0, em: 0, i: 0, fail: 0 };
const goalNow = () => { if (ST.mode === 'story') return typeof storyAt === 'function' ? storyAt() : null; const m = ST.mission; if (m) { const t = m.list[m.i]; return [(t.x0 + t.x1) / 2, t.y, (t.z0 + t.z1) / 2]; } return null; };
function guideTick(dt) {
  const G = goalNow(); GD.t -= dt; if (!G) { GD.path = null; GD.to = null; GD.len = 0; return; } const mv = !GD.to || Math.hypot(G[0] - GD.to[0], G[2] - GD.to[2]) > 1.2 || Math.abs(G[1] - GD.to[1]) > 1.2;
  if (GD.path) {                                            // いちばん近い所まで、道を進める
    let b = 1e9, bi = GD.i; for (let i = Math.max(0, GD.i - 2); i < Math.min(GD.path.length, GD.i + 14); i++) { const q = GD.path[i], d = Math.hypot(q[0] - P.x, q[2] - P.z) + Math.abs(q[1] - P.y) * 1.5; if (d < b) { b = d; bi = i; } } GD.i = bi; GD.off = b; let L = b * 0.5; for (let i = bi + 1; i < GD.path.length; i++) L += Math.hypot(GD.path[i][0] - GD.path[i - 1][0], GD.path[i][1] - GD.path[i - 1][1], GD.path[i][2] - GD.path[i - 1][2]); GD.len = L;
  }
  if ((mv || !GD.path || GD.off > 3.6) && GD.t <= 0 && P.grounded && (mv || !GD.no || Math.hypot(P.x - GD.no[0], P.z - GD.no[1]) > 6)) {      // 道が行き先までとどかないときは、道は出さない（まちがった方へ連れていかないように。しるしだけ）。6 m 動いたら、もう一度さがす
    const p = navPath(P.x, P.y, P.z, G[0], G[1], G[2], { lim: 60000 }), e = p && p[p.length - 1], ok = p && p.length > 1 && (!p.part || Math.hypot(e[0] - G[0], e[2] - G[2]) + Math.abs(e[1] - G[1]) < 5); GD.no = ok ? null : [P.x, P.z]; GD.t = 0.8; GD.to = G.slice(); GD.path = null; GD.len = 0; GD.off = 0; if (ok) { const Q = [p[0]]; for (let i = 1; i < p.length; i++) { const a = p[i - 1], c = p[i], n = Math.max(1, Math.ceil(Math.hypot(c[0] - a[0], c[2] - a[2]) / 1.0)); for (let k = 1; k <= n; k++) Q.push([a[0] + (c[0] - a[0]) * k / n, a[1] + (c[1] - a[1]) * k / n, a[2] + (c[2] - a[2]) * k / n]); } GD.path = Q; GD.i = 0; } }
}
function guideDraw(dt) {
  if (!GD.path || FG.war > 0 || ST.cine || HU.noGuide || (ST.mode !== 'story' && !ST.mission)) return; GD.em += dt * 30; while (GD.em > 1) { GD.em -= 1; const i = GD.i + 2 + Math.floor(Math.random() * 13); if (i >= GD.path.length - 1) continue; const a = GD.path[i], b = GD.path[i + 1], u = Math.random(), l = Math.hypot(b[0] - a[0], b[2] - a[2]) || 1, v = 2.0, y = floorAt(a[0] + (b[0] - a[0]) * u, Math.max(a[1], b[1]) + 0.1, a[2] + (b[2] - a[2]) * u, STEPUP); if (y < -50) continue; fxAdd({ x: a[0] + (b[0] - a[0]) * u + rr1(0.16), y: y + 0.06 + Math.random() * 0.16, z: a[2] + (b[2] - a[2]) * u + rr1(0.16), vx: (b[0] - a[0]) / l * v, vy: (b[1] - a[1]) / l * v + 0.05, vz: (b[2] - a[2]) / l * v, k: Math.random() < 0.12 ? 4 : 0, s: 0.05, s1: 0.012, l: 0.95, c: [255, 214, 120], a: 0.9, fade: 1 }); }
}

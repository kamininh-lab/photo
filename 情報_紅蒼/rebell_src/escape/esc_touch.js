// ===== esc_touch.js =====

// ============================================================
//  esc_touch.js : 指（スマホ・タブレット）と、ゲームパッドでも遊べるように（2026-12-07 追加）
//  もとの「校内探索」は、キーボードとマウスだけで動かすゲームだった。
//  ・指：画面の左がわをさわると、その場所にスティックが出る（外の点線の輪まで倒すと走る。少し倒すと、ゆっくり歩く）。
//        右がわをなぞると、見まわす。会話のあいだは、どこをさわっても次へ。地図は、指でずらし、2 本の指で広げる。
//        ボタン（調べる・短刀・跳ぶ・しゃがむ・石・煙玉・外套・Ⅱ と、右上の小さな地図＝地図のボタン）は、キーを押したことにして（KeyboardEvent）、キーボードと同じ道すじを通す。
//        ゲームの中の案内は「E で…」「C で…」と書いているので、ボタンにはキーの字も小さく出す。
//  ・パッド（標準の並び）：左スティック・十字 移動／右スティック 視点／A 跳ぶ／B しゃがむ／X 調べる・話す（巻き上げ機は押しつづける）／
//        Y・BACK 地図／LB 石／RB 煙玉／LT 外套／RT（押しているあいだ）・L3（押すたびに切りかえ）走る／R3（右スティックを押しこむ）短刀／START 一時停止。
//        （お守りの短刀は 2026-12-08 に追加。指は「短刀」のボタン＝R のキー）
//        一時停止とクリアの画面では A で決定（B・START でも、つづける）。会話は A・B・X で次へ。
//        地図では、左スティックでずらし、右スティックの上下で拡大、LB・RB で階を切りかえる。
//        走ると足音で気づかれるので、スティックを倒しきっただけでは走らない（指のほうは、外の輪まで倒したときだけ走る）。
//  ・歩く向きと速さは ESC.ax（make_escape.py が、もとの update() の WASD に足す）
//  ボタンの並び・走り方・パッドの割り当ては、作り手の解釈
// ============================================================
ESC.ax = { f: 0, s: 0, run: false };
const ESCT = {
  on: false, st: '', el: null, stk: null, kn: null, em: null, btn: {}, R: 40, ix: 80, iy: 300,
  stick: null, look: null, held: {},                 // 指：スティックの指・見まわす指・押しているボタン（pointerId → { code, b }）
  tf: 0, ts: 0, trun: false,                         // 指のスティックの量
  pf: 0, ps: 0, prun: false, l3: false, pb: [], ph: {}, padUsed: false,   // パッド
  last: 0, itemT: 0
};
// キーを押したことにする（もとのゲームと esc_game.js の keydown・keyup が、そのまま受ける）
function escKey(code, down) {
  try { window.dispatchEvent(new KeyboardEvent(down ? 'keydown' : 'keyup', { code: code, bubbles: true, cancelable: true })); } catch (e) { /* 古いブラウザでは、何もしない */ }
}
function escAxSum() {
  ESC.ax.f = clamp(ESCT.tf + ESCT.pf, -1, 1); ESC.ax.s = clamp(ESCT.ts + ESCT.ps, -1, 1); ESC.ax.run = ESCT.trun || ESCT.prun;
}
// 音は、さわったとき（指では、はなしたとき）から鳴らせる
function escTouchAudio() { if (ST.started && !auLive()) auStart(); }
// はじめの 12 秒に出す操作の案内（ESC.slow）
function escCtlHint() {
  if (ESCT.on) return '左で移動　右で視点　地図で道を確認';
  if (ESCT.padUsed) return '左スティック 移動　右スティック 視点　B しゃがむ　X 調べる・話す　R3 短刀　RT 走る　START 一時停止';
  return 'WASD 移動　マウス 視点　C しゃがむ　E 調べる・話す　R 短刀　Esc 一時停止';
}

// ---------- 指 ----------
function escTouchMode(on) {
  on = !!on;
  if (ESCT.on === on) return;
  ESCT.on = on; document.body.classList.toggle('escTouch', on);
  if (ESC_TKP.hint) ESC_TKP.hint.textContent = on ? 'さわる：つぎへ' : 'E ／ クリック：つぎへ';      // 会話の枠の右下の案内
  if (!on) escTouchRelease();
  ESCT.st = '';                                      // 次のコマで、見せ方を決めなおす
}
function escTouchState() {
  if (!ESCT.on || !ST.started || !ESC.ready || ST.menu || ST.map || ESC.won) return 'off';
  return ESC.talk ? 'talk' : 'play';
}
// 指をはなしたことにする（画面が切りかわったとき・ほかのアプリへ移ったとき）
function escTouchRelease() {
  for (const id in ESCT.held) { const h = ESCT.held[id]; h.b.classList.remove('on'); escKey(h.code, false); }
  ESCT.held = {};
  ESCT.stick = ESCT.look = null;
  escStickSet();
}
function escTouchSize() {
  const m = Math.min(innerWidth, innerHeight), R = ESCT.R = clamp(m * 0.11, 34, 84), k = ESCT.stk;
  if (!k) return;
  const set = (c, r) => { const e = k.querySelector(c); e.style.width = e.style.height = (2 * r).toFixed(1) + 'px'; e.style.left = e.style.top = (-r).toFixed(1) + 'px'; };
  set('.r1', R); set('.r2', R * 1.5); set('.kn', R * 0.46);
  ESCT.em.style.top = (-R * 1.5 - 8).toFixed(1) + 'px';
  ESCT.ix = Math.max(R * 1.9, innerWidth * 0.14); ESCT.iy = innerHeight - Math.max(R * 1.9 + 30, innerHeight * 0.3);      // さわっていないときに、うすく出しておく場所
  escStickDraw();
}
// スティックの量：まんなかの少しはデッドゾーン、内の輪（R）で歩く速さいっぱい、外の輪（1.5R）より外で走る
function escStickSet() {
  const s = ESCT.stick, R = ESCT.R;
  if (s) {
    let dx = s.x - s.ox, dy = s.y - s.oy, d = Math.hypot(dx, dy);
    const F = R * 2.1;
    if (d > F) { const k = (d - F) / d; s.ox += dx * k; s.oy += dy * k; dx = s.x - s.ox; dy = s.y - s.oy; d = F; }      // 指が遠くへ行ったら、輪もついていく
    if (d < R * 0.14) { ESCT.tf = ESCT.ts = 0; ESCT.trun = false; }
    else { const m = Math.min(1, (d - R * 0.14) / (R * 0.86)); ESCT.tf = -dy / d * m; ESCT.ts = dx / d * m; ESCT.trun = d > R * 1.5; }
  } else { ESCT.tf = ESCT.ts = 0; ESCT.trun = false; }
  escAxSum(); escStickDraw();
}
function escStickDraw() {
  const k = ESCT.stk; if (!k) return;
  const s = ESCT.stick, R = ESCT.R;
  let ox = ESCT.ix, oy = ESCT.iy, dx = 0, dy = 0;
  if (s) { ox = s.ox; oy = s.oy; dx = s.x - ox; dy = s.y - oy; const d = Math.hypot(dx, dy), M = R * 1.6; if (d > M) { dx *= M / d; dy *= M / d; } }
  k.style.transform = 'translate(' + ox.toFixed(1) + 'px,' + oy.toFixed(1) + 'px)';
  k.classList.toggle('idle', !s); k.classList.toggle('run', !!s && ESCT.trun);
  ESCT.kn.style.transform = 'translate(' + dx.toFixed(1) + 'px,' + dy.toFixed(1) + 'px)';
}
function escTouchDown(e) {
  if (!e.isTrusted) return;
  if (e.pointerType === 'mouse') { if (ESCT.on) escTouchMode(false); return; }      // マウスにもどったら、ボタンを消す
  if (!ESCT.on) escTouchMode(true);
  const t = e.target;
  if (t && t.closest && t.closest('#escTouch button')) return;                        // ボタンは、ボタンのほうで受ける
  if (t !== ESCT.el && t !== $('gl')) return;                                         // 会話の枠・一時停止の画面・地図などは、そのまま
  const st = escTouchState();
  if (st === 'off') return;
  e.preventDefault();                                                                 // まねのマウスのイベント（マウスをつかむ）を出さない
  escTouchAudio(); ESC.looked = true;
  if (st === 'talk') { escTalkNext(); return; }
  const x = e.clientX, y = e.clientY;
  if (x < innerWidth * 0.45) { if (!ESCT.stick) { ESCT.stick = { id: e.pointerId, ox: x, oy: y, x: x, y: y }; escStickSet(); } }
  else if (!ESCT.look) ESCT.look = { id: e.pointerId, x: x, y: y };
}
function escTouchMove(e) {
  const s = ESCT.stick, l = ESCT.look;
  if (s && e.pointerId === s.id) { s.x = e.clientX; s.y = e.clientY; escStickSet(); e.preventDefault(); }
  else if (l && e.pointerId === l.id) {
    const dx = clamp(e.clientX - l.x, -120, 120), dy = clamp(e.clientY - l.y, -120, 120); l.x = e.clientX; l.y = e.clientY;
    if (escTouchState() === 'play' && !finBusy()) {                                   // 画面の幅の半分ほどなぞると、100 度ほど回る
      const k = 3.6 / Math.max(innerWidth, 600) * sensK();
      P.yaw += dx * k; P.pitch = clamp(P.pitch - dy * k * 0.8, -1.5, 1.5);
    }
    e.preventDefault();
  }
}
function escTouchUp(e) {
  if (ESCT.stick && e.pointerId === ESCT.stick.id) { ESCT.stick = null; escStickSet(); }
  else if (ESCT.look && e.pointerId === ESCT.look.id) ESCT.look = null;
  if (e.isTrusted && e.pointerType !== 'mouse' && e.type === 'pointerup') escTouchAudio();
}
function escTouchBtn(b) {
  const code = b.dataset.k;
  b.addEventListener('pointerdown', e => {
    e.preventDefault(); e.stopPropagation();
    if (ESCT.held[e.pointerId]) return;
    ESC.looked = true; escTouchAudio();
    if (code === 'Escape' && document.pointerLockElement) { document.exitPointerLock(); return; }      // マウスをつかんでいるときは Esc のキーでは開かないので、放す（放すと一時停止の画面になる）
    try { b.setPointerCapture(e.pointerId); } catch (x) { /* なくても動く */ }
    ESCT.held[e.pointerId] = { code: code, b: b }; b.classList.add('on');
    escKey(code, true);
  });
  const up = e => { const h = ESCT.held[e.pointerId]; if (!h) return; delete ESCT.held[e.pointerId]; h.b.classList.remove('on'); escKey(h.code, false); };
  for (const t of ['pointerup', 'pointercancel', 'lostpointercapture']) b.addEventListener(t, up);
}
// 持ち物のボタンに、数と使えるかどうかを出す
function escTouchItems() {
  const lab = (k, t, off) => { const b = ESCT.btn[k]; if (!b) return; const s = b.firstChild; if (s.textContent !== t) s.textContent = t; b.classList.toggle('off', !!off); };
  lab('KeyR', '短刀', !ESC_BL.got || !!ESC.carry || !!ESC.hidden);
  lab('KeyF', '石', (ESC.stoneT || 0) > 0);
  lab('KeyG', '煙玉 ' + ESC.bag.s, !ESC.bag.s);
  lab('KeyV', ESC.cloakT > 0 ? 'まとう ' + Math.ceil(ESC.cloakT) : '外套 ' + ESC.bag.c, !ESC.bag.c && !(ESC.cloakT > 0));
}
// 地図：指でずらす・2 本の指で広げる（もとのゲームは、マウスのドラッグとホイール）
function escMapTouch() {
  const cv = $('mapcv'); if (!cv) return;
  const pts = new Map(); let pin = null;
  cv.addEventListener('pointerdown', e => {
    if (e.pointerType === 'mouse') return;
    e.preventDefault();
    try { cv.setPointerCapture(e.pointerId); } catch (x) { /* なくても動く */ }
    pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pts.size === 1) { MAPV.drag = { x: e.clientX, y: e.clientY, cx: MAPV.cx, cz: MAPV.cz }; MAPV.moved = false; pin = null; }
    else if (pts.size === 2) { const [a, b] = [...pts.values()]; pin = { d: Math.hypot(a.x - b.x, a.y - b.y) || 1, z: MAPV.zoom }; MAPV.drag = null; MAPV.moved = true; }
  });
  cv.addEventListener('pointermove', e => {
    const p = pts.get(e.pointerId); if (!p) return;
    p.x = e.clientX; p.y = e.clientY;
    if (pin && pts.size >= 2) { const [a, b] = [...pts.values()]; MAPV.zoom = clamp(pin.z * (Math.hypot(a.x - b.x, a.y - b.y) || 1) / pin.d, 1, 7); drawMap(); return; }
    const d = MAPV.drag; if (!d) return;
    const dx = e.clientX - d.x, dy = e.clientY - d.y;
    if (Math.abs(dx) + Math.abs(dy) > 4) MAPV.moved = true;
    if (MAPV.moved) { MAPV.cx = d.cx - dx / MAPV.sc; MAPV.cz = d.cz - dy / MAPV.sc; drawMap(); }
  });
  const end = e => {
    if (!pts.delete(e.pointerId)) return;
    if (pts.size === 1) { const [a] = [...pts.values()]; MAPV.drag = { x: a.x, y: a.y, cx: MAPV.cx, cz: MAPV.cz }; pin = null; }
    else if (!pts.size) { MAPV.drag = null; pin = null; }
  };
  for (const t of ['pointerup', 'pointercancel']) cv.addEventListener(t, end);
}

// ---------- ゲームパッド ----------
function escPadRelease() {
  for (const i in ESCT.ph) escKey(ESCT.ph[i], false);
  ESCT.ph = {}; ESCT.pb = []; ESCT.pf = ESCT.ps = 0; ESCT.prun = false; ESCT.l3 = false;
  escAxSum();
}
function escPadFloor(d) {                            // 地図の階を切りかえる（地図の横の「1階」〜「4階」のボタンを押す）
  const bs = [...document.querySelectorAll('#floors button')]; if (!bs.length) return;
  const i = bs.findIndex(b => b.classList.contains('sel'));
  bs[clamp((i < 0 ? 0 : i) + d, 0, bs.length - 1)].click();
}
// ボタン i を押したとき、どのキーを押したことにするか（画面によって変わる）
function escPadCode(i) {
  if (!ST.started) return null;
  if (ESC.won) return i === 0 || i === 9 ? 'Enter' : null;                           // クリアの画面：物語へもどる
  if (escSeals.active) return ({0:'Enter',1:'Escape',2:'KeyH',3:'KeyR',9:'Escape'})[i] || null;
  if (ST.menu) return i === 0 || i === 1 || i === 9 ? 'Enter' : null;                // 一時停止：つづける
  if (ST.map) {
    if (i === 2) return 'KeyT';
    if (i === 4 || i === 5) { escPadFloor(i === 5 ? 1 : -1); return null; }
    return i === 1 || i === 3 || i === 8 || i === 9 ? 'Escape' : null;              // 地図を閉じる
  }
  if (ESC.talk) return i === 0 || i === 1 || i === 2 ? 'Enter' : i === 9 ? 'Escape' : null;
  if (i === 9 && document.pointerLockElement) { document.exitPointerLock(); return null; }   // マウスをつかんでいるときは、放すと一時停止の画面になる
  return { 0: 'Space', 1: 'KeyC', 2: 'KeyE', 3: 'KeyM', 4: 'KeyF', 5: 'KeyG', 6: 'KeyV', 8: 'KeyM', 9: 'Escape', 11: 'KeyR' }[i] || null;
}
function escPad(dt) {
  let gp = null;
  try { const L = navigator.getGamepads ? navigator.getGamepads() : null; if (L) for (const g of L) if (g && g.connected) { if (g.mapping === 'standard') { gp = g; break; } if (!gp) gp = g; } } catch (e) { gp = null; }
  if (!gp) { if (ESCT.pb.length || ESCT.pf || ESCT.ps || ESCT.prun) escPadRelease(); return; }
  const bt = i => { const b = gp.buttons[i]; return !!b && (b.pressed || b.value > 0.5); };
  const ax = i => { const v = gp.axes[i]; return typeof v === 'number' && isFinite(v) ? v : 0; };
  const std = gp.mapping === 'standard';
  let any = false;
  for (let i = 0; i < gp.buttons.length && i < 17; i++) if (bt(i)) { any = true; break; }
  if (!any) for (let i = 0; i < (std ? 4 : 2); i++) if (Math.abs(ax(i)) > 0.5) { any = true; break; }
  if (any) {
    if (ESCT.on) escTouchMode(false);                                                 // パッドを使いはじめたら、指のボタンを消す
    if (ST.started) ESC.looked = true;
    if (!ESCT.padUsed && ST.started && ESC.ready) { ESCT.padUsed = true; toast('ゲームパッドで動かせます', '左スティック 移動　右スティック 視点　A 跳ぶ　B しゃがむ　X 調べる　R3 短刀　Y 地図　LB 石　RB 煙玉　LT 外套　RT 走る　START 一時停止'); }
  }
  // ボタン：押した瞬間と、はなした瞬間（RT は、押しているあいだ走る。R3 は短刀）
  for (let i = 0; i <= 11; i++) {
    if (i === 7) continue;
    const on = bt(i), was = !!ESCT.pb[i]; ESCT.pb[i] = on;
    if (on && !was) {
      if (i === 10) { ESCT.l3 = !ESCT.l3; continue; }
      const c = escPadCode(i); if (c) { ESCT.ph[i] = c; escKey(c, true); }
    } else if (!on && was && ESCT.ph[i]) { escKey(ESCT.ph[i], false); delete ESCT.ph[i]; }
  }
  // 左スティック・十字
  let lx = ax(0), ly = ax(1);
  if (bt(14)) lx = -1; if (bt(15)) lx = 1; if (bt(12)) ly = -1; if (bt(13)) ly = 1;
  const m = Math.hypot(lx, ly), DZ = 0.2;
  if (escSeals.active) {
    const k = Math.max(Math.abs(lx),Math.abs(ly)) < .55 ? '' : Math.abs(lx) >= Math.abs(ly) ? (lx>0?'ArrowRight':'ArrowLeft') : (ly>0?'ArrowDown':'ArrowUp');
    if (k && ESCT.sealMove !== k) escSeals.key(k);
    ESCT.sealMove = k;
    ESCT.pf = ESCT.ps = 0; ESCT.prun = false; escAxSum();
    return;
  }
  ESCT.sealMove = '';
  if (ST.map) {                                      // 地図：左スティックでずらす、右スティックの上下で拡大
    ESCT.pf = ESCT.ps = 0;
    let ch = false;
    if (m > DZ) { const v = 420 * dt / (MAPV.sc || 3); MAPV.cx += lx * v; MAPV.cz += ly * v; ch = true; }
    const zy = std ? ax(3) : 0; if (Math.abs(zy) > 0.25) { MAPV.zoom = clamp(MAPV.zoom * Math.exp(-zy * 1.6 * dt), 1, 7); ch = true; }
    if (ch) drawMap();
  } else if (m < DZ) { ESCT.pf = ESCT.ps = 0; ESCT.l3 = false; }                   // スティックをはなすと、L3 の走りも終わる
  else { const k = Math.min(1, (m - DZ) / (0.9 - DZ)) / m; ESCT.pf = -ly * k; ESCT.ps = lx * k; }
  ESCT.prun = bt(7) || ESCT.l3;
  escAxSum();
  // 右スティック：見まわす（まんなかの 15% は遊び。倒し方の 2 乗で、ゆっくりから速くへ）
  if (std && ST.started && !ST.menu && !ST.map && !ESC.won && !finBusy()) {
    const rx = ax(2), ry = ax(3), rm = Math.hypot(rx, ry), RDZ = 0.15;
    if (rm > RDZ) { const k = Math.pow(Math.min(1, (rm - RDZ) / (1 - RDZ)), 2) / rm * sensK() * dt; P.yaw += rx * 2.6 * k; P.pitch = clamp(P.pitch - ry * 1.7 * k, -1.5, 1.5); }
  }
}

// ---------- 毎コマ ----------
function escTouchFrame(now) {
  requestAnimationFrame(escTouchFrame);
  const dt = ESCT.last ? Math.min(0.05, Math.max(0, (now - ESCT.last) / 1000)) : 0; ESCT.last = now;
  escPad(dt);
  const st = escTouchState();
  if (st !== ESCT.st) {
    if (st !== 'play') escTouchRelease();
    ESCT.st = st;
    ESCT.el.classList.toggle('on', st !== 'off'); ESCT.el.classList.toggle('talk', st === 'talk');
  }
  if (st === 'play') { ESC.looked = true; ESCT.itemT -= dt; if (ESCT.itemT <= 0) { ESCT.itemT = 0.25; escTouchItems(); } }
}
// ESC.init から呼ばれる
function escTouchInit() {
  const el = document.createElement('div'); el.id = 'escTouch';
  el.innerHTML = '<div class="stk"><i class="r2"></i><i class="r1"></i><i class="kn"></i><em>走る</em></div>' +
    [['KeyE', 'big', '調べる', 'E'], ['KeyR', 'kn', '短刀', 'R'], ['Space', '', '跳ぶ', 'Space'], ['KeyC', '', 'しゃがむ', 'C'],
     ['KeyF', 'sm', '石', 'F'], ['KeyG', 'sm', '煙玉', 'G'], ['KeyV', 'sm', '外套', 'V'],
     ['Escape', 'tp', 'Ⅱ', 'Esc'], ['KeyM', 'mp', '地図', 'M']]       // 地図のボタンは、右上の小さな地図に重ねる（esc.css の button.mp）
      .map(b => '<button type="button" data-k="' + b[0] + '" class="' + b[1] + '"><span>' + b[2] + '</span><kbd>' + b[3] + '</kbd></button>').join('');
  document.body.appendChild(el);
  el.addEventListener('contextmenu', e => e.preventDefault());                       // 長押しで、メニューを出さない
  ESCT.el = el; ESCT.stk = el.querySelector('.stk'); ESCT.kn = el.querySelector('.kn'); ESCT.em = el.querySelector('.stk em');
  for (const b of el.querySelectorAll('button')) { ESCT.btn[b.dataset.k] = b; escTouchBtn(b); }
  addEventListener('pointerdown', escTouchDown, true);
  addEventListener('pointermove', escTouchMove, true);
  addEventListener('pointerup', escTouchUp, true);
  addEventListener('pointercancel', escTouchUp, true);
  addEventListener('keydown', e => { if (e.isTrusted && ESCT.on && !/^(Shift|Control|Alt|Meta)/.test(e.code)) escTouchMode(false); }, true);      // キーボードにもどったら、ボタンを消す
  addEventListener('blur', () => { escTouchRelease(); escPadRelease(); });
  document.addEventListener('visibilitychange', () => { if (document.hidden) { escTouchRelease(); escPadRelease(); } });
  addEventListener('resize', escTouchSize);
  escTouchSize();
  escMapTouch();
  // 一時停止の画面の「操作と設定」に、指とパッドの行を足す
  const kt = document.querySelector('table.k');
  if (kt) kt.insertAdjacentHTML('beforeend',
    '<tr><td>指で遊ぶとき</td><td>左がわをさわると出るスティックで歩く（外の点線の輪まで倒すと走る）。右がわをなぞって見まわす。ボタンの小さな字は、キーボードのキー（案内の「E で…」は「調べる」、「R で…」は「短刀」、「C で…」は「しゃがむ」）。会話は、どこをさわっても次へ。右上の小さな地図をさわると大きな地図がひらき、指でずらし、2 本の指で広げる</td></tr>' +
    '<tr><td>ゲームパッド</td><td>左スティック・十字 移動（RT を押しているあいだ・L3 で走る）／右スティック 視点（押しこむ＝R3 で短刀）／A 跳ぶ／B しゃがむ／X 調べる・話す（巻き上げ機は押しつづける）／Y・BACK 地図（左スティックでずらす・LB・RB で階）／LB 石／RB 煙玉／LT 外套／START 一時停止（A でつづける）</td></tr>');
  // はじめから指の形にするのは：指の画面（マウスがない）か、REBELL から指で来たとき（79_hime_escape.js が #touch を付ける）
  if (/(^|[#&])touch\b/.test(location.hash) || (window.matchMedia && matchMedia('(hover: none) and (pointer: coarse)').matches)) escTouchMode(true);
  requestAnimationFrame(escTouchFrame);
}

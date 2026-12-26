'use strict';
// ============================================================
//  k_input.js : 操作。キーボード・マウス・パッド・指・自動の遊び手（ボット）が、みな同じ口（IN）を使う
//    IN.mx, IN.mz  動き（右・前へ +、-1..1）　IN.run 走る　IN.atk 打つ（押しているあいだ）　IN.guard 受ける
//    IN.push(名前) / IN.take(名前)  押した瞬間の合図（少しのあいだ覚えておく）
//       atk 打つ・act 調べる・jump 跳ぶ・crouch しゃがむ・w1 大鎌／刀・w2 弓・wnext 持ちかえ・smoke けむり玉・flask フラスコ・swap 入れかわる・issen 紅蒼交錯
//    IN.kind = 'kb'（キーとマウス）・'pad'・'touch' … 最後にさわった物。画面の案内の字も、これで切りかわる
// ============================================================
const keys = {};
const IN = {
  mx: 0, mz: 0, run: false, atk: false, guard: false, crouch: false, jumpH: false, dn: false, dx: 0, dy: 0, q: {}, kind: 'kb', bot: null, mA: false, mG: false, noLock: false, padRun: false, pb: [], pad: null,
  push(n) { this.q[n] = 0.24; }, take(n) { if (this.q[n] > 0) { this.q[n] = 0; return true; } return false; },
  clear() { this.q = {}; this.mx = this.mz = 0; this.run = this.atk = this.guard = this.jumpH = this.mA = this.mG = this.padRun = false; for (const k in keys) keys[k] = false; TC.reset(); },
};
const playing = () => ST.started && !ST.menu && !ST.map && !ST.resOn && !ST.warping && !ST.panel && !TALK.L;      // いま、体を動かせる場面か
function inKind(k) { if (IN.kind === k) return; IN.kind = k; document.body.classList.toggle('touch', k === 'touch'); document.body.classList.toggle('pad', k === 'pad'); hudKeys(); }

// ---------- 案内の字 ----------
const KEYN = {
  move: ['W A S D', '左スティック', '左の輪'], look: ['マウス', '右スティック', '右がわをなぞる'], run: ['Shift', '左スティックをおしこむ', '輪をいっぱいに'], jump: ['Space', 'A', '跳ぶ'], crouch: ['C', 'B', 'しゃがむ'], act: ['E', 'Y', '調べる'],
  atk: ['左クリック', 'X', '打つ'], guard: ['右クリック', 'LT', '受ける'], w1: ['1', '十字の上', '持ちかえ'], w2: ['2', '十字の上', '持ちかえ'], wnext: ['ホイール', '十字の上', '持ちかえ'], swap: ['Q', 'LB', '入れかわる'], smoke: ['3', '十字の左', 'けむり'], flask: ['4', '十字の右', 'フラスコ'], issen: ['F', 'RB', '紅蒼交錯'], map: ['M', 'BACK', '地図'], menu: ['Esc', 'START', 'メニュー'], bow: ['左クリック', 'RT', '打つ'],
  lens: ['右クリック', 'LT', 'のぞく'], hold: ['Shift', '左スティックをおしこむ', '引きつづける'], zoom: ['ホイール', '十字の左右', '倍率'], am: ['R', '十字の上', '持ちかえ'], box: ['B', '十字の下', '箱'], codec: ['T', '右スティックをおしこむ', '通信'],
};
const kn = n => KEYN[n][IN.kind === 'pad' ? 1 : IN.kind === 'touch' ? 2 : 0];
const kfill = s => s.replace(/\{(\w+)\}/g, (_, n) => KEYN[n] ? '《' + kn(n) + '》' : _);       // 文の中の {atk} などを、いまの操作の名前に

// ---------- 1 コマごとに、まとめる ----------
function inLook(dx, dy) { IN.dx += dx; IN.dy += dy; if (!playing() || ST.cine === 2) return; if (CF.inv) dy = -dy; const sc = PL.scope ? clamp(LENS.fov / 0.62, 0.10, 0.6) * (IN.kind !== 'kb' && LENS.sp.f && LENS.sp.los ? 0.62 : 1) : 1, k = 0.0023 * sensK() * (PL.scope ? sc : PL.bow > 0.3 ? 0.62 : 1); P.yaw += dx * k; P.pitch = clamp(P.pitch - dy * k, -1.5, 1.5); }
function inTick(dt) {
  if (TC.cT && (ST.cine !== 2 || TALK.L)) TC.cT = 0; if (TC.cT && performance.now() - TC.cT > 700) { TC.cT = 0; storySkip(); }      // 見せ場：画面を長くおして、とばす
  for (const n in IN.q) if (IN.q[n] > 0) IN.q[n] -= dt; const B = IN.bot;
  if (B) { IN.mx = B.mx || 0; IN.mz = B.mz || 0; IN.run = !!B.run; IN.atk = !!B.atk; IN.guard = !!B.guard; IN.crouch = !!B.crouch; IN.jumpH = false; return; }
  if (ST.drag && ST.drag.b === 0 && ST.drag.m < 8 && performance.now() - ST.drag.t > 260) IN.mA = true;      // マウスをつかめないとき：動かさずに長くおすと、ためる・引きしぼる（そのまま引きずって、ねらえる）
  let mx = (keys.KeyD ? 1 : 0) - (keys.KeyA ? 1 : 0), mz = (keys.KeyW ? 1 : 0) - (keys.KeyS ? 1 : 0), run = !!(keys.ShiftLeft || keys.ShiftRight), atk = IN.mA || !!keys.KeyJ, guard = IN.mG || !!keys.KeyK;
  const ls = 1.2 * sensK() * dt / 0.0023 / sensK(); if (keys.ArrowLeft) inLook(-ls, 0); if (keys.ArrowRight) inLook(ls, 0); if (keys.ArrowUp) inLook(0, -ls * 0.7); if (keys.ArrowDown) inLook(0, ls * 0.7);
  // パッド
  const G = padGet(); if (G) {
    const dz = v => Math.abs(v) < 0.17 ? 0 : (Math.abs(v) - 0.17) / 0.83 * Math.sign(v), lx = dz(G.axes[0] || 0), ly = dz(G.axes[1] || 0), rx = dz(G.axes[2] || 0), ry = dz(G.axes[3] || 0), b = i => !!(G.buttons[i] && (G.buttons[i].pressed || G.buttons[i].value > 0.4));
    if (Math.abs(lx) + Math.abs(ly) + Math.abs(rx) + Math.abs(ry) > 0.25) inKind('pad'); if (ST.menu || ST.resOn || ST.panel) { const k = Math.abs(ly) > 0.6 ? (ly < 0 ? 12 : 13) : Math.abs(lx) > 0.6 ? (lx < 0 ? 14 : 15) : 0, t = performance.now(); if (!k) IN.nvK = 0; else if (IN.nvK !== k || t - IN.nvT > 210) { IN.nvT = t + (IN.nvK !== k ? 180 : 0); IN.nvK = k; padDown(k); } } if (lx || ly) { mx += lx; mz -= ly; } else IN.padRun = false;
    const cv = v => v * (0.35 + 0.65 * Math.abs(v)); if (rx || ry) inLook(cv(rx) * 1150 * dt, cv(ry) * 760 * dt);
    const O = IN.pb, now = []; for (let i = 0; i < 17; i++) { now[i] = b(i); if (now[i] && !O[i]) { inKind('pad'); padDown(i); } } IN.pb = now; if (IN.padRun) run = true; atk = atk || now[2] || now[7]; guard = guard || now[6];
  } else IN.pb = [];
  if (IN.lz && (PL.wep !== 2 || !SH.lens || !playing())) IN.lz = false; if (TC.on) { mx += TC.mx; mz += TC.mz; run = run || TC.run; atk = atk || TC.atk; guard = guard || (PL.wep === 2 && SH.lens ? !!IN.lz : TC.guard); }
  const l = Math.hypot(mx, mz); if (l > 1) { mx /= l; mz /= l; } const ok = playing(); IN.mx = ok ? mx : 0; IN.mz = ok ? mz : 0; IN.run = ok && run; IN.atk = ok && atk; IN.guard = ok && guard; IN.jumpH = ok && !!keys.Space; IN.dn = ok && !!keys.KeyC;
}
function padGet() { let L; try { L = navigator.getGamepads ? navigator.getGamepads() : null; } catch (e) { return null; } if (!L) return null; for (let i = 0; i < L.length; i++) if (L[i] && L[i].connected !== false && L[i].buttons && L[i].buttons.length >= 10) return L[i]; return null; }
const PADB = { 0: 'jump', 1: 'crouch', 2: 'atk', 3: 'act', 4: 'swap', 5: 'issen', 7: 'atk', 11: 'codec', 12: 'wnext', 13: 'box', 14: 'smoke', 15: 'flask' }, PADS = { 12: 'am', 13: 'am', 14: 'zout', 15: 'zin' };      // PADS = のぞいているあいだ
function padDown(i) {
  if (ST.menu || ST.resOn) { menuPad(i); return; }
  if (TALK.L) { if (i === 0 || i === 2 || i === 3) talkPush(); else if (i === 9) showMenu('pause'); return; } if (ST.cine && !ST.map) { if (i === 0 || i === 9) storySkip(); return; } if (ST.panel) { panelPad(i); return; }
  if (ST.map) { if (i === 8 || i === 1 || i === 9) toggleMap(false); return; } if (!ST.started) return;
  if (i === 9) { showMenu('pause'); return; } if (i === 8) { toggleMap(true); return; } if (i === 10) { IN.padRun = !IN.padRun; return; } const n = PL.scope && PADS[i] || PADB[i]; if (n && playing()) IN.push(n);
}
// いま選べるボタンの、いちばん手前の板
const navBox = () => ST.pan ? '#' + ST.pan : ST.resOn ? '#res' : ST.menu ? '#menu' : '';
function navMove(d) { const L = [...document.querySelectorAll(navBox() + ' button, ' + navBox() + ' input')].filter(e => e.offsetParent !== null && !e.disabled); if (!L.length) return; let k = L.indexOf(document.activeElement); k = k < 0 ? 0 : (k + d + L.length) % L.length; L[k].focus(); L[k].scrollIntoView({ block: 'nearest' }); sfx('tyN'); }
const navBack = () => { if (ST.pan) panClose(ST.pan); else if (ST.menu === 'pause') resume(); };
// 十字と A（決める）・B（もどる）で選ぶ
function menuPad(i) {
  const e = document.activeElement; if (i === 1) { navBack(); return; } if (i === 9) { if (ST.pan) panClose(ST.pan); else if (ST.menu === 'pause') resume(); return; }
  if ((i === 14 || i === 15) && e && e.type === 'range') { e.value = +e.value + (i === 14 ? -1 : 1); e.oninput && e.oninput(); return; } if (i === 12 || i === 14) navMove(-1); else if (i === 13 || i === 15) navMove(1); else if (i === 0) { if (e && e.tagName === 'BUTTON' && e.offsetParent !== null) e.click(); else navMove(0); }
}

// ---------- 指 ----------
// 左がわ：さわった所が輪のまんなかになる。右がわ：なぞって見まわす。右下のボタンは、押しながらなぞっても見まわせる
const TC = {
  on: false, mx: 0, mz: 0, run: false, atk: false, guard: false, st: null, lk: null, cT: 0, btn: new Map(),
  reset() { this.mx = this.mz = 0; this.run = this.atk = this.guard = false; this.st = this.lk = null; this.btn.clear(); const s = $('tStick'); if (s) s.classList.remove('on'); for (const b of document.querySelectorAll('.tb.dn')) b.classList.remove('dn'); },
};
function tcInit() {
  const c = $('gl'), sk = $('tStick'), kb = $('tKnob'), use = () => { TC.on = true; inKind('touch'); auStart(); };
  addEventListener('touchstart', () => inKind('touch'), { capture: true, passive: true });      // メニューや地図のボタンをさわった時から、指の表示にする
  c.addEventListener('touchstart', e => {
    e.preventDefault(); use(); if (TALK.L && !ST.menu) { talkPush(); return; } if (ST.cine === 2 && ST.started && !ST.menu) { TC.cT = performance.now(); return; } if (!playing()) return;
    for (const t of e.changedTouches) { if (t.clientX < innerWidth * 0.42 && !TC.st) { TC.st = { id: t.identifier, x: t.clientX, y: t.clientY }; sk.style.left = t.clientX + 'px'; sk.style.top = t.clientY + 'px'; sk.classList.add('on'); kb.style.transform = 'translate(-50%,-50%)'; } else if (!TC.lk) TC.lk = { id: t.identifier, x: t.clientX, y: t.clientY }; }
  }, { passive: false });
  const mv = e => {
    if (e.cancelable) e.preventDefault();
    for (const t of e.changedTouches) {
      if (TC.st && t.identifier === TC.st.id) { const R = 52, dx = t.clientX - TC.st.x, dy = t.clientY - TC.st.y, l = Math.hypot(dx, dy), k = Math.min(1, l / R), a = l || 1; TC.mx = k < 0.14 ? 0 : dx / a * k; TC.mz = k < 0.14 ? 0 : -dy / a * k; TC.run = l > R * 1.22; kb.style.transform = 'translate(calc(-50% + ' + (dx / a * k * R).toFixed(1) + 'px), calc(-50% + ' + (dy / a * k * R).toFixed(1) + 'px))'; sk.classList.toggle('run', TC.run); }
      const L = TC.lk && t.identifier === TC.lk.id ? TC.lk : TC.btn.get(t.identifier); if (L) { inLook((t.clientX - L.x) * 2.3, (t.clientY - L.y) * 2.0); L.x = t.clientX; L.y = t.clientY; }
    }
  };
  const up = e => { TC.cT = 0; for (const t of e.changedTouches) { if (TC.st && t.identifier === TC.st.id) { TC.st = null; TC.mx = TC.mz = 0; TC.run = false; sk.classList.remove('on', 'run'); } if (TC.lk && t.identifier === TC.lk.id) TC.lk = null; const b = TC.btn.get(t.identifier); if (b) { TC.btn.delete(t.identifier); b.el.classList.remove('dn'); if (b.n === 'atk') TC.atk = false; if (b.n === 'guard') TC.guard = false; } } };
  c.addEventListener('touchmove', mv, { passive: false }); c.addEventListener('touchend', up); c.addEventListener('touchcancel', up);
  for (const el of document.querySelectorAll('.tb')) {
    const n = el.dataset.t; el.addEventListener('touchstart', e => { e.preventDefault(); e.stopPropagation(); use(); if (n === 'map') { if (ST.started && !ST.menu) toggleMap(); return; } if (n === 'menu') { if (ST.started) showMenu('pause'); return; } if (!playing()) return; for (const t of e.changedTouches) TC.btn.set(t.identifier, { x: t.clientX, y: t.clientY, n, el }); el.classList.add('dn'); if (n === 'atk') TC.atk = true; if (n === 'guard') { TC.guard = true; if (PL.wep === 2 && SH.lens) IN.lz = !IN.lz; } else IN.push(n === 'wnext' && PL.scope ? 'am' : n === 'smoke' && PL.scope ? 'zcy' : n); }, { passive: false });
    el.addEventListener('touchmove', mv, { passive: false }); el.addEventListener('touchend', up); el.addEventListener('touchcancel', up);
  }
}

// ---------- キーとマウス ----------
const KEYA = { KeyE: 'act', KeyC: 'crouch', KeyQ: 'swap', KeyF: 'issen', Digit1: 'w1', Digit2: 'w2', Digit3: 'smoke', Digit4: 'flask', KeyR: 'am', KeyB: 'box', KeyT: 'codec', KeyJ: 'atk', Space: 'jump', Numpad1: 'w1', Numpad2: 'w2', Numpad3: 'smoke', Numpad4: 'flask' };
function initInput() {
  const c = $('gl');
  addEventListener('keydown', e => {
    const nav = navBox(), el = document.activeElement, onB = !!(nav && el && /INPUT|BUTTON/.test(el.tagName) && el.offsetParent !== null), k = e.code;
    if (k === 'Tab' && playing()) e.preventDefault(); if (k === 'Space' && !onB || k.startsWith('Arrow') && !(onB && el.type === 'range' && /Left|Right/.test(k))) e.preventDefault(); if (e.repeat && !(nav && k.startsWith('Arrow'))) return; keys[k] = true; if (!e.ctrlKey && !e.metaKey) inKind('kb');
    if (nav) {                                               // はじめの画面・ひと休み・設定・結果
      if (k === 'ArrowUp' || k === 'KeyW') navMove(-1); else if (k === 'ArrowDown' || k === 'KeyS') navMove(1); else if ((k === 'ArrowLeft' || k === 'ArrowRight') && el.type !== 'range') navMove(k === 'ArrowLeft' ? -1 : 1); else if (k === 'Escape') navBack(); else if (k === 'KeyN') { setSnd(!AU.on, true); toast('音：' + (AU.on ? 'オン' : 'オフ')); } else if (!onB && (k === 'Enter' || k === 'Space')) navMove(0); return;
    }
    if (TALK.L) { if (k === 'Enter' || k === 'NumpadEnter' || k === 'Space' || k === 'KeyE') talkPush(); else if (k === 'Escape' && !document.pointerLockElement) showMenu('pause'); return; }
    if (ST.panel) { panelKey(e); return; } if (!ST.started) return; if (ST.cine && (k === 'Enter' || k === 'NumpadEnter')) { storySkip(); return; }
    if (k === 'KeyM') toggleMap(); else if (k === 'Escape') { if (ST.map) toggleMap(false); else if (!document.pointerLockElement) showMenu('pause'); }
    else if (k === 'KeyH') $('keys').classList.toggle('hidden'); else if (k === 'KeyN') { setSnd(!AU.on, true); toast('音：' + (AU.on ? 'オン' : 'オフ')); }
    else if (ST.mode === 'walk' && !ST.map) walkKey(k); if (KEYA[k] && playing()) IN.push(KEYA[k]);
  });
  addEventListener('keyup', e => { keys[e.code] = false; }); addEventListener('blur', () => { IN.clear(); });
  c.addEventListener('contextmenu', e => e.preventDefault());
  c.addEventListener('mousedown', e => {
    if (TALK.L && !ST.menu) { auStart(); inKind('kb'); if (e.button === 0) talkPush(); return; } if (!playing()) return; auStart(); inKind('kb'); if (document.pointerLockElement === c) { if (e.button === 0) { IN.mA = true; IN.push('atk'); } else if (e.button === 2) IN.mG = true; else if (e.button === 1) { e.preventDefault(); IN.push('swap'); } return; }
    if (IN.noLock) { ST.drag = { x: e.clientX, y: e.clientY, t: performance.now(), b: e.button, m: 0 }; if (e.button === 2) IN.mG = true; } else lock();      // つかめないブラウザーでは、引きずって見まわし、短く押して打つ
  });
  addEventListener('mouseup', e => { if (e.button === 0) IN.mA = false; if (e.button === 2) IN.mG = false; const d = ST.drag; if (d && d.b === 0 && d.m < 6 && performance.now() - d.t < 260) IN.push('atk'); ST.drag = null; });
  addEventListener('mousemove', e => {
    if (!playing() || !(document.pointerLockElement === c || ST.drag)) return; if (ST.skipM > 0) { ST.skipM--; return; }                                   // つかんだ直後の、とびぬけた移動量は捨てる
    const mx = clamp(e.movementX, -200, 200), my = clamp(e.movementY, -200, 200); if (ST.drag) ST.drag.m += Math.abs(mx) + Math.abs(my); inKind('kb'); inLook(mx, my);
  });
  c.addEventListener('wheel', e => { e.preventDefault(); if (playing() && Math.abs(e.deltaY) > 3 && (performance.now() - (IN.whT || 0)) > 160) { IN.whT = performance.now() - (PL.scope ? 90 : 0); IN.push(PL.scope ? (e.deltaY < 0 ? 'zin' : 'zout') : 'wnext'); } }, { passive: false });
  document.addEventListener('pointerlockchange', () => { const was = IN.lk; IN.lk = !!document.pointerLockElement; if (IN.lk) { ST.skipM = 2; IN.lkOk = true; IN.noLock = false; } else { IN.mA = IN.mG = false; if (was && ST.started && !ST.map && !ST.menu && !ST.resOn && !ST.panel && !ST.relock && IN.kind === 'kb') showMenu('pause'); } });
  document.addEventListener('pointerlockerror', lockNg);
  tcInit();
}
function lock() { const c = $('gl'); if (IN.kind !== 'kb') return; if (!c.requestPointerLock) { IN.noLock = true; return; } try { const p = c.requestPointerLock(); if (p && p.catch) p.catch(lockNg); } catch (e) { lockNg(); } }
// マウスをつかめなかったとき：Esc のすぐあとは、ブラウザーが 1.3 秒ほどことわる → 少し待って、もう一度。1 回もつかめないまま 3 回だめなら、引きずって見まわす形にする
function lockNg() {
  const t = performance.now(); if (document.pointerLockElement || t - (IN.lkE || -999) < 60) return; IN.lkE = t; clearTimeout(IN.lkR); if (document.hasFocus()) ST.lockFail = (ST.lockFail || 0) + 1;
  if (!IN.lkOk && ST.lockFail > 2) { if (!IN.noLock) { IN.noLock = true; if (ST.started && !ST.menu) toast('マウスを引きずって、見まわせるよ', '短くおすと「打つ」、長くおすと「ためる・弓を引く」', 6); } return; }
  IN.lkR = setTimeout(() => { if (playing() && IN.kind === 'kb' && !document.pointerLockElement && document.hasFocus()) lock(); }, 1350);
}

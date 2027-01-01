// 操作：キーボード・マウス・ゲームパッド・指を、Unity へ渡す数に直す
//   var N = SHIO.input(cv, { kind(名) 道具が替わった, busy() 遊びの操作を止めるか, menu(), mute(), pick(向き | 'ok') })
//   N.fill(buf, dt) … buf = [左右, 前後, 見まわし右, 見まわし下, 近く遠く, いま押した物, 押している物]。並びは Rules/World.cs の Cmd と同じ
(function (G) {
  'use strict';
  var T = G.SHIO = G.SHIO || {}, BIT = { light: 1, heavy: 2, jump: 4, dodge: 8, lock: 16, kick: 32, blue: 64, center: 128, form: 256, form1: 512, form2: 1024, form3: 2048 };
  var KEY = {
    KeyW: 'up', KeyS: 'down', KeyA: 'left', KeyD: 'right', ArrowUp: 'camU', ArrowDown: 'camD', ArrowLeft: 'camL', ArrowRight: 'camR',
    KeyJ: 'light', KeyZ: 'light', KeyK: 'heavy', KeyX: 'heavy', Space: 'jump', ShiftLeft: 'dodge', ShiftRight: 'dodge', KeyL: 'dodge', KeyC: 'form', Digit1: 'form1', Digit2: 'form2', Digit3: 'form3', KeyR: 'lock', KeyU: 'lock', KeyF: 'kick', KeyE: 'kick', KeyQ: 'blue', KeyV: 'center', Tab: 'center', KeyB: 'blue', Comma: 'camL', Period: 'camR', KeyM: 'mute', Escape: 'menu', KeyP: 'menu', Enter: 'next', NumpadEnter: 'next'
  }, PAD = { 2: 'light', 3: 'heavy', 0: 'jump', 1: 'dodge', 7: 'dodge', 5: 'kick', 4: 'blue', 6: 'form', 11: 'lock', 9: 'menu' }, JU = { left: 'form1', up: 'form2', right: 'form3', down: 'form' };      // 十字：左から右へ、月の満ちる順
  function cl(x, a, b) { return x < a ? a : x > b ? b : x; }

  T.input = function (cv, hook) {
    var D = document, N = { kind: 'key', speed: 1, flip: false, fake: null, pad: false, auto: true, pb: {}, pd: '' }, down = {}, by = {}, hit = {}, look = { x: 0, y: 0, z: 0 }, st = { id: null, x: 0, y: 0, ox: 0, oy: 0, r: 56 }, eyes = {}, pin = 0, mouse = null, was = {}, all = {}, sx = 0, sy = 0, rep = 0, smx = 0, smy = 0, tapT = 0, kx = 0, ky = 0, juW = '';
    // 見まわすキーは、押しはじめゆっくり、押しつづけると速く。放せばすぐ止まる
    function ramp(v, w, dt) { if (!w) return 0; if (v * w <= 0) v = w * .25; return w > 0 ? Math.min(1, v + dt / .30) : Math.max(-1, v - dt / .30); }
    function kind(k) { if (N.kind !== k) { N.kind = k; if (hook.kind) hook.kind(k); } }
    function fire(a) { if (a === 'menu') hook.menu(); else if (a === 'mute') hook.mute(); else hit[a] = 1; }
    function press(a, src) { if (!down[a]) fire(a); down[a] = 1; (by[a] = by[a] || {})[src] = 1; }
    function lift(a, src) { if (!by[a]) return; delete by[a][src]; if (!Object.keys(by[a]).length) delete down[a]; }
    N.press = press; N.lift = lift; N.held = function (a) { return !!down[a]; };
    N.clear = function () { down = {}; by = {}; hit = {}; look.x = look.y = look.z = 0; mouse = null; smx = smy = 0; free = null; edge.x = edge.y = 0; eyes = {}; pin = 0; stick(null); D.querySelectorAll('#pads .dn').forEach(function (b) { b.classList.remove('dn'); }); };
    addEventListener('blur', N.clear); D.addEventListener('visibilitychange', function () { if (D.hidden) N.clear(); }); addEventListener('contextmenu', function (e) { e.preventDefault(); });

    // ---- キーボード ----
    addEventListener('keydown', function (e) {
      if (e.ctrlKey || e.altKey || e.metaKey) return; var a = KEY[e.code]; if (!a) return; if (hook.busy() && /^Arrow/.test(e.code)) a = e.code.slice(5).toLowerCase(); var t = e.target, form = t && /^(INPUT|SELECT|TEXTAREA)$/.test(t.tagName);
      if (a === 'menu' || a === 'mute') { if (!e.repeat) fire(a); e.preventDefault(); return; } if (hook.busy()) { if (form && !/^(Enter|Space|Arrow(Up|Down))$/.test(e.code)) return; if (/^(up|down|left|right)$/.test(a) || /^(Enter|NumpadEnter|Space|KeyJ|KeyZ)$/.test(e.code)) { e.preventDefault(); kind('key'); if (/^(up|down|left|right)$/.test(a)) { down[a] = 1; (by[a] = by[a] || {})['k' + e.code] = 1; } if (hook.pick) hook.pick(/^(up|down|left|right)$/.test(a) ? a : 'ok', e.repeat); } return; }
      if (form) return; e.preventDefault(); if (e.repeat) return; kind('key'); press(a, 'k' + e.code);
    });
    addEventListener('keyup', function (e) { var a = KEY[e.code]; if (a) lift(a, 'k' + e.code); if (/^Arrow/.test(e.code)) lift(e.code.slice(5).toLowerCase(), 'k' + e.code); });

    // ---- 指の出来事（touch…）を、Unity へは渡さない。渡すと、書き出した版では、ふれたとたんにページごと止まる ----
    ['touchstart', 'touchmove', 'touchend', 'touchcancel'].forEach(function (n) { D.addEventListener(n, function (e) { if (e.target === cv) e.stopImmediatePropagation(); }, { capture: true, passive: true }); });

    // ---- マウス：左 = 斬る、右 = 強く斬る、まんなか = ねらう。動かすと見まわす（遊んでいる間は、矢印をつかまえておく。断られたら、引いて見まわす） ----
    N.locked = function () { return D.pointerLockElement === cv; };
    N.grab = function () { if (N.kind !== 'key' || N.noGrab || !cv.requestPointerLock || N.locked()) return; try { var q = cv.requestPointerLock(); if (q && q.catch) q.catch(function () { }); } catch (_) { } }; N.free = function () { if (N.locked()) D.exitPointerLock(); };
    D.addEventListener('pointerlockerror', function () { if (hook.nolock) hook.nolock(); });
    D.addEventListener('pointerlockchange', function () { if (!N.locked()) { mouse = null; if (!hook.busy()) hook.menu(); } });
    // 矢印をつかまえられない所（ほかのアプリの中の画面など）では、押さなくても、動かしたぶんだけ見まわす。画面のはしに寄せると、ゆっくり回りつづける
    var free = null, edge = { x: 0, y: 0 }; function hasi(v, n) { var k = v / n; return k < 0 || k > 1 ? 0 : k < .05 ? -(1 - k / .05) : k > .95 ? (k - .95) / .05 : 0; }
    D.addEventListener('mouseleave', function () { free = null; edge.x = edge.y = 0; });
    D.addEventListener('mousemove', function (e) {
      if (N.locked() || hook.busy()) { free = null; edge.x = edge.y = 0; return; } if (N.kind === 'touch') return; if (e.clientX < 0 || e.clientY < 0 || e.clientX > innerWidth || e.clientY > innerHeight) { free = null; edge.x = edge.y = 0; return; }
      if (free) { look.x += cl(e.clientX - free.x, -120, 120) * .0040; look.y += cl(e.clientY - free.y, -120, 120) * .0040; } free = { x: e.clientX, y: e.clientY }; edge.x = hasi(e.clientX, innerWidth);      // 上下のはしでは、回しつづけない（上を向いたまま、もどらなくなる）
    });
    D.addEventListener('mousemove', function (e) { if (!N.locked() || hook.busy()) return; look.x += cl(e.movementX, -180, 180) * .0025; look.y += cl(e.movementY, -110, 110) * .0025; });
    cv.addEventListener('pointerdown', function (e) {
      if (D.activeElement && D.activeElement !== D.body && D.activeElement.blur) D.activeElement.blur(); if (e.pointerType !== 'mouse') kind('touch'); else kind('key'); if (hook.busy()) return; try { cv.setPointerCapture(e.pointerId); } catch (_) { }
      if (e.pointerType === 'mouse') { if (!N.locked()) N.grab(); if (!mouse) mouse = { x: e.clientX, y: e.clientY, d: 0, b: {} }; var a = ['light', 'lock', 'heavy'][e.button]; if (a) { mouse.b[e.button] = a; press(a, 'm' + e.button); } return; }
      e.preventDefault(); if (st.id === null && e.clientX < innerWidth * 0.42 && e.clientY > innerHeight * 0.24) { st.id = e.pointerId; st.ox = cl(e.clientX, st.r + 14, innerWidth); st.oy = cl(e.clientY, st.r + 14, innerHeight - st.r - 14); st.x = e.clientX; st.y = e.clientY; stick(1); } else { eyes[e.pointerId] = { x: e.clientX, y: e.clientY }; if (e.timeStamp - tapT < 300) { hit.center = 1; tapT = 0; } else tapT = e.timeStamp; }
    });
    // 2 つめのボタンは pointerdown が来ない（まえのボタンが押されたままだと）。mousedown でも見ておく。
    //   マウスの pointerdown では preventDefault をしない：すると、放した時の mouseup も、押している間の mousemove も来なくなる（押しっぱなしになり、弓を放てず、見まわせない）
    cv.addEventListener('mousedown', function (e) { e.preventDefault(); if (hook.busy() || !mouse) return; var a = ['light', 'lock', 'heavy'][e.button]; if (a && !mouse.b[e.button]) { mouse.b[e.button] = a; press(a, 'm' + e.button); } });
    // 放したボタン：窓の外で放した時も、つぎに動いた時に気づく。buttons は 1 左、2 右、4 まんなか
    function hanasu(e) { if (e.pointerType && e.pointerType !== 'mouse') return; [['light', 1], ['lock', 4], ['heavy', 2]].forEach(function (q, i) { if (!(e.buttons & q[1])) { lift(q[0], 'm' + i); if (mouse) delete mouse.b[i]; } }); if (!e.buttons) mouse = null; }
    ['mouseup', 'mousemove', 'pointerup'].forEach(function (n) { addEventListener(n, hanasu); });
    cv.addEventListener('pointermove', function (e) {
      if (e.pointerType === 'mouse') { return; }
      if (e.pointerId === st.id) { st.x = e.clientX; st.y = e.clientY; stick(1); return; } var p = eyes[e.pointerId]; if (!p) return; var L = Object.keys(eyes), mx = e.clientX - p.x, my = e.clientY - p.y; p.x = e.clientX; p.y = e.clientY;
      if (L.length > 1) { var a = eyes[L[0]], b = eyes[L[1]], d = Math.hypot(a.x - b.x, a.y - b.y); if (pin) look.z += (pin - d) * 0.0060; pin = d; look.x += mx * 0.0030; } else { look.x += mx * 0.0082; look.y += my * 0.0078; }
    });
    function up(e) { if (e.pointerType === 'mouse') return; if (e.pointerId === st.id) stick(null); delete eyes[e.pointerId]; pin = 0; } ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(function (n) { cv.addEventListener(n, up); });
    cv.addEventListener('wheel', function (e) { if (hook.busy()) return; e.preventDefault(); look.z += cl(e.deltaY * (e.deltaMode ? 24 : 1), -240, 240) * 0.0011; }, { passive: false });

    // ---- 指：左のスティック。押していないときは、うすく見せておく ----
    var S0 = D.getElementById('stick'), S1 = D.getElementById('knob');
    function home() { if (!S0) return; var r = S0.offsetWidth / 2 || 60; S0.style.left = (r + innerWidth * 0.035) + 'px'; S0.style.top = (innerHeight - r - innerHeight * 0.09) + 'px'; S1.style.transform = 'none'; } N.home = home;
    function stick(on) {
      if (!on) { st.id = null; sx = sy = 0; if (S0) { S0.classList.remove('on'); S0.classList.add('home'); home(); } return; } st.r = (S0 && S0.offsetWidth ? S0.offsetWidth : 120) * 0.46; var dx = st.x - st.ox, dy = st.y - st.oy, l = Math.hypot(dx, dy), m = Math.min(l, st.r); if (l > st.r * 1.6) { st.ox += dx / l * (l - st.r * 1.6); st.oy += dy / l * (l - st.r * 1.6); } var k = cl((m / st.r - 0.14) / 0.72, 0, 1); sx = l > 1 ? dx / l * k : 0; sy = l > 1 ? -dy / l * k : 0;
      if (S0) { S0.classList.remove('home'); S0.classList.add('on'); S0.style.left = st.ox + 'px'; S0.style.top = st.oy + 'px'; S1.style.transform = 'translate(' + (l > 1 ? dx / l * m : 0) + 'px,' + (l > 1 ? dy / l * m : 0) + 'px)'; }
    }
    // 画面のボタン。指がすべって外へ出ても、放すまでは押したまま。ボタンの上から引くと、見まわしもできる
    D.querySelectorAll('[data-a]').forEach(function (b) {
      var a = b.getAttribute('data-a'), id = null, px = 0, py = 0; b.addEventListener('pointerdown', function (e) { if (hook.busy()) return; e.preventDefault(); e.stopPropagation(); if (e.pointerType !== 'mouse') kind('touch'); id = e.pointerId; px = e.clientX; py = e.clientY; try { b.setPointerCapture(id); } catch (_) { } b.classList.add('dn'); press(a, 'b' + a); });
      b.addEventListener('pointermove', function (e) { if (e.pointerId !== id) return; var dx = e.clientX - px, dy = e.clientY - py; if (Math.hypot(dx, dy) > 26) { look.x += dx * 0.0070; look.y += dy * 0.0046; px = e.clientX; py = e.clientY; } });
      function off(e) { if (id === null || e.pointerId !== id) return; id = null; b.classList.remove('dn'); lift(a, 'b' + a); } ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(function (n) { b.addEventListener(n, off); });
    });

    // ---- ゲームパッド ----
    //   ブラウザーが並びを知っている機器（mapping が standard）は、そのまま読む。知らない機器は、番号がずれるので、表で直す。
    //   Windows の Chrome と Edge では、知らない機器の軸は「使いみちの番号」の順にならぶ：2 と 5 が右の棒、9 が十字のボタン、あいた 3 と 4 には引き金が入る。
    //   引き金は、放している時が -1。これを右の棒の上下として読むと、さわらなくても、ずっと上を向く（2026-12-31 に、遊んでいる所で起きた）
    var STD = { r: [2, 3], hat: -1, b: null }, ANDROID = [0, 1, 3, 4, 6, 7, 8, 9, 10, 11, 13, 14], cal = {}, calId = '';
    function kata(g) { if (g.mapping === 'standard') return STD; var n = g.axes.length; return { r: n > 5 ? [2, 5] : [2, 3], hat: n > 9 ? 9 : -1, b: /android|2563.*0526/i.test(g.id || '') ? ANDROID : null }; }
    // 知らない機器の軸は、「放した時に真ん中へもどる」所を見てから読む。はじめから端にいる軸は、引き金とみて、読まない
    function jiku(g, i) { var v = g.axes[i] || 0; if (g.mapping === 'standard') return v; if (calId !== g.id) { calId = g.id; cal = {}; } if (!cal[i]) { if (Math.abs(v) > .9) cal[i] = -1; else if (v !== 0 && Math.abs(v) < .3) cal[i] = 1; else if (v === 0 && g.buttons.some(function (b) { return b.pressed; })) cal[i] = 1; } return cal[i] > 0 ? v : 0; }
    // 十字：上から時計まわりに 8 つ。押していない時は、範囲の外の数か、0（まだ一度も届いていない）
    function juji(g, i) { if (i < 0) return ''; var v = g.axes[i], q = (v + 1) * 3.5, k = Math.round(q); return !(v >= -1.01 && v <= 1.01) || Math.abs(q - k) > .12 ? '' : k === 0 || k === 1 || k === 7 ? 'up' : k === 2 ? 'right' : k === 6 ? 'left' : 'down'; }
    function pads(dt, quiet) {
      N.pb = {}; N.pd = ''; var L = [], g = null, i, any = false; if (!N.padOff) try { L = navigator.getGamepads ? navigator.getGamepads() : []; } catch (e) { }      // 断られることがある（入口の許しが無いとき）
      for (i = 0; i < L.length; i++) if (L[i] && L[i].connected !== false && L[i].buttons && L[i].buttons.length > 9) { g = L[i]; break; } if (!g) { if (N.pad) { N.pad = false; for (i in was) lift(PAD[i], 'p' + i); was = {}; all = {}; if (juW) lift(JU[juW], 'pj'); juW = ''; } return null; } N.pad = true; N.padId = g.id; var KT = kata(g);
      function on(n) { if (n > 11 && KT.hat >= 0) return false; var b = g.buttons[KT.b ? KT.b[n] : n]; return !!b && (b.pressed || b.value > 0.4); } function dead(x, y) { var l = Math.hypot(x, y); if (l < 0.17) return [0, 0]; var k = Math.min(1, (l - 0.17) / 0.72) / l; return [x * k, y * k]; }
      for (i = 0; i < 16; i++) { var w = on(i); if (w && !all[i]) N.pb[i] = 1; all[i] = w; } N.ph = on(0) || on(2); var hx = jiku(g, 0), hy = jiku(g, 1), hj = juji(g, KT.hat), ju = hj || (on(12) ? 'up' : on(13) ? 'down' : on(14) ? 'left' : on(15) ? 'right' : ''); N.pd = hj || (on(12) || hy < -0.6 ? 'up' : on(13) || hy > 0.6 ? 'down' : on(14) || hx < -0.6 ? 'left' : on(15) || hx > 0.6 ? 'right' : ''); if (N.pd || Object.keys(N.pb).length) any = true;
      if (quiet) { if (any) kind('pad'); for (i in PAD) was[i] = on(i); juW = ju; return null; }
      for (i in PAD) { var v = on(i); if (v !== !!was[i]) { was[i] = v; if (v) press(PAD[i], 'p' + i); else lift(PAD[i], 'p' + i); } } if (ju !== juW) { if (juW) lift(JU[juW], 'pj'); if (ju) press(JU[ju], 'pj'); juW = ju; }
      var a = dead(hx, hy), b = dead(jiku(g, KT.r[0]), jiku(g, KT.r[1])); if (a[0] || a[1] || b[0] || b[1]) any = true; if (any) kind('pad'); look.x += b[0] * Math.abs(b[0]) * 2.9 * dt; look.y += b[1] * Math.abs(b[1]) * 1.8 * dt; return a;
    }
    N.menuPad = function (dt) { N.ph = false; pads(dt || 0, true); return N; };

    N.read = function (dt) {
      var p = pads(dt, false), x = (down.right ? 1 : 0) - (down.left ? 1 : 0), y = (down.up ? 1 : 0) - (down.down ? 1 : 0), l = Math.hypot(x, y) || 1, o; x /= l; y /= l; if (p && (p[0] || p[1])) { x = p[0]; y = -p[1]; } if (st.id !== null) { x = sx; y = sy; } kx = ramp(kx, (down.camR ? 1 : 0) - (down.camL ? 1 : 0), dt); ky = ramp(ky, (down.camD ? 1 : 0) - (down.camU ? 1 : 0), dt); look.x += (kx * 2.2 + edge.x * 1.9) * dt; look.y += (ky * 1.3 + edge.y * 1.2) * dt;
      // 押しつづけて連撃：指をつかれさせない
      if (down.light && N.auto) { rep += dt; if (rep > 0.26) { rep -= 0.12; hit.light = 1; } } else rep = 0;
      // ほんの少しなめらかに（手のふるえと、とびとびの動きを消す。のこりは、つぎのコマへ）
      if (hit.center) smx = smy = look.x = look.y = 0; smx += look.x; smy += look.y; var sk = 1 - Math.exp(-dt / .028), ox = smx * sk, oy = smy * sk; smx -= ox; smy -= oy;
      o = { sx: x, sy: y, lx: ox * N.speed, ly: oy * N.speed * (N.flip ? -1 : 1), lz: look.z, hold: down, hit: hit }; hit = {}; look.x = look.y = look.z = 0; if (N.fake) { for (var k in N.fake) if (k !== 'hit') o[k] = N.fake[k]; if (N.fake.hit) { for (k in N.fake.hit) o.hit[k] = 1; N.fake.hit = null; } } return o;
    };
    N.fill = function (b, dt) { b.fill(0); if (hook.busy()) { hit = {}; look.x = look.y = look.z = 0; return; } var o = N.read(dt), h = 0, t = 0, k; for (k in BIT) { if (o.hold[k]) h |= BIT[k]; if (o.hit[k]) t |= BIT[k]; } b[0] = o.sx; b[1] = o.sy; b[2] = o.lx; b[3] = o.ly; b[4] = o.lz; b[5] = t; b[6] = h; };
    addEventListener('resize', function () { if (st.id === null) stick(null); }); stick(null); return N;
  };
})(window);

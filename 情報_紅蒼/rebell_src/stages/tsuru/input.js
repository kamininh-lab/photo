// 操作：キーボード・マウス・ゲームパッド・指を、Unity へ渡す数に直す
//   var N = TSURU.input(cv, { kind(名) 道具が替わった, busy() 遊びの操作を止めるか, menu(), mute(), next() 話を進める, talking() })
//   N.fill(buf, dt) … buf = [左右, 前後, 見まわし右, 見まわし下, 近く遠く, いま押した物, 押している物]。並びは Rules/World.cs の Cmd と同じ
(function (G) {
  'use strict';
  var T = G.TSURU = G.TSURU || {}, BIT = { light: 1, heavy: 2, dodge: 4, yaku: 8, lock: 16 };
  var KEY = {
    KeyW: 'up', ArrowUp: 'up', KeyS: 'down', ArrowDown: 'down', KeyA: 'left', ArrowLeft: 'left', KeyD: 'right', ArrowRight: 'right',
    KeyJ: 'light', KeyZ: 'light', KeyK: 'heavy', KeyC: 'heavy', KeyL: 'dodge', Space: 'dodge', ShiftLeft: 'dodge', KeyI: 'yaku', KeyF: 'yaku', KeyU: 'lock', KeyQ: 'camL', KeyE: 'camR', KeyX: 'skip', KeyM: 'mute', Escape: 'menu', KeyP: 'menu', Enter: 'next', NumpadEnter: 'next'
  }, PAD = { 2: 'light', 3: 'heavy', 0: 'dodge', 1: 'yaku', 5: 'lock', 11: 'lock', 8: 'skip', 9: 'menu' };
  function cl(x, a, b) { return x < a ? a : x > b ? b : x; }

  T.input = function (cv, hook) {
    var D = document, N = { kind: 'key', speed: 1, flip: false, fake: null, pad: false, auto: true, pb: {}, pd: '' }, down = {}, by = {}, hit = {}, look = { x: 0, y: 0, z: 0 }, st = { id: null, x: 0, y: 0, ox: 0, oy: 0, r: 56 }, eyes = {}, pin = 0, mouse = null, was = {}, all = {}, sx = 0, sy = 0, rep = 0;
    function kind(k) { if (N.kind !== k) { N.kind = k; if (hook.kind) hook.kind(k); } }
    function fire(a) { if (a === 'menu') hook.menu(); else if (a === 'mute') hook.mute(); else hit[a] = 1; }
    function press(a, src) { if (!down[a]) fire(a); down[a] = 1; (by[a] = by[a] || {})[src] = 1; }
    function lift(a, src) { if (!by[a]) return; delete by[a][src]; if (!Object.keys(by[a]).length) delete down[a]; }
    N.press = press; N.lift = lift; N.held = function (a) { return !!down[a]; };
    N.clear = function () { down = {}; by = {}; hit = {}; look.x = look.y = look.z = 0; mouse = null; eyes = {}; pin = 0; stick(null); D.querySelectorAll('#pads .dn').forEach(function (b) { b.classList.remove('dn'); }); };
    addEventListener('blur', N.clear); D.addEventListener('visibilitychange', function () { if (D.hidden) N.clear(); }); addEventListener('contextmenu', function (e) { e.preventDefault(); });

    // ---- キーボード ----
    addEventListener('keydown', function (e) {
      if (e.ctrlKey || e.altKey || e.metaKey) return; var a = KEY[e.code]; if (!a) return; var t = e.target, form = t && /^(INPUT|SELECT|TEXTAREA)$/.test(t.tagName);
      if (a === 'menu' || a === 'mute') { if (!e.repeat) fire(a); e.preventDefault(); return; } if (hook.busy()) { if (form && !/^(Enter|Space|Arrow(Up|Down))$/.test(e.code)) return; if (/^(up|down|left|right)$/.test(a) || /^(Enter|NumpadEnter|Space|KeyJ|KeyZ)$/.test(e.code)) { e.preventDefault(); kind('key'); if (/^(up|down|left|right)$/.test(a)) { down[a] = 1; (by[a] = by[a] || {})['k' + e.code] = 1; } if (hook.pick) hook.pick(/^(up|down|left|right)$/.test(a) ? a : 'ok', e.repeat); } else if (a === 'skip') { e.preventDefault(); kind('key'); down.skip = 1; (by.skip = by.skip || {})['k' + e.code] = 1; } return; }
      if (form) return; e.preventDefault(); if (e.repeat) return; kind('key'); press(a, 'k' + e.code);
    });
    addEventListener('keyup', function (e) { var a = KEY[e.code]; if (a) lift(a, 'k' + e.code); });

    // ---- 指の出来事（touch…）を、Unity へは渡さない。渡すと、書き出した版では、ふれたとたんにページごと止まる ----
    ['touchstart', 'touchmove', 'touchend', 'touchcancel'].forEach(function (n) { D.addEventListener(n, function (e) { if (e.target === cv) e.stopImmediatePropagation(); }, { capture: true, passive: true }); });

    // ---- マウス：左 = 札、右 = 大札、まんなか = 役。引くと見まわす。ホイールで近く・遠く ----
    // 押しているボタンは e.buttons で見る。pointerdown で preventDefault すると、ブラウザーは mousedown も mouseup も出さないので、mouseup で放すと、押されたままになる
    var MB = [[1, 'light', 'm0'], [2, 'heavy', 'm2'], [4, 'yaku', 'm1']];
    function msync(b) { MB.forEach(function (m) { var on = !!(by[m[1]] && by[m[1]][m[2]]); if (b & m[0]) { if (!on && !hook.busy()) press(m[1], m[2]); } else if (on) lift(m[1], m[2]); }); if (!b) mouse = null; }
    cv.addEventListener('pointerdown', function (e) {
      if (D.activeElement && D.activeElement !== D.body && D.activeElement.blur) D.activeElement.blur(); if (e.pointerType !== 'mouse') kind('touch'); else kind('key'); if (hook.busy()) return; try { cv.setPointerCapture(e.pointerId); } catch (_) { }
      if (e.pointerType === 'mouse') { e.preventDefault(); if (!mouse) mouse = { x: e.clientX, y: e.clientY, d: 0 }; msync(e.buttons); return; }
      e.preventDefault(); if (st.id === null && e.clientX < innerWidth * 0.42 && e.clientY > innerHeight * 0.24) { st.id = e.pointerId; st.ox = cl(e.clientX, st.r + 14, innerWidth); st.oy = cl(e.clientY, st.r + 14, innerHeight - st.r - 14); st.x = e.clientX; st.y = e.clientY; stick(1); } else eyes[e.pointerId] = { x: e.clientX, y: e.clientY };
    });
    // 2 つめのボタンは pointermove で来る。放した知らせを取りこぼしても（窓の外で放した時など）、つぎに動いた時に e.buttons で直る
    ['pointermove', 'pointerup', 'pointercancel'].forEach(function (n) { addEventListener(n, function (e) { if (e.pointerType === 'mouse' && mouse) msync(n === 'pointercancel' ? 0 : e.buttons); }, true); });
    cv.addEventListener('pointermove', function (e) {
      if (e.pointerType === 'mouse') { if (!mouse || !e.buttons) return; var dx = e.clientX - mouse.x, dy = e.clientY - mouse.y; mouse.d += Math.abs(dx) + Math.abs(dy); mouse.x = e.clientX; mouse.y = e.clientY; if (mouse.d > 6) { look.x += dx * 0.0052; look.y += dy * 0.0036; } return; }
      if (e.pointerId === st.id) { st.x = e.clientX; st.y = e.clientY; stick(1); return; } var p = eyes[e.pointerId]; if (!p) return; var L = Object.keys(eyes), mx = e.clientX - p.x, my = e.clientY - p.y; p.x = e.clientX; p.y = e.clientY;
      if (L.length > 1) { var a = eyes[L[0]], b = eyes[L[1]], d = Math.hypot(a.x - b.x, a.y - b.y); if (pin) look.z += (pin - d) * 0.0060; pin = d; look.x += mx * 0.0030; } else { look.x += mx * 0.0082; look.y += my * 0.0052; }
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
    function pads(dt, quiet) {
      N.pb = {}; N.pd = ''; var L = [], g = null, i, any = false; try { L = navigator.getGamepads ? navigator.getGamepads() : []; } catch (e) { }      // 断られることがある（入口の許しが無いとき）
      for (i = 0; i < L.length; i++) if (L[i] && L[i].connected !== false && L[i].buttons && L[i].buttons.length > 9) { g = L[i]; break; } if (!g) { if (N.pad) { N.pad = false; for (i in was) lift(PAD[i], 'p' + i); was = {}; all = {}; } return null; } N.pad = true;
      function on(n) { var b = g.buttons[n]; return !!b && (b.pressed || b.value > 0.4); } function dead(x, y) { var l = Math.hypot(x, y); if (l < 0.17) return [0, 0]; var k = Math.min(1, (l - 0.17) / 0.72) / l; return [x * k, y * k]; }
      for (i = 0; i < 16; i++) { var w = on(i); if (w && !all[i]) N.pb[i] = 1; all[i] = w; } N.ph = on(0) || on(2); var hx = g.axes[0] || 0, hy = g.axes[1] || 0; N.pd = on(12) || hy < -0.6 ? 'up' : on(13) || hy > 0.6 ? 'down' : on(14) || hx < -0.6 ? 'left' : on(15) || hx > 0.6 ? 'right' : ''; if (N.pd || Object.keys(N.pb).length) any = true;
      if (quiet) { if (any) kind('pad'); for (i in PAD) was[i] = on(i); if (on(8)) { down.skip = 1; (by.skip = by.skip || {}).p8 = 1; } else lift('skip', 'p8'); return null; }
      for (i in PAD) { var v = on(i); if (v !== !!was[i]) { was[i] = v; if (v) press(PAD[i], 'p' + i); else lift(PAD[i], 'p' + i); } }
      var a = dead(hx, hy), b = dead(g.axes[2] || 0, g.axes[3] || 0); if (a[0] || a[1] || b[0] || b[1]) any = true; if (any) kind('pad'); look.x += b[0] * Math.abs(b[0]) * 2.9 * dt; look.y += b[1] * Math.abs(b[1]) * 1.8 * dt; return a;
    }
    N.menuPad = function (dt) { N.ph = false; pads(dt || 0, true); return N; };

    N.read = function (dt) {
      var p = pads(dt, false), x = (down.right ? 1 : 0) - (down.left ? 1 : 0), y = (down.up ? 1 : 0) - (down.down ? 1 : 0), l = Math.hypot(x, y) || 1, o; x /= l; y /= l; if (p && (p[0] || p[1])) { x = p[0]; y = -p[1]; } if (st.id !== null) { x = sx; y = sy; } look.x += ((down.camR ? 1 : 0) - (down.camL ? 1 : 0)) * 2.4 * dt;
      // 押しつづけて連撃：指をつかれさせない
      if (down.light && N.auto) { rep += dt; if (rep > 0.26) { rep -= 0.12; hit.light = 1; } } else rep = 0;
      o = { sx: x, sy: y, lx: look.x * N.speed, ly: look.y * N.speed * (N.flip ? -1 : 1), lz: look.z, hold: down, hit: hit }; hit = {}; look.x = look.y = look.z = 0; if (N.fake) { for (var k in N.fake) if (k !== 'hit') o[k] = N.fake[k]; if (N.fake.hit) { for (k in N.fake.hit) o.hit[k] = 1; N.fake.hit = null; } } return o;
    };
    N.fill = function (b, dt) { b.fill(0); if (hook.busy()) { hit = {}; look.x = look.y = look.z = 0; return; } var o = N.read(dt), h = 0, t = 0, k; for (k in BIT) { if (o.hold[k]) h |= BIT[k]; if (o.hit[k]) t |= BIT[k]; } b[0] = o.sx; b[1] = o.sy; b[2] = o.lx; b[3] = o.ly; b[4] = o.lz; b[5] = t; b[6] = h; };
    addEventListener('resize', function () { if (st.id === null) stick(null); }); stick(null); return N;
  };
})(window);

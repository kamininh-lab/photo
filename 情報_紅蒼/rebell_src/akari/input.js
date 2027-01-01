// 操作：キーボード・マウス・ゲームパッド・指を、Unity へ渡す数に直す
//   var N = AKARI.input(cv, { kind(名) 道具が替わった, busy() 遊びの操作を止めるか, menu(), mute(), next() つぎへ, pick(向き | 'ok') })
//   N.fill(buf, dt) … buf = [左右, 前後, 見まわし右, 見まわし下, －, いま押した物, 押している物]。印の並びは Boot.cs の TATAMU・FUE・MAE と同じ
(function (G) {
  'use strict';
  var T = G.AKARI = G.AKARI || {}, BIT = { tatamu: 1, fue: 2, mae: 4 };
  var KEY = { KeyW: 'up', KeyS: 'down', KeyA: 'left', KeyD: 'right', ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right', Space: 'tatamu', KeyJ: 'tatamu', ShiftLeft: 'tatamu', KeyF: 'fue', KeyK: 'fue', KeyE: 'fue', KeyC: 'mae', KeyV: 'mae', KeyM: 'mute', Escape: 'menu', KeyP: 'menu', Enter: 'next', NumpadEnter: 'next' };
  var PAD = { 0: 'tatamu', 7: 'tatamu', 5: 'tatamu', 2: 'fue', 1: 'fue', 11: 'mae', 9: 'menu' };
  function cl(x, a, b) { return x < a ? a : x > b ? b : x; }
  T.input = function (cv, hook) {
    var D = document, N = { kind: 'key', flip: false, pad: false, pb: {}, pd: '', fake: null }, down = {}, by = {}, hit = {}, lx = 0, ly = 0, st = { id: null, x: 0, y: 0, ox: 0, oy: 0, r: 56 }, eyes = {}, mouse = null, was = {}, all = {}, sx = 0, sy = 0, ax = 0, ay = 0, padA = null;
    function kind(k) { if (N.kind !== k) { N.kind = k; if (hook.kind) hook.kind(k); } }
    function fire(a) { if (a === 'menu') hook.menu(); else if (a === 'mute') hook.mute(); else if (a === 'next') hook.next(); else hit[a] = 1; }
    function press(a, src) { if (!down[a]) fire(a); down[a] = 1; (by[a] = by[a] || {})[src] = 1; }
    function lift(a, src) { if (!by[a]) return; delete by[a][src]; if (!Object.keys(by[a]).length) delete down[a]; }
    N.clear = function () { down = {}; by = {}; hit = {}; lx = ly = 0; mouse = null; eyes = {}; padA = null; stick(null); D.querySelectorAll('#pads .dn').forEach(function (b) { b.classList.remove('dn'); }); };
    addEventListener('blur', N.clear); D.addEventListener('visibilitychange', function () { if (D.hidden) N.clear(); }); addEventListener('contextmenu', function (e) { e.preventDefault(); });

    // ---- キーボード
    addEventListener('keydown', function (e) {
      if (e.ctrlKey || e.altKey || e.metaKey) return; var a = KEY[e.code]; if (!a) return; e.preventDefault(); kind('key'); if (a === 'menu' || a === 'mute') { if (!e.repeat) fire(a); return; }
      if (hook.busy()) { if (/^(up|down|left|right)$/.test(a)) { down[a] = 1; (by[a] = by[a] || {})['k' + e.code] = 1; if (hook.pick) hook.pick(a); } else if (!e.repeat && /^(Enter|NumpadEnter|Space|KeyJ)$/.test(e.code)) { if (hook.pick) hook.pick('ok'); } return; }
      if (!e.repeat) press(a, 'k' + e.code);
    });
    addEventListener('keyup', function (e) { var a = KEY[e.code]; if (a) lift(a, 'k' + e.code); });

    // ---- 指の出来事（touch…）を、Unity へは渡さない。渡すと、書き出した版では、ふれたとたんにページごと止まる
    ['touchstart', 'touchmove', 'touchend', 'touchcancel'].forEach(function (n) { D.addEventListener(n, function (e) { if (e.target === cv) e.stopImmediatePropagation(); }, { capture: true, passive: true }); });

    // ---- マウス：おしたまま動かして、見まわす。指：左でむき、ほかで見まわす
    cv.addEventListener('pointerdown', function (e) {
      if (D.activeElement && D.activeElement !== D.body && D.activeElement.blur) D.activeElement.blur(); kind(e.pointerType === 'mouse' ? 'key' : 'touch'); if (hook.busy()) return; try { cv.setPointerCapture(e.pointerId); } catch (_) { }
      if (e.pointerType === 'mouse') { mouse = { x: e.clientX, y: e.clientY }; return; } e.preventDefault();
      if (st.id === null && e.clientX < innerWidth * .42 && e.clientY > innerHeight * .28) { st.id = e.pointerId; st.ox = cl(e.clientX, st.r + 14, innerWidth); st.oy = cl(e.clientY, st.r + 14, innerHeight - st.r - 14); st.x = e.clientX; st.y = e.clientY; stick(1); } else eyes[e.pointerId] = { x: e.clientX, y: e.clientY };
    });
    addEventListener('mousemove', function (e) { if (!mouse) return; if (!e.buttons) { mouse = null; return; } lx += (e.clientX - mouse.x) * .0042; ly += (e.clientY - mouse.y) * .0036; mouse.x = e.clientX; mouse.y = e.clientY; }); addEventListener('mouseup', function (e) { if (!e.buttons) mouse = null; });
    cv.addEventListener('pointermove', function (e) { if (e.pointerType === 'mouse') return; if (e.pointerId === st.id) { st.x = e.clientX; st.y = e.clientY; stick(1); return; } var p = eyes[e.pointerId]; if (!p) return; lx += (e.clientX - p.x) * .0070; ly += (e.clientY - p.y) * .0060; p.x = e.clientX; p.y = e.clientY; });
    function up(e) { if (e.pointerType === 'mouse') return; if (e.pointerId === st.id) stick(null); delete eyes[e.pointerId]; } ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(function (n) { cv.addEventListener(n, up); });
    var S0 = D.getElementById('stick'), S1 = D.getElementById('knob');
    function home() { var r = S0.offsetWidth / 2 || 60; S0.style.left = (r + innerWidth * .035) + 'px'; S0.style.top = (innerHeight - r - innerHeight * .08) + 'px'; S1.style.transform = 'none'; } N.home = home;
    function stick(on) {
      if (!on) { st.id = null; sx = sy = 0; S0.classList.remove('on'); home(); return; } st.r = (S0.offsetWidth || 120) * .46; var dx = st.x - st.ox, dy = st.y - st.oy, l = Math.hypot(dx, dy), m = Math.min(l, st.r), k; if (l > st.r * 1.5) { st.ox += dx / l * (l - st.r * 1.5); st.oy += dy / l * (l - st.r * 1.5); } k = cl((m / st.r - .12) / .8, 0, 1); k *= k * .4 + .6; sx = l > 1 ? dx / l * k : 0; sy = l > 1 ? -dy / l * k : 0;
      S0.classList.add('on'); S0.style.left = st.ox + 'px'; S0.style.top = st.oy + 'px'; S1.style.transform = 'translate(' + (l > 1 ? dx / l * m : 0) + 'px,' + (l > 1 ? dy / l * m : 0) + 'px)';
    }
    D.querySelectorAll('[data-a]').forEach(function (b) {
      var a = b.getAttribute('data-a'), id = null; b.addEventListener('pointerdown', function (e) { if (hook.busy()) return; e.preventDefault(); e.stopPropagation(); if (e.pointerType !== 'mouse') kind('touch'); id = e.pointerId; try { b.setPointerCapture(id); } catch (_) { } b.classList.add('dn'); press(a, 'b' + a); });
      function off(e) { if (id === null || e.pointerId !== id) return; id = null; b.classList.remove('dn'); lift(a, 'b' + a); } ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(function (n) { b.addEventListener(n, off); });
    });

    // ---- ゲームパッド。並びの分からない機器（mapping が standard でない）は、左の棒と、はじめの二つのボタンだけ使う（ほかは番号がずれ、引き金を棒と読みちがえる）
    function dead(x, y) { var l = Math.hypot(x, y); if (l < .17) return [0, 0]; var k = Math.min(1, (l - .17) / .74) / l; return [x * k, y * k]; }
    N.pads = function (dt, quiet) {
      N.pb = {}; N.pd = ''; var L = [], g = null, i, any = false, std; try { L = navigator.getGamepads ? navigator.getGamepads() : []; } catch (e) { } for (i = 0; i < L.length; i++) if (L[i] && L[i].connected !== false && L[i].buttons && L[i].buttons.length > 3) { g = L[i]; break; }
      padA = null; if (!g) { if (N.pad) { N.pad = false; for (i in was) lift(PAD[i], 'p' + i); was = {}; all = {}; } return; } N.pad = true; std = g.mapping === 'standard'; function on(n) { if (!std && n > 2) return false; var b = g.buttons[n]; return !!b && (b.pressed || b.value > .4); }
      for (i = 0; i < 16; i++) { var w = on(i); if (w && !all[i]) { N.pb[i] = 1; any = true; } all[i] = w; } var a = dead(g.axes[0] || 0, g.axes[1] || 0); N.pd = on(12) || a[1] < -.55 ? 'up' : on(13) || a[1] > .55 ? 'down' : on(14) || a[0] < -.55 ? 'left' : on(15) || a[0] > .55 ? 'right' : ''; if (any || N.pd) kind('pad');
      if (quiet) { for (i in PAD) { if (was[i]) lift(PAD[i], 'p' + i); was[i] = on(i); } return; }
      for (i in PAD) { var v = on(i); if (v !== !!was[i]) { was[i] = v; if (v) press(PAD[i], 'p' + i); else lift(PAD[i], 'p' + i); } }
      if (std) { var r = dead(g.axes[2] || 0, g.axes[3] || 0); lx += r[0] * Math.abs(r[0]) * 2.6 * dt; ly += r[1] * Math.abs(r[1]) * 1.6 * dt; if (on(14)) a[0] = -1; if (on(15)) a[0] = 1; if (on(12)) a[1] = -1; if (on(13)) a[1] = 1; } if (a[0] || a[1]) padA = a;
    };
    N.fill = function (b, dt) {
      b.fill(0); if (hook.busy()) { hit = {}; lx = ly = 0; return; } N.pads(dt, false); if (hook.busy()) { hit = {}; return; }
      var x = (down.right ? 1 : 0) - (down.left ? 1 : 0), y = (down.up ? 1 : 0) - (down.down ? 1 : 0), h = 0, t = 0, k; ax += (x - ax) * Math.min(1, dt * 9); ay += (y - ay) * Math.min(1, dt * 9); x = ax; y = ay; if (padA) { x = padA[0]; y = -padA[1]; } if (st.id !== null) { x = sx; y = sy; } if (N.flip) y = -y;
      for (k in BIT) { if (down[k]) h |= BIT[k]; if (hit[k]) t |= BIT[k]; } b[0] = x; b[1] = y; b[2] = lx; b[3] = ly; b[5] = t; b[6] = h; hit = {}; lx = ly = 0; if (N.fake) N.fake(b);
    };
    addEventListener('resize', function () { if (st.id === null) stick(null); }); stick(null); return N;
  };
})(window);

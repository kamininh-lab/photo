// 操作：キーボード・マウス・ゲームパッド・指を、Unity へ渡す数に直す
//   var N = KAERI.input(cv, { kind(名), busy(), menu(), mute(), next(), pick(向き | 'ok', くり返しか) })
//   N.fill(buf, dt) … buf = [左右, 上下, いま押した物, 押している物]。印は 1 加速、2 横転、4 膜（Boot.cs と同じ）
(function (G) {
  'use strict';
  var T = G.KAERI = G.KAERI || {}, BIT = { kasoku: 1, yoko: 2, maku: 4 };
  var KEY = { KeyW: 'up', KeyS: 'down', KeyA: 'left', KeyD: 'right', ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right', Space: 'kasoku', ShiftLeft: 'kasoku', ShiftRight: 'kasoku', KeyJ: 'yoko', KeyX: 'yoko', KeyQ: 'yoko', KeyK: 'maku', KeyC: 'maku', KeyE: 'maku', KeyM: 'mute', Escape: 'menu', KeyP: 'menu', Enter: 'next', NumpadEnter: 'next' };
  var PAD = { 0: 'kasoku', 7: 'kasoku', 2: 'yoko', 4: 'yoko', 5: 'yoko', 1: 'maku', 6: 'maku', 9: 'menu' };
  function cl(x, a, b) { return x < a ? a : x > b ? b : x; }
  T.input = function (cv, hook) {
    var D = document, N = { kind: 'key', flip: false, fake: null, pad: false, pb: {}, pd: '' }, down = {}, by = {}, hit = {}, st = { id: null, x: 0, y: 0, ox: 0, oy: 0, r: 56 }, sx = 0, sy = 0, was = {}, all = {}, mo = null, moT = 0, kx = 0, ky = 0;
    function kind(k) { if (N.kind !== k) { N.kind = k; if (hook.kind) hook.kind(k); } }
    function press(a, src) { if (!down[a]) { if (a === 'menu') hook.menu(); else if (a === 'mute') hook.mute(); else if (a === 'next') hook.next(); else hit[a] = 1; } down[a] = 1; (by[a] = by[a] || {})[src] = 1; }
    function lift(a, src) { if (!by[a]) return; delete by[a][src]; if (!Object.keys(by[a]).length) delete down[a]; }
    N.press = press; N.lift = lift; N.held = function (a) { return !!down[a]; }; N.clear = function () { down = {}; by = {}; hit = {}; stick(null); kx = ky = 0; D.querySelectorAll('#pads .dn').forEach(function (b) { b.classList.remove('dn'); }); };
    addEventListener('blur', N.clear); D.addEventListener('visibilitychange', function () { if (D.hidden) N.clear(); }); addEventListener('contextmenu', function (e) { e.preventDefault(); });
    // ---- キーボード ----
    addEventListener('keydown', function (e) {
      if (e.ctrlKey || e.altKey || e.metaKey) return; var a = KEY[e.code]; if (!a) return; e.preventDefault(); if (a === 'menu' || a === 'mute') { if (!e.repeat) { if (a === 'menu') hook.menu(); else hook.mute(); } return; }
      if (hook.busy()) { kind('key'); if (/^(up|down|left|right)$/.test(a)) hook.pick(a, e.repeat); else if (/^(Enter|NumpadEnter|Space|KeyJ|KeyX)$/.test(e.code)) hook.pick('ok', e.repeat); return; } if (e.repeat) return; kind('key'); if (/^(up|down|left|right)$/.test(a)) mo = null; press(a, 'k' + e.code);
    });
    addEventListener('keyup', function (e) { var a = KEY[e.code]; if (a) lift(a, 'k' + e.code); });
    // 指の出来事（touch…）は、Unity へ渡さない。渡すと、書き出した版では、ふれたとたんにページごと止まる
    ['touchstart', 'touchmove', 'touchend', 'touchcancel'].forEach(function (n) { D.addEventListener(n, function (e) { if (e.target === cv) e.stopImmediatePropagation(); }, { capture: true, passive: true }); });
    // ---- マウス：船が、矢印の方へ寄っていく。左 = 横転、右 = 膜 ----
    addEventListener('mousemove', function (e) { if (N.kind === 'touch' && performance.now() - N.touchT < 900) return; if (Math.abs(e.movementX) + Math.abs(e.movementY) < 1) return; if (!mo) { moT += Math.abs(e.movementX) + Math.abs(e.movementY); if (moT < 24) return; moT = 0; if (Object.keys(down).some(function (k) { return /^(up|down|left|right)$/.test(k); })) return; } mo = { x: e.clientX, y: e.clientY }; if (!hook.busy()) kind('key'); });
    D.addEventListener('mouseleave', function () { mo = null; });
    cv.addEventListener('pointerdown', function (e) {
      if (e.pointerType === 'mouse') { kind('key'); if (hook.busy()) return; var a = ['yoko', 'kasoku', 'maku'][e.button]; if (a) press(a, 'm' + e.button); return; } N.touchT = performance.now(); kind('touch'); if (hook.busy()) return; e.preventDefault(); try { cv.setPointerCapture(e.pointerId); } catch (_) { }
      if (st.id === null && e.clientX < innerWidth * .55) { st.id = e.pointerId; st.ox = cl(e.clientX, st.r + 14, innerWidth); st.oy = cl(e.clientY, st.r + 14, innerHeight - st.r - 14); st.x = e.clientX; st.y = e.clientY; stick(1); }
    });
    cv.addEventListener('mousedown', function (e) { e.preventDefault(); if (hook.busy()) return; var a = ['yoko', 'kasoku', 'maku'][e.button]; if (a) press(a, 'm' + e.button); });      // 2 つめのボタンは pointerdown が来ない
    ['mouseup', 'mousemove', 'pointerup'].forEach(function (n) { addEventListener(n, function (e) { if (e.pointerType && e.pointerType !== 'mouse') return; [['yoko', 1, 0], ['kasoku', 4, 1], ['maku', 2, 2]].forEach(function (q) { if (!(e.buttons & q[1])) lift(q[0], 'm' + q[2]); }); }); });
    cv.addEventListener('pointermove', function (e) { if (e.pointerId === st.id) { st.x = e.clientX; st.y = e.clientY; stick(1); } });
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(function (n) { cv.addEventListener(n, function (e) { N.touchT = performance.now(); if (e.pointerId === st.id) stick(null); }); });
    // ---- 指の輪とボタン ----
    var S0 = D.getElementById('stick'), S1 = D.getElementById('knob'); function home() { var r = S0.offsetWidth / 2 || 60; S0.style.left = (r + innerWidth * .05) + 'px'; S0.style.top = (innerHeight - r - innerHeight * .1) + 'px'; S1.style.transform = 'none'; } N.home = home;
    function stick(on) { if (!on) { st.id = null; sx = sy = 0; S0.classList.add('home'); home(); return; } st.r = (S0.offsetWidth || 120) * .44; var dx = st.x - st.ox, dy = st.y - st.oy, l = Math.hypot(dx, dy), m = Math.min(l, st.r); if (l > st.r * 1.5) { st.ox += dx / l * (l - st.r * 1.5); st.oy += dy / l * (l - st.r * 1.5); } var k = cl((m / st.r - .1) / .75, 0, 1); sx = l > 1 ? dx / l * k : 0; sy = l > 1 ? -dy / l * k : 0; S0.classList.remove('home'); S0.style.left = st.ox + 'px'; S0.style.top = st.oy + 'px'; S1.style.transform = 'translate(' + (l > 1 ? dx / l * m : 0) + 'px,' + (l > 1 ? dy / l * m : 0) + 'px)'; }
    D.querySelectorAll('[data-a]').forEach(function (b) { var a = b.getAttribute('data-a'), id = null; b.addEventListener('pointerdown', function (e) { if (hook.busy()) return; e.preventDefault(); e.stopPropagation(); N.touchT = performance.now(); if (e.pointerType !== 'mouse') kind('touch'); id = e.pointerId; try { b.setPointerCapture(id); } catch (_) { } b.classList.add('dn'); press(a, 'b' + a); }); function off(e) { if (id === null || e.pointerId !== id) return; id = null; b.classList.remove('dn'); lift(a, 'b' + a); } ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(function (n) { b.addEventListener(n, off); }); });
    // ---- ゲームパッド（並びを知らない機器は、軸の番号がずれる。引き金は放している時が -1 なので、棒として読まない） ----
    var ANDROID = [0, 1, 3, 4, 6, 7, 8, 9, 10, 11, 13, 14], cal = {}, calId = '';
    function jiku(g, i) { var v = g.axes[i] || 0; if (g.mapping === 'standard') return v; if (calId !== g.id) { calId = g.id; cal = {}; } if (!cal[i]) { if (Math.abs(v) > .9) cal[i] = -1; else if (v !== 0 && Math.abs(v) < .3) cal[i] = 1; else if (v === 0 && g.buttons.some(function (b) { return b.pressed; })) cal[i] = 1; } return cal[i] > 0 ? v : 0; }
    function juji(g, i) { if (i < 0) return ''; var v = g.axes[i], q = (v + 1) * 3.5, k = Math.round(q); return !(v >= -1.01 && v <= 1.01) || Math.abs(q - k) > .12 ? '' : k === 0 || k === 1 || k === 7 ? 'up' : k === 2 ? 'right' : k === 6 ? 'left' : 'down'; }
    function pads(quiet) {
      N.pb = {}; N.pd = ''; var L = [], g = null, i, any = false; if (!N.padOff) try { L = navigator.getGamepads ? navigator.getGamepads() : []; } catch (e) { } for (i = 0; i < L.length; i++) if (L[i] && L[i].connected !== false && L[i].buttons && L[i].buttons.length > 9) { g = L[i]; break; } if (!g) { if (N.pad) { N.pad = false; for (i in was) lift(PAD[i], 'p' + i); was = {}; all = {}; } return null; } N.pad = true; N.padId = g.id;
      var std = g.mapping === 'standard', hat = !std && g.axes.length > 9 ? 9 : -1, map = !std && /android|2563.*0526/i.test(g.id || '') ? ANDROID : null; function on(n) { if (n > 11 && hat >= 0) return false; var b = g.buttons[map ? map[n] : n]; return !!b && (b.pressed || b.value > .4); }
      for (i = 0; i < 16; i++) { var w = on(i); if (w && !all[i]) N.pb[i] = 1; all[i] = w; } var hx = jiku(g, 0), hy = jiku(g, 1), d = juji(g, hat) || (on(12) ? 'up' : on(13) ? 'down' : on(14) ? 'left' : on(15) ? 'right' : ''); N.pd = d || (hy < -.6 ? 'up' : hy > .6 ? 'down' : hx < -.6 ? 'left' : hx > .6 ? 'right' : ''); if (N.pd || Object.keys(N.pb).length) any = true;
      if (quiet) { if (any) kind('pad'); for (i in PAD) was[i] = on(i); return null; } for (i in PAD) { var v = on(i); if (v !== !!was[i]) { was[i] = v; if (v) press(PAD[i], 'p' + i); else lift(PAD[i], 'p' + i); } }
      var l = Math.hypot(hx, hy), a = [0, 0]; if (l > .14) { var k = Math.min(1, (l - .14) / .76) / l; a = [hx * k, hy * k]; } else if (d) a = [d === 'left' ? -1 : d === 'right' ? 1 : 0, d === 'up' ? -1 : d === 'down' ? 1 : 0]; if (a[0] || a[1]) any = true; if (any) { kind('pad'); mo = null; } return a;
    }
    N.menuPad = function () { pads(true); return N; };
    N.fill = function (b, dt) {
      b.fill(0); if (hook.busy()) { hit = {}; return; } var p = pads(false), x = (down.right ? 1 : 0) - (down.left ? 1 : 0), y = (down.up ? 1 : 0) - (down.down ? 1 : 0), l = Math.hypot(x, y) || 1, q = 1 - Math.exp(-dt / .05), h = 0, t = 0, k; x /= l; y /= l; if (!x && !y) { kx = ky = 0; } else { kx += (x - kx) * q; ky += (y - ky) * q; x = kx; y = ky; } if (p && (p[0] || p[1])) { x = p[0]; y = -p[1]; } if (st.id !== null) { x = sx; y = sy; }
      if (!x && !y && mo && N.kind === 'key' && T.last) { var ax = (mo.x / innerWidth - T.last[11]) * innerWidth / innerHeight, ay = T.last[12] - mo.y / innerHeight, r = Math.hypot(ax, ay); if (r > .02) { var g = Math.min(1, (r - .02) / .26) / r; x = ax * g; y = ay * g; } }
      if (N.flip) y = -y; for (k in BIT) { if (down[k]) h |= BIT[k]; if (hit[k]) t |= BIT[k]; } hit = {}; b[0] = x; b[1] = y; b[2] = t; b[3] = h; if (N.fake) N.fake(b);
    };
    addEventListener('resize', function () { if (st.id === null) stick(null); }); stick(null); return N;
  };
})(window);

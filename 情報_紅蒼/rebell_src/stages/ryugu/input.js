// 操作：キーボード・マウス・ゲームパッド・指を、Unity へ渡す数に直す（もとは stages/hiroba/input.js）
//   var N = RYUGU.input(cv, { kind(名前) 使っている道具が替わった, busy() 画面の操作を止めるか, menu(), mute() })
//   N.fill(b, dt) … b = [左右, 前後, 見まわし右, 見まわし下, 近く遠く, 押している物, いま押した物, 道具] を書く。並びは Assets/Ryugu/Scripts/Web/Web.cs の Key と同じ
(function (G) {
  'use strict';
  var R = G.RYUGU = G.RYUGU || {}, BIT = { stroke: 1, act: 2, swap: 4, rise: 8, sink: 16, menu: 32, look: 64 }, KINDS = { key: 0, pad: 1, touch: 2 };
  var KEY = {
    KeyW: 'up', ArrowUp: 'up', KeyS: 'down', ArrowDown: 'down', KeyA: 'left', ArrowLeft: 'left', KeyD: 'right', ArrowRight: 'right',
    Space: 'stroke', KeyJ: 'stroke', KeyZ: 'stroke', KeyL: 'act', KeyK: 'act', KeyX: 'act', KeyQ: 'swap', KeyE: 'swap', KeyR: 'rise', KeyF: 'sink', KeyC: 'sink', KeyM: 'mute', Escape: 'menu', KeyP: 'menu'
  }, PAD = { 0: 'stroke', 2: 'act', 1: 'act', 4: 'swap', 5: 'swap', 7: 'rise', 6: 'sink', 9: 'menu' };
  function cl(x, a, b) { return x < a ? a : x > b ? b : x; }

  R.input = function (cv, hook) {
    var D = document, N = { kind: 'key', speed: 1, flip: false, fake: null, pad: false }, down = {}, by = {}, hit = {}, look = { x: 0, y: 0, z: 0 }, st = { id: null, x: 0, y: 0, ox: 0, oy: 0, r: 56 }, eyes = {}, pin = 0, mouse = null, was = {}, sx = 0, sy = 0;
    function kind(k) { if (N.kind !== k) { N.kind = k; hook.kind && hook.kind(k); } }
    function fire(a) { if (a === 'menu') hook.menu(); else if (a === 'mute') hook.mute(); else hit[a] = 1; }
    function press(a, src) { if (!down[a]) fire(a); down[a] = 1; (by[a] = by[a] || {})[src] = 1; }
    function lift(a, src) { if (!by[a]) return; delete by[a][src]; if (!Object.keys(by[a]).length) delete down[a]; }
    N.press = press; N.lift = lift; N.tap = fire;
    // 窓の外へ出たときなど：押している物を、ぜんぶ放す
    N.clear = function () { down = {}; by = {}; hit = {}; look.x = look.y = look.z = 0; mouse = null; eyes = {}; pin = 0; stick(null); }; addEventListener('blur', N.clear); D.addEventListener('visibilitychange', function () { if (D.hidden) N.clear(); }); addEventListener('contextmenu', function (e) { if (e.target === cv || (e.target.closest && e.target.closest('.pads'))) e.preventDefault(); });

    // ---- キーボード ----
    addEventListener('keydown', function (e) {
      if (e.ctrlKey || e.altKey || e.metaKey) return; var a = KEY[e.code]; if (!a) return; var t = e.target, form = t && /^(INPUT|SELECT|TEXTAREA)$/.test(t.tagName), btn = t && t.tagName === 'BUTTON'; if (hook.busy()) { if ((a === 'menu' || a === 'mute' && !form) && !e.repeat) { fire(a); e.preventDefault(); } return; } if (form) return; if (btn && e.code === 'Space') t.blur(); e.preventDefault(); if (e.repeat) return; kind('key'); press(a, 'k' + e.code);
    });
    addEventListener('keyup', function (e) { var a = KEY[e.code]; if (a) lift(a, 'k' + e.code); });

    // ---- 指の出来事（touch…）を、Unity へは渡さない ----
    // Unity も、画面にふれた指を自分で受けとろうとする。書き出した版では、ふれたとたんにページごと止まるので、先に受けて、ここで止める。指は、下の pointer… だけで読む
    ['touchstart', 'touchmove', 'touchend', 'touchcancel'].forEach(function (n) { D.addEventListener(n, function (e) { if (e.target === cv) e.stopImmediatePropagation(); }, { capture: true, passive: true }); });      // window で受ける物（音の始まり）は、これより先に動く

    // ---- マウス：引くと見まわし、短く押すと「ひとかき」、右は「わざ」、ホイールで近く・遠く ----
    cv.addEventListener('pointerdown', function (e) {
      if (hook.busy()) return; if (D.activeElement && D.activeElement !== D.body) D.activeElement.blur(); try { cv.setPointerCapture(e.pointerId); } catch (_) { }
      if (e.pointerType === 'mouse') { kind('key'); e.preventDefault(); if (e.button === 2) { fire('act'); return; } mouse = { x: e.clientX, y: e.clientY, d: 0, t: performance.now() }; if (e.button === 0) fire('stroke'); return; }
      kind('touch'); e.preventDefault(); if (st.id === null && e.clientX < innerWidth * 0.42 && e.clientY > innerHeight * 0.22) { st.id = e.pointerId; st.ox = cl(e.clientX, st.r + 14, innerWidth); st.oy = cl(e.clientY, st.r + 14, innerHeight - st.r - 14); st.x = e.clientX; st.y = e.clientY; stick(1); } else eyes[e.pointerId] = { x: e.clientX, y: e.clientY };
    });
    cv.addEventListener('pointermove', function (e) {
      if (e.pointerType === 'mouse') { if (!mouse) return; var dx = e.clientX - mouse.x, dy = e.clientY - mouse.y; mouse.d += Math.abs(dx) + Math.abs(dy); mouse.x = e.clientX; mouse.y = e.clientY; if (mouse.d > 4) { look.x += dx * 0.0052; look.y += dy * 0.0042; } return; }
      if (e.pointerId === st.id) { st.x = e.clientX; st.y = e.clientY; stick(1); return; } var p = eyes[e.pointerId]; if (!p) return; var L = Object.keys(eyes), mx = e.clientX - p.x, my = e.clientY - p.y; p.x = e.clientX; p.y = e.clientY;
      if (L.length > 1) { var a = eyes[L[0]], b = eyes[L[1]], d = Math.hypot(a.x - b.x, a.y - b.y); if (pin) look.z += (pin - d) * 0.0060; pin = d; look.x += mx * 0.0030; } else { look.x += mx * 0.0078; look.y += my * 0.0060; }
    });
    function up(e) { if (e.pointerType === 'mouse') { mouse = null; return; } if (e.pointerId === st.id) stick(null); delete eyes[e.pointerId]; pin = 0; } ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(function (n) { cv.addEventListener(n, up); });
    cv.addEventListener('wheel', function (e) { if (hook.busy()) return; e.preventDefault(); look.z += cl(e.deltaY * (e.deltaMode ? 24 : 1), -240, 240) * 0.0011; }, { passive: false });

    // ---- 指：左のスティック ----
    var S0 = D.getElementById('stick'), S1 = D.getElementById('knob');
    function stick(on) {
      if (!on) { st.id = null; sx = sy = 0; if (S0) S0.classList.remove('on'); return; } var dx = st.x - st.ox, dy = st.y - st.oy, l = Math.hypot(dx, dy), m = Math.min(l, st.r); if (l > st.r * 1.6) { st.ox += dx / l * (l - st.r * 1.6); st.oy += dy / l * (l - st.r * 1.6); } var k = cl((m / st.r - 0.14) / 0.80, 0, 1); sx = l > 1 ? dx / l * k : 0; sy = l > 1 ? -dy / l * k : 0;
      if (S0) { S0.classList.add('on'); S0.style.transform = 'translate(' + (st.ox - 64) + 'px,' + (st.oy - 64) + 'px)'; S1.style.transform = 'translate(' + (l > 1 ? dx / l * m : 0) + 'px,' + (l > 1 ? dy / l * m : 0) + 'px)'; }
    }
    // 画面のボタン：data-a の名前を押す。指がすべって外へ出ても、放すまでは押したまま
    D.querySelectorAll('[data-a]').forEach(function (b) {
      var a = b.getAttribute('data-a'), id = null; b.addEventListener('pointerdown', function (e) { if (hook.busy()) return; e.preventDefault(); e.stopPropagation(); if (e.pointerType !== 'mouse') kind('touch'); id = e.pointerId; try { b.setPointerCapture(id); } catch (_) { } b.classList.add('dn'); press(a, 'b' + a); });
      function off(e) { if (id === null || e.pointerId !== id) return; id = null; b.classList.remove('dn'); lift(a, 'b' + a); } ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(function (n) { b.addEventListener(n, off); }); b.addEventListener('click', function (e) { if (e.detail === 0 && !hook.busy()) fire(a); });
    });

    // ---- ゲームパッド ----
    var all = {};
    function pads(dt, quiet) {
      N.pb = {}; N.pd = ''; var L = [], g = null, i, any = false; try { L = navigator.getGamepads ? navigator.getGamepads() : []; } catch (e) { }      // 断られることがある（入口の許しが無いとき）。パッドが無いものとして続ける
      for (i = 0; i < L.length; i++) if (L[i] && L[i].connected !== false && L[i].buttons && L[i].buttons.length > 9) { g = L[i]; break; } if (!g) { if (N.pad) { N.pad = false; for (i in was) lift(PAD[i], 'p' + i); was = {}; all = {}; } return null; } N.pad = true;
      function on(n) { var b = g.buttons[n]; return !!b && (b.pressed || b.value > 0.4); } function dead(x, y) { var l = Math.hypot(x, y); if (l < 0.17) return [0, 0]; var k = Math.min(1, (l - 0.17) / 0.75) / l; return [x * k, y * k]; }
      for (i = 0; i < 16; i++) { var w = on(i); if (w && !all[i]) N.pb[i] = 1; all[i] = w; } var hx = g.axes[0] || 0, hy = g.axes[1] || 0; N.pd = on(12) || hy < -0.6 ? 'up' : on(13) || hy > 0.6 ? 'down' : on(14) || hx < -0.6 ? 'left' : on(15) || hx > 0.6 ? 'right' : ''; if (N.pd || Object.keys(N.pb).length) any = true;
      if (quiet) { if (any) kind('pad'); for (i in PAD) was[i] = on(i); return null; }      // 会話や窓を閉じたボタンが、そのまま「ひとかき」にならないように
      for (i in PAD) { var v = on(i); if (v !== !!was[i]) { was[i] = v; if (v) press(PAD[i], 'p' + i); else lift(PAD[i], 'p' + i); } }
      var a = dead(hx, hy), b = dead(g.axes[2] || 0, g.axes[3] || 0); if (a[0] || a[1] || b[0] || b[1]) any = true; if (any) kind('pad'); look.x += b[0] * Math.abs(b[0]) * 2.7 * dt; look.y += b[1] * Math.abs(b[1]) * 1.9 * dt; return a;
    }
    /** 画面（はじめ・休み・結果）が出ているあいだ、パッドで選ぶための読みとり */
    N.menuPad = function () { pads(0, true); return N; };

    N.read = function (dt) {
      var p = pads(dt, false), x = (down.right ? 1 : 0) - (down.left ? 1 : 0), y = (down.up ? 1 : 0) - (down.down ? 1 : 0), l = Math.hypot(x, y) || 1, o; x /= l; y /= l; if (p && (p[0] || p[1])) { x = p[0]; y = -p[1]; } if (st.id !== null) { x = sx; y = sy; }
      o = { sx: x, sy: y, lx: look.x * N.speed, ly: look.y * N.speed * (N.flip ? -1 : 1), lz: look.z, hold: down, hit: hit }; hit = {}; look.x = look.y = look.z = 0; if (N.fake) { for (var k in N.fake) if (k !== 'hit') o[k] = N.fake[k]; if (N.fake.hit) { for (k in N.fake.hit) o.hit[k] = 1; N.fake.hit = null; } } return o;
    };
    N.fill = function (b, dt) { b.fill(0); b[7] = KINDS[N.kind]; if (hook.busy()) { N.clear(); return; } var o = N.read(dt), h = 0, t = 0, k; for (k in BIT) { if (o.hold[k]) h |= BIT[k]; if (o.hit[k]) t |= BIT[k]; } b[0] = o.sx; b[1] = o.sy; b[2] = o.lx; b[3] = o.ly; b[4] = o.lz; b[5] = h; b[6] = t; };
    return N;
  };
})(window);

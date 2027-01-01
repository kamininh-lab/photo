// 操作：キーボード・マウス・ゲームパッド・指。ここは「何をしたいか」に直すだけで、動きは up_play.js が決める（広場の input.js の写しをもとに、この遊びに合わせて直した）
//   N.poll(dt) → { sx, sy（上が +）, hold: {押している物}, hit: {いま押した物}, look: {x, y, z}, kind }
//   名前：jump とぶ・dash ダッシュ・swap 入れかわる・flag 旗へもどる（長おし）・cam カメラを次の足場へ・ok 決める・menu・mute
(function (G) {
  'use strict';
  var UP = G.UP, cl = UP.cl;
  var KEY = {
    KeyW: 'up', ArrowUp: 'up', KeyS: 'down', ArrowDown: 'down', KeyA: 'left', ArrowLeft: 'left', KeyD: 'right', ArrowRight: 'right',
    Space: 'jump', KeyZ: 'jump', KeyL: 'dash', KeyC: 'dash', KeyX: 'dash', ShiftLeft: 'dash', ShiftRight: 'dash', KeyQ: 'swap', KeyE: 'swap', KeyF: 'flag', KeyR: 'cam', KeyM: 'mute', Escape: 'menu', KeyP: 'menu', Enter: 'ok', NumpadEnter: 'ok'
  };
  var PAD = { 0: 'jump', 1: 'dash', 2: 'dash', 7: 'dash', 3: 'flag', 4: 'swap', 5: 'swap', 9: 'menu', 11: 'cam', 12: 'up', 13: 'down', 14: 'left', 15: 'right' };

  // hook = { kind(名前) 使っている道具が替わった, busy() 画面の操作を止めるか, ui(向き) パッドの十字と A で画面のボタンを選ぶ }
  UP.newInput = function (cv, hook) {
    var D = document, N = { kind: 'key', speed: 1, flip: false, fake: null, pad: false }, down = {}, by = {}, hit = {}, look = { x: 0, y: 0, z: 0 }, st = { id: null, x: 0, y: 0, ox: 0, oy: 0, r: 56 }, eyes = {}, pin = 0, mouse = null, was = {}, sx = 0, sy = 0, rep = 0;
    function kind(k) { if (N.kind !== k) { N.kind = k; if (hook.kind) hook.kind(k); } }
    function press(a, src) { if (!down[a]) hit[a] = 1; down[a] = 1; (by[a] = by[a] || {})[src] = 1; }
    function lift(a, src) { if (!by[a]) return; delete by[a][src]; if (!Object.keys(by[a]).length) delete down[a]; }
    N.press = press; N.lift = lift; N.tap = function (a) { hit[a] = 1; }; N.setKind = kind;
    // 窓の外へ出たときなど：押している物を、ぜんぶ放す
    N.clear = function () { down = {}; by = {}; hit = {}; look.x = look.y = look.z = 0; mouse = null; eyes = {}; pin = 0; stick(null); };
    addEventListener('blur', N.clear); D.addEventListener('visibilitychange', function () { if (D.hidden) N.clear(); }); addEventListener('contextmenu', function (e) { if (e.target === cv || (e.target.closest && e.target.closest('.pads'))) e.preventDefault(); });

    // ---- キーボード ----
    addEventListener('keydown', function (e) {
      if (e.ctrlKey || e.altKey || e.metaKey) return; var a = KEY[e.code]; if (!a) return; var t = e.target, form = t && /^(INPUT|SELECT|TEXTAREA)$/.test(t.tagName), btn = t && t.tagName === 'BUTTON';
      if (hook.busy()) { if (a === 'menu' && !e.repeat) { hit.menu = 1; e.preventDefault(); } else if (a === 'mute' && !e.repeat && !form) hit.mute = 1; else if (!form && (a === 'up' || a === 'down' || a === 'left' || a === 'right') && hook.ui) { e.preventDefault(); kind('key'); hook.ui(a); } else if (!form && !btn && !e.repeat && (e.code === 'Enter' || e.code === 'Space') && hook.ui) { e.preventDefault(); kind('key'); hook.ui('ok'); } return; }
      if (form) return; if (btn && (e.code === 'Space' || e.code === 'Enter')) t.blur(); e.preventDefault(); if (e.repeat) return; kind('key'); press(a, 'k' + e.code);
    });
    addEventListener('keyup', function (e) { var a = KEY[e.code]; if (a) lift(a, 'k' + e.code); });

    // ---- マウス：引くとカメラ、ホイールで近く・遠く ----
    cv.addEventListener('pointerdown', function (e) {
      if (hook.busy()) return; if (D.activeElement && D.activeElement !== D.body) D.activeElement.blur(); try { cv.setPointerCapture(e.pointerId); } catch (_) { }
      if (e.pointerType === 'mouse') { kind('key'); mouse = { x: e.clientX, y: e.clientY, d: 0 }; e.preventDefault(); return; }
      kind('touch'); e.preventDefault(); if (st.id === null && e.clientX < innerWidth * 0.42 && e.clientY > innerHeight * 0.20) { st.id = e.pointerId; st.ox = cl(e.clientX, st.r + 14, innerWidth); st.oy = cl(e.clientY, st.r + 14, innerHeight - st.r - 14); st.x = e.clientX; st.y = e.clientY; stick(1); } else eyes[e.pointerId] = { x: e.clientX, y: e.clientY, d: 0, t: performance.now() };
    });
    cv.addEventListener('pointermove', function (e) {
      if (e.pointerType === 'mouse') { if (!mouse) return; var dx = e.clientX - mouse.x, dy = e.clientY - mouse.y; mouse.d += Math.abs(dx) + Math.abs(dy); mouse.x = e.clientX; mouse.y = e.clientY; if (mouse.d > 3) { look.x += dx * 0.0050; look.y += dy * 0.0040; } return; }
      if (e.pointerId === st.id) { st.x = e.clientX; st.y = e.clientY; stick(1); return; } var p = eyes[e.pointerId]; if (!p) return; var L = Object.keys(eyes), mx = e.clientX - p.x, my = e.clientY - p.y; p.x = e.clientX; p.y = e.clientY; p.d += Math.abs(mx) + Math.abs(my);
      if (L.length > 1) { var a = eyes[L[0]], b = eyes[L[1]], d = Math.hypot(a.x - b.x, a.y - b.y); if (pin) look.z += (pin - d) * 0.0060; pin = d; look.x += mx * 0.0030; } else { look.x += mx * 0.0074; look.y += my * 0.0056; }
    });
    function up(e) { if (e.pointerType === 'mouse') { if (mouse && mouse.d < 5 && e.type === 'pointerup') hit.tap = 1; mouse = null; return; } if (e.pointerId === st.id) stick(null); var p = eyes[e.pointerId]; if (p && p.d < 12 && e.type === 'pointerup') hit.tap = 1; delete eyes[e.pointerId]; pin = 0; }
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(function (n) { cv.addEventListener(n, up); });
    cv.addEventListener('wheel', function (e) { if (hook.busy()) return; e.preventDefault(); look.z += cl(e.deltaY * (e.deltaMode ? 24 : 1), -240, 240) * 0.0011; }, { passive: false });

    // ---- 指：左のスティック ----
    var S0 = D.getElementById('stick'), S1 = D.getElementById('knob');
    function stick(on) {
      if (!on) { st.id = null; sx = sy = 0; if (S0) S0.classList.remove('on'); return; } var dx = st.x - st.ox, dy = st.y - st.oy, l = Math.hypot(dx, dy), m = Math.min(l, st.r); if (l > st.r * 1.6) { st.ox += dx / l * (l - st.r * 1.6); st.oy += dy / l * (l - st.r * 1.6); } var k = cl((m / st.r - 0.14) / 0.70, 0, 1); sx = l > 1 ? dx / l * k : 0; sy = l > 1 ? -dy / l * k : 0;
      if (S0) { S0.classList.add('on'); S0.style.transform = 'translate(' + (st.ox - 64) + 'px,' + (st.oy - 64) + 'px)'; S1.style.transform = 'translate(' + (l > 1 ? dx / l * m : 0) + 'px,' + (l > 1 ? dy / l * m : 0) + 'px)'; }
    }
    // 画面のボタン：data-a の名前を押す。指がすべって外へ出ても、放すまでは押したまま
    D.querySelectorAll('[data-a]').forEach(function (b) {
      var a = b.getAttribute('data-a'), id = null; b.addEventListener('pointerdown', function (e) { if (hook.busy()) return; e.preventDefault(); e.stopPropagation(); if (e.pointerType !== 'mouse') kind('touch'); id = e.pointerId; try { b.setPointerCapture(id); } catch (_) { } b.classList.add('dn'); press(a, 'b' + a); });
      function off(e) { if (id === null || e.pointerId !== id) return; id = null; b.classList.remove('dn'); lift(a, 'b' + a); } ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(function (n) { b.addEventListener(n, off); }); b.addEventListener('click', function (e) { if (e.detail === 0 && !hook.busy()) hit[a] = 1; });
    });

    // ---- ゲームパッド ----
    function pads(dt) {
      var L = [], g = null, i, any = false; try { L = navigator.getGamepads ? navigator.getGamepads() : []; } catch (_) { }      // 断られたら（ほかのページの中に入れられて、許しが無いとき）、パッドが無いものとして続ける
      for (i = 0; i < L.length; i++) if (L[i] && L[i].connected !== false && L[i].buttons && L[i].buttons.length > 9) { g = L[i]; break; } if (!g) { if (N.pad) { N.pad = false; for (i in was) lift(PAD[i] || '', 'p' + i); was = {}; } return null; } N.pad = true;
      function on(n) { var b = g.buttons[n]; return !!b && (b.pressed || b.value > 0.4); } function dead(x, y) { var l = Math.hypot(x, y); if (l < 0.17) return [0, 0]; var k = Math.min(1, (l - 0.17) / 0.75) / l; return [x * k, y * k]; }
      var busy = hook.busy(); for (i in PAD) { var v = on(i); if (v !== !!was[i]) { was[i] = v; if (v) { any = true; if (busy) { if (PAD[i] === 'menu') hit.menu = 1; else if (hook.ui) { kind('pad'); hook.ui(PAD[i] === 'jump' ? 'ok' : PAD[i] === 'dash' ? 'back' : PAD[i]); } } else press(PAD[i], 'p' + i); } else lift(PAD[i], 'p' + i); } }
      var a = dead(g.axes[0] || 0, g.axes[1] || 0), b = dead(g.axes[2] || 0, g.axes[3] || 0); if (a[0] || a[1] || b[0] || b[1]) any = true; if (any) kind('pad'); look.x += b[0] * Math.abs(b[0]) * 3.0 * dt; look.y += b[1] * Math.abs(b[1]) * 2.0 * dt;
      if (busy && hook.ui) { rep -= dt; var d = Math.abs(a[1]) > 0.6 ? (a[1] > 0 ? 'down' : 'up') : Math.abs(a[0]) > 0.6 ? (a[0] > 0 ? 'right' : 'left') : null; if (d && rep <= 0) { rep = 0.24; hook.ui(d); } if (!d) rep = 0; } return a;
    }

    N.poll = function (dt) {
      var p = pads(dt), x = (down.right ? 1 : 0) - (down.left ? 1 : 0), y = (down.up ? 1 : 0) - (down.down ? 1 : 0), l = Math.hypot(x, y) || 1, o; x /= l; y /= l; if (p && (p[0] || p[1])) { x = p[0]; y = -p[1]; } if (st.id !== null) { x = sx; y = sy; }
      o = { sx: x, sy: y, hold: down, hit: hit, look: { x: look.x * N.speed, y: look.y * N.speed * (N.flip ? -1 : 1), z: look.z }, kind: N.kind }; hit = {}; look.x = look.y = look.z = 0; if (N.fake) { for (var k in N.fake) if (k !== 'hit') o[k] = N.fake[k]; if (N.fake.hit) { for (k in N.fake.hit) o.hit[k] = 1; N.fake.hit = null; } } return o;
    };
    return N;
  };
})(typeof window !== 'undefined' ? window : globalThis);

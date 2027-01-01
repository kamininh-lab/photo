// 第6章 第4話「甲突川」：操作。キーボード・マウス・パッド・指を「紅・蒼・ためる・かじ」に直すだけ（up_input.js の写しを、この遊びに合わせて作り直した）
//   N.poll(dt) → { sx（右が +）, go ためている, hit: { k 紅・a 蒼・ok・tap・menu・mute } }
//   指：画面の左半分 = 紅、右半分 = 蒼。ふれた指を そのまま左右へすべらせると、かじ。投げる前は、どこでも 長おしで ため、はなすと 投げる
(function (G) {
  'use strict';
  var UP = G.UP, cl = UP.cl;
  var KEY = { ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right', ArrowUp: 'up', ArrowDown: 'down', KeyJ: 'k', KeyZ: 'k', KeyF: 'k', KeyK: 'a', KeyX: 'a', KeyL: 'a', Space: 'go', KeyM: 'mute', Escape: 'menu', KeyP: 'menu', Enter: 'ok', NumpadEnter: 'ok' };
  var PAD = { 0: 'k', 2: 'k', 4: 'k', 6: 'k', 1: 'a', 3: 'a', 5: 'a', 7: 'a', 9: 'menu', 12: 'up', 13: 'down', 14: 'left', 15: 'right' };
  UP.newInput = function (cv, hook) {
    var D = document, N = { kind: 'key', fake: null, pad: false }, down = {}, hit = {}, T = {}, was = {}, rep = 0, sx = 0;
    function kind(k) { if (N.kind !== k) { N.kind = k; if (hook.kind) hook.kind(k); } } N.setKind = kind;
    function press(a, src) { down[src] = a; hit[a] = 1; } function lift(src) { delete down[src]; } function on(a) { for (var k in down) if (down[k] === a) return true; return false; }
    N.clear = function () { down = {}; hit = {}; T = {}; }; N.on = on;
    addEventListener('blur', N.clear); D.addEventListener('visibilitychange', function () { if (D.hidden) N.clear(); }); addEventListener('contextmenu', function (e) { if (e.target === cv) e.preventDefault(); });
    addEventListener('keydown', function (e) {
      if (e.ctrlKey || e.altKey || e.metaKey) return; var a = KEY[e.code]; if (!a) return; var t = e.target, form = t && /^(INPUT|SELECT|TEXTAREA)$/.test(t.tagName), btn = t && t.tagName === 'BUTTON';
      if (hook.busy()) { if (a === 'menu' && !e.repeat) { hit.menu = 1; e.preventDefault(); } else if (a === 'mute' && !e.repeat && !form) hit.mute = 1; else if (!form && /^(up|down|left|right)$/.test(a) && hook.ui) { e.preventDefault(); kind('key'); hook.ui(a); } else if (!form && !btn && !e.repeat && (a === 'ok' || a === 'go') && hook.ui) { e.preventDefault(); kind('key'); hook.ui('ok'); } return; }
      if (form) return; if (btn && (e.code === 'Space' || e.code === 'Enter')) t.blur(); e.preventDefault(); if (e.repeat) return; kind('key'); press(a, e.code);
    });
    addEventListener('keyup', function (e) { lift(e.code); });
    // マウス：左 = 紅・右 = 蒼
    cv.addEventListener('pointerdown', function (e) {
      if (hook.busy()) return; e.preventDefault(); if (D.activeElement && D.activeElement !== D.body) D.activeElement.blur(); try { cv.setPointerCapture(e.pointerId); } catch (_) { }
      if (e.pointerType === 'mouse') { kind('key'); press(e.button === 2 ? 'a' : 'k', 'm' + e.button); hit.tap = 1; return; }
      kind('touch'); var a = e.clientX < innerWidth / 2 ? 'k' : 'a'; T[e.pointerId] = { x: e.clientX, d: 0 }; press(a, 't' + e.pointerId); hit.tap = 1; if (hook.touch) hook.touch(a);
    });
    cv.addEventListener('pointermove', function (e) { var p = T[e.pointerId]; if (p) { p.d = e.clientX - p.x; var m = innerWidth * 0.11; if (Math.abs(p.d) > m) { p.x = e.clientX - (p.d > 0 ? m : -m); p.d = e.clientX - p.x; } } });
    function up(e) { if (e.pointerType === 'mouse') { lift('m' + e.button); if (e.type !== 'pointerup') { lift('m0'); lift('m2'); } return; } delete T[e.pointerId]; lift('t' + e.pointerId); } ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(function (n) { cv.addEventListener(n, up); });
    function pads(dt) {
      var L = [], g = null, i, v, any = false; try { L = navigator.getGamepads ? navigator.getGamepads() : []; } catch (_) { } for (i = 0; i < L.length; i++) if (L[i] && L[i].connected !== false && L[i].buttons && L[i].buttons.length > 9) { g = L[i]; break; }
      if (!g) { if (N.pad) { N.pad = false; for (i in was) lift('p' + i); was = {}; } return 0; } N.pad = true; var busy = hook.busy();
      for (i in PAD) { v = g.buttons[i]; v = !!v && (v.pressed || v.value > 0.4); if (v === !!was[i]) continue; was[i] = v; if (!v) { lift('p' + i); continue; } any = true; if (busy) { if (PAD[i] === 'menu') hit.menu = 1; else if (hook.ui) { kind('pad'); hook.ui(i === '0' ? 'ok' : i === '1' ? 'back' : PAD[i]); } } else press(PAD[i], 'p' + i); }
      var x = g.axes[0] || 0, y = g.axes[1] || 0; x = Math.abs(x) < 0.17 ? 0 : cl((Math.abs(x) - 0.17) / 0.7, 0, 1) * (x > 0 ? 1 : -1); if (x || Math.abs(y) > 0.3) any = true; if (any) kind('pad');
      if (busy && hook.ui) { rep -= dt; var d = Math.abs(y) > 0.6 ? (y > 0 ? 'down' : 'up') : Math.abs(x) > 0.6 ? (x > 0 ? 'right' : 'left') : null; if (d && rep <= 0) { rep = 0.24; hook.ui(d); } if (!d) rep = 0; } return x; }
    N.poll = function (dt) {
      var x = pads(dt), k, o, t = 0, n = 0; x += (on('right') ? 1 : 0) - (on('left') ? 1 : 0); for (k in T) { t += cl((Math.abs(T[k].d) - 7) / (innerWidth * 0.055), 0, 1) * (T[k].d > 0 ? 1 : -1); n = 1; } if (n) x += t;
      o = { sx: cl(x, -1, 1), go: on('go') || on('k') || on('a'), hit: hit, kind: N.kind }; hit = {}; if (N.fake) { for (k in N.fake) if (k !== 'hit') o[k] = N.fake[k]; if (N.fake.hit) { for (k in N.fake.hit) o.hit[k] = 1; N.fake.hit = null; } } return o; };
    return N;
  };
})(typeof window !== 'undefined' ? window : globalThis);

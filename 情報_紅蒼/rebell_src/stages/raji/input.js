// 操作：マウス・指・キーボード・ゲームパッドを、Unity へ渡す数の並びに直す
//   var N = RAJI.input(cv, { hiro() → [VW, VH], F() 全画面, hajime() はじめて押された })
//   N.fill(buf) … 並びは Scripts/Boot.cs の Miru と同じ
(function (G) {
  'use strict';
  var T = G.RAJI = G.RAJI || {}, D = G.document;
  var KEY = { ArrowLeft: 'hidari', KeyA: 'hidari', ArrowRight: 'migi', KeyD: 'migi', ArrowUp: 'ue', KeyW: 'ue', ArrowDown: 'sita', KeyS: 'sita', Space: 'tome', Enter: 'kettei', NumpadEnter: 'kettei', KeyZ: 'kettei', KeyQ: 'kaeru', KeyX: 'modosu', KeyE: 'doro', KeyC: 'fue', KeyV: 'hayai', ShiftLeft: 'hayai', Digit1: 's1', Digit2: 's2', Digit3: 's3', Digit4: 's4', Digit5: 's5', Digit6: 's6', Escape: 'yasumi', KeyP: 'yasumi', Backspace: 'modoru', KeyM: 'oto', KeyF: 'zen' };
  var HIT = { hidari: 9, migi: 11, ue: 12, sita: 13, kettei: 14, modoru: 15, kaeru: 16, yasumi: 17, oto: 18, doro: 24, tome: 27, hayai: 29, modosu: 30, fue: 31 };

  T.input = function (cv, hook) {
    var N = {}, q = [], st = { x: -99, y: -99, ima: 0, yubi: 0 }, down = {}, hit = {}, migi = 0, id = null, was = {}, ax = 0, padHeld = {};
    function pos(e) { var r = cv.getBoundingClientRect(), v = hook.hiro(); return [(e.clientX - r.left) / r.width * v[0], (e.clientY - r.top) / r.height * v[1]]; }
    function add(k, e) { var p = pos(e), l = q[q.length - 1]; if (k === 'm' && l && l.k === 'm') { l.x = p[0]; l.y = p[1]; return; } if (q.length < 60) q.push({ k: k, x: p[0], y: p[1], yubi: e.pointerType === 'mouse' ? 0 : 1 }); }
    N.clear = function () { down = {}; hit = {}; q = []; migi = 0; id = null; st.ima = 0; };

    // Unity には、指・マウス・キーの出来事を渡さない（二重に動くのを防ぐ）
    ['touchstart', 'touchmove', 'touchend', 'touchcancel', 'mousedown', 'mouseup', 'mousemove', 'wheel', 'click', 'dblclick'].forEach(function (n) { D.addEventListener(n, function (e) { if (e.target !== cv) return; e.stopImmediatePropagation(); if (n === 'touchstart' || n === 'dblclick' || n === 'wheel') if (e.cancelable) e.preventDefault(); }, { capture: true, passive: false }); });
    ['gesturestart', 'contextmenu', 'selectstart'].forEach(function (n) { D.addEventListener(n, function (e) { e.preventDefault(); }, true); });

    addEventListener('pointerdown', function (e) {
      hook.hajime(); if (e.target !== cv) return; if (e.pointerType === 'mouse' && e.button === 2) { migi = 1; return; } if (e.pointerType === 'mouse' && e.button !== 0) return; if (id !== null && e.pointerType === 'mouse') return;      // 前の指を放す前の、つぎの指も受ける（あとの指が主になる）
      id = e.pointerId; try { cv.setPointerCapture(id); } catch (_) { } add('d', e);
    }, true);
    addEventListener('mousedown', function (e) { if (e.button === 2 && e.buttons !== 2) migi = 1; }, true);      // 左を押したままの右
    addEventListener('pointermove', function (e) { if (id !== null ? e.pointerId === id : e.pointerType === 'mouse') add('m', e); }, true);
    function up(e) { if (e.pointerId !== id) return; id = null; add(e.type === 'pointerup' ? 'u' : 'c', e); hook.hajime(); } ['pointerup', 'pointercancel'].forEach(function (n) { addEventListener(n, up, true); });

    addEventListener('keydown', function (e) {
      if (e.ctrlKey || e.altKey || e.metaKey) return; var a = KEY[e.code]; if (!a) return; e.preventDefault(); e.stopImmediatePropagation(); if (e.repeat) return; hook.hajime(); if (a === 'zen') { hook.F(); return; } if (!down[a]) hit[a] = 1; down[a] = 1;
    }, true);
    addEventListener('keyup', function (e) { var a = KEY[e.code]; if (!a) return; e.stopImmediatePropagation(); delete down[a]; }, true);
    addEventListener('blur', N.clear); D.addEventListener('visibilitychange', function () { if (D.hidden) N.clear(); });

    // ゲームパッド。並びの分からない物（mapping が standard でない物）は読まない。放したままの引き金が、押した事になるため
    var PAD = { 0: 'kettei', 1: 'tome', 2: 'fue', 3: 'hayai', 4: 'kaeru', 5: 'doro', 6: 'modosu', 9: 'yasumi', 12: 'ue', 13: 'sita', 14: 'hidari', 15: 'migi' };
    function pads() {
      var L = [], g = null, i; ax = 0; padHeld = {}; try { L = navigator.getGamepads ? navigator.getGamepads() : []; } catch (_) { } for (i = 0; i < L.length; i++) if (L[i] && L[i].connected && L[i].mapping === 'standard') { g = L[i]; break; } if (!g) { was = {}; return; }
      var x = g.axes[0] || 0, y = g.axes[1] || 0, now = {}; for (i in PAD) if (g.buttons[i] && (g.buttons[i].pressed || g.buttons[i].value > .5)) now[PAD[i]] = 1; if (now.hidari || now.migi) ax = (now.migi ? 1 : 0) - (now.hidari ? 1 : 0); if (Math.abs(x) > .2) { var m = Math.min(1, (Math.abs(x) - .2) / .7); ax = (x > 0 ? 1 : -1) * m * m; } padHeld.hidari = now.hidari; padHeld.migi = now.migi; padHeld.ue = now.ue || y < -.35; padHeld.sita = now.sita || y > .35;
      if (x < -.6) now.hidari = 1; if (x > .6) now.migi = 1; if (y < -.6) now.ue = 1; if (y > .6) now.sita = 1; for (i in now) if (!was[i]) { hit[i] = 1; hook.hajime(); } was = now;
    }

    N.fill = function (b) {
      var o = 0, h = 0, m = 0, e, v = hook.hiro(), s = hook.size(), k; b.fill(0); pads();
      // 出来事は順に。押したのと放したのは、かならず別の 1 こまに分ける（すばやく軽くふれても、取りこぼさない）
      while (q.length) { e = q[0]; if (e.k === 'd' && (h || o) || (e.k === 'u' || e.k === 'c') && (o || h)) break; q.shift(); st.x = e.x; st.y = e.y; if (e.k === 'm') m = 1; else if (e.k === 'd') { o = 1; st.ima = 1; st.yubi = e.yubi; } else { h = e.k === 'u' ? 1 : 0; if (e.k === 'c') { st.y = 9999; h = 1; } st.ima = 0; } if (e.k === 'm' && !st.ima && !e.yubi) st.yubi = 0; }
      b[0] = st.x; b[1] = st.y; b[2] = st.ima; b[3] = o; b[4] = h; b[5] = st.yubi; b[6] = migi; b[7] = m; b[8] = down.hidari || padHeld.hidari ? 1 : 0; b[10] = down.migi || padHeld.migi ? 1 : 0; b[25] = down.ue || padHeld.ue ? 1 : 0; b[26] = down.sita || padHeld.sita ? 1 : 0; for (k in HIT) if (hit[k]) b[HIT[k]] = 1; for (k = 1; k < 7; k++) if (hit['s' + k]) b[28] = k; b[19] = ax || (down.migi ? 1 : 0) - (down.hidari ? 1 : 0); b[20] = v[0]; b[21] = v[1]; b[22] = s[0]; b[23] = s[1]; hit = {}; migi = 0;
    };
    return N;
  };
})(window);

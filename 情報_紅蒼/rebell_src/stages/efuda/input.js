// 操作：マウス・指・キーボード・ゲームパッド。N.yomu() が、1 こまぶんの { x, y, ima, osu, hanasu, yubi, k 今押した, h 押している } を返す
(function (G) {
  'use strict';
  var T = G.EFUDA, D = G.document;
  var KEY = { ArrowLeft: 'hidari', KeyA: 'hidari', ArrowRight: 'migi', KeyD: 'migi', ArrowUp: 'ue', KeyW: 'ue', ArrowDown: 'sita', KeyS: 'sita', Space: 'kettei', Enter: 'kettei', NumpadEnter: 'kettei', KeyX: 'kae', KeyE: 'kae', Tab: 'kae', KeyQ: 'kae', KeyZ: 'modoru', Backspace: 'modoru', KeyR: 'nao', KeyH: 'hint', Escape: 'yasumi', KeyP: 'yasumi', KeyM: 'oto', KeyF: 'zen' };
  T.input = function (cv, hook) {
    var N = { yubi: 0 }, q = [], st = { x: -99, y: -99, ima: 0 }, down = {}, hit = {}, id = null, was = {}, held = {};
    function add(k, e) { var r = cv.getBoundingClientRect(), v = hook.hiro(), x = (e.clientX - r.left) / r.width * v[0], y = (e.clientY - r.top) / r.height * v[1], l = q[q.length - 1]; if (k === 'm' && l && l.k === 'm') { l.x = x; l.y = y; return; } if (q.length < 60) q.push({ k: k, x: x, y: y, yubi: e.pointerType === 'mouse' ? 0 : 1 }); }
    N.clear = function () { down = {}; hit = {}; q = []; id = null; st.ima = 0; };
    ['touchstart', 'touchmove', 'dblclick', 'wheel'].forEach(function (n) { D.addEventListener(n, function (e) { if (e.target === cv && e.cancelable) e.preventDefault(); }, { capture: true, passive: false }); });
    ['gesturestart', 'contextmenu', 'selectstart'].forEach(function (n) { D.addEventListener(n, function (e) { e.preventDefault(); }, true); });
    G.addEventListener('pointerdown', function (e) { hook.hajime(); if (e.target !== cv) return; if (e.pointerType === 'mouse' && e.button === 2) { hit.modoru = 1; return; } if (e.pointerType === 'mouse' && (e.button !== 0 || id !== null)) return; id = e.pointerId; try { cv.setPointerCapture(id); } catch (_) { } add('d', e); }, true);
    G.addEventListener('pointermove', function (e) { if (id !== null ? e.pointerId === id : e.pointerType === 'mouse') add('m', e); }, true);
    ['pointerup', 'pointercancel'].forEach(function (n) { G.addEventListener(n, function (e) { if (e.pointerId !== id) return; id = null; add(n === 'pointerup' ? 'u' : 'c', e); hook.hajime(); }, true); });
    G.addEventListener('keydown', function (e) { if (e.ctrlKey || e.altKey || e.metaKey) return; var a = KEY[e.code]; if (!a) return; e.preventDefault(); if (e.repeat) return; hook.hajime(); if (a === 'zen') { hook.F(); return; } N.yubi = 0; hit[a] = 1; down[a] = 1; }, true);
    G.addEventListener('keyup', function (e) { var a = KEY[e.code]; if (a) delete down[a]; }, true);
    G.addEventListener('blur', N.clear); D.addEventListener('visibilitychange', function () { if (D.hidden) N.clear(); });
    // 並びの分からないパッド（mapping が standard でない物）は読まない
    var PAD = { 0: 'kettei', 1: 'modoru', 2: 'kae', 3: 'hint', 4: 'kae', 5: 'kae', 8: 'nao', 9: 'yasumi', 12: 'ue', 13: 'sita', 14: 'hidari', 15: 'migi' };
    function pads() { var L = [], p = null, i; held = {}; try { L = navigator.getGamepads ? navigator.getGamepads() : []; } catch (_) { } for (i = 0; i < L.length; i++) if (L[i] && L[i].connected && L[i].mapping === 'standard') { p = L[i]; break; } if (!p) { was = {}; return; } var x = p.axes[0] || 0, y = p.axes[1] || 0; for (i in PAD) if (p.buttons[i] && (p.buttons[i].pressed || p.buttons[i].value > .5)) held[PAD[i]] = 1; if (Math.abs(x) > Math.abs(y)) { if (x < -.55) held.hidari = 1; if (x > .55) held.migi = 1; } else { if (y < -.55) held.ue = 1; if (y > .55) held.sita = 1; } for (i in held) if (!was[i]) { hit[i] = 1; N.yubi = 0; hook.hajime(); } was = held; }
    N.yomu = function () {
      var r = { osu: 0, hanasu: 0, m: 0 }, e, k; pads(); while (q.length) { e = q[0]; if (e.k === 'd' && (r.hanasu || r.osu) || (e.k === 'u' || e.k === 'c') && (r.osu || r.hanasu)) break; q.shift(); st.x = e.x; st.y = e.y; if (e.k === 'm') r.m = 1; else if (e.k === 'd') { r.osu = 1; st.ima = 1; N.yubi = e.yubi; } else { r.hanasu = e.k === 'u' ? 1 : 0; st.ima = 0; } }
      r.x = st.x; r.y = st.y; r.ima = st.ima; r.yubi = N.yubi; r.k = hit; r.h = {}; for (k in down) r.h[k] = 1; for (k in held) r.h[k] = 1; hit = {}; return r;
    };
    return N;
  };
})(window);

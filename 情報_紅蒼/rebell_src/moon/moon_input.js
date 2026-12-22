// 志布志「紅い月へ」: 操作（鍵盤・パッド・指）。決まりは本体（js/00_core.js）と同じキー
//   var I = M.newInput({ inv })。I.play() = 飛んでいるときの操作（毎コマ 1 回）、I.hit(名前) = メニューの操作（ok・pause・left・right・up・down・mute。1 回だけ true）
//   I.bind(window) で鍵盤とパッドをつなぐ。指のボタンは moon_hud.js が I.stick・I.touchBtn を呼ぶ
(function (root) {
  'use strict';
  var M = root.MOON, clamp = M.clamp;
  var PLAY = { ArrowUp: 'up', KeyW: 'up', ArrowDown: 'down', KeyS: 'down', ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right', KeyJ: 'fire', KeyZ: 'fire', KeyK: 'chg', KeyX: 'chg', KeyL: 'roll', KeyC: 'roll', ShiftLeft: 'roll', ShiftRight: 'roll', Space: 'boost', KeyU: 'brake', KeyI: 'brake', KeyQ: 'swap', KeyE: 'swap', KeyF: 'cross', KeyV: 'cross', Digit1: 'kit', Numpad1: 'kit', KeyR: 'kit' };
  var MENU = { Enter: ['ok'], NumpadEnter: ['ok'], Space: ['ok'], KeyJ: ['ok'], KeyZ: ['ok'], Escape: ['pause'], KeyP: ['pause'], KeyM: ['mute'], ArrowUp: ['up'], KeyW: ['up'], ArrowDown: ['down'], KeyS: ['down'], ArrowLeft: ['left'], KeyA: ['left'], ArrowRight: ['right'], KeyD: ['right'], KeyX: ['fast'], KeyK: ['fast'] };
  var PADB = { 2: 'fire', 3: 'chg', 1: 'roll', 7: 'roll', 0: 'boost', 6: 'brake', 13: 'kit' }, PADM = { 0: 'ok', 9: 'pause', 12: 'up', 13: 'down', 14: 'left', 15: 'right', 3: 'fast' };
  var CAP = {
    move: ['矢印 / WASD', 'スティック', '左がわをなぞる'], fire: ['J', 'X', '自動'], chg: ['K 長おし', 'Y 長おし', 'ため'], roll: ['L', 'B', '回転'], boost: ['Space', 'A', '加速'], brake: ['U', 'LT', '減速'], swap: ['Q', 'LB', '交代'], cross: ['F', 'LB＋RB', '交錯'], kit: ['R', '十字の下', '修理'], pause: ['Esc', 'START', 'Ⅱ'], ok: ['Enter', 'A', 'タップ']
  }, MI = { key: 0, pad: 1, touch: 2 };
  M.newInput = function (o) {
    o = o || {};
    var held = {}, lat = {}, menu = {}, T = { on: false, x: 0, y: 0, b: {} }, pd = { x: 0, y: 0, b: {}, prev: {}, sh: 0, combo: false, done: false, dir: '' };
    var I = { mode: 'key', inv: !!o.inv, onMode: null };
    function mode(m) { if (I.mode !== m) { I.mode = m; if (I.onMode) I.onMode(m); } }
    function on(a) { return !!(held['k:' + a] || pd.b[a] || T.b[a]); }
    var codes = {};
    I.down = function (c, rep) { var a = PLAY[c], m = MENU[c]; if (!a && !m) return false; if (rep) return true; mode('key'); if (a) { codes[c] = a; count(); lat[a] = true; } if (m) m.forEach(function (n) { menu[n] = true; }); return true; };
    I.up = function (c) { if (codes[c]) { delete codes[c]; count(); } if (MENU[c] && MENU[c][0] === 'fast') menu.fast = false; };
    function count() { var c; held = {}; for (c in codes) held['k:' + codes[c]] = true; }
    I.blur = function () { codes = {}; held = {}; lat = {}; menu = {}; T.b = {}; T.x = T.y = 0; };
    I.clear = function () { lat = {}; menu = {}; };
    I.hit = function (n) { if (menu[n]) { menu[n] = false; return true; } return false; };
    I.fast = function () { return !!(codes.KeyX || codes.KeyK || pd.raw3); };
    // 指
    I.touchMode = function (v) { T.on = !!v; if (v) mode('touch'); };
    I.stick = function (x, y) { mode('touch'); T.on = true; T.x = clamp(x, -1, 1); T.y = clamp(y, -1, 1); };
    I.touchBtn = function (n, v) { mode('touch'); T.on = true; if (v) lat[n] = true; T.b[n] = !!v; };
    // パッド。LB・RB は、いっしょにおすと交錯、かたほうだけなら交代（少し待ってから決める）
    I.pads = function (list) {
      var p = null, i, k; for (i = 0; i < (list || []).length; i++) if (list[i] && list[i].connected !== false && list[i].buttons) { p = list[i]; break; } if (!p) { if (pd.any) { pd = { x: 0, y: 0, b: {}, prev: {}, sh: 0 }; } return; }
      function b(n) { var q = p.buttons[n]; return !!(q && (q.pressed || q.value > 0.4)); } var ax = p.axes[0] || 0, ay = p.axes[1] || 0, l = Math.hypot(ax, ay), any = false, now = {}; pd.any = true; if (l > 0.18) { var g = Math.min(1, (l - 0.18) / 0.74) / l; g *= (0.72 + 0.28 * Math.min(1, l)) * l / Math.max(Math.abs(ax), Math.abs(ay)); ax *= g; ay *= g; any = true; } else ax = ay = 0;
      if (b(12)) { ay = -1; any = true; } if (b(14)) { ax = -1; any = true; } if (b(15)) { ax = 1; any = true; } pd.x = clamp(ax, -1, 1); pd.y = clamp(-ay, -1, 1); pd.b = {};
      for (k in PADB) if (b(k)) { any = true; now[k] = 1; pd.b[PADB[k]] = true; if (!pd.prev[k]) lat[PADB[k]] = true; } for (k in PADM) if (b(k)) { now[k] = 1; any = true; if (!pd.prev[k]) menu[PADM[k]] = true; } pd.raw3 = b(3);
      var dir = pd.x < -0.6 ? 'left' : pd.x > 0.6 ? 'right' : pd.y > 0.6 ? 'up' : pd.y < -0.6 ? 'down' : ''; if (dir && dir !== pd.dir) menu[dir] = true; pd.dir = dir;
      var L = b(4), Q = b(5); if (L && Q) { any = true; if (!pd.combo) { pd.combo = true; lat.cross = true; } } else if (L || Q) { any = true; pd.sh = (pd.sh || 0) + 1; if (pd.sh === 7 && !pd.combo && !pd.done) { pd.done = true; lat.swap = true; } } else { if (pd.sh && !pd.combo && !pd.done) lat.swap = true; pd.sh = 0; pd.combo = pd.done = false; } pd.prev = now; if (any) mode('pad');
    };
    I.play = function () {
      function a(n) { return on(n) || !!lat[n]; } var x = (on('right') ? 1 : 0) - (on('left') ? 1 : 0), y = (on('up') ? 1 : 0) - (on('down') ? 1 : 0); if (!x && !y) { x = pd.x; y = pd.y; } if (T.on && I.mode === 'touch' && (T.x || T.y)) { x = T.x; y = T.y; } var chg = a('chg');
      var q = { x: x, y: I.inv && y ? -y : y, fire: a('fire') || (T.on && I.mode === 'touch' && !chg), chg: chg, roll: a('roll'), boost: a('boost'), brake: a('brake'), swap: a('swap'), cross: a('cross'), kit: a('kit') }; lat = {}; return q;
    };
    I.cap = function (a, m) { var c = CAP[a]; return c ? c[MI[m || I.mode]] : ''; };
    I.bind = function (w) {
      w.addEventListener('keydown', function (e) { if (e.ctrlKey || e.metaKey || e.altKey) return; if (I.down(e.code, e.repeat)) e.preventDefault(); }); w.addEventListener('keyup', function (e) { I.up(e.code); }); w.addEventListener('blur', I.blur);
      I.poll = function () { var n = w.navigator; try { if (n.getGamepads) I.pads(n.getGamepads()); } catch (e) { } };
    };
    I.poll = function () { }; return I;
  };
})(typeof window !== 'undefined' ? window : globalThis);

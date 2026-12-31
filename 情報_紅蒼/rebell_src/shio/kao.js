// ルイの顔：3D を見るページと同じ、数値で描く顔（kao_e.js）を、その場で描く。まばたきと、表情のうつり
//   Unity が 1 コマに、who 0（ルイの顔。ここで時間が進む）→ who 1（髪ごしに見えるまゆと目）の順に聞きにくる。who 2・3 は、もうひとりのルイ。変わらなければ null
(function (G) {
  'use strict';
  var T = G.SHIO = G.SHIO || {}, F = G.FACE, SZ = 1024, two = [null, null];
  function ease(t) { return t * t * (3 - 2 * t); }
  function get(n) { return F.get(F.SETS.rui[n] ? n : 'normal', 'rui'); }
  function hito() {
    var A = [F.draw, F.drawOver].map(function (f, i) { var c = document.createElement('canvas'); c.width = c.height = SZ; return { c: c, x: c.getContext('2d', { alpha: i === 1 }), f: f }; }), cur = get('normal'), from = null, to = 'normal', k = 1, blink = 0, wait = 1.2 + Math.random() * 2, sig = '', view, due = 0;
    function step(name, dt) {
      if (T.faceForce) name = T.faceForce; if (name !== to) { from = view || cur; to = name; k = 0; } if (k < 1) { k = Math.min(1, k + dt / (to === 'closed' ? .16 : to === 'surprise' || to === 'hurt' ? .08 : .20)); cur = k >= 1 ? get(to) : F.mix(from, get(to), ease(k)); }
      var b = 0; if (cur.open > .3) { wait -= dt; if (wait <= 0) { blink += dt; b = blink < .08 ? blink / .08 : blink < .12 ? 1 : Math.max(0, 1 - (blink - .12) / .15); if (blink > .27) { blink = 0; b = 0; wait = Math.random() < .14 ? .14 : 2.4 + Math.random() * 3.8; } } } else { blink = 0; if (wait < .6) wait = .6; }
      view = cur; if (b > 0) { view = Object.assign({}, cur); view.open = cur.open * (1 - b); if (typeof cur.openR === 'number') view.openR = cur.openR * (1 - b); view.by = cur.by - 1.2 * b; }
      // 描くのは 1 秒に 30 回まで（1 枚に少し時間がかかる）
      due += dt; var s = ''; for (var n in view) s += typeof view[n] === 'number' ? view[n].toFixed(2) + ',' : ''; if (s === sig || due < .030 && sig) return false; due = 0; sig = s; A.forEach(function (o) { o.f.call(F, o.x, SZ, view, 'rui'); }); return true;
    }
    return { A: A, step: step, fresh: false };
  }
  T.face = function (who, name, dt) { if (!F) return null; var q = who >> 1, o = who & 1, h = two[q] || (two[q] = hito()); if (!o) h.fresh = h.step(name, Math.min(dt, .1)); return h.fresh ? h.A[o].c : null; };
})(window);

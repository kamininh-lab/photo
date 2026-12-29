// 第6章 第3話「城山」：止まった街。so_nori.js（車・人・電柱・信号）のうち、走る道にかかる物を どけ、台本どおりの止まった車を置く
//   日が止まっているので、V.draw に渡す時刻が進まないかぎり、だれも動かない。物語の終わりに時刻が進むと、街ごと また動きだす
(function (G) {
  'use strict';
  var UP = G.UP, C = UP.CO, S = UP.SO, new0 = UP.newNori;
  // 跳び台の先：飛んでいるあいだに、頭の上の物へ ぶつからないように
  function fly(s) { return [1, 2].some(function (r) { return C.GIM[r].some(function (o) { return o.big && o.k !== 'nami' && o.h > 1 && s > o.s0 - 4 && s < o.s1 + 62; }); }); } C.fly = fly;
  function on(x, z, r) { return C.on(x, z, r || 16); }
  var COL = [[236, 238, 240], [196, 202, 210], [62, 70, 84], [176, 44, 48], [44, 84, 148], [214, 190, 150], [92, 122, 104], [240, 214, 120]], TX = [[40, 42, 50], [44, 90, 66], [240, 240, 238], [180, 60, 50]], TR = [[70, 120, 190], [230, 120, 60], [60, 150, 110]], BS = [[40, 142, 120], [214, 92, 60], [62, 110, 178]];
  function rgb(c) { return (c[0] | c[1] << 8 | c[2] << 16 | 255 << 24) >>> 0; }
  UP.newNori = function (K, CT) {
    var N = new0(K, CT), CS = 120, MINE = [], ex = CT.low ? 0 : 0; if (N.jobs.length < 3) throw new Error('so_nori.js の作りが変わっています');
    N.jobs.splice(2, 0, function () {
      var n = { car: 0, item: 0, men: 0, wire: 0 };
      // 走っている車・市電
      N.lane.concat(N.tram).forEach(function (l) { l.C = l.C.filter(function (c) { var q = l.w.at(c.s, {}), p = on(q.x, q.z), k; if (!p) return true; k = p[0] > 4 && Math.abs(p[1]) < C.w(p[0]) + 2.6; if (k) n.car++; return !k; }); });
      // 置いてある物：道の上と、ふちから 0.7 m まで。信号のうでは、跳び台の先だけ どける
      Object.keys(N.cell).forEach(function (k) { var c = N.cell[k]; c.L = c.L.filter(function (a) { var p = on(a[1], a[3], 18), w, d; if (!p || p[0] < 4) return true; w = C.w(p[0]); d = Math.abs(p[1]); var g = a[0] === 'sig' ? d > w - 0.2 && !fly(p[0]) : a[0] === 'lamp' ? d > w + 0.5 && !(fly(p[0]) && d < w + 2.2 && p[0] > 1476) : d > w + (p[0] < 1470 ? 1.9 : 1.3); if (!g) n.item++; return g; }); });
      // 道の上をわたる電線
      N.WR = N.WR.filter(function (w) { for (var i = 0; i <= 8; i++) { var t = i / 8, p = on(w[0] + (w[3] - w[0]) * t, w[2] + (w[5] - w[2]) * t, 12); if (p && p[0] > 4 && Math.abs(p[1]) < C.w(p[0]) + 1 && fly(p[0])) { n.wire++; return false; } } return true; });
      // 人
      for (var i = N.men.length - 1; i >= 0; i--) { var a = N.men[i], q = a.w.at(Math.abs(((a.s % (2 * a.w.len)) + 2 * a.w.len) % (2 * a.w.len) - a.w.len), {}), p = on(q.x - q.dz * a.e, q.z + q.dx * a.e, 12); if (p && p[0] > 4 && Math.abs(p[1]) < C.w(p[0]) + 0.6) { N.men.splice(i, 1); n.men++; } }
      C.swept = n; C.nori = C.nori || N; N.setRun(1);
    });
    // 止まった車を、いまの周のぶんに入れかえる
    N.setRun = function (r) {
      MINE.forEach(function (m) { var i = m[0].L.indexOf(m[1]); if (i >= 0) m[0].L.splice(i, 1); }); MINE = [];
      (C.CAR[r] || []).forEach(function (c, i) { var p = C.pos(c.s, c.d), k = Math.floor(p[0] / CS) + '_' + Math.floor(p[2] / CS), col = c.t === 'taxi' ? TX[i % 4] : c.t === 'trk' ? TR[i % 3] : c.t === 'bus' ? BS[i % 3] : c.t === 'ktr' ? COL[0] : COL[(i * 5 + r) % 8], a = [c.t, p[0], C.y(c.s, c.d), p[2], C.yaw(c.s) + (c.dir < 0 ? Math.PI : 0), rgb(col), 4294967295, 0], q = N.cell[k] || (N.cell[k] = { x: (Math.floor(p[0] / CS) + 0.5) * CS, z: (Math.floor(p[2] / CS) + 0.5) * CS, L: [] }); q.L.push(a); MINE.push([q, a]); });
    };
    return UP.NORI = N;
  };
})(typeof window !== 'undefined' ? window : globalThis);

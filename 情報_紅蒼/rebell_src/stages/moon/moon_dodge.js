// 志布志「紅い月へ」: よける決まり。当たりの形（翼の先まで）・のけぞり・すれすれと いきおい・通れる道
//   画面なしで動く。M.newSim が M.dodge(S) をよぶ。障害物 S.ob の形は q.t:
//     's' 丸 { r }   'b' 箱 { hx, hy, hz, rl（傾き） }   'r' 回る腕 { n 本, len 長さ, hw 太さの半分, hub 軸の太さ, a 角, w 回る速さ, hz }
//     'h' 穴のあいた板 { hx, hy, hz, or（外も丸いとき、その半径）, hole: 'c'（丸 gr）か 'r'（四角 gx, gy）, ox, oy（穴のずれ） }
(function (root) {
  'use strict';
  var M = root.MOON, clamp = M.clamp, damp = M.damp, PI = Math.PI, DT = 1 / 60;
  var ZF = 2.6, ZB = 1.8;      // 船の前とうしろの長さ（当たりの奥ゆき）

  // ================================================================ 形
  // 船の当たり: [横, 高さ, 太さ]。見えている形（翼の先 ±4.48）の少し内がわ。はじめの 2 つが胴体（と風防）、つぎの 2 つが推進器、あとが翼
  M.SHIP = [[0, 0.1, 0.55], [0, 0.72, 0.3], [1.45, 0.02, 0.5], [-1.45, 0.02, 0.5], [2.45, 0.12, 0.18], [-2.45, 0.12, 0.18], [3.1, 0.23, 0.18], [-3.1, 0.23, 0.18], [3.7, 0.25, 0.16], [-3.7, 0.25, 0.16], [4.14, 0.16, 0.16], [-4.14, 0.16, 0.16]];
  M.hitPts = function (P) {      // 今の傾きで、世界のどこにあるか。回転よけのあいだは胴体だけ
    var c = Math.cos(P.roll || 0), s = Math.sin(P.roll || 0), w = Math.cos((P.ax || 0) * 0.95), n = P.rollT > 0 ? 2 : M.SHIP.length, a = [], i;
    for (i = 0; i < n; i++) { var q = M.SHIP[i]; a.push([P.x + (q[0] * c - q[1] * s) * w, P.y + q[0] * s + q[1] * c, q[2]]); } return a;
  };
  function box(x, y, hx, hy) { var a = Math.abs(x) - hx, b = Math.abs(y) - hy; return a > 0 && b > 0 ? Math.sqrt(a * a + b * b) : a > b ? a : b; }
  // 点から障害物までの、正面から見た距離（中は負）。dz = 丸い物の中心までの、前後のずれ
  M.obD = function (q, x, y, dz) {
    var X = x - q.x, Y = y - q.y - (q.oy2 || 0), c, s, d, i, r;
    if (q.t === 's') { r = q.r * 0.9; if (dz) { r = r * r - dz * dz; if (r <= 0) return 99; r = Math.sqrt(r); } return Math.sqrt(X * X + Y * Y) - r; }
    if (q.t === 'r') { d = Math.sqrt(X * X + Y * Y) - q.hub; for (i = 0; i < q.n; i++) { c = Math.cos(q.a + i / q.n * PI * 2); s = Math.sin(q.a + i / q.n * PI * 2); d = Math.min(d, box(X * c + Y * s - q.len / 2, Y * c - X * s, q.len / 2, q.hw)); } return d; }
    if (q.t === 'h') { r = q.hole === 'c' ? Math.sqrt((X - q.ox) * (X - q.ox) + (Y - q.oy) * (Y - q.oy)) - q.gr : box(X - q.ox, Y - q.oy, q.gx, q.gy); return Math.max(q.or ? Math.sqrt(X * X + Y * Y) - q.or : box(X, Y, q.hx, q.hy), -r); }
    if (q.rl) { c = Math.cos(q.rl); s = Math.sin(q.rl); return box(X * c + Y * s, Y * c - X * s, q.hx, q.hy); }
    return box(X, Y, q.hx, q.hy);
  };
  M.obN = function (q, x, y) { var e = 0.02, a = M.obD(q, x + e, y) - M.obD(q, x - e, y), b = M.obD(q, x, y + e) - M.obD(q, x, y - e), l = Math.sqrt(a * a + b * b); return l < 1e-6 ? [0, 1] : [a / l, b / l]; };
  M.obZ = function (q) { return q.t === 's' ? q.r * 0.9 : q.hz; };
  // 船の点のうち、いちばん近い（深い）点 → { d, i, x, y }
  M.hitD = function (q, pts, dz) { var b = null, i; for (i = 0; i < pts.length; i++) { var d = M.obD(q, pts[i][0], pts[i][1], dz) - pts[i][2]; if (!b || d < b.d) b = { d: d, i: i, x: pts[i][0], y: pts[i][1] }; } return b; };
  // 弾が、回る腕や穴の板に当たる所（0〜1）。当たらなければ -1
  M.segOb = function (s, q) { var k = (q.z - s.pz) / ((s.z - s.pz) || 1e-9); return k < 0 || k > 1 ? -1 : M.obD(q, s.px + (s.x - s.px) * k, s.py + (s.y - s.py) * k) < s.r * 0.5 ? k : -1; };
  // 前後の重なり: rel = 今の相手までの距離、was = 1 コマ前。null = 重ならない、数 = 丸い物の中心までのずれ
  M.hitZ = function (rel, was, hz) { if (rel > ZF + hz || was < -ZB - hz) return null; return rel > ZF ? rel - ZF : was < -ZB ? -ZB - was : 0; };

  // ================================================================ 遊びへ足す
  M.dodge = function (S) {
    var P = S.P;
    S.put = function (t, q) { var o = { t: t, k: t, x: 0, y: 0, z: 0, hz: 1, vx: 0, vy: 0, vz: 0, d: 12, age: 0, on: true }, a; for (a in q) o[a] = q[a]; if (q.dz !== undefined) o.z = S.z + q.dz; S.ob.push(o); return o; };
    // ---- のけぞり: 当たった側と反対へはじかれ、胴体なら機首がはね上がり、翼の先ならくるっと回る
    S.flow = 0; S.graze = 0; S.grC = 0; S.bump = 0; P.rx = P.ry = P.rr = P.rz = 0; P.reel = null; var by = null, grT = 0, grW = 0, whT = 0, stay = 0, bt = [];
    // 一言の案内: 1 回の旅で 1 度だけ（S.run.tips に覚える）
    var TIP = { graze1: 1, crash1: 2, flowmax: 4, slowtip: 8 }; function tip(id) { if (S.run.tips & TIP[id]) return; S.run.tips |= TIP[id]; S.say(id); }
    function reel(nx, ny, body, k, q) { P.reel = { t: 0, T: 0.4 + 0.24 * k, nx: nx, ny: ny, body: body, k: k }; S.v *= 1 - 0.6 * k; if (S.mode === 'free') P.sp *= 1 - 0.5 * k; else if (k > 0.5) { P.vx = nx * 34; P.vy = ny * 28; } q.nx = nx; q.ny = ny; q.body = body; q.s = k; S.emit('reel', q); }
    S.onHurt = function (d, x, y, z, why) {      // S.hitP が、傷を受けたときによぶ
      var q = { x: x, y: y, z: z, d: d, why: why }, dx = P.x - x, dy = P.y - y, l = Math.sqrt(dx * dx + dy * dy); S.flow = 0; S.grC = 0;
      if (by) { P.inv = 1.3; stay = 0; reel(by.n[0], by.n[1], by.body, 1, q); return; } if (S.mode === 'free' && why === 'hull') { reel(0, 1, true, 0.8, q); return; }
      var big = why !== 'shot' && why !== 'missile' && why !== 'fire', side = l > 0.4 ? [dx / l, dy / l] : [P.vx < 0 ? 0.5 : -0.5, 0.86]; reel(side[0], side[1], true, big ? 0.75 : 0.34, q);
    };
    S.crash = function (q, h) { var n = M.obN(q, h.x, h.y), hit; by = { n: n, body: h.i < 4 }; hit = S.hitP(q.d, h.x, h.y, P.z + 2, q.k); by = null; if (hit) { S.bump++; bt.push(S.t); if (bt.length > 3) bt.shift(); tip('crash1'); if (bt.length > 2 && S.t - bt[0] < 12) tip('slowtip'); q.hitBy = 1; q.flash = 1; if (q.t === 's' && q.hp) S.crack(q, 1); } return hit; };
    S.unreel = function () { P.reel = null; P.rx = P.ry = P.rr = P.rz = 0; };
    S.reelCtl = function () { var r = P.reel; return r ? 1 - (r.k > 0.5 ? 0.8 : 0.3) * (1 - M.ss(0.3, 1, r.t / r.T)) : 1; };      // かじの効き
    S.pace = function () { var r = P.reel; return (1 + 0.22 * S.flow) * (r ? 1 - 0.5 * r.k * (1 - r.t / r.T) : 1); };      // 速さの倍率
    S.reelStep = function () {      // 1 コマ分の姿勢（絵が読む）。rx = 首ふり上下（負が上）、ry = 左右、rr = 回り、rz = うしろへのずれ
      if (grW > 0) { grW -= DT; if (grW <= 0) S.grC = 0; } if (grT > 0) grT -= DT; if (whT > 0) whT -= DT; if (S.flow > 0) S.flow = Math.max(0, S.flow - 0.035 * DT);
      var r = P.reel, u, w; if (!r) return; r.t += DT; u = r.t / r.T; if (u >= 1) { S.unreel(); return; } w = u < 0.16 ? M.io(u / 0.16) : Math.exp(-(u - 0.16) * 3.1) * Math.cos((u - 0.16) * 4.2) * (1 - M.ss(0.8, 1, u));
      P.rx = -(r.body ? 1.05 : 0.35) * r.k * w; P.ry = -r.nx * (r.body ? 0.3 : 0.55) * r.k * w; P.rz = -4.2 * r.k * w; P.rr = r.body ? -r.nx * 0.7 * r.k * w : (r.nx < 0 ? 1 : -1) * PI * 2 * M.io(u);
    };

    // ---- すれすれ: 当たらずに、ふちの 1.6 以内をぬける
    var NEAR = 1.6;
    function graze(q, side, roll) {
      if (grT > 0) return; grT = 0.12; grW = 2.6; S.graze++; S.grC++; var pts = (100 + 50 * Math.min(10, S.grC - 1)) * (roll ? 2 : 1); S.score += pts; S.flow = Math.min(1, S.flow + 0.13 + 0.01 * Math.min(7, S.grC)); P.bst = Math.min(100, P.bst + 6); P.cross = Math.min(100, P.cross + 1.2); tip('graze1'); if (S.flow >= 1) tip('flowmax');
      S.emit('graze', { x: P.x + side * 4.2, y: P.y, z: P.z, n: S.grC, pts: pts, side: side, roll: roll ? 1 : 0 });
    }

    // ---- 障害物を動かして、当たりを見る（奥へ進む区間）
    S.obs = function () {
      S.courseStep(); var a = S.ob, i, n = 0, pts = null, all = null, inside = false; for (i = 0; i < a.length; i++) {
        var q = a[i]; if (q.dead) continue; q.age += DT; if (q.flash > 0) q.flash -= DT * 6; if (q.upd) q.upd(q); q.x += q.vx * DT; q.y += q.vy * DT; q.z += q.vz * DT; if (q.t === 's') { q.a += q.wx * DT; q.b += q.wy * DT; } else if (q.t === 'r') q.a += q.w * DT;
        var hz = M.obZ(q), rel = q.z - P.z, was = q.rel === undefined ? rel + (S.v - q.vz) * DT : q.rel, dz; q.rel = rel; if (rel + hz < -26) continue; a[n++] = q; if (q.pass || q.on === false) continue;
        dz = M.hitZ(rel, was, hz); if (dz === null) { if (q.md !== undefined && !q.done) gone(q); continue; }
        if (!pts) { pts = M.hitPts(P); all = P.rollT > 0 ? M.hitPts({ x: P.x, y: P.y, roll: P.roll, ax: P.ax, rollT: 0 }) : pts; } var h = M.hitD(q, pts, dz), m = h.d; if (h.d < 0) { inside = true; if (P.inv <= 0) S.crash(q, h); }
        if (P.rollT > 0) { m = M.hitD(q, all, dz).d; if (m < NEAR) q.mr = 1; } if (q.md === undefined || m < q.md) { q.md = m; q.ms = q.t === 'h' ? (h.x < P.x ? -1 : 1) : q.x < P.x ? -1 : 1; } if (P.inv > 0) q.mi = 1;
        if (hz > 14 && !q.mi && !q.hitBy && m >= 0 && m < NEAR) { q.gt = (q.gt || 0) + DT; if (q.gt > 0.5) { q.gt = 0; graze(q, q.ms, false); } }
      } a.length = n;
      if (inside && P.inv > 0 && P.inv < DT * 2.5 && stay < 0.7) { P.inv += DT; stay += DT; }      // 無敵が切れる所で、まだ中にいるなら、少し待つ
    };
    function gone(q) {      // 通りすぎた
      q.done = 1; if (q.md < 9 && whT <= 0) { whT = 0.09; S.emit('whoosh', { x: q.ms * Math.max(1, q.md + 4), g: clamp(1 - Math.max(0, q.md) / 9, 0.05, 1), big: M.obZ(q) }); }
      if (!q.hitBy && !q.mi && q.md < NEAR && (q.md >= 0 || q.mr) && !(M.obZ(q) > 14)) graze(q, q.ms, q.mr && q.md < 0.3);
    }
  };
})(typeof window !== 'undefined' ? window : globalThis);

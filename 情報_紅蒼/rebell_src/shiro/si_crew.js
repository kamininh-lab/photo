// 第6章 第3話「城山」：乗り手とバイクの動き。si_race.js の数字（道のり・よこ・高さ・かたむき）を、バイクと体の姿に直す
//   P = UP.newCrew(Z)  P.step(d) 1 こま・P.put(put) バイクを出す・P.at(i) 二人のバイクの場所・P.free() 場面で手で置くときの切りかえ
//   ばね（サスペンション）・体のうき・ひざ・見る向きは、起きた事（とぶ・着く・入れかわる）から ここで作る
(function (G) {
  'use strict';
  var UP = G.UP, C = UP.CO, S = UP.SO, cl = UP.cl, sm = UP.sm, lerp = UP.lerp, IDS = UP.IDS, PI = Math.PI;
  // ばね 1 本：x = ちぢみ（m）
  function spring() { return { x: 0, v: 0, step: function (dt, g, k, c) { var n = Math.max(1, Math.ceil(dt * 240)), h = dt / n; while (n--) { this.v += ((g - this.x) * k - this.v * c) * h; this.x = cl(this.x + this.v * h, -0.05, 0.16); if (this.x === 0.16 && this.v > 0 || this.x === -0.05 && this.v < 0) this.v *= -0.2; } return this.x; } }; }
  // バイク 1 台を、道の上の数字から置く。o = { s, d, y, p, lean, air, v, vd }
  function place(m, o, dt) {
    var q = m.bk.q, w = m.pos, yw, D, lift, v = o.v || 0, k = C.k(o.s); C.pos(o.s, o.d, w); yw = C.yaw(o.s); m.vd += ((o.vd || 0) - m.vd) * (1 - Math.exp(-dt * 7)); D = o.p - Math.atan(C.slope(o.s, o.d, o.y));
    var g = C.gy(o.s, o.d, o.y), cp = 0.6 * Math.cos(o.p), sp = 0.6 * Math.sin(o.p), y; lift = cl(0.83 * Math.max(C.gy(o.s + cp, o.d, o.y) - g - sp, C.gy(o.s - cp, o.d, o.y) - g + sp), 0, 0.5);      // 前か うしろの車輪が、道にめりこまない高さに（がけの向こうの車輪は、うくだけ）
    q.x = w[0]; q.z = w[2]; y = Math.max(o.y, g + (o.w1 === 0 ? 0 : lift)) + 0.012; if (o.run && m.yv !== undefined && dt > 0) { cp = m.yv + Math.min(0, m.yw || 0) * dt - 0.045; if (y < cp && m.yv - y < 6) y = cp; m.yw = (y - m.yv) / dt; } q.y = y; m.yv = o.run ? y : undefined;      // 走っている間は、足もとの しわが急になくなっても、1 こまで落ちない
    q.yaw = yw - Math.atan2(m.vd, Math.max(6, v)) * 0.9; q.pit = o.p; q.lean = o.lean; m.st += (cl(k * 1.15 / Math.max(0.3, 1), -0.3, 0.3) - cl(m.vd * 0.02, -0.12, 0.12) - q.lean * 0.10 - m.st) * (1 - Math.exp(-dt * 9)); q.st = m.st;
    if (m.air && !o.air) { m.f.v += 1.2 + 2.2 * (o.imp || 0.5) + Math.max(0, -D) * 4; m.r.v += 1.2 + 2.2 * (o.imp || 0.5) + Math.max(0, D) * 4; m.land = 1; } m.air = o.air; m.land *= Math.exp(-dt * 5);
    var ax = cl((v - m.v) / Math.max(dt, 1e-3), -30, 30); m.v = v; m.ax += (ax - m.ax) * (1 - Math.exp(-dt * 10)); q.cf = m.f.step(dt, o.air ? -0.045 : 0.030 - m.ax * 0.0016 + (o.rough || 0) * 0.02 * Math.sin(m.t * 58), 420, 24); q.cr = m.r.step(dt, o.air ? -0.045 : 0.030 + m.ax * 0.0016 + (o.rough || 0) * 0.02 * Math.sin(m.t * 58 + 2), 420, 24); m.t += dt; q.wf = (q.wf + v * dt / S.BIKE.rf) % (2 * PI); q.wr = (q.wr + (v + (o.spin || 0)) * dt / S.BIKE.rr) % (2 * PI); return D;
  }
  function rig(w) { return { bk: UP.newBike(w), pos: [0, 0, 0], vd: 0, st: 0, v: 0, ax: 0, air: false, land: 0, t: Math.random() * 9, f: spring(), r: spring() }; }
  UP.bikeRig = rig; UP.placeBike = place;

  UP.newCrew = function (Z) {
    var GS = Z.GS, st = Z.st, P = { hide: [0, 0], auto: true, foes: [], me: [], t: 0 }, W = ['k', 'a'], o = [{}, {}], L = P.me = IDS.map(function (id, i) { var m = rig(W[i]); m.g = GS[id]; m.i = i; m.rd = m.g.rd = UP.newRider(Z.K, m.g, m.bk); m.wv = [0, 0, 0]; m.wa = [0, 0, 0]; m.last = null; m.up = m.fb = m.tk = 0; m.g.play('idle', { fade: 0 }); return m; });
    // 顔：ふだんは、走りのようすで決まる。P.face(だれ, 顔, 秒) で、少しの間だけ変える
    var GRIN = ['laugh', 'smile']; P.face = function (i, f, sec) { var m = L[i]; m.fc = f === 'grin' ? GRIN[i] : f; m.ft = sec || 1.2; };
    function mood(m, i, dt) { var B = Z.R.P, a = B.f === i, g; if (m.ft > 0) { m.ft -= dt; if (m.ft > 0) { m.g.face = m.fc; return; } } g = B.over === i ? 'pain' : Z.R.mode === 'guard' ? Z.R.gust > 0.3 && a ? 'pain' : 'serious' : i ? a && (B.tb || Math.abs(B.lean) > 0.35) ? 'serious' : 'normal' : a && B.tb ? 'laugh' : 'smile'; m.g.face = g; }
    P.at = function (i) { return L[i].bk.q; }; P.fresh = function () { L.forEach(function (m) { m.last = null; m.rd.fresh = true; m.vd = m.st = 0; m.f.x = m.r.x = 0.03; m.f.v = m.r.v = 0; m.air = false; }); P.foes.forEach(function (f) { f.last = null; f.on = false; f.e = null; f.yv = undefined; }); L.forEach(function (m) { m.ft = 0; m.p0 = m.of = m.yv = undefined; m.d0 = null; m.fl = m.ri = 0; }); };
    // 速さと加速度（髪とすそに あたる風）
    function wind(m, dt) { var q = m.bk.q, p = [q.x, q.y, q.z], i, v; if (!m.last || dt <= 0) { m.last = p; m.wa = [0, 0, 0]; if (dt > 0 || !m.wv) m.wv = [Math.sin(q.yaw) * m.v, 0, Math.cos(q.yaw) * m.v]; return; } for (i = 0; i < 3; i++) { v = (p[i] - m.last[i]) / dt; if (Math.abs(v) > 90) v = m.wv[i]; m.wa[i] += (cl((v - m.wv[i]) / dt, -60, 60) - m.wa[i]) * (1 - Math.exp(-dt * 16)); m.wv[i] += (v - m.wv[i]) * (1 - Math.exp(-dt * 22)); } m.last = p; }

    // ---------- 走っている間 ----------
    function race(dt, inp) {
      var R = Z.R, B = R.P; if (!R) return; L.forEach(function (m, i) {
        var q = R.pose(i, o[i]), r = m.rd, f = B.f === i, D, nx, k, y; q.run = 1; q.v = B.v; q.vd = f && !(R.ln > 0) || !m.d0 ? B.vd : (q.d - m.d0[0]) / Math.max(dt, 1e-3) * 0.6; m.d0 = [q.d]; q.imp = B.imp || 0.4; q.rough = B.nami && !q.air ? 1 : B.sf === 'hai' && !q.air ? 0.35 : 0; q.spin = f && B.tb ? 6 : 0; k = !q.sw && q.w > 0.5 && !(R.ln > 0.4) && !(Z.C && Z.C.sw > 0.1) ? 0.42 : 0; m.of = m.of === undefined ? k : m.of + (k - m.of) * (1 - Math.exp(-dt * 6)); if (m.of > 0.002) q.d = cl(q.d + m.of, -C.w(q.s) + 0.4, C.w(q.s) - 0.4); if (q.fall) { q.lean = m.fl = lerp(m.fl || 0, 1.32, 1 - Math.exp(-dt * 7)); q.p = m.fp = lerp(q.p, 0, 0.6); m.ri = 1; } else { if (m.ri > 0) { if (m.ri === 1) { m.ol = m.fl - q.lean; m.op = m.fp - q.p; } m.ri = Math.max(0, m.ri - dt / 0.55); y = m.ri * m.ri * (3 - 2 * m.ri); q.lean += m.ol * y; q.p += m.op * y; } m.fl = q.lean; }      // ころんだあとは、0.5 秒で おきあがる
        D = place(m, q, dt); wind(m, dt); m.bk.q.ht += (B.h[i] - m.bk.q.ht) * (1 - Math.exp(-dt * 6)); m.bk.q.tb += ((f && B.tb ? 1 : 0) + (B.bT > 0 && f ? 0.6 : 0) - m.bk.q.tb) * (1 - Math.exp(-dt * 10));
        // 体：とぶ前とこまかい しわの上では 腰をうかせ、曲がり角では内がわへ、ターボでは ふせる
        nx = C.hump(q.s + 5, q.d) > 0.15 || B.nami; y = f ? inp.y || 0 : cl((q.p - (m.p0 === undefined ? q.p : m.p0)) / Math.max(dt, 1e-3) * -0.5, -1, 1); m.p0 = q.p; r.up = q.air ? 0.85 : nx ? 0.72 : m.land > 0.1 ? 0.55 : Math.abs(q.lean) > 0.35 ? 0.05 : 0.12; r.fb = cl((q.air ? y * 0.95 : m.land > 0.1 ? 0.2 : y < -0.2 ? -0.8 : 0) + (B.bT > 0 && !q.air ? -0.25 : 0), -1, 1); r.tuck = q.air ? 0 : f && B.tb ? 0.85 : f ? 0.25 : 0.62 * (B.tail > 0.4 || !f ? 1 : 0); r.hang = cl(q.lean * 0.85, -0.85, 0.85) * (q.air ? 0.3 : 1); r.sh = q.rough + (B.over === i ? 0.6 : 0);
        k = C.k(q.s + 14); r.ly = cl(k * 7, -0.55, 0.55); r.lx = q.air ? cl(0.10 - (m.bk.q.pit || 0) * 0.5, -0.35, 0.5) : 0; if (q.sw && q.swt < 0.8) { r.ly = -B.sw.side * q.sw * 0.7 * Math.sin(PI * cl(q.swt / 0.8, 0, 1)); } if (q.fall) { r.up = 0.3; r.hang = 0.6; r.sh = 0.6; }
        m.bk.pose(); r.set(dt, m.wv, m.wa); });   // 持ち手の場所は、いま置いたバイクから取る
    }
    // ---------- 相手（前の夕方の影・伝令・坂くだりの、自分の前の走り） ----------
    function foe(j) { var f = P.foes[j]; if (!f) { f = P.foes[j] = rig('t'); f.k = 0; f.e = null; } return f; }
    function rivals(dt) {
      var R = Z.R, j = 0, B = R.P, i, e, f, q; function one(e, k) { f = foe(j++); if (f.e !== e) { f.e = e; f.last = null; f.air = false; f.vd = f.st = 0; f.yv = undefined; } q = { s: e.s, d: e.d, y: e.y, p: e.p, lean: e.lean, air: e.air, v: e.v, vd: e.vd, imp: e.imp || 0.4, spin: 0, run: 1 }; place(f, q, dt); f.bk.pose(); f.k = k; f.ba = undefined; f.al = k ? cl(e.al, 0, 1) : 1; f.on = true; f.dead = k && !e.on ? 1 : 0; f.bk.q.ht = k ? 0 : R.T.h; f.bk.q.tb = k ? 0.2 : T_esc(R.T); f.t0 = (f.t0 || 0) + dt; }
      function T_esc(T) { return T.esc ? 1 : 0.35; } if (R.T.on) one(R.T, 0); for (i = 0; i < R.E.length; i++) one(R.E[i], 1); if (P.old && P.old.on) { one(P.old, 1); f.k = 2; } for (; j < P.foes.length; j++) P.foes[j].on = false;
    }
    P.step = function (dt, inp) { P.t += dt; if (P.auto && Z.R) { race(dt, inp || {}); rivals(dt); L.forEach(function (m, i) { mood(m, i, dt); }); } else { if (P.script) P.script(dt); L.forEach(function (m) { if (m.rd.w > 0) { wind(m, dt); m.bk.pose(); m.rd.set(dt, m.wv, m.wa); } }); P.foes.forEach(function (f) { if (f.on) f.bk.pose(); }); } L.forEach(function (m) { var g = m.g; g.tick(dt); g.look(dt); }); };
    // 絵にする前に：バイクの行列を作り、二人の姿を決める
    P.pose = function () { var e = Z.C && Z.C.eye; L.forEach(function (m) { m.bk.pose(); }); P.foes.forEach(function (f) { if (!f.on) return; f.bk.pose(); var q = f.bk.q; f.nr = f.k && e ? sm(1.6, 3.8, Math.hypot(q.x - e[0], q.y + 0.9 - e[1], q.z - e[2])) : 1; }); };      // nr：カメラのすぐ前に来た影は、うすくする
    P.put = function (put) { L.forEach(function (m, i) { if (!P.hide[i] && !m.nobike) m.bk.put(put); }); P.foes.forEach(function (f) { if (!f.on || f.al * (f.nr === undefined ? 1 : f.nr) <= 0.02) return; f.bk.q.gw = f.k === 2 ? [0.20, 0.72, 0.56] : f.k ? [0.9, 0.52, 0.16] : null; f.bk.q.nk = undefined; f.bk.put(put, f.k === 2 ? 0.40 * f.nr : f.k ? 0.62 * f.al * f.nr : f.ba === undefined ? f.al : f.ba); if (P.rider) P.rider(put, f); }); };
    return P;
  };
})(typeof window !== 'undefined' ? window : globalThis);

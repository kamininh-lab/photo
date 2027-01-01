// 第6章 第5話「桜島」：兵と時守の姿。第6章 第1話と同じ 帝国の鎧のモデル（HS）を、毎こま 形を計算して 世界の絵に まぜる
//   F = UP.newFoes(V, W, E)  1 こま = F.step(dt) → F.put(t, 目)（V.begin のあと）   F.boss = 時守の体（F.boss.at(骨, x, y, z) = 体のある所の、世界の場所）
//   場面では F.act = { clip, t, yaw, … } で、時守を 好きな姿にできる
(function (G) {
  'use strict';
  var UP = G.UP, HS = G.HS, cl = UP.cl, sm = UP.sm, lerp = UP.lerp, ang = UP.ang, PI = Math.PI;
  UP.newFoes = function (V, W, E) {
    var M = HS.read(), m = M.g, nb = m.nb, LD = m.lods, max = 0, WH = UP.MAT.white.i, buf, f32, i8, u8, P = new Float32Array(LD[0].nv * 6), HOT = { 1: [1.0, 0.44, 0.24], 2: [1.0, 0.80, 0.46], 3: [1.0, 0.66, 0.30], 4: [1.0, 0.60, 0.26], 5: [1.0, 0.72, 0.36] }, F = { act: null, bodies: [] };
    // ひざをついて、遠くを見る姿（手本の動きに無いので、骨の向きを ここで決める）。hold 0 = うつむく、1 = 顔を上げる。角は x 前へ たおす・z 横（左の うでは − で 体へ）
    (function () {
      function qu(r) { var a = Math.sin(r[0] / 2), b = Math.cos(r[0] / 2), c = Math.sin((r[1] || 0) / 2), d = Math.cos((r[1] || 0) / 2), e = Math.sin((r[2] || 0) / 2), f = Math.cos((r[2] || 0) / 2), x = d * a, y = c * b, z = -c * a, w = d * b; return [x * f + y * e, y * f - x * e, z * f + w * e, w * f - z * e]; }
      var A = { hips: [0.06], spine: [0.10], chest: [0.06], thighL: [-1.66, 0, 0.16], shinL: [1.62], footL: [-0.02], thighR: [0.02, 0, -0.10], shinR: [1.56], footR: [0.62], toeR: [-0.62], armL: [-0.52, 0, -0.30], foreL: [-0.62, 0, -0.14], handL: [0.1], lamp: [0.92], armR: [-0.30, 0, 0.36], foreR: [-0.56, 0, 0.16], capeA1: [0.02], capeB1: [0.02], capeC1: [0.02], capeA3: [0.10, 0, 0.04], capeB3: [0.12], capeC3: [0.10, 0, -0.04], capeA4: [1.02], capeB4: [1.08], capeC4: [1.02], tabA1: [-1.22, 0, 0.1], tabA2: [0.66], tabA3: [0.50], tabB1: [-0.34], tabB2: [0.22], tabB3: [0.10] };
      function kata(o) { var Q = new Float32Array(nb * 4), n, i; for (i = 0; i < nb; i++) Q[i * 4 + 3] = 1; [A, o].forEach(function (S) { for (n in S) Q.set(qu(S[n]), m.by[n] * 4); }); return Q; }
      var c0 = m.clips.post, a = kata({ neck: [0.26], head: [0.30] }), b = kata({ neck: [-0.20], head: [-0.36], spine: [0.02], chest: [-0.06] }), q = new Float32Array(nb * 8), p = new Float32Array(m.nt * 6), k, h = m.ti[m.by.hips] * 3; q.set(a); q.set(b, nb * 4);
      for (k = 0; k < m.nt * 3; k++) p[k] = p[k + m.nt * 3] = c0.p[k]; p[h] = p[h + m.nt * 3] = 0; p[h + 1] = p[h + 1 + m.nt * 3] = 0.535; p[h + 2] = p[h + 2 + m.nt * 3] = 0; m.clips.hiza = Object.assign({}, c0, { n: 2, dur: 1, q: q, p: p });
    })();
    LD.forEach(function (L) { max = Math.max(max, L.ni); L.S = new Int16Array(L.vb); L.U = new Uint8Array(L.vb); L.I = new Int8Array(L.vb); }); buf = new ArrayBuffer(max * 32); f32 = new Float32Array(buf); i8 = new Int8Array(buf); u8 = new Uint8Array(buf);
    function body(sc, spear, far) {
      var q = V.addDyn(max), Y = { x: 0, y: -999, z: 0, yaw: 0, hy: 0, al: 1, fire: 1, on: false, clip: 'post', t: 0, rate: 1, sc: sc, tone: -1, tint: [1, 1, 1], gw: [0, 0, 0], hot: null }, A = { m: m, sc: sc, Q: new Float32Array(nb * 4), T: new Float32Array(m.nt * 3) }, Q0 = new Float32Array(nb * 4), T0 = new Float32Array(m.nt * 3), B = new Float32Array(nb * 12), fk = 1, fd = 0.3, hide = new Uint8Array(nb); if (!spear) hide[m.by.spear] = 1; A.Q.fill(0); q.n = 0;
      Y.play = function (n, f) { if (Y.clip === n && f !== undefined && f >= 0 && !Y.again) return; Y.again = 0; if (f > 0) { Q0.set(A.Q); T0.set(A.T); fk = 0; fd = f; } else fk = 1; Y.clip = n; Y.t = 0; };
      // 動きの とちゅうの 好きな所へ（hold = 止めた姿）
      Y.hold = function (n, t, f) { if (Y.clip !== n) Y.play(n, f || 0.2); Y.rate = 0; Y.t = t * m.clips[n].dur; };
      Y.tick = function (dt) { var c = m.clips[Y.clip]; Y.t += dt * Y.rate; if (Y.t > c.dur) Y.t = /fall|stagger|getup|attack|hiza/.test(Y.clip) ? c.dur : Y.t % c.dur; fk = Math.min(1, fk + dt / fd); };
      Y.at = function (bn, x, y, z) { var j = m.by[bn] * 12; return [B[j] * x + B[j + 1] * y + B[j + 2] * z + B[j + 3], B[j + 4] * x + B[j + 5] * y + B[j + 6] * z + B[j + 7], B[j + 8] * x + B[j + 9] * y + B[j + 10] * z + B[j + 11]]; };
      Y.pose = function () { HS.sample(m, m.clips[Y.clip], Y.t, A.Q, A.T); if (fk < 1) { var w = 1 - fk * fk * (3 - 2 * fk); HS.mix(m, A.Q, A.T, Q0, T0, w, w); } A.sc = Y.sc; HS.bones(A, B, 0, Y.x, Y.y, Y.z, PI - Y.yaw, Y.hy, hide); Y.hand = Y.at('handR', -0.45, 0.93, 0.1); Y.handL = Y.at('handL', 0.45, 0.93, 0.1); Y.chest = Y.at('chest', 0, 1.32, 0.12); Y.head = Y.at('head', 0, 1.76, 0.02); };
      Y.build = function (eye) {
        if (!Y.on || Y.al < 0.02) { q.n = 0; return; } var d = Math.hypot(Y.x - eye[0], Y.y - eye[1], Y.z - eye[2]) / Y.sc; if (d > (far || 90)) { q.n = 0; return; } Y.pose(); var L = LD[d < 11 ? 0 : d < 50 ? 1 : 2], S = L.S, U = L.U, I = L.I, X = L.ix, i, o, a, b, w, v, k = 1 / M.ps, n = 0, x, y, z, ex, ey, ez, r, j, gl, c, kk, t0 = Y.tint[0] * 0.62, t1 = Y.tint[1] * 0.62, t2 = Y.tint[2] * 0.62;
        for (i = 0; i < L.nv; i++) { o = i * 8; b = i * 16; x = S[o] * k; y = S[o + 1] * k; z = S[o + 2] * k; a = U[b + 6] * 12; j = U[b + 7] * 12; w = U[b + 10] / 255; v = 1 - w; ex = Math.max(-1, I[b + 8] / 127); ey = Math.max(-1, I[b + 9] / 127); ez = 1 - Math.abs(ex) - Math.abs(ey); if (ez < 0) { r = (1 - Math.abs(ey)) * (ex >= 0 ? 1 : -1); ey = (1 - Math.abs(ex)) * (ey >= 0 ? 1 : -1); ex = r; } r = i * 6;
          for (c = 0; c < 3; c++) { var m0 = B[a + c * 4] * w + B[j + c * 4] * v, m1 = B[a + c * 4 + 1] * w + B[j + c * 4 + 1] * v, m2 = B[a + c * 4 + 2] * w + B[j + c * 4 + 2] * v; P[r + c] = m0 * x + m1 * y + m2 * z + B[a + c * 4 + 3] * w + B[j + c * 4 + 3] * v; P[r + 3 + c] = m0 * ex + m1 * ey + m2 * ez; } }
        for (i = 0; i < L.ni; i++) { v = X[i]; b = v * 16; r = v * 6; kk = U[b + 11] & 7; gl = i >= L.glow; if (gl && kk === 5) { i += 2 - i % 3; continue; } o = n * 8; f32[o] = P[r]; f32[o + 1] = P[r + 1]; f32[o + 2] = P[r + 2]; f32[o + 4] = f32[o + 5] = 0.5; o = n * 32; w = 127 / (Math.hypot(P[r + 3], P[r + 4], P[r + 5]) || 1); i8[o + 12] = P[r + 3] * w; i8[o + 13] = P[r + 4] * w; i8[o + 14] = P[r + 5] * w; i8[o + 15] = WH;
          if (gl) { c = Y.hot || HOT[kk] || HOT[1]; w = Y.fire; u8[o + 24] = cl(c[0] * w * 150, 8, 255); u8[o + 25] = cl(c[1] * w * 150, 8, 255); u8[o + 26] = cl(c[2] * w * 150, 8, 255); u8[o + 27] = cl(102 * w, 0, 255); } else { u8[o + 24] = Math.min(255, U[b + 12] * t0 + 4); u8[o + 25] = Math.min(255, U[b + 13] * t1 + 4); u8[o + 26] = Math.min(255, U[b + 14] * t2 + 4); u8[o + 27] = 0; } u8[o + 28] = u8[o + 29] = u8[o + 30] = u8[o + 31] = 0; n++; }
        q.data(buf, n); q.al = Y.al; q.t = Y.tone; q.s = [Y.x, Y.y + 1.1 * Y.sc, Y.z, 2.2 * Y.sc]; q.gw = Y.gw; };
      F.bodies.push(Y); return Y;
    }
    var HE = [0, 1, 2].map(function () { return body(1.08, true); }), TK = F.boss = body(2.1, false, 200), last = null, arm = 0, spin = 0; TK.tint = [0.94, 0.86, 1.02]; F.clips = m.clips;

    // ---------- 兵：近くの 3 人まで ----------
    function soldier(Y, f, dt) {
      var H = UP.HEI || { warn: 0.66, go: 0.20, rec: 1.05 }, u; Y.on = true; Y.f = f; Y.tone = f.tone; Y.al = f.al; Y.fire = f.fire; Y.x = f.x; Y.y = f.y; Y.z = f.z; Y.yaw = f.yaw; Y.tint = f.tone ? [0.96, 1.0, 1.08] : [1.06, 0.94, 0.96]; Y.hot = f.tone ? [0.45, 0.78, 1.0] : null; Y.gw = [0, 0, 0];
      if (f.st === 'down') { if (Y.clip !== 'fall') { Y.play('fall', 0.08); Y.rate = 1.5; } u = Math.min(f.t, 0.5); Y.x = f.x - Math.sin(f.yaw) * u * 5.2; Y.z = f.z - Math.cos(f.yaw) * u * 5.2; Y.y = f.y + Math.max(0, 2.6 * u * (0.5 - u) * 4); u = Math.max(0, 1 - f.t * 7); Y.gw = f.tone ? [0.2 * u, 0.5 * u, u] : [u, 0.25 * u, 0.25 * u]; Y.fire = Math.max(0, 1.4 - f.t * 2.2); }
      else if (f.st === 'warn') Y.hold('attack', 0.36 * UP.ease(cl(f.t / H.warn, 0, 1)), 0.18); else if (f.st === 'go') Y.hold('attack', lerp(0.36, 0.56, cl(f.t / H.go, 0, 1))); else if (f.st === 'rec') Y.hold('attack', lerp(0.56, 1, cl(f.t / H.rec, 0, 1))); else { Y.play(f.near ? 'idle' : 'post', 0.3); Y.rate = 1; }
    }
    // ---------- 時守 ----------
    function keeper(dt) {
      var B = E.boss, Y = TK, a = F.act, k = 1 - Math.exp(-dt * 9), c, u; if (!B) { Y.on = false; if (!a || !a.on) return; Y.on = true; Y.x = a.x; Y.y = a.y; Y.z = a.z; Y.yaw = a.yaw; Y.fire = a.fire; Y.al = a.al === undefined ? 1 : a.al; Y.hot = a.hot || null; if (a.hold !== undefined) Y.hold(a.clip, a.hold, a.f || 0.4); else { Y.play(a.clip, a.f || 0.4); Y.rate = a.rate || 1; } Y.hy = a.hy || 0; return; }
      Y.on = true; Y.al = 1; Y.hy = 0; Y.x = B.x; Y.y = B.y; Y.z = B.z; Y.fire = B.fire; c = B.st === 'open' ? B.core : -1; Y.hot = c === 1 ? [0.36, 0.72, 1.0] : c === 0 ? [1.0, 0.26, 0.20] : null; u = B.hit; Y.gw = B.core ? [0.9 * u, 0.30 * u, 0.25 * u] : [0.25 * u, 0.45 * u, 0.9 * u]; var yw = B.yaw, h = B.hands[0];
      if (B.st === 'act' && h) yw = h.a; else if (B.st === 'ready' && h) yw = B.yaw - h.dir * 0.9 * sm(0, B.T, B.t); Y.yaw += ang(yw - Y.yaw) * (B.st === 'act' && h ? 1 - Math.exp(-dt * 30) : k); spin += dt * (B.st === 'act' ? 2.6 : B.st === 'open' ? 0.15 : 0.5);
      if (a) { if (a.hold !== undefined) Y.hold(a.clip, a.hold, a.f || 0.4); else { Y.play(a.clip, a.f || 0.4); Y.rate = a.rate || 1; } if (a.yaw !== undefined) Y.yaw = a.yaw; if (a.fire !== undefined) Y.fire = a.fire; if (a.hy !== undefined) Y.hy = a.hy; return; }
      if (B.st === 'ready') Y.hold('attack', 0.36 * UP.ease(cl(B.t / B.T, 0, 1)), 0.25); else if (B.st === 'act') { if (B.a[0] === 'wa') { u = (B.t - (B.ri - 1) * (B.gap || 1.12)) / 0.5; Y.hold('attack', u < 0.3 ? lerp(0.36, 0.60, u / 0.3) : lerp(0.60, 0.36, sm(0.9, 1.9, u))); } else Y.hold('attack', lerp(0.40, 0.60, cl(B.t / 0.25, 0, 1))); } else if (B.st === 'open') Y.hold('fall', B.hit > 0.3 ? 0.56 : 0.46, 0.22); else if (B.st === 'end') Y.hold('fall', 0.46, 0.5); else { Y.play('post', 0.4); Y.rate = 1; }
    }
    F.step = function (dt) {
      // だれを写すか：人に近い順。いちど決めた体は、いなくなるまで 持ちつづける
      var L = E.foes.filter(function (f) { return f.k === 'hei' && f.al > 0.02 && Math.abs(f.o.s - (E.s || 0)) < 75; }).sort(function (a, b) { return Math.abs(a.o.s - E.s) - Math.abs(b.o.s - E.s); }).slice(0, HE.length); HE.forEach(function (Y) { if (Y.f && L.indexOf(Y.f) < 0) { Y.f = null; Y.on = false; } }); L.forEach(function (f) { var Y = HE.find(function (y) { return y.f === f; }) || HE.find(function (y) { return !y.f; }); if (!Y) return; if (Y.f !== f) { Y.f = f; Y.clip = ''; Y.play('post'); } soldier(Y, f, dt); }); keeper(dt); F.bodies.forEach(function (Y) { if (Y.on) Y.tick(dt); }); };
    F.hide = function () { HE.forEach(function (Y) { Y.on = false; Y.f = null; }); TK.on = false; };
    // ---------- 置く：体・針・輪・見張りの灯・時の かべ・とばり・はがき ----------
    F.put = function (t, eye) {
      var B = E.boss, Y = TK, s, c, a; F.bodies.forEach(function (y) { y.build(eye); });
      if (Y.on && Y.al > 0.02 && Y.chest) { // 背の輪と、手の針（遠くて まだ 一度も 形を作っていない時は 置かない）
        s = Math.sin(Y.yaw); c = Math.cos(Y.yaw); a = Y.chest; var bk = F.act && F.act.ring !== undefined ? F.act.ring : 1, tilt = B && B.kneel ? 0.35 * B.kneel : 0; if (bk > 0.01) V.put('seiwa', UP.m4(a[0] - s * 0.95, a[1] + 0.45, a[2] - c * 0.95, Y.yaw, 1.55 * bk, -0.12 - tilt, spin), { al: Y.al, gw: Y.gw });
        if (!(F.act && F.act.bare)) { var up = B && B.st === 'act' ? 0.05 : B && B.st === 'ready' ? -0.9 * sm(0, B.T * 0.8, B.t) : B && (B.st === 'open' || B.st === 'end') ? 0.95 : 0.75; arm += (up - arm) * 0.25; V.put('hari0', UP.m4(Y.hand[0], Y.hand[1], Y.hand[2], Y.yaw, 1, arm, 0), { al: Y.al }); V.put('hari1', UP.m4(Y.handL[0], Y.handL[1], Y.handL[2], Y.yaw + 0.25, 1, arm * 0.8 + 0.15, 0), { al: Y.al }); } }
      if (B) { B.hands.forEach(function (h) { V.film({ k: 3, x: B.x, y: B.y + 0.06, z: B.z, yaw: h.a, a: h.len, h: 0.72, t: h.tone, al: h.on, w: B.st === 'act' ? 1 : 0 }); }); B.rings.forEach(function (r) { V.film({ k: 2, x: B.x, y: B.y, z: B.z, a: r.r, h: 2.7, t: r.tone, al: sm(0.8, 2.6, r.r) * (1 - sm(W.ARENA.r, W.ARENA.r + 1.8, r.r)), w: 1 }); }); }
      E.foes.forEach(function (f, i) { if (Math.abs(f.o.s - E.s) > 85) return; if (f.k === 'tobi') { if (f.al < 0.02) return; var k = 0.75 + 0.35 * f.al, g = 0.16 + 0.08 * Math.sin(t * 4 + i); V.put('tobi', [f.x, f.y, f.z, t * 0.5 + i, k], { t: f.tone, al: f.al, gw: f.tone ? [0.02, g * 0.6, g * 1.3] : [g * 1.3, g * 0.35, g * 0.3] }); V.put('tobiwa', UP.m4(f.x, f.y, f.z, t * 1.6 + i, k, 0.42, 0.2), { t: f.tone, al: f.al, gw: f.tone ? [0, 0.1, 0.25] : [0.25, 0.06, 0.04] }); } else if (!f.dead && (f.st === 'warn' || f.st === 'go')) V.film({ k: 3, x: f.x - Math.sin(f.yaw) * 0.6, y: f.y + 0.05, z: f.z - Math.cos(f.yaw) * 0.6, yaw: f.yaw, a: 4.1, h: f.st === 'go' ? 1.1 : 0.34, t: f.tone, al: f.st === 'go' ? 1 : sm(0, 0.35, f.t) * 0.8, w: f.st === 'go' ? 1 : 0 }); });
      E.kabe.forEach(function (k) { var b = k.o, p; if (k.al < 0.02 || Math.abs(k.s - E.s) > 90) return; p = TSat(k.s); V.film({ k: 0, x: p[0], y: b.y, z: p[2], yaw: UP.TS.yaw(k.s), a: b.hx, h: b.h, t: k.tone, al: k.al, w: k.warn }); });
      if (E.nami.on) { var n = E.nami.s, q = TSat(n); V.film({ k: 1, x: q[0], y: UP.TS.ph(n) - 7, z: q[2], yaw: UP.TS.yaw(n), a: 30, h: 26, al: 1, w: 0 }); }
      W.cards.forEach(function (c) { if (E.got[c.n] || Math.abs(c.s - E.s) > 75) return; V.put('hagaki' + (c.tone ? 1 : 0), UP.m4(c.x, c.y + 0.10 * Math.sin(t * 2.1 + c.n), c.z, t * 1.5 + c.n, 1, 0, 0.12), { t: c.tone, gw: c.tone ? [0.0, 0.06, 0.14] : [0.16, 0.05, 0.04] }); });
    }; function TSat(s) { return UP.TS.at(s, 0); }
    return F;
  };
})(typeof window !== 'undefined' ? window : globalThis);

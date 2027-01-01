// 第6章 第2話「空」：糸守（糸車の番をする、帝国の兵）。第1話と同じ兵士のモデルを、毎こま形を計算して、世界の絵に まぜて描く
//   形と動きは stages/school/src の m_bone.js・m_data.js（make_sora.py が、この前に HS として入れる）
//   Y = UP.newHeishi(V)  Y.play(動き, つなぎ秒)  Y.tick(dt)  Y.build(目)  Y.at(骨, x, y, z) = 体のある所の、世界の場所
//   ※「糸守」は この台本の中だけの呼び名。画面では、名のない兵のまま
(function (G) {
  'use strict';
  var UP = G.UP, cl = UP.cl, sm = UP.sm, PI = Math.PI, HS = G.HS;
  UP.newHeishi = function (V) {
    var M = HS.read(), m = M.g, nb = m.nb, Y = { x: 0, y: -999, z: 0, yaw: 0, hy: 0, al: 1, fire: 1, on: false, clip: 'post', t: 0, rate: 1, sc: 1 }, A = { m: m, sc: 1, Q: new Float32Array(nb * 4), T: new Float32Array(m.nt * 3) }, Q0 = new Float32Array(nb * 4), T0 = new Float32Array(m.nt * 3), B = new Float32Array(nb * 12), fk = 1, fd = 0.3, hide = new Uint8Array(nb), LD = m.lods, max = 0, W = UP.MAT.white.i, q, buf, f32, i8, u8, P = null;
    hide[m.by.spear] = 1; LD.forEach(function (L) { max = Math.max(max, L.ni); L.S = new Int16Array(L.vb); L.U = new Uint8Array(L.vb); L.I = new Int8Array(L.vb); }); q = V.addDyn(max); buf = new ArrayBuffer(max * 28); f32 = new Float32Array(buf); i8 = new Int8Array(buf); u8 = new Uint8Array(buf); P = new Float32Array(LD[0].nv * 6); q.n = 0;
    var GLOW = { 1: [1.0, 0.44, 0.24], 2: [1.0, 0.80, 0.46], 3: [1.0, 0.66, 0.30], 4: [1.0, 0.60, 0.26], 5: [1.0, 0.72, 0.36] };
    Y.play = function (n, f) { if (f > 0) { Q0.set(A.Q); T0.set(A.T); fk = 0; fd = f; } else fk = 1; Y.clip = n; Y.t = 0; };
    Y.tick = function (dt) { var c = m.clips[Y.clip]; Y.t += dt * Y.rate; if (Y.t > c.dur) Y.t = /fall|stagger|getup|attack/.test(Y.clip) ? c.dur : Y.t % c.dur; fk = Math.min(1, fk + dt / fd); };
    Y.at = function (bn, x, y, z) { var j = m.by[bn] * 12; return [B[j] * x + B[j + 1] * y + B[j + 2] * z + B[j + 3], B[j + 4] * x + B[j + 5] * y + B[j + 6] * z + B[j + 7], B[j + 8] * x + B[j + 9] * y + B[j + 10] * z + B[j + 11]]; };
    Y.pose = function () { HS.sample(m, m.clips[Y.clip], Y.t, A.Q, A.T); if (fk < 1) { var w = 1 - fk * fk * (3 - 2 * fk); HS.mix(m, A.Q, A.T, Q0, T0, w, w); } A.sc = Y.sc; HS.bones(A, B, 0, Y.x, Y.y, Y.z, PI - Y.yaw, Y.hy, hide); Y.hand = Y.at('handR', -0.45, 0.93, 0.1); Y.chest = Y.at('chest', 0, 1.32, 0.12); Y.head = Y.at('head', 0, 1.76, 0.02); };
    Y.build = function (eye) {
      if (!Y.on || Y.al < 0.02) { q.n = 0; return; } var d = Math.hypot(Y.x - eye[0], Y.y - eye[1], Y.z - eye[2]); if (d > 420) { q.n = 0; return; } Y.pose(); var L = LD[d < 14 ? 0 : d < 60 ? 1 : 2], S = L.S, U = L.U, I = L.I, X = L.ix, i, o, a, b, w, v, k = 1 / M.ps, n = 0, x, y, z, ex, ey, ez, r, j, gl;
      for (i = 0; i < L.nv; i++) { o = i * 8; b = i * 16; x = S[o] * k; y = S[o + 1] * k; z = S[o + 2] * k; a = U[b + 6] * 12; j = U[b + 7] * 12; w = U[b + 10] / 255; v = 1 - w; ex = Math.max(-1, I[b + 8] / 127); ey = Math.max(-1, I[b + 9] / 127); ez = 1 - Math.abs(ex) - Math.abs(ey); if (ez < 0) { r = (1 - Math.abs(ey)) * (ex >= 0 ? 1 : -1); ey = (1 - Math.abs(ex)) * (ey >= 0 ? 1 : -1); ex = r; } r = i * 6;
        for (var c = 0; c < 3; c++) { var m0 = B[a + c * 4] * w + B[j + c * 4] * v, m1 = B[a + c * 4 + 1] * w + B[j + c * 4 + 1] * v, m2 = B[a + c * 4 + 2] * w + B[j + c * 4 + 2] * v; P[r + c] = m0 * x + m1 * y + m2 * z + B[a + c * 4 + 3] * w + B[j + c * 4 + 3] * v; P[r + 3 + c] = m0 * ex + m1 * ey + m2 * ez; } }
      for (i = 0; i < L.ni; i++) { v = X[i]; b = v * 16; r = v * 6; k = U[b + 11] & 7; gl = i >= L.glow; if (gl && k === 5) { i += 2 - i % 3; continue; } o = n * 7; f32[o] = P[r]; f32[o + 1] = P[r + 1]; f32[o + 2] = P[r + 2]; f32[o + 4] = f32[o + 5] = 0.5; o = n * 28; w = 127 / (Math.hypot(P[r + 3], P[r + 4], P[r + 5]) || 1); i8[o + 12] = P[r + 3] * w; i8[o + 13] = P[r + 4] * w; i8[o + 14] = P[r + 5] * w; i8[o + 15] = W; if (gl) { c = GLOW[k] || GLOW[1]; w = Y.fire; u8[o + 24] = cl(c[0] * w * 150, 8, 255); u8[o + 25] = cl(c[1] * w * 150, 8, 255); u8[o + 26] = cl(c[2] * w * 150, 8, 255); u8[o + 27] = 102 * w; } else { u8[o + 24] = Math.min(255, U[b + 12] * 0.62 + 4); u8[o + 25] = Math.min(255, U[b + 13] * 0.62 + 4); u8[o + 26] = Math.min(255, U[b + 14] * 0.62 + 4); u8[o + 27] = 0; } n++; }
      q.data(buf, n); q.al = Y.al; q.s = [Y.x, Y.y + 1.1, Y.z, 2.2]; q.gw = Y.gw || [0, 0, 0];
    };
    return Y;
  };
})(typeof window !== 'undefined' ? window : globalThis);

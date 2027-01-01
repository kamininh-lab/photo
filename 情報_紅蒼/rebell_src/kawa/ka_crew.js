// 第6章 第4話「甲突川」：紅と蒼。船着き場での立ち方・投げる動き・目の向き。場面の台本（ka_scene.js）も、ここの道具で二人を動かす
//   P.ready(船着き場, 投げる人) ・ P.step(dt) ・ P.hide = [紅, 蒼] ・ P.act[i] = 関数（場面の動き）・ P.eye[i] = 見る所 ・ P.arm[i] = 関数（手の置き場）
//   投げる動き：体を 右へ ひねって ためる → 横から ふりぬく。手は 世界の場所で 決めて、腕は 人物の入れもの（chara.js）が のばす
(function (G) {
  'use strict';
  var UP = G.UP, KW = UP.KW, PI = Math.PI, TAU = PI * 2, cl = UP.cl, sm = UP.sm, lerp = UP.lerp, ease = UP.ease, IDS = UP.IDS;
  function ang(a) { while (a > PI) a -= TAU; while (a < -PI) a += TAU; return a; }
  UP.newCrew = function (Z) {
    var GS = Z.GS, st = Z.st, P = { hide: [0, 0], act: [null, null], eye: [null, null], arm: [null, null], on: 1 }, th = null, fx = [null, null];
    IDS.forEach(function (id) { ['scythe', 'katana'].forEach(function (k) { GS[id].f.hide[k] = true; }); });      // 武器は出さない（蒼の刀は、腰の さやの中）
    P.g = function (i) { return GS[IDS[i]]; };
    // その人の足もとから見た場所（左 l・上 u・前 f）→ 世界
    P.near = function (g, l, u, f, yaw) { var y = yaw === undefined ? g.yaw : yaw, c = Math.cos(y), s = Math.sin(y); return [g.x + c * l + s * f, g.y + u, g.z - s * l + c * f]; };
    P.stand = function (i, p, yaw, clip, fade) { var g = P.g(i); P.act[i] = null; g.x = p[0]; g.y = p[1]; g.z = p[2]; g.yaw = yaw; g.lean = g.pit = g.sy = g.spin = 0; g.arms = null; P.arm[i] = null; if (!g.m || g.m.id !== (clip || 'idle') || !fade) g.play(clip || 'idle', { fade: fade || 0, from: clip ? 0 : i ? 0.9 : 0 }); return g; };
    P.face = function (i, f, sec) { P.g(i).face = f; fx[i] = sec ? st.T + sec : null; };
    // 船着き場に 立つ：投げる人が さき、もう一人は すこし うしろ
    P.ready = function (pier, who) { var s = KW.PIER[pier], y = KW.yaw(s), a = KW.pos(s - 0.10, KW.PD + 0.75, 0.55), b = KW.pos(s + 1.05, KW.PD + 1.95, 0.55); P.stand(who, a, y, 'idle'); P.stand(1 - who, b, y - 0.22, 'idle'); P.hide = [0, 0]; th = { w: who, u: 0, t: -1, y: y }; P.eye = [null, null]; P.face(0, 'auto'); P.face(1, 'auto'); P.at = s; };
    P.throwNow = function () { if (th) { th.t = 0; th.u0 = th.u; } };
    function throwing(dt) {
      var R = Z.R, g = P.g(th.w), k, q, a, r, h, u; if (th.t < 0) { th.u += ((R && R.P.hold ? 1 : 0) - th.u) * (1 - Math.exp(-dt * 7)); k = th.u; } else { th.t += dt; }
      // w ひねり（右へ −）・a 手の 回り（体の右うしろ → 左まえ）・r のばし・h 高さ
      var w, lean, pit; if (th.t < 0) { w = -1.05 * k; a = lerp(-0.55, -2.25, k); r = lerp(0.30, 0.60, k); h = lerp(0.84, 1.02, k); lean = 0.05 * k; pit = -0.03 * k; } else { u = cl(th.t / 0.24, 0, 1); q = 1 - Math.pow(1 - u, 2.2); var b = sm(0.55, 1.35, th.t); w = lerp(lerp(-1.05 * th.u0, 0.72, q), 0, b); a = lerp(lerp(-0.55, -2.25, th.u0), 1.15, q); r = lerp(lerp(0.60, 0.66, q), 0.34, b); h = lerp(0.98 - 0.12 * Math.sin(q * PI) + 0.16 * q * q, 0.86, b); lean = lerp(0.05, -0.05, q) * (1 - b); pit = 0.16 * Math.sin(q * PI * 0.72) * (1 - b); k = 1 - sm(0.9, 1.35, th.t); }
      g.yaw = th.y + w; g.pit = pit; g.lean = lean; if (k > 0.02) { var y = th.y; g.arms = { R: { p: P.near(g, Math.sin(a) * r * 1 + 0.0, h, Math.cos(a) * r, y), k: cl(k * 1.3, 0, 1), o: 0.35, pole: [-0.5, -0.75, -0.2] }, L: { p: P.near(g, 0.34 - 0.10 * k, lerp(0.84, 0.98, k), 0.10 + 0.24 * k * (th.t < 0 ? 1 : 1 - sm(0, 0.3, th.t)), y + w * 0.6), k: cl(k, 0, 1) * 0.9, o: 0.5, pole: [0.8, -0.5, -0.3] } }; } else g.arms = null;
      if (th.t > 1.6) { th.t = 99; }
    }
    P.hand = function () { var g = P.g(th ? th.w : 0); return g.hand && g.hand('R') || P.near(g, -0.5, 1, 0.1); };
    function gaze(i, dt) {
      var g = P.g(i), e = typeof P.eye[i] === 'function' ? P.eye[i]() : P.eye[i], ly = 0.05 * Math.sin(st.T * 0.6 + i * 2), lx = 0, k = 1 - Math.exp(-dt * 5), R = Z.R; if (!e && st.sc === 'play' && R) e = R.P.st === 'aim' ? KW.pos(R.P.s + 30, 6 - R.P.aim * -9, 0.9) : KW.pos(R.P.s, R.P.d, R.P.y);
      if (e) { var d = Math.max(0.3, Math.hypot(e[0] - g.x, e[2] - g.z)); ly = cl(ang(Math.atan2(e[0] - g.x, e[2] - g.z) - g.yaw), -1.15, 1.15) * 0.95; lx = cl(-Math.atan2(e[1] - g.y - (i ? 1.47 : 1.40), d) * 0.8, -0.55, 0.45); } g.ly = lerp(g.ly || 0, ly, k); g.lx = lerp(g.lx || 0, lx, k); }
    // 歩く：点から点へ。v = 1 秒の m
    P.walk = function (i, L, v, end) { var g = P.g(i), u = 0, n = 0; g.play('walk', { fade: 0.2, from: i ? 0.3 : 0 }); g.x = L[0][0]; g.y = L[0][1]; g.z = L[0][2]; P.act[i] = function (dt) { var a = L[n], b = L[n + 1], l, y; if (!b) return; l = Math.hypot(b[0] - a[0], b[2] - a[2]) || 1; u += v * dt / l; y = Math.atan2(b[0] - a[0], b[2] - a[2]); g.yaw += ang(y - g.yaw) * (1 - Math.exp(-dt * 7)); if (n === 0 && u < v * dt / l * 1.5) g.yaw = y; var k = Math.min(1, u); g.x = lerp(a[0], b[0], k); g.y = lerp(a[1], b[1], k); g.z = lerp(a[2], b[2], k); if (u >= 1) { n++; u = 0; if (n >= L.length - 1) { P.act[i] = null; if (end !== false) g.play('idle', { fade: 0.25 }); } } }; };
    P.free = function () { th = null; };
    P.step = function (dt) { var i, g; for (i = 0; i < 2; i++) { g = P.g(i); if (fx[i] && st.T > fx[i]) { fx[i] = null; g.face = 'auto'; } g.tick(dt); } if (th && st.sc === 'play') throwing(dt); for (i = 0; i < 2; i++) { g = P.g(i); if (P.act[i]) P.act[i](dt); if (P.arm[i]) g.arms = P.arm[i](); else if (!th || th.w !== i || st.sc !== 'play') g.arms = null; gaze(i, dt); } };
    // いま 写す人：カメラの うしろや、遠くにいる間は 描かない
    P.seen = function (cam) { var L = []; if (!P.on) return L; IDS.forEach(function (id, i) { var g = GS[id], x = g.x - cam.eye[0], y = g.y + 0.8 - cam.eye[1], z = g.z - cam.eye[2], f = x * cam.fw[0] + y * cam.fw[1] + z * cam.fw[2], d = Math.hypot(x, y, z); if (P.hide[i] || f < -1.2 || d > 95) return; if (d > 3 && f / d < Math.cos(Math.atan(Math.tan(cam.fov / 2) * Math.hypot(1, cam.as)) + 1.2 / d)) return; L.push(g); }); return L; };
    return P;
  };
})(typeof window !== 'undefined' ? window : globalThis);

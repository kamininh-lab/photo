
// ============================================================
//  esc_cam.js : 主人公を、うしろから追うカメラ（第三者視点）（2026-12-31）
//  ・P.yaw・P.pitch は、いままでどおり「見ている向き」（マウス・指・スティックで動く）。カメラは、右の肩ごしに 2.9m うしろから、その向きを見る
//  ・壁や家具にめりこまないよう、5 本の線で確かめて前へ寄せる。近づきすぎたときは、主人公が透ける（CAM.fade）
//  ・足もとの近くまでは下りない（見上げても、裾の下からは写さない）
//  ・場面ごとのカメラ
//      戸棚の中 … すきまから見る（いままでと同じ目の高さ）　／　会話 … 話す人の顔に寄る・相手を肩ごしに見る
//      決まったカメラ（CAM.cue）… はじまりのひとりごと・つかまったとき・城の外へ出たとき（esc_hime.js が渡す）
//    どれも「写したい所」を決めるだけ。場面が変わると、いまの所から 0.4 秒ほどで、なめらかに移る（cut のときは、すぐ）
//  ・見張りの目・足音・当たり判定は、カメラの場所では変わらない（主人公のいる所だけで決まる）
//  ・モデルが読めなかったときは、いままでの 1 人称のまま遊べる（HIME.on が false）
// ============================================================
const CAM = (() => {
  const { sin, cos, tan, abs, min, max, hypot, atan2, exp, PI } = Math, S = (a, b, x) => { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
  const C = { e: [0, 1.6, 0], yaw: 0, pitch: 0, fov: 1.02, asp: 1.78, b: null, d: 2.5, sd: .34, px: 0, py: 0, pz: 0, snap: 1, run: 0, idle: 9, ly: 0, lp: 0, from: null, ft: 0, fd: .4, mode: '', kick: 0, fade: 1, t: 0, cue: null, ct: 0, tk: null, side: 1 };
  const FOV = [.86, 1.02, 1.2], PITCH0 = -.15, LOOK = [-1.05, .72], R5 = [[0, 0], [.17, 0], [-.17, 0], [0, .13], [0, -.13]];

  // ---------- 見通し ----------
  // a から b へ線を引いて、はじめに当たる所の割合（0〜1。何も無ければ 1）
  function ray(ax, ay, az, bx, by, bz) {
    const dx = bx - ax, dy = by - ay, dz = bz - az, ix = 1 / (dx || 1e-9), iy = 1 / (dy || 1e-9), iz = 1 / (dz || 1e-9), a = SOL.a, ex = Math.floor(bx / CELL), ez = Math.floor(bz / CELL), sx = dx > 0 ? 1 : -1, sz = dz > 0 ? 1 : -1, ddx = abs(CELL * ix), ddz = abs(CELL * iz);
    let best = 1, cx = Math.floor(ax / CELL), cz = Math.floor(az / CELL), tx = ((cx + (dx > 0 ? 1 : 0)) * CELL - ax) * ix, tz = ((cz + (dz > 0 ? 1 : 0)) * CELL - az) * iz;
    for (let s = 0; s < 120; s++) {
      const l = GRID.get((cx + 2048) * 4096 + (cz + 2048));
      if (l) for (let j = 0; j < l.length; j++) {
        const o = l[j] * 6; let t0 = (a[o] - ax) * ix, t1 = (a[o + 3] - ax) * ix; if (t0 > t1) { const t = t0; t0 = t1; t1 = t; }
        let u0 = (a[o + 1] - ay) * iy, u1 = (a[o + 4] - ay) * iy; if (u0 > u1) { const t = u0; u0 = u1; u1 = t; } if (u0 > t0) t0 = u0; if (u1 < t1) t1 = u1; if (t0 > t1) continue;
        u0 = (a[o + 2] - az) * iz; u1 = (a[o + 5] - az) * iz; if (u0 > u1) { const t = u0; u0 = u1; u1 = t; } if (u0 > t0) t0 = u0; if (u1 < t1) t1 = u1;
        if (t0 <= t1 && t0 >= 0 && t0 < best) best = t0;
      }
      if (cx === ex && cz === ez) break; if (min(tx, tz) > best) break;
      if (tx < tz) { cx += sx; tx += ddx; } else { cz += sz; tz += ddz; }
    }
    return best;
  }
  const see = (a, b) => ray(a[0], a[1], a[2], b[0], b[1], b[2]) > .999;
  // e から t を見る向き
  const toward = (e, t) => { const dx = t[0] - e[0], dy = t[1] - e[1], dz = t[2] - e[2]; return { yaw: atan2(dx, -dz), pitch: atan2(dy, hypot(dx, dz)) }; };
  // 中心 c から、向き a・高さの角 el・きょり d の所に置いて、c（に ly をたした所）を見る。壁があれば手前へ
  function orbit(c, a, el, d, fov, ly = 0) {
    const q = [sin(a) * cos(el), sin(el), -cos(a) * cos(el)], r = [cos(a), 0, sin(a)]; let t = 1; for (const [u, v] of R5) t = min(t, ray(c[0], c[1], c[2], c[0] + q[0] * d + r[0] * u, c[1] + q[1] * d + v, c[2] + q[2] * d + r[2] * u));
    const D = max(.35, t * d - (t < .999 ? .10 : 0)), e = [c[0] + q[0] * D, c[1] + q[1] * D, c[2] + q[2] * D], l = toward(e, [c[0], c[1] + ly, c[2]]); return { e, yaw: l.yaw, pitch: l.pitch, fov, d: D, k: t };
  }

  // ---------- うしろから追う ----------
  // 見まわしていないとき、走っていく方へ、カメラがゆっくり回る
  function help(dt) {
    if (abs(angD(P.yaw, C.ly)) > 1e-4 || abs(P.pitch - C.lp) > 1e-4) C.idle = 0; else C.idle += dt;
    if (!HIME.on || ESC.busy || ESC.hidden || C.idle < (ESCT.on || ESCT.padUsed ? .45 : 1.1) || HIME.sp < .9) return;
    const o = angD(HIME.mv, P.yaw), k = CF.calm ? .55 : 1; if (abs(o) < 2.7) P.yaw += sin(o) * dt * .75 * k * clamp(HIME.sp / 4, 0, 1); P.pitch += (PITCH0 + clamp(HIME.v[1] * .12, -.18, .12) - P.pitch) * min(1, dt * (abs(HIME.v[1]) > .3 ? 1.6 : .6));      // 階段では、行く先の段が見えるように傾ける
  }
  function follow(dt) {
    const sn = C.snap, e = r => sn ? 1 : 1 - exp(-dt * r), cr = ESC.crouchK || 0, f = HIME.feet; C.snap = 0;
    if (abs(f[1] - C.py) > 2.2 || hypot(f[0] - C.px, f[2] - C.pz) > 4) { C.px = f[0]; C.py = f[1]; C.pz = f[2]; }
    C.px += (f[0] - C.px) * e(24); C.pz += (f[2] - C.pz) * e(24); C.py += (f[1] - C.py) * e(P.grounded ? 13 : 9); C.run += ((HIME.sp > 3.6 ? 1 : 0) - C.run) * e(3); C.cw = (C.cw || 0) + ((ESC.carry ? 1 : 0) - (C.cw || 0)) * e(4);
    const b = camBasis(P.yaw, P.pitch), side = .36, back = 2.85 - .30 * cr + .20 * C.run + .30 * C.cw, hy = C.py + 1.14 - .36 * cr, up = .19;
    const t0 = ray(C.px, hy, C.pz, C.px + b.r[0] * (side + .22), hy, C.pz + b.r[2] * (side + .22)), sd = clamp(t0 * (side + .22) - .22, 0, side); C.sd = sd < C.sd ? sd : C.sd + (sd - C.sd) * e(5);
    const sx = C.px + b.r[0] * C.sd, sz = C.pz + b.r[2] * C.sd, ex = sx - b.f[0] * back, ey = hy + up - b.f[1] * back, ez = sz - b.f[2] * back; let t = 1;
    for (const [u, v] of R5) t = min(t, ray(sx + b.r[0] * u * .5, hy + v * .5, sz + b.r[2] * u * .5, ex + b.r[0] * u, ey + v, ez + b.r[2] * u));
    const D = max(.30, t * back - (t < .999 ? .14 : 0)); C.d = D < C.d ? D : C.d + (D - C.d) * e(3.4); const k = C.d / back, q = [sx + (ex - sx) * k, hy + (ey - hy) * k, sz + (ez - sz) * k];
    // 足もとの近くと、地面の下へは、下りない（屋外の地面は、壁の表に入っていない）
    const lo = max(C.py + .86 - .12 * cr, terrainY(q[0], q[2]) + .28); if (q[1] < lo) { const c = ray(q[0], q[1], q[2], q[0], lo + .12, q[2]); q[1] = c > .999 ? lo : max(q[1], q[1] + (lo + .12 - q[1]) * c - .12); }
    return { e: q, yaw: P.yaw, pitch: P.pitch, fov: FOV[CF.fov] * (1 + (CF.calm ? 0 : C.run * .03)) };
  }

  // ---------- 会話 ----------
  // 顔のまわりで、壁のない側をさがして、寄る
  function faceShot(prefer, dist = 1.18, fov = .60) {
    const h = HIME.head(), y = HIME.by; let best = null, bs = -9; for (const a of [.56, -.56, .82, -.82, .30, -.30, 1.15, -1.15, 0]) { const s = a >= 0 ? 1 : -1, q = orbit(h, y + a, .05, dist, fov, -.095), v = q.k * 4 - abs(abs(a) - .56) + (s === prefer ? .35 : 0); if (v > bs) { bs = v; best = q; best.a = a; } }
    return best;
  }
  function talkCam(dt) {
    const T = ESC.talk, L = T.lines[T.i]; if (!L) return null; const w = String(L[0]).split('@')[0], at = T.o.at, kind = w === 'me' ? 'me' : w === '' ? (at ? 'you' : 'nar') : (w === 'v' || w === 'k') && !at ? 'voice' : at ? 'you' : 'nar', h = HIME.head();
    let q = C.tk; if (!q || q.T !== T || q.kind !== kind) {
      const was = q && q.T === T ? q.kind : ''; q = C.tk = { T, kind, t: 0, cut: kind === 'me' || was === 'me' || kind === 'voice' || was === 'voice', a: 0 };
      if (kind === 'me') q.a = faceShot(C.side).a; else if (kind === 'you') C.side = 1;
    }
    q.t += dt; const push = CF.calm ? 0 : S(0, 7, q.t);
    if (kind === 'me') { const s = orbit(h, HIME.by + q.a, .05, 1.20 - .10 * push, .60, -.095); s.id = 'me' + q.a; s.cut = q.cut; return s; }
    if (kind === 'you') {      // 主人公の右の肩ごしに、相手を
      const y = atan2(at[0] - h[0], -(at[2] - h[2])), b = camBasis(y, 0), d = hypot(at[0] - h[0], at[2] - h[2]), bk = .74 - .08 * push, rt = .40, o = [h[0] + b.r[0] * rt * .5, h[1] + .07, h[2] + b.r[2] * rt * .5], g = [h[0] - b.f[0] * bk + b.r[0] * rt, h[1] + .13, h[2] - b.f[2] * bk + b.r[2] * rt]; let t = 1; for (const [u, v] of R5) t = min(t, ray(o[0], o[1], o[2], g[0] + b.r[0] * u, g[1] + v, g[2] + b.r[2] * u));
      const k = max(.25, t - (t < .999 ? .12 : 0)), e = o.map((v, i) => v + (g[i] - v) * k), l = toward(e, [at[0] - b.r[0] * .10 * min(1, d), at[1] - .16, at[2] - b.r[2] * .10 * min(1, d)]); return { e, yaw: l.yaw, pitch: clamp(l.pitch, -.75, .75), fov: .80, id: 'you', cut: q.cut };
    }
    if (kind === 'voice') { const s = orbit([h[0], h[1] - .15, h[2]], HIME.by + PI + .5 + (CF.calm ? 0 : .025 * q.t), .62, 4.2, .82, 0); s.id = 'voice'; s.cut = q.cut; return s; }      // だれもいない所からの声：高い所から、見おろす
    return null;
  }

  // ---------- 毎コマ ----------
  function tick(dt, asp) {
    C.t += dt; C.asp = asp; if (!ST.menu && !ST.map) help(dt); C.ly = P.yaw; C.lp = P.pitch; C.kick = max(0, C.kick - dt * 3.2);
    const calm = CF.calm, wide = calm ? 0 : clamp((.85 - asp) * .8, 0, .32); let w, id;
    if (!HIME.on) { w = { e: [P.x, P.eyeY, P.z], yaw: P.yaw, pitch: P.pitch, fov: CF_FOV[CF.fov], cut: 1 }; id = 'eye'; }      // モデルが無いとき：いままでの 1 人称
    else {
      const g = follow(dt); id = 'game'; w = g;
      if (C.cue) { C.ct += dt; w = C.cue(C.ct, dt) || g; id = w === g ? 'game' : 'cue' + (w.id || ''); }
      else if (ESC.hidden) { w = { e: [P.x, P.eyeY, P.z], yaw: P.yaw, pitch: P.pitch, fov: 1.12 }; id = 'hid'; }
      else if (ESC.talk) { const q = talkCam(dt); if (q) { w = q; id = 'talk' + q.id; } }
      if (!ESC.talk) C.tk = null;
    }
    if (id !== C.mode) { if (C.mode && !w.cut && HIME.on) { C.from = { e: C.e.slice(), yaw: C.yaw, pitch: C.pitch, fov: C.fov }; C.ft = 0; C.fd = w.fd || .42; } else C.from = null; C.mode = id; }
    let { e, yaw, pitch, fov } = w; fov += wide;
    if (C.from) { C.ft += dt; const k = S(0, 1, C.ft / C.fd), f = C.from; e = e.map((v, i) => f.e[i] + (v - f.e[i]) * k); yaw = f.yaw + angD(yaw, f.yaw) * k; pitch = f.pitch + (pitch - f.pitch) * k; fov = f.fov + (fov - f.fov) * k; if (C.ft >= C.fd) C.from = null; }
    if (C.kick > 0 && !calm) { const k = C.kick * C.kick, r = () => Math.random() - .5; e = [e[0] + r() * .05 * k, e[1] + r() * .06 * k, e[2] + r() * .05 * k]; pitch += r() * .012 * k; yaw += r() * .012 * k; }
    C.e = e; C.yaw = yaw; C.pitch = clamp(pitch, -1.5, 1.5); C.fov = fov; C.b = camBasis(C.yaw, C.pitch);
    // 目の前をふさぐほど近いときは、透ける
    if (HIME.on) { const f = HIME.feet, h = e[1] - f[1], d = hypot(e[0] - f[0], e[2] - f[2]), v = ESC.hidden ? 0 : h > -.2 && h < 1.75 - .5 * (ESC.crouchK || 0) ? S(.30, .74, d) : 1; C.fade += (v - C.fade) * (dt > 0 ? 1 - exp(-dt * 14) : 0); }
  }
  // 城の中の点 → 画面の点（W×H の中）。うしろなら null
  function proj(x, y, z, W, H) { const b = C.b; if (!b) return null; const dx = x - C.e[0], dy = y - C.e[1], dz = z - C.e[2], f = dx * b.f[0] + dy * b.f[1] + dz * b.f[2]; if (f < .05) return null; const k = H / 2 / (f * tan(C.fov / 2)); return [W / 2 + (dx * b.r[0] + dz * b.r[2]) * k, H / 2 - (dx * b.u[0] + dy * b.u[1] + dz * b.u[2]) * k, f]; }
  const eye = () => HIME.on ? C.e : [P.x, P.eyeY, P.z], lim = p => HIME.on ? clamp(p, LOOK[0], LOOK[1]) : clamp(p, -1.5, 1.5);      // lim = 見上げる・見おろす向きの、はば
  return Object.assign(C, { PITCH0, LOOK, ray, see, toward, orbit, faceShot, tick, proj, eye, lim, reset() { C.snap = 1; C.from = null; C.mode = ''; C.tk = null; }, play(fn) { C.cue = fn || null; C.ct = 0; } });
})();

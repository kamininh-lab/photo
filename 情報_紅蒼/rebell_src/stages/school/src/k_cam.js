'use strict';
// ============================================================
//  k_cam.js : うしろから追うカメラと、二人の姿勢（しゃがむ・弓を引く は、骨を計算で曲げて作る）
//    camTick(dt) … 毎コマ、いまの目を決める（CAM.eye・yaw・pitch・fov）。壁・天井・床にめりこまない。目は、いつも腰より上
//    duoPose(dt) … 二人を、いまの場所・向き・動きで立たせる（描く前に 1 回）。弓・矢もここで持たせる
// ============================================================
const CAM = { eye: [0, 1.6, 0], yaw: 0, pitch: 0, fov: 1, d: 2.75, sd: 0.4, px: 0, py: 0, pz: 0, snap: 1, aim: 0, war: 0, idle: 9, ly: 0, lp: 0, from: null, fy: 0, fp: 0, ft: 0, run: 0 };
const PITCH0 = -0.13;                                        // ふだんの、見おろす角度
function camReset() { CAM.snap = 1; CAM.from = null; CAM.ft = 0; }
const CAM_R = [[0, 0], [0.17, 0], [-0.17, 0], [0, 0.13], [0, -0.13]];
function camHelp(dt) {                                       // 見まわしていないときの手つだい：敵の方・走っていく方へ、カメラがゆっくり回る
  const C = CAM; if (Math.abs(angD(P.yaw, C.ly)) > 1e-4 || Math.abs(P.pitch - C.lp) > 1e-4) C.idle = 0; else C.idle += dt; if (IN.bot || ST.cine || C.aim > 0.3 || C.idle < (IN.kind === 'kb' ? 1.0 : 0.4)) return; const k = CF.calm ? 0.55 : 1;
  if (FG.war > 0) { let b = null, bd = 10; for (const f of FOES) if (foeAlive(f) && f.st === 'fight') { const d = Math.hypot(f.x - P.x, f.z - P.z) + (f.wind > 0 ? -2 : 0); if (d < bd) { bd = d; b = f; } } if (b) { const o = angD(Math.atan2(b.x - P.x, -(b.z - P.z)), P.yaw), a = Math.abs(o); if (a > 0.34) P.yaw += Math.sign(o) * Math.min(a - 0.34, dt * 1.5 * k); } }
  else if (PL.sp > 1.0) { const o = angD(P.by, P.yaw); if (Math.abs(o) < 2.7) P.yaw += Math.sin(o) * dt * 0.75 * k * clamp(PL.sp / 4, 0, 1); P.pitch += (PITCH0 - P.pitch) * Math.min(1, dt * 0.6); }
}
function camTick(dt) {
  const C = CAM, h = H[ACT], s = PL; camHelp(dt); C.ly = P.yaw; C.lp = P.pitch; const sn = C.snap, e = r => sn ? 1 : 1 - Math.exp(-dt * r); C.snap = 0; let eye, yaw = P.yaw, pitch = P.pitch, fov = CF_FOV[CF.fov];
  const boss = BOSS.f && BOSS.ring > 0.4 ? 1 : 0; C.aim += ((h.st === 'bow' ? 1 : 0) - C.aim) * e(9); C.war += ((FG.war > 0 ? 1 : 0) - C.war) * e(1.8); C.run += ((s.sp > 4.6 ? 1 : 0) - C.run) * e(3);
  if (Math.abs(P.y - C.py) > 2.2 || Math.hypot(P.x - C.px, P.z - C.pz) > 4) { C.px = P.x; C.py = P.y; C.pz = P.z; } C.px += (P.x - C.px) * e(20); C.pz += (P.z - C.pz) * e(20); C.py += (P.y - C.py) * e(P.grounded ? 13 : 9);
  if (s.hid) { const o = s.hid, dx = o.ox - o.x, dz = o.oz - o.z, l = Math.hypot(dx, dz) || 1; eye = [P.x + dx / l * 0.36, P.eyeY, P.z + dz / l * 0.36]; fov = 1.0; C.d = 0; }      // とびらの、すぐ前から見る
  else if (s.scope || LENS.fly) { const q = lensCam(dt); eye = q.eye; yaw = q.yaw; pitch = q.pitch; fov = q.fov; C.d = 1.2; }
  else if (DUO.link) { const q = DUO.link, a = q.yaw + 0.62, R = 4.7 * (0.55 + 0.45 * q.k), k = clamp(q.t / LK.T, 0, 1); yaw = a - 0.22 * k; pitch = -0.36; const b = camBasis(yaw, pitch), c = [q.x, q.y + 0.95, q.z], t = Math.min(...CAM_R.map(([u, v]) => rayHit(c[0], c[1], c[2], c[0] - b.f[0] * R + b.r[0] * u, c[1] - b.f[1] * R + v, c[2] - b.f[2] * R + b.r[2] * u, 1))), D = Math.max(1.4, t * R - 0.12); eye = [c[0] - b.f[0] * D, c[1] - b.f[1] * D, c[2] - b.f[2] * D]; fov = 0.98; C.d = 2.0; }
  else {
    const b = camBasis(yaw, pitch), side = 0.40 + 0.16 * C.aim, back = 2.75 + C.war * 0.40 + boss * 1.7 - 1.35 * C.aim - 0.30 * s.cr + C.run * 0.15, hy = C.py + 1.27 - 0.40 * s.cr + boss * 0.12 + (s.dead ? -0.5 : 0), up = 0.20 - 0.10 * C.aim;
    const t0 = rayHit(C.px, hy, C.pz, C.px + b.r[0] * (side + 0.22), hy, C.pz + b.r[2] * (side + 0.22), 1), sd = clamp(t0 * (side + 0.22) - 0.22, 0, side); C.sd = sd < C.sd ? sd : C.sd + (sd - C.sd) * e(5); const wl = h.st === 'wall' && h.wc && h.wn ? h.wc : 0; C.wl = (C.wl || 0) + (wl - (C.wl || 0)) * e(6); const wx = h.wn ? -h.wn[1] * C.wl * 0.62 : 0, wz = h.wn ? h.wn[0] * C.wl * 0.62 : 0, sx = C.px + b.r[0] * C.sd + wx, sz = C.pz + b.r[2] * C.sd + wz, ex = sx - b.f[0] * back, ey = hy + up - b.f[1] * back, ez = sz - b.f[2] * back;
    let t = 1; for (const [u, v] of CAM_R) t = Math.min(t, rayHit(sx + b.r[0] * u * 0.5, hy + v * 0.5, sz + b.r[2] * u * 0.5, ex + b.r[0] * u, ey + v, ez + b.r[2] * u, 1)); const D = Math.max(0.30, t * back - (t < 0.999 ? 0.14 : 0)); C.d = D < C.d ? D : C.d + (D - C.d) * e(3.4); const k = C.d / back; eye = [sx + (ex - sx) * k, hy + (ey - hy) * k, sz + (ez - sz) * k];
    const lo = P.y + 0.95 - 0.12 * s.cr; if (eye[1] < lo) { const c = rayHit(eye[0], eye[1], eye[2], eye[0], lo + 0.12, eye[2], 1); eye[1] = c > 0.999 ? lo : Math.max(eye[1], eye[1] + (lo + 0.12 - eye[1]) * c - 0.12); } fov *= 1 - 0.22 * C.aim + (CF.calm ? 0 : C.run * 0.03 + (s.dodge > 0 ? 0.04 : 0));
  }
  if (C.ft > 0 && C.from) { const T = 0.34; C.ft -= dt; const u = clamp(1 - C.ft / T, 0, 1), k = u * u * (3 - 2 * u); eye = eye.map((v, i) => C.from[i] + (v - C.from[i]) * k); yaw = C.fy + angD(yaw, C.fy) * k; if (C.fp !== undefined && DUO.link) pitch = C.fp + (pitch - C.fp) * k; if (C.ft <= 0) C.from = null; }
  C.eye = eye; C.yaw = yaw; C.pitch = pitch; C.fov = fov;
}
// いまの目（見せ場のあいだは、そのカメラ）
function camNow() {
  if (CINE && CINE.cam) { const c = CINE.cam(CINE.t); return { eye: c.eye, yaw: c.yaw, pitch: c.pitch, fov: c.fov || 1.05, roll: c.roll || 0 }; } if (CAM.snap) camTick(0); const k = PL.kick, C = CAM;
  return { eye: [C.eye[0] + rr1(0.045) * k, C.eye[1] + rr1(0.055) * k, C.eye[2] + rr1(0.045) * k], yaw: C.yaw + rr1(0.012) * k, pitch: clamp(C.pitch + rr1(0.014) * k, -1.55, 1.55), fov: C.fov, roll: 0 };
}

// ============================================================
//  骨を曲げる道具（人物の座標：+x が左・+y が上・+z が前）
// ============================================================
const bPos = n => [n.w[12], n.w[13], n.w[14]];
function bW(K, n) { KV.M.trs(n.t, n.r, n.s, n.l); if (n.par) KV.M.mul(n.par.w, n.l, n.w); else n.w.set(n.l); for (const c of n.ch) bW(K, K.nodes[c]); }
function bRot(K, n, ax, ay, az, w) {                         // 人物の座標での回転（軸×sin, cos）を、節 n にかける
  const p = n.par.w, s0 = 1 / (Math.hypot(p[0], p[1], p[2]) || 1), s1 = 1 / (Math.hypot(p[4], p[5], p[6]) || 1), s2 = 1 / (Math.hypot(p[8], p[9], p[10]) || 1), x = (p[0] * ax + p[1] * ay + p[2] * az) * s0, y = (p[4] * ax + p[5] * ay + p[6] * az) * s1, z = (p[8] * ax + p[9] * ay + p[10] * az) * s2, l = 1 / (Math.hypot(x, y, z, w) || 1), qx = x * l, qy = y * l, qz = z * l, qw = w * l, r = n.r, a = r[0], b = r[1], c = r[2], d = r[3];
  r[0] = qw * a + qx * d + qy * c - qz * b; r[1] = qw * b - qx * c + qy * d + qz * a; r[2] = qw * c + qx * b - qy * a + qz * d; r[3] = qw * d - qx * a - qy * b - qz * c;
}
function bTurn(K, n, axis, ang) { const s = Math.sin(ang / 2); bRot(K, n, axis[0] * s, axis[1] * s, axis[2] * s, Math.cos(ang / 2)); bW(K, n); }
function bAim(K, n, c, t) {                                  // 節 n から見た点 c が、点 t の方へ向くように回す
  const p = n.w, u = v3n(c[0] - p[12], c[1] - p[13], c[2] - p[14]), v = v3n(t[0] - p[12], t[1] - p[13], t[2] - p[14]), d = u[0] * v[0] + u[1] * v[1] + u[2] * v[2]; if (d > 0.999999) return; if (d < -0.9999) { bTurn(K, n, Math.abs(u[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0], Math.PI); return; } const a = v3x(u, v); bRot(K, n, a[0], a[1], a[2], 1 + d); bW(K, n);
}
function bLimb(K, A, B, C, t, pole) {                        // 2 本の骨（A→B→C）の先を、点 t へ。pole = ひじ・ひざの出る向き
  const a = bPos(A), b = bPos(B), c = bPos(C), L1 = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]), L2 = Math.hypot(c[0] - b[0], c[1] - b[1], c[2] - b[2]), dx = t[0] - a[0], dy = t[1] - a[1], dz = t[2] - a[2], l = Math.hypot(dx, dy, dz) || 1e-4, d = clamp(l, Math.abs(L1 - L2) + 0.004, (L1 + L2) * 0.998), u = [dx / l, dy / l, dz / l], x = (L1 * L1 - L2 * L2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, L1 * L1 - x * x)), k = pole[0] * u[0] + pole[1] * u[1] + pole[2] * u[2], p = v3n(pole[0] - u[0] * k, pole[1] - u[1] * k, pole[2] - u[2] * k);
  bAim(K, A, b, [a[0] + u[0] * x + p[0] * h, a[1] + u[1] * x + p[1] * h, a[2] + u[2] * x + p[2] * h]); bAim(K, B, bPos(C), [a[0] + u[0] * d, a[1] + u[1] * d, a[2] + u[2] * d]);
}
function bQuat(m) {                                          // 行列 → 向き（四元数）
  const a = 1 / (Math.hypot(m[0], m[1], m[2]) || 1), b = 1 / (Math.hypot(m[4], m[5], m[6]) || 1), c = 1 / (Math.hypot(m[8], m[9], m[10]) || 1), m00 = m[0] * a, m10 = m[1] * a, m20 = m[2] * a, m01 = m[4] * b, m11 = m[5] * b, m21 = m[6] * b, m02 = m[8] * c, m12 = m[9] * c, m22 = m[10] * c, t = m00 + m11 + m22; let s;
  if (t > 0) { s = Math.sqrt(t + 1) * 2; return [(m21 - m12) / s, (m02 - m20) / s, (m10 - m01) / s, s / 4]; } if (m00 > m11 && m00 > m22) { s = Math.sqrt(1 + m00 - m11 - m22) * 2; return [s / 4, (m01 + m10) / s, (m02 + m20) / s, (m21 - m12) / s]; } if (m11 > m22) { s = Math.sqrt(1 + m11 - m00 - m22) * 2; return [(m01 + m10) / s, s / 4, (m12 + m21) / s, (m02 - m20) / s]; } s = Math.sqrt(1 + m22 - m00 - m11) * 2; return [(m02 + m20) / s, (m12 + m21) / s, s / 4, (m10 - m01) / s];
}
function bKeep(K, n, q) { const p = bQuat(n.par.w), x = -p[0], y = -p[1], z = -p[2], w = p[3], r = n.r; r[0] = w * q[0] + x * q[3] + y * q[2] - z * q[1]; r[1] = w * q[1] - x * q[2] + y * q[3] + z * q[0]; r[2] = w * q[2] + x * q[1] - y * q[0] + z * q[3]; r[3] = w * q[3] - x * q[0] - y * q[1] - z * q[2]; bW(K, n); }      // 節 n の向きを、q のまま保つ

const mix3 = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
// 姿を作ったあとに呼ばれる。しゃがむ・弓を引く（要らなければ何もしない）
function hrFix(g, K) {
  const h = g.h, N = K.byName; if (!h) return false; const hs = N.hips.s; if (hs[0] !== 1) { hs[0] = hs[1] = hs[2] = 1; bW(K, N.hips); } const cr = h.crK || 0, bw = h.aim, X = [1, 0, 0], Y = [0, 1, 0], re = h.reach && h.reach.k > 0.01 ? h.reach : null; const rei = h.rei || 0; if (cr < 0.01 && bw < 0.01 && !re && rei < 0.01) return false; if (rei > 0.01) { bTurn(K, N.spine, X, 0.36 * rei); bTurn(K, N.chest, X, 0.28 * rei); bTurn(K, N.neck, X, 0.12 * rei); }      // おじぎ（門礼）
 
  if (cr > 0.01) {                                           // しゃがむ：腰を落とし、足の裏は、もとの所のまま。止まると、片ひざ立ちになる（kn）。紅は左足が前、蒼は右足が前
    const bx = !!h.PL.box, wl = h.st === 'wall' ? 1 : 0, c1 = Math.min(1, cr), kn = bx || wl ? 0 : (h.crS || 0) * c1, m = h.i ? -1 : 1, ws = wl * (h.crS || 0), ln = wl ? 1.10 - 1.22 * ws : bx ? 1 : 1.10 + 0.22 * kn, wb = ws * c1; let fl = bPos(N.footL), fr = bPos(N.footR); const ql = bQuat(N.footL.w), qr = bQuat(N.footR.w), F = [0.085 * m, 0.08, 0.20], G = [-0.075 * m, 0.17, -0.33];
    N.hips.t[1] -= (bx || wl ? 0.27 : 0.29 + 0.07 * kn) * cr; N.hips.t[2] -= 0.06 * cr - 0.02 * kn + 0.10 * wb; bW(K, N.hips); bTurn(K, N.spine, X, 0.24 * cr * ln); bTurn(K, N.chest, X, 0.20 * cr * ln); bTurn(K, N.neck, X, -0.20 * cr * ln); bTurn(K, N.head, X, -0.20 * cr * ln);
    if (kn > 0.01) { fl = mix3(fl, m > 0 ? F : G, kn); fr = mix3(fr, m > 0 ? G : F, kn); }
    if (bx) { const hy = bPos(N.hips)[1]; hs[0] = hs[1] = hs[2] = clamp((h.bl + 0.99 - hy) / Math.max(0.1, bPos(N.head)[1] + 0.33 - hy), 0.5, 0.86); bW(K, N.hips); }      // 箱の中：頭が、ふたより下におさまる大きさに
    if (wb > 0.01) { fl = mix3(fl, [0.062, fl[1], m > 0 ? 0.13 : 0.03], wb); fr = mix3(fr, [-0.062, fr[1], m > 0 ? 0.03 : 0.13], wb); }
    const kF = [0.35 - 0.37 * wb, 0.1, 1], kB = [0.10, -1, 0.45], pL = mix3(kF, kB, m > 0 ? 0 : kn), pR = mix3(kF, kB, m > 0 ? kn : 0); pR[0] = -pR[0]; bLimb(K, N.thighL, N.shinL, N.footL, fl, pL); bLimb(K, N.thighR, N.shinR, N.footR, fr, pR); bKeep(K, N.footL, ql); bKeep(K, N.footR, qr);
    if (kn > 0.01) { const fb = m > 0 ? N.footR : N.footL, tb = m > 0 ? N.toeR : N.toeL; bTurn(K, fb, X, 0.92 * kn); if (tb) bTurn(K, tb, X, -0.80 * kn); }
    const ak = Math.max(kn, wb) * (1 - bw) * (re ? 1 - re.k : 1); if (ak > 0.01) {
      const hy = bPos(N.hips)[1], kp = bPos(m > 0 ? N.shinL : N.shinR), bo = h.PL.wep === 2 && !h.bare; let L, Q;
      if (wl) { L = [0.31, hy + 0.01, -0.20]; Q = [-0.31, hy + 0.01, -0.20]; }                                                  // 手のひらを、うしろの壁に
      else if (m > 0) { L = bo ? [0.20, hy + 0.03, 0.24] : [kp[0], kp[1] + 0.05, kp[2] - 0.02]; Q = [-0.20, hy - 0.02, 0.13]; }      // 紅：左手はひざに、右手は下ろして、いつでも出られる
      else { L = bo ? [0.22, hy + 0.02, 0.16] : [0.16, hy + 0.06, 0.05]; Q = [kp[0], kp[1] + 0.05, kp[2] - 0.02]; }                  // 蒼：左手は さやに、右手はひざに
      const pe = wl ? 0.1 : -0.5; bLimb(K, N.armL, N.foreL, N.handL, mix3(bPos(N.handL), L, ak), [0.9, -0.1, pe]); bLimb(K, N.armR, N.foreR, N.handR, mix3(bPos(N.handR), Q, ak), [-0.9, -0.1, pe]);
    }
    const wk = bx ? 0 : c1 * (1 - (h.crS || 0)) * (1 - bw) * (re ? 1 - re.k : 1) * 0.72; if (wk > 0.01) {      // しゃがみ歩き：手は低く、体の前で。ふりは、歩く動きのまま小さく
      const hy = bPos(N.hips)[1], a = bPos(N.handL), b = bPos(N.handR); bLimb(K, N.armL, N.foreL, N.handL, mix3(a, [0.17, hy + 0.05, 0.17 + clamp(a[2], -0.2, 0.25) * 0.5], wk), [0.6, -0.5, -0.6]); bLimb(K, N.armR, N.foreR, N.handR, mix3(b, [-0.17, hy + 0.05, 0.17 + clamp(b[2], -0.2, 0.25) * 0.5], wk), [-0.6, -0.5, -0.6]);
    }
  }
  if (bw > 0.01) {                                           // 弓：左の肩を前へ向け、左手をのばし、右手をほほへ引く
    const dr = h.PL.bow, th = clamp(h.apit || 0, -0.9, 0.9), a = -clamp(angD(h.ayaw === undefined ? h.P.by : h.ayaw, h.P.by), -0.7, 0.7), D = [Math.sin(a) * Math.cos(th), Math.sin(th), Math.cos(a) * Math.cos(th)]; bTurn(K, N.spine, Y, -0.26 * bw); bTurn(K, N.chest, Y, -0.50 * bw); bTurn(K, N.chest, X, -th * 0.45 * bw); bTurn(K, N.neck, Y, 0.30 * bw); bTurn(K, N.head, Y, 0.42 * bw);
    const nk = bPos(N.neck), base = [nk[0] - 0.02, nk[1] + 0.045, nk[2] + 0.02], L = [base[0] + D[0] * 0.40 + 0.03, base[1] + D[1] * 0.40 - 0.02, base[2] + D[2] * 0.40], rel = clamp((h.shot || 0) / 0.3, 0, 1), dk = Math.max(dr, rel), pull = 0.33 - 0.34 * dk - 0.10 * rel, R = [base[0] + D[0] * pull - 0.045 - 0.12 * rel, base[1] + D[1] * pull - 0.01, base[2] + D[2] * pull];
    bLimb(K, N.armL, N.foreL, N.handL, mix3(bPos(N.handL), L, bw), [0.6, -0.8, -0.1]); bLimb(K, N.armR, N.foreR, N.handR, mix3(bPos(N.handR), R, bw), [-0.8, 0.25, -0.7]);
  }
  if (re) {                                                  // 手をのばす：世界の点 → 人物の座標（+x 左・+y 上・+z 前）
    const p = h.P, s = Math.sin(p.by), c = Math.cos(p.by), to = q => { const x = q[0] - p.x, z = q[2] - p.z; return [-c * x - s * z, q[1] - p.y, s * x - c * z]; }; if (re.R && !re.L) { bTurn(K, N.spine, Y, 0.16 * re.k); bTurn(K, N.chest, X, 0.12 * re.k); }
    if (re.R) bLimb(K, N.armR, N.foreR, N.handR, mix3(bPos(N.handR), to(re.R), re.k), [-0.8, -0.3, -0.2]); if (re.L) bLimb(K, N.armL, N.foreL, N.handL, mix3(bPos(N.handL), to(re.L), re.k), [0.8, -0.3, -0.2]);
  }
  return true;
}
// 頭の向き：敵・話す相手・相棒を見る
function headLook(h, dt) {
  const g = h.g, p = h.P, o = H[h.i ^ 1]; let q = h.lk, y = 0, x = 0; const st = ['loco', 'act', 'guard'].includes(h.st); if (h.st === 'wall' && h.wn && !q) { const s = h.wc || 0; if (s) q = [p.x - h.wn[1] * s * 4 + h.wn[0], p.y + 1.1, p.z + h.wn[0] * s * 4 + h.wn[1]]; else { let b = 12; for (const f of FOES) if (foeAlive(f) && !foeOut(f) && Math.abs(f.y - p.y) < 1.6) { const d = Math.hypot(f.x - p.x, f.z - p.z); if (d < b) { b = d; q = [f.x, f.y + f.K.ht * 0.7, f.z]; } } } }      // 壁ぎわ：角の先か、近くの敵を見る
  if (h.st === 'bow' || h.aim > 0.3) q = null; else if (!q && st && h.fight > 0) { const f = h.i === ACT ? null : h.ai.tgt; if (f && foeAlive(f)) q = [f.x, f.y + f.K.ht * 0.7, f.z]; } if (!q && st && h.PL.sp < 0.4 && !h.hold && FG.war === 0) { if (h.i !== ACT && o.on && Math.sin(ST.t * 0.42 + h.i * 2.2) > 0.15) q = [o.P.x, o.P.y + 1.3, o.P.z]; else if (h.i === ACT && !ST.cine) { y = clamp(angD(P.yaw, p.by), -1.0, 1.0); if (Math.abs(angD(P.yaw, p.by)) > 2.2) y = 0; x = clamp(-P.pitch * 0.6 - 0.05, -0.3, 0.3); } }
  if (q) { const a = angD(Math.atan2(q[0] - p.x, -(q[2] - p.z)), p.by), d = Math.hypot(q[0] - p.x, q[2] - p.z); if (Math.abs(a) < 2.3) { y = clamp(a, -1.05, 1.05); x = clamp(Math.atan2(p.y + 1.32 - 0.3 * h.PL.cr - q[1], Math.max(0.5, d)), -0.45, 0.45); } } const k = 1 - Math.exp(-dt * 6); g.ly += (-y - g.ly) * k; g.lx += (x - g.lx) * k;
}
// 二人を立たせて、弓と矢を持たせる
function duoPose(dt) {
  if (!HR.ready) return; const C = camNow.last || CAM, eye = C.eye;
  for (const h of H) {
    const g = h.g, p = h.P; if (!g) continue; g.vis = !!h.on && !h.hidden && !(h.i !== ACT && DUO.mode === 'off' && !DUO.stage) && !(h.i === ACT && h.PL.scope && !LENS.fly && LENS.k > 0.45) && !(h.PL.box && h.bl < 0.12); if (!g.vis) continue; h.aim += ((h.st === 'bow' || h.st === 'lens' ? 1 : 0) - h.aim) * (1 - Math.exp(-dt * 13)); if (h.aim < 0.004) h.aim = 0; h.crK = h.PL.cr * (['loco', 'bow', 'act', 'wall', 'drag', 'lens'].includes(h.st) ? 1 : 0) * (h.PL.box ? 1.75 : 1); h.crS = (h.crS || 0) + ((h.PL.sp < 0.25 ? 1 : 0) - (h.crS || 0)) * (1 - Math.exp(-dt * 9)); if (h.i === ACT) { h.ayaw = P.yaw; h.apit = P.pitch; }
    headLook(h, dt); g.x = p.x; g.y = p.y; g.z = p.z; g.yaw = p.by; g.sy = h.sy; g.lean = h.lean; g.pit = h.pit; const bow = h.PL.wep === 2 || !!h.bare || !!h.PL.box || h.st === 'drag' || h.st === 'lull'; g.f.hide.scythe = bow || (h.PL.cr > 0.5 && h.fight <= 0 && ST.cine !== 2); g.f.hide.katana = bow;   // bare = 手ぶらの見せ場
    g.mood = h.mood || (FG.war > 0 && h.fight > 0 || h.PL.cr > 0.6 && ST.cine !== 2 && !TALK.L ? 'serious' : null); actPose(h, dt); g.look(dt);
    // 目の前をふさぐとき・近づきすぎたときは、網目にすかす
    let di = 1; if (!(CINE && CINE.cam)) { const ex = p.x - eye[0], ez = p.z - eye[2], d = Math.hypot(ex, ez), dy = eye[1] - p.y; di = dy > -0.2 && dy < 1.9 ? (h.i === ACT ? hsSm(0.34, 0.90, d) : hsSm(0.55, 1.30, d)) : 1; if (h.i !== ACT && !DUO.link && !DUO.stage) { const q = H[ACT].P, ax = q.x - eye[0], az = q.z - eye[2], l = Math.hypot(ax, az) || 1, t = (ex * ax + ez * az) / l, w = Math.abs(ex * az - ez * ax) / l; if (t > 0 && t < l - 0.35 && w < 0.55 && l < 6) di = Math.min(di, 0.30 + 0.70 * hsSm(0.30, 0.55, w)); } } h.di = h.di === undefined || (CINE && CINE.cam) ? di : h.di + (di - h.di) * (1 - Math.exp(-dt * 12)); g.f.di = h.di > 0.985 ? undefined : h.di; g.f.nl = false;
  }
  hrPose(); for (const h of H) if (h.g && h.g.vis && h.PL.wep === 2 && !h.bare && !h.PL.box && h.st !== 'drag' && h.st !== 'lull' && !(h.i === ACT && ST.cine !== 2 && Math.hypot(CAM.eye[0] - h.P.x, CAM.eye[1] - h.P.y - 1.1, CAM.eye[2] - h.P.z) < 1.15)) bowDraw(h);
}
const YK0 = 0.70;                                            // 弓と矢の大きさ（二人の背に合わせる）
function bowDraw(h) {
  const K = HR.K, f = h.g.f, YK = YK0 * (h.bk === undefined ? 1 : h.bk); if (!f.m || YK < 0.02) return; K.use(f); const lh = K.toWorld(f, bPos(K.byName.handL)), rh = K.toWorld(f, bPos(K.byName.handR)), a = h.aim, s = h.PL, p = h.P, gc = h.c.map(v => Math.min(255, v + 70)), fy = h.ayaw === undefined ? p.by : h.ayaw, th = clamp(h.apit || 0, -0.9, 0.9), aimD = [Math.sin(fy) * Math.cos(th), Math.sin(th), -Math.cos(fy) * Math.cos(th)], carry = v3n(Math.sin(p.by) * 0.86, -0.46, -Math.cos(p.by) * 0.86), D = v3n(...mix3(carry, aimD, a)), g = [lh[0] + D[0] * 0.05, lh[1] + D[1] * 0.05, lh[2] + D[2] * 0.05];
  const M = m4mul(mLook(g, [g[0] - D[0], g[1] - D[1], g[2] - D[2]], YK), mZ(0.16 * a + 1.05 * (h.crK || 0) * (1 - a))), top = mPt(M, ...YUMI_T[0]), bot = mPt(M, ...YUMI_T[1]), mid = mix3(top, bot, 0.6), pull = a * clamp(s.bow * 1.6, 0, 1), nk = pull > 0.02 ? mix3(mid, rh, pull) : mid, gl = 1.5 + s.bow * 1.8; if (SH.lens && (h.i === ACT || a > 0.3)) prop('tele', m4mul(M, mM(mT(0.035, 0.10, -0.02), mS(1.25))), { gc: [255, 120, 130], glow: 2 }); prop('yumi', M, { gc, glow: gl, tint: h.i ? [0.45, 0.62, 0.95, 0.55] : [0.95, 0.42, 0.48, 0.55] }); prop('lstick', mRod(top, nk, 0.0022), { gc: [255, 246, 236], glow: 1.6 }); prop('lstick', mRod(nk, bot, 0.0022), { gc: [255, 246, 236], glow: 1.6 });
  if (a > 0.3 && s.arr > 0 && s.arrT > 0.18 && !(h.shot > 0)) { const t = [g[0] + D[0] * 0.2, g[1] + D[1] * 0.2 + 0.02, g[2] + D[2] * 0.2]; prop('ya', mLook(nk, [2 * nk[0] - t[0], 2 * nk[1] - t[1], 2 * nk[2] - t[2]], 0.62), { gc, glow: 2.0 + s.bow }); if (s.bow > 0.05) { RD.PL.push({ x: t[0], y: t[1], z: t[2], r: 3, c: h.c.map(v => v / 255 * 0.7 * s.bow) }); if (Math.random() < s.bow * 0.5) fxAdd({ x: t[0] + rr1(0.1), y: t[1] + rr1(0.1), z: t[2] + rr1(0.1), k: 0, s: 0.04, s1: 0.01, l: 0.3, c: h.c, a: 0.8, vx: -D[0], vz: -D[2] }); } }
}
function arrowsDraw() {
  for (const a of ARROWS) { const l = Math.hypot(a.vx, a.vy, a.vz) || 1; prop('ya', mLook([a.x, a.y, a.z], [a.x - a.vx / l, a.y - a.vy / l, a.z - a.vz / l], 0.8), { gc: a.c.map(v => Math.min(255, v + 60)), glow: 2.6 }); if (!a.st) RD.PL.push({ x: a.x, y: a.y, z: a.z, r: 3, c: a.c.map(v => v / 255 * 0.9) }); } for (const o of THROWS) prop(o.kind === 'smoke' ? 'eraser' : 'flask', mM(mT(o.x, o.y, o.z), mX(o.t * 11), mZ(o.t * 7)), { gc: [130, 255, 220] });
  for (const o of ORBS) { fxAdd({ x: o.x, y: o.y, z: o.z, k: 0, s: 0.34, s1: 0.1, l: 0.05, c: o.mine ? [255, 220, 130] : [255, 90, 80], a: 1 }); fxAdd({ x: o.x, y: o.y, z: o.z, k: 0, s: 0.16, s1: 0.02, l: 0.35, c: o.mine ? [255, 200, 110] : [230, 60, 70], a: 0.55 }); RD.PL.push({ x: o.x, y: o.y, z: o.z, r: 4.5, c: o.mine ? [1.4, 1.1, 0.5] : [1.5, 0.4, 0.4] }); }
}

// ---------- 弓と矢の形 ----------
const GOLD_L = [255, 224, 130];
MD_BUILD.stick = b => b.tube([[0, 0, 0], [0, 0, 1]], [1, 1], 5, '#f6efdc'); MD_BUILD.lstick = b => b.tube([[0, 0, 0], [0, 0, 1]], [1, 1], 5, '#ffffff', 1);
MD_BUILD.yumi = b => {                                       // 弓：下が短く上が長い（にぎりが原点。弦の側が +z）
  const P1 = [], N = 16; for (let i = 0; i <= N; i++) { const t = i / N, y = -0.62 + t * 1.86, u = (y + 0.62) / 1.86, z = -0.015 + 0.30 * Math.pow(Math.abs(u - 0.34) / 0.66, 2.1) - 0.085 * Math.pow(Math.max(0, (u - 0.80) / 0.20), 2) - 0.07 * Math.pow(Math.max(0, (0.14 - u) / 0.14), 2); P1.push([0, y, z]); }
  b.tube(P1, [0.012, 0.015, 0.0165, 0.0175, 0.0175, 0.0170, 0.0165, 0.0160, 0.0155, 0.0150, 0.0145, 0.0140, 0.0135, 0.0130, 0.0120, 0.0110, 0.0090], 8, '#f2ecff'); for (const i of [2, 4, 8, 11, 14]) { const p = P1[i]; b.at(mT(p[0], p[1], p[2]), q => q.lathe([[-0.016, 0.0195], [0.016, 0.0190]], 8, '#ffffff', 1)); } b.at(mT(0, 0, P1[5][2]), q => q.lathe([[-0.060, 0.0215], [0.060, 0.0210]], 10, '#fff6e2')); b.tube(P1.slice(1, 16).map(p => [p[0], p[1], p[2] - 0.014]), [0.0048, 0.0048], 4, '#ffffff', 1);
};
const YUMI_T = [[0, 1.24, 0.200], [0, -0.62, 0.150]];       // 弦のかかる、上と下の点
MD_BUILD.ya = b => { b.tube([[0, 0, 0], [0, 0, -0.86]], [0.0060, 0.0060], 6, '#ffffff', 1); b.at(mX(-Math.PI / 2), q => q.lathe([[0.86, 0.0100], [0.90, 0.0110], [0.955, 0.0008]], 8, '#ffffff', 1)); for (let i = 0; i < 3; i++) b.at(mZ(i * 2.0944), q => { q.quad([[0, 0.004, -0.02], [0, 0.034, -0.035], [0, 0.034, -0.13], [0, 0.004, -0.155]], '#ffffff', 1); }); };
const mLook = (p, q, s) => { const d = v3n(q[0] - p[0], q[1] - p[1], q[2] - p[2]), h = Math.abs(d[1]) > 0.98 ? [1, 0, 0] : [0, 1, 0], r = v3n(...v3x(h, d)), u = v3x(d, r), k = s || 1; return new Float32Array([r[0] * k, r[1] * k, r[2] * k, 0, u[0] * k, u[1] * k, u[2] * k, 0, d[0] * k, d[1] * k, d[2] * k, 0, p[0], p[1], p[2], 1]); };      // p に置いて、+z を q へ向ける
const mRod = (p, q, r) => { const l = Math.hypot(q[0] - p[0], q[1] - p[1], q[2] - p[2]), m = mLook(p, q); for (let i = 0; i < 8; i++) m[i] *= r; for (let i = 8; i < 11; i++) m[i] *= l; return m; };

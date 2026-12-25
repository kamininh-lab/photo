'use strict';
// ============================================================
//  m_bone.js : 骨のある 3D モデルを読む・姿勢を作る（自作の脱出ゲームの esc_heishi.js から写した部分。mkmodel.py が写す）
//    hsRead(バイト列, 長さ) → { g: 人の形, m: 機械の形, ps }　hsSample・hsMix = 姿勢の部品　hsPose(A) = いまの姿　hsBones(...) = 骨の行列
// ============================================================
function hsInflate(s, size) {
  const out = new Uint8Array(size), LB = [3, 4, 5, 6, 7, 8, 9, 10, 11, 13, 15, 17, 19, 23, 27, 31, 35, 43, 51, 59, 67, 83, 99, 115, 131, 163, 195, 227, 258], LX = [0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 2, 2, 2, 2, 3, 3, 3, 3, 4, 4, 4, 4, 5, 5, 5, 5, 0],
    DB = [1, 2, 3, 4, 5, 7, 9, 13, 17, 25, 33, 49, 65, 97, 129, 193, 257, 385, 513, 769, 1025, 1537, 2049, 3073, 4097, 6145, 8193, 12289, 16385, 24577], DX = [0, 0, 0, 0, 1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6, 7, 7, 8, 8, 9, 9, 10, 10, 11, 11, 12, 12, 13, 13], OR = [16, 17, 18, 0, 8, 7, 9, 6, 10, 5, 11, 4, 12, 3, 13, 2, 14, 1, 15];
  let p = 0, b = 0, n = 0, o = 0, last = 0;
  const bits = k => { while (n < k) { b |= s[p++] << n; n += 8; } const v = b & ((1 << k) - 1); b >>>= k; n -= k; return v; };
  const table = L => {                                                   // 符号の長さ → 早見表（逆さの符号で引く。下 4 ビットが長さ）
    let m = 1; for (const l of L) if (l > m) m = l;
    const c = new Uint16Array(17), nx = new Uint16Array(17), t = new Uint16Array(1 << m);
    for (const l of L) c[l]++; c[0] = 0;
    for (let i = 1, k = 0; i <= m; i++) { k = (k + c[i - 1]) << 1; nx[i] = k; }
    for (let v = 0; v < L.length; v++) { const l = L[v]; if (!l) continue; const k = nx[l]++; let r = 0; for (let i = 0; i < l; i++) r = r << 1 | (k >> i & 1); for (let i = r; i < t.length; i += 1 << l) t[i] = v << 4 | l; }
    return { t, k: (1 << m) - 1 };
  };
  const sym = T => { while (n < 15) { b |= s[p++] << n; n += 8; } const v = T.t[b & T.k], l = v & 15; if (!l || p > s.length + 4) throw new Error('モデルのデータがこわれている'); b >>>= l; n -= l; return v >> 4; };
  while (!last) {
    last = bits(1); const ty = bits(2); let A, D;
    if (ty === 0) { b = 0; p -= n >> 3; n = 0; let l = s[p] | s[p + 1] << 8; p += 4; while (l--) out[o++] = s[p++]; continue; }
    if (ty === 1) { const l = new Uint8Array(288); l.fill(8, 0, 144); l.fill(9, 144, 256); l.fill(7, 256, 280); l.fill(8, 280); A = table(l); D = table(new Uint8Array(30).fill(5)); }
    else {
      const hl = bits(5) + 257, hd = bits(5) + 1, hc = bits(4) + 4, cl = new Uint8Array(19), L = new Uint8Array(hl + hd); for (let i = 0; i < hc; i++) cl[OR[i]] = bits(3);
      const C = table(cl); for (let i = 0; i < hl + hd;) { const v = sym(C); if (v < 16) L[i++] = v; else { const w = v === 16 ? L[i - 1] : 0; let r = v === 16 ? 3 + bits(2) : v === 17 ? 3 + bits(3) : 11 + bits(7); while (r--) L[i++] = w; } }
      A = table(L.subarray(0, hl)); D = table(L.subarray(hl));
    }
    for (;;) {
      const v = sym(A); if (v < 256) { out[o++] = v; continue; } if (v === 256) break;
      let l = LB[v - 257] + bits(LX[v - 257]); const d = sym(D), f = DB[d] + bits(DX[d]); while (l--) { out[o] = out[o - f]; o++; }
    }
  }
  if (o !== size) throw new Error('モデルのデータが足りない'); return out;
}

function hsBytes(D) {
  const s = atob(D.b64), by = new Uint8Array(s.length); let a = 1, b = 0; for (let i = 0; i < s.length; i++) { a = (a + (by[i] = s.charCodeAt(i))) % 65521; b = (b + a) % 65521; }
  if (b * 65536 + a !== D.sum) throw new Error('兵士のデータがこわれています'); return by;
}
function hsOpen(by, len) {
  const raw = hsInflate(by, len), jl = raw[0] | raw[1] << 8 | raw[2] << 16 | raw[3] << 24; let js = ''; for (let i = 0; i < jl; i++) js += String.fromCharCode(raw[4 + i]);
  const M = JSON.parse(js); M.raw = raw; M.base = 4 + jl; return M;
}
function hsNum(raw) {
  const N = { p: 0 }; N.u = () => { let v = 0, k = 1, c; do { c = raw[N.p++]; v += (c & 127) * k; k *= 128; } while (c & 128); return v; };
  N.s = () => { const v = N.u(); return v & 1 ? -((v + 1) / 2) : v / 2; }; return N;
}
function hsMesh(M, m) {                          // 頂点は 16 バイトずつ（位置 i16×3・骨 u8×2・向き i8×2・重み u8・種類 u8・色 u8×3・あき）
  const N = hsNum(M.raw);
  for (const L of m.lods) {
    const V = L.vb = new ArrayBuffer(L.nv * 16), S = new Int16Array(V), U = new Uint8Array(V), I = new Int8Array(V);
    for (let k = 0; k < 12; k++) { N.p = M.base + L.at[k]; const A = k < 3 ? S : k === 5 || k === 6 ? I : U, w = k < 3 ? 8 : 16, o = k < 3 ? k : k + 3; let a = 0; for (let i = 0; i < L.nv; i++) A[i * w + o] = a += N.s(); }
    N.p = M.base + L.at[12]; const X = L.ix = new Uint16Array(L.ni); let hi = 0; for (let i = 0; i < L.ni; i++) { const v = N.u(); X[i] = hi - v; if (!v) hi++; }
  }
}
function hsClips(M, m) {                         // 動き：コマごとに、骨の回り（4 つの数）と、動く骨の位置。骨の休みの場所も、ここで作る
  const N = hsNum(M.raw), nb = m.nb = m.bones.length, nt = m.nt = m.tb.length;
  for (const id in m.clips) {
    const c = m.clips[id], q = c.q = new Float32Array(c.n * nb * 4), t = c.p = new Float32Array(c.n * nt * 3); N.p = M.base + c.at;
    const col = (A, o, w, k) => { let a = 0, d = 0; for (let i = 0; i < c.n; i++, o += w) { const v = N.s(); if (!i) a = v; else { d += v; a += d; } A[o] = a * k; } };
    for (let b = 0; b < nb; b++) { const drop = M.raw[N.p++]; for (let k = 0; k < 4; k++) if (k !== drop) col(q, b * 4 + k, nb * 4, 1 / M.qs); if (drop < 4) for (let i = 0; i < c.n; i++) { const o = (i * nb + b) * 4; q[o + drop] = Math.sqrt(Math.max(0, 1 - q[o] * q[o] - q[o + 1] * q[o + 1] - q[o + 2] * q[o + 2] - q[o + 3] * q[o + 3])); } }
    for (let b = 0; b < nt; b++) for (let k = 0; k < 3; k++) col(t, b * 3 + k, nt * 3, 1 / M.ts);
  }
  m.ps = M.ps; m.by = {}; m.pa = new Int16Array(nb); m.rl = new Float32Array(nb * 3); m.rw = new Float32Array(nb * 3); m.low = new Uint8Array(nb); m.ti = new Int16Array(nb).fill(-1); m.tl = new Uint8Array(nt);
  m.bones.forEach((b, i) => { m.by[b[0]] = i; const a = m.pa[i] = b[1]; m.low[i] = b[5]; for (let k = 0; k < 3; k++) { m.rw[i * 3 + k] = b[2 + k]; m.rl[i * 3 + k] = b[2 + k] - (a < 0 ? 0 : m.rw[a * 3 + k]); } });
  m.tb.forEach((b, i) => { m.ti[b] = i; m.tl[i] = m.low[b]; });
}
function hsRead(by, len) { const M = hsOpen(by, len); for (const m of [M.g, M.m]) { hsMesh(M, m); hsClips(M, m); } M.raw = null; return M; }

// ---------- 姿勢の部品 ----------
// 動き c の、時刻 t の姿（2 コマのあいだをつなぐ）。Q = 骨の回り、T = 動く骨の位置
function hsSample(m, c, t, Q, T) {
  const n4 = m.nb * 4, n3 = m.nt * 3, x = Math.max(0, Math.min(c.n - 1, t / c.dur * (c.n - 1))), a = Math.min(c.n - 1, Math.floor(x)), b = Math.min(c.n - 1, a + 1), f = x - a, g = 1 - f, q = c.q, p = c.p;
  for (let i = 0, A = a * n4, B = b * n4; i < n4; i += 4, A += 4, B += 4) {
    const s = q[A] * q[B] + q[A + 1] * q[B + 1] + q[A + 2] * q[B + 2] + q[A + 3] * q[B + 3] < 0 ? -f : f, X = q[A] * g + q[B] * s, Y = q[A + 1] * g + q[B + 1] * s, Z = q[A + 2] * g + q[B + 2] * s, W = q[A + 3] * g + q[B + 3] * s, l = 1 / Math.sqrt(X * X + Y * Y + Z * Z + W * W);
    Q[i] = X * l; Q[i + 1] = Y * l; Q[i + 2] = Z * l; Q[i + 3] = W * l;
  }
  for (let i = 0, A = a * n3, B = b * n3; i < n3; i++, A++, B++) T[i] = p[A] * g + p[B] * f;
}
// 姿 (Q, T) を、もう 1 つの姿 (R, U) へ、割合 w（下半身の骨は wl）だけ寄せる
function hsMix(m, Q, T, R, U, w, wl) {
  const nb = m.nb, low = m.low;
  for (let b = 0, i = 0; b < nb; b++, i += 4) {
    const f = low[b] ? wl : w; if (f <= 0) continue; if (f >= 1) { Q[i] = R[i]; Q[i + 1] = R[i + 1]; Q[i + 2] = R[i + 2]; Q[i + 3] = R[i + 3]; continue; }
    const s = Q[i] * R[i] + Q[i + 1] * R[i + 1] + Q[i + 2] * R[i + 2] + Q[i + 3] * R[i + 3] < 0 ? -f : f, g = 1 - f, X = Q[i] * g + R[i] * s, Y = Q[i + 1] * g + R[i + 1] * s, Z = Q[i + 2] * g + R[i + 2] * s, W = Q[i + 3] * g + R[i + 3] * s, l = 1 / Math.sqrt(X * X + Y * Y + Z * Z + W * W);
    Q[i] = X * l; Q[i + 1] = Y * l; Q[i + 2] = Z * l; Q[i + 3] = W * l;
  }
  for (let k = 0; k < m.nt; k++) { const f = m.tl[k] ? wl : w; for (let j = k * 3; j < k * 3 + 3; j++) T[j] += (U[j] - T[j]) * f; }
}
const hsSm = (a, b, x) => { x = (x - a) / (b - a); return x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x); };

// いまの姿を作る：立つ・歩く → 重ねる動き → 前の姿からのつなぎ
const _hq = new Float32Array(256), _ht = new Float32Array(16);
function hsPose(A) {
  const m = A.m, c = m.clips, Q = A.Q, T = A.T;
  if (A.wl < 1) {                                // 下半身（か全身）は、立つ・歩く
    if (A.u >= 1 && A.b !== 'turn') hsSample(m, c[A.b], A.tb, Q, T); else { hsSample(m, c[A.a], A.ta, Q, T); if (A.u > 0) { hsSample(m, c[A.b], A.tb, _hq, _ht); hsMix(m, Q, T, _hq, _ht, A.b === 'turn' ? 0 : A.u, A.u); } }
    if (A.k < 1) { hsSample(m, c[A.s], A.ts, _hq, _ht); hsMix(m, Q, T, _hq, _ht, 1 - A.k, 1 - A.k); }
  }
  if (A.id) {
    if (A.wl >= 1) hsSample(m, c[A.id], A.t, Q, T);
    else {                                       // 上半身だけを重ねる。腰の向きがちがっても、上半身の向き（槍の先）は、重ねる動きのまま
      hsSample(m, c[A.id], A.t, _hq, _ht); const h = m.by.hips * 4, s = m.by.spine * 4, hx = _hq[h], hy = _hq[h + 1], hz = _hq[h + 2], hw = _hq[h + 3], sx = _hq[s], sy = _hq[s + 1], sz = _hq[s + 2], sw = _hq[s + 3];
      hsMix(m, Q, T, _hq, _ht, 1, A.wl);
      const x = hw * sx + hx * sw + hy * sz - hz * sy, y = hw * sy - hx * sz + hy * sw + hz * sx, z = hw * sz + hx * sy - hy * sx + hz * sw, w = hw * sw - hx * sx - hy * sy - hz * sz, a = -Q[h], b = -Q[h + 1], d = -Q[h + 2], e = Q[h + 3];
      Q[s] = e * x + a * w + b * z - d * y; Q[s + 1] = e * y - a * z + b * w + d * x; Q[s + 2] = e * z + a * y - b * x + d * w; Q[s + 3] = e * w - a * x - b * y - d * z;
    }
  }
  if (A.bf < 1) { const f = 1 - A.bf * A.bf * (3 - 2 * A.bf); hsMix(m, Q, T, A.FQ, A.FT, f, f); }
}
// 骨を親から順に重ねて、行列（3 行ずつ。休みの姿勢からの動き）を B の o から書く。hy = 頭だけの向き　hide = かくす骨（親の関節に、つぶす）
const _hw = new Float32Array(256), _hx = new Float32Array(192);
function hsBones(A, B, o, x, y, z, yaw, hy, hide) {
  const m = A.m, nb = m.nb, Q = A.Q, T = A.T, W = _hw, X = _hx, R = m.rw, sc = A.sc, ra = (Math.PI - yaw) / 2, ry = Math.sin(ra), rw = Math.cos(ra), nk = m.by.neck, hd = m.by.head;
  for (let b = 0, i = 0, u = 0, j = o; b < nb; b++, i += 4, u += 3, j += 12) {
    let qx = Q[i], qy = Q[i + 1], qz = Q[i + 2], qw = Q[i + 3];
    if (hy && (b === nk || b === hd)) { const a = -hy * (b === nk ? 0.175 : 0.325), s = Math.sin(a), c = Math.cos(a), ax = qx, ay = qy, az = qz, aw = qw; qx = c * ax + s * az; qy = c * ay + s * aw; qz = c * az - s * ax; qw = c * aw - s * ay; }
    const p = m.pa[b], r = p < 0, P4 = p * 4, px = r ? 0 : W[P4], py = r ? ry : W[P4 + 1], pz = r ? 0 : W[P4 + 2], pw = r ? rw : W[P4 + 3], ti = m.ti[b], L = ti < 0 ? m.rl : T, k = ti < 0 ? u : ti * 3, lx = L[k] * sc, ly = L[k + 1] * sc, lz = L[k + 2] * sc;
    const wx = W[i] = pw * qx + px * qw + py * qz - pz * qy, wy = W[i + 1] = pw * qy - px * qz + py * qw + pz * qx, wz = W[i + 2] = pw * qz + px * qy - py * qx + pz * qw, ww = W[i + 3] = pw * qw - px * qx - py * qy - pz * qz;
    const tx = 2 * (py * lz - pz * ly), ty = 2 * (pz * lx - px * lz), tz = 2 * (px * ly - py * lx), X0 = X[u] = (r ? x : X[p * 3]) + lx + pw * tx + py * tz - pz * ty, X1 = X[u + 1] = (r ? y : X[p * 3 + 1]) + ly + pw * ty + pz * tx - px * tz, X2 = X[u + 2] = (r ? z : X[p * 3 + 2]) + lz + pw * tz + px * ty - py * tx;
    if (hide && hide[b]) { B.fill(0, j, j + 12); B[j + 3] = X0; B[j + 7] = X1; B[j + 11] = X2; continue; }
    const rx = R[u], r1 = R[u + 1], rz = R[u + 2], s2 = 2 * sc;
    const a0 = B[j] = sc - s2 * (wy * wy + wz * wz), a1 = B[j + 1] = s2 * (wx * wy - wz * ww), a2 = B[j + 2] = s2 * (wx * wz + wy * ww); B[j + 3] = X0 - (a0 * rx + a1 * r1 + a2 * rz);
    const b0 = B[j + 4] = s2 * (wx * wy + wz * ww), b1 = B[j + 5] = sc - s2 * (wx * wx + wz * wz), b2 = B[j + 6] = s2 * (wy * wz - wx * ww); B[j + 7] = X1 - (b0 * rx + b1 * r1 + b2 * rz);
    const c0 = B[j + 8] = s2 * (wx * wz - wy * ww), c1 = B[j + 9] = s2 * (wy * wz + wx * ww), c2 = B[j + 10] = sc - s2 * (wx * wx + wy * wy); B[j + 11] = X2 - (c0 * rx + c1 * r1 + c2 * rz);
  }
}

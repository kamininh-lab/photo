'use strict';
// ============================================================
//  k_nav.js : 道さがし・見通し・動く壁
//  0.5m のます目ごとに「立てる床の高さ」を、要る所だけ調べて覚える（階段も、上の階も、そのまま歩ける）。
//  当たり判定（a_core.js の collide）と同じ箱を使うので、見えない所で壁を通りぬけることはない
// ============================================================
const NV = { x0: -14, z0: -84, h: 0.5, nx: 396, nz: 444, K: 8, cn: null, cy: null, cf: null, g: null, pa: null, st: null, run: 0, hp: null, hf: null, hn: 0, cols: 0 };
function navInit() {
  const n = NV.nx * NV.nz, m = n * NV.K;
  NV.cn = new Uint8Array(n).fill(255); NV.cy = new Float32Array(m); NV.cf = new Uint8Array(m); NV.g = new Float32Array(m); NV.pa = new Int32Array(m); NV.st = new Uint16Array(m); NV.hp = new Int32Array(40000); NV.hf = new Float32Array(40000);
}
const _nb = new Int32Array(1200);
// 1 つのます目を調べる：立てる床の高さと、まわりのゆとり（1 = ひろい、2 = 大きな機兵も通れる）
function navCol(c) {
  const { nx, h, K, cy, cf } = NV, ix = c % nx, iz = (c / nx) | 0, x = NV.x0 + (ix + 0.5) * h, z = NV.z0 + (iz + 0.5) * h, a = SOL.a, R = 0.75;
  let n = 0; const seen = _nb; NV.cols++;
  for (let cx = Math.floor((x - R) / CELL); cx <= Math.floor((x + R) / CELL); cx++) for (let cz = Math.floor((z - R) / CELL); cz <= Math.floor((z + R) / CELL); cz++) {
    const l = GRID.get((cx + 2048) * 4096 + (cz + 2048)); if (!l) continue;
    for (let j = 0; j < l.length && n < 1200; j++) { const o = l[j] * 6, dx = x - clamp(x, a[o], a[o + 3]), dz = z - clamp(z, a[o + 2], a[o + 5]); if (dx * dx + dz * dz < R * R) seen[n++] = o; }
  }
  const near = (o, r) => { const dx = x - clamp(x, a[o], a[o + 3]), dz = z - clamp(z, a[o + 2], a[o + 5]); return dx * dx + dz * dz < r * r; };
  const ty = terrainY(x, z); let k = 0;
  const tr = fy => {
    if (k >= K || fy < ty - 0.01 || fy > 17) return;
    for (let i = 0; i < k; i++) if (Math.abs(cy[c * K + i] - fy) < 0.02) return;
    let fl = 3;
    for (let i = 0; i < n; i++) {
      const o = seen[i], y0 = a[o + 1], y1 = a[o + 4];
      if (y1 > fy + 0.002 && y0 + 0.02 < fy + PH && near(o, PR)) return;
      if (y1 > fy + STEPUP && y0 + 0.02 < fy + PH) { if ((fl & 1) && near(o, 0.55)) fl &= ~1; }
      if (y1 > fy + STEPUP && y0 < fy + 2.55) fl &= ~2;
    }
    cy[c * K + k] = fy; cf[c * K + k] = fl; k++;
  };
  tr(ty); for (let i = 0; i < n; i++) if (near(seen[i], PR)) tr(a[seen[i] + 4]);
  return NV.cn[c] = k;
}
const navC = (x, z) => { const ix = Math.floor((x - NV.x0) / NV.h), iz = Math.floor((z - NV.z0) / NV.h); return ix < 1 || iz < 1 || ix >= NV.nx - 1 || iz >= NV.nz - 1 ? -1 : iz * NV.nx + ix; };
// ます目 c の、高さ y から歩いて移れる床（なければ -1）
function navK(c, y, up, dn) {
  let n = NV.cn[c]; if (n === 255) n = navCol(c);
  let b = -1, by = -1e9; for (let i = 0; i < n; i++) { const d = NV.cy[c * NV.K + i] - y; if (d <= up && d >= dn && NV.cy[c * NV.K + i] > by) { by = NV.cy[c * NV.K + i]; b = i; } }
  return b < 0 ? -1 : c * NV.K + b;
}
// 点に近い、立てるます目（まわり 2m までさがす）
function navNear(x, y, z, big) {
  const c0 = navC(x, z); if (c0 < 0) return -1;
  for (let r = 0; r <= 4; r++) {
    let best = -1, bd = 1e9;
    for (let i = -r; i <= r; i++) for (let j = -r; j <= r; j++) {
      if (Math.max(Math.abs(i), Math.abs(j)) !== r) continue;
      const c = c0 + j * NV.nx + i; if (c < 0 || c >= NV.nx * NV.nz) continue; const k = navK(c, y, 0.6, -0.9); if (k < 0 || (big && !(NV.cf[k] & 2))) continue;
      const px = NV.x0 + (c % NV.nx + 0.5) * NV.h - x, pz = NV.z0 + (((c / NV.nx) | 0) + 0.5) * NV.h - z, d = px * px + pz * pz; if (d < bd) { bd = d; best = k; }
    }
    if (best >= 0) return best;
  }
  return -1;
}
const navXYZ = k => { const c = (k / NV.K) | 0; return [NV.x0 + (c % NV.nx + 0.5) * NV.h, NV.cy[k], NV.z0 + (((c / NV.nx) | 0) + 0.5) * NV.h]; };
function hpush(k, f) { const H = NV.hp, F = NV.hf; let i = NV.hn++; if (i >= H.length - 1) { NV.hn--; return; } while (i > 0) { const p = (i - 1) >> 1; if (F[p] <= f) break; H[i] = H[p]; F[i] = F[p]; i = p; } H[i] = k; F[i] = f; }
function hpop() { const H = NV.hp, F = NV.hf, r = H[0], n = --NV.hn, k = H[n], f = F[n]; let i = 0; for (;;) { let c = i * 2 + 1; if (c >= n) break; if (c + 1 < n && F[c + 1] < F[c]) c++; if (F[c] >= f) break; H[i] = H[c]; F[i] = F[c]; i = c; } H[i] = k; F[i] = f; return r; }
const ND = [[1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1], [1, 1, 1.4142], [1, -1, 1.4142], [-1, 1, 1.4142], [-1, -1, 1.4142]];
// グラウンドの観覧席（1 段 0.42 m）。階段のように見えるので、紅と蒼は、跳ばずに歩いて上がれる。NVT = 1 のあいだだけ、道さがしも そこを通す
let NVT = 0; const TIERUP = 0.44, tierAt = (x, z) => x > FIELD.x0 && x < 78.3 && z > FIELD.z0 - 0.5 && z < FIELD.z0 + 7.5, navTier = c => NVT === 1 && tierAt(NV.x0 + (c % NV.nx + 0.5) * NV.h, NV.z0 + (((c / NV.nx) | 0) + 0.5) * NV.h);
// となりのます目へ（段差は上 0.37m・下 0.6m まで。階段で 2 段またぐときは、まんなかに段があれば 0.56m まで）
function navStep(k, ix, iz, y, d) {
  const c = (iz + d[1]) * NV.nx + ix + d[0]; let q = navK(c, y, navTier(c) ? TIERUP : STEPUP + 0.01, -0.62);
  if (q < 0 && d[2] === 1) { q = navK(c, y, 0.57, 0.3); if (q >= 0) { const m = floorAt(NV.x0 + (ix + 0.5 + d[0] * 0.5) * NV.h, y, NV.z0 + (iz + 0.5 + d[1] * 0.5) * NV.h, STEPUP); if (m < y + 0.08) q = -1; } }
  return q;
}
// 道さがし（A*）。返り値 = [[x,y,z]...]（まっすぐ行ける所は、まとめてある）。見つからなければ、いちばん近くまで行く道（part = 1）
function navPath(ax, ay, az, bx, by, bz, o) {
  o = o || {}; const big = !!o.big, s = navNear(ax, ay, az, big), e = navNear(bx, by, bz, big); if (s < 0 || e < 0) return null;
  if (++NV.run > 65000) { NV.st.fill(0); NV.run = 1; }
  const run = NV.run, { nx, K, g, pa, st, cy, cf } = NV, E = navXYZ(e), ec = (e / K) | 0, ex = ec % nx, ez = (ec / nx) | 0; NV.hn = 0;
  const H = (ix, iz, y) => { const dx = Math.abs(ix - ex), dz = Math.abs(iz - ez), m = Math.min(dx, dz); return dx + dz - 0.5858 * m + Math.max(0, Math.abs(y - E[1]) - 0.5) * 2.2; };
  g[s] = 0; pa[s] = -1; st[s] = run; { const c = (s / K) | 0; hpush(s, H(c % nx, (c / nx) | 0, cy[s])); }
  let n = 0, best = s, bh = 1e9; const lim = o.lim || 9000;
  while (NV.hn > 0 && n++ < lim) {
    const k = hpop(); if (k === e) { best = e; break; }
    const c = (k / K) | 0, ix = c % nx, iz = (c / nx) | 0, y = cy[k], gk = g[k]; if (st[k] !== run) continue;
    const h0 = H(ix, iz, y); if (h0 < bh) { bh = h0; best = k; }
    if (ix < 2 || iz < 2 || ix > nx - 3 || iz > NV.nz - 3) continue;
    const ok = [0, 0, 0, 0];
    for (let i = 0; i < 8; i++) {
      const d = ND[i]; if (i > 3 && !(ok[d[0] > 0 ? 0 : 1] && ok[d[1] > 0 ? 2 : 3])) continue;      // ななめは、両わきが通れるときだけ
      const q = navStep(k, ix, iz, y, d); if (q < 0 || (big && !(cf[q] & 2))) continue; if (i < 4) ok[i] = 1;
      const f = gk + d[2] * (cf[q] & 1 ? 1 : 1.7) + Math.abs(cy[q] - y) * 0.6 + (o.cost ? o.cost(NV.x0 + (ix + d[0] + 0.5) * NV.h, cy[q], NV.z0 + (iz + d[1] + 0.5) * NV.h) : 0);
      if (st[q] === run && g[q] <= f) continue; st[q] = run; g[q] = f; pa[q] = k; hpush(q, f + H(ix + d[0], iz + d[1], cy[q]));
    }
  }
  NV.last = n; const L = []; for (let k = best; k >= 0; k = pa[k]) { L.push(navXYZ(k)); if (L.length > 3000) break; } L.reverse();
  const out = [L[0]]; let i = 0;                                      // まっすぐ見通せる所は、まとめる
  while (i < L.length - 1) { let j = Math.min(L.length - 1, i + 14); while (j > i + 1 && !navLine(L[i], L[j], big)) j--; out.push(L[j]); i = j; }
  out.part = best !== e; if (!out.part && !big) out[out.length - 1] = [bx, E[1], bz]; return out;
}
// 2 点のあいだを、まっすぐ歩けるか
function navLine(p, q, big) {
  const dx = q[0] - p[0], dz = q[2] - p[2], L = Math.hypot(dx, dz), n = Math.max(1, Math.ceil(L / 0.22)); let y = p[1];
  for (let i = 1; i <= n; i++) { const c = navC(p[0] + dx * i / n, p[2] + dz * i / n); if (c < 0) return false; const t = navTier(c), k = navK(c, y, t ? TIERUP : 0.40, -0.62); if (k < 0 || !t && !(NV.cf[k] & (big ? 2 : 1)) && i < n && i > 1) return false; y = NV.cy[k]; }
  return Math.abs(y - q[1]) < 0.7;
}
// 立てる所をさがす：まわり r0..r1 の、歩いて行ける点（敵のならび・出てくる所）
function navSpot(x, y, z, r0, r1, big) {
  for (let i = 0; i < 24; i++) { const a = Math.random() * 6.283, r = r0 + Math.random() * (r1 - r0), c = navC(x + Math.sin(a) * r, z + Math.cos(a) * r); if (c < 0) continue; const k = navK(c, y, 0.5, -0.7); if (k < 0 || !(NV.cf[k] & (big ? 2 : 1))) continue; const p = navXYZ(k); if (navLine([x, y, z], p, big)) return p; }
  return null;
}
// ---------- 見通し ----------
// a から b へ線を引いて、はじめに当たる所の割合（0..1。何も無ければ 1）。glass = 1 ならガラスも壁とみなす。RAY.n = 当たった面の向き
const RAY = { nx: 0, ny: 0, nz: 0, i: -1 };
function rayHit(ax, ay, az, bx, by, bz, glass) {
  const dx = bx - ax, dy = by - ay, dz = bz - az, ix = 1 / (dx || 1e-9), iy = 1 / (dy || 1e-9), iz = 1 / (dz || 1e-9), a = SOL.a, fl = SOL.fl; let best = 1; RAY.i = -1;
  let cx = Math.floor(ax / CELL), cz = Math.floor(az / CELL); const ex = Math.floor(bx / CELL), ez = Math.floor(bz / CELL), sx = dx > 0 ? 1 : -1, sz = dz > 0 ? 1 : -1;
  let tx = ((cx + (dx > 0 ? 1 : 0)) * CELL - ax) * ix, tz = ((cz + (dz > 0 ? 1 : 0)) * CELL - az) * iz; const ddx = Math.abs(CELL * ix), ddz = Math.abs(CELL * iz);
  for (let s = 0; s < 200; s++) {
    const l = GRID.get((cx + 2048) * 4096 + (cz + 2048));
    if (l) for (let j = 0; j < l.length; j++) {
      const q = l[j], f = fl[q]; if (f === 2 || (f === 3 && glass !== 2) || (f === 1 && !glass)) continue;                       // 1 = ガラス、2 = 消してある動く壁、3 = フェンス（人だけ止める）
      const o = q * 6; let t0 = (a[o] - ax) * ix, t1 = (a[o + 3] - ax) * ix, m = 0; if (t0 > t1) { const t = t0; t0 = t1; t1 = t; }
      let u0 = (a[o + 1] - ay) * iy, u1 = (a[o + 4] - ay) * iy; if (u0 > u1) { const t = u0; u0 = u1; u1 = t; } if (u0 > t0) { t0 = u0; m = 1; } if (u1 < t1) t1 = u1; if (t0 > t1) continue;
      u0 = (a[o + 2] - az) * iz; u1 = (a[o + 5] - az) * iz; if (u0 > u1) { const t = u0; u0 = u1; u1 = t; } if (u0 > t0) { t0 = u0; m = 2; } if (u1 < t1) t1 = u1;
      if (t0 > t1 || t0 < 0 || t0 >= best) continue; best = t0; RAY.i = q; RAY.nx = m === 0 ? -sx : 0; RAY.ny = m === 1 ? (dy > 0 ? -1 : 1) : 0; RAY.nz = m === 2 ? -sz : 0;
    }
    if (cx === ex && cz === ez) break; if (Math.min(tx, tz) > best) break;
    if (tx < tz) { cx += sx; tx += ddx; } else { cz += sz; tz += ddz; }
  }
  return best;
}
const seeLine = (ax, ay, az, bx, by, bz) => rayHit(ax, ay, az, bx, by, bz, 0) >= 0.999;
// ---------- 動く壁（シャッター・影のとばり・かぎのかかった扉） ----------
function dynSolid(x0, y0, z0, x1, y1, z1, kind) {      // kind = 1 なら、見通しは通す
  const i = SOL.n; solidRaw(x0, y0, z0, x1, y1, z1); SOL.fl[i] = kind ? 1 : 0;
  for (let cx = Math.floor(x0 / CELL); cx <= Math.floor(x1 / CELL); cx++) for (let cz = Math.floor(z0 / CELL); cz <= Math.floor(z1 / CELL); cz++) { const k = (cx + 2048) * 4096 + (cz + 2048); let l = GRID.get(k); if (!l) { l = []; GRID.set(k, l); } l.push(i); }
  navDirty(x0, z0, x1, z1); return { i, b: [x0, y0, z0, x1, y1, z1], k: SOL.fl[i], on: true };
}
function dynSet(d, on, b) {
  if (d.on === on && !b) return; const o = d.i * 6, q = b || d.b; d.on = on; SOL.fl[d.i] = on ? d.k : 2;
  if (on) SOL.a.set(q, o); else SOL.a.set([1e6, 1e6, 1e6, 1e6, 1e6, 1e6], o); navDirty(d.b[0], d.b[2], d.b[3], d.b[5]);
}
function navDirty(x0, z0, x1, z1) {
  if (!NV.cn) return; const h = NV.h, i0 = Math.max(0, Math.floor((x0 - 0.8 - NV.x0) / h)), i1 = Math.min(NV.nx - 1, Math.floor((x1 + 0.8 - NV.x0) / h)), j0 = Math.max(0, Math.floor((z0 - 0.8 - NV.z0) / h)), j1 = Math.min(NV.nz - 1, Math.floor((z1 + 0.8 - NV.z0) / h));
  for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) NV.cn[j * NV.nx + i] = 255;
}

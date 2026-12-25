'use strict';
// ============================================================
//  g_vol.js : 明るさの立体地図（0.5m のます目）
//  R = 空の明かりがどれだけ届くか（窓ぎわは明るく、奥へ行くほど暗い）、G = 日のあたる床や壁からのはね返り、
//  B = 天井の灯りの明るさ、A = 屋外なら 1（真上に屋根がない）
//  壁と床の箱（box() が gvRec に知らせる）から、ます目の「通れる・通れない」を作り、明かりがしみこむ計算を何度かくり返す。
//  重いので、少しずつ進める（gvRun）。終わるまでは、一様な明るさで描く。遊びの側でも「いま立っている所の明るさ」に使う
// ============================================================
const GV = { x0: -10, y0: -5, z0: -80, h: 0.5, nx: 370, ny: 44, nz: 424, bx: new Float32Array(6 * 8192), bn: 0, lamps: [], st: null, act: null, surf: null, v: null, out: null, job: null, sunKey: '', ready: 0, dirtyY: -1 };
// 明かりをさえぎる箱を覚える。家具のような小さい物は入れない
function gvRec(x0, y0, z0, x1, y1, z1) {
  const a = x1 - x0, b = y1 - y0, c = z1 - z0, big = (a >= 0.85 ? 1 : 0) + (b >= 0.85 ? 1 : 0) + (c >= 0.85 ? 1 : 0);
  if (big < 2 || x1 < GV.x0 || x0 > GV.x0 + GV.nx * GV.h || z1 < GV.z0 || z0 > GV.z0 + GV.nz * GV.h) return;
  if ((GV.bn + 1) * 6 > GV.bx.length) { const n = new Float32Array(GV.bx.length * 2); n.set(GV.bx); GV.bx = n; }
  GV.bx.set([x0, y0, z0, x1, y1, z1], GV.bn++ * 6);
}
// 1 つの軸で、箱がどのます目をふさぐか。うすい壁は、両側の部屋の明るさが混ざらないように、必ず 2 ますの厚さにする
function gvSpan(a0, a1, o, n, r) {
  const h = GV.h, w = a1 - a0; let i, j;
  if (w < 0.42) { const c = ((a0 + a1) / 2 - o) / h; i = Math.floor(c - 0.5); j = Math.floor(c + 0.5); if (j === i) j = i + 1; }
  else { i = Math.ceil((a0 - o) / h - 0.5); j = Math.floor((a1 - o) / h - 0.5); if (j < i) j = i = Math.floor(((a0 + a1) / 2 - o) / h); }
  r[0] = Math.max(0, i); r[1] = Math.min(n - 1, j);
}
function* gvStatic() {
  const { nx, ny, nz, h, x0, y0, z0 } = GV, N = nx * ny * nz, L = nx * nz, st = new Uint8Array(N).fill(2), bx = GV.bx;
  const a = [0, 0], b = [0, 0], c = [0, 0];
  for (let i = 0; i < GV.bn; i++) {
    const o = i * 6; gvSpan(bx[o], bx[o + 3], x0, nx, a); gvSpan(bx[o + 1], bx[o + 4], y0, ny, b); gvSpan(bx[o + 2], bx[o + 5], z0, nz, c);
    for (let y = b[0]; y <= b[1]; y++) for (let z = c[0]; z <= c[1]; z++) { const p = y * L + z * nx; st.fill(0, p + a[0], p + a[1] + 1); }
    if ((i & 1023) === 1023) yield;
  }
  GV.bx = null; yield;
  for (let z = 0; z < nz; z++) {                                   // 地面の下は、ふさがっている
    for (let x = 0; x < nx; x++) {
      const g = Math.floor((terrainY(x0 + (x + 0.5) * h, z0 + (z + 0.5) * h) - y0) / h + 0.01);
      for (let y = 0; y < g; y++) st[y * L + z * nx + x] = 0;
      for (let y = ny - 1; y >= 0; y--) { const i = y * L + z * nx + x; if (!st[i]) break; st[i] = 1; }   // 上から見て、何にも当たらない所が屋外
    }
    if (z % 20 === 19) yield;
  }
  // 中の空いているます（計算する所）と、その表面のます（壁や床の、いちばん外の 1 ます）
  let na = 0, ns = 0; for (let y = 0; y < ny; y++) { for (let i = y * L, e = i + L; i < e; i++) if (st[i] === 2) na++; if (y % 8 === 7) yield; }
  yield;
  const act = new Int32Array(na); na = 0;
  for (let y = 1; y < ny - 1; y++) { for (let z = 1; z < nz - 1; z++) for (let x = 1, i = y * L + z * nx + 1; x < nx - 1; x++, i++) if (st[i] === 2) act[na++] = i; if (y % 8 === 7) yield; }
  GV.act = act.subarray(0, na); yield;
  const surf = new Int32Array(1600000), corn = [];                  // corn = 部屋のすみ（空いているますと、ななめにだけ接している）
  for (let y = 1; y < ny - 1; y++) {
    for (let z = 1; z < nz - 1; z++) for (let x = 1, i = y * L + z * nx + 1; x < nx - 1; x++, i++)
      if (!st[i]) {
        if (st[i - 1] || st[i + 1] || st[i - nx] || st[i + nx] || st[i - L] || st[i + L]) { if (ns < surf.length) surf[ns++] = i; }
        else if (st[i - 1 - nx] || st[i + 1 - nx] || st[i - 1 + nx] || st[i + 1 + nx] || st[i - L - 1] || st[i - L + 1] || st[i + L - 1] || st[i + L + 1] || st[i - L - nx] || st[i - L + nx] || st[i + L - nx] || st[i + L + nx]) corn.push(i);
      }
    if (y % 3 === 2) yield;
  }
  GV.corn = Int32Array.from(corn); yield;
  // もう 1 つ内がわのます（床の下など）。表面のますの値を写す（ここに明るい初期値が残ると、壁のすそが光って見える）
  const mk = new Uint8Array(N), dp = []; yield; for (let k = 0; k < ns; k++) mk[surf[k]] = 1; yield; for (let k = 0; k < corn.length; k++) mk[corn[k]] = 1; yield;
  for (let y = 1; y < ny - 1; y++) {
    for (let z = 1; z < nz - 1; z++) for (let x = 1, i = y * L + z * nx + 1; x < nx - 1; x++, i++)
      if (!st[i] && !mk[i]) { const j = mk[i + L] ? i + L : mk[i - L] ? i - L : mk[i + 1] ? i + 1 : mk[i - 1] ? i - 1 : mk[i + nx] ? i + nx : mk[i - nx] ? i - nx : -1; if (j >= 0) dp.push(i, j); }
    if (y % 3 === 2) yield;
  }
  GV.deep = Int32Array.from(dp); yield;
  GV.surf = surf.slice(0, ns); GV.st = st; yield; GV.v = new Float32Array(N); yield; GV.out = new Uint8Array(N * 4); yield;
  const O = GV.out;
  for (let y = 0; y < ny; y++) { for (let i = y * L, e = i + L; i < e; i++) { const o = i * 4; if (st[i] === 1) { O[o] = 255; O[o + 3] = 255; } else O[o] = 175; } if (y % 4 === 3) yield; }
  yield* gvUpload();
  yield* gvSolve(0, null, 1, 18);
  yield* gvUpload();
  const src = new Float32Array(na), at = new Int32Array(N); yield; for (let y = 0; y < ny; y++) { at.fill(-1, y * L, (y + 1) * L); if (y % 12 === 11) yield; } for (let k = 0; k < na; k++) { at[GV.act[k]] = k; if ((k & 131071) === 131071) yield; }
  GV.at = at; yield;
  for (const p of GV.lamps) {
    const x = Math.floor((p[0] - x0) / h), z = Math.floor((p[2] - z0) / h), y = Math.floor((p[1] - y0) / h); if (x < 4 || z < 4 || y < 4 || x >= nx - 4 || z >= nz - 4 || y >= ny - 2) continue;
    let b = -1, bd = 99; if (st[y * L + z * nx + x] !== 1 && st[(y - 1) * L + z * nx + x] !== 1) for (let dy = 1; dy >= -4; dy--) for (let dz = -3; dz <= 3; dz++) for (let dx = -3; dx <= 3; dx++) { const d = Math.abs(dx) + Math.abs(dz) + (dy > 0 ? dy * 3 : -dy * 0.9); if (d < bd) { const k = at[(y + dy) * L + (z + dz) * nx + x + dx]; if (k >= 0) { bd = d; b = k; } } }      // いちばん近い、あいているます
    if (b >= 0) src[b] += 1.6 * clamp((p[4] || 0.29) / 0.29, 0.1, 9);
  }
  yield* gvSolve(2, src, 0, 16, 1.72);
  yield* gvUpload();
  GV.at = null; GV.ready = 1;
}
// 明かりをしみこませる。ch = 書きこむ色（0 空・1 はね返り・2 灯り）、src = 光の出る所、open = 屋外のますの明るさ、om = 行きすぎの割合（1.7 くらいにすると、少ない回数で部屋のすみまで広がる）
function* gvSolve(ch, src, open, sweeps, om) {
  const { nx, nz, st, act, v, out } = GV, L = nx * nz, na = act.length, AB = 0.032;
  for (let p = 0; p < v.length; p += 262144) { const e = Math.min(v.length, p + 262144); if (open) { for (let i = p; i < e; i++) v[i] = st[i] === 1 ? open : 0; } else v.fill(0, p, e); yield; }
  for (let s = 0; s < sweeps; s++) {
    const f = s % 2 === 0;
    for (let q = 0; q < na; q++) {
      const k = f ? q : na - 1 - q, i = act[k]; let t = src ? src[k] : 0, n = 0;
      if (st[i - 1]) { t += v[i - 1]; n++; } if (st[i + 1]) { t += v[i + 1]; n++; }
      if (st[i - nx]) { t += v[i - nx]; n++; } if (st[i + nx]) { t += v[i + nx]; n++; }
      if (st[i - L]) { t += v[i - L]; n++; } if (st[i + L]) { t += v[i + L]; n++; }
      t /= n + AB * (6 - n) + 0.0006; if (om) { t = v[i] + om * (t - v[i]); if (t < 0) t = 0; } v[i] = t;
      if ((q & 16383) === 16383) yield;                             // 1 くぎり = 1 ミリ秒くらい（遊びの途中で、引っかからないように）
    }
    yield;
  }
  if (ch === 2) for (let k = 0; k < na; k++) { v[act[k]] *= 2.6; if ((k & 65535) === 65535) yield; }      // 灯りは、見た目に合わせて強める
  for (let k = 0; k < na; k++) { const i = act[k]; out[i * 4 + ch] = 255 * Math.min(1, Math.sqrt(v[i])); if ((k & 32767) === 32767) yield; }
  if (ch === 2) yield* gvSpill();
  const S = GV.surf;                                                // 壁や床の表面のますには、となりの空いているますの平均を入れておく（なめらかに読むときに、暗い筋が出ないように）
  for (let k = 0; k < S.length; k++) {
    const i = S[k]; let t = 0, n = 0;
    if (st[i - 1]) { t += v[i - 1]; n++; } if (st[i + 1]) { t += v[i + 1]; n++; } if (st[i - nx]) { t += v[i - nx]; n++; } if (st[i + nx]) { t += v[i + nx]; n++; }
    if (st[i - L]) { t += v[i - L]; n++; } if (st[i + L]) { t += v[i + L]; n++; }
    out[i * 4 + ch] = 255 * Math.min(1, Math.sqrt(t / Math.max(1, n)));
    if ((k & 32767) === 32767) yield;
  }
  const C = GV.corn, D = [-1 - nx, 1 - nx, nx - 1, nx + 1, -L - 1, 1 - L, L - 1, L + 1, -L - nx, nx - L, L - nx, L + nx];
  for (let k = 0; k < C.length; k++) {                               // すみは、いちばん暗いとなりに合わせる（明るさがもれて、すみが光って見えるのを防ぐ）
    const i = C[k]; let m = 9; for (let q = 0; q < 12; q++) { const j = i + D[q]; if (st[j] && v[j] < m) m = v[j]; }
    out[i * 4 + ch] = 255 * Math.min(1, Math.sqrt(m === 9 ? 0 : m)) * 0.94;
    if ((k & 16383) === 16383) yield;
  }
  const P = GV.deep; for (let k = 0; k < P.length; k += 2) { out[P[k] * 4 + ch] = out[P[k + 1] * 4 + ch]; if ((k & 65535) === 65534) yield; }
}
// 天井の灯りが、窓や戸口から外へこぼれる（夜、窓のまわりの壁と地面が、あたたかく光る）。屋外のますのうち、灯りのある部屋のすきまから 5m までを計算する
function* gvSpill() {
  const { nx, ny, nz, st, act, v, out, h, at } = GV, L = nx * nz, na = act.length, D = [-1, 1, -nx, nx, -L, L], N = v.length, C = [], B = [];
  const add = (j, s) => { if (!v[j]) { v[j] = 1e-6; at[j] = C.length; C.push(j); B.push(0); } B[at[j]] += s; };
  for (let k = 0; k < na; k++) {
    const i = act[k]; for (let q = 0; q < 6; q++) { const d = D[q], j = i + d; if (st[j] !== 1) continue; let s = v[i]; for (let e = 1, m = i - d; e < 5 && st[m] === 2; e++, m -= d) if (v[m] > s) s = v[m]; if (s > 0.02) add(j, s * 1.25); }      // 窓ぎわより、少し奥の明るさを使う
    if ((k & 32767) === 32767) yield;
  }
  for (const p of GV.lamps) {                                       // 屋根の無い所の灯り（入口の上など。部屋に足した見えない灯りは、数えない）
    if (p.length < 5) continue;
    const x = Math.floor((p[0] - GV.x0) / h), y = Math.floor((p[1] - GV.y0) / h) - 1, z = Math.floor((p[2] - GV.z0) / h), i = y * L + z * nx + x;
    if (x > 0 && y > 0 && z > 0 && x < nx - 1 && y < ny - 1 && z < nz - 1 && st[i] === 1) add(i, 2.4);
  }
  for (let s = 0, a = 0; s < 9; s++) {
    const e = C.length; for (; a < e; a++) { const i = C[a]; for (let q = 0; q < 6; q++) { const j = i + D[q]; if (j > L && j < N - L && st[j] === 1 && !v[j]) add(j, 0); } if ((a & 16383) === 16383) yield; }
    yield;
  }
  for (let s = 0; s < 8; s++) {
    for (let k = 0; k < C.length; k++) {
      const c = s & 1 ? C.length - 1 - k : k, i = C[c]; let t = B[c], n = 0;
      for (let q = 0; q < 6; q++) { const j = i + D[q], w = st[j]; if (w) { n++; if (w === 1) t += v[j]; } }
      v[i] = t / (n + 0.10);
      if ((k & 8191) === 8191) yield;
    }
    yield;
  }
  for (let k = 0; k < C.length; k++) { const i = C[k]; out[i * 4 + 2] = 255 * Math.min(1, Math.sqrt(v[i])); if ((k & 32767) === 32767) yield; }
  GV.spill = C.length;
}
// 日のあたる床・壁を調べて、そこからのはね返りを計算する（太陽の向きが変わるたびに 1 回）
function* gvSun(S) {
  const { nx, ny, nz, st, act } = GV, L = nx * nz, na = act.length, src = new Float32Array(na);
  const lit = i => {                                                // このますから太陽が見えるか
    let y = Math.floor(i / L), r = i - y * L, z = Math.floor(r / nx), x = r - z * nx, fx = x + 0.5, fy = y + 0.5, fz = z + 0.5;
    for (let k = 0; k < 90; k++) {
      fx += S[0]; fy += S[1]; fz += S[2]; x = fx | 0; y = fy | 0; z = fz | 0;
      if (y >= ny || fx < 0 || fz < 0 || x >= nx || z >= nz) return true;
      if (!st[y * L + z * nx + x]) return false;
    }
    return true;
  };
  for (let k = 0; k < na; k++) {
    const i = act[k]; let s = 0;
    if (S[1] > 0 && !st[i - L]) s += S[1];
    if (S[0] > 0 && !st[i - 1]) s += S[0]; else if (S[0] < 0 && !st[i + 1]) s -= S[0];
    if (S[2] > 0 && !st[i - nx]) s += S[2]; else if (S[2] < 0 && !st[i + nx]) s -= S[2];
    if (s > 0.02 && lit(i)) src[k] = s * 0.5;
    if ((k & 8191) === 8191) yield;
  }
  yield* gvSolve(1, src, 0.06, 12);
  yield* gvUpload();
}
function* gvUpload() {
  const { nx, ny, nz, out } = GV, n = nx * nz * 4;
  for (let y = 0; y < ny; y++) {
    gl.activeTexture(gl.TEXTURE6); gl.bindTexture(gl.TEXTURE_3D, RD.t.gv);
    gl.texSubImage3D(gl.TEXTURE_3D, 0, 0, 0, y, nx, nz, 1, gl.RGBA, gl.UNSIGNED_BYTE, out.subarray(y * n, (y + 1) * n));
    if (y % 4 === 3) yield;
  }
}
function gvInit() {
  // 灯りの部品が無い部屋（階段・手洗い・倉庫など）は、天井ぎわに、見えない灯りを足す（夜に、そこだけ真っ暗にならないように）
  for (const r of ROOMS) if (r.x1 - r.x0 < 60 && !GV.lamps.some(p => p[0] > r.x0 && p[0] < r.x1 && p[2] > r.z0 && p[2] < r.z1 && p[1] > r.y + 1 && p[1] < r.y + 10)) GV.lamps.push([(r.x0 + r.x1) / 2, r.y + 2.5, (r.z0 + r.z1) / 2, 1]);
  const t = RD.t.gv = gl.createTexture(); gl.activeTexture(gl.TEXTURE6); gl.bindTexture(gl.TEXTURE_3D, t);
  gl.texStorage3D(gl.TEXTURE_3D, 1, gl.RGBA8, GV.nx, GV.nz, GV.ny);
  for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_R, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_3D, k, v);
  const one = new Uint8Array(GV.nx * GV.nz * 4); for (let i = 0; i < one.length; i += 4) { one[i] = 200; one[i + 3] = 255; }      // 計算が終わるまでは「屋外」とみなす（屋内にすると、日ざしのもやが校庭まで濃くかかる）
  for (let y = 0; y < GV.ny; y++) gl.texSubImage3D(gl.TEXTURE_3D, 0, 0, 0, y, GV.nx, GV.nz, 1, gl.RGBA, gl.UNSIGNED_BYTE, one);
  GV.job = gvStatic(); GV.sunKey = '';
}
// 毎コマ呼ぶ。budget = このコマで使ってよい時間[ms]
function gvRun(budget) {
  if (!GV.job) {
    if (!GV.ready || !ENVC.sun) return;
    const s = ENVC.sun, key = Math.round(s[0] * 14) + ',' + Math.round(s[1] * 14) + ',' + Math.round(s[2] * 14);   // 太陽が 4 度ほど動いたら、計算しなおす
    if (key === GV.sunKey) return;
    GV.sunKey = key; GV.job = gvSun(s.slice());
  }
  const t = performance.now();
  do { if (GV.job.next().done) { GV.job = null; break; } } while (performance.now() - t < budget);
}
// その場所の明るさ [空, はね返り, 灯り, 屋外か]（0..1）。遊びの側（見つかりやすさ・露出）で使う
function gvAt(x, y, z) {
  const i = Math.floor((x - GV.x0) / GV.h), j = Math.floor((y - GV.y0) / GV.h), k = Math.floor((z - GV.z0) / GV.h);
  if (!GV.out || i < 0 || j < 0 || k < 0 || i >= GV.nx || j >= GV.ny || k >= GV.nz) return hmapAt(x, z) > y ? [0.5, 0, 0.5, 0] : [1, 0, 0, 1];
  const o = (j * GV.nz * GV.nx + k * GV.nx + i) * 4, a = GV.out, f = v => v * v / 65025;
  return [f(a[o]), f(a[o + 1]), f(a[o + 2]), a[o + 3] / 255];
}

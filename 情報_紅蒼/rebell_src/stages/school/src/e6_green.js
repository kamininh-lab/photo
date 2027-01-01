'use strict';
// ============================================================
//  e6_green.js : 木・植えこみ・山・桜島・町・車・カーテン（「奪われた光」版で作り直し）
//  もとの版は、葉も家も四角い箱だった。ここでは、葉の絵を貼った小さな板をたくさん重ねて、こんもりした木にする。
//  色は頂点の色、陰影は「葉のかたまりの中心から外向き」の法線でつける（アニメの背景の木のように、丸い明暗が出る）
// ============================================================
// ---------- 葉の絵（4 × 4 のます。灰色の濃淡だけで描き、色は頂点の色でつける） ----------
const LC = { broad: 0, broad2: 1, sakura: 2, sparse: 3, crown: 4, crown2: 5, cedar: 6, hedge: 7, frond: 8, flower: 9, bush: 10, ivy: 11, twig: 12 };
function paintLeafAtlas(g, s) {
  const R = mkRnd(5521), C = s / 4, H = C / 2;
  const lum = v => { const k = Math.round(clamp(v, 0, 1) * 255); return 'rgb(' + k + ',' + k + ',' + k + ')'; };
  const cell = (i, fn) => { g.save(); g.beginPath(); g.rect((i % 4) * C + 3, (i >> 2) * C + 3, C - 6, C - 6); g.clip(); g.translate((i % 4) * C + H, (i >> 2) * C + H); fn(); g.restore(); };
  const leaf = (x, y, len, w, a, v) => {                       // 先のとがった葉。まんなかに、うすい筋
    g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = lum(v); g.beginPath(); g.moveTo(-len / 2, 0); g.quadraticCurveTo(-len * 0.08, -w, len / 2, 0); g.quadraticCurveTo(-len * 0.08, w, -len / 2, 0); g.fill();
    g.strokeStyle = lum(v * 0.86); g.lineWidth = 1.2; g.beginPath(); g.moveTo(-len * 0.4, 0); g.lineTo(len * 0.38, 0); g.stroke(); g.restore();
  };
  // 葉のかたまり：奥の暗い葉 → 手前の明るい葉。外へ向かって伸びるように並べる
  const clump = (rad, n, len, wd, gap) => {
    for (let k = 0; k < 3; k++) for (let i = 0; i < n[k]; i++) {
      const a = R() * 6.283, r = Math.sqrt(R()) * rad * (1 - k * 0.10); if (gap && R() < gap && r > rad * 0.35) continue;
      const v = [0.60, 0.76, 0.90][k] + (R() - 0.3) * 0.13, l = len * (0.75 + R() * 0.5);
      leaf(Math.cos(a) * r, Math.sin(a) * r * 0.94, l, l * wd, a + (R() - 0.5) * 1.6, v);
    }
  };
  cell(LC.broad, () => clump(H * 0.82, [90, 90, 60], 34, 0.34)); cell(LC.broad2, () => clump(H * 0.80, [70, 80, 60], 27, 0.42, 0.10));
  cell(LC.sparse, () => clump(H * 0.80, [26, 34, 26], 30, 0.32, 0.25));
  cell(LC.bush, () => clump(H * 0.84, [130, 130, 90], 21, 0.44));
  cell(LC.hedge, () => {                                       // 生け垣：すきまなく小さな葉。ふちだけ、ぎざぎざ
    g.fillStyle = lum(0.52); g.fillRect(-H * 0.84, -H * 0.84, H * 1.68, H * 1.68);
    for (let i = 0; i < 620; i++) leaf((R() - 0.5) * C * 0.92, (R() - 0.5) * C * 0.92, 13 + R() * 9, 5, R() * 6.283, 0.56 + 0.40 * (i / 620) + (R() - 0.5) * 0.14);
  });
  cell(LC.sakura, () => {                                      // 桜：5 枚の花びらの花を、かたまりに
    const fl = (x, y, r, v) => { const a0 = R() * 6.283; for (let k = 0; k < 5; k++) { const a = a0 + k * 1.2566; g.fillStyle = lum(v - (k & 1) * 0.03); g.beginPath(); g.ellipse(x + Math.cos(a) * r * 0.55, y + Math.sin(a) * r * 0.55, r * 0.52, r * 0.40, a, 0, 7); g.fill(); } g.fillStyle = lum(v * 0.74); g.beginPath(); g.arc(x, y, r * 0.17, 0, 7); g.fill(); };
    for (let k = 0; k < 3; k++) for (let i = 0; i < [70, 70, 46][k]; i++) { const a = R() * 6.283, r = Math.sqrt(R()) * H * (0.84 - k * 0.09); if (r > H * 0.5 && R() < 0.12) continue; fl(Math.cos(a) * r, Math.sin(a) * r, 10 + R() * 5, [0.78, 0.89, 0.97][k] + (R() - 0.5) * 0.06); }
  });
  const crown = (bl, ph) => {                                  // 遠くの木の樹冠をまるごと。上が明るく、下は暗い
    const pts = []; for (let i = 0; i < bl; i++) { const a = i / bl * 6.283 + ph, r = H * (0.30 + 0.20 * R()); pts.push([Math.cos(a) * r, Math.sin(a) * r * 0.80 - H * 0.04, H * (0.30 + 0.14 * R())]); } pts.push([0, -H * 0.05, H * 0.5]);
    for (const [x, y, r] of pts) { g.fillStyle = lum(0.54); g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
    for (let k = 0; k < 520; k++) { const p = pts[Math.floor(R() * pts.length)], a = R() * 6.283, r = p[2] * (0.35 + 0.72 * Math.sqrt(R())), x = p[0] + Math.cos(a) * r, y = p[1] + Math.sin(a) * r; leaf(x, y, 15 + R() * 9, 6, a + (R() - 0.5), clamp(0.74 - 0.24 * Math.sin(a) * (r / p[2]) - y / H * 0.13 + (R() - 0.5) * 0.12, 0.46, 1)); }
  };
  cell(LC.crown, () => crown(7, 0.4)); cell(LC.crown2, () => crown(6, 1.3));
  cell(LC.cedar, () => {                                       // ヒマラヤスギの枝：左が幹、右が枝先。小枝が両側に張って、少したれる
    const tuft = (x, y, l, a, v) => { for (let i = 0; i < 7; i++) { g.strokeStyle = lum(v + (R() - 0.5) * 0.16); g.lineWidth = 2; const b = a + (R() - 0.5) * 1.7; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(b) * l, y + Math.sin(b) * l); g.stroke(); } };
    for (let k = 0; k < 2; k++) for (let i = 0; i < 38; i++) {
      const t = i / 37, sd = i & 1 ? 1 : -1, bx = -H * 0.94 + t * C * 0.90, L = H * 0.86 * Math.sin(Math.min(1, t * 1.25 + 0.16) * 2.7) * (1 - k * 0.22), a = sd * (1.05 - t * 0.55);
      for (let j = 0; j < 9; j++) { const q = (j + 0.4) / 9; tuft(bx + Math.cos(a) * L * q, Math.sin(a) * L * q + (k ? -3 : 3), 9 + R() * 5, a + (R() - 0.5) * 0.5, [0.62, 0.84][k] + q * 0.10); }
    }
    for (let i = 0; i < 26; i++) tuft(-H * 0.94 + i / 25 * C * 0.92, 0, 12, 0, 0.88);
  });
  cell(LC.frond, () => {                                       // ソテツの葉：下が根もと、上が先
    g.strokeStyle = lum(0.66); g.lineWidth = 5; g.beginPath(); g.moveTo(0, H * 0.96); g.lineTo(0, -H * 0.94); g.stroke();
    for (let i = 0; i < 58; i++) { const t = i / 57, y = H * 0.90 - t * C * 0.90, L = H * 0.80 * Math.pow(Math.sin(Math.min(1, t * 1.02 + 0.13) * 2.92), 0.55); for (const sd of [-1, 1]) { g.strokeStyle = lum(0.70 + 0.26 * ((i * 7) % 5) / 5); g.lineWidth = 2.9; g.beginPath(); g.moveTo(0, y); g.quadraticCurveTo(sd * L * 0.5, y - L * 0.40, sd * L, y - L * 0.50); g.stroke(); } }
  });
  cell(LC.flower, () => { for (let i = 0; i < 26; i++) { const x = (R() - 0.5) * C * 0.80, y = (R() - 0.5) * C * 0.74, r = 13 + R() * 6; for (let k = 0; k < 6; k++) { const a = k * 1.0472 + i; g.fillStyle = lum(0.94 - (k % 3) * 0.05); g.beginPath(); g.ellipse(x + Math.cos(a) * r * 0.55, y + Math.sin(a) * r * 0.55, r * 0.5, r * 0.36, a, 0, 7); g.fill(); } g.fillStyle = lum(0.62); g.beginPath(); g.arc(x, y, r * 0.24, 0, 7); g.fill(); } });
  cell(LC.ivy, () => {                                         // つた：上からたれる
    for (let v = 0; v < 9; v++) { let x = (v - 4) * C * 0.098 + (R() - 0.5) * 8, y = -H * 0.96; const L = C * (0.45 + R() * 0.46); g.strokeStyle = lum(0.5); g.lineWidth = 2; for (let y1 = 0; y1 < L; y1 += 9) { const nx = x + (R() - 0.5) * 7; g.beginPath(); g.moveTo(x, y + y1); g.lineTo(nx, y + y1 + 9); g.stroke(); x = nx; const a = 1.57 + (R() - 0.5) * 2.4; leaf(x + Math.cos(a) * 9, y + y1 + 5, 21, 8.5, a, 0.68 + R() * 0.30); } }
  });
  cell(LC.twig, () => clump(H * 0.78, [12, 16, 14], 26, 0.30, 0.35));
  // 透明な画素にも灰色を入れておく（縮小されたときに、ふちが黒ずまないように）
  const d = g.getImageData(0, 0, s, s).data, px = new Uint8Array(d.length);
  for (let i = 0; i < d.length; i += 4) { const z = d[i + 3] === 0; px[i] = z ? 186 : d[i]; px[i + 1] = z ? 186 : d[i + 1]; px[i + 2] = z ? 186 : d[i + 2]; px[i + 3] = d[i + 3]; }
  defMat.px = px;
}
function defineGreenMaterials() {
  const none = () => {};
  defMat('pave', 6, 'opaque', 4, none, { m: [0.05, 0.22, 0.9] });                          // 屋外の舗装（コンクリートの平板）
  defMat('kawara', 2.2, 'opaque', 4, none, { m: [0.20, 0.45, 1.5], noShadow: 1 });         // 町の屋根
  defMat('bark', 1.1, 'opaque', 4, none, { m: [0.02, 0.08, 2.2] });
  defMat('cloth', 0.7, 'opaque', 4, none, { m: [0.03, 0.1, 0], cloth: 1 });                // カーテン
  defMat('stone', 2.4, 'opaque', 4, none, { m: [0.04, 0.18, 1.6] });
  defMat('town', 4, 'opaque', 4, white, { m: [0.04, 0.16, 0], noShadow: 1 });              // 町の壁（影の絵には入れない）
  defMat('leafc', 1, 'opaque', 1024, paintLeafAtlas, { m: [0.05, 0.22, 0], leafy: 1, cut: 1, soft: -0.4 });
  MAT.leafc.px = defMat.px;
  MAT.leafch = Object.assign({}, MAT.leafc, { name: 'leafch', batch: new Batch(), noShadow: 1 });   // 山の木（影の絵には入れない）
}

// ---------- 板 1 枚（葉） ----------
// c = 中心、U・V = 横と縦の半分の長さのベクトル、cl = 絵のます、K = 色、w = ゆれやすさ [下, 上]、nf(x, y, z) = 法線、dk = 下の辺の暗さ
function leafCard(M, c, U, V, cl, K, w, nf, dk, flip) {
  const B = MAT[M].batch, e = 0.0032, u0 = (cl % 4) / 4 + e, u1 = u0 + 0.25 - e * 2, v0 = (cl >> 2) / 4 + e, v1 = v0 + 0.25 - e * 2, uA = flip ? u1 : u0, uB = flip ? u0 : u1, k2 = dk === undefined ? 1 : dk;
  const P = (su, sv, u, v) => {
    const x = c[0] + U[0] * su + V[0] * sv, y = c[1] + U[1] * su + V[1] * sv, z = c[2] + U[2] * su + V[2] * sv, n = nf(x, y, z), k = sv < 0 ? k2 : 1;
    return B.vert(x, y, z, n[0], n[1], n[2], u, v, [Math.min(255, K[0] * k), Math.min(255, K[1] * k), Math.min(255, K[2] * k)], sv < 0 ? w[0] : w[1]);
  };
  B.tri4(P(-1, -1, uA, v1), P(1, -1, uB, v1), P(1, 1, uB, v0), P(-1, 1, uA, v0));
}
const v3n = (x, y, z) => { const l = Math.hypot(x, y, z) || 1; return [x / l, y / l, z / l]; };
const v3x = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const kcol = (c, k) => [c[0] * k, c[1] * k, c[2] * k];
// 葉のかたまり（球）。C = 球の中心、r = 半径、n = 板の数、sz = 板の大きさ、cells = 使う絵、T = 木全体の { c: 中心, r: 半径 }（陰影の向きに使う）
function leafBall(M, C, r, n, sz, cells, cols, T, R, o) {
  o = o || {};
  const sy = o.sy || 0.84, ph = R() * 6.283, w = o.w === undefined ? 150 : o.w;
  const nf = (x, y, z) => { const a = v3n(x - C[0], (y - C[1]) / sy, z - C[2]), b = v3n(x - T.c[0], (y - T.c[1]) * 1.1, z - T.c[2]); return v3n(a[0] * 0.55 + b[0] * 0.45, a[1] * 0.55 + b[1] * 0.45 + 0.22, a[2] * 0.55 + b[2] * 0.45); };
  for (let i = 0; i < n; i++) {
    const t = (i + 0.5) / n, y = 1 - 2 * t * (o.cut || 0.90), q = Math.sqrt(Math.max(0, 1 - y * y)), a = i * 2.39996 + ph, d = [Math.cos(a) * q, y, Math.sin(a) * q], rr2 = r * (0.62 + 0.40 * R()), s = sz * (0.80 + 0.45 * R()) * 0.5;
    const c = [C[0] + d[0] * rr2, C[1] + d[1] * rr2 * sy, C[2] + d[2] * rr2];
    const N = v3n(d[0] + (R() - 0.5) * 0.9, d[1] + (R() - 0.5) * 0.9 + 0.15, d[2] + (R() - 0.5) * 0.9), u = v3n(...v3x(Math.abs(N[1]) > 0.95 ? [1, 0, 0] : [0, 1, 0], N)), v = v3x(N, u), g = (R() - 0.5) * 1.5, cg = Math.cos(g), sg = Math.sin(g);
    const U = [(u[0] * cg + v[0] * sg) * s, (u[1] * cg + v[1] * sg) * s, (u[2] * cg + v[2] * sg) * s], V = [(v[0] * cg - u[0] * sg) * s, (v[1] * cg - u[1] * sg) * s, (v[2] * cg - u[2] * sg) * s];
    if (V[1] < 0) { V[0] = -V[0]; V[1] = -V[1]; V[2] = -V[2]; }
    const hk = clamp((c[1] - (T.c[1] - T.r)) / (T.r * 2), 0, 1), k = (0.66 + 0.42 * hk) * (0.93 + 0.14 * R()) * (o.k || 1);
    leafCard(M, c, U, V, cells[Math.floor(R() * cells.length)], kcol(cols[Math.floor(R() * cols.length)], k), [w * 0.7, w], nf, 0.80, R() < 0.5);
  }
}
// ---------- 先の細い筒（幹・枝・電柱・電線） ----------
function tube(mat, P, rad, N, o) {
  o = o || {};
  const M = MAT[mat], B = M.batch, c = col(o.c), s = 1 / M.scale, id = []; let L = 0, u0 = null;
  for (let i = 0; i < P.length; i++) {
    const p = P[i], a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)], t = v3n(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
    const h = u0 || (Math.abs(t[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0]), dt = h[0] * t[0] + h[1] * t[1] + h[2] * t[2], u = v3n(h[0] - t[0] * dt, h[1] - t[1] * dt, h[2] - t[2] * dt), v = v3x(t, u); u0 = u;
    if (i) L += Math.hypot(p[0] - P[i - 1][0], p[1] - P[i - 1][1], p[2] - P[i - 1][2]);
    const ring = [], q = Math.max(1, Math.round(6.283 * rad[0] * s)), r = rad[Math.min(i, rad.length - 1)];
    for (let k = 0; k <= N; k++) { const g = k / N * 6.2832, cg = Math.cos(g), sg = Math.sin(g), n = [u[0] * cg + v[0] * sg, u[1] * cg + v[1] * sg, u[2] * cg + v[2] * sg]; ring.push(B.vert(p[0] + n[0] * r, p[1] + n[1] * r, p[2] + n[2] * r, n[0], n[1], n[2], k / N * q, -L * s, c, o.e === undefined ? 255 : o.e)); }
    id.push(ring);
  }
  for (let i = 0; i < id.length - 1; i++) for (let k = 0; k < N; k++) B.tri4(id[i][k], id[i][k + 1], id[i + 1][k + 1], id[i + 1][k]);
}

// ---------- 木 ----------
const GREENS = ['#5d9646', '#6aa651', '#4f8a3f', '#7db35c', '#467a3a'], PINKS = ['#f6c1d0', '#f9d3dd', '#f2aec2', '#fbe3ea'];
const GREEN_C = [[104, 168, 76], [122, 184, 86], [92, 154, 70], [138, 192, 92], [84, 146, 72]], PINK_C = [[255, 214, 226], [255, 226, 235], [250, 200, 216], [255, 236, 242]];
const TREES = [];            // 木の位置（世界座標）。根元に草花を置くのに使う
let treeN = 0;
// s = 大きさ（1 で、高さ約 5.8m・樹冠の半径 約 2.3m）
function tree(x, z, s, y0, kind) {
  const q = xfP(x, z), y = (y0 || 0) + (XF ? XF.oy : 0), R = mkRnd(91007 + 7919 * treeN++), sk = kind === 'sakura', X = q[0], Z = q[1], h = 2.4 * s;
  TREES.push([X, Z, s, y]);
  solidRaw(X - 0.2 * s, y, Z - 0.2 * s, X + 0.2 * s, y + h + 0.7 * s, Z + 0.2 * s); hrec(X - 0.22 * s, Z - 0.22 * s, X + 0.22 * s, Z + 0.22 * s, y + h);
  const cells = sk ? [LC.sakura] : [LC.broad, LC.broad, LC.broad2], tint = 0.94 + 0.12 * R(), hue = R(), cols = (sk ? PINK_C : GREEN_C).map(c => sk ? c : [c[0] * (0.90 + 0.22 * hue) * tint, c[1] * tint, c[2] * (1.04 - 0.14 * hue) * tint]), bc = sk ? '#8a7068' : '#a98d70';
  const cy = y + h + 1.55 * s, bx = (R() - 0.5) * 0.3 * s, bz = (R() - 0.5) * 0.3 * s, T = { c: [X + bx, cy, Z + bz], r: 2.3 * s };
  tube('bark', [[X, y - 0.05, Z], [X + bx * 0.2, y + 0.35 * s, Z + bz * 0.2], [X + bx * 0.6, y + h * 0.7, Z + bz * 0.6], [X + bx, y + h + 1.1 * s, Z + bz]], [0.30 * s, 0.205 * s, 0.17 * s, 0.09 * s], 8, { c: bc });
  leafBall('leafc', T.c, 0.95 * s, 14, 1.5 * s, cells, cols, T, R, { k: 0.60 });                      // 内側の暗い葉
  leafBall('leafc', [X + bx, cy + 0.75 * s, Z + bz], 1.25 * s, 26, 1.12 * s, cells, cols, T, R, { k: 1.06 });
  const n = 6 + Math.floor(R() * 2), a0 = R() * 6.283;
  for (let i = 0; i < n; i++) {
    const a = a0 + i / n * 6.283 + (R() - 0.5) * 0.35, d = (1.18 + 0.35 * R()) * s, yy = cy + (R() * 0.9 - 0.62) * s, r = (0.82 + 0.28 * R()) * s, c = [X + bx + Math.cos(a) * d, yy, Z + bz + Math.sin(a) * d];
    leafBall('leafc', c, r, 17, 1.05 * s, cells, cols, T, R, { k: 0.97 + 0.08 * R() });
    if (i % 2 === 0) tube('bark', [[X + bx * 0.6, y + h * (0.72 + 0.1 * (i % 3)), Z + bz * 0.6], [X + bx + Math.cos(a) * d * 0.45, yy - 0.55 * s, Z + bz + Math.sin(a) * d * 0.45], [c[0], c[1], c[2]]], [0.085 * s, 0.06 * s, 0.03 * s], 5, { c: bc });
  }
}
// 若い木（細い幹と、まばらな葉。向こうが見える）
function sapling(x, z, h) {
  const q = xfP(x, z), y = XF ? XF.oy : 0, R = mkRnd(40103 + 7919 * treeN++), X = q[0], Z = q[1], T = { c: [X, y + h - 0.3, Z], r: 1.2 };
  solidRaw(X - 0.07, y, Z - 0.07, X + 0.07, y + h, Z + 0.07); hrec(X - 0.1, Z - 0.1, X + 0.1, Z + 0.1, y + h * 0.6);
  tube('bark', [[X, y - 0.05, Z], [X + 0.03, y + h * 0.45, Z - 0.02], [X, y + h, Z]], [0.075, 0.055, 0.02], 6, { c: '#a08468' });
  for (const [dx, dz, dy, r] of [[0, 0, 0.15, 0.62], [0.52, 0.3, -0.35, 0.44], [-0.48, -0.36, -0.2, 0.46], [0.12, -0.52, -0.65, 0.38], [-0.2, 0.5, -0.75, 0.36]]) {
    leafBall('leafc', [X + dx, y + h - 0.25 + dy, Z + dz], r, 15, 0.52, [LC.sparse, LC.sparse, LC.broad2], GREEN_C, T, R, { w: 200 });
    if (dy < 0) tube('bark', [[X, y + h - 1.15 + dy, Z], [X + dx, y + h - 0.3 + dy, Z + dz]], [0.028, 0.012], 4, { c: '#a08468' });
  }
  // 支え木
  for (const a of [0.6, 2.7, 4.8]) tube('wood', [[X + Math.cos(a) * 0.55, y, Z + Math.sin(a) * 0.55], [X + Math.cos(a) * 0.08, y + 1.35, Z + Math.sin(a) * 0.08]], [0.03, 0.028], 5, { c: '#c9ae86' });
}
// ソテツ
function sotetsu(x, z, s) {
  const q = xfP(x, z), y = XF ? XF.oy : 0, R = mkRnd(30011 + 7919 * treeN++), X = q[0], Z = q[1], B = MAT.leafc.batch, top = y + 0.95 * s;
  solidRaw(X - 0.2 * s, y, Z - 0.2 * s, X + 0.2 * s, top, Z + 0.2 * s);
  tube('bark', [[X, y - 0.02, Z], [X, y + 0.3 * s, Z], [X, y + 0.7 * s, Z], [X, top, Z]], [0.24 * s, 0.21 * s, 0.22 * s, 0.10 * s], 9, { c: '#8d7355' });
  const e = 0.0032, u0 = (LC.frond % 4) / 4 + e, u1 = u0 + 0.25 - e * 2, v0 = (LC.frond >> 2) / 4 + e, v1 = v0 + 0.25 - e * 2;
  for (let i = 0; i < 26; i++) {                               // 葉は、外へ弧をえがいてたれる帯（4 つに折る）
    const up = i >= 15, a = i * 2.39996 + R() * 0.2, L = (up ? 0.95 : 1.32) * s * (0.9 + 0.2 * R()), e0 = up ? 1.15 : 0.62 + 0.2 * R(), hw = 0.17 * s, ca = Math.cos(a), sa = Math.sin(a), K = kcol([[74, 132, 66], [88, 150, 74], [66, 120, 62]][i % 3], 0.9 + 0.2 * R()), row = [];
    let r = 0.05 * s, yy = top - 0.02, el = e0;
    for (let k = 0; k <= 4; k++) {
      const t = k / 4, v = v1 + (v0 - v1) * t, nx = -Math.sin(el) * ca, nz = -Math.sin(el) * sa, ny = Math.cos(el);
      row.push([B.vert(X + ca * r - sa * hw, yy, Z + sa * r + ca * hw, nx - sa * 0.25, ny, nz + ca * 0.25, u0, v, kcol(K, 0.72 + 0.4 * t), t * 90), B.vert(X + ca * r + sa * hw, yy, Z + sa * r - ca * hw, nx + sa * 0.25, ny, nz - ca * 0.25, u1, v, kcol(K, 0.72 + 0.4 * t), t * 90)]);
      r += Math.cos(el) * L / 4; yy += Math.sin(el) * L / 4; el -= up ? 0.34 : 0.42;
    }
    for (let k = 0; k < 4; k++) B.tri4(row[k][0], row[k][1], row[k + 1][1], row[k + 1][0]);
  }
}
// ヒマラヤスギ：段になった枝が、横へ張って先がたれる
function cedar(x, z, h) {
  const q = xfP(x, z), y = XF ? XF.oy : 0, R = mkRnd(70001), X = q[0], Z = q[1], B = MAT.leafc.batch;
  solidRaw(X - 0.45, y, Z - 0.45, X + 0.45, y + h * 0.4, Z + 0.45); hrec(X - 0.5, Z - 0.5, X + 0.5, Z + 0.5, y + h * 0.4);
  tube('bark', [[X, y - 0.1, Z], [X, y + 0.8, Z], [X, y + h * 0.5, Z], [X, y + h * 0.98, Z]], [0.62, 0.44, 0.30, 0.04], 10, { c: '#8f765c' });
  const e = 0.0032, cu = (LC.cedar % 4) / 4 + e, cv = (LC.cedar >> 2) / 4 + e, w = 0.25 - e * 2, CC = [[62, 116, 78], [74, 130, 84], [54, 104, 74]], NT = 15;
  for (let t = 0; t < NT; t++) {
    const f = t / (NT - 1), yb = y + h * (0.13 + 0.83 * f), L = 5.2 * Math.pow(1 - f, 0.80) + 0.45, n = Math.round(11 - 5 * f), a0 = t * 1.7;
    for (let i = 0; i < n; i++) {
      const a = a0 + i / n * 6.283 + (R() - 0.5) * 0.3, l = L * (0.82 + 0.3 * R()), ca = Math.cos(a), sa = Math.sin(a), hw = l * 0.42, K = kcol(CC[Math.floor(R() * 3)], (0.80 + 0.30 * f) * (0.92 + 0.16 * R())), row = [];
      let r = 0.1, yy = yb + (R() - 0.5) * 0.3, el = 0.22 - 0.1 * R();
      for (let k = 0; k <= 3; k++) {
        const u = cu + w * k / 3, d = k === 0 ? 0.62 : 0.80 + 0.12 * k, ro = (R() - 0.5) * 0.25;
        row.push([B.vert(X + ca * r - sa * hw, yy - 0.18 * hw + ro * hw, Z + sa * r + ca * hw, ca * 0.55 - sa * 0.35, 0.75, sa * 0.55 + ca * 0.35, u, cv, kcol(K, d), 40 + 50 * k), B.vert(X + ca * r + sa * hw, yy - 0.18 * hw - ro * hw, Z + sa * r - ca * hw, ca * 0.55 + sa * 0.35, 0.75, sa * 0.55 - ca * 0.35, u, cv + w, kcol(K, d), 40 + 50 * k)]);
        r += Math.cos(el) * l / 3; yy += Math.sin(el) * l / 3; el -= 0.24;
      }
      for (let k = 0; k < 3; k++) B.tri4(row[k][0], row[k + 1][0], row[k + 1][1], row[k][1]);
    }
  }
}
// ---------- 生け垣・植えこみ ----------
// 箱の形に刈りこんだ植えこみ。中は暗い箱、表面に小さな葉の板。o.ns = 当たり判定なし、o.round = 丸い株、o.fl = 花の色
function hedge(x0, z0, x1, z1, y0, y1, o) {
  o = o || {};
  const r = xfR(x0, z0, x1, z1), oy = XF ? XF.oy : 0, R = mkRnd(20011 + 7919 * treeN++), Y0 = y0 + oy, Y1 = y1 + oy, C = o.c || [84, 146, 70]; [x0, z0, x1, z1] = r;
  if (!o.ns) { solidRaw(x0, Y0, z0, x1, Y1, z1); hrec(x0, z0, x1, z1, Y1); }
  const w = x1 - x0, d = z1 - z0, h = Y1 - Y0, i = Math.min(0.10, w * 0.2, d * 0.2), save = XF; XF = null;
  box('plain', x0 + i, Y0, z0 + i, x1 - i, Y1 - i, z1 - i, { ns: 1, c: '#3a5a2c', skip: 2, e: 200 }); XF = save;
  const sz = o.sz || 0.34, put = (x, y, z, n, k) => {
    const N = v3n(n[0] + (R() - 0.5) * 0.7, n[1] + (R() - 0.5) * 0.7, n[2] + (R() - 0.5) * 0.7), u = v3n(...v3x(Math.abs(N[1]) > 0.9 ? [0, 0, 1] : [0, 1, 0], N)), v = v3x(N, u), s = sz * (0.8 + 0.4 * R()) / 2, g = (R() - 0.5) * 1.6, cg = Math.cos(g), sg = Math.sin(g), nn = v3n(n[0] * 0.8 + (R() - 0.5) * 0.25, n[1] * 0.8 + 0.25, n[2] * 0.8 + (R() - 0.5) * 0.25);
    leafCard('leafc', [x, y, z], kcol([u[0] * cg + v[0] * sg, u[1] * cg + v[1] * sg, u[2] * cg + v[2] * sg], s), kcol([v[0] * cg - u[0] * sg, v[1] * cg - u[1] * sg, v[2] * cg - u[2] * sg], s), R() < 0.65 ? LC.hedge : LC.bush, kcol(C, k * (0.9 + 0.2 * R())), [30, 60], () => nn, 0.9, R() < 0.5);
  };
  const dens = 1 / (sz * sz * 0.42), many = a => Math.max(3, Math.round(a * dens));
  for (let k = many(w * d); k > 0; k--) put(x0 + R() * w, Y1 - 0.02 - 0.05 * R(), z0 + R() * d, [0, 1, 0], 1.10);
  for (const [sx, szz, a] of [[1, 0, d * h], [-1, 0, d * h], [0, 1, w * h], [0, -1, w * h]]) for (let k = many(a); k > 0; k--) {
    const y = Y0 + Math.pow(R(), 0.8) * h, kk = 0.66 + 0.42 * (y - Y0) / h;
    if (sx) put(sx > 0 ? x1 - 0.05 * R() : x0 + 0.05 * R(), y, z0 + R() * d, [sx, 0.1, 0], kk); else put(x0 + R() * w, y, szz > 0 ? z1 - 0.05 * R() : z0 + 0.05 * R(), [0, 0.1, szz], kk);
  }
  if (o.fl) for (let k = Math.round(w * d * 5 + 3); k > 0; k--) { const s = 0.13 + 0.08 * R(), a = R() * 3.14; leafCard('leafc', [x0 + R() * w, Y1 + 0.03 * R(), z0 + R() * d], [Math.cos(a) * s, 0.02, Math.sin(a) * s], [-Math.sin(a) * s * 0.7, 0.06, Math.cos(a) * s * 0.7], LC.flower, o.fl, [40, 60], () => [0, 1, 0]); }
}
// 鉢植え。c = 花の色（なければ葉だけ）
function pottedPlant(x, z, y, s, c) {
  const q = xfP(x, z), Y = y + (XF ? XF.oy : 0), R = mkRnd(50021 + 7919 * treeN++), X = q[0], Z = q[1], T = { c: [X, Y + 0.34 * s, Z], r: 0.3 * s };
  tube('plain', [[X, Y, Z], [X, Y + 0.20 * s, Z], [X, Y + 0.24 * s, Z]], [0.11 * s, 0.15 * s, 0.165 * s], 10, { c: '#b8653c' });
  leafBall('leafc', [X, Y + 0.36 * s, Z], 0.20 * s, 12, 0.30 * s, [LC.sparse, LC.broad2], GREEN_C, T, R, { w: 50 });
  if (c) leafBall('leafc', [X, Y + 0.46 * s, Z], 0.17 * s, 7, 0.24 * s, [LC.flower], [c], T, R, { w: 50, cut: 0.6 });
}
// 擁壁の上からたれる、つた
function ivyWall(ax, c, a0, a1, y1, h, face) {
  const R = mkRnd(66013 + 7919 * treeN++), n = Math.round((a1 - a0) / 0.8), Y = y1 + (XF ? XF.oy : 0);
  for (let i = 0; i < n; i++) {
    const a = a0 + (i + 0.5) * (a1 - a0) / n + (R() - 0.5) * 0.4, l = h * (0.45 + 0.6 * R()), q = ax === 'x' ? xfP(c + face * (0.05 + 0.05 * R()), a) : xfP(a, c + face * (0.05 + 0.05 * R())), U = ax === 'x' ? [0, 0, 0.62] : [0.62, 0, 0], nn = ax === 'x' ? [face, 0.3, 0] : [0, 0.3, face];
    leafCard('leafc', [q[0], Y - l / 2 + 0.1, q[1]], U, [0, l / 2, 0], LC.ivy, kcol([88, 148, 74], 0.85 + 0.3 * R()), [40, 0], () => nn, 0.8, R() < 0.5);
  }
}
// 遠くの木（山の木・町の木）。樹冠をまるごと描いた板を、立てて 3 枚・上に 2 枚
function farTree(x, y, z, s, K, R) {
  const nf = (a, b, c) => v3n(a - x, (b - y) * 1.1 + s * 0.35, c - z), a0 = R() * 3.14;
  for (let i = 0; i < 3; i++) { const a = a0 + i * 1.047; leafCard('leafch', [x, y + s * 0.45, z], [Math.cos(a) * s * 1.12, 0, Math.sin(a) * s * 1.12], [0, s * 1.0, 0], R() < 0.5 ? LC.crown : LC.crown2, K, [30, 70], nf, 0.66, R() < 0.5); }
  for (let i = 0; i < 2; i++) { const a = a0 + 0.5 + i * 1.5; leafCard('leafch', [x, y + s * (0.95 - 0.45 * i), z], [Math.cos(a) * s * 0.95, (R() - 0.5) * s * 0.3, Math.sin(a) * s * 0.95], [-Math.sin(a) * s * 0.95, s * 0.22, Math.cos(a) * s * 0.95], LC.crown, kcol(K, 1.06), [60, 60], nf, 1, R() < 0.5); }
}

// ---------- 山（桜島と、遠くの山なみ） ----------
// 桜島：西（学校の側）から見た形。左が北岳、まんなかが中岳、右が南岳（噴煙の上がる所）。すそ野は広く、谷すじが山はだを刻む
function buildSakurajima() {
  const S = SAKU, B = MAT.plain.batch, dx = S.x - 80, dz = S.z - 20, D = Math.hypot(dx, dz), fx = dx / D, fz = dz / D, rx = -fz, rz = fx;      // f = 学校から見た奥、r = 右
  const peak = [[-250, 0, 560, 760], [-70, 40, 500, 640], [90, -10, 505, 700], [-520, 60, 250, 700], [420, 50, 210, 760]];
  const hgt = (a, b) => {
    let h = 0; for (const [pa, pb, ph, pr] of peak) { const d = Math.hypot(a - pa, (b - pb) * 1.15) / pr; if (d < 1) { const k = ph * Math.pow(1 - d, 1.55); h = Math.max(h, k) + 0.22 * Math.min(h, k) * Math.min(1, h / 200); } }
    const an = Math.atan2(b - 20, a + 60), rg = 1 - Math.abs(2 * fb(an * 1.35 + 5, 0.3 + Math.hypot(a, b) * 0.0004, 8, 4, 417, 3) - 1), cr = Math.hypot(a - 90, (b + 10) * 1.1);
    h *= 0.90 + 0.17 * rg; if (cr < 70) h -= 34 * (1 - cr / 70);                              // 南岳の火口
    return h + 9 * (fb(a * 0.0035 + 9, b * 0.0035 + 9, 64, 64, 431, 3) - 0.5) * Math.min(1, h / 40) * 4;
  };
  S.cr = [S.x + rx * 90 - fx * 10, hgt(90, -10) - 6, S.z + rz * 90 - fz * 10];                          // 噴煙は、南岳の火口から上がる
  const NA = 76, NB = 26, A0 = -960, A1 = 960, B0b = -700, B1 = 120, id = [], H = [];
  const at = (i, j) => { const a = A0 + (A1 - A0) * i / NA, t = j / NB, b = B0b + (B1 - B0b) * Math.pow(t, 0.85); return [a, b, Math.max(-2, hgt(a, b))]; };
  for (let j = 0; j <= NB; j++) for (let i = 0; i <= NA; i++) H.push(at(i, j));
  const G = (i, j) => H[clamp(j, 0, NB) * (NA + 1) + clamp(i, 0, NA)];
  for (let j = 0; j <= NB; j++) for (let i = 0; i <= NA; i++) {
    const p = G(i, j), l = G(i - 1, j), r = G(i + 1, j), n0 = G(i, j - 1), f0 = G(i, j + 1), sa = (r[2] - l[2]) / Math.max(1, r[0] - l[0]), sb = (f0[2] - n0[2]) / Math.max(1, f0[1] - n0[1]), n = v3n(-(sa * rx + sb * fx), 1, -(sa * rz + sb * fz));
    const t = clamp(p[2] / 520, 0, 1), v = fb(p[0] * 0.006 + 20, p[1] * 0.006 + 20, 64, 64, 443, 3) - 0.5, gr = clamp(1.28 - t * 2.2 + v * 0.9, 0, 1), rock = [142 + 40 * v, 128 + 36 * v, 118 + 34 * v], wood = [86 + 30 * v, 122 + 34 * v, 82 + 20 * v], sh = 0.90 + 0.22 * clamp(0.5 + (p[2] - (l[2] + r[2]) / 2) * 0.05, 0, 1);
    id.push(B.vert(S.x + rx * p[0] + fx * p[1], p[2], S.z + rz * p[0] + fz * p[1], n[0], n[1], n[2], 0, 0, [clamp((rock[0] + (wood[0] - rock[0]) * gr) * sh, 0, 255), clamp((rock[1] + (wood[1] - rock[1]) * gr) * sh, 0, 255), clamp((rock[2] + (wood[2] - rock[2]) * gr) * sh, 0, 255)], 255));
  }
  for (let j = 0; j < NB; j++) for (let i = 0; i < NA; i++) { const a = j * (NA + 1) + i; B.tri4(id[a], id[a + 1], id[a + NA + 2], id[a + NA + 1]); }
}
// 遠くの山なみ：弧にそった帯。az = 方角（度。0 が −z、+ で東）、d = 距離、h = 高さ、v = でこぼこ
function ridge(az0, az1, d, h, v, c, seed) {
  const B = MAT.plain.batch, N = Math.round((az1 - az0) / 1.6), id = [];
  for (let i = 0; i <= N; i++) {
    const t = i / N, a = (az0 + (az1 - az0) * t) * Math.PI / 180, x = 80 + Math.sin(a) * d, z = 20 - Math.cos(a) * d, ed0 = Math.min(1, Math.min(t, 1 - t) * 6), y = (h + v * (2 * fb(t * (N / 9) + 3, 0.4, 64, 4, seed, 4) - 1)) * ed0;
    for (const [yy, dd, k] of [[-3, -d * 0.05, 0.86], [y * 0.55, -d * 0.025, 0.96], [Math.max(-3, y), 0, 1.05]]) id.push(B.vert(x + Math.sin(a) * dd, yy, z - Math.cos(a) * dd, -Math.sin(a) * 0.6, 0.75, Math.cos(a) * 0.6, 0, 0, kcol(col(c), k), 255));
  }
  for (let i = 0; i < N; i++) for (let k = 0; k < 2; k++) { const a = i * 3 + k; B.tri4(id[a], id[a + 3], id[a + 4], id[a + 1]); }
}

// ---------- 町 ----------
const WALL_C = ['#efe9dc', '#e2dccd', '#d3d7d8', '#f3efe6', '#cfc5b3', '#dfe3df', '#e8d9c4'], ROOF_C = ['#8d97a3', '#6f7a88', '#a5836c', '#7f8b86', '#94786a', '#5f6b7a'];
// 屋根の面（瓦の列が、棟にそって並ぶように貼る）。a→b が軒、d→c が棟
function roofPlane(a, b, c, d, cl) {
  const M = MAT.kawara, B = M.batch, s = 1 / M.scale, L = Math.hypot(b[0] - a[0], b[2] - a[2]), W = Math.hypot(d[0] - a[0], d[1] - a[1], d[2] - a[2]), n = v3n(...v3x([b[0] - a[0], b[1] - a[1], b[2] - a[2]], [d[0] - a[0], d[1] - a[1], d[2] - a[2]])), k = col(cl);
  B.tri4(B.vert(a[0], a[1], a[2], n[0], n[1], n[2], 0, W * s, k, 255), B.vert(b[0], b[1], b[2], n[0], n[1], n[2], L * s, W * s, k, 255), B.vert(c[0], c[1], c[2], n[0], n[1], n[2], L * s, 0, k, 255), B.vert(d[0], d[1], d[2], n[0], n[1], n[2], 0, 0, k, 255));
}
// 家。near = 近くで見える家（窓わく・ベランダ・塀など、細かい所まで作る）。fc = 学校の側を向く面（'x-' か 'z-'）
function townHouse(R, x0, z0, x1, z1, y, fl, near, wc, rc) {
  const w = x1 - x0, d = z1 - z0, h = fl * 2.8 + 0.5, alongX = w >= d, ov = 0.55, rise = (alongX ? d : w) * (0.20 + 0.08 * R()), yt = y + h, o = { ns: 1, c: wc, skip: 3, e: 255 };
  box('town', x0, y, z0, x1, yt, z1, o);
  if (near) box('town', x0 - 0.02, y, z0 - 0.02, x1 + 0.02, y + 0.35, z1 + 0.02, { ns: 1, c: '#a9a59b', skip: 3, e: 255 });      // 基礎
  if (alongX) {
    const zm = (z0 + z1) / 2, yr = yt + rise, A = [x0 - ov, yt - 0.12, z1 + ov], B2 = [x1 + ov, yt - 0.12, z1 + ov], C = [x1 + ov, yr, zm], D2 = [x0 - ov, yr, zm], E = [x1 + ov, yt - 0.12, z0 - ov], F = [x0 - ov, yt - 0.12, z0 - ov];
    roofPlane(A, B2, C, D2, rc); roofPlane(E, F, D2, C, rc);
    quad3('town', [x1, yt, z1, x1, yt, z0, x1, yr - 0.1, zm, x1, yr - 0.1, zm], { c: wc }); quad3('town', [x0, yt, z0, x0, yt, z1, x0, yr - 0.1, zm, x0, yr - 0.1, zm], { c: wc });
    if (near) { quad3('town', [...A, ...D2, ...C, ...B2], { c: '#c9c4b8' }); quad3('town', [...E, ...C, ...D2, ...F], { c: '#c9c4b8' }); box('kawara', x0 - ov, yr - 0.06, zm - 0.14, x1 + ov, yr + 0.12, zm + 0.14, { ns: 1, c: rc, skip: 2 }); }
  } else {
    const xm = (x0 + x1) / 2, yr = yt + rise, A = [x1 + ov, yt - 0.12, z1 + ov], B2 = [x1 + ov, yt - 0.12, z0 - ov], C = [xm, yr, z0 - ov], D2 = [xm, yr, z1 + ov], E = [x0 - ov, yt - 0.12, z0 - ov], F = [x0 - ov, yt - 0.12, z1 + ov];
    roofPlane(A, B2, C, D2, rc); roofPlane(E, F, D2, C, rc);
    quad3('town', [x0, yt, z1, x1, yt, z1, xm, yr - 0.1, z1, xm, yr - 0.1, z1], { c: wc }); quad3('town', [x1, yt, z0, x0, yt, z0, xm, yr - 0.1, z0, xm, yr - 0.1, z0], { c: wc });
    if (near) { quad3('town', [...A, ...D2, ...C, ...B2], { c: '#c9c4b8' }); quad3('town', [...E, ...C, ...D2, ...F], { c: '#c9c4b8' }); box('kawara', xm - 0.14, yr - 0.06, z0 - ov, xm + 0.14, yr + 0.12, z1 + ov, { ns: 1, c: rc, skip: 2 }); }
  }
  const win = (ax, c, a, f, yy, ww, hh, sg) => {                 // 窓（夕方〜夜は明かりがともる）。近い家は、わくと庇も
    const lit = { c: R() < 0.5 ? '#ffd9a0' : '#46525e' }, q = c + sg * 0.05;
    if (near) { vquad('town', ax, c + sg * 0.03, a - 0.09, a + ww + 0.09, yy - 0.09, yy + hh + 0.09, sg, null, { c: '#f7f6f1', e: 255 }); vquad('town', ax, c + sg * 0.065, a + ww / 2 - 0.03, a + ww / 2 + 0.03, yy, yy + hh, sg, null, { c: '#f7f6f1', e: 255 }); }
    vquad('winlit', ax, q, a, a + ww, yy, yy + hh, sg, null, lit);
  };
  for (let f = 0; f < fl; f++) {
    const yy = y + 0.5 + f * 2.8 + 0.75;
    for (let a = x0 + 1.0; a < x1 - 2.4; a += near ? 3.1 : 4.4) { win('z', z0, a, f, yy, 1.6, 1.15, -1); if (near) win('z', z1, a, f, f ? yy - 0.6 : yy, 1.8, f ? 1.75 : 1.15, 1); }
    for (let a = z0 + 1.0; a < z1 - 2.2; a += near ? 3.1 : 4.4) win('x', x0, a, f, yy, 1.3, 1.05, -1);
  }
  if (!near) return;
  if (fl > 1) {                                                  // 2 階の南のベランダ
    const bw = Math.min(w - 1.2, 5.4), bx = x0 + 0.6, by = y + 3.0;
    box('town', bx, by, z1, bx + bw, by + 0.14, z1 + 1.15, { ns: 1, c: '#dcd8cc', e: 255 }); box('town', bx, by + 0.14, z1 + 1.07, bx + bw, by + 1.12, z1 + 1.15, { ns: 1, c: wc, e: 255 });
    for (const q of [bx, bx + bw - 0.08]) box('town', q, by + 0.14, z1, q + 0.08, by + 1.12, z1 + 1.1, { ns: 1, c: wc, e: 255 });
  }
  box('town', x0 - 0.75, y, z0 + 0.5, x0 - 0.3, y + 0.7, z0 + 1.35, { ns: 1, c: '#e6e6e0', skip: 2, e: 255 });                       // 室外機
  if (R() < 0.55) { const ax = x0 + w * 0.75, az = (z0 + z1) / 2, yr = yt + rise; tube('town', [[ax, yr - 0.4, az], [ax, yr + 1.7, az]], [0.025], 4, { c: '#8f949a' }); for (let k = 0; k < 4; k++) box('town', ax - 0.5, yr + 1.0 + k * 0.17, az - 0.012, ax + 0.5, yr + 1.02 + k * 0.17, az + 0.012, { ns: 1, c: '#8f949a', e: 255 }); }     // アンテナ
}
// 集合住宅：各階のベランダ、屋上の立ち上がりと受水槽
function townFlat(R, x0, z0, x1, z1, y, fl, near, wc) {
  const h = fl * 3.0 + 0.3, yt = y + h, bal = kcol(col(wc), 0.94), fr = '#f4f3ee';
  box('town', x0, y, z0, x1, yt, z1, { ns: 1, c: wc, skip: 2, e: 255 });
  for (const [a, b, c, d] of [[x0, z0, x1, z0 + 0.25], [x0, z1 - 0.25, x1, z1], [x0, z0, x0 + 0.25, z1], [x1 - 0.25, z0, x1, z1]]) box('town', a, yt, b, c, yt + 0.9, d, { ns: 1, c: fr, skip: 2, e: 255 });
  box('town', x0 + 3, yt, z0 + 2.5, x0 + 6.4, yt + 2.6, z1 - 2.5, { ns: 1, c: wc, skip: 2, e: 255 }); box('town', x1 - 5, yt + 0.6, (z0 + z1) / 2 - 1.2, x1 - 2.4, yt + 2.6, (z0 + z1) / 2 + 1.2, { ns: 1, c: '#dfe6ea', skip: 2, e: 255 });
  for (let f = 0; f < fl; f++) {
    const yy = y + 0.3 + f * 3.0;
    if (f) box('town', x0 + 0.2, yy, z1, x1 - 0.2, yy + 1.12, z1 + 1.2, { ns: 1, c: bal, e: 255 });
    for (let a = x0 + 1.0; a < x1 - 2.0; a += near ? 3.3 : 5.5) {
      vquad('winlit', 'z', z0 - 0.04, a, a + 1.4, yy + 1.0, yy + 2.1, -1, null, { c: R() < 0.5 ? '#ffd9a0' : '#46525e' }); vquad('winlit', 'z', z1 + 0.04, a, a + 2.2, yy + 0.2, yy + 2.2, 1, null, { c: R() < 0.5 ? '#ffd9a0' : '#46525e' });
      if (near) box('town', a - 0.35, yy, z0 - 0.9, a - 0.27, yy + 1.1, z0, { ns: 1, c: fr, e: 255 });
    }
    if (near) box('town', x0, yy - 0.12, z0 - 0.95, x1, yy, z0, { ns: 1, c: fr, e: 255 });                         // 北の外廊下
    for (let a = z0 + 1.6; a < z1 - 2.0; a += 4) vquad('winlit', 'x', x0 - 0.04, a, a + 1.2, yy + 1.1, yy + 2.1, -1, null, { c: R() < 0.5 ? '#ffd9a0' : '#46525e' });
  }
}
function buildTown() {
  const R = mkRnd(60417), q = (a, b) => a + (b - a) * R(), pick = a => a[Math.floor(R() * a.length)], TG = [[92, 146, 78], [108, 160, 84], [80, 132, 74]];
  const PX = 52, PZ = 38;
  for (let bx = 184; bx < 690; bx += PX) for (let bz = -388; bz < 780; bz += PZ) lot(bx, bz);
  for (let bx = 14; bx < 184 - PX / 2; bx += PX) for (let bz = 148; bz < 780; bz += PZ) lot(bx, bz);
  function lot(bx, bz) {
    const dist = Math.hypot(Math.max(0, bx - 180), Math.max(0, bz - 142, -110 - bz)), near = dist < 95, mid = dist < 260;
    if (!mid && R() < 0.18) { for (let k = 0; k < 5; k++) farTree(bx + q(6, 42), q(1.5, 3), bz + q(5, 28), q(3, 4.6), pick(TG), R); return; }           // 公園・林
    if (R() < 0.10) { const fl = Math.floor(q(4, mid ? 7 : 10)); townFlat(R, bx + 6, bz + 8, bx + 40, bz + 19, 0, fl, near, pick(WALL_C)); for (let k = 0; k < 3; k++) farTree(bx + q(4, 44), 1.6, bz + q(24, 31), q(1.8, 2.8), pick(TG), R); return; }
    for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) {
      const lx = bx + 1.5 + i * 15.4, lz = bz + 1.5 + j * 16.2;
      if (R() < (mid ? 0.08 : 0.22)) { if (R() < 0.6) farTree(lx + 7, 2.0, lz + 8, q(2.4, 3.6), pick(TG), R); continue; }
      const w = q(8.4, 11.6), d = q(7.2, 9.6), ax = lx + q(0.8, 13.8 - w), az = lz + q(1.2, 13.4 - d);
      townHouse(R, ax, az, ax + w, az + d, 0, R() < 0.78 ? 2 : 1, near, pick(WALL_C), pick(ROOF_C));
      if (near) { const yh = 1.1; box('town', lx, 0, lz + 14.6, lx + 14, yh, lz + 14.75, { ns: 1, c: '#cfcabd', skip: 2, e: 255 }); box('town', lx - 0.1, 0, lz, lx + 0.05, yh, lz + 14.7, { ns: 1, c: '#cfcabd', skip: 2, e: 255 }); }   // 塀
      if (mid && R() < 0.65) farTree(lx + q(1, 3), 1.0, lz + q(11, 14), q(1.2, 2.2), pick(TG), R);
    }
  }
}
// 電柱と電線（東の道・南の道）。アニメの背景らしい、たるんだ線
function buildWires() {
  const line = pts => {
    const tops = pts.map(([x, z, y]) => {
      tube('town', [[x, y, z], [x, y + 9.6, z]], [0.17, 0.11], 8, { c: '#b9b6ae' }); for (const yy of [8.9, 8.1]) box('town', x - 0.95, y + yy, z - 0.05, x + 0.95, y + yy + 0.1, z + 0.05, { ns: 1, c: '#8f9296', e: 255 });
      tube('town', [[x + 0.42, y + 6.7, z], [x + 0.42, y + 7.7, z]], [0.23], 8, { c: '#a9adb0' }); return [x, y, z];
    });
    for (let i = 0; i < tops.length - 1; i++) for (const [dx, hy, sag] of [[-0.85, 9.0, 0.55], [0.0, 9.0, 0.5], [0.85, 9.0, 0.6], [-0.6, 8.2, 0.75], [0.6, 8.2, 0.8], [0.2, 6.4, 0.9]]) {
      const a = tops[i], b = tops[i + 1], p = []; for (let k = 0; k <= 7; k++) { const t = k / 7; p.push([a[0] + (b[0] - a[0]) * t + dx, a[1] + (b[1] - a[1]) * t + hy - sag * 4 * t * (1 - t), a[2] + (b[2] - a[2]) * t]); }
      tube('town', p, [0.016], 3, { c: '#33373c' });
    }
  };
  const ey = z => z < 21 ? 0 : z < 25 ? MID * (z - 21) / 4 : z < 38 ? MID : z < 55 ? MID + (LOW - MID) * (z - 38) / 17 : LOW;
  line([-34, -8, 16, 38, 60, 84, 108, 130].map(z => [158.4, z, ey(z)]));
  line([8, 34, 60, 88, 116, 144].map(x => [x, 141.2, LOW]));
}
// ---------- 車 ----------
// 長手が +x。a = 向き（0: +x、1: +z）、c = 色
function carModel(x, z, a, c, y) {
  const Y = y || 0, P = (u, v) => a ? [x - v, z + u] : [x + u, z + v], qd = (mat, pts, cc) => quad3(mat, pts.flatMap(([u, h, v]) => { const p = P(u, v); return [p[0], Y + h, p[1]]; }), { c: cc, e: 255 });
  const HW = 0.84, G = '#25303a', side = (mat, L, cc) => { const n = L.length; for (const s of [1, -1]) for (let i = 1; i + 1 < n; i += 2) { const p = [L[0], L[i], L[i + 1], L[Math.min(i + 2, n - 1)]].map(([u, h, w]) => [u, h, s * (w === undefined ? HW : w)]); qd(mat, s > 0 ? p : p.reverse(), cc); } };
  // 車体の横の形（反時計回り。前が +u）
  side('plain', [[-2.05, 0.32], [2.02, 0.32], [2.10, 0.62], [1.98, 0.80], [0.92, 0.94], [-1.98, 0.96], [-2.12, 0.70]], c);
  const top = [[2.02, 0.32], [2.10, 0.62], [1.98, 0.80], [0.92, 0.94]], back = [[-1.98, 0.96], [-2.12, 0.70], [-2.05, 0.32]];
  for (const L of [top, back]) for (let i = 0; i + 1 < L.length; i++) qd('plain', [[L[i][0], L[i][1], HW], [L[i][0], L[i][1], -HW], [L[i + 1][0], L[i + 1][1], -HW], [L[i + 1][0], L[i + 1][1], HW]], c);
  const W = 0.70, gl0 = [[0.96, 0.94, HW - 0.03], [0.20, 1.43, W], [-1.30, 1.45, W], [-1.96, 0.96, HW - 0.03]];
  side('plain', [gl0[0], gl0[1], gl0[2], gl0[3]], G);
  qd('plain', [[0.96, 0.945, 0.80], [0.96, 0.945, -0.80], [0.20, 1.43, -W], [0.20, 1.43, W]], G); qd('plain', [[-1.30, 1.45, W], [-1.30, 1.45, -W], [-1.96, 0.965, -0.80], [-1.96, 0.965, 0.80]], G); qd('plain', [[0.20, 1.44, W], [0.20, 1.44, -W], [-1.30, 1.46, -W], [-1.30, 1.46, W]], c);
  for (const s of [1, -1]) { const f = [[-0.42, 0.95, s * (HW - 0.02)], [-0.34, 0.95, s * (HW - 0.02)], [-0.40, 1.44, s * (W + 0.015)], [-0.48, 1.44, s * (W + 0.015)]]; qd('plain', s > 0 ? f : f.reverse(), c); }
  for (const u of [-1.28, 1.26]) for (const s of [-1, 1]) {         // 車輪
    const A = P(u, s * (HW - 0.20)), B2 = P(u, s * (HW + 0.02)); tube('plain', [A, B2].map(q => { const w = XF ? xfP(q[0], q[1]) : q; return [w[0], Y + 0.32 + (XF ? XF.oy : 0), w[1]]; }), [0.32], 12, { c: '#24262a' });      // tube() は置き場所の動かしを知らないので、ここで動かす
    const hub = [], C2 = P(u, s * (HW + 0.024)); for (let k = 0; k < 8; k++) { const g = k / 8 * 6.283; const p = P(u + Math.cos(g) * 0.21, s * (HW + 0.024)); hub.push([p[0], Y + 0.32 + Math.sin(g) * 0.21, p[1]]); }
    for (let k = 0; k < 8; k += 2) { const q3 = [[C2[0], Y + 0.32, C2[1]], hub[k], hub[k + 1], hub[(k + 2) % 8]]; quad3('metal', ((s > 0) === !a ? q3 : q3).flat(), { c: '#c3c8cc', e: 255 }); quad3('metal', q3.slice().reverse().flat(), { c: '#c3c8cc', e: 255 }); }
  }
  for (const s of [-1, 1]) { const f = (u, h0, h1, v0, v1, cc) => { const p = [[u, h0, v1], [u, h0, v0], [u, h1, v0], [u, h1, v1]]; qd('plain', u > 0 ? p : p.reverse(), cc); }; f(2.075, 0.60, 0.74, Math.min(s * 0.45, s * 0.78), Math.max(s * 0.45, s * 0.78), '#fbf6e2'); f(-2.10, 0.70, 0.86, Math.min(s * 0.52, s * 0.80), Math.max(s * 0.52, s * 0.80), '#c23a34'); }
  for (const s of [1, -1]) { const u = s > 0 ? 2.135 : -2.145, pl = (h0, h1, w, cc, du) => { const p = [[u + s * du, h0, w], [u + s * du, h0, -w], [u + s * du, h1, -w], [u + s * du, h1, w]]; qd('plain', s > 0 ? p : p.reverse(), cc); }; pl(0.36, 0.56, HW - 0.02, '#4a5058', 0); pl(0.40, 0.53, 0.20, '#f3f2ea', 0.006); if (s > 0) pl(0.60, 0.72, 0.38, '#2c3138', -0.03); }      // バンパー・ナンバープレート
  for (const s of [1, -1]) { const a0 = [[1.0, 0.30, s * (HW + 0.004)], [1.52, 0.30, s * (HW + 0.004)], [1.44, 0.62, s * (HW + 0.004)], [1.08, 0.62, s * (HW + 0.004)]]; for (const du of [0, -2.54]) { const p = a0.map(([u, h, v]) => [u + du, h, v]); qd('plain', s > 0 ? p : p.reverse(), '#2b2f35'); } }       // 車輪のまわりの影
  const b0 = P(-2.1, -HW), b1 = P(2.1, HW), xa = Math.min(b0[0], b1[0]), xb = Math.max(b0[0], b1[0]), za = Math.min(b0[1], b1[1]), zb = Math.max(b0[1], b1[1]); solid(xa, Y, za, xb, Y + 0.96, zb);
  const g0 = P(-1.96, -0.8), g1 = P(0.96, 0.8); solid(Math.min(g0[0], g1[0]), Y + 0.96, Math.min(g0[1], g1[1]), Math.max(g0[0], g1[0]), Y + 1.44, Math.max(g0[1], g1[1]));
}
const parkedCar = (x, z, c) => carModel(x, z, 0, c, 0), parkedCarZ = (x, z, c) => carModel(x, z, 1, c, 0);

// ---------- カーテン（窓の内側の、両わきに寄せた布。ゆれる） ----------
// 東西の壁（z = c）の窓 a0..a1。side = 部屋の側（−1 なら北）。K = 色
function curtain(c, a0, a1, y0, y1, side, K, R) {
  const B = MAT.cloth.batch, w = Math.min(0.62, (a1 - a0) * 0.24), n = 9, rows = 3, zc = c + side * 0.17, oy = XF ? XF.oy : 0, s = 1 / MAT.cloth.scale;
  for (const e of [0, 1]) {
    const xa = e ? a1 + 0.10 : a0 - 0.10, dir = e ? -1 : 1, ph = R() * 6.283, id = [], open = w * (0.85 + 0.5 * R());
    for (let j = 0; j <= rows; j++) for (let i = 0; i <= n; i++) {
      const t = j / rows, u = i / n, sp = open * (1 + 0.22 * t) * u, am = 0.045 + 0.02 * t, g = u * 21 + ph, x = xa + dir * sp, z = zc + Math.sin(g) * am * -side, nx = -Math.cos(g) * am * 21 / open * dir * 0.9, q = xfP(x, z), nn = v3n(nx, 0, side), sh = 0.86 + 0.14 * Math.sin(g + 0.6);
      id.push(B.vert(q[0], y1 + 0.12 - (y1 - y0 + 0.24) * t + oy, q[1], nn[0], 0, nn[2], sp * 2.4 * s, t * (y1 - y0) * s, kcol(K, sh), Math.round(255 * t * t * 0.8)));
    }
    for (let j = 0; j < rows; j++) for (let i = 0; i < n; i++) { const a = j * (n + 1) + i; B.tri4(id[a], id[a + n + 1], id[a + n + 2], id[a + 1]); }
  }
  box('metal', a0 - 0.2, y1 + 0.12, Math.min(zc - 0.02, zc + 0.02), a1 + 0.2, y1 + 0.15, zc + 0.02, { ns: 1, c: '#d9dcde', e: 0 });      // カーテンレール
}
const CURTAIN_T = { class: 1, lab: 1, art: 1, rows: 1, meet: 1, lib: 1, office: 1, head: 1, nurse: 1, music: 1, musicc: 1, pc: 1, cook: 1, tatami: 0 };
const CURTAIN_C = [[246, 236, 208], [240, 232, 214], [222, 232, 226], [238, 226, 206]];
let curtR = null;
// 1 フロアの南の窓に、部屋ごとの色でカーテンを付ける（plan() から呼ぶ）
function floorCurtains(c, sop) {
  curtR = curtR || mkRnd(73009);
  const inside = c.zs - T / 2;
  for (const it of c.S) {
    if (!CURTAIN_T[it[3]] || (it[4] || {}).noCurtain) continue;
    const K = CURTAIN_C[Math.floor(curtR() * CURTAIN_C.length)];
    for (const op of sop) if (op.k === 'w' && op.a > it[0] && op.a < it[1] && op.w > 1.4) curtain(inside, Math.max(op.a - op.w / 2, it[0] + 0.25), Math.min(op.a + op.w / 2, it[1] - 0.25), c.y + (op.sill === undefined ? 0.9 : op.sill), c.y + (op.head || 2.3), -1, K, curtR);
  }
}

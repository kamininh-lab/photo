'use strict';
// ============================================================
//  e7_dress.js : 物語で使う部屋の作りこみ（「奪われた光」版で追加。どれも私の創作で、実際の学校の備品とは関係ない）
//    第1体育館＝入学式の朝（紅白幕・パイプいす・演台・花）、多目的ホール＝身をかくす用具、剣道場＝竹刀立てと防具、
//    放送室・職員室・図書室・化学実験室・物理地学実験室・音楽室・美術室、1号館 3 階の廊下のバリケード、グラウンドの光の輪
//  すべて世界の座標でじかに置く（place() の中では使わない）
// ============================================================
// ---------- 絵（板書や掲示と同じ 1 枚の大きな絵に入る） ----------
const DR_FLAME = [['Li', 'リチウム', '赤', '#e8413c'], ['Na', 'ナトリウム', '黄', '#ffc93a'], ['K', 'カリウム', '赤紫', '#b46ad8'], ['Cu', '銅', '青緑', '#35c9a8']];
const DR_NOTE = [['ド', '赤', '#e8413c'], ['レ', '橙', '#f0862e'], ['ミ', '黄', '#f5cf38'], ['ファ', '緑', '#4db35a'], ['ソ', '青', '#3f8fe0'], ['ラ', '藍', '#3c4fb0'], ['シ', '紫', '#9458c4']];
art('dFlame', 250, 180, (g, w, h) => {
  paper(g, w, h, '#fbfaf2'); tx(g, '炎色反応', w / 2, 20, 21, '#1f3a5c', F_GO, 'center');
  DR_FLAME.forEach((f, i) => { const x = 36 + i * 60, q = g.createRadialGradient(x, 86, 2, x, 78, 34); q.addColorStop(0, '#fffdf0'); q.addColorStop(0.35, f[3]); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.beginPath(); g.moveTo(x, 42); g.bezierCurveTo(x + 22, 74, x + 20, 108, x, 110); g.bezierCurveTo(x - 20, 108, x - 22, 74, x, 42); g.fill(); g.fillStyle = '#5a6268'; g.fillRect(x - 5, 110, 10, 16); g.fillRect(x - 12, 126, 24, 4); tx(g, f[0], x, 142, 17, '#222', F_GO, 'center'); tx(g, f[1], x, 157, 9.5, '#444', F_GO, 'center'); tx(g, f[2], x, 170, 12, f[3], F_GO, 'center'); });
});
art('dTable', 330, 180, (g, w, h) => {
  paper(g, w, h, '#fdfdf8'); tx(g, '元素の周期表', w / 2, 15, 15, '#1f3a5c', F_GO, 'center');
  const S = ['H', 'He', 'Li', 'Be', 'B', 'C', 'N', 'O', 'F', 'Ne', 'Na', 'Mg', 'Al', 'Si', 'P', 'S', 'Cl', 'Ar', 'K', 'Ca', 'Sc', 'Ti', 'V', 'Cr', 'Mn', 'Fe', 'Co', 'Ni', 'Cu', 'Zn', 'Ga', 'Ge', 'As', 'Se', 'Br', 'Kr'];
  const at = i => i === 0 ? [0, 0] : i === 1 ? [17, 0] : i < 4 ? [i - 2, 1] : i < 10 ? [i + 8, 1] : i < 12 ? [i - 10, 2] : i < 18 ? [i, 2] : [i - 18, 3], C = ['#ffd9b0', '#ffe9a8', '#cfe6ff', '#d8f0cf', '#f6d2e2'], cw = 17, ch = 23;
  for (let r = 0; r < 6; r++) for (let c = 0; c < 18; c++) { if (r < 3 && c > 1 && c < 12 || r === 0 && c > 0 && c < 17) continue; g.fillStyle = C[c < 1 ? 0 : c < 2 ? 1 : c < 12 ? 2 : c < 17 ? 3 : 4]; g.fillRect(12 + c * cw, 30 + r * ch, cw - 2, ch - 2); g.strokeStyle = 'rgba(60,70,90,.45)'; g.lineWidth = 1; g.strokeRect(12 + c * cw, 30 + r * ch, cw - 2, ch - 2); }
  S.forEach((s, i) => { const p = at(i); tx(g, s, 12 + p[0] * cw + 7.5, 30 + p[1] * ch + 12, 10.5, '#223', F_GO, 'center'); tx(g, String(i + 1), 12 + p[0] * cw + 2, 30 + p[1] * ch + 4, 5, '#667', F_GO); });
});
art('dNDC', 200, 240, (g, w, h) => {
  g.fillStyle = '#2c5a4a'; g.fillRect(0, 0, w, h); g.strokeStyle = '#e8d9a8'; g.lineWidth = 3; g.strokeRect(5, 5, w - 10, h - 10); tx(g, '本の分類', w / 2, 24, 18, '#fff3cc', F_GO, 'center');
  ['総記', '哲学', '歴史', '社会科学', '自然科学', '技術', '産業', '芸術', '言語', '文学'].forEach((s, i) => { tx(g, String(i), 36, 50 + i * 18.6, 16, '#ffe08a', F_GO, 'center'); tx(g, s, 62, 50 + i * 18.6, 15, '#fff', F_GO); });
});
const drSign = (key, a, b) => art(key, 150, 60, (g, w, h) => { g.fillStyle = '#f7f2e2'; g.fillRect(0, 0, w, h); g.fillStyle = '#2c5a4a'; g.fillRect(0, 0, w, 7); g.fillRect(0, h - 7, w, 7); tx(g, a, 32, h / 2 + 1, 27, '#2c5a4a', F_GO, 'center'); tx(g, b, 62, h / 2 + 1, b.length > 4 ? 15 : 20, '#222', F_GO); });
const DR_SHELF = [['0・1', '総記・哲学'], ['2・3', '歴史・社会'], ['4', '自然科学'], ['5・6', '技術・産業'], ['7・8', '芸術・言語'], ['9', '文学']];
DR_SHELF.forEach((s, i) => drSign('dNo' + i, s[0], s[1]));
art('dNote', 280, 120, (g, w, h) => { paper(g, w, h, '#fffdf4'); tx(g, '音のいろ', w / 2, 17, 15, '#444', F_GO, 'center'); DR_NOTE.forEach((n, i) => { const x = 26 + i * 38; g.fillStyle = n[2]; g.beginPath(); g.arc(x, 56, 15, 0, 7); g.fill(); g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = 1.5; g.stroke(); tx(g, n[0], x, 90, 16, '#222', F_GO, 'center'); }); });
// 美術室の 4 枚（1 黄・2 赤・3 橙・4 青 → ミ・ド・レ・ソ ＝ チャイムのはじまり）
const drFrame = (key, no, draw) => art(key, 176, 136, (g, w, h) => {
  g.fillStyle = '#6a4826'; g.fillRect(0, 0, w, h); g.strokeStyle = '#c79a5a'; g.lineWidth = 4; g.strokeRect(4, 4, w - 8, h - 8); g.save(); g.beginPath(); g.rect(12, 12, w - 24, h - 40); g.clip(); draw(g, w, h - 28); g.restore();
  g.fillStyle = '#f7f2e2'; g.fillRect(w / 2 - 16, h - 25, 32, 19); tx(g, no, w / 2, h - 15, 15, '#333', F_GO, 'center');
});
drFrame('dPic1', '一', (g, w, h) => {                      // 黄：ひまわり畑
  const q = g.createLinearGradient(0, 0, 0, h); q.addColorStop(0, '#ffe98c'); q.addColorStop(0.45, '#ffd84a'); q.addColorStop(1, '#e8a81e'); g.fillStyle = q; g.fillRect(0, 0, w, h); const R = mkRnd(41);
  for (let r = 0; r < 6; r++) for (let i = 0; i < 9 - r; i++) { const s = 4 + r * 2.6, x = 10 + (i + R() * 0.6) * (w / (8 - r * 0.8)), y = 46 + r * 11; for (let k = 0; k < 12; k++) { const a = k * 0.5236; g.fillStyle = k % 2 ? '#fff2a0' : '#ffc61e'; g.beginPath(); g.ellipse(x + Math.cos(a) * s, y + Math.sin(a) * s, s * 0.6, s * 0.28, a, 0, 7); g.fill(); } g.fillStyle = '#7a4a1a'; g.beginPath(); g.arc(x, y, s * 0.55, 0, 7); g.fill(); }
});
drFrame('dPic2', '二', (g, w, h) => {                      // 赤：もみじの道
  const q = g.createLinearGradient(0, 0, 0, h); q.addColorStop(0, '#c8242a'); q.addColorStop(1, '#8a1420'); g.fillStyle = q; g.fillRect(0, 0, w, h); const R = mkRnd(42);
  g.fillStyle = '#4a0e14'; g.fillRect(28, 14, 8, 74); g.fillRect(132, 20, 7, 70); g.fillStyle = '#e8564a'; g.beginPath(); g.moveTo(70, h); g.lineTo(84, 58); g.lineTo(92, 58); g.lineTo(118, h); g.fill();
  for (let i = 0; i < 260; i++) { const x = R() * w, y = R() * h, s = 2 + R() * 4; g.fillStyle = ['#f04a3c', '#ff7a5a', '#d02830', '#a81824'][Math.floor(R() * 4)]; g.beginPath(); g.ellipse(x, y, s, s * 0.6, R() * 3, 0, 7); g.fill(); }
});
drFrame('dPic3', '三', (g, w, h) => {                      // 橙：夕ぐれの川
  const q = g.createLinearGradient(0, 0, 0, h); q.addColorStop(0, '#d8622a'); q.addColorStop(0.55, '#ffb05a'); q.addColorStop(0.56, '#e8843a'); q.addColorStop(1, '#a84a1e'); g.fillStyle = q; g.fillRect(0, 0, w, h);
  g.fillStyle = '#fff0c0'; g.beginPath(); g.arc(w / 2 + 14, 54, 14, 0, 7); g.fill(); g.fillStyle = '#7a3416'; g.beginPath(); g.moveTo(0, 62); g.lineTo(40, 46); g.lineTo(76, 60); g.lineTo(120, 48); g.lineTo(w, 62); g.lineTo(w, 64); g.lineTo(0, 64); g.fill();
  for (let i = 0; i < 9; i++) { g.fillStyle = 'rgba(255,238,190,' + (0.75 - i * 0.07) + ')'; g.fillRect(w / 2 + 14 - 16 + (i % 2) * 5 - i, 67 + i * 4.4, 30 + i * 2, 2); }
});
drFrame('dPic4', '四', (g, w, h) => {                      // 青：海
  const q = g.createLinearGradient(0, 0, 0, h); q.addColorStop(0, '#5ab0f0'); q.addColorStop(0.46, '#c0e6ff'); q.addColorStop(0.47, '#2468c0'); q.addColorStop(1, '#123c84'); g.fillStyle = q; g.fillRect(0, 0, w, h);
  g.fillStyle = '#2e62a0'; g.beginPath(); g.moveTo(30, 51); g.lineTo(68, 26); g.lineTo(80, 30); g.lineTo(94, 24); g.lineTo(140, 51); g.fill(); const R = mkRnd(44); for (let i = 0; i < 60; i++) { g.fillStyle = 'rgba(220,240,255,' + (0.15 + R() * 0.4).toFixed(2) + ')'; g.fillRect(R() * w, 54 + R() * 54, 6 + R() * 16, 1.3); }
});
art('dShin', 330, 96, (g, w, h) => { g.fillStyle = '#5a3a1c'; g.fillRect(0, 0, w, h); g.fillStyle = '#f6f0e0'; g.fillRect(9, 9, w - 18, h - 18); ['心', '技', '体'].forEach((s, i) => tx(g, s, 70 + i * 95, h / 2 + 2, 60, '#161616', F_BR, 'center')); });
art('dIwai', 560, 100, (g, w, h) => { g.fillStyle = '#fffdf6'; g.fillRect(0, 0, w, h); g.fillStyle = '#c8242e'; g.fillRect(0, 0, w, 9); g.fillRect(0, h - 9, w, 9); tx(g, '入　学　式', w / 2, h / 2 + 3, 58, '#1a1a1a', F_BR, 'center'); });
art('dOnair', 120, 44, (g, w, h) => { g.fillStyle = '#c81e1e'; g.fillRect(0, 0, w, h); g.strokeStyle = '#ffd0c8'; g.lineWidth = 3; g.strokeRect(4, 4, w - 8, h - 8); tx(g, 'ON AIR', w / 2, h / 2 + 1, 24, '#fff', F_GO, 'center'); });

// ---------- 形の部品 ----------
// 丸い柱・つぼ（面がなめらか）。r = [[高さ, 半径], ...] の輪郭。cap = 上のふた
function lathe(mat, x, z, y, R, N, o) {
  o = o || {}; const M = MAT[mat], B = M.batch, c = col(o.c), s = 1 / M.scale, id = [], ox = o.dx || 0, oz = o.dz || 0;
  for (let i = 0; i < R.length; i++) {
    const a = R[Math.max(0, i - 1)], b = R[Math.min(R.length - 1, i + 1)], dy = b[0] - a[0], dr = b[1] - a[1], l = Math.hypot(dy, dr) || 1, nr = dy / l, ny = -dr / l, ring = [], cc = R[i][2] ? col(R[i][2]) : c;
    for (let k = 0; k <= N; k++) { const g = k / N * 6.28318, cg = Math.cos(g), sg = Math.sin(g); ring.push(B.vert(x + ox * i + cg * R[i][1], y + R[i][0], z + oz * i + sg * R[i][1], cg * nr, ny, sg * nr, k / N * 6.28 * R[0][1] * s, R[i][0] * s, cc, o.e === undefined ? 0 : o.e)); }
    id.push(ring);
  }
  for (let i = 0; i < id.length - 1; i++) for (let k = 0; k < N; k++) B.tri4(id[i][k], id[i + 1][k], id[i + 1][k + 1], id[i][k + 1]);
  if (o.cap !== 0) {
    const L = R[R.length - 1], cc = o.cc ? col(o.cc) : L[2] ? col(L[2]) : c, v = []; if (L[1] > 0.004) { for (let k = 0; k < N; k++) { const g = k / N * 6.28318; v.push(B.vert(x + ox * (R.length - 1) + Math.cos(g) * L[1], y + L[0], z + oz * (R.length - 1) + Math.sin(g) * L[1], 0, 1, 0, Math.cos(g) * L[1] * s, Math.sin(g) * L[1] * s, cc, 0)); } for (let k = 0; k < N / 2 - 1; k++) B.tri4(v[k], v[N - 1 - k], v[N - 2 - k], v[k + 1]); }
  }
  if (o.solid) { let r = 0; for (const q of R) r = Math.max(r, q[1]); r *= 0.86; solid(x - r, y, z - r, x + r, y + R[R.length - 1][0], z + r); }
}
const cyl = (mat, x, z, y0, y1, r0, r1, N, o) => lathe(mat, x, z, y0, [[0, r0], [y1 - y0, r1]], N, o);
function orbS(mat, x, y, z, r, c, N) { const R = []; const n = N || 6; for (let i = 0; i <= n; i++) { const a = -Math.PI / 2 + Math.PI * i / n; R.push([r + Math.sin(a) * r, Math.max(0.0005, Math.cos(a) * r)]); } lathe(mat, x, z, y - r, R, n * 2, { c, cap: 0 }); }
// 波打つ布（紅白幕・緞帳）。ax = 'x' なら東西に渡る（z = c）。side = 表の向き、K = 縞の色の並び、w = 縞の幅
function drape(ax, c, a0, a1, y0, y1, side, K, w, o) {
  o = o || {}; const B = MAT.cloth.batch, s = 1 / MAT.cloth.scale, n = Math.max(2, Math.round((a1 - a0) / (o.st || 0.15))), am = o.am || 0.035, f = 6.283 / (o.pl || 0.45), rows = 2, id = [];
  const put = (a, y, off, na, u, v, cc, sw) => ax === 'x' ? B.vert(a, y, c + off, na, 0, side, u, v, cc, sw) : B.vert(c + off, y, a, side, 0, na, u, v, cc, sw);
  for (let i = 0; i < n; i++) {
    const p = a0 + (a1 - a0) * i / n, q = a0 + (a1 - a0) * (i + 1) / n, k = col(K[Math.floor((p - a0) / w + 0.001) % K.length]), g = [p, q].map(a => [a, side * am * (1 + Math.sin(a * f)), -Math.cos(a * f) * am * f * 0.75, 0.90 + 0.10 * Math.sin(a * f)]);
    for (let r = 0; r < rows; r++) { const ya = y1 - (y1 - y0) * r / rows, yb = y1 - (y1 - y0) * (r + 1) / rows, sa = Math.round(70 * r / rows), sb = Math.round(70 * (r + 1) / rows), V = (e, y, sw) => put(e[0], y, e[1], e[2], e[0] * s, y * s, k.map(t => t * e[3]), sw); B.tri4(V(g[0], ya, sa), V(g[0], yb, sb), V(g[1], yb, sb), V(g[1], ya, sa)); }
  }
}
const KOHAKU = ['#c62a34', '#fbf8f0'];
// パイプいす（face の向きにすわる）。ang を渡すと、たおれている
function pipeChair(x, z, y, face, c) {
  const b = P3(x, y, z, face), P = '#aeb4ba';
  b('plain', -0.20, 0.42, -0.20, 0.20, 0.46, 0.20, { c, skip: 2 }); b('plain', -0.235, 0.58, -0.20, -0.205, 0.80, 0.20, { c, skip: 2 });
  for (const s of [-0.205, 0.205]) { b('metal', -0.235, 0, s - 0.011, -0.213, 0.84, s + 0.011, { c: P, skip: 2 }); b('metal', 0.18, 0, s - 0.011, 0.202, 0.44, s + 0.011, { c: P, skip: 3 }); b('metal', -0.23, 0.10, s - 0.009, 0.19, 0.118, s + 0.009, { c: P, skip: 2 }); }
}
function chairDown(x, z, y, a, c) {
  const b = R3(x, y, z, a), P = '#aeb4ba'; b('plain', -0.20, 0.17, -0.20, 0.20, 0.21, 0.20, { c }); b('plain', 0.18, 0.02, -0.20, 0.40, 0.05, 0.20, { c });
  for (const s of [-0.2, 0.2]) { b('metal', -0.42, 0.0, s - 0.012, 0.44, 0.024, s + 0.012, { c: P }); b('metal', -0.02, 0.0, s - 0.012, 0.004, 0.19, s + 0.012, { c: P }); }
}
// 身をかくす用具（多目的ホール）
function vaultBox(x, z, y, rot) {
  const b = P3(x, y, z, rot); for (let i = 0; i < 6; i++) { const d = i * 0.038; b('wood', -0.62 + d, i * 0.18, -0.42 + d, 0.62 - d, (i + 1) * 0.18 - 0.012, 0.42 - d, { c: i % 2 ? '#d2a566' : '#e0b678' }); b('plain', -0.16, i * 0.18 + 0.06, 0.421 - d, 0.16, i * 0.18 + 0.11, 0.424 - d, { c: '#3a2a18' }); b('plain', -0.16, i * 0.18 + 0.06, -0.424 + d, 0.16, i * 0.18 + 0.11, -0.421 + d, { c: '#3a2a18' }); }
  b('plain', -0.42, 1.08, -0.22, 0.42, 1.20, 0.22, { c: '#f2ede0' }); b('plain', -0.40, 1.2, -0.20, 0.40, 1.225, 0.20, { c: '#fffcf2' }); b.solid(-0.62, 0, -0.42, 0.62, 1.2, 0.42);
}
function matPile(x, z, y, rot, n, l) { const b = P3(x, y, z, rot), h = 0.14, L = l || 1.2; for (let i = 0; i < n; i++) { const j = (hash2(i, Math.round(x * 7), 91) - 0.5) * 0.10; b('cloth', -L + j, i * h, -0.62 + j, L + j, (i + 1) * h - 0.014, 0.62 + j, { c: i % 3 === 1 ? '#f0ece0' : i % 3 ? '#2f62b4' : '#3f74c6' }); for (const s of [-0.7, 0.7]) b('plain', s + j - 0.07, i * h + 0.03, 0.62 + j, s + j + 0.07, i * h + 0.085, 0.635 + j, { c: '#d8d2c0' }); } b.solid(-L, 0, -0.62, L, n * h, 0.62); }
function ballCart(x, z, y, rot, kind) {
  const b = P3(x, y, z, rot), C = '#8f979e'; for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { b('metal', sx * 0.6 - 0.018, 0.1, sz * 0.4 - 0.018, sx * 0.6 + 0.018, 1.05, sz * 0.4 + 0.018, { c: C }); const q = b.p(sx * 0.6, sz * 0.4); orbS('plain', q[0], y + 0.05, q[1], 0.05, '#2a2c30', 4); }
  for (const h of [0.14, 0.42, 0.72, 1.03]) { b('metal', -0.6, h, -0.41, 0.6, h + 0.02, -0.39, { c: C }); b('metal', -0.6, h, 0.39, 0.6, h + 0.02, 0.41, { c: C }); b('metal', -0.61, h, -0.4, -0.59, h + 0.02, 0.4, { c: C }); b('metal', 0.59, h, -0.4, 0.61, h + 0.02, 0.4, { c: C }); }
  const K = kind ? ['#f4f1e6', '#f4f1e6', '#e6e0cc'] : ['#e0702e', '#d8642a', '#ea8038']; let i = 0; for (let l = 0; l < 4; l++) for (let u = 0; u < 4; u++) for (let v = 0; v < 3; v++) { if (l === 3 && (u + v) % 2) continue; const q = b.p(-0.44 + u * 0.29 + (l % 2) * 0.05, -0.25 + v * 0.25 + (l % 2) * 0.03); orbS('plain', q[0], y + 0.29 + l * 0.22, q[1], 0.122, K[i++ % 3], 4); }
  b.solid(-0.62, 0, -0.42, 0.62, 1.15, 0.42);
}
function foldTable(x, z, y, rot) {                          // 立ててたたんだ卓球台（車輪つき）
  const b = P3(x, y, z, rot); for (const s of [-1, 1]) { b('plain', -0.76, 0.18, s * 0.13 - 0.012, 0.76, 1.55, s * 0.13 + 0.012, { c: '#1f5e8c' }); b('plain', -0.76, 0.18, s * 0.145 - 0.004, -0.74, 1.55, s * 0.145 + 0.004, { c: '#f4f4f0' }); b('plain', 0.74, 0.18, s * 0.145 - 0.004, 0.76, 1.55, s * 0.145 + 0.004, { c: '#f4f4f0' }); b('plain', -0.76, 1.53, s * 0.145 - 0.004, 0.76, 1.55, s * 0.145 + 0.004, { c: '#f4f4f0' }); b('plain', -0.008, 0.18, s * 0.145 - 0.004, 0.008, 1.55, s * 0.145 + 0.004, { c: '#f4f4f0' }); }
  for (const s of [-0.6, 0.6]) { b('metal', s - 0.02, 0.08, -0.32, s + 0.02, 0.12, 0.32, { c: '#8f979e' }); b('metal', s - 0.02, 0.1, -0.02, s + 0.02, 1.2, 0.02, { c: '#8f979e' }); for (const v of [-0.3, 0.3]) { const q = b.p(s, v); orbS('plain', q[0], y + 0.05, q[1], 0.05, '#2a2c30', 4); } } b.solid(-0.77, 0, -0.22, 0.77, 1.55, 0.22);
}
function chairCart(x, z, y, rot) {                          // 折りたたみいすの台車
  const b = P3(x, y, z, rot), C = '#7d868e'; b('metal', -0.85, 0.12, -0.36, 0.85, 0.17, 0.36, { c: C }); for (const s of [-0.85, 0.85]) { b('metal', s - 0.02, 0.12, -0.36, s + 0.02, 1.25, -0.32, { c: C }); b('metal', s - 0.02, 0.12, 0.32, s + 0.02, 1.25, 0.36, { c: C }); b('metal', s - 0.02, 1.21, -0.36, s + 0.02, 1.25, 0.36, { c: C }); for (const v of [-0.3, 0.3]) { const q = b.p(s * 0.9, v); orbS('plain', q[0], y + 0.06, q[1], 0.06, '#2a2c30', 4); } }
  for (let i = 0; i < 17; i++) { const u = -0.78 + i * 0.097; b('plain', u, 0.2, -0.23, u + 0.03, 1.08, 0.23, { c: i % 2 ? '#4a6a94' : '#54749e' }); b('metal', u + 0.035, 0.19, -0.25, u + 0.06, 1.12, -0.225, { c: '#c2c8cc' }); b('metal', u + 0.035, 0.19, 0.225, u + 0.06, 1.12, 0.25, { c: '#c2c8cc' }); }
  b.solid(-0.87, 0, -0.37, 0.87, 1.25, 0.37);
}
function wallBars(x, z, y) { const b = P3(x, y, z, 2); for (const s of [-0.5, 0.5]) b('wood', -0.02, 0, s - 0.03, 0.12, 2.7, s + 0.03, { c: '#d8b07a' }); for (let i = 0; i < 13; i++) b('wood', 0.03, 0.18 + i * 0.2, -0.5, 0.075, 0.225 + i * 0.2, 0.5, { c: '#e6c492' }); solid(x - 0.12, y, z - 0.52, x, y + 2.7, z + 0.52); }
// 面・胴・小手（棚に置いた、ひとそろい）
function bogu(x, y, z, rot) {
  const b = P3(x, y, z, rot), q = b.p(0, 0), N = '#1d2740'; lathe('cloth', q[0], q[1], y, [[0, 0.15], [0.05, 0.17], [0.16, 0.165], [0.25, 0.12], [0.30, 0.03]], 10, { c: N }); b('metal', 0.10, 0.04, -0.09, 0.185, 0.22, 0.09, { c: '#a8aeb6' }); for (let i = 0; i < 6; i++) b('plain', 0.185, 0.055 + i * 0.028, -0.085, 0.19, 0.068 + i * 0.028, 0.085, { c: '#20242c' });
  b('cloth', -0.08, 0.0, 0.17, 0.14, 0.10, 0.27, { c: '#26345a' }); b('cloth', -0.08, 0.0, -0.27, 0.14, 0.10, -0.17, { c: '#26345a' });
}
function shinaiS(x, y, z, h, lean) { tube('wood', [[x, y, z], [x + (lean || 0), y + h, z]], [0.016, 0.011], 6, { c: '#e6cf98' }); tube('plain', [[x, y, z], [x + (lean || 0) * 0.27, y + h * 0.27, z]], [0.019, 0.018], 6, { c: '#f4f0e4' }); lathe('plain', x + (lean || 0) * 0.27, z, y + h * 0.27, [[0, 0.043], [0.012, 0.043]], 8, { c: '#3a2a1c' }); }
// 花（大きなつぼに、枝と花）
function bigFlowers(x, y, z, s, K) {
  lathe('kawara', x, z, y, [[0, 0.13 * s], [0.10 * s, 0.20 * s], [0.30 * s, 0.24 * s], [0.48 * s, 0.17 * s], [0.56 * s, 0.13 * s], [0.60 * s, 0.16 * s]], 12, { c: '#e9eef0', cc: '#3a4a30' });
  const R = mkRnd(Math.round(x * 31 + z * 7)); for (let i = 0; i < 9; i++) { const a = R() * 6.28, r = (0.14 + R() * 0.34) * s, h = (0.85 + R() * 0.62) * s; tube('bark', [[x, y + 0.55 * s, z], [x + Math.cos(a) * r * 0.5, y + 0.55 * s + h * 0.42, z + Math.sin(a) * r * 0.5], [x + Math.cos(a) * r, y + h, z + Math.sin(a) * r]], [0.012 * s, 0.006 * s], 4, { c: '#6a8a4a' }); leafBall('leafc', [x + Math.cos(a) * r, y + h, z + Math.sin(a) * r], 0.17 * s, 9, 0.25 * s, i % 4 === 3 ? [LC.sparse] : [LC.flower, LC.sakura], i % 4 === 3 ? GREEN_C : [K[i % K.length]], { c: [x, y + 1.0 * s, z], r: 0.6 * s }, R, { w: 20, cut: 0.8 }); }
}
function beaker(x, y, z, r, h, c) { lathe('glass', x, z, y, [[0, r], [h, r], [h + 0.006, r * 1.1]], 10, { c: '#eaf6ff', cap: 0, e: 255 }); lathe('plain', x, z, y + 0.002, [[0, r * 0.93], [h * 0.55, r * 0.93]], 10, { c }); }
function erlen(x, y, z, s, c) { lathe('plain', x, z, y + 0.002, [[0, 0.050 * s], [0.055 * s, 0.032 * s]], 10, { c }); lathe('glass', x, z, y, [[0, 0.054 * s], [0.008 * s, 0.056 * s], [0.10 * s, 0.018 * s], [0.15 * s, 0.016 * s], [0.154 * s, 0.020 * s]], 10, { c: '#eaf6ff', cap: 0, e: 255 }); }

// ---------- 部屋ごと ----------
const DR = {};                                              // 物語から使う場所（k_story.js・k_obj.js が読む）
function buildDress() {
  const RM = (b, f, n, k) => ROOMS.filter(r => r.bld === b && r.fl === f && r.name === n)[k || 0];
  setExp(0);
  dressArena(RM('第1体育館', 2, 'アリーナ')); dressHall(RM('第1体育館', 1, '多目的ホール')); dressKendo(RM('第1体育館', 1, '剣道場'));
  dressStudio(RM('本館', 2, '放送室')); dressStaff(RM('本館', 2, '職員室')); dressLibrary(RM('本館', 4, '図書室'));
  dressChem(RM('2号館', 1, '化学実験室')); dressEarth(RM('2号館', 4, '物理地学実験室')); dressMusic(RM('3号館', 3, '音楽室')); dressArt(RM('3号館', 3, '美術室'));
  dressBow();
  setExp(255); dressField(); dressLamps();
}
// 灯り：体育館のテラスとその下・渡り廊下・3号館のピロティ（夕方と夜に、屋根の下があたたかく見える。第2体育館の入口は d_school2.js）
function dressLamps() {
  const L = (x, y, z, dx, dz) => { box('plain', x - dx - 0.06, y + 0.045, z - dz - 0.06, x + dx + 0.06, y + 0.13, z + dz + 0.06, { ns: 1, c: '#d4d6d2' }); box('lamp', x - dx, y - 0.03, z - dz, x + dx, y + 0.05, z + dz, { ns: 1, skip: 1, c: '#fff1d2' }); };
  for (let k = 0; k < 8; k++) L(92.2, TERRACE + 3.42, 41.6 + k * 7, 0.1, 0.62);                    // テラスの屋根の下
  for (const z of [49.5, 57, 64.5, 72, 86.2]) L(z > 80 ? 92 : 89, TERRACE - 0.44, z, 0.1, 0.6);    // テラスの下（部室の前と、玄関の前）
  for (let k = 0; k < 6; k++) { L((WK.x0 + WK.x1) / 2, FY(2) + 2.60, 13 + k * 4.6, 0.1, 0.55); GV.lamps[GV.lamps.length - 1][4] *= 0.5; }        // 2 階の渡り廊下
  for (let i = 0; i < 4; i++) for (const z of [28.4, 33.4]) L(116.5 + i * 8, MID + FY(1) + WH - 0.14, z, 0.6, 0.1);   // ピロティ
}
function dressArena(r) {                                    // 入学式の朝：いすの列（ところどころ倒れている）、紅白幕、緞帳、演台、花
  const y = r.y, sy = y + 1.0, zc = 58, R = mkRnd(3301), C = '#3d4f78';
  for (let i = 0; i < 7; i++) for (let s = 0; s < 2; s++) for (let j = 0; j < 13; j++) {
    const x = 104.6 + i * 1.3, z = s ? 59.4 + j * 0.68 : 56.6 - j * 0.68, q = R(); if (q < 0.10) continue;
    if (q < 0.24) chairDown(x + (R() - 0.5) * 0.5, z + (R() - 0.5) * 0.2, y, R() * 6.28, C); else { pipeChair(x, z, y, 0, C); }
  }
  for (let i = 0; i < 7; i++) for (const s of [0, 1]) solid(104.36 + i * 1.3, y, s ? 59.2 : 48.2, 104.84 + i * 1.3, y + 0.8, s ? 67.8 : 56.8);      // 当たり判定は、列ごとにまとめる
  drape('z', 141.87, 38.2, 47.7, y + 0.15, y + 3.0, -1, KOHAKU, 0.48); drape('z', 141.87, 68.3, 77.8, y + 0.15, y + 3.0, -1, KOHAKU, 0.48);
  for (const [a, b] of [[96.3, 103.9], [106.1, 119.9], [122.1, 134.4], [136.4, 141.7]]) drape('x', 77.88, a, b, y + 0.15, y + 3.0, -1, KOHAKU, 0.48);
  drape('z', 96.12, 45.6, 70.4, y + 0.15, y + 3.0, 1, KOHAKU, 0.48);
  drape('z', 141.62, 48.1, 67.9, sy, y + 4.3, -1, ['#8a2130', '#7a1b2a'], 0.9, { am: 0.09, pl: 0.62, st: 0.10 });                                      // 緞帳の、ひだ
  for (const s of [-1, 1]) drape('z', 141.40, zc + s * 9.9 - (s > 0 ? 1.7 : 0), zc + s * 9.9 + (s < 0 ? 1.7 : 0), sy, y + 4.3, -1, ['#c79a3a', '#b8882c'], 0.5, { am: 0.12, pl: 0.5, st: 0.08 });
  drape('z', 141.30, 48.0, 68.0, y + 3.85, y + 4.55, -1, ['#a02a38'], 1, { am: 0.10, pl: 0.8, st: 0.10 }); box('metal', 141.2, y + 4.55, 47.9, 141.5, y + 4.62, 68.1, { ns: 1, c: '#c9a24a' });
  pic('dIwai', 141.22, y + 5.35, zc, 'x-', 1.15);
  const b = P3(139.9, sy, zc, 2);                                                                                                                      // 演台
  b('wood', -0.34, 0, -0.62, 0.30, 0.98, 0.62, { c: '#a8743c' }); b('wood', -0.40, 0.98, -0.70, 0.38, 1.04, 0.70, { c: '#c48c4c' }); b('wood', 0.301, 0.14, -0.50, 0.32, 0.86, 0.50, { c: '#c89458' }); b('plain', 0.32, 0.36, -0.16, 0.324, 0.68, 0.16, { c: '#e8c860' }); b.solid(-0.4, 0, -0.7, 0.38, 1.04, 0.7);
  cyl('metal', 139.75, zc + 0.5, sy + 1.04, sy + 1.32, 0.008, 0.008, 5, { c: '#2a2c30' }); orbS('plain', 139.75, sy + 1.34, zc + 0.5, 0.028, '#1c1e22', 4);
  bigFlowers(140.5, sy, zc - 3.4, 1.25, [[255, 206, 220], [255, 236, 214], [250, 170, 190]]); bigFlowers(140.5, sy, zc + 3.4, 1.25, [[255, 206, 220], [255, 236, 214], [250, 170, 190]]);
  for (const z of [50.2, 64.6]) { box('wood', 136.12, y, z, 136.62, y + 0.335, z + 1.6, { c: '#a87840' }); box('wood', 136.62, y, z, 137.5, y + 0.67, z + 1.6, { c: '#b0803f' }); }      // ステージへ上がる段
  DR.stage = [137.5, sy, zc]; DR.lamp1 = [139.75, sy + 1.04, zc];
}
function dressHall(r) {                                     // 身をかくしながら進む、用具の迷路
  const y = r.y;
  for (let i = 0; i < 4; i++) chairCart(112.6, 77.0 - i * 1.82, y, 1);
  for (let i = 0; i < 3; i++) foldTable(119.4, 77.0 - i * 1.66, y, 1);
  matPile(119.4, 71.0, y, 1, 7, 1.15); vaultBox(109.4, 69.2, y, 0); vaultBox(107.2, 72.4, y, 1); matPile(116.0, 73.6, y, 0, 6, 1.1); ballCart(115.9, 67.2, y, 0, 0); ballCart(122.9, 73.4, y, 1, 1); vaultBox(123.6, 68.4, y, 0); foldTable(113.0, 63.0, y, 0); foldTable(119.8, 61.6, y, 1);
  matPile(130.6, 66.2, y, 1, 8, 1.2); vaultBox(134.6, 70.6, y, 1); chairCart(126.8, 59.2, y, 0); foldTable(133.0, 57.4, y, 1); ballCart(137.4, 61.8, y, 0, 0); vaultBox(128.6, 51.2, y, 0); matPile(136.0, 49.0, y, 0, 6, 1.2); chairCart(122.0, 50.2, y, 1); foldTable(115.2, 53.0, y, 0); ballCart(109.2, 57.2, y, 1, 1); matPile(108.2, 47.4, y, 0, 7, 1.2);
  for (const z of [45.2, 52.6, 60.0, 67.4, 74.8]) wallBars(141.86, z, y);
  for (const [a, b] of [[122.0, 141.4]]) { box('plain', a, y + 0.012, 57.96, b, y + 0.016, 58.04, { ns: 1, c: '#f2efe6' }); }
}
function dressKendo(r) {                                    // 剣道場：板の壁・竹刀立て・防具棚
  const { x0, x1, z0, z1, y } = r;
  for (const [x, s] of [[x0 + 0.1, 1], [x1 - 0.1, -1]]) {
    box('wood', Math.min(x, x + s * 0.03), y, z0 + 0.12, Math.max(x, x + s * 0.03), y + 1.5, z1 - 0.12, { ns: 1, c: '#c8925a' }); box('wood', Math.min(x, x + s * 0.06), y + 1.5, z0 + 0.12, Math.max(x, x + s * 0.06), y + 1.58, z1 - 0.12, { ns: 1, c: '#9a6838' });
    for (let z = z0 + 0.9; z < z1; z += 0.9) box('wood', Math.min(x, x + s * 0.045), y, z - 0.02, Math.max(x, x + s * 0.045), y + 1.5, z + 0.02, { ns: 1, c: '#a8743e' });
  }
  box('wood', x0 + 0.13, y, z0 + 2.0, x0 + 0.50, y + 0.12, z0 + 5.6, { c: '#8a5c30' }); box('wood', x0 + 0.13, y + 0.92, z0 + 2.0, x0 + 0.20, y + 1.0, z0 + 5.6, { ns: 1, c: '#8a5c30' }); for (let i = 0; i < 11; i++) shinaiS(x0 + 0.40, y + 0.12, z0 + 2.2 + i * 0.32, 1.17, -0.19);      // 竹刀立て
  for (let k = 0; k < 3; k++) box('wood', x1 - 0.61, y + 0.30 + k * 0.55, z0 + 1.61, x1 - 0.13, y + 0.34 + k * 0.55, z0 + 6.99, { ns: 1, c: '#b98450' }); for (const z of [z0 + 1.6, z0 + 3.4, z0 + 5.2, z0 + 6.96]) box('wood', x1 - 0.62, y, z, x1 - 0.13, y + 1.75, z + 0.04, { ns: 1, c: '#9a6838' });
  for (let k = 0; k < 3; k++) for (let i = 0; i < 6; i++) bogu(x1 - 0.38, y + 0.34 + k * 0.55, z0 + 2.1 + i * 0.89, 2); solid(x1 - 0.62, y, z0 + 1.6, x1 - 0.13, y + 1.75, z0 + 7.0);
  pic('dShin', x0 + 0.12, y + 2.55, z0 + 6.4, 'x+', 0.9);
  const cx = (x0 + x1) / 2, cz = z0 + 4.4; box('wood', cx - 0.42, y, cz - 0.16, cx + 0.42, y + 0.10, cz + 0.16, { c: '#6a4424' }); for (const s of [-0.32, 0.32]) { box('wood', cx + s - 0.025, y + 0.1, cz - 0.05, cx + s + 0.025, y + 0.72, cz + 0.05, { c: '#7a5230' }); box('wood', cx + s - 0.03, y + 0.70, cz - 0.09, cx + s + 0.03, y + 0.76, cz + 0.09, { ns: 1, c: '#8a5c30' }); }
  DR.shinai = [cx, y + 0.80, cz]; DR.kendo = r;
}
function dressStudio(r) {                                   // 放送室：吸音の壁・調整卓・棚
  const { x0, x1, z0, z1, y } = r, zc = (z0 + z1) / 2;
  for (let z = z0 + 0.2; z < z1 - 0.9; z += 0.92) for (let k = 0; k < 2; k++) { box('cloth', x1 - 0.15, y + 0.9 + k * 0.95, z, x1 - 0.10, y + 1.8 + k * 0.95, z + 0.88, { ns: 1, c: (k + Math.round(z * 2)) % 2 ? '#6a7484' : '#5c6676' }); }
  const b = P3(x1 - 0.75, y, zc + 0.9, 2);
  b('wood', -0.45, 0, -1.25, 0.35, 0.74, 1.25, { c: '#5a5048' }); b('plain', -0.42, 0.74, -1.2, 0.32, 0.80, 1.2, { c: '#2c3036' }); for (let i = 0; i < 16; i++) { const z = -1.08 + i * 0.144; b('plain', -0.20, 0.80, z - 0.006, 0.10, 0.803, z + 0.006, { c: '#0e1012' }); const f = hash2(i, 3, 77) * 0.22; b('plain', -0.16 + f, 0.803, z - 0.022, -0.115 + f, 0.822, z + 0.022, { c: i % 4 ? '#d8dce0' : '#e05a4a' }); for (let k = 0; k < 3; k++) { const q = b.p(0.15 + k * 0.05, z); lathe('plain', q[0], q[1], y + 0.80, [[0, 0.013], [0.018, 0.011]], 6, { c: ['#5ac0e8', '#e8c84a', '#9ad86a'][k] }); } }
  b('plain', -0.42, 0.80, -1.1, -0.36, 1.18, 1.1, { c: '#1e2226' }); for (let i = 0; i < 12; i++) b('lamp', -0.36, 0.90, -1.0 + i * 0.17, -0.355, 0.90 + 0.05 + hash2(i, 5, 71) * 0.18, -0.93 + i * 0.17, { c: i % 5 === 4 ? '#ff8a6a' : '#8af0a0' }); b.solid(-0.45, 0, -1.25, 0.35, 0.8, 1.25);
  { const q = b.p(0.08, 0.0); cyl('metal', q[0], q[1], y + 0.80, y + 1.16, 0.007, 0.007, 5, { c: '#aab0b6' }); orbS('plain', q[0], y + 1.2, q[1], 0.042, '#30343a', 5); }
  hideLocker(x0 + 0.42, zc + 1.35, y, 0); pic('dOnair', x1 - 0.16, y + 2.72, zc + 0.9, 'x-', 0.24); shelf(x0 + 0.12, z1 - 3.0, x0 + 0.5, z1 - 0.6, y, 1.9, 'books');
  DR.studio = b.p(0.85, 0).concat([y]); DR.studioP = [x1 - 0.75, y + 0.9, zc + 0.9];
}
function dressStaff(r) {                                    // 職員室：光る画面・書類の山・かぎ箱
  const { x0, x1, z0, z1, y } = r, R = mkRnd(882);
  for (let i = 0; i < 260; i++) {                          // 机の上（高さ 0.6〜0.85m の平らな所）だけに、書類の山を置く
    const x = x0 + 0.5 + R() * (x1 - x0 - 1), z = z0 + 0.5 + R() * (z1 - z0 - 1), h = floorAt2(x, z, y), d = h - y; if (d < 0.6 || d > 0.85 || Math.abs(floorAt2(x + 0.13, z + 0.17, y) - h) > 0.01 || Math.abs(floorAt2(x - 0.13, z - 0.17, y) - h) > 0.01) continue;
    const b = R3(x, h, z, (R() - 0.5) * 0.5), n = 1 + Math.floor(R() * 4); for (let q = 0; q < n; q++) b('plain', -0.11, q * 0.022, -0.15, 0.11, (q + 1) * 0.022 - 0.003, 0.15, { c: ['#fbfaf4', '#e6eef6', '#fbf2d8', '#f6dede'][(i + q) % 4], skip: 2 });
  }
  const b = P3(x1 - 0.12, y, z0 + 5.4, 2); b('metal', 0, 1.15, -0.42, 0.10, 1.95, 0.42, { c: '#9aa4ae' }); b('plain', 0.101, 1.20, -0.38, 0.105, 1.90, 0.38, { c: '#c8d0d6' }); for (let i = 0; i < 4; i++) for (let k = 0; k < 6; k++) { b('metal', 0.106, 1.78 - i * 0.17, -0.31 + k * 0.125, 0.112, 1.80 - i * 0.17, -0.29 + k * 0.125, { c: '#b08a3a' }); if ((i * 6 + k) % 5) b('metal', 0.108, 1.69 - i * 0.17, -0.305 + k * 0.125, 0.113, 1.78 - i * 0.17, -0.295 + k * 0.125, { c: '#d8b45a' }); }
  sign('かぎ', x1 - 0.13, y + 2.1, z0 + 5.4, 'x-', 0.2); DR.keybox = [x1 - 0.3, y + 1.5, z0 + 5.4];
}
function dressLibrary(r) {                                  // 図書室：分類の札・案内
  const { x0, x1, z0, z1, y } = r, zc = (z0 + z1) / 2; DR.shelves = [];
  for (let i = 0; i < 6; i++) { const x = x0 + 1.45 + i * 2.4; box('wood', x - 0.55, y + 1.92, zc - 0.62, x + 0.55, y + 1.96, zc - 0.58, { ns: 1, c: '#a8743e' }); pic('dNo' + i, x, y + 2.14, zc - 0.57, 'z+', 0.36); DR.shelves.push([x, y + 1.2, zc - 0.55]); }
  pic('dNDC', x1 - 0.115, y + 1.75, z0 + 5.4, 'x-', 1.2);
  const L = P3(x1 - 2.3, y + 1.0, z0 + 1.35, 0); L('plain', 0.55, 0, -0.16, 0.80, 0.30, 0.16, { c: '#2f5a8a' }); for (let i = 0; i < 4; i++) L('plain', -0.9, i * 0.045, -0.14 + i * 0.01, -0.62 + i * 0.01, (i + 1) * 0.045 - 0.004, 0.16, { c: ['#a8323a', '#e0c890', '#2f6a5a', '#3a4a7a'][i] });
  DR.lamp3 = [x1 - 2.3, y + 1.0, z0 + 1.35]; DR.library = r;
}
function dressChem(r) {                                     // 化学実験室：バーナー 3 つ・周期表・薬品の棚
  const { x0, x1, z0, z1, y } = r, zc = (z0 + z1) / 2, R = mkRnd(5150), C = ['#5cc8ff', '#ff8aa0', '#9adf6a', '#ffd24a', '#c8a0f0', '#ff9a4a'], T = y + 0.8; DR.burners = [];
  pic('dFlame', x0 + 0.115, y + 1.75, z0 + 1.25, 'x+', 1.15); pic('dTable', x0 + 0.115, y + 1.75, z1 - 1.15, 'x+', 1.0);
  const bx = x0 + 3.5; for (let k = 0; k < 3; k++) { const z = zc - 1.9 + k * 1.9; const q = [bx, z]; DR.burners.push([q[0], T + 0.27, q[1]]); }
  for (const q of DR.burners) { const p = [q[0], q[2]]; if (floorAt2(p[0], p[1], y) < T - 0.02) { box('wood', p[0] - 0.42, y, p[1] - 0.34, p[0] + 0.42, T, p[1] + 0.34, { c: '#d8dde0', skip: 1 }); box('plain', p[0] - 0.46, T - 0.03, p[1] - 0.38, p[0] + 0.46, T, p[1] + 0.38, { ns: 1, c: '#2c343c' }); } lathe('metal', p[0], p[1], T, [[0, 0.065], [0.015, 0.06], [0.03, 0.018], [0.20, 0.016], [0.205, 0.021], [0.235, 0.021]], 10, { c: '#b8bec4', cc: '#30343a' }); tube('plain', [[p[0] + 0.05, T + 0.02, p[1]], [p[0] + 0.22, T + 0.012, p[1] + 0.12], [p[0] + 0.34, T + 0.012, p[1] + 0.30]], [0.012, 0.012], 5, { c: '#d86a3a' }); }
  for (let i = 0; i < 2; i++) for (let j = 0; j < 3; j++) { const X = x0 + 2.6 + i * 3 + 1.0, Z = z0 + 1.6 + j * 2.4; for (let k = 0; k < 4; k++) { const px = X + 0.3 + R() * 0.45, pz = Z + (R() - 0.5) * 0.8, f = floorAt2(px, pz, y); if (Math.abs(f - T) > 0.12) continue; if (k % 2) erlen(px, f, pz, 1.25, C[Math.floor(R() * 6)]); else beaker(px, f, pz, 0.036, 0.095, C[Math.floor(R() * 6)]); } }
  DR.chem = r; DR.flask = [x0 + 1.35, y + 1.05, zc];
}
// その点の、いま置かれている物の上の高さ（まだ GRID を作る前なので、箱を順に見る。y から 1.2m まで）
function floorAt2(x, z, y) { const a = SOL.a; let f = y; for (let i = SOL.n - 1; i >= 0; i--) { const o = i * 6; if (x > a[o] && x < a[o + 3] && z > a[o + 2] && z < a[o + 5] && a[o + 4] > f && a[o + 4] < y + 1.2 && a[o + 1] < y + 1) f = a[o + 4]; } return f; }
function dressEarth(r) {                                    // 物理地学実験室：天井からつった惑星・望遠鏡・地球儀
  const { x0, x1, z0, z1, y } = r, zc = (z0 + z1) / 2, P = [[0, 0.42, '#ffcf5a', 0], [0.95, 0.09, '#a89a8a', 0.5], [1.35, 0.14, '#e8c890', 2.1], [1.80, 0.15, '#4a8ad8', 3.7], [2.25, 0.11, '#d86a3a', 5.2], [2.95, 0.30, '#d8a878', 0.9], [3.7, 0.25, '#e8d0a0', 2.9], [4.2, 0.18, '#8ad0d8', 4.4]];
  const cx = (x0 + x1) / 2 + 0.2; for (const [d, s, c, a] of P) { const px = cx + Math.cos(a) * d, pz = clamp(zc + Math.sin(a) * d * 0.85, z0 + 0.8, z1 - 0.8), py = y + 2.55 + (d ? (hash2(Math.round(d * 10), 2, 5) - 0.5) * 0.3 : 0); orbS(d ? 'plain' : 'lamp', px, py, pz, s, c, 8); cyl('metal', px, pz, py + s, y + 3.3, 0.004, 0.004, 4, { c: '#d0d4d8' }); if (c === '#e8d0a0') for (const k of [0.36, 0.44]) lathe('plain', px, pz, py - 0.008, [[0, k], [0.016, k]], 20, { c: '#cdb486', cap: 0 }); }
  { const x = x1 - 1.2, z = z1 - 1.3; for (let i = 0; i < 3; i++) { const a = i * 2.094; tube('wood', [[x + Math.cos(a) * 0.42, y, z + Math.sin(a) * 0.42], [x, y + 1.05, z]], [0.018, 0.022], 6, { c: '#8a5c30' }); } tube('plain', [[x + 0.5, y + 0.92, z + 0.28], [x - 0.42, y + 1.50, z - 0.26]], [0.055, 0.065], 12, { c: '#f2f4f6' }); tube('plain', [[x - 0.40, y + 1.49, z - 0.25], [x - 0.60, y + 1.615, z - 0.365]], [0.078, 0.078], 12, { c: '#2a4a7a' }); solid(x - 0.3, y, z - 0.3, x + 0.3, y + 1.3, z + 0.3); }
  { const x = x0 + 1.35, z = zc; if (floorAt2(x, z, y) < y + 0.5) { box('wood', x - 0.42, y, z - 0.75, x + 0.42, y + 0.8, z + 0.75, { c: '#d8dde0', skip: 1 }); box('plain', x - 0.46, y + 0.77, z - 0.79, x + 0.46, y + 0.8, z + 0.79, { ns: 1, c: '#2c343c' }); }      // 灯をのせる、前の実験台
    DR.lamp4 = [x, Math.max(y + 0.8, floorAt2(x, z, y)), z]; }
  DR.earth = r;
}
function dressMusic(r) {                                    // 音楽室：ピアノのまわり・木琴・ティンパニ
  const { x0, x1, z0, z1, y } = r; pic('dNote', x0 + 0.115, y + 1.55, z1 - 1.75, 'x+', 0.72);
  { const b = P3(x1 - 3.2, y, z0 + 0.95, 1); for (let i = 0; i < 18; i++) b('wood', -0.22 + i * 0.006, 0.84, -1.0 + i * 0.112, 0.22 - i * 0.006, 0.865, -0.91 + i * 0.112, { c: '#8a3a22' }); for (const z of [-0.95, 0.95]) { b('metal', -0.20, 0, z - 0.02, -0.16, 0.84, z + 0.02, {}); b('metal', 0.16, 0, z - 0.02, 0.20, 0.84, z + 0.02, {}); } for (let i = 0; i < 9; i++) { const q = b.p(0, -0.9 + i * 0.225); cyl('metal', q[0], q[1], y + 0.80 - 0.46 + i * 0.03, y + 0.82, 0.026, 0.026, 6, { c: '#d8c07a' }); } b.solid(-0.24, 0, -1.02, 0.24, 0.87, 1.02); }
  for (const [x, z, s] of [[x1 - 1.4, z0 + 1.5, 0.36], [x1 - 1.2, z0 + 2.5, 0.31]]) lathe('metal', x, z, y + 0.18, [[0, s * 0.35], [0.12, s * 0.75], [0.34, s], [0.58, s], [0.60, s * 1.05], [0.63, s * 1.05]], 16, { c: '#c07840', cc: '#f2ecd8', solid: 1 });
  DR.piano = [x0 + 1.55, y, z1 - 1.3]; DR.lamp5 = [x0 + 1.55, y + 1.005, z1 - 1.3 - 0.66]; DR.music = r;
}
function dressArt(r) {                                      // 美術室：順番のある 4 枚の絵
  const { x0, x1, z0, z1, y } = r; DR.pics = [];
  for (let i = 0; i < 4; i++) { const x = x0 + 3.0 + i * 3.1, z = z0 + 0.62, b = P3(x, y, z, 1); for (const s of [-0.42, 0.42]) b('wood', -0.03, 0, s - 0.02, 0.03, 1.95, s + 0.02, { c: '#c8a070' }); b('wood', -0.36, 0, -0.02, -0.32, 1.7, 0.02, { c: '#c8a070' }); b('wood', -0.02, 0.92, -0.62, 0.10, 0.97, 0.62, { c: '#b88a58' }); b('wood', 0.0, 0.97, -0.58, 0.035, 1.86, 0.58, { c: '#5a3a1c' }); pic('dPic' + (i + 1), x, y + 1.42, z + 0.04, 'z+', 0.88); b.solid(-0.36, 0, -0.5, 0.1, 1.9, 0.5); DR.pics.push([x, y + 1.42, z]); }
  DR.art = r;
}
// 身をかくせる、細いロッカー（掃除用具入れ）。rot = 扉の向き（P3 と同じ。0 = +x）
function hideLocker(x, z, y, rot) {
  const b = P3(x, y, z, rot); b('metal', -0.26, 0, -0.29, 0.24, 1.86, 0.29, { c: '#8fa3ae', ns: 1 }); b('metal', 0.24, 0.05, -0.27, 0.262, 1.82, 0.27, { c: '#a6b8c2' }); for (let i = 0; i < 6; i++) b('plain', 0.262, 1.36 + i * 0.05, -0.15, 0.266, 1.38 + i * 0.05, 0.15, { c: '#3a464e' }); b('metal', 0.262, 0.92, 0.16, 0.285, 1.04, 0.19, { c: '#d8dde0' }); b('plain', 0.262, 1.68, -0.13, 0.267, 1.76, 0.13, { c: '#f6f2e2' }); b('plain', -0.28, 0, -0.31, 0.262, 0.05, 0.31, { c: '#4a565e' });
  b.solid(-0.26, 0, -0.29, 0.262, 1.86, 0.29); const o = b.p(1.0, 0); (DR.hides = DR.hides || []).push({ x, y, z, yaw: [Math.PI / 2, Math.PI, -Math.PI / 2, 0][rot & 3], ox: o[0], oz: o[1] });
}
function dressBow() {                                       // 弓道場：弓立てと、足ぶみのしるし
  const r = ROOMS.find(q => q.name === '弓道場'), { x0, z0, x1 } = r, y = r.y; box('wood', x1 - 0.62, y, z0 + 0.5, x1 - 0.18, y + 0.14, z0 + 2.7, { c: '#6a4424' }); box('wood', x1 - 0.30, y + 1.3, z0 + 0.5, x1 - 0.20, y + 1.38, z0 + 2.7, { ns: 1, c: '#6a4424' });
  for (let i = 0; i < 5; i++) { const z = z0 + 0.8 + i * 0.4, P = [], x = x1 - 0.42; for (let k = 0; k <= 10; k++) { const t = k / 10; P.push([x + 0.13 * Math.sin(t * 3.1416) * (t < 0.4 ? 0.9 : 1.1) - 0.02, y + 0.14 + t * 2.12, z]); } tube('wood', P, [0.013, 0.016, 0.016, 0.015, 0.014, 0.012], 6, { c: i % 2 ? '#3a2418' : '#a8743e' }); tube('plain', [[x - 0.02, y + 0.16, z], [x - 0.02, y + 2.24, z]], [0.0035, 0.0035], 3, { c: '#efe8d6' }); }
  solid(x1 - 0.62, y, z0 + 0.5, x1 - 0.18, y + 1.4, z0 + 2.7); DR.bow = [(x0 + x1) / 2, y + 1.15, z0 + 3.6]; DR.kyudo = r;
}
function dressField() {                                     // グラウンド：石灰で引いた大きな輪（決戦の場所のめやす）
  const cx = 42, cz = 58, y = LOW + 0.02; for (const [r, w] of [[20, 0.07], [6, 0.05]]) for (let i = 0; i < 96; i++) { const a = i / 96 * 6.28318, b = (i + 1) / 96 * 6.28318, p = (t, q) => [cx + Math.cos(t) * q, y, cz + Math.sin(t) * q]; quad3('line', [...p(a, r - w), ...p(b, r - w), ...p(b, r + w), ...p(a, r + w)], { c: '#f4f2ea', e: 255 }); }
  DR.field = [cx, LOW, cz];
}

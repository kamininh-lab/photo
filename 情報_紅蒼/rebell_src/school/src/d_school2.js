'use strict';
// ============================================================
//  d_school2.js : 第1・第2体育館／芸術棟／弓道場／育龍館／交龍館
// ============================================================
function defineExtraMaterials() {
  defMat('target', 1, 'opaque', 64, (g, s) => {
    g.fillStyle = '#fff'; g.fillRect(0, 0, s, s);
    for (let i = 0; i < 4; i++) { g.fillStyle = i % 2 ? '#fff' : '#111'; g.beginPath(); g.arc(s / 2, s / 2, s / 2 * (1 - i * 0.25), 0, 7); g.fill(); }
  });
  defMat('paint', 1, 'opaque', 128, (g, s) => {
    for (let q = 0; q < 4; q++) {
      const ox = (q % 2) * 64, oy = (q >> 1) * 64;
      g.fillStyle = '#b08d3c'; g.fillRect(ox, oy, 64, 64);
      g.fillStyle = 'hsl(' + (q * 80 + 20) + ',35%,30%)'; g.fillRect(ox + 5, oy + 5, 54, 54);
      for (let i = 0; i < 26; i++) {
        g.fillStyle = 'hsla(' + (q * 80 + rnd() * 120).toFixed(0) + ',70%,' + (35 + rnd() * 45).toFixed(0) + '%,.8)';
        g.beginPath(); g.arc(ox + 8 + rnd() * 48, oy + 8 + rnd() * 48, 2 + rnd() * 9, 0, 7); g.fill();
      }
    }
  });
}
function lineRect(x0, z0, x1, z1, y, w, c, e) {
  const o = { c, e: e === undefined ? 255 : e };
  hquad('line', x0, z0, x1, z0 + w, y, o); hquad('line', x0, z1 - w, x1, z1, y, o);
  hquad('line', x0, z0, x0 + w, z1, y, o); hquad('line', x1 - w, z0, x1, z1, y, o);
}
function hoop(x, z, y, s) {       // s=+1: 北側の壁に付き南向き
  box('plain', x - 0.9, y + 2.9, z - 0.03, x + 0.9, y + 3.95, z + 0.03, { ns: 1, c: '#f5f5f5' });
  box('plain', x - 0.23, y + 3.05, Math.min(z + s * 0.05, z + s * 0.5), x + 0.23, y + 3.09, Math.max(z + s * 0.05, z + s * 0.5), { ns: 1, c: '#e8672a' });
}
function ceilLamps(x0, z0, x1, z1, y, nx, nz, h) {
  for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) {
    const x = x0 + (x1 - x0) * (i + 0.5) / nx, z = z0 + (z1 - z0) * (j + 0.5) / nz;
    box('lamp', x - 0.5, y - 0.08, z - 0.5, x + 0.5, y - 0.01, z + 0.5, { ns: 1, skip: 1 }); const L = GV.lamps[GV.lamps.length - 1]; L[4] = 0.030 * (x1 - x0) * (z1 - z0) / (nx * nz); if (h) L[1] -= h * 0.42;      // 1 つで照らす広さに合わせて、強くする。天井の高い所は、まんなかの高さから照らす
  }
}

// ---------------- 第1体育館 ----------------
// 公式の外形（基盤地図情報）と上空写真：グラウンドの東に、南北に長い大きな青緑の屋根。本体は x 95.2..141.6（約 46m）、z 37.8..94.5（約 57m）。
// 西側（グラウンド側）に、部室の棟（x 90..96、z 46..78。公式の外形では 5.8m × 32m）があり、その屋根が 2 階のテラスになる。
// 配置図の並び（WC女・更衣室女・更衣室男・WC男・玄関）は北→南、（トレーニング室・剣道場・柔道場）は南側に置いた。部屋の大きさは、建物の大きさに合わせて割り付けた。
// 位置の数値は a_core.js の GYM（x0..x1 = 本体の東西、z0 = 北の端、za = アリーナの南の端、z1 = 南の端、tx = テラスの西の端、bx = 部室の西の面）
function buildGym1() {
  const b = '第1体育館', y1 = FY(1), y2 = TERRACE - LOW, H1 = y2 - y1 - 0.3, HA = 9, I0 = { e0: 0, e1: 0 };   // y2 = 2 階（アリーナとテラス）の床。1 階は天井が高い（写真：グラウンドからテラスまで、大階段で 30 段あまり）
  const X0 = GYM.x0, X1 = GYM.x1, ZN = GYM.z0, ZA = GYM.za, ZE = GYM.z1, TX = GYM.tx, BX = GYM.bx;
  const XS = X0 + 8, XG = [X0 + 15.3, X0 + 25.6, X0 + 35.8];                                  // 西の小部屋列の東の壁 ／ 南の部屋（玄関・トレーニング室・剣道場・柔道場）の境
  const ZR = (ZA - ZN) / 4, ZM = (ZA + ZE) / 2;                                               // 西の小部屋 1 つぶんの奥行き ／ 南の部屋のまんなか
  setExp(0);
  // ---- 1階 ----
  LAMP_H = H1;
  floorRect(XS, ZN, X1, ZA, y1, 'gymf');                                                     // 多目的ホール
  floorRect(X0, ZN, XS, ZA, y1, 'corr');                                                     // 西の小部屋列
  floorRect(X0, ZA, XG[0], ZE, y1, 'corr');                                                  // 玄関
  floorRect(XG[0], ZA, XG[1], ZE, y1, 'woodf'); floorRect(XG[1], ZA, XG[2], ZE, y1, 'gymf'); floorRect(XG[2], ZA, X1, ZE, y1, 'tatami');   // トレーニング室は板の床（写真）
  wall('x', ZN, X0, X1, y1, H1, 'ext', []);                                                  // 北（この外は一段高い地面なので、窓はない）
  wall('x', ZE, X0, X1, y1, H1, 'ext', [Wn(X0 + 7.5, 4), ...wins(XG[0], X1, 7, 2.8)]);       // 南
  wall('z', X0, ZN, ZE, y1, H1, 'ext', [Wn(ZN + 3.5, 1.6, 1.7, 2.4), D(ZM, 3.2, 2.4)]);      // 西（玄関の扉。部室の区間は壁）
  wall('z', X1, ZN, ZE, y1, H1, 'ext', wins(ZN, ZE, 11, 3));                                 // 東
  wall('z', XS, ZN, ZA, y1, H1, 'wall', [0, 1, 2, 3].map(k => D(ZN + ZR * (k + 0.5), 1.4)));
  for (let k = 1; k < 4; k++) wall('x', ZN + ZR * k, X0, XS, y1, H1, 'wall', [], I0);
  wall('x', ZA, X0, X1, y1, H1, 'wall', [O(XG[0] - 3.7, 3.6, 2.6), D((XG[0] + XG[1]) / 2, 1.8), D((XG[1] + XG[2]) / 2, 1.8), D((XG[2] + X1) / 2, 1.8)], I0);
  wall('z', XG[0], ZA, ZE, y1, H1, 'wall', [D(ZM, 1.6)]);
  wall('z', XG[1], ZA, ZE, y1, H1, 'wall', []); wall('z', XG[2], ZA, ZE, y1, H1, 'wall', []);
  const small = [['WC（女子）', 'wc'], ['更衣室（女子）', 'store'], ['更衣室（男子）', 'store'], ['WC（男子）', 'wc']];
  small.forEach(([n, t], k) => { const z = ZN + ZR * k; room(n, b, 1, X0, z, XS, z + ZR, y1, { pass: 1 }); furnish(t, X0, z, XS, z + ZR, y1, { west: 1 }); sign(n, XS + 0.115, y1 + 2.5, z + ZR / 2, 'x+', 0.26); });
  room('多目的ホール', b, 1, XS, ZN, X1, ZA, y1, { info: '剣道部の練習場として使われる' });
  room('玄関', b, 1, X0, ZA, XG[0], ZE, y1, { info: '第1体育館の玄関（グラウンド側）' });
  room('トレーニング室', b, 1, XG[0], ZA, XG[1], ZE, y1, { info: 'いつでも使えるトレーニングルーム' });
  room('剣道場', b, 1, XG[1], ZA, XG[2], ZE, y1, { info: '卓球部の練習場として使われる' });
  room('柔道場', b, 1, XG[2], ZA, X1, ZE, y1);
  sign('トレーニング室', (XG[0] + XG[1]) / 2, y1 + 2.5, ZA - 0.12, 'z-', 0.26); sign('剣道場', (XG[1] + XG[2]) / 2, y1 + 2.5, ZA - 0.12, 'z-', 0.28); sign('柔道場', (XG[2] + X1) / 2, y1 + 2.5, ZA - 0.12, 'z-', 0.28);
  furnish('train', XG[0], ZA, XG[1], ZE, y1);
  shelf(X0 + 0.6, ZA + 0.2, X0 + 7.4, ZA + 0.7, y1, 1.6, 'locker'); shelf(X0 + 1, ZE - 0.8, X0 + 9, ZE - 0.3, y1, 1.6, 'locker');
  ceilLamps(XS + 2, ZN + 2, X1 - 2, ZA - 2, y1 + H1, 5, 4); ceilLamps(XG[1], ZA, X1, ZE, y1 + H1, 2, 2); lamp(X0, ZA, XG[0], ZE, y1);
  LAMP_H = WH;
  // 1階ホール → 2階アリーナの階段（北壁沿いに2本。上がりきる所の x を返す）
  const SA = XS + 2.4, SB = X1 - 2.4;
  const XA = straightStairs('x+', SA, ZN + 0.15, ZN + 1.95, y1, y2, { fill: 1, rail: 1 }), XB = straightStairs('x-', SB, ZN + 0.15, ZN + 1.95, y1, y2, { fill: 1, rail: 1 });
  // ---- 2階：アリーナと、南側の体育教官室・器具庫 ----
  const XP = [X0 + 17.9, X0 + 31.9];                                                         // 南の部分の間仕切り（体育教官室・器具庫・器具庫）
  floorRect(X0, ZN + 2, X1, ZA, y2, 'gymf'); floorRect(X0, ZN, SA, ZN + 2, y2, 'gymf'); floorRect(XA, ZN, XB, ZN + 2, y2, 'gymf'); floorRect(SB, ZN, X1, ZN + 2, y2, 'gymf');
  floorRect(X0, ZA, X1, ZE, y2, 'corr');
  for (const [xa, xb, xe] of [[SA, XA, SA], [XB, SB, SB]]) {
    wall('x', ZN + 2, xa, xb, y2, 1.1, 'wall', [], { t: 0.1, e0: 0, e1: 0 }); wall('z', xe, ZN + 0.1, ZN + 2, y2, 1.1, 'wall', [], { t: 0.1, e0: 0, e1: 0 });
  }
  wall('x', ZN, X0, X1, y2, HA, 'ext', wins(X0, X1, 9, 3.4, 4.6, 7.4));
  wall('z', X0, ZN, ZA, y2, 4.4, 'ext', [D(ZN + 6, 2.4, 2.4), D(ZA - 6, 2.4, 2.4)], { e1: 0 });
  wall('z', X0, ZN, ZA, y2 + 4.4, HA - 4.4, 'ext', wins(ZN, ZA, 13, 2.6, 0.3, 4.0), { e1: 0 });           // 写真：屋根のすぐ下に、背の高い窓がすき間なく並ぶ
  wall('z', X1, ZN, ZA, y2, HA, 'ext', wins(ZN, ZA, 7, 3.4, 4.6, 7.4), { e1: 0 });
  wall('x', ZA, X0, X1, y2, HA, 'ext', [D(X0 + 9, 1.6), D((XP[0] + XP[1]) / 2, 1.6), D((XP[1] + X1) / 2, 1.6)]);
  wall('z', X0, ZA, ZE, y2, WH, 'ext', wins(ZA, ZE, 3, 3), { e0: 0 });
  wall('z', X1, ZA, ZE, y2, WH, 'ext', wins(ZA, ZE, 3, 3), { e0: 0 });
  wall('x', ZE, X0, X1, y2, WH, 'ext', wins(X0, X1, 9, 3.2));
  wall('z', XP[0], ZA, ZE, y2, WH, 'wall', []); wall('z', XP[1], ZA, ZE, y2, WH, 'wall', []);
  roofRect(X0, ZA, X1, ZE, y2 + FH, 'roofb'); roofRect(X0, ZN, X1, ZA, y2 + HA + 0.3, 'roofb');   // 天井になる平らな屋根。この上に青緑の大屋根（gymFront）がのる
  room('アリーナ', b, 2, X0, ZN, X1, ZA, y2, { info: '第1体育館のメインフロア' });
  room('体育教官室', b, 2, X0, ZA, XP[0], ZE, y2); room('器具庫', b, 2, XP[0], ZA, XP[1], ZE, y2, { pass: 1 }); room('器具庫', b, 2, XP[1], ZA, X1, ZE, y2, { pass: 1 });
  furnish('office', X0, ZA, XP[0], ZE, y2); furnish('store', XP[0], ZA, XP[1], ZE, y2); furnish('store', XP[1], ZA, X1, ZE, y2);
  sign('体育教官室', X0 + 9, y2 + 2.5, ZA - 0.12, 'z-', 0.3);
  const ZC = (ZN + ZA) / 2;                                                                    // アリーナのまんなか
  box('wood', X1 - 4.5, y2, ZC - 10, X1 - 0.1, y2 + 1.0, ZC + 10, { c: '#b88a4f' });           // ステージ（東の壁ぎわ）
  box('plain', X1 - 0.28, y2 + 1.0, ZC - 10, X1 - 0.12, y2 + 4.2, ZC + 10, { ns: 1, c: '#7a1f2b' });   // 緞帳
  // バスケットボールのコートが 2 面（15m × 28m。南北に長い）。ゴールは、天井からつり下げた板
  for (const xc of GYM_COURTS) {
    lineRect(xc - 7.5, ZC - 14, xc + 7.5, ZC + 14, y2 + 0.02, 0.08, '#ffffff'); hquad('line', xc - 7.5, ZC - 0.04, xc + 7.5, ZC + 0.04, y2 + 0.02);
    lineRect(xc - 2.45, ZC - 14, xc + 2.45, ZC - 8.2, y2 + 0.02, 0.06, '#d94f3a'); lineRect(xc - 2.45, ZC + 8.2, xc + 2.45, ZC + 14, y2 + 0.02, 0.06, '#d94f3a');
    for (const s of [1, -1]) { const z = ZC - s * 12.8; hoop(xc, z, y2, s); box('metal', xc - 0.05, y2 + 3.95, z - 0.05, xc + 0.05, y2 + HA, z + 0.05, { ns: 1, c: '#9aa0a6' }); }
  }
  ceilLamps(X0 + 4, ZN + 4, X1 - 4, ZA - 2, y2 + HA, 5, 4, HA);
  // ---- 2階テラス（体育館昇降口）・外階段 ----
  floorRect(TX, ZN, X0, ZE, y2, 'conc');
  wall('z', TX, ZN, ZE, y2, 1.15, 'ext', [O((ZN + GYM.pz) / 2, GYM.pz - ZN - 0.4), O(ZE - 1.1, 2.0)], { e0: 0, e1: 0 });         // 北の張り出しと、南の階段の踊り場につながる所があいている
  wall('x', ZE, TX, X0, y2, 1.15, 'ext', [], { e1: 0 }); wall('x', ZN, WK.x1 + 0.2, X0, y2, 1.15, 'ext', [], { e0: 0, e1: 0 });   // 北の辺：渡り廊下からの階段が着く所（x 90.5..94.3）だけがあいている。その西と東は手すり壁（西は、張り出しへ続く）
  wall('x', ZN, TX, WK.x0 - 0.2, y2, 1.15, 'ext', [], { e0: 0, e1: 0 });
  gymFront(y2, HA, ZA, ZE);                                                                     // 張り出し・大階段・アーチの列・テラスの屋根と柱・大屋根（写真に合わせた部分。e4_photo.js）
  setExp(255);
  room('体育館昇降口（2階テラス）', b, 2, TX, ZN, X0, ZE, y2, { info: '渡り廊下とグラウンドをつなぐテラス' });
  sign('第1体育館', X0 - 0.14, y2 + 3.4, ZC, 'x-', 0.9, 1);
  sign('第1体育館', X0 - 0.14, y1 + 2.82, ZM, 'x-', 0.42, 1);
  // ---- 部室（テラスの下。配置図の「部室 1階」。公式の外形では、x 90..95.8、z 45.4..77.8 の細長い棟）----
  const BZ0 = 46, BZ1 = 78, BR = (BZ1 - BZ0) / 4;
  setExp(0);
  floorRect(BX, BZ0, X0, BZ1, y1, 'conc');
  wall('z', BX, BZ0, BZ1, y1, H1, 'ext', [0, 1, 2, 3].map(k => D(BZ0 + BR * (k + 0.5), 1.2, 2.1)), { e0: 0.1, e1: 0.1 });
  wall('x', BZ0, BX, X0, y1, H1, 'ext', [], I0); wall('x', BZ1, BX, X0, y1, H1, 'ext', [], I0);
  for (let k = 1; k < 4; k++) wall('x', BZ0 + BR * k, BX, X0, y1, H1, 'wall', [], I0);
  for (let k = 0; k < 4; k++) shelf(X0 - 1.1, BZ0 + BR * k + 0.5, X0 - 0.4, BZ0 + BR * k + 4.5, y1, 1.7, 'locker');
  room('部室', '部室棟', 1, BX, BZ0, X0, BZ1, y1, { info: '運動部の部室。体育館2階テラスの下に並ぶ' });
  sign('部 室', BX - 0.14, y1 + 2.7, (BZ0 + BZ1) / 2, 'x-', 0.36, 1);
}
const GYM_COURTS = [GYM.x0 + 12, GYM.x0 + 30];                 // アリーナのコートのまんなかの x（2 面）

// ---------------- 第2体育館（1階：屋内プール／2階：アリーナ） ----------------
// 公式の外形と上空写真：第1体育館のすぐ南の青緑の屋根（x 86.8..125、z 95..119）。この関数の中の座標（x 158..186 が南→北、z 44 がグラウンドの側）で作り、buildWorld が回して置く
function buildGym2() {
  const b = '第2体育館', yd = B0 + 1.2, y2 = yd + FH, HA = 8, E = { e: 150 };
  setExp(0);
  const dk = { e: [0, 0, 90], c: '#e9f2f3' };
  box('tile', 158, 0, 44, 180, yd, 48, dk); box('tile', 158, 0, 73, 180, yd, 76, dk); box('tile', 158, 0, 48, 162, yd, 73, dk); box('tile', 175, 0, 48, 180, yd, 73, dk);
  box('tile', 180, 0, 52, 186, yd, 76, dk); box('conc', 180, 0, 44, 186, yd - 0.3, 52, { e: [0, 0, 200] });
  box('tile', 162, 0, 48, 175, 0.35, 73, { c: '#8fcbe2', e: 0 });                          // 水槽の底
  hquad('water', 162, 48, 175, 73, yd - 0.3, { e: 255 });
  for (let i = 1; i < 6; i++) {
    const x = 162 + 13 * i / 6;
    box('plain', x - 0.05, yd - 0.34, 48.2, x + 0.05, yd - 0.26, 72.8, { ns: 1, c: i % 2 ? '#e0453c' : '#2f6fd0' });
  }
  for (let i = 0; i < 6; i++) { const x = 162 + 13 * (i + 0.5) / 6; box('plain', x - 0.3, yd, 47.3, x + 0.3, yd + 0.4, 47.95, { c: '#f4f4f4' }); }
  for (let z = 50; z < 73; z += 4) for (const x of [160.2, 177.2]) box('conc', x - 0.25, yd, z - 0.25, x + 0.25, yd + WH, z + 0.25, { c: '#e8e8e2' });
  for (const z of [53, 68]) {                                                                 // 写真：赤・黄・青の三角の旗が、プールを横切る
    box('plain', 161.6, yd + 1.88, z - 0.01, 175.4, yd + 1.9, z + 0.01, { ns: 1, c: '#e8e8e8' });
    for (const x of [161.6, 175.4]) box('metal', x - 0.03, yd, z - 0.03, x + 0.03, yd + 1.9, z + 0.03, { ns: 1 });
    for (let i = 0; i < 30; i++) { const x = 161.9 + i * 0.45; box('plain', x, yd + 1.62, z - 0.008, x + 0.3, yd + 1.88, z + 0.008, { ns: 1, c: ['#d9382e', '#f2c230', '#2f62c4'][i % 3] }); }
  }
  for (const z of [50.5, 70.5]) for (const x of [161.95, 175.05]) {                          // プールサイドの手すり
    for (const dz of [-0.25, 0.25]) box('metal', x - 0.025, yd - 0.3, z + dz - 0.025, x + 0.025, yd + 0.85, z + dz + 0.025, { ns: 1, c: '#f4f6f8' });
    box('metal', x - 0.025, yd + 0.8, z - 0.25, x + 0.025, yd + 0.85, z + 0.25, { ns: 1, c: '#f4f6f8' });
  }
  wall('x', 44, 158, 186, yd, WH, 'ext', [...wins(158, 175.6, 4, 3.2, 1.2, 2.6), D(177.8, 2.4, 2.3)], E);     // グラウンドの側の面。入口は北寄り（南の面のすぐ外は道なので、入口は作れない）
  wall('x', 76, 158, 186, yd, WH, 'ext', wins(158, 180, 5, 3.2, 1.2, 2.6), E);
  wall('z', 158, 44, 76, yd, WH, 'ext', wins(46, 74, 6, 3.4, 1.2, 2.6), E);
  wall('z', 186, 44, 76, yd, WH, 'ext', [Wn(57, 1.6, 1.7, 2.4), Wn(69, 3, 1.5, 2.4)], E);
  wall('z', 180, 44, 76, yd, WH, 'wall', [O(45.3, 2.2, 2.4), D(57, 1.4), D(69, 1.4)]);
  wall('x', 52, 180, 186, yd, WH, 'wall', [], { e0: 0, e1: 0 }); wall('x', 62, 180, 186, yd, WH, 'wall', [], { e0: 0, e1: 0 });
  furnish('wc', 180, 52, 186, 62, yd); furnish('store', 180, 62, 186, 76, yd);
  sign('WC', 179.88, yd + 2.5, 57, 'x-', 0.26); sign('更衣室', 179.88, yd + 2.5, 69, 'x-', 0.26);
  ceilLamps(160, 46, 178, 74, yd + WH, 3, 4);
  room('屋内プール', b, 1, 158, 44, 180, 76, yd, { info: '天気にかかわらず、一年じゅう泳げる' });
  room('WC', b, 1, 180, 52, 186, 62, yd, { pass: 1 }); room('更衣室', b, 1, 180, 62, 186, 76, yd, { pass: 1 }); room('階段', b, 1, 180, 44, 186, 52, yd, { pass: 1 });
  stairs(180, 44, 186, 52, 'z+', yd, 2, { vext: 1 });
  // 2階アリーナ
  floorRect(158, 44, 180, 76, y2, 'gymf'); floorRect(180, 52, 186, 76, y2, 'corr');
  wall('x', 44, 158, 180, y2, HA, 'ext', wins(158, 180, 5, 3.2, 4, 6.6), { e: 150, e1: 0 });
  wall('x', 76, 158, 180, y2, HA, 'ext', wins(158, 180, 5, 3.2, 4, 6.6), { e: 150, e1: 0 });
  wall('z', 158, 44, 76, y2, HA, 'ext', wins(44, 76, 7, 3.2, 4, 6.6), E);
  wall('z', 180, 44, 76, y2, HA, 'ext', [O(45.3, 2.2, 2.4), D(57, 1.4), D(69, 1.4)], E);
  wall('x', 44, 180, 186, y2, WH, 'ext', [Wn(183, 2.4, 1.0, 2.4)], { e: 150, e0: 0 });
  wall('x', 76, 180, 186, y2, WH, 'ext', [], { e: 150, e0: 0 });
  wall('z', 186, 44, 76, y2, WH, 'ext', [Wn(57, 1.6, 1.7, 2.4)], E);
  wall('x', 52, 180, 186, y2, WH, 'wall', [], { e0: 0, e1: 0 }); wall('x', 62, 180, 186, y2, WH, 'wall', [], { e0: 0, e1: 0 });
  furnish('wc', 180, 52, 186, 62, y2); furnish('store', 180, 62, 186, 76, y2);
  roofRect(180, 44, 186, 76, y2 + FH); roofRect(158, 44, 180, 76, y2 + HA + 0.3, 'roofb');
  room('アリーナ', b, 2, 158, 44, 180, 76, y2, { info: '第2体育館のアリーナ' });
  room('WC', b, 2, 180, 52, 186, 62, y2, { pass: 1 }); room('器具庫', b, 2, 180, 62, 186, 76, y2, { pass: 1 }); room('階段', b, 2, 180, 44, 186, 52, y2, { pass: 1 });
  lineRect(161.5, 46, 176.5, 74, y2 + 0.02, 0.08, '#ffffff', 0); hquad('line', 161.5, 59.96, 176.5, 60.04, y2 + 0.02, { e: 0 });
  hoop(169, 44.3, y2, 1); hoop(169, 75.7, y2, -1);
  ceilLamps(160, 46, 178, 74, y2 + HA, 3, 4, HA);
  setExp(255);
  straightStairs('z+', 44 - 9 * 0.3, 176.5, 179.1, 0, yd, { fill: 1 });                        // 入口の前の段（グラウンドの東の通路から上がる）
  sign('第2体育館', 164.6, yd + 3.75, 43.86, 'z-', 0.45, 1);
  sign('屋内プール', 177.8, yd + 2.75, 43.86, 'z-', 0.3);
  box('lamp', 177.2, yd + 3.12, 43.70, 178.4, yd + 3.22, 43.88, { ns: 1, c: '#fff1d2' });       // 入口の上の灯り
  // グラウンド側の面（この関数の中では z = 44 の面。置いたあとは西向き）のまんなかに、緑の 5 本のすじ模様の壁と中学校の校章（写真）
  box('ext', 169, 0.5, 43.62, 175, 10.0, 43.9, { c: '#e6dcc4', ns: 1 });
  pic('stripeW', 172, 5.35, 43.6, 'z-', 9.2); pic('embMi', 172, 11.2, 43.87, 'z-', 2.1);
  gym2Roof(y2, HA);                                                                           // 青緑の屋根と、まんなかの段の窓（e4_photo.js）
}

// ---------------- 芸術棟（1階：美術室／2階：音楽室） ----------------
function buildArts() {
  const b = '芸術棟', E = { e: 150 };
  setExp(0);
  for (const [f, name, type, info] of [[1, '美術室', 'art', '芸術棟の1階。白い壁が あかるい'], [2, '音楽室', 'music', '芸術棟の2階。吹奏楽や合唱の練習にも使う']]) {
    const y = FY(f);
    // 上空写真の白い建物は約 16m × 15m。教室 x 158..170、階段室 x 170..174
    floorRect(158, 82, 170, 96, y, type === 'art' ? 'corr' : 'woodf'); floorRect(170, 82, 174, 88, y, 'corr');
    wall('x', 82, 158, 174, y, WH, 'ext', [Wn(160.4, 3), Wn(164.2, 3), f === 1 ? D(172, 1.8, 2.3) : Wn(172, 1.8)], E);   // 入口の左の壁は、窓のない白い面（柱形が 3 枚つく。写真）
    wall('x', 96, 158, 174, y, WH, 'ext', [...wins(158, 170, 3, 3), Wn(172, 2.2, 1.0, 2.4)], E);
    wall('z', 158, 82, 96, y, WH, 'ext', wins(82, 96, 3, 3.4), E);
    wall('z', 174, 82, 96, y, WH, 'ext', [], E);
    wall('z', 170, 82, 96, y, WH, 'wall', [D(87, 1.6)]);
    furnish(type, 158, 82, 170, 96, y, { shelfN: 1 });
    room(name, b, f, 158, 82, 170, 96, y, { info }); room('階段', b, f, 170, 82, 174, 96, y, { pass: 1 });
    sign(name, 170.115, y + 2.5, 87, 'x+', 0.28);
  }
  stairs(170, 88, 174, 96, 'z+', B0, 2);
  roofRect(158, 82, 174, 96, FY(3), 'roofw');
  sign('芸術棟', 162.4, FY(2) + 2.75, 81.88, 'z-', 0.5, 1);
  artsFront();                                                                                 // 白い柱形と、入口の上の角の出窓（写真。e5_rooms.js）
  gpatch(156, 76, 176, 82, 'pave');
}

// ---------------- 弓道場 ----------------
// 上空写真と OpenStreetMap の外形：第1体育館の東、道との間にある細長い棟（約 8.5m × 38m）。この関数の中の座標は x 133..141、z 57..93。buildWorld が、x 140.3..148.3、z 70..106 へ平行移動して置く
function buildKyudo() {
  const b = '弓道場', y = FY(1), X0 = 133, X1 = 141, Z0 = 57, ZT = Z0 + 34, G = '#bdb9b0';   // ZT = 的場。G = 射場の壁の色（写真では灰色の吹きつけ）
  setExp(0);
  floorRect(X0, Z0, X1, Z0 + 7, y, 'gymf');
  // 射場は 2 階建ての高さ。北の面は 1 階に入口、2 階にバルコニーの扉（kyudoOutside）と窓。道の側（東）は 1・2 階に大きな窓（写真）
  wall('x', Z0, X0, X1, y, 3.4, 'ext', [D(135, 1.8, 2.3)], { c: G }); wall('x', Z0, X0, X1, y + 3.4, 3.5, 'ext', [Wn(139.3, 1.6, 0.9, 2.2)], { c: G });
  wall('z', X0, Z0, Z0 + 7, y, 6.9, 'ext', [], { e1: 0.1, c: G });
  wall('z', X1, Z0, Z0 + 7, y, 3.4, 'ext', [Wn(Z0 + 3.5, 3.4, 1.0, 2.3)], { e1: 0.1, c: G }); wall('z', X1, Z0, Z0 + 7, y + 3.4, 3.5, 'ext', [Wn(Z0 + 3.5, 3.6, 0.7, 2.3)], { e1: 0.1, c: G });
  box('ext', X0 + 0.1, y + 3.7, Z0 + 6.85, X1 - 0.1, y + 6.9, Z0 + 7.1, { ns: 1, c: G });     // 2階部分の壁（下は、矢道へ向かって開いている。写真では、開口のまんなかに柱はない）
  roofRect(X0, Z0, X1, Z0 + 7.8, y + 7.2);
  shelf(X0 + 0.15, Z0 + 1.5, X0 + 0.6, Z0 + 5, y, 2.0, 'locker');
  lamp(X0, Z0, X1, Z0 + 7, y);
  kyudoOutside(X0, X1, Z0, y);                                                                // 北の面のバルコニーと外階段（e5_rooms.js）
  setExp(255);
  // 矢道：写真では、鉄骨の屋根がかかり、両側は低い壁の上に緑のネット（屋内弓道場）。道の側は、屋根の上にも緑のネットが立つ
  const yR = 3.9, ST = '#c9cdd0';
  box('roofw', X0 - 0.15, yR, Z0 + 7.1, X1 + 0.15, yR + 0.14, ZT + 2.4, { ns: 1, cover: 1, c: '#b9bec2', e: [255, 120, 220] });
  for (let z = Z0 + 7.3; z <= ZT + 2.1; z += 4.1) {
    for (const x of [X0 + 0.2, X1 - 0.2]) box('metal', x - 0.08, 0, z - 0.08, x + 0.08, yR, z + 0.08, { c: ST });
    box('metal', X0 + 0.2, yR - 0.22, z - 0.06, X1 - 0.2, yR, z + 0.06, { c: ST, ns: 1 });
    box('metal', X1 - 0.25, yR + 0.14, z - 0.05, X1 - 0.15, yR + 2.6, z + 0.05, { c: ST, ns: 1 });
  }
  for (const x of [X0 + 0.2, X1 - 0.2]) {
    box('ext', x - 0.09, 0, Z0 + 7, x + 0.09, 0.9, ZT + 2, { c: '#e6dcc4' });                 // 腰壁
    for (const f of [1, -1]) vquad('net', 'x', x, Z0 + 7, ZT + 2, 0.9, yR, f, { u0: 0, u1: 29, v0: 0, v1: 3 });
    solid(x - 0.08, 0.9, Z0 + 7, x + 0.08, yR, ZT + 2);
  }
  for (const f of [1, -1]) vquad('net', 'x', X1 - 0.2, Z0 + 7.8, ZT + 2, yR + 0.14, yR + 2.6, f, { u0: 0, u1: 26, v0: 0, v1: 2.4 });
  box('metal', X1 - 0.24, yR + 2.56, Z0 + 7.8, X1 - 0.16, yR + 2.62, ZT + 2, { c: ST, ns: 1 });
  box('plain', X0 + 0.4, 0, ZT + 0.4, X1 - 0.4, 1.3, ZT + 2, { c: '#c9b27c' });               // 安土
  box('roof', X0, 2.6, ZT - 0.6, X1, 2.8, ZT + 2.4, { ns: 1, cover: 1 }); box('ext', X0, 0, ZT + 2, X1, 2.6, ZT + 2.3);
  for (let i = 0; i < 4; i++) { const x = X0 + 1.6 + i * 1.6; vquad('target', 'z', ZT + 0.38, x - 0.18, x + 0.18, 0.45, 0.81, -1, null); }
  gpatch(X0 + 0.3, Z0 + 7, X1 - 0.3, ZT + 0.4, 'dirt', '#d8d2c2');                             // 矢道の地面（写真では、白っぽい砂）
  room('弓道場', b, 1, X0, Z0, X1, ZT + 2, y, { info: '矢道が屋根の下にある、2階建ての弓道場' });
  sign('弓道場', 135, y + 2.8, Z0 - 0.14, 'z-', 0.42, 1);
}

// ---------------- 育龍館（1階：学食／2階：宿泊施設） ----------------
// 上空写真の赤茶色の長い屋根（公式の外形では 15.5m × 35m）。校舎の北東、東の道と山へ上がる道の交わる所の北にある（校舎とは道をはさむ）。
// 長手を x にとって作り（x=144 の妻側が玄関）、buildWorld で 90 度回して置く（玄関は南）。
function buildIkuryu() {
  const b = '育龍館', y1 = FY(1), y2 = FY(2), E = { e: 150 }, I0 = { e0: 0, e1: 0 };
  // X0..XS × Z0..ZS：階段室 ／ XS..XH × Z0..ZW：WC ／ XH：玄関ホールの東端 ／ XK：厨房の西端 ／ XR：2階の大広間の西端 ／ CN..CS：2階の廊下
  const X0 = 144, XS = 147.8, XH = 152, XK = 167, XR = 166, X1 = 175, Z0 = -52, ZW = -47, ZS = -45, Z1 = -38, CN = -46, CS = -44;
  setExp(0);
  // ---- 1階：玄関ホール・食堂・厨房 ----
  // 写真と配置図：食堂は建物の長手いっぱいの細長い部屋で、片側（東）に窓がならび、反対側（西）が配膳のカウンターと厨房。ZK = その境
  const ZK = -47, CX = [157.5, 163.5, 169.5], CW = 4.4;                                       // CX・CW = カウンターの口（3 つ）のまんなかと幅
  floorRect(X0, ZS, XH, Z1, y1, 'corr'); floorRect(XS, ZW, XH, ZS, y1, 'corr'); floorRect(XS, Z0, XH, ZW, y1, 'tile');
  floorRect(XH, ZK, X1, Z1, y1, 'corr', { c: '#ffeede' }); floorRect(XH, Z0, X1, ZK, y1, 'tile');
  wall('x', Z0, X0, X1, y1, WH, 'ext', [Wn(149.9, 1.4, 1.7, 2.4), D(154.5, 1.2, 2.1), ...wins(157, X1, 4, 2.2, 1.3, 2.4)], E);       // 西：厨房の勝手口と、高い窓
  wall('x', Z1, X0, X1, y1, WH, 'ext', [Wn(148, 5), ...wins(XH, X1, 6, 3.0, 0.9, 2.5)], E);                                           // 東：食堂の窓がならぶ
  wall('z', X0, Z0, Z1, y1, WH, 'ext', [D(-41.5, 3, 2.4)], E);
  wall('z', X1, Z0, Z1, y1, WH, 'ext', [Wn(-49.5, 2.4, 1.3, 2.4), D(-44.6, 1.6, 2.2), Wn(-40.3, 2.0, 1.0, 2.3)], E);                  // 北の端：食堂の奥の出入口と窓
  wall('z', XH, Z0, Z1, y1, WH, 'wall', [O(-44.4, 3.6, 2.6)]);
  wall('x', ZK, XH, X1, y1, WH, 'wall', [...CX.map(c => Cn(c, CW, 1.0, 2.1)), D(173.6, 1.0)], I0);                                    // 配膳のカウンター（口が 3 つ）と、厨房の扉
  room('玄関', b, 1, X0, Z0, XH, Z1, y1, { info: '合宿もできる、食堂の建物' });
  room('食堂', b, 1, XH, ZK, X1, Z1, y1, { info: 'お昼は いつも にぎやかな、校内の食堂' });
  room('厨房', b, 1, XH, Z0, X1, ZK, y1);
  sign('食堂', XH - 0.12, y1 + 2.82, -44.4, 'x-', 0.34); sign('厨房', 173.6, y1 + 2.5, ZK + 0.115, 'z+', 0.24);
  ['ランチ', 'カレー', 'うどん'].forEach((t, i) => sign(t, CX[i], y1 + 2.5, ZK + 0.115, 'z+', 0.3));                                  // カウンターの上の札（写真では、白い札に料理の名前）
  lamp(X0, ZS, XH, Z1, y1); lamp(XH, Z0, X1, ZK, y1); ceilLamps(XH, ZK, X1, Z1, y1 + WH, 6, 2);
  diningHall(XH, ZK, X1, Z1, y1, CX, CW); kitchen(XH, Z0, X1, ZK, y1, CX[0] - CW / 2, CX[2] + CW / 2);                                // 机といす、配膳の台、厨房（e5_rooms.js）
  vend(P3(X1 - 0.48, y1, -42.4, 2));                                                          // 奥の壁ぎわの自販機
  box('plain', XH + 0.1, y1 + 0.95, -41.7, XH + 0.14, y1 + 2.45, -39.3, { c: '#b8963c', ns: 1 });                                     // 入口の側の壁の、大きな絵（何の絵でもない、抽象の絵）
  vquad('paint', 'x', XH + 0.15, -41.6, -39.4, y1 + 1.05, y1 + 2.35, 1, { u0: 0.5, u1: 1, v0: 0.5, v1: 1 }, { e: 0 });
  box('plain', 145.5, y1, Z1 - 0.75, 150.5, y1 + 0.45, Z1 - 0.3, { c: '#b9482e', skip: 2 });  // 玄関ホールのベンチ
  // ---- 2階：ホール・浴室・和室（宿泊施設） ----
  floorRect(X0, ZS, XH, Z1, y2, 'woodf'); floorRect(XS, ZW, XH, ZS, y2, 'corr'); floorRect(XS, Z0, XH, ZW, y2, 'tile');                // ホールは寄せ木の床（写真）
  floorRect(XH, CN, XR, CS, y2, 'corr');
  const R2 = [   // [名前, x0, z0, x1, z1, 床, 通過のみ, 説明]
    ['保健室', 152, Z0, 157, CN, 'corr'], ['女浴室', 157, Z0, 162.5, CN, 'tile'], ['WC', 162.5, Z0, XR, CN, 'tile', 1],
    ['男浴室', 152, CS, 157.5, Z1, 'tile'], ['教師控室', 157.5, CS, 161.5, Z1, 'corr'], ['和室', 161.5, CS, XR, Z1, 'tatami'],
    ['和室（大広間）', XR, Z0, X1, Z1, 'tatami', 0, '80人が泊まれる宿泊施設。合宿に使う']];
  for (const r of R2) { floorRect(r[1], r[2], r[3], r[4], y2, r[5]); room(r[0], b, 2, r[1], r[2], r[3], r[4], y2, { pass: r[6], info: r[7] }); }
  room('ホール', b, 2, X0, ZS, XH, Z1, y2); room('廊下', b, 2, XH, CN, XR, CS, y2, { pass: 1 });
  wall('x', Z0, X0, X1, y2, WH, 'ext', [Wn(145.9, 2, 1.0, 2.4), Wn(149.9, 1.4, 1.7, 2.4), Wn(154.5, 2.4), Wn(159.75, 2, 1.7, 2.4), Wn(164.25, 1.4, 1.7, 2.4), ...wins(XR, X1, 2, 2.8)], E);
  wall('x', Z1, X0, X1, y2, WH, 'ext', [Wn(148, 5), Wn(154.75, 2, 1.7, 2.4), Wn(159.5, 2.4), Wn(163.75, 2.6), ...wins(XR, X1, 2, 2.8)], E);
  wall('z', X0, Z0, Z1, y2, WH, 'ext', [Wn(-49.2, 3.6), Wn(-41.5, 5)], E);                    // 正面（妻の下）は、窓が横にならぶ（写真）
  wall('z', X1, Z0, Z1, y2, WH, 'ext', wins(Z0, Z1, 3, 3), E);
  wall('z', XH, Z0, Z1, y2, WH, 'wall', [O(-45, 1.8, 2.6)]);
  wall('z', XR, Z0, Z1, y2, WH, 'wall', [D(-45, 1.5)]);
  wall('x', CN, XH, XR, y2, WH, 'wall', [D(153.7, 1.3), D(159.75, 1.3), D(163.8, 1.2)], I0);
  wall('x', CS, XH, XR, y2, WH, 'wall', [D(154.75, 1.3), D(159.5, 1.3), D(163.75, 1.3)], I0);
  for (const x of [157, 162.5]) wall('z', x, Z0, CN, y2, WH, 'wall', [], { e1: 0 });
  for (const x of [157.5, 161.5]) wall('z', x, CS, Z1, y2, WH, 'wall', [], { e0: 0 });
  for (const [n, x] of [['保健室', 153.7], ['女浴室', 159.75], ['WC', 163.8]]) sign(n, x, y2 + 2.5, CN + 0.12, 'z+', 0.24);
  for (const [n, x] of [['男浴室', 154.75], ['教師控室', 159.5], ['和室', 163.75]]) sign(n, x, y2 + 2.5, CS - 0.12, 'z-', 0.24);
  sign('和室（大広間）', XR - 0.115, y2 + 2.5, -45, 'x-', 0.26);
  furnish('nurse', 152, Z0, 157, CN, y2); furnish('prep', 157.5, CS, 161.5, Z1, y2); furnish('tatami', 161.5, CS, XR, Z1, y2); furnish('tatami', XR, Z0, X1, Z1, y2);
  furnish('wc', 162.5, Z0, XR, CN, y2);
  // 写真に合わせた部分（e5_rooms.js）：和室の柱・長押・ふすま・障子・テレビ、浴室の浴槽と洗い場、ホールの木のベンチ
  washitsu(XR, Z0, X1, Z1, y2, { fus: [[-43.6, 2, 2], [-48.0, 3, 2]], tv: [174.45, -39.1], sz: [[168.25, 2.8], [172.75, 2.8]] }); washitsu(161.5, CS, XR, Z1, y2, {});
  // 浴室：細長い浴槽が壁ぎわにあり、反対の壁ぞいに洗い場がならぶ（写真）
  bathRoom(157.25, -51.7, 158.85, -47.3, y2, { ax: 'z', c: 162.5, a0: -51.6, a1: -47.2, s: -1 }, [161.9, -46.6]);
  bathRoom(152.25, -43.3, 153.85, -38.4, y2, { ax: 'z', c: 157.5, a0: -43.4, a1: -38.6, s: -1 }, [155.9, -38.5]);
  hallBenches(X0, ZS, XH, Z1, y2);
  lamp(157, Z0, 162.5, CN, y2); lamp(152, CS, 157.5, Z1, y2); lamp(XH, CN, XR, CS, y2); lamp(X0, ZS, XH, Z1, y2);
  // ---- 階段室と WC（1・2階共通） ----
  for (let f = 1; f <= 2; f++) {
    const y = FY(f);
    wall('z', XS, Z0, ZS, y, WH, 'wall', [], { e1: 0 });
    wall('x', ZW, XS, XH, y, WH, 'wall', [D(149.5, 1.2)], I0);
    furnish('wc', XS, Z0, XH, ZW, y); sign('WC', 149.5, y + 2.5, ZW + 0.12, 'z+', 0.24);
    room('WC', b, f, XS, Z0, XH, ZW, y, { pass: 1 }); room('階段', b, f, X0, Z0, XS, ZS, y, { pass: 1 });
  }
  stairs(X0, Z0, XS, ZS, 'z-', B0, 2, { vext: 1 });
  roofRect(X0, Z0, X1, Z1, FY(3), 'roofb');                   // 2 階の天井になる平らな面。この上に、軒の深い切妻の屋根がのる（上空写真では赤茶色の長い屋根）
  ikuryuRoof(X0, Z0, X1, Z1); ikuryuFront(X0, Z0, X1, Z1);    // 屋根と妻の飾り、2 階のバルコニー、玄関の前の柱（写真。e5_rooms.js）
  sign('育龍館', X0 - 0.14, y1 + 2.84, -41.5, 'x-', 0.42, 1);
  gpatch(X0 - 5, -46, X0, Z1, 'pave');
}

// 交龍館は、写真に合わせて e4_photo.js の buildKoryu2 で作る（中庭の西のつきあたり。それまでは北東の離れた場所に置いていた）

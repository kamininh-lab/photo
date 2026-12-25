'use strict';
// ============================================================
//  e5_rooms.js : 写真資料（「校舎・設備」フォルダ）に合わせた、部屋の中と別棟
//    ・図書室、音楽室、美術室、パソコン室、トレーニング室（b_build.js の furnish から呼ぶ）
//    ・育龍館：食堂、和室、浴室、2 階のホール、外観（切妻の屋根・バルコニー・表札のある塀）
//    ・弓道場：屋根のかかった矢道と緑のネット、道の側から見た外観
//    ・3号館の東の端：バルコニーの帯とジグザグの外階段、門柱、ピロティにとめた車
//    ・芸術棟：白い壁の柱形と、角のガラスの出窓
//  写真にない細部（家具の数、見えない側の壁など）は、写真の雰囲気に合わせた想像で補っている。
// ============================================================

// ---------- 小さな部品 ----------
// 色のついたいす（seat と同じ形）。face = 座る人が向く向き、c = 背と座のふち、cs = 座面
function chairC(x, z, y, face, c, cs) {
  const b = 0.17;
  box('plain', x - 0.2, y + 0.40, z - 0.2, x + 0.2, y + 0.44, z + 0.2, { ns: 1, c: cs || c });
  if (face === 'x-') box('plain', x + b, y + 0.44, z - 0.2, x + b + 0.03, y + 0.82, z + 0.2, { ns: 1, c, skip: 2 });
  else if (face === 'x+') box('plain', x - b - 0.03, y + 0.44, z - 0.2, x - b, y + 0.82, z + 0.2, { ns: 1, c, skip: 2 });
  else if (face === 'z-') box('plain', x - 0.2, y + 0.44, z + b, x + 0.2, y + 0.82, z + b + 0.03, { ns: 1, c, skip: 2 });
  else box('plain', x - 0.2, y + 0.44, z - b - 0.03, x + 0.2, y + 0.82, z - b, { ns: 1, c, skip: 2 });
}
// 木の枠の本棚（中は本の背）。両はしに木の側板、上に天板
function bookcase(x0, z0, x1, z1, y, h, c) {
  const W = c || '#f2d6a2', t = 0.04;
  if (z1 - z0 > x1 - x0) {
    box('books', x0, y + 0.08, z0 + t, x1, y + h - t, z1 - t, { ns: 1, skip: 3 });
    box('wood', x0 - 0.01, y, z0, x1 + 0.01, y + h, z0 + t, { ns: 1, c: W }); box('wood', x0 - 0.01, y, z1 - t, x1 + 0.01, y + h, z1, { ns: 1, c: W });
  } else {
    box('books', x0 + t, y + 0.08, z0, x1 - t, y + h - t, z1, { ns: 1, skip: 3 });
    box('wood', x0, y, z0 - 0.01, x0 + t, y + h, z1 + 0.01, { ns: 1, c: W }); box('wood', x1 - t, y, z0 - 0.01, x1, y + h, z1 + 0.01, { ns: 1, c: W });
  }
  box('wood', x0 - 0.01, y + h - t, z0 - 0.01, x1 + 0.01, y + h, z1 + 0.01, { ns: 1, c: W });
  { const l = z1 - z0 > x1 - x0, i = l ? 0 : 0.01, j = l ? 0.01 : 0; box('wood', x0 + i, y, z0 + j, x1 - i, y + 0.08, z1 - j, { ns: 1, c: '#c9a878', skip: 2 }); }      // 下の台は、横の板より 1cm 内がわ（同じ面にすると、ちらつく）
  solid(x0, y, z0, x1, y + h, z1);
}
// 板の脚の、木の机（図書室の閲覧机）
function readTable(x0, z0, x1, z1, y, c) {
  const C = c || '#f4e2bc', zm = (z0 + z1) / 2;
  box('wood', x0, y + 0.67, z0, x1, y + 0.72, z1, { ns: 1, c: C });
  box('wood', x0 + 0.06, y, z0 + 0.08, x0 + 0.1, y + 0.67, z1 - 0.08, { ns: 1, c: C, skip: 3 }); box('wood', x1 - 0.1, y, z0 + 0.08, x1 - 0.06, y + 0.67, z1 - 0.08, { ns: 1, c: C, skip: 3 });
  box('wood', x0 + 0.1, y + 0.32, zm - 0.02, x1 - 0.1, y + 0.64, zm + 0.02, { ns: 1, c: C });
  solid(x0, y, z0, x1, y + 0.72, z1);
}
// 丸テーブル（8 角形）と、まわりのいす 4 つ
function roundTable(cx, cz, y, r) {
  const t = r * 0.4142, C = '#f8ecd0';
  for (const a of [0, Math.PI / 4]) { rbox('wood', cx, cz, r, t, y + 0.66, y + 0.70 - (a ? 0.002 : 0), a, { c: C }); rbox('wood', cx, cz, t, r, y + 0.66, y + 0.70 - (a ? 0.003 : 0.001), a, { c: C }); }
  box('wood', cx - 0.07, y, cz - 0.07, cx + 0.07, y + 0.66, cz + 0.07, { ns: 1, c: '#e6c898', skip: 3 });
  box('wood', cx - 0.4, y, cz - 0.05, cx + 0.4, y + 0.05, cz + 0.05, { ns: 1, c: '#e6c898' }); box('wood', cx - 0.05, y, cz - 0.4, cx + 0.05, y + 0.05, cz + 0.4, { ns: 1, c: '#e6c898' });
  solid(cx - r * 0.8, y, cz - r * 0.8, cx + r * 0.8, y + 0.7, cz + r * 0.8);
  seat(cx, cz - r - 0.28, y, 'z+'); seat(cx, cz + r + 0.28, y, 'z-'); seat(cx - r - 0.28, cz, y, 'x+'); seat(cx + r + 0.28, cz, y, 'x-');
}
// 窓ぎわのカーテン（束ねたもの）。z = 窓の内側の面。xs = 置く位置
function curtainsZ(xs, z, y, c, y0, y1) {
  for (const x of xs) box('plain', x - 0.2, y + (y0 || 0.95), z - 0.06, x + 0.2, y + (y1 || 2.45), z - 0.01, { ns: 1, c });
}
const pierXs = (x0, x1) => { const n = Math.max(1, Math.round((x1 - x0) / 4)), r = []; for (let k = 0; k <= n; k++) r.push(clamp(x0 + (x1 - x0) * k / n, x0 + 0.32, x1 - 0.32)); return r; };

// グランドピアノ。鍵盤が局所の −x の端で、弾く人は −x の側に座って +x を向く。ふたは、局所の +z の側へひらく。rot は P3 と同じ
function grandPiano(x, z, y, rot, shut) {                    // shut = ふたをとじた姿
  const b = P3(x, y, z, rot), K = '#17171a';
  b('plain', 0.0, 0.62, -0.75, 1.25, 0.98, 0.75, { c: K }); b('plain', 1.25, 0.62, -0.75, 1.95, 0.98, 0.15, { c: K });      // 胴（先は片側が細い）
  b('plain', -0.28, 0.6, -0.72, 0.0, 0.72, 0.72, { c: K }); b('plain', -0.26, 0.72, -0.62, -0.03, 0.745, 0.62, { c: '#f6f4ec' });   // 鍵盤
  for (let i = 0; i < 17; i++) b('plain', -0.14, 0.745, -0.6 + i * 0.073, -0.03, 0.755, -0.57 + i * 0.073, { c: '#1a1a1a' });      // 黒い鍵
  b('plain', 0.03, 0.98, -0.4, 0.07, 1.2, 0.4, { c: K });                                                                         // 譜面台
  for (const [lx, lz] of [[0.12, -0.62], [0.12, 0.62], [1.72, -0.35]]) b('plain', lx - 0.05, 0, lz - 0.05, lx + 0.05, 0.62, lz + 0.05, { c: K });
  if (shut) { b('plain', 0.27, 0.98, -0.77, 1.26, 1.005, 0.77, { c: '#1d1d22' }); b('plain', 1.26, 0.98, -0.77, 1.97, 1.005, 0.17, { c: '#1d1d22' }); }
  else { const A = b.p(0.3, -0.75), B = b.p(1.9, -0.75), C = b.p(1.9, 0.42), D = b.p(0.3, 0.42), yh = y + 0.985, yt = y + 1.8;           // 斜めにひらいたふた（両面）
  quad3('plain', [A[0], yh, A[1], B[0], yh, B[1], C[0], yt, C[1], D[0], yt, D[1]], { c: K, e: EXP[0] });
  quad3('plain', [A[0], yh, A[1], D[0], yt, D[1], C[0], yt, C[1], B[0], yh, B[1]], { c: '#2a2a2e', e: EXP[0] });
  b('plain', 1.0, 0.98, 0.33, 1.03, 1.74, 0.36, { c: K }); }                                                                      // つっかい棒
  b('plain', -0.82, 0.44, -0.42, -0.46, 0.5, 0.42, { c: '#1c1c20' });                                                             // いす
  for (const lz of [-0.36, 0.36]) b('plain', -0.8, 0, lz - 0.03, -0.48, 0.44, lz + 0.03, { c: '#1c1c20' });
  b.solid(-0.28, 0, -0.75, 1.95, 1.0, 0.75); b.solid(-0.82, 0, -0.42, -0.46, 0.5, 0.42);
}
// 譜面台
function musicStand(x, z, y, face) {
  const dx = face === 'x-' ? -1 : face === 'x+' ? 1 : 0, dz = face === 'z-' ? -1 : face === 'z+' ? 1 : 0, c = '#1c1c1c';
  box('plain', x - 0.012, y, z - 0.012, x + 0.012, y + 1.05, z + 0.012, { c, ns: 1, skip: 2 });
  if (dx) box('plain', x - 0.012, y + 0.85, z - 0.2, x + 0.012, y + 1.15, z + 0.2, { c, ns: 1 }); else box('plain', x - 0.2, y + 0.85, z - 0.012, x + 0.2, y + 1.15, z + 0.012, { c, ns: 1 });
  box('plain', x - 0.14, y, z - 0.014, x + 0.14, y + 0.02, z + 0.014, { c, ns: 1 }); box('plain', x - 0.014, y, z - 0.14, x + 0.014, y + 0.02, z + 0.14, { c, ns: 1 });
}

// ---------- 図書室（写真：緑の床、木の本棚、木の閲覧机といす、丸テーブル、窓ぎわの低い本棚、うすい緑のカーテン） ----------
function furnishLib(x0, z0, x1, z1, y, o) {
  const w = x1 - x0, zc = (z0 + z1) / 2, zs0 = o.full ? z0 + 0.5 : z0 + 1.5;
  for (let x = x0 + 1.2; x < x1 - 4; x += 2.4) bookcase(x, zs0, x + 0.5, zc - 0.6, y, 1.9);              // 背の高い本棚の列
  bookcase(x0 + 0.15, z1 - 0.6, x1 - 0.15, z1 - 0.15, y, 1.1);                                           // 窓ぎわの低い本棚
  const xs = []; for (let x = x0 + 1.5; x < x1 - 2.6; x += 3.4) xs.push(x);
  xs.forEach((x, i) => {
    if (w >= 12 && i === xs.length - 1) { roundTable(x + 1.1, zc + 1.45, y, 0.8); return; }               // 広い部屋では、いちばん東は丸テーブル
    readTable(x, zc + 0.9, x + 2.2, zc + 2.0, y);
    for (let k = 0; k < 3; k++) { seat(x + 0.4 + k * 0.7, zc + 0.6, y, 'z+'); seat(x + 0.4 + k * 0.7, zc + 2.3, y, 'z-'); }
  });
  box('wood', x1 - 3.4, y, z0 + 1.0, x1 - 1.2, y + 0.96, z0 + 1.7, { c: '#e8c890', skip: 2 });           // 貸出カウンター
  box('wood', x1 - 3.45, y + 0.96, z0 + 0.95, x1 - 1.15, y + 1.0, z0 + 1.75, { c: '#f4e2bc', ns: 1 });
  bookcase(x1 - 0.55, z0 + 2.6, x1 - 0.15, z0 + 4.4, y, 1.5);                                            // 雑誌の棚
  const zt = zc + 2.45;                                                                                  // 桃色の布をかけた、おすすめの本の台（西の入口から、奥へ通れるように、窓のほうへ寄せる）
  box('plain', x0 + 0.3, y, zt - 0.15, x0 + 1.0, y + 0.7, zt + 0.55, { c: '#f2b8c6', skip: 2 });
  box('plain', x0 + 0.42, y + 0.7, zt + 0.02, x0 + 0.46, y + 0.98, zt + 0.38, { c: '#fbfbf6', ns: 1 });
  for (let i = 0; i < 3; i++) box('plain', x0 + 0.56 + i * 0.13, y + 0.7, zt + 0.0, x0 + 0.66 + i * 0.13, y + 0.73 + i * 0.012, zt + 0.3, { c: ['#3f8fc8', '#e0a23a', '#5fa66a'][i], ns: 1 });
  curtainsZ(pierXs(x0, x1), z1 - 0.1, y, '#a8dcc8');
}

// ---------- 音楽室 ----------
// 3号館の音楽室（写真：寄せ木の床に生徒の机がならび、前にグランドピアノ。うしろに白い棚、青緑のカーテン）
function furnishMusicC(x0, z0, x1, z1, y, o) {
  const d = z1 - z0, zc = (z0 + z1) / 2, pz = (d - 1.5) / 6;
  blackboard(x0, zc, y, 3.0, 1);
  grandPiano(x0 + 1.55, z1 - 1.3, y, 3, 1);                                                                 // 前の窓ぎわ。鍵盤が南、ふたは教室の側へひらく
  musicStand(x0 + 2.9, z1 - 2.3, y, 'x-');
  for (let i = 0; i < 7; i++) for (let j = 0; j < 6; j++) {                                              // 東の端は空けておく（バンドの楽器を置く）
    const x = x0 + 3.9 + i * 0.95, z = z0 + 0.75 + pz * (j + 0.5) - 0.32;
    box('wood', x, y + 0.66, z, x + 0.45, y + 0.70, z + 0.64, { ns: 1, c: deskTint(hash2(i * 5 + 2, j * 9 + 4, 733) * 0.6) });
    deskLegs(x, y, z);
    solid(x, y, z, x + 0.45, y + 0.70, z + 0.64);
    seat(x + 0.68, z + 0.32, y, 'x-');
  }
  shelf(x1 - 0.5, z0 + 0.6, x1 - 0.12, z1 - 4.8, y, 1.9, 'locker');         // うしろの白い棚と、楽器の箱
  for (let i = 0; i < 4; i++) box('plain', x1 - 0.46, y + 1.9, z0 + 0.8 + i * 0.8, x1 - 0.16, y + 2.15, z0 + 1.4 + i * 0.8, { c: i % 2 ? '#f2b8c6' : '#f1ede2', ns: 1 });
  curtainsZ(pierXs(x0, x1), z1 - 0.1, y, '#2f9c90');
}
// 芸術棟の音楽室・吹奏楽部の部室（施設紹介の写真：木の床に、いすと譜面台がならぶ。壁ぎわに低い木の棚、すみにグランドピアノ）
function furnishMusic(x0, z0, x1, z1, y, o) {
  const w = x1 - x0, d = z1 - z0, zc = (z0 + z1) / 2;
  blackboard(x0, zc, y, 3.0, 1);
  grandPiano(x0 + 1.55, z1 - 1.3, y, 3);
  for (let i = 0; i < Math.floor((w - 7.5) / 1.0); i++) for (let j = 0; j < Math.floor((d - 2.6) / 1.1); j++) {      // 東の壁ぎわは空けておく
    const x = x0 + 4.4 + i * 1.0, z = z0 + 1.6 + j * 1.1;
    chairC(x, z, y, 'x-', '#2e3033'); musicStand(x - 0.5, z, y, 'x-');
  }
  box('wood', x0 + 3.4, y, z0 + 0.13, x1 - 3.4, y + 0.85, z0 + 0.55, { c: '#f0d8a8', skip: 2 });                     // 壁ぎわの低い木の棚と、楽器のケース
  for (let i = 0; i < Math.floor((w - 7.4) / 1.3); i++) box('plain', x0 + 3.6 + i * 1.3, y + 0.85, z0 + 0.18, x0 + 4.5 + i * 1.3, y + 1.08, z0 + 0.5, { c: i % 2 ? '#2b2b2f' : '#4a3a2a', ns: 1 });
}

// ---------- 美術室：壁ぎわの棚にならぶ石膏像と、イーゼル（施設紹介の写真） ----------
function artExtras(x0, z0, x1, z1, y, o) {
  const zc = (z0 + z1) / 2, W = '#f4f2ec';
  const bustS = (x, z) => { box('plain', x - 0.13, y + 0.9, z - 0.17, x + 0.13, y + 1.08, z + 0.17, { c: W, ns: 1 }); box('plain', x - 0.05, y + 1.08, z - 0.05, x + 0.05, y + 1.14, z + 0.05, { c: W, ns: 1 }); box('plain', x - 0.09, y + 1.14, z - 0.085, x + 0.09, y + 1.36, z + 0.085, { c: '#faf9f4', ns: 1 }); };
  if (o.shelfN) {                                                                                        // 出入口が東の壁にある部屋は、北の壁ぎわに棚
    box('wood', x0 + 3.0, y, z0 + 0.13, x1 - 1.0, y + 0.9, z0 + 0.58, { c: '#f0d8a8', skip: 2 });
    for (let x = x0 + 3.6; x < x1 - 1.3; x += 1.5) bustS(x, z0 + 0.36);
  } else {
    box('wood', x1 - 0.6, y, z0 + 3.4, x1 - 0.15, y + 0.9, z1 - 1.6, { c: '#f0d8a8', skip: 2 });
    for (let z = z0 + 3.9; z < z1 - 1.9; z += 1.1) bustS(x1 - 0.38, z);
  }
  for (const [dz, c] of [[-1.3, '#f7f3e8'], [1.3, '#cfe0ea']]) {                                         // イーゼルと、まだ白い画用紙・下ぬりの絵
    const b = P3(x1 - 2.2, y, zc + dz, 2);
    b('wood', -0.1, 0, -0.34, -0.06, 1.7, -0.3, { c: '#d8b888' }); b('wood', -0.1, 0, 0.3, -0.06, 1.7, 0.34, { c: '#d8b888' }); b('wood', -0.5, 0, -0.02, -0.46, 1.5, 0.02, { c: '#d8b888' });
    b('wood', -0.08, 0.72, -0.4, 0.02, 0.76, 0.4, { c: '#d8b888' }); b('plain', -0.06, 0.76, -0.36, -0.03, 1.5, 0.36, { c });
  }
}

// ---------- パソコン室（写真：長い机に、白い本体と黒いふちの画面がならぶ。青いいす、黒いカーテン、緑の黒板とホワイトボード） ----------
function furnishPC(x0, z0, x1, z1, y, o) {
  const zc = (z0 + z1) / 2, nr = Math.max(1, Math.floor((x1 - x0 - 3.4) / 1.5));
  blackboard(x0, zc, y, 3.0, 1);                                                                        // 黒板は西の壁のまんなか（板書の絵を e3_boards.js が同じ場所に貼る）
  box('plain', x0 + 0.1, y + 0.9, zc + 1.8, x0 + 0.13, y + 2.0, zc + 3.6, { ns: 1, c: '#f8f8f4' }); box('metal', x0 + 0.1, y + 0.85, zc + 1.75, x0 + 0.16, y + 0.9, zc + 3.65, { ns: 1, c: '#c9ced3' });
  for (let i = 0; i < nr; i++) {
    const tx = x0 + 2.6 + i * 1.5;
    for (const [za, zb] of [[z0 + 0.9, zc - 0.45], [zc + 0.45, z1 - 0.9]]) {
      table(tx, za, tx + 0.65, zb, y, 0.72, '#e6dfcc', 'plain');
      const m = Math.max(1, Math.floor((zb - za) / 0.95));
      for (let k = 0; k < m; k++) {
        const z = za + (zb - za) * (k + 0.5) / m;
        chairC(tx + 0.95, z, y, 'x-', '#3a66a8', '#4a78bc');
        box('plain', tx + 0.11, y + 0.8, z - 0.24, tx + 0.15, y + 1.14, z + 0.24, { ns: 1, c: '#1f2327' });        // 画面
        box('plain', tx + 0.15, y + 0.83, z - 0.21, tx + 0.153, y + 1.11, z + 0.21, { ns: 1, c: '#34404e' });
        box('plain', tx + 0.08, y + 0.72, z - 0.07, tx + 0.2, y + 0.8, z + 0.07, { ns: 1, c: '#1f2327' });
        box('plain', tx + 0.04, y + 0.72, z + 0.27, tx + 0.42, y + 1.08, z + 0.43, { ns: 1, c: '#ebe9e1' });      // 本体（白い箱）
        box('plain', tx + 0.34, y + 0.72, z - 0.2, tx + 0.5, y + 0.74, z + 0.2, { ns: 1, c: '#d6d3c8' });         // キーボード
      }
    }
  }
  const n = Math.max(1, Math.round((x1 - x0) / 4)), st = (x1 - x0) / n;                                   // 窓の黒いカーテン
  for (let k = 0; k < n; k++) box('plain', x0 + k * st + 0.12, y + 0.5, z1 - 0.17, x0 + (k + 1) * st - 0.12, y + 2.65, z1 - 0.11, { ns: 1, c: '#1c1d20' });   // 写真では、窓の側の壁いっぱいに黒いカーテンが引いてある
}

// ---------- トレーニング室（写真：板の床に黒いマット、白いフレームに黄色いパッドの器具、水色のベンチ） ----------
function furnishTrain(x0, z0, x1, z1, y, o) {
  const xc = (x0 + x1) / 2, WH2 = '#f4f4f1', YL = '#f0c530', FR = 'plain';
  hquad('plain', x0 + 0.7, z0 + 1.8, x1 - 0.7, z0 + 8.6, y + 0.012, { c: '#2c2d30' }); hquad('plain', x0 + 0.7, z0 + 10.2, x1 - 0.7, z1 - 1.0, y + 0.012, { c: '#2c2d30' });
  const machine = (cx, cz, rot) => {
    const b = P3(cx, y, cz, rot);
    for (const [lx, lz] of [[-0.7, -0.55], [0.7, -0.55], [-0.7, 0.55], [0.7, 0.55]]) b(FR, lx - 0.035, 0, lz - 0.035, lx + 0.035, 2.1, lz + 0.035, { c: WH2 });
    b(FR, -0.735, 2.03, -0.585, 0.735, 2.1, -0.515, { c: WH2 }); b(FR, -0.735, 2.03, 0.515, 0.735, 2.1, 0.585, { c: WH2 });
    b(FR, -0.735, 2.03, -0.585, -0.665, 2.1, 0.585, { c: WH2 }); b(FR, 0.665, 2.03, -0.585, 0.735, 2.1, 0.585, { c: WH2 });
    b('plain', -0.62, 0.2, -0.13, -0.44, 1.25, 0.13, { c: '#e0812c' }); b('plain', -0.625, 0.2, -0.135, -0.435, 0.5, 0.135, { c: YL });                // おもり（下の板は黄色）
    for (const lz of [-0.1, 0.1]) b('metal', -0.54, 1.25, lz - 0.012, -0.52, 2.03, lz + 0.012, { c: '#d9dcde' });
    b('plain', -0.05, 0.42, -0.2, 0.38, 0.5, 0.2, { c: YL }); b('plain', -0.12, 0.5, -0.18, -0.05, 1.05, 0.18, { c: YL });                            // 座と背のパッド
    b(FR, 0.14, 0, -0.03, 0.2, 0.42, 0.03, { c: WH2 }); b(FR, -0.44, 1.5, -0.03, 0.5, 1.56, 0.03, { c: WH2 }); b('plain', 0.42, 1.36, -0.26, 0.5, 1.5, 0.26, { c: '#2b2b2e' });   // 腕で引く棒
    // 写真の器具は、枠の中が滑車・横の棒・ななめの支え・足のパッドでうまっている
    b(FR, -0.7, 1.0, -0.565, 0.7, 1.06, -0.535, { c: WH2 }); b(FR, -0.7, 1.0, 0.535, 0.7, 1.06, 0.565, { c: WH2 }); b(FR, -0.715, 0.55, -0.55, -0.685, 0.61, 0.55, { c: WH2 }); b(FR, 0.685, 1.4, -0.55, 0.715, 1.46, 0.55, { c: WH2 });
    b('plain', -0.56, 1.9, -0.06, -0.5, 2.02, 0.06, { c: '#e8e8e4' }); b('plain', 0.3, 1.9, -0.06, 0.36, 2.02, 0.06, { c: '#e8e8e4' }); b('plain', -0.5, 1.955, -0.006, 0.3, 1.965, 0.006, { c: '#3a3a3e' }); b('plain', 0.326, 1.56, -0.006, 0.334, 1.9, 0.006, { c: '#3a3a3e' });   // 滑車とワイヤー
    b('plain', 0.46, 0.2, -0.22, 0.6, 0.34, 0.22, { c: YL }); b('plain', 0.46, 0.6, -0.22, 0.6, 0.74, 0.22, { c: YL }); b(FR, 0.5, 0, -0.03, 0.56, 0.6, 0.03, { c: WH2 });                           // 足をかけるパッド
    b('plain', -0.64, 0.5, 0.3, -0.42, 1.2, 0.5, { c: '#e0812c' }); b('plain', -0.645, 0.5, 0.295, -0.415, 0.72, 0.505, { c: YL });                                                                // もう 1 組のおもり
    b.solid(-0.74, 0, -0.59, 0.74, 2.1, 0.59);
  };
  for (let k = 0; k < 3; k++) { machine(xc - 0.82, z0 + 3.0 + k * 1.75, 0); machine(xc + 0.82, z0 + 3.0 + k * 1.75, 2); }                                                                           // 6 台を、すきまなく 2 列に
  const bench = (cx, cz) => {                                                                             // 水色のベンチ（長手が南北）
    box('plain', cx - 0.16, y + 0.4, cz - 0.6, cx + 0.16, y + 0.47, cz + 0.6, { c: '#8fc4e0', ns: 1 });
    for (const dz of [-0.5, 0.5]) box(FR, cx - 0.15, y, cz + dz - 0.03, cx + 0.15, y + 0.4, cz + dz + 0.03, { c: WH2, ns: 1, skip: 3 });
    solid(cx - 0.16, y, cz - 0.6, cx + 0.16, y + 0.47, cz + 0.6);
  };
  bench(x0 + 1.7, z0 + 11.6); bench(x1 - 1.7, z0 + 11.6);
  for (const dx of [-0.6, 0.6]) box(FR, xc + dx - 0.035, y, z1 - 2.4, xc + dx + 0.035, y + 1.6, z1 - 2.33, { c: WH2 });                          // バーベルの台
  box('metal', xc - 1.05, y + 1.25, z1 - 2.5, xc + 1.05, y + 1.29, z1 - 2.46, { c: '#9aa0a6', ns: 1 });
  for (const s of [-1, 1]) for (let k = 0; k < 2; k++) box('plain', xc + s * (0.82 + k * 0.07) - 0.025, y + 1.05, z1 - 2.7, xc + s * (0.82 + k * 0.07) + 0.025, y + 1.49, z1 - 2.26, { c: '#2b2b2e', ns: 1 });
  box('metal', x1 - 0.55, y, z0 + 8.9, x1 - 0.15, y + 0.75, z0 + 10.0, { c: '#c9ced3', skip: 2 });                                                    // ダンベルの棚
  for (let i = 0; i < 5; i++) box('plain', x1 - 0.5, y + 0.75, z0 + 8.98 + i * 0.2, x1 - 0.2, y + 0.87, z0 + 9.1 + i * 0.2, { c: '#2b2b2e', ns: 1 });
}

// ---------- 育龍館：食堂（写真：長い部屋の片側に窓、反対側に配膳のカウンター。明るい木の机と、白いいすが列になる） ----------
// x0..x1 = 長手、z0 = 配膳カウンターの壁、z1 = 窓の壁。cx = カウンターの口のまんなか（x）の並び
function diningHall(x0, z0, x1, z1, y, cx, cw) {
  const TOP = '#ecd3a4';
  box('wood', x0 + 0.3, y + 0.8, z1 - 0.48, x1 - 0.3, y + 0.86, z1 - 0.1, { c: '#f0c890', ns: 1 });        // 窓ぎわの木の棚
  box('plain', x0 + 0.3, y, z1 - 0.2, x1 - 0.3, y + 0.8, z1 - 0.1, { c: '#ecebe4', ns: 1, skip: 3 }); solid(x0 + 0.3, y, z1 - 0.48, x1 - 0.3, y + 0.86, z1 - 0.1);
  const za = [z1 - 3.3, z1 - 6.05];                                                                       // 机の島は、窓の側から 2 つ（長手が部屋を横切る向き）
  for (let k = 0; k < 7; k++) for (const z of za) {
    const x = x0 + 1.6 + k * 2.75;
    table(x, z, x + 0.7, z + 2.4, y, 0.72, TOP, 'plain'); table(x + 0.7, z, x + 1.4, z + 2.4, y, 0.72, TOP, 'plain');
    for (let i = 0; i < 4; i++) { chairC(x - 0.28, z + 0.3 + i * 0.6, y, 'x+', '#f3f3ee', '#3f6b57'); chairC(x + 1.68, z + 0.3 + i * 0.6, y, 'x-', '#f3f3ee', '#3f6b57'); }
  }
  for (const c of cx) {                                                                                   // 配膳の台（白い天板に木のふち）
    box('plain', c - cw / 2, y + 0.95, z0 + 0.1, c + cw / 2, y + 1.0, z0 + 0.5, { c: '#f6f6f2', ns: 1 }); box('wood', c - cw / 2, y + 0.93, z0 + 0.5, c + cw / 2, y + 1.0, z0 + 0.55, { c: '#f0c890', ns: 1 });
    box('plain', c - cw / 2, y, z0 + 0.1, c + cw / 2, y + 0.95, z0 + 0.16, { c: '#ecebe4', ns: 1 });
  }
  const cart = (xa, n) => {                                                                               // 青いかごをのせた台車
    for (const [dx, dz] of [[0.03, 0.2], [1.07, 0.2], [0.03, 0.78], [1.07, 0.78]]) box('metal', xa + dx - 0.02, y, z0 + dz - 0.02, xa + dx + 0.02, y + 1.05, z0 + dz + 0.02, { ns: 1 });
    for (let s = 0; s < n; s++) { box('metal', xa, y + 0.3 + s * 0.4, z0 + 0.18, xa + 1.1, y + 0.33 + s * 0.4, z0 + 0.8, { ns: 1 }); for (let i = 0; i < 2; i++) box('plain', xa + 0.04 + i * 0.54, y + 0.33 + s * 0.4, z0 + 0.22, xa + 0.52 + i * 0.54, y + 0.55 + s * 0.4, z0 + 0.76, { c: '#3f7fc4', ns: 1 }); }
    solid(xa, y, z0 + 0.18, xa + 1.1, y + 1.05, z0 + 0.8);
  };
  cart((cx[0] + cx[1]) / 2 - 0.55, 2);
}
// 厨房（ステンレスの台、レンジとフード、冷蔵庫）。z1 = 配膳カウンターの壁
function kitchen(x0, z0, x1, z1, y, cxa, cxb) {
  table(cxa, z1 - 0.8, cxb, z1 - 0.15, y, 0.9, '#c2c7cb', 'metal');
  box('metal', x0 + 6, y, z0 + 0.15, x1 - 7, y + 0.9, z0 + 0.95, { c: '#b9bec2', skip: 2 }); box('metal', x0 + 6, y + 1.95, z0 + 0.12, x1 - 7, y + 2.6, z0 + 1.15, { c: '#c9ced3', ns: 1 });
  for (let i = 0; i < 4; i++) box('plain', x0 + 6.4 + i * 2.2, y + 0.9, z0 + 0.3, x0 + 7.4 + i * 2.2, y + 0.93, z0 + 0.85, { c: '#2b2b2e', ns: 1 });
  box('metal', x1 - 1.6, y, z0 + 0.2, x1 - 0.2, y + 1.9, z0 + 1.0, { c: '#d9dcde', skip: 2 }); box('metal', x1 - 3.4, y, z0 + 0.2, x1 - 2.0, y + 1.9, z0 + 1.0, { c: '#d9dcde', skip: 2 });
  table(x0 + 6, (z0 + z1) / 2 - 0.4, x1 - 8, (z0 + z1) / 2 + 0.4, y, 0.9, '#c2c7cb', 'metal');
}

// ---------- 育龍館：和室（写真：紺のへりの畳、白いふすま、障子、橙色がかった木の柱と長押、すみにテレビ） ----------
// o.fus = ふすまの列 [[z, 西からの枚数, 東からの枚数], …]、o.tv = [x, z] テレビ、o.sz = 障子を入れる窓 [[x の中心, 幅], …]（北と南の壁）
function washitsu(x0, z0, x1, z1, y, o) {
  const WD = '#e8a868', save = EXP; setExp(0);
  for (const [x, z] of [[x0 + 0.16, z0 + 0.16], [x1 - 0.16, z0 + 0.16], [x0 + 0.16, z1 - 0.16], [x1 - 0.16, z1 - 0.16]]) box('wood', x - 0.06, y, z - 0.06, x + 0.06, y + WH, z + 0.06, { c: WD, ns: 1 });
  box('wood', x0 + 0.1, y + 2.12, z0 + 0.1, x1 - 0.1, y + 2.24, z0 + 0.13, { c: WD, ns: 1 }); box('wood', x0 + 0.1, y + 2.12, z1 - 0.13, x1 - 0.1, y + 2.24, z1 - 0.1, { c: WD, ns: 1 });     // 長押
  box('wood', x0 + 0.1, y + 2.12, z0 + 0.1, x0 + 0.13, y + 2.24, z1 - 0.1, { c: WD, ns: 1 }); box('wood', x1 - 0.13, y + 2.12, z0 + 0.1, x1 - 0.1, y + 2.24, z1 - 0.1, { c: WD, ns: 1 });
  for (const [xc, w] of (o.sz || [])) for (const z of [z0 + 0.13, z1 - 0.18]) box('shoji', xc - w / 2, y + 0.9, z, xc + w / 2, y + 2.3, z + 0.05, { ns: 1 });
  for (const [z, nL, nR] of (o.fus || [])) {                                                             // ふすまの列。西の壁から nL 枚、東の壁から nR 枚（あいだは開けてある）。写真では、大きな部屋をふすまと柱でいくつかに区切ってある
    const pw = 1.05;
    const fus = xa => {                                                                                  // ふすま 1 枚（白い紙に、細い木のふちと、丸い引き手）
      box('plain', xa, y + 0.03, z - 0.02, xa + pw, y + 2.0, z + 0.02, { c: '#f5f2e9' });
      for (const xe of [xa, xa + pw - 0.03]) box('wood', xe, y, z - 0.03, xe + 0.03, y + 2.0, z + 0.03, { c: '#c98a54', ns: 1 });
      for (const s of [-1, 1]) box('plain', xa + pw / 2 - 0.035, y + 0.92, z + s * 0.021 - 0.004, xa + pw / 2 + 0.035, y + 0.99, z + s * 0.021 + 0.004, { c: '#2a2420', ns: 1 });
    };
    for (let i = 0; i < nL; i++) fus(x0 + 0.12 + i * pw);
    for (let i = 1; i <= nR; i++) fus(x1 - 0.12 - i * pw);
    box('wood', x0 + 0.1, y + 2.0, z - 0.05, x1 - 0.1, y + 2.14, z + 0.05, { c: WD, ns: 1 });           // 鴨居と、その上のらんま（ガラス）
    for (const f of [1, -1]) vquad('glass', 'z', z, x0 + 0.1, x1 - 0.1, y + 2.14, y + WH - 0.05, f, { u0: 0, u1: Math.round((x1 - x0) / 1.4), v0: 0, v1: 1 }, { e: 0 });
    for (const x of [x0 + 0.12 + nL * pw, x1 - 0.12 - nR * pw]) box('wood', x - 0.05, y, z - 0.05, x + 0.05, y + WH, z + 0.05, { c: WD, ns: 1 });
  }
  if (o.tv) {
    const [tx, tz] = o.tv;
    box('metal', tx - 0.3, y, tz - 0.22, tx + 0.3, y + 0.7, tz + 0.22, { c: '#c9ced3', skip: 2 }); box('plain', tx - 0.28, y + 0.7, tz - 0.2, tx + 0.28, y + 1.15, tz + 0.2, { c: '#3a3d42', ns: 1 });
    box('plain', tx - 0.283, y + 0.76, tz - 0.16, tx - 0.28, y + 1.1, tz + 0.16, { c: '#7fa8d8', ns: 1 });
  }
  EXP = save;
}
// 浴室（写真：白いタイル、赤茶の石でふちどった浴槽、壁ぎわに洗い場の棚と鏡、うす緑のいす）
// 浴槽は [tx0, tz0]-[tx1, tz1]。洗い場は wash = { ax: 'x' または 'z'（棚が走る向き）, c: 壁の面, a0, a1, s: 壁から部屋の中への向き（+1 / -1）}
function bathRoom(tx0, tz0, tx1, tz1, y, wash, stool) {
  const RM2 = '#a06a5e', save = EXP; setExp(0);
  box('tile', tx0, y, tz0, tx1, y + 0.42, tz1, { c: '#f4f6f6', skip: 1 });                                // 浴槽の外側（タイル）
  for (const [a, b, c, d] of [[tx0, tz0, tx1, tz0 + 0.2], [tx0, tz1 - 0.2, tx1, tz1], [tx0, tz0, tx0 + 0.2, tz1], [tx1 - 0.2, tz0, tx1, tz1]]) box('plain', a - 0.02, y + 0.42, b - 0.02, c + 0.02, y + 0.5, d + 0.02, { c: RM2, ns: 1 });
  hquad('tile', tx0 + 0.2, tz0 + 0.2, tx1 - 0.2, tz1 - 0.2, y + 0.06, { c: '#dff0f4', e: 0 }); hquad('water', tx0 + 0.2, tz0 + 0.2, tx1 - 0.2, tz1 - 0.2, y + 0.36, { e: 0 });
  solid(tx0, y, tz0, tx1, y + 0.5, tz1);
  const { ax, c, a0, a1, s } = wash, n = Math.max(1, Math.floor((a1 - a0) / 0.95));
  const bx = (p0, p1, q0, q1, y0, y1, mat, col) => { const lo = Math.min(c + s * q0, c + s * q1), hi = Math.max(c + s * q0, c + s * q1); if (ax === 'x') box(mat, p0, y + y0, lo, p1, y + y1, hi, { c: col, ns: 1 }); else box(mat, lo, y + y0, p0, hi, y + y1, p1, { c: col, ns: 1 }); };
  bx(a0, a1, 0.1, 0.42, 0.4, 0.47, 'plain', RM2); bx(a0, a1, 0.1, 0.38, 0, 0.4, 'tile', '#f4f6f6');     // 洗い場の棚
  for (let i = 0; i < n; i++) {
    const p = a0 + (a1 - a0) * (i + 0.5) / n;
    bx(p - 0.2, p + 0.2, 0.1, 0.12, 0.85, 1.4, 'plain', '#bcd3dd'); bx(p - 0.05, p + 0.05, 0.1, 0.2, 0.55, 0.62, 'metal', '#d9dcde'); bx(p + 0.22, p + 0.25, 0.1, 0.16, 0.6, 1.75, 'metal', '#d9dcde');
  }
  if (stool) for (let i = 0; i < 3; i++) box('plain', stool[0] - 0.16, y + i * 0.07, stool[1] - 0.16, stool[0] + 0.16, y + 0.26 + i * 0.07, stool[1] + 0.16, { c: '#a9d9c4', ns: 1 });
  EXP = save;
}
// 2 階のホール（写真：寄せ木の床、板張りの腰壁と、壁ぎわの木のベンチ）
function hallBenches(x0, z0, x1, z1, y) {
  const WD = '#f0b878';
  box('wood', x0 + 1.5, y, z1 - 0.75, x1 - 0.5, y + 0.42, z1 - 0.13, { c: WD, skip: 2 }); box('wood', x0 + 1.5, y + 0.42, z1 - 0.15, x1 - 0.5, y + 0.9, z1 - 0.11, { c: WD, ns: 1 });
  box('wood', x0 + 0.13, y, z0 + 1.6, x0 + 0.75, y + 0.42, z1 - 1.1, { c: WD, skip: 2 }); box('wood', x0 + 0.11, y + 0.42, z0 + 1.6, x0 + 0.15, y + 0.9, z1 - 1.1, { c: WD, ns: 1 });
  for (const [x, z] of [[x0 + 0.2, z1 - 0.2], [x1 - 0.2, z1 - 0.2]]) box('wood', x - 0.07, y, z - 0.07, x + 0.07, y + WH, z + 0.07, { c: '#e8a868', ns: 1 });
}

// ---------- 育龍館の外観（写真：軒の深い切妻の屋根、妻のまんなかに逆三角の飾り、2 階をぐるりと回るコンクリートのバルコニー、玄関の前の柱） ----------
// buildIkuryu（d_school2.js）の中から、建物の中の座標で呼ぶ。玄関は x = X0 の妻の側
function ikuryuRoof(X0, Z0, X1, Z1) {
  const yF = FY(3), yE = yF + 0.1, ov = 1.7, xa = X0 - 3.0, xb = X1 + 1.2, za = Z0 - ov, zb = Z1 + ov, zr = (Z0 + Z1) / 2, yR = yE + (zr - za) * 0.4, th = 0.22;
  const RC = '#9c524c', SF = '#e9e9e4', GW = '#cfd0cc', save = EXP; setExp(255);
  quad3('roofw', [xa, yE, za, xa, yR, zr, xb, yR, zr, xb, yE, za], { c: RC }); quad3('roofw', [xa, yE, zb, xb, yE, zb, xb, yR, zr, xa, yR, zr], { c: RC });     // 屋根の上の面（上空写真の赤茶色）
  quad3('plain', [xa, yE - th, za, xb, yE - th, za, xb, yR - th, zr, xa, yR - th, zr], { c: '#f8f8f4' }); quad3('plain', [xa, yE - th, zb, xa, yR - th, zr, xb, yR - th, zr, xb, yE - th, zb], { c: '#f8f8f4' });   // 軒の裏（写真では白い）
  box('ext', xa, yE - th, za - 0.03, xb, yE + 0.04, za + 0.05, { c: SF, ns: 1 }); box('ext', xa, yE - th, zb - 0.05, xb, yE + 0.04, zb + 0.03, { c: SF, ns: 1 });
  quad3('ext', [xa, yE - th, za, xa, yR - th, zr, xa, yR, zr, xa, yE, za], { c: SF }); quad3('ext', [xa, yE - th, zb, xa, yE, zb, xa, yR, zr, xa, yR - th, zr], { c: SF });      // 妻の側の、屋根の小口
  quad3('ext', [xb, yE - th, za, xb, yE, za, xb, yR, zr, xb, yR - th, zr], { c: SF }); quad3('ext', [xb, yE - th, zb, xb, yR - th, zr, xb, yR, zr, xb, yE, zb], { c: SF });
  const yU = z => yE - th + (yR - yE) * (1 - Math.abs(z - zr) / (zr - za)), y0 = yU(Z0), yT = yR - th;                                                              // 妻壁（屋根の下の三角）
  quad3('ext', [X0, yF, Z0, X0, yF, zr, X0, yT, zr, X0, y0, Z0], { c: GW }); quad3('ext', [X0, yF, zr, X0, yF, Z1, X0, y0, Z1, X0, yT, zr], { c: GW });
  quad3('ext', [X1, yF, Z0, X1, y0, Z0, X1, yT, zr, X1, yF, zr], { c: GW }); quad3('ext', [X1, yF, zr, X1, yT, zr, X1, y0, Z1, X1, yF, Z1], { c: GW });
  const ya = yT - 0.45, yb = yT - 2.5, A = [X0 - 0.2, ya, zr - 1.5], A2 = [X0 - 0.2, ya, zr + 1.5], B = [X0 - 0.5, ya, zr], C = [X0 - 0.5, yb, zr];                    // 逆三角の飾り（まんなかで折れた形）
  quad3('ext', [...A, ...C, ...B, ...B], { c: '#dadad5' }); quad3('ext', [...A2, ...B, ...C, ...C], { c: '#ecece8' }); quad3('ext', [...A, ...B, ...A2, ...A2], { c: '#f1f1ed' });
  EXP = save;
}
function ikuryuFront(X0, Z0, X1, Z1) {
  const y2 = FY(2), CP = '#d2d2cd', save = EXP; setExp(255);
  box('ext', X0 - 2.2, y2 - 0.3, Z0 - 1.2, X0, y2, Z1 + 1.2, { c: '#d9d9d4', e: [255, 150, 255] });                                // バルコニーの床（玄関の庇になる）
  box('ext', X0, y2 - 0.3, Z0 - 1.2, X0 + 5, y2, Z0, { c: '#d9d9d4', e: [255, 150, 255] }); box('ext', X0, y2 - 0.3, Z1, X0 + 5, y2, Z1 + 1.2, { c: '#d9d9d4', e: [255, 150, 255] });
  box('ext', X0 - 2.2, y2, Z0 - 1.2, X0 - 2.06, y2 + 1.0, Z1 + 1.2, { c: CP });                                                    // コンクリートの手すり壁
  box('ext', X0 - 2.06, y2, Z0 - 1.2, X0 + 5, y2 + 1.0, Z0 - 1.06, { c: CP }); box('ext', X0 - 2.06, y2, Z1 + 1.06, X0 + 5, y2 + 1.0, Z1 + 1.2, { c: CP });
  box('ext', X0 + 4.86, y2, Z0 - 1.06, X0 + 5, y2 + 1.0, Z0, { c: CP }); box('ext', X0 + 4.86, y2, Z1, X0 + 5, y2 + 1.0, Z1 + 1.06, { c: CP });
  box('metal', X0 - 2.16, y2 + 1.1, Z0 - 1.16, X0 - 2.12, y2 + 1.14, Z1 + 1.16, { c: '#c9ced3', ns: 1 });                          // その上の細い手すり
  for (const z of [Z0 - 1.14, Z1 + 1.14]) box('metal', X0 - 2.14, y2 + 1.1, z - 0.02, X0 + 4.95, y2 + 1.14, z + 0.02, { c: '#c9ced3', ns: 1 });
  for (const z of [Z0 + 3.6, Z1 - 0.5]) {                                                                                          // 玄関の前の柱（足もとは青みのタイル）
    box('ext', X0 - 2.05, 0, z - 0.28, X0 - 1.49, y2 - 0.3, z + 0.28, { c: '#c9cac6' }); box('tile', X0 - 2.09, 0, z - 0.32, X0 - 1.45, 0.9, z + 0.32, { c: '#9fb0c4', ns: 1 });
    box('plain', X0 - 2.14, 0, z - 0.42, X0 - 2.06, y2 - 0.3, z - 0.34, { c: '#f4f4f0', ns: 1 });
  }
  EXP = save;
}
// 育龍館の前（世界座標。buildSite から呼ぶ）。写真では、玄関の右手前に表札のある白いタイルの塀があり、塀と建物の間が門。塀の先は黒い柵で、向こうに家が見える。
// 公式の地図では、育龍館は、東の道と山へ上がる道の交わる所の北にあり、西わきが駐車場。道の突きあたりが敷地の入口で、その右手（東）の塀を、表札のある塀にした
const IKU = { x0: 148, x1: 171.5, zs: -36.5, zn: -77.5 };   // 育龍館の敷地（塀の内側）
function ikuryuGate() {
  setExp(255);
  const X0 = IKU.x0, X1 = IKU.x1, ZS = IKU.zs, ZN = IKU.zn, RX = ROADX1, xa = RX + 0.1, xb = RX + 3.5;
  bwall('x', X0, ZN, ZS); bwall('z', ZN, X0, X1); bwall('x', X1, ZN, ZS); bwall('z', ZS, X0, EASTX);
  box('tile', xa, 0, ZS - 0.12, xb, 1.85, ZS + 0.12, { c: '#ffffff' }); box('conc', xa - 0.02, 1.85, ZS - 0.16, xb + 0.02, 1.95, ZS + 0.16, { c: '#c9c9c4', ns: 1 });   // 白いタイルの塀
  box('conc', RX - 0.24, 0, ZS - 0.18, RX + 0.1, 2.0, ZS + 0.18, { c: '#c9c9c4' }); box('conc', xb, 0, ZS - 0.18, xb + 0.3, 2.0, ZS + 0.18, { c: '#c9c9c4' });
  solid(RX - 0.2, 1.9, ZS - 0.1, xb + 0.3, 16, ZS + 0.1);
  box('plain', xa + 0.6, 1.0, ZS + 0.12, xa + 2.3, 1.5, ZS + 0.135, { c: '#2c3038', ns: 1 }); sign('育龍館', xa + 1.45, 1.25, ZS + 0.14, 'z+', 0.36, 1);                 // 表札（濃い色の板。道のほうを向く）
  pottedPlant(xa + 0.38, ZS + 0.48, 0, 1.7);   // 鉢植え
  netFence('z', ZS, xb + 0.3, X1, 0, 2.0); solid(xb + 0.3, 2.0, ZS - 0.1, X1, 16, ZS + 0.1);                                          // 塀の東は、黒い柵
}

// ---------- 弓道場の外観（写真：道の側から。灰色の 2 階建ての射場、北の面の 2 階にバルコニーと扉、外階段） ----------
// buildKyudo（d_school2.js）の中から呼ぶ
function kyudoOutside(X0, X1, Z0, y) {
  const save = EXP, WHT = '#f4f2ec'; setExp(255);
  const yb = y + 3.4, xa = X0 + 0.3, xb = X1 - 1.4, zn = Z0 - 1.5;
  box('conc', xa, yb - 0.15, zn, xb, yb, Z0 - 0.1, { c: '#c9c6bc', e: [255, 140, 255] });                                          // バルコニーの床（1 階の入口の庇になる）
  box('plain', X0 + 1.3, yb, Z0 - 0.125, X0 + 2.9, yb + 2.1, Z0 - 0.1, { c: '#cfc8b8', ns: 1 }); box('plain', X0 + 2.08, yb, Z0 - 0.13, X0 + 2.12, yb + 2.1, Z0 - 0.1, { c: '#8f897c', ns: 1 });   // 2 階の両開きの扉
  box('metal', X0 + 1.1, yb + 2.3, Z0 - 0.95, X0 + 3.1, yb + 2.36, Z0 - 0.1, { c: '#d9d6cc', ns: 1 });                            // 扉の上の小さな庇
  const rail = (x0, z0, x1, z1) => {                                                                                              // 縦の桟の手すり
    box('plain', x0 - 0.02, yb + 1.05, z0 - 0.02, x1 + 0.02, yb + 1.1, z1 + 0.02, { c: WHT, ns: 1 });
    const n = Math.max(1, Math.round(Math.max(x1 - x0, z1 - z0) / 0.16));
    for (let i = 0; i <= n; i++) { const x = x0 + (x1 - x0) * i / n, z = z0 + (z1 - z0) * i / n; box('plain', x - 0.012, yb, z - 0.012, x + 0.012, yb + 1.05, z + 0.012, { c: WHT, ns: 1, skip: 3 }); }
    solid(x0 - 0.03, yb, z0 - 0.03, x1 + 0.03, yb + 1.1, z1 + 0.03);
  };
  rail(xa, zn + 0.05, xb - 1.3, zn + 0.05); rail(xa + 0.05, zn + 0.05, xa + 0.05, Z0 - 0.15); rail(xb - 0.05, zn + 0.05, xb - 0.05, Z0 - 0.15);
  straightStairs('z+', zn - 20 * 0.26, xb - 1.25, xb - 0.1, 0, yb, { rail: 1, rise: 0.17, run: 0.26 });                           // 北へ下りる外階段
  EXP = save;
}

// ---------- 3号館の東の端（写真：道からの外観。茶色の板を張ったバルコニーの帯が各階にあり、右手はジグザグに上がる外階段。1 階は柱だけの駐車場） ----------
// build3gokan（c_school1.js）の中から、建物の中の座標で呼ぶ。東の壁は x = 132、建物は z 20..32（北から 3m が廊下）。門柱は、東の塀の線（S3.gate。建物から 5.6m 東）に立つ
part('plate3', 112, 384, (g, w, h) => {                                 // 門柱の表札（縦書き。写真の門柱の文字のとおり）
  g.fillStyle = '#4f4333'; g.fillRect(0, 0, w, h); g.strokeStyle = '#8a7650'; g.lineWidth = 4; g.strokeRect(3, 3, w - 6, h - 6);
  vt(g, '玉龍学園中等部', 78, 62, 38, '#e3d5ad', F_BR); vt(g, '玉龍学園高等部', 32, 62, 38, '#e3d5ad', F_BR);
});
function sangoEast() {
  const TAN = '#b98e6a', RIB = '#a57d5b', TRIM = '#ece4d6', CR = '#e6dfd0', save = EXP; setExp(255);
  const xF = 133.35, zN = 19.9, zM = 25.0, zS = 32.2;                                                    // 前の面、北の端、階段とバルコニーの境、南の端
  for (let f = 2; f <= 5; f++) {                                                                         // バルコニーの帯（5 = 屋上の立ち上がり）
    const yb = FY(f) - 0.35, yt = FY(f) + (f === 5 ? 0.55 : 1.05);
    box('plain', 132.1, yb, zM, xF, yt, zS, { c: TAN, ns: 1 });
    box('plain', 132.1, yt, zM - 0.03, xF + 0.04, yt + 0.07, zS + 0.04, { c: TRIM, ns: 1 }); box('plain', 132.1, yb - 0.07, zM - 0.03, xF + 0.04, yb, zS + 0.04, { c: TRIM, ns: 1 });
    for (let z = zM + 0.4; z < zS; z += 0.42) box('plain', xF, yb + 0.02, z - 0.012, xF + 0.012, yt - 0.02, z + 0.012, { c: RIB, ns: 1, skip: 3 });
  }
  box('ext', 132.05, FY(1) + 1.45, zN, 133.25, FY(5) + 0.55, zM, { c: CR, ns: 1 });                      // 階段のうしろの壁（外階段そのものは作らず、外から見える帯だけ）
  solid(132.05, FY(2) - 0.4, zN, 133.35, FY(5) + 0.55, zM); solid(132.05, 0, zN, 133.35, FY(2), zN + 0.7);
  box('ext', 132.05, 0, zN, 133.25, FY(1) + 1.5, zN + 0.7, { c: CR, ns: 1 });                            // 階段の下りてくる所の台
  for (let f = 1; f <= 3; f++) {                                                                         // 階ごとに、北（右）から南（左）へ上がる帯
    const ya = FY(f) + FH / 2 - 0.35, yb = FY(f + 1) - 0.35, H = 1.4, x = xF;
    quad3('plain', [x, ya, zN, x, ya + H, zN, x, yb + H, zM, x, yb, zM], { c: TAN });
    quad3('plain', [x + 0.012, ya + H, zN, x + 0.012, ya + H + 0.07, zN, x + 0.012, yb + H + 0.07, zM, x + 0.012, yb + H, zM], { c: TRIM });
    quad3('plain', [x + 0.012, ya - 0.07, zN, x + 0.012, ya, zN, x + 0.012, yb, zM, x + 0.012, yb - 0.07, zM], { c: TRIM });
    if (f < 3) { const yc = FY(f + 1) + FH / 2 - 0.35, yd = FY(f + 2) - 0.35; quad3('plain', [x - 0.09, ya + H + 0.07, zN, x - 0.09, yc - 0.07, zN, x - 0.09, yd - 0.07, zM, x - 0.09, yb + H + 0.07, zM], { c: '#c4bba9' }); }   // 帯と帯の間（かげになった踊り場）
    box('plain', 132.1, ya, zN - 0.02, xF, ya + H, zN + 0.0, { c: TAN, ns: 1 });                         // 北の端の、折り返しの面
  }
  box('plain', 131.9, FY(2) - 0.75, zM - 0.2, xF + 0.02, FY(2) - 0.42, zS + 0.05, { c: '#93cdb4', ns: 1 });   // 1 階の上の、うす緑の梁
  for (const z of [zM + 0.6, zS - 0.6]) col8(132.75, z, 0.42, 0, FY(2) - 0.75, 'ext', '#f1eee6', 255);   // 太い白い丸柱
  // 門柱（濃い灰色のタイル）と表札、南の白い塀
  const gx = S3.gate;
  for (const z of [zN + 0.45, zS - 0.25]) { box('tile', gx, 0, z - 0.36, gx + 0.72, 1.9, z + 0.36, { c: '#7d8086' }); box('plain', gx - 0.02, 1.9, z - 0.38, gx + 0.74, 1.96, z + 0.38, { c: '#5c5f64', ns: 1 }); }
  pic('plate3', gx + 0.73, 1.02, zS - 0.25, 'x+', 1.3);
  box('ext', gx + 0.2, 0, zS + 0.11, gx + 0.45, 1.2, 33.5, { c: '#f8f5ec' });                           // 南の白い塀（3号館の高さの地面の、南の端まで）
  // ピロティにとめた車（写真では、1 階は職員の駐車場）
  parkedCar(120, 23.6, '#2b2f36'); parkedCar(120, 28.8, '#c9ced3'); parkedCar(112, 28.8, '#f2f2f2'); parkedCar(126, 21.6, '#b8433a'); parkedCar(129.3, 28.9, '#f4f4f0');
  EXP = save;
}

// ---------- 芸術棟の外観（写真：改装後の白い建物。入口の左に、壁から突き出た白い柱形が 3 枚。入口の上の角は、ガラスの出窓） ----------
// buildArts（d_school2.js）の中から呼ぶ。入口は北の面（z = 82）の東寄り（x 170..174）
function artsFront() {
  const W = '#fbfaf5', y2 = FY(2), save = EXP; setExp(255);
  for (const x of [167.2, 168.2, 169.2]) box('ext', x - 0.13, 0, 81.25, x + 0.13, FY(3) + 0.45, 81.9, { c: W });                    // 白い柱形
  box('plain', 170.2, y2 + 0.45, 81.3, 174.35, y2 + 0.6, 81.9, { c: W, ns: 1 }); box('plain', 170.2, y2 + 2.9, 81.3, 174.35, y2 + 3.05, 81.9, { c: W, ns: 1 });   // 2 階の角の出窓（白い枠とガラス）
  for (const f of [1, -1]) { vquad('glass', 'z', 81.33, 170.25, 174.3, y2 + 0.6, y2 + 2.9, f, { u0: 0, u1: 3, v0: 0, v1: 1 }); vquad('glass', 'x', 174.32, 81.33, 81.9, y2 + 0.6, y2 + 2.9, f, { u0: 0, u1: 1, v0: 0, v1: 1 }); }
  box('plain', 170.2, y2 + 0.6, 81.3, 170.28, y2 + 2.9, 81.9, { c: W, ns: 1 });
  box('conc', 170.2, 0, 80.3, 174.0, 0.15, 81.9, { c: '#cfccc2' }); box('conc', 170.6, 0, 79.9, 173.6, 0.07, 80.3, { c: '#c4c1b7' });             // 入口の前の段
  EXP = save;
}

'use strict';
// ============================================================
//  e4_photo.js : 写真資料（「校舎・設備」フォルダの写真）に合わせて足した部分
//    ・校章（学校の校章の図面から起こした形）、時計、垂れ幕、緑のすじ模様
//    ・1号館の屋上の校名と垂れ幕、旗
//    ・交龍館（丸い屋根の建物。中庭の西のつきあたり）、中庭、東門のまわり
//    ・グラウンドの東の、アーチのかかった大階段
//  位置は、写真・上空写真・配置図に、公式の外形（基盤地図情報）を突き合わせて決めた。
//  写真にない細部（部屋の中の家具の数など）は、写真の雰囲気に合わせた想像で補っている。
// ============================================================

// ---------- 絵を描くためのアトラス（不透明。写真に合わせて足した絵はここへ） ----------
function definePhotoMaterials() {
  const c = document.createElement('canvas'); c.width = 1024; c.height = 2048;
  const g = c.getContext('2d'); g.fillStyle = '#ffffff'; g.fillRect(0, 0, c.width, c.height);
  MAT.ph = { name: 'ph', cv: c, scale: 1, kind: 'opaque', batch: new Batch(), m: [0.05, 0.2, 0], noShadow: 1, g, x: 4, y: 4, rowH: 0, map: new Map() };
}
const part = (key, w, h, d) => { ART[key] = { w, h, d, at: 'ph' }; };

// ---------- 校章 ----------
// 玉龍学園の校章：金の六角の中に、六枚の花びら（本編の学園の校舎・月の裏側の終わりの旗と、同じ形）
function embDraw(g, w, h) {
  const s = Math.min(w, h) / 58, P2 = Math.PI, q = []; g.save(); g.translate(w / 2, h / 2); g.scale(s, s); g.lineJoin = 'round';
  const pg = (L, lw, e, f) => { g.beginPath(); L.forEach((p, i) => g[i ? 'lineTo' : 'moveTo'](p[0], p[1])); g.closePath(); if (f) { g.fillStyle = f; g.fill(); } g.strokeStyle = e; g.lineWidth = lw; g.stroke(); };
  pg([[0, -26], [23, -13], [23, 13], [0, 26], [-23, 13], [-23, -13]], 3, '#ffd36a', '#232c6e'); for (let i = 0; i < 12; i++) { const a = -P2 / 2 + i * P2 / 6, r = i % 2 ? 11 : 21; q.push([Math.cos(a) * r, Math.sin(a) * r]); } pg(q, 1, '#8a7434');
  for (let i = 0; i < 6; i++) { const a = -P2 / 2 + i * P2 / 3, c = Math.cos, n = Math.sin; pg([[c(a) * 18, n(a) * 18], [c(a + 0.52) * 10, n(a + 0.52) * 10], [c(a) * 3.4, n(a) * 3.4], [c(a - 0.52) * 10, n(a - 0.52) * 10]], 1.2, '#c8902e', '#ffeeb8'); } g.fillStyle = '#ff7ad1'; g.beginPath(); g.arc(0, 0, 3.6, 0, 7); g.fill(); g.restore();
}
art('embHi', 232, 216, (g, w, h) => embDraw(g, w, h, 'hi'), 1);       // すきとおる絵（壁に重ねて貼る）
art('embMi', 232, 216, (g, w, h) => embDraw(g, w, h, 'mi'), 1);

// ---------- 時計・垂れ幕・緑のすじ模様 ----------
const clockDraw = bg => (g, w, h) => {                                  // 時計の文字盤（8 時 4 分 = 交龍館の写真を撮った時刻）
  g.fillStyle = bg; g.fillRect(0, 0, w, h);
  g.fillStyle = '#f7f6f0'; g.beginPath(); g.arc(64, 64, 55, 0, 7); g.fill();
  g.strokeStyle = '#22262a'; g.lineCap = 'round';
  for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; g.lineWidth = i % 3 ? 2.5 : 4.5; g.beginPath(); g.moveTo(64 + Math.sin(a) * 43, 64 - Math.cos(a) * 43); g.lineTo(64 + Math.sin(a) * 50, 64 - Math.cos(a) * 50); g.stroke(); }
  const hand = (a, len, lw) => { g.lineWidth = lw; g.beginPath(); g.moveTo(64, 64); g.lineTo(64 + Math.sin(a) * len, 64 - Math.cos(a) * len); g.stroke(); };
  hand((8 + 4 / 60) * Math.PI / 6, 27, 6); hand(4 * Math.PI / 30, 41, 4);
};
part('clockF', 128, 128, clockDraw('#c9b891'));                         // 交龍館の前の、柱の上の箱形の時計（薄茶の箱）
part('clockG', 128, 128, clockDraw('#2f5a48'));                         // 1号館の屋上の時計（濃い緑の板）
part('bnrBun', 96, 640, (g, w, h) => {                                  // 1号館の正面の垂れ幕（写真の文字のとおり）
  g.fillStyle = '#fbfaf4'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(0,0,0,.22)'; g.lineWidth = 3; g.strokeRect(1.5, 1.5, w - 3, h - 3);
  vt(g, '文武両道', 48, 58, 64, '#141414', F_BR); vt(g, '行学一体', 48, 366, 64, '#141414', F_BR);
});
part('stripeW', 256, 512, (g, w, h) => {                                // 体育館の壁の、緑の 5 本のすじ（まんなかはまっすぐ、外の 2 本ずつは上へ行くほど外へひらく）
  g.fillStyle = '#e6dcc4'; g.fillRect(0, 0, w, h);
  g.strokeStyle = '#5f9670'; g.lineWidth = 22; g.lineCap = 'butt';
  const st = (x0, c1x, c1y, c2x, c2y, x1, y1) => { g.beginPath(); g.moveTo(x0, h + 4); g.bezierCurveTo(c1x, c1y, c2x, c2y, x1, y1); g.stroke(); };
  st(128, 128, 340, 128, 170, 128, -6);
  st(86, 86, 300, 88, 150, 62, -6); st(170, 170, 300, 168, 150, 194, -6);
  st(44, 44, 330, 46, 200, -6, 96); st(212, 212, 330, 210, 200, 262, 96);
});

// ---------- 形の部品 ----------
// 8 角形の柱（丸柱の代わり）
function col8(x, z, r, y0, y1, mat, c, e) {
  const t = r * 0.4142;
  for (const a of [0, Math.PI / 4]) { rbox(mat, x, z, r, t, y0, y1, a, { c, skip: 3, e }); rbox(mat, x, z, t, r, y0, y1, a, { c, skip: 3, e }); }
  solid(x - r, y0, z - r, x + r, y1, z + r);
}
// まるい台（ロビーのソファ）。上の面は 8 角形に見えるよう、2 枚の正方形を重ねる
function drum(x, z, r, y0, y1, c) {
  const t = r * 0.4142;
  for (const a of [0, Math.PI / 4]) { rbox('plain', x, z, r, t, y0, y1 - (a ? 0.004 : 0), a, { c, skip: 2 }); rbox('plain', x, z, t, r, y0, y1 - (a ? 0.006 : 0.002), a, { c, skip: 2 }); }
  solid(x - r * 0.85, y0, z - r * 0.85, x + r * 0.85, y1, z + r * 0.85);
}
// 下の端が弧になった梁（コンクリートのアーチ）。ax = 'x' なら東西に渡る梁（z = c）。上の端は yT で水平、せいは両はしで dEnd、まんなかで dMid
function archBeam(ax, c, a0, a1, yT, dEnd, dMid, w, col) {
  const n = 24;
  for (let i = 0; i < n; i++) {
    const p = a0 + (a1 - a0) * i / n, q = a0 + (a1 - a0) * (i + 1) / n, tm = (i + 0.5) / n, d = dMid + (dEnd - dMid) * Math.pow(2 * tm - 1, 2);
    if (ax === 'x') box('conc', p, yT - d, c - w / 2, q, yT, c + w / 2, { c: col, ns: 1 });
    else box('conc', c - w / 2, yT - d, p, c + w / 2, yT, q, { c: col, ns: 1 });
  }
}
// 横桟の手すり（細い横の板を重ねたもの）。ax = 'x' なら東西に走る（z = c）
function slats(ax, c, a0, a1, y, h, col) {
  const n = Math.max(3, Math.round(h / 0.17)), cc = col || '#b4b9bc';
  for (let k = 0; k < n; k++) {
    const y0 = y + 0.12 + (h - 0.2) * k / (n - 1);
    if (ax === 'x') box('plain', a0, y0, c - 0.025, a1, y0 + 0.09, c + 0.025, { c: cc, ns: 1 }); else box('plain', c - 0.025, y0, a0, c + 0.025, y0 + 0.09, a1, { c: cc, ns: 1 });
  }
  for (let a = a0; a <= a1 + 0.01; a += (a1 - a0) / Math.max(1, Math.round((a1 - a0) / 1.6))) {
    if (ax === 'x') box('plain', a - 0.03, y, c - 0.04, a + 0.03, y + h, c + 0.04, { c: cc, ns: 1 }); else box('plain', c - 0.04, y, a - 0.03, c + 0.04, y + h, a + 0.03, { c: cc, ns: 1 });
  }
  if (ax === 'x') solid(a0, y, c - 0.05, a1, y + h, c + 0.05); else solid(c - 0.05, y, a0, c + 0.05, y + h, a1);
}
// 丸い屋根（かまぼこ形）。弧は z の向き（za..zb）にかかり、x の向き（xa..xb）へまっすぐ伸びる。軒の高さ yE、まんなかの盛り上がり rise、厚さ th。
// 上の面は外の明るさ、下の面（部屋の天井になる）は屋内の明るさで描く。yAt(z) で、その z での下の面の高さを返す
function vault(xa, xb, za, zb, yE, rise, th, mat, c, cUnder) {
  const n = 16, Y = z => yE + rise * (1 - Math.pow(2 * (z - za) / (zb - za) - 1, 2));
  for (let j = 0; j < n; j++) {
    const z0 = za + (zb - za) * j / n, z1 = za + (zb - za) * (j + 1) / n, y0 = Y(z0), y1 = Y(z1);
    quad3(mat, [xa, y0, z0, xa, y1, z1, xb, y1, z1, xb, y0, z0], { c, e: 255 });                                   // 上
    quad3('ceil', [xa, y0 - th, z0, xb, y0 - th, z0, xb, y1 - th, z1, xa, y1 - th, z1], { c: cUnder, e: 0 });      // 下（天井）
    quad3(mat, [xb, y0 - th, z0, xb, y0, z0, xb, y1, z1, xb, y1 - th, z1], { c, e: 255 });                         // 東の端の小口
    quad3(mat, [xa, y0 - th, z0, xa, y1 - th, z1, xa, y1, z1, xa, y0, z0], { c, e: 255 });                         // 西の端の小口
  }
  quad3(mat, [xa, yE - th, za, xa, yE, za, xb, yE, za, xb, yE - th, za], { c, e: 255 });                           // 北の軒
  quad3(mat, [xa, yE - th, zb, xb, yE - th, zb, xb, yE, zb, xa, yE, zb], { c, e: 255 });                           // 南の軒
  const r = xfR(xa, za, xb, zb); hrec(r[0], r[1], r[2], r[3], yE + rise);                                          // 屋根として記録（雨よけ・屋内の判定）
  return z => Y(z) - th;
}
// 丸い屋根の下の、弧の形の壁（妻壁）。x = c の面で、z0..z1 のあいだ、高さ yB から屋根の下の面（yU(z)）まで
function gableX(c, z0, z1, yB, yU, face, col, e) {
  const n = 12;
  for (let j = 0; j < n; j++) {
    const a = z0 + (z1 - z0) * j / n, b = z0 + (z1 - z0) * (j + 1) / n;
    const p = face > 0 ? [c, yB, a, c, yU(a), a, c, yU(b), b, c, yB, b] : [c, yB, a, c, yB, b, c, yU(b), b, c, yU(a), a];
    quad3('ext', p, { c: col, e: e === undefined ? (face > 0 ? 255 : 0) : e });
  }
}
// 黒いいす（学習室・安田ホールの写真）。face = 座る人が向く向き
function chairB(x, z, y, face) {
  const c = '#2e3033', b = 0.17;
  box('plain', x - 0.2, y + 0.40, z - 0.2, x + 0.2, y + 0.44, z + 0.2, { ns: 1, c });
  if (face === 'x-') box('plain', x + b, y + 0.44, z - 0.2, x + b + 0.03, y + 0.82, z + 0.2, { ns: 1, c, skip: 2 });
  else if (face === 'x+') box('plain', x - b - 0.03, y + 0.44, z - 0.2, x - b, y + 0.82, z + 0.2, { ns: 1, c, skip: 2 });
  else if (face === 'z-') box('plain', x - 0.2, y + 0.44, z + b, x + 0.2, y + 0.82, z + b + 0.03, { ns: 1, c, skip: 2 });
  else box('plain', x - 0.2, y + 0.44, z - b - 0.03, x + 0.2, y + 0.82, z - b, { ns: 1, c, skip: 2 });
}
// 屋外のテーブルとベンチ（中庭）。長手が東西
function picnic(x, z) {
  const c = '#8a6b47';
  box('wood', x - 0.9, 0.68, z - 0.38, x + 0.9, 0.74, z + 0.38, { c, ns: 1 }); solid(x - 0.9, 0, z - 0.38, x + 0.9, 0.74, z + 0.38);
  for (const s of [-1, 1]) { box('wood', x - 0.9, 0.4, z + s * 0.72 - 0.14, x + 0.9, 0.45, z + s * 0.72 + 0.14, { c, ns: 1 }); solid(x - 0.9, 0, z + s * 0.72 - 0.14, x + 0.9, 0.45, z + s * 0.72 + 0.14); }
  for (const dx of [-0.7, 0.7]) box('wood', x + dx - 0.04, 0, z - 0.8, x + dx + 0.04, 0.68, z + 0.8, { c: '#6f5538', ns: 1, skip: 1 });
}
// ---------- 1号館の正面：屋上の校名と時計、垂れ幕、旗（写真：グラウンドから見た校舎） ----------
function build1Extras() {
  setExp(255);
  const yP = FY(5), zF = 11.1 + 0.4;                                    // 屋上の立ち上がりの、南の面
  sign('玉龍学園中等部', 42.0, yP + 0.34, zF + 0.012, 'z+', 0.96, 3);
  sign('玉龍学園高等部', 50.5, yP + 0.34, zF + 0.012, 'z+', 0.96, 3);
  pic('clockG', 46.25, yP + 0.34, zF + 0.016, 'z+', 1.15);
  pic('bnrBun', 30, yP - 4.5, zF + 0.02, 'z+', 8.2);                    // 垂れ幕（階段室の窓の前。左から 7 つめの間）
  for (let f = 2; f <= 4; f++) { const y = FY(f); box('ext', 85.2, y - 0.25, 11.1, 87.9, y, 12.3, { c: '#e4e0d4', ns: 1 }); slats('x', 12.26, 85.2, 87.9, y, 1.0, '#c9cdd0'); }   // 東の端の、各階の小さなバルコニー
  for (const x of [14, 26, 38, 50, 65]) hedge(x - 1.1, 12.3, x + 1.1, 13.5, 0, 0.9);                    // 校舎の前（スタンドの上）の低い植えこみ
  for (let x = 10; x < 76; x += 8) box('plain', x - 0.45, 0, 11.45, x + 0.45, 0.75, 11.8, { c: '#eceae4', skip: 2 });           // エアコンの室外機
  const fc = ['#f4f4f0', '#dfe7f2', '#2f6b4a'];
  for (let i = 0; i < 3; i++) {                                         // 屋上の 3 本の旗
    const x = 41 + i * 2.4;
    box('metal', x - 0.04, yP, 7.96, x + 0.04, yP + 4.4, 8.04, { ns: 1 });
    box('plain', x + 0.04, yP + 3.5, 7.99, x + 1.05, yP + 4.25, 8.01, { ns: 1, c: fc[i] });
  }
}

// ---------- 交龍館（平成 19 年完成。1 階：玄関ホールと昇降口／2 階：学習室／3 階：安田ホール） ----------
// 写真（中庭・東門から）：中庭の西のつきあたりに建つ、丸い屋根の 3 階建て。正面は東向き。
//  ・正面には打ち放しコンクリートの太い柱が 3 本（南の角・まんなか・北の角）、地面から 3 階のバルコニーの下まで 2 層ぶん立つ
//  ・1 階は柱の奥に引っこんだ玄関（ガラスの扉は、まんなかの柱の右手）。柱と玄関の間は通り抜け
//  ・南の間には、建物の中に入りこんだ外階段（手前の地面から奥へ向かって 2 階へ上がる）。2 階は部屋の前に横桟の手すりの通路
//  ・3 階は横に長い窓と、横桟の手すりのバルコニー。その上の壁のまんなかに校章が 2 つ並ぶ（左が高校章、右が中学校章）
//  ・北の面ぞいにも 2 階へ上がる外階段があり、奥で 2号館と 2・3 階の渡り廊下でつながる。北の角の前に、柱の上の箱形の時計
// 奥（西）は、1号館と本館をつなぐ渡り廊下（x 88..92）に接していて、2・3 階はそこからも出入りする。
// 部屋の中の割り付け（学習室の並び、ラウンジ、吹き抜け）は写真にないので、想像で補っている
// 公式の外形（基盤地図情報）では、交龍館は x 94.9..113.2（屋根の張り出しをふくめて約 18m）、z -6.5..5.9。本館の北の面のすぐ前で、西は連絡部に接する。
// この関数の中の座標は、西の壁が x = 92、南北が z -10.5..2。buildKoryu2 が、いまの位置（西の壁 x 94.5、z -6.5..6）へ平行移動して置く。L = 写真から起こした最初の作りより、東西にのばした長さ
function buildKoryu2() { place(KO.dx, KO.dz, 0, buildKoryuIn); }
function buildKoryuIn() {
  const L = KO.len, BL = KO.brx, b = '交龍館', X0 = 92, XM = 98 + L, XW = 100 + L, XR = 102.5 + L, XK = 104.3 + L, X3 = 104 + L, XC = 105.3 + L, XB = 106 + L;
  const Z0 = -10.5, Z1 = 2.0, ZM = -4.25, ZL = -1.1, ZS0 = -1.0, ZS1 = 0.6, ZD = -7.4, ZN = Z0 - 1.2, ZB2 = -12.9 - KO.dz;      // ZB2 = 2号館の南の面（渡り廊下の着く所）。BL = 渡り廊下の位置
  const y1 = FY(1), y2 = FY(2), y3 = FY(3), E = { e: 150 }, I0 = { e0: 0, e1: 0 };
  const CONC = '#c6c9ca', KW = '#ece6d6', SL = '#b4b9bc';
  setExp(0);
  // ---- 1 階：奥が玄関ホール（ギャラリー）、手前は柱だけの通り抜け ----
  floorRect(X0, Z0, XW, ZL, y1, 'corr', { c: '#e9e4d6' }); floorRect(XW, Z0, XB - 0.1, Z1, y1, 'conc', { et: 205 });
  const xs = straightStairs('x-', XK, ZS0, ZS1, y1, y2, { fill: 1, rise: 0.18, run: 0.28, e: 210 });   // 南の間の外階段（上がりきる所の x を返す）
  for (const z of [ZS0 + 0.03, ZS1 - 0.03]) {                                                    // ななめの手すり（写真では、濃い色の面材と笠木）
    quad3('plain', [XK, y1 + 0.12, z, xs, y2 + 0.12, z, xs, y2 + 1.05, z, XK, y1 + 1.05, z], { c: '#4b5157', e: 200 });
    quad3('plain', [XK, y1 + 0.12, z, XK, y1 + 1.05, z, xs, y2 + 1.05, z, xs, y2 + 0.12, z], { c: '#4b5157', e: 200 });
    quad3('plain', [XK, y1 + 1.05, z - 0.04, xs, y2 + 1.05, z - 0.04, xs, y2 + 1.05, z + 0.04, XK, y1 + 1.05, z + 0.04], { c: '#9aa0a5', e: 220 });
    solid(xs, y1, z - 0.03, XK, y2 + 1.1, z + 0.03);
  }
  wall('x', Z0, X0, XW, y1, WH, 'ext', [Wn(95, 3.2, 0.9, 2.4), Wn(99.6, 3.2, 0.9, 2.4)], E);
  wall('z', X0, Z0, 0, y1, WH, 'ext', [D(-1.95, 1.2)], { e: 150, e1: 0 });                        // 奥の通り抜け（1号館と本館の間）へ出る扉
  wall('z', X0, 0, Z1, y1, WH, 'ext', [], { e: 150, e0: 0 });
  wall('x', ZL, X0, XW, y1, WH, 'ext', [], E);                                                    // 玄関ホールの南の壁（この南は、エレベーターと階段）
  wall('x', Z1, X0, xs, y1, WH, 'ext', [], E); wall('z', xs, ZL, Z1, y1, WH, 'ext', [], E);
  wall('z', XW, Z0, ZL, y1, WH, 'ext', [Wn(-9.1, 2.2, 0.3, 2.6), D(-6.6, 2.6, 2.5), Wn(-3.5, 3.0, 0.3, 2.6)], { e: 225 });   // 玄関（ガラスの面。扉はまんなかの柱の右手）
  for (const z of [Z0 + 0.55, ZM, Z1 - 0.55]) {                                                   // 正面の太い柱（地面から 3 階の下まで）と、石張りの根もと
    box('ext', XC - 0.4, 0, z - 0.4, XC + 0.4, y3 - 0.5, z + 0.4, { c: CONC, e: 255 });
    box('ext', XC - 0.52, 0, z - 0.52, XC + 0.52, 0.55, z + 0.52, { c: '#b5b1a8', e: 255 });
  }
  room('玄関ホール', b, 1, X0, Z0, XW, ZL, y1, { info: 'みんなの作品を かざった、ギャラリーがある' });
  room('昇降口', b, 1, XW, Z0, XB - 0.1, Z1, y1, { info: '交龍館の正面。太い柱の奥が玄関で、左手の階段から2階へ上がれる' });
  // ギャラリー：西の壁に大きな絵が 2 枚（黒い額と金の額）、あいだに小さな額。まるい赤いソファが 3 つ
  const QUV = q => ({ u0: (q % 2) * 0.5, u1: (q % 2) * 0.5 + 0.5, v0: (q >> 1) * 0.5, v1: (q >> 1) * 0.5 + 0.5 });
  const frame = (za, zb, ya, yb, c, q) => { box('plain', X0 + 0.1, y1 + ya - 0.1, za - 0.1, X0 + 0.14, y1 + yb + 0.1, zb + 0.1, { c, ns: 1 }); vquad('paint', 'x', X0 + 0.15, za, zb, y1 + ya, y1 + yb, 1, QUV(q), { e: 0 }); };
  frame(-9.7, -7.6, 0.75, 2.95, '#1c1c1c', 0); frame(-6.9, -6.3, 1.45, 2.3, '#3a2c1c', 2); frame(-5.6, -3.0, 0.7, 3.0, '#b8963c', 1);
  for (const [x, z] of [[94.7, -8.6], [95.6, -6.3], [94.7, -3.9]]) drum(x, z, 0.85, y1, y1 + 0.42, '#e0684c');
  box('wood', 97.0, y1, -10.25, 97.5, y1 + 2.7, -9.75, { c: '#c9a36b' }); box('plain', 96.9, y1 + 1.75, -9.74, 97.6, y1 + 2.2, -9.7, { c: '#1b2a3a', ns: 1 });     // 木の柱とモニター
  box('plain', 92.5, y1, -10.3, 94.3, y1 + 0.95, -9.85, { c: '#3a3028', skip: 2 }); box('plain', 92.5, y1 + 0.95, -10.3, 94.3, y1 + 1.85, -9.85, { c: '#cfe3ea', skip: 2 });   // 展示ケース
  box('metal', 95.4, y1, ZL - 0.16, 96.6, y1 + 2.2, ZL - 0.11, { ns: 1, c: '#c9ced3' }); sign('EV', 96.0, y1 + 2.5, ZL - 0.12, 'z-', 0.24);                              // エレベーターの扉（南の壁）
  for (const [x, z] of [[92.75, -7], [97.6, -7], [95, -9.9], [95, -3.2], [98.9, -3.6], [98.9, -8.8], [101.9, -3.6], [101.9, -8.8]]) box('lamp', x - 0.35, y1 + WH - 0.06, z - 0.35, x + 0.35, y1 + WH - 0.01, z + 0.35, { ns: 1, skip: 1, c: '#fffdf0' });   // 吹き抜けの下をさけて、天井の灯り
  sign('交龍館', XW + 0.12, y1 + 1.75, -4.75, 'x+', 0.34);                                        // 玄関のわきの館名
  box('wood', XW + 0.25, y1, -3.9, XW + 0.7, y1 + 0.42, -2.1, { c: '#8a6b47', skip: 2 });          // 玄関の前のベンチ
  box('plain', XW + 0.2, y1, -9.9, XW + 0.6, y1 + 0.75, -9.2, { c: '#6f757a', skip: 2 });          // かさ立て
  hedge(xs + 0.3, ZS1 + 0.25, XK - 0.3, Z1 - 0.2, y1, y1 + 0.55); sotetsu(101.6 + L, 1.35, 0.8);   // 階段の南の植えこみ
  // ---- 2 階：学習室 A・B（北の間の正面）とラウンジ。ラウンジの床の一部は吹き抜けで、下の玄関ホールが見える ----
  const VX0 = 93.5, VX1 = 96.5, VZ0 = -9.0, VZ1 = -5.0;
  floorRect(X0, Z0, XM, VZ0, y2, 'corr'); floorRect(X0, VZ1, XM, Z1, y2, 'corr'); floorRect(X0, VZ0, VX0, VZ1, y2, 'corr'); floorRect(VX1, VZ0, XM, VZ1, y2, 'corr');
  for (const [ax, cc, a0, a1] of [['x', VZ0, VX0, VX1], ['x', VZ1, VX0, VX1], ['z', VX0, VZ0, VZ1], ['z', VX1, VZ0, VZ1]]) wall(ax, cc, a0, a1, y2, 1.1, 'wall', [], { t: 0.1, e0: 0.05, e1: 0.05 });
  floorRect(XM, Z0, XR, ZM, y2, 'woodf');                                                         // 学習室（写真では寄せ木の床）
  floorRect(XR, Z0, XK, ZM, y2, 'conc', { et: 120 }); floorRect(XM, ZM, XK, ZS0, y2, 'conc', { et: 120 }); floorRect(XM, ZS0, xs, Z1, y2, 'conc', { et: 120 });   // 正面の通路、南の間の踊り場、階段を上がりきった所
  wall('x', Z0, X0, XR, y2, WH, 'ext', [Wn(95, 3), D(BL, 1.3)], E);                                         // 北：2号館への渡り廊下に出る扉
  wall('x', Z1, X0, XM, y2, WH, 'ext', [Wn(95, 3)], E);
  wall('z', X0, Z0, 0, y2, WH, 'ext', [Wn(-6.8, 2.6)], { e: 150, e1: 0 });
  wall('z', XM, Z0, ZM, y2, WH, 'wall', [D(-9.0, 1.2), D(-5.8, 1.2)]);                            // ラウンジと学習室の間
  wall('z', XM, ZM, Z1, y2, WH, 'ext', [D(-2.7, 1.6), O(-0.2, 1.5, 2.5)], { e: 150, e0: 0 });     // ラウンジから、踊り場と外階段へ
  wall('x', ZD, XM, XR, y2, WH, 'wall', [], I0);
  wall('x', ZM, XM, XR, y2, WH, 'ext', [Wn(100.25 + L, 2.4)], { e: 150, e0: 0 });
  wall('z', XR, Z0, ZM, y2, WH, 'ext', [Wn((Z0 + ZD) / 2, 2.2), Wn((ZD + ZM) / 2, 2.2)], E);       // 学習室の正面の窓（通路ごしに中庭が見える）
  slats('z', XK - 0.04, Z0, ZS0, y2, 1.1, SL); slats('x', ZS0 - 0.04, xs, XK, y2, 1.1, SL);       // 通路の手すり、階段の吹き抜けのへり
  slats('z', xs + 0.02, ZS1, Z1, y2, 1.1, SL); slats('x', Z1 - 0.04, XM + 0.1, xs, y2, 1.1, SL); slats('x', Z0 + 0.04, XR, XK, y2, 1.1, SL);
  room('学習室B', b, 2, XM, Z0, XR, ZD, y2, { info: '少人数用の学習室' }); room('学習室A', b, 2, XM, ZD, XR, ZM, y2, { info: '少人数用の学習室' });
  room('ラウンジ', b, 2, X0, Z0, XM, Z1, y2, { pass: 1 });
  sign('学習室B', XM - 0.12, y2 + 2.5, -9.0, 'x-', 0.24); sign('学習室A', XM - 0.12, y2 + 2.5, -5.8, 'x-', 0.24);
  for (const [za, zb] of [[Z0, ZD], [ZD, ZM]]) {
    lamp(XM, za, XR, zb, y2);                                                                     // 写真：白い 2 人がけの机と黒いいすが、ホワイトボードに向かって並ぶ
    for (const zr of [za + 1.1, za + 2.15]) for (const xt of [99.0 + L, 100.5 + L]) {
      table(xt, zr - 0.25, xt + 1.5, zr + 0.25, y2, 0.72, '#efede8', 'plain');
      for (const dx of [0.38, 1.12]) chairB(xt + dx, zr + 0.5, y2, 'z-');
    }
    box('plain', 99.1 + L, y2 + 0.9, za + 0.11, 101.9 + L, y2 + 2.1, za + 0.15, { ns: 1, c: '#f7f7f2' });                    // ホワイトボード（北の壁）
  }
  lamp(X0, Z0, XM, ZM, y2); lamp(X0, ZM, XM, Z1, y2);
  // ---- 3 階：安田ホール（丸い天井の多目的スペース。長机が並ぶ） ----
  floorRect(X0, Z0, X3, Z1, y3, 'corr', { c: '#aab2bc' });
  wall('z', X3, Z0, Z1, y3, WH, 'ext', [D(Z0 + 0.85, 1.0, 2.2), ...wins(Z0 + 1.5, Z1, 3, 3.4, 0.45, 2.75)], E);   // 正面の、横に長い窓。北の端に、バルコニーへ出る扉
  wall('z', X0, Z0, 0, y3, WH, 'ext', wins(Z0, 0, 2, 3.4, 0.9, 2.7), { e: 150, e1: 0 });
  wall('x', Z0, X0, X3, y3, WH, 'ext', [Wn(95.2, 3, 0.9, 2.5), D(BL, 1.3), ...wins(BL + 1.4, X3, 2, 2.2, 0.9, 2.5)], E);
  wall('x', Z1, X0, X3, y3, WH, 'ext', wins(X0, X3, 4, 3, 0.9, 2.5), E);
  room('学習ホール', b, 3, X0, Z0, X3, Z1, y3, { info: '放課後に自習ができる多目的スペース' });
  for (let i = 0; i < 7; i++) for (let j = 0; j < 5; j++) {                                       // 写真：白い 2 人がけの机と黒いいすが、黒板（東の窓の前）に向かって並ぶ
    const tx = 94.6 + i * 1.45, tz = Z0 + 1.35 + j * 2.0;
    table(tx, tz, tx + 0.5, tz + 1.5, y3, 0.72, '#efede8', 'plain');
    for (const dz of [0.38, 1.12]) chairB(tx - 0.32, tz + dz, y3, 'x+');
  }
  for (const z of [-7.6, -1.9]) { box('board', X3 - 1.5, y3 + 0.75, z - 1.1, X3 - 1.45, y3 + 1.95, z + 1.1, { ns: 1 }); box('metal', X3 - 1.52, y3, z - 1.1, X3 - 1.43, y3 + 0.75, z - 1.04, { ns: 1 }); box('metal', X3 - 1.52, y3, z + 1.04, X3 - 1.43, y3 + 0.75, z + 1.1, { ns: 1 }); }   // 移動式の黒板
  for (const x of [94.5, 98, 101.5, 105]) box('lamp', x - 0.08, y3 + WH + 0.4, Z0 + 1.5, x + 0.08, y3 + WH + 0.45, Z1 - 1.5, { ns: 1, skip: 1, c: '#fffdf0' });
  sign('学習ホール', X0 + 0.12, y3 + 2.6, -2.4, 'x+', 0.3);
  floorRect(X3, Z0 - 0.4, XB, Z1 + 0.4, y3, 'conc', { et: 255, th: 0.5 });                        // 3 階の正面のバルコニー（横桟の手すりが側面にも回る）。柱がこれを支える
  slats('z', XB - 0.04, Z0 - 0.4, Z1 + 0.4, y3, 1.15, SL); slats('x', Z0 - 0.36, X3, XB - 0.04, y3, 1.15, SL); slats('x', Z1 + 0.36, X3, XB - 0.04, y3, 1.15, SL);
  // 柱の下（通り抜け・通路・外階段の上）の天井は外に開いているので、外の明るさで描く（床の裏は、そのままだと部屋の中の暗さになる）
  for (const [xa, za, xb, zb, yy] of [[XW, Z0, XK, ZM, y2 - 0.3], [XW, ZM, XK, ZS0, y2 - 0.3], [XR, Z0, X3, ZM, y3 - 0.3], [XM, ZM, X3, Z1, y3 - 0.3]]) box('ceil', xa + 0.1, yy - 0.02, za + 0.1, xb - 0.02, yy, zb - 0.1, { ns: 1, skip: 1, e: 220 });
  box('ceil', X3, y3 - 0.52, Z0 - 0.38, XB - 0.02, y3 - 0.5, Z1 + 0.38, { ns: 1, skip: 1, e: 215 });
  // ---- 丸い屋根（正面から見ると、まんなかが高い浅い弧。東へ大きく張り出す）と、その下の壁 ----
  setExp(255);
  const yE = y3 + WH, yU = vault(X0 + 0.05, XB + 0.8, Z0 - 0.9, Z1 + 0.9, yE, 1.5, 0.22, 'roofw', '#b3b9be', '#cfd3d5');
  gableX(X3 + 0.1, Z0, Z1, yE, yU, 1, KW); gableX(X0 - 0.1, Z0, 0, yE, yU, -1, KW, 255);
  gableX(X3 - 0.1, Z0, Z1, yE, yU, -1, '#d9a45f'); gableX(X0 + 0.1, Z0, Z1, yE, yU, 1, '#d9a45f', 0);        // 部屋の中から見た妻壁（写真では、丸い天井の下の壁が黄土色）
  for (const z of [Z0, Z1]) quad3('ext', [X0, yE, z, X0, yU(z), z, X3, yU(z), z, X3, yE, z], { c: KW, e: 200 });   // 軒の下のすき間をふさぐ
  pic('embHi', X3 + 0.13, yE + 0.5, ZM + 0.56, 'x+', 0.92); pic('embMi', X3 + 0.13, yE + 0.5, ZM - 0.56, 'x+', 0.92);   // 正面の校章（左が高校章、右が中学校章）
  // ---- 北の面ぞいの外階段（地面から 2 階へ、奥へ向かって上がる）と、2号館との渡り廊下（2・3 階。c_school1.js の BR と同じ位置） ----
  const xn = straightStairs('x-', 104.5 + L, ZN, Z0 - 0.1, 0, y2, { rail: 1, rise: 0.18, run: 0.28 });
  floorRect(BL + 0.7, ZN, xn, Z0 - 0.1, y2, 'conc', { et: 200 }); slats('x', ZN + 0.03, BL + 0.7, xn, y2, 1.1, SL);
  for (const y of [y2, y3]) {
    floorRect(BL - 0.7, ZB2, BL + 0.7, Z0 - 0.1, y, 'conc', { et: 200 });
    wall('z', BL - 0.7, ZB2, Z0 - 0.1, y, 1.15, 'ext', [], { t: 0.12, e0: 0, e1: 0, c: KW });
    wall('z', BL + 0.7, ZB2, y === y2 ? ZN : Z0 - 0.1, y, 1.15, 'ext', [], { t: 0.12, e0: 0, e1: 0, c: KW });
  }
  // ---- 北の角の前に立つ時計（細い柱の上の箱形の時計）、若い木、柱の前のソテツ ----
  box('metal', 106.63 + L, 0, -11.77, 106.77 + L, 4.75, -11.63, { c: '#8a8478' });
  box('plain', 106.26 + L, 4.75, -12.14, 107.14 + L, 5.63, -11.26, { c: '#c9b891', ns: 1 });
  pic('clockF', 107.15 + L, 5.19, -11.7, 'x+', 0.8); pic('clockF', 106.7 + L, 5.19, -11.25, 'z+', 0.8); pic('clockF', 106.25 + L, 5.19, -11.7, 'x-', 0.8);
  sapling(110.5 + L, -9.6, 4.4);
  box('conc', 106.75 + L, 0, -2.65, 107.65 + L, 0.35, -1.75, { c: '#bdb7aa' }); sotetsu(107.2 + L, -2.2, 0.8);
  gpatch(X0, ZB2 - 0.1, 108 + L, Z1 + 1.5, 'pave', '#cfc8ba');                                   // 建物のまわりと、2号館との間の舗装
  warp('交龍館', 110 + L, 0, -4.2, -90);
}

// ---------- 中庭（交龍館と東門の間）と東門 ----------
// 写真：四角い石を敷いた中庭。2号館の側に、木のテーブルとベンチ、若い木、鉢植えの花、低い生け垣。本館の側に、とめた車。
// 門は東の道に面し、右手（北）の白い塀に校名の表札と横桟の飾り、その右の黒い柵に「事務室」の案内（左向きの矢印の形）、柵の内側に大きな木
function buildCourt() {
  // 公式の外形：中庭は、2号館（南の面 z -13）と本館（北の面 z 7.5）の間。西のつきあたりが交龍館、東の端（x = EASTX）が道に面した門
  const GX = EASTX;
  setExp(255);
  gpatch(110, -13, GX, HON.dz, 'pave', '#d3cabb');                                               // 中庭の舗装
  gpatch(116, -8.2, 141, 2.6, 'pave', '#c9b9a6');                                                // まんなかの、色のちがう舗装（四角い石）
  picnic(120.4, -9.4); picnic(123.6, -9.4); picnic(122.0, -7.2);                                 // 2号館の側の、木のテーブルとベンチ
  for (const x of COURT_BENCH) { box('wood', x, 0, -11.6, x + 2, 0.45, -11.0, { c: '#9a6b3c', skip: 2 }); }   // 2号館の壁ぎわのベンチ（ねこのいるベンチ）
  sapling(126.2, -9.3, 4.0); sapling(135, -3.2, 3.6);
  for (let i = 0; i < 6; i++) { const x = 118.2 + (i % 3) * 0.55, z = -6.2 + (i > 2 ? 0.55 : 0); pottedPlant(x, z, 0, 1.15, [[255, 176, 204], [255, 236, 150], [246, 246, 250]][i % 3]); solid(x - 0.14, 0, z - 0.14, x + 0.14, 0.4, z + 0.14); }   // 鉢植えの花
  for (const [xa, xb] of [[118.2, 127.2], [131.2, 143.5]]) hedge(xa, -12.45, xb, -11.85, 0, 0.6);   // 2号館ぞいの低い生け垣
  parkedCar(118, HON.dz - 1.9, '#f2f2f2'); parkedCar(124, HON.dz - 1.9, '#c9ced3');              // 本館ぞいにとめた車
  hedge(140, HON.dz - 2.4, 148.4, HON.dz - 0.6, 0, 1.0, { sz: 0.5, c: [76, 136, 66], fl: [255, 170, 200] });                 // 本館の側（門の近く）の植えこみ。本館の北東に張り出した WC の東
  // 東門（東の塀の、z -9.4..-1.6 があいている）
  for (const z of [-9.4, -1.6]) { box('ext', GX - 0.28, 0, z - 0.28, GX + 0.28, 1.7, z + 0.28, { c: '#f4f1e8' }); box('plain', GX - 0.1, 1.7, z - 0.1, GX + 0.1, 1.95, z + 0.1, { c: '#6f757a', ns: 1 }); }   // 白い門柱と、上の小さな灯り
  box('ext', GX - 0.18, 0, -13, GX + 0.18, 1.45, -9.68, { c: '#f8f5ec' });                       // 表札のある白い塀
  box('plain', GX + 0.19, 0.5, -10.9, GX + 0.22, 1.15, -9.95, { c: '#3a3d40', ns: 1 });          // 表札（濃い色の板に 2 行の校名）
  sign('玉龍学園中等部', GX + 0.225, 0.98, -10.42, 'x+', 0.2, 4); sign('玉龍学園高等部', GX + 0.225, 0.7, -10.42, 'x+', 0.2, 4);
  for (let k = 0; k < 7; k++) box('plain', GX + 0.19, 0.42 + k * 0.13, -12.75, GX + 0.24, 0.5 + k * 0.13, -11.25, { c: '#9a9d9f', ns: 1 });   // 表札のとなりの、横桟の飾り
  netFence('x', GX, -24.5, -13, 0, 2.0); netFence('x', GX, -13, -9.68, 1.45, 2.0); solid(GX - 0.1, 2.0, -24.5, GX + 0.1, 16, -9.68);   // 黒い柵（塀の上と、その北）
  sign('← 事務室', GX + 0.06, 1.72, -14.2, 'x+', 0.34, 5); sign('← 事務室', GX - 0.06, 1.72, -14.2, 'x-', 0.3, 5);
  box('plain', GX + 0.5, 0, -12.8, GX + 1.1, 0.3, -10.0, { c: '#e8e4d8', skip: 2 }); hedge(GX + 0.52, -12.78, GX + 1.08, -10.02, 0.3, 0.72, { ns: 1, sz: 0.34, fl: [255, 158, 196] });   // 表札の前の花
  tree(GX - 2.7, -16.2, 2.2);                                                                    // 門のわき（柵の内側）の大きな木
  room('東門', '屋外', 1, GX - 4, -10, ROADX1, -1, 0, { info: '中庭の東の端にある門。校名の表札がある。門の前は、南北に通る道' });
  warp('東門', GX + 3, 0, -5.5, -90);
}
const COURT_BENCH = [115, 128];            // 中庭の、2号館の壁ぎわのベンチの西の端（x）。ねこと、お弁当のベンチ（e2_seishun.js）
const ROADX1 = 157.5;                      // 東の道の、東の縁

// ---------- 第1体育館の正面（グラウンドの側）：北の張り出し、大階段、アーチの列、南の階段、テラスの屋根、大屋根 ----------
// 写真（高台からの全景、グラウンドぞいの通路から）：
//  ・建物の北西に 2 階の高さの張り出し（下はアーチ形の開口）。そこから南へ、手すりが 3 本の幅の広い階段が通路へ下りる
//  ・その南に、タイル張りの台に立つ丸柱が南北に並び、下の端が弧になったコンクリートの梁でつながる。梁は建物の側へも渡る
//  ・さらに南に、第2体育館の側へ上がる階段
//  ・2 階のテラスには、柱で支えた青緑の屋根（下屋）がかかり、その上にアリーナの大きな窓、いちばん上に 2 段になった青緑の大屋根
// buildGym1（d_school2.js）の中から呼ぶ
const GYM_GREEN = '#7ccabd';
function hipRoof(x0, z0, x1, z1, yb, x2, z2, x3, z3, yt, c) {      // 下の四角（x0..x1, z0..z1、高さ yb）から、上の四角（x2..x3, z2..z3、高さ yt）へすぼまる屋根
  const o = { c, e: 255 };
  quad3('roofw', [x0, yb, z0, x0, yb, z1, x2, yt, z3, x2, yt, z2], o); quad3('roofw', [x1, yb, z1, x1, yb, z0, x3, yt, z2, x3, yt, z3], o);
  quad3('roofw', [x1, yb, z0, x0, yb, z0, x2, yt, z2, x3, yt, z2], o); quad3('roofw', [x0, yb, z1, x1, yb, z1, x3, yt, z3, x2, yt, z3], o);
}
function gymFront(y2, HA, ZA, ZE) {
  const C = '#d9d5cb', W = '#e9e4d6', save = EXP;
  const X0 = GYM.x0, X1 = GYM.x1, ZN = GYM.z0, TX = GYM.tx, PX = GYM.px, PZ = GYM.pz;
  setExp(255);
  // 北の張り出し（テラスの北西。x PX..TX、z ZN..PZ）。西の面の下は、アーチ形の開口が 3 つ
  floorRect(PX, ZN, TX, PZ, y2, 'conc', { et: 255 });
  wall('z', PX, ZN, PZ, y2, 1.15, 'ext', [], { e0: 0, e1: 0 }); wall('x', ZN, PX, TX, y2, 1.15, 'ext', [O(PX + 4.0, 3.2)], { e0: 0, e1: 0 });   // 北の手すり壁は、ヒマラヤスギのわきからの短い階段の所があいている
  wall('x', PZ, PX, PX + 1.6, y2, 1.15, 'ext', [], { e0: 0, e1: 0 });
  const za = [ZN + 0.4, ZN + 3.6, ZN + 6.8, PZ - 0.4];
  for (const z of za) box('conc', PX + 0.05, 0, z - 0.3, PX + 0.65, y2 - 0.3, z + 0.3, { c: C });
  for (let k = 0; k < 3; k++) archBeam('z', PX + 0.35, za[k], za[k + 1], y2 - 0.3, 1.25, 0.45, 0.5, C);
  for (const z of [za[0], za[3]]) box('conc', TX - 0.6, 0, z - 0.3, TX, y2 - 0.3, z + 0.3, { c: C });
  // 大階段（張り出しの南の端から、南へ下りる。まんなかにも手すり）
  const NS = Math.round(y2 / 0.15);                                                             // 段の数（写真では 30 段あまり）
  for (const [xa, xb] of [[PX + 1.6, PX + 3.8], [PX + 3.8, TX]]) straightStairs('z-', PZ + NS * 0.3, xa, xb, 0, y2, { fill: 1, rail: 1 });
  // アーチの列（丸柱は、階段の下り口から南へ 3 本）
  const yT = y2 + 1.3, xc = PX + 0.7, zs = [PZ + 8.6, PZ + 15.2, PZ + 21.8];
  for (const z of zs) {
    box('conc', xc - 0.9, 0, z - 0.9, xc + 0.9, 0.8, z + 0.9, { c: '#cbbba8' });                // タイル張りの台
    col8(xc, z, 0.45, 0.8, yT - 0.6, 'conc', C, 255);
    rbox('metal', xc, z, 0.5, 0.5, yT - 2.0, yT - 1.9, Math.PI / 8, { c: '#8d9296' });          // 柱に巻いた金物
    archBeam('x', z, xc, TX + 0.2, yT, 1.4, 0.7, 0.5, C);                                       // 建物の側へ渡る梁
  }
  archBeam('z', xc, zs[0], zs[1], yT, 1.5, 0.75, 0.55, C); archBeam('z', xc, zs[1], zs[2], yT, 1.5, 0.75, 0.55, C);
  // 南の階段（第2体育館の側へ上がる）と、その上の踊り場
  const ze = straightStairs('z+', ZE - 1.1 - NS * 0.3, TX - 2.6, TX, 0, y2, { fill: 1, rail: 1 });
  floorRect(TX - 2.6, ze, TX, ZE, y2, 'conc', { et: 255 });
  wall('z', TX - 2.6, ze, ZE, y2, 1.15, 'ext', [], { e0: 0, e1: 0 }); wall('x', ZE, TX - 2.6, TX, y2, 1.15, 'ext', [], { e1: 0 });
  box('ext', TX - 2.6, 0, ze, TX, y2 - 0.3, ZE, { c: W });                                      // 踊り場の下（物置）
  // テラスの柱（下は地面から、上は屋根まで）と、青緑の下屋
  const yL0 = y2 + 3.25, yL1 = y2 + 4.15, xl = TX - 0.5, zn = ZN - 0.6, zz = ZE + 0.6, nc = Math.round((ZE - ZN - 1.2) / 6.2);
  for (let k = 0; k <= nc; k++) {
    const z = ZN + 0.6 + (ZE - ZN - 1.2) * k / nc;
    box('ext', TX + 0.1, 0, z - 0.3, TX + 0.7, y2 - 0.3, z + 0.3, { c: W });
    box('ext', TX + 0.15, y2, z - 0.25, TX + 0.65, yL0 + 0.25, z + 0.25, { c: W });
  }
  quad3('roofw', [xl, yL0, zn, xl, yL0, zz, X0, yL1, zz, X0, yL1, zn], { c: GYM_GREEN, e: 255 });
  quad3('ceil', [xl, yL0 - 0.14, zn, X0, yL1 - 0.14, zn, X0, yL1 - 0.14, zz, xl, yL0 - 0.14, zz], { e: 110 });
  quad3('roofw', [xl, yL0 - 0.14, zn, xl, yL0 - 0.14, zz, xl, yL0, zz, xl, yL0, zn], { c: '#d9ded9', e: 255 });
  hrec(xl, zn, X0, zz, yL0 + (XF ? XF.oy : 0)); gvRec(xl, yL0 + 0.3 + (XF ? XF.oy : 0), zn, X0, yL0 + 0.7 + (XF ? XF.oy : 0), zz);      // 明るさの立体地図にも、屋根があると知らせる
  // 大屋根：青緑の寄棟が 2 段（下の段の上に、小さな壁をはさんで上の段）。上空写真では、上の段は東西 24m・南北 36m ほどで、南北に棟が通る
  const yR = y2 + HA + 0.35, UX0 = X0 + 11, UX1 = X1 - 11, UZ0 = ZN + 9, UZ1 = ZE - 11.5, xm = (UX0 + UX1) / 2;
  box('roofw', X0 - 1.2, yR - 0.3, ZN - 1.2, X1 + 1.2, yR, ZE + 1.2, { ns: 1, c: '#d9ded9' });   // 軒
  box('ext', X0, y2 + FH, ZA, X1, yR - 0.3, ZE, { ns: 1, skip: 3, c: W });                       // 南の部分（教官室・器具庫）の上の壁
  hipRoof(X0 - 1.2, ZN - 1.2, X1 + 1.2, ZE + 1.2, yR, UX0, UZ0, UX1, UZ1, yR + 6.0, GYM_GREEN);  // 写真では、屋根の高さが壁の高さと同じくらいある
  box('ext', UX0 + 0.3, yR + 5.9, UZ0 + 0.3, UX1 - 0.3, yR + 6.9, UZ1 - 0.3, { ns: 1, c: W, skip: 3 });   // 上の段：換気・採光の部分
  hipRoof(UX0 - 0.5, UZ0 - 0.5, UX1 + 0.5, UZ1 + 0.5, yR + 6.9, xm - 0.4, UZ0 + 8, xm + 0.4, UZ1 - 8, yR + 9.7, GYM_GREEN);
  hquad('roofw', xm - 0.4, UZ0 + 8, xm + 0.4, UZ1 - 8, yR + 9.7, { c: GYM_GREEN, e: 255 });
  EXP = save;
}

// ---------- 第2体育館の屋根と、グラウンドの側の面の窓（buildGym2 の中の座標。x 158..186 が南→北、z 44 がグラウンドの側） ----------
// 写真：青緑の屋根。グラウンドの側の面は、まんなかに緑の 5 本のすじ模様と校章、その両わきに窓が 3 段
function gym2Roof(y2, HA) {
  const W = '#e9e4d6', yR = y2 + HA + 0.35, xm = 172, yt = yR + 4.4, save = EXP;
  setExp(255);
  box('roofw', 156.8, yR - 0.3, 42.8, 187.2, yR, 77.2, { ns: 1, c: '#d9ded9' });               // 軒
  box('ext', 180, y2 + FH, 44, 186, yR - 0.3, 76, { ns: 1, skip: 3, c: W });                    // 北の部分（WC・器具庫）の上の壁
  const zg = 46, ys = yR + 1.4, sx = 1.4 * (xm - 156.8) / (yt - yR), G = { c: GYM_GREEN, e: 255 };
  quad3('roofw', [156.8, yR, zg, 156.8, yR, 77.2, xm, yt, 77.2, xm, yt, zg], G);
  quad3('roofw', [187.2, yR, 77.2, 187.2, yR, zg, xm, yt, zg, xm, yt, 77.2], G);
  quad3('roofw', [187.2, yR, 42.8, 156.8, yR, 42.8, 156.8 + sx, ys, zg, 187.2 - sx, ys, zg], G);                    // グラウンドの側に回る低い屋根
  quad3('roofw', [156.8, yR, 42.8, 156.8, yR, zg, 156.8 + sx, ys, zg, 156.8 + sx, ys, zg], G);
  quad3('roofw', [187.2, yR, zg, 187.2, yR, 42.8, 187.2 - sx, ys, zg, 187.2 - sx, ys, zg], G);
  quad3('ext', [187.2 - sx, ys, zg, 156.8 + sx, ys, zg, xm, yt, zg, xm, yt, zg], { c: W, e: 255 });                 // その上の三角の妻
  quad3('ext', [156.8, yR, 76.6, 187.2, yR, 76.6, xm, yt, 76.6, xm, yt, 76.6], { c: W, e: 255 });
  for (const xa of [158.6, 163.0, 176.2, 181.4]) {                                              // まんなかの段の窓（すじ模様の両わき）
    box('plain', xa - 0.08, y2 + 0.72, 43.84, xa + 3.28, y2 + 2.28, 43.9, { c: '#f4f4f0', ns: 1 });
    box('plain', xa, y2 + 0.8, 43.8, xa + 3.2, y2 + 2.2, 43.86, { c: '#3d4c5c', ns: 1 });
    for (let k = 1; k < 4; k++) box('plain', xa + k * 0.8 - 0.03, y2 + 0.8, 43.78, xa + k * 0.8 + 0.03, y2 + 2.2, 43.82, { c: '#f4f4f0', ns: 1 });
  }
  EXP = save;
}

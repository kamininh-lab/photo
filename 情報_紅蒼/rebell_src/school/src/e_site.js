'use strict';
// ============================================================
//  e_site.js : グラウンド・第2グラウンド・門・小さな建物・木・周囲の景色
// ============================================================
// 地面をパッチ（芝・舗装など）で塗り分けて敷く。重なりを作らないので遠くでもちらつかない。
function groundTiles(X0, Z0, X1, Z1, y, defM, patches) {
  const xs = new Set([X0, X1]), zs = new Set([Z0, Z1]);
  for (const p of patches) {
    for (const v of [p.x0, p.x1]) if (v > X0 && v < X1) xs.add(v);
    for (const v of [p.z0, p.z1]) if (v > Z0 && v < Z1) zs.add(v);
  }
  const xa = [...xs].sort((a, b) => a - b), za = [...zs].sort((a, b) => a - b);
  for (let j = 0; j < za.length - 1; j++) {
    const zc = (za[j] + za[j + 1]) / 2;
    let run = null;
    const flush = () => { if (run) hquad(run.m, run.x0, za[j], run.x1, za[j + 1], y, { c: run.c, e: 255 }); run = null; };
    for (let i = 0; i < xa.length - 1; i++) {
      const xc = (xa[i] + xa[i + 1]) / 2;
      let m = defM, c, hole = false;
      for (const p of patches) if (xc > p.x0 && xc < p.x1 && zc > p.z0 && zc < p.z1) { m = p.mat; c = p.c; hole = !!p.hole; }
      const key = hole ? null : m + '|' + (c || '');
      if (run && run.key === key) { run.x1 = xa[i + 1]; continue; }
      flush();
      if (key) run = { key, m, c, x0: xa[i], x1: xa[i + 1] };
    }
    flush();
  }
}
// 網フェンス（当たり判定あり）
function netFence(ax, c, a0, a1, y0, y1, mat) {
  vquad(mat || 'fence', ax, c, a0, a1, y0, y1, 1, { u0: 0, u1: (a1 - a0), v0: 0, v1: (y1 - y0) }, { e: 255 });
  if (ax === 'x') solid(c - 0.06, y0, a0, c + 0.06, y1, a1); else solid(a0, y0, c - 0.06, a1, y1, c + 0.06);
}
// 敷地の塀
// 塀の上には見えない壁を高く立てて、階段や段差からジャンプしても外へ出られないようにする
function bwall(ax, c, a0, a1, y0) {              // y0 = 塀の足もとの高さ（低い側の地面に立つ塀は LOW）
  const y = y0 || 0;
  if (ax === 'x') box('conc', c - 0.21, y + 2.3, a0, c + 0.21, y + 2.38, a1, { ns: 1, c: '#c6c1b4' }); else box('conc', a0, y + 2.3, c - 0.21, a1, y + 2.38, c + 0.21, { ns: 1, c: '#c6c1b4' });
  if (ax === 'x') { box('conc', c - 0.15, y, a0, c + 0.15, y + 2.3, a1, { c: '#d4d0c4' }); solid(c - 0.1, y + 2.3, a0, c + 0.1, 16, a1); }
  else { box('conc', a0, y, c - 0.15, a1, y + 2.3, c + 0.15, { c: '#d4d0c4' }); solid(a0, y + 2.3, c - 0.1, a1, 16, c + 0.1); }
}
// 小さな平屋
function hut(name, bld, x0, z0, x1, z1, door, o) {
  o = o || {};
  const y = FY(1), h = o.h || 3.0;
  setExp(0);
  floorRect(x0, z0, x1, z1, y, o.floor || 'conc');
  const ops = s => door.side === s ? [D(door.at, door.w || 1.6, 2.2)] : o.win === false ? [] :
    (s === 'n' || s === 's') ? wins(x0, x1, Math.max(1, Math.round((x1 - x0) / 5)), 2.4) : wins(z0, z1, Math.max(1, Math.round((z1 - z0) / 5)), 2.4);
  wall('x', z0, x0, x1, y, h, 'ext', ops('n'), { e: 150 }); wall('x', z1, x0, x1, y, h, 'ext', ops('s'), { e: 150 });
  wall('z', x0, z0, z1, y, h, 'ext', ops('w'), { e: 150 }); wall('z', x1, z0, z1, y, h, 'ext', ops('e'), { e: 150 });
  roofRect(x0, z0, x1, z1, y + h + 0.3, o.roofC ? 'roofw' : 'roof', o.roofC);
  if (name) room(name, bld, 1, x0, z0, x1, z1, y, { info: o.info, pass: o.pass });
  if (o.type) furnish(o.type, x0, z0, x1, z1, y);
}
// ---------- 山（上空写真では敷地の西と北が森） ----------
// 「山ではない範囲」を並べ、そこからの距離で山の高さを決める。
// INSIDE_Q は「x>=a かつ z>=b」の範囲、INSIDE_R は矩形（第2グラウンドとそこへ上る道）
const INSIDE_Q = [[8, -32], [147, -78], [172, -400]];
const INSIDE_R = [[-6, -32, 8, 14], [12, -120, 24, -32], [-60, -200, 54, -120]];   // 1号館の北西の角 / 第2グラウンドへの道 / 第2グラウンド
function hillDist(x, z) {
  let d = 1e9;
  for (const q of INSIDE_Q) d = Math.min(d, Math.max(q[0] - x, q[1] - z));
  for (const r of INSIDE_R) d = Math.min(d, Math.max(r[0] - x, x - r[2], r[1] - z, z - r[3]));
  return d;
}
function hillH(x, z) {
  const d = hillDist(x, z);
  if (d <= 0) return 0;
  const k = clamp(1 - (z + 60) / 100 * 0.7, 0.3, 1);          // 南西側は低くして、夕日が山に隠れないようにする
  return (150 * (1 - Math.exp(-d / 210)) + 9 * Math.sin(x * 0.013 + 1) * Math.cos(z * 0.011) * Math.min(1, d / 70)) * k;
}
function subdiv(a, b, step) { const n = Math.max(1, Math.round((b - a) / step)), r = []; for (let i = 0; i < n; i++) r.push(a + (b - a) * i / n); return r; }
// 桜島（真東やや南）。噴煙は、空のシェーダーが描く
const SAKU = { x: 1776, y: 505, z: 1045, plume: 0.85 };

const SPAWN = { x: 79.5, y: FIELD.y, z: 117, yaw: 0 };      // 正門（低い側の地面）
const WARPS = [];
// ワープ先。y は、その場所の地面からの高さ（地面の高さは groundY で決まる）。建物の中の座標で書いたときは、世界の座標へ直す
function warp(name, x, y, z, yawDeg) { const q = xfP(x, z); WARPS.push({ name, x: q[0], y: y + groundY(q[0], q[1]), z: q[1], yaw: yawDeg * Math.PI / 180 }); }
// 背の高い塀（道が塀より高い所を通る区間。h = 足もとからの高さ）
function bwallH(ax, c, a0, a1, y0, h) {
  if (ax === 'x') { box('conc', c - 0.15, y0, a0, c + 0.15, y0 + h, a1, { c: '#d4d0c4' }); solid(c - 0.1, y0 + h, a0, c + 0.1, 16, a1); }
  else { box('conc', a0, y0, c - 0.15, a1, y0 + h, c + 0.15, { c: '#d4d0c4' }); solid(a0, y0 + h, c - 0.1, a1, 16, c + 0.1); }
}
// 屋外の配置。位置は、国土地理院の基盤地図情報（建物の外周線・道路の縁）と標高データ、OpenStreetMap、上空写真を重ねて決めた（a_core.js の「配置と地面の高さ」）。
function buildSite() {
  setExp(255);
  const F = FIELD, RC = { c: '#cbc8be' }, EX = EASTX, RX = ROADX1;
  // ---------- グラウンド（一段低い。土の面は東西 約 75m・南北 約 77m） ----------
  hquad('dirt', F.x0, F.z0, F.x1, F.z1, F.y);
  // 北側のスタンド（1号館の前から、グラウンドへ下りてくる。写真では 9 段。標高データでは、高さの差が約 4.2m、奥行きが 7m ほど）。
  // 1 段は高さ 0.42m・奥行き 0.75m で、そのままでは上がれないので、ところどころに細かい段の階段を切ってある（SL = 階段の位置）
  const NT = 9, TH = -F.y / (NT + 1), TD = 0.75, SX1 = 78, SL = [[12, 14], [30, 32], [56, 58]], sx = [F.x0, ...SL.flat(), SX1];
  for (let k = 0; k < NT; k++) for (let i = 0; i < sx.length; i += 2)
    box('conc', sx[i], F.y, F.z0 + k * TD, sx[i + 1], -(k + 1) * TH, F.z0 + (k + 1) * TD, { c: k % 2 ? '#d2cfc5' : '#c4c1b7', skip: 2 });
  for (const [xa, xb] of SL) straightStairs('z-', F.z0 + (NT + 1) * TD, xa, xb, F.y, 0, { fill: 1, rise: TH / 2, run: TD / 2 });
  // 西：グラウンドと塀の間は、木の並ぶ細い土手（校舎の地面と同じ高さ）。南の端で終わる
  box('conc', F.x0 - 0.4, F.y, F.z0, F.x0, 0.9, F.z1, RC); box('conc', 2.15, LOW, F.z1 - 0.4, F.x0, 0.9, F.z1, RC);
  netFence('x', F.x0 - 0.2, F.z0, F.z1, 0.9, 6, 'net');
  netFence('z', F.z1 + 0.2, F.x0, 66, F.y, F.y + 6, 'net');                                     // 南の辺の防球ネット（東寄りは、正門のほうへ通れる）
  const fx0 = F.x0 + 9, fx1 = F.x1 - 9, fz0 = F.z0 + NT * TD + 5, fz1 = F.z1 - 7, fy = F.y + 0.02, fxc = (fx0 + fx1) / 2, fzc = (fz0 + fz1) / 2;
  lineRect(fx0, fz0, fx1, fz1, fy, 0.12, '#ffffff'); hquad('line', fx0, fzc - 0.06, fx1, fzc + 0.06, fy);
  lineRect(fxc - 7, fzc - 7, fxc + 7, fzc + 7, fy, 0.12, '#ffffff');
  for (const gz of [fz0 + 0.2, fz1 - 0.2]) {                                                // サッカーゴール
    for (const gx of [fxc - 3.7, fxc + 3.6]) box('plain', gx, F.y, gz - 0.06, gx + 0.1, F.y + 2.44, gz + 0.06, { c: '#fafafa' });
    box('plain', fxc - 3.7, F.y + 2.34, gz - 0.06, fxc + 3.7, F.y + 2.44, gz + 0.06, { c: '#fafafa', ns: 1 });
  }
  room('グラウンド', '屋外', 1, F.x0, F.z0, F.x1, F.z1, F.y, { info: '校舎の南に広がるグラウンド。北側は階段状のスタンド' });
  // 1号館の前（スタンドの上）は、写真では低い植えこみと室外機だけ（e4_photo.js の build1Extras）

  // ---------- 高い側（1号館・本館・中庭）と低い側（グラウンド・昇降口・体育館・正門）の境目 ----------
  // グラウンドの北東の角：スタンドの東の端に階段、その東が昇降口（c_school1.js）の前
  const NSF = Math.round(-LOW / 0.15), GZ = GYM.z0;
  straightStairs('z-', F.z0 + NSF * 0.3, SX1, 79.8, LOW, 0, { fill: 1, rail: 1 });               // スタンドの東の端の階段（1号館の前 ↔ 昇降口の前）
  box('conc', 79.8, LOW, 18.5, 80, 0.9, F.z0 + NSF * 0.3, RC);                                   // 階段と昇降口の前の間の、低い壁
  // ヒマラヤスギの立つ所（x 84..97、z 25..体育館の北）は、高い側の地面。西と北を擁壁で支える。2 階の渡り廊下は、この上を通る
  box('conc', 88, LOW, 18.5, 88.2, 0.9, 25, RC); box('conc', 84, LOW, 25, 88.2, 0.9, 25.2, RC); box('conc', 83.8, LOW, 25, 84, 0.9, GZ, RC);
  box('ext', 84, LOW, GZ - 0.2, GYM.x0, TERRACE - 0.3, GZ, { c: '#d4d0c4' });                    // 体育館の張り出しとテラスの、北の面の下の壁
  straightStairs('z+', GZ - 3 * 0.3, GYM.px + 2.4, GYM.px + 5.6, 0, TERRACE, { fill: 1, rail: 1 });   // ヒマラヤスギのわきから、体育館の張り出しへ上がる短い階段（3 段）
  // 3号館のまわり：1 階は、東の道と同じ高さ（MID）。北（本館の南の通路）と西（渡り廊下の下）は高い地面で、擁壁で支える。西の前庭へは、北の通路から階段で下りる
  const Z3 = MZ[0][1];
  box('conc', 96.8, MID, Z3, 97, 0.9, GZ, RC); box('conc', 97, MID, Z3 - 0.2, 98, 0.9, Z3, RC); box('conc', 101, MID, Z3 - 0.2, GS.x0 - 0.2, 0.9, Z3, RC);
  straightStairs('z-', Z3 + 3.0, 98, 101, MID, 0, { fill: 1, rail: 1, rise: 0.14 });              // 本館の南の通路 → 3号館の前庭（10 段）
  // 3号館の東の門のわき（北の門柱のすぐ北）から、本館の前の通路へ上がる階段（10 段。東の塀ぞい）。写真では、門柱の右に、手すりの付いたコンクリートの上がり口が見える。
  // 上がって西へ行くと、本館の正面玄関の車寄せ（c_school1.js）。段の数と幅は、高さの差（1.4m）から決めた推定
  straightStairs('z-', Z3, GS.x0, GS.x1, MID, 0, { fill: 1, rail: 1, rise: 0.14 });
  box('conc', GS.x0 - 0.2, MID, GS.z0, GS.x0, 0.9, Z3, RC);                                       // 階段の西の側の擁壁（上は、通路の手すり壁）
  box('conc', GYM.x1 + 0.1, LOW, GZ, 147.5, MID + 0.9, GZ + 0.2, RC);                            // 3号館の東の門の前と、体育館の東（低い側）の境の擁壁
  straightStairs('z-', GZ + 0.2 + 19 * 0.3, 147.5, EX - 0.2, LOW, MID, { fill: 1, rail: 1 });      // 門の前から、体育館の東（弓道場の入口の前）へ下りる階段（19 段）
  solid(EX + 3.5, MID, Z3, EX + 3.8, 8, GZ + 0.2); solid(EX, MID, Z3 + 0.3, EX + 3.8, 8, Z3 + 0.6); solid(EX, MID, GZ - 0.1, EX + 3.8, 8, GZ + 0.2);   // 3号館の門の外は、少しだけ出られる

  // ---------- 門・塀 ----------
  // 西は森、北は墓地の斜面。東は南北に通る道（道の西の縁が x = EASTX）、南も道
  bwall('x', -6, -32, 14); bwall('z', 14, -6, 2); bwall('x', 2, 14, F.z1); bwallH('x', 2, F.z1, 120, LOW, 2.3 - LOW);   // 西（森との境）。南の駐車場のわきは、西の高い地面を支える背の高い塀
  bwall('z', -32, -6, 12); bwall('z', -32, 24, EX); bwall('x', EX, -32, -24.5);              // 北（第2グラウンドへの道だけ開く）。北東の角から東門までは、黒い柵と表札の塀（buildCourt）
  bwall('x', EX, -1.3, 21); bwallH('x', EX, 21, Z3, MID, 2.3 - MID);                         // 東：東門（z -9.4..-1.6）の南から、3号館の門の北の門柱まで。南の端（道が下りはじめ、内側に階段がある区間）は、足もとを 3号館の高さまで下げる
  const KZ0 = 57 + KY.dz, KZ1 = 93 + KY.dz;                                                  // 弓道場の北と南の端。この区間は、弓道場の東の壁が道との境になる
  bwallH('x', EX, GZ, 55, LOW, MID + 1.3 - LOW); bwall('x', EX, 55, KZ0, LOW); bwall('x', EX, KZ1, 131, LOW); solid(EX, LOW, KZ0, EX + 0.2, 16, KZ1);   // 東：3号館の門の南。道が坂になって下りていく区間は、背の高い塀
  // 南（正門は x 76..83）。門の東は、塀が南へ折れて、プールの南を回る（プールの西と南を通って、芸術棟・弓道場のほうへ行ける）。プールと芸術棟の南は、道の縁に合わせて張り出す
  bwall('z', 120, 2, 75.1, LOW); bwall('z', 120, 83.9, 84.5, LOW); bwall('x', 84.5, 120, 126, LOW); bwall('z', 126, 84.5, 122, LOW); bwall('x', 122, 126, 131, LOW); bwall('z', 131, 122, EX, LOW);
  for (const x of [75.55, 83.45]) box('conc', x - 0.45, LOW, 119.5, x + 0.45, LOW + 2.7, 120.5, { c: '#8f8a7e' });   // 正門の門柱
  sign('玉龍学園', 71.4, LOW + 1.55, 120.17, 'z+', 0.5, 1); sign('玉龍学園', 71.4, LOW + 1.55, 119.83, 'z-', 0.5, 1);
  sign('正門', 65.8, LOW + 1.55, 119.83, 'z-', 0.42, 2); sign('東門', EX - 0.17, 1.55, 0.3, 'x-', 0.42, 2);
  // 門の外は少しだけ出られる（見えない壁で囲う）
  solid(69, LOW, 129, 84.5, 6, 129.3); solid(68.7, LOW, 120.2, 69, 6, 129.3); solid(84.2, LOW, 126, 84.5, 6, 129.3);
  room('正門', '屋外', 1, 70, 108, 88, 124, LOW, { info: '玉龍学園の正門。朝は、ここから はじまる' });
  // 東門の外：東の道は、北の突きあたり（育龍館の敷地の入口）まで歩ける
  solid(RX, 0, IKU.zs, RX + 0.3, 8, 2.5); solid(EX, 0, 2.2, RX + 0.3, 8, 2.5); solid(EX - 0.3, 0, IKU.zs, EX, 8, -32);
  room('東の道', '屋外', 1, EX, IKU.zs, RX, -10, 0, { pass: 1 });
  ikuryuGate();                                                                              // 育龍館の敷地の塀と、表札のある塀（e5_rooms.js）
  for (let i = 0; i < 4; i++) {                                                              // 育龍館の西わきの駐車場の車
    carModel(151.5, -71.1 + i * 3.6, 0, ['#f2f2f2', '#c9ced3', '#3d4c60', '#b8433a'][i], 0);
  }
  room('駐車場', '屋外', 1, IKU.x0, -77, 154.8, -42, 0, { pass: 1 });
  // 道の東の、育龍館の南の白い建物（上空写真の白い屋根。学校の建物ではないので、入れない箱として置く）
  townFlat(mkRnd(811), 159.2, -34, 174.9, -23.6, 0, 2, true, '#f1efe8');
  // 校訓碑（1号館の前、スタンドの上）
  box('conc', 68, 0, 13.4, 71.8, 1.5, 14.2, { c: '#7f8a84' });
  sign('潑溂・躍進・玲瓏', 69.9, 0.85, 14.22, 'z+', 0.55, 2);
  room('校訓碑', '屋外', 1, 66, 11.3, 74, F.z0, 0, { info: '1号館の前に立つ、石の碑' });
  room('中庭', '屋外', 1, 112, -13, 146, HON.dz, 0, { info: '本館と2号館（理科棟）の間の中庭。西のつきあたりが交龍館、東の端が東門' });

  // ---------- 第2グラウンド（常安の峰）----------
  // 上空写真には写っていない。配置図の「常安の峰」の位置（校舎の北西）にならって山の上に置き、道と階段でつなぐ。
  // （OpenStreetMap では、野球場とテニスコートは、校舎の 200〜330m 北の山の上にある。ゲームでは、歩いて行ける近さに寄せてある）
  const TY = 9;
  place(-16, -72, 0, () => {
    const T0 = { x0: -44, z0: -128, x1: 70, z1: -48 };
    box('conc', T0.x0, 0, T0.z0, T0.x1, TY, T0.z1, { skip: 1, c: '#aeaba2' });
    groundTiles(T0.x0, T0.z0, T0.x1, T0.z1, TY, 'dirt', [
      { x0: -42, z0: -126, x1: 26, z1: -90, mat: 'grass' }, { x0: -42, z0: -90, x1: -10, z1: -52, mat: 'grass' },
      { x0: 39, z0: -123, x1: 67, z1: -95, mat: 'conc', c: '#4f9a76' }, { x0: 39, z0: -89, x1: 67, z1: -55, mat: 'dirt', c: '#d7a878' }]);
    straightStairs('z-', -30, 30, 36, 0, TY, { fill: 1, rail: 1 });                          // 道から上がる階段（60段）
    netFence('z', T0.z1 + 0.1, T0.x0, 30, TY, TY + 3); netFence('z', T0.z1 + 0.1, 36, T0.x1, TY, TY + 3);
    netFence('x', T0.x1 - 0.1, T0.z0, T0.z1, TY, TY + 3); netFence('x', T0.x0 + 0.1, T0.z0, T0.z1, TY, TY + 3); netFence('z', T0.z0 + 0.1, T0.x0, T0.x1, TY, TY + 3);
    // 野球場（本塁は南東の角。一塁線は北へ、三塁線は西へ）
    const hx = 24, hz = -56, bl = 27.4;
    hquad('line', hx - 0.06, hz - 60, hx + 0.06, hz, TY + 0.02); hquad('line', hx - 60, hz - 0.06, hx, hz + 0.06, TY + 0.02);
    for (const [bx, bz] of [[hx, hz], [hx, hz - bl], [hx - bl, hz - bl], [hx - bl, hz]]) hquad('line', bx - 0.3, bz - 0.3, bx + 0.3, bz + 0.3, TY + 0.03);
    box('dirt', hx - bl / 2 - 1.4, TY, hz - bl / 2 - 1.4, hx - bl / 2 + 1.4, TY + 0.25, hz - bl / 2 + 1.4, { c: '#c9b182', skip: 2 });         // マウンド
    netFence('x', hx + 5, hz - 16, hz + 5, TY, TY + 11, 'net'); netFence('z', hz + 5, hx - 16, hx + 5, TY, TY + 11, 'net');                   // バックネット（写真では、茶色の鉄柱に張った背の高い網）
    for (let i = 0; i <= 5; i++) { box('metal', hx + 4.9, TY, hz + 5 - i * 4.2 - 0.1, hx + 5.1, TY + 11.4, hz + 5 - i * 4.2 + 0.1, { c: '#8a5a3c', ns: 1 }); box('metal', hx + 5 - i * 4.2 - 0.1, TY, hz + 4.9, hx + 5 - i * 4.2 + 0.1, TY + 11.4, hz + 5.1, { c: '#8a5a3c', ns: 1 }); }
    box('wood', hx + 1.5, TY, hz - 26, hx + 2.3, TY + 0.45, hz - 8, { c: '#3d6f9c', skip: 2 }); box('wood', hx - 26, TY, hz + 1.5, hx - 8, TY + 0.45, hz + 2.3, { c: '#3d6f9c', skip: 2 });
    // 写真：ベンチには緑の屋根と背の壁（ダッグアウト）
    const DG = '#2f6b4a';
    box('plain', hx + 1.2, TY + 2.0, hz - 20.6, hx + 3.3, TY + 2.12, hz - 13.4, { c: DG, ns: 1 }); box('plain', hx + 3.2, TY, hz - 20.6, hx + 3.3, TY + 2.0, hz - 13.4, { c: DG });
    box('plain', hx - 20.6, TY + 2.0, hz + 1.2, hx - 13.4, TY + 2.12, hz + 3.3, { c: DG, ns: 1 }); box('plain', hx - 20.6, TY, hz + 3.2, hx - 13.4, TY + 2.0, hz + 3.3, { c: DG });
    for (const z of [hz - 20.5, hz - 17, hz - 13.5]) box('metal', hx + 1.25, TY, z - 0.04, hx + 1.33, TY + 2.0, z + 0.04, { c: DG, ns: 1 });
    for (const x of [hx - 20.5, hx - 17, hx - 13.5]) box('metal', x - 0.04, TY, hz + 1.25, x + 0.04, TY + 2.0, hz + 1.33, { c: DG, ns: 1 });
    // 照明の柱（背の高い鉄柱の上に、照明のかたまり）
    for (const [x, z] of [[-41, -124.5], [-41, -66], [16, -124.5], [33.5, -72]]) {
      box('metal', x - 0.16, TY, z - 0.16, x + 0.16, TY + 16, z + 0.16, { c: '#b9bec2' });
      box('plain', x - 0.9, TY + 15.3, z - 0.22, x + 0.9, TY + 16.3, z + 0.22, { c: '#e3e7ea', ns: 1 });
    }
    // 外野の奥（西）の、段々になったコンクリートの擁壁。上は草と木（柵の外なので、当たり判定はない）
    for (let k = 0; k < 4; k++) {
      box('ext', -46.6 - (k + 1) * 1.8, 0, -127, -46.6 - k * 1.8, TY + (k + 1) * 2.0, -62, { ns: 1, c: k % 2 ? '#bcb8ad' : '#aeaaa0' });
      hedge(-46.6 - (k + 1) * 1.8, -127, -46.6 - (k + 1) * 1.8 + 0.6, -62, TY + (k + 1) * 2.0, TY + (k + 1) * 2.0 + 0.4, { ns: 1, sz: 0.8 });
    }
    box('grass', -62, TY + 8, -127, -53.8, TY + 8.1, -62, { ns: 1, skip: 2 });
    for (const z of [-118, -96, -74]) tree(-57.5, z, 1.4, TY + 8);
    // 白い物置（外野のすみ）
    box('plain', -42.5, TY, -112, -37.5, TY + 2.5, -104, { c: '#f1f1ec' }); box('plain', -42.9, TY + 2.5, -112.4, -37.1, TY + 2.75, -103.6, { c: '#b9bec2', ns: 1 });
    // テニスコート（2面）とソフトテニスコート（2面）
    for (const [z0, z1] of [[-121, -97.2], [-84, -60.2]]) for (const x0 of [41, 54.5]) {
      lineRect(x0, z0, x0 + 10.97, z1, TY + 0.02, 0.06, '#ffffff'); lineRect(x0 + 1.37, z0, x0 + 9.6, z1, TY + 0.02, 0.05, '#ffffff');
      const zc = (z0 + z1) / 2;
      hquad('line', x0 + 1.37, zc - 6.4, x0 + 9.6, zc - 6.35, TY + 0.02); hquad('line', x0 + 1.37, zc + 6.35, x0 + 9.6, zc + 6.4, TY + 0.02);
      box('plain', x0 - 0.5, TY, zc - 0.03, x0 + 11.47, TY + 0.95, zc + 0.03, { c: '#2c2f33', skip: 2 });
      box('plain', x0 - 0.5, TY + 0.95, zc - 0.035, x0 + 11.47, TY + 1.0, zc + 0.035, { c: '#f5f5f5', ns: 1 });
    }
    room('野球場', '第2グラウンド', 1, -44, -128, 36, -48, TY, { info: '「常安の峰」にある第2グラウンド' });
    room('テニスコート', '第2グラウンド', 1, 36, -128, 70, -92, TY); room('ソフトテニスコート', '第2グラウンド', 1, 36, -92, 70, -48, TY);
    sign('第2グラウンド（常安の峰）', 33, TY - 2.4, -47.86, 'z+', 0.6, 2);
    for (let i = 0; i < 9; i++) tree(-38 + i * 9 + rr(-1, 1), -125.5, rr(1.2, 1.7), TY);
  });
  netFence('x', 12, -96, -32, 0, 3); netFence('x', 24, -96, -32, 0, 3);                      // 第2グラウンドへの道の両側
  // 階段のわきは高いフェンスにして、階段からジャンプしても越えて山の中へ落ちないようにする。
  // 当たり判定は地面から上まで一枚にする（途中に上面があると、そこが床あつかいになって宙に立ててしまう）
  for (const x of [12, 24]) {
    vquad('fence', 'x', x, -120, -96, 0, TY + 3, 1, { u0: 0, u1: 24, v0: 0, v1: TY + 3 }, { e: 255 });
    solid(x - 0.06, 0, -120, x + 0.06, 24, -96);
  }
  sign('↑ 第2グラウンド（常安の峰）', 18, 2.6, -32.2, 'z+', 0.42, 2);
  box('metal', 12.4, 0, -32.3, 12.6, 3.0, -32.1, {}); box('metal', 23.4, 0, -32.3, 23.6, 3.0, -32.1, {});
  box('plain', 12.4, 2.3, -32.28, 23.6, 2.9, -32.22, { ns: 1, c: '#1f6b45' });

  // ---------- 小さな建物 ----------
  // 吹奏楽部の部室：1号館の北西の角にある細長い屋根（公式の外形では 約 10m × 21m）
  hut('吹奏楽部 部室', '部室', -3, -29, 8, -11, { side: 'e', at: -20 }, { type: 'music', info: '吹奏楽部の練習場所', roofC: '#b9a994' });
  sign('吹奏楽部 部室', 8.14, FY(1) + 2.6, -20, 'x+', 0.34);
  hut('ポンプ室', '屋外', 64, -21, 71, -15.5, { side: 's', at: 67.5 }, { win: false, pass: 1 });
  // プールの東に続く灰色の平らな屋根（公式の外形では、プールの建物の一部。用途は不明なので倉庫として置く）
  place(0, 0, 0, () => {
    hut('倉庫', '屋外', 126, 97.5, 137.5, 108, { side: 's', at: 131.5 }, { win: false, pass: 1, type: 'store' });
    sign('倉庫', 131.5, FY(1) + 2.55, 108.14, 'z+', 0.28);
  }, LOW);
  setExp(255);
  box('metal', 58.5, 0, -20.5, 62, 2.6, -17, { c: '#dfe3e6' });                              // 受水槽
  sign('ポンプ室', 67.5, FY(1) + 2.55, -15.36, 'z+', 0.28);
  // 2号館西出口 → 連絡部の下の通り抜け・1号館東階段へ向かう屋根つき通路（写真の白い連絡部分）
  box('roof', 83.6, 2.75, -25.5, 87.9, 2.9, -12.8, { ns: 1, cover: 1 });
  box('roof', 83.6, 2.75, -12.8, 94.3, 2.9, -6.2, { ns: 1, cover: 1 });
  box('roof', 88.2, 2.75, -6.2, 94.3, 2.9, -0.2, { ns: 1, cover: 1 });
  for (let z = -24; z < -8; z += 5) box('metal', 83.7, 0, z, 83.84, 2.75, z + 0.14, {});
  // グラウンドの南の駐車場の車（上空写真では、グラウンドの南の辺に車が並ぶ）
  place(0, 0, 0, () => { ['#f2f2f2', '#2f3a48', '#c9ced3', '#b8433a', '#f4f4f0', '#27313a', '#c9ced3'].forEach((c, i) => parkedCarZ(22 + i * 6.4, 101.6, c)); }, LOW);

  // ---------- 木 ----------
  cedar(85.4, 30.5, 15);                                                                         // 1号館と体育館の間の大木（ヒマラヤスギ）。上空写真でも、ここに大きな樹冠が見える（中庭の木とベンチは e4_photo.js の buildCourt）
  tree(40, -15, 1.3, 0, 'sakura'); tree(56, -17, 1.3); tree(30, -26, 1.3); tree(50, -27, 1.3); tree(66, -26.5, 1.2);
  tree(170.4, -37.7, 0.8);
  for (const z of [GYM.pz + 1.5, GYM.pz + 8, GYM.pz + 14.5, GYM.pz + 21, GYM.pz + 27.5]) tree(80.9, z, 0.9, LOW);   // グラウンドの東の並木（写真では、体育館の前の通路ぞいに 5 本）
  for (let i = 0; i < 4; i++) tree(-2.5, -8 + i * 6, rr(1.0, 1.3));                           // 1号館の西端わき
  for (let i = 0; i < 7; i++) tree(3.35, 22 + i * 11, rr(0.8, 1.0));                          // グラウンドの西の土手
  for (let i = 0; i < 6; i++) tree(12 + i * 10, 111, rr(1.0, 1.25), LOW, 'sakura');           // グラウンドの南（駐車場の先）の桜
  // 山の木々（敷地に近い斜面ほど、こまかく並べる）
  { const R = mkRnd(48611), q = (a, b) => a + (b - a) * R(), K = [[86, 142, 72], [98, 154, 78], [74, 126, 70], [112, 160, 82], [80, 132, 86]];
    for (let i = 0, n = 0; i < 30000 && n < 1500; i++) {
      const near = i % 3 !== 0, x = near ? q(-120, 180) : q(-380, 320), z = near ? q(-300, 150) : q(-520, 260), hy = hillH(x, z), d = hillDist(x, z);
      if (d < 3.5 || hy < 0.8 || (x > -64 && x < -44 && z > -212 && z < -130)) continue;
      const s = (near ? q(2.6, 4.6) : q(4.0, 6.6)) * (d < 12 ? 0.75 : 1); n++;
      farTree(x, hy + s * 0.62, z, s, kcol(K[Math.floor(R() * K.length)], q(0.86, 1.10)), R);
    }
  }

  // ---------- 地面 ----------
  gpatch(4, 11.2, 80, F.z0, 'pave', '#d9d6cc');                                              // 1号館の前
  gpatch(80, 18.5, 88, 120, 'pave', '#cfccc2'); gpatch(72, 107, 88, 126, 'pave', '#cfccc2');   // 昇降口の前〜グラウンドの東の通路〜正門の内側
  gpatch(88, -13, 97, 25, 'pave'); gpatch(73, -13, 88, -6, 'pave');                          // 連絡部の下の通り抜けと渡り廊下の下・1号館と2号館の間
  gpatch(84.2, 25.2, 96.8, GZ - 0.2, 'dirt');                                                // ヒマラヤスギの立つ所は土
  gpatch(94.5, HON.dz + 11, EX, Z3, 'pave');                                                 // 本館の南の通路（3号館との間）
  gpatch(HON.px0 - 0.6, HON.dz + 11, HON.px1 + 0.6, HON.dz + 11.1 + HON.pd + 0.5, 'pave', '#c9b9a6');   // 正面玄関の車寄せの下と、その前
  gpatch(HON.x1 + 0.1, HON.dz, EX, HON.dz + 11, 'pave');                                     // 本館の東わき（中庭・東門の側から、正面玄関の前へ回る所）
  gpatch(97, Z3, 104.5, GZ, 'pave'); gpatch(144.5, Z3, EX, GZ, 'asph');                      // 3号館の西の前庭と、東の門の前
  gpatch(141, -32, EX, -13, 'pave');                                                         // 2号館の東
  gpatch(88, GYM.z1, EX, 131, 'pave', '#cfccc2'); gpatch(GYM.x1, GZ, EX, GYM.z1, 'pave', '#cfccc2');   // 体育館の南と東
  gpatch(2, F.z1, 80, 107, 'asph');                                                          // グラウンドの南の駐車場
  gpatch(15, -102, 19, -32, 'pave');                                                         // 第2グラウンドへの道
  gpatch(0, 120.2, 84.3, 142, 'asph'); gpatch(84.3, 126.2, 122, 142, 'asph'); gpatch(122, 131.2, 180, 142, 'asph');   // 南の道
  gpatch(EX + 0.2, -125, 180, 131.2, 'asph');                                                // 東の塀の外（道と、その東）
  gpatch(IKU.x0, IKU.zn, IKU.x1, IKU.zs, 'pave', '#d6d2c6'); gpatch(IKU.x0 + 0.3, -76, 154.6, -42.5, 'asph');   // 育龍館の敷地と、西わきの駐車場
  const GL = GROUND.slice();                                                                   // 低い側の地面にも、同じ舗装を敷く
  const HOLES = [[F.x0, F.z0, F.x1, F.z1], ...LZ, ...MZ, [EX, 21, 180, 25], [EX, GZ, 180, 55]];   // 高い地面を敷かない範囲（グラウンド、低い側、3号館の高さの所、東の道の坂）
  for (const [a, b, c, d] of HOLES) GROUND.push({ x0: a, z0: b, x1: c, z1: d, hole: 1 });
  GL.push({ x0: F.x0, z0: F.z0, x1: F.x1, z1: F.z1, hole: 1 });
  groundTiles(-70, -125, 180, 142, 0, 'dirt', GROUND);
  for (const [a, b, c, d] of LZ) groundTiles(a, b, c, d, LOW, 'dirt', GL);
  for (const [a, b, c, d] of MZ) groundTiles(a, b, c, d, MID, 'dirt', GL);
  // 東の道は、本館の東（高い側）から 3号館の門の前へ下り、体育館の東でグラウンドと同じ高さまで下りる（標高データ：11.5m → 10.2m → 8.3m）。坂は、見た目だけ（歩けるのは、門の前だけ）
  quad3('asph', [EX, 0, 21, EX, MID, 25, 180, MID, 25, 180, 0, 21], { e: 255 }); quad3('asph', [EX, MID, GZ, EX, LOW, 55, 180, LOW, 55, 180, MID, GZ], { e: 255 });
  // 道の白線（東の道は、坂にそって）
  { const Y = z => z < 21 ? 0 : z < 25 ? MID * (z - 21) / 4 : z < GZ ? MID : z < 55 ? MID + (LOW - MID) * (z - GZ) / (55 - GZ) : LOW, zs = [-122, 21, 25, GZ, 55, 130];
    for (const [x, w] of [[EX + 0.75, 0.15], [RX - 0.55, 0.15]]) for (let i = 0; i + 1 < zs.length; i++) quad3('line', [x - w / 2, Y(zs[i]) + 0.012, zs[i], x - w / 2, Y(zs[i + 1]) + 0.012, zs[i + 1], x + w / 2, Y(zs[i + 1]) + 0.012, zs[i + 1], x + w / 2, Y(zs[i]) + 0.012, zs[i]], { c: '#e9e7df', e: 255 });
    for (const z of [131.8, 140.6]) hquad('line', 2, z - 0.075, 178, z + 0.075, LOW + 0.012, { c: '#e9e7df', e: 255 });
    for (let x = 4; x < 176; x += 7) hquad('line', x, 136.1, x + 3.5, 136.25, LOW + 0.012, { c: '#e9e7df', e: 255 });
    for (let k = 0; k < 8; k++) hquad('line', 74.6 + k * 1.25, 132.4, 75.3 + k * 1.25, 135.4, LOW + 0.012, { c: '#efede6', e: 255 });      // 正門の前の横断歩道
  }
  // 道の東の家並み（入れない。道の高さに合わせて建つ）
  { const R = mkRnd(3307);
    [[-18, 0], [-2, 0], [12, 0], [27, MID], [44, LOW + 1.6], [60, LOW], [75, LOW], [90, LOW], [105, LOW], [119, LOW]].forEach(([z, y], i) =>
      townHouse(R, 161 + (i % 2) * 1.2, z, 171 + (i % 3) * 1.2, z + 8.6 + (i % 2) * 1.6, y - 0.3, i % 4 === 3 ? 1 : 2, true, WALL_C[i % 7], ROOF_C[(i * 2) % 6]));
    for (const [z, y] of [[8.5, 0], [23, 0], [40, MID], [57, LOW + 0.5], [88, LOW], [117, LOW]]) farTree(159.7, y + 1.1, z, 1.5, [104, 158, 84], R);
  }
  // 敷地の外：低い道と、まわりの土地の境の段
  box('conc', 0, LOW, 142, 180.4, 0, 142.4, RC); box('conc', 180, LOW, 21, 180.4, 0, 142.4, RC); box('conc', -0.4, LOW, 119.8, 0, 0, 142.4, RC); box('conc', 0, LOW, 119.8, 1.85, 0, 120.2, RC);
  // 敷地の外：町・海・山
  groundTiles(-1400, -1400, 2600, 2000, 0, 'grass', [
    { x0: -70, z0: -125, x1: 180, z1: 142, hole: 1 }, { x0: 180, z0: -1400, x1: 700, z1: 800, mat: 'asph', c: '#b9bdb4' },
    { x0: -70, z0: 142, x1: 180, z1: 800, mat: 'asph', c: '#b9bdb4' }, { x0: 700, z0: -1400, x1: 2600, z1: 2000, mat: 'water' },
    { x0: -400, z0: 800, x1: 700, z1: 2000, mat: 'water' }]);
  const grid = (b) => { const r = []; for (let i = 0; i < b.length - 1; i++) r.push(...subdiv(b[i], b[i + 1], 44)); r.push(b[b.length - 1]); return r; };
  const XS = grid([-940, -60, -6, 8, 12, 24, 54, 147, 172, 960]), ZS = grid([-940, -400, -200, -120, -78, -32, 14, 600]);
  HILLG = { XS, ZS };
  for (let i = 0; i < XS.length - 1; i++) for (let j = 0; j < ZS.length - 1; j++) {
    const x0 = XS[i], x1 = XS[i + 1], z0 = ZS[j], z1 = ZS[j + 1];
    if (hillDist((x0 + x1) / 2, (z0 + z1) / 2) <= 0) continue;
    quad3('forest', [x0, hillH(x0, z0), z0, x0, hillH(x0, z1), z1, x1, hillH(x1, z1), z1, x1, hillH(x1, z0), z0]);
  }
  buildTown(); buildWires();                                                                   // 町並み（南と東）、電柱と電線（e6_green.js）
  buildSakurajima(); ridge(52, 176, 2380, 96, 74, '#8b9c8e', 501); ridge(66, 150, 2240, 52, 40, '#7f9280', 517);     // 桜島と、海の向こうの山なみ
  ridge(-70, 60, 1180, 132, 60, '#6f8a68', 533);

  // ---------- ワープ先（y は、その場所の地面からの高さ） ----------
  warp('正門', SPAWN.x, 0, SPAWN.z, 0); warp('グラウンド', 44, 0, 60, -30); warp('1号館 昇降口', 84, 0, 22.5, 0); warp('本館 玄関', (HON.px0 + HON.px1) / 2, 0, HON.dz + 11.1 + HON.pd + 2.1, 0);
  warp('2号館（理科棟）', N2.x0 - 2.5, 0, -22.5, 90); warp('3号館', 100.5, 0, 31, 90); warp('第1体育館 玄関', GYM.tx + 3, 0, (GYM.za + GYM.z1) / 2, 90); warp('体育館2階テラス', GYM.tx + 4, TERRACE - LOW, 60, 90);
  warp('第2体育館・プール', 83, 0, 103.2, 90); warp('芸術棟', 142, 0, 109.5, 180); warp('弓道場', 135 + KY.dx, 0, 53.5 + KY.dz, 180); warp('育龍館（学食）', 165.9, 0, -38.3, 0);
  warp('中庭', 136, 0, -3, -90); warp('第2グラウンド', 17, 0, -96, 0); warp('図書室（本館4階）', HON.x0 + 6.5, FY(4), HON.dz + 1.5, 90);      // 交龍館と東門のワープ先は e4_photo.js
}
// ---------- ファンタジー調の画風だけで描く草花（当たり判定なし） ----------
// 山のメッシュの高さ。描画しているのと同じ三角形の上で求める（草を斜面にぴったり置くため）
let HILLG = null;
function hillMeshY(x, z) {
  const XS = HILLG.XS, ZS = HILLG.ZS;
  let i = 0, j = 0;
  while (i < XS.length - 2 && x >= XS[i + 1]) i++;
  while (j < ZS.length - 2 && z >= ZS[j + 1]) j++;
  const x0 = XS[i], x1 = XS[i + 1], z0 = ZS[j], z1 = ZS[j + 1];
  if (x < x0 || x > x1 || z < z0 || z > z1 || hillDist((x0 + x1) / 2, (z0 + z1) / 2) <= 0) return null;
  const s = (x - x0) / (x1 - x0), t = (z - z0) / (z1 - z0), h00 = hillH(x0, z0), h01 = hillH(x0, z1), h11 = hillH(x1, z1), h10 = hillH(x1, z0);
  return t >= s ? h00 + (h01 - h00) * t + (h11 - h01) * s : h00 + (h10 - h00) * s + (h11 - h10) * t;
}
function buildFantasy() {
  const R = mkRnd(90210), rr2 = (a, b) => a + (b - a) * R(), B = MAT.tuft.batch, U = MAT.meadow.batch;
  const GC = [[206, 222, 176], [190, 214, 160], [218, 226, 172], [182, 208, 156], [228, 230, 184]], WH = [255, 255, 255];
  // 草むら：十字に組んだ 2 枚の板。頂点カラーの A が「ゆれやすさ」（根元 0、先端 255）
  const tuft = (x, y, z, w, h, kind, c) => {
    const u0 = kind * 0.25 + 0.012, u1 = u0 + 0.226, a = R() * Math.PI;
    for (let i = 0; i < 2; i++) {
      const dx = Math.cos(a + i * 1.5708) * w / 2, dz = Math.sin(a + i * 1.5708) * w / 2;
      const p = B.vert(x - dx, y, z - dz, 0, 1, 0, u0, 1, c, 0), q = B.vert(x + dx, y, z + dz, 0, 1, 0, u1, 1, c, 0);
      B.tri4(p, q, B.vert(x + dx, y + h, z + dz, 0, 1, 0, u1, 0, c, 255), B.vert(x - dx, y + h, z - dz, 0, 1, 0, u0, 0, c, 255));
    }
  };
  const put = (x, y, z, s, flowerRate) => {
    const fl = R() < flowerRate;
    if (!fl && R() < 0.12) s *= 1.55;                    // ところどころ背の高い株
    if (fl) { const k = rr2(0.85, 1.2) * s; tuft(x, y - 0.02, z, 0.6 * k, 0.48 * k, 3, WH); return; }   // 花の株は縦横の比を決めておく（花が丸く見えるように）
    tuft(x, y - 0.02, z, rr2(0.55, 0.95) * s, rr2(0.26, 0.52) * s, Math.floor(R() * 3), GC[Math.floor(R() * GC.length)]);
  };
  // 地面の仕上げ（舗装の上には生やさない）と、建物・屋根の有無
  const soil = (x, z) => { let m = 'dirt'; for (const p of GROUND) if (x > p.x0 && x < p.x1 && z > p.z0 && z < p.z1) m = p.hole ? 'hole' : p.mat; return m === 'dirt' || m === 'grass'; };
  const open = (x, z) => hmapAt(x, z) < -50 && hmapAt(x + 0.3, z) < -50 && hmapAt(x - 0.3, z) < -50 && hmapAt(x, z + 0.3) < -50 && hmapAt(x, z - 0.3) < -50;
  const inField = (x, z) => x > FIELD.x0 - 0.6 && x < FIELD.x1 + 0.2 && z > FIELD.z0 - 0.2 && z < FIELD.z1 + 0.6;
  const ok = (x, z) => open(x, z) && soil(x, z) && !inField(x, z);
  // 草地：ふちのぼけた緑の下地を 1 枚敷き、その上に草むらを散らす（rx, rz は東西・南北の半径）。
  // y0 を渡したときは、その高さにそのまま置く（グラウンドの中など、場所を決め打ちするとき）
  const meadow = (cx, cz, rx, rz, fr, dens, s, y0) => {
    const fixed = y0 !== undefined, y = (fixed ? y0 : 0) + 0.012, c = WH;
    if (!fixed) for (const [dx, dz] of [[0.62, 0], [-0.62, 0], [0, 0.62], [0, -0.62]]) if (!soil(cx + dx * rx, cz + dz * rz) || inField(cx + dx * rx, cz + dz * rz)) { rx *= 0.72; rz *= 0.72; break; }   // 舗装にかかるなら小さくする
    U.tri4(U.vert(cx - rx, y, cz - rz, 0, 1, 0, 0, 0, c, 255), U.vert(cx - rx, y, cz + rz, 0, 1, 0, 0, 1, c, 255), U.vert(cx + rx, y, cz + rz, 0, 1, 0, 1, 1, c, 255), U.vert(cx + rx, y, cz - rz, 0, 1, 0, 1, 0, c, 255));
    for (let i = 0, n = Math.round(Math.PI * rx * rz * dens); i < n; i++) {
      const a = R() * 6.283, r = Math.sqrt(R()) * 0.84, x = cx + Math.cos(a) * r * rx, z = cz + Math.sin(a) * r * rz;
      if (fixed || ok(x, z)) put(x, fixed ? y0 : 0, z, s * (1.08 - 0.3 * r), fr);
    }
  };
  // 1) 山すそ：敷地のすぐ外の斜面（塀やフェンスごしに見える範囲）
  for (let i = 0, n = 0; i < 160000 && n < 7400; i++) {
    const x = rr2(-80, 172), z = rr2(-226, 124), d = hillDist(x, z);
    if (d < 0.5 || d > 26 || R() > 1.1 - d / 26) continue;
    const y = hillMeshY(x, z);
    if (y === null) continue;
    put(x, y, z, rr2(1.3, 2.3), 0.14); n++;
  }
  // 2) 木の根元（舗装に植わっている木は除く）。第2グラウンドの木は下地なしで草だけ
  for (const [tx, tz, ts, ty] of TREES) {
    if (ty > 5) { for (let k = 0; k < 22; k++) { const a = R() * 6.283, r = rr2(0.5, 2.8) * ts; put(tx + Math.cos(a) * r, ty, tz + Math.sin(a) * r, 1.0, 0.30); } continue; }
    if (soil(tx, tz) && !inField(tx, tz)) meadow(tx, tz, 3.2 * ts, 3.2 * ts, 0.34, 1.35, 1.0, ty < -0.5 ? ty : undefined);   // 低い側に立つ木は、その高さに
  }
  // 3) 校舎の裏や敷地のへり
  for (let i = 0; i < 44; i++) { const x = rr2(22, 71), z = rr2(-29.5, -11), r = rr2(3, 7); if (ok(x, z)) meadow(x, z, r, r * rr2(0.75, 1.1), 0.24, 1.2, 1.0); }   // 1号館の北の裏庭（第2グラウンドへの道すじ x 13..21 は空けておく）
  for (let i = 0; i < 14; i++) { const x = rr2(-4.5, 12), z = rr2(-30, 12), r = rr2(1.8, 3.4); if (ok(x, z) && (x < 12.5 || z > -9)) meadow(x, z, r, r, 0.22, 1.2, 1.0); }   // 1号館の西のへり
  meadow(116, -30.1, 28, 1.5, 0.18, 1.1, 0.95);        // 2号館の北
  meadow(3.35, 56, 1.1, 41, 0.20, 1.1, 1.0);           // グラウンドの西（塀との間の土手）
  meadow(41, 111, 36, 2.6, 0.28, 1.1, 0.95, LOW);      // グラウンドの南（駐車場の先の、桜の下）
  meadow(FIELD.x0 + 1.7, 60, 1.5, 36, 0.14, 1.2, 0.85, FIELD.y);       // グラウンドの中の西のきわ
  meadow(36, FIELD.z1 - 1.6, 29, 1.4, 0.14, 1.2, 0.85, FIELD.y);       // グラウンドの中の南のきわ
  meadow(13.5, -67, 1.2, 33, 0.20, 1.2, 0.95); meadow(21.5, -67, 2.0, 33, 0.20, 1.2, 0.95);   // 第2グラウンドへの道の両わき
  meadow(162.4, -75.5, 7, 1.2, 0.20, 1.1, 0.9); meadow(170.6, -57, 0.8, 15, 0.20, 1.1, 0.9);  // 育龍館の北と東のへり
  for (let i = 0; i < 70; i++) { const x = rr2(133.8, 140.2) + KY.dx, z = rr2(65, 90) + KY.dz; if (open(x, z)) put(x, LOW, z, 0.6, 0.05); }   // 弓道場の矢道（低い草）
  // 4) 第2グラウンドの外野（もともと芝なので、低い草だけ）
  for (const [x0, z0, x1, z1, n] of [[-58, -198, 10, -162, 950], [-58, -162, -26, -124, 550]]) for (let i = 0; i < n; i++) put(rr2(x0, x1), 9, rr2(z0, z1), 0.75, 0.09);
}

// 回したり動かしたりして置く建物の、置き方（place の引数）。e2_seishun.js も、同じ置き方で小物を置く
const PLACE = { gym2: [43, 281, 3], arts: [-30, 31, 0], iku: [207.4, 102.5, 3] };
function buildWorld() {
  defineMaterials(); defineGreenMaterials(); defineExtraMaterials(); definePhotoMaterials();
  build1gokan(); build1Extras(); buildHonkan(); build2gokan();
  place(S3.dx, S3.dz, 0, build3gokan, MID);   // 本館と第1体育館の間（上空写真の濃い色の屋根）x 104.5..144.5, z 24.5..36.5。東の道と同じ高さ（本館の地面より 1.4m 低い）に建ち、1 階は柱だけの駐車場
  // ここから 4 つは、グラウンドと同じ低い地面（LOW）に建つ（標高データと、全景の写真）
  place(0, 0, 0, buildGym1, LOW);
  place(...PLACE.gym2, buildGym2, LOW);          // 第1体育館のすぐ南。プールの長手を校舎と同じ向きに（上空写真の小さい青緑の屋根）x 87..119, z 95..123
  place(...PLACE.arts, buildArts, LOW);          // プールの南東の白い建物 x 128..144, z 113..127
  place(KY.dx, KY.dz, 0, buildKyudo, LOW);    // 第1体育館の東、道との間 x 140.3..148.3, z 70..106
  place(...PLACE.iku, buildIkuryu);              // 東の道と山へ上がる道の交わる所の北にある、赤茶色の長い屋根（校舎と直交する向き。玄関は南）x 155.4..169.4, z -72.5..-41.5
  buildKoryu2(); buildCourt();   // 写真に合わせた部分（e4_photo.js）：中庭の西のつきあたりの交龍館、中庭と東門
  buildSite();
  buildSeishun();                        // 教室の小物と「青春のひとコマ」（e2_seishun.js）。草花より先に置く（小物の上に草が生えないように）
  buildFantasy();
  buildDress();                          // 物語で使う部屋の作りこみ（e7_dress.js）
  buildGakuen();                         // 屋上の物かげと、学園の掲示物（e8_gakuen.js）
  buildGrid();
}

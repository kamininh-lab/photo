'use strict';
// ============================================================
//  b_build.js : 壁・床・階段・家具・フロアプランの部品
// ============================================================
const FH = 3.6, WH = 3.3, T = 0.2, B0 = 0.15;     // 階高, 壁高, 壁厚, 1階床の高さ
const ROOMS = [];
// 部屋の登録（現在地表示・スタンプ・地図に使う）
function room(name, bld, fl, x0, z0, x1, z1, y, o) {
  const q = xfR(Math.min(x0, x1), Math.min(z0, z1), Math.max(x0, x1), Math.max(z0, z1));     // 配置変換を反映
  const r = Object.assign({ id: ROOMS.length, name, bld, fl, x0: q[0], z0: q[1], x1: q[2], z1: q[3], y: y + (XF ? XF.oy : 0) }, o || {});
  ROOMS.push(r);
  return r;
}

// ---------- 開口の指定 ----------
const D = (a, w, head) => ({ a, w: w || 1.6, k: 'd', head });                 // ドア
const Wn = (a, w, sill, head) => ({ a, w, k: 'w', sill, head });              // 窓
const O = (a, w, head) => ({ a, w, k: 'o', head });                           // 開放
const Cn = (a, w, sill, head) => ({ a, w, k: 'c', sill, head });              // カウンター
// 地面の仕上げ（芝・舗装など）。最後に e_site.js がまとめて敷く
const GROUND = [];
function gpatch(x0, z0, x1, z1, mat, c) { const q = xfR(x0, z0, x1, z1); GROUND.push({ x0: q[0], z0: q[1], x1: q[2], z1: q[3], mat, c }); }
function wins(a0, a1, n, w, sill, head) {
  const r = [], st = (a1 - a0) / n;
  if ((w || st - 1) < 0.6) return r;
  for (let i = 0; i < n; i++) r.push(Wn(a0 + st * (i + 0.5), w || st - 1, sill, head));
  return r;
}
// ax は壁の走る向き（wall と同じ）。'x'=東西に走る壁なのでガラス面は z=c、'z'=南北に走る壁で面は x=c。
function glass(ax, c, a0, a1, y0, y1) {
  const n = Math.max(1, Math.round((a1 - a0) / 1.7));
  vquad('glass', ax === 'x' ? 'z' : 'x', c, a0, a1, y0, y1, 1, { u0: 0, u1: n, v0: 0, v1: 1 }, { e: 255 });
  SOL.k = 1; if (ax === 'x') solid(a0, y0, c - 0.03, a1, y1, c + 0.03); else solid(c - 0.03, y0, a0, c + 0.03, y1, a1); SOL.k = 0;      // 見張りの目は、ガラスごしに届く
}
// 壁。ax='x' は東西方向（z=c）、'z' は南北方向（x=c）。
// 東西の壁は両端を壁厚の半分だけ延ばし、南北の壁は半分だけ縮める（角の重なりを避ける）。
function wall(ax, c, a0, a1, y, h, mat, ops, o) {
  o = o || {};
  const ht = (o.t || T) / 2, def = ax === 'x' ? ht : -ht;
  const s = a0 - (o.e0 === undefined ? def : o.e0), e = a1 + (o.e1 === undefined ? def : o.e1);
  const seg = (b0, b1, y0, y1, cc) => {
    if (b1 - b0 < 1e-3 || y1 - y0 < 1e-3) return;
    if (ax === 'x') box(mat, b0, y0, c - ht, b1, y1, c + ht, { c: cc, e: o.e });
    else box(mat, c - ht, y0, b0, c + ht, y1, b1, { c: cc, e: o.e });
  };
  const list = (ops || []).slice().sort((p, q) => p.a - q.a);
  let cur = s;
  for (const op of list) {
    const b0 = Math.max(op.a - op.w / 2, cur), b1 = Math.min(op.a + op.w / 2, e);
    if (b1 <= b0) continue;
    const g = op.k === 'd' || op.k === 'w' || op.k === 'c' || op.head ? 0 : 0.002;      // 床から天井までの開口（階段）のきわは、まじわる壁の面より 2mm 引っこめる（切れはしが壁と同じ面になって、ちらつくため）
    seg(cur, b0 - g, y, y + h, o.c);
    if (op.k === 'd') seg(b0, b1, y + (op.head || 2.1), y + h, o.c);
    else if (op.k === 'w' || op.k === 'c') {                       // 'c' はガラスなしのカウンター開口
      const sill = op.sill === undefined ? 0.9 : op.sill, head = op.head || 2.3;
      seg(b0, b1, y, y + sill, o.acc || o.c);
      seg(b0, b1, y + head, y + h, o.c);
      if (op.k === 'w') glass(ax, c, b0, b1, y + sill, y + head);
    } else if (op.head) seg(b0, b1, y + op.head, y + h, o.c);
    cur = b1 + g;
  }
  seg(cur, e, y, y + h, o.c);
}
// 床スラブ（下面は天井）＋床仕上げ
function floorRect(x0, z0, x1, z1, y, top, o) {
  o = o || {};
  box(o.under || 'ceil', x0, y - (o.th || 0.3), z0, x1, y, z1, { skip: 1, e: o.e || [0, 0, 255] });
  hquad(top, x0, z0, x1, z1, y, { e: o.et === undefined ? 0 : o.et, c: o.c });
}
function roofRect(x0, z0, x1, z1, y, mat, c) {
  floorRect(x0 - 0.35, z0 - 0.35, x1 + 0.35, z1 + 0.35, y, mat || 'roof', { et: 255, e: [255, 0, 255], c });
}
// 突き出しの室名札。壁面 (wallC) から side の向きへ突き出す。ax は札の面の法線の軸。
function psign(name, ax, p, y, wallC, side) {
  const h = 0.3, w = h * signUV(name).asp, c = wallC + side * (0.13 + w / 2);
  if (ax === 'x') sign2(name, p, y + 2.52, c, 'x', h); else sign2(name, c, y + 2.52, p, 'z', h);
}

// ---------- 折り返し階段 ----------
// [x0,z0]-[x1,z1] が階段室。dir は「各階の踊り場 → 中間踊り場」の向き。n 階分（n-1 回のぼる）。
function stairs(x0, z0, x1, z1, dir, y0, n, o) {
  o = o || {};
  const alongX = dir[0] === 'x', pos = dir[1] === '+';
  const L = alongX ? x1 - x0 : z1 - z0, W = alongX ? z1 - z0 : x1 - x0;
  const RUN = 3.6, NS = 12, RISE = FH / 2 / NS, Lm = o.lm || 1.8, Ld = L - RUN - Lm, g = 0.06, half = W / 2;
  const bx = (mat, u0, u1, v0, v1, ya, yb, opt) => {
    const a0 = pos ? u0 : L - u1, a1 = pos ? u1 : L - u0;
    if (alongX) box(mat, x0 + a0, ya, z0 + v0, x0 + a1, yb, z0 + v1, opt);
    else box(mat, x0 + v0, ya, z0 + a0, x0 + v1, yb, z0 + a1, opt);
  };
  const A0 = o.flip ? half + g : 0.1, A1 = o.flip ? W - 0.1 : half - g;       // 上り側
  const C0 = o.flip ? 0.1 : half + g, C1 = o.flip ? half - g : W - 0.1;       // 下の階から着く側
  const rA0 = o.flip ? half : half - g, rA1 = o.flip ? half + g : half;       // 手すり
  const rC0 = o.flip ? half - g : half, rC1 = o.flip ? half : half + g;
  const save = EXP; setExp(0);
  for (let f = 0; f < n; f++) {
    const Y = y0 + f * FH;
    if (f === 0) bx('conc', 0, L, 0, W, Y - 0.3, Y, { e: [0, 0, 255] });
    else {
      bx('conc', 0, Ld, 0, W, Y - 0.3, Y, { e: [0, 0, 255] });
      // 階段室まわりの梁（壁の継ぎ目をふさぐ）
      bx(o.vext ? 'ext' : 'wall', Ld, L, -0.1, 0.1, Y - 0.3, Y, { e: 150 });
      if (!o.nb) bx('wall', Ld, L, W - 0.1, W + 0.1, Y - 0.3, Y, { e: 150 });
      bx('ext', L - 0.1, L + 0.1, -0.1, W + 0.1, Y - 0.3, Y, { e: 150 });
    }
    if (f === n - 1) { bx('wall', Ld, Ld + 0.1, A0 - 0.1, A1 + 0.06, Y, Y + 1.1); break; }
    for (let k = 0; k < NS; k++) {
      const cc = k % 2 ? '#dcd9cf' : '#cdcac0';
      const top = Y + (k + 1) * RISE, u = Ld + k * 0.3;
      bx('conc', u, u + 0.3, A0, A1, f === 0 ? Y : top - 0.32, top, { c: cc });
      bx('metal', u, u + 0.3, rA0, rA1, top, top + 0.9, { skip: 2 });
      const top2 = Y + FH / 2 + (k + 1) * RISE, u2 = Ld + RUN - (k + 1) * 0.3;
      bx('conc', u2, u2 + 0.3, C0, C1, top2 - 0.32, top2, { c: cc });
      bx('metal', u2, u2 + 0.3, rC0, rC1, top2, top2 + 0.9, { skip: 2 });
    }
    bx('conc', Ld + RUN, L, 0, W, Y + FH / 2 - 0.25, Y + FH / 2);
    if (f === 0) bx('wall', Ld, Ld + 0.1, C0 - 0.06, C1 + 0.1, Y, Y + 3.28);
  }
  EXP = save;
}
// まっすぐな階段（屋外・体育館用）。dir の向きへ上がる。幅は直交方向の [b0,b1]。
function straightStairs(dir, a, b0, b1, y0, y1, o) {
  o = o || {};
  const n = Math.round((y1 - y0) / (o.rise || 0.15)), rise = (y1 - y0) / n, run = o.run || 0.3, sgn = dir[1] === '+' ? 1 : -1;
  for (let k = 0; k < n; k++) {
    const u0 = a + sgn * k * run, u1 = a + sgn * (k + 1) * run, lo = Math.min(u0, u1), hi = Math.max(u0, u1);
    const top = y0 + (k + 1) * rise, bot = o.fill ? y0 : top - 0.3;
    if (dir[0] === 'x') box(o.mat || 'conc', lo, bot, b0, hi, top, b1, { c: k % 2 ? '#d8d5cb' : '#c9c6bc', e: o.e });
    else box(o.mat || 'conc', b0, bot, lo, b1, top, hi, { c: k % 2 ? '#d8d5cb' : '#c9c6bc', e: o.e });
    if (o.rail) {
      for (const b of [b0, b1 - 0.06]) {
        if (dir[0] === 'x') box('metal', lo, top, b, hi, top + 0.9, b + 0.06, { skip: 2 });
        else box('metal', b, top, lo, b + 0.06, top + 0.9, hi, { skip: 2 });
      }
    }
  }
  return a + sgn * n * run;
}

// ---------- 家具 ----------
const NS1 = { ns: 1 };
let LAMP_H = WH;                              // 照明を付ける天井の高さ（床から）。天井の高い部屋・低い部屋を作る間だけ変える（体育館の 1 階、昇降口）
function lamp(x0, z0, x1, z1, y) {            // 天井の照明
  const zc = (z0 + z1) / 2, n = Math.max(1, Math.round((x1 - x0) / 4));
  for (let i = 0; i < n; i++) {
    const xc = x0 + (x1 - x0) * (i + 0.5) / n;
    box('lamp', xc - 0.6, y + LAMP_H - 0.06, zc - 0.12, xc + 0.6, y + LAMP_H - 0.01, zc + 0.12, { ns: 1, skip: 1, c: '#fffdf0' });
  }
}
function seat(x, z, y, face) {                // 椅子（face: 座る人が向く向き 'x-','x+','z-','z+'）
  box('wood', x - 0.2, y + 0.40, z - 0.2, x + 0.2, y + 0.44, z + 0.2, { ns: 1, c: '#b98d55' });
  for (const [dx, dz] of [[-0.18, -0.18], [0.155, -0.18], [-0.18, 0.155], [0.155, 0.155]]) box('metal', x + dx, y, z + dz, x + dx + 0.025, y + 0.40, z + dz + 0.025, { ns: 1, c: '#a9b2ba', skip: 3 });      // 脚
  const b = 0.17;
  if (face === 'x-') box('wood', x + b, y + 0.44, z - 0.2, x + b + 0.03, y + 0.82, z + 0.2, { ns: 1, c: '#b98d55', skip: 2 });
  else if (face === 'x+') box('wood', x - b - 0.03, y + 0.44, z - 0.2, x - b, y + 0.82, z + 0.2, { ns: 1, c: '#b98d55', skip: 2 });
  else if (face === 'z-') box('wood', x - 0.2, y + 0.44, z + b, x + 0.2, y + 0.82, z + b + 0.03, { ns: 1, c: '#b98d55', skip: 2 });
  else box('wood', x - 0.2, y + 0.44, z - b - 0.03, x + 0.2, y + 0.82, z - b, { ns: 1, c: '#b98d55', skip: 2 });
}
function table(x0, z0, x1, z1, y, h, c, mat) { // 天板＋脚
  box(mat || 'wood', x0, y + h - 0.05, z0, x1, y + h, z1, { ns: 1, c });
  box('metal', x0 + 0.04, y, z0 + 0.04, x0 + 0.09, y + h - 0.05, z1 - 0.04, { ns: 1, skip: 3 });
  box('metal', x1 - 0.09, y, z0 + 0.04, x1 - 0.04, y + h - 0.05, z1 - 0.04, { ns: 1, skip: 3 });
  solid(x0, y, z0, x1, y + h, z1);
}
function blackboard(x, zc, y, len, face) {    // 西壁(face=+1) または 東壁(face=-1) の黒板
  const x0 = face > 0 ? x + 0.1 : x - 0.15;
  box('board', x0, y + 0.85, zc - len / 2, x0 + 0.05, y + 2.05, zc + len / 2, NS1);
  box('wood', x0 - 0.01, y + 0.80, zc - len / 2 - 0.05, x0 + 0.1, y + 0.85, zc + len / 2 + 0.05, { ns: 1, c: '#a8875a' });
}
// 棚：上の面には、扉や本の絵が出ないように、天板をのせる
function shelf(x0, z0, x1, z1, y, h, mat) { const t = y + (h || 1.8); box(mat || 'books', x0, y, z0, x1, t - 0.025, z1, { skip: 3 }); box(mat === 'locker' ? 'plain' : 'wood', x0 - 0.008, t - 0.025, z0 - 0.008, x1 + 0.008, t, z1 + 0.008, { ns: 1, c: mat === 'locker' ? '#e2dbc8' : '#9c7444' }); }

const FLOORMAT = { class: 'woodf', lab: 'woodf', pc: 'corr', prep: 'corr', wc: 'tile', tatami: 'tatami', lib: 'corr', office: 'corr',
  cook: 'tile', hall: 'corr', store: 'corr', nurse: 'corr', head: 'woodf', meet: 'woodf', rows: 'woodf', music: 'woodf', musicc: 'woodf', art: 'corr',
  shoes: 'conc', empty: 'corr', gym: 'gymf', dojo: 'tatami', kendo: 'gymf', train: 'woodf' };

// 教室の机を置かない席。lunch = まんなかの 4 席（くっつけた机を置く）、fes = うしろの 2 列（文化祭の準備で片づけた）
function classSkip(o, i, j) { return o.lunch ? (i === 1 || i === 2) && (j === 1 || j === 2) : o.fes ? i >= 3 : false; }
// 教室の机の位置（i = 前から何列目、j = 廊下側から何番目）。furnish の 'class' と同じ式
function deskPos(r, i, j) { return [r.x0 + 2.6 + i * 0.95, r.z0 + 0.6 + (r.z1 - r.z0 - 1.2) / 5 * (j + 0.5) - 0.32]; }
// 少し乱れた教室の、机 1 つぶんのずれ（seed = 教室ごとの種。0 なら、きちんと並んだ教室なので null）。
// dx・dz = 机の位置のずれ[m]、a = 机の向き[rad]、pull = いすを引いた長さ、side = いすの横ずれ、ca = いすの向き（ときどき、となりと話すように大きく横を向く）
function deskJit(seed, i, j) {
  if (!seed) return null;
  const h = k => hash2(i * 7 + k, j * 13 + k * 3, seed), sg = k => h(k) * 2 - 1, wild = h(9) < 0.14;
  return { dx: sg(1) * 0.07, dz: sg(2) * 0.09, a: sg(3) * (wild ? 0.30 : 0.11), pull: h(4) * h(4) * 0.38, side: sg(5) * 0.06, ca: sg(6) * (h(7) < 0.2 ? 0.9 : 0.22) };
}
// 生徒の机の脚：細い金属の脚 4 本と、天板の下の物入れ（写真の机）。(x, z) は天板の角（天板は 0.45 × 0.64）
function deskLegs(x, y, z) {
  for (const lx of [x + 0.02, x + 0.4]) for (const lz of [z + 0.03, z + 0.58]) box('metal', lx, y, lz, lx + 0.03, y + 0.66, lz + 0.03, { ns: 1, skip: 3 });
  box('metal', x + 0.04, y + 0.52, z + 0.05, x + 0.43, y + 0.535, z + 0.59, { ns: 1 });
}
// 机の天板の色。使いこんだ机ほど、少し濃く・黄色くなる（k = 0..1）
function deskTint(k) { return [255 - 34 * k, 255 - 44 * k, 255 - 60 * k]; }
// 部屋の中身。x0..x1 が東西、z0..z1 が南北。廊下は北側(z0)、窓は南側(z1) を基本とする。
function furnish(type, x0, z0, x1, z1, y, o) {
  o = o || {};
  const save = EXP; setExp(0);
  const w = x1 - x0, d = z1 - z0, xc = (x0 + x1) / 2, zc = (z0 + z1) / 2;
  if (type !== 'wc' && type !== 'store') lamp(x0, z0, x1, z1, y);
  if (type === 'class') {
    blackboard(x0, zc, y, 3.6, 1);
    table(x0 + 1.1, zc - 0.45, x0 + 1.6, zc + 0.45, y, 0.95, '#b08a58');
    const cols = 5, rows = Math.min(6, Math.floor((w - 3.2) / 0.95)), pz = (d - 1.2) / cols;
    for (let i = 0; i < rows; i++) for (let j = 0; j < cols; j++) {
      if (classSkip(o, i, j)) continue;                     // 場面づくりのために空けておく席（e2_seishun.js が別の物を置く）
      const x = x0 + 2.6 + i * 0.95, z = z0 + 0.6 + pz * (j + 0.5) - 0.32, jt = deskJit(o.messy, i, j);
      const tint = deskTint(hash2(i * 5 + 2, j * 9 + 4, Math.round(x0 * 3 + z0 * 7 + y * 11)) * (o.messy ? 1 : 0.6));          // 天板の色は 1 つずつ少しちがう（使用感）
      if (jt) {                                              // 少し乱れた教室：机は向きも位置も少しずつずれ、いすは引いたまま
        const cx = x + 0.225 + jt.dx, cz = z + 0.32 + jt.dz, ca = Math.cos(jt.a), sa = Math.sin(jt.a);
        rbox('wood', cx, cz, 0.225, 0.32, y + 0.66, y + 0.70, jt.a, { c: tint });
        for (const lz of [-0.285, 0.285]) for (const lx of [-0.19, 0.19]) rbox('metal', cx + lx * ca - lz * sa, cz + lx * sa + lz * ca, 0.015, 0.015, y, y + 0.66, jt.a, { skip: 3 });   // 細い金属の脚 4 本（写真）
        solid(cx - 0.19, y, cz - 0.27, cx + 0.19, y + 0.70, cz + 0.27);                                                           // 当たり判定は見た目より少し小さく（机のあいだを通れるように）
        const lx = 0.455 + jt.pull, sx = cx + lx * ca - jt.side * sa, sz = cz + lx * sa + jt.side * ca, an = jt.a + jt.ca, cb = Math.cos(an), sb = Math.sin(an);
        rbox('wood', sx, sz, 0.2, 0.2, y + 0.40, y + 0.44, an, { c: '#b98d55' });
        rbox('wood', sx + 0.185 * cb, sz + 0.185 * sb, 0.015, 0.2, y + 0.44, y + 0.82, an, { c: '#b98d55', skip: 2 });
        continue;
      }
      box('wood', x, y + 0.66, z, x + 0.45, y + 0.70, z + 0.64, { ns: 1, c: tint });
      deskLegs(x, y, z);
      solid(x, y, z, x + 0.45, y + 0.70, z + 0.64);
      seat(x + 0.68, z + 0.32, y, 'x-');
    }
    shelf(x1 - 0.55, z0 + 1.0, x1 - 0.1, z1 - 0.5, y, 0.95, 'locker');
  } else if (type === 'lab' || type === 'cook' || type === 'art') {
    blackboard(x0, zc, y, 3.2, 1);
    const top = type === 'cook' ? 'metal' : 'wood', tc = type === 'lab' ? '#3b3b3b' : type === 'art' ? '#c9b48f' : '#d6d9dc';
    const nx = Math.max(1, Math.floor((w - 3.2) / 3.0)), nz = d > 6 ? 2 : 1;
    for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) {
      const tx = x0 + 2.6 + i * 3.0, tz = z0 + d * (j + 0.5) / nz - 0.55;
      table(tx, tz, tx + 1.8, tz + 1.1, y, 0.8, tc, top);
      if (type === 'cook') box('metal', tx + 1.3, y + 0.8, tz + 0.2, tx + 1.75, y + 0.83, tz + 0.9, { ns: 1, c: '#7d8388' });
      for (let k = 0; k < 2; k++) { seat(tx + 0.5 + k * 0.8, tz - 0.3, y, 'z+'); seat(tx + 0.5 + k * 0.8, tz + 1.4, y, 'z-'); }
    }
    if (type === 'art') artExtras(x0, z0, x1, z1, y, o);                    // 石膏像のならぶ棚と、イーゼル（e5_rooms.js）
    // 棚は東の壁ぎわ。廊下まで占める部屋（調理室など）は入口が北東の角になるので、南側へ寄せて入口をふさがない
    if (o.full) shelf(x1 - 0.5, z1 - 3.0, x1 - 0.1, z1 - 0.6, y, 1.9, 'locker'); else shelf(x1 - 0.5, z0 + 0.6, x1 - 0.1, z0 + 3.0, y, 1.9, 'locker');
  } else if (type === 'pc') {
    furnishPC(x0, z0, x1, z1, y, o);                                        // 写真に合わせたパソコン室（e5_rooms.js）
  } else if (type === 'rows' || type === 'meet') {
    if (type !== 'meet') blackboard(x0, zc, y, 3.0, 1);
    const nr = Math.max(1, Math.floor((w - 3.4) / 1.5));
    for (let i = 0; i < nr; i++) {
      const tx = x0 + 2.6 + i * 1.5;
      for (const [za, zb] of [[z0 + 0.9, zc - 0.45], [zc + 0.45, z1 - 0.9]]) {
        table(tx, za, tx + 0.6, zb, y, 0.72, type === 'rows' ? '#eceae6' : '#c8a26a', type === 'rows' ? 'plain' : undefined);   // 講義室は白い長机（写真）
        const m = Math.max(1, Math.floor((zb - za) / 0.85));
        for (let k = 0; k < m; k++) seat(tx + 0.85, za + (zb - za) * (k + 0.5) / m, y, 'x-');
      }
    }
  } else if (type === 'lib') {
    furnishLib(x0, z0, x1, z1, y, o);                                       // 写真に合わせた図書室（e5_rooms.js）
  } else if (type === 'office') {
    const nx = Math.max(1, Math.floor((w - 2) / 3.2));
    for (let i = 0; i < nx; i++) {
      const tx = x0 + 1.4 + i * 3.2;
      for (let k = 0; k < Math.floor((d - 2.4) / 1.3); k++) {
        const z = z0 + 1.2 + k * 1.3;
        table(tx, z, tx + 0.7, z + 1.2, y, 0.72, '#c9ced3', 'metal'); table(tx + 0.72, z, tx + 1.42, z + 1.2, y, 0.72, '#c9ced3', 'metal');
        seat(tx - 0.3, z + 0.6, y, 'x+'); seat(tx + 1.72, z + 0.6, y, 'x-');
        box('plain', tx + 0.6, y + 0.75, z + 0.35, tx + 0.65, y + 1.1, z + 0.85, { ns: 1, c: '#22262b' });
      }
    }
    shelf(x0 + 0.15, z1 - 0.6, x0 + 2.5, z1 - 0.15, y, 1.8, 'locker');
  } else if (type === 'head') {
    table(xc - 0.9, z1 - 2.0, xc + 0.9, z1 - 1.2, y, 0.76, '#6e4a2a'); seat(xc, z1 - 0.8, y, 'z-');
    box('plain', xc - 1.4, y, z0 + 1.4, xc - 0.7, y + 0.45, z0 + 3.2, { c: '#5a3d2b', skip: 2 }); box('plain', xc + 0.7, y, z0 + 1.4, xc + 1.4, y + 0.45, z0 + 3.2, { c: '#5a3d2b', skip: 2 });
    table(xc - 0.4, z0 + 1.7, xc + 0.4, z0 + 2.9, y, 0.42, '#7b5632');
    shelf(x1 - 0.5, z0 + 0.8, x1 - 0.12, z1 - 0.8, y, 1.9);
  } else if (type === 'nurse') {
    for (let i = 0; i < Math.min(3, Math.floor((w - 3) / 1.6)); i++) {
      const bx0 = x1 - 1.3 - i * 1.6;
      box('plain', bx0, y, z1 - 2.4, bx0 + 0.95, y + 0.5, z1 - 0.4, { c: '#f7f7f4', skip: 2 });
      box('plain', bx0 - 0.3, y + 0.3, z1 - 2.6, bx0 - 0.27, y + 1.9, z1 - 0.3, { c: '#cfe3ea', ns: 1 });
    }
    table(x0 + 0.8, z0 + 1.2, x0 + 2.0, z0 + 1.9, y, 0.72, '#d6d6d0'); seat(x0 + 1.4, z0 + 2.3, y, 'z-');
    shelf(x0 + 0.12, z1 - 2.4, x0 + 0.5, z1 - 0.4, y, 1.8, 'locker');
  } else if (type === 'wc') {
    const n = Math.max(2, Math.floor((d - 1.6) / 1.0));
    if (o.west) {                              // 入口が東の壁にある部屋：個室は西の壁ぎわ、洗面台は北の壁ぎわ
      for (let i = 0; i < n; i++) {
        const z = z1 - 0.3 - (i + 1) * 1.0;
        box('plain', x0 + 1.46, y, z, x0 + 1.5, y + 2.0, z + 1.0, { c: '#cfe0d2', skip: 2 });
        box('plain', x0 + 0.1, y, z + 0.96, x0 + 1.5, y + 2.0, z + 1.0, { c: '#cfe0d2', skip: 2 });
      }
      box('plain', x0 + 2.6, y + 0.75, z0 + 0.1, x1 - 1.0, y + 0.85, z0 + 0.55, { c: '#f4f6f6' });
      box('plain', x0 + 2.6, y + 1.1, z0 + 0.1, x1 - 1.0, y + 1.9, z0 + 0.13, { c: '#bcd3dd', ns: 1 });
    } else {
      for (let i = 0; i < n; i++) {
        const z = z1 - 0.3 - (i + 1) * 1.0;
        box('plain', x1 - 1.5, y, z, x1 - 1.46, y + 2.0, z + 1.0, { c: '#cfe0d2', skip: 2 });
        box('plain', x1 - 1.5, y, z + 0.96, x1 - 0.1, y + 2.0, z + 1.0, { c: '#cfe0d2', skip: 2 });
      }
      box('plain', x0 + 0.1, y + 0.75, z1 - 2.4, x0 + 0.55, y + 0.85, z1 - 0.3, { c: '#f4f6f6' });
      box('plain', x0 + 0.1, y + 1.1, z1 - 2.4, x0 + 0.13, y + 1.9, z1 - 0.3, { c: '#bcd3dd', ns: 1 });
    }
  } else if (type === 'tatami') {
    table(xc - 0.9, zc - 0.5, xc + 0.9, zc + 0.5, y, 0.35, '#7a5230');
    box('shoji', x1 - 0.16, y + 0.3, z0 + 0.8, x1 - 0.11, y + 2.1, z1 - 0.8, NS1);
  } else if (type === 'music') {
    furnishMusic(x0, z0, x1, z1, y, o);                                     // いすと譜面台がならぶ音楽室（芸術棟・吹奏楽部の部室。e5_rooms.js）
  } else if (type === 'musicc') {
    furnishMusicC(x0, z0, x1, z1, y, o);                                    // 生徒の机がならぶ音楽室（3号館。e5_rooms.js）
  } else if (type === 'prep' || type === 'store') {
    // 棚は入口と反対側の壁へ（廊下の北側にある部屋は入口が z1 側なので z0 側に置く）
    if (o.north) shelf(x0 + 0.15, z0 + 0.15, x1 - 0.15, z0 + 0.6, y, 1.9, 'locker'); else shelf(x0 + 0.15, z1 - 0.6, x1 - 0.15, z1 - 0.15, y, 1.9, 'locker');
    if (w > 3 && d > 4) { table(xc - 0.7, z0 + 1.6, xc + 0.7, z0 + 2.3, y, 0.72, '#c8a26a'); seat(xc, z0 + 2.7, y, 'z-'); }
  } else if (type === 'shoes') {
    for (let x = x0 + 1.4; x < x1 - 1.2; x += 2.0) shelf(x, z0 + 1.0, x + 0.45, z1 - 1.6, y, 1.5, 'locker');
  } else if (type === 'train') {
    furnishTrain(x0, z0, x1, z1, y, o);                                     // 写真に合わせたトレーニング室（e5_rooms.js）
  }
  EXP = save;
}

// ---------- 1フロア分のプラン（廊下＋南側の部屋列＋北側の付属室） ----------
// c = { bld, fl, y, c0, c1, zs, cor:[x0,x1], S:[[x0,x1,名前,種類,opt]...], N:[...], endW, endE, top, acc, nd, grid, pil }
//   grid = 南の面の窓を、部屋割りに関係なく等間隔に grid 個並べる（写真の校舎は、柱と柱の間に同じ窓がくり返し並ぶ）
//   pil  = 南の面の窓と窓の間に、外へ張り出した白い柱を立て、階の境目に白い帯を回す（最上階には屋上の立ち上がりも付く）。pilW = 柱の幅の半分、pilD = 柱の出
//   proj = 窓の下の桃色のパネルを、柱と柱の間で外へせり出させる（出の長さ）。上の面はななめ、前の面は垂直。窓には灰色の枠と、白い筋かい（1〜3 階）が付く（2号館の写真）
const PIL_C = '#e4e0d4';                   // 外壁の柱・梁の白
function plan(c) {
  const y = c.y, c0 = c.c0, c1 = c.c1, zs = c.zs, S = c.S, N = (c.N || []).slice().sort((a, b) => a[0] - b[0]);
  const X0 = S[0][0], X1 = S[S.length - 1][1], mid = (c0 + c1) / 2, piers = new Set();
  const cors = Array.isArray(c.cor[0]) ? c.cor : [c.cor];        // 廊下は複数区間に分かれてもよい
  const inCor = (a, b) => cors.some(s => b > s[0] && a < s[1]);
  const save = EXP; setExp(0);
  // --- 廊下 ---
  for (const s of cors) {
    floorRect(s[0], c0, s[1], c1, y, 'woodf');                    // 写真の廊下は、教室と同じ寄せ木の床
    room('廊下', c.bld, c.fl, s[0], c0, s[1], c1, y, { pass: 1 });
    for (let x = s[0] + 2; x < s[1]; x += 6) box('lamp', x - 0.5, y + WH - 0.05, mid - 0.1, x + 0.5, y + WH - 0.01, mid + 0.1, { ns: 1, skip: 1 });
  }
  // --- 南側の部屋 ---
  const sop = [], cop = [];
  for (const it of S) {
    const x0 = it[0], x1 = it[1], name = it[2], type = it[3], o = it[4] || {}, w = x1 - x0, zt = o.full ? c0 : c1;
    if (type === 'stair') {
      if (!c.grid) sop.push(Wn((x0 + x1) / 2, Math.min(2.2, w - 1.4), 1.0, 2.4));
      piers.add(x0); piers.add(x1);
      if (inCor(x0, x1)) cop.push(O((x0 + x1) / 2, w - T));
      room('階段', c.bld, c.fl, x0, c1, x1, zs, y, { pass: 1 });
      continue;
    }
    floorRect(x0, zt, x1, zs, y, FLOORMAT[type] || 'woodf');
    if (name) room(name, c.bld, c.fl, x0, zt, x1, zs, y, { info: o.info, pass: o.pass, messy: o.messy });
    if (!o.bare) furnish(type, x0, zt, x1, zs, y, o);
    if (!o.noWin && !c.grid) {
      const n = Math.max(1, Math.round(w / 4));
      for (const wn of wins(x0, x1, n, w / n - 1.0)) if (!(o.exitS && Math.abs(wn.a - o.exitS) < wn.w / 2 + 1.3)) sop.push(wn);
      for (let k = 0; k <= n; k++) piers.add(x0 + w * k / n);
    }
    if (o.winS) for (const q of o.winS) sop.push(Wn(q[0], q[1], q[2], q[3]));     // 位置を決めて置く南の窓 [まんなか, 幅, 下の端, 上の端]（玄関の扉のわきの窓など。ふつうの窓は noWin で消しておく）
    if (o.exitS) sop.push(D(o.exitS, o.exitW || 2.2, 2.4));
    if (o.full || !inCor(x0, x1)) continue;
    if (o.open) { cop.push(O((x0 + x1) / 2, w - 1.2, 2.7)); continue; }
    const dxs = o.dx ? o.dx : (w >= 7 ? [x0 + 1.3, x1 - 1.3] : [x0 + Math.min(1.3, w / 2)]);
    for (const dx of dxs) cop.push(D(dx, 1.5));
    if (dxs.length === 2 && !o.noIW) cop.push(Wn((x0 + x1) / 2, w - 5.4, 1.1, 2.2));
    if (name) psign(name, 'x', dxs[0] + (dxs[0] < (x0 + x1) / 2 ? 0.95 : -0.95), y, c1 - T / 2, -1);
  }
  if (c.grid) {                                                    // 等間隔の窓（出入口と重なるものは置かない）
    const st = (X1 - X0) / c.grid, doors = sop.filter(op => op.k === 'd');
    for (let i = 0; i < c.grid; i++) { const a = X0 + st * (i + 0.5); if (!doors.some(d => Math.abs(a - d.a) < (st - 1.0) / 2 + d.w / 2 + 0.2)) sop.push(Wn(a, st - 1.0)); }
    for (let i = 0; i <= c.grid; i++) piers.add(X0 + st * i);
  }
  wall('x', zs, X0, X1, y, WH, 'ext', sop, { e: 150, acc: c.acc });
  floorCurtains(c, sop);                                           // 南の窓のカーテン（e6_green.js）
  if (c.pil) {                                                     // 外へ張り出した柱と、階の境目の帯
    const z0 = zs + T / 2, o = { c: PIL_C, e: 255 }, save2 = EXP, pw = c.pilW || 0.25, pd = c.pilD || 0.3; setExp(255);
    for (const x of piers) box('ext', x - pw, c.fl === 1 ? 0 : y - 0.3, z0, x + pw, y + FH - 0.3, z0 + pd, o);
    box('ext', X0 - pw, y + FH - 0.42, z0, X1 + pw, y + FH - 0.3, z0 + 0.16, o);
    if (c.top) box('ext', X0 - 0.35, y + FH - 0.3, z0 - 0.05, X1 + 0.35, y + FH + 0.95, z0 + Math.max(0.4, pd + 0.1), o);      // 屋上の立ち上がり（ここに校名の文字が付く）
    EXP = save2;
  }
  if (c.proj) {                                                    // 窓の下のパネルのせり出し、窓の灰色の枠、筋かい
    const z0 = zs + T / 2, d = c.proj, xs = [...piers].sort((a, b) => a - b), pw = c.pilW || 0.25, drs = sop.filter(op => op.k === 'd'), o = { c: c.acc, e: 255 }, save2 = EXP; setExp(255);
    for (let i = 0; i + 1 < xs.length; i++) {
      const xa = xs[i] + pw, xb = xs[i + 1] - pw, xm = (xa + xb) / 2;
      if (xb - xa < 1.6 || drs.some(q => q.a > xa && q.a < xb)) continue;
      const win = sop.find(op => op.k === 'w' && op.a > xa && op.a < xb);
      if (c.fl > 1) {
        const yA = y + 0.9, yB = y - 0.45, yC = y - 1.2;
        quad3('ext', [xa, yA, z0, xa, yB, z0 + d, xb, yB, z0 + d, xb, yA, z0], o);                    // ななめの上の面
        quad3('ext', [xa, yC, z0 + d, xb, yC, z0 + d, xb, yB, z0 + d, xa, yB, z0 + d], o);            // 前の面
        quad3('ext', [xa, yC, z0, xb, yC, z0, xb, yC, z0 + d, xa, yC, z0 + d], o);                    // 下の面
      }
      if (!win) continue;
      const wa = win.a - win.w / 2, wb = win.a + win.w / 2, GF = '#8d9297';
      box('plain', wa - 0.06, y + 0.66, z0, wb + 0.06, y + 0.9, z0 + 0.05, { c: GF, ns: 1 }); box('plain', wa - 0.06, y + 2.3, z0, wb + 0.06, y + 2.42, z0 + 0.05, { c: GF, ns: 1 });
      if (c.fl < 4) for (const xq of [wa + 0.25, wb - 0.25]) quad3('plain', [xm - 0.09, y + 0.95, zs + 0.05, xm + 0.09, y + 0.95, zs + 0.05, xq + 0.09, y + 2.25, zs + 0.05, xq - 0.09, y + 2.25, zs + 0.05], { c: '#f1efe8', e: 255 });
    }
    EXP = save2;
  }
  for (const s of cors) wall('x', c1, s[0], s[1], y, WH, 'wall', cop.filter(op => op.a > s[0] && op.a < s[1]), { e0: 0, e1: 0, c: '#d6b383' });   // 教室と廊下の間は、木の間仕切り（写真）
  // --- 間仕切りと妻壁 ---
  for (let i = 0; i <= S.length; i++) {
    const L = S[i - 1], R = S[i], x = R ? R[0] : X1;
    const fL = L && (L[4] || {}).full, fR = R && (R[4] || {}).full;
    if (!L || !R) {
      const end = !L ? c.endW : c.endE, full = !L ? fR : fL, ops = [];
      if (!full) {
        if (end === 'win') ops.push(Wn(mid, c1 - c0 - 1.0));
        else if (end === 'door') ops.push(D(mid, 1.8, 2.3));
        else if (end === 'open') ops.push(O(mid, c1 - c0 - T));
      }
      wall('z', x, c0, zs, y, WH, 'ext', ops, { e: 150 });
    } else if (fL || fR) {
      wall('z', x, c0, zs, y, WH, 'wall', (fL && fR) ? [] : [D(mid, 1.6)]);
      if (!(fL && fR)) { const F = fL ? L : R; if (F[2]) sign(F[2], x + (fL ? 0.115 : -0.115), y + 2.5, mid, fL ? 'x+' : 'x-', 0.3); }
    } else {
      const ops = [];
      if ((R[4] || {}).doorW || (L[4] || {}).doorE) ops.push(D(c1 + 1.6, 1.3));
      wall('z', x, c1, zs, y, WH, 'wall', ops);
    }
  }
  // --- 北側（廊下の外壁／付属室） ---
  let cur = X0;
  const northSeg = (a, b) => {
    if (b - a < 0.05) return;
    const n = Math.max(1, Math.round((b - a) / 4));
    let ops = c.noNWin ? [] : wins(a, b, n, (b - a) / n - 1.0);
    for (const dx of (c.ND || [])) if (dx > a && dx < b) {          // 北側の出入口
      ops = ops.filter(w => Math.abs(w.a - dx) > w.w / 2 + 1.2);
      ops.push(D(dx, 1.8, 2.3));
    }
    wall('x', c0, a, b, y, WH, 'ext', ops, { e: 150, e0: a === X0 ? undefined : 0, e1: b === X1 ? undefined : 0 });
  };
  const sides = new Map();
  for (const it of N) {
    const x0 = it[0], x1 = it[1], name = it[2], type = it[3], o = it[4] || {}, zn = c0 - (o.d || c.nd || 6), w = x1 - x0;
    northSeg(cur, x0); cur = x1;
    const ops = [];
    if (type === 'stair') ops.push(O(o.ox === undefined ? (x0 + x1) / 2 : o.ox, o.ow || w - T));
    else if (!o.noDoor) { const dx = o.dx === undefined ? (x0 + x1) / 2 : o.dx; ops.push(D(dx, 1.4)); if (name) psign(name, 'x', dx + 0.9, y, c0 + T / 2, 1); }
    wall('x', c0, x0, x1, y, WH, 'wall', ops, { e0: x0 === X0 ? undefined : 0, e1: x1 === X1 ? undefined : 0 });
    if (type !== 'stair') {
      floorRect(x0, zn, x1, c0, y, FLOORMAT[type] || 'woodf');
      if (!o.bare) furnish(type, x0, zn, x1, c0, y, Object.assign({ north: 1 }, o));
    }
    if (name || type === 'stair') room(name || '階段', c.bld, c.fl, x0, zn, x1, c0, y, { info: o.info, pass: type === 'stair' || o.pass });
    const nw = type === 'wc' ? [Wn((x0 + x1) / 2, Math.min(1.6, w - 1.2), 1.7, 2.4)] : type === 'stair' ? [Wn((x0 + x1) / 2, Math.min(3, w - 1.4), 1.0, 2.4)] : wins(x0, x1, Math.max(1, Math.round(w / 4)), w / Math.max(1, Math.round(w / 4)) - 1.0);
    if (o.exitN) nw.push(D(o.exitN, 1.8, 2.3));
    wall('x', zn, x0, x1, y, WH, 'ext', o.noWin ? [] : nw, { e: 150 });
    for (const [x, dr] of [[x0, o.doorW], [x1, o.doorE]]) {
      const s = sides.get(x) || { zn: 1e9, ops: [] };
      s.zn = Math.min(s.zn, zn); if (dr) s.ops.push(D(c0 - 1.6, 1.3));
      sides.set(x, s);
    }
    if (c.top || o.top) roofRect(x0, zn, x1, c0, y + FH, c.roofM, c.roofC);
  }
  northSeg(cur, X1);
  for (const [x, s] of sides) wall('z', x, s.zn, c0, y, WH, 'ext', s.ops, { e: 150 });
  if (c.top) roofRect(X0, c0, X1, zs, y + FH, c.roofM, c.roofC);
  EXP = save;
}

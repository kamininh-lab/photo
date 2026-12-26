'use strict';
// ============================================================
//  a_core.js : 数学・WebGL・マテリアル・基本形状・当たり判定
// ============================================================
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
let _seed = 20270411;
function rnd() { _seed = (_seed * 1664525 + 1013904223) >>> 0; return _seed / 4294967296; }
function rr(a, b) { return a + (b - a) * rnd(); }
// 別系統の乱数（あとから足した飾りが、既存の校舎や木の乱数の並びを変えないようにする）
function mkRnd(seed) { let s = seed >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }

// ---------- 行列 ----------
function m4persp(fovy, asp, n, f) {
  const t = 1 / Math.tan(fovy / 2), o = new Float32Array(16);
  o[0] = t / asp; o[5] = t; o[10] = (f + n) / (n - f); o[11] = -1; o[14] = 2 * f * n / (n - f);
  return o;
}
function m4mul(a, b) {
  const o = new Float32Array(16);
  for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) {
    let s = 0;
    for (let k = 0; k < 4; k++) s += a[k * 4 + r] * b[c * 4 + k];
    o[c * 4 + r] = s;
  }
  return o;
}
// yaw=0 で北(-Z)を向く。yaw が増えると右(東)へ回る。
function camBasis(yaw, pitch) {
  const cp = Math.cos(pitch), sp = Math.sin(pitch), sy = Math.sin(yaw), cy = Math.cos(yaw);
  return { f: [sy * cp, sp, -cy * cp], r: [cy, 0, sy], u: [-sy * sp, cp, cy * sp] };
}
function m4view(e, b) {
  const f = b.f, r = b.r, u = b.u, o = new Float32Array(16);
  o[0] = r[0]; o[4] = r[1]; o[8] = r[2]; o[12] = -(r[0] * e[0] + r[1] * e[1] + r[2] * e[2]);
  o[1] = u[0]; o[5] = u[1]; o[9] = u[2]; o[13] = -(u[0] * e[0] + u[1] * e[1] + u[2] * e[2]);
  o[2] = -f[0]; o[6] = -f[1]; o[10] = -f[2]; o[14] = f[0] * e[0] + f[1] * e[1] + f[2] * e[2];
  o[15] = 1;
  return o;
}

// ---------- 頂点バッファ（マテリアルごと） ----------
class Batch {
  constructor() {
    this.f = new Float32Array(8 * 2048); this.c = new Uint8Array(4 * 2048);
    this.ix = new Uint32Array(6 * 1024); this.nv = 0; this.ni = 0;
  }
  vert(x, y, z, nx, ny, nz, u, v, col, a) {
    if ((this.nv + 1) * 8 > this.f.length) {
      const f = new Float32Array(this.f.length * 2); f.set(this.f); this.f = f;
      const c = new Uint8Array(this.c.length * 2); c.set(this.c); this.c = c;
    }
    let o = this.nv * 8; const f = this.f;
    f[o] = x; f[o + 1] = y; f[o + 2] = z; f[o + 3] = nx; f[o + 4] = ny; f[o + 5] = nz; f[o + 6] = u; f[o + 7] = v;
    o = this.nv * 4; const c = this.c;
    c[o] = col[0]; c[o + 1] = col[1]; c[o + 2] = col[2]; c[o + 3] = a;
    return this.nv++;
  }
  tri4(a, b, c, d) {
    if (this.ni + 6 > this.ix.length) { const n = new Uint32Array(this.ix.length * 2); n.set(this.ix); this.ix = n; }
    const i = this.ix, o = this.ni;
    i[o] = a; i[o + 1] = b; i[o + 2] = c; i[o + 3] = a; i[o + 4] = c; i[o + 5] = d;
    this.ni += 6;
  }
}

// 表札テクスチャの割り当て。style: 0=室名札, 1=大看板(濃紺), 2=案内(緑), 3=壁にじかに付けた切り文字（屋上の校名。地は外壁の白、枠なし）, 4=門の表札（濃い板に明るい字）, 5=門の案内（白地に赤い枠）
function signUV(text, style) {
  const S = MAT.sign, key = (style || 0) + '|' + text;
  if (S.map.has(key)) return S.map.get(key);
  const g = S.g, big = style === 1 || style === 3 || style === 4, fs = big ? 84 : 46, h = big ? 116 : 64;
  g.font = 'bold ' + fs + 'px "Yu Gothic","Meiryo","Hiragino Sans",sans-serif';
  const w = Math.ceil(g.measureText(text).width) + (big ? 64 : 30);
  if (S.x + w + 6 > 2048) { S.x = 6; S.y += S.rowH + 8; S.rowH = 0; }
  const x = S.x, y = S.y;
  g.fillStyle = style === 1 ? '#1d3557' : style === 2 ? '#1f6b45' : style === 3 ? '#d9d5c9' : style === 4 ? '#3a3d40' : '#fbfbf6';
  g.fillRect(x - 3, y - 3, w + 6, h + 6);
  if (style === 5) { g.strokeStyle = '#d0342c'; g.lineWidth = 6; g.strokeRect(x + 3, y + 3, w - 6, h - 6); }
  else if (style !== 3 && style !== 4) { g.strokeStyle = style ? '#f3e9c6' : '#2b2b2b'; g.lineWidth = 3; g.strokeRect(x + 2.5, y + 2.5, w - 5, h - 5); }
  g.fillStyle = style === 3 ? '#4a4d50' : style === 4 ? '#d9d2bd' : style === 5 ? '#1a1a1a' : style ? '#ffffff' : '#16233b'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText(text, x + w / 2, y + h / 2 + 3);
  const uv = { u0: x / 2048, v0: y / 2048, u1: (x + w) / 2048, v1: (y + h) / 2048, asp: w / h };
  S.x += w + 8; S.rowH = Math.max(S.rowH, h);
  S.map.set(key, uv);
  return uv;
}

// ---------- 色 ----------
const _colCache = new Map();
const WHITE = [255, 255, 255];
function col(c) {
  if (!c) return WHITE;
  if (typeof c !== 'string') return c;
  let v = _colCache.get(c);
  if (!v) { const n = parseInt(c.slice(1), 16); v = [(n >> 16) & 255, (n >> 8) & 255, n & 255]; _colCache.set(c, v); }
  return v;
}

// ---------- 当たり判定用の箱 ----------
const SOL = { a: new Float32Array(6 * 4096), n: 0, fl: new Uint8Array(4096), k: 0 };      // fl = 箱の種類（0 ふつう・1 ガラス・2 消してある動く壁）、k = いま作っている箱の種類
function solidRaw(x0, y0, z0, x1, y1, z1) {
  if ((SOL.n + 1) * 6 > SOL.a.length) { const a = new Float32Array(SOL.a.length * 2), f = new Uint8Array(SOL.fl.length * 2); a.set(SOL.a); SOL.a = a; f.set(SOL.fl); SOL.fl = f; }
  const o = SOL.n * 6, a = SOL.a;
  a[o] = x0; a[o + 1] = y0; a[o + 2] = z0; a[o + 3] = x1; a[o + 4] = y1; a[o + 5] = z1;
  SOL.fl[SOL.n++] = SOL.k;
}

// ---------- 配置変換 ----------
// 建物を作る関数を place() で包むと、その中で作る形状すべてに「平行移動＋90度単位の回転」がかかる。
// 上空写真に合わせて建物ごと移動・回転するために使う。rot=1 で建物の +x が世界の +z（南側）を向く。
let XF = null;
// oy を渡すと、その中で作る形状すべての高さもずれる（低い地面に建つ体育館などに使う）
function place(ox, oz, rot, fn, oy) { const save = XF; XF = { ox, oz, rot: rot || 0, oy: oy || 0 }; try { fn(); } finally { XF = save; } }
function xfP(x, z) {
  const t = XF;
  if (!t) return [x, z];
  if (t.rot === 1) return [t.ox - z, t.oz + x];
  if (t.rot === 2) return [t.ox - x, t.oz - z];
  if (t.rot === 3) return [t.ox + z, t.oz - x];
  return [t.ox + x, t.oz + z];
}
// 矩形 (x0,z0)-(x1,z1) を変換して [x0,z0,x1,z1]（小さい順）を返す
function xfR(x0, z0, x1, z1) {
  if (!XF) return [x0, z0, x1, z1];
  const a = xfP(x0, z0), b = xfP(x1, z1);
  return [Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[0], b[0]), Math.max(a[1], b[1])];
}
// 面マスク（4:+X 8:-X 16:+Z 32:-Z）を回転に合わせて付け替える
function xfSkip(sk, rot) {
  if (!rot) return sk;
  const m = rot === 1 ? [16, 32, 8, 4] : rot === 2 ? [8, 4, 32, 16] : [32, 16, 4, 8];   // +X,-X,+Z,-Z の行き先
  return (sk & 3) | (sk & 4 ? m[0] : 0) | (sk & 8 ? m[1] : 0) | (sk & 16 ? m[2] : 0) | (sk & 32 ? m[3] : 0);
}
function solid(x0, y0, z0, x1, y1, z1) { const r = xfR(x0, z0, x1, z1), d = XF ? XF.oy : 0; solidRaw(r[0], y0 + d, r[1], r[2], y1 + d, r[3]); }

// ---------- 日当たり（屋内=0 / 屋外=255）の既定値 ----------
let EXP = [255, 255, 255];           // [上面, 下面, 側面]
function setExp(t, b, s) { EXP = [t, b === undefined ? t : b, s === undefined ? t : s]; }

// ---------- 高さマップ（その地点の屋根の高さ。空の明るさ・雨よけの判定に使う） ----------
const HM = { x0: -72, z0: -128, cell: 0.25, w: 1000, h: 1040, d: null };   // x -72..178, z -128..132
HM.d = new Float32Array(HM.w * HM.h).fill(-100);
function hrec(x0, z0, x1, z1, y) {
  const i0 = Math.max(0, Math.floor((x0 - HM.x0) / HM.cell)), i1 = Math.min(HM.w - 1, Math.ceil((x1 - HM.x0) / HM.cell) - 1);
  const j0 = Math.max(0, Math.floor((z0 - HM.z0) / HM.cell)), j1 = Math.min(HM.h - 1, Math.ceil((z1 - HM.z0) / HM.cell) - 1);
  for (let j = j0; j <= j1; j++) { const o = j * HM.w; for (let i = i0; i <= i1; i++) if (HM.d[o + i] < y) HM.d[o + i] = y; }
}
function hmapAt(x, z) {
  const i = Math.floor((x - HM.x0) / HM.cell), j = Math.floor((z - HM.z0) / HM.cell);
  return (i < 0 || j < 0 || i >= HM.w || j >= HM.h) ? -100 : HM.d[j * HM.w + i];
}

// ---------- 箱 ----------
// o: {c:色, cover:当たり判定なしでも屋根として扱う, skip:面マスク(1:+Y 2:-Y 4:+X 8:-X 16:+Z 32:-Z), ns:当たり判定なし, s:UVスケール}
function box(mat, x0, y0, z0, x1, y1, z1, o) {
  o = o || {};
  let sk = o.skip || 0;
  if (XF) { const r = xfR(x0, z0, x1, z1); x0 = r[0]; z0 = r[1]; x1 = r[2]; z1 = r[3]; sk = xfSkip(sk, XF.rot); y0 += XF.oy; y1 += XF.oy; }
  const M = MAT[mat], B = M.batch, c = col(o.c), s = 1 / (o.s || M.scale);
  let e = o.e === undefined ? EXP : o.e;
  if (typeof e === 'number') e = [e, e, e];
  const eT = e[0], eB = e[1], eS = e[2];
  let a, b, d, f;
  if (!(sk & 1)) {
    a = B.vert(x0, y1, z0, 0, 1, 0, x0 * s, z0 * s, c, eT); b = B.vert(x0, y1, z1, 0, 1, 0, x0 * s, z1 * s, c, eT);
    d = B.vert(x1, y1, z1, 0, 1, 0, x1 * s, z1 * s, c, eT); f = B.vert(x1, y1, z0, 0, 1, 0, x1 * s, z0 * s, c, eT); B.tri4(a, b, d, f);
  }
  if (!(sk & 2)) {
    a = B.vert(x0, y0, z0, 0, -1, 0, x0 * s, z0 * s, c, eB); b = B.vert(x1, y0, z0, 0, -1, 0, x1 * s, z0 * s, c, eB);
    d = B.vert(x1, y0, z1, 0, -1, 0, x1 * s, z1 * s, c, eB); f = B.vert(x0, y0, z1, 0, -1, 0, x0 * s, z1 * s, c, eB); B.tri4(a, b, d, f);
  }
  if (!(sk & 4)) {
    a = B.vert(x1, y0, z0, 1, 0, 0, z0 * s, -y0 * s, c, eS); b = B.vert(x1, y1, z0, 1, 0, 0, z0 * s, -y1 * s, c, eS);
    d = B.vert(x1, y1, z1, 1, 0, 0, z1 * s, -y1 * s, c, eS); f = B.vert(x1, y0, z1, 1, 0, 0, z1 * s, -y0 * s, c, eS); B.tri4(a, b, d, f);
  }
  if (!(sk & 8)) {
    a = B.vert(x0, y0, z0, -1, 0, 0, z0 * s, -y0 * s, c, eS); b = B.vert(x0, y0, z1, -1, 0, 0, z1 * s, -y0 * s, c, eS);
    d = B.vert(x0, y1, z1, -1, 0, 0, z1 * s, -y1 * s, c, eS); f = B.vert(x0, y1, z0, -1, 0, 0, z0 * s, -y1 * s, c, eS); B.tri4(a, b, d, f);
  }
  if (!(sk & 16)) {
    a = B.vert(x0, y0, z1, 0, 0, 1, x0 * s, -y0 * s, c, eS); b = B.vert(x1, y0, z1, 0, 0, 1, x1 * s, -y0 * s, c, eS);
    d = B.vert(x1, y1, z1, 0, 0, 1, x1 * s, -y1 * s, c, eS); f = B.vert(x0, y1, z1, 0, 0, 1, x0 * s, -y1 * s, c, eS); B.tri4(a, b, d, f);
  }
  if (!(sk & 32)) {
    a = B.vert(x0, y0, z0, 0, 0, -1, x0 * s, -y0 * s, c, eS); b = B.vert(x0, y1, z0, 0, 0, -1, x0 * s, -y1 * s, c, eS);
    d = B.vert(x1, y1, z0, 0, 0, -1, x1 * s, -y1 * s, c, eS); f = B.vert(x1, y0, z0, 0, 0, -1, x1 * s, -y0 * s, c, eS); B.tri4(a, b, d, f);
  }
  if (!o.ns) solidRaw(x0, y0, z0, x1, y1, z1);
  if (!o.ns || o.cover) { hrec(x0, z0, x1, z1, y1); if (M.kind === 'opaque' && !M.emissive && !M.leafy) gvRec(x0, y0, z0, x1, y1, z1); }     // 屋根・壁として高さマップに記録（明るさの立体地図にも）
  if (mat === 'lamp') GV.lamps.push([(x0 + x1) / 2, y0, (z0 + z1) / 2, Math.max(x1 - x0, z1 - z0), Math.max((x1 - x0) * (z1 - z0), (x1 - x0) * (y1 - y0), (z1 - z0) * (y1 - y0))]);
}

// ---------- 水平に回した箱（机やいすを少し斜めに置くため） ----------
// (cx, cz) が中心、hw・hd が幅と奥行きの半分、a が回す角度（ラジアン）。当たり判定は付けない（必要なら solid を別に呼ぶ）
function rbox(mat, cx, cz, hw, hd, y0, y1, a, o) {
  o = o || {};
  if (XF) { y0 += XF.oy; y1 += XF.oy; }
  const M = MAT[mat], B = M.batch, c = col(o.c), s = 1 / (o.s || M.scale), sk = o.skip || 0, w2 = hw * 2, d2 = hd * 2;
  let e = o.e === undefined ? EXP : o.e;
  if (typeof e === 'number') e = [e, e, e];
  const ca = Math.cos(a), sa = Math.sin(a);
  const P = (lx, lz) => { let x = cx + lx * ca - lz * sa, z = cz + lx * sa + lz * ca; if (XF) { const p = xfP(x, z); x = p[0]; z = p[1]; } return [x, z]; };
  const p00 = P(-hw, -hd), p10 = P(hw, -hd), p11 = P(hw, hd), p01 = P(-hw, hd);
  const ax = [(p10[0] - p00[0]) / w2, (p10[1] - p00[1]) / w2], az = [(p01[0] - p00[0]) / d2, (p01[1] - p00[1]) / d2];   // 箱の +x・+z が向いている方角（面の法線に使う）
  const V = (p, y, n0, n1, n2, u, v, ee) => B.vert(p[0], y, p[1], n0, n1, n2, u * s, v * s, c, ee);
  if (!(sk & 1)) B.tri4(V(p00, y1, 0, 1, 0, 0, 0, e[0]), V(p01, y1, 0, 1, 0, 0, d2, e[0]), V(p11, y1, 0, 1, 0, w2, d2, e[0]), V(p10, y1, 0, 1, 0, w2, 0, e[0]));
  if (!(sk & 2)) B.tri4(V(p00, y0, 0, -1, 0, 0, 0, e[1]), V(p10, y0, 0, -1, 0, w2, 0, e[1]), V(p11, y0, 0, -1, 0, w2, d2, e[1]), V(p01, y0, 0, -1, 0, 0, d2, e[1]));
  B.tri4(V(p10, y0, ax[0], 0, ax[1], 0, -y0, e[2]), V(p10, y1, ax[0], 0, ax[1], 0, -y1, e[2]), V(p11, y1, ax[0], 0, ax[1], d2, -y1, e[2]), V(p11, y0, ax[0], 0, ax[1], d2, -y0, e[2]));
  B.tri4(V(p00, y0, -ax[0], 0, -ax[1], 0, -y0, e[2]), V(p01, y0, -ax[0], 0, -ax[1], d2, -y0, e[2]), V(p01, y1, -ax[0], 0, -ax[1], d2, -y1, e[2]), V(p00, y1, -ax[0], 0, -ax[1], 0, -y1, e[2]));
  B.tri4(V(p01, y0, az[0], 0, az[1], 0, -y0, e[2]), V(p11, y0, az[0], 0, az[1], w2, -y0, e[2]), V(p11, y1, az[0], 0, az[1], w2, -y1, e[2]), V(p01, y1, az[0], 0, az[1], 0, -y1, e[2]));
  B.tri4(V(p00, y0, -az[0], 0, -az[1], 0, -y0, e[2]), V(p00, y1, -az[0], 0, -az[1], 0, -y1, e[2]), V(p10, y1, -az[0], 0, -az[1], w2, -y1, e[2]), V(p10, y0, -az[0], 0, -az[1], w2, -y0, e[2]));
}

// ---------- 垂直の板（看板・ガラスなど） ----------
// ax:'x' なら x=c の面（a は z）、'z' なら z=c の面（a は x）。face=+1/-1 が法線の向き。
function vquad(mat, ax, c, a0, a1, y0, y1, face, uv, o) {
  o = o || {};
  if (XF) {                                  // 配置変換：面の軸・位置・向きを世界座標に直す
    const r = XF.rot, X = XF.ox, Z = XF.oz, p = a0, q = a1;
    y0 += XF.oy; y1 += XF.oy;
    if (ax === 'x') {
      if (r === 0) { c += X; a0 = p + Z; a1 = q + Z; }
      else if (r === 1) { ax = 'z'; c = Z + c; a0 = X - q; a1 = X - p; }
      else if (r === 2) { c = X - c; a0 = Z - q; a1 = Z - p; face = -face; }
      else { ax = 'z'; c = Z - c; a0 = X + p; a1 = X + q; face = -face; }
    } else {
      if (r === 0) { c += Z; a0 = p + X; a1 = q + X; }
      else if (r === 1) { ax = 'x'; c = X - c; a0 = Z + p; a1 = Z + q; face = -face; }
      else if (r === 2) { c = Z - c; a0 = X - q; a1 = X - p; face = -face; }
      else { ax = 'x'; c = X + c; a0 = Z - q; a1 = Z - p; }
    }
  }
  const B = MAT[mat].batch, cc = col(o.c), e = o.e === undefined ? EXP[2] : o.e;
  const L = ((ax === 'z') === (face > 0)) ? a0 : a1, R = L === a0 ? a1 : a0;
  const u0 = uv ? uv.u0 : 0, u1 = uv ? uv.u1 : 1, v0 = uv ? uv.v0 : 0, v1 = uv ? uv.v1 : 1;
  const nx = ax === 'x' ? face : 0, nz = ax === 'z' ? face : 0;
  const P = (a, y, u, v) => ax === 'x' ? B.vert(c, y, a, nx, 0, nz, u, v, cc, e) : B.vert(a, y, c, nx, 0, nz, u, v, cc, e);
  B.tri4(P(L, y0, u0, v1), P(R, y0, u1, v1), P(R, y1, u1, v0), P(L, y1, u0, v0));
}
// ---------- 水平の板（床仕上げ・地面のライン） ----------
function hquad(mat, x0, z0, x1, z1, y, o) {
  o = o || {};
  if (XF) { const r = xfR(x0, z0, x1, z1); x0 = r[0]; z0 = r[1]; x1 = r[2]; z1 = r[3]; y += XF.oy; }
  const M = MAT[mat], B = M.batch, c = col(o.c), s = 1 / (o.s || M.scale), e = o.e === undefined ? EXP[0] : o.e;
  const a = B.vert(x0, y, z0, 0, 1, 0, x0 * s, z0 * s, c, e), b = B.vert(x0, y, z1, 0, 1, 0, x0 * s, z1 * s, c, e);
  const d = B.vert(x1, y, z1, 0, 1, 0, x1 * s, z1 * s, c, e), f = B.vert(x1, y, z0, 0, 1, 0, x1 * s, z0 * s, c, e);
  B.tri4(a, b, d, f);
}
// 任意の四角形（丘・屋根など）。p は 12 要素、反時計回り。
function quad3(mat, p, o) {
  o = o || {};
  if (XF) { p = p.slice(); for (let i = 0; i < 4; i++) { const t = xfP(p[i * 3], p[i * 3 + 2]); p[i * 3] = t[0]; p[i * 3 + 2] = t[1]; p[i * 3 + 1] += XF.oy; } }
  const M = MAT[mat], B = M.batch, c = col(o.c), s = 1 / (o.s || M.scale), e = o.e === undefined ? 255 : o.e;
  const ux = p[6] - p[0], uy = p[7] - p[1], uz = p[8] - p[2], vx = p[9] - p[3], vy = p[10] - p[4], vz = p[11] - p[5];      // 対角線から向きを決める（三角形につぶれた四角でも、向きが出る）
  let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
  const l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l;
  const id = [];
  for (let i = 0; i < 4; i++) id.push(B.vert(p[i * 3], p[i * 3 + 1], p[i * 3 + 2], nx, ny, nz, p[i * 3] * s, p[i * 3 + 2] * s, c, e));
  B.tri4(id[0], id[1], id[2], id[3]);
}

// 看板。dir: 'x+','x-','z+','z-' が板の向き（法線）。h=高さ[m]、幅は文字数から自動。
function sign(text, x, y, z, dir, h, style) {
  const uv = signUV(text, style || 0), w = h * uv.asp, ax = dir[0], face = dir[1] === '+' ? 1 : -1;
  if (ax === 'x') vquad('sign', 'x', x, z - w / 2, z + w / 2, y - h / 2, y + h / 2, face, uv);
  else vquad('sign', 'z', z, x - w / 2, x + w / 2, y - h / 2, y + h / 2, face, uv);
  return w;
}
// 両面の突き出し看板（廊下で見やすいように壁から直角に出す）
function sign2(text, x, y, z, ax, h) {
  const d = 0.012;
  if (ax === 'x') { sign(text, x + d, y, z, 'x+', h); sign(text, x - d, y, z, 'x-', h); }
  else { sign(text, x, y, z + d, 'z+', h); sign(text, x, y, z - d, 'z-', h); }
}

// ---------- 当たり判定の空間グリッド ----------
const CELL = 4;
let GRID = null;
function buildGrid() {
  GRID = new Map();
  const a = SOL.a;
  for (let i = 0; i < SOL.n; i++) {
    const o = i * 6;
    const cx0 = Math.floor(a[o] / CELL), cx1 = Math.floor(a[o + 3] / CELL), cz0 = Math.floor(a[o + 2] / CELL), cz1 = Math.floor(a[o + 5] / CELL);
    for (let cx = cx0; cx <= cx1; cx++) for (let cz = cz0; cz <= cz1; cz++) {
      const k = (cx + 2048) * 4096 + (cz + 2048);
      let l = GRID.get(k); if (!l) { l = []; GRID.set(k, l); }
      l.push(i);
    }
  }
}
// ---------- 配置と地面の高さ ----------
// 建物の位置と大きさは、国土地理院の基盤地図情報（建物の外周線・道路の縁）、OpenStreetMap の建物の外形、上空写真を重ねて決めた。
// 座標は、1号館の南西の角のあたりを基準に、x が東北東（方位 63.5 度）、z が南南東。単位は m。1号館（x 4..88、z 0..12）は、公式の外形とそのまま重なる。
// 地面の高さは、国土地理院の標高データ（航空レーザ測量の 5m メッシュ）による。校舎の建つ地面（1号館・本館・中庭。標高 約 11.6m）を 0 とする：
//  ・グラウンド、体育館の 1 階、プール、芸術棟、弓道場、正門、南の道 … 標高 約 7.4m → LOW = −4.2
//  ・3号館の 1 階（東の道と同じ高さの、柱だけの駐車場）… 道の標高 約 10.2m → MID = −1.4
//  ・体育館の 2 階テラス … グラウンドから大階段で 31 段（4.65m。写真の段の数から）→ TERRACE = +0.45
// グラウンド（土の面）は、東西 75m・南北 約 77m（スタンドをのぞく）。北の辺（z0 から 6.75m）は、1号館の前から下りてくるスタンド
const FIELD = { x0: 5, x1: 80, z0: 14.5, z1: 98, y: -4.2 };
const NORTH_DEG = 26.5;   // 校舎は東西から 26.5 度傾いている。世界の -Z 方向は、真北から西へ 26.5 度
const LOW = FIELD.y, MID = -1.4, TERRACE = 0.45;
const EASTX = 150.5;      // 東の塀（道の西の縁）の x
// 低い側の範囲 [x0, z0, x1, z1]（グラウンドのほか）。e_site.js が、同じ範囲に低い地面を敷く
// （どの 2 つも重ならないように分けてある。重なると、地面が 2 枚重なって、ちらつく）
const LZ = [
  [80, 38, EASTX, 131],                                                   // 体育館・プール・芸術棟・弓道場のまわり（グラウンドの東の通路から東）
  [2, 98, 80, 120],                                                       // グラウンドの南（駐車場と正門）
  [80, 12.5, 88, 25], [80, 25, 84, 38],                                   // 昇降口とその前、そこから南へ続く通路（ヒマラヤスギの立つ所の西）
  [0, 120, 80, 142], [80, 131, 180, 142], [EASTX, 55, 180, 131],          // 敷地の外：南の道と、東の道の南の部分
];
// 3号館の東の門のわき（北の門柱のすぐ北）から、本館の前の通路へ上がる階段：東西と、上がりきる所の z（10 段。東の塀ぞい）
const GS = { x0: 147.6, x1: EASTX - 0.15, z0: 21.5 };
// 3号館の 1 階と同じ高さの範囲（3号館、その西の前庭、東の門の前の道、門のわきの階段の所）。南の端は、第1体育館の北の壁
const MZ = [[97, 24.5, EASTX, 38], [EASTX, 25, 180, 38], [GS.x0, GS.z0, EASTX, 24.5]];
const inRects = (R, x, z) => { for (const r of R) if (x >= r[0] && x < r[2] && z > r[1] && z <= r[3]) return true; return false; };
function lowZone(x, z) { return inRects(LZ, x, z); }
function midZone(x, z) { return inRects(MZ, x, z); }
function terrainY(x, z) { return (x > FIELD.x0 && x < FIELD.x1 && z > FIELD.z0 && z < FIELD.z1) ? FIELD.y : lowZone(x, z) ? LOW : midZone(x, z) ? MID : 0; }
// その場所の地面の高さの区分（低い側なら LOW、3号館の高さなら MID、ほかは 0）。ワープ先や、地面から立てる柱の足もとを決めるのに使う
function groundY(x, z) { return terrainY(x, z); }
// 建物の位置（公式の外形から）。c_school1.js・d_school2.js・e_site.js・e2_seishun.js・e4_photo.js が使う
const HON = { x0: 94.5, x1: 142.5, dz: 7.5, px0: 128.8, px1: 136.8, pd: 3.0 };   // 本館：東西の端と、1号館から南へずれている量（廊下の北の面が z = dz、南の面が z = dz + 11）。px0..px1 = 正面玄関の車寄せ（南の面の東寄りに張り出す庇）の東西、pd = その出の長さ
const N2 = { x0: 88, x1: 145 };                            // 2号館：東西の端（南北は z −24..−13）
const KO = { dx: 2.5, dz: 4.0, len: 3.5, brx: 100.35 };    // 交龍館：もとの作り（x 92 から東、z −10.5..2）からの平行移動、東西にのばした長さ、2号館への渡り廊下の位置（建物の中の x）
const BRX = KO.dx + KO.brx;                                // 交龍館と 2号館をつなぐ渡り廊下の位置（世界の x）
const S3 = { dx: 12.5, dz: 4.5, gate: 137.6 };             // 3号館：もとの作り（x 92..132、z 20..32）からの平行移動 → x 104.5..144.5、z 24.5..36.5。gate = 東の門柱の位置（建物の中の x。東の塀の線に合わせる）
const WK = { x0: 90.5, x1: 94.3 };                         // 2 階の渡り廊下（連絡部 → 体育館のテラス）の東西
const GYM = { x0: 96, x1: 142, z0: 38, za: 78, z1: 94.5, tx: 88, bx: 90, px: 82, pz: 48 };   // 第1体育館：本体の東西、北の端・アリーナの南の端・南の端、テラスの西の端、部室の西の面、北西の張り出しの西の端と南の端
const KY = { dx: 9.4, dz: 13 };                            // 弓道場：もとの作り（x 133..141、z 57..93）からの平行移動 → x 142.4..150.4、z 70..106（東の壁が、そのまま道との境になる）

const PR = 0.3, PH = 1.7, STEPUP = 0.36; let CUP = STEPUP;      // CUP = いま、歩いて上がれる高さ（紅と蒼が観覧席にいるあいだだけ、1 段ぶんまで上がる。k_duo.js の bodyMove）
// p={x,y,z} を壁から押し出し、足元の床と頭上の天井の高さを返す
function collide(p, out) {
  let floorY = terrainY(p.x, p.z), ceilY = 1e9;
  const a = SOL.a;
  for (let pass = 0; pass < 2; pass++) {
    const cx0 = Math.floor((p.x - PR) / CELL), cx1 = Math.floor((p.x + PR) / CELL);
    const cz0 = Math.floor((p.z - PR) / CELL), cz1 = Math.floor((p.z + PR) / CELL);
    for (let cx = cx0; cx <= cx1; cx++) for (let cz = cz0; cz <= cz1; cz++) {
      const l = GRID.get((cx + 2048) * 4096 + (cz + 2048));
      if (!l) continue;
      for (let j = 0; j < l.length; j++) {
        const o = l[j] * 6, x0 = a[o], y0 = a[o + 1], z0 = a[o + 2], x1 = a[o + 3], y1 = a[o + 4], z1 = a[o + 5];
        const qx = clamp(p.x, x0, x1), qz = clamp(p.z, z0, z1), dx = p.x - qx, dz = p.z - qz, d2 = dx * dx + dz * dz;
        if (d2 >= PR * PR) continue;
        if (p.y >= y1 - CUP) { if (y1 > floorY) floorY = y1; continue; }
        if (p.y + PH <= y0 + 0.02) { if (y0 < ceilY) ceilY = y0; continue; }
        if (d2 > 1e-9) { const d = Math.sqrt(d2), k = (PR - d) / d; p.x += dx * k; p.z += dz * k; }
        else {
          const wl = p.x - x0, wr = x1 - p.x, wn = p.z - z0, ws = z1 - p.z, m = Math.min(wl, wr, wn, ws);
          if (m === wl) p.x = x0 - PR; else if (m === wr) p.x = x1 + PR; else if (m === wn) p.z = z0 - PR; else p.z = z1 + PR;
        }
      }
    }
  }
  out.floor = floorY; out.ceil = ceilY;
}
// (x, z) に立ったとすると、床はどの高さか（押し出しはしない。collide と同じ決め方）。y = いまの足もとの高さ。
// これより up を超えて高い物や地面は、床ではなく壁とみなして数えない（そういう物しか無ければ、とても低い値を返す）
function floorAt(x, y, z, up) {
  const lim = y + up, t = terrainY(x, z), a = SOL.a;
  let fy = t <= lim ? t : -1e9;
  const cx0 = Math.floor((x - PR) / CELL), cx1 = Math.floor((x + PR) / CELL), cz0 = Math.floor((z - PR) / CELL), cz1 = Math.floor((z + PR) / CELL);
  for (let cx = cx0; cx <= cx1; cx++) for (let cz = cz0; cz <= cz1; cz++) {
    const l = GRID.get((cx + 2048) * 4096 + (cz + 2048));
    if (!l) continue;
    for (let j = 0; j < l.length; j++) {
      const o = l[j] * 6, y1 = a[o + 4];
      if (y1 <= fy || y1 > lim) continue;
      const dx = x - clamp(x, a[o], a[o + 3]), dz = z - clamp(z, a[o + 2], a[o + 5]);
      if (dx * dx + dz * dz < PR * PR) fy = y1;
    }
  }
  return fy;
}

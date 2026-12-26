'use strict';
// ============================================================
//  m_model.js : 動く物を描く。影の兵・機兵（骨のある 3D モデル）と、竹刀・弓・灯・提灯などの道具（小さな形の集まり）
//    mdInit()                       モデルを読んで GPU へ送る（起動のとき 1 回）
//    mdBegin() → prop(形, 行列, {…}) を好きなだけ → mdPre(eye, yaw, pitch, fov, asp, dt) → renderWorld
//    敵の値（k_foe.js の FOES）は読むだけ。体の節の場所だけ f.jh（頭）・f.jc（胸）・f.jw（手もと）に書く
// ============================================================
const MD = { on: false, M: null, G: null, st: new Map(), list: [], runs: [], vis: 0, tri: 0, props: [], view: [], far: 90, mesh: {} };
const MD_TW = 160, MD_MAX = 32, MD_GLOW = 150;               // 骨の画像の幅（1 人 1 行。骨 1 つ = 3 点）・いちどに描ける人数・光の色を書く場所
const MD_VS = depth => `#version 300 es
precision highp float; precision highp int; precision highp sampler2D;
in vec3 aPos; in vec2 aBone; in vec2 aOct; in vec2 aWK; in vec3 aRGB;
uniform mat4 uVP; uniform sampler2D uBones; uniform ivec2 uRow; uniform float uHs;
out vec3 vW; out vec3 vN; out vec2 vUV; out vec3 vC; out float vA; flat out float vF;
void main(){
  int y = uRow.x + gl_InstanceID, a = int(aBone.x + 0.5) * 3, b = int(aBone.y + 0.5) * 3, k = int(aWK.y * 255.0 + 0.5);
  vec4 r0 = mix(texelFetch(uBones, ivec2(b, y), 0), texelFetch(uBones, ivec2(a, y), 0), aWK.x);
  vec4 r1 = mix(texelFetch(uBones, ivec2(b + 1, y), 0), texelFetch(uBones, ivec2(a + 1, y), 0), aWK.x);
  vec4 r2 = mix(texelFetch(uBones, ivec2(b + 2, y), 0), texelFetch(uBones, ivec2(a + 2, y), 0), aWK.x);
  vec4 p = vec4(aPos * uHs, 1.0), t0 = texelFetch(uBones, ivec2(156, y), 0), t1 = texelFetch(uBones, ivec2(157, y), 0); vec3 e = vec3(aOct, 1.0 - abs(aOct.x) - abs(aOct.y));
  if(e.z < 0.0) e.xy = (1.0 - abs(e.yx)) * vec2(e.x >= 0.0 ? 1.0 : -1.0, e.y >= 0.0 ? 1.0 : -1.0);
  vW = vec3(dot(r0, p), dot(r1, p), dot(r2, p)); vN = vec3(dot(r0.xyz, e), dot(r1.xyz, e), dot(r2.xyz, e));
  vC = mix(aRGB, t0.rgb * (0.10 + 1.15 * dot(aRGB, vec3(0.30, 0.59, 0.11))), t0.a); vA = t1.x; vUV = t1.yz; vF = t1.w;
  gl_Position = uVP * vec4(vW, 1.0);
  ${depth ? 'if(t1.x > 0.35) gl_Position = vec4(0.0, 0.0, 2.0, 1.0);' : `if(uRow.y == 1){ vec4 g = texelFetch(uBones, ivec2(${MD_GLOW} + (k & 7), y), 0); vC = g.rgb; if(g.a < 0.5) gl_Position = vec4(0.0, 0.0, 2.0, 1.0); }`}
}`;
const PR_VS = `#version 300 es
precision highp float;
in vec3 aPos; in vec3 aNrm; in vec3 aRGB;
uniform mat4 uVP; uniform mat4 uM; uniform vec4 uT0; uniform vec4 uT1;
out vec3 vW; out vec3 vN; out vec2 vUV; out vec3 vC; out float vA; flat out float vF;
void main(){
  vec4 w = uM * vec4(aPos, 1.0); vW = w.xyz; vN = mat3(uM) * aNrm;
  vC = mix(aRGB, uT0.rgb * (0.10 + 1.15 * dot(aRGB, vec3(0.30, 0.59, 0.11))), uT0.a); vA = uT1.x; vUV = uT1.yz; vF = uT1.w; gl_Position = uVP * w;
}`;
function mdInit() {
  const M = MD.M = hsRead(hsBytes(HS_DATA), HS_DATA.len), at = ['aPos', 'aBone', 'aOct', 'aWK', 'aRGB'], ap = ['aPos', 'aNrm', 'aRGB'];
  const G = MD.G = { B: new Float32Array(MD_TW * MD_MAX * 4), va: [], tex: gl.createTexture(), foe: mkProg(MD_VS(false), GLSL.modelFS, at), foeD: mkProg(MD_VS(true), GLSL.depthFS, at), prop: mkProg(PR_VS, GLSL.modelFS, ap), propD: mkProg(PR_VS, GLSL.depthFS, ap) };
  for (const m of [M.g, M.m]) G.va.push(m.lods.map(L => {
    const v = gl.createVertexArray(), a = (i, n, ty, nm, o) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, ty, nm, 16, o); }; gl.bindVertexArray(v);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, L.vb, gl.STATIC_DRAW); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, L.ix, gl.STATIC_DRAW);
    a(0, 3, gl.SHORT, false, 0); a(1, 2, gl.UNSIGNED_BYTE, false, 6); a(2, 2, gl.BYTE, true, 8); a(3, 2, gl.UNSIGNED_BYTE, true, 10); a(4, 3, gl.UNSIGNED_BYTE, true, 12); L.vb = L.ix = null; return v;
  }));
  gl.bindVertexArray(null); gl.activeTexture(gl.TEXTURE4); gl.bindTexture(gl.TEXTURE_2D, G.tex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA32F, MD_TW, MD_MAX, 0, gl.RGBA, gl.FLOAT, null);
  for (const f of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, f, gl.NEAREST); for (const f of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, f, gl.CLAMP_TO_EDGE);
  gl.activeTexture(gl.TEXTURE0); for (const k in MD_BUILD) { const b = new PB(); MD_BUILD[k](b); MD.mesh[k] = b.done(); }
  RD.hook.shadow = mdShadow; RD.hook.model = mdDraw; RD.hook.view = mdView; MD.on = true;
}

// ---------- 行列（列ごと） ----------
const mI = () => new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]);
const mT = (x, y, z) => new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, x, y, z, 1]);
const mS = (x, y, z) => new Float32Array([x, 0, 0, 0, 0, y === undefined ? x : y, 0, 0, 0, 0, z === undefined ? x : z, 0, 0, 0, 0, 1]);
const mX = a => { const c = Math.cos(a), s = Math.sin(a); return new Float32Array([1, 0, 0, 0, 0, c, s, 0, 0, -s, c, 0, 0, 0, 0, 1]); };
const mY = a => { const c = Math.cos(a), s = Math.sin(a); return new Float32Array([c, 0, -s, 0, 0, 1, 0, 0, s, 0, c, 0, 0, 0, 0, 1]); };
const mZ = a => { const c = Math.cos(a), s = Math.sin(a); return new Float32Array([c, s, 0, 0, -s, c, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]); };
const mM = (...m) => m.reduce((a, b) => m4mul(a, b));
const mPt = (m, x, y, z) => [m[0] * x + m[4] * y + m[8] * z + m[12], m[1] * x + m[5] * y + m[9] * z + m[13], m[2] * x + m[6] * y + m[10] * z + m[14]];
// 置く：場所・向き（北 0・東へ +。形は −z を前にして作る）・かたむき・大きさ
const mAt = (x, y, z, yaw, pitch, roll, s) => { let m = m4mul(mT(x, y, z), mY(-(yaw || 0))); if (pitch) m = m4mul(m, mX(pitch)); if (roll) m = m4mul(m, mZ(roll)); return s && s !== 1 ? m4mul(m, mS(s)) : m; };

// ---------- 道具の形を作る ----------
class PB {
  constructor() { this.v = []; this.s = []; this.g = []; this.T = null; this.r = 0; }
  at(m, f) { const o = this.T; this.T = o ? m4mul(o, m) : m; f(this); this.T = o; return this; }
  vt(x, y, z, nx, ny, nz, c) {
    const T = this.T; if (T) { const p = mPt(T, x, y, z), a = T[0] * nx + T[4] * ny + T[8] * nz, b = T[1] * nx + T[5] * ny + T[9] * nz, d = T[2] * nx + T[6] * ny + T[10] * nz, l = Math.hypot(a, b, d) || 1; x = p[0]; y = p[1]; z = p[2]; nx = a / l; ny = b / l; nz = d / l; }
    this.r = Math.max(this.r, Math.hypot(x, y, z)); this.v.push(x, y, z, nx, ny, nz, c[0] / 255, c[1] / 255, c[2] / 255); return this.v.length / 9 - 1;
  }
  q4(a, b, c, d, g) { (g ? this.g : this.s).push(a, b, c, a, c, d); }
  quad(p, c, g) { const u = [p[1][0] - p[0][0], p[1][1] - p[0][1], p[1][2] - p[0][2]], v = [p[2][0] - p[0][0], p[2][1] - p[0][1], p[2][2] - p[0][2]], n = v3n(u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]), k = col(c); this.q4(...p.map(a => this.vt(a[0], a[1], a[2], n[0], n[1], n[2], k)), g); }
  box(x0, y0, z0, x1, y1, z1, c, g) {
    const P = (a, b, d) => [a ? x1 : x0, b ? y1 : y0, d ? z1 : z0];
    for (const f of [[[0, 1, 0], [0, 1, 1], [1, 1, 1], [1, 1, 0]], [[0, 0, 0], [1, 0, 0], [1, 0, 1], [0, 0, 1]], [[1, 0, 0], [1, 1, 0], [1, 1, 1], [1, 0, 1]], [[0, 0, 0], [0, 0, 1], [0, 1, 1], [0, 1, 0]], [[0, 0, 1], [1, 0, 1], [1, 1, 1], [0, 1, 1]], [[0, 0, 0], [0, 1, 0], [1, 1, 0], [1, 0, 0]]]) this.quad(f.map(q => P(...q)), c, g);
  }
  // 回して作る形（y のまわり）。R = [[高さ, 半径, 色?], …]
  lathe(R, N, c, g, o) {
    o = o || {}; const id = [], x0 = o.x || 0, z0 = o.z || 0, a0 = o.a0 || 0, a1 = o.a1 === undefined ? 6.28318 : o.a1;
    for (let i = 0; i < R.length; i++) { const a = R[Math.max(0, i - 1)], b = R[Math.min(R.length - 1, i + 1)], dy = b[0] - a[0], dr = b[1] - a[1], l = Math.hypot(dy, dr) || 1, k = col(R[i][2] || c), ring = []; for (let j = 0; j <= N; j++) { const t = a0 + (a1 - a0) * j / N, s = Math.sin(t), q = Math.cos(t); ring.push(this.vt(x0 + s * R[i][1], R[i][0], z0 + q * R[i][1], s * dy / l, -dr / l, q * dy / l, k)); } id.push(ring); }
    for (let i = 0; i < id.length - 1; i++) for (let j = 0; j < N; j++) this.q4(id[i][j], id[i][j + 1], id[i + 1][j + 1], id[i + 1][j], g);
    if (o.cap) for (const e of [0, R.length - 1]) { const k = col(R[e][2] || c), n = e ? 1 : -1, m = this.vt(x0, R[e][0], z0, 0, n, 0, k), v = []; for (let j = 0; j <= N; j++) { const t = j / N * 6.28318; v.push(this.vt(x0 + Math.sin(t) * R[e][1], R[e][0], z0 + Math.cos(t) * R[e][1], 0, n, 0, k)); } for (let j = 0; j < N; j++) (g ? this.g : this.s).push(m, v[j], v[j + 1]); }
  }
  sph(x, y, z, r, c, g, N, sy) { N = N || 8; const R = []; for (let i = 0; i <= N; i++) { const a = -Math.PI / 2 + Math.PI * i / N; R.push([y + Math.sin(a) * r * (sy || 1), Math.max(0.0004, Math.cos(a) * r)]); } this.lathe(R, Math.round(N * 1.6), c, g, { x, z }); }
  tube(P, rad, N, c, g) {
    const id = []; let u0 = null; const k = col(c);
    P.forEach((p, i) => { const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)], t = v3n(b[0] - a[0], b[1] - a[1], b[2] - a[2]), h = u0 || (Math.abs(t[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0]), d = h[0] * t[0] + h[1] * t[1] + h[2] * t[2], u = v3n(h[0] - t[0] * d, h[1] - t[1] * d, h[2] - t[2] * d), v = v3x(t, u); u0 = u; const r = rad[Math.min(i, rad.length - 1)], ring = []; for (let j = 0; j <= N; j++) { const e = j / N * 6.28318, q = Math.cos(e), s = Math.sin(e), n = [u[0] * q + v[0] * s, u[1] * q + v[1] * s, u[2] * q + v[2] * s]; ring.push(this.vt(p[0] + n[0] * r, p[1] + n[1] * r, p[2] + n[2] * r, n[0], n[1], n[2], k)); } id.push(ring); });
    for (let i = 0; i < id.length - 1; i++) for (let j = 0; j < N; j++) this.q4(id[i][j], id[i][j + 1], id[i + 1][j + 1], id[i + 1][j], g);
  }
  // 平たい板（ふちの点の列を、z0〜z1 の厚みに）。ふくらんだ形だけ
  slab(L, z0, z1, c, g) { const n = L.length, k = col(c), T = g ? this.g : this.s; for (const [z, s] of [[z1, 1], [z0, -1]]) { const v = L.map(p => this.vt(p[0], p[1], z, 0, 0, s, k)); for (let i = 1; i < n - 1; i++) s > 0 ? T.push(v[0], v[i], v[i + 1]) : T.push(v[0], v[i + 1], v[i]); } for (let i = 0; i < n; i++) { const a = L[i], b = L[(i + 1) % n]; this.quad([[a[0], a[1], z0], [b[0], b[1], z0], [b[0], b[1], z1], [a[0], a[1], z1]], c, g); } }
  done() {
    const v = gl.createVertexArray(); gl.bindVertexArray(v); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(this.v), gl.STATIC_DRAW);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(this.s.concat(this.g)), gl.STATIC_DRAW); for (let i = 0; i < 3; i++) { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, 3, gl.FLOAT, false, 36, i * 12); } gl.bindVertexArray(null);
    return { va: v, ns: this.s.length, ng: this.g.length, r: this.r };
  }
}
const MD_BUILD = {};                                          // 名前 → 形を作る関数（k_obj.js・k_player.js などが足す）
// 道具を 1 つ描く。mesh = 名前。o = { tint:[r,g,b,割合], gc:[r,g,b] 光る所の色, glow: 光る強さ, die, flash, rim, sh: 影も落とす, view: 手もとの武器 }
function prop(mesh, M, o) { const m = MD.mesh[mesh]; if (m) (o && o.view ? MD.view : MD.props).push({ m, M, o: o || {} }); }
function mdBegin() { MD.props.length = 0; MD.view.length = 0; MD.vis = 0; MD.runs.length = 0; }      // 敵の列も空にする（結末の空からの絵に、前のコマの敵が残らないように）

// ---------- 敵 1 人ぶんの、動きの状態 ----------
function mdNew(f) {
  const m = f.mach ? MD.M.m : MD.M.g, n = m.nb * 4, k = m.nt * 3, h = (f.id * 0.618034 + 0.13) % 1;
  return { m, h, f, sc: f.sc, x: f.x, z: f.z, ys: f.y, yaw: f.yaw, v: 0, w: 0, mv: 0, ph: h, tt: h, lt: h * 4, rk: 0, foot: 0, id: '', t: 0, wl: 1, loco: 'idle', a: 'idle', ta: 0, b: '', tb: 0, u: 0, s: 'idle', ts: 0, k: 1, bf: 1, bd: 0.2, fresh: 1, lod: 2, seen: 0, stg: 0, Q: new Float32Array(n), T: new Float32Array(k), FQ: new Float32Array(n), FT: new Float32Array(k) };
}
// 重ねる動きを選ぶ。clip = '' なら立つ・歩くだけ　t = その時刻（-1 = 自分で進む）　up = 歩いているあいだは上半身だけ　bd = つなぐ秒数
function mdPick(f, A) {
  const c = A.m.clips, H = f.mach, sg = H ? 'repel' : 'stagger', at = H ? 'smash' : 'attack', is = (clip, t, up, bd) => ({ clip, t, up, bd });
  if (f.st === 'dead') return H ? is(A.id === 'daze' ? 'daze' : 'repel', A.id === 'repel' || A.id === 'daze' ? -1 : 0, 0, 0.12) : is('fall', A.id === 'fall' ? -1 : 0, 0, 0.1);
  if (f.st === 'sleep') return is(H ? 'sleep' : 'post', -1, 0, 0.3);
  if (f.st === 'nap') return H ? is('sleep', -1, 0, 0.5) : is('fall', A.id === 'fall' ? -1 : 0, 0, 0.18); if (f.st === 'held') return is('daze', -1, 0, 0.2);
  if (f.st === 'wake') return is(H ? 'wake' : 'post', H ? Math.min(f.t, c.wake.dur) : -1, 0, 0.2);
  if (f.kneel > 0) return is('daze', -1, 0, 0.3);
  if (f.stag > 0) { if ((A.id !== sg && A.id !== 'daze') || f.stag > A.stg + 0.05) return is(sg, 0, 0, 0.06); return A.id === sg && A.t < c[sg].dur ? is(sg, -1, 0, 0.1) : is('daze', -1, 0, 0.25); }
  if (f.wind > 0) return is(at, c[at].hit * (1 - f.wind / f.W), 1, 0.1);
  if (f.rec > 0) return is(at, c[at].hit + (c[at].dur - c[at].hit) * (1 - f.rec / f.R), 1, 0.08);
  if (f.daze > 0) return is('daze', -1, 1, 0.25);
  if (f.up > 0) return is(at, 0.03, 1, 0.12);                // 受けのかまえ（隊長）
  if (f.st === 'fight') return H ? (A.mv ? is('', -1, 0, 0.25) : is('face', -1, 0, 0.3)) : A.mv ? is(at, 0.03, 1, 0.25) : is(at, 0.03, 0, 0.25);
  if (f.st === 'sus' || f.st === 'search' || ((f.st === 'inv' || f.st === 'hunt' || f.st === 'aid' || f.st === 'boxq') && !A.mv)) return is(H ? 'search' : 'look', -1, 1, 0.3);
  return is('', -1, 0, 0.3);
}
// 立つ・歩く・走る：進んだ長さで足を運ぶ
function mdLoco(f, A, dt, adv) {
  const c = A.m.clips, v = A.v / A.sc, H = f.mach, stand = H ? (f.st === 'fight' ? 'face' : 'idle') : f.st === 'post' || f.st === 'call' || f.st === 'aim' ? 'post' : 'idle', go = hsSm(0.05, 0.5, v), set = (a, ta, b, tb, u, k, n) => { A.a = a; A.ta = ta; A.b = b; A.tb = tb; A.u = u; A.k = k; A.loco = n; }; adv /= A.sc;
  A.lt += dt; A.s = stand; A.ts = A.lt % c[stand].dur; const p0 = A.ph, tread = () => { if (Math.floor(p0 * 2) !== Math.floor(A.ph * 2) && v > 0.3) f.tread = 1; };
  if (H) {
    A.rk += clamp((v > 2.7 ? 1 : 0) - A.rk, -dt * 4, dt * 4); const u = hsSm(0, 1, A.rk); A.ph = (A.ph + adv / (c.walk.step * (1 - u) + c.run.step * u) + 8) % 1; tread();
    if (go <= 0) return set(stand, A.ts, '', 0, 0, 1, stand); return set('walk', A.ph * c.walk.dur, 'run', A.ph * c.run.dur, u, go, u > 0.5 ? 'run' : 'walk');
  }
  if (go <= 0) { const w = Math.abs(A.w), u = hsSm(0.35, 1.1, w); A.tt = (A.tt + dt * clamp(w / 1.7, 0.6, 1.8)) % c.turn.dur; return set(stand, A.ts, 'turn', A.tt, u, 1, stand); }
  const V = [c.walk.step / c.walk.dur, c.hurry.step / c.hurry.dur, c.run.step / c.run.dur]; let a = 'walk', b = 'hurry', u = clamp((v - V[0]) / (V[1] - V[0]), 0, 1);
  if (v > V[1]) { a = 'hurry'; b = 'run'; u = clamp((v - V[1]) / (V[2] - V[1]), 0, 1); }
  const sp = c[a].step * (1 - u) + c[b].step * u, q = v / (c[a].step / c[a].dur * (1 - u) + c[b].step / c[b].dur * u), k = q < 1 ? Math.sqrt(q) : Math.pow(q, 0.25);
  A.ph = (A.ph + adv / (sp * Math.max(k, 0.3)) + 8) % 1; tread(); set(a, A.ph * c[a].dur, b, A.ph * c[b].dur, u, go * Math.min(1, k), u > 0.5 ? b : a);
}
function mdStep(f, A, dt) {
  const dx = f.x - A.x, dz = f.z - A.z, d = Math.hypot(dx, dz), dw = Math.atan2(Math.sin(f.yaw - A.yaw), Math.cos(f.yaw - A.yaw)); if (A.fresh || d > 2.5) { A.v = A.w = A.mv = 0; A.bf = 1; A.seen = 0; A.id = ''; A.ys = f.y; }
  else if (dt > 0) { const k = Math.min(1, dt * 12); A.v += (d / dt - A.v) * k; A.w += (dw / dt - A.w) * Math.min(1, dt * 8); A.mv = A.v > (A.mv ? 0.2 : 0.45) ? 1 : 0; }
  A.ys += (f.y - A.ys) * (Math.abs(f.y - A.ys) > 0.9 ? 1 : Math.min(1, dt * 14)); const p = mdPick(f, A), c = A.m.clips[p.clip];
  if (p.clip !== A.id || (p.t === 0 && A.t > 0.1)) { if (A.seen) { A.FQ.set(A.Q); A.FT.set(A.T); A.bf = 0; A.bd = p.bd; } A.id = p.clip; A.t = p.t >= 0 ? p.t : c && c.loop && p.clip !== 'daze' && p.clip !== 'look' ? A.h * c.dur : 0; }
  else if (p.t >= 0) A.t = p.t; else if (c) { A.t += dt; if (c.loop) A.t %= c.dur; else if (A.t > c.dur) A.t = c.dur; }
  if (A.bf < 1) A.bf = Math.min(1, A.bf + dt / A.bd);
  mdLoco(f, A, dt, d > 2.5 ? 0 : dx * Math.sin(f.yaw) - dz * Math.cos(f.yaw) < -0.3 * d ? -d : d); A.wl = p.clip ? (p.up ? 1 - hsSm(0.25, 0.9, A.v) : 1) : 0;
  A.x = f.x; A.z = f.z; A.yaw = f.yaw; A.stg = f.stag || 0; A.fresh = 0;
}

// ---------- 色 ----------
const MD_C = { out: [16, 14, 22], calm: [255, 96, 60], sus: [255, 196, 60], war: [255, 40, 44], flash: [255, 226, 200], gold: [255, 214, 110], core: [70, 235, 205], sleep: [40, 26, 30] };
// 影の兵は、よろいを濃いあい色に寄せて、ふちにむらさきの光。隊長は、くれない。機兵は、くすんだ青銅のまま
const MD_TINT = { h: [0.40, 0.36, 0.42, 0.10], c: [0.80, 0.26, 0.24, 0.30], m: [0.42, 0.44, 0.50, 0.12], b: [0.34, 0.30, 0.38, 0.35] };
function mdGlow(f) {
  const war = f.st === 'fight' || f.st === 'call', su = f.st === 'sus' || f.st === 'search' || f.st === 'inv' || f.st === 'hunt' || f.st === 'aid' || f.st === 'boxq', dead = f.st === 'dead', slp = f.st === 'sleep' || f.st === 'nap', E = dead ? MD_C.out : slp ? MD_C.sleep : f.stag > 0 || f.kneel > 0 ? [120, 120, 150] : war ? MD_C.war : su ? MD_C.sus : MD_C.calm, w = f.wind > 0 ? 1 - f.wind / f.W : 0;
  if (f.mach) { const open = f.stag > 0 || f.kneel > 0; return { E, L: MD_C.out, T: MD_C.out, C: slp ? MD_C.out : dead ? MD_C.gold : open ? MD_C.flash : w > 0 ? [255, 120 + 110 * w, 60 + 120 * w] : MD_C.core, F: w > 0.35, k: open ? 1.9 : 1 + w * 0.6 }; }
  return { E, L: dead ? MD_C.out : su ? MD_C.sus : war ? MD_C.war : [255, 90, 60], T: dead ? MD_C.out : w > 0 ? [255, 90 + 90 * w, 70 + 70 * w] : war ? [230, 50, 50] : [120, 30, 34], C: MD_C.out, F: w > 0.55, k: 1 };
}

// ---------- 描く前に：見える敵を集めて、姿勢を作る ----------
const _mn = [0, 0, 0, 0, 0, 0], _mk = [0, 0, 0, 0, 0, 0];
// 敵が、カメラと主人公のあいだ（か、カメラのすぐ前）に入ったら、網目にすかす。主人公が、かくれないように
function mdThin(f, A, eye, dt) {
  let t = 0; if (!ST.cine && !DUO.link && ST.mode === 'story' && f.st !== 'dead') { const ux = P.x - eye[0], uz = P.z - eye[2], L = Math.hypot(ux, uz) || 1, dx = f.x - eye[0], dz = f.z - eye[2], s = (dx * ux + dz * uz) / L, lat = Math.abs(dx * uz - dz * ux) / L, w = f.sc * (f.mach ? 0.85 : 0.42), up = eye[1] - f.y; if (up > -0.6 && up < 2.6 * f.sc) { if (Math.hypot(dx, dz) < w + 0.75) t = 0.82; else if (s > -w && s < L - 0.22 && lat < w + 0.32) t = 0.74; } }
  A.thin = A.thin === undefined ? t : A.thin + (t - A.thin) * Math.min(1, dt * 10); if (A.thin < 0.01) A.thin = 0;
}
function mdPre(eye, yaw, pitch, fov, asp, dt) {
  const L = MD.list, b = camBasis(yaw, pitch), th = Math.tan(fov / 2), ta = th * asp, kv = Math.hypot(1, th), ka = Math.hypot(1, ta), lo = RD.q === 0 ? 1 : 0, ek = clamp(0.9 / Math.max(RD.expo, 0.2), 0.45, 1.7); L.length = 0; MD.vis = 0; MD.runs.length = 0; let near = 0;
  if (!MD.on) return;
  for (const f of FOES) {
    if (f.off || f.K.fly) continue; let A = MD.st.get(f); if (!A) { A = mdNew(f); MD.st.set(f, A); } mdStep(f, A, dt);
    const r = 1.9 * f.sc, dx = f.x - eye[0], dy = f.y + 1.1 * f.sc - eye[1], dz = f.z - eye[2], d = Math.hypot(dx, dy, dz), fw = dx * b.f[0] + dy * b.f[1] + dz * b.f[2];
    if (d < 22) near++; mdThin(f, A, eye, dt);
    if (d > MD.far || fw < -r || Math.abs(dx * b.r[0] + dy * b.r[1] + dz * b.r[2]) > fw * ta + r * ka || Math.abs(dx * b.u[0] + dy * b.u[1] + dz * b.u[2]) > fw * th + r * kv || f.die >= 1) { A.seen = 0; continue; }
    const q = d * th / 0.68 / f.sc; A.dist = d; A.lod = Math.max(lo, q < 9 ? 0 : q < 21 ? 1 : 2); L.push(A);
  }
  if (MD.st.size > FOES.length) for (const f of MD.st.keys()) if (FOES.indexOf(f) < 0) MD.st.delete(f);
  if (L.length > MD_MAX) { L.sort((a, c) => a.dist - c.dist); L.length = MD_MAX; }
  _mn.fill(0); for (const A of L) _mn[(A.f.mach ? 3 : 0) + A.lod]++; let at = 0; for (let k = 0; k < 6; k++) { _mk[k] = at; if (_mn[k]) MD.runs.push({ k, at, n: _mn[k] }); at += _mn[k]; }
  const B = MD.G.B, lamp = (o, id, c, on, k) => { const i = o + (MD_GLOW + id) * 4, s = k / 255; B[i] = c[0] * s; B[i + 1] = c[1] * s; B[i + 2] = c[2] * s; B[i + 3] = on ? 1 : 0; };
  for (const A of L) {
    const f = A.f, m = A.m, o = _mk[(f.mach ? 3 : 0) + A.lod]++ * MD_TW * 4, G = mdGlow(f), dead = f.st === 'dead'; hsPose(A); hsBones(A, B, o, f.x, A.ys + (f.dy || 0), f.z, f.yaw, clamp(f.hy || 0, -1.1, 1.1), null);
    lamp(o, 1, G.E, 1, f.mach ? 1.32 : 1.15); lamp(o, 2, G.L, 1, 1.12); lamp(o, 3, G.T, 1, 1); lamp(o, 4, G.C, 1, 0.8 * G.k); lamp(o, 5, MD_C.flash, 0, 0.95);      // 5 =「来るぞ」の光。かたい形のままだと目の前で白い箱に見えるので、下で光の星にする
    const i = o + 156 * 4, t = f.tint || MD_TINT[f.k]; B[i] = t[0]; B[i + 1] = t[1]; B[i + 2] = t[2]; B[i + 3] = t[3]; B[i + 4] = f.die || 0; B[i + 5] = (f.fl || 0) * (CF.calm ? 0.22 : f.mach ? 0.21 : 0.5) * ek; B[i + 6] = (dead ? 1.6 : 0.85 + (f.st === 'fight' ? 0.35 : 0)) * ek; B[i + 7] = A.thin;
    const J = (bn, x, y, z) => { const j = o + m.by[bn] * 12; return [B[j] * x + B[j + 1] * y + B[j + 2] * z + B[j + 3], B[j + 4] * x + B[j + 5] * y + B[j + 6] * z + B[j + 7], B[j + 8] * x + B[j + 9] * y + B[j + 10] * z + B[j + 11]]; };
    if (f.mach) { f.jh = J('head', 0, 2.36, 0.04); f.jc = J('chest', 0, 1.63, 0.20); f.jw = J('handR', -0.54, 1.0, 0.1); f.jw2 = J('handL', 0.54, 1.0, 0.1); } else { f.jh = J('head', 0, 1.76, 0.02); f.jc = J('chest', 0, 1.32, 0.10); f.jw = J('handR', -0.45, 0.95, 0.1); }
    if (G.F && f.wind > 0.05) for (const q of f.mach ? [f.jw, f.jw2] : [J('spear', -0.458, 2.16, -0.006)]) { const s = f.mach ? 0.44 : 0.32; fxAdd({ x: q[0], y: q[1], z: q[2], k: 4, s, s1: s * 0.9, l: 0.045, c: [255, 150, 110], a: 0.55, rot: f.t * 1.3 }); fxAdd({ x: q[0], y: q[1], z: q[2], k: 0, s: s * 0.4, s1: s * 0.35, l: 0.045, c: [255, 120, 80], a: 0.45 }); }
    for (const e of f.deco || []) { const j = o + m.by[e.bone] * 12, bm = new Float32Array([B[j], B[j + 4], B[j + 8], 0, B[j + 1], B[j + 5], B[j + 9], 0, B[j + 2], B[j + 6], B[j + 10], 0, B[j + 3], B[j + 7], B[j + 11], 1]); prop(e.mesh, e.m ? m4mul(bm, e.m(f)) : bm, { tint: e.tint === undefined ? t : e.tint, gc: e.gc ? e.gc(f) : G.E, glow: e.glow || 2.6, die: f.die || 0, flash: (f.fl || 0) * 1.5, rim: 0.8, sh: 1, thin: A.thin }); }
    A.seen = 1; MD.vis++;
  }
  RD.dynN = near + (MD.props.some(p => p.o.sh) ? 1 : 0); if (!MD.vis) return;
  gl.activeTexture(gl.TEXTURE4); gl.bindTexture(gl.TEXTURE_2D, MD.G.tex); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, MD_TW, MD.vis, gl.RGBA, gl.FLOAT, B, 0); gl.activeTexture(gl.TEXTURE0);
}
function mdRuns(u, a) { for (const r of MD.runs) { const L = (r.k < 3 ? MD.M.g : MD.M.m).lods[r.k % 3], s = a ? L.glow : 0, n = (a ? L.ni : L.glow) - s; gl.bindVertexArray(MD.G.va[r.k < 3 ? 0 : 1][r.k % 3]); gl.uniform2i(u.uRow, r.at, a); gl.drawElementsInstanced(gl.TRIANGLES, n, gl.UNSIGNED_SHORT, s * 2, r.n); MD.tri += n / 3 * r.n; } }
function mdShadow(vp) {
  const G = MD.G; if (MD.vis) { gl.useProgram(G.foeD.p); gl.uniformMatrix4fv(G.foeD.u.uVP, false, vp); gl.uniform1f(G.foeD.u.uHs, 1 / MD.M.ps); gl.activeTexture(gl.TEXTURE4); gl.bindTexture(gl.TEXTURE_2D, G.tex); gl.activeTexture(gl.TEXTURE0); gl.uniform1i(G.foeD.u.uBones, 4); mdRuns(G.foeD.u, 0); }
  gl.useProgram(G.propD.p); gl.uniformMatrix4fv(G.propD.u.uVP, false, vp); for (const p of MD.props) if (p.o.sh && !(p.o.die > 0.3)) { gl.uniformMatrix4fv(G.propD.u.uM, false, p.M); gl.bindVertexArray(p.m.va); gl.drawElements(gl.TRIANGLES, p.m.ns, gl.UNSIGNED_SHORT, 0); }
}
function mdUni(P, ctx, glow) { const u = P.u, E = ENVC; if (glow) { gl.uniform4f(u.uMat, 0, 0, 0, 1); gl.uniform4f(u.uEnv, ctx.fogD, E.wet, ctx.time, -2.6 * ctx.ek); } else { gl.uniform4f(u.uMat, 0.30, 0.55, 0, 0); gl.uniform4f(u.uEnv, ctx.fogD, E.wet, ctx.time, 0); } gl.uniform4f(u.uSty, ctx.near, 0, ctx.mist, 0); }
function mdProps(list, ctx, vp) {
  if (!list.length) return; const P = MD.G.prop, u = P.u; gl.useProgram(P.p); ctx.light(P); if (vp) gl.uniformMatrix4fv(u.uVP, false, vp);
  for (let g = 0; g < 2; g++) {
    mdUni(P, ctx, g);
    for (const p of list) {
      const o = p.o, n = g ? p.m.ng : p.m.ns; if (!n) continue; const r = p.m.r * Math.hypot(p.M[0], p.M[1], p.M[2]), dx = p.M[12] - ctx.eye[0], dy = p.M[13] - ctx.eye[1], dz = p.M[14] - ctx.eye[2];
      if (!vp && (dx * ctx.b.f[0] + dy * ctx.b.f[1] + dz * ctx.b.f[2] < -r || Math.hypot(dx, dy, dz) > (o.far || MD.far))) continue;
      gl.uniformMatrix4fv(u.uM, false, p.M); if (g) { const c = o.gc || [255, 240, 210], k = (o.glow === undefined ? 2.6 : o.glow) / 2.6 / 255 / 1.25; gl.uniform4f(u.uT0, c[0] * k, c[1] * k, c[2] * k, 1); } else { const t = o.tint; if (t) gl.uniform4f(u.uT0, t[0], t[1], t[2], t[3]); else gl.uniform4f(u.uT0, 0, 0, 0, 0); }
      gl.uniform4f(u.uT1, o.die || 0, (o.flash || 0) * ctx.ek, (o.rim || 0) * ctx.ek, o.thin || 0); gl.bindVertexArray(p.m.va); gl.drawElements(gl.TRIANGLES, n, gl.UNSIGNED_SHORT, g ? p.m.ns * 2 : 0); MD.tri += n / 3;
    }
  }
}
function mdDraw(ctx) {
  MD.tri = 0; if (!MD.on) return; gl.disable(gl.CULL_FACE);
  if (MD.vis) { const P = MD.G.foe, u = P.u; gl.activeTexture(gl.TEXTURE4); gl.bindTexture(gl.TEXTURE_2D, MD.G.tex); gl.activeTexture(gl.TEXTURE0); gl.useProgram(P.p); ctx.light(P); gl.uniform1i(u.uBones, 4); gl.uniform1f(u.uHs, 1 / MD.M.ps); for (let g = 0; g < 2; g++) { mdUni(P, ctx, g); mdRuns(u, g); } }
  mdProps(MD.props, ctx, null); gl.bindVertexArray(null); gl.enable(gl.CULL_FACE);
}
const MD_VFOV = 0.98;                                        // 手もとの武器だけの、せまい視野（広い視野でも、のびて見えないように）
function mdView(ctx) {
  if (!MD.on || !MD.view.length) return; gl.disable(gl.CULL_FACE); mdProps(MD.view, ctx, m4mul(m4persp(MD_VFOV, ctx.asp, 0.03, 20), m4view(ctx.eye, ctx.b))); gl.bindVertexArray(null); gl.enable(gl.CULL_FACE);
}

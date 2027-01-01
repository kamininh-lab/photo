'use strict';
// ============================================================
//  g_render.js : WebGL2 の描画パイプライン（「奪われた光」版で書き直し）
//  影の絵（全体・近く）→ 奥行きだけ先に → シーン(HDR) → 陰(SSAO) → 光のにじみ・光芒・日ざしの筋 → 合成（床のうつりこみ・輪郭線・色調）
//  形は区画に分けてあり、見える区画だけを描く
// ============================================================
let gl = null;
const RD = {
  prog: {}, t: {}, f: {}, q: 2, hdr: true, w: 0, h: 0, shadowDirty: true, expo: 1, lvp: null, nvp: null, NP: 1200, NR: 3200, NM: 900, orbN: 0, draws: 0, triN: 0,
  gray: 0, fin: 0, calm: 0, style: 1,
  zones: [],              // 棟ごとの箱 { a:[x,y,z], b:[x,y,z], g: 白黒の度合い }（6 つまで）
  wave: null,             // 色が帰る波 { x, y, z, r }
  PL: [],                 // 動く明かり { x, y, z, r, c:[r,g,b] }。近い順に 4 つまで使う
  hurt: 0, hide: 0,       // 画面のふちの赤み・暗さ（0..1）
  hook: { shadow: null, model: null, view: null, fx: null },   // 敵・道具・手もとの武器・光の演出を描く口
};
// 同じ平面に重なった面（外壁と内壁・屋根と床・木の台と天板など）が、ちらつかないように、素材ごとに手前・奥の順番を決めておく（数が大きいほど手前。10m 先で 1 段 3mm ほど）
const MBIAS = { conc: 1, ceil: 1, corr: 1, woodf: 1, gymf: 1, tatami: 1, tile: 1, wall: 1, wood: 1, metal: 1, board: 1, books: 1, locker: 1, shoji: 1, lamp: 1, winlit: 1, plain: 2, sign: 2, art: 2, bb: 2, ph: 2, glass: 2 };
function mbias(M) { return (M.kind === 'decal' ? 3 : MBIAS[M.name] || 0) * 6e-5; }
function mkProg(vs, fs, attrs) {
  const sh = (t, src) => {
    const s = gl.createShader(t); gl.shaderSource(s, src); gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error('シェーダー: ' + gl.getShaderInfoLog(s));
    return s;
  };
  const p = gl.createProgram();
  gl.attachShader(p, sh(gl.VERTEX_SHADER, vs)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, fs));
  if (attrs) attrs.forEach((n, i) => gl.bindAttribLocation(p, i, n));
  else {
    gl.bindAttribLocation(p, 0, vs.indexOf('aSeed') >= 0 ? 'aSeed' : 'aPos');
    gl.bindAttribLocation(p, 1, 'aNrm'); gl.bindAttribLocation(p, 2, 'aUV'); gl.bindAttribLocation(p, 3, 'aCol');
  }
  gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error('リンク: ' + gl.getProgramInfoLog(p));
  const u = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
  for (let i = 0; i < n; i++) { const inf = gl.getActiveUniform(p, i); u[inf.name] = gl.getUniformLocation(p, inf.name); }
  return { p, u };
}
function mkTex(w, h, ifmt, fmt, type, filter, data, wrap) {
  const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
  gl.texImage2D(gl.TEXTURE_2D, 0, ifmt, w, h, 0, fmt, type, data || null);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filter); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filter);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrap || gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wrap || gl.CLAMP_TO_EDGE);
  return t;
}
function mkFbo(color, depth) {
  const f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f);
  if (color) gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, color, 0);
  else { gl.drawBuffers([gl.NONE]); gl.readBuffer(gl.NONE); }
  if (depth) gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, depth, 0);
  if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) throw new Error('フレームバッファを作れません');
  return f;
}

function initGL(canvas) {
  gl = canvas.getContext('webgl2', { antialias: false, alpha: false, depth: false, stencil: false, powerPreference: 'high-performance' });
  if (!gl) return false;
  RD.hdr = !!gl.getExtension('EXT_color_buffer_float'); RD.md = gl.getExtension('WEBGL_multi_draw'); RD.an = gl.getExtension('EXT_texture_filter_anisotropic');
  const P = RD.prog;
  P.main = mkProg(GLSL.meshVS, GLSL.meshFS); P.cut = mkProg(GLSL.meshVS, GLSL.meshCutFS);
  P.depth = mkProg(GLSL.depthVS, GLSL.depthFS); P.dcut = mkProg(GLSL.cutVS, GLSL.cutFS); P.sky = mkProg(GLSL.skyVS, GLSL.skyFS);
  P.ao = mkProg(GLSL.quadVS, GLSL.aoFS); P.blur = mkProg(GLSL.quadVS, GLSL.blurFS); P.bright = mkProg(GLSL.quadVS, GLSL.brightFS); P.down = mkProg(GLSL.quadVS, GLSL.downFS);
  P.rays = mkProg(GLSL.quadVS, GLSL.raysFS); P.shaft = mkProg(GLSL.quadVS, GLSL.shaftFS); P.comp = mkProg(GLSL.quadVS, GLSL.compFS);
  P.part = mkProg(GLSL.partVS, GLSL.partFS); P.orb = mkProg(GLSL.orbVS, GLSL.orbFS);
  RD.quad = gl.createVertexArray(); gl.bindVertexArray(RD.quad);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 0, 0);
  gl.bindVertexArray(null);
  return true;
}

// ---------- 区画分け ----------
// 四角（索引 6 個）ごとに、大きさの組（0 大きい・1 中くらい・2 小さい）と、場所のます目で並べかえる。小さい物は、遠くでは描かない
function chunkify(B) {
  const n = B.ni / 6, f = B.f, ix = B.ix, key = new Int32Array(n), cnt = new Map();
  const cell = v => { const c = v < -160 || v > 280 ? 400 + Math.floor((v + 4000) / 160) : Math.floor((v + 160) / 22); return clamp(c, 0, 511); };
  for (let q = 0; q < n; q++) {
    const a = ix[q * 6] * 8, b = ix[q * 6 + 1] * 8, c = ix[q * 6 + 2] * 8, d = ix[q * 6 + 5] * 8;
    const s1 = Math.hypot(f[a] - f[c], f[a + 1] - f[c + 1], f[a + 2] - f[c + 2]), s2 = Math.hypot(f[b] - f[d], f[b + 1] - f[d + 1], f[b + 2] - f[d + 2]), s = Math.max(s1, s2);
    const cls = s < 0.42 ? 2 : s < 1.15 ? 1 : 0, k = (cls << 20) | (cell((f[a + 2] + f[c + 2]) / 2) << 10) | cell((f[a] + f[c]) / 2);
    key[q] = k; cnt.set(k, (cnt.get(k) || 0) + 1);
  }
  const ks = [...cnt.keys()].sort((a, b) => a - b), at = new Map(), ch = []; let o = 0;
  for (const k of ks) { const c = { o: o * 6, n: cnt.get(k) * 6, k: k >> 20, b: [1e9, 1e9, 1e9, -1e9, -1e9, -1e9] }; at.set(k, { c, p: o * 6 }); ch.push(c); o += cnt.get(k); }
  const out = new Uint32Array(B.ni);
  for (let q = 0; q < n; q++) {
    const e = at.get(key[q]), b = e.c.b, i = q * 6;
    for (let j = 0; j < 6; j++) {
      const v = ix[i + j]; out[e.p + j] = v; const p = v * 8, x = f[p], y = f[p + 1], z = f[p + 2];
      if (x < b[0]) b[0] = x; if (y < b[1]) b[1] = y; if (z < b[2]) b[2] = z; if (x > b[3]) b[3] = x; if (y > b[4]) b[4] = y; if (z > b[5]) b[5] = z;
    }
    e.p += 6;
  }
  return { ch, ix: out };
}
// 視錐台（または影の箱）の 6 面を、行列から取り出す
function planesOf(m) {
  const p = new Float32Array(24);
  for (let i = 0; i < 3; i++) for (let s = 0; s < 2; s++) {
    const o = (i * 2 + s) * 4, g = s ? -1 : 1;
    p[o] = m[3] + g * m[i]; p[o + 1] = m[7] + g * m[4 + i]; p[o + 2] = m[11] + g * m[8 + i]; p[o + 3] = m[15] + g * m[12 + i];
  }
  return p;
}
function boxIn(p, b) {
  for (let i = 0; i < 24; i += 4) { const a = p[i], c = p[i + 1], d = p[i + 2]; if (a * (a > 0 ? b[3] : b[0]) + c * (c > 0 ? b[4] : b[1]) + d * (d > 0 ? b[5] : b[2]) + p[i + 3] < 0) return false; }
  return true;
}
// 見える区画の一覧を作る（となり合う区画は、つなげて 1 回で描く）。d1・d2 = 中くらい・小さい物を描く距離
function cullChunks(M, pl, eye, d1, d2, L) {
  const C = M.ch; let n = 0, end = -1;
  for (let i = 0; i < C.length; i++) {
    const c = C[i], b = c.b;
    if (c.k) {
      const dx = Math.max(b[0] - eye[0], 0, eye[0] - b[3]), dy = Math.max(b[1] - eye[1], 0, eye[1] - b[4]), dz = Math.max(b[2] - eye[2], 0, eye[2] - b[5]), r = c.k === 1 ? d1 : d2;
      if (dx * dx + dy * dy + dz * dz > r * r) continue;
    }
    if (!boxIn(pl, b)) continue;
    if (c.o === end) L.c[n - 1] += c.n; else { L.o[n] = c.o * 4; L.c[n] = c.n; n++; }
    end = c.o + c.n;
  }
  L.n = n;
  return n;
}
function drawList(M, L) {
  if (!L.n) return;
  gl.bindVertexArray(M.vao);
  if (RD.md) RD.md.multiDrawElementsWEBGL(gl.TRIANGLES, L.c, 0, gl.UNSIGNED_INT, L.o, 0, L.n);
  else for (let i = 0; i < L.n; i++) gl.drawElements(gl.TRIANGLES, L.c[i], gl.UNSIGNED_INT, L.o[i]);
  RD.draws += L.n; for (let i = 0; i < L.n; i++) RD.triN += L.c[i] / 3;
}
const mkList = n => ({ o: new Int32Array(n), c: new Int32Array(n), n: 0 });

// 生成済みのバッチと Canvas テクスチャを GPU に送る
function uploadWorld() {
  const an = RD.an, T = RD.t;
  T.noise = mkTex(256, 256, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, gl.LINEAR, makeNoiseData(), gl.REPEAT);
  gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  paintTextures(an);
  let tris = 0;
  RD.by = { opaque: [], decal: [], blend: [], under: [], tuft: [], leaf: [] };
  for (const k in MAT) {
    const M = MAT[k], B = M.batch;
    if (!M.gen) {
      M.tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, M.tex);
      let cv = M.cv; const mx = gl.getParameter(gl.MAX_TEXTURE_SIZE);
      if (!M.px && (cv.width > mx || cv.height > mx)) {      // 大きな絵（板書のアトラス）を扱えない機種では、縮めて送る（貼る位置は割合で決めているので、そのまま合う）
        const k = Math.min(mx / cv.width, mx / cv.height), c2 = document.createElement('canvas');
        c2.width = Math.max(1, Math.floor(cv.width * k)); c2.height = Math.max(1, Math.floor(cv.height * k)); c2.getContext('2d').drawImage(cv, 0, 0, c2.width, c2.height); cv = c2;
      }
      if (M.px) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, M.cv.width, M.cv.height, 0, gl.RGBA, gl.UNSIGNED_BYTE, M.px);
      else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, cv);
      gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      if (M.tuft || M.cut) { gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); }
      if (an) gl.texParameterf(gl.TEXTURE_2D, an.TEXTURE_MAX_ANISOTROPY_EXT, 8);
    }
    if (!B.ni) { M.batch = null; continue; }
    const C = chunkify(B);
    M.vao = gl.createVertexArray(); gl.bindVertexArray(M.vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, B.f.subarray(0, B.nv * 8), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 32, 0);
    gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 32, 12);
    gl.enableVertexAttribArray(2); gl.vertexAttribPointer(2, 2, gl.FLOAT, false, 32, 24);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, B.c.subarray(0, B.nv * 4), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(3); gl.vertexAttribPointer(3, 4, gl.UNSIGNED_BYTE, true, 4, 0);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, C.ix, gl.STATIC_DRAW);
    M.count = B.ni; M.ch = C.ch; M.vl = mkList(C.ch.length); M.sl = mkList(C.ch.length); tris += B.ni / 3; M.batch = null; M.px = null;
    M.mode = M.kind === 'blend' || M.kind === 'under' ? (M.water ? 3 : M.glassy ? 4 : 2) : M.emissive ? 1 : M.leafy ? 5 : M.tuft ? 6 : M.cloth ? 7 : 0;
    (M.leafy || M.cut ? RD.by.leaf : RD.by[M.kind]).push(M);
    M.cast = M.kind === 'opaque' && !M.emissive && !M.noShadow;
  }
  gl.bindVertexArray(null);
  T.hmap = mkTex(HM.w, HM.h, gl.R32F, gl.RED, gl.FLOAT, gl.NEAREST, HM.d);
  T.white = mkTex(1, 1, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, gl.NEAREST, new Uint8Array([255, 255, 255, 255]));
  T.black = mkTex(1, 1, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, gl.NEAREST, new Uint8Array([0, 0, 0, 255]));
  gvInit();
  // 粒子（花びら・光の粒：点、雨：線）。乱数の種だけを持たせ、位置はシェーダーで時刻から計算する
  const pv = new Float32Array(RD.NP * 4); for (let i = 0; i < pv.length; i++) pv[i] = Math.random();
  const rv = new Float32Array(RD.NR * 8);
  for (let i = 0; i < RD.NR; i++) { const a = Math.random(), b = Math.random(), c = Math.random(); rv.set([a, b, c, 0, a, b, c, 1], i * 8); }
  const pvao = (data, usage) => {
    const v = gl.createVertexArray(); gl.bindVertexArray(v);
    const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, data, usage || gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 0, 0);
    v.buf = buf;
    return v;
  };
  RD.petals = pvao(pv); RD.rain = pvao(rv);
  RD.orbs = pvao(new Float32Array(4), gl.DYNAMIC_DRAW);       // 光のかけら（中身は setOrbs で入れ替える）
  gl.bindVertexArray(null);
  return tris;
}
// 光のかけらの位置を入れ替える。arr は [x, y, z, 位相] の並び
function setOrbs(arr) {
  if (!RD.orbs) return;
  gl.bindBuffer(gl.ARRAY_BUFFER, RD.orbs.buf); gl.bufferData(gl.ARRAY_BUFFER, arr.length ? arr : new Float32Array(4), gl.DYNAMIC_DRAW);
  RD.orbN = arr.length / 4;
}
function makeTargets(w, h) {
  const T = RD.t, F = RD.f; gl.activeTexture(gl.TEXTURE0);
  for (const k of ['scene', 'depth', 'ao0', 'ao1', 'bl0', 'bl1', 'bm0', 'bm1', 'rays', 'sh0', 'sh1']) { if (T[k]) gl.deleteTexture(T[k]); if (F[k]) gl.deleteFramebuffer(F[k]); T[k] = F[k] = null; }
  const cf = RD.hdr ? [gl.RGBA16F, gl.RGBA, gl.HALF_FLOAT] : [gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE];
  T.scene = mkTex(w, h, cf[0], cf[1], cf[2], gl.LINEAR);
  T.depth = mkTex(w, h, gl.DEPTH_COMPONENT24, gl.DEPTH_COMPONENT, gl.UNSIGNED_INT, gl.NEAREST);
  F.scene = mkFbo(T.scene, T.depth);
  const sz = k => [Math.max(1, w >> k), Math.max(1, h >> k)], [hw, hh] = sz(1), [qw, qh] = sz(2), [ew, eh] = sz(3);
  for (const k of ['ao0', 'ao1']) { T[k] = mkTex(hw, hh, gl.R8, gl.RED, gl.UNSIGNED_BYTE, gl.LINEAR); F[k] = mkFbo(T[k]); }
  for (const k of ['bl0', 'bl1']) { T[k] = mkTex(qw, qh, cf[0], cf[1], cf[2], gl.LINEAR); F[k] = mkFbo(T[k]); }
  for (const k of ['bm0', 'bm1']) { T[k] = mkTex(ew, eh, cf[0], cf[1], cf[2], gl.LINEAR); F[k] = mkFbo(T[k]); }
  for (const k of ['rays', 'sh0', 'sh1']) { T[k] = mkTex(qw, qh, gl.R8, gl.RED, gl.UNSIGNED_BYTE, gl.LINEAR); F[k] = mkFbo(T[k]); }
  RD.w = w; RD.h = h; RD.hw = hw; RD.hh = hh; RD.qw = qw; RD.qh = qh; RD.ew = ew; RD.eh = eh;
}
function mkShadow(key, S) {
  if (RD.t[key]) { gl.deleteTexture(RD.t[key]); gl.deleteFramebuffer(RD.f[key]); }
  gl.activeTexture(gl.TEXTURE0);
  RD.t[key] = mkTex(S, S, gl.DEPTH_COMPONENT24, gl.DEPTH_COMPONENT, gl.UNSIGNED_INT, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL);
  RD.f[key] = mkFbo(null, RD.t[key]);
}
// 影の絵を描く。key = 'shadow'（全体）か 'near'（近く）
function drawShadow(key, S, vp, eye, d1, d2, dyn) {
  gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, null); gl.activeTexture(gl.TEXTURE7); gl.bindTexture(gl.TEXTURE_2D, null); gl.activeTexture(gl.TEXTURE0);
  gl.bindFramebuffer(gl.FRAMEBUFFER, RD.f[key]); gl.viewport(0, 0, S, S);
  gl.disable(gl.BLEND); gl.enable(gl.DEPTH_TEST); gl.depthMask(true); gl.depthFunc(gl.LESS); gl.clearDepth(1); gl.clear(gl.DEPTH_BUFFER_BIT);
  gl.enable(gl.CULL_FACE); gl.cullFace(gl.FRONT);           // 裏面を描くと、日なたの面に縞が出ない
  const pl = planesOf(vp); let P = RD.prog.depth; gl.useProgram(P.p); gl.uniformMatrix4fv(P.u.uVP, false, vp); gl.uniform1f(P.u.uBias, 0);
  for (const M of RD.by.opaque) if (M.cast) { cullChunks(M, pl, eye, d1, d2, M.sl); drawList(M, M.sl); }
  gl.cullFace(gl.BACK); gl.disable(gl.CULL_FACE);
  P = RD.prog.dcut; gl.useProgram(P.p); gl.uniformMatrix4fv(P.u.uVP, false, vp); gl.uniform1i(P.u.uTex, 0); gl.uniform4f(P.u.uSway, 0, 0, 0, 0);
  for (const M of RD.by.leaf) if (!M.noShadow) { cullChunks(M, pl, eye, d1, d2, M.sl); gl.bindTexture(gl.TEXTURE_2D, M.tex); drawList(M, M.sl); }
  if (dyn && RD.hook.shadow) RD.hook.shadow(vp);
  gl.bindVertexArray(null);
}
function renderShadow() {
  const S = RD.q >= 2 ? 4096 : 2048;
  if (RD.sS !== S) { mkShadow('shadow', S); RD.sS = S; }
  drawShadow('shadow', S, RD.lvp, [82, 0, 20], 1e9, 0, false);
  RD.shadowDirty = false; RD.nkey = RD.nskey = '';
}
const NEARS = 2048;
function renderNear(eye, b) {
  if (!RD.t.near) { mkShadow('near', NEARS); mkShadow('nearS', NEARS); }
  const c = [eye[0] + b.f[0] * 9, eye[1] - 1.2 + clamp(b.f[1] * 6, -4, 4), eye[2] + b.f[2] * 9], m = nearMatrix(RD.lsun, c, NEARS), dyn = !!RD.hook.shadow && RD.dynN > 0;
  if (m.key === RD.nkey && !dyn && !RD.ndyn) return;
  RD.nkey = m.key; RD.nvp = m; RD.ndyn = dyn;
  if (!dyn) { drawShadow('near', NEARS, m, c, 60, 26, false); return; }
  // 動く物が入っているあいだ：動かない物の影は別の絵（nearS）に取っておき、毎コマ写してから、動く物だけを重ねる
  if (RD.nskey !== m.key) { RD.nskey = m.key; drawShadow('nearS', NEARS, m, c, 60, 26, false); }
  gl.activeTexture(gl.TEXTURE7); gl.bindTexture(gl.TEXTURE_2D, null); gl.activeTexture(gl.TEXTURE0);
  gl.bindFramebuffer(gl.READ_FRAMEBUFFER, RD.f.nearS); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, RD.f.near); gl.blitFramebuffer(0, 0, NEARS, NEARS, 0, 0, NEARS, NEARS, gl.DEPTH_BUFFER_BIT, gl.NEAREST);
  gl.bindFramebuffer(gl.FRAMEBUFFER, RD.f.near); gl.viewport(0, 0, NEARS, NEARS); gl.disable(gl.BLEND); gl.enable(gl.DEPTH_TEST); gl.depthMask(true); gl.depthFunc(gl.LESS); gl.disable(gl.CULL_FACE);
  RD.hook.shadow(m); gl.bindVertexArray(null);
}

// ---------- 光の計算に使う値を、プログラムに渡す ----------
const _pl = new Float32Array(16), _pc = new Float32Array(12), _za = new Float32Array(24), _zb = new Float32Array(24);
function lightUni(P, F) {
  const u = P.u, E = ENVC;
  gl.uniformMatrix4fv(u.uVP, false, F.vp); gl.uniformMatrix4fv(u.uLVP, false, RD.lvp); if (RD.nvp) gl.uniformMatrix4fv(u.uNVP, false, RD.nvp);
  gl.uniform3fv(u.uCam, F.eye); gl.uniform3fv(u.uSun, E.sun); gl.uniform3fv(u.uSunCol, E.sunCol);
  gl.uniform3fv(u.uSkyAmb, E.skyAmb); gl.uniform3fv(u.uGndAmb, E.gnd); gl.uniform3fv(u.uIndoor, E.indoor); gl.uniform3fv(u.uLampAmb, E.lampAmb);
  gl.uniform3fv(u.uFog, E.fog); gl.uniform3fv(u.uFogSun, E.fogSun); gl.uniform3fv(u.uZen, E.zen); gl.uniform3fv(u.uHor, E.hor);
  gl.uniform4f(u.uHM, HM.x0, HM.z0, 1 / HM.cell, 1);
  gl.uniform4f(u.uFin, F.FN, 82, 32, 2.8 * F.ek);            // 消える境目の光は、露出が変わっても同じくらいの明るさに
  gl.uniform3f(u.uG0, GV.x0, GV.y0, GV.z0); gl.uniform3f(u.uG1, 1 / (GV.nx * GV.h), 1 / (GV.ny * GV.h), 1 / (GV.nz * GV.h));
  gl.uniform4fv(u['uZa[0]'], _za); gl.uniform4fv(u['uZb[0]'], _zb);
  const w = RD.wave; gl.uniform4f(u.uWv, w ? w.x : 0, w ? w.y : 0, w ? w.z : 0, w ? w.r : 0);
  gl.uniform4fv(u['uPL[0]'], _pl); gl.uniform3fv(u['uPC[0]'], _pc);
  gl.uniform1i(u.uTex, 0); gl.uniform1i(u.uNoise, 1); gl.uniform1i(u.uShadow, 2); gl.uniform1i(u.uHmap, 3); gl.uniform1i(u.uGV, 6); gl.uniform1i(u.uNear, 7);
}
function packLights(eye, ek) {
  _pl.fill(0); _pc.fill(0); _za.fill(0); _zb.fill(-1e6);
  const L = RD.PL.map(p => ({ p, d: Math.max(0, Math.hypot(p.x - eye[0], p.y - eye[1], p.z - eye[2]) - p.r) })).sort((a, b) => a.d - b.d);
  for (let i = 0; i < 4 && i < L.length; i++) { const p = L[i].p; _pl.set([p.x, p.y, p.z, p.r], i * 4); _pc.set([p.c[0] * ek, p.c[1] * ek, p.c[2] * ek], i * 3); }
  for (let i = 0; i < 6; i++) { const z = RD.zones[i]; if (z) { _za.set([z.a[0], z.a[1], z.a[2], z.g], i * 4); _zb.set([z.b[0], z.b[1], z.b[2], 0], i * 4); } else _za.set([1e6, 1e6, 1e6, 0], i * 4); }
}

function renderWorld(eye, yaw, pitch, fov, w, h, time, dt, roll) {
  if (w !== RD.w || h !== RD.h) makeTargets(w, h);
  RD.draws = 0; RD.triN = 0;
  gvRun(GV.ready ? 1.4 : 5);
  if (RD.shadowDirty) renderShadow();
  const E = ENVC, T = RD.t, F = RD.f, NEAR = RD.near || 0.10, FAR = 2600, calm = RD.calm ? 1 : 0, soft = calm ? 0.42 : 1;   // calm = 画面の動きをひかえめに（f_game.js の設定）
  const b = camBasis(yaw, pitch), asp = w / h, th = Math.tan(fov / 2);
  if (roll) { const c = Math.cos(roll), s = Math.sin(roll), r = b.r, u = b.u; b.r = [r[0] * c + u[0] * s, r[1] * c + u[1] * s, r[2] * c + u[2] * s]; b.u = [u[0] * c - r[0] * s, u[1] * c - r[1] * s, u[2] * c - r[2] * s]; }
  if (RD.q >= 1) renderNear(eye, b);
  const vp = m4mul(m4persp(fov, asp, NEAR, FAR), m4view(eye, b)), pl = planesOf(vp);
  const gv = gvAt(eye[0], eye[1], eye[2]), open = clamp(gv[0] * 0.9, 0, 1), tgt = gv[3] > 0.5 ? E.expo : E.expoIn + (E.expo - E.expoIn) * open * open;
  RD.expo += (tgt - RD.expo) * Math.min(1, (dt || 0.016) * 2.0);
  const quad = () => { gl.bindVertexArray(RD.quad); gl.drawArrays(gl.TRIANGLES, 0, 3); };
  const bind = (unit, tex) => { gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, tex); };
  // 白黒の度合い（RD.gray）と、結末で世界が消えていく進み具合（RD.fin）
  const G = clamp(RD.gray || 0, 0, 1), FN = clamp(RD.fin || 0, 0, 1), ek = clamp(0.9 / Math.max(RD.expo, 0.2), 0.45, 1.7);
  const des = c => { const l = c[0] * 0.2126 + c[1] * 0.7152 + c[2] * 0.0722; return [c[0] + (l - c[0]) * G, c[1] + (l - c[1]) * G, c[2] + (l - c[2]) * G]; };   // 色を同じだけ抜く
  packLights(eye, ek);
  const ctx = { eye, vp, b, fov, th, asp, time, dt: dt || 0, w, h, FN, G, ek, pl, light: P => lightUni(P, ctx) };

  // ---- 1. シーン（HDR）----
  gl.bindFramebuffer(gl.FRAMEBUFFER, F.scene); gl.viewport(0, 0, w, h);
  gl.disable(gl.BLEND); gl.depthMask(true); gl.clearDepth(1); gl.clear(gl.DEPTH_BUFFER_BIT);
  gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LESS); gl.enable(gl.CULL_FACE); gl.cullFace(gl.BACK);
  const O = RD.by.opaque; for (const M of O) cullChunks(M, pl, eye, 130, 42, M.vl);
  let P;
  if (!FN) {                                                 // 奥行きだけ先に描く（かくれる所の、重い光の計算をはぶく）
    P = RD.prog.depth; gl.useProgram(P.p); gl.uniformMatrix4fv(P.u.uVP, false, vp); gl.colorMask(false, false, false, false);
    for (const M of O) if (M.mode === 0) { gl.uniform1f(P.u.uBias, mbias(M)); drawList(M, M.vl); }
    gl.colorMask(true, true, true, true);
  }
  gl.depthFunc(gl.LEQUAL);
  bind(1, T.noise); bind(2, T.shadow); bind(3, T.hmap); bind(7, T.near || T.shadow); gl.activeTexture(gl.TEXTURE6); gl.bindTexture(gl.TEXTURE_3D, T.gv); gl.activeTexture(gl.TEXTURE0);
  const near = RD.q >= 1 && RD.nvp ? 1 : 0;
  const mat = (P, M) => {
    gl.uniform4f(P.u.uMat, M.m[0], M.m[1], M.m[2], M.mode); gl.uniform1f(P.u.uBias, mbias(M));
    gl.uniform4f(P.u.uEnv, E.fogD, E.wet, time, M.emissive === 2 ? -E.win : E.lamp);
    gl.uniform4f(P.u.uSway, time, M.tuft ? 1.35 * soft : 0, M.leafy ? soft : 0, M.cloth ? soft : 0);   // 「画面の動き：ひかえめ」では、草や木の葉のゆれを半分より小さく
    gl.uniform4f(P.u.uSty, near, M.gen ? -0.25 : (M.soft || 0), E.mist, G);
    gl.bindTexture(gl.TEXTURE_2D, M.tex);
  };
  const pass = (list, P, culled) => {
    gl.useProgram(P.p);
    for (const M of list) {
      if (!culled) cullChunks(M, pl, eye, 130, 42, M.vl);
      if (!M.vl.n) continue;
      const two = M.cloth || M.leafy || M.cut;
      if (two) gl.disable(gl.CULL_FACE);
      mat(P, M); drawList(M, M.vl);
      if (two) gl.enable(gl.CULL_FACE);
    }
  };
  const PM = FN ? RD.prog.cut : RD.prog.main;                // 結末で世界が消えるあいだは、全部を抜き型のプログラムで描く
  gl.useProgram(RD.prog.cut.p); lightUni(RD.prog.cut, ctx); if (!FN) { gl.useProgram(RD.prog.main.p); lightUni(RD.prog.main, ctx); }
  pass(O, PM, true);
  pass(RD.by.leaf, RD.prog.cut, false);
  ctx.near = near; ctx.fogD = E.fogD; ctx.mist = E.mist;
  if (RD.hook.model) RD.hook.model(ctx);
  if (RD.hook.view) { gl.depthRange(0, 0.02); gl.depthFunc(gl.LESS); RD.hook.view(ctx); gl.depthRange(0, 1); gl.depthFunc(gl.LEQUAL); }
  // 空（何も描かれていない所だけ）
  gl.disable(gl.CULL_FACE); gl.depthMask(false);
  P = RD.prog.sky; gl.useProgram(P.p);
  gl.uniform3fv(P.u.uF, b.f); gl.uniform3fv(P.u.uR, b.r); gl.uniform3fv(P.u.uU, b.u); gl.uniform2f(P.u.uT, th * asp, th);
  gl.uniform3fv(P.u.uSun, E.sun); gl.uniform3fv(P.u.uSunCol, E.sunCol); gl.uniform3fv(P.u.uZen, E.zen); gl.uniform3fv(P.u.uHor, E.hor);
  gl.uniform3fv(P.u.uGlow, E.glow); gl.uniform3fv(P.u.uFog, E.fog); gl.uniform3fv(P.u.uCloudLit, E.cloudLit); gl.uniform3fv(P.u.uCloudDark, E.cloudDark);
  gl.uniform4f(P.u.uSky, E.cov, time * (calm ? 0.35 : 1), E.night, E.disc); gl.uniform1f(P.u.uGray, G); gl.uniform1i(P.u.uNoise, 1);
  { const cr = SAKU.cr || [SAKU.x, SAKU.y, SAKU.z], dx = cr[0] - eye[0], dz = cr[2] - eye[2], d = Math.hypot(dx, dz); gl.uniform4f(P.u.uPlm, dx / d, dz / d, (cr[1] - eye[1]) / Math.hypot(d, cr[1]), E.cov > 0.9 ? 0 : SAKU.plume); }
  quad();
  if (RD.hook.actor) RD.hook.actor(ctx);                     // 紅と蒼（べつの絵になめらかに描いてから、ここで重ねる）
  // 地面のしるし・草地の下地・草・すきとおる物
  gl.depthMask(true); gl.enable(gl.CULL_FACE);
  gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(-2, -4); pass(RD.by.decal, PM, false); gl.disable(gl.POLYGON_OFFSET_FILL);
  gl.disable(gl.CULL_FACE); gl.depthMask(false);
  gl.enable(gl.BLEND); gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ZERO, gl.ONE_MINUS_SRC_ALPHA);   // アルファは「床のうつりこみの強さ」なので、こわさない
  gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(-2, -4); gl.useProgram(PM.p);
  for (const M of RD.by.under) { cullChunks(M, pl, eye, 200, 60, M.vl); mat(PM, M); drawList(M, M.vl); }
  gl.disable(gl.POLYGON_OFFSET_FILL);
  gl.disable(gl.BLEND); gl.useProgram(RD.prog.cut.p); for (const M of RD.by.tuft) { cullChunks(M, pl, eye, RD.q >= 2 ? 75 : 45, 30, M.vl); mat(RD.prog.cut, M); drawList(M, M.vl); } gl.enable(gl.BLEND);
  gl.useProgram(PM.p);
  for (const M of RD.by.blend) {
    cullChunks(M, pl, eye, 130, 42, M.vl); if (!M.vl.n) continue;
    if (M.cullBack) gl.enable(gl.CULL_FACE);                 // 描き文字：表と裏に 1 枚ずつ貼ってあるので、裏向きの面は描かない（鏡文字が重ならないように）
    mat(PM, M); drawList(M, M.vl);
    if (M.cullBack) gl.disable(gl.CULL_FACE);
  }
  // 花びら／雨
  P = RD.prog.part; gl.useProgram(P.p);
  gl.uniformMatrix4fv(P.u.uVP, false, vp); gl.uniform3fv(P.u.uCam, eye); gl.uniform3f(P.u.uWind, 1.3, 0, 0.55);
  gl.uniform4f(P.u.uHM, HM.x0, HM.z0, 1 / HM.cell, 0); gl.uniform1i(P.u.uHmap, 3);
  const lum = [E.skyAmb[0] * 1.1 + E.sunCol[0] * 0.30, E.skyAmb[1] * 1.1 + E.sunCol[1] * 0.30, E.skyAmb[2] * 1.1 + E.sunCol[2] * 0.30];
  if (E.rain) {                                              // 「画面の動き：ひかえめ」では、花びら・雨つぶ・光の粒の数を減らし、ゆっくり動かす
    gl.uniform1f(P.u.uRain, 1); gl.uniform4f(P.u.uPar, time, 34, 24, h / (2 * th));
    gl.uniform3fv(P.u.uCol, des([0.55 * lum[0] + 0.05, 0.6 * lum[1] + 0.05, 0.68 * lum[2] + 0.06]));
    gl.bindVertexArray(RD.rain); gl.drawArrays(gl.LINES, 0, (calm ? RD.NR >> 1 : RD.NR) * 2);
  } else {
    gl.uniform1f(P.u.uRain, 0); gl.uniform4f(P.u.uPar, time * (calm ? 0.55 : 1), 48, 22, h / (2 * th));
    gl.uniform3fv(P.u.uCol, des([1.0 * lum[0], 0.62 * lum[1], 0.70 * lum[2]]));
    gl.bindVertexArray(RD.petals); gl.drawArrays(gl.POINTS, 0, calm ? Math.round(RD.NP * 0.4) : RD.NP);
  }
  if (E.mote) {                                     // 光の粒（昼は日ざしの中のちり、夜は蛍のように）
    gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE, gl.ZERO, gl.ONE);
    gl.uniform1f(P.u.uRain, 2); gl.uniform4f(P.u.uPar, time * (calm ? 0.6 : 1), 30, 9, h / (2 * th));
    gl.uniform3fv(P.u.uCol, des([E.mote[0] * ek, E.mote[1] * ek, E.mote[2] * ek]));
    gl.bindVertexArray(RD.petals); gl.drawArrays(gl.POINTS, 0, calm ? RD.NM >> 1 : RD.NM);
  }
  if (RD.orbN) {                                             // 光のかけら
    P = RD.prog.orb; gl.useProgram(P.p); gl.blendFuncSeparate(gl.ONE, gl.ONE, gl.ZERO, gl.ONE);
    gl.uniformMatrix4fv(P.u.uVP, false, vp); gl.uniform4f(P.u.uPar, time, h / (2 * th), 0, 0);
    gl.uniform3f(P.u.uCol, 1.6 * ek, 1.18 * ek, 0.54 * ek);
    gl.bindVertexArray(RD.orbs); gl.drawArrays(gl.POINTS, 0, RD.orbN);
  }
  if (RD.hook.fx) { gl.blendFuncSeparate(gl.ONE, gl.ONE_MINUS_SRC_ALPHA, gl.ZERO, gl.ONE); RD.hook.fx(ctx); }   // 光の演出（色はあらかじめアルファをかけておく。アルファ 0 なら足し算になる）
  gl.depthMask(true); gl.disable(gl.BLEND); gl.disable(gl.DEPTH_TEST);

  // ---- 2. 陰（SSAO）----
  const blur = (dst, src, dx, dy, vw, vh) => {
    gl.bindFramebuffer(gl.FRAMEBUFFER, dst); gl.viewport(0, 0, vw, vh);
    const B = RD.prog.blur; gl.useProgram(B.p); gl.uniform1i(B.u.uTex, 0); gl.uniform2f(B.u.uDir, dx, dy); bind(0, src); quad();
  };
  const ao = RD.q >= 2 && !FN;
  if (ao) {
    gl.bindFramebuffer(gl.FRAMEBUFFER, F.ao0); gl.viewport(0, 0, RD.hw, RD.hh);
    P = RD.prog.ao; gl.useProgram(P.p); gl.uniform1i(P.u.uDepth, 0); gl.uniform4f(P.u.uProj, NEAR, FAR, th * asp, th);
    bind(0, T.depth); quad();
    blur(F.ao1, T.ao0, 1 / RD.hw, 0, RD.hw, RD.hh); blur(F.ao0, T.ao1, 0, 1 / RD.hh, RD.hw, RD.hh);
  }
  // ---- 3. 光のにじみ・光芒・日ざしの筋 ----
  let rayI = 0, su = 0.5, sv = 0.5; const shaft = RD.q >= 2 && E.shaft > 0.01 && !FN;
  if (RD.q >= 1) {
    gl.bindFramebuffer(gl.FRAMEBUFFER, F.bl0); gl.viewport(0, 0, RD.qw, RD.qh);
    P = RD.prog.bright; gl.useProgram(P.p); gl.uniform1i(P.u.uScene, 0); gl.uniform1i(P.u.uDepth, 1);
    gl.uniform2f(P.u.uPx, 1 / w, 1 / h); gl.uniform1f(P.u.uThr, 0.90 / Math.max(RD.expo, 0.2));
    bind(9, RD.heroOn ? T.hero : T.black); gl.uniform1i(P.u.uHero, 9); gl.uniform1f(P.u.uHeroOn, RD.heroOn ? 1 : 0); gl.uniform4fv(P.u.uHeroR, RD.heroR || [1, 1, 0, 0]); bind(1, T.depth); bind(0, T.scene); quad();
    const s = E.sun, cx = vp[0] * s[0] + vp[4] * s[1] + vp[8] * s[2], cy = vp[1] * s[0] + vp[5] * s[1] + vp[9] * s[2], cw = vp[3] * s[0] + vp[7] * s[1] + vp[11] * s[2];
    if (cw > 0.01 && E.rays > 0) {
      su = cx / cw * 0.5 + 0.5; sv = cy / cw * 0.5 + 0.5;
      rayI = E.rays * clamp(1.5 - Math.max(Math.abs(su - 0.5), Math.abs(sv - 0.5)) * 1.6, 0, 1);
    }
    if (rayI > 0.01) {
      gl.bindFramebuffer(gl.FRAMEBUFFER, F.rays); gl.viewport(0, 0, RD.qw, RD.qh);
      P = RD.prog.rays; gl.useProgram(P.p); gl.uniform1i(P.u.uTex, 0); gl.uniform3f(P.u.uSunUV, su, sv, rayI); bind(0, T.bl0); quad();
    }
    blur(F.bl1, T.bl0, 1.0 / RD.qw, 0, RD.qw, RD.qh); blur(F.bl0, T.bl1, 0, 1.0 / RD.qh, RD.qw, RD.qh);
    gl.bindFramebuffer(gl.FRAMEBUFFER, F.bm0); gl.viewport(0, 0, RD.ew, RD.eh); P = RD.prog.down; gl.useProgram(P.p); gl.uniform1i(P.u.uTex, 0); gl.uniform2f(P.u.uPx, 1 / RD.qw, 1 / RD.qh); bind(0, T.bl0); quad();
    blur(F.bm1, T.bm0, 1.7 / RD.ew, 0, RD.ew, RD.eh); blur(F.bm0, T.bm1, 0, 1.7 / RD.eh, RD.ew, RD.eh);
  }
  if (shaft) {
    gl.bindFramebuffer(gl.FRAMEBUFFER, F.sh0); gl.viewport(0, 0, RD.qw, RD.qh);
    P = RD.prog.shaft; gl.useProgram(P.p); gl.uniform1i(P.u.uDepth, 0); gl.uniform1i(P.u.uNoise, 1); gl.uniform1i(P.u.uShadow, 2); gl.uniform1i(P.u.uGV, 6);
    gl.uniformMatrix4fv(P.u.uLVP, false, RD.lvp); gl.uniform3fv(P.u.uCam, eye); gl.uniform3fv(P.u.uF, b.f); gl.uniform3fv(P.u.uR, b.r); gl.uniform3fv(P.u.uU, b.u); gl.uniform2f(P.u.uT, th * asp, th);
    gl.uniform4f(P.u.uProj, NEAR, FAR, 0, 0); gl.uniform3f(P.u.uG0, GV.x0, GV.y0, GV.z0); gl.uniform3f(P.u.uG1, 1 / (GV.nx * GV.h), 1 / (GV.ny * GV.h), 1 / (GV.nz * GV.h)); gl.uniform3fv(P.u.uSun, E.sun);
    gl.uniform4f(P.u.uPar, time, 0.0014 * E.shaft, 0.052 * E.shaft, 46);
    bind(1, T.noise); bind(2, T.shadow); bind(0, T.depth); quad();
    blur(F.sh1, T.sh0, 1.2 / RD.qw, 0, RD.qw, RD.qh); blur(F.sh0, T.sh1, 0, 1.2 / RD.qh, RD.qw, RD.qh);
  }
  // ---- 4. 合成 ----
  gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, w, h);
  P = RD.prog.comp; gl.useProgram(P.p);
  gl.uniform1i(P.u.uScene, 0); gl.uniform1i(P.u.uAO, 1); gl.uniform1i(P.u.uBloom, 2); gl.uniform1i(P.u.uRays, 3); gl.uniform1i(P.u.uNoise, 4); gl.uniform1i(P.u.uDepth, 5); gl.uniform1i(P.u.uBloom2, 8); gl.uniform1i(P.u.uShaft, 7);
  gl.uniform2f(P.u.uPx, 1 / w, 1 / h); gl.uniformMatrix4fv(P.u.uVP, false, vp); gl.uniform3fv(P.u.uCam, eye); gl.uniform3fv(P.u.uF, b.f); gl.uniform3fv(P.u.uR, b.r); gl.uniform3fv(P.u.uU, b.u); gl.uniform2f(P.u.uT, th * asp, th);
  // 白黒に近づくほど、周辺減光と粒状感を少し強めて、古い写真のようにする。色つきの仕上げ（色調・光芒の色）は無彩色へ寄せる
  const tn = t => { const m = (t[0] + t[1] + t[2]) / 3; return [t[0] + (m - t[0]) * G, t[1] + (m - t[1]) * G, t[2] + (m - t[2]) * G]; };
  gl.uniform4f(P.u.uP, RD.expo, ao ? 0.92 : 0, RD.q >= 1 ? 0.70 : 0, 0.55 + 0.35 * G);
  gl.uniform4f(P.u.uSunG, su, sv, rayI * 0.20, asp);          // 逆光のかがやき
  gl.uniform4f(P.u.uQ, time, calm ? 0 : 0.018 + 0.026 * G, E.sat, RD.q >= 1 ? 1 : 0);   // 「ひかえめ」では、ちらつくフィルムの粒を止める
  gl.uniform4f(P.u.uF2, RD.q >= 2 && !FN ? 1 : 0, 0.62, 0.6, G); gl.uniform4f(P.u.uProj, NEAR, FAR, RD.hurt, RD.hide);
  const rc = E.sunCol; gl.uniform3fv(P.u.uRayCol, des([rc[0] * 0.5, rc[1] * 0.5, rc[2] * 0.5])); gl.uniform3fv(P.u.uShCol, des([rc[0] * 0.55, rc[1] * 0.52, rc[2] * 0.46]));
  gl.uniform3fv(P.u.uTintS, tn(E.tintS)); gl.uniform3fv(P.u.uTintH, tn(E.tintH));
  bind(1, ao ? T.ao0 : T.white); bind(2, RD.q >= 1 ? T.bl0 : T.black); bind(3, rayI > 0.01 && RD.q >= 1 ? T.rays : T.black); bind(4, T.noise); bind(5, T.depth); bind(8, RD.q >= 1 ? T.bm0 : T.black); bind(7, shaft ? T.sh0 : T.black); bind(9, RD.heroOn ? T.hero : T.black); gl.uniform1i(P.u.uHero, 9); gl.uniform1f(P.u.uHeroOn, RD.heroOn ? RD.heroAA ? 2 : 1 : 0); gl.uniform4fv(P.u.uHeroR, RD.heroR || [1, 1, 0, 0]); bind(0, T.scene);
  quad();
  bind(5, null); bind(7, null); bind(9, null); gl.activeTexture(gl.TEXTURE0);              // 次のフレームで奥行きテクスチャへ描くので外しておく
  gl.bindVertexArray(null);
}

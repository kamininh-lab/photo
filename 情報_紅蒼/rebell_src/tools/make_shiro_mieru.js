// 第6章 第3話「城山」：「道の 8 m ごとに、見える物の番号」の表 rebell_src/stages/shiro/si_mieru.js を作る（読むのは stages/shiro/si_matome.js）
//
//   やり方：できあがった sunset_ride.html を、見えないブラウザーで開き、道の上のいろいろな所（横 5 通り × 高さ 5 通り）に目を置いて、まわり 4 面を
//   「物の番号」の色で描く。うつった番号 = 見える物。となりの 8 m の分も足してから、番号ごとの「見える区間」にまとめる
//   場面のカメラの所は、止まって遠くを見せるので、2 倍こまかく調べる
//   街・木・道・道ばたの物の形を変えたら、作りなおす（しるし M.sig がちがう表は、ゲームが使わない。遅くなるだけで、絵は正しいまま）
//
//   使い方（Node と Playwright がいる。4 つを同時に動かして、h と l で 20 分ほど）
//     node make_shiro_mieru.js look <作業フォルダー> h 0/4 [ページ]     … 調べる（h ふつうの絵・l 軽い絵、0/4 = 4 つに分けた 1 つ目）
//     node make_shiro_mieru.js pack <作業フォルダー>                    … まとめて si_mieru.js を書く。このあと make_shiro.py
//   場面のカメラの場所は、make_shiro_me.json（[[x, y, z], …]。通る順）。場面のカメラを変えたら、場面を流しながら SHIRO.C.eye を 0.1 秒ごとに書きとめて、入れかえる（別の物を使うときは EYES=…）
'use strict';
const fs = require('fs'), path = require('path'), zlib = require('zlib');
const CELL = 8, KD = 8, ROOT = path.resolve(__dirname, '..', '..');

// ================= ページの中で動く部分 =================
function tool(NW0) {
  const A = window.SHIRO, K = A.K, V = A.V, gl = K.gl, UP = window.UP, CO = UP.CO, S = UP.SO, C = V.city, F = V.far, R = V.road, T = C.trees, MT = V.mt, MM = window.KV.M, m = MT.number(), q = C.core(), GN = 16;
  const PV = gl.getExtension('WEBGL_provoking_vertex'); if (PV) PV.provokingVertexWEBGL(PV.LAST_VERTEX_CONVENTION_WEBGL);      // 三角の番号は、3 つめの点から取る（下の csr が、そのつもりで数える）
  MT.off = true; C.look(A.st.cam || { vp: MM.look([0, 5, 0], [0, 5, 9], [0, 1, 0]), eye: [0, 5, 0] });
  const VERT = 1.327, HD = '#version 300 es\nprecision highp float; precision highp int; precision highp sampler2D; precision highp sampler2DArray;\n';
  const src = (P) => gl.getAttachedShaders(P.p).map(s => [gl.getShaderParameter(s, gl.SHADER_TYPE), gl.getShaderSource(s)]).find(x => x[0] === gl.VERTEX_SHADER)[1];
  // もとの形の式に、番号を書く式をつなぐ
  const mk = (P, id, more) => { let v = src(P); const n = v.split('void main(){').length - 1; if (n !== 1) throw new Error('main が ' + n); v = v.replace('void main(){', 'flat out uint vI; uniform uint uB; void main(){ vI = uB' + (id ? ' + uint(' + id + ')' : '') + ';'); const o = K.prog(v, HD + 'flat in uint vI; out uvec4 o; ' + (more || 'void main(){') + ' o = uvec4(vI & 255u, (vI >> 8) & 255u, (vI >> 16) & 255u, vI >> 24); }'); o.uB = gl.getUniformLocation(o.p, 'uB'); return o; };
  const fc = F.core(), tc = T.core(), lp = V.prog, PW = mk(q.PW, 'gl_VertexID'), PB = mk(q.PB, 'gl_InstanceID'), PG = mk(q.PG, 'gl_VertexID'), PR = mk(q.PR, 'gl_VertexID'), PT = mk(tc.P, 'gl_InstanceID', 'in vec2 vU; flat in vec4 vT; uniform sampler2D uLe; void main(){ if (vT.z < 0.5 && texture(uLe, vU).a < 0.62) discard;'), PX = mk(fc.PX, 'gl_InstanceID'), PJ = mk(fc.PJ, '', 'in vec3 vP; void main(){ if (vP.y < -1.5) discard;'), PY = mk(fc.PY, '', 'in vec3 vP; void main(){ if (vP.y < -1.5) discard;'), PL = mk(lp, '', 'in vec2 vUV; flat in float vL; uniform sampler2DArray uA; void main(){ if (texture(uA, vec3(vUV, vL)).a < 0.6) discard;'), PS = mk(R.P, '');
  // 画素の番号 = 種類ごとの はじまり + 頂点（または置いた物）の番号
  let n = 1; const base = {}; q.A.forEach(g => { g.pv = n; if (g.v) n += g.V.byteLength / 20; }); base.b = n; n += m.N[1]; base.t = n; n += m.N[2]; const ng = gl.getBufferParameter ? 0 : 0; const maxI = (I) => { let x = 0; for (let i = 0; i < I.length; i++) if (I[i] > x) x = I[i]; return x + 1; }; const NG = maxI(q.GR.I), NR = maxI(q.RD.I); base.g = n; n += NG; base.f = n; n += m.N[5]; base.l = n; n += m.N[6]; base.s = n; n += m.N[7]; base.r = n; n += NR; const total = n;
  // 画素の番号 → 物の番号（種類ごとの はじまり OB[k] + 番号）
  const OB = [0]; for (let k = 0; k < 8; k++) OB.push(OB[k] + m.N[k]); const hv = new Int32Array(base.b).fill(-1); q.A.forEach(g => { if (g.v) g.ob.forEach((o, i) => { for (let j = o[0]; j < o[0] + o[1]; j++) hv[g.pv + g.J[j]] = g.h0 + i; }); });
  // 目印の建物は、となりの組と点を分け合っている。どちらの組か分からないので、分け合う組も、いっしょに数える
  const NB = new Map(); q.A.forEach(g => { if (!g.v || C.marks.indexOf(g) < 0) return; const own = new Map(); g.ob.forEach((o, i) => { for (let j = o[0]; j < o[0] + o[1]; j++) { const v = g.J[j], L = own.get(v) || []; if (L.indexOf(i) < 0) L.push(i); own.set(v, L); } }); own.forEach(L => { if (L.length > 1) L.forEach(a => { const z = NB.get(g.h0 + a) || new Set(); L.forEach(b => { if (b !== a) z.add(g.h0 + b); }); NB.set(g.h0 + a, z); }); }); });
  const csr = (I, N, each) => { const c = new Uint32Array(N + 1), out = []; let i; for (i = 0; i < I.length; i++) if (each || i % 3 === 2) c[I[i] + 1]++; for (i = 0; i < N; i++) c[i + 1] += c[i]; const p = c.slice(), d = new Uint32Array(c[N]); for (i = 0; i < I.length; i++) if (each || i % 3 === 2) d[p[I[i]]++] = Math.floor(i / 3); return [c, d]; };
  const g3 = csr(q.GR.I, NG, true), gl1 = csr(q.GR.I, NG, false), r1 = csr(q.RD.I, NR, false);
  const obj = (list) => { const o = new Set(); for (const id of list) {
      if (id < base.b) { o.add(OB[0] + hv[id]); const z = NB.get(hv[id]); if (z) z.forEach(v => o.add(OB[0] + v)); } else if (id < base.t) o.add(OB[1] + id - base.b); else if (id < base.g) o.add(OB[2] + id - base.t);
      else if (id < base.f) { const v = id - base.g; for (let k = gl1[0][v]; k < gl1[0][v + 1]; k++) { const t = gl1[1][k]; o.add(OB[3] + Math.floor(t / GN)); for (let c = 0; c < 3; c++) { const w = q.GR.I[t * 3 + c]; for (let j = g3[0][w]; j < g3[0][w + 1]; j++) o.add(OB[3] + Math.floor(g3[1][j] / GN)); } } }      // 地面は、となりの三角も足す（すき間から 空が見えないように）
      else if (id < base.l) o.add(OB[5] + id - base.f); else if (id < base.s) o.add(OB[6] + id - base.l); else if (id < base.r) o.add(OB[7] + id - base.s);
      else { const v = id - base.r; for (let k = r1[0][v]; k < r1[0][v + 1]; k++) o.add(OB[4] + Math.floor(r1[1][k] / GN)); } } return Array.from(o); };
  const fb = gl.createFramebuffer(), ct = gl.createRenderbuffer(), dt = gl.createRenderbuffer(); let NW = 0, NH = 0, px = null, p32 = null;
  const size = (w) => { if (w === NW) return; NW = w; NH = Math.round(NW * VERT); gl.bindRenderbuffer(gl.RENDERBUFFER, ct); gl.renderbufferStorage(gl.RENDERBUFFER, gl.RGBA8UI, NW, NH); gl.bindRenderbuffer(gl.RENDERBUFFER, dt); gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT24, NW, NH); gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.RENDERBUFFER, ct); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, dt); gl.bindFramebuffer(gl.FRAMEBUFFER, null); px = new Uint8Array(NW * NH * 4); p32 = new Uint32Array(px.buffer); }; size(NW0);
  const mark = new Uint8Array(total + 1), roadVao = R.L, ident = new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]);
  const cam = (e, yaw) => { const fw = [Math.sin(yaw), 0, Math.cos(yaw)], at = [e[0] + fw[0], e[1], e[2] + fw[2]]; return { eye: e.slice(), fw, vp: MM.mul(UP.squeeze(MM.persp(2 * Math.atan(VERT), 1 / VERT, UP.NEAR, UP.FARZ)), MM.look(e, at, [0, 1, 0])), px: 2 / NW, as: 1 / VERT, fov: 2 * Math.atan(VERT) }; };
  const use = (P, c, b) => { const U = P.u; gl.useProgram(P.p); gl.uniformMatrix4fv(U.uVP, false, c.vp); if (U.uCam) gl.uniform3fv(U.uCam, c.eye); if (b !== undefined) gl.uniform1ui(P.uB, b); return U; };
  const draw = (c) => {
    const e = c.eye; C.look(c); gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.viewport(0, 0, NW, NH); gl.disable(gl.SCISSOR_TEST); gl.disable(gl.BLEND); gl.disable(gl.SAMPLE_ALPHA_TO_COVERAGE); gl.colorMask(true, true, true, true); gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.depthMask(true); gl.clearBufferuiv(gl.COLOR, 0, [0, 0, 0, 0]); gl.clearBufferfv(gl.DEPTH, 0, [1]); gl.enable(gl.CULL_FACE); gl.cullFace(gl.BACK); gl.frontFace(gl.CCW); let U;
    // 道ばたの物（周によって変わる物は、さえぎる物に数えない）と、山の道
    U = use(PL, c); gl.uniformMatrix4fv(U.uM, false, ident); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D_ARRAY, V.atlas.tex); gl.uniform1i(U.uA, 0); V.lands.forEach((g, i) => { if (g.run || !C.seen(g.s[0], g.s[2], g.s[3], g.s[1] - g.s[3], g.s[1] + g.s[3])) return; gl.uniform1ui(PL.uB, base.l + i); gl.bindVertexArray(g.v); gl.drawArrays(gl.TRIANGLES, 0, g.n); });
    U = use(PS, c); gl.uniform1f(U.uBz, 0); gl.uniform1f(U.uUp, 1); gl.disable(gl.CULL_FACE); R.L.forEach((g, i) => { if (!C.seen(g.x, g.z, g.r, g.y0, g.y1)) return; gl.uniform1ui(PS.uB, base.s + 2 + i); gl.bindVertexArray(g.v); gl.drawElements(gl.TRIANGLES, g.n, gl.UNSIGNED_SHORT, 0); }); gl.enable(gl.CULL_FACE);
    const vis = []; q.A.forEach(g => { g.d = Math.hypot(g.x - e[0], g.z - e[2]) - g.r; if (C.seen(g.x, g.z, g.r, g.y0, g.y1)) vis.push(g); }); vis.sort((a, b) => a.d - b.d); U = use(PW, c); vis.forEach(g => { if (!g.v) return; gl.uniform1ui(PW.uB, g.pv); gl.uniform3f(U.uO, g.x, 0, g.z); gl.bindVertexArray(g.v); gl.drawElements(gl.TRIANGLES, g.n, g.tp, 0); });
    U = use(PB, c); vis.forEach(g => { if (!g.f || g.d > (g.bf || C.boxFar) + 30) return; gl.uniform1ui(PB.uB, base.b + g.b0); gl.uniform3f(U.uO, g.x, 0, g.z); gl.bindVertexArray(g.f); gl.drawElementsInstanced(gl.TRIANGLES, 18, gl.UNSIGNED_SHORT, 0, g.nb); });
    U = use(PG, c, base.g); gl.bindVertexArray(q.GR.v); q.GR.t.forEach(g => { if (C.seen(g.x, g.z, g.r, g.y0, g.y1)) gl.drawElements(gl.TRIANGLES, g.n, gl.UNSIGNED_INT, g.a * 4); });
    // 木：並び順は 1 つ目の列（番号の順）にそろえる。葉の うすい所は、すけることにする
    U = use(PT, c); const ri = [-c.fw[2], 0, c.fw[0]], up = [0, 1, 0]; gl.uniform3fv(U.uRi, ri); gl.uniform3fv(U.uUp, up); gl.uniform1f(U.uTm, 40); gl.uniform1f(U.uD0, tc.d[0]); gl.uniform1f(U.uD1, tc.d[1]); gl.activeTexture(gl.TEXTURE5); gl.bindTexture(gl.TEXTURE_2D, tc.TX); gl.uniform1i(U.uLe, 5); gl.disable(gl.CULL_FACE);
    T.tiles.forEach(g => { const d = Math.hypot(g.x - e[0], (g.y0 + g.y1) / 2 - e[1], g.z - e[2]) - g.r - (g.y1 - g.y0) / 2; if (d > tc.d[2] || !C.seen(g.x, g.z, g.r, g.y0, g.y1)) return; gl.uniform1ui(PT.uB, base.t + g.t0); gl.uniform3f(U.uO, g.x, 0, g.z); gl.bindVertexArray(g.v); if (g.o !== 0) { g.o = 0; gl.bindBuffer(gl.ARRAY_BUFFER, g.b); gl.vertexAttribPointer(2, 4, gl.SHORT, false, 16, 0); gl.vertexAttribPointer(3, 1, gl.SHORT, false, 16, 8); gl.vertexAttribPointer(4, 4, gl.UNSIGNED_BYTE, false, 16, 10); } gl.drawElementsInstanced(gl.TRIANGLES, (d < tc.d[0] ? 15 : d < tc.d[1] ? 5 : 1) * 6, gl.UNSIGNED_SHORT, 0, g.n); if (d < tc.d[1] * 0.6) gl.drawElementsInstanced(gl.TRIANGLES, 6, gl.UNSIGNED_SHORT, 15 * 12, g.n); });
    U = use(PX, c); fc.X.forEach(g => { if (!C.seen(g.x, g.z, 720, -3, g.y1)) return; gl.uniform1ui(PX.uB, base.f + g.f0); gl.uniform3f(U.uO, g.x0, 0, g.z0); gl.bindVertexArray(g.v); gl.drawElementsInstanced(gl.TRIANGLES, 18, gl.UNSIGNED_SHORT, 0, Math.ceil(g.n * (C.LO ? 0.5 : 1) * (1 - 0.62 * UP.sm(3200, 7000, Math.max(0, Math.hypot(g.x - e[0], g.z - e[2]) - 500))))); });
    [[PJ, fc.VJ, fc.QJ], [PY, fc.VY, fc.QY]].forEach((z, i) => { U = use(z[0], c, base.s + i); gl.uniform4f(U.uPv, 0, 0, 0, 0); gl.bindVertexArray(z[1]); gl.drawElements(gl.TRIANGLES, z[2], gl.UNSIGNED_INT, 0); }); gl.enable(gl.CULL_FACE);
  };
  const roads = (c) => { U = use(PR, c, base.r); gl.depthMask(false); gl.bindVertexArray(q.RD.v); const on = q.RD.t.map(g => C.seen(g.x, g.z, g.r, -1, 1)); q.RD.g.forEach(g => { let a = -1, n = 0; const out = () => { if (n) gl.drawElements(gl.TRIANGLES, n, gl.UNSIGNED_INT, a * 4); n = 0; }; for (let k = 0; k < on.length; k++) { if (!g[2 * k + 1]) continue; if (!on[k]) { out(); continue; } if (!n) a = g[2 * k]; n += g[2 * k + 1]; } out(); }); gl.depthMask(true); }; let U;
  const read = (list) => { gl.readPixels(0, 0, NW, NH, gl.RGBA_INTEGER, gl.UNSIGNED_BYTE, px); let last = 0; for (let i = 0; i < p32.length; i++) { const v = p32[i]; if (v !== last) { last = v; if (v && !mark[v]) { mark[v] = 1; list.push(v); } } } };
  const eyesOf = (E) => E.map(e => { const y = Math.max(e[1], S.hy(e[0], e[2]) + 0.9), h = S.house(e[0], e[2], 0.6); return h > y - 0.4 ? null : [e[0], y, e[2]]; }).filter(Boolean);
  const T2 = window.__TOOL = { NB, sig: m.sig, N: m.N, OB, cells: Math.ceil(CO.N / 8), w: s => CO.w(s) + (s < CO.MT ? 0.8 : 2.4),
    // 目の場所の列（[x, y, z] と、はじめの向き）→ 見える物の番号
    look(E, yaw, w) { const list = [], t = K.target; size(w || NW0); for (const e of eyesOf(E)) for (let k = 0; k < 4; k++) { const c = cam(e, yaw + k * Math.PI / 2); draw(c); read(list); roads(c); read(list); } gl.bindFramebuffer(gl.FRAMEBUFFER, t); gl.bindVertexArray(null); const o = obj(list); for (const v of list) mark[v] = 0; const er = gl.getError(); if (er) throw new Error('GL ' + er); return o; },
    // 道の c 番目の 8 m：4 m おきに、横 5 通り。高さは、場所ごとにずらして、20 m で 25 通りになる
    eyes(c) { const H = [1.2, 2.2, 3.6, 5.6, 8.6], o = []; for (let j = 0; j < 2 + (c === 0 ? 1 : 0); j++) { const s = j === 2 ? -4 : c * 8 + 2 + j * 4, st = c * 2 + j; if (s > CO.N - 1) continue; for (let i = 0; i < 5; i++) { const p = CO.pos(s, (i - 2) / 2 * T2.w(s)); p[1] = CO.y(s, (i - 2) / 2 * T2.w(s)) + H[(i * 2 + st) % 5]; o.push(p); } } return o; },
    cell(c) { return T2.look(T2.eyes(c), CO.yaw(Math.min(CO.N - 1, c * 8 + 4)) + Math.PI / 4 * 0); } };
  return { sig: m.sig, N: m.N, cells: T2.cells, total, hz: [NW, NH] };
}

// ================= 調べる =================
async function look(dir, kind, part, page) {
  const { chromium } = require('playwright'), [pi, pn] = part.split('/').map(Number), EY = JSON.parse(fs.readFileSync(process.env.EYES || path.join(__dirname, 'make_shiro_me.json'), 'utf8')), only = process.env.ONLY ? process.env.ONLY.split(',').map(Number) : null; fs.mkdirSync(dir, { recursive: true });
  const b = await chromium.launch({ args: ['--no-sandbox', '--enable-unsafe-swiftshader', '--use-angle=swiftshader', '--ignore-gpu-blocklist'] }), p = await (await b.newContext({ viewport: { width: 640, height: 360 } })).newPage(); await p.addInitScript(() => { window.UP = { KEEP: 1 }; }); p.on('pageerror', e => { console.log('PE', String(e.stack || e).slice(0, 600)); });
  await p.goto('file://' + path.resolve(page || path.join(ROOT, 'sunset_ride.html')) + '#manual-mute' + (kind === 'l' ? '-low' : '')); await p.waitForFunction(() => window.SHIRO && (window.SHIRO.ready || window.SHIRO.err), null, { timeout: 120000 }); const st = await p.evaluate('(' + tool + ')(' + (+process.env.NW || 1024) + ')'); const box = boxes(await p.evaluate(E => E.filter(e => SHIRO.V.mt.row(e) < 0), EY)); if (!pi) console.log(JSON.stringify(st), '場面のます', box.length);
  const jobs = []; for (let c = 0; c < st.cells + box.length; c++) if (only ? only.indexOf(c) >= 0 : Math.floor(c / 8) % pn === pi) jobs.push(c); const f = path.join(dir, kind + '_' + pi + '_' + pn + '.json'), done = fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf8')) : {}, t0 = Date.now(), lim = (+process.env.SEC || 1e9) * 1000; if (done.sig && done.sig !== st.sig) throw new Error('形が変わりました。作業フォルダーを空にしてください'); Object.assign(done, { sig: st.sig, N: st.N, cells: st.cells, box: box.map(x => x.k) }); done.c = done.c || {}; let n = 0;
  let tw = t0; const save = () => fs.writeFileSync(f, JSON.stringify(done));      // とちゅうで止めても、続きから調べられる
  for (const c of jobs) { if (done.c[c]) continue; if (Date.now() - t0 > lim) break; if (Date.now() - tw > 30000) { save(); tw = Date.now(); } const r = await p.evaluate(([c, E]) => E ? __TOOL.look(E, 0.3, 2048) : __TOOL.cell(c), [c, c >= st.cells ? box[c - st.cells].e : null]); r.sort((a, b) => a - b); done.c[c] = r; n++; }
  save(); await b.close(); console.log(kind, part, '調べた', n, ' 残り', jobs.filter(c => !done.c[c]).length, ((Date.now() - t0) / 1000).toFixed(0) + ' 秒');
}
// 場面のカメラの場所 → 8 × 6 × 8 m のますごとに、8 か所まで
function boxes(E) { const m = {}, o = []; E.forEach(e => { const k = Math.floor(e[0] / 8) + '_' + Math.floor(e[1] / 6) + '_' + Math.floor(e[2] / 8); if (!m[k]) o.push(m[k] = { k, a: [] }); m[k].a.push(e); }); o.forEach(b => { const n = Math.min(8, b.a.length); b.e = []; for (let i = 0; i < n; i++) b.e.push(b.a[Math.floor((i + 0.5) / n * b.a.length)]); delete b.a; }); return o; }

// ================= まとめる =================
function pack(dir) {
  const out = {}; for (const kind of ['h', 'l']) {
    const F = fs.readdirSync(dir).filter(f => f.startsWith(kind + '_') && f.endsWith('.json')).map(f => JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'))); if (!F.length) continue; const c = {}, a = F[0]; F.forEach(q => { if (q.sig !== a.sig) throw new Error('しるしが そろっていません'); Object.assign(c, q.c); }); const n = a.cells, m = a.box.length, lack = []; for (let i = 0; i < n + m; i++) if (!c[i]) lack.push(i); if (lack.length) throw new Error(kind + ': まだ調べていない ます ' + lack.length + ' (' + lack.slice(0, 8) + ')');
    // 道のますは、となりの分も足す。場面のますは、となりの場面のますの分（番号の順 = カメラの通る順）
    const rows = []; for (let i = 0; i < n + m; i++) { const s = new Set(c[i]); [i - 1, i + 1].forEach(j => { if (j >= 0 && j < n + m && (j < n) === (i < n)) c[j].forEach(v => s.add(v)); }); rows.push(s); }
    const iv = new Map(); rows.forEach((s, i) => s.forEach(v => { const L = iv.get(v); if (!L) iv.set(v, [[i, i]]); else if (L[L.length - 1][1] === i - 1) L[L.length - 1][1] = i; else L.push([i, i]); }));
    const B = [], num = (v) => { while (v > 127) { B.push(v % 128 + 128); v = Math.floor(v / 128); } B.push(v); }, OB = [0]; for (let k = 0; k < KD; k++) OB.push(OB[k] + a.N[k]); const st = [];
    for (let k = 0; k < KD; k++) { const ids = Array.from(iv.keys()).filter(v => v >= OB[k] && v < OB[k + 1]).sort((x, y) => x - y); let t = 0; ids.forEach(v => t += iv.get(v).length); num(ids.length); num(t); let p = -1; ids.forEach(v => { const L = iv.get(v); num(v - OB[k] - p - 1); p = v - OB[k]; num(L.length); let e = -1; L.forEach(q => { num(q[0] - e - 1); num(q[1] - q[0]); e = q[1]; }); }); st.push(ids.length + '/' + a.N[k] + ' (' + t + ')'); }
    const hd = Buffer.from(JSON.stringify({ sg: a.sig, n, c: CELL, box: a.box })), h4 = Buffer.alloc(4); h4.writeUInt32LE(hd.length); const z = zlib.gzipSync(Buffer.concat([h4, hd, Buffer.from(B)]), { level: 9 }); out[kind] = z.toString('base64'); console.log(kind, 'ます', n, '+', m, ' 家 箱 木 地面 道 遠い家 物 山の道:', st.join('  '), ' もと', B.length >> 10, 'KB → 字', out[kind].length >> 10, 'KB');
  }
  fs.writeFileSync(path.join(__dirname, '..', 'stages', 'shiro', 'si_mieru.js'), '// 第6章 第3話「城山」：道の 8 m ごとに、見える物の番号の表（tools/make_shiro_mieru.js が作る。読むのは si_matome.js）\nwindow.UP = window.UP || {}; UP.MIERU = {' + Object.keys(out).map(k => k + ": '" + out[k] + "'").join(', ') + '};\n');
}

const [, , cmd, dir, kind, part, page] = process.argv;
if (cmd === 'look') look(dir, kind || 'h', part || '0/1', page).catch(e => { console.log(String(e.stack || e)); process.exit(1); }); else if (cmd === 'pack') pack(dir); else console.log('使い方は、このファイルのはじめに書いてあります');

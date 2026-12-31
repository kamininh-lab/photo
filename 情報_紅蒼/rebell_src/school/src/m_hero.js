'use strict';
// ============================================================
//  m_hero.js : 紅と蒼（3D）。モデルを読み、その場の光に合わせて、校舎の絵の中に立たせる
//    HR.g.kurenai / HR.g.aoi / HR.g.shikaku（昔の四角。m_boy.js が動かす）= 人物（x, y, z, yaw〔校舎の向き〕, play, tick, look）
// ============================================================
const HR = { ready: false, K: null, g: {}, ids: ['kurenai', 'aoi', 'shikaku'], show: [], t: 0 };
const hrYaw = a => Math.PI - a;                              // 校舎の向き（0 = 北）→ 人物の向き
async function hrUnzip(id) {
  const s = atob(document.getElementById('dat_' + id).textContent.trim()), n = s.length, u = new Uint8Array(n); for (let i = 0; i < n; i++) u[i] = s.charCodeAt(i);
  return new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
}
async function hrLoad() {
  const K = HR.K = KV.create($('gl'), {}); K.moonN = 1024; K.exp = 1;
  for (const id of HR.ids) { const js = KV.unpack(await hrUnzip(id)); await K.load(js, id); CEL.add(K, id, js); const g = HR.g[id] = CHARB.create(K, id, js); g.sy2 = 0; g.vis = id !== 'shikaku'; g.lt = { l: [1, 1, 1], out: 1, patch: 0, tex: null, vp: null, px: 0.0004 }; g.f.world = g.lt; const wn = K.byName[id === 'kurenai' ? 'scythe' : 'katana']; if (wn) { g.play('idle', { fade: 0 }); g.tick(0.6); g.pose(); K.use(g.f); g.wI = Array.from(wn.w); g.hI = g.head[1] - g.y; g.play('idle', { fade: 0 }); } }      // wI = ふつうに立っているときの、武器の場所（会話のカメラが、顔の前をよけるのに使う）
  const s0 = RD.hook.shadow, f0 = RD.hook.fx;
  RD.hook.shadow = vp => { if (s0) s0(vp); hrCast(vp); };
  RD.hook.actor = hrDraw;
  RD.hook.fx = ctx => { hrFx(ctx); gl.activeTexture(gl.TEXTURE0); gl.enable(gl.BLEND); gl.blendFuncSeparate(gl.ONE, gl.ONE_MINUS_SRC_ALPHA, gl.ZERO, gl.ONE); gl.depthMask(false); if (f0) f0(ctx); };
  HR.ready = true;
}
const hrOn = () => HR.ids.map(id => HR.g[id]).filter(g => g && g.vis && g.f.m);
// 影の絵に、二人の形を重ねる
function hrCast(vp) {
  const K = HR.K; if (!HR.ready) return; gl.useProgram(K.PD.p); gl.disable(gl.CULL_FACE); gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(1.5, 2);
  if (!(HR.dbg & 2)) for (const g of hrOn()) { K.use(g.f); gl.uniformMatrix4fv(K.PD.u.uVP, false, KV.M.mul(vp, g.f.m)); K.castPrims(); }
  gl.disable(gl.POLYGON_OFFSET_FILL); gl.bindVertexArray(null); gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, null); gl.activeTexture(gl.TEXTURE0);
}
const hrLum = c => c[0] * 0.2126 + c[1] * 0.7152 + c[2] * 0.0722;
// その場の光：立っている所の明るさ（立体の地図）と、日ざし・動く明かりから、人物にかける色を決める
function hrLight(g, ctx) {
  const E = ENVC, y = g.y + 1.0, v = gvAt(g.x, y, g.z), W = g.lt, ex = Math.max(RD.expo, 0.05), o = v[3], sky = v[0], amb = [0, 0, 0], sun = [0, 0, 0];
  for (let i = 0; i < 3; i++) { const h = E.gnd[i] + (E.skyAmb[i] - E.gnd[i]) * 0.55; amb[i] = h * 1.10 * sky * (1.15 - 0.15 * o) + E.indoor[i] * 0.83 * (1 - sky) * (0.46 + sky) + E.sunCol[i] * [1, 0.86, 0.70][i] * v[1] * 0.60 + E.lampAmb[i] * v[2] * 0.80; sun[i] = E.sunCol[i] * 0.84; }
  for (const p of RD.PL) { const d2 = (p.x - g.x) ** 2 + (p.y - y) ** 2 + (p.z - g.z) ** 2; if (d2 < p.r * p.r) { const a = 1 - d2 / (p.r * p.r); for (let i = 0; i < 3; i++) amb[i] += p.c[i] * ctx.ek * a * a * 0.5; } }
  const I = [0, 1, 2].map(i => (amb[i] * (1.35 - 0.35 * o) + sun[i] * o) * ex), L = Math.max(hrLum(I), 0.02), L2 = clamp(0.98 * Math.pow(L / 0.75, 0.38), 0.42, 1.15), k = HR.t0 ? 1 - Math.exp(-ctx.dt * 7) : 1;
  const l = I.map(c => (1 + (c / L - 1) * 0.42) * L2 / ex); for (let i = 0; i < 3; i++) W.l[i] += (l[i] - W.l[i]) * k;
  W.out += (o - W.out) * k; W.patch = (1 - o) * clamp(hrLum(sun) * ex * 0.30, 0, 0.8); W.tex = RD.q >= 1 && RD.t.nearS && RD.nvp ? RD.t.nearS : RD.t.shadow; W.vp = W.tex === RD.t.shadow ? RD.lvp : RD.nvp; W.px = W.tex === RD.t.shadow ? 0.00022 : 0.00035;
}
// ---- 二人を描く絵：ふちがなめらかになるよう、1 画素を 4 つに分けて描き、あとで校舎の絵へ重ねる ----
//    絵は、二人がうつる四角の大きさに合わせて 3 とおり（小・中・全体）。小さいほど軽い
const HL = { max: undefined, pool: [], cur: null };
// 仕上げ（ACES）の向きと、その逆。hdr = 仕上がりが、もとの色になる明るさ
const HR_TONE = 'vec3 hdr(vec3 c, float m){ vec3 y = min(c * c, vec3(m)), A = 2.51 - 2.43 * y, B = 0.03 - 0.59 * y; return (sqrt(B * B + 0.56 * y * A) - B) / (2.0 * A); }\nvec3 ldr(vec3 x){ return sqrt(clamp(x * (2.51 * x + 0.03) / (x * (2.43 * x + 0.59) + 0.14), 0.0, 1.0)); }\n';
// 校舎の絵（uBg = 重ねる前の写し）へ重ねる。ふちの画素は、光の量ではなく、目に見える明るさどうしで混ぜる（細い輪かく線が、明るい地面に負けて点々にならない）
const HR_OVER = HR_TONE + 'uniform sampler2D uBg; uniform float uEx; vec4 over(vec4 c, ivec2 p){ if (c.a > 0.996) return vec4(c.rgb, 0.0); vec4 b = texelFetch(uBg, p, 0); return vec4(hdr(mix(ldr(b.rgb * uEx), ldr(c.rgb / c.a * uEx), c.a), 0.985) / uEx, b.a * (1.0 - c.a)); }\n';
function hrLayer(rw, rh, w, h) {
  if (HL.max === undefined) HL.max = gl.getInternalformatParameter(gl.RENDERBUFFER, gl.RGBA16F, gl.SAMPLES)[0] || 0;      // 端末に聞くのは、はじめの 1 回だけ（毎コマ聞くと、そこで待たされる）
  const S = Math.min(HR.dbg & 8 ? 0 : RD.q >= 2 ? 4 : RD.q === 1 ? 2 : 0, HL.max), Z = [[0.34, 0.66], [0.56, 0.86], [1, 1]].map(k => [Math.ceil(w * k[0] / 8) * 8, Math.ceil(h * k[1] / 8) * 8]), i = Z.findIndex(z => z[0] >= rw && z[1] >= rh), k = i < 0 ? 2 : i, W = Math.min(Z[k][0], Math.max(w, 8)), H = Math.min(Z[k][1], Math.max(h, 8));
  let A = HL.pool[k]; if (A && A.w === W && A.h === H && A.s === S) return HL.cur = A;
  if (A) { if (A.ink) CEL.free(A); gl.deleteFramebuffer(A.ms); gl.deleteRenderbuffer(A.rc); gl.deleteRenderbuffer(A.rd); gl.deleteFramebuffer(A.b); gl.deleteTexture(A.t); gl.deleteTexture(A.d); gl.deleteFramebuffer(A.bf); gl.deleteTexture(A.bg); }
  A = HL.pool[k] = { w: W, h: H, s: S, ms: gl.createFramebuffer(), rc: gl.createRenderbuffer(), rd: gl.createRenderbuffer() }; gl.bindFramebuffer(gl.FRAMEBUFFER, A.ms);
  gl.bindRenderbuffer(gl.RENDERBUFFER, A.rc); gl.renderbufferStorageMultisample(gl.RENDERBUFFER, S, gl.RGBA16F, W, H); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.RENDERBUFFER, A.rc);
  gl.bindRenderbuffer(gl.RENDERBUFFER, A.rd); gl.renderbufferStorageMultisample(gl.RENDERBUFFER, S, gl.DEPTH_COMPONENT24, W, H); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, A.rd);
  const tx = f => { const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, t); gl.texStorage2D(gl.TEXTURE_2D, 1, f, W, H); for (const [q, v] of [[gl.TEXTURE_MIN_FILTER, gl.NEAREST], [gl.TEXTURE_MAG_FILTER, gl.NEAREST], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, q, v); return t; };
  A.t = tx(gl.RGBA16F); A.d = tx(gl.DEPTH_COMPONENT24); A.b = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, A.b); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, A.t, 0); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, A.d, 0);
  A.bg = tx(gl.RGBA16F); A.bf = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, A.bf); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, A.bg, 0); return HL.cur = A;      // bg = 人物の下の、校舎の絵の写し
}
function hrProgs(K) {
  const H = '#version 300 es\nprecision highp float; precision highp sampler2D; uniform ivec2 uO; ';
  HL.pz = K.prog(K.QV, H + 'uniform sampler2D uT; out vec4 o; void main(){ o = vec4(0.0); gl_FragDepth = texelFetch(uT, ivec2(gl_FragCoord.xy) + uO, 0).r; }');
  HL.pc = K.prog(K.QV, H + 'uniform sampler2D uT, uD; out vec4 o;\n' + HR_OVER + 'void main(){ ivec2 p = ivec2(gl_FragCoord.xy) - uO; vec4 c = texelFetch(uT, p, 0); if (c.a < 0.004) discard; o = over(c, p); gl_FragDepth = texelFetch(uD, p, 0).r; }');
}
// 二人がうつる、画面の四角（骨と武器の先の場所から出す。この中だけを描いて、軽くする）
const HR_TIP = { scythe: [[-0.24, -0.37, 0.65], [-0.24, -0.37, 0.12], [-0.24, 0.14, 0.65], [0.1, -0.37, 0.65], [0.1, 0.14, 0.65], [0, 0, -0.48]], katana: [[-0.11, -0.17, 0.64], [0, 0, 0.3]], katanaS: [[0.07, -0.23, -0.55], [-0.02, 0.08, 0.20]], saya: [[0.07, -0.24, -0.585]] };
function hrRect(L, vp, w, h) {
  let x0 = 9, y0 = 9, x1 = -9, y1 = -9;
  const put = (x, y, z, r) => { const q = vp[3] * x + vp[7] * y + vp[11] * z + vp[15]; if (q < 0.10) return false; const a = (vp[0] * x + vp[4] * y + vp[8] * z + vp[12]) / q, b = (vp[1] * x + vp[5] * y + vp[9] * z + vp[13]) / q, k = r / q; x0 = Math.min(x0, a - k); x1 = Math.max(x1, a + k); y0 = Math.min(y0, b - k * 1.6); y1 = Math.max(y1, b + k * 1.6); return true; };
  for (const g of L) {
    const m = g.f.m; for (const n of g.f.nodes) { const e = n.w, T = HR_TIP[n.name], lx = e[12], ly = e[13], lz = e[14]; if (!put(m[0] * lx + m[4] * ly + m[8] * lz + m[12], m[1] * lx + m[5] * ly + m[9] * lz + m[13], m[2] * lx + m[6] * ly + m[10] * lz + m[14], 0.36)) return [0, 0, w, h];
      if (T) for (const t of T) { const a = e[0] * t[0] + e[4] * t[1] + e[8] * t[2] + lx, b = e[1] * t[0] + e[5] * t[1] + e[9] * t[2] + ly, c = e[2] * t[0] + e[6] * t[1] + e[10] * t[2] + lz; if (!put(m[0] * a + m[4] * b + m[8] * c + m[12], m[1] * a + m[5] * b + m[9] * c + m[13], m[2] * a + m[6] * b + m[10] * c + m[14], 0.12)) return [0, 0, w, h]; } }
  }
  const X0 = Math.max(0, Math.floor((x0 * 0.5 + 0.5) * w) - 3), Y0 = Math.max(0, Math.floor((y0 * 0.5 + 0.5) * h) - 3), X1 = Math.min(w, Math.ceil((x1 * 0.5 + 0.5) * w) + 3), Y1 = Math.min(h, Math.ceil((y1 * 0.5 + 0.5) * h) + 3); return X1 - X0 < 2 || Y1 - Y0 < 2 ? null : [X0, Y0, X1 - X0, Y1 - Y0];
}
// 一人ずつの四角（g.box）。画面の外の人は、描かない。もどってきたコマで、自分に落ちる影を作り直す（g.cut）
const hrBoxes = (L, vp, w, h) => L.filter(g => { g.box = hrRect([g], vp, w, h); if (!g.box) g.cut = 1; return g.box; });
const hrUni = L => L.reduce((a, g) => { const b = g.box; if (!a) return b; const x = Math.min(a[0], b[0]), y = Math.min(a[1], b[1]); return [x, y, Math.max(a[0] + a[2], b[0] + b[2]) - x, Math.max(a[1] + a[3], b[1] + b[3]) - y]; }, null);
// 下地（校舎の奥ゆき）を作る所：人のいる四角だけ（二人のあいだの、だれもいない所は作らない）。R = 全体の四角・k = 絵の細かさ（倍）・e = 広げる画素
function hrTiles(L, R, A, k, e, fn) {
  const S = L.map(g => g.box), one = S.reduce((s, b) => s + b[2] * b[3], 0) > R[2] * R[3] * 0.92; gl.enable(gl.SCISSOR_TEST);
  for (const b of one ? [R] : S) { const x = Math.max(0, b[0] - R[0] - e), y = Math.max(0, b[1] - R[1] - e); gl.scissor(x * k, y * k, Math.max(0, Math.min(A.w, b[0] - R[0] + b[2] + e) - x) * k, Math.max(0, Math.min(A.h, b[1] - R[1] + b[3] + e) - y) * k); fn(); }
}
function hrDraw(ctx) {
  RD.heroOn = false; if (!HR.ready) return; const K = HR.K, E = ENVC, b = ctx.b, w = ctx.w, h = ctx.h, nr = KV.nrm, L = hrBoxes(hrOn().filter(g => { const dx = g.x - ctx.eye[0], dy = g.y + 0.8 - ctx.eye[1], dz = g.z - ctx.eye[2]; return dx * b.f[0] + dy * b.f[1] + dz * b.f[2] > -2 && Math.hypot(dx, dy, dz) < 70; }), ctx.vp, w, h), R = HL.r = hrUni(L); for (const g of hrOn()) hrLight(g, ctx); if (!R) return;
  const cam = HR.cam = { eye: ctx.eye, vp: ctx.vp, fw: b.f }, key = nr([-b.r[0] * 0.55 - b.f[0] * 0.55, 0.85, -b.r[2] * 0.55 - b.f[2] * 0.55]);
  K.exp = ctx.ek; K.sat = 1 / Math.max(E.sat, 0.5); K.back = nr([b.f[0] * 0.8 + b.r[0] * 0.35, 0.55, b.f[2] * 0.8 + b.r[2] * 0.35]); K.back2 = nr([b.f[0] * 0.8 - b.r[0] * 0.5, 0.2, b.f[2] * 0.8 - b.r[2] * 0.5]);
  const s = E.sunCol, m = Math.max(s[0], s[1], s[2], 0.01); K.rim = [0.55 + 0.45 * s[0] / m, 0.50 + 0.42 * s[1] / m, 0.55 + 0.45 * s[2] / m];
  if (!HL.pz) hrProgs(K); const A = hrLayer(R[2], R[3], w, h); HR.n = (HR.n || 0) + 1;
  // 人物ごとの影（自分の髪や腕が、自分に落とす影）
  L.forEach((g, i) => { const o = g.lt.out, su = nr([E.sun[0], clamp(E.sun[1], 0.32, 0.80), E.sun[2]]); g.key = nr([key[0] * (1 - o * 0.8) + su[0] * o, key[1] * (1 - o * 0.8) + su[1] * o, key[2] * (1 - o * 0.8) + su[2] * o]); K.shown = [g.f]; K.target = A.ms; if (HR.dbg & 1) return; const jump = !g.f.sh || g.cut; if (L.length < 2 || jump || (HR.n + i) % 2 === 0) { g.cut = 0; g.f.sh = K.moonPass(i, g.key, [g.hip[0], g.y + 0.78 * (g.hip[1] - g.y > 0.3 ? 1 : 0.4), g.hip[2]], 1.15, 6); g.f.sh.loc = KV.M.mul(g.f.sh.vp, g.f.m); } });
  // 校舎の奥行きを写してから、二人を描く（絵の左下のすみが、画面の R[0], R[1]）
  gl.disable(gl.SCISSOR_TEST); gl.colorMask(true, true, true, true); gl.clearColor(0, 0, 0, 0); gl.bindFramebuffer(gl.FRAMEBUFFER, A.ms); gl.viewport(0, 0, A.w, A.h); gl.disable(gl.BLEND); gl.disable(gl.CULL_FACE); gl.clear(gl.COLOR_BUFFER_BIT); gl.enable(gl.DEPTH_TEST); gl.depthMask(true); gl.depthFunc(gl.ALWAYS); gl.colorMask(false, false, false, false);
  gl.useProgram(HL.pz.p); gl.uniform2i(HL.pz.u.uO, R[0], R[1]); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, RD.t.depth); gl.uniform1i(HL.pz.u.uT, 0); gl.bindVertexArray(K.quad); hrTiles(L, R, A, 1, 2, () => gl.drawArrays(gl.TRIANGLES, 0, 3)); gl.disable(gl.SCISSOR_TEST); gl.colorMask(true, true, true, true); gl.depthFunc(gl.LEQUAL);
  gl.viewport(-R[0], -R[1], w, h); for (const g of L) { K.light = g.key; K.use(g.f); K.one(K.view(cam, g.f), { lines: !(HR.dbg & 4) }, g.f); }
  gl.bindFramebuffer(gl.READ_FRAMEBUFFER, A.ms); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, A.b); gl.blitFramebuffer(0, 0, A.w, A.h, 0, 0, A.w, A.h, gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT, gl.NEAREST); gl.invalidateFramebuffer(gl.READ_FRAMEBUFFER, [gl.COLOR_ATTACHMENT0, gl.DEPTH_ATTACHMENT]);
  CEL.pass(L, cam, A, R, w, h);      // 線画とふちの光（セルルック）
  gl.bindFramebuffer(gl.READ_FRAMEBUFFER, RD.f.scene); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, A.bf); gl.blitFramebuffer(R[0], R[1], R[0] + R[2], R[1] + R[3], 0, 0, R[2], R[3], gl.COLOR_BUFFER_BIT, gl.NEAREST);
  // 校舎の絵へ重ねる（奥行きも書くので、このあとの草・ガラス・光は、正しく前後する）
  gl.bindFramebuffer(gl.FRAMEBUFFER, RD.f.scene); gl.viewport(0, 0, w, h); gl.enable(gl.SCISSOR_TEST); gl.scissor(R[0], R[1], R[2], R[3]); gl.disable(gl.BLEND); gl.depthMask(true); gl.depthFunc(gl.ALWAYS); gl.disable(gl.CULL_FACE);
  gl.useProgram(HL.pc.p); gl.uniform2i(HL.pc.u.uO, R[0], R[1]); gl.uniform1f(HL.pc.u.uEx, Math.max(RD.expo, 0.05)); gl.activeTexture(gl.TEXTURE14); gl.bindTexture(gl.TEXTURE_2D, A.bg); gl.uniform1i(HL.pc.u.uBg, 14); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, A.d); gl.uniform1i(HL.pc.u.uD, 1); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, A.t); gl.uniform1i(HL.pc.u.uT, 0); gl.bindVertexArray(K.quad); gl.drawArrays(gl.TRIANGLES, 0, 3);
  RD.t.hero = A.t; RD.heroAA = A.s >= 4; RD.heroR = [w / A.w, h / A.h, R[0] / A.w, R[1] / A.h];
  gl.disable(gl.SCISSOR_TEST); gl.depthFunc(gl.LEQUAL); RD.heroOn = true; HR.t0 = 1; hrBack();
}
// 校舎の側が使うテクスチャの口を、もとに戻す
function hrBack() {
  const b = (u, t) => { gl.activeTexture(gl.TEXTURE0 + u); gl.bindTexture(gl.TEXTURE_2D, t); }; b(1, RD.t.noise); b(2, RD.t.shadow); b(4, null); b(7, RD.t.near || RD.t.shadow); b(0, null);
  gl.disable(gl.BLEND); gl.enable(gl.CULL_FACE); gl.cullFace(gl.BACK); gl.frontFace(gl.CCW); gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.depthMask(true); gl.bindVertexArray(null);
}
function hrFx(ctx) { if (!HR.ready || !HR.cam) return; for (const g of hrOn()) { g.build(HR.cam); g.light(HR.cam, { ek: ctx.ek }); } gl.disable(gl.CULL_FACE); gl.enable(gl.DEPTH_TEST); }
// 1 コマ：動きを進めて、姿を作る
const hrAll = () => HR.ids.map(id => HR.g[id]).filter(g => g && g.vis);
function hrTick(dt) { if (!HR.ready) return; for (const g of hrAll()) { g.tick(dt); g.look(dt); } }
function hrPose() { if (!HR.ready) return; for (const g of hrAll()) { const y = g.yaw; g.yaw = hrYaw(y); g.pose(); g.yaw = y; } }

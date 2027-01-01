// 第6章 第3話「城山」：世界を描く人。街（so_city.js）・道（si_slope.js）・遠い陸と桜島（so_yama.js）・空と海（so_sora.js）をまとめ、道ばたの物・バイク・動く物を、同じ光で描く
//   V.jobs を順に動かすと、絵と形ができる。1 こま = V.shadow → （K.begin）→ V.draw(cam, s, t) → V.sky.draw → 人物
//   置いてある物 = UP.LAND [{ f(M), far 見える遠さ }]。動く物の形 = UP.PARTS [{ n 名前, f(M) }]。その 1 こまに出す物は、V.each = function (put) { put(名前, 行列, { gw 光, al うすさ, nk 灰色の弱さ, r 半径 }) } で渡す
//   近くの影は、物・バイク・二人をまとめて、二人のまわり RM m の 1 枚の絵（K.moons[0]）に写す
(function (G) {
  'use strict';
  var UP = G.UP, S = UP.SO, C0 = UP.CO, cl = UP.cl;
  var HD = '#version 300 es\nprecision highp float; precision highp int; precision highp sampler2D; precision highp sampler2DArray; precision highp sampler2DShadow;\n';
  UP.LAND = UP.LAND || []; UP.PARTS = UP.PARTS || []; Object.assign(UP.RELIEF, UP.RELIEF_MORE || {});
  var VS = HD + 'in vec3 aPos; in vec4 aNor; in vec2 aUV; in vec4 aCol; uniform mat4 uVP, uM; out vec3 vP, vN; out vec2 vUV; flat out float vL; out vec4 vC;\n' +
    'void main(){ vec4 p = uM * vec4(aPos, 1.0); vP = p.xyz; vN = mat3(uM) * aNor.xyz; vUV = aUV; vL = floor(aNor.w * 127.0 + 0.5); vC = vec4(aCol.rgb * 2.0, aCol.a * 2.5); gl_Position = uVP * p; }';
  //   rl = 質感の絵（up_relief.js）を使う
  function FS(rl, lights) {
    return HD + ['in vec3 vP, vN; in vec2 vUV; flat in float vL; in vec4 vC; out vec4 o; uniform sampler2DArray uA; uniform sampler2DShadow uSh; uniform mat4 uLS; uniform vec3 uRim, uGw, uSv, uSk; uniform float uAl, uAc, uShOn, uShN;' + (rl ? ' uniform sampler2DArray uD;' : ''), G.KV.BY, lights,
      'float shade(vec3 p, vec3 n, float nl){ if (uShOn < 0.5) return 1.0; vec3 c = (uLS * vec4(p + (n * 35.0 + uL * 20.0) / uShN, 1.0)).xyz * 0.5 + 0.5; vec2 e = abs(c.xy - 0.5) * 2.0; float k = 1.0 - smoothstep(0.86, 0.98, max(e.x, e.y)); if (k <= 0.0 || c.z > 1.0) return 1.0; float s = 0.0, b = (0.92 + 1.64 * (1.0 - nl)) / uShN, t = 1.3 / uShN; s += texture(uSh, vec3(c.xy + vec2(-0.75, -0.25) * t, c.z - b)); s += texture(uSh, vec3(c.xy + vec2(0.25, -0.75) * t, c.z - b)); s += texture(uSh, vec3(c.xy + vec2(0.75, 0.25) * t, c.z - b)); s += texture(uSh, vec3(c.xy + vec2(-0.25, 0.75) * t, c.z - b)); return mix(1.0, s * 0.25, k); }',
      'void main(){ ' + (rl ? 'vec3 p1 = dFdx(vP), p2 = dFdy(vP); vec2 u1 = dFdx(vUV), u2 = dFdy(vUV); vec4 dt = texture(uD, vec3(vUV, vL)); ' : '') + 'vec4 tx = texture(uA, vec3(vUV, vL)); float ca = clamp((tx.a - 0.45) / max(fwidth(tx.a), 0.02) + 0.5, 0.0, 1.0); if (uAl < 0.995 && uAl < by4(gl_FragCoord.xy)) discard; if (ca < (uAc > 0.5 ? 0.04 : 0.5)) discard;',
      '  vec3 V = uCam - vP; float D = length(V); V /= D; vec3 N = normalize(vN); if (!gl_FrontFacing) N = -N; vec3 N0 = N; float ao = 1.0, gs = 0.0, met = 0.0;' + (rl ? ' { vec2 b2 = (dt.xy * 2.0 - 1.00392) * (1.0 - smoothstep(45.0, 90.0, D)); vec3 a1 = cross(N, p1), a2 = cross(p2, N), T = a2 * u1.x + a1 * u2.x, B = a2 * u1.y + a1 * u2.y; N = normalize(N + (T * b2.x + B * b2.y) * inversesqrt(max(max(dot(T, T), dot(B, B)), 1e-20))); ao = dt.a; met = step(0.5, dt.b); gs = fract(dt.b * 2.0); }' : ''),
      '  float nl = dot(N, uL), li = smoothstep(-0.10, 0.34, nl); if (li > 0.0) li *= min(sun(vP, N0), shade(vP, N0, max(dot(N0, uL), 0.0))); ao *= vale(vP, N0);',
      '  vec3 b = tx.rgb * vC.rgb, am = mix(uGc, uSc, N.y * 0.5 + 0.5) * ao, c = b * mix(am, uLc, li) + b * 4.0 * li * (1.0 - li) * vec3(0.05, 0.0, 0.03); float f = 1.0 - max(dot(N, V), 0.0); c += uRim * f * f * f * (0.10 + 0.20 * li) * (0.35 + b);',
      rl ? '  if (gs > 0.01) { float fr = f * f * f * f, sp = pow(max(dot(N, normalize(uSv + V)), 0.0), exp2(4.0 + 5.5 * gs)); sp = mix(sp, smoothstep(0.28, 0.72, sp), 0.65 * gs); vec3 rf = reflect(-V, N), en = mix(mix(uGc, uHz, smoothstep(-0.30, 0.06, rf.y)), uZe, smoothstep(0.04, 0.80, rf.y)), tn = mix(vec3(1.0), b * 1.10 + 0.06, met); c *= 1.0 - met * 0.42 * gs; c += tn * en * ao * gs * mix(0.03 + 0.62 * fr, 0.52 + 0.30 * fr, met); c += tn * uSk * sp * (0.25 + 0.75 * li) * gs * (0.14 + 0.92 * gs); }' : '',
      '  float e = vC.a; if (e > 0.0) c = mix(c, b * (0.92 + e * 0.17), clamp(e * 0.57, 0.0, 0.96)); c += b * uGw; c = mix(c, uHz, hazy(D) * (e > 0.5 ? 0.7 : 1.0)); o = vec4(max(nagi(c, vP), 0.0), uAl * ca); }'].join('\n');
  }
  var ID = new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]);
  // 行列：場所 (x, y, z)・向き・前後のかたむき（上向きが ＋）・左右のかたむき・大きさ
  S.mat = function (m, x, y, z, yaw, pit, lean, k) { var cy = Math.cos(yaw || 0), sy = Math.sin(yaw || 0), cp = Math.cos(-(pit || 0)), sp = Math.sin(-(pit || 0)), cz = Math.cos(lean || 0), sz = Math.sin(lean || 0); k = k || 1; m[0] = (cy * cz + sy * sp * sz) * k; m[1] = cp * sz * k; m[2] = (-sy * cz + cy * sp * sz) * k; m[3] = 0; m[4] = (-cy * sz + sy * sp * cz) * k; m[5] = cp * cz * k; m[6] = (sy * sz + cy * sp * cz) * k; m[7] = 0; m[8] = sy * cp * k; m[9] = -sp * k; m[10] = cy * cp * k; m[11] = 0; m[12] = x; m[13] = y; m[14] = z; m[15] = 1; return m; };
  S.mul = function (a, b, o) { for (var i = 0; i < 4; i++) { var x = b[i * 4], y = b[i * 4 + 1], z = b[i * 4 + 2], w = b[i * 4 + 3]; o[i * 4] = a[0] * x + a[4] * y + a[8] * z + a[12] * w; o[i * 4 + 1] = a[1] * x + a[5] * y + a[9] * z + a[13] * w; o[i * 4 + 2] = a[2] * x + a[6] * y + a[10] * z + a[14] * w; o[i * 4 + 3] = a[3] * x + a[7] * y + a[11] * z + a[15] * w; } return o; };
  S.pt = function (m, p, o) { o = o || []; o[0] = m[0] * p[0] + m[4] * p[1] + m[8] * p[2] + m[12]; o[1] = m[1] * p[0] + m[5] * p[1] + m[9] * p[2] + m[13]; o[2] = m[2] * p[0] + m[6] * p[1] + m[10] * p[2] + m[14]; return o; };

  // 細かい道：軽い絵のときは、走る道から 300 m までの ますだけ（遠くは、上から見た絵で足りる）
  var RT = UP.roadTiles; UP.roadTiles = function (r) { var L = RT(r); return UP.LOW ? L.filter(function (q) { for (var s = 1400; s < UP.CO.N; s += 20) { var p = UP.CO.pos(s, 0); if (Math.hypot(p[0] - q.x, p[2] - q.z) < 300) return true; } return false; }) : L; };
  UP.newView = function (K, o) {
    o = o || {}; var gl = K.gl, LO = !!o.low, V = { jobs: [], calls: 0, drawn: 0, lands: [], R: {}, each: null, dyn: [] }, A = V.atlas = UP.newAtlas(gl, o.atlas || 512), RL = LO ? null : UP.newRelief(K, A), DP = V.depth = LO ? null : UP.newDepth(K), P, U, I = K.PD.u, RM = V.RM = 15, LQ, C, F, RD; UP.lowArt = LO; V.zed = DP || UP.newDepth(K);
    var SKY = V.sky = UP.newSky(K, { low: LO, far: function () { return V.far; } }); C = V.city = UP.newCity(K, { low: LO, nz: function () { return SKY.T.nz; }, at: UP.CITY_AT || [0, 100] }); F = V.far = UP.newFar(K, C); RD = V.road = UP.newRoad(K, C);
    function run(q) { q.jobs.forEach(function (j) { V.jobs.push(j); }); }
    // ---- 13 個の数 → 28 バイト ----
    function pack(a) { var n = a.length / 13, B = new ArrayBuffer(n * 28), f = new Float32Array(B), b = new Int8Array(B), u = new Uint8Array(B), i, p, q; for (i = 0; i < n; i++) { p = i * 13; q = i * 7; f[q] = a[p]; f[q + 1] = a[p + 1]; f[q + 2] = a[p + 2]; f[q + 4] = a[p + 6]; f[q + 5] = a[p + 7]; q = i * 28; b[q + 12] = Math.round(a[p + 3] * 127); b[q + 13] = Math.round(a[p + 4] * 127); b[q + 14] = Math.round(a[p + 5] * 127); b[q + 15] = a[p + 8]; u[q + 24] = cl(a[p + 9] * 127.5, 0, 255); u[q + 25] = cl(a[p + 10] * 127.5, 0, 255); u[q + 26] = cl(a[p + 11] * 127.5, 0, 255); u[q + 27] = cl(a[p + 12] * 102, 0, 255); } return B; }
    V.pack = pack;
    function vao(d, use) { var v = gl.createVertexArray(), b = gl.createBuffer(); gl.bindVertexArray(v); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, d, use || gl.STATIC_DRAW); [[0, 3, gl.FLOAT, false, 0], [1, 4, gl.BYTE, true, 12], [2, 2, gl.FLOAT, false, 16], [3, 4, gl.UNSIGNED_BYTE, true, 24]].forEach(function (a) { gl.enableVertexAttribArray(a[0]); gl.vertexAttribPointer(a[0], a[1], a[2], a[3], 28, a[4]); }); gl.bindVertexArray(null); return { v: v, b: b, n: 0 }; }
    function solid(f) { var M = UP.mesh(), q, i, c = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9]; f(M); q = vao(pack(M.a)); q.n = M.count(); for (i = 0; i < M.a.length; i += 13) for (var j = 0; j < 3; j++) { c[j] = Math.min(c[j], M.a[i + j]); c[3 + j] = Math.max(c[3 + j], M.a[i + j]); } q.s = [(c[0] + c[3]) / 2, (c[1] + c[4]) / 2, (c[2] + c[5]) / 2, Math.hypot(c[3] - c[0], c[4] - c[1], c[5] - c[2]) / 2]; return q; }
    // ---------- 作る順：絵の束 → 空 → 街 → 遠い陸 → 道と、道ばたの物 → 影の絵 ----------
    run(A); run(SKY); if (RL) run(RL); run(V.zed); V.jobs.push(function () { P = V.prog = K.prog(VS, FS(!!RL, C.lights)); U = P.u; }); run(C); run(F); run(RD);
    V.jobs.push(function () { // 動く物の形は、1 つの列にまとめる
      LQ = solid(function (M) { UP.PARTS.forEach(function (p) { var s = M.count(); M.at(0, 0, 0, 0); p.f(M); V.R[p.n] = [s, M.count() - s]; }); }); });
    UP.LAND.forEach(function (p) { V.jobs.push(function () { var q = solid(p.f); q.far = p.far || 700; q.spot = p.spot; q.no = p.no; q.run = p.run || 0; if (q.n) V.lands.push(q); }); });
    var SW; V.jobs.push(function () { SW = K.prog(HD + 'in vec3 aPos; uniform vec3 uL; uniform vec4 uSr; void main(){ vec3 p = aPos; gl_Position = vec4((p.xz - uL.xz / uL.y * p.y - uSr.xy) * uSr.z, (1.0 - (p.y + 20.0) / 420.0) * 2.0 - 1.0, 1.0); }', HD + 'void main(){}'); });
    C.casters.push(function (L, r, nm) { gl.useProgram(SW.p); gl.uniform3fv(SW.u.uL, L); gl.uniform4fv(SW.u.uSr, r); V.lands.forEach(function (q) { if (q.no || (nm ? q.spot !== nm : q.spot === 'deck')) return; gl.bindVertexArray(q.v); gl.drawArrays(gl.TRIANGLES, 0, q.n); }); });
    C.spot('deck', S.DECK.x, S.TOP, S.DECK.z, 48); V.jobs.push(function () { C.bake(UP.skyAt().L); }); var MT = V.mt = UP.newMatome(K, V); run(MT);

    // 毎こま形の変わる物：q.data(28 バイトずつの頂点, 点の数) で中身を入れかえる
    V.addDyn = function (max) { var q = Object.assign(vao(max * 28, gl.DYNAMIC_DRAW), { al: 1, gw: [0, 0, 0], s: [0, -999, 0, 2] }); q.data = function (B, n) { gl.bindBuffer(gl.ARRAY_BUFFER, q.b); gl.bufferSubData(gl.ARRAY_BUFFER, 0, new Uint8Array(B, 0, n * 28)); q.n = n; }; V.dyn.push(q); return q; };
    var W = []; function planes(m) { var i, q = [[0, 1], [0, -1], [1, 1], [1, -1]]; for (i = 0; i < 4; i++) { var a = q[i][0], s = q[i][1], x = m[3] + m[a] * s, y = m[7] + m[4 + a] * s, z = m[11] + m[8 + a] * s, w = m[15] + m[12 + a] * s, l = Math.hypot(x, y, z); W[i] = [x / l, y / l, z / l, w / l]; } }
    function seen(x, y, z, r) { for (var i = 0; i < 4; i++) if (W[i][0] * x + W[i][1] * y + W[i][2] * z + W[i][3] < -r) return false; return true; }

    // ---------- 近くの影：c = まん中 ----------
    K.moonN = LO ? 1024 : 2048; var SH = null, NO = gl.createTexture(), BOX = []; gl.bindTexture(gl.TEXTURE_2D, NO); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, 1, 1); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE);
    // その 1 こまに出す物を、先に集めておく（影と色とで、同じ物を描く）
    function gather() { BOX.length = 0; if (V.each) V.each(function (n, m, q) { var r = V.R[n]; if (r && r[1]) BOX.push([r, m, q || 0]); }); }
    V.shadow = function (s, c) {
      gather(); return SH = K.moonPass(0, C.L || s.L, [c[0], c[1] + 1, c[2]], RM, 60, function (vp) {
        gl.uniformMatrix4fv(I.uVP, false, vp); gl.uniform1i(I.uSkin, 0); gl.vertexAttribI4ui(4, 0, 0, 0, 0); gl.vertexAttrib4f(5, 1, 0, 0, 0); gl.uniformMatrix4fv(I.uM, false, ID);
        V.lands.forEach(function (q) { if (q.no || q.run && q.run !== C0.run || Math.hypot(q.s[0] - c[0], q.s[2] - c[2]) > q.s[3] + RM || Math.abs(c[1] - q.s[1]) > 40 + q.s[3]) return; gl.bindVertexArray(q.v); gl.drawArrays(gl.TRIANGLES, 0, q.n); });
        gl.bindVertexArray(LQ.v); BOX.forEach(function (b) { var m = b[1]; if (b[2].ns || (b[2].al !== undefined && b[2].al < 0.5) || Math.hypot(m[12] - c[0], m[14] - c[2]) > RM + 5) return; gl.uniformMatrix4fv(I.uM, false, m); gl.drawArrays(gl.TRIANGLES, b[0][0], b[0][1]); }); gl.uniformMatrix4fv(I.uM, false, ID);
        V.dyn.forEach(function (q) { if (!q.n || q.al < 0.5 || Math.hypot(q.s[0] - c[0], q.s[2] - c[2]) > RM + 3) return; gl.bindVertexArray(q.v); gl.drawArrays(gl.TRIANGLES, 0, q.n); }); RD.cast(I, c, RM); gl.bindVertexArray(null); }, false);
    };
    V.cast = function () { C.kt.t[3] = 0; };

    // ---------- 描く ----------
    V.draw = function (cam, s, t) {
      planes(cam.vp); C.look(cam); MT.look(cam); V.calls = V.drawn = 0; var q = SH, ac = K.target && K.fx.n > 1, e = cam.eye; C.kt.t[3] = 0; C.set(P, cam, s, t); gl.uniform3fv(U.uSv, s.sun || s.L); gl.uniform3fv(U.uSk, s.gl || s.lit);
      gl.uniform3fv(U.uRim, s.rim); gl.uniform3f(U.uGw, 0, 0, 0); gl.uniform1f(U.uAl, 1); gl.uniform1f(U.uAc, ac ? 1 : 0); gl.uniform1f(U.uShOn, q ? 1 : 0); gl.uniform1f(U.uShN, K.moonN); if (q) gl.uniformMatrix4fv(U.uLS, false, q.vp); gl.uniform1i(U.uSh, 6); if (RL) gl.uniform1i(U.uD, 5); gl.uniform1i(U.uA, 0); gl.uniformMatrix4fv(U.uM, false, ID);
      function base() { C.bind(); gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.depthMask(true); gl.disable(gl.BLEND); gl.enable(gl.CULL_FACE); gl.cullFace(gl.BACK); gl.frontFace(gl.CCW); gl.activeTexture(gl.TEXTURE6); gl.bindTexture(gl.TEXTURE_2D, q ? q.t : NO); gl.activeTexture(gl.TEXTURE0); }
      function wear() { base(); gl.useProgram(P.p); gl[ac ? 'enable' : 'disable'](gl.SAMPLE_ALPHA_TO_COVERAGE); if (RL) { gl.activeTexture(gl.TEXTURE5); gl.bindTexture(gl.TEXTURE_2D_ARRAY, RL.tex); } gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D_ARRAY, A.tex); }
      function put(b) { var m = b[1], q = b[2], k = q.r || 3; if (!seen(m[12], m[13], m[14], k)) return; gl.uniformMatrix4fv(U.uM, false, m); if (q.gw) gl.uniform3fv(U.uGw, q.gw); if (q.nk !== undefined) gl.uniform1f(U.uNk, UP.GREY.k * q.nk); if (q.al !== undefined) gl.uniform1f(U.uAl, q.al); gl.drawArrays(gl.TRIANGLES, b[0][0], b[0][1]); V.calls++; V.drawn += b[0][1] / 3; if (q.gw) gl.uniform3f(U.uGw, 0, 0, 0); if (q.nk !== undefined) gl.uniform1f(U.uNk, UP.GREY.k); if (q.al !== undefined) gl.uniform1f(U.uAl, 1); }
      // 手前の物から：バイク → 道ばたの物 → 道 → 街 → 遠い陸
      wear(); gl.bindVertexArray(LQ.v); BOX.forEach(function (b) { b[3] = Math.hypot(b[1][12] - e[0], b[1][13] - e[1], b[1][14] - e[2]); }); BOX.sort(function (a, b) { return a[3] - b[3]; }); BOX.forEach(put); gl.uniformMatrix4fv(U.uM, false, ID); V.dyn.forEach(function (q) { if (!q.n || q.al <= 0.02 || !seen(q.s[0], q.s[1], q.s[2], q.s[3])) return; gl.bindVertexArray(q.v); gl.uniform1f(U.uAl, q.al); gl.uniform3fv(U.uGw, q.gw); gl.drawArrays(gl.TRIANGLES, 0, q.n); gl.uniform1f(U.uAl, 1); gl.uniform3f(U.uGw, 0, 0, 0); V.calls++; V.drawn += q.n / 3; });
      var L = [], ct = C.cut || 1; V.lands.forEach(function (q) { q.d = Math.hypot(q.s[0] - e[0], q.s[1] - e[1], q.s[2] - e[2]) - q.s[3]; if (!q.hid && (!q.run || q.run === C0.run) && q.d < q.far * (0.45 + 0.55 * ct) && seen(q.s[0], q.s[1], q.s[2], q.s[3])) L.push(q); }); L.sort(function (a, b) { return a.d - b.d; }); L.forEach(function (q) { gl.bindVertexArray(q.v); gl.drawArrays(gl.TRIANGLES, 0, q.n); V.calls++; V.drawn += q.n / 3; }); gl.disable(gl.SAMPLE_ALPHA_TO_COVERAGE);
      base(); RD.draw(cam, s, t, q, K.moonN); V.calls += RD.calls; base(); C.draw(cam, s, t); F.draw(cam, s, t); V.calls += C.calls + (F.calls || 0); V.drawn += C.drawn + (F.drawn || 0); base(); RD.t = t; RD.draw(cam, s, t, q, K.moonN, true); RD.over(cam, s, t, q, K.moonN); V.calls += RD.calls; if (V.after) { wear(); gl.disable(gl.SAMPLE_ALPHA_TO_COVERAGE); V.after(P, U); }
      gl.bindVertexArray(null); gl.disable(gl.CULL_FACE); gl.disable(gl.SAMPLE_ALPHA_TO_COVERAGE); gl.disable(gl.BLEND); gl.depthMask(true); gl.activeTexture(gl.TEXTURE0);
    };
    // 細かい物を描く広さ（k = 1 がもとの広さ）。重いときに せばめる
    V.reach = function (k) { C.cut = k; };
    // 日ざしの強さ 0〜1：点 (x, y, z) から日の向きへ、建物と山にさえぎられるまで たどる
    V.sunny = function (x, y, z) { var L = C.L, d, h, a, b, g; for (d = 3; d < 150; d += d < 40 ? 4 : 9) { h = y + L[1] * d; a = x + L[0] * d; b = z + L[2] * d; if (h > 130) break; if (h < 75 && S.house(a, b, 0.3) > h) return 0; g = S.hy(a, b); if (g > 9 && g + S.leaf(a, b) * (UP.clear(a, b) ? 0 : 0.8) > h) return 0; } return 1; };
    return V;
  };
})(typeof window !== 'undefined' ? window : globalThis);

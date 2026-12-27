// 第6章 第2話「空」：世界を描く人。街（so_city.js）・遠い陸と桜島（so_yama.js）・空と海（so_sora.js）をまとめ、この話のための物（展望所・糸まき・凧・布・糸守）を、同じ光で描く
//   V.jobs を順に動かすと、絵と形ができる。1 こま = V.shadow → （K.begin）→ V.draw(cam, s, t) → V.sky.draw → 人物
//   この話の物は、up_mesh.js の形（1 点 28 バイト）と、up_atlas.js の絵の束で描く。影は、街の影の絵（A・B・F）と、二人のまわりだけの細かい影（K.moons[0]）
(function (G) {
  'use strict';
  var UP = G.UP, S = UP.SO, PI = Math.PI, cl = UP.cl;
  var HD = '#version 300 es\nprecision highp float; precision highp int; precision highp sampler2D; precision highp sampler2DArray; precision highp sampler2DShadow;\n';
  // 布の波：uWv = 風の強さ（0 = ただの形、0 に近いと 垂れる、1 をこえると大きくなびく）。x が、さおからの長さ
  var VS = HD + 'in vec3 aPos; in vec4 aNor; in vec2 aUV; in vec4 aCol; uniform mat4 uVP, uM; uniform float uWv, uTm; out vec3 vP, vN; out vec2 vUV; flat out float vL; out vec4 vC;\n' +
    'void main(){ vec3 a = aPos, n = aNor.xyz; if (uWv > 0.0) { float u = clamp((a.x - 0.035) / 1.15, 0.0, 1.0), s = u * 6.0 - uTm * 5.4; a.z += (sin(s) * 0.12 + sin(s * 1.7 + 1.0) * 0.04) * u * uWv; a.y += (sin(s * 0.8) * 0.05 - 0.10 * u) * u * uWv; n = normalize(vec3(-cos(s) * 0.55 * uWv, 0.12, sign(n.z))); float dr = 1.0 - uWv; if (dr > 0.001) { float h = clamp((a.y - 1.92) / 0.76, 0.0, 1.0), k = u * 19.0 + h * 1.4; a.x = 0.035 + (a.x - 0.035) * (1.0 - 0.74 * dr); a.y -= u * (0.62 + 0.26 * h) * dr; a.z += (sin(k) * 0.060 + sin(k * 0.47 + 1.0) * 0.05) * u * dr; n = normalize(mix(n, vec3(-cos(k) * 0.95, 0.10, sign(n.z)), dr)); } } vec4 p = uM * vec4(a, 1.0); vP = p.xyz; vN = mat3(uM) * n; vUV = aUV; vL = floor(aNor.w * 127.0 + 0.5); vC = vec4(aCol.rgb * 2.0, aCol.a * 2.5); gl_Position = uVP * p; }';
  //   rl = 質感の絵（up_relief.js）を使う。布や葉のふちは、アルファをそのまま出して、MSAA の点の数でなめらかにする（uAc）
  function FS(rl, lights) {
    return HD + ['in vec3 vP, vN; in vec2 vUV; flat in float vL; in vec4 vC; out vec4 o; uniform sampler2DArray uA; uniform sampler2DShadow uSh; uniform mat4 uLS; uniform vec3 uRim, uGw; uniform float uAl, uAc, uShOn;' + (rl ? ' uniform sampler2DArray uD;' : ''), G.KV.BY, lights,
      // 二人の足もとの影（まわり 14 m）
      'float shade(vec3 p, vec3 n, float nl){ if (uShOn < 0.5) return 1.0; vec3 c = (uLS * vec4(p + n * 0.035 + uL * 0.02, 1.0)).xyz * 0.5 + 0.5; vec2 e = abs(c.xy - 0.5) * 2.0; float k = 1.0 - smoothstep(0.86, 0.98, max(e.x, e.y)); if (k <= 0.0 || c.z > 1.0) return 1.0; float s = 0.0, b = 0.0009 + 0.0016 * (1.0 - nl), t = 1.3 / 1024.0; s += texture(uSh, vec3(c.xy + vec2(-0.75, -0.25) * t, c.z - b)); s += texture(uSh, vec3(c.xy + vec2(0.25, -0.75) * t, c.z - b)); s += texture(uSh, vec3(c.xy + vec2(0.75, 0.25) * t, c.z - b)); s += texture(uSh, vec3(c.xy + vec2(-0.25, 0.75) * t, c.z - b)); return mix(1.0, s * 0.25, k); }',
      'void main(){ ' + (rl ? 'vec3 p1 = dFdx(vP), p2 = dFdy(vP); vec2 u1 = dFdx(vUV), u2 = dFdy(vUV); vec4 dt = texture(uD, vec3(vUV, vL)); ' : '') + 'vec4 tx = texture(uA, vec3(vUV, vL)); float ca = clamp((tx.a - 0.45) / max(fwidth(tx.a), 0.02) + 0.5, 0.0, 1.0); if (uAl < 0.995 && uAl < by4(gl_FragCoord.xy)) discard; if (ca < (uAc > 0.5 ? 0.04 : 0.5)) discard;',
      '  vec3 V = uCam - vP; float D = length(V); V /= D; vec3 N = normalize(vN); if (!gl_FrontFacing) N = -N; vec3 N0 = N; float ao = 1.0, gs = 0.0, met = 0.0;' + (rl ? ' { vec2 b2 = (dt.xy * 2.0 - 1.00392) * (1.0 - smoothstep(45.0, 90.0, D)); vec3 a1 = cross(N, p1), a2 = cross(p2, N), T = a2 * u1.x + a1 * u2.x, B = a2 * u1.y + a1 * u2.y; N = normalize(N + (T * b2.x + B * b2.y) * inversesqrt(max(max(dot(T, T), dot(B, B)), 1e-20))); ao = dt.a; met = step(0.5, dt.b); gs = fract(dt.b * 2.0); }' : ''),
      '  float nl = dot(N, uL), li = smoothstep(-0.10, 0.34, nl); if (li > 0.0) li *= min(sun(vP, N0), shade(vP, N0, max(dot(N0, uL), 0.0))); ao *= vale(vP, N0);',
      '  vec3 b = tx.rgb * vC.rgb, am = mix(uGc, uSc, N.y * 0.5 + 0.5) * ao, c = b * mix(am, uLc, li) + b * 4.0 * li * (1.0 - li) * vec3(0.05, 0.0, 0.03); float f = 1.0 - max(dot(N, V), 0.0); c += uRim * f * f * f * (0.10 + 0.20 * li) * (0.35 + b);',
      rl ? '  if (gs > 0.01) { float fr = f * f * f * f, sp = pow(max(dot(N, normalize(uL + V)), 0.0), exp2(4.0 + 5.5 * gs)); sp = mix(sp, smoothstep(0.28, 0.72, sp), 0.65 * gs); vec3 rf = reflect(-V, N), en = mix(mix(uGc, uHz, smoothstep(-0.30, 0.06, rf.y)), uZe, smoothstep(0.04, 0.80, rf.y)), tn = mix(vec3(1.0), b * 1.10 + 0.06, met); c *= 1.0 - met * 0.42 * gs; c += tn * en * ao * gs * mix(0.03 + 0.62 * fr, 0.52 + 0.30 * fr, met); c += tn * uLc * sp * li * gs * (0.14 + 0.92 * gs); }' : '',
      '  float e = vC.a; if (e > 0.0) c = mix(c, b * (0.92 + e * 0.17), clamp(e * 0.57, 0.0, 0.96)); c += b * uGw; c = mix(c, uHz, hazy(D) * (e > 0.5 ? 0.7 : 1.0)); o = vec4(max(nagi(c, vP), 0.0), uAl * ca); }'].join('\n');
  }
  var ID = new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]);

  UP.newView = function (K, o) {
    o = o || {}; var gl = K.gl, LO = !!o.low, V = { jobs: [], calls: 0, drawn: 0, lands: [] }, A = V.atlas = UP.newAtlas(gl, o.atlas || 512), RL = LO ? null : UP.newRelief(K, A), DP = V.depth = LO ? null : UP.newDepth(K), P, U, I = K.PD.u, TM = new Float32Array(16), RM = 14; UP.lowArt = LO; V.zed = DP || UP.newDepth(K);
    var SKY = V.sky = UP.newSky(K, { low: LO, far: function () { return V.far; } }), LF = V.life = UP.newLife(LO), C, F; LF.town.pick(); C = V.city = UP.newCity(K, { low: LO, nz: function () { return SKY.T.nz; } }); F = V.far = UP.newFar(K, C);
    function run(q) { q.jobs.forEach(function (j) { V.jobs.push(j); }); }
    // ---- 13 個の数 → 28 バイト ----
    function pack(a) { var n = a.length / 13, B = new ArrayBuffer(n * 28), f = new Float32Array(B), b = new Int8Array(B), u = new Uint8Array(B), i, p, q; for (i = 0; i < n; i++) { p = i * 13; q = i * 7; f[q] = a[p]; f[q + 1] = a[p + 1]; f[q + 2] = a[p + 2]; f[q + 4] = a[p + 6]; f[q + 5] = a[p + 7]; q = i * 28; b[q + 12] = Math.round(a[p + 3] * 127); b[q + 13] = Math.round(a[p + 4] * 127); b[q + 14] = Math.round(a[p + 5] * 127); b[q + 15] = a[p + 8]; u[q + 24] = cl(a[p + 9] * 127.5, 0, 255); u[q + 25] = cl(a[p + 10] * 127.5, 0, 255); u[q + 26] = cl(a[p + 11] * 127.5, 0, 255); u[q + 27] = cl(a[p + 12] * 102, 0, 255); } return B; }
    function vao(d, use) { var v = gl.createVertexArray(), b = gl.createBuffer(); gl.bindVertexArray(v); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, d, use || gl.STATIC_DRAW); [[0, 3, gl.FLOAT, false, 0], [1, 4, gl.BYTE, true, 12], [2, 2, gl.FLOAT, false, 16], [3, 4, gl.UNSIGNED_BYTE, true, 24]].forEach(function (a) { gl.enableVertexAttribArray(a[0]); gl.vertexAttribPointer(a[0], a[1], a[2], a[3], 28, a[4]); }); gl.bindVertexArray(null); return { v: v, b: b, n: 0 }; }
    function solid(f) { var M = UP.mesh(), q, i, c = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9]; f(M); q = vao(pack(M.a)); q.n = M.count(); for (i = 0; i < M.a.length; i += 13) for (var j = 0; j < 3; j++) { c[j] = Math.min(c[j], M.a[i + j]); c[3 + j] = Math.max(c[3 + j], M.a[i + j]); } q.s = [(c[0] + c[3]) / 2, (c[1] + c[4]) / 2, (c[2] + c[5]) / 2, Math.hypot(c[3] - c[0], c[4] - c[1], c[5] - c[2]) / 2]; return q; }

    // ---------- 作る順：絵の束 → 空 → 街 → 遠い陸 → この話の物 → 影の絵 ----------
    run(A); run(SKY); if (RL) run(RL); run(V.zed); V.jobs.push(function () { P = K.prog(VS, FS(!!RL, C.lights)); U = P.u; }); run(C); run(F);
    UP.LAND.forEach(function (p) { V.jobs.push(function () { var q = solid(p.f); q.spot = p.spot; V.lands.push(q); }); }); V.jobs.push(function () { V.lq = solid(LF.f); LF.town.place(); });
    // 影の絵へ：展望所の物は展望所の細かい絵だけに、糸まきは広い絵にも写す（日のななめの向きにそって、地面までたおす）
    var SW; V.jobs.push(function () { SW = K.prog(HD + 'in vec3 aPos; uniform vec3 uL; uniform vec4 uSr; void main(){ vec3 p = aPos; gl_Position = vec4((p.xz - uL.xz / uL.y * p.y - uSr.xy) * uSr.z, (1.0 - (p.y + 20.0) / 420.0) * 2.0 - 1.0, 1.0); }', HD + 'void main(){}'); });
    C.casters.push(function (L, r, nm) { gl.useProgram(SW.p); gl.uniform3fv(SW.u.uL, L); gl.uniform4fv(SW.u.uSr, r); V.lands.forEach(function (q) { if (nm ? q.spot !== nm : q.spot === 'deck') return; gl.bindVertexArray(q.v); gl.drawArrays(gl.TRIANGLES, 0, q.n); }); });
    C.spot('deck', S.DECK.x, S.TOP, S.DECK.z, 48); C.spot('home', S.HOME.x, 2, S.HOME.z, 40); V.jobs.push(function () { C.bake(UP.skyAt().L); });

    // 毎こま形の変わる物：q.data(28 バイトずつの頂点, 点の数) で中身を入れかえる
    V.dyn = []; V.addDyn = function (max) { var q = Object.assign(vao(max * 28, gl.DYNAMIC_DRAW), { al: 1, gw: [0, 0, 0], s: [0, -999, 0, 2] }); q.data = function (B, n) { gl.bindBuffer(gl.ARRAY_BUFFER, q.b); gl.bufferSubData(gl.ARRAY_BUFFER, 0, new Uint8Array(B, 0, n * 28)); q.n = n; }; V.dyn.push(q); return q; };
    function mat(m, x, y, z, w) { var c = Math.cos(w), s = Math.sin(w); m[0] = c; m[1] = 0; m[2] = -s; m[3] = 0; m[4] = 0; m[5] = 1; m[6] = 0; m[7] = 0; m[8] = s; m[9] = 0; m[10] = c; m[11] = 0; m[12] = x; m[13] = y; m[14] = z; m[15] = 1; return m; }
    // ---- 視野の外の物は描かない ----
    var W = []; function planes(m) { var i, q = [[0, 1], [0, -1], [1, 1], [1, -1]]; for (i = 0; i < 4; i++) { var a = q[i][0], s = q[i][1], x = m[3] + m[a] * s, y = m[7] + m[4 + a] * s, z = m[11] + m[8 + a] * s, w = m[15] + m[12 + a] * s, l = Math.hypot(x, y, z); W[i] = [x / l, y / l, z / l, w / l]; } }
    function seen(x, y, z, r) { for (var i = 0; i < 4; i++) if (W[i][0] * x + W[i][1] * y + W[i][2] * z + W[i][3] < -r) return false; return true; }

    // ---------- 影：二人のまわり 14 m（床や、凧の上に落ちる）。c = まん中、kite = 凧の部品も写す ----------
    V.shadow = function (s, c) { return K.moonPass(0, C.L || s.L, [c[0], c[1] + 1, c[2]], RM, 46, function (vp) { gl.uniformMatrix4fv(I.uVP, false, vp); gl.uniform1i(I.uSkin, 0); gl.vertexAttribI4ui(4, 0, 0, 0, 0); gl.vertexAttrib4f(5, 1, 0, 0, 0); gl.uniformMatrix4fv(I.uM, false, ID); V.lands.forEach(function (q) { if (Math.hypot(q.s[0] - c[0], q.s[2] - c[2]) > q.s[3] + RM || Math.abs(c[1] - q.s[1]) > 40) return; gl.bindVertexArray(q.v); gl.drawArrays(gl.TRIANGLES, 0, q.n); }); gl.bindVertexArray(null); }); };
    // 地面に落ちる、凧の影。q = 凧の行列（右・上・前・場所）、k = こさ
    V.cast = function (m, k) { var L = C.L, h = C.kt, a, b, c, d, e, x = L[0] / L[1], z = L[2] / L[1]; if (!m || !(k > 0.01)) { h.t[3] = 0; return; } a = m[0] - x * m[1]; b = m[2] - z * m[1]; c = m[8] - x * m[9]; d = m[10] - z * m[9]; e = a * d - b * c; e = e < 0 ? Math.min(e, -0.06) : Math.max(e, 0.06); h.m = [d / e, -c / e, -b / e, a / e]; h.y = m[13]; var g = Math.max(0, m[13] - Math.max(0, S.hy(m[12], m[14]))); h.t = [m[12] - x * m[13], m[14] - z * m[13], 0.10 + 0.0065 * g, k * (0.86 - 0.36 * UP.sm(40, 220, g))]; };

    // ---------- 描く ----------
    V.draw = function (cam, s, t) {
      var up = cam.eye[1] > UP.CLOUD_Y;      // 雲の海の上から：街は、雲の下。山だけが、雲から頭を出す
      if (up) C.calls = C.drawn = 0; else C.draw(cam, s, t); F.draw(cam, s, t); planes(cam.vp); V.calls = C.calls + (F.calls || 0); V.drawn = C.drawn + (F.drawn || 0);
      gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.depthMask(true); gl.disable(gl.BLEND); gl.enable(gl.CULL_FACE); gl.cullFace(gl.BACK); gl.frontFace(gl.CCW); C.bind(); C.set(P, cam, s, t); var q = K.moons[0], ac = K.target && K.fx.n > 1, kw = C.kt.t[3], e = cam.eye;
      gl.uniform3fv(U.uRim, s.rim); gl.uniform1f(U.uWv, 0); gl.uniform3f(U.uGw, 0, 0, 0); gl.uniform1f(U.uAl, 1); gl.uniform1f(U.uAc, ac ? 1 : 0); gl[ac ? 'enable' : 'disable'](gl.SAMPLE_ALPHA_TO_COVERAGE); gl.uniform1f(U.uShOn, q ? 1 : 0); if (q) gl.uniformMatrix4fv(U.uLS, false, q.vp);
      gl.activeTexture(gl.TEXTURE6); gl.bindTexture(gl.TEXTURE_2D, q ? q.t : K.shadowTex); gl.uniform1i(U.uSh, 6); if (RL) { gl.activeTexture(gl.TEXTURE5); gl.bindTexture(gl.TEXTURE_2D_ARRAY, RL.tex); gl.uniform1i(U.uD, 5); } gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D_ARRAY, A.tex); gl.uniform1i(U.uA, 0); gl.uniformMatrix4fv(U.uM, false, ID);
      V.lands.forEach(function (q) { if (up || !seen(q.s[0], q.s[1], q.s[2], q.s[3]) || Math.hypot(q.s[0] - e[0], q.s[1] - e[1], q.s[2] - e[2]) > 1500) return; gl.bindVertexArray(q.v); gl.drawArrays(gl.TRIANGLES, 0, q.n); V.calls++; V.drawn += q.n / 3; });
      gl.bindVertexArray(V.lq.v); LF.each(t, e, function (r, x, y, z, w, k) {
        if (up && y < UP.CLOUD_Y || !seen(x, y, z, k)) return; gl.uniformMatrix4fv(U.uM, false, r.m || mat(TM, x, y, z, w)); if (r.gw) gl.uniform3fv(U.uGw, r.gw); if (r.nk !== undefined) gl.uniform1f(U.uNk, UP.GREY.k * r.nk); if (r.wv !== undefined) gl.uniform1f(U.uWv, r.wv); if (r.al !== undefined) gl.uniform1f(U.uAl, r.al); if (kw && r.kt === 0) gl.uniform4f(U.uKt, 0, 0, 1, 0);
        gl.drawArrays(gl.TRIANGLES, r[0], r[1]); V.calls++; V.drawn += r[1] / 3; if (r.gw) gl.uniform3f(U.uGw, 0, 0, 0); if (r.nk !== undefined) gl.uniform1f(U.uNk, UP.GREY.k); if (r.wv !== undefined) gl.uniform1f(U.uWv, 0); if (r.al !== undefined) gl.uniform1f(U.uAl, 1); if (kw && r.kt === 0) gl.uniform4fv(U.uKt, C.kt.t); });
      // 毎こま形の変わる物（糸守）
      gl.uniformMatrix4fv(U.uM, false, ID); V.dyn.forEach(function (q) { if (up || !q.n || q.al <= 0.02 || !seen(q.s[0], q.s[1], q.s[2], q.s[3])) return; gl.bindVertexArray(q.v); gl.uniform1f(U.uAl, q.al); gl.uniform1f(U.uNk, UP.GREY.k * 0.35); gl.uniform3fv(U.uGw, q.gw); gl.drawArrays(gl.TRIANGLES, 0, q.n); gl.uniform1f(U.uAl, 1); gl.uniform1f(U.uNk, UP.GREY.k); gl.uniform3f(U.uGw, 0, 0, 0); V.calls++; V.drawn += q.n / 3; });
      gl.bindVertexArray(null); gl.disable(gl.CULL_FACE); gl.disable(gl.SAMPLE_ALPHA_TO_COVERAGE);
    };
    // 細かい物を描く広さ（k = 1 がもとの広さ）。重いときに せばめる
    V.reach = function (k) { C.cut = k; };
    // 日ざしの強さ 0〜1：点 (x, y, z) から日の向きへ、建物と山にさえぎられるまで たどる（二人を、建物の かげに入れるため）
    V.sunny = function (x, y, z) { var L = C.L, d, h, a, b, g; for (d = 3; d < 150; d += d < 40 ? 4 : 9) { h = y + L[1] * d; a = x + L[0] * d; b = z + L[2] * d; if (h > 130) break; if (h < 75 && S.house(a, b, 0.3) > h) return 0; g = S.hy(a, b); if (g > 9 && g + S.leaf(a, b) * 0.8 > h) return 0; } return 1; };
    return V;
  };
})(typeof window !== 'undefined' ? window : globalThis);

// 奥ゆきの仕上げ：描いた足場の奥ゆきから「すみ・すきまの暗さ」を作って、絵にかけ合わせる（空と人物を描く前に呼ぶ。低い設定では使わない）
//   ①奥ゆきを写す → ②半分の大きさで、まわりのふさがりぐあいを調べる → ③ざらつきをならす（②のずらし方は 4×4 点でひと回り。③が 4×4 点の平均なので、ちょうど打ち消し合う） → ④もとの絵に、かけ算で重ねる
(function (G) {
  'use strict';
  var UP = G.UP;
  UP.newDepth = function (K) {
    var gl = K.gl, D = { on: true, jobs: [] }, PA, PB, PM, F = null, HD = '#version 300 es\nprecision highp float; precision highp sampler2D;\nin vec2 vT; out vec4 o; uniform sampler2D uZ, uA; uniform vec4 uP; uniform vec2 uS; uniform float uR, uK, uF;\nfloat lz(float d){ return d > 0.9979 ? uP.w : 2.0 * uP.z * uP.w / ((uP.w + uP.z) - (2.0 * d - 0.998) / 0.998 * (uP.w - uP.z)); }\n';
    D.jobs.push(function () {
      PA = K.prog(K.QV, HD + 'vec3 at(vec2 t){ ivec2 S = textureSize(uZ, 0), q = clamp(ivec2(t * vec2(S)), ivec2(0), S - 1); float z = lz(texelFetch(uZ, q, 0).r); return vec3(((vec2(q) + 0.5) / vec2(S) * 2.0 - 1.0) * uP.xy * z, -z); }\n' +      // 場所は、奥ゆきを読んだ点のまん中で出す（ずれると、ななめに見る壁に、たてのしまが出る）
        
        'void main(){ vec3 p = at(vT); float z = -p.z; if (z > uF) { o = vec4(1.0, z, 0.0, 1.0); return; } vec2 e = 1.0 / uS; vec3 a = at(vT + vec2(e.x, 0.0)) - p, b = p - at(vT - vec2(e.x, 0.0)), c = at(vT + vec2(0.0, e.y)) - p, d = p - at(vT - vec2(0.0, e.y)), n = normalize(cross(abs(a.z) < abs(b.z) ? a : b, abs(c.z) < abs(d.z) ? c : d));\n' +
        ' float s = min(uR / (z * uP.y) * 0.5, 0.17), g = dot(mod(floor(gl_FragCoord.xy), 4.0), vec2(0.25, 0.0625)) + 0.03125, m = 0.0, bi = 0.012 + 0.0016 * z; for (int i = 0; i < 11; i++) { float t = (float(i) + g) / 11.0, q = g * 6.2832 + float(i) * 2.39996; vec3 v = at(vT + vec2(cos(q) * uP.y / uP.x, sin(q)) * t * s) - p; float vv = dot(v, v), f = max(uR * uR - vv, 0.0); m += f * f * f * max((dot(v, n) - bi) / (vv + 0.01), 0.0); }\n' +
        ' float k = max(0.0, 1.0 - m * uK * 5.0 / (pow(uR, 6.0) * 11.0)); o = vec4(mix(k, 1.0, smoothstep(uF * 0.55, uF, z)), z, 0.0, 1.0); }');
      PB = K.prog(K.QV, HD + 'void main(){ ivec2 p = ivec2(gl_FragCoord.xy), M = textureSize(uA, 0) - 1; float z = texelFetch(uA, p, 0).g, s = 0.0, w = 0.0; for (int y = -2; y < 2; y++) for (int x = -2; x < 2; x++) { vec2 q = texelFetch(uA, clamp(p + ivec2(x, y), ivec2(0), M), 0).rg; float k = max(0.001, 1.0 - abs(q.g - z) / (0.04 * z + 0.05)); s += q.r * k; w += k; } o = vec4(s / w, z, 0.0, 1.0); }');
      PM = K.prog(K.QV, HD + 'void main(){ float z = lz(texelFetch(uZ, ivec2(gl_FragCoord.xy), 0).r); if (z > uF) discard; vec2 q = gl_FragCoord.xy * 0.5 - 0.5, f = fract(q); ivec2 b = ivec2(floor(q)), M = textureSize(uA, 0) - 1; float s = 0.0, w = 0.0; for (int i = 0; i < 4; i++) { ivec2 d = ivec2(i & 1, i >> 1); vec2 a = texelFetch(uA, clamp(b + d, ivec2(0), M), 0).rg; float k = (d.x == 1 ? f.x : 1.0 - f.x) * (d.y == 1 ? f.y : 1.0 - f.y) + 0.02; k *= max(0.002, 1.0 - abs(a.g - z) / (0.04 * z + 0.05)); s += a.r * k; w += k; } float a = s / w; o = vec4(mix(vec3(0.34, 0.36, 0.52), vec3(1.0), a), 1.0); }');
    });
    function tex(f, w, h, l) { var t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texStorage2D(gl.TEXTURE_2D, 1, f, w, h); [[gl.TEXTURE_MIN_FILTER, gl.NEAREST], [gl.TEXTURE_MAG_FILTER, gl.NEAREST], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]].forEach(function (z) { gl.texParameteri(gl.TEXTURE_2D, z[0], z[1]); }); var b = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, b); gl.framebufferTexture2D(gl.FRAMEBUFFER, l ? gl.DEPTH_ATTACHMENT : gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); if (l) { gl.drawBuffers([gl.NONE]); gl.readBuffer(gl.NONE); } return { t: t, b: b, w: w, h: h }; }
    function free() { if (F) [F.z, F.a, F.c, F.m, F.p, F.q].forEach(function (q) { if (!q) return; gl.deleteTexture(q.t); gl.deleteFramebuffer(q.b); }); F = null; }
    D.free = free;
    // 人物の線画の絵（奥ゆきつき）へ、いま写してある景色の奥ゆきを書く（空の所もぬるので、先に消さなくてよい）。c = 奥ゆきを出す式（4 つの数）。grab = 奥ゆきを写すだけ（すみの暗さを使わない設定のとき）
    var PG = null;
    D.grab = function () { var X = K.fx, w = X.w, h = X.h; if (!K.target || !w) return false; if (!F || F.w !== w || F.h !== h) { free(); F = { w: w, h: h, z: tex(gl.DEPTH_COMPONENT24, w, h, 1), a: tex(gl.RG16F, (w + 1) >> 1, (h + 1) >> 1), c: tex(gl.RG16F, (w + 1) >> 1, (h + 1) >> 1) }; } gl.disable(gl.SCISSOR_TEST); gl.bindFramebuffer(gl.READ_FRAMEBUFFER, K.target); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, F.z.b); gl.depthMask(true); gl.blitFramebuffer(0, 0, w, h, 0, 0, w, h, gl.DEPTH_BUFFER_BIT, gl.NEAREST); gl.bindFramebuffer(gl.FRAMEBUFFER, K.target); return true; };
    D.put = function (cam, c) { if (!F) { gl.clearBufferfv(gl.COLOR, 0, [0, 1000, 0, 0]); gl.clearBufferfv(gl.DEPTH, 0, [1]); return; } if (!PG) PG = K.prog(K.QV, HD + 'void main(){ float d = textureLod(uZ, vT, 0.0).r; gl_FragDepth = d; o = vec4(0.0, d > 0.9979 ? 1000.0 : lz(d) - uK, 0.0, 0.0); }'); var o = cam.fw, k = -(c[0] * cam.eye[0] + c[1] * cam.eye[1] + c[2] * cam.eye[2] + c[3]); gl.useProgram(PG.p); gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.ALWAYS); gl.depthMask(true); gl.disable(gl.BLEND); gl.disable(gl.CULL_FACE); gl.uniform4f(PG.u.uP, 1, 1, UP.NEAR, UP.FARZ); gl.uniform1f(PG.u.uK, k); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, F.z.t); gl.uniform1i(PG.u.uZ, 0); gl.bindVertexArray(K.quad); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.bindVertexArray(null); gl.depthFunc(gl.LESS); };
    // o: { r ひろがり m, k つよさ, far どこまで m }
    D.run = function (cam, o) {
      var X = K.fx; if (!D.on || !PA || !K.target || !X.w) return false; o = o || {}; var w = X.w, h = X.h, hw = (w + 1) >> 1, hh = (h + 1) >> 1, ty = Math.tan(cam.fov / 2); if (!F || F.w !== w || F.h !== h) { free(); F = { w: w, h: h, z: tex(gl.DEPTH_COMPONENT24, w, h, 1), a: tex(gl.RG16F, hw, hh), c: tex(gl.RG16F, hw, hh) }; }
      function pass(p, dst, a, W, H) { gl.useProgram(p.p); gl.bindFramebuffer(gl.FRAMEBUFFER, dst); gl.viewport(0, 0, W, H); gl.uniform4f(p.u.uP, ty * cam.as, ty, UP.NEAR, UP.FARZ); gl.uniform1f(p.u.uF, o.far || 70); if (p.u.uZ) { gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, F.z.t); gl.uniform1i(p.u.uZ, 0); } if (a) { gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, a.t); gl.uniform1i(p.u.uA, 1); } }
      gl.disable(gl.SCISSOR_TEST); gl.bindFramebuffer(gl.READ_FRAMEBUFFER, K.target); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, F.z.b); gl.depthMask(true); gl.blitFramebuffer(0, 0, w, h, 0, 0, w, h, gl.DEPTH_BUFFER_BIT, gl.NEAREST);
      gl.disable(gl.DEPTH_TEST); gl.disable(gl.CULL_FACE); gl.disable(gl.BLEND); gl.depthMask(false); gl.bindVertexArray(K.quad); pass(PA, F.a.b, null, hw, hh); gl.uniform2f(PA.u.uS, hw, hh); gl.uniform1f(PA.u.uR, o.r || 0.75); gl.uniform1f(PA.u.uK, o.k === undefined ? 0.8 : o.k); gl.drawArrays(gl.TRIANGLES, 0, 3); pass(PB, F.c.b, F.a, hw, hh); gl.drawArrays(gl.TRIANGLES, 0, 3);
      gl.enable(gl.BLEND); gl.blendFuncSeparate(gl.DST_COLOR, gl.ZERO, gl.ZERO, gl.ONE); pass(PM, K.target, F.c, w, h); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.disable(gl.BLEND); gl.bindVertexArray(null); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, null); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, null); gl.depthMask(true); gl.enable(gl.DEPTH_TEST); return true;
    };
    // うしろのぼけ（写真と会話の場面だけ）：空まで描いたあと、人物を描く前に呼ぶ。人の立つ所より遠い景色だけを、遠いほど大きくぼかす
    //   f = 人までの遠さ m、a = いちばん遠い所のぼけの半径（画面の高さ 720 のときの点）、copy = 奥ゆきをまだ写していないとき
    //   fine = 写真（1 枚だけなので、もとの大きさのまま 28 点で調べる）。会話はずっと動くので、半分の大きさで作って重ねる（soft）
    var PF = {};
    function blur(n) { if (!PF[n]) PF[n] = K.prog(K.QV, HD + 'uniform vec3 uO; float rr(float z){ return uO.y * clamp((z - uO.x * 1.5) / z, 0.0, 1.0); }\nvoid main(){ float z = lz(textureLod(uZ, vT, 0.0).r), c = rr(z); if (c < 0.6) discard; vec2 e = c / uS; vec3 s = vec3(0.0); float w = 0.0; for (int i = 0; i < ' + n + '; i++) { float t = sqrt((float(i) + 0.5) / ' + n + '.0), g = float(i) * 2.39996; vec2 q = vT + vec2(cos(g), sin(g)) * t * e; float y = lz(textureLod(uZ, q, 0.0).r), k = y > z * 0.8 ? 1.0 : clamp(rr(y) / (t * c + 0.01), 0.0, 1.0); vec3 v = min(textureLod(uA, q, 0.0).rgb, vec3(7.0)); k *= 1.0 + 0.5 * min(dot(v, vec3(0.33)), 3.0) * t; s += v * k; w += k; } o = vec4(s / max(w, 0.001), 1.0); }'); return PF[n]; }
    D.jobs.push(soft, function () { blur(28); });
    // 会話のぼけ：①2×2 点のうち、遠い方の色だけを集めて半分に → ②18 点でぼかす → ③奥ゆきのちがう点をよけながら引きのばして、もとの絵に重ねる（ぼけの少ない所は、もとの絵を残す）
    var H1, H2, H3;
    function soft() {
      if (H1) return; var RR = 'uniform vec3 uO; float rr(float z){ return uO.y * clamp((z - uO.x * 1.5) / z, 0.0, 1.0); }\n';
      H1 = K.prog(K.QV, HD + 'void main(){ ivec2 b = ivec2(gl_FragCoord.xy) * 2, M = textureSize(uZ, 0) - 1; vec4 z; vec3 c[4]; for (int i = 0; i < 4; i++) { ivec2 q = min(b + ivec2(i & 1, i >> 1), M); z[i] = lz(texelFetch(uZ, q, 0).r); c[i] = min(texelFetch(uA, q, 0).rgb, vec3(7.0)); } float m = max(max(z.x, z.y), max(z.z, z.w)); vec4 k = step(vec4(m * 0.8), z); o = vec4((c[0] * k.x + c[1] * k.y + c[2] * k.z + c[3] * k.w) / dot(k, vec4(1.0)), m); }');
      H2 = K.prog(K.QV, HD + RR + 'void main(){ vec4 p = texelFetch(uA, ivec2(gl_FragCoord.xy), 0); float z = p.a, c = rr(z); if (c < 0.6) { o = p; return; } vec2 e = c / uS; vec3 s = vec3(0.0); float w = 0.0; for (int i = 0; i < 18; i++) { float t = sqrt((float(i) + 0.5) / 18.0), g = float(i) * 2.39996; vec4 v = textureLod(uA, vT + vec2(cos(g), sin(g)) * t * e, 0.0); float k = v.a > z * 0.8 ? 1.0 : clamp(rr(v.a) / (t * c + 0.01), 0.0, 1.0); k *= 1.0 + 0.5 * min(dot(v.rgb, vec3(0.33)), 3.0) * t; s += v.rgb * k; w += k; } o = vec4(s / max(w, 0.001), z); }');
      H3 = K.prog(K.QV, HD + RR + 'void main(){ float z = lz(texelFetch(uZ, ivec2(gl_FragCoord.xy), 0).r), c = rr(z); if (c < 0.6) discard; vec2 q = gl_FragCoord.xy * 0.5 - 0.5, f = fract(q); ivec2 b = ivec2(floor(q)), M = textureSize(uA, 0) - 1; vec3 s = vec3(0.0); float w = 0.0; for (int i = 0; i < 4; i++) { ivec2 d = ivec2(i & 1, i >> 1); vec4 v = texelFetch(uA, clamp(b + d, ivec2(0), M), 0); float k = (d.x == 1 ? f.x : 1.0 - f.x) * (d.y == 1 ? f.y : 1.0 - f.y) + 0.01; if (v.a < z * 0.8) k *= 0.002; s += v.rgb * k; w += k; } o = vec4(s / w, smoothstep(0.6, 2.2, c)); }');
    }
    D.focus = function (cam, f, a, copy, fine) {
      if (copy && !D.grab()) return false; if (!F || !K.target) return false; var w = F.w, h = F.h, P;
      if (!F.m) { F.m = tex(gl.R11F_G11F_B10F, w, h); gl.bindTexture(gl.TEXTURE_2D, F.m.t); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); }
      gl.disable(gl.SCISSOR_TEST); gl.bindFramebuffer(gl.READ_FRAMEBUFFER, K.target); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, F.m.b); gl.blitFramebuffer(0, 0, w, h, 0, 0, w, h, gl.COLOR_BUFFER_BIT, gl.NEAREST);
      function go(p, dst, src, W, H) { P = p; gl.useProgram(P.p); gl.bindFramebuffer(gl.FRAMEBUFFER, dst); gl.viewport(0, 0, W, H); if (P.u.uP) gl.uniform4f(P.u.uP, 1, 1, UP.NEAR, UP.FARZ); if (P.u.uS) gl.uniform2f(P.u.uS, w, h); if (P.u.uO) gl.uniform3f(P.u.uO, f, a * h / 720, 0); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, src.t); gl.uniform1i(P.u.uA, 1); if (P.u.uZ) { gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, F.z.t); gl.uniform1i(P.u.uZ, 0); } gl.drawArrays(gl.TRIANGLES, 0, 3); }
      gl.disable(gl.DEPTH_TEST); gl.disable(gl.CULL_FACE); gl.disable(gl.BLEND); gl.depthMask(false); gl.bindVertexArray(K.quad);
      if (fine) go(blur(28), K.target, F.m, w, h);
      else {
        soft(); var hw = (w + 1) >> 1, hh = (h + 1) >> 1; if (!F.p) [F.p = tex(gl.RGBA16F, hw, hh), F.q = tex(gl.RGBA16F, hw, hh)].forEach(function (q) { gl.bindTexture(gl.TEXTURE_2D, q.t); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); });
        go(H1, F.p.b, F.m, hw, hh); go(H2, F.q.b, F.p, hw, hh); gl.enable(gl.BLEND); gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ZERO, gl.ONE); go(H3, K.target, F.q, w, h); gl.disable(gl.BLEND);
      }
      gl.bindVertexArray(null);
      gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, null); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, null); gl.depthMask(true); gl.enable(gl.DEPTH_TEST); return true;
    };
    return D;
  };
})(typeof window !== 'undefined' ? window : globalThis);

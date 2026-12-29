// 紅と蒼 3D モデルの表示エンジン（WebGL2。外の部品は使わない）。GLB を読み、アニメ調（段のある影・輪かく線・ふちの光）で描く。
(function () {
  
  var KV = window.KV = {};
  // ---------- 行列（列優先 Float32Array(16)） ----------
  var M = KV.M = {
    id: function () { return new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]); },
    mul: function (a, b, o) { o = o || new Float32Array(16); var r = o === a || o === b ? new Float32Array(16) : o; for (var c = 0; c < 4; c++) for (var i = 0; i < 4; i++) r[c * 4 + i] = a[i] * b[c * 4] + a[4 + i] * b[c * 4 + 1] + a[8 + i] * b[c * 4 + 2] + a[12 + i] * b[c * 4 + 3]; if (r !== o) o.set(r); return o; },
    trs: function (t, q, s, o) { o = o || new Float32Array(16); var x = q[0], y = q[1], z = q[2], w = q[3], a = s[0], b = s[1], c = s[2]; o[0] = (1 - 2 * (y * y + z * z)) * a; o[1] = 2 * (x * y + z * w) * a; o[2] = 2 * (x * z - y * w) * a; o[3] = 0; o[4] = 2 * (x * y - z * w) * b; o[5] = (1 - 2 * (x * x + z * z)) * b; o[6] = 2 * (y * z + x * w) * b; o[7] = 0; o[8] = 2 * (x * z + y * w) * c; o[9] = 2 * (y * z - x * w) * c; o[10] = (1 - 2 * (x * x + y * y)) * c; o[11] = 0; o[12] = t[0]; o[13] = t[1]; o[14] = t[2]; o[15] = 1; return o; },
    look: function (e, t, u) { var z = nrm([e[0] - t[0], e[1] - t[1], e[2] - t[2]]), x = nrm(crs(u, z)), y = crs(z, x); return new Float32Array([x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -dt(x, e), -dt(y, e), -dt(z, e), 1]); },
    persp: function (fy, as, n, f) { var k = 1 / Math.tan(fy / 2); return new Float32Array([k / as, 0, 0, 0, 0, k, 0, 0, 0, 0, (f + n) / (n - f), -1, 0, 0, 2 * f * n / (n - f), 0]); },
    ortho: function (w, h, n, f) { return new Float32Array([2 / w, 0, 0, 0, 0, 2 / h, 0, 0, 0, 0, -2 / (f - n), 0, 0, 0, -(f + n) / (f - n), 1]); }
  };
  function dt(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }
  function crs(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  function nrm(a) { var l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }
  KV.nrm = nrm;
  function slerp(a, ai, b, bi, t, o) { var d = a[ai] * b[bi] + a[ai + 1] * b[bi + 1] + a[ai + 2] * b[bi + 2] + a[ai + 3] * b[bi + 3], s = 1, k0, k1; if (d < 0) { d = -d; s = -1; } if (d > 0.9995) { k0 = 1 - t; k1 = t * s; } else { var om = Math.acos(d), so = Math.sin(om); k0 = Math.sin((1 - t) * om) / so; k1 = Math.sin(t * om) / so * s; } var l = 0; for (var i = 0; i < 4; i++) { o[i] = a[ai + i] * k0 + b[bi + i] * k1; l += o[i] * o[i]; } l = Math.sqrt(l) || 1; for (i = 0; i < 4; i++) o[i] /= l; return o; }

  // ---------- GLB ----------
  KV.parse = function (ab) {
    var d = new DataView(ab), p = 12, js = null, bin = null; if (d.getUint32(0, true) !== 0x46546C67) throw new Error('GLB ではありません');
    while (p < ab.byteLength) { var l = d.getUint32(p, true), t = d.getUint32(p + 4, true); if (t === 0x4E4F534A) js = JSON.parse(new TextDecoder().decode(new Uint8Array(ab, p + 8, l))); else if (t === 0x004E4942) bin = { o: p + 8, l: l }; p += 8 + l; }
    var CT = { 5126: Float32Array, 5125: Uint32Array, 5123: Uint16Array, 5121: Uint8Array, 5120: Int8Array, 5122: Int16Array }, NC = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4, MAT4: 16 };
    js.accessors.forEach(function (a) { var v = js.bufferViews[a.bufferView]; a.arr = new CT[a.componentType](ab, bin.o + (v.byteOffset || 0) + (a.byteOffset || 0), a.count * NC[a.type]); a.nc = NC[a.type]; });
    (js.images || []).forEach(function (im) { var v = js.bufferViews[im.bufferView]; im.blob = new Blob([new Uint8Array(ab, bin.o + (v.byteOffset || 0), v.byteLength)], { type: im.mimeType }); });
    return js;
  };

  // ---------- 詰めた形（pack.js が作る KVP1）をほどく：点は 1/65535 きざみ、向きは八面体に開いて 1/2047 きざみ、動きは 1/32767 きざみ。となりとの差を、下の桁と上の桁に分けてしまってある ----------
  KV.unpack = function (ab) {
    var d = new DataView(ab), u8 = new Uint8Array(ab); if (d.getUint32(0, true) !== 0x3150564B) return KV.parse(ab); var jl = d.getUint32(4, true), js = JSON.parse(new TextDecoder().decode(new Uint8Array(ab, 8, jl))), B = 8 + jl, CT = { 5126: Float32Array, 5125: Uint32Array, 5123: Uint16Array, 5121: Uint8Array, 5120: Int8Array, 5122: Int16Array }, NC = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4, MAT4: 16 };
    // n 個ずつ c 列：下の桁の列、上の桁の列 → 差をたして もどす
    function dif(o, n, c, z) { var A = new Uint16Array(n * c), k, i, p = B + o, v, d; for (k = 0; k < c; k++) { v = 0; for (i = 0; i < n; i++) { d = u8[p + i] | u8[p + n + i] << 8; if (z) d = un(d); v = v + d & 65535; A[i * c + k] = v; } p += n * 2; } return A; }
    function un(z) { return z & 1 ? -(z + 1 >> 1) : z >> 1; }                                                 // 折りたたんだ差（0,-1,1,-2…）を もどす
    // 回転（新しい詰め方）：大きい 1 つを省いてあるので、長さ 1 から計算で もどす。差は、まっすぐ進むと見こした先から
    var ql = js.rq ? B + js.rq[0] : 0, qh = js.rq ? B + js.rq[1] : 0;
    function rq(n, e) { var o = new Float32Array(n * 4), d = e.d % 5, g = e.d > 4 ? -1 : 1, s = e.s / 32767, c, i, p, q, x; for (c = 0; c < 4; c++) { if (c === d) continue; p = q = 0; for (i = 0; i < n; i++) { x = un(u8[ql++] | u8[qh++] << 8) + (i > 1 ? 2 * p - q : p); q = p; p = x; o[i * 4 + c] = x * s; } } if (d < 4) for (i = 0; i < n; i++) { x = 1; for (c = 0; c < 4; c++) if (c !== d) x -= o[i * 4 + c] * o[i * 4 + c]; o[i * 4 + d] = g * Math.sqrt(Math.max(0, x)); } return o; }
    js.accessors.forEach(function (a) {
      var e = a.enc, n = a.count, c = a.nc = NC[a.type], i, k, q, o; delete a.enc;
      if (e.k === 'pos') { q = dif(e.o, n, 3, e.z); o = new Float32Array(n * 3); for (i = 0; i < n; i++) for (k = 0; k < 3; k++) o[i * 3 + k] = e.m[k] + q[i * 3 + k] * e.s[k]; }
      else if (e.k === 'nor') { q = dif(e.o, n, 2, e.z); o = new Float32Array(n * 3); for (i = 0; i < n; i++) { var x = (q[i * 2] - 2047) / 2047, y = (q[i * 2 + 1] - 2047) / 2047, z = 1 - Math.abs(x) - Math.abs(y), t = Math.max(-z, 0), l; x += x >= 0 ? -t : t; y += y >= 0 ? -t : t; l = Math.sqrt(x * x + y * y + z * z) || 1; o[i * 3] = x / l; o[i * 3 + 1] = y / l; o[i * 3 + 2] = z / l; } }
      else if (e.k === 'rot') { q = dif(e.o, n, 4); o = new Float32Array(n * 4); for (i = 0; i < n * 4; i++) o[i] = (q[i] << 16 >> 16) / 32767; }
      else if (e.k === 'rq') o = rq(n, e);
      else if (e.k === 'idx') { q = new Uint32Array(n); var p = B + e.o, v = 0; for (i = 0; i < n; i++) { var z2 = u8[p + i] | u8[p + n + i] << 8 | u8[p + 2 * n + i] << 16; v += z2 & 1 ? -(z2 + 1 >> 1) : z2 >> 1; q[i] = v; } o = a.componentType === 5125 ? q : new CT[a.componentType](q); }
      else if (e.k === 'pl') { var w = e.w, L = n * c * w, r = new Uint8Array(L), p2 = B + e.o, st = c * w; for (k = 0; k < st; k++) for (i = 0; i < n; i++) r[i * st + k] = u8[p2 + k * n + i]; o = new CT[a.componentType](r.buffer, 0, n * c); }
      else { var W = CT[a.componentType]; o = new W(ab.slice(B + e.o, B + e.o + n * c * W.BYTES_PER_ELEMENT)); }
      a.arr = o;
    });
    (js.images || []).forEach(function (im) { im.blob = new Blob([new Uint8Array(ab, B + im.enc[0], im.enc[1])], { type: im.mimeType }); });
    return js;
  };

  // ---------- 描く人 ----------
  var HEAD = '#version 300 es\nprecision highp float; precision highp int; precision highp sampler2D; precision highp sampler2DShadow;\n';
  var BY = 'float by4(vec2 p){ ivec2 q = ivec2(p) & 3, a = q & 1, b = q >> 1; return (float(((a.x ^ a.y) * 2 + a.y) * 4 + (b.x ^ b.y) * 2 + b.y) + 0.5) / 16.0; }\n'; KV.BY = BY;   // 4×4 の網目（0〜1）
  var SKIN = 'in vec3 aPos; in vec3 aNor; in vec2 aUV; in vec4 aCol; in uvec4 aJ; in vec4 aW;\nuniform mat4 uVP, uM; uniform sampler2D uJT; uniform int uSkin;\n' +
    'mat4 jm(uint i){ int x = int(i) * 4; return mat4(texelFetch(uJT, ivec2(x, 0), 0), texelFetch(uJT, ivec2(x + 1, 0), 0), texelFetch(uJT, ivec2(x + 2, 0), 0), texelFetch(uJT, ivec2(x + 3, 0), 0)); }\n' +
    'mat4 model(){ if (uSkin == 0) return uM; return jm(aJ.x) * aW.x + jm(aJ.y) * aW.y + jm(aJ.z) * aW.z + jm(aJ.w) * aW.w; }\n';
  var VS = HEAD + SKIN + 'uniform float uFlipY; out vec3 vP, vN; out vec2 vUV; out vec4 vC;\nvoid main(){ mat4 m = model(); vec4 p = m * vec4(aPos, 1.0); p.y *= uFlipY; vP = p.xyz; vN = mat3(m) * aNor; vN.y *= uFlipY; vUV = aUV; vC = aCol; gl_Position = uVP * p; }';
  var FS = HEAD + [
    'in vec3 vP, vN; in vec2 vUV; in vec4 vC; out vec4 o;',
    'uniform sampler2D uT, uNT; uniform sampler2DShadow uSh; uniform mat4 uLVP; uniform vec3 uL, uB, uCam, uShade, uTint, uRim, uTerm, uSheen, uHi, uHi2, uTip; uniform vec4 uPar; uniform float uShOn, uFace, uFade, uNk; uniform vec3 uFwd, uRt; uniform float uExp, uBl, uDi; uniform vec4 uHot; uniform vec3 uB2, uRim2, uAmb; uniform sampler2DShadow uWs; uniform mat4 uWm; uniform vec4 uWp; uniform vec3 uWl;', BY,
    // 校舎の絵（明るさの幅の広い絵）へ書くための直し。hdr = 仕上げ（ACES）の逆：仕上がりが、もとの色になる明るさ。uWl = その場の光の色と強さ、uWp = 日ざしの影のききめ・屋内の日だまり・影の絵の有無
    'uniform float uSt; vec3 hdr(vec3 c, float m){ c = max(mix(vec3(dot(c, vec3(0.299, 0.587, 0.114))), c, uSt), 0.0); vec3 y = min(c * c, vec3(m)), A = 2.51 - 2.43 * y, B = 0.03 - 0.59 * y; return (sqrt(B * B + 0.56 * y * A) - B) / (2.0 * A); }',
    'float wsh(vec3 p, vec3 n){ if (uWp.z < 0.5) return 1.0; vec4 q = uWm * vec4(p + n * 0.02, 1.0); vec3 c = q.xyz / q.w * 0.5 + 0.5; if (c.x < 0.002 || c.x > 0.998 || c.y < 0.002 || c.y > 0.998 || c.z > 1.0) return 1.0; float s = 0.0, t = uWp.w; for (int i = 0; i < 4; i++) { float a = float(i) * 1.5708 + 0.6; s += textureLod(uWs, vec3(c.xy + vec2(cos(a), sin(a)) * t, c.z - 0.0006), 0.0); } return s * 0.25; }',
    // uPar: x = 種類（0 布 1 肌 2 髪 3 金 4 革 5 光る）, y = 影の境目, z = ぼかし, w = ふちの光の強さ
    'float pcf(vec3 p, vec3 n, float r, float b){ if (uShOn < 0.5) return 1.0; vec4 q = uLVP * vec4(p + n * 0.006 + uL * 0.004, 1.0); vec3 c = q.xyz / q.w * 0.5 + 0.5; if (c.x < 0.0 || c.x > 1.0 || c.y < 0.0 || c.y > 1.0 || c.z > 1.0) return 1.0; float s = 0.0, w = 0.0; for (int i = -2; i <= 2; i++) for (int j = -2; j <= 2; j++) { float k = 1.0 - 0.16 * float(i * i + j * j) / 2.0; s += k * texture(uSh, vec3(c.xy + vec2(i, j) / 1024.0 * 0.62 * r, c.z - b)); w += k; } return s / w; }',
    'float hash(vec2 p){ return fract(sin(dot(p, vec2(41.31, 289.17))) * 43758.5453); }',
    'void main(){',
    '  vec4 tx = texture(uT, vUV); if (tx.a < 0.4 || (uDi < 0.99 && uDi < by4(gl_FragCoord.xy))) discard; float k = uPar.x; vec3 vc = clamp(vC.rgb, 0.0, 1.0); float ao = dot(vc, vec3(0.333)); vec3 base = tx.rgb * uTint * pow(vc, vec3(0.55));',
    '  if (k > 4.5 && k < 5.5) { vec3 g = tx.rgb * uTint * vC.rgb; o = vec4((g * g * 1.7 + g * 0.35) * uExp, 1.0); if (uBl > 0.5) { float a = uFade * vC.a; o = vec4((g * g * 1.6 + g * 0.5) * a * uExp, a * 0.55); } return; }',
    '  vec3 N = normalize(vN), G; vec3 Vw = normalize(uCam - vP); if (!gl_FrontFacing) N = -N; G = N;',
    // 絵の向き（T = 右、B = 下）を、その場の変わり方から求める
    '  vec3 d1 = dFdx(vP), d2 = dFdy(vP); vec2 u1 = dFdx(vUV), u2 = dFdy(vUV); vec3 q1 = cross(d2, N), q2 = cross(N, d1); vec3 T = q1 * u1.x + q2 * u2.x, B = q1 * u1.y + q2 * u2.y; float mg = max(dot(T, T), dot(B, B));',
    '  if (uNk > 0.0 && mg > 0.0) { float im = inversesqrt(mg); vec3 m = texture(uNT, vUV).xyz * 2.0 - 1.0; m.xy *= uNk; N = normalize(T * im * m.x - B * im * m.y + N * max(m.z, 0.2)); }',
    '  if (k > 1.5 && k < 2.5 && vUV.x > 0.8 && abs(vUV.x * 5.0 - 4.5) * 2.4 > 1.0 - smoothstep(0.26, 0.66, dot(G, Vw))) discard;',   // 細い毛は 輪かくの近くだけ。面のほうへ来るほど細くなって消える
    '  float nl = dot(N, uL), hl = nl * 0.5 + 0.5; bool face = uFace > 0.5; float sh = face ? mix(1.0, pcf(vP, G, 3.2, 0.0022), 0.80) : pcf(vP, G, k > 1.5 && k < 2.5 ? 1.5 : 0.9, 0.0012); float ws = wsh(vP, G); sh = min(sh, mix(1.0, ws, uWp.x));',
    '  if (face) { float fr2 = dot(normalize(vec3(uL.x, 0.0, uL.z)), uFwd); hl = mix(hl, 0.62 + 0.22 * fr2, 0.55); }',
    '  float x = hl * mix(0.70, 1.0, smoothstep(0.35, 1.0, ao)); float ln = smoothstep(uPar.y - uPar.z, uPar.y + uPar.z, x), lit = min(ln, sh), deep = smoothstep(uPar.y - 0.27, uPar.y - 0.17, x) * mix(0.55, 1.0, smoothstep(0.30, 0.75, ao));',
    '  float gd = k < 0.5 ? smoothstep(0.07, 0.20, tx.g - tx.b) * smoothstep(0.30, 0.55, tx.r) : 0.0; float iris = face && uFace < 1.5 ? smoothstep(0.12, 0.26, tx.b - tx.g) + smoothstep(0.985, 0.998, tx.g) * 0.8 : 0.0; iris = min(iris, 1.0); lit = max(lit, iris * 0.90);',
    // 影の色：上からは空の青むらさき、下からは床の赤みがまわる。境目には、色の濃い帯
    '  vec3 amb = mix(vec3(1.10, 0.90, 0.95), vec3(0.95, 0.97, 1.12), N.y * 0.5 + 0.5); vec3 sd = mix(uShade * mix(vec3(0.70, 0.66, 0.82), vec3(1.0), deep) * amb, vec3(0.74, 0.56, 0.46), gd);',
    '  vec3 c = mix(base * sd, base, lit); float band = 4.0 * ln * (1.0 - ln) * sh; c = mix(c, base * uTerm, band * 0.75 * (1.0 - gd) * (1.0 - iris));',
    '  float nv = max(dot(N, Vw), 0.0), fr = 1.0 - nv; vec3 H = normalize(uL + Vw); float nh = max(dot(N, H), 0.0); vec3 R = reflect(-Vw, N); float bk = dot(N, uB) * 0.5 + 0.5, ry = R.y * 0.5 + 0.5;',
    '  c += uSheen * pow(fr, 2.0) * (0.30 + 0.70 * bk) * mix(0.55, 1.0, lit) * (1.0 - gd);',
    '  if (gd > 0.0) { float g2 = ry + 0.22 * dot(R, uL), z = hash(floor(vUV * 620.0)); c += gd * vec3(1.0, 0.82, 0.46) * (smoothstep(0.58, 0.98, g2) * 0.24 + smoothstep(0.80, 0.98, nh) * 0.34 + step(0.955, z) * smoothstep(0.55, 0.98, nh) * 0.9) * mix(0.40, 1.0, lit); }',
    '  if (k > 2.5 && k < 3.5) { float g = ry + 0.20 * dot(R, uL) + 0.05 * dot(R, uRt); vec3 m = mix(vec3(0.24, 0.10, 0.04), vec3(0.88, 0.55, 0.18), smoothstep(0.08, 0.40, g)); m = mix(m, vec3(0.36, 0.16, 0.05), smoothstep(0.42, 0.49, g) * (1.0 - smoothstep(0.50, 0.60, g)) * 0.80); m = mix(m, vec3(1.0, 0.78, 0.34), smoothstep(0.55, 0.74, g)); m = mix(m, vec3(1.45, 1.30, 0.92), smoothstep(0.84, 0.97, g)); c = m * tx.rgb * mix(0.62, 1.0, lit) * mix(0.68, 1.0, ao) + vec3(1.5, 1.25, 0.8) * smoothstep(0.955, 0.995, nh) * lit; }',
    '  if (k > 5.5 && k < 6.5) { float g = ry + 0.20 * dot(R, uL) + 0.05 * dot(R, uRt); vec3 m = mix(vec3(0.26, 0.24, 0.36), vec3(0.66, 0.66, 0.80), smoothstep(0.08, 0.40, g)); m = mix(m, vec3(0.40, 0.38, 0.54), smoothstep(0.42, 0.49, g) * (1.0 - smoothstep(0.50, 0.60, g)) * 0.75); m = mix(m, vec3(0.90, 0.92, 1.02), smoothstep(0.55, 0.74, g)); m = mix(m, vec3(1.28, 1.30, 1.38), smoothstep(0.84, 0.97, g)); c = m * tx.rgb * uTint * mix(0.62, 1.0, lit) * mix(0.68, 1.0, ao) + vec3(1.2) * smoothstep(0.955, 0.995, nh) * lit; }',
    '  if (k > 3.5 && k < 4.5) { float tr = tx.r * uTint.r; float s = smoothstep(0.925, 0.950, nh) * 0.62 + smoothstep(0.60, 0.68, ry) * (1.0 - smoothstep(0.80, 0.97, ry)) * 0.11 + smoothstep(0.90, 0.99, ry) * 0.22; c += mix(vec3(0.92, 0.78, 1.0), vec3(1.0), smoothstep(0.4, 0.8, tr)) * s * mix(0.40, 1.0, lit) * mix(0.8, 1.7, smoothstep(0.4, 0.8, tr)); }',
    '  if (k > 7.5) { float q = fract(vUV.x * 2.6 + vUV.y * 0.22 + dot(R, vec3(0.55, 0.75, 0.35)) * 0.8), b = smoothstep(0.0, 0.015, q) * (1.0 - smoothstep(0.20, 0.215, q)) * 0.26 + smoothstep(0.26, 0.275, q) * (1.0 - smoothstep(0.31, 0.325, q)) * 0.16; c = mix(c, base, 0.45) + (vec3(0.10) + base * 0.55) * b * mix(0.45, 1.0, lit); }',
    '  if (k > 6.5 && k < 7.5) { float s = smoothstep(0.90, 0.955, nh) * 0.30 + smoothstep(0.58, 0.70, ry) * (1.0 - smoothstep(0.78, 0.95, ry)) * 0.10; c += (base * 0.75 + vec3(0.22, 0.16, 0.20)) * s * mix(0.25, 1.0, lit); }',
    // 髪：毛の流れ（B の向き）に直角な光の帯。毛ごとに少しずつずらして、ぎざぎざの輪に
    '  if (k > 1.5 && k < 2.5) { if (mg > 0.0 && dot(B, B) > 0.0) { vec3 D = normalize(B); float id = floor(vUV.x * 190.0), z = hash(vec2(id, 3.0)), z2 = hash(vec2(floor(vUV.x * 38.0), 9.0)); vec3 D1 = normalize(D + G * (0.02 + 0.10 * (z2 - 0.5) + 0.07 * (z - 0.5))), D2 = normalize(D + G * (0.02 + 0.10 * (z2 - 0.5))); float a1 = dot(D1, H), a2 = dot(D2, H); float s1 = pow(max(0.0, 1.0 - a1 * a1), mix(700.0, 180.0, z)), s2 = pow(max(0.0, 1.0 - a2 * a2), 22.0); float ft = smoothstep(0.10, 0.55, dot(G, H)) * smoothstep(0.03, 0.12, vUV.y) * (1.0 - smoothstep(0.50, 0.66, vUV.y)) * step(vUV.x, 0.8);',
    '      c = mix(c, uHi, clamp(smoothstep(0.40, 0.80, s1) * smoothstep(0.44, 0.60, z2 * 0.66 + z * 0.34) * 0.78 * ft * mix(0.06, 1.0, lit), 0.0, 1.0)); c += uHi2 * s2 * (0.55 + 0.45 * z2) * ft * mix(0.08, 1.0, lit); }',
    '    c += uTip * smoothstep(0.70, 1.0, vUV.y) * (0.04 + 0.14 * bk) * mix(0.5, 1.0, sh); }',
    // ふちの光：月を背にした、細くはっきりした光（わきの下など、かげの所では弱く）
    '  float rim = smoothstep(0.50, 0.74, fr) * smoothstep(0.42, 0.86, bk) * mix(0.12, 1.0, smoothstep(0.58, 0.88, ao)); c += uRim * rim * uPar.w * mix(0.45, 1.0, sh) * (k > 1.5 && k < 2.5 ? (0.10 + base * 1.35) * 0.72 : mix(vec3(1.0), 0.45 + base, 0.55)); { float b2 = dot(N, uB2) * 0.5 + 0.5, r2 = smoothstep(0.50, 0.74, fr) * smoothstep(0.42, 0.86, b2) * mix(0.12, 1.0, smoothstep(0.58, 0.88, ao)); c += uRim2 * r2 * uPar.w * mix(0.45, 1.0, sh) * (k > 1.5 && k < 2.5 ? (0.10 + base * 1.35) * 0.72 : mix(vec3(1.0), 0.45 + base, 0.55)); }',
    '  c *= uAmb; c = mix(c, uHot.rgb, uHot.a); o = vec4(hdr(c, 0.90) * uWl * (1.0 + uWp.y * ws * smoothstep(-0.05, 0.30, nl)), 1.0); }'].join('\n');
  var LVS = HEAD + SKIN + 'uniform vec4 uLn; uniform vec3 uCam; uniform float uFlipY; flat out vec3 vC;\nvoid main(){ mat4 m = model(); vec3 n = normalize(mat3(m) * aNor); vec3 b = (m * vec4(aPos, 1.0)).xyz; float d = uLn.w > 0.0 ? uLn.w : distance(b, uCam); float w = clamp(uLn.x * d, uLn.y, uLn.z) * aCol.a * 2.0; vec3 p = b + n * (w - 0.0011 * aCol.a * 2.0); p.y *= uFlipY; vC = aCol.rgb; gl_Position = uVP * vec4(p, 1.0); }';
  var LFS = HEAD + BY + 'flat in vec3 vC; out vec4 o; uniform float uFade, uExp, uDi, uSt; uniform vec3 uWl; void main(){ if (uDi < 0.99 && uDi < by4(gl_FragCoord.xy)) discard; vec3 y = max(mix(vec3(dot(vC, vec3(0.299, 0.587, 0.114))), vC, uSt), 0.0); y *= y; vec3 A = 2.51 - 2.43 * y, B = 0.03 - 0.59 * y; o = vec4((sqrt(B * B + 0.56 * y * A) - B) / (2.0 * A) * uWl, 1.0); }';
  var DVS = HEAD + SKIN + 'void main(){ gl_Position = aUV.y > 1.5 ? vec4(2.0, 2.0, 2.0, 1.0) : uVP * model() * vec4(aPos, 1.0); }';      // 模様の縦の位置が 1.5 より先 = 影を落とさない印
  var DFS = HEAD + 'out vec4 o; void main(){ o = vec4(1.0); }';

  KV.create = function (canvas, opt) {
    opt = opt || {};
    var gl = canvas.getContext('webgl2', { antialias: true, alpha: true, premultipliedAlpha: false, preserveDrawingBuffer: !!opt.keep });
    if (!gl) throw new Error('この端末では 3D（WebGL2）が使えません');
    gl.getExtension('EXT_color_buffer_float'); var AF = gl.getExtension('EXT_texture_filter_anisotropic');
    var K = { gl: gl, canvas: canvas, light: nrm([-0.42, 0.78, 0.62]), back: nrm([0.35, 0.55, -0.80]), rim: [1.0, 0.66, 0.74], back2: nrm([0.35, 0.55, -0.80]), rim2: [0, 0, 0], exp: 1, hot: [1, 1, 1, 0], target: null, lineK: 0.00135, nodes: [], prims: [], anims: {}, hide: {}, figs: {}, shown: [], cur: null, shadowOn: true, ready: false, shadowTex: null };
    function sh(t, s) { var x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(x) + '\n' + s.split('\n').map(function (l, i) { return (i + 1) + ': ' + l; }).join('\n').slice(0, 3000)); return x; }
    var ATT = ['aPos', 'aNor', 'aUV', 'aCol', 'aJ', 'aW'];
    K.prog = function (v, f) { var p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, v)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, f)); ATT.forEach(function (a, i) { gl.bindAttribLocation(p, i, a); }); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p)); var u = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); for (var i = 0; i < n; i++) { var q = gl.getActiveUniform(p, i).name; u[q] = gl.getUniformLocation(p, q); } return { p: p, u: u }; };
    var P = K.prog(VS, FS), PL = K.prog(LVS, LFS), PD = K.prog(DVS, DFS);
    var sT = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, sT); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, 4, 4); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
    var jT = null, white = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, white); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([255, 255, 255, 255]));
    K.texture = function (src, o) { o = o || {}; var t = o.tex || gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, o.clamp ? gl.CLAMP_TO_EDGE : gl.REPEAT); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, o.clamp ? gl.CLAMP_TO_EDGE : gl.REPEAT); if (AF) gl.texParameterf(gl.TEXTURE_2D, AF.TEXTURE_MAX_ANISOTROPY_EXT, 8); return t; };
    function vao(g, pr) {
      var a = gl.createVertexArray(); gl.bindVertexArray(a);
      [['POSITION', 0], ['NORMAL', 1], ['TEXCOORD_0', 2], ['COLOR_0', 3], ['JOINTS_0', 4], ['WEIGHTS_0', 5]].forEach(function (q) { var ai = pr.attributes[q[0]]; if (ai === undefined) { if (q[1] === 3) gl.vertexAttrib4f(3, 1, 1, 1, 1); if (q[1] === 4) gl.vertexAttribI4ui(4, 0, 0, 0, 0); return; } var A = g.accessors[ai]; if (!A.vbo) { A.vbo = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, A.vbo); gl.bufferData(gl.ARRAY_BUFFER, A.arr, gl.STATIC_DRAW); } gl.bindBuffer(gl.ARRAY_BUFFER, A.vbo); gl.enableVertexAttribArray(q[1]); if (q[1] === 4) gl.vertexAttribIPointer(4, 4, A.componentType, 0, 0); else gl.vertexAttribPointer(q[1], A.nc, A.componentType, !!A.normalized, 0, 0); });
      var I = g.accessors[pr.indices], b = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, b); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, I.arr, gl.STATIC_DRAW); gl.bindVertexArray(null); return { vao: a, n: I.count, t: I.componentType };
    }
    // ---- 人物ごとの入れもの。K.nodes・K.byName・K.anims などは、いつも「いま選んでいる人物」の物。K.use(名前) で切りかえる。K.shown の人物が描かれる ----
    var PER = ['g', 'nodes', 'byName', 'order', 'skin', 'jdata', 'prims', 'anims', 'tex', 'hide'];
    K.use = function (f) { if (typeof f === 'string') f = K.figs[f]; if (K.cur !== f) { PER.forEach(function (k) { K[k] = f[k]; }); K.cur = f; jT = f.jTs[0]; } return f; };
    // 置く場所：x, z と向き（度）
    K.place = function (f, x, z, yaw, y, lean, pit) { if (typeof f === 'string') f = K.figs[f]; var a = yaw || 0, c = Math.cos(a), s = Math.sin(a), l = lean || 0, p = pit || 0, cl = Math.cos(l), sl = Math.sin(l), cp = Math.cos(p), sp = Math.sin(p); f.x = x || 0; f.y = y || 0; f.z = z || 0; f.c = c; f.s = s; f.m = M.mul(new Float32Array([c, 0, -s, 0, 0, 1, 0, 0, s, 0, c, 0, f.x, f.y, f.z, 1]), M.mul(new Float32Array([1, 0, 0, 0, 0, cp, sp, 0, 0, -sp, cp, 0, 0, 0, 0, 1]), new Float32Array([cl, sl, 0, 0, -sl, cl, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]))); return f; };      // yaw・lean（右へ）・pit（前へ）はラジアン
    K.toWorld = function (f, p) { var m = f.m; return m ? [m[0] * p[0] + m[4] * p[1] + m[8] * p[2] + m[12], m[1] * p[0] + m[5] * p[1] + m[9] * p[2] + m[13], m[2] * p[0] + m[6] * p[1] + m[10] * p[2] + m[14]] : [p[0], p[1], p[2]]; };
    function turn(f, d) { return f.m ? [d[0] * f.c - d[2] * f.s, d[1], d[0] * f.s + d[2] * f.c] : d; }                                       // 世界の向き → 人物の座標
    K.turn = turn; K.view = function (cam, f) { if (!f.m) return cam; var o = {}; for (var k in cam) o[k] = cam[k]; o.vp = M.mul(cam.vp, f.m); o.eye = turn(f, [cam.eye[0] - f.x, cam.eye[1] - f.y, cam.eye[2] - f.z]); if (cam.fw) o.fw = turn(f, cam.fw); return o; };
    function jtex(n) { var t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA32F, n * 4, 1, 0, gl.RGBA, gl.FLOAT, null); [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER].forEach(function (f) { gl.texParameteri(gl.TEXTURE_2D, f, gl.NEAREST); }); return t; }
    K.load = function (ab, id) {
      var fg = { id: id || 'main', jTs: [], hide: {}, x: 0, y: 0, z: 0, c: 1, s: 0, m: null, amb: [1, 1, 1] }; K.cur = fg; K.hide = fg.hide; K.figs[fg.id] = fg;
      var g = ab.accessors ? ab : KV.unpack(ab); K.g = g; K.nodes = g.nodes.map(function (n, i) { return { i: i, name: n.name, t: (n.translation || [0, 0, 0]).slice(), r: (n.rotation || [0, 0, 0, 1]).slice(), s: (n.scale || [1, 1, 1]).slice(), t0: n.translation || [0, 0, 0], r0: n.rotation || [0, 0, 0, 1], s0: n.scale || [1, 1, 1], ch: n.children || [], mesh: n.mesh, skin: n.skin, w: M.id(), l: M.id() }; });
      K.byName = {}; K.nodes.forEach(function (n) { K.byName[n.name] = n; n.ch.forEach(function (c) { K.nodes[c].par = n; }); });
      K.order = []; (function walk(L) { L.forEach(function (i) { K.order.push(K.nodes[i]); walk(K.nodes[i].ch); }); })(g.scenes[g.scene || 0].nodes);
      K.skin = g.skins && g.skins[0]; if (K.skin) { K.skin.ibm = g.accessors[K.skin.inverseBindMatrices].arr; K.jdata = new Float32Array(K.skin.joints.length * 16); }
      jT = jtex(K.skin ? K.skin.joints.length : 1); fg.jTs = [jT];
      K.prims = []; K.nodes.forEach(function (n) { if (n.mesh === undefined) return; g.meshes[n.mesh].primitives.forEach(function (pr) { var m = g.materials[pr.material], x = m.extras || {}, v = pr.vao || (pr.vao = vao(g, pr)); K.prims.push({ node: n, vao: v.vao, n: v.n, t: v.t, m: m, x: x, two: !!m.doubleSided, line: !!x.line, skin: n.skin !== undefined, name: m.name, tx: m.pbrMetallicRoughness && m.pbrMetallicRoughness.baseColorTexture ? m.pbrMetallicRoughness.baseColorTexture.index : -1, nx: m.normalTexture ? m.normalTexture.index : -1, nk: m.normalTexture ? (x.bump === undefined ? 1 : x.bump) : 0 }); }); });
      K.anims = {}; (g.animations || []).forEach(function (a) { var ch = a.channels.map(function (c) { var s = a.samplers[c.sampler]; return { n: K.nodes[c.target.node], p: c.target.path, t: g.accessors[s.input].arr, v: g.accessors[s.output].arr, step: s.interpolation === 'STEP' }; }); var d = 0; ch.forEach(function (c) { d = Math.max(d, c.t[c.t.length - 1]); }); K.anims[a.name] = { name: a.name, ch: ch, dur: d, x: a.extras || {} }; });
      return Promise.all((g.images || []).map(function (im) { return createImageBitmap(im.blob, { premultiplyAlpha: 'none', colorSpaceConversion: 'none' }); })).then(function (bm) { K.cur = fg; jT = fg.jTs[0]; K.tex = (g.textures || []).map(function (t) { return K.texture(bm[t.source]); }); PER.forEach(function (k) { fg[k] = K[k]; }); K.rest(); K.update(); if (id === undefined) K.shown = [fg]; K.ready = true; return K; });
    };
    K.rest = function () { K.nodes.forEach(function (n) { for (var i = 0; i < 3; i++) { n.t[i] = n.t0[i]; n.s[i] = n.s0[i]; } for (i = 0; i < 4; i++) n.r[i] = n.r0[i]; }); };
    // 動き a の時刻 t を、いまの姿勢に重み w で混ぜる
    var tmp = [0, 0, 0, 1];
    K.sample = function (a, t, w) { w = w === undefined ? 1 : w; a.ch.forEach(function (c) { var T = c.t, n = T.length, lo = 0, hi = n - 1; if (t <= T[0]) hi = 0; else if (t >= T[n - 1]) lo = hi = n - 1; else { while (hi - lo > 1) { var md = (lo + hi) >> 1; if (T[md] <= t) lo = md; else hi = md; } } var f = hi > lo ? (t - T[lo]) / (T[hi] - T[lo]) : 0; if (c.step) f = 0; if (c.p === 'rotation') { slerp(c.v, lo * 4, c.v, hi * 4, f, tmp); if (w >= 1) for (var i = 0; i < 4; i++) c.n.r[i] = tmp[i]; else slerp(c.n.r, 0, tmp, 0, w, c.n.r); } else { var o = c.p === 'scale' ? c.n.s : c.n.t; for (i = 0; i < 3; i++) { var x = c.v[lo * 3 + i] + (c.v[hi * 3 + i] - c.v[lo * 3 + i]) * f; o[i] += (x - o[i]) * w; } } }); };
    K.update = function () {
      K.order.forEach(function (n) { M.trs(n.t, n.r, n.s, n.l); if (n.par) M.mul(n.par.w, n.l, n.w); else n.w.set(n.l); });
      if (!K.skin) return; var J = K.skin.joints, B = K.skin.parts || (K.skin.parts = J.map(function (_, i) { return [K.skin.ibm.subarray(i * 16, i * 16 + 16), K.jdata.subarray(i * 16, i * 16 + 16)]; })); for (var i = 0; i < J.length; i++) M.mul(K.nodes[J[i]].w, B[i][0], B[i][1]);
      gl.bindTexture(gl.TEXTURE_2D, jT); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, J.length * 4, 1, gl.RGBA, gl.FLOAT, K.jdata);
    };
    // 1 コマの中で何度も姿を変えて描くとき（残像）は、姿ごとに別の表を使う。同じ表を書きかえると、描き終える前に中身が変わって面がくずれる端末がある
    K.slot = function (i) { var L = K.cur.jTs; while (L.length <= i) L.push(jtex(K.skin.joints.length)); jT = L[i]; };
    K.head = function () { var h = K.byName.head; if (!h) return [[0, 0, 1], [1, 0, 0]]; return [nrm([h.w[8], h.w[9], h.w[10]]), nrm([h.w[0], h.w[1], h.w[2]])]; };
    function visible(p) { if (K.hide[p.name] || K.hide[p.node.name]) return false; var w = p.node.w; return p.skin || Math.abs(w[0]) + Math.abs(w[1]) + Math.abs(w[2]) > 0.01; }
    function setJ(u) { gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, jT); gl.uniform1i(u.uJT, 2); }
    K.moons = []; K.PD = PD;
    // いま選んでいる人物の形だけを、影の絵へ（プログラム PD と行列は、呼ぶ側が用意する）
    K.castPrims = function () { setJ(PD.u); K.prims.forEach(function (p) { if (p.line || p.x.noShadow || !visible(p)) return; gl.uniform1i(PD.u.uSkin, p.skin ? 1 : 0); gl.uniformMatrix4fv(PD.u.uM, false, p.node.w); gl.bindVertexArray(p.vao); gl.drawElements(gl.TRIANGLES, p.n, p.t, 0); }); };
    K.moonPass = function (i, L, c, R, deep, extra) {
      var N = K.moonN || 1024, q = K.moons[i]; if (!q) { q = K.moons[i] = { t: gl.createTexture(), b: gl.createFramebuffer(), vp: null }; gl.bindTexture(gl.TEXTURE_2D, q.t); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, N, N); [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]].forEach(function (z) { gl.texParameteri(gl.TEXTURE_2D, z[0], z[1]); }); gl.bindFramebuffer(gl.FRAMEBUFFER, q.b); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, q.t, 0); gl.drawBuffers([gl.NONE]); gl.readBuffer(gl.NONE); }
      var h = deep / 2, V = M.look([c[0] + L[0] * h, c[1] + L[1] * h, c[2] + L[2] * h], c, [0, 1, 0]), m = M.mul(M.ortho(R * 2, R * 2, 0.05, deep), V), sx = m[12] * N / 2, sy = m[13] * N / 2; m[12] += (Math.round(sx) - sx) * 2 / N; m[13] += (Math.round(sy) - sy) * 2 / N; q.vp = m;
      gl.disable(gl.SCISSOR_TEST); gl.bindFramebuffer(gl.FRAMEBUFFER, q.b); gl.viewport(0, 0, N, N); gl.depthMask(true); gl.clear(gl.DEPTH_BUFFER_BIT); gl.enable(gl.DEPTH_TEST); gl.disable(gl.CULL_FACE); gl.disable(gl.BLEND); gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(2, 3); gl.useProgram(PD.p); gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, jT || white); gl.uniform1i(PD.u.uJT, 2);
      K.shown.forEach(function (f) { K.use(f); gl.uniformMatrix4fv(PD.u.uVP, false, M.mul(m, f.m)); setJ(PD.u); K.prims.forEach(function (p) { if (p.line || p.x.noShadow || !visible(p)) return; gl.uniform1i(PD.u.uSkin, p.skin ? 1 : 0); gl.uniformMatrix4fv(PD.u.uM, false, p.node.w); gl.bindVertexArray(p.vao); gl.drawElements(gl.TRIANGLES, p.n, p.t, 0); }); });
      if (extra) extra(m); gl.bindVertexArray(null); gl.disable(gl.POLYGON_OFFSET_FILL); gl.bindFramebuffer(gl.FRAMEBUFFER, K.target); return q;
    };
    // cam: { eye, vp, orthoH(平行投影のときの 1px の長さ) }
    K.draw = function (cam, o) { K.shown.forEach(function (f) { K.use(f); one(K.view(cam, f), o || {}, f); }); };
    K.sat = 1; K.world = { l: [1, 1, 1], out: 0, patch: 0, tex: null, vp: null, px: 0.0004 };
    K.one = one; function one(cam, o, f) {
      var fy = 1, mir = o.mirror ? -1 : 1, fade = o.fade === undefined ? 1 : o.fade, H = K.head(); gl.enable(gl.DEPTH_TEST); gl.depthMask(true);
      gl.useProgram(P.p); var u = P.u; gl.uniformMatrix4fv(u.uVP, false, cam.vp); gl.uniformMatrix4fv(u.uLVP, false, f.sh ? f.sh.loc || M.mul(f.sh.vp, f.m) : M.id()); var W = f.world || K.world; gl.uniform1f(u.uSt, K.sat); gl.uniform3fv(u.uWl, W.l); gl.uniform4f(u.uWp, W.out, W.patch, W.tex ? 1 : 0, W.px); gl.uniformMatrix4fv(u.uWm, false, W.tex ? M.mul(W.vp, f.m) : M.id()); gl.activeTexture(gl.TEXTURE7); gl.bindTexture(gl.TEXTURE_2D, W.tex || sT); gl.uniform1i(u.uWs, 7); gl.uniform3fv(u.uL, turn(f, K.light)); gl.uniform3fv(u.uCam, cam.eye); gl.uniform3fv(u.uRim, K.rim); gl.uniform1f(u.uFlipY, fy); gl.uniform1f(u.uFade, fade); gl.uniform1f(u.uDi, f.di === undefined || o.mirror ? 1 : f.di); gl.uniform1f(u.uExp, (o.exp || 1) * K.exp); gl.uniform3fv(u.uFwd, H[0]); gl.uniform3fv(u.uRt, H[1]); setJ(u); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, f.sh ? f.sh.t : sT); gl.uniform1i(u.uSh, 1); gl.uniform1f(u.uShOn, K.shadowOn && f.sh ? 1 : 0); gl.uniform1i(u.uNT, 4); gl.uniform3fv(u.uB, turn(f, K.back)); gl.uniform4fv(u.uHot, f.hot || o.hot || K.hot); gl.uniform3fv(u.uB2, turn(f, K.back2)); gl.uniform3fv(u.uRim2, K.rim2); gl.uniform3fv(u.uAmb, f.amb); gl.activeTexture(gl.TEXTURE0); gl.uniform1i(u.uT, 0);
      var each = function (p) { var x = p.x; gl.uniform1f(u.uBl, x.blend ? 1 : 0); gl.uniform1i(u.uSkin, p.skin ? 1 : 0); gl.uniformMatrix4fv(u.uM, false, p.node.w); gl.uniform3fv(u.uShade, x.shade || [0.66, 0.56, 0.72]); gl.uniform3fv(u.uTint, x.tint || [1, 1, 1]); gl.uniform4f(u.uPar, x.kind || 0, x.edge === undefined ? 0.5 : x.edge, x.soft || 0.035, x.rim === undefined ? 0.6 : x.rim); gl.uniform1f(u.uFace, x.face || 0); gl.uniform3fv(u.uTerm, x.term || x.shade || [0.8, 0.6, 0.7]); gl.uniform3fv(u.uSheen, x.sheen || [0, 0, 0]); gl.uniform3fv(u.uHi, x.hi || [0, 0, 0]); gl.uniform3fv(u.uHi2, x.hi2 || [0, 0, 0]); gl.uniform3fv(u.uTip, x.tip || [0, 0, 0]); gl.uniform1f(u.uNk, p.nx >= 0 && K.bump !== false ? p.nk : 0); gl.activeTexture(gl.TEXTURE4); gl.bindTexture(gl.TEXTURE_2D, p.nx >= 0 ? K.tex[p.nx] : white); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, p.over || (p.tx >= 0 ? K.tex[p.tx] : white)); if (p.two) { gl.disable(gl.CULL_FACE); gl.frontFace(mir < 0 ? gl.CW : gl.CCW); } else { gl.enable(gl.CULL_FACE); gl.frontFace(mir < 0 ? gl.CW : gl.CCW); gl.cullFace(gl.BACK); } gl.bindVertexArray(p.vao); gl.drawElements(gl.TRIANGLES, p.n, p.t, 0); }; K.prims.forEach(function (p) { if (!p.line && !p.x.blend && visible(p)) each(p); });
      if (o.lines !== false) {
        gl.useProgram(PL.p); u = PL.u; gl.uniformMatrix4fv(u.uVP, false, cam.vp); gl.uniform3fv(u.uCam, cam.eye); gl.uniform1f(u.uFlipY, fy); gl.uniform1f(u.uFade, fade); gl.uniform1f(u.uDi, f.di === undefined || o.mirror ? 1 : f.di); gl.uniform1f(u.uSt, K.sat); gl.uniform3fv(u.uWl, W.l); gl.uniform4f(u.uLn, K.lineK, 0.0004, 0.0042, cam.dist || 0); setJ(u); gl.enable(gl.CULL_FACE); gl.frontFace(mir < 0 ? gl.CW : gl.CCW);
        K.prims.forEach(function (p) { if (!p.line || !visible(p)) return; gl.uniform1i(u.uSkin, p.skin ? 1 : 0); gl.uniformMatrix4fv(u.uM, false, p.node.w); gl.bindVertexArray(p.vao); gl.drawElements(gl.TRIANGLES, p.n, p.t, 0); });
      }
      // 光の面（重ねて明るくする）
      var bl = K.prims.filter(function (p) { return p.x.blend && visible(p); }); if (bl.length) { var was = gl.isEnabled(gl.BLEND); gl.useProgram(P.p); u = P.u; gl.activeTexture(gl.TEXTURE0); gl.enable(gl.BLEND); gl.blendFuncSeparate(gl.ONE, gl.ONE_MINUS_SRC_ALPHA, o.keepAlpha ? gl.ONE : gl.ZERO, o.keepAlpha ? gl.ONE_MINUS_SRC_ALPHA : gl.ONE); gl.depthMask(false); bl.forEach(each); gl.depthMask(true); gl.disable(gl.BLEND); }
      gl.disable(gl.CULL_FACE); gl.frontFace(gl.CCW); gl.bindVertexArray(null);
    }
    // 残像用：いまの姿の、ふちの光だけ。o: { a 濃さ, c0 中の色, c1 ふちの色 }
    var PS = null; K.silh = function (cam, o) {
      if (!PS) PS = K.prog(VS, HEAD + 'in vec3 vP, vN; in vec2 vUV; in vec4 vC; out vec4 o; uniform vec3 uCam, uC0, uC1; uniform float uA; void main(){ float r = 1.0 - abs(dot(normalize(vN), normalize(uCam - vP))); o = vec4(mix(uC0, uC1, smoothstep(0.25, 0.90, r)) * (0.50 + 1.4 * r * r) * uA, uA * (0.30 + 0.45 * r)); }');
      gl.useProgram(PS.p); var u = PS.u; gl.uniformMatrix4fv(u.uVP, false, cam.vp); gl.uniform1f(u.uFlipY, 1); gl.uniform3fv(u.uCam, cam.eye); gl.uniform3fv(u.uC0, o.c0); gl.uniform3fv(u.uC1, o.c1); gl.uniform1f(u.uA, o.a); setJ(u); gl.disable(gl.CULL_FACE);
      K.prims.forEach(function (p) { if (p.line || p.x.blend || !visible(p)) return; gl.uniform1i(u.uSkin, p.skin ? 1 : 0); gl.uniformMatrix4fv(u.uM, false, p.node.w); gl.bindVertexArray(p.vao); gl.drawElements(gl.TRIANGLES, p.n, p.t, 0); }); gl.bindVertexArray(null);
    };
    // ---- 仕上げ：いったん明るさの幅の広い絵に描き、明るい所をにじませてから画面へ ----
    var FX = { ok: false, w: 0, h: 0, a: -1 }; K.fx = FX; FX.ok = !!gl.getExtension('EXT_color_buffer_float') && opt.hdr !== false; gl.getExtension('OES_texture_float_linear'); gl.getExtension('OES_texture_half_float_linear');
    var QV = HEAD + 'in vec3 aPos; out vec2 vT; void main(){ vT = aPos.xy * 0.5 + 0.5; gl_Position = vec4(aPos.xy, 0.0, 1.0); }', quad = gl.createVertexArray(); gl.bindVertexArray(quad); { var qb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, qb); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 0, 0); } gl.bindVertexArray(null); K.quad = quad; K.QV = QV;
    return K;
  };
})();

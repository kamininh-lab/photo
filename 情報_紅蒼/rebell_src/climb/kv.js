// 広場の表示エンジン（WebGL2。外の部品は使わない）。「紅と蒼」第 2 版の見て回せるページの物に、広場で要る物（景色の奥ゆき・ふたつの月・床の映りこみ・網目のすかし・粗い面の表）を足した。GLB を読み、セルルック（平らな色・はっきり 2 段の影・線画・ふちの光）で描く。
(function () {
  'use strict';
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
  var SKIN = 'in vec3 aPos; in vec3 aNor; in vec2 aUV; in vec4 aCol; in uvec4 aJ; in vec4 aW; in vec4 aG;\nuniform mat4 uVP, uM; uniform sampler2D uJT; uniform int uSkin;\n' +
    'mat4 jm(uint i){ int x = int(i) * 4; return mat4(texelFetch(uJT, ivec2(x, 0), 0), texelFetch(uJT, ivec2(x + 1, 0), 0), texelFetch(uJT, ivec2(x + 2, 0), 0), texelFetch(uJT, ivec2(x + 3, 0), 0)); }\n' +
    'mat4 model(){ if (uSkin == 0) return uM; return jm(aJ.x) * aW.x + jm(aJ.y) * aW.y + jm(aJ.z) * aW.z + jm(aJ.w) * aW.w; }\n';
  var VS = HEAD + SKIN + 'uniform float uFlipY, uOb; uniform vec3 uCam; out vec3 vP, vN; out vec2 vUV; out vec4 vC; flat out vec4 vG;\nvoid main(){ mat4 m = model(); vec4 p = m * vec4(aPos, 1.0); p.y *= uFlipY; vP = p.xyz; vN = mat3(m) * aNor; vN.y *= uFlipY; vUV = aUV; vC = aCol; vG = aG; vec3 q = uCam - vP; p.xyz += q * (aG.w * uOb / max(length(q), 0.01)); gl_Position = uVP * p; }';
  // 細い毛（模様のいちばん右の列）は、輪かくの近くだけ。面のほうへ来るほど細くなって消える
  var WISP = 'bool wisp(vec2 uv, float nv){ return uv.x > 0.8 && abs(uv.x * 5.0 - 4.5) * 2.4 > 1.0 - smoothstep(0.26, 0.66, nv); }\n';
  var FS = HEAD + WISP + [
    'in vec3 vP, vN; in vec2 vUV; in vec4 vC; flat in vec4 vG; out vec4 o;',
    'uniform sampler2D uT; uniform sampler2DShadow uSh, uSh2; uniform mat4 uLVP, uHVP; uniform vec3 uL, uLh, uB, uCam, uS1, uS2, uTint, uHi, uInk, uHc; uniform vec4 uPar; uniform float uShOn, uFace, uFade; uniform vec3 uFwd, uRt, uUp; uniform float uFw, uExp, uBl, uDi; uniform vec4 uHot, uRing; uniform vec3 uAmb; uniform vec2 uSp;', BY,
    // uPar: x = 種類（0 布 1 肌 2 髪 3 金 4 つやのある黒 5 光る 6 銀 7 革 8 刃）, y = 1 影の境目, z = 2 影までの差, w = くぼみ（点の色）の効き
    'float aa(float e, float v){ float w = clamp(fwidth(v) * 0.75, 0.0012, 0.05); return smoothstep(e - w, e + w, v); }',
    'float cut(float s){ float w = clamp(fwidth(s) * 0.7, 0.05, 0.40); return smoothstep(0.5 - w, 0.5 + w, s); }',
    'float pcf(sampler2DShadow S, mat4 M, vec3 p, float r, float px, float b){ vec4 q = M * vec4(p, 1.0); vec3 c = q.xyz / q.w * 0.5 + 0.5; if (c.x < 0.0 || c.x > 1.0 || c.y < 0.0 || c.y > 1.0 || c.z > 1.0) return 1.0; float s = 0.0, w = 0.0; for (int i = -1; i <= 1; i++) for (int j = -1; j <= 1; j++) { float k = 1.0 - 0.22 * float(i * i + j * j); s += k * texture(S, vec3(c.xy + vec2(i, j) * px * r * 1.7, c.z - b)); w += k; } return s / w; }',
    'float hash(float n){ return fract(sin(n * 127.1) * 43758.5453); }',
    'float tri(float x){ return abs(fract(x) - 0.5) * 2.0; }',
    'void main(){',
    // 顔の絵は、見下ろすと まゆと目じりが上がって（うつむくと怒って見える）、見上げると下がって見える。頭の丸みのぶんだけ絵をずらして、描いたとおりの表情に見せる（uFw = K.faceW。まん中は動かない）
    '  vec2 tu = vUV; if (uFace > 0.5 && uFace < 1.5) { float fx = tu.x - 0.5; tu.y -= uFw * (sqrt(fx * fx + 0.00265) - 0.0515); }',
    '  vec4 tx = texture(uT, tu); if (tx.a < 0.4 || (uDi < 0.99 && uDi < by4(gl_FragCoord.xy))) discard; float k = uPar.x; vec3 vc = clamp(vC.rgb, 0.0, 1.0); float ao = vc.g, a0 = ao; bool skn = k > 0.5 && k < 1.5; if (skn) ao = max(ao, 0.70); vec3 base = tx.rgb * uTint;',
    '  if (k > 4.5 && k < 5.5) { vec3 g = tx.rgb * uTint * vC.rgb * uExp; o = vec4(g * 1.6, uFade); if (uBl > 0.5) { float a = uFade * vC.a; o = vec4(g * a * 2.1, a * 0.55); } return; }',
    '  vec3 N = normalize(vN), G; vec3 Vw = normalize(uCam - vP); if (!gl_FrontFacing) N = -N; G = N; bool hair = k > 1.5 && k < 2.5, face = uFace > 0.5;',
    '  if (hair && wisp(vUV, dot(G, Vw))) discard;',
    '  vec3 L = face ? uLh : uL; float hl, sh = 1.0;',
    // 顔：頭を丸い玉とみなして、横から光が来たときだけ、なめらかな影の線を出す。髪の落ち影は、頭だけの細かい影の絵から
    '  if (face) { vec3 q = normalize(vP - uHc); float kf = smoothstep(-0.052, 0.004, dot(vP - uHc, uFwd)); N = normalize(mix(N, q, mix(0.45, 0.86, kf))); hl = dot(N, L) * 0.5 + 0.5 + mix(0.10, 0.19, kf); if (uShOn > 0.5) sh = cut(max(pcf(uSh2, uHVP, vP + G * 0.0012 + uFwd * 0.0016, 1.5, uSp.y, 0.0006), 1.0 - smoothstep(0.30, 0.62, dot(q, uFwd)))); }',
    // 髪どうしの落ち影は付けない（影の段は、房ごとの明るさで決めてある）
    '  else if (hair) hl = dot(N, L) * 0.5 + 0.5;',
    '  else { hl = dot(N, L) * 0.5 + 0.5; if (uShOn > 0.5) sh = cut(pcf(uSh, uLVP, vP + G * 0.0052 + L * 0.0040, uSp.x > 0.0008 ? 0.62 : 0.9, uSp.x, 0.0012)); }',
    // 髪だけは、点の色で影の段を決める（0.66 より下 = 1 影、0.36 より下 = 2 影、0.16 より下 = 線の色）
    '  float x = hl + (hair ? 0.0 : (ao - 1.0) * uPar.w), ln = aa(uPar.y, x), lit = min(ln, sh), l2 = aa(uPar.y - uPar.z, hl + (hair ? 0.0 : (ao - 1.0) * uPar.w * 1.55)); if (skn || k < 0.5 || (k > 6.5 && k < 7.5)) { lit = min(lit, aa(0.55, a0)); l2 = min(l2, aa(0.30, a0)); } if (hair) { lit = min(lit, aa(0.66, ao)); l2 = min(l2, aa(0.36, ao)); lit = min(lit, l2); l2 = ao < 0.36 ? 0.0 : 1.0; }',
    // 目（青・紫の所と、白い光）は影にしない
    '  if (face && uFace < 1.5) { float iris = smoothstep(0.10, 0.22, tx.b - tx.g) + smoothstep(0.985, 0.998, tx.g) * 0.9; lit = max(lit, min(iris, 1.0)); }',
    '  vec3 c = mix(base * uS1, base, lit); c = mix(base * uS2, c, max(l2, lit));',
    '  if (k < 0.5) c = mix(c, min(base * uHi, vec3(1.0)), (1.0 - aa(0.5, vc.r)) * lit);',
    '  float nv = max(dot(N, Vw), 0.0); vec3 H = normalize(L + Vw), R = reflect(-Vw, N); float nh = max(dot(N, H), 0.0), ry = R.y * 0.5 + 0.5;',
    // 金・銀：映りこみを 4 段の平らな色に
    '  if ((k > 2.5 && k < 3.5) || (k > 5.5 && k < 6.5)) { float g = ry + 0.24 * dot(R, uL) + 0.06 * dot(R, uRt) + (ao - 1.0) * 0.45; vec3 m = mix(uS2, uS1, aa(0.16, g)); m = mix(m, vec3(1.0), aa(0.36, g)); m = mix(m, uS1, aa(0.50, g) * (1.0 - aa(0.57, g))); vec3 q = base * m; q = mix(q, uHi, aa(0.80, g)); c = mix(q * mix(vec3(1.0), uS1 * 1.15, 0.55), q, max(sh, 0.0)); }',
    // つやのある黒・革：決まった形の、平らな光
    '  if (k > 3.5 && k < 4.5) { float s = aa(0.955, nh) + aa(0.62, ry) * (1.0 - aa(0.74, ry)) * 0.55; c = mix(c, uHi, min(s, 1.0) * mix(0.25, 1.0, lit)); }',
    '  if (k > 6.5 && k < 7.5) c = mix(c, uHi, (1.0 - aa(0.5, vc.r)) * lit);',
    // 刃：ななめに走る、2 本の光の帯
    '  if (k > 7.5) { float q = fract(vUV.x * 2.2 + vUV.y * 0.30 + dot(Vw, vec3(0.55, 0.75, 0.35)) * 0.9 + dot(N, uL) * 0.22), b = aa(0.02, q) * (1.0 - aa(0.22, q)) + aa(0.28, q) * (1.0 - aa(0.33, q)); c = mix(c, uHi, b * 0.85 * mix(0.35, 1.0, lit)); }',
    // 髪のつや：毛の流れに直角な帯を、房ごとに ぎざぎざに切った、平らな明るい色
    '  if (hair && vUV.x < 0.8) { float id = vG.x * 255.0 + vG.y * 65280.0, r1 = hash(id + 0.5), r2 = hash(id + 7.3), r3 = hash(id + 3.1), u = fract(vUV.x * 5.0) - 0.5; vec3 n0 = normalize(vP - (uHc + uUp * 0.022 - uFwd * 0.029));',
    '    float e = dot(n0, uUp) - uRing.x - (r2 - 0.5) * 0.045, q = u * uRing.w + r1 * 3.0, t1 = tri(q), t2 = tri(q * 1.63 + r2), t3 = tri(q * 2.9 + r3), um = abs(u - (r1 - 0.5) * 0.36) * (2.1 + r3), bd = 1.0 - smoothstep(0.55, 1.0, um);',
    '    float up = bd * (uRing.z + uRing.y * (0.75 * pow(t1, 2.4) + 0.40 * pow(t3, 2.0))), dn = bd * (uRing.z + uRing.y * (0.90 * pow(1.0 - t1, 2.4) + 0.45 * pow(t2, 2.6))), w = fwidth(e) * 0.8 + 0.010;',
    '    float h = smoothstep(-dn - w * 0.4, -dn + w, e) * (1.0 - smoothstep(up - w, up + w * 0.4, e)) * step(0.01, bd); c = mix(c, uHi, h * (0.55 + 0.45 * r2) * step(0.16, r3) * smoothstep(-0.45, -0.05, dot(n0, uFwd)) * aa(0.30, dot(n0, Vw)) * aa(0.80, min(ao, vc.b)) * lit); }',
    // くぼみのいちばん奥は、線の色
    '  if (!face) c = mix(uInk, c, aa(0.16, a0));',
    '  c *= uAmb; c = mix(c, uHot.rgb, uHot.a); c *= uExp; o = vec4(c, uFade); }'].join('\n');
  // 線画と ふちの光のための絵：R = 部品の番号（蒼は負の数。髪は 0.5 を足す。景色と空は 0）、G = 奥ゆき（m）、B = 線の濃さ、A = ふちの光の強さ
  var IVS = HEAD + SKIN + 'uniform vec4 uDr; uniform vec3 uCam; uniform float uIb, uOb; flat out vec4 vG; out float vD; out vec2 vUV; out vec3 vN, vV;\nvoid main(){ mat4 m = model(); vec4 p = m * vec4(aPos, 1.0); vG = aG; vD = dot(uDr, p); vUV = aUV; vN = mat3(m) * aNor; vV = uCam - p.xyz; p.xyz += vV * (aG.w * uOb / max(length(vV), 0.01)); gl_Position = uVP * p; }';
  var IFS = HEAD + WISP + BY + 'flat in vec4 vG; in float vD; in vec2 vUV; in vec3 vN, vV; out vec4 o; uniform float uIb, uKd, uDi, uIs; uniform vec2 uKk; void main(){ if (uDi < 0.99 && uDi < by4(gl_FragCoord.xy / uIs)) discard; if (uKd > 1.5 && uKd < 2.5 && wisp(vUV, abs(dot(normalize(vN), normalize(vV))))) discard; bool h = uKd > 1.5 && uKd < 2.5; float id = floor(vG.x * 255.0 + 0.5) + floor(vG.y * 255.0 + 0.5) * 256.0; o = vec4((id + (h ? 1.5 : 1.0)) * uIb, vD, vG.z * uKk.x, (h ? 1.0 : vG.w) * uKk.y); }';
  var LVS = HEAD + SKIN + 'uniform vec4 uLn; uniform vec3 uCam; uniform float uFlipY; flat out vec3 vC; out float vF;\nvoid main(){ mat4 m = model(); vec3 n = normalize(mat3(m) * aNor); vec3 b = (m * vec4(aPos, 1.0)).xyz; vF = dot(n, normalize(uCam - b)); float d = uLn.w > 0.0 ? uLn.w : distance(b, uCam); float w = clamp(uLn.x * d, uLn.y, uLn.z) * aCol.a * 2.0; vec3 p = b + n * (w - 0.0011 * aCol.a * 2.0); p.y *= uFlipY; vC = aCol.rgb; gl_Position = uVP * vec4(p, 1.0); }';
  // 輪かく線は「裏返しの面」なので、見る人のほうを向くはずがない。布が強くひねれて裏返った所だけ、表へ出て黒い点になるので、そこは描かない
  var LFS = HEAD + BY + 'flat in vec3 vC; in float vF; out vec4 o; uniform float uFade, uExp, uLf, uDi; void main(){ if (vF > uLf || (uDi < 0.99 && uDi < by4(gl_FragCoord.xy))) discard; o = vec4(vC * uExp, uFade); }';
  var DVS = HEAD + SKIN + 'void main(){ gl_Position = aUV.y > 1.5 ? vec4(2.0, 2.0, 2.0, 1.0) : uVP * model() * vec4(aPos, 1.0); }';      // 模様の縦の位置が 1.5 より先 = 影を落とさない印
  var DFS = HEAD + 'out vec4 o; void main(){ o = vec4(1.0); }';

  KV.create = function (canvas, opt) {
    opt = opt || {};
    var gl = canvas.getContext('webgl2', { antialias: true, alpha: true, premultipliedAlpha: false, preserveDrawingBuffer: !!opt.keep });
    if (!gl) throw new Error('この端末では 3D（WebGL2）が使えません');
    gl.getExtension('EXT_color_buffer_float'); var AF = gl.getExtension('EXT_texture_filter_anisotropic');
    var K = { gl: gl, canvas: canvas, light: nrm([-0.42, 0.78, 0.62]), back: nrm([0.35, 0.55, -0.80]), rim: [1.0, 0.86, 0.80], back2: nrm([0.35, 0.55, -0.80]), rim2: [0, 0, 0], rimK: 0.75, rimK2: 0, ink: 0.92, exp: 1, hot: [1, 1, 1, 0], target: null, lineK: 0.00135, nodes: [], prims: [], anims: {}, hide: {}, figs: {}, shown: [], cur: null, shadowOn: true, ready: false };
    function sh(t, s) { var x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(x) + '\n' + s.split('\n').map(function (l, i) { return (i + 1) + ': ' + l; }).join('\n').slice(0, 3000)); return x; }
    var ATT = ['aPos', 'aNor', 'aUV', 'aCol', 'aJ', 'aW', 'aG'];
    K.prog = function (v, f) { var p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, v)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, f)); ATT.forEach(function (a, i) { gl.bindAttribLocation(p, i, a); }); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p)); var u = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); for (var i = 0; i < n; i++) { var q = gl.getActiveUniform(p, i).name; u[q] = gl.getUniformLocation(p, q); } return { p: p, u: u }; };
    var P = K.prog(VS, FS), PL = K.prog(LVS, LFS), PD = K.prog(DVS, DFS), PI = K.prog(IVS, IFS);
    var SN = opt.shadow || 2048, sT = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, sT); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, 4, 4); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE);      // 影の絵がまだないときの代わり
    var HN = opt.head || 1536; function headMap(n) { var t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, n || HN, n || HN); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); var b = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, b); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, t, 0); gl.drawBuffers([gl.NONE]); gl.bindFramebuffer(gl.FRAMEBUFFER, null); return { t: t, b: b }; }
    // 頭にあたる光：横の向きは、顔の正面から左右 50 度までにおさめ、高さはいつも少し上から（どの向きでも、前髪の影がきれいに落ちる）
    function headLight(f) { var h = K.byName.head; if (!h) return null; var w = h.w, l = turn(f, K.light), s = Math.hypot(w[0], w[1], w[2]) || 1, X = [w[0] / s, w[1] / s, w[2] / s], Y = [w[4] / s, w[5] / s, w[6] / s], Z = [w[8] / s, w[9] / s, w[10] / s], a = Math.atan2(dt(l, X), dt(l, Z)), A = 0.87; a = Math.max(-A, Math.min(A, Math.abs(a) > 1.9 ? (a > 0 ? 1 : -1) * A * (3.1416 - Math.abs(a)) / 1.2416 : a)); var e = 0.84, c = Math.cos(e), v = [Math.sin(a) * c, Math.sin(e), Math.cos(a) * c]; function mk(p) { return [0, 1, 2].map(function (i) { return X[i] * p[0] + Y[i] * p[1] + Z[i] * p[2]; }); } var o = mk([0, 0.115 * s, 0.004 * s]); var as = a * 0.18, es = 0.20, ce = Math.cos(es); return { L: nrm(mk(v)), S: nrm(mk([Math.sin(as) * ce, Math.sin(es), Math.cos(as) * ce])), F: Z, c: [w[12] + o[0], w[13] + o[1], w[14] + o[2]], up: Y, s: s }; }
    var NOVP = new Float32Array([0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 9, 9, 9, 1]), jT = null, white = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, white); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([255, 255, 255, 255]));
    K.texture = function (src, o) { o = o || {}; var t = o.tex || gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, o.clamp ? gl.CLAMP_TO_EDGE : gl.REPEAT); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, o.clamp ? gl.CLAMP_TO_EDGE : gl.REPEAT); if (AF) gl.texParameterf(gl.TEXTURE_2D, AF.TEXTURE_MAX_ANISOTROPY_EXT, 8); return t; };
    // 1 束の面。extras の lod・sil は、点を使いまわす粗い面の番号の表（lod = 床の映りこみ・残像、sil = 影）
    function vao(g, pr) {
      var X = pr.extras || {}, r = one1(pr.indices); r.lod = X.lod === undefined ? r : one1(X.lod); r.sil = X.sil === undefined ? r : one1(X.sil); return r;
      function one1(ix) {
        var a = gl.createVertexArray(); gl.bindVertexArray(a);
        [['POSITION', 0], ['NORMAL', 1], ['TEXCOORD_0', 2], ['COLOR_0', 3], ['JOINTS_0', 4], ['WEIGHTS_0', 5], ['_GID', 6]].forEach(function (q) { var ai = pr.attributes[q[0]]; if (ai === undefined) { if (q[1] === 6) gl.vertexAttrib4f(6, 0, 0, 1, 1); if (q[1] === 3) gl.vertexAttrib4f(3, 1, 1, 1, 1); if (q[1] === 4) gl.vertexAttribI4ui(4, 0, 0, 0, 0); return; } var A = g.accessors[ai]; if (!A.vbo) { A.vbo = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, A.vbo); gl.bufferData(gl.ARRAY_BUFFER, A.arr, gl.STATIC_DRAW); } gl.bindBuffer(gl.ARRAY_BUFFER, A.vbo); gl.enableVertexAttribArray(q[1]); if (q[1] === 4) gl.vertexAttribIPointer(4, 4, A.componentType, 0, 0); else gl.vertexAttribPointer(q[1], A.nc, A.componentType, !!A.normalized, 0, 0); });
        var I = g.accessors[ix], b = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, b); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, I.arr, gl.STATIC_DRAW); gl.bindVertexArray(null); return { vao: a, n: I.count, t: I.componentType };
      }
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
      K.prims = []; K.nodes.forEach(function (n) { if (n.mesh === undefined) return; g.meshes[n.mesh].primitives.forEach(function (pr) { var m = g.materials[pr.material], x = m.extras || {}, v = pr.vao || (pr.vao = vao(g, pr)); K.prims.push({ node: n, vao: v.vao, n: v.n, t: v.t, lod: v.lod, sil: v.sil, m: m, x: x, two: !!m.doubleSided, line: !!x.line, skin: n.skin !== undefined, name: m.name, tx: m.pbrMetallicRoughness && m.pbrMetallicRoughness.baseColorTexture ? m.pbrMetallicRoughness.baseColorTexture.index : -1, nx: m.normalTexture ? m.normalTexture.index : -1, nk: m.normalTexture ? (x.bump === undefined ? 1 : x.bump) : 0 }); }); });
      fg.reach = reach(g); K.anims = {}; (g.animations || []).forEach(function (a) { var ch = a.channels.map(function (c) { var s = a.samplers[c.sampler]; return { n: K.nodes[c.target.node], p: c.target.path, t: g.accessors[s.input].arr, v: g.accessors[s.output].arr, step: s.interpolation === 'STEP' }; }); var d = 0; ch.forEach(function (c) { d = Math.max(d, c.t[c.t.length - 1]); }); K.anims[a.name] = { name: a.name, ch: ch, dur: d, x: a.extras || {} }; });
      return Promise.all((g.images || []).map(function (im) { return createImageBitmap(im.blob, { premultiplyAlpha: 'none', colorSpaceConversion: 'none' }); })).then(function (bm) { K.cur = fg; jT = fg.jTs[0]; K.tex = (g.textures || []).map(function (t) { return K.texture(bm[t.source]); }); PER.forEach(function (k) { fg[k] = K[k]; }); K.rest(); K.update(); if (id === undefined) K.shown = [fg]; K.ready = true; return K; });
    };
    // 写る四角を求めるための、点の届く広さ：骨ごとに、その骨で動く点がぜんぶ入る箱の 8 すみ（骨の座標）。骨で動かない部品（武器など）も同じ
    function reach(g) {
      var B = [], R = K.skin ? K.skin.joints.map(function () { return [9e9, 9e9, 9e9, -9e9, -9e9, -9e9]; }) : []; function eight(a, b) { var C = []; for (var i = 0; i < 8; i++) C.push([i & 1 ? a[0] : b[0], i & 2 ? a[1] : b[1], i & 4 ? a[2] : b[2]]); return C; } K.nodes.forEach(function (n) { if (n.mesh === undefined) return; g.meshes[n.mesh].primitives.forEach(function (pr) {
        var P = g.accessors[pr.attributes.POSITION].arr, i, k; if (n.skin === undefined) { var a = [9e9, 9e9, 9e9], b = [-9e9, -9e9, -9e9]; for (i = 0; i < P.length; i++) { k = i % 3; if (P[i] < a[k]) a[k] = P[i]; if (P[i] > b[k]) b[k] = P[i]; } B.push({ n: n, c: eight(a, b), name: g.materials[pr.material].name }); return; }
        var J = g.accessors[pr.attributes.JOINTS_0].arr, W = g.accessors[pr.attributes.WEIGHTS_0].arr, I = K.skin.ibm; for (i = 0; i < J.length; i++) { if (!W[i]) continue; var v = (i >> 2) * 3, x = P[v], y = P[v + 1], z = P[v + 2], m = J[i] * 16, X = I[m] * x + I[m + 4] * y + I[m + 8] * z + I[m + 12], Y = I[m + 1] * x + I[m + 5] * y + I[m + 9] * z + I[m + 13], Z = I[m + 2] * x + I[m + 6] * y + I[m + 10] * z + I[m + 14], q = R[J[i]]; if (X < q[0]) q[0] = X; if (Y < q[1]) q[1] = Y; if (Z < q[2]) q[2] = Z; if (X > q[3]) q[3] = X; if (Y > q[4]) q[4] = Y; if (Z > q[5]) q[5] = Z; }
      }); }); R.forEach(function (q, i) { if (q[0] < q[3] + 1e-9) B.push({ n: K.nodes[K.skin.joints[i]], c: eight(q, q.slice(3)), name: '' }); }); return B;
    }
    var MB = new Float32Array(16);
    // いま選んでいる人が写る四角（−1〜1。vp は人物の座標から）。すぐ目の前をまたぐときは null = 画面全体
    function bounds(f, v) {
      var x0 = 9, y0 = 9, x1 = -9, y1 = -9, Q = f.reach, m = MB, i, j; for (i = 0; i < Q.length; i++) {
        var bk = 0, q = Q[i], w = q.n.w; if (q.name && (K.hide[q.name] || K.hide[q.n.name]) || Math.abs(w[0]) + Math.abs(w[1]) + Math.abs(w[2]) <= 0.01) continue; M.mul(v, w, m);
        for (j = 0; j < 8; j++) { var p = q.c[j], a = p[0], b = p[1], c = p[2], d = m[3] * a + m[7] * b + m[11] * c + m[15]; if (d < 0.06) { bk++; continue; } var x = (m[0] * a + m[4] * b + m[8] * c + m[12]) / d, y = (m[1] * a + m[5] * b + m[9] * c + m[13]) / d; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; } if (bk && bk < 8) return null;      // 8 すみとも画面のうしろなら、写らないので数えない
      } return [x0, y0, x1, y1];
    }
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
    // 顔の絵を、頭の丸みに合わせてずらす量：頭から見て、見る人がどれだけ上（＋）か下（−）にいるか。faceDrop = まん中から x m はなれた所の絵が下がる長さ（m）
    K.faceW = function (eye, h) { if (!h || !h.up) return 0; var d = [eye[0] - h.c[0], eye[1] - h.c[1], eye[2] - h.c[2]], u = dt(d, h.up), f = dt(d, h.F), n = Math.max(0.001, Math.sqrt(Math.max(0, dt(d, d) - u * u))); return 0.44 * Math.max(-0.7, Math.min(0.7, u / n)) * Math.max(0, Math.min(1, f / n)); };
    K.faceDrop = function (eye, x) { return K.faceW(eye, K.cur && K.cur.hl) * (Math.hypot(x * 5.15, 0.0515) - 0.0515) / 5.2; };
    K.head = function () { var h = K.byName.head; if (!h) return [[0, 0, 1], [1, 0, 0]]; return [nrm([h.w[8], h.w[9], h.w[10]]), nrm([h.w[0], h.w[1], h.w[2]])]; };
    function visible(p) { if (K.hide[p.name] || K.hide[p.node.name]) return false; var w = p.node.w; return p.skin || Math.abs(w[0]) + Math.abs(w[1]) + Math.abs(w[2]) > 0.01; }
    function setJ(u) { gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, jT); gl.uniform1i(u.uJT, 2); }
    function depths(list, k) { list.forEach(function (p) { var q = k === 'vao' ? p : p[k]; gl.uniform1i(PD.u.uSkin, p.skin ? 1 : 0); gl.uniformMatrix4fv(PD.u.uM, false, p.node.w); gl.bindVertexArray(q.vao); gl.drawElements(gl.TRIANGLES, q.n, q.t, 0); }); }
    function caster(p) { return !p.line && !p.x.noShadow && visible(p); }
    // 影の絵：人ごとに 1 枚（c = 体のまん中、R = 半径）。すぐ近くにいる人の影も落ちる。前髪の影は、頭だけの細かい絵に
    K.shadowPass = function (R) {
      var l = K.light; gl.disable(gl.SCISSOR_TEST); gl.enable(gl.DEPTH_TEST); gl.depthMask(true); gl.disable(gl.CULL_FACE); gl.enable(gl.POLYGON_OFFSET_FILL); gl.useProgram(PD.p);
      K.shown.forEach(function (f) {
        var c = f.mid || [f.x, f.y + 0.8, f.z], sm = f.sm = f.sm || headMap(SN), V = M.look([c[0] + l[0] * 3, c[1] + l[1] * 3, c[2] + l[2] * 3], c, [0, 1, 0]); f.lvp = M.mul(M.ortho(R * 2, R * 2, 0.5, 6), V); gl.bindFramebuffer(gl.FRAMEBUFFER, sm.b); gl.viewport(0, 0, SN, SN); gl.clear(gl.DEPTH_BUFFER_BIT); gl.polygonOffset(1.5, 2);
        K.shown.forEach(function (e) { var d = e.mid || [e.x, e.y + 0.8, e.z]; if (e !== f && Math.hypot(d[0] - c[0], d[1] - c[1], d[2] - c[2]) > R + 0.55) return; K.use(e); gl.uniformMatrix4fv(PD.u.uVP, false, e.m ? M.mul(f.lvp, e.m) : f.lvp); setJ(PD.u); depths(K.prims.filter(caster), 'sil'); });
        K.use(f); var h = f.hl = headLight(f); if (!h) return; f.hm = f.hm || headMap(); var L = h.S, q = h.c, r = 0.215 * h.s; f.hvp = M.mul(M.ortho(r * 2, r * 2, 0.05, 1.2), M.look([q[0] + L[0] * 0.6, q[1] + L[1] * 0.6, q[2] + L[2] * 0.6], q, [0, 1, 0.02]));
        gl.bindFramebuffer(gl.FRAMEBUFFER, f.hm.b); gl.viewport(0, 0, HN, HN); gl.clear(gl.DEPTH_BUFFER_BIT); if (f.far) return; gl.polygonOffset(1.0, 1); gl.uniformMatrix4fv(PD.u.uVP, false, f.hvp); setJ(PD.u); depths(K.prims.filter(function (p) { return !p.line && p.x.kind === 2 && visible(p); }), f.px > 0.0022 ? 'lod' : 'vao');
      }); gl.bindVertexArray(null); gl.disable(gl.POLYGON_OFFSET_FILL); gl.bindFramebuffer(gl.FRAMEBUFFER, K.target);
    };
    K.moons = []; K.PD = PD;
    K.moonPass = function (i, L, c, R, deep, extra) {
      var N = K.moonN || 1024, q = K.moons[i]; if (!q) { q = K.moons[i] = { t: gl.createTexture(), b: gl.createFramebuffer(), vp: null }; gl.bindTexture(gl.TEXTURE_2D, q.t); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, N, N); [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]].forEach(function (z) { gl.texParameteri(gl.TEXTURE_2D, z[0], z[1]); }); gl.bindFramebuffer(gl.FRAMEBUFFER, q.b); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, q.t, 0); gl.drawBuffers([gl.NONE]); gl.readBuffer(gl.NONE); }
      var h = deep / 2, V = M.look([c[0] + L[0] * h, c[1] + L[1] * h, c[2] + L[2] * h], c, [0, 1, 0]), m = M.mul(M.ortho(R * 2, R * 2, 0.05, deep), V), sx = m[12] * N / 2, sy = m[13] * N / 2; m[12] += (Math.round(sx) - sx) * 2 / N; m[13] += (Math.round(sy) - sy) * 2 / N; q.vp = m;
      gl.disable(gl.SCISSOR_TEST); gl.bindFramebuffer(gl.FRAMEBUFFER, q.b); gl.viewport(0, 0, N, N); gl.depthMask(true); gl.clear(gl.DEPTH_BUFFER_BIT); gl.enable(gl.DEPTH_TEST); gl.disable(gl.CULL_FACE); gl.disable(gl.BLEND); gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(2, 3); gl.useProgram(PD.p); gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, jT || white); gl.uniform1i(PD.u.uJT, 2);
      K.shown.forEach(function (f) { if (Math.abs(f.x - c[0]) > R + 1.5 || Math.abs(f.z - c[2]) > R + 1.5) return; K.use(f); gl.uniformMatrix4fv(PD.u.uVP, false, M.mul(m, f.m)); setJ(PD.u); depths(K.prims.filter(caster), 'sil'); });
      if (extra) extra(m); gl.bindVertexArray(null); gl.disable(gl.POLYGON_OFFSET_FILL); gl.bindFramebuffer(gl.FRAMEBUFFER, K.target); return q;
    };
    // 映りこみの絵（床が読む）：小さめの絵に描いて、ぼかした段も作る
    K.pool = null; K.poolBegin = function (w, h) {
      var q = K.pool; if (!q || q.w !== w || q.h !== h) { if (q) { gl.deleteTexture(q.t); gl.deleteRenderbuffer(q.d); gl.deleteFramebuffer(q.b); } q = K.pool = { w: w, h: h, t: gl.createTexture(), d: gl.createRenderbuffer(), b: gl.createFramebuffer(), n: Math.min(6, Math.floor(Math.log2(Math.max(w, h)))) }; gl.bindTexture(gl.TEXTURE_2D, q.t); gl.texStorage2D(gl.TEXTURE_2D, q.n, FX.ok ? gl.RGBA16F : gl.RGBA8, w, h); [[gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]].forEach(function (z) { gl.texParameteri(gl.TEXTURE_2D, z[0], z[1]); }); gl.bindRenderbuffer(gl.RENDERBUFFER, q.d); gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT24, w, h); gl.bindFramebuffer(gl.FRAMEBUFFER, q.b); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, q.t, 0); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, q.d); }
      gl.bindFramebuffer(gl.FRAMEBUFFER, q.b); gl.viewport(0, 0, w, h); gl.disable(gl.SCISSOR_TEST); gl.disable(gl.BLEND); gl.depthMask(true); gl.colorMask(true, true, true, true); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); return q;
    };
    K.poolEnd = function () { gl.bindTexture(gl.TEXTURE_2D, K.pool.t); gl.generateMipmap(gl.TEXTURE_2D); };
    K.mirror = function (cam) { var o = {}, k, S = new Float32Array([1, 0, 0, 0, 0, -1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]); for (k in cam) o[k] = cam[k]; o.vp = M.mul(cam.vp, S); o.eye = [cam.eye[0], -cam.eye[1], cam.eye[2]]; o.fw = [cam.fw[0], -cam.fw[1], cam.fw[2]]; return o; };
    // cam: { eye, vp, orthoH(平行投影のときの 1px の長さ) }
    K.draw = function (cam, o) { var v = cam.vp, p = Math.abs(v[3]) + Math.abs(v[7]) + Math.abs(v[11]) > 1e-6, q = p ? 1 : 1 / Math.hypot(v[2], v[6], v[10]), i = p ? 3 : 2, a = o && o.at || [0, 0.8, 0], d = (v[i] * a[0] + v[i + 4] * a[1] + v[i + 8] * a[2] + v[i + 12]) * q; if ((!o || o.lines !== false && !o.mirror) && FX.idb && K.target === FX.ms && frame(cam)) scene(o && o.scene, [v[i] * q, v[i + 4] * q, v[i + 8] * q, v[i + 12] * q - d]); K.shown.forEach(function (f, n) { K.use(f); one(K.view(cam, f), o || {}, f, i, q, d, n); }); };
    // 線画の絵を作る四角（画素）：写っている人みんなが入る大きさ。写っていなければ作らない
    function frame(cam) { var b = [9, 9, -9, -9], w = FX.w, h = FX.h, e = Math.ceil(12 * Math.max(1, h / 900)); K.shown.forEach(function (f) { K.use(f); var q = f.reach && bounds(f, K.view(cam, f).vp) || [-1, -1, 1, 1]; if (q[0] > 1.02 || q[1] > 1.02 || q[2] < -1.02 || q[3] < -1.02) return; for (var k = 0; k < 2; k++) { b[k] = Math.min(b[k], q[k]); b[k + 2] = Math.max(b[k + 2], q[k + 2]); } }); b = [Math.max(0, Math.floor((b[0] * 0.5 + 0.5) * w) - e), Math.max(0, Math.floor((b[1] * 0.5 + 0.5) * h) - e), Math.min(w, Math.ceil((b[2] * 0.5 + 0.5) * w) + e), Math.min(h, Math.ceil((b[3] * 0.5 + 0.5) * h) + e)]; FX.box = b[2] > b[0] && b[3] > b[1] ? b : null; return FX.box; }
    function one(cam, o, f, ri, rq, rd, fi) {
      var fy = 1, mir = o.mirror ? -1 : 1, di = f.di === undefined || o.mirror ? 1 : f.di, fade = o.fade === undefined ? 1 : o.fade, H = K.head(); gl.enable(gl.DEPTH_TEST); gl.depthMask(true);
      gl.useProgram(P.p); var u = P.u, hl = f.hl || { L: turn(f, K.light), S: turn(f, K.light), F: [0, 0, 1], c: [0, 1.3, 0], up: [0, 1, 0] }; gl.uniformMatrix4fv(u.uVP, false, cam.vp); gl.uniformMatrix4fv(u.uLVP, false, f.m ? M.mul(f.lvp || NOVP, f.m) : f.lvp || NOVP); gl.uniformMatrix4fv(u.uHVP, false, f.hvp || NOVP); gl.uniform2f(u.uSp, 1 / SN, 1 / HN); gl.uniform1f(u.uDi, di); gl.uniform3fv(u.uAmb, f.amb); gl.uniform3fv(u.uL, turn(f, K.light)); gl.uniform3fv(u.uLh, hl.L); gl.uniform3fv(u.uHc, hl.c); gl.uniform3fv(u.uUp, hl.up); gl.uniform3fv(u.uFwd, hl.F); gl.uniform3fv(u.uCam, cam.eye); gl.uniform1f(u.uFlipY, fy); gl.uniform1f(u.uFade, fade); gl.uniform1f(u.uExp, (o.exp || 1) * K.exp); gl.uniform3fv(u.uRt, H[1]); setJ(u); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, f.sm ? f.sm.t : sT); gl.uniform1i(u.uSh, 1); gl.activeTexture(gl.TEXTURE3); gl.bindTexture(gl.TEXTURE_2D, f.hm ? f.hm.t : sT); gl.uniform1i(u.uSh2, 3); gl.uniform1f(u.uShOn, K.shadowOn ? 1 : 0); gl.uniform4fv(u.uHot, f.hot || o.hot || K.hot); gl.activeTexture(gl.TEXTURE0); gl.uniform1i(u.uT, 0);
      gl.uniform1f(u.uFw, K.faceW(cam.eye, hl));
      var each = function (p) { var x = p.x; gl.uniform1f(u.uOb, x.kind === 2 ? 0.01275 : 0); gl.uniform1f(u.uBl, x.blend ? 1 : 0); gl.uniform1i(u.uSkin, p.skin ? 1 : 0); gl.uniformMatrix4fv(u.uM, false, p.node.w); gl.uniform3fv(u.uS1, x.s1 || [0.7, 0.6, 0.72]); gl.uniform3fv(u.uS2, x.s2 || [0.5, 0.4, 0.55]); gl.uniform3fv(u.uTint, x.tint || [1, 1, 1]); gl.uniform4f(u.uPar, x.kind || 0, x.edge === undefined ? 0.5 : x.edge, x.gap === undefined ? 0.27 : x.gap, x.ao === undefined ? 0.55 : x.ao); gl.uniform1f(u.uFace, x.face || 0); gl.uniform1f(u.uShOn, x.nosh || !K.shadowOn ? 0 : 1); gl.uniform3fv(u.uHi, x.hi || [1, 1, 1]); gl.uniform3fv(u.uInk, x.ink || [0.1, 0.05, 0.1]); if (u.uRing) gl.uniform4fv(u.uRing, x.ring || [0.43, 0.075, 0.018, 5.2]); gl.bindTexture(gl.TEXTURE_2D, p.over || (p.tx >= 0 ? K.tex[p.tx] : white)); gl.frontFace(mir < 0 ? gl.CW : gl.CCW); if (p.two) gl.disable(gl.CULL_FACE); else { gl.enable(gl.CULL_FACE); gl.cullFace(gl.BACK); } var q = o.lod ? p.lod : p; gl.bindVertexArray(q.vao); gl.drawElements(gl.TRIANGLES, q.n, q.t, 0); }; K.prims.forEach(function (p) { if (!p.line && !p.x.blend && visible(p)) each(p); });
      if (o.lines !== false) {
        gl.useProgram(PL.p); u = PL.u; gl.uniformMatrix4fv(u.uVP, false, cam.vp); gl.uniform3fv(u.uCam, cam.eye); gl.uniform1f(u.uFlipY, fy); gl.uniform1f(u.uFade, fade); gl.uniform1f(u.uExp, (o.exp || 1) * K.exp); gl.uniform4f(u.uLn, K.lineK, 0.0004, 0.0042, cam.dist || 0); gl.uniform1f(u.uLf, K.lineF === undefined ? 0.5 : K.lineF); gl.uniform1f(u.uDi, di); setJ(u); gl.enable(gl.CULL_FACE); gl.frontFace(mir < 0 ? gl.CW : gl.CCW);
        K.prims.forEach(function (p) { if (!p.line || !visible(p)) return; gl.uniform1i(u.uSkin, p.skin ? 1 : 0); gl.uniformMatrix4fv(u.uM, false, p.node.w); gl.bindVertexArray(p.vao); gl.drawElements(gl.TRIANGLES, p.n, p.t, 0); });
      }
      // 線画の絵（部品の番号と奥ゆき）
      if (o.lines !== false && !o.mirror && FX.idb && K.target === FX.ms && FX.box) {
        gl.bindFramebuffer(gl.FRAMEBUFFER, FX.idb); if (FX.is > 1) gl.viewport(0, 0, FX.w * FX.is, FX.h * FX.is); gl.useProgram(PI.p); u = PI.u; var vv = cam.vp; gl.uniformMatrix4fv(u.uVP, false, vv); gl.uniform4f(u.uDr, vv[ri] * rq, vv[ri + 4] * rq, vv[ri + 8] * rq, vv[ri + 12] * rq - rd); gl.uniform3fv(u.uCam, cam.eye); gl.uniform1f(u.uIb, fi % 2 ? -1 : 1); gl.uniform1f(u.uIs, FX.is); gl.uniform1f(u.uDi, di); gl.uniform2f(u.uKk, (f.ink === undefined ? 1 : f.ink) * di, di < 0.99 ? 0 : f.rk === undefined ? 1 : f.rk); setJ(u); gl.frontFace(gl.CCW); gl.cullFace(gl.BACK);
        K.prims.forEach(function (p) { if (p.line || p.x.blend || p.x.kind === 5 || !visible(p)) return; if (p.two) gl.disable(gl.CULL_FACE); else gl.enable(gl.CULL_FACE); gl.uniform1f(u.uKd, p.x.kind || 0); gl.uniform1f(u.uOb, p.x.kind === 2 ? 0.01275 : 0); gl.uniform1i(u.uSkin, p.skin ? 1 : 0); gl.uniformMatrix4fv(u.uM, false, p.node.w); var q = f.px > 0.0017 ? p.lod : p; gl.bindVertexArray(q.vao); gl.drawElements(gl.TRIANGLES, q.n, q.t, 0); }); gl.bindFramebuffer(gl.FRAMEBUFFER, K.target); if (FX.is > 1) gl.viewport(0, 0, FX.w, FX.h); FX.idOn = true;
      }
      // 光の面（重ねて明るくする）
      var bl = K.prims.filter(function (p) { return p.x.blend && visible(p); }); if (bl.length) { var was = gl.isEnabled(gl.BLEND); gl.useProgram(P.p); u = P.u; gl.activeTexture(gl.TEXTURE0); gl.enable(gl.BLEND); gl.blendFuncSeparate(gl.ONE, gl.ONE_MINUS_SRC_ALPHA, o.keepAlpha ? gl.ONE : gl.ZERO, o.keepAlpha ? gl.ONE_MINUS_SRC_ALPHA : gl.ONE); gl.depthMask(false); bl.forEach(each); gl.depthMask(true); if (!was) gl.disable(gl.BLEND); else gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ONE, gl.ONE_MINUS_SRC_ALPHA); }
      gl.disable(gl.CULL_FACE); gl.frontFace(gl.CCW); gl.bindVertexArray(null);
    }
    // 残像用：いまの姿の、ふちの光だけ。o: { a 濃さ, c0 中の色, c1 ふちの色 }
    var PS = null; K.silh = function (cam, o) {
      if (!PS) PS = K.prog(VS, HEAD + 'in vec3 vP, vN; in vec2 vUV; in vec4 vC; out vec4 o; uniform vec3 uCam, uC0, uC1; uniform float uA; void main(){ float r = 1.0 - abs(dot(normalize(vN), normalize(uCam - vP))); o = vec4(mix(uC0, uC1, smoothstep(0.25, 0.90, r)) * (0.50 + 1.4 * r * r) * uA, uA * (0.30 + 0.45 * r)); }');
      gl.useProgram(PS.p); var u = PS.u; gl.uniformMatrix4fv(u.uVP, false, cam.vp); gl.uniform1f(u.uFlipY, 1); gl.uniform3fv(u.uCam, cam.eye); gl.uniform3fv(u.uC0, o.c0); gl.uniform3fv(u.uC1, o.c1); gl.uniform1f(u.uA, o.a); setJ(u); gl.disable(gl.CULL_FACE);
      K.prims.forEach(function (p) { if (p.line || p.x.blend || !visible(p)) return; gl.uniform1i(u.uSkin, p.skin ? 1 : 0); gl.uniformMatrix4fv(u.uM, false, p.node.w); gl.bindVertexArray(p.lod.vao); gl.drawElements(gl.TRIANGLES, p.lod.n, p.lod.t, 0); }); gl.bindVertexArray(null);
    };
    // ---- 仕上げ：いったん明るさの幅の広い絵に描き、明るい所をにじませてから画面へ ----
    var FX = { ok: false, w: 0, h: 0, a: -1 }; K.fx = FX; FX.ok = !!gl.getExtension('EXT_color_buffer_float') && opt.hdr !== false; gl.getExtension('OES_texture_float_linear'); gl.getExtension('OES_texture_half_float_linear');
    var QV = HEAD + 'in vec3 aPos; out vec2 vT; void main(){ vT = aPos.xy * 0.5 + 0.5; gl_Position = vec4(aPos.xy, 0.0, 1.0); }', quad = gl.createVertexArray(); gl.bindVertexArray(quad); { var qb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, qb); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 0, 0); } gl.bindVertexArray(null); K.quad = quad; K.QV = QV;
    var PDn = K.prog(QV, HEAD + 'in vec2 vT; out vec4 o; uniform sampler2D uT; uniform vec2 uPx; uniform float uTh; vec3 s(vec2 d){ return min(texture(uT, vT + d * uPx).rgb, vec3(9.0)); }\nvoid main(){ vec3 c = s(vec2(0.0)) * 0.25 + (s(vec2(-1.0, -1.0)) + s(vec2(1.0, -1.0)) + s(vec2(-1.0, 1.0)) + s(vec2(1.0, 1.0))) * 0.125 + (s(vec2(-2.0, 0.0)) + s(vec2(2.0, 0.0)) + s(vec2(0.0, -2.0)) + s(vec2(0.0, 2.0))) * 0.0625; if (uTh > 0.0) { float l = max(c.r, max(c.g, c.b)), k = max(l - uTh, 0.0); c *= k * k / (k + 0.22) / max(l, 1e-4); } o = vec4(c, 1.0); }');
    var PUp = K.prog(QV, HEAD + 'in vec2 vT; out vec4 o; uniform sampler2D uT; uniform vec2 uPx; uniform float uG; void main(){ vec3 c = texture(uT, vT).rgb * 0.25; for (int i = 0; i < 4; i++) { float a = float(i) * 1.5708; vec2 d = vec2(cos(a), sin(a)), e = vec2(cos(a + 0.7854), sin(a + 0.7854)) * 1.3; c += texture(uT, vT + d * uPx).rgb * 0.115 + texture(uT, vT + e * uPx).rgb * 0.0725; } o = vec4(c * uG, 1.0); }');
    // N = 0 線なし（人が写らない所）、1 線あり、2 線あり（線画の絵が 2 倍の細かさのとき。1 画素に 4 か所で見る）
    var PCs = [0, 1, 2].map(function (N) { return K.prog(QV, HEAD + 'in vec2 vT; out vec4 o; uniform sampler2D uT, uG, uI, uRy; uniform float uGl, uVg, uAl, uSat, uCa; uniform vec4 uFl, uLs, uRl, uRm; uniform vec3 uAd, uRc, uRd, uRk; float hash(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }\n' + (N ?
      'vec4 idn(vec2 p){ return texelFetch(uI, ivec2(clamp(p * uLs.z, vec2(0.0), vec2(textureSize(uI, 0) - 1))), 0); }\n' +
      // 部品の番号が変わる所に線。手前（または同じ奥ゆき）の側にだけ引く。輪かくの外の線は、ふくらませた面が受け持つ
      // 髪の房どうしの線（uLs.w）は、小さく写るときに薄くする：こみ合って黒っぽくならないように
      'float ln1(vec4 a, vec2 p){ vec4 b = idn(p); return abs(b.r) > 0.5 && b.r != a.r && a.g <= b.g + 0.004 ? min(a.b, b.b) * (min(fract(abs(a.r)), fract(abs(b.r))) > 0.25 ? uLs.w : 1.0) : 0.0; }\n' +
      'float ink(vec2 p, vec4 a){ float s = 0.0, r = uLs.x, q = r * 0.55; vec2 u = vec2(r, 0.0), v = vec2(r * 0.5, r * 0.866), w = vec2(q * 0.866, q * 0.5), z = vec2(0.0, q); s += ln1(a, p + u) + ln1(a, p - u) + ln1(a, p + v) + ln1(a, p - v) + ln1(a, p + vec2(-v.x, v.y)) + ln1(a, p + vec2(v.x, -v.y)); s *= 0.14; s += 0.26 * (ln1(a, p + w) + ln1(a, p - w) + ln1(a, p + z) + ln1(a, p - z) + ln1(a, p + vec2(-w.x, w.y)) + ln1(a, p + vec2(w.x, -w.y))); return min(s, 1.0); }\n' +
      (N > 1 ? 'float ink6(vec2 p, vec4 a, float o){ float c = cos(o), n = sin(o), r = uLs.x, q = r * 0.55; vec2 u = vec2(c, n) * r, v = vec2(c * 0.5 - n * 0.866, n * 0.5 + c * 0.866), w = v * r, x = (v - vec2(c, n)) * r, y = v * q, z = (v - vec2(c, n)) * q; return min(0.28 * (ln1(a, p + u) + ln1(a, p - w) + ln1(a, p + x)) + 0.52 * (ln1(a, p - vec2(c, n) * q) + ln1(a, p + y) + ln1(a, p - z)), 1.0); }\n' : '') +      // 向きをずらした 6 回ずつ（4 か所を合わせると 24 の向き）
      // ふちの光：光の来る向き（R.xy）のとなりが、4.5 cm より奥（空・床・後ろの人）なら光る
      // 髪の房どうしでは、ずっと奥（25cm）でなければ光らせない：髪の内側に、光の線が出ないように
      'float rim(vec2 p, vec4 q, vec4 R){ if (R.w <= 0.0) return 0.0; float e = 0.0; for (int i = 0; i < 3; i++) { vec4 n = idn(p + R.xy * R.z * (0.60 + 0.20 * float(i))); e += n.g > q.g + (min(fract(abs(n.r)), fract(abs(q.r))) > 0.25 ? 0.25 : 0.045) ? 0.3334 : 0.0; } return e * q.a; }\n' : '') +
      'void main(){ vec2 d = vT - 0.5; vec4 t = texture(uT, vT); vec3 c = t.rgb; if (uCa > 0.0) { c.r = texture(uT, vT + d * uCa).r; c.b = texture(uT, vT - d * uCa).b; } float a = uAl > 0.5 ? t.a : 1.0; if (uAl > 0.5 && a > 0.001) c /= a;\n' +
      (N ? ' float sI = 0.0, sR = 0.0, sS = 0.0; vec2 p; vec4 q;' + (N > 1 ? [0, 1, 2, 3] : [0]).map(function (j) { return ' p = gl_FragCoord.xy + vec2(' + (N > 1 ? (j & 1 ? '0.25' : '-0.25') + ', ' + (j < 2 ? '-0.25' : '0.25') : '0.0') + '); q = idn(p); if (abs(q.r) > 0.5) { if (q.a > 0.0) { sR += rim(p, q, uRl); sS += rim(p, q, uRm); } sI += ' + (N > 1 ? 'ink6(p, q, ' + (j * 0.2618).toFixed(4) + ')' : 'ink(p, q)') + '; }'; }).join('') + ' const float n = ' + (N > 1 ? '4.0' : '1.0') + ';\n' +
      '  if (sR > 0.0) c = mix(c, min(c * 1.15 + uRc * (0.30 + 0.55 * c), vec3(1.25)), sR / n * uRl.w); if (sS > 0.0) c = mix(c, min(c * 1.15 + uRd * (0.30 + 0.55 * c), vec3(1.25)), sS / n * uRm.w); if (sI > 0.0) { vec3 k = c * c * 0.34; c = mix(c, k, sI / n * uLs.y); }\n' : '') +
      ' vec3 g = texture(uG, vT).rgb * uGl; if (uAl < 0.5) c += g; if (uRk.r + uRk.g + uRk.b > 0.0) c += texture(uRy, vT).rgb * uRk * (1.0 - 0.35 * clamp(c, 0.0, 1.0)); float l = dot(c, vec3(0.30, 0.55, 0.15)); c = mix(vec3(l), c, uSat); c *= 1.0 - uVg * smoothstep(0.35, 0.95, length(d * vec2(1.25, 1.0)) * 1.25); c += uAd * (1.0 - 0.45 * clamp(c, 0.0, 1.0)); c = mix(c, uFl.rgb, uFl.a); vec3 k = max(c - 0.96, 0.0); c = min(c, 0.96) + 0.04 * (1.0 - exp(-k / 0.04)); c += (hash(gl_FragCoord.xy) - 0.5) / 255.0; if (uAl > 0.5) { float ga = clamp(max(g.r, max(g.g, g.b)), 0.0, 1.0) * (1.0 - a); c = c * a + g * (1.0 - a); a = max(a, ga); } o = vec4(c, a); }'); });
    // 光のすじ：明るい所の小さい絵から、太陽へむかって のばす。uS = 太陽の場所（0〜1）、uZ = 1 回目の長さ
    var PRy = null; function rays(o, w, h, m) {
      if (!PRy) PRy = K.prog(QV, HEAD + 'in vec2 vT; out vec4 o; uniform sampler2D uT; uniform vec2 uS; uniform float uZ, uAs, uFi; void main(){ vec2 d = (uS - vT) * uZ / 12.0, p = vT; vec3 c = vec3(0.0); float k = 1.0, w = 0.0; float j = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715)))); p += d * j; for (int i = 0; i < 12; i++) { vec2 e = (p - uS) * vec2(uAs, 1.0); vec3 t = min(texture(uT, p).rgb, vec3(2.5)); if (uFi > 0.5) t *= exp(-dot(e, e) * 9.0); c += t * k; w += k; k *= 0.93; p += d; } o = vec4(c / w, 1.0); }');
      if (!FX.ry) FX.ry = [tx(m[1].w, m[1].h, gl.R11F_G11F_B10F), tx(m[1].w, m[1].h, gl.R11F_G11F_B10F)]; for (var i = 0; i < 2; i++) { pass(PRy, i ? FX.ry[0].t : m[1].t, FX.ry[i].b, m[1].w, m[1].h); gl.uniform2f(PRy.u.uS, o[0], o[1]); gl.uniform1f(PRy.u.uZ, i ? 0.22 : 0.86); gl.uniform1f(PRy.u.uAs, w / h); gl.uniform1f(PRy.u.uFi, i ? 0 : 1); gl.drawArrays(gl.TRIANGLES, 0, 3); }
    }
    function tx(w, h, f) { var t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texStorage2D(gl.TEXTURE_2D, 1, f, w, h); [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER].forEach(function (q) { gl.texParameteri(gl.TEXTURE_2D, q, gl.LINEAR); }); [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T].forEach(function (q) { gl.texParameteri(gl.TEXTURE_2D, q, gl.CLAMP_TO_EDGE); }); var b = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, b); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); return { t: t, b: b, w: w, h: h }; }
    // 線画の絵の、四角の中を空（とても遠く）でぬりつぶし、景色の奥ゆきを描く。put(式, 細かさ) = 景色の側の関数：かかしや柱の後ろにいる人の線が、前へ出ないように
    function scene(put, D) { var B = FX.box, s = FX.is; gl.bindFramebuffer(gl.FRAMEBUFFER, FX.idb); gl.enable(gl.SCISSOR_TEST); gl.scissor(B[0] * s, B[1] * s, (B[2] - B[0]) * s, (B[3] - B[1]) * s); gl.depthMask(true); if (!put) { gl.clearBufferfv(gl.COLOR, 0, [0, 1000, 0, 0]); gl.clearBufferfv(gl.DEPTH, 0, [1]); } else { gl.viewport(0, 0, FX.w * s, FX.h * s); put(D, s); gl.viewport(0, 0, FX.w, FX.h); } gl.disable(gl.SCISSOR_TEST); gl.bindFramebuffer(gl.FRAMEBUFFER, K.target); }
    function drop() { if (FX.idb) { gl.deleteFramebuffer(FX.idb); gl.deleteTexture(FX.idt); gl.deleteRenderbuffer(FX.idd); FX.idb = null; } if (!FX.ms) return; gl.deleteFramebuffer(FX.ms); gl.deleteRenderbuffer(FX.rc); gl.deleteRenderbuffer(FX.rd); FX.mip.concat([FX.full]).concat(FX.ry || []).forEach(function (m) { gl.deleteTexture(m.t); gl.deleteFramebuffer(m.b); }); FX.ms = null; FX.ry = null; }
    function make(w, h, a) {
      drop(); FX.w = w; FX.h = h; FX.a = a; var f = a ? gl.RGBA16F : gl.R11F_G11F_B10F, n = Math.min(FX.samples || 4, gl.getInternalformatParameter(gl.RENDERBUFFER, f, gl.SAMPLES)[0] || 0); FX.n = n;
      FX.ms = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, FX.ms); FX.rc = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, FX.rc); gl.renderbufferStorageMultisample(gl.RENDERBUFFER, n, f, w, h); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.RENDERBUFFER, FX.rc);
      FX.rd = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, FX.rd); gl.renderbufferStorageMultisample(gl.RENDERBUFFER, n, gl.DEPTH_COMPONENT24, w, h); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, FX.rd);
      if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) { FX.ok = false; FX.full = { t: null, b: null }; FX.mip = []; drop(); return false; }
      FX.is = FX.fine && w * h <= 1.2e6 && Math.max(w, h) * 2 <= gl.getParameter(gl.MAX_TEXTURE_SIZE) ? 2 : 1; FX.f0 = FX.fine; FX.idt = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, FX.idt); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA16F, w * FX.is, h * FX.is); [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER].forEach(function (q) { gl.texParameteri(gl.TEXTURE_2D, q, gl.NEAREST); }); FX.idd = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, FX.idd); gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT24, w * FX.is, h * FX.is); FX.idb = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, FX.idb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, FX.idt, 0); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, FX.idd); if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) { gl.deleteFramebuffer(FX.idb); gl.deleteTexture(FX.idt); gl.deleteRenderbuffer(FX.idd); FX.idb = null; }
      FX.full = tx(w, h, f); FX.mip = []; var W = w, H = h; for (var i = 0; i < 5; i++) { W = Math.max(2, W >> 1); H = Math.max(2, H >> 1); FX.mip.push(tx(W, H, gl.R11F_G11F_B10F)); } return true;
    }
    // 描きはじめ。o.alpha = 背景をすきとおらせて保存するとき
    K.begin = function (w, h, o) { var a = o && o.alpha ? 1 : 0; if (FX.ok && FX.on !== false && (FX.ms && FX.w === w && FX.h === h && FX.a === a && FX.f0 === FX.fine || make(w, h, a))) K.target = FX.ms; else K.target = null; FX.idOn = false; FX.box = null; gl.bindFramebuffer(gl.FRAMEBUFFER, K.target); gl.viewport(0, 0, w, h); };
    function pass(p, src, dst, w, h) { gl.useProgram(p.p); gl.bindFramebuffer(gl.FRAMEBUFFER, dst); gl.viewport(0, 0, w, h); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, src); gl.uniform1i(p.u.uT, 0); }
    // 仕上げ。o: glow にじみの強さ / th 明るさの境目 / vig 四すみの暗さ / sat 色の濃さ / flash [r,g,b,a] / add 足す光 [r,g,b] / ca 色のずれ
    K.end = function (o) {
      o = o || {}; if (!K.target) return; var w = FX.w, h = FX.h, i, m = FX.mip; gl.disable(gl.BLEND); gl.disable(gl.DEPTH_TEST); gl.disable(gl.CULL_FACE); gl.disable(gl.SCISSOR_TEST); gl.depthMask(false);
      gl.bindFramebuffer(gl.READ_FRAMEBUFFER, FX.ms); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, FX.full.b); gl.blitFramebuffer(0, 0, w, h, 0, 0, w, h, gl.COLOR_BUFFER_BIT, gl.NEAREST); if (gl.invalidateFramebuffer) gl.invalidateFramebuffer(gl.READ_FRAMEBUFFER, [gl.COLOR_ATTACHMENT0, gl.DEPTH_ATTACHMENT]); gl.bindVertexArray(quad);
      for (i = 0; i < m.length; i++) { var s = i ? m[i - 1] : FX.full; pass(PDn, s.t, m[i].b, m[i].w, m[i].h); gl.uniform2f(PDn.u.uPx, 1 / (s.w || w), 1 / (s.h || h)); gl.uniform1f(PDn.u.uTh, i ? 0 : (o.th === undefined ? 0.92 : o.th)); gl.drawArrays(gl.TRIANGLES, 0, 3); } var ry = o.ray && o.ray[2] > 0.01 && !FX.a ? o.ray : null; if (ry) rays(ry, w, h, m);
      gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); for (i = m.length - 1; i > 0; i--) { pass(PUp, m[i].t, m[i - 1].b, m[i - 1].w, m[i - 1].h); gl.uniform2f(PUp.u.uPx, 1 / m[i].w, 1 / m[i].h); gl.uniform1f(PUp.u.uG, 0.85); gl.drawArrays(gl.TRIANGLES, 0, 3); } gl.disable(gl.BLEND);
      // 画面へ。人が写る四角の中だけ、線画とふちの光を重ねる（そのほかの所は、軽い方で）
      var fl = o.flash || [0, 0, 0, 0], ink = o.ink === undefined ? K.ink : o.ink, B = FX.idOn && ink > 0 ? FX.box : null, ps = o.px || Math.max(1, h / 900), r1 = o.rimDir || K.rimDir || [0.75, 0.66], r2 = o.rimDir2 || [0, 1], rw = (o.rimW || 3.2) * ps;
      function final(p, L) {
        var u = p.u; pass(p, FX.full.t, null, w, h); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, m[0].t); gl.uniform1i(u.uG, 1); gl.uniform1f(u.uGl, o.glow === undefined ? 0.42 : o.glow); gl.uniform1f(u.uVg, o.vig || 0); gl.uniform1f(u.uAl, FX.a); gl.uniform1f(u.uSat, o.sat || 1); gl.uniform1f(u.uCa, o.ca || 0); gl.uniform4f(u.uFl, fl[0], fl[1], fl[2], fl[3]); gl.uniform3fv(u.uAd, o.add || [0, 0, 0]); gl.activeTexture(gl.TEXTURE3); gl.bindTexture(gl.TEXTURE_2D, ry ? FX.ry[1].t : m[0].t); gl.uniform1i(u.uRy, 3); gl.uniform3f(u.uRk, ry ? ry[2] * ry[3] : 0, ry ? ry[2] * ry[4] : 0, ry ? ry[2] * ry[5] : 0);
        if (p !== PCs[0]) { gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, FX.idt); gl.uniform1i(u.uI, 2); gl.uniform4f(u.uLs, (o.lineR || 1.5) * ps, ink, FX.is, (o.hair === undefined ? 1 : o.hair) * (FX.is > 1 ? 1 : 0.35)); gl.uniform4f(u.uRl, r1[0], r1[1], rw, o.rim === undefined ? K.rimK : o.rim); gl.uniform3fv(u.uRc, K.rim); gl.uniform4f(u.uRm, r2[0], r2[1], rw, o.rim2 === undefined ? K.rimK2 : o.rim2); gl.uniform3fv(u.uRd, K.rim2); }
        L.forEach(function (b) { if (b[2] > b[0] && b[3] > b[1]) { gl.scissor(b[0], b[1], b[2] - b[0], b[3] - b[1]); gl.drawArrays(gl.TRIANGLES, 0, 3); } });
      }
      gl.enable(gl.SCISSOR_TEST); if (B) { final(PCs[FX.is > 1 ? 2 : 1], [B]); final(PCs[0], [[0, 0, w, B[1]], [0, B[3], w, h], [0, B[1], B[0], B[3]], [B[2], B[1], w, B[3]]]); } else final(PCs[0], [[0, 0, w, h]]);
      gl.disable(gl.SCISSOR_TEST); gl.bindVertexArray(null); gl.activeTexture(gl.TEXTURE0); gl.depthMask(true); gl.enable(gl.DEPTH_TEST); K.target = null;
    };
    return K;
  };
})();

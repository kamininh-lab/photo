'use strict';
// ============================================================
//  m_cel.js : セルルック（第 2 版の描き方）の人物を、校舎の絵の中に描く。材質に影の色 s1・s2 が付いた GLB（紅・蒼・昔の四角の 3 人）に使う
//    CEL.add(K, id, js)          hrLoad で、K.load のあと・CHARB.create の前に 1 度：部品の番号（線画に使う）と、影用の粗い面をつなぐ
//    CEL.pass(L, cam, A, R, w, h) hrDraw で、人物を描き終えたあと・校舎の絵へ重ねる前に：線画の絵を作り、重ねるプログラム（HL.pc）を選ぶ
//    K.one（描く）と K.moonPass（自分に落ちる影）は、この作りの人物のときだけ、ここの物にかわる。m_kv.js の描き方は、このプログラムが作れない端末の代わり
//  見た目の決まり：色は平ら・影ははっきり 2 段・部品のさかいに線・光の来る側のふちに細い光。その場の明るさ（g.lt）は、人ごとにかける
// ============================================================
const CEL = { on: false, K: null, ink: 0.92, rim: 0.75, dir: [0.75, 0.66], hair: 1, is: 0, far: [230, 640], lod: [0.0034, 0.0017, 0.0022], push: 0.008 };      // far = 線を弱めはじめる大きさ（1 m が写る画素の数。部品の線・髪の線）　lod = 粗い面にかえる遠さ（1 画素が何 m か。色・線画・前髪の影）　push = 粗い面のときだけ、輪かく線の面を奥へずらす長さ（m）
{
  const HEAD = '#version 300 es\nprecision highp float; precision highp int; precision highp sampler2D; precision highp sampler2DShadow;\n';
  const SKIN = 'in vec3 aPos; in vec3 aNor; in vec2 aUV; in vec4 aCol; in uvec4 aJ; in vec4 aW; layout(location = 6) in vec4 aG;\nuniform mat4 uVP, uM; uniform sampler2D uJT; uniform int uSkin;\n' +
    'mat4 jm(uint i){ int x = int(i) * 4; return mat4(texelFetch(uJT, ivec2(x, 0), 0), texelFetch(uJT, ivec2(x + 1, 0), 0), texelFetch(uJT, ivec2(x + 2, 0), 0), texelFetch(uJT, ivec2(x + 3, 0), 0)); }\n' +
    'mat4 model(){ if (uSkin == 0) return uM; return jm(aJ.x) * aW.x + jm(aJ.y) * aW.y + jm(aJ.z) * aW.z + jm(aJ.w) * aW.w; }\n';
  const TONE = HR_TONE;
  const VS = HEAD + SKIN + 'uniform float uOb; uniform vec3 uCam; out vec3 vP, vN; out vec2 vUV; out vec4 vC; flat out vec4 vG;\nvoid main(){ mat4 m = model(); vec4 p = m * vec4(aPos, 1.0); vP = p.xyz; vN = mat3(m) * aNor; vUV = aUV; vC = aCol; vG = aG; vec3 q = uCam - vP; p.xyz += q * (aG.w * uOb / max(length(q), 0.01)); gl_Position = uVP * p; }';
  // 細い毛（模様のいちばん右の列）は、輪かくの近くだけ
  const WISP = 'bool wisp(vec2 uv, float nv){ return uv.x > 0.8 && abs(uv.x * 5.0 - 4.5) * 2.4 > 1.0 - smoothstep(0.26, 0.66, nv); }\n';
  const FS = HEAD + WISP + KV.BY + TONE + [
    'in vec3 vP, vN; in vec2 vUV; in vec4 vC; flat in vec4 vG; out vec4 o;',
    'uniform sampler2D uT; uniform sampler2DShadow uSh, uSh2, uWs; uniform mat4 uLVP, uHVP, uWm; uniform vec3 uL, uLh, uCam, uS1, uS2, uTint, uHi, uInk, uHc, uFwd, uRt, uUp, uAmb, uWl; uniform vec4 uPar, uHot, uRing, uVw, uWp; uniform float uShOn, uFace, uFade, uExp, uBl, uDi, uSt, uFw; uniform vec2 uSp;',
    // uPar: x = 種類（0 布 1 肌 2 髪 3 金 4 つやのある黒 5 光る 6 銀 7 革 8 刃）, y = 1 影の境目, z = 2 影までの差, w = くぼみ（点の色）の効き
    'float aa(float e, float v){ float w = clamp(fwidth(v) * 0.75, 0.0012, 0.05); return smoothstep(e - w, e + w, v); }',
    'float cut(float s){ float w = clamp(fwidth(s) * 0.7, 0.05, 0.40); return smoothstep(0.5 - w, 0.5 + w, s); }',
    'float pcf(sampler2DShadow S, mat4 M, vec3 p, float r, float px, float b){ vec4 q = M * vec4(p, 1.0); vec3 c = q.xyz / q.w * 0.5 + 0.5; if (c.x < 0.0 || c.x > 1.0 || c.y < 0.0 || c.y > 1.0 || c.z > 1.0) return 1.0; float s = 0.0, w = 0.0; for (int i = -1; i <= 1; i++) for (int j = -1; j <= 1; j++) { float k = 1.0 - 0.22 * float(i * i + j * j); s += k * texture(S, vec3(c.xy + vec2(i, j) * px * r * 1.7, c.z - b)); w += k; } return s / w; }',
    // 校舎の影（日ざし）。uWp = 日ざしの影のききめ・屋内の日だまり・影の絵の有無・にじみの幅
    'float wsh(vec3 p, vec3 n){ if (uWp.z < 0.5) return 1.0; vec4 q = uWm * vec4(p + n * 0.02, 1.0); vec3 c = q.xyz / q.w * 0.5 + 0.5; if (c.x < 0.002 || c.x > 0.998 || c.y < 0.002 || c.y > 0.998 || c.z > 1.0) return 1.0; float s = 0.0, t = uWp.w; for (int i = 0; i < 4; i++) { float a = float(i) * 1.5708 + 0.6; s += textureLod(uWs, vec3(c.xy + vec2(cos(a), sin(a)) * t, c.z - 0.0006), 0.0); } return s * 0.25; }',
    // 見る向きに合わせて、顔の絵を少しずらす。原画のななめの顔は、口を手前へ寄せ、奥の目を少し広く描いてあるので。uVw = 口・目のずれ（mm）、奥（目がしらから外へ）・手前の目の広げ方。0 なら、何もしない
    'vec2 fwarp(vec2 uv){ float s = dot(normalize(uCam - uHc), uRt), a = abs(s), g = s < 0.0 ? -1.0 : 1.0; vec2 p = vec2((uv.x - 0.5) * 210.0 * g, (1.0 - uv.y) * 210.0 - 5.0); float m = abs(p.x), e = smoothstep(108.0, 114.0, p.y), w = smoothstep(34.0 + uVw.x * a, 44.0 + uVw.x * a, p.x), d = uVw.x * max(a * (1.0 - smoothstep(74.0, 80.0, p.y)) * (1.0 - w), (a - 1.6 * max(a - 0.46, 0.0)) * 0.72 * smoothstep(16.0, 40.0, m) * (1.0 - w * (1.0 - smoothstep(78.8, 80.0, p.y))));',
    '  if (g < 0.0 && p.x > 0.0 && p.x < 26.0 && p.y > 88.0 && p.y < 126.0) p.x += 1.3 * smoothstep(0.15, 0.55, a) * smoothstep(88.0, 93.0, p.y) * (1.0 - smoothstep(121.0, 126.0, p.y)) * p.x * (1.0 - smoothstep(6.0, 24.0, p.x)); bool n = p.x > 0.0; float c = n ? 60.0 : -26.0, t = c + (p.x - c - uVw.y * a) / (1.0 + (n ? uVw.w : uVw.z) * min(a * 2.2, 1.0)) + max(p.x - 66.0, 0.0) * max(a - 0.46, 0.0) * 6.0; t = min(t, max(p.x, 102.0)); return vec2(mix(p.x - d, mix(p.x, t, smoothstep(8.0, 20.0, m)), e) * g / 210.0 + 0.5, uv.y); }',
    'float hash(float n){ return fract(sin(n * 127.1) * 43758.5453); }',
    'float tri(float x){ return abs(fract(x) - 0.5) * 2.0; }',
    'void main(){',
    '  vec2 tu = vUV; if (uVw.x > 0.0) tu = fwarp(vUV); else if (uFace > 0.5 && uFace < 1.5) { float fx = tu.x - 0.5; tu.y -= uFw * (sqrt(fx * fx + 0.00265) - 0.0515); } vec4 tx = texture(uT, tu); if (tx.a < 0.4 || (uDi < 0.99 && uDi < by4(gl_FragCoord.xy))) discard; float k = uPar.x; vec3 vc = clamp(vC.rgb, 0.0, 1.0); float ao = vc.g, a0 = ao; bool skn = k > 0.5 && k < 1.5; if (skn) ao = max(ao, 0.70); vec3 base = tx.rgb * uTint;',
    '  if (k > 4.5 && k < 5.5) { vec3 g = tx.rgb * uTint * vC.rgb; o = vec4((g * g * 1.7 + g * 0.35) * uExp, 1.0); if (uBl > 0.5) { float a = uFade * vC.a; o = vec4((g * g * 1.6 + g * 0.5) * a * uExp, a * 0.55); } return; }',
    '  vec3 N = normalize(vN), G; vec3 Vw = normalize(uCam - vP); if (!gl_FrontFacing) N = -N; G = N; bool hair = k > 1.5 && k < 2.5, face = uFace > 0.5;',
    '  if (hair && wisp(vUV, dot(G, Vw))) discard;',
    '  vec3 L = face ? uLh : uL; float hl, sh = 1.0;',
    // 顔：頭を丸い玉とみなして、横から光が来たときだけ、なめらかな影の線を出す。髪の落ち影は、頭だけの細かい影の絵から
    '  if (face) { vec3 q = normalize(vP - uHc); float kf = smoothstep(-0.052, 0.004, dot(vP - uHc, uFwd)); N = normalize(mix(N, q, mix(0.45, 0.86, kf))); hl = dot(N, L) * 0.5 + 0.5 + mix(0.10, 0.19, kf); if (uShOn > 0.5) sh = cut(max(pcf(uSh2, uHVP, vP + G * 0.0012 + uFwd * 0.0016, 1.5, uSp.y, 0.0006), 1.0 - smoothstep(0.30, 0.62, dot(q, uFwd)))); }',
    '  else if (hair) hl = dot(N, L) * 0.5 + 0.5;',
    '  else { hl = dot(N, L) * 0.5 + 0.5; if (uShOn > 0.5) sh = cut(pcf(uSh, uLVP, vP + G * 0.0060 + L * 0.0050, 0.62, uSp.x, 0.0012)); }',
    '  float ws = wsh(vP, G); sh = min(sh, mix(1.0, cut(ws), uWp.x));',
    // 髪だけは、点の色で影の段を決める（0.66 より下 = 1 影、0.36 より下 = 2 影、0.16 より下 = 線の色）
    '  float x = hl + (hair ? 0.0 : (ao - 1.0) * uPar.w), ln = aa(uPar.y, x), lit = min(ln, sh), l2 = aa(uPar.y - uPar.z, hl + (hair ? 0.0 : (ao - 1.0) * uPar.w * 1.55)); if (skn || k < 0.5 || (k > 6.5 && k < 7.5)) { lit = min(lit, aa(0.55, a0)); l2 = min(l2, aa(0.30, a0)); } if (hair) { lit = min(lit, aa(0.66, ao)); l2 = min(l2, aa(0.36, ao)); lit = min(lit, l2); l2 = ao < 0.36 ? 0.0 : 1.0; }',
    // 目（青・紫の所と、白い光）は影にしない
    '  if (face && uFace < 1.5) { float iris = smoothstep(0.10, 0.22, tx.b - tx.g) + smoothstep(0.985, 0.998, tx.g) * 0.9; lit = max(lit, min(iris, 1.0)); }',
    '  vec3 c = mix(base * uS1, base, lit); c = mix(base * uS2, c, max(l2, lit));',
    '  if (k < 0.5) c = mix(c, min(base * uHi, vec3(1.0)), (1.0 - aa(0.5, vc.r)) * lit);',
    // ふちの桃色の光（原画の立ち絵）：見て左のふちに そった帯と、内がわへ上がる とげ。場所の印は、模様の座標（build の rimuv.js）。s = ふちからの近さ（0 = ふち）
    '  if (k < 0.5 && uVw.x < 0.0 && vUV.y < -0.02) { float nw = clamp(dot(N, Vw), 0.0, 1.0), s = 1.0 - sqrt(max(1.0 - nw * nw, 0.0)), sd = dot(N, normalize(vec3(-Vw.z, 0.42, Vw.x))), i = floor(vUV.x), r1 = fract(i * 0.618034), r2 = fract(i * 0.754878 + 0.3), t = max(0.0, 1.0 - abs(vUV.x - i - 0.22 - 0.56 * r1) / (0.12 + 0.09 * r2));',
    '    float w = -0.085 * vUV.y + min(-vUV.y, 1.0) * vc.b * step(0.48, fract(i * 0.569840 + 0.1)) * (0.38 + 0.30 * r2) * pow(t, 1.5), e = s - w, g = max(fwidth(e) * 0.7, 0.002); c = mix(c, vec3(0.871, 0.651, 0.647) * mix(0.90, 1.0, lit), (1.0 - smoothstep(-g, g, e)) * smoothstep(0.04, 0.10, min(sd, dot(N.xz, vec2(-Vw.z, Vw.x)) + 0.06)) * smoothstep(0.012, 0.030, w) * -uVw.x); }',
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
    '  c *= uAmb; c = mix(c, uHot.rgb, uHot.a); c = max(mix(vec3(dot(c, vec3(0.299, 0.587, 0.114))), c, uSt), 0.0); o = vec4(hdr(c, 0.90) * uWl * (1.0 + uWp.y * ws * smoothstep(-0.05, 0.30, dot(G, uL))), 1.0); }'].join('\n');
  // 輪かく線。布が強くひねれて裏返った所は、描かない（黒い点になるので）。uLn.w = 目から見て、奥へずらす長さ（粗い面のときだけ。面のしわの所で、線の面が突きぬけて黒い点になるので）
  const LVS = HEAD + SKIN + 'uniform vec4 uLn; uniform vec3 uCam; flat out vec3 vC; out float vF;\nvoid main(){ mat4 m = model(); vec3 n = normalize(mat3(m) * aNor); vec3 b = (m * vec4(aPos, 1.0)).xyz, e = normalize(uCam - b); vF = dot(n, e); float w = clamp(uLn.x * distance(b, uCam), uLn.y, uLn.z) * aCol.a * 2.0; vC = aCol.rgb; gl_Position = uVP * vec4(b + n * (w - 0.0011 * aCol.a * 2.0) - e * uLn.w, 1.0); }';
  const LFS = HEAD + KV.BY + TONE + 'flat in vec3 vC; in float vF; out vec4 o; uniform float uDi, uSt; uniform vec3 uWl; uniform vec4 uHot; void main(){ if (vF > 0.5 || (uDi < 0.99 && uDi < by4(gl_FragCoord.xy))) discard; vec3 c = mix(vC, uHot.rgb, uHot.a); o = vec4(hdr(max(mix(vec3(dot(c, vec3(0.299, 0.587, 0.114))), c, uSt), 0.0), 0.90) * uWl, 1.0); }';
  // 線画と ふちの光のための絵：R = 部品の番号（景色と、この作りでない人は 0）、G = 奥ゆき（m）、B = 線の濃さ（0〜1）＋髪なら 2 ＋人の番号 × 4、A = ふちの光の強さ
  const IVS = HEAD + SKIN + 'uniform vec4 uDr; uniform vec3 uCam; uniform float uOb; flat out vec4 vG; out float vD; out vec2 vUV; out vec3 vN, vV;\nvoid main(){ mat4 m = model(); vec4 p = m * vec4(aPos, 1.0); vG = aG; vD = dot(uDr, p); vUV = aUV; vN = mat3(m) * aNor; vV = uCam - p.xyz; p.xyz += vV * (aG.w * uOb / max(length(vV), 0.01)); gl_Position = uVP * p; }';
  const IFS = HEAD + WISP + KV.BY + 'flat in vec4 vG; in float vD; in vec2 vUV; in vec3 vN, vV; out vec4 o; uniform float uIb, uKd, uDi, uIs; uniform vec2 uKk; void main(){ if (uDi < 0.99 && uDi < by4(gl_FragCoord.xy / uIs)) discard; bool h = uKd > 1.5 && uKd < 2.5; if (h && wisp(vUV, abs(dot(normalize(vN), normalize(vV))))) discard; float id = floor(vG.x * 255.0 + 0.5) + floor(vG.y * 255.0 + 0.5) * 256.0; o = uIb > -0.5 ? vec4(id + 1.0, vD, clamp(vG.z * uKk.x, 0.0, 1.0) + (h ? 2.0 : 0.0) + uIb * 4.0, (h ? 1.0 : vG.w) * uKk.y) : vec4(0.0, vD, 0.0, 0.0); }';
  // 線画の絵の下地：校舎の奥ゆき
  const ZFS = HEAD + 'uniform sampler2D uT; uniform ivec2 uO; uniform float uIs; uniform vec3 uAb; out vec4 o; void main(){ float d = texelFetch(uT, ivec2(gl_FragCoord.xy / uIs) + uO, 0).r, z = d * 2.0 - 1.0; o = vec4(0.0, d > 0.999999 ? 1000.0 : clamp(uAb.y / (z - uAb.x) - uAb.z, -200.0, 1000.0), 0.0, 0.0); gl_FragDepth = d; }';
  // 校舎の絵へ重ねる。n = 0 は、もとと同じ。1・2 は、線画とふちの光も重ねる（2 = 線画の絵が 2 倍の細かさ。1 画素を 4 か所で見る）
  const HC = '#version 300 es\nprecision highp float; precision highp sampler2D; uniform ivec2 uO; uniform sampler2D uT, uD; out vec4 o;\n' + HR_OVER;
  const PCF = n => !n ? HC + 'void main(){ ivec2 p = ivec2(gl_FragCoord.xy) - uO; vec4 c = texelFetch(uT, p, 0); if (c.a < 0.004) discard; o = over(c, p); gl_FragDepth = texelFetch(uD, p, 0).r; }' : HC +
    'uniform sampler2D uI; uniform vec4 uLs, uRl; uniform vec3 uRc, uWl[3]; uniform vec2 uLk[3]; uniform ivec4 uBx;\n' +
    'vec4 idn(vec2 p){ return texelFetch(uI, ivec2(clamp(p * uLs.z, vec2(0.0), vec2(textureSize(uI, 0) - 1))), 0); }\n' +
    // ほどいた形：x = 人と部品の番号、y = 奥ゆき、z = 線の濃さ、w = 髪か
    'vec4 dec(vec4 q){ float p = floor(q.b * 0.25), b = q.b - p * 4.0, h = step(1.5, b); return vec4(q.r > 0.5 ? q.r + p * 4096.0 : 0.0, q.g, b - h * 2.0, h); }\n' +
    // 部品の番号が変わる所に線。手前（または同じ奥ゆき）の側にだけ引く。輪かくの外の線は、ふくらませた面が受け持つ
    'vec2 lk;\nfloat ln1(vec4 a, vec2 p){ vec4 b = dec(idn(p)); return b.x > 0.5 && b.x != a.x && a.y <= b.y + 0.004 ? min(a.z, b.z) * (min(a.w, b.w) > 0.5 ? lk.y : lk.x) : 0.0; }\n' +
    (n < 2 ? 'float ink(vec2 p, vec4 a){ float s = 0.0, r = uLs.x, q = r * 0.55; vec2 u = vec2(r, 0.0), v = vec2(r * 0.5, r * 0.866), w = vec2(q * 0.866, q * 0.5), z = vec2(0.0, q); s += ln1(a, p + u) + ln1(a, p - u) + ln1(a, p + v) + ln1(a, p - v) + ln1(a, p + vec2(-v.x, v.y)) + ln1(a, p + vec2(v.x, -v.y)); s *= 0.14; s += 0.26 * (ln1(a, p + w) + ln1(a, p - w) + ln1(a, p + z) + ln1(a, p - z) + ln1(a, p + vec2(-w.x, w.y)) + ln1(a, p + vec2(w.x, -w.y))); return min(s, 1.0); }\n'
      : 'float ink6(vec2 p, vec4 a, float t){ float c = cos(t), n = sin(t), r = uLs.x, q = r * 0.55; vec2 u = vec2(c, n) * r, v = vec2(c * 0.5 - n * 0.866, n * 0.5 + c * 0.866), w = v * r, x = (v - vec2(c, n)) * r, y = v * q, z = (v - vec2(c, n)) * q; return min(0.28 * (ln1(a, p + u) + ln1(a, p - w) + ln1(a, p + x)) + 0.52 * (ln1(a, p - vec2(c, n) * q) + ln1(a, p + y) + ln1(a, p - z)), 1.0); }\n') +
    // ふちの光：光の来る向き（R.xy）のとなりが、4.5 cm より奥（空・床・後ろの人）なら光る。髪の房どうしでは、25 cm より奥のときだけ
    'float rim(vec2 p, vec4 q, vec4 R){ float e = 0.0; for (int i = 0; i < 3; i++) { vec4 n = dec(idn(p + R.xy * R.z * (0.60 + 0.20 * float(i)))); e += n.y > q.y + (min(n.w, q.w) > 0.5 ? 0.25 : 0.045) ? 0.3334 : 0.0; } return e; }\n' +
    'void main(){ ivec2 p0 = ivec2(gl_FragCoord.xy) - uO; vec4 c = texelFetch(uT, p0, 0); if (c.a < 0.004) discard; gl_FragDepth = texelFetch(uD, p0, 0).r;\n' +
    ' if (p0.x >= uBx.x && p0.y >= uBx.y && p0.x < uBx.z && p0.y < uBx.w) { float sI = 0.0, sR = 0.0; int pn = 0; vec2 p, g = vec2(p0) + 0.5; vec4 q, t;' + (n > 1 ? [0, 1, 2, 3] : [0]).map(j => ' p = g + vec2(' + (n > 1 ? (j & 1 ? '0.25' : '-0.25') + ', ' + (j < 2 ? '-0.25' : '0.25') : '0.0') + '); t = idn(p); if (t.r > 0.5) { q = dec(t); pn = min(int(t.b * 0.25), 2); lk = uLk[pn]; if (t.a > 0.0) sR += rim(p, q, uRl) * t.a; sI += ' + (n > 1 ? 'ink6(p, q, ' + (j * 0.2618).toFixed(4) + ')' : 'ink(p, q)') + '; }').join('') + '\n' +
    '  if (sI + sR > 0.0) { const float n = ' + (n > 1 ? '4.0' : '1.0') + '; vec3 wl = uWl[pn], d = ldr(c.rgb / c.a / wl); if (sR > 0.0) d = mix(d, min(d * 1.15 + uRc * (0.30 + 0.55 * d), vec3(1.0)), sR / n * uRl.w); if (sI > 0.0) d = mix(d, d * d * 0.34, sI / n * uLs.y); c.rgb = hdr(d, 0.94) * wl * c.a; } }\n o = over(c, p0); }';

  let K, gl, P, PL, PI, PZ, PC = [], sT, white; const WL = new Float32Array(9).fill(1), LK = new Float32Array(6).fill(1), cl = (v, a, b) => Math.min(b, Math.max(a, v)), NOVP = new Float32Array([0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 9, 9, 9, 1]), M = KV.M, nrm = KV.nrm, HN = 1024;
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const seen = p => { if (K.hide[p.name] || K.hide[p.node.name]) return false; const w = p.node.w; return p.skin || Math.abs(w[0]) + Math.abs(w[1]) + Math.abs(w[2]) > 0.01; };
  const bones = (u, f) => { gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, f.jTs[0]); gl.uniform1i(u.uJT, 2); };
  const put = (u, p, q) => { gl.uniform1i(u.uSkin, p.skin ? 1 : 0); gl.uniformMatrix4fv(u.uM, false, p.node.w); gl.bindVertexArray(q.vao); gl.drawElements(gl.TRIANGLES, q.n, q.t, 0); };
  function depthTex(n) { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, n, n); for (const [q, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, q, v); return t; }
  function init(K0) {
    K = CEL.K = K0; gl = K.gl; gl.activeTexture(gl.TEXTURE0); P = K.prog(VS, FS); PL = K.prog(LVS, LFS); PI = K.prog(IVS, IFS); PZ = K.prog(K.QV, ZFS); PC = [0, 1, 2].map(n => K.prog(K.QV, PCF(n))); gl.vertexAttrib4f(6, 0, 0, 1, 1); sT = depthTex(4);
    white = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, white); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([255, 255, 255, 255])); gl.bindTexture(gl.TEXTURE_2D, null);
    const one = K.one, moon = K.moonPass, cast = K.castPrims; K.one = (cam, o, f) => f.cel ? draw(cam, o || {}, f) : one(cam, o, f);
    // 影の絵を描くときだけ、粗い面にかえる
    const coarse = fn => function () { const T = []; for (const f of K.shown.concat(K.cur ? [K.cur] : [])) if (f.cel && !f.coarse) { f.coarse = 1; T.push(f); for (const p of f.prims) if (p.sil) { p.full = [p.vao, p.n, p.t]; p.vao = p.sil.vao; p.n = p.sil.n; p.t = p.sil.t; } } try { return fn.apply(null, arguments); } finally { for (const f of T) { f.coarse = 0; for (const p of f.prims) if (p.full) { [p.vao, p.n, p.t] = p.full; p.full = null; } } } };
    K.castPrims = coarse(cast); const moon2 = coarse(moon); K.moonPass = function (i, L) { const q = moon2.apply(null, arguments); for (const f of K.shown) if (f.cel) headPass(f, L); return q; };
  }
  CEL.add = function (K0, id, js) {
    K0.faceDrop = (eye, x) => faceW(eye, K0.cur && K0.cur.hl) * (Math.hypot(x * 5.15, 0.0515) - 0.0515) / 5.2;      // 目の光（覚醒）の高さを、ずらした顔の絵に合わせる
    if (!js.materials.some(m => m.extras && m.extras.s1)) return;
    // この描き方のプログラムが作れない端末では、m_kv.js のふつうの描き方にする（ページは止めない）。点の色は、この描き方だけの印（影の段・つや）なので、人ごとに切る
    if (!CEL.on && !CEL.bad) { try { init(K0); CEL.on = true; } catch (e) { CEL.bad = String(e && e.message || e).slice(0, 300); console.warn('セルルックの描き方が使えないので、ふつうの描き方にします: ' + CEL.bad); } }
    if (CEL.bad) { const g = K0.gl; for (const p of K0.figs[id].prims) if (!p.line && p.x.kind !== 5) { g.bindVertexArray(p.vao); g.disableVertexAttribArray(3); } g.bindVertexArray(null); g.vertexAttrib4f(3, 1, 1, 1, 1); return; }
    const f = K.figs[id]; f.cel = 1; let i = 0;
    const buf = a => { if (!a.vbo) { a.vbo = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, a.vbo); gl.bufferData(gl.ARRAY_BUFFER, a.arr, gl.STATIC_DRAW); } gl.bindBuffer(gl.ARRAY_BUFFER, a.vbo); return a; };
    for (const n of js.nodes) if (n.mesh !== undefined) for (const pr of js.meshes[n.mesh].primitives) {
      const p = f.prims[i++], X = pr.extras || {}, gid = pr.attributes._GID; if (gid !== undefined) { const a = js.accessors[gid]; gl.bindVertexArray(p.vao); buf(a); gl.enableVertexAttribArray(6); gl.vertexAttribPointer(6, a.nc, a.componentType, !!a.normalized, 0, 0); a.arr = null; }
      p.lod = p; for (const k of ['sil', 'lod']) if (X[k] !== undefined) { const v = gl.createVertexArray(); gl.bindVertexArray(v); [['POSITION', 0], ['NORMAL', 1], ['TEXCOORD_0', 2], ['COLOR_0', 3], ['JOINTS_0', 4], ['WEIGHTS_0', 5], ['_GID', 6]].forEach(q => { const ai = pr.attributes[q[0]]; if (ai === undefined || (k === 'sil' && (q[1] === 1 || q[1] === 3 || q[1] === 6))) return; const a = buf(js.accessors[ai]); gl.enableVertexAttribArray(q[1]); if (q[1] === 4) gl.vertexAttribIPointer(4, 4, a.componentType, 0, 0); else gl.vertexAttribPointer(q[1], a.nc, a.componentType, !!a.normalized, 0, 0); }); const I = js.accessors[X[k]], b = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, b); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, I.arr, gl.STATIC_DRAW); p[k] = { vao: v, n: I.count, t: I.componentType }; I.arr = null; }
      gl.bindVertexArray(null);
    }
  };
  // 頭にあたる光：横の向きは、顔の正面から左右 50 度までにおさめ、高さはいつも少し上から（どの向きでも、前髪の影がきれいに落ちる）
  function headLight(f, light) {
    const h = K.byName.head, w = h.w, l = K.turn(f, light), s = Math.hypot(w[0], w[1], w[2]) || 1, X = [w[0] / s, w[1] / s, w[2] / s], Y = [w[4] / s, w[5] / s, w[6] / s], Z = [w[8] / s, w[9] / s, w[10] / s], A = 0.87; let a = Math.atan2(dot(l, X), dot(l, Z)); a = Math.max(-A, Math.min(A, Math.abs(a) > 1.9 ? (a > 0 ? 1 : -1) * A * (3.1416 - Math.abs(a)) / 1.2416 : a));
    const mk = p => [0, 1, 2].map(i => X[i] * p[0] + Y[i] * p[1] + Z[i] * p[2]), e = 0.84, c = Math.cos(e), o = mk([0, 0.115 * s, 0.004 * s]), as = a * 0.18, es = 0.20, ce = Math.cos(es); return { L: nrm(mk([Math.sin(a) * c, Math.sin(e), Math.cos(a) * c])), S: nrm(mk([Math.sin(as) * ce, Math.sin(es), Math.cos(as) * ce])), F: Z, c: [w[12] + o[0], w[13] + o[1], w[14] + o[2]], up: Y, s };
  }
  // 粗い面で描くか。境目のまわりで行ったり来たりしないように、いちど粗くしたら、1 割よるまで戻さない（i = CEL.lod の番号、k = 境目にかける数）
  const lo = (f, i, k) => { const q = f.los || (f.los = [false, false, false]); return (q[i] = f.px > CEL.lod[i] * (k || 1) * (q[i] ? 0.9 : 1)); };
  // 前髪の影：頭だけの細かい影の絵
  function headPass(f, light) {
    K.use(f); const h = f.hl = headLight(f, light), L = h.S, q = h.c, r = 0.215 * h.s, D = K.PD; if (!f.hm) { f.hm = { t: depthTex(HN), b: gl.createFramebuffer() }; gl.bindFramebuffer(gl.FRAMEBUFFER, f.hm.b); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, f.hm.t, 0); gl.drawBuffers([gl.NONE]); gl.readBuffer(gl.NONE); }
    f.hvp = M.mul(M.ortho(r * 2, r * 2, 0.05, 1.2), M.look([q[0] + L[0] * 0.6, q[1] + L[1] * 0.6, q[2] + L[2] * 0.6], q, [0, 1, 0.02])); gl.bindFramebuffer(gl.FRAMEBUFFER, f.hm.b); gl.viewport(0, 0, HN, HN); gl.disable(gl.SCISSOR_TEST); gl.depthMask(true); gl.clear(gl.DEPTH_BUFFER_BIT); gl.enable(gl.DEPTH_TEST); gl.disable(gl.CULL_FACE); gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(1, 1);
    gl.useProgram(D.p); gl.uniformMatrix4fv(D.u.uVP, false, f.hvp); bones(D.u, f); const far = lo(f, 2); for (const p of f.prims) if (!p.line && p.x.kind === 2 && seen(p)) put(D.u, p, far ? p.lod : p); gl.disable(gl.POLYGON_OFFSET_FILL); gl.bindVertexArray(null); gl.bindFramebuffer(gl.FRAMEBUFFER, K.target);
  }
  // 顔の絵は、見下ろすと まゆと目じりが上がり（うつむくと怒って見える）、見上げると下がって見える。その分だけ絵をずらして、描いたとおりの表情に見せる（広場・谷山の空の kv.js と同じ式）
  const faceW = (eye, h) => { if (!h || !h.up) return 0; const d = [eye[0] - h.c[0], eye[1] - h.c[1], eye[2] - h.c[2]], u = dot(d, h.up), f = dot(d, h.F), n = Math.max(0.001, Math.sqrt(Math.max(0, dot(d, d) - u * u))); return 0.44 * Math.max(-0.7, Math.min(0.7, u / n)) * Math.max(0, Math.min(1, f / n)); };
  function draw(cam, o, f) {
    const u = P.u, hl = f.hl || headLight(f, K.light), W = f.world || K.world, di = f.di === undefined ? 1 : f.di, hot = f.hot || o.hot || K.hot, H = K.head(); gl.enable(gl.DEPTH_TEST); gl.depthMask(true); gl.useProgram(P.p);
    gl.uniformMatrix4fv(u.uVP, false, cam.vp); gl.uniformMatrix4fv(u.uLVP, false, f.sh ? f.sh.loc || M.mul(f.sh.vp, f.m) : NOVP); gl.uniformMatrix4fv(u.uHVP, false, f.hvp || NOVP); gl.uniform2f(u.uSp, 1 / (K.moonN || 1024), 1 / HN); gl.uniform1f(u.uDi, di); gl.uniform3fv(u.uAmb, f.amb); gl.uniform3fv(u.uL, K.turn(f, K.light)); gl.uniform3fv(u.uLh, hl.L); gl.uniform3fv(u.uHc, hl.c); gl.uniform3fv(u.uUp, hl.up); gl.uniform3fv(u.uFwd, hl.F); gl.uniform3fv(u.uRt, H[1]); gl.uniform3fv(u.uCam, cam.eye); gl.uniform1f(u.uFade, o.fade === undefined ? 1 : o.fade); gl.uniform1f(u.uExp, (o.exp || 1) * K.exp); gl.uniform4fv(u.uHot, hot);
    gl.uniform1f(u.uFw, faceW(cam.eye, hl)); gl.uniform1f(u.uSt, K.sat); gl.uniform3fv(u.uWl, W.l); gl.uniform4f(u.uWp, W.out, W.patch, W.tex ? 1 : 0, W.px); gl.uniformMatrix4fv(u.uWm, false, W.tex ? M.mul(W.vp, f.m) : M.id()); const tx = (n, t, un) => { gl.activeTexture(gl.TEXTURE0 + n); gl.bindTexture(gl.TEXTURE_2D, t); gl.uniform1i(un, n); }; tx(7, W.tex || sT, u.uWs); tx(1, f.sh ? f.sh.t : sT, u.uSh); tx(12, f.hm ? f.hm.t : sT, u.uSh2); bones(u, f); gl.activeTexture(gl.TEXTURE0); gl.uniform1i(u.uT, 0);
    const on = K.shadowOn && f.sh ? 1 : 0, far = lo(f, 0), each = p => { const x = p.x; gl.uniform1f(u.uOb, x.kind === 2 ? 0.01275 : 0); gl.uniform1f(u.uBl, x.blend ? 1 : 0); gl.uniform3fv(u.uS1, x.s1 || [0.7, 0.6, 0.72]); gl.uniform3fv(u.uS2, x.s2 || [0.5, 0.4, 0.55]); gl.uniform3fv(u.uTint, x.tint || [1, 1, 1]); gl.uniform4f(u.uPar, x.kind || 0, x.edge === undefined ? 0.5 : x.edge, x.gap === undefined ? 0.27 : x.gap, x.ao === undefined ? 0.55 : x.ao); gl.uniform1f(u.uFace, x.face || 0); gl.uniform4fv(u.uVw, x.vw || [0, 0, 0, 0]); gl.uniform1f(u.uShOn, x.nosh ? 0 : on); gl.uniform3fv(u.uHi, x.hi || [1, 1, 1]); gl.uniform3fv(u.uInk, x.ink || [0.1, 0.05, 0.1]); gl.uniform4fv(u.uRing, x.ring || [0.43, 0.075, 0.018, 5.2]); gl.bindTexture(gl.TEXTURE_2D, p.over || (p.tx >= 0 ? K.tex[p.tx] : white)); if (p.two) gl.disable(gl.CULL_FACE); else gl.enable(gl.CULL_FACE); put(u, p, far ? p.lod : p); };
    gl.frontFace(gl.CCW); gl.cullFace(gl.BACK); for (const p of f.prims) if (!p.line && !p.x.blend && seen(p)) each(p);
    if (o.lines !== false) { const v = PL.u; gl.useProgram(PL.p); gl.uniformMatrix4fv(v.uVP, false, cam.vp); gl.uniform3fv(v.uCam, cam.eye); gl.uniform4f(v.uLn, K.lineK, 0.0004, 0.0042, far ? CEL.push : 0); gl.uniform1f(v.uDi, di); gl.uniform1f(v.uSt, K.sat); gl.uniform3fv(v.uWl, W.l); gl.uniform4fv(v.uHot, hot); bones(v, f); gl.enable(gl.CULL_FACE); for (const p of f.prims) if (p.line && seen(p)) put(v, p, p); }
    const bl = f.prims.filter(p => p.x.blend && seen(p)); if (bl.length) { gl.useProgram(P.p); gl.activeTexture(gl.TEXTURE0); gl.enable(gl.BLEND); gl.blendFuncSeparate(gl.ONE, gl.ONE_MINUS_SRC_ALPHA, gl.ZERO, gl.ONE); gl.depthMask(false); bl.forEach(each); gl.depthMask(true); gl.disable(gl.BLEND); }
    gl.disable(gl.CULL_FACE); gl.bindVertexArray(null);
  }
  // 線画の絵は、人物の絵（m_hero.js の HL.pool。大きさは 3 とおり）ごとに持つ。大きさが行ったり来たりしても、作り直さない
  CEL.free = A => { const f = A.ink; if (f) { gl.deleteFramebuffer(f.b); gl.deleteTexture(f.t); gl.deleteRenderbuffer(f.d); A.ink = null; } };
  function layer(A, is) {
    const w = A.w * is, h = A.h * is; if (A.ink && A.ink.w === w && A.ink.h === h) return A.ink; CEL.free(A);
    const fb = A.ink = { w, h, t: gl.createTexture(), d: gl.createRenderbuffer(), b: gl.createFramebuffer() }; gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, fb.t); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA16F, w, h); for (const q of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, q, gl.NEAREST); gl.bindRenderbuffer(gl.RENDERBUFFER, fb.d); gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT24, w, h);
    gl.bindFramebuffer(gl.FRAMEBUFFER, fb.b); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, fb.t, 0); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, fb.d); return fb;
  }
  const hit = (a, b) => a[0] < b[0] + b[2] && b[0] < a[0] + a[2] && a[1] < b[1] + b[3] && b[1] < a[1] + a[3];
  // L = 描いた人物、cam = カメラ、A = 人物の絵、R = その絵の、画面の中の四角
  CEL.pass = function (L, cam, A, R, w, h) {
    if (!CEL.on) return; HL.pc = PC[0]; const C = L.filter(g => g.f.cel), fy = Math.hypot(cam.vp[1], cam.vp[5], cam.vp[9]); let g = null, dn = 99; for (const c of C) { const d = Math.max(0.5, Math.hypot(c.x - cam.eye[0], c.y + 1.2 - cam.eye[1], c.z - cam.eye[2])); c.f.px = 2 * d / fy / h; if (d < dn) { dn = d; g = c; } } if (!g || CEL.ink <= 0 && CEL.rim <= 0) return; const B0 = hrUni(C);      // g = いちばん近い人（奥ゆきは、この人からの差で書く）
    const ps = Math.max(1, h / 900), e = Math.ceil(6 * ps), x0 = Math.max(0, B0[0] - R[0] - e), y0 = Math.max(0, B0[1] - R[1] - e), x1 = Math.min(A.w, B0[0] - R[0] + B0[2] + e), y1 = Math.min(A.h, B0[1] - R[1] + B0[3] + e); if (x1 <= x0 || y1 <= y0) return;
    const is = CEL.is || (RD.q >= 2 && A.w * A.h <= 1.2e6 ? 2 : 1), F = layer(A, is), v = cam.vp, ww = v[3] * v[3] + v[7] * v[7] + v[11] * v[11], al = (v[2] * v[3] + v[6] * v[7] + v[10] * v[11]) / ww, be = v[14] - al * v[15], d0 = v[3] * g.x + v[7] * (g.y + 0.9) + v[11] * g.z + v[15];
    gl.bindFramebuffer(gl.FRAMEBUFFER, F.b); gl.viewport(0, 0, F.w, F.h); gl.disable(gl.BLEND); gl.disable(gl.CULL_FACE); gl.enable(gl.DEPTH_TEST); gl.depthMask(true); gl.colorMask(true, true, true, true); gl.depthFunc(gl.ALWAYS);
    gl.useProgram(PZ.p); gl.uniform2i(PZ.u.uO, R[0], R[1]); gl.uniform1f(PZ.u.uIs, is); gl.uniform3f(PZ.u.uAb, al, be, d0); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, RD.t.depth); gl.uniform1i(PZ.u.uT, 0); gl.bindVertexArray(K.quad); hrTiles(C, R, A, is, e, () => gl.drawArrays(gl.TRIANGLES, 0, 3)); gl.scissor(x0 * is, y0 * is, (x1 - x0) * is, (y1 - y0) * is); gl.depthFunc(gl.LEQUAL);
    gl.viewport(-R[0] * is, -R[1] * is, w * is, h * is); gl.useProgram(PI.p); const u = PI.u; gl.uniform1f(u.uIs, is); gl.frontFace(gl.CCW); gl.cullFace(gl.BACK);
    // この作りでない人は、重なっているときだけ、奥ゆきだけを描く（その人の上に、線が出ないように）
    for (const o of L) { const f = o.f, cel = !!f.cel; if (!cel && !hit(o.box, B0)) continue; K.use(f); const c = K.view(cam, f), q = c.vp, di = f.di === undefined ? 1 : f.di; gl.uniformMatrix4fv(u.uVP, false, q); gl.uniform4f(u.uDr, q[3], q[7], q[11], q[15] - d0); gl.uniform3fv(u.uCam, c.eye); gl.uniform1f(u.uDi, di); gl.uniform1f(u.uIb, cel ? HR.ids.indexOf(o.id) : -1); gl.uniform2f(u.uKk, di, di < 0.99 || f.hot ? 0 : 1); bones(u, f);
      const far = cel && lo(f, 1, is); for (const p of f.prims) { if (p.line || p.x.blend || (cel && p.x.kind === 5) || !seen(p)) continue; if (p.two) gl.disable(gl.CULL_FACE); else gl.enable(gl.CULL_FACE); gl.uniform1f(u.uKd, p.x.kind || 0); gl.uniform1f(u.uOb, cel && p.x.kind === 2 ? 0.01275 : 0); put(u, p, far ? p.lod : p); } }
    gl.bindVertexArray(null); gl.disable(gl.SCISSOR_TEST); gl.disable(gl.CULL_FACE); const pc = HL.pc = PC[is], U = pc.u; gl.useProgram(pc.p); gl.activeTexture(gl.TEXTURE13); gl.bindTexture(gl.TEXTURE_2D, F.t); gl.uniform1i(U.uI, 13); gl.uniform4f(U.uLs, 1.5 * ps, CEL.ink, is, 0); gl.uniform4f(U.uRl, CEL.dir[0], CEL.dir[1], 3.2 * ps, CEL.rim); gl.uniform3fv(U.uRc, K.rim);
    // 線の強さは人ごと：小さく写る人は弱く（m = 1 m が写る画素の数）
    for (const c of C) { const i = HR.ids.indexOf(c.id), m = 1 / (c.f.px * ps), k = c.f.hot ? 1 - c.f.hot[3] : 1; WL.set(c.lt.l, i * 3); LK[i * 2] = k * cl(Math.pow(m / CEL.far[0], 0.8), 0.12, 1); LK[i * 2 + 1] = k * CEL.hair * (is > 1 ? 1 : 0.6) * cl(m / CEL.far[1], 0.26, 1); } gl.uniform3fv(U['uWl[0]'], WL); gl.uniform2fv(U['uLk[0]'], LK); gl.uniform4i(U.uBx, x0, y0, x1, y1); gl.activeTexture(gl.TEXTURE0);
  };
}

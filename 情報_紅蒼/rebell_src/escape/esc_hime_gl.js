// ===== esc_hime_gl.js =====

// ============================================================
//  esc_hime_gl.js : 主人公の 3D モデルを、城の絵の中に描く（2026-12-31）
//  ・見た目の決まりは、姫の 3D モデルの表示エンジン（3D モデルの 作成用/台本 の view/kv.js）と同じ：色は平ら・影ははっきり 2 段・部品のさかいに線・ふちに細い光
//    数も式も写してあるので、見て回せるページと同じ顔・同じ服の色になる。ちがうのは、城の明かりの色を最後にかけることだけ
//  ・描く順（HimeGL.render）
//     1 影の絵を 3 枚：自分に落ちる影・前髪が顔に落とす影・城の床や壁に落ちる影
//     2 城の床や壁を、姫の影で暗くする
//     3 姫だけを別の絵に、ふちをなめらかに描く → 線画とふちの光を重ねる → 城の絵の上へ（奥行きも書くので、霧や煙は正しく前後する）
//  ・モデルの入れ物（data/hime.kvz）の中身：[目印 KVH1][見出しの長さ][見出し JSON][数の列…][絵 WebP…]。数の列は、となりとの差を、下の桁と上の桁に分けてある
//  ・ここは描くだけ。どんな姿勢か・どこにいるか・光の色は、esc_hime.js が決めて渡す
// ============================================================
const HimeGL = (() => {
  const { sqrt, abs, min, max, sin, cos, atan2, hypot, floor, ceil, PI } = Math, cl = (v, a, b) => v < a ? a : v > b ? b : v;
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], crs = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], nrm = a => { const l = hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
  const mul = (a, b) => { const o = new Float32Array(16); for (let c = 0; c < 4; c++) for (let i = 0; i < 4; i++) o[c * 4 + i] = a[i] * b[c * 4] + a[4 + i] * b[c * 4 + 1] + a[8 + i] * b[c * 4 + 2] + a[12 + i] * b[c * 4 + 3]; return o; };
  const look = (e, t, u) => { const z = nrm([e[0] - t[0], e[1] - t[1], e[2] - t[2]]), x = nrm(crs(u, z)), y = crs(z, x); return new Float32Array([x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -dot(x, e), -dot(y, e), -dot(z, e), 1]); };
  const ortho = (w, h, n, f) => new Float32Array([2 / w, 0, 0, 0, 0, 2 / h, 0, 0, 0, 0, -2 / (f - n), 0, 0, 0, -(f + n) / (f - n), 1]);
  const move = (m, t) => { const o = new Float32Array(m); for (let i = 0; i < 4; i++) o[12 + i] = m[i] * t[0] + m[4 + i] * t[1] + m[8 + i] * t[2] + m[12 + i]; return o; };      // m × 平行移動

  // ============================================================
  //  絵を作るプログラム
  // ============================================================
  const HEAD = '#version 300 es\nprecision highp float; precision highp int; precision highp sampler2D; precision highp sampler2DShadow;\n';
  // 点の場所は 1/65535 きざみ（4 つ目の数は、マントとその飾りなら 1。いちばん外の布なので、カメラのほうへ uBi だけ前に出して、ひじや そでが突きぬけて見えないようにする。layers を見る）、向きは八面体に開いた 2 つの数。骨の行列は、横 3 行だけ
  const SKIN = 'in vec4 aPos; in vec2 aNor; in vec2 aUV; in vec4 aCol; in uvec4 aJ; in vec4 aW; in vec4 aG;\nuniform mat4 uVP; uniform vec3 uB0, uB1; uniform float uBi; uniform sampler2D uJT;\n' +
    'mat3x4 jm(uint i){ int x = int(i) * 3; return mat3x4(texelFetch(uJT, ivec2(x, 0), 0), texelFetch(uJT, ivec2(x + 1, 0), 0), texelFetch(uJT, ivec2(x + 2, 0), 0)); }\n' +
    'mat3x4 bone(){ mat3x4 m = jm(aJ.x) * aW.x; if (aW.y > 0.0) m += jm(aJ.y) * aW.y; if (aW.z > 0.0) m += jm(aJ.z) * aW.z + jm(aJ.w) * aW.w; return m; }\n' +
    'vec4 pt(){ return vec4(uB0 + aPos.xyz * uB1, 1.0); }\nvec3 nor(){ vec3 n = vec3(aNor, 1.0 - abs(aNor.x) - abs(aNor.y)); float t = max(-n.z, 0.0); n.x += n.x >= 0.0 ? -t : t; n.y += n.y >= 0.0 ? -t : t; return normalize(n); }\n';
  // 城の仕上げ（ACES）の向きと、その逆。hdr = 仕上がりが、もとの色になる明るさ
  const TONE = 'vec3 hdr(vec3 c, float m){ vec3 y = min(c * c, vec3(m)), A = 2.51 - 2.43 * y, B = 0.03 - 0.59 * y; return (sqrt(B * B + 0.56 * y * A) - B) / (2.0 * A); }\nvec3 ldr(vec3 x){ return sqrt(clamp(x * (2.51 * x + 0.03) / (x * (2.43 * x + 0.59) + 0.14), 0.0, 1.0)); }\n';
  // 城の仕上げが足す色のかたより（黒の持ち上げ・ゆるいコントラスト・影と光の色あい・彩度）を、あらかじめ引いておく。uGr = [1 / 彩度, 色あい, 黒の持ち上げ（1 で、ぴったり打ち消す）, 暗い所での沈みぐあい]
  const GRADE = 'uniform vec4 uGr; uniform vec3 uTs, uTh;\nvec3 fin(vec3 c){ vec3 y = pow(max(c, vec3(0.0)), vec3(2.0 + uGr.w)); y = max(y - vec3(0.0075, 0.0060, 0.0125) * uGr.z, 0.0) / (1.0 - 0.012 * uGr.z); y -= 0.07 * uGr.z * (y - y * y * (3.0 - 2.0 * y)); y /= mix(vec3(1.0), mix(uTs, uTh, smoothstep(0.0, 0.8, dot(y, vec3(0.299, 0.587, 0.114)))), uGr.y); y = mix(vec3(dot(y, vec3(0.299, 0.587, 0.114))), y, uGr.x); return sqrt(max(y, 0.0)); }\n';
  const VS = HEAD + SKIN + 'uniform vec4 uUv; uniform float uOb; uniform vec3 uCam; out vec3 vP, vN; out vec2 vUV; out vec4 vC;\nvoid main(){ mat3x4 m = bone(); vP = pt() * m; vN = nor() * mat3(m); vUV = uUv.xy + aUV * uUv.zw; vC = aCol; vec3 q = uCam - vP; gl_Position = uVP * vec4(vP + q * ((aG.w * uOb + aPos.w * uBi) / max(length(q), 0.01)), 1.0); }';
  const FS = HEAD + TONE + GRADE + [
    'in vec3 vP, vN; in vec2 vUV; in vec4 vC; out vec4 o;',
    'uniform sampler2D uT; uniform sampler2DShadow uSh, uSh2; uniform mat4 uLVP, uHVP; uniform vec3 uL, uLh, uCam, uS1, uS2, uTint, uHi, uInk, uHc, uFwd, uRt, uAl, uAs, uWl; uniform vec4 uPar, uHot; uniform float uShOn, uFace, uFw, uGold; uniform vec2 uSp; uniform int uPn;',
    // uPar: x = 種類（0 布 1 肌 2 髪 3 金 4 つやのある玉）, y = 1 影の境目, z = 2 影までの差, w = くぼみ（点の色）の効き
    'float aa(float e, float v){ float w = clamp(fwidth(v) * 0.75, 0.0012, 0.05); return smoothstep(e - w, e + w, v); }',
    'float cut(float s){ float w = clamp(fwidth(s) * 0.7, 0.05, 0.40); return smoothstep(0.5 - w, 0.5 + w, s); }',
    'float pcf(sampler2DShadow S, mat4 M, vec3 p, float r, float px, float b){ vec3 c = (M * vec4(p, 1.0)).xyz * 0.5 + 0.5; if (c.x < 0.0 || c.x > 1.0 || c.y < 0.0 || c.y > 1.0 || c.z > 1.0) return 1.0; float s = 0.0, w = 0.0, d = uPn > 1 ? 1.0 : 1.7, f = uPn > 1 ? 0.08 : 0.22; for (int i = -uPn; i <= uPn; i++) for (int j = -uPn; j <= uPn; j++) { float k = 1.0 - f * float(i * i + j * j); s += k * texture(S, vec3(c.xy + vec2(i, j) * px * r * d, c.z - b)); w += k; } return s / w; }',
    'void main(){',
    // 顔の絵は、見下ろすと まゆと目じりが上がって（怒って見える）、見上げると下がって見える。頭の丸みのぶんだけ絵をずらして、描いたとおりの表情に見せる
    '  vec2 tu = vUV; if ((uFace > 0.5 && uFace < 1.5) || uFace > 2.5) { float fx = tu.x - 0.5; tu.y -= uFw * (sqrt(fx * fx + 0.00265) - 0.0515); }',
    '  vec4 tx = texture(uT, tu); float k = uPar.x; vec3 vc = vC.rgb; float ao = vc.g, a0 = ao; bool skn = k > 0.5 && k < 1.5, hair = k > 1.5 && k < 2.5, face = uFace > 0.5; if (skn) ao = max(ao, 0.70); vec3 base = tx.rgb * uTint;',
    // 前髪に透ける、まゆと まつげ
    '  if (uFace > 2.5) { float a = tx.a * uHi.r * (1.0 - smoothstep(0.04, 0.10, tx.b - tx.r)) * (1.0 - smoothstep(0.335, 0.365, abs(tu.x - 0.5))); o = vec4(hdr(mix(fin(tx.rgb * uAl), uHot.rgb, uHot.a), 0.90) * uWl * a, a); return; }',
    '  vec3 N = normalize(vN), G, Vw = normalize(uCam - vP); if (!gl_FrontFacing) N = -N; G = N; vec3 L = face ? uLh : uL; float hl, sh = 1.0;',
    // 顔：頭を丸い玉とみなして、横から光が来たときだけ、なめらかな影の線を出す。髪の落ち影は、頭だけの細かい影の絵から
    '  if (face) { vec3 q = normalize(vP - uHc); float kf = smoothstep(-0.052, 0.004, dot(vP - uHc, uFwd)); N = normalize(mix(N, q, mix(0.45, 0.86, kf))); hl = dot(N, L) * 0.5 + 0.5 + mix(0.10, 0.19, kf); if (uShOn > 0.5) sh = cut(max(pcf(uSh2, uHVP, vP + G * 0.0012 + uFwd * 0.0016, 1.5, uSp.y, 0.0006), 1.0 - smoothstep(0.30, 0.62, dot(q, uFwd)))); }',
    '  else if (hair) hl = dot(N, L) * 0.5 + 0.5;',
    '  else { hl = dot(N, L) * 0.5 + 0.5; if (uShOn > 0.5) sh = cut(pcf(uSh, uLVP, vP + G * 0.0052 + L * 0.0040, 0.9, uSp.x, 0.0012)); }',
    // 髪だけは、点の色で影の段を決める（0.66 より下 = 1 影、0.36 より下 = 2 影、0.16 より下 = 線の色）
    '  float x = hl + (hair ? 0.0 : (ao - 1.0) * uPar.w), ln = aa(uPar.y, x), lit = min(ln, sh), l2 = aa(uPar.y - uPar.z, hl + (hair ? 0.0 : (ao - 1.0) * uPar.w * 1.55)); if (skn || k < 0.5) { lit = min(lit, aa(0.55, a0)); l2 = min(l2, aa(0.30, a0)); } if (hair) { lit = min(lit, aa(0.66, ao)); l2 = min(l2, aa(0.36, ao)); lit = min(lit, l2); l2 = ao < 0.36 ? 0.0 : 1.0; }',
    // 目（赤い所と、白い光）は影にしない
    '  if (face && uFace < 1.5) { float iris = smoothstep(0.10, 0.22, tx.b - tx.g) + smoothstep(0.985, 0.998, tx.g) * 0.9 + smoothstep(0.30, 0.38, tx.r - tx.g); lit = max(lit, min(iris, 1.0)); }',
    '  vec3 c = mix(base * uS1, base, lit); c = mix(base * uS2, c, max(l2, lit));',
    '  if (k < 0.5) c = mix(c, min(base * uHi, vec3(1.0)), (1.0 - aa(0.5, vc.r)) * lit);',
    '  vec3 R = reflect(-Vw, N); float ry = R.y * 0.5 + 0.5;',
    // 金：映りこみを 4 段の平らな色に
    '  if (k > 2.5 && k < 3.5) { float g = ry + 0.24 * dot(R, uL) + 0.06 * dot(R, uRt) + (ao - 1.0) * 0.45; vec3 m = mix(uS2, uS1, aa(0.16, g)); m = mix(m, vec3(1.0), aa(0.36, g)); m = mix(m, uS1, aa(0.50, g) * (1.0 - aa(0.57, g))); vec3 q = base * m; q = mix(q, uHi * mix(vec3(1.0), tx.rgb, uGold), aa(0.80, g)); c = mix(q * mix(vec3(1.0), uS1 * 1.15, 0.55), q, max(sh, 0.0)); lit = max(sh, 0.35); }',
    // 玉・真珠：決まった形の、平らな光
    '  if (k > 3.5) { float s = aa(0.955, max(dot(N, normalize(L + Vw)), 0.0)) + aa(0.62, ry) * (1.0 - aa(0.74, ry)) * 0.55; c = mix(c, uHi, min(s, 1.0) * mix(0.25, 1.0, lit)); }',
    // くぼみのいちばん奥は、線の色
    '  if (!face) c = mix(uInk, c, aa(0.16, a0));',
    '  c = fin(c * mix(uAs, uAl, lit)); c = mix(c, uHot.rgb, uHot.a); o = vec4(hdr(c, 0.90) * uWl, 1.0); }'].join('\n');
  // 輪かく線：ふくらませて裏返した面。布が強くひねれて裏返った所は、表へ出て黒い点になるので、描かない
  const LVS = HEAD + SKIN + 'uniform float uBk, uPk; uniform vec4 uLn; uniform vec3 uCam; out vec3 vC; out float vF;\nvoid main(){ mat3x4 m = bone(); vec3 n = normalize(nor() * mat3(m)), b = pt() * m, e = uCam - b; float d = length(e); e /= max(d, 0.01); vF = dot(n, e); float w = clamp(uLn.x * d, uLn.y, uLn.z), a = aCol.a * 2.0; vC = aCol.rgb; gl_Position = uVP * vec4(b + n * (w - 0.0011) * a - e * (uBk + uLn.w + max(w - 0.0018, 0.0) * uPk - aPos.w * uBi), 1.0); }';
  const LFS = HEAD + TONE + GRADE + 'in vec3 vC; in float vF; out vec4 o; uniform vec3 uWl, uAl; uniform vec4 uHot; void main(){ if (vF > 0.5) discard; o = vec4(hdr(mix(fin(vC * uAl), uHot.rgb, uHot.a), 0.90) * uWl, 1.0); }';
  const DVS = HEAD + SKIN + 'void main(){ gl_Position = uVP * vec4(pt() * bone(), 1.0); }', DFS = HEAD + 'void main(){ }';
  // 線画と ふちの光のための絵：R = 部品の番号（景色は 0）、G = 奥ゆき（m）、B = 線の濃さ（0〜1）＋髪なら 2、A = ふちの光の強さ
  const IVS = HEAD + SKIN + 'uniform vec4 uDr; uniform vec3 uCam; uniform float uOb; out vec4 vG; out float vD;\nvoid main(){ vec3 p = pt() * bone(), v = uCam - p; vG = aG; vD = dot(uDr, vec4(p, 1.0)); gl_Position = uVP * vec4(p + v * ((aG.w * uOb + aPos.w * uBi) / max(length(v), 0.01)), 1.0); }';
  const IFS = HEAD + 'in vec4 vG; in float vD; out vec4 o; uniform float uHr; void main(){ o = vec4(floor(vG.x * 255.0 + 0.5) + floor(vG.y * 255.0 + 0.5) * 256.0 + 1.0, vD, vG.z + uHr * 2.0, uHr > 0.5 ? 1.0 : vG.w); }';
  const QVS = HEAD + 'in vec3 aPos; void main(){ gl_Position = vec4(aPos.xy, 0.0, 1.0); }';
  const ZFS = HEAD + 'uniform sampler2D uT; uniform ivec2 uO; out vec4 o; void main(){ o = vec4(0.0); gl_FragDepth = texelFetch(uT, ivec2(gl_FragCoord.xy) + uO, 0).r; }';
  const ZFI = HEAD + 'uniform sampler2D uT; uniform ivec2 uO; uniform float uIs; uniform vec3 uAb; out vec4 o; void main(){ float d = texelFetch(uT, ivec2(gl_FragCoord.xy / uIs) + uO, 0).r, z = d * 2.0 - 1.0; o = vec4(0.0, d > 0.999999 ? 1000.0 : clamp(uAb.y / (z - uAb.x) - uAb.z, -200.0, 1000.0), 0.0, 0.0); gl_FragDepth = d; }';
  // 城の床や壁に落ちる影。画面の 1 点ずつ、奥行きから場所をもとめて、光の側から見て姫のうしろなら暗くする。姫から遠い所ほど、ふちがぼける
  // uCt = 足もとの、やわらかい影（どの光でも、床に立って見えるように。裾のまわり 1m ほど）
  const CFS = HEAD + 'uniform sampler2D uT; uniform sampler2DShadow uS; uniform mat4 uIv, uM; uniform vec4 uPw; uniform vec3 uOr, uSc; uniform vec2 uPx; uniform float uCt; out vec4 o;\n' +
    'void main(){ float d = texelFetch(uT, ivec2(gl_FragCoord.xy), 0).r; if (d > 0.99999) discard; vec4 q = uIv * vec4(gl_FragCoord.xy * uPx * 2.0 - 1.0, d * 2.0 - 1.0, 1.0); vec3 p = q.xyz / q.w, e = p - uOr; float far = length(e.xz), s = 0.0; vec3 c = (uM * vec4(p, 1.0)).xyz * 0.5 + 0.5;\n' +
    ' if (uPw.z > 0.0 && far < uPw.w && c.x > 0.0 && c.x < 1.0 && c.y > 0.0 && c.y < 1.0 && c.z > 0.0) { float r = uPw.x + uPw.y * smoothstep(0.2, 2.6, far), a = 6.2831 * fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715)))); for (int i = 0; i < 14; i++) { float f = (float(i) + 0.5) / 14.0, t = a + float(i) * 2.39996; s += texture(uS, vec3(c.xy + vec2(cos(t), sin(t)) * sqrt(f) * r, min(c.z, 1.0) - 0.004)); } s = 1.0 - s / 14.0; s *= uPw.z * (1.0 - smoothstep(uPw.w * 0.35, uPw.w, far)); }\n' +
    ' s = 1.0 - (1.0 - s) * (1.0 - uCt * exp(-far * far * 1.75) * (1.0 - smoothstep(0.0, 0.35, e.y)) * (1.0 - smoothstep(0.05, 1.1, -e.y))); if (s < 0.004) discard; o = vec4(mix(vec3(1.0), uSc, s), 1.0); }';
  // 重ねる。n = 0 線画なし、1 線画あり、2 線画の絵が 2 倍の細かさ（1 画素を 4 か所で見る）。ふちの画素は、目に見える明るさどうしで混ぜる（細い線が、明るい床に負けて点々にならない）
  const PCS = n => HEAD + TONE + 'uniform ivec2 uO; uniform sampler2D uT, uD, uBg; uniform float uEx, uFa; out vec4 o;\n' +
    'vec4 over(vec4 c, ivec2 p){ if (c.a > 0.996) return vec4(c.rgb, 0.0); vec4 b = texelFetch(uBg, p, 0); return vec4(hdr(mix(ldr(b.rgb * uEx), ldr(c.rgb / c.a * uEx), c.a), 0.985) / uEx, b.a * (1.0 - c.a)); }\n' + (n ?
    'uniform sampler2D uI; uniform vec4 uLs, uRl; uniform vec3 uRc, uWl; uniform vec2 uLk;\nvec4 idn(vec2 p){ return texelFetch(uI, ivec2(clamp(p * uLs.z, vec2(0.0), vec2(textureSize(uI, 0) - 1))), 0); }\n' +
    // 部品の番号が変わる所に線。手前（または同じ奥ゆき）の側にだけ引く。輪かくの外の線は、ふくらませた面が受け持つ
    'float ln1(vec4 a, vec2 p){ vec4 b = idn(p); if (b.r < 0.5 || b.r == a.r || a.g > b.g + 0.004) return 0.0; bool h = b.b > 1.5, g = a.b > 1.5; return min(g ? a.b - 2.0 : a.b, h ? b.b - 2.0 : b.b) * (h && g ? uLk.y : uLk.x); }\n' +
    'float ink(vec2 p, vec4 a){ float s = 0.0; for (int i = 0; i < 12; i++) { float t = float(i) * 0.5236, r = (i & 1) == 0 ? uLs.x : uLs.x * 0.55; s += ln1(a, p + vec2(cos(t), sin(t)) * r) * ((i & 1) == 0 ? 0.14 : 0.26); } return min(s, 1.0); }\n' +
    // ふちの光：光の来る向きのとなりが、4.5 cm より奥なら光る。髪の房どうしでは、25 cm より奥のときだけ
    'float rim(vec2 p, vec4 q){ float e = 0.0; for (int i = 0; i < 3; i++) { vec4 b = idn(p + uRl.xy * uRl.z * (0.60 + 0.20 * float(i))); e += b.g > q.g + (b.b > 1.5 && q.b > 1.5 ? 0.25 : 0.045) ? 0.3334 : 0.0; } return e; }\n' : '') +
    'void main(){ ivec2 p0 = ivec2(gl_FragCoord.xy) - uO; vec4 c = texelFetch(uT, p0, 0); if (c.a < 0.004) discard; gl_FragDepth = texelFetch(uD, p0, 0).r;\n' + (n ?
    ' float sI = 0.0, sR = 0.0; for (int j = 0; j < ' + (n > 1 ? 4 : 1) + '; j++) { vec2 p = vec2(p0) + 0.5' + (n > 1 ? ' + vec2((j & 1) == 0 ? -0.25 : 0.25, j < 2 ? -0.25 : 0.25)' : '') + '; vec4 q = idn(p); if (q.r > 0.5) { if (q.a > 0.0 && uRl.w > 0.0) sR += rim(p, q) * q.a; sI += ink(p, q); } }\n' +
    ' if (sI + sR > 0.0) { const float n = ' + (n > 1 ? '4.0' : '1.0') + '; vec3 d = ldr(c.rgb / c.a / uWl); d = mix(d, min(d * 1.15 + uRc * (0.30 + 0.55 * d), vec3(1.0)), sR / n * uRl.w); d = mix(d, d * d * 0.34, sI / n * uLs.y); c.rgb = hdr(d, 0.94) * uWl * c.a; }\n' : '') + ' o = over(c * uFa, p0); }';

  // ============================================================
  //  モデルを読む
  // ============================================================
  function unpack(ab) {
    const d = new DataView(ab), u8 = new Uint8Array(ab); if (ab.byteLength < 16 || d.getUint32(0, true) !== 0x31564B48) throw new Error('主人公のモデルのデータではありません');
    const jl = d.getUint32(4, true), J = JSON.parse(new TextDecoder().decode(u8.subarray(8, 8 + jl))), B = 8 + jl;
    // n 個ずつ c 列：下の桁の列、上の桁の列 → 差をたして もどす。st = となりの点まで、at = 点の中の場所
    const d16 = (o, n, c, V, st, at, sg) => { let p = B + o; for (let k = 0; k < c; k++) { let v = 0; for (let i = 0, j = at + k; i < n; i++, j += st) { const z = u8[p + i] | u8[p + n + i] << 8; v = v + (z & 1 ? -((z + 1) >> 1) : z >> 1) & 65535; V[j] = sg ? Math.round((v - 2047) * 16.00733) : v; } p += n * 2; } };
    const d8 = (o, n, c, V, st, at) => { let p = B + o; for (let k = 0; k < c; k++) { let v = 0; for (let i = 0, j = at + k; i < n; i++, j += st) { v = v + u8[p + i] & 255; V[j] = v; } p += n; } };
    const dI = (o, n, I, at) => { const p = B + o; let v = 0; for (let i = 0; i < n; i++) { const z = u8[p + i] | u8[p + n + i] << 8 | u8[p + 2 * n + i] << 16; v += z & 1 ? -((z + 1) >> 1) : z >> 1; I[at + i] = v; } };
    const mesh = (e, line) => {
      const n = e.n, st = line ? 24 : 32, buf = new ArrayBuffer(n * st), b = new Uint8Array(buf), u = new Uint16Array(buf), s = new Int16Array(buf), h = st / 2, I = new Uint32Array(e.ni + e.nl + (e.ns || 0)); d16(e.pos, n, 3, u, h, 0); d16(e.nor, n, 2, s, h, 4, true);
      if (line) { d8(e.col, n, 4, b, st, 12); d8(e.jo, n, 4, b, st, 16); d8(e.we, n, 4, b, st, 20); } else { d16(e.uv, n, 2, u, h, 6); d8(e.col, n, 4, b, st, 16); d8(e.gid, n, 4, b, st, 20); d8(e.jo, n, 4, b, st, 24); d8(e.we, n, 4, b, st, 28); }
      dI(e.idx, e.ni, I, 0); dI(e.lod, e.nl, I, e.ni); if (e.ns) dI(e.sil, e.ns, I, e.ni + e.nl); return { b, I, st, line, l0: e.ni, s0: e.ni + e.nl };
    };
    return { J, F: mesh(J.fv, false), L: mesh(J.lv, true), img: J.img.map(q => new Blob([u8.slice(B + q[0], B + q[0] + q[1])], { type: 'image/webp' })) };
  }
  // マントと、その上に乗る飾り（ひも・房・玉・金具）の点に、印を付ける。輪かく線の点は、同じ場所にある面の点から写す
  const CAPE = { capeemb: 1, cape2: 1, lin2: 1 }, ORN = { cord2: 1, cream2: 1, gold2: 1, ruby2: 1, pearl2: 1, red2: 1, gpearl2: 1 };
  function layers({ J, F, L }) {
    // 白い布の影は、原画では うすい灰色。赤い城の中では すみれ色に寄って見えるので、色味だけを半分ほど灰に寄せる
    for (const e of J.groups) { const a = e.x && e.x.s1; if (!a || a[0] < .79 || a[0] > .82 || a[2] < .86) continue; const s2 = e.x.s2, gr = (v, k, up) => { const m = v[0] * .3 + v[1] * .59 + v[2] * .11; return v.map(c => Math.min(1, (m + (c - m) * k) * up)); }; e.x.s1 = gr(a, .45, 1.05); if (s2) e.x.s2 = gr(s2, .45, 1.05); }
    const NM = J.rig.names, on = NM.map(n => /^(cp|cb|ct|tas|clav|chest|sho|swg)/.test(n)), f = new Uint16Array(F.b.buffer), l = new Uint16Array(L.b.buffer), nf = f.length / 16, nl = l.length / 12, X = 200, Y = 200, Z = 90, hd = new Int32Array(X * Y * Z).fill(-1), nx = new Int32Array(nf), K = J.box[1].map(v => v * v * 4294836225);
    for (const e of J.groups) if (CAPE[e.m] || ORN[e.m]) for (let i = e.v[0], z = i + e.v[1]; i < z; i++) if (CAPE[e.m] || on[F.b[i * 32 + 24]]) f[i * 16 + 3] = 65535;
    const c = (v, n) => floor(v * n / 65536); for (let i = 0; i < nf; i++) { const q = (c(f[i * 16], X) * Y + c(f[i * 16 + 1], Y)) * Z + c(f[i * 16 + 2], Z); nx[i] = hd[q]; hd[q] = i; }
    for (let i = 0; i < nl; i++) {
      const x = l[i * 12], y = l[i * 12 + 1], z = l[i * 12 + 2], a = c(x, X), b = c(y, Y), d = c(z, Z); let bs = 1e9, w = 0;
      for (let u = max(0, a - 1); u <= min(X - 1, a + 1) && bs > 0; u++) for (let v = max(0, b - 1); v <= min(Y - 1, b + 1) && bs > 0; v++) for (let s = max(0, d - 1); s <= min(Z - 1, d + 1); s++) for (let j = hd[(u * Y + v) * Z + s]; j >= 0; j = nx[j]) { const o = j * 16, p = (f[o] - x) / 65535, q = (f[o + 1] - y) / 65535, r = (f[o + 2] - z) / 65535, e = p * p * K[0] + q * q * K[1] + r * r * K[2]; if (e < bs) { bs = e; w = f[o + 3]; } }
      l[i * 12 + 3] = w;
    }
  }
  // 絵を開く。createImageBitmap の設定が使えない端末では、ふつうの絵として開く
  async function picture(blob) {
    try { return await createImageBitmap(blob, { premultiplyAlpha: 'none', colorSpaceConversion: 'none' }); }
    catch (e) { return await new Promise((ok, ng) => { const im = new Image(), u = URL.createObjectURL(blob); im.onload = () => { URL.revokeObjectURL(u); ok(im); }; im.onerror = () => { URL.revokeObjectURL(u); ng(new Error('主人公の模様の絵が開けません')); }; im.src = u; }); }
  }

  let g = null, M = null, P = null, AF = null, quad = null;                 // g = WebGL、M = 送ったモデル、P = プログラム
  const S = { on: false, tri: 0, far: false, farI: false, layer: 0, box: null, px: 0, ln: [.0028, .0042, 2.5] };      // S = いまの描き方（検査で見る）
  const ATT = ['aPos', 'aNor', 'aUV', 'aCol', 'aJ', 'aW', 'aG'];
  function prog(v, f) {
    const p = g.createProgram(), sh = (t, s) => { const x = g.createShader(t); g.shaderSource(x, s); g.compileShader(x); g.attachShader(p, x); return x; }, a = sh(g.VERTEX_SHADER, v), b = sh(g.FRAGMENT_SHADER, f); ATT.forEach((n, i) => g.bindAttribLocation(p, i, n)); g.linkProgram(p); return { p, a, b, u: null };
  }
  // できあがりを確かめるのは、全部を頼んでから（そのあいだに、端末がまとめて作れる）
  function ready(q) { if (q.u) return q; if (!g.getProgramParameter(q.p, g.LINK_STATUS)) throw new Error('主人公の描き方が作れません: ' + (g.getShaderInfoLog(q.a) || g.getShaderInfoLog(q.b) || g.getProgramInfoLog(q.p) || '')); q.u = {}; const n = g.getProgramParameter(q.p, g.ACTIVE_UNIFORMS); for (let i = 0; i < n; i++) { const s = g.getActiveUniform(q.p, i).name; q.u[s] = g.getUniformLocation(q.p, s); } return q; }
  const texp = (min_, mag, wrap) => { for (const [q, v] of [[g.TEXTURE_MIN_FILTER, min_], [g.TEXTURE_MAG_FILTER, mag], [g.TEXTURE_WRAP_S, wrap], [g.TEXTURE_WRAP_T, wrap]]) g.texParameteri(g.TEXTURE_2D, q, v); };
  function image(src, repeat, tex) {
    const t = tex || g.createTexture(); g.activeTexture(g.TEXTURE0); g.bindTexture(g.TEXTURE_2D, t); g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL, false); g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, src); g.generateMipmap(g.TEXTURE_2D);
    if (!tex) { texp(g.LINEAR_MIPMAP_LINEAR, g.LINEAR, repeat ? g.REPEAT : g.CLAMP_TO_EDGE); if (AF) g.texParameterf(g.TEXTURE_2D, AF.TEXTURE_MAX_ANISOTROPY_EXT, 8); } return t;
  }
  function vao(m) {
    const v = g.createVertexArray(); g.bindVertexArray(v); g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, m.b, g.STATIC_DRAW);
    const at = (i, n, t, norm, o) => { g.enableVertexAttribArray(i); if (i === 4) g.vertexAttribIPointer(i, n, t, m.st, o); else g.vertexAttribPointer(i, n, t, norm, m.st, o); };
    at(0, 4, g.UNSIGNED_SHORT, true, 0); at(1, 2, g.SHORT, true, 8); const o = m.line ? 12 : 16; at(3, 4, g.UNSIGNED_BYTE, true, o); if (!m.line) { at(2, 2, g.UNSIGNED_SHORT, true, 12); at(6, 4, g.UNSIGNED_BYTE, true, 20); } const j = m.line ? 16 : 24; at(4, 4, g.UNSIGNED_BYTE, false, j); at(5, 4, g.UNSIGNED_BYTE, true, j + 4);
    g.bindBuffer(g.ELEMENT_ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ELEMENT_ARRAY_BUFFER, m.I, g.STATIC_DRAW); g.bindVertexArray(null); return v;
  }
  const shadowMap = n => { const t = g.createTexture(); g.activeTexture(g.TEXTURE0); g.bindTexture(g.TEXTURE_2D, t); g.texStorage2D(g.TEXTURE_2D, 1, g.DEPTH_COMPONENT24, n, n); texp(g.LINEAR, g.LINEAR, g.CLAMP_TO_EDGE); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_COMPARE_MODE, g.COMPARE_REF_TO_TEXTURE); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_COMPARE_FUNC, g.LEQUAL); const b = g.createFramebuffer(); g.bindFramebuffer(g.FRAMEBUFFER, b); g.framebufferTexture2D(g.FRAMEBUFFER, g.DEPTH_ATTACHMENT, g.TEXTURE_2D, t, 0); g.drawBuffers([g.NONE]); g.readBuffer(g.NONE); return { t, b, n }; };
  // となりあう番号の束をつなげて、描く命令を減らす
  const runs = (list, key) => { const R = []; for (const e of list) { const r = e[key], q = R[R.length - 1]; if (!r[1]) continue; if (q && q[0] + q[1] === r[0]) q[1] += r[1]; else R.push([r[0], r[1]]); } return R; };

  // 読んで、端末へ送る。bytes = ほどいた hime.kvz
  async function load(ctx, bytes) {
    g = ctx; const U = unpack(bytes), J = U.J; layers(U); const pics = await Promise.all(U.img.map(picture)); AF = g.getExtension('EXT_texture_filter_anisotropic'); const mx = g.getParameter(g.MAX_TEXTURE_SIZE); if (!g.getExtension('EXT_color_buffer_float')) throw new Error('この端末では、主人公の絵を重ねられません');
    P = { cel: prog(VS, FS), line: prog(LVS, LFS), depth: prog(DVS, DFS), id: prog(IVS, IFS), z: prog(QVS, ZFS), zi: prog(QVS, ZFI), cast: prog(QVS, CFS), c0: prog(QVS, PCS(0)), c1: prog(QVS, PCS(1)), c2: prog(QVS, PCS(2)) }; for (const k in P) ready(P[k]);
    const fit = p => { const w = p.width, h = p.height, k = min(1, mx / w, mx / h); if (k >= 1) return p; const c = document.createElement('canvas'); c.width = floor(w * k); c.height = floor(h * k); c.getContext('2d').drawImage(p, 0, 0, c.width, c.height); return c; };
    const m = { J, box: [J.box[0], J.box[1].map(x => x * 65535)], vF: vao(U.F), vL: vao(U.L), F0: U.F, L0: U.L, tx: pics.map((p, i) => image(fit(p), i === 4)), face: null, over: null }; for (const p of pics) if (p.close) p.close(); U.F.b = U.F.I = U.L.b = U.L.I = null;
    m.white = g.createTexture(); g.bindTexture(g.TEXTURE_2D, m.white); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, 1, 1, 0, g.RGBA, g.UNSIGNED_BYTE, new Uint8Array([255, 255, 255, 255])); texp(g.NEAREST, g.NEAREST, g.CLAMP_TO_EDGE);
    const nb = m.nb = J.rig.names.length; m.jd = new Float32Array((nb + 4) * 12); m.jt = g.createTexture(); g.bindTexture(g.TEXTURE_2D, m.jt); g.texStorage2D(g.TEXTURE_2D, 1, g.RGBA32F, (nb + 4) * 3, 1); texp(g.NEAREST, g.NEAREST, g.CLAMP_TO_EDGE);
    // 影や番号の絵では、材質を見ないので、まとめて描く
    const G = J.groups, op = G.filter(e => !e.x.blend), sh = G.filter(e => !e.x.noShadow), hr = G.filter(e => e.x.kind === 2), D = {}; D.body = runs(sh, 'sil'); D.hair = runs(hr, 'sil'); D.hairN = runs(hr, 'lod'); D.id = []; for (const h of [0, 1]) for (const two of [0, 1]) { const L = op.filter(e => (e.x.kind === 2 ? 1 : 0) === h && e.two === two); if (L.length) D.id.push({ h, two, a: runs(L, 'a'), lod: runs(L, 'lod') }); } m.D = D;
    quad = g.createVertexArray(); g.bindVertexArray(quad); g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), g.STATIC_DRAW); g.enableVertexAttribArray(0); g.vertexAttribPointer(0, 3, g.FLOAT, false, 0, 0); g.bindVertexArray(null); g.bindFramebuffer(g.FRAMEBUFFER, null); g.bindTexture(g.TEXTURE_2D, null);
    M = m; S.on = true; return J.rig;
  }
  // 持ち物（esc_hime_knife.js が組んだ形）を送る。骨は、姫の骨のあとの 4 本
  function prop(k) {
    const mk = (m, line) => { const v = g.createVertexArray(), u = new Uint8Array(m.b), j = line ? 24 : 28; for (let i = j; i < u.length; i += m.st) u[i] += M.nb; g.bindVertexArray(v); g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, m.b, g.STATIC_DRAW); const at = (i, n, t, norm, o) => { g.enableVertexAttribArray(i); if (i === 4) g.vertexAttribIPointer(i, n, t, m.st, o); else g.vertexAttribPointer(i, n, t, norm, m.st, o); };
      at(0, 3, g.FLOAT, false, 0); at(1, 2, g.FLOAT, false, 12); at(3, 4, g.UNSIGNED_BYTE, true, 20); if (!line) at(6, 4, g.UNSIGNED_BYTE, true, 24); at(4, 4, g.UNSIGNED_BYTE, false, j); at(5, 4, g.UNSIGNED_BYTE, true, j + 4); g.bindBuffer(g.ELEMENT_ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ELEMENT_ARRAY_BUFFER, m.I, g.STATIC_DRAW); g.bindVertexArray(null); return v; };
    M.K = { vF: mk(k, false), vL: mk(k.L, true), all: [[0, k.I.length]], n: k.L.I.length, groups: k.groups };
  }
  const own = (q, v) => { g.uniform3f(q.u.uB0, 0, 0, 0); g.uniform3f(q.u.uB1, 1, 1, 1); g.uniform1f(q.u.uBi, 0); g.bindVertexArray(v); };      // これから、持ち物を描く（点の場所は、そのままの長さ）
  // 顔の絵を入れかえる。which = 'face'（顔）・'over'（前髪に透ける まゆと まつげ）
  function face(which, canvas) { M[which] = image(canvas, false, M[which] || undefined); if (!M[which + 'Set']) { M[which + 'Set'] = 1; g.bindTexture(g.TEXTURE_2D, M[which]); texp(g.LINEAR_MIPMAP_LINEAR, g.LINEAR, g.CLAMP_TO_EDGE); if (AF) g.texParameterf(g.TEXTURE_2D, AF.TEXTURE_MAX_ANISOTROPY_EXT, 8); } }

  // ============================================================
  //  描く
  // ============================================================
  const tris = (R, base) => { for (const r of R) { g.drawElements(g.TRIANGLES, r[1], g.UNSIGNED_INT, (base + r[0]) * 4); S.tri += r[1] / 3; } };
  const tex = (u, i, t) => { g.activeTexture(g.TEXTURE0 + i); g.bindTexture(g.TEXTURE_2D, t); g.uniform1i(u, i); };
  const skin = q => { g.useProgram(q.p); g.uniform3fv(q.u.uB0, M.box[0]); g.uniform3fv(q.u.uB1, M.box[1]); g.uniform1f(q.u.uBi, .015); tex(q.u.uJT, 4, M.jt); };
  // 頭にあたる光：横の向きは、顔の正面から左右 50 度までにおさめ、高さはいつも少し上から（どの向きでも、前髪の影がきれいに落ちる）
  function headLight(H, l) {
    const { X, Y, Z } = H, A = .87; let a = atan2(dot(l, X), dot(l, Z)); a = cl(abs(a) > 1.9 ? (a > 0 ? 1 : -1) * A * (PI - abs(a)) / 1.2416 : a, -A, A); const mk = p => [0, 1, 2].map(i => X[i] * p[0] + Y[i] * p[1] + Z[i] * p[2]), e = .84, c = cos(e), o = mk([0, .115, .004]), as = a * .18, es = .20, ce = cos(es);
    return { L: nrm(mk([sin(a) * c, sin(e), cos(a) * c])), S: nrm(mk([sin(as) * ce, sin(es), cos(as) * ce])), F: Z, X, Y, c: [H.p[0] + o[0], H.p[1] + o[1], H.p[2] + o[2]] };
  }
  const faceW = (eye, h) => { const d = [eye[0] - h.c[0], eye[1] - h.c[1], eye[2] - h.c[2]], u = dot(d, h.Y), f = dot(d, h.F), n = max(.001, sqrt(max(0, dot(d, d) - u * u))); return .44 * cl(u / n, -.7, .7) * cl(f / n, 0, 1); };
  function mapPass(map, vp, R, base, off, pr) {
    const q = P.depth; skin(q); g.bindVertexArray(M.vF); g.bindFramebuffer(g.FRAMEBUFFER, map.b); g.viewport(0, 0, map.n, map.n); g.clear(g.DEPTH_BUFFER_BIT); g.polygonOffset(off[0], off[1]); g.uniformMatrix4fv(q.u.uVP, false, vp); tris(R, base); if (pr) { own(q, M.K.vF); tris(M.K.all, 0); }
  }
  // 姫だけを描く絵。大きさは 3 とおり（小・中・全体）。姫がうつる四角の大きさに合わせて選ぶ
  const pool = []; let msMax = -1;
  function drop(A) { if (!A) return; for (const f of [A.ms, A.b, A.bf, A.ib]) if (f) g.deleteFramebuffer(f); for (const r of [A.rc, A.rd, A.id]) if (r) g.deleteRenderbuffer(r); for (const t of [A.t, A.d, A.bg, A.it]) if (t) g.deleteTexture(t); }
  function layer(rw, rh, w, h, ns) {
    if (msMax < 0) msMax = g.getInternalformatParameter(g.RENDERBUFFER, g.RGBA16F, g.SAMPLES)[0] || 0;
    const s = min(ns, msMax), Z = [[.30, .70], [.52, .90], [1, 1]].map(k => [min(w, ceil(w * k[0] / 8) * 8), min(h, ceil(h * k[1] / 8) * 8)]); let k = Z.findIndex(z => z[0] >= rw && z[1] >= rh); if (k < 0) k = 2; S.layer = k; const W = Z[k][0], H = Z[k][1]; let A = pool[k]; if (A && A.w === W && A.h === H && A.s === s) return A; drop(A);
    A = pool[k] = { w: W, h: H, s, ms: g.createFramebuffer(), rc: g.createRenderbuffer(), rd: g.createRenderbuffer() }; g.bindFramebuffer(g.FRAMEBUFFER, A.ms); g.bindRenderbuffer(g.RENDERBUFFER, A.rc); g.renderbufferStorageMultisample(g.RENDERBUFFER, s, g.RGBA16F, W, H); g.framebufferRenderbuffer(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0, g.RENDERBUFFER, A.rc); g.bindRenderbuffer(g.RENDERBUFFER, A.rd); g.renderbufferStorageMultisample(g.RENDERBUFFER, s, g.DEPTH_COMPONENT24, W, H); g.framebufferRenderbuffer(g.FRAMEBUFFER, g.DEPTH_ATTACHMENT, g.RENDERBUFFER, A.rd);
    const tx = f => { const t = g.createTexture(); g.activeTexture(g.TEXTURE0); g.bindTexture(g.TEXTURE_2D, t); g.texStorage2D(g.TEXTURE_2D, 1, f, W, H); texp(g.NEAREST, g.NEAREST, g.CLAMP_TO_EDGE); return t; }, fb = (c, d) => { const b = g.createFramebuffer(); g.bindFramebuffer(g.FRAMEBUFFER, b); g.framebufferTexture2D(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0, g.TEXTURE_2D, c, 0); if (d) g.framebufferTexture2D(g.FRAMEBUFFER, g.DEPTH_ATTACHMENT, g.TEXTURE_2D, d, 0); return b; };
    A.t = tx(g.RGBA16F); A.d = tx(g.DEPTH_COMPONENT24); A.b = fb(A.t, A.d); A.bg = tx(g.RGBA16F); A.bf = fb(A.bg); if (g.checkFramebufferStatus(g.FRAMEBUFFER) !== g.FRAMEBUFFER_COMPLETE) throw new Error('主人公の絵を作れません'); return A;
  }
  function inkLayer(A, is) {
    const w = A.w * is, h = A.h * is; if (A.it && A.iw === w) return; if (A.it) { g.deleteFramebuffer(A.ib); g.deleteTexture(A.it); g.deleteRenderbuffer(A.id); } A.iw = w; A.ih = h; A.it = g.createTexture(); g.activeTexture(g.TEXTURE0); g.bindTexture(g.TEXTURE_2D, A.it); g.texStorage2D(g.TEXTURE_2D, 1, g.RGBA16F, w, h); texp(g.NEAREST, g.NEAREST, g.CLAMP_TO_EDGE); A.id = g.createRenderbuffer(); g.bindRenderbuffer(g.RENDERBUFFER, A.id); g.renderbufferStorage(g.RENDERBUFFER, g.DEPTH_COMPONENT24, w, h);
    A.ib = g.createFramebuffer(); g.bindFramebuffer(g.FRAMEBUFFER, A.ib); g.framebufferTexture2D(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0, g.TEXTURE_2D, A.it, 0); g.framebufferRenderbuffer(g.FRAMEBUFFER, g.DEPTH_ATTACHMENT, g.RENDERBUFFER, A.id);
  }
  // 姫がうつる、画面の四角。pts = [[x, y, z, 半径], …]（足もとが原点）
  function rect(pts, vp, w, h) {
    let x0 = 9, y0 = 9, x1 = -9, y1 = -9; const fx = hypot(vp[0], vp[4], vp[8]), fy = hypot(vp[1], vp[5], vp[9]);
    for (const p of pts) { const [x, y, z, r] = p, q = vp[3] * x + vp[7] * y + vp[11] * z + vp[15]; if (q < r + .06) { if (q < -r) continue; return [0, 0, w, h]; } const a = (vp[0] * x + vp[4] * y + vp[8] * z + vp[12]) / q, b = (vp[1] * x + vp[5] * y + vp[9] * z + vp[13]) / q, k = r / (q - r * .5); x0 = min(x0, a - k * fx); x1 = max(x1, a + k * fx); y0 = min(y0, b - k * fy); y1 = max(y1, b + k * fy); }
    const X0 = max(0, floor((x0 * .5 + .5) * w) - 3), Y0 = max(0, floor((y0 * .5 + .5) * h) - 3), X1 = min(w, ceil((x1 * .5 + .5) * w) + 3), Y1 = min(h, ceil((y1 * .5 + .5) * h) + 3); return X1 - X0 < 2 || Y1 - Y0 < 2 ? null : [X0, Y0, X1 - X0, Y1 - Y0];
  }
  const inv = m => { const o = new Float64Array(16), a = m, b00 = a[0] * a[5] - a[1] * a[4], b01 = a[0] * a[6] - a[2] * a[4], b02 = a[0] * a[7] - a[3] * a[4], b03 = a[1] * a[6] - a[2] * a[5], b04 = a[1] * a[7] - a[3] * a[5], b05 = a[2] * a[7] - a[3] * a[6], b06 = a[8] * a[13] - a[9] * a[12], b07 = a[8] * a[14] - a[10] * a[12], b08 = a[8] * a[15] - a[11] * a[12], b09 = a[9] * a[14] - a[10] * a[13], b10 = a[9] * a[15] - a[11] * a[13], b11 = a[10] * a[15] - a[11] * a[14], d = 1 / (b00 * b11 - b01 * b10 + b02 * b09 + b03 * b08 - b04 * b07 + b05 * b06);
    o[0] = (a[5] * b11 - a[6] * b10 + a[7] * b09) * d; o[1] = (a[2] * b10 - a[1] * b11 - a[3] * b09) * d; o[2] = (a[13] * b05 - a[14] * b04 + a[15] * b03) * d; o[3] = (a[10] * b04 - a[9] * b05 - a[11] * b03) * d; o[4] = (a[6] * b08 - a[4] * b11 - a[7] * b07) * d; o[5] = (a[0] * b11 - a[2] * b08 + a[3] * b07) * d; o[6] = (a[14] * b02 - a[12] * b05 - a[15] * b01) * d; o[7] = (a[8] * b05 - a[10] * b02 + a[11] * b01) * d; o[8] = (a[4] * b10 - a[5] * b08 + a[7] * b06) * d; o[9] = (a[1] * b08 - a[0] * b10 - a[3] * b06) * d; o[10] = (a[12] * b04 - a[13] * b02 + a[15] * b00) * d; o[11] = (a[9] * b02 - a[8] * b04 - a[11] * b00) * d; o[12] = (a[5] * b07 - a[4] * b09 - a[6] * b06) * d; o[13] = (a[0] * b09 - a[1] * b07 + a[2] * b06) * d; o[14] = (a[13] * b01 - a[12] * b03 - a[14] * b00) * d; o[15] = (a[8] * b03 - a[9] * b01 + a[10] * b00) * d; return new Float32Array(o); };

  // 骨の行列（列優先 4×4 のならび）を送る。横 3 行だけにして
  function bones(m, k) { const d = M.jd, put = (m, n, b) => { for (let i = 0, a = 0; i < n; i++, a += 16, b += 12) for (let r = 0; r < 3; r++) { d[b + r * 4] = m[a + r]; d[b + r * 4 + 1] = m[a + 4 + r]; d[b + r * 4 + 2] = m[a + 8 + r]; d[b + r * 4 + 3] = m[a + 12 + r]; } }; put(m, M.nb, 0); if (k) put(k, 4, M.nb * 12); g.activeTexture(g.TEXTURE4); g.bindTexture(g.TEXTURE_2D, M.jt); g.texSubImage2D(g.TEXTURE_2D, 0, 0, 0, (M.nb + 4) * 3, 1, g.RGBA, g.FLOAT, d); }

  // ------------------------------------------------------------
  //  o: fb 城の絵 / color・depth その絵と奥行き / w・h 画面 / ex 露出 / q 画質（0〜2）
  //     eye・vp カメラ / O 足もとの場所 / head {p, X, Y, Z} 頭の骨 / mats 骨の行列 / pts 四角を決める点 / hip 腰の場所
  //     prop {mats 持ち物の骨 4 本, glow お守りの光} または null（持っていない）
  //     key 光の来る向き / al・as 日なた・影にかける色 / wl 明るさ / gr [1 / 彩度, 色あい, 黒の持ち上げ, 暗い所での沈みぐあい] ts・th 城の色あい / hot 画面ぜんぶの色 [r,g,b,量]
  //     rim [r,g,b] rimK 強さ rimD 画面の中の向き / fade 透けぐあい / cast {dir 光の来る向き, k 濃さ, ct 足もとの影の濃さ, r0・r1 ぼけ, len 長さ, col 色} 床の影
  // ------------------------------------------------------------
  let sm = null, hm = null, cm = null, cf = null, cfT = null;
  function render(o) {
    if (!S.on) return false; S.tri = 0; const { w, h, O, q } = o, vp = move(o.vp, O), eye = [o.eye[0] - O[0], o.eye[1] - O[1], o.eye[2] - O[2]], F = M.J.fv, box = o.fade > .01 ? rect(o.pts, vp, w, h) : null; S.box = box;
    const pr = o.prop && M.K ? o.prop : null; bones(o.mats, pr && pr.mats); const hl = headLight(o.head, o.key), fy = hypot(vp[1], vp[5], vp[9]), dist = max(.3, hypot(eye[0] - o.hip[0], eye[1] - o.hip[1], eye[2] - o.hip[2])), px = S.px = 2 * dist / fy / h;      // px = 1 画素が何 m か
    const lo = (key, lim) => S[key] = px > lim * (S[key] ? .9 : 1), far = lo('far', q < 1 ? .0020 : .0034), farI = lo('farI', q < 1 ? .0012 : .0019);
    // ---- 1 影の絵 ----
    const sn = q > 1 ? 2048 : 1024, hn = q > 1 ? 1536 : 1024; if (!sm || sm.n !== sn) { for (const m of [sm, hm]) if (m) { g.deleteTexture(m.t); g.deleteFramebuffer(m.b); } sm = shadowMap(sn); hm = shadowMap(hn); }
    g.disable(g.SCISSOR_TEST); g.disable(g.BLEND); g.enable(g.DEPTH_TEST); g.depthMask(true); g.depthFunc(g.LEQUAL); g.clearDepth(1); g.disable(g.CULL_FACE); g.enable(g.POLYGON_OFFSET_FILL); const sB = M.F0.s0, lB = M.F0.l0; let lvp = null, hvp = null;
    if (box) {
      const c = o.hip, L = o.key, k = hl.S, e = hl.c, r = .215; lvp = mul(ortho(1.84, 1.84, .5, 6), look([c[0] + L[0] * 3, c[1] + L[1] * 3, c[2] + L[2] * 3], c, abs(L[1]) > .98 ? [0, 0, 1] : [0, 1, 0])); mapPass(sm, lvp, M.D.body, sB, [1.5, 2], pr);
      hvp = mul(ortho(r * 2, r * 2, .05, 1.2), look([e[0] + k[0] * .6, e[1] + k[1] * .6, e[2] + k[2] * .6], e, [0, 1, .02])); mapPass(hm, hvp, far ? M.D.hair : M.D.hairN, far ? sB : lB, [1, 1]);
    }
    const C = o.cast; let cvp = null; const cbox = C && C.k + C.ct > .02 ? rect([[o.hip[0], 0, o.hip[2], q > 0 ? C.len : 1.7]], vp, w, h) : null; if (cbox && C.k > .02 && q > 0) { if (!cm) cm = shadowMap(1024); const c = [o.hip[0], .62, o.hip[2]], L = C.dir; cvp = mul(ortho(2.3, 2.3, .5, 12), look([c[0] + L[0] * 4, c[1] + L[1] * 4, c[2] + L[2] * 4], c, abs(L[1]) > .98 ? [0, 0, 1] : [0, 1, 0])); mapPass(cm, cvp, M.D.body, sB, [2, 4], pr); }
    g.disable(g.POLYGON_OFFSET_FILL); g.bindVertexArray(quad); g.disable(g.DEPTH_TEST); g.depthMask(false); g.viewport(0, 0, w, h);
    // ---- 2 床や壁の影 ----（奥行きを読むので、奥行きの付いていない入れ物へ描く）
    if (cbox) { if (cfT !== o.color) { cf = cf || g.createFramebuffer(); g.bindFramebuffer(g.FRAMEBUFFER, cf); g.framebufferTexture2D(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0, g.TEXTURE_2D, o.color, 0); cfT = o.color; } const p = P.cast, u = p.u; g.bindFramebuffer(g.FRAMEBUFFER, cf); g.useProgram(p.p); tex(u.uT, 5, o.depth); tex(u.uS, 6, (cvp ? cm : sm).t); g.uniformMatrix4fv(u.uIv, false, inv(vp)); g.uniformMatrix4fv(u.uM, false, cvp || vp); g.uniform4f(u.uPw, C.r0 / 2.3, C.r1 / 2.3, cvp ? C.k : 0, C.len); g.uniform1f(u.uCt, C.ct); g.enable(g.SCISSOR_TEST); g.scissor(cbox[0], cbox[1], cbox[2], cbox[3]); g.uniform3f(u.uOr, o.hip[0], 0, o.hip[2]); g.uniform3fv(u.uSc, C.col); g.uniform2f(u.uPx, 1 / w, 1 / h); g.enable(g.BLEND); g.blendFuncSeparate(g.ZERO, g.SRC_COLOR, g.ZERO, g.ONE); g.drawArrays(g.TRIANGLES, 0, 3); g.disable(g.BLEND); g.disable(g.SCISSOR_TEST); }
    if (box) paint(o, box, vp, eye, hl, lvp, hvp, far, farI, px, pr);
    return !!box;
  }
  function paint(o, R, vp, eye, hl, lvp, hvp, far, farI, px, pr) {
    const { w, h, q } = o, A = layer(R[2], R[3], w, h, q > 1 ? 4 : q ? 2 : 0), J = M.J, common = u => { g.uniform4fv(u.uGr, o.gr); g.uniform3fv(u.uTs, o.ts); g.uniform3fv(u.uTh, o.th); g.uniform3fv(u.uWl, o.wl); g.uniform3fv(u.uAl, o.al); g.uniform4fv(u.uHot, o.hot); };
    // ---- 3-1 城の奥行きを写してから、姫を描く（絵の左下のすみが、画面の R[0], R[1]） ----
    g.bindFramebuffer(g.FRAMEBUFFER, A.ms); g.viewport(0, 0, A.w, A.h); g.colorMask(true, true, true, true); g.clearColor(0, 0, 0, 0); g.depthMask(true); g.clear(g.COLOR_BUFFER_BIT); g.enable(g.DEPTH_TEST); g.depthFunc(g.ALWAYS); g.colorMask(false, false, false, false); g.useProgram(P.z.p); tex(P.z.u.uT, 5, o.depth); g.uniform2i(P.z.u.uO, R[0], R[1]); g.bindVertexArray(quad); g.drawArrays(g.TRIANGLES, 0, 3); g.colorMask(true, true, true, true); g.depthFunc(g.LEQUAL);
    g.viewport(-R[0], -R[1], w, h); g.enable(g.SCISSOR_TEST); g.scissor(0, 0, R[2], R[3]); let p = P.cel, u = p.u; skin(p); g.bindVertexArray(M.vF); g.frontFace(g.CCW); g.cullFace(g.BACK);
    g.uniformMatrix4fv(u.uVP, false, vp); g.uniform3fv(u.uCam, eye); common(u); g.uniform3fv(u.uAs, o.as); g.uniformMatrix4fv(u.uLVP, false, lvp); g.uniformMatrix4fv(u.uHVP, false, hvp); g.uniform2f(u.uSp, 1 / sm.n, 1 / hm.n); g.uniform1i(u.uPn, q > 1 ? 2 : 1); g.uniform3fv(u.uL, o.key); g.uniform3fv(u.uLh, hl.L); g.uniform3fv(u.uHc, hl.c); g.uniform3fv(u.uFwd, hl.F); g.uniform3fv(u.uRt, hl.X); g.uniform1f(u.uFw, faceW(eye, hl)); tex(u.uSh, 6, sm.t); tex(u.uSh2, 7, hm.t); g.activeTexture(g.TEXTURE0); g.uniform1i(u.uT, 0);
    const V = (n, v) => g.uniform3f(n, v[0], v[1], v[2]), each = (e, my) => {
      const x = e.x, uv = e.uv; g.uniform4f(u.uUv, uv[0][0], uv[0][1], uv[1][0] * 65535, uv[1][1] * 65535); g.uniform1f(u.uOb, x.kind === 2 ? .01275 : x.face === 3 ? .045 : 0); V(u.uS1, x.s1 || [.7, .6, .72]); V(u.uS2, x.s2 || [.5, .4, .55]); V(u.uTint, x.tint || [1, 1, 1]); g.uniform4f(u.uPar, x.kind || 0, x.edge === undefined ? .5 : x.edge, x.gap === undefined ? .27 : x.gap, x.ao === undefined ? .55 : x.ao); g.uniform1f(u.uFace, x.face || 0); g.uniform1f(u.uShOn, x.nosh ? 0 : 1); const hi = x.hi === undefined ? [1, 1, 1] : typeof x.hi === 'number' ? [x.hi, x.hi, x.hi] : x.hi; V(u.uHi, hi); V(u.uInk, x.ink || [.1, .05, .1]); g.uniform1f(u.uGold, x.ring && x.ring[3] < -.5 ? .85 : 0);
      g.bindTexture(g.TEXTURE_2D, x.face === 1 ? M.face || M.white : x.face === 3 ? M.over || M.white : e.t >= 0 ? M.tx[e.t] : M.white); if (e.two) g.disable(g.CULL_FACE); else g.enable(g.CULL_FACE); const lo = far && !my, r = lo ? e.lod : e.a; g.drawElements(g.TRIANGLES, r[1], g.UNSIGNED_INT, ((lo ? M.F0.l0 : 0) + r[0]) * 4); S.tri += r[1] / 3;
    };
    for (const e of J.groups) if (!e.x.blend) each(e);
    if (pr) { own(p, M.K.vF); for (const e of M.K.groups) { const k = e.name === 'cloth' ? pr.glow || 0 : 0; if (k > .01) g.uniform4f(u.uHot, 1, .90, .62, .85 * k); each(e, 1); if (k > .01) g.uniform4fv(u.uHot, o.hot); } }      // 持ち物（お守りは、光ることがある）
    // 輪かく線
    { const l = P.line, v = l.u; skin(l); g.bindVertexArray(M.vL); g.uniformMatrix4fv(v.uVP, false, vp); g.uniform3fv(v.uCam, eye); common(v); g.uniform4f(v.uLn, S.ln[0] / hypot(vp[1], vp[5], vp[9]), .0004, S.ln[1], far ? .006 : 0); g.uniform1f(v.uPk, S.ln[2]); g.enable(g.CULL_FACE); for (const e of J.lines) { g.uniform1f(v.uBk, e.back); const r = far ? e.lod : e.a; g.drawElements(g.TRIANGLES, r[1], g.UNSIGNED_INT, ((far ? M.L0.l0 : 0) + r[0]) * 4); S.tri += r[1] / 3; } if (pr) { own(l, M.K.vL); g.uniform1f(v.uBk, .0012); g.drawElements(g.TRIANGLES, M.K.n, g.UNSIGNED_INT, 0); S.tri += M.K.n / 3; } }
    // 前髪に透ける まゆと まつげ
    if (M.over) { skin(p); g.bindVertexArray(M.vF); g.activeTexture(g.TEXTURE0); g.enable(g.BLEND); g.blendFuncSeparate(g.ONE, g.ONE_MINUS_SRC_ALPHA, g.ZERO, g.ONE); g.depthMask(false); for (const e of J.groups) if (e.x.blend) each(e); g.depthMask(true); g.disable(g.BLEND); }
    g.disable(g.SCISSOR_TEST); g.disable(g.CULL_FACE); g.bindFramebuffer(g.READ_FRAMEBUFFER, A.ms); g.bindFramebuffer(g.DRAW_FRAMEBUFFER, A.b); g.blitFramebuffer(0, 0, A.w, A.h, 0, 0, A.w, A.h, g.COLOR_BUFFER_BIT | g.DEPTH_BUFFER_BIT, g.NEAREST);
    // ---- 3-2 線画とふちの光のもとになる絵 ----
    const ink = o.ink === undefined ? .92 : o.ink, is = q > 1 && A.w * A.h <= 1.3e6 ? 2 : 1, n = q > 0 && ink > 0 ? is : 0;
    if (n) {
      inkLayer(A, is); const ww = vp[3] * vp[3] + vp[7] * vp[7] + vp[11] * vp[11], al = (vp[2] * vp[3] + vp[6] * vp[7] + vp[10] * vp[11]) / ww, be = vp[14] - al * vp[15], d0 = vp[3] * o.hip[0] + vp[7] * o.hip[1] + vp[11] * o.hip[2] + vp[15];
      g.bindFramebuffer(g.FRAMEBUFFER, A.ib); g.viewport(0, 0, A.iw, A.ih); g.depthFunc(g.ALWAYS); g.useProgram(P.zi.p); let v = P.zi.u; tex(v.uT, 5, o.depth); g.uniform2i(v.uO, R[0], R[1]); g.uniform1f(v.uIs, is); g.uniform3f(v.uAb, al, be, d0); g.bindVertexArray(quad); g.enable(g.SCISSOR_TEST); g.scissor(0, 0, R[2] * is, R[3] * is); g.drawArrays(g.TRIANGLES, 0, 3); g.depthFunc(g.LEQUAL); g.viewport(-R[0] * is, -R[1] * is, w * is, h * is);
      skin(P.id); v = P.id.u; g.bindVertexArray(M.vF); g.uniformMatrix4fv(v.uVP, false, vp); g.uniform3fv(v.uCam, eye); g.uniform4f(v.uDr, vp[3], vp[7], vp[11], vp[15] - d0); for (const b of M.D.id) { g.uniform1f(v.uHr, b.h); g.uniform1f(v.uOb, b.h ? .01275 : 0); if (b.two) g.disable(g.CULL_FACE); else g.enable(g.CULL_FACE); tris(farI ? b.lod : b.a, farI ? M.F0.l0 : 0); } if (pr) { own(P.id, M.K.vF); g.uniform1f(v.uHr, 0); g.uniform1f(v.uOb, 0); g.enable(g.CULL_FACE); tris(M.K.all, 0); } g.disable(g.SCISSOR_TEST); g.disable(g.CULL_FACE);
    }
    // ---- 3-3 城の絵へ重ねる ----
    g.bindFramebuffer(g.READ_FRAMEBUFFER, o.fb); g.bindFramebuffer(g.DRAW_FRAMEBUFFER, A.bf); g.blitFramebuffer(R[0], R[1], R[0] + R[2], R[1] + R[3], 0, 0, R[2], R[3], g.COLOR_BUFFER_BIT, g.NEAREST); g.bindFramebuffer(g.FRAMEBUFFER, o.fb); g.viewport(0, 0, w, h); g.enable(g.SCISSOR_TEST); g.scissor(R[0], R[1], R[2], R[3]); g.depthFunc(g.ALWAYS); g.depthMask(o.fade > .5);
    p = P['c' + n]; u = p.u; g.useProgram(p.p); g.bindVertexArray(quad); g.uniform2i(u.uO, R[0], R[1]); g.uniform1f(u.uEx, max(o.ex, .05)); g.uniform1f(u.uFa, min(1, o.fade)); tex(u.uT, 5, A.t); tex(u.uD, 6, A.d); tex(u.uBg, 7, A.bg);
    if (n) { const ps = max(1, h / 900), m = 1 / (px * ps), rd = o.rimD || [.75, .66]; tex(u.uI, 8, A.it); g.uniform4f(u.uLs, 1.5 * ps, ink, is, 0); g.uniform4f(u.uRl, rd[0], rd[1], 3.2 * ps, o.rimK === undefined ? .75 : o.rimK); g.uniform3fv(u.uRc, o.rim); g.uniform3fv(u.uWl, o.wl); g.uniform2f(u.uLk, cl(Math.pow(m / 230, .8), .12, 1), (is > 1 ? 1 : .6) * cl(m / 640, .26, 1)); }
    g.drawArrays(g.TRIANGLES, 0, 3); g.disable(g.SCISSOR_TEST); g.depthFunc(g.LEQUAL); g.depthMask(true);
  }
  // 城の側へ返す前に、使ったテクスチャの口をはずす
  function done() { for (const i of [8, 7, 6, 5, 4]) { g.activeTexture(g.TEXTURE0 + i); g.bindTexture(g.TEXTURE_2D, null); } g.activeTexture(g.TEXTURE0); g.bindVertexArray(null); g.enable(g.DEPTH_TEST); g.disable(g.BLEND); g.enable(g.CULL_FACE); g.cullFace(g.BACK); g.frontFace(g.CCW); }
  return { S, load, face, prop, render, done, unpack, rect, headLight, get M() { return M; }, get P() { return P; }, mul, look, ortho, move, inv, nrm, dot, crs };
})();

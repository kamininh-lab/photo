'use strict';
// ============================================================
//  g_shaders.js : GLSL シェーダー（「奪われた光」版で書き直し）
//  色は HDR のリニア値で計算し、最後の合成でトーンマップしてガンマに戻す。画風はアニメ調（段のある陰影・輪郭線・やわらかい光）
//  もとの版から変えた所：部屋の明るさは立体地図（g_vol.js）、近くの細かい影、葉の抜き型、布、日ざしの筋、床のうつりこみ、棟ごとの色
// ============================================================
// ゆれ：草（tuft）・葉（leaf）・布（cloth）。頂点カラーの A が「ゆれやすさ」
GLSL.sway = `
uniform vec4 uSway;   // 時刻, 草のゆれ, 木の葉のゆれ, 布のゆれ
vec3 swayP(vec3 p, float w){
  float t = uSway.x;
  if(uSway.y > 0.0){
    float ph = p.x * 0.31 + p.z * 0.23; w *= uSway.y;
    float gust = 0.45 + 0.55 * (0.5 + 0.5 * sin(t * 0.37 + p.x * 0.045 + p.z * 0.03));
    p.x += (sin(t * 1.9 + ph) * 0.10 + sin(t * 3.7 + ph * 1.9) * 0.03) * w * gust;
    p.z += cos(t * 1.5 + ph * 1.3) * 0.055 * w * gust;
  } else if(uSway.z > 0.0){
    float ph = p.x * 0.21 + p.z * 0.17 + p.y * 0.33; w *= uSway.z;
    float gust = 0.55 + 0.45 * sin(t * 0.41 + p.x * 0.05 + p.z * 0.04);
    p += vec3(sin(t * 1.3 + ph) * 0.07 + sin(t * 3.1 + ph * 3.7) * 0.022, sin(t * 1.7 + ph * 0.8) * 0.03, cos(t * 1.1 + ph * 1.2) * 0.055) * w * gust;
  } else if(uSway.w > 0.0){
    float ph = p.x * 0.9 + p.z * 1.1; w *= uSway.w;
    p.x += (sin(t * 0.8 + ph) * 0.05 + sin(t * 1.7 + ph * 2.3) * 0.02) * w; p.z += (cos(t * 0.7 + ph * 1.1) * 0.05 + sin(t * 1.9 + ph * 1.9) * 0.02) * w;
  }
  return p;
}`;
GLSL.meshVS = `#version 300 es
in vec3 aPos; in vec3 aNrm; in vec2 aUV; in vec4 aCol;
uniform mat4 uVP; uniform float uBias;   // uBias = 同じ平面に重なった面の、手前・奥（g_render.js の MBIAS）
out vec3 vW; out vec3 vN; out vec2 vUV; out vec3 vC; out float vA;
invariant gl_Position;
${GLSL.sway}
void main(){
  vec3 p = swayP(aPos, aCol.a);
  vW = p; vN = aNrm; vUV = aUV; vC = aCol.rgb; vA = aCol.a;
  vec4 q = uVP * vec4(p, 1.0); q.z -= uBias; gl_Position = q;
}`;
GLSL.depthVS = `#version 300 es
in vec3 aPos; uniform mat4 uVP; uniform float uBias;
invariant gl_Position;
void main(){ vec4 q = uVP * vec4(aPos, 1.0); q.z -= uBias; gl_Position = q; }`;
GLSL.depthFS = `#version 300 es
precision mediump float;
void main(){}`;
// 影を作るときの、抜き型（葉）
GLSL.cutVS = `#version 300 es
in vec3 aPos; in vec3 aNrm; in vec2 aUV; in vec4 aCol; uniform mat4 uVP; out vec2 vUV;
${GLSL.sway}
void main(){ vUV = aUV; gl_Position = uVP * vec4(swayP(aPos, aCol.a), 1.0); }`;
GLSL.cutFS = `#version 300 es
precision mediump float; in vec2 vUV; uniform sampler2D uTex;
void main(){ if(texture(uTex, vUV).a < 0.45) discard; }`;
GLSL.quadVS = `#version 300 es
in vec3 aPos; out vec2 vP;
void main(){ vP=aPos.xy; gl_Position=vec4(aPos.xy,0.0,1.0); }`;

GLSL.skyVS = `#version 300 es
in vec3 aPos; out vec2 vP;
void main(){ vP=aPos.xy; gl_Position=vec4(aPos.xy,1.0,1.0); }`;
GLSL.downFS = `#version 300 es
precision highp float;
in vec2 vP; uniform sampler2D uTex; uniform vec2 uPx; out vec4 o;
void main(){ vec2 uv = vP * 0.5 + 0.5; o = (texture(uTex, uv + uPx * vec2(-0.5, -0.5)) + texture(uTex, uv + uPx * vec2(0.5, -0.5)) + texture(uTex, uv + uPx * vec2(-0.5, 0.5)) + texture(uTex, uv + uPx * vec2(0.5, 0.5))) * 0.25; }`;

// ---------- 光の計算に共通の部分 ----------
GLSL.light = `
precision highp float; precision highp sampler2DShadow; precision highp sampler3D;
uniform sampler2D uTex; uniform sampler2D uNoise; uniform sampler2D uHmap;
uniform sampler2DShadow uShadow; uniform sampler2DShadow uNear; uniform sampler3D uGV;
uniform mat4 uLVP; uniform mat4 uNVP;
uniform vec3 uCam; uniform vec3 uSun; uniform vec3 uSunCol; uniform vec3 uSkyAmb; uniform vec3 uGndAmb; uniform vec3 uIndoor; uniform vec3 uLampAmb;
uniform vec3 uFog; uniform vec3 uFogSun; uniform vec3 uZen; uniform vec3 uHor;
uniform vec4 uMat;   // 鏡面, つや, 凹凸, モード(0:通常 1:発光 2:半透明 3:水 4:ガラス 5:木の葉 6:草 7:布 8:敵のモデル)
uniform vec4 uEnv;   // 霧の濃さ, 濡れ, 時刻, 発光の強さ
uniform vec4 uHM;    // 高さマップ原点x,z, 1/セル, 影の有無
uniform vec4 uSty;   // 近くの影の有無, テクスチャのぼかし, 地面近くのもやの濃さ, 白黒の度合い(0..1)
uniform vec4 uFin;   // 結末で世界が消えていく演出：進み具合(0..1), 学校の中心 x, z, 消える境目の光の強さ
uniform vec3 uG0; uniform vec3 uG1;                     // 明るさの立体地図の原点と、1 / 大きさ
uniform vec4 uZa[6]; uniform vec4 uZb[6]; uniform vec4 uWv;   // 棟ごとの箱（小さい角 xyz ＋ 白黒の度合い、大きい角）、色が帰る波（中心 xyz, 半径）
uniform vec4 uPL[4]; uniform vec3 uPC[4];               // 動く明かり（位置 xyz, 届く距離）と色
vec4 gvS(vec3 p){
  vec3 q = (p - uG0) * uG1;
  if(any(lessThan(q, vec3(0.002))) || any(greaterThan(q, vec3(0.998)))) return vec4(1.0, 0.0, 0.0, 1.0);
  vec4 g = texture(uGV, q.xzy); return vec4(pow(g.r, 1.25), g.g * g.g, g.b * g.b, g.a);
}
// 白黒の度合い：灯を取りもどした棟は色が帰る。波が広がっているあいだは、波の内側から色がつく
float grayAt(vec3 w){
  float g = uSty.w;
  if(g > 0.002){
    for(int i = 0; i < 6; i++){
      vec3 a = uZa[i].xyz - w, b = w - uZb[i].xyz; float d = max(max(max(a.x, b.x), max(a.y, b.y)), max(a.z, b.z));
      if(d < 1.2) g = min(g, mix(uZa[i].w, uSty.w, clamp(d / 1.2, 0.0, 1.0)));
    }
    if(uWv.w > 0.0) g *= smoothstep(uWv.w - 3.0, uWv.w, distance(w, uWv.xyz));
  }
  return g;
}
vec3 waveGlow(vec3 w){ if(uWv.w <= 0.0) return vec3(0.0); float d = distance(w, uWv.xyz) - uWv.w; return vec3(1.0, 0.80, 0.45) * exp(-d * d * 1.2) * 0.9; }
vec3 tone(vec3 c, float g){ return mix(c, vec3(dot(c, vec3(0.2126, 0.7152, 0.0722))) * vec3(0.97, 0.99, 1.05), g); }
float finKey(vec3 w){
  float far = clamp(length(w.xz - uFin.yz) / 380.0, 0.0, 1.0);
  float n = texture(uNoise, w.xz * 0.021 + w.y * 0.033).r * 0.62 + texture(uNoise, w.xy * 0.083 + w.z * 0.061 + 0.37).g * 0.38;
  return (1.0 - far) * 0.50 + n * 0.30 + (1.0 - clamp(w.y / 26.0, 0.0, 1.0)) * 0.20;
}
float fogAmt(float dist, vec3 V){
  float f = dist * uEnv.x;
  if(uSty.z > 0.0){
    float b = 0.055, bd = b * clamp(-V.y * dist, -900.0, 900.0);
    float k = abs(bd) > 0.001 ? (1.0 - exp(-bd)) / bd : 1.0;
    f += uSty.z * dist * exp(-b * max(uCam.y, -2.0)) * k;
  }
  return 1.0 - exp(-f);
}
vec3 skyCol(vec3 d){
  vec3 c = mix(uHor, uZen, pow(clamp(d.y, 0.0, 1.0), 0.45));
  if(d.y < 0.0) c = mix(uHor, uGndAmb * 1.2, clamp(-d.y * 4.0, 0.0, 1.0));
  float s = max(dot(d, uSun), 0.0);
  return c + uSunCol * (pow(s, 256.0) * 1.2 + pow(s, 12.0) * 0.06);
}
float pcf(sampler2DShadow m, vec3 s, float w){
  float tx = w / float(textureSize(m, 0).x);
  float r = textureLod(m, s, 0.0);
  r += textureLod(m, vec3(s.xy + tx * vec2(1.4, 0.6), s.z), 0.0); r += textureLod(m, vec3(s.xy + tx * vec2(-0.6, 1.4), s.z), 0.0);
  r += textureLod(m, vec3(s.xy + tx * vec2(-1.4, -0.6), s.z), 0.0); r += textureLod(m, vec3(s.xy + tx * vec2(0.6, -1.4), s.z), 0.0);
  return r * 0.2;
}
float shadow(vec3 p, vec3 n){
  float e = 1.0, nr = 1.0, fr = 1.0;
  if(uSty.x > 0.5){                                       // 近く（およそ 17m 四方）は、細かい影の絵を使う
    vec3 a = (uNVP * vec4(p + n * 0.035, 1.0)).xyz * 0.5 + 0.5; e = max(abs(a.x - 0.5), abs(a.y - 0.5));
    if(e < 0.498) nr = pcf(uNear, vec3(a.xy, a.z - 0.00012), 1.0);
  }
  if(e > 0.44){
    vec3 s = (uLVP * vec4(p + n * 0.06, 1.0)).xyz * 0.5 + 0.5;
    if(!(s.x <= 0.001 || s.x >= 0.999 || s.y <= 0.001 || s.y >= 0.999 || s.z >= 1.0)) fr = pcf(uShadow, vec3(s.xy, s.z - 0.00025), 1.0);
  }
  return mix(nr, fr, smoothstep(0.44, 0.498, e));
}`;
// ---------- 本体 ----------
// CUT = 抜き型（葉・草・結末）、MODEL = 敵や道具のモデル（vA = 光になって散る度合い）
const MESH_FS = def => `#version 300 es
${def}
${GLSL.light}
in vec3 vW; in vec3 vN; in vec2 vUV; in vec3 vC; in float vA;
out vec4 o;
#ifdef MODEL
flat in float vF;                                            // 網目にすかす度合い（0〜1）。敵が、カメラと主人公のあいだに入ったとき（m_model.js の mdThin）
#endif
void main(){
  float mode = uMat.w, rim = 0.0;
#ifdef CUT
  if(uFin.x > 0.0){                                          // 結末：順番が来た画素から消える。消える直前は光る
    float fk = finKey(vW) - uFin.x;
    if(fk < 0.0) discard;
    rim = 1.0 - smoothstep(0.0, 0.035, fk);
  }
#endif
#ifdef MODEL
  vec4 t = vec4(1.0);
  if(vF > 0.004){ ivec2 q = ivec2(gl_FragCoord.xy) & 3, a = q & 1, b = q >> 1; if(1.0 - vF < (float(((a.x ^ a.y) * 2 + a.y) * 4 + (b.x ^ b.y) * 2 + b.y) + 0.5) / 16.0) discard; }
  if(vA > 0.001){                                            // 倒した敵は、下から光の粒になって消える
    float dk = texture(uNoise, vW.xz * 0.9 + vW.y * vec2(0.37, 0.61)).r * 0.55 + texture(uNoise, vW.xy * 2.3 + vW.z).g * 0.45 - vA * 1.15 + 0.10;
    if(dk < 0.0) discard;
    rim = (1.0 - smoothstep(0.0, 0.10, dk)) * step(0.02, vA);
  }
#else
  vec4 t = texture(uTex, vUV, uSty.y);
#endif
#ifdef CUT
  if(mode > 4.5 && mode < 6.5){                              // 葉と草は抜き型。遠くで細くなりすぎないよう、縮小されるほど甘く抜く
    vec2 px = vUV * vec2(textureSize(uTex, 0)); float lod = max(0.0, 0.5 * log2(max(dot(dFdx(px), dFdx(px)), dot(dFdy(px), dFdy(px))) + 1e-6));
    if(t.a * (1.0 + 0.32 * lod) < 0.45) discard;
  }
#endif
  float gy = grayAt(vW); vec3 wg = waveGlow(vW);
  vec3 n = normalize(vN);
  if(!gl_FrontFacing && (mode < 4.5 || mode > 6.5)) n = -n;
  vec3 V = uCam - vW; float dist = length(V); V /= dist;
  vec3 alb = t.rgb * vC; alb *= alb;
  float f = fogAmt(dist, V), sd = max(dot(-V, uSun), 0.0);
  vec3 fogc = mix(uFog, uFogSun, pow(sd, 2.5));
#ifdef CUT
  if(mode > 5.5 && mode < 6.5){                              // 草：たくさん重なるので、軽い計算で済ませる
    vec3 s = (uLVP * vec4(vW + vec3(0.0, 0.05, 0.0), 1.0)).xyz * 0.5 + 0.5;
    float sh1 = (uHM.w < 0.5 || s.x <= 0.001 || s.x >= 0.999 || s.y <= 0.001 || s.y >= 0.999 || s.z >= 1.0) ? 1.0 : textureLod(uShadow, vec3(s.xy, s.z - 0.0003), 0.0);
    sh1 = mix(sh1, 1.0, clamp(uFin.x * 2.2, 0.0, 1.0));
    vec3 cg = alb * (uSunCol * mix(0.42, 1.0, sh1) * (0.80 + 0.55 * pow(sd, 3.0) * vA) + mix(uGndAmb, uSkyAmb, 0.8) * vec3(0.99, 1.07, 1.32)) * mix(0.55, 1.10, vA);
    o = vec4(tone(mix(cg, fogc, f), gy) + wg * alb * 2.0 + vec3(1.0, 0.84, 0.52) * (rim * rim * uFin.w), 0.0);
    return;
  }
#endif
  float lk = 1.0 - 0.94 * smoothstep(0.06, 0.40, gy);           // 灯を奪われた棟では、天井の灯りが消える
  if(mode > 0.5 && mode < 1.5){ o = vec4(tone(mix(alb * (uEnv.w > 0.0 ? 0.25 + (uEnv.w - 0.25) * lk : -uEnv.w), fogc, f), gy) + wg + vec3(1.0, 0.84, 0.52) * (rim * rim * uFin.w), 0.0); return; }
  vec3 N = n;
  vec2 wuv = abs(n.y) > 0.5 ? vW.xz : (abs(n.x) > 0.5 ? vW.zy : vW.xy);
#ifndef MODEL
  // 絵の高さ（アルファ）から凹凸をつくる。近くだけ（遠くは、ちらつくだけなので）
  if(uMat.z > 0.0 && dist < 28.0){
    float hgt = t.a * uMat.z * 0.016 * (1.0 - dist / 28.0);
    vec3 dpx = dFdx(vW), dpy = dFdy(vW), r1 = cross(dpy, n), r2 = cross(n, dpx);
    float dhx = dFdx(hgt), dhy = dFdy(hgt), det = dot(dpx, r1);
    if(abs(det) > 1e-12) N = normalize(abs(det) * n - sign(det) * (dhx * r1 + dhy * r2));
  }
  float mv = texture(uNoise, wuv * 0.017).r;
  if(mode < 0.5) alb *= 0.90 + 0.20 * mv;                    // 広い面の、ゆっくりした色むら
#endif
  if(mode > 2.5 && mode < 3.5){                              // 水面：大きさのちがう波を重ねる
    vec2 w = vW.xz; float tt = uEnv.z, fa = 1.0 / (1.0 + dist * 0.012);
    vec2 a = texture(uNoise, w * 0.060 + tt * vec2(0.012, 0.009)).rg + texture(uNoise, w * 0.17 - tt * vec2(0.021, 0.013)).ga + texture(uNoise, w * 0.47 + tt * vec2(0.03, -0.04)).ar * 0.6 - 1.3;
    N = normalize(n + vec3(a.x, 0.0, a.y) * 0.42 * fa);
  }
  vec4 gv = gvS(vW + n * 0.46);
  if(abs(n.y) < 0.5 && gv.a < 0.6){                          // 屋内の壁：上の階や床の下の明るさがもれないように、少し上と少し下のうち、いちばん暗い値に合わせる
    vec3 gp = vW + n * 0.46; gv.rgb = min(gv.rgb, min(gvS(gp + vec3(0.0, 0.40, 0.0)).rgb, gvS(gp - vec3(0.0, 0.40, 0.0)).rgb));
  }
  float sky = gv.r, wet = 0.0;
  if(uEnv.y > 0.01 && n.y > 0.3){ ivec2 hc = clamp(ivec2((vW.xz - uHM.xy) * uHM.z), ivec2(0), textureSize(uHmap, 0) - 1); wet = uEnv.y * step(texelFetch(uHmap, hc, 0).r, vW.y + 0.35) * smoothstep(0.3, 0.9, n.y); }
  alb *= mix(1.0, 0.60, wet);
  bool leafy = mode > 4.5 && mode < 5.5, cloth = mode > 6.5 && mode < 7.5;
  float ndl = dot(N, uSun), sh = 1.0;
  if(leafy || cloth || dot(n, uSun) > -0.02) sh = shadow(vW, leafy ? uSun * 2.0 : n); else sh = 0.0;
  sh = mix(sh, 1.0, clamp(uFin.x * 2.2, 0.0, 1.0));
  float shT = smoothstep(0.18, 0.74, sh), hemi = N.y * 0.5 + 0.5, k;
  // 段のある陰影：日なた・半影・日かげ
  if(leafy){
    float w = ndl * 0.5 + 0.5; k = (smoothstep(0.36, 0.50, w) * 0.55 + smoothstep(0.66, 0.78, w) * 0.45) * mix(0.12, 1.0, shT);
    float back = pow(sd, 3.0) * (1.0 - 0.6 * smoothstep(0.4, 0.8, w));                                  // 日をすかした葉
    alb = mix(alb, alb * vec3(1.22, 1.30, 0.62), back * shT * 0.8); k += back * shT * 0.55; hemi = 0.45 + 0.55 * hemi;
  } else if(cloth){ k = (0.32 + 0.45 * smoothstep(-0.1, 0.5, abs(ndl))) * shT; hemi = 0.7; }
  else k = (smoothstep(-0.04, 0.10, ndl) * 0.72 + smoothstep(0.52, 0.66, ndl) * 0.28) * shT;
  // 環境光：空の明かり（立体地図）・日ざしのはね返り・天井の灯り
  vec3 ambS = mix(uGndAmb, uSkyAmb, hemi);
  vec3 amb = ambS * mix(vec3(1.0), vec3(0.90, 0.97, 1.20), sky) * 1.10 * mix(sky * 1.15, sky, gv.a)
           + uIndoor * (0.66 + 0.34 * hemi) * (1.0 - sky) * (0.46 + 1.0 * sky)
           + uSunCol * vec3(1.0, 0.86, 0.70) * gv.g * (0.50 + 0.20 * (1.0 - hemi)) + uLampAmb * (gv.b * lk) * (0.62 + 0.38 * abs(N.y));
  vec3 pl = vec3(0.0);
  for(int i = 0; i < 4; i++) if(uPL[i].w > 0.0){             // 動く明かり（灯・光の竹刀・敵の灯り）
    vec3 L = uPL[i].xyz - vW; float d2 = dot(L, L), r = uPL[i].w;
    if(d2 < r * r){ float at = 1.0 - d2 / (r * r); pl += uPC[i] * at * at * (0.35 + 0.65 * smoothstep(-0.2, 0.5, dot(N, L) * inversesqrt(d2 + 1e-4))); }
  }
  amb += pl / (1.0 + 0.9 * max(pl.r, max(pl.g, pl.b)));       // 近すぎる明かりで、白く飛ばないように、ゆるく頭打ちにする
  vec3 c = alb * (uSunCol * k * 0.84 + amb);
  float nv = max(dot(N, V), 0.0);
  float rf = pow(1.0 - max(dot(n, V), 0.0), 3.0) * (1.0 - abs(n.y) * 0.85) * (0.12 + 0.88 * sky);
  c += alb * (uSkyAmb * 1.3 + uSunCol * 0.18) * rf * 0.60;                                               // 面のふちに、空の色がにじむ
#ifdef MODEL
  c += (uSkyAmb * 0.55 * (0.25 + 0.75 * sky) + uLampAmb * gv.b * lk * 0.25) * pow(1.0 - nv, 4.0);
  c += vec3(1.0, 0.86, 0.55) * vUV.x + vec3(0.40, 0.30, 1.00) * vUV.y * pow(1.0 - nv, 2.4);             // 当たった瞬間の光（vUV.x）と、むらさきのふち光（vUV.y）
#endif
  float spec = mix(uMat.x, max(uMat.x, 0.55), wet), gloss = mix(uMat.y, max(uMat.y, 0.86), wet);
  float fres = 0.04 + 0.96 * pow(1.0 - nv, 5.0), rfl = 0.0;
  if(mode < 0.5 && n.y > 0.9 && spec * gloss > 0.2) rfl = spec * gloss * (1.0 - f);                      // つやのある床：うつりこみは、合成のときに画面から拾う
  vec3 env = skyCol(reflect(-V, N)) * mix(0.18, 1.0, sky);
  float sp = pow(max(dot(N, normalize(V + uSun)), 0.0), mix(6.0, 220.0, gloss)) * (0.2 + 2.2 * gloss);
  c += spec * (env * fres * gloss * (rfl > 0.0 ? 0.25 : 1.0) + uSunCol * sp * k);
  float a = rfl;
  if(mode > 1.5 && mode < 4.5){
    a = t.a;
    if(mode > 2.5) a = clamp(a + fres * 0.55 + sp * k * 0.4, 0.0, 1.0);
    if(mode < 3.5 && mode > 2.5){ float gl = pow(max(dot(reflect(-V, N), uSun), 0.0), 160.0) * shT; c += uSunCol * gl * 3.0; a = clamp(a + gl, 0.0, 1.0); }   // 水面のきらめき
  }
  o = vec4(tone(mix(c, fogc, f), gy) + wg * (0.25 + alb * 2.0) + vec3(1.0, 0.84, 0.52) * (rim * rim * uFin.w), a);
#ifdef MODEL
  o.rgb += vec3(1.0, 0.78, 0.40) * rim * 3.2; o.a = 0.0;
#endif
  if(!(o.r + o.g + o.b < 400.0)) o.rgb = vec3(0.0);          // おかしな値を、にじみの絵へ流さない
}`;
GLSL.meshFS = MESH_FS(''); GLSL.meshCutFS = MESH_FS('#define CUT'); GLSL.modelFS = MESH_FS('#define MODEL');

// ---------- 空：グラデーション・雲・入道雲・桜島の噴煙・星・太陽／月 ----------
GLSL.skyFS = `#version 300 es
precision highp float;
in vec2 vP;
uniform vec3 uF; uniform vec3 uR; uniform vec3 uU; uniform vec2 uT;
uniform vec3 uSun; uniform vec3 uSunCol; uniform vec3 uZen; uniform vec3 uHor; uniform vec3 uGlow; uniform vec3 uFog;
uniform vec3 uCloudLit; uniform vec3 uCloudDark;
uniform vec4 uSky;   // 雲の量, 時刻, 夜(0..1), 太陽の円盤の強さ
uniform vec4 uPlm;   // 桜島の方角 x, z, 頂の高さ（見かけ）, 噴煙の濃さ
uniform float uGray;
uniform sampler2D uNoise;
out vec4 o;
float cl(vec2 p){ return texture(uNoise, p).r * 0.55 + texture(uNoise, p * 2.03 + 0.31).r * 0.27 + texture(uNoise, p * 4.1 + 0.77).a * 0.13 + texture(uNoise, p * 8.3 + 0.13).a * 0.05; }
float bil(vec2 q){ return texture(uNoise, q).r * 0.50 + texture(uNoise, q * 2.0 + 0.3).g * 0.30 + texture(uNoise, q * 5.0 + 0.6).a * 0.20; }
void main(){
  vec3 d = normalize(uF + uR * vP.x * uT.x + uU * vP.y * uT.y);
  float y = d.y;
  vec3 c = mix(uHor, uZen, pow(clamp(y, 0.0, 1.0), 0.52));
  vec2 dh = normalize(d.xz + vec2(1e-5)), sh = normalize(uSun.xz + vec2(1e-5));
  c += uGlow * pow(max(dot(dh, sh), 0.0), 3.0) * exp(-max(y, 0.0) * 5.5);
  float s = max(dot(d, uSun), 0.0);
  if(uSky.z > 0.01 && y > 0.0){
    vec3 q = floor(d * 190.0);
    float h = fract(sin(dot(q, vec3(12.9898, 78.233, 37.719))) * 43758.5453), up = smoothstep(0.0, 0.25, y);
    vec3 sc = mix(vec3(1.0, 0.86, 0.72), vec3(0.74, 0.88, 1.0), fract(h * 57.0));
    c += sc * step(0.9965, h) * (0.6 + 0.4 * sin(uSky.y * 2.0 + h * 90.0)) * uSky.z * up * 1.5;
    vec3 bn = vec3(0.4969, 0.3478, -0.7951), b1 = vec3(0.848, 0.0, 0.530), b2 = cross(b1, bn);      // 天の川：帯にそった向き（bu）と、はばの向き（bv）で模様を貼る
    float bv = dot(d, bn), bu = atan(dot(d, b2), dot(d, b1)), band = exp(-pow(bv * 3.2, 2.0));
    float mw = texture(uNoise, vec2(bu * 0.55, bv * 0.9)).r * 0.6 + texture(uNoise, vec2(bu * 1.6, bv * 2.4) + 0.3).a * 0.4;
    c += vec3(0.32, 0.38, 0.66) * band * smoothstep(0.30, 0.80, mw) * 0.15 * uSky.z * up;
    float ts = uSky.y / 7.0, ti = floor(ts), tf = fract(ts);            // 流れ星：7 秒に 1 回
    if(tf < 0.09){
      float r1 = fract(sin(ti * 12.9898) * 43758.5453), r2 = fract(sin(ti * 78.233) * 43758.5453);
      vec2 p0 = vec2(r1 * 2.4 - 1.2, r2 * 1.6 - 0.8), dv = normalize(vec2(r2 - 0.5, -0.35 - r1 * 0.3));
      vec2 rel = d.xz / (y + 0.35) - (p0 + dv * (tf / 0.09) * 0.9);
      float along = dot(rel, -dv), perp = abs(rel.x * dv.y - rel.y * dv.x);
      c += vec3(0.9, 0.95, 1.0) * (1.0 - smoothstep(0.0, 0.012, perp)) * (1.0 - smoothstep(0.0, 0.35, along)) * step(0.0, along) * sin(tf / 0.09 * 3.14159) * 2.5 * uSky.z;
    }
  }
  float ca = 0.0;
  if(y > 0.005){
    vec2 p = d.xz / (y + 0.10), w = vec2(uSky.y * 0.006, uSky.y * 0.002);
    float th = mix(0.689, 0.303, uSky.x), dn = cl(p * 0.30 + w), dn2 = cl(p * 0.30 + w + sh * 0.06), den = smoothstep(th, th + 0.075, dn);
    float lit = clamp(0.55 + (dn - dn2) * 4.5, 0.0, 1.0); lit = smoothstep(0.30, 0.44, lit) * 0.55 + smoothstep(0.60, 0.74, lit) * 0.45;
    vec3 cc = mix(uCloudDark, uCloudLit, lit) + uSunCol * pow(s, 6.0) * 0.22 * (1.0 - den * 0.5);
    float fade = smoothstep(0.02, 0.20, y);
    ca = den * fade; c = mix(c, cc, ca);
    float ci = smoothstep(0.5, 0.8, texture(uNoise, p * vec2(0.05, 0.16) + w * 0.4).g) * 0.4 * fade * (1.0 - ca);
    c = mix(c, uCloudLit, ci * (1.0 - uSky.x * 0.5));
  }
  if(y > -0.02 && y < 0.50 && uSky.x < 0.9){                 // 地平線にわき立つ入道雲
    float az = atan(d.x, -d.z) * 0.1591549, sa = atan(uSun.x, -uSun.z) * 0.1591549;
    vec2 q = vec2(az * 5.0, y * 1.35) + vec2(uSky.y * 0.0006, -uSky.y * 0.0004);
    float env = texture(uNoise, vec2(az * 1.0 + 0.13, 0.31)).r * 0.65 + texture(uNoise, vec2(az * 3.0 + 0.4, 0.77)).r * 0.35;
    float top = smoothstep(0.44, 0.64, env) * 0.34 + 0.035, b0 = bil(q), dd = az - sa; dd -= floor(dd + 0.5);
    vec2 ld = normalize(vec2(clamp(-dd * 6.0, -1.0, 1.0), 0.75)) * 0.055;
    float body = top * (0.42 + 1.10 * b0) - y, a = smoothstep(0.0, 0.022, body) * smoothstep(-0.02, 0.02, y);
    float sd = clamp(0.5 + (b0 - bil(q - ld)) * 5.0 + (y / max(top, 0.05) - 0.45) * 0.7, 0.0, 1.0); sd = smoothstep(0.22, 0.36, sd) * 0.5 + smoothstep(0.55, 0.70, sd) * 0.5;
    vec3 cc = mix(mix(uCloudDark, uHor, 0.35), uCloudLit * 1.06, sd);
    cc = mix(cc, uHor * 1.02, exp(-max(y, 0.0) * 13.0) * 0.75);
    c = mix(c, cc, a * 0.95); ca = max(ca, a);
  }
  if(uPlm.w > 0.0 && y > 0.0){                               // 桜島の噴煙：頂から立ちのぼって、風に流される
    float fr = dot(dh, uPlm.xy), a = dh.x * -uPlm.y + dh.y * uPlm.x, b = y - uPlm.z;
    if(fr > 0.5 && b > -0.02 && b < 0.44){
      float wd = 0.017 + 0.15 * b, cx = 0.50 * b * b + 0.10 * b, tm = uSky.y * 0.010; vec2 pq = vec2(a - cx, b);
      vec2 wv = vec2(texture(uNoise, pq * 2.1 + vec2(0.11, 0.23 - tm)).r, texture(uNoise, pq * 2.1 + vec2(0.61, 0.47 - tm)).g) - 0.5;      // もくもくと、うずを巻かせる
      vec2 q1 = pq * vec2(3.6, 2.9) + wv * 0.22 + vec2(0.17, 0.17 - tm * 1.6); float nz = bil(q1);
      float e = abs(pq.x + wv.x * wd * 0.9) / wd, dn = 1.05 - e + (nz - 0.5) * 2.4 * (0.35 + b * 2.0), al = smoothstep(0.0, 0.16 + b * 1.5, dn) * smoothstep(0.44, 0.10, b) * smoothstep(-0.02, 0.004, b);
      float lt = clamp(0.52 + (nz - bil(q1 + vec2(0.045, -0.050))) * 3.6 - pq.x / wd * 0.16, 0.0, 1.0); lt = smoothstep(0.20, 0.48, lt) * 0.5 + smoothstep(0.52, 0.80, lt) * 0.5;
      c = mix(c, mix(mix(uCloudDark, uCloudLit, 0.40) * 0.92, uCloudLit * 0.92, lt), al * uPlm.w * (1.0 - 0.45 * uSky.z));
    }
  }
  float disc = smoothstep(0.99985, 0.99995, s) * uSky.w, dk = 40.0;
  if(uSky.z > 0.5){ disc = smoothstep(0.99900, 0.99925, s) * uSky.w * (0.72 + 0.5 * texture(uNoise, (d.xz - uSun.xz) * 7.0 + 0.37).g); dk = 7.0; }   // 夜は大きな月
  c += uSunCol * (disc * dk + pow(s, 900.0) * 4.0 + pow(s, 60.0) * 0.6 + pow(s, 8.0) * 0.12 + pow(s, 22.0) * 0.40 + pow(s, 4.0) * 0.07) * (1.0 - ca * 0.85);
  c = mix(c, uFog * 1.08, exp(-max(y, 0.0) * 10.0) * 0.55);
  if(y < 0.0) c = mix(c, uFog, clamp(-y * 8.0, 0.0, 1.0));
  c = mix(c, vec3(dot(c, vec3(0.2126, 0.7152, 0.0722))) * vec3(0.97, 0.99, 1.04), uGray);
  o = vec4(c, 0.0);
}`;

// ---------- 画面空間の陰（すみっこが暗くなる） ----------
GLSL.aoFS = `#version 300 es
precision highp float;
in vec2 vP;
uniform sampler2D uDepth; uniform vec4 uProj;   // near, far, tanX, tanY
out vec4 o;
float lin(float z){ return uProj.x * uProj.y / (uProj.y - z * (uProj.y - uProj.x)); }
vec3 vpos(vec2 uv){ float z = lin(texture(uDepth, uv).r); return vec3((uv * 2.0 - 1.0) * uProj.zw * z, z); }
void main(){
  vec2 uv = vP * 0.5 + 0.5;
  float dz = texture(uDepth, uv).r;
  if(dz > 0.99995){ o = vec4(1.0); return; }
  vec3 P = vpos(uv);
  vec3 n = -normalize(cross(dFdx(P), dFdy(P)));
  float rad = 0.80;
  vec2 ruv = min(rad / (P.z * uProj.zw) * 0.5, vec2(0.07));
  float ang = 6.2831 * fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715))));
  float occ = 0.0;
  for(int i = 0; i < 9; i++){
    float fi = (float(i) + 0.5) / 9.0, a = ang + fi * 15.08;
    vec3 v = vpos(uv + vec2(cos(a), sin(a)) * ruv * sqrt(fi)) - P;
    float vv = dot(v, v);
    occ += max(dot(v, n) - 0.03 - 0.003 * P.z, 0.0) / (vv + 0.03) * max(1.0 - vv / (rad * rad * 1.5), 0.0);
  }
  float ao = clamp(1.0 - occ * 0.112, 0.0, 1.0);
  o = vec4(mix(ao, 1.0, smoothstep(50.0, 110.0, P.z)));
}`;
GLSL.blurFS = `#version 300 es
precision highp float;
in vec2 vP; uniform sampler2D uTex; uniform vec2 uDir; out vec4 o;
void main(){
  vec2 uv = vP * 0.5 + 0.5;
  vec4 c = texture(uTex, uv) * 0.227027;
  c += (texture(uTex, uv + uDir * 1.3846) + texture(uTex, uv - uDir * 1.3846)) * 0.316216;
  c += (texture(uTex, uv + uDir * 3.2308) + texture(uTex, uv - uDir * 3.2308)) * 0.070270;
  o = c;
}`;
// ---------- 明るい部分の抽出（ブルーム用）と空のマスク（光芒用） ----------
GLSL.brightFS = `#version 300 es
precision highp float;
in vec2 vP; uniform sampler2D uScene; uniform sampler2D uDepth; uniform sampler2D uHero; uniform vec4 uHeroR; uniform float uHeroOn;
float heroA(vec2 uv){ if(uHeroOn < 0.5) return 0.0; vec2 q = uv * uHeroR.xy - uHeroR.zw; return q.x > 0.0 && q.y > 0.0 && q.x < 1.0 && q.y < 1.0 ? textureLod(uHero, q, 0.0).a : 0.0; }
uniform vec2 uPx; uniform float uThr; out vec4 o;
void main(){
  vec2 uv = vP * 0.5 + 0.5;
  vec3 c = (texture(uScene, uv + uPx * vec2(-1.0, -1.0)).rgb + texture(uScene, uv + uPx * vec2(1.0, -1.0)).rgb
          + texture(uScene, uv + uPx * vec2(-1.0, 1.0)).rgb + texture(uScene, uv + uPx * vec2(1.0, 1.0)).rgb) * 0.25;
  c = min(c, vec3(24.0));
  float l = max(c.r, max(c.g, c.b));
  c *= 1.0 - 0.88 * heroA(uv);      // 紅と蒼の肌や服は、にじませない
  l = max(c.r, max(c.g, c.b));
  float skyMask = step(0.99995, texture(uDepth, uv).r);
  o = vec4(c * max(l - uThr, 0.0) / max(l, 1e-4), skyMask * clamp(l * 0.2, 0.0, 1.0));
}`;
GLSL.raysFS = `#version 300 es
precision highp float;
in vec2 vP; uniform sampler2D uTex; uniform vec3 uSunUV; out vec4 o;
void main(){
  vec2 uv = vP * 0.5 + 0.5;
  vec2 d = (uSunUV.xy - uv) * (0.9 / 20.0);
  float jit = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715))));
  vec2 p = uv + d * jit;
  float acc = 0.0, w = 1.0;
  if(uSunUV.z > 0.0) for(int i = 0; i < 20; i++){ acc += texture(uTex, p).a * w; w *= 0.94; p += d; }
  o = vec4(acc * 0.075 * uSunUV.z);
}`;
// ---------- 日ざしの筋：窓や木のあいだからさしこむ光を、視線に沿って足し合わせる（1/4 の大きさ） ----------
GLSL.shaftFS = `#version 300 es
precision highp float; precision highp sampler2DShadow; precision highp sampler3D;
in vec2 vP; uniform sampler2D uDepth; uniform sampler2DShadow uShadow; uniform sampler3D uGV; uniform sampler2D uNoise;
uniform mat4 uLVP; uniform vec3 uCam; uniform vec3 uF; uniform vec3 uR; uniform vec3 uU; uniform vec2 uT; uniform vec4 uProj; uniform vec3 uG0; uniform vec3 uG1; uniform vec3 uSun; uniform vec4 uPar;   // 時刻, 屋外の濃さ, 屋内の濃さ, 最長
out vec4 o;
float lin(float z){ return uProj.x * uProj.y / (uProj.y - z * (uProj.y - uProj.x)); }
void main(){
  vec2 uv = vP * 0.5 + 0.5;
  vec3 r = uF + uR * vP.x * uT.x + uU * vP.y * uT.y; float rl = length(r), L = min(lin(texture(uDepth, uv).r) * rl, uPar.w); r /= rl;
  float jit = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715)))), st = L / 18.0, acc = 0.0;
  vec4 a = uLVP * vec4(uCam, 1.0); vec3 lo = a.xyz * 0.5 + 0.5, ld = (uLVP * vec4(r, 0.0)).xyz * 0.5;
  for(int i = 0; i < 18; i++){
    float t = (float(i) + jit) * st; vec3 s = lo + ld * t, p = uCam + r * t, q = (p - uG0) * uG1;
    float ind = 1.0; if(all(greaterThan(q, vec3(0.0))) && all(lessThan(q, vec3(1.0)))) ind = textureLod(uGV, q.xzy, 0.0).a;
    float v = (s.x <= 0.0 || s.x >= 1.0 || s.y <= 0.0 || s.y >= 1.0) ? 1.0 : textureLod(uShadow, vec3(s.xy, s.z - 0.0003), 0.0);
    float dust = 0.55 + 0.9 * textureLod(uNoise, p.xz * 0.07 + vec2(p.y * 0.09, uPar.x * 0.006), 0.0).r;
    acc += v * mix(uPar.z, uPar.y, ind) * dust;
  }
  float ph = 0.45 + 1.7 * pow(max(dot(r, uSun), 0.0), 4.0);
  o = vec4(clamp(acc * st * ph, 0.0, 1.0));
}`;
// ---------- 最終合成 ----------
GLSL.compFS = `#version 300 es
precision highp float;
in vec2 vP;
uniform sampler2D uScene; uniform sampler2D uAO; uniform sampler2D uBloom; uniform sampler2D uBloom2; uniform sampler2D uRays; uniform sampler2D uNoise; uniform sampler2D uDepth; uniform sampler2D uShaft; uniform sampler2D uHero; uniform vec4 uHeroR; uniform float uHeroOn;
float heroA(vec2 uv){ if(uHeroOn < 0.5) return 0.0; vec2 q = uv * uHeroR.xy - uHeroR.zw; return q.x > 0.0 && q.y > 0.0 && q.x < 1.0 && q.y < 1.0 ? textureLod(uHero, q, 0.0).a : 0.0; }
uniform vec2 uPx;
uniform vec4 uP;     // 露出, 陰の強さ, ブルームの強さ, 周辺減光
uniform vec4 uQ;     // 時刻, 粒状感, 彩度, FXAA
uniform vec4 uF2;    // うつりこみの強さ, 輪郭線の強さ, 黒の持ち上げ, 白黒の度合い
uniform vec4 uProj;  // near, far, 傷ついたときの赤み, 集中（隠れているときの、まわりの暗さ）
uniform vec4 uSunG;  // 太陽の画面上の位置 xy, 逆光のかがやきの強さ, 画面の横÷縦
uniform vec3 uRayCol; uniform vec3 uShCol; uniform vec3 uTintS; uniform vec3 uTintH;
uniform mat4 uVP; uniform vec3 uCam; uniform vec3 uF; uniform vec3 uR; uniform vec3 uU; uniform vec2 uT;
out vec4 o;
float luma(vec3 c){ return dot(c, vec3(0.299, 0.587, 0.114)); }
float lc(vec3 c){ return luma(c / (1.0 + c)); }
float lin(float z){ return uProj.x * uProj.y / (uProj.y - z * (uProj.y - uProj.x)); }
void main(){
  vec2 uv = vP * 0.5 + 0.5;
  vec4 c4 = texture(uScene, uv); vec3 c = c4.rgb; float r0 = texture(uDepth, uv).r, hero = heroA(uv);      // hero = 紅と蒼（自分の線・影・なめらかなふちを持つので、ここでは足さない）
  // hn = となりの画素まで見て、紅・蒼・四角がいるか。ふちは、人物の側で、もうなめらかにしてある
  vec2 ox = vec2(uPx.x, 0.0), oy = vec2(0.0, uPx.y); float hn = uHeroOn > 0.5 ? max(hero, max(max(heroA(uv - ox), heroA(uv + ox)), max(heroA(uv + oy), heroA(uv - oy)))) : 0.0;
  if(uQ.w > 0.5 && (uHeroOn > 1.5 ? hn < 0.01 : hero < 0.99)){
    vec3 cNW = texture(uScene, uv + uPx * vec2(-1.0, -1.0)).rgb, cNE = texture(uScene, uv + uPx * vec2(1.0, -1.0)).rgb;
    vec3 cSW = texture(uScene, uv + uPx * vec2(-1.0, 1.0)).rgb, cSE = texture(uScene, uv + uPx * vec2(1.0, 1.0)).rgb;
    float lNW = lc(cNW), lNE = lc(cNE), lSW = lc(cSW), lSE = lc(cSE), lM = lc(c);
    float lMin = min(lM, min(min(lNW, lNE), min(lSW, lSE))), lMax = max(lM, max(max(lNW, lNE), max(lSW, lSE)));
    if(lMax - lMin > 0.02){
      vec2 dir = vec2(-((lNW + lNE) - (lSW + lSE)), ((lNW + lSW) - (lNE + lSE)));
      float rcp = 1.0 / (min(abs(dir.x), abs(dir.y)) + max((lNW + lNE + lSW + lSE) * 0.03125, 0.0078125));
      dir = clamp(dir * rcp, vec2(-8.0), vec2(8.0)) * uPx;
      vec3 a = 0.5 * (texture(uScene, uv + dir * (1.0 / 3.0 - 0.5)).rgb + texture(uScene, uv + dir * (2.0 / 3.0 - 0.5)).rgb);
      vec3 b = a * 0.5 + 0.25 * (texture(uScene, uv - dir * 0.5).rgb + texture(uScene, uv + dir * 0.5).rgb);
      float lB = lc(b);
      c = (lB < lMin || lB > lMax) ? a : b;
    }
  }
  if(c4.a > 0.02 && uF2.x > 0.0){
    // つやのある床のうつりこみ：床の点から反射の向きへたどり、画面に写っている色を拾う
    vec3 ry = uF + uR * vP.x * uT.x + uU * vP.y * uT.y; float z0 = lin(r0); vec3 wp = uCam + ry * z0, vd = normalize(ry);
    float jit = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715))));
    vec2 nn = texture(uNoise, wp.xz * 0.9).ga - 0.5; vec3 rd = reflect(vd, normalize(vec3(nn.x * 0.020, 1.0, nn.y * 0.020)));
    float t = 0.10 + 0.05 * jit, pt = 0.0; vec3 hc = vec3(0.0); float ha = 0.0;
    for(int i = 0; i < 17; i++){
      vec4 q = uVP * vec4(wp + rd * t, 1.0); vec2 s = q.xy / q.w * 0.5 + 0.5;
      if(q.w < 0.05 || s.x < 0.0 || s.x > 1.0 || s.y > 1.0 || s.y < 0.0) break;
      float dz = q.w - lin(textureLod(uDepth, s, 0.0).r);
      if(dz > 0.0){
        if(dz < 0.25 + (t - pt) * 1.5){
          float lo = pt, hi = t; for(int k = 0; k < 4; k++){ float m = (lo + hi) * 0.5; vec4 q2 = uVP * vec4(wp + rd * m, 1.0); vec2 s2 = q2.xy / q2.w * 0.5 + 0.5; if(q2.w - lin(textureLod(uDepth, s2, 0.0).r) > 0.0){ hi = m; s = s2; } else lo = m; }
          float bl = clamp(t * 0.35, 0.6, 3.5); hc = (textureLod(uScene, s, 0.0).rgb * 2.0 + textureLod(uScene, s + uPx * vec2(bl, bl * 0.6), 0.0).rgb + textureLod(uScene, s - uPx * vec2(bl, bl * 0.6), 0.0).rgb) * 0.25;
          vec2 e = smoothstep(vec2(0.0), vec2(0.10), s) * (1.0 - smoothstep(vec2(0.90), vec2(1.0), s)); ha = e.x * e.y * (1.0 - smoothstep(1.8, 7.5, t));
        }
        break;
      }
      pt = t; t *= 1.34;
    }
    float fr = 0.10 + 0.90 * pow(1.0 - max(-vd.y, 0.0), 4.0);
    hc *= 1.0 / max(1.0, luma(hc) * uP.x / 0.95); c = mix(c, hc, clamp(ha * fr * c4.a * uF2.x, 0.0, 0.85));
  }
  if(uF2.y > 0.0 && hero < 0.9){
    // 輪郭線：奥行きの「曲がり」を見て、物の境目と面の折れ目だけを拾う
    float rl = texture(uDepth, uv - ox).r, rr = texture(uDepth, uv + ox).r, ru = texture(uDepth, uv + oy).r, rd = texture(uDepth, uv - oy).r;
    float zn = lin(min(r0, min(min(rl, rr), min(ru, rd))));
    float e = (abs(rl + rr - 2.0 * r0) + abs(ru + rd - 2.0 * r0)) * zn / uProj.x;
    float ol = smoothstep(0.0022, 0.0065, e) * (1.0 - smoothstep(34.0, 130.0, zn)) * uF2.y;
    // 紅・蒼・四角のふちは、自分の輪かく線が受け持つ。となりの画素にいるときも引かない（ふちの線が、点々にならないように）
    vec3 lcV = mix(vec3(0.30, 0.27, 0.40), vec3(0.31), uF2.w);
    c *= mix(vec3(1.0), lcV, ol * (1.0 - smoothstep(0.0, 0.25, hn)) * (1.0 - smoothstep(3.0, 9.0, luma(c) * uP.x)));
  }
  float ao = texture(uAO, uv).r, bright = smoothstep(1.5, 6.0, luma(c));
  c *= mix(vec3(1.0), mix(vec3(0.16, 0.10, 0.24), vec3(1.0), ao), uP.y * (1.0 - bright) * (1.0 - 0.70 * hero));          // すみの陰は、青紫に寄せる
  c += uShCol * texture(uShaft, uv).r;
  c += (texture(uBloom, uv).rgb * 0.62 + texture(uBloom2, uv).rgb * 0.62) * uP.z;
  c += uRayCol * texture(uRays, uv).r;
  if(uSunG.z > 0.0){
    float gd = length((uv - uSunG.xy) * vec2(uSunG.w, 1.0)), vis = clamp(texture(uRays, uSunG.xy).r * 3.0, 0.0, 1.0);
    c += uRayCol * (pow(clamp(1.0 - gd * 0.80, 0.0, 1.0), 2.4) + 0.35 * pow(clamp(1.0 - gd * 2.6, 0.0, 1.0), 2.0)) * uSunG.z * (0.25 + 0.75 * vis);
  }
  c *= uP.x;
  c = clamp((c * (2.51 * c + 0.03)) / (c * (2.43 * c + 0.59) + 0.14), 0.0, 1.0);
  float lg = luma(c);
  c = mix(vec3(lg), c, uQ.z);
  c *= mix(uTintS, uTintH, smoothstep(0.0, 0.8, lg));
  c = clamp(c, 0.0, 1.0);
  c = mix(c, c * c * (3.0 - 2.0 * c), 0.05);
  c = c * (1.0 - 0.012 * uF2.z) + mix(vec3(0.0060, 0.0050, 0.0115), vec3(0.0070), uF2.w) * uF2.z;
  c = sqrt(clamp(c, 0.0, 1.0));
  vec2 q = uv - 0.5; float qq = dot(q, q);
  c *= 1.0 - uP.w * qq * 1.5;
  c = mix(c, c * vec3(0.34, 0.36, 0.50), uProj.w * smoothstep(0.10, 0.42, qq));                     // 隠れているあいだは、まわりが暗くなる
  c = mix(c, vec3(0.86, 0.16, 0.12), uProj.z * smoothstep(0.09, 0.50, qq));
  c += (texture(uNoise, uv * vec2(6.1, 3.7) + fract(uQ.x * vec2(13.7, 7.3))).b - 0.5) * uQ.y;
  o = vec4(c, 1.0);
}`;
// ---------- 粒子：桜の花びら（点）・雨（線）・光の粒（点、加算）。位置は時刻だけから決まる ----------
GLSL.partVS = `#version 300 es
in vec4 aSeed;
uniform mat4 uVP; uniform vec3 uCam; uniform vec3 uWind;
uniform vec4 uPar;   // 時刻, 箱の幅, 箱の高さ, 点の大きさ係数
uniform vec4 uHM; uniform sampler2D uHmap; uniform float uRain;   // 0:花びら 1:雨 2:光の粒
out float vA; out float vR;
void main(){
  vec3 box = vec3(uPar.y, uPar.z, uPar.y);
  float t = uPar.x, k = fract(aSeed.x * 91.7 + aSeed.z * 37.3);
  bool rain = uRain > 0.5 && uRain < 1.5, mote = uRain > 1.5;
  vec3 p = aSeed.xyz * box;
  if(rain){
    p += vec3(uWind.x * 1.5, -13.0, uWind.z * 1.5) * t * (0.85 + 0.3 * k);
  } else if(mote){
    p.y += sin(t * (0.25 + 0.30 * k) + aSeed.x * 50.0) * 0.7 + t * 0.05 * (k - 0.3);
    p.x += t * uWind.x * 0.10 + sin(t * (0.21 + k * 0.20) + aSeed.z * 61.0) * 1.4;
    p.z += t * uWind.z * 0.10 + cos(t * (0.17 + k * 0.25) + aSeed.x * 47.0) * 1.4;
  } else {
    p.y -= t * (0.5 + 0.5 * k);
    p.x += t * uWind.x * (0.5 + 0.7 * k) + sin(t * (0.9 + k) + aSeed.x * 40.0) * 0.55;
    p.z += t * uWind.z * (0.5 + 0.7 * k) + cos(t * (0.7 + k * 1.3) + aSeed.z * 40.0) * 0.55;
  }
  p = mod(p - uCam + box * 0.5, box) - box * 0.5 + uCam;
  ivec2 hc = clamp(ivec2((p.xz - uHM.xy) * uHM.z), ivec2(0), textureSize(uHmap, 0) - 1);
  float h = max(texelFetch(uHmap, hc, 0).r, -4.2);            // いちばん低い地面（グラウンド）の高さ
  bool hide = p.y < h + 0.03;
  if(rain) p += vec3(uWind.x * 1.5, -13.0, uWind.z * 1.5) * 0.045 * aSeed.w;
  vec4 cp = uVP * vec4(p, 1.0);
  gl_Position = hide ? vec4(2.0, 2.0, 2.0, 1.0) : cp;
  gl_PointSize = mote ? clamp(uPar.w * (0.05 + 0.08 * k) / max(cp.w, 0.3), 1.6, 26.0) : clamp(uPar.w * (0.045 + 0.035 * k) / max(cp.w, 0.3), 1.5, 16.0);
  vA = 1.0 - smoothstep(uPar.y * 0.32, uPar.y * 0.5, length(p - uCam));
  if(mote) vA *= 0.30 + 0.70 * pow(0.5 + 0.5 * sin(t * (0.9 + 2.2 * k) + aSeed.z * 80.0), 2.0);
  vR = k * 6.28 + t * (1.0 + aSeed.x * 3.0);
}`;
GLSL.partFS = `#version 300 es
precision highp float;
in float vA; in float vR; uniform vec3 uCol; uniform float uRain; out vec4 o;
void main(){
  if(uRain > 1.5){
    float r = length(gl_PointCoord - 0.5);
    float a = 1.0 - smoothstep(0.0, 0.5, r);
    o = vec4(uCol * (0.5 + 2.0 * (1.0 - smoothstep(0.0, 0.16, r))), a * a * vA);
    return;
  }
  if(uRain > 0.5){ o = vec4(uCol, 0.30 * vA); return; }
  vec2 q = gl_PointCoord - 0.5; float c = cos(vR), s = sin(vR);
  q = vec2(q.x * c - q.y * s, q.x * s + q.y * c);
  float a = (1.0 - smoothstep(0.34, 0.5, length(q * vec2(1.0, 1.9)))) * vA;
  if(a < 0.02) discard;
  o = vec4(uCol * (0.82 + 0.36 * step(0.0, q.x)), a * 0.95);
}`;
// ---------- 光のかけら：まだ見つけていない部屋に浮かぶ光（点、加算） ----------
GLSL.orbVS = `#version 300 es
in vec4 aSeed;         // 位置 xyz, 位相
uniform mat4 uVP; uniform vec4 uPar;   // 時刻, 点の大きさ係数, 未使用, 未使用
out float vK; out float vS;
void main(){
  vec3 p = aSeed.xyz; float t = uPar.x;
  p.y += sin(t * 1.3 + aSeed.w * 6.28) * 0.12;
  vec4 cp = uVP * vec4(p, 1.0);
  gl_Position = cp;
  gl_PointSize = clamp(uPar.y * 1.30 / max(cp.w, 0.4), 10.0, 300.0);
  vS = t * 1.5 + aSeed.w * 6.28;
  vK = 0.72 + 0.28 * sin(t * 2.3 + aSeed.w * 40.0);
}`;
GLSL.orbFS = `#version 300 es
precision highp float;
in float vK; in float vS; uniform vec3 uCol; out vec4 o;
void main(){
  vec2 q = (gl_PointCoord - 0.5) * 2.0;
  float r = length(q);
  if(r > 1.0) discard;
  // 回りながら光る、細長い結晶。まわりに、うすい光と、十字の光
  float w = 0.085 + 0.055 * abs(cos(vS)), h = 0.27, y = abs(q.y) / h, d = abs(q.x) / w + y, sh = 1.0 - smoothstep(0.90, 1.0, d);
  float cut = w * 0.55 * sin(vS) * (1.0 - y), side = smoothstep(-0.004, 0.004, q.x - cut), up = 1.0 - step(0.0, q.y);
  float f = mix(mix(1.5, 0.7, side), mix(2.6, 1.3, side), up) + 1.6 * smoothstep(0.74, 0.92, d) + 3.2 * pow(max(0.0, sin(vS * 2.0 + q.y * 7.0)), 24.0);
  float g = 1.0 - r, halo = g * g * g, ray = (exp(-abs(q.x) * 34.0) * exp(-abs(q.y) * 4.6) + exp(-abs(q.y) * 34.0) * exp(-abs(q.x) * 5.4)) * g;
  o = vec4((uCol * (halo * 0.95 + ray * 1.5) + vec3(0.55, 0.80, 1.0) * halo * 0.30) * vK + (uCol * f + vec3(0.30, 0.34, 0.42) * f) * sh, 1.0);
}`;

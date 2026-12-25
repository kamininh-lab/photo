'use strict';
// ============================================================
//  g_tex.js : 質感の絵（床・壁・地面など）を GPU で描く
//  もとの版は CPU で 1 点ずつ計算していた（256 点四方）。ここでは 512〜1024 点四方を一瞬で描き、
//  アルファに「高さ」を入れて、凹凸の計算に使う。どれも、くり返して並べても継ぎ目が出ないように作る
//  （ノイズの絵は 256 点でくり返すので、uv に整数をかけて読めば、必ずつながる）
// ============================================================
// MAT[名前].gen = { id, size, c: 基本の色 }
const GLSL = {};
const TEXGEN = {
  wall: [1, 512, [0.965, 0.952, 0.915]], ext: [2, 1024, [0.940, 0.905, 0.830]], conc: [3, 512, [0.735, 0.722, 0.690]], ceil: [4, 512, [0.955, 0.955, 0.940]],
  corr: [5, 512, [0.735, 0.790, 0.715]], woodf: [6, 1024, [0.860, 0.668, 0.462]], gymf: [7, 1024, [0.900, 0.735, 0.505]], tatami: [8, 512, [0.755, 0.785, 0.545]],
  tile: [9, 512, [0.895, 0.935, 0.945]], dirt: [10, 1024, [0.850, 0.775, 0.620]], grass: [11, 1024, [0.400, 0.600, 0.270]], asph: [12, 512, [0.520, 0.520, 0.510]],
  roof: [13, 256, [0.600, 0.608, 0.624]], roofb: [13, 256, [0.645, 0.815, 0.822]], roofw: [13, 256, [0.905, 0.920, 0.936]],
  wood: [14, 512, [0.800, 0.648, 0.430]], metal: [15, 256, [0.655, 0.675, 0.695]], forest: [16, 512, [0.300, 0.440, 0.210]],
  kawara: [17, 256, [0.420, 0.440, 0.480]], bark: [18, 256, [0.500, 0.395, 0.300]], cloth: [19, 256, [0.975, 0.955, 0.890]], stone: [20, 512, [0.700, 0.690, 0.655]], pave: [21, 1024, [0.800, 0.780, 0.730]],
};
GLSL.texFS = `#version 300 es
precision highp float; precision highp int;
in vec2 vP; uniform sampler2D uN; uniform int uId; uniform vec3 uC; out vec4 o;
float H(vec2 c){ return texelFetch(uN, ivec2(c) & 255, 0).b; }                 // ます目ごとの乱数
float K(vec2 c){ return texelFetch(uN, (ivec2(c) * 7 + 31) & 255, 0).b; }
vec4 T(vec2 p){ return textureLod(uN, p, 0.0); }
float ed(float f){ return 0.5 - abs(fract(f) - 0.5); }                         // ます目の端までの距離（0..0.5）
vec4 plank(vec2 uv, float rows, float per, float w, float l){                  // 板張り：x = 板ごとの乱数, y = もう 1 つ, z = すき間(0)〜板(1), w = 木目
  float row = floor(uv.y * rows), gx = uv.x * per + H(vec2(row, 3.0)) * 8.0, pl = mod(floor(gx), per);
  vec2 id = vec2(pl + 5.0, row);
  float e = min(ed(gx) * l, ed(uv.y * rows) * w), a = H(id), b = K(id);
  float g = T(vec2(uv.x * 1.0, uv.y * rows * 2.0) + vec2(a * 3.1, b * 1.7)).a * 0.6 + T(vec2(uv.x * 2.0, uv.y * rows * 5.0) + b).g * 0.4;
  return vec4(a, b, smoothstep(0.0012, 0.0042, e), g);
}
void main(){
  vec2 uv = vP * 0.5 + 0.5; vec3 c = uC; float h = 0.5;
  vec4 n1 = T(uv), n2 = T(uv * 3.0 + 0.37), n4 = T(uv * 7.0 + 0.11);
  float fine = T(uv * 4.0).b, mott = n1.r * 0.6 + n2.g * 0.4;
  if(uId == 1){                                    // 漆喰の壁：ごく淡い塗りむら
    c *= 0.962 + 0.070 * mott + 0.012 * (n4.a - 0.5); h = 0.5 + 0.12 * (n4.a - 0.5);
    c = mix(c, c * vec3(1.02, 1.0, 0.965), n2.r);
  } else if(uId == 2){                             // 外壁：吹きつけの塗り、目地、雨だれ
    float jy = ed(uv.y * 2.0) * 2.0, jx = ed(uv.x * 1.0) * 4.0, j = min(jy, jx), st = T(vec2(uv.x * 6.0, uv.y * 0.0 + 0.3)).a;
    float drip = smoothstep(0.52, 0.80, st) * smoothstep(0.0, 0.5, fract(uv.y * 2.0)) * (0.4 + 0.6 * T(vec2(uv.x * 9.0, uv.y)).g);
    c *= 0.93 + 0.12 * mott + 0.05 * (n4.a - 0.5); c = mix(c, c * vec3(0.86, 0.85, 0.84), drip * 0.34);
    c *= mix(0.86, 1.0, smoothstep(0.004, 0.014, j)); h = 0.5 + 0.20 * (n4.a - 0.5) - 0.4 * (1.0 - smoothstep(0.004, 0.016, j));
  } else if(uId == 3){                             // 打ち放しコンクリート：型わくの目地と丸い穴、小さな気泡
    vec2 g = uv * vec2(2.0, 4.0); float j = min(ed(g.x) * 1.5, ed(g.y) * 0.75);
    vec2 q = (abs(fract(g) - 0.5) - vec2(0.30, 0.0)) * vec2(1.5, 0.75); float hole = 1.0 - smoothstep(0.020, 0.028, length(q));
    float pit = step(0.985, H(floor(uv * 170.0))) * step(0.5, n2.r);
    c *= 0.86 + 0.26 * mott + 0.07 * (n4.a - 0.5); c *= mix(0.86, 1.0, smoothstep(0.002, 0.009, j)); c *= 1.0 - 0.30 * hole - 0.20 * pit;
    h = 0.6 + 0.30 * (n4.a - 0.5) - 0.4 * hole - 0.35 * pit - 0.3 * (1.0 - smoothstep(0.002, 0.010, j));
  } else if(uId == 4){                             // 天井：虫食い模様の吸音板
    float j = min(ed(uv.x * 2.0), ed(uv.y * 2.0)) * 0.6, w = T(uv * 6.0 + 0.2).a, w2 = T(uv.yx * 9.0 + 0.6).a;
    float worm = smoothstep(0.045, 0.012, abs(w - 0.5)) * smoothstep(0.50, 0.60, w2);
    c *= 0.975 + 0.03 * mott; c *= 1.0 - 0.17 * worm; c *= mix(0.80, 1.0, smoothstep(0.001, 0.0045, j)); h = 0.7 - 0.5 * worm - 0.5 * (1.0 - smoothstep(0.001, 0.006, j));
  } else if(uId == 5){                             // 廊下などの長尺シート：細かいチップ
    vec2 id = floor(uv * 4.0); float j = min(ed(uv.x * 4.0), ed(uv.y * 4.0)) * 0.5, a = H(floor(uv * 256.0)), b = H(floor(uv * 128.0) + 91.0);
    c *= 0.93 + 0.055 * H(id + 40.0) + 0.06 * mott; c = mix(c, c * 1.12, step(0.90, a)); c = mix(c, c * vec3(0.84, 0.86, 0.88), step(0.93, b));
    c *= mix(0.80, 1.0, smoothstep(0.0012, 0.0040, j)); h = 0.6 + 0.10 * (n4.a - 0.5) - 0.4 * (1.0 - smoothstep(0.001, 0.005, j));
  } else if(uId == 6){                             // 教室と廊下の板床：使いこんだ、つやのある板
    vec4 p = plank(uv, 16.0, 2.0, 0.125, 1.0);
    c = mix(c * vec3(0.90, 0.86, 0.82), c * vec3(1.10, 1.09, 1.06), p.x); c = mix(c, c * vec3(1.05, 0.96, 0.88), p.y * 0.7);
    c *= 0.86 + 0.26 * p.w; c *= 0.965 + 0.07 * n1.r; c *= mix(0.46, 1.0, p.z); h = 0.35 + 0.35 * p.z + 0.22 * p.w + 0.10 * p.y;
  } else if(uId == 7){                             // 体育館の床：細い板をみっしり
    vec4 p = plank(uv, 32.0, 2.0, 0.075, 1.2);
    c = mix(c * vec3(0.94, 0.92, 0.89), c * vec3(1.06, 1.05, 1.03), p.x); c *= 0.93 + 0.13 * p.w; c *= 0.98 + 0.04 * n1.r; c *= mix(0.68, 1.0, p.z); h = 0.45 + 0.28 * p.z + 0.12 * p.w;
  } else if(uId == 8){                             // 畳：い草の目と、縁
    float ey = min(ed(uv.y * 2.0) * 0.9, 1.0), bd = 1.0 - smoothstep(0.024, 0.027, ey), wv = 0.5 + 0.5 * sin(uv.x * 6.28318 * 120.0), rw = floor(uv.y * 256.0);
    float z = 0.5 + 0.5 * sin(uv.y * 6.28318 * 128.0 + step(0.5, fract(uv.x * 60.0)) * 3.14159);
    c *= 0.88 + 0.14 * wv * 0.5 + 0.10 * z + 0.08 * (H(vec2(rw, 9.0)) - 0.5) + 0.07 * mott; h = 0.4 + 0.25 * wv + 0.2 * z;
    vec3 bc = vec3(0.16, 0.25, 0.19) * (0.9 + 0.25 * step(0.5, fract(uv.x * 45.0)) * step(0.4, fract(ey * 80.0)));
    c = mix(c, bc, bd); h = mix(h, 0.62, bd); c *= mix(0.55, 1.0, smoothstep(0.0, 0.003, min(ed(uv.y * 2.0) * 0.9, ed(uv.x) * 1.8)));
  } else if(uId == 9){                             // タイル
    vec2 g = uv * 6.0, id = floor(g); float j = min(ed(g.x), ed(g.y)) * 0.2, k = smoothstep(0.0022, 0.0045, j);
    c *= 0.95 + 0.06 * H(id + 7.0) + 0.02 * mott; c = mix(vec3(0.66, 0.72, 0.73), c, k); h = 0.2 + 0.6 * smoothstep(0.0015, 0.010, j);
  } else if(uId == 10){                            // 土のグラウンド：砂粒と、とんぼをかけた筋
    float p = H(floor(uv * 512.0)), q = H(floor(uv * 180.0) + 60.0), br = T(vec2(uv.x * 2.0, uv.y * 40.0)).a;
    c *= 0.88 + 0.20 * mott + 0.05 * (br - 0.5) + 0.07 * (p - 0.5); c = mix(c, c * vec3(0.86, 0.85, 0.85), step(0.993, q)); c = mix(c, c * 1.08, step(q, 0.007));
    c = mix(c, c * vec3(1.04, 1.0, 0.93), n2.r); h = 0.4 + 0.25 * n4.a + 0.18 * p + 0.25 * step(0.993, q) + 0.1 * br;
  } else if(uId == 11){                            // 芝・草地：筆で置いたような、ふぞろいな緑
    float b1 = T(uv * vec2(14.0, 5.0) + 0.3).a, b2 = T(uv * vec2(29.0, 9.0) + 0.7).a, big = n1.r * 0.65 + n2.g * 0.35;
    c = mix(c * vec3(0.76, 0.86, 0.80), c * vec3(1.26, 1.14, 0.88), smoothstep(0.34, 0.66, big)); c *= 0.72 + 0.34 * b1 + 0.24 * b2; h = 0.6 * b1 + 0.4 * b2;
  } else if(uId == 12){                            // アスファルト：骨材と、ひび
    float p = H(floor(uv * 300.0)), q = H(floor(uv * 150.0) + 33.0), cr = 1.0 - smoothstep(0.0, 0.012, abs(T(uv * 1.0 + 0.41).r - 0.52)); cr *= smoothstep(0.56, 0.66, n2.g);
    c *= 0.84 + 0.24 * mott + 0.13 * (p - 0.5) * step(0.4, q); c = mix(c, c * 1.16, step(0.972, p)); c *= 1.0 - 0.08 * cr; h = 0.5 + 0.35 * (p - 0.5);
  } else if(uId == 13){                            // 金属の折板屋根：たての山
    float e = ed(uv.x * 4.0) * 0.5, rib = 1.0 - smoothstep(0.012, 0.030, e);
    c *= 0.93 + 0.08 * mott; c *= 1.0 + 0.10 * rib - 0.24 * (smoothstep(0.022, 0.034, e) - smoothstep(0.034, 0.060, e)); h = 0.35 + 0.6 * rib;
  } else if(uId == 14){                            // 木の天板・家具：流れる木目
    float w = T(vec2(uv.x * 1.0, uv.y * 3.0)).r, r = 0.5 + 0.5 * sin((uv.y * 14.0 + w * 2.6) * 6.28318), f = T(vec2(uv.x * 2.0, uv.y * 24.0)).a;
    c *= 0.90 + 0.09 * r + 0.18 * (f - 0.5) + 0.06 * mott; c = mix(c, c * vec3(1.03, 0.97, 0.90), w); h = 0.5 + 0.3 * f + 0.1 * r;
  } else if(uId == 15){                            // 金属：ヘアライン
    c *= 0.95 + 0.10 * (T(vec2(uv.x * 1.0, uv.y * 32.0)).a - 0.5) + 0.05 * (mott - 0.5); h = 0.5;
  } else if(uId == 16){                            // 遠くの森
    vec2 g = uv * 16.0; float m = 9.0, sh = 0.0;
    for(int j = -1; j <= 1; j++) for(int i = -1; i <= 1; i++){ vec2 id = floor(g) + vec2(float(i), float(j)), w = mod(id, 16.0); vec2 d = id + vec2(H(w), K(w)) - g; float l = length(d); if(l < m){ m = l; sh = d.y - d.x + 0.35 * H(w + 77.0); } }
    c = mix(c * vec3(0.62, 0.72, 0.80), c * vec3(1.30, 1.22, 0.90), smoothstep(-0.7, 0.8, sh)); c *= mix(1.10, 0.62, smoothstep(0.30, 0.85, m)); c *= 0.80 + 0.40 * n4.a; h = 1.0 - m;
  } else if(uId == 17){                            // 瓦
    vec2 g = uv * vec2(8.0, 8.0); g.x += 0.5 * mod(floor(g.y), 2.0); float a = H(floor(mod(g, 8.0)) + 3.0), y = fract(g.y), x = abs(fract(g.x) - 0.5);
    c *= 0.82 + 0.26 * a; c *= 0.62 + 0.46 * smoothstep(0.0, 0.30, y); c *= 1.0 - 0.34 * smoothstep(0.42, 0.5, x); h = y;
  } else if(uId == 18){                            // 木の皮
    float f = T(vec2(uv.x * 9.0, uv.y * 2.0)).a, k = T(vec2(uv.x * 5.0, uv.y * 1.0) + 0.4).g; float cr = smoothstep(0.40, 0.62, f * 0.6 + k * 0.4);
    c *= 0.60 + 0.62 * cr; c = mix(c, c * vec3(0.86, 0.98, 0.84), n2.r * 0.5); h = cr;
  } else if(uId == 19){                            // カーテンなどの布
    c *= 0.965 + 0.035 * sin(uv.x * 6.28318 * 96.0) * sin(uv.y * 6.28318 * 96.0) + 0.04 * (mott - 0.5); h = 0.5;
  } else if(uId == 20){                            // 石積み・敷石
    vec2 g = uv * vec2(4.0, 6.0); g.x += 0.5 * mod(floor(g.y), 2.0); vec2 id = mod(floor(g), vec2(4.0, 6.0)); float j = min(ed(g.x) * 0.75, ed(g.y) * 0.5);
    c *= 0.80 + 0.30 * H(id + 12.0) + 0.12 * (n4.a - 0.5); c = mix(c, c * vec3(1.05, 1.0, 0.92), K(id)); c *= mix(0.55, 1.0, smoothstep(0.006, 0.022, j)); h = 0.3 + 0.5 * smoothstep(0.004, 0.05, j) + 0.3 * (n4.a - 0.5);
  } else if(uId == 21){                            // 舗装：コンクリートの平板（目地・しみ・細かい骨材）
    vec2 g = uv * 4.0, id = mod(floor(g), 4.0); float j = min(ed(g.x), ed(g.y)) * 1.5, p = H(floor(uv * 420.0)), st = smoothstep(0.50, 0.78, n2.g * 0.6 + n1.r * 0.5);
    c *= 0.90 + 0.085 * H(id + 21.0) + 0.10 * (mott - 0.5) + 0.045 * (p - 0.5); c = mix(c, c * vec3(0.90, 0.90, 0.91), st * 0.6); c = mix(c, c * vec3(1.03, 1.0, 0.95), K(id + 5.0));
    float cr = (1.0 - smoothstep(0.0, 0.006, abs(T(uv * 1.0 + 0.23).r - 0.47))) * smoothstep(0.60, 0.68, n2.g); c *= 1.0 - 0.05 * cr;
    c *= mix(0.72, 1.0, smoothstep(0.004, 0.012, j)); h = 0.55 + 0.10 * (n4.a - 0.5) + 0.08 * (p - 0.5) - 0.35 * (1.0 - smoothstep(0.004, 0.016, j));
  }
  o = vec4(clamp(c, 0.0, 1.0), clamp(h, 0.0, 1.0));
}`;
// ノイズの絵ができたあとに 1 回だけ呼ぶ。M.tex をここで作る（uploadWorld は、gen のある材料の絵を送らない）
function paintTextures(aniso) {
  const P = mkProg(GLSL.quadVS, GLSL.texFS), f = gl.createFramebuffer();
  gl.useProgram(P.p); gl.uniform1i(P.u.uN, 0); gl.disable(gl.DEPTH_TEST); gl.disable(gl.CULL_FACE); gl.disable(gl.BLEND); gl.bindVertexArray(RD.quad);
  for (const k in TEXGEN) {
    const M = MAT[k]; if (!M) continue;
    const [id, s, c] = TEXGEN[k], tex = gl.createTexture();
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tex); gl.texStorage2D(gl.TEXTURE_2D, Math.round(Math.log2(s)) + 1, gl.RGBA8, s, s);
    gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0); gl.viewport(0, 0, s, s);
    gl.bindTexture(gl.TEXTURE_2D, RD.t.noise); gl.uniform1i(P.u.uId, id); gl.uniform3fv(P.u.uC, c); gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.bindTexture(gl.TEXTURE_2D, tex); gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    if (aniso) gl.texParameterf(gl.TEXTURE_2D, aniso.TEXTURE_MAX_ANISOTROPY_EXT, 8);
    M.tex = tex; M.gen = 1;
  }
  gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.deleteFramebuffer(f); gl.deleteProgram(P.p); gl.bindVertexArray(null);
}

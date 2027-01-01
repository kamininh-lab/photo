// 紅と蒼の塗り方。いまの 3D ステージ（rebell_src/hiroba/kv.js）と同じ計算を、そのまま Unity の書き方に移した物。
//   数字は変えない（変えると、ほかのステージのふたりと色がずれる）。色は、画面の値のまま計算する（プロジェクトの色の設定は Gamma）。
#ifndef RYUGU_HERO_CORE
#define RYUGU_HERO_CORE

#include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Core.hlsl"
#include "Sora.hlsl"

struct A
{
    float3 pos : POSITION; float4 nor : NORMAL; float4 col : COLOR; float2 uv : TEXCOORD0;
    float4 gid : TEXCOORD1; float4 jo : TEXCOORD2; float4 we : TEXCOORD3; float4 ma : TEXCOORD4;
};

TEXTURE2D_FLOAT(_Joint);   // 骨の行列（1 本 = 横に 3 画素 = 3 行）
TEXTURE2D_FLOAT(_MatT);    // 色の決まり（1 種 = 横に 5 画素）
TEXTURE2D(_Tex); SAMPLER(sampler_Tex);
TEXTURE2D_SHADOW(_ShT); TEXTURE2D_SHADOW(_HmT); SAMPLER_CMP(sampler_LinearClampCompare);

float4x4 _Node, _VP, _LVP, _HVP;
float _Skin, _Kind, _Face, _NoSh, _FaceW, _Ib, _Gone;
float4 _HMoto;             // 立っている場所。骨の行列は、ここからの小さな数（大きな数のまま足すと、点ごとの丸めで、つぎ目がわれる）
float4 _Sp, _Amb, _Hot, _Ln, _Kk, _Dr;
float3 _L, _Lh, _Hc, _Up, _Fwd, _Rt;
static const float4 RING = float4(0.43, 0.075, 0.018, 5.2);

float3x4 Jm(float j) { int x = (int)(j * 255.0 + 0.5) * 3; return float3x4(LOAD_TEXTURE2D(_Joint, int2(x, 0)), LOAD_TEXTURE2D(_Joint, int2(x + 1, 0)), LOAD_TEXTURE2D(_Joint, int2(x + 2, 0))); }
float3x4 Model(A i) { if (_Skin < 0.5) return (float3x4)_Node; return Jm(i.jo.x) * i.we.x + Jm(i.jo.y) * i.we.y + Jm(i.jo.z) * i.we.z + Jm(i.jo.w) * i.we.w; }
// 髪は、見る人のほうへ少しだけ出す（房の重なりが、となりの房にもぐらないように）
float4 Ue(float3 p) { return mul(UNITY_MATRIX_VP, float4(_HMoto.xyz, 1.0)) + mul(UNITY_MATRIX_VP, float4(p, 0.0)); }
float3 Lift(float3 p, float w) { float3 q = _WorldSpaceCameraPos - _HMoto.xyz - p; return p + q * (w * (_Kind > 1.5 && _Kind < 2.5 ? 0.01275 : 0.0) / max(length(q), 0.01)); }
// 細い毛（模様のいちばん右の列）は、輪かくの近くだけ。面のほうへ来るほど細くなって消える
bool Wisp(float2 uv, float nv) { return uv.x > 0.8 && abs(uv.x * 5.0 - 4.5) * 2.4 > 1.0 - smoothstep(0.26, 0.66, nv); }

// ---------- 体 ----------
struct VB
{
    float4 cs : SV_POSITION; float3 pos : TEXCOORD0; float3 nor : TEXCOORD1; float2 uv : TEXCOORD2; float4 col : TEXCOORD3;
    nointerpolation float4 gid : TEXCOORD4; nointerpolation float4 s1 : TEXCOORD5; nointerpolation float4 s2 : TEXCOORD6; nointerpolation float4 hi : TEXCOORD7; nointerpolation float3 ink : TEXCOORD8; nointerpolation float3 tint : TEXCOORD9;
};

VB BodyV(A i)
{
    VB o; float3x4 m = Model(i); float3 lp = mul(m, float4(i.pos, 1.0)); o.pos = lp + _HMoto.xyz; o.nor = mul((float3x3)m, i.nor.xyz); o.uv = i.uv; o.col = i.col; o.gid = i.gid; o.cs = Ue(Lift(lp, i.gid.w));
    int y = (int)(i.ma.x * 255.0 + 0.5); o.s1 = LOAD_TEXTURE2D(_MatT, int2(0, y)); o.s2 = LOAD_TEXTURE2D(_MatT, int2(1, y)); o.hi = LOAD_TEXTURE2D(_MatT, int2(2, y)); o.ink = LOAD_TEXTURE2D(_MatT, int2(3, y)).rgb; o.tint = LOAD_TEXTURE2D(_MatT, int2(4, y)).rgb; return o;
}

float Aa(float e, float v) { float w = clamp(fwidth(v) * 0.75, 0.0012, 0.05); return smoothstep(e - w, e + w, v); }
float Cut(float s) { float w = clamp(fwidth(s) * 0.7, 0.05, 0.40); return smoothstep(0.5 - w, 0.5 + w, s); }
float Hash(float n) { return frac(sin(n * 127.1) * 43758.5453); }
float Tri(float x) { return abs(frac(x) - 0.5) * 2.0; }
#if UNITY_REVERSED_Z
#define TOWARD 1.0
#else
#define TOWARD -1.0
#endif
#define PCF(NAME, T) float NAME(float3 p, float4x4 M, float r, float px, float b) { float3 c = mul(M, float4(p, 1.0)).xyz; if (any(c.xy < 0.0) || any(c.xy > 1.0) || c.z > 1.0 || c.z < 0.0) return 1.0; \
    c.z += b * TOWARD; float s = 0.0, w = 0.0; [unroll] for (int i = -1; i <= 1; i++) [unroll] for (int j = -1; j <= 1; j++) { float k = 1.0 - 0.22 * (i * i + j * j); s += k * SAMPLE_TEXTURE2D_SHADOW(T, sampler_LinearClampCompare, float3(c.xy + float2(i, j) * px * r * 1.7, c.z)); w += k; } return s / w; }
PCF(PcfBody, _ShT)
PCF(PcfHead, _HmT)

float4 BodyF(VB i, bool front : SV_IsFrontFace) : SV_Target
{
    Door(i.cs, _Gone);
    // 顔の絵は、見下ろすと まゆと目じりが上がって（うつむくと怒って見える）、見上げると下がって見える。頭の丸みのぶんだけ絵をずらして、描いたとおりの表情に見せる
    float2 tu = i.uv; if (_Face > 0.5 && _Face < 1.5) { float fx = tu.x - 0.5; tu.y -= _FaceW * (sqrt(fx * fx + 0.00265) - 0.0515); }
    float4 tx = SAMPLE_TEXTURE2D(_Tex, sampler_Tex, float2(tu.x, 1.0 - tu.y)); clip(tx.a - 0.4);
    float k = _Kind; float3 vc = saturate(i.col.rgb); float ao = vc.g, a0 = ao; bool skn = k > 0.5 && k < 1.5; if (skn) ao = max(ao, 0.70); float3 base = tx.rgb * i.tint;
    float3 N = normalize(i.nor), Vw = normalize(_WorldSpaceCameraPos - i.pos); if (!front) N = -N; float3 G = N; bool hair = k > 1.5 && k < 2.5, face = _Face > 0.5;
    if (hair && Wisp(i.uv, dot(G, Vw))) discard;
    float3 L = face ? _Lh : _L; float hl, sh = 1.0;
    // 顔：頭を丸い玉とみなして、横から光が来たときだけ、なめらかな影の線を出す。髪の落ち影は、頭だけの細かい影の絵から
    if (face) { float3 q = normalize(i.pos - _Hc); float kf = smoothstep(-0.052, 0.004, dot(i.pos - _Hc, _Fwd)); N = normalize(lerp(N, q, lerp(0.45, 0.86, kf))); hl = dot(N, L) * 0.5 + 0.5 + lerp(0.10, 0.19, kf); if (_NoSh < 0.5) sh = Cut(max(PcfHead(i.pos + G * 0.0012 + _Fwd * 0.0016, _HVP, 1.5, _Sp.y, 0.0006), 1.0 - smoothstep(0.30, 0.62, dot(q, _Fwd)))); }
    // 髪どうしの落ち影は付けない（影の段は、房ごとの明るさで決めてある）
    else { hl = dot(N, L) * 0.5 + 0.5; if (!hair && _NoSh < 0.5) sh = Cut(PcfBody(i.pos + G * 0.0052 + L * 0.0040, _LVP, _Sp.x > 0.0008 ? 0.62 : 0.9, _Sp.x, 0.0012)); }
    // 髪だけは、点の色で影の段を決める（0.66 より下 = 1 影、0.36 より下 = 2 影、0.16 より下 = 線の色）
    float edge = i.s1.w, gap = i.s2.w, aw = i.hi.w, x = hl + (hair ? 0.0 : (ao - 1.0) * aw), lit = min(Aa(edge, x), sh), l2 = Aa(edge - gap, hl + (hair ? 0.0 : (ao - 1.0) * aw * 1.55));
    if (skn || k < 0.5 || (k > 6.5 && k < 7.5)) { lit = min(lit, Aa(0.55, a0)); l2 = min(l2, Aa(0.30, a0)); }
    if (hair) { lit = min(lit, Aa(0.66, ao)); l2 = min(l2, Aa(0.36, ao)); lit = min(lit, l2); l2 = ao < 0.36 ? 0.0 : 1.0; }
    // 目（青・紫の所と、白い光）は影にしない
    if (face && _Face < 1.5) { float iris = smoothstep(0.10, 0.22, tx.b - tx.g) + smoothstep(0.985, 0.998, tx.g) * 0.9; lit = max(lit, min(iris, 1.0)); }
    float3 c = lerp(base * i.s1.rgb, base, lit); c = lerp(base * i.s2.rgb, c, max(l2, lit));
    if (k < 0.5) c = lerp(c, min(base * i.hi.rgb, 1.0), (1.0 - Aa(0.5, vc.r)) * lit);
    float nv = max(dot(N, Vw), 0.0); float3 H = normalize(L + Vw), R = reflect(-Vw, N); float nh = max(dot(N, H), 0.0), ry = R.y * 0.5 + 0.5;
    // 金・銀：映りこみを 4 段の平らな色に
    if ((k > 2.5 && k < 3.5) || (k > 5.5 && k < 6.5)) { float g = ry + 0.24 * dot(R, _L) + 0.06 * dot(R, _Rt) + (ao - 1.0) * 0.45; float3 m = lerp(i.s2.rgb, i.s1.rgb, Aa(0.16, g)); m = lerp(m, 1.0, Aa(0.36, g)); m = lerp(m, i.s1.rgb, Aa(0.50, g) * (1.0 - Aa(0.57, g))); float3 q = base * m; q = lerp(q, i.hi.rgb, Aa(0.80, g)); c = lerp(q * lerp(1.0, i.s1.rgb * 1.15, 0.55), q, max(sh, 0.0)); }
    // つやのある黒・革：決まった形の、平らな光
    if (k > 3.5 && k < 4.5) { float s = Aa(0.955, nh) + Aa(0.62, ry) * (1.0 - Aa(0.74, ry)) * 0.55; c = lerp(c, i.hi.rgb, min(s, 1.0) * lerp(0.25, 1.0, lit)); }
    if (k > 6.5 && k < 7.5) c = lerp(c, i.hi.rgb, (1.0 - Aa(0.5, vc.r)) * lit);
    // 刃：ななめに走る、2 本の光の帯
    if (k > 7.5) { float q = frac(i.uv.x * 2.2 + i.uv.y * 0.30 + dot(Vw, float3(-0.55, 0.75, 0.35)) * 0.9 + dot(N, _L) * 0.22), b = Aa(0.02, q) * (1.0 - Aa(0.22, q)) + Aa(0.28, q) * (1.0 - Aa(0.33, q)); c = lerp(c, i.hi.rgb, b * 0.85 * lerp(0.35, 1.0, lit)); }
    // 髪のつや：毛の流れに直角な帯を、房ごとに ぎざぎざに切った、平らな明るい色
    if (hair && i.uv.x < 0.8)
    {
        float id = i.gid.x * 255.0 + i.gid.y * 65280.0, r1 = Hash(id + 0.5), r2 = Hash(id + 7.3), r3 = Hash(id + 3.1), u = frac(i.uv.x * 5.0) - 0.5; float3 n0 = normalize(i.pos - (_Hc + _Up * 0.022 - _Fwd * 0.029));
        float e = dot(n0, _Up) - RING.x - (r2 - 0.5) * 0.045, q = u * RING.w + r1 * 3.0, t1 = Tri(q), t2 = Tri(q * 1.63 + r2), t3 = Tri(q * 2.9 + r3), um = abs(u - (r1 - 0.5) * 0.36) * (2.1 + r3), bd = 1.0 - smoothstep(0.55, 1.0, um);
        float up = bd * (RING.z + RING.y * (0.75 * pow(abs(t1), 2.4) + 0.40 * t3 * t3)), dn = bd * (RING.z + RING.y * (0.90 * pow(abs(1.0 - t1), 2.4) + 0.45 * pow(abs(t2), 2.6))), w = fwidth(e) * 0.8 + 0.010;
        float h = smoothstep(-dn - w * 0.4, -dn + w, e) * (1.0 - smoothstep(up - w, up + w * 0.4, e)) * step(0.01, bd); c = lerp(c, i.hi.rgb, h * (0.55 + 0.45 * r2) * step(0.16, r3) * smoothstep(-0.45, -0.05, dot(n0, _Fwd)) * Aa(0.30, dot(n0, Vw)) * Aa(0.80, min(ao, vc.b)) * lit);
    }
    // くぼみのいちばん奥は、線の色
    if (!face) c = lerp(i.ink, c, Aa(0.16, a0));
    c *= _Amb.rgb; c = SeaHero(c, i.pos, G, lit, face && _Face < 1.5); return float4(lerp(c, _Hot.rgb, _Hot.a), 1.0);
}

// ---------- 輪かくの線（裏返しの面をふくらませた物） ----------
struct VL { float4 cs : SV_POSITION; nointerpolation float3 c : TEXCOORD0; float f : TEXCOORD1; float3 pos : TEXCOORD2; };
VL LineV(A i) { VL o; float3x4 m = Model(i); float3 n = normalize(mul((float3x3)m, i.nor.xyz)), b = mul(m, float4(i.pos, 1.0)), q = _WorldSpaceCameraPos - _HMoto.xyz - b; float d = length(q), a = i.col.a * 2.0, w = clamp(_Ln.x * d, _Ln.y, _Ln.z) * a; o.f = dot(n, q / max(d, 0.001)); o.pos = b + _HMoto.xyz; o.cs = Ue(b + n * (w - 0.0011 * a)); o.c = i.col.rgb; return o; }
// 裏返しの面なので、見る人のほうを向くはずがない。布が強くひねれて裏返った所だけ、表へ出て黒い点になるので、そこは描かない
float4 LineF(VL i) : SV_Target { Door(i.cs, _Gone); if (i.f > 0.5) discard; return float4(lerp(SeaFog(i.c * _Amb.rgb, i.pos), _Hot.rgb, _Hot.a * 0.6), 1.0); }

// ---------- 影の絵 ----------
float4 DepthV(A i) : SV_POSITION { float4 p = mul(_VP, float4(mul(Model(i), float4(i.pos, 1.0)) + _HMoto.xyz, 1.0)); return i.uv.y > 1.5 ? float4(2.0, 2.0, 2.0, 1.0) : p; }      // 模様の縦の位置が 1.5 より先 = 影を落とさない印
float4 DepthF() : SV_Target { return 1.0; }

// ---------- 線画と ふちの光のための絵：R = 部品の番号（蒼は負の数。髪は 0.5 を足す。景色は 0）、G = 奥ゆき（m）、B = 線の濃さ、A = ふちの光の強さ ----------
float _ShoreY;      // 水の上の場面での、水の面の高さ（Shore.cs が入れる）
struct VI { float4 cs : SV_POSITION; nointerpolation float4 g : TEXCOORD0; float3 uvd : TEXCOORD1; float3 n : TEXCOORD2; float3 v : TEXCOORD3; };
VI IdV(A i) { VI o; float3x4 m = Model(i); float3 lp = mul(m, float4(i.pos, 1.0)), p = lp + _HMoto.xyz; o.g = i.gid; o.uvd = float3(i.uv, dot(_Dr, float4(p, 1.0))); o.n = mul((float3x3)m, i.nor.xyz); o.v = _WorldSpaceCameraPos - p; o.cs = Ue(Lift(lp, i.gid.w)); return o; }
float4 IdF(VI i) : SV_Target { Door(i.cs, _Gone); bool h = _Kind > 1.5 && _Kind < 2.5; if (h && Wisp(i.uvd.xy, abs(dot(normalize(i.n), normalize(i.v))))) discard; float id = floor(i.g.x * 255.0 + 0.5) + floor(i.g.y * 255.0 + 0.5) * 256.0; float dry = _SeaOn.x < 0.5 && _WorldSpaceCameraPos.y - i.v.y < _ShoreY ? 0.0 : 1.0;      /* 水の上の場面で、水の下に入っている所：ふちの光を消し、線をうすく */
    return float4((id + (h ? 1.5 : 1.0)) * _Ib, i.uvd.z, i.g.z * _Kk.x * (0.45 + 0.55 * dry), (h ? 1.0 : i.g.w) * _Kk.y * dry); }
#endif

// 月詠ルイの塗り方。ルイの 3D モデルの見るページと同じ計算を、そのまま Unity の書き方に移した物。
//   数字は変えない（変えると、ほかのステージのふたりと色がずれる）。色は、画面の値のまま計算する（プロジェクトの色の設定は Gamma）。
#ifndef SAITEN_HERO_CORE
#define SAITEN_HERO_CORE

#include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Core.hlsl"
#define SAITEN_NO_TONE      // ルイの色は、原画のまま。場の色あいを、かけない
#include "Yoru.hlsl"

struct A
{
    float3 pos : POSITION; float4 nor : NORMAL; float4 col : COLOR; float2 uv : TEXCOORD0;
    float4 gid : TEXCOORD1; float4 jo : TEXCOORD2; float4 we : TEXCOORD3; float4 ma : TEXCOORD4; float4 ta : TEXCOORD5; float4 tb : TEXCOORD6;
};

TEXTURE2D_FLOAT(_Joint);   // 骨の行列（1 本 = 横に 3 画素 = 3 行）
TEXTURE2D_FLOAT(_MatT);    // 色の決まり（1 種 = 横に 5 画素）
TEXTURE2D(_Tex); SAMPLER(sampler_Tex);
TEXTURE2D_SHADOW(_ShT); TEXTURE2D_SHADOW(_HmT); SAMPLER_CMP(sampler_LinearClampCompare);

float4x4 _Node, _VP, _LVP, _HVP;
float _Skin, _Kind, _Face, _NoSh, _FaceW, _Ib, _Gone, _Rh, _Mir;
float4 _Mv;   // ななめの顔 x 右, y 左, z まゆの片寄り, w 目のかたむき
float4 _Sp, _Amb, _Hot, _Ln, _Kk, _Dr;
float3 _L, _Lh, _Hc, _Up, _Fwd, _Rt;

float3 Pos(A i) { return i.pos + i.ta.xyz * _Mv.x + i.tb.xyz * _Mv.y; }
float3x4 Jm(float j) { int x = (int)(j * 255.0 + 0.5) * 3; return float3x4(LOAD_TEXTURE2D(_Joint, int2(x, 0)), LOAD_TEXTURE2D(_Joint, int2(x + 1, 0)), LOAD_TEXTURE2D(_Joint, int2(x + 2, 0))); }
float3x4 Model(A i) { if (_Skin < 0.5) return (float3x4)_Node; return Jm(i.jo.x) * i.we.x + Jm(i.jo.y) * i.we.y + Jm(i.jo.z) * i.we.z + Jm(i.jo.w) * i.we.w; }
// 髪は、見る人のほうへ少しだけ出す（房の重なりが、となりの房にもぐらないように）。重ね着の上の布も、下の布にもぐらないように出す（c = 0〜1 で 0〜50 mm）
float3 Lift(float3 p, float w, float c) { float3 q = _WorldSpaceCameraPos - p; return p + q * ((w * (_Kind > 1.5 && _Kind < 2.5 ? 0.01275 : _Face > 2.5 ? 0.045 : 0.0) + c * 0.05) / max(length(q), 0.01)); }
// 奥ゆきだけを、出した先の物にする（絵の場所は、ずらさない）
float4 LiftCS(float3 p, float w, float c) { float4 a = TransformWorldToHClip(p), b = TransformWorldToHClip(Lift(p, w, c)); a.z = b.z / max(b.w, 1e-5) * a.w; return a; }
// 細い毛（模様のいちばん右の列）は、輪かくの近くだけ。面のほうへ来るほど細くなって消える
bool Wisp(float2 uv, float nv) { return uv.x > 0.8 && abs(uv.x * 5.0 - 4.5) * 2.4 > 1.0 - smoothstep(0.26, 0.66, nv); }

// ---------- 体 ----------
struct VB
{
    float4 cs : SV_POSITION; float3 pos : TEXCOORD0; float3 nor : TEXCOORD1; float3 uv : TEXCOORD2; float4 col : TEXCOORD3;
    nointerpolation float4 gid : TEXCOORD4; nointerpolation float4 s1 : TEXCOORD5; nointerpolation float4 s2 : TEXCOORD6; nointerpolation float4 hi : TEXCOORD7; nointerpolation float3 ink : TEXCOORD8; nointerpolation float3 tint : TEXCOORD9;
};

VB BodyV(A i)
{
    VB o; float3x4 m = Model(i); o.pos = mul(m, float4(Pos(i), 1.0)); o.nor = mul((float3x3)m, i.nor.xyz); o.uv = float3(i.uv, i.ma.z); o.col = i.col; o.gid = i.gid;
    // 髪ごしのまゆ：横を向くほど、外がわを手前へ出す
    float wg = 1.0; if (_Face > 2.5) { float x = -i.pos.x; wg = 1.0 + 0.95 * (_Mv.x * smoothstep(0.049, 0.058, x) + _Mv.y * smoothstep(0.049, 0.058, -x)) * (1.0 - 0.969 * abs(_Mv.z) * smoothstep(0.024, 0.040, x * sign(_Mv.z))); }
    o.cs = LiftCS(o.pos, i.gid.w * wg, 0.0);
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

// 顔の絵のずれ（見る高さ）と、目のかたむき（頭をかしげた時、目を画面でまっすぐに近づける）
float2 FaceUV(float2 tu) { if ((_Face > 0.5 && _Face < 1.5) || _Face > 2.5) { float fx = tu.x - 0.5; tu.y -= _FaceW * (sqrt(fx * fx + 0.00265) - 0.0515); float eY = (1.0 - tu.y) * 210.0 - 5.0; tu.x -= _Mv.w * (eY - 97.5) / 210.0 * smoothstep(9.0, 17.0, abs(fx) * 210.0) * (1.0 - smoothstep(118.0, 127.0, eY)) * smoothstep(55.0, 70.0, eY); } return tu; }

float4 BodyF(VB i, bool front : SV_IsFrontFace) : SV_Target
{
    Door(i.cs, _Gone);
    // 顔の絵は、見下ろすと まゆと目じりが上がって（うつむくと怒って見える）、見上げると下がって見える。頭の丸みのぶんだけ絵をずらして、描いたとおりの表情に見せる
    float2 tu = FaceUV(i.uv.xy);
    float4 tx = SAMPLE_TEXTURE2D(_Tex, sampler_Tex, float2(tu.x, 1.0 - tu.y)); clip(tx.a - 0.4);
    float k = _Kind; float3 vc = saturate(i.col.rgb); float ao = vc.g, a0 = ao; bool skn = k > 0.5 && k < 1.5; if (skn) ao = max(ao, 0.70); float3 base = tx.rgb * i.tint;
    float3 N = normalize(i.nor), Vw = normalize(_WorldSpaceCameraPos - i.pos); if (!front) N = -N; float3 G = N; bool hair = k > 1.5 && k < 2.5, face = _Face > 0.5;
    if (hair && Wisp(i.uv.zy, dot(G, Vw))) discard;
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
    if (face && _Face < 1.5) { float iris = smoothstep(0.10, 0.22, tx.b - tx.g) + smoothstep(0.985, 0.998, tx.g) * 0.9 + smoothstep(0.30, 0.38, tx.r - tx.g) + smoothstep(0.08, 0.18, tx.g - tx.b); lit = max(lit, min(iris, 1.0)); }
    float3 c = lerp(base * i.s1.rgb, base, lit); c = lerp(base * i.s2.rgb, c, max(l2, lit));
    if (k < 0.5) c = lerp(c, min(base * i.hi.rgb, 1.0), (1.0 - Aa(0.5, vc.r)) * lit);
    float nv = max(dot(N, Vw), 0.0); float3 H = normalize(L + Vw), R = reflect(-Vw, N); float nh = max(dot(N, H), 0.0), ry = R.y * 0.5 + 0.5;
    // 自分で光る物（帯の飾りの灯）
    if (k > 4.5 && k < 5.5) return float4(lerp(HitoFog(tx.rgb * i.tint * vc * 1.7, i.pos), _Hot.rgb, _Hot.a), 1.0);
    // 金・銀：映りこみを 4 段の平らな色に
    if ((k > 2.5 && k < 3.5) || (k > 5.5 && k < 6.5)) { float g = ry + 0.24 * dot(R, _L) + 0.06 * dot(R, _Rt) + (ao - 1.0) * 0.45; float3 m = lerp(i.s2.rgb, i.s1.rgb, Aa(0.16, g)); m = lerp(m, 1.0, Aa(0.36, g)); m = lerp(m, i.s1.rgb, Aa(0.50, g) * (1.0 - Aa(0.57, g))); float3 q = base * m; q = lerp(q, i.hi.rgb, Aa(0.80, g)); c = lerp(q * lerp(1.0, i.s1.rgb * 1.15, 0.55), q, max(sh, 0.0)); }
    // つやのある黒・革：決まった形の、平らな光
    if (k > 3.5 && k < 4.5) { float s = Aa(0.955, nh) + Aa(0.62, ry) * (1.0 - Aa(0.74, ry)) * 0.55; c = lerp(c, i.hi.rgb, min(s, 1.0) * lerp(0.25, 1.0, lit)); }
    if (k > 6.5 && k < 7.5) c = lerp(c, i.hi.rgb, (1.0 - Aa(0.5, vc.r)) * lit);
    // 刃：ななめに走る、2 本の光の帯
    if (k > 7.5) { float q = frac(i.uv.x * 2.2 + i.uv.y * 0.30 + dot(Vw, float3(-0.55, 0.75, 0.35)) * 0.9 + dot(N, _L) * 0.22), b = Aa(0.02, q) * (1.0 - Aa(0.22, q)) + Aa(0.28, q) * (1.0 - Aa(0.33, q)); c = lerp(c, i.hi.rgb, b * 0.85 * lerp(0.35, 1.0, lit)); }
    // くぼみのいちばん奥は、線の色
    if (!face) c = lerp(i.ink, c, Aa(0.16, a0));
    c *= _Amb.rgb;
    // 立岩卿の紺の服は、夜の海と黒い鋼にとけやすい。空と水の青い光を、服の丸みにそって、平らな 2 段で足す
    if (k < 0.5) { float f = 1.0 - nv; c += (_SoraA.rgb * 0.55 + float3(0.030, 0.050, 0.105)) * (0.55 + 0.45 * saturate(N.y * 0.5 + 0.5)) * (0.42 * Aa(0.30, f) + 0.58 * Aa(0.58, f)) * lerp(0.55, 1.0, sh); }
    c = HitoFog(c, i.pos); return float4(lerp(c, _Hot.rgb, _Hot.a), 1.0);
}

// ---------- 髪ごしに見える、まゆと目（重ねぬり） ----------
float4 OverF(VB i) : SV_Target
{
    Door(i.cs, _Gone); float2 tu = FaceUV(i.uv.xy); float4 tx = SAMPLE_TEXTURE2D(_Tex, sampler_Tex, float2(tu.x, 1.0 - tu.y)); float v = dot(normalize(_WorldSpaceCameraPos - _Hc), _Fwd), sx = abs(tu.x - 0.5);
    float a = tx.a * i.hi.r * (1.0 - smoothstep(0.04, 0.10, tx.b - tx.r)) * (1.0 - smoothstep(0.405, 0.425, sx)) * smoothstep(0.62, 0.77, v); a *= 1.0 - smoothstep(0.315, 0.335, sx) * (1.0 - smoothstep(0.80, 0.86, v));
    return float4(lerp(HitoFog(tx.rgb * _Amb.rgb, i.pos), _Hot.rgb, _Hot.a) * a, a);
}

// ---------- 水にうつる姿：上下をさかさにした、かんたんな塗り ----------
VB MirrorV(A i) { VB o = BodyV(i); float3 q = o.pos; q.y = 2.0 * _KasumiS.w - q.y; o.cs = TransformWorldToHClip(q); return o; }
float4 MirrorF(VB i) : SV_Target
{
    if (_Face > 2.5) discard; clip(i.pos.y - _KasumiS.w + 0.02); Door(i.cs, _Gone); float4 tx = SAMPLE_TEXTURE2D(_Tex, sampler_Tex, float2(i.uv.x, 1.0 - i.uv.y)); bool hair = _Kind > 1.5 && _Kind < 2.5; float ao = i.col.g, l = dot(normalize(i.nor), _L) * 0.5 + 0.5, lit = hair ? step(0.5, ao) : step(i.s1.w + (1.0 - ao) * i.hi.w, l);
    float3 c = tx.rgb * i.tint * lerp(i.s1.rgb, 1.0, lit) * _Amb.rgb; return float4(lerp(c, _Hot.rgb, _Hot.a), 1.0);
}

// ---------- 輪かくの線（裏返しの面をふくらませた物） ----------
struct VL { float4 cs : SV_POSITION; nointerpolation float3 c : TEXCOORD0; float f : TEXCOORD1; float3 pos : TEXCOORD2; };
VL LineV(A i) { VL o; float3x4 m = Model(i); float3 n = normalize(mul((float3x3)m, i.nor.xyz)), b = mul(m, float4(Pos(i), 1.0)), q = _WorldSpaceCameraPos - b; float d = length(q), a = i.col.a * 2.0, w = clamp(_Ln.x * d, _Ln.y, _Ln.z) * a; o.f = dot(n, q / max(d, 0.001)); o.pos = b; float3 e = b + n * (w - 0.0011 * a); o.cs = TransformWorldToHClip(e); if (i.ma.z > 0.5) { float4 k = TransformWorldToHClip(e - q / max(d, 0.05) * 0.035); o.cs.z = k.z / max(k.w, 1e-5) * o.cs.w; }      // スカートの線は、奥ゆきだけ 3.5 cm 奥へ（ひだの中の線の面が、表に出ないように）
     o.c = i.col.rgb; return o; }
// 裏返しの面なので、見る人のほうを向くはずがない。布が強くひねれて裏返った所だけ、表へ出て黒い点になるので、そこは描かない
float4 LineF(VL i) : SV_Target { Door(i.cs, _Gone); if (i.f > 0.5) discard; return float4(lerp(HitoFog(i.c * _Amb.rgb, i.pos), _Hot.rgb, _Hot.a * 0.6), 1.0); }

// ---------- 影の絵 ----------
float4 DepthV(A i) : SV_POSITION { float4 p = mul(_VP, float4(mul(Model(i), float4(Pos(i), 1.0)), 1.0)); return i.uv.y > 1.5 ? float4(2.0, 2.0, 2.0, 1.0) : p; }      // 模様の縦の位置が 1.5 より先 = 影を落とさない印
float4 DepthF() : SV_Target { return 1.0; }

// ---------- 線画と ふちの光のための絵：R = 部品の番号（蒼は負の数。髪は 0.5 を足す。景色は 0）、G = 奥ゆき（m）、B = 線の濃さ、A = ふちの光の強さ ----------
struct VI { float4 cs : SV_POSITION; nointerpolation float4 g : TEXCOORD0; float4 uvd : TEXCOORD1; float3 n : TEXCOORD2; float3 v : TEXCOORD3; };
VI IdV(A i) { VI o; float3x4 m = Model(i); float3 p = mul(m, float4(Pos(i), 1.0)); o.g = i.gid; o.uvd = float4(i.ma.z, i.uv.y, dot(_Dr, float4(p, 1.0)), i.col.a); o.n = mul((float3x3)m, i.nor.xyz); o.v = _WorldSpaceCameraPos - p; o.cs = LiftCS(p, i.gid.w, 0.0); return o; }
float4 IdF(VI i) : SV_Target { Door(i.cs, _Gone); bool h = _Kind > 1.5 && _Kind < 2.5; if (h && Wisp(i.uvd.xy, abs(dot(normalize(i.n), normalize(i.v))))) discard; float id = floor(i.g.x * 255.0 + 0.5) + floor(i.g.y * 255.0 + 0.5) * 256.0; 
    return float4((id + (h ? 1.5 : 1.0)) * _Ib, i.uvd.z, i.g.z * _Kk.x, h ? (abs(i.uvd.w - 0.501) < 0.004 ? _Rh : i.uvd.w) : i.g.w); }
#endif

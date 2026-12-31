// 夜の海辺の光：月の光と影、空のにごり、動く灯。決まりの数字は Yoru.cs が毎コマ入れる
#ifndef SAITEN_YORU
#define SAITEN_YORU
#include "Sora.hlsl"
float4 _TsukiL;      // 月の光の来る向き xyz, w 強さ
float4 _TsukiC;      // 月の光の色
float4 _SoraA;       // 上からの空の明るさ rgb
float4 _SoraB;       // 下からの照り返し rgb
float4 _Kasumi;      // 遠くの色 rgb, a 1 m ごとのにごり
float4 _KasumiS;     // x 始まる距離, y 低い霧の上の高さ, z 低い霧の濃さ, w 水面の高さ
float4 _HiP[4];      // 動く灯 xyz 場所, w とどく広さ（m）
float4 _HiC[4];      // rgb 色 × 強さ
float4 _KageP;       // x 影の絵の 1 画素, y 影の濃さ, z ずらし, w 入り切り
float4x4 _KageM; TEXTURE2D_SHADOW(_KageT); SAMPLER_CMP(sampler_KageT);
// 騎兵の落とす、大きな影
float Kage(float3 p, float3 n)
{
    if (_KageP.w < 0.5) return 1.0; float4 q = mul(_KageM, float4(p + n * _KageP.z, 1.0)); float3 c = q.xyz; float inb = step(0.0, c.x) * step(c.x, 1.0) * step(0.0, c.y) * step(c.y, 1.0) * step(0.0, c.z) * step(c.z, 1.0); if (inb < 0.5) return 1.0;
    float s = 0.0; float2 o = float2(_KageP.x, 0.0); s += SAMPLE_TEXTURE2D_SHADOW(_KageT, sampler_KageT, c); s += SAMPLE_TEXTURE2D_SHADOW(_KageT, sampler_KageT, float3(c.xy + o.xy, c.z)); s += SAMPLE_TEXTURE2D_SHADOW(_KageT, sampler_KageT, float3(c.xy - o.xy, c.z)); s += SAMPLE_TEXTURE2D_SHADOW(_KageT, sampler_KageT, float3(c.xy + o.yx, c.z)); s += SAMPLE_TEXTURE2D_SHADOW(_KageT, sampler_KageT, float3(c.xy - o.yx, c.z)); return lerp(1.0, s * 0.2, _KageP.y);
}
// 立岩卿の影（HeroFeature の、体の影の絵）。鋼の上にも、砂の上にも落とす
float4 _HeroAt[2]; float4x4 _HeroShM[2]; TEXTURE2D_SHADOW(_HeroSh0); SAMPLER_CMP(sampler_HeroSh0);
float HitoKage(float3 p, float3 n)
{
    if (_HeroAt[0].w < 0.5) return 1.0; float3 v = p - _HeroAt[0].xyz; if (dot(v, v) > 9.0) return 1.0; float3 c = mul(_HeroShM[0], float4(p + n * 0.02, 1.0)).xyz; float inb = step(0.0, c.x) * step(c.x, 1.0) * step(0.0, c.y) * step(c.y, 1.0) * step(0.0, c.z) * step(c.z, 1.0); if (inb < 0.5) return 1.0;
    float o = 1.0 / 1024.0, s = SAMPLE_TEXTURE2D_SHADOW(_HeroSh0, sampler_HeroSh0, float3(c.xy + float2(o, o), c.z)) + SAMPLE_TEXTURE2D_SHADOW(_HeroSh0, sampler_HeroSh0, float3(c.xy + float2(-o, o), c.z)) + SAMPLE_TEXTURE2D_SHADOW(_HeroSh0, sampler_HeroSh0, float3(c.xy + float2(o, -o), c.z)) + SAMPLE_TEXTURE2D_SHADOW(_HeroSh0, sampler_HeroSh0, float3(c.xy - float2(o, o), c.z)); float b = saturate(1.6 - length(v) * 0.5); return lerp(1.0, s * 0.25, 0.85 * b);
}
float3 Tomoshibi(float3 p, float3 n)
{
    float3 c = 0.0; [unroll] for (int k = 0; k < 4; k++) { float3 v = _HiP[k].xyz - p; float d = length(v), a = saturate(1.0 - d / max(_HiP[k].w, 0.01)); c += _HiC[k].rgb * (a * a * (0.35 + 0.65 * saturate(dot(v, n) / max(d, 0.01)))); } return c;
}
// 遠くは空にとける。高い所も、少しずつ青くなる（大きさが分かるように）
float3 Toome(float3 c, float3 p)
{
    float3 v = p - _WorldSpaceCameraPos; float d = length(v); float k = 1.0 - exp(-max(d - _KasumiS.x, 0.0) * _Kasumi.a); float t = 14.0, a = exp(-max(_WorldSpaceCameraPos.y - _KasumiS.y, 0.0) / t), b = exp(-max(p.y - _KasumiS.y, 0.0) / t), h = abs(_WorldSpaceCameraPos.y - p.y) / t, m = h < 0.01 ? b : abs(b - a) / h; float g = 1.0 - exp(-m * d * _KasumiS.z);
    float3 u = v / max(d, 1e-3); float nr = exp(-(1.0 - dot(u, _AoiD.xyz)) * 5.5); float3 fc = _Kasumi.rgb + float3(0.02, 0.10, 0.20) * nr * (1.0 - _SoraFx.y); return lerp(c, fc, saturate(k + g * 0.55 * (1.0 - k)));
}
// 人の塗りは明るいまま、遠い時だけ、少しにごらせる。騎兵の影に入ると、すこし暗く青く
float3 HitoFog(float3 c, float3 p) { float s = Kage(p, float3(0, 1, 0)); c = lerp(c * float3(0.80, 0.80, 0.94), c, s); return lerp(c, Toome(c, p), 0.75); }
// 目のすぐ前まで来た物を、細かいあみ目にすかして消す（k = 0 見える, 1 見えない）
static const float DOOR[16] = { 0.03, 0.53, 0.16, 0.66, 0.78, 0.28, 0.91, 0.41, 0.22, 0.72, 0.09, 0.59, 0.97, 0.47, 0.84, 0.34 };
void Door(float4 cs, float k) { if (k > 0.004) { int2 q = int2(cs.xy) & 3; clip(DOOR[q.y * 4 + q.x] - k); } }
#endif

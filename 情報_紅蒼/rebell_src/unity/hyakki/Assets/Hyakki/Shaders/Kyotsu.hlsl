#ifndef KYOTSU
#define KYOTSU
#include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Core.hlsl"
// 場ぜんたいの値（C# の Keshiki が入れる）。_Tsuki 月の向き、_Yoru.x 夜明け 0..1、y もやの濃さ、z 腹の中 0/1、w 時
float4 _Tsuki, _Yoru, _Hikari; float _Sizu; // _Sizu 呪弓一閃の間 0..1：空と海をしずめ、点滅をおさえる
float H1(float3 p) { p = frac(p * 0.3183099 + 0.1); p *= 17.0; return frac(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float H2(float2 p) { float3 q = frac(float3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return frac((q.x + q.y) * q.z); }
float N2(float2 p) { float2 i = floor(p), f = frac(p); f = f * f * (3.0 - 2.0 * f); return lerp(lerp(H2(i), H2(i + float2(1, 0)), f.x), lerp(H2(i + float2(0, 1)), H2(i + 1.0), f.x), f.y); }
float N3(float3 p) { float3 i = floor(p), f = frac(p); f = f * f * (3.0 - 2.0 * f); return lerp(lerp(lerp(H1(i), H1(i + float3(1, 0, 0)), f.x), lerp(H1(i + float3(0, 1, 0)), H1(i + float3(1, 1, 0)), f.x), f.y), lerp(lerp(H1(i + float3(0, 0, 1)), H1(i + float3(1, 0, 1)), f.x), lerp(H1(i + float3(0, 1, 1)), H1(i + 1.0), f.x), f.y), f.z); }
float F2(float2 p) { float s = 0.0, a = 0.5; for (int i = 0; i < 4; i++) { s += a * N2(p); p = p * 2.03 + 17.7; a *= 0.5; } return s / 0.9375; }
// 空のもとの色（月・雲なし）。h = 見上げの高さ -1..1、t = 月へのそろい
float3 SoraMoto(float h, float t)
{
    float y = saturate(h); float3 yo = lerp(float3(0.34, 0.20, 0.55), float3(0.055, 0.035, 0.17), pow(y, 0.55)); yo = lerp(yo, float3(0.62, 0.34, 0.80), exp(-y * 9.0) * 0.55); yo += float3(0.34, 0.18, 0.50) * pow(saturate(t), 9.0) * 0.55;
    float3 as = lerp(float3(1.0, 0.66, 0.52), float3(0.34, 0.40, 0.72), pow(y, 0.5)); as = lerp(as, float3(1.0, 0.80, 0.56), exp(-y * 8.0) * 0.6); return lerp(yo, as, _Yoru.x);
}
float3 Moya(float3 c, float3 wp)
{
    float3 v = wp - _WorldSpaceCameraPos; float d = length(v); v /= max(d, 1e-3); float f = 1.0 - exp(-pow(d * _Yoru.y, 1.35)); float3 m = SoraMoto(0.03, dot(v, _Tsuki.xyz)) * lerp(float3(0.62, 0.66, 0.86), 1.0, _Yoru.x); m = lerp(m, float3(0.30, 0.03, 0.14), _Yoru.z); return lerp(c, m, saturate(f) * 0.92);
}
#endif

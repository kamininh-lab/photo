// 光の決まり（どの塗りも、ここを通る）
#ifndef KAERI_HIKARI
#define KAERI_HIKARI
#include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Core.hlsl"
#include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Lighting.hlsl"
TEXTURE2D(_Iwa); SAMPLER(sampler_Iwa); TEXTURE2D(_Noi); SAMPLER(sampler_Noi);
float4 _SunC, _SunD, _SoraU, _SoraD, _Kasumi, _KasumiS, _Hora, _HoraC;      // _Kasumi = 色と濃さ, _KasumiS = 始まり・地面の高さ・高さの減り・時刻, _Hora = 通路の灯（赤・あたたかい・脈・火）
float4 _Tomo[4], _TomoC[4];      // 近くの光（位置と届く長さ・色）
float Kage(float3 p) {
#if defined(_MAIN_LIGHT_SHADOWS) || defined(_MAIN_LIGHT_SHADOWS_CASCADE)
    return MainLightRealtimeShadow(TransformWorldToShadowCoord(p));
#else
    return 1.0;
#endif
}
float3 Ggx(float3 n, float3 v, float3 l, float3 f0, float a)
{
    float3 h = normalize(l + v); float nl = saturate(dot(n, l)), nh = saturate(dot(n, h)), vh = saturate(dot(v, h)), a2 = a * a, d = nh * nh * (a2 - 1.0) + 1.0; return min((f0 + (1.0 - f0) * pow(1.0 - vh, 5.0)) * (a2 / max(d * d, 1e-5) * nl / max(4.0 * vh * vh * (a + 0.5), 0.05)), 2.6) * saturate(1.6 - 1.6 * a);
}
float3 Sora(float3 d) { float t = d.y * 0.5 + 0.5; return lerp(_SoraD.rgb, _SoraU.rgb, t * t * (3.0 - 2.0 * t)); }
float3 Terasu(float3 p, float3 n, float3 v, float3 base, float metal, float rough, float ao, float sh)
{
    float a = max(rough * rough, 0.02); float3 f0 = lerp(0.04, base, metal), df = base * (1.0 - metal), L = _SunD.xyz; float nv = saturate(dot(n, v)); float3 c = (df * saturate(dot(n, L)) + Ggx(n, v, L, f0, a)) * _SunC.rgb * sh;
    float3 fr = f0 + (max(1.0 - rough, f0) - f0) * pow(1.0 - nv, 5.0), r = reflect(-v, n); c += (df * Sora(n) + fr * Sora(r) * (1.0 - 0.45 * rough)) * ao;
    [unroll] for (int i = 0; i < 4; i++) { float3 q = _Tomo[i].xyz - p; float d2 = dot(q, q), R = _Tomo[i].w; if (R > 0.0) { float k = saturate(1.0 - d2 / (R * R)); q *= rsqrt(max(d2, 1e-3)); c += (df * saturate(dot(n, q) * 0.8 + 0.2) + Ggx(n, v, q, f0, max(a, 0.12)) * 0.5) * _TomoC[i].rgb * (k * k / (1.0 + d2 * 0.004)); } }
    return c;
}
float3 Kasumu(float3 c, float3 p)
{
    float3 q = p - _WorldSpaceCameraPos; float d = length(q), k = 1.0 - exp(-max(d - _KasumiS.x, 0.0) * _Kasumi.a); if (_KasumiS.z > 0.0) k = saturate(k + (1.0 - exp(-d * 0.004)) * exp(-max(p.y - _KasumiS.y, 0.0) * _KasumiS.z) * 0.55);
    float g = pow(saturate(dot(q / max(d, 1e-3), _SunD.xyz)), 6.0); return lerp(c, _Kasumi.rgb + _SunC.rgb * g * 0.10, k);
}
#endif

// 空。星・星雲・太陽・紅い月・地球・夜明け。月と地球は、向きと遠さ（半径を 1 とする）から、その場で球として解く
Shader "Kaeri/Sora"
{
    Properties { [NoScaleOffset] _Neb ("Nebula", 2D) = "black" {} [NoScaleOffset] _MoC ("Moon", 2D) = "black" {} [NoScaleOffset] _MoN ("MoonN", 2D) = "bump" {} [NoScaleOffset] _EaC ("Earth", 2D) = "black" {} [NoScaleOffset] _EaA ("EarthAux", 2D) = "black" {} }
    SubShader
    {
        Tags { "Queue" = "Background" "RenderType" = "Background" "PreviewType" = "Skybox" } Cull Off ZWrite Off
        Pass
        {
            HLSLPROGRAM
            #pragma target 3.5
            #pragma vertex Vert
            #pragma fragment Frag
            #include "Hikari.hlsl"
            TEXTURE2D(_Neb); SAMPLER(sampler_Neb); TEXTURE2D(_MoC); SAMPLER(sampler_MoC); TEXTURE2D(_MoN); SAMPLER(sampler_MoN); TEXTURE2D(_EaC); SAMPLER(sampler_EaC); TEXTURE2D(_EaA); SAMPLER(sampler_EaA);
            float4 _Tsuki, _Chikyu, _SoraK, _Yami; float4x4 _TsukiM, _ChikyuM;      // xyz = 中心（半径 1）, w = 明るさ。_SoraK = 星・星雲・太陽・夜明け
            struct V { float4 cs : SV_POSITION; float3 d : TEXCOORD0; };
            V Vert(float3 p : POSITION) { V o; o.cs = TransformObjectToHClip(p); o.d = p; return o; }
            float3 H3(float3 p) { p = frac(p * float3(0.1031, 0.1030, 0.0973)); p += dot(p, p.yxz + 33.33); return frac((p.xxy + p.yxx) * p.zyx); }
            float2 Uv(float3 n) { return float2(atan2(n.x, n.z) / 6.2831853 + 0.5, asin(clamp(n.y, -1.0, 1.0)) / 3.14159265 + 0.5); }
            float Ku1(float2 u, float2 gx, float2 gy, float k, float2 m) { float2 s = float2(k * 2.0, k); return dot(SAMPLE_TEXTURE2D_GRAD(_Noi, sampler_Noi, u * s, gx * s, gy * s).rg, m); }
            float Ku(float2 u, float2 gx, float2 gy) { return Ku1(u, gx, gy, 5.3, float2(1, 0)) * 0.34 + Ku1(u.yx * float2(0.5, 2.0), gx.yx * float2(0.5, 2.0), gy.yx * float2(0.5, 2.0), 17.0, float2(0, 1)) * 0.32 + Ku1(u, gx, gy, 47.0, float2(1, 0)) * 0.20 + Ku1(u, gx, gy, 163.0, float2(0, 1)) * 0.14; }      // 近くで見る雲
            float3 Hoshi(float3 d)
            {
                float3 c = 0.0; [unroll] for (int k = 0; k < 2; k++) { float s = k ? 150.0 : 62.0; float3 q = d * s, i = floor(q), r = H3(i + k * 71.0); float3 p = i + 0.2 + 0.6 * r; float l = length(normalize(p) * s - q), b = pow(H3(i + 17.0).x, k ? 9.0 : 22.0); c += lerp(float3(1.0, 0.72, 0.55), float3(0.62, 0.78, 1.0), r.y) * b * smoothstep(k ? 0.16 : 0.11, 0.0, l) * (k ? 2.2 : 9.0); } return c;
            }
            float4 Frag(V i) : SV_Target
            {
                float3 d = normalize(i.d), L = _SunD.xyz, c = 0.0; float cov = 0.0, sd = dot(d, L);
                // 地球
                if (_Chikyu.w > 0.0)
                {
                    float3 C = _Chikyu.xyz; float b = dot(d, C), D2 = dot(C, C), q2 = D2 - b * b, h = 1.0 - q2, aa = max(fwidth(q2), 1e-6) * 1.5; float3 pe = normalize(d * b - C);
                    {
                        float q = b > 0.0 ? sqrt(max(q2, 0.0)) : sqrt(D2) - b * 0.22; h = b > 0.0 ? h : -1.0; if (h > 0.0)
                        {
                            float3 n = d * (b - sqrt(h)) - C, m = mul((float3x3)_ChikyuM, n); float2 u = Uv(m), gx = ddx(u), gy = ddy(u); gx.x = abs(gx.x) > 0.5 ? 0.001 : gx.x; gy.x = abs(gy.x) > 0.5 ? 0.001 : gy.x; float3 a = SAMPLE_TEXTURE2D_GRAD(_EaC, sampler_EaC, u, gx, gy).rgb, x = SAMPLE_TEXTURE2D_GRAD(_EaA, sampler_EaA, u, gx, gy).rgb, x2 = SAMPLE_TEXTURE2D_GRAD(_EaA, sampler_EaA, u + float2(0.0012, 0.0008), gx, gy).rgb;
                            float cn = SAMPLE_TEXTURE2D(_Noi, sampler_Noi, u * float2(36.0, 18.0)).r * 0.6 + SAMPLE_TEXTURE2D(_Noi, sampler_Noi, u * float2(110.0, 55.0)).g * 0.4; x.r = saturate(x.r * (0.35 + 1.3 * cn)); float chk = saturate((1.25 - sqrt(D2)) * 6.0), re = 0.0; if (chk > 0.0) { float2 o = mul((float3x3)_ChikyuM, L).xz * 0.0011; float f0 = Ku(u, gx, gy), f1 = Ku(u + o, gx, gy); re = (f0 - f1) * 7.0; x.r = lerp(x.r, smoothstep(0.49, 0.63, f0), chk); a = lerp(a, float3(0.018, 0.070, 0.155), chk * 0.92); x2.r = lerp(x2.r, smoothstep(0.45, 0.66, f1), chk); } float nl = dot(n, L), day = smoothstep(-0.10, 0.28, nl), fr = pow(1.0 - saturate(dot(n, -d)), 3.0); float3 H = normalize(L - d); float gl = pow(saturate(dot(n, H)), 90.0) * (1.0 - x.b) * (1.0 - x.r); a = a * 0.9 * (1.0 - x2.r * 0.45); a = lerp(a, 0.92, saturate(x.r * 1.15)); float3 su = lerp(float3(1.0, 0.45, 0.22), 1.0, smoothstep(0.0, 0.35, nl)); su = lerp(su, float3(1.25, 0.86, 0.66), chk * 0.8) * clamp(1.0 + re, 0.45, 1.6);
                            float3 g = a * day * su * 1.25 + gl * float3(1.0, 0.9, 0.7) * 1.6 * day; g += float3(1.0, 0.62, 0.28) * x.g * (1.0 - smoothstep(-0.12, 0.08, nl)) * (1.0 - x.r * 0.7) * 2.2; g = lerp(g, float3(0.20, 0.46, 1.0) * (day * 1.1 + 0.02), saturate(fr * 0.95 + 0.06)); g += float3(1.0, 0.35, 0.12) * exp(-pow(nl / 0.10, 2.0)) * fr * (0.9 - 0.65 * chk); float k = saturate(h / aa); c = lerp(c, g * _Chikyu.w, k); cov = max(cov, k);
                        }
                        float t = max(q - 1.0, 0.0), nl2 = dot(pe, L); c += (1.0 - cov) * (float3(0.22, 0.52, 1.25) * exp(-t * 55.0) * 1.3 + float3(0.9, 0.30, 0.10) * exp(-t * 95.0) * exp(-pow((nl2 + 0.02) / 0.22, 2.0)) * 1.8) * smoothstep(-0.25, 0.25, nl2) * _Chikyu.w; cov = max(cov, exp(-t * 90.0) * step(h, 0.0));
                    }
                }
                // 紅い月
                if (_Tsuki.w > 0.0)
                {
                    float3 C = _Tsuki.xyz; float b = dot(d, C), D2 = dot(C, C), q2 = D2 - b * b, h = 1.0 - q2, aa = max(fwidth(q2), 1e-6) * 1.5; if (b <= 0.0) { q2 = sqrt(max(D2, 0.0)) - b * 1.2; q2 *= q2; h = -1.0; aa = 1.0; } if (D2 > 1.0)
                    {
                        if (h > 0.0)
                        {
                            float3 n = d * (b - sqrt(h)) - C, m = mul((float3x3)_TsukiM, n); float2 u = Uv(m), gx = ddx(u), gy = ddy(u); gx.x = abs(gx.x) > 0.5 ? 0.001 : gx.x; gy.x = abs(gy.x) > 0.5 ? 0.001 : gy.x; float3 a = SAMPLE_TEXTURE2D_GRAD(_MoC, sampler_MoC, u, gx, gy).rgb; float3 t = SAMPLE_TEXTURE2D_GRAD(_MoN, sampler_MoN, u, gx, gy).rgb * 2.0 - 1.0, e = normalize(float3(m.z, 0.0, -m.x) + 1e-5), y = cross(m, e), mn = normalize(m * t.z + e * t.x * 1.5 + y * t.y * 1.5); float2 dn = SAMPLE_TEXTURE2D(_Iwa, sampler_Iwa, u * float2(44.0, 22.0)).rg - 0.5 + (SAMPLE_TEXTURE2D(_Iwa, sampler_Iwa, u * float2(13.0, 7.0)).rg - 0.5); mn = normalize(mn + (e * dn.x + y * dn.y) * 1.3); float3 wn = mul(mn, (float3x3)_TsukiM); float w = SAMPLE_TEXTURE2D(_Iwa, sampler_Iwa, u * float2(22.0, 11.0)).b;
                            float nl = saturate(dot(wn, L)), g = smoothstep(-0.02, 0.16, dot(n, L)); a = lerp(a, a * a * 1.3, 0.35) * (0.7 + 0.6 * w); float3 q = a * nl * g * _SunC.rgb * 0.72 + a * float3(0.10, 0.025, 0.045); q += float3(1.0, 0.10, 0.06) * smoothstep(0.55, 0.9, a.r) * 0.02; q = lerp(dot(q, float3(0.45, 0.45, 0.10)), q, 0.80) * (0.72 + 0.56 * SAMPLE_TEXTURE2D(_Iwa, sampler_Iwa, u * float2(90.0, 45.0)).b); float k = saturate(h / aa); c = lerp(c, q * _Tsuki.w, k); cov = lerp(cov, 1.0, k);
                        }
                        float tt = max(sqrt(max(q2, 0.0)) - 1.0, 0.0); c += (1.0 - cov) * float3(0.9, 0.06, 0.10) * exp(-tt * 26.0) * 0.16 * saturate(dot(normalize(d * b - C), L) + 0.35) * _Tsuki.w;
                    }
                }
                float op = 1.0 - cov;
                if (_SoraK.w > 0.0)
                {
                    // 夜明け。地平は金と桃、上は藍
                    float y = d.y, e = saturate(1.0 - abs(y) * 2.4), f = pow(saturate(sd * 0.5 + 0.5), 4.0); float3 a = lerp(float3(0.050, 0.105, 0.30), float3(0.30, 0.34, 0.60), exp(-max(y, 0.0) * 3.2)); a = lerp(a, lerp(float3(0.62, 0.34, 0.42), float3(1.35, 0.62, 0.22), f), exp(-max(y, 0.0) * 9.0) * (0.55 + 0.45 * f)); a += float3(1.4, 0.72, 0.28) * pow(saturate(sd), 26.0) * 0.42;
                    float2 q = d.xz / (abs(y) + 0.10); float n = SAMPLE_TEXTURE2D(_Noi, sampler_Noi, q * 0.035 + float2(_KasumiS.w * 0.0006, 0.0)).b * 0.55 + SAMPLE_TEXTURE2D(_Noi, sampler_Noi, q * float2(0.06, 0.17)).r * 0.45, cl = smoothstep(0.50, 0.72, n) * smoothstep(0.02, 0.16, y); a = lerp(a, lerp(float3(0.34, 0.27, 0.42), float3(1.7, 0.78, 0.36), pow(saturate(sd * 0.55 + 0.5), 3.0)), cl * 0.75); c = lerp(c, a * _SoraK.w, op); c += Hoshi(d) * 0.25 * saturate(y * 2.0 - 0.5) * (1.0 - cl);
                }
                else { c += (Hoshi(d) * _SoraK.x + SAMPLE_TEXTURE2D_LOD(_Neb, sampler_Neb, Uv(d), 0).rgb * _SoraK.y) * op; }
                c += op * _SunC.rgb * _SoraK.z * (smoothstep(0.99990, 0.99996, sd) * 30.0 + pow(saturate(sd), 2200.0) * 2.0 + pow(saturate(sd), 160.0) * 0.10); if (_Yami.w > 0.0) { float yn = SAMPLE_TEXTURE2D_LOD(_Noi, sampler_Noi, Uv(d) * float2(5.0, 2.5) + float2(_KasumiS.w * 0.02, 0.0), 0).g; c = lerp(c, _Yami.rgb * (0.3 + 2.4 * yn * yn), _Yami.w); } return float4(min(c, 40.0), 1.0);
            }
            ENDHLSL
        }
    }
}

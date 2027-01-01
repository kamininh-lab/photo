// 艦・基地・岩。点が、色と種類と陰りを持つ。板の継ぎ目とよごれは、その場で計算する
Shader "Kaeri/Lit"
{
    Properties { _Bend ("Bend", Vector) = (0, 0, 0, 0) _Hi ("Heat", Vector) = (0, 0, 0, 0) }
    SubShader
    {
        Tags { "RenderPipeline" = "UniversalPipeline" "RenderType" = "Opaque" "Queue" = "Geometry" }
        HLSLINCLUDE
        #pragma target 3.5
        #include "Hikari.hlsl"
        CBUFFER_START(UnityPerMaterial)
        float4 _Bend, _Hi;      // _Bend = 曲がり x・y, 通路の印, 種（明るさのばらつき）。_Hi = 焼ける色と強さ
        CBUFFER_END
        struct A { float3 p : POSITION; float4 n : NORMAL; float4 c : COLOR; };
        float3 Mageru(float3 p) { p.xy += _Bend.xy * p.z * p.z * 0.5; return p; }
        ENDHLSL
        Pass
        {
            Name "Lit" Tags { "LightMode" = "UniversalForward" }
            HLSLPROGRAM
            #pragma vertex Vert
            #pragma fragment Frag
            #pragma multi_compile _ _MAIN_LIGHT_SHADOWS_CASCADE
            struct V { float4 cs : SV_POSITION; float3 p : TEXCOORD0; float4 n : TEXCOORD1; float4 c : TEXCOORD2; float3 o : TEXCOORD3; };
            V Vert(A a) { V o; float3 q = Mageru(a.p); o.p = TransformObjectToWorld(q); o.cs = TransformWorldToHClip(o.p); o.n = float4(dot(a.n.xyz, a.n.xyz) < 0.1 ? 0.0 : TransformObjectToWorldNormal(a.n.xyz), a.n.w); o.c = a.c; float3 s = float3(length(UNITY_MATRIX_M._m00_m10_m20), length(UNITY_MATRIX_M._m01_m11_m21), length(UNITY_MATRIX_M._m02_m12_m22)); o.o = a.p * s; return o; }
            float4 Frag(V i) : SV_Target
            {
                float3 v = normalize(_WorldSpaceCameraPos - i.p), n = i.n.xyz; float dist = distance(i.p, _WorldSpaceCameraPos); if (dot(n, n) < 0.2) { n = cross(ddy(i.p), ddx(i.p)); n *= rsqrt(max(dot(n, n), 1e-20)); n = dot(n, v) < 0.0 ? -n : n; } else n = normalize(n);
                int k = (int)(i.c.a * 255.0 + 0.5); float3 b = i.c.rgb * i.c.rgb, e = 0.0; float ao = saturate(i.n.w), me = 0.0, ro = 0.55; ao *= ao * 0.5 + 0.5;
                if (k >= 200) { float pu = 1.0; if (b.r > b.g * 4.0) pu = 0.55 + 0.45 * sin(_KasumiS.w * 5.2 + i.o.z * 0.02); e = b * ((k - 200) * 0.2 + 0.8) * pu * (1.0 - _Hi.w * 0.0); b = 0.02; }
                else if (k == 6)
                {
                    // 地上の山と野。木々のむらと、尾根の明るさ
                    float2 u = i.p.xz; float a0 = SAMPLE_TEXTURE2D(_Noi, sampler_Noi, u * 0.0011).r, a1 = SAMPLE_TEXTURE2D(_Noi, sampler_Noi, u * 0.0075).g, a2 = SAMPLE_TEXTURE2D(_Noi, sampler_Noi, float2(u.x * 0.8 + u.y * 0.6, u.y * 0.8 - u.x * 0.6) * 0.0191).r; float2 ur = float2(u.x * 0.8 + u.y * 0.6, u.y * 0.8 - u.x * 0.6), us = float2(u.x * 0.28 - u.y * 0.96, u.x * 0.96 + u.y * 0.28); float2 g = (SAMPLE_TEXTURE2D(_Noi, sampler_Noi, u * 0.0031).rg - 0.5) * 0.8 + (SAMPLE_TEXTURE2D(_Noi, sampler_Noi, ur * 0.0083).gr - 0.5) * 0.55 * saturate(1.3 - dist * 0.0003) + (SAMPLE_TEXTURE2D(_Noi, sampler_Noi, us * 0.0237).rg - 0.5) * 0.7 * a1 * saturate(1.1 - dist * 0.0011); n = normalize(n + float3(g.x, 0, g.y)); b *= (0.55 + 0.9 * a0) * (0.6 + 0.8 * a1) * lerp(1.0, 0.6 + 0.8 * a2, saturate(1.4 - dist * 0.0005)); ro = 0.95;
                }
                else if (k == 2)
                {
                    float3 w = pow(abs(n), 4.0); w /= w.x + w.y + w.z; float3 u = i.p * 0.011, t = i.p * 0.061; float3 X = SAMPLE_TEXTURE2D(_Iwa, sampler_Iwa, u.zy).rgb * 0.6 + SAMPLE_TEXTURE2D(_Iwa, sampler_Iwa, t.zy).rgb * 0.4, Y = SAMPLE_TEXTURE2D(_Iwa, sampler_Iwa, u.xz).rgb * 0.6 + SAMPLE_TEXTURE2D(_Iwa, sampler_Iwa, t.xz).rgb * 0.4, Z = SAMPLE_TEXTURE2D(_Iwa, sampler_Iwa, u.xy).rgb * 0.6 + SAMPLE_TEXTURE2D(_Iwa, sampler_Iwa, t.xy).rgb * 0.4;
                    float h = X.z * w.x + Y.z * w.y + Z.z * w.z; n = normalize(n + (float3(0, X.y - 0.5, X.x - 0.5) * w.x + float3(Y.x - 0.5, 0, Y.y - 0.5) * w.y + float3(Z.x - 0.5, Z.y - 0.5, 0) * w.z) * 3.2); float la = SAMPLE_TEXTURE2D(_Noi, sampler_Noi, float2(i.p.y * 0.013, (i.p.x + i.p.z) * 0.0011)).r; b *= (0.60 + 0.80 * smoothstep(0.25, 0.75, h)) * (0.62 + 0.76 * smoothstep(0.35, 0.65, la)); ao *= 0.55 + 0.9 * saturate(h); ro = 0.86;
                }
                else
                {
                    float3 an = abs(TransformWorldToObjectDir(n)); float2 q = an.x > an.y && an.x > an.z ? i.o.zy : an.y > an.z ? i.o.xz : i.o.xy; float2 no = SAMPLE_TEXTURE2D(_Noi, sampler_Noi, q * 0.021).rg, n2 = SAMPLE_TEXTURE2D(_Noi, sampler_Noi, q * float2(0.19, 0.033)).rg;
                    if (k == 0)
                    {
                        // 板の継ぎ目。遠くでは、細かな線が消える
                        float lo = saturate(2.2 - fwidth(q.x + q.y) * 1.3); float2 g = q / float2(9.0, 4.5); g.x += 0.5 * (int(floor(g.y)) & 1); float2 f = abs(frac(g) - 0.5), c = floor(g); float r = frac(sin(dot(c, float2(12.98, 78.2))) * 4375.5), ln = smoothstep(0.487, 0.497, max(f.x, f.y + 0.004)); float2 g2 = q / float2(3.0, 1.5), f2 = abs(frac(g2) - 0.5); float r2 = frac(sin(dot(floor(g2), float2(39.3, 11.1))) * 2317.3), l2 = smoothstep(0.47, 0.49, max(f2.x, f2.y)) * step(0.55, r);
                        b *= 0.74 + 0.5 * r; b *= 1.0 + (r2 - 0.5) * 0.35 * step(0.55, r) * lo; b *= 1.0 - (0.65 * ln + 0.38 * l2) * lo; ro = 0.34 + 0.28 * r + 0.2 * no.g; me = 0.55;
                    }
                    else if (k == 3) { me = 1.0; ro = 0.30 + 0.3 * no.r; } else if (k == 5) { ro = 0.08; } else if (k == 4) { ro = 0.9; } else { ro = 0.42 + 0.3 * no.g; me = 0.5; }
                    b *= 0.55 + 0.9 * smoothstep(0.25, 0.75, no.r) * (0.65 + 0.7 * n2.g);
                }
                float sh = dot(n, _SunD.xyz) > 0.0 ? Kage(i.p) : 0.0; float3 c = Terasu(i.p, n, v, b, me, ro, ao, sh) + e;
                if (_Bend.z > 0.5)
                {
                    // 通路の灯: 肋の赤いランプと、床のあたたかい帯。奥の火
                    float z = i.o.z, r0 = exp(-abs(z + 1.0) * 0.16) + exp(-abs(47.0 - z) * 0.16), pu = 0.35 + 0.65 * _Hora.z, up = saturate(0.5 - 0.5 * n.y); float3 L = float3(1.0, 0.07, 0.045) * r0 * _Hora.x * pu * 1.5 + _HoraC.rgb * _Hora.y * (0.20 + 0.80 * up) * exp(-max(i.o.y + 30.0, 0.0) * 0.035) + float3(1.0, 0.26, 0.05) * _Hora.w * (0.4 + 0.6 * sin(z * 0.21 + _KasumiS.w * 9.0) * sin(_KasumiS.w * 13.0 + z));
                    c += b * max(L, 0.0) * ao * 1.6;
                }
                if (_Hi.w > 0.0) { float f = saturate(dot(n, _Hi.xyz)) ; c += float3(1.0, 0.30, 0.07) * _Hi.w * (f * f * 3.0 + 0.1); }
                return float4(Kasumu(c, i.p), 1.0);
            }
            ENDHLSL
        }
        Pass
        {
            Name "ShadowCaster" Tags { "LightMode" = "ShadowCaster" } ColorMask 0 Cull Back
            HLSLPROGRAM
            #pragma vertex Vert
            #pragma fragment Frag
            #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Shadows.hlsl"
            float3 _LightDirection;
            float4 Vert(A a) : SV_POSITION { float3 p = TransformObjectToWorld(Mageru(a.p)), n = dot(a.n.xyz, a.n.xyz) < 0.1 ? _LightDirection * -0.3 : TransformObjectToWorldNormal(a.n.xyz); return ApplyShadowClamping(TransformWorldToHClip(ApplyShadowBias(p, n, _LightDirection))); }
            float4 Frag() : SV_Target { return 0; }
            ENDHLSL
        }
    }
}

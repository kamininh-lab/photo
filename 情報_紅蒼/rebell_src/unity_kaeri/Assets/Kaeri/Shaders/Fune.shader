// 星砂号。Blender で焼いた色・金属・ざらつき・向き・光。布は、5 つの区画ごとに、焼けて穴があく
Shader "Kaeri/Fune"
{
    Properties { [NoScaleOffset] _Base ("Base", 2D) = "white" {} [NoScaleOffset] _Mra ("MRA", 2D) = "white" {} [NoScaleOffset] _Nrm ("N", 2D) = "bump" {} [NoScaleOffset] _Emi ("E", 2D) = "black" {} _Nuno ("Cloth", Float) = 0 [Enum(UnityEngine.Rendering.CullMode)] _Cull ("Cull", Float) = 2 }
    SubShader
    {
        Tags { "RenderPipeline" = "UniversalPipeline" "RenderType" = "Opaque" "Queue" = "Geometry" }
        HLSLINCLUDE
        #pragma target 3.5
        #include "Hikari.hlsl"
        TEXTURE2D(_Base); SAMPLER(sampler_Base); TEXTURE2D(_Mra); SAMPLER(sampler_Mra); TEXTURE2D(_Nrm); SAMPLER(sampler_Nrm); TEXTURE2D(_Emi); SAMPLER(sampler_Emi);
        CBUFFER_START(UnityPerMaterial)
        float _Nuno, _Cull;
        CBUFFER_END
        float4 _Yabu, _Yabu2, _Ho;      // 布の破れ 左から 4 つ, 5 つ目・揺れ・時刻。_Ho = 推進器の光・大気の熱・守りの膜・白く光る（当たった）
        struct A { float3 p : POSITION; float3 n : NORMAL; float2 uv : TEXCOORD0; };
        float3 Yure(float3 p) { if (_Nuno > 0.5) { float e = saturate(abs(p.x) * 0.14); p.y += sin(p.z * 1.7 + p.x * 0.8 + _Yabu2.z * 21.0) * 0.07 * e * _Yabu2.y + sin(p.z * 3.1 - p.x * 1.7 + _Yabu2.z * 37.0) * 0.035 * e * _Yabu2.y; } return p; }
        // 残っている所 > 0
        float Nokori(float3 o) { float k = o.x < -4.8 ? _Yabu.x : o.x < -1.6 ? _Yabu.y : o.x < 1.6 ? _Yabu2.x : o.x < 4.8 ? _Yabu.z : _Yabu.w; float a = SAMPLE_TEXTURE2D_LOD(_Noi, sampler_Noi, o.xz * 0.09, 0).r, b = SAMPLE_TEXTURE2D_LOD(_Noi, sampler_Noi, o.xz * 0.6, 0).g; return a * 0.75 + b * 0.25 - lerp(-0.1, 0.64, k); }
        ENDHLSL
        Pass
        {
            Name "Lit" Tags { "LightMode" = "UniversalForward" } Cull [_Cull]
            HLSLPROGRAM
            #pragma vertex Vert
            #pragma fragment Frag
            #pragma multi_compile _ _MAIN_LIGHT_SHADOWS_CASCADE
            struct V { float4 cs : SV_POSITION; float3 p : TEXCOORD0; float2 uv : TEXCOORD1; float3 o : TEXCOORD2; };
            V Vert(A a) { V o; o.o = a.p; o.p = TransformObjectToWorld(Yure(a.p)); o.cs = TransformWorldToHClip(o.p); o.uv = a.uv; return o; }
            float4 Frag(V i, bool face : SV_IsFrontFace) : SV_Target
            {
                float3 hot = 0.0; if (_Nuno > 0.5) { float k = Nokori(i.o); clip(k); hot = float3(1.0, 0.32, 0.06) * smoothstep(0.05, 0.0, k) * 5.0; }
                float3 v = normalize(_WorldSpaceCameraPos - i.p), b = SAMPLE_TEXTURE2D(_Base, sampler_Base, i.uv).rgb, m = SAMPLE_TEXTURE2D(_Mra, sampler_Mra, i.uv).rgb, q = SAMPLE_TEXTURE2D(_Nrm, sampler_Nrm, i.uv).rgb * 2.0 - 1.0, e = SAMPLE_TEXTURE2D(_Emi, sampler_Emi, i.uv).rgb; float3 on = q.xzy, n = normalize(TransformObjectToWorldNormal(on)); if (_Nuno > 0.5 && dot(n, v) < 0.0) n = -n;
                if (hot.r > 0.0) b *= 0.3; float sh = Kage(i.p + n * 0.05); float3 c = Terasu(i.p, n, v, b, m.r, clamp(m.g, 0.12, 1.0), m.b, sh); if (_Nuno > 0.5) c += b * _SunC.rgb * saturate(-dot(n, _SunD.xyz)) * 0.45 * sh;
                c += e * (1.5 + 5.0 * _Ho.x) + hot; float fr = pow(1.0 - saturate(dot(n, v)), 3.0); c += _SoraU.rgb * fr * 0.9 * m.b; c += float3(0.25, 0.75, 1.3) * fr * _Ho.z * 2.0;
                float f = saturate(on.z * 0.85 - on.y * 0.55 + 0.12); c += lerp(float3(1.0, 0.16, 0.03), float3(1.0, 0.62, 0.30), f) * f * f * _Ho.y * 3.4; c = lerp(c, float3(2.2, 1.5, 1.3), _Ho.w * 0.6); return float4(Kasumu(c, i.p), 1.0);
            }
            ENDHLSL
        }
        Pass
        {
            Name "ShadowCaster" Tags { "LightMode" = "ShadowCaster" } ColorMask 0 Cull Off
            HLSLPROGRAM
            #pragma vertex Vert
            #pragma fragment Frag
            #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Shadows.hlsl"
            float3 _LightDirection; struct V { float4 cs : SV_POSITION; float3 o : TEXCOORD0; };
            V Vert(A a) { V o; o.o = a.p; o.cs = ApplyShadowClamping(TransformWorldToHClip(ApplyShadowBias(TransformObjectToWorld(Yure(a.p)), TransformObjectToWorldNormal(a.n), _LightDirection))); return o; }
            float4 Frag(V i) : SV_Target { if (_Nuno > 0.5) clip(Nokori(i.o)); return 0; }
            ENDHLSL
        }
    }
}

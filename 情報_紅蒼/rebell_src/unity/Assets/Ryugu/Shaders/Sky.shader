// 水の上の空：朝の色の段と、もくもくした雲。地平より下は、海の深い色
Shader "Ryugu/Sky"
{
    Properties { [NoScaleOffset] _Cloud ("Clouds", 2D) = "black" {} }
    SubShader
    {
        Tags { "RenderPipeline" = "UniversalPipeline" "Queue" = "Geometry+500" "RenderType" = "Opaque" }
        Pass
        {
            Tags { "LightMode" = "UniversalForward" } Cull Off ZWrite Off ZTest LEqual
            HLSLPROGRAM
            #pragma target 3.5
            #pragma vertex V
            #pragma fragment F
            #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Core.hlsl"
            #include "Sea.hlsl"
            TEXTURE2D(_Cloud); SAMPLER(sampler_Cloud); TEXTURE2D(_BrushT); SAMPLER(sampler_BrushT);
            struct O { float4 cs : SV_POSITION; float3 d : TEXCOORD0; };
            O V(float3 pos : POSITION) { O o; float3 w = _WorldSpaceCameraPos + pos * 100.0; o.cs = TransformWorldToHClip(w);
                #if UNITY_REVERSED_Z
                o.cs.z = 1e-6 * o.cs.w;
                #else
                o.cs.z = 0.99999 * o.cs.w;
                #endif
                o.d = pos; return o; }
            float4 F(O i) : SV_Target
            {
                float3 d = normalize(i.d); float e = d.y, t = _SeaOn.z; float2 h = normalize(d.xz + 1e-4); float sun = saturate(dot(h, normalize(_SeaSun.xz + 1e-4)) * 0.5 + 0.5); sun *= sun;
                float3 low = lerp(float3(0.80, 0.93, 0.95), float3(1.04, 0.93, 0.74), sun), c = lerp(low, float3(0.45, 0.78, 0.94), smoothstep(0.0, 0.24, e)); c = lerp(c, float3(0.15, 0.46, 0.83), smoothstep(0.16, 0.80, e));
                // 高い所の、うすい筋雲
                float2 q = d.xz / (max(e, 0.0) + 0.16); float s = SAMPLE_TEXTURE2D_LOD(_BrushT, sampler_BrushT, q * float2(0.10, 0.034) + t * 0.0012, 0).r * SAMPLE_TEXTURE2D_LOD(_BrushT, sampler_BrushT, q * float2(0.05, 0.05) + 0.3, 0).b; float m = smoothstep(0.20, 0.46, s) * smoothstep(0.12, 0.34, e), r = SAMPLE_TEXTURE2D_LOD(_BrushT, sampler_BrushT, q * float2(1.9, 0.085) + float2(q.y * 0.22, t * 0.0016), 0).r * 0.55 + SAMPLE_TEXTURE2D_LOD(_BrushT, sampler_BrushT, q * float2(4.4, 0.23) + float2(q.y * 0.5, 0.6), 0).b * 0.45, z = max(fwidth(r), 0.02); c = lerp(c, float3(1.0, 0.99, 0.95), smoothstep(-z, z, r - lerp(0.82, 0.47, m)) * 0.72);
                // もくもくした雲（絵は C# で描く。a = 形, r = 日なた）
                float4 k = SAMPLE_TEXTURE2D_LOD(_Cloud, sampler_Cloud, float2(atan2(d.x, d.z) * 0.3183099 + t * 0.0005, saturate((e + 0.015) / 0.40)), 0); float w = max(fwidth(k.a), 0.02), a = smoothstep(0.5 - w, 0.5 + w, k.a); float3 cl = lerp(float3(0.70, 0.83, 0.93), float3(1.02, 0.995, 0.95), smoothstep(0.40, 0.60, k.r)); cl = lerp(cl, low, smoothstep(0.16, 0.0, e) * 0.55); c = lerp(c, cl, a * step(0.0, e));
                c = lerp(lerp(float3(0.62, 0.87, 0.94), float3(1.02, 0.92, 0.76), sun) * 0.96, c, smoothstep(-0.0012, 0.0, e)); return float4(c, 1.0);
            }
            ENDHLSL
        }
    }
}

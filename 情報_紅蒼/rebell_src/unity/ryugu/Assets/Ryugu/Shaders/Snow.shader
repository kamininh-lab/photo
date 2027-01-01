// 水の中をただよう、小さな粒。見る人のまわり 26 m の箱の中で、くり返し使う
Shader "Ryugu/Snow"
{
    SubShader
    {
        Tags { "RenderPipeline" = "UniversalPipeline" "RenderType" = "Transparent" "Queue" = "Transparent" }
        Pass
        {
            Tags { "LightMode" = "UniversalForward" } Cull Off ZWrite Off Blend One One
            HLSLPROGRAM
            #pragma target 3.5
            #pragma vertex V
            #pragma fragment F
            #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Core.hlsl"
            #include "Sea.hlsl"
            float4 _SeaFlow;      // xyz 流れの向きと速さ（m/秒）
            struct A { float3 pos : POSITION; float2 uv : TEXCOORD0; float2 k : TEXCOORD1; };
            struct O { float4 cs : SV_POSITION; float2 uv : TEXCOORD0; float3 c : TEXCOORD1; };
            O V(A i)
            {
                O o; const float S = 26.0; float t = _SeaOn.z; float3 c = _WorldSpaceCameraPos, p = i.pos * S + float3(sin(t * 0.21 + i.k.x * 40.0), -0.10 * t + sin(t * 0.33 + i.k.y * 31.0) * 0.6, cos(t * 0.17 + i.k.x * 23.0)) * 0.7 + _SeaFlow.xyz * t * (0.6 + 0.8 * i.k.y); p = c + (frac((p - c) / S) - 0.5) * S; p.y = min(p.y, _SeaOn.y - 0.05);
                float3 v = p - c; float d = length(v), r = (0.006 + 0.016 * i.k.x * i.k.x) * (1.0 + d * 0.05); float3 vs = mul((float3x3)UNITY_MATRIX_V, v); vs.xy += i.uv * r; o.cs = mul(UNITY_MATRIX_P, float4(vs, 1.0)); o.uv = i.uv;
                float a = smoothstep(0.5, 2.2, d) * smoothstep(13.0, 7.0, d), g = pow(saturate(dot(v / max(d, 0.01), _SeaSun.xyz) * 0.5 + 0.5), 3.0); o.c = (_SeaTop.rgb * (0.10 + 0.55 * g) + _SeaMid.rgb * 0.12) * a * _SeaOn.x; return o;
            }
            float4 F(O i) : SV_Target { float k = saturate(1.0 - dot(i.uv, i.uv)); return float4(i.c * k * k, 0.0); }
            ENDHLSL
        }
    }
}

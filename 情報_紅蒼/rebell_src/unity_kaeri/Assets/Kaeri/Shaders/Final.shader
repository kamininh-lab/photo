// 仕上げ: にじみ・速さの流れ・明るさの丸め・色合い・四すみの暗さ
Shader "Hidden/Kaeri/Final"
{
    Properties { [HideInInspector] _Src ("Source", 2D) = "black" {} }
    SubShader
    {
        Tags { "RenderPipeline" = "UniversalPipeline" }
        ZTest Always ZWrite Off Cull Off
        HLSLINCLUDE
        #pragma target 3.5
        #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Core.hlsl"
        TEXTURE2D(_Src); SAMPLER(sampler_Src); TEXTURE2D(_Glow); SAMPLER(sampler_Glow); float4 _Px, _Gr, _Mv, _Fade, _Sh, _Hi;
        struct V { float4 cs : SV_POSITION; float2 uv : TEXCOORD0; };
        V Vert(uint id : SV_VertexID) { V o; o.cs = GetFullScreenTriangleVertexPosition(id); o.uv = GetFullScreenTriangleTexCoord(id); return o; }
        ENDHLSL
        Pass { Name "Down" HLSLPROGRAM
            #pragma vertex Vert
            #pragma fragment F
            float3 S(float2 uv, float2 d) { return clamp(SAMPLE_TEXTURE2D(_Src, sampler_Src, uv + d * _Px.xy).rgb, 0.0, 24.0); }
            float4 F(V i) : SV_Target
            {
                float2 u = i.uv; float3 c = S(u, 0.0) * 0.25 + (S(u, float2(-1, -1)) + S(u, float2(1, -1)) + S(u, float2(-1, 1)) + S(u, float2(1, 1))) * 0.125 + (S(u, float2(-2, 0)) + S(u, float2(2, 0)) + S(u, float2(0, -2)) + S(u, float2(0, 2))) * 0.0625;
                if (_Px.z > 0.0) { float l = max(c.r, max(c.g, c.b)), k = max(l - _Px.z, 0.0); c *= k * k / (k + 0.5) / max(l, 1e-4); } return float4(c, 1.0);
            }
            ENDHLSL }
        Pass { Name "Up" Blend One One HLSLPROGRAM
            #pragma vertex Vert
            #pragma fragment F
            float4 F(V i) : SV_Target
            {
                float3 c = SAMPLE_TEXTURE2D(_Src, sampler_Src, i.uv).rgb * 0.25; static const float2 D[4] = { float2(1, 0), float2(0, 1), float2(-1, 0), float2(0, -1) }, E[4] = { float2(0.7071, 0.7071), float2(-0.7071, 0.7071), float2(-0.7071, -0.7071), float2(0.7071, -0.7071) };
                [unroll] for (int j = 0; j < 4; j++) c += SAMPLE_TEXTURE2D(_Src, sampler_Src, i.uv + D[j] * _Px.xy).rgb * 0.115 + SAMPLE_TEXTURE2D(_Src, sampler_Src, i.uv + E[j] * 1.3 * _Px.xy).rgb * 0.0725; return float4(c * _Px.z, 1.0);
            }
            ENDHLSL }
        Pass { Name "Finish" HLSLPROGRAM
            #pragma vertex Vert
            #pragma fragment F
            float H2(float2 p) { return frac(sin(dot(p, float2(12.9898, 78.233))) * 43758.5453); }
            float3 Aces(float3 x) { return saturate((x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14)); }
            float4 F(V i) : SV_Target
            {
                float2 d = i.uv - _Mv.zw; float r = length(d * float2(1.6, 1.0)), k = _Mv.x * smoothstep(0.16, 0.95, r); float3 c;
                if (k > 0.002) { c = 0.0; float j = H2(i.cs.xy) * 0.12; [unroll] for (int n = 0; n < 8; n++) c += min(SAMPLE_TEXTURE2D_LOD(_Src, sampler_Src, i.uv - d * k * ((n + j * 8.0) / 8.0), 0).rgb, 16.0); c *= 0.125; }
                else c = SAMPLE_TEXTURE2D_LOD(_Src, sampler_Src, i.uv, 0).rgb;
                if (_Mv.y > 0.001) { float2 z = d * _Mv.y * r; c.r = SAMPLE_TEXTURE2D_LOD(_Src, sampler_Src, i.uv + z, 0).r; c.b = SAMPLE_TEXTURE2D_LOD(_Src, sampler_Src, i.uv - z, 0).b; }
                c += SAMPLE_TEXTURE2D(_Glow, sampler_Glow, i.uv).rgb * _Gr.x; c *= _Gr.w; c = Aces(c * 0.92); float l = dot(c, float3(0.25, 0.60, 0.15)); c = max(lerp(l, c, _Gr.z), 0.0); c = c * lerp(1.0, _Hi.rgb, l) + _Sh.rgb * (1.0 - l) * (1.0 - l) * 0.18;
                float2 e = i.uv - 0.5; c *= 1.0 - _Gr.y * smoothstep(0.30, 0.98, length(e * float2(1.25, 1.0)) * 1.25); c = lerp(c, _Fade.rgb, _Fade.a); c += (H2(i.cs.xy + 3.7) - 0.5) / 300.0; return float4(saturate(c), 1.0);
            }
            ENDHLSL }
    }
}

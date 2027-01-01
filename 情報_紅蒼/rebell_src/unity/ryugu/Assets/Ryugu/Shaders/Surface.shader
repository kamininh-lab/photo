// 水面（下から見上げた面）。真上のまるい窓だけ空が見え、まわりは水の中がうつる。ゆれは、平らな色の段でかく
Shader "Ryugu/Surface"
{
    Properties { _Sky ("Sky through the window", Color) = (0.93, 0.98, 0.94, 1) _Glint ("Glint", Color) = (1.0, 0.97, 0.80, 1) }
    SubShader
    {
        Tags { "RenderPipeline" = "UniversalPipeline" "RenderType" = "Opaque" "Queue" = "Geometry+400" }
        Pass
        {
            Tags { "LightMode" = "UniversalForward" } Cull Off
            HLSLPROGRAM
            #pragma target 3.5
            #pragma vertex V
            #pragma fragment F
            #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Core.hlsl"
            #include "Sea.hlsl"
            TEXTURE2D(_BrushT); SAMPLER(sampler_BrushT);
            CBUFFER_START(UnityPerMaterial) float4 _Sky, _Glint; CBUFFER_END
            struct O { float4 cs : SV_POSITION; float3 wp : TEXCOORD0; };
            O V(float3 pos : POSITION) { O o; o.wp = TransformObjectToWorld(pos); o.wp.xz += _WorldSpaceCameraPos.xz; o.cs = TransformWorldToHClip(o.wp); return o; }
            float2 Slope(float2 q) { float t = _SeaOn.z; float2 a = SAMPLE_TEXTURE2D(_BrushT, sampler_BrushT, q * 0.050 + t * float2(0.011, 0.007)).rb, b = SAMPLE_TEXTURE2D(_BrushT, sampler_BrushT, q * 0.131 - t * float2(0.013, 0.019)).br, c = SAMPLE_TEXTURE2D(_BrushT, sampler_BrushT, q * 0.37 + t * float2(-0.03, 0.022)).rb; return (a - 0.5) * 1.5 + (b - 0.5) * 0.9 + (c - 0.5) * 0.35; }
            float4 F(O i) : SV_Target
            {
                float3 v = i.wp - _WorldSpaceCameraPos; float d = length(v); v /= max(d, 0.001); float2 s = Slope(i.wp.xz) * 0.34; float3 n = normalize(float3(s.x, -1.0, s.y)); float c = abs(dot(v, n));
                // 水から空へ出られる角度（48.6 度）より内がわ = 窓
                float win = smoothstep(0.640, 0.690, c), edge = smoothstep(0.60, 0.66, c) * (1.0 - smoothstep(0.69, 0.76, c)); float3 under = lerp(SeaBack(reflect(v, float3(0, -1, 0))), _SeaTop.rgb, saturate(0.26 + (s.x - s.y) * 1.9)) * (0.96 + 0.5 * (s.x + s.y)), sky = _Sky.rgb * (0.90 + 0.10 * smoothstep(0.7, 1.0, c));
                float g = pow(saturate(dot(refract(v, n, 1.33) + 0.0001, _SeaSun.xyz)), 24.0), g2 = step(0.62, abs(s.x - s.y) * 2.6) * win; float3 col = lerp(under, sky, win) + _Glint.rgb * (g * 1.6 + edge * 0.22 + g2 * 0.18); return float4(lerp(col, SeaFog(col, i.wp), 0.86), 1.0);
            }
            ENDHLSL
        }
    }
}

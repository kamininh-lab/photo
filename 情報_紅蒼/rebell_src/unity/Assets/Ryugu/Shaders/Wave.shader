// 水の上から見た海の面。波は頂点で動かし（C# の Shore.Wave と同じ式）、色は平らな段で描く。体のまわりは少しすけて、輪が広がる
Shader "Ryugu/Wave"
{
    SubShader
    {
        Tags { "RenderPipeline" = "UniversalPipeline" "RenderType" = "Transparent" "Queue" = "Transparent-20" }
        HLSLINCLUDE
        #pragma target 3.5
        #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Core.hlsl"
        #include "Sea.hlsl"
        float4 _ShoreP[3];     // 体の場所（xyz）と、水へのひろがり（w）。w = 0 はなし
        float _ShoreY;
        TEXTURE2D(_BrushT); SAMPLER(sampler_BrushT);
        float Wave(float2 p, float t) { return 0.055 * sin(p.x * 0.55 + p.y * 0.35 + t * 1.15) + 0.040 * sin(p.x * -0.42 + p.y * 0.86 + t * 1.55) + 0.018 * sin(p.x * 1.9 - p.y * 1.3 + t * 2.3); }
        float3 At(float3 pos) { float3 w = float3(pos.x + _WorldSpaceCameraPos.x, _ShoreY, pos.z + _WorldSpaceCameraPos.z); w.y += Wave(w.xz, _SeaOn.z) * saturate(1.3 - length(pos.xz) / 60.0); return w; }
        ENDHLSL
        Pass
        {
            Tags { "LightMode" = "UniversalForward" } Blend SrcAlpha OneMinusSrcAlpha ZWrite Off Cull Off
            HLSLPROGRAM
            #pragma vertex V
            #pragma fragment F
            struct O { float4 cs : SV_POSITION; float3 wp : TEXCOORD0; };
            O V(float3 pos : POSITION) { O o; o.wp = At(pos); o.cs = TransformWorldToHClip(o.wp); return o; }
            float4 F(O i) : SV_Target
            {
                float3 v = _WorldSpaceCameraPos - i.wp; float d = length(v), t = _SeaOn.z; v /= max(d, 0.01); float2 p = i.wp.xz, g = float2(ddx(i.wp.y), ddy(i.wp.y));
                float a = SAMPLE_TEXTURE2D(_BrushT, sampler_BrushT, p * float2(0.045, 0.060) + t * float2(0.010, 0.006)).r, b = SAMPLE_TEXTURE2D(_BrushT, sampler_BrushT, p * float2(0.16, 0.21) - t * float2(0.021, 0.013)).r, c = SAMPLE_TEXTURE2D(_BrushT, sampler_BrushT, p * float2(0.52, 0.60) + t * float2(0.035, -0.03)).b; float far = saturate(d / 90.0), s = lerp(a * 0.45 + b * 0.35 + c * 0.20, a * 0.7 + b * 0.3, far);
                float f = pow(1.0 - saturate(v.y), 3.2); float2 h = normalize(-v.xz + 1e-4); float sun = saturate(dot(h, normalize(_SeaSun.xz + 1e-4)) * 0.5 + 0.5); sun *= sun; float3 sky = lerp(float3(0.62, 0.87, 0.94), float3(1.02, 0.92, 0.76), sun), deep = float3(0.045, 0.43, 0.53), mid = float3(0.10, 0.60, 0.67);
                float e = f + (s - 0.5) * lerp(1.05, 0.60, far); float3 col = lerp(deep, mid, smoothstep(0.10, 0.17, e)); col = lerp(col, lerp(mid, sky, 0.55), smoothstep(0.40, 0.47, e)); col = lerp(col, sky, smoothstep(0.70, 0.78, e)); col = lerp(col, float3(1.0, 0.99, 0.94), smoothstep(0.735, 0.765, s) * (0.30 + 0.70 * sun) * saturate(1.2 - far)); col = lerp(col, sky, saturate(d / 235.0) * 0.55);
                float al = 1.0; [unroll] for (int k = 0; k < 3; k++)
                {
                    float r = _ShoreP[k].w; if (r <= 0.0) continue; float q = distance(p, _ShoreP[k].xz); al = min(al, lerp(0.66, 1.0, smoothstep(0.35, 2.4, q / r))); float n = c * 0.9 + b * 0.5, w = sin(q * 8.5 / r - t * 3.6 + n * 3.0) * exp(-q * 1.35 / r); col = lerp(col, float3(0.90, 0.99, 0.98), smoothstep(0.20, 0.26, w) * 0.75); float o = smoothstep(0.36, 0.30, abs(q / r - 0.16) + n * 0.10 - 0.02); col = lerp(col, float3(0.96, 1.0, 0.99), o * smoothstep(0.62, 0.70, c + 0.22) * 0.8);
                }
                return float4(col, al);
            }
            ENDHLSL
        }
        Pass
        {
            Name "Occ" Tags { "LightMode" = "RyuguOcc" } Cull Off
            HLSLPROGRAM
            #pragma vertex OccV
            #pragma fragment OccF
            struct OccA { float3 pos : POSITION; };
            float3 OccPos(OccA i) { return At(i.pos); }
            #include "Occ.hlsl"
            ENDHLSL
        }
    }
}

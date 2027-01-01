// 空（空の丸天井）。星、紅い月、うすい雲
Shader "Akari/Ten"
{
    SubShader
    {
        Tags { "RenderPipeline" = "UniversalPipeline" "RenderType" = "Opaque" "Queue" = "Geometry+450" }
        Pass { Name "Main" Tags { "LightMode" = "UniversalForward" } Cull Off ZWrite Off HLSLPROGRAM
            #pragma target 3.5
            #pragma vertex Vert
            #pragma fragment Frag
            #include "Sora.hlsl"
            TEXTURE2D(_Mura); SAMPLER(sampler_Mura);
            struct VI { float3 pos : POSITION; float4 nor : NORMAL; float4 col : COLOR; float4 uv : TEXCOORD0; }; struct VO { float4 cs : SV_POSITION; float3 d : TEXCOORD0; };
            VO Vert(VI i) { VO o; o.d = i.pos; o.cs = TransformWorldToHClip(_WorldSpaceCameraPos + i.pos * 1000.0);
            #if UNITY_REVERSED_Z
                o.cs.z = o.cs.w * 1e-7;
            #else
                o.cs.z = o.cs.w * 0.9999999;
            #endif
                return o; }
            float H3(float3 p) { return frac(sin(dot(p, float3(127.1, 311.7, 74.7))) * 43758.5453); }
            float4 Frag(VO i) : SV_Target
            {
                float3 d = normalize(i.d); float3 c = Sky(d); float y = max(d.y, 0.0); float3 S = _Hi.xyz;
                // 日の玉
                float a = acos(clamp(dot(d, S), -1.0, 1.0)); c += _HiC.rgb * (1.0 - smoothstep(0.0095, 0.0125, a)) * 5.0 * step(-0.02, S.y);
                // すじ雲：高い所のうすい雲が、日の色に染まる
                if (d.y > 0.01) { float2 q = d.xz / (d.y + 0.10); float2 r = float2(q.x * 0.9 + q.y * 0.35, q.y * 0.28 - q.x * 0.10); float n = SAMPLE_TEXTURE2D_LOD(_Mura, sampler_Mura, r * 0.085 + 0.13 + _Org.w * 0.00012, 0).r * 0.62 + SAMPLE_TEXTURE2D_LOD(_Mura, sampler_Mura, r * 0.31 + 0.4, 0).r * 0.38; float k = smoothstep(0.50, 0.80, n) * smoothstep(0.02, 0.16, d.y); float s = saturate(dot(d, S) * 0.5 + 0.5); float3 kc = _SkM.rgb * 0.75 + _HiC.rgb * (0.10 + 0.34 * s * s * s) + _SkH.rgb * 0.28 * s; c = lerp(c, kc, k * 0.62); }
                // 星
                if (_AmU.w > 0.05 && d.y > 0.0) { float3 q = d * 150.0, f = floor(q); float h = H3(f); if (h > 0.985) { float3 o = frac(q) - 0.5 - (float3(H3(f + 1.7), H3(f + 4.1), H3(f + 9.2)) - 0.5) * 0.5; float b = (h - 0.985) / 0.015; c += lerp(float3(0.75, 0.85, 1.2), float3(1.2, 1.0, 0.8), H3(f + 3.3)) * exp(-dot(o, o) * lerp(260.0, 70.0, b * b * b)) * (0.25 + b * b * 1.6) * (0.75 + 0.25 * sin(_Org.w * (2.0 + h * 40.0) + h * 900.0)) * smoothstep(0.25, 0.9, _AmU.w) * smoothstep(0.0, 0.25, d.y) * 0.8; } 
                    float mw = dot(d, normalize(float3(0.62, 0.30, -0.72))); float ms = SAMPLE_TEXTURE2D_LOD(_Mura, sampler_Mura, d.xz * 0.35 + 0.2, 0).r; c += float3(0.10, 0.11, 0.19) * exp(-mw * mw * 26.0) * ms * smoothstep(0.5, 1.0, _AmU.w) * 0.35 * smoothstep(0.05, 0.4, d.y); }
                // 紅い月
                if (_Tsuki.w > 0.0) { float3 M = _Tsuki.xyz; float t = acos(clamp(dot(d, M), -1.0, 1.0)); const float R = 0.040; float3 mc = float3(1.0, 0.16, 0.13); c += mc * (exp(-t * 16.0) * 0.16 + exp(-t * 55.0) * 0.32) * _Tsuki.w; float e = 1.0 - smoothstep(R - 0.0012, R + 0.0012, t); if (e > 0.0) { float3 X = normalize(cross(float3(0, 1, 0), M)), Y = cross(M, X); float2 q = float2(dot(d, X), dot(d, Y)) / R; float n = SAMPLE_TEXTURE2D_LOD(_Mura, sampler_Mura, q * 0.16 + 0.37, 0).r * 0.7 + SAMPLE_TEXTURE2D_LOD(_Mura, sampler_Mura, q * 0.5, 0).r * 0.3; float3 f = lerp(float3(0.95, 0.20, 0.13), float3(0.42, 0.035, 0.05), smoothstep(0.42, 0.66, n)) * (1.10 - 0.45 * dot(q, q)); c = lerp(c, f * 0.72 + c * 0.25, e * _Tsuki.w); } }
                return float4(Dashi(c), 1.0);
            }
            ENDHLSL }
    }
}

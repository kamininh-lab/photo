// 光るくらげ。かさのすぼまり・足のゆれ・流れになびく形を、点ごとにここで動かす。ふちと足のつけ根ほど明るい
Shader "Ryugu/Jelly"
{
    SubShader
    {
        Tags { "RenderPipeline" = "UniversalPipeline" "RenderType" = "Transparent" "Queue" = "Transparent+10" }
        Pass
        {
            Tags { "LightMode" = "UniversalForward" } Cull Off ZWrite Off Blend One OneMinusSrcAlpha
            HLSLPROGRAM
            #pragma target 3.5
            #pragma vertex V
            #pragma fragment F
            #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Core.hlsl"
            #include "Sea.hlsl"
            // pos くらげの場所 / q (まわりの角度 0〜1, 上から下 0〜1, 0 かさ 1 足 2 ひだ, はば −1〜1) / k (大きさ m, 遅れ, 色 0〜1, 足の長さ) / d なびく向き
            struct A { float3 pos : POSITION; float4 q : TEXCOORD0; float4 k : TEXCOORD1; float3 d : TEXCOORD2; };
            struct O { float4 cs : SV_POSITION; float4 q : TEXCOORD0; float3 n : TEXCOORD1; float3 wp : TEXCOORD2; float2 h : TEXCOORD3; };
            O V(A i)
            {
                O o; float t = _SeaOn.z, p = t * 1.8 + i.k.y * 6.2832, sq = 0.5 + 0.5 * sin(p), a = i.q.x * 6.2831853, v = i.q.y; float3 e = float3(cos(a), 0.0, sin(a)), g = float3(-e.z, 0.0, e.x), l, n;
                if (i.q.z < 0.5) { float b = v * 1.78, r = sin(b) * (1.0 - 0.24 * sq * v * v) * (1.0 + 0.045 * sin(a * 8.0) * v * v); l = e * r + float3(0.0, cos(b) * 0.70 + 0.12 * sq * v, 0.0); n = normalize(float3(l.x, l.y * 1.5 + 0.12, l.z)); }
                else { bool leg = i.q.z < 1.5; float w = v * 5.0 - t * 2.2 + a * 2.0, L = i.k.w * (leg ? 1.0 : 0.62); l = e * ((leg ? 0.88 : 0.20) * (1.0 - 0.22 * sq) * (1.0 - 0.35 * v)) + float3(0.0, -0.12 - v * L, 0.0) + (g * sin(w) + e * cos(w * 0.8)) * (0.17 * v) + i.d * (v * v * L * 0.75) + g * (i.q.w * (leg ? 0.026 : 0.10 * (1.0 + 0.5 * sin(v * 21.0 + a - t * 3.0))) * (1.0 - 0.75 * v)); n = e; }
                o.wp = i.pos + l * i.k.x + float3(0.0, 0.20 * i.k.x * sin(p - 0.9), 0.0); o.cs = TransformWorldToHClip(o.wp); o.q = i.q; o.n = n; o.h = float2(i.k.z, sq); return o;
            }
            float4 F(O i) : SV_Target
            {
                float3 v = _WorldSpaceCameraPos - i.wp; float dist = length(v), f = 1.0 - abs(dot(normalize(i.n), v / max(dist, 0.01))), fade = exp(-max(dist - 7.0, 0.0) * _SeaMid.a * 0.62) * smoothstep(0.5, 2.0, dist);
                float3 a = lerp(float3(0.22, 0.82, 1.0), float3(1.0, 0.44, 0.84), i.h.x), b = lerp(float3(0.74, 0.86, 1.0), float3(1.0, 0.84, 0.80), i.h.x), c; float al, y = i.q.y;
                if (i.q.z < 0.5) { float rim = smoothstep(0.30, 1.0, f), edge = smoothstep(0.84, 0.97, y), rib = smoothstep(0.86, 1.0, abs(cos(i.q.x * 25.1327))) * smoothstep(0.12, 0.45, y), core = smoothstep(0.50, 0.05, y); c = a * (0.13 + rim * 0.70 + edge * 0.85 + rib * 0.26) + b * core * 0.30; al = 0.16 + 0.32 * rim; }
                else if (i.q.z < 1.5) { c = a * (0.12 + 0.85 * (1.0 - y)); al = 0.10 * (1.0 - y); }
                else { float s = 1.0 - i.q.w * i.q.w; c = b * (0.08 + 0.50 * (1.0 - y)) * (0.4 + 0.6 * s); al = 0.22 * (1.0 - y) * s; }
                return float4(c * ((0.72 + 0.50 * i.h.y) * fade), al * fade);
            }
            ENDHLSL
        }
    }
}

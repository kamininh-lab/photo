// 光・墨・けむり・札・急所。形は、uv と番号から、式で描く。色の a = 0 なら足し算
Shader "Hyakki/Fx"
{
    SubShader
    {
        Tags { "RenderPipeline" = "UniversalPipeline" "Queue" = "Transparent" }
        Pass
        {
            Tags { "LightMode" = "UniversalForward" } Blend One OneMinusSrcAlpha ZWrite Off Cull Off
            HLSLPROGRAM
            #pragma target 3.5
            #pragma vertex Vert
            #pragma fragment Frag
            #include "../Shaders/Kyotsu.hlsl"
            struct A { float3 p : POSITION; float4 c : COLOR; float4 uv : TEXCOORD0; }; struct V { float4 cs : SV_POSITION; float4 c : TEXCOORD0; float4 uv : TEXCOORD1; float3 w : TEXCOORD2; };
            V Vert(A a) { V o; o.w = a.p; o.cs = TransformWorldToHClip(a.p); o.c = a.c; o.uv = a.uv; return o; }
            float Sen(float x, float w) { return smoothstep(w, w * 0.35, abs(x)); }
            float4 Frag(V i) : SV_Target
            {
                float2 p = i.uv.xy; float k = i.uv.z, s = i.uv.w, l = length(p), a = 0.0; float3 c = i.c.rgb; float3 add = 0.0; int n = (int)round(k);
                if (n == 0) { a = pow(saturate(1.0 - l), 2.2); }
                else if (n == 1) { a = saturate(1.0 - abs(p.x)) * pow(saturate(1.0 - abs(p.y)), 1.6); a *= a; add = a * a * 0.8; }
                else if (n == 2) { a = smoothstep(0.16, 0.0, abs(l - 0.84)) * (0.55 + 0.45 * N2(p * 7.0 + s * 9.0)); }
                else if (n == 3) { float an = atan2(p.y, p.x); float r = 0.48 + 0.36 * N2(float2(an * 2.4, s * 31.0)) + 0.18 * N2(float2(an * 9.0, s * 17.0)); a = smoothstep(r, r - 0.10, l); a *= 0.75 + 0.25 * N2(p * 9.0 + s); }
                else if (n == 4) { float2 q = float2(p.x, p.y * 2.2 + p.x * p.x * 0.5); a = smoothstep(1.0, 0.8, length(q)); add = a * 0.25; }
                else if (n == 5) { float f = F2(p * 1.6 + s * 23.0 + _Yoru.w * 0.15); a = saturate((1.0 - l) * 1.5) * smoothstep(0.28, 0.72, f); }
                else if (n == 6)
                {   // 急所：赤紫の玉に、三つ巴の光
                    float an = atan2(p.y, p.x) + _Yoru.w * 2.2; float b = smoothstep(0.52, 0.46, l); float t = smoothstep(0.10, 0.02, abs(frac((an + l * 5.5) / 6.2832 * 3.0) - 0.5) * l) * b; float r = Sen(l - 0.70, 0.06) * (0.6 + 0.4 * sin(_Yoru.w * 7.0)); float h = pow(saturate(1.0 - l), 2.0); c = lerp(i.c.rgb * 0.75, float3(1.0, 0.92, 1.0), t) * b * 1.35 + i.c.rgb * (r * 1.1 + h * 0.9); a = max(b, max(r, h * 0.4)); return float4(c * i.c.a, a * i.c.a * b);
                }
                else if (n == 7)
                {   // 呪陣
                    float an = atan2(p.y, p.x); float q = Sen(l - 0.95, 0.025) + Sen(l - 0.86, 0.012) + Sen(l - 0.56, 0.014) + Sen(l - 0.20, 0.02); float tick = step(0.5, frac((an + _Yoru.w * 0.3) * 24.0 / 6.2832)) * step(0.875, l) * step(l, 0.935) * 0.7;
                    for (int j = 0; j < 4; j++) { float t = j * 0.7854 + _Yoru.w * 0.25; float2 d = float2(cos(t), sin(t)); q += Sen(abs(dot(p, d)) - 0.608, 0.012) * step(l, 0.87); } float yy = step(l, 0.19); q += yy * step(0.0, p.x) * 0.8 + tick; a = saturate(q); add = a * 0.35;
                }
                else if (n == 8) { float2 q = abs(p); a = pow(saturate(1.0 - l), 3.0) + saturate(1.0 - q.x) * pow(saturate(1.0 - q.y * 9.0), 2.0) + saturate(1.0 - q.y) * pow(saturate(1.0 - q.x * 9.0), 2.0); add = a * 0.5; }
                else if (n == 9) { a = pow(saturate(1.0 - abs(p.y)), 1.5); float f = F2(float2(p.x * 3.0 + s - _Yoru.w * 1.5, p.y * 1.5 + s)); a *= smoothstep(0.25, 0.75, f + (1.0 - abs(p.y)) * 0.35); add = pow(saturate(1.0 - abs(p.y) * 3.0), 2.0) * 0.9 * a; }      // 矢の尾（帯）
                float m = saturate(a) * 1.0; float d = distance(i.w, _WorldSpaceCameraPos); m *= saturate((d - 0.35) * 1.6); return float4((c + add) * m * (i.c.a > 0.0 ? i.c.a : 1.0), m * i.c.a);
            }
            ENDHLSL
        }
    }
}

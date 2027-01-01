// 泡・光の粒・ひろがる輪・流れの筋・灯のにじみ・砂けむり。全部 1 枚の面にまとめ、種類ごとに形をここで描く
Shader "Ryugu/Fx"
{
    SubShader
    {
        Tags { "RenderPipeline" = "UniversalPipeline" "RenderType" = "Transparent" "Queue" = "Transparent+20" }
        Pass
        {
            Tags { "LightMode" = "UniversalForward" } Cull Off ZWrite Off Blend One OneMinusSrcAlpha
            HLSLPROGRAM
            #pragma target 3.5
            #pragma vertex V
            #pragma fragment F
            #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Core.hlsl"
            #include "Sea.hlsl"
            // k = (すみ x, すみ y, 種類, 半径 m), d = (向き xyz, 長さ m)
            struct A { float3 pos : POSITION; float4 k : TEXCOORD0; float4 d : TEXCOORD1; float4 col : COLOR; };
            struct O { float4 cs : SV_POSITION; float4 uv : TEXCOORD0; float4 c : TEXCOORD1; };
            O V(A i)
            {
                O o; float kind = i.k.z, r = i.k.w; float3 w = i.pos, v = w - _WorldSpaceCameraPos; float dist = length(v); if (kind < 0.5) r = min(r, dist * 0.05); else if (kind < 1.5) r = min(r, dist * 0.026);      // 泡と光の粒は、目の前に来ても画面をふさがない
                if (kind > 1.5 && kind < 2.5 || kind > 7.5) { float3 n = normalize(i.d.xyz), s = normalize(cross(abs(n.y) > 0.9 ? float3(1, 0, 0) : float3(0, 1, 0), n)); w += (s * i.k.x + cross(n, s) * i.k.y) * r; o.cs = TransformWorldToHClip(w); }
                else if (kind > 2.5 && kind < 3.5) { float3 s = cross(i.d.xyz, v); s /= max(length(s), 1e-4); w += i.d.xyz * (i.k.y * i.d.w) + s * (i.k.x * r); o.cs = TransformWorldToHClip(w); }
                else if (kind > 5.5) { float3 q = mul((float3x3)UNITY_MATRIX_V, v), a = mul((float3x3)UNITY_MATRIX_V, i.d.xyz); float l = length(a.xy); float2 e = l > 1e-3 ? a.xy / l : float2(0, 1); q.xy += e * (i.k.y * r * lerp(1.0, i.d.w, l)) + float2(e.y, -e.x) * (i.k.x * r); o.cs = mul(UNITY_MATRIX_P, float4(q, 1.0)); }      // しずく：とぶ向きに、のびる
                else { float3 q = mul((float3x3)UNITY_MATRIX_V, v); q.xy += i.k.xy * r; o.cs = mul(UNITY_MATRIX_P, float4(q, 1.0)); }
                float fade = _SeaOn.x > 0.5 ? exp(-dist * _SeaMid.a * (kind > 3.5 && kind < 4.5 ? 0.45 : 0.9)) : 1.0; fade *= kind > 5.5 ? smoothstep(0.7, 2.4, dist) : smoothstep(0.15, 0.9 + (kind > 2.5 && kind < 3.5 ? 1.6 : 0.0), dist); o.uv = float4(i.k.xy, kind, i.d.w); if (kind > 3.5 && kind < 5.5) o.uv.w = i.d.w > 0.5 ? (i.pos.y + (UNITY_MATRIX_V[0].y * i.k.x + UNITY_MATRIX_V[1].y * i.k.y) * r - i.d.y) / (0.55 * r) : 1.0;      // 灯のにじみと砂けむりは、砂の面へ近づくほど うすく（砂に切られた線を見せない）
                o.c = float4(i.col.rgb, i.col.a * fade); return o;
            }
            float4 F(O i) : SV_Target
            {
                float2 u = i.uv.xy; float k = i.uv.z, d = length(u); float3 c = i.c.rgb; float a = i.c.a;
                if (k < 0.5) { float w = fwidth(d), rim = smoothstep(0.58, 0.94, d) * smoothstep(1.0, 1.0 - max(w, 0.06), d), hl = smoothstep(0.30, 0.16, length(u - float2(-0.34, 0.40))), lo = smoothstep(0.55, 0.05, length(u - float2(0.22, -0.42))) * 0.35; return float4((c * (rim * 0.85 + lo) + hl * 1.1 + c * 0.05 * step(d, 1.0)) * a, (rim * 0.35 + 0.06 * step(d, 1.0)) * a); }      // 泡
                if (k < 1.5) { float s = saturate(1.0 - d), x = saturate(1.0 - abs(u.x * u.y) * 26.0) * s * s; return float4(c * (s * s * s * 1.2 + x * 0.9) * a, 0.0); }      // 光の粒（十字の星）
                if (k < 2.5) { float b = smoothstep(0.70, 0.93, d) * smoothstep(1.0, 0.95, d); return float4(c * b * a, 0.0); }      // ひろがる輪
                if (k < 3.5) { float x = 1.0 - u.x * u.x, y = 1.0 - u.y * u.y; return float4(c * x * x * y * a, 0.0); }      // 流れの筋
                if (k < 4.5) { float s = saturate(1.0 - d); a *= smoothstep(0.0, 1.0, i.uv.w); return float4(c * (s * s * 0.75 + pow(s, 6.0) * 0.9) * a, 0.0); }      // 灯のにじみ
                if (k > 7.5) { float g = i.uv.w * 40.0, t = atan2(u.y, u.x), n = 0.13 * sin(t * 3.0 + g) + 0.09 * sin(t * 7.0 - g * 1.7), e = 1.0 - d + n - 0.28; float2 z = mul(float2x2(cos(g), -sin(g), sin(g), cos(g)), u) * 4.2 + g; float h = sin(z.x + 1.5 * sin(z.y * 0.7 + g)) * sin(z.y * 1.2 + 1.3 * sin(z.x * 0.8 - g)); e = min(e, 0.60 - h * 0.62 - (1.0 - a) * 0.85); float al = smoothstep(0.0, max(fwidth(e), 0.03), e) * smoothstep(0.0, 0.25, a) * 0.92; return float4(c * al, al); }      // 水の面の、あわのまだら（消える時は、穴があいていく）
                if (k > 5.5) { float y = u.y, wd = sqrt(saturate(1.0 - y * y)) * lerp(0.16, 1.0, smoothstep(-1.0, 0.45, y)), x = abs(u.x), al = smoothstep(0.0, max(fwidth(u.x), 0.04) * 1.5, wd - x) * a; c = lerp(c, float3(0.46, 0.80, 0.88), smoothstep(0.42, 0.80, x / max(wd, 0.02)) * (k > 6.5 ? 0.45 : 0.75)); return float4(c * al, al); }      // しずく・白いあわ（頭が丸く、尾が細い）
                float s2 = saturate(1.0 - d), m = s2 * s2 * (3.0 - 2.0 * s2) * a * smoothstep(0.0, 1.0, i.uv.w); return float4(c * m, m);      // 砂けむり
            }
            ENDHLSL
        }
    }
}

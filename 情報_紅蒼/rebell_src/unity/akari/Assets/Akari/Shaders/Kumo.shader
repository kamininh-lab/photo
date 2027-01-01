// 雲の板。立体の濃さから、6 つの向きの光と 3 つの見る角（下から・横から・上から）で描いた絵（geo/kumo2.py）を、日の向きでまぜる
Shader "Akari/Kumo"
{
    SubShader
    {
        Tags { "RenderPipeline" = "UniversalPipeline" "RenderType" = "Transparent" "Queue" = "Transparent" }
        Pass { Name "Main" Tags { "LightMode" = "UniversalForward" } Cull Off ZWrite Off Blend One OneMinusSrcAlpha HLSLPROGRAM
            #pragma target 3.5
            #pragma vertex Vert
            #pragma fragment Frag
            #include "Sora.hlsl"
            TEXTURE2D(_KumoA); SAMPLER(sampler_KumoA); TEXTURE2D(_KumoB); SAMPLER(sampler_KumoB); TEXTURE2D(_KumoC); SAMPLER(sampler_KumoC); TEXTURE2D(_KumoD); SAMPLER(sampler_KumoD);
            struct VI { float3 pos : POSITION; float4 nor : NORMAL; float4 col : COLOR; float4 uv : TEXCOORD0; }; struct VO { float4 cs : SV_POSITION; float3 p : TEXCOORD0; float4 uv : TEXCOORD1; float3 L : TEXCOORD2; nointerpolation float4 k : TEXCOORD3; nointerpolation float3 g : TEXCOORD4; nointerpolation float3 z : TEXCOORD5; };
            VO Vert(VI i)
            {
                VO o; o.p = i.pos; o.p.y -= Marumi(o.p); float3 F = normalize(_WorldSpaceCameraPos - i.pos), R = normalize(i.nor.xyz * 2.0 - 1.0), U = normalize(cross(F, R)); U *= sign(U.y + 0.001); float3 S = normalize(_Hi.xyz + float3(0.0, 0.02, 0.0)); o.L = float3(dot(S, R), dot(S, U), dot(S, F));
                float s = i.uv.z, ura = step(7.5, s); s -= ura * 8.0; if (ura > 0.5) o.L.x = -o.L.x; float e = clamp(i.uv.w, 0.0, 2.0), e0 = min(floor(e), 1.0), w = smoothstep(0.30, 0.70, e - e0); float2 c = float2(i.uv.x + fmod(s, 4.0), i.uv.y + floor(s / 4.0)); o.uv = float4(c.x / 4.0, (c.y + e0 * 2.0) / 6.0, i.uv.xy); o.k = float4(i.col.a, w, s * 0.37 + ura * 0.21, i.col.r); o.cs = TransformWorldToHClip(o.p);
                // はるかな雲の板が、描く遠さの終わり（120 km）で斜めに切れないように、奥行きだけを手前にとめる
                #if UNITY_REVERSED_Z
                o.cs.z = max(o.cs.z, o.cs.w * 1e-7);
                #else
                o.cs.z = min(o.cs.z, o.cs.w * 0.9999998);
                #endif
                o.g = SkyBase(normalize(float3(_Hi.x, 0.05, _Hi.z))); o.z = SkyBase(normalize(float3(_Hi.x * -0.25, 1.0, _Hi.z * -0.25))); return o;
            }
            float4 Frag(VO i) : SV_Target
            {
                // 底の線を、ゆるく波うたせる（まっすぐ切った板に見えないように）
                float2 u = i.uv.xy; float yure = SAMPLE_TEXTURE2D(_KumoD, sampler_KumoD, float2(i.uv.z * 0.55 + i.k.z, 0.31 + i.k.z * 0.7)).r + SAMPLE_TEXTURE2D(_KumoD, sampler_KumoD, float2(i.uv.z * 1.9 + i.k.z * 1.7, 0.63 + i.k.z)).r * 0.5 - 0.75; u.y += clamp(yure * 0.065 * (1.0 - smoothstep(0.26, 0.60, i.uv.w)), -i.uv.w * 0.9, 0.2) / 6.0;
                float a = SAMPLE_TEXTURE2D(_KumoC, sampler_KumoC, u).r; float3 A = SAMPLE_TEXTURE2D(_KumoA, sampler_KumoA, u).rgb, B = SAMPLE_TEXTURE2D(_KumoB, sampler_KumoB, u).rgb; float2 u2 = u + float2(0.0, 2.0 / 6.0); float a2 = SAMPLE_TEXTURE2D(_KumoC, sampler_KumoC, u2).r; float3 A2 = SAMPLE_TEXTURE2D(_KumoA, sampler_KumoA, u2).rgb, B2 = SAMPLE_TEXTURE2D(_KumoB, sampler_KumoB, u2).rgb;
                float w = i.k.y, wa = lerp(a, a2, w); w = saturate(w * a2 / max(wa, 0.001)); A = lerp(A, A2, w); B = lerp(B, B2, w); a = wa;
                // 近くでは、ふちを細かくほぐす
                float n = SAMPLE_TEXTURE2D(_KumoD, sampler_KumoD, i.uv.zw * float2(1.78, 1.0) * i.k.w * 12.0 + i.k.z).r; float soko = 1.0 - smoothstep(0.20, 0.46, i.uv.w); a = saturate((a - (1.0 - n) * (1.0 - a) * lerp(0.42, 0.95, soko)) * 1.04 - 0.02); float atsu = smoothstep(0.22, 0.92, a); a *= i.k.x; clip(a - 0.003);
                float3 L = i.L, q = L * L; float s = dot(q, float3(L.x > 0.0 ? A.r : B.r, L.y > 0.0 ? A.g : B.g, L.z > 0.0 ? A.b : B.b)); float ura = saturate(-L.z), s0 = s; s = lerp(s, s * lerp(0.62, 1.9, pow(ura, 10.0)), smoothstep(0.2, 0.8, ura)); s *= 0.92 + 0.16 * n;
                // こぶの丸み：右と左、上と下の光の差から、面の向きを読む。手前から日が当たる雲が、切りぬきのように平たくならない。くぼみ（どの向きの光もとどきにくい所）は暗い。うすいふちは、面を持たない霧なので、どの向きの光も同じに受ける（ふちだけ黒ずんで、切りぬきに見えないように）
                float aka = saturate(1.6 - 2.9 * _HiK.b / max(_HiK.r, 1e-4)); float2 gg = float2(A.r - B.r, A.g - B.g); gg *= 1.15 / sqrt(1.0 + 0.6 * dot(gg, gg)); float nl = saturate((dot(float3(gg, sqrt(saturate(1.0 - dot(gg, gg)))), L) + 0.12) / 1.12), ao = (0.34 + 0.66 * smoothstep(0.22, 1.0, (A.r + B.r + A.g + B.g) * 0.55)) * (0.70 + 0.30 * smoothstep(0.10, 0.55, A.g)); nl = lerp(0.62 * nl + lerp(0.22, 0.08, aka), nl, atsu); ao = lerp(0.92, ao, atsu); s *= lerp(1.0, (0.28 + 0.90 * nl * nl) * (0.34 + 0.66 * ao) * 1.16, smoothstep(0.15, 0.75, L.z));
                // 雲のかげの側へ回りこむ光は、何度も散って赤みを失う（かげが、赤い肉の色ではなく、藤色になる）。日が沈んだあと、東の空の雲は、空より暗い
                s = s * lerp(0.45 + 0.62 * s, 0.34 + 0.73 * s, aka); float lk = dot(_HiK.rgb, float3(0.30, 0.59, 0.11)); float3 hk = lerp(lk * lerp(float3(0.98, 1.0, 1.03), float3(1.10, 0.90, 1.16), aka), lerp(_HiK.rgb, lk * float3(1.05, 0.97, 1.02), 0.16 * aka), smoothstep(-0.08, 0.66, s)); float3 c = hk * smoothstep(-0.100, -0.030, _Hi.y) * s * 0.86 + (_AmU.rgb * (0.22 + 0.78 * A.g) * 0.74 + _AmS.rgb * (0.20 + 0.80 * B.g) * 1.15) * lerp(1.0, _AmS.w, 0.85) * lerp(1.0, ao, 0.8) * lerp(1.0, float3(0.73, 0.63, 0.72), aka); float3 v = i.p - _WorldSpaceCameraPos; c *= lerp(1.0, lerp(0.34, 1.0, dot(normalize(v.xz + 1e-3), normalize(_Hi.xz + 1e-4)) * 0.5 + 0.5), smoothstep(0.01, -0.07, _Hi.y)); 
                // 日が沈んで暗くなるころの雲：からだは、真上の空だけを受けた、濃い藍ねずみ。残照は地平の帯から横向きに来るので、その方を向いた こぶの面と、日の側の うすいふちだけが、桃色にそまる（弱い残照を全体にまぜると、赤茶の煙に見える）
                float tw = smoothstep(-0.030, -0.085, _Hi.y); if (tw > 0.0)
                {
                    float yoko = L.x > 0.0 ? A.r : B.r, f = saturate(yoko) * abs(L.x), m = pow(saturate(f * 1.15), 2.6) * smoothstep(0.15, 0.75, yoko) + pow(saturate(A.b), 2.0) * max(L.z, 0.0) * 0.55, fuchi = pow(saturate(B.b), 5.0) * max(-L.z, 0.0) * (1.0 - a) * 1.6;
                    float3 ao3 = lerp(i.z, dot(i.z, float3(0.30, 0.59, 0.11)) * float3(1.16, 1.0, 1.30), 0.50) * (0.66 + 0.50 * A.g * A.g) * lerp(0.74, 1.0, ao) * 2.30, momo = lerp(i.g, dot(i.g, float3(0.30, 0.59, 0.11)) * float3(1.50, 0.85, 1.22), 0.68);
                    // 残照からはなれた向きの雲は、もっと暮れると、桃色を失って、灰青にしずむ（暗い海の上で、茶色の岩に見えないように）
                    float oku = smoothstep(-0.080, -0.130, _Hi.y) * (1.0 - smoothstep(0.55, 0.92, dot(normalize(v.xz + 1e-3), normalize(_Hi.xz + 1e-4)) * 0.5 + 0.5)); momo = lerp(momo, dot(momo, float3(0.30, 0.59, 0.11)) * float3(0.98, 0.92, 1.16), 0.75 * oku) * lerp(1.0, 0.42, oku);
                    c = lerp(c, ao3 + momo * (m * lerp(0.42, 1.0, ao) + fuchi) * lerp(0.34, 0.13, smoothstep(-0.070, -0.140, _Hi.y)), tw);
                }
                a *= smoothstep(0.03, 0.30, Toru(v, length(v)).g); return float4(Dashi(Moya(c, i.p)) * a, a);
            }
            ENDHLSL }
    }
}

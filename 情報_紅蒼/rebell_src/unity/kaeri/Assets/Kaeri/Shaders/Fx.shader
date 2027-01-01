// 光・炎・けむり・弾・膜。毎コマ C#（Fx）が組み立てた 1 つの面を、まとめて描く。色の a = 0 なら足し算
Shader "Kaeri/Fx"
{
    Properties { [NoScaleOffset] _Boom ("Boom", 2D) = "black" {} [NoScaleOffset] _BoomA ("BoomA", 2D) = "black" {} [NoScaleOffset] _Kemu ("Smoke", 2D) = "black" {} [NoScaleOffset] _KemuA ("SmokeA", 2D) = "black" {} }
    SubShader
    {
        Tags { "RenderPipeline" = "UniversalPipeline" "RenderType" = "Transparent" "Queue" = "Transparent" }
        Pass
        {
            Name "Fx" Tags { "LightMode" = "UniversalForward" } Cull Off ZWrite Off ZTest LEqual Blend One OneMinusSrcAlpha
            HLSLPROGRAM
            #pragma target 3.5
            #pragma vertex Vert
            #pragma fragment Frag
            #include "Hikari.hlsl"
            TEXTURE2D(_Boom); SAMPLER(sampler_Boom); TEXTURE2D(_BoomA); SAMPLER(sampler_BoomA); TEXTURE2D(_Kemu); SAMPLER(sampler_Kemu); TEXTURE2D(_KemuA); SAMPLER(sampler_KemuA);
            struct A { float3 p : POSITION; float4 c : COLOR; float4 uv : TEXCOORD0; }; struct V { float4 cs : SV_POSITION; float4 c : TEXCOORD0; float4 uv : TEXCOORD1; float3 p : TEXCOORD2; };
            V Vert(A a) { V o; o.p = a.p; o.cs = TransformWorldToHClip(a.p); o.c = a.c; o.uv = a.uv; return o; }
            float2 Koma(float2 uv, float f, float n) { f = floor(f); float2 q = float2(fmod(f, n), n - 1.0 - floor(f / n)); return (q + clamp(uv, 0.01, 0.99)) / n; }
            float4 Frag(V i) : SV_Target
            {
                int k = (int)(i.uv.z + 0.5); float2 u = i.uv.xy, d = u * 2.0 - 1.0; float w = i.uv.w, r = length(d), a = 0.0, ds = distance(i.p, _WorldSpaceCameraPos), near = saturate((ds - 3.0) / 9.0); float3 c = i.c.rgb; float ca = i.c.a; float4 o = 0.0;
                if (k == 0) { a = saturate(1.0 - r); a = a * a * (0.35 + 0.65 * a) ; a += pow(saturate(1.0 - r * 1.0), 9.0) * 1.6; o = float4(c * a, 0.0); }
                else if (k == 1) { float e = saturate(1.0 - abs(d.y)); a = e * e * smoothstep(0.0, 0.12, u.x) * smoothstep(0.0, max(w, 0.01), 1.0 - u.x); o = float4(lerp(c, max(c, dot(c, 0.33)) * 1.3, e * e * e) * a * (1.0 + 2.0 * e * e * e), 0.0); }
                else if (k == 2)
                {
                    w += 0.004; float2 q = Koma(u, floor(w), 4.0); float al = SAMPLE_TEXTURE2D(_KemuA, sampler_KemuA, q).r; float3 t = SAMPLE_TEXTURE2D(_Kemu, sampler_Kemu, q).rgb / max(al, 0.08); float3 R = UNITY_MATRIX_V[0].xyz, U = UNITY_MATRIX_V[1].xyz, F = UNITY_MATRIX_V[2].xyz, L = _SunD.xyz; float lx = dot(L, R), ly = dot(L, U), lz = dot(L, F); float li = max(lx, 0.0) * t.r + max(-lx, 0.0) * (1.0 - t.r) * 0.7 + max(ly, 0.0) * t.g + max(-ly, 0.0) * (1.0 - t.g) * 0.7 + max(lz, 0.0) * t.b + max(-lz, 0.0) * 0.25;
                    a = al * ca * near; float3 s = c * (_SunC.rgb * li * 0.55 + lerp(_SoraD.rgb, _SoraU.rgb, t.g) * 1.1) + c * max(frac(w) - 0.01, 0.0) * float3(1.0, 0.30, 0.06) * 5.0 * (1.0 - t.g * 0.6); o = float4(Kasumu(s, i.p) * a, a);
                }
                else if (k == 3)
                {
                    float f = w * 35.0, x = frac(f); float2 q0 = Koma(u, f, 6.0), q1 = Koma(u, min(f + 1.0, 35.0), 6.0); float3 t = lerp(SAMPLE_TEXTURE2D(_Boom, sampler_Boom, q0).rgb, SAMPLE_TEXTURE2D(_Boom, sampler_Boom, q1).rgb, x); a = lerp(SAMPLE_TEXTURE2D(_BoomA, sampler_BoomA, q0).r, SAMPLE_TEXTURE2D(_BoomA, sampler_BoomA, q1).r, x); t = t * t * 12.0; t = pow(t, float3(1.05, 1.25, 1.6)) * c; float fa = smoothstep(1.0, 0.72, w); a *= fa * near; o = float4(t * a, a * ca);
                }
                else if (k == 4) { float e = exp(-pow((r - 0.86) / 0.045, 2.0)) + 0.35 * smoothstep(0.3, 0.86, r) * step(r, 0.86); o = float4(c * e, 0.0); }
                else if (k == 5) { float e = saturate(1.0 - abs(d.y)), n = SAMPLE_TEXTURE2D(_Noi, sampler_Noi, float2(u.x * w - _KasumiS.w * 3.0, u.y * 0.3)).g; a = pow(e, 5.0) * 7.0 + e * e * (0.5 + n); o = float4(lerp(c, 1.0, pow(e, 6.0) * 0.8) * a, 0.0); }
                else if (k == 6) { float2 h = d * 5.0, s = float2(1.0, 1.7320508), g1 = fmod(h + 50.0 * s, s) - s * 0.5, g2 = fmod(h + 50.0 * s + s * 0.5, s) - s * 0.5, g = dot(g1, g1) < dot(g2, g2) ? g1 : g2; g = abs(g); float e = max(dot(g, normalize(s)), g.x), rim = smoothstep(0.55, 0.98, r) * smoothstep(1.0, 0.97, r), ln = smoothstep(0.42, 0.5, e) * smoothstep(1.0, 0.6, r) * (0.3 + r); o = float4(c * (rim * 1.8 + ln * w + 0.06 * step(r, 1.0)), 0.0); }
                else if (k == 7) { float e = saturate(1.0 - abs(d.y) / (0.30 + 0.70 * smoothstep(0.0, 0.30, u.x))), n = SAMPLE_TEXTURE2D(_Noi, sampler_Noi, float2(u.x * 1.7 - _KasumiS.w * 6.0 + w, u.y * 0.5 + w)).g, x = 1.0 - u.x; a = smoothstep(0.0, 0.55, e * (0.55 + n) - (1.0 - x) * 0.62) * smoothstep(0.0, 0.05, u.x); float co = smoothstep(0.35, 1.0, e * x); float mx = max(c.r, max(c.g, c.b)); o = float4((lerp(c, lerp(c, float3(1.0, 0.95, 0.9) * 1.5, 0.35 + 0.65 * saturate(mx)) * min(1.0, mx), co * saturate(0.3 + mx)) * (1.0 + 5.0 * co * saturate(mx))) * a * x, 0.0); }
                else { a = saturate(1.0 - r); a = smoothstep(0.0, 0.5, a); o = float4(c * a * ca, a * ca); }
                float fo = _Kasumi.a > 0.0 ? exp(-max(ds - _KasumiS.x, 0.0) * _Kasumi.a * 0.55) : 1.0; if (k != 2) o *= fo; return o;
            }
            ENDHLSL
        }
    }
}

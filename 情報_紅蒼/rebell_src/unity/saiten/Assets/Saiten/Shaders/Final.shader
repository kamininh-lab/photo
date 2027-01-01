// 仕上げ：線画・ふちの光・明るい所のにじみ・四すみの暗さ。計算は rebell_src/stages/hiroba/kv.js の K.end と同じ
Shader "Hidden/Saiten/Final"
{
    Properties { [HideInInspector] _Src ("Source", 2D) = "black" {} }
    SubShader
    {
        Tags { "RenderPipeline" = "UniversalPipeline" }
        ZTest Always ZWrite Off Cull Off
        HLSLINCLUDE
        #pragma target 3.5
        #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Core.hlsl"
        TEXTURE2D(_Src); SAMPLER(sampler_Src); TEXTURE2D(_Glow); SAMPLER(sampler_Glow); TEXTURE2D_FLOAT(_IdT);
        float4 _Px, _Sz, _Ls, _Rl, _Rm, _Rc, _Fl, _Ad, _Gr, _Wa, _Rg;
        struct V { float4 cs : SV_POSITION; float2 uv : TEXCOORD0; };
        V Vert(uint id : SV_VertexID) { V o; o.cs = GetFullScreenTriangleVertexPosition(id); o.uv = GetFullScreenTriangleTexCoord(id); return o; }
        ENDHLSL

        Pass { Name "Down" HLSLPROGRAM
            #pragma vertex Vert
            #pragma fragment F
            float3 S(float2 uv, float2 d) { return clamp(SAMPLE_TEXTURE2D(_Src, sampler_Src, uv + d * _Px.xy).rgb, 0.0, 9.0); }
            float4 F(V i) : SV_Target
            {
                float2 u = i.uv; float3 c = S(u, 0.0) * 0.25 + (S(u, float2(-1, -1)) + S(u, float2(1, -1)) + S(u, float2(-1, 1)) + S(u, float2(1, 1))) * 0.125 + (S(u, float2(-2, 0)) + S(u, float2(2, 0)) + S(u, float2(0, -2)) + S(u, float2(0, 2))) * 0.0625;
                if (_Px.z > 0.0) { float l = max(c.r, max(c.g, c.b)), k = max(l - _Px.z, 0.0); c *= k * k / (k + 0.22) / max(l, 1e-4); } return float4(c, 1.0);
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

        HLSLINCLUDE
        float Hash2(float2 p) { return frac(sin(dot(p, float2(12.9898, 78.233))) * 43758.5453); }
        float4 Idn(float2 p) { return LOAD_TEXTURE2D(_IdT, int2(clamp(p * _Ls.z, 0.0, _Sz.zw - 1.0))); }
        // 部品の番号が変わる所に線。手前（または同じ奥ゆき）の側にだけ引く。輪かくの外の線は、ふくらませた面が受け持つ。髪の房どうしの線（_Ls.w）は、小さく写るときに薄くする
        float Ln1(float4 a, float2 p) { float4 b = Idn(p); return abs(b.r) > 0.5 && b.r != a.r && a.g <= b.g + 0.004 ? min(a.b, b.b) * (min(frac(abs(a.r)), frac(abs(b.r))) > 0.25 ? _Ls.w : 1.0) : 0.0; }
        float Ink(float2 p, float4 a)
        {
            float s = 0.0, r = _Ls.x, q = r * 0.55; float2 u = float2(r, 0.0), v = float2(r * 0.5, r * 0.866), w = float2(q * 0.866, q * 0.5), z = float2(0.0, q);
            s += Ln1(a, p + u) + Ln1(a, p - u) + Ln1(a, p + v) + Ln1(a, p - v) + Ln1(a, p + float2(-v.x, v.y)) + Ln1(a, p + float2(v.x, -v.y)); s *= 0.14;
            s += 0.26 * (Ln1(a, p + w) + Ln1(a, p - w) + Ln1(a, p + z) + Ln1(a, p - z) + Ln1(a, p + float2(-w.x, w.y)) + Ln1(a, p + float2(w.x, -w.y))); return min(s, 1.0);
        }
        // 向きをずらした 6 回ずつ（4 か所を合わせると 24 の向き）
        float Ink6(float2 p, float4 a, float o) { float c = cos(o), n = sin(o), r = _Ls.x, q = r * 0.55; float2 u = float2(c, n) * r, v = float2(c * 0.5 - n * 0.866, n * 0.5 + c * 0.866), w = v * r, x = (v - float2(c, n)) * r, y = v * q, z = (v - float2(c, n)) * q; return min(0.28 * (Ln1(a, p + u) + Ln1(a, p - w) + Ln1(a, p + x)) + 0.52 * (Ln1(a, p - float2(c, n) * q) + Ln1(a, p + y) + Ln1(a, p - z)), 1.0); }
        // 月の光のふち：左右の輪郭の内がわに、白いふちと、すみれ色のにじみ。幅は部品ごと（q.a。0.5 をこえる物は、奥ゆきの差でも光る）
        float Far(float4 q, float2 p) { float4 b = Idn(p); return (abs(b.r) < 0.5 && b.g > q.g) || (q.a > 0.5 && b.g > q.g + _Rm.w) ? 1.0 : 0.0; }
        void Moon(float2 p, float4 q, inout float sR, inout float sG)
        {
            float w = _Rl.z * (q.a > 0.5 ? q.a - 0.5 : q.a) * 5.0, u = _Rl.z * 0.45, e = 0.0, f = 0.0;
            [unroll] for (int i = 0; i < 3; i++) { float s = w * (0.92 + 0.08 * i); e += max(Far(q, p + _Rl.xy * s) * Far(q, p + _Rl.xy * (s + u)), Far(q, p + _Rm.xy * s) * Far(q, p + _Rm.xy * (s + u))) * 0.3334; }
            if (q.a <= 0.5)
            {
                float g = 0.0; [unroll] for (int j = 0; j < 2; j++) { float s = w * _Wa.x * (0.94 + 0.12 * j); g += Far(q, p + float2(0.0, s)) * Far(q, p + float2(0.0, s + u)) * 0.5; } e = max(e, g); e = smoothstep(0.2, 0.8, e);
                [unroll] for (int k = 0; k < 6; k++) { float s = w * (1.2 + 0.28 * k); f += max(Far(q, p + _Rl.xy * s), Far(q, p + _Rm.xy * s)) * 0.1667; }
            }
            sR += e; sG += f;
        }
        float3 Lines(float3 c, float2 px, bool fine)
        {
            float sI = 0.0, sR = 0.0, sG = 0.0, n = fine ? 4.0 : 1.0;
            [unroll] for (int j = 0; j < (fine ? 4 : 1); j++)
            {
                float2 p = px + (fine ? float2(j == 1 || j == 3 ? 0.25 : -0.25, j < 2 ? -0.25 : 0.25) : 0.0); float4 q = Idn(p);
                if (abs(q.r) > 0.5) { if (q.a > 0.0) Moon(p, q, sR, sG); sI += fine ? Ink6(p, q, j * 0.2618) : Ink(p, q); }
            }
            c = lerp(c, c * 0.35 + _Rg.rgb * 0.72, sG / n * _Rg.a * _Rl.w); c = lerp(c, _Rc.rgb, min(sR / n, 1.0) * _Rl.w); return lerp(c, c * c * 0.34, sI / n * _Ls.y);
        }
        // _Gr: x にじみの強さ, y 四すみの暗さ, z 色の濃さ, w 1 = 水のゆらぎ
        float4 Finish(float3 c, V i)
        {
            float2 d = i.uv - 0.5; c += SAMPLE_TEXTURE2D(_Glow, sampler_Glow, i.uv).rgb * _Gr.x; float l = dot(c, float3(0.30, 0.55, 0.15)); c = lerp(l, c, _Gr.z); c *= 1.0 - _Gr.y * smoothstep(0.35, 0.95, length(d * float2(1.25, 1.0)) * 1.25);
            c += _Ad.rgb * (1.0 - 0.45 * saturate(c)); c = lerp(c, _Fl.rgb, _Fl.a); float3 k = max(c - 0.96, 0.0); c = min(c, 0.96) + 0.04 * (1.0 - exp(-k / 0.04)); c += (Hash2(i.cs.xy) - 0.5) / 255.0; return float4(c, 1.0);
        }
        ENDHLSL

        Pass { Name "Plain" HLSLPROGRAM
            #pragma vertex Vert
            #pragma fragment F
            float4 F(V i) : SV_Target { return Finish(SAMPLE_TEXTURE2D(_Src, sampler_Src, i.uv).rgb, i); }
            ENDHLSL }
        Pass { Name "Lines" HLSLPROGRAM
            #pragma vertex Vert
            #pragma fragment F
            float4 F(V i) : SV_Target { return Finish(Lines(SAMPLE_TEXTURE2D(_Src, sampler_Src, i.uv).rgb, i.cs.xy, false), i); }
            ENDHLSL }
        Pass { Name "LinesFine" HLSLPROGRAM
            #pragma vertex Vert
            #pragma fragment F
            float4 F(V i) : SV_Target { return Finish(Lines(SAMPLE_TEXTURE2D(_Src, sampler_Src, i.uv).rgb, i.cs.xy, true), i); }
            ENDHLSL }
    }
}

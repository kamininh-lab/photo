// 0 = 背景に明かりをかける（明るさを 14 段にそろえ、間は市松のような点で混ぜる）。1 = 画面いっぱいに引きのばす
Shader "Siomati/Kasane"
{
    SubShader
    {
        Cull Off ZWrite Off ZTest Always Blend Off
        HLSLINCLUDE
        #pragma target 3.0
        #include "UnityCG.cginc"
        sampler2D _Sc, _Li, _Ou; float4 _Waku, _De;
        struct B { float4 p : SV_POSITION; float2 q : TEXCOORD0; };
        float2 Uv(float2 q)      // q は左上から。絵の紙の上下は、機械によってちがう
        {
            #if UNITY_UV_STARTS_AT_TOP
            return q;
            #else
            return float2(q.x, 1 - q.y);
            #endif
        }
        ENDHLSL
        Pass
        {
            HLSLPROGRAM
            #pragma vertex v
            #pragma fragment f
            B v(float4 a : POSITION) { B b; b.p = float4(a.x * 2 - 1, 1 - a.y * 2, 0.5, 1); b.q = a.xy; return b; }
            static const float M4[16] = { 0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5 };
            float4 f(B b) : SV_Target
            {
                float2 q = floor(b.q * _Waku.zw); int i = (int)fmod(q.y, 4) * 4 + (int)fmod(q.x, 4); float d = (M4[i] + 0.5) / 16; float4 u = float4(Uv(b.q), 0, 0); float3 s = tex2Dlod(_Sc, u).rgb, l = tex2Dlod(_Li, u).rgb; return float4(min(1, s * floor(l * 28 + d) / 14), 1);
            }
            ENDHLSL
        }
        Pass
        {
            HLSLPROGRAM
            #pragma vertex v
            #pragma fragment f
            B v(float4 a : POSITION)
            {
                B b; b.p = float4(a.x * 2 - 1, 1 - a.y * 2, 0.5, 1); b.q = a.xy;
                #if UNITY_UV_STARTS_AT_TOP
                b.p.y *= _ProjectionParams.x;
                #endif
                return b;
            }
            float4 f(B b) : SV_Target
            {
                float k = max(_De.z, 1); float2 x = b.q * _De.xy, t = floor(x), g = x - t, c = g - 0.5; float r = 0.5 - 0.5 / k; float2 h = (c - clamp(c, -r, r)) * k + 0.5; float3 o = tex2Dlod(_Ou, float4(Uv((t + h) / _De.xy), 0, 0)).rgb;
                if (_De.w > 0.5) { float a = abs(c.y) * 2, y = dot(o, float3(0.3, 0.59, 0.11)); o *= lerp(1 - 0.34 * a * a, 1, y * 0.5); float s = frac(b.p.x / 3); o *= 1.06 + 0.05 * float3(s < 0.34 ? 1 : -0.5, s >= 0.34 && s < 0.67 ? 1 : -0.5, s >= 0.67 ? 1 : -0.5); }
                return float4(o, 1);
            }
            ENDHLSL
        }
    }
}

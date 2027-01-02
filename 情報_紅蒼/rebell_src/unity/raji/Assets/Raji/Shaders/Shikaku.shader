// 四角ひとつひとつ。頂点の色 c = かける色、k.x = 光の足し、k.y = 白く光る、k.z = 絵の紙の番号
Shader "Raji/Shikaku"
{
    Properties { _T0 ("絵 0", 2D) = "white" {} _T1 ("絵 1", 2D) = "white" {} _T2 ("絵 2", 2D) = "white" {} _T3 ("地面", 2D) = "black" {} }
    SubShader
    {
        Tags { "Queue" = "Transparent" "RenderType" = "Transparent" }
        Pass
        {
            Cull Off ZWrite Off ZTest Always Blend One OneMinusSrcAlpha
            HLSLPROGRAM
            #pragma vertex v
            #pragma fragment f
            #pragma target 3.0
            #include "UnityCG.cginc"
            sampler2D _T0, _T1, _T2, _T3; float4 _Waku;
            struct A { float4 p : POSITION; float4 c : COLOR; float2 u : TEXCOORD0; float4 k : TEXCOORD1; };
            struct B { float4 p : SV_POSITION; float4 c : COLOR0; float2 u : TEXCOORD0; float3 k : TEXCOORD1; };
            B v(A a) { B b; b.p = float4(a.p.x * _Waku.x - 1, 1 - a.p.y * _Waku.y, 0.5, 1); b.c = a.c; b.u = float2(a.u.x, 1 - a.u.y); b.k = float3(a.k.xy, a.k.z * 255); return b; }
            float4 f(B b) : SV_Target
            {
                float4 s0 = tex2Dlod(_T0, float4(b.u, 0, 0)), s1 = tex2Dlod(_T1, float4(b.u, 0, 0)), s2 = tex2Dlod(_T2, float4(b.u, 0, 0)), s3 = tex2Dlod(_T3, float4(b.u, 0, 0)), t = b.k.z > 2.5 ? s3 : b.k.z > 1.5 ? s2 : b.k.z > 0.5 ? s1 : s0; float3 c = lerp(t.rgb * b.c.rgb, 1, b.k.y); float a = t.a * b.c.a; return float4(c * a, a * (1 - b.k.x));
            }
            ENDHLSL
        }
    }
}

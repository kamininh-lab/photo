Shader "Hama/Shikaku"
{
    SubShader
    {
        Pass
        {
            Name "Ji" Cull Off ZWrite Off ZTest Always Blend One OneMinusSrcAlpha
            HLSLPROGRAM
            #pragma target 3.5
            #pragma vertex v
            #pragma fragment f
            Texture2D _Bu; SamplerState sampler_Bu; Texture2D _Hi; SamplerState sampler_Hi; float4 _Waku; float4 _Kazu;
            struct A { float3 p : POSITION; float4 n : NORMAL; float4 c : COLOR; float2 u : TEXCOORD0; float4 k : TEXCOORD1; };
            struct B { float4 p : SV_POSITION; float4 c : TEXCOORD0; float2 u : TEXCOORD1; float3 k : TEXCOORD2; };
            B v(A a) { B b; b.p = float4(a.p.x * _Waku.x - 1, 1 - a.p.y * _Waku.y, 0.5, 1); b.c = a.c; b.u = float2(a.u.x, 1 - a.u.y); b.k = float3(a.k.xy, a.k.z * 255); return b; }
            float4 f(B b) : SV_Target
            {
                float2 s0 = float2(2048, _Kazu.y), s2 = _Kazu.zw; float4 t = b.k.z > 1.5 ? _Hi.SampleLevel(sampler_Hi, (floor(b.u * s2) + 0.5) / s2, 0) : _Bu.SampleLevel(sampler_Bu, (floor(b.u * s0) + 0.5) / s0, 0); float3 c = lerp(t.rgb * b.c.rgb, float3(1, 1, 1), b.k.y); float a = t.a * b.c.a; return float4(c * a, a * (1 - b.k.x));
            }
            ENDHLSL
        }
    }
}

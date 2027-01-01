// 光・けむり・水しぶき・チョークの線。毎コマ C#（Batch）が組み立てた 1 つの面を、まとめて描く。色の a = 0 なら足し算、1 なら重ねぬり
Shader "Saiten/Fx"
{
    Properties { [NoScaleOffset] _Tex ("Picture", 2D) = "white" {} _Src ("Src", Float) = 1 _Dst ("Dst", Float) = 10 _Bias ("Bias", Float) = 0 }
    SubShader
    {
        Tags { "RenderPipeline" = "UniversalPipeline" "RenderType" = "Transparent" "Queue" = "Transparent" }
        Pass
        {
            Name "Fx" Tags { "LightMode" = "UniversalForward" } Cull Off ZWrite Off ZTest LEqual Blend [_Src] [_Dst] Offset [_Bias], [_Bias]
            HLSLPROGRAM
            #pragma target 3.5
            #pragma vertex Vert
            #pragma fragment Frag
            #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Core.hlsl"
            #include "Yoru.hlsl"
            TEXTURE2D(_Tex); SAMPLER(sampler_Tex);
            struct A { float3 p : POSITION; half4 c : COLOR; float3 uv : TEXCOORD0; }; struct V { float4 cs : SV_POSITION; half4 c : TEXCOORD0; float3 uv : TEXCOORD1; float3 p : TEXCOORD2; };
            V Vert(A a) { V o; o.p = a.p; o.cs = TransformWorldToHClip(a.p); o.c = a.c; o.uv = a.uv; return o; }
            float4 Frag(V i) : SV_Target
            {
                half4 t = SAMPLE_TEXTURE2D(_Tex, sampler_Tex, i.uv.xy); float d = length(i.p - _WorldSpaceCameraPos), f = exp(-max(d - _KasumiS.x, 0.0) * _Kasumi.a * 0.6); float m = t.a * f; float3 c = t.rgb * i.c.rgb * (i.uv.z * m); return float4(c, m * i.c.a);
            }
            ENDHLSL
        }
        // 水にうつる光
        Pass
        {
            Name "Mirror" Tags { "LightMode" = "SaitenMirrorFx" } Cull Off ZWrite Off ZTest LEqual Blend [_Src] [_Dst]
            HLSLPROGRAM
            #pragma target 3.5
            #pragma vertex MV
            #pragma fragment MF
            #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Core.hlsl"
            TEXTURE2D(_Tex); SAMPLER(sampler_Tex); float4 _KasumiS;
            struct A { float3 p : POSITION; half4 c : COLOR; float3 uv : TEXCOORD0; }; struct V { float4 cs : SV_POSITION; half4 c : TEXCOORD0; float3 uv : TEXCOORD1; float y : TEXCOORD2; };
            V MV(A a) { V o; float3 q = a.p; o.y = q.y - _KasumiS.w; q.y = 2.0 * _KasumiS.w - q.y; o.cs = TransformWorldToHClip(q); o.c = a.c; o.uv = a.uv; return o; }
            float4 MF(V i) : SV_Target { clip(i.y - 0.10); half4 t = SAMPLE_TEXTURE2D(_Tex, sampler_Tex, i.uv.xy); float3 c = t.rgb * i.c.rgb * (i.uv.z * t.a); return float4(c, max(t.a * i.c.a, max(c.r, max(c.g, c.b)))); }
            ENDHLSL
        }
    }
}

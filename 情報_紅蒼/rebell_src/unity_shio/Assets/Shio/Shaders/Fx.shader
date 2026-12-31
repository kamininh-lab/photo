// 光・けむり・札・花びら。毎コマ C# が組み立てた 1 つの面を、まとめて描く
//   _Solid 0 光とけむり（a = 0 なら足し算、1 なら重ねぬり） 1 紙（札・木札：うらおもてあり、奥ゆきを書く）
Shader "Shio/Fx"
{
    Properties { [NoScaleOffset] _Tex ("Picture", 2D) = "white" {} _Solid ("Solid", Float) = 0 _Src ("Src", Float) = 1 _Dst ("Dst", Float) = 10 _Zw ("ZWrite", Float) = 0 _Zt ("ZTest", Float) = 4 _Bias ("Bias", Float) = 0 }
    SubShader
    {
        Tags { "RenderPipeline" = "UniversalPipeline" "RenderType" = "Transparent" "Queue" = "Transparent" }
        Pass
        {
            Name "Fx" Tags { "LightMode" = "UniversalForward" } Cull Off ZWrite [_Zw] ZTest [_Zt] Blend [_Src] [_Dst] Offset [_Bias], [_Bias]
            HLSLPROGRAM
            #pragma target 3.5
            #pragma vertex Vert
            #pragma fragment Frag
            #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Core.hlsl"
            #include "Night.hlsl"
            TEXTURE2D(_Tex); SAMPLER(sampler_Tex); float _Solid;
            struct A { float3 p : POSITION; half4 c : COLOR; float3 uv : TEXCOORD0; }; struct V { float4 cs : SV_POSITION; half4 c : TEXCOORD0; float3 uv : TEXCOORD1; float3 p : TEXCOORD2; };
            V Vert(A a) { V o; o.p = a.p; o.cs = TransformWorldToHClip(a.p); o.c = a.c; o.uv = a.uv; return o; }
            float4 Frag(V i) : SV_Target
            {
                half4 t = SAMPLE_TEXTURE2D(_Tex, sampler_Tex, i.uv.xy); if (_Solid > 0.5) { clip(t.a * i.c.a - 0.45); return float4(NightFog(t.rgb * i.c.rgb * i.uv.z, i.p), 1); }
                float d = length(i.p - _WorldSpaceCameraPos), f = exp(-max(d - _NightSet.x, 0) * _NightFog.a * 0.6); float m = t.a * f; float3 c = t.rgb * i.c.rgb * (i.uv.z * m); return float4(c, m * i.c.a);
            }
            ENDHLSL
        }
        // 水にうつる光
        Pass
        {
            Name "Mirror" Tags { "LightMode" = "ShioMirrorFx" } Cull Off ZWrite [_Zw] ZTest LEqual Blend [_Src] [_Dst]
            HLSLPROGRAM
            #pragma target 3.5
            #pragma vertex MV
            #pragma fragment MF
            #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Core.hlsl"
            TEXTURE2D(_Tex); SAMPLER(sampler_Tex); float _Solid; float4 _MirP;
            struct A { float3 p : POSITION; half4 c : COLOR; float3 uv : TEXCOORD0; }; struct V { float4 cs : SV_POSITION; half4 c : TEXCOORD0; float3 uv : TEXCOORD1; float y : TEXCOORD2; };
            V MV(A a) { V o; float3 q = a.p; o.y = q.y - _MirP.x; q.y = 2.0 * _MirP.x - q.y; o.cs = TransformWorldToHClip(q); o.c = a.c; o.uv = a.uv; return o; }
            float4 MF(V i) : SV_Target { clip(i.y - 0.10); half4 t = SAMPLE_TEXTURE2D(_Tex, sampler_Tex, i.uv.xy); if (_Solid > 0.5) { clip(t.a * i.c.a - 0.45); return float4(t.rgb * i.c.rgb * i.uv.z, 1); } float3 c = t.rgb * i.c.rgb * (i.uv.z * t.a); return float4(c, max(t.a * i.c.a, max(c.r, max(c.g, c.b)))); }
            ENDHLSL
        }
        // 紙（顔の紙・手の札）は、うしろの人の線画をかくす。線画の絵に「人ではない物」として書く（HeroFeature.cs の OCC）
        Pass
        {
            Name "Occ" Tags { "LightMode" = "ShioOcc" } Cull Off ZWrite On ZTest LEqual
            HLSLPROGRAM
            #pragma target 3.5
            #pragma vertex OV
            #pragma fragment OF
            #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Core.hlsl"
            TEXTURE2D(_Tex); SAMPLER(sampler_Tex); float _Solid; float4 _Dr;
            struct A { float3 p : POSITION; half4 c : COLOR; float3 uv : TEXCOORD0; }; struct O { float4 cs : SV_POSITION; float3 p : TEXCOORD0; float3 uv : TEXCOORD1; };
            O OV(A a) { O o; o.p = a.p; o.cs = TransformWorldToHClip(a.p); o.uv = float3(a.uv.xy, a.c.a); return o; }
            float4 OF(O i) : SV_Target { clip(SAMPLE_TEXTURE2D(_Tex, sampler_Tex, i.uv.xy).a * i.uv.z - 0.45); return float4(0, dot(_Dr, float4(i.p, 1)), 0, 0); }
            ENDHLSL
        }
    }
}

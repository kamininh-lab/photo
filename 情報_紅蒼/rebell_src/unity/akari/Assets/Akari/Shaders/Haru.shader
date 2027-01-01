// 地面の写真の札を、大きな絵の 1 ますへ写すだけの塗り（Jimen.cs）
Shader "Hidden/Akari/Haru"
{
    Properties { [HideInInspector] _Src ("Source", 2D) = "black" {} }
    SubShader
    {
        Tags { "RenderPipeline" = "UniversalPipeline" }
        ZTest Always ZWrite Off Cull Off
        Pass { Name "Haru" HLSLPROGRAM
            #pragma target 3.5
            #pragma vertex Vert
            #pragma fragment Frag
            #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Core.hlsl"
            TEXTURE2D(_Src); SAMPLER(sampler_Src); struct V { float4 cs : SV_POSITION; float2 uv : TEXCOORD0; };
            V Vert(uint id : SV_VertexID) { V o; o.cs = GetFullScreenTriangleVertexPosition(id); o.uv = GetFullScreenTriangleTexCoord(id); return o; }
            float4 Frag(V i) : SV_Target { return SAMPLE_TEXTURE2D_LOD(_Src, sampler_Src, i.uv, 0); }
            ENDHLSL }
    }
}

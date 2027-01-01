// 帝国の巨大騎兵「試作一号」の鋼・機械・紅い繊維・鎖・布・紋
Shader "Saiten/Tetsu"
{
    Properties { _Tex ("Mon", 2D) = "black" {} _Kyo ("Kyo", Vector) = (0, 1, 1, 0) _Kyo2 ("Kyo2", Vector) = (0, 0, 0, 0) }
    SubShader
    {
        Tags { "RenderPipeline" = "UniversalPipeline" "RenderType" = "Opaque" "Queue" = "Geometry" }
        HLSLINCLUDE
        #pragma target 3.5
        #include "Tetsu.hlsl"
        ENDHLSL
        Pass { Name "Stage" Tags { "LightMode" = "UniversalForward" } Cull Back ZWrite On HLSLPROGRAM
            #pragma vertex Vert
            #pragma fragment Frag
            ENDHLSL }
        Pass { Name "Line" Tags { "LightMode" = "SRPDefaultUnlit" } Cull Front ZWrite On HLSLPROGRAM
            #pragma vertex VertL
            #pragma fragment FragL
            ENDHLSL }
        // 影の絵（HeroFeature が、部品をじかに描く）
        Pass { Name "Shadow" Tags { "LightMode" = "SaitenShadow" } Cull Off ZWrite On ColorMask 0 HLSLPROGRAM
            #pragma vertex VertS
            #pragma fragment FragS
            float4x4 _KageVP; struct S { float4 cs : SV_POSITION; }; S VertS(A a) { S o; o.cs = mul(_KageVP, float4(Yure(TransformObjectToWorld(a.p), a.k.x, a.uv.z), 1.0)); return o; } float4 FragS(S i) : SV_Target { return 0; }
            ENDHLSL }
        Pass { Name "Occ" Tags { "LightMode" = "SaitenOcc" } Cull Back ZWrite On HLSLPROGRAM
            #pragma vertex Vert
            #pragma fragment FragO
            ENDHLSL }
        Pass { Name "Mirror" Tags { "LightMode" = "SaitenMirror" } Cull Off ZWrite On HLSLPROGRAM
            #pragma vertex VertM
            #pragma fragment FragMirror
            ENDHLSL }
    }
}

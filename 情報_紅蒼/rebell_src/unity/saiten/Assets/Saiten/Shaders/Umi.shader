// 与論の西の浅瀬と、夜空
Shader "Saiten/Umi"
{
    Properties { _Mode ("Mode", Float) = 0 [Enum(UnityEngine.Rendering.CullMode)] _Cull ("Cull", Float) = 2 }
    SubShader
    {
        Tags { "RenderPipeline" = "UniversalPipeline" "RenderType" = "Opaque" "Queue" = "Geometry" }
        HLSLINCLUDE
        #pragma target 3.5
        #include "Umi.hlsl"
        ENDHLSL
        Pass { Name "Stage" Tags { "LightMode" = "UniversalForward" } Cull [_Cull] ZWrite On HLSLPROGRAM
            #pragma vertex Vert
            #pragma fragment Frag
            ENDHLSL }
        Pass { Name "Occ" Tags { "LightMode" = "SaitenOcc" } Cull [_Cull] ZWrite On HLSLPROGRAM
            #pragma vertex Vert
            #pragma fragment FragO
            ENDHLSL }
        Pass { Name "Mirror" Tags { "LightMode" = "SaitenMirror" } Cull Off ZWrite On HLSLPROGRAM
            #pragma vertex VertM
            #pragma fragment FragMirror
            ENDHLSL }
    }
}

Shader "Akari/Shima"
{
    SubShader
    {
        Tags { "RenderPipeline" = "UniversalPipeline" "RenderType" = "Opaque" "Queue" = "Geometry" }
        Pass { Name "Main" Tags { "LightMode" = "UniversalForward" } Cull Off ZWrite On HLSLPROGRAM
            #pragma target 3.5
            #pragma vertex Vert
            #pragma fragment Frag
            #include "Shima.hlsl"
            ENDHLSL }
    }
}

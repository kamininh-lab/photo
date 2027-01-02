// はるかな森（1.4〜3.6 km）。1 枚の板に木を 4 本ならべて、山の斜面にそわせる。木の立て方と塗りは Ki.hlsl と同じ
Shader "Akari/KiTo"
{
    SubShader
    {
        Tags { "RenderPipeline" = "UniversalPipeline" "RenderType" = "TransparentCutout" "Queue" = "Geometry+2" }
        Pass { Name "Main" Tags { "LightMode" = "UniversalForward" } Cull Off ZWrite On AlphaToMask On HLSLPROGRAM
            #pragma target 3.5
            #pragma vertex Vert
            #pragma fragment Frag
            #define RETSU
            #include "Ki.hlsl"
            ENDHLSL }
    }
}

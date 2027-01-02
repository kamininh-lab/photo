// 近くの木。Blender で葉の一枚ずつから組んだ 8 本（椎の仲間 5・浜のヤシ・琉球松・ヒカゲヘゴ）を、4 つの見おろす角と 6 つの光で描いた絵を、見る人へ向けた板で立てる。
// 格子の上の番地が、見る人について回る。高さ・森の場所・葉の色は、本物の標高と空中写真から取る
Shader "Akari/Ki"
{
    SubShader
    {
        Tags { "RenderPipeline" = "UniversalPipeline" "RenderType" = "TransparentCutout" "Queue" = "Geometry+2" }
        Pass { Name "Main" Tags { "LightMode" = "UniversalForward" } Cull Off ZWrite On AlphaToMask On HLSLPROGRAM
            #pragma target 3.5
            #pragma vertex Vert
            #pragma fragment Frag
            #include "Ki.hlsl"
            ENDHLSL }
        Pass { Name "Kage" Tags { "LightMode" = "AkariKage" } Cull Off ZWrite On ColorMask 0 HLSLPROGRAM
            #pragma target 3.5
            #pragma vertex VertK
            #pragma fragment FragK
            #include "Ki.hlsl"
            ENDHLSL }
    }
}

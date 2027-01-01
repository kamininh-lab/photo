// 紅と蒼（セルルック）。描く順番と、どの絵へ描くかは HeroFeature.cs が決める。計算は HeroCore.hlsl。しるし（Stencil 8）は、竜宮の幻の線を、二人とカメのうしろに見せるため
Shader "Saiten/Hero"
{
    Properties
    {
        [NoScaleOffset] _Tex ("Picture", 2D) = "white" {}
        _Kind ("Kind (0 cloth 1 skin 2 hair 3 gold 4 gloss 6 silver 7 leather 8 blade)", Float) = 0
        _Face ("Face (1 drawing 2 head skin)", Float) = 0
        _NoSh ("No received shadow", Float) = 0
    }
    SubShader
    {
        Tags { "RenderPipeline" = "UniversalPipeline" "RenderType" = "Opaque" "Queue" = "Geometry" }
        HLSLINCLUDE
        #pragma target 3.5
        #include "HeroCore.hlsl"
        ENDHLSL

        Pass { Name "Body"  Tags { "LightMode" = "SaitenBody" }  Cull Back ZWrite On ZTest LEqual Stencil { Ref 8 Pass Replace } HLSLPROGRAM
            #pragma vertex BodyV
            #pragma fragment BodyF
            ENDHLSL }
        Pass { Name "Line"  Tags { "LightMode" = "SaitenLine" }  Cull Back ZWrite On ZTest LEqual Stencil { Ref 8 Pass Replace } HLSLPROGRAM
            #pragma vertex LineV
            #pragma fragment LineF
            ENDHLSL }
        Pass { Name "Depth" Tags { "LightMode" = "SaitenDepth" } Cull Off ZWrite On ZTest LEqual ColorMask 0 Offset 1.5, 2 HLSLPROGRAM
            #pragma vertex DepthV
            #pragma fragment DepthF
            ENDHLSL }
        Pass { Name "Id"    Tags { "LightMode" = "SaitenId" }    Cull Back ZWrite On ZTest LEqual HLSLPROGRAM
            #pragma vertex IdV
            #pragma fragment IdF
            ENDHLSL }
        Pass { Name "Over"  Tags { "LightMode" = "SaitenOver" }  Cull Back ZWrite Off ZTest LEqual Blend One OneMinusSrcAlpha HLSLPROGRAM
            #pragma vertex BodyV
            #pragma fragment OverF
            ENDHLSL }
        Pass { Name "Mirror" Tags { "LightMode" = "SaitenMirrorHero" } Cull Front ZWrite On ZTest LEqual HLSLPROGRAM
            #pragma vertex MirrorV
            #pragma fragment MirrorF
            ENDHLSL }
    }
}

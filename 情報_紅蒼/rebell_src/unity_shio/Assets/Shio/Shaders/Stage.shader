// 潮が引いた夜の、月の塔。石・貝・空・島の影・花。色も模様も、式から作る（絵のファイルは使わない）
//   _Mode 0 石 2 空 4 花と葉 5 青い月 6 島の影（1 水面・3 滝・4 帳は、すきとおるので StageClear.shader）
//   点の色 rgb = 石の色、a = ぬれ・こけの分。uv = 模様の場所（m）、uv1.x = 模様の種類（0 なし 1 石積み 2 床の輪 3 貝 4 頂の花びら 5 月の足場 6 鏡 7 泉）、uv1.y = 光る強さ、uv1.z = ゆれ・個体の種
Shader "Shio/Stage"
{
    Properties { _Mode ("Mode", Float) = 0 _Veil ("Veil", Float) = 0 _Kake ("Kake", Float) = 0 [Enum(UnityEngine.Rendering.CullMode)] _Cull ("Cull", Float) = 2 }
    SubShader
    {
        Tags { "RenderPipeline" = "UniversalPipeline" "RenderType" = "Opaque" "Queue" = "Geometry" }
        HLSLINCLUDE
        #pragma target 3.5
        #include "Stage.hlsl"
        ENDHLSL
        Pass { Name "Stage" Tags { "LightMode" = "UniversalForward" } Cull [_Cull] ZWrite On HLSLPROGRAM
            #pragma vertex Vert
            #pragma fragment Frag
            ENDHLSL }
        // 線画（主人公の輪かく）の前をふさぐ物として、奥ゆきだけを写す
        Pass { Name "Occ" Tags { "LightMode" = "ShioOcc" } Cull [_Cull] ZWrite On HLSLPROGRAM
            #pragma vertex Vert
            #pragma fragment OF
            float4 _Dr; float4 OF(V i) : SV_Target { if (_Mode > 1.5) discard; if (_Veil > 0.004) Door(i.cs, _Veil); Sukasu(i.p, i.n, i.cs, i.k.x); return float4(0, dot(_Dr, float4(i.p, 1)), 0, 0); }
            ENDHLSL }
        // 水にうつる、さかさの姿
        Pass { Name "Mirror" Tags { "LightMode" = "ShioMirror" } Cull Off ZWrite On HLSLPROGRAM
            #pragma vertex VertM
            #pragma fragment FragMirror
            ENDHLSL }
    }
}

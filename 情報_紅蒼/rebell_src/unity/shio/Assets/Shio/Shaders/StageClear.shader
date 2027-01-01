// 水面・滝・月の帳（すきとおる物）。_Mode 1 水面 3 滝 4 帳。式は Stage.hlsl
Shader "Shio/StageClear"
{
    Properties { _Mode ("Mode", Float) = 1 _Veil ("Veil", Float) = 0 }
    SubShader
    {
        Tags { "RenderPipeline" = "UniversalPipeline" "RenderType" = "Transparent" "Queue" = "Transparent" }
        HLSLINCLUDE
        #pragma target 3.5
        #include "Stage.hlsl"
        ENDHLSL
        Pass { Name "Clear" Tags { "LightMode" = "UniversalForward" } Cull Off ZWrite Off Blend SrcAlpha OneMinusSrcAlpha HLSLPROGRAM
            #pragma vertex Vert
            #pragma fragment FragT
            ENDHLSL }
        Pass { Name "Mirror" Tags { "LightMode" = "ShioMirrorFx" } Cull Off ZWrite Off Blend SrcAlpha OneMinusSrcAlpha HLSLPROGRAM
            #pragma vertex VertM
            #pragma fragment MF
            float4 MF(V i) : SV_Target { if (_Mode < 1.5) discard; clip(i.p.y - _MirP.x - 0.03); return _Mode < 3.5 ? Falls(i) : Tobari(i); }
            ENDHLSL }
    }
}

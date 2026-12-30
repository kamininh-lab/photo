// むかしの竜宮の幻：光の線と、うすい光の面。下から上へ現れて、ゆらいで消える
Shader "Ryugu/Mirage"
{
    Properties { _K ("Strength", Range(0, 2)) = 0 _Rise ("Shown up to this height (m)", Float) = 0 }
    SubShader
    {
        Tags { "RenderPipeline" = "UniversalPipeline" "RenderType" = "Transparent" "Queue" = "Transparent+10" }
        Pass
        {
            Tags { "LightMode" = "UniversalForward" } Blend One One ZWrite Off ZTest Always Cull Off Stencil { Ref 8 Comp NotEqual }
            HLSLPROGRAM
            #pragma target 3.5
            #pragma vertex V
            #pragma fragment F
            #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Core.hlsl"
            #include "Sea.hlsl"
            CBUFFER_START(UnityPerMaterial) float _K, _Rise; CBUFFER_END
            struct A { float3 pos : POSITION; float4 col : COLOR; };
            struct O { float4 cs : SV_POSITION; float4 col : TEXCOORD0; float3 k : TEXCOORD1; };
            O V(A i) { O o; float t = _SeaOn.z; float3 p = i.pos; p.xz += float2(sin(p.y * 0.8 + t * 1.3), cos(p.y * 0.7 + t * 1.1)) * 0.05; float3 w = TransformObjectToWorld(p); o.cs = TransformWorldToHClip(w); o.col = i.col; o.k = float3(i.pos.y, distance(w, _WorldSpaceCameraPos), sin(i.pos.x * 0.6 + t * 2.0) * 0.5 + 0.5); return o; }
            float4 F(O i) : SV_Target { float up = _Rise - i.k.x, on = saturate(up * 0.7), edge = exp(-abs(up) * 1.6); return float4(i.col.rgb * i.col.a * _K * (on * (0.86 + 0.14 * i.k.z) + edge * 1.6) * exp(-max(i.k.y - 12.0, 0.0) * 0.012), 0.0); }
            ENDHLSL
        }
    }
}

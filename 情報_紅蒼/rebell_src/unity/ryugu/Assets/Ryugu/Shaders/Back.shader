// いちばん奥の水の色（空のかわり）。見る人を包む箱を、いちばん奥に描く
Shader "Ryugu/Back"
{
    SubShader
    {
        Tags { "RenderPipeline" = "UniversalPipeline" "Queue" = "Geometry+500" "RenderType" = "Opaque" }
        Pass
        {
            Tags { "LightMode" = "UniversalForward" } Cull Off ZWrite Off ZTest LEqual
            HLSLPROGRAM
            #pragma target 3.5
            #pragma vertex V
            #pragma fragment F
            #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Core.hlsl"
            #include "Sea.hlsl"
            struct O { float4 cs : SV_POSITION; float3 d : TEXCOORD0; };
            O V(float3 pos : POSITION) { O o; float3 w = _WorldSpaceCameraPos + pos * 400.0; o.cs = TransformWorldToHClip(w);
                #if UNITY_REVERSED_Z
                o.cs.z = 1e-6 * o.cs.w;
                #else
                o.cs.z = 0.99999 * o.cs.w;
                #endif
                o.d = pos; return o; }
            float4 F(O i) : SV_Target { return float4(SeaBack(normalize(i.d)), 1.0); }
            ENDHLSL
        }
    }
}

// 上からさす光の柱。うすい板を、明るさを足して重ねる
Shader "Ryugu/Shaft"
{
    Properties { _Col ("Colour", Color) = (1.0, 0.96, 0.78, 1) _K ("Strength", Float) = 0.20 }
    SubShader
    {
        Tags { "RenderPipeline" = "UniversalPipeline" "RenderType" = "Transparent" "Queue" = "Transparent-10" }
        Pass
        {
            Tags { "LightMode" = "UniversalForward" } Cull Off ZWrite Off Blend One One
            HLSLPROGRAM
            #pragma target 3.5
            #pragma vertex V
            #pragma fragment F
            #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Core.hlsl"
            #include "Sea.hlsl"
            CBUFFER_START(UnityPerMaterial) float4 _Col; float _K; CBUFFER_END
            // pos = 柱の頭のまん中（見る人のまわり 72 m でくり返す）, uv = (左右 −1〜1, 上 0 → 下 1), t = (幅, 長さ, ずれ)
            struct A { float3 pos : POSITION; float2 uv : TEXCOORD0; float3 t : TEXCOORD1; };
            struct O { float4 cs : SV_POSITION; float2 uv : TEXCOORD0; float3 k : TEXCOORD1; };
            O V(A i)
            {
                O o; const float S = 72.0; float3 cam = _WorldSpaceCameraPos, top = float3(cam.x + (frac((i.pos.x - cam.x) / S) - 0.5) * S, min(_SeaOn.y, cam.y + 24.0), cam.z + (frac((i.pos.z - cam.z) / S) - 0.5) * S), ax = -normalize(_SeaSun.xyz), p = top + ax * (i.t.y * i.uv.y), toC = _WorldSpaceCameraPos - top, side = normalize(cross(ax, toC)); p += side * i.uv.x * i.t.x * (0.7 + 0.6 * i.uv.y); o.cs = TransformWorldToHClip(p); o.uv = i.uv;
                float t = _SeaOn.z, f = 0.55 + 0.45 * sin(t * 0.37 + i.t.z * 6.28) * sin(t * 0.23 + i.t.z * 17.0), near = smoothstep(2.0, 9.0, distance(p, _WorldSpaceCameraPos)), far = exp(-distance(p, _WorldSpaceCameraPos) * _SeaMid.a * 0.8); far *= smoothstep(0.49, 0.36, length((top.xz - cam.xz) / S)) * _SeaOn.x; o.k = float3(f * near * far * _SeaTop.a, i.t.z, saturate((_SeaOn.y - cam.y - 24.0) / 4.0)); return o;
            }
            float4 F(O i) : SV_Target { float x = abs(i.uv.x), a = (1.0 - x * x) * (1.0 - x * x), s = 0.65 + 0.35 * sin(i.uv.x * 9.0 + i.k.y * 40.0 + _SeaOn.z * 0.5) * sin(i.uv.x * 23.0 - _SeaOn.z * 0.31 + i.k.y * 11.0), e = smoothstep(0.0, 0.06 + 0.34 * i.k.z, i.uv.y) * pow(max(1.0 - i.uv.y, 0.0), 1.4); return float4(_Col.rgb * _SeaLit.rgb * (a * s * e * i.k.x * _K), 0.0); }
            ENDHLSL
        }
    }
}

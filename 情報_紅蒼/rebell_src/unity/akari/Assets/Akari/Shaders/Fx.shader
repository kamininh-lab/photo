// 風のすじ・月のしずく・しぶき・鳥・煙。点の uv.z：0 丸いにじみ、1 すじ、2 鳥（塗りつぶし）、3 煙、4 輪
Shader "Akari/Fx"
{
    SubShader
    {
        Tags { "RenderPipeline" = "UniversalPipeline" "RenderType" = "Transparent" "Queue" = "Transparent+30" }
        Pass { Name "Main" Tags { "LightMode" = "UniversalForward" } Cull Off ZWrite Off Blend One OneMinusSrcAlpha HLSLPROGRAM
            #pragma target 3.5
            #pragma vertex Vert
            #pragma fragment Frag
            #include "Sora.hlsl"
            struct VI { float3 pos : POSITION; float4 nor : NORMAL; float4 col : COLOR; float4 uv : TEXCOORD0; }; struct VO { float4 cs : SV_POSITION; float4 uv : TEXCOORD0; float4 c : TEXCOORD1; };
            VO Vert(VI i) { VO o; float3 p = i.pos; if (i.uv.w > 0.5) p.y -= Marumi(p); o.cs = TransformWorldToHClip(p); o.uv = i.uv; o.c = i.col; if (i.uv.z > 1.5 && i.uv.z < 3.5) { float3 v = p - _WorldSpaceCameraPos; o.c.rgb = Dashi(Moya(Lin(i.col.rgb) * (_AmU.rgb + _HiC.rgb * 0.5), p)); } return o; }
            float4 Frag(VO i) : SV_Target
            {
                float k = i.uv.z, a; float2 u = i.uv.xy; if (k < 0.5) { float q = dot(u, u); a = saturate(1.0 - q); a = a * a * 0.4 + exp(-q * 9.0) * 0.8; return float4(i.c.rgb * a * i.c.a, 0.0); } if (k < 1.5) { a = (1.0 - abs(u.y)) * saturate(1.0 - u.x * u.x); return float4(i.c.rgb * a * i.c.a, a * i.c.a * 0.15); }
                if (k < 2.5) return float4(i.c.rgb * i.c.a, i.c.a); if (k < 3.5) { float q = saturate(1.0 - dot(u, u)); a = q * q * i.c.a; return float4(i.c.rgb * a, a); } { float q = length(u); a = smoothstep(0.80, 0.90, q) * (1.0 - smoothstep(0.92, 1.0, q)) * i.c.a; return float4(i.c.rgb * a, a * 0.2); }
            }
            ENDHLSL }
    }
}

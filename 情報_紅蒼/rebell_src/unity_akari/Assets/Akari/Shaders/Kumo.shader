// 雲の板。Blender と同じ座標で作った雲のかたまりを、六つの向きから照らした絵で、どの時刻の日の光もうける
Shader "Akari/Kumo"
{
    SubShader
    {
        Tags { "RenderPipeline" = "UniversalPipeline" "RenderType" = "Transparent" "Queue" = "Transparent" }
        Pass { Name "Main" Tags { "LightMode" = "UniversalForward" } Cull Off ZWrite Off Blend One OneMinusSrcAlpha HLSLPROGRAM
            #pragma target 3.5
            #pragma vertex Vert
            #pragma fragment Frag
            #include "Sora.hlsl"
            TEXTURE2D(_KumoA); SAMPLER(sampler_KumoA); TEXTURE2D(_KumoB); SAMPLER(sampler_KumoB); TEXTURE2D(_KumoC); SAMPLER(sampler_KumoC);
            struct VI { float3 pos : POSITION; float4 nor : NORMAL; float4 col : COLOR; float4 uv : TEXCOORD0; }; struct VO { float4 cs : SV_POSITION; float3 p : TEXCOORD0; float2 uv : TEXCOORD1; nointerpolation float3 L : TEXCOORD2; float a : TEXCOORD3; };
            VO Vert(VI i) { VO o; o.p = i.pos; o.p.y -= Marumi(o.p); o.uv = i.uv.xy; float3 F = normalize(_WorldSpaceCameraPos - float3(i.pos)); float3 R = i.nor.xyz * 2.0 - 1.0; R = normalize(R); float3 U = normalize(cross(F, R)); U *= sign(U.y + 0.001); float3 S = _Hi.xyz; o.L = float3(dot(S, R), dot(S, U), dot(S, F)); if (i.uv.z < 0.0) o.L.x = -o.L.x; o.a = i.col.a; o.cs = TransformWorldToHClip(o.p); return o; }
            float4 Frag(VO i) : SV_Target
            {
                float a = SAMPLE_TEXTURE2D(_KumoC, sampler_KumoC, i.uv).r; a = smoothstep(0.04, 0.96, a) * i.a; clip(a - 0.004); float3 A = SAMPLE_TEXTURE2D(_KumoA, sampler_KumoA, i.uv).rgb, B = SAMPLE_TEXTURE2D(_KumoB, sampler_KumoB, i.uv).rgb; float3 L = i.L, q = L * L;
                float s = dot(q, float3(L.x > 0.0 ? A.r : B.r, L.y > 0.0 ? A.g : B.g, L.z > 0.0 ? A.b : 0.16 + 0.30 * A.g)); float ura = saturate(-L.z); float fuchi = saturate(1.0 - a) * a * 4.0; s = s * s * 0.55 + s * 0.95 + ura * ura * (fuchi * 0.16 + 0.16);
                float3 c = _HiC.rgb * s * 1.05 + _AmU.rgb * (0.30 + 0.75 * A.g) * 0.80 + _AmS.rgb * (0.25 + 0.55 * B.g) * 0.9 + _SkH.rgb * 0.05; return float4(Dashi(Moya(c, i.p)) * a, a);
            }
            ENDHLSL }
    }
}

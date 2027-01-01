// パラシュートの布（大島紬・龍郷柄）と、つり紐。日に向かうと、布が透ける
Shader "Akari/Nuno"
{
    Properties { _Moyou ("Cloth", 2D) = "white" {} }
    SubShader
    {
        Tags { "RenderPipeline" = "UniversalPipeline" "RenderType" = "Opaque" "Queue" = "Geometry+3" }
        Pass { Name "Main" Tags { "LightMode" = "UniversalForward" } Cull Off ZWrite On HLSLPROGRAM
            #pragma target 3.5
            #pragma vertex Vert
            #pragma fragment Frag
            #include "Sora.hlsl"
            TEXTURE2D(_Moyou); SAMPLER(sampler_Moyou);
            struct VI { float3 pos : POSITION; float4 nor : NORMAL; float4 col : COLOR; float4 uv : TEXCOORD0; }; struct VO { float4 cs : SV_POSITION; float3 p : TEXCOORD0; float3 n : TEXCOORD1; float4 c : TEXCOORD2; float2 uv : TEXCOORD3; };
            VO Vert(VI i) { VO o; o.p = TransformObjectToWorld(i.pos); o.n = mul((float3x3)unity_ObjectToWorld, i.nor.xyz * 2.0 - 1.0); o.c = i.col; o.uv = i.uv.xy; o.cs = TransformWorldToHClip(o.p); return o; }
            float4 Frag(VO i) : SV_Target
            {
                float3 N = normalize(i.n), V = normalize(_WorldSpaceCameraPos - i.p); float gawa = dot(N, V) < 0.0 ? -1.0 : 1.0; float3 al = Lin(i.c.rgb); if (i.c.a > 0.5) al *= Lin(SAMPLE_TEXTURE2D(_Moyou, sampler_Moyou, i.uv).rgb); float aoi = saturate((al.b - al.r) / (al.b + al.r + 0.02) * 1.6) * step(0.5, i.c.a); al = lerp(dot(al, float3(0.30, 0.55, 0.15)), al, 0.74 + 0.18 * max(saturate(_Hi.y * 7.0), aoi)) + 0.004;      // 染めた布。どの色の光も、すこしは返す
                float3 hc = lerp(_HiC.rgb, dot(_HiC.rgb, float3(0.30, 0.59, 0.11)) * float3(0.86, 1.0, 1.34), 0.54 * aoi);      // 蒼の側：だいだいの夕日をそのまま掛けると、青が灰紫にしずむ。目が見るように、青を青のまま残す
                float l = dot(N, _Hi.xyz) * gawa; float omote = smoothstep(-0.05, 0.25, l), ura = i.c.a > 0.5 ? smoothstep(0.0, 0.5, -l) : 0.0; float3 c = al * (hc * (omote * 0.95 + ura * 0.55) + _AmU.rgb * (0.80 + 0.25 * N.y * gawa) + _AmS.rgb * 0.5); c += al * al * hc * ura * 1.1; c += hc * pow(1.0 - abs(dot(N, V)), 4.0) * 0.10 * step(0.5, i.c.a); c += al * Chochin(i.p + _Org.xyz, N * gawa); return float4(Dashi(c * 1.15), 1.0);
            }
            ENDHLSL }
        Pass { Name "Occ" Tags { "LightMode" = "AkariOcc" } Cull Off ZWrite On HLSLPROGRAM
            #pragma target 3.5
            #pragma vertex V2
            #pragma fragment F2
            #include "Sora.hlsl"
            float4 _Dr; struct VI { float3 pos : POSITION; }; struct VO { float4 cs : SV_POSITION; float z : TEXCOORD0; };
            VO V2(VI i) { VO o; float3 p = TransformObjectToWorld(i.pos); o.cs = TransformWorldToHClip(p); o.z = dot(_Dr, float4(p, 1.0)); return o; }
            float4 F2(VO i) : SV_Target { return float4(0, i.z, 0, 0); }
            ENDHLSL }
    }
}

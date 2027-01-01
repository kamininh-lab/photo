// 夜明けの海
Shader "Kaeri/Umi"
{
    SubShader
    {
        Tags { "RenderPipeline" = "UniversalPipeline" "RenderType" = "Opaque" "Queue" = "Geometry+10" }
        Pass
        {
            Name "Umi" Tags { "LightMode" = "UniversalForward" } Cull Off
            HLSLPROGRAM
            #pragma target 3.5
            #pragma vertex Vert
            #pragma fragment Frag
            #include "Hikari.hlsl"
            struct V { float4 cs : SV_POSITION; float3 p : TEXCOORD0; };
            V Vert(float3 p : POSITION) { V o; o.p = TransformObjectToWorld(p); o.cs = TransformWorldToHClip(o.p); return o; }
            float2 N(float2 q, float2 t) { return (SAMPLE_TEXTURE2D(_Noi, sampler_Noi, q + t).rg - 0.5) * 0.85; }
            float4 Frag(V i) : SV_Target
            {
                float3 v = _WorldSpaceCameraPos - i.p; float d = length(v), t = _KasumiS.w; v /= d; float2 q = i.p.xz; float2 a = N(q * 0.0021, float2(t * 0.004, t * 0.003)) * 0.9 + N(q.yx * 0.0090, float2(-t * 0.010, t * 0.012)) * 0.8 + N(q * 0.041, float2(t * 0.030, -t * 0.022)) * 0.6 * saturate(1.0 - d / 2600.0); float3 n = normalize(float3(a.x * 0.62, 1.0, a.y * 0.62)), L = _SunD.xyz, r = reflect(-v, n); r.y = abs(r.y);
                float f = 0.03 + 0.97 * pow(1.0 - saturate(dot(n, v)), 5.0); float y = r.y, s = saturate(dot(r, L)); float3 so = lerp(float3(0.07, 0.13, 0.34), float3(0.34, 0.34, 0.56), exp(-y * 3.2)); so = lerp(so, lerp(float3(0.55, 0.30, 0.38), float3(1.35, 0.62, 0.22), pow(s * 0.5 + 0.5, 4.0)), exp(-y * 8.0) * 0.7);
                float3 c = lerp(float3(0.008, 0.045, 0.085), so, f); c += _SunC.rgb * (pow(s, 420.0) * 2.4 + pow(s, 40.0) * 0.13) ; c += float3(0.02, 0.07, 0.08) * saturate(a.x + a.y); return float4(Kasumu(c, i.p), 1.0);
            }
            ENDHLSL
        }
    }
}

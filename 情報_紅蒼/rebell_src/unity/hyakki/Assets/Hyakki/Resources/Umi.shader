// 海。点の色：r = 深さの平方根、g = 岸からの深さ、b = リーフの白波
Shader "Hyakki/Umi"
{
    SubShader
    {
        Tags { "RenderPipeline" = "UniversalPipeline" "Queue" = "Transparent-200" }
        Pass
        {
            Tags { "LightMode" = "UniversalForward" } Blend SrcAlpha OneMinusSrcAlpha ZWrite On Cull Off
            HLSLPROGRAM
            #pragma target 3.5
            #pragma vertex Vert
            #pragma fragment Frag
            #include "../Shaders/Kyotsu.hlsl"
            float4 _Nami[6];      // 波紋（x, z, 半径, 強さ）
            struct V { float4 cs : SV_POSITION; float4 c : TEXCOORD0; float3 w : TEXCOORD1; };
            V Vert(float3 p : POSITION, float4 c : COLOR) { V o; o.w = TransformObjectToWorld(p); float dd = c.r * c.r * 16.0; o.w.y += (sin(o.w.x * 0.035 + _Yoru.w * 0.9) + sin(o.w.z * 0.05 - _Yoru.w * 0.7)) * 0.16 * saturate(dd * 0.3); o.cs = TransformWorldToHClip(o.w); o.c = c; return o; }
            float2 Ha(float2 p, float t) { float e = 0.12; float a = N2(p + t) + 0.5 * N2(p * 2.7 - t * 1.4), x = N2(p + float2(e, 0) + t) + 0.5 * N2((p + float2(e, 0)) * 2.7 - t * 1.4), y = N2(p + float2(0, e) + t) + 0.5 * N2((p + float2(0, e)) * 2.7 - t * 1.4); return float2(x - a, y - a) / e; }
            float4 Frag(V i) : SV_Target
            {
                float3 v = _WorldSpaceCameraPos - i.w; float d = length(v); v /= d; float t = _Yoru.w; float dep = i.c.r * i.c.r * 16.0; float k = saturate(1.0 - d / 1500.0);
                float2 g = Ha(i.w.xz * 0.16, t * 0.35) * 0.30 * saturate(1.0 - d / 420.0) + Ha(i.w.xz * 0.045, t * 0.16) * 0.28; float3 n = normalize(float3(-g.x * 0.30, 1.0, -g.y * 0.30));
                float3 r = reflect(-v, n); r.y = abs(r.y) + 0.01; float3 sk = SoraMoto(r.y * 1.1, dot(r, _Tsuki.xyz)); float fr = 0.05 + 0.95 * pow(1.0 - saturate(dot(n, v)), 4.0);
                float3 asa = lerp(float3(0.36, 0.52, 0.74), float3(0.50, 0.92, 0.88), _Yoru.x), fuka = lerp(float3(0.055, 0.06, 0.20), float3(0.06, 0.26, 0.44), _Yoru.x); float3 c = lerp(asa * 0.62, fuka, saturate(1.0 - exp(-dep * 0.42))); float m = F2(i.w.xz * 0.05 + 4.0); c = lerp(c, c * 0.62, smoothstep(0.52, 0.62, m) * smoothstep(0.6, 1.4, dep) * smoothstep(4.0, 2.4, dep));
                c = lerp(c, sk, saturate(fr) * 0.85);
                // 月の道
                float3 h = normalize(v + _Tsuki.xyz); float sp = pow(saturate(dot(n, h)), 260.0) * 2.6 + pow(saturate(dot(n, h)), 40.0) * 0.20; float kira = smoothstep(0.55, 0.80, N2(i.w.xz * 0.7 + t * 0.9) * 0.6 + N2(i.w.xz * 2.1 - t * 1.3) * 0.4); c += lerp(float3(0.86, 0.66, 1.10), float3(1.1, 0.86, 0.6), _Yoru.x) * (sp * (0.35 + kira * 1.4) * (1.0 - 0.9 * _Sizu));
                // 岸と、リーフの白い波
                float sh = i.c.g * 4.0 - 2.0; float w = frac(sh * 1.15 + t * 0.10 + 0.25 * N2(i.w.xz * 0.06)); float aw = smoothstep(0.86, 1.0, w) * smoothstep(1.3, 0.0, sh) * smoothstep(0.34, 0.6, F2(i.w.xz * 0.45 + t * 0.05)); aw = max(aw, smoothstep(0.32, 0.02, sh) * 0.75 * smoothstep(0.3, 0.5, F2(i.w.xz * 0.6))); aw = max(aw, i.c.b * smoothstep(0.46, 0.66, F2(i.w.xz * float2(0.07, 0.16) + float2(0, t * 0.22))));
                for (int j = 0; j < 6; j++) { float q = length(i.w.xz - _Nami[j].xy) - _Nami[j].z; aw = max(aw, smoothstep(2.2, 0.0, abs(q)) * _Nami[j].w * (0.4 + 0.6 * N2(i.w.xz * 0.8))); }
                c = lerp(c, lerp(float3(0.82, 0.78, 1.0), 1.0, _Yoru.x), saturate(aw) * 0.8 * (1.0 - 0.65 * _Sizu)); c = Moya(c, i.w) * (1.0 - 0.45 * _Sizu); return float4(c, saturate(0.42 + dep * 0.34 + fr + aw));
            }
            ENDHLSL
        }
    }
}

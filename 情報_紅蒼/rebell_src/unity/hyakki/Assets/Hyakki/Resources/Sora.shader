Shader "Hyakki/Sora"
{
    SubShader
    {
        Tags { "RenderPipeline" = "UniversalPipeline" "Queue" = "Geometry+400" }
        Pass
        {
            Tags { "LightMode" = "UniversalForward" } Cull Off ZWrite Off ZTest LEqual
            HLSLPROGRAM
            #pragma target 3.5
            #pragma vertex Vert
            #pragma fragment Frag
            #include "../Shaders/Kyotsu.hlsl"
            struct V { float4 cs : SV_POSITION; float3 d : TEXCOORD0; };
            V Vert(float3 p : POSITION) { V o; float3 w = p * 3000.0 + _WorldSpaceCameraPos; o.cs = TransformWorldToHClip(w); o.d = p; return o; }
            float4 Frag(V i) : SV_Target
            {
                float3 d = normalize(i.d), L = _Tsuki.xyz; float t = dot(d, L), y = d.y; float3 c = SoraMoto(y, t); float yo = 1.0 - _Yoru.x; float R = _Tsuki.w;
                // 星
                float2 q = float2(atan2(d.x, d.z), y) * 90.0 * 1.00268; float2 k = floor(q); float h = H2(k); float2 o = frac(q) - 0.5 - (float2(H2(k + 7.1), H2(k + 3.7)) - 0.5) * 0.7; float st = smoothstep(0.10, 0.0, length(o) / (0.35 + h)) * step(0.80, h) * (0.5 + 0.5 * sin(_Yoru.w * (1.0 + 3.0 * h) + h * 90.0)); c += float3(0.95, 0.88, 1.0) * st * yo * smoothstep(0.02, 0.2, y) * 0.9;
                // 月：原画の、むらさきの大きな月
                float3 r = normalize(cross(float3(0, 1, 0), L)), u = cross(L, r); float2 m = float2(dot(d, r), dot(d, u)) / R; float l = length(m); float edge = fwidth(l) + 0.004; float on = smoothstep(1.0 + edge, 1.0 - edge, l) * step(0.0, t);
                float z = sqrt(saturate(1.0 - l * l)); float2 mm = m / (0.62 + 0.38 * z); float cr = F2(mm * 2.1 + 3.3) * 0.65 + F2(mm * 7.0 + 1.0) * 0.35; float sea = smoothstep(0.42, 0.62, F2(mm * 1.45 + 8.2)); float3 mc = lerp(float3(0.86, 0.70, 1.02), float3(0.52, 0.34, 0.86), sea * 0.75); mc *= 0.72 + 0.55 * cr; mc *= 0.66 + 0.42 * z; mc += float3(0.30, 0.16, 0.34) * smoothstep(0.55, 1.0, l) * 0.6; c = lerp(c, mc * lerp(1.12, 0.9, _Yoru.x), on * lerp(1.0, 0.35, _Yoru.x));
                c += float3(0.52, 0.28, 0.86) * (exp(-max(l - 1.0, 0.0) * 2.6) * 0.34 + exp(-max(l - 1.0, 0.0) * 9.0) * 0.20) * (1.0 - on) * yo * step(0.0, t);
                // 雲：横に長い筋。月の下は、ふちが光る
                float2 cp = float2(d.x * 2.4 + d.z * 0.7, y * 9.0 + d.z * 1.3); cp.x += _Yoru.w * 0.004; float cl = F2(cp * float2(1.6, 1.0) + 5.0) ; cl = smoothstep(0.52, 0.72, cl + 0.10 * F2(cp * 5.0)) * smoothstep(0.015, 0.07, y) * smoothstep(0.62, 0.25, y); float3 cc = lerp(float3(0.20, 0.11, 0.33), float3(0.68, 0.44, 0.86), pow(saturate(t), 14.0)); cc = lerp(cc, float3(1.0, 0.72, 0.62), _Yoru.x); c = lerp(c, cc, cl * 0.72);
                // 筆で引いた、金の環（原画の背の環）
                float a = atan2(m.y, m.x); float br = F2(float2(a * 5.0, l * 26.0)); float ring = smoothstep(0.055, 0.0, abs(l - 1.36 - 0.03 * sin(a * 2.0))) * smoothstep(0.34, 0.60, br) * smoothstep(-0.55, 0.3, sin(a + 0.9)); c += float3(0.95, 0.66, 0.26) * ring * 0.36 * yo * step(0.0, t) * (1.0 - cl);
                if (y < 0.0) c = lerp(c, SoraMoto(0.0, t) * 0.6, saturate(-y * 12.0)); c *= 1.0 - 0.5 * _Sizu; return float4(c, 1.0);
            }
            ENDHLSL
        }
    }
}

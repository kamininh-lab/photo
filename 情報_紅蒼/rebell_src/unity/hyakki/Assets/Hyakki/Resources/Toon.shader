// セルルック。人・魔物・石・木・家。点の色の a は、人では輪かく線の太さ、ほかの物では光る強さ
Shader "Hyakki/Toon"
{
    Properties
    {
        [NoScaleOffset] _MainTex ("Picture", 2D) = "white" {}
        _Kage ("Shade", Color) = (0.50, 0.44, 0.72, 1)
        _Fuchi ("Rim", Color) = (0.74, 0.52, 1.0, 0.8)
        _Flash ("Flash", Color) = (1, 1, 1, 0)
        _Hito ("Is hero", Float) = 0
        _Hibi ("Cracks", Float) = 0
        _HibiS ("Crack scale", Float) = 1
        _Sen ("Line width", Float) = 1
        _Toke ("Dissolve", Float) = 0
        _Kagayaki ("Glow", Float) = 1
        _Akari ("Brightness", Float) = 1
        [Enum(UnityEngine.Rendering.CullMode)] _Men ("Cull", Float) = 2
    }
    SubShader
    {
        Tags { "RenderPipeline" = "UniversalPipeline" "RenderType" = "Opaque" "Queue" = "Geometry" }
        HLSLINCLUDE
        #pragma target 3.5
        #include "../Shaders/Kyotsu.hlsl"
        TEXTURE2D(_MainTex); SAMPLER(sampler_MainTex);
        CBUFFER_START(UnityPerMaterial)
        float4 _Kage, _Fuchi, _Flash; float _Hito, _Hibi, _HibiS, _Sen, _Toke, _Kagayaki, _Akari, _Men;
        CBUFFER_END
        struct A { float3 p : POSITION; float3 n : NORMAL; float4 c : COLOR; float2 uv : TEXCOORD0; };
        void Kiru(float3 o) { if (_Toke > 0.0) clip(N3(o * 2.3) * 0.7 + N3(o * 6.1) * 0.3 - _Toke); }
        ENDHLSL
        Pass
        {
            Name "Iro" Tags { "LightMode" = "UniversalForward" } Cull [_Men]
            HLSLPROGRAM
            #pragma vertex Vert
            #pragma fragment Frag
            #pragma multi_compile _ _MAIN_LIGHT_SHADOWS
            #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Lighting.hlsl"
            struct V { float4 cs : SV_POSITION; float4 c : TEXCOORD0; float3 n : TEXCOORD1; float3 w : TEXCOORD2; float2 uv : TEXCOORD3; float3 o : TEXCOORD4; };
            V Vert(A a) { V o; o.w = TransformObjectToWorld(a.p); o.cs = TransformWorldToHClip(o.w); o.n = TransformObjectToWorldNormal(a.n); o.c = a.c; o.uv = a.uv; o.o = a.p; return o; }
            float4 Frag(V i, bool mae : SV_IsFrontFace) : SV_Target
            {
                Kiru(i.o); float3 n = normalize(i.n) * (mae ? 1.0 : -1.0), v = normalize(_WorldSpaceCameraPos - i.w); float3 b = SAMPLE_TEXTURE2D(_MainTex, sampler_MainTex, i.uv).rgb * i.c.rgb; float e = _Hito > 0.5 ? 0.0 : i.c.a;
                float sh = 1.0;
                #if defined(_MAIN_LIGHT_SHADOWS)
                sh = MainLightRealtimeShadow(TransformWorldToShadowCoord(i.w)); sh = lerp(sh, 1.0, saturate((distance(i.w, _WorldSpaceCameraPos) - 26.0) / 8.0));
                #endif
                float l = dot(n, _Hikari.xyz); float s = smoothstep(-0.02, 0.07, l) * smoothstep(0.35, 0.65, sh); float s2 = smoothstep(-0.52, -0.42, l);
                float3 k = b * _Kage.rgb; float3 c = lerp(k * lerp(0.74, 1.0, s2), b, s); c *= lerp(float3(0.92, 0.88, 1.06), float3(1.10, 1.0, 0.92), _Yoru.x) * _Akari;
                float3 mv = normalize(_Tsuki.xyz + float3(0.0, 0.25, 0.0)); float r = pow(1.0 - saturate(dot(n, v)), 2.6) * saturate(dot(n, mv) * 0.75 + 0.45); float3 f = lerp(_Fuchi.rgb, float3(1.0, 0.72, 0.5), _Yoru.x); c = lerp(c, f, smoothstep(0.24, 0.42, r) * _Fuchi.a);
                if (_Hibi > 0.0) { float q = abs(N3(i.o * 0.85 * _HibiS + 3.1) + 0.35 * N3(i.o * 2.6 * _HibiS) - 0.675); float d = N3(i.o * 0.5 * _HibiS + 9.0); float g = smoothstep(0.035, 0.0, q) * smoothstep(0.42, 0.62, d) * step(max(b.r, b.g), 0.34); g *= 0.65 + 0.35 * sin(_Yoru.w * 2.4 + d * 20.0); c += float3(1.25, 0.16, 0.72) * g * _Hibi; }
                c += b * e * 1.7 * _Kagayaki; c = Moya(c, i.w); if (_Toke > 0.0) { float t = N3(i.o * 2.3) * 0.7 + N3(i.o * 6.1) * 0.3 - _Toke; c = lerp(float3(1.9, 0.5, 2.6), c, smoothstep(0.0, 0.07, t)); }
                float3 fl = _Flash.rgb; if (_Flash.r < 0.3) fl += float3(1.35, 0.10, 0.40) * smoothstep(0.30, 0.95, 1.0 - saturate(dot(n, v))); return float4(lerp(c, fl, _Flash.a), 1.0);
            }
            ENDHLSL
        }
        Pass
        {
            Name "Sen" Tags { "LightMode" = "SRPDefaultUnlit" } Cull Front
            HLSLPROGRAM
            #pragma vertex Vert
            #pragma fragment Frag
            struct V { float4 cs : SV_POSITION; float3 w : TEXCOORD0; float3 o : TEXCOORD1; float3 c : TEXCOORD2; };
            V Vert(A a)
            {
                V o; o.w = TransformObjectToWorld(a.p); float3 n = TransformObjectToWorldNormal(a.n); float d = distance(o.w, _WorldSpaceCameraPos), px = d * 2.0 / (abs(UNITY_MATRIX_P._m11) * _ScreenParams.y); float w = _Sen * (_Hito > 0.5 ? a.c.a : 1.0) * clamp(px * 1.7 * max(1.0, _ScreenParams.y / 900.0), 0.0, 0.0042 * (_Hito > 0.5 ? 1.0 : 60.0)); if (_Sen * (_Hito > 0.5 ? a.c.a : 1.0) < 0.01) w = -0.02;
                o.w += n * w; o.cs = TransformWorldToHClip(o.w); o.o = a.p; o.c = a.c.rgb; return o;
            }
            float4 Frag(V i) : SV_Target { if (_Sen < 0.01) discard; Kiru(i.o); float3 c = lerp(float3(0.035, 0.02, 0.07), i.c * 0.16, 0.5); return float4(lerp(Moya(c, i.w), _Flash.rgb, _Flash.a), 1.0); }
            ENDHLSL
        }
        Pass
        {
            Name "Kage" Tags { "LightMode" = "ShadowCaster" } ColorMask 0 Cull [_Men]
            HLSLPROGRAM
            #pragma vertex Vert
            #pragma fragment Frag
            #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Shadows.hlsl"
            float3 _LightDirection;
            struct V { float4 cs : SV_POSITION; float3 o : TEXCOORD0; };
            V Vert(A a) { V o; o.o = a.p; o.cs = TransformWorldToHClip(ApplyShadowBias(TransformObjectToWorld(a.p), TransformObjectToWorldNormal(a.n), _LightDirection)); o.cs = ApplyShadowClamping(o.cs); return o; }
            float4 Frag(V i) : SV_Target { Kiru(i.o); return 0; }
            ENDHLSL
        }
    }
}

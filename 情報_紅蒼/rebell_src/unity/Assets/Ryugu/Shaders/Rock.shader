// 海の底の岩と砂。3 段の平らな色を、筆でぬったような境目でつなぐ（アニメの背景画のように）
Shader "Ryugu/Rock"
{
    Properties
    {
        _Lit ("Rock lit", Color) = (0.62, 0.60, 0.66, 1)
        _Mid ("Rock middle", Color) = (0.40, 0.40, 0.50, 1)
        _Low ("Rock shade", Color) = (0.20, 0.23, 0.36, 1)
        _Moss ("Algae on top", Color) = (0.52, 0.62, 0.38, 1)
        _Sand ("Sand lit", Color) = (0.98, 0.93, 0.78, 1)
        _SandLow ("Sand shade", Color) = (0.62, 0.68, 0.72, 1)
    }
    SubShader
    {
        Tags { "RenderPipeline" = "UniversalPipeline" "RenderType" = "Opaque" "Queue" = "Geometry" }
        Pass
        {
            Name "Rock" Tags { "LightMode" = "UniversalForward" }
            HLSLPROGRAM
            #pragma target 3.5
            #pragma vertex V
            #pragma fragment F
            #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Core.hlsl"
            #include "Sea.hlsl"
            TEXTURE2D(_BrushT); SAMPLER(sampler_BrushT);
            CBUFFER_START(UnityPerMaterial) float4 _Lit, _Mid, _Low, _Moss, _Sand, _SandLow; CBUFFER_END
            struct A { float3 pos : POSITION; float3 nor : NORMAL; float4 col : COLOR; };
            struct O { float4 cs : SV_POSITION; float3 wp : TEXCOORD0; float3 n : TEXCOORD1; float4 col : TEXCOORD2; float3 lamp : TEXCOORD3; };
            O V(A i) { O o; o.wp = TransformObjectToWorld(i.pos); o.cs = TransformWorldToHClip(o.wp); o.n = TransformObjectToWorldNormal(i.nor); o.col = i.col; o.lamp = SeaLamp(o.wp, o.n); return o; }
            float4 Tri(float3 p, float3 w) { return SAMPLE_TEXTURE2D(_BrushT, sampler_BrushT, p.zy) * w.x + SAMPLE_TEXTURE2D(_BrushT, sampler_BrushT, p.xz) * w.y + SAMPLE_TEXTURE2D(_BrushT, sampler_BrushT, p.xy) * w.z; }
            float Band(float e, float x, float w) { return smoothstep(e - w, e + w, x); }
            float4 F(O i) : SV_Target
            {
                float3 n = normalize(i.n), w = pow(abs(n), 4.0); w /= w.x + w.y + w.z; float dist = distance(i.wp, _WorldSpaceCameraPos); float4 b = Tri(i.wp * 0.085, w), s = Tri(i.wp * 0.36, w); float ao = i.col.r, sand = Band(0.5, i.col.g + (b.r - 0.5) * 0.5, 0.10);
                float soft = 0.025 + saturate(dist / 60.0) * 0.06, l = dot(n, _SeaSun.xyz) * 0.5 + 0.5, x = l + (b.r - 0.5) * 0.34 + (s.b - 0.5) * 0.16 + (ao - 1.0) * 0.72;
                // 岩：割れ目（s.g）は暗く、上を向いた面には海そう
                float moss = Band(0.60, n.y + (b.g - 0.5) * 0.9 + (s.r - 0.5) * 0.35, 0.09) * Band(0.35, ao, 0.2); float tint = 0.86 + 0.28 * i.col.b; float3 hi = lerp(_Lit.rgb, _Moss.rgb, moss) * tint, md = lerp(_Mid.rgb, _Moss.rgb * float3(0.62, 0.74, 0.72), moss) * tint, lo = _Low.rgb * tint * lerp(float3(0.76, 0.78, 0.86), float3(1.10, 1.22, 1.20), Band(0.47, l + (b.r - 0.5) * 0.55 + (s.b - 0.5) * 0.22, 0.03 + soft));    // かげの中にも、2 つの色あい（洞くつが、のっぺりしないように）
                float3 c = lerp(lo, md, Band(0.42, x, soft)); c = lerp(c, hi * _SeaLit.rgb, Band(0.68, x, soft)); c = lerp(c, lo * 0.72, (1.0 - Band(0.16, s.g, 0.05)) * (0.72 - 0.42 * saturate(dist / 40.0)) * (0.45 + 0.55 * Band(0.40, b.b, 0.16)) * (1.0 - sand)); c += hi * 0.16 * Band(0.62, i.col.a + (s.r - 0.5) * 0.3, 0.10) * saturate(n.y * 1.4 + 0.2);
                // 砂：波のあと（風紋）を、明るい筋で
                float rip = sin((i.wp.x * 0.55 + i.wp.z * 2.1 + (b.r - 0.5) * 7.0) * 1.9) * 0.5 + 0.5; float3 sc = lerp(_SandLow.rgb, _Sand.rgb * _SeaLit.rgb, Band(0.52, l + (ao - 1.0) * 0.8 + (b.b - 0.5) * 0.14 + (rip - 0.6) * 0.16 * saturate(1.0 - dist / 34.0), 0.05 + soft)); c = lerp(c, sc, sand);
                float dim = SeaIn(i.wp); c *= lerp(1.0, float3(0.27, 0.31, 0.45), dim); float net = SeaNet(i.wp, n) * _SeaSun.w * (1.0 - dim); c += (c * 0.55 + 0.20) * _SeaLit.rgb * net * (0.30 + 0.70 * Band(0.40, x, 0.12)); c += (lerp(hi, sc, sand) * 0.8 + 0.06) * i.lamp;
                float mx = max(c.r, max(c.g, c.b)); if (mx > 0.90) c *= (0.90 + 0.10 * (1.0 - exp(-(mx - 0.90) * 5.0))) / mx;    // 明るすぎる所も、白や黄色に飛ばさず、色あいのまま止める
                return float4(SeaFog(c, i.wp), 1.0);
            }
            ENDHLSL
        }
        Pass
        {
            Name "Occ" Tags { "LightMode" = "RyuguOcc" }
            HLSLPROGRAM
            #pragma target 3.5
            #pragma vertex OccV
            #pragma fragment OccF
            #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Core.hlsl"
            CBUFFER_START(UnityPerMaterial) float4 _Lit, _Mid, _Low, _Moss, _Sand, _SandLow; CBUFFER_END
            struct OccA { float3 pos : POSITION; }; float3 OccPos(OccA i) { return TransformObjectToWorld(i.pos); }
            #include "Occ.hlsl"
            ENDHLSL
        }
    }
}

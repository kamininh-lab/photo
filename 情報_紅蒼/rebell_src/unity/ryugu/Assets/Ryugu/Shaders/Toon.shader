// 生き物・貝・機械などの、アニメ塗り。色は点の色（rgb）× 絵。影 2 段・輪かく線・つや・上からのあみ目の光
Shader "Ryugu/Toon"
{
    Properties
    {
        [NoScaleOffset] _Tex ("Picture", 2D) = "white" {}
        _Tint ("Tint", Color) = (1, 1, 1, 1)
        _Shade ("Shade colour", Color) = (0.66, 0.70, 0.90, 1)
        _Deep ("Deep shade colour", Color) = (0.44, 0.48, 0.74, 1)
        _Ink ("Outline colour", Color) = (0.13, 0.14, 0.24, 1)
        _Line ("Outline width (1 = 1.2 mm per m)", Float) = 1
        _Gloss ("Gloss", Range(0, 1)) = 0
        _Rim ("Rim light", Range(0, 2)) = 0.5
        _Glow ("Glow", Float) = 0
        [Toggle(_CUT)] _CutOn ("Cut out by picture alpha", Float) = 0
        _Cut ("Cut level", Range(0, 1)) = 0.5
        [Enum(Both, 0, Front, 1, Back, 2)] _Cull ("Hidden side", Float) = 2
        // 羽ばたき：点の模様 2 番（x = 曲がりの強さ, y = どの部分か 1〜4, z = 遅れ）を使う
        _Flap ("Flap (phase, front, rear, glide)", Vector) = (0, 0, 0, 0)
        _Gone ("Faded out near the eye (keyword _DOOR)", Range(0, 1)) = 0
        _Near ("Cleared where it hides the swimmer (keywords _CUT, _DOOR)", Range(0, 1)) = 0
        _Ref ("Mark (8 = the palace of light is drawn behind it)", Float) = 0
    }
    SubShader
    {
        Tags { "RenderPipeline" = "UniversalPipeline" "RenderType" = "Opaque" "Queue" = "Geometry" }
        HLSLINCLUDE
        #pragma target 3.5
        #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Core.hlsl"
        #include "Sea.hlsl"
        TEXTURE2D(_Tex); SAMPLER(sampler_Tex);
        CBUFFER_START(UnityPerMaterial) float4 _Tint, _Shade, _Deep, _Ink, _Flap; float _Line, _Gloss, _Rim, _Glow, _CutOn, _Cut, _Gone, _Near; CBUFFER_END
        #if defined(_DOOR)
        #define DOORWAY(cs, wp) Door(cs, max(_Gone, _Near * SeaClear(wp)))
        #elif defined(_CUT)
        #define DOORWAY(cs, wp) Door(cs, _Near * SeaClear(wp))
        #else
        #define DOORWAY(cs, wp)
        #endif
        struct A { float3 pos : POSITION; float3 nor : NORMAL; float4 col : COLOR; float2 uv : TEXCOORD0; float3 bend : TEXCOORD1; };
        // 前のひれは大きく上下に、うしろのひれは小さく。先へ行くほど遅れてしなる
        void Bend(inout float3 p, inout float3 n, float3 b)
        {
            // 5 = 体を左右にくねらせる（魚）, 6 = 上下にうねらせる（イルカの体・エイのつばさ）
            if (b.y > 4.5) { float q = (sin(_Flap.x - b.z * 3.0) * _Flap.y + _Flap.w) * b.x; if (b.y < 5.5) p.x += q; else p.y += q; return; }
            if (b.y < 0.5) return; bool front = b.y < 2.5; float side = (b.y > 0.5 && b.y < 1.5) || (b.y > 2.5 && b.y < 3.5) ? 1.0 : -1.0, a = (sin(_Flap.x - b.z * 1.5) * 0.86 + 0.10) * (front ? _Flap.y : _Flap.z) * b.x + _Flap.w * b.x * 0.35;
            float3 r = float3(front ? 0.46 : 0.36, front ? 0.02 : -0.02, 0.0); r.x *= side; float2 q = p.xy - r.xy; float s = sin(a * side), c = cos(a * side); p.xy = r.xy + float2(q.x * c - q.y * s, q.x * s + q.y * c); n.xy = float2(n.x * c - n.y * s, n.x * s + n.y * c); p.z -= cos(_Flap.x - b.z * 1.5) * 0.16 * b.x * (front ? _Flap.y : 0.0);
        }
        ENDHLSL
        Pass
        {
            Name "Body" Tags { "LightMode" = "UniversalForward" } AlphaToMask [_CutOn] Cull [_Cull] Stencil { Ref [_Ref] Pass Replace }
            HLSLPROGRAM
            #pragma vertex V
            #pragma fragment F
            #pragma multi_compile_local _ _CUT _DOOR
            struct O { float4 cs : SV_POSITION; float3 wp : TEXCOORD0; float3 n : TEXCOORD1; float4 col : TEXCOORD2; float2 uv : TEXCOORD3; float3 lamp : TEXCOORD4; };
            O V(A i) { O o; Bend(i.pos, i.nor, i.bend); o.wp = TransformObjectToWorld(i.pos); o.cs = TransformWorldToHClip(o.wp); o.n = TransformObjectToWorldNormal(i.nor); o.col = i.col; o.uv = i.uv; o.lamp = SeaLamp(o.wp, o.n); return o; }
            float Aa(float e, float v) { float w = clamp(fwidth(v) * 0.75, 0.002, 0.06); return smoothstep(e - w, e + w, v); }
            float4 F(O i, bool front : SV_IsFrontFace) : SV_Target
            {
                DOORWAY(i.cs, i.wp); float4 t = SAMPLE_TEXTURE2D(_Tex, sampler_Tex, i.uv);
                float cover = 1.0;
                #ifdef _CUT
                float2 px = fwidth(i.uv) * 128.0; float cut = lerp(_Cut, min(_Cut, 0.46), saturate(max(px.x, px.y) * 0.55 - 0.35)); cover = saturate((t.a - cut) / max(fwidth(t.a), 0.004) + 0.5); clip(cover - 0.02);
                #endif
                float3 b = t.rgb * i.col.rgb * _Tint.rgb, n = normalize(i.n), v = normalize(_WorldSpaceCameraPos - i.wp); if (!front) n = -n; float l = dot(n, _SeaSun.xyz) * 0.5 + 0.5, hi = Aa(0.52, l), md = Aa(0.24, l);
                float3 c = lerp(b * _Deep.rgb, b * _Shade.rgb, md); c = lerp(c, b * _SeaLit.rgb, hi); float3 h = normalize(_SeaSun.xyz + v); c = lerp(c, min(c * 1.25 + 0.38, 1.1), Aa(0.93, dot(n, h)) * _Gloss * hi); float r = 1.0 - saturate(dot(n, v)); c += _SeaTop.rgb * b * Aa(0.66, r * (0.6 + 0.4 * n.y)) * _Rim * 0.55;
                c *= 1.0 + SeaNet(i.wp, n) * _SeaSun.w * 0.75 * hi; c += (b * 0.9 + 0.05) * i.lamp; float gl = saturate(_Glow) * i.col.a;
                #ifdef _CUT
                gl *= smoothstep(0.78, 0.98, t.a);
                #else
                gl *= t.a;
                #endif
                return float4(lerp(SeaFog(c, i.wp), b * max(_Glow, 0.001), gl), cover);
            }
            ENDHLSL
        }
        Pass
        {
            Name "Line" Tags { "LightMode" = "SRPDefaultUnlit" } Cull Front Stencil { Ref [_Ref] Pass Replace }
            HLSLPROGRAM
            #pragma vertex V
            #pragma fragment F
            #pragma multi_compile_local _ _CUT _DOOR
            struct O { float4 cs : SV_POSITION; float3 wp : TEXCOORD0; float3 c : TEXCOORD1; float2 uv : TEXCOORD2; };
            O V(A i) { O o; Bend(i.pos, i.nor, i.bend); float3 n = TransformObjectToWorldNormal(i.nor), p = TransformObjectToWorld(i.pos); p += n * clamp(0.00135 * distance(p, _WorldSpaceCameraPos), 0.0006, 0.012) * _Line; o.wp = p; o.cs = TransformWorldToHClip(p); o.c = lerp(_Ink.rgb, i.col.rgb * _Tint.rgb * 0.22, 0.45); o.uv = i.uv; return o; }
            float4 F(O i) : SV_Target
            {
                DOORWAY(i.cs, i.wp);
                #ifdef _CUT
                clip(SAMPLE_TEXTURE2D(_Tex, sampler_Tex, i.uv).a - _Cut);
                #endif
                return float4(SeaFog(i.c, i.wp), 1.0);
            }
            ENDHLSL
        }
        Pass
        {
            Name "Occ" Tags { "LightMode" = "RyuguOcc" }
            HLSLPROGRAM
            #pragma vertex OccV
            #pragma fragment OccF
            #pragma multi_compile_local _ _DOOR
            #define OCC_DOOR(cs, w) DOORWAY(cs, w)
            #define OccA A
            float3 OccPos(OccA i) { Bend(i.pos, i.nor, i.bend); return TransformObjectToWorld(i.pos); }
            #include "Occ.hlsl"
            ENDHLSL
        }
    }
}

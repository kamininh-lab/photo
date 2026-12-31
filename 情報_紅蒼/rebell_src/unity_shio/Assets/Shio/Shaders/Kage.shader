// 影の敵と、月の刃
//   _Mode 0 影（流れる黒紫の体。白い芯と、三日月の面） 1 月の刃（両手の三日月）
//   点の色 r = 光る所（面・芯・刃）, g = ゆれやすさ, b = 先のほう（すける）, a = 刃の内がわ〜外がわ
Shader "Shio/Kage"
{
    Properties { _Mode ("Mode", Float) = 0 }
    SubShader
    {
        Tags { "RenderPipeline" = "UniversalPipeline" "RenderType" = "Opaque" "Queue" = "Geometry" }
        HLSLINCLUDE
        #pragma target 3.5
        #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Core.hlsl"
        #define SHIO_TONE_HALF      // 影は影のまま。場の色あいは、うすくだけ
        #include "Night.hlsl"
        #include "Sky.hlsl"
        float _Mode; float4 _K0, _K1, _K2;      // _K0 x 消えぐあい（0 いる〜1 いない）, y 白い光, z 個体の種, w ためている光 / _K1 流れる向き（世界）xyz, w ゆれの大きさ / _K2 色（面の光）
        struct A { float3 p : POSITION; float3 n : NORMAL; float4 c : COLOR; float2 uv : TEXCOORD0; }; struct V { float4 cs : SV_POSITION; float3 p : TEXCOORD0; float3 n : TEXCOORD1; float3 o : TEXCOORD2; float4 c : TEXCOORD3; float2 uv : TEXCOORD4; };
        V Vert(A a)
        {
            V o; float3 p = TransformObjectToWorld(a.p); if (_Mode < 0.5) { float t = _NightSet.w, s = _K0.z * 20.0, g = a.c.g; float3 w = float3(sin(t * 4.1 + a.p.y * 5.0 + a.p.x * 6.0 + s), 0.5 * sin(t * 3.1 + a.p.x * 9.0 + s), cos(t * 3.7 + a.p.y * 4.5 + a.p.z * 6.0 + s)); p += (w * (0.055 * _K1.w) + _K1.xyz) * g; }
            o.p = p; o.n = TransformObjectToWorldNormal(a.n); o.o = a.p; o.c = a.c; o.uv = a.uv; o.cs = TransformWorldToHClip(p); return o;
        }
        V VertM(A a) { V o = Vert(a); float3 q = o.p; q.y = 2.0 * _MirP.x - q.y; o.cs = TransformWorldToHClip(q); return o; }
        float4 _HeroP;
        /// カメラとルイのあいだに入った影は、あみ目にすかす（ルイを見失わないため）。すぐそばで組みあっている影は、そのまま
        void Suke(V i) { if (_HeroP.w < 0.5) return; float3 d = _HeroP.xyz - _WorldSpaceCameraPos, v = i.p - _WorldSpaceCameraPos; float L = max(length(d), 0.01); d /= L; float t = dot(v, d), q = length(v - d * t); Door(i.cs, (1.0 - smoothstep(0.55, 1.35, q)) * (1.0 - smoothstep(L - 1.9, L - 1.2, t)) * 0.80); }
        void Gone(V i, out float e) { e = 0; float2 q = float2(i.o.x + i.o.z * 0.7, i.o.y) * 4.0 + _K0.z * 30.0; float n = SFbm(q + float2(0, -_NightSet.w * 0.5)); float k = _K0.x * 1.25 + i.c.b * 0.46 - 0.04; clip(n + 0.10 - k * (1.0 + 0.15)); e = smoothstep(0.16, 0.0, n + 0.10 - k * 1.15); clip(length(i.p - _WorldSpaceCameraPos) - 1.3 - n * 1.5); }
        float4 Frag(V i, bool front : SV_IsFrontFace) : SV_Target
        {
            float3 n = normalize(front ? i.n : -i.n), v = normalize(_WorldSpaceCameraPos - i.p); float nv = saturate(dot(n, v)); float3 c = 0.0;
            if (_Mode > 0.5)
            {   // 月の刃：外の刃先は白、内がわは水色からすみれ色。平らな色を 3 つと、走る光
                float u = i.c.a, s = frac(i.uv.x * 0.8 - _NightSet.w * 0.35), run = smoothstep(0.0, 0.05, s) * smoothstep(0.16, 0.10, s); c = lerp(float3(0.42, 0.40, 1.02), float3(0.50, 0.86, 1.10), smoothstep(0.30, 0.36, u)); c = lerp(c, float3(0.98, 1.10, 1.14), smoothstep(0.66, 0.72, u)); c = lerp(c, float3(0.24, 0.22, 0.66), smoothstep(0.42, 0.30, dot(n, normalize(float3(-0.3, 0.8, 0.2) + v * 0.6)) * 0.5 + 0.5) * 0.65 * (1.0 - smoothstep(0.66, 0.72, u))); c += run * float3(0.5, 0.6, 0.7) + _K0.w * float3(0.35, 0.55, 0.75); c = lerp(c, _K2.rgb * (0.22 + 0.80 * dot(c, float3(0.30, 0.45, 0.25))), _K2.a); float f = _K0.x; if (f > 0.004) { clip(1.0 - f - abs(i.uv.x * 2.0 - 1.0)); }
            }
            else
            {
            float e = 0; Gone(i, e); Suke(i); float2 w = float2(i.p.x + i.p.z, i.p.y * 1.2 - _NightSet.w * 0.45); float nz = SFbm(w * 2.6 + _K0.z * 9.0);
            c = lerp(float3(0.030, 0.018, 0.085), float3(0.105, 0.050, 0.25), smoothstep(0.46, 0.60, nz)); c = lerp(c, float3(0.19, 0.09, 0.42), smoothstep(0.66, 0.72, nz) * 0.7);
            float up = dot(n, _MoonD.xyz); float r = 1.0 - nv; c = lerp(c, float3(0.40, 0.22, 0.92), smoothstep(0.56, 0.62, r) * 0.85); c = lerp(c, lerp(float3(0.62, 0.42, 1.10), float3(0.46, 0.88, 1.20), smoothstep(-0.1, 0.4, up)), smoothstep(0.74, 0.80, r));
            c = lerp(c, _K2.rgb * (1.0 + 0.9 * _K0.w), smoothstep(0.35, 0.60, i.c.r)); c += float3(0.45, 0.65, 1.20) * e * 0.9; c += float3(0.42, 0.10, 0.30) * _K0.w * (0.3 + r); c = lerp(c, lerp(float3(0.40, 0.58, 1.05), float3(1.05, 1.12, 1.25), smoothstep(0.25, 0.55, r)), saturate(_K0.y));
            }
            return float4(NightFog(c, i.p), 1.0);
        }
        float4 FragO(V i) : SV_Target { if (_Mode < 0.5) { float e = 0; Gone(i, e); Suke(i); } return 0; }
        ENDHLSL
        Pass { Name "Kage" Tags { "LightMode" = "UniversalForward" } Cull Off ZWrite On HLSLPROGRAM
            #pragma vertex Vert
            #pragma fragment Frag
            ENDHLSL }
        Pass { Name "Occ" Tags { "LightMode" = "ShioOcc" } Cull Off ZWrite On HLSLPROGRAM
            #pragma vertex Vert
            #pragma fragment OF
            float4 _Dr; float4 OF(V i) : SV_Target { FragO(i); return float4(0, dot(_Dr, float4(i.p, 1)), 0, 0); }
            ENDHLSL }
        Pass { Name "Mirror" Tags { "LightMode" = "ShioMirror" } Cull Off ZWrite On HLSLPROGRAM
            #pragma vertex VertM
            #pragma fragment MF
            float4 MF(V i, bool front : SV_IsFrontFace) : SV_Target { clip(i.p.y - _MirP.x - 0.02); return Frag(i, front); }
            ENDHLSL }
    }
}

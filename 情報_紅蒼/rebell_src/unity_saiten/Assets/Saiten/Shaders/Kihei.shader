// 帝国の小さな機兵。骨 29 本を、点の塗りの前で曲げる（_Hone = 骨ごとに 3 行）。鋼の色は点が持つ。目と胸の炉は、青みどりに光る
Shader "Saiten/Kihei"
{
    Properties { _Hikari ("Hikari", Vector) = (1, 0, 0, 0) }
    SubShader
    {
        Tags { "RenderPipeline" = "UniversalPipeline" "RenderType" = "Opaque" "Queue" = "Geometry" }
        HLSLINCLUDE
        #pragma target 3.5
        #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Core.hlsl"
        #include "Yoru.hlsl"
        float4 _Hone[87]; float4 _Hikari;      // x 目と炉の光, y 消えかけ 0〜1, z ためた光 0〜1, w 時刻
        struct A { float3 p : POSITION; float3 n : NORMAL; half4 c : COLOR; half4 b : TEXCOORD0; };      // b = 骨 1・骨 2・重み・光る所の番号（どれも 255 でわった数）
        struct V { float4 cs : SV_POSITION; float3 p : TEXCOORD0; float3 n : TEXCOORD1; half4 c : TEXCOORD2; float3 r : TEXCOORD3; };
        void Hone(float f, float3 p, float3 n, out float3 q, out float3 m) { int b = (int)(f * 255.0 + 0.5) * 3; float4 x = _Hone[b], y = _Hone[b + 1], z = _Hone[b + 2], h = float4(p, 1.0); q = float3(dot(x, h), dot(y, h), dot(z, h)); m = float3(dot(x.xyz, n), dot(y.xyz, n), dot(z.xyz, n)); }
        V Kumu(A a, float hutoru) { V o; float3 p0, n0, p1, n1; Hone(a.b.x, a.p, a.n, p0, n0); Hone(a.b.y, a.p, a.n, p1, n1); o.n = normalize(lerp(n1, n0, a.b.z)); o.p = lerp(p1, p0, a.b.z); o.p += o.n * (hutoru * clamp(distance(o.p, _WorldSpaceCameraPos) * 0.00125, 0.006, 0.05)); o.c = half4(a.c.rgb, a.b.w * 255.0); o.r = a.p; o.cs = TransformWorldToHClip(o.p); return o; }
        ENDHLSL
        Pass { Name "Stage" Tags { "LightMode" = "UniversalForward" } Cull Back ZWrite On HLSLPROGRAM
            #pragma vertex Vert
            #pragma fragment Frag
            V Vert(A a) { return Kumu(a, 0.0); }
            float4 Frag(V i) : SV_Target
            {
                Door(i.cs, _Hikari.y); float3 n = normalize(i.n), v = normalize(_WorldSpaceCameraPos - i.p), L = _TsukiL.xyz, c; float g = i.c.a, nl = dot(n, L);
                if (g > 0.5) { float fr = saturate(dot(n, v)), pu = 0.88 + 0.12 * sin(_Hikari.w * 5.0 + i.r.y * 3.0); c = lerp(float3(0.10, 0.62, 0.56), float3(0.86, 1.20, 1.10), smoothstep(0.25, 0.85, fr)) * (_Hikari.x * pu); c = lerp(c, float3(1.55, 0.42, 0.36) * _Hikari.x, saturate(_Hikari.z)); }
                else
                {
                    float3 b = i.c.rgb; float sh = Kage(i.p, n) * HitoKage(i.p, n), t = nl * 0.5 + 0.5, up = saturate(n.y * 0.5 + 0.5), sp = pow(saturate(dot(reflect(-v, n), L)), 9.0), w = 0.02; t = lerp(min(t, 0.42) * 0.9, t, sh); c = lerp(b * float3(0.34, 0.30, 0.50), b * float3(0.92, 0.90, 1.16), smoothstep(0.42 - w, 0.42 + w, t)); c = lerp(c, b * float3(1.35, 1.36, 1.55) + 0.03, smoothstep(0.74 - w, 0.74 + w, t)); c += float3(0.62, 0.66, 0.86) * smoothstep(0.50, 0.56, sp) * lerp(0.25, 1.0, sh) * 0.75; c += b * (_SoraA.rgb * up + _SoraB.rgb * (1.0 - up)) * 0.45;
                    float fr = 1.0 - saturate(dot(n, v)); c += float3(0.34, 0.50, 0.86) * smoothstep(0.60, 0.72, fr) * smoothstep(-0.3, 0.3, nl) * lerp(0.35, 1.0, sh) * _TsukiL.w * 0.7; c += b * Tomoshibi(i.p, n) * 1.7; c += float3(0.10, 0.60, 0.52) * _Hikari.x * 0.16 * saturate(1.0 - distance(i.r, float3(0.0, 1.66, 0.34)) / 0.55);
                }
                if (_Hikari.y > 0.004) c += float3(0.35, 1.1, 0.95) * smoothstep(0.10, 0.0, abs(DOOR[(int(i.cs.y) & 3) * 4 + (int(i.cs.x) & 3)] - _Hikari.y)) * 0.9;
                return float4(Toome(c, i.p), 1.0);
            }
            ENDHLSL }
        Pass { Name "Line" Tags { "LightMode" = "SRPDefaultUnlit" } Cull Front ZWrite On HLSLPROGRAM
            #pragma vertex Vert
            #pragma fragment Frag
            V Vert(A a) { return Kumu(a, a.b.w > 0.002 ? 0.0 : 1.0); }
            float4 Frag(V i) : SV_Target { Door(i.cs, _Hikari.y); return float4(Toome(float3(0.022, 0.016, 0.044), i.p), 1.0); }
            ENDHLSL }
        Pass { Name "Occ" Tags { "LightMode" = "SaitenOcc" } Cull Back ZWrite On HLSLPROGRAM
            #pragma vertex Vert
            #pragma fragment Frag
            float4 _Dr; V Vert(A a) { return Kumu(a, 0.0); } float4 Frag(V i) : SV_Target { Door(i.cs, _Hikari.y); return float4(0, dot(_Dr, float4(i.p, 1)), 0, 0); }
            ENDHLSL }
        Pass { Name "Mirror" Tags { "LightMode" = "SaitenMirror" } Cull Off ZWrite On HLSLPROGRAM
            #pragma vertex Vert
            #pragma fragment Frag
            V Vert(A a) { V o = Kumu(a, 0.0); float3 q = o.p; q.y = 2.0 * _KasumiS.w - q.y; o.cs = TransformWorldToHClip(q); return o; }
            float4 Frag(V i) : SV_Target { clip(i.p.y - _KasumiS.w + 0.05); Door(i.cs, _Hikari.y); float nl = dot(normalize(i.n), _TsukiL.xyz) * 0.5 + 0.5; float3 c = i.c.a > 0.5 ? float3(0.4, 1.0, 0.9) * _Hikari.x : lerp(i.c.rgb * float3(0.34, 0.30, 0.50), i.c.rgb, smoothstep(0.45, 0.60, nl)); return float4(Toome(c, i.p), 1.0); }
            ENDHLSL }
    }
}

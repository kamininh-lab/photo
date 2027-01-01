// アマモ（海草）の草原。1 枚の葉は細い帯。水のゆれと、そばを泳ぐ体に押されて、なびく。カメラと、泳いでいる人の間の葉は、よける
Shader "Ryugu/Grass"
{
    Properties { _Root ("Root", Color) = (0.10, 0.34, 0.33, 1) _Tip ("Tip", Color) = (0.62, 0.86, 0.36, 1) _Glow ("Light through the tip", Color) = (0.95, 1.0, 0.55, 1) }
    SubShader
    {
        Tags { "RenderPipeline" = "UniversalPipeline" "RenderType" = "Opaque" "Queue" = "Geometry+20" }
        HLSLINCLUDE
        #pragma target 3.5
        #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Core.hlsl"
        #include "Sea.hlsl"
        CBUFFER_START(UnityPerMaterial) float4 _Root, _Tip, _Glow; CBUFFER_END
        float4 _Swim[4];      // そばを通る体：xyz 場所, w 広さ
        struct A { float3 pos : POSITION; float4 up : TANGENT; float2 uv : TEXCOORD0; float4 col : COLOR; };      // pos = 根もと, up.xyz = 葉の横の向き（幅つき）, up.w = 長さ, uv = (左右, 高さ)
        // カメラから人までの線（人に近づくほど細い。手前は 2.0 m、人の所は 0.75 m）と、長さ L の葉が、いちばん近づく所のきょり → よける割合
        float Part(float3 r, float L)
        {
            float3 c = _WorldSpaceCameraPos, v = (_SeaWho.xyz - c) * _SeaWho.w; float u = saturate(dot(r.xz - c.xz, v.xz) / max(dot(v.xz, v.xz), 1e-3)), R = lerp(2.0, 0.75, u); float3 q = c + v * u; float dy = q.y - r.y;
            return (1.0 - smoothstep(R * 0.55, R, length(float3(r.x - q.x, dy - clamp(dy, 0.0, L), r.z - q.z)))) * (1.0 - smoothstep(0.86, 0.98, u));
        }
        float3 Leaf(A i, out float wa)
        {
            float h = i.uv.y, t = _SeaOn.z, ph = i.col.r * 6.28; float3 r = TransformObjectToWorld(i.pos); float2 q = r.xz; float L = i.up.w * (1.0 - 0.92 * Part(r, i.up.w));
            wa = sin(t * 0.9 + q.x * 0.16 + q.y * 0.11); float wb = sin(t * 1.7 + q.x * 0.43 - q.y * 0.37 + ph), wc = sin(t * 2.9 + ph * 3.0 + h * 2.4); float2 bend = float2(0.62, 0.30) * (wa * 0.55 + 0.30) + float2(wb, wb * 0.6) * 0.16 + float2(wc, -wc) * 0.05 * h;
            float3 p = r; p.y += L * h * (1.0 - 0.16 * h); [unroll] for (int k = 0; k < 4; k++) { float3 v = p - _Swim[k].xyz; float d = length(v), f = saturate(1.0 - d / max(_Swim[k].w, 0.01)); bend += v.xz / max(d, 0.05) * f * 1.6; p.y -= f * L * h * 0.35; }
            p.xz += bend * (L * h * h * 0.62); return p + i.up.xyz * i.uv.x * (1.0 - h * h * 0.86) * (1.0 + 1.6 * saturate((distance(r, _WorldSpaceCameraPos) - 9.0) / 30.0));
        }
        ENDHLSL
        Pass
        {
            Tags { "LightMode" = "UniversalForward" } Cull Off
            HLSLPROGRAM
            #pragma vertex V
            #pragma fragment F
            struct O { float4 cs : SV_POSITION; float3 wp : TEXCOORD0; float3 k : TEXCOORD1; float4 col : TEXCOORD2; };
            O V(A i) { O o; float wa; float3 p = Leaf(i, wa); o.wp = p; o.cs = TransformWorldToHClip(p); o.k = float3(i.uv.y, saturate(dot(normalize(p - _WorldSpaceCameraPos), _SeaSun.xyz) * 0.5 + 0.5), wa * 0.5 + 0.5); o.col = i.col; return o; }
            float4 F(O i) : SV_Target
            {
                float h = i.k.x; float3 c = lerp(_Root.rgb, _Tip.rgb, smoothstep(0.05, 0.85, h)) * (0.82 + 0.36 * i.col.g); c = lerp(c, _Glow.rgb * _SeaLit.rgb, smoothstep(0.55, 1.0, h) * (0.25 + 0.55 * i.k.y) * (0.6 + 0.4 * i.k.z));
                float net = SeaNet(i.wp, float3(0.0, 1.0, 0.0)) * _SeaSun.w * h; return float4(SeaFog(c * (1.0 + net * 0.8), i.wp), 1.0);
            }
            ENDHLSL
        }
        Pass      // 近くの葉だけ：葉の後ろにいる人の線が、葉の上に出ないように
        {
            Name "Occ" Tags { "LightMode" = "RyuguOcc" } Cull Off
            HLSLPROGRAM
            #pragma vertex OccV
            #pragma fragment OccF
            #define OccA A
            float3 OccPos(OccA i) { float wa; return Leaf(i, wa); }
            #include "Occ.hlsl"
            ENDHLSL
        }
    }
}

// 灯りの点。家と街灯の一つずつを、どんなに遠くても 1 画素より小さくしないで光らせる
Shader "Akari/Tomo"
{
    SubShader
    {
        Tags { "RenderPipeline" = "UniversalPipeline" "RenderType" = "Transparent" "Queue" = "Transparent-10" }
        Pass { Name "Main" Tags { "LightMode" = "UniversalForward" } Cull Off ZWrite Off Blend One One HLSLPROGRAM
            #pragma target 3.5
            #pragma vertex Vert
            #pragma fragment Frag
            #include "Sora.hlsl"
            TEXTURE2D(_Akari); SAMPLER(sampler_Akari); float4 _TomoK;      // 強さ, 大きさ（m）, 1 画素の角度, 波の強さ
            float4 _TomoN[4];      // 見送りの灯りの波：まん中 xz, 広がり, 強さ
            struct VI { float3 pos : POSITION; float4 nor : NORMAL; float4 col : COLOR; float4 uv : TEXCOORD0; }; struct VO { float4 cs : SV_POSITION; float3 uv : TEXCOORD0; float3 c : TEXCOORD1; };
            VO Vert(VI i)
            {
                if (i.nor.y > 0.5)
                {
                    // 地面の光だまり（近くだけ）。uv.w は広さ（m）。村の灯りがついた家と、街灯だけ
                    VO y; float3 g = TransformObjectToWorld(i.pos); float2 q = g.xz + _Org.xz; g.y -= Marumi(g); float dg = distance(g, _WorldSpaceCameraPos), e = smoothstep(0.0, 0.06, SAMPLE_TEXTURE2D_LOD(_Akari, sampler_Akari, q / 65536.0, 0).r - i.uv.z * 0.9 - 0.03) * smoothstep(1300.0, 500.0, dg) * saturate(_TomoK.x); g.xz += i.uv.xy * i.uv.w; g += normalize(_WorldSpaceCameraPos - g) * min(3.0, dg * 0.012);
                    y.uv = float3(i.uv.xy, 1.0 + i.nor.x); y.c = Lin(i.col.rgb) * float3(1.0, 0.86, 0.66) * e * (i.nor.x > 0.5 ? 0.13 : 0.075); y.cs = e <= 0.001 ? float4(2, 2, 2, 1) : TransformWorldToHClip(g); return y;
                }
                VO o; float3 p = TransformObjectToWorld(i.pos); float2 w = p.xz + _Org.xz; p.y -= Marumi(p); float3 v = p - _WorldSpaceCameraPos; float d = length(v); float L = SAMPLE_TEXTURE2D_LOD(_Akari, sampler_Akari, w / 65536.0, 0).r; float on = smoothstep(0.0, 0.06, L - i.uv.z * 0.9 - 0.03) * (i.nor.x > 0.5 ? 1.0 : smoothstep(300.0, 900.0, d));      // 家の点は、近くでは窓そのものにゆずる
                 float nz = 0.0; [unroll] for (int k = 0; k < 4; k++) { float q = (distance(w, _TomoN[k].xy) - _TomoN[k].z) / 900.0; nz += exp(-q * q) * _TomoN[k].w; }
                float ti = smoothstep(200.0, 2600.0, d), px = d * _TomoK.z, r = max(_TomoK.y * i.uv.w * lerp(0.42, 1.0, ti) * (1.0 + nz * 0.8), px * 1.15), b = saturate(_TomoK.y * i.uv.w / px); b = max(b * b, 0.12 * i.uv.w); float3 F = v / max(d, 0.01), R = normalize(cross(float3(0, 1, 0), F)), U = cross(F, R); p += (R * i.uv.x + U * i.uv.y) * r - F * min(4.0, d * 0.1);
                o.uv = float3(i.uv.xy, 0.0); float kasa = i.nor.z * 0.006375 * r * r * 0.67 / max(abs(F.y), 0.05);      // 1 画素に重なる灯りの数（nor.z = まわりの 1 ha の灯りの数 × 4）。遠い大きな町も、白くつぶさず、あたたかい色のまま
                float tsuyo = min(b * _TomoK.x * (0.85 + 0.15 * sin(_Org.w * 2.1 + i.uv.z * 90.0)) + nz * 0.9, 1.15 * (1.0 + nz) / max(kasa, 0.001)); o.c = Lin(i.col.rgb) * on * tsuyo * (1.0 - MoyaK(v, d) * 0.75); o.c += float3(0.10, 0.26, 0.62) * (1.0 - on) * saturate(nz) * 0.9; o.cs = TransformWorldToHClip(p); if (on + nz * step(0.02, nz) <= 0.0 || _TomoK.x <= 0.0) o.cs = float4(2, 2, 2, 1); return o;
            }
            float4 Frag(VO i) : SV_Target { float q = dot(i.uv.xy, i.uv.xy); if (i.uv.z > 0.5) { float s = saturate(1.0 - q); return float4(i.c * s * s * (i.uv.z > 1.5 ? 1.0 / (0.35 + q * 5.0) : 1.0), 0.0); } float a = saturate(1.0 - q); a = a * a * 0.45 + exp(-q * 14.0) * 0.9; return float4(i.c * a, 0.0); }
            ENDHLSL }
    }
}

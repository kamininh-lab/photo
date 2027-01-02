// 足もとの草。Blender で描いた草の株（bl/kusa.py）を、見る人のまわり 20 m に細かく、その先 70 m まであらく立てる。色は、そこの空中写真から取る。人の立つ所は、ふまれて低くなる（_Ashi）
Shader "Akari/Kusa"
{
    SubShader
    {
        Tags { "RenderPipeline" = "UniversalPipeline" "RenderType" = "Opaque" "Queue" = "Geometry+4" }
        Pass { Name "Main" Tags { "LightMode" = "UniversalForward" } Cull Off ZWrite On AlphaToMask On HLSLPROGRAM
            #pragma target 3.5
            #pragma vertex Vert
            #pragma fragment Frag
            #include "Sora.hlsl"
            #include "Chika.hlsl"
            TEXTURE2D(_Taka); SAMPLER(sampler_Taka); TEXTURE2D(_Nor); SAMPLER(sampler_Nor); TEXTURE2D(_Kage); SAMPLER(sampler_Kage); TEXTURE2D(_KusaE); SAMPLER(sampler_KusaE); TEXTURE2D(_Mura); SAMPLER(sampler_Mura);
            float4 _KusaK[2], _KiMae; float _Fuchi;      // 輪ごとの表（0 近く、1 遠く。どちらかは点の uv.w）：数, 間（m）, 遠さ, 伸び。_KiMae：見る向き xz と、見える角の cos
            struct VI { float3 pos : POSITION; float4 nor : NORMAL; float4 col : COLOR; float4 uv : TEXCOORD0; };
            struct VO { float4 cs : SV_POSITION; float3 p : TEXCOORD0; float4 uv : TEXCOORD1; float3 al : TEXCOORD2; float3 e : TEXCOORD3; float3 s : TEXCOORD4; };
            float2 H2(float2 p) { float3 q = frac(float3(p.xyx) * float3(0.1031, 0.1030, 0.0973)); q += dot(q, q.yzx + 33.33); return frac((q.xx + q.yz) * q.zy); }
            VO Vert(VI i)
            {
                VO o = (VO)0; o.cs = float4(2, 2, 2, 1); bool en = i.uv.w > 0.5; float4 K = _KusaK[en ? 1 : 0]; float n = K.x, s = K.y; float2 cam = _WorldSpaceCameraPos.xz + _Org.xz, cc = floor(cam / s), id = i.uv.xy + floor((cc - i.uv.xy) / n + 0.5) * n, r = H2(id + 3.0), r2 = H2(id + 57.0), w = (id + r) * s, dv = w - cam; float dh = length(dv);
                if (dh > K.z || K.w <= 0.0 || (en && dh < _KusaK[0].z * 0.60) || (dh > 2.0 && dot(dv, _KiMae.xy) < dh * _KiMae.z - 1.2)) return o;
                float W = ChikaW(w); if (W < 0.5) return o; float3 a0 = Lin(SAMPLE_TEXTURE2D_LOD(_Chika, sampler_Chika, w * _ChikaK.w, 0.5).rgb), al = Lin(SAMPLE_TEXTURE2D_LOD(_Chika, sampler_Chika, w * _ChikaK.w, 2.0).rgb), om = Sozai(a0); float4 nr = SAMPLE_TEXTURE2D_LOD(_Nor, sampler_Nor, w / 65536.0, 0); if (om.z * 1.5 + om.y * 0.25 > r2.x * 0.9 + 0.1 || (nr.b * 255.0 - 128.0) * 4.0 < 6.0) return o;
                float h = SAMPLE_TEXTURE2D_LOD(_Taka, sampler_Taka, (w + 8.0) / 65536.0, 0).r; h *= h; float3 kg = SAMPLE_TEXTURE2D_LOD(_Kage, sampler_Kage, w / 65536.0, 0).rgb; float mu = SAMPLE_TEXTURE2D_LOD(_Mura, sampler_Mura, w / 37.0, 0).r;
                float T = r2.y < 0.70 ? floor(r2.y / 0.70 * 4.999) : r2.y < 0.70 + 0.16 * smoothstep(0.35, 0.65, mu) ? 5.0 + step(0.5, r.x) : r2.y > 0.90 ? 7.0 : 2.0; float z = (0.80 + 0.45 * H2(id + 131.0).x) * (0.70 + 0.60 * mu) * (en ? 1.5 * smoothstep(0.60, 0.95, dh / _KusaK[0].z) : 1.0 + 0.9 * dh / K.z) * (1.0 - smoothstep(0.72, 1.0, dh / K.z * (0.88 + 0.24 * r.y))) * K.w; if (_Ashi[0].w > 0.0) z *= saturate(1.0 - (1.0 - Ashi(w)) * 1.35); if (z < 0.04) return o;
                float3 b = float3(w.x, h, w.y) - _Org.xyz, V = normalize(_WorldSpaceCameraPos - b), X0 = normalize(cross(float3(0, 1, 0), -V) + float3(1e-5, 0, 0)), Z0 = float3(-X0.z, 0, X0.x), Y = normalize(lerp(float3(0, 1, 0), cross(-V, X0), 0.55)); float ka = (r.y - 0.5) * 1.5; float3 X = X0 * cos(ka) + Z0 * sin(ka); float u = i.pos.x, v = i.pos.y * 0.5 + 0.5; bool ura = r.x > 0.5;
                o.p = b + X * u * (en ? 0.48 : 0.30) * max(z, 0.6) + Y * (v * 0.30 * z - 0.012) + X * v * v * sin(_Org.w * 1.7 + w.x * 0.7 + w.y * 0.5) * 0.012; o.uv = float4((fmod(T, 4.0) + 0.5 + (ura ? -0.495 : 0.495) * u) / 4.0, (floor(T / 4.0) + 0.006 + v * 0.988) / 2.0, v, u * 2.3 + r.x * 9.0); o.al = al * lerp(float3(0.90, 1.0, 0.90), float3(1.10, 1.03, 0.86), smoothstep(0.3, 0.7, mu) * 0.7 + 0.3 * r.y);
                float zz = kg.b * kg.b * 0.6, hk = smoothstep(zz - 0.012, zz + 0.04, _Hi.w + sqrt(max(h, 0.0)) * 0.00056); o.s = _HiC.rgb * hk * (0.55 + 0.45 * pow(saturate(dot(-V, _Hi.xyz)), 2.0) * 2.4); o.e = (_AmU.rgb + _AmS.rgb * 0.4) * (0.35 + 0.65 * kg.g) + Chochin(b + _Org.xyz + float3(0, 0.06, 0), normalize(V + float3(0, 1.2, 0))); o.e *= 0.35 + 0.65 * Ashi(w); o.cs = TransformWorldToHClip(o.p); return o;
            }
            float4 Frag(VO i) : SV_Target
            {
                float2 f = fwidth(i.uv.xy * float2(1280.0, 320.0)); float m = log2(max(max(f.x, f.y), 1.0)); float3 q = SAMPLE_TEXTURE2D(_KusaE, sampler_KusaE, i.uv.xy).rgb; float a = q.b * (1.0 + m * 0.35) - 0.40, gi = 0.5 + 0.22 * sin(i.uv.w * 9.1) + 0.28 * sin(i.uv.w * 23.7 + 1.3) * sin(i.uv.w * 51.0 + 0.4), ne = i.uv.z - 0.15 * gi * gi - 0.01; a = lerp(step(0.0, a) * step(0.0, ne), saturate(a / max(fwidth(a), 0.02) + 0.5) * smoothstep(0.0, 0.13, ne), _Fuchi); clip(a - 0.06);      // 根もとは、葉の幅ほどの細かいむらで、地面へとけこませる
                float k = smoothstep(0.0, 0.45, i.uv.z); float3 al = i.al * lerp(1.0, (0.42 + 1.55 * q.r) * lerp(float3(0.95, 1.02, 0.91), float3(1.13, 1.06, 0.86), smoothstep(0.40, 0.90, q.r)) * 1.02, k);
                float ao = lerp(0.86, 1.0, k) * (0.45 + 0.75 * q.g); return float4(Dashi(Moya(al * (i.e * ao + i.s * lerp(_Hi.y, 0.52, k) * q.g), i.p)), a);
            }
            ENDHLSL }
    }
}

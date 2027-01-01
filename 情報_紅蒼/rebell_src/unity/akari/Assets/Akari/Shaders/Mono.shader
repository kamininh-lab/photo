// 家・道・空港・灯台など、形のある物。点の色の a：0 ふつう、0.10 路面の標識、0.25 窓（灯りがつく）、0.92 つやのある塗り（飛行機）、0.5 いつも光る灯り、0.75 家の壁（窓は模様で描く）
Shader "Akari/Mono"
{
    Properties { _Cull ("Cull", Float) = 2 _Bias ("Bias", Float) = 0 _Michi ("Road", Float) = 0 _Hitori ("Alone", Float) = 0 }
    SubShader
    {
        Tags { "RenderPipeline" = "UniversalPipeline" "RenderType" = "Opaque" "Queue" = "Geometry+1" }
        Pass { Name "Main" Tags { "LightMode" = "UniversalForward" } Cull [_Cull] ZWrite On Offset [_Bias], [_Bias] HLSLPROGRAM
            #pragma target 3.5
            #pragma vertex Vert
            #pragma fragment Frag
            #define KZ_UKERU
            #include "Sora.hlsl"
            #include "Chika.hlsl"
            TEXTURE2D(_Kage); SAMPLER(sampler_Kage); TEXTURE2D(_Akari); SAMPLER(sampler_Akari); TEXTURE2D(_Mura); SAMPLER(sampler_Mura); float _Michi, _Hitori, _Cull, _Bias; float4 _Nuri; float4 _Maru;      // _Maru：描く遠さ
            struct VI { float3 pos : POSITION; float4 nor : NORMAL; float4 col : COLOR; float4 uv : TEXCOORD0; }; struct VO { float4 cs : SV_POSITION; float3 p : TEXCOORD0; float3 n : TEXCOORD1; float4 c : TEXCOORD2; float4 uv : TEXCOORD3; float4 k : TEXCOORD4; };
            VO Vert(VI i)
            {
                VO o; o.p = TransformObjectToWorld(i.pos); o.n = mul((float3x3)unity_ObjectToWorld, i.nor.xyz * 2.0 - 1.0); o.c = i.col; o.uv = i.uv; float2 w = o.p.xz + _Org.xz; float3 kg = SAMPLE_TEXTURE2D_LOD(_Kage, sampler_Kage, w / 65536.0, 0).rgb; float z = kg.b * kg.b * 0.6, h = o.p.y + _Org.y;
                o.k.x = _Hitori > 0.5 ? 1.0 : smoothstep(z - 0.012, z + 0.04, _Hi.w + sqrt(max(h, 0.0)) * 0.00056); o.k.y = _Hitori > 0.5 ? 1.0 : kg.g; o.k.z = _Hitori > 0.5 ? _Hitori - 1.0 : SAMPLE_TEXTURE2D_LOD(_Akari, sampler_Akari, w / 65536.0, 0).r; o.k.w = _KumoK.z <= 0.0 ? 1.0 : 1.0 - _KumoK.z * smoothstep(0.55, 0.68, SAMPLE_TEXTURE2D_LOD(_Mura, sampler_Mura, (w + _KumoK.xy) / _KumoK.w, 0).r); if (_Hitori < 0.5) o.p.y -= Marumi(o.p); o.cs = TransformWorldToHClip(o.p); return o;
            }
            float4 Frag(VO i, bool front : SV_IsFrontFace) : SV_Target
            {
                float3 N = normalize(i.n); if (!front) N = -N; float3 al = Lin(i.c.rgb) * (_Nuri.w > 0.0 ? _Nuri.rgb : 1.0); float3 v = _WorldSpaceCameraPos - i.p; float d = length(v); float3 V = v / max(d, 0.01); float a = i.c.a; float mado = 0.0, L = i.k.z; float3 hi = 0.0;
                if (_Michi > 0.5 && i.uv.w > 0.1)
                {
                    // 道：本物の写真の色を半分。白線、わだち、舗装の粒、ひび
                    clip(4200.0 - d); float2 w = i.p.xz + _Org.xz; float W = ChikaW(w), x = i.uv.x * i.uv.w, e = i.uv.w - abs(x), f = max(fwidth(x), 0.004); if (W > 0.01) { float3 ph = Lin(SAMPLE_TEXTURE2D_BIAS(_Chika, sampler_Chika, w * _ChikaK.w, 1.0).rgb); float g = dot(ph, float3(0.33, 0.45, 0.22)); al = lerp(al, lerp(g.xxx, ph, 0.4), W * 0.55 * smoothstep(0.35, 0.05, abs(g - 0.11))); }
                    float n = SAMPLE_TEXTURE2D(_Mura, sampler_Mura, w / 61.0).r, wa = exp(-pow((abs(abs(x) - i.uv.w * 0.5) - 0.75) / 0.34, 2.0)); al *= (0.80 + 0.40 * n) * (1.0 - 0.13 * wa) * Komaka(i.p.xz, float3(0.0, 0.0, 1.0)); al = lerp(al, al * 0.72 + float3(0.020, 0.018, 0.012), (1.0 - smoothstep(0.0, 0.45, e)) * 0.7);
                    float l1 = fmod(i.uv.z + 0.25, 2.0) >= 1.0 ? 1.0 : 0.0, l2 = i.uv.z > 1.5 ? 1.0 : 0.0, sen = l1 * saturate((0.075 - abs(x)) / f + 0.5) * min(1.0, 0.15 / f) * step(frac(i.uv.y / 12.0), 0.5) + l2 * saturate((0.075 - abs(e - 0.45)) / f + 0.5) * min(1.0, 0.15 / f); al = lerp(al, 0.50, saturate(sen) * (0.55 + 0.45 * n) * exp(-d / 900.0));
                }
                else if (_Hitori < 0.5) al *= lerp(1.0, SAMPLE_TEXTURE2D(_Kome, sampler_Kome, (abs(N.y) > 0.6 ? i.p.xz : float2(i.p.x + i.p.z, i.p.y)) / 4.3).b * 2.0, 0.8);
                float3 utsuri = 0.0;
                if (a > 0.05 && a < 0.15)
                {
                    // 路面の標識：下の写真の明るさ（タイヤの跡）をうつし、粒と、すり切れを足す
                    float2 w = i.p.xz + _Org.xz; float W = ChikaW(w), g = 0.24; if (W > 0.01) g = lerp(g, dot(Lin(SAMPLE_TEXTURE2D_BIAS(_Chika, sampler_Chika, w * _ChikaK.w, 0.5).rgb), float3(0.33, 0.45, 0.22)), W); float ko = SAMPLE_TEXTURE2D(_Kome, sampler_Kome, i.p.xz / 5.0).b * 2.0, mu = SAMPLE_TEXTURE2D(_Mura, sampler_Mura, w / 29.0).r, hage = smoothstep(0.50, 0.85, mu * 0.75 + (1.0 - ko) * 0.55);
                    al *= lerp(0.34, 0.74, smoothstep(0.07, 0.30, g)) * (0.72 + 0.28 * ko); al = lerp(al, 0.11 * ko, hage * 0.65);
                }
                if (a > 0.85) { float nv = saturate(dot(N, V)), F = 0.05 + 0.95 * pow(1.0 - nv, 5.0); float3 R = reflect(-V, N), M = normalize(V + _Hi.xyz); utsuri = SkyBase(normalize(float3(R.x, abs(R.y) + 0.03, R.z))) * F * 0.85 + _HiC.rgb * i.k.x * i.k.w * pow(saturate(dot(N, M)), 420.0) * 7.0; }
                if (a > 0.65 && a < 0.85) { float2 q = i.uv.xy * float2(1.0 / 2.6, 1.0 / 2.9), f = frac(q), id = floor(q); float r = frac(sin(dot(id + i.uv.z * 37.0, float2(12.9898, 78.233))) * 43758.5453); float m = step(0.22, f.x) * step(f.x, 0.78) * step(0.32, f.y) * step(f.y, 0.80) * step(0.0, id.y); m = lerp(0.20, m, exp(-d / 420.0)); al = lerp(al, float3(0.05, 0.07, 0.09), m * 0.75); float on = step(frac(i.uv.z * 7.31 + 0.13) * 0.92 + 0.03, L); hi = lerp(float3(1.0, 0.44, 0.13), float3(1.0, 0.66, 0.34), r) * m * on * (r < 0.72 ? 1.0 : 0.15) * (0.45 + 0.95 * _AmU.w); al *= 1.0; }
                else if (a > 0.15 && a < 0.35) { float3 NG = normalize(N + (frac(floor(i.p.xyz * 0.45).yzx * float3(0.37, 0.71, 0.53)) - 0.5) * 0.02), R = reflect(-V, NG); float F = 0.06 + 0.94 * pow(1.0 - saturate(dot(NG, V)), 5.0); hi = al * (0.10 + 1.5 * _AmU.w) * L; utsuri = SkyBase(normalize(float3(R.x, abs(R.y) + 0.02, R.z))) * F * 1.2 + _HiC.rgb * i.k.x * i.k.w * smoothstep(0.9990, 0.9999, dot(R, _Hi.xyz)) * 30.0 * F; al = al * 0.05 + 0.010; }
                else if (a > 0.40 && a < 0.60) { hi = al * (0.9 + 2.4 * _AmU.w) * (_Hitori > 0.5 ? L : max(L, 0.15)); }
                float su = saturate(dot(N, _Hi.xyz)) * i.k.x * i.k.w; if (_Hitori < 0.5 && su > 0.0) su *= KzS(i.p + _Org.xyz + N * 0.35); float3 c = al * (_HiC.rgb * su * 1.15 + (_AmU.rgb * (0.55 + 0.45 * N.y) + _AmS.rgb * (0.5 - 0.5 * N.y)) * (0.35 + 0.65 * i.k.y)) + hi + utsuri; if (_Hitori < 0.5) c += (al + 0.02) * float3(1.0, 0.58, 0.26) * L * _AmU.w * (_Michi > 0.5 ? 0.42 : 0.035 + 0.13 * saturate(1.0 - N.y)); if (_Michi > 0.5) c += lerp(SkyBase(normalize(reflect(-V, N) + float3(0.0, 0.25, 0.0))) * 0.10, _HiC.rgb * su * 1.6, 0.25) * pow(1.0 - saturate(dot(N, V)), 5.0) * 0.5; else c += al * _HiC.rgb * pow(1.0 - saturate(dot(N, V)), 4.0) * saturate(dot(-V, _Hi.xyz)) * i.k.x * 0.25;
                return float4(Dashi(_Hitori > 0.5 ? c : Moya(c, i.p)), 1.0);
            }
            ENDHLSL }
        Pass { Name "Kage" Tags { "LightMode" = "AkariKage" } Cull Off ZWrite On ColorMask 0 HLSLPROGRAM
            #pragma target 3.5
            #pragma vertex V3
            #pragma fragment F3
            #include "Sora.hlsl"
            struct VI { float3 pos : POSITION; }; struct VO { float4 cs : SV_POSITION; };
            VO V3(VI i) { VO o; o.cs = KzClip(TransformObjectToWorld(i.pos) + _Org.xyz); return o; }
            float4 F3(VO i) : SV_Target { return 0.0; }
            ENDHLSL }
        Pass { Name "Occ" Tags { "LightMode" = "AkariOcc" } Cull Off ZWrite On HLSLPROGRAM
            #pragma target 3.5
            #pragma vertex V2
            #pragma fragment F2
            #include "Sora.hlsl"
            float4 _Dr; struct VI { float3 pos : POSITION; }; struct VO { float4 cs : SV_POSITION; float z : TEXCOORD0; };
            VO V2(VI i) { VO o; float3 p = TransformObjectToWorld(i.pos); o.cs = TransformWorldToHClip(p); o.z = dot(_Dr, float4(p, 1.0)); return o; }
            float4 F2(VO i) : SV_Target { return float4(0, i.z, 0, 0); }
            ENDHLSL }
    }
}

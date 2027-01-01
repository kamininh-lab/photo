// 近くの森の木。格子の上に置いた木を、見る人について回しながら、本物の高さと森の場所に立たせる（形は動かず、番地だけが入れかわる）
Shader "Akari/Ki"
{
    Properties { _Shu ("Kind (0 forest 1 palm)", Float) = 0 }
    SubShader
    {
        Tags { "RenderPipeline" = "UniversalPipeline" "RenderType" = "Opaque" "Queue" = "Geometry+2" }
        Pass { Name "Main" Tags { "LightMode" = "UniversalForward" } Cull Off ZWrite On HLSLPROGRAM
            #pragma target 3.5
            #pragma vertex Vert
            #pragma fragment Frag
            #include "Sora.hlsl"
            TEXTURE2D(_Taka); SAMPLER(sampler_Taka); TEXTURE2D(_Nor); SAMPLER(sampler_Nor); TEXTURE2D(_Kage); SAMPLER(sampler_Kage); TEXTURE2D(_Riku); SAMPLER(sampler_Riku); float4 _Koushi; float _Shu, _Uchi;      // 格子：数, 間（m）, 遠さ, 大きさ
            struct VI { float3 pos : POSITION; float4 nor : NORMAL; float4 col : COLOR; float4 uv : TEXCOORD0; }; struct VO { float4 cs : SV_POSITION; float3 p : TEXCOORD0; float3 n : TEXCOORD1; float3 c : TEXCOORD2; float2 k : TEXCOORD3; };
            float2 H2(float2 p) { float3 q = frac(float3(p.xyx) * float3(0.1031, 0.1030, 0.0973)); q += dot(q, q.yzx + 33.33); return frac((q.xx + q.yz) * q.zy); }
            VO Vert(VI i)
            {
                VO o; float n = _Koushi.x, s = _Koushi.y; float2 cam = _WorldSpaceCameraPos.xz + _Org.xz, cc = floor(cam / s), slot = i.uv.xy; float2 id = slot + floor((cc - slot) / n + 0.5) * n; float2 r = H2(id + 7.0), r2 = H2(id + 91.0); float2 w = (id + 0.15 + r * 0.7) * s, u = w / 65536.0;
                float h = SAMPLE_TEXTURE2D_LOD(_Taka, sampler_Taka, u + 8.0 / 65536.0, 0).r; h *= h; float3 kg = SAMPLE_TEXTURE2D_LOD(_Kage, sampler_Kage, u, 0).rgb; float4 nr = SAMPLE_TEXTURE2D_LOD(_Nor, sampler_Nor, u, 0); float sd = (nr.b * 255.0 - 128.0) * 4.0; float3 al = Lin(SAMPLE_TEXTURE2D_LOD(_Riku, sampler_Riku, u, 0).rgb); float mi = saturate((al.g - max(al.r, al.b)) * 26.0 - 0.10);
                float ny = 1.0 - dot(nr.xy * 2.0 - 1.0, nr.xy * 2.0 - 1.0); float ok = _Shu < 0.5 ? step(0.45, kg.r * mi) * step(14.0, sd) : step(0.72, r2.y) * step(11.0, sd) * step(sd, 62.0) * step(h, 9.0) * step(0.9, ny); float d = distance(float3(w.x, h, w.y) - _Org.xyz, _WorldSpaceCameraPos), f = (1.0 - smoothstep(_Koushi.z * 0.72, _Koushi.z, d)) * smoothstep(_Uchi * 0.8, _Uchi + 0.01, d); if (_Shu > 0.5) { float2 kq = w - float2(60275.5, 50614.5); float ax = kq.x * 0.9018 - kq.y * 0.4321, az = kq.x * 0.4321 + kq.y * 0.9018; if (abs(ax) < 330.0 && abs(az) < 1400.0) ok = 0.0; } float z = ok * f * _Koushi.w * (0.72 + 0.62 * r2.x); 
                float a = r.x * 6.2832; float2x2 M = float2x2(cos(a), -sin(a), sin(a), cos(a)); float3 q = i.pos; q.xz = mul(M, q.xz); float3 N = i.nor.xyz * 2.0 - 1.0; N.xz = mul(M, N.xz); q.x += sin(_Org.w * 1.3 + r.y * 6.0) * 0.025 * max(q.y, 0.0) * 0.6; o.p = float3(w.x, h, w.y) - _Org.xyz + q * max(z, 0.0); if (z <= 0.0) o.p = float3(0, -9000, 0);
                o.n = N; float3 kc = lerp(float3(0.045, 0.105, 0.028), float3(0.066, 0.128, 0.034), r2.y); o.c = _Shu < 0.5 ? lerp(al, kc, 0.38) * (0.42 + 0.60 * i.col.g) * float3(0.94, 0.90, 1.06) : Lin(i.col.rgb); float zz = kg.b * kg.b * 0.6; o.k = float2(smoothstep(zz - 0.012, zz + 0.04, _Hi.w + sqrt(h) * 0.00056), kg.g); o.p.y -= Marumi(o.p); o.cs = TransformWorldToHClip(o.p); return o;
            }
            float4 Frag(VO i, bool front : SV_IsFrontFace) : SV_Target
            {
                float3 N = normalize(i.n), V = normalize(_WorldSpaceCameraPos - i.p); if (_Shu > 0.5 && !front) N = -N;
                // 葉のかたまり：なめらかな玉に見えないよう、向きと明るさを、枝先ほどの大きさでゆらす。遠くでは消す
                float3 w = i.p + _Org.xyz, c0 = i.c; float e = _Shu < 0.5 ? 1.0 - smoothstep(420.0, 1500.0, distance(i.p, _WorldSpaceCameraPos)) : 0.0; if (e > 0.0) { float3 q = w * 1.55 + sin(w.zxy * 0.93 + 1.7) * 1.4, s1 = sin(q + sin(q.yzx * 1.31) * 1.2), s2 = sin(q.zxy * 2.63 + s1.yzx * 1.6); float3 m = s1 * 0.62 + s2 * 0.48; N = normalize(N + m * 0.62 * e); c0 *= 1.0 + e * (0.34 * (m.x * m.y + m.z * 0.55) - 0.10); }
                float nl = saturate((dot(N, _Hi.xyz) + 0.15) / 1.15); float3 c = c0 * (_HiC.rgb * nl * i.k.x * 1.25 + (_AmU.rgb * (0.5 + 0.5 * N.y) + _AmS.rgb * (0.5 - 0.5 * N.y)) * (0.35 + 0.65 * i.k.y));
                c += c0 * float3(1.05, 1.0, 0.35) * _HiC.rgb * pow(saturate(dot(-V, _Hi.xyz)), 3.0) * i.k.x * 0.42 * (0.4 + 0.6 * N.y); return float4(Dashi(Moya(c, i.p)), 1.0);
            }
            ENDHLSL }
    }
}

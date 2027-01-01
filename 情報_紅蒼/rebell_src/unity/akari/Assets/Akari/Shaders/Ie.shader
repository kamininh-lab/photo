// 家。形は MachiView.cs（国土地理院の地図の、本物の家の形）。壁の窓・ベランダ・店先、屋根の継ぎ目・かわら・しみは、ここで描く。
// 点の色の a：0.75 壁、0.92 屋根、0.25 つやのある塗り（車・舟）、0.5 ガラス、0 ただの色。uv：m の数（壁は、横と地面からの高さ。屋根は、軒ぞいと勾配ぞい）、家ごとのばらつき、壁は「種 + 高さ / 64」・屋根は材（0 金物、1 かわら、2 コンクリート）。向きの w：壁の横の長さ / 64
Shader "Akari/Ie"
{
    SubShader
    {
        Tags { "RenderPipeline" = "UniversalPipeline" "RenderType" = "Opaque" "Queue" = "Geometry+1" }
        Pass { Name "Main" Tags { "LightMode" = "UniversalForward" } Cull Off ZWrite On HLSLPROGRAM
            #pragma target 3.5
            #pragma vertex Vert
            #pragma fragment Frag
            #define KZ_UKERU
            #include "Sora.hlsl"
            #include "Chika.hlsl"
            TEXTURE2D(_Taka); SAMPLER(sampler_Taka);
            #include "Men.hlsl"
            TEXTURE2D(_Kage); SAMPLER(sampler_Kage); TEXTURE2D(_Akari); SAMPLER(sampler_Akari); TEXTURE2D(_Mura); SAMPLER(sampler_Mura);
            struct VI { float3 pos : POSITION; float4 nor : NORMAL; float4 col : COLOR; float4 uv : TEXCOORD0; }; struct VO { float4 cs : SV_POSITION; float3 p : TEXCOORD0; float4 n : TEXCOORD1; float4 c : TEXCOORD2; float4 uv : TEXCOORD3; float4 k : TEXCOORD4; };
            VO Vert(VI i)
            {
                VO o; o.p = TransformObjectToWorld(i.pos); o.n = float4(i.nor.xyz * 2.0 - 1.0, i.nor.w * 63.75); o.c = i.col; o.uv = i.uv; float2 w = o.p.xz + _Org.xz; float3 kg = SAMPLE_TEXTURE2D_LOD(_Kage, sampler_Kage, w / 65536.0, 0).rgb; float z = kg.b * kg.b * 0.6, h = o.p.y + _Org.y;
                o.k.x = smoothstep(z - 0.012, z + 0.04, _Hi.w + sqrt(max(h, 0.0)) * 0.00056); o.k.y = kg.g; o.k.z = SAMPLE_TEXTURE2D_LOD(_Akari, sampler_Akari, w / 65536.0, 0).r; o.k.w = _KumoK.z <= 0.0 ? 1.0 : 1.0 - _KumoK.z * smoothstep(0.55, 0.68, SAMPLE_TEXTURE2D_LOD(_Mura, sampler_Mura, (w + _KumoK.xy) / _KumoK.w, 0).r); float td = distance(o.p, _WorldSpaceCameraPos); if (td > 600.0) { float h0 = SAMPLE_TEXTURE2D_LOD(_Taka, sampler_Taka, (w + 8.0) / 65536.0, 0).r; o.p.y += min(Nemoto(w) - h0 * h0, 0.0) - max(td - 900.0, 0.0) * 0.0012; }
                o.p.y -= Marumi(o.p); o.cs = TransformWorldToHClip(o.p); return o;
            }
            float H1(float3 p) { p = frac(p * float3(0.1031, 0.1130, 0.1370)); p += dot(p, p.yzx + 33.33); return frac((p.x + p.y) * p.z); }
            // a から b までの帯が、幅 f の画素をおおう割合
            float Obi(float x, float a, float b, float f) { return saturate((x - a) / f + 0.5) - saturate((x - b) / f + 0.5); }
            float4 Frag(VO i, bool front : SV_IsFrontFace) : SV_Target
            {
                float3 N = normalize(i.n.xyz); if (!front) N = -N; float3 al = Lin(i.c.rgb), v = _WorldSpaceCameraPos - i.p; float d = length(v); float3 V = v / max(d, 0.01); float a = i.c.a, L = i.k.z, r = (max(floor(i.uv.z * 509.0), 0.0) + 0.5) / 509.0, ao = 1.0, garasu = 0.0, tsuya = 0.0, ara = 0.20; float3 hi = 0.0, NG = N; float2 f = max(fwidth(i.uv.xy), 0.0005);
                float on = step(frac(r * 7.31 + 0.13) * 0.92 + 0.03, L);
                if (a > 0.65 && a < 0.85)
                {
                    float u = i.uv.x, y = i.uv.y, sh = floor(i.uv.w), H = (i.uv.w - sh) * 64.0, nagasa = max(i.n.w, 0.5); bool con = sh > 0.5 && sh < 2.5; float hS = H / max(1.0, floor(H / (con ? 3.0 : 2.65) + 0.27)), nB = max(1.0, floor(nagasa / (con ? 3.3 : 2.75) + 0.3)), b = nagasa / nB, s = floor(max(y, 0.0) / hS), id = floor(clamp(u / b, 0.0, nB - 0.01)), x = u - (id + 0.5) * b, t = y - s * hS;
                    float h = H1(float3(id + 3.0, s + r * 91.0, r * 733.0 + sh * 7.0)), h2 = frac(h * 57.31), h3 = frac(h * 191.7), fx = max(f.x, 0.004), fy = max(f.y, 0.004), ko = 1.0 - smoothstep(0.35, 1.3, max(fx, fy));      // ko：模様が見える近さ
                    // 壁の地：しみと、雨だれ
                    float shimi = SAMPLE_TEXTURE2D(_Mura, sampler_Mura, float2(u * 0.021 + r * 7.0, y * 0.032 + r * 3.0)).r, tare = SAMPLE_TEXTURE2D(_Mura, sampler_Mura, float2(u * 0.16 + r * 5.0, y * 0.006 + r)).r; al *= lerp(1.0, 0.74 + 0.52 * shimi, 0.75) * (1.0 - 0.34 * smoothstep(0.50, 0.72, tare) * smoothstep(-0.5, 3.0, y)) * lerp(1.0, SAMPLE_TEXTURE2D(_Kome, sampler_Kome, float2(u, y) / 3.1 + r).b * 2.0, 0.8);
                    float ao0 = lerp(0.62, 1.0, smoothstep(0.0, 1.1, y)); if (!con) { ao0 *= lerp(0.55, 1.0, smoothstep(0.05, 0.95, H - y)); al = lerp(al, 0.19 * (0.8 + 0.4 * shimi), Obi(y, -9.0, 0.38, fy) * 0.8); if (r > 0.45) al *= 1.0 - 0.28 * Obi(frac(y / 0.303) * 0.303, 0.0, 0.016, fy) * ko; }      // 土台と、横張りの板の目
                    float w = 1.68, si = 0.90, to = 2.02, doa = 0.0, mise = 0.0; float3 waku = r < 0.34 ? float3(0.42, 0.43, 0.44) : r < 0.66 ? float3(0.070, 0.058, 0.050) : float3(0.62, 0.62, 0.60);
                    if (sh < 0.5) { float q = h + (s > 0.5 ? 0.18 : 0.0); if (q < 0.34) { si = s > 0.5 ? 0.42 : 0.16; } else if (q < 0.62) { } else if (q < 0.80) { w = 0.62; si = 1.28; to = 1.88; } else if (q < 0.90 && s < 0.5) { w = 0.88; si = 0.05; doa = 1.0; } else w = 0.0; }
                    else if (sh < 1.5) { w = min(b - 0.9, 2.1); si = 0.88; to = 2.14; if (h > 0.80) { w = 0.7; si = 1.35; } if (h > 0.93) w = 0.0; if (s < 0.5 && r > 0.52) { mise = 1.0; w = b - 0.34; si = 0.10; to = 2.42; } }
                    else if (sh < 2.5) { w = min(b - 0.5, 2.6); si = 0.06; to = 2.10; }
                    else { w = h < 0.45 ? 0.55 : 0.0; si = 1.30; to = 1.85; }
                    w = min(w, b - 0.25); to = min(to, hS - 0.25); float ana = w > 0.3 ? Obi(x, -w * 0.5, w * 0.5, fx) * Obi(t, si, to, fy) : 0.0, oku = w > 0.3 ? Obi(x, -w * 0.5 + 0.05, w * 0.5 - 0.05, fx) * Obi(t, si + 0.05, to - 0.05, fy) : 0.0; if (w > 1.2) oku *= 1.0 - Obi(x, -0.032, 0.032, fx); if (mise > 0.5) oku *= 1.0 - Obi(frac(x / 0.95 + 0.5) * 0.95, 0.0, 0.05, fx);
                    float pic = 1.0 - smoothstep(0.5, 2.2, max(fx, fy)); ana *= pic; oku *= pic; float heikin = (1.0 - pic) * (con ? 0.34 : 0.17);
                    if (sh > 1.5 && sh < 2.5)
                    {
                        // ベランダ：腰の壁の奥は、暗くくぼむ
                        float kubo = Obi(t, 1.12, hS - 0.22, fy) * pic, kabe = Obi(abs(x), b * 0.5 - 0.07, b, fx); ao0 *= lerp(1.0, 0.34, kubo * (1.0 - kabe)); ao0 *= 1.0 - 0.30 * Obi(t, hS - 0.22, hS - 0.16, fy) * ko; al = lerp(al, al * 1.12, Obi(t, 0.0, 1.12, fy) * pic); oku *= kubo; ana *= kubo;
                    }
                    else { ao0 *= 1.0 - 0.45 * (w > 0.3 ? Obi(x, -w * 0.5 - 0.08, w * 0.5 + 0.08, fx) * Obi(t, to, to + 0.10, fy) : 0.0) * ko; al *= 1.0 - 0.20 * (w > 0.3 ? Obi(x, -w * 0.5, w * 0.5, fx) * Obi(t, si - 0.55, si - 0.03, fy) : 0.0) * shimi * ko; if (sh < 0.5 && si < 0.5 && doa < 0.5 && h2 < 0.55) al = lerp(al, al * 0.78 + 0.03, Obi(x, w * 0.5 + 0.03, w * 0.5 + 0.50, fx) * Obi(t, si - 0.05, to + 0.08, fy) * ko); if (con) al *= 1.0 - 0.16 * Obi(t, -0.02, 0.10, fy) * ko; }
                    al = lerp(al, waku * (0.8 + 0.3 * shimi), ana);
                    // 看板（文字は無い、色の帯）
                    if (mise > 0.5) { float ka = Obi(t, 2.52, min(3.02, hS - 0.04), fy) * Obi(x, -b * 0.5 + 0.10, b * 0.5 - 0.10, fx) * step(h3, 0.72) * pic; float3 iro = h2 < 0.24 ? float3(0.46, 0.055, 0.040) : h2 < 0.42 ? float3(0.035, 0.11, 0.33) : h2 < 0.55 ? float3(0.50, 0.33, 0.045) : h2 < 0.68 ? float3(0.045, 0.21, 0.10) : float3(0.58, 0.57, 0.53); al = lerp(al, iro, ka * 0.9); hi += iro * ka * on * (0.25 + 1.9 * _AmU.w); }
                    // ガラス：奥は暗く、所々にカーテン。空と夕日をはね返す
                    float cur = step(h2, sh < 0.5 ? 0.46 : 0.34) * step(0.5, 1.0 - doa) * (1.0 - mise), maku = cur * (h3 < 0.5 ? 1.0 : saturate(Obi(abs(x), w * 0.22, w, fx))); float3 uchi = lerp(float3(0.014, 0.015, 0.016), float3(0.30, 0.275, 0.23) * (0.55 + 0.45 * sin(x * 42.0) * ko), maku * 0.62); if (doa > 0.5) { uchi = float3(0.085, 0.060, 0.042); garasu = oku * 0.25; } else garasu = oku; al = lerp(al, uchi, oku); al = lerp(al, al * 0.55, heikin); garasu += heikin * 0.55;
                    NG = normalize(N + (float3(h, h2, h3) - 0.5) * 0.035); ao = lerp(ao0, 1.0, oku * 0.4);
                    // 夜の窓：天井の明かりから、下へ暗く
                    float mieru = (doa > 0.5 ? 0.0 : 1.0) * (h3 < (mise > 0.5 ? 0.9 : 0.74) ? 1.0 : 0.10); hi += lerp(float3(1.0, 0.44, 0.13), float3(1.0, 0.66, 0.34), h2) * on * (oku * mieru * (0.55 + 0.55 * saturate((t - si) / 1.3)) * (0.75 + 0.5 * maku) + heikin * 0.45) * (0.42 + 1.05 * _AmU.w);
                }
                else if (a > 0.85)
                {
                    al = lerp(dot(al, float3(0.30, 0.55, 0.15)).xxx, al, 0.84); float2 q = i.uv.xy; float za = i.uv.w, fm = max(f.x, f.y), shimi = SAMPLE_TEXTURE2D(_Mura, sampler_Mura, q * 0.019 + r * 9.0).r, me = SAMPLE_TEXTURE2D(_Kome, sampler_Kome, q / 6.3 + r).b * 2.0;
                    // 本物の屋根の、むら（空中写真の明暗）
                    float2 w = i.p.xz + _Org.xz; float W = ChikaW(w); if (W > 0.01) { float3 ph = Lin(SAMPLE_TEXTURE2D_BIAS(_Chika, sampler_Chika, w * _ChikaK.w, 0.7).rgb); float m0 = dot(al, float3(0.3, 0.6, 0.1)), m1 = dot(ph, float3(0.3, 0.6, 0.1)); al *= lerp(1.0, clamp((m1 + 0.02) / (m0 + 0.02), 0.55, 1.55), 0.62 * W); }
                    if (za < 0.5)
                    {
                        // 金物：たての継ぎ目、さび、つや
                        float c = frac(q.x / 0.455) * 0.455, k = 1.0 - smoothstep(0.10, 0.42, fm); al *= 1.0 + (0.55 * Obi(c, 0.0, 0.030, f.x) - 0.50 * Obi(c, 0.030, 0.062, f.x)) * k; float sabi = smoothstep(0.60 - 0.22 * frac(r * 13.7), 0.80, SAMPLE_TEXTURE2D(_Mura, sampler_Mura, float2(q.x * 0.11, q.y * 0.025) + r * 4.0).r * 0.6 + shimi * 0.5) * step(0.45, frac(r * 5.3)); al = lerp(al, float3(0.155, 0.070, 0.036) * (0.7 + 0.6 * me), sabi * 0.55); al *= lerp(1.0, me, 0.35); tsuya = 1.0 - sabi * 0.7; ara = 0.30 + 0.15 * shimi;
                    }
                    else if (za < 1.5)
                    {
                        // かわら：段と、山
                        float y = frac(q.y / 0.265) * 0.265, x = frac(q.x / 0.30 + 0.5 * step(0.5, frac(q.y / 0.53))) , k = 1.0 - smoothstep(0.07, 0.24, fm); al *= lerp(1.0, (0.70 + 0.50 * saturate(y / 0.20)) * (0.80 + 0.40 * sin(x * 3.1416)) * (1.0 - 0.45 * Obi(y, 0.0, 0.022, f.y)) * 1.02, k); al *= lerp(1.0, 0.72 + 0.56 * shimi, 0.7) * lerp(1.0, me, 0.5); tsuya = 0.35; ara = 0.42;
                    }
                    else { float kuro = smoothstep(0.48, 0.74, shimi * 0.62 + SAMPLE_TEXTURE2D(_Mura, sampler_Mura, q.yx * 0.063 + r * 2.0).r * 0.46); al *= (1.0 - 0.42 * kuro) * lerp(1.0, me, 0.9); tsuya = 0.10; ara = 0.55; }
                }
                else if (a > 0.15 && a < 0.35) { tsuya = 1.0; ara = 0.16; }
                else if (a > 0.40) { garasu = 1.0; al = 0.010; }
                else if (a > 0.07)
                {
                    // ブロック塀：目地、笠木、雨だれ、足もとの土よごれ
                    float u = i.uv.x, y = i.uv.y, h = i.uv.w, ko = 1.0 - smoothstep(0.05, 0.20, max(f.x, f.y)), me = 1.0 - Obi(frac(y / 0.20) * 0.20, 0.0, 0.012, f.y) * 0.45 - Obi(frac(u / 0.40 + 0.5 * step(0.5, frac(y / 0.40))) * 0.40, 0.0, 0.012, f.x) * 0.45, tare = SAMPLE_TEXTURE2D(_Mura, sampler_Mura, float2(u * 0.13 + r * 7.0, y * 0.012 + r)).r, shimi = SAMPLE_TEXTURE2D(_Mura, sampler_Mura, float2(u, y) * 0.05 + r * 3.0).r;
                    al *= lerp(1.0, me, ko) * (1.0 - 0.45 * smoothstep(0.46, 0.72, tare)) * (0.72 + 0.56 * shimi) * lerp(1.0, SAMPLE_TEXTURE2D(_Kome, sampler_Kome, float2(u, y) / 2.3 + r).b * 2.0, 0.8); al *= lerp(1.0, 1.16, Obi(y, h - 0.06, h + 0.5, f.y)); ao = lerp(0.50, 1.0, smoothstep(0.0, 0.75, y));
                }
                else if (a > 0.02)
                {
                    // 生け垣：葉のかたまりの明暗
                    float2 q = float2(i.uv.x + r * 9.0, i.uv.y); float3 k1 = SAMPLE_TEXTURE2D(_Kome, sampler_Kome, q / 2.9).rgb, k2 = SAMPLE_TEXTURE2D(_Kome, sampler_Kome, q.yx / 0.97 + 0.3).rgb; float g1 = SAMPLE_TEXTURE2D(_Mura, sampler_Mura, q * 0.35).r; al *= (0.30 + 1.25 * k1.r * k1.r * 2.0) * (0.45 + 1.1 * k2.r) * (0.55 + 0.9 * g1); N = normalize(N + (float3(k1.r, k2.r, k2.g) - 0.5) * 1.5 + float3(0.0, 0.25, 0.0)); ao = lerp(0.42, 1.0, smoothstep(0.0, i.uv.w, i.uv.y));
                }
                else { al *= lerp(1.0, SAMPLE_TEXTURE2D(_Kome, sampler_Kome, (i.p.xz + i.p.yy) / 3.7).b * 2.0, 0.7); }
                float nl = saturate(dot(N, _Hi.xyz)), su = i.k.x * i.k.w; if (su > 0.0 && (nl > 0.0 || garasu > 0.0)) su *= KzS(i.p + _Org.xyz + N * 0.35); float nv = saturate(dot(N, V));
                float3 c = al * (_HiC.rgb * nl * su * 1.10 + (_AmU.rgb * (0.55 + 0.45 * N.y) + _AmS.rgb * (0.5 - 0.5 * N.y)) * ao * (0.35 + 0.65 * i.k.y));
                // 空のうつりこみ。ガラスは鏡のように、金物は、ぼんやりと
                if (garasu > 0.01) { float gv = saturate(dot(NG, V)), F = 0.055 + 0.945 * pow(1.0 - gv, 5.0); float3 R = reflect(-V, NG), sora = SkyBase(normalize(float3(R.x, abs(R.y) + 0.02, R.z))); sora = lerp(float3(0.34, 0.40, 0.34) * (_AmS.rgb + _HiC.rgb * max(_Hi.y, 0.0)) * 0.35, sora, smoothstep(-0.05, 0.10, R.y)); c += sora * F * garasu * (0.4 + 0.6 * ao) * 1.35; c += _HiC.rgb * smoothstep(0.99900, 0.99990, dot(R, _Hi.xyz)) * 34.0 * F * garasu * su; }
                if (tsuya > 0.01) { float F = 0.045 + 0.955 * pow(1.0 - nv, 5.0) * (1.0 - ara); float3 R = reflect(-V, N), M = normalize(V + _Hi.xyz); R.y = abs(R.y) + ara * 0.5; float nh = saturate(dot(N, M)), a2 = ara * ara * ara * ara, q = nh * nh * (a2 - 1.0) + 1.0; c += SkyBase(normalize(R)) * F * tsuya * 0.8; c += _HiC.rgb * su * tsuya * min(nl * a2 / (q * q) * 0.25 * (0.045 + 0.955 * pow(1.0 - saturate(dot(V, M)), 5.0)) / max(nv * nl, 0.02), 3.0); }
                c += hi + (al + 0.02) * float3(1.0, 0.58, 0.26) * L * _AmU.w * (0.035 + 0.15 * saturate(1.0 - N.y)); return float4(Dashi(Moya(c, i.p)), 1.0);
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

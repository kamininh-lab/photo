// 家・道・空港・灯台など、形のある物。点の色の a：0 ふつう、0.10 路面の標識、0.25 窓（灯りがつく）、0.92 つやのある塗り（飛行機）、0.5 いつも光る灯り、0.45 提灯の紙、0.75 家の壁（窓は模様で描く）、0.38 気球の布、0.40 縄、0.615 籐、0.635 板と革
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
            TEXTURE2D(_Taka); SAMPLER(sampler_Taka);
            #include "Men.hlsl"
            TEXTURE2D(_Kage); SAMPLER(sampler_Kage); TEXTURE2D(_Akari); SAMPLER(sampler_Akari); TEXTURE2D(_Mura); SAMPLER(sampler_Mura); float _Michi, _Hitori, _Cull, _Bias; float4 _Nuri, _Gaso; float4 _Maru;      // _Maru：描く遠さ
            struct VI { float3 pos : POSITION; float4 nor : NORMAL; float4 col : COLOR; float4 uv : TEXCOORD0; }; struct VO { float4 cs : SV_POSITION; float3 p : TEXCOORD0; float3 n : TEXCOORD1; float4 c : TEXCOORD2; float4 uv : TEXCOORD3; float4 k : TEXCOORD4; };
            VO Vert(VI i)
            {
                VO o; o.p = TransformObjectToWorld(i.pos); o.n = mul((float3x3)unity_ObjectToWorld, i.nor.xyz * 2.0 - 1.0); o.c = i.col; o.uv = i.nor.w < 0.5 ? float4(i.pos, -1.0) : (i.col.a > 0.36 && i.col.a < 0.42) || (i.col.a > 0.60 && i.col.a < 0.65) ? float4(i.pos, 0.0) : i.uv; float2 w = o.p.xz + _Org.xz; float3 kg = SAMPLE_TEXTURE2D_LOD(_Kage, sampler_Kage, w / 65536.0, 0).rgb; float z = kg.b * kg.b * 0.6, h = o.p.y + _Org.y;
                if (_Michi > 0.5) { float h0 = SAMPLE_TEXTURE2D_LOD(_Taka, sampler_Taka, (w + 8.0) / 65536.0, 0).r; o.p.y += min(Nemoto(w) - h0 * h0, 0.0); }      // 遠い尾根の道が、面から浮かないように
                o.k.x = _Hitori > 0.5 ? 1.0 : smoothstep(z - 0.012, z + 0.04, _Hi.w + sqrt(max(h, 0.0)) * 0.00056); o.k.y = _Hitori > 0.5 ? 1.0 : kg.g; o.k.z = _Hitori > 0.5 ? _Hitori - 1.0 : SAMPLE_TEXTURE2D_LOD(_Akari, sampler_Akari, w / 65536.0, 0).r; o.k.w = _KumoK.z <= 0.0 ? 1.0 : 1.0 - _KumoK.z * smoothstep(0.55, 0.68, SAMPLE_TEXTURE2D_LOD(_Mura, sampler_Mura, (w + _KumoK.xy) / _KumoK.w, 0).r); if (_Hitori < 0.5) o.p.y -= Marumi(o.p);
                // 気球の縄：遠くでも 1 画素より細くしない（細くなる分は、うしろの布の色へ寄せる）。網は、ふくらんだ布にうもれないように、奥行きだけを手前へ寄せる
                bool nawa = i.col.a > 0.39 && i.col.a < 0.42; float dn = nawa ? distance(o.p, _WorldSpaceCameraPos) : 0.0, hoso = dn * _Gaso.x * 0.56; if (nawa) { o.p += normalize(o.n) * max(0.0, hoso - 0.016); if (i.pos.y > 9.7) o.c.rgb *= lerp(0.55, 1.0, saturate(0.020 / max(hoso, 0.001))); }
                // 遠い道：尾根の上にはみ出さないように少し沈め、そのぶん、奥行きだけを手前へ寄せる
                float td = _Michi > 0.5 ? max(distance(o.p, _WorldSpaceCameraPos) - 900.0, 0.0) : 0.0; o.p.y -= td * 0.0018; o.cs = TransformWorldToHClip(o.p); if (td > 0.0) { float4 mc = TransformWorldToHClip(o.p + (_WorldSpaceCameraPos - o.p) * min(0.06, td * 0.00003)); o.cs.z = mc.z / max(mc.w, 0.01) * o.cs.w; }
                if (nawa && i.pos.y > 7.5) { float4 mc = TransformWorldToHClip(o.p + normalize(_WorldSpaceCameraPos - o.p) * min(0.40, dn * 0.012)); o.cs.z = mc.z / max(mc.w, 0.01) * o.cs.w; }
                return o;
            }
            float Mu(float2 u, float f) { return SAMPLE_TEXTURE2D_LOD(_Mura, sampler_Mura, u, max(log2(f * 512.0), 0.0)).r; }      // f：1 画素の広さ（くりかえしの数で）
            // 気球の布・縄・籐・板。q：気球の中の場所（m）、f：1 画素の広さ（m）。かえり：日が当たるか（かごの壁のかげ）
            float Kikyu(float a, float3 q, float f, inout float3 N, inout float3 al, out float tsuya)
            {
                tsuya = 0.0; float hi = 1.0;
                if (a < 0.39)
                {
                    // 24 枚の布：はぎ目の帯と糸、はぎ目のきわの小じわ、ゆるいたるみ、雨だれと日やけ
                    float R = length(q.xz), g = atan2(q.z, q.x) * 3.8197 - 0.5, id = floor(g), x = g - id - 0.5, e = (0.5 - abs(x)) * R * 0.2618; float3 T = normalize(float3(-q.z, 0.0, q.x)); float k1 = 1.0 - smoothstep(0.03, 0.16, f), k2 = 1.0 - smoothstep(0.004, 0.020, f);
                    float n0 = Mu(float2(id * 0.37 + x * 0.16, q.y * 0.045), f * 0.05), n1 = Mu(float2(id * 0.37 + x * 0.16, q.y * 0.045 + 0.02), f * 0.05), sw = sin(q.y * 17.0 + n0 * 19.0 + id * 2.3) * exp(-e * 4.6) + 0.45 * sin(q.y * 31.0 - n1 * 23.0 + id) * exp(-e * 8.0);
                    N = normalize(N + T * (x * 0.42 + sign(x) * 0.25 * exp(-e * 9.0)) + float3(0.0, 1.0, 0.0) * ((n1 - n0) * lerp(0.35, 1.5, 1.0 - smoothstep(0.012, 0.050, f)) + sw * 0.15 * k1));
                    al *= (0.87 + 0.26 * Mu(float2(g * 0.9, q.y * 0.016), f * 0.3)) * (0.92 + 0.16 * n0) * (1.0 - 0.34 * smoothstep(0.050 + f, 0.030, e)) * (1.0 - 0.5 * k2 * smoothstep(0.006, 0.002, abs(e - 0.036)) * step(0.35, frac(q.y * 34.0)));
                    al = lerp(al, dot(al, 0.33) * float3(1.10, 1.0, 0.86) + 0.006, 0.16 + 0.10 * n1); al *= lerp(1.0, SAMPLE_TEXTURE2D(_Kome, sampler_Kome, float2(g * 2.1, q.y * 0.9)).b * 2.0, 0.40); tsuya = 0.35;
                }
                else if (a < 0.42)
                {
                    // 縄：三つよりの房。みぞは 1 画素ぶんでなめらかに。房にそって走る、麻の細い筋
                    N = normalize(lerp(N, normalize(float3(q.x, 0.25 * length(q.xz) + 0.01, q.z)), smoothstep(0.008, 0.026, f))); float t = atan2(N.z, N.x) * 0.31831, sq = q.y / 0.062 + t, s = frac(sq), v = abs(s - 0.5) * 2.0, k = 1.0 - smoothstep(0.005, 0.022, f), w = saturate(f / 0.062 * 2.4), k2 = 1.0 - smoothstep(0.0012, 0.0050, f);
                    N = normalize(N + float3(0.0, (s - 0.5) * 1.3 * k * (1.0 - smoothstep(1.0 - w - 0.06, 1.0, v)), 0.0)); float su = Mu(float2(s * 0.42 + floor(sq) * 0.37, (q.y * 0.55 - t * 0.02) * 0.6), f * 7.0), su2 = Mu(float2(s * 1.3 + floor(sq) * 0.61, q.y * 0.9), f * 21.0);
                    al *= lerp(0.84, 1.08 - 0.56 * v * v * v, k) * (0.85 + 0.3 * Mu(q.xy * 0.7, f)) * lerp(1.0, (0.62 + 0.76 * su) * (0.74 + 0.52 * su2), k2 * 0.85); al = lerp(al, al * float3(0.94, 0.90, 0.80), 0.5 * k2 * su2);
                }
                else
                {
                    if (a < 0.625)
                    {
                        // 籐の編み目：よこの籐が、たての籐の前とうしろを、一段ずつ互いちがいにくぐる
                        float u = abs(N.x) > abs(N.z) ? q.z : q.x; float3 U = abs(N.x) > abs(N.z) ? float3(0, 0, 1) : float3(1, 0, 0); float r = q.y / 0.0235, ir = floor(r), fr = r - ir - 0.5, c = u / 0.068, od = frac(ir * 0.5) * 2.0, ph = (c + od) * 3.14159, z = sin(ph), k = 1.0 - smoothstep(0.35, 1.1, f / 0.0235), h1 = frac(sin(ir * 12.9898 + floor(c * 0.11 + ir * 0.37) * 7.1 + (N.x + N.z > 0.0 ? 3.0 : 0.0)) * 43758.5);
                        float ue = smoothstep(-0.55, 0.35, z), suki = smoothstep(0.50, 0.36, abs(fr)), tate = (1.0 - ue) * smoothstep(0.34, 0.16, abs(frac(c + 0.5) - 0.5)); N = normalize(N + (float3(0, 1, 0) * fr * 1.7 * ue - U * cos(ph) * 0.55 * ue) * k); float ko = lerp(0.30, 1.0, max(ue * suki, tate * 0.72)) * (0.80 + 0.45 * h1) * (0.86 + 0.28 * Mu(float2(u * 2.2, ir * 0.17), f * 2.2)); float k3 = 1.0 - smoothstep(0.0016, 0.0070, f), su = lerp(Mu(float2(u * 24.0, q.y * 0.9 + 0.3), f * 24.0), Mu(float2(u * 0.9 + ir * 0.31, q.y * 27.0), f * 27.0), ue), su2 = Mu(float2(u * 3.1 + ir * 0.73, ir * 0.29 + fr * 0.05), f * 3.1); al *= lerp(0.72, ko, k) * lerp(1.0, (0.56 + 0.88 * su) * (0.72 + 0.56 * su2), 0.80 * k3); al = lerp(al, al * float3(1.12, 0.92, 0.72), h1 * 0.5 * k); tsuya = 0.5 * ue * k;
                    }
                    else if (abs(N.y) > 0.8 && q.y < 0.12 && q.y > 0.0) { float z = q.z / 0.145, iz = floor(z), e = abs(z - iz - 0.5), n = Mu(float2(q.x * 0.28 + iz * 0.31, q.z * 3.1), f * 3.1), m = Mu(float2(q.x * 0.9 + iz * 0.7, q.z * 9.0), f * 9.0); al *= (0.62 + 0.55 * n + 0.28 * m) * (0.86 + 0.28 * frac(iz * 0.618)) * lerp(0.22, 1.0, smoothstep(0.495, 0.465 - f * 4.0, e)); tsuya = 0.25; }
                    else { al *= 0.70 + 0.60 * Mu(q.xz * 1.3 + q.y * 1.7, f * 1.7); tsuya = 0.45; }
                    // かごの中へ、ななめにさす日
                    float3 p = q + N * 0.01; if (p.y < 0.73 && abs(p.x) < 1.226 && abs(p.z) < 0.976) { float2 l = _Hi.xz; float2 t = ((l > 0.0 ? 1.0 : -1.0) * float2(1.225, 0.975) - p.xz) / (abs(l) < 1e-4 ? 1e-4 : l); hi = smoothstep(-0.02, 0.02 + f, p.y + min(t.x, t.y) * _Hi.y - 0.775); }
                }
                return hi;
            }
            // 空港の建物（uv = 建物の中の場所、w = -1）
            float Ran(float a, float b) { return frac(sin(a * 12.9898 + b * 78.233) * 43758.5453); }
            // 窓：ガラスの向こうの、天井の灯りの列、奥の壁、床を、視線の先で描く。q：場所、n：面の向き、g：目から奥へ、f：1 画素の広さ（m）
            float3 Heya(float3 q, float3 n, float3 g, float f)
            {
                bool tw = q.z > -40.0; float fy = tw ? (q.y > 20.0 ? 22.9 : floor(q.y / 3.6) * 3.6) : q.y < 4.4 ? 0.0 : q.y < 9.0 ? 4.8 : q.y < 12.6 ? 9.35 : 12.6, cy = tw ? fy + (q.y > 20.0 ? 3.7 : 3.2) : q.y < 4.4 ? 4.1 : q.y < 9.0 ? 8.75 : q.y < 12.6 ? 12.1 : 15.2;
                bool x = abs(n.x) > abs(n.z), hiroi = !tw && q.y < 9.0 && q.z > -140.0; float u = x ? q.z : q.x, du = x ? g.z : g.x, dn = max(-dot(g.xz, n.xz), 0.05), W = hiroi ? 14.4 : 7.2, ka = floor(fy) + round(n.x) * 31.0 + round(n.z) * 57.0, id = floor(u / W), r = Ran(id, ka), r2 = frac(r * 57.31), D = hiroi ? 13.0 + 5.0 * r : 6.0;
                float tb = D / dn, ty = (g.y > 0.0 ? cy - q.y : q.y - fy) / max(abs(g.y), 0.0005), t = min(tb, ty), hu = u + du * t, hd = t * dn; float3 c; float na = smoothstep(0.35, 1.6, f);
                float ig = 1.0 / max(abs(g.y), 0.06), gu = f * (1.0 + abs(du) * ig) / 2.4, gd = f * dn * ig / 3.1, mu = smoothstep(0.16, 0.60, gu), mv = smoothstep(0.16, 0.60, gd); float2 k2 = abs(frac(float2(hu / 2.4, hd / 3.1)) - 0.5);      // gu, gd：1 画素が、天井と床の模様の何本ぶんに当たるか（なめらかに、平らな明るさへ）
                if (ty < tb && g.y > 0.0) c = 0.50 + 3.4 * lerp(saturate((0.075 - k2.x) / max(gu, 0.004) + 0.5), 0.15, mu) * lerp(saturate((0.40 - k2.y) / max(gd, 0.004) + 0.5), 0.80, mv);
                else if (ty < tb) c = float3(0.30, 0.27, 0.23) * (0.75 + 0.5 * Mu(float2(hu, hd) * 0.09, f * 0.09 * (1.0 + ig))) + 0.22 * lerp(smoothstep(0.16, 0.02, k2.x), 0.18, mu) * (1.0 - smoothstep(0.10, 0.42, abs(g.y)));      // 床に映る天井の灯りは、浅い角で見た時だけ
                else
                {
                    // 奥の壁：明るい上、案内の帯、店の色、台と人のかげ
                    float hh = q.y + g.y * t - fy, p = floor(hu / 2.7), a = Ran(p, ka + 5.0), b = frac(a * 31.7); c = lerp(float3(0.46, 0.44, 0.41), float3(0.66, 0.64, 0.60), smoothstep(1.0, cy - fy, hh)) * (0.72 + 0.5 * a);
                    float3 iro = b < 0.25 ? float3(0.10, 0.22, 0.55) : b < 0.45 ? float3(0.75, 0.52, 0.06) : b < 0.60 ? float3(0.10, 0.42, 0.20) : b < 0.72 ? float3(0.62, 0.13, 0.09) : float3(0.95, 0.93, 0.88); c = lerp(c, iro * 1.2, smoothstep(0.10, 0.02, abs(hh - 2.75) - 0.20) * step(a, 0.45) * step(abs(frac(hu / 2.7) - 0.5), 0.34) * (hiroi ? 0.85 : 0.2));
                    float i6 = floor(hu / 0.6), b6 = Ran(i6, ka + 9.0), x6 = abs(frac(hu / 0.6) - 0.5) * 0.6, dai = step(Ran(floor(hu / 5.4), ka + 2.0), 0.55) * step(hh, 1.05), hito = step(b6, 0.20) * max(step(hh, 1.42 + b6 * 0.5) * step(x6, 0.21), step(length(float2(x6, hh - 1.56 - b6 * 0.5)), 0.12)); c *= lerp(lerp(1.0, 0.30, max(dai, hito)), lerp(1.0, 0.66, smoothstep(1.5, 0.9, hh)), na); c *= lerp(1.0, 0.45, step(abs(frac(hu / 7.2) - 0.5), 0.045) * (1.0 - na * 0.6));
                }
                c *= 1.0 / (1.0 + hd * 0.035); float3 tint = hiroi ? float3(1.0, 0.84, 0.62) : lerp(float3(0.88, 0.95, 1.0), float3(1.0, 0.86, 0.66), step(0.45, r2));
                if (!hiroi) { if (r < 0.34) c *= 0.05; else if (r2 < 0.40) c = lerp(c, 0.36 * (0.85 + 0.3 * lerp(step(0.5, frac(q.y / 0.16)), 0.5, smoothstep(0.03, 0.10, f))), 0.86); }      // 灯りの消えた部屋、ブラインド
                // 窓わく
                float e = abs(frac(u / 1.8) - 0.5) * 1.8, wa = smoothstep(0.055 + f * 0.5, 0.035 - f * 0.2, 0.9 - e); return c * tint * (1.0 - 0.85 * wa * saturate(0.09 / max(f, 0.05)));
            }
            // 壁：板の継ぎ目、雨だれ、軒の下と足もとの暗がり
            float Kabe(float3 q, float3 n, float f)
            {
                float u = abs(n.x) > abs(n.z) ? q.z : q.x, k = 1.0 - smoothstep(0.03, 0.30, f), s = max(smoothstep(0.030, 0.012, abs(frac(u / 1.8 + 0.5) - 0.5) * 1.8), smoothstep(0.030, 0.012, abs(frac(q.y / 1.1 + 0.5) - 0.5) * 1.1)), ame = Mu(float2(u * 0.23, q.y * 0.018), f * 0.23), oo = Mu(float2(u * 0.02, q.y * 0.03 + 0.4), f * 0.03), a = (0.66 + 0.30 * ame + 0.26 * oo) * (1.0 - 0.35 * s * k);
                float l = q.y < 4.3 ? 4.3 : q.y < 9.0 ? 9.0 : 12.9; a *= 1.0 - 0.42 * exp(-max(l - q.y, 0.0) * 1.3) * step(q.y, 12.9) * step(q.z, -40.0); a *= 1.0 - 0.38 * exp(-max(q.y, 0.0) * 0.8);
                float yane = (0.62 + 0.55 * Mu(q.xz * 0.045, f * 0.045)) * (0.86 + 0.28 * Mu(q.xz * 0.31, f * 0.31)); return abs(n.y) > 0.5 ? yane : a;
            }
            float4 Frag(VO i, bool front : SV_IsFrontFace) : SV_Target
            {
                if (!front && i.c.a > 0.39 && i.c.a < 0.42) discard; float3 N = normalize(i.n); if (!front) N = -N; float3 al = Lin(i.c.rgb) * (_Nuri.w > 0.0 ? _Nuri.rgb : 1.0); float3 v = _WorldSpaceCameraPos - i.p; float d = length(v); float3 V = v / max(d, 0.01); float a = i.c.a; float mado = 0.0, L = i.k.z, kumi = 1.0, tsuya = 0.0; float3 hi = 0.0; bool eki = i.uv.w < -0.5, ki = !eki && ((a > 0.36 && a < 0.42) || (a > 0.60 && a < 0.65)); float3 no = N; float ef = 0.0; if (eki) { no = mul(N, (float3x3)unity_ObjectToWorld); ef = length(fwidth(i.uv.xyz)) * 0.6; if (a < 0.05) al *= Kabe(i.uv.xyz, no, ef); } if (ki) { float3 fq = fwidth(i.uv.xyz); kumi = Kikyu(a, i.uv.xyz, max(fq.x, max(fq.y, fq.z)), N, al, tsuya); }
                if (_Michi > 0.5 && i.uv.w > 0.1)
                {
                    // 道：本物の写真の色を半分。白線、わだち、舗装の粒、ひび
                    clip(4200.0 - d); float2 w = i.p.xz + _Org.xz; float W = ChikaW(w), x = i.uv.x * i.uv.w, e = i.uv.w - abs(x), f = max(fwidth(x), 0.004); if (W > 0.01) { float3 ph = Lin(SAMPLE_TEXTURE2D_BIAS(_Chika, sampler_Chika, w * _ChikaK.w, 1.0).rgb); float g = dot(ph, float3(0.33, 0.45, 0.22)); al = lerp(al, lerp(g.xxx, ph, 0.4), W * 0.55 * smoothstep(0.35, 0.05, abs(g - 0.11))); }
                    float n = SAMPLE_TEXTURE2D(_Mura, sampler_Mura, w / 61.0).r, wa = exp(-pow((abs(abs(x) - i.uv.w * 0.5) - 0.75) / 0.34, 2.0)); al *= (0.80 + 0.40 * n) * (1.0 - 0.13 * wa) * Komaka(i.p.xz, float3(0.0, 0.0, 1.0)); al = lerp(al, al * 0.72 + float3(0.020, 0.018, 0.012), (1.0 - smoothstep(0.0, 0.45, e)) * 0.7);
                    float l1 = fmod(i.uv.z + 0.25, 2.0) >= 1.0 ? 1.0 : 0.0, l2 = i.uv.z > 1.5 ? 1.0 : 0.0, sen = l1 * saturate((0.075 - abs(x)) / f + 0.5) * min(1.0, 0.15 / f) * step(frac(i.uv.y / 12.0), 0.5) + l2 * saturate((0.075 - abs(e - 0.45)) / f + 0.5) * min(1.0, 0.15 / f); al = lerp(al, 0.50, saturate(sen) * (0.55 + 0.45 * n) * exp(-d / 900.0));
                }
                else if (_Hitori < 0.5 && !ki && !eki) al *= lerp(1.0, SAMPLE_TEXTURE2D(_Kome, sampler_Kome, (abs(N.y) > 0.6 ? i.p.xz : float2(i.p.x + i.p.z, i.p.y)) / 4.3).b * 2.0, 0.8);
                float3 utsuri = 0.0;
                if (a > 0.05 && a < 0.15)
                {
                    // 路面の標識：下の写真の明るさ（タイヤの跡）をうつし、粒と、すり切れを足す
                    float2 w = i.p.xz + _Org.xz; float W = ChikaW(w), g = 0.24; if (W > 0.01) g = lerp(g, dot(Lin(SAMPLE_TEXTURE2D_BIAS(_Chika, sampler_Chika, w * _ChikaK.w, 0.5).rgb), float3(0.33, 0.45, 0.22)), W); float ko = SAMPLE_TEXTURE2D(_Kome, sampler_Kome, i.p.xz / 5.0).b * 2.0, mu = SAMPLE_TEXTURE2D(_Mura, sampler_Mura, w / 29.0).r, hage = smoothstep(0.50, 0.85, mu * 0.75 + (1.0 - ko) * 0.55);
                    al *= lerp(0.34, 0.74, smoothstep(0.07, 0.30, g)) * (0.72 + 0.28 * ko); al = lerp(al, 0.11 * ko, hage * 0.65);
                }
                if (a > 0.85) { float nv = saturate(dot(N, V)), F = 0.05 + 0.95 * pow(1.0 - nv, 5.0); float3 R = reflect(-V, N), M = normalize(V + _Hi.xyz); utsuri = SkyBase(normalize(float3(R.x, abs(R.y) + 0.03, R.z))) * F * 0.85 + _HiC.rgb * i.k.x * i.k.w * pow(saturate(dot(N, M)), 420.0) * 7.0; }
                if (a > 0.65 && a < 0.85) { float2 q = i.uv.xy * float2(1.0 / 2.6, 1.0 / 2.9), f = frac(q), id = floor(q); float r = frac(sin(dot(id + floor(i.uv.z * 509.0) * 0.0727, float2(12.9898, 78.233))) * 43758.5453); float m = step(0.22, f.x) * step(f.x, 0.78) * step(0.32, f.y) * step(f.y, 0.80) * step(0.0, id.y); m = lerp(0.20, m, exp(-d / 420.0)); al = lerp(al, float3(0.05, 0.07, 0.09), m * 0.75); float on = step(frac(i.uv.z * 7.31 + 0.13) * 0.92 + 0.03, L); hi = lerp(float3(1.0, 0.44, 0.13), float3(1.0, 0.66, 0.34), r) * m * on * (r < 0.72 ? 1.0 : 0.15) * (0.45 + 0.95 * _AmU.w); al *= 1.0; }
                else if (a > 0.15 && a < 0.35) { float3 NG = normalize(N + (frac(floor(i.p.xyz * 0.45).yzx * float3(0.37, 0.71, 0.53)) - 0.5) * 0.02), R = reflect(-V, NG); float F = 0.06 + 0.94 * pow(1.0 - saturate(dot(NG, V)), 5.0); hi = (eki ? (abs(N.y) < 0.6 ? Heya(i.uv.xyz, no, mul(-V, (float3x3)unity_ObjectToWorld), ef) * lerp(0.35, 1.0, smoothstep(0.1, 0.5, al.r)) * 1.25 : al * 0.16) : al) * (0.10 + 1.5 * _AmU.w) * L; utsuri = SkyBase(normalize(float3(R.x, abs(R.y) + 0.02, R.z))) * F * 1.2 + _HiC.rgb * i.k.x * i.k.w * smoothstep(0.9990, 0.9999, dot(R, _Hi.xyz)) * 30.0 * F; al = al * 0.05 + 0.010; }
                else if (a > 0.42 && a < 0.47) { float y = i.uv.y, t = y - 0.42; hi = al * (0.35 + 1.25 * exp(-t * t * 9.0)) * (0.80 + 0.20 * smoothstep(0.10, 0.35, abs(frac(y * 11.0) - 0.5))) * (0.55 + 0.45 * saturate(dot(N, V))) * 1.5; al *= 0.25; }      // 提灯の紙：中の火が透け、ひごの段が見える
                else if (a > 0.47 && a < 0.60) { hi = al * (0.9 + 2.4 * _AmU.w) * (_Hitori > 0.5 ? L : max(L, 0.15)); }
                float nd = dot(N, _Hi.xyz), su = (ki && a > 0.39 && a < 0.42 ? pow(saturate((nd + 0.30) / 1.30), 1.6) : saturate(nd)) * i.k.x * i.k.w * kumi; if (ki) { float3 M = normalize(V + _Hi.xyz); float nv = saturate(dot(N, V)); utsuri = _HiC.rgb * i.k.x * kumi * tsuya * 0.16 * pow(saturate(dot(N, M)), 24.0) + (_AmU.rgb + _AmS.rgb) * tsuya * 0.10 * pow(1.0 - nv, 4.0); if (a < 0.39) hi += al * _HiC.rgb * i.k.x * 0.16 * smoothstep(-0.5, 0.3, dot(N, _Hi.xyz)) * (1.0 - saturate(dot(N, _Hi.xyz))); else if (_Ashi[0].w > 0.0 && N.y > 0.7) al *= Ashi(i.p.xz + _Org.xz); } if (_Hitori < 0.5 && su > 0.0) su *= KzS(i.p + _Org.xyz + N * 0.35); float3 yo = 1.0; if (_Hitori < 0.5) { float yk = dot(N.xz, _Hi.xz) / max(length(_Hi.xz), 0.01); yo = lerp(_SkA.rgb, _SkH.rgb, 0.5 + 0.5 * yk) / max((_SkA.rgb + _SkH.rgb) * 0.5, 0.001); yo = lerp(1.0, clamp(yo, 0.30, 1.6), 0.75); }      // 横の光：残照の側の壁は明るく、反対の側は、青く暗い
                float3 c = al * (_HiC.rgb * su * 1.15 + (_AmU.rgb * (0.55 + 0.45 * N.y) + _AmS.rgb * yo * (0.5 - 0.5 * N.y)) * (0.35 + 0.65 * i.k.y)) + hi + utsuri; if (_Hitori < 0.5) c += al * Chochin(i.p + _Org.xyz, N); if (_Hitori < 0.5) c += (al + 0.02) * float3(1.0, 0.58, 0.26) * L * _AmU.w * (_Michi > 0.5 ? 0.42 : 0.035 + 0.13 * saturate(1.0 - N.y)); if (_Michi > 0.5) c += lerp(SkyBase(normalize(reflect(-V, N) + float3(0.0, 0.25, 0.0))) * 0.10, _HiC.rgb * su * 1.6, 0.25) * pow(1.0 - saturate(dot(N, V)), 5.0) * 0.5; else c += al * _HiC.rgb * pow(1.0 - saturate(dot(N, V)), 4.0) * saturate(dot(-V, _Hi.xyz)) * i.k.x * 0.25;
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

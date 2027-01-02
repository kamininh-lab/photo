Shader "Hama/Hako"
{
    SubShader
    {
        HLSLINCLUDE
        #pragma target 3.5
        #define TOMO 14
        Texture2D _Ita; SamplerState sampler_Ita; Texture2D _Hi; SamplerState sampler_Hi; Texture2D _Kg; SamplerState sampler_Kg; Texture2D _Bu; SamplerState sampler_Bu;
        float4 _Vp[4]; float4 _Sm[4]; float4 _Me; float4 _Tuki; float4 _TukiC; float4 _Yami; float4 _Tuti; float4 _Kiri; float4 _KiriC; float4 _Sora[3]; float4 _Umi; float4 _Kazu; float4 _Yako; float4 _Hiro; float4 _TomoP[TOMO]; float4 _TomoC[TOMO]; float4 _Ana[6];
        struct A { float3 p : POSITION; float4 n : NORMAL; float4 c : COLOR; float2 u : TEXCOORD0; float4 k : TEXCOORD1; };
        struct B { float4 p : SV_POSITION; float4 w : TEXCOORD0; float4 n : TEXCOORD1; float4 c : TEXCOORD2; float4 u : TEXCOORD3; float4 k : TEXCOORD4; };
        float4 Clip(float3 p) { float4 q = float4(p, 1); return float4(dot(_Vp[0], q), dot(_Vp[1], q), dot(_Vp[2], q), dot(_Vp[3], q)); }
        float3 Yure(float3 p, float k) { float t = _Me.w; p.x += k * (sin(t * 1.3 + p.x * 0.7 + p.z * 0.9) + 0.4 * sin(t * 3.1 + p.x * 2.3)) * 0.16; return p; }
        B Ten(A a) { B b; float3 p = Yure(a.p, a.k.z); b.p = Clip(p); b.w = float4(p, b.p.w); b.n = float4(a.n.xyz * 2 - 1, 0); b.c = a.c; b.u = float4(a.u, 0, 0); b.k = a.k; return b; }
        float H1(float2 p) { float3 q = frac(float3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return frac((q.x + q.y) * q.z); }
        float Mura(float2 p) { float2 i = floor(p), f = p - i; f = f * f * (3 - 2 * f); return lerp(lerp(H1(i), H1(i + float2(1, 0)), f.x), lerp(H1(i + float2(0, 1)), H1(i + float2(1, 1)), f.x), f.y); }
        // ドットの角をくずさず、ふちだけをなめらかにする読み方
        float2 Kaku(float2 p, float2 w) { float2 b = floor(p + 0.5); return b + clamp((p - b) / clamp(w, 0.0001, 1), -0.5, 0.5); }
        float B2(float2 a) { a = fmod(floor(a), 2); return frac(a.x / 2 + a.y * a.y * 0.75); }
        // 人の手前にある物を、網の目にすかす
        float Ana(float3 p, float2 s)
        {
            float o = 0; for (int i = 0; i < 6; i++) { float4 q = _Ana[i]; if (q.w < 0.5 || p.z > q.z - 0.3 || p.y < q.y + 0.12) continue; float k = max((p.z - _Me.z) / (q.z - _Me.z), 0.05); float2 d = (p.xy - lerp(_Me.xy, q.xy + float2(0, 0.62), k)) / k; o = max(o, 1 - smoothstep(0.42, 0.92, length(d * float2(1.25, 0.8)))); }
            return B2(s * 0.5) * 0.25 + B2(s) + 0.03 - o * 0.66;
        }
        float4 Ita(float2 uv, float no)
        {
            float2 p = uv * 64, dx = ddx(p), dy = ddy(p), w = abs(dx) + abs(dy), q = Kaku(p, w); float m = clamp(0.5 * max(w.x, w.y), 0.5, 16); float2 f = clamp(frac(q / 64) * 64, m, 64 - m); float t = floor(no * 255 + 0.5), r = floor(t / 16), c = t - r * 16; float2 g = float2(1.0 / 1024, 1.0 / 512);
            return _Ita.SampleGrad(sampler_Ita, float2(c * 64 + f.x, 512 - r * 64 - 64 + f.y) * g, dx * g, dy * g);
        }
        float4 Hi(float2 uv) { float2 s = _Kazu.zw, p = uv * s, q = Kaku(p, fwidth(p)); float4 t = _Hi.SampleLevel(sampler_Hi, q / s, 0); t.rgb /= max(t.a, 0.01); return t; }
        float Ho(float4 e) { return dot(e.xyz, float3(1, 1 / 255.0, 1 / 65025.0)); }
        float Kage(float3 p, float3 n)
        {
            float4 q = float4(p + n * 0.05, 1); float3 s = float3(dot(_Sm[0], q), dot(_Sm[1], q), dot(_Sm[2], q)) * 0.5 + 0.5; if (s.x < 0.01 || s.y < 0.01 || s.x > 0.99 || s.y > 0.99) return 1; float z = s.z - 0.0011, N = _Sm[3].x, o = 0; float2 t = s.xy * N - 0.5, i = floor(t), f = t - i;
            float h[9]; for (int k = 0; k < 9; k++) { int y = k < 3 ? 0 : k < 6 ? 1 : 2; h[k] = Ho(_Kg.SampleLevel(sampler_Kg, (i + float2(k - y * 3, y)) / N + 0.5 / N * 1.0, 0)) < z ? 0 : 1; }
            float a = lerp(h[0], h[1], f.x) + lerp(h[1], h[2], f.x), b = lerp(h[3], h[4], f.x) + lerp(h[4], h[5], f.x), c = lerp(h[6], h[7], f.x) + lerp(h[7], h[8], f.x); o = lerp(a, b, f.y) + lerp(b, c, f.y); return o * 0.25;
        }
        float3 Akari(float3 p, float3 n, float maru)
        {
            float3 o = lerp(_Tuti.rgb, _Yami.rgb, n.y * 0.5 + 0.5); float l = saturate(dot(n, _Tuki.xyz) * (1 - maru) + maru); o += _TukiC.rgb * l * Kage(p, n); float3 s = (floor(p * 24 + n * 0.3) + 0.5) / 24;
            for (int i = 0; i < TOMO; i++) { if (i >= (int)_Kazu.x) break; float3 d = _TomoP[i].xyz - s; float q = dot(d, d), r = _TomoP[i].w, a = saturate(1 - q / (r * r)); o += _TomoC[i].rgb * a * a / (1 + q * _TomoC[i].w) * saturate(dot(n, d) / sqrt(q + 0.01) * (1 - maru) + maru); } return o;
        }
        float3 Sora(float3 d) { float y = d.y; float3 c = lerp(_Sora[0].rgb, _Sora[1].rgb, saturate(y / _Sora[0].w)); c = lerp(c, _Sora[2].rgb, smoothstep(_Sora[0].w, _Sora[1].w, y)); float m = saturate(dot(d, normalize(_Tuki.xyz * float3(1, _Tuki.w, 1)))); return c + _KiriC.rgb * (pow(m, 24) * 0.5 + pow(m, 260) * 1.2); }
        float3 Kiri(float3 c, float3 p, float z) { float a = 1 - exp(-max(0, z - _Kiri.y) * _Kiri.x), h = exp(-max(0, p.y) * _Kiri.z); float3 d = normalize(p - _Me.xyz); d.y = abs(d.y) * 0.3 + 0.02; return lerp(c, Sora(normalize(d)) * _Kiri.w, a * h); }
        ENDHLSL
        Pass
        {
            Name "Kage" Cull Off ZWrite On ZTest LEqual Blend Off
            HLSLPROGRAM
            #pragma vertex v
            #pragma fragment f
            B v(A a) { B b = Ten(a); float4 q = float4(b.w.xyz, 1); float z = dot(_Sm[2], q); b.p = float4(dot(_Sm[0], q), dot(_Sm[1], q), z, 1); b.w.w = z * 0.5 + 0.5; return b; }
            float4 f(B b) : SV_Target { clip(Ita(b.u.xy, b.k.x).a - 0.5); float3 e = frac(saturate(b.w.w) * 0.99999 * float3(1, 255, 65025)); e.xy -= e.yz / 255; return float4(e, 1); }
            ENDHLSL
        }
        Pass
        {
            Name "KageH" Cull Off ZWrite On ZTest LEqual Blend Off
            HLSLPROGRAM
            #pragma vertex v
            #pragma fragment f
            B v(A a) { B b = Ten(a); float4 q = float4(b.w.xyz, 1); float z = dot(_Sm[2], q); b.p = float4(dot(_Sm[0], q), dot(_Sm[1], q), z, 1); b.w.w = z * 0.5 + 0.5; return b; }
            float4 f(B b) : SV_Target { clip(_Hi.SampleLevel(sampler_Hi, b.u.xy, 0).a - 0.5); float3 e = frac(saturate(b.w.w) * 0.99999 * float3(1, 255, 65025)); e.xy -= e.yz / 255; return float4(e, 1); }
            ENDHLSL
        }
        Pass
        {
            Name "Ita" Cull Off ZWrite On ZTest LEqual Blend Off
            HLSLPROGRAM
            #pragma vertex v
            #pragma fragment f
            B v(A a) { return Ten(a); }
            float4 f(B b) : SV_Target
            {
                float4 t = Ita(b.u.xy, b.k.x); clip(min(t.a - 0.5, Ana(b.w.xyz, b.p.xy))); float3 p = b.w.xyz, n = normalize(b.n.xyz), c = t.rgb * t.rgb; float e = b.k.y, kind = floor(b.k.w * 255 + 0.5); float3 hi = 0; c *= b.c.rgb * b.c.rgb * (0.72 + 0.56 * Mura(p.xz * 0.45 + p.y));
                if (kind > 0.5 && kind < 1.5)
                {   // 砂：波の来たところがぬれて、月をうつす
                    float2 s = floor(p.xz * 20) / 20; float nami = _Umi.x + _Umi.z * sin(_Me.w * 0.55 + s.x * 0.21 + 1.5 * Mura(s * 0.3)), nu = 1 - smoothstep(0.02, 0.2, p.y - max(nami, _Umi.y) + 0.06 * (Mura(s * 2.1) - 0.5)); c *= lerp(1, 0.34, nu); float3 d = normalize(p - _Me.xyz), r = reflect(d, normalize(float3((Mura(s * 3) - 0.5) * 0.10, 1, (Mura(s * 3 + 9) - 0.5) * 0.10))); hi = Sora(r) * nu * (0.10 + 0.55 * pow(1 - saturate(-d.y), 4));
                    for (int i = 0; i < TOMO; i++) { if (i >= (int)_Kazu.x) break; float3 q = _TomoP[i].xyz - p; float m = saturate(dot(normalize(q), r)); hi += nu * _TomoC[i].rgb * pow(m, 60) * saturate(1 - length(q) / (_TomoP[i].w * 1.6)) * 0.5; }
                }
                float3 o = c * Akari(p, n, 0) + hi; if (e > 0) { float y = dot(t.rgb, float3(0.3, 0.59, 0.11)); float ka = kind > 3.5 ? _TukiC.w : kind > 2.5 ? _Tuti.w : 1, me = (kind > 1.5 && kind < 3.5) || kind > 4.5 ? smoothstep(0.42, 0.7, y) : 1; o = lerp(o, c * e * 7 * ka, me * (kind > 2.5 ? saturate(ka + 0.15) : 1)); } return float4(Kiri(o, p, b.w.w), b.w.w);
            }
            ENDHLSL
        }
        Pass
        {
            Name "Hito" Cull Off ZWrite On ZTest LEqual Blend Off
            HLSLPROGRAM
            #pragma vertex v
            #pragma fragment f
            B v(A a) { return Ten(a); }
            float4 f(B b) : SV_Target
            {   // n.xy は、絵の中の向き（左右を返した時に、ふちの光の側を合わせる）
                float4 t = Hi(b.u.xy); clip(t.a - 0.5); float3 p = b.w.xyz, c = t.rgb * t.rgb; float2 g = 1 / _Kazu.zw; float3 o = c * b.c.rgb * Akari(p, normalize(float3(0, 0.35, -1)), 0.55) * 1.15;
                float s = b.n.x > 0 ? 1 : -1, r = 1 - _Hi.SampleLevel(sampler_Hi, b.u.xy + float2(s * sign(_Tuki.x) * 1.2, 1.2) * g, 0).a; o += r * _TukiC.rgb * (c * 1.6 + 0.10) * Kage(p + float3(0, 0, 0.3), float3(0, 0, 1)) * 1.5;
                float w = min(t.r, min(t.g, t.b)), tomosi = smoothstep(0.12, 0.4, t.r - t.b) * smoothstep(0.7, 0.95, t.g); float kage = saturate(smoothstep(0.28, 0.5, t.r - t.g) * smoothstep(0.7, 0.92, t.r) + tomosi + smoothstep(0.72, 0.95, t.b) * smoothstep(0.62, 0.85, t.g) * smoothstep(0.1, 0.3, t.b - t.r)); o += c * b.k.y * 8 * (b.k.x > 0.75 ? tomosi : b.k.x > 0.25 ? kage : smoothstep(0.72, 0.95, w)); o = lerp(o, lerp(float3(1, 1, 1), b.c.rgb, 0.3) * 1.2, b.k.w); return float4(Kiri(o, p, b.w.w), b.w.w);
            }
            ENDHLSL
        }
        Pass
        {
            Name "Utusi" Cull Off ZWrite Off ZTest LEqual Blend One OneMinusSrcAlpha, Zero One
            HLSLPROGRAM
            #pragma vertex v
            #pragma fragment f
            B v(A a) { return Ten(a); }
            float4 f(B b) : SV_Target { float3 p = b.w.xyz; float2 u = b.u.xy; u.x += (sin(p.z * 26 + _Me.w * 3) * 1.1) / _Kazu.z * b.k.x * 4; float4 t = Hi(u); float a = b.c.a * step(0.5, t.a); float3 c = t.rgb * t.rgb * b.c.rgb * (_Yami.rgb * 2.2 + _TukiC.rgb * 0.5); return float4(c * a, a * 0.8); }
            ENDHLSL
        }
        Pass
        {
            Name "Umi" Cull Off ZWrite On ZTest LEqual Blend One OneMinusSrcAlpha, Zero One
            HLSLPROGRAM
            #pragma vertex v
            #pragma fragment f
            // u.x = その場所の砂の高さ
            B v(A a) { B b; float3 p = a.p; p.y = _Umi.x + _Umi.z * sin(_Me.w * 0.55 + p.x * 0.21 + 1.5 * Mura(p.xz * 0.3)); b.p = Clip(p); b.w = float4(p, b.p.w); b.n = 0; b.c = a.c; b.u = float4(a.u, 0, 0); b.k = a.k; return b; }
            float4 f(B b) : SV_Target
            {
                float3 p = b.w.xyz; float t = _Me.w, z = b.w.w; float fine = z < 30 ? 16 : z < 60 ? 8 : 4; float2 s = (floor(p.xz * float2(fine, fine * 1.5)) + 0.5) / float2(fine, fine * 1.5); float d = p.y - b.u.x + 0.10 * (Mura(s * 1.7 + t * 0.2) - 0.5); clip(d);
                float2 q = s * float2(0.55, 1.5); float a1 = Mura(q * 1.3 + float2(t * 0.35, -t * 0.5)), a2 = Mura(q * 2.9 + float2(-t * 0.5, -t * 0.7)), a3 = Mura(q * 6.1 + float2(t * 0.8, t * 0.3)); float kaze = 0.05 + 0.10 * saturate(d); float3 n = normalize(float3((a2 - 0.5) * kaze * 2, 1, (a1 + 0.6 * a2 + 0.5 * a3 - 1.05) * kaze * 2.4)), e = normalize(p - _Me.xyz), r = reflect(e, n); r.y = abs(r.y) + 0.015; float fr = 0.06 + 0.94 * pow(1 - saturate(dot(-e, n)), 4);
                float3 soko = lerp(float3(0.020, 0.11, 0.13), float3(0.006, 0.026, 0.060), saturate(d * 0.9)) * (_Yami.rgb * 2 + _TukiC.rgb * 0.25), c = soko + Sora(r) * fr; float3 m = normalize(_Tuki.xyz * float3(1, _Tuki.w, 1)); float g = pow(saturate(dot(r, m)), 800); c += _KiriC.rgb * (step(0.5, g) * 1.5 + pow(saturate(dot(r, m)), 40) * 0.22);
                for (int i = 0; i < TOMO; i++) { if (i >= (int)_Kazu.x) break; float3 v = _TomoP[i].xyz - p; float l = length(v), k = pow(saturate(dot(v / l, r)), 90), h = saturate(1 - l / (_TomoP[i].w * 2.2)); c += _TomoC[i].rgb * (step(0.3, k) * 0.35 + k * 0.5) * h * 0.55 + soko * _TomoC[i].rgb * h * h * 0.8; }
                float aw = Mura(s * float2(1.5, 3.2) + float2(t * 0.15, t * 0.1)), ue = 1 - smoothstep(0.02, 0.10 + 0.16 * aw, d); float y = frac(d * 1.35 + t * 0.085 + 0.25 * Mura(s * 0.35)), sj = smoothstep(0.86, 0.93, y) * (1 - smoothstep(0.96, 1, y)) * step(0.42, aw) * (1 - smoothstep(0.5, 2.4, d)); float awa = saturate(step(0.5, ue - 0.6 * (1 - smoothstep(0.34, 0.44, min(aw, 0.12 + Mura(s * float2(0.9, 2.1) + 17)))) * smoothstep(0.012, 0.03, d)) + sj * 0.8 + _Umi.w * step(0.55, aw) * (1 - smoothstep(0.6, 2, d)));
                c = lerp(c, (_Yami.rgb * 1.4 + _TukiC.rgb * 0.55) * 0.62, awa * 0.8); for (int j = 0; j < 4; j++) { float3 v = _TomoP[j].xyz - p; c += awa * _TomoC[j].rgb * 0.10 * saturate(1 - dot(v, v) / (_TomoP[j].w * _TomoP[j].w)); } float3 hg = 0; if (_Yako.w + _Hiro.w > 0)
                {   // 島の夜の光。波の背と泡が光り、筋になって、左（南）へ流れていく。遠くでは、おおきな帯になる
                    float na = Mura(float2(s.x * 0.33 + t * 1.5, s.y * 1.9 + a1 * 0.8)), n2 = Mura(float2(s.x * 1.1 + t * 2.6, s.y * 4.3)), hr = step(0.975, H1(floor(s * 2.2) + floor(t * 2.2) * 7.0)); float kk = smoothstep(0.50, 0.86, na) * (0.35 + 0.9 * n2) + 0.16 * smoothstep(0.5, 0.9, a2) + hr * 0.9 * step(0.45, na);
                    float to = smoothstep(18, 64, z), nb = Mura(float2(p.x * 0.060 + t * 0.30, p.z * 0.21 - t * 0.04)), nc = Mura(float2(p.x * 0.30 + t * 0.9, p.z * 0.95)), nd = Mura(float2(p.x * 1.1 + t * 1.6, p.z * 2.6)); kk = lerp(kk, smoothstep(0.36, 0.84, nb * 0.75 + nc * 0.25) * (0.25 + 0.80 * nc) + 0.40 * smoothstep(0.64, 0.95, nd) * step(0.40, nb) + 0.08, to); kk = floor(kk * 8) / 8;
                    float hk = length(p.xz - _Hiro.xy), hu = 1 - smoothstep(_Hiro.z * 0.84, _Hiro.z + 0.5, hk), hw = (hk - _Hiro.z * 0.92) / (1.6 + _Hiro.z * 0.045); hg = _Yako.rgb * (_Yako.w * hu * (kk * (1.35 + 0.30 * to) + awa * 1.5 + 0.06) + _Hiro.w * exp(-hw * hw) * (0.6 + 0.9 * nd)) * exp(-z * 0.0026) * lerp(0.42, 1, smoothstep(14, 34, z));
                }
                float al = saturate(0.34 + d * 1.5 + fr * 0.7 + awa * 0.6 + _Yako.w * 0.3); c = Kiri(c, p, z) + hg; return float4(c * al, al);
            }
            ENDHLSL
        }
        Pass
        {
            Name "Hikari" Cull Off ZWrite Off ZTest LEqual Blend One OneMinusSrcAlpha, Zero One
            HLSLPROGRAM
            #pragma vertex v
            #pragma fragment f
            // k.x = 種類（0 まるい光、1 絵、2 光の筋、3 くっきりした四角、4 輪）、k.y = 明るさ、k.z = 足し算の割合
            B v(A a) { B b; b.p = Clip(a.p); b.w = float4(a.p, b.p.w); b.n = a.n; b.c = a.c; b.u = float4(a.u, 0, 0); b.k = a.k; return b; }
            float4 f(B b) : SV_Target
            {
                float kind = floor(b.k.x * 255 + 0.5), a; float3 c = b.c.rgb * b.c.rgb; float2 u = b.u.xy; if (kind < 0.5) { a = saturate(1 - length(u)); a *= a; } else if (kind < 1.5) { float2 s = float2(2048, _Kazu.y), p = u * s, q = Kaku(p, fwidth(p)); float4 t = _Bu.SampleLevel(sampler_Bu, q / s, 0); a = t.a; c *= t.rgb * t.rgb / max(t.a * t.a, 0.01); } else if (kind < 2.5) { a = (1 - u.y) * (1 - u.y) * smoothstep(1, 0.2, abs(u.x)) * (0.75 + 0.25 * Mura(float2(b.w.x * 0.8 + _Me.w * 0.15, b.w.y * 0.8 - _Me.w * 0.1))); } else if (kind < 3.5) a = 1; else { float r = length(u); a = smoothstep(0.72, 0.9, r) * (1 - smoothstep(0.94, 1, r)); }
                a *= b.c.a; return float4(c * a * b.k.y * 8, a * (1 - b.k.z));
            }
            ENDHLSL
        }
    }
}

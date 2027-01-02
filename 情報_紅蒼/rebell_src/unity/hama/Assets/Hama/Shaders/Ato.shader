Shader "Hama/Ato"
{
    SubShader
    {
        HLSLINCLUDE
        #pragma target 3.5
        Texture2D _A; SamplerState sampler_A; Texture2D _B; SamplerState sampler_B; Texture2D _C; SamplerState sampler_C; Texture2D _D; SamplerState sampler_D;
        float4 _Me; float4 _Mae; float4 _Migi; float4 _Ue; float4 _Tuki; float4 _KiriC; float4 _Sora[3]; float4 _Sz; float4 _Boke; float4 _Iro; float4 _Iro2; float4 _Gm; float4 _Hosi;
        struct B { float4 p : SV_POSITION; float2 q : TEXCOORD0; };
        B Men(float3 a, float z) { B b; b.p = float4(a.xy * 2 - 1, z, 1); b.q = a.xy; return b; }
        float H1(float2 p) { float3 q = frac(float3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return frac((q.x + q.y) * q.z); }
        float Mura(float2 p) { float2 i = floor(p), f = p - i; f = f * f * (3 - 2 * f); return lerp(lerp(H1(i), H1(i + float2(1, 0)), f.x), lerp(H1(i + float2(0, 1)), H1(i + float2(1, 1)), f.x), f.y); }
        float Coc(float z) { float n = saturate((_Boke.x - _Boke.y - z) * _Boke.w * 1.6), f = saturate((z - _Boke.x - _Boke.z) * _Boke.w); return f - n; }
        ENDHLSL
        Pass
        {
            Name "Sora" Cull Off ZWrite Off ZTest LEqual Blend Off
            HLSLPROGRAM
            #pragma vertex v
            #pragma fragment f
            B v(float3 a : POSITION) { return Men(a, 0.99999); }
            float4 f(B b) : SV_Target
            {
                float2 s = b.q * 2 - 1; float3 d = normalize(_Mae.xyz + _Migi.xyz * s.x * _Migi.w + _Ue.xyz * s.y * _Ue.w); float y = d.y, x = atan2(d.x, d.z); float2 g = floor(float2(x, y) * 420) / 420; float yy = g.y;
                float3 c = lerp(_Sora[0].rgb, _Sora[1].rgb, saturate(yy / _Sora[0].w)); c = lerp(c, _Sora[2].rgb, smoothstep(_Sora[0].w, _Sora[1].w, yy)); float3 m = normalize(_Tuki.xyz * float3(1, _Tuki.w, 1)); float md = saturate(dot(d, m)); float3 hm = _KiriC.rgb * (pow(md, 24) * 0.5 + pow(md, 260) * 1.2);
                float gx = sqrt(saturate(1 - g.y * g.y)), ob = dot(float3(sin(g.x) * gx, g.y, cos(g.x) * gx), float3(-0.681, 0.689, -0.249)), obn = ob + 0.05 * (Mura(g * 9) - 0.5) + 0.03 * (Mura(g * 23 + 3) - 0.5), oi = exp(-obn * obn * 90) * _Hosi.y, su = exp(-pow(abs(obn - 0.012) * 24, 2)) * (0.35 + 0.65 * Mura(g * 15 + 5));
                c += oi * (1 - su * 0.75) * (0.55 + 0.75 * Mura(g * 34)) * lerp(float3(0.055, 0.062, 0.150), float3(0.135, 0.105, 0.160), smoothstep(0.2, 0.8, Mura(g * 7 + 1))) * smoothstep(-0.01, 0.10, yy);
                float2 st = floor(float2(x, y) * 620); float h = H1(st), ho = step(0.9962 - 0.0040 * _Hosi.x - 0.030 * oi, h) * (0.18 + 0.75 * pow(frac(h * 7717), 4)) * (0.75 + 0.25 * sin(_Me.w * (1 + 2 * frac(h * 91)) + h * 400)); float2 bi = floor(float2(x, y) * 15), bj = frac(float2(x, y) * 15); float2 bo = float2(H1(bi + 7), H1(bi + 31)) * 0.7 + 0.15, bd = floor((bj - bo) * 620 / 15); float bh = H1(bi + 3), bk = (0.55 + 0.45 * sin(_Me.w * (0.8 + bh * 2) + bh * 90)) * step(0.52, bh), bx = abs(bd.x), by = abs(bd.y), bs = bx + by; ho += bk * (0.5 + 0.9 * frac(bh * 37)) * (bs < 0.5 ? 1.25 : min(bx, by) < 0.5 ? 0.62 / bs / bs * step(bs, 1 + 3 * frac(bh * 53)) : 0.06 * step(bs, 2.5)); ho *= lerp(smoothstep(0.05, 0.25, yy), smoothstep(0.0, 0.07, yy), _Hosi.x) * (0.35 + 0.65 * _Hosi.x) * step(-0.5, _Hosi.x); float hi = step(0.80, frac(h * 3571 + bh * 13 * step(bs, 4.5)));
                float2 k = float2(g.x * 3.2 + _Me.w * 0.004, yy * 15); float kumo = Mura(k) * 0.55 + Mura(k * 2.3 + 7) * 0.3 + Mura(k * 5.1 + 3) * 0.15; kumo = floor(smoothstep(0.50, 0.78, kumo) * 5) / 5 * smoothstep(-0.02, 0.05, yy) * (1 - smoothstep(0.22, 0.5, yy)); kumo *= _Hosi.z; c = lerp(c, c * 0.55 + hm * 0.55 + _Sora[0].rgb * 0.25, kumo * 0.8); ho *= (1 - kumo) * (1 - 0.8 * saturate(hm.r * 1.6));
                float2 mc = float2(x - atan2(m.x, m.z), y - m.y), mp = floor(mc * 420) / 420; float r = length(mp) / 0.062; float3 tk = lerp(_KiriC.rgb * 2.6, _KiriC.rgb * 1.3, step(0.56, Mura(mp * 46 + 20)) * 0.75); tk *= 0.72 + 0.28 * smoothstep(-1, 1, mp.y / 0.062 - 0.3); c = lerp(c + hm, tk * (1 - kumo * 0.45), step(r, 1) * _Hosi.w); ho *= step(1, r);
                float yama = 0.030 * smoothstep(0.10, 0.55, x) * (0.6 + 0.5 * Mura(float2(g.x * 9, 2)) + 0.25 * Mura(float2(g.x * 31, 5))) + 0.020 * smoothstep(-0.28, -0.6, x) * (0.7 + 0.6 * Mura(float2(g.x * 12, 8))); if (yy < yama) c = lerp(_Sora[0].rgb * 0.30, _Sora[2].rgb, 0.3); if (y < 0 && yama <= 0) c = _Sora[0].rgb * 0.7; return float4(c + ho * 0.10, 400 + min(ho, 1.9) * 50 + hi * 100 * step(0.001, ho));
            }
            ENDHLSL
        }
        Pass
        {
            Name "Toru" Cull Off ZWrite Off ZTest Always Blend Off
            HLSLPROGRAM
            #pragma vertex v
            #pragma fragment f
            B v(float3 a : POSITION) { return Men(a, 0); }
            float4 f(B b) : SV_Target { float3 o = 0; float w = 0; for (int i = 0; i < 4; i++) { float3 c = min(_A.SampleLevel(sampler_A, b.q + (float2(i & 1, i >> 1) * 2 - 1) * _Sz.xy, 0).rgb, 12); float l = max(c.r, max(c.g, c.b)), k = 1 / (1 + l); o += c * max(0, l - _Boke.y * 0 - 0.62) / max(l, 0.001) * k; w += k; } return float4(o / w, 1); }
            ENDHLSL
        }
        Pass
        {
            Name "Sita" Cull Off ZWrite Off ZTest Always Blend Off
            HLSLPROGRAM
            #pragma vertex v
            #pragma fragment f
            B v(float3 a : POSITION) { return Men(a, 0); }
            float4 f(B b) : SV_Target { float2 h = _Sz.xy; float3 o = _A.SampleLevel(sampler_A, b.q, 0).rgb * 4; for (int i = 0; i < 4; i++) o += _A.SampleLevel(sampler_A, b.q + (float2(i & 1, i >> 1) * 2 - 1) * h, 0).rgb; return float4(o / 8, 1); }
            ENDHLSL
        }
        Pass
        {
            Name "Ue" Cull Off ZWrite Off ZTest Always Blend One One
            HLSLPROGRAM
            #pragma vertex v
            #pragma fragment f
            B v(float3 a : POSITION) { return Men(a, 0); }
            float4 f(B b) : SV_Target { float2 h = _Sz.xy; float3 o = 0; for (int i = 0; i < 4; i++) o += _A.SampleLevel(sampler_A, b.q + (float2(i & 1, i >> 1) * 2 - 1) * h * 0.5, 0).rgb * 2; o += _A.SampleLevel(sampler_A, b.q + float2(h.x, 0), 0).rgb + _A.SampleLevel(sampler_A, b.q - float2(h.x, 0), 0).rgb + _A.SampleLevel(sampler_A, b.q + float2(0, h.y), 0).rgb + _A.SampleLevel(sampler_A, b.q - float2(0, h.y), 0).rgb; return float4(o / 12 * 0.85, 1); }
            ENDHLSL
        }
        Pass
        {
            Name "Hanbun" Cull Off ZWrite Off ZTest Always Blend Off
            HLSLPROGRAM
            #pragma vertex v
            #pragma fragment f
            B v(float3 a : POSITION) { return Men(a, 0); }
            float4 f(B b) : SV_Target { float3 o = 0; float k = 0, n = 1; for (int i = 0; i < 4; i++) { float4 c = _A.SampleLevel(sampler_A, b.q + (float2(i & 1, i >> 1) - 0.5) * _Sz.xy, 0); float q = Coc(c.a); o += min(c.rgb, 9); k += q; n = min(n, q); } k *= 0.25; return float4(o * 0.25, n < 0 ? n : k); }
            ENDHLSL
        }
        Pass
        {
            Name "Bokasi" Cull Off ZWrite Off ZTest Always Blend Off
            HLSLPROGRAM
            #pragma vertex v
            #pragma fragment f
            B v(float3 a : POSITION) { return Men(a, 0); }
            float4 f(B b) : SV_Target
            {   // 手前のぼけは外へにじみ、奥のぼけは手前のくっきりした物を吸わない
                float4 c = _A.SampleLevel(sampler_A, b.q, 0); float3 o = c.rgb; float w = 1, fg = saturate(-c.a) , R = _Sz.z; float2 a = _Sz.xy; for (int i = 1; i < 22; i++) { float r = sqrt(i / 21.0), t = i * 2.39996; float4 s = _A.SampleLevel(sampler_A, b.q + float2(cos(t), sin(t)) * r * R * a, 0); float near = saturate(-s.a) * 1.6, far = min(abs(c.a), abs(s.a) + (s.a > c.a ? 0 : 0)); float k = saturate((max(near, c.a > 0 ? min(c.a, max(s.a, 0)) : saturate(-c.a)) - r * 0.92) * 6 + 0.5) * step(0.02, max(near, abs(c.a))); o += s.rgb * k; w += k; fg += near * step(r, near); } return float4(o / w, saturate(max(abs(c.a) * 1.6, fg / 7)));
            }
            ENDHLSL
        }
        Pass
        {
            Name "Sime" Cull Off ZWrite Off ZTest Always Blend Off
            HLSLPROGRAM
            #pragma vertex v
            #pragma fragment f
            B v(float3 a : POSITION) { return Men(a, 0); }
            float4 f(B b) : SV_Target
            {   // _A 場面、_B ぼかし、_C あふれる光、_D 窓と字
                float2 q = b.q; q += _Iro2.xy * float2(0.01, 0.01); float4 s = _A.SampleLevel(sampler_A, q, 0), k = _B.SampleLevel(sampler_B, q, 0); float3 c = lerp(s.rgb, k.rgb, smoothstep(0.08, 0.5, k.a)); c += _C.SampleLevel(sampler_C, q, 0).rgb * _Iro.y; float ho = max(0, s.a - 400), hi = step(100, ho); ho = (ho - hi * 100) * 0.02; c += ho * lerp(float3(0.62, 0.74, 1.0), float3(1.0, 0.80, 0.58), hi); c *= _Iro.x; float2 e = b.q - 0.5; c *= 1 - dot(e, e) * 1.05; c = lerp(c, _Gm.rgb, _Gm.a);
                c = c * (2.51 * c + 0.03) / (c * (2.43 * c + 0.59) + 0.14); c = pow(saturate(c), 1 / 2.2); float y = dot(c, float3(0.3, 0.59, 0.11)); c = lerp(float3(y, y, y), c, _Iro.z); c = lerp(c, c * c * (3 - 2 * c), 0.35); c += (1 - y) * (1 - y) * float3(0.010, 0.006, 0.040); c += (H1(floor(b.q * _Sz.zw) + frac(_Me.w) * 61) - 0.5) * 0.012; c *= _Iro.w;
                float2 N = _Iro2.zw, x = b.q * N, t = floor(x), g = x - t - 0.5; float z = max(_Sz.w / N.y, 1), r = 0.5 - 0.5 / z; float2 h = (g - clamp(g, -r, r)) * z + 0.5; float4 u = _D.SampleLevel(sampler_D, (t + h) / N, 0); return float4(c * (1 - u.a) + u.rgb, 1);
            }
            ENDHLSL
        }
    }
}

// 島と海。1 枚の面で、陸も海も描く（海岸線は、線からの遠さの絵で決める）
#include "Sora.hlsl"
TEXTURE2D(_Taka); SAMPLER(sampler_Taka); TEXTURE2D(_Nor); SAMPLER(sampler_Nor); TEXTURE2D(_Riku); SAMPLER(sampler_Riku); TEXTURE2D(_Kage); SAMPLER(sampler_Kage); TEXTURE2D(_Soko); SAMPLER(sampler_Soko); TEXTURE2D(_Asa); SAMPLER(sampler_Asa);
TEXTURE2D(_Yori); SAMPLER(sampler_Yori); TEXTURE2D(_Mori); SAMPLER(sampler_Mori); TEXTURE2D(_Nami); SAMPLER(sampler_Nami); TEXTURE2D(_Nami2); SAMPLER(sampler_Nami2); TEXTURE2D(_Mura); SAMPLER(sampler_Mura); TEXTURE2D(_Niji); SAMPLER(sampler_Niji); TEXTURE2D(_Akari); SAMPLER(sampler_Akari);
float4 _Clip[8]; float4 _ClipN; float4 _YoriP;      // 寄りの写真：まん中 xz, 半分の幅, 濃さ
static const float KEN = 65536.0;
float Takasa(float2 w, float lod) { float h = SAMPLE_TEXTURE2D_LOD(_Taka, sampler_Taka, (w + 8.0) / KEN, lod).r; return h * h; }
struct VI { float3 pos : POSITION; float4 nor : NORMAL; float4 col : COLOR; float4 uv : TEXCOORD0; };
struct VO { float4 cs : SV_POSITION; float3 p : TEXCOORD0; float3 w : TEXCOORD1; nointerpolation float4 uchi : TEXCOORD2; };
VO Vert(VI i)
{
    VO o; int l = (int)(i.pos.y + 0.5); float4 c = _Clip[l]; float n = _ClipN.x; float2 g = i.pos.xz; float t = saturate((max(abs(g.x), abs(g.y)) / n - 0.72) / 0.22); g -= frac(g * 0.5) * 2.0 * t;
    float2 w = c.xy + g * c.z; float h = Takasa(w, max(log2(c.z / 16.0) + t, 0.0)); o.w = float3(w.x, h, w.y); o.p = o.w - _Org.xyz; float3 q = o.p; q.y -= Marumi(q); o.cs = TransformWorldToHClip(q); o.p = q;
    o.uchi = l > 0 ? float4(_Clip[l - 1].xy, _Clip[l - 1].z * (n - 0.6), 1) : float4(0, 0, -1, 0); return o;
}
float KumoKage(float2 w) { if (_KumoK.z <= 0.0) return 1.0; float m = SAMPLE_TEXTURE2D(_Mura, sampler_Mura, (w + _KumoK.xy) / _KumoK.w).r; return 1.0 - _KumoK.z * smoothstep(0.55, 0.68, m); }
float Hikage(float2 w, float h, out float4 kg) { kg = SAMPLE_TEXTURE2D(_Kage, sampler_Kage, w / KEN); float z = kg.b * kg.b * 0.6, e = _Hi.w + sqrt(max(h, 0.0)) * 0.00056; return smoothstep(z - 0.012, z + 0.040, e); }
float3 Umi(float2 w, float3 p, float sd, float3 V, float d, float hk, float4 kg)
{
    float T = _Org.w; float2 a = SAMPLE_TEXTURE2D(_Nami, sampler_Nami, w / 220.0 + float2(0.018, 0.011) * T).rg - 0.5, b = SAMPLE_TEXTURE2D(_Nami, sampler_Nami, w.yx / 631.0 - float2(0.006, 0.0045) * T).rg - 0.5, c2 = SAMPLE_TEXTURE2D(_Nami2, sampler_Nami2, w / 37.0 + float2(-0.03, 0.045) * T).rg - 0.5;
    float sh = SAMPLE_TEXTURE2D(_Asa, sampler_Asa, w / KEN).r; float3 soko = Lin(SAMPLE_TEXTURE2D(_Soko, sampler_Soko, w / KEN).rgb); float nd = exp(-d / 900.0), md = exp(-d / 5200.0);
    float2 s = a * 0.34 * md + b * 0.16 * exp(-d / 16000.0) + c2 * 0.30 * nd; float calm = 1.0 - 0.45 * saturate(1.0 + sd / 400.0); s *= calm; float3 N = normalize(float3(s.x, 1.0, s.y));
    float nv = saturate(dot(N, V)), rough = lerp(0.17, 0.055, md) * calm; float F = 0.02 + 0.98 * pow(1.0 - nv, 5.0) / (1.0 + 7.0 * rough * (1.0 - md * 0.6)); float3 R = reflect(-V, N); R.y = abs(R.y) + 0.05 + rough * 0.35; R = normalize(R);
    float3 sky = SkyBase(R) + SkyGlow(R) * 0.35; float sunE = max(_Hi.y, 0.0) * 0.75 + 0.10; float3 E = _HiC.rgb * sunE * lerp(0.45, 1.0, hk) + _AmU.rgb * 0.9;
    float3 hukai = float3(0.0045, 0.030, 0.062) * (1.0 + 0.5 * (b.x + a.y)), asa = soko * (0.92 + 0.9 * (c2.x * nd + a.x * 0.5)); float3 c = lerp(hukai, asa, sh * sh * (3.0 - 2.0 * sh)) * E * 1.55; c = lerp(c, sky, F * (0.93 - 0.25 * sh));
    // 日の道：日の下に長くのびる、金のきらめき
    float3 H = normalize(V + _Hi.xyz); float2 q = H.xz / max(H.y, 0.05) - s * 1.0; float g = rough * rough + 0.0032; float D = exp(-dot(q, q) / (2.0 * g)) / (6.2832 * g) / max(H.y * H.y * H.y * H.y, 0.02); float Fs = 0.02 + 0.98 * pow(1.0 - saturate(dot(V, H)), 5.0); c += _HiC.rgb * min(D * Fs * 0.25 / max(nv, 0.10), 7.0) * hk * step(0.0, _Hi.y + 0.03);
    // 波うちぎわの白い泡と、さんご礁のふちでくだける波
    float n = SAMPLE_TEXTURE2D(_Mori, sampler_Mori, w / 71.0 + 0.01 * T).b, n2 = SAMPLE_TEXTURE2D(_Mura, sampler_Mura, w / 1900.0).r; float ph = -sd / 17.0 + n2 * 9.0 - T * 0.16, wv = frac(ph); float surf = saturate(1.0 + sd / 46.0) * smoothstep(0.0, 0.14, wv) * (1.0 - smoothstep(0.14, 0.62, wv)); surf = surf * 1.1 + saturate(1.0 + sd / 7.0) * 0.8;
    float2 dq = float2(w.x + 24.0, w.y), dr = float2(w.x, w.y + 24.0); float sx = SAMPLE_TEXTURE2D(_Asa, sampler_Asa, dq / KEN).r - sh, sz = SAMPLE_TEXTURE2D(_Asa, sampler_Asa, dr / KEN).r - sh; float fuchi = saturate(length(float2(sx, sz)) * 7.0 - 0.45) * smoothstep(0.10, 0.25, sh) * (1.0 - smoothstep(0.45, 0.75, sh)) * saturate(-sd / 60.0 - 0.6); float kr = frac(sh * 5.0 + n2 * 7.0 + T * 0.09); surf += fuchi * smoothstep(0.1, 0.35, kr) * (1.0 - smoothstep(0.5, 1.0, kr)) * 1.3;
    float aw = saturate(surf * 1.5 - (1.0 - n) * 1.05 * (0.35 + 0.65 * exp(-d / 3000.0))) * exp(-d / 26000.0); c = lerp(c, (_HiC.rgb * (0.25 + 0.55 * max(_Hi.y, 0.0)) * hk + _AmU.rgb) * 0.80, aw * 0.85);
    // 村の灯りが、水にのびる
    if (_AmU.w > 0.01) { float2 v2 = normalize(V.xz + 1e-4); float3 li = 0.0; [unroll] for (int k = 1; k <= 4; k++) { float2 wq = w - v2 * (k * k * 26.0) + s * 130.0; li += SAMPLE_TEXTURE2D_LOD(_Niji, sampler_Niji, wq / KEN, 0).r * SAMPLE_TEXTURE2D_LOD(_Akari, sampler_Akari, wq / KEN, 0).r * (1.15 - k * 0.2); } c += li * li * float3(1.0, 0.52, 0.20) * 0.20 * _AmU.w * (0.25 + F); }
    return c;
}
float3 Riku(float2 w, float3 p, float h, float sd, float3 V, float d, float hk, float4 kg, float4 nr)
{
    float3 al = Lin(SAMPLE_TEXTURE2D(_Riku, sampler_Riku, w / KEN).rgb); float2 yu = (w - _YoriP.xy) / _YoriP.z; float yk = saturate((1.0 - max(abs(yu.x), abs(yu.y))) * 9.0) * _YoriP.w; if (yk > 0.0) al = lerp(al, Lin(SAMPLE_TEXTURE2D(_Yori, sampler_Yori, yu * 0.5 + 0.5).rgb), yk);
    float2 g = nr.xy * 2.0 - 1.0; float3 N = float3(g.x, 0.0, g.y) * 1.0; N.y = sqrt(saturate(1.0 - dot(g, g))); N = normalize(float3(N.x * 1.35, N.y, N.z * 1.35)); float midori = saturate((al.g - max(al.r, al.b)) * 26.0 - 0.10), fo = kg.r * midori, near = exp(-d / 1700.0);
    // 岩はだ（急な所の海ぎわ）と砂はま
    float slope = 1.0 - N.y, umig = saturate(1.0 - sd / 150.0); float4 m1 = SAMPLE_TEXTURE2D(_Mori, sampler_Mori, w / 128.0); float4 m2 = SAMPLE_TEXTURE2D(_Mori, sampler_Mori, float2(w.y, -w.x) / 307.0 + 0.3); float mid = exp(-d / 6500.0);
    float iwa = saturate(slope * 5.5 - 0.85) * umig + saturate(slope * 7.0 - 3.2) * 0.6; al = lerp(al, float3(0.235, 0.185, 0.140) * (0.55 + 0.9 * m1.b), saturate(iwa) * 0.85); fo *= 1.0 - saturate(iwa);
    float suna = saturate(1.0 - sd / 26.0) * saturate(1.0 - slope * 9.0) * saturate(1.3 - h / 5.0) * (1.0 - yk * 0.8); al = lerp(al, float3(0.66, 0.57, 0.43) * lerp(0.60, 1.0, smoothstep(0.0, 9.0, sd)), suna); fo *= 1.0 - suna;
    // 森のこずえ
    float2 mg = (m1.rg * 2.0 - 1.0) * near * 0.95 + (float2(-m2.g, m2.r) * 2.0 - float2(-1.0, 1.0)) * mid * 0.80; N = normalize(N + float3(mg.x, 0.0, mg.y) * fo); float ao = lerp(1.0, 0.42 + 0.85 * m1.b, near * fo) * lerp(1.0, 0.55 + 0.70 * m2.b, mid * fo * 0.8); al *= lerp(1.0, 0.74 + 0.52 * m2.b, fo * mid); { float m3 = SAMPLE_TEXTURE2D(_Mura, sampler_Mura, w.yx / 23.0).r; float g3 = SAMPLE_TEXTURE2D(_Mura, sampler_Mura, w / 260.0).r; al *= lerp(1.0, (0.62 + 0.76 * m3) * (0.80 + 0.40 * g3), exp(-d / 420.0) * (1.0 - fo) * (1.0 - suna)); }
    float iro = SAMPLE_TEXTURE2D(_Mura, sampler_Mura, w / 5200.0).r * 0.6 + SAMPLE_TEXTURE2D(_Mura, sampler_Mura, w.yx / 1370.0 + 0.3).r * 0.4; al = lerp(al, al * lerp(float3(0.46, 0.72, 0.62), float3(0.78, 0.80, 0.46), smoothstep(0.34, 0.66, iro)) * lerp(0.72, 1.0, kg.g), fo);
    al = lerp(dot(al, float3(0.3, 0.6, 0.1)), al, lerp(1.0, 0.72, fo)); float nl = dot(N, _Hi.xyz), su = saturate((nl + 0.10) / 1.10); float3 c = al * (_HiC.rgb * su * hk * 1.25 + (_AmU.rgb * (0.55 + 0.45 * N.y) + _AmS.rgb * (0.5 - 0.5 * N.y)) * (0.35 + 0.65 * kg.g)) * ao;
    // 夕日を透かす葉
    float tr = pow(saturate(dot(-V, _Hi.xyz)), 3.0); c += al * float3(1.25, 1.05, 0.30) * _HiC.rgb * tr * hk * fo * (0.55 + 0.6 * m1.b) * 0.55; c += _HiC.rgb * pow(1.0 - saturate(dot(N, V)), 4.0) * tr * hk * 0.05;
    float li = SAMPLE_TEXTURE2D(_Niji, sampler_Niji, w / KEN).r; li *= li * SAMPLE_TEXTURE2D(_Akari, sampler_Akari, w / KEN).r; c += (al * 0.55 + 0.006) * float3(1.0, 0.50, 0.18) * li * (0.10 + 0.85 * _AmU.w) * (0.6 + 0.8 * m1.b); return c;
}
float4 Frag(VO i) : SV_Target
{
    float2 iq = abs(i.w.xz - i.uchi.xy); clip(max(iq.x, iq.y) - i.uchi.z); float2 w = i.w.xz; float3 v = _WorldSpaceCameraPos - i.p; float d = length(v); float3 V = v / max(d, 0.01);
    bool soto = any(w < 0.0) || any(w > KEN); float4 nr = soto ? float4(0.5, 0.5, 0, 1) : SAMPLE_TEXTURE2D(_Nor, sampler_Nor, w / KEN); float n = SAMPLE_TEXTURE2D(_Mori, sampler_Mori, w / 83.0).b; float sd = (nr.b * 255.0 - 128.0) * 4.0 + (n - 0.5) * 7.0 * exp(-d / 2500.0);
    float4 kg; float hk = Hikage(w, i.w.y, kg) * KumoKage(w); float e = clamp(fwidth(sd), 0.6, 60.0); float k = smoothstep(-e, e, sd); float3 c = 0.0;
    float3 um = Umi(w, i.p, min(sd, 0.0), V, d, hk, kg); float3 ri = Riku(w, i.p, i.w.y, max(sd, 0.0), V, d, hk, kg, nr); c = lerp(um, ri, k); return float4(Dashi(Moya(c, i.p)), 1.0);
}

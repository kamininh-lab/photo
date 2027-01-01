// 近くの木の、立て方と塗り（Ki.shader の二つの段が使う）
#include "Sora.hlsl"
#include "Chika.hlsl"
TEXTURE2D(_Taka); SAMPLER(sampler_Taka); TEXTURE2D(_Nor); SAMPLER(sampler_Nor); TEXTURE2D(_Kage); SAMPLER(sampler_Kage); TEXTURE2D(_Riku); SAMPLER(sampler_Riku); TEXTURE2D(_Jimen); SAMPLER(sampler_Jimen); TEXTURE2D(_KiI); SAMPLER(sampler_KiI); TEXTURE2D(_KiR); SAMPLER(sampler_KiR); TEXTURE2D(_KiF); SAMPLER(sampler_KiF);
float4 _JimenK, _Koushi, _Mae, _Yoko; float _Uchi, _Namiki;      // 格子：数, 間（m）, 遠さ, 大きさ。_Mae：見る向き xz と、見える角の cos。_Yoko：画面の右
struct VI { float3 pos : POSITION; float4 nor : NORMAL; float4 col : COLOR; float4 uv : TEXCOORD0; };
struct VO { float4 cs : SV_POSITION; float3 p : TEXCOORD0; float4 uv : TEXCOORD1; float3 c : TEXCOORD2; float3 a : TEXCOORD3; float4 b : TEXCOORD4; float4 k : TEXCOORD5; };
#include "Men.hlsl"
float2 H2(float2 p) { float3 q = frac(float3(p.xyx) * float3(0.1031, 0.1030, 0.0973)); q += dot(q, q.yzx + 33.33); return frac((q.xx + q.yz) * q.zy); }
float Midori(float3 a) { return (a.g - max(a.r, a.b)) / max(a.g, 0.004); }
// kage：日の側から見た影の絵のために、日へ向けて立てる
VO Tate(VI i, bool kage)
{
    bool ue = _Namiki > 0.5;      // 並木：場所（pos.xz）・種（pos.y）・大きさ（uv.z）が決まっている木
    VO o = (VO)0; o.cs = float4(2, 2, 2, 1);
    float n = _Koushi.x, s = _Koushi.y; float2 cam = _WorldSpaceCameraPos.xz + _Org.xz, cc = floor(cam / s), slot = i.uv.xy, id = _Namiki > 0.5 ? floor(i.pos.xz * 3.0) : slot + floor((cc - slot) / n + 0.5) * n, r = H2(id + 7.0), r2 = H2(id + 91.0), r3 = H2(id + 177.0), w = _Namiki > 0.5 ? i.pos.xz : (id + 0.08 + r * 0.84) * s, dv = w - cam; float dh = length(dv);
    if (dh > _Koushi.z || (!kage && dh > 60.0 && dot(dv, _Mae.xy) < dh * _Mae.z - 30.0)) return o;
    float2 u = w / 65536.0, qj = abs(w - _JimenK.xy); bool uti = max(qj.x, qj.y) < _JimenK.z - 40.0; float h = SAMPLE_TEXTURE2D_LOD(_Taka, sampler_Taka, u + 8.0 / 65536.0, 0).r; h *= h; float3 kg = SAMPLE_TEXTURE2D_LOD(_Kage, sampler_Kage, u, 0).rgb; float4 nr = SAMPLE_TEXTURE2D_LOD(_Nor, sampler_Nor, u, 0); float sd = (nr.b * 255.0 - 128.0) * 4.0;
    float3 al = Lin(uti ? SAMPLE_TEXTURE2D_LOD(_Jimen, sampler_Jimen, w * _JimenK.w, 2).rgb : SAMPLE_TEXTURE2D_LOD(_Riku, sampler_Riku, u, 0).rgb), a0 = uti ? Lin(SAMPLE_TEXTURE2D_LOD(_Jimen, sampler_Jimen, w * _JimenK.w, 0).rgb) : al; float cw = ChikaW(w); if (cw > 0.5) { float4 c1 = SAMPLE_TEXTURE2D_LOD(_Chika, sampler_Chika, w * _ChikaK.w, 1); if (!ue && c1.a * 255.0 < 185.0) return o; a0 = Lin(c1.rgb); al = lerp(al, Lin(SAMPLE_TEXTURE2D_LOD(_Chika, sampler_Chika, w * _ChikaK.w, 3).rgb), 0.6); }
    // 森の木と、里の木（写真の上で、濃い緑の所だけ）
    float fo = smoothstep(0.10, 0.26, Midori(al)) * saturate(kg.r * 1.5), sato = step(0.09, Midori(a0)) * step(a0.g, max(0.060, min(0.092, al.g * 0.80))) * step(r2.y, 0.90); bool mori = fo > 0.35 + 0.3 * r3.y; if (ue) mori = false; else if (!(mori || sato > 0.5) || sd < 9.0) return o;
    float ny = 1.0 - dot(nr.xy * 2.0 - 1.0, nr.xy * 2.0 - 1.0); float2 kq = w - float2(60275.5, 50614.5); float ax = kq.x * 0.9018 - kq.y * 0.4321, az = kq.x * 0.4321 + kq.y * 0.9018; if (!ue && abs(ax) < 330.0 && abs(az) < 1400.0 && (!mori || abs(ax) < 170.0)) return o;
    float T = r3.x < 0.80 ? floor(r3.x * 6.2499) : r3.x < 0.93 ? 6.0 : (kg.g < 0.84 && h < 260.0) ? 7.0 : 2.0; bool hama = sd < 62.0 && h < 9.0 && ny > 0.9; if (hama && r3.x < 0.34) T = 5.0; float z = _Koushi.w * (0.76 + 0.58 * r2.x) * (mori ? 1.0 : 0.62); if (T == 7.0) z *= 0.92; if (ue) { T = i.pos.y; z = i.uv.z; }
    float d = distance(float3(w.x, h, w.y) - _Org.xyz, _WorldSpaceCameraPos), dj = d * (1.0 + 0.16 * (r3.y - 0.5)); z *= (1.0 - smoothstep(_Koushi.z * 0.80, _Koushi.z * 0.93, dj)) * (_Uchi > 0.0 ? smoothstep(_Uchi * 0.80, _Uchi * 0.93, dj) : 1.0); if (z < 0.05) return o;
    h = min(h, Nemoto(w)); float3 b = float3(w.x, h - 0.2 - 0.4 * saturate(d / 1500.0), w.y) - _Org.xyz; b.y -= Marumi(b); float3 c = b + float3(0.0, 5.3 * z, 0.0), V = kage ? normalize(_Hi.xyz + float3(0.0, 0.01, 0.0)) : normalize(_WorldSpaceCameraPos - c), X = cross(float3(0, 1, 0), -V); X = normalize(X + _Yoko.xyz * smoothstep(0.90, 0.99, abs(V.y))); float3 Y = cross(-V, X);
    float e = degrees(asin(clamp(V.y, -1.0, 1.0))) + (r.y - 0.5) * 10.0, fr = e < 16.0 ? 0.0 : e < 41.0 ? 1.0 : e < 68.0 ? 2.0 : 3.0; bool ura = r.x > 0.5; float2 q = ue ? i.uv.xy : i.pos.xy; o.p = c + V * 1.6 * z + (X * q.x + Y * q.y) * 6.2 * z; o.p += X * (q.y + 1.0) * sin(_Org.w * 1.1 + r.y * 6.28 + w.x * 0.02) * 0.05 * z;
    o.uv = float4((T + 0.5 + (ura ? -0.5 : 0.5) * q.x) / 8.0, (fr + 0.5 + 0.5 * q.y) / 4.0, q.y * 0.5 + 0.5, smoothstep(0.35, 0.85, V.y));
    float3 L = _Hi.xyz, Hm = normalize(float3(V.x, 0.0001, V.z)); float lx = dot(L, X) * (ura ? -1.0 : 1.0), lf = dot(L, Hm); o.a = float3(max(lx, 0.0), max(-lx, 0.0), max(L.y, 0.0)); o.a *= o.a; o.b = float4(pow(max(lf, 0.0), 2.0), pow(max(-lf, 0.0), 2.0), lerp(0.56, 0.34, smoothstep(0.03, 0.30, L.y)) + (r2.x - 0.5) * -0.12, mori ? 0.86 : 0.2);
    al *= min(1.0, 0.125 / max(al.g, 0.002)); al.b = min(al.b, al.g * 0.66); al.r = min(al.r, al.g * 1.02);      // となりの水や舗装の色を、葉にうつさない
    o.c = al * lerp(float3(0.90, 0.95, 1.05), float3(1.16, 1.06, 0.84), r2.y) * (0.80 + 0.40 * r.y); if (T == 6.0) o.c *= float3(0.62, 0.66, 0.80); if (T == 7.0) o.c *= float3(0.86, 0.90, 0.78); if (T == 5.0) o.c = lerp(o.c, float3(0.055, 0.085, 0.026), 0.6);
    float zz = kg.b * kg.b * 0.6; o.k = float4(smoothstep(zz - 0.012, zz + 0.04, _Hi.w + sqrt(h + 5.0) * 0.00056), kg.g, T == 6.0 ? 1.0 : 0.0, 0.0); o.cs = kage ? KzClip(o.p + _Org.xyz) : TransformWorldToHClip(o.p); return o;
}
VO Vert(VI i) { return Tate(i, false); }
VO VertK(VI i) { return Tate(i, true); }
float4 FragK(VO i) : SV_Target { clip(SAMPLE_TEXTURE2D(_KiI, sampler_KiI, i.uv.xy).b - 0.42); return 0.0; }
float4 Frag(VO i) : SV_Target
{
    float2 f = fwidth(i.uv.xy * float2(2048.0, 1024.0)); float m = log2(max(max(f.x, f.y), 1.0)); float3 q = SAMPLE_TEXTURE2D(_KiI, sampler_KiI, i.uv.xy).rgb; clip(q.b * (1.0 + m * 0.20) - 0.46);
    float3 R = SAMPLE_TEXTURE2D(_KiR, sampler_KiR, i.uv.xy).rgb, F = SAMPLE_TEXTURE2D(_KiF, sampler_KiF, i.uv.xy).rgb; R *= R * 1.25; F *= F * 1.25;
    // となりの木のかげ：日が低いほど、梢だけに光が当たる
    float y = lerp(i.uv.z, 0.40 + 0.85 * R.b, i.uv.w), ko = lerp(1.0, smoothstep(i.b.z - 0.14, i.b.z + 0.20, y), i.b.w), ao = F.b * lerp(1.0, saturate(y * 2.0 - 0.42), i.b.w * 0.85);
    float miki = step(q.g, 0.06); float3 al = miki > 0.5 ? float3(0.085, 0.070, 0.054) : i.c * (0.70 + 1.9 * q.r * q.r * 1.3) * lerp(float3(1.10, 1.02, 0.86), float3(0.94, 1.0, 1.06), q.g) * 1.9;
    float hi = dot(R, i.a) + F.r * i.b.x + F.g * i.b.y; float3 c = al * (_HiC.rgb * hi * ko * i.k.x * 1.15 + (_AmU.rgb + _AmS.rgb * 0.5) * ao * (0.35 + 0.65 * i.k.y)); c += al * float3(1.35, 1.1, 0.35) * _HiC.rgb * F.g * i.b.y * ko * i.k.x * 1.6;
    return float4(Dashi(Moya(c, i.p)), 1.0);
}

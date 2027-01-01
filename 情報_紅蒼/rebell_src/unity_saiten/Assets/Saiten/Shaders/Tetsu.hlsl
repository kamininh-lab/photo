// 巨大騎兵の塗り：黒紫の鋼、機械、紅い繊維、鎖かたびら、布、紋。
//   点の色 rgb、uv.xy = 面の上の場所（m）、uv.z = ふちまでの長さ（m）、uv1 = x 種類 y 光 z 個体の種、uv2 = 輪かくの線を太らせる向き
//   種類: 0 鋼 1 機械 2 ふちの銀 3 紅い繊維 4 光 5 布 6 鎖かたびら 7 紋 8 蹄 9 金 10 目
#ifndef SAITEN_TETSU
#define SAITEN_TETSU
#include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Core.hlsl"
#include "Yoru.hlsl"
TEXTURE2D(_Tex); SAMPLER(sampler_Tex);
float4 _Kyo;         // x 時刻, y 光（ひび・繊維）の強さ, z 目の光, w 組み立て中の光（部品ごと。0〜1）
float4 _Kyo2;        // x こわれ具合（0〜1）, y 紅（急所のひび。0〜1）, z 風, w 使わない
float4 _Iro;         // 鋼の色あい（外は 1 1 1。機関室は、すすけた赤茶）, w 上の暗がり（0 = なし）
float4 _Kiri;        // xyz 人の胸の場所, w 切りぬく割合（0〜1）
// せまい所：カメラと人のあいだにはさまった物を、丸く、つぶつぶに切りぬく。wide = 太さの倍率、oku = 人よりどれだけ奥まで（輪かくの線は、広く、少し奥まで消す。中の黒い裏がわを見せない）
void Kiru(float3 p, float2 px, float wide, float oku)
{
    float3 a = _Kiri.xyz - _WorldSpaceCameraPos, q = p - _WorldSpaceCameraPos; float L = max(length(a), 0.01); a /= L; float t = dot(q, a), r = length(q - a * t), R = 1.35 * wide;
    float k = (1.0 - smoothstep(R * 0.74, R, r)) * step(t, L + oku) * _Kiri.w; k = max(k, 1.0 - smoothstep(0.40, 0.85, length(q))); float z = frac(52.9829189 * frac(dot(floor(px), float2(0.06711056, 0.00583715)))); clip(z * 0.98 + 0.01 - k);
}
struct A { float3 p : POSITION; float3 n : NORMAL; float4 c : COLOR; float4 uv : TEXCOORD0; float4 k : TEXCOORD1; float3 s : TEXCOORD2; };
struct V { float4 cs : SV_POSITION; float3 p : TEXCOORD0; float3 n : TEXCOORD1; float4 c : TEXCOORD2; float4 uv : TEXCOORD3; float4 k : TEXCOORD4; };
// 布のゆれ：外套と旗（種類 11。uv.z = ゆれの大きさ）
float3 Yure(float3 w, float kd, float amp) { if (kd > 10.5) { float t = _Kyo.x; float a = sin(w.x * 0.21 + w.y * 0.17 + t * 1.7) + 0.6 * sin(w.z * 0.33 - w.y * 0.25 + t * 2.6); w += float3(0.45, 0.30, -0.70) * (a * amp * (0.6 + _Kyo2.z)); } return w; }
V Vert(A a) { V o; o.p = Yure(TransformObjectToWorld(a.p), a.k.x, a.uv.z); o.n = TransformObjectToWorldNormal(a.n); o.c = a.c; o.uv = a.uv; o.k = a.k; o.cs = TransformWorldToHClip(o.p); return o; }
V VertM(A a) { V o = Vert(a); float3 q = o.p; q.y = 2.0 * _KasumiS.w - q.y; o.cs = TransformWorldToHClip(q); return o; }
// 輪かくの線：面を外へふくらませて、裏だけを塗る。太さは画面の上で、ほぼ同じ
V VertL(A a) { V o = Vert(a); float d = distance(o.p, _WorldSpaceCameraPos), w = clamp(d * 0.00135, 0.012, 0.42); if (a.k.x > 6.5 && a.k.x < 7.5 || abs(a.k.x - 4.0) < 0.5 || abs(a.k.x - 10.0) < 0.5) w = 0.0; o.p += TransformObjectToWorldNormal(a.s) * w; o.cs = TransformWorldToHClip(o.p); if (w <= 0.0) o.cs = float4(0.0, 0.0, 0.0, 1.0); return o; }
float4 FragL(V i) : SV_Target { Kiru(i.p, i.cs.xy, 2.2, 1.8); float k = saturate(distance(i.p, _WorldSpaceCameraPos) / 420.0); return float4(Toome(lerp(float3(0.022, 0.014, 0.040), float3(0.06, 0.06, 0.13), k), i.p), 1.0); }
// ひび：ますに分けた石の割れ目
float Hibi(float2 q, out float wide) { float2 i = floor(q), f = frac(q); float a = 9.0, b = 9.0; [unroll] for (int y = -1; y <= 1; y++) [unroll] for (int x = -1; x <= 1; x++) { float2 g = float2(x, y), h = i + g; float2 o = float2(SHash(h + 2.7), SHash(h * 1.3 + 8.1)); float2 r = g + o - f; float d = dot(r, r); if (d < a) { b = a; a = d; } else if (d < b) b = d; } float e = sqrt(b) - sqrt(a); wide = e; return e; }
// 浅瀬の照り返し：月の光が、ゆれる水面ではね返り、光の網になって、足もとの鋼をなめる。水ぎわは、ぬれて暗く、白い泡が細くまとわりつく
float3 Terikaeshi(float3 c, float3 p, float3 n, float3 base, float sh)
{
    float h = p.y - _KasumiS.w, k = smoothstep(21.0, 1.0, h); if (k < 0.003 || h < -0.6) return c; float t = _Kyo.x; float3 L = _TsukiL.xyz; float2 a = L.xz / max(length(L.xz), 0.01), q = p.xz + a * (h * 0.62) + float2(-a.y, a.x) * (h * 0.40);
    float2 r = q * 0.58 + (SNoise(q * 0.31 + t * 0.12) - 0.5) * 1.3; float s0 = abs(SNoise(r + float2(t * 0.26, t * 0.15)) - 0.5), s1 = abs(SNoise(r * 1.37 - float2(t * 0.19, -t * 0.23) + 9.0) - 0.5), w = 0.65 + 0.35 * sin(t * 0.7 + q.x * 0.11), a0 = smoothstep(0.080, 0.012, s0), a1 = smoothstep(0.080, 0.012, s1);
    float net = (a0 + a1) * 0.42 + a0 * a1 * 1.1 + smoothstep(0.42, 0.05, s0 + s1) * 0.22; float mu = saturate(0.90 - n.y * 0.80) * (0.72 + 0.28 * saturate(dot(n, normalize(float3(L.x, -0.25, L.z))))), as = _SoraFx.y;
    float3 iro = lerp(float3(0.20, 0.50, 0.95), float3(0.95, 0.62, 0.48), as); c *= lerp(1.0, 0.70, smoothstep(2.6, 0.2, h) * step(-0.2, h)); c += iro * (min(base, 0.26) * 0.95 + 0.060) * (k * mu * (0.46 + net * w * 3.6));
    float m = h - 0.16 - 0.22 * SNoise(p.xz * 1.7 + t * 0.5) - 0.10 * sin(t * 1.1 + p.x * 0.4); return lerp(c, float3(0.66, 0.84, 1.0) * (0.74 + 0.30 * sh), smoothstep(0.115, 0.03, abs(m)) * 0.85);
}
// 蹄の肌：そだちの輪と、たてのひび
float3 Hizume(float3 c, float3 hi, float2 uv, float seed, float fw)
{
    float k = saturate(1.2 - fw * 3.5); float y = uv.y / 0.74 + (SNoise(uv * float2(0.42, 0.30) + seed * 7.0) - 0.5) * 1.1, r = abs(frac(y) - 0.5) * 2.0, ban = SHash(float2(floor(y + 0.5), seed * 31.0)); c *= 1.0 - k * (0.42 * smoothstep(0.86, 0.96, r) + 0.12 * ban); c += hi * (k * 0.16 * smoothstep(0.60, 0.82, r) * (1.0 - smoothstep(0.84, 0.90, r)) * step(0.0, frac(y) - 0.5));
    float v = abs(SNoise(float2(uv.x * 0.80 + seed * 5.0, uv.y * 0.30)) - 0.5); return c * (1.0 - k * 0.34 * smoothstep(0.030, 0.006, v) * smoothstep(0.42, 0.60, SNoise(uv * 0.35 + seed * 3.0)));
}
float3 Hagane(V i, float3 n, float3 v, float sh, float3 base, float seed, float glow, float kind)
{
    float2 uv = i.uv.xy; float fw = max(length(fwidth(uv)), 0.002), D = distance(i.p, _WorldSpaceCameraPos); float g = SNoise(uv * float2(1.7, 0.42) + seed * 37.0) * 0.60 + SNoise(uv * float2(7.0, 1.3) + seed * 11.0) * 0.40 * saturate(1.0 - fw * 3.0);
    float3 L = _TsukiL.xyz, r = reflect(-v, n); float nl = dot(n, L) * 0.5 + 0.5, sp = pow(saturate(dot(r, L)), 5.0), up = saturate(n.y * 0.5 + 0.5), hz = smoothstep(-0.05, 0.12, r.y) * (1.0 - smoothstep(0.22, 0.52, r.y)); float t = nl * 0.62 + sp * 0.42 + hz * 0.16 + (g - 0.5) * 0.30; t = lerp(min(t, 0.40) * 0.86, t, sh); float w = 0.018 + fw * 0.05;
    float3 c0 = base * float3(0.30, 0.25, 0.44), c1 = base * float3(0.72, 0.68, 0.98), c2 = base * float3(1.50, 1.52, 1.86) + float3(0.020, 0.022, 0.045), c3 = float3(0.60, 0.62, 0.80) * (0.55 + 0.9 * dot(base, 0.333)) + base * 0.4;
    float3 c = lerp(c0, c1, smoothstep(0.34 - w, 0.34 + w, t)); c = lerp(c, c2, smoothstep(0.62 - w, 0.62 + w, t)); c = lerp(c, c3, smoothstep(0.91 - w, 0.91 + w, t) * 0.85); c += base * (_SoraA.rgb * up + _SoraB.rgb * (1.0 - up)) * 0.55;
    if (kind < 0.5)
    {   // 板のふち：すれて光る線と、その内がわの筋、びょう
        float e = i.uv.z, k = saturate(1.0 - fw * 1.6); c = lerp(c, c3 * (0.62 + 0.55 * g) * lerp(0.42, 1.0, sh), (1.0 - smoothstep(0.05 + fw * 0.6, 0.12 + fw * 1.2, e)) * (0.30 + 0.45 * smoothstep(0.35, 0.65, g))); float gr = smoothstep(0.03 + fw * 0.8, 0.0, abs(e - 1.02)) * k; c *= 1.0 - 0.45 * gr; c += c3 * 0.10 * smoothstep(0.03 + fw, 0.0, abs(e - 1.10)) * k;
        float2 rv = float2(frac(uv.x / 1.35) - 0.5, frac(uv.y / 1.35) - 0.5) * 1.35; float ru = length(float2(rv.x, e - 0.72)), rw = length(float2(rv.y, e - 0.72)), rr = min(ru, rw); if (rr < 0.30 && fw < 0.16) { float kk = 1.0 - smoothstep(0.13, 0.13 + fw + 0.02, rr); c = lerp(c, lerp(c1, c3, smoothstep(0.10, -0.06, (ru < rw ? rv.x : rv.y) + (e - 0.72))), kk * saturate(1.0 - fw * 6.0)); }
    }
    if (kind > 7.5 && kind < 8.5) c = Hizume(c, c2, uv, seed, fw);
    if (glow > 0.01)
    {   // 呪いのひび：紅く光って、脈をうつ
        float2 q = uv * 0.135 + seed * 17.0; q += (float2(SNoise(uv * 0.55 + seed * 5.0), SNoise(uv * 0.55 + 31.0 + seed * 3.0)) - 0.5) * 0.42; float wide; Hibi(q, wide); float m = smoothstep(0.50, 0.66, SNoise(uv * 0.085 + seed * 9.0 + 3.0) + 0.10 * _Kyo2.x) * saturate(glow * 1.2), fq = fw * 0.135; float ln = 1.0 - smoothstep(0.010 + fq * 0.4, 0.028 + fq * 1.3, wide); float pu = 0.72 + 0.28 * sin(_Kyo.x * 1.3 + uv.y * 0.25 + seed * 20.0); c = lerp(c, c * 0.4, (1.0 - smoothstep(0.0, 0.10, wide)) * m * 0.6); c += (float3(1.05, 0.16, 0.44) * ln * 1.25 + float3(1.0, 0.75, 0.85) * (1.0 - smoothstep(0.0, 0.012 + fq * 0.5, wide)) * 0.45 + float3(0.62, 0.03, 0.22) * exp(-wide * 15.0) * 0.55) * m * pu * _Kyo.y;
    }
    return c;
}
float4 Frag(V i) : SV_Target
{
    Kiru(i.p, i.cs.xy, 1.0, -0.45); float kd = floor(i.k.x + 0.5); float3 v = normalize(_WorldSpaceCameraPos - i.p), n = normalize(i.n), c = 0.0; float sh = Kage(i.p, n) * HitoKage(i.p, n), seed = i.k.z, fw = max(length(fwidth(i.uv.xy)), 0.002); float3 base = i.c.rgb * ((kd == 4.0 || kd == 7.0 || kd == 10.0) ? float3(1.0, 1.0, 1.0) : _Iro.rgb), L = _TsukiL.xyz; float nl = dot(n, L), up = saturate(n.y * 0.5 + 0.5); float self = 0.0;
    if (kd == 7.0)
    {   // 紋
        float4 m = SAMPLE_TEXTURE2D(_Tex, sampler_Tex, float2(i.uv.x, i.uv.y) * 0.5 + 0.5); float a = saturate((m.r - 0.5) / max(fwidth(m.r) * 1.4, 0.03) + 0.5), s = m.g; clip(max(a, s * 1.6) - 0.42); float pu = 0.80 + 0.20 * sin(_Kyo.x * 1.7); float3 ha = lerp(float3(0.40, 0.33, 0.43), float3(0.92, 0.86, 0.95), smoothstep(0.30, 0.80, m.b)); float ed = saturate(1.0 - abs(m.r - 0.55) * 9.0); c = ha * lerp(0.42, 0.95, saturate(nl * 0.5 + 0.5) * lerp(0.5, 1.0, sh)) + float3(1.0, 0.14, 0.42) * ed * 0.55 * pu * _Kyo.y; c = lerp(c, float3(1.30, 0.32, 0.55) * pu * (0.35 + 0.85 * _Kyo.y), s * (1.0 - a)); c *= i.k.y * 0.5 + 0.5;
    }
    else if (kd == 4.0) { c = base * (1.15 + 0.35 * sin(_Kyo.x * 2.1)) * _Kyo.y * i.k.y; self = 1.0; }
    else if (kd == 10.0) { float fr = saturate(dot(n, v)); if (i.k.z > 0.5) fr = 1.0 - abs(i.uv.y - 0.42) * 1.9; c = lerp(float3(1.0, 0.06, 0.30), float3(1.45, 0.72, 0.98), smoothstep(0.45, 0.98, fr)) * (_Kyo.z * lerp(1.0, i.k.y, step(0.001, i.k.y))) + float3(0.05, 0.01, 0.03); self = 1.0; }
    else if (kd == 3.0)
    {   // 紅い光の繊維：根もとは暗く、先ほど光る。つかまれる所のしるし
        float u = i.uv.x, y = saturate(i.uv.y / 9.0), st = SNoise(float2(u * 5.0 + seed * 9.0, i.uv.y * 0.35)) , t = nl * 0.5 + 0.5 + (st - 0.5) * 0.6; float3 d0 = float3(0.085, 0.010, 0.050), d1 = float3(0.29, 0.022, 0.095), d2 = float3(0.66, 0.075, 0.18); c = lerp(d0, d1, smoothstep(0.38, 0.44, t * lerp(0.6, 1.0, sh))); c = lerp(c, d2, smoothstep(0.72, 0.78, t * lerp(0.7, 1.0, sh)));
        float su = SNoise(float2(u * 17.0 + seed * 31.0, i.uv.y * 0.22 + seed * 5.0)); c *= lerp(1.0, 0.42 + 0.95 * smoothstep(0.30, 0.62, su), saturate(1.5 - fw * 3.0)); if (fw < 0.10) c *= lerp(1.0, 0.62 + 0.76 * SNoise(float2(u * 74.0 + seed * 11.0, i.uv.y * 0.42)), saturate(1.0 - fw * 10.0));      // 一本ずつの筋。近くでは、もっと細く
        float pl = 0.5 + 0.5 * sin(_Kyo.x * 1.6 - i.uv.y * 0.55 + seed * 12.0); c += float3(1.0, 0.13, 0.34) * (y * y * (0.45 + 0.45 * pl) * (0.35 + 0.9 * su) + smoothstep(0.74, 0.82, st) * 0.30) * _Kyo.y * 0.85;
    }
    else if (kd == 6.0)
    {   // 鎖かたびら：輪が、たがいちがいに かみ合う。すき間の奥に、紅い光（つかまれる所のしるし）。遠くでは、銀の細かい目に
        const float PX = 0.50, PY = 0.30, R = 0.205, W = 0.060; float2 uv = i.uv.xy; float lod = saturate(1.75 - fw * 5.0), aa = fw * 0.6 + 0.002, t = (nl * 0.5 + 0.5) * lerp(0.55, 1.0, sh), li = lerp(0.52, 1.0, smoothstep(0.44, 0.60, t)); float hit = 0.0, hh = -9.0; float3 rn = float3(0.0, 0.0, 1.0); float dk = 1.0, r0 = floor(uv.y / PY + 0.5);
        [unroll] for (int a = -1; a <= 1; a++) { float ro = r0 + a, od = abs(frac(ro * 0.5)) > 0.25 ? 1.0 : 0.0, cx = (floor(uv.x / PX - 0.5 * od + 0.5) + 0.5 * od) * PX; float2 q = float2(uv.x - cx, uv.y - ro * PY); float r = length(q), e = (r - R) / W; if (abs(e) < 1.0 + aa / W) { float h = sqrt(saturate(1.0 - e * e)) * W + (od > 0.5 ? -1.0 : 1.0) * q.x * 0.55; if (h > hh) { hh = h; hit = 1.0 - smoothstep(1.0 - aa / W, 1.0 + aa / W, abs(e)); rn = float3(q / max(r, 1e-3) * e, sqrt(saturate(1.0 - e * e))); dk = 1.0 - smoothstep(0.70 - aa / W, 0.82 + aa / W, abs(e)); } } }
        float s = dot(rn, normalize(float3(-0.40, 0.70, 0.55))); float3 m0 = base * float3(0.20, 0.17, 0.30), m1 = base * float3(0.62, 0.60, 0.84), m2 = base * float3(1.30, 1.34, 1.62), m3 = base * 0.4 + float3(0.62, 0.66, 0.82); float3 gap = base * float3(0.10, 0.06, 0.13) + float3(0.40, 0.035, 0.13) * (0.42 + 0.24 * sin(_Kyo.x * 1.3 + i.p.y * 0.3)) * _Kyo.y;
        float3 ring = lerp(m1, m2, smoothstep(0.18, 0.24 + aa, s)); ring = lerp(ring, m3, smoothstep(0.86, 0.90 + aa, s)) * li; ring = lerp(m0 * 0.35, ring, dk); c = lerp(lerp(gap, m2 * li * 0.78, 0.55), lerp(gap, ring, hit), lod); float gl = step(0.965, SHash(floor(uv * 0.9) + floor(_Kyo.x * 1.5))) * smoothstep(0.5, 0.8, t) * (1.0 - lod); c += float3(0.5, 0.55, 0.7) * gl * 0.5;
    }
    else if (kd == 5.0 || kd == 11.0)
    {   // 布：ぶ厚い、紅い織物
        float hi = SNoise(float2(i.uv.x * 0.46 + sin(i.uv.y * 0.11) * 0.35 + seed * 13.0, i.uv.y * 0.040 + seed * 3.0)), ho = SNoise(float2(i.uv.x * 1.35 + seed * 7.0, i.uv.y * 0.085)), me = smoothstep(0.0, 0.03 + fw * 0.4, abs(hi - 0.44) - 0.008) , t = nl * 0.5 + 0.5 + (hi - 0.5) * 0.72 + (ho - 0.5) * 0.26;      // たてに流れる、大きなひだ
        t = lerp(t * 0.72, t, sh); c = lerp(base * float3(0.20, 0.15, 0.30), base * float3(0.52, 0.46, 0.62), smoothstep(0.30, 0.335, t)); c = lerp(c, base * float3(0.98, 0.92, 1.02), smoothstep(0.53, 0.565, t)); c = lerp(c, base * 1.62 + float3(0.035, 0.022, 0.055), smoothstep(0.80, 0.835, t)); c *= lerp(0.72, 1.0, me); float wv = SNoise(i.uv.xy * float2(6.0, 26.0)); c *= 0.94 + 0.12 * wv * saturate(1.0 - fw * 8.0); float e = i.uv.z; if (kd < 6.0) c = lerp(c, float3(0.62, 0.45, 0.24) * (0.4 + t * 0.8), 1.0 - smoothstep(0.30, 0.34 + fw, e));
        if (i.k.y > 0.01) { float wide; Hibi(i.uv.xy * 0.11 + seed * 7.0 + (SNoise(i.uv.xy * 0.4) - 0.5) * 0.5, wide); c += float3(0.95, 0.08, 0.28) * (1.0 - smoothstep(0.012, 0.030 + fw * 0.15, wide)) * smoothstep(0.52, 0.66, SNoise(i.uv.xy * 0.09 + seed)) * i.k.y * _Kyo.y; }
    }
    else if (kd == 1.0)
    {   // 中の機械：横のみぞ、灯のつぶ
        float gv = abs(frac(i.uv.y / 1.1) - 0.5) * 1.1, gu = abs(frac(i.uv.x / 2.7 + 0.5 * step(0.5, frac(i.uv.y / 2.2))) - 0.5) * 2.7; float ln = max(smoothstep(0.07 + fw, 0.03, gv), smoothstep(0.06 + fw, 0.02, gu)) * saturate(1.3 - fw * 2.5); float t = (nl * 0.5 + 0.5) * lerp(0.55, 1.0, sh); c = lerp(base * float3(0.42, 0.38, 0.62), base * float3(1.6, 1.55, 2.0), smoothstep(0.50, 0.56, t)); c = lerp(c, base * 2.9, smoothstep(0.80, 0.85, t) * 0.7); c *= 1.0 - 0.55 * ln; float2 id = floor(i.uv.xy / float2(2.7, 1.1)); float on = step(0.90, SHash(id + seed * 40.0)); float2 f = frac(i.uv.xy / float2(2.7, 1.1)) - 0.5; float lp = on * step(abs(f.x), 0.16) * step(abs(f.y), 0.09); c += float3(1.0, 0.15, 0.36) * lp * (0.5 + 0.5 * sin(_Kyo.x * 2.0 + id.x * 3.0 + id.y)) * _Kyo.y * 0.9;
    }
    else { c = Hagane(i, n, v, sh, base, seed, i.k.y, kd); if (kd == 9.0) c *= float3(1.1, 0.95, 0.7); }
    if (self < 0.5)
    {   // ふちの光：月の側は青白く、下からは、紅い照り返し
        float fr = 1.0 - saturate(dot(n, v)), f2 = smoothstep(0.62, 0.74, fr) * smoothstep(-0.25, 0.25, dot(normalize(n - v * dot(n, v) + 1e-4), L)); c += float3(0.30, 0.46, 0.82) * f2 * lerp(0.35, 1.0, sh) * _TsukiL.w * 0.62; c += float3(0.34, 0.035, 0.13) * saturate(-n.y * 0.8 + 0.1) * (0.25 + 0.75 * fr) * _Kyo.y * 0.55; c += base * Tomoshibi(i.p, n) * 1.6;
    }
    if (self < 0.5 && _Iro.w < 0.001 && i.p.y - _KasumiS.w < 21.0) c = Terikaeshi(c, i.p, n, base, sh);
    // 機関室：天井の方は、闇にとける
    if (self < 0.5 && _Iro.w > 0.001) c *= lerp(1.0, 0.30 + 0.70 * smoothstep(13.0, 1.0, abs(i.p.y - 1.5)), _Iro.w);
    // 組み立ての光：部品がはまる時、紅いひかりの帯が走る
    if (_Kyo.w > 0.001) { float s = frac(i.p.y * 0.05 - _Kyo.x * 0.9); c += float3(1.0, 0.25, 0.50) * _Kyo.w * (0.35 + 0.9 * smoothstep(0.82, 1.0, s)); }
    return float4(Toome(c, i.p), 1.0);
}
// 水にうつる、さかさの姿：かんたんな塗り
float4 FragMirror(V i) : SV_Target
{
    clip(i.p.y - _KasumiS.w + 0.05); float kd = floor(i.k.x + 0.5); float3 n = normalize(i.n), base = i.c.rgb; float nl = dot(n, _TsukiL.xyz) * 0.5 + 0.5; float3 c = lerp(base * float3(0.32, 0.27, 0.46), base * float3(1.0, 0.98, 1.3), smoothstep(0.48, 0.60, nl)); if (kd == 7.0) { float4 m = SAMPLE_TEXTURE2D(_Tex, sampler_Tex, i.uv.xy * 0.5 + 0.5); clip(max(m.r - 0.1, m.g) - 0.42); c = float3(0.9, 0.4, 0.6); } if (kd == 3.0) c = float3(0.36, 0.03, 0.11) + float3(0.6, 0.06, 0.2) * saturate(i.uv.y / 9.0) * _Kyo.y; if (kd == 4.0) c = base * _Kyo.y; if (kd == 10.0) c = float3(1.3, 0.3, 0.5) * _Kyo.z; if (i.k.y > 0.3 && kd == 0.0) c += float3(0.30, 0.02, 0.10) * smoothstep(0.55, 0.7, SNoise(i.uv.xy * 0.085 + i.k.z * 9.0 + 3.0)) * _Kyo.y; return float4(Toome(c, i.p), 1.0);
}
float4 _Dr; float4 FragO(V i) : SV_Target { Kiru(i.p, i.cs.xy, 1.0, -0.45); if (floor(i.k.x + 0.5) == 7.0) discard; return float4(0, dot(_Dr, float4(i.p, 1)), 0, 0); }
#endif

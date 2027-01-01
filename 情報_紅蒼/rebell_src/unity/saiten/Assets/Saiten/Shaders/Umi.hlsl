// 干潮の、与論の西の浅瀬：すける海、白い砂、サンゴの岩、浜、月の道。空もここで描く
//   _Mode 0 海 1 陸（砂・岩・サンゴ・家なみ） 2 空
//   陸の点：色 rgb、uv = 場所（m）、uv1 = x 種類（0 砂 1 岩・サンゴ 2 草木 3 家のかべ 4 窓の灯 5 屋根 6 道）y 光 z 種
#ifndef SAITEN_UMI
#define SAITEN_UMI
#include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Core.hlsl"
#include "Yoru.hlsl"
float _Mode; TEXTURE2D(_MirrorT); SAMPLER(sampler_MirrorT); float4 _Nami[8];      // 波の輪 x,z 場所, z 生まれてからの秒, w 強さ
struct A { float3 p : POSITION; float3 n : NORMAL; float4 c : COLOR; float4 uv : TEXCOORD0; float4 k : TEXCOORD1; float3 s : TEXCOORD2; };
struct V { float4 cs : SV_POSITION; float3 p : TEXCOORD0; float3 n : TEXCOORD1; float4 c : TEXCOORD2; float4 uv : TEXCOORD3; float4 k : TEXCOORD4; };
// 一番奥（空）の深さ。スマホや Web（gles3）には UNITY_REVERSED_Z が無いので、式の中では使わない
#if UNITY_REVERSED_Z
#define OKU_Z 1e-6
#else
#define OKU_Z 0.99999
#endif
V Vert(A a) { V o; o.p = TransformObjectToWorld(a.p); if (_Mode > 1.5) o.p = _WorldSpaceCameraPos + a.p; o.n = TransformObjectToWorldNormal(a.n); o.c = a.c; o.uv = a.uv; o.k = a.k; o.cs = TransformWorldToHClip(o.p); if (_Mode > 1.5) o.cs.z = OKU_Z * o.cs.w; return o; }
V VertM(A a) { V o = Vert(a); float3 q = o.p; q.y = 2.0 * _KasumiS.w - q.y; o.cs = TransformWorldToHClip(q); return o; }
// 波の高さのかたむき（足もとは細かく、遠くは大きく）
float2 Nami(float2 p, float t, float d)
{
    float2 g = 0.0; float k = saturate(1.0 - d / 90.0), m = saturate(1.0 - d / 420.0); g += float2(SNoise(p * 0.55 + float2(t * 0.35, 0.0)) - SNoise(p * 0.55 + float2(t * 0.35 + 0.35, 0.0)), SNoise(p * 0.55 + float2(0.0, t * 0.30)) - SNoise(p * 0.55 + float2(0.0, t * 0.30 + 0.35))) * 0.55; g += float2(SNoise(p * 2.1 - t * 0.6) - SNoise(p * 2.1 - t * 0.6 + float2(0.3, 0.0)), SNoise(p * 2.1 + t * 0.5) - SNoise(p * 2.1 + t * 0.5 + float2(0.0, 0.3))) * 0.42 * k; g += float2(SNoise(p * 0.09 + t * 0.10) - 0.5, SNoise(p * 0.09 + 40.0 - t * 0.08) - 0.5) * 0.18 * m;
    [unroll] for (int i = 0; i < 8; i++) { float4 q = _Nami[i]; if (q.w > 0.001) { float2 v = p - q.xy; float l = length(v), w = l - q.z * 14.0, a = exp(-w * w * 0.10) * q.w * exp(-q.z * 0.55); g += v / max(l, 0.1) * cos(w * 1.1) * a * 0.55; } } return g;
}
/// 浅い海の底：砂の白さ、サンゴのかげ、光の網
float3 Soko(float2 p, float t, out float deep)
{
    float rf = SFbm(p * 0.021 + 3.0), re = smoothstep(-95.0, -150.0, p.y + 26.0 * (SNoise(p * 0.018) - 0.5)); deep = saturate(0.18 + re * 1.0 + 0.22 * smoothstep(0.48, 0.66, SFbm(p * 0.012 + 9.0)) - 0.20 * smoothstep(60.0, 175.0, p.y)); float co = smoothstep(0.54, 0.60, SFbm(p * 0.055 + 21.0)) * (1.0 - re); float3 c = lerp(float3(0.36, 0.56, 0.70), float3(0.22, 0.42, 0.58), smoothstep(0.40, 0.60, rf)); c = lerp(c, float3(0.10, 0.17, 0.29), co * 0.85); float n = abs(SNoise(p * 0.42 + float2(t * 0.22, t * 0.10)) - 0.5) + abs(SNoise(p * 0.55 - float2(t * 0.16, -t * 0.2) + 9.0) - 0.5); c += float3(0.16, 0.34, 0.46) * smoothstep(0.16, 0.02, n) * (1.0 - deep) * 0.8; return c;
}
float4 Umi(V i)
{
    float t = _KasumiS.w * 0.0 + _SoraFx.x; float3 v = i.p - _WorldSpaceCameraPos; float d = length(v); float3 u = v / max(d, 1e-3); float2 g = Nami(i.p.xz, t, d) * saturate(0.35 + 0.65 * exp(-d * 0.006)); float3 n = normalize(float3(g.x, 1.0, g.y)); float sh = Kage(i.p, float3(0, 1, 0)) * HitoKage(i.p, float3(0, 1, 0)); float deep; float3 so = Soko(i.p.xz + g * 0.8, t, deep);
    float3 lit = _TsukiC.rgb * lerp(0.28, 1.0, sh) + _SoraA.rgb * 0.9; float3 wa = lerp(so * lit, float3(0.018, 0.075, 0.185) * (0.6 + lit * 0.7), saturate(deep)); wa += float3(0.0, 0.055, 0.080) * (1.0 - deep) * sh;
    float3 r = reflect(u, n); r.y = abs(r.y) + 0.004; float fr = 0.035 + 0.965 * pow(1.0 - saturate(-u.y / 1.0), 5.0); fr = saturate(fr * 0.92 + 0.02); float3 sky = SkyCol(normalize(r), 0.0); float2 s = i.cs.xy / _ScaledScreenParams.xy + g * float2(0.045, 0.075) * saturate(26.0 / d + 0.12); float4 m = SAMPLE_TEXTURE2D(_MirrorT, sampler_MirrorT, s); sky = lerp(sky, m.rgb, saturate(m.a)); float fk = max(fr, saturate(m.a) * 0.42); float3 c = lerp(wa, sky, fk);
    // 月の道：波の面が、月をはね返すつぶ
    float3 hv = normalize(_AoiD.xyz - u); float gl = pow(saturate(dot(n, hv)), 220.0) * (1.0 - saturate(m.a)); float sp = step(0.52, SNoise(i.p.xz * 1.9 + float2(t * 1.2, -t))) * saturate(1.0 - d / 260.0) + 0.5 * saturate(d / 260.0); c += float3(0.55, 0.85, 1.15) * gl * (0.4 + sp) * (1.0 - _SoraFx.y * 0.6);
    // 波頭：リーフのへりで白くくだける
    float rz = -118.0 + 26.0 * (SNoise(i.p.xz * 0.018) - 0.5) + 5.0 * sin(t * 0.35 + i.p.x * 0.02); float wv = exp(-abs(i.p.z - rz) * 0.13) + 0.7 * exp(-abs(i.p.z - rz - 15.0 - 4.0 * sin(t * 0.5)) * 0.22); float fo = smoothstep(0.52, 0.64, SFbm(i.p.xz * 0.16 + float2(0.0, t * 0.22)) * 0.75 + wv * 0.42) * saturate(wv * 1.8); [branch] if (fo > 0.01 && d < 420.0) { float2 fq = i.p.xz + float2(SNoise(i.p.xz * 0.11 + t * 0.05), SNoise(i.p.xz * 0.11 + 7.0)) * 5.0; float ami = min(abs(SNoise(fq * 0.42 + float2(0.0, t * 0.10)) - 0.5), abs(SNoise(fq * 0.95 - float2(t * 0.08, 0.0) + 5.0) - 0.5) + 0.03); float ko = smoothstep(0.115, 0.045, ami) + 0.35 * smoothstep(0.55, 0.75, SNoise(fq * 0.23 + 3.0)); fo *= lerp(saturate(0.16 + ko), 1.0, smoothstep(160.0, 420.0, d)); } float sho = exp(-abs(i.p.z - 176.0 - 5.0 * sin(t * 0.4 + i.p.x * 0.05) - 9.0 * (SNoise(i.p.xz * 0.03) - 0.5)) * 0.30); fo = max(fo, smoothstep(0.50, 0.62, SFbm(i.p.xz * 0.35 + t * 0.10) * 0.6 + sho * 0.5) * saturate(sho * 2.0));
    [unroll] for (int k = 0; k < 8; k++) { float4 q = _Nami[k]; if (q.w > 0.2) { float l = length(i.p.xz - q.xy), w = l - q.z * 14.0; fo = max(fo, exp(-w * w * 0.35) * saturate(q.w * 0.9) * exp(-q.z * 0.8) * step(0.42, SNoise(i.p.xz * 0.9 + q.z * 3.0))); } } c = lerp(c, float3(0.66, 0.84, 0.98) * (lit * 0.85 + 0.10), fo * 0.86); c += Tomoshibi(i.p, n) * 0.5; return float4(Toome(c, i.p), 1.0);
}
// 町の窓のうち、いま灯のともっている物（z = 窓の種。0 は街灯で、いつもともる。-1 は、あの窓で、_MadoK.x がその灯）。_SoraFx.w = ともっている割合
float4 _MadoK; float3 Mado(float3 c, float z) { return lerp(float3(0.030, 0.040, 0.064) * (1.0 + 5.0 * _SoraFx.y), c, z < -0.5 ? _MadoK.x : max(step(z, 0.002), saturate((_SoraFx.w - z) * 30.0))); }
// 町の地面：道、畑、街灯の光。道の式は Shima.cs と同じ
float NN(float x, float y) { return (sin(x * 0.7 + 1.3) + sin(y * 0.9 + x * 0.31) + 0.6 * sin(x * 1.9 - y * 1.3 + 2.0)) / 2.6; }
float3 Machi(float3 p, float3 c, float d, out float3 hi)
{
    float q = p.z - 176.0 - 6.0 * NN(p.x * 0.045, 3.0), m = p.x + 9.0 * sin(p.z * 0.013 + 1.0), g = smoothstep(27.0, 33.0, q); float dx = abs(frac(m / 104.0 + 0.25) - 0.5) * 104.0, dz = min(min(abs(q - 24.0), abs(q - 82.0)), min(abs(q - 150.0), abs(q - 240.0)));
    float2 u = float2(m / 26.0 + 0.25, q / 19.4), id = floor(u), f = abs(frac(u) - 0.5) * 2.0; float h = SNoise(id * 7.31 + 3.7), s = saturate(1.0 - d / 150.0); float3 a = h < 0.42 ? float3(0.095, 0.185, 0.135) : h < 0.58 ? float3(0.165, 0.265, 0.165) : h < 0.70 ? float3(0.255, 0.165, 0.150) : float3(0.225, 0.245, 0.165); a *= 0.84 + 0.36 * SFbm(p.xz * 0.12 + h * 40.0); a *= 1.0 - 0.20 * s * step(0.5, frac((h < 0.55 ? m : q) / 1.5)); float ed = max(smoothstep(0.93, 0.97, f.x), smoothstep(0.91, 0.96, f.y)); a = lerp(a, float3(0.075, 0.130, 0.105), ed * 0.8); c = lerp(c, a, g);
    float w = max(1.25, d * 0.0045), rd = max((1.0 - smoothstep(2.3, 2.3 + w, dx)) * g, 1.0 - smoothstep(2.6, 2.6 + w, dz)); c = lerp(c, float3(0.47, 0.47, 0.49), rd * 0.92);
    float k = step(abs(p.x), 345.0), ax = (frac((p.x + 325.0) / 26.0 + 0.5) - 0.5) * 26.0, bz = (frac((q - 52.0) / 40.0 + 0.5) - 0.5) * 40.0, bx = dx - 1.5; hi = float3(1.0, 0.74, 0.40) * k * (exp(-(ax * ax + (q - 22.6) * (q - 22.6)) / 26.0) * 0.95 + exp(-(bx * bx + bz * bz) / 26.0) * 0.95 * step(34.0, q) * step(q, 262.0)); return c;
}
float4 Riku(V i)
{
    float3 n = normalize(i.n), v = normalize(_WorldSpaceCameraPos - i.p); float sh = Kage(i.p, n) * HitoKage(i.p, n), kd = floor(i.k.x + 0.5), nl = dot(n, _TsukiL.xyz), up = saturate(n.y * 0.5 + 0.5); float2 uv = i.p.xz; float3 base = i.c.rgb;
    if (kd == 1.0)
    {   // サンゴの岩：ごつごつした肌、穴、ぬれた裾
        float2 q = float2(i.p.x + i.p.y * 0.7, i.p.z - i.p.y * 0.6); float a0 = SNoise(q * 0.95), ax = SNoise(q * 0.95 + float2(0.25, 0.0)), az = SNoise(q * 0.95 + float2(0.0, 0.25)), b0 = SNoise(q * 2.9), bx = SNoise(q * 2.9 + float2(0.3, 0.0)), bz = SNoise(q * 2.9 + float2(0.0, 0.3)), chi = saturate(1.6 - length(_WorldSpaceCameraPos - i.p) * 0.012);
        n = normalize(n - float3(ax - a0, 0.0, az - a0) * 2.6 - float3(bx - b0, 0.0, bz - b0) * (1.1 * chi)); nl = dot(n, _TsukiL.xyz); up = saturate(n.y * 0.5 + 0.5); float ana = smoothstep(0.34, 0.24, SNoise(q * 1.9 + 7.3)) * chi, nure = 1.0 - smoothstep(0.05, 0.75, i.p.y - _KasumiS.w);
        float ko = saturate(1.5 - length(_WorldSpaceCameraPos - i.p) * 0.055); if (ko > 0.01) { float e0 = SNoise(q * 8.7), ex = SNoise(q * 8.7 + float2(0.35, 0.0)), ez = SNoise(q * 8.7 + float2(0.0, 0.35)); n = normalize(n - float3(ex - e0, 0.0, ez - e0) * (0.95 * ko)); nl = dot(n, _TsukiL.xyz); base *= 1.0 + (e0 - 0.5) * 0.62 * ko; ana = max(ana, smoothstep(0.30, 0.20, SNoise(q * 5.3 + 2.1)) * ko * 0.8); }      // 目のそばでは、もっと細かいざらつきと、小さな穴
        base *= lerp(1.0, 0.42, ana) * lerp(1.0, 0.50, nure) * (0.82 + 0.36 * b0); base = lerp(base, base * float3(0.80, 1.02, 0.86), smoothstep(0.5, 0.75, a0) * 0.6);
    }
     if (kd == 0.0) base *= 0.90 + 0.16 * SFbm(uv * 0.35) + 0.05 * SNoise(uv * 5.0); float3 hi = 0.0; if (kd == 0.0 && i.p.z > 196.0) base = Machi(i.p, base, length(_WorldSpaceCameraPos - i.p), hi); if (kd == 1.0) base *= 0.72 + 0.55 * SFbm(uv * 0.55 + i.p.y * 0.4);
    // 木：葉のかたまりを、明るい房と暗い房に分ける。砂：近くだけ、風の作った細いすじ
    float mejika = saturate(1.0 - length(_WorldSpaceCameraPos - i.p) / 60.0), ha = 0.0; if (kd == 2.0) { float2 hu = float2(i.p.x + i.p.z * 0.8, i.p.y * 1.3); ha = smoothstep(-0.06, 0.06, SNoise(hu * 1.5) + 0.45 * SNoise(hu * 4.1) + 0.30 * n.y - 0.08); base *= lerp(0.80, 1.45, ha); }
    if (kd == 0.0 && i.p.y > 0.35) { float su = SNoise(uv * float2(0.35, 0.9)) * 2.2; base *= 1.0 + mejika * mejika * (0.10 * smoothstep(0.2, 0.9, sin(i.p.z * 5.5 + su * 2.0 + i.p.x * 0.6)) - 0.05); }
    float t = nl * 0.5 + 0.5; t = lerp(min(t, 0.44), t, sh); float3 dk = base * (_SoraA.rgb * up + _SoraB.rgb * (1.0 - up)) * 1.15, li = base * (_TsukiC.rgb * 1.0 + _SoraA.rgb * 0.8); if (kd == 2.0) dk += _SoraA.rgb * (0.030 + 0.120 * ha) * (0.5 + 0.5 * n.y); float3 c = lerp(dk, li, smoothstep(0.49, 0.55, t)); if (kd == 4.0) c = Mado(base * i.k.y * (0.88 + 0.12 * sin(_SoraFx.x * 2.0 + i.k.z * 40.0)), i.k.z); else c += base * (Tomoshibi(i.p, n) * 1.5 + hi * (1.0 - _SoraFx.y * 0.75)); if (kd == 6.0) c += base * float3(1.0, 0.66, 0.34) * i.k.y * (1.0 - _SoraFx.y * 0.8) * saturate(_SoraFx.w * 1.4); if (kd < 0.5) c *= 1.0 - 0.30 * _SoraFx.y; float wet = saturate(1.0 - (i.p.y - _KasumiS.w) * 2.2) * step(kd, 1.5); c *= 1.0 - 0.30 * wet; float fr = pow(1.0 - saturate(dot(n, v)), 3.0); c += float3(0.10, 0.20, 0.36) * fr * wet * 0.8; return float4(Toome(c, i.p), 1.0);
}
float4 Frag(V i) : SV_Target { float4 o; if (_Mode > 1.5) { float3 d = normalize(i.p - _WorldSpaceCameraPos); o = float4(SkyCol(d, 1.0), 1.0); } else if (_Mode > 0.5) o = Riku(i); else o = Umi(i); return o; }
float4 FragMirror(V i) : SV_Target { if (_Mode < 0.5 || _Mode > 1.5) discard; clip(i.p.y - _KasumiS.w + 0.02); float kd = floor(i.k.x + 0.5); float nl = dot(normalize(i.n), _TsukiL.xyz) * 0.5 + 0.5; float3 c = i.c.rgb * lerp(_SoraA.rgb * 0.9, _TsukiC.rgb + _SoraA.rgb * 0.7, smoothstep(0.48, 0.58, nl)); if (kd == 4.0) c = Mado(i.c.rgb * i.k.y, i.k.z); return float4(Toome(c, i.p), 1.0); }
float4 _Dr; float4 FragO(V i) : SV_Target { if (_Mode > 1.5) discard; return float4(0, dot(_Dr, float4(i.p, 1)), 0, 0); }
#endif

// 月の塔の塗り：石・貝・水面・海・空・島の影・滝・花・帳（Stage.shader と StageClear.shader が使う）
#ifndef SHIO_STAGE
#define SHIO_STAGE
#include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Core.hlsl"
#include "Night.hlsl"
#include "Sky.hlsl"
float _Mode; float _Veil; float4 _Rip[12]; float4 _HeroP; float4 _KageP; float _Yuka; float _Phase; float _Kake; TEXTURE2D(_MirrorT);      // _Rip 場所 x,z, 生まれてからの秒, 強さ / _Phase 床の月の紋が、いくつ満ちたか（0〜4） / _Veil 1 引く濃さ（物ごと。0 = そのまま） / _Kake 月の欠け（足場。0 満月、1 新月。鏡では、光がとどいているか）
struct A { float3 p : POSITION; float3 n : NORMAL; float4 c : COLOR; float2 uv : TEXCOORD0; float3 k : TEXCOORD1; };
struct V { float4 cs : SV_POSITION; float3 p : TEXCOORD0; float3 n : TEXCOORD1; float2 uv : TEXCOORD2; half4 c : TEXCOORD3; half3 k : TEXCOORD4; };
V Vert(A a) { V o; float3 p = TransformObjectToWorld(a.p); if (_Mode > 3.5 && _Mode < 4.5) { float t = _NightSet.w; p += float3(0.05, 0.015, 0.04) * (sin(t * 1.4 + a.k.z * 30.0 + p.x) * a.k.x); } o.p = p; o.n = TransformObjectToWorldNormal(a.n); o.cs = TransformWorldToHClip(p); o.uv = a.uv; o.c = a.c; o.k = a.k; return o; }
V VertM(A a) { V o = Vert(a); float3 q = o.p; q.y = 2.0 * _MirP.x - q.y; o.cs = TransformWorldToHClip(q); return o; }

/// すかさない所か：カメラが見下ろしている、足もとの石（h.w - 1 = 床からの高さ。跳んでいる間は、床のすぐ上まで）と、カメラの下の床（_Yuka）
bool Ashimoto(float3 p, float3 n, float4 h) { return _WorldSpaceCameraPos.y > p.y - 0.05 && (p.y < h.y - 0.75 - max(h.w - 1.0, 0.0) || n.y > 0.6 && abs(p.y - _Yuka) < 0.30); }
/// p が、カメラと h（ルイか、もうひとりのルイの胸）のあいだを、どれだけふさいでいるか
float Fusagu(float3 p, float3 n, float4 h, float hana)
{
    float3 v = p - _WorldSpaceCameraPos, d = h.xyz - _WorldSpaceCameraPos; float L = max(length(d), 0.01); d /= L; float t = dot(v, d), q = length(v - d * t);
    float a = hana > 0.5 ? 0.93 * (1.0 - smoothstep(L - 1.6, L - 0.4, t)) : Ashimoto(p, n, h) ? 0.0 : (1.0 - smoothstep(0.45, 1.05, q)) * (1.0 - smoothstep(L - 1.0, L - 0.5, t)) * 0.86; return a * step(0.5, h.w);
}
/// カメラとルイのあいだに来た柱・石は、細かいあみ目にすかす（カメラを急に寄せないため）。_HeroP = ルイの胸の場所, w 入 / 切。見下ろしている足もとの石は、すかさない。頂の花びら（kind 4）は大きいので、ルイより手前を丸ごとすかす
void Sukasu(float3 p, float3 n, float4 cs, float kind)
{
    float hana = kind > 3.5 && kind < 4.5 ? 1.0 : 0.0, a = max(Fusagu(p, n, _HeroP, hana), Fusagu(p, n, _KageP, 0.0)), b = Ashimoto(p, n, _HeroP) && hana < 0.5 ? 0.0 : (1.0 - smoothstep(0.7, 1.5, length(p - _WorldSpaceCameraPos))) * step(0.5, _HeroP.w); Door(cs, saturate(max(a, b)));
}
float Line(float x, float w) { float f = fwidth(x) + 1e-4; return 1.0 - smoothstep(w, w + f, abs(x)); }
// 床：まるく並んだ敷石と、まん中の月の紋（まわりに、満ち欠けの八つの月）
float3 Floor(float2 p, out float glow, out float seam)
{
    float r = length(p), a = atan2(p.x, p.y); glow = 0.0; float ring = floor(r / 1.22), n = max(6.0, floor(ring * 5.0 + 4.0)), s = a / 6.28318 * n + frac(ring * 0.37); float2 cell = float2(frac(s) - 0.5, frac(r / 1.22) - 0.5); float ar = r * 6.28318 / n;
    seam = max(Line((0.5 - abs(cell.x)) * ar, 0.022), Line((0.5 - abs(cell.y)) * 1.22, 0.022)); float id = SHash(float2(floor(s), ring) + 0.7); if (r < 3.55) seam = 0.0; float3 c = lerp(float3(0.100, 0.122, 0.36), float3(0.155, 0.185, 0.49), id);
    // 紋
    float g = Line(r - 3.55, 0.035) + Line(r - 3.32, 0.014) + Line(r - 1.55, 0.020) + Line(r - 6.06, 0.024) + Line(r - 5.92, 0.010);
    float2 m = p; float disc = 1.0 - smoothstep(0.0, 0.03, length(m) - 1.30), cut = 1.0 - smoothstep(0.0, 0.03, length(m - float2(0.52, 0.18)) - 1.12); g += disc * (1.0 - cut) * 0.80;
    float k = round(a / 0.785398), b = k * 0.785398; float2 q = p - float2(sin(b), cos(b)) * 2.44; float l = length(q); if (l < 0.75) { float ph = fmod(k + 8.0, 8.0); float2 u = float2(q.x * cos(b) - q.y * sin(b), q.x * sin(b) + q.y * cos(b)); float on = ph < 0.5 ? 0.0 : ph < 4.5 ? 1.0 - smoothstep(-0.02, 0.02, (0.44 - 0.88 * ph / 4.0) * sqrt(saturate(1.0 - u.y * u.y / 0.1936)) - u.x) : 1.0 - smoothstep(-0.02, 0.02, u.x - (0.44 - 0.88 * (ph - 4.0) / 4.0) * sqrt(saturate(1.0 - u.y * u.y / 0.1936))); g += Line(l - 0.44, 0.016) + (1.0 - smoothstep(0.42, 0.44, l)) * on * (0.25 + 0.75 * step(ph, _Phase * 2.0 - 0.5)); }
    float t = a * 36.0 / 6.28318; g += (1.0 - smoothstep(0.0, 0.05, abs(r - 3.93) - 0.16)) * Line(frac(t) - 0.5, 0.03) * 0.8; glow = g * (0.75 + 0.25 * SNoise(p * 1.7)); return c;
}
/// 光の来る方。夜は月、夜明けは東の水平線
float3 LightD() { return normalize(lerp(_MoonD.xyz, normalize(SUN + float3(0.0, 0.22, 0.0)), _MoonFx.z)); }
/// 夜光貝の光：見る角度で、青緑から桃色へうつる
float3 Nacre(float q, float s) { return 0.5 + 0.5 * cos(6.28318 * (q + s) + float3(2.3, 0.4, -0.6)); }
float3 Stone(V i, float3 n)
{
    float3 v = normalize(_WorldSpaceCameraPos - i.p); float3 base = i.c.rgb; float glow = 0.0, seam = 0.0, wet = i.c.a, D = _MoonFx.z; float kind = i.k.x; bool flo = kind > 1.5 && kind < 2.5, shell = kind > 2.5 && kind < 4.5; float3 LD = LightD();
    if (flo) base = Floor(i.uv, glow, seam) * (0.6 + 0.8 * i.c.r);
    else if (kind > 0.5 && !shell) { float2 q = i.uv / float2(1.05, 0.52); float row = floor(q.y); q.x += frac(row * 0.5) + 0.13 * SHash(float2(row, 3.0)); float2 f = frac(q) - 0.5; seam = max(Line((0.5 - abs(f.x)) * 1.05, 0.013), Line((0.5 - abs(f.y)) * 0.52, 0.013)); float id = SHash(float2(floor(q.x), row) + i.k.z * 7.0); base *= 0.80 + 0.42 * id; }
    float2 w = abs(n.y) > 0.6 ? i.p.xz : float2(i.p.x + i.p.z, i.p.y); float nz = SFbm(w * 1.3), nf = SFbm(w * 5.0 + 3.0); base *= 0.82 + 0.36 * nz; base = lerp(base, base * 0.62, smoothstep(0.62, 0.70, nf) * (shell ? 0.2 : 0.5));
    if (shell) { float b = SNoise(float2(i.k.z * 40.0, i.uv.y * 1.7)) * 0.6 + SNoise(float2(i.k.z * 11.0 + 5.0, i.uv.y * 5.3)) * 0.4; base *= 0.80 + 0.40 * b; }
    // 三段の光：月、空の返し、影
    float l = dot(n, LD) * 0.5 + 0.5 + (nz - 0.5) * 0.10; float k1 = smoothstep(0.565, 0.585, l), k2 = smoothstep(0.34, 0.37, l); float3 lt = lerp(lerp(float3(0.38, 0.36, 0.78), float3(0.72, 0.80, 1.12), k2), float3(1.55, 1.95, 2.25), k1); if (D > 0.002) lt = lerp(lt, lerp(lerp(float3(0.95, 0.80, 1.05), float3(1.50, 1.25, 1.35), k2), float3(3.10, 2.35, 1.70), k1), D);
    lt += float3(0.16, 0.20, 0.42) * saturate(-n.y); float3 c = base * lt; c = lerp(c, c * 0.36, seam * 0.85); { float hi = max(c.r, max(c.g, c.b)); if (hi > 0.62) c *= (0.62 + (hi - 0.62) * 0.36) / hi; }
    // こけ：上の面と、水ぎわ
    float moss = smoothstep(0.52, 0.66, SFbm(w * 2.3 + 8.0) + saturate(n.y) * 0.18 - 0.10) * wet; c = lerp(c, float3(0.06, 0.20, 0.34) * (0.7 + k1 * 1.3 + k2 * 0.5), moss * 0.7);
    // ふち：月がわは水色、反対がわはすみれ色
    float nv = saturate(dot(n, v)), fr = pow(1.0 - nv, 3.0) * (flo ? 0.0 : 1.0); c += (float3(0.30, 0.62, 1.0) * saturate(dot(n, LD) + 0.35) + float3(0.42, 0.16, 0.62) * saturate(0.35 - dot(n, LD))) * smoothstep(0.25, 0.6, fr) * (0.8 - 0.4 * D);
    if (shell) { float3 ir = Nacre((1.0 - nv) * 1.15 + nz * 0.45, i.k.z + i.uv.y * 0.045); c += ir * float3(0.20, 0.20, 0.24) * (0.30 + 0.70 * (1.0 - nv)) * (0.35 + 0.65 * k2); }
    c += NightLamps(i.p, n) * (base * 1.6 + 0.06); float gl = glow * (1.0 + 0.9 * _MoonFx.x) + i.k.y; c += lerp(float3(0.34, 0.66, 1.0), float3(0.80, 0.55, 1.0), flo ? 0.25 : i.k.z) * gl * (0.62 + 0.14 * sin(_NightSet.w * 0.9 + length(i.p.xz) * 0.6)) * (1.0 - 0.45 * D);
    return c;
}
/// 月の面をもつ物。5 月の足場（満ち欠けで、残りの時間を見せる。k.z > 0.5 はすみれ） 6 鏡（空をうつす） 7 泉（水にゆれる月）。uv = 半径で測った場所、S = その面がうつす空（6・7）
float3 Omote(V i, float3 n, float3 S)
{
    float kd = i.k.x, t = _NightSet.w, r = length(i.uv), izu = step(6.5, kd); float2 q = i.uv, u = q; float3 v = normalize(_WorldSpaceCameraPos - i.p), c = 0.0, m = 0.0;
    if (izu > 0.5) u = (q + float2(0.016 * sin(q.y * 17.0 + t * 1.9) + 0.012 * sin(q.x * 9.0 - t * 1.1), 0.010 * sin(q.x * 15.0 - t * 1.4) + 0.008 * sin(q.y * 11.0 + t * 0.9))) / 0.60;
    float l = length(u); if (kd < 5.5 || izu > 0.5) m = MoonFace(u, l, 1.0 - izu);
    if (kd < 5.5)
    {
        float x0 = (2.0 * _Kake - 1.0) * sqrt(saturate(1.0 - q.y * q.y)), li = smoothstep(-0.035, 0.035, q.x - x0), vio = step(0.5, i.k.z); float3 hi = lerp(float3(0.62, 0.94, 1.10), float3(0.96, 0.66, 1.16), vio); m = lerp(m, float3(m.g * 0.80, m.r * 0.66, m.b * 1.02), vio);
        c = m * lerp(0.17, 0.84, li) + lerp(float3(0.014, 0.050, 0.205), float3(0.070, 0.030, 0.215), vio) * (1.0 - 0.7 * li); c += hi * (exp(-abs(q.x - x0) * 26.0) * 0.40 * smoothstep(0.0, 0.10, _Kake) + (1.0 - smoothstep(0.012, 0.030, abs(r - 0.90))) * 0.42); c = lerp(c, hi * 1.05, smoothstep(0.955, 0.975, r)); c *= 0.94 + 0.06 * sin(t * 1.7 + i.p.x);
    }
    else if (kd < 6.5)
    {
        c = S * 0.92 + float3(0.02, 0.05, 0.13); float s = q.x * 0.52 + q.y * 0.85 + dot(v, float3(n.z, 0.0, -n.x)) * 0.8; c += float3(0.34, 0.52, 0.78) * ((1.0 - smoothstep(0.05, 0.11, abs(s - 0.22))) * 0.55 + (1.0 - smoothstep(0.014, 0.034, abs(s - 0.42))) * 0.55); c *= 1.0 - 0.45 * smoothstep(0.72, 1.0, r);
        c += float3(0.42, 0.80, 1.05) * _Kake * (exp(-r * r * 7.0) * 0.95 + (1.0 - smoothstep(0.02, 0.05, abs(r - 0.86))) * 0.7 + 0.06);
    }
    else
    {
        float w = abs(frac(r * 3.2 - t * 0.30) - 0.5);
        c = lerp(float3(0.045, 0.21, 0.62), float3(0.014, 0.055, 0.27), smoothstep(0.35, 1.0, r)); c = lerp(c, m * 0.80, 1.0 - smoothstep(0.95, 1.0, l)); c += float3(0.30, 0.68, 1.0) * ((1.0 - smoothstep(0.02, 0.06, w)) * 0.34 * smoothstep(0.42, 0.85, r) + 0.22 * exp(-abs(l - 1.0) * 6.0)); c = lerp(c, S, 0.30 * pow(1.0 - saturate(v.y), 3.0));
    }
    return c;
}
// 出口は一つにする（途中で何度も return すると、D3D の検査で「値の入らない道がある」と止まる）
/// 島の影：遠いので、霧の式は使わない。夜明けには、むらさきの影になる
float3 Shima(V i) { return Tone(lerp(i.c.rgb, lerp(float3(0.86, 0.56, 0.66), float3(0.40, 0.34, 0.62), saturate(i.uv.y * 1.2)), _MoonFx.z)); }
/// 青い月の技の月：空の月と同じ絵を、1 枚の板に。uv は月の半径で測った場所。板の点から、空の向きへ
float3 TsukiD(V i) { float2 q = i.uv; float3 M = _MoonD.xyz, X = normalize(cross(float3(0, 1, 0), M)), Y = cross(M, X); return normalize(M + (X * q.x + Y * q.y) * _MoonD.w); }
float3 AoiTsuki(V i, float3 S)
{
    float2 q = i.uv, w = float2(q.x * 0.985 + q.y * 0.172, -q.x * 0.172 + q.y * 0.985); float r = length(q), on = r < 1.0 ? 1.0 : w.y > 0.0 && r < 1.03 ? 0.0 : Ell(w, float2(3.25, 0.58), 0.05) + Ell(w, float2(2.80, 0.43), 0.03); clip(on - 0.35);
    return lerp(S, float3(0.72, 0.96, 1.0), step(1.0, r)) * 1.12;
}
/// 花びらと葉：uv は、板のまん中が 0。k.y = 0 葉 1 花
float3 Hana(V i)
{
    float2 q = i.uv; float3 c = 0.0;
    if (i.k.y > 0.5) { float a = atan2(q.x, q.y) + i.k.z * 6.0, pet = abs(frac(a / 1.25664) - 0.5) * 2.0, r = length(q), e = lerp(0.42, 0.96, sqrt(saturate(1.0 - pet * pet * 0.95))); clip(e - r); c = lerp(float3(0.92, 0.36, 0.80), float3(1.0, 0.86, 1.0), smoothstep(0.1, 0.85, r)); c = lerp(c, float3(0.80, 0.34, 0.80), smoothstep(0.80, 1.0, pet) * 0.7); c = lerp(float3(1.0, 0.90, 0.55), c, smoothstep(0.13, 0.17, r)); c *= 1.10; }
    else { float w = 0.62 * (1.0 - q.y * q.y) + 0.02; clip(w - abs(q.x)); c = lerp(float3(0.05, 0.14, 0.40), float3(0.12, 0.42, 0.66), saturate(q.y * 0.5 + 0.5)) * (0.75 + 0.5 * step(0.0, q.x)); c = lerp(c, c * float3(2.6, 1.9, 1.0) + float3(0.10, 0.06, 0.0), _MoonFx.z * 0.8); }
    return NightFog(c * i.c.rgb, i.p);
}
float4 Frag(V i, bool front : SV_IsFrontFace) : SV_Target
{
    float3 n = normalize(front ? i.n : -i.n), v = normalize(i.p - _WorldSpaceCameraPos), c = 0.0, S = 0.0; bool men = _Mode < 1.5 && i.k.x > 5.5;
    // 空の式は重いので、どの道でも、ここで一度だけ呼ぶ
    if (men || _Mode > 1.5 && _Mode < 3.5 || _Mode > 4.5 && _Mode < 5.5) { float3 d = v; if (men) d = normalize(reflect(v, i.k.x > 6.5 ? float3(0.0, 1.0, 0.0) : n)); else if (_Mode > 4.5) d = TsukiD(i); S = SkyCol(d, men ? 0.0 : 1.0); }
    if (_Mode > 5.5) c = Shima(i);
    else if (_Mode > 4.5) c = AoiTsuki(i, S);
    else if (_Mode > 3.5) c = Hana(i);
    else if (_Mode > 1.5) c = Tone(S);
    else { if (_Veil > 0.004) Door(i.cs, _Veil); Sukasu(i.p, i.n, i.cs, i.k.x); if (i.k.x > 4.5) c = Omote(i, n, S); else c = Stone(i, n); c = NightFog(c, i.p); }
    return float4(c, 1.0);
}
// ---- 水面 ----
float Kira(float2 w, float t) { return SNoise(float2(w.x * 1.3 + t * 0.2, w.y * 6.0 - t * 0.9)) * 0.6 + SNoise(float2(w.x * 3.1 - t * 0.3, w.y * 13.0 + t * 0.7)) * 0.4; }
float4 Water(V i) : SV_Target
{
    float2 q = i.p.xz; float t = _NightSet.w, D = _MoonFx.z; float3 v = _WorldSpaceCameraPos - i.p; float d = length(v); v /= d; float nearK = saturate(1.0 - d / 45.0), crest = 0.0; float2 g = 0.0;
    if (d < 60.0)
    {
        g = float2(SNoise(q * 1.5 + t * 0.32) - SNoise(q * 1.5 + 7.3 - t * 0.27), SNoise(q * 1.6 - t * 0.30 + 3.1) - SNoise(q * 1.6 + 11.7 + t * 0.25)) * 0.30 * saturate(2.0 - d / 30.0);
        [unroll] for (int k = 0; k < 12; k++) { float4 r = _Rip[k]; if (r.w <= 0.0) continue; float2 e = q - r.xy; float l = length(e), age = r.z, R = age * (2.0 + r.w * 1.6), x = (l - R) * 5.0; if (abs(x) > 9.0 || age > 2.2) continue; float a = r.w * exp(-age * 1.9) * exp(-x * x * 0.10); g += e / max(l, 0.05) * cos(x) * a * 1.5; crest += smoothstep(0.90, 0.99, cos(x)) * a; }
    }
    // 大きなうねり（海の上。遠くでも、面がのっぺりしない）
    float2 u = q * 0.045 + t * 0.020; g += float2(SNoise(u * 2.0) - SNoise(u * 2.0 + 5.7), SNoise(u * 2.3 + 9.1) - SNoise(u * 2.3 + 2.9)) * 0.16 * saturate(d / 40.0);
    float3 n = normalize(float3(g.x * 0.22, 1.0, g.y * 0.22)); float f = saturate(0.30 + 0.70 * pow(1.0 - saturate(dot(v, n)), 3.0)); float3 r = reflect(-v, n); r.y = abs(r.y);
    float2 s = i.cs.xy / _ScaledScreenParams.xy + g * 0.030 * saturate(6.0 / d); float3 c = SkyCol(normalize(r), 0.0); float mk = _MirP.y * step(abs(i.p.y - 0.03 - _MirP.x), 0.12); if (mk > 0.0) { float4 m = SAMPLE_TEXTURE2D(_MirrorT, sampler_LinearClamp, s); c = lerp(c, m.rgb * float3(0.82, 0.90, 1.0), saturate(m.a) * mk); } c *= 0.80 + 0.12 * D;
    // 線で見せる波
    if (nearK > 0.0) { float h = SNoise(q * float2(0.75, 1.2) + g + float2(t * 0.10, -t * 0.08)) + 0.4 * SNoise(q * 2.3 - t * 0.12), kk = h * 5.0, fw = max(fwidth(kk), 1e-4); float ln = (1.0 - smoothstep(0.03, 0.03 + fw * 1.3, abs(frac(kk) - 0.5))) * saturate(1.3 - fw * 2.2) * smoothstep(0.50, 0.70, SNoise(q * 0.40 + 5.0 + t * 0.05)); c += float3(0.22, 0.44, 0.80) * ln * 0.20 * nearK; } c += float3(0.55, 0.85, 1.0) * saturate(crest) * 0.75;
    // 追ってくる潮：塔のまわりを、渦をまいて上がってくる。波がしらは、奄美の海の夜光虫の青
    float oi = _MoonFx.w * (1.0 - D), rr = length(q), ya = 0.0; if (oi > 0.001 && rr < 90.0) { float an = 3.4 * log(rr * 0.1 + 0.6) + t * 0.16, cs = cos(an), sn = sin(an); float2 w = float2(q.x * cs - q.y * sn, q.x * sn + q.y * cs); float h = SNoise(w * float2(0.16, 0.34) + float2(0.0, t * 0.10)) * 0.65 + SNoise(w * float2(0.55, 1.10) - float2(0.0, t * 0.22)) * 0.35, fw = max(fwidth(h), 1e-3); float ln = smoothstep(0.53 - fw, 0.55 + fw, h) * (1.0 - smoothstep(0.60 - fw, 0.63 + fw, h)), big = smoothstep(0.48, 0.80, h); float rim = exp(-max(rr - 9.0, 0.0) * 0.16); ya = oi * saturate(1.25 - rr / 72.0); c += (float3(0.10, 0.52, 1.05) * (big * 0.55 + rim * 0.55) + float3(0.55, 0.95, 1.10) * ln * 0.85) * ya; ya *= saturate(big + ln + rim); }
    c += NightLamps(i.p, n) * 0.35; float al = saturate(f * 0.90 + 0.10 + crest * 0.5 + ya); c = NightFog(c, i.p);
    // 月の道：さざ波にちぎれた、横の光の筋。遠くへ行くほど、模様を大きくして、つぶれないようにする。水平線まで、霧にかくさない
    float3 M = D > 0.5 ? normalize(SUN + float3(0.0, 0.10, 0.0)) : _MoonD.xyz; float2 md = normalize(M.xz), e2 = normalize(-v.xz + 1e-4); float az = saturate(dot(e2, md)); if (az > 0.8) { float path = pow(az, 30.0), L = log2(max(d / 26.0, 1.0)), z = exp2(-floor(L)); float2 w = float2(dot(q, float2(md.y, -md.x)), dot(q, md)); float gl = lerp(Kira(w * z, t), Kira(w * z * 0.5 + 3.7, t), frac(L)); float e = (v.y - M.y) * 2.6; path *= 0.45 + 0.55 * exp(-e * e); float k = smoothstep(0.60, 0.72, gl) * path; c += lerp(float3(0.50, 0.86, 1.0), float3(1.0, 0.72, 0.42), D) * k * (0.75 + 0.35 * D) * abs(1.0 - 2.0 * D * (1.0 - D)); al = max(al, k); }
    return float4(c, al * i.c.a);
}
// ---- 滝：白い芯と、青い光。k.y = 1 なら、下から上へ吹き上げる水 ----
float4 Falls(V i) : SV_Target
{
    float t = _NightSet.w * (i.k.y > 0.5 ? -2.2 : 1.0), x = i.uv.x, y = i.uv.y, sd = i.k.z * 17.0; float a = SNoise(float2(x * 9.0 + sd, y * 0.55 + t * 2.4)), b = SNoise(float2(x * 23.0 + sd * 2.0, y * 0.9 + t * 3.6)); float e = abs(x * 2.0 - 1.0); float k = a * 0.6 + b * 0.4;
    float3 c = lerp(float3(0.16, 0.50, 1.0), float3(0.42, 0.84, 1.0), smoothstep(0.30, 0.55, k)); c = lerp(c, float3(0.92, 1.0, 1.0), smoothstep(0.62, 0.70, k)); c *= lerp(1.12, 0.80, smoothstep(0.2, 1.0, e)); c = lerp(c, c * float3(1.7, 1.15, 0.95) + 0.08, _MoonFx.z); float al = (1.0 - smoothstep(0.72, 1.0, e + (k - 0.5) * 0.35)) * i.c.a * (1.0 - _Veil); c = NightFog(c * i.c.rgb, i.p);
    // カメラのすぐ前の水と、ルイの手前の水は、うすくする（画面が白くかすんで、ルイを見失わないため）
    float3 v = i.p - _WorldSpaceCameraPos, h = _HeroP.xyz - _WorldSpaceCameraPos; float H = max(length(h), 0.01); h /= H; float u = dot(v, h), q = length(v - h * u); al *= smoothstep(1.6, 7.0, length(v)) * (1.0 - 0.82 * saturate(_HeroP.w) * (1.0 - smoothstep(0.7, 2.4, q)) * (1.0 - smoothstep(H - 0.5, H + 0.4, u))); return float4(c, al);
}
// ---- 月の帳：場をとじる、光の幕。uv = 横と高さ（m）, a = 濃さ ----
float4 Tobari(V i) : SV_Target
{
    float t = _NightSet.w; float2 q = i.uv; float a = SNoise(float2(q.x * 1.6 + sin(q.y * 0.7 + t * 0.6) * 0.35, q.y * 0.16 - t * 0.55)), b = SNoise(float2(q.x * 5.2 - t * 0.12, q.y * 0.35 - t * 1.1)); float k = smoothstep(0.42, 0.85, a) * 0.65 + smoothstep(0.55, 0.9, b) * 0.35, up = exp(-q.y * 0.42), top = saturate(1.0 - q.y / 5.0);
    float3 c = lerp(float3(0.20, 0.52, 1.05), float3(0.62, 0.92, 1.15), k); c = lerp(c, float3(0.74, 0.52, 1.10), smoothstep(0.55, 0.9, SNoise(q * float2(0.35, 0.25) + 4.0 + t * 0.1)) * 0.6); float al = (0.16 + 0.62 * k + 0.55 * smoothstep(0.32, 0.0, q.y)) * (0.25 + 0.75 * up) * top * i.c.a * (1.0 - _Veil); al *= smoothstep(0.7, 2.2, length(i.p - _WorldSpaceCameraPos)); return float4(NightFog(c, i.p), saturate(al));
}
float4 FragT(V i) : SV_Target { return _Mode < 1.5 ? Water(i) : _Mode < 3.5 ? Falls(i) : Tobari(i); }
float4 FragMirror(V i) : SV_Target
{
    TONE = 0.0; float3 c = 0.0; clip(_Mode > 1.5 && _Mode < 3.5 ? -1.0 : _Mode > 5.5 ? 1.0 : i.p.y - _MirP.x - 0.03); if (_Veil > 0.004 && _Mode < 1.5) Door(i.cs, _Veil);
    if (_Mode > 5.5) c = lerp(i.c.rgb, float3(0.52, 0.40, 0.62), _MoonFx.z);
    else if (_Mode > 4.5) c = AoiTsuki(i, SkyCol(TsukiD(i), 1.0));
    else if (_Mode > 3.5) c = Hana(i);
    else { float l = dot(normalize(i.n), LightD()) * 0.5 + 0.5, k = smoothstep(0.50, 0.60, l); c = NightFog(i.c.rgb * lerp(lerp(float3(0.42, 0.42, 0.84), float3(1.3, 1.7, 2.1), k), lerp(float3(1.0, 0.85, 1.1), float3(2.6, 2.0, 1.6), k), _MoonFx.z) + float3(0.40, 0.68, 1.0) * i.k.y, i.p); }
    return float4(c, 1.0);
}
#endif

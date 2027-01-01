// 百合ヶ浜と同じ夜の、西の空：大きな青い月が西の海へかたむき、小さな紅い月がはなれて浮かぶ。空の丸天井と、海のうつりこみが、同じ式を使う
#ifndef SAITEN_SORA
#define SAITEN_SORA
float4 _AoiD;       // 青い月の向き xyz, w 見かけの大きさ（半径のラジアン）
float4 _AkaD;       // 紅い月の向き xyz, w 見かけの大きさ
float4 _SoraFx;     // x 時刻（秒）, y 夜明け（0〜1）, z 東の空の光（0〜1。百合ヶ浜の、月の門）, w 町の窓のともっている割合
float SHash(float2 p) { p = frac(p * float2(0.1031, 0.1030)); p += dot(p, p.yx + 33.33); return frac((p.x + p.y) * p.x); }
float SNoise(float2 p) { float2 i = floor(p), f = frac(p); f = f * f * (3 - 2 * f); return lerp(lerp(SHash(i), SHash(i + float2(1, 0)), f.x), lerp(SHash(i + float2(0, 1)), SHash(i + float2(1, 1)), f.x), f.y); }
float SFbm(float2 p) { return SNoise(p) * 0.55 + SNoise(p * 2.03 + 7.1) * 0.28 + SNoise(p * 4.1 + 3.7) * 0.17; }
static const float3 HI = float3(0.10, 0.0, 0.995);      // 日の出の方（東 = +z）
float3 Akegata(float3 d)
{
    float h = saturate(d.y); float2 g = d.xz / max(length(d.xz), 1e-3); float s = saturate(dot(g, HI.xz)); float3 c = lerp(float3(0.96, 0.60, 0.60), float3(0.60, 0.47, 0.78), smoothstep(0.0, 0.20, h)); c = lerp(c, float3(0.22, 0.36, 0.76), smoothstep(0.14, 0.72, h));
    c += float3(0.54, 0.32, 0.04) * (s * s * s) * exp(-h * 5.0); return lerp(c, float3(1.14, 0.98, 0.78), pow(s, 40.0) * exp(-h * 8.0)) * lerp(1.0, 0.72, saturate(-d.y * 4.0));
}
/// 月の面。q = 月の半径で測った場所
float3 TsukiKao(float2 q, float r, float fine)
{
    float3 m = lerp(float3(0.80, 0.97, 1.0), float3(0.34, 0.68, 1.0), smoothstep(0.0, 0.7, length(q - float2(0.28, 0.22)))); m = lerp(m, float3(0.14, 0.42, 0.92), smoothstep(0.55, 1.35, length(q - float2(0.28, 0.22))));
    float2 wp = q + 0.22 * (float2(SFbm(q * 3.1 + 1.7), SFbm(q * 3.1 + 9.3)) - 0.5); float sea = SFbm(wp * 1.9 + 5.2) * 0.72 + SFbm(wp * 6.0 + 2.4) * 0.30 + 0.30 * smoothstep(0.75, 0.0, length(q - float2(-0.42, 0.26))) + 0.22 * smoothstep(0.5, 0.0, length(q - float2(0.12, -0.46))); m = lerp(m * 1.06, float3(0.20, 0.55, 0.98), smoothstep(0.49, 0.53, sea) * 0.62); m = lerp(m, float3(0.10, 0.34, 0.86), smoothstep(0.60, 0.63, sea) * 0.60);
    if (fine > 0.5) { float2 g = q * 5.0 + 2.0, i = floor(g); float2 o = float2(SHash(i + 1.1), SHash(i + 5.5)) * 0.5 + 0.25; float cr = length(frac(g) - o), rad = 0.10 + 0.16 * SHash(i + 9.0), on = step(0.62, SHash(i + 13.0)); m -= float3(0.05, 0.10, 0.10) * smoothstep(rad, rad * 0.35, cr) * on; m += float3(0.10, 0.15, 0.11) * smoothstep(0.09, 0.0, abs(cr - rad)) * on * 0.6; m += float3(0.10, 0.14, 0.12) * (SFbm(q * 6.0 + 2.0) - 0.5); }
    m += float3(0.35, 0.36, 0.20) * smoothstep(0.90, 1.0, r) * (0.35 + 0.65 * smoothstep(-0.3, 0.8, dot(q, float2(0.6, 0.6)))); return m;
}
// 雲：水平線の上に積もる夏の雲と、うすい帯。月の側のふちが光る
float Kumo1(float2 a, float t) { float2 q = float2(a.x * 2.2 + t * 0.0016, a.y * 7.5); return SFbm(q * 1.5 + 3.0) * 0.62 + SFbm(q * 3.7 + 11.0) * 0.30 - a.y * 1.9; }
// 東（方位のつなぎ目）で、左右の雲をまぜて、切れ目を消す
float Kumo(float2 a, float t) { float k = Kumo1(a, t), w = smoothstep(2.2, 3.14159, abs(a.x)) * 0.5; if (w > 0.0) k = lerp(k, Kumo1(float2(a.x - sign(a.x) * 6.2831853, a.y), t), w); return k; }
// d = 向き（長さ 1）、fine = 星と月の細かい所まで描くか
float3 SkyCol(float3 d, float fine)
{
    float h = saturate(d.y), t = _SoraFx.x; float3 A = _AoiD.xyz; float zA = dot(d, A), nearA = exp(-(1.0 - zA) * 5.5); float3 c = lerp(float3(0.145, 0.235, 0.50), float3(0.075, 0.115, 0.335), smoothstep(0.0, 0.18, h)); c = lerp(c, float3(0.028, 0.030, 0.125), smoothstep(0.14, 0.70, h)); c += float3(0.03, 0.15, 0.30) * nearA; c *= lerp(1.0, 0.55, saturate(-d.y * 4.0));
    float2 b = d.xz / (1.0 + h * 1.5); c += float3(0.12, 0.08, 0.30) * smoothstep(0.42, 0.85, SFbm(b * 2.3 + 4.0)) * smoothstep(0.02, 0.35, h) * 0.75; c += float3(0.30, 0.06, 0.26) * smoothstep(0.55, 0.95, SFbm(b * 1.8 - 9.0)) * 0.40 * smoothstep(0.02, 0.3, h);
    float3 X = normalize(cross(float3(0, 1, 0), A)), Y = cross(A, X); float2 q = float2(dot(d, X), dot(d, Y)) / max(_AoiD.w, 0.01); float r = length(q); if (zA < 0.0) r = 2.0 / max(_AoiD.w, 0.01) - r; float D = _SoraFx.y; float2 a = float2(atan2(d.x, -d.z), d.y);
    if (fine > 0.5)
    {   // 天の川と星
        float3 GN = float3(0.35, 0.60, 0.72); float gb = dot(d, GN), k = exp(-gb * gb * 30.0); if (k > 0.012) { float3 T = normalize(cross(GN, float3(0, 1, 0))); float u = atan2(dot(d, T), dot(d, cross(T, GN))); float2 e = float2(u * 2.6, gb * 7.0); float n = SFbm(e * 1.5 + 11.0), m = SFbm(e * 3.4 + 55.0); c += (float3(0.10, 0.17, 0.46) * smoothstep(0.26, 0.74, n) * k + float3(0.40, 0.38, 0.72) * smoothstep(0.38, 0.80, m) * exp(-gb * gb * 120.0) * 0.8) * (1.0 - 0.75 * smoothstep(0.42, 0.62, SFbm(float2(u * 3.1, gb * 15.0) + 40.0)) * k) * smoothstep(0.02, 0.2, d.y) * 0.8; }
        float2 g = float2(a.x * 46.15493, a.y * 60.0), i = floor(g), f = frac(g) - 0.5; float n = SHash(i + 3.3), s = SHash(i * 1.7 + 9.1); float2 o = (float2(SHash(i + 11.7), SHash(i + 27.9)) - 0.5) * 0.7; float dd = length(f - o), tw = 0.65 + 0.35 * sin(t * (1.0 + 3.0 * s) + n * 40.0); float st = step(0.56, n) * smoothstep(0.055 + 0.05 * s, 0.0, dd) * tw; float2 cr = abs(f - o); st += step(0.965, n) * (smoothstep(0.020, 0.0, cr.x) * smoothstep(0.34, 0.0, cr.y) + smoothstep(0.020, 0.0, cr.y) * smoothstep(0.26, 0.0, cr.x)) * 0.8 * tw; c += lerp(float3(0.70, 0.88, 1.0), float3(1.0, 0.80, 1.0), step(0.7, s)) * st * smoothstep(0.02, 0.2, h) * smoothstep(1.0, 1.4, r) * (1.0 - D);
    }
    // 東の海に立つ、月の門の光（百合ヶ浜）
    // 細い柱と、まわりのにじみ。ときどき、紅と蒼の打ち合う光が、根もとで散る
    if (_SoraFx.z > 0.01 && d.z > 0.0) { float3 e0 = normalize(float3(d.x, 0.0, d.z)); float el = e0.x * 0.984 - e0.z * 0.18, e2 = el * el, f0 = frac(t * 1.7), hs = SHash(float2(floor(t * 1.7), 5.3)); float3 hi = hs > 0.80 ? float3(1.0, 0.16, 0.36) : hs < 0.20 ? float3(0.25, 0.70, 1.25) : float3(0.0, 0.0, 0.0); c += (float3(0.50, 0.78, 1.12) * exp(-e2 * 2400.0 - h * 3.4) * 0.85 + float3(0.15, 0.33, 0.74) * exp(-e2 * 46.0 - h * 10.0) * 0.62 + hi * exp(-e2 * 420.0 - h * h * 700.0 - f0 * 3.5) * 0.75) * _SoraFx.z; }
    if (D > 0.002) c = lerp(c, Akegata(d), D);
    c += float3(0.22, 0.52, 1.0) * (1.0 - 0.72 * D) * (0.60 * exp(-max(r - 0.95, 0.0) * 2.1) + 0.16 * exp(-max(r - 1.0, 0.0) * 0.55));
    if (r < 1.06) c = lerp(c, lerp(TsukiKao(q, r, fine) * 1.08, c + 0.12, D * 0.62), 1.0 - smoothstep(0.985, 1.004, r));
    // 紅い月
    { float3 B = _AkaD.xyz; float zb = dot(d, B); float3 Xb = normalize(cross(float3(0, 1, 0), B)), Yb = cross(B, Xb); float2 e = float2(dot(d, Xb), dot(d, Yb)) / max(_AkaD.w, 0.005); float rb = length(e); if (zb < 0.0) rb = 99.0; c += float3(0.85, 0.08, 0.16) * (0.50 * exp(-max(rb - 0.95, 0.0) * 1.7) + 0.07 * exp(-max(rb - 1.0, 0.0) * 0.4)) * (1.0 - 0.6 * D); if (rb < 1.08) { float sp = SFbm(e * 2.2 + 4.0); float3 m = lerp(float3(1.0, 0.36, 0.30), float3(0.62, 0.05, 0.12), smoothstep(0.42, 0.62, sp) * 0.8 + 0.35 * rb * rb); c = lerp(c, lerp(m, c + float3(0.2, 0.05, 0.05), D * 0.5), 1.0 - smoothstep(0.97, 1.01, rb)); } }
    // 水平線の雲
    float ku = Kumo(a, t), e2 = 0.03 + 0.05 * h; float body = smoothstep(0.42, 0.42 + e2, ku) * smoothstep(-0.01, 0.02, d.y); if (body > 0.001) { float2 to = float2(atan2(A.x, -A.z), A.y) - a; to.x = to.x > 3.14159 ? to.x - 6.28318 : to.x < -3.14159 ? to.x + 6.28318 : to.x; float2 u = to / max(length(to), 1e-3); float lit = saturate((ku - Kumo(a + u * float2(0.030, 0.012), t)) * 7.0 + 0.10), nr = exp(-length(to) * 1.1); float3 dark = lerp(float3(0.075, 0.095, 0.245), float3(0.13, 0.20, 0.44), saturate(1.0 - h * 4.0)), ed = lerp(float3(0.20, 0.27, 0.55), float3(0.62, 0.86, 1.10), nr); float3 k = lerp(dark, ed, smoothstep(0.35, 0.50, lit) * (0.35 + 0.65 * nr) + smoothstep(0.75, 0.85, lit) * 0.3); k = lerp(k, lerp(float3(0.52, 0.40, 0.62), float3(1.05, 0.72, 0.62), saturate(dot(normalize(d.xz + 1e-4), HI.xz) * 0.5 + 0.5) * lit), D); c = lerp(c, k, body * (0.90 - 0.35 * smoothstep(0.9, 1.2, 2.2 - r) )); }
    return c;
}
#endif

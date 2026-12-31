// 空と月：輪のある大きな青い月、星、星雲。空の丸天井と、水のうつりこみが、同じ式を使う（ルイの設定カードの背景にならう）
#ifndef SHIO_SKY
#define SHIO_SKY
float4 _MoonD;      // 月の向き xyz, w = 見かけの大きさ（半径のラジアン）
float4 _MoonFx;     // x 月の間（0〜1）, y 時刻, z 夜明け（0〜1）
float SHash(float2 p) { p = frac(p * float2(0.1031, 0.1030)); p += dot(p, p.yx + 33.33); return frac((p.x + p.y) * p.x); }
float SNoise(float2 p) { float2 i = floor(p), f = frac(p); f = f * f * (3 - 2 * f); return lerp(lerp(SHash(i), SHash(i + float2(1, 0)), f.x), lerp(SHash(i + float2(0, 1)), SHash(i + float2(1, 1)), f.x), f.y); }
float SFbm(float2 p) { return SNoise(p) * 0.55 + SNoise(p * 2.03 + 7.1) * 0.28 + SNoise(p * 4.1 + 3.7) * 0.17; }
float Ell(float2 q, float2 r, float w) { float l = length(q / r); float g = length(q / (r * r)) / max(l, 1e-4); return 1.0 - smoothstep(0.0, w, abs(l - 1.0) / max(g, 1e-4)); }
static const float3 SUN = float3(0.8090, 0.0, 0.5878);      // 夜明けの来る方（海峡の、東のはし）
/// 夜明けの空。水平線は桃色、日の出の方は金、上は、まだ夜の青
float3 Dawn(float3 d)
{
    float h = saturate(d.y); float2 g = d.xz / max(length(d.xz), 1e-3); float s = saturate(dot(g, SUN.xz)); float3 c = lerp(float3(0.94, 0.58, 0.64), float3(0.56, 0.45, 0.80), smoothstep(0.0, 0.20, h)); c = lerp(c, float3(0.24, 0.36, 0.78), smoothstep(0.14, 0.72, h));
    c += float3(0.52, 0.32, 0.02) * (s * s * s) * exp(-h * 6.0); c = lerp(c, float3(1.12, 0.96, 0.76), pow(s, 40.0) * exp(-h * 9.0)); float k = SFbm(float2(abs(atan2(d.x * -0.8090 - d.z * 0.5878, d.x * 0.5878 - d.z * 0.8090)) * 3.2 + 1.0, d.y * 19.0)); c = lerp(c, lerp(float3(0.66, 0.46, 0.78), float3(1.10, 0.76, 0.66), s), smoothstep(0.50, 0.66, k) * smoothstep(0.34, 0.05, h) * smoothstep(0.0, 0.03, h) * 0.75); return c * lerp(1.0, 0.72, saturate(-d.y * 4.0));
}
/// 月の面。q = 月の半径で測った場所、r = その長さ、fine = 星の穴まで描くか
float3 MoonFace(float2 q, float r, float fine)
{
    float2 e = q; float3 m = lerp(float3(0.70, 0.95, 1.0), float3(0.25, 0.62, 0.98), smoothstep(0.0, 0.62, length(q - float2(0.28, 0.22)))); m = lerp(m, float3(0.10, 0.36, 0.88), smoothstep(0.55, 1.35, length(q - float2(0.28, 0.22))));
    float2 wp = e + 0.22 * (float2(SFbm(e * 3.1 + 1.7), SFbm(e * 3.1 + 9.3)) - 0.5); float sea = SFbm(wp * 1.9 + 5.2) * 0.72 + SFbm(wp * 6.0 + 2.4) * 0.30 + 0.30 * smoothstep(0.75, 0.0, length(q - float2(-0.42, 0.26))) + 0.22 * smoothstep(0.5, 0.0, length(q - float2(0.12, -0.46))); m = lerp(m * 1.06, float3(0.16, 0.50, 0.96), smoothstep(0.49, 0.53, sea) * 0.70); m = lerp(m, float3(0.07, 0.28, 0.80), smoothstep(0.60, 0.63, sea) * 0.68); m = lerp(m, float3(0.04, 0.17, 0.60), smoothstep(0.73, 0.76, sea) * 0.55);
    if (fine > 0.5) { float2 g = e * 5.0 + 2.0, i = floor(g); float2 o = float2(SHash(i + 1.1), SHash(i + 5.5)) * 0.5 + 0.25; float cr = length(frac(g) - o), rad = 0.10 + 0.16 * SHash(i + 9.0); float2 cv = frac(g) - o; float on = step(0.62, SHash(i + 13.0)); m -= float3(0.05, 0.10, 0.10) * smoothstep(rad, rad * 0.35, cr) * on; m += float3(0.10, 0.15, 0.11) * smoothstep(0.09, 0.0, abs(cr - rad)) * smoothstep(0.1, 0.9, dot(cv, float2(-0.7, -0.7)) / max(cr, 0.001)) * on; m += float3(0.10, 0.14, 0.12) * (SFbm(e * 6.0 + 2.0) - 0.5); }
    m += float3(0.55, 0.42, 0.14) * smoothstep(0.90, 1.0, r) * (0.35 + 0.65 * smoothstep(-0.3, 0.8, dot(q, float2(0.6, 0.6)))); return m;
}
/// 天の川：月と反対がわの空を、南の水平線から北へ、ななめにわたる。うすい光の雲と、それを横切る暗いすじ、砂のような星
static const float3 GA = float3(-0.17365, 0.0, -0.98481), GT = float3(-0.94177, 0.29237, 0.16606), GN = float3(0.28793, 0.95630, -0.05077);
float3 Amanogawa(float3 d, float fine)
{
    float b = dot(d, GN), k = exp(-b * b * 34.0); float3 c = float3(0.0, 0.0, 0.0);
    if (fine > 0.5 && k > 0.012)
    {
        float u = atan2(dot(d, GA), dot(d, GT)); float2 q = float2(u * 2.6, b * 7.0), w = float2(SNoise(q * 1.3 + 2.0), SNoise(q * 1.3 + 31.0)) - 0.5; float n = SFbm(q * 1.5 + w * 1.6 + 11.0), m = SFbm(q * 3.4 + w * 2.2 + 55.0), e = b - 0.02 - w.x * 0.10, dust = smoothstep(0.42, 0.62, SFbm(float2(u * 3.1 + w.x * 1.4, b * 15.0 + w.y * 1.6) + 40.0)) * exp(-e * e * 85.0);
        c = float3(0.11, 0.19, 0.50) * smoothstep(0.26, 0.74, n) * k + float3(0.44, 0.42, 0.80) * smoothstep(0.38, 0.80, m) * exp(-b * b * 130.0) * 0.86 + float3(0.52, 0.22, 0.60) * smoothstep(0.54, 0.78, n) * k * 0.42; c *= 1.0 - 0.82 * dust;
        float2 g = float2(u, b) * 92.0, i = floor(g), f = frac(g) - 0.5; float h = SHash(i + 71.3), s = SHash(i * 1.3 + 17.7); float2 o = (float2(SHash(i + 5.1), SHash(i + 43.9)) - 0.5) * 0.6; c += float3(0.78, 0.90, 1.0) * step(0.60, h) * smoothstep(0.17 + 0.11 * s, 0.0, length(f - o)) * (0.22 + 0.90 * s * s) * k * (1.0 - 0.75 * dust);
    }
    else c = float3(0.09, 0.13, 0.32) * k * 0.6;
    return c * smoothstep(0.010, 0.15, d.y);
}
// d = 向き（長さ 1）、fine = 星と月の細かい所まで描くか
float3 SkyCol(float3 d, float fine)
{
    float h = saturate(d.y); float3 c = lerp(float3(0.095, 0.27, 0.66), float3(0.055, 0.115, 0.44), smoothstep(0.0, 0.16, h)); c = lerp(c, float3(0.020, 0.028, 0.150), smoothstep(0.12, 0.62, h)); c *= lerp(1.0, 0.55, saturate(-d.y * 4.0));
    float2 a = float2(atan2(d.x, d.z), d.y), b = d.xz / (1.0 + h * 1.5);      // 雲は、ま上からひらいた図で描く（ぐるりと回っても、継ぎ目が出ない）
    float nb = SFbm(b * 2.3 + 4.0); c += float3(0.10, 0.13, 0.42) * smoothstep(0.42, 0.85, nb) * smoothstep(0.02, 0.35, h) * 0.75; c += float3(0.34, 0.12, 0.50) * smoothstep(0.55, 0.95, SFbm(b * 1.8 - 9.0)) * 0.50 * smoothstep(0.02, 0.3, h);
    float3 M = _MoonD.xyz, X = normalize(cross(float3(0, 1, 0), M)), Y = cross(M, X); float z = dot(d, M); float2 q = float2(dot(d, X), dot(d, Y)) / max(_MoonD.w, 0.01);
    float r = length(q); if (z < 0.0) r = 2.0 / max(_MoonD.w, 0.01) - r;      // 月のうしろ側へも、とぎれずにつなぐ
    if (fine > 0.5)
    {   // 星：角をますに分けて、1 ますに 1 つ
        float2 g = float2(a.x * 46.15493, a.y * 60.0), i = floor(g), f = frac(g) - 0.5; float n = SHash(i + 3.3), s = SHash(i * 1.7 + 9.1); float2 o = (float2(SHash(i + 11.7), SHash(i + 27.9)) - 0.5) * 0.7; float dd = length(f - o), tw = 0.65 + 0.35 * sin(_MoonFx.y * (1.0 + 3.0 * s) + n * 40.0);
        float st = step(0.60, n) * smoothstep(0.055 + 0.05 * s, 0.0, dd) * tw; float2 cr = abs(f - o); st += step(0.965, n) * (smoothstep(0.020, 0.0, cr.x) * smoothstep(0.34, 0.0, cr.y) + smoothstep(0.020, 0.0, cr.y) * smoothstep(0.26, 0.0, cr.x)) * 0.8 * tw; c += lerp(float3(0.70, 0.88, 1.0), float3(1.0, 0.80, 1.0), step(0.7, s)) * st * smoothstep(0.02, 0.2, h) * smoothstep(1.0, 1.25, r);
    }
    c += Amanogawa(d, fine) * smoothstep(1.3, 4.2, r); float D = _MoonFx.z; if (D > 0.002) c = lerp(c, Dawn(d), D);
    c += float3(0.20, 0.50, 1.0) * (1.0 - 0.80 * D) * (0.62 * exp(-max(r - 0.95, 0.0) * 1.55) + 0.16 * exp(-max(r - 1.0, 0.0) * 0.45));
    // 輪：かたむいた細い輪。うしろ半分は月にかくれる
    float ca = 0.985, sa = 0.172; float2 w = float2(q.x * ca + q.y * sa, -q.x * sa + q.y * ca); if (z > 0.0 && abs(w.x) < 3.7 && abs(w.y) < 0.9) { float px = max(fwidth(w.x), 0.004); float k = Ell(w, float2(3.25, 0.58), 0.020 + px) * 0.95 + Ell(w, float2(2.80, 0.43), 0.012 + px) * 0.60 + Ell(w, float2(3.04, 0.50), 0.12) * 0.13; float dust = SNoise(float2(atan2(w.y / 0.58, w.x / 3.25) * 60.0, length(w / float2(3.25, 0.58)) * 40.0)); k += Ell(w, float2(3.04, 0.50), 0.20) * step(0.80, dust) * 0.45; c += float3(0.46, 0.86, 1.0) * (1.0 - 0.55 * D) * k * (w.y > 0.0 ? smoothstep(0.98, 1.02, r) : 1.0); }
    if (r < 1.06)
    {
        float3 sky = c;
        float3 m = MoonFace(q, r, fine); c = lerp(c, m * 1.06, 1.0 - smoothstep(0.988, 1.004, r));
        float2 w2 = w; if (z > 0.0 && w2.y < 0.0) { float px = max(fwidth(w2.x), 0.004); c = lerp(c, float3(0.80, 0.98, 1.0), saturate(Ell(w2, float2(3.25, 0.58), 0.020 + px) + Ell(w2, float2(2.80, 0.43), 0.012 + px) * 0.6)); }
        c = lerp(c, sky + float3(0.10, 0.10, 0.12), D * 0.62);      // 朝の月は、空にとける
    }
    return c;
}
#endif

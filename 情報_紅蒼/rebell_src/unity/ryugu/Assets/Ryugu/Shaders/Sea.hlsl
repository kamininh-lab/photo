// 海の中の光：奥へ行くほど水の色にとけ、赤から先に消える。上からの光が、海底と体にあみ目をえがく。
//   決まりの数字は、深さに合わせて Sea.cs が毎コマ入れる（_SeaOn.x = 0 のときは、陸の上と同じ = 何もしない）
#ifndef RYUGU_SEA
#define RYUGU_SEA

float4 _SeaOn;       // x 1 = 水の中, y 波の下の面の高さ（m）, z 時刻（秒）, w 見る人の深さ（m）
float4 _SeaTop;      // 上を見たときの水の色（rgb）, a 光の柱の強さ
float4 _SeaMid;      // 横を見たときの水の色（rgb）, a 1 m ごとの にごり
float4 _SeaLow;      // 下を見たときの水の色（rgb）, a にごりが始まる距離（m）
float4 _SeaAbs;      // 1 m ごとに消える色（rgb）, a 太陽のまわりの明るさ
float4 _SeaSun;      // 太陽の向き（xyz）, w あみ目の光の強さ
float4 _SeaCau;      // あみ目の x 細かさ, y 速さ, z 体への強さ, w 消える深さ（m）
float4 _SeaLit;      // 日なたにかかる光の色（場面ごと）
TEXTURE2D(_CauT); SAMPLER(sampler_CauT);

// 向き d を見たときの、いちばん奥の水の色
float3 SeaBack(float3 d)
{
    float u = d.y; float3 c = u > 0.0 ? lerp(_SeaMid.rgb, _SeaTop.rgb, 1.0 - pow(1.0 - saturate(u), 2.2)) : lerp(_SeaMid.rgb, _SeaLow.rgb, 1.0 - pow(1.0 + max(u, -1.0), 1.7));
    float s = saturate(dot(d, _SeaSun.xyz)); return c + _SeaTop.rgb * (_SeaAbs.a * (pow(s, 6.0) * 0.35 + pow(s, 40.0) * 0.65));
}
float3 SeaFog(float3 c, float3 p)
{
    if (_SeaOn.x < 0.5) return c; float3 v = p - _WorldSpaceCameraPos; float d = length(v), e = max(d - _SeaLow.a, 0.0);
    return lerp(SeaBack(v / max(d, 0.001)), c * exp(-_SeaAbs.rgb * d), exp(-e * _SeaMid.a));
}
// 光のあみ目：2 枚の網を、別々の向きに動かして重なった所だけ光らせる
float SeaNet(float3 p, float3 n)
{
    float2 q = (p.xz - _SeaSun.xz * ((p.y - _SeaOn.y) / max(_SeaSun.y, 0.2))) * _SeaCau.x; float t = _SeaOn.z * _SeaCau.y;
    float a = SAMPLE_TEXTURE2D(_CauT, sampler_CauT, q + t * float2(0.031, 0.017)).r, b = SAMPLE_TEXTURE2D(_CauT, sampler_CauT, q * 1.17 + float2(0.37, 0.61) - t * float2(0.023, 0.029)).r;
    float m = min(a, b); return (smoothstep(0.20, 0.78, m) * 0.85 + smoothstep(0.42, 0.56, m) * 0.40) * saturate(dot(n, _SeaSun.xyz) * 1.6) * saturate(1.0 - (_SeaOn.y - p.y) / max(_SeaCau.w, 1.0)) * saturate(1.3 - distance(p, _WorldSpaceCameraPos) / 46.0);
}
// 近くの灯（竜宮の灯・機械の赤い光）。計算は点ごと（重くしないため）
float4 _LampP[8];    // xyz 場所, w とどく広さ（m）
float4 _LampC[8];    // rgb 色 × 強さ
float3 SeaLamp(float3 p, float3 n)
{
    float3 c = 0.0; [unroll] for (int k = 0; k < 8; k++) { float3 v = _LampP[k].xyz - p; float d = length(v), a = saturate(1.0 - d / max(_LampP[k].w, 0.01)); c += _LampC[k].rgb * (a * a * (0.35 + 0.65 * saturate(dot(v, n) / max(d, 0.01)))); }
    float m = max(c.r, max(c.g, c.b)); return m > 0.001 ? c * ((1.0 - exp(-m)) / m) : c;    // 灯がいくつ重なっても、色あいを残したまま、明るさだけが頭打ちになる
}
// 沈んだ機亀の甲羅の中には、外の日ざしがとどかない（0 = 外, 1 = 中）。場所と大きさは Wreck.cs が入れる
float4 _SeaHull;     // xyz まん中, w 1 = ある
float4 _SeaHullR;    // xyz 1 ÷ 半径
float SeaIn(float3 p) { float3 q = (p - _SeaHull.xyz) * _SeaHullR.xyz; return _SeaHull.w * smoothstep(1.0, 0.82, dot(q, q)); }
// 人物：光のあみ目は、明るい側にだけ。顔には弱く（表情が読めるように）
float3 SeaHero(float3 c, float3 p, float3 n, float lit, bool face)
{
    if (_SeaOn.x < 0.5) return c; return SeaFog(c * (1.0 + SeaNet(p, n) * _SeaSun.w * _SeaCau.z * lit * (face ? 0.30 : 1.0)), p);
}
// 目のすぐ前まで来た物を、細かいあみ目にすかして消す（k = 0 見える, 1 見えない）
static const float DOOR[16] = { 0.03, 0.53, 0.16, 0.66, 0.78, 0.28, 0.91, 0.41, 0.22, 0.72, 0.09, 0.59, 0.97, 0.47, 0.84, 0.34 };
float4 _SeaWho;    // xyz = 泳いでいる人, w = 1 なら、カメラとその人の間もあける（会話と見せ場では 0）
// 場所 p にある物を、どれだけすかすか。カメラのまわり 1.9 m と、カメラから人まで（人に近づくほど細く）。人のすぐそばの物は、消さない
float SeaClear(float3 p) { float3 c = _WorldSpaceCameraPos, v = (_SeaWho.xyz - c) * _SeaWho.w; float u = saturate(dot(p - c, v) / max(dot(v, v), 1e-4)), r = lerp(1.9, 0.8, u); return (1.0 - smoothstep(r * 0.55, r, distance(p, c + v * u))) * (1.0 - smoothstep(0.82, 0.95, u)); }
void Door(float4 cs, float k) { if (k > 0.004) { int2 q = int2(cs.xy) & 3; clip(DOOR[q.y * 4 + q.x] - k); } }
#endif

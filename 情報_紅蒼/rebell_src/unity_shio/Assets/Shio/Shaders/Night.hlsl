// 月の遺跡の光：遠くは夜の色にとけ、灯のそばだけが明るい。
//   決まりの数字は Night.cs が毎コマ入れる
#ifndef SHIO_NIGHT
#define SHIO_NIGHT

float4 _NightFog;    // 遠くの色（rgb）, a 1 m ごとの にごり
float4 _NightLow;    // 足もとにたまる霧の色（rgb）, a その濃さ
float4 _NightSet;    // x 霧が始まる距離（m）, y 霧の上の高さ（m）, z 霧の厚さ（m）, w 時刻（秒）
float4 _NightSky;    // 灯の無い所の明るさ（rgb）, a 焼きつけた灯の強さ（0 = ぜんぶ消えた）
float4 _MirP;         // x 水鏡の面の高さ, y うつりの濃さ, z 海の高さ
float4 _NearFade;    // x この距離より目に近い霊は、すけて消える（m）, y 消え方の速さ（1 m あたり）
// 動く灯（札の光・火の玉など）
float4 _LampP[4];    // xyz 場所, w とどく広さ（m）
float4 _LampC[4];    // rgb 色 × 強さ

float4 _Tone;        // 場ごとの色あい（rgb をかける）。明るい光は、そのまま残す
#ifdef SHIO_NO_TONE
static float TONE = 0.0;
#elif defined(SHIO_TONE_HALF)
static float TONE = 0.4;
#else
static float TONE = 1.0;
#endif
float3 Tone(float3 c) { float m = max(c.r, max(c.g, c.b)); return lerp(c, c * _Tone.rgb, (1.0 - 0.65 * smoothstep(0.55, 1.05, m)) * TONE * _Tone.a); }
/// 海の下に沈んだ所は、深い青へ
float3 Sunk(float3 c, float y) { float d = _MirP.z - y; return d > 0.0 ? lerp(c, float3(0.030, 0.105, 0.34), 1.0 - exp(-d * 0.42)) : c; }
float3 NightFog(float3 c, float3 p)
{
    c = Sunk(c, p.y);
    float3 v = p - _WorldSpaceCameraPos; float d = length(v); float e = max(d - _NightSet.x, 0.0) * _NightFog.a; float k = 1.0 - exp(-e);
    // 足もとの霧：目の高さから、その点までのあいだに通る霧の厚み
    float t = max(_NightSet.z, 0.05), a = exp(-max(_WorldSpaceCameraPos.y - _NightSet.y, 0.0) / t), b = exp(-max(p.y - _NightSet.y, 0.0) / t), h = abs(_WorldSpaceCameraPos.y - p.y) / t, m = h < 0.01 ? b : abs(b - a) / h; float g = 1.0 - exp(-m * d * _NightLow.a);
    c = lerp(c, _NightLow.rgb, g * 0.85); return Tone(lerp(c, _NightFog.rgb, k));
}
float3 NightLamps(float3 p, float3 n)
{
    float3 c = 0.0; [unroll] for (int k = 0; k < 4; k++) { float3 v = _LampP[k].xyz - p; float d = length(v), a = saturate(1.0 - d / max(_LampP[k].w, 0.01)); c += _LampC[k].rgb * (a * a * (0.35 + 0.65 * saturate(dot(v, n) / max(d, 0.01)))); }
    float m = max(c.r, max(c.g, c.b)); return m > 0.001 ? c * ((1.0 - exp(-m)) / m) : c;
}
// 目のすぐ前まで来た物を、細かいあみ目にすかして消す（k = 0 見える, 1 見えない）
static const float DOOR[16] = { 0.03, 0.53, 0.16, 0.66, 0.78, 0.28, 0.91, 0.41, 0.22, 0.72, 0.09, 0.59, 0.97, 0.47, 0.84, 0.34 };
void Door(float4 cs, float k) { if (k > 0.004) { int2 q = int2(cs.xy) & 3; clip(DOOR[q.y * 4 + q.x] - k); } }
#endif

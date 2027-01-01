// 空の色・日の光・もや。どの塗りも、ここを通す（遠い島が、同じ空の色へとけるように）。空は、大気の中で光が散る計算の表（sora.bin）。数字は Tenki.cs が毎コマ入れる。計算は光の量（リニア）、出口の Dashi で画面の色にする
#ifndef AKARI_SORA
#define AKARI_SORA
#include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Core.hlsl"
TEXTURE2D(_SoraT); SAMPLER(sampler_SoraT);      // 空の表：横 = 日からの方角（sin 半角）、縦 = 見上げる角（√sin）
float4 _Org;      // 描く場所の原点（世界の m）。w = 時刻（秒）
float4 _Hi;       // 日の向き。w = 日の高さの tan
float4 _HiC;      // 日の光の色。w = 写真機のにじみの強さ
float4 _HiK;      // 雲の高さに当たる日の光（地面より長く、夕日が残る）
float4 _SkZ, _SkM, _SkH, _SkA;      // 空：天頂・中ほど・日の側の地平・反対の地平
float4 _AmU, _AmS;                  // 影の中の光：上から・横と下から。_AmU.w = 夜の深さ（0〜1）、_AmS.w = 暮れに地面だけを明るく写す分を、もとへもどす倍率（雲に使う）
float4 _Moya;     // もや：x 海の上のもやの濃さ（1/m）, y もやの明るさ, z 日の低さ（0〜1）, w 明るさの倍率
float4 _Tsuki;    // 月の向き。w = 見え方
float4 _KumoK;    // 雲の影：x ずれ, y ずれ, z 強さ, w 大きさ（m）
float3 Dashi(float3 c) { c = max(c * _Moya.w, 0.0); float m = max(c.r, max(c.g, c.b)), n = m * (2.51 * m + 0.03) / (m * (2.43 * m + 0.59) + 0.14); float3 q = c * (n / max(m, 1e-4)); c = c * (2.51 * c + 0.03) / (c * (2.43 * c + 0.59) + 0.14); return pow(saturate(lerp(c, q, 0.42 * smoothstep(0.30, 1.60, m) * (1.0 - smoothstep(3.0, 9.0, m)))), 1.0 / 2.2); }
float3 Lin(float3 c) { return c * c * (c * 0.305306 + 0.682171) + c * 0.012523; }
float3 SkyBase(float3 d) { float2 h = d.xz / max(length(d.xz), 1e-4), s = _Hi.xz / max(length(_Hi.xz), 1e-4); float y = max(d.y, 0.0); y += 0.018 * exp(-y * 42.0); float2 u = float2(sqrt(saturate(0.5 - 0.5 * dot(h, s))), sqrt(saturate(y))); return SAMPLE_TEXTURE2D_LOD(_SoraT, sampler_SoraT, u * float2(47.0 / 48.0, 39.0 / 40.0) + float2(0.5 / 48.0, 0.5 / 40.0), 0).rgb; }
// 日のまわりの明るみ（空気のつぶが、日の光を前へ散らす）。低い日ほど、広く、強い。日が沈んだ直後も、上の空気にはまだ日が当たっている
float3 SkyGlow(float3 d) { float m = saturate(dot(d, _Hi.xyz)), k = saturate(1.0 - _Hi.y * 9.0); return lerp(_HiC.rgb, _HiK.rgb, k * 0.75) * _HiC.w * (pow(m, 60.0) * lerp(0.035, 0.10, k) + pow(m, 420.0) * lerp(0.16, 0.42, k) + pow(m, 4000.0) * lerp(0.9, 1.9, k)); }
float3 Sky(float3 d) { return SkyBase(d) + SkyGlow(d); }
// もや：空気（青いほど散る）と、海の上のうすい霧。どちらも高いほどうすい。v = 見る人からの向き（長さ d）
float3 Toru(float3 v, float d) { float h = max(_WorldSpaceCameraPos.y + _Org.y, 0.0); float2 H = float2(8000.0, 1300.0), k = clamp(v.y / H, -40.0, 40.0), a = exp(-h / H); a.x *= abs(k.x) > 0.002 ? (1.0 - exp(-k.x)) / k.x : 1.0; a.y *= abs(k.y) > 0.002 ? (1.0 - exp(-k.y)) / k.y : 1.0; return exp(-d * (float3(5.8e-6, 13.6e-6, 33.1e-6) * a.x + _Moya.x * a.y)); }
float MoyaK(float3 v, float d) { return 1.0 - Toru(v, d).g; }
// 近いもやは、地平線の赤ではなく、すこし上の空の色（日が沈むころ、手前の空気は、もう日かげの中にある）
float3 Moya(float3 c, float3 p)
{
    // 下を見る時のもや：真下では方角が決まらないので、日の向きから直角の、地平の色へ寄せる（空気の粒が日を横へ散らす色。真上の空の色にすると、山かげが紺にしずむ）。横へ散る光は、地平を見る時より弱い
    float3 v = p - _WorldSpaceCameraPos; float d = length(v); float3 u = v / max(d, 0.01), T = Toru(v, d); float k = _Moya.z * exp(-d / 17000.0), sita = smoothstep(0.34, 0.94, -u.y);
    float2 h = normalize(_Hi.xz + 1e-4), yoko = float2(-h.y, h.x); yoko *= dot(u.xz, yoko) < 0.0 ? -1.0 : 1.0; float2 ex = lerp(u.xz / max(length(u.xz), 1e-3), yoko, sita);
    float3 s = SkyBase(normalize(float3(ex.x, max(u.y, 0.0) / max(length(u.xz), 1e-3) + 0.34 * k, ex.y))); s = s / (1.0 + max(max(s.r, s.g), s.b) * 0.10) * (1.0 - 0.42 * k) * (1.0 - 0.34 * sita); return c * T + (s * _Moya.y + SkyGlow(u) * 0.5 * (1.0 - k)) * (1.0 - T);
}
// 夕日のかげ（Hikage.cs が、町と木を、日の側から見た奥ゆきの絵にする）。世界の場所 → 影の絵の場所（0〜1）
float4 _KzX, _KzY, _KzZ, _KzC;      // 絵の横・縦・奥ゆきの向き ÷ 広さ。w = 使うか, 1 点の大きさ, うかせる量
float3 Kz(float3 w) { float3 q = w - _KzC.xyz; return float3(dot(q, _KzX.xyz), dot(q, _KzY.xyz), dot(q, _KzZ.xyz)) + 0.5; }
float4 KzClip(float3 w) { float3 u = Kz(w); float4 c = float4(u.xy * 2.0 - 1.0, u.z, 1.0);
#if UNITY_REVERSED_Z
    c.z = 1.0 - c.z;
#else
    c.z = c.z * 2.0 - 1.0;
#endif
#if UNITY_UV_STARTS_AT_TOP
    c.y = -c.y;
#endif
    return c; }
#ifdef KZ_UKERU
TEXTURE2D_SHADOW(_KzT); SAMPLER_CMP(sampler_LinearClampCompare);
float KzS(float3 w) { if (_KzX.w < 0.5) return 1.0; float3 u = Kz(w); float2 e = abs(u.xy * 2.0 - 1.0); float m = max(e.x, e.y); if (m >= 1.0 || u.z <= 0.0 || u.z >= 1.0) return 1.0; float z = u.z - _KzZ.w, t = _KzY.w;
#if UNITY_REVERSED_Z
    z = 1.0 - z;
#endif
    float s = SAMPLE_TEXTURE2D_SHADOW(_KzT, sampler_LinearClampCompare, float3(u.xy + float2(-0.75, -0.3) * t, z)) + SAMPLE_TEXTURE2D_SHADOW(_KzT, sampler_LinearClampCompare, float3(u.xy + float2(0.3, -0.75) * t, z)) + SAMPLE_TEXTURE2D_SHADOW(_KzT, sampler_LinearClampCompare, float3(u.xy + float2(0.75, 0.3) * t, z)) + SAMPLE_TEXTURE2D_SHADOW(_KzT, sampler_LinearClampCompare, float3(u.xy + float2(-0.3, 0.75) * t, z)); return lerp(s * 0.25, 1.0, smoothstep(0.80, 1.0, m)); }
#endif
// 着く所の提灯の輪（24 個、半径 14 m）が、まわりの地面や人を照らす。いちばん近い 3 つと、輪ぜんたいの明るさ
float4 _Cho;      // 輪のまん中（世界の場所）、w = 強さ
// 駐機場の照明塔。塔の足もとから、建物と反対の側（駐機場）へ、光だまりを落とす
float4 _TouK, _TouM, _Tou[3];      // _TouK：まん中（x, z）、届く広さ、強さ。_TouM：灯りの向き（x, z）。_Tou：塔の先の場所
float3 Toukou(float3 w, float3 N) { if (_TouK.w <= 0.001) return 0.0; float2 q = w.xz - _TouK.xy; if (dot(q, q) > _TouK.z * _TouK.z) return 0.0; float s = 0.0; [unroll] for (int i = 0; i < 3; i++) { float3 l = _Tou[i].xyz - w; float d = dot(l, l), r = length(l.xz); s += saturate(dot(N, l) / sqrt(d + 0.5) * 0.94 + 0.06) * smoothstep(-0.55, 0.75, (dot(-l.xz, _TouM.xy) + 5.0) / (r + 7.0)) / (d + 1500.0); } return float3(1.0, 0.88, 0.68) * s * _TouK.w; }
float3 Tourou(float3 w, float3 N) { if (_Cho.w <= 0.001) return 0.0; float3 q = w - _Cho.xyz; float r = length(q.xz); if (r > 80.0) return 0.0; float b = floor(atan2(q.z, q.x) / 0.2617994 + 0.5), s = 0.0; [unroll] for (int i = -1; i <= 1; i++) { float t = (b + i) * 0.2617994; float3 l = float3(cos(t) * 14.0, 0.86, sin(t) * 14.0) - q; float d = dot(l, l) + 0.06; s += saturate(dot(N, l) / sqrt(d) * 0.85 + 0.15) / d; } s += 0.030 * exp(-max(abs(r - 14.0) - 2.0, 0.0) * 0.10); return float3(1.0, 0.52, 0.18) * s * _Cho.w; }
float3 Chochin(float3 w, float3 N) { return Tourou(w, N) + Toukou(w, N); }
// 二人の足もとの、やわらかいかげ
float4 _Ashi[2];      // 場所（世界の x, z）、広さ（m）、濃さ
float Ashi(float2 w) { float s = 1.0; [unroll] for (int i = 0; i < 2; i++) { float2 q = w - _Ashi[i].xy; s *= 1.0 - _Ashi[i].w * exp(-dot(q, q) / max(_Ashi[i].z * _Ashi[i].z, 0.01)); } return s; }
float Marumi(float3 p) { float2 q = p.xz - _WorldSpaceCameraPos.xz; return dot(q, q) * 6.7e-8; }      // 地球の丸み（大気のまがりを入れて、半径 7,460 km）
// ---- 人（HeroCore.hlsl が使う名） ----
static const float4 _SeaOn = float4(1, 0, 0, 0);
static const float DOOR[16] = { 0.03, 0.53, 0.16, 0.66, 0.78, 0.28, 0.91, 0.41, 0.22, 0.72, 0.09, 0.59, 0.97, 0.47, 0.84, 0.34 };
void Door(float4 cs, float k) { if (k > 0.004) { int2 q = int2(cs.xy) & 3; clip(DOOR[q.y * 4 + q.x] - k); } }
float4 _HitoK;    // 人にうつる夕日の色。w = 強さ
float3 SeaFog(float3 c, float3 p) { return c; }
float3 SeaHero(float3 c, float3 p, float3 n, float lit, bool face) { float3 t = lerp(1.0, _HitoK.rgb, _HitoK.w * (0.45 + 0.55 * lit)); return c * t; }
#endif

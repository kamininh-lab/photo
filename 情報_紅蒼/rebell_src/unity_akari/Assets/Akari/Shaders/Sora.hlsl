// 空の色・日の光・もや。どの塗りも、ここを通す（遠い島が、同じ空の色へとけるように）。数字は Tenki.cs が毎コマ入れる。計算は光の量（リニア）、出口の Dashi で画面の色にする
#ifndef AKARI_SORA
#define AKARI_SORA
#include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Core.hlsl"
float4 _Org;      // 描く場所の原点（世界の m）。w = 時刻（秒）
float4 _Hi;       // 日の向き。w = 日の高さの tan
float4 _HiC;      // 日の光の色。w = 空の中のにじみの強さ
float4 _SkZ, _SkM, _SkH, _SkA;      // 空：天頂・中ほど・日の側の地平・反対の地平
float4 _AmU, _AmS;                  // 影の中の光：上から・横と下から。_AmU.w = 夜の深さ（0〜1）
float4 _Moya;     // もや：x 海の上の濃さ（1/m）, y 高さのうすまり（m）, z いちばん濃い所, w 明るさの倍率
float4 _Tsuki;    // 月の向き。w = 見え方
float4 _KumoK;    // 雲の影：x ずれ, y ずれ, z 強さ, w 大きさ（m）
float3 Dashi(float3 c) { c = max(c * _Moya.w, 0.0); c = c * (2.51 * c + 0.03) / (c * (2.43 * c + 0.59) + 0.14); return pow(saturate(c), 1.0 / 2.2); }
float3 Lin(float3 c) { return c * c * (c * 0.305306 + 0.682171) + c * 0.012523; }
float3 SkyBase(float3 d)
{
    float2 h = normalize(d.xz + 1e-5); float s = dot(h, normalize(_Hi.xz + 1e-5)) * 0.5 + 0.5; s = s * s * (0.35 + 0.65 * s); float y = max(d.y, 0.0);
    float3 c = lerp(_SkA.rgb, _SkH.rgb, s); c = lerp(c, lerp(_SkM.rgb, _SkH.rgb, s * 0.30), 1.0 - exp(-y * 9.0)); return lerp(c, _SkZ.rgb, 1.0 - exp(-y * y * 4.2 - y * 0.9));
}
float3 SkyGlow(float3 d) { float m = saturate(dot(d, _Hi.xyz)); float m2 = m * m, m4 = m2 * m2, m8 = m4 * m4; return _HiC.rgb * _HiC.w * (m4 * 0.045 + m8 * m8 * 0.10 + pow(m, 90.0) * 0.28 + pow(m, 700.0) * 0.9); }
float3 Sky(float3 d) { return SkyBase(d) + SkyGlow(d); }
// もや。p = 描く場所での位置
float MoyaK(float3 v, float d) { float h = max(_WorldSpaceCameraPos.y + _Org.y, 0.0) / _Moya.y, k = v.y / _Moya.y; float a = exp(-h) * (abs(k) > 0.002 ? (1.0 - exp(-clamp(k, -40.0, 40.0))) / k : 1.0); return min(1.0 - exp(-d * _Moya.x * a), _Moya.z); }
float3 Moya(float3 c, float3 p) { float3 v = p - _WorldSpaceCameraPos; float d = length(v); float3 u = v / max(d, 0.01); float k = MoyaK(v, d); u.y = 0.015 + max(u.y, 0.0); u = normalize(u); return lerp(c, SkyBase(u) * 0.94 + SkyGlow(u) * 0.55, k); }
float Marumi(float3 p) { float2 q = p.xz - _WorldSpaceCameraPos.xz; return dot(q, q) * 6.7e-8; }      // 地球の丸み（大気のまがりを入れて、半径 7,460 km）
// ---- 人（HeroCore.hlsl が使う名） ----
static const float4 _SeaOn = float4(1, 0, 0, 0);
static const float DOOR[16] = { 0.03, 0.53, 0.16, 0.66, 0.78, 0.28, 0.91, 0.41, 0.22, 0.72, 0.09, 0.59, 0.97, 0.47, 0.84, 0.34 };
void Door(float4 cs, float k) { if (k > 0.004) { int2 q = int2(cs.xy) & 3; clip(DOOR[q.y * 4 + q.x] - k); } }
float4 _HitoK;    // 人にうつる夕日の色。w = 強さ
float3 SeaFog(float3 c, float3 p) { return c; }
float3 SeaHero(float3 c, float3 p, float3 n, float lit, bool face) { float3 t = lerp(1.0, _HitoK.rgb, _HitoK.w * (0.45 + 0.55 * lit)); return c * t; }
#endif

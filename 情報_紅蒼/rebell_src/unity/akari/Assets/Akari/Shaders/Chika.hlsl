// 足もとの写真（1 点 1 m。Jimen.cs が、見る人のまわりへ貼る。a は水ぎわからの遠さ）と、それより細かい模様（草・土・舗装）
#ifndef AKARI_CHIKA
#define AKARI_CHIKA
TEXTURE2D(_Chika); SAMPLER(sampler_Chika); TEXTURE2D(_Kome); SAMPLER(sampler_Kome);
float4 _ChikaK;      // 見る人の xz, 貼った広さ（m）, 1 / 絵の幅
float4 _ChikaA[16];      // ますの角ごとの濃さ（8 × 8）
float Kado(int x, int z) { x &= 7; z &= 7; float4 a = _ChikaA[z * 2 + (x >> 2)]; int q = x & 3; return q < 2 ? (q == 0 ? a.x : a.y) : (q == 2 ? a.z : a.w); }
float ChikaW(float2 w) { float2 q = abs(w - _ChikaK.xy); float k = saturate((_ChikaK.z - max(q.x, q.y)) / 260.0); if (k <= 0.0) return 0.0; float2 g = w / 512.0, c = floor(g), f = g - c; int x = (int)c.x, z = (int)c.y; return smoothstep(0.0, 0.40, lerp(lerp(Kado(x, z), Kado(x + 1, z), f.x), lerp(Kado(x, z + 1), Kado(x + 1, z + 1), f.x), f.y)) * k; }
// 色から、草・土・舗装の重み
float3 Sozai(float3 al) { float mx = max(al.r, max(al.g, al.b)), mn = min(al.r, min(al.g, al.b)), sa = (mx - mn) / max(mx, 0.004), mi = smoothstep(0.03, 0.16, (al.g - max(al.r, al.b)) / max(al.g, 0.004)), ha = (1.0 - mi) * (1.0 - smoothstep(0.24, 0.44, sa)); return float3(mi, 1.0 - mi - ha, ha); }
// 細かい模様を、大きさと向きを変えて 3 枚（5 m、18 m、71 m ごとの くりかえし）。0.5 が元の明るさ。p：描く場所の数（原点の近く。細かい所まで、くずれない）
float2 KomeB(float2 w) { return float2(w.x * 0.8 - w.y * 0.6, w.x * 0.6 + w.y * 0.8) / 18.3; }
float3 KomeA3(float2 p) { return SAMPLE_TEXTURE2D(_Kome, sampler_Kome, p / 5.0 + frac(_Org.xz / 5.0)).rgb; } float3 KomeB3(float2 w) { return SAMPLE_TEXTURE2D(_Kome, sampler_Kome, KomeB(w)).rgb; } float3 KomeC3(float2 w) { return SAMPLE_TEXTURE2D(_Kome, sampler_Kome, float2(w.y, -w.x) / 71.0).rgb; }
// 海ぎわの坂で、1 点 16 m の粗い写真しか無い所：となりの砂や波の白がにじんで、灰色の煙に見える。本当は低い木のしげる坂なので、森として描く（0〜1）。sd：水ぎわからの遠さ、h：高さ、g2：面の傾きの 2 乗、W：1 m の写真の重み
float Hamazaka(float sd, float h, float g2, float W) { return (1.0 - W) * smoothstep(460.0, 330.0, sd) * smoothstep(7.0, 13.0, h) * smoothstep(0.028, 0.070, g2); }
// 模様の明るさ（1 が元のまま）
float Komaka(float2 p, float3 om) { return dot(KomeA3(p), om) * dot(KomeB3(p + _Org.xz), om) * 4.0; }
#endif

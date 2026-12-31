using System;

namespace Saiten
{
    /// <summary>巨大騎兵の、登る道のための部品：うなじの板（頭の上の広場）、腹の点検口と、鎖ばしご</summary>
    public sealed partial class Kyohei
    {
        /// <summary>鎖ばしごの付け根（もとの姿）と、長さ</summary>
        public static readonly V3 HASHIGO = new V3(-5.5f, 35.4f, 4.0f); public const float HASHIGO_L = 20;
        /// <summary>点検口の向き（板の面）：ちょうつがいから、腹の下へ向かう向きと、外の向き</summary>
        public static readonly V3 KUCHI = new V3(0.866f, -0.5f, 0), KUCHI_N = new V3(-0.5f, -0.866f, 0);

        // ---------- うなじ ----------
        /// <summary>頭の上の広場の高さ（z から）</summary>
        public static float UnajiY(float z) { float d = MathF.Max(48.3f - z, 0); return 93.55f - 0.0335f * d * d; }
        void Unaji()
        {
            Fuda("うなじ：首と頭をつなぐ板を、重ねます（頭の上の、せまい広場）");
            for (int j = 2; j >= 0; j--)
            {
                int q = j; Bu("うなじの板_" + (3 - j), B.Atama, F.Kabe | F.Kage, k =>
                {
                    float z0 = q == 0 ? 43.4f : q == 1 ? 40.2f : 37.3f, z1 = q == 0 ? 48.6f : q == 1 ? 44.4f : 41.2f, low = q * 0.16f, w0 = q == 0 ? 4.2f : q == 1 ? 4.15f : 3.7f, w1 = q == 0 ? 3.4f : 4.2f; Tetsu(k, 0.25f + q * 0.21f, q == 1 ? 0.6f : 0.25f); if (q == 0) k.color = Hagane2;
                    k.Ita((u, v) => { float x = u * 2 - 1, z = Mt.Lerp(z0, z1, v); return new V3(x * Mt.Lerp(w0, w1, v), UnajiY(z) - low - 0.75f * x * x * x * x - 0.35f * x * x, z); }, new V3(0, 80, 44), q == 0 ? 10 : 8, q == 0 ? 6 : 4, 0.26f, 0.42f, 0.10f, 0.05f, Kane, true, 0.35f);
                    if (q == 0) return; for (int s = -1; s <= 1; s += 2) { Gin(k); float z = (z0 + z1) * 0.5f; k.Toge(new V3(3.7f * s, UnajiY(z) - 0.7f, z), new V3(0.9f * s, 0.55f, -0.5f), 3.0f, 0.62f, new V3(0, 0.6f, -0.3f), 4, 2, 0.7f); }
                });
            }
        }

        // ---------- 腹の点検口 ----------
        void Tenkenko()
        {
            Fuda("腹の点検口：直す人の、出入り口です");
            Bu("点検口", B.Dou, F.None, k =>
            {
                var o = TOBIRA + KUCHI_N * 0.30f; const float L = 3.0f, H = 1.7f; k.color = new C4(1.0f, 0.62f, 0.28f); k.kind = new V3(10, 1, 0); k.Patch(1, 1, (u, v) => o + KUCHI * (L * v) + V3.fwd * (H * (u * 2 - 1)), TOBIRA + KUCHI * 1.5f + V3.up * 3, 1, 1);
                Tetsu(k, 0.7f, 0); k.color = Kane; var a = o - V3.fwd * H; var b = o + V3.fwd * H; foreach (var e in new[] { (a, a + KUCHI * L), (b, b + KUCHI * L), (a, b), (a + KUCHI * L, b + KUCHI * L) }) k.Tube(new[] { e.Item1 + KUCHI_N * 0.08f, e.Item2 + KUCHI_N * 0.08f }, x => 0.20f, 6, 1);
            });
            Bu("点検口の扉", B.Tobira, F.Kabe | F.Kage, k =>
            {
                var o = TOBIRA + new V3(-0.42f, 0, 0); Tetsu(k, 0.35f, 0.8f); k.Ita((u, v) => o + new V3(-0.10f * MathF.Sin(v * PI), -3.05f * v, 1.75f * (u * 2 - 1)), o + V3.right * 3, 6, 5, 0.16f, 0.30f, 0.12f, 0.05f, Kane, true, 0.10f); if (k.ata) return;
                Gin(k); for (int s = -1; s <= 1; s += 2) k.Tube(new[] { o + new V3(0.2f, 0.05f, 1.1f * s - 0.3f), o + new V3(0.2f, 0.05f, 1.1f * s + 0.3f) }, x => 0.17f, 8, 1); k.Tube(new[] { o + new V3(-0.3f, -2.1f, -0.5f), o + new V3(-0.62f, -2.2f, 0), o + new V3(-0.3f, -2.1f, 0.5f) }, x => 0.09f, 6, 2);
            });
            Bu("鎖ばしご", B.Hashigo, F.Tsukamu | F.Kage, k =>
            {
                var o = HASHIGO; Kusa(k, 0.8f); for (int s = -1; s <= 1; s += 2) k.Tube(new[] { o + new V3(0, 0, 0.52f * s), o + new V3(0, -HASHIGO_L * 0.5f, 0.52f * s), o + new V3(0, -HASHIGO_L, 0.52f * s) }, x => 0.10f, 5, 6); Gin(k); k.color = Kane * 0.8f; for (int i = 0; i <= (int)(HASHIGO_L / 0.62f); i++) { float y = -0.25f - i * 0.62f; k.Tube(new[] { o + new V3(0, y, -0.60f), o + new V3(0, y, 0.60f) }, x => 0.065f, 5, 1); }
            }, 38, k => { Kusa(k, 0); k.Box(HASHIGO - V3.up * (HASHIGO_L * 0.5f), new V3(0.08f, HASHIGO_L * 0.5f, 0.58f), Q4.id); });
        }

        // ---------- 登る道の、手がかり ----------
        /// <summary>右肩の急所（もとの姿の場所と向き）。槍を馬の頭へ突いた姿の時、ちょうど肩の上に来る</summary>
        public static readonly V3 KATA = new V3(13.391f, 94.853f, -3.483f), KATA_N = new V3(0.066f, 0.943f, -0.326f); static readonly V3 KO = new V3(11.8f, 88.6f, -1.5f); static readonly Q4 KG = new Q4(0.1639f, -0.0336f, 0.0391f, 0.9851f).Inv;
        static readonly V3 KD0 = KG * new V3(4.9f, 0.4f, 4.9f).Unit, KD1 = KG * new V3(2.2f, 6.4f, 2.7f).Unit;
        /// <summary>肩の鎖の道（もとの姿）。t = 0 下（槍の柄のそば）→ 1 上（急所のそば）</summary>
        public static V3 KataKusari(float t, float off = 0) { var d = V3.Lerp(KD0, KD1, t).Unit; return KO + new V3(d.x, d.y * 0.95f, d.z * 1.02f) * (7.1f + off); }
        /// <summary>肩当てのとげのうち、急所と鎖のじゃまになる物</summary>
        static bool Yokeru(V3 d) { d = d.Unit; if (V3.Dot(d, (KATA - KO).Unit) > 0.86f) return true; for (int i = 0; i <= 4; i++) if (V3.Dot(d, V3.Lerp(KD0, KD1, i / 4f).Unit) > 0.93f) return true; return false; }
        void Michi()
        {
            Fuda("手すりと鎖：直す人のための、手がかり");
            Bu("うなじの手すり", B.Atama, F.Tsukamu | F.Kage, k =>
            {
                for (int s = -1; s <= 1; s += 2) { var pt = new V3[6]; for (int i = 0; i < 6; i++) { float z = s > 0 ? 43.2f + i * 0.96f : 38.2f + i * 1.96f; pt[i] = new V3(3.95f * s, UnajiY(z) + 0.36f, z); } Gin(k); k.color = Kane * 0.85f; foreach (var q in pt) k.Tube(new[] { q - V3.up * 1.0f, q + V3.up * 0.55f }, x => 0.10f, 6, 1); Kusa(k, 0.3f + s * 0.1f); for (int h = 0; h < 2; h++) k.Tube(Array.ConvertAll(pt, q => q + V3.up * (0.46f - 0.52f * h)), x => 0.11f, 6, 10); }
            }, 38, k => { Kusa(k, 0); for (int s = -1; s <= 1; s += 2) for (int i = s > 0 ? 2 : 0; i < 4; i++) { float z = 39.6f + i * 2.45f; k.Box(new V3(3.95f * s, UnajiY(z) + 0.25f, z), new V3(0.12f, 0.62f, 1.25f), Q4.id); } });
            // 首の足場：登り口と、中ほどの息つぎ（金のふち）
            for (int i = 0; i < 2; i++) { int q = i; Bu("首の足場_" + (i + 1), B.Kubi1, F.Kabe | F.Kage, k => { float y = q == 0 ? 70.55f : 79.15f, z0 = q == 0 ? 6.7f : 21.8f, z1 = q == 0 ? 9.9f : 24.7f, hw = q == 0 ? 2.5f : 2.35f; Tetsu(k, 0.35f + q * 0.2f, 0); k.color = Hagane2; k.Ita((u, v) => { float x = u * 2 - 1; return new V3(x * hw * (1 - 0.10f * v), y - 0.10f * x * x, Mt.Lerp(z0, z1, v)); }, new V3(0, y - 4, (z0 + z1) / 2), 4, 3, 0.24f, 0.32f, 0.10f, 0, Kane, true, 0.12f); if (!k.ata) for (int s = -1; s <= 1; s += 2) for (int j = 0; j < 2; j++) { Gin(k); float z = Mt.Lerp(z0, z1, 0.22f + 0.56f * j); k.Tube(new[] { new V3(s * hw * 0.86f, y - 0.15f, z), new V3(s * hw * 0.80f, y - 1.0f, z + 0.1f), new V3(s * hw * 0.55f, y - 2.4f, z + 0.3f) }, x => 0.17f, 6, 2); } }); }
            Bu("肩の鎖", B.UdeR0, F.Tsukamu | F.Kage, k => Obi(k, (t, n) => { var d = V3.Lerp(KD0, KD1, t).Unit; return KO + new V3(d.x, d.y * 0.95f, d.z * 1.02f) * (7.12f + 0.06f * MathF.Sin(t * 9)); }, t => V3.Lerp(KD0, KD1, t).Unit, 2.3f, 15), 38, k => ObiAta(k, t => { var d = V3.Lerp(KD0, KD1, t).Unit; return KO + new V3(d.x, d.y * 0.95f, d.z * 1.02f) * 7.1f; }, t => V3.Lerp(KD0, KD1, t).Unit, 2.3f, 6));
            Bu("兜の鎖", B.Kabuto, F.Tsukamu | F.Kage, k => Obi(k, (t, n) => Usiro(t), UsiroN, 2.2f, 27), 38, k => ObiAta(k, Usiro, UsiroN, 2.2f, 9));
        }
        static readonly V3[] USI = { new V3(1.9f, 90.6f, -10.0f), new V3(1.9f, 94.0f, -9.9f), new V3(1.9f, 97.4f, -9.3f), new V3(1.9f, 100.2f, -7.9f), new V3(1.85f, 103.4f, -7.0f), new V3(1.8f, 106.0f, -5.7f), new V3(1.7f, 107.95f, -3.3f) };
        /// <summary>兜の後ろに垂れた鎖の帯の、まん中の道</summary>
        public static V3 Usiro(float t) { float x = Mt.Clamp(t, 0, 0.9999f) * (USI.Length - 1); int i = (int)x; float f = x - i; V3 a = USI[Math.Max(i - 1, 0)], b = USI[i], c = USI[i + 1], d = USI[Math.Min(i + 2, USI.Length - 1)]; return (b * 2 + (c - a) * f + (a * 2 - b * 5 + c * 4 - d) * (f * f) + (b * 3 - a - c * 3 + d) * (f * f * f)) * 0.5f; }
        static V3 UsiroN(float t) { var d = (Usiro(MathF.Min(t + 0.02f, 1)) - Usiro(MathF.Max(t - 0.02f, 0))).Unit; return V3.Cross(V3.right, d) * (V3.Cross(V3.right, d).z > 0 && V3.Cross(V3.right, d).y < 0 ? -1 : 1); }
        /// <summary>鎖の帯：たての鎖 4 本と、よこの棒。t = 0 下 → 1 上</summary>
        static void Obi(Kata k, Func<float, int, V3> f, Func<float, V3> nf, float w, int bou) { for (int j = 0; j < 4; j++) { float x = (j / 3f - 0.5f) * w; Kusa(k, j * 0.23f); var pt = new V3[13]; for (int i = 0; i < 13; i++) { float t = i / 12f; pt[i] = f(t, 0) + Yoko(f, nf, t) * x + nf(t) * (0.05f * MathF.Sin(i * 2.1f + j)); } k.Tube(pt, q => 0.12f, 5, 14); } Gin(k); k.color = Kane * 0.8f; for (int i = 0; i <= bou; i++) { float t = 0.01f + 0.98f * i / bou; var c = f(t, 0) + nf(t) * 0.05f; var y = Yoko(f, nf, t) * (w * 0.5f + 0.10f); k.Tube(new[] { c - y, c + y }, q => 0.075f, 5, 1); } }
        static V3 Yoko(Func<float, int, V3> f, Func<float, V3> nf, float t) { var d = (f(MathF.Min(t + 0.03f, 1), 0) - f(MathF.Max(t - 0.03f, 0), 0)).Unit; return V3.Cross(d, nf(t)).Unit; }
        static void ObiAta(Kata k, Func<float, V3> f, Func<float, V3> nf, float w, int n) { Kusa(k, 0); k.Patch(2, n, (u, v) => f(v) + Yoko((t, i) => f(t), nf, v) * ((u - 0.5f) * w) + nf(v) * 0.12f, f(0.5f) - nf(0.5f) * 6); }
    }
}

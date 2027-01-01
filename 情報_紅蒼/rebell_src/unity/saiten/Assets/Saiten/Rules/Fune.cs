using System;

namespace Saiten
{
    /// <summary>
    /// 灯を消して来る、帝国の船（三隻）と、海の下へ「荷」をつるす鎖。始まりの場面だけに出る。
    /// 船の中の y = 0 は、空（から）の時の水の線。荷をつるす二隻は OMOMI だけ深く沈んでいて、鎖が切れると、はね上がるように浮く。
    /// 置き場所は、浜の人から見て、青い月の真下（荷が立ち上がる時、月を背負う）
    /// </summary>
    public sealed class Fune
    {
        public const int KAZU = 3, TSURI = 2; public const float NAGA = 48, HABA = 9.4f, OMOMI = 6.4f, TAKE = 10.8f, SOKO = -4.5f, UDE = 8.6f, UDE_Y = 17.2f, NAGAI = 28, MIJIKAI = 9;
        /// <summary>荷（巨人）のいる所と、みなが向いている向き</summary>
        public static readonly V3 NI = new V3(-98, 0, -152); public const float MUKI = 0.361f; static readonly V3[] BA = { new V3(-50, 0, 6), new V3(53, 0, -8), new V3(-6, 0, -112) }; static readonly float[] UDE_Z = { 17, -12 };
        /// <summary>船の隊の中の場所（x 右、z 前）を、世界の場所へ</summary>
        public static V3 Out(float x, float y, float z) { return NI + Q4.Yaw(MUKI) * new V3(x, y, z); }

        // ---------- いまの姿 ----------
        public bool on; /// <summary>灯（1 = ともっている）。鎖が切れてからの秒、逃げはじめてからの秒（負 = まだ）</summary>
        public float hi, t, kire = -1, nige = -1; readonly V3[] p = new V3[KAZU]; readonly float[] yaw = new float[KAZU]; float haya;
        /// <summary>mae = 止まる所より、どれだけ沖から来るか（m）</summary>
        public void Kuru(float mae, float v) { on = true; hi = 1; t = 0; kire = nige = -1; haya = v; for (int i = 0; i < KAZU; i++) { p[i] = Out(BA[i].x, 0, BA[i].z - mae); yaw[i] = MUKI; } }
        public void Kesu() { on = false; kire = nige = -1; }
        public void Kire() { if (kire < 0) kire = 0; } public void Nige() { if (nige < 0) nige = 0; }
        /// <summary>いま、水の上で動いている速さ</summary>
        public float Haya(int i) { return nige >= 0 ? 4 + 8 * Mt.Step(0, 5, nige) : haya; }
        public void Tick(float dt)
        {
            if (!on || dt <= 0) return; t += dt; if (kire >= 0) { kire += dt; haya = Mt.Damp(haya, 0.6f, 1.2f, dt); } if (nige >= 0) nige += dt;
            for (int i = 0; i < KAZU; i++) { if (nige >= 0) yaw[i] = MUKI + (i == 0 ? -1 : i == 1 ? 1 : 1) * (i == 2 ? 2.9f : 2.6f) * Mt.Step(0, 6.5f, nige); p[i] = p[i] + V3.Dir(yaw[i]) * (Haya(i) * dt); }
        }
        /// <summary>荷をつっているか（右左の二隻だけ）。内がわ = 荷のある側（+1 右 / -1 左）</summary>
        static float Uchi(int i) { return i == 0 ? 1 : -1; }
        public void Sugata(int i, out V3 o, out Q4 g)
        {
            float omo = i < TSURI ? 1 : 0, k = MathF.Max(kire, 0), e = MathF.Exp(-0.95f * k), sizumi = omo * OMOMI * (kire < 0 ? 1 : e * MathF.Cos(2.5f * k)), nami = 0.22f * MathF.Sin(t * 0.62f + i * 2.1f);
            // 荷の重さで、内がわへ 4 度かたむいている。切れると、外へゆりもどす
            float ka = Uchi(i) * omo * (kire < 0 ? -4.0f : e * (-4.0f * MathF.Cos(2.1f * k) + 6.5f * MathF.Sin(2.1f * k))) + 0.7f * MathF.Sin(t * 0.5f + i), pit = 0.55f * MathF.Sin(t * 0.43f + i * 1.7f) + (kire < 0 ? 0 : omo * 2.6f * e * MathF.Sin(2.9f * k)) - (nige > 0 ? 1.4f : 0);
            o = p[i] + V3.up * (Shima.SUI - sizumi + nami); g = Q4.Yaw(yaw[i]) * Q4.Axis(V3.right, pit * Mt.D2R) * Q4.Axis(V3.fwd, ka * Mt.D2R);
        }
        /// <summary>鎖の腕の先（世界）</summary>
        public V3 Saki(int i, int j) { Sugata(i, out var o, out var g); return o + g * new V3(Uchi(i) * (HABA + UDE), UDE_Y, UDE_Z[j]); }
        /// <summary>鎖：腕の先の場所と向き。naga = 長い（つっている）か、切れた短い物か</summary>
        public void Kusari(int i, int j, out V3 o, out Q4 g, out bool naga)
        {
            o = Saki(i, j); naga = kire < 0; var shita = NI + Q4.Yaw(MUKI) * new V3(-Uchi(i) * 15, -46, UDE_Z[j] * 0.9f); var d = (shita - o).Unit; if (!naga) { float k = kire, a = MathF.Exp(-0.45f * k), f = 0.9f * a * MathF.Cos(2.3f * k + j * 0.5f) + 1.1f * MathF.Exp(-3.2f * k); var yo = (Q4.Yaw(yaw[i]) * V3.right) * Uchi(i); d = (V3.up * -1 + yo * f + V3.Dir(yaw[i]) * (0.35f * a * MathF.Sin(1.7f * k + i))).Unit; } g = Q4.FromTo(V3.up * -1, d);
        }

        // ---------- 形 ----------
        /// <summary>船体 0 右へ腕を出す船 1 左へ出す船 2 腕の無い船。鎖 長い物と、切れた物</summary>
        public readonly Kata[] hontai = new Kata[KAZU]; public readonly Kata kusariN, kusariK;
        static readonly C4 KURO = new C4(0.105f, 0.100f, 0.145f), HAI = new C4(0.155f, 0.150f, 0.205f), AKA = new C4(0.300f, 0.040f, 0.060f), SEN = new C4(0.62f, 0.60f, 0.62f), KANPAN = new C4(0.115f, 0.105f, 0.135f);
        static float Sori(float u) { float b = Mt.Sat((u - 0.60f) / 0.40f), s = Mt.Sat((0.16f - u) / 0.16f); return 4.2f * b * b + 1.0f * s; }
        /// <summary>船べり。u 0 艫（とも）→ 1 舳先（へさき）、y 高さ、s 右 +1 / 左 -1</summary>
        static V3 Kawa(float u, float y, float s, float off = 0)
        {
            float T = TAKE + Sori(u), v = Mt.Sat((T - y) / (T - SOKO)), b = Mt.Sat((u - 0.60f) / 0.40f), e = Mt.Lerp(2.7f, 1.35f, v), w = (1 - MathF.Pow(b, e)) * Mt.Lerp(0.78f, 1, MathF.Sqrt(Mt.Sat(u / 0.12f))) * (v > 0.70f ? MathF.Sqrt(MathF.Max(0.02f, 1 - (v - 0.70f) * (v - 0.70f) / 0.10f)) : 1); return new V3(s * (HABA * w + off), y, (u * 2 - 1) * NAGA + b * b * (1 - v) * 8.0f - Mt.Sat((0.12f - u) / 0.12f) * v * 3.0f);
        }
        static void Iro(Kata k, C4 c, int shu, float seed, float glow = 0) { k.color = c; k.kind = new V3(shu, glow, seed); k.edge = 9; }
        public Fune() { for (int i = 0; i < KAZU; i++) { var k = new Kata(); Hontai(k, i < TSURI ? Uchi(i) : 0); k.Finish(32); hontai[i] = k; } kusariN = Kusari(NAGAI); kusariK = Kusari(MIJIKAI); }
        static void Hontai(Kata k, float ude)
        {
            var naka = new V3(0, 3, 0); for (int q = -1; q <= 1; q += 2)
            {
                float s = q; Iro(k, KURO, 1, 0.31f); k.Patch(26, 3, (u, v) => Kawa(u, Mt.Lerp(TAKE + Sori(u), OMOMI + 0.18f, v), s), naka, 96, 5); Iro(k, AKA, 1, 0.52f); k.Patch(26, 4, (u, v) => Kawa(u, Mt.Lerp(OMOMI - 0.18f, SOKO, v), s), naka, 96, 11); Iro(k, SEN, 2, 0.5f); k.Patch(26, 1, (u, v) => Kawa(u, Mt.Lerp(OMOMI + 0.20f, OMOMI - 0.20f, v), s, 0.05f), naka, 96, 0.4f);
                // 船べりの上の帯と、喫水の目もり
                Iro(k, HAI, 2, 0.4f); k.Patch(26, 1, (u, v) => Kawa(u, TAKE + Sori(u) - 0.1f - 0.55f * v, s, 0.18f), naka, 96, 0.6f); for (int z = -1; z <= 1; z++) for (int j = 0; j < 6; j++) { Iro(k, SEN, 2, 0.5f); float u0 = 0.5f + z * 0.30f, y = OMOMI + 1.6f - j * 1.25f; var a = Kawa(u0, y, s, 0.07f); k.Box(a, new V3(0.05f, 0.16f, j % 2 == 0 ? 0.95f : 0.55f), Q4.id); }
            }
            // 艫の板と、甲板
            Iro(k, KURO, 1, 0.7f); k.Patch(6, 5, (u, v) => { float y = Mt.Lerp(TAKE + Sori(0), SOKO, v); var a = Kawa(0, y, 1); return new V3(a.x * (u * 2 - 1), y, a.z - 1.6f * (1 - (u * 2 - 1) * (u * 2 - 1))); }, naka, 15, 15); Iro(k, KANPAN, 1, 0.2f); k.Patch(6, 26, (u, v) => { float y = TAKE + Sori(v) - 1.25f; var a = Kawa(v, y, 1); return new V3(a.x * (u * 2 - 1), y, a.z); }, naka, 18, 96);
            // 艫の、見張りの塔：三段と、窓の帯、煙突、帆柱
            void Hako(float x, float y, float z, float w, float h, float d, C4 c, int shu = 0, float seed = 0.4f) { Iro(k, c, shu, seed); k.Box(new V3(x, y, z), new V3(w, h, d), Q4.id, 0.28f); } float yk = TAKE - 1.0f;
            Hako(0, yk + 2.6f, -33, 7.6f, 2.8f, 9.5f, HAI, 1, 0.3f); Hako(0, yk + 7.6f, -33.5f, 6.4f, 2.4f, 7.4f, HAI, 0, 0.5f); Hako(0, yk + 12.0f, -32.0f, 7.4f, 2.1f, 4.6f, HAI, 0, 0.6f); Hako(0, yk + 14.6f, -32.6f, 8.0f, 0.35f, 5.2f, KURO); Hako(0, yk + 15.9f, -34, 3.0f, 1.2f, 2.4f, HAI); for (int i = 0; i < 9; i++) { Iro(k, new C4(1.0f, 0.42f, 0.30f), 4, 0.5f, 0.85f); k.Box(new V3((i - 4) * 1.55f, yk + 12.5f, -27.36f), new V3(0.56f, 0.62f, 0.06f), Q4.id); } for (int s = -1; s <= 1; s += 2) { for (int i = 0; i < 4; i++) { Iro(k, new C4(1.0f, 0.42f, 0.30f), 4, 0.5f, i == 1 ? 0.9f : 0.06f); k.Box(new V3(7.63f * s, yk + 3.4f, -39 + i * 3.6f), new V3(0.05f, 0.42f, 0.5f), Q4.id); Iro(k, new C4(1.0f, 0.42f, 0.30f), 4, 0.5f, 0.7f); k.Box(new V3(7.43f * s, yk + 12.5f, -34.6f + i * 1.7f), new V3(0.05f, 0.60f, 0.58f), Q4.id); } Hako(8.6f * s, yk + 10.2f, -30.2f, 1.6f, 0.24f, 1.9f, KURO); }
            Iro(k, KURO, 0, 0.8f); k.Tube(new[] { new V3(0, yk + 9, -41.5f), new V3(0, yk + 14, -42.0f), new V3(0, yk + 19.5f, -43.0f) }, x => 2.3f - 0.35f * x, 12, 2, true, 0.72f); Iro(k, HAI, 2, 0.5f); foreach (float y in new[] { 17.0f, 18.4f }) k.Tube(new[] { new V3(0, yk + y, -42.55f - (y - 17) * 0.17f), new V3(0, yk + y + 0.5f, -42.64f - (y - 17) * 0.17f) }, x => 2.24f, 12, 1, true, 0.72f);
            Iro(k, KURO, 0, 0.2f); k.Tube(new[] { new V3(0, yk + 16, -33.5f), new V3(0, yk + 27, -34.3f) }, x => 0.42f - 0.22f * x, 6, 1); for (int i = 0; i < 3; i++) k.Box(new V3(0, yk + 20 + i * 2.5f, -33.8f - i * 0.18f), new V3(3.0f - i * 0.7f, 0.12f, 0.16f), Q4.id); k.Box(new V3(0, yk + 18.0f, -33.3f), new V3(2.2f, 0.5f, 0.26f), Q4.Yaw(0.5f));
            // 前の甲板：おおいをかけた箱、いかり巻き、手すり
            for (int i = 0; i < 2; i++) { Iro(k, new C4(0.17f, 0.10f, 0.13f), 5, 0.3f + i * 0.3f); float z = 5 - i * 19 + 21; k.Patch(10, 6, (u, v) => { float a = (u - 0.5f) * Mt.PI, b = (v - 0.5f) * Mt.PI; float g(float q) { return MathF.Sign(q) * MathF.Pow(MathF.Abs(q), 0.45f); } return new V3(5.6f * g(MathF.Sin(a)), yk + 2.9f * MathF.Pow(MathF.Max(0, MathF.Cos(a) * MathF.Cos(b)), 0.34f), z + 5.4f * g(MathF.Sin(b))); }, new V3(0, yk - 4, z), 12, 12); }
            Iro(k, HAI, 1, 0.1f); k.Tube(new[] { new V3(-3.4f, TAKE + 2.2f, 36), new V3(3.4f, TAKE + 2.2f, 36) }, x => 1.3f, 10, 1); if (ude == 0) return;
            // 鎖をつるす腕：二本の門形の柱から、内がわへ張り出す
            foreach (float z in UDE_Z)
            {
                float X = HABA + UDE; Iro(k, HAI, 0, 0.45f); for (int s = -1; s <= 1; s += 2) { k.Tube(new[] { new V3(ude * 1.5f, yk, z + 3.2f * s), new V3(ude * 3.5f, UDE_Y + 3.4f, z + 0.4f * s) }, x => 0.75f - 0.2f * x, 6, 1); k.Tube(new[] { new V3(ude * -6.5f, yk, z + 1.8f * s), new V3(ude * 2.9f, UDE_Y + 3.0f, z + 0.4f * s) }, x => 0.55f, 6, 1); }
                Iro(k, HAI, 1, 0.6f); k.Tube(new[] { new V3(ude * 0.5f, UDE_Y + 2.6f, z), new V3(ude * (X + 1.2f), UDE_Y + 0.9f, z) }, x => 1.05f - 0.25f * x, 4, 3); Iro(k, KURO, 0, 0.3f); k.Tube(new[] { new V3(ude * 3.4f, UDE_Y + 3.6f, z), new V3(ude * (X - 1), UDE_Y + 1.7f, z) }, x => 0.16f, 5, 1); Iro(k, HAI, 2, 0.5f); k.Tube(new[] { new V3(ude * X, UDE_Y + 0.5f, z - 0.6f), new V3(ude * X, UDE_Y + 0.5f, z + 0.6f) }, x => 1.25f, 12, 1);
                Iro(k, KURO, 1, 0.9f); k.Tube(new[] { new V3(ude * -2.4f, yk + 2.2f, z - 2.6f), new V3(ude * -2.4f, yk + 2.2f, z + 2.6f) }, x => 2.0f, 12, 1); k.Tube(new[] { new V3(ude * -1.2f, yk + 3.8f, z), new V3(ude * 2.2f, UDE_Y + 2.9f, z), new V3(ude * (X - 0.3f), UDE_Y + 1.8f, z) }, x => 0.34f, 5, 3);
            }
        }
        /// <summary>鎖：(0,0,0) から、下へ L m。輪を、九十度ずつ向きを変えて、つなぐ</summary>
        static Kata Kusari(float L)
        {
            var k = new Kata(); Iro(k, new C4(0.34f, 0.32f, 0.40f), 2, 0.5f); const float H = 1.05f, W = 0.62f, R = 0.20f; int n = (int)(L / (H * 2 - R * 4)); for (int i = 0; i < n; i++)
            {
                float y = -H - i * (H * 2 - R * 4); bool yoko = i % 2 == 0; bool kire = L < 20 && i == n - 1; var q = new V3[9]; for (int j = 0; j <= 8; j++) { float a = (kire ? j * 0.66f : j) / 8f * Mt.TAU + Mt.PI * 0.5f, c = MathF.Cos(a), s = MathF.Sin(a); var v = new V3(c * W, y + s * (H - W) + (s > 0.05f ? 1 : s < -0.05f ? -1 : 0) * 0.0f + s * W, 0); q[j] = yoko ? v : new V3(0, v.y, v.x); }
                k.Tube(q, x => R, 5, 1, kire);
            }
            k.Finish(60); return k;
        }
    }
}
